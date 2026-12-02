# BestBikeForMe (bestbikeforme.com)

US e-bike affiliate site (Fit Check, Browse, compare, guides; revenue from affiliate links). Only the 2.0 site exists in the code: the old bordeaux site was removed on 2026-11-30 (old-to-new URL map: `NIEUWE-SITE-STRUCTUUR.md` section 14). Code lives in `harkuhh/` (legacy folder name, ignore it). Next.js 16.2.1 (App Router). Design: "Asphalt and Signal": brand guidelines in `harkuhh/DESIGN.md` (logo, color, type, voice, icons, blocks, motion, new-page checklist), live at `/brand` (noindex), tokens and motion classes in app/globals.css. URLs in plain English: /bikes, /compare, /fit-check (old /e-bikes/* and Dutch slugs 301 in `next.config.ts`), React 19, Tailwind CSS 4, Supabase, TypeScript. Dev: `cd harkuhh && npm run dev`. Path alias `@/` = `harkuhh/` root.

Next.js 16 has breaking changes vs 14/15. Check `harkuhh/node_modules/next/dist/docs/` before writing Next-specific code.

## File Map (don't re-explore)

- `harkuhh/app/`: page.tsx (home), layout.tsx (root layout: fonts, RideProvider, left Rail + MobileNav, Footer), fit-check + fit-check/results (the 3-question Fit Check), bikes (Browse; filters portal into the rail), bikes/[brand]/[model] (bike profile, noindex), compare, saved (saved bikes + price alerts), how-we-check, blog + blog/[slug], best/[category], stores (noindex), api/price-alerts (+ unsubscribe), api/cron/price-alerts; brand (style guide, noindex), blog/ebike-laws (e-bike laws hub); vs/* and best-ebikes/* return 410 (lib/gone.ts)
- `harkuhh/components/`: shell/ (Rail, MobileNav, Wordmark (logo B), RideSummary, RailSaved, nav.ts), fitcheck/ (FitCheckClient, ResultsClient, ResultCard, RouteProgress, CheckIcon), browse/ (BrowseClient, BrowseFilters, BrowseCard), saved/SavedClient, SaveButton, ProfileChecks, BikeCard, Footer, ShortlistBar, StoreMap, Icon (the only icon set + RouteBike), RollingNumber (per-digit roll for changing counts), Ticker
- `harkuhh/lib/`: ride.ts + ride-context.tsx ("Your ride" store), fit.ts (checks + scoring), browse.ts (URL filters), saved.ts (saved bikes), price-alerts.ts (server, service role), seo-index.ts (what may be indexed), og.ts (default share image for pages that set their own openGraph), types.ts (EBike, FilterState, enums), ebike-data.ts (Supabase fetch + affiliate URL tagging; networks AvantLink/ShareASale/Impact/Rakuten/GoAffPro/direct, per-brand IDs via appendParam/deepLink), blog-data.ts (POSTS array: slug, title, description, category, publishedAt, readingTime, content markdown, relatedSlugs), store-data.ts + dealers.ts (dealers), state-data.ts, gone.ts (410 response), supabase/client.ts, shortlist-context.tsx
- `harkuhh/data/`: catalog-snapshot.json (full Supabase `ebikes` snapshot, 109 bikes; fallback for builds without Supabase), us-ebikes.json + curated-overrides.json (scraper output/input, `scripts/scrape-us-ebikes.ts`)

EBike key fields: brand, model, slug, price, priceCategory, motorType, frameType, suitableFor[], bikeClass, batteryCapacity, rangeManufacturer, rangePractical, weight, scoreOverall, affiliateUrl, affiliateNetwork, description, highlights[]

## Task -> file

- Blog post -> `lib/blog-data.ts` POSTS array
- Add/edit bike -> Supabase `ebikes`, then `npm run catalog:snapshot` (refreshes `data/catalog-snapshot.json`, the build fallback)
- Stock and price -> automatic since 2026-12-02: `lib/catalog-sync.ts`, daily Vercel cron `app/api/cron/catalog-sync` (13:00 UTC, needs `CRON_SECRET`), by hand `npm run catalog:sync` (dry run) or `-- --apply`. Shopify stores only, always with `?country=US`; every change is logged in the table `catalog_sync_log`. It only re-enables bikes it switched off itself. It changes `available` and `price`, nothing else: no new bikes, no pages. Owner reports, price alerts and click logging: `lib/owner-reports.ts`, `lib/owner-notes.ts`, `lib/price-alerts.ts`, `app/go/[slug]`
- Styling -> Tailwind classes in the component TSX, built from the blocks in `harkuhh/DESIGN.md` section 7
- New block, icon or motion -> add it to `DESIGN.md`, `app/brand/` and (motion) `globals.css` in the same change
- New page -> `app/` per App Router conventions (Next 16 docs)

## SEO status (2026-08-22) -- READ BEFORE ADDING PAGES

Google traffic went to zero on 2026-08-18: a site-level algorithmic suppression
(no manual action; pages stay indexed but are not shown). Bing and DuckDuckGo are
unaffected. Cause is the content model, not a technical fault: 205 of 250 URLs were
templated database output.

Lifetime impressions/clicks per page type (2026-05-01..2026-08-17), which is why:

| type | URLs | impressions | clicks |
|---|---|---|---|
| bike detail | 88 | 2107 | 27 |
| best/category | 12 | 1391 | 1 |
| blog posts | 12 | 1143 | 9 |
| state pages | 54 | 52 | **0** |
| vs-pages | 51 | 18 | **0** |

Therefore, standing rules until this reverses:

- **Do not generate templated pages in bulk.** No new `/vs/*`, no new `/best-ebikes/*`,
  no programmatic page matrices. Both scheduled tasks (`gsc-seo-optimizer`,
  `weekly-catalog-sync`) are disabled on purpose. Do not re-enable them.
- `/vs/*` and `/best-ebikes/*` return **410 Gone** (`lib/gone.ts`, since 2026-11-30).
  Do not add them back.
- Bike detail pages (`/bikes/[brand]/[model]`; old `/e-bikes/[brand]/[model]` 301s there) are `noindex, follow` and not in the
  sitemap; no "Review" titles, no Product/AggregateRating/FAQ schema (we do not test
  bikes, so self-assigned ratings are misleading). Keep it that way.
- `/how-we-test` and `/how-we-score` 301 to `/how-we-check`. Never claim hands-on testing.
- Cause and plan: `SEO-RECOVERY-ANALYSE.md` (cause: August 2026 spam update, 18-21 Aug).
  Decision 2026-11-30: no bikes, so no further investment; hard check on 2027-03-31.
- New content must be something the catalog cannot generate: first-hand testing,
  original measurement, named authorship. One such page beats fifty generated ones.

## Rules

- Content in English (US market); code comments/docs may be Dutch
- Never use em-dashes in content (AI tell)
- Attention (`harkuhh/DESIGN.md` 4A): center-line yellow is reserved for the one primary CTA per view (plus the short list in 4A.1; the logo is exempt). Active, selected, "on", headings, values, badges, chips and link underlines are never yellow: use the emphasis ladder (1 yellow sign pill > 2 asphalt solid > 3 outline > 4 text link > 5 gravel). Status green/orange stays small. Run the squint test (blur a screenshot, the CTA must be the first thing you see)
- Hover: only the level-1 CTA and option cards lift 2px (`cta-primary`, `option`, pointer devices only), secondary pills change color only, no scale/pulse on hover
- Press: buttons and pills scale to 0.97 (`press`, built into `cta-primary`); wide surfaces (option cards) change fill instead
- Motion: only the tokens and classes in `globals.css` / DESIGN.md section 8. Never `transition: all`, never animate width/height/top/left, no entrances on first load, every motion needs its reduced-motion line
- Icons: only from `components/Icon.tsx` (checks via `CheckIcon`), never inline `<svg>`; icon-only buttons get `aria-label` and `tap-target`
- Don't glob/grep for project structure (map above), don't ask tech-stack questions, don't read files you don't need to edit
