# OfferteFlow audit — OfferteStraat

Prototype van **OfferteStraat** (Visser & Visser): van lead via bedrijfspresentatie,
calculatie en offerte naar opdrachtbevestiging en onboarding. Statische webapp
(HTML/CSS/JavaScript, geen build-stap). Overgenomen uit het Claude-artifact
"OfferteStraat — Visser & Visser".

## Lokaal draaien

```powershell
node tools/serve.mjs 8080
```

Open daarna http://localhost:8080. Direct `index.html` openen werkt meestal ook,
maar een lokale server is betrouwbaarder.

## Structuur

| Pad | Inhoud |
| --- | --- |
| `index.html` | Opmaak van alle schermen |
| `css/app.css` | Styling (huisstijlkleuren als CSS-variabelen in `:root`) |
| `js/app.js` | Alle applicatielogica |
| `js/vva-assets.js` | Huisstijl-assets uit het VV013-template (afbeeldingen/SVG als data-URI's, object `VVA`) |
| `js/vv-serif-font.js` | Laadt het VV Serif-font en huisstijlvormen |
| `fonts/` | IBM Plex Sans (OFL-licentie, zie `IBM-Plex-LICENSE.txt`) |
| `assets/logo-vv.png` | Logo in de sidebar |
| `tools/split-artifact.mjs` | Splitst een gedownloade artifact-HTML opnieuw op in deze bestanden |
| `tools/serve.mjs` | Minimale lokale webserver |

## Opnieuw importeren uit het artifact

Download de artifact-HTML en draai:

```powershell
node tools/split-artifact.mjs pad\naar\download.html
```

Dit overschrijft `index.html`, `css/`, `js/`, `fonts/ibm-plex-sans-*.woff2` en `assets/logo-vv.png`.

> Let op: VV Serif, het logo en de foto's in `js/vva-assets.js` zijn huisstijlmateriaal
> van Visser & Visser. Houd deze repository privé.
