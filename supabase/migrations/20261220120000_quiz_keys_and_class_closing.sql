-- 1. Quizzes: answer keys live in a table students can never read; scoring happens on the server.
-- 2. Classes close when their mentor is demoted; class codes can no longer be edited.
-- 3. Private messages are removed together with their classroom.

---------------------------------------------------------------- quiz answer keys
create table if not exists public.assignment_answer_keys (
  assignment_id uuid primary key
    references public.assignments(id) on delete cascade deferrable initially deferred,
  keys jsonb not null default '{}'::jsonb
);
alter table public.assignment_answer_keys enable row level security;
-- No policies on purpose: only the functions below (security definer) touch this table.

-- Splits answer keys out of assignments.questions before the row is stored, so the part
-- students can read (and Realtime broadcasts) never contains them. A field that is absent
-- keeps its saved key; a field sent as null clears it.
create or replace function public.assignments_hide_quiz_keys()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  q jsonb;
  qid text;
  k jsonb;
  old_keys jsonb;
  merged jsonb := '{}'::jsonb;
  stripped jsonb := '[]'::jsonb;
begin
  if new.questions is null or jsonb_typeof(new.questions) <> 'array' then
    delete from public.assignment_answer_keys where assignment_id = new.id;
    return new;
  end if;
  select keys into old_keys from public.assignment_answer_keys where assignment_id = new.id;
  old_keys := coalesce(old_keys, '{}'::jsonb);
  for q in select value from jsonb_array_elements(new.questions) loop
    stripped := stripped || jsonb_build_array(q - 'correctIndex' - 'correct' - 'answer');
    qid := q->>'id';
    if qid is null then continue; end if;
    k := '{}'::jsonb;
    if q ? 'correctIndex' then k := k || jsonb_build_object('correctIndex', q->'correctIndex'); end if;
    if q ? 'correct' then k := k || jsonb_build_object('correct', q->'correct'); end if;
    if q ? 'answer' then k := k || jsonb_build_object('answer', q->'answer'); end if;
    merged := merged || jsonb_build_object(qid, coalesce(old_keys->qid, '{}'::jsonb) || k);
  end loop;
  new.questions := stripped;
  insert into public.assignment_answer_keys(assignment_id, keys) values (new.id, merged)
    on conflict (assignment_id) do update set keys = excluded.keys;
  return new;
end $$;
drop trigger if exists assignments_hide_quiz_keys on public.assignments;
create trigger assignments_hide_quiz_keys before insert or update of questions on public.assignments
  for each row execute function public.assignments_hide_quiz_keys();

-- Existing quizzes (if any) get their keys moved out of the readable column.
update public.assignments set questions = questions where questions is not null;

