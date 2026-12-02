# Affiliate-funnel audit BestBikeForMe

Datum: 2026-12-01. Opgesteld door Claude (alleen lezen: geen code gewijzigd, geen accounts of formulieren).
Bouwt voort op `affiliate_tools/RESEARCH.md` (2026-11-30); dit rapport voegt de cataloguscijfers, de meetbaarheid, uitbetaling vanuit Nederland en een gewogen commissie per verkoop toe.

Onzekerheden staan gemarkeerd met **(?)**. Directory-sites (affi.io, FlexOffers, LinkClicky, Affilitizer, Shopper) lopen vaak achter; een officiële merk- of netwerkpagina gaat altijd voor.

---

## 1. Kort antwoord

1. **De funnel lekt op dit moment voor 83% van de fietsen.** Van de 381 leverbare fietsen hebben er **63 (16,5%)** een betaalde link, goed voor **11,1% van de catalogusprijswaarde** ($106.501 van $957.352). Alle andere kliks gaan ongetagd naar de winkel en leveren niets op.
2. **Geen enkel netwerkprogramma is actief.** `harkuhh/data/site_affiliate_map.json` is leeg (`entries: []`), `awinPublisherId` staat op de placeholder, en `affiliate_tools/state/programs.db` toont alle Awin-, Impact-, AvantLink- en Rakuten-programma's als `notjoined`. De enige betaalde links zijn zeven directe `?ref=`-codes (ENGWE, Walfisk, Eunorau, DUOTTS, SAMEBIKE, DYU, VTUVIA). Daarvan zijn DUOTTS (0 van 11), DYU (2 van 10), ENGWE (12 van 26) en SAMEBIKE (10 van 22) grotendeels niet meer leverbaar.
3. **De kolom `affiliate_network` in de database liegt.** Aventon staat op `avantlink`, Velotric op `impact`, Fiido op `awin`, enzovoort, maar er is bij geen van die netwerken een account. Dat label gaat ook mee in het PostHog-event, dus een klik op Aventon ziet er in analytics uit als een betaalde AvantLink-klik.
4. **Kliks worden gelogd, verkopen zijn niet terug te leiden.** Elke "Check price"-knop stuurt `affiliate_link_clicked` naar PostHog met merk, model, prijs en bron (Fit Check-positie, vergelijker, saved, fietspagina). Er gaat echter **geen subID/click-ID mee naar het netwerk**, dus een verkoop in een netwerkdashboard is niet te koppelen aan Fit Check, mail of video. E-mails hebben geen UTM's.
5. **Werkelijke volumes zijn klein:** 25 affiliatekliks in totaal sinds juni 2026 (allemaal naar de zeven directe merken), 815 pageviews in oktober en 368 in november. Verwachte verkopen tot nu toe: ongeveer nul.
6. **Grootste hefboom nu:** één Awin-account (7 catalogusmerken, 86 leverbare fietsen) plus één Impact-account (Velotric, Lectric, Rad, Super73, Hiboy, Jasion) plus Mokwheel en Ride1Up direct. Daarmee gaat de betaalde dekking van 16,5% naar **58% van de fietsen** (41,6% van de waarde).
7. **Gemiddelde commissie per verkoop voor het break-evenmodel:** **circa $85 per verkoop via een betaalde link** (gewogen 4,9% op een gemiddelde prijs van ~$1.800 voor betaalde merken). Per willekeurige verkoop uit de hele catalogus (inclusief onbetaalde merken): **$14 nu, $51 na de eerste aanmeldronde, $92 als alles rond is.** Details in sectie 5.

---

## 2. Code en data: per merk

### 2.1 Hoe de tagging werkt (`harkuhh/lib/ebike-data.ts`)

- `withAffiliateTag(url, brand)` kijkt eerst in `NETWORK_ENTRIES` (uit `data/site_affiliate_map.json`, gegenereerd door `py -m affiliate_tools export-site`). Die lijst is leeg, dus deze stap doet nu niets.
- Daarna `AFFILIATE_TAGS`: zeven directe merken krijgen `?ref=<code>` (Eunorau ook `utm_medium=affiliate&utm_source=goaffpro`). Matching gaat op substring in URL + merknaam.
- `awinLink()` bouwt `awin1.com/cread.php?awinmid=&awinaffid=&ued=`, maar alleen voor merken die in de (lege) map staan en alleen als `awinPublisherId` geen placeholder meer is.
- Alle andere merken: URL ongewijzigd terug. Geen gebroken links, maar ook geen geld.
- Env (`harkuhh/.env.local`): alleen Supabase-, PostHog-, GSC- en admin-sleutels. **Geen enkele affiliate-ID of netwerk-token in env.** Er is geen `.env.example` voor affiliate-ID's in `harkuhh/`.
- `affiliate_tools/` (Python) bevat adapters voor Awin, Impact, Rakuten, CJ, FlexOffers en een aanvraagpakket (`affiliate_tools/output/application_pack.md`). Er is nog geen enkele actie gelogd (`actions` en `links` in `programs.db` zijn leeg).

### 2.2 Tabel per merk (bron: `harkuhh/data/catalog-snapshot.json`, 427 rijen, 381 leverbaar)

Legenda status: **Betaald** = link krijgt nu een echte code. **Ongetagd** = klik levert niets op. DB-netwerk = wat in de kolom `affiliate_network` staat (niet wat er werkelijk actief is).

