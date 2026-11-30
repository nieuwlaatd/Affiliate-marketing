# US e-bike search demand by modifier and question (mid/long tail)

Method note: Google autocomplete pulled 2026-11-30 via suggestqueries.google.com (client=firefox, hl=en, gl=us), my own raw capture. Order is roughly popularity, but it is NOT volume, and it mixes in non-US leakage (UK/India/Australia/Canada/Netherlands) and trending items. Bing osjson returned empty (blocked or format change), Google Trends returned HTTP 429, Ahrefs generator is a landing page without data. No US monthly volumes for the modifiers were obtainable from public sources; none are invented here.

## 1. Which modifiers and questions rank highest (volume where available, else autocomplete prominence)?

### Takeaway
No public US volume figures exist for these modifiers in what I could reach, so ranking rests on autocomplete position across many seeds. "Adults", "kids/teens/10-12 year old", "for sale / near me", "under $500/$1000", "300/400 lb", "hunting", "fat tire" and "laws by state" appear most consistently. Kids/teens and cheap/under-$500 are strikingly prominent (positions 2-6 in the generic "for" seeds).

### Cited Findings
- Google autocomplete, seed "electric bike for" (US, 2026-11-30): adults | kids | 10 year old | adults 50 mph | sale | teens | hunting | sale near me | adults 300 lbs | adults long range — own capture, suggestqueries.google.com
- "best electric bike for": adults | the money | 300 lb person | kids | adults 50 mph | teens | heavy adults | 400 lb person | 10 year old | hunters — own capture
- "ebike for": kids | sale | adults | teens | sale near me | hunting | 10 year old | 12 year old | women | 8 year old — own capture
- "best ebike for": the money | hunting | teens | kids | adults | commuting | 12 year old | seniors | 10 year old | 13 year old — own capture
- "electric bike for heavy": heavy adults | adults 400lbs | adults 500 lbs | people | adults 300 lbs | heavy load | weight | duty | person — own capture
- "electric bike weight limit": weight limit 400 lbs | 300 | 350 | 150kg | weight capacity | capacity 350 lbs — own capture
- "electric bike for big": big guys | big kids | big and tall men | big men | big people | big and tall — own capture
- "electric bike for fat": fat people | fat guys | fat men | adults fat tire | best for fat people | heavy adults | big guys | heavy adults 400lbs | large adults — own capture
- "electric bike for seniors": seniors | near me | (AU/UK/CA variants) | reviews | seniors with balance problems | free | bicycle for seniors | over 70 — own capture
- "electric bike for women": women | with basket | (India/UK/Pakistan) | price | scheme | sale | near me | amazon — own capture
- "electric bike for short": short women | people | adults | height | riders | distance | commute | person | girls | men; "for tall": tall men | adults | people | riders | person | women | guys — own capture
- "for petite": petite women | petite | e bikes for petite riders | best for petite women | short women/people | small women | small adults — own capture
- "electric bike for hills": hills | uk | e bike for hills (reddit) | hill climbing | best for hills | for steep hills — own capture (weak US signal)
- "electric bike for commuting": commuting | to work | uk | reddit | with kids | motorbike | best for commuting | winter commuting — own capture
- "electric bike for 6 ft": 6 foot man | e bikes for 6 foot people | best for 6 foot man | what size electric bike for 6 foot man; "for over 50": best for over 50s | women over 50 | people over 50 — own capture
- "electric bike for adults with bad knees": only "bad knees" and "are e bikes good for bad knees" returned (thin) — own capture
- Hunting cluster: hunting | for adults | for sale | near me | with cart | reviews | amazon | no pedals | accessories — own capture; hunting also appears in 3 of 4 generic "for" seeds
- Other use-case seeds (all thin): camping (best for camping, folding for camping), fishing (beach/surf/ice fishing, rod holder), college students (best e bike for college students), delivery (mostly India), snow (snow and ice, fat bike for snow), sand (beach sand, sand dunes), trail (trails, trail riding), disabled (disabled adults/person), beginners (no suggestions) — own capture
- Style modifiers. "fat tire electric bike": fat tire | for adults | 2000w | under $500 | 750 watt | 1500w | for sale | near me | hunting | amazon. "folding electric bike": folding | for adults | for adults 50 mph | for sale | under $200 for adults | near me | walmart. "step through electric bike": for sale | for adults | uk | australia | for seniors | under $1000 | bosch | reviews. "electric mountain bike": for adults | under $1000 | for sale | for kids | full suspension | under $500 | near me | with throttle | rentals. "cargo electric bike": for sale | uk | price | india | for adults | canada | for kids. "electric bike with throttle": and pedal assist | 30mph | for adults | legal. "cheap electric bike": for adults | for sale | near me | walmart | for kids | for 10 year old | under 500 — own capture
- Price: "electric bike under": $500 | $1,000 | $200 | $400 | 300 | $900 | $450 | $100 | $600 | $800. "best electric bike under": $800 | $1000 | $500 | $600 | $400 | $300 | $2000 | 1500 | $700. "used electric bikes": for sale | near me | under $200 | by owner | under $100 — own capture
- Local intent: "for sale near me", "near me", "dealers near me", "shop/store near me", "repair near me", "rental(s) near me" recur in almost every seed; rentals: Key West, San Francisco, Chicago, San Diego, Cades Cove, New Orleans (plus Amsterdam leakage) — own capture
- Retail/deal modifiers in the alphabet expansion: amazon, walmart, costco, best buy, ebay, temu, dicks; black friday sale, cyber monday, clearance sale, deals, payment plan, on finance no deposit usa — own capture
- Other alphabet-expansion themes: conversion kit (several variants incl. 5000w), battery (replacement, charger, 48v 20ah, price), helmet, lock, rack, insurance, repair, error codes, "looks like a motorcycle / dirt bike", "that goes 50 mph", "no pedals", "with kid seat / child seat / sidecar / basket", surron, street legal, "do you need a license", explosion/explodes/death/accidents — own capture (electric bike a-z)
- "ebike how": fast | much | does it work | long does it last | to charge | to ride | to use | long to charge. "ebike what": what is it | pedal assist | mid drive | throttle | what to buy | longest range | is legal | street legal — own capture
- Global keyword list (no US filter, date not stated): electric bike / e bikes / electric bicycle 2,240,000; best electric bikes 90,500; electric bikes for sale 90,500; e bikes for sale 90,500; electric mountain bike 60,500; folding electric bike 60,500; jetson electric bike 60,500 — [KeySearch](https://www.keysearch.co/top-keywords/cycling-keywords). Identical values for three terms indicate bucketing; US share unknown.
- Proxy from Canada (not US, vendor blog): "fat tire e-bike" ~1,900/mo, top style-specific term; "e-bike for seniors" ~480/mo; "e-bike conversion kit" ~4,400/mo; 1,213-keyword set ~1.9M total/mo — [Street Rides](https://streetrides.ca/blogs/our-blog/canadian-ebike-search-keywords)
- One third-party tool lists "electric bike" at 1,220,000 US Google searches/mo, +12% over 12 months, peak May (unverified; conflicts with existing notes of ~301K) — [Insightoz](https://insightoz.com/trends/electric-bike) (only seen via search snippet; page itself returned HTTP 402)

### Inferences
- Rough prominence rank of modifiers across seeds: (1) adults (default); (2) kids/teens/10-13 year old; (3) for sale / near me / retail (Amazon, Walmart, Costco); (4) price caps (under $500, $1000); (5) heavy riders (300/400/500 lb); (6) hunting; (7) fat tire / folding / mountain / step-through; (8) women, seniors; (9) commuting; (10) short/tall; (11) hills, cargo, camping, fishing (thin).
- Kids/teens prominence plus "50 mph", "looks like a motorcycle/dirt bike", "surron" suggests a large youth/performance-moto segment outside the typical adult-commuter affiliate persona. Heavy-rider (300/400 lb) is a strong, high-intent niche answerable with measured data.
- Hunting in 3 of 4 generic seeds is probably US-specific and likely seasonal (fall).
- Hills and cargo skew UK/other; weak US signal.

### Gaps
- No US monthly volumes for any modifier (Ahrefs/Semrush/Keyword Planner are login-gated; Moz/WordStream gave nothing). A Keyword Planner or Ahrefs export for these terms is the missing step.
- Bing suggest returned empty; no Bing cross-check.
- Autocomplete order is not strictly volume and is trend- and personalization-weighted.

## 2. Information queries and alternative comparisons

### Takeaway
Legal/rules questions are the broadest question cluster (state-specific laws, license, registration, age, street legal, sidewalk). Comparisons are led by scooter, motorcycle, regular bike, electric dirt bike, moped. Subsidy queries are state-driven (Colorado, California, Washington).

### Cited Findings
- "electric bike vs": scooter | motorcycle | regular bike | electric dirt bike | scooter for commuting | electric scooter safety | moped | ebike | vespa | regular bike speed — own capture
- "ebike vs": emoto | regular bike | electric scooter | motorcycle | moped | scooter | electric motorcycle | dirt bike | ebike or escooter | pedal assist. "e bike vs": e scooter | e motorcycle | dirt bike | regular bike | e moto | moped — own capture
- "ebike vs surron" returned brand variants (tuttio, talaria, rfn) and "e bike or surron"; "electric bike vs car" returned junk (no real comparison query), so "vs car" is weak — own capture
- "e bike laws": by state | florida | california | texas | pennsylvania | virginia | south carolina | ohio | new york state — own capture
- "can you ride an electric bike": on the road without a license | in the rain | on the sidewalk | on the road | in the snow | with a suspended license | without a license | with a dui | like a normal bike | on the highway — own capture
- "do electric bikes": have to be registered | need a license plate | need a license | require a license | have a motor | have keys | catch on fire | need insurance | have pedals | have gears — own capture
- "are electric bikes": street legal | waterproof | allowed on sidewalks | considered motorized vehicles | allowed on mackinac island | allowed on the road | safe | illegal | dangerous | legal — own capture
- "is an ebike": a motorized vehicle | considered a motorized vehicle | a vehicle | street legal | worth it | a motorcycle | a moped | illegal | a good investment — own capture
- "do you need a license for an electric bike": that goes 30/40/50 mph | in NY | NJ | CA | FL | TX | AZ — own capture
- "how old to ride an ebike": in California | MN | Oregon (plus UK, Ontario) — own capture
- "electric bike class(es)": classes | class 2 | class 3 | classifications | class 1 | class 4 | classes explained | class 1 2 3 — own capture
- "how fast do electric bikes go": without pedaling | with pedaling | mph. "how far can an electric bike go": on one charge | on a full charge | travel | how many miles — own capture
- "how much is an electric bike": cost | for kids | at walmart | battery | worth (plus Kenya/Uganda/Nigeria/UK noise) — own capture
- "is an electric bike worth it": are e bikes worth it | is it worth it to buy an electric bike | is it worth buying an e bike — own capture
- Safety: "electric bike battery fire": risk | fireproof bag | fire box | hazard | statistics (plus UK inquest/Wigan); "do electric bikes catch on fire"; alphabet: explosion/explodes/death/accidents; "ebike why battery explode" — own capture
- Subsidies: "electric bike tax credit": Colorado | 2025 | California | Washington state | MN | Oregon | Illinois (plus UK). "rebate": program | Colorado | California | Washington | "are e bikes tax deductible" | promo code — own capture
- Class/law basics as published by retailers: Class 1 pedal assist to 20 mph, Class 2 throttle to 20 mph, Class 3 pedal assist to 28 mph; no federal traffic law on classes; many states set age 16 for Class 2/3; Class 3 often barred from multi-use paths; NJ 2026 reportedly requires registration/license for Class 2/3; NYC reportedly capped e-bikes at 15 mph late 2025. Sources are retailer blogs and details conflict; verify — [Ariel Rider](https://arielrider.com/pages/e-bike-laws), [Velotric](https://www.velotricbike.com/blogs/story-landing/electric-bike-laws-by-state), [Aventon](https://www.aventon.com/blogs/aventon_bikes/difference-between-a-class-123-ebike)

### Inferences
- Question themes by breadth of suggestions: (a) legal status/license/registration/sidewalk (most fragmented, 50-state long tail); (b) safety/fire; (c) cost; (d) range/speed; (e) worth it.
- Comparison priority: scooter > motorcycle > regular bike > electric dirt bike/Surron > moped. Car comparison is not a real query.
- Subsidy queries concentrate in a few states.

### Gaps
- No volumes for any question; no People Also Ask lists obtained (search returned only retailer explainers).

## 3. Buyer-need clusters: which look biggest

### Takeaway
By autocomplete breadth: Who: kids/teens and heavy riders are the most prominent modifiers, ahead of women/seniors/height. Constraints: price caps and for-sale/near-me/retail dominate. Rules/legal is the largest question cluster. Use-case: hunting and commuting lead; hills/cargo are weak in the US.

### Cited Findings
- All cluster evidence is in sections 1-2 (own autocomplete capture, 2026-11-30). My tally of the 40 slots in the four generic seeds ("electric bike for", "best electric bike for", "ebike for", "best ebike for"): kids/teens/8-13 year old about 14 slots (35%); adults variants 7; sale/near me/the money 7; heavy (300/400 lb) 4; hunting 4; commuting 1; seniors 1; women 1. Rough hand count, prominence proxy only.

### Inferences
- Judgment ranking (not measured volume): Rules/legal and Constraints (price, retail, near me) >= Who (kids/teens > heavy > women/seniors > height) > Use-case (hunting, commuting, mountain/off-road) > Trust (battery fires) > Alternatives (scooter/motorcycle/dirt bike).
- Kids/teens demand is large but is a segment with different economics and safety/legal framing; an adult-buyer site must choose deliberately whether to serve it.
- Heavy-rider, seniors, short/tall are narrower but answerable with first-hand or measured data, matching the site's rule of content the catalog cannot generate.

### Gaps
- Without volumes, cluster sizes are ordinal only; slot counts are biased by autocomplete diversification.

## 4. Seasonality and trend direction (2019-2026)

### Takeaway
Google Trends could not be fetched directly (HTTP 429), so there is no verified US 2019-2026 series. Secondary sources point to a spring-to-summer peak and winter trough, with growth in 2025-2026 but conflicting peak months.

### Cited Findings
- Sourcing-site summaries of Google Trends (global or unspecified, normalized 0-100): "e bikes" peak April 2026 at 45; "electric bicycle" peak Feb 2026 at 96; "ebike battery" peak Aug 2025 at 94 with dip Dec 2025-Jan 2026; "light ebike" 35 (Apr 2025) to 100 (Apr 2026); spring/summer (April-August) rise; other pages put the e-bike peak in Aug 2025 or May — [Accio](https://www.accio.com/business/trends-of-ebikes) family of pages, secondary, unverified, numbers conflict
- "E-bike" index rose from 14 (Jan 2025) to 34 (Aug 2025), single-year snapshot — [Accio](https://www.accio.com/business/e_bike_trend)
- Third-party tool: "electric bike" US +12% over 12 months, peak in May — [Insightoz](https://insightoz.com/trends/electric-bike) (snippet only)
- Canada proxy (not US): fat tire e-bike peak ~2,900 in August vs trough ~1,000 (2.9x), flattest seasonal curve of the categories; general e-bike demand more seasonal — [Street Rides](https://streetrides.ca/blogs/our-blog/ebike-seasonal-demand-canada)
- Autocomplete on 2026-11-30 shows Black Friday / Cyber Monday / clearance suggestions for "electric bike b/c" — own capture (holiday-deal demand is live now)

### Inferences
- Research-phase demand likely peaks Feb-May with riding season through summer; Nov-Dec spikes on deal queries. Hunting likely peaks late summer to fall (unverified inference from autocomplete).
- Long-run 2019-2026 US trajectory: not verified here.

### Gaps
- No direct Google Trends US series, no 2019-2026 trajectory, no US seasonality per modifier. Suggested manual pull (browser, geo=US, 2019-present): "electric bike", "ebike", "fat tire electric bike", "electric bike for seniors", "electric bike laws".
