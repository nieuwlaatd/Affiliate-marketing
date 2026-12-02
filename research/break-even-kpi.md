# Break-even en KPI's: groeiplan dec 2026 t/m mrt 2027

Datum: 2026-12-01. Hoort bij `GROEIPLAN-2026-12.md`. Alle getallen zijn na te rekenen met
`node research/break-even-model.mjs` (vanuit de repo-root, geen dependencies). Wie een aanname
wil veranderen, past `SCEN` of `CONST` in dat script aan en draait opnieuw.

`research/affiliate-funnel-audit.md` bestond nog niet toen dit model werd gemaakt. De commissies
hieronder komen daarom uit eigen bronnen (§2). Zodra de audit er is: commissie en "aandeel kliks
met commissie" in het script vervangen door de audit-cijfers.

---

## 0. Conclusie in vijf regels

1. **De vaste kosten zijn klein ($21 per maand).** In het middenscenario dekt één verkoop per drie maanden ze al.
2. **Het owner-reportbudget ($1.030) vraagt ongeveer 16 à 17 verkopen**, dus zo'n 12.000 bezoekers per maand in jan t/m mrt. De site zit daar ver onder (vóór de Google-klap: 43 Google-kliks in ruim 6 maanden, `SEO-RECOVERY-ANALYSE.md`). Binnen de looptijd verdient het budget zich in het middenscenario dus **niet** terug; over 12 maanden wel bij ongeveer 3.500 bezoekers per maand.
3. **Dylans tijd is de grootste kostenpost:** 86 uur à €25 = ongeveer $2.380, twee derde van alle kosten. Met uren meegerekend is break-even in deze looptijd alleen in het optimistische scenario haalbaar.
4. **De e-maillijst is een bezit voor later, geen hefboom in deze looptijd:** 300 abonnees leveren in het middenscenario ongeveer $5,50 commissie per maand op.
5. **Stopregel in geld (§6):** ligt de goedgekeurde plus openstaande commissie over dec t/m mrt samen onder **$250**, of maart onder **$100**, dan is doorgaan met uren niet verantwoord.

---

## 1. Kosten

### 1a. Vaste kosten per maand

| Post | Bron in repo | Werkelijke prijs (bron) | Pessimistisch | Midden / Optimistisch |
|---|---|---|---|---|
| Vercel hosting | `IMPLEMENTATIEPLAN_US_EBIKE.md` (budgettabel: Pro $20/mnd); `@vercel/analytics` in `harkuhh/package.json` | Hobby is alleen voor niet-commercieel gebruik, een affiliatesite is commercieel; Pro = $20/mnd incl. $20 gebruikstegoed [1][2] | $20 | $20 |
| Supabase | `IMPLEMENTATIEPLAN_US_EBIKE.md`: "Free tier voldoet" | Free pauzeert een project na een week zonder activiteit (de dagelijkse prijsalert-cron houdt het actief); Pro $25/mnd [3][4] | $25 (Pro) | $0 |
| Domein | `IMPLEMENTATIEPLAN_US_EBIKE.md`: ~$12/jaar | aanname, niet gecontroleerd bij de registrar | $1 | $1 |
| Mail (Brevo) | `harkuhh/lib/brevo.ts`, plan noemt $0-25 | Free = 300 mails per dag, onbeperkt dagen; Starter vanaf $9/mnd zonder daglimiet [5] | $9 (Starter) | $0 |
| Analytics (PostHog) | `posthog-js` in `harkuhh/package.json` | 1 miljoen events per maand gratis [6] | $0 | $0 |
| **Totaal** | | | **$55/mnd** | **$21/mnd** |

Over de looptijd (4 maanden): **$84** (midden) tot **$220** (pessimistisch).
Niet meegerekend: de posten uit het oude implementatieplan voor TikTok (SIM, proxy, telefoon) en Canva Pro; het groeiplan gebruikt ze niet. Wordt Canva wel gebruikt voor video, tel dan $13/mnd op.

