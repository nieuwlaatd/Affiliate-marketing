# BestBikeForMe 2.0: structuur en flow

Datum: 2026-11-30. Gebaseerd op `reports/Doelgroeponderzoek ebikes VS.md` (inclusief de validatie-update met de Keyword Planner-volumes) en op `SEO-RECOVERY-ANALYSE.md`. Dit document gaat over **wat er op de site staat en hoe een bezoeker erdoorheen gaat**. Kleuren, typografie en vibe volgen in de volgende stap.

---

## 1. Belofte en waarom

> **"The best e-bike for your budget, that fits your body and your rides, and is safe and legal where you live."**

De naam BestBikeForMe zegt al wat de site doet: *the best bike for me*. Daar hoeven we niets aan te veranderen.

| Wat we weten | Wat de site ermee doet |
|---|---|
| Budget is de grootste ingang ("cheap electric bike": 100K-1M per maand) | Budget is vraag 1 van de Fit Check en de eerste content-hub |
| Binnen het budget beslissen range (64%), comfort (48%) en gewicht (43%) | De matching rekent op range, terrein, lichaam en gewicht, niet op de laagste prijs |
| Spijt gaat over pasvorm en betrouwbaarheid | Elke aanbevolen fiets krijgt zichtbare checks: payload, certificering, merkrisico, legaliteit |
| "Nooit kunnen proberen" is de grootste drempel (41%) | Retourvenster, garantie en dealer in de buurt staan op de kaart |
| E-moto-verwarring en wetgeving groeien hard | Bij de Fit Check hoort een legaliteitscheck per staat, plus één gids voor ouders |
| Google beloont geen catalogus-output | Weinig geïndexeerde pagina's, allemaal met eigen controle en een naam erboven |

**Hormozi's Value Equation op één regel:** droomuitkomst = "de juiste fiets, geen spijt"; waargenomen kans = zichtbare checks, bronnen en een correctielog; tijd = binnen 60 seconden drie fietsen; moeite = drie vragen, geen account.

---

## 2. Sitemap

Legenda: **I** = indexeerbaar en in de sitemap; **N** = `noindex, follow` (bruikbaar voor bezoekers, niet voor Google); **410** = weg.

### Kern (fase 1, live vóór de lente, zie §8)

| URL | Pagina | Index | Vervangt |
|---|---|---|---|
| `/` | Home: belofte, Fit Check-start, drie zorgen-blokken, gidsen, vertrouwensblok | I | huidige home |
| `/fit-check` | De Fit Check (tool) | I | `/e-bikes/quiz` (301) |
| `/fit-check/results?…` | Resultaat: top 3 plus verfijnen | N | n.v.t. |
| `/bikes` | Alle fietsen met filters (op budget, gebruik, lichaam, checks) | I (alleen de kale URL) | `/e-bikes/overzicht` (301) |
| `/bikes/[brand]/[model]` | Fietsprofiel met de checks en bronnen | N (zie §6) | `/e-bikes/[brand]/[model]` (301) |
| `/compare` | Twee of drie fietsen naast elkaar | N | `/e-bikes/vergelijk` (301), `/compare` bestaat al als redirect |
| `/blog/cheap-ebikes-you-can-trust` | **Hub 1: "Cheap e-bikes you can actually trust (2026)"**, secties onder $500, $1.000 en $1.500 | I | `/best/ebikes-under-1000`, `-1500`, `-2000` (301) |
| `/how-we-check` | Wat we controleren, hoe, met welke bronnen, plus de correctielog | I | `/how-we-score` (301) |
| `/about` | Wie erachter zit, met naam en foto, en waarom | I | huidige about, herschreven |
| legal: privacy, terms, disclosure, disclaimer | | I | ongewijzigd |

### Fase 2 (april-mei)

| URL | Pagina | Index |
|---|---|---|
| `/blog/ebike-or-emoto-parents-guide` | **Hub 2: "Is it an e-bike or a motorcycle? A parent's guide"** (Surron, Talaria, klassen, leeftijdsregels, wat je kind mag) | I |
| `/blog/ebike-laws` | E-bike-wetten in gewone taal, met de staat-check als widget erin (geen pagina per staat) | I |
| `/shortlist/[id]` | Opgeslagen shortlist (link uit de e-mail) | N |

### Fase 3 (zomer)

| URL | Pagina | Index |
|---|---|---|
| `/blog/electric-trikes-and-easy-mount-ebikes` | **Hub 3: oudere en minder stabiele rijders** (trikes, step-through, laag gewicht) | I |
| Gecontroleerde fietsprofielen | Profielen met volledige eigen controle mogen indexeerbaar worden, één voor één | I per fiets |

### Bestaande pagina's

