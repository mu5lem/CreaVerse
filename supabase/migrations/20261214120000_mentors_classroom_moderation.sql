-- Mentor workspaces + Classroom join requests, admin-only deletion in the Discussion Hub,
-- profanity filter, author reputation, synced study notes.

------------------------------------------------------------------
-- A. Discussion Hub: only authors and admins can delete
------------------------------------------------------------------
drop policy if exists "Authors and teachers delete threads" on public.discussion_threads;
create policy "Authors and admins delete threads" on public.discussion_threads
  for delete to authenticated
  using (author_id = auth.uid() or public.is_admin(auth.uid()));

drop policy if exists "Authors and teachers delete replies" on public.discussion_posts;
create policy "Authors and admins delete replies" on public.discussion_posts
  for delete to authenticated
  using (author_id = auth.uid() or public.is_admin(auth.uid()));

drop policy if exists "Teachers read reports" on public.discussion_reports;
create policy "Admins read reports" on public.discussion_reports
  for select to authenticated
  using (public.is_admin(auth.uid()) or reporter_id = auth.uid());

drop policy if exists "Discussion media delete own or teacher" on storage.objects;
create policy "Discussion media delete own or admin" on storage.objects
  for delete to authenticated
  using (bucket_id = 'discussion-media'
         and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin(auth.uid())));

------------------------------------------------------------------
-- B. Profanity filter (server side, cannot be bypassed from the browser)
------------------------------------------------------------------
create table if not exists public.blocked_terms (
  term text primary key check (term = lower(term) and term ~ '^[a-z]+$')
);
alter table public.blocked_terms enable row level security;
revoke all on public.blocked_terms from anon, authenticated;

insert into public.blocked_terms(term) values
  ('fuck'),('fucker'),('motherfucker'),('shit'),('bullshit'),('bitch'),('bastard'),('asshole'),
  ('cunt'),('whore'),('slut'),('nigger'),('nigga'),('faggot'),('retard'),('porn'),('pussy'),
  ('madarchod'),('behenchod'),('bhenchod'),('bhosdike'),('bhosdi'),('chutiya'),('chutia'),
  ('gandu'),('harami'),('haramzada'),('haramzadi'),('randi'),('lund'),('lauda'),('chod'),
  ('kanjar'),('kamini')
on conflict do nothing;

create or replace function public.filter_normalize(t text) returns text
language sql immutable set search_path = public as $$
  select btrim(regexp_replace(
    translate(lower(coalesce(t, '')), '@$0134578!|', 'asoieastbil'),
    '[^a-z]+', ' ', 'g'))
$$;

create or replace function public.filter_collapse(t text) returns text
language sql immutable set search_path = public as $$
  select regexp_replace(t, '(.)\1+', '\1', 'g')
$$;

create or replace function public.text_is_clean(t text) returns boolean
language plpgsql stable security definer set search_path = public as $$
declare
  n text := public.filter_normalize(t);
  c text := public.filter_collapse(n);
begin
  return not exists (
    select 1 from public.blocked_terms b
    where n ~ ('\m' || b.term || '(s|es|ed|ing|er|ers|in)?\M')
       or c ~ ('\m' || public.filter_collapse(b.term) || '(s|es|ed|ing|er|ers|in)?\M')
  );
end $$;
revoke all on function public.text_is_clean(text) from public, anon, authenticated;
revoke all on function public.filter_normalize(text) from public, anon, authenticated;
revoke all on function public.filter_collapse(text) from public, anon, authenticated;

create or replace function public.discussion_clean_guard() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_table_name = 'discussion_threads' then
    if not public.text_is_clean(new.title) or not public.text_is_clean(new.body) then
      raise exception 'Please keep the discussion respectful. Remove offensive words and try again.';
    end if;
  else
    if not public.text_is_clean(new.body) then
      raise exception 'Please keep the discussion respectful. Remove offensive words and try again.';
    end if;
  end if;
  return new;
end $$;
revoke all on function public.discussion_clean_guard() from public, anon, authenticated;

drop trigger if exists discussion_threads_clean on public.discussion_threads;
create trigger discussion_threads_clean before insert on public.discussion_threads
  for each row execute function public.discussion_clean_guard();
drop trigger if exists discussion_posts_clean on public.discussion_posts;
create trigger discussion_posts_clean before insert on public.discussion_posts
  for each row execute function public.discussion_clean_guard();

