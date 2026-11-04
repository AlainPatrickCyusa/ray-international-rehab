CREATE TABLE public.announcements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid DEFAULT auth.uid(),
  title text NOT NULL,
  body text,
  file_url text,
  file_type text
);
GRANT SELECT ON public.announcements TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.announcements TO authenticated;
GRANT ALL ON public.announcements TO service_role;
ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;
CREATE POLICY "anyone reads announcements" ON public.announcements FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "admin adds announcements" ON public.announcements FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "admin edits announcements" ON public.announcements FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "admin deletes announcements" ON public.announcements FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));
INSERT INTO public.announcements (created_by, title, body, file_url, file_type) VALUES
(NULL, 'Consultation, Assessment & Treatment Fees', 'Our updated fees. Registration fee: RWF 150,000 (one-time, for new clients). General consultation RWF 50,000; Occupational therapy assessment RWF 100,000, follow-up RWF 50,000; Psychiatric initial session RWF 100,000, follow-up RWF 60,000; Physiotherapy assessment RWF 75,000, treatment session RWF 50,000; Prosthetics & orthotics assessment RWF 75,000, follow-up RWF 50,000; Counselling / psychological assessment RWF 75,000, counselling session RWF 50,000; Senior consultant assessment RWF 150,000, follow-up RWF 100,000. All amounts in Rwandan Francs; fees are subject to review as per clinic policy.', '/__l5e/assets-v1/e9773d08-aba4-424e-91f1-99d145781651/fees-announcement-2026.jpg', 'image');
ALTER TABLE public.announcements REPLICA IDENTITY DEFAULT;