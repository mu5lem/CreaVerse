-- Helper avoids RLS recursion between classes and profiles
create or replace function public.is_teacher_or_admin(_uid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = _uid and role in ('teacher','admin'))
$$;
revoke all on function public.is_teacher_or_admin(uuid) from public, anon;
grant execute on function public.is_teacher_or_admin(uuid) to authenticated;

-- Only teachers/admins may create classes
drop policy if exists "Teachers manage own classes" on public.classes;
create policy "Teachers manage own classes" on public.classes for all to authenticated
  using (teacher_id = auth.uid())
  with check (teacher_id = auth.uid() and public.is_teacher_or_admin(auth.uid()));

-- Supabase helper must not be callable from the API
do $$ begin
  if exists (select 1 from pg_proc where proname = 'rls_auto_enable' and pronamespace = 'public'::regnamespace) then
    revoke all on function public.rls_auto_enable() from public, anon, authenticated;
  end if;
end $$;