------------------------------------------------------------------
-- C. Author reputation (earned from the community and from mentors)
------------------------------------------------------------------
create or replace function public.discussion_reputation(_ids uuid[])
returns table(author_id uuid, points integer)
language sql stable security definer set search_path = public as $$
  select x.a, sum(x.p)::int from (
    select t.author_id a, t.upvotes p from public.discussion_threads t
      where t.author_id = any(_ids[1:100])
    union all
    select r.author_id, r.upvotes + case when r.is_verified then 15 else 0 end
      from public.discussion_posts r where r.author_id = any(_ids[1:100])
  ) x group by x.a
$$;
revoke all on function public.discussion_reputation(uuid[]) from public;
grant execute on function public.discussion_reputation(uuid[]) to anon, authenticated;

------------------------------------------------------------------
-- D. Study notes synced to the account
------------------------------------------------------------------
create table if not exists public.lab_study_notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  topic_id text not null check (char_length(topic_id) <= 80),
  topic_title text not null check (char_length(topic_title) <= 200),
  discipline text not null check (char_length(discipline) <= 40),
  summary text not null check (char_length(summary) <= 2000),
  metrics jsonb not null default '[]' check (jsonb_typeof(metrics) = 'array' and jsonb_array_length(metrics) <= 12),
  created_at timestamptz not null default now()
);
create index if not exists lab_study_notes_user_idx on public.lab_study_notes(user_id, created_at desc);
alter table public.lab_study_notes enable row level security;
revoke all on public.lab_study_notes from anon, authenticated;
grant select, insert, delete on public.lab_study_notes to authenticated;
create policy "Own notes read" on public.lab_study_notes for select to authenticated using (user_id = auth.uid());
create policy "Own notes insert" on public.lab_study_notes for insert to authenticated with check (user_id = auth.uid());
create policy "Own notes delete" on public.lab_study_notes for delete to authenticated using (user_id = auth.uid());

create or replace function public.lab_study_notes_trim() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  delete from public.lab_study_notes where id in (
    select id from public.lab_study_notes where user_id = new.user_id
    order by created_at desc offset 30);
  return null;
end $$;
revoke all on function public.lab_study_notes_trim() from public, anon, authenticated;
drop trigger if exists lab_study_notes_trim_trg on public.lab_study_notes;
create trigger lab_study_notes_trim_trg after insert on public.lab_study_notes
  for each row execute function public.lab_study_notes_trim();

------------------------------------------------------------------
-- E. Mentors, workspaces and Classroom join requests
------------------------------------------------------------------
create table if not exists public.mentor_applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  subject text not null check (char_length(subject) between 2 and 80),
  visibility text not null check (visibility in ('public', 'private')),
  answers jsonb not null check (jsonb_typeof(answers) = 'array' and jsonb_array_length(answers) between 1 and 6),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  review_note text check (char_length(review_note) <= 300),
  reviewed_by uuid references public.profiles(id),
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);
create unique index if not exists mentor_applications_one_pending on public.mentor_applications(user_id) where status = 'pending';
alter table public.mentor_applications enable row level security;
revoke all on public.mentor_applications from anon, authenticated;
grant select on public.mentor_applications to authenticated;
create policy "Own or admin read applications" on public.mentor_applications
  for select to authenticated using (user_id = auth.uid() or public.is_admin(auth.uid()));

create table if not exists public.mentor_workspaces (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  workspace_code text not null unique check (workspace_code ~ '^[A-Z0-9]{8}$'),
  subject text not null check (char_length(subject) between 2 and 80),
  visibility text not null check (visibility in ('public', 'private')),
  join_questions jsonb not null default '[]' check (jsonb_typeof(join_questions) = 'array' and jsonb_array_length(join_questions) <= 5),
  created_at timestamptz not null default now()
);
alter table public.mentor_workspaces enable row level security;
revoke all on public.mentor_workspaces from anon, authenticated;
grant select on public.mentor_workspaces to authenticated;
create policy "Own or admin read workspace" on public.mentor_workspaces
  for select to authenticated using (user_id = auth.uid() or public.is_admin(auth.uid()));

