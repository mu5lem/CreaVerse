-- CreaLab Discussion Hub: threads (questions / debates), replies, votes, reports, media bucket.
-- Security model:
--  * Anyone can READ threads and replies (guests included). Only signed-in, non-suspended users can post.
--  * Author id, display name (username) and role badge are set by the database, never by the browser.
--  * Vote / reply / report counters are maintained by triggers; clients cannot edit any row.
--  * Only teachers and admins can mark a reply "verified" (RPC) or delete other people's posts.
--  * Uploads: photos and PDFs only, inside the uploader's own folder, with size limits.

create table if not exists public.discussion_threads (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 3 and 200),
  body text not null check (char_length(body) between 1 and 5000),
  kind text not null check (kind in ('debate', 'question')),
  discipline text not null default 'General'
    check (discipline in ('General','Physics','Chemistry','Biology','Mathematics','Astronomy','Computer Science')),
  level text not null default 'General' check (char_length(level) <= 60),
  author_id uuid not null references auth.users(id) on delete cascade,
  author_name text not null,
  author_role text not null default 'student' check (author_role in ('student', 'mentor')),
  attached_topic_id text check (attached_topic_id is null or char_length(attached_topic_id) <= 80),
  attached_summary text check (attached_summary is null or char_length(attached_summary) <= 600),
  attached_metrics jsonb check (attached_metrics is null or (jsonb_typeof(attached_metrics) = 'array' and jsonb_array_length(attached_metrics) <= 12)),
  attachments jsonb check (attachments is null or (jsonb_typeof(attachments) = 'array' and jsonb_array_length(attachments) <= 3)),
  upvotes integer not null default 0,
  reply_count integer not null default 0,
  pro_count integer not null default 0,
  con_count integer not null default 0,
  has_verified boolean not null default false,
  report_count integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.discussion_posts (
  id uuid primary key default gen_random_uuid(),
  thread_id uuid not null references public.discussion_threads(id) on delete cascade,
  author_id uuid not null references auth.users(id) on delete cascade,
  author_name text not null,
  author_role text not null default 'student' check (author_role in ('student', 'mentor')),
  stance text not null default 'neutral' check (stance in ('pro', 'con', 'neutral')),
  body text not null check (char_length(body) between 1 and 5000),
  attached_topic_id text check (attached_topic_id is null or char_length(attached_topic_id) <= 80),
  attached_summary text check (attached_summary is null or char_length(attached_summary) <= 600),
  attachments jsonb check (attachments is null or (jsonb_typeof(attachments) = 'array' and jsonb_array_length(attachments) <= 3)),
  upvotes integer not null default 0,
  is_verified boolean not null default false,
  report_count integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.discussion_votes (
  id uuid primary key default gen_random_uuid(),
  target_type text not null check (target_type in ('thread', 'reply')),
  target_id uuid not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (target_type, target_id, user_id)
);

create table if not exists public.discussion_reports (
  id uuid primary key default gen_random_uuid(),
  target_type text not null check (target_type in ('thread', 'reply')),
  target_id uuid not null,
  reporter_id uuid not null references auth.users(id) on delete cascade,
  reason text not null default '' check (char_length(reason) <= 300),
  created_at timestamptz not null default now(),
  unique (target_type, target_id, reporter_id)
);

create index if not exists discussion_threads_created_idx on public.discussion_threads (created_at desc);
create index if not exists discussion_threads_topic_idx on public.discussion_threads (attached_topic_id) where attached_topic_id is not null;
create index if not exists discussion_posts_thread_idx on public.discussion_posts (thread_id, created_at);
create index if not exists discussion_votes_user_idx on public.discussion_votes (user_id);

alter table public.discussion_threads enable row level security;
alter table public.discussion_posts enable row level security;
alter table public.discussion_votes enable row level security;
alter table public.discussion_reports enable row level security;

-- ---------- helpers (internal) ----------
create or replace function public.discussion_attachments_ok(_att jsonb, _uid uuid)
returns boolean language plpgsql immutable set search_path = public as $$
declare a jsonb;
begin
  if _att is null then return true; end if;
  if jsonb_typeof(_att) <> 'array' or jsonb_array_length(_att) > 3 then return false; end if;
  for a in select * from jsonb_array_elements(_att) loop
    if jsonb_typeof(a) <> 'object' then return false; end if;
    if coalesce(a->>'kind','') not in ('image','document') then return false; end if;
    if coalesce(a->>'mimeType','') not in ('image/jpeg','image/png','image/webp','image/gif','application/pdf') then return false; end if;
    if char_length(coalesce(a->>'name','')) not between 1 and 200 then return false; end if;
    if coalesce((a->>'sizeBytes')::numeric, 0) > 10485760 then return false; end if;
    -- must point at the poster's own folder in our media bucket
    if coalesce(a->>'url','') not like 'https://%/storage/v1/object/public/discussion-media/' || _uid::text || '/%' then return false; end if;
  end loop;
  return true;
exception when others then
  return false;
end $$;

create or replace function public.discussion_recount(_thread uuid)
returns void language sql security definer set search_path = public as $$
  update public.discussion_threads t set
    reply_count = (select count(*) from public.discussion_posts p where p.thread_id = t.id),
    pro_count = (select count(*) from public.discussion_posts p where p.thread_id = t.id and p.stance = 'pro'),
    con_count = (select count(*) from public.discussion_posts p where p.thread_id = t.id and p.stance = 'con'),
    has_verified = exists (select 1 from public.discussion_posts p where p.thread_id = t.id and p.is_verified)
  where t.id = _thread
$$;

-- ---------- insert guards: server decides who the author is ----------
create or replace function public.discussion_threads_before_insert()
returns trigger language plpgsql security definer set search_path = public as $$
declare p record; recent integer;
begin
  if auth.uid() is null then raise exception 'Sign in to post.'; end if;
  select username, full_name, role, is_suspended, deactivated_at into p from public.profiles where id = auth.uid();
  if not found then raise exception 'Your profile is not ready yet.'; end if;
  if p.is_suspended or p.deactivated_at is not null then raise exception 'This account cannot post.'; end if;
  select count(*) into recent from public.discussion_threads where author_id = auth.uid() and created_at > now() - interval '1 hour';
  if recent >= 10 then raise exception 'You are posting too fast. Please wait a little.'; end if;
  if not public.discussion_attachments_ok(new.attachments, auth.uid()) then raise exception 'Invalid attachment.'; end if;
  new.author_id := auth.uid();
  new.author_name := coalesce(nullif(p.username, ''), nullif(p.full_name, ''), 'Student');
  new.author_role := case when p.role in ('teacher', 'admin') then 'mentor' else 'student' end;
  new.title := btrim(new.title);
  new.body := btrim(new.body);
  new.upvotes := 0; new.reply_count := 0; new.pro_count := 0; new.con_count := 0;
  new.has_verified := false; new.report_count := 0; new.created_at := now();
  return new;
end $$;

create or replace function public.discussion_posts_before_insert()
returns trigger language plpgsql security definer set search_path = public as $$
declare p record; recent integer; tkind text;
begin
  if auth.uid() is null then raise exception 'Sign in to reply.'; end if;
  select username, full_name, role, is_suspended, deactivated_at into p from public.profiles where id = auth.uid();
  if not found then raise exception 'Your profile is not ready yet.'; end if;
  if p.is_suspended or p.deactivated_at is not null then raise exception 'This account cannot post.'; end if;
  select count(*) into recent from public.discussion_posts where author_id = auth.uid() and created_at > now() - interval '1 hour';
  if recent >= 30 then raise exception 'You are replying too fast. Please wait a little.'; end if;
  if not public.discussion_attachments_ok(new.attachments, auth.uid()) then raise exception 'Invalid attachment.'; end if;
  select kind into tkind from public.discussion_threads where id = new.thread_id;
  if not found then raise exception 'That discussion no longer exists.'; end if;
  new.author_id := auth.uid();
  new.author_name := coalesce(nullif(p.username, ''), nullif(p.full_name, ''), 'Student');
  new.author_role := case when p.role in ('teacher', 'admin') then 'mentor' else 'student' end;
  new.body := btrim(new.body);
  if tkind <> 'debate' then new.stance := 'neutral'; end if;
  new.upvotes := 0; new.is_verified := false; new.report_count := 0; new.created_at := now();
  return new;
end $$;

create or replace function public.discussion_posts_after_change()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  perform public.discussion_recount(coalesce(new.thread_id, old.thread_id));
  return null;
end $$;

-- ---------- votes ----------
create or replace function public.discussion_votes_before_insert()
returns trigger language plpgsql security definer set search_path = public as $$
declare owner uuid;
begin
  if auth.uid() is null then raise exception 'Sign in to vote.'; end if;
  if new.target_type = 'thread' then
    select author_id into owner from public.discussion_threads where id = new.target_id;
  else
    select author_id into owner from public.discussion_posts where id = new.target_id;
  end if;
  if owner is null then raise exception 'Nothing to vote on.'; end if;
  if owner = auth.uid() then raise exception 'You cannot upvote your own post.'; end if;
  new.user_id := auth.uid();
  new.created_at := now();
  return new;
end $$;

create or replace function public.discussion_votes_after_change()
returns trigger language plpgsql security definer set search_path = public as $$
declare tt text; tid uuid; n integer;
begin
  tt := coalesce(new.target_type, old.target_type);
  tid := coalesce(new.target_id, old.target_id);
  select count(*) into n from public.discussion_votes where target_type = tt and target_id = tid;
  if tt = 'thread' then
    update public.discussion_threads set upvotes = n where id = tid;
  else
    update public.discussion_posts set upvotes = n where id = tid;
  end if;
  return null;
end $$;

-- ---------- reports ----------
create or replace function public.discussion_reports_before_insert()
returns trigger language plpgsql security definer set search_path = public as $$
declare ok boolean;
begin
  if auth.uid() is null then raise exception 'Sign in to report.'; end if;
  if new.target_type = 'thread' then
    select exists (select 1 from public.discussion_threads where id = new.target_id) into ok;
  else
    select exists (select 1 from public.discussion_posts where id = new.target_id) into ok;
  end if;
  if not ok then raise exception 'Nothing to report.'; end if;
  new.reporter_id := auth.uid();
  new.reason := btrim(coalesce(new.reason, ''));
  new.created_at := now();
  return new;
end $$;

create or replace function public.discussion_reports_after_change()
returns trigger language plpgsql security definer set search_path = public as $$
declare tt text; tid uuid; n integer;
begin
  tt := coalesce(new.target_type, old.target_type);
  tid := coalesce(new.target_id, old.target_id);
  select count(*) into n from public.discussion_reports where target_type = tt and target_id = tid;
  if tt = 'thread' then
    update public.discussion_threads set report_count = n where id = tid;
  else
    update public.discussion_posts set report_count = n where id = tid;
  end if;
  return null;
end $$;

-- when a post disappears, drop its votes and reports
create or replace function public.discussion_cleanup_after_delete()
returns trigger language plpgsql security definer set search_path = public as $$
declare tt text;
begin
  tt := case when tg_table_name = 'discussion_threads' then 'thread' else 'reply' end;
  delete from public.discussion_votes where target_type = tt and target_id = old.id;
  delete from public.discussion_reports where target_type = tt and target_id = old.id;
  return null;
end $$;

drop trigger if exists trg_threads_before_insert on public.discussion_threads;
create trigger trg_threads_before_insert before insert on public.discussion_threads
  for each row execute function public.discussion_threads_before_insert();
drop trigger if exists trg_posts_before_insert on public.discussion_posts;
create trigger trg_posts_before_insert before insert on public.discussion_posts
  for each row execute function public.discussion_posts_before_insert();
drop trigger if exists trg_posts_after_change on public.discussion_posts;
create trigger trg_posts_after_change after insert or delete on public.discussion_posts
  for each row execute function public.discussion_posts_after_change();
drop trigger if exists trg_votes_before_insert on public.discussion_votes;
create trigger trg_votes_before_insert before insert on public.discussion_votes
  for each row execute function public.discussion_votes_before_insert();
drop trigger if exists trg_votes_after_change on public.discussion_votes;
create trigger trg_votes_after_change after insert or delete on public.discussion_votes
  for each row execute function public.discussion_votes_after_change();
drop trigger if exists trg_reports_before_insert on public.discussion_reports;
create trigger trg_reports_before_insert before insert on public.discussion_reports
  for each row execute function public.discussion_reports_before_insert();
drop trigger if exists trg_reports_after_change on public.discussion_reports;
create trigger trg_reports_after_change after insert or delete on public.discussion_reports
  for each row execute function public.discussion_reports_after_change();
drop trigger if exists trg_threads_cleanup on public.discussion_threads;
create trigger trg_threads_cleanup after delete on public.discussion_threads
  for each row execute function public.discussion_cleanup_after_delete();
drop trigger if exists trg_posts_cleanup on public.discussion_posts;
create trigger trg_posts_cleanup after delete on public.discussion_posts
  for each row execute function public.discussion_cleanup_after_delete();

-- ---------- verify (teachers / admins only) ----------
create or replace function public.verify_discussion_reply(_reply_id uuid, _verified boolean)
returns void language plpgsql security definer set search_path = public as $$
declare tid uuid;
begin
  if auth.uid() is null or not public.is_teacher_or_admin(auth.uid()) then
    raise exception 'Only teachers and admins can verify answers.';
  end if;
  update public.discussion_posts set is_verified = _verified where id = _reply_id returning thread_id into tid;
  if tid is null then raise exception 'Reply not found.'; end if;
  perform public.discussion_recount(tid);
end $$;

-- ---------- privileges ----------
revoke all on public.discussion_threads, public.discussion_posts, public.discussion_votes, public.discussion_reports from anon, authenticated;
grant select on public.discussion_threads, public.discussion_posts to anon, authenticated;
grant insert, delete on public.discussion_threads, public.discussion_posts to authenticated;
grant select, insert, delete on public.discussion_votes to authenticated;
grant select, insert on public.discussion_reports to authenticated;

revoke execute on function
  public.discussion_attachments_ok(jsonb, uuid), public.discussion_recount(uuid),
  public.discussion_threads_before_insert(), public.discussion_posts_before_insert(), public.discussion_posts_after_change(),
  public.discussion_votes_before_insert(), public.discussion_votes_after_change(),
  public.discussion_reports_before_insert(), public.discussion_reports_after_change(), public.discussion_cleanup_after_delete()
  from public, anon, authenticated;
revoke execute on function public.verify_discussion_reply(uuid, boolean) from public, anon;
grant execute on function public.verify_discussion_reply(uuid, boolean) to authenticated;

-- ---------- policies ----------
drop policy if exists "Anyone can read threads" on public.discussion_threads;
create policy "Anyone can read threads" on public.discussion_threads for select using (true);
drop policy if exists "Signed-in users post threads" on public.discussion_threads;
create policy "Signed-in users post threads" on public.discussion_threads for insert to authenticated with check (author_id = auth.uid());
drop policy if exists "Authors and teachers delete threads" on public.discussion_threads;
create policy "Authors and teachers delete threads" on public.discussion_threads for delete to authenticated
  using (author_id = auth.uid() or public.is_teacher_or_admin(auth.uid()));

drop policy if exists "Anyone can read replies" on public.discussion_posts;
create policy "Anyone can read replies" on public.discussion_posts for select using (true);
drop policy if exists "Signed-in users post replies" on public.discussion_posts;
create policy "Signed-in users post replies" on public.discussion_posts for insert to authenticated with check (author_id = auth.uid());
drop policy if exists "Authors and teachers delete replies" on public.discussion_posts;
create policy "Authors and teachers delete replies" on public.discussion_posts for delete to authenticated
  using (author_id = auth.uid() or public.is_teacher_or_admin(auth.uid()));

drop policy if exists "Users read own votes" on public.discussion_votes;
create policy "Users read own votes" on public.discussion_votes for select to authenticated using (user_id = auth.uid());
drop policy if exists "Users add own votes" on public.discussion_votes;
create policy "Users add own votes" on public.discussion_votes for insert to authenticated with check (user_id = auth.uid());
drop policy if exists "Users remove own votes" on public.discussion_votes;
create policy "Users remove own votes" on public.discussion_votes for delete to authenticated using (user_id = auth.uid());

drop policy if exists "Users file reports" on public.discussion_reports;
create policy "Users file reports" on public.discussion_reports for insert to authenticated with check (reporter_id = auth.uid());
drop policy if exists "Teachers read reports" on public.discussion_reports;
create policy "Teachers read reports" on public.discussion_reports for select to authenticated
  using (public.is_teacher_or_admin(auth.uid()) or reporter_id = auth.uid());

-- ---------- media bucket: photos + PDFs only ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('discussion-media', 'discussion-media', true, 10485760,
        array['image/jpeg','image/png','image/webp','image/gif','application/pdf'])
on conflict (id) do update set public = true, file_size_limit = 10485760,
  allowed_mime_types = array['image/jpeg','image/png','image/webp','image/gif','application/pdf'];

drop policy if exists "Discussion media upload own folder" on storage.objects;
create policy "Discussion media upload own folder" on storage.objects for insert to authenticated
  with check (bucket_id = 'discussion-media' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "Discussion media delete own or teacher" on storage.objects;
create policy "Discussion media delete own or teacher" on storage.objects for delete to authenticated
  using (bucket_id = 'discussion-media' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_teacher_or_admin(auth.uid())));