| Huidig | Beslissing |
|---|---|
| `/blog/*` (11 posts) | **URL's blijven staan.** Op een onderdrukt domein levert verhuizen niets op. De sterke posts blijven geïndexeerd: heavy riders, how to choose, battery range, maintenance, are e-bikes worth it. Classes explained en how fast gaan op in `/blog/ebike-laws` (301 in fase 2). Step-through vs step-over gaat op in hub 3 (301 in fase 3). AWD explained en commuting 2026 krijgen noindex. |
| `/best/*` (overige 9: commuter, folding, cargo, class-3, seniors, fat-tire, long-range, step-through, off-road) | **Fase 1: noindex**, blijven bereikbaar via `/bikes`. Fat tire, folding en cargo (elk 10K-100K per maand) worden later als echte gids herbouwd en pas dan weer geïndexeerd. |
| `/stores` | Noindex. Niet in de hoofdnavigatie; wel als "dealer in de buurt" op de resultaatkaart bij merken met dealers. |
| `/vs/*`, `/best-ebikes/*` | Blijven 410. |

**Resultaat:** ongeveer 20 geïndexeerde URL's in fase 1 (nu 36), allemaal met een duidelijke eigen functie.

---

## 3. Navigatie

**Header (desktop):** logo | `Find my e-bike` (primaire knop, naar `/fit-check`) | `Browse bikes` | `Guides` (dropdown: de hubs en "how to choose") | `How we check`

**Header (mobiel):** logo plus de knop `Find my e-bike`; de rest in het menu.

**Footer:** Tools (Fit Check, Browse, Compare) | Guides | Over ons (About, How we check, Corrections, Affiliate disclosure) | Nieuwsbrief-inschrijving ("Price-drop alerts for bikes you saved").

Geen staat-links, geen merk-links in de footer.

---

## 4. Homepage, van boven naar onder

1. **Hero met de eerste vraag erin.** Kop: *"Find the e-bike that fits your budget, your body and your rides."* Subkop: *"3 questions. 60 seconds. No account."* Direct eronder de vier budgetknoppen (vraag 1 van de Fit Check). Eén klik en je zit in de flow. Geen carrousel, geen hero-foto zonder functie.
2. **"Most e-bike regret comes from 4 things"**: vier blokken die de zorgen benoemen en elk aan een check koppelen. *Too heavy to live with* → gewichtscheck. *Range way below the claim* → realistische range. *Battery or brand you can't trust* → certificering en merkrisico. *Not legal where you ride* → staat-check. Dit is de probleem-oplossinglijst uit de Grand Slam Offer.
3. **Voorbeeldresultaat**: één echte resultaatkaart (zie §5.3) als demo, zodat de waarde zichtbaar is vóór de klik.
4. **Gidsen**: de hubs als drie grote kaarten (in fase 1 alleen hub 1, plus "how to choose" en "heavy riders").
5. **Vertrouwensblok**: wie erachter zit (naam, foto, één zin), wat we wel en niet doen ("We don't test-ride every bike. We check what most reviews skip: certification, payload, warranty and brand risk."), link naar `/how-we-check`, laatste correctie met datum.
6. **Nieuwsbrief**: *"Get an alert when a bike you saved drops in price."* Geen generieke "Subscribe to our newsletter".

---

## 5. De Fit Check

### 5.1 Flow

```mermaid
flowchart TD
    A[Home of /fit-check] --> Q1[1. Budget]
    Q1 --> Q2[2. What's it for?]
    Q2 --> Q3[3. About you: height + weight incl. cargo]
    Q3 --> R[Resultaat: top 3 direct zichtbaar]
    R --> V{Verfijnen? optioneel}
    V -->|Staat| S[Legaliteitscheck per fiets]
    V -->|Afstand| D[Range-check]
    V -->|Opslag/trap| W[Gewichtscheck]
    V -->|Frame/throttle| F[Frame- en klassefilter]
    V -->|Voor mijn tiener| T[Leeftijdsregels + e-bike vs e-moto-uitleg]
    S & D & W & F & T --> R
    R --> C1[Check price bij merk: affiliate]
    R --> C2[Save shortlist + price alerts: e-mail]
    R --> C3[Compare de 3 naast elkaar]
```

### 5.2 De vragen

| # | Vraag | Opties | Waarom hier |
|---|---|---|---|
| 1 | **What's your budget?** | Under $500 · $500-1,000 · $1,000-1,500 · $1,500-2,500 · $2,500+ · *Not sure, show me what's worth it* | Grootste ingang in zoekgedrag; de nieuwe band onder $500 sluit aan bij de zoekvraag "under 500" |
| 2 | **What's it mostly for?** | Fun & fitness · Getting around town · Commuting · Hills · Hauling kids or gear · Trails & off-road · Hunting | Recreatie en fitness zijn het grootste gebruik (63% en 31%), dus die optie staat bovenaan; hunting is een eigen seizoensvraag (1K-10K) |
| 3 | **About you** | Lengte (ft/in of cm) en gewicht inclusief wat je meeneemt (lbs/kg) | Pasvorm en payload, de kern van "geen spijt" |

