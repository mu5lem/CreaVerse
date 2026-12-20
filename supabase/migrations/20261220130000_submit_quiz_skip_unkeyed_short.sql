-- Short-answer questions without an answer key are marked by the mentor,
-- so they must not count towards the auto-scored total.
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
    k := coalesce(v_keys->(q->>'id'), '{}'::jsonb);
    a := _answers->(q->>'id');
    if q->>'kind' = 'short' and nullif(btrim(coalesce(k->>'answer', '')), '') is null then
      continue;
    end if;
    possible := possible + pts;
    if a is null or jsonb_typeof(a) <> 'object' then continue; end if;
    if q->>'kind' = 'mcq' then
      if a->>'kind' = 'mcq' and (a->>'selectedIndex') ~ '^\d+$' and (k->>'correctIndex') ~ '^\d+$'
         and (a->>'selectedIndex')::int = (k->>'correctIndex')::int then earned := earned + pts; end if;
    elsif q->>'kind' = 'tf' then
      if a->>'kind' = 'tf' and jsonb_typeof(a->'value') = 'boolean' and jsonb_typeof(k->'correct') = 'boolean'
         and a->'value' = k->'correct' then earned := earned + pts; end if;
    elsif q->>'kind' = 'short' then
      if a->>'kind' = 'short'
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
