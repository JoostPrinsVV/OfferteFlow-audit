/* ===== Opmaat — review en goedkeuring van offertes, voor elke discipline =====
   Een offerte gaat pas naar de klant na een review.
   VOOR NU (RV_VIER_OGEN=false): de review is verplicht, maar je mag haar zelf doen. Dat wordt
   vastgelegd in het verloop van de offerte en in het logboek. Zet RV_VIER_OGEN op true om weer
   een tweede persoon te eisen; dan gelden de regels hieronder.
   - Iedereen kan een review aanvragen; de vestigingsleider of het bestuur beoordeelt.
   - Wie de review aanvroeg, kan de offerte niet zelf goedkeuren.
   - Audit: de signaleringen uit de calculatie staan erbij; een prijs buiten de
     governance-bandbreedte vraagt daarna goedkeuring van de directie.
   - Verandert de calculatie na goedkeuring, dan vervalt de goedkeuring.
   Wordt na staat.js geladen; de reviews zelf worden daar bewaard (REVIEWS). */

const RV_ST={geen:['Nog niet gereviewd','p-gray'],aangevraagd:['Wacht op review','p-teal'],directie:['Wacht op directie','p-teal'],goedgekeurd:['Goedgekeurd','p-mint'],afgewezen:['Afgewezen','p-crimson'],verlopen:['Gewijzigd na goedkeuring','p-crimson']};
const RV_LVL={tarief:'Tarief',prijs:'Prijs',scope:'Scope',onderbouwing:'Bewijs',review:'Review',intern:'Intern'};
function rvNaam(){const n=klantNaam();return n==='[klant]'?((document.getElementById('calcProspect')||{}).value||n):n;}
function rvHash(s){let h=5381;for(let i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))|0;return String(h);}
function rvSig(){return rvHash(calcSig());}
function rvGet(naam){return REVIEWS[naam]||(REVIEWS[naam]={status:'geen',hist:[]});}
function rvIsHuidig(naam){return ((document.getElementById('calcProspect')||{}).value||'')===naam;}
function rvStatus(naam){const r=REVIEWS[naam];if(!r)return 'geen';
  if((r.status==='goedgekeurd'||r.status==='directie')&&rvIsHuidig(naam)&&r.sig&&r.sig!==rvSig())return 'verlopen';return r.status;}
function rvSignals(){try{return X_AUD&&CALC.entities.some(e=>e.aud)?audSignals():[];}catch(e){return [];}}
function rvDirectieNodig(){try{if(!X_AUD||!CALC.entities.some(e=>e.aud))return false;const A=audEnsure(),R=audCompute();return A.model==='waarde'&&R.afspraak!=null&&!R.binnenBand;}catch(e){return false;}}
const RV_VIER_OGEN=false;   // true: een tweede persoon met de juiste rol moet beoordelen
function rvMag(){return !RV_VIER_OGEN||/Vestigingsleider|Bestuur/.test(USER.rol);}
function rvEigen(r){return RV_VIER_OGEN&&r.aanvrager===USER.naam;}   // eigen offerte en vier ogen vereist: niet zelf beoordelen
function rvMagDirectie(){return !RV_VIER_OGEN||USER.scope==='alles';}
function rvNu(){return new Date().toISOString();}
function rvDatum(d){return d?fmtD(d):'—';}
function rvHist(r,t,toel){r.hist.unshift({t,wie:USER.naam,rol:USER.rol,op:rvNu(),toel:toel||''});r.hist=r.hist.slice(0,20);}
function rvBedrag(){try{const R=calcCompute();return eur0(R.jaar)+' per jaar';}catch(e){return '—';}}
function rvNr(naam){const it=STORE.items[naam],o=offRow(naam);return (it&&it.offerteNr)||(o?o.children[1].textContent.trim():'')||'concept';}

/* ---------- Acties ---------- */
function rvVraag(){const naam=rvNaam(),r=rvGet(naam),s=rvSignals();
  r.status='aangevraagd';r.aanvrager=USER.naam;r.aangevraagdOp=rvNu();r.sig=rvSig();r.nSig=s.length;r.directie=null;r.reviewer='';
  rvHist(r,'Review aangevraagd'+(s.length?' ('+s.length+' signalering'+(s.length>1?'en':'')+')':''));
  xLog('Review aangevraagd voor de offerte van '+naam);
  notify('review','Offerte wacht op review',naam+' · aangevraagd door '+USER.naam,'rv:'+naam,'rv-'+naam);
  rvAfter(naam);toast('Review aangevraagd bij de vestigingsleider');}