> To-do 👤: in de Vercel-, Supabase-, Brevo- en registrar-facturen kijken wat er écht betaald wordt en de tabel bijwerken. De repo noemt alleen budgetbedragen, geen facturen.

### 1b. Variabele kosten

| Post | Aanname | Bron |
|---|---|---|
| Owner report | $20 cadeaukaart per goedgekeurd report, plafond 50 = $1.000 (`GROEIPLAN-2026-12.md` §2) | groeiplan |
| Payoutfee Tremendous | Cadeaukaarten versturen is gratis, geen abonnement; funding per creditcard kost ongeveer 3% (vanuit NL is creditcard de waarschijnlijke route) | [7][8] |
| Kosten per report | $20 × 1,03 = **$20,60** | |
| Reportbudget | Midden/pessimistisch: 50 × $20,60 = **$1.030**. Optimistisch: 40 (het doel) × $20,60 = **$824** | |
| Mail per abonnee | $0 zolang een verzending onder 300 mails per dag blijft (Brevo Free). Boven ongeveer 300 abonnees Starter ($9/mnd), zit al in het pessimistische vaste-kostenscenario | [5] |

Stopregel 2027-01-15 uit het groeiplan (vergoeding naar $30): dan passen er nog 33 reports in het plafond van $1.000. Het budget blijft gelijk, het aantal reports daalt.

### 1c. Dylans tijd

| | Waarde |
|---|---|
| Looptijd | 2026-12-01 t/m 2027-03-31 = 121 dagen = 17,3 weken |
| Uren | 5 uur per week (plafond groeiplan) = **86,4 uur** |
| Uurtarief | €25 (aanname uit de opdracht) |
| Koers | 1 EUR = 1,10 USD (aanname, check de ECB-koers) |
| **Tijdwaarde** | 86,4 × €25 = €2.160 ≈ **$2.377** |
| Per maand (doorgaan na maart) | 21,7 uur × €25 × 1,10 ≈ **$596** |

---

## 2. Opbrengst per verkoop

### 2a. Prijsverdeling catalogus (`harkuhh/data/catalog-snapshot.json`, 427 fietsen)

| | Alle fietsen (427) | Met affiliatenetwerk (303) |
|---|---|---|
| p25 | $1.235 | $1.299 |
| **Mediaan** | **$1.799** | **$1.799** |
| p75 | $2.999 | $2.999 |
| p90 | $4.999 | $4.699 |
| Gemiddelde | $2.356 | $2.365 |
| 1/prijs-gewogen gemiddelde* | $1.524 | **$1.609** |

\* Het gewone gemiddelde telt elke fiets even zwaar, maar goedkope fietsen verkopen vaker. Het
1/prijs-gewogen (harmonisch) gemiddelde is een eenvoudige benadering van de verkoopmix: een fiets
van $1.000 telt twee keer zo zwaar als een van $2.000. Er is geen eigen verkoopdata om beter te wegen.

Prijsbanden: < $1.000: 78 · $1.000-1.500: 92 · $1.500-2.000: 89 · $2.000-3.000: 66 · $3.000-5.000: 70 · ≥ $5.000: 32.

**Aandeel met commissie.** 303 van 427 fietsen (71%) hebben een netwerk (AvantLink, Impact, Awin,
GoAffPro, Rakuten). De rest (Ride1Up, Mokwheel, Gotrax, Pedego, Gazelle, Cannondale, Giant, Liv,
Benno, Urban Arrow, Yuba, Jetson, deels ENGWE) linkt `direct` of zonder netwerk en levert geen
commissie op. Let op: in `harkuhh/lib/ebike-data.ts` staat `awinPublisherId` nog op
`YOUR_AWIN_PUBLISHER_ID`, waardoor Awin-links (59 fietsen: Himiway, Heybike, Velowave, Fiido,
Tenways, Sixthreezero) mogelijk ongetagd zijn. Dan is het werkelijke aandeel eerder 57%. De
affiliate-audit hoort dit te bevestigen.

