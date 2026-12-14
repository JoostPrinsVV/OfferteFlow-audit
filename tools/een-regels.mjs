/* Maakt de vaste bedragen en grenzen van de eenmalige kosten instelbaar (EEN_REGELS).
   Gedeeld door tools/split-artifact.mjs en als los script: node tools/een-regels.mjs <app.js> */
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

export const EEN_REGELS_PAIRS = [
  ['function calcDefaults(){',
   "/* Eenmalige kosten: bedragen en grenzen. Instelbaar via het variabelenoverzicht. */\nconst EEN_REGELS={onb1:250,onbLaag:500,onbMid:750,onbHoog:1000,grensLaag:7500,grensHoog:15000,maatEnt:10,maatOmzet:25000,inrJR:375,inrSalEnt:300,inrSalMw:30.5};\nfunction calcDefaults(){"],
  ['E.onbAuto=nEnt<=1?250:(R.jaar<7500?500:(R.jaar<=15000?750:1000));',
   'const G=EEN_REGELS;E.onbAuto=nEnt<=1?G.onb1:(R.jaar<G.grensLaag?G.onbLaag:(R.jaar<=G.grensHoog?G.onbMid:G.onbHoog));'],
  ['E.maatwerk=nEnt>10||R.jaar>25000;', 'E.maatwerk=nEnt>G.maatEnt||R.jaar>G.maatOmzet;'],
  ['E.inrJR=375*E.nJR;', 'E.inrJR=G.inrJR*E.nJR;'],
  ['E.inrSal=300*E.nSalEnt+30.5*E.nMw;', 'E.inrSal=G.inrSalEnt*E.nSalEnt+G.inrSalMw*E.nMw;'],
  ["R.out['o-inrJR']=E.nJR+' × € 375 = '+eur(E.inrJR);", "R.out['o-inrJR']=E.nJR+' × '+eur0(G.inrJR)+' = '+eur(E.inrJR);"],
  ["R.out['o-inrSal']=E.nSalEnt+' × € 300 + '+E.nMw+' × € 30,50 = '+eur(E.inrSal);", "R.out['o-inrSal']=E.nSalEnt+' × '+eur0(G.inrSalEnt)+' + '+E.nMw+' × '+eur(G.inrSalMw)+' = '+eur(E.inrSal);"],
];
export function eenRegels(js) {
  if (js.includes('const EEN_REGELS=')) return js;
  for (const [a, b] of EEN_REGELS_PAIRS) {
    if (js.split(a).length !== 2) throw new Error('een-regels: niet precies één keer gevonden: ' + a.slice(0, 50));
    js = js.replace(a, () => b);
  }
  return js;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  for (const f of process.argv.slice(2)) { writeFileSync(f, eenRegels(readFileSync(f, 'utf8'))); console.log('bijgewerkt:', f); }
}
