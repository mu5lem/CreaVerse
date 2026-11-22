CREATE TABLE IF NOT EXISTS public.academy_progress (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  resource_id text NOT NULL CHECK (char_length(resource_id) BETWEEN 1 AND 120),
  status text NOT NULL DEFAULT 'done' CHECK (status IN ('started', 'done')),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, resource_id)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.academy_progress TO authenticated;
GRANT ALL ON public.academy_progress TO service_role;
ALTER TABLE public.academy_progress ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own academy progress"
  ON public.academy_progress FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
CREATE INDEX IF NOT EXISTS academy_progress_user_updated_idx
  ON public.academy_progress (user_id, updated_at DESC);

CREATE OR REPLACE FUNCTION public.recompute_journal_streak(_user uuid)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_streak integer := 0;
  v_expected date := current_date;
  v_day date;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.journal_entries WHERE user_id = _user AND entry_date = current_date) THEN
    v_expected := current_date - 1;
  END IF;

  FOR v_day IN
    SELECT DISTINCT entry_date FROM public.journal_entries
    WHERE user_id = _user AND entry_date <= current_date
    ORDER BY entry_date DESC
  LOOP
    EXIT WHEN v_day <> v_expected;
    v_streak := v_streak + 1;
    v_expected := v_expected - 1;
  END LOOP;

  PERFORM set_config('creaverse.bypass_profile_guard', 'on', true);
  UPDATE public.profiles SET current_streak = v_streak WHERE id = _user AND current_streak IS DISTINCT FROM v_streak;
  PERFORM set_config('creaverse.bypass_profile_guard', 'off', true);
  RETURN v_streak;
END;
$$;

CREATE OR REPLACE FUNCTION public.journal_entries_update_streak()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  PERFORM public.recompute_journal_streak(COALESCE(NEW.user_id, OLD.user_id));
  RETURN NULL;
END;
$$;

DROP TRIGGER IF EXISTS journal_entries_streak ON public.journal_entries;
CREATE TRIGGER journal_entries_streak
  AFTER INSERT OR UPDATE OF entry_date OR DELETE ON public.journal_entries
  FOR EACH ROW EXECUTE FUNCTION public.journal_entries_update_streak();

REVOKE ALL ON FUNCTION public.recompute_journal_streak(uuid) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.journal_entries_update_streak() FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.my_journal_streak()
RETURNS integer
LANGUAGE plpgsql
STABLE
SECURITY INVOKER
SET search_path = public
AS $$
DECLARE
  v_streak integer := 0;
  v_expected date := current_date;
  v_day date;
BEGIN
  IF auth.uid() IS NULL THEN
    RETURN 0;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.journal_entries WHERE user_id = auth.uid() AND entry_date = current_date) THEN
    v_expected := current_date - 1;
  END IF;
  FOR v_day IN
    SELECT DISTINCT entry_date FROM public.journal_entries
    WHERE user_id = auth.uid() AND entry_date <= current_date
    ORDER BY entry_date DESC
  LOOP
    EXIT WHEN v_day <> v_expected;
    v_streak := v_streak + 1;
    v_expected := v_expected - 1;
  END LOOP;
  RETURN v_streak;
END;
$$;
REVOKE ALL ON FUNCTION public.my_journal_streak() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.my_journal_streak() TO authenticated;

CREATE OR REPLACE FUNCTION public.profiles_guard_privileged_columns()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_bypass text;
BEGIN
  BEGIN
    v_bypass := current_setting('creaverse.bypass_profile_guard', true);
  EXCEPTION WHEN others THEN
    v_bypass := NULL;
  END;
  IF v_bypass = 'on' THEN
    RETURN NEW;
  END IF;
  IF auth.uid() IS NULL THEN
    RETURN NEW;
  END IF;
  IF public.is_admin(auth.uid()) THEN
    RETURN NEW;
  END IF;
  IF NEW.role IS DISTINCT FROM OLD.role THEN
    RAISE EXCEPTION 'Not allowed to change role directly';
  END IF;
  IF NEW.is_suspended IS DISTINCT FROM OLD.is_suspended THEN
    RAISE EXCEPTION 'Not allowed to change suspension status';
  END IF;
  IF NEW.current_streak IS DISTINCT FROM OLD.current_streak THEN
    RAISE EXCEPTION 'Streak is maintained automatically';
  END IF;
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.profiles_guard_privileged_columns() FROM PUBLIC, anon, authenticated;

DO $$
DECLARE r record;
BEGIN
  FOR r IN SELECT DISTINCT user_id FROM public.journal_entries LOOP
    PERFORM public.recompute_journal_streak(r.user_id);
  END LOOP;
END $$;