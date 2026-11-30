# First-party audience data: bestbikeforme.com (GSC + PostHog)

Source note: all numbers come from live API pulls on 2026-11-30 (Google Search Console API via the repo's service account, `lib/gsc.ts`; PostHog EU HogQL API). They are not web sources, so there are no URLs to cite. Queried read-only with a throwaway script outside the repo. No Bing Webmaster data exists in the repo (grep found nothing). Bing appears only as a referrer in PostHog.

SAMPLE SIZE WARNING: tiny. GSC pre-suppression window: 6,778 impressions / 43 clicks (date dimension). Query-level rows cover only 3,842 impressions / 15 clicks, because Google withholds anonymized queries (about 43% of impressions, 28 of 43 clicks have no visible query). PostHog: 1,718 pageviews since 2026-06-28 (tracking start), only 7 quiz_completed events and 25 affiliate clicks. Treat everything as directional.

## 1. Google Search Console: what visitors searched for (2026-05-01..2026-08-17 vs 2026-08-18..2026-11-29)

### Takeaway
Demand the site was shown for is dominated by commuting (about 1,290 query impressions), generic "best ..." queries, cargo, heavy riders and under-$1000 queries, but the site ranked at positions 50-80 for almost all of them. Only heavy riders (9 of the 15 visible-query clicks, position 41) and brand/model review queries (position 8-15) earned clicks. After 2026-08-18 total impressions fell to 45 with 0 clicks.

### Cited Findings (GSC data, property bestbikeforme.com, search type web)
- Totals by date dimension: pre window 2026-05-01..2026-08-17 = 6,778 impressions, 43 clicks. Post window 2026-08-18..2026-11-29 = 45 impressions, 0 clicks (page dimension: 85 impressions, 0 clicks).
- Monthly clicks / impressions: May 1/60; Jun 10/1,022; Jul 14/3,363; Aug 18/2,347; Sep 0/14; Oct 0/5; Nov 0/12.
- Country (pre; impressions / clicks / avg position): USA 3,988 / 14 / 47.9; UK 375 / 7 / 16.5; Netherlands 322 / 4 / 10.8; Canada 253 / 2 / 41.6; Australia 126 / 0 / 29.3; Philippines 125 / 0 / 35.6. The US is about 59% of impressions but ranks much worse than UK/NL, where several clicks came from (likely brand/model queries).
- Device (pre): desktop 4,610 impr / 22 clicks / pos 41.5; mobile 2,085 / 18 / 29.2; tablet 83 / 3 / 38.0.
- Query distribution (pre): 653 distinct visible queries; 287 had exactly 1 impression; only 78 had 10 or more.
- Top visible queries by impressions (pre; impr, pos): "electric bike for heavy riders" 236 impr, 9 clicks, pos 41.1; "electric commuter bike" 135 (74.4); "best commuter ebike" 124 (56.1); "commuter ebike" 120 (75.5); "e-bike maintenance tips" 108 (43.7); "best cargo ebike" 92 (55.3); "ebike commuter" 69 (73.1); "commuter electric bike" 68 (74.1); "best electric commuter bicycle" 62 (60.2); "what maintenance does an e-bike require" 58 (65.6); "best ebike for heavy riders" 52 (65.3); "engwe le20 electric bike review" 47 (33.7); "electric cargo bike" 42 (86.0); "samebike rs-a01 pro review" 41 impr, 3 clicks (9.7); "best cargo bikes" 41 (50.5); "electric bikes less than $1000" 41 (42.7); "ebikes under 1000" 38 (54.4); "samebike ebe2" 36 (8.0); "duotts f20" 35 (14.7); "best ebike for hills" 27 (50.0).
- All queries with clicks (pre): "electric bike for heavy riders" 9; "samebike rs-a01 pro review" 3; "duotts c29 lite review" 1; "duotts c29-k" 1; "samebike lo26 plus review" 1.
- Post window visible queries (all 1-3 impressions, 0 clicks): "bike quiz" 3 (pos 30), "e-bike comparison" 3 (pos 42), "duotts n26" 2, and single-impression model queries (engwe p275 se review, samebike cy20 review, samebike ebe2 review, eunorau max-cargo 2.0, walfisk et-7 ultra), "eu compliant commuter e-bike". Post pages: home 8 impr, /best/commuter-ebikes 7, /e-bikes/quiz 5, /e-bikes/overzicht 5, /e-bikes/vergelijk 5. Post country: US 20 of 45 impressions.

Cluster table (regex clustering of visible pre-window queries; clusters overlap, e.g. "best commuter ebike" sits in both "commuting" and "best"; position is impression-weighted):

| Cluster | Queries | Impressions | Clicks | Avg pos |
|---|---|---|---|---|
| Commuting | 160 | 1,286 | 0 | 66.9 |
| Generic "best ..." | 199 | 1,249 | 0 | 57.6 |
| Heavy riders / weight (heavy, big guys, fat people, 250-400 lb, weight capacity) | 75 (+ about 25 more weight variants not matched) | about 600-650 | 9 | 42.1 |
| Cargo | 72 | 584 | 0 | 65.3 |
| Brand/model names (whole-word match) | 92 | 440 | 6 | about 8-17 for exact models |
| Price (under, less than, $, 1000, 1500...) | 82 | 310 | 0 | 53.5 |
| Maintenance | 5 | 186 | 0 | 51.2 |
| Reviews ("review") | 39 | 180 | 5 | 23.3 |
| Hills / climbing | 29 | 136 | 0 | 49.4 |
| Question-form (what/how/which/is/can) | 27 | 125 | 0 | 60.3 |
| Folding | 20 | 32 | 0 | 55.4 |
| Compare / vs / quiz | 16 | 32 | 0 | 47.3 |
| Class 1/2/3 and laws (mostly Alabama state pages) | 9 | 16 | 0 | 55.1 |
| Fat tire | 3 | 8 | 0 | 10.3 |
| Off-road / mountain | 1 | 2 | 0 | 22.0 |
| Seniors | 1 | 1 | 0 | 26.0 |

- Brand split (queries / impressions / clicks): SAMEBIKE 29/150/4; Duotts 25/138/2; Engwe 18/83/0; DYU 7/13/0; Eunorau 6/15/0; VTUVIA 3/19/0; Walfisk 3/8/0; CDDBIKK 1/14/0. Exact model queries rank at pos 8-17 (samebike ebe2 8.0, samebike rs-a01 pro review 9.7, duotts f20 14.7, duotts s26 16.4). No big US brands (Aventon, Rad Power, Lectric etc.) appeared as queries.
- Price phrasing: "electric bikes less than $1000" 41, "ebikes under 1000" 38, "electric bikes under 1000" 29, "best electric bikes under 1000" 26, "electric bike under 1000" 17. Only the $1000 threshold shows meaningful volume; other price points are single digits.
- Heavy-rider vocabulary varies: "heavy riders", "big guys", "fat guys/people" (pos 34-46), "250 lb man", "350 lb weight limit", "high weight/load capacity" (2-5 impressions each).
- Top pages (pre): `/blog/best-ebikes-for-heavy-riders` 850 impr + 540 on www host variant, 9 + 2 clicks, pos 29-33; `/best/commuter-ebikes` 606 + 835, pos 60-68, 0 clicks; `/best/cargo-ebikes` 528 + 181, pos 58-62, 0 clicks; `/best/ebikes-under-1000` 207 + 150; `/blog/best-ebikes-for-hills` 175 (pos 42); `/e-bikes/duotts/duotts-f20` 160 (pos 12.2); `/e-bikes/samebike/samebike-rs-a01-pro` 128 (pos 9.5, 7 clicks); `/e-bikes/samebike/samebike-ebe2` 125 (pos 7.9). The site was indexed under both www and non-www hosts, splitting signals.

### Inferences
- By impression volume the visible demand order is: commuting (about a third of visible impressions), heavy riders/weight capacity, cargo, under-$1000, maintenance, hills. Impressions only show what Google displayed for this site, not total market demand, and at positions 40-80 few users saw them.
- Heavy riders is the one non-brand topic where the site reached pos 30-40 and earned clicks; a dedicated data-backed blog post won there while templated commuter/cargo pages sat at pos 55-75.
- Seniors, fat tire, off-road, folding and laws have almost no visible volume (all under 40 impressions); that reflects thin ranking, not proof of low market demand.

### Gaps
- 43% of impressions are anonymized queries with no text. No search-volume data (GSC shows only the site's own impressions).
- Regex clustering is approximate; the senior cluster found 1 query because no senior content existed to rank.
- No Bing Webmaster data available.

## 2. PostHog (EU): quiz answers, filters, affiliate clicks, traffic sources

Tracking facts from code: custom events are `affiliate_link_clicked` (brand, model, slug, price, network, cta = check_price or official_site, source), `quiz_completed` (terrain, purpose, budget, distance, frame, bike_class) and `bike_added_to_comparison`. The "Find My E-Bike" quiz is the 7-step funnel in `components/Funnel/HomeFunnel.tsx` on the homepage (ride/terrain, purpose, budget, distance, rider height, frame, class); it fires `quiz_completed` and redirects to `/e-bikes/overzicht?terrain=..&ride=..&purpose=..&budget=..&distance=..&height=..&frame=..&class=..`. There are no per-step events and no filter events; only URL parameters on pageviews reveal filter use. PostHog data starts 2026-06-28, so May-June is not covered.

### Takeaway
The quiz was almost unused: 7 `quiz_completed` events (about 4 distinct people; several are duplicate fires within seconds) against 100 homepage pageviews. Answers lean recreation, hills, $1,500 budget, 15 miles, class 2, but n is far too small for a distribution. Non-Google search engines (Bing, DuckDuckGo, Yahoo, Brave) out-referred Google from August onward.

### Cited Findings (PostHog, queried 2026-11-30)
- Totals since 2026-06-28: 1,718 pageviews, 1,454 persons. Pageviews (persons) by month: Jun 26 (10), Jul 177 (84), Aug 193 (145), Sep 152 (98), Oct 815 (786), Nov 355 (336).
- Country of pageviews: Singapore 766, US 309 (235 persons), China 273, NL 56, UK 46, Germany 37, Croatia 34, Canada 29. The Oct-Nov surge of "direct" pageviews (776 in Oct, 340 in Nov, nearly all one-visit persons) coincides with SG/CN traffic and is very likely bots, not real visitors. Real US traffic is about 235 persons over 5 months.
- Referrers by month (pageviews): Jul: direct 62, Google 56, internal 35, Bing 14 (www+bare), DuckDuckGo 3. Aug: direct 78, Bing 35, Google 32, DuckDuckGo 13, Yahoo 5. Sep: direct 62, Bing 30, DuckDuckGo 29, Yahoo 19, Brave 6, Google 4. Oct: direct 776, Bing 20, DuckDuckGo 14, Brave 3, Google 0. Nov: direct 340, Bing 7, DuckDuckGo 3, Google 0.
- Search referrals by browser: Bing via Edge 59, Google via Chrome 56, DuckDuckGo via Chrome 29, Bing via Chrome 24, Google via Safari 10, Bing via Mobile Safari 10.
- `quiz_completed` rows (date: ride / purpose / budget max / miles / frame / class): 2026-07-18 hills / recreation / $1500 / 15 / no-pref / class-2; 2026-07-30 hills / recreation / $1500 / 30 / step-over / class-1 (fired twice); 2026-09-20 mixed / recreation / $1500 / 5 / sport / no-pref; 2026-11-14 city / commuting / $1500 / 15 / step-through / class-2 (fired three times in 3 seconds). Distinct completions: about 4. Rider heights from URLs: 69, 66, 72, 61 inches. All four chose a $1,500 budget (check the `BUDGETS` option list in HomeFunnel.tsx; not verified whether that is the top tier).
- Quiz completion rate is not computable (no start or step events). Proxy: 100 homepage pageviews (91 visitors) vs about 4 completing people. The separate `/e-bikes/quiz` page had 19 pageviews (17 visitors).
- /e-bikes/overzicht: 54 pageviews / 30 persons. Parameters seen: `brand=SAMEBIKE` 4, `brand=ENGWE` 3, `brand=DUOTTS` 1, `brand=Walfisk` 1, `budget=4500` 2, plus the quiz-generated URLs above. Only brand and max-budget filters were visible beyond quiz redirects.
- Affiliate clicks: 25 events from 18 persons (2026-06-29 to 2026-10-21). By bike: Eunorau FLASH LITE ST 6; ENGWE L20 3.0 Boost 3; DUOTTS F20 2; DUOTTS S26 AWD 2; DYU M20 2; ENGWE N1 Pro 2; Walfisk ET-7 Ultra 2; one each for SAMEBIKE M20-III, RS-A01 Pro, LO26-II-YD, VTUVIA Gemini, DUOTTS C29-K, Eunorau FLASH LITE. Brand totals: Eunorau 7, ENGWE 5, DUOTTS 5, SAMEBIKE 3, DYU 2, Walfisk 2, VTUVIA 1. Button split: check_price 19, official_site 6 (approx). `source=quiz_top_match` never occurred. Network GoAffPro for nearly all (ENGWE none recorded).
- `bike_added_to_comparison`: 0 events. Yet /e-bikes/vergelijk had 150 pageviews / 144 persons, which looks like crawler/bot traffic.
- Top pages by pageviews: /e-bikes/vergelijk 150, / 100, /blog/best-ebikes-for-heavy-riders 72 (65 persons), /e-bikes/overzicht 54, /blog/ebike-battery-range-guide 29, then single bike pages (SAMEBIKE M20-III 27, Duotts C29 26, SAMEBIKE CY20 Pro 26, Duotts C29-K 25, Walfisk ET-7 24, Eunorau Flash Lite ST 23).

### Inferences
- The quiz hints at recreational, hilly, mid-budget riders who accept class 2, but with about 4 people this is a hypothesis only, not segmentation evidence.
- The non-Google search audience (Bing/DDG/Yahoo/Brave, roughly 70-100 pageviews per month Aug-Sep, Edge-heavy) is real but small.
- Affiliate intent concentrates on budget-to-mid direct-to-consumer brands carried via GoAffPro (Eunorau, Engwe, Duotts), not on premium US brands.
- The heavy-riders post is the strongest human-content page in both GSC and PostHog.

### Gaps
- No per-step quiz events: no completion rate, no abandoned-step data, no answers from non-completers.
- Sidebar and KeuzehulpBar filter usage is not instrumented; only 54 overzicht pageviews exist.
- PostHog starts 2026-06-28; Oct-Nov traffic is dominated by suspected bots, so the later source mix is unreliable. No US-only source breakdown was computed.
- No Bing Webmaster Tools data in the repo.
