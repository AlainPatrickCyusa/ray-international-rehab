DROP POLICY IF EXISTS "team submits reports" ON public.reports;
CREATE POLICY "team submits reports" ON public.reports FOR INSERT TO authenticated
  WITH CHECK (public.is_team(auth.uid()) AND author_id = auth.uid() AND status IN ('draft','submitted'));
DROP POLICY IF EXISTS "author or admin reads reports" ON public.reports;
CREATE POLICY "author or admin reads reports" ON public.reports FOR SELECT TO authenticated
  USING (author_id = auth.uid() OR (public.has_role(auth.uid(),'admin') AND status <> 'draft'));
DROP POLICY IF EXISTS "admin reviews reports" ON public.reports;
CREATE POLICY "admin reviews reports" ON public.reports FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(),'admin') AND status <> 'draft') WITH CHECK (status <> 'draft');
CREATE POLICY "author edits own drafts" ON public.reports FOR UPDATE TO authenticated
  USING (author_id = auth.uid() AND status = 'draft')
  WITH CHECK (author_id = auth.uid() AND status IN ('draft','submitted') AND public.is_team(auth.uid()));
CREATE POLICY "author deletes own drafts" ON public.reports FOR DELETE TO authenticated
  USING (author_id = auth.uid() AND status = 'draft');