**Na vraag 3 verschijnt meteen het resultaat.** Alles daarna is optioneel verfijnen, in de vorm van chips boven de resultaten:

- **Where do you live?** (staat) → per fiets: *legal in [state]* of een waarschuwing (klasse, leeftijd, rijbewijs/registratie zoals in New Jersey)
- **How far per ride?** → range-check met de realistische range
- **Do you carry it up stairs / store it in an apartment?** → gewicht krijgt meer gewicht
- **Frame:** step-through / step-over / trike
- **Throttle?** ja / nee / maakt niet uit
- **Who's riding?** ik / partner / **mijn tiener** → leeftijdsregels plus het e-bike/e-moto-blok

De huidige quiz heeft zes verplichte vragen vóór enig resultaat en budget pas als derde vraag. De nieuwe flow geeft na drie vragen al een resultaat. De rest wordt verfijning, en die mag de bezoeker zelf kiezen.

### 5.3 De resultaatkaart

Elke kaart in de top 3 heeft dezelfde opbouw (voorbeeld; de cijfers zijn ter illustratie):

```
[foto]  ENGWE LE20                                   $1,699
        Why it fits you: "Carries 330 lbs (you + cargo: 245),
        hub motor fine for your flat commute, 45 mi realistic range."

        ✓ Payload        85 lbs margin          (source: manual, checked 2026-12)
        ✓ Battery        UL 2849 certified      (source: brand page, checked …)
        ! Brand risk     1-yr warranty, no US service centers
        ✓ Legal in CA    Class 2, OK for 16+
        $  Total cost    ~$1,780 incl. shipping, replacement battery $399

        [ Check price at ENGWE → ]   [ Save + price alert ]   [ Compare ]
```

- **De checks hebben drie standen:** ✓ gecontroleerd, ! aandachtspunt, ? onbekend. Onbekend wordt eerlijk getoond en nooit verstopt. Dit is het onderscheid met elke lijstsite.
- **"Why it fits you"** is de zin die de value equation zichtbaar maakt. Hij wordt opgebouwd uit de antwoorden, niet uit een generieke beschrijving.
- **Volgorde van de top 3:** eerst de harde filters (binnen budget, payload ≥ rijder plus bagage plus 10% marge, legaal voor het opgegeven gebruik). Daarna de score: range tegenover afstand, motor tegenover terrein, gewicht tegenover opslag, en de vertrouwensscore. **Commissie telt niet mee**; dat staat ook op `/how-we-check`.
- **Onder de top 3:** "Why not the cheapest bike?" Een klein blok dat uitlegt waarom de goedkoopste fiets in de band niet bovenaan staat, als die erbuiten valt. Dat is de kern van "cheap without regret".

### 5.4 Wat de site per fiets moet weten

Nieuwe velden naast de huidige `EBike`-velden. Dit is de eigen data, en die mag niet gegenereerd worden.

| Veld | Waarden | Bron |
|---|---|---|
| `batteryCert` | `ul2849` · `ul2271` · `claimed` · `none-found` · `unknown`, plus `certSource`, `certCheckedAt` | Merkpagina, handleiding, UL Product iQ |
| `payloadSource` | URL en datum van de bron voor `maxWeight` | Handleiding of spec-sheet |
| `recallStatus` | `none-found` · `recall` · `warning`, plus `recallCheckedAt` | CPSC recalls |
| `brandRisk` | samengesteld uit: garantiejaren, US-service/onderdelen, jaren op de markt, faillissement- of recallgeschiedenis | Eigen beoordeling, regels op `/how-we-check` |
| `returnWindowDays`, `shippingCost`, `replacementBatteryPrice` | getallen plus bron | Merkpagina's |
| staat-regels | één tabel met 50 rijen (klassen, minimumleeftijd, helm, rijbewijs/registratie, bron, datum) | `lib/state-data.ts` bestaat al en is op juistheid gecontroleerd; dit wordt data voor de check, **geen pagina's** |

**Werklast:** certificering, garantie en retourbeleid zijn meestal per merk hetzelfde. Bij 7 merken (straks 10 tot 12) is dat ongeveer een dag per merk. Payload controleren kost per model een paar minuten.

---

## 6. Fietsprofielen (`/bikes/[brand]/[model]`)

Ze blijven `noindex` tot een profiel echt eigen inhoud heeft. Opbouw:

1. Kop met prijs en de vijf checks (zelfde componenten als de resultaatkaart).
2. **"Who it's for / who should skip it"**: wordt nu al gegenereerd (`skipIfItems`). Dat blijft, maar dan op basis van de checks.
3. Specs (bestaand).
4. Bronnen en controledatum per check.
5. Alternatieven: drie fietsen in dezelfde budgetband met betere checks.

**Geen** "Review" in de titel, **geen** rating-schema, **geen** gegenereerde FAQ. Dat is al zo sinds de opschoonronde.

