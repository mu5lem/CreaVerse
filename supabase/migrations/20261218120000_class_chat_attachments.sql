-- Class chat: pictures and documents (private bucket, class members only).
ALTER TABLE public.chat_messages
  ADD COLUMN IF NOT EXISTS attachment_path text,
  ADD COLUMN IF NOT EXISTS attachment_name text,
  ADD COLUMN IF NOT EXISTS attachment_type text;
ALTER TABLE public.chat_messages ADD CONSTRAINT chat_message_has_content
  CHECK (length(btrim(message_text)) > 0 OR attachment_path IS NOT NULL) NOT VALID;

UPDATE storage.buckets SET file_size_limit = 15728640 WHERE id = 'classroom-files';

DROP POLICY IF EXISTS "Class members upload chat files" ON storage.objects;
CREATE POLICY "Class members upload chat files" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'classroom-files'
    AND (storage.foldername(name))[1] = 'chat'
    AND (storage.foldername(name))[3] = auth.uid()::text
    AND (
      EXISTS (SELECT 1 FROM public.classes c
              WHERE c.class_code = (storage.foldername(name))[2] AND c.teacher_id = auth.uid())
      OR EXISTS (SELECT 1 FROM public.enrollments e
                 WHERE e.class_code = (storage.foldername(name))[2] AND e.student_id = auth.uid())
    )
  );
