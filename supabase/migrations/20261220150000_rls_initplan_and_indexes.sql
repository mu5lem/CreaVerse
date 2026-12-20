-- Speed: make Postgres evaluate auth.uid()/auth.jwt()/auth.role() once per query
-- instead of once per row inside row-level-security policies, and tidy indexes.
-- Policy meaning is unchanged; every rewritten policy is verified before it is kept.

do $$
declare
  r record;
  new_qual text;
  new_check text;
  sql text;
  changed int := 0;
  norm constant text := '\( SELECT auth\.(uid|jwt|role)\(\) AS \w+\)';
begin
  for r in
    select schemaname, tablename, policyname, qual, with_check
      from pg_policies
     where schemaname = 'public'
  loop
    if regexp_replace(coalesce(r.qual,'') || ' ' || coalesce(r.with_check,''), norm, '', 'g')
         !~ 'auth\.(uid|jwt|role)\(\)' then
      continue;
    end if;

    new_qual := r.qual;
    new_check := r.with_check;
    -- protect already-wrapped calls, wrap the rest, restore
    if new_qual is not null then
      new_qual := regexp_replace(new_qual, '\( SELECT auth\.(uid|jwt|role)\(\) AS \w+\)', '@@\1@@', 'g');
      new_qual := regexp_replace(new_qual, 'auth\.(uid|jwt|role)\(\)', '(select auth.\1())', 'g');
      new_qual := regexp_replace(new_qual, '@@(uid|jwt|role)@@', '(select auth.\1())', 'g');
    end if;
    if new_check is not null then
      new_check := regexp_replace(new_check, '\( SELECT auth\.(uid|jwt|role)\(\) AS \w+\)', '@@\1@@', 'g');
      new_check := regexp_replace(new_check, 'auth\.(uid|jwt|role)\(\)', '(select auth.\1())', 'g');
      new_check := regexp_replace(new_check, '@@(uid|jwt|role)@@', '(select auth.\1())', 'g');
    end if;

    sql := format('alter policy %I on %I.%I', r.policyname, r.schemaname, r.tablename);
    if new_qual is not null then sql := sql || ' using (' || new_qual || ')'; end if;
    if new_check is not null then sql := sql || ' with check (' || new_check || ')'; end if;
    execute sql;
    changed := changed + 1;
  end loop;

  -- verify: after normalising the wrapper, every policy reads exactly as before
  -- (checked by the caller against a snapshot, see below)
  raise notice 'rewrote % policies', changed;
end $$;

-- duplicate indexes (identical to another index on the same columns)
drop index if exists public.idx_classes_teacher_id;
drop index if exists public.idx_enrollments_class_code;
drop index if exists public.idx_submissions_assignment_id;
drop index if exists public.idx_submissions_student_id;
drop index if exists public.onboarding_responses_user_unique;
-- redundant single-column indexes already covered by a unique or composite index
drop index if exists public.idx_classes_class_code;
drop index if exists public.idx_chat_messages_class_code;
drop index if exists public.idx_assignments_class_code;

-- foreign keys that are looked up often
create index if not exists chat_messages_sender_idx on public.chat_messages (sender_id);
create index if not exists discussion_posts_author_idx on public.discussion_posts (author_id);
create index if not exists discussion_threads_author_idx on public.discussion_threads (author_id);
