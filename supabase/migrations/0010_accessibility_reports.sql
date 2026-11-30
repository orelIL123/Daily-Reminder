-- 0010 — accessibility problem reports (form on /legal/accessibility), handled by the accessibility coordinator
create table if not exists public.accessibility_reports (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  contact text not null,
  page text not null default '',
  issue text not null,
  assistive_tech text not null default '',
  status text not null default 'new' check (status in ('new', 'in_progress', 'resolved')),
  admin_note text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists accessibility_reports_created_at on public.accessibility_reports(created_at desc);
alter table public.accessibility_reports enable row level security;
create policy "admins read accessibility reports" on public.accessibility_reports for select using ((select private.is_admin()));
create policy "admins update accessibility reports" on public.accessibility_reports for update using ((select private.is_admin()));
create policy "admins delete accessibility reports" on public.accessibility_reports for delete using ((select private.is_admin()));