create table if not exists public.class_join_requests (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles(id) on delete cascade,
  class_code text not null references public.classes(class_code) on update cascade on delete cascade,
  answers jsonb not null default '[]' check (jsonb_typeof(answers) = 'array' and jsonb_array_length(answers) <= 5),
  status text not null default 'pending' check (status in ('pending', 'approved', 'denied')),
  decided_by uuid references public.profiles(id),
  decided_at timestamptz,
  created_at timestamptz not null default now()
);
create unique index if not exists class_join_requests_one_pending on public.class_join_requests(student_id, class_code) where status = 'pending';
create index if not exists class_join_requests_class_idx on public.class_join_requests(class_code, status);
alter table public.class_join_requests enable row level security;
revoke all on public.class_join_requests from anon, authenticated;
grant select on public.class_join_requests to authenticated;
create policy "Student reads own join requests" on public.class_join_requests
  for select to authenticated using (student_id = auth.uid());
create policy "Mentor reads requests for own classes" on public.class_join_requests
  for select to authenticated using (public.is_class_teacher(auth.uid(), class_code));
create policy "Admin reads join requests" on public.class_join_requests
  for select to authenticated using (public.is_admin(auth.uid()));

-- Joining is now request + approval only.
drop policy if exists "Students insert own enrollment" on public.enrollments;
revoke execute on function public.join_class(text) from authenticated, anon, public;
revoke execute on function public.request_role_upgrade(text, text) from authenticated, anon, public;

create or replace function public.mentor_clean_text(t text, maxlen int) returns text
language plpgsql stable set search_path = public as $$
declare v text := btrim(coalesce(t, ''));
begin
  if char_length(v) = 0 or char_length(v) > maxlen then
    raise exception 'Text must be between 1 and % characters.', maxlen;
  end if;
  if not public.text_is_clean(v) then
    raise exception 'Please keep the text respectful. Remove offensive words and try again.';
  end if;
  return v;
end $$;
revoke all on function public.mentor_clean_text(text, int) from public, anon, authenticated;

create or replace function public.notify_user(_uid uuid, _type text, _msg text, _link text)
returns void language sql security definer set search_path = public as $$
  insert into public.notifications(user_id, type, message, link) values (_uid, _type, _msg, _link)
$$;
revoke all on function public.notify_user(uuid, text, text, text) from public, anon, authenticated;

create or replace function public.apply_to_be_mentor(_subject text, _visibility text, _answers jsonb)
returns json language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid();
  v_role text;
  v_susp boolean;
  v_subject text;
  v_clean jsonb := '[]'::jsonb;
  v_item jsonb;
  v_a text;
  v_q text;
  v_name text;
  v_admin uuid;
begin
  if v_uid is null then raise exception 'Please sign in first.'; end if;
  select role, is_suspended, coalesce(username, full_name, 'A student')
    into v_role, v_susp, v_name from public.profiles where id = v_uid;
  if v_susp then raise exception 'Your account is suspended.'; end if;
  if v_role <> 'student' then raise exception 'You are already a mentor.'; end if;
  if _visibility not in ('public', 'private') then raise exception 'Choose public or private.'; end if;
  if exists (select 1 from public.mentor_applications where user_id = v_uid and status = 'pending') then
    raise exception 'You already have a request waiting for review.';
  end if;
  if jsonb_typeof(_answers) <> 'array' or jsonb_array_length(_answers) < 1 or jsonb_array_length(_answers) > 6 then
    raise exception 'Please answer all questions.';
  end if;
  v_subject := public.mentor_clean_text(_subject, 80);
  if char_length(v_subject) < 2 then raise exception 'Enter your subject or field.'; end if;
  for v_item in select * from jsonb_array_elements(_answers) loop
    v_q := left(btrim(coalesce(v_item->>'q', '')), 200);
    v_a := public.mentor_clean_text(v_item->>'a', 1000);
    if char_length(v_a) < 10 then raise exception 'Please write a little more for each answer.'; end if;
    v_clean := v_clean || jsonb_build_array(jsonb_build_object('q', v_q, 'a', v_a));
  end loop;
  insert into public.mentor_applications(user_id, subject, visibility, answers)
    values (v_uid, v_subject, _visibility, v_clean);
  for v_admin in select user_id from public.admin_users loop
    perform public.notify_user(v_admin, 'mentor_application',
      v_name || ' asked to become a mentor (' || v_subject || ').', '/admin/dashboard');
  end loop;
  return json_build_object('success', true);
end $$;

