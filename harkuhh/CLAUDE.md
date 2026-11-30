## Terminology (BestBikeForMe 2.0)

- "De Fit Check" = the 3-question flow on /fit-check (budget, use, about you), results on /fit-check/results (`components/fitcheck/`).
- "Your ride" = the Fit Check answers, stored in `lib/ride-context.tsx`; they act as the base filter on /bikes, shown in the left rail.
- "Filters" = the Browse filters on /bikes (`components/browse/BrowseFilters.tsx`), portalled into the left rail (`#rail-slot`), a slide-out panel on mobile.
- The old quiz, KeuzehulpBar and /e-bikes/* pages are gone (2026-11-30); old URLs 301 in `next.config.ts`.

## Catalog

- Production reads Supabase `ebikes`. Builds without Supabase, and failed queries, fall back to `data/catalog-snapshot.json`.
- After adding or changing bikes in Supabase: `npm run catalog:snapshot` and commit the snapshot.

## Skills (defined in .claude/skills/)

- `/add-brand [name] [url] [affiliate code?]` - onboard brand: scrape bikes to Supabase, dealers to store-data.ts, configure affiliate tracking
- `/sync-brands` - process Status="New" rows in affiliate-partners.xlsx (scrape + affiliate config), update Excel with results