function rvIntrek(){const naam=rvNaam(),r=rvGet(naam);r.status='geen';rvHist(r,'Aanvraag ingetrokken');xLog('Reviewaanvraag ingetrokken ('+naam+')');rvAfter(naam);}
function rvToel(){const t=document.getElementById('rvToel');return t?t.value.trim():'';}
function rvBesluit(ok){const naam=rvNaam(),r=rvGet(naam),toel=rvToel(),s=rvSignals();
  if(rvStatus(naam)!=='aangevraagd'){toast('Deze offerte wacht niet op een review');return;}
  if(!rvMag()){toast('Alleen de vestigingsleider of het bestuur kan een offerte beoordelen');return;}
  if(rvEigen(r)){toast('Je kunt een offerte die je zelf hebt ingediend niet zelf beoordelen');return;}
  if(!ok&&!toel){rvMis('Leg uit waarom je de offerte afwijst');return;}
  if(ok&&s.length&&!toel){rvMis('Licht toe waarom je akkoord bent ondanks de signaleringen');return;}
  r.reviewer=USER.naam;r.reviewOp=rvNu();r.toelichting=toel;r.sig=rvSig();r.nSig=s.length;r.zelf=r.aanvrager===USER.naam;
  if(!ok){r.status='afgewezen';rvHist(r,'Afgewezen',toel);xLog('Offerte van '+naam+' afgewezen in de review');notify('review','Offerte afgewezen in de review',naam+' · '+toel,'rv:'+naam,'rv-'+naam);rvAfter(naam);toast('Offerte afgewezen; de indiener krijgt een melding');return;}
  if(rvDirectieNodig()){r.status='directie';rvHist(r,'Goedgekeurd door de reviewer; door naar de directie',toel);xLog('Offerte van '+naam+' goedgekeurd in de review; wacht op directiegoedkeuring');
    notify('review','Offerte wacht op directiegoedkeuring',naam+' · prijs buiten de governance-bandbreedte','rv:'+naam,'rv-'+naam);rvAfter(naam);toast('Goedgekeurd; de prijs ligt buiten de bandbreedte, dus de directie moet ook akkoord geven');return;}
  rvKlaar(naam,r,'Goedgekeurd',toel);}
function rvDirectie(ok){const naam=rvNaam(),r=rvGet(naam),toel=rvToel();
  if(rvStatus(naam)!=='directie'){toast('Deze offerte wacht niet op de directie');return;}
  if(!rvMagDirectie()){toast('Alleen het bestuur of de directie kan dit goedkeuren');return;}
  if(!toel){rvMis(ok?'Licht toe waarom de prijs buiten de bandbreedte akkoord is':'Leg uit waarom je de prijs afwijst');return;}
  r.directie={door:USER.naam,op:rvNu(),toelichting:toel,ok};r.sig=rvSig();
  if(!ok){r.status='afgewezen';rvHist(r,'Afgewezen door de directie',toel);xLog('Offerte van '+naam+' afgewezen door de directie');notify('review','Offerte afgewezen door de directie',naam+' · '+toel,'rv:'+naam,'rv-'+naam);rvAfter(naam);toast('Offerte afgewezen door de directie');return;}
  rvKlaar(naam,r,'Goedgekeurd door de directie',toel);}
function rvKlaar(naam,r,t,toel){r.status='goedgekeurd';rvHist(r,t+(r.zelf?' door de indiener zelf, zonder tweede beoordelaar':''),toel);
  xLog('Offerte van '+naam+(r.zelf?' zelf gereviewd en goedgekeurd door '+USER.naam+' ('+USER.rol+'), zonder tweede beoordelaar':' goedgekeurd door '+USER.naam+' ('+USER.rol+')')+(r.nSig?' · '+r.nSig+' signalering'+(r.nSig>1?'en':'')+' open':'')+(toel?' · toelichting: '+toel:''));
  notify('review','Offerte goedgekeurd',naam+' · kan naar de klant','rv:'+naam,'rv-'+naam);rvAfter(naam,true);
  if(typeof uiMijlpaal==='function'){drawerClose();uiMijlpaal('Offerte goedgekeurd','De offerte voor '+naam+' is beoordeeld en mag naar de klant.','Delen met klant',()=>go('klantportaal'));}else toast('Offerte goedgekeurd');}