create or replace function public.review_mentor_application(_id uuid, _approve boolean, _note text default null)
returns json language plpgsql security definer set search_path = public, extensions as $$
declare
  v_admin uuid := auth.uid();
  v_app public.mentor_applications%rowtype;
  v_code text;
  v_alphabet constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  v_bytes bytea;
  v_i int;
  v_note text := nullif(left(btrim(coalesce(_note, '')), 300), '');
begin
  if v_admin is null or not public.is_admin(v_admin) then raise exception 'Not authorized'; end if;
  select * into v_app from public.mentor_applications where id = _id for update;
  if not found then raise exception 'Request not found'; end if;
  if v_app.status <> 'pending' then raise exception 'This request was already reviewed.'; end if;

  if not _approve then
    update public.mentor_applications set status = 'rejected', review_note = v_note,
      reviewed_by = v_admin, reviewed_at = now() where id = _id;
    perform public.notify_user(v_app.user_id, 'mentor_application',
      'Your mentor request was not approved this time.' || coalesce(' Note: ' || v_note, ''), '/classroom');
    return json_build_object('success', true, 'approved', false);
  end if;

  loop
    v_bytes := gen_random_bytes(8);
    v_code := '';
    for v_i in 0..7 loop
      v_code := v_code || substr(v_alphabet, (get_byte(v_bytes, v_i) % 32) + 1, 1);
    end loop;
    exit when not exists (select 1 from public.mentor_workspaces where workspace_code = v_code)
          and not exists (select 1 from public.classes where class_code = v_code);
  end loop;

  perform set_config('creaverse.bypass_profile_guard', 'on', true);
  update public.profiles set role = 'teacher' where id = v_app.user_id and role = 'student';
  perform set_config('creaverse.bypass_profile_guard', 'off', true);

  insert into public.mentor_workspaces(user_id, workspace_code, subject, visibility)
    values (v_app.user_id, v_code, v_app.subject, v_app.visibility);
  insert into public.classes(teacher_id, class_code, title, description)
    values (v_app.user_id, v_code, v_app.subject || ' Classroom', null);
  update public.mentor_applications set status = 'approved', review_note = v_note,
    reviewed_by = v_admin, reviewed_at = now() where id = _id;
  perform public.notify_user(v_app.user_id, 'mentor_application',
    'You are now a mentor! Your workspace code is ' || v_code || '.', '/mentor-studio');
  return json_build_object('success', true, 'approved', true, 'workspace_code', v_code);
end $$;

create or replace function public.update_mentor_workspace(_subject text, _visibility text, _questions jsonb)
returns json language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid();
  v_clean jsonb := '[]'::jsonb;
  v_q jsonb;
