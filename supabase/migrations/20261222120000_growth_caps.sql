-- Keep per-user tables bounded so the database stays small as users grow.

-- Notifications: keep the newest 100 per user.
create or replace function public.notifications_trim()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  delete from public.notifications
  where user_id = new.user_id
    and id in (
      select id from public.notifications
      where user_id = new.user_id
      order by created_at desc
      offset 100
    );
  return null;
end;
$$;
revoke all on function public.notifications_trim() from public, anon, authenticated;

drop trigger if exists notifications_trim on public.notifications;
create trigger notifications_trim
after insert on public.notifications
for each row execute function public.notifications_trim();

-- AI Mentor chat history: keep the newest 1000 messages per user.
create or replace function public.mentor_messages_trim()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  delete from public.mentor_messages
  where user_id = new.user_id
    and id in (
      select id from public.mentor_messages
      where user_id = new.user_id
      order by created_at desc
      offset 1000
    );
  return null;
end;
$$;
revoke all on function public.mentor_messages_trim() from public, anon, authenticated;

drop trigger if exists mentor_messages_trim on public.mentor_messages;
create trigger mentor_messages_trim
after insert on public.mentor_messages
for each row execute function public.mentor_messages_trim();

-- AI usage counters: drop buckets older than 2 days for the same subject.
create or replace function public.ai_usage_trim()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  delete from public.ai_usage
  where subject = new.subject
    and updated_at < now() - interval '2 days';
  return null;
end;
$$;
revoke all on function public.ai_usage_trim() from public, anon, authenticated;

drop trigger if exists ai_usage_trim on public.ai_usage;
create trigger ai_usage_trim
after insert on public.ai_usage
for each row execute function public.ai_usage_trim();

-- Redundant: prefix of mentor_messages_user_created_idx.
drop index if exists public.idx_mentor_messages_user_id;
