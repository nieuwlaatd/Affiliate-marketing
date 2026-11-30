# Is bestbikeforme.com nog te redden? SEO-herstelanalyse

Datum: 2026-11-30. Scope: Google-verkeer van bestbikeforme.com sinds de val van 2026-08-18.

---

## 1. Conclusie

**Technisch is de site te redden. Als bedrijf in de huidige vorm is herstel de investering niet waard.**

1. **Oorzaak.** Het verkeer viel weg op de eerste dag van de **August 2026 spam update** (gestart 18 augustus, klaar 21 augustus, bevestigd op Google's eigen Search Status Dashboard). Dit is dus geen core update en geen "shadowban". Google's automatische spamdetectie (SpamBrain) heeft de site waarschijnlijk geclassificeerd onder *scaled content abuse* en/of *thin affiliation*. Die classificatie geldt voor de hele site.
2. **Het probleem bestaat nog.** Het noindexen van `/vs/*` en `/best-ebikes/*` was de juiste eerste stap. Maar 109 van de 146 URL's in de sitemap zijn nog steeds templated bike-pagina's: specs van de fabrikant, afbeeldingen van de fabrikant, een automatisch gegenereerde FAQ, "Review" in de titel terwijl er geen review is, en een sterrenrating die de site zichzelf geeft. Daarnaast zegt de site op /about letterlijk dat hij "built and maintained entirely by artificial intelligence" is, terwijl een pagina "How we test" heet zonder dat er iets getest wordt. Precies dit profiel straft de spam-update af.
3. **Herstel duurt lang en is onzeker.** Google zegt zelf dat verbetering mogelijk is "if our automated systems learn over a period of months". Gedocumenteerde gevallen laten zien dat herstel eerder uitzondering dan regel is: bij HCU-sites 2023-2024 herstelde ongeveer 1 op de 5 merkbaar en meestal pas na 6 tot 12+ maanden.
4. **Ook vóór de klap leverde de site weinig op:** 43 kliks in ruim 6 maanden, gemiddelde positie 37,7, CTR 0,6%. Volledig herstel brengt je terug naar ongeveer 1 tot 3 kliks per dag. In een niche met lage marges (budget-e-bikes van direct-to-consumer merken) is dat bijna geen omzet.
5. **Het knelpunt is niet technisch, maar ligt in wat je kunt leveren.** Google beloont nu bijna alleen nog content die een database niet kan maken: zelf getest, zelf gemeten, door een herkenbare persoon. Zonder fietsen is dat niet te maken. Op een nieuw domein of via Reddit, YouTube of Pinterest loop je tegen dezelfde muur aan.

### Aanbeveling

> **Doe één goedkope opschoonronde (maximaal 1 tot 2 dagen werk) die de echte risico's weghaalt. Parkeer daarna de site en investeer er geen tijd meer in, tenzij je besluit fysiek met fietsen te gaan werken. Dat is de enige vraag die ertoe doet.**
>
> - **Nee, geen fietsen:** kies optie (e). Ruim op, laat de site draaien als gratis lot uit de loterij voor de volgende core updates, stop met bouwen en zet je tijd in op een ander project. Harde check op 2027-03-31.
> - **Ja, je wilt (geleende of gesponsorde) fietsen echt rijden en meten:** kies optie (b) + (d). Maak er een kleine kernsite van met eigen testdata en een persoon als gezicht, en bouw YouTube als hoofdkanaal. Volg het 90-dagenplan in §6 met de go/no-go-criteria daarin.
>
> Begin **niet** opnieuw op een nieuw domein met hetzelfde model (optie c). Dan krijg je dezelfde uitkomst, alleen met minder historie.

---

## 2. Mechanisme: wat er gebeurd is

### 2.1 Tijdlijn uit Google's Search Status Dashboard (2026)

| Update | Start | Duur |
|---|---|---|
| March 2026 spam update | 24 mrt | 19 u |
| March 2026 core update | 27 mrt | 12 d |
| May 2026 core update | 21 mei | 12 d |
| June 2026 spam update | 24 jun | 2 d |
| **August 2026 spam update** | **18 aug** | **2 d 16 u (klaar 21 aug)** |
| September 2026 spam update | 24 sep | 13 d 16 u |
| November 2026 core update | 10 nov | 13 d 20 u (klaar 24 nov) |
| December 2026 core update | vermeld per 24 nov (info-entry, nog geen einddatum) | n.v.t. |

In augustus 2026 liep er geen core update, alleen de spam-update. De daling in Search Console begint precies op 18 augustus. In september en november is er geen enkel teken van herstel. De November core update heeft dus niets opgeleverd. Gezien het korte tijdsbestek en het feit dat de opschoning pas op 22 augustus gebeurde, is dat ook niet vreemd.

### 2.2 Hoe dit type onderdrukking werkt

- **Spam-updates versus core-updates.** Google's spamdetectie draait continu. Een spam-update is een verbetering van die systemen. Core updates herwegen kwaliteit in de hele index. Sinds maart 2024 zit het helpful-content-systeem in de core ranking, maar dat is een ander mechanisme dan wat hier gebeurd is. Google heeft nooit gezegd dat een spam-classificatie bij een core update automatisch wordt opgeheven.
- **Scaled content abuse** (spambeleid): "many pages are generated for the primary purpose of manipulating search rankings and not helping users", met als voorbeeld uitdrukkelijk *generatieve AI gebruiken om veel pagina's te maken zonder toegevoegde waarde*, "no matter how it's created". Google's eigen advies: "If you're hosting such content on your site, exclude it from Search."
- **Thin affiliation:** affiliatepagina's die productinformatie van de verkoper overnemen zonder eigen inhoud. Glenn Gabe's casestudies over de August 2026 update gaan expliciet over een Amazon-affiliatesite die vooral uit merchantdata bestond.
- **Gevolg:** "Sites that violate our policies may rank lower in results or not appear in results at all." Dat past bij wat je ziet: de pagina's staan nog in de index, maar worden niet meer getoond. Er komt geen handmatige actie en dus is er ook geen reconsideration request mogelijk.
- **Herstel volgens Google:** "Making changes may help a site improve if our automated systems learn over a period of months". Er is geen knop en geen termijn. Secundaire bronnen over Gabe's analyses noemen een site die ongeveer 5 maanden na grote ingrepen begon te herstellen.

### 2.3 Wat gedocumenteerde herstelgevallen zeggen

- **HCU september 2023 → August 2024 core update:** Search Engine Land en Lily Ray: "some recoveries … only for a few sites and were limited". De meeste sites herstelden niet of zakten verder. Een paar spectaculaire uitschieters (+590%, 80% terug) zijn de uitzondering.
- **Vendor-studies (indicatief, methode onduidelijk):** SE Ranking ongeveer 81 van 390 sites (21%) met meetbare verbetering. Een andere studie onder 400+ sites komt op 22%. Ze zijn het erover eens dat **eerst snoeien (40-60% van de dunne content) en daarna de rest versterken** ongeveer 3x vaker tot herstel leidt dan alleen nieuwe pagina's toevoegen. Alleen verwijderen zonder te versterken helpt veel minder.
- **Wat herstelde sites gemeen hebben:** echte auteursidentiteit (naam, aantoonbare ervaring), minder ads/affiliate-druk, minder pagina's maar betere.
- **Domeinwissel:** John Mueller zegt herhaaldelijk "A site move doesn't improve the site's overall quality". Kwaliteitssignalen gaan via redirects mee naar het nieuwe domein. Een gemigreerde site met kwaliteitsproblemen kreeg kort een boost en zakte daarna weer.

**Kans voor deze site (mijn inschatting, geen meting):** met alleen opschonen en wachten ongeveer 10-20% op merkbaar herstel binnen 6-9 maanden. Met opschonen plus echte first-hand content ongeveer 25-35%, maar dan pas over 6-12 maanden. "Herstel" betekent hier terug naar het niveau van juli/augustus, en dat was al bescheiden.

---

## 3. Diagnose van de site

### 3.1 Wat er live staat (gecontroleerd op 2026-11-30)

| Check | Resultaat |
|---|---|
| robots.txt | Alles toegestaan behalve `/api/`. In orde. |
| sitemap.xml | 146 URL's: **109 bike-detail**, 12 best/category, 11 blog, 14 statisch/tools. Geen `/vs/` of `/best-ebikes/<state>`. |
| `/best-ebikes/alabama` | 200, `noindex, follow`. In orde. |
| `/best-ebikes` (index) | 200, **geen noindex**, staat nog in de sitemap en linkt naar 50 genoindexte state-pagina's. |
| `/e-bikes/engwe/engwe-le20` | Titel "ENGWE LE20 **Review 2025**", JSON-LD `aggregateRating 4.4, reviewCount: 1`, geen byline, knop "Visit official site" verwijst naar `#`. |
| `/about` | "built and maintained entirely by artificial intelligence". |
| Bing `site:` | Geen bruikbare uitkomst (Bing toont ruis van andere domeinen). Indexstatus kun je beter in Bing Webmaster Tools bekijken. |

Let op: het aantal bike-pagina's is sinds CLAUDE.md gegroeid van 88 naar ongeveer 109. De catalogus-sync heeft dus nog pagina's toegevoegd.

### 3.2 Risicofactoren, op volgorde van ernst

1. **Bike-detailpagina's zijn templated thin affiliate** ([page.tsx](harkuhh/app/e-bikes/[brand]/[model]/page.tsx)). Inhoud: specs en afbeeldingen van de fabrikant (hotlinked van hun Shopify-CDN), een description van 1-2 zinnen, en een FAQ die met string-templates uit dezelfde specs wordt gebouwd (`Is the ${brand} ${model} worth it?`). Ze maken 75% van de indexeerbare URL's uit. Dit zijn precies de pagina's die "thin affiliation" beschrijft. Ja, deze 109 pagina's zijn zelf ook een risico, waarschijnlijk het grootste dat nog over is.
2. **Misleidende claims en structured data.**
   - Titel "`{Brand} {Model} Review {year}`" ([page.tsx:40](harkuhh/app/e-bikes/[brand]/[model]/page.tsx:40)) zonder dat er een review is.
   - `aggregateRating` met `reviewCount: 1` op basis van je eigen score, plus een `Review` van de eigen organisatie ([page.tsx:91-107](harkuhh/app/e-bikes/[brand]/[model]/page.tsx:91)). Dat is een self-serving review en schendt Google's structured-data-richtlijnen. Het kan een aparte handmatige actie opleveren.
   - Pagina "How we test" ([how-we-test/page.tsx](harkuhh/app/how-we-test/page.tsx)) terwijl er niet getest wordt. De tekst zelf is eerlijk ("built from published manufacturer specifications"), maar de titel belooft iets wat niet gebeurt.
   - Range-"schattingen" die worden gepresenteerd als real-world data, terwijl het een vaste factor van 60-70% van de claim is.
3. **Bijna 90% van de site was database-output, en een deel is dat nog.** Van mei tot augustus werden in ongeveer 75 geautomatiseerde "runs" state- en vs-pagina's per batch toegevoegd. In de 2 weken vóór de spam-update kwamen er nog 17 vs-pagina's bij. Dit is het klassieke patroon "veel pagina's in korte tijd" dat SpamBrain herkent.
4. **Expliciet AI-gemaakt, zonder menselijke ervaring.** De disclosure zelf is eerlijk en geen overtreding: Google straft AI niet als zodanig. Maar samen met de rest bevestigt het het profiel "geautomatiseerd, geen first-hand ervaring". De auteur in schema en bylines is "BestBikeForMe" (organisatie, geen persoon). [editorial.ts](harkuhh/lib/editorial.ts) zegt bovendien uitdrukkelijk dat de AI-disclosure nergens anders mag staan. Dat soort verhullen is het tegenovergestelde van wat helpt.
5. **De blog is generiek.** 11 posts over onderwerpen die elke e-bike-site heeft (classes explained, range guide, maintenance tips), waarvan 5 op dezelfde dag (2026-05-29) gepubliceerd. Alleen de herschreven heavy-riders-post met merkoverstijgende payloaddata heeft enig eigen karakter.
6. **Geen autoriteit of merk:** het domein is begin 2026 gestart en er zijn vrijwel geen externe vermeldingen of links. De site heeft daardoor geen buffer.

### 3.3 Is noindex genoeg, of beter 410/verwijderen?

- **Noindex is volgens Google voldoende** om content "uit Search te halen", en de site-brede classifier zou er op termijn rekening mee moeten houden. Maar:
  - genoindexte pagina's blijven gecrawld en intern gelinkt, en blijven voor bezoekers deel van de site;
  - `noindex, follow` laat Google de pagina's blijven ophalen, wat het "opruimsignaal" vertraagt;
  - de pagina's leveren aantoonbaar **niets** op (0 kliks in de hele levensduur).
- **Advies:** voor `/vs/*` (51) en `/best-ebikes/<state>` (54) is **verwijderen met 410** beter dan noindex: geen waarde, geen links, sneller en ondubbelzinnig weg. Verwijder ook de `/best-ebikes`-index, of zet die op noindex en haal hem uit de sitemap. Redirect deze pagina's **niet** naar andere pagina's: Google ziet massale redirects van dunne pagina's als soft 404 en het levert niets op.
- **Bike-detailpagina's:** laat ze bestaan voor gebruikers (quiz, filters en vergelijken linken ernaar), maar zet ze op **noindex en haal ze uit de sitemap**, behalve een paar die je echt van eigen inhoud voorziet. Haal in elk geval de "Review"-titels en de `aggregateRating`/`Review`-schema's weg.
- Wat dan geïndexeerd overblijft: home, tools, about, 12 best-pagina's (alleen als ze echt een eigen gids bevatten), de blog. Dat zijn ongeveer 30 pagina's. Dat is option (b), de kleine kernsite.

---

## 4. Opties met kosten, baten en kansen

Uitgangspunt: één persoon, geen fietsen, geen budget voor content.

| Optie | Kosten | Kans op Google-herstel | Opbrengst bij succes | Oordeel |
|---|---|---|---|---|
| **(a) Blijven, opschonen + first-hand content, wachten op core update** | Hoog (doorlopend), vereist fietsen | 25-35% in 6-12 mnd, *alleen* mét echte content | Terug naar ongeveer 1-3 kliks/dag, bij doorgroei meer | Alleen zinvol met fietsen |
| **(b) Drastisch snoeien naar kernsite** | Laag: 1-2 dagen | 10-20% zonder nieuwe content | Idem, kleiner | **Altijd doen**, het is goedkoop en haalt risico weg |
| **(c) Nieuw domein** | Middel | Kort: lijkt te werken. Daarna: dezelfde classificatie als het model niet verandert | n.v.t. | **Niet doen** met hetzelfde model. Geen redirects vanaf het oude domein. |
| **(d) Kanalen buiten Google** | Hoog per kanaal | n.v.t. | Bing: klein volume. YouTube: groot, maar alleen mét fietsen. Reddit: affiliate-promotie is daar niet welkom en wordt verwijderd. Pinterest: matig voor dure aankopen. E-mail: alleen als je al bezoekers hebt. | Alleen YouTube is echt kansrijk, en ook dat vereist fietsen |
| **(e) Stoppen** | Nul | n.v.t. | Tijd vrij voor iets anders | **Beste optie zonder fietsen**, na optie (b) als goedkope "parkeer"-stap |

### Wat realistisch is voor één persoon zonder fietsen

Eerlijk gezegd: weinig. Alles wat je zonder fiets kunt maken (specs vergelijken, rangschikken, samenvatten) kan een database of LLM ook. Precies dat waardeert Google nu niet meer. De enige dingen die je zonder fiets wel kunt maken en die een database niet kan:

- **Eigen dataverzameling over merken heen** (zoals de payloadpost): garantievoorwaarden, retourbeleid, kosten van reserveonderdelen, levertijden, gemeten reactietijd van de klantenservice (zelf mailen en de tijd noteren), prijshistorie. Dit is echt origineel en verdedigbaar, maar trekt weinig zoekvolume.
- **Eigen enquête/analyse van eigenaarservaringen**, met naam en methode erbij.

Dat is genoeg voor een paar sterke pagina's, maar niet voor een affiliate-business. Voor echte groei heb je fietsen nodig. Veel DTC-merken in jouw catalogus (ENGWE, DYU, Eunorau en dergelijke) werken met creator-/reviewprogramma's en sturen testfietsen naar makers met een publiek of een serieus plan. Dat is te proberen, maar het is een ander project dan wat nu draait.

---

## 5. Concrete opschoonronde (optie b, voorgesteld, nog niet uitgevoerd)

Alles hieronder raakt site-code. Niets daarvan is doorgevoerd of gecommit: eerst jouw "ja".

1. **Weg met misleidende signalen** (hoogste prioriteit, ongeveer 1 uur):
   - [page.tsx:40](harkuhh/app/e-bikes/[brand]/[model]/page.tsx:40): "Review" uit de titel, bijvoorbeeld `${brand} ${model}: Specs, Price & Alternatives`.
   - [page.tsx:91-107](harkuhh/app/e-bikes/[brand]/[model]/page.tsx:91): `aggregateRating` en `review` uit het Product-schema verwijderen.
   - Hernoem `/how-we-test` naar "How we score e-bikes" (met redirect) en houd de tekst consistent: "we testen niet fysiek".
   - Verwijder de knop "Visit official site" die naar `#` verwijst.
2. **Snoeien** (ongeveer een halve dag):
   - `/vs/*` en `/best-ebikes/<state>`: 410 Gone (bijvoorbeeld `notFound()` vervangen door een 410-response in middleware, of de routes verwijderen en een 410-regel in `next.config`).
   - `/best-ebikes` index: verwijderen of noindex, en uit de sitemap ([sitemap.ts:39](harkuhh/app/sitemap.ts:39)).
   - Bike-detailpagina's: `robots: { index: false, follow: true }` in `generateMetadata` en uit de sitemap, behalve pagina's waar je eigen inhoud aan toevoegt.
   - De FAQPage-schema's op bike-pagina's weg (templated Q&A).
3. **Eerlijk auteurschap:** als er een mens achter staat, zet die mens erop met naam, foto en rol ("ik verzamel en controleer de data, AI helpt bij het schrijven"). Pas [editorial.ts](harkuhh/lib/editorial.ts) aan en haal het "nergens anders vermelden"-principe weg.
4. **De catalogus-sync blijft uit.** Er komen geen nieuwe bike-pagina's bij.
5. **Na de deploy:** de sitemap opnieuw indienen in GSC en Bing Webmaster Tools. Verder niets forceren en geen URL-removal-tool gebruiken voor de hele site.

---

## 6. 90-dagenplan en go/no-go

### Spoor A: geen fietsen (aanbevolen standaard)

| Wanneer | Wat |
|---|---|
| Week 1 | Opschoonronde §5 (1-2 dagen). Daarna niets meer bouwen. |
| Week 2-13 | Niets doen aan de site. Eén keer per maand 10 minuten GSC bekijken. Kosten: hosting en domein. |
| **2027-03-31: beslismoment** | Zie criteria hieronder. |

### Spoor B: wel fietsen (alleen als je dit echt wilt)

| Wanneer | Wat |
|---|---|
| Week 1 | Opschoonronde §5. Kies 1 of 2 merken uit je affiliateprogramma's en vraag een testfiets of creator-deal aan. Bedenk een gezicht en naam voor de site. |
| Week 2-4 | Eén eigen datapagina zonder fiets (bijvoorbeeld "warranty & spare parts: what 7 DTC brands actually offer", met screenshots, bronnen en datum). |
| Week 4-10 | Per fiets: een eigen rangetest (route, gewicht, ondersteuningsniveau, temperatuur, gemeten mijl/Wh), eigen foto's en video, en een YouTube-video als hoofdproduct. De sitepagina is de onderbouwing met de data. Doel: 2 tot 3 echte tests. |
| Week 10-13 | Verspreiden: YouTube, nuttige reacties op r/ebikes zónder links in de eerste maanden, en een mailinglijst via Brevo (zit al in de code). |

### Go/no-go-criteria

Meet in GSC als 7-daags gemiddelde van vertoningen, niet-merkgebonden, na afloop van de lopende December core update.

| Datum | Signaal | Beslissing |
|---|---|---|
| 2027-01 (na December core update) | ≥ 20 vertoningen/dag over meerdere pagina's | Classificatie lijkt verzwakt: doorgaan met het gekozen spoor |
| **2027-03-31** | < 10 vertoningen/dag **en** geen affiliate-verkoop | **Stoppen met Google als kanaal voor dit domein.** Spoor A: site laten staan of opheffen, geen tijd meer. Spoor B: alleen doorgaan als YouTube eigen tractie heeft (zie hieronder). |
| 2027-03-31 (spoor B) | YouTube: ≥ 1.000 views op minstens één test en ≥ 1 affiliate-sale via eigen kanalen | Doorgaan: dan heb je een kanaal dat niet van Google afhangt |
| 2027-03-31 (spoor B) | Geen testfiets gekregen of < 2 tests gepubliceerd | Stoppen: het model werkt dan niet voor jou |
| Altijd | Handmatige actie in GSC (bijvoorbeeld voor structured data) | Meteen oplossen en reconsideration indienen |

Een harde stopregel: **als er op 2027-03-31 geen enkel signaal is, investeer je er geen tijd meer in.** Dat is ruim 7 maanden na de klap en meer dan 4 maanden na de opschoning. Dat is de termijn die Google ("a period of months") en de casestudies noemen.

---

## 7. Waarom ik niet "gewoon blijven en wachten" adviseer

- Ook vóór de klap was de site geen business: ongeveer 1 tot 3 kliks per dag op positie 30-40, voornamelijk voor bike-modelnamen, die je nu juist de-indexeert.
- De SERPs voor "best e-bike for X" worden gedomineerd door partijen met echte tests (Electric Bike Review, Electrek, Bicycling en dergelijke), door Reddit en door AI Overviews. Een site zonder eigen tests komt daar ook zonder spamlabel niet tussen.
- De kosten van doorgaan zitten vooral in jouw tijd, en die is elders beter besteed tenzij je het spoor met fietsen kiest.

Wat de site wel waard is: werkende code (quiz, filters, vergelijker), goedgekeurde affiliateaccounts en een domein. Als je later met fietsen of een ander kanaal begint, kun je die weer gebruiken.

---

## Bronnen

- Google Search Status Dashboard, Ranking history: https://status.search.google.com/products/rGHU1u87FJnkP6W2GwMi/history
- August 2026 spam update incident: https://status.search.google.com/incidents/LEubPCm2octf2uMqCFKE
- Google, Spam updates and your site: https://developers.google.com/search/updates/spam-updates
- Google, Spam policies (scaled content abuse, thin affiliation): https://developers.google.com/search/docs/essentials/spam-policies
- Search Engine Land, November 2026 core update complete: https://searchengineland.com/google-november-2026-core-update-rollout-is-now-complete-502268
- Search Engine Land, August 2024 core update / HCU-herstel: https://searchengineland.com/google-august-2024-core-update-rollout-is-now-complete-446225
- SE Roundtable, HCU recoveries (Lily Ray-voorbeelden): https://www.seroundtable.com/google-helpful-content-update-recoveries-37920.html
- SE Ranking, HCU recovery data: https://seranking.com/blog/seo-news-recovery-after-hcu
- Vendor-studie 400+ sites (indicatief): https://thestacc.com/blog/helpful-content-update-recovery/
- Samenvatting Glenn Gabe casestudies August 2026 spam update (secundair): https://mobile.anghami.com/episode/1300031437
- SaaSCity, August 2026 spam update (herstel duurt maanden): https://saascity.io/blog/google-august-2026-spam-update
- SE Roundtable, "A site move doesn't improve overall quality" (Mueller): https://seroundtable.com/google-site-move-quality-42545.html
- SE Roundtable, site met kwaliteitsprobleem wisselt domein, tijdelijke boost: https://www.seroundtable.com/site-quality-google-ranking-migration-33100.html
- SE Roundtable, pure-spam-sites herstellen niet (2024): https://www.seroundtable.com/march-pure-spam-manual-actions-report-37089.html

Kanttekening: veel 2026-coverage komt van SEO-vendorblogs. Waar Google zelf iets zegt, heb ik Google geciteerd. Percentages uit vendorstudies zijn indicatief. De kansschattingen in §2.3 en §4 zijn mijn eigen inschatting.
