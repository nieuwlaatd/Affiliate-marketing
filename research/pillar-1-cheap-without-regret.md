# Pillar 1: Cheap Without Regret (onderzoek)

Gecontroleerd op 30 november 2026 (Cyber Monday: veel prijzen zijn tijdelijke actieprijzen). Ruwe data per fiets: [`pillar-1-bikes.json`](pillar-1-bikes.json).

## Kernbevinding

**Van de 43 e-bikes van $1.000 of minder in onze catalogus claimen er maar 7 UL 2849 op hun eigen productpagina: 4 van Lectric en 3 van Heybike.** Voor geen enkele hebben we al een openbaar certificaat gezien; we hebben dus "claimed", nog niet "checked". De andere 36 noemen geen UL-certificering. Twee merken tonen alleen het Europese CE-keurmerk (EN 15194), dat in de VS niets zegt over brandveiligheid volgens UL.

Tweede bevinding: **betrouwbaar onder $1.000 betekent vaak wachten op een actie.** De Heybike Mars 3.0 en Ranger S 2.0 kosten normaal $1.199 en de Lectric XP4 $1.325; alleen nu zitten ze op $999 of minder. Dat is precies het argument voor de prijsalerts op de shortlist.

Derde bevinding (voor ons zelf): **25 van de 43 affiliatelinks lekten.** 19 stuurden een Amerikaanse bezoeker naar een Europese webwinkel in euro's, met Europese specs (250 W, 25 km/h) en soms een garantie die alleen in de EU en het VK geldt. 6 links gaven een 404. Opgelost op 30 november, samen met hetzelfde lek in de rest van de catalogus: zie [`catalog-fixes-2026-11-30.md`](catalog-fixes-2026-11-30.md).

## Methode

- Catalogus: alle actieve fietsen met `price_usd <= 1000` in Supabase (43).
- Per fiets de live productpagina (Shopify-product-JSON en de HTML) gelezen op prijs, payload, UL-tekst en klasse. Eerst de Amerikaanse winkel van het merk, anders de link uit de catalogus.
- Per merk de garantie- en retourpagina gelezen.
- CPSC: de volledige recall-lijst en waarschuwingslijst doorzocht op alle 8 merknamen (waarschuwingslijst bijgewerkt tot 12 november 2026).
- Niet gedaan: certificaatdatabases (UL Product iQ vraagt een account) en de Amerikaanse modellijsten van DYU en SAMEBIKE (rate-limited). Staat bij open punten.

## Merken: Trust Score

Vier controleerbare punten, elk 1 punt: (1) UL 2849 geclaimd op de productpagina, (2) minstens 2 jaar garantie op motor en accu, (3) aantoonbare Amerikaanse aanwezigheid (Amerikaanse winkel in dollars plus Amerikaans adres, warehouse of servicenetwerk), (4) geen CPSC-waarschuwing. Retourkosten tellen niet mee in de score, maar staan erbij omdat ze het verschil maken bij spijt.

