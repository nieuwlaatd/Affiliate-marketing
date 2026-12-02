# DESIGN.md: BestBikeForMe brand guidelines ("Asphalt and Signal")

The single source of truth for how bestbikeforme.com looks, reads and moves.
Every new page and component follows this file. The live version, with every
block, icon and motion rendered, is at **`/brand`** (noindex, not in the
sitemap). Change this file and `/brand` in the same commit.

Sources this file consolidates (2026-11-30):
- Visual direction: `NIEUWE-SITE-STRUCTUUR.md` section 11, and the design canvas
  https://claude.ai/artifact/NK2N6tsjMP2fenE2i1xxTM (private)
- Logo B (Road Sign) and brand guide v1: `brand/logo/README.md`, canvas
  https://claude.ai/artifact/Kj3w5hRFbHcwxZaQNDpkqz (private)
- Motion and UX laws: the charles-ux-animation skill (section 8 and 9)

The old bordeaux/gold direction and `Harkuhh_Brand_Guidelines.docx` are retired.
Some token names (`--bordeaux`, `--gold`) still exist so older pages restyle
without edits: `bordeaux` = asphalt surfaces, `gold` = center-line yellow. New
code uses the Asphalt and Signal names.

Contents: 1 Brand core · 2 Voice · 3 Logo · 4 Color · 4A Attention and emphasis · 5 Type · 6 Icons ·
7 Layout and blocks · 8 Motion · 9 UX laws · 10 Accessibility · 11 Do and don't ·
12 New-page checklist

---

## 1. Brand core

- **Promise:** the best e-bike for your budget, that fits your body and your
  rides, and is safe and legal where you live.
- **Idea:** the road itself. Asphalt, concrete and the yellow center line.
  Road signs mean rules and checks, which is exactly what the site does.
- **For whom:** owners skew male (59 to 70%) and 45+, with a large share of
  women. So: gender neutral, high contrast, no pastels. Clear for a 30-year-old
  and a 65-year-old.
- **Trust:** we check spec sheets, we don't test-ride every bike, and we say so.
  Every check shows its source. Commission never changes the order.

## 2. Voice

Honest, plain, a little dry. Like a friend who reads spec sheets.

- Say "We checked the spec sheet." Not "We tested it."
- Say "Not verified yet." Not a guess that sounds sure.
- Say "Cheap is fine. Cheap and wrong for you is not."
- Short sentences. **No em dashes.** US English.
- No star ratings, no "Review" titles, no claims of hands-on tests.
- Buttons say what happens: "Show my 3 bikes", "Check price at Aventon".
- Errors say what to do, beside the field: "Enter a weight between 60 and 600 lbs, for example 210."

## 3. Logo

Logo B, Road Sign: a bike on a yellow diamond, wordmark in caps on two lines.
Files in `brand/logo/`, on the site via `components/shell/Wordmark.tsx`.

| Where | Version |
|---|---|
| Concrete or white | Full color (`bbfm-logo.svg`) |
| Asphalt | Same sign, light text (`bbfm-logo-dark.svg`) |
| Yellow | Outline sign, all asphalt (`bbfm-logo-mono.svg`) |
| Photo | On an asphalt or white plate |
| Under 96 px wide | The sign only (`bbfm-mark.svg`, favicon `bbfm-favicon.svg`) |

- Clear space: at least the height of the letter B on every side.
- Lockup at least 96 px wide. Never stretch, slant, outline or recolor it.

## 4. Color

| Role | Name | Light | Token |
|---|---|---|---|
| Page ground | Concrete | `#EFEEEA` | `--background`, `--concrete` |
| Cards | Lane white | `#FFFFFF` | `--card-bg` |
| Surfaces, inputs | Steel | `#DDE1E4` | `--surface`, `--steel` |
| Text, the rail, roads, level-2 emphasis | Asphalt | `#1D2125` | `--foreground`, `--asphalt` |
| The primary CTA and the one focus point, only | Center line | `#FFC20E` | `--cta`, `--signal`, `--gold` |
| Checked, only | Highway green | `#0B6E4F` | `--highway`, `--accent` |
| Heads-up, only | Signal orange | `#C2410C` | `--heads-up` |
| Muted text | Gravel | `#5B636B` | `--muted`, `--gravel` |

