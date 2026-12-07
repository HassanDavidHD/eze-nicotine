-- =============================================================================
-- EZE — Content tables: posts, testimonials, faqs (+ "blog" storage bucket)
-- Idempotent. Run after supabase/schema.sql.
-- =============================================================================

create extension if not exists "pgcrypto";

-- -----------------------------------------------------------------------------
-- posts (blog). Markdown content. Only is_published rows are public.
-- cover_image is a path inside the "blog" storage bucket, or a full URL.
-- -----------------------------------------------------------------------------
create table if not exists public.posts (
  id            uuid primary key default gen_random_uuid(),
  slug          text unique not null,
  title         text not null,
  excerpt       text not null,
  content       text not null,
  cover_image   text,
  category      text not null default 'Guides',
  read_time     int not null default 3,          -- minutes
  published_at  timestamptz default now(),
  is_published  boolean not null default false
);

create index if not exists posts_published_idx on public.posts (is_published, published_at desc);
create index if not exists posts_category_idx  on public.posts (category);

-- -----------------------------------------------------------------------------
-- testimonials. Submitted from /review; approved in the dashboard.
-- -----------------------------------------------------------------------------
create table if not exists public.testimonials (
  id           uuid primary key default gen_random_uuid(),
  name         text not null,
  area         text not null,
  -- Whole or half stars (e.g. 4.5).
  rating       numeric(2,1) not null check (rating between 1 and 5 and rating * 2 = floor(rating * 2)),
  quote        text not null check (char_length(quote) between 10 and 400),
  order_id     uuid references public.orders(id) on delete set null,
  is_approved  boolean not null default false,
  created_at   timestamptz default now()
);

create index if not exists testimonials_approved_idx on public.testimonials (is_approved, created_at desc);

-- -----------------------------------------------------------------------------
-- faqs. Grouped by category; only is_published rows are public.
-- -----------------------------------------------------------------------------
create table if not exists public.faqs (
  id            uuid primary key default gen_random_uuid(),
  question      text not null,
  answer        text not null,
  category      text not null check (category in ('Orders & Delivery', 'Product', 'Payment')),
  sort_order    int not null default 1,
  is_published  boolean not null default false
);

create index if not exists faqs_published_idx on public.faqs (is_published, category, sort_order);

-- =============================================================================
-- Row Level Security
-- =============================================================================
alter table public.posts        enable row level security;
alter table public.testimonials enable row level security;
alter table public.faqs         enable row level security;

drop policy if exists "Public read published posts" on public.posts;
create policy "Public read published posts"
  on public.posts for select
  to anon, authenticated
  using (is_published = true);

drop policy if exists "Public read approved testimonials" on public.testimonials;
create policy "Public read approved testimonials"
  on public.testimonials for select
  to anon, authenticated
  using (is_approved = true);

-- Anyone may submit a review, but only as unapproved. No update/delete policy
-- exists, so the public cannot change a review after submitting it.
drop policy if exists "Public insert testimonials" on public.testimonials;
create policy "Public insert testimonials"
  on public.testimonials for insert
  to anon, authenticated
  with check (is_approved = false);

drop policy if exists "Public read published faqs" on public.faqs;
create policy "Public read published faqs"
  on public.faqs for select
  to anon, authenticated
  using (is_published = true);

-- =============================================================================
-- Storage: public "blog" bucket for cover images
-- =============================================================================
insert into storage.buckets (id, name, public)
values ('blog', 'blog', true)
on conflict (id) do nothing;

drop policy if exists "Public read blog images" on storage.objects;
create policy "Public read blog images"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'blog');
