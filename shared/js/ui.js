/* ===== Opmaat — beweging en smalle schermen, voor elke discipline =====
   Wordt als laatste script geladen (na app.js en app-extra.js). Stijl in shared/css/ui.css.
   Alle beweging volgt de instelling "Animaties" en de systeemvoorkeur voor minder beweging. */

function uiAnim(){return !document.body.classList.contains('no-anim')&&!document.hidden&&!(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches);}

/* ---------- Smalle schermen: balk bovenaan en uitklapmenu ---------- */
(function(){
  const side=document.querySelector('.sidebar'),main=document.querySelector('.main');if(!side||!main)return;
  const naam=(side.querySelector('.brand .name')||{}).textContent||'Opmaat',sub=(side.querySelector('.brand .sub')||{}).textContent||'';
  const logo=(side.querySelector('.brand img')||{}).src||'';
  side.id=side.id||'zijbalk';
  main.insertAdjacentHTML('afterbegin','<header id="mTop"><button class="mt-b" id="mMenu" aria-label="Menu openen" aria-controls="'+side.id+'" aria-expanded="false" onclick="uiNav()"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="20" y2="17"/></svg></button>'+
    (logo?'<img src="'+logo+'" alt="">':'')+'<div class="mt-n">'+naam+'<small>'+sub+'</small></div><span class="mt-s"></span>'+
    (typeof notifOpen==='function'?'<button class="mt-b" aria-label="Meldingen" onclick="notifOpen()"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/></svg><span class="badge-count" data-notif-badge></span></button>':'')+'</header>');
  document.body.insertAdjacentHTML('beforeend','<div id="mScrim" onclick="uiNav(false)"></div>');
  if(typeof notifBadge==='function')notifBadge();
  const fb=document.getElementById('fbBtn');if(fb&&!fb.getAttribute('aria-label')){fb.setAttribute('aria-label',fb.textContent.trim());fb.title=fb.textContent.trim();}
})();
function uiNav(open){const b=document.body,on=open===undefined?!b.classList.contains('nav-open'):!!open;b.classList.toggle('nav-open',on);
  const m=document.getElementById('mMenu');if(m){m.setAttribute('aria-expanded',on);m.setAttribute('aria-label',on?'Menu sluiten':'Menu openen');}
  if(on){const f=document.querySelector('.sidebar .nav-item.active')||document.querySelector('.sidebar .nav-item');if(f)setTimeout(()=>f.focus({preventScroll:true}),280);}}
document.addEventListener('keydown',e=>{if(e.key==='Escape')uiNav(false);});
document.querySelector('.sidebar').addEventListener('click',e=>{if(e.target.closest('.nav-item,.disc-switch'))uiNav(false);});
window.addEventListener('resize',()=>{if(window.innerWidth>960)uiNav(false);});

/* ---------- Cijfers tellen op bij het openen van een pagina ---------- */
function uiCount(el){
  const eind=el.textContent,m=eind.match(/^(\D*?)(\d[\d.]*)(,\d+)?(.*)$/);if(!m||el._uiTel)return;
  const doel=+m[2].replace(/\./g,'');if(!doel||doel>1e9)return;
  const punt=m[2].includes('.'),fmt=n=>m[1]+(punt?n.toLocaleString('nl-NL'):String(n))+(m[3]||'')+m[4];
  const t0=performance.now(),duur=650;let laatst=fmt(0);el.textContent=laatst;el._uiTel=1;
  const klaar=()=>{if(el._uiTel){el._uiTel=0;if(el.textContent===laatst)el.textContent=eind;}};
  (function stap(t){if(!el._uiTel)return;
    if(el.textContent!==laatst){el._uiTel=0;return;}          // iets anders heeft het cijfer bijgewerkt: niet overschrijven
    const p=Math.min(1,(t-t0)/duur),e=1-Math.pow(1-p,3);
    if(p>=1){klaar();return;}
    laatst=fmt(Math.round(doel*e));el.textContent=laatst;requestAnimationFrame(stap);})(t0);
  setTimeout(klaar,duur+400);                                  // vangnet als het tabblad op de achtergrond staat
}
function uiCountPage(p){if(!uiAnim())return;document.querySelectorAll('#page-'+p+' .stat .num, #page-'+p+' #fbKpis b').forEach(uiCount);}

/* ---------- Processtappen in de zijbalk ---------- */
function uiSteps(p){
  const steps=[...document.querySelectorAll('.sidebar .nav-item.step')],key=(typeof navMap!=='undefined'&&navMap[p])||p,i=steps.findIndex(s=>s.dataset.nav===key);
  steps.forEach((s,n)=>s.classList.toggle('passed',i>=0&&n<i));
}

