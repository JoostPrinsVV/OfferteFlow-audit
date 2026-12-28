// Splitst een gedownloade OfferteStraat-artifact (één groot HTML-bestand met
// ingebedde fonts en afbeeldingen) op in een omgeving per discipline:
//   <discipline>/index.html, <discipline>/css/app.css, <discipline>/js/app.js
// plus gedeelde bestanden in shared/:
//   shared/js/vva-assets.js, shared/js/vv-serif-font.js,
//   shared/fonts/ibm-plex-sans-*.woff2 en shared/assets/logo-vv.png
//
// Gebruik:  node tools/split-artifact.mjs <pad-naar-download.html> <discipline>
//           discipline: accountancy | audit
//
// Let op: dit overschrijft de bestanden van die discipline. Wijzigingen die je
// daar sindsdien hebt gemaakt, gaan verloren (git laat het verschil zien).
//
// Het script controleert de verwachte structuur en stopt bij afwijkingen,
// zodat een gewijzigde artifact niet stilletjes verkeerd wordt opgesplitst.

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { eenRegels } from './een-regels.mjs';

const DISCIPLINES = { accountancy: 'Accountancy', audit: 'Audit' };

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const [src, disc] = process.argv.slice(2);
if (!src || !DISCIPLINES[disc]) {
  console.error('Gebruik: node tools/split-artifact.mjs <download.html> <' + Object.keys(DISCIPLINES).join('|') + '>');
  process.exit(1);
}
const label = DISCIPLINES[disc];

let html = readFileSync(src, 'utf8');
const fail = (msg) => { console.error('FOUT: ' + msg); process.exit(1); };
const out = (rel, data) => {
  const p = join(root, rel);
  mkdirSync(dirname(p), { recursive: true });
  writeFileSync(p, data);
  console.log('geschreven', rel, typeof data === 'string' ? data.length + ' tekens' : data.length + ' bytes');
};
const replaceOnce = (s, find, repl, what) => {
  if (!s.includes(find)) fail(what + ' niet gevonden');
  return s.replace(find, repl);
};

// 1. Sandbox-wrapper van claude.ai verwijderen (eerste regel + afsluitende </body></html>).
const docStart = html.indexOf('<!DOCTYPE html>');
const docEnd = html.lastIndexOf('</html>', html.lastIndexOf('</body></html>') - 1);
if (docStart < 0 || docEnd < 0) fail('kon het eigenlijke document niet vinden');
html = html.slice(docStart, docEnd + '</html>'.length) + '\n';

// 2. Titel per discipline.
html = html.replace(/<title>[^<]*<\/title>/, `<title>OfferteStraat ${label} — Visser &amp; Visser</title>`);

// 3. CSS (het eerste <style>-blok in <head>) naar <discipline>/css/app.css; IBM Plex-fonts naar shared/fonts/.
const styleRe = /<style>\n([\s\S]*?)<\/style>\n<\/head>/;
const sm = html.match(styleRe);
if (!sm) fail('style-blok in head niet gevonden');
let css = sm[1];
const plexRe = /@font-face\{font-family:'IBM Plex Sans';src:url\(data:font\/woff2;base64,([A-Za-z0-9+/=]+)\) format\('woff2'\);font-weight:(\d+);font-style:normal;\}/g;
let nFonts = 0;
css = css.replace(plexRe, (_, b64, w) => {
  nFonts++;
  out(`shared/fonts/ibm-plex-sans-${w}.woff2`, Buffer.from(b64, 'base64'));
  return `@font-face{font-family:'IBM Plex Sans';src:url('../../shared/fonts/ibm-plex-sans-${w}.woff2') format('woff2');font-weight:${w};font-style:normal;font-display:swap;}`;
});
if (nFonts !== 3) fail(`verwachtte 3 IBM Plex-fonts, vond ${nFonts}`);
if (css.includes('base64,')) fail('er staat nog base64 in de CSS');
css += `
/* Wisselen tussen disciplines (toegevoegd door tools/split-artifact.mjs) */
.disc-switch{display:flex;align-items:center;gap:8px;margin:0 20px 14px;padding:7px 10px;border:1px solid rgba(255,255,255,.18);border-radius:8px;color:rgba(255,255,255,.78);font-size:12px;text-decoration:none;}
.disc-switch:hover{color:#fff;border-color:rgba(255,255,255,.45);}
.disc-switch svg{width:13px;height:13px;flex-shrink:0;}
`;
out(`${disc}/css/app.css`, css);
html = html.replace(styleRe, '<link rel="stylesheet" href="css/app.css">\n<link rel="stylesheet" href="../shared/css/basis.css">\n<link rel="stylesheet" href="../shared/css/vv-2026.css">\n<link rel="stylesheet" href="../shared/css/ui.css">\n<link rel="stylesheet" href="../shared/css/calc-gids.css">\n<link rel="stylesheet" href="../shared/css/klantpagina.css">\n<script src="../shared/js/lock.js"></script>\n</head>');   // incl. huisstijl 2026 en pincodeslot

// 4. Sidebar-logo (PNG) naar shared/assets/.
const logoRe = /<img src="data:image\/png;base64,([A-Za-z0-9+/=]+)"/;
const lm = html.match(logoRe);
if (!lm) fail('sidebar-logo niet gevonden');
out('shared/assets/logo-vv.png', Buffer.from(lm[1], 'base64'));
html = html.replace(logoRe, '<img src="../shared/assets/logo-vv.png"');

