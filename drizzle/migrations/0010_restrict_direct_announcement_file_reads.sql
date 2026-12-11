DROP POLICY IF EXISTS "anyone reads published announcement files" ON storage.objects;
CREATE POLICY "admin reads announcement files" ON storage.objects
FOR SELECT TO authenticated
USING (bucket_id = 'announcements' AND (select public.has_role((select auth.uid()), 'admin'::public.app_role)));