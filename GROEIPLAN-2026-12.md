# Groeiplan december 2026 t/m maart 2027

Datum: 2026-12-01. Looptijd: 2026-12-01 t/m 2027-03-31 (de harde check uit `SEO-RECOVERY-ANALYSE.md`).
Legenda: 🤖 Claude kan het doen · 👤 Dylan moet het doen · 🤝 samen.

---

## 0. Waarom dit plan, en wat het niet is

Op 2026-11-30 is besloten: geen fietsen, dus spoor A (site parkeren, harde check op 2027-03-31). Dit plan is een **begrensde uitzondering** daarop. Het bouwt geen nieuwe interface (geen app, geen Chrome-extensie, geen templatepagina's). Het zet in op de drie dingen die zonder eigen fietsen kunnen en niet van Google afhangen:

1. **Owner reports**: eerstehands data van echte eigenaren. Dit is de enige content die de catalogus niet zelf kan maken.
2. **E-maillijst**: een eigen publiek. Een ranking huur je van Google, een lijst is van jezelf.
3. **Lead getters**: anderen die jouw doelgroep al hebben, plus video op basis van de owner-data.

**Budget:** maximaal 5 uur per week voor Dylan, vergoedingen voor owner reports volgens de ladder in §2 (verwacht ongeveer $240, plafond $1.000), verder alleen de vaste kosten (ongeveer $21 per maand, §9). Wordt een van deze grenzen geraakt zonder dat de doelen in §6 in zicht zijn, dan stopt dat spoor.

**Eerst de lekkende emmer.** Op 2026-12-01 levert maar 16,5% van de leverbare fietsen geld op bij een klik; bij geen enkel netwerk is een account actief (§1b). Meer bezoekers sturen heeft pas zin als de funnel dicht is. Daarom gaat Spoor 0 (§1b) vóór alles.

### Hormozi in één alinea

- **Leadprobleem, geen productprobleem.** De Fit Check werkt; er komen te weinig mensen op af. Alle tijd gaat naar bezoekers en vertrouwen, niet naar features.
- **Waardeformule:** (gewenste uitkomst × kans dat het lukt) ÷ (wachttijd × moeite). Wachttijd en moeite zijn al laag (3 vragen, direct een uitslag). Het zwakke punt is *de kans dat het lukt*: waarom zou iemand ons geloven? Owner reports zijn het bewijs dat dit oplost.
- **Core four:** warm bereik, koud bereik, content, betaalde ads. Hier: koud bereik (eigenaren werven), content (video met owner-data), en "lead getters" (creators die hun publiek doorsturen). Geen betaalde ads: de marge per verkoop (netto $30 tot $150, gemiddeld ongeveer $75, §9) is te klein om te testen zonder bewijs van conversie.
- **Rule of 100:** elke werkdag een vast aantal acties, zonder uitzondering. Volume verslaat geluk.
- **Verkoop voor je bouwt:** de widget wordt pas gebouwd als drie creators ja hebben gezegd.

---

## 1. Uitgangspositie (2026-12-01)

| Onderdeel | Status | Waar |
|---|---|---|
| Owner-reportformulier + API | Gebouwd, **niet gecommit, niet live** | `app/owner-report/`, `app/api/owner-reports/`, `components/owner-report/OwnerReportForm.tsx` |
| Tabel `owner_reports` | SQL klaar, **nog niet uitgevoerd** in Supabase | `harkuhh/supabase/owner_reports.sql` |
| Vergoeding voor reports | Nog niet besloten (`OWNER_REPORT_REWARD = null`) | `harkuhh/lib/owner-reports.ts` |
| Shortlist per mail onder Fit Check-uitslag | Gebouwd, niet gecommit | `components/fitcheck/ShortlistOptIn.tsx` |
| Prijsalerts (bevestiging, shortlist, prijsdaling) | Live, deels aangepast en niet gecommit | `lib/price-alerts.ts`, `app/api/price-alerts/` |
| Meetpunten | Events bestaan: affiliateklik, Fit Check, opgeslagen fiets, owner report, prijsalert-aanmelding | `lib/analytics.ts` |
| Video-template "Claimed vs. Checked" | Gebouwd (Remotion), alleen demo met verzonnen getallen | `video/` |

| Affiliatedekking | **63 van 381 leverbare fietsen (16,5%)** hebben een betaalde link, alleen via zeven directe `?ref=`-codes. Awin, Impact, AvantLink en Rakuten: nergens aangemeld | `research/affiliate-funnel-audit.md` §2 |
| Verkeer en kliks | Okt 786, nov 341 bezoekers; 25 affiliatekliks sinds juni 2026; verkopen naar schatting nul | PostHog |

Er staat dus al veel klaar. Week 1 gaat over live zetten en meten, niet over bouwen.

**Bijgewerkt 2026-12-02** (gecontroleerd, niet aangenomen):

- **De drie tabellen bestaan sinds 2026-12-02** (`price_alerts`, `owner_reports`, `affiliate_clicks`; ze ontbraken alle drie, dus prijsalerts gaven tot dan "not ready"). Getest op de live site: een klik via `/go/` wordt gelogd, een owner report en een prijsalert kunnen worden opgeslagen, de publieke sleutel kan er niet bij.
- **Er wordt nog geen enkele mail verstuurd.** In Vercel ontbreken `BREVO_API_KEY`, `BREVO_SENDER_EMAIL`, `CRON_SECRET` en `ADMIN_EMAIL` (gecontroleerd 2026-12-02). Zonder die vier: geen bevestigings- of shortlistmail, geen dagelijkse prijscheck (de cron geeft 401) en geen seintje bij een nieuw owner report. 👤 Toevoegen in Vercel en opnieuw deployen.
- **Echte betaalde dekking is 51 van 381 (13,4%)**, niet 16,5%: de codes van SAMEBIKE en DYU worden door hun VS-winkel niet herkend (`research/affiliate-funnel-audit.md` §2.4). Die staan nu op `pending` in `lib/ebike-data.ts`. Na het op niet-leverbaar zetten van 10 uitverkochte ENGWE-fietsen en de SAMEBIKE M20 (2026-12-02) is het **41 van 370 (11,1%)**. Sinds de eerste dagelijkse check is het **32 van 356 (9,0%)**; §9 rekent daar sinds 2026-12-08 mee.
- **Stap 2.3 gebouwd:** los vinkje (standaard uit) op het owner-reportformulier, kolommen `notify_results` en `notify_token` in `owner_reports.sql`, afmelden via de bestaande afmeldlink.
- **Stap 2.2 opzet gebouwd:** `lib/owner-notes.ts` (template) en `npm run owner-notes` (voorbeeld, `--test`, `--send`); tekst per editie in `data/owner-notes-issue.json`. Ontvangers zijn alleen mensen met het vinkje. De bevestigingsmail van prijsalerts belooft "Nothing else", dus die lijst krijgt geen Owner Notes zonder eigen vinkje (besluit 👤).

**Bijgewerkt 2026-12-08** (gemeten in Supabase):

- **De dagelijkse voorraad- en prijscheck draait** (`lib/catalog-sync.ts`, 13:00 UTC, `CRON_SECRET` staat in Vercel). Van 3 tot en met 8 december: 35 wijzigingen op vier dagen (1 fiets uit, 1 terug, 33 prijzen; onder andere Mokwheel en Velotric na het einde van hun actie). Leverbaar: 356 van 427. De snapshot is op 2026-12-08 ververst; dat gaat niet vanzelf.
- **Het klikregister telde alleen crawlers.** Alle 203 regels in `affiliate_clicks` (2 tot 8 december) kwamen zonder klik-ID van de browser, uit 45 landen (Singapore 64, China 32), op de oude fietspagina's: crawlers die de kale `/go/`-link volgen en `robots.txt` negeren. 149 daarvan gingen met onze ref-code naar de winkel. **Echte kliks via `/go/` in die zes dagen: 0.** Aangepast op 2026-12-08: een hit zonder klik-ID en zonder `Sec-Fetch-User` krijgt kanaal `crawler`, telt niet mee en gaat zonder code naar de winkel (`app/go/[slug]/route.ts`); de links hebben nu ook `nofollow`. De 203 oude regels staan op `crawler`. Reken de KPI "aandeel getagde kliks" dus altijd met `channel <> 'crawler'`.
- **Nog steeds 0 owner reports en 0 prijsalerts.** De mailvariabelen in Vercel (`BREVO_API_KEY`, `BREVO_SENDER_EMAIL`, `ADMIN_EMAIL`) zijn op 2026-12-08 niet opnieuw nagekeken (uitgelogd); op 2026-12-03 ontbraken ze nog. 👤

---

## 1b. Spoor 0: De funnel dichtmaken (prioriteit 0, dec wk 1-3)

Volledige audit met bronnen: `research/affiliate-funnel-audit.md`. Kern:

**Wat er lekt**

1. **83% van de kliks levert niets op.** Aventon, Tern, Specialized, Trek, Velotric, Lectric en alle andere merken krijgen een ongetagde link. De kolom `affiliate_network` in Supabase zegt `avantlink` of `impact`, maar er is geen account; dat valse label gaat ook mee naar PostHog.
2. **De zeven "betaalde" merken zijn onzeker.** Walfisk, DYU en VTUVIA delen één code; ENGWE, SAMEBIKE en DYU linken naar meerdere domeinen, waar de code mogelijk niet werkt. Nooit gecontroleerd of er ooit iets is uitbetaald.
3. **Een verkoop is niet terug te leiden.** Geen subID naar het netwerk, geen UTM's in mails, dealerkliks niet gemeten. Je ziet dus niet of geld uit de Fit Check, mail of video komt.

**Wat je moet doen** (👤 alleen jij: accounts, belasting en betaalgegevens; Claude maakt geen accounts aan)

| # | Actie | Wie | Effect |
|---|---|---|---|
| 0.1 | Inloggen bij de 7 directe programma's (ENGWE, Eunorau, DUOTTS, SAMEBIKE, DYU, VTUVIA, Walfisk): bestaat het account, staat PayPal erin, zie je kliks, wat is de minimum payout? Echte code per merk noteren | 👤 | Weten of de 16,5% echt betaalt |
| 0.2 | In je mail zoeken op "ShareASale" en "Awin": ShareASale is op 2025-10-06 gesloten en accounts zijn naar Awin verhuisd. Misschien heb je al een Awin-account | 👤 | Geen dubbel account |
| 0.3 | **Awin-publisheraccount**, dan aanvragen bij Addmotor, Mokwheel, Fiido, Sixthreezero, Himiway, Heybike, Velowave, Tenways. SEPA in euro, drempel €20 | 👤 | +100 fietsen |
| 0.4 | **Impact-account**, dan Velotric (7%), Super73, Rad, Lectric, Hiboy, Jasion | 👤 | +50 fietsen |
| 0.5 | **Ride1Up** direct (5%, let op: minimum payout $500), **Priority** (5%), **Aventon** via de link op aventon.com | 👤 | +30 fietsen |
| 0.6 | Belasting: **W-8BEN** (niet de W-9 die Ride1Up noemt), land Netherlands. Eén PayPal-adres overal. Boekhouder vragen naar IB/btw | 👤 | Geen 30% inhouding |
| 0.7 | Zodra ID's binnen zijn: Awin-ID en merken in `site_affiliate_map.json`, Impact-trackinglinks, nieuwe `AFFILIATE_TAGS` | 🤖 | Links betalen echt |
| 0.8 | `/go/[slug]`-redirect: logt elke klik server-side, plakt een subID (`clickref` Awin, `subId1` Impact) met kanaal erin, en een eerlijk `affiliateTagged`-veld in PostHog | 🤖 | Verkoop terug te leiden naar kanaal |
| 0.9 | UTM's in alle mails (`utm_source=email`) en per video; dealerkliks meten | 🤖 | Kanaal zichtbaar |
| | **0.8 en 0.9 gebouwd op 2026-12-01** (niet gecommit): `app/go/[slug]/route.ts`, `lib/channel.ts` (UTM-afspraak voor video en creators staat bovenin), `components/DealerLink.tsx`, mail-UTM's in `lib/price-alerts.ts`. 👤 Nog doen: `harkuhh/supabase/affiliate_clicks.sql` uitvoeren in Supabase; tot dan werkt de redirect, maar wordt er niets gelogd | | |
| later | AvantLink (Tern, Bakcou, Trek) en Rakuten (Specialized, Cannondale) pas aanvragen met aantoonbaar verkeer en de datapagina: een afwijzing is daar per merk definitief | 👤 | +68 fietsen |

Na 0.3, 0.4 en Ride1Up gaat de dekking van **9,0% (gemeten 2026-12-08; op 2026-12-01 nog geschat op 16,5%) naar ongeveer 58%** van de fietsen (met Aventon en Priority erbij ongeveer 64%). Dat is de goedkoopste groei in dit hele plan: een paar uur aanmelden levert per bezoeker ruim 6 keer zoveel op.

**Bij de aanmelding eerlijk zijn:** "small, growing site, under 1,000 monthly visitors", promotie via content, opt-in mail en YouTube; geen paid search op merknaam, geen couponsites. In mails altijd naar de eigen fietspagina linken, niet direct naar de winkel (Trek en Heybike beperken mail). De omschrijving staat klaar in de audit, §6.2.

---

## 2. Spoor 1: Owner reports (prioriteit 1)

**Doel:** 40 goedgekeurde reports (met aankoopbewijs) op 2027-02-28, verspreid over minstens 10 modellen.

### Het aanbod aan eigenaren

Hormozi: maak het aanbod zo goed dat nee zeggen dom voelt.

- **Uitkomst voor hen:** andere kopers behoeden voor hun fout, en hun naam bij een eerlijk verslag.
- **Kans:** we publiceren ook negatieve ervaringen, letterlijk zo gezegd op de pagina.
- **Wachttijd en moeite:** 3 minuten, één formulier, geen account.
- **Vergoeding:** volgens de ladder hieronder (eerst niets, dan loting, dan $10, pas als laatste $20), altijd na goedkeuring en **los van wat ze schrijven** (FTC-regel 2024 tegen gekochte reviews). Bij publicatie staat erbij dat de vergoeding niet van de mening afhing.
- **Plafond:** maximaal $1.000 in totaal. Uitbetaling via een payoutdienst die vanuit NL Amerikaanse cadeaukaarten kan sturen (bijvoorbeeld Tremendous); kosten vooraf checken. 👤

### Bestaande reviews van Reddit of Trustpilot overnemen? (besluit 2026-12-01: nee, wel citeren met toestemming)

Kopiëren is gratis, maar werkt op drie punten tegen ons:

| Risico | Waarom | Bron |
|---|---|---|
| **Google** | De suppressie komt juist door inhoud die niet van ons is. Overgenomen Reddit-tekst staat al op Reddit, dat zelf hoger rankt. Het is precies het patroon van de spamupdate van augustus. De datapagina is alleen sterk als de data van ons is | `SEO-RECOVERY-ANALYSE.md` |
| **Auteursrecht en voorwaarden** | De schrijver blijft eigenaar van de tekst; Reddit krijgt een licentie, wij niet. Reddit eist sinds 2024 een contract voor commercieel gebruik van zijn content. Trustpilot noemt reviews tonen zonder toestemming expliciet "misuse" en verkoopt dat als betaalde licentie | Reddit User Agreement, Public Content Policy; Trustpilot "Action we take" |
| **FTC** | Alleen de positieve reviews kiezen geeft een vertekend beeld (Endorsement Guides). Overgenomen reviews zijn bovendien niet geverifieerd: we weten niet of de schrijver de fiets echt heeft | FTC Endorsement Guides, Consumer Reviews Rule (2024) |

**Wat wel kan, voor weinig of geen geld:**

1. **Toestemming vragen in plaats van kopiëren.** Iemand die op Reddit een rijverslag postte, krijgt een persoonlijk bericht: "mogen we dit citeren met je gebruikersnaam en een link?" Kost niets, en is meteen werving voor een volledig report (zelfde bericht, zelfde actie in de Rule of 100).
2. **Eigen analyse van openbare posts.** Zelf 100 tot 200 openbare draden lezen en samenvatten in eigen woorden ("in 34 draden over model X meldden eigenaren gemiddeld zoveel mijl"), met links naar de bron en hooguit een korte quote. Dat is eigen werk, staat apart van de geverifieerde owner reports en wordt nooit als geverifieerd gepresenteerd.
3. **Vergoeding goedkoper maken** (zie hieronder).

### Vergoeding: goedkoper dan $20

$20 per report is $800 voor 40 reports. Bij gemiddeld $75 netto commissie per verkoop (§9) moeten daar ongeveer 11 extra verkopen tegenover staan, oftewel bijna 30.000 extra bezoekers met een dichte funnel. Dat hoeft niet vast te liggen. Volgorde van testen:

| Fase | Vergoeding | Kosten bij 40 reports | Overstappen als |
|---|---|---|---|
| Dec wk 1-2 | **Geen geld**: naam bij het report, de datapagina als eerste ontvangen | $0 | < 5 ingevuld na 150 acties |
| Daarna | **Loting**: per 25 goedgekeurde reports één cadeaukaart van $150 ("geen aankoop nodig", los van de inhoud) | ongeveer $240 | < 10 goedgekeurd op 2027-01-15 |
| Laatste stap | Vast **$10**, pas daarna $20 | $400 tot $800 | Stopregel §6 |

Bij een loting: Amerikaanse sweepstakes-regels gelden (officiële voorwaarden, geen aankoopplicht, prijs onder de registratiegrens van New York en Florida van $5.000). 👤 voorwaarden laten checken voor de start; 🤖 kan een conceptversie schrijven.

### Werving (koud bereik, de Rule of 100 op kleine schaal)

Elke werkdag **15 acties**, verdeeld over:

| Bron | Hoe | Let op |
|---|---|---|
| Facebook-groepen per merk (eigenarengroepen van Aventon, Rad, Lectric, Ride1Up, Heybike, enz.) | Moderator eerst om toestemming vragen, dan één post per groep | Zonder toestemming = ban. Geen affiliatelinks in de post |
| Reddit (r/ebikes en merk-subreddits) | Mensen die zelf een rijverslag postten persoonlijk vragen; geen massapost | Regels over zelfpromotie per subreddit lezen |
| Reacties onder YouTube-reviews | Eigenaren die in de reacties over hun bereik vertellen persoonlijk benaderen waar dat kan | Niet spammen; kwaliteit boven aantal |
| Bestaande mailinglijst | Een mail aan iedereen met prijsalerts: "heb je inmiddels gekocht?" | Alleen aan mensen die opt-in gaven |

Houd per bron bij: benaderd, ingevuld, goedgekeurd. Na 2 weken stoppen met de slechtste bron en verdubbelen op de beste.

### Controle en publicatie

- Elk report komt binnen als `pending`. Aankoopbewijs per mail opvragen, dan pas `approved` (staat al zo in de SQL). 👤 ongeveer 5 minuten per report.
- **Publicatie in februari als één datapagina**, niet per fiets: "Real-world range: what X owners actually get" (claim van het merk naast wat eigenaren melden, per gewicht, terrein en ondersteuningsstand). Dit is origineel meetwerk met een benoemde auteur: precies het type pagina dat `CLAUDE.md` vraagt. 🤖 bouwen zodra er 30 of meer goedgekeurde reports zijn.
- Fietspagina's blijven `noindex`; owner-quotes mogen daar wel getoond worden als extra vertrouwen bij de koopknop.
- De datapagina is ook het pr-stuk: stuur hem naar journalisten en creators die over e-bikebereik schrijven (zie spoor 3).

---

## 3. Spoor 2: E-maillijst

**Doel:** 300 opt-ins op 2027-03-31 (baseline meten in week 1).

Wat er al is: shortlist per mail na de Fit Check, prijsalerts voor opgeslagen fietsen, mails bij prijsdalingen. Wat ontbreekt, is een reden om ingeschreven te blijven als er geen prijsdaling is.

| Stap | Wat | Wie |
|---|---|---|
| 2.1 | Shortlist-opt-in en prijsalert-aanpassingen live zetten (week 1) | 🤖 commit, 👤 deploy-check |
| 2.2 | **Maandelijkse "Owner Notes"-mail** vanaf januari: 3 opvallende owner reports, de grootste prijsdalingen in de catalogus, één tip. Kort, één knop naar de Fit Check | 🤖 opzet en template, 👤 versturen |
| 2.3 | Opt-in ook bij het owner-reportformulier ("stuur me de uitkomst als de datapagina af is"), los vinkje, standaard uit | 🤖 |
| 2.4 | Lead magnet: "Range reality check", één pagina met de vuistregels uit de owner-data. Pas in maart, als de data er is | 🤖 |

**Regel:** een e-mailadres dat alleen voor verificatie van een owner report is gegeven, krijgt nooit marketingmail. Alleen bij het aparte vinkje.

---

## 4. Spoor 3: Lead getters en video

### 4a. Creators en sites met een publiek (eerst verkopen, dan bouwen)

- **Aanbod aan creators:** gratis de owner-data voor hun video of artikel (grafieken, cijfers per model), in ruil voor een bronvermelding met link. Geen geld, wel iets wat zij niet zelf hebben.
- **Embeddable Fit Check-widget** alleen bouwen als **3 creators of sites** zeggen dat ze hem zouden plaatsen. Eerst checken of de affiliatevoorwaarden per netwerk (AvantLink, ShareASale, Impact) verkeer via embeds op andermans site toestaan. 👤 navragen, 🤖 bouwen (iframe-route met `ref`-parameter en tracking).
- Doel: 20 creators benaderd in februari, 3 ja's in maart.

### 4b. Video (content)

- Format: "Claimed vs. Checked" uit `video/`, 1080x1920, één render voor YouTube Shorts, TikTok en Instagram Reels.
- **Pas starten als er echte owner-data is** (januari, na de eerste 10 goedgekeurde reports). Een video zonder echte bevinding is precies het massaproductiepatroon dat we willen vermijden.
- Ritme: 2 video's per week vanaf half januari, elk met een eigen bevinding. 👤 voice-over (ongeveer 20 min per video), 🤖 data en script.
- Disclosure over affiliatelinks in de beschrijving en de voice-over (staat al in `video/README.md`).

---

## 5. Tijdlijn

| Week | Spoor 0: Funnel | Spoor 1: Owner reports | Spoor 2: E-mail | Spoor 3: Lead getters en video |
|---|---|---|---|---|
| **Dec wk 1** | 0.1 en 0.2 👤 (bestaande accounts checken), Awin- en Impact-account aanvragen 👤, W-8BEN 👤 | SQL uitvoeren 👤, start zonder vergoeding (ladder §2), formulier live 🤖 | Opt-in en prijsalerts live 🤖. Baseline noteren: bezoekers per week, opt-ins, affiliatekliks 👤 | - |
| **Dec wk 2-3** | Per merk aanvragen (0.3 t/m 0.5) 👤; `/go/`-redirect, subID's en UTM's bouwen 🤖 | Werving: 15 acties per werkdag. Moderators van 10 Facebook-groepen aanschrijven | - | - |
| **Dec wk 4** | Goedgekeurde ID's in de code 🤖. Check: aandeel getagde kliks ≥ 50%? | Werving doorzetten; < 5 ingevuld na 150 acties? Dan loting | - | - |
| **Jan wk 1-2** | Eerste maandcijfers uit de netwerkdashboards in de KPI-sheet 👤 | Werving doorzetten, bronnen evalueren en slechtste schrappen | Eerste "Owner Notes"-mail (ook als die klein is) | Eerste 2 video's zodra 10 reports goedgekeurd zijn |
| **Jan wk 3-4** | - | Tussenstand: ≥ 15 goedgekeurd? Zo niet, zie §6 | - | 2 video's per week |
| **Feb wk 1-2** | - | Datapagina bouwen bij ≥ 30 reports 🤖 | Opt-in bij datapagina | 20 creators benaderen met de data |
| **Feb wk 3-4** | Met de datapagina AvantLink en Rakuten aanvragen 👤 | Datapagina live, naar journalisten en creators sturen | Tweede mail met de datapagina | Widget alleen als 3 ja's |
| **Mrt** | - | Werving alleen nog voor modellen met < 3 reports | Lead magnet "Range reality check" | Video's doorzetten, widget testen |
| **2027-03-31** | **Beslismoment, zie §6** | | | |

---

## 6. Meten en stopregels

### Tussentijdse stopregels per spoor

| Datum | Spoor | Als dit niet gehaald is | Dan |
|---|---|---|---|
| 2026-12-31 | Funnel (Spoor 0) | < 50% van de kliks getagd | Eerst dit afmaken; geen nieuwe wervingsuren tot het lukt |
| 2027-01-15 | Owner reports | < 10 goedgekeurd na ≥ 300 acties | Volgende trede van de ladder (§2: loting → $10 → $20) óf stoppen met werving (Dylans keuze) |
| 2027-01-31 | Owner reports | < 15 goedgekeurd | Geen datapagina, spoor stoppen |
| 2027-02-28 | Video | Geen enkele video > 1.000 views na 8 video's | Video stoppen |
| 2027-03-15 | Lead getters | < 3 creators die ja zeggen | Geen widget bouwen |

### Beslismoment 2027-03-31

De maatstaf is **geld**: netto commissie (pending plus approved, na retouren) uit alle netwerken, dec 2026 t/m mrt 2027. Eén verkoop is $30 tot $150 waard, dus "minstens één verkoop" is te zwak als doorgaancriterium.

| Uitkomst op 2027-03-31 | Betekenis | Beslissing |
|---|---|---|
| **Maart ≥ $600**, of cumulatief ≥ $1.100 | Vaste kosten plus 5 uur per week à €25 worden per maand gedekt | **Doorgaan**. Volgende stap: AvantLink/Rakuten, meer reports, vaste mail, eventueel de dealerkant (leads aan winkels) onderzoeken |
| Maart $100 tot $600 | Vaste kosten ruim gedekt, je uren niet | **Parkeren zonder uren**, of maximaal 2 uur per week op het beste kanaal; nieuwe check 2027-06-30 met dezelfde maatlat |
| **Cumulatief < $250 of maart < $100** | Je betaalt toe op je eigen tijd, en $600 per maand vraagt meer dan een verzesvoudiging | **Stoppen met uren**, zoals in `SEO-RECOVERY-ANALYSE.md`: site laten draaien ($21 per maand) of opheffen. Heb je ≥ 40 reports, dan de owner-data eenmalig aan een grotere site geven of verkopen in ruil voor een link |

De reports en opt-ins blijven als voorwaarde naast het geld staan: zonder eigen data en eigen lijst is er na maart niets om op door te bouwen.

Waarom $600: 21,7 uur per maand × €25 × 1,10 + $21 vaste kosten ≈ $617. Daaronder betaal je per maand toe op je eigen tijd.

Google-cijfers tellen hier niet mee als doel, alleen als bonus. Komt Google terug na een core update, dan profiteert de datapagina daar het meest van.

---

## 7. Wat we bewust niet doen

- Geen native app, PWA, Chrome-extensie of bot (onderbouwing: het gesprek van 2026-12-01; kort: te weinig bezoekers, te lage aankoopfrequentie, affiliateregels).
- Geen templatepagina's, geen nieuwe `/vs/*` of `/best-ebikes/*`, de geplande taken blijven uit (`CLAUDE.md`).
- Geen betaalde ads tot er bewijs van conversie is.
- Nooit "we hebben getest" zeggen. Owner-data heet owner-data.

## 8. Risico's

| Risico | Maatregel |
|---|---|
| Nep-reports voor de cadeaukaart | Aankoopbewijs verplicht vóór uitbetaling; één vergoeding per persoon en per fiets |
| FTC: gekochte reviews | Vergoeding hangt nooit af van de inhoud; dat staat op de formulierpagina en bij publicatie |
| Ban in Facebook-groepen of op Reddit | Eerst moderator vragen, persoonlijke berichten in plaats van massaposts, geen affiliatelinks in werving |
| Affiliatenetwerken verbieden verkeer via embeds | Voorwaarden navragen vóór de widget; anders widget zonder affiliatelinks, alleen met een link naar de site |
| Tijd loopt uit | Hard plafond 5 uur per week; wat niet past, schuift of vervalt |
| Netwerken wijzen af (weinig verkeer) | Eerst Awin en directe programma's (hoge toelatingskans); AvantLink en Rakuten pas met de datapagina |
| Uitbetaling blijft hangen onder een drempel | Drempels laag zetten (Awin €20); Ride1Up heeft $500, daar niet op rekenen |
| Belasting | W-8BEN voor US-programma's; inkomsten in NL opgeven (boekhouder) |

---

## 9. Rekensom: wanneer hou je er meer aan over dan je erin stopt?

Volledig model met bronnen en drie scenario's: `research/break-even-kpi.md`; narekenen met `node research/break-even-model.mjs`. Hieronder het middenscenario, bijgewerkt met de cijfers uit de affiliate-audit.

### Aannames (middenscenario)

| | Waarde | Bron |
|---|---|---|
| Affiliatekliks per bezoeker | 6,5% (via Fit Check en Browse samen) | aanname, benchmarks in het model |
| Kliks die geld kunnen opleveren | **nu 9,0%** (32 van 356 leverbare fietsen, 2026-12-08; eerder geschat op 16,5%), na Spoor 0 **58%** | audit §2.3, §2.4 en §5 |
| Commissiebare klik → verkoop | 1% (dure producten: 0,5% tot 2%) | benchmarks |
| Netto commissie per verkoop | $75 ($85 gewogen gemiddelde, min ongeveer 12% retouren) | audit §5 |
| Vaste kosten | $21 per maand (Vercel Pro $20, domein $1; Supabase, Brevo en PostHog gratis) | model §1a; 👤 facturen checken |
| Je tijd | 5 uur per week à €25 = ongeveer $600 per maand | model §1c |

**Opbrengst per 1.000 bezoekers: nu $4,40, na Spoor 0 $28.** Eén verkoop vraagt nu ongeveer 17.100 bezoekers, na Spoor 0 ongeveer 2.650.

### Hoeveel bezoekers per maand heb je nodig?

Terugverdienen over januari t/m maart (in december komt er nog niets binnen).

| Wat moet terugkomen | Kosten | Bezoekers/mnd **nu** (9,0%) | Bezoekers/mnd **na Spoor 0** (58%) |
|---|---|---|---|
| (a) Alleen vaste kosten | $21/mnd | 4.800 | **750** |
| (b1) + owner reports via de ladder (~$250) | $330 | 25.100 | **3.900** |
| (b2) + owner reports à $20 vast (40 stuks) | $910 | 69.100 | **10.700** |
| (c) + je eigen uren | $2.710 | 205.900 | **31.900** |

Ter vergelijking: oktober 786 en november 341 bezoekers.

**Wat dit zegt:**

1. **Spoor 0 is de grootste hefboom.** Het maakt elke bezoeker ruim 6 keer zoveel waard, kost een paar uur en geen geld. Zonder Spoor 0 dekt zelfs 4.800 bezoekers per maand alleen de hosting.
2. **Je reviewvergoeding bepaalt of het plan zich in vier maanden kan terugbetalen.** Met de ladder heb je ongeveer 3.900 bezoekers per maand nodig, met vast $20 ongeveer 10.700. Daarom de ladder.
3. **Je uren verdienen zich in deze looptijd niet terug** (behalve in het optimistische scenario: ongeveer 3.700 bezoekers per maand). Zie ze als een investering met een harde stopdatum (§6), niet als iets wat in maart al rendeert.
4. **Klik → verkoop is de gevoeligste knop** (+1 procentpunt = 2× omzet), maar die gebeurt in de checkout van het merk. Wat jij wel stuurt: het aandeel betaalde kliks (Spoor 0) en uitslag → klik (Fit Check-uitslag). Die twee samen leveren meer op dan 50% extra verkeer.
5. **De e-maillijst levert in deze looptijd bijna niets op** (300 abonnees ≈ $6 per maand). Het is een bezit voor later, niet de motor van break-even.

### KPI's

**Noordster:** netto affiliatecommissie per maand (pending plus approved, na retouren), opgeteld over alle netwerken. Eén keer per maand 👤 uit de dashboards halen, tot de transactiekoppeling (0.8) dat automatisch doet.

**Funnel-KPI's** (meet ze vanaf de eerste week; ratio's zijn de stuurknoppen, volumes het gevolg):

