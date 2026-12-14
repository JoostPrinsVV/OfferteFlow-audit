/* ===== Opmaat — de calculatie als geleide invoer, voor elke discipline =====
   De calculatie was één lange pagina. Deze laag verdeelt haar in stappen, toont alleen de
   stappen die bij de gekozen diensten horen, controleert per stap wat ontbreekt en leidt
   naar opslaan en de concept-offerte. De rekenkern (renderCalc, calcCompute) blijft ongewijzigd:
   de bestaande blokken worden alleen in stappen gezet.
   Wordt na los-offerte.js geladen. Stijl in shared/css/calc-gids.css. */

const CG={stap:'structuur',nr:null,toon:false,door:false};
const CG_VOLGORDE=X_AUD?['structuur','aud','acc','fisc','sal','overig','afronden']:['structuur','acc','fisc','sal','aud','overig','afronden'];
const CG_STAP={
  structuur:{t:'Klant en structuur',kort:'Structuur',s:'Kies de prospect en leg vast uit welke entiteiten de klant bestaat. Vink per entiteit de diensten aan; elke gekozen dienst krijgt hierna een eigen stap.'},
  acc:{t:'Administratie en samenstellen',kort:'Accountancy',s:'Vul per entiteit de administratie in (facturen, afsluiting, btw) en controleer de uren voor het samenstellen van de jaarrekening.'},
  fisc:{t:'Fiscale aangiften',kort:'Fiscaal',s:'Controleer de aangiften vennootschapsbelasting en inkomstenbelasting. Dit zijn vaste productprijzen uit de tarievenkaart.'},
  sal:{t:'Salarisadministratie',kort:'Salaris',s:'Vul per entiteit het aantal medewerkers in. De prijs per loonstrook volgt uit de staffel.'},
  aud:{t:'Audit en assurance',kort:'Audit',s:'Leg de basiskeuzes van de opdracht vast, kies het prijsmodel en begroot de uren per fase.'},
  overig:{t:'Overige diensten en opstartkosten',kort:'Overig',s:'Voeg diensten buiten de tarievenkaart toe en controleer de eenmalige opstartkosten.'},
  afronden:{t:'Controleren en afronden',kort:'Afronden',s:'Loop de openstaande punten na, lees de uitgangspunten en sla op. Daarna maak je de concept-offerte.'}
};
function cgEnt(){return CALC.entities||[];}
function cgActief(k){const E=cgEnt();
  return k==='structuur'||k==='overig'||k==='afronden'||(k==='acc'&&E.some(e=>e.adm||e.sam))||(k==='fisc'&&(E.some(e=>e.vpb)||(CALC.personen||[]).length>0))||(k==='sal'&&E.some(e=>e.sal))||(k==='aud'&&E.some(e=>e.aud));}
function cgStappen(){return CG_VOLGORDE.filter(cgActief);}
function cgNaam(e){return e.naam||'Naamloze entiteit';}

