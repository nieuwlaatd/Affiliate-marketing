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

Contents: 1 Brand core · 2 Voice · 3 Logo · 4 Color · 5 Type · 6 Icons ·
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
| Text, the rail, roads | Asphalt | `#1D2125` | `--foreground`, `--asphalt` |
| Action, route, active | Center line | `#FFC20E` | `--signal`, `--cta` |
| Checked, only | Highway green | `#0B6E4F` | `--highway`, `--accent` |
| Heads-up, only | Signal orange | `#C2410C` | `--heads-up` |
| Muted text | Gravel | `#5B636B` | `--muted`, `--gravel` |

Dark mode ("night road") redefines the same tokens under `.dark`. Never hard-code
a hex in a component when a token exists.

**Contrast pairs** (use these, nothing weaker):
Asphalt on concrete 14:1 (all text) · Asphalt on yellow 10:1 (buttons, plates) ·
Yellow on asphalt 10:1 (labels on dark) · Gravel on concrete 5.3:1 (muted) ·
Green on white 6.3:1 · Orange on white 5.2:1 · Orange on concrete 4.5:1 (only
19 px bold or larger) · **Yellow on concrete 1.4:1: never as text.**

**Rules**
- Yellow is a fill, a line or a sign, with asphalt on it. Never text on light.
- Green means checked. Orange means heads-up. Gray means unknown. Nothing else:
  never orange for sales, hype or decoration.
- One yellow CTA per view (Von Restorff). The rail's active item is also yellow,
  but it sits on asphalt, outside the content.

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
  fills yellow). Stroke 2 for UI, 2.5 for arrows and signs, 3 for the check.
  Crisp like road signs: no round caps.
- Fixed meanings: `check` (green) = checked · `warn` (orange triangle) = worth
  knowing · `unknown` (gray circle) = not verified yet · `arrow-right` = go
  forward · `external` = leaves the site (affiliate) · `bookmark` = save ·
  `bell` = price-drop alert · `map-pin` = dealer · `filter`, `compare`,
  `search`, `menu`, `close`, `plus`, `chevron-down`, `sun`, `moon`, `reset`,
  `shield`, `battery`, `weight`, `ruler`.
- Check marks always through `<CheckIcon status="ok|warn|unknown">`, which adds
  the right color and label.
- `<RouteBike>` is the brand bike, the same bike as logo B with saddle and handlebar (yellow wheels, asphalt frame): the Fit Check
  route, empty image slots.
- Icon-only buttons get an `aria-label`; decorative icons stay `aria-hidden`.
  No emoji as icons.

## 7. Layout and blocks

**Layout**
- Desktop: the asphalt left rail (`components/shell/Rail.tsx`) is always in view,
  with the menu, "Your ride" (Fit Check answers acting as filters), saved bikes
  and alerts. Phone: a top bar, a ride strip with chips and a menu panel
  (`MobileNav.tsx`).
- Bento grid of rounded blocks, corners 10 to 20 px: inputs 10, small cards 12
  to 14, cards 16 to 18, hero blocks 20. Pills are `rounded-full`.
- Sections are mile markers: eyebrow "Mile 0", "Mile 1 · Before you buy", "Finish".
- Content width 980 to 1180 px, 16 px side gutter on phones, never horizontal
  page scroll.

**Blocks** (copy from `/brand#blocks`; a new variant is added here first)