### 2b. Commissiepercentages (bronnen)

| Merk / netwerk | Commissie | Cookie | Bron |
|---|---|---|---|
| Aventon (AvantLink) | 4% (officieel); FlexOffers noemt 3,2% | 30 dagen | [9][10] |
| Trek (AvantLink) | 4% op fietsen, 5% op accessoires (Australisch programma); aangepast voor retouren en annuleringen | 30 dagen | [11] |
| Velotric (Impact) | 7% plus maandbonus (officieel) | 30 dagen | [12] |
| Himiway (Awin) | 6% | 30 dagen | [13] |
| Rad Power Bikes CA | 0,48% tot 2,4% | 30 dagen | [14] |
| Lectric (Impact) | geen betrouwbare bron gevonden; schattingen 4-6% | | |

Bandbreedte voor het model: **3% (pess.) / 4,5% (midden) / 7% (opt.)**.

### 2c. Retouren en annuleringen

Geen e-bike-specifiek retourpercentage gevonden. Sporting goods ligt rond 11%, e-commerce gemiddeld
rond 20% [15][16]. Netwerken trekken retouren af van de commissie (Trek zegt dat letterlijk [11]).
Model: **20% / 12% / 8%**.

### 2d. Netto commissie per verkoop

| | Pessimistisch | Midden | Optimistisch |
|---|---|---|---|
| Orderwaarde (AOV) | $1.300 (p25) | $1.700 (tussen 1/prijs-gewogen $1.609 en mediaan $1.799) | $2.400 (gemiddelde) |
| Commissie | 3% | 4,5% | 7% |
| Retour/annulering | 20% | 12% | 8% |
| **Netto per verkoop** | **$31,20** | **$67,32** | **$154,56** |

Dit sluit aan bij de "$50 tot $200 per verkoop" in het groeiplan, met een lagere ondergrens.

---

## 3. Funnelconversies

### 3a. Wat al gemeten wordt (`harkuhh/lib/analytics.ts`, PostHog, alleen productie)

| Funnelstap | Event | Status |
|---|---|---|
| Bezoeker | (geen eigen event; PostHog `$pageview` of Vercel Analytics) | To-do: controleren dat pageviews binnenkomen |
| Fit Check gestart | `fitcheck_started` (`entry`) | ✅ |
| Vraag beantwoord | `fitcheck_answered` (`step`, `value`) | ✅ |
| Uitslag getoond | `fitcheck_results_shown` (`n_results`, `in_budget`) | ✅ |
| Uitslag verfijnd | `fitcheck_refined` | ✅ |
| Affiliateklik | `affiliate_link_clicked` (`brand`, `network`, `price`, `cta`, `source`) | ✅, `source` alleen gevuld bij `quiz_top_match`; niet per kanaal |
| Opt-in | `price_alerts_signup` (`source`: `saved` of `fitcheck`) | ✅ |
| Fiets bewaard | `bike_saved` | ✅ |
| Owner report | `owner_report_submitted` | ✅ (goedkeuring staat in Supabase `owner_reports.status`) |
| **Verkoop en commissie** | geen event, alleen in de netwerkdashboards | ❌ Maandelijks handmatig uit AvantLink, Impact, Awin, GoAffPro, Rakuten halen |
| **Kanaal (video, creator, mail)** | geen | ❌ UTM-tags op alle eigen links, en kanaal doorgeven als subID aan het netwerk (per netwerk checken welke parameter) |

### 3b. Site-funnel (benchmarks en aannames)

