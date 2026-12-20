-- Integrity fixes found in the logic audit.

-- 1. Notification links pointed at pages that do not exist (/teacher/...).
create or replace function public.notify_enrollment_request()
returns trigger language plpgsql security definer set search_path = public as $$
declare v_teacher uuid; v_name text; v_msg text;
begin
  select teacher_id into v_teacher from public.classes where class_code = new.class_code;
  select coalesce(nullif(full_name, ''), username, email) into v_name from public.profiles where id = new.student_id;
  if v_teacher is not null then
    v_msg := coalesce(v_name, 'A student') ||
      case when new.kind = 'leave' then ' requested to leave ' else ' requested reactivation in ' end ||
      new.class_code;
    insert into public.notifications(user_id, type, message, link)
    values (v_teacher, 'enrollment_request', v_msg, '/mentor-studio/class/' || new.class_code);
  end if;
  return new;
end $$;

create or replace function public.notify_submission_created()
returns trigger language plpgsql security definer set search_path = public as $$
declare v_teacher uuid; v_title text;
begin
  select c.teacher_id, a.title into v_teacher, v_title
    from public.assignments a join public.classes c on c.class_code = a.class_code
   where a.id = new.assignment_id;
  if v_teacher is not null then
    insert into public.notifications(user_id, type, message, link)
    select v_teacher, 'submission',
           'New submission received for: ' || coalesce(v_title, 'Assignment'),
           '/mentor-studio/assignment/' || new.assignment_id::text
     where coalesce((select (notification_preferences->>'submission')::boolean from public.profiles where id = v_teacher), true) = true;
  end if;
  return new;
end $$;

update public.notifications set link = replace(link, '/teacher/class/', '/mentor-studio/class/')
 where link like '/teacher/class/%';
update public.notifications set link = replace(link, '/teacher/assignment/', '/mentor-studio/assignment/')
 where link like '/teacher/assignment/%';

-- 2. Direct messages only between a class's mentor and a student enrolled in that class.
drop policy if exists "Participants can send DMs" on public.direct_messages;
create policy "Class mentor and student can send DMs" on public.direct_messages
  for insert to authenticated
  with check (
    sender_id = auth.uid()
    and (auth.uid() = teacher_id or auth.uid() = student_id)
    and public.is_class_teacher(teacher_id, class_code)
    and exists (select 1 from public.enrollments e
                 where e.class_code = direct_messages.class_code
                   and e.student_id = direct_messages.student_id and not e.suspended)
  );

-- 3. Submissions: only for classes you are an active member of; students cannot write
--    grades or feedback (quiz auto-scores are only accepted on first submission);
--    a graded submission can no longer be deleted and redone.
drop policy if exists "Students insert own submissions" on public.submissions;
create policy "Students insert own submissions" on public.submissions
  for insert to authenticated
  with check (
    student_id = auth.uid()
    and exists (select 1 from public.assignments a
                  join public.enrollments e on e.class_code = a.class_code
                 where a.id = submissions.assignment_id
                   and e.student_id = auth.uid() and not e.suspended)
  );

drop policy if exists "Students delete own submissions" on public.submissions;
create policy "Students delete own ungraded submissions" on public.submissions
  for delete to authenticated
  using (auth.uid() = student_id and grade is null and obtained_marks is null and feedback is null);

create or replace function public.submissions_guard_grading()
returns trigger language plpgsql security definer set search_path = public as $$
declare v_kind text; v_class text;
begin
  if auth.uid() is null or public.is_admin(auth.uid()) then return new; end if;
  select assignment_kind, class_code into v_kind, v_class from public.assignments where id = new.assignment_id;
  if public.is_class_teacher(auth.uid(), v_class) then return new; end if;
  -- A student is writing.
  if tg_op = 'INSERT' then
    if v_kind is distinct from 'quiz' then
      new.grade := null; new.obtained_marks := null; new.percentage := null;
    end if;
    new.feedback := null;
  else
    new.grade := old.grade; new.feedback := old.feedback;
    new.obtained_marks := old.obtained_marks; new.percentage := old.percentage;
  end if;
  return new;
end $$;
drop trigger if exists submissions_guard_grading on public.submissions;
create trigger submissions_guard_grading before insert or update on public.submissions
  for each row execute function public.submissions_guard_grading();

-- 4. A student suspended from a class can no longer post in its chat.
drop policy if exists "Class members send chat" on public.chat_messages;
create policy "Class members send chat" on public.chat_messages
  for insert to authenticated
  with check (
    sender_id = auth.uid()
    and (public.is_class_teacher(auth.uid(), class_code)
         or exists (select 1 from public.enrollments e
                     where e.class_code = chat_messages.class_code
                       and e.student_id = auth.uid() and not e.suspended))
  );

-- 5. An admin cannot demote or suspend themselves (would leave nobody in charge).
create or replace function public.admin_set_user_status(target_user_id uuid, new_role text, new_is_suspended boolean)
returns json language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid();
  v_old text;
begin
  if v_uid is null then raise exception 'Not authenticated'; end if;
  if not public.is_admin(v_uid) then raise exception 'Not authorized'; end if;
  if new_role not in ('student','teacher','admin') then raise exception 'Invalid role'; end if;
  if target_user_id = v_uid and (new_role <> 'admin' or new_is_suspended) then
    raise exception 'You cannot demote or suspend your own admin account.';
  end if;
  select role into v_old from public.profiles where id = target_user_id;
  if v_old = 'student' and new_role = 'teacher' then
    raise exception 'Use "Make mentor" to promote a student.';
  end if;

  perform set_config('creaverse.bypass_profile_guard', 'on', true);
  update public.profiles set role = new_role, is_suspended = new_is_suspended where id = target_user_id;
  perform set_config('creaverse.bypass_profile_guard', 'off', true);

  if new_role = 'admin' then
    insert into public.admin_users(user_id) values (target_user_id) on conflict do nothing;
  else
    delete from public.admin_users where user_id = target_user_id;
  end if;
  return json_build_object('success', true);
end $$;

-- 6. Join requests only reach active mentors.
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
  if not exists (select 1 from public.profiles
                  where id = v_class.teacher_id and role = 'teacher'
                    and not is_suspended and deactivated_at is null) then
    raise exception 'This mentor is not accepting requests right now.';
  end if;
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