| Block | Recipe | Motion |
|---|---|---|
| **Primary CTA (sign pill)** | `cta-primary` + `rounded-full bg-[var(--cta)] text-[var(--cta-ink)] font-bold min-h-12`; the class adds the 2 px asphalt border | Lifts 2 px on hover (pointer only), 0.97 on press. One per view. |
| **Secondary pill** | `press rounded-full border-2 border-[var(--asphalt)] bg-[var(--card-bg)] font-semibold min-h-12`, hover fills asphalt | Color change, 0.97 on press. |
| **Pill on asphalt** | `press rounded-full border-2 border-[var(--on-asphalt)]` | As secondary. |
| **Choice pill** (budget, frame, class) | `press rounded-full border-2 border-[var(--asphalt)]`, selected = asphalt fill, `aria-pressed` | Press only (used often). |
| **Option card** (Fit Check answer) | `option rounded-[14px] border-2 border-[var(--asphalt)] px-5 py-4`, selected = asphalt fill, `aria-pressed` | Lifts 2 px on hover, steel fill on press (wide surface, no scale). |
| **Route progress** | `<RouteProgress step arriveFrom?>`: asphalt road with yellow dashes that grows, `RouteBike` riding to the next stop, numbered stops | Road revealed by clip-path, bike moves by translate, 400 ms ease-in-out. |
| **Result card** | `<ResultCard>`: 2 px asphalt border, rank plate (#1 on yellow), badge, "Why it fits you" box, check list, range road, CTA + Save + Full profile | The 3 arrive 70 ms apart after the Fit Check. |
| **Check list** | `<CheckIcon>` + bold label + value + source line in gravel | None. |
| **Range road** | `road` strip on steel, your ride as an orange marker | None. |
| **Browse card** | `<BrowseCard>`: 2 px asphalt border, image on steel, display model + price, 4 checks, Save + Compare | Buttons press. |
| **Save toggle** | `<SaveButton>`: secondary pill, bookmark fills yellow when saved | Icon swap, 0.97 press. |
| **Rail row** | `rounded-[12px] bg-[var(--asphalt-raised)] px-3 py-2.5`, value in yellow | Color on hover. Counts roll. |
| **Ride chips** (phone) | `rounded-full`, first chip yellow, rest asphalt-raised | None. |
| **Ticker** | `<Ticker items label>`: asphalt pill, display type in yellow, drifts like scenery | Linear loop, pauses off screen and under the cursor, stops for reduced motion. |
| **Heads-up box** | `rounded-[14px] border-2 border-[var(--heads-up)] bg-[var(--card-bg)] p-4` | None. |
| **Asphalt panel** | `rounded-[20px] bg-[var(--asphalt)] text-[var(--on-asphalt)]`, eyebrow in muted, title display | None. |
| **Eyebrow** | 13 px, 600 to 700, caps, tracking 8%, gravel | None. |
| **Link in text** | `link-signal`: asphalt text, 3 px yellow underline | Color only. |
| **Expander** | Trigger with `aria-expanded`; panel `expander` + `data-open` + `inert` when closed | Grid rows, 250 ms open / 190 ms close. |
| **Form field** | 2 px steel border, `rounded-[10px]`, min height 44 to 52 px; error: `aria-invalid`, orange border, `role="alert"` message beside it | Error on submit: `shake`. |
| **Floating compare bar** | Fixed bottom; the inner layer gets `toast-in` | Rises 16 px, 240 ms. |
| **Rolling number** | `<RollingNumber value>` for counts that change while visible | Changed digits roll in the value's direction. |
| **Empty state** | One sentence that says what to change + one action | None. |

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

- Do use yellow as a fill, a line or a sign, with asphalt on it.
- Do keep green for checked and orange for heads-up. Gray when unknown.
- Do place the logo on concrete, white or asphalt, with clear space.
- Do use the road: yellow dashes on asphalt for routes, progress and range.
- Don't set yellow text on a light background.
- Don't stretch, slant, outline or recolor the logo.
- Don't use orange for sales, hype or decoration.
- Don't show star ratings, "Review" titles or claim hands-on tests.
- Don't use pastels, eco-green, gradient text or glass.
- Don't generate templated pages in bulk (see the root CLAUDE.md SEO status).

## 12. New-page checklist

1. Built from the blocks in section 7; `/brand` shows each one live.
2. Exactly one yellow CTA per view; green and orange only for check status.
3. Display type for headlines and numbers only; body DM Sans, 16 px or more.
4. Icons only from `components/Icon.tsx`; checks through `CheckIcon`.
5. Motion only from section 8.3; walk the six questions.
6. Every state designed: empty, loading (skeleton past 1 s), error, success.
7. Tested: keyboard only, phone width, dark mode, reduced motion.
8. Voice: plain, no em dashes, no "Review", sources shown, commission disclosed.
