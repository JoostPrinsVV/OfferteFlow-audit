/* ===== Opmaat — variabelenoverzicht, voor elke discipline =====
   Eén pagina met alle variabelen achter de prijsberekening: uurtarieven, opslagen,
   productprijzen, staffels en de regels waarmee een keuze doorwerkt in uren of prijs.
   Iedereen kan ze inzien; de functioneel beheerder kan ze wijzigen.
   Wijzigingen worden in deze browser bewaard (per discipline) en komen in het logboek.
   Wordt na review.js geladen. Onderdelen voor Audit staan achter X_AUD. */

const VR_CD0=calcDefaults();                              // standaarden zoals de app ze meelevert
const VR_CD={kwalF:{},sal:{},samBase:{},fiscOv:{}};       // afwijkingen op de standaarden van een nieuwe calculatie
(function(){const o=calcDefaults;calcDefaults=function(){const c=o();
  Object.assign(c.kwalF,VR_CD.kwalF);Object.assign(c.sal,VR_CD.sal);
  Object.keys(VR_CD.samBase).forEach(k=>{const [t,r]=k.split('.');if(c.samBase[t])c.samBase[t][r]=VR_CD.samBase[k];});
  Object.keys(VR_CD.fiscOv).forEach(i=>{if(c.fiscOv[i])c.fiscOv[i].p=VR_CD.fiscOv[i];});
  return c;};})();

