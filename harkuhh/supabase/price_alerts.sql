-- Price-drop alerts for saved bikes (BestBikeForMe 2.0, 2026-11-30).
-- Run once in the Supabase SQL editor. Not run automatically.
--
-- One row per (email, bike). All rows of one email share one unsubscribe token.
-- Only the server (service role key) reads or writes this table: RLS is on and
-- there are no public policies, so the anon key used in the browser has no access.

create table if not exists public.price_alerts (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  slug text not null,
  price_at_save numeric not null,
  last_notified_price numeric,
  token uuid not null default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (email, slug)
);

create index if not exists price_alerts_token_idx on public.price_alerts (token);
create index if not exists price_alerts_slug_idx on public.price_alerts (slug);

alter table public.price_alerts enable row level security;
-- No policies on purpose: only the service role (server routes) can touch it.
