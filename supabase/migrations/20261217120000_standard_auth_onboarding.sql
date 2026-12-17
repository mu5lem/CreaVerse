-- Standard email/Google auth: real emails (OTP-verified), usernames chosen at
-- sign-up or on first Google login, and an `onboarded` flag for the welcome step.

ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS onboarded boolean NOT NULL DEFAULT false;
UPDATE public.profiles SET onboarded = true WHERE onboarded = false;

CREATE OR REPLACE FUNCTION public.username_valid(_u text)
RETURNS boolean LANGUAGE sql IMMUTABLE SET search_path = public AS $$
  SELECT _u ~ '^[a-z0-9][a-z0-9._-]{2,23}$'
     AND _u NOT IN ('admin','administrator','creaverse','support','moderator','root','system','team');
$$;

CREATE OR REPLACE FUNCTION public.username_available(_u text)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT public.username_valid(lower(trim(_u)))
     AND NOT EXISTS (SELECT 1 FROM public.profiles WHERE lower(username) = lower(trim(_u)));
$$;
REVOKE ALL ON FUNCTION public.username_available(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.username_available(text) TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  _chosen text := lower(trim(COALESCE(NEW.raw_user_meta_data->>'username', '')));
  _base text;
  _name text;
  _done boolean := false;
BEGIN
  IF _chosen <> '' AND public.username_available(_chosen) THEN
    _name := _chosen;
    _done := true;
  ELSE
    _base := regexp_replace(lower(split_part(COALESCE(NEW.email, ''), '@', 1)), '[^a-z0-9._-]', '', 'g');
    IF length(_base) < 3 OR NOT public.username_valid(left(_base, 24)) THEN _base := 'learner'; END IF;
    _base := left(_base, 24);
    _name := _base;
    WHILE NOT public.username_available(_name) LOOP
      _name := left(_base, 19) || floor(random() * 9000 + 1000)::int::text;
    END LOOP;
  END IF;

  INSERT INTO public.profiles (id, email, full_name, role, username, school, onboarded)
  VALUES (
    NEW.id,
    COALESCE(NEW.email, ''),
    COALESCE(
      NULLIF(trim(NEW.raw_user_meta_data->>'full_name'), ''),
      NULLIF(trim(NEW.raw_user_meta_data->>'name'), ''),
      split_part(COALESCE(NEW.email, ''), '@', 1)
    ),
    'student',
    _name,
    NULLIF(left(trim(COALESCE(NEW.raw_user_meta_data->>'school', '')), 150), ''),
    _done
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.handle_new_user() TO service_role;

CREATE OR REPLACE FUNCTION public.complete_profile(_username text, _full_name text, _school text DEFAULT NULL)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  _u text := lower(trim(COALESCE(_username, '')));
  _n text := trim(COALESCE(_full_name, ''));
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Not signed in'; END IF;
  IF NOT public.username_valid(_u) THEN
    RAISE EXCEPTION 'Username must be 3-24 characters: letters, numbers, . _ -';
  END IF;
  IF length(_n) < 2 OR length(_n) > 100 THEN RAISE EXCEPTION 'Please enter your full name'; END IF;
  IF EXISTS (SELECT 1 FROM public.profiles WHERE lower(username) = _u AND id <> auth.uid()) THEN
    RAISE EXCEPTION 'That username is already taken';
  END IF;
  PERFORM set_config('creaverse.bypass_profile_guard', 'on', true);
  UPDATE public.profiles
     SET username = _u, full_name = _n,
         school = NULLIF(left(trim(COALESCE(_school, '')), 150), ''),
         onboarded = true
   WHERE id = auth.uid();
  PERFORM set_config('creaverse.bypass_profile_guard', 'off', true);
END;
$$;
REVOKE ALL ON FUNCTION public.complete_profile(text, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.complete_profile(text, text, text) TO authenticated;