/* ---------- Register: groepen en variabelen ---------- */
const VR_SOORT={tarief:'Tarieven',opslag:'Opslagen en rekenregels',keuze:'Keuzes en hun effect',product:'Productprijzen',audit:'Audit'};
const VR_GELDT={nieuw:'geldt voor nieuwe calculaties',direct:'geldt direct, ook voor lopende calculaties'};
function vrObj(o,k){return {get:()=>o[k],set:v=>{o[k]=v;}};}
function vrOvr(bak,k,std){return {get:()=>(bak[k]!==undefined?bak[k]:std),set:v=>{bak[k]=v;}};}
function vrItem(id,l,u,acc,extra){return Object.assign({id,l,u},acc,extra||{});}
const VR_ROL_UREN={jr:'junior',sr:'senior',rb:'relatiebeheerder',ev:'eindverantwoordelijke'};
function vrBouw(){
  const D=VR_CD0,G=[];
  G.push({id:'tarieven',soort:'tarief',t:'Uurtarieven',geldt:'nieuw',
    door:'Alles wat op uren × tarief wordt berekend: administratie, samenstellen, VPB op uren en overige dienstverlening.',
    items:Object.keys(ROLLEN).map(k=>vrItem('rate.'+k,ROLLEN[k],'€',vrOvr(TARIEF_DEF.rates,k,D.rates[k])))});
  G.push({id:'opslagen',soort:'opslag',t:'Opslagen en rekenregels',geldt:'nieuw',
    door:'De opslag komt bovenop de kostprijs van administratie en samenstellen. De afronding geldt voor elk berekend bedrag.',
    items:[vrItem('set.opslagAdm','Opslag administratie','%',vrOvr(TARIEF_DEF.set,'opslagAdm',D.set.opslagAdm)),
      vrItem('set.opslagSam','Opslag samenstellen','%',vrOvr(TARIEF_DEF.set,'opslagSam',D.set.opslagSam)),
      vrItem('set.norm','Normrendement samenstellen (bij methode norm)','%',vrOvr(TARIEF_DEF.set,'norm',D.set.norm)),
      vrItem('set.minPF','Verwerkingstijd per factuur','min',vrOvr(TARIEF_DEF.set,'minPF',D.set.minPF)),
      vrItem('set.afronding','Bedragen afronden op','€',vrOvr(TARIEF_DEF.set,'afronding',D.set.afronding))]});
  G.push({id:'kwaliteit',soort:'keuze',t:'Kwaliteit van de aanlevering',geldt:'nieuw',als:'Kwaliteit aanlevering per entiteit',dan:'Factor op de samensteluren',
    door:'Een lagere kwaliteit van de aanlevering vermenigvuldigt de uren voor samenstellen met deze factor.',
    items:Object.keys(KWAL).map(k=>vrItem('kwal.'+k,KWAL[k],'×',vrOvr(VR_CD.kwalF,k,D.kwalF[k])))});
  G.push({id:'samenstel',soort:'keuze',t:'Type entiteit: normuren samenstellen',geldt:'nieuw',als:'Type activiteit van de entiteit',dan:'Normuren per rol voor het samenstellen',
    door:'Het type entiteit bepaalt met hoeveel uren per rol het samenstellen start. Die uren maal het tarief, plus de opslag, geven de prijs.',
    items:Object.keys(ENT_TYPES).flatMap(t=>Object.keys(VR_ROL_UREN).map(r=>vrItem('sam.'+t+'.'+r,ENT_TYPES[t]+' · '+VR_ROL_UREN[r],'uur',vrOvr(VR_CD.samBase,t+'.'+r,D.samBase[t][r]))))});
  G.push({id:'onboarding',soort:'keuze',t:'Omvang van de klant: eenmalige opstartkosten',geldt:'direct',als:'Aantal entiteiten en de verwachte jaaromzet',dan:'Onboardingtarief en inrichtingskosten',
    door:'Eén entiteit krijgt het laagste tarief. Bij meer entiteiten bepaalt de jaaromzet de trede. Boven de maatwerkgrenzen vraagt de app om een maatwerkprijs.',
    items:[vrItem('een.onb1','Onboarding bij één entiteit','€',vrObj(EEN_REGELS,'onb1')),
      vrItem('een.grensLaag','Grens lage trede (jaaromzet tot)','€',vrObj(EEN_REGELS,'grensLaag')),vrItem('een.onbLaag','Onboarding lage trede','€',vrObj(EEN_REGELS,'onbLaag')),
      vrItem('een.grensHoog','Grens middentrede (jaaromzet t/m)','€',vrObj(EEN_REGELS,'grensHoog')),vrItem('een.onbMid','Onboarding middentrede','€',vrObj(EEN_REGELS,'onbMid')),
      vrItem('een.onbHoog','Onboarding hoge trede','€',vrObj(EEN_REGELS,'onbHoog')),
      vrItem('een.maatEnt','Maatwerk boven aantal entiteiten','',vrObj(EEN_REGELS,'maatEnt')),vrItem('een.maatOmzet','Maatwerk boven jaaromzet','€',vrObj(EEN_REGELS,'maatOmzet')),
      vrItem('een.inrJR','Inrichting jaarrekening per entiteit','€',vrObj(EEN_REGELS,'inrJR')),
      vrItem('een.inrSalEnt','Inrichting salaris per entiteit','€',vrObj(EEN_REGELS,'inrSalEnt')),vrItem('een.inrSalMw','Inrichting salaris per medewerker','€',vrObj(EEN_REGELS,'inrSalMw'))]});
  Object.keys(STAFFEL).forEach(p=>{let van=1;G.push({id:'staffel-'+p,soort:'keuze',t:'Aantal medewerkers: prijs per loonstrook ('+STAFFEL[p].t+')',geldt:'direct',als:'Aantal medewerkers',dan:'Prijs per loonstrook per trede',
    door:'Hoe meer medewerkers, hoe lager de prijs per strook in de hogere treden. De eerste medewerkers houden de prijs van hun trede.',
    items:STAFFEL[p].tiers.map((tr,i)=>{const l=tr[0]===Infinity?'Vanaf '+van+' medewerkers':van+' t/m '+tr[0]+' medewerkers';van=tr[0]+1;return vrItem('staf.'+p+'.'+i,l,'€',vrObj(tr,1));})});});
  {let van=1;G.push({id:'pensioen',soort:'keuze',t:'Aantal medewerkers: pensioenaangifte',geldt:'direct',als:'Aantal medewerkers met pensioenregeling',dan:'Bedrag per periode',
    door:'De pensioenaangifte is een vast bedrag per periode, afhankelijk van het aantal medewerkers.',
    items:PENS_STAFFEL.map((tr,i)=>{const l=tr[0]===Infinity?'Vanaf '+van+' medewerkers':van+' t/m '+tr[0]+' medewerkers';van=tr[0]+1;return vrItem('pens.'+i,l,'€',vrObj(tr,1));})});}
  G.push({id:'salaris',soort:'product',t:'Salarisadministratie',geldt:'nieuw',door:'Vaste bedragen per periode of per jaar in de salarisberekening.',
    items:[vrItem('sal.lh','Loonaangifte per periode','€',vrOvr(VR_CD.sal,'lh',D.sal.lh)),vrItem('sal.pk','Periodekosten (cloud)','€',vrOvr(VR_CD.sal,'pk',D.sal.pk)),
      vrItem('sal.ljp','Loonjournaalpost per periode','€',vrOvr(VR_CD.sal,'ljp',D.sal.ljp)),vrItem('sal.beheer','Beheer eigen omgeving per maand','€',vrOvr(VR_CD.sal,'beheer',D.sal.beheer)),
      vrItem('sal.dga','DGA-verwerking per jaar','€',vrOvr(VR_CD.sal,'dga',D.sal.dga)),vrItem('sal.periodes','Aantal periodes per jaar','',vrOvr(VR_CD.sal,'periodes',D.sal.periodes))]});
  G.push({id:'fiscaal',soort:'product',t:'Fiscale producten',geldt:'direct',door:'Vaste productprijzen voor de aangiften vennootschapsbelasting en inkomstenbelasting.',
    items:Object.keys(VPB_SOORT).map(k=>vrItem('vpb.'+k,'VPB · '+VPB_SOORT[k].t,'€',vrObj(VPB_SOORT[k],'p'))).concat(Object.keys(IB_TYPE).map(k=>vrItem('ib.'+k,'IB · '+IB_TYPE[k].t,'€',vrObj(IB_TYPE[k],'p'))))});
  G.push({id:'fiscov',soort:'product',t:'Overige fiscale producten',geldt:'nieuw',door:'Prijs per stuk; het aantal vul je in de calculatie in.',
    items:D.fiscOv.map((f,i)=>vrItem('fov.'+i,f.t,'€',vrOvr(VR_CD.fiscOv,i,f.p)))});
  G.push({id:'eenmalig',soort:'product',t:'Eenmalige producten',geldt:'direct',door:'Keuzelijst bij extra inrichting in de eenmalige kosten.',
    items:EEN_PRODUCTEN.map((p,i)=>vrItem('eenp.'+i,p[0],'€',vrObj(p,1)))});
  if(typeof OPT_CAT!=='undefined')G.push({id:'opties',soort:'product',t:'Opties voor de klant (interactieve offerte)',geldt:'nieuw',
    door:'De standaardprijs waarmee een optie uit de catalogus aan een offerte wordt toegevoegd. Voorbeeldprijzen; per offerte aan te passen.',
    items:OPT_CAT.map(c=>vrItem('opt.'+c.k,c.t+(c.freq==='een'?' (eenmalig)':' (per jaar)'),'€',vrObj(c,'prijs')))});
  if(X_AUD){
    G.push({id:'aud-tarieven',soort:'audit',t:'Audit: uurtarieven',geldt:'direct',door:'De standaardtarieven per rol. Een afwijkend tarief in een calculatie wordt gesignaleerd voor de review.',
      items:Object.keys(AUD_ROLLEN).map(k=>vrItem('aud.rate.'+k,AUD_ROLLEN[k],'€',vrObj(AUD_TARIEF_DEF,k)))});
    G.push({id:'aud-regels',soort:'audit',keuze:true,t:'Audit: basiskeuzes sturen de uren',geldt:'direct',als:'Stelsel, structuur, componenten, internationaal, eerste jaar',dan:'Toeslag op uren en bedrag van de begroting',
      door:'Elke keuze geeft een toeslag in procenten op de hele urenbegroting. Voorbeeldwaarden, te vervangen door de regels van Audit.',
      items:Object.keys(AUD_UREN_REGELS).map(k=>vrItem('aud.regel.'+k,AUD_UREN_LABELS[k],'%',vrObj(AUD_UREN_REGELS,k)))});
    const pl={basisfee:['Basisfee','€'],puntwaarde:['Waarde per gewogen punt','€'],afronding:['Modelprijs afronden op','€'],band:['Governance-bandbreedte','%']};
    G.push({id:'aud-vb',soort:'audit',t:'Audit: value based pricing',geldt:'nieuw',door:'Modelprijs = basisfee + gewogen punten × waarde per punt. Buiten de bandbreedte is goedkeuring van de directie nodig.',
      items:Object.keys(pl).map(k=>vrItem('aud.vb.'+k,pl[k][0],pl[k][1],vrObj(AUD_VB_PARAMS,k)))});
    G.push({id:'aud-gewicht',soort:'audit',keuze:true,t:'Audit: standaardgewicht per value driver',geldt:'nieuw',als:'Score op een value driver (−2 tot +2)',dan:'Punten = score × gewicht',
      door:'Het gewicht bepaalt hoe zwaar een categorie meetelt in de modelprijs: 1 is secundair, 2 belangrijk, 3 kern (met verplichte partnerbeoordeling).',
      items:AUD_VB_CATS.map((c,i)=>vrItem('aud.gew.'+i,c.cat,'',vrObj(c,'g'),{min:1,max:3,heel:true}))});
  }
  G.forEach(g=>g.items.forEach(it=>{it.g=g;it.std=it.get();}));   // standaard vastleggen vóór de bewaarde wijzigingen
  return G;
}
const VR=vrBouw(),VR_ALLE=VR.flatMap(g=>g.items),VR_ID=Object.fromEntries(VR_ALLE.map(it=>[it.id,it]));
/* bewaarde wijzigingen toepassen */
(function(){const s=xLS.get('variabelen',{});Object.keys(s).forEach(id=>{const it=VR_ID[id];if(it&&typeof s[id]==='number'&&isFinite(s[id]))it.set(s[id]);});
  try{if(Object.keys(s).length)calcUpdate();}catch(e){}})();