/* ---------- Vloeiend wisselen van taal, prijsmodel en soort offerte ---------- */
function uiWissel(sel){if(!uiAnim())return;document.querySelectorAll(sel).forEach(el=>{el.classList.remove('ui-wissel');void el.offsetWidth;el.classList.add('ui-wissel');});}
['audLangSet','audDeckSet'].forEach(n=>{const o=window[n];if(typeof o==='function')window[n]=function(){const r=o.apply(this,arguments);uiWissel('#ocDeck');return r;};});
document.addEventListener('click',e=>{const o=e.target.closest('.aud-opt');if(o)setTimeout(()=>uiWissel('.aud-vb, .ctable.aud, .aud-model ~ *'),0);});

/* ---------- Bevestiging bij een mijlpaal ---------- */
document.body.insertAdjacentHTML('beforeend','<div id="uiMijl" role="dialog" aria-modal="true" aria-labelledby="uiMijlT" onclick="if(event.target===this)uiMijlDicht()"><div class="mj"><svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="28"/><path d="M20 33l8 8 16-17"/></svg><b id="uiMijlT"></b><span id="uiMijlS"></span><div class="mj-b" id="uiMijlB"></div></div></div>');
let uiMijlTimer=0;
function uiMijlpaal(titel,sub,knop,actie){
  const el=document.getElementById('uiMijl');document.getElementById('uiMijlT').textContent=titel;document.getElementById('uiMijlS').textContent=sub||'';
  uiMijlpaal.actie=actie||null;
  document.getElementById('uiMijlB').innerHTML=(knop?'<button class="btn btn-mint" onclick="uiMijlDicht(true)">'+knop+'</button>':'')+'<button class="btn btn-ghost" onclick="uiMijlDicht()">Sluiten</button>';
  el.classList.remove('show');void el.offsetWidth;el.classList.add('show');
  const b=el.querySelector('button');if(b)setTimeout(()=>b.focus({preventScroll:true}),300);
  clearTimeout(uiMijlTimer);if(!knop)uiMijlTimer=setTimeout(uiMijlDicht,3200);
}
function uiMijlDicht(doe){clearTimeout(uiMijlTimer);document.getElementById('uiMijl').classList.remove('show');const a=uiMijlpaal.actie;uiMijlpaal.actie=null;if(doe&&a)a();}
document.addEventListener('keydown',e=>{if(e.key==='Escape')uiMijlDicht();});
(function(){
  const na=(n,fn)=>{const o=window[n];if(typeof o==='function')window[n]=function(){const r=o.apply(this,arguments);try{fn.apply(this,arguments);}catch(e){}return r;};};
  na('offSetStatus',st=>{if(st==='Geaccepteerd'&&typeof OFFD!=='undefined'&&OFFD)uiMijlpaal('Offerte geaccepteerd',OFFD.naam+' is akkoord met offerte '+OFFD.nr+'. De volgende stap is de klant aanmaken.','Klant aanmaken',()=>{if(typeof xCreateKlant==='function')xCreateKlant();});});
  na('obSet',(nr,st)=>{if(st==='Bevestigd'){if(typeof drawerClose==='function')drawerClose();uiMijlpaal('Opdracht bevestigd','Opdrachtbevestiging '+nr+' is ondertekend. De onboarding kan starten.','Naar onboarding',()=>go('onboarding'));}});
  na('onbSet',()=>{if(typeof ONB!=='undefined'&&ONB[ONB_CUR]&&ONB[ONB_CUR].tasks.length&&ONB[ONB_CUR].tasks.every(t=>t.status==='done'))uiMijlpaal('Onboarding afgerond','Alle taken voor '+ONB_CUR+' zijn voltooid. De klant is klaar om te starten.');});
})();

/* ---------- Koppeling aan de navigatie ---------- */
(function(){
  const o=window.go;if(typeof o!=='function')return;
  window.go=function(p){const r=o.apply(this,arguments);try{const sec=document.querySelector('section.page.active'),a=sec?sec.id.replace('page-',''):p;uiNav(false);uiSteps(a);uiCountPage(a);window.scrollTo(0,0);}catch(e){}return r;};
  const sec=document.querySelector('section.page.active');if(sec)uiSteps(sec.id.replace('page-',''));
})();

