# OfferteFlow audit — Opmaat

Prototype van **Opmaat** (Visser & Visser), voorheen OfferteStraat: van lead via
bedrijfspresentatie, calculatie en offerte naar opdrachtbevestiging en onboarding.
Statische webapp (HTML/CSS/JavaScript, geen build-stap). Overgenomen uit het
Claude-artifact "OfferteStraat — Visser & Visser".

Het logo staat in `shared/assets/opmaat.svg` (voor lichte achtergronden) en
`shared/assets/opmaat-wit.svg` (voor het donkere verloop). De opslagsleutels in de
browser heten nog `offertestraat.*`, zodat bewaarde calculaties blijven werken.

Er is een omgeving per discipline:

| Omgeving | Status |
| --- | --- |
| `accountancy/` | De app zoals overgenomen uit het artifact |
| `audit/` | Startte als kopie; wordt doorontwikkeld voor Audit |

De startpagina (`index.html`) laat je kiezen. In elke omgeving brengt
"Andere discipline" in de sidebar je terug.

## Lokaal draaien

```powershell
node tools/serve.mjs 8080
```

Open daarna http://localhost:8080. Gebruik de lokale server: de omgevingen
laden gedeelde bestanden uit `shared/`.

## Structuur

| Pad | Inhoud |
| --- | --- |
| `index.html` | Startpagina: keuze van discipline |
| `<discipline>/index.html` | Opmaak van alle schermen van die omgeving |
| `<discipline>/css/app.css` | Styling (huisstijlkleuren als CSS-variabelen in `:root`) |
| `<discipline>/js/app.js` | Applicatielogica van die omgeving |
| `audit/js/audit-config.js` | Audit-instellingen: soorten opdracht, stelsels, standaardtarieven en het value based pricing-model (parameters, categorieën, score guidance) |
| `overzicht/` | Beheerdersdashboard over alle disciplines: offertes per discipline, openstaande workflows en opvolging, en alle testbevindingen. Leest wat de disciplines in de browser bewaren |
| `shared/js/seed.js` | De lijst met disciplines en de demogegevens die zowel de disciplines als het dashboard gebruiken |
| `shared/js/app-extra.js` | Basis voor elke discipline, bovenop `app.js`: meldingen, instellingen, activiteitenlog, klikbare tegels, offertedetail, paginering, opdrachtbevestigingen en onboarding. Wat alleen voor Audit geldt, staat achter `X_AUD` |
| `shared/css/basis.css` | Stijl bij `app-extra.js`: zijpaneel, meldingen, instellingen en tegels |
| `shared/js/staat.js` | Bewaart leads, offertes, opdrachtbevestigingen, onboarding, reviews, meldingen en het logboek in de browser, per discipline. Zorgt ook dat een nieuwe lead in elke keuzelijst van de flow staat |
| `shared/js/deel.js` | Gedeelde opslag als Opmaat als Claude-artifact draait: leads, offertes, opdrachtbevestigingen, onboarding, reviews, logboek en variabelen worden dan gedeeld via de database van de artifact. Lokaal en op GitHub Pages verandert er niets. Regelt ook bevestigen en exporteren binnen een artifact. |
| `shared/js/review.js` | Review en goedkeuring van offertes: aanvragen, beoordelen met toelichting (vier ogen), directiegoedkeuring bij een prijs buiten de bandbreedte, en een blokkade op delen met de klant zonder goedkeuring |
| `shared/js/opties.js` | Interactieve offerte: opties die de relatiebeheerder klaarzet, de keuzepagina in de klantomgeving met een prijs die direct meebeweegt, akkoord op de gekozen samenstelling en een afschrift (PDF) |
| `shared/js/klantpagina.js` en `shared/css/klantpagina.css` | De offerte zoals de klant haar ziet: een interactieve webpagina met secties, een meelopend menu, onderwerpen om doorheen te klikken, een prijsblok met opties, vragen stellen en akkoord. De weergave als document en de PDF blijven beschikbaar |
| `shared/js/calc-gids.js` en `shared/css/calc-gids.css` | De calculatie als geleide invoer: stappen per dienst, controles per stap, voortgang, tussentijds opslaan en een blokkade op de concept-offerte zolang er iets ontbreekt |
| `shared/js/oc-gids.js` | De concept-offerte pagina voor pagina: links het overzicht met de status per pagina, rechts één pagina met de velden, en een knop om na te lopen en door te gaan |
| `shared/js/los-offerte.js` | Regel voor een offerte zonder calculatie: niet in Audit, in Accountancy met toelichting; per lead aan te passen |
| `shared/js/variabelen.js` | Variabelenoverzicht: alle tarieven, opslagen, productprijzen, staffels en keuze-effecten op één pagina. Inzien voor iedereen, wijzigen door de functioneel beheerder; bewaard in de browser en vastgelegd in het logboek |
| `tools/een-regels.mjs` | Maakt de bedragen en grenzen van de eenmalige kosten instelbaar (`EEN_REGELS`); gebruikt door het split-script |
| `shared/js/ui.js` en `shared/css/ui.css` | Beweging (optellende cijfers, processtappen, mijlpalen), smalle schermen (balk bovenaan, uitklapmenu), zoeken over de hele app (Ctrl+K) en lege toestanden. Volgt de instelling "Animaties" en de systeemvoorkeur voor minder beweging |
| `audit/js/audit-offerte.js` | De auditofferte: eigen pagina's en standaardteksten in het Nederlands en Engels |
| `shared/css/vv-2026.css` | Huisstijl 2026 voor alle omgevingen: het verloop, lijnvormen, de ronde hoek linksonder, kopfont en ronde knoppen |
| `shared/assets/vv-golven.png` | Golven-achtergrond uit het presentatietemplate 2026 (afsluitpagina van de offerte) |
| `shared/js/lock.js` | Pincodeslot op alle pagina's. Een drempel, geen beveiliging: zet geen klantdata in de mockup |
| `shared/js/vva-assets.js` | Huisstijl-assets uit het VV013-template (afbeeldingen/SVG als data-URI's, object `VVA`) |
| `shared/js/vv-serif-font.js` | Laadt het VV Serif-font en huisstijlvormen |
| `shared/fonts/` | IBM Plex Sans (OFL-licentie, zie `IBM-Plex-LICENSE.txt`) |
| `shared/assets/logo-vv.png` | Logo |
| `tools/split-artifact.mjs` | Splitst een gedownloade artifact-HTML op in een omgeving |
| `tools/serve.mjs` | Minimale lokale webserver |

Lokaal opgeslagen gegevens (calculaties, testbevindingen, testernaam) hebben per
omgeving een eigen sleutel, bijvoorbeeld `offertestraat.audit.calculaties`.

## Opnieuw importeren uit het artifact

Download de artifact-HTML en draai, per discipline:

```powershell
node tools/split-artifact.mjs pad\naar\download.html accountancy
```

Dit overschrijft de bestanden van die discipline en `shared/`. Doe dit niet
meer voor `audit/` zodra die omgeving is doorontwikkeld, want dan gaan die
wijzigingen verloren.

> Let op: VV Serif, het logo en de foto's in `shared/js/vva-assets.js` zijn
> huisstijlmateriaal van Visser & Visser. Houd deze repository privé.

Toekomstige features staan in de [roadmap](ROADMAP.md).
