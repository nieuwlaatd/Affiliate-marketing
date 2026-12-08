-- Affiliate clicks: server-side log van elke klik via /go/[slug] (groeiplan Spoor 0).
-- Eenmalig uitvoeren in de Supabase SQL editor. Wordt niet automatisch gedraaid.
-- Zolang de tabel ontbreekt, werkt de redirect gewoon; er wordt dan alleen niets gelogd.
--
-- Geen IP-adres of andere persoonsgegevens: alleen wat nodig is om een verkoop in
-- een netwerkdashboard (clickref / subId1 / ctc = sub_id) terug te leiden naar
-- kanaal en knop. RLS aan zonder policies: alleen de service role kan erbij.

create table if not exists public.affiliate_clicks (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  cid text not null,                 -- klik-ID, ook in het PostHog-event
  sub_id text not null,              -- wat naar het netwerk ging: <kanaal>_<bron>_<cid>
  slug text not null,
  brand text,
  tagged boolean not null,           -- kon deze klik geld opleveren?
  dest_host text,                    -- host van de trackinglink of winkel
  channel text not null,             -- email, youtube, organic, reddit, referral, direct, ... of "crawler" (geen mens, telt niet mee)
  source text not null,              -- fitcheck_rank_1, compare, saved, bike_page, ...
  cta text,
  country text                       -- x-vercel-ip-country, alleen het land
);

create index if not exists affiliate_clicks_created_idx on public.affiliate_clicks (created_at desc);
create index if not exists affiliate_clicks_cid_idx on public.affiliate_clicks (cid);

alter table public.affiliate_clicks enable row level security;
-- Geen policies met opzet.

-- Handige query voor de maand-KPI's:
-- select channel, source, count(*) as kliks, count(*) filter (where tagged) as betaald
-- from public.affiliate_clicks
-- where created_at >= date_trunc('month', now()) and channel <> 'crawler'
-- group by 1, 2 order by kliks desc;