/* ---------- Zoeken over de hele app (Ctrl+K of /) ---------- */
document.body.insertAdjacentHTML('beforeend','<div id="uiZoek" role="dialog" aria-modal="true" aria-label="Zoeken in Opmaat" onclick="if(event.target===this)uiZoekDicht()"><div class="zk"><div class="zk-in"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.5" y2="16.5"/></svg><input id="uiZoekIn" type="search" placeholder="Zoek een lead, offerte, klant of pagina" autocomplete="off" aria-controls="uiZoekRes"><kbd>Esc</kbd></div><div id="uiZoekRes" role="listbox"></div></div></div>');
(function(){
  const zk='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.5" y2="16.5"/></svg>';
  const ds=document.querySelector('.sidebar .disc-switch');if(ds)ds.insertAdjacentHTML('afterend','<button class="ui-zoekknop" onclick="uiZoekOpen()">'+zk+'<span>Zoeken</span><kbd>Ctrl K</kbd></button>');
  const sp=document.querySelector('#mTop .mt-s');if(sp)sp.insertAdjacentHTML('afterend','<button class="mt-b" aria-label="Zoeken" onclick="uiZoekOpen()">'+zk+'</button>');
})();
let uiZoekActies=[],uiZoekI=0;
function uiZoekBron(){
  const q=s=>document.querySelector(s),qa=s=>[...document.querySelectorAll(s)],txt=(r,s)=>{const e=r.querySelector(s);return e?e.textContent.trim():'';},inScope=r=>typeof xInScope!=='function'||xInScope(r),l=[];
  qa('.sidebar .nav-item[data-nav]').filter(b=>b.style.display!=='none').forEach(b=>l.push({g:'Pagina',t:b.textContent.replace(/^\d+/,'').replace(/\s*\d+\s*$/,'').trim(),s:'',f:()=>b.click()}));
  qa('#prospectRows tr').filter(inScope).forEach(r=>{const n=txt(r,'.cellmain');if(n)l.push({g:'Lead',t:n,s:[(r.children[1]||{}).textContent,r.dataset.status,r.dataset.vestiging].filter(Boolean).map(x=>String(x).trim()).join(' · '),f:()=>{go('prospects');if(typeof leadOpen==='function')leadOpen(r);}});});
  qa('#offRows tr').filter(inScope).forEach(r=>{const n=txt(r,'.cellmain');if(n)l.push({g:'Offerte',t:(r.children[1]||{}).textContent.trim()+' · '+n,s:[(r.children[2]||{}).textContent,r.dataset.status].filter(Boolean).map(x=>String(x).trim()).join(' · '),f:()=>r.click()});});
  qa('#obRows tr').forEach(r=>{const n=txt(r,'.prospectcell .cellmain');if(n)l.push({g:'Opdrachtbevestiging',t:r.children[0].textContent.trim()+' · '+n,s:r.dataset.status||'',f:()=>{go('opdrachten');if(typeof obOpen==='function')obOpen(r);}});});
  if(typeof ONB!=='undefined')Object.keys(ONB).forEach(n=>l.push({g:'Onboarding',t:n,s:ONB[n].tasks.filter(t=>t.status!=='done').length+' open taken',f:()=>startOnb(n,true)}));
  if(typeof STORE!=='undefined')Object.values(STORE.items).forEach(it=>l.push({g:'Calculatie',t:(it.nr||'Calculatie')+' · '+it.naam,s:'versie '+(it.versie||1),f:()=>stOpenCalc(it.naam)}));
  return l;
}
function uiZoekToon(){
  const v=document.getElementById('uiZoekIn').value.trim().toLowerCase(),res=document.getElementById('uiZoekRes'),woorden=v.split(/\s+/).filter(Boolean);
  let l=uiZoekBron();l=woorden.length?l.filter(x=>woorden.every(w=>(x.t+' '+x.s+' '+x.g).toLowerCase().includes(w))):l.filter(x=>x.g==='Pagina');
  uiZoekActies=l.slice(0,40);uiZoekI=Math.min(uiZoekI,Math.max(0,uiZoekActies.length-1));
  const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  if(!uiZoekActies.length){res.innerHTML='<div class="zk-leeg">Niets gevonden voor "'+esc(v)+'". Zoek op een bedrijfsnaam, offertenummer of pagina.</div>';return;}
  let h='',g='';uiZoekActies.forEach((x,i)=>{if(x.g!==g){g=x.g;h+='<div class="zk-g">'+g+'</div>';}h+='<button class="zk-r'+(i===uiZoekI?' on':'')+'" role="option" aria-selected="'+(i===uiZoekI)+'" onclick="uiZoekKies('+i+')" onmousemove="uiZoekMarkeer('+i+')"><b>'+esc(x.t)+'</b><span>'+esc(x.s)+'</span></button>';});
  res.innerHTML=h;const on=res.querySelector('.zk-r.on');if(on)on.scrollIntoView({block:'nearest'});
}
function uiZoekMarkeer(i){if(i===uiZoekI)return;uiZoekI=i;document.querySelectorAll('#uiZoekRes .zk-r').forEach((b,n)=>{b.classList.toggle('on',n===i);b.setAttribute('aria-selected',n===i);});}
function uiZoekOpen(){uiNav(false);if(typeof drawerClose==='function')drawerClose();const el=document.getElementById('uiZoek'),inp=document.getElementById('uiZoekIn');inp.value='';uiZoekI=0;el.classList.add('show');uiZoekToon();setTimeout(()=>inp.focus(),40);}
function uiZoekDicht(){document.getElementById('uiZoek').classList.remove('show');}
function uiZoekKies(i){const a=uiZoekActies[i];if(!a)return;uiZoekDicht();try{a.f();}catch(e){console.error(e);}}
document.getElementById('uiZoekIn').addEventListener('input',()=>{uiZoekI=0;uiZoekToon();});
document.addEventListener('keydown',e=>{
  const open=document.getElementById('uiZoek').classList.contains('show'),veld=/INPUT|TEXTAREA|SELECT/.test((document.activeElement||{}).tagName||'');
  if((e.key==='k'||e.key==='K')&&(e.ctrlKey||e.metaKey)){e.preventDefault();open?uiZoekDicht():uiZoekOpen();return;}
  if(e.key==='/'&&!veld&&!open&&!document.getElementById('vvLock')){e.preventDefault();uiZoekOpen();return;}
  if(!open)return;
  if(e.key==='Escape'){uiZoekDicht();}
  else if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();const n=uiZoekActies.length;if(n){uiZoekI=(uiZoekI+(e.key==='ArrowDown'?1:n-1))%n;uiZoekToon();}}
  else if(e.key==='Enter'){e.preventDefault();uiZoekKies(uiZoekI);}
});

