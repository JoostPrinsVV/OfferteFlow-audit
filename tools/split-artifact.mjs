// Splitst een gedownloade OfferteStraat-artifact (één groot HTML-bestand met
// ingebedde fonts en afbeeldingen) op in losse bestanden:
//   index.html, css/app.css, js/app.js, js/vva-assets.js, js/vv-serif-font.js,
//   fonts/*.woff2 en assets/logo-vv.png
//
// Gebruik:  node tools/split-artifact.mjs <pad-naar-download.html>
//
// Het script controleert de verwachte structuur en stopt bij afwijkingen,
// zodat een gewijzigde artifact niet stilletjes verkeerd wordt opgesplitst.

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = process.argv[2];
if (!src) { console.error('Gebruik: node tools/split-artifact.mjs <download.html>'); process.exit(1); }

let html = readFileSync(src, 'utf8');
const fail = (msg) => { console.error('FOUT: ' + msg); process.exit(1); };
const out = (rel, data) => {
  const p = join(root, rel);
  mkdirSync(dirname(p), { recursive: true });
  writeFileSync(p, data);
  console.log('geschreven', rel, typeof data === 'string' ? data.length + ' tekens' : data.length + ' bytes');
};

// 1. Sandbox-wrapper van claude.ai verwijderen (eerste regel + afsluitende </body></html>).
const docStart = html.indexOf('<!DOCTYPE html>');
const docEnd = html.lastIndexOf('</html>', html.lastIndexOf('</body></html>') - 1);
if (docStart < 0 || docEnd < 0) fail('kon het eigenlijke document niet vinden');
html = html.slice(docStart, docEnd + '</html>'.length) + '\n';

// 2. Titel opschonen.
html = html.replace(/<title>[^<]*<\/title>/, '<title>OfferteStraat — Visser &amp; Visser</title>');

// 3. CSS (het eerste <style>-blok in <head>) naar css/app.css; IBM Plex-fonts naar fonts/.
const styleRe = /<style>\n([\s\S]*?)<\/style>\n<\/head>/;
const sm = html.match(styleRe);
if (!sm) fail('style-blok in head niet gevonden');
let css = sm[1];
const plexRe = /@font-face\{font-family:'IBM Plex Sans';src:url\(data:font\/woff2;base64,([A-Za-z0-9+/=]+)\) format\('woff2'\);font-weight:(\d+);font-style:normal;\}/g;
let nFonts = 0;
css = css.replace(plexRe, (_, b64, w) => {
  nFonts++;
  out(`fonts/ibm-plex-sans-${w}.woff2`, Buffer.from(b64, 'base64'));
  return `@font-face{font-family:'IBM Plex Sans';src:url('../fonts/ibm-plex-sans-${w}.woff2') format('woff2');font-weight:${w};font-style:normal;font-display:swap;}`;
});
if (nFonts !== 3) fail(`verwachtte 3 IBM Plex-fonts, vond ${nFonts}`);
if (css.includes('base64,')) fail('er staat nog base64 in de CSS');
out('css/app.css', css);
html = html.replace(styleRe, '<link rel="stylesheet" href="css/app.css">\n</head>');

// 4. Sidebar-logo (PNG) naar assets/.
const logoRe = /<img src="data:image\/png;base64,([A-Za-z0-9+/=]+)"/;
const lm = html.match(logoRe);
if (!lm) fail('sidebar-logo niet gevonden');
out('assets/logo-vv.png', Buffer.from(lm[1], 'base64'));
html = html.replace(logoRe, '<img src="assets/logo-vv.png"');

// 5. Script: VVA-assets en VV Serif-fontloader apart, rest naar js/app.js.
const scriptRe = /<script>\n([\s\S]*?)<\/script>\n/;
const jm = html.match(scriptRe);
if (!jm) fail('script-blok niet gevonden');
const jsLines = jm[1].split('\n');
const vvaIdx = jsLines.findIndex((l) => l.startsWith('const VVA={'));
const fontIdx = jsLines.findIndex((l) => l.startsWith("(function(){const st=document.createElement('style');st.textContent=\"@font-face{font-family:'VV Serif'"));
if (vvaIdx < 0 || fontIdx !== vvaIdx + 1) fail('VVA-assets of VV Serif-fontloader niet op de verwachte plek');
out('js/vva-assets.js', '/* Huisstijl-assets uit VV013-template (gegenereerd door tools/split-artifact.mjs) */\n' + jsLines[vvaIdx] + '\n');
out('js/vv-serif-font.js', '/* VV Serif-font + huisstijlvormen (gegenereerd door tools/split-artifact.mjs) */\n' + jsLines[fontIdx] + '\n');
jsLines.splice(vvaIdx, 2);
const appJs = jsLines.join('\n');
if (/base64,[A-Za-z0-9+/]{200}/.test(appJs)) fail('er staat nog ingebedde base64 in app.js');
out('js/app.js', appJs);
html = html.replace(scriptRe,
  '<script src="js/vva-assets.js"></script>\n' +
  '<script src="js/vv-serif-font.js"></script>\n' +
  '<script src="js/app.js"></script>\n');

if (/base64,[A-Za-z0-9+/]{200}/.test(html)) fail('er staat nog ingebedde base64 in index.html');
out('index.html', html);
console.log('Klaar.');
