/* ===== Opmaat — basis voor elke discipline, bovenop <discipline>/js/app.js =====
   Meldingen, instellingen, activiteitenlog, klikbare tegels, offertedetail,
   paginering, opdrachtbevestigingen en onboarding. Wordt na app.js geladen.
   Onderdelen die alleen voor Audit gelden, staan achter X_AUD. */

const X_DISC=(location.pathname.match(/\/(accountancy|audit)\//)||[0,'audit'])[1],X_DISC_NAAM=X_DISC.charAt(0).toUpperCase()+X_DISC.slice(1),X_AUD=typeof audSignals==='function'&&typeof AUD_TAAL!=='undefined';

const X$=(s,r)=>(r||document).querySelector(s),X$$=(s,r)=>[...(r||document).querySelectorAll(s)];
const xLS={get(k,d){try{const v=localStorage.getItem('offertestraat.'+X_DISC+'.'+k);return v?JSON.parse(v):d;}catch(e){return d;}},set(k,v){try{localStorage.setItem('offertestraat.'+X_DISC+'.'+k,JSON.stringify(v));}catch(e){}}};
function xAmt(t){const m=String(t||'').match(/€\s*([\d.]+)(?:,(\d+))?/);return m?+m[1].replace(/\./g,'')+(m[2]?+('0.'+m[2]):0):0;}
function xToday(){return new Date().toLocaleDateString('nl-NL',{day:'2-digit',month:'short',year:'numeric'}).replace('.','');}
function xAgo(d){const s=(Date.now()-d.getTime())/1000;if(s<60)return 'zojuist';if(s<3600)return Math.floor(s/60)+' min geleden';if(s<86400)return Math.floor(s/3600)+' uur geleden';return fmtD(d);}
function xActive(){const p=X$('section.page.active');return p?p.id.replace('page-',''):'dashboard';}
function xInScope(r){return r.dataset.scope!=='0'&&(!r.dataset.vestiging||scoped(r.dataset.vestiging));}
function xIni(n){return String(n||'?').split(/\s+/).slice(0,2).map(w=>w[0]||'').join('').toUpperCase();}
function xLog(wat){AUDIT.unshift({d:new Date(),wie:USER.naam,wat});}
const X_PILL={Concept:'p-gray',Verzonden:'p-teal',Geaccepteerd:'p-mint',Bevestigd:'p-mint',Afgewezen:'p-crimson',Geannuleerd:'p-crimson'};
const X_ICO={
  bell:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/></svg>',
  gear:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-2.82 1.17V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-2.82-1.17l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 3 13H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 3.09V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 2.82 1.17l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>',
  doc:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>',
  user:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
  check:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>',
  flag:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/></svg>',
  trash:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/></svg>',
  arrow:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>'
};

function stSaveNu(){try{if(typeof stSave==='function')stSave();}catch(e){}}

/* ---------- Zijpaneel (drawer) ---------- */
document.body.insertAdjacentHTML('beforeend','<div id="xOverlay" onclick="drawerClose()"></div><aside id="xDrawer" role="dialog" aria-modal="true" aria-labelledby="xdTitle"><div class="xd-head"><b id="xdTitle"></b><button class="iconbtn" onclick="drawerClose()" title="Sluiten" aria-label="Sluiten">&times;</button></div><div id="xdBody"></div></aside>');
function drawerOpen(title,html){X$('#xdTitle').textContent=title;X$('#xdBody').innerHTML=html;document.body.classList.add('xd-open');const f=X$('#xdBody input,#xdBody select,#xdBody textarea,#xdBody button');if(f)setTimeout(()=>f.focus({preventScroll:true}),260);}
function drawerClose(){document.body.classList.remove('xd-open');}
document.addEventListener('keydown',e=>{if(e.key==='Escape')drawerClose();});
function xRow(k,v){return '<div class="xd-row"><span>'+k+'</span><b>'+v+'</b></div>';}

/* ---------- Instellingen ---------- */
const INST_DEF={start:'dashboard',compact:false,animaties:true,herinnerDagen:14,notif:{offerte:true,lead:true,review:true,onboarding:true,systeem:true},audModel:'uren',audTaal:'nl',audGaap:'nl'};
let INST=(()=>{const s=xLS.get('instellingen',{});return Object.assign({},INST_DEF,s,{notif:Object.assign({},INST_DEF.notif,s.notif||{})});})();
function instApply(){document.body.classList.toggle('compact',!!INST.compact);document.body.classList.toggle('no-anim',!INST.animaties);}
function instSet(k,v,sub){if(sub)INST[k][sub]=v;else INST[k]=v;xLS.set('instellingen',INST);instApply();notifBadge();toast('Instelling opgeslagen');}
const INST_START={dashboard:'Dashboard',prospects:'Leads',presentatie:'Bedrijfspresentatie',calculatie:'Calculatie',offertes:'Offertes',opdrachten:'Opdrachtbevestigingen',onboarding:'Onboarding'};
const NOTIF_TYPES={offerte:['Offertes en opdrachtbevestigingen','Offertes zonder reactie, akkoord of vragen van de klant'],lead:['Leads','Nieuwe leads voor je vestiging'],review:['Review en signaleringen','Afwijkende tarieven, prijs buiten de bandbreedte, ontbrekende onderbouwing'],onboarding:['Onboarding','Urgente en openstaande onboardingtaken'],systeem:['Systeem en testbevindingen','Nieuwe testbevindingen en systeemmeldingen']};
X$('.content').insertAdjacentHTML('beforeend','<section class="page" id="page-instellingen"><div class="page-head"><div><h1>Instellingen</h1><div class="page-sub">Stel in hoe Opmaat voor jou werkt. Je keuzes worden in deze browser bewaard.</div></div></div><div id="instBody"></div></section>');
navMap.instellingen='instellingen';
function xSwitch(on,js,label,sub){return '<label class="xsw"><input type="checkbox"'+(on?' checked':'')+' onchange="'+js+'"><span class="xsw-t"></span><span class="xsw-l"><b>'+label+'</b>'+(sub?'<small>'+sub+'</small>':'')+'</span></label>';}
function xSel(val,opts,js){return '<select onchange="'+js+'">'+Object.entries(opts).map(([k,v])=>'<option value="'+k+'"'+(String(k)===String(val)?' selected':'')+'>'+hx(v)+'</option>').join('')+'</select>';}
function renderInst(){
  const card=(t,s,b)=>'<div class="card mb16"><div class="fsection" style="border-bottom:none"><div class="fs-head"><div><div class="fs-title">'+t+'</div><div class="fs-sub">'+s+'</div></div></div>'+b+'</div></div>';
  let h=card('Profiel','Je gegevens in deze demo-omgeving',
    '<div class="frow"><div class="field"><label>Naam</label><input value="'+hx(USER.naam)+'" readonly></div><div class="field"><label>Rol</label><input value="'+hx(USER.rol)+(USER.scope==='vestiging'?' · '+hx(USER.vestiging):'')+'" readonly></div></div>'+
    '<div class="frow single"><div class="field"><label>Ingelogd als (demo)</label><select onchange="switchUser(this.value)">'+X$$('#userSel option').map(o=>'<option value="'+o.value+'"'+(o.value===USER.id?' selected':'')+'>'+hx(o.textContent)+'</option>').join('')+'</select><div class="hint">In productie volgt dit uit je V&amp;V-account.</div></div></div>');
  h+=card('Weergave','Startpagina en dichtheid van de schermen',
    '<div class="frow"><div class="field"><label>Startpagina</label>'+xSel(INST.start,INST_START,"instSet('start',this.value)")+'</div><div class="field"></div></div>'+
    xSwitch(INST.compact,"instSet('compact',this.checked)",'Compacte tabellen','Meer regels op één scherm')+
    xSwitch(INST.animaties,"instSet('animaties',this.checked)",'Animaties','Vloeiende overgangen tussen schermen en panelen'));
  h+=card('Meldingen','Kies waarvoor je een melding wilt ontvangen',
    Object.entries(NOTIF_TYPES).map(([k,v])=>xSwitch(INST.notif[k],"instSet('notif',this.checked,'"+k+"');notifDerived()",v[0],v[1])).join('')+
    '<div class="frow" style="margin-top:12px"><div class="field"><label>Herinnering bij offerte zonder reactie na (dagen)</label><input type="number" min="1" max="90" value="'+INST.herinnerDagen+'" onchange="instSet(\'herinnerDagen\',Math.max(1,+this.value||14));notifDerived()"></div><div class="field"></div></div>');
  if(X_AUD)h+=card('Standaarden Audit','Waarmee een nieuwe auditcalculatie start',
    '<div class="frow"><div class="field"><label>Prijsmodel</label>'+xSel(INST.audModel,{uren:'Uren × tarief',waarde:'Value based'},"instSet('audModel',this.value)")+'</div><div class="field"><label>Taal offerte en rapportage</label>'+xSel(INST.audTaal,AUD_TAAL,"instSet('audTaal',this.value)")+'</div></div>'+
    '<div class="frow"><div class="field"><label>Verslaggevingsstelsel</label>'+xSel(INST.audGaap,AUD_GAAP,"instSet('audGaap',this.value)")+'</div><div class="field"></div></div><div class="chint">Geldt voor nieuwe calculaties; bestaande calculaties houden hun keuzes.</div>');
  h+=card('Gegevens','Lokaal opgeslagen calculaties, meldingen en testbevindingen',
    '<div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn btn-ghost" onclick="instExport()">Calculaties exporteren (JSON)</button><button class="btn btn-ghost" onclick="instReset()">Instellingen herstellen</button><button class="btn btn-ghost" style="color:var(--crimson-dark)" onclick="instWipe()">Lokale gegevens wissen</button></div>'+
    '<div class="chint" style="margin-top:8px">Opslag: '+hx(STORE.mode)+'. '+Object.keys(STORE.items).length+' calculatie(s) bewaard.</div>');
  X$('#instBody').innerHTML=h;
}
function xDownload(naam,inhoud,type){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([inhoud],{type:type||'text/plain'}));a.download=naam;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},500);}
function instExport(){const n=Object.keys(STORE.items).length;if(!n){toast('Er zijn nog geen opgeslagen calculaties');return;}xDownload('opmaat-'+X_DISC+'-calculaties.json',JSON.stringify(STORE.items,null,2),'application/json');xLog('Calculaties geëxporteerd ('+n+')');toast(n+' calculatie(s) geëxporteerd');}
function instReset(){if(!confirm('Alle instellingen terugzetten naar de standaard?'))return;INST=JSON.parse(JSON.stringify(INST_DEF));xLS.set('instellingen',INST);instApply();renderInst();toast('Instellingen hersteld');}
function instWipe(){if(!confirm('Alle lokaal opgeslagen calculaties, meldingen, testbevindingen en instellingen van de omgeving '+X_DISC_NAAM+' wissen? Dit kan niet ongedaan worden gemaakt.'))return;
  try{Object.keys(localStorage).filter(k=>k.startsWith('offertestraat.'+X_DISC+'.')).forEach(k=>localStorage.removeItem(k));}catch(e){}location.hash='';location.reload();}
