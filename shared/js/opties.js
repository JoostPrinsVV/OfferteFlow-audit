/* ===== Opmaat — interactieve offerte, voor elke discipline =====
   De relatiebeheerder zet opties klaar (aanvullende diensten met een vaste prijs).
   In de klantomgeving kiest de klant daaruit en ziet direct wat het met de prijs doet.
   Het akkoord geldt voor de gekozen samenstelling; daarvan komt een afschrift (PDF).
   - De opties horen bij de offerte (OFF.opties) en worden met het concept bewaard.
   - De review dekt het basisvoorstel én alle opties; wijzigen na goedkeuring laat de goedkeuring vervallen.
   - Standaardprijzen uit de catalogus staan in het variabelenoverzicht.
   Wordt na review.js en vóór variabelen.js geladen. */

/* Catalogus met VOORBEELDPRIJZEN: te vervangen door de tarievenkaart van de discipline. */
const OPT_CAT=X_AUD?[
  {k:'halfjaar',t:'Beoordeling van de halfjaarcijfers',s:'Tussentijds zekerheid voor directie, bank en aandeelhouders, en minder verrassingen bij de jaarcontrole.',prijs:6500,freq:'jaar'},
  {k:'subsidie',t:'Assurance bij de subsidieverantwoording',s:'Een controleverklaring bij je subsidieverantwoording, afgestemd op de planning van de jaarcontrole.',prijs:4500,freq:'jaar'},
  {k:'data',t:'Uitgebreide data-analyse met rapportage',s:'Analyse van alle boekingen met een rapport over patronen, uitzonderingen en verbeterpunten in je processen.',prijs:3500,freq:'jaar'},
  {k:'it',t:'IT-audit op de financiële systemen',s:'Zekerheid over toegangsbeveiliging, wijzigingsbeheer en continuïteit van de systemen achter je cijfers.',prijs:5000,freq:'jaar'},
  {k:'csrd',t:'Assurance bij het duurzaamheidsverslag',s:'Een onafhankelijk oordeel bij je duurzaamheidsinformatie, voorbereid op de CSRD-verplichting.',prijs:7500,freq:'jaar'},
  {k:'ib',t:'Nulmeting interne beheersing',s:'Eenmalig beeld van de opzet van je interne beheersing, met de punten waar de controle efficiënter kan.',prijs:3000,freq:'een'}
]:[
  {k:'maand',t:'Maandafsluiting',s:'Elke maand actuele cijfers in plaats van per kwartaal, zodat je sneller kunt bijsturen.',prijs:2400,freq:'jaar'},
  {k:'dashboard',t:'Managementdashboard',s:'Altijd inzicht in omzet, marge en liquiditeit, op je laptop en telefoon.',prijs:1800,freq:'jaar'},
  {k:'overleg',t:'Periodiek overleg (vier keer per jaar)',s:'Vaste momenten om de cijfers te bespreken en vooruit te kijken met je relatiebeheerder.',prijs:1250,freq:'jaar'},
  {k:'prognose',t:'Begroting en liquiditeitsprognose',s:'Een onderbouwde begroting en een prognose van je liquiditeit, elk kwartaal bijgewerkt.',prijs:1500,freq:'jaar'},
  {k:'fiscaal',t:'Fiscale jaarscan',s:'Jaarlijkse check op fiscale kansen en risico\'s voor de onderneming en de directeur-grootaandeelhouder.',prijs:950,freq:'jaar'},
  {k:'opvolging',t:'Verkenning bedrijfsopvolging',s:'Eenmalige verkenning van de mogelijkheden voor overdracht of opvolging, met een stappenplan.',prijs:2500,freq:'een'}
];
const OPT_FREQ={jaar:'per jaar',een:'eenmalig'};

