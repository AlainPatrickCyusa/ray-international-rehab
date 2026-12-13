-- Ray International Rehabilitation Clinic: complete database setup.
-- Run once on a fresh Postgres/Supabase project (SQL editor or psql).

-- ===== drizzle/migrations/0000_migration.sql =====
create type public.app_role as enum ('admin', 'staff');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  email text,
  job_title text,
  created_at timestamptz not null default now()
);
grant select, insert, update on public.profiles to authenticated;
grant all on public.profiles to service_role;
alter table public.profiles enable row level security;

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role app_role not null,
  unique (user_id, role)
);
grant select, insert, delete on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;

create or replace function public.has_role(_user_id uuid, _role app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;

create or replace function public.is_team(_user_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id)
$$;

create policy "own or admin read profiles" on public.profiles for select to authenticated
  using (id = auth.uid() or public.is_team(auth.uid()));
create policy "insert own profile" on public.profiles for insert to authenticated with check (id = auth.uid());
create policy "update own profile or admin" on public.profiles for update to authenticated
  using (id = auth.uid() or public.has_role(auth.uid(),'admin'));

create policy "read own roles or admin" on public.user_roles for select to authenticated
  using (user_id = auth.uid() or public.has_role(auth.uid(),'admin'));
create policy "admin assigns roles" on public.user_roles for insert to authenticated
  with check (public.has_role(auth.uid(),'admin'));
create policy "admin removes roles" on public.user_roles for delete to authenticated
  using (public.has_role(auth.uid(),'admin'));

-- New user: profile + first ever user becomes admin
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, email)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name'), new.email);
  if not exists (select 1 from public.user_roles where role = 'admin') then
    insert into public.user_roles (user_id, role) values (new.id, 'admin');
  end if;
  return new;
end; $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Public intake / contact submissions
create table public.intake_submissions (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  referral_source text,
  main_reason text not null check (char_length(main_reason) <= 2000),
  full_name text not null check (char_length(full_name) <= 150),
  preferred_name text,
  date_of_birth text,
  gender text,
  address text,
  phone text not null check (char_length(phone) <= 40),
  email text,
  contact_method text,
  guardian_name text,
  guardian_relationship text,
  guardian_phone text,
  guardian_email text,
  emergency_name text,
  emergency_relationship text,
  emergency_phone text,
  support_areas text[] not null default '{}',
  diagnosis text,
  school_workplace text,
  preferred_times text,
  location_format text,
  consent boolean not null default false,
  signature_name text,
  status text not null default 'new',
  admin_notes text,
  appointment_at timestamptz
);
grant insert on public.intake_submissions to anon;
grant select, insert, update, delete on public.intake_submissions to authenticated;
grant all on public.intake_submissions to service_role;
alter table public.intake_submissions enable row level security;
create policy "anyone can submit intake" on public.intake_submissions for insert to anon, authenticated
  with check (consent = true and status = 'new');
create policy "team reads intakes" on public.intake_submissions for select to authenticated using (public.is_team(auth.uid()));
create policy "team updates intakes" on public.intake_submissions for update to authenticated using (public.is_team(auth.uid()));
create policy "admin deletes intakes" on public.intake_submissions for delete to authenticated using (public.has_role(auth.uid(),'admin'));

-- Patients
create table public.patients (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  created_by uuid not null default auth.uid(),
  full_name text not null,
  date_of_birth date,
  gender text,
  phone text,
  guardian_name text,
  guardian_phone text,
  address text,
  diagnosis text,
  services text[] not null default '{}',
  notes text,
  status text not null default 'active'
);
grant select, insert, update, delete on public.patients to authenticated;
grant all on public.patients to service_role;
alter table public.patients enable row level security;
create policy "team reads patients" on public.patients for select to authenticated using (public.is_team(auth.uid()));
create policy "team adds patients" on public.patients for insert to authenticated with check (public.is_team(auth.uid()) and created_by = auth.uid());
create policy "team updates patients" on public.patients for update to authenticated using (public.is_team(auth.uid()));
create policy "admin deletes patients" on public.patients for delete to authenticated using (public.has_role(auth.uid(),'admin'));

-- Reports sent to admin
create table public.reports (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  author_id uuid not null default auth.uid(),
  patient_id uuid references public.patients(id) on delete set null,
  report_type text not null,
  title text not null,
  content text not null,
  priority text not null default 'normal',
  status text not null default 'submitted',
  admin_feedback text,
  reviewed_at timestamptz
);
grant select, insert, update, delete on public.reports to authenticated;
grant all on public.reports to service_role;
alter table public.reports enable row level security;
create policy "author or admin reads reports" on public.reports for select to authenticated
  using (author_id = auth.uid() or public.has_role(auth.uid(),'admin'));
create policy "team submits reports" on public.reports for insert to authenticated
  with check (public.is_team(auth.uid()) and author_id = auth.uid() and status = 'submitted');
create policy "admin reviews reports" on public.reports for update to authenticated using (public.has_role(auth.uid(),'admin'));
create policy "admin deletes reports" on public.reports for delete to authenticated using (public.has_role(auth.uid(),'admin'));

alter publication supabase_realtime add table public.reports;
alter publication supabase_realtime add table public.intake_submissions;
-- ===== drizzle/migrations/0001_alert_settings.sql =====
create table public.alert_settings (
  id int primary key default 1 check (id = 1),
  alerts_enabled boolean not null default true,
  alert_email text,
  alert_on_reports boolean not null default true,
  alert_on_intakes boolean not null default true,
  updated_at timestamptz not null default now()
);
alter table public.alert_settings enable row level security;
grant select, insert, update on public.alert_settings to authenticated;
create policy "admin reads alert settings" on public.alert_settings for select to authenticated using (public.has_role(auth.uid(),'admin'));
create policy "admin inserts alert settings" on public.alert_settings for insert to authenticated with check (public.has_role(auth.uid(),'admin'));
create policy "admin updates alert settings" on public.alert_settings for update to authenticated using (public.has_role(auth.uid(),'admin'));
insert into public.alert_settings (id) values (1);
-- ===== drizzle/migrations/0002_doctor_identity_and_patient_care.sql =====
ALTER TABLE public.profiles ADD COLUMN specialty text, ADD COLUMN license_number text, ADD COLUMN phone text, ADD COLUMN qualifications text;
ALTER TABLE public.patients ADD COLUMN symptoms text, ADD COLUMN medical_history text, ADD COLUMN allergies text, ADD COLUMN medications text, ADD COLUMN assessment text, ADD COLUMN treatment_plan text, ADD COLUMN treatment_goals text, ADD COLUMN follow_up_date date, ADD COLUMN emergency_contact text;
CREATE POLICY "team reads patient documents" ON storage.objects FOR SELECT TO authenticated USING (bucket_id = 'patient-documents' AND public.is_team(auth.uid()));
CREATE POLICY "team uploads patient documents" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'patient-documents' AND public.is_team(auth.uid()) AND EXISTS (SELECT 1 FROM public.patients WHERE id::text = (storage.foldername(name))[1]));
CREATE POLICY "admin deletes patient documents" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'patient-documents' AND public.has_role(auth.uid(), 'admin'));
-- ===== drizzle/migrations/0003_report_drafts.sql =====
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
-- ===== Private storage bucket for patient documents =====
INSERT INTO storage.buckets (id, name, public) VALUES ('patient-documents','patient-documents', false) ON CONFLICT (id) DO NOTHING;

-- Staff profile photo address used by the existing identity and admin pages.
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS photo_url text;