begin
  if v_uid is null or not exists (select 1 from public.mentor_workspaces where user_id = v_uid) then
    raise exception 'You do not have a mentor workspace.';
  end if;
  if _visibility not in ('public', 'private') then raise exception 'Choose public or private.'; end if;
  if jsonb_typeof(_questions) <> 'array' or jsonb_array_length(_questions) > 5 then
    raise exception 'You can set up to 5 questions.';
  end if;
  for v_q in select * from jsonb_array_elements(_questions) loop
    if jsonb_typeof(v_q) <> 'string' then raise exception 'Invalid question.'; end if;
    v_clean := v_clean || to_jsonb(public.mentor_clean_text(v_q #>> '{}', 200));
  end loop;
  update public.mentor_workspaces
     set subject = public.mentor_clean_text(_subject, 80), visibility = _visibility, join_questions = v_clean
   where user_id = v_uid;
  return json_build_object('success', true);
end $$;

create or replace function public.search_mentors(_q text)
returns table(workspace_code text, mentor_name text, subject text, visibility text, join_questions jsonb, student_count integer)
language plpgsql stable security definer set search_path = public as $$
declare
  v_q text := lower(btrim(coalesce(_q, '')));
  v_code text := upper(regexp_replace(coalesce(_q, ''), '[^A-Za-z0-9]', '', 'g'));
begin
  if auth.uid() is null then raise exception 'Please sign in first.'; end if;
  return query
    select w.workspace_code,
           coalesce(p.username, p.full_name, 'Mentor'),
           w.subject, w.visibility, w.join_questions,
           (select count(*)::int from public.enrollments e where e.class_code = w.workspace_code and not e.suspended)
      from public.mentor_workspaces w
      join public.profiles p on p.id = w.user_id
     where not p.is_suspended and p.deactivated_at is null
       and ( w.workspace_code = v_code
             or (w.visibility = 'public'
                 and (v_q = ''
                      or position(v_q in lower(coalesce(p.username, ''))) > 0
                      or position(v_q in lower(coalesce(p.full_name, ''))) > 0
                      or position(v_q in lower(w.subject)) > 0)) )
     order by (w.workspace_code = v_code) desc, 6 desc, 2
     limit 40;
end $$;

create or replace function public.request_to_join(_code text, _answers jsonb)
returns json language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid();
  v_code text := upper(regexp_replace(coalesce(_code, ''), '[^A-Za-z0-9]', '', 'g'));
  v_class public.classes%rowtype;
  v_questions jsonb;
  v_clean jsonb := '[]'::jsonb;
  v_n int;
  v_i int;
  v_name text;
begin
  if v_uid is null then raise exception 'Please sign in first.'; end if;
  if exists (select 1 from public.profiles where id = v_uid and is_suspended) then
    raise exception 'Your account is suspended.';
  end if;
  select * into v_class from public.classes where class_code = v_code;
  if not found then raise exception 'No classroom found with that code.'; end if;
  if v_class.teacher_id = v_uid then raise exception 'This is your own classroom.'; end if;
  if exists (select 1 from public.enrollments where class_code = v_code and student_id = v_uid) then
    raise exception 'You are already in this classroom.';
  end if;
  if exists (select 1 from public.class_join_requests where class_code = v_code and student_id = v_uid and status = 'pending') then
    raise exception 'Your request is already waiting for the mentor.';
  end if;
  if (select count(*) from public.class_join_requests where student_id = v_uid and created_at > now() - interval '1 day') >= 10 then
    raise exception 'Too many requests today. Please try again tomorrow.';
  end if;

  select coalesce(w.join_questions, '[]'::jsonb) into v_questions
    from public.mentor_workspaces w where w.user_id = v_class.teacher_id;
  v_questions := coalesce(v_questions, '[]'::jsonb);
  v_n := jsonb_array_length(v_questions);
  if v_n > 0 then
    if jsonb_typeof(_answers) <> 'array' or jsonb_array_length(_answers) <> v_n then
      raise exception 'Please answer all of the mentor''s questions.';
    end if;
    for v_i in 0..v_n - 1 loop
      v_clean := v_clean || jsonb_build_array(jsonb_build_object(
        'q', v_questions->>v_i,
        'a', public.mentor_clean_text(_answers->>v_i, 500)));
    end loop;
  end if;

  insert into public.class_join_requests(student_id, class_code, answers) values (v_uid, v_code, v_clean);
  select coalesce(username, full_name, 'A student') into v_name from public.profiles where id = v_uid;
  perform public.notify_user(v_class.teacher_id, 'join_request',
    v_name || ' asked to join ' || v_class.title || '.', '/mentor-studio/class/' || v_code);
  return json_build_object('success', true);
end $$;

create or replace function public.decide_join_request(_id uuid, _approve boolean)
returns json language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid();
  v_req public.class_join_requests%rowtype;
  v_title text;
begin
  select * into v_req from public.class_join_requests where id = _id for update;
  if not found then raise exception 'Request not found.'; end if;
  if v_uid is null or not public.is_class_teacher(v_uid, v_req.class_code) then
    raise exception 'Not authorized';
  end if;
  if v_req.status <> 'pending' then raise exception 'This request was already handled.'; end if;
  update public.class_join_requests
     set status = case when _approve then 'approved' else 'denied' end, decided_by = v_uid, decided_at = now()
   where id = _id;
  select title into v_title from public.classes where class_code = v_req.class_code;
  if _approve then
    insert into public.enrollments(class_code, student_id) values (v_req.class_code, v_req.student_id)
      on conflict do nothing;
    perform public.notify_user(v_req.student_id, 'join_request',
      'You were accepted into ' || v_title || '.', '/student/class/' || v_req.class_code);
  else
    perform public.notify_user(v_req.student_id, 'join_request',
      'Your request to join ' || v_title || ' was not accepted.', '/classroom');
  end if;
  return json_build_object('success', true);
end $$;

do $$
declare f text;
begin
  foreach f in array array[
    'apply_to_be_mentor(text,text,jsonb)', 'review_mentor_application(uuid,boolean,text)',
    'update_mentor_workspace(text,text,jsonb)', 'search_mentors(text)',
    'request_to_join(text,jsonb)', 'decide_join_request(uuid,boolean)'] loop
    execute format('revoke all on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end $$;