/* ---------- Gegevens ---------- */
function optLijst(){if(!Array.isArray(OFF.opties))OFF.opties=[];return OFF.opties;}
function optId(){return 'o'+Date.now().toString(36)+Math.random().toString(36).slice(2,5);}
function optKeuzes(){if(!PORTAL.keuzes||PORTAL.keuzesVoor!==klantNaam()){PORTAL.keuzes={};PORTAL.keuzesVoor=klantNaam();optLijst().forEach(o=>{if(o.aanbevolen&&o.voorgeselecteerd)PORTAL.keuzes[o.id]=true;});}return PORTAL.keuzes;}
function optAudDeck(){return typeof audDeckOn==='function'&&audDeckOn();}
function optEn(){return typeof audPvEn==='function'&&audPvEn();}
function OL(nl,en){return optEn()?en:nl;}
function optBedrag(n){return optEn()?'€ '+Math.round(+n).toLocaleString('en-GB'):eur0(n);}
/* het basisvoorstel: bij een auditofferte het audithonorarium, anders het totaal van de calculatie */
function optBasis(){const R=calcCompute();return optAudDeck()?{jaar:R.aud.base,een:R.aud.init||0}:{jaar:R.jaar,een:R.een.netto};}
function optTotaal(keuzes){const b=optBasis(),k=keuzes||optKeuzes(),gek=optLijst().filter(o=>k[o.id]);
  const jaar=gek.filter(o=>o.freq==='jaar').reduce((s,o)=>s+(+o.prijs||0),0),een=gek.filter(o=>o.freq==='een').reduce((s,o)=>s+(+o.prijs||0),0);
  return {b,gek,plusJaar:jaar,plusEen:een,jaar:b.jaar+jaar,een:b.een+een,maand:(b.jaar+jaar)/12};}

/* ---------- Opties klaarzetten (relatiebeheerder) ---------- */
function optNa(){try{rvBar();}catch(e){}optBalk();if(typeof stSoon==='function')stSoon();if(document.getElementById('page-klantportaal').classList.contains('active'))renderPortal();}
function optVoegToe(k){const c=OPT_CAT.find(x=>x.k===k),l=optLijst();
  l.push(c?{id:optId(),k:c.k,t:c.t,s:c.s,prijs:c.prijs,freq:c.freq,aanbevolen:false}:{id:optId(),t:'',s:'',prijs:0,freq:'jaar',aanbevolen:false});
  xLog('Optie toegevoegd aan de offerte van '+klantNaam()+(c?': '+c.t:''));optNa();optOpen();}
function optZet(id,veld,v){const o=optLijst().find(x=>x.id===id);if(!o)return;
  if(veld==='prijs'){const n=+String(v).replace(/\s|€/g,'').replace(/\.(?=\d{3}(\D|$))/g,'').replace(',','.');o.prijs=isFinite(n)&&n>=0?n:0;}else o[veld]=v;
  if(veld==='aanbevolen'&&!v)o.voorgeselecteerd=false;
  PORTAL.keuzes=null;optNa();if(veld==='aanbevolen'||veld==='freq')optOpen();}
