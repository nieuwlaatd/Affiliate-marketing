-- Owner Reports: eerstehands data van eigenaren (contentstrategie, 2026-11-30).
-- Eenmalig uitvoeren in de Supabase SQL editor. Wordt niet automatisch gedraaid.
--
-- Elk rapport komt binnen als 'pending'. Pas na controle van het aankoopbewijs
-- (per mail opgevraagd) zet je status op 'approved'; alleen die worden gepubliceerd.
-- RLS staat aan zonder publieke policies: alleen de server (service role) kan erbij.

create table if not exists public.owner_reports (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  email text not null,
  public_name text not null,
  state text not null,
  bike_slug text,
  bike_text text,
  purchased_month text not null,          -- 'YYYY-MM'
  rider_weight_lb integer not null,       -- rijder plus wat hij meestal meeneemt
  terrain text not null check (terrain in ('flat', 'mixed', 'hilly')),
  assist text not null check (assist in ('low', 'medium', 'high', 'throttle')),
  range_mi numeric not null,              -- echt bereik op een volle accu
  problems text,
  buy_again text not null check (buy_again in ('yes', 'no', 'unsure')),
  advice text not null,
  consent_publish boolean not null,
  -- Apart vinkje, standaard uit: uitkomst en Owner Notes per mail. Zonder dit
  -- vinkje is het e-mailadres alleen voor de controle van het aankoopbewijs.
  notify_results boolean not null default false,
  notify_token uuid not null default gen_random_uuid(),  -- afmeldlink in die mails
  reviewer_note text,                     -- intern: wat is gecontroleerd, door wie
  constraint owner_reports_bike check (bike_slug is not null or bike_text is not null)
);

-- Voor wie de tabel al had aangemaakt voordat het vinkje bestond.
alter table public.owner_reports add column if not exists notify_results boolean not null default false;
alter table public.owner_reports add column if not exists notify_token uuid not null default gen_random_uuid();

create index if not exists owner_reports_status_idx on public.owner_reports (status);
create index if not exists owner_reports_bike_idx on public.owner_reports (bike_slug);
create index if not exists owner_reports_notify_token_idx on public.owner_reports (notify_token);

alter table public.owner_reports enable row level security;
-- Geen policies met opzet: alleen de service role (server routes) kan lezen en schrijven.
