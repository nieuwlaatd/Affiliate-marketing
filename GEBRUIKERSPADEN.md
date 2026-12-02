# Gebruikerspaden BestBikeForMe (stand 2026-12-01)

Doel: zien welke routes een bezoeker nu kan nemen, waar het tijd kost of onlogisch is, en wat we veranderen.

## 1. Huidige paden

| # | Pad | Stappen | Waar het hapert |
|---|---|---|---|
| A | **Fit Check** (hoofdroute) | Home of menu "Find my e-bike" > 3 vragen (budget, gebruik, jij) > `/fit-check/results` > top 3 kaarten > Check price / Save / Full profile | Precies 3 fietsen (`matchBikes(..., take = 3)` in `lib/fit.ts`). De tekst zegt "X can carry you safely", maar die X fietsen zijn nergens te zien. Geen link naar de rest. |
| B | **Budget-tegel op home** | Home > budget kiezen > Fit Check start bij vraag 2 > zoals A | Prima, kortste route. |
| C | **Browse** | Menu "Browse bikes" > filters (links in de rail, mobiel achter "Filters") > kaart > Save / Compare / profiel | "Match my ride" gebruikt **andere regels** dan de Fit Check (zie 2.1), dus de volgorde wijkt af van de top 3. Wie na de Fit Check "de rest" zoekt, vindt een andere lijst. |
| D | **Bikeprofiel** | Vanuit resultaten, Browse of Saved > `/bikes/[brand]/[model]` > Check price / Save / Compare | Werkt. Twee compare-knoppen (toggle bovenin en link onderin). |
| E | **Compare** | Menu "Compare" > leeg scherm, zoeken of 6 "populaire" fietsen > tabel > Check price / Bike details. Of: Compare-knoppen in Browse/profiel > zwevende balk > `/compare` | Zie 2.3. |
| F | **Saved** | Bookmark-knop op kaart/profiel > teller onderaan de rail (desktop) of in het hamburgermenu (mobiel) > `/saved` > prijsalerts | Zie 2.2. |
| G | **Guides** | Menu "Guides" of home > blogpost > (links naar Fit Check) | Geen probleem voor deze vraag. |
| H | **"Your ride" bijwerken** | Rail-blok "Your ride" (desktop) of chips onder de header (mobiel) > terug naar een Fit Check-stap of `#refine` | Werkt; resultaten updaten live. |

## 2. Knelpunten

### 2.1 Alleen 3 resultaten, de rest is verspreid
- De resultatenpagina toont 3 kaarten; de andere fietsen die de checks halen zijn onzichtbaar.
- De enige plek voor "meer" is Browse, maar daar gelden andere regels:
  - payload-marge 1.1 in Browse tegen `SAFETY_MARGIN` in de Fit Check;
  - Browse laat fietsen met **onbekend** draagvermogen door, de Fit Check niet;
  - Browse kent geen ondergrens van het budget, de Fit Check wel;
  - de Fit Check zet een fiets met geverifieerde accu bovenaan, Browse niet.
- Gevolg: andere aantallen, andere volgorde. Dat voelt als "verspreid".

### 2.2 Opslaan is moeilijk te vinden
- Er zijn **twee lijstjes** die op elkaar lijken: Save (bookmark, `/saved`) en Compare (zwevende balk, max 3, eigen opslag). De bezoeker moet het verschil zelf snappen.
- Na opslaan gebeurt er alleen iets aan de knop zelf; geen bevestiging die zegt waar de fiets nu staat.
- Mobiel: de Saved-teller zit achter het hamburgermenu, dus onzichtbaar.
- Op de resultaatkaart staat Save tussen Check price en Full profile, in dezelfde stijl als Full profile.
- Compare kan niet putten uit je opgeslagen fietsen.

### 2.3 Compare is omslachtig
- Leeg begin: zoeken op naam of 6 fietsen gesorteerd op eigen score; je opgeslagen fietsen en je Fit Check-top 3 worden niet aangeboden.
- Lange tabel zonder vaste kop: halverwege weet je niet meer welke kolom welke fiets is.
- Geen "alleen verschillen"; gelijke waarden kosten leeswerk.
- Mobiel: vaste labelkolom van 140px plus 3 kolommen = horizontaal scrollen.
- Scores ("Scores from the spec sheet") staan boven de echte specs, terwijl we niet zelf testen.
- Fietsen staan dubbel (chips bovenin en kolomkoppen), Check price staat alleen helemaal onderaan, Save ontbreekt.
- Eyebrow "Mile 2 · Side by side" zegt een bezoeker niets.

## 3. Doelroute

```
Home > Fit Check (3 vragen) > Resultaten
   Top 3 als grote kaarten
   + "Alle N fietsen die passen, op volgorde" (zelfde regels, compacte rijen)
       elke rij: Save · Compare · prijs
   > 2-3 aangevinkt > Compare (met vaste kop, alleen-verschillen, je checks bovenaan)
   > Check price
Saved = je vaste plek: altijd zichtbaar (ook mobiel), bevestiging bij opslaan,
        en Compare biedt je opgeslagen fietsen met één tik aan.
```

Kortere route: van "ik zie 3 fietsen" naar "ik vergelijk mijn favorieten" zonder naar Browse te hoeven en zonder te zoeken op naam.

## 4. Verbeteringen, verdeeld over sessies

| Sessie | Wat | Bestanden (eigenaar) |
|---|---|---|
| 1. Compare | Snel starten vanuit Saved en Fit Check-top, vaste kolomkop, "alleen verschillen", checks en specs eerst, mobiel zonder zijwaarts scrollen, Save + Check price per kolom bovenin | `app/compare/*`, `components/ShortlistBar.tsx`, `components/CompareButton.tsx`, `lib/shortlist-context.tsx` |
| 2. Volledige ranglijst | Na de top 3 alle passende fietsen op volgorde (compacte rijen met Save en Compare); Browse "Match my ride" gebruikt dezelfde regels als de Fit Check | `lib/fit.ts`, `lib/browse.ts`, `components/fitcheck/ResultsClient.tsx`, `components/fitcheck/ResultCard.tsx`, nieuw component in `components/fitcheck/` |
| 3. Opslaan vindbaar | Bevestiging na opslaan met link naar Saved, Saved-teller zichtbaar in de mobiele header, duidelijkere Save-knop | `components/SaveButton.tsx`, `components/shell/MobileNav.tsx`, `components/shell/RailSaved.tsx`, `components/saved/SavedClient.tsx`, nieuwe toast; enige sessie die `DESIGN.md`, `app/brand/` en `globals.css` aanpast |

Bewust niet gedaan: Save en Compare samenvoegen tot één lijst. Dat raakt opslag en prijsalerts. Eerst kijken of de koppeling (Compare biedt Saved aan) genoeg is.