/* zelf reviewen: in één handeling indienen en beoordelen; alles komt in het verloop en het logboek */
function rvZelfDoen(ok){const naam=rvNaam(),r=rvGet(naam),toel=rvToel(),s=rvSignals();
  if(!ok&&!toel){rvMis('Leg uit waarom je de offerte afwijst');return;}
  if(ok&&s.length&&!toel){rvMis('Licht toe waarom je akkoord bent ondanks de signaleringen');return;}
  r.status='aangevraagd';r.aanvrager=USER.naam;r.aangevraagdOp=rvNu();r.sig=rvSig();r.nSig=s.length;r.directie=null;r.reviewer='';
  rvHist(r,'Review gestart door de indiener zelf'+(s.length?' ('+s.length+' signalering'+(s.length>1?'en':'')+')':''));
  xLog('Review gestart voor de offerte van '+naam+' door de indiener zelf ('+USER.naam+')');
  rvBesluit(ok);}
function rvMis(t){const f=document.getElementById('rvToel');if(f){f.closest('.field').classList.add('req-miss');f.focus();}toast(t);}
function rvAfter(naam,stil){rvBar();rvTags();if(typeof stSoon==='function')stSoon();if(!stil&&document.body.classList.contains('xd-open'))rvOpen();}

/* ---------- Balk boven de concept-offerte ---------- */
function rvBar(){const deck=document.getElementById('ocDeck');if(!deck)return;let el=document.getElementById('rvBar');
  if(!el){deck.insertAdjacentHTML('beforebegin','<div id="rvBar" class="rv-bar"></div>');el=document.getElementById('rvBar');}
  const naam=rvNaam(),st=rvStatus(naam),r=REVIEWS[naam]||{},n=rvSignals().length;
  const wie=(st==='goedgekeurd'?' door '+hx((r.directie&&r.directie.ok&&r.directie.door)||r.reviewer||''):st==='aangevraagd'?' · ingediend door '+hx(r.aanvrager||''):'')+(st==='goedgekeurd'&&r.zelf?' · zelf gereviewd':'');
  el.innerHTML='<span class="rv-l">Review</span><span class="pill '+RV_ST[st][1]+'">'+RV_ST[st][0]+'</span><span class="rv-t">'+wie+(n?' · '+n+' signalering'+(n>1?'en':''):'')+'</span>'+
    '<button class="btn btn-ghost" onclick="rvVoorbeeld()" title="Zo ziet de klant de offerte. Er wordt niets gedeeld.">Bekijk als klant</button><button class="btn '+(st==='goedgekeurd'?'btn-ghost':'btn-navy')+'" onclick="rvOpen()">'+({geen:RV_VIER_OGEN?'Review aanvragen':'Offerte reviewen',afgewezen:'Bekijken en opnieuw indienen',verlopen:RV_VIER_OGEN?'Opnieuw laten reviewen':'Opnieuw reviewen',aangevraagd:rvMag()&&!rvEigen(r)?'Beoordelen':'Bekijken',directie:rvMagDirectie()?'Beoordelen':'Bekijken',goedgekeurd:'Bekijken'})[st]+'</button>';}

