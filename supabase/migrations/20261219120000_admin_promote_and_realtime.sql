-- Admin can promote any student straight to mentor; live updates for roles, requests and classes.

-- Shared generator for unique 8-character workspace / class codes.
create or replace function public.mentor_unique_code()
returns text language plpgsql security definer set search_path = public, extensions as $$
declare
  v_alphabet constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  v_bytes bytea;
  v_code text;
  v_i int;
begin
  loop
    v_bytes := gen_random_bytes(8);
    v_code := '';
    for v_i in 0..7 loop
      v_code := v_code || substr(v_alphabet, (get_byte(v_bytes, v_i) % 32) + 1, 1);
    end loop;
    exit when not exists (select 1 from public.mentor_workspaces where workspace_code = v_code)
          and not exists (select 1 from public.classes where class_code = v_code);
  end loop;
  return v_code;
end $$;
revoke all on function public.mentor_unique_code() from public, anon, authenticated;

-- Turns a student into a mentor and gives them a workspace and a first classroom.
create or replace function public.make_mentor(_user_id uuid, _subject text, _visibility text)
returns text language plpgsql security definer set search_path = public, extensions as $$
declare
  v_code text := public.mentor_unique_code();
begin
  perform set_config('creaverse.bypass_profile_guard', 'on', true);
  update public.profiles set role = 'teacher' where id = _user_id and role = 'student';
  perform set_config('creaverse.bypass_profile_guard', 'off', true);
  insert into public.mentor_workspaces(user_id, workspace_code, subject, visibility)
    values (_user_id, v_code, _subject, _visibility);
  insert into public.classes(teacher_id, class_code, title, description)
    values (_user_id, v_code, _subject || ' Classroom', null);
  return v_code;
end $$;
revoke all on function public.make_mentor(uuid, text, text) from public, anon, authenticated;

-- Approving an application now reuses make_mentor.
create or replace function public.review_mentor_application(_id uuid, _approve boolean, _note text default null)
returns json language plpgsql security definer set search_path = public, extensions as $$
declare
  v_admin uuid := auth.uid();
  v_app public.mentor_applications%rowtype;
  v_code text;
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

  v_code := public.make_mentor(v_app.user_id, v_app.subject, v_app.visibility);
  update public.mentor_applications set status = 'approved', review_note = v_note,
    reviewed_by = v_admin, reviewed_at = now() where id = _id;
  perform public.notify_user(v_app.user_id, 'mentor_application',
    'You are now a mentor! Your workspace code is ' || v_code || '.', '/mentor-studio');
  return json_build_object('success', true, 'approved', true, 'workspace_code', v_code);
end $$;

-- Admin promotes a student directly, with no request needed.
create or replace function public.admin_promote_to_mentor(_user_id uuid, _subject text, _visibility text default 'public')
returns json language plpgsql security definer set search_path = public, extensions as $$
declare
  v_admin uuid := auth.uid();
  v_role text;
  v_subject text := public.mentor_clean_text(_subject, 80);
  v_code text;
begin
  if v_admin is null or not public.is_admin(v_admin) then raise exception 'Not authorized'; end if;
  if _visibility not in ('public', 'private') then raise exception 'Choose public or private.'; end if;
  if char_length(v_subject) < 2 then raise exception 'Enter a subject or field.'; end if;
  select role into v_role from public.profiles where id = _user_id for update;
  if not found then raise exception 'User not found.'; end if;
  if v_role <> 'student' then raise exception 'Only students can be promoted to mentor.'; end if;

  v_code := public.make_mentor(_user_id, v_subject, _visibility);
  -- Close any request this person still had waiting.
  update public.mentor_applications set status = 'approved',
    review_note = 'Promoted directly by an admin.', reviewed_by = v_admin, reviewed_at = now()
    where user_id = _user_id and status = 'pending';
  perform public.notify_user(_user_id, 'mentor_application',
    'You are now a mentor! Your workspace code is ' || v_code || '.', '/mentor-studio');
  return json_build_object('success', true, 'workspace_code', v_code);
end $$;
revoke all on function public.admin_promote_to_mentor(uuid, text, text) from public, anon;
grant execute on function public.admin_promote_to_mentor(uuid, text, text) to authenticated;

-- The generic role switch must not create a mentor without a workspace.
create or replace function public.admin_set_user_status(target_user_id uuid, new_role text, new_is_suspended boolean)
returns json language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid();
  v_old text;
begin
  if v_uid is null then raise exception 'Not authenticated'; end if;
  if not public.is_admin(v_uid) then raise exception 'Not authorized'; end if;
  if new_role not in ('student','teacher','admin') then raise exception 'Invalid role'; end if;
  select role into v_old from public.profiles where id = target_user_id;
  if v_old = 'student' and new_role = 'teacher' then
    raise exception 'Use "Make mentor" to promote a student.';
  end if;

  perform set_config('creaverse.bypass_profile_guard', 'on', true);
  update public.profiles
     set role = new_role, is_suspended = new_is_suspended
   where id = target_user_id;
  perform set_config('creaverse.bypass_profile_guard', 'off', true);

  if new_role = 'admin' then
    insert into public.admin_users(user_id) values (target_user_id) on conflict do nothing;
  else
    delete from public.admin_users where user_id = target_user_id;
  end if;

  return json_build_object('success', true);
end $$;

-- Live updates: every change below reaches affected screens straight away (RLS still applies).
do $$
declare
  t text;
begin
  foreach t in array array[
    'mentor_applications', 'class_join_requests', 'mentor_workspaces', 'classes',
    'enrollments', 'enrollment_requests', 'assignments', 'submissions'
  ] loop
    if not exists (
      select 1 from pg_publication_tables
      where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = t
    ) then
      execute format('alter publication supabase_realtime add table public.%I', t);
    end if;
  end loop;
end $$;