/* ---------- Lege toestanden: een uitnodiging in plaats van een lege tabel ---------- */
const UI_LEEG={
  prospectRows:['Nog geen leads','Voeg je eerste lead toe om het proces te starten.','Nieuwe lead',"go('nieuwe-prospect')",'Geen leads met dit filter','Pas het filter of de zoekterm aan om meer leads te zien.'],
  offRows:['Nog geen offertes','Een offerte begint bij een calculatie.','Naar calculatie',"go('calculatie')",'Geen offertes met dit filter','Pas het filter of de zoekterm aan om meer offertes te zien.'],
  obRows:['Nog geen opdrachtbevestigingen','Maak een opdrachtbevestiging aan vanuit een geaccepteerde offerte.','Nieuwe opdrachtbevestiging',"typeof obNew==='function'?obNew():go('offertes')",'Geen opdrachtbevestigingen met dit filter','Pas het filter of de zoekterm aan.']
};
function uiLeeg(){
  Object.entries(UI_LEEG).forEach(([id,t])=>{const tb=document.getElementById(id);if(!tb)return;const tabel=tb.closest('table'),rows=[...tb.children],zicht=rows.filter(r=>r.style.display!=='none').length;
    let el=tabel.parentElement.querySelector(':scope > .ui-leeg[data-voor="'+id+'"]');
    if(zicht){if(el)el.remove();tabel.style.display='';return;}
    const geen=!rows.length,html='<div class="ul-v"></div><b>'+t[geen?0:4]+'</b><span>'+t[geen?1:5]+'</span>'+(geen?'<button class="btn btn-mint" onclick="'+t[3]+'">'+t[2]+'</button>':'');
    if(!el){tabel.insertAdjacentHTML('afterend','<div class="ui-leeg" data-voor="'+id+'"></div>');el=tabel.parentElement.querySelector(':scope > .ui-leeg[data-voor="'+id+'"]');}
    if(el.dataset.s!==String(geen)){el.innerHTML=html;el.dataset.s=String(geen);}
    tabel.style.display=geen?'none':'';});
}
let uiLeegTimer=0;function uiLeegSoon(){clearTimeout(uiLeegTimer);uiLeegTimer=setTimeout(uiLeeg,60);}
['click','input','change'].forEach(ev=>document.addEventListener(ev,uiLeegSoon,true));
(function(){const o=window.go;window.go=function(){const r=o.apply(this,arguments);uiLeegSoon();return r;};uiLeegSoon();})();
