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