---

## 7. E-mail en meting

### 7.1 E-mail (Brevo)

| Trigger | Mail |
|---|---|
| "Save + price alert" op het resultaat | Direct: jouw shortlist plus de **"Before you buy" checklist** (payload, certificering, retourvenster, garantie, legaliteit, montage). Double opt-in. |
| Prijsdaling bij een opgeslagen fiets (de bestaande wekelijkse prijsdata) | "[Bike] dropped $X. Still the best fit for you? Here's why." |
| Dag 3 | "3 questions to ask the brand before you order" (met het antwoord dat wij al hebben gecontroleerd) |
| Dag 10 | "Still deciding?" Seizoensmoment (lente, Black Friday) plus relevante rebates met datum |

Dit is de warm-lead-kant van Hormozi's Core Four. Het is ook de enige stabiele bezoekersstroom zolang Google het domein onderdrukt.

### 7.2 Events (PostHog)

De huidige quiz meet alleen `quiz_completed`, en daardoor is onbekend waar mensen afhaken. Nieuw:

`fitcheck_started` · `fitcheck_answered {step, value}` · `fitcheck_results_shown {n_results, budget}` · `fitcheck_refined {chip}` · `shortlist_saved` · `affiliate_click {position, brand, cert_status, brand_risk}` · `compare_opened` · `guide_cta_clicked {guide}`

**Kerncijfers om op te sturen:**
1. % gestarte Fit Checks dat het resultaat haalt (doel: > 60%)
2. % resultaten met een affiliate-klik
3. % resultaten met een opgeslagen shortlist
4. Klikken op fietsen met ✓ tegenover ! en ? (wordt "cheap without regret" echt gekozen?)

---

## 8. Fasering

De vraag piekt van **april tot juni** (Trends). Fase 1 moet dus vóór half maart live staan.

| Fase | Wanneer | Inhoud |
|---|---|---|
| **0. Voorbereiding** | dec | Visuele richting kiezen; checks invullen voor de huidige 7 merken (certificering, garantie, retour, payloadbronnen); auteur vastleggen |
| **1. Kern** | jan-feb, live vóór 15 maart | Nieuwe home, Fit Check v2 met resultaatkaart en checks, `/bikes`, `/how-we-check`, `/about`, hub 1 "Cheap e-bikes you can trust", redirects, events, opslaan + e-mail (zonder prijsalerts) |
| **2. Lente** | april-mei | Prijsalerts, hub 2 (e-bike vs e-moto), `/blog/ebike-laws` met staat-widget, correctielog, eerste mainstream-merken erbij (Velotric, Ride1Up, Aventon, via de affiliatesessie) |
| **3. Zomer** | juni-aug | Hub 3 (trikes en easy-mount), fat tire/folding/cargo als echte gidsen, eerste gecontroleerde profielen indexeerbaar |

**Beslismoment blijft 2027-03-31** (zie `SEO-RECOVERY-ANALYSE.md`), met één toevoeging: naast Google tellen nu ook Bing-verkeer, e-mailinschrijvingen en affiliate-verkopen via de Fit Check mee.

---

## 9. Bewust niet

- Geen pagina per staat, per merk, per "best X for Y" of per vergelijking.
- Geen prijstracker als hoofdproduct; prijs is een filter en een alert.
- Geen e-moto's verkopen. Wel uitleggen wat het verschil is en wat legaal is.
- Geen "we tested", "hands-on" of "review" zonder fysieke test.
- Geen sterren of ratings in structured data.
- Geen fiets bovenaan zetten omdat de commissie hoger is.
- Geen URL's verhuizen zonder reden (de blog-URL's blijven staan).
- Geen popup die vraagt om je e-mailadres vóór je een resultaat ziet.

---

## 10. Beslissingen die bij jou liggen

1. **Wie staat er op `/about`?** Jouw naam en gezicht, met een eerlijke uitleg ("I'm Dylan, I check what most reviews skip"), werkt het best voor vertrouwen. Een merknaam zonder persoon kan ook, maar dan is het vertrouwensblok zwakker.
2. **Harde standaard of labels?** Een fiets zonder aantoonbare certificering kan uit de resultaten verdwijnen (strenger, minder aanbod) of zichtbaar een `?` krijgen (eerlijk, meer aanbod). Mijn advies: labels in fase 1, en zonder certificering nooit op plek 1.
3. **Visuele richting:** stuur twee of drie sites of merken die je mooi vindt, ook buiten fietsen. Daarmee doen we de volgende stap: kleuren, typografie en de look van de Fit Check en de resultaatkaart.

---

## 11. Visuele richting: "Asphalt and Signal" (2026-11-30)

Ontwerpcanvas met home, Fit Check (klikbaar), resultaten, mobiel, stijlbord en de paletvergelijking: https://claude.ai/artifact/NK2N6tsjMP2fenE2i1xxTM (privé; alleen te openen door wie je het deelt).

