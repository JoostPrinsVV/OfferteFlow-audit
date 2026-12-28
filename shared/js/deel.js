/* ===== Opmaat — gedeelde opslag, voor elke discipline =====
   Draait Opmaat als Claude-artifact, dan delen collega's leads, offertes, opdrachtbevestigingen,
   onboarding, reviews, het logboek en de variabelen via de database van de artifact.
   Zonder die database (lokaal, GitHub Pages) verandert er niets: alles blijft per browser.

   Opzet: de bewaarde staat (zie staat.js) is opgedeeld in onderdelen. Elk onderdeel is één
   document in de collectie '<discipline>_staat', met de inhoud als JSON-tekst. Alleen een
   onderdeel dat wijzigt wordt geschreven. Een wijziging van een collega komt direct binnen.
   Het logboek wordt samengevoegd; bij de andere onderdelen wint de laatste wijziging.
   Meldingen en instellingen blijven per persoon. Wordt als laatste script geladen. */

const DL={db:null,col:X_DISC+'_staat',laatst:{},bezig:{},wacht:{},klaar:false,lezen:false,later:null,stil:false};
const DL_SOEPEL=['dashboard','prospects','offertes','opdrachten','onboarding','klanten','klantinfo','bestuur','beheer','variabelen'];

function dlDelen(s){
  return {leads:s.rows.prospectRows||'',offertes:s.rows.offRows||'',ob:JSON.stringify({rows:s.rows.obRows||'',map:s.ob||[]}),
    onb:JSON.stringify(s.onb||{}),klant:JSON.stringify(s.klant||[]),pres:JSON.stringify(s.pres||null),
    log:JSON.stringify(s.log||[]),reviews:JSON.stringify(s.reviews||{}),variabelen:JSON.stringify(xLS.get('variabelen',{}))};
}
function dlLogSamen(a,b){const zien=new Set(),uit=[];
  a.concat(b).forEach(x=>{if(!x)return;const k=x.d+'|'+x.wie+'|'+x.wat;if(zien.has(k))return;zien.add(k);uit.push({d:x.d,wie:x.wie,wat:x.wat});});
  return uit.sort((p,q)=>(q.d-p.d)||String(p.wat).localeCompare(String(q.wat))).slice(0,150);}
function dlBezigMetVeld(){const e=document.activeElement;return !!(e&&/^(INPUT|TEXTAREA|SELECT)$/.test(e.tagName)&&!/checkbox|radio/.test(e.type||''));}

/* ---------- Een wijziging van een collega overnemen ---------- */
function dlNeemOver(delen){
  const s=stSnapshot(),namen=Object.keys(delen);let staat=false,vars=null;
  namen.forEach(n=>{const j=delen[n];
    try{
      if(n==='leads'){s.rows.prospectRows=j;staat=true;}
      else if(n==='offertes'){s.rows.offRows=j;staat=true;}
      else if(n==='ob'){const o=JSON.parse(j);s.rows.obRows=o.rows||'';s.ob=o.map||[];staat=true;}
      else if(n==='onb'){s.onb=JSON.parse(j);staat=true;}
      else if(n==='klant'){s.klant=JSON.parse(j);staat=true;}
      else if(n==='pres'){const p=JSON.parse(j);if(p)s.pres=p;staat=true;}
      else if(n==='reviews'){s.reviews=JSON.parse(j);staat=true;}
      else if(n==='log'){s.log=dlLogSamen(JSON.parse(j),s.log);staat=true;}
      else if(n==='variabelen')vars=JSON.parse(j);
      DL.laatst[n]=j;
    }catch(e){}
  });
  DL.stil=true;
  try{
    if(staat){xLS.set('staat',s);stRestore();try{leadSync();}catch(e){}}
    if(vars&&typeof VR_ALLE!=='undefined'){xLS.set('variabelen',vars);
      VR_ALLE.forEach(it=>{const v=typeof vars[it.id]==='number'&&isFinite(vars[it.id])?vars[it.id]:it.std;if(Math.abs((+it.get()||0)-v)>1e-9)it.set(v);});
      try{calcUpdate();}catch(e){}}
    dlVerfris();
    /* wat er nu staat geldt als gedeeld, ook als het tekenen een rij net anders opmaakt; het logboek niet, dat is samengevoegd */
    const na=dlDelen(stSnapshot());namen.forEach(n=>{if(n!=='log'&&n!=='variabelen')DL.laatst[n]=na[n];});
  }finally{DL.stil=false;}
}
function dlVerfris(){
  const p=xActive();if(!DL_SOEPEL.includes(p)||dlBezigMetVeld()||document.body.classList.contains('xd-open')||document.querySelector('#pv.open'))return;
  try{xEnter(p);}catch(e){}   // alleen opnieuw tekenen: geen sprong naar boven, geen paneel dicht
}
function dlOntvang(snap){
  if(snap.metadata&&snap.metadata.fromCache&&!DL.klaar)return;      // wacht op het antwoord van de server
  const nu=dlDelen(stSnapshot()),over={};
  snap.docs.forEach(d=>{const v=d.data();if(!v||v.v!==ST_V||typeof v.json!=='string')return;
    if(v.json!==DL.laatst[d.id]&&v.json!==nu[d.id])over[d.id]=v.json;else DL.laatst[d.id]=v.json;});
  if(!DL.klaar){Object.keys(nu).forEach(n=>{if(!(n in DL.laatst)&&!(n in over))DL.laatst[n]=nu[n];});DL.klaar=true;dlMerk();}
  if(!Object.keys(over).length)return;
  if(dlBezigMetVeld()){DL.later=Object.assign(DL.later||{},over);return;}   // niet onder iemands handen verversen
  dlNeemOver(over);
}
document.addEventListener('focusout',()=>setTimeout(()=>{if(DL.later&&!dlBezigMetVeld()){const o=DL.later;DL.later=null;dlNeemOver(o);}},60));

