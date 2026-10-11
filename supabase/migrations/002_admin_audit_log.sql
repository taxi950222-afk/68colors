create table public.admin_audit_log (
  id uuid primary key default gen_random_uuid(),
  action text not null,
  license_id uuid,
  created_at timestamptz not null default now()
);

alter table public.admin_audit_log enable row level security;
