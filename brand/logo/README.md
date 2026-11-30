# Logo BestBikeForMe

Gekozen op 2026-11-30: **logo B, Road Sign** (fiets op een gele ruit, woordmerk in kapitalen op twee regels).
Alle varianten en de merkgids staan op het canvas: https://claude.ai/artifact/Kj3w5hRFbHcwxZaQNDpkqz

| Bestand | Gebruik |
|---|---|
| `bbfm-logo.svg` | Hoofdlogo op Concrete of wit |
| `bbfm-logo-dark.svg` | Op Asphalt of andere donkere vlakken |
| `bbfm-logo-mono.svg` | Eén kleur (Asphalt), voor op geel |
| `bbfm-logo-stacked.svg` | Gestapeld: ruit boven, tekst op één regel |
| `bbfm-mark.svg` | Alleen de ruit, vanaf 64 px |
| `bbfm-favicon.svg` | Favicon en kleine iconen (16 tot 48 px): dikkere lijnen, minder detail |
| `bbfm-avatar.svg` | Profielfoto social (512 x 512, ook goed bij een ronde uitsnede) |

- De tekst is omgezet naar paden (Bricolage Grotesque, 800, breedte 75, opsz 54). Er is dus geen lettertype nodig.
- Kleuren: Center line `#FFC20E`, Asphalt `#1D2125`, Concrete `#EFEEEA`.
- Vrije ruimte: minimaal de hoogte van de letter B aan elke kant. Lockup minimaal 96 px breed; daaronder alleen de ruit.
- Op de site (2026-11-30): `harkuhh/components/shell/Wordmark.tsx` (ruit inline, tekst als live letter), `harkuhh/app/icon.svg` (= bbfm-favicon.svg), `harkuhh/app/apple-icon.png` (180 px, uit bbfm-avatar.svg) en `harkuhh/app/opengraph-image.png` (bron: `brand/og/`).
