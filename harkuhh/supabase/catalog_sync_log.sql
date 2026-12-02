-- Logboek van de dagelijkse voorraad- en prijscheck (lib/catalog-sync.ts, 2026-12-02).
-- Eenmalig uitvoeren in de Supabase SQL editor. Wordt niet automatisch gedraaid.
--
-- Elke automatische wijziging in `ebikes` krijgt hier een regel: wat, van, naar, waarom.
-- De check zet een fiets alleen terug op leverbaar als de laatste regel voor die fiets
-- hier zegt dat de check hem zelf heeft uitgezet. Zonder deze tabel wijzigt de check niets.
-- RLS aan zonder policies: alleen de service role kan erbij.

create table if not exists public.catalog_sync_log (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  slug text not null,
  field text not null check (field in ('available', 'price')),
  old_value text,
  new_value text,
  reason text not null
);

create index if not exists catalog_sync_log_slug_idx on public.catalog_sync_log (slug, created_at desc);

alter table public.catalog_sync_log enable row level security;
-- Geen policies met opzet.

-- Wat is er de laatste week automatisch veranderd?
-- select created_at::date, slug, field, old_value, new_value, reason
-- from public.catalog_sync_log
-- where created_at >= now() - interval '7 days'
-- order by created_at desc;

-- Een prijs terugzetten: neem old_value uit de regel en zet die terug in ebikes.price en price_usd.