| Stap | Pess. | Midden | Opt. | Onderbouwing |
|---|---|---|---|---|
| Bezoeker → Fit Check gestart | 15% | 25% | 40% | Geen betrouwbare benchmark voor startpercentage gevonden [17]. **Aanname.** Verkeer uit video, mail en creators landt vaak direct op `/fit-check`, dus eerder hoger |
| Gestart → uitslag | 60% | 70% | 85% | Korte quiz (3-7 vragen) 65-85% voltooiing; mediaan ongeveer 69% [18][17] |
| Uitslag → affiliateklik | 10% | 20% | 30% | **Aanname.** Ter vergelijking: productquizzen in eigen webshops zetten ongeveer 5% van de quizzers om in een *bestelling* [19][17]; een klik is een veel lagere drempel |
| Overige bezoekers → affiliateklik | 2% | 4% | 6% | **Aanname** (Browse, fietsprofielen, blog) |
| **= Kliks per bezoeker** | **2,6%** | **6,5%** | **13,8%** | rekenresultaat |
| Aandeel kliks met commissie | 50% | 70% | 85% | §2a (71% van de catalogus; 57% als Awin niet getagd is) |
| Commissiebare klik → verkoop | 0,5% | 1% | 2% | High-ticket 0,17-1,7% [20]; affiliatelinks op sites 0,5-1% [21]; dure producten meestal onder 2% [22] |

Afgeleid:

| | Pessimistisch | Midden | Optimistisch |
|---|---|---|---|
| Opbrengst per klik (EPC, alle kliks) | $0,08 | $0,47 | $2,63 |
| **Opbrengst per 1.000 bezoekers (RPM)** | **$2,03** | **$30,63** | **$362,60** |
| Bezoekers per verkoop | 15.385 | 2.198 | 426 |

Let op: het pessimistische scenario stapelt elke tegenvaller tegelijk en is daarmee een
ondergrens, geen verwachting. Cookies zijn 30 dagen; e-bikekopers twijfelen vaak langer, dus een
deel van de verkopen valt buiten de cookie. Dat zit verwerkt in klik → verkoop.

### 3c. E-mailfunnel (apart)

| Stap | Pess. | Midden | Opt. | Bron |
|---|---|---|---|---|
| Opt-in per bezoeker | 1% | 2% | 3% | Popups gemiddeld 2,1% (Omnisend), mediaan 0,83% (Popupsmart); formulieren 3% als norm (Klaviyo) [23][24][25] |
| Mails per abonnee per maand | 1,5 | 1,5 | 2 | Owner Notes (1/mnd) plus prijsalerts. **Aanname** |
| Klik per mail | 1,5% | 2,6% | 4% | Mailchimp: e-commerce 1,74%, alle sectoren 2,62% [26] |
| Afmelding per mail | | < 0,9% | | WebFX gemiddeld 0,89% [27] |
| Commissiebare mailklik → verkoop | 0,5% | 1% | 2% | Warm verkeer, zelfde bandbreedte als 3b. **Aanname** |
| Aandeel met commissie | 50% | 70% | 85% | §2a |

| Afgeleid | Pessimistisch | Midden | Optimistisch |
|---|---|---|---|
| Verkopen per 1.000 abonnees per maand | 0,06 | 0,27 | 1,36 |
| Commissie per 1.000 abonnees per maand | $1,76 | $18,38 | $210,20 |
| Bij 300 abonnees (doel groeiplan) | $0,53/mnd | $5,51/mnd | $63,06/mnd |
| Abonnees om alleen de vaste kosten te dekken | 31.339 | 1.143 | 100 |
| Bezoekers nodig voor 300 opt-ins | 30.000 | 15.000 | 10.000 |

Ter vergelijking: algemene vuistregels noemen $0,50 tot $2 per abonnee per maand voor
affiliatenieuwsbrieven [28][29]. Die gelden voor lijsten die wekelijks mailen over goedkope
producten. Een maandmail over een aankoop die iemand één keer in jaren doet, zit daar ver onder;
dit model rekent daarom bottom-up.

### 3d. Video en creators

Geen betrouwbare benchmark gevonden voor kliks van Shorts/Reels/TikTok naar een externe site; die
liggen bij short-form video doorgaans laag omdat links niet klikbaar zijn in de video zelf.
**Aanname, te meten:** 1 tot 5 sitebezoeken per 1.000 views. Dan levert video in het
middenscenario $0,03 tot $0,15 per 1.000 views op. Video is in dit plan dus vooral een
vertrouwens- en bereikkanaal; geld moet uit verwijzingen (creators, pers bij de datapagina) en mail
komen. Meet dit met een UTM-link per video (§5).