-- The class's mentor (or an admin) gets the questions back together with their keys.
create or replace function public.quiz_questions_with_keys(_assignment_id uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare v_class text; v_q jsonb; v_keys jsonb;
begin
  select class_code, questions into v_class, v_q from public.assignments where id = _assignment_id;
  if not found then return null; end if;
  if not (public.is_class_teacher(auth.uid(), v_class) or public.is_admin(auth.uid())) then
    raise exception 'Not authorized';
  end if;
  if v_q is null or jsonb_typeof(v_q) <> 'array' then return v_q; end if;
  select keys into v_keys from public.assignment_answer_keys where assignment_id = _assignment_id;
  v_keys := coalesce(v_keys, '{}'::jsonb);
  return (select coalesce(jsonb_agg(e.value || coalesce(v_keys->(e.value->>'id'), '{}'::jsonb) order by e.ord), '[]'::jsonb)
            from jsonb_array_elements(v_q) with ordinality as e(value, ord));
end $$;
revoke all on function public.quiz_questions_with_keys(uuid) from public, anon;
grant execute on function public.quiz_questions_with_keys(uuid) to authenticated;

-- A student submits a quiz once; the score is worked out here, never in the browser.
create or replace function public.submit_quiz(_assignment_id uuid, _answers jsonb)
returns json language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid();
  v_a public.assignments%rowtype;
  v_keys jsonb;
  q jsonb; k jsonb; a jsonb;
  pts numeric; earned numeric := 0; possible numeric := 0; percent numeric;
begin
  if v_uid is null then raise exception 'Please sign in first.'; end if;
  select * into v_a from public.assignments where id = _assignment_id;
  if not found or v_a.assignment_kind <> 'quiz' then raise exception 'Quiz not found.'; end if;
  if not exists (select 1 from public.enrollments e
                  where e.class_code = v_a.class_code and e.student_id = v_uid and not e.suspended)
     or not public.class_is_open(v_a.class_code) then
    raise exception 'You cannot submit to this class right now.';
  end if;
  if exists (select 1 from public.submissions where assignment_id = _assignment_id and student_id = v_uid) then
    raise exception 'You have already submitted this quiz.';
  end if;
  if jsonb_typeof(_answers) <> 'object' or octet_length(_answers::text) > 100000 then
    raise exception 'Invalid answers.';
  end if;
  select keys into v_keys from public.assignment_answer_keys where assignment_id = _assignment_id;
  v_keys := coalesce(v_keys, '{}'::jsonb);

  for q in select value from jsonb_array_elements(coalesce(v_a.questions, '[]'::jsonb)) loop
    pts := greatest(coalesce((q->>'points')::numeric, 0), 0);
    possible := possible + pts;
    k := coalesce(v_keys->(q->>'id'), '{}'::jsonb);
    a := _answers->(q->>'id');
    if a is null or jsonb_typeof(a) <> 'object' then continue; end if;
    if q->>'kind' = 'mcq' then
      if a->>'kind' = 'mcq' and (a->>'selectedIndex') ~ '^\d+$' and (k->>'correctIndex') ~ '^\d+$'
         and (a->>'selectedIndex')::int = (k->>'correctIndex')::int then earned := earned + pts; end if;
    elsif q->>'kind' = 'tf' then
      if a->>'kind' = 'tf' and jsonb_typeof(a->'value') = 'boolean' and jsonb_typeof(k->'correct') = 'boolean'
         and a->'value' = k->'correct' then earned := earned + pts; end if;
    elsif q->>'kind' = 'short' then
      if a->>'kind' = 'short' and nullif(btrim(coalesce(k->>'answer', '')), '') is not null
         and lower(btrim(coalesce(a->>'text', ''))) = lower(btrim(k->>'answer')) then earned := earned + pts; end if;
    end if;
  end loop;
  percent := case when possible > 0 then round(earned / possible * 1000) / 10 end;

  perform set_config('creaverse.quiz_scoring', 'on', true);
  insert into public.submissions(assignment_id, student_id, answers, obtained_marks, percentage, grade, submitted_at)
    values (_assignment_id, v_uid, _answers, earned, percent, percent::text, now());
  perform set_config('creaverse.quiz_scoring', 'off', true);
  return json_build_object('success', true, 'earned', earned, 'possible', possible, 'percentage', percent);
end $$;
revoke all on function public.submit_quiz(uuid, jsonb) from public, anon;
grant execute on function public.submit_quiz(uuid, jsonb) to authenticated;

-- Students can no longer write quiz results (or grades) themselves.
create or replace function public.submissions_guard_grading()
returns trigger language plpgsql security definer set search_path = public as $$
declare v_kind text; v_class text;
begin
  if auth.uid() is null or public.is_admin(auth.uid()) then return new; end if;
  if current_setting('creaverse.quiz_scoring', true) = 'on' then return new; end if;
  select assignment_kind, class_code into v_kind, v_class from public.assignments where id = new.assignment_id;
  if public.is_class_teacher(auth.uid(), v_class) then return new; end if;
  if v_kind = 'quiz' then
    raise exception 'Quizzes are submitted through the quiz form and cannot be changed afterwards.';
  end if;
  if tg_op = 'INSERT' then
    new.grade := null; new.obtained_marks := null; new.percentage := null; new.feedback := null;
  else
    new.grade := old.grade; new.feedback := old.feedback;
    new.obtained_marks := old.obtained_marks; new.percentage := old.percentage;
  end if;
  return new;
end $$;

---------------------------------------------------------------- closing classes
alter table public.classes add column if not exists closed_at timestamptz;

create or replace function public.class_is_open(_code text)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.classes where class_code = _code and closed_at is null)
$$;

-- Codes are generated, never edited, and never collide with another mentor's workspace code.
create or replace function public.classes_guard()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'UPDATE' then
    if new.class_code is distinct from old.class_code and auth.uid() is not null then
      raise exception 'A class code cannot be changed.';
    end if;
    if new.closed_at is distinct from old.closed_at and auth.uid() is not null
       and not public.is_admin(auth.uid()) then
      raise exception 'Only an admin can open or close a class.';
    end if;
    return new;
  end if;
  if new.class_code !~ '^[A-Z0-9]{6,12}$' then raise exception 'Invalid class code.'; end if;
  if exists (select 1 from public.mentor_workspaces w
              where w.workspace_code = new.class_code and w.user_id <> new.teacher_id) then
    raise exception 'That class code is taken.';
  end if;
  new.closed_at := null;
  return new;
