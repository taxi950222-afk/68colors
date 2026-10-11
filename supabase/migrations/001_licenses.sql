create type public.license_status as enum (
  'UNUSED',
  'ACTIVATED',
  'COMPLETED',
  'DISABLED',
  'EXPIRED'
);

create table public.licenses (
  id uuid primary key default gen_random_uuid(),
  product_id text not null default 'chroma',
  token_hash text unique not null,
  status public.license_status not null default 'UNUSED',
  device_id_hash text,
  first_activated_at timestamptz,
  last_seen_at timestamptz,
  created_at timestamptz not null default now(),
  expires_at timestamptz,
  max_devices integer not null default 1 check (max_devices = 1)
);

alter table public.licenses enable row level security;