/* ---------- Eigen wijzigingen delen ---------- */
function dlSchrijf(n,j){
  if(DL.bezig[n]){DL.wacht[n]=true;return;}
  DL.bezig[n]=true;DL.laatst[n]=j;
  DL.db.collection(DL.col).doc(n).set({v:ST_V,op:Date.now(),door:(typeof FB!=='undefined'&&FB.me&&FB.me.name)||USER.naam,json:j})
    .catch(()=>{DL.laatst[n]=null;if(!DL.lezen){DL.lezen=true;dlMerk();toast('Je wijzigingen worden niet gedeeld: je hebt alleen leesrechten of de opslag is niet bereikbaar');}})
    .then(()=>{DL.bezig[n]=false;if(DL.wacht[n]){DL.wacht[n]=false;dlDuw();}});
}
function dlDuw(){
  if(!DL.db||!DL.klaar||DL.lezen||DL.stil||ST_UIT)return;
  const nu=dlDelen(stSnapshot());
  Object.keys(nu).forEach(n=>{if(nu[n]!==DL.laatst[n])dlSchrijf(n,nu[n]);});
}

/* ---------- Zichtbaar maken dat de opslag gedeeld is ---------- */
function dlMerk(){
  let m=document.getElementById('dlMerk');
  if(!m){const u=document.querySelector('.sidebar .user,.sidebar .userbox,.sidebar-foot')||document.querySelector('.sidebar');if(!u)return;
    m=document.createElement('div');m.id='dlMerk';m.className='dl-merk';u.insertAdjacentElement(u.classList.contains('sidebar')?'beforeend':'beforebegin',m);}
  m.textContent=DL.lezen?'Gedeelde opslag: alleen lezen':'Gedeelde opslag: je werkt samen met collega\u2019s';
  m.classList.toggle('lezen',DL.lezen);
}

/* ---------- Start ---------- */
(async()=>{
  if(!(window.claude&&claude.use))return;
  try{DL.db=await claude.use('db');}catch(e){DL.db=null;}
  if(!DL.db)return;
  try{DL.db.collection(DL.col).onSnapshot(dlOntvang,()=>{});}catch(e){DL.db=null;return;}
  const os=window.stSave;window.stSave=function(){const r=os.apply(this,arguments);try{dlDuw();}catch(e){}return r;};
  /* demogegevens herstellen geldt in de gedeelde opslag voor iedereen */
  window.stReset=async function(){
    if(!confirm('De demogegevens herstellen voor iedereen? Leads, offertes, opdrachtbevestigingen, onboarding en reviews van alle collega\u2019s gaan terug naar de beginstand.'))return;
    ST_UIT=true;
    try{await Promise.all(Object.keys(dlDelen(stSnapshot())).filter(n=>n!=='variabelen').map(n=>DL.db.collection(DL.col).doc(n).delete()));}catch(e){}
    try{localStorage.removeItem('offertestraat.'+X_DISC+'.staat');}catch(e){}
    location.reload();};
  const ri=window.renderInst;if(typeof ri==='function')window.renderInst=function(){const r=ri.apply(this,arguments);
    X$$('#instBody .chint').forEach(h=>{h.innerHTML=h.innerHTML.replace('worden in deze browser bewaard','worden gedeeld met collega\u2019s die deze pagina mogen gebruiken');});return r;};
})();

/* ===== Als artifact: wat de browser daar weigert =====
   Een artifact kent geen confirm() en geen downloads via een link. Bevestigen gaat daarom met
   twee keer klikken, en exporteren via de downloadfunctie van de artifact. */
if(window.claude&&claude.use){
  let dlVraag='',dlTot=0;
  window.confirm=function(t){const nu=Date.now();
    if(t===dlVraag&&nu<dlTot){dlVraag='';return true;}
    dlVraag=t;dlTot=nu+7000;toast('Klik nog een keer om te bevestigen. '+String(t).split('?')[0]+'?');return false;};
  const od=window.xDownload;
  window.xDownload=async function(naam,inhoud,type){
    try{const dl=await claude.use('downloads');if(dl){await dl.save({filename:naam,data:inhoud});return;}}
    catch(e){if(e&&e.code==='declined')return;}
    try{od.apply(this,arguments);}catch(e){toast('Exporteren lukt hier niet');}};
}