Dark mode ("night road") redefines the same tokens under `.dark`. Never hard-code
a hex in a component when a token exists.

**Contrast pairs** (use these, nothing weaker):
Asphalt on concrete 14:1 (all text) · Asphalt on yellow 10:1 (the CTA) ·
Yellow on asphalt 10:1 (logo and road line only, see 4A) · Gravel on concrete 5.3:1 (muted) ·
Green on white 6.3:1 · Orange on white 5.2:1 · Orange on concrete 4.5:1 (only
19 px bold or larger) · **Yellow on concrete 1.4:1: never as text.**

**Rules**
- **Yellow is reserved (hard rule).** Center-line yellow marks the primary CTA
  of the view and nothing else, plus the short list of focus points in 4A.1.
  The visitor's eye goes to yellow first, so anything yellow that is not the
  next step steals attention from it. Active states, selected chips, headings,
  values, counts, badges, "on" states, link underlines, tickers and decoration
  are never yellow. They use asphalt, steel, outline or gravel (4A.2).
- The logo (logo B, the yellow diamond) is exempt. Never recolor it.
- Yellow is a fill with asphalt on it, or a thin road line. Never text on light,
  never a large background next to a CTA.
- Green means checked. Orange means heads-up. Gray means unknown. Nothing else:
  never orange for sales, hype or decoration. Status colors stay small: icons,
  2 px borders, short text. Never a large fill.
- The left rail and the phone top bar are chrome: no yellow in them except the
  logo. "You are here" is shown with a raised fill and bold text, not color.

## 4A. Attention and emphasis

Every view has one job, and the eye should land on it first. We guide
attention with color **and** shape, in that order of strength. Rule of thumb:
blur a screenshot of the view. The first thing you still see must be the CTA.

### 4A.1 What may be yellow (the whole list)

| Use | Form | Why it may be yellow |
|---|---|---|
| The primary CTA of the view | `cta-primary` sign pill, yellow fill, asphalt text and border | It is the next step. One per view. |
| The home hero, while it holds the first Fit Check question | Yellow panel, asphalt type, white answer pills, nothing else yellow in that view | The first question *is* the action. Brand call by the owner; revisit with the squint test. |
| The road line | Dashes of 3 px or less on asphalt (`.road`, route progress, range road, illustrations) | A thin line, not a fill. It leads toward the next stop. |
| `RouteBike` wheels | Two small wheels, only on the route | The "you are here" marker of the Fit Check. |
| The logo | Logo B, as supplied | Exempt. Never recolor. |

Anything not in this table is not yellow. A second yellow element in the same
view needs a new row here first, with a reason.

### 4A.2 Emphasis ladder

Pick the lowest level that still does the job. Each level steps down in color
**and** shape, so the order also survives grayscale and color blindness.