**Waarom dit palet:** de eerste richting ("Sunday Ride", crème met pasteltinten) voelde te zacht en te vrouwelijk. Dat terwijl eigenaren vooral man zijn: 59% (YouGov 2022) tot 70% (PSU 2017), meestal 45+, wel met een flink aandeel vrouwen. Daarom genderneutraal, veel contrast, en gebaseerd op de weg zelf: verkeersborden staan voor regels en controles, en dat is precies wat de site doet. Trailhead en Volt zijn bekeken en staan op het canvas.

| Rol | Kleur |
|---|---|
| Ondergrond | Concrete `#EFEEEA` |
| Kaarten | Lane white `#FFFFFF` |
| Vlakken, invoer | Steel `#DDE1E4` |
| Tekst, de linkerbalk, wegen | Asphalt `#1D2125` |
| Actie, route, actief | Center line `#FFC20E` (asfalt erop: 10:1; geel nooit als tekst op licht) |
| Gecontroleerd (✓) | Highway green `#0B6E4F` |
| Aandachtspunt (!) | Signal orange `#C2410C` (alleen hiervoor) |
| Gedempte tekst | Gravel `#5B636B` |

- **Type:** koppen in Bricolage Grotesque (condensed, 800, kapitalen), lopende tekst in DM Sans van minimaal 16 px.
- **Vorm:** strakkere hoeken (10 tot 20 px), pill-knoppen in verkeersbord-stijl (geel met een zwarte rand), een bento-raster.
- **Layout:** de linkerbalk (asfalt) staat altijd in beeld, met het menu en "Your ride" (de antwoorden van de Fit Check, die als filters werken). Op de telefoon wordt het een strip met chips plus een vaste onderbalk.
- **De flow van het rijden:** de route van de Fit Check is een asfaltweg met een gele middenstreep die meegroeit terwijl het fietsje naar de volgende halte rijdt. De range is dezelfde weg, met jouw rit in signaaloranje. De tickerband trekt voorbij als landschap, en secties zijn mijlpalen.
- **Beweging:** knoppen tillen 2 px op, en bij `prefers-reduced-motion` staat alles stil.

---

## 12. Status fase 1 (2026-11-30, niet live; de oude site is weg, zie §14)

**Gebouwd**
- Designtokens "Asphalt and Signal" in `app/globals.css`. Oude tokennamen (bordeaux, gold) blijven bestaan, zodat bestaande pagina's automatisch meekleuren. Fonts Bricolage Grotesque en DM Sans via `next/font`.
- App-shell: een vaste linkerbalk (`components/shell/Rail.tsx`) met menu en "Your ride". Op mobiel een topbalk met een chip-strip en een menupaneel (`MobileNav.tsx`).
- "Your ride"-store (`lib/ride-context.tsx`, localStorage via `useSyncExternalStore`) en de antwoorden (`lib/ride.ts`).
- De Fit Check op `/fit-check`: drie vragen, en de route groeit mee terwijl het fietsje meerijdt.
- `/fit-check/results` (noindex): matching en checks (`lib/fit.ts`). De checks zijn payload, lengte, accu, garantie, legaliteit per staat en gewicht. Daarbij de range als weg, verfijnen (staat, afstand, frame, throttle, tiener, trap) en "Why not the cheapest one?".
- Nieuwe homepage, en `/how-we-check` (vervangt how-we-score; 301 vanaf `/how-we-test` en `/how-we-score`).
- `/e-bikes/quiz` geeft een 301 naar `/fit-check`; de oude quiz (HomeFunnel) is verwijderd.
- Noindex: 9 van de 12 `/best`-pagina's (de drie budgetlijsten blijven geïndexeerd tot de "Cheap e-bikes you can trust"-gids er is) en 2 blogposts. De sitemap gaat van 36 naar 25 URL's.
- PostHog-events per stap: `fitcheck_started`, `fitcheck_answered`, `fitcheck_results_shown`, `fitcheck_refined`.
- Nieuwe optionele datavelden: `battery_cert`, `battery_cert_source`, `payload_source`, `checks_verified_at`. Zonder die kolommen in Supabase toont de site "not verified yet".

**Bewust nog niet gedaan (wacht op data of op een beslissing van Dylan)**
- Hub 1 "Cheap e-bikes you can trust": hiervoor moeten eerst accucertificering en garantie per merk handmatig gecontroleerd worden (fase 0).
- `/about` met naam en gezicht: beslissing 1 in §10.
- Shortlist opslaan en e-mail versturen: volgt in de volgende stap.
- Hernoemen van `/e-bikes/overzicht` naar `/bikes` en `/e-bikes/vergelijk` naar `/compare`: uitgesteld, omdat dat veel links raakt en op een onderdrukt domein niets oplevert.
- `/stores` noindex.
- Supabase-kolommen voor de checks aanmaken.