/* ---------- Controles: wat ontbreekt of vraagt aandacht ---------- */
function cgChecks(){
  const C=CALC,E=cgEnt(),l=[],fout=(stap,t,veld)=>l.push({stap,lvl:'fout',t,veld}),let_=(stap,t,veld)=>l.push({stap,lvl:'let',t,veld});
  let R=null;try{R=calcCompute();}catch(e){}
  /* 1. structuur */
  if(!document.getElementById('calcProspect').value)fout('structuur','Kies een prospect.');
  if(!E.length)fout('structuur','Voeg minimaal één entiteit toe.');
  E.forEach((e,i)=>{if(!String(e.naam||'').trim())fout('structuur','Entiteit '+(i+1)+' heeft geen naam.','entities.'+i+'.naam');
    if(!(e.adm||e.sam||e.vpb||e.sal||e.aud))let_('structuur',cgNaam(e)+' heeft geen diensten. Vink een dienst aan of verwijder de entiteit.');});
  const namen=E.map(e=>String(e.naam||'').trim().toLowerCase()).filter(Boolean);if(new Set(namen).size<namen.length)let_('structuur','Twee entiteiten hebben dezelfde naam.');
  /* 2. accountancy */
  E.forEach((e,i)=>{if(e.adm){
      if(!(+e.admFact>0)&&e.afsl==='geen'&&e.btw==='geen')fout('acc','Administratie voor '+cgNaam(e)+' is aangevinkt, maar er is niets ingevuld.','entities.'+i+'.admFact');
      else{if(!(+e.admFact>0))let_('acc','Aantal facturen per jaar voor '+cgNaam(e)+' is 0.','entities.'+i+'.admFact');
        const som=u=>['jr','sr','rb'].reduce((s,k)=>s+(+(u||{})[k]||0),0);
        if(e.afsl!=='geen'&&!som(e.afslUren))let_('acc','Afsluiting voor '+cgNaam(e)+' heeft geen uren.');
        if(e.btw!=='geen'&&!som(e.btwUren))let_('acc','Btw-aangifte voor '+cgNaam(e)+' heeft geen uren.');}}});
  if(R)R.sam.forEach(x=>{if(!(x.f>0))fout('acc','Samenstellen voor '+cgNaam(x.e)+' komt uit op € 0. Controleer de uren.');});
  /* 3. fiscaal */
  (C.personen||[]).forEach((p,i)=>{if(!String(p.naam||'').trim())fout('fisc','Persoon '+(i+1)+' voor de aangifte inkomstenbelasting heeft geen naam.','personen.'+i+'.naam');});
  if(C.fe&&C.fe.actief&&!C.fe.moeder)fout('fisc','De fiscale eenheid heeft geen moedermaatschappij.');
  /* 4. salaris */
  E.forEach((e,i)=>{if(e.sal&&e.salMode!=='dga'&&!(+e.salMw>0))fout('sal','Aantal medewerkers voor '+cgNaam(e)+' ontbreekt.','entities.'+i+'.salMw');});
  if(R)R.sal.forEach(x=>{if(x.over)let_('sal',cgNaam(x.e)+' heeft meer medewerkers dan de staffel van dit pakket dekt. Kies een ander pakket of maak een maatwerkprijs.');});
  /* 5. audit */
  if(E.some(e=>e.aud)){
    if(R&&R.aud&&!(R.aud.uren>0))fout('aud','De urenbegroting van de controle is leeg.');
    if(typeof audSignals==='function'&&X_AUD)try{audSignals().forEach(s=>let_('aud',s.t));}catch(e){}}
  /* 6. overig en eenmalig */
  (C.overig||[]).forEach((o,i)=>{if(!String(o.oms||'').trim())fout('overig','Overige dienst '+(i+1)+' heeft geen omschrijving.','overig.'+i+'.oms');
    else if(R&&!(R.ov[i]&&R.ov[i].a>0))let_('overig','"'+o.oms+'" heeft geen bedrag.');});
  if(+C.een.korting>0&&!String(C.een.motivatie||'').trim())fout('overig','Er is korting op de opstartkosten zonder motivatie.','een.motivatie');
  if(R&&R.een.maatwerk)let_('overig','Deze klant valt boven de grenzen van de tarievenkaart: bepaal het onboardingtarief als maatwerk.');
  ((C.een&&C.een.extra)||[]).forEach((x,i)=>{if(!String(x.t||x.oms||'').trim()&&!(+x.bedrag>0))let_('overig','Extra inrichting '+(i+1)+' is leeg.');});
  /* 7. afronden */
  if(R&&E.length&&!(R.jaar>0))fout('afronden','De calculatie komt uit op € 0 per jaar. Er is nog geen dienst berekend.');
  try{const D=calcDefaults(),af=Object.keys(D.rates).filter(k=>+C.rates[k]!==+D.rates[k]);if(af.length)let_('afronden','Afwijkend uurtarief voor '+af.map(k=>ROLLEN[k].toLowerCase()).join(', ')+'. De reviewer ziet dit.');}catch(e){}
  const it=STORE.items[document.getElementById('calcProspect').value];
  if(!it)let_('afronden','De calculatie is nog niet opgeslagen.');else if(JSON.stringify(it.calc)!==calcSig())let_('afronden','Er zijn wijzigingen die nog niet zijn opgeslagen.');
  const act=new Set(cgStappen());return l.filter(c=>act.has(c.stap));
}
function cgStatus(k,checks){const c=checks.filter(x=>x.stap===k);return c.some(x=>x.lvl==='fout')?'fout':c.length?'let':'ok';}

