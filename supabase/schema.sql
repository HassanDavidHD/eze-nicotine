-- =============================================================================
-- EZE Nicotine Pouches — Database Schema
-- Idempotent: safe to run repeatedly in the Supabase SQL editor or via CLI.
-- =============================================================================

create extension if not exists "pgcrypto";

-- -----------------------------------------------------------------------------
-- flavors
-- Multi-flavor catalog. Only rows with is_active = true are purchasable.
-- Rows with is_coming_soon = true render as locked/frosted placeholders.
-- Flip flags here to launch a flavor — no code changes required.
-- -----------------------------------------------------------------------------
create table if not exists public.flavors (
  id              uuid primary key default gen_random_uuid(),
  name            text not null,
  slug            text unique not null,
  tagline         text,
  description     text,
  theme_hex       text default '#009B95',
  secondary_hex   text default '#007672',
  is_active       boolean default false,
  is_coming_soon  boolean default false,
  sort_order      int default 1,
  created_at      timestamptz default now()
);

create index if not exists flavors_sort_order_idx on public.flavors (sort_order);
create index if not exists flavors_is_active_idx  on public.flavors (is_active);

-- -----------------------------------------------------------------------------
-- product_variants
-- One row per strength per flavor. bars_count follows the 7-slash-bar system:
--   3 → '/// ////' (~10 mg)   5 → '///// //' (~14 mg)
-- -----------------------------------------------------------------------------
create table if not exists public.product_variants (
  id                    uuid primary key default gen_random_uuid(),
  flavor_id             uuid references public.flavors(id) on delete cascade,
  bars_count            int not null check (bars_count in (3, 5)),
  strength_label        text not null,            -- e.g. 'Medium' for 3, 'Intense' for 5
  nicotine_mg           numeric not null,         -- e.g. 10.0 for 3-bar, 14.0 for 5-bar
  pouches_per_can       int default 20,
  price_pkr             int not null,
  compare_at_price_pkr  int,
  stock_qty             int default 100,
  sku                   text unique not null
);

create index if not exists product_variants_flavor_id_idx on public.product_variants (flavor_id);

-- -----------------------------------------------------------------------------
-- delivery_cities
-- Local SEO + logistics config. Add a row to add a city; set is_launched = true
-- to open delivery there.
-- -----------------------------------------------------------------------------
create table if not exists public.delivery_cities (
  id                           uuid primary key default gen_random_uuid(),
  city_name                    text not null,
  slug                         text unique not null,
  province                     text,
  delivery_eta                 text not null,
  cod_fee_pkr                  int default 0,
  free_delivery_threshold_pkr  int default 2000,
  popular_areas                text[],            -- e.g. ['Hayatabad', 'University Town', 'Saddar']
  seo_title                    text not null,
  seo_meta_desc                text not null,
  is_launched                  boolean default false,
  sort_order                   int default 1
);

create index if not exists delivery_cities_sort_order_idx on public.delivery_cities (sort_order);

-- -----------------------------------------------------------------------------
-- orders
-- Guest Cash-on-Delivery checkout. items is a JSON snapshot of the cart lines
-- at purchase time (variant id, sku, name, bars, unit price, qty).
-- -----------------------------------------------------------------------------
create table if not exists public.orders (
  id                uuid primary key default gen_random_uuid(),
  order_number      text unique not null,
  customer_name     text not null,
  customer_phone    text not null,
  city_slug         text not null,
  area              text not null,
  full_address      text not null,
  items             jsonb not null,
  subtotal_pkr      int not null,
  delivery_fee_pkr  int not null,
  total_pkr         int not null,
  payment_method    text default 'COD',
  status            text default 'pending',
  notes             text,
  created_at        timestamptz default now()
);

create index if not exists orders_created_at_idx on public.orders (created_at desc);
create index if not exists orders_status_idx     on public.orders (status);

-- =============================================================================
-- Row Level Security
-- =============================================================================
alter table public.flavors          enable row level security;
alter table public.product_variants enable row level security;
alter table public.delivery_cities  enable row level security;
alter table public.orders           enable row level security;

-- Catalog tables: anyone (anon + authenticated) may read.
drop policy if exists "Public read flavors" on public.flavors;
create policy "Public read flavors"
  on public.flavors for select
  to anon, authenticated
  using (true);

drop policy if exists "Public read product_variants" on public.product_variants;
create policy "Public read product_variants"
  on public.product_variants for select
  to anon, authenticated
  using (true);

drop policy if exists "Public read delivery_cities" on public.delivery_cities;
create policy "Public read delivery_cities"
  on public.delivery_cities for select
  to anon, authenticated
  using (true);

-- Orders: guests may place an order (insert only). Nobody but service_role
-- may read, update or delete. service_role bypasses RLS, so no explicit
-- policy is needed for it; we simply grant no select/update/delete to others.
drop policy if exists "Public insert orders" on public.orders;
create policy "Public insert orders"
  on public.orders for insert
  to anon, authenticated
  with check (payment_method = 'COD' and status = 'pending');

-- Belt and braces: make sure anon/authenticated have no table-level grants
-- beyond what the policies allow.
revoke all on public.orders from anon, authenticated;
grant insert on public.orders to anon, authenticated;

grant select on public.flavors, public.product_variants, public.delivery_cities to anon, authenticated;