| Merk | UL 2849 op pagina | Garantie motor/accu | Wat terugsturen kost (geen defect) | VS-aanwezigheid | CPSC | Score |
| --- | --- | --- | --- | --- | --- | --- |
| Heybike | Ja, badge "TÜV certified, in accordance with UL 2849" (op elke pagina gelijk) | 2 jaar ([bron](https://www.heybike.com/pages/warranty)) | $200 verzending, na dag 14 plus 20% restocking ([bron](https://www.heybike.com/policies/refund-policy)) | Heybike, Inc., winkel in USD | Geen | 4/4 |
| Lectric | Ja, "Certified to UL 2849", accu UL 2271 | 1 jaar | Niet gecontroleerd | Phoenix (AZ), Service Partner Network | Recall-alert remschijfklauwen 2023, geen waarschuwing | 3/4 |
| Fiido | Nee (D3 Pro) | 24 maanden ([bron](https://fiido.com/pages/warranty-policy)) | Geopend: 30% waardevermindering plus $100 retour ([bron](https://fiido.com/policies/refund-policy)) | Winkel in USD, "warehouses in the US" | Geen | 3/4 |
| ENGWE (US) | Nee | 12 maanden ([bron](https://us.engwe.com/pages/warranty)) | $300 verzending niet terug, plus tot $300 restocking ([bron](https://us.engwe.com/policies/refund-policy)) | City of Industry (CA), dealers | Geen | 2/4 |
| Walfisk | Nee | 1 jaar, accu 6 maanden ([bron](https://walfiskebike.com/pages/warranty)) | 15 tot 20% plus verzending, binnen 14 dagen ([bron](https://walfiskebike.com/policies/refund-policy)) | "Ship from USA", Amerikaans nummer | Geen | 2/4 |
| DYU | Nee | 2 jaar (EU-pagina, [bron](https://dyucycle.com/pages/warranty)) | EU: €200 (VS niet gecontroleerd) | Aparte VS-winkel bestaat, maar onze links gaan naar de EU-winkel | Geen | 2/4 |
| SAMEBIKE | Nee | Motor en accu 1 jaar, frame 3 ([bron](https://www.samebike.com/pages/warranty-policy)) | $100 tot $300 naar gewicht, plus handling en verpakking, retouradres Polen ([bron](https://www.samebike.com/policies/refund-policy)) | Aparte VS-winkel bestaat, onze links gaan naar de EU-winkel | Geen | 1/4 |
| DUOTTS | Nee, alleen CE | Elektrisch 1 jaar, alleen EU en VK ([bron](https://duotts.com/pages/warranty-policy)) | Klant betaalt retour ([bron](https://duotts.com/policies/refund-policy)) | Geen; euro-winkel | Geen | 1/4 |

CPSC-bronnen: [recall-lijst](https://www.cpsc.gov/s3fs-public/recall-data/recalls_recall_listing.csv) en [waarschuwingslijst](https://www.cpsc.gov/s3fs-public/recall-data/product_safety_warning_listing.csv). Ter vergelijking: Rad Power Bikes kreeg in november 2025 een CPSC-waarschuwing voor 31 brandmeldingen ([CPSC](https://www.cpsc.gov/Warnings/2026/CPSC-Warns-Consumers-to-Immediately-Stop-Using-Batteries-for-E-Bikes-from-Rad-Power-Bikes-Due-to-Fire-Hazard-Risk-of-Serious-Injury-or-Death)).

## De picks: 6 e-bikes onder $1.000 die we zouden vertrouwen

Alleen fietsen die nu te koop zijn, nu $1.000 of minder kosten en UL 2849 claimen. De XP Lite2 voldoet ook maar is uitverkocht.

| Fiets | Nu | Normaal | Payload (pagina) | Snelheid / klasse | Garantie | Let op |
| --- | --- | --- | --- | --- | --- | --- |
| [Lectric XP Lite3](https://lectricebikes.com/products/xp-lite-white-ebike) | $799 | $799 | 275 lb | 20 mph, klasse 1 of 2 | 1 jaar | Enige pick die ook buiten de actie onder $1.000 blijft |
| [Heybike Mars 2.5](https://www.heybike.com/products/mars-2-5) | $899 | $999 | Niet op pagina gevonden | Niet gecontroleerd | 2 jaar | Payload nog bevestigen |
| [Heybike Ranger S 2.0](https://www.heybike.com/products/ranger-s-2-0) | $899 | $1.199 | Niet op pagina gevonden | 28 mph, klasse 3 | 2 jaar | Klasse 3: verboden op veel fietspaden |
| [Lectric XP4 500](https://lectricebikes.com/products/xp-black) | $999 | $1.325 | 330 lb | 28 mph, klasse 1, 2 of 3 | 1 jaar | Alleen in de actie onder $1.000 |
| [Lectric XP4 500 Step-Thru](https://lectricebikes.com/products/xp-step-thru-white) | $999 | $1.325 | 330 lb | 28 mph, klasse 1, 2 of 3 | 1 jaar | Instapframe; alleen in de actie onder $1.000 |
| [Heybike Mars 3.0](https://www.heybike.com/products/mars-3-0) | $999 | $1.199 | 440 lb | Klasse 1, 2 of 3 instelbaar | 2 jaar | Hoogste payload; alleen in de actie onder $1.000 |

Eervolle vermelding "worth knowing": Fiido D3 Pro ($549, 2 jaar garantie, US-warehouses) mist een UL-claim.

## Wat we nog niet kunnen zeggen

- Of de UL 2849-claims van Lectric en Heybike per model met een certificaat te staven zijn. Heybike's badge staat gelijk op elke pagina en noemt afwisselend TÜV en UL als certificeerder. **Actie (Dylan):** beide merken mailen om het certificaatnummer per model; met dat nummer wordt het "checked".
- Lectric's retourvoorwaarden (pagina was rate-limited).
- Payload van Heybike Mars 2.5 en Ranger S 2.0 (staat niet in tekst op de pagina; mogelijk in een afbeelding of de handleiding).
- Of DYU en SAMEBIKE de gelinkte modellen ook in hun VS-winkel verkopen (modellijst was rate-limited).

## Lekken in onze catalogus (conversie)

| Probleem | Aantal | Fietsen | Wat te doen |
| --- | --- | --- | --- |
| Link naar euro-winkel (EUR, EU-specs) | 19 | DYU (5), SAMEBIKE (12), DUOTTS (2) | Opgelost: VS-versie gelinkt waar die bestaat, anders unavailable. GoAffPro-codes voor de VS-winkels nog nakijken |
| Dode link (404) | 6 | DYU A5, A1F Pro, C5, Stroll 1; SAMEBIKE RS-A07, EBE2 | Opgelost: unavailable. (De Ride1Up Portola leek eerst dood, maar dat was een fout in onze controle: Ride1Up gebruikt `/product/` in plaats van `/products/`. De link is goed.) |
| Boven $1.000 geraakt | 1 | ENGWE EP-2 3.0 Boost, nu $1.299 | Prijs bijwerken |
| Prijs verschilt van catalogus | 4 | SAMEBIKE CY20 ($559), ENGWE L16 ($649), DYU D3F ($479), ENGWE T14 ($599) | Actieprijzen; na de actie opnieuw meten |
| Payload fout | 1 | DUOTTS C29 Lite: 150 kg (330 lb) op de pagina, 286 lb in de catalogus | Corrigeren |

De UL-velden (`battery_cert`, `battery_cert_source`, `payload_source`) bestaan nog niet in Supabase, terwijl de site ze verwacht. Na een migratie kan deze data er direct in: Lectric en Heybike als `claimed` met bron, de rest als `none-found`.

## Gevolg voor de affiliate-kant

De eerlijke picks zijn Lectric en Heybike: precies de merken waar we nog niet aan verdienen. De merken waar we wel aan verdienen (GoAffPro: DYU, SAMEBIKE, DUOTTS, Walfisk, ENGWE) scoren 1 tot 2 van 4. Dat is de keuze die het vertrouwen opbouwt. Daarom:

1. **Heybike via Awin nu aanvragen** (P1 in `affiliate_tools/RESEARCH.md`, lage drempel).
2. **Lectric via Impact aanvragen** zodra de pillar live staat; de pagina zelf is dan het bewijs van relevant verkeer.
3. Tot die tijd linken de picks direct naar de merkpagina, zonder commissie. Zo staat het ook in de disclosure.

## Video's uit deze data (franchise Claimed vs. Checked en Trust Score)

| Hook | Bevinding | Bron |
| --- | --- | --- |
| "We checked 43 e-bikes under $1,000. Only 7 even claim UL 2849." | 7 van 43, alleen Lectric en Heybike | Deze notitie |
| "This $999 e-bike costs $1,199 next week." | Mars 3.0, Ranger S 2.0, XP4 alleen in de actie onder $1.000 | Productpagina's |
| "Changed your mind? Returning this e-bike can cost $300 before you get a cent back." | ENGWE: $300 verzending niet terug plus tot $300 restocking | ENGWE refund policy |
| "Read the battery warranty: 6 months." | Walfisk: 1 jaar fiets, accu 6 maanden pro rata | Walfisk warranty |
| "Same bike, two warranties: 2 years vs 1 year on the battery." | Heybike en Fiido 2 jaar, Lectric, ENGWE, SAMEBIKE 1 jaar | Garantiepagina's |

Bij elke video: merknamen alleen met feiten en bron, geen oordeel over veiligheid zonder bewijs ("no UL claim found", niet "unsafe").