function optWeg(id){const l=optLijst(),i=l.findIndex(x=>x.id===id);if(i<0)return;const o=l[i];if((o.t||o.prijs)&&!confirm('Optie "'+(o.t||'zonder naam')+'" verwijderen?'))return;l.splice(i,1);PORTAL.keuzes=null;xLog('Optie verwijderd uit de offerte van '+klantNaam()+': '+(o.t||'zonder naam'));optNa();optOpen();}
function optOpen(){const l=optLijst(),b=optBasis(),vrij=OPT_CAT.filter(c=>!l.some(o=>o.k===c.k));
  let h='<div class="chint" style="margin:0 0 12px">De klant kiest in de klantomgeving uit deze opties en ziet direct de nieuwe prijs. Het basisvoorstel is '+eur0(b.jaar)+' per jaar'+(b.een?' en '+eur0(b.een)+' eenmalig':'')+'.</div>'+
    (X_AUD?'<div class="cwarn" style="margin:0 0 12px">Aanvullende diensten voor een controleklant: toets vooraf de onafhankelijkheid. De reviewer ziet deze opties bij de beoordeling.</div>':'');
  h+=l.length?l.map(o=>'<div class="opt-ed"><div class="field"><label>Optie <span class="req">*</span></label><input value="'+hx(o.t)+'" placeholder="Naam van de dienst" onchange="optZet(\''+o.id+'\',\'t\',this.value.trim())"></div>'+
    '<div class="field"><label>Wat levert het de klant op?</label><textarea placeholder="Eén of twee zinnen, vanuit de klant geschreven" onchange="optZet(\''+o.id+'\',\'s\',this.value.trim())">'+hx(o.s)+'</textarea></div>'+
    '<div class="frow"><div class="field"><label>Prijs (excl. btw)</label><input inputmode="decimal" value="'+String(o.prijs).replace('.',',')+'" onchange="optZet(\''+o.id+'\',\'prijs\',this.value)"></div><div class="field"><label>Frequentie</label><select onchange="optZet(\''+o.id+'\',\'freq\',this.value)"><option value="jaar"'+(o.freq==='jaar'?' selected':'')+'>Per jaar</option><option value="een"'+(o.freq==='een'?' selected':'')+'>Eenmalig</option></select></div></div>'+
    '<div class="opt-ed-f"><label class="checkline"><input type="checkbox"'+(o.aanbevolen?' checked':'')+' onchange="optZet(\''+o.id+'\',\'aanbevolen\',this.checked)"> Aanbevolen</label>'+
    (o.aanbevolen?'<label class="checkline"><input type="checkbox"'+(o.voorgeselecteerd?' checked':'')+' onchange="optZet(\''+o.id+'\',\'voorgeselecteerd\',this.checked)"> Staat al aan voor de klant</label>':'')+
    '<button class="link" style="margin-left:auto;color:var(--crimson-dark)" onclick="optWeg(\''+o.id+'\')">Verwijderen</button></div></div>').join(''):'<div class="xd-empty">Nog geen opties. Zonder opties krijgt de klant de offerte zoals die is, zonder keuzes.</div>';
  h+='<div class="xd-sub">Optie toevoegen</div><div class="xd-actions col">'+vrij.map(c=>'<button class="btn btn-ghost" onclick="optVoegToe(\''+c.k+'\')"><span style="flex:1;text-align:left">'+hx(c.t)+'</span><b>'+eur0(c.prijs)+' '+OPT_FREQ[c.freq]+'</b></button>').join('')+
    '<button class="btn btn-navy" onclick="optVoegToe()">+ Eigen optie</button></div><div class="chint" style="margin-top:12px">De prijzen uit de catalogus zijn voorbeeldprijzen. Je past ze per offerte aan; de standaard staat in het variabelenoverzicht.</div>';
  drawerOpen('Opties voor de klant',h);}
function optBalk(){const deck=document.getElementById('ocDeck');if(!deck)return;let el=document.getElementById('optBalk');
  if(!el){deck.insertAdjacentHTML('beforebegin','<div id="optBalk" class="rv-bar"></div>');el=document.getElementById('optBalk');}
  const l=optLijst(),jaar=l.filter(o=>o.freq==='jaar').reduce((s,o)=>s+(+o.prijs||0),0),een=l.filter(o=>o.freq==='een').reduce((s,o)=>s+(+o.prijs||0),0);
  el.innerHTML='<span class="rv-l">Interactief</span><span class="pill '+(l.length?'p-mint':'p-gray')+'">'+(l.length?l.length+' optie'+(l.length>1?'s':''):'Geen opties')+'</span><span class="rv-t">'+(l.length?'De klant kan tot '+eur0(jaar)+' per jaar'+(een?' en '+eur0(een)+' eenmalig':'')+' toevoegen':'Zet opties klaar waaruit de klant zelf kan kiezen')+'</span><button class="btn btn-ghost" onclick="optOpen()">Opties instellen</button>';}