/* ---------- Opbouw: de bestaande blokken in stappen zetten ---------- */
(function cgBouw(){
  const sec=document.getElementById('page-calculatie');if(!sec)return;
  const blok=id=>{const el=document.getElementById(id);return el?el.closest('.card,.svc'):null;};
  const links=X$('.split > div:first-child',sec),rechts=X$('.calc-sticky',sec);
  const inhoud={structuur:[blok('calcStructuur')],acc:[blok('calcAcc')],fisc:[blok('calcFisc')],sal:[blok('calcSal')],aud:[blok('calcAud')],overig:[blok('calcOverig'),blok('calcEen')],afronden:[]};
  const upKaart=document.getElementById('calcUp')?document.getElementById('calcUp').closest('.card'):null,set=blok('calcSettings'),send=X$('.sendbox',rechts);
  links.insertAdjacentHTML('afterbegin','<div id="cgNav" class="cg-nav" role="tablist" aria-label="Stappen van de calculatie"></div>');
  CG_VOLGORDE.forEach(k=>{const d=document.createElement('div');d.className='cg-stap';d.dataset.stap=k;d.id='cg-'+k;
    d.innerHTML='<div class="cg-kop"><span class="cg-nr"></span><div><h2>'+CG_STAP[k].t+'</h2><p>'+CG_STAP[k].s+'</p></div></div><div class="cg-punten" data-punten="'+k+'"></div><div class="cg-in"></div>';
    links.appendChild(d);const inn=X$('.cg-in',d);inhoud[k].filter(Boolean).forEach(el=>{el.classList.add('cg-blok');inn.appendChild(el);});});
  /* laatste stap: overzicht van alle punten, uitgangspunten en de rekenregels van deze calculatie */
  const af=X$('#cg-afronden .cg-in');
  af.insertAdjacentHTML('beforeend','<div class="card cg-blok cg-alles"><div class="cg-alles-h"><b>Openstaande punten</b><span id="cgAllesTel"></span></div><div id="cgAlles"></div></div>');
  if(upKaart){upKaart.classList.add('cg-blok');af.appendChild(upKaart);}
  if(set){set.classList.add('cg-blok');af.appendChild(set);const t=X$('.svc-head .t',set);if(t)t.textContent='Uurtarieven en rekenregels van deze calculatie';
    X$('.svc-body',set).insertAdjacentHTML('afterbegin','<div class="chint" style="margin:0 0 10px">Je past hier de tarieven en regels voor alleen deze calculatie aan. De standaarden voor alle nieuwe calculaties staan in het variabelenoverzicht.</div>');}
  if(send)send.style.display='none';
  links.insertAdjacentHTML('beforeend','<div id="cgVoet" class="cg-voet"></div>');
  rechts.insertAdjacentHTML('afterbegin','<div class="card card-pad mb16 cg-voortgang"><div class="card-title" style="margin-bottom:10px"><span class="dot" style="background:var(--crimson)"></span> Voortgang</div><div id="cgVoortgang"></div></div>');
  const sub=X$('.page-sub',sec);if(sub)sub.textContent='Je doorloopt de calculatie in stappen. Per stap zie je wat nog ontbreekt; je kunt tussentijds opslaan en later verdergaan.';
  const ha=X$('.head-actions',sec);if(ha)ha.insertAdjacentHTML('afterbegin','<label class="cg-toon"><input type="checkbox" onchange="CG.toon=this.checked;cgTeken()"> Berekening tonen</label>');
})();

/* ---------- Tekenen ---------- */
function cgGa(k,stil){const st=cgStappen();if(!st.includes(k))k=st[0];CG.stap=k;CG.door=false;cgTeken();
  if(!stil){const el=document.getElementById('cgNav');if(el)window.scrollTo({top:Math.max(0,el.getBoundingClientRect().top+window.scrollY-70),behavior:typeof uiAnim==='function'&&uiAnim()?'smooth':'auto'});}}
