# Open Graph-afbeelding

`og-home.html` is de bron van `harkuhh/app/opengraph-image.png` (1200 x 630), naar het template
"Open Graph 1: Home" op het brand-canvas (https://claude.ai/artifact/Kj3w5hRFbHcwxZaQNDpkqz).
Next.js 16 pakt `app/opengraph-image.png` en `app/opengraph-image.alt.txt` automatisch op als
standaard `og:image` voor elke pagina zonder eigen afbeelding.

Opnieuw renderen (Windows, Edge headless, laadt de lettertypen van Google Fonts):

```powershell
& "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" --headless=new --disable-gpu --hide-scrollbars --window-size=1200,630 --virtual-time-budget=10000 --screenshot="$PWD\harkuhh\app\opengraph-image.png" "file:///$($PWD -replace '\','/')/brand/og/og-home.html"
```

Draai dit vanuit de repo-root en bekijk de PNG voor je commit (koppen in Bricolage Grotesque, geen systeemlettertype).
