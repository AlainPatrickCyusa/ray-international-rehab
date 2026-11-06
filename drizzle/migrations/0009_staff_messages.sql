CREATE TABLE public.staff_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  sender_id uuid NOT NULL DEFAULT auth.uid(),
  recipient_id uuid,
  body text NOT NULL CHECK (char_length(body) BETWEEN 1 AND 4000)
);
GRANT SELECT, INSERT, DELETE ON public.staff_messages TO authenticated;
GRANT ALL ON public.staff_messages TO service_role;
ALTER TABLE public.staff_messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "team reads own conversations" ON public.staff_messages FOR SELECT TO authenticated
  USING (public.is_team(auth.uid()) AND (recipient_id IS NULL OR sender_id = auth.uid() OR recipient_id = auth.uid()));
CREATE POLICY "team sends messages" ON public.staff_messages FOR INSERT TO authenticated
  WITH CHECK (public.is_team(auth.uid()) AND sender_id = auth.uid() AND (recipient_id IS NULL OR public.is_team(recipient_id)));
CREATE POLICY "sender or admin deletes messages" ON public.staff_messages FOR DELETE TO authenticated
  USING (sender_id = auth.uid() OR public.has_role(auth.uid(), 'admin'));
CREATE INDEX staff_messages_created_idx ON public.staff_messages (created_at);
ALTER PUBLICATION supabase_realtime ADD TABLE public.staff_messages;