---

## 4. Break-even

Kostenbases:
- **(a)** vaste kosten, per maand.
- **(b)** vaste kosten over 4 maanden + owner-reportbudget. Opbrengst realistisch pas vanaf januari, dus terugverdienen over **3 maanden** (jan t/m mrt).
- **(c)** (b) + Dylans 86 uur à €25 ($2.377), ook over 3 maanden.

### 4a. Benodigde volumes

| | Pessimistisch | Midden | Optimistisch |
|---|---|---|---|
| **(a) Vaste kosten** | $55/mnd | $21/mnd | $21/mnd |
| verkopen per maand | 1,8 | 0,3 | 0,1 |
| affiliatekliks per maand | 705 | 45 | 8 |
| bezoekers per maand | 27.120 | 686 | 58 |
| **(b) + reportbudget** | $1.250 | $1.114 | $908 |
| verkopen totaal | 40,1 | 16,5 | 5,9 |
| verkopen per maand (jan-mrt) | 13,4 | 5,5 | 2,0 |
| affiliatekliks per maand | 5.342 | 788 | 115 |
| bezoekers per maand | 205.457 | 12.123 | 835 |
| bezoekers per maand als terugverdienen over 12 maanden mag | 69.444 | 3.488 | 247 |
| **(c) + Dylans uren** | $3.627 | $3.491 | $3.285 |
| verkopen totaal | 116,2 | 51,9 | 21,3 |
| verkopen per maand (jan-mrt) | 38,7 | 17,3 | 7,1 |
| affiliatekliks per maand | 15.499 | 2.469 | 417 |
| bezoekers per maand | 596.119 | 37.988 | 3.020 |

Alleen via mail, ter vergelijking: om (b) in 3 maanden terug te verdienen zijn in het
middenscenario ongeveer **20.200 abonnees** nodig (optimistisch 1.440).

**Lezing.** (a) is triviaal. (b) is in het middenscenario een factor 10 of meer boven het huidige
verkeer: alleen haalbaar als de datapagina in februari een flinke verwijzing oplevert (pers,
creator, Reddit-thread). (c) is binnen vier maanden alleen in het optimistische scenario
realistisch. De uren zijn in dit plan dus een **investering met een optie op later**, niet iets dat
zich binnen de looptijd terugbetaalt. Dat is verdedigbaar zolang de stopregel (§6) hard is.

### 4b. Gevoeligheid (middenscenario, referentie 5.000 bezoekers per maand)

| Wijziging | Commissie/mnd | Verschil | Bezoekers/mnd nodig voor (b) |
|---|---|---|---|
| Basis | $153 | | 12.123 |
| **+50% verkeer** | $230 | **+50%** | 8.082 |
| **klik → verkoop +1 procentpunt (1% → 2%)** | $306 | **+100%** | 6.061 |
| klik → verkoop +1% relatief (1% → 1,01%) | $155 | +1% | 12.003 |
| Fit Check-start +10 pp (25% → 35%) | $177 | +15% | 10.507 |
| uitslag → klik +10 pp (20% → 30%) | $194 | +27% | 9.551 |
| aandeel kliks met commissie 70% → 90% | $197 | +29% | 9.429 |
| commissie 4,5% → 6% | $204 | +33% | 9.092 |
| orderwaarde +$500 | $198 | +29% | 9.368 |

**Lezing.** +1 procentpunt klik → verkoop is twee keer zo veel waard als +50% verkeer, maar die
conversie gebeurt in de checkout van het merk en is nauwelijks te sturen. Wat wél te sturen is
en weinig uren kost: **het aandeel kliks met commissie** (Awin-ID invullen, programma's van de
`direct`-merken aanvragen) en **uitslag → klik**. Die twee samen leveren ongeveer +65% op, meer
dan +50% verkeer, en kosten geen wervingsuren.