| Level | Look | For | On asphalt (rail, panels) |
|---|---|---|---|
| **1 Signal** | Yellow sign pill, 2 px asphalt border, lifts on hover, often with `arrow-right` | The one next step: "Show my 3 bikes", "Check price at Aventon" | Same yellow pill (only for the panel's own action, and only if no other yellow is in view) |
| **2 Solid** | Ink fill: `bg-[var(--foreground)] text-[var(--background)]` (asphalt in light mode, light in dark mode), press only | A strong second action, a selected choice, the #1 badge, "you are here" | Light fill, asphalt text (`bg-[var(--on-asphalt)] text-[var(--asphalt)]`) |
| **3 Outline** | 2 px asphalt border on white, color change on hover | Other actions: Save, Compare, Full profile, choices not yet picked | 2 px `--on-asphalt` border, or a raised row (`--asphalt-raised`) |
| **4 Text link** | Asphalt text, 2 px gravel underline that turns asphalt on hover (`link-signal`) | Navigation inside text, "Read the guide" | Light text, underline |
| **5 Quiet** | Gravel text, steel surfaces | Sources, hints, counts, labels, unanswered steps | `--on-asphalt-muted` |

### 4A.3 Rules

1. **One primary per view (Von Restorff).** One level-1 element per screen
   height, desktop and phone. Repeated cards (results, saved) give the yellow
   CTA to the first or best card; the others use level 2 for the same action.
   Exception: side-by-side columns on `/compare`, where the same CTA in one
   aligned row reads as a single element.
2. **Color and shape agree.** Sign pill (`rounded-full`) = something you do.
   Card (10 to 20 px corners) = content you read. Circle = status (checks, step
   numbers, counts). Diamond = brand, logo only. Road line = route, progress,
   range. Don't put content in a pill or an action in a plain card.
3. **Size and weight before color.** The CTA is the biggest target near its
   content (Fitts), `min-h-12` or more, 700 weight. Secondary actions are the
   same height or smaller, 600 weight. Hierarchy in text comes from size and
   weight, never from a yellow word.
4. **Position on the reading path.** Pages read F-shaped (text) or Z-shaped
   (hero, sparse blocks). Put the CTA where the path ends: under the content
   it acts on, left-aligned with it, or at the bottom right of a hero.
   Most important first and last in lists and navs (serial position).
5. **Isolation and whitespace.** The CTA gets at least 24 px of space around
   it and no other filled element touching it. A crowded CTA is a weak CTA.
6. **Dim what comes second.** Sources, hints, future steps and metadata use
   gravel (level 5). Secondary content sits on steel or white, never on a
   brighter fill than the CTA's surroundings.
7. **Status colors stay small.** Green and orange only as icons, 2 px borders
   and short text. A "check before you buy" badge is an orange outline, not a
   fill. No status color as a background block.
8. **Directional cues point at the CTA.** `arrow-right` belongs to the primary
   action (and "go forward" links). The road line and the route end at the next
   step. No arrows on things that are not the next step.
9. **Group the action with its content** (proximity, common region): the
   price CTA inside the bike card, the Fit Check Next under the question. One
   container per idea, so the eye reads the group, then its action.
10. **Motion only on the lead element.** Only the level-1 CTA lifts on hover.
    Everything else presses or changes color. Ambient motion (the ticker) is
    never yellow, so motion and color don't pull at the same time.
11. **Phones: keep the next step in reach.** On long views (results, a bike
    profile) the CTA appears again near the end or stays in a sticky bar.
    Repeat the same action, never a second competing one.
12. **Progressive disclosure.** Show the 3 checks that decide, put the rest
    behind an expander. Fewer things on screen means the CTA wins with less.
13. **Dark mode is louder.** Yellow on the night road glows more than on
    concrete, so the yellow budget is the same or smaller in dark mode.

### 4A.4 Squint test

Before a page ships: take a screenshot at desktop and at 390 px, blur it
(about 8 px, or squint), and look for two seconds. The first thing you see
must be the CTA (or, on the home page, the hero question). If it is something
else, demote that thing one level on the ladder. `/brand#attention` has a
live blur toggle to practice on.

## 5. Type

| Role | Face | Spec |
|---|---|---|
| H1 / H2 / H3 | Bricolage Grotesque (`font-display`) | width 75, 800, caps, line height 0.9, tracking -1%. Sizes 96 / 56 / 32 |
| Prices, numbers, sign labels | Bricolage Grotesque | Same, with `tabular-nums` when values change |
| Body | DM Sans (`--font-body`) | 400, 600, 700. At least 16 px (18 for lead), line height 1.5 |
| Label | DM Sans | 13 px, 700, caps, tracking 8% |

Display type is for headlines and numbers only, like road signage. Never for
paragraphs. Hierarchy through size and weight, not color.

## 6. Icons

All icons come from **`components/Icon.tsx`**. Never paste an inline `<svg>`
into a component (illustrations like the home hero bike are the exception).

- 24 px grid, `currentColor`, no fill except an "on" state (a saved bookmark
  fills in the text color, never yellow). Stroke 2 for UI, 2.5 for arrows and signs, 3 for the check.
  Crisp like road signs: no round caps.
- Fixed meanings: `check` (green) = checked · `warn` (orange triangle) = worth
  knowing · `unknown` (gray circle) = not verified yet · `arrow-right` = go
  forward · `external` = leaves the site (affiliate) · `bookmark` = save ·
  `bell` = price-drop alert · `map-pin` = dealer · `filter`, `compare`,
  `search`, `menu`, `close`, `plus`, `chevron-down`, `sun`, `moon`, `reset`,
  `shield`, `battery`, `weight`, `ruler`, `loader` (busy, only in an async
  button), `undo` (the Undo in a toast).
- Check marks always through `<CheckIcon status="ok|warn|unknown">`, which adds
  the right color and label.
- `<RouteBike>` is the brand bike, the same bike as logo B with saddle and handlebar (yellow wheels, asphalt frame): the "you are
  here" marker on the Fit Check route (4A.1). In empty image slots it is muted (40% opacity), never full color.
- Icon-only buttons get an `aria-label`; decorative icons stay `aria-hidden`.
  No emoji as icons.

## 7. Layout and blocks

**Layout**
- Desktop: the asphalt left rail (`components/shell/Rail.tsx`) is always in view,
  with the menu, "Your ride" (Fit Check answers acting as filters), saved bikes
  and alerts (pinned to the rail's bottom edge, so they stay in view when the
  Browse filters make the rail scroll). Phone: a top bar with the saved count
  and the menu button, a ride strip with chips and a menu panel
  (`MobileNav.tsx`).
- Bento grid of rounded blocks, corners 10 to 20 px: inputs 10, small cards 12
  to 14, cards 16 to 18, hero blocks 20. Pills are `rounded-full`.
- Sections are mile markers: eyebrow "Mile 0", "Mile 1 · Before you buy", "Finish".
- Content width 980 to 1180 px, 16 px side gutter on phones, never horizontal
  page scroll.

**Blocks** (copy from `/brand#blocks`; a new variant is added here first)

Every block states its emphasis level from 4A.2 (1 Signal, 2 Solid,
3 Outline, 4 Text link, 5 Quiet, or "content" for cards and panels).

| Block | Level | Recipe | Motion |
|---|---|---|---|
| **Primary CTA (sign pill)** | 1 | `cta-primary` + `rounded-full bg-[var(--cta)] text-[var(--cta-ink)] font-bold min-h-12`; the class adds the 2 px asphalt border | Lifts 2 px on hover (pointer only), 0.97 on press. One per view. |
| **Solid pill** | 2 | `press rounded-full border-2 border-[var(--foreground)] bg-[var(--foreground)] text-[var(--background)] font-bold min-h-12`; on asphalt: `bg-[var(--on-asphalt)] text-[var(--asphalt)]` | 0.97 on press, no lift. |
| **Secondary pill** | 3 | `press rounded-full border-2 border-[var(--asphalt)] bg-[var(--card-bg)] font-semibold min-h-12`, hover fills asphalt | Color change, 0.97 on press. |
| **Pill on asphalt** | 3 | `press rounded-full border-2 border-[var(--on-asphalt)]` | As secondary. |
| **Choice pill** (budget, frame, class) | 3, selected 2 | `press rounded-full border-2 border-[var(--asphalt)]`, selected = asphalt fill, `aria-pressed`. In the rail: raised fill, selected = light fill | Press only (used often). |
| **Option card** (Fit Check answer) | 3, selected 2 | `option rounded-[14px] border-2 border-[var(--asphalt)] px-5 py-4`, selected = asphalt fill, `aria-pressed` | Lifts 2 px on hover, steel fill on press (wide surface, no scale). |
| **Route progress** | content, road line | `<RouteProgress step arriveFrom?>`: asphalt road with yellow dashes that grows, `RouteBike` riding to the next stop. Stops are circles: done = asphalt, current = asphalt with a ring, ahead = gravel outline | Road revealed by clip-path, bike moves by translate, 400 ms ease-in-out. |
| **Result card** | content | `<ResultCard>`: 2 px asphalt border, rank plate on steel, badge (#1 solid asphalt, heads-up as orange outline), "Why it fits you" box, check list, range road. #1: yellow CTA; #2 and #3: solid CTA. Then Save + Full profile (outline) | The 3 arrive 70 ms apart after the Fit Check. |
| **Ranked row** | content | `<RankedRow match rank>` in `<RankedList>` (results #4 onward, same order as Browse "Match my ride"): `rounded-[14px] border-2 border-[var(--border)]` (lighter than the result card), rank in display type, thumb on steel, brand + model + price, payload / battery / legal checks + real range, then Save + Compare (outline) + "Full profile" text link. No price CTA and never yellow: the #1 card owns it. 10 rows, then "Show more (N left)" | Buttons press. No entrance. |
| **Check list** | 5 (icons carry status) | `<CheckIcon>` + bold label + value + source line in gravel | None. |
| **Range road** | road line | `road` strip on steel, your ride as an orange marker | None. |
| **Browse card** | content | `<BrowseCard>`: 2 px asphalt border, image on steel, display model + price, 4 checks, Save + Compare (outline) | Buttons press. |
| **Save toggle** | 3, saved 2 | `<SaveButton>`: secondary pill "Save" / "Saved"; saved = asphalt fill, bookmark filled in the text color; `title` says where it goes ("Save to your saved bikes"). Every save or unsave fires the save toast | Icon swap, 0.97 press, haptic tap. |
| **Save toast** | 2 | One `<SaveToastHost>` for the whole site (in the Rail, portalled to `<body>`); `SaveButton` calls `announceSave()`. Saved: "Saved." + "View saved bikes (N)" link to `/saved`; unsaved: "Removed from saved bikes." + Undo (puts back the old price and place). Built on `<ActionToast id message action onDone bottom>` (asphalt pill, action = pill on asphalt, never yellow). When the compare bar is in view, the toast sits 12 px above it, so both stay visible | `toast-in` / `toast-out`, 6 s, pauses on hover, focus and hidden tab. |
| **Saved count** (phone header) | 3, current page 2 | Link to `/saved` beside the menu button: `press tap-target h-11 min-w-11 rounded-full bg-[var(--asphalt-raised)]`, bookmark (filled when N > 0) + count, `aria-label="Saved bikes: N"`; on `/saved` = `--asphalt-hover`. Never yellow, no badge dot | Count rolls (`RollingNumber`), 0.97 press. |
| **Compare from Saved** | 2 button, toggles 3 | `/saved`: a card above the list, "Pick up to 3" + solid pill "Compare these (N)" (needs 2). Each listed bike gets a compare toggle (as Compare toggle, newest 3 picked by default, the rest `aria-disabled` at 3). The button fills the compare list with the picked bikes and opens `/compare?bikes=a,b,c` | Icon swap, 0.97 press, haptic tap. |
| **Rail nav item** | 3, current 2 | `rounded-full px-3.5 py-2.5`; current page = `bg-[var(--asphalt-hover)] font-bold`; "Find my e-bike" = pill on asphalt (outline) | Color on hover. |
| **Rail row** | 3 | `rounded-[12px] bg-[var(--asphalt-raised)] px-3 py-2.5`, value bold in `--on-asphalt`. The Saved + alerts rows sit in a `sticky bottom-0` asphalt block at the rail's foot | Color on hover. Counts roll. No flash or pulse on change: the save toast is the one lead motion. |
| **Ride chips** (phone) | 5 | `rounded-full bg-[var(--asphalt-raised)]`, all the same | None. |
| **Ticker** | 5 | `<Ticker items label>`: asphalt pill, display type in `--on-asphalt`, gravel dots, drifts like scenery | Linear loop, pauses off screen and under the cursor, stops for reduced motion. |
| **Heads-up box** | content | `rounded-[14px] border-2 border-[var(--heads-up)] bg-[var(--card-bg)] p-4` | None. |
| **Asphalt panel** | content (2) | `rounded-[20px] bg-[var(--asphalt)] text-[var(--on-asphalt)]`, eyebrow in muted, title display in `--on-asphalt`. Its action is a solid light pill, not yellow, unless it holds the view's primary | None. |
| **Eyebrow** | 5 | 13 px, 600 to 700, caps, tracking 8%, gravel | None. |
| **Link in text** | 4 | `link-signal`: asphalt text, 2 px gravel underline, asphalt on hover | Color only. |
| **Expander** | 3 | Trigger with `aria-expanded`; panel `expander` + `data-open` + `inert` when closed | Grid rows, 250 ms open / 190 ms close. |
| **Form field** | content | 2 px steel border, `rounded-[10px]`, min height 44 to 52 px; error: `aria-invalid`, orange border, `role="alert"` message beside it | Error on submit: `shake`. |
| **Floating compare bar** | 2 bar, 1 its button | Fixed bottom; 2 px asphalt border, no glass; the inner layer gets `toast-in`. Clear empties at once with an Undo toast | Rises 16 px, 240 ms. |
| **Compare toggle** | 3, selected 2 | `<CompareButton bike>`: secondary pill, plus swaps to a check, selected = asphalt fill, max 3. When 3 other bikes are in compare it becomes a secondary-pill link "Compare is full (3)" + arrow to `/compare` (never a greyed-out button with only a tooltip) | Icon swap, 0.97 press, haptic tap. |
| **Async button** | as its pill | Disable at once; label in `<AsyncLabel busy busyText>` with `busy = useDelayedPending(pending)` | Busy label only after 300 ms, then at least 500 ms; label and spinner share one grid cell (no width jump). |
| **Undo toast** | 2 | `<UndoToast id message onUndo onDone>`: asphalt pill at the bottom, Undo as pill on asphalt. Remove first, offer Undo; never a confirm dialog for something you can undo | `toast-in` / `toast-out`, at least 5 s (6 s default), pauses on hover, focus and hidden tab. |
| **Example result** (home) | content | `components/home/ExampleResult.tsx`: a real catalog bike (highest-payload ENGWE with an affiliate link), real checks from `lib/fit.ts`, unknown shown as "Not verified yet", links to its profile | None. |
| **Rolling number** | 5 | `<RollingNumber value>` for counts that change while visible | Changed digits roll in the value's direction. |
| **Empty state** | 1 | One sentence that says what to change + one action (the yellow CTA) | None. |

## 8. Motion

Brand rule: **buttons lift 2 px, and everything stands still for
`prefers-reduced-motion`.** Within that, every interaction answers six questions,
in order (charles-ux-animation). Stack: CSS transitions and keyframes only; no
Motion library for anything CSS can do.

### 8.1 Six questions

1. **Should it move?** Keyboard actions: never. Things used many times a visit
   (filter chips, sort, rail rows): press feedback only. A few times a visit
   (menu, compare bar, Fit Check steps): animate within the table. A once-a-visit
   moment (arriving at your 3 bikes) may be choreographed. On first page load,
   nothing plays an entrance just for being there.
2. **Does it answer at once?** Press shows on the same frame. Spinners only after
   300 ms, then at least 500 ms. Past 1 s, a skeleton the size of the result.
3. **Where should the eye go?** One lead motion at a time; chain, never parallel.
   Only the level-1 element lifts (4A.3 rule 10).
4. **How should it move?** Tokens below. Ease-out to enter and leave,
   ease-in-out to move on screen, `ease` for color. Only `transform` (translate,
   scale, rotate), `opacity`, `clip-path`, `filter` (blur under 20 px) and
   `grid-template-rows` animate.
5. **Can people hit it?** 44 px targets (`tap-target`), 7 or fewer options per group.
6. **Can they finish?** Progress is visible (the route), input is kept on error,
   the flow ends on a clear result.

### 8.2 Tokens (`app/globals.css`)

| Token | Value | Use |
|---|---|---|
| `--ease-out` | `cubic-bezier(0.32, 0.72, 0, 1)` | Enter, leave, answer input (also Tailwind `ease-out`) |
| `--ease-in-out` | `cubic-bezier(0.77, 0, 0.175, 1)` | Move or resize on screen (also Tailwind `ease-in-out`) |
| `--dur-press` / `--dur-hover` | 150 ms | Press, hover, color |
| `--dur-pop-in` / `-out` | 160 / 120 ms | Dropdown, popover |
| `--dur-toast-in` / `-out` | 240 / 170 ms | Toast, compare bar |
| `--dur-modal-in` / `-out` | 220 / 160 ms | Modal (scale 0.97 + fade, from center) |
| `--dur-drawer-in` / `-out` | 280 / 200 ms | Drawer |
| `--dur-resize-in` / `-out` | 250 / 190 ms | Expander, in-place moves |
| `--dur-swap` | 250 ms | Icon swap |
| `--dur-arrive` | 350 ms | Something appearing after an action |
| `--dur-step` | 340 ms | Fit Check question sliding in |
| `--dur-ride` | 400 ms | The bike riding to the next stop |
| `--dur-roll` | 340 ms | Number roll |
| `--dur-shake` | 360 ms | Error on submit |
| `--dur-ticker` | 38 s | Ticker loop |
| `--stagger-items` / `-few` / `-sections` | 50 / 70 / 90 ms | Lists (first 6) / 3 or 4 items / heading, copy, actions |
| `--press-scale` | 0.97 | Press (never below 0.95) |
| `--lift` / `--lift-shadow` | -2 px / soft asphalt shadow | The brand lift |

### 8.3 Classes

| Class | What it does |
|---|---|
| `cta-primary` | Sign pill: 2 px asphalt border, hover lift (pointer only) with a hit area under the lift, 0.97 press |
| `press` | 0.97 on `:active` for buttons and pills under 200 px wide (opt out: `data-dense`) |
| `option` | Wide choice card: lift on hover, steel fill on press, no scale |
| `tap-target` | Grows the hit area to 44 × 44 px |
| `icon-swap` + `swap-off` / `swap-on` + `data-on` | Two icons in one cell, cross-fade through 2 px blur, scale 0.3 → 1 |
| `expander` (+ `data-open`, `inert`), `chevron` | Height via grid rows; chevron turns when the trigger has `aria-expanded="true"` |
| `route-done` / `route-bike` + `--pct` | The Fit Check road and bike |
| `arrive` (+ `--order`) | Fade, 8 px rise, 2 px blur; sections 90 ms apart |
| `stagger` (+ `--stagger-gap`) | Children arrive one after another, first 6 only |
| `step-in` / `step-in-back` | Fit Check question: forward from the right (riding on), back from the left |
| `toast-in` | Rise 16 px from the bottom edge |
| `toast-out` | Leave: fade and drop 8 px, 170 ms (exits 20 to 30% shorter than entrances) |
| `async-label` (+ `data-busy`, `.al-idle`, `.al-busy`) | Label and busy label in one grid cell, cross-fade with scale 0.9 → 1 in 150 ms |
| `spin` | The `loader` icon turning, only inside a busy label; stops for reduced motion (the busy text says it) |
| `shake` | Error on submit, always with focus on the field and a message beside it |
| `ticker` / `ticker-track` | The scenery loop |
| `theme-changing` | Set by ThemeToggle so all colors land in one frame |

### 8.4 Rules

- Never `transition: all`; name each property. Never animate width, height,
  top, left or margin.
- Never from `scale(0)`: popovers 0.95, tooltips and modals 0.97.
- Hover motion only where a real pointer hovers (`@media (hover: hover) and
  (pointer: fine)`; Tailwind `hover:` already does this).
- A lifting element never slides out from under the cursor: the hit area covers
  the lift (`cta-primary`, `option`).
- Anything that toggles uses a transition, so it turns around mid-flight.
  Keyframes only for one-shots.
- Panels that close stay mounted with `inert`, so closing animates too.
- Swaps happen in place (menu ↔ close, bookmark ↔ saved, plus ↔ check).
- Changing counts roll per digit; typed values update instantly; text being
  read never animates.
- Loops only for ambient things (the ticker), paused off screen and readable on
  hover. No pulsing badges.
- Shake only for a failed submit, never on blur.
- **Reduced motion:** nothing moves, scales or rotates; the ticker stops; a
  state change may still cross-fade briefly. Every new motion class adds its
  line to the reduced-motion block in `globals.css`.
- Theme switch: no color transitions fire across the page.

### 8.5 Haptics, async and undo

**Haptics** (`lib/haptics.ts`, `haptic(kind, event)`). A tick on the phone for the
few moments that matter, never for every tap.

| Kind | Android (`navigator.vibrate`) | iOS 18+ Safari | Used for |
|---|---|---|---|
| `tap` | 12 ms | 1 switch tick | Picking a Fit Check answer, Save/unsave, add to or remove from compare |
| `success` | 14, pause 70, 18 ms | 1 tick | "Show my 3 bikes" passes (reaching your 3 bikes), price alerts turned on |
| `error` | 20, 60, 20, 60, 20 ms | 2 ticks, 90 ms apart | A failed submit (with `shake`, focus and the message beside the field) |

- iOS has no `vibrate()`. Toggling an `<input type="checkbox" switch>` gives the
  system haptic, so `haptic()` keeps one visually hidden switch with a `<label>`
  and clicks the label inside the user's gesture. Elsewhere it is a no-op.
- **Never on keyboard input.** Pass the click event: a click from Enter or Space
  has `detail === 0` and stays silent. For an Enter handler pass `{ detail: 0 }`.
- Not for: hover, scrolling, typing, filters, sort, rail rows, navigation links.
- Haptics are not motion, so reduced motion does not switch them off.

**Async buttons.** Disable on press. Show the busy label (spinner + "Turning on...")
only after 300 ms, then keep it at least 500 ms (`useDelayedPending`). On error,
swap back to the label and put the message beside the field, in `aria-live`.

**Undo, not confirm.** Removing a saved bike or clearing compare happens at once,
with an Undo toast for at least 5 s. Confirm dialogs are only for things that
cannot be undone, and then the button names the action.

**Say where it went.** An action that puts something in a list somewhere else
(Save) answers with a toast that names the list and links to it ("Saved. View
saved bikes (N)"). Unsave answers with Undo. One toast host, so rapid taps
replace the toast instead of stacking toasts.

## 9. UX laws (every page)

- **Doherty:** feedback within the next frame; optimistic updates for Save and Compare.
- **Hick:** 7 or fewer options per group; one question per Fit Check step.
- **Miller:** chunk long forms and lists into groups of 5 or fewer.
- **Fitts:** the primary action is the biggest target, near what it acts on;
  destructive actions small and away from it.
- **Jakob:** logo goes home, Esc closes the top layer, links look like links.
- **Proximity, similarity, common region:** spacing groups first; one look per
  role; containers only when spacing isn't enough.
- **Tesler, Postel:** prefill from "Your ride", accept messy input, keep what was
  typed and name the valid range on error.
- **Zeigarnik, goal gradient:** the route shows where you are and what's left.
- **Peak-end:** the Fit Check ends on your 3 bikes, with the bike riding to the finish.
- **Serial position:** the most important items first and last in navs and lists.

## 10. Accessibility

- Body text at least 16 px; contrast from the pairs in section 4 only.
- Visible focus on everything; never remove an outline without a replacement.
- Icon-only controls have an `aria-label`; toggles use `aria-pressed`,
  `aria-expanded` or `role="switch"` + `aria-checked`.
- Live counts sit in `aria-live="polite"`; `RollingNumber` keeps a screen-reader
  copy of the full value. Check marks carry their meaning as a label.
- Targets at least 44 × 44 px on touch (`tap-target`), never below 24 × 24.

## 11. Do and don't

- Do keep yellow for the one CTA per view (plus the list in 4A.1).
- Do show "active", "selected" and "on" with asphalt fill, weight and shape.
- Do keep green for checked and orange for heads-up. Gray when unknown. A brand's
  own claims (highlights) and "best value" in a table are not checks: plain dot
  bullets and a bold outline, never a green check.
- Do place the logo on concrete, white or asphalt, with clear space.
- Do use the road: thin yellow dashes on asphalt for routes, progress and range.
- Don't set yellow text on a light background, or make headings, values,
  badges, chips, counts or link underlines yellow.
- Don't put two yellow things in one view, or a big yellow block next to a CTA.
- Don't stretch, slant, outline or recolor the logo.
- Don't use orange for sales, hype or decoration.
- Don't show star ratings, "Review" titles or claim hands-on tests.
- Don't use pastels, eco-green, gradient text or glass.
- Don't generate templated pages in bulk (see the root CLAUDE.md SEO status).

## 12. New-page checklist

1. Built from the blocks in section 7; `/brand` shows each one live.
2. Exactly one yellow CTA per view, and no other yellow except the list in
   4A.1. Green and orange only for check status, kept small.
3. Every element has a level on the emphasis ladder (4A.2); nothing secondary
   is louder than the CTA in color, size, weight or motion.
4. **Squint test** (4A.4): blur a desktop and a phone screenshot; the first
   thing you see is the CTA.
5. Display type for headlines and numbers only; body DM Sans, 16 px or more.
6. Icons only from `components/Icon.tsx`; checks through `CheckIcon`.
7. Motion only from section 8.3; walk the six questions.
8. Every state designed: empty, loading (skeleton past 1 s), error, success.
9. Tested: keyboard only, phone width, dark mode, reduced motion.
10. Voice: plain, no em dashes, no "Review", sources shown, commission disclosed.
