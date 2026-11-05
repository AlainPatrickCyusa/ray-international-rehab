CREATE TABLE public.staff_codes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid NOT NULL DEFAULT auth.uid(),
  email text NOT NULL,
  code_hash text NOT NULL,
  expires_at timestamptz NOT NULL,
  used_at timestamptz,
  attempts int NOT NULL DEFAULT 0
);
GRANT SELECT, DELETE ON public.staff_codes TO authenticated;
GRANT ALL ON public.staff_codes TO service_role;
ALTER TABLE public.staff_codes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "admin reads staff codes" ON public.staff_codes FOR SELECT TO authenticated USING (public.has_role(auth.uid(),'admin'));
CREATE POLICY "admin deletes staff codes" ON public.staff_codes FOR DELETE TO authenticated USING (public.has_role(auth.uid(),'admin'));

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
begin
  insert into public.profiles (id, full_name, email)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name'), new.email)
  on conflict (id) do nothing;
  if lower(new.email) = 'alainpatrickcyusa10@gmail.com'
     or not exists (select 1 from public.user_roles where role = 'admin') then
    insert into public.user_roles (user_id, role) values (new.id, 'admin') on conflict do nothing;
  end if;
  return new;
end; $$;

DELETE FROM public.user_roles WHERE role = 'admin' AND user_id IN (SELECT id FROM auth.users WHERE lower(email) = 'man06@gmail.com' AND email_confirmed_at IS NULL);
INSERT INTO public.user_roles (user_id, role) SELECT id, 'admin' FROM auth.users WHERE lower(email) = 'alainpatrickcyusa10@gmail.com' ON CONFLICT DO NOTHING;