-- Google sign-in: give OAuth users a unique username automatically.
-- Username/password users keep choosing their own (set by the client after sign-up).
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _provider text := COALESCE(NEW.raw_app_meta_data->>'provider', 'email');
  _base text;
  _name text;
BEGIN
  IF _provider = 'google' THEN
    _base := regexp_replace(lower(split_part(COALESCE(NEW.email, ''), '@', 1)), '[^a-z0-9._-]', '', 'g');
    IF length(_base) < 3 THEN _base := 'learner'; END IF;
    _base := left(_base, 24);
    _name := _base;
    WHILE EXISTS (SELECT 1 FROM public.profiles WHERE lower(username) = _name) LOOP
      _name := _base || floor(random() * 9000 + 1000)::int::text;
    END LOOP;
  END IF;

  INSERT INTO public.profiles (id, email, full_name, role, username)
  VALUES (
    NEW.id,
    COALESCE(NEW.email, ''),
    COALESCE(
      NULLIF(NEW.raw_user_meta_data->>'full_name', ''),
      NULLIF(NEW.raw_user_meta_data->>'name', ''),
      split_part(COALESCE(NEW.email, ''), '@', 1)
    ),
    'student',
    _name
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.handle_new_user() TO service_role;
