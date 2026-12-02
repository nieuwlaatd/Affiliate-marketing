# Catalogusfix: links naar Europese winkels (30 november 2026)

**65 actieve fietsen van DYU, SAMEBIKE, DUOTTS en ENGWE stuurden Amerikaanse bezoekers naar een Europese webwinkel of naar een product dat niet meer bestaat. 20 links wijzen nu naar de Amerikaanse winkel, 35 fietsen staan op `available = false` (de pagina blijft bestaan met een "no longer available"-melding), 10 stonden al op unavailable.** Script: `harkuhh/scripts/fix-eu-store-links-2026-11-30.ts`. Back-up van alle 77 rijen van deze merken vooraf: `research/backups/ebikes-before-fix-2026-11-30.json`.

## Bewijs per winkel

Gecontroleerd via de openbare Shopify-`meta.json` van elke winkel op 30 november 2026.

| Winkel | Valuta | Verzendt naar de VS | Besluit |
| --- | --- | --- | --- |
| dyucycle.com | EUR | Nee | VS-versie gezocht in us.dyucycle.com |
| duotts.com | EUR | Nee | Geen VS-winkel gevonden; alles unavailable |
| engwe.com | EUR | Nee | VS-versie gezocht in us.engwe.com |
| samebike.com | EUR | Ja, maar met EU-specs en retour naar Polen | VS-versie gezocht in us.samebike.com |
| us.dyucycle.com, us.samebike.com, us.engwe.com | USD | Ja | Doel van de nieuwe links |
| eunorau-ebike.com, vtuviaebike.com, velowave.com | USD | Ja | Geen wijziging nodig |

## Wat er veranderd is

| Merk | Naar VS-winkel | Unavailable gezet | Al unavailable |
| --- | --- | --- | --- |
| DYU | M20 (ander model in de VS: 750 W, 28 mph, nu klasse 3, $849), D3F | A5, A1F Pro, C5, Stroll 1 (404); C9, T1, C2, C6 (alleen EU) | |
| SAMEBIKE | CY20, CY20 Pro, LO26 Plus, RS-A02 Pro, RS-A02 Plus, M20, M20-III, RS-A08-II, STORM, CREST (prijzen op de VS-actieprijs van 30 nov gezet) | RS-A07, EBE2 (404); 20LVXD30-II, C05 Pro, LOTDM200-II, LO26-II-YD, SY26-II, XD26-II, RS-A01 Pro, RS-A01 MEN, RS-A01 Plus (alleen EU) | YINYU14 |
| ENGWE | Engine Pro 2.0, E26, T14, L20, M20, EP-2 Pro, X20/X24/X26 (naar X26), LE20 (prijzen niet aangepast) | EP-2 3.0 Boost, EP-2 Boost, L20 3.0 Boost, L20 3.0 Pro, Engine Pro 3.0 Boost | N1 Air, P20, P275 Pro, P275 ST, P275 SE, M1, L20 Boost, Engine X, N1 Pro |
| DUOTTS | | Alle 11 modellen | |

Plus: payload DUOTTS C29 Lite gecorrigeerd naar 330 lb (150 kg op de productpagina). Catalogus-snapshot opnieuw gemaakt (`npm run catalog:snapshot`).

## Nog te doen

- [ ] **GoAffPro (Dylan):** in het dashboard nakijken bij welke winkel de ref-codes van DYU (`n2s1jiavyb`), SAMEBIKE (`ylbjvzes`) en ENGWE horen. Hoort een code bij de EU-winkel, dan telt hij in de VS-winkel waarschijnlijk niet: aanmelden bij het affiliateprogramma van de VS-winkel en de nieuwe code in `harkuhh/lib/ebike-data.ts` zetten.
- [ ] **DUOTTS (Dylan):** vragen of er een Amerikaanse winkel of verzending naar de VS komt. Zo niet, het programma laten rusten.
- [x] ENGWE-prijzen meten in de VS-winkel. Gemeten 2026-12-02: de catalogusprijzen kloppen, op twee na: X26 vanaf $1.499 (catalogus $1.599) en L16 $649 tot $999 naar uitvoering (catalogus $849). **Groter punt: 10 van de 12 ENGWE-fietsen zijn uitverkocht** (LE20, E26, Engine Pro 2.0, X26, M20, EP-2 Pro, L20, T14, Y600, Y400). Alleen L16 en Ease 2 Pro zijn te koop. Nog niet aangepast in Supabase: wacht op akkoord (op `available = false` zetten, of laten staan tot de voorraad terug is).
- [x] Na Cyber Monday de SAMEBIKE-prijzen opnieuw meten. Gemeten 2026-12-02: alle 9 gevonden prijzen zijn gelijk aan de catalogus, de actie loopt nog. **SAMEBIKE M20 geeft een 404** in de VS-winkel (het product staat niet meer in `products.json`; M20-III bestaat wel). DYU D3F kost $479 (catalogus $499). Nog niet aangepast in Supabase: wacht op akkoord.
- [x] **Toegepast op 2026-12-02 (akkoord Dylan):** de 10 uitverkochte ENGWE-fietsen en de SAMEBIKE M20 staan op `available = false`. Voorraad vlak voor de wijziging opnieuw gemeten, zelfde uitkomst. Back-up van de 11 rijen: `research/backups/ebikes-before-stock-fix-2026-12-02.json`. Leverbaar nu: 370 van 427 (ENGWE 2, SAMEBIKE 9). Terugzetten zodra de voorraad terug is: `available = true` voor de slug, daarna `npm run catalog:snapshot`. De prijzen van ENGWE L16 en DYU D3F zijn nog niet aangepast.
- [x] **Dagelijkse voorraad- en prijscheck gebouwd (2026-12-02):** `lib/catalog-sync.ts`, Vercel-cron om 13:00 UTC, logboek in `catalog_sync_log`. Eerste run met de hand toegepast: 247 van 381 fietsen gemeten, 55 wijzigingen (14 op niet-leverbaar, 41 prijzen, waaronder ENGWE L16 naar $649 en DYU D3F naar $479). Leverbaar daarna: 356 van 427. Niet gemeten: winkels zonder Shopify (Tern, Trek, Specialized, Ride1Up, Cannondale, Gazelle, Yuba, Benno, Brompton, Giant, Liv, Urban Arrow) en twee die het verzoek blokkeren (Addmotor, Sixthreezero). Bekende grenzen: een fiets met een eigen pagina per kleur gaat uit als die ene kleur op is (Lectric XP Lite2), en een winkel die een nieuw model op dezelfde URL zet, levert de prijs van het nieuwe model (Eunorau SPECTER-S 3.0 is in de winkel nu de 4.0).
- [x] Ref-codes getest (2026-12-02): zie `research/affiliate-funnel-audit.md` paragraaf 2.4. DYU en SAMEBIKE worden door hun VS-winkel niet herkend.
- [ ] Nieuwe VS-modellen die nog niet in de catalogus staan, overwegen: DYU M26, C5 Lite, C7 Lite, X1 mini, UX-BMX; SAMEBIKE VOYAGER, APEX; ENGWE L20 2.0, L20 3.0, M20 3.0, EP-2 3.0, Eagle.

## Terugdraaien

De back-up bevat de volledige rijen van vóór de fix. Per rij `affiliate_url`, `price`, `price_usd`, `bike_class`, `max_speed_mph`, `max_weight` en `available` terugzetten vanuit `research/backups/ebikes-before-fix-2026-11-30.json`.