/* ---------- Klantomgeving: kiezen met direct de nieuwe prijs ---------- */
function optKies(id,aan){if(PORTAL.stats.akkoord)return;const k=optKeuzes(),o=optLijst().find(x=>x.id===id);if(!o)return;
  if(aan)k[id]=true;else delete k[id];
  pLog('Klant '+(aan?'koos':'verwijderde')+' optie: '+o.t,(PORTAL.contact||'Klant')+' (klant)');
  optTeken();}
function optVerschil(n){return (n>0?'+ ':n<0?'− ':'')+optBedrag(Math.abs(n));}
function optStageHTML(){const l=optLijst(),k=optKeuzes(),T=optTotaal(),vast=!!PORTAL.stats.akkoord;
  return '<div class="opt-wrap"><div class="opt-kop"><span class="opt-tag">'+OL('Jouw voorstel','Your proposal')+'</span><h2>'+OL('Stel je voorstel samen','Build your proposal')+'</h2><p>'+OL('Het basisvoorstel staat vast. Kies wat je erbij wilt; je ziet meteen wat het met de prijs doet.','The base proposal is fixed. Choose what you would like to add; you see the effect on the fee straight away.')+'</p></div>'+
    '<div class="opt-cols"><div class="opt-list">'+l.map(o=>'<label class="opt-card'+(k[o.id]?' on':'')+(vast?' vast':'')+'"><input type="checkbox"'+(k[o.id]?' checked':'')+(vast?' disabled':'')+' onchange="optKies(\''+o.id+'\',this.checked)"><span class="opt-sw" aria-hidden="true"></span>'+
      '<span class="opt-b">'+(o.aanbevolen?'<em>'+OL('Aanbevolen','Recommended')+'</em>':'')+'<b>'+hx(o.t)+'</b><span>'+hx(o.s)+'</span></span><span class="opt-p"><b>'+optBedrag(o.prijs)+'</b><small>'+(o.freq==='een'?OL('eenmalig','one-off'):OL('per jaar','per year'))+'</small></span></label>').join('')+'</div>'+
    '<aside class="opt-som" id="optSom">'+optSomHTML(T)+'</aside></div></div>';}
function optSomHTML(T){const lijn=(a,b,c)=>'<div class="os-l'+(c||'')+'"><span>'+a+'</span><b>'+b+'</b></div>';
  return '<h3>'+OL('Jouw samenstelling','Your selection')+'</h3>'+lijn(OL('Basisvoorstel','Base proposal'),optBedrag(T.b.jaar))+
    T.gek.filter(o=>o.freq==='jaar').map(o=>lijn(hx(o.t),'+ '+optBedrag(o.prijs),' plus')).join('')+
    '<div class="os-t"><span>'+OL('Per jaar','Per year')+'</span><b id="optJaar">'+optBedrag(T.jaar)+'</b><small>'+optBedrag(T.maand)+' '+OL('per maand','per month')+(T.plusJaar?' · '+optVerschil(T.plusJaar)+' '+OL('t.o.v. het basisvoorstel','versus the base proposal'):'')+'</small></div>'+
    (T.een?'<div class="os-e">'+lijn(OL('Eenmalig','One-off'),optBedrag(T.een))+T.gek.filter(o=>o.freq==='een').map(o=>lijn(hx(o.t),OL('inbegrepen','included'),' plus')).join('')+'</div>':'')+
    '<p>'+OL('Bedragen exclusief btw.','Amounts exclude VAT.')+'</p>'+
    (PORTAL.stats.akkoord?'<div class="os-ok">'+OL('Akkoord gegeven op deze samenstelling.','Agreement recorded for this selection.')+'</div>':'<button class="pv-btn" onclick="PV.i=PV.slides.length-1;pvRender()">'+OL('Door naar akkoord','Continue to agreement')+'</button>');}