---

## 5. KPI-boom

### 5a. Noordster

**Netto affiliatecommissie per maand (USD), goedgekeurd plus openstaand, na retouren**, opgeteld
over alle netwerken.

```
commissie/mnd = bezoekers × kliks per bezoeker × aandeel met commissie × klik→verkoop × netto per verkoop
              + abonnees  × mails × klik per mail × aandeel met commissie × klik→verkoop × netto per verkoop
```

Commissies worden pas uitbetaald na de retourperiode en boven een drempel (AvantLink $25,
Impact $10 [30][31]). Meet daarom op *geboekte* commissie (pending + approved), niet op
ontvangen geld.

### 5b. KPI per funnelstap, met maanddoelen

De maanddoelen zijn het middenscenario dat break-even (b) precies haalt, oplopend 15% / 30% / 55%
over jan / feb / mrt (distributie komt pas op gang na de eerste reports en de datapagina).

| Stap | KPI | Meetbron | Baseline (to-do dec wk 1) | Jan | Feb | Mrt |
|---|---|---|---|---|---|---|
| Bezoekers | unieke bezoekers per maand | PostHog `$pageview` / Vercel Analytics | 👤 nov 2026 noteren | 5.455 | 10.911 | 20.003 |
| Fit Check gestart | starts; start/bezoeker (doel 25%) | `fitcheck_started` | 👤 | 1.364 | 2.728 | 5.001 |
| Uitslag | uitslagen; voltooiing (doel 70%) | `fitcheck_results_shown` | 👤 | 955 | 1.909 | 3.501 |
| Affiliateklik | alle kliks; klik/bezoeker (doel 6,5%); uitslag→klik (doel 20%) | `affiliate_link_clicked` | 👤 | 355 | 709 | 1.300 |
| Commissiebare klik | aandeel kliks met netwerk (doel ≥ 70%) | `affiliate_link_clicked.network` ≠ `direct` | 🤖 nu meetbaar in PostHog | 248 | 496 | 910 |
| Verkoop | verkopen; conversie (doel 1%) | netwerkdashboards | 👤 som nov 2026 | 2,5 | 5 | 9,1 |
| **Noordster** | **netto commissie** | netwerkdashboards | 👤 | **$167** | **$334** | **$613** |
| Cumulatief | | | | $167 | $501 | **$1.114 = (b)** |

Haalt jan minder dan de helft van zijn doel, dan is (b) in de looptijd niet meer haalbaar. Dat is
geen stopsignaal op zich (zie §6), wel een reden om uren te verschuiven naar de twee goedkope
hefbomen uit §4b.

### 5c. Leading indicators per spoor

Deze voorspellen de noordster weken eerder en sluiten aan op de doelen en stopregels in het groeiplan.

| Spoor | Indicator | Meetbron | Doel |
|---|---|---|---|
| **1. Owner reports** | Wervingsacties per werkdag | eigen telling (sheet per bron) | 15 |
| | Respons per bron: ingevuld / benaderd | sheet + `owner_report_submitted` | na 2 weken slechtste bron schrappen |
| | Goedgekeurde reports, cumulatief | Supabase `owner_reports` (`status = approved`) | 10 op 15 jan · 15 op 31 jan · 30 half feb · 40 op 28 feb |
| | Kosten per goedgekeurd report | Tremendous | ≤ $20,60 |
| | Goedkeuringsratio (approved / ingevuld) | Supabase | ≥ 70% (lager = nep-reports of drempel aankoopbewijs te hoog) |
| **2. E-mail** | Opt-ins per week | `price_alerts_signup` (`ok = true`) | ≈ 19 per week voor 300 op 31 mrt |
| | Opt-in per uitslag | `price_alerts_signup.source = fitcheck` / `fitcheck_results_shown` | baseline meten, doel ≥ 5% |
| | Klik per Owner Notes-mail | Brevo-statistiek | ≥ 2,6% |
| | Afmelding per mail | Brevo | < 0,9% |
| | Affiliatekliks uit mail | UTM `utm_source=email` op de landingspagina + `affiliate_link_clicked` | baseline vanaf eerste mail |
| **3a. Creators** | Benaderd / reactie / ja | eigen sheet | 20 benaderd in feb, 3 ja op 15 mrt |
| | Bezoekers via creatorlinks | `ref`/UTM per creator | baseline vanaf eerste plaatsing |
| **3b. Video** | Views per video | YouTube Studio, TikTok, Instagram | ≥ 1 video > 1.000 views na 8 video's (stopregel 28 feb) |
| | Sitebezoeken per 1.000 views | UTM per video | meten; < 1 betekent dat video geen verkeerskanaal is |
| **Alle sporen** | Aandeel kliks met commissie | `affiliate_link_clicked.network` | ≥ 70% (eenmalige fix, zie §4b) |