| Merk | Fietsen (leverbaar) | Waarde leverbaar | DB-netwerk | Echte ID in code/env | Status link | Placeholder |
|---|---|---|---|---|---|---|
| Tern | 21 (21) | $107.779 | avantlink | nee | Ongetagd | nee |
| Addmotor | 23 (23) | $67.077 | avantlink | nee | Ongetagd | nee |
| Eunorau | 26 (25) | $54.826 | goaffpro | `ref=mtilusfn` + utm | **Betaald** | nee |
| Specialized | 11 (11) | $48.750 | rakuten | nee | Ongetagd | nee |
| Aventon | 16 (16) | $43.984 | avantlink | nee | Ongetagd | nee |
| Trek | 11 (11) | $41.300 | avantlink | nee | Ongetagd | nee |
| Bakcou | 7 (7) | $39.893 | avantlink | nee | Ongetagd | nee |
| Yuba | 7 (7) | $37.297 | direct | nee | Ongetagd | nee |
| Gazelle | 8 (8) | $34.492 | direct | nee | Ongetagd | nee |
| Cannondale | 8 (8) | $32.746 | direct | nee | Ongetagd | nee |
| Mokwheel | 18 (18) | $31.200 | direct | nee | Ongetagd | nee |
| Sixthreezero | 14 (14) | $25.200 | awin | nee | Ongetagd | via `awinPublisherId` |
| Super73 | 9 (9) | $23.555 | impact | nee | Ongetagd | nee |
| Brompton | 4 (4) | $23.200 | avantlink | nee | Ongetagd | nee |
| Urban Arrow | 3 (3) | $22.997 | direct | nee | Ongetagd | nee |
| Pedego | 10 (10) | $22.850 | direct | nee | Ongetagd | nee |
| Benno | 5 (5) | $22.247 | direct | nee | Ongetagd | nee |
| Himiway | 10 (10) | $21.090 | awin | nee | Ongetagd | via `awinPublisherId` |
| Velotric | 11 (11) | $20.789 | impact | nee | Ongetagd | nee |
| VTUVIA | 11 (11) | $19.389 | goaffpro | `ref=n2s1jiavyb` | **Betaald** | nee |
| Fiido | 12 (12) | $18.178 | awin | nee | Ongetagd | via `awinPublisherId` |
| Lectric | 14 (14) | $17.336 | impact | nee | Ongetagd | nee |
| Gotrax | 20 (20) | $15.423 | direct | nee | Ongetagd | nee |
| Priority | 6 (6) | $14.894 | avantlink | nee | Ongetagd | nee |
| Velowave | 10 (10) | $14.890 | awin | nee | Ongetagd | via `awinPublisherId` |
| ENGWE | 26 (12) | $14.689 | goaffpro / leeg | `ref=uzjsbqmm` | **Betaald** (?) zie 2.3 | nee |
| Ride1Up | 8 (8) | $13.360 | direct | nee | Ongetagd | nee |
| Rad Power Bikes | 7 (7) | $13.143 | impact | nee | Ongetagd | nee |
| Heybike | 10 (10) | $12.690 | awin | nee | Ongetagd | via `awinPublisherId` |
| QuietKat | 4 (4) | $11.496 | avantlink | nee | Ongetagd | nee |
| SAMEBIKE | 22 (10) | $11.450 | goaffpro | `ref=ylbjvzes` | **Betaald** (?) zie 2.3 | nee |
| Giant | 3 (3) | $10.750 | direct | nee | Ongetagd | nee |
| Liv | 3 (3) | $10.750 | direct | nee | Ongetagd | nee |
| Xtracycle | 2 (2) | $7.498 | avantlink | nee | Ongetagd | nee |
| Hiboy | 7 (7) | $6.794 | impact | nee | Ongetagd | nee |
| Jetson | 9 (9) | $6.509 | direct | nee | Ongetagd | nee |
| Walfisk | 3 (3) | $4.799 | goaffpro | `ref=n2s1jiavyb` | **Betaald** | nee |
| Tenways | 3 (3) | $4.797 | awin | nee | Ongetagd | via `awinPublisherId` |
| Electra | 2 (2) | $4.500 | avantlink | nee | Ongetagd | nee |
| Jasion | 2 (2) | $1.398 | impact | nee | Ongetagd | nee |
| DYU | 10 (2) | $1.348 | goaffpro | `ref=n2s1jiavyb` | **Betaald** | nee |
| DUOTTS | 11 (0) | $0 | goaffpro | `ref=bestbikeforme` | **Betaald**, maar 0 leverbaar | nee |

### 2.3 Dekking in cijfers

| Meting | Alle 427 fietsen | 381 leverbare fietsen |
|---|---|---|
| Fietsen met betaalde link | 109 (25,5%) | **63 (16,5%)** |
| Catalogusprijswaarde met betaalde link | $155.315 van $1.006.166 (15,4%) | **$106.501 van $957.352 (11,1%)** |

