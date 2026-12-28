# Opmaat — overdracht voor de AI-functies

Dit document is de opdracht voor het Claude Project waarin de AI-functies van Opmaat worden gebouwd.
Het beschrijft waar alles staat, hoe AI in de app werkt, wat er gebouwd moet worden en welke regels gelden.

## 1. Wat Opmaat is

Opmaat is de offertetool van Visser & Visser: van lead via calculatie en concept-offerte naar een
interactieve offerte voor de klant. Het is een mockup zonder server en zonder klantdata.

- **Broncode:** https://github.com/JoostPrinsVV/OfferteFlow-audit (branch `main`)
- **Zonder AI, met pincode:** https://joostprinsvv.github.io/OfferteFlow-audit/
- **Met AI en gedeelde opslag:** de Claude-artifact "Opmaat — Visser & Visser"
  (https://claude.ai/artifact/2LoKfvoEHHZ8gELL89jCF6, slug `0adcd133-0fed-49d0-b903-a79e572e7b6d`)

De artifact is een kopie van de repository. Na elke wijziging in `main` worden de gewijzigde bestanden
ook naar de artifact gezet, zodat de twee gelijk lopen. Niet meesturen: `tools/`, `README.md`,
`ROADMAP.md`, dit bestand en `.claude/`.

## 2. Hoe de app in elkaar zit

Statische webapp: HTML, CSS en gewone JavaScript, zonder build. Lees `README.md` voor de tabel met
alle bestanden. In het kort:

- `index.html` — startpagina; `audit/` en `accountancy/` — een omgeving per discipline;
  `overzicht/` — beheerdersdashboard over alle disciplines.
- `<discipline>/js/app.js` — de oorspronkelijke app, zo veel mogelijk intact gelaten.
- `shared/js/*.js` — alles wat voor beide disciplines geldt. Nieuwe functies komen hier.
- `audit/js/audit-config.js` en `audit-offerte.js` — alleen Audit.

Werkwijze in de code:

- Scripts delen één globale ruimte. Een bestaande functie breid je uit door haar te omwikkelen:
  `const o=window.fn; window.fn=function(){ const r=o.apply(this,arguments); ...; return r; };`
  Later geladen scripts zijn de buitenste laag. De laadvolgorde staat in `audit/index.html`.
- Wat alleen voor Audit geldt, staat achter `X_AUD`. De discipline is `X_DISC`.
- Opslag in de browser: `xLS.get/set` met sleutels `offertestraat.<discipline>.*`. Die naam blijft zo.
- `tools/split-artifact.mjs` nooit opnieuw draaien voor `audit/`; het overschrijft ontwikkeld werk.
  Wel bijwerken als er een scripttag of vervanging bij komt.
- Lokaal draaien: `node tools/serve.mjs 8080`.

## 3. Hoe AI in de app werkt

AI is alleen beschikbaar als de app als artifact draait. De artifact heeft deze mogelijkheden aangezet:
`sample` (Claude vragen), `db` (gedeelde opslag), `dictation`, `user`, `downloads`.

```js
const sample = window.claude && claude.use ? await claude.use('sample') : null;   // null: knop verbergen
const { text } = await sample(prompt, { onText, signal, modelTier:'default' });
const data = await sample.json(prompt);                                            // antwoord als JSON
```

- Het bestaande voorbeeld is `gsVerwerk()` in `audit/js/app.js` ("Verwerk tot deel 1" bij het
  klantgesprek). Volg dat patroon: knop, stopknop, voortgang, en bestaande tekst pas overschrijven
  na bevestiging.
- Claude onthoudt niets tussen aanroepen: stuur instructie, gegevens en gewenst formaat elke keer mee.
- Antwoorden van Claude zijn tekst, nooit opmaak: zet ze met `textContent` of ontsnap ze.
- De eerste aanroep vraagt de gebruiker om toestemming. Roep AI daarom alleen aan na een klik.
- Fouten: bij `not_granted` de functie verbergen, bij `rate_limited` wachten, nooit in een lus opnieuw proberen.
- Zoeken op het web vraagt `{sample:{webSearch:true}}` in de declaratie en `webSearch:true` per aanroep;
  het antwoord bevat dan `sources`. Afbeeldingen vragen `{sample:{images:true}}`.
  Bestanden van de gebruiker komen via een gewoon bestandsveld; uploads bewaren kan met `assets`.
- Een nieuwe mogelijkheid eerst declareren, daarna pas de code zetten die haar gebruikt.
  De declaratie is altijd de hele lijst; laat de bestaande vijf staan.

Wat een artifact weigert en hoe de app dat nu oplost (zie `shared/js/deel.js`):

- `confirm()` bestaat niet: bevestigen gaat met twee keer klikken.
- Downloads via een link werken niet: gebruik `xDownload()`, dat de downloadfunctie gebruikt.
- `window.print` werkt niet: de PDF van de offerte en het afschrift bestaan alleen op GitHub Pages.
- Verkeer naar andere servers is geblokkeerd; bibliotheken alleen van cdnjs, jsdelivr of unpkg.

## 4. Wat er gebouwd moet worden

Begin met één gedeelde laag, `shared/js/ai.js`: één plek die `sample` ophaalt, knoppen verbergt als AI
er niet is, voortgang en stoppen regelt, fouten afhandelt en elke AI-actie in het logboek zet (`xLog`).
Alle functies hieronder gebruiken die laag. Alles geldt voor Audit en Accountancy, tenzij anders vermeld.

1. **Offerteteksten schrijven, herschrijven en vertalen.** Per pagina van de concept-offerte
   (`shared/js/oc-gids.js`, velden in `OFF.f`) een knop die een voorstel schrijft op basis van het
   gesprek, de calculatie en de basiskeuzes. Ook herschrijven in de V&V-toon en vrije tekst vertalen
   naar het Engels voor de Engelse auditofferte. De gebruiker ziet het voorstel naast de huidige tekst
   en kiest zelf.
2. **Documenten inlezen.** Upload van een jaarrekening, RFP of organogram (pdf, afbeelding, tekst).
   Claude haalt eruit wat de calculatie nodig heeft: omzet, balanstotaal, medewerkers, entiteiten,
   stelsel, groepsstructuur. Per veld tonen wat gevonden is en waar het stond; de gebruiker bevestigt
   per veld. Wat ontbreekt, wordt gericht uitgevraagd. Sluit aan op de stappen in `shared/js/calc-gids.js`.
3. **Voorstel voor de value drivers** (alleen Audit). Per drijver een score van −2 tot +2 met
   onderbouwing en randvoorwaarde, op basis van gesprek en documenten. Het is een voorstel: de
   gebruiker neemt per drijver over of niet. De prijs blijft uit de rekenregels komen.
4. **Review-assistent.** In het reviewpaneel (`shared/js/review.js`) een knop die de hele offerte
   naleest: bedragen die afwijken van de calculatie, scope die niet past bij de basiskeuzes, beloftes
   zonder dekking in de voorwaarden. De uitkomst komt als aparte lijst naast de vaste signaleringen en
   vervangt ze niet. Dat AI is gebruikt, staat in het verloop van de review.
5. **Prospect scanner.** Nieuwe pagina: zoekprofiel (discipline, regio, branche, omvang, signaal),
   daarna zoekt Claude op het web naar passende bedrijven. Elk resultaat toont de reden en de bronnen
   als link. De gebruiker keurt goed of af; een goedgekeurd bedrijf wordt een lead. Zet er duidelijk bij
   dat het een verkenning is en geen volledige lijst, zolang er geen KvK-koppeling is.
6. **Lead verrijken en opvolgen.** In het leadpaneel (`leadOpen` in `shared/js/app-extra.js`) een
   korte samenvatting van het bedrijf en een voorstel voor de branche. Bij een verzonden offerte een
   concept voor een herinnering, en bij een vraag van de klant een concept voor het antwoord.
   De app verstuurt niets.

Bewust niet bouwen: de prijs laten bepalen door AI, een assistent voor de klant op de offertepagina
(een klant kan niet in de artifact) en automatisch versturen van berichten.

## 5. Regels

- **Geen klantdata.** De mockup bevat alleen verzonnen gegevens. Test AI met verzonnen gesprekken en
  documenten, tot V&V heeft besloten wat naar een AI-dienst mag. Haal documentinvoer en de prospect
  scanner eerst door de AI Value Matrix.
- **Bij zoeken op het web** gaan zoektermen naar externe zoekmachines: geen vertrouwelijke gegevens
  in die prompts.
- **De mens beslist.** AI stelt voor; overnemen is altijd een bewuste handeling, en elke AI-actie
  staat in het logboek.
- **Geen verzonnen feiten.** Een cijfer uit een document toont zijn vindplaats; een bedrijf uit de
  scanner toont zijn bron. Zonder bron geen resultaat.
- **Huisstijl 2026.** Stijl in `shared/css/vv-2026.css`: verloop, dunne lijnvormen, grote ronde hoek
  linksonder, koppen in 'VV Serif', tekst in IBM Plex Sans. Kleuren 101D4E, EF174D, 00B49C, 28899F,
  156F7E, AE3255, 008F8E, F1F8FA. Geen emoji in de interface. Het V&V-logo nooit natekenen of aanpassen.
- **Taal.** Nederlands, je-vorm, eenvoudige taal. Engels alleen in de Engelse auditofferte.
- **Buiten de artifact moet alles blijven werken.** Op GitHub Pages en lokaal is er geen AI: elke
  knop verdwijnt daar, en er mag geen fout ontstaan.
- **Delen en publiceren** van de artifact of de repository doet alleen de eigenaar.

## 6. Wat nog niet getest is

- De knop "Verwerk tot deel 1" in de artifact, sinds de overstap vanaf GitHub.
- Het delen tussen twee echte collega's in de artifact; lokaal is het getest met een nagebootste database.
- Of het beheerdersdashboard (`overzicht/`) in de artifact bij de gedeelde opslag kan.

Begin daarmee: het zijn de aannames waar de AI-functies op bouwen.

## 7. Open punten bij de eigenaar

- De voorbeeldwaarden (toeslagen op uren, optiecatalogus, branches) en de standaardteksten van de
  auditofferte zijn nog niet beoordeeld door Audit.
- Het tabje Klantinformatie draait op vaste voorbeelddata.
- De toekomstige functies staan in `ROADMAP.md`.