end $$;
drop trigger if exists classes_guard on public.classes;
create trigger classes_guard before insert or update on public.classes
  for each row execute function public.classes_guard();

-- Demoted to student: classes close, waiting requests go away, students are told.
-- Becoming a mentor again reopens them.
create or replace function public.profiles_role_class_state()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if old.role in ('teacher', 'admin') and new.role = 'student' then
    update public.classes set closed_at = now() where teacher_id = new.id and closed_at is null;
    delete from public.class_join_requests r
     where r.status = 'pending'
       and r.class_code in (select class_code from public.classes where teacher_id = new.id);
    insert into public.notifications(user_id, type, message, link)
    select e.student_id, 'class_closed',
           'Your class "' || c.title || '" was closed because its mentor is no longer teaching.',
           '/student/class/' || c.class_code
      from public.classes c join public.enrollments e on e.class_code = c.class_code
     where c.teacher_id = new.id;
  elsif new.role in ('teacher', 'admin') and old.role = 'student' then
    update public.classes set closed_at = null where teacher_id = new.id and closed_at is not null;
  end if;
  return new;
end $$;
drop trigger if exists profiles_role_class_state on public.profiles;
create trigger profiles_role_class_state after update of role on public.profiles
  for each row when (old.role is distinct from new.role)
  execute function public.profiles_role_class_state();

-- Close the class that already belongs to a former mentor.
update public.classes c set closed_at = now()
  from public.profiles p where p.id = c.teacher_id and p.role = 'student' and c.closed_at is null;

-- Closed classes accept no new work, chat or messages.
drop policy if exists "Students insert own submissions" on public.submissions;
create policy "Students insert own submissions" on public.submissions
  for insert to authenticated
  with check (
    student_id = auth.uid()
    and exists (select 1 from public.assignments a
                  join public.enrollments e on e.class_code = a.class_code
                 where a.id = submissions.assignment_id
                   and e.student_id = auth.uid() and not e.suspended
                   and public.class_is_open(a.class_code))
  );

drop policy if exists "Class members send chat" on public.chat_messages;
create policy "Class members send chat" on public.chat_messages
  for insert to authenticated
  with check (
    sender_id = auth.uid()
    and public.class_is_open(class_code)
    and (public.is_class_teacher(auth.uid(), class_code)
         or exists (select 1 from public.enrollments e
                     where e.class_code = chat_messages.class_code
                       and e.student_id = auth.uid() and not e.suspended))
  );

drop policy if exists "Class mentor and student can send DMs" on public.direct_messages;
create policy "Class mentor and student can send DMs" on public.direct_messages
  for insert to authenticated
  with check (
    sender_id = auth.uid()
    and (auth.uid() = teacher_id or auth.uid() = student_id)
    and public.class_is_open(class_code)
    and public.is_class_teacher(teacher_id, class_code)
    and exists (select 1 from public.enrollments e
                 where e.class_code = direct_messages.class_code
                   and e.student_id = direct_messages.student_id and not e.suspended)
  );

-- Only open classes can be found or joined.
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
             where c.teacher_id = w.user_id and c.closed_at is null)
      from public.mentor_workspaces w
      join public.profiles p on p.id = w.user_id
     where p.role = 'teacher' and not p.is_suspended and p.deactivated_at is null
       and exists (select 1 from public.classes c where c.teacher_id = w.user_id and c.closed_at is null)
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
  if not found then
    select c.* into v_class
      from public.mentor_workspaces w
      join public.classes c on c.teacher_id = w.user_id and c.closed_at is null
     where w.workspace_code = v_code
     order by c.created_at limit 1;
    if not found then raise exception 'No classroom found with that code.'; end if;
    v_code := v_class.class_code;
  end if;
  if v_class.closed_at is not null then raise exception 'This classroom is closed.'; end if;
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

---------------------------------------------------------------- private messages follow their class
delete from public.direct_messages d
 where not exists (select 1 from public.classes c where c.class_code = d.class_code);
alter table public.direct_messages
  add constraint direct_messages_class_code_fkey
  foreign key (class_code) references public.classes(class_code) on update cascade on delete cascade;
