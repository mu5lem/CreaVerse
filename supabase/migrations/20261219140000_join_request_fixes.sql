-- Students can cancel a pending join request; only active mentors with a classroom are listed;
-- re-promoting a former mentor works.

create or replace function public.cancel_join_request(_id uuid)
returns json language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid();
  v_deleted int;
begin
  if v_uid is null then raise exception 'Please sign in first.'; end if;
  delete from public.class_join_requests
   where id = _id and student_id = v_uid and status = 'pending';
  get diagnostics v_deleted = row_count;
  if v_deleted = 0 then raise exception 'This request can no longer be cancelled.'; end if;
  return json_build_object('success', true);
end $$;
revoke all on function public.cancel_join_request(uuid) from public, anon;
grant execute on function public.cancel_join_request(uuid) to authenticated;

-- Public list: current mentors who still have at least one classroom.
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
           (select count(distinct e.student_id)::int
              from public.classes c
              join public.enrollments e on e.class_code = c.class_code and not e.suspended
             where c.teacher_id = w.user_id)
      from public.mentor_workspaces w
      join public.profiles p on p.id = w.user_id
     where p.role = 'teacher' and not p.is_suspended and p.deactivated_at is null
       and exists (select 1 from public.classes c where c.teacher_id = w.user_id)
       and ( w.workspace_code = v_code
             or (w.visibility = 'public'
                 and (v_q = ''
                      or position(v_q in lower(coalesce(p.username, ''))) > 0
                      or position(v_q in lower(coalesce(p.full_name, ''))) > 0
                      or position(v_q in lower(w.subject)) > 0)) )
     order by (w.workspace_code = v_code) desc, 6 desc, 2
     limit 40;
end $$;

-- A workspace code still works if the mentor deleted the class that carried it:
-- the request goes to that mentor's oldest remaining class.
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
  if not found then
    select c.* into v_class
      from public.mentor_workspaces w
      join public.classes c on c.teacher_id = w.user_id
     where w.workspace_code = v_code
     order by c.created_at limit 1;
    if not found then raise exception 'No classroom found with that code.'; end if;
    v_code := v_class.class_code;
  end if;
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

-- Re-promoting a former mentor reuses their workspace instead of failing on the duplicate.
create or replace function public.make_mentor(_user_id uuid, _subject text, _visibility text)
returns text language plpgsql security definer set search_path = public, extensions as $$
declare
  v_code text;
begin
  perform set_config('creaverse.bypass_profile_guard', 'on', true);
  update public.profiles set role = 'teacher' where id = _user_id and role = 'student';
  perform set_config('creaverse.bypass_profile_guard', 'off', true);

  select workspace_code into v_code from public.mentor_workspaces where user_id = _user_id;
  if v_code is null then
    v_code := public.mentor_unique_code();
    insert into public.mentor_workspaces(user_id, workspace_code, subject, visibility)
      values (_user_id, v_code, _subject, _visibility);
  else
    update public.mentor_workspaces set subject = _subject, visibility = _visibility
     where user_id = _user_id;
  end if;
  if not exists (select 1 from public.classes where teacher_id = _user_id) then
    insert into public.classes(teacher_id, class_code, title)
      values (_user_id,
              case when exists (select 1 from public.classes where class_code = v_code)
                   then public.mentor_unique_code() else v_code end,
              _subject || ' Classroom');
  end if;
  return v_code;
end $$;