| Stap | KPI | Meetbron | Doel |
|---|---|---|---|
| Betaalde dekking | aandeel kliks met een echte affiliatetag | `affiliate_link_clicked.affiliateTagged` in PostHog, of `affiliate_clicks` met `channel <> 'crawler'` | ≥ 50% eind dec, ≥ 58% eind jan, ≥ 70% eind mrt |
| Bezoekers | unieke bezoekers per maand | PostHog | zie maandtabel |
| Fit Check gestart | starts ÷ bezoekers | `fitcheck_started` | ≥ 25% |
| Uitslag | uitslagen ÷ starts | `fitcheck_results_shown` | ≥ 70% |
| Klik uit uitslag | kliks ÷ uitslagen | `affiliate_link_clicked` (`source` = fitcheck) | ≥ 20% |
| Kliks per bezoeker | alle affiliatekliks ÷ bezoekers | `affiliate_link_clicked` | ≥ 6,5% |
| Klik → verkoop | verkopen ÷ betaalde kliks | netwerkdashboards met subID | ≈ 1% (pas zinvol na ongeveer 500 betaalde kliks) |
| Opt-in | aanmeldingen ÷ bezoekers | `price_alerts_signup` | ≥ 2% |

**Maanddoelen** (break-even b1: vaste kosten plus reportladder terug op 2027-03-31):

| | Jan | Feb | Mrt | Totaal |
|---|---|---|---|---|
| Bezoekers | 1.750 | 3.500 | 6.400 | |
| Affiliatekliks | 115 | 230 | 415 | |
| Betaalde kliks (58%) | 65 | 130 | 240 | |
| Verkopen | 0,7 | 1,3 | 2,4 | 4,4 |
| **Netto commissie** | **$50** | **$100** | **$180** | **$330** |

Dat is vijf keer het verkeer van november in januari, en bijna twintig keer in maart. Dat komt alleen van verwijzingen: de datapagina naar pers en creators (februari), Reddit en de video's. Haalt januari minder dan de helft, dan gaan uren eerst naar de hefbomen uit punt 4 hierboven, niet naar meer werving.

**Leading indicators per spoor** (voorspellen de noordster weken eerder): staan in `research/break-even-kpi.md` §5c. Kort: 15 wervingsacties per werkdag, goedgekeurde reports (10 op 15 jan, 40 op 28 feb), opt-ins (≈ 19 per week), sitebezoeken per 1.000 videoviews (meten), creators benaderd/ja (20/3).
