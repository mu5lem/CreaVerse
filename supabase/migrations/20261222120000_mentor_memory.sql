-- AI Mentor memory: a few short study facts per signed-in student (name they like, level, weak
-- topics, language). Guests keep the same list on their device only.
CREATE TABLE IF NOT EXISTS public.mentor_memory (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  facts jsonb NOT NULL DEFAULT '[]'::jsonb
    CHECK (jsonb_typeof(facts) = 'array' AND jsonb_array_length(facts) <= 12 AND pg_column_size(facts) < 4000),
  enabled boolean NOT NULL DEFAULT true,
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.mentor_memory ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.mentor_memory TO authenticated;
GRANT ALL ON public.mentor_memory TO service_role;

DROP POLICY IF EXISTS "Own memory select" ON public.mentor_memory;
DROP POLICY IF EXISTS "Own memory insert" ON public.mentor_memory;
DROP POLICY IF EXISTS "Own memory update" ON public.mentor_memory;
DROP POLICY IF EXISTS "Own memory delete" ON public.mentor_memory;
CREATE POLICY "Own memory select" ON public.mentor_memory FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "Own memory insert" ON public.mentor_memory FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "Own memory update" ON public.mentor_memory FOR UPDATE TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY "Own memory delete" ON public.mentor_memory FOR DELETE TO authenticated USING (user_id = auth.uid());