function cgVolgende(){const st=cgStappen(),i=st.indexOf(CG.stap),open=cgChecks().filter(c=>c.stap===CG.stap&&c.lvl==='fout');
  if(open.length&&!CG.door){CG.door=true;cgTeken();const p=X$('#cg-'+CG.stap+' .cg-punten');if(p){p.classList.remove('cg-schud');void p.offsetWidth;p.classList.add('cg-schud');p.scrollIntoView({block:'center',behavior:'smooth'});}
    toast(open.length+' punt'+(open.length>1?'en':'')+' in deze stap '+(open.length>1?'zijn':'is')+' nog niet ingevuld');return;}
  if(i<st.length-1)cgGa(st[i+1]);}
function cgVorige(){const st=cgStappen(),i=st.indexOf(CG.stap);if(i>0)cgGa(st[i-1]);}
function cgNaarVeld(stap,veld){cgGa(stap,true);setTimeout(()=>{const el=veld&&document.querySelector('#page-calculatie [data-p="'+veld+'"]');
  const doel=el||X$('#cg-'+stap+' .cg-punten');if(doel){doel.scrollIntoView({block:'center',behavior:'smooth'});if(el){el.focus({preventScroll:true});el.classList.add('cg-wijs');setTimeout(()=>el.classList.remove('cg-wijs'),1600);}}},60);}
function cgPuntHTML(c,metStap){return '<button class="cg-punt '+c.lvl+'" onclick="cgNaarVeld(\''+c.stap+'\',\''+(c.veld||'')+'\')"><span class="cg-ic" aria-hidden="true">'+(c.lvl==='fout'?'!':'i')+'</span><span>'+(metStap?'<b>'+CG_STAP[c.stap].kort+'</b> ':'')+hx(c.t)+'</span></button>';}
function cgTeken(){
  const sec=document.getElementById('page-calculatie');if(!sec||!document.getElementById('cgNav'))return;
  if(CG.nr!==CALC.nr){CG.nr=CALC.nr;CG.stap='structuur';CG.door=false;}
  const st=cgStappen();if(!st.includes(CG.stap))CG.stap=st[0];
  const checks=cgChecks(),i=st.indexOf(CG.stap),fouten=checks.filter(c=>c.lvl==='fout'),klaar=st.filter(k=>k!=='afronden'&&cgStatus(k,checks)!=='fout').length,tot=st.length-1;
  sec.classList.toggle('cg-berekening',CG.toon);
  document.getElementById('cgNav').innerHTML=st.map((k,n)=>{const s=cgStatus(k,checks),nu=k===CG.stap;
    return '<button role="tab" aria-selected="'+nu+'" class="cg-tab '+s+(nu?' nu':'')+'" onclick="cgGa(\''+k+'\')" title="'+CG_STAP[k].t+(s==='fout'?': nog niet compleet':s==='let'?': let op':'')+'"><span class="cg-b">'+(s==='ok'&&!nu?'':n+1)+'</span><span class="cg-tl">'+CG_STAP[k].kort+'</span></button>';}).join('<span class="cg-lijn" aria-hidden="true"></span>');
  X$$('.cg-stap',sec).forEach(d=>{const k=d.dataset.stap,nu=k===CG.stap;d.classList.toggle('nu',nu);if(!nu)return;
    X$('.cg-nr',d).textContent=st.indexOf(k)+1;
    const mijn=checks.filter(c=>c.stap===k),p=X$('.cg-punten',d);
    p.innerHTML=k==='afronden'?'':mijn.length?'<div class="cg-punten-h">'+(mijn.some(c=>c.lvl==='fout')?'Nog in te vullen in deze stap':'Let op in deze stap')+'</div>'+mijn.map(c=>cgPuntHTML(c)).join(''):'<div class="cg-goed">Deze stap is compleet.</div>';});
  const alles=document.getElementById('cgAlles');
  if(alles){const rest=checks;document.getElementById('cgAllesTel').textContent=rest.length?fouten.length+' in te vullen · '+(rest.length-fouten.length)+' aandachtspunten':'';
    alles.innerHTML=rest.length?rest.map(c=>cgPuntHTML(c,true)).join(''):'<div class="cg-goed">Alles is ingevuld. Je kunt de concept-offerte maken.</div>';}
  const eerste=fouten[0],laatste=i===st.length-1,opgeslagen=!checks.some(c=>c.stap==='afronden'&&/opgeslagen/.test(c.t));
  document.getElementById('cgVoet').innerHTML='<button class="btn btn-ghost"'+(i>0?'':' disabled')+' onclick="cgVorige()">&larr; Vorige</button><span class="cg-voet-m">Stap '+(i+1)+' van '+st.length+'</span>'+
    '<button class="btn '+(opgeslagen?'btn-ghost':'btn-navy')+'" data-save onclick="calcSave()">'+(opgeslagen?'Opgeslagen':'Tussentijds opslaan')+'</button>'+
    (laatste?'<button class="btn btn-mint" onclick="calcNaarOfferte()">Concept-offerte maken &rarr;</button>':'<button class="btn btn-mint" onclick="cgVolgende()">'+(CG.door?'Toch verder':'Volgende: '+CG_STAP[st[i+1]].kort)+' &rarr;</button>');
  document.getElementById('cgVoortgang').innerHTML='<div class="cg-bar"><i style="width:'+(tot?Math.round(klaar/tot*100):0)+'%"></i></div><div class="cg-vt"><b>'+klaar+' van '+tot+'</b> stappen compleet</div>'+
    (fouten.length?'<button class="cg-punt fout" onclick="cgNaarVeld(\''+eerste.stap+'\',\''+(eerste.veld||'')+'\')"><span class="cg-ic" aria-hidden="true">!</span><span><b>'+fouten.length+' punt'+(fouten.length>1?'en':'')+' nog in te vullen</b> Ga naar het eerste punt</span></button>':'<div class="cg-goed">Niets vergeten. '+(checks.length?checks.length+' aandachtspunt'+(checks.length>1?'en':'')+' om na te lopen.':'')+'</div>');
}
let cgTimer=0;function cgSoon(){clearTimeout(cgTimer);cgTimer=setTimeout(()=>{try{cgTeken();}catch(e){console.error(e);}},90);}