/* ---------- Lezen, wijzigen, herstellen ---------- */
let VR_F={soort:'alle',q:'',gewijzigd:false};
function vrMag(){return USER.scope==='beheer';}
function vrAnders(it){return Math.abs((+it.get()||0)-(+it.std||0))>1e-9;}
function vrGetal(v){return (Math.round(v*1000)/1000).toLocaleString('nl-NL',{maximumFractionDigits:3});}
function vrToon(it,v){return it.u==='€'?'€ '+vrGetal(v):vrGetal(v)+(it.u==='%'?'%':it.u==='×'?' ×':it.u?' '+it.u:'');}
function vrBewaar(){const s={};VR_ALLE.forEach(it=>{if(vrAnders(it))s[it.id]=+it.get();});xLS.set('variabelen',s);}
function vrNa(){vrBewaar();try{calcUpdate();}catch(e){}renderVar();}
function vrZet(id,ruw){const it=VR_ID[id];if(!it)return;
  if(!vrMag()){toast('Alleen de functioneel beheerder kan variabelen wijzigen');renderVar();return;}
  const v=+String(ruw).replace(/\s|€|%/g,'').replace(/\.(?=\d{3}(\D|$))/g,'').replace(',','.');
  if(!isFinite(v)||v<(it.min!==undefined?it.min:0)||(it.max!==undefined&&v>it.max)||(it.heel&&v!==Math.round(v))){toast('Vul een geldig getal in'+(it.max!==undefined?' ('+it.min+' t/m '+it.max+')':''));renderVar();return;}
  const oud=+it.get();if(Math.abs(oud-v)<1e-9)return;
  it.set(v);xLog('Variabele gewijzigd: '+it.g.t+' › '+it.l+' van '+vrToon(it,oud)+' naar '+vrToon(it,v));vrNa();toast(it.l+': '+vrToon(it,v));}
