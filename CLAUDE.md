# BestBikeForMe (bestbikeforme.com)

US e-bike affiliate site (filters, quiz, comparisons, blog; revenue from affiliate links). Code lives in `harkuhh/` (legacy folder name, ignore it). Next.js 16.2.1 (App Router), React 19, Tailwind CSS 4, Supabase, TypeScript. Dev: `cd harkuhh && npm run dev`. Path alias `@/` = `harkuhh/` root.

Next.js 16 has breaking changes vs 14/15. Check `harkuhh/node_modules/next/dist/docs/` before writing Next-specific code.

## File Map (don't re-explore)

- `harkuhh/app/`: page.tsx (home), layout.tsx (root layout: metadata, fonts, Header/Footer), e-bikes/overzicht (listing: KeuzehulpBar + sidebar filters), e-bikes/quiz, e-bikes/vergelijk (side-by-side), e-bikes/[brand]/[model] (bike detail), blog + blog/[slug], best/[category], best-ebikes/[state] (US state pages), vs/[slug] (head-to-head), stores (locator, Leaflet)
- `harkuhh/components/`: BikeCard, KeuzehulpBar (6 quick-filter blocks on overzicht), Header, Footer, StoreMap, ShortlistBar, Funnel/HomeFunnel
- `harkuhh/lib/`: types.ts (EBike, FilterState, enums), ebike-data.ts (Supabase fetch + affiliate URL tagging; networks AvantLink/ShareASale/Impact/Rakuten/GoAffPro/direct, per-brand IDs via appendParam/deepLink), ebike-filters.ts, blog-data.ts (POSTS array: slug, title, description, category, publishedAt, readingTime, content markdown, relatedSlugs), store-data.ts (dealers), state-data.ts, supabase/server.ts, shortlist-context.tsx
- `harkuhh/data/`: us-ebikes.json (static catalog, 88+ bikes), curated-overrides.json

EBike key fields: brand, model, slug, price, priceCategory, motorType, frameType, suitableFor[], bikeClass, batteryCapacity, rangeManufacturer, rangePractical, weight, scoreOverall, affiliateUrl, affiliateNetwork, description, highlights[]

## Task -> file

- Blog post -> `lib/blog-data.ts` POSTS array
- Add/edit bike -> `data/us-ebikes.json` or Supabase
- Styling -> Tailwind classes in the component TSX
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
- Bike detail pages (`/e-bikes/[brand]/[model]`) are `noindex, follow` and not in the
  sitemap; no "Review" titles, no Product/AggregateRating/FAQ schema (we do not test
  bikes, so self-assigned ratings are misleading). Keep it that way.
- `/how-we-test` 308-redirects to `/how-we-score`. Never claim hands-on testing.
- Cause and plan: `SEO-RECOVERY-ANALYSE.md` (cause: August 2026 spam update, 18-21 Aug).
  Decision 2026-11-30: no bikes, so no further investment; hard check on 2027-03-31.
- New content must be something the catalog cannot generate: first-hand testing,
  original measurement, named authorship. One such page beats fifty generated ones.

## Rules

- Content in English (US market); code comments/docs may be Dutch
- Never use em-dashes in content (AI tell)
- Hover: primary CTAs lift (`cta-primary`), quiz options brighten (`quiz-option`; both classes in globals.css), secondary buttons color change only, no scale/pulse
- Don't glob/grep for project structure (map above), don't ask tech-stack questions, don't read files you don't need to edit