---

## 13. De rest van de site: indeling en hergebruik van oude content (2026-11-30)

Uitgangspunt: niets weggooien wat bruikbaar is, maar ook niets terugzetten als losse geïndexeerde pagina zonder eigen controle erin. Veel oude tekst is goed **bouwmateriaal** voor de nieuwe gidsen; de structuur eromheen (een pagina per categorie, staat of vergelijking) is wat Google afstrafte.

### 13.1 Navigatie na fase 1-3

```
Linkerbalk
├─ Find my e-bike      /fit-check  (+ /fit-check/results, noindex)
├─ Browse bikes        /e-bikes/overzicht  -> later /bikes
├─ Compare             /e-bikes/vergelijk  -> later /compare
├─ Guides              /blog
│   ├─ Cheap e-bikes you can trust     (hub 1, fase 1-2)
│   ├─ E-bike or e-moto? + e-bike laws (hub 2, fase 2)
│   ├─ Trikes and easy-mount e-bikes   (hub 3, fase 3)
│   └─ How to choose · Payload for heavy riders · Real range · Hills
├─ How we check        /how-we-check
├─ Your ride           (antwoorden = filters)
└─ Saved bikes · Price-drop alerts   /saved
Footer: About · Affiliate disclosure · Privacy · Terms · Disclaimer · Find a dealer (/stores)
```

### 13.2 Per pagina

| Pagina | Huidige inhoud | Oordeel | Wat ermee gebeurt |
|---|---|---|---|
| **Fietsprofielen** `/e-bikes/[brand]/[model]` (109) | Specs, afbeeldingen, korte beschrijving, highlights, 6-assen-score, "skip if", vergelijkbare fietsen | **Hergebruiken als tool, noindex houden** | Bovenaan dezelfde checks als op de resultaatkaart (met "Your ride" erin), dan de bronnen, dan de specs. De 6-assen-score wordt secundair. Pas indexeerbaar per fiets als de checks handmatig zijn nagelopen (fase 3). |
| **Browse** `/e-bikes/overzicht` | Catalogus met KeuzehulpBar (6 snelle filters, de oude quiz-volgorde) en een eigen filterzijbalk | **Ombouwen** | De KeuzehulpBar vervalt: "Your ride" is nu de basisfilter. De extra filters (merk, motor, klasse, wielmaat...) verhuizen naar de linkerbalk zodra je op deze pagina bent, zodat menu en filters altijd links staan. De kaarten tonen de check-iconen. |
| **Vergelijken** `/e-bikes/vergelijk` + `/compare` | Twee pagina's met dezelfde tool; `/compare` is onbereikbaar door een redirect | **Eén houden** | `app/compare/page.tsx` verwijderen (dode code). Later de URL omdraaien naar `/compare`. De checks als extra rijen in de vergelijkingstabel. |
| `/best/ebikes-under-1000` (699 woorden) en `/best/ebikes-under-2000` (1.482 woorden plus gids) | Koopgids-tekst en een catalogus-lijst | **Tekst hergebruiken** | Wordt de basis van hub 1 "Cheap e-bikes you can trust". De lijst wordt vervangen door handmatig gecontroleerde picks per prijsband. Daarna 301 naar de hub. |
| `/best/ebikes-under-1500` (65 woorden) | Vrijwel alleen een lijst | **Niet hergebruiken** | 301 naar hub 1 (sectie $1.500). |
| `/best/fat-tire`, `folding`, `cargo`, `off-road`, `step-through`, `long-range`, `commuter` (826-1.249 woorden elk) | Goede koopgids-tekst rond een catalogus-lijst | **Tekst hergebruiken, lijst niet** | Noindex sinds fase 1. Fat tire, folding en cargo (elk 10K-100K zoekopdrachten) worden in fase 3 echte gidsen: de bestaande tekst plus gecontroleerde picks. Step-through gaat op in hub 3, long-range in de range-gids, off-road in hills/trails, commuter in "How to choose". |
| `/best/class-3-ebikes` (59), `/best/ebikes-for-seniors` (68) | Alleen een lijst | **Niet hergebruiken** | 301 naar de wetgids (class 3) en hub 3 (seniors) zodra die bestaan. |
| **Blog** `best-ebikes-for-heavy-riders` (2.640 woorden, eigen merkdata) | Payload-vergelijking over merken heen | **Houden, het sterkste stuk** | Blijft staan. Links naar de Fit Check toevoegen en de payloadbronnen per merk vermelden. |
| `step-through-vs-step-over-ebike` (1.080) | Frame-uitleg met eigen data-signaal | **Houden** | Wordt de kern van hub 3 (trikes en easy-mount); daarna 301. |
| `best-ebikes-for-hills` (1.473) | Motor, koppel en heuvels | **Houden** | Sluit aan op de Fit Check-keuze "Hills". Kan de AWD-post opnemen. |
| `how-to-choose-an-electric-bike` (607) | Algemene koopgids | **Herschrijven, URL houden** | Wordt de hoeksteen in de volgorde van de Fit Check: budget, gebruik, lichaam, dan de checks. Neemt de commuter-post op. |
| `ebike-battery-range-guide` (501) | Range-uitleg | **Uitbreiden** | Range is het belangrijkste koopcriterium (64%). Uitleggen hoe wij de real-world range schatten. |
| `ebike-classes-explained` (449) + `how-fast-do-ebikes-go` (556) | Klassen en snelheid | **Samenvoegen** | Gaan op in hub 2 "E-bike or e-moto? + e-bike laws", met de staatcheck als widget. Daarna 301. |
| `are-ebikes-worth-it` (608) | Kosten-baten | **Houden** | Past bij "waarom een e-bike en geen auto of scooter". Later aanvullen met totale kosten. |
| `ebike-maintenance-tips` (790) | Onderhoud voor eigenaren | **Houden, lage prioriteit** | Goed voor de nieuwsbrief en bestaande eigenaren. |
| `awd-ebikes-explained` (1.281), `best-ebikes-for-commuting-2026` (416) | Niche of gedateerd | **Noindex (al gedaan)** | AWD gaat op in hills/trails, commuting in "How to choose", daarna 301. |
| `/stores` (25 dealers en showrooms) | Kaart met winkels | **Data hergebruiken, pagina noindex** | Op de resultaatkaart: "Test ride or service near you" als een merk een winkel in jouw staat heeft. Dat werkt meteen tegen "nooit kunnen proberen" (41%). |
| `/about` | Zegt "built entirely by AI" | **Herschrijven** | Wacht op beslissing 1 (§10): naam en gezicht. |
| `/affiliate-disclosure` | Noemt de knop "Visit official site", die niet meer bestaat | **Kleine tekstfix** | Tekst bijwerken naar "Check price" en "Save". |
| Legal (privacy, terms, disclaimer) | In orde | **Houden** | Privacy aanvullen met de e-mailadressen voor prijsalerts (opslag, doel, afmelden). |
| `/e-bikes` | Redirect naar overzicht, maar staat in de sitemap | **Uit de sitemap** | Kleine fix. |