function vrHerstel(id){const it=VR_ID[id];if(!it||!vrMag())return;const oud=+it.get();it.set(it.std);xLog('Variabele hersteld: '+it.g.t+' › '+it.l+' van '+vrToon(it,oud)+' naar '+vrToon(it,it.std));vrNa();toast(it.l+' hersteld naar '+vrToon(it,it.std));}
function vrHerstelAlles(){const l=VR_ALLE.filter(vrAnders);if(!vrMag()||!l.length)return;if(!confirm(l.length+' gewijzigde variabele'+(l.length>1?'n':'')+' terugzetten naar de standaard?'))return;
  l.forEach(it=>it.set(it.std));xLog(l.length+' variabele'+(l.length>1?'n':'')+' hersteld naar de standaard');vrNa();toast('Alle variabelen staan weer op de standaard');}
function vrExport(){const q=v=>'"'+String(v).replace(/"/g,'""')+'"';
  xDownload('opmaat-'+X_DISC+'-variabelen.csv','﻿'+['Soort;Groep;Variabele;Eenheid;Waarde;Standaard;Gewijzigd;Geldt;Werkt door in'].concat(VR_ALLE.map(it=>[VR_SOORT[it.g.soort],it.g.t,it.l,it.u,String(it.get()).replace('.',','),String(it.std).replace('.',','),vrAnders(it)?'ja':'nee',VR_GELDT[it.g.geldt],it.g.door].map(q).join(';'))).join('\r\n'),'text/csv');
  xLog('Variabelen geëxporteerd ('+VR_ALLE.length+')');toast('Variabelen geëxporteerd als CSV');}

/* ---------- Pagina ---------- */
X$('.content').insertAdjacentHTML('beforeend','<section class="page" id="page-variabelen"><div class="page-head"><div><h1>Variabelen</h1><div class="page-sub">Alle variabelen achter de prijsberekening op één plek: tarieven, opslagen, productprijzen en de regels waarmee een keuze doorwerkt in uren of prijs.</div></div><div class="head-actions"><button class="btn btn-ghost" onclick="vrExport()">Exporteren (CSV)</button><button class="btn btn-ghost" id="vrReset" onclick="vrHerstelAlles()">Alles herstellen</button></div></div><div id="vrKop"></div><div id="vrBody"></div></section>');
navMap.variabelen='variabelen';
(function(){const bv=X$('.sidebar .nav-item[data-nav="bevindingen"]'),h='<button class="nav-item" data-nav="variabelen" onclick="go(\'variabelen\')"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="4" y1="6" x2="20" y2="6"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="18" x2="20" y2="18"/><circle cx="9" cy="6" r="2.2" fill="currentColor"/><circle cx="15" cy="12" r="2.2" fill="currentColor"/><circle cx="8" cy="18" r="2.2" fill="currentColor"/></svg> Variabelen</button>';
  if(bv)bv.insertAdjacentHTML('beforebegin',h);else X$('.sidebar .nav').insertAdjacentHTML('beforeend',h);})();
function vrZicht(g){const q=VR_F.q.toLowerCase(),sOk=VR_F.soort==='alle'||g.soort===VR_F.soort||(VR_F.soort==='keuze'&&g.keuze);if(!sOk)return [];
  const gHit=!q||(g.t+' '+g.door+' '+(g.als||'')+' '+(g.dan||'')).toLowerCase().includes(q);
  return g.items.filter(it=>(gHit||it.l.toLowerCase().includes(q))&&(!VR_F.gewijzigd||vrAnders(it)));}
function renderVar(){
  const mag=vrMag(),nGew=VR_ALLE.filter(vrAnders).length,foc=document.activeElement&&document.activeElement.id==='vrZoek';
  const tel=s=>VR.filter(g=>s==='alle'||g.soort===s||(s==='keuze'&&g.keuze)).reduce((n,g)=>n+g.items.length,0);
  X$('#vrKop').innerHTML='<div class="vr-info'+(mag?'':' lees')+'">'+(mag?'<b>Je kunt variabelen wijzigen.</b> Elke wijziging komt in het logboek en wordt in deze browser bewaard.':'<b>Alleen lezen.</b> De functioneel beheerder kan variabelen wijzigen. In deze demo wissel je linksonder van gebruiker.')+
    '<span>'+VR_ALLE.length+' variabelen · '+(nGew?'<b class="vr-n">'+nGew+' gewijzigd</b>':'alles op de standaard')+'</span></div>'+
    '<div class="card"><div class="filters">'+[['alle','Alles']].concat(Object.entries(VR_SOORT)).filter(([k])=>k!=='audit'||X_AUD).map(([k,v])=>'<button class="fpill'+(VR_F.soort===k?' active':'')+'" onclick="VR_F.soort=\''+k+'\';renderVar()">'+v+' <span class="vr-c">'+tel(k)+'</span></button>').join('')+
    '<label class="vr-chk"><input type="checkbox"'+(VR_F.gewijzigd?' checked':'')+' onchange="VR_F.gewijzigd=this.checked;renderVar()"> Alleen gewijzigd</label>'+
    '<div class="search"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.5" y2="16.5"/></svg><input id="vrZoek" placeholder="Zoek een variabele..." value="'+hx(VR_F.q)+'" oninput="VR_F.q=this.value;renderVar()"></div></div></div>';
  const rb=X$('#vrReset');if(rb)rb.style.display=mag&&nGew?'':'none';
  let h='';
  VR.forEach(g=>{const items=vrZicht(g);if(!items.length)return;
    h+='<div class="card vr-g"><div class="vr-h"><div><span class="vr-s s-'+g.soort+'">'+VR_SOORT[g.keuze?'keuze':g.soort]+'</span><h2>'+hx(g.t)+'</h2></div><span class="vr-geldt">'+VR_GELDT[g.geldt]+'</span></div>'+
      (g.als?'<div class="vr-als"><span><small>Als</small>'+hx(g.als)+'</span><i aria-hidden="true">&rarr;</i><span><small>Dan</small>'+hx(g.dan)+'</span></div>':'')+
      '<p class="vr-door"><b>Werkt door in:</b> '+hx(g.door)+'</p><div class="vr-grid">'+
      items.map(it=>{const a=vrAnders(it),v=it.get();return '<div class="vr-v'+(a?' anders':'')+'"><label for="vr-'+it.id+'">'+hx(it.l)+'</label><div class="vr-in">'+(it.u==='€'?'<span>€</span>':'')+
        '<input id="vr-'+it.id+'" inputmode="decimal" value="'+String(v).replace('.',',')+'"'+(mag?'':' disabled')+' onchange="vrZet(\''+it.id+'\',this.value)">'+(it.u&&it.u!=='€'?'<span>'+it.u+'</span>':'')+
        (a&&mag?'<button class="iconbtn" title="Herstel de standaard ('+vrToon(it,it.std)+')" aria-label="Herstel de standaard" onclick="vrHerstel(\''+it.id+'\')">&#8634;</button>':'')+'</div>'+
        '<small>'+(a?'standaard '+vrToon(it,it.std):'standaard')+'</small></div>';}).join('')+'</div></div>';});
  X$('#vrBody').innerHTML=h||'<div class="card"><div class="ui-leeg"><div class="ul-v"></div><b>Geen variabelen gevonden</b><span>Pas de zoekterm of het filter aan.</span></div></div>';
  if(foc){const z=X$('#vrZoek');z.focus();z.setSelectionRange(z.value.length,z.value.length);}
}

/* ---------- Koppeling: navigatie, gebruikerswissel en Beheer ---------- */
(function(){
  const o=window.go;window.go=function(p){const r=o.apply(this,arguments);try{if(p==='variabelen'&&xActive()==='variabelen'){renderVar();X$$('.nav-item[data-nav="variabelen"]').forEach(el=>el.classList.add('active'));}else X$$('.nav-item[data-nav="variabelen"]').forEach(el=>el.classList.remove('active'));}catch(e){console.error(e);}return r;};
  const su=window.switchUser;if(typeof su==='function')window.switchUser=function(){const r=su.apply(this,arguments);try{if(xActive()==='variabelen')renderVar();}catch(e){}return r;};
  /* Beheer › Tarieven & parameters verwijst voortaan naar dit overzicht: één plek */
  const rb=window.renderBeheer;if(typeof rb==='function')window.renderBeheer=function(){const r=rb.apply(this,arguments);try{if(BEHEER_TAB==='tarieven'){const b=X$('#bhBody'),f=X$('.filters',b);
    b.innerHTML=(f?f.outerHTML:'')+'<div class="card card-pad"><div class="card-title" style="margin-bottom:8px"><span class="dot"></span> Tarieven en parameters staan in het variabelenoverzicht</div><p style="font-size:13.5px;color:var(--muted);margin:0 0 14px">Alle tarieven, opslagen, productprijzen en keuze-effecten beheer je op één plek.</p><button class="btn btn-navy" onclick="go(\'variabelen\')">Naar variabelen</button></div>';}}catch(e){}return r;};
  if(typeof INST_START!=='undefined')INST_START.variabelen='Variabelen';
})();