/* nieuwe auditcalculaties starten met de standaarden uit de instellingen */
if(X_AUD){const _adInst=audDefaults;audDefaults=function(){const d=_adInst();d.model=INST.audModel;d.taal=INST.audTaal;d.gaap=INST.audGaap;return d;};}

/* ---------- Meldingen ---------- */
/* De demodata begint bij elke start opnieuw; daarom bewaren we alleen wat je gelezen of verwijderd hebt. */
let NOTIF_GONE=xLS.get('meldingenWeg',[]),NOTIF_READ=xLS.get('meldingenGelezen',[]);
let NOTIF=[{id:'seed-lead',type:'lead',t:'Nieuwe lead via de website',s:'Drechtsteden Installatie B.V. · vestiging Dordrecht',page:'prospects',ts:Date.now()-26*3600e3,read:NOTIF_READ.includes('seed-lead')}].filter(n=>!NOTIF_GONE.includes(n.id));
function notifSave(){NOTIF.forEach(n=>{if(n.read&&!NOTIF_READ.includes(n.id))NOTIF_READ.push(n.id);});xLS.set('meldingenGelezen',NOTIF_READ.slice(-200));xLS.set('meldingenWeg',NOTIF_GONE.slice(-200));}
function notifOn(n){return INST.notif[n.type]!==false;}
function notifCount(){return NOTIF.filter(n=>!n.read&&notifOn(n)).length;}
function notifBadge(){const c=notifCount();X$$('[data-notif-badge]').forEach(b=>{b.textContent=c;b.style.display=c?'':'none';});}
function notify(type,t,s,page,id){id=id||'n'+Date.now()+Math.random().toString(36).slice(2,6);if(NOTIF_GONE.includes(id))return;
  const ex=NOTIF.find(n=>n.id===id);if(ex){if(ex.t!==t||ex.s!==s){ex.t=t;ex.s=s;ex.read=false;ex.ts=Date.now();}}
  else NOTIF.unshift({id,type,t,s,page,ts:Date.now(),read:NOTIF_READ.includes(id)});notifSave();notifBadge();}
function notifDrop(id){NOTIF=NOTIF.filter(n=>n.id!==id);}
/* meldingen die volgen uit de stand van zaken: offertes zonder reactie, OB's ter ondertekening, signaleringen, urgente taken */
function notifDerived(){
  const keep=new Set();
  X$$('#offRows tr').filter(r=>xInScope(r)&&r.dataset.status==='Verzonden').forEach(r=>{const nr=r.children[1].textContent.trim(),id='off-'+nr;keep.add(id);
    notify('offerte','Offerte '+nr+' wacht op reactie',X$('.cellmain',r).textContent.trim()+' · '+r.children[2].textContent.trim()+' · opvolgen na '+INST.herinnerDagen+' dagen','offertes',id);});
  X$$('#obRows tr').filter(r=>r.dataset.status==='Verzonden').forEach(r=>{const nr=r.children[0].textContent.trim(),id='ob-'+nr;keep.add(id);
    notify('offerte','Opdrachtbevestiging '+nr+' wacht op ondertekening',X$('.prospectcell .cellmain',r).textContent.trim(),'opdrachten',id);});
  try{if(X_AUD&&CALC.entities.some(e=>e.aud)){const s=audSignals();if(s.length){const id='sig-'+CALC.nr;keep.add(id);notify('review',s.length+' signalering'+(s.length>1?'en':'')+' in calculatie '+CALC.nr,s[0].t,'calculatie',id);}}}catch(e){}
  Object.entries(ONB).forEach(([naam,o])=>{const u=o.tasks.filter(t=>t.urgent&&t.status!=='done').length;if(u){const id='onb-'+naam;keep.add(id);notify('onboarding',u+' urgente onboardingtaak'+(u>1?'en':'')+' bij '+naam,o.tasks.find(t=>t.urgent&&t.status!=='done').t,'onboarding',id);}});
  NOTIF=NOTIF.filter(n=>!/^(off|ob|sig|onb)-/.test(n.id)||keep.has(n.id));notifSave();notifBadge();
}
function notifOpen(){
  notifDerived();const list=NOTIF.filter(notifOn);
  const lab={offerte:'Offerte',lead:'Lead',review:'Review',onboarding:'Onboarding',systeem:'Systeem'};
  drawerOpen('Meldingen','<div class="xd-tools"><span>'+notifCount()+' ongelezen</span><span><button class="link" onclick="notifReadAll()">Alles gelezen</button> · <button class="link" onclick="go(\'instellingen\')">Instellingen</button></span></div>'+
    (list.length?list.map(n=>'<div class="xn'+(n.read?'':' unread')+'" onclick="notifGo(\''+n.id+'\')" role="button" tabindex="0" onkeydown="if(event.key===\'Enter\')notifGo(\''+n.id+'\')"><span class="xn-dot"></span><div class="xn-b"><div class="xn-t">'+hx(n.t)+'</div><div class="xn-s">'+hx(n.s||'')+'</div><div class="xn-m"><span class="pill p-gray">'+lab[n.type]+'</span> '+xAgo(new Date(n.ts))+'</div></div><button class="iconbtn" title="Melding verwijderen" onclick="event.stopPropagation();notifDel(\''+n.id+'\')">&times;</button></div>').join('')
      :'<div class="xd-empty">Geen meldingen. Je bent helemaal bij.</div>'));
}
function notifGo(id){const n=NOTIF.find(x=>x.id===id);if(!n)return;n.read=true;notifSave();notifBadge();drawerClose();if(n.page)go(n.page);}
function notifDel(id){NOTIF_GONE.push(id);notifDrop(id);notifSave();notifBadge();notifOpen();}
function notifReadAll(){NOTIF.forEach(n=>n.read=true);notifSave();notifBadge();notifOpen();}