function optBotHTML(T){return '<span class="opt-bot"><b>'+optBedrag(T.jaar)+'</b> '+OL('per jaar','per year')+(T.een?' · <b>'+optBedrag(T.een)+'</b> '+OL('eenmalig','one-off'):'')+(T.gek.length?' · '+T.gek.length+' '+OL('optie'+(T.gek.length>1?'s':'')+' gekozen','option'+(T.gek.length>1?'s':'')+' selected'):'')+'</span>';}
/* na een keuze alleen de samenvatting en de kaarten bijwerken, met een tik op het bedrag */
function optTeken(){const T=optTotaal(),k=optKeuzes(),som=document.getElementById('optSom');
  document.querySelectorAll('#pvIn .opt-card').forEach(c=>{const i=c.querySelector('input');c.classList.toggle('on',i.checked);});
  if(som){som.innerHTML=optSomHTML(T);const j=document.getElementById('optJaar');if(j&&typeof uiAnim==='function'&&uiAnim()){j.classList.remove('opt-tik');void j.offsetWidth;j.classList.add('opt-tik');}}
  const b=document.querySelector('#pvIn .opt-bot');if(b)b.outerHTML=optBotHTML(T);
  if(typeof stSoon==='function')stSoon();}
function optAkkoordTekst(){const T=optTotaal(),c1=document.querySelector('#pvIn .pv-sl .c1');if(!c1||!optLijst().length)return;
  c1.innerHTML='<p>'+OL('Je voorstel: ','Your proposal: ')+'<b>'+optBedrag(T.jaar)+'</b> '+OL('per jaar','per year')+' ('+optBedrag(T.maand)+' '+OL('per maand','per month')+')'+(T.een?OL(' en eenmalig ',' and a one-off ')+'<b>'+optBedrag(T.een)+'</b>':'')+OL(', exclusief btw.',', excluding VAT.')+'</p>'+
    '<ul class="opt-akk"><li>'+OL('Basisvoorstel','Base proposal')+' <span>'+optBedrag(T.b.jaar)+'</span></li>'+T.gek.map(o=>'<li>'+hx(o.t)+' <span>+ '+optBedrag(o.prijs)+(o.freq==='een'?' '+OL('eenmalig','one-off'):'')+'</span></li>').join('')+'</ul>'+
    (PORTAL.stats.akkoord?'':'<p><a class="opt-terug" onclick="PV.i=PV.slides.findIndex(s=>s.id===\'opties\');pvRender()">'+OL('Samenstelling aanpassen','Change selection')+'</a></p>');}

/* ---------- Afschrift van het akkoord (PDF via afdrukken) ---------- */
function optAfschrift(){const a=PORTAL.stats.akkoord;if(!a){toast('Er is nog geen akkoord gegeven');return;}
  const s=a.samenstelling||{basis:optBasis(),opties:[],jaar:optBasis().jaar,een:optBasis().een};let el=document.getElementById('optAfschrift');
  if(!el){document.body.insertAdjacentHTML('beforeend','<div id="optAfschrift"></div>');el=document.getElementById('optAfschrift');}
  const r=(x,y,c)=>'<tr'+(c?' class="'+c+'"':'')+'><td>'+x+'</td><td>'+y+'</td></tr>';
  el.innerHTML='<div class="af-kop"><div class="af-logo">'+VVA.logo+'</div><span>Afschrift akkoord</span></div><h1>Akkoord op de offerte</h1><p class="af-sub">'+hx(klantNaam())+' · offerte '+hx(rvNr(klantNaam()))+'</p>'+
    '<table>'+r('Akkoord gegeven door',hx(a.naam))+r('Datum en tijd',fmtD(a.d))+r('Via','Persoonlijke klantomgeving, ingelogd met '+hx(PORTAL.email||'e-mailadres en eenmalige code'))+'</table>'+
    '<h2>Gekozen samenstelling</h2><table>'+r('Basisvoorstel',eur0(s.basis.jaar)+' per jaar'+(s.basis.een?' en '+eur0(s.basis.een)+' eenmalig':''))+s.opties.map(o=>r(hx(o.t),'+ '+eur0(o.prijs)+' '+OPT_FREQ[o.freq])).join('')+
    (s.nietGekozen&&s.nietGekozen.length?r('Niet gekozen',s.nietGekozen.map(hx).join(', '),'af-grijs'):'')+r('Totaal per jaar',eur0(s.jaar),'af-tot')+(s.een?r('Eenmalig',eur0(s.een),'af-tot'):'')+'</table>'+
    '<p class="af-voet">Bedragen exclusief btw. Dit afschrift legt vast waarop de klant akkoord gaf; de opdrachtbevestiging volgt hierop. Altijd vooruit.</p>';
  document.body.classList.add('print-afschrift');const klaar=()=>{document.body.classList.remove('print-afschrift');window.removeEventListener('afterprint',klaar);};window.addEventListener('afterprint',klaar);
  xLog('Afschrift van het akkoord gemaakt ('+klantNaam()+')');setTimeout(()=>window.print(),80);}