### 13.3 Databronnen die blijven

- `lib/state-data.ts` (50 staten, juridisch nagekeken in juli): de bron voor de staatcheck en de wetgids. Geen staatpagina's.
- `lib/store-data.ts` (25 locaties): de bron voor "test ride near you".
- `data/us-ebikes.json` en Supabase `ebikes` (109 fietsen): de catalogus. Nieuwe kolommen voor de checks (§5.4).
- `lib/editorial.ts` `SCORING_AXES`: blijft voor de 6-assen-score op profielen.
- De heavy-riders-payloaddata: de basis voor het controleren van payload per merk.

### 13.4 Kleine fixes die meteen kunnen

1. `app/compare/page.tsx` verwijderen (onbereikbaar door de redirect).
2. `/e-bikes` uit de sitemap halen (het is een redirect).
3. `/stores` op noindex zetten.
4. De tekst op `/affiliate-disclosure` en de privacypagina bijwerken (prijsalerts).

### 13.5 Gedaan (2026-11-30)

- **URL's in gewoon Engels:** `/bikes` (was `/e-bikes/overzicht`), `/compare` (was `/e-bikes/vergelijk`) en `/bikes/[brand]/[model]` (was `/e-bikes/[brand]/[model]`). Alle oude paden, inclusief `/fietsen`, geven een 301 naar de nieuwe (zie §14). Interne links, de sitemap en de links in blogteksten zijn bijgewerkt.
- **"Harkuhh" is weg uit alles wat gebruikers zien.** De e-mailafzender komt nu uit `BREVO_SENDER_EMAIL` (standaard `hello@bestbikeforme.com`, dat adres moet in Brevo geverifieerd zijn). De oude templates met een nep-afmeldlink zijn verwijderd. De mapnaam `harkuhh/` en een paar interne CSS-klassen blijven: die ziet niemand.
- **Browse op `/bikes`:**
  - "Your ride" is de basisfilter, met een schakelaar "Match my ride".
  - De filters (sorteren, max prijs, frame, klasse, throttle, motor, range, gewicht, merk) staan in de linkerbalk. Ze worden via een portal in `#rail-slot` gezet en lopen via de URL. Op mobiel staan ze in een uitklappaneel.
  - Elke kaart toont de checks, "Save" en "Compare". De oude KeuzehulpBar en de 660 regels van de overzichtspagina zijn verwijderd.