/* ---------- Activiteitenlog ---------- */
const ACT_SEED=[
 {t:'Nieuwe lead toegevoegd',s:'Bakkerij van Dijk B.V.',page:'prospects',d:new Date(Date.now()-2*3600e3),c:'mint',i:'user'},
 {t:'Offerte verzonden',s:'OFF-2025-0047 — € 12.500',page:'offertes',d:new Date(Date.now()-4*3600e3),c:'teal',i:'doc'},
 {t:'Offerte geaccepteerd',s:'OFF-2025-0042 — Tech Solutions B.V.',page:'klanten',d:new Date(Date.now()-27*3600e3),c:'mint',i:'check'},
 {t:'Onboarding gestart',s:'De Groot Advies B.V.',page:'onboarding',d:new Date(Date.now()-30*3600e3),c:'navy',i:'flag'}];
/* logregels krijgen een bestemming op basis van hun onderwerp, zodat elke activiteit klikbaar is */
function actPage(t){const m=[[/opdrachtbevestiging|herbevestig/i,'opdrachten'],[/onboarding/i,'onboarding'],[/klant aangemaakt/i,'klanten'],[/offerte/i,'offertes'],[/lead|prospect/i,'prospects'],[/presentatie/i,'presentatie'],[/calculatie|tarief|value based/i,'calculatie'],[/bevinding/i,'bevindingen'],[/instelling|ingelogd/i,'instellingen']].find(x=>x[0].test(t));return m?m[1]:'';}
function actItems(){return AUDIT.map(a=>({t:a.wat,s:a.wie,d:a.d,c:'teal',i:'doc',page:actPage(a.wat)})).concat(ACT_SEED).sort((a,b)=>b.d-a.d);}
function actGo(p){drawerClose();if(p)go(p);else actOpen();}
function actHTML(a){return '<div class="act xclick" onclick="actGo(\''+(a.page||'')+'\')" onkeydown="if(event.key===\'Enter\')actGo(\''+(a.page||'')+'\')" role="button" tabindex="0"><div class="chip '+a.c+'">'+X_ICO[a.i]+'</div><div><div class="a-t">'+hx(a.t)+'</div><div class="a-s">'+hx(a.s||'')+'</div></div><div class="a-time">'+xAgo(a.d)+'</div></div>';}
function actOpen(){const l=actItems();drawerOpen('Activiteitenlog','<div class="xd-tools"><span>'+l.length+' activiteiten</span><span>'+(USER.scope==='beheer'?'<button class="link" onclick="drawerClose();BEHEER_TAB=\'log\';go(\'beheer\')">Volledig logboek</button>':'')+'</span></div><div class="act-list xd-act">'+l.map(actHTML).join('')+'</div>');}

/* ---------- Klikbare tegels ---------- */
function xTile(el,fn,title){if(!el)return;el.classList.add('xtile');el.setAttribute('role','button');el.setAttribute('tabindex','0');if(title)el.title=title;el.onclick=fn;el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();fn();}};}
function xTiles(sel,fns){X$$(sel).forEach((el,i)=>{if(fns[i])xTile(el,fns[i][0],fns[i][1]);});}
function xScrollTo(el){if(el)el.scrollIntoView({behavior:INST.animaties?'smooth':'auto',block:'start'});}
function xPill(page,f){const b=X$('#page-'+page+' .fpill[data-f="'+f+'"]');if(b)b.click();xScrollTo(X$('#page-'+page+' .tablecard'));}

/* ---------- Dashboard ---------- */
function dashRefresh(){
  const leads=X$$('#prospectRows tr').filter(xInScope),act=leads.filter(r=>!/onboarding|afgerond/i.test(r.dataset.status||''));
  const offs=X$$('#offRows tr').filter(xInScope),open=offs.filter(r=>['Concept','Verzonden'].includes(r.dataset.status));
  const obs=X$$('#obRows tr'),onb=Object.values(ONB);
  const data=[[act.length,'Actieve leads',act.filter(r=>r.dataset.status==='Nieuw').length+' nieuw',act.filter(r=>r.dataset.status==='In gesprek').length+' in gesprek'],
    [open.length,'Openstaande offertes',eur0(open.reduce((s,r)=>s+xAmt(r.children[2].textContent),0))+' totaal',open.filter(r=>r.dataset.status==='Verzonden').length+' verzonden'],
    [obs.length,'Opdrachtbevestigingen',obs.filter(r=>r.dataset.status==='Verzonden').length+' wachtend op ondertekening',obs.filter(r=>r.dataset.status==='Bevestigd').length+' bevestigd'],
    [onb.length,'Onboarding trajecten',onb.reduce((s,o)=>s+o.tasks.filter(t=>t.status!=='done').length,0)+' open taken','Actief']];
  X$$('#page-dashboard .grid-4 .stat').forEach((el,i)=>{const d=data[i];X$('.num',el).textContent=d[0];X$('.lbl',el).textContent=d[1];X$('.foot',el).textContent=d[2];const tr=X$('.trend',el);if(tr){tr.textContent=d[3];tr.className='trend neutral';}});
  xTiles('#page-dashboard .grid-4 .stat',[[()=>go('prospects'),'Naar leads'],[()=>go('offertes'),'Naar offertes'],[()=>go('opdrachten'),'Naar opdrachtbevestigingen'],[()=>go('onboarding'),'Naar onboarding']]);
  const al=X$('#page-dashboard .act-list');if(al)al.innerHTML=actItems().slice(0,5).map(actHTML).join('');
  notifDerived();
}

/* ---------- Offertes: cijfers, paginering en detail ---------- */
let OFFP=1;const OFF_PER=8;
function offRefresh(){
  const rows=X$$('#offRows tr').filter(xInScope),n=s=>rows.filter(r=>r.dataset.status===s).length;
  const v=[rows.length,eur0(rows.reduce((s,r)=>s+xAmt(r.children[2].textContent),0)),n('Geaccepteerd'),n('Afgewezen')];
  X$$('#page-offertes .grid-4 .stat .num').forEach((el,i)=>el.textContent=v[i]);
  xTiles('#page-offertes .grid-4 .stat',[[()=>xPill('offertes','alle'),'Alle offertes'],[()=>xPill('offertes','alle'),'Alle offertes'],[()=>xPill('offertes','Geaccepteerd'),'Geaccepteerde offertes'],[()=>xPill('offertes','Afgewezen'),'Afgewezen offertes']]);
}
function offPaginate(){
  const vis=X$$('#offRows tr').filter(r=>r.style.display!=='none'),pages=Math.max(1,Math.ceil(vis.length/OFF_PER));OFFP=Math.min(OFFP,pages);
  vis.forEach((r,i)=>{if(Math.floor(i/OFF_PER)+1!==OFFP)r.style.display='none';});
  const pg=X$('#page-offertes .pagi');if(!pg)return;
  pg.style.display=pages>1?'':'none';
  pg.innerHTML='<button '+(OFFP===1?'disabled':'')+' onclick="offGoPage('+(OFFP-1)+')" aria-label="Vorige pagina">&lsaquo;</button>'+Array.from({length:pages},(_,i)=>'<button class="'+(i+1===OFFP?'cur':'')+'" onclick="offGoPage('+(i+1)+')">'+(i+1)+'</button>').join('')+'<button '+(OFFP===pages?'disabled':'')+' onclick="offGoPage('+(OFFP+1)+')" aria-label="Volgende pagina">&rsaquo;</button>';
}
var _foX=filterOff;filterOff=function(f,btn){OFFP=1;_foX(f,btn);offPaginate();};
function offGoPage(n){OFFP=n;_foX(currentOffFilter,null);offPaginate();}

let OFFD=null;
const OFFD_DEF={naam:'Bakkerij van Dijk B.V.',nr:'OFF-2024-0042',bedrag:'€ 12.450,00',status:'Geaccepteerd',vestiging:'Oud-Beijerland',datum:'15 jan 2025',contact:'Pieter van Dijk'};
function xOffData(tr){const lead=leadRow(X$('.cellmain',tr).textContent.trim());
  return {naam:X$('.cellmain',tr).textContent.trim(),nr:tr.children[1].textContent.trim(),bedrag:tr.children[2].textContent.trim(),status:tr.dataset.status,vestiging:tr.dataset.vestiging||'',datum:tr.children[5].textContent.trim(),contact:lead?lead.children[1].textContent.trim():'—',tr};}
