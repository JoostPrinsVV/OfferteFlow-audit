/* ===== Opmaat — alles blijft bewaard, voor elke discipline =====
   Leads, offertes, opdrachtbevestigingen, onboarding, meldingen, reviews en het logboek
   overleven een herlaadbeurt. Opslag: localStorage van deze browser, per discipline.
   Wordt na app-extra.js geladen. Delen tussen gebruikers vraagt een server (zie ROADMAP.md). */

const ST_V=2,ST_LIJSTEN=['prospectRows','offRows','obRows'];
let REVIEWS={};                         // reviews per klant; gevuld door review.js
let ST_UIT=false;

function stSnapshot(){
  const rows={};
  ST_LIJSTEN.forEach(id=>{const el=document.getElementById(id);if(!el)return;const c=el.cloneNode(true);
    c.querySelectorAll('tr').forEach(r=>{r.style.display='';if(!r.getAttribute('style'))r.removeAttribute('style');r.removeAttribute('data-x');r.removeAttribute('data-scope');r.classList.remove('clickable');});
    rows[id]=c.innerHTML;});
  return {v:ST_V,op:Date.now(),rows,onb:ONB,onbCur:ONB_CUR,klant:[...XK.klant],ob:[...XK.ob],
    pres:typeof presProspects!=='undefined'?presProspects:null,
    log:AUDIT.slice(0,150).map(a=>({d:+new Date(a.d),wie:a.wie,wat:a.wat})),
    notif:NOTIF.slice(0,80),reviews:REVIEWS};
}
function stSave(){if(ST_UIT)return;try{xLS.set('staat',stSnapshot());}catch(e){}}
let stTimer=0;
function stSoon(){clearTimeout(stTimer);stTimer=setTimeout(stSave,500);}

function stRestore(){
  const s=xLS.get('staat',null);if(!s||s.v!==ST_V)return false;
  try{
    ST_LIJSTEN.forEach(id=>{const el=document.getElementById(id);if(el&&typeof s.rows[id]==='string')el.innerHTML=s.rows[id];});
    if(s.onb){Object.keys(ONB).forEach(k=>delete ONB[k]);Object.assign(ONB,s.onb);}
    if(s.onbCur&&ONB[s.onbCur])ONB_CUR=s.onbCur;
    XK.klant.clear();(s.klant||[]).forEach(k=>XK.klant.add(k));
    XK.ob.clear();(s.ob||[]).forEach(([k,v])=>XK.ob.set(k,v));
    if(s.pres&&typeof presProspects!=='undefined')Object.assign(presProspects,s.pres);
    if(Array.isArray(s.log))AUDIT=s.log.map(a=>({d:new Date(a.d),wie:a.wie,wat:a.wat}));
    if(Array.isArray(s.notif))NOTIF=s.notif;
    REVIEWS=s.reviews||{};
    try{applyUser();}catch(e){}
    try{if(typeof applyPros==='function')applyPros();}catch(e){}
    return true;
  }catch(e){console.error('Bewaarde gegevens konden niet worden hersteld',e);return false;}
}
function stReset(){if(!confirm('De demogegevens herstellen? Leads, offertes, opdrachtbevestigingen, onboarding, reviews en meldingen gaan terug naar de beginstand. Opgeslagen calculaties en instellingen blijven.'))return;
  ST_UIT=true;try{localStorage.removeItem('offertestraat.'+X_DISC+'.staat');}catch(e){}location.reload();}

/* ---------- Een lead komt overal in de flow door ---------- */
function leadSync(){
  const leads=X$$('#prospectRows tr').filter(r=>!r.dataset.vestiging||scoped(r.dataset.vestiging)).map(r=>({naam:X$('.cellmain',r).textContent.trim(),contact:(r.children[1]||{textContent:''}).textContent.trim(),email:(X$('.cellsub',r)||{textContent:''}).textContent.trim(),vest:r.dataset.vestiging||''})).filter(l=>l.naam);
  ['presProspect','calcProspect','offProspect'].forEach(id=>{const s=document.getElementById(id);if(!s)return;const have=new Set([...s.options].map(o=>o.textContent.trim()));
    leads.forEach(l=>{if(have.has(l.naam))return;s.add(new Option(l.naam));
      if(id==='presProspect'&&typeof presProspects!=='undefined'&&!presProspects[l.naam])presProspects[l.naam]={aanhef:'Beste '+(l.contact&&l.contact!=='—'?l.contact.split(' ')[0]:'heer/mevrouw'),email:/@/.test(l.email)?l.email:'',vestiging:l.vest};});});
}

/* ---------- Start: herstellen, daarna bij elke wijziging bewaren ---------- */
const ST_HERSTELD=stRestore();
leadSync();
(function(){
  const o=window.go;window.go=function(){const r=o.apply(this,arguments);try{leadSync();}catch(e){}stSoon();return r;};
  document.addEventListener('click',stSoon,true);document.addEventListener('change',stSoon,true);
  window.addEventListener('pagehide',stSave);document.addEventListener('visibilitychange',()=>{if(document.hidden)stSave();});
  const ie=window.instWipe;if(typeof ie==='function')window.instWipe=function(){ST_UIT=true;setTimeout(()=>{ST_UIT=false;},1500);return ie.apply(this,arguments);};
  /* knop in Instellingen › Gegevens */
  const ri=window.renderInst;if(typeof ri==='function')window.renderInst=function(){const r=ri.apply(this,arguments);
    const b=X$$('#instBody button').find(x=>/Instellingen herstellen/.test(x.textContent));
    if(b){b.insertAdjacentHTML('afterend','<button class="btn btn-ghost" onclick="stReset()">Demogegevens herstellen</button>');
      const h=b.closest('.fsection').querySelector('.chint');if(h)h.insertAdjacentHTML('beforeend',' Leads, offertes, opdrachtbevestigingen, onboarding en reviews worden in deze browser bewaard.');}
    return r;};
})();
