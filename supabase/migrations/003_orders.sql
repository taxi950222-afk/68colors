create table public.orders (
  id uuid primary key default gen_random_uuid(),
  provider text not null,
  external_order_id text not null,
  license_id uuid not null references public.licenses(id),
  status text not null,
  created_at timestamptz not null default now(),
  unique (provider, external_order_id)
);

alter table public.orders enable row level security;