X$('#offRows').addEventListener('click',e=>{const tr=e.target.closest('tr');if(tr)OFFD=xOffData(tr);},true);
X$('#prospectRows').addEventListener('click',e=>{const tr=e.target.closest('tr');if(!tr)return;const naam=X$('.cellmain',tr).textContent.trim(),o=offRow(naam);
  OFFD=o?xOffData(o):(naam===OFFD_DEF.naam?null:{naam,nr:'Offerte',bedrag:'—',status:'Verzonden',vestiging:tr.dataset.vestiging||'',datum:'',contact:tr.children[1].textContent.trim()});},true);
const XK={klant:new Set(KLANT_SEED),ob:new Map()};
function xAR(chip,ico,t,s,btn){return '<div class="actionrow"><div class="chip '+chip+'">'+X_ICO[ico]+'</div><div><div class="ar-t">'+t+'</div><div class="ar-s">'+s+'</div></div>'+btn+'</div>';}
function detailFill(){
  const d=OFFD||OFFD_DEF,sec=X$('#page-offerte-detail'),cards=X$$(':scope > .card',sec),acc=d.status==='Geaccepteerd';
  X$('.crumbs',sec).innerHTML='<a onclick="go(\'offertes\')">Offertes</a> &rsaquo; <b>'+hx(d.nr)+'</b>';
  X$('h1',sec).textContent='Offerte '+d.nr;
  X$('.page-sub',sec).textContent=d.naam+' — '+({Geaccepteerd:'geaccepteerd',Verzonden:'verzonden, wacht op reactie',Afgewezen:'afgewezen',Concept:'concept'}[d.status]||d.status)+(d.datum?' · '+d.datum:'');
  X$('.head-actions',sec).innerHTML='<span class="pill '+(X_PILL[d.status]||'p-gray')+'" style="font-size:12.5px;padding:6px 15px">'+hx(d.status)+'</span>';
  const v=X$$('.sumbox .v',cards[0]);[d.nr,d.naam,d.bedrag,d.contact||'—'].forEach((t,i)=>{if(v[i])v[i].textContent=t;});
  X$('.card-head > span',cards[0]).textContent='Overzicht van de offerte';
  const c=cards[1];X$$('.actionrow',c).forEach(e=>e.remove());const q=hx(d.naam).replace(/'/g,'&#39;');
  let h='';
  if(acc){const k=XK.klant.has(d.naam),ob=XK.ob.get(d.naam),onb=!!ONB[d.naam];
    X$('.card-title',c).lastChild.textContent=' Vervolgacties';X$('.card-head > span',c).innerHTML='In deze volgorde: klant aanmaken &rarr; opdrachtbevestiging &rarr; onboarding';
    h=xAR('teal','user','1. Maak de klant aan','Zet de prospect om in een klant in AFAS en Ilse; vereist vóór de opdrachtbevestiging',k?'<span class="klantrow-done">&#10003; Klant aangemaakt</span>':'<button class="btn btn-mint" onclick="xCreateKlant()">Klant aanmaken</button>')+
      xAR('mint','doc','2. Maak opdrachtbevestiging aan',k?(ob?'Opdrachtbevestiging '+ob+' is aangemaakt':'De klant is aangemaakt; de opdrachtbevestiging kan worden opgesteld'):'Kan pas worden uitgebracht nadat de klant is aangemaakt',ob?'<button class="btn btn-ghost" onclick="go(\'opdrachten\')">Bekijken</button>':'<button class="btn btn-mint"'+(k?'':' style="opacity:.45"')+' onclick="makeOB()">Aanmaken</button>')+
      xAR('navy','flag','3. Start onboarding via onboardingteam',onb?'De onboarding loopt; bekijk de checklist':'Stuur de klantgegevens door naar het onboardingteam om het proces te starten',onb?'<button class="btn btn-ghost" onclick="startOnb()">Naar checklist</button>':'<button class="btn btn-navy" onclick="startOnb()">Starten</button>');
  }else{X$('.card-title',c).lastChild.textContent=' Opvolgen';X$('.card-head > span',c).textContent='Wat is de volgende stap voor deze offerte?';
    if(d.status==='Verzonden')h=xAR('teal','bell','Stuur een herinnering','De klant krijgt een vriendelijke herinnering met de link naar de offerte','<button class="btn btn-ghost" onclick="offRemind()">Herinnering sturen</button>')+
      xAR('mint','check','De klant is akkoord','Markeer de offerte als geaccepteerd en ga door naar klant aanmaken','<button class="btn btn-mint" onclick="offSetStatus(\'Geaccepteerd\')">Markeer geaccepteerd</button>')+
      xAR('crimson','trash','De klant ziet ervan af','Markeer de offerte als afgewezen; ze blijft in het overzicht staan','<button class="btn btn-ghost" onclick="offSetStatus(\'Afgewezen\')">Markeer afgewezen</button>');
    else if(d.status==='Concept')h=xAR('teal','doc','Werk de offerte af','Open het concept om de offerte te bewerken en te delen met de klant','<button class="btn btn-mint" onclick="go(\'nieuwe-offerte\')">Concept openen</button>');
    else h=xAR('teal','doc','Nieuwe offerte uitbrengen','Maak een nieuwe offerte voor deze relatie, bijvoorbeeld met een aangepaste scope','<button class="btn btn-mint" onclick="go(\'nieuwe-offerte\')">Nieuwe offerte</button>')+
      (d.tr?xAR('navy','arrow','Toch in gesprek','Zet de offerte terug naar verzonden als de klant erop terugkomt','<button class="btn btn-ghost" onclick="offSetStatus(\'Verzonden\')">Heropenen</button>'):'');
  }
  c.insertAdjacentHTML('beforeend',h);const last=X$$('.actionrow',c).pop();if(last)last.style.marginBottom='20px';
  if(cards[2])cards[2].style.display=acc?'':'none';
}
function offSetStatus(st){const d=OFFD;if(!d||!d.tr){toast('Deze offerte staat niet in het overzicht');return;}
  d.status=d.tr.dataset.status=st;d.tr.children[3].innerHTML='<span class="pill '+X_PILL[st]+'">'+st+'</span>';d.tr.onclick=null;d.tr.setAttribute('onclick',"go('offerte-detail')");
  xLog('Offerte '+d.nr+' ('+d.naam+') gemarkeerd als '+st.toLowerCase());if(st==='Geaccepteerd')notify('offerte','Offerte '+d.nr+' is geaccepteerd',d.naam+' · maak nu de klant aan','klanten');
  detailFill();offRefresh();notifDerived();toast('Offerte '+d.nr+' is '+st.toLowerCase());}
function offRemind(){const d=OFFD||OFFD_DEF;xLog('Herinnering verstuurd voor offerte '+d.nr+' ('+d.naam+')');toast('Herinnering verstuurd naar '+d.naam);}
function xCreateKlant(){const d=OFFD||OFFD_DEF;createKlant({'Bakkerij van Dijk B.V.':'bakkerij','Tech Solutions B.V.':'tech'}[d.naam]||'x',d.naam);detailFill();}
var _ckX=createKlant;createKlant=function(key,naam){_ckX(key,naam);XK.klant.add(naam);xLog('Klant aangemaakt in AFAS en Ilse: '+naam);};
function detailSave(){const sec=X$('#page-offerte-detail');let mis=0;
  X$$('.field',sec).forEach(f=>{const inp=X$('input:not([type=checkbox]),select',f);if(!inp||!X$('.req',f)||inp.offsetParent===null)return;const leeg=!String(inp.value||'').trim()||/^Selecteer/.test(inp.value);f.classList.toggle('req-miss',leeg);if(leeg)mis++;});
  if(mis){toast(mis+' verplicht veld'+(mis>1?'en zijn':' is')+' nog leeg');return;}
  xLog('Aanvullende onboardinggegevens opgeslagen ('+(OFFD||OFFD_DEF).naam+')');toast('Gegevens opgeslagen');}

/* ---------- Opdrachtbevestigingen ---------- */
let OB_F='alle';
function obNext(){const n=X$$('#obRows tr').map(r=>+(r.children[0].textContent.match(/(\d+)$/)||[0,0])[1]).reduce((a,b)=>Math.max(a,b),0);return 'OB-'+new Date().getFullYear()+'-'+String(n+1).padStart(3,'0');}
function obData(tr){return {tr,nr:tr.children[0].textContent.trim(),naam:X$('.prospectcell .cellmain',tr).textContent.trim(),offerte:tr.children[2].textContent.trim(),status:tr.dataset.status,datum:tr.children[4].textContent.trim(),bedrag:tr.children[5].textContent.trim()};}
function obApply(){const q=(X$('#obSearch').value||'').toLowerCase();let n=0;
  X$$('#obRows tr').forEach(r=>{const ok=(OB_F==='alle'||r.dataset.status===OB_F)&&r.textContent.toLowerCase().includes(q);r.style.display=ok?'':'none';if(ok)n++;});
  X$('#obCount').textContent=n+' opdrachtbevestiging'+(n===1?'':'en')+' gevonden';}
filterOB=function(f,btn){OB_F=f;X$$('#page-opdrachten .fpill').forEach(b=>b.classList.toggle('active',b.dataset.f===f));obApply();};
function obRefresh(){
  const rows=X$$('#obRows tr'),n=s=>rows.filter(r=>r.dataset.status===s).length;
  rows.forEach(r=>{if(r.dataset.x)return;r.dataset.x=1;r.classList.add('clickable');r.addEventListener('click',e=>{if(!e.target.closest('button'))obOpen(r);});});
  const v=[rows.length,n('Bevestigd'),n('Verzonden'),n('Geannuleerd')];
  X$$('#page-opdrachten .grid-4 .stat .num').forEach((el,i)=>el.textContent=v[i]);
  xTiles('#page-opdrachten .grid-4 .stat',[[()=>xPill('opdrachten','alle'),'Alle opdrachtbevestigingen'],[()=>xPill('opdrachten','Bevestigd'),'Bevestigd'],[()=>xPill('opdrachten','Verzonden'),'Verzonden'],[()=>xPill('opdrachten','Geannuleerd'),'Geannuleerd']]);
  obApply();
}
function obOpen(tr){const d=obData(tr),q="'"+d.nr+"'";let a='';
  if(d.status==='Concept')a='<button class="btn btn-mint" onclick="obSet('+q+',\'Verzonden\')">Versturen ter ondertekening (PKI)</button><button class="btn btn-ghost" onclick="obSet('+q+',\'Geannuleerd\')">Annuleren</button>';
  if(d.status==='Verzonden')a='<button class="btn btn-mint" onclick="obSet('+q+',\'Bevestigd\')">Markeer als bevestigd</button><button class="btn btn-ghost" onclick="obRemind('+q+')">Herinnering sturen</button><button class="btn btn-ghost" onclick="obSet('+q+',\'Geannuleerd\')">Annuleren</button>';
  if(d.status==='Bevestigd')a=(hbData[d.nr]?'<button class="btn btn-mint" onclick="drawerClose();openHerbevestig('+q+')">Opdracht herbevestigen</button>':'')+'<button class="btn btn-navy" onclick="drawerClose();startOnb(\''+d.naam.replace(/'/g,"\\'")+'\',true)">Naar onboarding</button>';
  if(d.status==='Geannuleerd')a='<button class="btn btn-ghost" onclick="obSet('+q+',\'Concept\')">Terugzetten naar concept</button>';
  drawerOpen('Opdrachtbevestiging '+d.nr,xRow('Klant',hx(d.naam))+xRow('Offerte',hx(d.offerte))+xRow('Status','<span class="pill '+X_PILL[d.status]+'">'+d.status+'</span>')+xRow('Aangemaakt',hx(d.datum))+xRow('Bedrag',hx(d.bedrag))+
    '<div class="xd-actions">'+a+'</div><div class="chint" style="margin-top:14px">Een opdrachtbevestiging wordt via PKI ondertekend. Na bevestiging start de onboarding.</div>');}
function obFind(nr){return X$$('#obRows tr').find(r=>r.children[0].textContent.trim()===nr);}
function obSet(nr,st){const tr=obFind(nr);if(!tr)return;tr.dataset.status=st;tr.children[3].innerHTML='<span class="pill '+X_PILL[st]+'">'+st+'</span>';
  xLog('Opdrachtbevestiging '+nr+' gezet op '+st.toLowerCase());if(st==='Bevestigd')notify('offerte','Opdrachtbevestiging '+nr+' is bevestigd',obData(tr).naam+' · de onboarding kan starten','onboarding');
  obRefresh();notifDerived();obOpen(tr);toast('Opdrachtbevestiging '+nr+': '+st.toLowerCase());}
function obRemind(nr){xLog('Herinnering verstuurd voor opdrachtbevestiging '+nr);toast('Herinnering verstuurd voor '+nr);}
function obCreate(naam,offNr,bedrag){
  if(!XK.klant.has(naam)){toast('Maak eerst de klant aan — een opdrachtbevestiging kan alleen aan een aangemaakte klant worden uitgebracht');return false;}
  if(XK.ob.has(naam)){toast('Er is al een opdrachtbevestiging voor '+naam+': '+XK.ob.get(naam));return false;}
  const nr=obNext(),tr=document.createElement('tr');tr.dataset.status='Concept';
  tr.innerHTML='<td class="cellmain">'+nr+'</td><td><div class="prospectcell"><span class="initials i-teal">'+hx(xIni(naam))+'</span><div><div class="cellmain">'+hx(naam)+'</div><div class="cellsub">zojuist aangemaakt</div></div></div></td><td>'+hx(offNr||'—')+'</td><td><span class="pill p-gray">Concept</span></td><td>'+xToday()+'</td><td class="amount">'+hx(bedrag||'—')+'</td><td></td>';
  X$('#obRows').prepend(tr);XK.ob.set(naam,nr);xLog('Opdrachtbevestiging '+nr+' aangemaakt voor '+naam);return nr;}
makeOB=function(){const d=OFFD||OFFD_DEF,nr=obCreate(d.naam,d.nr,d.bedrag);if(!nr)return;go('opdrachten');toast('Opdrachtbevestiging '+nr+' aangemaakt voor '+d.naam);};
function obNew(){
  const kand=X$$('#offRows tr').filter(r=>xInScope(r)&&r.dataset.status==='Geaccepteerd').map(xOffData).map(d=>({naam:d.naam,nr:d.nr,bedrag:d.bedrag}));
  [['Bakkerij van Dijk B.V.','OFF-2024-0042','€ 12.450,00'],['Tech Solutions B.V.','OFF-2025-0042','€ 8.900,00'],['De Groot Advies B.V.','OFF-2025-0031','€ 4.200,00']].forEach(k=>{if(!kand.some(x=>x.naam===k[0]))kand.push({naam:k[0],nr:k[1],bedrag:k[2]});});
  drawerOpen('Nieuwe opdrachtbevestiging','<div class="chint" style="margin:0 0 12px">Kies een geaccepteerde offerte. De klant moet eerst zijn aangemaakt in AFAS en Ilse.</div>'+
    kand.map((k,i)=>{const kl=XK.klant.has(k.naam),ob=XK.ob.get(k.naam);return '<div class="xd-item"><div><b>'+hx(k.naam)+'</b><small>'+hx(k.nr)+' · '+hx(k.bedrag)+' · '+(kl?'klant aangemaakt':'nog geen klant')+'</small></div>'+
      (ob?'<span class="pill p-gray">'+ob+'</span>':kl?'<button class="btn btn-mint" onclick="obNewGo('+i+')">Aanmaken</button>':'<button class="btn btn-ghost" onclick="drawerClose();go(\'klanten\')">Klant aanmaken</button>')+'</div>';}).join(''));
  obNew.kand=kand;}
function obNewGo(i){const k=obNew.kand[i],nr=obCreate(k.naam,k.nr,k.bedrag);if(!nr)return;obRefresh();drawerClose();toast('Opdrachtbevestiging '+nr+' aangemaakt voor '+k.naam);const tr=obFind(nr);if(tr)obOpen(tr);}

/* ---------- Onboarding ---------- */
const ONB=ONB_SEED();   // beginstand uit shared/js/seed.js
let ONB_CUR='Bakkerij van Dijk B.V.',ONB_F='alle';
const ONB_ST={open:['Open','p-gray'],doing:['In uitvoering','p-teal'],done:['Voltooid','p-mint']};
(function onbInit(){const sec=X$('#page-onboarding'),sels=X$$('select',sec);sels[0].id='onbKlant';sels[1].id='onbStatus';
  sels[0].setAttribute('onchange','ONB_CUR=this.value;onbRender()');sels[1].setAttribute('onchange','ONB_F=this.value;onbRender()');
  sels[1].innerHTML='<option value="alle">Alle statussen</option><option value="open">Open</option><option value="doing">In uitvoering</option><option value="done">Voltooid</option><option value="urgent">Urgent</option>';
  X$('#task1').closest('.card').id='onbCard';const hb=X$$('.head-actions button',sec);hb[0].setAttribute('onclick','onbExport()');hb[1].setAttribute('onclick','onbAdd()');
  X$$('.grid-4 .stat .num',sec)[2].id='st-urgent';})();
function onbRender(){
  if(!ONB[ONB_CUR])ONB_CUR=Object.keys(ONB)[0];const o=ONB[ONB_CUR],T=o.tasks,n=s=>T.filter(t=>t.status===s).length;
  X$('#onbKlant').innerHTML=Object.keys(ONB).map(k=>'<option value="'+hx(k)+'"'+(k===ONB_CUR?' selected':'')+'>Klant: '+hx(k)+'</option>').join('');X$('#onbStatus').value=ONB_F;
  X$('#st-done').textContent=n('done');X$('#st-doing').textContent=n('doing');X$('#st-open').textContent=n('open');X$('#st-urgent').textContent=T.filter(t=>t.urgent&&t.status!=='done').length;
  X$('#taskBadge').textContent=T.length+' ta'+(T.length===1?'ak':'ken');
  const pct=T.length?Math.round(n('done')/T.length*100):0;X$('#pfill').style.width=pct+'%';X$('#ptext').textContent=pct+'% voltooid'+(n('doing')?' · '+n('doing')+' in uitvoering':'');
  const vis=T.map((t,i)=>[t,i]).filter(([t])=>ONB_F==='alle'||(ONB_F==='urgent'?t.urgent&&t.status!=='done':t.status===ONB_F));
  X$('#onbCard').innerHTML='<div class="card-head" style="padding-bottom:6px"><div class="card-title"><span class="dot" style="background:var(--teal)"></span> Klant: '+hx(ONB_CUR)+'</div><span class="pill p-gray">Gestart: '+hx(o.start)+'</span></div>'+
    '<div style="padding:0 22px 14px;font-size:12.5px;color:var(--muted)">Vink een taak af als ze klaar is, of klik op de status om die te wijzigen.</div>'+
    (vis.length?vis.map(([t,i])=>'<div class="task'+(t.status==='doing'?' doing':'')+(t.status==='done'?' done':'')+'"><input type="checkbox"'+(t.status==='done'?' checked':'')+' onchange="onbSet('+i+',this.checked?\'done\':\'open\')" aria-label="Taak voltooid">'+
      '<div style="flex:1"><div class="t-t">'+hx(t.t)+' <button class="pill '+ONB_ST[t.status][1]+' xpillbtn" title="Klik om de status te wijzigen" onclick="onbCycle('+i+')">'+ONB_ST[t.status][0]+'</button>'+(t.urgent&&t.status!=='done'?' <span class="pill p-crimson">Urgent</span>':'')+'</div><div class="t-s">'+hx(t.s||'')+'</div></div>'+
      '<div class="t-meta"><span>Eigenaar: '+hx(t.wie||'—')+'</span><span>Deadline: '+hx(t.datum||'—')+'</span><span class="rowicons"><button class="iconbtn'+(t.urgent?' on':'')+'" title="'+(t.urgent?'Urgent uitzetten':'Markeer als urgent')+'" onclick="onbUrgent('+i+')">'+X_ICO.flag+'</button><button class="iconbtn" title="Taak verwijderen" onclick="onbDel('+i+')">'+X_ICO.trash+'</button></span></div></div>').join('')
      :'<div class="xd-empty" style="padding:18px 22px">Geen taken met deze status.</div>')+
    '<div class="tfoot" style="border-top:1px solid var(--line);margin-top:16px"><span>Laatste update: '+hx(o.upd||'18 jan 2025 om 14:32')+'</span><button class="link" onclick="onbAdd()">+ Taak toevoegen</button></div>';
  xTiles('#page-onboarding .grid-4 .stat',[[()=>onbFilter('done'),'Voltooide taken'],[()=>onbFilter('doing'),'Taken in uitvoering'],[()=>onbFilter('urgent'),'Urgente taken'],[()=>onbFilter('open'),'Open taken']]);
}
function onbFilter(f){ONB_F=ONB_F===f?'alle':f;onbRender();xScrollTo(X$('#onbCard'));}
function onbTouch(){const d=new Date();ONB[ONB_CUR].upd=xToday()+' om '+d.toLocaleTimeString('nl-NL',{hour:'2-digit',minute:'2-digit'});}
function onbSet(i,st){const t=ONB[ONB_CUR].tasks[i];t.status=st;onbTouch();xLog('Onboardingtaak "'+t.t+'" ('+ONB_CUR+'): '+ONB_ST[st][0].toLowerCase());onbRender();notifDerived();
  if(ONB[ONB_CUR].tasks.every(x=>x.status==='done')){toast('Alle onboardingtaken voor '+ONB_CUR+' zijn voltooid');notify('onboarding','Onboarding afgerond: '+ONB_CUR,'Alle taken zijn voltooid','onboarding');}}
function onbCycle(i){const o=['open','doing','done'],t=ONB[ONB_CUR].tasks[i];onbSet(i,o[(o.indexOf(t.status)+1)%3]);}
function onbUrgent(i){const t=ONB[ONB_CUR].tasks[i];t.urgent=!t.urgent;onbTouch();onbRender();notifDerived();toast(t.urgent?'Taak gemarkeerd als urgent':'Urgent uitgezet');}
function onbDel(i){const t=ONB[ONB_CUR].tasks[i];if(!confirm('Taak "'+t.t+'" verwijderen?'))return;ONB[ONB_CUR].tasks.splice(i,1);onbTouch();xLog('Onboardingtaak verwijderd: '+t.t+' ('+ONB_CUR+')');onbRender();notifDerived();}
function onbAdd(){drawerOpen('Taak toevoegen','<div class="chint" style="margin:0 0 12px">Voor '+hx(ONB_CUR)+'</div>'+
  '<div class="field"><label>Taak <span class="req">*</span></label><input id="onbT" placeholder="Bijv. Machtigingen Belastingdienst aangevraagd"></div>'+
  '<div class="field"><label>Omschrijving</label><textarea id="onbS" placeholder="Wat moet er gebeuren?"></textarea></div>'+
  '<div class="frow"><div class="field"><label>Eigenaar</label><input id="onbW" value="'+hx(USER.naam)+'"></div><div class="field"><label>Deadline</label><input id="onbD" type="date"></div></div>'+
  '<label class="checkline"><input type="checkbox" id="onbU"> Urgent</label><div class="xd-actions"><button class="btn btn-mint" onclick="onbAddSave()">Taak toevoegen</button><button class="btn btn-ghost" onclick="drawerClose()">Annuleren</button></div>');}
function onbAddSave(){const t=X$('#onbT').value.trim();if(!t){X$('#onbT').closest('.field').classList.add('req-miss');toast('Geef de taak een naam');return;}
  const dv=X$('#onbD').value,datum=dv?new Date(dv).toLocaleDateString('nl-NL',{day:'2-digit',month:'short',year:'numeric'}).replace('.',''):'';
  ONB[ONB_CUR].tasks.push({t,s:X$('#onbS').value.trim(),wie:X$('#onbW').value.trim(),datum,status:'open',urgent:X$('#onbU').checked});onbTouch();xLog('Onboardingtaak toegevoegd: '+t+' ('+ONB_CUR+')');
  ONB_F='alle';drawerClose();onbRender();notifDerived();toast('Taak toegevoegd');}
function onbExport(){const q=v=>'"'+String(v||'').replace(/"/g,'""')+'"',o=ONB[ONB_CUR];
  xDownload('onboarding-'+slug(ONB_CUR)+'.csv','\ufeff'+['Klant;Taak;Omschrijving;Eigenaar;Deadline;Status;Urgent'].concat(o.tasks.map(t=>[ONB_CUR,t.t,t.s,t.wie,t.datum,ONB_ST[t.status][0],t.urgent?'ja':'nee'].map(q).join(';'))).join('\r\n'),'text/csv');
  xLog('Onboardingchecklist geëxporteerd ('+ONB_CUR+')');toast('Checklist geëxporteerd als CSV');}
startOnb=function(naam,stil){naam=naam||(OFFD||OFFD_DEF).naam;
  if(!ONB[naam]){if(!XK.klant.has(naam)){toast('Maak eerst de klant aan; daarna kan de onboarding starten');return;}
    const d=n=>{const x=new Date(Date.now()+n*864e5);return x.toLocaleDateString('nl-NL',{day:'2-digit',month:'short',year:'numeric'}).replace('.','');};
    ONB[naam]={start:xToday(),tasks:onbStd([d(5),d(10),d(14)])};xLog('Onboarding gestart voor '+naam);notify('onboarding','Onboarding gestart: '+naam,'Klantgegevens doorgestuurd naar het onboardingteam','onboarding');
    if(!stil)toast('Onboarding gestart — klantgegevens doorgestuurd naar het onboardingteam');}
  ONB_CUR=naam;ONB_F='alle';go('onboarding');};

/* ---------- Leads: detailpaneel, branche en invoer van een nieuwe lead ---------- */
const BRANCHES=['Bouw en installatie','Handel en groothandel','Industrie en productie','Zakelijke dienstverlening','Zorg en welzijn','Transport en logistiek','Agrarisch en food','Horeca en recreatie','ICT en technologie','Vastgoed','Onderwijs en non-profit','Overig'];
function leadBranche(tr,v){if(v)tr.dataset.branche=v;else tr.removeAttribute('data-branche');
  const cel=X$('.prospectcell > div:last-child',tr)||tr.children[0];X$$('.lead-br',cel).forEach(el=>cel.removeChild(el));
  if(v)cel.insertAdjacentHTML('beforeend','<div class="cellsub lead-br">'+hx(v)+'</div>');}
function leadBrancheZet(naam,v){const tr=leadRow(naam);if(!tr)return;leadBranche(tr,v);xLog('Branche van '+naam+' gezet op '+(v||'onbekend'));toast(v?'Branche: '+v:'Branche gewist');}
/* nieuwe lead: datum als datumkiezer en een veld voor de branche */
(function(){
  const d=X$('#np-datum');if(d){d.type='date';d.removeAttribute('placeholder');d.max=new Date().toISOString().slice(0,10);}
  const kvk=X$$('#page-nieuwe-prospect .field').find(f=>/KvK-nummer/.test(f.textContent)),rij=kvk&&kvk.closest('.frow');
  if(rij&&!X$('#np-branche'))rij.insertAdjacentHTML('afterend','<div class="frow"><div class="field"><label>Branche</label><select id="np-branche"><option value="">Nog onbekend</option>'+BRANCHES.map(b=>'<option>'+b+'</option>').join('')+'</select><div class="hint">In welke branche is de prospect actief? Je ziet dit terug in de lijst en bij de lead.</div></div><div class="field"></div></div>');
  const sp=saveProspect;saveProspect=function(){const br=(X$('#np-branche')||{}).value||'',naam=(X$('#np-bedrijf')||{}).value.trim(),r=sp.apply(this,arguments);
    try{const tr=naam&&leadRow(naam);if(tr&&br&&!tr.dataset.branche)leadBranche(tr,br);}catch(e){}return r;};
})();
/* de vervolgstappen: wat is gedaan, wat is de logische volgende stap */
function leadStappen(naam){const calc=!!STORE.items[naam],off=offRow(naam),pres=AUDIT.some(a=>/presentatie/i.test(a.wat)&&a.wat.includes(naam));
  return [{k:'presentatie',n:2,t:'Bedrijfspresentatie',s:'Optioneel. Deel vooraf de presentatie van Visser & Visser, zodat de prospect weet wie we zijn.',klaar:pres,knop:'Presentatie delen'},
    {k:'calculatie',n:3,t:'Calculatie',s:calc?'Er is een calculatie opgeslagen. Je kunt haar nog aanpassen.':'Hier bereken je de prijs. De offerte wordt uit de calculatie opgebouwd, dus dit is de normale volgende stap.',klaar:calc,knop:calc?'Calculatie openen':'Calculatie starten'},
    {k:'offerte',n:4,t:'Offerte',s:off?'Er is een offerte voor deze lead. Open haar om verder te gaan.':calc?'De concept-offerte staat klaar, opgebouwd uit de calculatie.':'Maak eerst de calculatie. Alleen als je de prijs al weet, kun je een losse offerte zonder calculatie maken.',klaar:!!off&&off.dataset.status!=='Concept',knop:off||calc?'Offerte openen':'Losse offerte maken',los:!off&&!calc}].map(x=>{
    if(x.los&&typeof losMag==='function'&&!losMag(naam)){x.s='Voor deze lead loopt de offerte altijd via een calculatie. Maak eerst de calculatie; de offerte wordt daaruit opgebouwd.';x.knop='Eerst de calculatie';x.k='calculatie';}
    else if(x.los)x.s='Maak bij voorkeur eerst de calculatie. Een losse offerte zonder calculatie kan, maar vraagt een toelichting voor de reviewer.';
    return x;});}
function leadOpen(tr){const naam=X$('.cellmain',tr).textContent.trim(),q=naam.replace(/'/g,"\\'"),c=tr.children,st=leadStappen(naam),volgende=st.find(x=>!x.klaar&&!x.los&&x.k!=='presentatie')||st.find(x=>!x.klaar&&!x.los)||st[2];
  drawerOpen(naam,xRow('Contact',hx(c[1].textContent.trim()||'—'))+xRow('Status',c[2].innerHTML)+
    '<div class="xd-row"><span>Branche</span><select class="xd-sel" aria-label="Branche" onchange="leadBrancheZet(\''+q+'\',this.value)"><option value="">Nog onbekend</option>'+BRANCHES.map(b=>'<option'+(tr.dataset.branche===b?' selected':'')+'>'+b+'</option>').join('')+(tr.dataset.branche&&!BRANCHES.includes(tr.dataset.branche)?'<option selected>'+hx(tr.dataset.branche)+'</option>':'')+'</select></div>'+
    xRow('Binnengekomen via',hx((typeof BRONNEN!=='undefined'&&BRONNEN[tr.dataset.bron])||'—'))+xRow('Vestiging',hx(tr.dataset.vestiging||'—'))+xRow('Toegevoegd',hx(c[c.length-2].textContent.trim()))+
    (typeof losRij==='function'?losRij(tr,q):'')+
    '<div class="xd-sub">Vervolgstappen</div><div class="chint" style="margin:0 0 10px">Stap 1 is deze lead. Je hoeft niet elke stap te doen, maar de offerte wordt opgebouwd uit de calculatie.</div>'+
    st.map(x=>'<div class="ls'+(x.klaar?' klaar':'')+(x===volgende?' nu':'')+'"><span class="ls-n" aria-hidden="true">'+(x.klaar?'':x.n)+'</span><div class="ls-b"><b>'+x.t+(x===volgende?' <span class="pill p-mint">volgende stap</span>':x.klaar?' <span class="pill p-gray">gedaan</span>':'')+'</b><span>'+x.s+'</span></div>'+
      '<button class="btn '+(x===volgende?'btn-mint':'btn-ghost')+'" onclick="leadGo(\''+q+'\',\''+x.k+'\')">'+x.knop+'</button></div>').join(''));}
function xPick(id,naam){const s=X$('#'+id);if(!s)return false;const o=[...s.options].find(x=>x.value===naam||x.textContent.trim()===naam);if(!o)return false;s.value=o.value;s.dispatchEvent(new Event('change',{bubbles:true}));return true;}
function leadGo(naam,stap){drawerClose();
  if(stap==='presentatie'){go('presentatie');if(!xPick('presProspect',naam))toast(naam+' staat nog niet in de lijst van deze vestiging');}
  else if(stap==='calculatie'){if(STORE.items[naam])stOpenCalc(naam);else{go('calculatie');xPick('calcProspect',naam);}}
  else{const o=offRow(naam);if(STORE.items[naam]&&typeof stOpenConcept==='function')stOpenConcept(naam);else if(o)o.click();else{go('nieuwe-offerte');xPick('offProspect',naam);}}}
X$('#prospectRows').addEventListener('click',e=>{const tr=e.target.closest('tr');if(tr&&!e.target.closest('button,a,input,select'))leadOpen(tr);});

/* ---------- Tegels op overige pagina's ---------- */
function xSelText(id,txt){const s=X$('#'+id);if(!s)return;const o=[...s.options].find(x=>x.textContent.trim()===txt);s.value=o?o.value:'';s.dispatchEvent(new Event('change',{bubbles:true}));}
function tilesKlantinfo(){const sec=X$('#page-klantinfo'),first=X$$('.card',sec).find(c=>!c.classList.contains('stat')&&c.querySelector('.card-head,.card-title'));
  xTiles('#page-klantinfo .stat',[[()=>xScrollTo(first),'Naar de vastleggingen'],[()=>xScrollTo(first),'Naar de vastleggingen'],[()=>go('offertes'),'Naar offertes'],[()=>xScrollTo(X$$('button',sec).find(b=>/Herbevestig/i.test(b.textContent))||first),'Naar de oudste vastlegging']]);}
function tilesBestuur(){xTiles('#page-bestuur .stat',[[()=>go('prospects'),'Naar leads'],[()=>go('offertes'),'Naar offertes'],[()=>xScrollTo(X$('#page-bestuur table')),'Conversie per vestiging'],[()=>go('offertes'),'Naar offertes']]);}
function tilesFb(){const reset=()=>['fbFTester','fbFType','fbFPrio','fbFStatus','fbFScherm'].forEach(i=>{const s=X$('#'+i);if(s)s.value='';});
  const k=X$$('#fbKpis > *');[[()=>{reset();fbRender();},'Alle bevindingen'],[()=>{reset();xSelText('fbFPrio','Must have');},'Alleen must haves'],[()=>{reset();xSelText('fbFStatus','Nieuw');},'Nog niet beoordeeld']].forEach((f,i)=>xTile(k[i],f[0],f[1]));}
['renderKG','renderBestuur','fbRender'].forEach((n,i)=>{const o=window[n];if(typeof o!=='function')return;window[n]=function(){const r=o.apply(this,arguments);try{[tilesKlantinfo,tilesBestuur,tilesFb][i]();}catch(e){}return r;};});

/* ---------- Nieuwe offerte: gegevens volgen de gekozen prospect ---------- */
function offProspectFill(){const s=X$('#offProspect'),naam=s.value,l=leadRow(naam);X$('#offBedrijf').value=naam;
  const c=l?l.children[1].textContent.trim():'',m=l?(X$('.cellsub',l)||{textContent:''}).textContent.trim():'';
  X$('#offContact').value=c==='—'?'':c;X$('#offEmail').value=/@/.test(m)?m:'';}
function offProspectSync(){const s=X$('#offProspect'),have=new Set([...s.options].map(o=>o.textContent.trim()));
  X$$('#prospectRows tr').filter(xInScope).forEach(r=>{const n=X$('.cellmain',r).textContent.trim();if(!have.has(n)){const o=document.createElement('option');o.textContent=n;s.appendChild(o);}});}
X$('#offProspect').addEventListener('change',offProspectFill);

/* ---------- Navigatie: paginahooks, geschiedenis en zijbalk ---------- */
function xEnter(p){
  try{
    if(p==='dashboard')dashRefresh();
    if(p==='offertes'){offRefresh();filterOff(currentOffFilter,null);}
    if(p==='offerte-detail')detailFill();
    if(p==='opdrachten')obRefresh();
    if(p==='onboarding')onbRender();
    if(p==='instellingen')renderInst();
    if(p==='nieuwe-offerte')offProspectSync();
    if(p==='nieuwe-prospect'){const d=X$('#np-datum');if(d&&!d.value)d.value=new Date().toISOString().slice(0,10);}
    if(p==='klantinfo')tilesKlantinfo();
    if(p==='bestuur')renderBestuur();
    if(p==='beheer')renderBeheer();
    if(p==='bevindingen')fbLoad(false);
    if(p!=='dashboard')notifDerived();   // teller in de zijbalk actueel houden
  }catch(e){console.error(e);}
}
var _goX=go;go=function(p,noHist){
  if(p==='bevindingen'){stSaveNu();location.href='../overzicht/index.html#bevindingen';return;}   // overzicht van testbevindingen staat in het beheerdersdashboard
  if(!document.getElementById('page-'+p))p='dashboard';
  if(p==='herbevestig'&&noHist)p='opdrachten';   // zonder gekozen opdrachtbevestiging valt er niets te herbevestigen
  drawerClose();_goX(p);
  X$$('.nav-item[data-nav="instellingen"]').forEach(el=>el.classList.toggle('active',p==='instellingen'));
  if(!noHist&&location.hash!=='#'+p)history.pushState({p},'','#'+p);
  xEnter(p);
};
window.addEventListener('popstate',()=>go(location.hash.slice(1)||'dashboard',true));
var _suX=switchUser;switchUser=function(id){_suX(id);const us=X$('#userSel');if(us&&us.value!==id)us.value=id;const p=xActive();const nav=X$('.nav-item[data-nav="'+(navMap[p]||p)+'"]');if(nav&&nav.style.display==='none'){go('dashboard');return;}xEnter(p);};

/* zijbalk: meldingen en instellingen altijd bereikbaar */
X$('.sidebar .nav').insertAdjacentHTML('beforeend','<button class="nav-item" onclick="notifOpen()">'+X_ICO.bell+' Meldingen <span class="badge-count" data-notif-badge style="margin-left:auto"></span></button><button class="nav-item" data-nav="instellingen" onclick="go(\'instellingen\')">'+X_ICO.gear+' Instellingen</button>');
(function dashWire(){const hb=X$$('#page-dashboard .head-actions button');hb[0].setAttribute('onclick','notifOpen()');hb[1].setAttribute('onclick',"go('instellingen')");const b=X$('.badge-count',hb[0]);if(b)b.setAttribute('data-notif-badge','');
  const l=X$('#page-dashboard .card-head .link');if(l)l.setAttribute('onclick','actOpen()');
  const s=X$('#page-opdrachten .search input');s.id='obSearch';s.setAttribute('oninput','obApply()');X$('#page-opdrachten .head-actions button').setAttribute('onclick','obNew()');
  const sv=X$$('#page-offerte-detail button').find(b=>/Gegevens opslaan/.test(b.textContent));if(sv)sv.setAttribute('onclick','detailSave()');})();

/* acties die nog niet in het logboek kwamen, en meldingen bij gebeurtenissen */
function xWrap(name,after){const o=window[name];if(typeof o!=='function')return;window[name]=function(){const n=AUDIT.length,p=xActive(),a=arguments;const r=o.apply(this,a);const done=()=>{try{after({logged:AUDIT.length>n,moved:xActive()!==p,from:p,args:a});}catch(e){}};if(r&&typeof r.then==='function')r.then(done,done);else done();return r;};}
xWrap('saveProspect',x=>{if(x.moved){if(!x.logged)xLog('Nieuwe lead toegevoegd');notifDerived();}});
xWrap('sendOfferte',x=>{if(x.moved&&!x.logged)xLog('Offerte gedeeld met de klant');});
xWrap('sendPresentatie',x=>{if(!x.logged)xLog('Bedrijfspresentatie gedeeld');});
xWrap('sendHerbevestig',x=>{if(x.moved&&!x.logged)xLog('Herbevestiging verstuurd via PKI');});
xWrap('calcSave',()=>notifDerived());
xWrap('pvAkkoord',()=>notify('offerte','De klant heeft de offerte geaccepteerd',klantNaam()+' · via de klantomgeving','offertes'));
xWrap('pvVraag',()=>notify('offerte','De klant stelt een vraag over de offerte',klantNaam()+' · via de klantomgeving','offertes'));
xWrap('fbSubmit',x=>{if(FB.items.length)notify('systeem','Nieuwe testbevinding gemeld',(FB.items[0]&&(FB.items[0].tekst||FB.items[0].titel||''))||'','bevindingen');});

/* start */
instApply();notifBadge();
setTimeout(()=>{const h=location.hash.slice(1),p=document.getElementById('page-'+h)?h:INST.start;history.replaceState({p},'','#'+p);go(p,true);},350);