// 5. Sidebar: discipline tonen en link naar de keuzepagina.
html = replaceOnce(html,
  '<div class="name">OfferteStraat</div>\n      <div class="sub">Visser &amp; Visser</div>',
  `<div class="name">OfferteStraat</div>\n      <div class="sub">${label}</div>`,
  'merknaam in sidebar');
html = replaceOnce(html,
  '  </div>\n  <nav class="nav">',
  '  </div>\n  <a class="disc-switch" href="../index.html" title="Terug naar de startpagina"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M15 18l-6-6 6-6"/></svg>Startpagina</a>\n  <nav class="nav">',
  'begin van de navigatie');

// 6. Script: VVA-assets en VV Serif-fontloader naar shared/, rest naar <discipline>/js/app.js.
const scriptRe = /<script>\n([\s\S]*?)<\/script>\n/;
const jm = html.match(scriptRe);
if (!jm) fail('script-blok niet gevonden');
const jsLines = jm[1].split('\n');
const vvaIdx = jsLines.findIndex((l) => l.startsWith('const VVA={'));
const fontIdx = jsLines.findIndex((l) => l.startsWith("(function(){const st=document.createElement('style');st.textContent=\"@font-face{font-family:'VV Serif'"));
if (vvaIdx < 0 || fontIdx !== vvaIdx + 1) fail('VVA-assets of VV Serif-fontloader niet op de verwachte plek');
out('shared/js/vva-assets.js', '/* Huisstijl-assets uit VV013-template (gegenereerd door tools/split-artifact.mjs) */\n' + jsLines[vvaIdx] + '\n');
out('shared/js/vv-serif-font.js', '/* VV Serif-font + huisstijlvormen (gegenereerd door tools/split-artifact.mjs) */\n' + jsLines[fontIdx] + '\n');
jsLines.splice(vvaIdx, 2);
let appJs = jsLines.join('\n');
if (/base64,[A-Za-z0-9+/]{200}/.test(appJs)) fail('er staat nog ingebedde base64 in app.js');
// Lokale opslag per discipline, zodat beide omgevingen op hetzelfde adres elkaars data niet zien.
const nKeys = (appJs.match(/'offertestraat\./g) || []).length;
if (!nKeys) fail('geen localStorage-sleutels gevonden');
appJs = appJs.replaceAll("'offertestraat.", `'offertestraat.${disc}.`);
appJs = eenRegels(appJs);   // eenmalige kosten instelbaar via het variabelenoverzicht
appJs = appJs.replaceAll("collection('calculaties')", `collection('${disc}_calculaties')`).replaceAll("collection('bevindingen')", `collection('${disc}_bevindingen')`);   // eigen collecties per discipline in de gedeelde opslag
appJs = appJs.replaceAll('OfferteStraat', 'Opmaat');   // de app heet Opmaat
// Het meldformulier is voor testers: dat moet uit de teksten blijken.
appJs = appJs.replace('<h2>Bevinding melden</h2>', '<span class="fb-tag">Testomgeving</span><h2>Testbevinding melden</h2><div class="fb-note"><b>Dit formulier is voor testers van Opmaat.</b> Meld hier wat in de app niet werkt, onduidelijk is of beter kan. Je melding gaat naar het ontwikkelteam, niet naar een klant of collega.</div>')
  .replaceAll('>Versturen<', '>Testbevinding versturen<').replace(/(?<!Test)Bevinding melden/g, 'Testbevinding melden');
out(`${disc}/js/app.js`, appJs);
html = html.replace(scriptRe,
  '<script src="../shared/js/vva-assets.js"></script>\n' +
  '<script src="../shared/js/vv-serif-font.js"></script>\n' +
  '<script src="js/app.js"></script>\n' +
  (disc === 'accountancy' ? '<script src="../shared/js/seed.js"></script>\n<script src="../shared/js/app-extra.js"></script>\n<script src="../shared/js/staat.js"></script>\n<script src="../shared/js/review.js"></script>\n<script src="../shared/js/opties.js"></script>\n<script src="../shared/js/los-offerte.js"></script>\n<script src="../shared/js/calc-gids.js"></script>\n<script src="../shared/js/oc-gids.js"></script>\n<script src="../shared/js/variabelen.js"></script>\n<script src="../shared/js/ui.js"></script>\n<script src="../shared/js/klantpagina.js"></script>\n<script src="../shared/js/deel.js"></script>\n' : ''));   // basismodules, animaties en smalle schermen
html = html.replace('<h1>Prospects</h1>', '<h1>Leads</h1>').replace('<div class="qa-t">Prospects</div>', '<div class="qa-t">Leads</div>');

// Tikfout uit de artifact herstellen: knop "Bedrijfspresentatie delen" bij twee leads.
html = html.replaceAll("go(\\'presentatie\\')", "go('presentatie')");

// Naam en logo van de app: Opmaat.
html = html.replace(/(?<!Test)Bevinding melden/g, 'Testbevinding melden').replaceAll('OfferteStraat', 'Opmaat')
  .replace('<img src="../shared/assets/logo-vv.png" alt="Visser & Visser">', '<img src="../shared/assets/opmaat-wit.svg" alt="Opmaat">')
  .replace('</title>', '</title>\n<link rel="icon" type="image/svg+xml" href="../shared/assets/opmaat.svg">');

if (/base64,[A-Za-z0-9+/]{200}/.test(html)) fail('er staat nog ingebedde base64 in index.html');
out(`${disc}/index.html`, html);
console.log(`Klaar: ${label} (${nKeys} opslagsleutels per discipline gemaakt).`);
