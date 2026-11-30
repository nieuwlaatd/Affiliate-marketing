# Affiliate-netwerken en programma's voor BestBikeForMe: onderzoek

Datum: 2026-11-30. Bronnen zijn per regel gelinkt. Waar alleen een directory of blog (third party) iets zegt, staat dat erbij. Cijfers veranderen; controleer commissie en cookieduur in het netwerk voordat je aanvraagt.

## 1. Kort antwoord

1. **"Op schaal aanmelden zonder ban" kan alleen in de laag ná het account.** Accounts aanmaken en voorwaarden accepteren doe je zelf, één account per netwerk. Daarna kun je met officiële API's programma's vinden, status bijhouden en trackinglinks maken.
2. **Aanvragen bij een programma kan bij vrijwel geen enkel netwerk via de API.** Impact, Awin, CJ, Rakuten, PartnerStack, AvantLink, GoAffPro, UpPromote en Refersion: allemaal via de UI. Alleen **FlexOffers** heeft een publiek aangekondigd aanvraag-endpoint, en ook daar zegt FlexOffers zelf dat geautomatiseerde aanvragen "usually break". De tool maakt daarom voor de rest een aanvraagpakket met vooringevulde tekst; de klik doe je zelf.
3. **Honderden aanvragen is nu niet slim.** Met vrijwel nul Google-verkeer worden selectieve merken afgewezen, en bij AvantLink kun je na een afwijzing niet opnieuw bij dat merk aanvragen. Begin met de ~10 programma's met een lage drempel (prioriteit 1), wacht met de selectieve (prioriteit 3) tot er aantoonbaar verkeer is.
4. **Bevinding in de site-code:** de netwerk-tags in `harkuhh/lib/ebike-data.ts` (Impact, ShareASale, Rakuten, AvantLink) zouden ook mét echte ID's niet attribueren. Ze staan nu op placeholders, dus er gaat niets mis, maar ze moeten om voordat je een netwerk-ID invult. Zie paragraaf 6.

## 2. Netwerken: wat kan via de API

