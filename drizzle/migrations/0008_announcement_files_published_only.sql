DROP POLICY IF EXISTS "anyone reads announcement files" ON storage.objects;
CREATE POLICY "anyone reads published announcement files" ON storage.objects FOR SELECT TO anon, authenticated
USING (bucket_id = 'announcements' AND (public.has_role(auth.uid(), 'admin') OR EXISTS (SELECT 1 FROM public.announcements a WHERE a.file_url = 'storage:' || storage.objects.name)));