/* ---------- Paneel ---------- */
function rvOpen(){const naam=rvNaam(),st=rvStatus(naam),r=rvGet(naam),s=rvSignals(),dn=rvDirectieNodig();
  let h=xRow('Klant',hx(naam))+xRow('Offerte',hx(rvNr(naam)))+xRow('Bedrag',rvBedrag())+xRow('Status','<span class="pill '+RV_ST[st][1]+'">'+RV_ST[st][0]+'</span>');
  if(r.aanvrager)h+=xRow('Ingediend door',hx(r.aanvrager)+' · '+rvDatum(r.aangevraagdOp));
  if(r.reviewer)h+=xRow('Beoordeeld door',hx(r.reviewer)+' · '+rvDatum(r.reviewOp));
  if(X_AUD||s.length)h+='<div class="xd-sub">Signaleringen</div>'+(s.length?'<ul class="rv-sig">'+s.map(x=>'<li><b>'+RV_LVL[x.lvl]+'</b> '+hx(x.t)+'</li>').join('')+'</ul>':'<div class="rv-ok">Geen signaleringen: tarieven, onderbouwing en scope zijn in orde.</div>')+
    (dn?'<div class="cwarn">De prijs ligt buiten de governance-bandbreedte. Na de review is ook goedkeuring van de directie nodig.</div>':'');
  const toel=(lab,ph)=>'<div class="field" style="margin-top:14px"><label>'+lab+'</label><textarea id="rvToel" placeholder="'+ph+'"></textarea></div>';
  h+='<div class="xd-sub">Besluit</div>';
  if(st==='geen'||st==='afgewezen'||st==='verlopen'){
    h+='<div class="chint" style="margin:0 0 10px">'+(st==='verlopen'?'De calculatie is gewijzigd nadat de offerte was goedgekeurd. De goedkeuring is daarmee vervallen.':st==='afgewezen'?'De offerte is afgewezen. Verwerk de opmerkingen en dien de offerte opnieuw in.':RV_VIER_OGEN?'Een offerte gaat pas naar de klant nadat een tweede persoon haar heeft goedgekeurd.':'Een offerte gaat pas naar de klant na een review. Voor nu kun je die zelf doen. Wie de review deed en wanneer, komt in het verloop hieronder en in het logboek.')+'</div>'+
      (RV_VIER_OGEN?'<div class="xd-actions"><button class="btn btn-mint" onclick="rvVraag()">Review aanvragen</button><button class="btn btn-ghost" onclick="drawerClose()">Sluiten</button></div>'
        :toel('Toelichting'+(s.length?' <span class="req">*</span>':''),s.length?'Waarom ben je akkoord ondanks de signaleringen?':'Optioneel bij akkoord')+
         '<div class="xd-actions"><button class="btn btn-mint" onclick="rvZelfDoen(true)">Zelf reviewen en goedkeuren</button><button class="btn btn-ghost" onclick="rvVraag()">Laat een collega reviewen</button></div>');
  }else if(st==='aangevraagd'){
    if(rvMag()&&!rvEigen(r))h+=toel('Toelichting'+(s.length?' <span class="req">*</span>':''),s.length?'Waarom ben je akkoord ondanks de signaleringen, of wat moet er anders?':'Optioneel bij akkoord, verplicht bij afwijzen')+
      '<div class="xd-actions"><button class="btn btn-mint" onclick="rvBesluit(true)">Goedkeuren</button><button class="btn btn-ghost" style="color:var(--crimson-dark)" onclick="rvBesluit(false)">Afwijzen</button></div>';
    else h+='<div class="chint" style="margin:0 0 10px">'+(r.aanvrager===USER.naam?'Je hebt deze offerte zelf ingediend en kunt haar daarom niet zelf beoordelen.':'Alleen de vestigingsleider of het bestuur kan een offerte beoordelen.')+' In productie krijgt de reviewer een melding; in deze demo neem je zelf even die rol aan.</div>'+
      '<div class="xd-actions"><button class="btn btn-mint" onclick="rvDemoWissel()">Beoordeel als reviewer (demo)</button>'+(r.aanvrager===USER.naam?'<button class="btn btn-ghost" onclick="rvIntrek()">Aanvraag intrekken</button>':'')+'<button class="btn btn-ghost" onclick="drawerClose()">Sluiten</button></div>';
  }else if(st==='directie'){
    if(rvMagDirectie())h+=toel('Toelichting directie <span class="req">*</span>','Waarom is de prijs buiten de bandbreedte akkoord, of waarom niet?')+
      '<div class="xd-actions"><button class="btn btn-mint" onclick="rvDirectie(true)">Goedkeuren</button><button class="btn btn-ghost" style="color:var(--crimson-dark)" onclick="rvDirectie(false)">Afwijzen</button></div>';
    else h+='<div class="chint" style="margin:0 0 10px">De reviewer is akkoord. De prijs ligt buiten de governance-bandbreedte, dus het bestuur of de directie moet ook goedkeuren. In deze demo neem je zelf even die rol aan.</div><div class="xd-actions"><button class="btn btn-mint" onclick="rvDemoWissel()">Beoordeel als directie (demo)</button><button class="btn btn-ghost" onclick="drawerClose()">Sluiten</button></div>';
  }else h+='<div class="rv-ok" style="margin-bottom:10px">De offerte is goedgekeurd en mag naar de klant.</div><div class="xd-actions"><button class="btn btn-mint" onclick="drawerClose();go(\'klantportaal\')">Delen met klant</button><button class="btn btn-ghost" onclick="drawerClose()">Sluiten</button></div>';
  if(r.hist&&r.hist.length)h+='<div class="xd-sub">Verloop</div><div class="rv-hist">'+r.hist.map(x=>'<div><b>'+hx(x.t)+'</b><span>'+hx(x.wie)+' · '+hx(x.rol||'')+' · '+rvDatum(x.op)+'</span>'+(x.toel?'<p>'+hx(x.toel)+'</p>':'')+'</div>').join('')+'</div>';
  drawerOpen('Review van de offerte',h);}