---

## 6. Stopregel in geld (beslismoment 2027-03-31)

Meetgetal: **netto commissie (pending + approved) uit alle netwerken**, dec 2026 t/m mrt 2027.

| Uitkomst op 2027-03-31 | Betekenis | Beslissing |
|---|---|---|
| **Cumulatief < $250 of maart < $100** | Minder dan een kwart van het reportbudget terug; maart ligt onder 1,5 verkoop (midden). Om $600/mnd te halen (vaste kosten plus 5 uur/week à €25) is dan meer dan een verzesvoudiging nodig | **Stoppen met uren.** Site parkeren (kost $21/mnd) of opheffen, zoals `SEO-RECOVERY-ANALYSE.md` |
| Maart $100 tot $600 | Vaste kosten ruim gedekt, uren niet | **Parkeren zonder uren**, of doorgaan met maximaal 2 uur/week alleen op het best presterende kanaal; nieuwe check 2027-06-30 met dezelfde maatlat |
| **Maart ≥ $600**, of cumulatief ≥ $1.114 (break-even b) | Vaste kosten plus Dylans uren worden per maand gedekt | **Doorgaan** |

Waarom $600: 21,7 uur per maand × €25 × 1,10 + $21 vaste kosten ≈ $617. Onder dat bedrag betaalt
Dylan per maand toe op zijn eigen tijd.

