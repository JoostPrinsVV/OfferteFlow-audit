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