/* demo: wissel naar een gebruiker die deze offerte mag beoordelen, en open het paneel opnieuw */
function rvDemoWissel(){const naam=rvNaam(),r=rvGet(naam),st=rvStatus(naam);
  const u=USERS.find(x=>st==='directie'?x.scope==='alles':(/Vestigingsleider|Bestuur/.test(x.rol)&&x.naam!==r.aanvrager));
  if(!u){toast('Er is geen andere gebruiker die dit mag beoordelen');return;}
  switchUser(u.id);const sel=document.getElementById('userSel');if(sel)sel.value=u.id;
  if(xActive()!=='offerte-concept'){try{stOpenConcept(naam);}catch(e){}}
  setTimeout(()=>{rvOpen();toast('Je bekijkt dit nu als '+u.naam+' ('+u.rol+')');},80);}
/* voorbeeld van de klantomgeving: mag altijd, ook vóór de review; er wordt niets gedeeld */
function rvVoorbeeld(){try{if(!OC_SLIDES.length)ocBuild();drawerClose();pvOpen(true);PV.stage='deck';pvRender();}catch(e){console.error(e);toast('Het voorbeeld kon niet worden geopend');}}
function rvOpenVoor(naam){try{if(rvNaam()!==naam||xActive()!=='offerte-concept')stOpenConcept(naam);}catch(e){console.error(e);}setTimeout(rvOpen,60);}

/* ---------- Overzicht van reviews en labels in de offertelijst ---------- */
function rvOpenstaand(){return Object.entries(REVIEWS).filter(([n,r])=>['aangevraagd','directie','afgewezen'].includes(r.status));}
function rvLijst(){const l=rvOpenstaand();
  drawerOpen('Reviews','<div class="xd-tools"><span>'+l.length+' openstaand</span><span></span></div>'+(l.length?l.map(([n,r])=>'<div class="xd-item"><div><b>'+hx(n)+'</b><small>'+RV_ST[r.status][0]+' · ingediend door '+hx(r.aanvrager||'—')+'</small></div><button class="btn btn-ghost" onclick="rvOpenVoor(\''+n.replace(/'/g,"\\'")+'\')">Openen</button></div>').join('')
    :'<div class="xd-empty">Er wachten geen offertes op review.</div>'));}
function rvTags(){
  X$$('#offRows tr').forEach(tr=>{const c=X$('.cellmain',tr);if(!c)return;const r=REVIEWS[c.textContent.trim()],cel=tr.children[3];if(!cel)return;
    X$$('.rv-tag',cel).forEach(e=>e.remove());
    if(r&&RV_ST[r.status]&&r.status!=='geen'&&tr.dataset.status==='Concept')cel.insertAdjacentHTML('beforeend','<span class="rv-tag">Review: '+RV_ST[r.status][0].toLowerCase()+'</span>');});
  const n=rvOpenstaand().length,b=document.getElementById('rvCount');if(b){b.textContent=n;b.style.display=n?'':'none';}}

/* ---------- Koppeling: balk, blokkade op delen, navigatie ---------- */
(function(){
  const ha=X$('#page-offertes .head-actions');if(ha)ha.insertAdjacentHTML('afterbegin','<button class="btn btn-ghost" onclick="rvLijst()">Reviews <span class="badge-count" id="rvCount" style="display:none"></span></button>');
  const ro=window.renderOC;if(typeof ro==='function')window.renderOC=function(){const r=ro.apply(this,arguments);try{rvBar();}catch(e){}return r;};
  const cu=window.calcUpdate;if(typeof cu==='function')window.calcUpdate=function(){const r=cu.apply(this,arguments);try{if(document.getElementById('rvBar'))rvBar();}catch(e){}return r;};
  const su=window.switchUser;if(typeof su==='function')window.switchUser=function(){const r=su.apply(this,arguments);try{rvBar();rvTags();}catch(e){}return r;};
  const o=window.go;window.go=function(p){
    if(typeof p==='string'&&p.indexOf('rv:')===0){rvOpenVoor(p.slice(3));return;}
    if(p==='klantportaal'){const naam=rvNaam(),st=rvStatus(naam);
      if(st!=='goedgekeurd'){if(xActive()!=='offerte-concept'){try{if(!OC_SLIDES.length)ocBuild();}catch(e){}o.call(this,'offerte-concept');}
        toast(st==='aangevraagd'||st==='directie'?'Deze offerte wacht nog op goedkeuring':'Laat de offerte eerst reviewen voordat je haar deelt');rvOpen();return;}}
    const r=o.apply(this,arguments);try{if(p==='offertes')rvTags();if(p==='offerte-concept')rvBar();}catch(e){}return r;};
  rvTags();
})();