- **Fietsprofielen:** bovenaan staat "How it fits your ride", met dezelfde checks als de Fit Check. Dit vervangt het oude FilterMatchBlock.
- **Kleine fixes uit 13.4:** alle vier gedaan. De privacyverklaring noemt nu PostHog en Vercel Analytics; er stond eerst dat er geen analytics waren.
- **Gidsen in de nieuwe stijl:** het blogoverzicht ("Guides worth the read", met uitgelichte hubs) en de gids-template (display-koppen, een Fit Check-blok onderaan en "Keep reading") zijn omgezet. De onware belofte "Updated weekly" is weg.
- **Hub 2 live op de branch:** `/blog/ebike-laws` "E-bike laws by state, and when an 'e-bike' is really a motorcycle". Hierin:
  - de tabel met de drie klassen;
  - een staatcheck die meteen in "Your ride" wordt opgeslagen;
  - de e-moto-uitleg (Surron, Talaria) met zes herkenningstekens;
  - een sectie voor ouders van tieners.
  `ebike-classes-explained` en `how-fast-do-ebikes-go` zijn erin opgegaan (301). Er zijn nu 9 posts plus de hub.
- **Compare:** "Checks for your ride" bovenaan de vergelijkingstabel.
- **Try before you buy:** resultaatkaarten en profielen tonen een testrit- of servicepunt in jouw staat, uit `lib/store-data.ts` (`lib/dealers.ts`). Er staan nu 7 Amerikaanse locaties in, alleen van Eunorau en ENGWE.

---

## 14. Oude site verwijderd (2026-11-30, branch `claude/replace-old-site-ee9dc6`)

In de code staat alleen nog de 2.0-site. Verwijderd: de oude routes (`/e-bikes/*`, de quiz, overzicht, vergelijk, `/vs`, `/best-ebikes`), de oude componenten en logo's, ongebruikte lib-bestanden (`ebike-filters.ts`, `supabase/server.ts`, `supabase/middleware.ts`), de ongebruikte CSS-klassen `harkuhh-slider`, `-select` en `-input`, de Next-standaard-svg's, de oude logo-PNG's en `public/logo illustraties/`, `PRODUCT.md` (de oude wijnetiket-richting), de standaard-README, `SEO-LOG.md`, `scratchpad-sync/`, de eenmalige databasescripts uit de root van `harkuhh/` en de dode crons `/api/cron/validate` en `/api/cron/cleanup`. Alles staat nog in de git-geschiedenis.

Wat bewust bleef: de tokennamen `--bordeaux` en `--gold` (2.0-componenten gebruiken ze als alias), `harkuhh-checkbox`, `CATALOG-SYNC-LOG.md` en `scripts/` (GSC, PostHog, catalogus-scraper).

### 14.1 URL-map (oud naar 2.0)

Getoetst aan GSC (2025-08-01 t/m 2026-11-29, per URL) en met curl op `next start` met Supabase. Redirects zijn expliciet **301** (`next.config.ts`).

| Oude URL | Vertoningen / klikken | 2.0 |
|---|---|---|
| `/blog/[slug]` (9 posts) | 1892 / 12 | zelfde pad, 200 |
| `/blog/ebike-classes-explained`, `/blog/how-fast-do-ebikes-go` | | 301 naar `/blog/ebike-laws` |
| `/best/[category]` (12) | 2610 / 1 | zelfde pad, 200 (alleen under-1000/1500/2000 indexeerbaar) |
| `/e-bikes/[brand]/[model]` (72 met vertoningen) | 2197 / 28 | 301 naar `/bikes/[brand]/[model]` (200, noindex) |
| `/e-bikes`, `/e-bikes/overzicht`, overige `/e-bikes/*` | 130 / 0 | 301 naar `/bikes` |
| `/e-bikes/vergelijk` (ook `?bikes=`) | 41 / 0 | 301 naar `/compare` (query blijft) |
| `/e-bikes/quiz` | 5 / 0 | 301 naar `/fit-check` |
| `/how-we-test`, `/how-we-score` | | 301 naar `/how-we-check` |
| `/fietsen`, `/fietsen/*` | | 301 naar `/bikes`, `/bikes/*` |
| `/`, `/about`, `/privacy`, `/terms`, `/disclaimer`, `/affiliate-disclosure`, `/blog`, `/compare` | klein | zelfde pad, 200 |
| `/stores` | | zelfde pad, 200, noindex |
| `/vs/*`, `/best-ebikes`, `/best-ebikes/*` | 73 / 0 | 410 Gone |

**Bewuste spanning (besloten 2026-11-30: zo laten):** de fietspagina's hadden de meeste klikken van alle typen, maar blijven noindex, en `/best/commuter-ebikes` (1448 vertoningen, 0 klikken) ook. Dat volgt uit de herstelaanpak: sjabloonpagina's waren de oorzaak van de onderdrukking.

**Risico:** de statische catalogus (`data/us-ebikes.json`) bevat maar 23 van de 72 oude fietspagina's met vertoningen. Bouwt de site zonder Supabase, dan geven de andere 49 een 404 na de redirect.