Aandachtspunten bij de "betaalde" merken:
- **Zelfde code voor drie merken.** Walfisk, DYU en VTUVIA gebruiken allemaal `n2s1jiavyb`. Bij GoAffPro krijgt elke winkel een eigen code; een gedeelde code is mogelijk, maar alleen als het toevallig je GoAffPro-netwerkcode is. **(?)** Controleer in elk merkdashboard of kliks binnenkomen.
- **Meerdere domeinen per merk.** ENGWE-links gaan naar `www.engwe.com` (14), `us.engwe.com` (8) en `www.engwe-bikes.com` (4); SAMEBIKE naar `www.samebike.com` en `us.samebike.com`; DYU naar `dyucycle.com` en `us.dyucycle.com`. Een `?ref=`-code werkt alleen op de Shopify-winkel waar hij is aangemaakt. **(?)** Kans is reëel dat een deel van deze links dus toch niet attribueert. ENGWE heeft daarnaast een Awin-programma ([engwe.com affiliate (Awin)](https://engwe.com/es/pages/engwe-affiliate-program-awin), [Awin 65774](https://ui.awin.com/merchant-profile/65774)).
- **Aanmeldstatus onbekend.** De code noemt deze zeven "active", maar of het account nog bestaat, of een PayPal-adres is ingevuld en of er ooit iets is uitbetaald, staat nergens. Dylan moet dit per dashboard checken (zie actielijst).

### 2.4 Test van de ref-codes per winkel (2026-12-02)

Methode: elke GoAffPro-winkel vraagt bij een bezoek met `?ref=` de code op via `https://api2.goaffpro.com/shop?ref=<code>&shop=<winkel>.myshopify.com`. Een bekende code geeft een `visit_id` terug, een onbekende `Affiliate not found`. Gecontroleerd met een verzonnen code als tegenproef, en in de browser op us.engwe.com (de cookie `gfp_v_id` verschijnt alleen bij een bekende code).

| Merk | Winkel (Shopify) | Code | Uitkomst | Cookie |
|---|---|---|---|---|
| ENGWE | us.engwe.com en www.engwe-bikes.com (zelfde winkel: `engwe-bikes`) | `uzjsbqmm` | **Herkend** | 30 dagen |
| Eunorau | eunorau-ebike.com | `mtilusfn` | **Herkend** | 7 dagen |
| VTUVIA | vtuviaebike.com | `n2s1jiavyb` | **Herkend** | 30 dagen |
| Walfisk | walfiskebike.com | `n2s1jiavyb` | **Herkend** | 3 dagen |
| DYU | us.dyucycle.com (`us-dyucycle`) | `n2s1jiavyb` | **Niet herkend** ("Affiliate not found"). De winkel draait ook UpPromote | - |
| SAMEBIKE | us.samebike.com (`657a60-2`) | `ylbjvzes` | **Niet herkend**: de VS-winkel draait geen GoAffPro ("Site not found"). De code hoort bij de EU-winkel `gzsamebike`. De VS-winkel heeft een eigen pagina `/pages/affiliate_program` | - |
| DUOTTS | - | `bestbikeforme` | Niet getest (0 leverbare fietsen) | - |

Gevolg: van de 63 "betaalde" fietsen betalen er **51** aantoonbaar een herkende klik (ENGWE 12, Eunorau 25, VTUVIA 11, Walfisk 3). De 12 van SAMEBIKE en DYU niet. Echte dekking: **51 van 381 = 13,4%**, niet 16,5%. In de code staan SAMEBIKE en DYU sinds 2026-12-02 op `pending` (`lib/ebike-data.ts`), zodat `affiliateTagged` in PostHog klopt. "Herkend" bewijst dat de klik wordt geteld, niet dat het account uitbetaalt: dat blijft actie 6.1.1.

Bijvangst: 10 van de 12 ENGWE-fietsen staan op 2026-12-02 in de winkel op "Out of stock" (LE20, E26, Engine Pro 2.0, X26, M20, EP-2 Pro, L20, T14, Y600, Y400 gemeten; alleen L16 en Ease 2 Pro zijn te koop). Dat zijn dus kliks naar een pagina waar niets te kopen valt. Die 10 en de SAMEBIKE M20 (404) staan sinds 2026-12-02 op `available = false`. Daarmee is de stand: **41 van 370 leverbare fietsen (11,1%)** met een herkende code (ENGWE 2, Eunorau 25, VTUVIA 11, Walfisk 3).

---

## 3. Meetbaarheid

### 3.1 Wat er nu gebeurt

| Plek | Component | Event | Bron-label | Getagd? |
|---|---|---|---|---|
| Fietsprofiel, twee knoppen | `components/AffiliateLink.tsx` | `affiliate_link_clicked` (PostHog) | `bike_page`, cta `check_price` / `official_site` | via `withAffiliateTag` |
| Fit Check-resultaten | `components/fitcheck/ResultCard.tsx` | idem | `fitcheck_rank_1..n` | idem |
| Vergelijker | `app/compare/CompareClient.tsx` | idem | `compare`, `compare_bottom` | idem |
| Saved | `components/saved/SavedClient.tsx` | idem | `saved` | idem |
| "Find a shop" (dealerlocator) | `app/bikes/[brand]/[model]/page.tsx:268` | **geen** | | nee (`rel="nofollow"`) |
| Dealerkaart | `components/StoreMap.tsx:86,97` | **geen** | | nee |
| Prijsalert- en shortlistmails | `lib/price-alerts.ts` | n.v.t. (linkt naar de site) | **geen UTM** | n.v.t. |

Event-properties: `brand, model, slug, price, network, cta, source`. PostHog draait alleen in productie (`app/providers.tsx`), `person_profiles: identified_only`.

PostHog-stand (opgevraagd 2026-12-01 via HogQL, alleen lezen):
- 25 affiliatekliks totaal: Eunorau 7, DUOTTS 5, ENGWE 5, SAMEBIKE 3, Walfisk 2, DYU 2, VTUVIA 1. Per maand: jun 2, jul 11, aug 5, sep 6, okt 1, nov 0.
- Alle 25 kliks hebben `source = null` (van vóór de nieuwe bronlabels); referrers: eigen site 7, direct 5, Bing 4, Google 3, DuckDuckGo 3, Yahoo 3. Geen enkele klik met UTM.
- Pageviews: okt 815 (786 personen), nov 368 (341).

### 3.2 Wat ontbreekt

1. **Geen subID naar het netwerk.** Zonder subID zie je in Awin/Impact/GoAffPro alleen "verkoop via BestBikeForMe", niet of die uit de Fit Check, een mail of een video kwam. Elk netwerk heeft hier een veld voor:
   - Impact: `subId1`..`subId3` en `sharedid`, tot 255 tekens, alleen zichtbaar voor de partner ([Impact help](https://help.impact.com/partner/platform-features/tracking/tracking-links/link-parameters/sub-id-and-shared-id-parameters-explained-for-partners)).
   - Awin: `clickref` (plus `clickref2..6`), komt terug in transactierapporten ([Awin dev docs](https://help.awin.com/developers/docs/click-appends-dyn-params)); limiet ca. 50 tekens volgens derde partij **(?)**.
   - AvantLink: `ctc` (custom tracking code), 64 tekens volgens derde partij **(?)** ([Strackr subID-gids](https://strackr.com/subid)).
   - GoAffPro/UpPromote: subID-ondersteuning niet geverifieerd **(?)**; Eunorau gebruikt al `utm_*`, die alleen in de winkel-analytics zichtbaar is.
2. **Geen eigen klik-ID.** De link is een statische `href` die bij build/render wordt gemaakt. Er is geen uniek klik-ID dat zowel in PostHog als in het netwerk staat, dus PostHog-kliks en netwerkverkopen zijn niet te matchen.
3. **PostHog mist een deel van de kliks.** Adblockers blokkeren PostHog vaak; een server-side log (bijv. een `/go/`-redirect die naar Supabase schrijft) mist er geen.
4. **`network`-label is misleidend** (zie 1.3). Er is geen veld `tagged: true/false`, dus in PostHog is niet te zien welke kliks geld kunnen opleveren.
5. **Geen UTM-conventie voor mail en video.** Prijsalert- en shortlistmails linken zonder `utm_source=email`. Voor YouTube/TikTok bestaat nog geen afspraak. Gevolg: zelfs aan de site-kant is niet te zien welk kanaal tot een klik leidde.
6. **Dealerkliks niet gemeten.** "Find a shop" en de dealerkaart zijn waarschijnlijk de belangrijkste route voor Tern, Gazelle, Specialized, Trek en Urban Arrow (dealermerken), maar die kliks worden niet gelogd.
7. **Geen terugkoppeling van verkopen.** Er wordt geen transactiedata uit de netwerken opgehaald. Awin en Impact hebben daar API's voor (zie `affiliate_tools/RESEARCH.md` sectie 2); met `clickref`/`subId1` erin is een verkoop dan terug te leiden naar bron en klik.

---

## 4. Programma's: commissie, cookie, toelating, uitbetaling

### 4.1 Netwerken (uitbetaling vanuit Nederland)

| Netwerk | Toelating nu (weinig verkeer) | Drempel | Methode en valuta | Belastingformulier NL-inwoner | Bronnen |
|---|---|---|---|---|---|
| **Awin** (incl. ex-ShareASale) | Redelijk. Eenmalige €1/$1 fee, terug bij eerste uitbetaling; netwerk beoordeelt, daarna elk merk apart | Zelf in te stellen, min. €20 (standaard 50 als je niets instelt) | SEPA in EUR naar NL-rekening; anders wire of Payoneer (ca. 1,75% FX) | Awin is Europees; vraagt btw-status. Of US-merken via Awin een W-8BEN vereisen: **(?)** | [drempels](https://success.awin.com/articles/en_US/Knowledge/What-are-the-payment-thresholds), [methodes](https://success.awin.com/articles/en_US/Knowledge/what-are-the-available-payment-methods), [internationaal](https://success.awin.com/articles/en_US/Knowledge/International-Payment-Method-FAQs), [sign-up fee](https://success.awin.com/articles/en_US/Knowledge/Why-do-I-have-to-pay-the-sign-up-fee) |
| ShareASale | Bestaat niet meer: alle actieve accounts op 15 aug 2025 naar Awin, platform dicht op 6 okt 2025. Had Dylan een ShareASale-account, dan kan er een (tweede) Awin-account voor bestaan; accounts zijn niet samen te voegen | | | | [Hello Partner](https://hellopartner.com/2025/08/19/shareasale-to-sunset-in-us-as-awin-migration-wraps-up/), [Awin FAQ](https://success.awin.com/articles/en_US/Knowledge/ShareASale-to-Awin-platform-upgrade-FAQ), [Awin nieuws](https://awin.com/us/news-and-events/awin-news/shareasale-to-awin-upgrade) |
| **Impact.com** | Matig. Gratis account, elk merk beoordeelt | $10 (helpcenter) of $20 (API-docs) **(?)** | PayPal of internationale wire; valuta afhankelijk van bankland | Waarschijnlijk W-8BEN (Impact is een US-bedrijf) **(?)** | [hoe partners betaald worden](https://help.impact.com/partner/what-would-you-like-to-learn-about/platform-features/finance/payments-withdrawals-and-balance/how-do-partners-get-paid), [withdrawal settings API](https://integrations.impact.com/partner-api-reference/reference/withdrawal-settings/withdrawal-settings) |
| **AvantLink** | Laag. Wijst ca. 80% van aanvragen af; afwijzing door een merk is definitief. Of een NL-publisher in het US-netwerk mag: niet officieel gevonden **(?)** | $25 (derde partij) **(?)** | PayPal of ACH; via Tipalti wire naar de meeste internationale rekeningen (kosten) | Betaal- én belastinggegevens verplicht; voor niet-US waarschijnlijk W-8BEN **(?)** | [payout FAQ](https://support.avantlink.com/hc/en-us/articles/204796409), [FAQ](https://www.avantlink.com/faq/), [netwerken](https://avantlink.com/networks/) |
| Rakuten Advertising | Laag (Specialized is selectief) | Niet gevonden **(?)** | Nieuwe betaalprovider sinds update; details niet publiek | Non-US publishers mogen US-adverteerders promoten; formulier niet genoemd **(?)** | [payment update](https://blog.rakutenadvertising.com/news/rakuten-advertising-publisher-payment-update/) |
| GoAffPro / UpPromote (direct) | Hoog, vaak automatisch | Per winkel ingesteld (voorbeeld in docs: $25) | Meestal PayPal, door de winkel zelf | Zelden gevraagd | [GoAffPro minimum payout](https://docs.goaffpro.com/affiliate-payments/settings/set-minimum-payout-for-affiliates), [payouts FAQ](https://docs.goaffpro.com/payouts-explained/payouts-faq) |
| FlexOffers (optioneel) | Matig; heeft o.a. Aventon, Addmotor, Bakcou, Cannondale, Rad | **(?)** | **(?)** | **(?)** | [Aventon op FlexOffers](https://www.flexoffers.com/affiliate-programs/aventon-bikes-affiliate-program/) |

**Belasting (geen advies, laten checken door een boekhouder):**
- US-programma's vragen een **W-8BEN** (natuurlijk persoon/eenmanszaak) of **W-8BEN-E** (bv/vof). Zonder formulier mag de betaler 30% inhouden ([IRS W-8BEN instructies](https://irs.gov/instructions/iw8ben)). Omdat Dylan het werk in Nederland doet, is de commissie normaal gesproken geen US-bronvermogen; het W-8BEN bevestigt de buitenlandse status (deel II: verdragsland Netherlands). Form 8233 is voor diensten die *in* de VS worden verricht en is hier waarschijnlijk niet van toepassing **(?)**.
- Ride1Up noemt een **W-9**: dat is voor US-personen. Als NL-inwoner lever je in plaats daarvan een W-8BEN ([Ride1Up partner program](https://support.ride1up.com/support/solutions/articles/65000173179-affiliate-portal-now-tune-partner-program)).
- Nederland: inkomsten zijn winst uit onderneming (met KvK) of resultaat uit overige werkzaamheden; btw-plicht en eventueel KOR apart bekijken. **(?)**
- Praktisch: een **Wise-rekening met USD-gegevens** kan USD-uitbetalingen (ACH/wire) goedkoper ontvangen dan een NL-bank; per netwerk niet geverifieerd **(?)**.

### 4.2 Merken in de catalogus

Commissie "basis" = de waarde die in het rekenmodel (sectie 5) is gebruikt: de officiële waarde waar die er is, anders de laagste geloofwaardige directory-waarde.

| Merk | Leverbaar / waarde | Netwerk(en) | Commissie (basis) | Cookie | Toelating nu | Opmerkingen | Bron |
|---|---|---|---|---|---|---|---|
| Addmotor | 23 / $67k | **Awin 95937**, AvantLink, FlexOffers, CJ | 5% | 30 d | Redelijk via Awin | Awin-profiel noemt 5%; via Awin te doen in plaats van AvantLink | [Awin](https://ui.awin.com/merchant-profile/95937), [affi.io](https://affi.io/m/addmotor) |
| Mokwheel | 18 / $31k | direct, ook Awin 119149, Impact, AvantLink, GoAffPro | 8% | 30 d | Hoog | Alleen PayPal, maandelijks; kies één netwerk (Awin bundelt) | [mokwheel.com](https://www.mokwheel.com/pages/affiliate-program), [Awin](https://ui.awin.com/merchant-profile/119149) |
| Velotric | 11 / $21k | Impact (ES-pagina noemt ook AvantLink) | 7% + maandbonus | 30 d | Matig | Hoogste mainstream-tarief | [velotricbike.com](https://www.velotricbike.com/pages/affiliate) |
| Fiido | 12 / $18k | Awin 85523 | 4-12% (basis 4%) | 30 d | Redelijk | | [Awin](https://ui.awin.com/merchant-profile/85523) |
| Sixthreezero | 14 / $25k | Awin (sinds jul 2025) | onbekend (basis 4%) **(?)** | **(?)** | Redelijk | | [Affilitizer](https://www.affilitizer.com/programs/sixthreezero.com) |
| Himiway | 10 / $21k | Awin 128329, ook Impact | 3% (enige cijfer, oud) **(?)** | 30 d | Redelijk | | [Awin](https://ui.awin.com/merchant-profile/128329), [affi.io](https://affi.io/m/himiway) |
| Heybike | 10 / $13k | Awin 59713, Impact, AvantLink (zelfde voorwaarden) | onbekend (basis 4%) **(?)** | 30 d | Redelijk | Geen spam-mail, alleen eigen kortingscodes | [heybike.com](https://heybike.com/pages/heybike-affiliate-program), [Awin terms](https://ui.awin.com/merchant-profile-terms/59713) |
| Velowave | 10 / $15k | Awin 99989 (60 d) of UpPromote (9%, cookie 1 dag) | basis 5% **(?)** | 60 d (Awin) | Redelijk | Kies Awin vanwege de cookie | [Awin](https://ui.awin.com/merchant-profile/99989), [UpPromote](https://af.uppromote.com/velowavebike/register) |
| Tenways (US) | 3 / $5k | Awin 27143 | tot 6% | 30 d | Redelijk | | [Awin](https://ui.awin.com/merchant-profile/27143) |
| Ride1Up | 8 / $13k | direct (TUNE) | 5% (8% ambassador) | **(?)** | Hoog | PayPal, **minimum $500** (= ca. 6 verkopen) | [Ride1Up](https://support.ride1up.com/support/solutions/articles/65000183654-ride1up-partner-program) |
| Lectric | 14 / $17k | Impact (directory) | 3% | **(?)** | Matig | Geen eigen aanmeldpagina gevonden | [LinkClicky](https://linkclicky.com/affiliate-program/lectric-ebikes/) |
| Rad Power Bikes | 7 / $13k | Impact, FlexOffers | ca. 4% | 30 d | Matig | Status programma 2026 onduidelijk **(?)** | [Affilitizer](https://www.affilitizer.com/programs/radpowerbikes.com), [FlexOffers](https://www.flexoffers.com/affiliate-programs/rad-power-bikes-affiliate-program/) |
| Super73 | 9 / $24k | Impact | onbekend (basis 4%) | 30 d | Matig | | [affi.io](https://affi.io/m/super73) |
| Hiboy, Jasion | 9 / $8k | Impact (volgens DB) | basis 4% **(?)** | **(?)** | Matig | Niet onderzocht, lage prijzen | |
| Aventon | 16 / $44k | AvantLink (directory), FlexOffers 3,2% | 4% (eigen pagina CA) | 30 d | Laag via AvantLink, matig via FlexOffers **(?)** | Eigen aanmeldlink volgen; daar staat welk netwerk | [aventon.com](https://www.aventon.com/pages/affiliate-program), [FlexOffers](https://www.flexoffers.com/affiliate-programs/aventon-bikes-affiliate-program/) |
| Tern | 21 / $108k | AvantLink | onbekend (basis 4%) **(?)** | **(?)** | Laag | Hoogste catalogwaarde, maar dealermerk | [Tern](https://store.ternbicycles.com/pages/affiliate-program) |
| Bakcou | 7 / $40k | AvantLink (6%, 45 d), FlexOffers (5%) | 5% | 45 d | Laag/matig | | [affi.io](https://affi.io/m/bakcou), [FlexOffers](https://www.flexoffers.com/affiliate-programs/bakcou-affiliate-program/) |
| QuietKat | 4 / $11k | AvantLink | 6% (eigen pagina) | 45 d **(?)** | Laag | | [QuietKat](https://ca.quietkat.com/pages/quietkat-ambassador-program) |
| Priority | 6 / $15k | eigen pagina (netwerk onbekend) | 5% | 21 d | Matig | | [prioritybicycles.com](https://www.prioritybicycles.com/pages/affiliate-program) |
| Specialized | 11 / $49k | Rakuten | 3-12% (basis 3%) | 30 d | Laag | Premium, selectief | [specialized.com](https://www.specialized.com/us/en/specialized-affiliate-program) |
| Trek / Electra | 13 / $46k | AvantLink | 4% fietsen (Electra US), tot 5% Trek | 30 d | Laag | AU-voorwaarden verbieden e-mailcampagnes en paid search | [Trek US](https://trekbikes.com/us/en_US/affiliate), [Trek AU](https://www.trekbikes.com/au/en_AU/affiliate/), [Electra](https://electra.trekbikes.com/us/en_US/electra-affiliate-marketing) |
| Brompton | 4 / $23k | eigen "Affiliate Creator Network" | onbekend (basis 4%) **(?)** | **(?)** | **(?)** | | [us.brompton.com](https://us.brompton.com/affiliates) |
| Cannondale | 8 / $33k | Rakuten, FlexOffers | 4% (8% op lijst) | 30 d | Laag | Cannondale zegt dealers te steunen | [FlexOffers](https://www.flexoffers.com/affiliate-programs/cannondale-bicycles-affiliate-program/) |
| Gotrax | 20 / $15k | Awin US gesloten, CA via Impact | basis 3% **(?)** | **(?)** | Onzeker | US-programma mogelijk dicht | [affi.io](https://affi.io/m/gotrax) |
| ENGWE (al actief) | 12 / $15k | eigen + Awin 65774 | 5-6% | 30 d | Actief **(?)** | Zie 2.3 (domeinen) | [ENGWE](https://engwe.com/pages/engwe-affiliate-program) |
| Eunorau (al actief) | 25 / $55k | GoAffPro (code), directories noemen Impact/Commission Factory | 5-8% (basis 5%) | **(?)** | Actief **(?)** | Grootste betaalde merk; check dashboard | [LinkClicky](https://linkclicky.com/affiliate-program/eunorau/) |
| DYU (al actief) | 2 / $1k | GoAffPro | 8% | **(?)** | Actief | | [FlexOffers](https://www.flexoffers.com/affiliate-programs/dyu-bikes-affiliate-program/) |
| SAMEBIKE (al actief) | 10 / $11k | GoAffPro | 3-4% | **(?)** | Actief | | [samebike.com](https://samebike.com/pages/referral-program) |
| VTUVIA, Walfisk, DUOTTS (al actief) | 14 / $24k | GoAffPro | basis 5% **(?)** | **(?)** | Actief | DUOTTS: 0 leverbaar | |
| Gazelle, Pedego, Yuba, Benno, Urban Arrow, Giant, Liv, Xtracycle, Jetson | 50 / $175k | geen programma gevonden | 0% | | n.v.t. | Gazelle en Cannondale werken via dealers; Urban Arrow alleen via resellers als Fly Rides (6%) | [Gazelle dealer](https://www.gazellebikes.com/en-us/become-a-dealer), [Fly Rides](https://flyridesusa.com/pages/fly-rides-affiliate-program) |

### 4.3 Promotiemethoden (e-mail, video)

- **E-mail:** De prijsalert- en shortlistmails zijn opt-in en linken naar de eigen site, niet direct naar de winkel. Dat is bij elk programma veilig. Directe affiliatelinks in mail: Trek (AU-voorwaarden) verbiedt e-mailcampagnes; Heybike verbiedt ongevraagde mail; AvantLink-merken beperken e-mail vaak per programma. **Advies:** in mails altijd naar de eigen fietspagina linken, en bij aanmelding "opt-in e-mailnieuwsbrief" als methode opgeven.
- **Video (YouTube/Shorts):** links in de beschrijving zijn bij de meeste programma's toegestaan, maar moeten als methode worden opgegeven. Link bij voorkeur naar de site met UTM (dan werkt de subID-keten, zie 6.2), niet rechtstreeks naar de winkel.
- **Kortingscodes:** alleen codes die het programma zelf geeft (Heybike houdt commissie in bij ongeautoriseerde codes).
- **Paid search op merknaam:** niet doen (Trek, Lectric via Cuelinks en de meeste anderen verbieden het).
- **Disclosure:** FTC-regels voor US-publiek; op de site en in video's vermelden dat links commissie kunnen opleveren. **(?)** niet gecontroleerd of de site dit nu overal toont.

---

## 5. Gemiddelde commissie per verkoop (voor het break-evenmodel)

Methode: per leverbare fiets prijs x basiscommissie (tabel 4.2), gemiddeld over de fietsen. Dat is hetzelfde als de gemiddelde catalogusprijs x de naar prijs gewogen commissie. Gemiddelde prijs leverbaar: $2.513, mediaan $1.899.

| Scenario | Betaalde fietsen | Betaalde waarde | Gewogen commissie | **Commissie per verkoop via betaalde link** | **Commissie per willekeurige verkoop (onbetaald = $0)** |
|---|---|---|---|---|---|
| Nu (7 directe merken) | 63 (16,5%) | 11,1% | 4,9% | **$82** | **$14** |
| Na eerste ronde (Awin + Impact + Mokwheel + Ride1Up) | 221 (58,0%) | 41,6% | 4,9% | **$88** | **$51** |
| Alles met een programma (ook AvantLink/Rakuten) | 331 (86,9%) | 81,7% | 4,5% | **$105** | **$92** |

Gebruik in het model:
- **Basiswaarde: $85 per verkoop via een betaalde link.** Range $60-110.
- Haal daar realistisch **10-15% af** voor retouren en geannuleerde orders (aanname, niet gemeten **(?)**), dus netto ca. **$75**.
- De verkoopmix ligt in de praktijk waarschijnlijk lager in prijs dan de catalogus (DTC-merken van $1.200-2.000 verkopen online het meest); dan zakt de commissie per verkoop richting $60-70.
- Zolang de funnel niet dicht is, vermenigvuldig je kliks x conversie x **$14** (niet $85), omdat 83% van de kliks naar onbetaalde merken gaat.

Commissie per verkoop per merk (gemiddelde prijs leverbaar x basis): Bakcou $285, Brompton $232, Tern $205, QuietKat $172, Cannondale $164, Trek $150, Addmotor $146, Mokwheel $139, Specialized $133, Velotric $132, Priority $124, Eunorau $110, Aventon $110, Super73 $105, Tenways $96, VTUVIA $88, Ride1Up $84, Walfisk $80, Rad $75, Velowave $74, Sixthreezero $72, Himiway $63, ENGWE $61, Fiido $61, DYU $54, Heybike $51, SAMEBIKE $40, Hiboy $39, Lectric $37, Jasion $28, Gotrax $23.

---

## 6. Actielijst

👤 = Dylan, 🤖 = Claude. Op volgorde van verwachte opbrengst (dekking x commissie x kans op goedkeuring).

### 6.1 Deze week: wat er al is controleren

1. 👤 **Log in bij de zeven directe programma's** (ENGWE, Eunorau, DUOTTS, SAMEBIKE, DYU, VTUVIA, Walfisk). Per dashboard: bestaat het account nog, staat er een PayPal-adres, zijn de 25 kliks zichtbaar, wat is de minimum payout. Noteer per merk de echte code; als Walfisk/DYU/VTUVIA elk een eigen code blijken te hebben, geef ze door.
2. 👤 **Check of je al een Awin-account hebt** (eventueel automatisch aangemaakt vanuit een oud ShareASale-account). Zoek in je mail op "ShareASale" en "Awin". Een bestaand account voorkomt de $1-fee en een dubbel account.
3. 🤖 Per ENGWE/SAMEBIKE/DYU-domein testen of de `?ref=`-code wordt overgenomen (cookie of affiliate-popup op `us.engwe.com` vs `www.engwe.com`), en de catalogus-URL's naar het domein van het programma zetten. (Data-wijziging in Supabase, na jouw akkoord.)

### 6.2 Aanmelden, in deze volgorde

| # | Programma | Waarom eerst | Dekt (leverbaar) |
|---|---|---|---|
| 1 | 👤 **Awin-publisheraccount** (één), dan bij **Addmotor, Mokwheel, Fiido, Sixthreezero, Himiway, Heybike, Velowave, Tenways** (+ ENGWE Awin als de GoAffPro-code niet werkt) | Eén account, laagste drempel, SEPA in EUR, 8 catalogusmerken | 100 fietsen, $195k |
| 2 | 👤 **Impact-partneraccount**, dan **Velotric**, Super73, Rad, Lectric, Hiboy, Jasion | Velotric 7%; samen 50 fietsen | 50 fietsen, $83k |
| 3 | 👤 **Ride1Up** direct (TUNE) | Automatisch, 5%; let op $500 minimum, W-8BEN in plaats van W-9 | 8 fietsen, $13k |
| 4 | 👤 **Priority** (eigen pagina, 5%) | Lage drempel, $124 per verkoop | 6 fietsen, $15k |
| 5 | 👤 **Aventon**: volg de aanmeldlink op aventon.com en noteer welk netwerk. Is het AvantLink, wacht dan (zie 7); FlexOffers is een alternatief **(?)** | 16 fietsen, $110 per verkoop | 16 fietsen, $44k |
| 6-8 | 👤 Later, met aantoonbaar eigen content en verkeer: **AvantLink** (Tern, Bakcou, QuietKat, Trek/Electra, Brompton?), **Rakuten** (Specialized, Cannondale) | Afwijzing bij AvantLink is per merk definitief, dus niet te vroeg | 68 fietsen, $310k |

Mokwheel: kies Awin (staat al in stap 1) of de directe GoAffPro/eigen pagina, niet beide.

**Wat je invult (alle programma's):**
- **Belasting:** W-8BEN als natuurlijk persoon/eenmanszaak (W-8BEN-E als je een bv/vof hebt). Land: Netherlands. Geen US TIN nodig; vul je Nederlandse BSN of RSIN in bij "foreign tax identifying number" **(?)** laat dit checken.
- **Betaling:** Awin: SEPA naar je NL-rekening in EUR, drempel €20. Impact/AvantLink: PayPal (zelfde e-mailadres overal) of wire naar een USD-rekening (bijv. Wise **(?)**). Direct/GoAffPro: PayPal.
- **Website:** `https://bestbikeforme.com`. Omschrijving (eerlijk, geen verkeerscijfers opblazen):
  > BestBikeForMe helps US riders pick an e-bike they can actually live with. Our Fit Check asks three questions (budget, use, rider) and ranks 380+ e-bikes from 40 brands on real-world fit: practical range, payload, battery certification, class and where to buy. We do not test bikes ourselves; we check specs against manuals and collect first-hand owner reports. We are a small, growing site.
- **Promotiemethoden:** content/review-site (vergelijkingen, gidsen), opt-in e-mailnieuwsbrief en prijsalerts, YouTube-video's met links in de beschrijving. **Niet:** paid search op merknaam, couponsites, ongevraagde mail, toolbars.
- **Verkeer:** eerlijk klein houden ("growing, under 1,000 monthly visitors"); PostHog geeft okt 786 en nov 341 bezoekers.
- **Per programma lezen vóór akkoord:** of e-mail met directe links mag, of eigen kortingscodes verboden zijn, en de cookieduur.

### 6.3 Codewijzigingen zodra ID's binnen zijn (🤖, na akkoord)

1. **Awin aanzetten:** `AFFILIATE_IDS.awinPublisherId` invullen in `harkuhh/lib/ebike-data.ts`. Let op: dat alleen is niet genoeg, want `awinLink()` wordt alleen gebruikt voor merken in `site_affiliate_map.json`. Dus daarna `py -m affiliate_tools sync` + `export-site` (met Awin-token in `affiliate_tools/.env`), of de entries met `advertiser_id` (Addmotor 95937, Mokwheel 119149, Fiido 85523, Himiway 128329, Heybike 59713, Velowave 99989, Tenways 27143, Sixthreezero **(?)**) in de map zetten. Alleen merken waar je goedgekeurd bent, anders gaan kliks via Awin zonder commissie.
2. **Impact aanzetten:** per goedgekeurd programma trackinglinks via de API (`POST /Programs/{id}/TrackingLinks`), geëxporteerd naar dezelfde map.
3. **Directe programma's:** nieuwe entries in `AFFILIATE_TAGS` voor Ride1Up, Priority enz. met de echte code; per merk een eigen code.
4. **SubID meesturen op klikmoment:** in `components/AffiliateLink.tsx` (of beter een `/go/[slug]`-redirect) per klik een ID maken, bijv. `fc1-<kanaal>-<slug>`, en meegeven als `clickref` (Awin), `subId1` (Impact), `ctc` (AvantLink). Kanaal komt uit de UTM van de sessie (`email`, `youtube`, `organic`). Hetzelfde ID in het PostHog-event zetten.
5. **`/go/`-redirect overwegen:** één route die de klik server-side in Supabase logt (werkt ook met adblockers), de subID toevoegt en doorstuurt; `Disallow: /go/` in robots. Voordeel: affiliate-links wisselen zonder rebuild.
6. **Eerlijk label in analytics:** `affiliateTagged: boolean` berekenen in `mapRowToEBike` (tagged = URL veranderd) en meesturen in `affiliate_link_clicked`; de kolom `affiliate_network` in Supabase rechtzetten naar de werkelijke status (of `pending_` ervoor).
7. **UTM's in mails:** in `lib/price-alerts.ts` alle links naar de site voorzien van `utm_source=email&utm_medium=email&utm_campaign=price_alert|shortlist`. Afspraak voor video: `utm_source=youtube&utm_medium=video&utm_content=<video-id>`.
8. **Dealerkliks meten:** `trackAffiliateClick` (of een apart `dealer_link_clicked`) op "Find a shop" en `StoreMap`.
9. **Transacties terughalen:** adapter in `affiliate_tools` die Awin- en Impact-transacties met `clickref`/`subId1` ophaalt, zodat een verkoop aan Fit Check / mail / video te koppelen is.

### 6.4 Niet doen

- Geen AvantLink- of Rakuten-aanvragen zolang er geen aantoonbaar verkeer en eigen content is (afwijzing is per merk definitief).
- Niet bij twee netwerken voor hetzelfde merk tegelijk linken.
- Geen merken voortrekken in de Fit Check omdat ze betalen; de site leeft van vertrouwen.

---

## 7. Open vragen (?)

- Werken de bestaande GoAffPro-codes op alle domeinen (ENGWE, SAMEBIKE, DYU)? Is `n2s1jiavyb` echt geldig voor drie winkels?
- Accepteert AvantLink US een publisher uit Nederland? (Niet officieel gevonden; navragen bij AvantLink-support.)
- Vraagt Awin bij US-adverteerders een W-8BEN? Wat is de Impact-drempel ($10 of $20)?
- Actuele commissie van Sixthreezero, Heybike, Himiway, Super73, Tern, Brompton: alleen zichtbaar na inloggen bij het netwerk.
- Is het Rad Power Bikes- en het Gotrax US-programma nog open?
- Nederlandse fiscale behandeling (IB/btw): navragen bij boekhouder.
