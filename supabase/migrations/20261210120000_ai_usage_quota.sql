-- Fair-use limits for the online AI Mentor (guests and signed-in students).
-- The server hashes the caller (IP for guests, user id when signed in) with a server-only secret,
-- so subjects cannot be guessed or forged by clients. Nobody can read or write the table directly.
create table if not exists public.ai_usage (
  subject text not null check (char_length(subject) between 8 and 80),
  bucket text not null check (char_length(bucket) <= 24),
  hits integer not null default 0,
  updated_at timestamptz not null default now(),
  primary key (subject, bucket)
);
alter table public.ai_usage enable row level security;
revoke all on public.ai_usage from public, anon, authenticated;

create or replace function public.consume_ai_quota(_subject text, _day_limit integer, _minute_limit integer)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  d text := 'd:' || to_char(now() at time zone 'utc', 'YYYY-MM-DD');
  m text := 'm:' || to_char(now() at time zone 'utc', 'YYYY-MM-DD"T"HH24MI');
  day_hits integer;
  min_hits integer;
begin
  if _subject is null or char_length(_subject) not between 8 and 80 then
    return jsonb_build_object('allowed', false, 'reason', 'bad_subject');
  end if;
  _day_limit := least(greatest(coalesce(_day_limit, 1), 1), 2000);
  _minute_limit := least(greatest(coalesce(_minute_limit, 1), 1), 60);

  -- occasional housekeeping so the table stays small
  if random() < 0.02 then
    delete from public.ai_usage where updated_at < now() - interval '3 days';
  end if;

  select hits into min_hits from public.ai_usage where subject = _subject and bucket = m;
  if coalesce(min_hits, 0) >= _minute_limit then
    return jsonb_build_object('allowed', false, 'reason', 'slow_down');
  end if;
  select hits into day_hits from public.ai_usage where subject = _subject and bucket = d;
  if coalesce(day_hits, 0) >= _day_limit then
    return jsonb_build_object('allowed', false, 'reason', 'daily_limit');
  end if;

  insert into public.ai_usage (subject, bucket, hits) values (_subject, d, 1), (_subject, m, 1)
  on conflict (subject, bucket) do update set hits = public.ai_usage.hits + 1, updated_at = now();

  return jsonb_build_object('allowed', true, 'remaining', _day_limit - coalesce(day_hits, 0) - 1);
end;
$$;
revoke all on function public.consume_ai_quota(text, integer, integer) from public;
grant execute on function public.consume_ai_quota(text, integer, integer) to anon, authenticated;