/* ---------- Koppelingen ---------- */
(function(){
  ['renderCalc','calcUpdate','calcSaveState'].forEach(n=>{const o=window[n];if(typeof o==='function')window[n]=function(){const r=o.apply(this,arguments);cgSoon();return r;};});
  /* concept-offerte alleen als niets ontbreekt */
  const cn=window.calcNaarOfferte;if(typeof cn==='function')window.calcNaarOfferte=function(){const f=cgChecks().filter(c=>c.lvl==='fout');
    if(f.length){if(xActive()!=='calculatie')go('calculatie');cgNaarVeld(f[0].stap,f[0].veld);toast('Nog '+f.length+' punt'+(f.length>1?'en':'')+' in te vullen voordat je de offerte maakt');return;}
    return cn.apply(this,arguments);};
  /* bij het verlaten van de calculatie: herinnering aan niet-opgeslagen werk en open punten */
  const o=window.go;window.go=function(p){const was=xActive(),r=o.apply(this,arguments);
    try{if(p==='calculatie'&&xActive()==='calculatie')cgTeken();
      if(was==='calculatie'&&xActive()!=='calculatie'&&xActive()!=='offerte-concept'){const naam=document.getElementById('calcProspect').value,it=STORE.items[naam];
        if(cgEnt().length&&(!it||JSON.stringify(it.calc)!==calcSig()))toast('De calculatie voor '+naam+' heeft wijzigingen die nog niet zijn opgeslagen');}
    }catch(e){console.error(e);}return r;};
  /* melding zolang een opgeslagen calculatie niet compleet is */
  const nd=window.notifDerived;if(typeof nd==='function')window.notifDerived=function(){const r=nd.apply(this,arguments);
    try{const naam=document.getElementById('calcProspect').value,id='calc-'+CALC.nr,f=STORE.items[naam]?cgChecks().filter(c=>c.lvl==='fout'):[];
      if(f.length)notify('review','Calculatie '+CALC.nr+' is nog niet compleet',naam+' · '+f.length+' punt'+(f.length>1?'en':'')+' in te vullen','calculatie',id);
      else if(typeof notifDrop==='function'){notifDrop(id);notifBadge();}}catch(e){}return r;};
  window.addEventListener('beforeunload',e=>{try{const it=STORE.items[document.getElementById('calcProspect').value];if(xActive()==='calculatie'&&it&&JSON.stringify(it.calc)!==calcSig()){e.preventDefault();e.returnValue='';}}catch(err){}});
  cgSoon();
})();