| Netwerk | Aanvragen via API | Programma's vinden via API | Status via API | Links via API | Auth | Rate limit | Bronnen |
|---|---|---|---|---|---|---|---|
| **Impact.com** | Nee (UI; MCP-tools adviseren alleen) | Alleen gejoinde (`GET /Campaigns`); marketplace-endpoint niet geverifieerd | Ja (`GET /Campaigns/{id}`, 404 = niet gejoind) | Ja, `POST /Programs/{id}/TrackingLinks?DeepLink=` | HTTP Basic, Account SID + Auth Token (scoped tokens) | General 1000/uur; headers `X-RateLimit-*`, 429 + `Retry-After` | [auth](https://integrations.impact.com/partner-api-reference/partner-v15/readme/authentication.md), [programs](https://integrations.impact.com/partner-api-reference/partner-v15/reference/programs/programs.md), [tracking links](https://integrations.impact.com/partner-api-reference/partner-v15/reference/tracking-links/tracking-links.md), [rate limits](https://integrations.impact.com/partner-api-reference/partner-v15/readme/rate-limits.md), [MCP tools](https://integrations.impact.com/ai-solutions/mcp-tools/partner-mcp-tools) |
| **Awin** (incl. ex-ShareASale) | Nee. Alleen `accept-invitation` voor uitnodigingen van een merk | Ja, `GET /publishers/{id}/programmes?relationship=notjoined&countryCode=US` | Ja, `programmedetails?relationship=any` | Ja, linkbuilder `generate` + `generate-batch` (max 100) | Bearer Personal Access Token | Legacy-API's 20/min per gebruiker; nieuwe API's 5/s | [auth](https://help.awin.com/apidocs/api-authentication.md), [programmes](https://help.awin.com/apidocs/get-program-information.md), [details](https://help.awin.com/apidocs/get-program-information-details-for-publisher.md), [linkbuilder](https://help.awin.com/apidocs/generatelink.md), [batch](https://help.awin.com/apidocs/generatebatchlinks.md), [limieten](https://help.awin.com/apidocs/introduction-to-awins-apis.md), [partnerships](https://help.awin.com/apidocs/partnerships.md) |
| **ShareASale** | n.v.t.: platform gesloten op 6 okt 2025, alles naar Awin | | | | | | [Awin FAQ](https://success.awin.com/articles/en_US/Knowledge/ShareASale-to-Awin-platform-upgrade-FAQ), [Hello Partner](https://hellopartner.com/2025/08/19/shareasale-to-sunset-in-us-as-awin-migration-wraps-up/) |
| **CJ** | Nee | Ja, Advertiser Lookup `advertiser-ids=notjoined&keywords=` (XML) | Ja (`relationship-status`) | Gedeeltelijk: Link Search geeft `clickUrl` per link; deeplink-formaat zit achter login (TODO) | Bearer Personal Access Token + `requestor-cid` / `website-id` | 25/min per API | [advertiser lookup](https://developers.cj.com/docs/rest-apis/advertiser-lookup), [link search](https://developers.cj.com/docs/rest-apis/link-search) |
| **Rakuten Advertising** | Nee (Partnerships API is alleen GET) | Ja, `GET /v2/advertisers?ships_to=US` ("find potential new advertisers to apply a partnership with") | Ja, `GET /v1/partnerships/{id}` (active, pending, extended, temp-decline, ...) | Ja, `POST /v1/links/deep_links` | Token via `POST /token` met base64(client_id:client_secret), scope = account-ID; 3600 s | 100/min per API | [tokens](https://developers.rakutenadvertising.com/guides/access_tokens), [advertisers](https://developers.rakutenadvertising.com/guides/advertisers), [partnerships](https://developers.rakutenadvertising.com/guides/partnerships), [deep links](https://developers.rakutenadvertising.com/guides/deep_link) |
| **AvantLink** | Nee | Module AssociationFeed bestaat, parameters niet geverifieerd (TODO) | Niet geverifieerd | Gedocumenteerd linkformaat `click.php?tt=cl&merchant_id=&website_id=&url=` | affiliate_id + website_id (+ auth_key per module) | per module (bijv. 250/dag bij ConfigureDatafeed) | [Publisher API](https://support.avantlink.com/hc/en-us/articles/203644699-Affiliate-API-Technical-Integration), [link anatomy](https://support.avantlink.com/hc/en-us/articles/360061140991-Anatomy-of-an-Affiliate-Tracking-Link), [troubleshooting](https://support.avantlink.com/hc/en-us/articles/360007385511-Troubleshooting-Your-Affiliate-Link) |
| **FlexOffers** | **Ja** (`/advertisers/advertiserTerms` en `/advertisers/applyAdvertiser`); methode, parameternamen en auth-header achter login (TODO) | Ja, `/advertisers?ApplicationStatus=..` | Via `/advertisers` | Ja, `/deeplink?AdvertiserId=&URL=&fobs=` | API-key (headernaam niet publiek) | niet gepubliceerd | [apply-endpoint](https://www.flexoffers.com/new-features/new-apply-to-advertiser-api-endpoint), [endpoints](https://www.flexoffers.com/new-features/api-endpoints-update/), [T&C](https://www.flexoffers.com/terms-and-conditions/) |
| **PartnerStack** | Nee (applications-endpoints zijn vendor-kant) | Ja, `GET /v2/marketplace/programs` | `GET /v2/partnerships` | Nee (vendor-kant) | Bearer `api_key` | niet gevonden | [partner API](https://docs.partnerstack.com/docs/partner-api.md), [marketplace](https://docs.partnerstack.com/reference/get_v2-marketplace-programs.md). Vooral B2B/SaaS: weinig e-bike-relevant |
| **Sovrn Commerce** | n.v.t. (site wordt goedgekeurd, niet per merchant) | n.v.t. | n.v.t. | Ja, `redirect.viglink.com?key=&u=`; Link Check API na goedkeuring | site key | niet gevonden | [overzicht](https://strackr.com/docs/sovrn-commerce) (third party; officiële KB-pagina's alleen via mirrors gevonden) |
| **Skimlinks** | n.v.t. | n.v.t. | n.v.t. | Link API (niet onderzocht) | | | [afwijzingsredenen](https://support.skimlinks.com/hc/en-us/articles/223835548-Why-was-my-Publisher-application-denied) |
| **Amazon Associates** | n.v.t. (één programma) | Creators API (opvolger PA-API 5) pas na 10 kwalificerende verkopen in 30 dagen | n.v.t. | `tag=` op amazon.com-URL | OAuth2 (Creators API) | | [Creators API](https://affiliate-program.amazon.com/creatorsapi/docs/en-us/introduction), [PA-API deprecation](https://affiliate-program.amazon.com/creatorsapi/docs/en-us/paapiv5-deprecation), [rate cuts mei 2026](https://www.adweek.com/media/amazon-associates-affiliate-rate-cuts-publishers/) |
| **eBay Partner Network** | n.v.t. | n.v.t. | n.v.t. | `campid` (+ `customid`) in de link | | | [EPN link](https://developer.ebay.com/api-docs/buy/static/ref-epn-link.html) |
| **GoAffPro / UpPromote / Refersion** | Nee: API's zijn voor de winkeleigenaar | UpPromote- en Refersion-marketplace via UI | | `?ref=CODE` per merk | | UpPromote: aantal aanvragen begrensd door je "marketplace rank" | [GoAffPro docs](https://docs.goaffpro.com/), [UpPromote API (merchant)](https://aff-api.uppromote.com/docs/v2), [UpPromote find offers](https://docs.uppromote.com/uppromote-marketplace/marketplace-account-guide/find-offers), [Refersion marketplace](https://support.refersion.com/en/articles/64281-as-an-affiliate-how-do-i-join-the-refersion-marketplace) |

### Toelating en drempels per netwerk

| Netwerk | Toelating | Bron |
|---|---|---|
| Impact | Gratis partneraccount; elk merk beoordeelt apart | [help: find & apply](https://help.impact.com/en/support/solutions/articles/48001236909-find-apply-to-brands) |
| Awin | US: eenmalige fee van $1 voor nieuwe publishers, vervalt met een uitnodigingscode van een merk; netwerk beoordeelt, daarna elk merk apart | [Awin Access FAQ](https://www.awin.com/us/terms-and-conditions/awin-access-faq), [sign-up fee](https://success.awin.com/articles/en_US/Knowledge/Why-do-I-have-to-pay-the-sign-up-fee) |
| CJ | Netwerk kan afwijzen; accounts zonder commissies worden na enkele maanden gedeactiveerd (forumbron noemt 5 maanden; niet officieel bevestigd) | [blackhatworld-thread](https://www.blackhatworld.com/seo/deactivated-account-on-cj-affiliate.1616046/latest) (anekdotisch) |
| AvantLink | Handmatige review, eerst site-eigendom verifiëren; lege of onvolledige sites worden afgewezen; **na een afwijzing door een merk kun je niet opnieuw bij dat merk aanvragen** | [Application FAQ](https://support.avantlink.com/hc/en-us/articles/204952129-Affiliate-Application-FAQ), [denied](https://www.avantlink.com/top-5-reasons-your-affiliate-application-was-denied/), [recruitment stalls](https://support.avantlink.com/hc/en-us/articles/18789349555483-When-Recruitment-Stalls-An-Affiliate-Publisher-Guide-to-Getting-Accepted) |
| Skimlinks | Geen minimum gepubliceerd, maar nieuwe sites met weinig publiek worden doorgaans afgewezen | [support](https://support.skimlinks.com/hc/en-us/articles/223835548-Why-was-my-Publisher-application-denied) |
| Sovrn | Beoordeelt pas nadat links staan en kliks opleveren | [mirror van KB](https://bestgamerst.netlify.app/host-https-knowledge.sovrn.com/kb/api-onboarding-guide-for-commerce) (onofficiële mirror) |
| Amazon | Nieuwe accounts moeten binnen de startperiode kwalificerende verkopen halen, anders sluiting (controleer de actuele Operating Agreement); commissies in mei 2026 fors verlaagd | [compensation](https://affiliate-program.amazon.com/welcome/compensation), [wijzigingen](https://affiliate-program.amazon.com/help/operating/compare/ref=amb_link_353005802_1) |

## 3. Programma's: e-bikes en aanverwant

Prioriteit: **1** = nu aanvragen (lage drempel), **2** = na eerste eigen content/verkeer, **3** = selectief, wachten tot er aantoonbaar verkeer is. Dezelfde data staat machineleesbaar in `data/programs_seed.json`.

### Al actief (direct, staan in `ebike-data.ts`)
ENGWE, Walfisk, Eunorau (GoAffPro), DUOTTS, SAMEBIKE, DYU, VTUVIA.

### E-bike merken

| P | Merk | Netwerk | Commissie | Cookie | Bewijs | Bron / opmerking |
|---|---|---|---|---|---|---|
| 1 | Mokwheel | direct | 8% | 30 d | merk | [mokwheel.com](https://www.mokwheel.com/pages/affiliate-program) |
| 1 | Ride1Up | direct (TUNE) | 5% (8% ambassadors) | onbekend | merk | [partner program](https://support.ride1up.com/support/solutions/articles/65000173179); uitbetaling PayPal vanaf $500 |
| 1 | Himiway | Awin 128329 | onbekend | 30 d | netwerk | [Awin](https://ui.awin.com/merchant-profile/128329); ook op Impact/FlexOffers |
| 1 | Tenways (US) | Awin 27143 | tot 6% | 30 d | netwerk | [Awin](https://ui.awin.com/merchant-profile/27143/commission-groups) |
| 1 | Fiido | Awin 85523 | 4-12% | 30 d | netwerk | [Awin](https://ui.awin.com/merchant-profile/85523) |
| 1 | Heybike | Awin 59713 / eigen pagina | onbekend | 30 d | netwerk | [Awin](https://ui.awin.com/merchant-profile-terms/59713), [heybike.com](https://heybike.com/pages/heybike-affiliate-program); geen ongeautoriseerde kortingscodes |
| 1 | Velowave | Awin 99989 / UpPromote | onbekend | onbekend | netwerk | [Awin](https://ui.awin.com/merchant-profile/99989) |
| 1 | Cowboy (US) | direct | onbekend | onbekend | merk | [us.cowboy.com](https://us.cowboy.com/pages/affiliate) |
| 2 | Velotric | Impact | 7% | 30 d | merk | [velotricbike.com](https://www.velotricbike.com/pages/affiliate) |
| 2 | Aventon | onduidelijk (AvantLink/FlexOffers genoemd) | 4% | 30 d | merk | [aventon.com](https://www.aventon.com/pages/affiliate-program) |
| 2 | Rad Power Bikes | Impact | ca. 4% | 30 d | third party | [affilitizer](https://www.affilitizer.com/programs/radpowerbikes.com), [FlexOffers](https://www.flexoffers.com/affiliate-programs/rad-power-bikes-affiliate-program/); check of programma nog loopt |
| 2 | Lectric eBikes | Impact volgens directory | 3% | onbekend | third party | [linkclicky](https://linkclicky.com/affiliate-program/lectric-ebikes/); eigen aanmeldpagina niet gevonden |
| 2 | Super73 | Impact | onbekend | 30 d | third party | [affi.io](https://affi.io/m/super73) |
| 3 | Specialized | Rakuten | 3-12% | 30 d | merk | [specialized.com](https://www.specialized.com/us/en/specialized-affiliate-program) |
| 3 | Trek / Electra | AvantLink | 4% fietsen / 5% aftermarket (AU) | onbekend | merk | [Trek](https://www.trekbikes.com/au/en_AU/affiliate/), [Electra](https://electra.trekbikes.com/us/en_US/electra-affiliate-marketing); bestaand AvantLink-account vereist |
| 3 | Tern | AvantLink | onbekend | onbekend | merk | [ternbicycles](https://store.ternbicycles.com/pages/affiliate-program) |

### Accessoires, retail, verzekering, vangnet

| P | Programma | Netwerk | Commissie | Cookie | Bron |
|---|---|---|---|---|---|
| 1 | Arkel (tassen) | direct | onbekend | onbekend | [arkel.ca](https://arkel.ca/pages/affiliate-program) |
| 2 | eBay Partner Network | EPN | per categorie | | [EPN](https://developer.ebay.com/api-docs/buy/static/ref-epn-link.html) |
| 3 | Burley (karren, zitjes) | AvantLink | 7% | 30 d | [burley.com](https://www.burley.com/affiliates) |
| 3 | Knog (licht, sloten) | AvantLink | onbekend | | [knog](https://us.knog.com/pages/affiliate-program) |
| 3 | Thousand (helmen) | AvantLink | 5-10% (bronnen wijken af) | 30 d | [lasso](https://getlasso.co/affiliate/thousand-helmets/) (third party) |
| 3 | REI | AvantLink | ca. 5% | 15 d | [affilimate](https://affilimate.com/programs/rei-affiliate-program/) (third party) |
| 3 | Competitive Cyclist, evo | eigen pagina, netwerk niet geverifieerd | | | [CC](https://www.competitivecyclist.com/info/affiliate-program), [evo](https://www.evo.com/en-ca/evo-affiliate-program) |
| 3 | Amazon Associates | Amazon | per categorie, verlaagd mei 2026 | 24 u | zie tabel hierboven |
| 3 | Velosurance (verzekering) | geen publiek programma | | | [Pedego-partnerschap](https://bicycleretailer.com/announcements/2026/06/16/pedego-selects-velosurance-bike-insurance-partner); per e-mail benaderen |
| 3 | Sovrn Commerce of Skimlinks | sub-netwerk | lagere marge | | vangnet voor merken zonder eigen deal; kies er één |

Niet gevonden: publieke affiliateprogramma's van Kryptonite, Abus, Kuat, 1UP USA, Thule en Yakima (Thule en Yakima hebben alleen pro-deal-programma's). Deze lopen mogelijk via retailers als REI of Amazon.

## 4. Eerlijke inschatting van de acceptatiekans

De uitgangssituatie: Google-verkeer is sinds 18 aug 2026 vrijwel nul (site-brede algoritmische suppressie), lifetime ca. 43 Google-kliks. Bing en DuckDuckGo leveren nog iets. Een merk dat de site bekijkt, ziet een nette site met weinig verkeer.

| Groep | Kans nu | Waarom |
|---|---|---|
| Directe merkprogramma's (GoAffPro, UpPromote, TUNE, eigen portal) | **Hoog** | Vaak automatische goedkeuring; jullie hebben er al zeven. |
| Chinese DTC-merken op Awin (Fiido, Tenways, Himiway, Heybike, Velowave) | **Redelijk** | Werven actief content-sites; netwerkdrempel is laag ($1 fee). |
| Impact-merken (Velotric, Super73, Rad, Lectric) | **Matig** | Gratis partneraccount, maar elk merk beoordeelt; verkeer telt mee. |
| AvantLink (Trek, Tern, Burley, REI, Knog, Thousand) | **Laag nu** | Handmatige review; een afwijzing per merk is definitief. **Wachten.** |
| Rakuten premium (Specialized) | **Laag nu** | Selectief merk. |
| Skimlinks, Amazon | **Laag/riskant nu** | Skimlinks wijst nieuwe sites zonder publiek af; Amazon sluit accounts zonder vroege verkopen. |

**Advies, in volgorde:**
1. **Deze week (P1):** Awin-account (één), dan Fiido, Tenways, Himiway, Heybike, Velowave; plus de directe programma's Mokwheel, Ride1Up, Arkel. Gebruik `output/application_pack.md`.
2. **Daarna (P2):** Impact-account, dan Velotric (7%, hoogste commissie van de mainstream-merken), Super73, Rad, Lectric. Aventon: eerst via hun aanmeldlink uitzoeken welk netwerk.
3. **Pas met aantoonbaar verkeer (P3):** AvantLink, Rakuten/Specialized, Skimlinks of Sovrn, Amazon.
4. **CJ alleen als er een concreet e-bike-merk op CJ zit.** In dit onderzoek vond ik er geen; een account zonder commissies wordt na enkele maanden gedeactiveerd.
5. **FlexOffers is optioneel.** Het is het enige netwerk met een aanvraag-API, maar de meeste relevante merken zitten ook op Awin/Impact. Kies per merk één netwerk.

De grootste hefboom is niet het aantal programma's maar verkeer. Twintig goedgekeurde programma's zonder bezoekers leveren niets op en lopen het risico op dormancy-deactivatie.

## 5. Wat leidt tot een ban, en hoe de tool dat vermijdt

| Risico | Bron/voorbeeld | Hoe de tool ermee omgaat |
|---|---|---|
| Geautomatiseerde account-aanmaak, meerdere accounts | algemene netwerkvoorwaarden | Tool maakt geen accounts; checklist in README |
| Formulier-bots, CAPTCHA-omzeiling, scraping van dashboards | algemene netwerkvoorwaarden | Alleen officiële API's; geen browser-automatisering |
| Aanvragen in bulk bij irrelevante programma's | spam-signaal; UpPromote begrenst aanvragen per "rank" | Relevantiefilter, prioriteit, dagmaximum (standaard 5) |
| Aanvraag-API misbruiken | FlexOffers T&C 11.1: publishers kiezen en vragen zelf per programma aan | `--execute` vraagt per programma bevestiging en toont eerst de voorwaarden |
| Rate limits overschrijden | Awin 20/min, CJ 25/min, Rakuten 100/min, Impact 1000/uur | Vast interval per adapter onder de limiet, retries met `Retry-After` en backoff |
| Links manipuleren buiten de netwerktools | FlexOffers T&C 4.3 / 16.3 | Links komen uit de linkbuilder-API's of gedocumenteerde formaten |
| Onjuiste verkeerscijfers in aanvragen | Awin T&C: acceptatie naar eigen oordeel | Aanvraagtekst zegt eerlijk dat het verkeer klein is |
| Ongeautoriseerde kortingscodes, merknaam-bieden | Heybike-voorwaarden | Staat in "What we do not do" in de aanvraagtekst |
| Tokens lekken | Impact: scoped tokens aanbevolen | `.env` in `.gitignore`, `.env.example` zonder waarden |

In de API-documentatie van Impact en Awin staat geen verbod op het gebruik van de API zelf; het risico zit in wat je ermee doet.

## 6. Bevindingen in `harkuhh/lib/ebike-data.ts` (niet gewijzigd)

De directe `?ref=`-tags (ENGWE, DUOTTS enzovoort) zijn correct. De netwerk-tags zijn dat niet, maar staan op placeholders (`YOUR_..._ID`), waardoor `appendParam`/`deepLink` de URL nu ongemoeid laten. Zodra je er een echt ID invult, gaat het mis:

| Merk(en) | Huidige tag | Probleem | Juiste aanpak |
|---|---|---|---|
| Rad, Velotric (Impact) | `irclickid=<id>` | `irclickid` is de klik-ID die Impact zelf bij de redirect toevoegt, geen partner-ID | Trackinglink per programma via `POST /Programs/{id}/TrackingLinks?DeepLink=` |
| Lectric, Velowave (ShareASale) | `sscid=<id>` | ShareASale bestaat niet meer; `sscid` is ook een door het netwerk gezette klik-ID | Awin linkbuilder (`awin1.com/cread.php?awinmid=&awinaffid=&ued=`) |
| Specialized (Rakuten) | `ranMID=<id>` | `ranMID` is de merchant-ID die Rakuten bij de landing toevoegt | `POST /v1/links/deep_links` (`...&mid=&murl=`) |
| Aventon, Trek (AvantLink) | `click.php?tt=<id>&url=` | `tt` is het tooltype (`cl`), niet je ID; `merchant_id` en `website_id` ontbreken | `click.php?tt=cl&merchant_id=&website_id=&url=` ([bron](https://support.avantlink.com/hc/en-us/articles/360061140991-Anatomy-of-an-Affiliate-Tracking-Link)) |
| Heybike, Wallke (GoAffPro) | `ref=<goaffproId>` | Eén gedeeld ID voor twee merken klopt niet: elke GoAffPro-winkel geeft een eigen code; Heybike lijkt bovendien op Awin te zitten | Per merk de eigen code, of het netwerk waar je wordt goedgekeurd |

De uitleg over `irclickid`, `sscid` en `ranMID` volgt uit hoe deze netwerken werken (het netwerk zet die parameters na de klik); controleer het met een link uit je eigen dashboard zodra je een account hebt. De AvantLink-uitleg staat in hun support-artikel.

**Voorstel (niet toegepast):** `py -m affiliate_tools export-site` schrijft `output/site_affiliate_map.json` met per merk de exacte, via de API gemaakte links per bestemmings-URL, plus `output/proposed_tagging.ts.txt` met een kleine `networkLink()`-functie die `withAffiliateTag()` eerst raadpleegt. Pas dat pas toe na jouw akkoord.

## 7. TikTok Shop (bij video's maken)

Onderzocht op 2026-11-30. Conclusie: **nu geen kanaal voor BestBikeForMe.** Video wel, maar via YouTube (en korte versies op TikTok/Shorts) met links naar de site en de bestaande affiliateprogramma's.

| Punt | Bevinding | Bron |
|---|---|---|
| US affiliate-creator | Volgens alle gevonden gidsen: 18+, **woonachtig in de VS** met US-adres, identiteits- en adrescontrole. Volgersminimum is onduidelijk (1.000 of 5.000; onder 5.000 eerst een "Creator Pilot" van 30 dagen). Geen officiële TikTok-pagina gevonden, dus in de app controleren. | [Shopify](https://www.shopify.com/blog/tiktok-affiliate-marketing), [Clickanalytic](https://www.clickanalytic.com/tiktok-shop-affiliate-program/), [Creators Agency](https://creatorsagency.co/blog/tiktok-shop-affiliate-requirements-2026) |
| Gevolg voor Dylan | Vanuit Nederland niet legitiem toegankelijk. Een US-adres, VPN of andermans identiteit gebruiken is precies wat tot blokkade leidt. Niet doen. | |
| TikTok Shop Nederland | Live sinds 15 juni 2026 (samen met België, Oostenrijk, Polen). Goedgekeurde EU-creators kunnen producten van deelnemende verkopers promoten tegen commissie. Publiek is dan Nederlands/Europees, wat niet aansluit op een Engelstalige US-site. NL-voorwaarden voor creators (volgers, leeftijd) niet officieel gevonden. | [TikTok Newsroom](https://newsroom.tiktok.com/tiktok-introduceert-tiktok-shop-in-nederland?lang=nl-NL), [Twinkle](https://twinklemagazine.nl/2026/05/tiktok-shop-komt-op-15-juni-naar-nederland/), [Metricool](https://metricool.com/nl/tiktok-shop-nederland-belgie/) |
| E-bikes als product | Producten met lithiumaccu's vallen onder beperkte categorieën met kwalificatiedocumenten voor verkopers; of e-bikes daaronder vallen is niet bevestigd. Een fiets van $1.500 past slecht bij een impulsplatform; accessoires (helm, slot, licht) passen beter. | [ppc.land](https://ppc.land/tiktok-shop-blocks-sellers-in-16-categories-without-qualification-docs/) |
| Commissie | Ingesteld door de verkoper (gidsen noemen 1-80%); uitbetaling automatisch via TikTok na afrekening. | [Social Snowball](https://www.socialsnowball.io/post/tiktok-shop-affiliate-commissions) |
| API | Officiële affiliate-API's bestaan (product- en creatorzoeken, promotielinks), maar via TikTok Shop Partner Center voor app-ontwikkelaars. Voor een losse creator niet nodig; daarom geen adapter in dit package. | [TikTok for Developers](https://developers.tiktok.com/blog/2024-tiktok-shop-affiliate-apis-launch-developer-opportunity) |
| Disclosure | Nederlandse Reclamecode Influencermarketing (per 1 juli 2026) eist duidelijke vermelding van affiliatelinks, kortingscodes en commissies; voor US-kijkers gelden de FTC-regels. | [Twinkle](https://twinklemagazine.nl/2026/05/tiktok-shop-komt-op-15-juni-naar-nederland/) |

**Advies voor video:**
1. **YouTube eerst.** Eigen testvideo's zijn het soort eigen-werk-content dat de site nodig heeft voor herstel in Google, kunnen op de site worden ingesloten, en de links in de beschrijving gaan naar de programma's uit dit rapport (hogere commissie dan TikTok Shop meestal biedt).
2. **TikTok en Shorts als korte versies**, met een link in de bio naar de site. Verwachting (niet getest): een account vanuit Nederland bereikt vooral Europese kijkers.
3. **TikTok Shop NL pas overwegen** als je bewust een Nederlands publiek gaat bedienen, en dan beginnen met accessoires.

## 8. Package-overzicht

| Bestand | Doel |
|---|---|
| `base.py` | `Program`, `ApplyResult`, `Capabilities`, `NetworkAdapter` (`list_advertisers`, `apply`, `get_status`, `make_link`) |
| `http.py` | Throttling, retries op 429/5xx met `Retry-After` en exponentiële backoff |
| `adapters/impact.py`, `awin.py`, `rakuten.py`, `cj.py` | Geverifieerde endpoints (zie docstrings) |
| `adapters/flexoffers.py` | Aanvraag-API; weigert te draaien tot de TODO-velden uit de ingelogde docs in `.env` staan |
| `adapters/simple.py` | PartnerStack, AvantLink, Sovrn, Amazon, directe merken |
| `state.py` | SQLite: programma's, actielog, links |
| `relevance.py` | Uitlegbare trefwoordscore |
| `manual.py` | Aanvraagpakket met vooringevulde tekst (geen em-dashes) |
| `site_export.py` | Koppeling met `ebike-data.ts` |
| `cli.py` | `networks, seed, sync, plan, apply, status, links, export-site, pack, export-csv` |

### Open TODO's (docs achter login)
- Impact: endpoint van de Product Marketplace (niet-gejoinde merken).
- CJ: deeplink-formaat naar willekeurige product-URL's.
- AvantLink: AssociationFeed-parameters (lijst van merchants/status).
- FlexOffers: auth-header, HTTP-methodes en parameternamen van `advertiserTerms`/`applyAdvertiser`, plus het antwoordformaat van `/advertisers`.
- Amazon: Creators API (pas relevant na 10 verkopen in 30 dagen).