**Advies aan de hoofdsessie:** het doorgaancriterium in `GROEIPLAN-2026-12.md` §6 ("≥ 1
affiliateverkoop via eigen kanalen") is in geld te zwak: één verkoop is $31 tot $155. Vervang het
door de geldregel hierboven, en houd de reports en opt-ins als voorwaarde ernaast.

---

## 7. Aannames die het meest uitmaken (eerst verifiëren)

1. **Aandeel kliks met commissie** (Awin-ID, `direct`-merken): in te vullen met de affiliate-audit.
2. **Werkelijke commissie per netwerk**: de audit; nu 3 tot 7%.
3. **Huidig verkeer**: niemand weet het precies; week 1 noteren.
4. **Uitslag → klik** en **start per bezoeker**: geen benchmark, alleen eigen data na een maand.
5. **Klik → verkoop**: pas betrouwbaar na ongeveer 500 commissiebare kliks; daarvoor is elk getal ruis.

---

## Bronnen

Repo: `IMPLEMENTATIEPLAN_US_EBIKE.md` (budgettabel), `SEO-RECOVERY-ANALYSE.md` (43 kliks in 6 maanden),
`GROEIPLAN-2026-12.md`, `harkuhh/package.json`, `harkuhh/lib/analytics.ts`, `harkuhh/lib/brevo.ts`,
`harkuhh/lib/ebike-data.ts`, `harkuhh/data/catalog-snapshot.json`.

1. Vercel Hobby, alleen niet-commercieel: https://vercel.com/docs/plans/hobby
2. Vercel Pro $20/mnd: https://vercel.com/pricing
3. Supabase pauzeert Free-projecten na inactiviteit: https://supabase.com/kb/faqs/platform/free-project-pausing
4. Supabase Pro $25/mnd: https://supabase.com/pricing
5. Brevo Free 300 mails/dag, Starter vanaf $9: https://help.brevo.com/hc/en-us/articles/208589409
6. PostHog 1 miljoen events gratis: https://posthog.com/pricing
7. Tremendous gratis, fees per fundingmethode: https://www.tremendous.com/pricing
8. Tremendous 3% creditcardfee (reviews): https://www.getapp.com/customer-management-software/a/tremendous-rewards/
9. Aventon affiliateprogramma 4%, 30 dagen: https://www.aventon.com/pages/affiliate-program
10. Aventon op FlexOffers 3,2%: https://www.flexoffers.com/affiliate-programs/aventon-bikes-affiliate-program/
11. Trek affiliate 4% fietsen, correctie voor retouren: https://www.trekbikes.com/au/en_AU/affiliate/
12. Velotric 7%: https://www.velotricbike.com/pages/affiliate
13. Himiway 6% via Awin: https://ebikeoracle.com/affiliate-disclosure
14. Rad Power Bikes CA 0,48-2,4%: https://getlasso.co/affiliate/rad-power-bikes-ca/
15. Sporting goods ongeveer 11% retour: https://www.corso.com/post-purchase-resource-center/post-purchase-for-outdoor-and-sporting-goods-retailers
16. E-commerce retouren VS ongeveer 20%: https://www.statista.com/topics/10716/e-commerce-returns-in-the-united-states
17. RevenueHunt, staat van productquizzen: https://revenuehunt.com/state-of-product-recommendation-quizzes/
18. Outgrow, quiz-engagementbenchmarks: https://outgrow.co/blog/?p=62795
19. ConvertFlow productquiz-benchmark sept 2026: https://www.convertflow.com/benchmark-reports/product-quiz-funnel-benchmark-september-2026
20. Tapfiliate, high-ticket 0,17-1,7%: https://tapfiliate.com/blog/affiliate-program-metrics-bf/
21. OpenSend, affiliatelinks op sites 0,5-1%: https://www.opensend.com/post/affiliate-conversion-rate-statistics-ecommerce
22. Post Affiliate Pro, dure producten < 2%: https://www.postaffiliatepro.com/faq/what-is-good-conversion-rate/
23. Omnisend popupstatistieken (gem. 2,1%): https://omnisend.com/blog/email-popup-statistics/
24. Popupsmart benchmark (mediaan 0,83%): https://popupsmart.com/blog/popup-conversion-benchmark-report
25. Klaviyo signupformulieren (3%): https://www.klaviyo.com/blog/sign-up-form-best-practices
26. Mailchimp e-mailbenchmarks: https://mailchimp.com/resources/email-marketing-benchmarks/
27. WebFX e-mailbenchmarks (afmelding 0,89%): https://www.webfx.com/blog/marketing/email-marketing-benchmarks/
28. Earnify Hub, affiliate-nieuwsbrieven $0,50-2/abonnee/mnd: https://www.earnifyhub.com/blog/newsletter-affiliate-monetization
29. Sitesell, mediaan $0,30-0,80/abonnee/mnd: https://www.sitesell.com/blog/could-your-newsletter-realistically-earn-5000-per-month/
30. AvantLink uitbetaaldrempel $25: https://support.avantlink.com/hc/en-us/articles/204796409
31. Impact uitbetaaldrempel $10: https://help.impact.com/partner/what-would-you-like-to-learn-about/platform-features/finance/payments-withdrawals-and-balance/how-do-partners-get-paid

Kanttekening bij de bronnen: de meeste conversiebenchmarks komen van leveranciers met belang bij
hoge getallen, en gebruiken verschillende noemers. Daarom staan ze hier als bandbreedte, en
vervangen de eigen PostHog-cijfers ze zodra er een maand data is.
