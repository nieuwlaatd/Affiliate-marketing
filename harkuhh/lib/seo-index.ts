/**
 * Which templated pages may be indexed (BestBikeForMe 2.0, phase 1, 2026-11-30).
 * Page modules may only export Next's page fields, so the lists live here.
 * See NIEUWE-SITE-STRUCTUUR.md section 2.
 */

/** /best/* lists that stay indexable until the hand-checked
 *  "Cheap e-bikes you can trust" guide replaces them. The rest are noindex
 *  until rebuilt as real guides. */
export const INDEXABLE_BEST = ['ebikes-under-1000', 'ebikes-under-1500', 'ebikes-under-2000'];

/** Bike profiles (/bikes/[brand]/[model]) that may be indexed, by slug.
 *  Every profile is noindex by default: catalog output is templated, so a new
 *  bike in the catalog only shows up in /bikes, the Fit Check and /compare.
 *  Add a slug here only when its profile has content the catalog cannot
 *  generate (own test, measurement or photos, checks verified by hand), one
 *  at a time. Listed slugs go into the sitemap. NIEUWE-SITE-STRUCTUUR.md, fase 3. */
export const INDEXABLE_BIKES: string[] = [];

/** Thin or dated posts: readable, but kept out of Google. */
export const NOINDEX_POSTS = ['awd-ebikes-explained', 'best-ebikes-for-commuting-2026'];