/* ---------- Koppelingen ---------- */
(function(){
  /* review: opties tellen mee in de goedkeuring en staan in het reviewpaneel */
  rvSig=function(){return rvHash(calcSig()+JSON.stringify(optLijst()));};
  const rs=rvSignals;rvSignals=function(){const s=rs.apply(this,arguments),l=optLijst();
    if(l.some(o=>!String(o.t||'').trim()||!(+o.prijs>0)))s.push({lvl:'scope',t:'Een optie voor de klant heeft geen naam of geen prijs.'});
    if(X_AUD&&l.length&&CALC.entities.some(e=>e.aud))s.push({lvl:'scope',t:l.length+' aanvullende optie'+(l.length>1?'s':'')+' bij een controleklant: bevestig dat de onafhankelijkheid is getoetst.'});
    return s;};
  const ro=rvOpen;rvOpen=function(){ro.apply(this,arguments);try{const l=optLijst(),sub=X$$('#xdBody .xd-sub').find(e=>e.textContent==='Besluit');
    if(sub&&l.length)sub.insertAdjacentHTML('beforebegin','<div class="xd-sub">Opties waaruit de klant kan kiezen</div>'+l.map(o=>'<div class="xd-row"><span>'+hx(o.t||'Zonder naam')+(o.aanbevolen?' · aanbevolen':'')+'</span><b>'+eur0(o.prijs)+' '+OPT_FREQ[o.freq]+'</b></div>').join('')+'<div class="chint" style="margin-top:6px">Je goedkeuring geldt voor het basisvoorstel en al deze opties.</div>');}catch(e){}};
  /* concept-offerte: balk met de opties */
  const rc=window.renderOC;if(typeof rc==='function')window.renderOC=function(){const r=rc.apply(this,arguments);try{optBalk();}catch(e){}return r;};
  /* klantomgeving */
  const po=pvOpen;pvOpen=function(){const r=po.apply(this,arguments);try{if(optLijst().length&&!PV.slides.some(s=>s.id==='opties')){
    const i=PV.slides.findIndex(s=>s.id==='akkoord');PV.slides.splice(i<0?PV.slides.length:i,0,{id:'opties',t:'Stel je voorstel samen',web:true,cls:'light',deel:0,html:()=>''});optKeuzes();pvRender();}}catch(e){console.error(e);}return r;};
  const pr=pvRender;pvRender=function(){pr.apply(this,arguments);try{if(PV.stage!=='deck'||!optLijst().length)return;const s=PV.slides[PV.i],T=optTotaal();
    if(s.id==='opties'){const st=X$('#pvIn .pv-stage'),sl=X$('.pv-sl',st);if(sl){sl.outerHTML=optStageHTML();st.classList.add('opt-stage');}}
    if(s.id==='akkoord')optAkkoordTekst();
    const bot=X$('#pvIn .pv-bot');if(bot&&!X$('.opt-bot',bot))bot.insertAdjacentHTML('afterbegin',optBotHTML(T));
    X$$('#pvIn .pv-top option').forEach(o=>{if(/Stel je voorstel samen/.test(o.textContent)&&optEn())o.textContent=o.textContent.replace('Stel je voorstel samen','Build your proposal');});
  }catch(e){console.error(e);}};
  const pa=pvAkkoord;pvAkkoord=function(){const voor=!!PORTAL.stats.akkoord,r=pa.apply(this,arguments),a=PORTAL.stats.akkoord;
    try{if(a&&!voor){const T=optTotaal(),l=optLijst();a.samenstelling={basis:T.b,opties:T.gek.map(o=>({t:o.t,prijs:+o.prijs,freq:o.freq})),nietGekozen:l.filter(o=>!T.gek.includes(o)).map(o=>o.t),jaar:T.jaar,een:T.een};
      if(l.length){const t=T.gek.length?T.gek.map(o=>o.t).join(', '):'alleen het basisvoorstel';pLog('Akkoord op samenstelling: '+t+' — '+eur0(T.jaar)+' per jaar',a.naam+' (klant)');
        notify('offerte','Akkoord met '+T.gek.length+' optie'+(T.gek.length===1?'':'s')+': '+eur0(T.jaar)+' per jaar',klantNaam()+' · '+t,'klantportaal','akk-'+klantNaam());
        const row=offRow(klantNaam());if(row&&row.children[2])row.children[2].textContent=eur0(T.jaar);}
      pvRender();}}catch(e){console.error(e);}return r;};
  /* Delen met klant: opties en gekozen samenstelling */
  const rp=renderPortal;renderPortal=function(){const r=rp.apply(this,arguments);try{const body=document.getElementById('kpBody');if(!body||!body.firstElementChild)return r;
    const l=optLijst(),a=PORTAL.stats.akkoord,T=optTotaal(),kol=body.querySelectorAll('.split > div');if(kol.length<2)return r;
    kol[0].insertAdjacentHTML('beforeend','<div class="card card-pad mb16"><div class="card-title" style="margin-bottom:10px"><span class="dot" style="background:var(--mint)"></span> Interactieve offerte</div>'+
      (l.length?l.map(o=>'<div class="cline"><span>'+hx(o.t)+(o.aanbevolen?' <span class="pill p-mint" style="font-size:10.5px">aanbevolen</span>':'')+'</span><span>'+eur0(o.prijs)+' '+OPT_FREQ[o.freq]+'</span></div>').join(''):'<div class="cempty">Geen opties: de klant krijgt de offerte zonder keuzes.</div>')+
      '<div style="margin-top:12px"><button class="btn btn-ghost" onclick="optOpen()">Opties instellen</button></div></div>');
    if(l.length||a)kol[1].insertAdjacentHTML('afterbegin','<div class="card card-pad mb16"><div class="card-title" style="margin-bottom:10px"><span class="dot" style="background:var(--crimson)"></span> '+(a?'Gekozen samenstelling':'Keuzes van de klant tot nu toe')+'</div>'+
      '<div class="cline"><span>Basisvoorstel</span><span>'+eur0(T.b.jaar)+'</span></div>'+(a&&a.samenstelling?a.samenstelling.opties:T.gek).map(o=>'<div class="cline"><span>'+hx(o.t)+'</span><span>+ '+eur0(o.prijs)+(o.freq==='een'?' eenmalig':'')+'</span></div>').join('')+
      '<div class="cline"><span><b style="color:var(--navy)">Totaal per jaar</b></span><span><b>'+eur0(a&&a.samenstelling?a.samenstelling.jaar:T.jaar)+'</b></span></div>'+((a&&a.samenstelling?a.samenstelling.een:T.een)?'<div class="cline"><span>Eenmalig</span><span>'+eur0(a&&a.samenstelling?a.samenstelling.een:T.een)+'</span></div>':'')+
      (a?'<div style="margin-top:12px"><button class="btn btn-navy" onclick="optAfschrift()">Afschrift van het akkoord (PDF)</button></div>':'<div class="chint" style="margin-top:8px">Zodra de klant akkoord geeft, ligt deze samenstelling vast en maak je er een afschrift van.</div>')+'</div>');
  }catch(e){console.error(e);}return r;};
})();
