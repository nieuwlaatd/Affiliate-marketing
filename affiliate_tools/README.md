# affiliate_tools

Python-tooling om bij affiliate-programma's aangemeld te raken en trackinglinks te maken, **alleen via officiële API's**. Het onderzoek en de onderbouwing staan in [RESEARCH.md](RESEARCH.md).

## Wat het wel en niet doet

| Doet wel | Doet bewust niet |
|---|---|
| Programma's ophalen via officiële API's (Awin, CJ, Rakuten, Impact, PartnerStack) | Accounts aanmaken, formulieren invullen, voorwaarden accepteren |
| Relevantie scoren en een korte, geprioriteerde aanvraaglijst maken | Honderden willekeurige aanvragen afvuren |
| Vooringevulde aanvraagtekst per programma (handmatig plakken) | Browser-automatisering, CAPTCHA's, proxies, scraping |
| Status van aanvragen verversen via API | Endpoints verzinnen: onbekende delen staan als TODO |
| Trackinglinks maken via de linkbuilder-API's | De site (`harkuhh/`) wijzigen |
| Een map exporteren die op `ebike-data.ts` aansluit | |

## Installatie

```powershell
py -m pip install -r affiliate_tools/requirements.txt
```

```powershell
Copy-Item affiliate_tools/.env.example affiliate_tools/.env
```

Vul in `.env` alleen netwerken in waar je al een account hebt. `.env`, de state-database en `output/` staan in `.gitignore`.

## Gebruik (vanuit de repo-root)

```powershell
py -m affiliate_tools networks
```

```powershell
py -m affiliate_tools seed
```

```powershell
py -m affiliate_tools sync
```

```powershell
py -m affiliate_tools plan
```

```powershell
py -m affiliate_tools apply
```

```powershell
py -m affiliate_tools status
```

```powershell
py -m affiliate_tools links --source supabase
```

```powershell
py -m affiliate_tools export-site
```

- `networks`: welk netwerk wat via API kan, en of `.env` gevuld is.
- `seed`: de onderzochte programma's (`data/programs_seed.json`) in de lokale state zetten.
- `sync`: per geconfigureerd netwerk gejoinde en (waar mogelijk) niet-gejoinde programma's ophalen; irrelevante marketplace-programma's worden niet opgeslagen.
- `plan`: kandidaten op volgorde van relevantie.
- `apply`: **standaard dry-run**. Netwerken zonder aanvraag-API (bijna allemaal) komen in `output/application_pack.md` + `.csv`, gesorteerd op prioriteit. `--execute` werkt alleen voor FlexOffers (zodra de TODO-velden ingevuld zijn), vraagt per programma om bevestiging en stopt bij `--max-per-day` (standaard 5).
- `status`: aanvraagstatus verversen via de API.
- `links`: trackinglinks maken voor de fietsen van gejoinde merken (statische catalogus of Supabase, alleen-lezen).
- `export-site`: `output/site_affiliate_map.json` plus een **voorstel** voor `ebike-data.ts` (`proposed_tagging.ts.txt`). Niet toegepast.
- `pack`, `export-csv`: aanvraagpakket of de hele state als CSV.

## Tests

```powershell
py -m pytest affiliate_tools/tests -q
```

Alle adapters draaien in de tests tegen een nep-HTTP-sessie: er gaat geen request naar buiten.

## Handmatige checklist: accounts aanmaken (Dylan zelf)

Eén keer per netwerk, met de hand, in je eigen browser:

1. **Eén account per netwerk.** Nooit een tweede account aanmaken als de eerste wordt afgewezen; mail in dat geval de support.
2. **Echte gegevens.** Naam, adres, betaalgegevens en belastingformulier (als niet-Amerikaan: **W-8BEN**) moeten kloppen met je bank.
3. **Eerlijke verkeerscijfers.** Vul in wat Search Console en je analytics zeggen. Overdrijven is een bekende reden voor afwijzing of latere blokkade.
4. **Promotiemethodes**: content site / reviews / vergelijkingen. Niet aanvinken: coupons, cashback, PPC op merknamen, e-mail.
5. **Site-verificatie** (meta-tag of bestand) via de normale deploy, niet via trucs.
6. **Controleer vooraf** dat de site live heeft: `/affiliate-disclosure` (staat er), privacy policy, contactmogelijkheid, en geen lege of "under construction"-pagina's.
7. **2FA aan**, wachtwoord in je wachtwoordmanager.
8. **API-token** aanmaken met de kleinste scope die nodig is (lezen + trackinglinks) en in `affiliate_tools/.env` zetten. Nooit in git, chat of screenshots.
9. **Voorwaarden lezen** die je accepteert; let op regels over kortingscodes en merknaam-bieden.
10. **Ritme**: per dag een handvol aanvragen, beginnend bij prioriteit 1 in het aanvraagpakket.
