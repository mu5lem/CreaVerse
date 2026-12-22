-- One notes table for everything a person wants to keep: free notes and saved lab snapshots.
create table if not exists public.study_notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null default 'note' check (kind in ('note', 'lab')),
  title text not null default '' check (char_length(title) <= 120),
  body text not null default '' check (char_length(body) <= 4000),
  lab_topic_id text check (char_length(lab_topic_id) <= 80),
  lab_topic_title text check (char_length(lab_topic_title) <= 200),
  lab_discipline text check (char_length(lab_discipline) <= 40),
  metrics jsonb not null default '[]' check (jsonb_typeof(metrics) = 'array' and jsonb_array_length(metrics) <= 12),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (kind <> 'lab' or lab_topic_id is not null),
  check (char_length(title) + char_length(body) > 0)
);
create index if not exists study_notes_user_idx on public.study_notes (user_id, created_at desc);
alter table public.study_notes enable row level security;
revoke all on public.study_notes from anon, authenticated;
grant select, insert, update, delete on public.study_notes to authenticated;
create policy "Own notes read" on public.study_notes for select to authenticated
  using (user_id = (select auth.uid()));
create policy "Own notes insert" on public.study_notes for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy "Own notes update" on public.study_notes for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "Own notes delete" on public.study_notes for delete to authenticated
  using (user_id = (select auth.uid()));

-- Keep each person to their 200 newest notes so the table cannot grow without limit.
create or replace function public.study_notes_trim() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  delete from public.study_notes where id in (
    select id from public.study_notes where user_id = new.user_id
    order by created_at desc offset 200);
  return null;
end $$;
revoke all on function public.study_notes_trim() from public, anon, authenticated;
create trigger study_notes_trim_trg after insert on public.study_notes
  for each row execute function public.study_notes_trim();

create or replace function public.study_notes_touch() returns trigger
language plpgsql set search_path = public as $$
begin new.updated_at := now(); return new; end $$;
create trigger study_notes_touch_trg before update on public.study_notes
  for each row execute function public.study_notes_touch();

-- Copy the existing lab notes across. The old lab_study_notes table is no longer used by the app.
insert into public.study_notes (id, user_id, kind, title, body, lab_topic_id, lab_topic_title, lab_discipline, metrics, created_at)
select id, user_id, 'lab', topic_title, summary, topic_id, topic_title, discipline, metrics, created_at
  from public.lab_study_notes
on conflict (id) do nothing;
