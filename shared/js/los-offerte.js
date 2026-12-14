/* ===== Opmaat — losse offerte (zonder calculatie): regel per discipline en per lead =====
   Basis: in Audit loopt een offerte altijd via een calculatie; in Accountancy mag een losse
   offerte, maar alleen met een toelichting voor de reviewer.
   Per lead is dat aan te passen in het leadpaneel (data-los op de rij: 'ja' of 'nee').
   Wordt na opties.js geladen. */

const LOS_STANDAARD=!X_AUD;                       // Audit: niet toegestaan; andere disciplines: wel
function losKeuze(naam){const tr=leadRow(naam);return tr&&tr.dataset.los?tr.dataset.los:'';}
function losMag(naam){const k=losKeuze(naam);return k?k==='ja':LOS_STANDAARD;}
function losReden(naam){const tr=leadRow(naam);return tr?(tr.dataset.losReden||''):'';}
function losZet(naam,v){const tr=leadRow(naam);if(!tr)return;
  if(v)tr.dataset.los=v;else tr.removeAttribute('data-los');
  xLog('Losse offerte voor '+naam+': '+(v==='ja'?'toegestaan':v==='nee'?'niet toegestaan':'volgt de standaard van de discipline'));
  toast(losMag(naam)?'Losse offerte toegestaan voor '+naam:'Offerte voor '+naam+' loopt via een calculatie');leadOpen(tr);if(typeof stSoon==='function')stSoon();}
function losRij(tr,q){const k=tr.dataset.los||'',std=LOS_STANDAARD?'toegestaan met toelichting':'niet toegestaan';
  return '<div class="xd-row"><span>Offerte zonder calculatie</span><select class="xd-sel" aria-label="Offerte zonder calculatie" onchange="losZet(\''+q+'\',this.value)">'+
    [['','Standaard ('+std+')'],['ja','Toegestaan met toelichting'],['nee','Niet toegestaan']].map(([v,t])=>'<option value="'+v+'"'+(k===v?' selected':'')+'>'+t+'</option>').join('')+'</select></div>';}

/* ---------- Het scherm "Nieuwe offerte": melding, toelichting en blokkade ---------- */
function losScherm(){
  const sec=document.getElementById('page-nieuwe-offerte'),sel=document.getElementById('offProspect');if(!sec||!sel)return;
  const naam=sel.value,mag=losMag(naam),calc=!!STORE.items[naam];let el=document.getElementById('losBalk');
  if(!el){const kop=X$('.page-head',sec);kop.insertAdjacentHTML('afterend','<div id="losBalk"></div>');el=document.getElementById('losBalk');}
  const q=naam.replace(/'/g,"\\'");
  if(!mag)el.innerHTML='<div class="los-b nee"><div><b>Voor '+hx(naam)+' loopt de offerte via een calculatie.</b><span>'+(X_AUD&&!losKeuze(naam)?'In Audit is de onderbouwing van de prijs onderdeel van de offerte.':'Dit is zo ingesteld bij de lead.')+' Je past dit per lead aan in het leadpaneel.</span></div><button class="btn btn-mint" onclick="leadGo(\''+q+'\',\'calculatie\')">'+(calc?'Calculatie openen':'Calculatie starten')+'</button></div>';
  else el.innerHTML='<div class="los-b"><div><b>Losse offerte, zonder calculatie.</b><span>Er zit geen berekening onder deze offerte: tarieven, opslagen en signaleringen werken niet door. '+(calc?'Voor deze lead bestaat al een calculatie; gebruik bij voorkeur die.':'Gebruik dit alleen als de prijs al vaststaat.')+'</span>'+
    '<div class="field" style="margin:10px 0 0"><label>Waarom geen calculatie? <span class="req">*</span></label><textarea id="losReden" placeholder="Bijv. vaste prijs afgesproken in het raamcontract; eenmalige kleine opdracht" onchange="losRedenZet(this.value)">'+hx(losReden(naam))+'</textarea><div class="hint">De reviewer ziet deze toelichting bij de beoordeling.</div></div></div>'+
    '<button class="btn btn-ghost" onclick="leadGo(\''+q+'\',\'calculatie\')">Toch een calculatie maken</button></div>';
  X$$('button',sec).filter(b=>/Delen met klant/.test(b.textContent)).forEach(b=>{b.disabled=!mag;b.style.opacity=mag?'':'.45';b.title=mag?'':'Deze offerte loopt via een calculatie';});
}
function losRedenZet(v){const naam=document.getElementById('offProspect').value,tr=leadRow(naam);if(!tr)return;v=String(v||'').trim();
  if(v)tr.dataset.losReden=v;else tr.removeAttribute('data-los-reden');if(typeof stSoon==='function')stSoon();}

(function(){
  const sel=document.getElementById('offProspect');if(sel)sel.addEventListener('change',()=>{try{losScherm();}catch(e){}});
  const o=window.go;window.go=function(p){const r=o.apply(this,arguments);try{if(p==='nieuwe-offerte'&&xActive()==='nieuwe-offerte')losScherm();}catch(e){console.error(e);}return r;};
  /* delen vanaf het scherm "Nieuwe offerte": alleen als het mag en de toelichting is ingevuld */
  const so=window.sendOfferte;if(typeof so==='function')window.sendOfferte=function(){
    if(xActive()==='nieuwe-offerte'){const naam=document.getElementById('offProspect').value;
      if(!losMag(naam)){toast('Voor '+naam+' loopt de offerte via een calculatie');losScherm();return;}
      const t=document.getElementById('losReden');if(t)losRedenZet(t.value);
      if(!losReden(naam)){if(t){t.closest('.field').classList.add('req-miss');t.focus();}toast('Licht toe waarom er geen calculatie is');return;}
      xLog('Losse offerte zonder calculatie voor '+naam+': '+losReden(naam));}
    return so.apply(this,arguments);};
  /* de reviewer ziet dat er geen calculatie onder de offerte zit */
  const rs=rvSignals;rvSignals=function(){const s=rs.apply(this,arguments);try{const naam=rvNaam();if(losReden(naam)&&!STORE.items[naam])s.push({lvl:'onderbouwing',t:'Losse offerte zonder calculatie. Toelichting: '+losReden(naam)});}catch(e){}return s;};
})();
