# BestBikeForMe video (Remotion)

Data-motion video's in de stijl **The Inspection**: geen personage, het bewijs speelt de hoofdrol en Dylans stem is de gids. Het vaste beeldmerk is het inspectielabel met dezelfde drie oordelen als op de site: *Checked*, *Worth knowing*, *Not verified*. Zie het plan "Contentstrategie BestBikeForMe" (sectie Videostijl).

## Gebruik

```powershell
npm install
npm run studio        # live voorbeeld in de browser, props aanpassen
npm run render:demo   # out/claim-demo.mp4 (demo met verzonnen getallen)
```

Een echte video maken:

1. Kopieer `src/data/claim-demo.json` naar een nieuw bestand, bijvoorbeeld `src/data/range-dyu-c9.json`.
2. Vul alleen getallen in die een bron hebben (handleiding, merkpagina, goedgekeurde Owner Reports) en zet `"sample": false`.
3. Spreek de voice-over in (zie hieronder), zet het bestand in `public/voiceover/` en vul `"voiceover": "voiceover/range-dyu-c9.mp3"`.
4. Zet `seconds` per scene op de lengte van jouw opname.
5. Render: `npx remotion render src/index.ts ClaimVsChecked out/range-dyu-c9.mp4 --props=src/data/range-dyu-c9.json`

## Voice-over inspreken

**Opstelling (geen aankoop nodig om te beginnen):** telefoon met de standaard recorder-app, 20 cm van je mond, iets naast je mond zodat je niet in de microfoon blaast. Neem op in een kleine ruimte met zachte spullen (een kast met kleren, of onder een dekbed): dat dempt galm meer dan een duurdere microfoon. Later eventueel een USB-microfoon.

**Werkwijze:**

1. Lees het script twee keer hardop voordat je opneemt.
2. Neem per scene een aparte zin op, met 1 seconde stilte ervoor en erna. Gaat het fout, begin de zin opnieuw; knippen kan later.
3. Praat rustiger dan je denkt: ongeveer 150 woorden per minuut. Je doelgroep is 50-plus.
4. Exporteer als mp3 of wav. Meet per scene de lengte en zet die in `seconds`.
5. Je accent is geen probleem. Zeg in de eerste video's een keer wie je bent: dat is de echte, benoemde auteur die het vertrouwen draagt.

**Voorbeeldscript bij de demo (22 sec, placeholder-getallen):**

| Scene | Sec | Tekst |
| --- | --- | --- |
| Hook | 5 | "The box says sixty miles. But read the fine print: that's a light rider, on flat ground, in the lowest assist." |
| Data | 9 | "Owners who weigh more and ride normal roads get about thirty-one. That's half the claim. Our verdict: worth knowing." |
| Reward | 4 | "Rule of thumb: heavier rider or hills? Plan on far less than the box." |
| CTA | 4 | "Want the bikes that fit your body and your budget? Take the sixty-second Fit Check. Link below." |

## Regels

- Elke video heeft een eigen bevinding; de template is de vorm, niet de inhoud (YouTube-beleid tegen massaproductie).
- We zeggen nooit "I tested" als we de fiets niet hebben gereden. We zeggen wat de handleiding of eigenaren zeggen.
- Disclosure over affiliatelinks staat in de videobeschrijving en wordt in de voice-over genoemd als er een link in de beschrijving staat.
- Remotion is gratis voor teams tot 3 personen, ook commercieel.

## Bestanden

- `src/ClaimVsChecked.tsx`: franchise Claimed vs. Checked, 1080x1920, lengte volgt uit `seconds`
- `src/Verdict.tsx`: het inspectielabel en de drie oordeel-iconen
- `src/brand.ts`: kleuren en lettertypes van de site
- `src/data/`: een JSON-bestand per video
- `public/voiceover/`: opnames
