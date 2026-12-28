/* ===== Navigatie ===== */
const navMap={'dashboard':'dashboard','prospects':'prospects','nieuwe-prospect':'prospects','presentatie':'presentatie','calculatie':'calculatie','offerte-concept':'offertes','klantportaal':'offertes','bestuur':'bestuur','beheer':'beheer','klanten':'klanten','klantinfo':'klantinfo','offertes':'offertes','nieuwe-offerte':'offertes','offerte-detail':'offertes','opdrachten':'opdrachten','herbevestig':'opdrachten','onboarding':'onboarding','bevindingen':'bevindingen'};
function go(p){
  document.querySelectorAll('.page').forEach(el=>el.classList.remove('active'));
  document.getElementById('page-'+p).classList.add('active');
  document.querySelectorAll('.nav-item').forEach(el=>el.classList.toggle('active',el.dataset.nav===navMap[p]));
  document.getElementById('entitiesBox').classList.toggle('show',p==='nieuwe-offerte');
  window.scrollTo({top:0});
}

/* ===== Toast ===== */
let toastTimer;
function toast(msg){
  const t=document.getElementById('toast');
  document.getElementById('toastMsg').textContent=msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>t.classList.remove('show'),3400);
}

/* ===== Prospects: filteren (status + vestiging + zoeken) ===== */
let prosStatus='alle';
function filterPros(f,btn){
  prosStatus=f;
  document.querySelectorAll('#page-prospects .fpill').forEach(b=>b.classList.toggle('active',b===btn));
  applyPros();
}
function applyPros(){
  const vest=document.getElementById('prosVest').value;
  const q=(document.getElementById('prosSearch').value||'').toLowerCase();
  let n=0;
  document.querySelectorAll('#prospectRows tr').forEach(r=>{
    const s=r.dataset.status;
    const okF=(prosStatus==='alle')||(prosStatus==='onb'?(s==='In onboarding'||s==='Klantacceptatie afgerond'):s===prosStatus);
    const okV=(vest==='alle'||r.dataset.vestiging===vest);
    const okQ=r.textContent.toLowerCase().includes(q);
    const show=okF&&okV&&okQ;
    r.style.display=show?'':'none'; if(show)n++;
  });
  document.getElementById('prospectCount').textContent=n+' prospects weergegeven';
}

/* ===== Nieuwe prospect ===== */
const kgInfo={
  'Van Dijk Groep':'Gekoppeld aan Van Dijk Groep — 3 entiteiten · vestiging Oud-Beijerland · relatiebeheerder Jan de Vries',
  'De Groot Holding':'Gekoppeld aan De Groot Holding — 2 entiteiten · vestiging Rotterdam · relatiebeheerder Jan de Vries',
  'Zuiderwind Groep':'Gekoppeld aan Zuiderwind Groep — 4 entiteiten · vestiging Goes · relatiebeheerder S. Bakker',
  'Van Houten & Partners Groep':'Gekoppeld aan Van Houten & Partners Groep — 2 entiteiten · vestiging Leiden · relatiebeheerder M. Verwey',
  'IJsselstein Bouwgroep':'Gekoppeld aan IJsselstein Bouwgroep — 5 entiteiten · vestiging Barneveld · relatiebeheerder T. Hordijk'
};
function kgHint(){
  const v=document.getElementById('np-kg').value;
  document.getElementById('np-kg-hint').textContent=v?kgInfo[v]:'Er wordt een nieuwe klantgroep aangemaakt in Ilse.';
}
function saveProspect(){
  const b=document.getElementById('np-bedrijf').value.trim();
  if(!b){toast('Vul minimaal de bedrijfsnaam in');return;}
  const kg=document.getElementById('np-kg').value;
  go('prospects');
  toast('Prospect "'+b+'" opgeslagen'+(kg?' en gekoppeld aan '+kg:' — nieuwe klantgroep aangemaakt'));
}

/* ===== Offertes: filteren (status + vestiging + zoeken) ===== */
let currentOffFilter='alle';
function filterOff(f,btn){
  currentOffFilter=f;
  if(btn){document.querySelectorAll('#offFilters .fpill').forEach(b=>b.classList.toggle('active',b===btn));}
  const vest=document.getElementById('offVest').value;
  const q=(document.getElementById('offSearch').value||'').toLowerCase();
  let n=0;
  document.querySelectorAll('#offRows tr').forEach(r=>{
    const okF=(f==='alle'||r.dataset.status===f);
    const okV=(vest==='alle'||r.dataset.vestiging===vest);
    const okQ=r.textContent.toLowerCase().includes(q);
    const show=okF&&okV&&okQ;
    r.style.display=show?'':'none'; if(show)n++;
  });
  document.getElementById('offCount').textContent=n+' van 24 offertes weergegeven';
}

/* ===== Opdrachtbevestigingen filter ===== */
function filterOB(f,btn){
  document.querySelectorAll('#page-opdrachten .fpill').forEach(b=>b.classList.toggle('active',b===btn));
  let n=0;
  document.querySelectorAll('#obRows tr').forEach(r=>{
    const ok=(f==='alle'||r.dataset.status===f);
    r.style.display=ok?'':'none'; if(ok)n++;
  });
  document.getElementById('obCount').textContent=n+' opdrachtbevestigingen gevonden';
}

/* ===== Nieuwe offerte: business units & diensten ===== */
const BU=[
 {id:'acc',name:'Dienstverlening Accountancy',sep:false,cat:'Samenstel',items:[
   {id:'jaarrekening',t:'Samenstellen jaarrekening',s:'Jaarrekening op basis van aangeleverde administratie',price:1850,calc:true},
   {id:'tussentijds',t:'Tussentijdse cijfers',s:'Kwartaal- of halfjaarcijfers met toelichting',price:650},
   {id:'administratie',t:'Administratie voeren',s:'Periodieke verwerking van de financiële administratie',price:1200},
   {id:'publicatie',t:'Publicatiestukken KvK',s:'Opstellen en deponeren van de publicatiestukken',price:275}]},
 {id:'aud',name:'Dienstverlening Audit',sep:true,cat:'Controle',items:[
   {id:'wettelijk',t:'Wettelijke controle jaarrekening',s:'Controle op grond van Titel 9 Boek 2 BW',price:24500},
   {id:'vrijwillig',t:'Vrijwillige controle',s:'Controleverklaring zonder wettelijke controleplicht',price:18500},
   {id:'subsidie',t:'Subsidiecontrole',s:'Controleverklaring bij een subsidieafrekening',price:4500}]},
 {id:'fisc',name:'Dienstverlening Belastingadviseurs',sep:false,cat:'Fiscaal',open:true,items:[
   {id:'vpb',t:'Aangifte VPB vanaf jaar',s:'Vennootschapsbelasting-aangifte vanaf geselecteerd boekjaar',price:950,checked:true,startjaar:true},
   {id:'ib',t:'Aangifte IB (DGA)',s:'Inkomstenbelasting-aangifte voor de DGA',price:495},
   {id:'btwscan',t:'BTW-scan',s:'Doorlichting van de btw-positie en -processen',price:1750},
   {id:'ht',t:'Begeleiding Horizontaal Toezicht',s:'Aanmelding en begeleiding onder het HT-convenant',price:1250},
   {id:'fiscadv',t:'Algemene advisering',s:'Doorlopende fiscale advisering en ondersteuning',hourly:true}]},
 {id:'shr',name:'Dienstverlening Salaris & HR',sep:false,cat:'Salaris & HR',items:[
   {id:'salaris',t:'Salarisverwerking',s:'Maandelijkse verloning inclusief aangifte loonheffingen',price:1140},
   {id:'dga',t:'Verloning DGA',s:'Verloning van de directeur-grootaandeelhouder',price:420},
   {id:'hradv',t:'HR-advies',s:'Ondersteuning bij personeelsvraagstukken en regelingen',hourly:true}]},
 {id:'arp',name:'Dienstverlening Arpentus',sep:true,cat:'Corporate finance',items:[
   {id:'waardering',t:'Bedrijfswaardering',s:'Waardering van de onderneming volgens DCF-methodiek',price:7500},
   {id:'overname',t:'Begeleiding koop of verkoop',s:'Begeleiding bij het gehele overnametraject',price:12500},
   {id:'dd',t:'Due diligence',s:'Boekenonderzoek bij een voorgenomen transactie',price:9500}]},
 {id:'cons',name:'Dienstverlening Consultancy',sep:false,cat:'Advies',items:[
   {id:'strategie',t:'Strategiesessie',s:'Begeleide sessie(s) over strategie en groei',price:2400},
   {id:'proces',t:'Procesoptimalisatie',s:'Doorlichting en verbetering van bedrijfsprocessen',price:3800}]},
 {id:'gro',name:'Dienstverlening Growteq',sep:true,cat:'IT & data',items:[
   {id:'powerbi',t:'Power BI dashboard',s:'Ontwerp en inrichting van een managementdashboard',price:6500},
   {id:'afas',t:'AFAS-implementatie',s:'Implementatie en inrichting van AFAS Profit',price:14500},
   {id:'integratie',t:'Data-integratie',s:'Koppelingen tussen systemen en datastromen',price:4200}]}
];
const buNames={acc:'Accountancy',aud:'Audit',fisc:'Belastingadviseurs',shr:'Salaris & HR',arp:'Arpentus',cons:'Consultancy',gro:'Growteq'};
const selected={};

function renderServices(){
  const c=document.getElementById('svcContainer');
  let h='';
  BU.forEach(bu=>{
    h+='<div class="svc'+(bu.open?' open':'')+'" id="svc-'+bu.id+'">';
    h+='<div class="svc-head" onclick="toggleSvc(\'svc-'+bu.id+'\')">';
    h+='<svg class="car" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="9 18 15 12 9 6"/></svg>';
    h+='<span class="t">'+bu.name+'</span>';
    if(bu.sep)h+='<span class="septag">Separate offerte</span>';
    h+='<span class="pill p-gray" id="cnt-'+bu.id+'">0 geselecteerd</span></div>';
    h+='<div class="svc-body"><div class="svc-cat">'+bu.cat+'</div>';
    bu.items.forEach(it=>{
      h+='<label class="svcitem'+(it.checked?' sel':'')+'" id="item-'+it.id+'">';
      h+='<input type="checkbox"'+(it.checked?' checked':'')+' onchange="toggleService(this,\''+it.id+'\',\''+bu.id+'\')">';
      h+='<div><div class="si-t">'+it.t+'</div><div class="si-s">'+it.s+'</div></div>';
      h+='<div class="si-right">';
      if(it.startjaar)h+='<div class="mini">Startjaar <select onclick="event.stopPropagation()"><option>2026</option><option>2025</option><option selected>2024</option></select></div>';
      if(it.hourly){h+='<span>Op uurbasis</span>';}
      else{h+='<div class="mini">Prijs <input type="text" value="'+fmt0(it.price)+'" disabled id="prijs-'+it.id+'"></div><span>'+(it.fromCalc?'<b style="color:var(--mint-dark)">Uit calculatie '+CALC.nr+'</b>':'Standaardprijs tarievenkaart')+(it.calc?' &middot; <span class="calc-btn" onclick="event.preventDefault();event.stopPropagation();toggleCalc(\''+it.id+'\')">Calculator</span>':'')+'</span>';}
      h+='</div>';
      if(it.calc){h+=calcPanel(it.id);}
      h+='</label>';
    });
    h+='</div></div>';
  });
  c.innerHTML=h;
  BU.forEach(bu=>bu.items.forEach(it=>{if(it.checked)selected[it.id]={...it,bu:bu.id,sep:bu.sep};}));
  updateCounts();recalc();
}
function toggleSvc(id){document.getElementById(id).classList.toggle('open');}
function calcPanel(id){
  return '<div class="calc-panel" id="calc-'+id+'"><div class="calc-grid">'+
    '<label>Aantal entiteiten</label><input type="number" id="calc-ent-'+id+'" value="1" min="1" oninput="runCalc(\''+id+'\')">'+
    '<label>Omvang administratie</label><select id="calc-omv-'+id+'" onchange="runCalc(\''+id+'\')"><option value="1">Klein</option><option value="1.4" selected>Middel</option><option value="1.9">Groot</option></select>'+
    '<label>Complexiteit</label><select id="calc-cx-'+id+'" onchange="runCalc(\''+id+'\')"><option value="1">Standaard</option><option value="1.25">Verhoogd</option><option value="1.5">Hoog</option></select>'+
    '</div><div class="calc-out"><span>Berekend richttarief</span><b id="calc-res-'+id+'">&euro; 1.850</b></div><a class="calclink" onclick="event.preventDefault();event.stopPropagation();go(\'calculatie\')">Volledige calculatie per entiteit &rarr; stap 3 Calculatie</a></div>';
}
function toggleCalc(id){document.getElementById('calc-'+id).classList.toggle('open');}
function runCalc(id){
  const ent=parseFloat(document.getElementById('calc-ent-'+id).value)||1;
  const omv=parseFloat(document.getElementById('calc-omv-'+id).value);
  const cx=parseFloat(document.getElementById('calc-cx-'+id).value);
  const bedrag=Math.round(950*omv*cx*(1+(ent-1)*0.6)/10)*10;
  document.getElementById('calc-res-'+id).textContent=fmt0(bedrag);
  const pr=document.getElementById('prijs-'+id);if(pr)pr.value=fmt0(bedrag);
  if(selected[id]){selected[id].price=bedrag;recalc();}
}
function updateVierOgen(){
  const blok=document.getElementById('vierogenBlok');if(!blok)return;
  const hasAudit=Object.values(selected).some(it=>it.bu==='aud');
  blok.innerHTML=hasAudit?'<div class="vierogen"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg><div><b>Vier-ogenprincipe vereist.</b> Bij een audit-offerte beoordeelt een tweede lezer de calculatie v&oacute;&oacute;r verzending, ter beperking van het risico op een verkeerde inschatting.<br><select><option>Tweede lezer toewijzen&hellip;</option><option>Marinus van den Bos</option><option>Erik Bakker</option><option>Rianne van Dongen</option></select></div></div>':'';
}
function findItem(itemId,buId){const bu=BU.find(b=>b.id===buId);return {...bu.items.find(i=>i.id===itemId),bu:buId,sep:bu.sep};}
function toggleService(cb,itemId,buId){
  if(cb.checked)selected[itemId]=findItem(itemId,buId);else delete selected[itemId];
  document.getElementById('item-'+itemId).classList.toggle('sel',cb.checked);
  updateCounts();recalc();updateVierOgen();
}
function updateCounts(){
  BU.forEach(bu=>{
    const cnt=bu.items.filter(i=>i.id in selected).length;
    const pill=document.getElementById('cnt-'+bu.id);
    pill.textContent=cnt+' geselecteerd';
    pill.className='pill '+(cnt>0?'p-mint':'p-gray');
  });
}
function fmt(n){return '€ '+n.toLocaleString('nl-NL',{minimumFractionDigits:2,maximumFractionDigits:2});}
function fmt0(n){return '€ '+n.toLocaleString('nl-NL');}
function offerteGroups(){
  const groups={};
  Object.values(selected).forEach(it=>{
    const g=it.sep?it.bu:'main';
    (groups[g]=groups[g]||[]).push(it);
  });
  const order=['main','aud','arp','gro'];
  return order.filter(g=>groups[g]&&groups[g].length).map(g=>({key:g,items:groups[g]}));
}
function recalc(){
  const box=document.getElementById('totBox');
  const groups=offerteGroups();
  if(groups.length===0){box.innerHTML='<div class="totrow"><span>Subtotaal</span><span>€ 0,00</span></div><div class="totrow"><span>BTW (21%)</span><span>€ 0,00</span></div><div class="totrow big"><span>Totaal</span><span class="val">€ 0,00</span></div><div class="splitnote">Selecteer diensten om het totaaloverzicht op te bouwen.</div>';return;}
  let h='',grand=0,nr=51;
  groups.forEach((g,i)=>{
    const sub=g.items.reduce((a,b)=>a+(b.price||0),0);
    const hourly=g.items.some(it=>it.hourly);
    grand+=sub*1.21;
    const title=g.key==='main'?'Offerte — Visser & Visser':'Separate offerte — '+buNames[g.key];
    h+='<div class="offsplit'+(g.key==='main'?'':' sep')+'">';
    h+='<div class="os-t">'+title+'</div>';
    h+='<div class="os-s">OFF-2026-00'+(nr+i)+' · '+g.items.length+' dienst'+(g.items.length>1?'en':'')+'</div>';
    h+='<div class="totrow"><span>Subtotaal</span><span>'+fmt(sub)+'</span></div>';
    h+='<div class="totrow"><span>BTW (21%)</span><span>'+fmt(sub*0.21)+'</span></div>';
    h+='<div class="totrow big"><span>Totaal</span><span class="val">'+fmt(sub*1.21)+'</span></div>';
    if(hourly)h+='<div class="totrow" style="font-size:11.5px">+ advisering op uurbasis (nacalculatie)</div>';
    h+='</div>';
  });
  if(groups.length>1){
    h+='<div class="grandtotal"><span>Totaal alle offertes</span><span class="val">'+fmt(grand)+'</span></div>';
    h+='<div class="splitnote">Dienstverlening van <b>Audit</b>, <b>Arpentus</b> en <b>Growteq</b> wordt vanwege onafhankelijkheids&shy;vereisten en separate entiteiten altijd in een eigen offerte vastgelegd. Bij verzending ontvangt de prospect '+groups.length+' afzonderlijke offertes.</div>';
  }
  box.innerHTML=h;
}
function sendOfferte(){
  const groups=offerteGroups();
  if(groups.length===0){toast('Selecteer minimaal één dienst voordat je de offerte verzendt');return;}
  const nrs=groups.map((g,i)=>'OFF-2026-00'+(51+i)).join(', ');
  go('offertes');
  toast(groups.length===1?'Offerte '+nrs+' is verzonden via PKI':groups.length+' offertes verzonden via PKI ('+nrs+')');
}

/* ===== Bedrijfspresentatie ===== */
const kaart={
 kern:[
  {id:'k-acc',t:'Accountancy',s:'Samenstellen van jaarrekeningen, tussentijdse cijfers en administratieve ondersteuning.'},
  {id:'k-fisc',t:'Fiscaal',s:'Aangiften VPB en IB, btw-advies, Horizontaal Toezicht en fiscale structurering.'},
  {id:'k-sal',t:'Salaris & HR',s:'Salarisverwerking, verloning DGA en ondersteuning bij personeelsvraagstukken.'}],
 aanvullend:[
  {id:'a-aud',t:'Audit',s:'Wettelijke en vrijwillige controles en subsidiecontroles.'},
  {id:'a-cons',t:'Consultancy',s:'Begeleiding bij strategie, groei en procesoptimalisatie.'},
  {id:'a-gro',t:'Growteq',s:'Power BI-dashboards, AFAS-implementaties en data-integratie.'},
  {id:'a-arp',t:'Arpentus',s:'Corporate finance: waarderingen, overnames en due diligence.'}]
};
const presProspects={
 'Zuiderwind B.V.':{aanhef:'Beste mevrouw Zuiderwind',email:'contact@zuiderwind.nl',vestiging:'Goes'},
 'Transportbedrijf Mulder & Zn.':{aanhef:'Beste heer Mulder',email:'planning@mulderzn.nl',vestiging:'Gorinchem'},
 'Hoveniersbedrijf Groenendijk':{aanhef:'Beste heer Groenendijk',email:'info@groenendijk.nl',vestiging:'Leiden'},
 'Fysiotherapie De Brug':{aanhef:'Beste mevrouw Verhoef',email:'praktijk@fysiodebrug.nl',vestiging:'Dordrecht'}
};
const kaartSel=new Set(['k-acc','k-fisc']);
function renderKaart(){
  const mk=(items,box)=>{
    document.getElementById(box).innerHTML=items.map(it=>
      '<label class="svcitem'+(kaartSel.has(it.id)?' sel':'')+'" id="ki-'+it.id+'">'+
      '<input type="checkbox"'+(kaartSel.has(it.id)?' checked':'')+' onchange="toggleKaart(this,\''+it.id+'\')">'+
      '<div><div class="si-t">'+it.t+'</div><div class="si-s">'+it.s+'</div></div></label>').join('');
  };
  mk(kaart.kern,'kaartKern');mk(kaart.aanvullend,'kaartAanv');
  updateMail();
}
function toggleKaart(cb,id){
  if(cb.checked)kaartSel.add(id);else kaartSel.delete(id);
  document.getElementById('ki-'+id).classList.toggle('sel',cb.checked);
  updateMail();
}
function updateMail(){
  const naam=document.getElementById('presProspect').value;
  const p=presProspects[naam];
  document.getElementById('presEmail').value=p.email;
  document.getElementById('mailTo').textContent=p.email;
  const kern=kaart.kern.filter(i=>kaartSel.has(i.id));
  const aanv=kaart.aanvullend.filter(i=>kaartSel.has(i.id));
  const msg=document.getElementById('presMsg').value.trim();
  let b='<p>'+p.aanhef+',</p>';
  b+='<p>Hartelijk dank voor het prettige contact. Zoals toegezegd stel ik graag ons kantoor aan u voor. Visser & Visser is een accountants- en advieskantoor met zestien vestigingen; vanuit onze vestiging in '+p.vestiging+' staan wij ondernemers zoals '+naam+' met korte lijnen bij.</p>';
  if(msg)b+='<p class="pm">'+msg.replace(/</g,'&lt;')+'</p>';
  if(kern.length){b+='<h4>Onze kerndienstverlening</h4>'+kern.map(i=>'<div class="dienstlijn"><b>'+i.t+'</b> — '+i.s+'</div>').join('');}
  if(aanv.length){b+='<h4>Aanvullende dienstverlening</h4>'+aanv.map(i=>'<div class="dienstlijn aanv"><b>'+i.t+'</b> — '+i.s+'</div>').join('');}
  if(!kern.length&&!aanv.length)b+='<p style="color:var(--crimson)"><i>Selecteer links minimaal één onderdeel van de menukaart.</i></p>';
  if(document.getElementById('presBijlage').checked)b+='<p style="font-size:11.5px;color:var(--muted)">&#128206; Bijlage: Bedrijfspresentatie Visser & Visser (pdf)</p>';
  b+='<p>Graag licht ik dit toe in een persoonlijk gesprek. Uiteraard denken wij vrijblijvend mee.</p>';
  b+='<p>Met vriendelijke groet,<br><b>Jan de Vries</b><br>Visser & Visser · vestiging '+p.vestiging+'</p>';
  document.getElementById('mailBody').innerHTML=b;
}
function sendPresentatie(){
  if(kaartSel.size===0){toast('Selecteer minimaal één onderdeel van de menukaart');return;}
  const naam=document.getElementById('presProspect').value;
  toast('Gepersonaliseerde e-mail met bedrijfspresentatie verzonden naar '+presProspects[naam].email);
}

/* ===== Klant aanmaken ===== */
let klantOK=false;
function createKlant(key,naam){
  const done='<span class="klantrow-done">&#10003; Klant aangemaakt</span>';
  const el=document.getElementById('klantstate-'+key);
  if(el)el.innerHTML=done;
  if(key==='bakkerij'){
    klantOK=true;
    const ds=document.getElementById('detailKlantState');
    if(ds)ds.innerHTML=done;
    const btn=document.getElementById('btnMakeOB');
    if(btn)btn.style.opacity='1';
    const hint=document.getElementById('obLockHint');
    if(hint)hint.textContent='De klant is aangemaakt — de opdrachtbevestiging kan worden opgesteld';
  }
  toast(naam+' is aangemaakt als klant in AFAS en Ilse');
}

/* ===== Detail acties ===== */
function makeOB(){
  if(!klantOK){toast('Maak eerst de klant aan — een opdrachtbevestiging kan alleen aan een aangemaakte klant worden uitgebracht');return;}
  go('opdrachten');toast('Opdrachtbevestiging OB-2026-008 aangemaakt voor Bakkerij van Dijk B.V.');
}

/* ===== Opdracht herbevestigen ===== */
const hbData={
 'OB-2024-001':{klant:'Acme B.V.',datum:'2024-01-15',rows:[['Samenstellen jaarrekening',10500],['Aangifte VPB',2000]]},
 'OB-2024-002':{klant:'TechNova Solutions',datum:'2024-01-22',rows:[['Salarisverwerking',8750]]},
 'OB-2024-004':{klant:'Global Services NL',datum:'2024-02-02',rows:[['Samenstellen jaarrekening',16400],['Publicatiestukken KvK',2500]]},
 'OB-2024-005':{klant:'Bright Media Group',datum:'2024-02-08',rows:[['Samenstellen jaarrekening',19800],['Aangifte VPB',4500]]},
 'OB-2024-006':{klant:'Klein & Laan Advies',datum:'2024-02-14',rows:[['Administratie voeren',6800]]},
 'OB-2024-007':{klant:'Zuiderwind B.V.',datum:'2024-02-19',rows:[['Samenstellen jaarrekening',13100],['Aangifte VPB',2500]]},
 'OB-2023-014':{klant:'Van Dijk Groep (Holding + Bakkerij)',datum:'2023-03-12',rows:[['Samenstellen jaarrekening',7900],['Tussentijdse cijfers',1900]]},
 'OB-2023-015':{klant:'Van Dijk Groep (Holding + Bakkerij)',datum:'2023-03-12',rows:[['Aangifte VPB',1900]]},
 'OB-2024-052':{klant:'Bakkerij van Dijk B.V.',datum:'2024-11-08',rows:[['Salarisverwerking',1140]]},
 'OB-2025-011':{klant:'De Groot Holding',datum:'2025-02-10',rows:[['Samenstellen jaarrekening',4200]]},
 'OB-2025-012':{klant:'De Groot Holding',datum:'2025-02-10',rows:[['Aangifte VPB',1900]]}
};
let hbCurrent=null;
function openHerbevestig(nr){
  const d=hbData[nr];if(!d)return;
  hbCurrent=nr;
  const age=ageInfo(d.datum);
  document.getElementById('hbNr').textContent=nr;
  document.getElementById('hbKlant').textContent=d.klant;
  document.getElementById('hbDatum').textContent=new Date(d.datum).toLocaleDateString('nl-NL',{day:'numeric',month:'short',year:'numeric'});
  document.getElementById('hbAge').innerHTML='<span class="pill '+age.cls+'">'+age.label+'</span>';
  document.getElementById('hbSub').textContent='Vernieuw '+nr+' voor '+d.klant+' en herijk de dienstverlening en tarifering.';
  hbApplyIndex();
  go('herbevestig');
}
function hbApplyIndex(){
  if(!hbCurrent)return;
  const d=hbData[hbCurrent];
  const pct=parseFloat(document.getElementById('hbIndex').value);
  document.getElementById('hbRows').innerHTML=d.rows.map((r,i)=>
    '<div class="hb-row"><span class="hb-d">'+r[0]+'</span>'+
    '<span class="hb-old"><s>'+fmt0(r[1])+'</s></span>'+
    '<input type="number" id="hbNew'+i+'" value="'+Math.round(r[1]*(1+pct))+'" oninput="hbRecalc()">'+
    '<span class="hb-delta" id="hbDelta'+i+'"></span></div>').join('');
  hbRecalc();
}
function hbRecalc(){
  const d=hbData[hbCurrent];
  let oldT=0,newT=0;
  d.rows.forEach((r,i)=>{
    const nv=parseFloat(document.getElementById('hbNew'+i).value)||0;
    oldT+=r[1];newT+=nv;
    const delta=(nv-r[1])/r[1]*100;
    const el=document.getElementById('hbDelta'+i);
    el.textContent=(delta>=0?'+':'')+delta.toFixed(1)+'%';
    el.style.color=delta>0?'var(--mint-dark)':(delta<0?'var(--crimson)':'var(--muted)');
  });
  document.getElementById('hbTotOld').textContent=fmt0(oldT);
  document.getElementById('hbTotNew').textContent=fmt0(newT);
}
function sendHerbevestig(){
  const oud=hbCurrent;
  go('opdrachten');
  toast('Herbevestiging OB-2026-009 verzonden via PKI — vervangt '+oud+' na bevestiging door de klant');
}
function startOnb(){go('onboarding');toast('Onboarding gestart — klantgegevens doorgestuurd naar het onboardingteam');}

/* ===== Onboarding taken ===== */
function taskDone(cb,id){
  const el=document.getElementById(id);
  const pill=document.getElementById(id+'pill');
  el.classList.toggle('done',cb.checked);
  if(cb.checked){el.classList.remove('doing');pill.textContent='Voltooid';pill.className='pill p-mint';}
  else{
    if(id==='task1'){el.classList.add('doing');pill.textContent='In uitvoering';pill.className='pill p-teal';}
    else{pill.textContent='Open';pill.className='pill p-gray';}
  }
  const boxes=[...document.querySelectorAll('.task input[type=checkbox]')];
  const done=boxes.filter(b=>b.checked).length;
  const doing=(!document.getElementById('task1').classList.contains('done'))?1:0;
  const open=3-done-doing;
  document.getElementById('st-done').textContent=done;
  document.getElementById('st-doing').textContent=doing;
  document.getElementById('st-open').textContent=Math.max(open,0);
  const pct=Math.round(done/3*100);
  document.getElementById('pfill').style.width=Math.max(pct,done===0?33:pct)+'%';
  document.getElementById('ptext').textContent=done===0?'33% in uitvoering':pct+'% voltooid';
  document.getElementById('taskBadge').textContent=(3-done)+' taken';
  if(done===3)toast('Alle onboarding-taken voltooid — klant is geactiveerd 🎉');
}

/* ===== Notities ===== */
function addNote(){
  const f=document.getElementById('noteField');
  const txt=f.value.trim();
  if(!txt)return;
  const now=new Date();
  const dt=now.toLocaleDateString('nl-NL',{day:'numeric',month:'short',year:'numeric'})+', '+now.toLocaleTimeString('nl-NL',{hour:'2-digit',minute:'2-digit'});
  const div=document.createElement('div');
  div.className='note-item';
  div.innerHTML='<div class="avatar" style="background:rgba(239,23,77,.10);color:var(--crimson);font-size:11px">JV</div><div style="flex:1"><div class="n-h"><b>Jan de Vries</b><span>'+dt+'</span></div><div style="font-size:13px"></div></div>';
  div.querySelector('div[style="font-size:13px"]').textContent=txt;
  document.getElementById('notesList').insertBefore(div,document.querySelector('.note-input'));
  f.value='';
  toast('Opmerking toegevoegd');
}

/* ===== Klantinformatie ===== */
const klantgroepen={
 vandijk:{
   naam:'Van Dijk Groep',vestiging:'Oud-Beijerland',beheerder:'Jan de Vries',
   entiteiten:['Van Dijk Holding B.V.','Bakkerij van Dijk B.V.','Van Dijk Vastgoed B.V.'],
   diensten:['Accountancy','Fiscaal','Salaris & HR','Audit'],
   na:[['Van Dijk Holding B.V.','Salaris & HR'],['Van Dijk Vastgoed B.V.','Salaris & HR'],['Bakkerij van Dijk B.V.','Audit'],['Van Dijk Vastgoed B.V.','Audit']],
   vlg:[
     {type:'OB',nr:'OB-2023-014',dienst:'Samenstellen jaarrekening',buLabel:'Accountancy',ent:['Van Dijk Holding B.V.','Bakkerij van Dijk B.V.'],bedrag:9800,status:'Bevestigd',datum:'2023-03-12'},
     {type:'OB',nr:'OB-2023-015',dienst:'Aangifte VPB',buLabel:'Fiscaal',ent:['Van Dijk Holding B.V.','Bakkerij van Dijk B.V.'],bedrag:1900,status:'Bevestigd',datum:'2023-03-12'},
     {type:'OB',nr:'OB-2024-052',dienst:'Salarisverwerking',buLabel:'Salaris & HR',ent:['Bakkerij van Dijk B.V.'],bedrag:1140,status:'Bevestigd',datum:'2024-11-08'},
     {type:'Offerte',nr:'OFF-2024-0042',dienst:'Aangifte VPB — uitbreiding',buLabel:'Fiscaal',ent:['Van Dijk Vastgoed B.V.'],bedrag:12450,status:'Geaccepteerd',datum:'2025-01-15',note:'OB nog aan te maken'},
     {type:'Offerte',nr:'OFF-2026-0051',dienst:'Vrijwillige controle',buLabel:'Audit',ent:['Van Dijk Holding B.V.'],bedrag:18500,status:'Concept',datum:'2026-06-28'}
   ]},
 degroot:{
   naam:'De Groot Holding',vestiging:'Rotterdam',beheerder:'Jan de Vries',
   entiteiten:['De Groot Holding B.V.','De Groot Advies B.V.'],
   diensten:['Accountancy','Fiscaal','Growteq'],
   na:[['De Groot Holding B.V.','Growteq']],
   vlg:[
     {type:'OB',nr:'OB-2025-011',dienst:'Samenstellen jaarrekening',buLabel:'Accountancy',ent:['De Groot Holding B.V.','De Groot Advies B.V.'],bedrag:4200,status:'Bevestigd',datum:'2025-02-10'},
     {type:'OB',nr:'OB-2025-012',dienst:'Aangifte VPB',buLabel:'Fiscaal',ent:['De Groot Holding B.V.','De Groot Advies B.V.'],bedrag:1900,status:'Bevestigd',datum:'2025-02-10'},
     {type:'Offerte',nr:'OFF-2026-0048',dienst:'Power BI dashboard',buLabel:'Growteq',ent:['De Groot Advies B.V.'],bedrag:6500,status:'Verzonden',datum:'2026-06-12'}
   ]}
};
function ageInfo(datum){
  const d=new Date(datum),now=new Date();
  const m=(now.getFullYear()-d.getFullYear())*12+(now.getMonth()-d.getMonth());
  const label=m<12?m+' mnd oud':(m/12).toLocaleString('nl-NL',{minimumFractionDigits:1,maximumFractionDigits:1})+' jaar oud';
  const cls=m>=24?'p-crimson':(m>=12?'p-gray':'p-mint');
  return {label,cls,months:m};
}
function statusPill(s){
  const map={'Bevestigd':'p-mint','Geaccepteerd':'p-mint','Verzonden':'p-teal','Concept':'p-gray','Geannuleerd':'p-crimson'};
  return '<span class="pill '+(map[s]||'p-gray')+'">'+s+'</span>';
}
function renderKG(){
  const kg=klantgroepen[document.getElementById('kgSelect').value];
  const naSet=new Set(kg.na.map(x=>x.join('||')));

  /* dekking per entiteit x dienst afleiden uit de vastleggingen */
  const cell={};
  kg.vlg.forEach(v=>{
    v.ent.forEach(e=>{
      const k=e+'||'+v.buLabel;
      if(v.type==='OB'&&v.status==='Bevestigd')cell[k]={st:'ok'};
      else if(!cell[k])cell[k]={st:'off',status:v.status};
    });
  });

  const gaps=[];
  let h='';
  kg.diensten.forEach(d=>{
    const vlgs=kg.vlg.filter(v=>v.buLabel===d);
    /* dekkingsstatus per entiteit voor deze dienst */
    const cov=kg.entiteiten.map(e=>{
      const k=e+'||'+d;
      if(naSet.has(k))return {e,st:'na'};
      const c=cell[k];
      if(!c){gaps.push('<b>'+e+'</b> — geen opdrachtbevestiging voor '+d);return {e,st:'miss'};}
      if(c.st==='ok')return {e,st:'ok'};
      gaps.push('<b>'+e+'</b> — '+d+': offerte loopt ('+c.status.toLowerCase()+'), nog geen OB');
      return {e,st:'off',status:c.status};
    });
    const nMiss=cov.filter(c=>c.st==='miss').length;
    const nOff=cov.filter(c=>c.st==='off').length;
    const headPill=nMiss>0?'<span class="pill p-crimson">Onvolledig — '+nMiss+' entiteit'+(nMiss>1?'en':'')+' ontbreekt</span>'
      :nOff>0?'<span class="pill p-teal">Offerte loopt — nog geen OB</span>'
      :'<span class="pill p-mint">&#10003; Volledig vastgelegd</span>';

    h+='<div class="dblock">';
    h+='<div class="dblock-head"><span class="d-title">'+d+'</span>'+headPill+'<span class="d-cnt">'+vlgs.length+' vastlegging'+(vlgs.length===1?'':'en')+'</span></div>';
    h+='<div class="d-ents"><span class="d-lbl">Dekking</span>'+cov.map(c=>{
      const naam=c.e.replace(' B.V.','');
      if(c.st==='na')return '<span class="ecov na">&mdash; '+naam+'</span>';
      if(c.st==='ok')return '<span class="ecov ok">&#10003; '+naam+'</span>';
      if(c.st==='off')return '<span class="ecov off">'+naam+' &middot; offerte '+c.status.toLowerCase()+'</span>';
      return '<span class="ecov miss">&#10007; '+naam+'</span>';
    }).join('')+'</div>';

    if(vlgs.length===0){
      h+='<div class="vlg-empty">Nog niets vastgelegd voor deze dienstverlening.</div>';
    }else{
      vlgs.forEach(v=>{
        const age=ageInfo(v.datum);
        h+='<div class="vlgrow">';
        h+='<span class="pill '+(v.type==='OB'?'p-navy':'p-teal')+'">'+v.type+'</span>';
        h+='<div class="v-main"><div class="v-nr">'+v.nr+(v.note?'<span class="note">'+v.note+'</span>':'')+'</div><div class="v-d">'+v.dienst+'</div></div>';
        h+='<div class="v-ent">Geldt voor: <b>'+v.ent.map(e=>e.replace(' B.V.','')).join(', ')+'</b></div>';
        h+='<span class="amount">'+fmt0(v.bedrag)+'</span>';
        h+=statusPill(v.status);
        h+='<div class="v-date">'+new Date(v.datum).toLocaleDateString('nl-NL',{day:'numeric',month:'short',year:'numeric'})+'<br><span class="agepill pill '+age.cls+'">'+age.label+'</span></div>';
        if(v.type==='OB')h+='<button class="hb-btn'+(age.months>=24?' urgent':'')+'" onclick="openHerbevestig(\''+v.nr+'\')"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/></svg> Herbevestig opdracht</button>';
        h+='</div>';
      });
    }
    h+='</div>';
  });
  document.getElementById('kgDiensten').innerHTML=h;

  /* statistieken */
  const obs=kg.vlg.filter(v=>v.type==='OB').length;
  const openOff=kg.vlg.filter(v=>v.type==='Offerte').length;
  const oldest=kg.vlg.map(v=>ageInfo(v.datum)).sort((a,b)=>b.months-a.months)[0];
  document.getElementById('kgStats').innerHTML=
    '<div class="card stat"><div class="top"><div class="chip navy"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 21h18M5 21V7l7-4 7 4v14M9 21v-6h6v6"/></svg></div></div><div class="num">'+kg.entiteiten.length+'</div><div class="lbl">Entiteiten in de groep</div><div class="foot">'+kg.naam+' &middot; '+kg.vestiging+'</div></div>'+
    '<div class="card stat"><div class="top"><div class="chip mint"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg></div></div><div class="num">'+obs+'</div><div class="lbl">Opdrachtbevestigingen</div><div class="foot">Bevestigd en vastgelegd</div></div>'+
    '<div class="card stat"><div class="top"><div class="chip teal"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg></div></div><div class="num">'+openOff+'</div><div class="lbl">Lopende offertes</div><div class="foot">Nog niet omgezet in OB</div></div>'+
    '<div class="card stat"><div class="top"><div class="chip crimson"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg></div></div><div class="num">'+oldest.label.replace(' oud','')+'</div><div class="lbl">Oudste vastlegging</div><div class="foot">'+(oldest.months>=24?'Actualisatie overwegen':'Binnen de termijn')+'</div></div>';

  /* banner */
  const banner=document.getElementById('kgBanner');
  if(gaps.length===0){
    banner.innerHTML='<div class="banner ok"><b>&#10003; Volledig geregeld.</b> Voor alle entiteiten in deze klantgroep is de dienstverlening vastgelegd in een opdrachtbevestiging.</div>';
  }else{
    banner.innerHTML='<div class="banner warn"><b>Let op — niet alles is voor de hele groep vastgelegd:</b><ul>'+gaps.map(g=>'<li>'+g+'</li>').join('')+'</ul></div>';
  }
}

/* ===== Calculatie (stap 3) ===== */
const ROLLEN={jr:'Junior assistent',sr:'Senior assistent',rb:'Relatiebeheerder',sp:'Specialist',evf:'EV fiscaal',eva:'EV accountants'};
const ROL_KORT={jr:'Jr',sr:'Sr',rb:'RB',ev:'EV'};
const ENT_TYPES={holding:'Holding',tussen:'Tussenholding',werk:'Werkmaatschappij',vastgoed:'Vastgoedmaatschappij'};
const KWAL={hoog:'Hoog (op orde)',middel:'Middel',laag:'Laag (veel correcties)'};
const VPB_SOORT={hold:{t:'Enkelvoudig holding',p:525},werk:{t:'Enkelvoudig werkmaatschappij',p:800},fehold:{t:'Aanvullende holding / lege BV in FE',p:450},fewerk:{t:'Aanvullende werk-BV in FE',p:685}};
const VPB_DEFAULT={holding:'hold',tussen:'hold',werk:'werk',vastgoed:'werk'};
const IB_TYPE={dga:{t:'DGA (incl. partner)',p:650},part:{t:'Particulier',p:500}};
const DISC={acc:'Accountants',fisc:'Belastingadviseurs',shr:'Salaris & HR',gro:'Growteq',aud:'Audit & Assurance'};
const STAFFEL={
  cloud:{t:'AFAS Payroll Cloud / Nmbrs',tiers:[[5,17.5],[10,14],[100,10.5],[Infinity,6.75]],max:Infinity},
  eigen:{t:'AFAS eigen omgeving (V&V)',tiers:[[5,17.5],[10,14],[20,10.5],[40,9.25],[60,8.25],[100,6.75],[150,6]],max:150}
};
const PENS_STAFFEL=[[5,7.35],[10,14.25],[Infinity,21.5]];
const EEN_PRODUCTEN=[
  ['Sjabloon verkoopfactuur Twinfield — eenvoudig',125],['Sjabloon verkoopfactuur Twinfield — uitgebreid',175],
  ['Sjabloon herinnering/aanmaning Twinfield — eenvoudig',125],['Sjabloon herinnering/aanmaning Twinfield — uitgebreid',175],
  ['Implementatie verlofmodule AFAS',525],['Implementatie declaratiemodule AFAS',525],['Implementatie verlof- en declaratiemodule AFAS',775],
  ['Arbeidsovereenkomst (vanaf)',210],['Aanvraag ketenmachtiging',35]];

let calcSeq=100;
function nid(){return ++calcSeq;}
function newEnt(naam,type){return {id:nid(),naam:naam||'',type:type||'werk',kwal:'hoog',adm:false,sam:false,vpb:false,sal:false,aud:false,
  admFact:0,afsl:'kwartaal',afslUren:{jr:0,sr:5,rb:0},btw:'kwartaal',btwUren:{jr:3,sr:0,rb:0},
  samUren:null,samPrijs:null,vpbSoort:null,vpbPrijs:null,salMode:'stroken',salMw:0,salPens:false};}

/* Eenmalige kosten: bedragen en grenzen. Instelbaar via het variabelenoverzicht. */
const EEN_REGELS={onb1:250,onbLaag:500,onbMid:750,onbHoog:1000,grensLaag:7500,grensHoog:15000,maatEnt:10,maatOmzet:25000,inrJR:375,inrSalEnt:300,inrSalMw:30.5};
function calcDefaults(){
  return {
    nr:'CALC-2026-0014',
    rates:{jr:100,sr:125,rb:190,sp:150,evf:320,eva:320},
    set:{opslagAdm:15,opslagSam:20,samMethode:'opslag',norm:80,minPF:1,factRol:'jr',afronding:25},
    samBase:{holding:{jr:6,sr:0,rb:2,ev:1},tussen:{jr:8,sr:0,rb:3,ev:1},werk:{jr:16,sr:0,rb:4,ev:1},vastgoed:{jr:10,sr:0,rb:3,ev:1}},
    kwalF:{hoog:1,middel:1.25,laag:1.5},
    sal:{pakket:'cloud',periodes:12,lh:28,pk:19.5,ljp:2.7,beheer:165,dga:410},
    entities:[],personen:[],
    fiscOv:[{t:'Aangifte dividend (incl. notulen/aanpassen VA)',p:395,n:0},{t:'Pensioenberekening premievrij / ingegaan pensioen',p:310,n:0},{t:'Uniform Pensioenoverzicht',p:145,n:0}],
    overig:[],
    fe:{actief:false,moeder:null,leden:[]},
    audit:audDefaults(),een:{onbOverride:null,korting:0,motivatie:'',extra:[]}
  };
}
function calcDemoPHI(){
  const c=calcDefaults();
  const phi=newEnt('PHI Factory B.V.','werk');Object.assign(phi,{adm:true,sam:true,vpb:true,sal:true,admFact:1800,afsl:'maand',salMw:18});
  const wat=newEnt('Watson B.V.','tussen');Object.assign(wat,{sam:true,vpb:true,sal:true,salMode:'dga'});
  const tc=newEnt('TransCircle B.V.','tussen');Object.assign(tc,{sam:true,vpb:true,sal:true,salMode:'dga'});
  c.entities=[phi,wat,tc];
  c.personen=[{id:nid(),naam:'Y.R. Watson',type:'dga',prijs:null},{id:nid(),naam:'G.H. Versteeg',type:'dga',prijs:null}];
  c.overig=[{id:nid(),oms:'Lunchmeeting periodiek overleg (optioneel)',disc:'acc',mode:'prod',bedrag:1250,uren:0,rol:'rb',freq:'jaar'}];
  c.een.korting=50;
  c.een.motivatie='Investering in een langdurige relatie (tenminste 3 jaar)';
  return c;
}
let CALC=calcDemoSanitronics();

/* ---- helpers ---- */
function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');}
function eur(n){return '€ '+(Math.round(n*100)/100).toLocaleString('nl-NL',{minimumFractionDigits:2,maximumFractionDigits:2});}
function eur0(n){return '€ '+Math.round(n).toLocaleString('nl-NL');}
function nl(n,d){return (+n).toLocaleString('nl-NL',{maximumFractionDigits:d==null?2:d});}
function cRound(x){const a=+CALC.set.afronding||0;if(!a)return Math.round(x*100)/100;return Math.floor(x/a+1e-9)*a;}
function rolSom(u){const r=CALC.rates;return (+u.jr||0)*r.jr+(+u.sr||0)*r.sr+(+u.rb||0)*r.rb;}
function samDefault(e){
  const b=CALC.samBase[e.type],f=+CALC.kwalF[e.kwal]||1,h=x=>Math.round(x*f*2)/2;
  return {jr:h(b.jr),sr:h(b.sr),rb:h(b.rb),ev:b.ev};
}
function samUren(e){return e.samUren||samDefault(e);}
function feRol(e){const F=CALC.fe;if(!F.actief||F.moeder==null)return null;if(e.id===F.moeder)return 'moeder';return F.leden.includes(e.id)?'dochter':null;}
function vpbSoort(e){if(e.vpbSoort)return e.vpbSoort;const rol=feRol(e),hold=(e.type==='holding'||e.type==='tussen');
  if(rol==='dochter')return hold?'fehold':'fewerk';return hold?'hold':'werk';}
function feSet(k,v,id){const F=CALC.fe;
  if(k==='actief'){F.actief=v;if(v&&F.moeder==null){const m=CALC.entities.find(e=>e.vpb&&(e.type==='holding'||e.type==='tussen'))||CALC.entities[0];F.moeder=m?m.id:null;F.leden=CALC.entities.filter(e=>e.vpb&&e.id!==F.moeder).map(e=>e.id);}}
  if(k==='moeder'){F.moeder=+v;F.leden=F.leden.filter(x=>x!==+v);}
  if(k==='lid'){F.leden=v?[...new Set([...F.leden,id])]:F.leden.filter(x=>x!==id);}
  CALC.entities.forEach(e=>{e.vpbSoort=null;e.vpbPrijs=null;});renderCalc();}
function staffelSom(n,tiers){let rest=n,prev=0,som=0,parts=[];for(const [tot,p] of tiers){const k=Math.max(0,Math.min(rest,tot-prev));if(k>0){som+=k*p;parts.push(k+' × '+nl(p));}rest-=k;prev=tot;if(rest<=0)break;}return {som,parts};}
function pensBedrag(n){for(const [tot,p] of PENS_STAFFEL){if(n<=tot)return p;}return 0;}
const PER_AFSL={maand:12,kwartaal:4,geen:0},PER_BTW={maand:12,kwartaal:4,jaar:1,geen:0};

function urenTxt(u){const r=CALC.rates,parts=['jr','sr','rb'].filter(k=>+u[k]).map(k=>nl(u[k])+' uur '+ROL_KORT[k]+' × '+eur(r[k]));
  if(!parts.length)return '0 uur';return (parts.length>1?'(':'')+parts.join(' + ')+(parts.length>1?')':'');}
function opslagTxt(k,f,p){const S=CALC.set,o=k*S.opslagAdm/100,tot=k+o;
  return (p?' = '+eur(k):'')+' + '+nl(S.opslagAdm)+'% opslag '+eur(o)+' = '+eur(tot)+(Math.abs(tot-f)>0.005?' → afgerond '+eur(f):'');}
/* ---- rekenkern ---- */
function calcCompute(){
  const C=CALC,S=C.set,r=C.rates,R={out:{}};
  const opA=1+S.opslagAdm/100;
  // Administratie
  R.adm=C.entities.map((e,i)=>{if(!e.adm)return null;
    const nF=+e.admFact||0,uF=nF*S.minPF/60,fF=cRound(uF*r[S.factRol]*opA);
    const pA=PER_AFSL[e.afsl],fA=cRound(pA*rolSom(e.afslUren)*opA);
    const pB=PER_BTW[e.btw],fB=cRound(pB*rolSom(e.btwUren)*opA);
    const tot=fF+fA+fB;
    const kFr=uF*r[S.factRol];
    R.out['o-admf-'+i]=eur(fF);
    R.out['o-admfx-'+i]=nl(nF,0)+' facturen × '+nl(S.minPF)+' min = '+nl(uF,2)+' uur × '+eur(r[S.factRol])+' ('+ROLLEN[S.factRol].toLowerCase()+') = '+eur(kFr)+opslagTxt(kFr,fF);
    R.out['o-adma-'+i]=eur(fA);
    R.out['o-admax-'+i]=pA?pA+' afsluitingen × '+urenTxt(e.afslUren)+opslagTxt(pA*rolSom(e.afslUren),fA,pA):'Geen afsluiting';
    R.out['o-admb-'+i]=eur(fB);
    R.out['o-admbx-'+i]=pB?pB+' aangifte'+(pB>1?'n':'')+' × '+urenTxt(e.btwUren)+opslagTxt(pB*rolSom(e.btwUren),fB,pB):'Geen BTW-aangifte';
    R.out['o-admt-'+i]=eur(tot);
    return {e,nF,uF,pA,pB,fF,fA,fB,tot};}).filter(Boolean);
  R.admTot=R.adm.reduce((a,b)=>a+b.tot,0);
  // Samenstellen
  R.sam=C.entities.map((e,i)=>{if(!e.sam)return null;
    const u=samUren(e),k=rolSom(u)+(+u.ev||0)*r.eva;
    const f=cRound(S.samMethode==='norm'?k/(S.norm/100):k*(1+S.opslagSam/100)),vast=false,fCalc=f;
    ['jr','sr','rb','ev'].forEach(x=>{R.out['v:si-'+i+'-'+x]=u[x];});
    R.out['o-samk-'+i]=vast?'Vaste prijs (handmatig) · berekend zou zijn '+eur(fCalc):'Kostprijs '+eur(k)+(S.samMethode==='norm'?' ÷ '+S.norm+'%':' + '+S.opslagSam+'% opslag');
    R.out['o-samt-'+i]=eur(f);
    return {e,u,k,f};}).filter(Boolean);
  R.samTot=R.sam.reduce((a,b)=>a+b.f,0);
  // VPB / IB / overig fiscaal
  R.vpb=C.entities.map((e,i)=>{if(!e.vpb)return null;const s=vpbSoort(e),u=e.vpbUren||{},uren=e.vpbMode==='uren';const p=uren?['evf','sp','sr','jr'].reduce((a,k)=>a+(+u[k]||0)*(+r[k]||0),0):VPB_SOORT[s].p;R.out['o-vp-'+i]=amt(p);return {e,s,p,uren};}).filter(Boolean);
  R.vpbTot=R.vpb.reduce((a,b)=>a+b.p,0);
  R.ib=C.personen.map((p,i)=>{const pr=IB_TYPE[p.type].p;R.out['o-ip-'+i]=amt(pr);return {p,pr};});
  R.ibTot=R.ib.reduce((a,b)=>a+b.pr,0);
  R.fovTot=C.fiscOv.reduce((a,b)=>a+(+b.p||0)*(+b.n||0),0);
  C.fiscOv.forEach((f,i)=>{R.out['o-fov-'+i]=eur((+f.p||0)*(+f.n||0));});
  // Salaris
  const SL=C.sal,ST=STAFFEL[SL.pakket];
  R.sal=C.entities.map((e,i)=>{if(!e.sal)return null;
    if(e.salMode==='dga'){R.out['o-sal-'+i]='DGA-verwerking (jaarproduct)';R.out['o-salt-'+i]=eur(SL.dga);return {e,dga:true,jaar:SL.dga};}
    const n=+e.salMw||0,st=staffelSom(n,ST.tiers),pens=e.salPens?pensBedrag(n):0;
    const per=st.som+SL.lh+(SL.pakket==='cloud'?SL.pk:0)+SL.ljp+pens;
    const jaar=per*SL.periodes+(SL.pakket==='eigen'?SL.beheer*12:0);
    R.out['o-sal-'+i]=(st.parts.join(' + ')||'0 stroken')+' + LH '+nl(SL.lh)+(SL.pakket==='cloud'?' + periode '+nl(SL.pk):'')+' + journaalpost '+nl(SL.ljp)+(pens?' + pensioen '+nl(pens):'')+' = '+eur(per)+' p/periode × '+SL.periodes+(SL.pakket==='eigen'?' + beheer '+eur0(SL.beheer*12):'');
    R.out['o-salt-'+i]=eur(jaar);
    return {e,dga:false,n,per,jaar,over:n>ST.max};}).filter(Boolean);
  R.salStr=R.sal.filter(s=>!s.dga).reduce((a,b)=>a+b.jaar,0);
  R.salDga=R.sal.filter(s=>s.dga).reduce((a,b)=>a+b.jaar,0);
  R.salTot=R.salStr+R.salDga;
  // Overig
  R.ov=C.overig.map((o,i)=>{const a=o.mode==='prod'?(+o.bedrag||0):(+o.uren||0)*r[o.rol];R.out['o-ov-'+i]=eur(a);return {o,a};});
  R.ovJaar=R.ov.filter(x=>x.o.freq==='jaar').reduce((a,b)=>a+b.a,0);
  R.ovEen=R.ov.filter(x=>x.o.freq==='een').reduce((a,b)=>a+b.a,0);
  R.aud=audCompute();Object.assign(R.out,R.aud.out);
  // Totalen per jaar
  R.audJaar=R.aud.on?R.aud.base:0;R.jaar=R.admTot+R.samTot+R.vpbTot+R.ibTot+R.fovTot+R.salTot+R.ovJaar+R.audJaar;
  R.maand=R.jaar/12;
  // Eenmalig
  const nEnt=C.entities.length,E={};
  const G=EEN_REGELS;E.onbAuto=nEnt<=1?G.onb1:(R.jaar<G.grensLaag?G.onbLaag:(R.jaar<=G.grensHoog?G.onbMid:G.onbHoog));
  E.maatwerk=nEnt>G.maatEnt||R.jaar>G.maatOmzet;
  E.onb=C.een.onbOverride==null?E.onbAuto:+C.een.onbOverride;
  E.nJR=R.sam.length;E.inrJR=G.inrJR*E.nJR;
  const salE=R.sal.filter(s=>!s.dga);E.nSalEnt=salE.length;E.nMw=salE.reduce((a,b)=>a+b.n,0);
  E.inrSal=G.inrSalEnt*E.nSalEnt+G.inrSalMw*E.nMw;
  E.extra=C.een.extra.reduce((a,b)=>a+(+b.bedrag||0),0);
  E.ov=R.ovEen;
  E.audInit=R.aud.on?R.aud.init:0;E.sub=E.onb+E.inrJR+E.inrSal+E.extra+E.ov+E.audInit;
  E.korting=(E.sub-E.audInit)*(+C.een.korting||0)/100;
  E.netto=E.sub-E.korting;
  R.een=E;
  R.out['v:onbIn']=E.onb;
  R.out['o-onbHint']=(nEnt<=1?'Eén entiteit':nEnt+' entiteiten, verwachte jaaromzet '+eur0(R.jaar))+' → tarievenkaart '+eur0(E.onbAuto);
  R.out['o-inrJR']=E.nJR+' × '+eur0(G.inrJR)+' = '+eur(E.inrJR);
  R.out['o-audInitE']=E.audInit?nl(C.audit.init)+'% van de basisprijs controle = '+eur(E.audInit):'Geen (geen eerste controlejaar of 0%)';R.out['o-inrSal']=E.nSalEnt+' × '+eur0(G.inrSalEnt)+' + '+E.nMw+' × '+eur(G.inrSalMw)+' = '+eur(E.inrSal);
  R.out['o-eenSub']=eur(E.sub);R.out['o-eenKort']='– '+eur(E.korting);R.out['o-eenNet']=eur(E.netto);
  return R;
}

/* ---- invoer ---- */
function getP(path){return path.split('.').reduce((o,k)=>o[k],CALC);}
function cv(el,rerender){
  const path=el.dataset.p,t=el.dataset.t||'n';
  let v=el.type==='checkbox'?el.checked:el.value;
  if(t==='n')v=v===''?0:parseFloat(String(v).replace(',','.'))||0;
  if(t==='n0')v=v===''?null:parseFloat(String(v).replace(',','.'));
  const m=path.match(/^entities\.(\d+)\.samUren\./);
  if(m){const e=CALC.entities[+m[1]];if(!e.samUren)e.samUren=samDefault(e);}
  const keys=path.split('.'),last=keys.pop(),obj=keys.reduce((o,k)=>o[k],CALC);
  obj[last]=v;
  if(/^entities\.\d+\.(type|kwal)$/.test(path)){obj.samUren=null;obj.vpbSoort=null;obj.vpbPrijs=null;}
  if(/^entities\.\d+\.vpbSoort$/.test(path)){obj.vpbPrijs=null;}
  if(/^personen\.\d+\.type$/.test(path)){obj.prijs=null;}
  if(rerender)renderCalc();else calcUpdate();
}
function fmtIn(v){return typeof v==='number'?String(v).replace('.',','):v;}
function inp(path,val,cls,t,extra){return '<input class="cin '+(cls||'')+'" data-p="'+path+'" data-t="'+(t||'n')+'" value="'+esc(fmtIn(val))+'" oninput="cv(this)"'+(extra||'')+'>';}
function sel(path,opts,val,t){return '<select class="cin" data-p="'+path+'" data-t="'+(t||'s')+'" onchange="cv(this,1)">'+Object.entries(opts).map(([k,v])=>'<option value="'+k+'"'+(String(k)===String(val)?' selected':'')+'>'+esc(v)+'</option>').join('')+'</select>';}
function tog(path,val,label){return '<label class="ctog"><input type="checkbox" data-p="'+path+'" data-t="b"'+(val?' checked':'')+' onchange="cv(this,1)">'+label+'</label>';}
function rolInputs(base,u,keys){return '<div class="croles">'+keys.map(k=>ROL_KORT[k]+' '+inp(base+'.'+k,u[k],'num s','n',base.indexOf('samUren')>-1?' id="si-'+base.split('.')[1]+'-'+k+'"':'')).join('')+'</div>';}
const TAG={prod:'<span class="ctag prod">productprijs</span>',staf:'<span class="ctag staf">staffelprijs</span>',uren:'<span class="ctag uren">uren × tarief</span>'};

/* ---- weergave ---- */
function renderCalc(){
  const C=CALC;
  document.getElementById('calcNr').value=C.nr;
  // Structuur
  let h='<table class="ctable"><thead><tr><th>Entiteit</th><th>Type activiteit</th><th>Kwaliteit aanlevering</th><th>Diensten</th><th></th></tr></thead><tbody>';
  C.entities.forEach((e,i)=>{
    h+='<tr><td>'+inp('entities.'+i+'.naam',e.naam,'w','s',' placeholder="Naam B.V." onchange="renderCalc()"')+'</td><td>'+sel('entities.'+i+'.type',ENT_TYPES,e.type)+'</td><td>'+sel('entities.'+i+'.kwal',KWAL,e.kwal)+'</td><td>'+
      tog('entities.'+i+'.adm',e.adm,'Administratie')+tog('entities.'+i+'.sam',e.sam,'Samenstellen')+tog('entities.'+i+'.vpb',e.vpb,'VPB')+tog('entities.'+i+'.sal',e.sal,'Salaris')+tog('entities.'+i+'.aud',e.aud,'Audit')+
      '</td><td class="r"><button class="cdel" title="Verwijderen" onclick="calcDel(\'entities\','+i+')">&times;</button></td></tr>';
  });
  if(!C.entities.length)h+='<tr><td colspan="5" class="cempty">Nog geen entiteiten — voeg er een toe.</td></tr>';
  h+='</tbody></table><button class="cadd" onclick="calcAddEnt()">+ Entiteit</button>';
  h+='<div class="csub" style="margin-top:20px">Natuurlijke personen (aangifte IB)</div><table class="ctable"><thead><tr><th>Naam</th><th>Type aangifte</th><th></th></tr></thead><tbody>';
  C.personen.forEach((p,i)=>{h+='<tr><td>'+inp('personen.'+i+'.naam',p.naam,'w','s',' placeholder="Voorletters en naam" onchange="renderCalc()"')+'</td><td>'+sel('personen.'+i+'.type',Object.fromEntries(Object.entries(IB_TYPE).map(([k,v])=>[k,v.t])),p.type)+'</td><td class="r"><button class="cdel" onclick="calcDel(\'personen\','+i+')">&times;</button></td></tr>';});
  if(!C.personen.length)h+='<tr><td colspan="3" class="cempty">Geen IB-aangiften.</td></tr>';
  h+='</tbody></table><button class="cadd" onclick="calcAddPers()">+ Persoon</button>';
  document.getElementById('calcStructuur').innerHTML=h;

  // Instellingen
  const S=C.set;
  h='<div class="csub">Uurtarieven</div><div class="cset">'+Object.keys(ROLLEN).map(k=>'<div class="field"><label>'+ROLLEN[k]+' (€/u)</label>'+inp('rates.'+k,C.rates[k])+'</div>').join('')+'</div>';
  h+='<div class="csub">Rekenregels</div><div class="cset">'+
    '<div class="field"><label>Minuten per factuur</label>'+inp('set.minPF',S.minPF)+'</div>'+
    '<div class="field"><label>Tarief factuurverwerking</label>'+sel('set.factRol',ROLLEN,S.factRol)+'</div>'+
    '<div class="field"><label>Opslag indirect administratie (%)</label>'+inp('set.opslagAdm',S.opslagAdm)+'</div>'+
    '<div class="field"><label>Methode samenstellen</label>'+sel('set.samMethode',{opslag:'Opslag indirect (%)',norm:'Norm (kostprijs ÷ norm%) — Excel'},S.samMethode)+'</div>'+
    (S.samMethode==='norm'?'<div class="field"><label>Norm samenstellen (%)</label>'+inp('set.norm',S.norm)+'</div>':'<div class="field"><label>Opslag indirect samenstellen (%)</label>'+inp('set.opslagSam',S.opslagSam)+'</div>')+
    '<div class="field"><label>Afronding uren × tarief (naar beneden)</label>'+sel('set.afronding',{0:'Geen',1:'€ 1',5:'€ 5',25:'€ 25',50:'€ 50',100:'€ 100'},S.afronding,'n')+'</div></div>';
  h+='<div class="csub">Normuren samenstellen bij kwaliteit "hoog" <span class="ctag uren">per entiteit</span></div><table class="ctable"><thead><tr><th>Type</th><th class="r">Junior</th><th class="r">Senior</th><th class="r">RB</th><th class="r">EV</th></tr></thead><tbody>'+
    Object.keys(ENT_TYPES).map(t=>'<tr><td>'+ENT_TYPES[t]+'</td>'+['jr','sr','rb','ev'].map(k=>'<td class="r">'+inp('samBase.'+t+'.'+k,C.samBase[t][k],'num s')+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
  h+='<div class="cset"><div class="field"><label>Factor kwaliteit middel</label>'+inp('kwalF.middel',C.kwalF.middel)+'</div><div class="field"><label>Factor kwaliteit laag</label>'+inp('kwalF.laag',C.kwalF.laag)+'</div></div><div class="chint">De factor geldt voor junior-, senior- en RB-uren; de EV-uren blijven gelijk. Bij een wijziging van het type of de kwaliteit wordt de norm opnieuw toegepast.</div>';
  document.getElementById('calcSettings').innerHTML=h;

  // Accountants
  h='<div class="csub">Administratie '+TAG.uren+'</div>';
  const adm=C.entities.map((e,i)=>[e,i]).filter(([e])=>e.adm);
  if(!adm.length)h+='<div class="cempty">Geen entiteit met administratie — vink "Administratie" aan bij de klantstructuur.</div>';
  adm.forEach(([e,i])=>{
    h+='<div class="cbox"><div class="cbox-h"><b>'+esc(e.naam||'Naamloze entiteit')+'</b><span class="pill p-gray">'+ENT_TYPES[e.type]+'</span><span class="fee" id="o-admt-'+i+'"></span></div><div class="cgrid">'+
      '<label>Aantal facturen <b>per jaar</b></label><div class="croles">'+inp('entities.'+i+'.admFact',e.admFact,'num')+' in- en verkoopfacturen samen, op jaarbasis</div>'+
      '<label>Afsluiting</label><div class="croles">'+sel('entities.'+i+'.afsl',{maand:'Maandafsluiting',kwartaal:'Kwartaalafsluiting',geen:'Geen'},e.afsl)+' uren per afsluiting</div>'+
      '<label></label>'+rolInputs('entities.'+i+'.afslUren',e.afslUren,['jr','sr','rb'])+
      '<label>BTW-aangifte</label><div class="croles">'+sel('entities.'+i+'.btw',{maand:'Per maand',kwartaal:'Per kwartaal',jaar:'Per jaar',geen:'Geen'},e.btw)+' uren per aangifte</div>'+
      '<label></label>'+rolInputs('entities.'+i+'.btwUren',e.btwUren,['jr','sr','rb'])+
      '</div><div class="cfoot">'+['f:Factuurverwerking','a:Afsluiting','b:BTW-aangifte'].map(x=>{const [k,l]=x.split(':');return '<div class="cline"><span>'+l+'</span><span id="o-adm'+k+'-'+i+'"></span></div><div class="cform" id="o-adm'+k+'x-'+i+'"></div>';}).join('')+'</div></div>';
  });
  h+='<div class="csub">Samenstellen jaarrekening '+TAG.uren+'</div>';
  const sam=C.entities.map((e,i)=>[e,i]).filter(([e])=>e.sam);
  if(!sam.length)h+='<div class="cempty">Geen entiteit met samenstellen.</div>';
  sam.forEach(([e,i])=>{
    const u=samUren(e);
    h+='<div class="cbox"><div class="cbox-h"><b>'+esc(e.naam||'Naamloze entiteit')+'</b><span class="pill p-gray">'+ENT_TYPES[e.type]+'</span><span class="pill '+(e.kwal==='hoog'?'p-mint':e.kwal==='laag'?'p-crimson':'p-teal')+'">aanlevering '+e.kwal+'</span><span class="fee" id="o-samt-'+i+'"></span></div><div class="cgrid">'+
      '<label>Uren</label>'+rolInputs('entities.'+i+'.samUren',u,['jr','sr','rb','ev'])+
      '</div><div class="cfoot"><div class="cline"><span>'+(e.samUren?'Eigen ureninschatting · <a class="calclink" style="display:inline" onclick="calcResetSam('+i+')">norm herstellen</a>':'Normuren '+ENT_TYPES[e.type].toLowerCase()+' × kwaliteit '+e.kwal)+'</span><span id="o-samk-'+i+'"></span></div></div></div>';
  });
  document.getElementById('calcAcc').innerHTML=h;

  // Fiscaal
  h='<div class="csub">Aangifte VPB '+TAG.prod+' '+TAG.uren+'</div>';
  const vpb=C.entities.map((e,i)=>[e,i]).filter(([e])=>e.vpb);
  const F=C.fe;
  if(F.moeder!=null&&!C.entities.some(e=>e.id===F.moeder))F.moeder=null;
  h+='<div class="cbox"><div class="cgrid"><label>Fiscale eenheid VPB?</label><div class="croles"><select class="cin" onchange="feSet(\'actief\',this.value===\'ja\')"><option value="nee"'+(F.actief?'':' selected')+'>Nee — enkelvoudige aangiften</option><option value="ja"'+(F.actief?' selected':'')+'>Ja</option></select></div>';
  if(F.actief){
    h+='<label>Niveau (moedermaatschappij)</label><div class="croles"><select class="cin" onchange="feSet(\'moeder\',this.value)">'+(F.moeder==null?'<option value="">Kies…</option>':'')+vpb.map(([e])=>'<option value="'+e.id+'"'+(e.id===F.moeder?' selected':'')+'>'+esc(e.naam||'Naamloze entiteit')+' ('+ENT_TYPES[e.type].toLowerCase()+')</option>').join('')+'</select></div>';
    h+='<label>Gevoegde dochters</label><div class="croles">'+(vpb.filter(([e])=>e.id!==F.moeder).map(([e])=>'<label class="ctog"><input type="checkbox"'+(F.leden.includes(e.id)?' checked':'')+' onchange="feSet(\'lid\',this.checked,'+e.id+')">'+esc(e.naam||'Naamloze entiteit')+'</label>').join('')||'<span class="cempty">Geen andere entiteiten met VPB.</span>')+'</div>';
  }
  h+='</div>'+(F.actief?'<div class="chint">De moedermaatschappij doet één aangifte voor de fiscale eenheid tegen de enkelvoudige prijs; elke gevoegde dochter telt als aanvullende holding/lege BV (€ 450) of aanvullende werk-BV (€ 685). Entiteiten buiten de FE blijven enkelvoudig.</div>':'')+'</div>';
  if(!vpb.length)h+='<div class="cempty">Geen entiteit met VPB-aangifte.</div>';
  else h+='<table class="ctable"><thead><tr><th>Entiteit</th><th>Positie</th><th>Berekening</th><th class="r">Bedrag</th></tr></thead><tbody>'+vpb.map(([e,i])=>{const rol=feRol(e);return '<tr><td>'+esc(e.naam)+'</td><td>'+(rol==='moeder'?'<span class="pill p-mint">Moeder FE</span>':rol==='dochter'?'<span class="pill p-teal">Dochter in FE</span>':'<span class="pill p-gray">Zelfstandig</span>')+'</td><td>'+sel('entities.'+i+'.vpbMode',{prod:'Tarievenkaart (staffel)',uren:'Ureninschatting'},e.vpbMode||'prod')+'<div style="margin-top:6px">'+(e.vpbMode==='uren'?(()=>{const u=e.vpbUren||(e.vpbUren={evf:0,sp:0,sr:0,jr:0});return '<div class="croles">'+[['evf','EV'],['sp','Spec'],['sr','Sr'],['jr','Jr']].map(([k,l])=>l+' '+inp('entities.'+i+'.vpbUren.'+k,u[k],'num s')).join('')+'</div>';})():sel('entities.'+i+'.vpbSoort',Object.fromEntries(Object.entries(VPB_SOORT).map(([k,v])=>[k,v.t+' ('+eur0(v.p)+')'])),vpbSoort(e)))+'</div></td><td class="r" id="o-vp-'+i+'" style="font-weight:600"></td></tr>';}).join('')+'</tbody></table>';
  h+='<div class="csub">Aangifte IB '+TAG.prod+'</div>';
  if(!C.personen.length)h+='<div class="cempty">Geen personen opgenomen.</div>';
  else h+='<table class="ctable"><thead><tr><th>Persoon</th><th>Type</th><th class="r">Prijs</th></tr></thead><tbody>'+C.personen.map((p,i)=>'<tr><td>'+esc(p.naam)+'</td><td>'+IB_TYPE[p.type].t+'</td><td class="r">'+'<span id="o-ip-'+i+'" style="font-weight:600"></span>'+'</td></tr>').join('')+'</tbody></table>';
  h+='<div class="csub">Overige fiscale producten '+TAG.prod+'</div><table class="ctable"><thead><tr><th>Product</th><th class="r">Prijs</th><th class="r">Aantal</th><th class="r">Bedrag</th></tr></thead><tbody>'+
    C.fiscOv.map((f,i)=>'<tr><td>'+esc(f.t)+'</td><td class="r">'+inp('fiscOv.'+i+'.p',f.p,'num')+'</td><td class="r">'+inp('fiscOv.'+i+'.n',f.n,'num s')+'</td><td class="r" id="o-fov-'+i+'"></td></tr>').join('')+'</tbody></table>';
  h+='<div class="chint">Richtprijzen uit de tarievenkaart; de prijs wordt individueel per klant bepaald en is hier aan te passen.</div>';
  document.getElementById('calcFisc').innerHTML=h;

  // Salaris
  const SL=C.sal;
  h='<div class="cset"><div class="field"><label>Salarispakket</label>'+sel('sal.pakket',{cloud:STAFFEL.cloud.t,eigen:STAFFEL.eigen.t},SL.pakket)+'</div>'+
    '<div class="field"><label>Verloningsperiode</label>'+sel('sal.periodes',{12:'Maand (12)',13:'4-weken (13)'},SL.periodes,'n')+'</div>'+
    '<div class="field"><label>Loonjournaalpost p/periode</label>'+inp('sal.ljp',SL.ljp)+'</div></div>';
  h+='<div class="chint" style="margin-bottom:6px">Staffel '+STAFFEL[SL.pakket].t+': '+STAFFEL[SL.pakket].tiers.map((t,j,a)=>(j?a[j-1][0]+1:1)+(t[0]===Infinity?'+':'–'+t[0])+' € '+nl(t[1])).join(' · ')+(SL.pakket==='eigen'?' · beheerskosten € 165 p/mnd; licenties AFAS apart':' · periodekosten € 19,50')+' · aangifte LH € 28.</div>';
  h+='<div class="csub">Salarisverwerking stroken '+TAG.staf+'</div>';
  const sal=C.entities.map((e,i)=>[e,i]).filter(([e])=>e.sal);
  if(!sal.length)h+='<div class="cempty">Geen entiteit met salarisadministratie.</div>';
  sal.forEach(([e,i])=>{
    h+='<div class="cbox"><div class="cbox-h"><b>'+esc(e.naam||'Naamloze entiteit')+'</b>'+(e.salMode==='dga'?TAG.prod:TAG.staf)+'<span class="fee" id="o-salt-'+i+'"></span></div><div class="cgrid">'+
      '<label>Verwerking</label><div class="croles">'+sel('entities.'+i+'.salMode',{stroken:'Stroken (staffel)',dga:'Alleen DGA (jaarproduct € 410)'},e.salMode)+'</div>'+
      (e.salMode==='stroken'?'<label>Aantal stroken p/periode</label><div class="croles">'+inp('entities.'+i+'.salMw',e.salMw,'num')+tog('entities.'+i+'.salPens',e.salPens,'Periodieke aangiften pensioen/PAWW')+'</div>':'')+
      '</div><div class="cfoot"><div class="cline"><span id="o-sal-'+i+'" style="color:var(--muted);font-weight:400"></span><span></span></div></div>'+
      (e.salMode==='stroken'&&SL.pakket==='eigen'&&e.salMw>150?'<div class="cwarn">Meer dan 150 stroken: op aanvraag.</div>':'')+'</div>';
  });
  document.getElementById('calcSal').innerHTML=h;renderAudit();

  // Overig
  h='<table class="ctable"><thead><tr><th>Omschrijving</th><th>Discipline</th><th>Berekening</th><th>Frequentie</th><th class="r">Bedrag</th><th></th></tr></thead><tbody>';
  C.overig.forEach((o,i)=>{
    h+='<tr><td>'+inp('overig.'+i+'.oms',o.oms,'w','s')+'</td><td>'+sel('overig.'+i+'.disc',DISC,o.disc)+'</td><td><div class="croles">'+sel('overig.'+i+'.mode',{prod:'Vast bedrag',uren:'Uren × tarief'},o.mode)+
      (o.mode==='prod'?inp('overig.'+i+'.bedrag',o.bedrag,'num'):inp('overig.'+i+'.uren',o.uren,'num s')+' u × '+sel('overig.'+i+'.rol',ROLLEN,o.rol))+'</div></td><td>'+sel('overig.'+i+'.freq',{jaar:'Per jaar',een:'Eenmalig'},o.freq)+'</td><td class="r" id="o-ov-'+i+'"></td><td class="r"><button class="cdel" onclick="calcDel(\'overig\','+i+')">&times;</button></td></tr>';
  });
  if(!C.overig.length)h+='<tr><td colspan="6" class="cempty">Geen overige dienstverlening.</td></tr>';
  h+='</tbody></table><button class="cadd" onclick="calcAddOv(\'prod\')">+ Vast bedrag</button><button class="cadd" onclick="calcAddOv(\'uren\')">+ Inschatting uren</button>';
  h+='<div class="chint">Bijvoorbeeld periodiek overleg, advisering, tussentijdse cijfers, publicatiestukken of een kredietrapportage.</div>';
  document.getElementById('calcOverig').innerHTML=h;

  // Eenmalig
  h='<div class="cbox"><div class="cgrid">'+
    '<label>Onboardingsfee '+TAG.prod+'</label><div class="croles">'+inp('een.onbOverride',C.een.onbOverride==null?'':C.een.onbOverride,'num','n0',' id="onbIn"')+'<span id="o-onbHint"></span></div>'+
    '<label>Inrichting jaarrekening</label><div class="croles" id="o-inrJR"></div>'+
    '<label>Inrichting salarisadm.</label><div class="croles" id="o-inrSal"></div>'+(CALC.entities.some(e=>e.aud)?'<label>Initiële kosten controle</label><div class="croles" id="o-audInitE"></div>':'')+
    '</div><div id="onbWarn"></div></div>';
  h+='<div class="csub">Overige inrichting (tarievenkaart) '+TAG.prod+'</div><table class="ctable"><tbody>';
  C.een.extra.forEach((x,i)=>{h+='<tr><td>'+inp('een.extra.'+i+'.oms',x.oms,'w','s')+'</td><td class="r">'+inp('een.extra.'+i+'.bedrag',x.bedrag,'num')+'</td><td class="r"><button class="cdel" onclick="calcDel(\'een.extra\','+i+')">&times;</button></td></tr>';});
  if(!C.een.extra.length)h+='<tr><td class="cempty">Geen extra inrichting.</td></tr>';
  h+='</tbody></table><select class="cin" style="width:auto" onchange="calcAddEen(this)"><option value="">+ Product toevoegen…</option>'+EEN_PRODUCTEN.map((p,j)=>'<option value="'+j+'">'+esc(p[0])+' ('+eur0(p[1])+')</option>').join('')+'<option value="vrij">Vrij bedrag…</option></select>';
  h+='<div class="cset" style="margin-top:14px;grid-template-columns:140px 1fr"><div class="field"><label>Investeringskorting (%)</label>'+inp('een.korting',C.een.korting)+'</div><div class="field"><label>Motivatie korting</label>'+inp('een.motivatie',C.een.motivatie,'','s',' onchange="calcUpdate()"')+'</div></div>';
  h+='<div class="cfoot"><div class="cline"><span>Subtotaal eenmalig</span><span id="o-eenSub"></span></div><div class="cline"><span>Investeringskorting</span><span id="o-eenKort"></span></div><div class="cline"><span><b style="color:var(--navy)">Eenmalig in rekening</b></span><span id="o-eenNet"></span></div></div>';
  document.getElementById('calcEen').innerHTML=h;

  calcUpdate();
}

function calcUpdate(){
  const R=calcCompute(),C=CALC;
  window.CALC_R=R;
  const act=document.activeElement;
  for(const [id,txt] of Object.entries(R.out)){
    if(id.startsWith('v:')){const el=document.getElementById(id.slice(2));if(el&&el!==act)el.value=fmtIn(txt);}
    else{const el=document.getElementById(id);if(el)el.textContent=txt;}
  }
  const ow=document.getElementById('onbWarn');
  if(ow)ow.innerHTML=R.een.maatwerk?'<div class="cwarn">Meer dan 10 entiteiten en/of verwachte omzet &gt; € 25.000: volgens de tarievenkaart is de onboardingsfee maatwerk. Standaard is '+eur0(R.een.onbAuto)+' gehanteerd; pas het bedrag zo nodig aan.</div>':'';
  // Samenvatting
  const row=(l,v)=>'<div class="totrow"><span>'+l+'</span><span>'+eur(v)+'</span></div>';
  const grp=(t,rows)=>{rows=rows.filter(Boolean);return rows.length?'<div class="sumgrp"><div class="sg-t">'+t+'</div>'+rows.join('')+'</div>':'';};
  let h=grp('Accountants B.V.',[R.adm.length&&row('Administratie ('+R.adm.length+')',R.admTot),R.sam.length&&row('Samenstellen jaarrekening'+(R.sam.length>1?'en ('+R.sam.length+')':''),R.samTot)]);
  h+=grp('Belastingadviseurs B.V.',[R.vpb.length&&row('Aangifte VPB ('+R.vpb.length+')',R.vpbTot),R.ib.length&&row('Aangifte IB ('+R.ib.length+')',R.ibTot),R.fovTot&&row('Overige fiscale producten',R.fovTot)]);
  h+=grp('Salaris &amp; HR B.V.',[R.sal.some(s=>!s.dga)&&row('Salarisverwerking stroken',R.salStr),R.salDga&&row('DGA-verwerking',R.salDga)]);
  h+=grp('Audit &amp; Assurance B.V.',[R.aud.on&&row(audSoortLabel(CALC.audit)+' '+hx(CALC.audit.boekjaar),R.aud.base)]);
  if(!h)h='<div class="cempty">Nog geen diensten aangevinkt bij de entiteiten.</div>';
  if(R.ovJaar)h+='<div class="sumgrp"><div class="sg-t">Overige dienstverlening</div>'+R.ov.filter(x=>x.o.freq==='jaar').map(x=>row(esc(x.o.oms||'Overig'),x.a)).join('')+'</div>';
  h+='<div class="sumtot"><div class="st-r big"><span>Totaal per jaar</span><span>'+eur(R.jaar)+'</span></div><div class="st-r"><span>Per maand</span><span>'+eur(R.maand)+'</span></div><div class="st-r" style="border-top:1px solid rgba(255,255,255,.18);margin-top:6px;padding-top:7px"><span>Eenmalige opstartkosten</span><span>'+eur(R.een.netto)+'</span></div>'+(R.een.korting?'<div class="st-r" style="font-size:11.5px"><span>na '+nl(C.een.korting)+'% investeringskorting ('+eur(R.een.korting)+')</span><span></span></div>':'')+'</div>';
  h+='<div class="splitnote">Bedragen excl. btw · prijspeil 2026. Labels: '+TAG.prod+' '+TAG.staf+' '+TAG.uren+'</div>';
  document.getElementById('calcSum').innerHTML=h;
  calcSaveState();
  document.getElementById('calcUp').innerHTML='<ul class="uplist">'+calcUitgangspunten(R).map(u=>'<li>'+u+'</li>').join('')+'</ul>';
}

function calcUitgangspunten(R){
  const C=CALC,S=C.set,u=['Prijspeil 2026; productprijzen conform tarievenkaart 2026. Bedragen excl. btw.'];
  R.adm.forEach(a=>u.push('Administratie '+esc(a.e.naam)+': '+nl(a.nF,0)+' facturen per jaar, in- en verkoop samen ('+nl(S.minPF)+' min. per factuur), '+(a.e.afsl==='geen'?'geen periodieke afsluiting':a.e.afsl+'afsluiting')+', BTW-aangifte '+(a.e.btw==='geen'?'niet inbegrepen':'per '+a.e.btw)+'.'));
  if(R.adm.length)u.push('Op administratie '+S.opslagAdm+'% opslag voor indirecte kosten (o.a. software).');
  if(R.sam.length){
    u.push('Samenstellen: '+R.sam.map(s=>esc(s.e.naam)+' ('+ENT_TYPES[s.e.type].toLowerCase()+', aanlevering '+s.e.kwal+')').join('; ')+'.');
    u.push(S.samMethode==='norm'?'Samenstellen gecalculeerd tegen een norm van '+S.norm+'%.':'Op samenstellen '+S.opslagSam+'% opslag voor indirecte kosten (o.a. software).');
    if(R.sam.some(s=>s.e.kwal==='hoog'))u.push('Administratie is kwalitatief op orde en het balansdossier wordt kwalitatief goed aangeleverd.');
  }
  const F=C.fe;if(F.actief&&F.moeder!=null){const m=C.entities.find(e=>e.id===F.moeder),d=C.entities.filter(e=>F.leden.includes(e.id));
    u.push(('Fiscale eenheid VPB op niveau van '+esc(m?m.naam:'?')+(d.length?', met gevoegde dochter'+(d.length>1?'s ':' ')+d.map(e=>esc(e.naam)).join(', '):'')+'.').replace(/\.\.$/,'.'));}
  if(R.vpb.length||R.ib.length)u.push('Fiscale aangiften incl. controle aanslagen en uitstelregeling.');
  R.sal.filter(s=>!s.dga).forEach(s=>u.push('Salarisadministratie '+esc(s.e.naam)+': '+s.n+' stroken per periode, '+(C.sal.periodes===13?'4-wekenverloning':'maandverloning')+' via '+STAFFEL[C.sal.pakket].t+'.'));
  if(R.een.korting)u.push(nl(C.een.korting)+'% van de eenmalige opstartkosten ('+eur(R.een.korting)+') nemen wij voor onze rekening'+(C.een.motivatie?': '+esc(C.een.motivatie).toLowerCase():'')+'.');
  if(R.aud&&R.aud.on){const A=CALC.audit;u.push('Controleopdracht ('+audSoortLabel(A,1)+(R.aud.ents.length?', '+esc(R.aud.ents.join(', ')):'')+(A.object?', '+esc(A.object):'')+') boekjaar '+esc(A.boekjaar)+', '+(AUD_GAAP[A.gaap]||'')+(A.structuur==='groep'?', groepscontrole'+(+A.comp>0?' met '+nl(A.comp,0)+' componenten':''):'')+(A.intl?', internationale componenten'+(A.landen?' ('+esc(A.landen)+')':''):'')+(A.model==='waarde'?': vaste prijs op basis van scope en waarde (interne begroting circa '+nl(R.aud.uren,0)+' uur).':': circa '+nl(R.aud.uren,0)+' uur.')+(A.kk?' Inclusief '+nl(A.kk)+'% kantoorkosten.':'')+(A.eerste&&A.init?' Eerste controlejaar: '+nl(A.init)+'% initiële kosten.':''));}
  const x=(document.getElementById('calcUpExtra')||{}).value;
  if(x&&x.trim())x.trim().split('\n').forEach(l=>l.trim()&&u.push(esc(l.trim())));
  return u;
}

/* ---- acties ---- */
function calcAddEnt(){CALC.entities.push(newEnt('', CALC.entities.length?'holding':'werk'));renderCalc();}
function calcAddPers(){CALC.personen.push({id:nid(),naam:'',type:'dga',prijs:null});renderCalc();}
function calcAddOv(mode){CALC.overig.push({id:nid(),oms:'',disc:'acc',mode,bedrag:0,uren:mode==='uren'?4:0,rol:'rb',freq:'jaar'});renderCalc();}
function calcAddEen(s){const v=s.value;if(v==='')return;CALC.een.extra.push(v==='vrij'?{oms:'',bedrag:0}:{oms:EEN_PRODUCTEN[+v][0],bedrag:EEN_PRODUCTEN[+v][1]});renderCalc();}
function calcDel(list,i){getP(list).splice(i,1);renderCalc();}
function calcResetSam(i){CALC.entities[i].samUren=null;renderCalc();}
function calcSwitchProspect(naam){
  if(stLoad(naam)){toast('Opgeslagen calculatie '+CALC.nr+' geladen voor '+naam);return;}
  if(naam==='PHI Factory B.V.'){CALC=calcDemoPHI();}else if(naam==='Sanitronics International'){CALC=calcDemoSanitronics();}
  else{const nr=CALC.nr;CALC=calcDefaults();CALC.nr='CALC-2026-00'+(15+Math.floor(Math.random()*20));const e=newEnt(naam,'werk');CALC.entities=[e];}
  renderCalc();toast('Calculatie gestart voor '+naam);
}

function calcNaarOfferte(){
  const R=calcCompute(),naam=document.getElementById('calcProspect').value;
  if(!CALC.entities.length){toast('Voeg minimaal één entiteit toe');return;}
  const ensure=(buId,item)=>{const bu=BU.find(b=>b.id===buId);if(!bu.items.find(i=>i.id===item.id))bu.items.push(item);};
  ensure('fisc',{id:'fiscov',t:'Overige fiscale producten',s:'Dividendaangifte, pensioenberekening en/of UPO'});
  ensure('acc',{id:'calcov',t:'Overige dienstverlening',s:'Periodiek overleg en advisering volgens calculatie'});
  ensure('acc',{id:'opstart',t:'Eenmalige opstartkosten',s:'Onboarding, inrichting jaarrekening en salarisadministratie (eenmalig)'});
  const map={administratie:R.admTot,jaarrekening:R.samTot,vpb:R.vpbTot,ib:R.ibTot,fiscov:R.fovTot,salaris:R.salStr,dga:R.salDga,calcov:R.ovJaar,opstart:R.een.netto-(R.een.audInit||0)};
  if(R.aud&&R.aud.on){ensure('aud',{id:'audinit',t:'Initiële kosten eerste controlejaar',s:'Eenmalig: dossieropzet, overdracht en beginbalans'});map[CALC.audit.soort==='vrijwillig'?'vrijwillig':'wettelijk']=R.aud.base;map.audinit=R.aud.init;}
  BU.forEach(bu=>bu.items.forEach(it=>{
    if(it.id in map){it.price=Math.round(map[it.id]*100)/100;it.checked=map[it.id]>0;it.fromCalc=true;it.hourly=false;}
    else{it.checked=false;it.fromCalc=false;}
    bu.open=bu.items.some(i=>i.checked);
  }));
  Object.keys(selected).forEach(k=>delete selected[k]);
  renderServices();updateVierOgen();
  const ps=document.getElementById('offProspect');
  if(ps){if(![...ps.options].some(o=>o.text===naam))ps.add(new Option(naam),0);ps.value=naam;}
  const b=document.getElementById('offBedrijf');if(b)b.value=naam;
  const PC={'Bakkerij van Dijk B.V.':['Pieter van Dijk','p.vandijk@bakkerijvandijk.nl'],'Zuiderwind B.V.':['Els Zuiderwind','contact@zuiderwind.nl'],'TechNova Solutions':['','contact@technova.nl']}[naam]||['',''];
  ['offContact','offEmail'].forEach((id,j)=>{const el=document.getElementById(id);if(el)el.value=PC[j];});
  const d=document.getElementById('offBeschr');
  if(d)d.value='Gebaseerd op calculatie '+CALC.nr+' — totaal '+eur(R.jaar)+' per jaar ('+eur(R.maand)+' per maand) en '+eur(R.een.netto)+' eenmalig.\n\nUitgangspunten:\n'+calcUitgangspunten(R).map(u=>'- '+u.replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&quot;/g,'"')).join('\n');
  ocBuild();go('offerte-concept');
  toast('Concept-offerte opgebouwd uit calculatie '+CALC.nr);
}

/* ===== Huisstijl-assets uit VV013-template ===== */
/* ===== Bedrijfspresentatie (menukaart) → Calculatie ===== */
presProspects['PHI Factory B.V.']={aanhef:'Beste Y.R. Watson',email:'',vestiging:'Dordrecht'};
(function(){const s=document.getElementById('presProspect');if(s&&![...s.options].some(o=>o.text==='PHI Factory B.V.'))s.add(new Option('PHI Factory B.V.'),0);})();
function presNaarCalc(){
  const naam=document.getElementById('presProspect').value;
  if(kaartSel.size===0){toast('Selecteer minimaal één onderdeel van de menukaart');return;}
  const cs=document.getElementById('calcProspect');
  if(![...cs.options].some(o=>o.text===naam))cs.add(new Option(naam));
  cs.value=naam;
  if(naam==='PHI Factory B.V.'){CALC=calcDemoPHI();}else if(naam==='Sanitronics International'){CALC=calcDemoSanitronics();}
  else if(!CALC.entities.length||CALC.entities[0].naam!==naam){CALC=calcDefaults();CALC.nr='CALC-2026-00'+(15+Math.floor(Math.random()*20));CALC.entities=[newEnt(naam,'werk')];}
  const acc=kaartSel.has('k-acc'),fisc=kaartSel.has('k-fisc'),sal=kaartSel.has('k-sal');
  CALC.entities.forEach(e=>{if(!/^(PHI Factory B\.V\.|Sanitronics International)$/.test(naam)){e.adm=acc;e.sam=acc;e.aud=kaartSel.has('a-aud');}e.vpb=fisc;if(!/^(PHI Factory B\.V\.|Sanitronics International)$/.test(naam))e.sal=sal;else if(!sal)e.sal=false;});
  if(fisc&&!CALC.personen.length&&naam!=='Sanitronics International')CALC.personen.push({id:nid(),naam:'',type:'dga',prijs:null});
  if(!fisc)CALC.personen=[];
  CALC.menukaart=[...kaartSel];
  renderCalc();go('calculatie');
  toast('Calculatie voorgevuld vanuit de menukaart ('+kaartSel.size+' onderdelen)');
}

/* ===== Concept-offerte ===== */
let OFF={klant:null,f:{},inc:{},rev:{},notes:{},wide:{},extraMods:[]};
const PIJLERS=['Cijfers & Inzicht','Strategie & Groei','Mens & Organisatie','Technologie & Transformatie'];
const PIJLER_SUB=['Accountancy, Fiscaal, Salaris, Juridisch, Audit en Assurance','Bedrijfsstrategie, Familieopvolging, Bedrijfsoverdracht, Internationalisering','Leiderschapstraining, Teamontwikkeling, Leren & Ontwikkelen, HR-advies, Assessments','AI en Data, BI-adoptie, Dashboarding, Security, IT groeipijn, Implementaties'];
const PIJLER_MENU={'a-aud':'Cijfers & Inzicht','a-cons':'Strategie & Groei','a-gro':'Technologie & Transformatie','a-arp':'Strategie & Groei'};
const DISC_PIJLER={acc:'Cijfers & Inzicht',fisc:'Cijfers & Inzicht',shr:'Cijfers & Inzicht',aud:'Cijfers & Inzicht',gro:'Technologie & Transformatie'};
function hx(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
function F(k){return OFF.f[k]==null?'':OFF.f[k];}
function T(k,ph){const v=F(k).trim();return v?hx(v).replace(/\n/g,'<br>'):'<span class="ph">'+hx(ph)+'</span>';}
function BL(k,ph,cls){const ls=F(k).split('\n').map(l=>l.replace(/^[-•*]\s*/,'').trim()).filter(Boolean);
  return '<ul class="'+(cls||'ar')+'">'+(ls.length?ls.map(l=>'<li>'+hx(l)+'</li>').join(''):'<li><span class="ph">'+hx(ph)+'</span></li>')+'</ul>';}
function def(k,v){if(OFF.f[k]==null)OFF.f[k]=v;}
function amt(n){return '€ '+(+n).toLocaleString('nl-NL',{minimumFractionDigits:(Math.round(n*100)%100)?2:0,maximumFractionDigits:2});}
function klantNaam(){return F('klant')||'[klant]';}
const LOGO_V='<svg viewBox="0 0 20 18"><path d="M1 1h18L10 17z" fill="#1E8A93"/><path d="M1 1h9v16z" fill="#EF174D"/><path d="M10 1h9l-9 16z" fill="#2BB3A3" opacity=".85"/></svg>';
function logo(white){return '<span class="vvlogo"'+(white?' style="color:#fff"':'')+'>VISSER '+LOGO_V+' VISSER</span>';}
function pIcon(i){const o='<path d="M5 5h50L30 50z" fill="none" stroke="rgba(255,255,255,.8)" stroke-width="1.4" stroke-linejoin="round"/>';
  const v=['<line x1="9" y1="7" x2="51" y2="7" stroke="#EF174D" stroke-width="9" stroke-linecap="round"/>','<line x1="49" y1="9" x2="33" y2="44" stroke="#2BB3A3" stroke-width="9" stroke-linecap="round"/>','<line x1="11" y1="9" x2="27" y2="44" stroke="#28899F" stroke-width="9" stroke-linecap="round"/>','<line x1="9" y1="7" x2="22" y2="7" stroke="#C2185B" stroke-width="9" stroke-linecap="round"/><line x1="38" y1="7" x2="51" y2="7" stroke="#2BB3A3" stroke-width="9" stroke-linecap="round"/><line x1="30" y1="34" x2="30" y2="46" stroke="#28899F" stroke-width="7" stroke-linecap="round"/>'];
  return '<svg viewBox="0 0 60 55">'+v[i]+o+'</svg>';}
const CARD_IC=['<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.4A8 8 0 1 1 21 12z"/><circle cx="9" cy="12" r=".6"/><circle cx="13" cy="12" r=".6"/></svg>',
 '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="5" r="2"/><circle cx="5" cy="19" r="2"/><circle cx="19" cy="19" r="2"/><path d="M12 7v5M12 12l-6 5M12 12l6 5"/></svg>',
 '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="8" r="3"/><path d="M6 20a6 6 0 0 1 12 0"/><circle cx="4.5" cy="10" r="2"/><circle cx="19.5" cy="10" r="2"/></svg>',
 '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 2 9 2 12 0v-5"/></svg>'];

function ocModules(R){
  const C=CALC,mods=[],names=a=>a.map(x=>x.e.naam).filter(Boolean).join(', ');
  if(R.adm.length){const n=R.adm.reduce((a,b)=>a+b.nF,0),af=[...new Set(R.adm.map(a=>a.e.afsl).filter(x=>x!=='geen'))];
    mods.push({key:'adm',t:'Administratie',p:PIJLERS[0],wat:'Wij verzorgen de administratie van '+names(R.adm)+': verwerking van circa '+n.toLocaleString('nl-NL')+' facturen per jaar'+(af.length?', de '+af.join('- en ')+'afsluiting':'')+' en de BTW-aangiften. Zo heb je altijd actuele cijfers als basis om op te sturen.'});}
  if(R.sam.length)mods.push({key:'sam',t:'Samenstellen jaarrekening'+(R.sam.length>1?'en':''),p:PIJLERS[0],wat:'Wij stellen de jaarrekening'+(R.sam.length>1?'en':'')+' samen van '+names(R.sam)+', inclusief de deponeringsstukken. We zorgen dat de cijfers kloppen en vertalen ze naar inzichten die ertoe doen.'});
  if(R.vpb.length||R.ib.length){const fe=C.fe&&C.fe.actief&&C.fe.moeder!=null?C.entities.find(e=>e.id===C.fe.moeder):null;
    mods.push({key:'fisc',t:'Fiscale aangiften',p:PIJLERS[0],wat:'Wij verzorgen '+[R.vpb.length?'de aangifte'+(R.vpb.length>1?'n':'')+' vennootschapsbelasting'+(fe?' voor de fiscale eenheid met '+fe.naam+' aan het hoofd':''):'',R.ib.length?'de aangifte'+(R.ib.length>1?'n':'')+' inkomstenbelasting'+(R.ib.some(i=>i.p.naam)?' voor '+R.ib.map(i=>i.p.naam).filter(Boolean).join(' en '):''):''].filter(Boolean).join(' en ')+', inclusief controle van de aanslagen en de uitstelregeling.'});}
  if(R.sal.length){const st=R.sal.filter(s=>!s.dga),n=st.reduce((a,b)=>a+b.n,0);
    mods.push({key:'sal',t:'Salarisadministratie',p:PIJLERS[0],wat:(n?'Salarisverwerking voor '+n+' medewerkers per periode':'Verloning van de DGA')+(st.length&&R.salDga?' en de DGA-verloning in '+R.sal.filter(s=>s.dga).map(s=>s.e.naam).join(' en '):'')+', inclusief de aangiften loonheffingen en de journaalposten voor de administratie.'});}
  if(R.aud&&R.aud.on){const A=C.audit;mods.push({key:'aud',t:audSoortLabel(A)+' '+A.boekjaar,p:PIJLERS[0],wat:'Audit & Assurance voert de '+audSoortLabel(A,1)+' uit'+(R.aud.ents.length?' voor '+R.aud.ents.join(', '):'')+(A.object?' ('+A.object+')':'')+(A.gaap==='ifrs'?', opgesteld onder IFRS':'')+(A.structuur==='groep'?', als groepscontrole'+(A.intl?' met internationale componenten':''):'')+': van planning en risicoanalyse, via interim- en jaareindecontrole, tot accountantsverslag en eindbespreking.'});}
  C.overig.filter(o=>o.freq==='jaar'&&o.oms).forEach(o=>mods.push({key:'ov'+o.id,t:o.oms.replace(/\s*\(optioneel\)/i,''),p:DISC_PIJLER[o.disc]||PIJLERS[0],wat:''}));
  (C.menukaart||[]).filter(id=>id.startsWith('a-')&&!(id==='a-aud'&&R.aud&&R.aud.on)).forEach(id=>{const k=kaart.aanvullend.find(x=>x.id===id);if(k)mods.push({key:'mk'+id,t:k.t,p:PIJLER_MENU[id],wat:k.s,extra:'menukaart'});});
  OFF.extraMods.forEach(m=>mods.push({key:m.key,t:F('m_'+m.key+'_titel')||m.t,p:F('m_'+m.key+'_pijler')||m.p,wat:m.wat,custom:true}));
  return mods;
}

function ocBuild(){
  const naam=document.getElementById('calcProspect').value;
  if(OFF.klant!==naam){OFF={klant:naam,f:{},inc:{},rev:{},notes:{},wide:{},extraMods:[],custom:[],order:null};if(naam==='Sanitronics International')ocSeedSanitronics();
    if(naam==='PHI Factory B.V.'){
      OFF.f.plaats='Rotterdam';
      OFF.f.k_samenv=CALC.gesprek||'Jullie willen overstappen van het huidige administratiekantoor\nBehoefte aan een accountant die scherp is op internal control\nVraag rond de beoordelingssystematiek voor medewerkers';
      OFF.f.t1_naam='Henri van de Ree';OFF.f.t1_functie='Registeraccountant, vestigingsleider Dordrecht';
      OFF.f.t2_functie='HR-consultant';OFF.f.t3_functie='Specialist salarisadministratie';
      OFF.extraMods.push({key:'hr1',t:'HR-advies: beoordelingssystematiek',p:'Mens & Organisatie',wat:'Samen met onze HR-consultant richten we een beoordelingssystematiek in die past bij jullie organisatie en groeifase.'});
      OFF.f.m_hr1_titel='HR-advies: beoordelingssystematiek';OFF.f.m_hr1_pijler='Mens & Organisatie';
    }
  }
  const yr=new Date().getFullYear()+1;
  def('klant',naam);def('plaats','');def('datum',new Date().toLocaleDateString('nl-NL',{day:'2-digit',month:'long',year:'numeric'}));
  def('d1_sub','Wat je ons vertelde, wat wij daarin zien en hoe wij ernaar kijken.');
  def('d2_sub','De modules, de mensen, het proces en wat het oplevert.');
  def('d3_sub','Wat het platform daarna biedt, de investering en de eerste stap.');
  def('k_kern','');def('k_samenv',CALC.gesprek||'');def('k_toel','');
  def('k12_titel','Wat wij zien: ruimte om vooruit te sturen');def('k12_tekst','');
  def('k13_intro','Ondernemen staat nooit stil. Daarom kijken we breder dan de cijfers alleen: vanuit vier pijlers die met elkaar samenhangen en meebewegen met jouw onderneming.');
  def('k14_titel','Van waar je nu staat naar waar je naartoe wilt');def('k14_nu','');def('k14_straks','');
  def('a21_tekst','Je kiest niet voor losse diensten, maar voor een samenhangend geheel. De modules hiernaast vormen samen de basis; uitbreiden kan op elk moment, wanneer jouw onderneming daarom vraagt.');
  ['t1','t2','t3'].forEach(t=>{def(t+'_naam','');def(t+'_functie','');def(t+'_rol','');});
  def('a24_titel','Waarom het platform voor je werkt');def('a24_tekst','');def('a24_punten','Eén vast aanspreekpunt dat jouw onderneming kent\nCijfers die je helpen sturen in plaats van achteraf verantwoorden\nSpecialisten die je direct kunnen inschakelen als het nodig is');
  def('p31_intro','Kiezen voor Visser & Visser is meer dan kiezen voor een accountant. Je krijgt toegang tot een platform dat met je meegroeit.');
  def('p32_intro','Hieronder vind je onze investering voor de dienstverlening zoals besproken. Alle bedragen zijn exclusief btw.');def('software','Boekhoudsoftware: in overleg');
  def('q1_t','Onboarding & inrichting');def('q1_l','Cliëntonderzoek en vastleggen gegevens\nInrichting administratie en salarisverwerking');
  def('q2_t','Eerste afsluiting');def('q2_l','Eerste periodeafsluiting en BTW-aangifte\nEvaluatie van de werkwijze');
  def('q3_t','Tussentijds overleg');def('q3_l','Bespreking tussentijdse cijfers\nVooruitblik fiscale positie');
  def('q4_t','Jaarafsluiting & vooruitblik');def('q4_l','Voorbereiding jaarafsluiting\nPlannen voor '+(yr+1));
  def('tl_jaar',String(yr));
  def('v1_t','Akkoord en opdrachtbevestiging');def('v1_l','Na jouw akkoord sturen we de opdrachtbevestiging en starten we het cliëntonderzoek (Wwft, UBO).');
  def('v2_t','Kennismaking met je platform-team');def('v2_l','We plannen een startsessie om de werkwijze, de aanlevering en de planning samen af te stemmen.');
  def('vw_extra','');def('video_url','');def('video_titel','Even persoonlijk');def('video_tekst','In deze korte video licht ik ons voorstel toe en vertel ik waarom wij denken dat dit goed bij jullie past.');if(OFF.inc.video===undefined)OFF.inc.video=!!F('video_url');def('cover_img','');def('cover_sub','');def('cover_tagline','');def('k11_stijl','citaat');def('k12_stijl','standaard');def('k12_lead','');def('k13_tag','Platform voor ondernemers');def('k13_titel','Helpt je sturen op cijfers,\nstrategie en groei');def('cijfer_groei','14,1%');def('cijfer_groei_l','Omzetgroei in 2025');def('cijfer_top','20');def('cijfer_vest','16');def('cijfer_mw','566');def('cijfer_bw','6 keer');OFF.custom=OFF.custom||[];['b_keuzes','b_groei','b_data','b_fase','b_kracht','b_cijfers'].forEach(id=>{if(OFF.inc[id]===undefined)OFF.inc[id]=false;});
  ocModules(calcCompute()).forEach(m=>{def('m_'+m.key+'_wat',m.wat);def('m_'+m.key+'_waarom','');});
  renderOC();
}

function cq(px){return (px/19.2).toFixed(3)+'cqw';}
function logo(){return '<span class="lg">'+VVA.logo+'</span>';}
function img(k){const v=OFF.f[k];return v&&/^data:image\//.test(v)?v:'';}
function videoEmbed(u){u=(u||'').trim();if(!u)return '';let m;
  if((m=u.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([\w-]{6,})/)))return '<iframe src="https://www.youtube-nocookie.com/embed/'+m[1]+'?rel=0" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>';
  if((m=u.match(/vimeo\.com\/(?:video\/)?(\d+)/)))return '<iframe src="https://player.vimeo.com/video/'+m[1]+'" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe>';
  if(/^(blob:|data:video|https?:\/\/.*\.(mp4|webm|mov)(\?|$))/i.test(u))return '<video src="'+hx(u)+'" controls playsinline></video>';
  return '<span>Videolink niet herkend — gebruik YouTube, Vimeo of een .mp4-link</span>';}
const PERSONS={1:{src:'p4',l:838,t:170,w:1006,m:false},2:{src:'p11',l:1007.5,t:74,w:661.5,m:true},3:{src:'p17',l:819.5,t:106,w:571,m:true}};

function ocSlides(){
  const R=calcCompute(),C=CALC,mods=ocModules(R),K=klantNaam(),S=[];
  const sl=o=>S.push(o);
  const IN=h=>'<div class="sl-in">'+h+'</div>';
  sl({id:'cover',deel:0,n:'',t:'Voorpagina',cls:'dark cov',foot:'cover',
    html:()=>{const im=img('cover_img');
      return '<svg class="cov-art" viewBox="0 0 1920 1080" preserveAspectRatio="none"><defs><clipPath id="blobc"><path d="'+VVA.blob+'"/></clipPath><clipPath id="curvc"><rect x="1192" y="0" width="728" height="385"/></clipPath></defs>'+
        (im?'<image href="'+im+'" x="871" y="16" width="1440" height="960" preserveAspectRatio="xMidYMid slice" clip-path="url(#blobc)"/>':'<path d="'+VVA.blob+'" fill="rgba(255,255,255,.09)" stroke="rgba(255,255,255,.28)" stroke-width="2"/><text x="1440" y="430" fill="rgba(255,255,255,.6)" font-size="26" text-anchor="middle" font-family="IBM Plex Sans">Upload een foto van de klant of vestiging</text>')+
        '<g clip-path="url(#curvc)"><path fill="#EF174D" d="'+VVA.curve+'"/></g></svg>'+
        '<div class="cov-t"><div class="sl-tag">Voorstel</div><div class="h1">Dienstverlening<br>'+hx(K)+(F('plaats')?',<br>'+hx(F('plaats')):'')+'</div><div class="cov-d" style="display:none"></div>'+(F('cover_sub')?'<div class="cov-s">'+TL('cover_sub')+'</div>':'')+(F('cover_sub')?'':'<div class="cov-d">'+hx(F('datum'))+'</div>')+'</div>'+(F('cover_tagline')?'<div class="cov-tl">'+TL('cover_tagline')+'</div>':'');},
    fields:[['klant','Klantnaam'],['plaats','Plaats'],['datum','Datum'],['cover_sub','Ondertitel (bijv. dienstverlening)','area'],['cover_tagline','Slogan onderaan','area'],['cover_img','Omslagfoto (wordt in de vorm uit de huisstijl geplaatst)','img']]});
  sl({id:'video',deel:0,n:'',t:'Persoonlijke toelichting (video)',cls:'dark',web:true,
    auto:'Alleen zichtbaar in de online klantomgeving, niet in de PDF.',
    html:()=>IN('<div class="c1"><div class="sl-tag">Persoonlijk</div><h2>'+T('video_titel','Kop')+'</h2><p>'+T('video_tekst','Korte introductie bij de video')+'</p></div><div class="vid">'+(videoEmbed(F('video_url'))||'<span>Plak een YouTube-, Vimeo- of .mp4-link<br>of upload een videobestand</span>')+'</div>'),
    fields:[['video_url','Videolink (YouTube, Vimeo of .mp4)','text','Bijv. een opgenomen toelichting van 2 minuten door de relatiebeheerder.'],['video_file','Of upload een videobestand','video'],['video_titel','Kop'],['video_tekst','Introductie','area']]});
  sl({id:'inhoud',deel:0,n:'',t:'Inhoud',cls:'dark',auto:'De inhoudsopgave wordt automatisch opgebouwd uit de koppen van de opgenomen pagina\'s.',
    html:()=>{const cols=[[1,'Visie',-.16],[2,'Aanpak en<br>aanbod',29.27],[3,'Voorstel en<br>opvolging',60.36]];
      return IN('<div class="sl-tag">Inhoud</div><div class="toc3">'+cols.map(([d,t,l])=>'<div style="left:'+l+'cqw"><div class="d">Deel '+d+'</div><div class="t ser">'+t+'</div><ul class="ar">'+S.filter(s=>s.deel===d&&!s.div&&!s.notoc&&OFF.inc[s.id]!==false).map(s=>'<li>'+hx(s.toc||s.t)+'</li>').join('')+'</ul></div>').join('')+
        '<div class="bl" style="left:60.36cqw"><div class="s">Voorwaarden / Bijlagen</div><div class="b ser">Uitgangspunten</div></div></div>');}});
  const div=(d,titel,key)=>sl({id:'d'+d,deel:d,div:true,n:'Deel '+d,t:'Deel '+d+' · '+titel.replace('<br>',' '),cls:'dark',
    html:()=>{const P=PERSONS[d],foto=F('d'+d+'_foto')!=='0',tt=F('d'+d+'_titel');return (foto?'<img class="person'+(P.m?' m':'')+'" src="'+VVA[P.src]+'" style="left:'+cq(P.l)+';top:'+cq(P.t)+';width:'+cq(P.w)+'">':'')+IN('<div class="dv-t'+(foto?'':' wide')+'"><div class="sl-tag">Deel '+d+'</div><div class="h1">'+(tt?TL('d'+d+'_titel'):(foto?titel:titel.replace('<br>',' ')))+'</div>'+(F(key)?'<p class="sub"'+(foto?'':' style="max-width:52cqw;font-size:1.3cqw;line-height:2.08cqw;font-weight:500"')+'>'+T(key,'')+'</p>':'')+'</div>');},
    fields:[['d'+d+'_titel','Titel (leeg = standaard)','area'],[key,'Introductie','area'],['d'+d+'_foto','Foto tonen','check']]});
  // Deel 1
  div(1,'Visie','d1_sub');
  sl({id:'k11',deel:1,n:'1.1',t:'Klantgesprek',toc:'Wat we van je hoorden',cls:'light',req:['k_kern','k_samenv'],
    html:()=>IN('<div class="sl-tag">Klantgesprek</div><div style="position:relative"><div class="c1 quote ser">“'+T('k_kern','De kerngedachte van de klant in één zin')+'”</div><div class="c2"><h3>Wat we van je hoorden</h3>'+BL('k_samenv','Samenvatting van het klantgesprek in korte punten')+(F('k_toel')?'<p style="margin-top:1.98cqw">'+T('k_toel','')+'</p>':'')+'</div></div>'),
    fields:[['k_kern','Kerngedachte (1 zin, in woorden van de klant)','area','Wat de klant echt bezighoudt. Dit is het bewijs dat we goed hebben geluisterd.'],['k_samenv','Samenvatting klantgesprek','area','Eén punt per regel'],['k_toel','Aanvullende toelichting (optioneel)','area']]});
  sl({id:'k12',deel:1,n:'1.2',t:'Hoe wij ernaar kijken',toc:'Hoe wij ernaar kijken',cls:'light',req:['k12_tekst'],
    html:()=>IN('<div class="sl-tag">Onze blik</div><div style="position:relative"><div class="c1"><h2>'+T('k12_titel','Kop')+'</h2></div><div class="c2"><h3>Wat er tussen de regels door speelt</h3><p>'+T('k12_tekst','Reflectie op de onbewuste behoefte: wat de klant indirect zei, en wat wij daarin zien.')+'</p></div></div>'),
    fields:[['k12_titel','Kop'],['k12_tekst','Reflectie / analyse','area','Vanuit iets wat de klant indirect heeft gezegd: de onbewuste behoefte.']]});
  sl({id:'k13',deel:1,n:'1.3',t:'Platform voor ondernemers',toc:'Het platform voor ondernemers',cls:'dark',auto:'Vaste pagina uit het merkverhaal (conform template).',
    html:()=>IN('<div class="sl-tag">Platform voor ondernemers</div><h2>Helpt je sturen op cijfers,<br>strategie en groei</h2><div class="pil4" style="left:-.97cqw;width:89.4cqw;right:auto">'+PIJLERS.map((p,i)=>'<div>'+VVA.icons[i]+'<div class="pt ser">'+p.replace(' & ',' &amp;<br>')+'</div><p>'+PIJLER_SUB[i]+'</p></div>').join('')+'</div>')});
  sl({id:'k14',deel:1,n:'1.4',t:'Vertrekpunt',toc:'Ons vertrekpunt',cls:'light',req:['k14_nu','k14_straks'],
    html:()=>IN('<div class="sl-tag">Vertrekpunt</div><h2 style="max-width:55cqw">'+T('k14_titel','Kop')+'</h2><div class="cols2e" style="margin-top:2.6cqw;gap:3.2cqw"><div class="phase" style="padding:2.4cqw;border-radius:1.4cqw"><div class="k" style="font-size:1cqw">Waar je nu staat</div><p>'+T('k14_nu','Huidige fase van de onderneming')+'</p></div><div class="phase" style="padding:2.4cqw;border-radius:1.4cqw"><div class="k" style="font-size:1cqw">Waar je naartoe wilt</div><p>'+T('k14_straks','Toekomstige fase en ambitie')+'</p></div></div>'),
    fields:[['k14_titel','Kop'],['k14_nu','Huidige fase','area'],['k14_straks','Toekomstige fase','area']]});
  // Deel 2
  div(2,'Aanpak en<br>aanbod','d2_sub');
  sl({id:'a21',deel:2,n:'2.1',t:'Aanpak in beeld',toc:'Onze aanpak in beeld',cls:'dark',auto:'De modules per pijler volgen uit de calculatie en de menukaart.',
    html:()=>IN('<div class="sl-tag">Onze aanpak</div><div style="position:relative"><div style="position:absolute;left:0;width:25cqw"><h2>Onze aanpak<br>in beeld</h2><p>'+T('a21_tekst','')+'</p></div><div class="pgrid">'+PIJLERS.map(p=>'<div class="pcol"><h5>'+p+'</h5>'+mods.filter(m=>m.p===p).map(m=>'<span class="chipm on'+(m.extra||m.custom?' cr':'')+'">'+hx(m.t)+'</span>').join('')+'<span class="chipm">Mogelijk op termijn</span></div>').join('')+'</div></div>'),
    fields:[['a21_tekst','Toelichting op de samenhang','area']]});
  mods.forEach((m,i)=>{const k='m_'+m.key;
    sl({id:'mod-'+m.key,deel:2,n:'2.2.'+(i+1),t:'Module: '+m.t,toc:m.t,cls:'light',req:[k+'_waarom'],mod:m,
      auto:m.custom?null:'Module uit '+(m.extra?'de menukaart':'de calculatie')+'; de prijs staat op de pagina Investering.',
      html:()=>IN('<div class="sl-tag">Dienstmodule</div><div style="position:relative"><div class="c1"><span class="plabel">'+hx(m.p)+'</span><h2>'+hx(m.t)+'</h2><p>'+T(k+'_wat','Wat we doen')+'</p></div><div class="c2"><h3>Waarom dit voor '+hx(K)+'</h3><p>'+T(k+'_waarom','Waarom deze module onderdeel is van het platform voor deze klant. Lukt het niet om dit te vullen, klopt het aanbod dan wel?')+'</p></div></div>'),
      fields:(m.custom?[[k+'_titel','Titel module'],[k+'_pijler','Pijler','pijler']]:[]).concat([[k+'_wat','Wat we doen','area'],[k+'_waarom','Waarom dit voor jou','area','Verwijs naar het klantgesprek.']])});});
  sl({id:'a23',deel:2,n:'2.3',t:'Platform-team',toc:'Jouw platform-team',cls:'light',req:['t1_naam'],
    html:()=>IN('<div class="sl-tag">Visser &amp; Visser</div><h2>Jouw platform-team<br>met onze specialisten</h2><div class="team3">'+['t1','t2','t3'].filter((t,j)=>j===0||F(t+'_naam')||F(t+'_functie')).map(t=>{const n=F(t+'_naam'),ini=n?n.split(' ').filter(w=>/^[A-Z]/.test(w)).map(w=>w[0]).slice(0,2).join(''):'?',ph=img(t+'_foto');
      return '<div><div class="ph1"><div class="av">'+(ph?'<img src="'+ph+'">':hx(ini))+'</div><div><b>'+T(t+'_naam','Naam')+'</b><div class="fn">'+T(t+'_functie','Functie')+'</div></div></div><h3>De rol van '+(n?hx(n.split(' ')[0]):'…')+'</h3><p>'+T(t+'_rol','Wat deze persoon voor de klant doet en hoe jullie samenwerken.')+'</p></div>';}).join('')+'</div>'),
    fields:[].concat(...['t1','t2','t3'].map((t,j)=>[[t+'_naam','Persoon '+(j+1)+' — naam'],[t+'_functie','Functie'],[t+'_rol','Rol','area'],[t+'_foto','Foto (optioneel)','img']]))});
  sl({id:'a24',deel:2,n:'2.4',t:'Meerwaarde',toc:'Waarom het platform voor je werkt',cls:'light',
    html:()=>IN('<div class="sl-tag">Meerwaarde</div><div style="position:relative"><div class="c1"><h2>'+T('a24_titel','Kop')+'</h2><p>'+T('a24_tekst','Wat dit oplevert en waarom het aansluit op de vraag van de klant.')+'</p></div><div class="c2"><h3>Wat het je oplevert</h3>'+BL('a24_punten','Opbrengst')+'</div></div>'),
    fields:[['a24_titel','Kop'],['a24_tekst','Toelichting','area'],['a24_punten','Opbrengsten (één per regel)','area']]});
  // Deel 3
  div(3,'Voorstel en<br>opvolging','d3_sub');
  sl({id:'p31',deel:3,n:'3.1',t:'Wat het platform biedt',toc:'Wat het platform voor je biedt',cls:'light',
    html:()=>IN('<div class="sl-tag">Platform</div><h2>Wat het platform voor<br>'+hx(K)+' biedt</h2><p style="max-width:52cqw">'+T('p31_intro','')+'</p><div class="cards4" style="margin-top:2.4cqw;padding:3cqw;border-radius:1.6cqw;gap:2.6cqw">'+[['Altijd een vast aanspreekpunt','Iemand die jouw onderneming kent en de juiste expertise verbindt aan jouw vraagstukken.'],['Breed netwerk van specialisten','Van accountancy tot strategie, HR en digitalisering, alles binnen één platform.'],['Community van ondernemers','Leer van ondernemers die tegen dezelfde uitdagingen aanlopen als jij.'],['Academy voor ontwikkeling','Praktische kennis, events en inspiratie om als ondernemer en organisatie te groeien.']].map((c,i)=>'<div>'+CARD_IC[i]+'<h4 style="font-size:1.25cqw;line-height:2.08cqw">'+c[0]+'</h4><p>'+c[1]+'</p></div>').join('')+'</div>'),
    fields:[['p31_intro','Introductie','area']]});
  sl({id:'p32',deel:3,n:'3.2',t:'Investering',toc:'Ons voorstel en de investering',cls:'light',auto:'Alle bedragen komen live uit de calculatie ('+C.nr+'). Wijzigen doe je in stap 3.',
    html:()=>{const E=R.een,g=(t,tot,lines)=>tot?'<div class="grp"><div class="gh"><span>'+t+'</span><span>'+amt(tot)+'</span></div>'+(lines.length>1?lines.map(l=>'<div class="gl"><span>- '+hx(l[0])+'</span><span>'+amt(l[1])+'</span></div>').join(''):'')+'</div>':'';
      const feR=e=>{const r=feRol(e);return r==='moeder'?' (moeder FE)':r==='dochter'?' (in FE)':'';};
      const right=g('Administratie dienstverlening',R.admTot,R.adm.map(a=>[a.e.naam,a.tot]))+g('Samenstelling jaarrekening'+(R.sam.length>1?'en':''),R.samTot,R.sam.map(s=>[s.e.naam,s.f]))+g('Aangifte VPB',R.vpbTot,R.vpb.map(v=>[v.e.naam+feR(v.e),v.p]))+g('Aangifte IB',R.ibTot,R.ib.map(i=>[i.p.naam||'Persoon',i.pr]))+g('Overige fiscale producten',R.fovTot,C.fiscOv.filter(f=>f.n).map(f=>[f.n+'× '+f.t,f.p*f.n]))+g('Salaris &amp; HR',R.salTot,R.sal.map(s=>[s.e.naam+(s.dga?' (DGA)':' ('+s.n+' stroken)'),s.jaar]))+g('Overige dienstverlening',R.ovJaar,R.ov.filter(x=>x.o.freq==='jaar').map(x=>[x.o.oms,x.a]))+(R.aud&&R.aud.on?g('Audit &amp; Assurance',R.aud.base,[['Controle '+hx(C.audit.boekjaar),R.aud.base]]):'');
      const een=[['Onboarding cliënt (Wwft, UBO, cliëntonderzoek)',E.onb]].concat(E.inrJR?[['Inrichting jaarrekening ('+E.nJR+'×)',E.inrJR]]:[]).concat(E.inrSal?[['Inrichting salarisadministratie',E.inrSal]]:[]).concat(C.een.extra.map(x=>[x.oms,+x.bedrag])).concat(R.ov.filter(x=>x.o.freq==='een').map(x=>[x.o.oms,x.a])).concat(E.audInit?[['Initiële kosten eerste controlejaar',E.audInit]]:[]);
      return IN('<div class="ofl"><div class="sl-tag">Offerte</div><h2>Ons voorstel</h2><p class="lead">'+T('p32_intro','')+' (Prijspeil 2026)</p><div class="ofm"><div><div class="mh">Uurtarieven</div>'+Object.keys(ROLLEN).map(k=>'<div class="mr"><span>- '+ROLLEN[k]+'</span><span>'+amt(C.rates[k])+'</span></div>').join('')+'</div><div><div class="mh">Eenmalige opstartkosten</div>'+een.map(l=>'<div class="mr"><span>- '+hx(l[0])+'</span><span>'+amt(l[1])+'</span></div>').join('')+(E.korting?'<div class="mr"><span>- Investeringskorting '+nl(C.een.korting)+'%</span><span>– '+amt(E.korting)+'</span></div>':'')+'<div class="mr" style="font-weight:700"><span>Totaal eenmalig</span><span>'+amt(E.netto)+'</span></div><div class="gap"></div><div class="mh">Software kosten</div><div class="mr"><span>'+T('software','')+'</span></div></div></div></div>'+
        '<div class="ofr">'+right+'<div class="tot" style="position:relative;margin-top:1.6cqw"><div class="gh"><span>Totale kosten</span><span></span></div><div class="gl"><span>- Per jaar</span><span>'+amt(R.jaar)+'</span></div><div class="gl"><span>- Per maand</span><span>'+amt(R.maand)+'</span></div></div></div>');},
    fields:[['p32_intro','Introductie','area'],['software','Softwarekosten']]});
  sl({id:'p33',deel:3,n:'3.3',t:'Tijdlijn',toc:'Roadmap voor samenwerking',cls:'dark',
    html:()=>{const qx=[6.9,29.2,51.5,73.8];return IN('<div class="sl-tag">Tijdlijn</div><h2>Roadmap voor<br>samenwerking</h2><div class="tl2"><span class="yr">'+hx(F('tl_jaar'))+'</span>'+qx.map((x,i)=>'<span class="qh" style="left:'+x+'cqw">Q'+(i+1)+'</span>').join('')+'<div class="bar"></div>'+qx.map((x,i)=>'<div class="it" style="left:'+(x+4.3)+'cqw;top:'+(i%2?15.6:9.4)+'cqw"><h5>'+T('q'+(i+1)+'_t','Mijlpaal')+'</h5><ul>'+F('q'+(i+1)+'_l').split('\n').filter(Boolean).map(l=>'<li>– '+hx(l.replace(/^[-–•]\s*/,''))+'</li>').join('')+'</ul></div>').join('')+'</div>');},
    fields:[['tl_jaar','Jaar']].concat(...[1,2,3,4].map(q=>[['q'+q+'_t','Q'+q+' — mijlpaal'],['q'+q+'_l','Q'+q+' — activiteiten (één per regel)','area']]))});
  sl({id:'p34',deel:3,n:'3.4',t:'Vervolg',toc:'De eerstvolgende stap',cls:'light',
    html:()=>IN('<div class="sl-tag">Vervolg</div><h2>De eerstvolgende<br>stap</h2><div class="vb2" style="right:-1.56cqw">'+[1,2].map(v=>'<div><div class="vh"><i>'+v+'</i>'+T('v'+v+'_t','Stap')+'</div><p>'+T('v'+v+'_l','Toelichting')+'</p></div>').join('')+'</div>'),
    fields:[['v1_t','Stap 1'],['v1_l','Toelichting stap 1','area'],['v2_t','Stap 2'],['v2_l','Toelichting stap 2','area']]});
  sl({id:'vw',deel:4,n:'Bijlage',t:'Uitgangspunten en voorwaarden',cls:'light',auto:'Uitgangspunten komen uit de calculatie, inclusief je aanvullende uitgangspunten daar.',
    html:()=>IN('<div class="sl-tag tl">Voorwaarden</div><div class="vw2" style="position:relative"><div class="c1" style="width:40cqw"><p>Wij vinden het belangrijk dat je vooraf weet waar je aan toe bent: wat wij leveren, welke investering daarbij hoort en welke uitgangspunten gelden. Dan kun je ons voorstel op kwaliteit, toegevoegde waarde en prijs beoordelen.</p><p>Deze offerte is onder voorbehoud van klant- en opdrachtacceptatie door onze directie. Ons voorstel is gebaseerd op prijspeil 2026; jaarlijks indexeren wij onze tarieven. Op onze dienstverlening zijn de algemene voorwaarden van Visser &amp; Visser van toepassing.</p>'+(F('vw_extra')?'<p>'+T('vw_extra','')+'</p>':'')+'</div><div class="c2"><h3 style="font-size:1.25cqw">Uitgangspunten</h3><ul class="ar">'+calcUitgangspunten(R).map(u=>'<li>'+u+'</li>').join('')+'</ul></div></div>'),
    fields:[['vw_extra','Aanvullende voorwaarden (optioneel)','area']]});
  sl({id:'end',deel:4,n:'',t:'Achterkant',cls:'dark cov',foot:'cover',auto:'Vaste achterpagina.',
    html:()=>'<div class="bk"><div class="mk">'+VVA.mark+'</div><div class="h1">Ga naar<br>platformvoorondernemerschap.nl<br>voor meer informatie</div><div class="lnk">platformvoorondernemerschap.nl</div></div>'});
  return ocArrange(S,IN);
}
function slideHTML(s){
  const deelTxt=s.deel>=1&&s.deel<=3?'Deel '+s.deel:(s.deel===4&&s.id!=='end'?'Uitgangspunten':'');
  const cov=s.foot==='cover';
  return '<div class="sl-p '+s.cls+'">'+s.html()+'</div><div class="sl-f'+(cov?' cov':'')+'">'+(deelTxt&&!cov?'<span class="deel">'+deelTxt+'</span>':'')+(s.id==='cover'&&F('cover_sub')?'<span class="deel" style="color:#101D4E;font-size:1.56cqw">'+hx(F('datum'))+'</span>':'')+logo()+(cov?'<span class="alt ser">Altijd vooruit</span>':'')+'</div>';
}
function fieldHTML(s,f){
  const [k,label,type,hint]=f,miss=(s.req||[]).includes(k)&&!F(k).trim();
  let inpH;
  if(type==='area')inpH='<textarea data-k="'+k+'" data-s="'+s.id+'" oninput="ocIn(this)">'+hx(F(k))+'</textarea>';
  else if(type==='pijler')inpH='<select data-k="'+k+'" data-s="'+s.id+'" onchange="ocIn(this,1)">'+PIJLERS.map(p=>'<option'+(p===F(k)?' selected':'')+'>'+p+'</option>').join('')+'</select>';
  else if(type==='img')inpH='<div style="display:flex;gap:8px;align-items:center"><input type="file" accept="image/*" data-k="'+k+'" data-s="'+s.id+'" onchange="ocFile(this)" style="padding:5px">'+(img(k)?'<button class="btn btn-ghost" style="padding:5px 9px;font-size:12px" onclick="OFF.f[\''+k+'\']=\'\';renderOC()">Verwijder</button>':'')+'</div>';
  else if(type==='sel')inpH='<select data-k="'+k+'" data-s="'+s.id+'" onchange="ocIn(this,1)">'+(f[4]||[]).map(o=>'<option value="'+o[0]+'"'+(String(F(k))===o[0]?' selected':'')+'>'+o[1]+'</option>').join('')+'</select>';
  else if(type==='check')inpH='<label class="checkline" style="margin:0"><input type="checkbox" data-k="'+k+'" data-s="'+s.id+'"'+(F(k)!=='0'?' checked':'')+' onchange="this.value=this.checked?\'1\':\'0\';ocIn(this,1)"> aan</label>';
  else if(type==='video')inpH='<input type="file" accept="video/*" data-k="'+k+'" data-s="'+s.id+'" onchange="ocVideo(this)" style="padding:5px">';
  else inpH='<input data-k="'+k+'" data-s="'+s.id+'" value="'+hx(F(k))+'" oninput="ocIn(this)">';
  return '<div class="field'+(miss?' req-miss':'')+'" id="fld-'+k+'"><label>'+label+((s.req||[]).includes(k)?' <span class="req">*</span>':'')+'</label>'+inpH+(hint?'<div class="hint">'+hint+'</div>':'')+'</div>';
}
function ocFile(el){const f=el.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{
  const im=new Image();im.onload=()=>{const c=document.createElement('canvas'),sc=Math.min(1,1600/im.width);c.width=im.width*sc;c.height=im.height*sc;c.getContext('2d').drawImage(im,0,0,c.width,c.height);
    OFF.f[el.dataset.k]=c.toDataURL('image/jpeg',.85);ocRefresh(el.dataset.s);renderOC();};im.src=r.result;};r.readAsDataURL(f);}
function ocVideo(el){const f=el.files[0];if(!f)return;OFF.f.video_url=URL.createObjectURL(f);OFF.f.video_naam=f.name;OFF.inc.video=true;renderOC();toast('Video "'+f.name+'" toegevoegd (in dit prototype alleen lokaal)');}

let OC_SLIDES=[];
function renderOC(){
  OC_SLIDES=ocSlides();
  const deelN=['Voorpagina &amp; inhoud','Deel 1 · Visie','Deel 2 · Aanpak en aanbod','Deel 3 · Voorstel en opvolging','Uitgangspunten &amp; afsluiting'];
  let h='',last=-1;
  OC_SLIDES.forEach(s=>{
    if(s.deel!==last){h+='<div class="oc-deel">'+deelN[s.deel]+'</div>';last=s.deel;if(s.deel===1)h+=gsCard();}
    const inc=OFF.inc[s.id]!==false,rv=!!OFF.rev[s.id];
    h+='<div class="oc-row'+(s.web?' web':'')+(OFF.wide[s.id]?' wide':'')+(inc?'':' excl')+'" id="row-'+s.id+'"><div class="sl" id="sl-'+s.id+'">'+slideHTML(s)+'</div>'+
      '<div class="oc-side'+(rv?' done':'')+'" id="side-'+s.id+'"><div class="oc-sh">'+(s.n?'<span class="n">'+s.n+'</span>':'')+'<b>'+hx(s.t)+'</b>'+
      (s.mod&&s.mod.custom?'<button class="ic" title="Module verwijderen" onclick="ocDelModule(\''+s.mod.key+'\')"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/></svg></button>':'')+
      (s.custom?'<span class="oc-tag-c">Handmatig</span><button class="ic" title="Pagina verwijderen" onclick="ocDelPage(\''+s.id+'\')"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/></svg></button>':'')+(s.brand?'<span class="oc-tag-b">Merkverhaal</span>':'')+'<button class="ic" title="Omhoog" onclick="ocMove(\''+s.id+'\',-1)"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><polyline points="18 15 12 9 6 15"/></svg></button><button class="ic" title="Omlaag" onclick="ocMove(\''+s.id+'\',1)"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><polyline points="6 9 12 15 18 9"/></svg></button>'+'<button class="ic" title="Groter tonen" onclick="ocWide(\''+s.id+'\')"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg></button></div>'+
      (s.auto?'<div class="oc-auto">'+s.auto+'</div>':'')+(s.fields||[]).map(f=>fieldHTML(s,f)).join('')+
      '<div class="field oc-note"><label>Interne notitie (niet in de offerte)</label><textarea data-n="'+s.id+'" oninput="OFF.notes[this.dataset.n]=this.value" placeholder="Bijv. nog afstemmen met specialist" style="min-height:44px">'+hx(OFF.notes[s.id]||'')+'</textarea></div>'+
      '<div class="oc-foot"><label><input type="checkbox"'+(inc?' checked':'')+' onchange="ocInc(\''+s.id+'\',this.checked)"> Opnemen</label><label class="rv"><input type="checkbox"'+(rv?' checked':'')+' onchange="ocRev(\''+s.id+'\',this.checked)"> Gereviewd</label></div></div></div>';
  });
  document.getElementById('ocDeck').innerHTML=h;gsButtons();
  document.getElementById('ocSub').textContent='Concept voor '+klantNaam()+' op basis van calculatie '+CALC.nr+'. Review elke pagina, vul de persoonlijke teksten aan en voeg interne notities toe.';
  ocStatus();
}
function ocRefresh(id){const s=OC_SLIDES.find(x=>x.id===id);if(s){const el=document.getElementById('sl-'+id);if(el)el.innerHTML=slideHTML(s);}
  const t=OC_SLIDES.find(x=>x.id==='inhoud');if(t&&id!=='inhoud')document.getElementById('sl-inhoud').innerHTML=slideHTML(t);}
function ocIn(el,full){OFF.f[el.dataset.k]=el.value;if(el.dataset.k==='video_url'){const on=!!el.value.trim();if(OFF.inc.video!==on){OFF.inc.video=on;const r=document.getElementById('row-video');if(r){r.classList.toggle('excl',!on);const cb=r.querySelector('.oc-foot input');if(cb)cb.checked=on;}}}
  if(full||/^(klant|m_.*_titel)$/.test(el.dataset.k)){if(full){renderOC();return;}OC_SLIDES=ocSlides();OC_SLIDES.forEach(s=>ocRefresh(s.id));}
  else ocRefresh(el.dataset.s);
  const fld=document.getElementById('fld-'+el.dataset.k);
  if(fld&&fld.querySelector('.req'))fld.classList.toggle('req-miss',!el.value.trim());
  ocStatus();}
function ocInc(id,v){OFF.inc[id]=v;document.getElementById('row-'+id).classList.toggle('excl',!v);ocRefresh('inhoud');ocStatus();}
function ocRev(id,v){OFF.rev[id]=v;document.getElementById('side-'+id).classList.toggle('done',v);ocStatus();}
function ocWide(id){OFF.wide[id]=!OFF.wide[id];document.getElementById('row-'+id).classList.toggle('wide',OFF.wide[id]);}
function ocMissing(){const m=[];OC_SLIDES.filter(s=>OFF.inc[s.id]!==false).forEach(s=>(s.req||[]).forEach(k=>{if(!F(k).trim()){const f=(s.fields||[]).find(x=>x[0]===k);m.push({s,label:(s.mod?s.mod.t+': ':'')+(f?f[1].replace(/\s*\(.*\)/,''):k)});}}));return m;}
function ocStatus(){
  const inc=OC_SLIDES.filter(s=>OFF.inc[s.id]!==false),done=inc.filter(s=>OFF.rev[s.id]).length,pct=inc.length?Math.round(done/inc.length*100):0;
  document.getElementById('ocProgTxt').textContent=done+' van '+inc.length;
  document.getElementById('ocProgPct').textContent=pct+'%';
  document.getElementById('ocBar').style.width=pct+'%';
  const m=ocMissing();
  document.getElementById('ocMissing').innerHTML=m.length?'<div class="oc-warn" title="'+hx(m.map(x=>x.label).join(' · '))+'"><b>'+m.length+'</b> verplichte tekst'+(m.length>1?'en':'')+' nog leeg — <a style="cursor:pointer;text-decoration:underline" onclick="ocGoMissing()">eerste tonen</a></div>':'<div class="splitnote" style="margin:0">Alle verplichte teksten zijn ingevuld.</div>';
}
function ocGoMissing(){const m=ocMissing()[0];if(m){const r=document.getElementById('row-'+m.s.id);r.scrollIntoView({behavior:'smooth',block:'center'});}}
function ocAddModule(){const key='x'+nid();OFF.extraMods.push({key,t:'Nieuwe module',p:'Strategie & Groei',wat:''});OFF.f['m_'+key+'_titel']='Nieuwe module';OFF.f['m_'+key+'_pijler']='Strategie & Groei';def('m_'+key+'_wat','');def('m_'+key+'_waarom','');renderOC();
  setTimeout(()=>{const r=document.getElementById('row-mod-'+key);if(r)r.scrollIntoView({behavior:'smooth',block:'center'});},50);toast('Dienstmodule toegevoegd aan deel 2');}
function ocDelModule(key){OFF.extraMods=OFF.extraMods.filter(m=>m.key!==key);renderOC();}
function ocPrint(){if(!document.getElementById('page-offerte-concept').classList.contains('active'))go('offerte-concept');setTimeout(()=>window.print(),100);}
function ocNaarVerzenden(){
  const m=ocMissing(),inc=OC_SLIDES.filter(s=>OFF.inc[s.id]!==false),done=inc.filter(s=>OFF.rev[s.id]).length;
  const d=document.getElementById('offBeschr');
  if(d&&!/Concept-offerte/.test(d.value))d.value='Concept-offerte in huisstijl: '+inc.length+' pagina\'s.\n'+d.value;
  go('nieuwe-offerte');
  toast(m.length||done<inc.length?'Let op: '+(m.length?m.length+' verplichte tekst(en) leeg, ':'')+(inc.length-done)+' pagina(\'s) nog niet gereviewd':'Concept-offerte volledig gereviewd — klaar om te verzenden');
}

/* ===== Leads: herkomst + vestiging + vestigingsleider ===== */
const BRONNEN={tel:'Telefoon',web:'Contactformulier website',col:'Via collega'};
const BRON_PILL={tel:'p-navy',web:'p-teal',col:'p-mint'};
const VESTIGINGSLEIDER={'Amsterdam':'Erik Klop','Barendrecht':'Marco Ruit','Barneveld':'Jaap van Beek','Doetinchem':'Erik Bakker','Dordrecht':'Henri van de Ree','Goes':'Hans Everse','Gorinchem':'Wils van Dam','Gouda':'Johan Bremmer','Kesteren':'Jan van Maaren','Leiden':'Maurits Stuut','Lunteren':'Johan Visser','Middelharnis':'Jan Kieviet','Oud-Beijerland':'Erik Klop','Rotterdam':'Erik Klop','Weert':'Eric de Ruijter','Zwolle':'Harmen Dekker'};
function vlNaam(v){return VESTIGINGSLEIDER[v]||'Vestigingsleider '+v;}
const LEAD_BRON=[['col','Jan de Vries · relatiemanager'],['web',''],['tel',''],['web',''],['tel',''],['col','Wils van Dam · vestigingsleider'],['web',''],['col','Jan de Vries · relatiemanager'],['tel',''],['col','Jaap van Beek · vestigingsleider']];
function leadCells(bron,detail,vest){
  return '<td><span class="pill '+BRON_PILL[bron]+'">'+BRONNEN[bron]+'</span>'+(detail?'<div class="cellsub" style="margin-top:3px">'+hx(detail)+'</div>':'')+'</td>'+
    '<td><div class="cellmain" style="font-weight:600">'+hx(vest)+'</div><div class="cellsub">'+hx(vlNaam(vest))+'</div></td>';
}
function leadsInit(){
  const th=document.querySelector('#page-prospects thead tr');
  if(th&&!th.dataset.ext){th.dataset.ext=1;th.children[3].insertAdjacentHTML('afterend','<th>Binnengekomen via</th><th>Vestiging</th>');}
  document.querySelectorAll('#prospectRows tr').forEach((tr,i)=>{
    if(tr.dataset.bron)return;const b=LEAD_BRON[i]||['tel',''];tr.dataset.bron=b[0];
    tr.children[3].insertAdjacentHTML('afterend',leadCells(b[0],b[1],tr.dataset.vestiging));
  });
  const vs=document.getElementById('prosVest');
  if(vs&&!document.getElementById('prosBron'))vs.insertAdjacentHTML('afterend','<select class="vest-select" id="prosBron" onchange="applyPros()"><option value="alle">Alle bronnen</option>'+Object.entries(BRONNEN).map(([k,v])=>'<option value="'+k+'">'+v+'</option>').join('')+'</select>');
  npBron();npVest();
}
function applyPros(){
  const vest=document.getElementById('prosVest').value,bron=(document.getElementById('prosBron')||{value:'alle'}).value;
  const q=(document.getElementById('prosSearch').value||'').toLowerCase();
  let n=0;
  document.querySelectorAll('#prospectRows tr').forEach(r=>{
    const s=r.dataset.status;
    const okF=(prosStatus==='alle')||(prosStatus==='onb'?(s==='In onboarding'||s==='Klantacceptatie afgerond'):s===prosStatus);
    const show=okF&&(vest==='alle'||r.dataset.vestiging===vest)&&(bron==='alle'||r.dataset.bron===bron)&&r.textContent.toLowerCase().includes(q);
    r.style.display=show?'':'none';if(show)n++;
  });
  document.getElementById('prospectCount').textContent=n+' prospects weergegeven';
}
function npBron(){const b=document.getElementById('np-bron');if(!b)return;
  document.getElementById('np-col-wrap').style.display=b.value==='col'?'':'none';
  document.getElementById('np-bron-hint').textContent={tel:'Noteer wie het gesprek heeft aangenomen en waar de vraag over ging.',web:'Het formulier wordt gekoppeld aan de vestiging die de ondernemer heeft gekozen of die het dichtst bij is.',col:'Vermeld welke collega de lead heeft aangedragen.'}[b.value];}
function npVest(){const v=document.getElementById('np-vest');if(!v)return;document.getElementById('np-vl').value=v.value?vlNaam(v.value):'';}
function saveProspect(){
  const b=document.getElementById('np-bedrijf').value.trim(),vest=document.getElementById('np-vest').value,bron=document.getElementById('np-bron').value;
  if(!b){toast('Vul minimaal de bedrijfsnaam in');return;}
  if(!vest){toast('Koppel de lead aan een vestiging');return;}
  let detail='';
  if(bron==='col'){const c=document.getElementById('np-col-naam').value.trim(),r=document.getElementById('np-col-rol').value;if(!c){toast('Vul in via welke collega de lead binnenkwam');return;}detail=c+' · '+r;}
  const vn=(document.getElementById('np-voornaam').value||'').trim(),em=(document.getElementById('np-email')||{value:''}).value;
  const ini=b.split(/\s+/).filter(w=>/^[A-Za-z]/.test(w)).slice(0,2).map(w=>w[0].toUpperCase()).join('');
  const tr=document.createElement('tr');tr.dataset.status='Nieuw';tr.dataset.vestiging=vest;tr.dataset.bron=bron;
  tr.innerHTML='<td><div class="prospectcell"><span class="initials i-crimson">'+hx(ini)+'</span><div><div class="cellmain">'+hx(b)+'</div><div class="cellsub">'+hx(em)+'</div></div></div></td><td>'+hx(vn)+'</td><td><span class="pill p-gray">Nieuw</span></td><td>'+hx(vest)+'</td>'+leadCells(bron,detail,vest)+'<td>zojuist</td><td><div class="rowicons"><button class="iconbtn" onclick="go(\'presentatie\')" title="Bedrijfspresentatie delen"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg></button></div></td>';
  document.getElementById('prospectRows').prepend(tr);
  const ps=document.getElementById('presProspect');
  if(ps&&![...ps.options].some(o=>o.text===b)){ps.add(new Option(b),0);presProspects[b]={aanhef:'Beste '+(vn||'heer/mevrouw'),email:em,vestiging:vest};}
  const kg=document.getElementById('np-kg').value;
  go('prospects');applyPros();
  toast('Lead "'+b+'" opgeslagen — '+BRONNEN[bron].toLowerCase()+', vestiging '+vest+' ('+vlNaam(vest)+')'+(kg?', gekoppeld aan '+kg:''));
}

/* ===== Klantomgeving (beveiligde online offerte) ===== */
let PORTAL={gepubliceerd:false,email:'',contact:'',geldig:'',token:'',code:'',stats:{opens:0,tijd:{},laatst:null,akkoord:null,vragen:[]},log:[]};
function pLog(t,wie){PORTAL.log.unshift({t,d:new Date()});AUDIT.unshift({d:new Date(),wie:wie||USER.naam,wat:t});}
function rnd(n){const c='abcdefghjkmnpqrstuvwxyz23456789';let s='';for(let i=0;i<n;i++)s+=c[Math.floor(Math.random()*c.length)];return s;}
function fmtD(d){return d?new Date(d).toLocaleString('nl-NL',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'}):'—';}
function renderPortal(){
  const K=klantNaam(),P=PORTAL;
  if(!P.token)P.token=rnd(10);
  if(!P.geldig){const d=new Date();d.setDate(d.getDate()+30);P.geldig=d.toISOString().slice(0,10);}
  const inc=(OC_SLIDES.length?OC_SLIDES:ocSlides()).filter(s=>OFF.inc[s.id]!==false);
  const tijd=Object.entries(P.stats.tijd).sort((a,b)=>b[1]-a[1]);
  const tot=tijd.reduce((a,b)=>a+b[1],0);
  const title=id=>{const s=OC_SLIDES.find(x=>x.id===id);return s?s.t:id;};
  document.getElementById('kpBody').innerHTML=
  '<div class="split"><div>'+
   '<div class="card mb16"><div class="fsection" style="border-bottom:none"><div class="fs-head"><div class="chip mint"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg></div><div><div class="fs-title">Toegang voor '+hx(K)+'</div><div class="fs-sub">De klant logt in met e-mailadres en een eenmalige code; de link werkt alleen voor deze klant</div></div></div>'+
   '<div class="frow"><div class="field"><label>Contactpersoon <span class="req">*</span></label><input id="kpContact" value="'+hx(P.contact)+'" oninput="PORTAL.contact=this.value" placeholder="Voor- en achternaam"></div><div class="field"><label>E-mailadres (login) <span class="req">*</span></label><input id="kpEmail" type="email" value="'+hx(P.email)+'" oninput="PORTAL.email=this.value" placeholder="naam@bedrijf.nl"></div></div>'+
   '<div class="frow"><div class="field"><label>Toegang geldig tot</label><input type="date" value="'+P.geldig+'" onchange="PORTAL.geldig=this.value"></div><div class="field"><label>Beveiliging</label><input readonly value="E-mail + eenmalige code (2FA), versleutelde verbinding" style="background:#F3EFF1;color:var(--muted)"></div></div>'+
   '<div class="field"><label>Persoonlijke link</label><input readonly value="https://offerte.visser-visser.nl/o/'+P.token+'" style="background:#F3EFF1;color:var(--muted)"><div class="hint">Voorbeeld-URL in dit prototype. De link is pas bruikbaar na inloggen met het e-mailadres hierboven.</div></div>'+
   '</div><div class="formfoot"><span class="note">'+(P.gepubliceerd?'Gepubliceerd — uitnodiging verstuurd naar '+hx(P.email):'Nog niet gepubliceerd')+'</span><button class="btn btn-ghost" onclick="pvOpen(true)">Bekijk als klant</button><button class="btn btn-mint" onclick="kpPublish()">'+(P.gepubliceerd?'Opnieuw publiceren':'Publiceren &amp; uitnodigen')+'</button></div></div>'+
   '<div class="card card-pad mb16"><div class="card-title" style="margin-bottom:10px"><span class="dot" style="background:var(--teal)"></span> Inhoud van de klantomgeving</div>'+
   '<div class="cline"><span>Pagina\'s</span><span>'+inc.length+'</span></div><div class="cline"><span>Persoonlijke video</span><span>'+(F('video_url')&&OFF.inc.video!==false?'ja':'nee — <a class="calclink" style="display:inline" onclick="go(\'offerte-concept\');setTimeout(()=>document.getElementById(\'row-video\').scrollIntoView({block:\'center\'}),60)">toevoegen</a>')+'</span></div><div class="cline"><span>Akkoord en vragen</span><span>online, met naam en datum vastgelegd</span></div>'+
   '<div class="chint" style="margin-top:8px">De klant klikt de offerte pagina voor pagina door, kijkt de video, stelt vragen en geeft online akkoord. De PDF blijft beschikbaar als download.</div></div>'+
  '</div><div>'+
   '<div class="card card-pad mb16"><div class="card-title" style="margin-bottom:12px"><span class="dot" style="background:var(--mint)"></span> Inzicht in het bezoek</div>'+
   '<div class="sumgrid" style="padding:0;grid-template-columns:1fr 1fr;margin-bottom:12px"><div class="sumbox"><div class="k">Keer geopend</div><div class="v">'+P.stats.opens+'</div></div><div class="sumbox"><div class="k">Laatste bezoek</div><div class="v" style="font-size:12.5px">'+fmtD(P.stats.laatst)+'</div></div></div>'+
   (P.stats.akkoord?'<div class="splitnote" style="margin:0 0 10px;border-color:var(--mint);color:var(--mint-dark);background:rgba(0,180,156,.07)"><b>Akkoord gegeven</b> door '+hx(P.stats.akkoord.naam)+' op '+fmtD(P.stats.akkoord.d)+'</div>':'')+
   (tijd.length?'<div style="font-size:12px;color:var(--muted);margin-bottom:6px">Leestijd per pagina</div>'+tijd.slice(0,8).map(([id,ms])=>'<div style="margin-bottom:6px"><div class="cline" style="padding:0"><span>'+hx(title(id))+'</span><span>'+Math.round(ms/1000)+' s</span></div><div style="height:5px;background:#F1ECEF;border-radius:4px"><i style="display:block;height:5px;border-radius:4px;background:var(--teal);width:'+Math.round(ms/tot*100)+'%"></i></div></div>').join(''):'<div class="cempty">Nog geen bezoek. Open "Bekijk als klant" om het te testen.</div>')+
   (P.stats.vragen.length?'<div style="font-size:12px;color:var(--muted);margin:10px 0 6px">Vragen van de klant</div>'+P.stats.vragen.map(v=>'<div class="note-item" style="margin-bottom:6px;padding:9px 11px"><div><div class="n-h"><b>'+hx(v.pagina)+'</b><span>'+fmtD(v.d)+'</span></div><div style="font-size:12.5px">'+hx(v.t)+'</div></div></div>').join(''):'')+
   '</div>'+
   '<div class="card card-pad"><div class="card-title" style="margin-bottom:8px"><span class="dot"></span> Nodig voor productie</div><ul class="uplist"><li>Hosting onder een eigen V&amp;V-domein</li><li>Inloggen via een eenmalige code per e-mail, of koppeling met het bestaande klantportaal</li><li>Vastleggen van het akkoord (naam, datum, IP) en eventueel een koppeling met PKI-ondertekening</li><li>Bewaartermijnen en AVG-afspraken, met automatische verloop van de toegang</li></ul></div>'+
  '</div></div>';
}
function kpPublish(){
  const e=(document.getElementById('kpEmail').value||'').trim(),c=(document.getElementById('kpContact').value||'').trim();
  if(!c||!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e)){toast('Vul contactpersoon en een geldig e-mailadres in');return;}
  PORTAL.email=e;PORTAL.contact=c;PORTAL.gepubliceerd=true;pLog('Klantomgeving gepubliceerd voor '+klantNaam());
  const row=document.querySelector('#offRows tr[data-calc]');if(row)row.querySelector('td:nth-child(4)').innerHTML='<span class="pill p-teal">Online gedeeld</span>';
  renderPortal();toast('Klantomgeving gepubliceerd — uitnodiging verstuurd naar '+e);
}

/* ---- klantweergave ---- */
let PV={i:0,slides:[],t0:0,cur:null,stage:'login'};
function pvOpen(asClient){
  PV.slides=OC_SLIDES.filter(s=>OFF.inc[s.id]!==false&&(s.id!=='video'||F('video_url')));
  PV.slides.push({id:'akkoord',t:'Akkoord',web:true});
  PV.i=0;PV.stage='login';PV.code=String(Math.floor(100000+Math.random()*900000));
  document.getElementById('pv').classList.add('open');pvRender();
}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.getElementById('pv').classList.contains('open'))pvClose();});
function pvClose(){pvTrack();document.getElementById('pv').classList.remove('open');if(document.getElementById('page-klantportaal').classList.contains('active'))renderPortal();}
function pvTrack(){if(PV.cur&&PV.t0){PORTAL.stats.tijd[PV.cur]=(PORTAL.stats.tijd[PV.cur]||0)+(Date.now()-PV.t0);}PV.t0=Date.now();}
function pvRender(){
  const box=document.getElementById('pvIn'),K=klantNaam();
  if(PV.stage==='login'){
    box.innerHTML='<div class="pv-login"><div class="pv-lg">'+VVA.logo+'</div><h2 class="ser">Jouw voorstel van<br>Visser &amp; Visser</h2><p>Voor <b>'+hx(K)+'</b>. Log in met het e-mailadres waarop je de uitnodiging ontving.</p>'+
      '<div class="field"><label>E-mailadres</label><input id="pvMail" value="'+hx(PORTAL.email)+'" placeholder="naam@bedrijf.nl"></div>'+
      (PV.sent?'<div class="field"><label>Eenmalige code</label><input id="pvCode" inputmode="numeric" placeholder="6 cijfers"><div class="hint">Demo: de code is <b>'+PV.code+'</b></div></div><button class="btn btn-mint" style="width:100%;justify-content:center" onclick="pvLogin()">Inloggen</button>':'<button class="btn btn-mint" style="width:100%;justify-content:center" onclick="pvSend()">Stuur mij een inlogcode</button>')+
      '<div class="pv-sec"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg> Beveiligde, persoonlijke omgeving</div></div>';
    return;
  }
  const s=PV.slides[PV.i];pvTrack();PV.cur=s.id;
  let inner;
  if(s.id==='akkoord'){const R=calcCompute();
    inner='<div class="sl-p light"><div class="sl-in"><div class="sl-tag">Akkoord</div><h2>Klaar om samen<br>vooruit te gaan?</h2><div style="position:relative"><div class="c1"><p>Investering per jaar <b>'+amt(R.jaar)+'</b> ('+amt(R.maand)+' per maand) en eenmalig <b>'+amt(R.een.netto)+'</b>, exclusief btw.</p><p>Met je akkoord gaan we van start met het cliëntonderzoek en ontvang je de opdrachtbevestiging.</p></div><div class="c2 pv-form">'+
      (PORTAL.stats.akkoord?'<h3>Bedankt, '+hx(PORTAL.stats.akkoord.naam.split(' ')[0])+'!</h3><p>Je akkoord is vastgelegd op '+fmtD(PORTAL.stats.akkoord.d)+'. We nemen snel contact met je op.</p>':'<label>Naam</label><input id="pvNaam" value="'+hx(PORTAL.contact)+'"><label class="pv-chk"><input type="checkbox" id="pvOk"> Ik ga akkoord met dit voorstel en de voorwaarden</label><button class="pv-btn" onclick="pvAkkoord()">Akkoord geven</button>')+'</div></div></div></div><div class="sl-f">'+logo()+'</div>';}
  else inner=slideHTML(s);
  box.innerHTML='<div class="pv-top"><span class="pv-lgw">'+VVA.logo+'</span><span class="pv-k">Voorstel voor '+hx(K)+'</span><select onchange="PV.i=+this.value;pvRender()">'+PV.slides.map((x,j)=>'<option value="'+j+'"'+(j===PV.i?' selected':'')+'>'+(j+1)+'. '+hx(x.t)+'</option>').join('')+'</select><button onclick="pvVraag()">Vraag stellen</button><button onclick="pvPdf()">PDF</button><button onclick="pvClose()" title="Sluiten">&times;</button></div>'+
    '<div class="pv-stage"><button class="pv-nav" onclick="pvGo(-1)"'+(PV.i?'':' disabled')+'>&lsaquo;</button><div class="sl pv-sl">'+inner+'</div><button class="pv-nav" onclick="pvGo(1)"'+(PV.i<PV.slides.length-1?'':' disabled')+'>&rsaquo;</button></div>'+
    '<div class="pv-bot"><div class="pv-bar"><i style="width:'+Math.round((PV.i+1)/PV.slides.length*100)+'%"></i></div><span>'+(PV.i+1)+' / '+PV.slides.length+'</span></div>';
}
function pvSend(){const m=(document.getElementById('pvMail').value||'').trim();if(!m){toast('Vul je e-mailadres in');return;}
  if(PORTAL.email&&m.toLowerCase()!==PORTAL.email.toLowerCase()){toast('Dit e-mailadres heeft geen toegang tot deze offerte');return;}PV.sent=true;pvRender();}
function pvLogin(){if(document.getElementById('pvCode').value.trim()!==PV.code){toast('Onjuiste code');return;}
  PV.stage='deck';PV.sent=false;PORTAL.stats.opens++;PORTAL.stats.laatst=new Date();PV.t0=Date.now();PV.cur=null;pLog('Klant opende de offerte ('+klantNaam()+')',PORTAL.contact||'Klant');pvRender();}
function pvGo(d){PV.i=Math.max(0,Math.min(PV.slides.length-1,PV.i+d));pvRender();}
function pvAkkoord(){const n=document.getElementById('pvNaam').value.trim();if(!n||!document.getElementById('pvOk').checked){toast('Vul je naam in en vink akkoord aan');return;}
  PORTAL.stats.akkoord={naam:n,d:new Date()};pLog('Akkoord gegeven op offerte '+klantNaam(),n+' (klant)');pvRender();toast('Akkoord vastgelegd');}
function pvVraag(){const t=prompt('Stel je vraag over "'+PV.slides[PV.i].t+'"');if(t&&t.trim()){PORTAL.stats.vragen.unshift({t:t.trim(),pagina:PV.slides[PV.i].t,d:new Date()});pLog('Vraag gesteld over '+PV.slides[PV.i].t,(PORTAL.contact||'Klant')+' (klant)');toast('Je vraag is verstuurd naar je platform-team');}}
function pvPdf(){pvClose();ocPrint();}
document.addEventListener('keydown',e=>{const o=document.getElementById('pv');if(!o||!o.classList.contains('open')||PV.stage!=='deck'||/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))return;
  if(e.key==='ArrowRight')pvGo(1);if(e.key==='ArrowLeft')pvGo(-1);if(e.key==='Escape')pvClose();});

/* ===== Gebruiker, rol en vestiging ===== */
const USERS=[
  {id:'henri',naam:'Henri van de Ree',rol:'Vestigingsleider',vestiging:'Dordrecht',scope:'vestiging',actief:true},
  {id:'bestuur',naam:'Bestuurslid (demo)',rol:'Bestuur / directie',vestiging:'Alle vestigingen',scope:'alles',actief:true},
  {id:'beheer',naam:'Functioneel beheerder (demo)',rol:'Functioneel beheer',vestiging:'Alle vestigingen',scope:'beheer',actief:true},
  {id:'rb',naam:'Relatiebeheerder (demo)',rol:'Relatiebeheerder',vestiging:'Dordrecht',scope:'vestiging',actief:true}
];
let USER=USERS[0];
let AUDIT=[];
const VESTIGINGEN=['Amsterdam', 'Barendrecht', 'Barneveld', 'Doetinchem', 'Dordrecht', 'Goes', 'Gorinchem', 'Gouda', 'Kesteren', 'Leiden', 'Lunteren', 'Middelharnis', 'Oud-Beijerland', 'Rotterdam', 'Weert', 'Zwolle'];
function scoped(v){return USER.scope!=='vestiging'||v===USER.vestiging;}
function applyUser(){
  const ini=USER.naam.split(' ').filter(w=>/^[A-Z]/.test(w)).map(w=>w[0]).slice(0,2).join('');
  document.querySelector('.userbox .avatar').textContent=ini||'?';
  document.querySelector('.userbox .u-name').textContent=USER.naam;
  document.querySelector('.userbox .u-role').textContent=USER.rol+(USER.scope==='vestiging'?' · '+USER.vestiging:'');
  document.querySelectorAll('[data-role]').forEach(el=>{el.style.display=el.dataset.role.split(' ').includes(USER.scope)?'':'none';});
  ['prosVest','offVest'].forEach(id=>{const s=document.getElementById(id);if(!s)return;
    if(USER.scope==='vestiging'){s.value=USER.vestiging;s.disabled=true;s.title='Je ziet alleen vestiging '+USER.vestiging;}else{s.disabled=false;s.value='alle';}});
  document.querySelectorAll('#prospectRows tr,#offRows tr,#obRows tr').forEach(r=>{const v=r.dataset.vestiging;if(v)r.dataset.scope=scoped(v)?'1':'0';});
  applyPros();if(typeof filterOff==='function')filterOff(currentOffFilter,null);
  const g=document.querySelector('#page-dashboard h1');if(g)g.textContent='Goedemiddag, '+USER.naam.split(' ')[0];
  const sub=document.querySelector('#page-dashboard .page-sub');if(sub)sub.textContent=USER.scope==='vestiging'?'Overzicht van vestiging '+USER.vestiging+'.':USER.scope==='alles'?'Je kijkt mee over alle vestigingen.':'Je bent ingelogd als functioneel beheerder.';
  const np=document.getElementById('np-vest');if(np&&USER.scope==='vestiging'){np.value=USER.vestiging;npVest();}
  if(USER.scope==='alles'&&document.getElementById('page-bestuur'))renderBestuur();
  if(USER.scope==='beheer'&&document.getElementById('page-beheer'))renderBeheer();
}
function switchUser(id){USER=USERS.find(u=>u.id===id);applyUser();presFill();AUDIT.unshift({d:new Date(),wie:USER.naam,wat:'Ingelogd als '+USER.rol});
  go(USER.scope==='alles'?'bestuur':USER.scope==='beheer'?'beheer':'dashboard');toast('Ingelogd als '+USER.naam+' — '+USER.rol);}

/* ===== Bestuursoverzicht ===== */
function vestData(){
  const seed=s=>{let h=0;for(const c of s)h=(h*31+c.charCodeAt(0))%9973;return h;};
  return VESTIGINGEN.map(v=>{const h=seed(v);
    const leads=8+h%17,tel=Math.round(leads*(.25+(h%7)/40)),web=Math.round(leads*(.3+(h%5)/30)),col=Math.max(0,leads-tel-web);
    const off=Math.max(2,Math.round(leads*(.45+(h%9)/40))),acc=Math.round(off*(.35+(h%11)/40)),waarde=off*(9000+(h%13)*1400);
    const dagen=6+h%12,online=Math.round(off*(.2+(h%6)/12));
    return {v,vl:vlNaam(v),leads,tel,web,col,off,acc,waarde,dagen,online,conv:Math.round(acc/off*100)};});
}
function renderBestuur(){
  const D=vestData(),sum=k=>D.reduce((a,b)=>a+b[k],0),max=Math.max(...D.map(d=>d.leads));
  const kpi=(l,v,s)=>'<div class="card stat"><div class="num">'+v+'</div><div class="lbl">'+l+'</div>'+(s?'<div class="foot">'+s+'</div>':'')+'</div>';
  document.getElementById('bsBody').innerHTML=
   '<div class="grid-4">'+kpi('Leads dit kwartaal',sum('leads'),'telefoon '+sum('tel')+' · website '+sum('web')+' · via collega '+sum('col'))+kpi('Offertes uitgebracht',sum('off'),sum('online')+' via de klantomgeving')+kpi('Conversie',Math.round(sum('acc')/sum('off')*100)+'%',sum('acc')+' geaccepteerd')+kpi('Pijplijnwaarde','€ '+Math.round(sum('waarde')/1000)+'k','offertes in behandeling')+'</div>'+
   '<div class="card tablecard mb16"><div class="card-head" style="padding-bottom:12px"><div class="card-title"><span class="dot"></span> Per vestiging</div><span style="font-size:12px;color:var(--muted)">Demodata — in productie live uit Opmaat</span></div><table><thead><tr><th>Vestiging</th><th>Vestigingsleider</th><th>Leads</th><th>Herkomst</th><th>Offertes</th><th>Conversie</th><th>Gem. dagen lead → offerte</th><th>Waarde</th></tr></thead><tbody>'+
   D.sort((a,b)=>b.leads-a.leads).map(d=>'<tr'+(d.v===USERS[0].vestiging?' style="background:rgba(0,180,156,.05)"':'')+'><td><b>'+d.v+'</b></td><td>'+hx(d.vl)+'</td><td>'+d.leads+'<div style="height:5px;background:#F1ECEF;border-radius:3px;width:90px;margin-top:4px"><i style="display:block;height:5px;border-radius:3px;background:var(--navy);width:'+Math.round(d.leads/max*100)+'%"></i></div></td><td style="min-width:130px"><div style="display:flex;height:8px;border-radius:4px;overflow:hidden;width:120px"><i title="Telefoon" style="background:var(--navy);width:'+d.tel/d.leads*100+'%"></i><i title="Website" style="background:var(--teal);width:'+d.web/d.leads*100+'%"></i><i title="Via collega" style="background:var(--mint);width:'+d.col/d.leads*100+'%"></i></div><div class="cellsub">'+d.tel+' · '+d.web+' · '+d.col+'</div></td><td>'+d.off+'</td><td><span class="pill '+(d.conv>=45?'p-mint':d.conv>=30?'p-teal':'p-crimson')+'">'+d.conv+'%</span></td><td>'+d.dagen+'</td><td>€ '+Math.round(d.waarde/1000)+'k</td></tr>').join('')+
   '</tbody></table></div><div class="splitnote">Legenda herkomst: <b style="color:var(--navy)">telefoon</b> · <b>website</b> · <b style="color:var(--mint-dark)">via collega</b>. Vanuit dit overzicht kunnen bestuur en directies doorklikken naar een vestiging; vestigingsleiders zien alleen hun eigen vestiging.</div>';
}

/* ===== Beheer ===== */
let BEHEER_TAB='gebruikers';
function renderBeheer(){
  const tabs={gebruikers:'Gebruikers & rollen',vestigingen:'Vestigingen',tarieven:'Tarieven & parameters',opschonen:'Opschonen',log:'Logboek'};
  let h='<div class="filters" style="padding:0 0 14px">'+Object.entries(tabs).map(([k,v])=>'<button class="fpill'+(k===BEHEER_TAB?' active':'')+'" onclick="BEHEER_TAB=\''+k+'\';renderBeheer()">'+v+'</button>').join('')+'</div>';
  if(BEHEER_TAB==='gebruikers'){
    h+='<div class="card tablecard"><table><thead><tr><th>Naam</th><th>Rol</th><th>Vestiging</th><th>Ziet</th><th>Status</th></tr></thead><tbody>'+USERS.map((u,i)=>'<tr><td><b>'+hx(u.naam)+'</b></td><td><select class="cin" style="width:auto" onchange="USERS['+i+'].rol=this.selectedOptions[0].text;USERS['+i+'].scope=this.value;renderBeheer()">'+[['vestiging','Vestigingsleider'],['vestiging','Relatiebeheerder'],['alles','Bestuur / directie'],['beheer','Functioneel beheer']].map(([s,r])=>'<option value="'+s+'"'+(r===u.rol?' selected':'')+'>'+r+'</option>').join('')+'</select></td><td>'+(u.scope==='vestiging'?'<select class="cin" style="width:auto" onchange="USERS['+i+'].vestiging=this.value;renderBeheer()">'+VESTIGINGEN.map(v=>'<option'+(v===u.vestiging?' selected':'')+'>'+v+'</option>').join('')+'</select>':'Alle vestigingen')+'</td><td class="cellsub">'+(u.scope==='vestiging'?'Leads, offertes en klanten van '+u.vestiging:u.scope==='alles'?'Bestuursoverzicht, alle vestigingen':'Beheer en alle data')+'</td><td><label class="ctog"><input type="checkbox"'+(u.actief?' checked':'')+' onchange="USERS['+i+'].actief=this.checked"> actief</label></td></tr>').join('')+'</tbody></table></div><div class="chint" style="margin-top:8px">In productie komen gebruikers uit het identiteitsbeheer (bijv. Microsoft Entra ID); rol en vestiging bepalen wat iemand ziet.</div>';
  }else if(BEHEER_TAB==='vestigingen'){
    h+='<div class="card tablecard"><table><thead><tr><th>Vestiging</th><th>Vestigingsleider</th><th>Leads naar deze vestiging</th></tr></thead><tbody>'+VESTIGINGEN.map(v=>'<tr><td><b>'+v+'</b></td><td><input class="cin" style="max-width:260px" value="'+hx(VESTIGINGSLEIDER[v]||'')+'" placeholder="Nog niet ingevuld" onchange="VESTIGINGSLEIDER[\''+v+'\']=this.value.trim();AUDIT.unshift({d:new Date(),wie:USER.naam,wat:\'Vestigingsleider '+v+' gewijzigd\'})"></td><td class="cellsub">Telefoon, website en via collega</td></tr>').join('')+'</tbody></table></div>';
  }else if(BEHEER_TAB==='tarieven'){
    const C=calcDefaults();
    h+='<div class="card card-pad"><div class="card-title" style="margin-bottom:12px"><span class="dot"></span> Standaardwaarden voor nieuwe calculaties (tarievenkaart 2026)</div><div class="cset">'+Object.keys(ROLLEN).map(k=>'<div class="field"><label>'+ROLLEN[k]+'</label><input value="'+C.rates[k]+'" onchange="TARIEF_DEF.rates.'+k+'=+this.value.replace(\',\',\'.\')"></div>').join('')+
     '<div class="field"><label>Opslag administratie (%)</label><input value="'+C.set.opslagAdm+'" onchange="TARIEF_DEF.set.opslagAdm=+this.value"></div><div class="field"><label>Opslag samenstellen (%)</label><input value="'+C.set.opslagSam+'" onchange="TARIEF_DEF.set.opslagSam=+this.value"></div><div class="field"><label>Prijsindexatie volgend jaar (%)</label><input value="5"></div></div><div class="chint" style="margin-top:8px">Wijzigingen gelden voor nieuwe calculaties; lopende offertes houden hun prijspeil.</div></div>';
    h+=audBeheerHTML();
  }else if(BEHEER_TAB==='opschonen'){
    const items=[['Leads zonder activiteit > 6 maanden',7,'Archiveren'],['Concept-offertes ouder dan 90 dagen',4,'Archiveren'],['Klantomgevingen met verlopen toegang',3,'Toegang intrekken'],['Afgewezen offertes ouder dan 2 jaar (bewaartermijn)',11,'Verwijderen'],['Dubbele prospects (zelfde KvK-nummer)',2,'Samenvoegen']];
    h+='<div class="card tablecard"><table><thead><tr><th>Controle</th><th>Aantal</th><th></th></tr></thead><tbody>'+items.map((it,i)=>'<tr id="ops-'+i+'"><td>'+it[0]+'</td><td><b>'+it[1]+'</b></td><td style="text-align:right"><button class="btn btn-ghost" style="padding:6px 12px" onclick="this.closest(\'tr\').querySelector(\'b\').textContent=\'0\';this.disabled=true;this.textContent=\'Gedaan\';AUDIT.unshift({d:new Date(),wie:USER.naam,wat:\''+it[2]+': '+it[0].replace(/\'/g,'')+'\'});toast(\''+it[2]+' uitgevoerd\')">'+it[2]+'</button></td></tr>').join('')+'</tbody></table></div><div class="chint" style="margin-top:8px">Demodata. Elke actie wordt vastgelegd in het logboek.</div>';
  }else{
    h+='<div class="card tablecard"><table><thead><tr><th>Moment</th><th>Gebruiker</th><th>Actie</th></tr></thead><tbody>'+(AUDIT.length?AUDIT.map(a=>'<tr><td>'+fmtD(a.d)+'</td><td>'+hx(a.wie)+'</td><td>'+hx(a.wat)+'</td></tr>').join(''):'<tr><td colspan="3" class="cempty">Nog geen acties in deze sessie.</td></tr>')+'</tbody></table></div>';
  }
  document.getElementById('bhBody').innerHTML=h;
}
const TARIEF_DEF={rates:null,set:{}};
var _cd0=calcDefaults;calcDefaults=function(){const c=_cd0();Object.assign(c.rates,TARIEF_DEF.rates);Object.assign(c.set,TARIEF_DEF.set);return c;};
TARIEF_DEF.rates={};
function filterOff(f,btn){
  currentOffFilter=f;
  if(btn){document.querySelectorAll('#offFilters .fpill').forEach(b=>b.classList.toggle('active',b===btn));}
  const vest=document.getElementById('offVest').value,q=(document.getElementById('offSearch').value||'').toLowerCase();
  let n=0,t=0;
  document.querySelectorAll('#offRows tr').forEach(r=>{const inScope=r.dataset.scope!=='0';if(inScope)t++;
    const show=inScope&&(f==='alle'||r.dataset.status===f)&&(vest==='alle'||r.dataset.vestiging===vest)&&r.textContent.toLowerCase().includes(q);
    r.style.display=show?'':'none';if(show)n++;});
  document.getElementById('offCount').textContent=n+' van '+t+' offertes weergegeven'+(USER.scope==='vestiging'?' · vestiging '+USER.vestiging:'');
}
function demoRowsDordrecht(){
  const tb=document.getElementById('prospectRows');if(!tb||tb.querySelector('[data-demo]'))return;
  [['PHI Factory B.V.','Y.R. Watson','In gesprek','p-teal','tel','','vandaag'],['Drechtsteden Installatie B.V.','—','Nieuw','p-gray','web','','gisteren'],['Merwestad Zorg B.V.','—','Nieuw','p-gray','col','Relatiebeheerder (demo) · relatiemanager','3 dagen geleden']].forEach(r=>{
    const tr=document.createElement('tr');tr.dataset.status=r[2];tr.dataset.vestiging='Dordrecht';tr.dataset.bron=r[4];tr.dataset.demo=1;
    const ini=r[0].split(' ').slice(0,2).map(w=>w[0]).join('');
    tr.innerHTML='<td><div class="prospectcell"><span class="initials i-teal">'+hx(ini)+'</span><div><div class="cellmain">'+hx(r[0])+'</div><div class="cellsub"></div></div></div></td><td>'+hx(r[1])+'</td><td><span class="pill '+r[3]+'">'+r[2]+'</span></td><td>Dordrecht</td>'+leadCells(r[4],r[5],'Dordrecht')+'<td>'+r[6]+'</td><td><div class="rowicons"><button class="iconbtn" onclick="go(\'presentatie\')" title="Bedrijfspresentatie delen"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg></button></div></td>';
    tb.prepend(tr);});
  const ob=document.getElementById('offRows');
  if(ob&&!ob.querySelector('[data-calc]')){const tr=document.createElement('tr');tr.className='clickable';tr.dataset.status='Concept';tr.dataset.vestiging='Dordrecht';tr.dataset.calc=1;
    tr.innerHTML='<td><div class="prospectcell"><span class="initials i-teal">PF</span><div><div class="cellmain">PHI Factory B.V.</div><div class="cellsub">via calculatie CALC-2026-0014</div></div></div></td><td>OFF-2026-0051</td><td class="amount">€ 29.420</td><td><span class="pill p-gray">Concept</span></td><td>Dordrecht</td><td>02 nov 2026</td><td><div class="rowicons"></div></td>';
    tr.onclick=()=>{if(!OC_SLIDES.length)ocBuild();go('offerte-concept');};ob.prepend(tr);}
}
/* ===== Bedrijfspresentatie als voorbereiding (geen verzending) ===== */
Object.assign(presProspects,{'Drechtsteden Installatie B.V.':{aanhef:'',email:'',vestiging:'Dordrecht'},'Merwestad Zorg B.V.':{aanhef:'',email:'',vestiging:'Dordrecht'}});
presProspects['PHI Factory B.V.'].vestiging='Dordrecht';
function presFill(){const s=document.getElementById('presProspect');if(!s)return;const cur=presFill.done?s.value:'Sanitronics International';presFill.done=1;
  const names=Object.keys(presProspects).filter(n=>scoped(presProspects[n].vestiging));
  s.innerHTML=names.map(n=>'<option'+(n===cur?' selected':'')+'>'+hx(n)+'</option>').join('');
  document.getElementById('presScope').textContent=USER.scope==='vestiging'?'Prospects van vestiging '+USER.vestiging:'Prospects van alle vestigingen';
  updateMail();}
function updateMail(){
  const box=document.getElementById('mailBody');if(!box)return;
  const naam=document.getElementById('presProspect').value||'—',p=presProspects[naam]||{};
  const kern=kaart.kern.filter(i=>kaartSel.has(i.id)),aanv=kaart.aanvullend.filter(i=>kaartSel.has(i.id));
  const notes=(document.getElementById('presMsg').value||'').split('\n').map(l=>l.trim()).filter(Boolean);
  const calcMap={'k-acc':'Administratie en samenstellen per entiteit','k-fisc':'VPB- en IB-aangiften','k-sal':'Salarisverwerking (stroken)'};
  let b='<p><b>'+hx(naam)+'</b>'+(p.vestiging?' · vestiging '+hx(p.vestiging):'')+'</p>';
  b+='<h4>Calculatie (stap 3)</h4>'+(kern.length?kern.map(i=>'<div class="dienstlijn"><b>'+i.t+'</b> — '+calcMap[i.id]+' staat aan</div>').join(''):'<p style="color:var(--crimson)"><i>Kies minimaal één kerndienst.</i></p>');
  if(aanv.length)b+='<h4>Concept-offerte (stap 4)</h4>'+aanv.map(i=>'<div class="dienstlijn aanv"><b>'+i.t+'</b> — komt als dienstmodule in de offerte</div>').join('');
  if(notes.length)b+='<h4>Klantgesprek</h4><p style="font-size:12.5px">'+notes.length+' notitie'+(notes.length>1?'s':'')+' gaan naar pagina 1.1 van de offerte.</p>';
  b+='<p style="font-size:11.5px;color:var(--muted)">Er wordt nog niets naar de prospect verstuurd. Delen gebeurt vanuit Offertes, als beveiligde webpagina of als PDF.</p>';
  box.innerHTML=b;
}
function sendPresentatie(){presNaarCalc();}
var _pnc=presNaarCalc;presNaarCalc=function(){const n=(document.getElementById('presMsg').value||'').trim();_pnc();CALC.gesprek=n;};

/* ===== Delen met klant: webpagina of PDF ===== */
PORTAL.mode='web';PORTAL.pdf={onderwerp:'',bericht:'',verzonden:null};
function renderPortalMode(){
  const m=PORTAL.mode;
  document.getElementById('kpMode').innerHTML='<div class="card card-pad mb16"><div class="card-title" style="margin-bottom:12px"><span class="dot" style="background:var(--mint)"></span> Hoe deel je de offerte met '+hx(klantNaam())+'?</div><div class="grid-2" style="grid-template-columns:1fr 1fr;margin:0">'+
    [['web','Beveiligde webpagina','Persoonlijke klantomgeving met inlog. Doorklikken, video, vragen stellen en online akkoord. Je ziet wanneer de klant kijkt.','Aanbevolen'],['pdf','PDF per e-mail','De offerte als PDF-bijlage in een e-mail vanuit Opmaat. Voor klanten die liever een document ontvangen.','']].map(([k,t,s,tag])=>
    '<label class="svcitem'+(m===k?' sel':'')+'" style="margin:0;cursor:pointer"><input type="radio" name="kpm"'+(m===k?' checked':'')+' onchange="PORTAL.mode=\''+k+'\';renderPortal()"><div><div class="si-t">'+t+(tag?' <span class="pill p-mint" style="margin-left:6px">'+tag+'</span>':'')+'</div><div class="si-s">'+s+'</div></div></label>').join('')+'</div></div>';
}
var renderPortal=(function(web){return function(){renderPortalMode();if(PORTAL.mode==='web')web();else renderPdfShare();};})(renderPortal);
function renderPdfShare(){
  const K=klantNaam(),P=PORTAL,R=calcCompute(),pd=P.pdf;
  if(!pd.onderwerp)pd.onderwerp='Ons voorstel voor '+K;
  const inc=OC_SLIDES.filter(s=>OFF.inc[s.id]!==false&&!s.web).length;
  const aan=(P.contact||'').trim(),voor=aan?aan.split(' ')[0]:'';
  document.getElementById('kpBody').innerHTML='<div class="split"><div>'+
   '<div class="card mb16"><div class="fsection" style="border-bottom:none"><div class="fs-head"><div class="chip navy"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4h16v16H4z"/><polyline points="4 4 12 13 20 4"/></svg></div><div><div class="fs-title">E-mail met PDF</div><div class="fs-sub">Verstuurd namens '+hx(USER.naam)+', '+hx(USER.rol.toLowerCase())+(USER.scope==='vestiging'?' Visser &amp; Visser '+hx(USER.vestiging):'')+'</div></div></div>'+
   '<div class="frow"><div class="field"><label>Contactpersoon <span class="req">*</span></label><input value="'+hx(P.contact)+'" oninput="PORTAL.contact=this.value;renderPdfPreview()"></div><div class="field"><label>E-mailadres <span class="req">*</span></label><input type="email" value="'+hx(P.email)+'" oninput="PORTAL.email=this.value;renderPdfPreview()"></div></div>'+
   '<div class="frow single"><div class="field"><label>Onderwerp</label><input value="'+hx(pd.onderwerp)+'" oninput="PORTAL.pdf.onderwerp=this.value;renderPdfPreview()"></div></div>'+
   '<div class="frow single"><div class="field"><label>Persoonlijk bericht</label><textarea oninput="PORTAL.pdf.bericht=this.value;renderPdfPreview()" placeholder="Bijv. een verwijzing naar jullie gesprek van vorige week">'+hx(pd.bericht)+'</textarea></div></div>'+
   '<div class="cline"><span>Bijlage</span><span>Voorstel '+hx(K)+'.pdf · '+inc+' pagina\'s</span></div><div class="cline"><span>Niet in de PDF</span><span>persoonlijke video, online akkoord en leesinzicht</span></div>'+
   '</div><div class="formfoot"><span class="note">'+(pd.verzonden?'Verzonden op '+fmtD(pd.verzonden)+' naar '+hx(P.email):'Nog niet verzonden')+'</span><button class="btn btn-ghost" onclick="ocPrint()">PDF downloaden</button><button class="btn btn-mint" onclick="kpSendPdf()">Verstuur e-mail met PDF</button></div></div>'+
   '</div><div><div class="card-title" style="margin-bottom:10px"><span class="dot" style="background:var(--teal)"></span> Voorbeeld van de e-mail</div><div class="mailcard" id="kpPdfPrev"></div></div></div>';
  renderPdfPreview();
}
function renderPdfPreview(){
  const el=document.getElementById('kpPdfPrev');if(!el)return;
  const K=klantNaam(),P=PORTAL,R=calcCompute(),voor=(P.contact||'').trim().split(' ')[0];
  el.innerHTML='<div class="mail-meta"><span>Aan:</span> <b>'+hx(P.email||'—')+'</b></div><div class="mail-meta"><span>Onderwerp:</span> <b>'+hx(P.pdf.onderwerp)+'</b></div><div class="mail-body">'+
   '<p>Beste '+hx(voor||'…')+',</p><p>Zoals besproken stuur ik je hierbij ons voorstel voor '+hx(K)+'. Daarin lees je wat we van je hoorden, hoe wij ernaar kijken en wat we voorstellen, inclusief de investering van '+amt(R.jaar)+' per jaar.</p>'+
   (P.pdf.bericht.trim()?'<p class="pm">'+hx(P.pdf.bericht.trim()).replace(/\n/g,'<br>')+'</p>':'')+
   '<p style="font-size:11.5px;color:var(--muted)">&#128206; Bijlage: Voorstel '+hx(K)+' (pdf)</p><p>Ik licht het graag persoonlijk toe. Bel of mail me gerust.</p>'+
   '<p>Met vriendelijke groet,<br><b>'+hx(USER.naam)+'</b><br>'+hx(USER.rol)+(USER.scope==='vestiging'?' · Visser &amp; Visser '+hx(USER.vestiging):' · Visser &amp; Visser')+'</p></div>';
}
function kpSendPdf(){const P=PORTAL;
  if(!(P.contact||'').trim()||!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(P.email||'')){toast('Vul contactpersoon en een geldig e-mailadres in');return;}
  P.pdf.verzonden=new Date();pLog('Offerte als PDF verstuurd naar '+P.email);
  const row=document.querySelector('#offRows tr[data-calc]');if(row){row.dataset.status='Verzonden';row.querySelector('td:nth-child(4)').innerHTML='<span class="pill p-teal">Verzonden (pdf)</span>';}
  renderPdfShare();toast('E-mail met PDF verstuurd naar '+P.email);}
function sendOfferte(){if(!OC_SLIDES.length)ocBuild();go('klantportaal');renderPortal();}

/* ===== Deel 1: klantgesprek opnemen of importeren ===== */
const GS={dict:undefined,sample:undefined,rec:false,t0:0,timer:null,partial:'',busy:false,ctl:null};
(async()=>{try{if(window.claude&&claude.use){const [d,s]=await Promise.all([claude.use('dictation'),claude.use('sample')]);GS.dict=d;GS.sample=s;
  if(d){d.onPartial(({text})=>{GS.partial=text;gsLive();});d.onFinal(({text})=>{const cur=F('transcript');OFF.f.transcript=(cur?cur:'')+(cur?text:text.replace(/^\s+/,''));GS.partial='';gsSync();});
    d.onState(({state,reason})=>{GS.rec=state!=='idle';if(state==='idle'){clearInterval(GS.timer);if(reason&&!['stopped','viewer_stopped'].includes(reason))toast(gsReason(reason));if(F('transcript'))pLogSafe('Klantgesprek opgenomen ('+klantNaam()+')');}gsButtons();});}
}else{GS.dict=null;GS.sample=null;}}catch(e){GS.dict=null;GS.sample=null;}gsButtons();})();
function pLogSafe(t){try{AUDIT.unshift({d:new Date(),wie:USER.naam,wat:t});}catch(e){}}
function gsReason(r){return {hidden:'Opname gepauzeerd: het venster was niet zichtbaar. Start opnieuw om verder te gaan.',time_limit:'Opname gestopt na 60 minuten. Start opnieuw om verder te gaan.',not_granted:'De microfoon is niet toegestaan voor deze pagina.',unavailable:'Opnemen is hier niet beschikbaar.',rate_limited:'Even te druk, probeer het zo opnieuw.',dismissed:'Toestemming voor de microfoon is niet gegeven.'}[r]||'De opname is onderbroken. Wat al is vastgelegd, blijft staan.';}
function gsCard(){
  const t=F('transcript'),src=F('transcript_bron');
  return '<div class="card gs-card" id="gsCard"><div class="fsection" style="border-bottom:none"><div class="fs-head"><div class="chip crimson"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/></svg></div><div><div class="fs-title">Klantgesprek vastleggen</div><div class="fs-sub">Neem het gesprek op of importeer een transcript; daarna vult Claude deel 1 voor je in</div></div></div>'+
   '<div class="gs-acts"><label class="checkline" style="margin:0"><input type="checkbox" id="gsOk"'+(F('gs_toestemming')?' checked':'')+' onchange="OFF.f.gs_toestemming=this.checked?\'1\':\'\';gsButtons()"> De klant heeft toestemming gegeven voor de opname</label></div>'+
   '<div class="gs-acts"><button class="btn btn-primary" id="gsRec" onclick="gsToggle()"></button><span class="gs-time" id="gsTime"></span>'+
   '<label class="btn btn-ghost" style="cursor:pointer"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg> Importeer transcript<input type="file" accept=".txt,.vtt,.srt,.md,.docx,text/plain" onchange="gsImport(this)" hidden></label>'+
   '<span class="chint" id="gsNote" style="margin:0"></span></div>'+
   '<div class="field" style="margin-top:12px"><label>Transcript'+(src?' <span class="pill p-gray" style="margin-left:6px">'+hx(src)+'</span>':'')+'</label><textarea id="gsText" style="min-height:120px" placeholder="Het transcript verschijnt hier tijdens de opname. Je kunt ook tekst plakken of aanvullen." oninput="OFF.f.transcript=this.value;gsButtons()">'+hx(t)+'</textarea><div class="hint gs-live" id="gsLive"></div></div>'+
   '<div class="gs-acts"><button class="btn btn-mint" id="gsRun" onclick="gsVerwerk()"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 16.8l-6.2 4.5 2.4-7.4L2 9.4h7.6z"/></svg> Verwerk tot deel 1</button><button class="btn btn-ghost" id="gsStop" onclick="GS.ctl&&GS.ctl.abort()" style="display:none">Stop</button><span class="chint" id="gsOut" style="margin:0"></span></div>'+
   '<div class="chint">Vult in: kerngedachte en samenvatting (1.1), onze blik (1.2) en het vertrekpunt nu en straks (1.4). Bestaande teksten worden alleen overschreven na bevestiging. Controleer alles voordat je de pagina\'s als gereviewd markeert.</div>'+
   '</div></div>';
}
function gsButtons(){
  const r=document.getElementById('gsRec');if(!r)return;
  const ok=!!F('gs_toestemming');
  if(GS.dict===null){r.style.display='none';}
  else{r.style.display='';r.disabled=!ok&&!GS.rec;r.innerHTML=GS.rec?'<span class="gs-dot"></span> Stop opname':'<svg viewBox="0 0 24 24" fill="currentColor" stroke="none"><circle cx="12" cy="12" r="6"/></svg> Start opname gesprek';r.classList.toggle('gs-on',GS.rec);}
  const n=document.getElementById('gsNote');
  if(n)n.textContent=GS.dict===null?'Opnemen kan in Chrome of Edge en in de Claude desktop-app; importeren werkt overal.':(GS.dict===undefined?'Opname wordt geladen…':(!ok&&!GS.rec?'Vink eerst de toestemming van de klant aan.':''));
  const run=document.getElementById('gsRun');
  if(run){run.style.display=GS.sample===null?'none':'';run.disabled=GS.busy||!(F('transcript')||'').trim();}
  const o=document.getElementById('gsOut');if(o&&GS.sample===null&&!GS.busy)o.textContent='Automatisch verwerken is in deze weergave niet beschikbaar; vul deel 1 handmatig in op basis van het transcript.';
}
function gsLive(){const l=document.getElementById('gsLive');if(l)l.textContent=GS.partial?'… '+GS.partial:'';}
function gsSync(){const t=document.getElementById('gsText');if(t&&document.activeElement!==t){t.value=F('transcript');t.scrollTop=t.scrollHeight;}gsLive();gsButtons();}
function gsToggle(){
  const d=GS.dict;if(!d)return;
  if(GS.rec){d.stop().catch(()=>{});return;}
  if(!F('gs_toestemming')){toast('Vink eerst de toestemming van de klant aan');return;}
  OFF.f.transcript_bron='Opname '+new Date().toLocaleDateString('nl-NL');
  d.start({language:'nl'}).then(()=>{GS.t0=Date.now();clearInterval(GS.timer);GS.timer=setInterval(()=>{const s=Math.floor((Date.now()-GS.t0)/1000),e=document.getElementById('gsTime');if(e)e.textContent=String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');},500);})
   .catch(e=>{if(e&&e.code==='not_granted')toast('Geen toegang tot de microfoon; importeer of plak het transcript');else if(e&&e.code==='unavailable'){GS.dict=null;toast('Opnemen is hier niet beschikbaar');}else if(e&&e.code!=='stopped')toast(gsReason(e&&e.code));gsButtons();});
}
async function gsImport(el){
  const f=el.files[0];if(!f)return;el.value='';
  try{let t;
    if(/\.docx$/i.test(f.name))t=await docxText(f);
    else{t=await f.text();if(/\.(vtt|srt)$/i.test(f.name)||/^WEBVTT/.test(t))t=subText(t);}
    t=(t||'').trim();if(!t){toast('Geen tekst gevonden in '+f.name);return;}
    if((F('transcript')||'').trim()&&!confirm('Het huidige transcript vervangen door '+f.name+'?'))return;
    OFF.f.transcript=t;OFF.f.transcript_bron='Import: '+f.name;renderOC();pLogSafe('Transcript geïmporteerd ('+f.name+')');toast('Transcript geïmporteerd: '+t.split(/\s+/).length+' woorden');
  }catch(e){toast('Dit bestand kon niet worden gelezen. Gebruik .txt, .vtt, .srt of .docx.');}
}
function subText(t){
  const out=[];let last='';
  t.replace(/\r/g,'').split('\n').forEach(l=>{l=l.trim();if(!l||/^WEBVTT/.test(l)||/^NOTE\b/.test(l)||/^\d+$/.test(l)||/-->/.test(l)||/^[0-9a-f-]{20,}(\/\d+-\d+)?$/i.test(l))return;
    const m=l.match(/^<v\s+([^>]+)>(.*?)(<\/v>)?$/);let who='',txt=l;if(m){who=m[1].trim();txt=m[2];}
    txt=txt.replace(/<[^>]+>/g,'').trim();if(!txt)return;
    if(who&&who===last)out[out.length-1]+=' '+txt;else{out.push((who?who+': ':'')+txt);last=who;}});
  return out.join('\n');
}
async function docxText(file){
  const buf=new Uint8Array(await file.arrayBuffer()),dv=new DataView(buf.buffer);
  let e=buf.length-22;while(e>=0&&dv.getUint32(e,true)!==0x06054b50)e--;if(e<0)throw 0;
  let p=dv.getUint32(e+16,true);const n=dv.getUint16(e+10,true);
  for(let i=0;i<n;i++){const method=dv.getUint16(p+10,true),csize=dv.getUint32(p+20,true),nl=dv.getUint16(p+28,true),xl=dv.getUint16(p+30,true),cl=dv.getUint16(p+32,true),off=dv.getUint32(p+42,true);
    const name=new TextDecoder().decode(buf.subarray(p+46,p+46+nl));
    if(name==='word/document.xml'){const lnl=dv.getUint16(off+26,true),lxl=dv.getUint16(off+28,true),start=off+30+lnl+lxl,data=buf.subarray(start,start+csize);
      let xml;if(method===0)xml=new TextDecoder().decode(data);else{const s=new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'));xml=await new Response(s).text();}
      const doc=new DOMParser().parseFromString(xml,'application/xml');
      return [...doc.getElementsByTagNameNS('*','p')].map(par=>[...par.getElementsByTagNameNS('*','t')].map(t=>t.textContent).join('')).filter(s=>s.trim()).join('\n');}
    p+=46+nl+xl+cl;}
  throw 0;
}
async function gsVerwerk(){
  const s=GS.sample,t=(F('transcript')||'').trim();if(!s||!t)return;
  const keys=['k_kern','k_samenv','k12_titel','k12_tekst','k14_nu','k14_straks'];
  const D={k12_titel:'Wat wij zien: ruimte om vooruit te sturen',k14_titel:'Van waar je nu staat naar waar je naartoe wilt'};
  const filled=keys.filter(k=>(F(k)||'').trim()&&F(k)!==D[k]);
  if(filled.length&&!confirm('Deel 1 bevat al tekst ('+filled.length+' velden). Overschrijven met de uitkomst uit het gesprek?'))return;
  GS.busy=true;GS.ctl=new AbortController();gsButtons();
  const o=document.getElementById('gsOut'),st=document.getElementById('gsStop');if(o)o.textContent='Claude leest het gesprek…';if(st)st.style.display='';
  const prompt='Je bent een ervaren relatiebeheerder bij Visser & Visser, een accountants- en advieskantoor dat zich positioneert als "platform voor ondernemers" (pijlers: Cijfers & Inzicht, Strategie & Groei, Mens & Organisatie, Technologie & Transformatie). Hieronder staat het transcript (of de notities) van een kennismakingsgesprek met de prospect "'+klantNaam()+'". Schrijf op basis daarvan deel 1 "Visie" van onze offerte, in het Nederlands, in de je-vorm richting de ondernemer, warm en concreet, zonder jargon. Verzin geen feiten die niet in het gesprek staan.\n\n'+
    'Antwoord met alleen een JSON-object met precies deze velden:\n'+
    '{"k_kern": "de kerngedachte van de klant in één zin, bij voorkeur in de eigen woorden van de klant (citaat, zonder aanhalingstekens)",\n "k_samenv": "3 tot 5 korte punten van wat de klant vertelde, één per regel, gescheiden door \\n, zonder opsommingstekens",\n "k12_titel": "een korte kop (max 8 woorden) over wat wij tussen de regels door zien",\n "k12_tekst": "2-4 zinnen over de onbewuste behoefte die wij in het gesprek herkennen",\n "k14_nu": "2-3 zinnen over waar de onderneming nu staat",\n "k14_straks": "2-3 zinnen over waar de ondernemer naartoe wil"}\n\nTranscript:\n"""\n'+t.slice(0,60000)+'\n"""';
  try{
    const r=await s.json(prompt,{signal:GS.ctl.signal});
    let n=0;keys.forEach(k=>{if(r&&typeof r[k]==='string'&&r[k].trim()){OFF.f[k]=r[k].trim().replace(/^[-•*]\s*/gm,'');OFF.rev[k==='k_kern'||k==='k_samenv'?'k11':k.startsWith('k12')?'k12':'k14']=false;n++;}});
    if(!n)throw {code:'empty_completion'};
    pLogSafe('Deel 1 ingevuld vanuit klantgesprek ('+klantNaam()+')');
    GS.busy=false;renderOC();toast('Deel 1 is ingevuld vanuit het gesprek — controleer 1.1, 1.2 en 1.4');
    const out=document.getElementById('gsOut');if(out)out.textContent='Ingevuld: '+n+' velden. Controleer en pas aan waar nodig.';
    setTimeout(()=>{const r1=document.getElementById('row-k11');if(r1)r1.scrollIntoView({behavior:'smooth',block:'center'});},80);
  }catch(e){
    GS.busy=false;const out=document.getElementById('gsOut');
    const msg={cancelled:'Gestopt.',not_granted:'Claude is niet toegestaan voor deze pagina; vul deel 1 handmatig in.',sampling_disabled:'Claude is niet beschikbaar voor dit account.',rate_limited:'Even te druk; probeer het later opnieuw.',prompt_too_large:'Het transcript is te lang; kort het in en probeer opnieuw.',invalid_json:'Het antwoord kon niet worden verwerkt; probeer het opnieuw.',refused:'Dit transcript kon niet worden verwerkt.'}[e&&e.code]||'Verwerken is niet gelukt; probeer het opnieuw.';
    if(out)out.textContent=msg;if(e&&['not_granted','sampling_disabled'].includes(e.code))GS.sample=null;
  }finally{GS.busy=false;GS.ctl=null;const st2=document.getElementById('gsStop');if(st2)st2.style.display='none';gsButtons();}
}

/* ===== Vrije pagina's, merkverhaal-pagina's en volgorde (VV020) ===== */
const NUMW=['nul','één','twee','drie','vier','vijf','zes','zeven','acht','negen','tien'];
function tok(s){if(!s||s.indexOf('{{')<0)return s;const R=calcCompute();
  return s.replace(/\{\{samenstellen\}\}/g,R.sam.map(x=>'- '+x.e.naam+(x.e.type==='holding'&&R.sam.length>1?' incl. consolidatie':'')+' '+amt(x.f)).join('\n'))
   .replace(/\{\{sam_totaal\}\}/g,amt(R.samTot)).replace(/\{\{aantal_sam\}\}/g,NUMW[R.sam.length]||R.sam.length)
   .replace(/\{\{vpb_totaal\}\}/g,amt(R.vpbTot)).replace(/\{\{jaar_totaal\}\}/g,amt(R.jaar)).replace(/\{\{eenmalig\}\}/g,amt(R.een.netto));}
function TX(k,ph){const raw=tok(F(k)||'').trim();if(!raw)return ph?'<p><span class="ph">'+hx(ph)+'</span></p>':'';
  const ls=raw.split('\n');if(ls.filter(l=>l.trim()).every(l=>/^\s*[-•]/.test(l)))return '<ul class="ar">'+ls.filter(l=>l.trim()).map(l=>'<li>'+hx(l.replace(/^\s*[-•]\s*/,''))+'</li>').join('')+'</ul>';
  return raw.split(/\n\s*\n/).map(p=>'<p>'+hx(p).replace(/\n/g,'<br>')+'</p>').join('');}
function TL(k,ph){const v=(F(k)||'').trim();return v?hx(v).replace(/\n/g,'<br>'):(ph?'<span class="ph">'+hx(ph)+'</span>':'');}
const STIJL=[['licht','Licht'],['donker','Donker']];
const LAYOUTS={
 statement:{t:'Statement (donker, groot)',cls:()=> 'dark',f:[['tag','Label'],['titel','Titel','area'],['tekst','Tekst','area'],['persoon','Foto','sel',null,[['','Geen'],['1','Duo (Deel 1)'],['2','Vrouw (Deel 2)'],['3','Man (Deel 3)']]]],
  r:(c,K)=>{const p=PERSONS[+F(K+'persoon')];return (p?'<img class="person'+(p.m?' m':'')+'" src="'+VVA[p.src]+'" style="left:'+cq(p.l)+';top:'+cq(p.t)+';width:'+cq(p.w)+'">':'')+'<div class="sl-in">'+(F(K+'tag')?'<div class="sl-tag">'+hx(F(K+'tag'))+'</div>':'')+'<h2 style="max-width:50cqw">'+TL(K+'titel','Titel')+'</h2><div class="st-p" style="max-width:42cqw">'+TX(K+'tekst')+'</div></div>';}},
 tekst2:{t:'Tekst in twee kolommen',f:[['stijl','Stijl','sel',null,STIJL],['tag','Label'],['titel','Titel (optioneel)','area'],['links','Linkerkolom (vet)','area'],['rechts_kop','Kop rechterkolom'],['rechts','Rechterkolom','area']],
  r:(c,K)=>'<div class="sl-in">'+(F(K+'tag')?'<div class="sl-tag">'+hx(F(K+'tag'))+'</div>':'')+(F(K+'titel')?'<h2 style="max-width:62cqw">'+TL(K+'titel')+'</h2>':'')+'<div style="position:relative"><div class="c1 lead2">'+TX(K+'links','Linkerkolom')+'</div><div class="c2">'+(F(K+'rechts_kop')?'<h3>'+hx(F(K+'rechts_kop'))+'</h3>':'')+'<div class="sm">'+TX(K+'rechts','Rechterkolom')+'</div></div></div></div>'},
 kol3:{t:'Drie kolommen met balk',f:[['stijl','Stijl','sel',null,STIJL],['tag','Label'],['titel','Titel','area'],['sub','Ondertitel (cursief)','area'],['k1','Kolom 1 — kop'],['t1','Kolom 1 — tekst','area','Regels die met - beginnen worden een opsomming.'],['k2','Kolom 2 — kop'],['t2','Kolom 2 — tekst','area'],['k3','Kolom 3 — kop'],['t3','Kolom 3 — tekst','area'],['bl','Balk — label'],['bt','Balk — tekst','area'],['bk','Balk — kleur','sel',null,[['navy','Donkerblauw'],['mint','Groen']]]],
  r:(c,K)=>'<div class="sl-in">'+(F(K+'tag')?'<div class="sl-tag">'+hx(F(K+'tag'))+'</div>':'')+'<h2 class="hc">'+TL(K+'titel','Titel')+'</h2>'+(F(K+'sub')?'<div class="subi">'+TL(K+'sub')+'</div>':'')+'<div class="k3">'+[1,2,3].map(i=>'<div><h3>'+TL(K+'k'+i,'Kop')+'</h3><div class="sm">'+TX(K+'t'+i,'Tekst')+'</div></div>').join('')+'</div>'+bannerH(K)+'</div>'},
 lijst2:{t:'Twee opsommingen met balk',f:[['stijl','Stijl','sel',null,STIJL],['tag','Label'],['titel','Titel','area'],['sub','Ondertitel (cursief)','area'],['lk','Links — kop'],['lt','Links — punten','area','Eén punt per regel, beginnend met -. Gebruik {{samenstellen}} voor de prijzen per entiteit uit de calculatie.'],['rk','Rechts — kop'],['rt','Rechts — punten','area'],['bl','Balk — label'],['bt','Balk — tekst','area'],['bk','Balk — kleur','sel',null,[['navy','Donkerblauw'],['mint','Groen']]]],
  r:(c,K)=>'<div class="sl-in">'+(F(K+'tag')?'<div class="sl-tag">'+hx(F(K+'tag'))+'</div>':'')+'<h2 class="hc">'+TL(K+'titel','Titel')+'</h2>'+(F(K+'sub')?'<div class="subi">'+TL(K+'sub')+'</div>':'')+'<div class="k2">'+['l','r'].map(s=>'<div>'+(F(K+s+'k')?'<h3>'+hx(F(K+s+'k'))+'</h3>':'')+'<div class="sm">'+TX(K+s+'t','Punten')+'</div></div>').join('')+'</div>'+bannerH(K)+'</div>'},
 tegels:{t:'Tegels (tot 6) in een kaart',f:[['stijl','Stijl','sel',null,STIJL],['tag','Label'],['titel','Titel','area'],['sub','Ondertitel (cursief)','area'],['tegels','Tegels','area','Eén tegel per regel: Kop | tekst']],
  r:(c,K)=>'<div class="sl-in">'+(F(K+'tag')?'<div class="sl-tag">'+hx(F(K+'tag'))+'</div>':'')+'<h2 class="hc">'+TL(K+'titel','Titel')+'</h2>'+(F(K+'sub')?'<div class="subi">'+TL(K+'sub')+'</div>':'')+'<div class="tg6">'+((F(K+'tegels')||'').split('\n').filter(l=>l.trim()).slice(0,6).map(l=>{const [a,b]=l.split('|');return '<div><h4>→ '+hx((a||'').trim())+'</h4><p>'+hx((b||'').trim())+'</p></div>';}).join('')||'<div><p><span class="ph">Kop | tekst</span></p></div>')+'</div></div>'},
 tabel:{t:'Tabel',f:[['stijl','Stijl','sel',null,STIJL],['tag','Label'],['titel','Titel','area'],['sub','Ondertitel (cursief)','area'],['tabel','Tabel','area','Eén rij per regel, kolommen gescheiden door |. De eerste regel is de kop.']],
  r:(c,K)=>{const rows=(F(K+'tabel')||'').split('\n').filter(l=>l.trim()).map(l=>l.split('|').map(x=>x.trim()));
   return '<div class="sl-in">'+(F(K+'tag')?'<div class="sl-tag">'+hx(F(K+'tag'))+'</div>':'')+'<h2 class="hc">'+TL(K+'titel','Titel')+'</h2>'+(F(K+'sub')?'<div class="subi">'+TL(K+'sub')+'</div>':'')+'<table class="vt">'+(rows.length?'<thead><tr>'+rows[0].map(x=>'<th>'+hx(x)+'</th>').join('')+'</tr></thead><tbody>'+rows.slice(1).map(r=>'<tr>'+r.map(x=>'<td>'+hx(x)+'</td>').join('')+'</tr>').join('')+'</tbody>':'<tr><td class="ph">Kolom | Kolom</td></tr>')+'</table></div>';}},
 fasen:{t:'Roadmap in drie fasen',cls:()=>'dark',f:[['tag','Label'],['titel','Titel','area'],['sub','Ondertitel (cursief)','area']].concat(...[1,2,3].map(i=>[['f'+i+'l','Fase '+i+' — label'],['f'+i+'t','Fase '+i+' — titel'],['f'+i+'s','Fase '+i+' — ondertitel'],['f'+i+'i','Fase '+i+' — onderdelen','area','Eén per regel, beginnend met -'],['f'+i+'m','Fase '+i+' — motto'],['f'+i+'a','Fase '+i+' — activiteit']])).concat([['chips','Resultaten (gescheiden door komma)']]),
  r:(c,K)=>'<div class="sl-in">'+(F(K+'tag')?'<div class="sl-tag">'+hx(F(K+'tag'))+'</div>':'')+'<h2 class="hc">'+TL(K+'titel','Titel')+'</h2>'+(F(K+'sub')?'<div class="subi">'+TL(K+'sub')+'</div>':'')+
   '<div class="fz">'+[1,2,3].map(i=>'<div><div class="fl">'+TL(K+'f'+i+'l','Fase')+'</div><div class="ft ser">'+TL(K+'f'+i+'t','Titel')+'</div><div class="fs">'+TL(K+'f'+i+'s')+'</div></div>').join('')+'</div><div class="fbar"></div>'+
   '<div class="fz fi">'+[1,2,3].map(i=>'<div>'+TX(K+'f'+i+'i')+(F(K+'f'+i+'m')?'<div class="fm">'+TL(K+'f'+i+'m')+'</div>':'')+'</div>').join('')+'</div>'+
   '<div class="fz fa">'+[1,2,3].map(i=>'<div>'+TL(K+'f'+i+'a')+'</div>').join('')+'</div>'+
   (F(K+'chips')?'<div class="fch">'+F(K+'chips').split(',').map(x=>'<span>'+hx(x.trim())+'</span>').join('')+'</div>':'')+'</div>'},
 beeld:{t:'Tekst met beeld rechts',f:[['stijl','Stijl','sel',null,STIJL],['tag','Label'],['titel','Titel','area'],['lead','Introductie','area'],['kop2','Tussenkop'],['tekst2','Tekst','area'],['foto','Beeld','img']],
  r:(c,K)=>{const im=img(K+'foto');return '<div class="sl-in">'+(F(K+'tag')?'<div class="sl-tag">'+hx(F(K+'tag'))+'</div>':'')+'<div style="position:relative;width:42cqw"><h2>'+TL(K+'titel','Titel')+'</h2>'+(F(K+'lead')?'<div class="lead3">'+TX(K+'lead')+'</div>':'')+(F(K+'kop2')?'<h3 style="margin-top:2cqw">'+hx(F(K+'kop2'))+'</h3>':'')+'<div class="sm">'+TX(K+'tekst2')+'</div></div><div class="bimg">'+(im?'<img src="'+im+'">':'<span>Upload een beeld</span>')+'</div></div>';}}
};
function bannerH(K){const t=F(K+'bt');if(!t)return '';return '<div class="bnr'+(F(K+'bk')==='mint'?' mint':'')+'">'+(F(K+'bl')?'<b>'+hx(F(K+'bl'))+'</b>':'')+'<span>'+hx(tok(t)).replace(/\n/g,'<br>')+'</span></div>';}
function ocCustomSlides(){
  return (OFF.custom||[]).map(c=>{const L=LAYOUTS[c.lay],K='c_'+c.id+'_';
    const cls=L.cls?L.cls():(F(K+'stijl')==='donker'?'dark':'light');
    return {id:c.id,deel:c.deel,n:'',t:(F(K+'tag')||L.t)+(F(K+'titel')?' — '+F(K+'titel').split('\n')[0].slice(0,40):''),custom:c,cls,toc:F(K+'toc'),notoc:!F(K+'toc'),
      auto:null,html:()=>L.r(c,K),fields:[[K+'toc','Label in de inhoudsopgave (leeg = niet tonen)']].concat(L.f.map(f=>[K+f[0]].concat(f.slice(1))))};});
}
function ocBrandSlides(IN){
  const card=(i,t,s)=>'<div>'+CARD_IC[i]+'<h4 style="font-size:1.25cqw;line-height:2.08cqw">'+t+'</h4><p>'+s+'</p></div>';
  const P3=PERSONS[3];
  return [
   {id:'b_keuzes',deel:1,n:'',t:'Merkverhaal: keuzes maken',toc:'Uitleg',cls:'dark',brand:true,auto:'Vaste pagina uit het merkverhaal.',after:'k12',
    html:()=>'<img class="person m" src="'+VVA.p17+'" style="left:'+cq(P3.l+200)+';top:'+cq(P3.t-20)+';width:'+cq(P3.w)+'"><div class="big15 ser">15%</div>'+IN('<h2 style="max-width:44cqw">Als ondernemer moet<br>je continu keuzes maken.</h2><p class="stp" style="max-width:38cqw;font-size:1.3cqw;line-height:2.08cqw;font-weight:600">Ga je gas geven of juist even vaart minderen? Moet je aanhaken op ontwikkelingen of je juist voorbereiden op onzekerheden? Hoe voorkom je dat je rondjes blijft draaien of een afslag mist?</p>')},
   {id:'b_groei',deel:1,n:'',t:'Merkverhaal: groei vraagt keuzes',notoc:true,cls:'dark',brand:true,auto:'Vaste pagina uit het merkverhaal.',after:'b_keuzes',
    html:()=>IN('<h2 style="max-width:50cqw">Groei, verandering en nieuwe<br>mogelijkheden vragen keuzes.</h2><p style="max-width:44cqw;font-size:1.3cqw;line-height:2.08cqw;font-weight:600">Maar niet alle keuzes kun je maken op basis van een goed gevoel. Je wilt zeker weten waar je op stuurt, vooruit kunnen kijken en grip houden op de zaak.</p>')},
   {id:'b_data',deel:1,n:'',t:'Merkverhaal: cijfers en data',notoc:true,cls:'dark',brand:true,auto:'Vaste pagina uit het merkverhaal.',after:'b_groei',
    html:()=>IN('<h2 style="max-width:50cqw">Wij zetten cijfers en data in<br>als bron van inzicht.</h2><div class="st-p" style="max-width:44cqw"><p>Niet om terug te kijken, maar als onderbouwing bij de keuzes die je moet gaan maken.</p><p>Met het platform voor ondernemerschap helpen wij ondernemers om de juiste keuzes te maken. We verbinden inzichten aan inspiratie, kennis en de juiste specialisten die nodig zijn. Zodat je beter ziet wat er speelt, bewuster kiest en met de juiste onderbouwing je bedrijf vooruit helpt.</p></div>')},
   {id:'b_fase',deel:1,n:'',t:'Merkverhaal: elke fase van je reis',notoc:true,cls:'dark',brand:true,auto:'Vaste pagina uit het merkverhaal.',after:'k13',
    html:()=>IN('<div class="sl-tag">Platform voor ondernemers</div><h2>Afgestemd op elke<br>fase van jouw reis.</h2><div class="st-p" style="max-width:36cqw"><p>De ontwikkeling van je bedrijf staat nooit stil. En de rol die jij als ondernemer inneemt is ook niet statisch. Het vraagt continu scherpte om de gemaakte plannen en de wijzigende omstandigheden op elkaar af te stemmen.</p><p>Met ons platform zijn wij in staat om volledig op maat mee te bewegen. Wat jouw volgende fase, stap of keuzemoment ook is. Met het platform voor ondernemers kom je altijd vooruit.</p></div><div class="tri4">'+VVA.icons.join('')+'</div>')},
   {id:'b_kracht',deel:1,n:'',t:'Merkverhaal: kracht van het platform',notoc:true,cls:'dark',brand:true,auto:'Vaste pagina uit het merkverhaal.',after:'b_fase',
    html:()=>IN('<h2>De kracht van een<br>platform voor ondernemers.</h2><div class="cards4" style="color:var(--n);margin-top:6.5cqw;padding:3cqw;border-radius:1.6cqw;gap:2.6cqw">'+card(0,'Altijd een vast aanspreekpunt','Iemand die jouw onderneming kent en de juiste expertise verbindt aan jouw vraagstukken.')+card(1,'Breed netwerk van specialisten','Van accountancy tot strategie, HR en digitalisering, alles binnen één platform.')+card(2,'Community van ondernemers','Leer van ondernemers die tegen dezelfde uitdagingen aanlopen als jij.')+card(3,'Academy voor ontwikkeling','Praktische kennis, events en inspiratie om als ondernemer en organisatie te groeien.')+'</div>')},
   {id:'b_cijfers',deel:1,n:'',t:'Merkverhaal: V&V in cijfers',notoc:true,cls:'dark',brand:true,after:'b_kracht',auto:'Vaste pagina; cijfers centraal te beheren.',
    fields:[['cijfer_groei','Omzetgroei'],['cijfer_groei_l','Toelichting omzetgroei'],['cijfer_top','Positie Top 50'],['cijfer_vest','Vestigingen'],['cijfer_mw','Medewerkers'],['cijfer_bw','Beste werkgever']],
    html:()=>{const ic=['<path d="M3 20h18M4 16l5-6 4 3 7-8" fill="none" stroke="currentColor" stroke-width="1.4"/>','<path d="M4 21V5l7-2v18M11 21V9h9v12M7 8h1M7 12h1M7 16h1M14 13h1M17 13h1M14 17h1M17 17h1" fill="none" stroke="currentColor" stroke-width="1.4"/>','<g fill="none" stroke="currentColor" stroke-width="1.4"><circle cx="12" cy="8" r="3.4"/><path d="M5 21a7 7 0 0 1 14 0"/><circle cx="4.5" cy="9.5" r="2.2"/><circle cx="19.5" cy="9.5" r="2.2"/></g>','<g fill="none" stroke="currentColor" stroke-width="1.4"><path d="M12 2l2.6 2 3.2-.4 1 3.1 2.8 1.6-1 3.1 1 3.1-2.8 1.6-1 3.1-3.2-.4L12 22l-2.6-2-3.2.4-1-3.1-2.8-1.6 1-3.1-1-3.1 2.8-1.6 1-3.1 3.2.4z"/><path d="M8.5 12l2.5 2.5 4.5-5"/></g>','<path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4M12 14v4M8 21h8" fill="none" stroke="currentColor" stroke-width="1.4"/>'];
      const t=(i,v,l,big)=>'<div class="st'+(big?' big':'')+'"><svg viewBox="0 0 24 24">'+ic[i]+'</svg><div><b>'+hx(v)+'</b><span>'+hx(l)+'</span></div></div>';
      return IN('<h2>Visser &amp; Visser in cijfers.</h2><div class="st5">'+t(0,F('cijfer_groei'),F('cijfer_groei_l'))+t(2,F('cijfer_mw'),'Medewerkers bij Visser & Visser',1)+t(3,'Nr. '+F('cijfer_top'),'In Top 50 accountancykantoren')+t(1,F('cijfer_vest'),'Vestigingen')+t(4,F('cijfer_bw'),'Beste werkgever')+'</div>');}}
  ];
}
function ocArrange(S,IN){
  // varianten op standaardpagina's
  const k11=S.find(s=>s.id==='k11');
  if(k11){k11.fields.unshift(['k11_stijl','Opmaak','sel',null,[['citaat','Citaat (licht)'],['debriefing','Debriefing (donker)']]]);
    if(F('k11_stijl')==='debriefing'){k11.cls='dark';k11.toc='Debriefing';k11.t='Debriefing';
      k11.html=()=>IN('<div class="sl-tag">Debriefing</div><div style="position:relative"><div class="c1 debr">'+TX('k_kern','Wie is de klant, in een paar zinnen')+'</div><div class="c2"><h3>Debriefing</h3><div class="sm">'+TX('k_samenv','Wat speelt er en wat is de vraag?')+'</div></div></div>');
      k11.fields.forEach(f=>{if(f[0]==='k_kern'){f[1]='Over de klant (linkerkolom)';f[3]='Wie is de klant: activiteiten, omvang, ambitie.';}if(f[0]==='k_samenv'){f[1]='Debriefing (rechterkolom)';f[3]='Wat de klant vertelde en wat de vraag is.';}});}}
  const k12=S.find(s=>s.id==='k12');
  if(k12){k12.fields.unshift(['k12_stijl','Opmaak','sel',null,[['standaard','Standaard (licht)'],['visie','Visie (donker, twee kolommen)']]]);
    if(F('k12_stijl')==='visie'){k12.cls='dark';k12.toc='Visie';k12.t='Visie';
      k12.html=()=>IN('<div class="sl-tag">Visie</div><h2 style="max-width:62cqw">'+TL('k12_titel','Kop')+'</h2><div style="position:relative"><div class="c1 lead2">'+TX('k12_lead','Onze kernboodschap')+'</div><div class="c2"><div class="sm">'+TX('k12_tekst','Toelichting')+'</div></div></div>');
      k12.fields.splice(2,0,['k12_lead','Linkerkolom (vet)','area']);}}
  const k13=S.find(s=>s.id==='k13');
  if(k13){const base=k13.html;k13.fields=[['k13_tag','Label'],['k13_titel','Titel','area']];
    k13.html=()=>base().replace('<div class="sl-tag">Platform voor ondernemers</div>',F('k13_tag')?'<div class="sl-tag">'+hx(F('k13_tag'))+'</div>':'').replace('Helpt je sturen op cijfers,<br>strategie en groei',TL('k13_titel','Titel'));}
  // inhoud zonder bijlage als voorwaarden niet zijn opgenomen
  const ih=S.find(s=>s.id==='inhoud');if(ih){const b=ih.html;ih.html=()=>{let x=b();if(OFF.inc.vw===false)x=x.replace(/<div class="bl"[\s\S]*?<\/div><\/div>/,'');return x;};}
  // merkverhaal invoegen
  ocBrandSlides(IN).forEach(b=>{const i=S.findIndex(s=>s.id===b.after);S.splice(i<0?S.length:i+1,0,b);});
  ocCustomSlides().forEach(c=>S.push(c));
  const nat=new Map(S.map((s,i)=>[s.id,i])),ord=OFF.order||[];
  const key=s=>{const i=ord.indexOf(s.id);return i<0?100000+nat.get(s.id):i;};
  S.sort((a,b)=>a.deel-b.deel||key(a)-key(b));
  return S;
}
function ocMove(id,dir){const ids=OC_SLIDES.map(s=>s.id),i=ids.indexOf(id),j=i+dir;
  if(j<0||j>=ids.length||OC_SLIDES[j].deel!==OC_SLIDES[i].deel){toast('Deze pagina staat al aan het '+(dir<0?'begin':'eind')+' van dit deel');return;}
  [ids[i],ids[j]]=[ids[j],ids[i]];OFF.order=ids;renderOC();
  setTimeout(()=>{const r=document.getElementById('row-'+id);if(r)r.scrollIntoView({block:'center'});},30);}
function ocAddPage(){const d=+document.getElementById('ocNewDeel').value,l=document.getElementById('ocNewLay').value,id='c'+nid();
  OFF.custom=OFF.custom||[];OFF.custom.push({id,deel:d,lay:l});OFF.f['c_'+id+'_titel']='Nieuwe pagina';
  renderOC();setTimeout(()=>{const r=document.getElementById('row-'+id);if(r)r.scrollIntoView({behavior:'smooth',block:'center'});},50);toast('Vrije pagina toegevoegd aan deel '+d);}
function ocDelPage(id){if(!confirm('Deze handmatig toegevoegde pagina verwijderen?'))return;OFF.custom=OFF.custom.filter(c=>c.id!==id);renderOC();}

/* ===== Demo: Sanitronics International (VV020) ===== */
function calcDemoSanitronics(){
  const c=calcDefaults();c.nr='CALC-2026-0019';
  const vu={evf:0,sp:1,sr:1,jr:2};
  const mk=(n,t,su)=>{const e=newEnt(n,t);Object.assign(e,{sam:true,vpb:true,samUren:su,vpbMode:'uren',vpbUren:Object.assign({},vu)});return e;};
  const h=mk('Sanitronics International Holding B.V.','holding',{jr:12.5,sr:17,rb:10,ev:5}),
        w=mk('Sanitronics International B.V.','werk',{jr:20.5,sr:10.5,rb:5,ev:1.5}),
        p=mk('Sanitronics International Participations B.V.','tussen',{jr:11,sr:4,rb:2,ev:1.5}),
        r=mk('Sanitronics Real Estate B.V.','vastgoed',{jr:11.5,sr:6,rb:2,ev:2}),
        m=mk('M2M Solids B.V.','werk',{jr:11,sr:4,rb:2,ev:1.5});
  h.vpbUren={evf:0,sp:5.5,sr:1,jr:3};
  c.entities=[h,w,p,r,m];c.fe={actief:true,moeder:h.id,leden:[w.id,p.id,r.id,m.id]};
  c.overig=[{id:nid(),oms:'Inrichting fiscale dossiers en groepsstructuur',disc:'fisc',mode:'uren',bedrag:0,uren:25,rol:'sr',freq:'een'}];
  c.menukaart=['k-acc','k-fisc'];c.gesprek='';
  return c;
}
function ocSeedSanitronics(){
  const f=OFF.f,set=(o)=>Object.assign(f,o);
  set({plaats:'',datum:'11 november 2026',cover_img:VVA.demo_cover,cover_sub:'Accountancy • fiscaal • voorbereiding\nwettelijke controle 2027',cover_tagline:'Samen vooruit naar een controleerbare,\nschaalbare financiële functie',
   d1_titel:'Van nationaal naar internationaal, beheersing van de groei en structuur, voorbereiding naar wettelijke controleplicht',d1_foto:'0',d1_sub:'',d2_foto:'0',d2_sub:'',d3_foto:'0',
   d3_sub:'Groei, verandering en nieuwe mogelijkheden vragen om onderbouwde keuzes. Wij zetten cijfers en data in als bron van inzicht.',
   k11_stijl:'debriefing',
   k_kern:'Sanitronics International Holding ontwikkelt, verkoopt, exploiteert en onderhoudt zelfreinigende toiletsystemen voor de openbare ruimte.\nMet circa 48 FTE, € 8,6 miljoen omzet en mogelijk groepsmaatschappijen in vijf landen bouwt de groep internationaal verder.',
   k_samenv:'Sinds 2025 verzorgt de eigen financeorganisatie de administratie, de Nederlandse jaarrekeningen en de consolidatie volledig intern. Die werkwijze wil Sanitronics behouden. Door de financiering bij Rabobank is vanaf boekjaar 2026 opnieuw onafhankelijke externe betrokkenheid bij de verslaggeving nodig. De vraag is daarom helder: een accountant die de samenstelwerkzaamheden efficiënt uitvoert, voortbouwt op het interne werk en op dat van de lokale partijen in Duitsland en Frankrijk, en daarnaast de aangiften vennootschapsbelasting verzorgt.\n\nKostenbeheersing, voorspelbaarheid en een transparante vaste jaarprijs staan voorop. Tegelijk kijkt Sanitronics verder vooruit. Met de nieuwe entiteiten in Zweden en het Verenigd Koninkrijk neemt de internationale complexiteit toe en door de groei komt een wettelijke controleplicht in zicht. Sanitronics zoekt dus een partner die nu efficiënt aansluit en straks meegroeit naar een controleopdracht. De keuze valt op korte termijn, zodat boekjaar 2026 tijdig geregeld is.',
   k12_stijl:'visie',k12_titel:'Vandaag efficiënt aansluiten,\nmorgen klaar voor de controleplicht',
   k12_lead:'Jullie financeorganisatie heeft de basis stevig op orde. Daar sluiten we op aan: we bouwen voort op jullie dossiers, specificaties en consolidatie en voegen de onafhankelijke betrokkenheid toe die Rabobank vraagt. Tegelijk kijken we verder dan boekjaar 2026. De groei van Sanitronics vraagt namelijk om keuzes die je beter nu al onderbouwd kunt maken dan straks onder tijdsdruk.',
   k12_tekst:'Naar verwachting is Sanitronics vanaf boekjaar 2027 middelgroot en daarmee wettelijk controleplichtig. Met omzet uit productie, handel en dienstverlening vraagt dat om een administratieve organisatie en interne beheersing waarop controle mogelijk is. Denk aan sluitende registraties van goederen, uren en werkbonnen, een goed gedocumenteerde en gecalculeerde waardering van voorraad en onderhanden projecten en inzicht in de IT-omgeving. Met een vrijblijvende quick scan van één dagdeel brengen we in kaart waar je staat, ruim voor de voorraadtelling per 1 januari 2027. Ook fiscaal kijken we vooruit, bijvoorbeeld naar de structurering van het vastgoed en transfer pricing binnen de groep.',
   k13_tag:'',k13_titel:'Een platform voor ondernemers\ndie vooruit willen.'});
  const C=(id,deel,lay,o)=>{OFF.custom.push({id,deel,lay});Object.entries(o).forEach(([k,v])=>f['c_'+id+'_'+k]=v);};
  C('c_aanpak',2,'kol3',{toc:'Aanpak',stijl:'licht',tag:'Aanpak',titel:'Ons voorstel in één oogopslag',sub:'Maximaal aansluiten op uw eigen voorbereiding, met een duidelijke route naar de eerste controle.',
   k1:'1. Efficiënt samenstellen',t1:'Samenstellingsverklaringen bij de door Visser & Visser opgestelde rapporten, maximaal gebruikmakend van de volledige voorbereiding door Sanitronics.',
   k2:'2. Fiscaal ontzorgen',t2:'Aangiften vennootschapsbelasting, aansluiting commerciële en fiscale cijfers en advies over structuur, transfer pricing en beloning.',
   k3:'3. Audit ready in 2027',t3:'Quick scan AO/IB, pre-audit en een concreet verbeterprogramma voor productie, handel, onderhoud, projecten en IT.',
   bl:'Kernbelofte',bt:'Wij nemen de financiële functie niet over. Wij bouwen voort op de kwaliteit, capaciteit en documentatie van Sanitronics en voegen precies die accountants- en fiscale expertise toe die nodig is.',bk:'navy'});
  C('c_acc',2,'lijst2',{toc:'Accountancy',stijl:'licht',tag:'Accountancy',titel:'Samenstellen op basis van sterke eigen voorbereiding',sub:'Vaste prijsstelling per entiteit, uitgaande van volledige en juiste aanlevering en een beperkt aantal correcties.',
   lk:'Samenstelwerkzaamheden | prijs per entiteit',lt:'{{samenstellen}}',rk:'Uitgangspunten voor deze prijsstelling',
   rt:'- Minimale correcties en volledige, juiste aanlevering.\n- Voorraad-, project- en salarisadministratie sluiten aan op de financiële administratie.\n- Buitenlandse entiteiten hanteren uniforme grondslagen en juiste valutaomrekening.\n- Gedegen onderbouwing van de going-concernveronderstelling vanwege het start-upkarakter en de hoge schuldratio’s.',
   bt:'Prijzen zijn inclusief deponeringsstukken Kamer van Koophandel en notulen van de Algemene Vergadering van Aandeelhouders.',bk:'navy'});
  C('c_scope',2,'beeld',{toc:'',stijl:'licht',tag:'Accountancy',titel:'Scope en aandachtspunten',lead:'Onze review sluit aan op de groepsstructuur en de internationale verslaggevingsketen.',
   tekst2:'Afstemming verslaggevingsgrondslagen en consolidatie-uitgangspunten. Uniforme waarderings- en resultaatbepalingsgrondslagen bij buitenlandse entiteiten.\n\nJuiste omrekening van vreemde valuta naar de functionele valuta euro. Beoordeling van de onderbouwing van de going-concernveronderstelling. Gevraagd en ongevraagd advies over verslaggeving, structuur, consolidatie en buitenlandse entiteiten.\n\nAfzonderlijke werkzaamheden van lokale buitenlandse dienstverleners alleen na nadere afspraak.',foto:VVA.demo_scope});
  C('c_fisc',2,'kol3',{toc:'Fiscaal',stijl:'licht',tag:'Fiscaal',titel:'Compliance én optimalisatie',sub:'Aansluiting op de bestaande fiscale positie en de internationale groei.',
   k1:'Jaarlijkse compliance',t1:'Aangifte vennootschapsbelasting fiscale eenheid en relevante Nederlandse entiteiten buiten de fiscale eenheid. Aansluiting commerciële en fiscale cijfers en verwerking van de fiscale positie.',
   k2:'Structuur & financiering',t2:'Beoordeling fiscale positionering vastgoed, groepsfinancieringen en zekerheden. Ondersteuning bij wijzigingen in de juridische groepsstructuur.',
   k3:'Internationaal & personeel',t3:'Transfer pricing, fiscale aspecten van nieuwe buitenlandse entiteiten, fiscaal vriendelijk belonen en optimalisatie op afroep.',
   bt:'Prijspeil 2026: basisaangifte vennootschapsbelasting € 1.250. Binnen een fiscale eenheid wordt per aanvullende entiteit € 475 berekend. Fiscale advisering vindt plaats op nacalculatie.',bk:'navy'});
  C('c_wet',2,'lijst2',{toc:'Wettelijke controle 2027',stijl:'licht',tag:'Wettelijke controle 2027',titel:'Waarom nu starten?',sub:'Een eerste controlejaar vraagt aantoonbare beginstanden, consistente processen en tijdige waarnemingen.',
   lt:'- Verwachte classificatie als middelgrote rechtspersoon leidt vanaf boekjaar 2027 tot wettelijke controleplicht.\n- De controle 2027 omvat ook onderzoek naar de beginbalans per 1 januari 2027.\n- Voorraad en onderhanden projecten vragen fysieke waarneming en controleerbare registraties rond de jaarovergang.',
   rt:'- Door de internationale groep moet de consolidatieketen tijdig robuust en uniform zijn.\n- Eerstejaarswerkzaamheden omvatten dossieropzet, overdracht voorgaande accountant en extra werkzaamheden rond beginstanden.'});
  C('c_qs',3,'kol3',{toc:'Voorstel',stijl:'donker',tag:'Voorstel',titel:'Quick scan AO/IB en audit readiness',sub:'Praktisch, kortcyclisch en gericht op uitvoerbare verbetermaatregelen.',
   k1:'Voorbereiding',t1:'Sanitronics deelt bestaande procesbeschrijvingen, organisatieschema, applicatielandschap, autorisatiematrices en voorbeelddossiers.',
   k2:'Dagdeel op locatie',t2:'Interviews met de financiële afdeling en relevante proceseigenaren. Focus op productie, handel, dienstverlening en de inrichting van rechten in auditrelevante IT-systemen.',
   k3:'Concreet resultaat',t3:'Prioriteitenmatrix met bevinding, risico, eigenaar, actie, deadline en benodigde bewijsvoering. Inclusief roadmap naar interim audit.',
   bt:'Planning: november 2026 of de eerste helft van december 2026. De quick scan wordt geheel vrijblijvend uitgevoerd, is adviserend en bevat geen assurance. Bevindingen worden afgestemd voordat eventuele vervolgwerkzaamheden afzonderlijk worden begroot.',bk:'mint'});
  C('c_urg',3,'tegels',{toc:'',stijl:'licht',tag:'Urgente acties',titel:'December 2026 tot maart 2027',sub:'De acties met de grootste impact op controleerbaarheid en doorlooptijd.',
   tegels:'December 2026 | Benoem audit owner, leg materialiteit en rapportagekalender vast en maak een PBC-index.\nJanuari 2027 | Documenteer AO/IB voor order-to-cash, inkoop-to-pay, productie, onderhoud, projecten, voorraad, payroll en treasury.\nFebruari 2027 | Formaliseer kostprijzen, uurtarieven, AK-opslagen, projectvoortgang en verliesvoorzieningen.\nVoor 31 december | Maak telinstructies, sluit voorraadadministratie op aantallen aan en plan aanwezigheid accountant bij tellingen.\nJanuari-februari | Leg functiescheidingen en IT-rechten in Exact Online en overige auditrelevante applicaties vast; saneer conflicten.\nMaart 2027 | Voer dry run maandafsluiting, consolidatie en intercompany-eliminaties uit met volledige audit trail.'});
  C('c_opt',3,'lijst2',{toc:'Optioneel',stijl:'licht',tag:'Optioneel',titel:'Pre-audit zonder assurance',sub:'Vroegtijdig vaststellen of administratie en controledocumentatie gereed zijn.',
   lt:'- Inzicht in opzet van interne beheersing en belangrijke financiële processen.\n- Beoordeling van aansluitingen, verbandscontroles en controleerbaarheid van significante posten.\n- Inventarisatie van auditdocumentatie, specificaties en onderliggende stukken.',
   rt:'- Aandacht voor jaarafsluitingsposten, consolidatie, memoriaalboekingen en verhoogde risico’s.\n- Bespreking van bevindingen, prioriteiten en praktische verbeteracties.\n- Uitwerking of herstel van verbeterpunten uitsluitend na afzonderlijke afstemming en begroting.',
   bl:'Belangrijk',bt:'De pre-audit is een adviesopdracht zonder zekerheid. De werkzaamheden vervangen de wettelijke controle niet en beperken de verantwoordelijkheid van de controlerend accountant niet.',bk:'navy'});
  C('c_road',3,'fasen',{toc:'Roadmap',tag:'Roadmap',titel:'Van voorbereiding naar een efficiënte controlecyclus',sub:'Vroegtijdig vaststellen of administratie en controledocumentatie gereed zijn.',
   f1l:'Fase 1 – 2026',f1t:'Voorbereiden',f1s:'Een stevig fundament',f1i:'- Procesbeschrijving: kernprocessen beschrijven en vastleggen (AO/IB)\n- IT-beheersing: systemen, toegangsrechten en data-integriteit beoordelen\n- Voorraadtelling: telling en waardering van projecten voorbereiden\n- Verslaggeving: grondslagen en consolidatie controleklaar maken',f1m:'Goed voorbereid, met vertrouwen vooruit',f1a:'Analyseren & plannen',
   f2l:'Fase 2 – 2027',f2t:'Eerste wettelijke controle',f2s:'Met vertrouwen uitvoeren',f2i:'- Procesbeschrijving: in de praktijk toepassen en aanscherpen\n- IT-beheersing: opzet en werking toetsen\n- Voorraadtelling: tellingen bijwonen en het bestaan vaststellen\n- Verslaggeving: wettelijke controle en controleverklaring',f2m:'',f2a:'Uitvoeren & opleveren',
   f3l:'Fase 3 – 2028',f3t:'Efficiënte controlecyclus',f3s:'Continu verbeteren',f3i:'- Procesbeschrijving: actueel houden en verbeteren\n- IT-beheersing: doorlopende monitoring en datagedreven controle\n- Voorraadtelling: efficiënt onderdeel van de vaste cyclus\n- Verslaggeving: gestroomlijnde rapportage en vooruitkijkend inzicht',f3m:'Van inzicht naar zekerheid en Sanitronics, sterker vooruit',f3a:'Optimaliseren & groeien',
   chips:'Sterkere organisatie, Meer vertrouwen, Beter inzicht, Duurzame groei'});
  C('c_samen',3,'tabel',{toc:'Samenwerking en planning',stijl:'licht',tag:'Samen',titel:'Samenwerking en planning',sub:'Heldere verantwoordelijkheden voorkomen dubbel werk en verrassingen.',
   tabel:'Werkstroom | Sanitronics | Visser & Visser\nAdministratie & afsluiting | Uitvoeren en documenteren | Review en gerichte vragen\nJaarrekeningen & consolidatie | Voorbereiden / variantkeuze | Samenstellen en verklaring\nFiscaal | Data en toelichting | Aangifte en advies\nAudit readiness | Proceseigenaren en bewijs | Quick scan, pre-audit, roadmap\nControle 2027 | PBC tijdig aanleveren | Risicogerichte wettelijke controle'});
  C('c_prijs',3,'kol3',{toc:'Prijsopbouw',stijl:'licht',tag:'Prijsopbouw',titel:'Prijsopbouw en financiële uitgangspunten',sub:'Vaste prijzen waar de scope helder is, nacalculatie voor advies en een afzonderlijke eerstejaarsinspanning voor de controle.',
   k1:'Vaste jaarlijkse werkzaamheden',t1:'- Samenstelwerkzaamheden {{aantal_sam}} Nederlandse entiteiten: totaal {{sam_totaal}}.\n- Vennootschapsbelasting: € 1.250 basis plus € 475 per aanvullende entiteit in de fiscale eenheid.\n- Auditfee 2027: indicatief € 55.000 tot € 70.000.',
   k2:'Eenmalig en eerste controlejaar',t2:'- Inrichting samenstel- en fiscale dossiers: € 5.000.\n- Identificatie UBO’s en Wwft-vastlegging: € 1.000.\n- Eerste controlejaar: circa 20% aanvullende tijd voor dossieropzet en onderzoek van de beginbalans.',
   k3:'Scope en voorwaarden',t3:'- Prijspeil 2026; bedragen exclusief btw en eventuele kantoorkosten.\n- Huidige juridische structuur en verwachte omvang zijn uitgangspunt.\n- Inschattingen zijn gebaseerd op de verstrekte offerteaanvraag.\n- Algemene voorwaarden van Visser & Visser zijn van toepassing.',
   bt:'Opdrachtverlening volgt na cliënt- en opdrachtacceptatie en bevestiging van scope, planning en verantwoordelijkheden.',bk:'navy'});
  C('c_uur',3,'kol3',{toc:'Uurtarieven',stijl:'licht',tag:'Uurtarieven',titel:'Uurtarieven voor advisering en aanvullende werkzaamheden',sub:'Prijspeil 2026. Het toepasselijke tarief hangt af van de benodigde deskundigheid en ervaring.',
   k1:'Accountancy & Audit',t1:'- Partner / eindverantwoordelijk accountant: € 280 tot € 330\n- Eindverantwoordelijk accountant: € 270 tot € 310\n- Senior Manager Audit: € 220 tot € 270\n- (Junior) Manager Audit: € 130 tot € 180\n- Assistent junior tot senior: € 80 tot € 130',
   k2:'Fiscaliteit',t2:'- Partner / eindverantwoordelijk fiscalist: € 280 tot € 330\n- Eindverantwoordelijk fiscalist: € 270 tot € 310\n- Belastingadviseur: € 90 tot € 210\n- Aangiftemedewerker: € 100 tot € 135',
   k3:'Overige expertise',t3:'- HRM-adviseur: € 100 tot € 175\n- Aanvullende advisering en herstelwerkzaamheden uitsluitend na afzonderlijke afstemming.\n- Aard, planning en begroting worden vooraf overeengekomen.',
   bt:'Alle tarieven zijn exclusief btw en eventuele kantoorkosten.',bk:'navy'});
  C('c_vooruit',3,'beeld',{toc:'Samen vooruit',stijl:'donker',tag:'',titel:'Samen vooruit',lead:'Van sterke eigen voorbereiding naar betrouwbare verslaggeving en een beheersbare eerste wettelijke controle.',kop2:'Vervolgstap',tekst2:'Bevestiging van scope, planning en opdrachtvoorwaarden, gevolgd door onboarding en planning van de quick scan.',foto:VVA.demo_vooruit});
  ['b_keuzes','b_groei','b_data','b_fase','b_kracht','b_cijfers'].forEach(id=>OFF.inc[id]=true);
  ['video','k14','a21','mod-sam','mod-fisc','a23','a24','p31','p32','p33','p34','vw'].forEach(id=>OFF.inc[id]=false);
  OFF.order=['cover','video','inhoud','d1','k11','k12','b_keuzes','b_groei','b_data','k13','b_fase','b_kracht','b_cijfers','k14',
    'd2','c_aanpak','c_acc','c_scope','c_fisc','c_wet','a21','mod-sam','mod-fisc','a23','a24',
    'd3','c_qs','c_urg','c_opt','c_road','c_samen','c_prijs','c_uur','c_vooruit','p31','p32','p33','p34','vw','end'];
  PORTAL.contact=PORTAL.contact||'';
}

function demoSanitronicsRows(){
  presProspects['Sanitronics International']={aanhef:'',email:'',vestiging:'Dordrecht'};
  const tb=document.getElementById('prospectRows');
  if(tb&&!tb.querySelector('[data-san]')){const tr=document.createElement('tr');tr.dataset.status='Offerte uitgebracht';tr.dataset.vestiging='Dordrecht';tr.dataset.bron='web';tr.dataset.san=1;
    tr.innerHTML='<td><div class="prospectcell"><span class="initials i-crimson">SI</span><div><div class="cellmain">Sanitronics International</div><div class="cellsub">Holding met 5 NL-entiteiten</div></div></div></td><td>—</td><td><span class="pill p-navy">Offerte uitgebracht</span></td><td>Dordrecht</td>'+leadCells('web','','Dordrecht')+'<td>vandaag</td><td><div class="rowicons"><button class="iconbtn" onclick="ocOpenDemo(\'Sanitronics International\')" title="Bekijk offerte"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg></button></div></td>';
    tb.prepend(tr);}
  const ob=document.getElementById('offRows');
  if(ob&&!ob.querySelector('[data-san]')){const tr=document.createElement('tr');tr.className='clickable';tr.dataset.status='Concept';tr.dataset.vestiging='Dordrecht';tr.dataset.san=1;
    tr.innerHTML='<td><div class="prospectcell"><span class="initials i-crimson">SI</span><div><div class="cellmain">Sanitronics International</div><div class="cellsub">VV020 · via calculatie CALC-2026-0019</div></div></div></td><td>OFF-2026-0058</td><td class="amount">€ 26.550</td><td><span class="pill p-gray">Concept</span></td><td>Dordrecht</td><td>11 nov 2026</td><td><div class="rowicons"></div></td>';
    tr.onclick=()=>ocOpenDemo('Sanitronics International');ob.prepend(tr);}
}
function ocOpenDemo(naam){if(STORE.items[naam]){stOpenConcept(naam);return;}const cs=document.getElementById('calcProspect');cs.value=naam;CALC=naam==='Sanitronics International'?calcDemoSanitronics():calcDemoPHI();renderCalc();ocBuild();go('offerte-concept');}

/* ===== Audit & Assurance B.V. — basiskeuzes, begroting en prijsmodel ===== */
/* Instellingen (soorten, tarieven, value drivers) staan in js/audit-config.js */
function audSoortLabel(A,lower){const t=A.soort==='assurance'&&A.assuranceOms?A.assuranceOms:AUD_SOORT[A.soort]||AUD_SOORT.wettelijk;return lower?t.charAt(0).toLowerCase()+t.slice(1):t;}
function audVbRow(cat,g){return {cat,driver:'',score:0,gewicht:g||1,toelichting:'',randvoorwaarde:'',reviewer:''};}
function audVbDefaults(){return Object.assign({},AUD_VB_PARAMS,{rows:AUD_VB_CATS.map(c=>audVbRow(c.cat,c.g))});}

function audItem(t,sub,u){return {t,sub:sub||'',u:Object.assign({acc:0,man:0,sr:0,as:0,jr:0},u||{})};}
function audTemplate(){ // o.b.v. Voorcalculatie 2026 (controleopdracht MKB), prijspeil 1-9-2026 t/m 31-8-2027
  return [
   {t:'Voorbereidings- en planningfase',items:[audItem('Startgesprek directie','',{acc:2,man:2}),audItem('Voorbereiding, start planningsfase','',{acc:1,man:2,sr:2,as:4}),
     audItem('Bedrijfsverkenning, cijfermatige prestatiemeting, data-analyse en voorlopige bepaling materialiteit en controletolerantie','',{acc:1,man:2,sr:4,as:8}),
     audItem('Kennis nemen van de AO-IB en IT-omgeving (opzet)','',{acc:1,man:2,sr:4,as:8}),audItem("Afronden planningsfase: formuleren risico's accountantscontrole",'',{acc:1,man:1}),
     audItem("Afronden planningsfase: formuleren concrete aanpak voor deze risico's",'',{acc:1,man:1}),audItem('Afronden planningsfase: schrijven van controleplan','',{acc:1,man:2}),
     audItem('Pre-auditmeeting intern','',{acc:2,man:2,sr:2,as:2,jr:2})]},
   {t:'Interimcontrole',items:[audItem('Uitvoeren interimcontrole','Vaststellen bestaan van de AO-IB (lijncontroles) en IT-omgeving; controleren van de werking van de onderkende key controls',{man:8,sr:16,as:16,jr:24}),
     audItem('Afronding en evaluatie','',{acc:8,man:8,sr:4,as:4,jr:4})]},
   {t:'Jaareindecontrole',items:[audItem('Initiële cijferanalyse, opgebouwd vanuit data-analyse','',{acc:1,man:1,sr:2}),
     audItem('Overige gegevensgerichte werkzaamheden','Cijferanalyses per post, aansluitingen en (waar nodig) detailcontroles',{acc:8,man:24,sr:32,as:64,jr:64})]},
   {t:'Afrondingsfase',items:[audItem('Afronding en evaluatie','',{acc:8,man:8,sr:8,as:8,jr:8}),audItem('Beoordeling jaarrapport (inclusief directieverslag) aan de hand van geldende wet- en regelgeving','',{acc:1,man:1,sr:2}),
     audItem('Accountantsverslag','',{acc:2,man:2}),audItem('Eindbespreking directie / afdeling Finance & Control','',{acc:2,man:2})]}
  ];
}
function audGroepFase(){ // structuur zonder uren: de uren begroot je zelf
  return {t:'Groepscontrole',items:[audItem('Groepsplanning en scoping van componenten'),audItem('Instructies aan en afstemming met componentaccountants'),
    audItem('Review werkzaamheden componenten'),audItem('Controle consolidatie en eliminaties')]};
}
function audDefaults(){return {on:false,taal:'nl',gaap:'nl',soort:'wettelijk',assuranceOms:'',object:'',boekjaar:'2027',eerste:true,
  structuur:'enkel',comp:0,intl:false,landen:'',auto:true,
  model:'uren',vb:audVbDefaults(),prijsAfspraak:null,prijsMotivatie:'',
  rates:Object.assign({},AUD_TARIEF_DEF),kk:0,init:0,fases:audTemplate()};}
function audEnsure(){
  if(!CALC.audit)CALC.audit=audDefaults();
  const A=CALC.audit,d=audDefaults();
  Object.keys(d).forEach(k=>{if(A[k]===undefined)A[k]=d[k];});           // oudere opgeslagen calculaties aanvullen
  Object.keys(AUD_VB_PARAMS).forEach(k=>{if(A.vb[k]===undefined)A.vb[k]=AUD_VB_PARAMS[k];});
  if(!Array.isArray(A.vb.rows))A.vb.rows=audVbDefaults().rows;
  delete A.drivers;                                                        // vervangen door vb.rows
  return A;
}
function audVbCompute(A){
  const V=A.vb,rows=V.rows.map(r=>(+r.score||0)*(+r.gewicht||0));
  const punten=rows.reduce((s,p)=>s+p,0),ruw=(+V.basisfee||0)+punten*(+V.puntwaarde||0);
  const af=+V.afronding||0,model=af>0?Math.round(ruw/af)*af:ruw,band=(+V.band||0)/100;
  return {rows,punten,ruw,model,lo:model*(1-band),hi:model*(1+band)};
}
/* Toeslag op de urenbegroting die volgt uit de basiskeuzes (regels: AUD_UREN_REGELS) */
function audToeslag(A,altijd){
  const G=AUD_UREN_REGELS,l=[];
  if(A.gaap==='ifrs'&&G.ifrs)l.push({k:'ifrs',t:'IFRS',pct:+G.ifrs});
  if(A.structuur==='groep'){if(G.groep)l.push({k:'groep',t:'Groepscontrole',pct:+G.groep});const n=Math.max(0,+A.comp||0);if(n&&G.comp)l.push({k:'comp',t:n+' component'+(n>1?'en':''),pct:n*(+G.comp)});}
  if(A.intl&&G.intl)l.push({k:'intl',t:'Internationaal',pct:+G.intl});
  const aan=A.auto!==false;
  return {regels:l,aan,pct:(aan||altijd)?l.reduce((s,x)=>s+x.pct,0):0};
}
function audCompute(){
  const A=audEnsure(),r=A.rates,out={},roles=Object.keys(AUD_ROLLEN);
  const tot={acc:0,man:0,sr:0,as:0,jr:0};let fee=0;
  const fases=A.fases.map((f,fi)=>{const ft={acc:0,man:0,sr:0,as:0,jr:0};let fa=0;
    f.items.forEach((it,ii)=>{const a=roles.reduce((s,k)=>s+(+it.u[k]||0)*(+r[k]||0),0);roles.forEach(k=>ft[k]+=(+it.u[k]||0));fa+=a;out['o-aud-'+fi+'-'+ii]=amt(a);});
    roles.forEach(k=>{tot[k]+=ft[k];out['o-audf-'+fi+'-'+k]=nl(ft[k],1);});out['o-audf-'+fi]=amt(fa);fee+=fa;return {t:f.t,uren:roles.reduce((s,k)=>s+ft[k],0),fee:fa};});
  const urenKaal=roles.reduce((s,k)=>s+tot[k],0),feeKaal=fee,ts=audToeslag(A),tf=1+ts.pct/100;
  fee=feeKaal*tf;fases.forEach(f=>{f.uren*=tf;f.fee*=tf;});
  const uren=urenKaal*tf,kk=fee*(+A.kk||0)/100,urenBase=fee+kk;
  // standaardprijs: dezelfde uren tegen de centrale standaardtarieven (voor de afwijkingssignalering)
  const stdFee=A.fases.reduce((s,f)=>s+f.items.reduce((t,it)=>t+roles.reduce((q,k)=>q+(+it.u[k]||0)*(+AUD_TARIEF_DEF[k]||0),0),0),0)*tf;
  const vb=audVbCompute(A);
  const afspraak=A.prijsAfspraak!=null&&A.prijsAfspraak!==''&&!isNaN(A.prijsAfspraak)?+A.prijsAfspraak:null;
  const waardePrijs=afspraak!=null?afspraak:vb.model;
  const binnenBand=waardePrijs>=vb.lo-0.5&&waardePrijs<=vb.hi+0.5;
  const base=A.model==='waarde'?waardePrijs:urenBase;
  const init=A.eerste?base*(+A.init||0)/100:0,initUren=A.eerste?uren*(+A.init||0)/100:0;
  const sg=x=>(x>0?'+':x<0?'−':'');
  roles.forEach(k=>out['o-audt-'+k]=nl(tot[k],1));
  out['o-audt']=amt(feeKaal);out['o-audtoeslag']=ts.pct?'+'+nl(ts.pct,0)+'% · '+nl(uren-urenKaal,1)+' uur · '+amt(fee-feeKaal):(ts.regels.length?'Uitgeschakeld':'Geen');out['o-audavg']=uren?amt(fee/uren):'—';out['o-audkk']=amt(kk);out['o-audurenbase']=amt(urenBase);out['o-audbase']=amt(base);out['o-audinit']=amt(init);
  out['o-auduren']=nl(uren,1)+' uur'+(A.eerste&&A.init?' · 1e jaar circa '+nl(uren+initUren,0)+' uur':'');
  vb.rows.forEach((p,i)=>out['o-vbp-'+i]=sg(p)+nl(Math.abs(p),0));
  out['o-vbpunten']=sg(vb.punten)+nl(Math.abs(vb.punten),0)+' punten';
  out['o-vbruw']=amt(vb.ruw);out['o-vbmodel']=amt(vb.model);out['o-vbband']=amt(vb.lo)+' – '+amt(vb.hi);
  out['o-vbstatus']=afspraak==null?'Modelprijs':(binnenBand?'Binnen bandbreedte':'Buiten bandbreedte: directiegoedkeuring');
  out['o-audeff']=uren?amt(base/uren):'—';
  out['o-audverschil']=urenBase?(sg(base-urenBase)+amt(Math.abs(base-urenBase))+' ('+sg(base-urenBase)+nl(Math.abs((base/urenBase-1)*100),1)+'%)'):'—';
  out['o-audmodel']=A.model==='waarde'?'Value based':'Uren × tarief';
  return {on:CALC.entities.some(e=>e.aud),ents:CALC.entities.filter(e=>e.aud).map(e=>e.naam||'Naamloze entiteit'),fases,tot,uren,fee,urenKaal,feeKaal,toeslag:ts,kk,urenBase,stdFee,vb,waardePrijs,afspraak,binnenBand,base,init,initUren,avg:uren?fee/uren:0,out};
}

/* Signalering: afwijkende tarieven, prijs, onderbouwing en scope. */
function audSignals(){
  const A=audEnsure(),R=audCompute(),s=[];
  if(A.model==='uren'){
    Object.keys(AUD_ROLLEN).forEach(k=>{const v=+A.rates[k]||0,d=AUD_TARIEF_DEF[k];
      if(v!==d)s.push({lvl:'tarief',t:'Tarief '+AUD_ROLLEN[k].toLowerCase()+' '+eur0(v)+' wijkt af van het standaardtarief '+eur0(d)+' ('+(v>d?'+':'−')+nl(Math.abs((v/d-1)*100),1)+'%).'});});
    if(R.uren&&Math.abs(R.fee-R.stdFee)>0.5)s.push({lvl:'tarief',t:'Door afwijkende tarieven is de urenbegroting '+eur0(Math.abs(R.fee-R.stdFee))+(R.fee<R.stdFee?' lager':' hoger')+' dan tegen standaardtarieven.'});
  }
  if(A.model==='waarde'){
    const V=A.vb,rows=V.rows,naam=r=>r.cat+(r.driver?' ('+r.driver+')':'');
    const zonderFeit=rows.filter(r=>+r.score&&!String(r.toelichting||'').trim()),zonderRv=rows.filter(r=>+r.score&&!String(r.randvoorwaarde||'').trim());
    if(zonderFeit.length)s.push({lvl:'onderbouwing',t:'Score zonder toelichting of bewijs bij: '+zonderFeit.map(naam).join(', ')+'.'});
    if(zonderRv.length)s.push({lvl:'onderbouwing',t:'Score zonder randvoorwaarde bij: '+zonderRv.map(naam).join(', ')+'.'});
    const kern=rows.filter(r=>+r.gewicht===3&&+r.score&&!String(r.reviewer||'').trim());
    if(kern.length)s.push({lvl:'review',t:'Kernfactor (gewicht 3) zonder partnerbeoordeling: '+kern.map(naam).join(', ')+'.'});
    const p1=rows.reduce((t,r)=>t+(+r.gewicht===1?(+r.score||0):0),0);
    if(R.vb.punten&&Math.abs(p1)>Math.abs(R.vb.punten)/2&&Math.abs(p1)>=2)s.push({lvl:'review',t:'Secundaire factoren (gewicht 1) bepalen meer dan de helft van de punten; die mogen niet zelfstandig domineren.'});
    if(R.afspraak!=null&&!R.binnenBand)s.push({lvl:'prijs',t:'Afgesproken prijs '+eur0(R.afspraak)+' ligt buiten de governance-bandbreedte ('+eur0(R.vb.lo)+' – '+eur0(R.vb.hi)+'): directiegoedkeuring vereist.'});
    if(R.afspraak!=null&&Math.abs(R.afspraak-R.vb.model)>0.5&&!String(A.prijsMotivatie||'').trim())s.push({lvl:'prijs',t:'Afgesproken prijs wijkt af van de modelprijs '+eur0(R.vb.model)+': vul de commerciële motivatie in.'});
    if(R.uren&&R.base<R.urenBase)s.push({lvl:'intern',t:'De prijs ligt '+eur0(R.urenBase-R.base)+' onder de interne urenbegroting (effectief '+eur0(R.base/R.uren)+' per uur tegen gemiddeld '+eur0(R.urenBase/R.uren)+').'});
    if(A.eerste&&+A.init>0)s.push({lvl:'prijs',t:'Eerste jaar is al een waardedrijver; initiële kosten van '+nl(A.init)+'% tellen dan dubbel.'});
  }
  if(A.structuur==='groep'&&!(+A.comp>0))s.push({lvl:'scope',t:'Groepscontrole zonder aantal componenten: vul het aantal (significante) componenten in.'});
  const TS=audToeslag(A,true);
  if(TS.regels.length&&!TS.aan)s.push({lvl:'scope',t:'De toeslagen uit de basiskeuzes staan uit ('+TS.regels.map(x=>x.t).join(', ')+', samen +'+nl(TS.pct,0)+'%): onderbouw dat de urenbegroting dit al dekt.'});
  if(A.structuur==='groep'&&!TS.aan&&!A.fases.some(f=>/groep/i.test(f.t)))s.push({lvl:'scope',t:'Groepscontrole gekozen, maar de urenbegroting heeft geen fase voor groepswerkzaamheden.'});
  if(A.intl&&!String(A.landen||'').trim())s.push({lvl:'scope',t:'Internationale componenten aangevinkt: vermeld de landen of componentaccountants.'});
  if(A.model==='uren'&&A.eerste&&!(+A.init>0))s.push({lvl:'scope',t:'Eerstejaarsopdracht zonder initiële kosten (dossieropzet, overdracht, beginbalans).'});
  if(A.soort==='assurance'&&!String(A.assuranceOms||'').trim())s.push({lvl:'scope',t:'Overige assurance-opdracht: omschrijf het onderwerp (bijv. subsidieverantwoording, ISAE 3402).'});
  if(A.gaap==='ifrs'&&A.soort==='beoordeling')s.push({lvl:'scope',t:'Beoordelingsopdracht onder IFRS: controleer of dit aansluit bij de vraag van de klant.'});
  return s;
}
function audSignalHTML(){
  const s=audSignals();if(!s.length)return '<div class="aud-ok">Geen signaleringen: tarieven, onderbouwing en scope zijn in orde.</div>';
  const lab={tarief:'Tarief',prijs:'Prijs',scope:'Scope',onderbouwing:'Bewijs',review:'Review',intern:'Intern'};
  return '<div class="cwarn aud-sig"><b>'+s.length+' signalering'+(s.length>1?'en':'')+' voor de review door de verantwoordelijk accountant</b><ul>'+s.map(x=>'<li><span class="aud-lvl">'+lab[x.lvl]+'</span> '+hx(x.t)+'</li>').join('')+'</ul></div>';
}
function audSignalUpdate(){
  const el=document.getElementById('audSig');if(el)el.innerHTML=audSignalHTML();
  const A=CALC.audit;if(!A)return;
  Object.keys(AUD_ROLLEN).forEach(k=>{const i=document.querySelector('[data-p="audit.rates.'+k+'"]');if(i)i.classList.toggle('cdev',(+A.rates[k]||0)!==AUD_TARIEF_DEF[k]);});
  const st=document.getElementById('o-vbstatus');if(st)st.classList.toggle('aud-buiten',/Buiten/.test(st.textContent));
}
var _cuAud=calcUpdate;calcUpdate=function(){_cuAud();audSignalUpdate();};

/* Suggestie (placeholder) voor de omschrijving van een drijver op basis van de basiskeuzes */
function audVbPlaceholder(A,cat){
  return ({'Markt en verplichting':audSoortLabel(A),'Structuur':A.structuur==='groep'?'Groepscontrole'+(+A.comp>0?', '+A.comp+' componenten':''):'Enkelvoudige jaarrekening',
    'Geografie':A.intl?(A.landen||'Internationale componenten'):'Alleen Nederland','Eerste jaar':A.eerste?'Eerstejaarsopdracht':'Terugkerende opdracht',
    'Verslaggeving':AUD_GAAP[A.gaap]})[cat]||'Concrete drijver bij deze klant';
}
function audSeg(path,vals,cur,fmt){return '<div class="aud-lv">'+vals.map(v=>'<label class="'+(+v===+cur?'on':'')+'"><input type="radio" data-p="'+path+'" data-t="n" value="'+v+'"'+(+v===+cur?' checked':'')+' onchange="cv(this,1)">'+(fmt?fmt(v):v)+'</label>').join('')+'</div>';}
function audVbHTML(A){
  const V=A.vb,sg=v=>(v>0?'+'+v:v<0?'−'+Math.abs(v):'0');
  let h='<div class="csub">Value based pricing <span class="ctag prod">prijsanker, geen automatische offerte</span></div>';
  h+='<div class="cset" style="grid-template-columns:repeat(4,1fr);margin-bottom:10px">'+
    '<div class="field"><label>Basisfee</label>'+inp('audit.vb.basisfee',V.basisfee)+'</div>'+
    '<div class="field"><label>Waarde per gewogen punt</label>'+inp('audit.vb.puntwaarde',V.puntwaarde)+'</div>'+
    '<div class="field"><label>Afronding op</label>'+inp('audit.vb.afronding',V.afronding)+'</div>'+
    '<div class="field"><label>Governance-bandbreedte (%)</label>'+inp('audit.vb.band',V.band)+'</div></div>';
  h+='<table class="ctable aud-vb"><thead><tr><th>Categorie en value driver</th><th>Score</th><th>Gewicht</th><th class="r">Punten</th><th></th></tr></thead><tbody>';
  V.rows.forEach((r,i)=>{const p='audit.vb.rows.'+i,c=AUD_VB_CATS.find(x=>x.cat===r.cat),actief=+r.score!==0;
    h+='<tr class="vb-main'+(actief?' act':'')+'"><td><div class="vb-cat">'+hx(r.cat)+(+r.gewicht===3?' <span class="vb-kern" title="Kernfactor: verplichte partnerbeoordeling">kern</span>':'')+'</div>'+inp(p+'.driver',r.driver,'','s',' placeholder="'+esc(audVbPlaceholder(A,r.cat))+'"')+(c?'<div class="chint">'+hx(c.hint)+'</div>':'')+'</td>'+
      '<td>'+audSeg(p+'.score',[-2,-1,0,1,2],r.score,sg)+'</td><td>'+audSeg(p+'.gewicht',[1,2,3],r.gewicht)+'</td><td class="r"><b id="o-vbp-'+i+'"></b></td>'+
      '<td class="r"><button class="cdel" title="Drijver verwijderen" onclick="audVbDel('+i+')">&times;</button></td></tr>';
    if(actief)h+='<tr class="vb-sub"><td colspan="5"><div class="vb-grid">'+
      '<div class="field"><label>Toelichting / bewijs'+(Math.abs(+r.score)===2?' <span class="req">objectief bewijs vereist</span>':'')+'</label>'+inp(p+'.toelichting',r.toelichting,'','s',' placeholder="Feit dat de score onderbouwt"')+'</div>'+
      '<div class="field"><label>Randvoorwaarde</label>'+inp(p+'.randvoorwaarde',r.randvoorwaarde,'','s',' placeholder="Waaronder geldt deze score?"')+'</div>'+
      '<div class="field"><label>Reviewer'+(+r.gewicht===3?' <span class="req">partner</span>':'')+'</label>'+inp(p+'.reviewer',r.reviewer,'','s',' placeholder="Bijv. RvB of partner"')+'</div></div></td></tr>';
  });
  h+='</tbody></table><div style="display:flex;gap:8px;align-items:center;margin-top:6px"><select class="cin" id="vbAddCat" style="width:auto">'+AUD_VB_CATS.map(c=>'<option>'+hx(c.cat)+'</option>').join('')+'</select><button class="cadd" onclick="audVbAdd()">+ Value driver</button></div>';
  h+='<details class="vb-guide"><summary>Score guidance en governance</summary>'+
    '<table class="ctable"><thead><tr><th>Score</th><th>Betekenis</th><th>Prijsdruk</th><th>Voorbeeld</th><th>Vereiste onderbouwing</th></tr></thead><tbody>'+AUD_VB_SCORES.map(x=>'<tr><td><b>'+sg(x.s)+'</b></td><td>'+hx(x.t)+'</td><td>'+hx(x.druk)+'</td><td>'+hx(x.vb)+'</td><td>'+hx(x.eis)+'</td></tr>').join('')+'</tbody></table>'+
    '<table class="ctable" style="margin-top:10px"><thead><tr><th>Gewicht</th><th>Gebruik</th><th>Voorbeeld</th><th>Governance</th></tr></thead><tbody>'+AUD_VB_GEWICHTEN.map(x=>'<tr><td><b>'+x.g+'</b></td><td>'+hx(x.t)+'</td><td>'+hx(x.vb)+'</td><td>'+hx(x.gov)+'</td></tr>').join('')+'</tbody></table>'+
    '<ol class="vb-regels">'+AUD_VB_REGELS.map(t=>'<li>'+hx(t)+'</li>').join('')+'</ol></details>';
  h+='<div class="cfoot"><div class="cline"><span>Totaal gewogen punten</span><span id="o-vbpunten"></span></div><div class="cline"><span>Ruwe prijs (basisfee + punten × waarde)</span><span id="o-vbruw"></span></div>'+
    '<div class="cline"><span><b style="color:var(--navy)">Modelprijs afgerond</b></span><span id="o-vbmodel"></span></div><div class="cline"><span>Governance-bandbreedte</span><span id="o-vbband"></span></div></div>';
  h+='<div class="cset" style="margin-top:12px"><div class="field"><label>Afgesproken prijs (optioneel)</label>'+inp('audit.prijsAfspraak',A.prijsAfspraak==null?'':A.prijsAfspraak,'','n0',' placeholder="Leeg = modelprijs"')+'</div>'+
    '<div class="field" style="grid-column:span 2"><label>Commerciële motivatie afwijking</label>'+inp('audit.prijsMotivatie',A.prijsMotivatie,'','s',' placeholder="Waarom wijkt de prijs af van de modelprijs?"')+'</div></div>';
  return h;
}
function audVbAdd(){const cat=document.getElementById('vbAddCat').value,c=AUD_VB_CATS.find(x=>x.cat===cat);const A=audEnsure();
  let at=A.vb.rows.map(r=>r.cat).lastIndexOf(cat);at=at<0?A.vb.rows.length:at+1;A.vb.rows.splice(at,0,audVbRow(cat,c?c.g:1));renderCalc();}
function audVbDel(i){const A=audEnsure(),r=A.vb.rows[i];if((+r.score||r.toelichting||r.driver)&&!confirm('Deze value driver verwijderen?'))return;A.vb.rows.splice(i,1);renderCalc();}

function renderAudit(){
  const el=document.getElementById('calcAud');if(!el)return;
  const A=audEnsure(),roles=Object.keys(AUD_ROLLEN);
  const auds=CALC.entities.filter(e=>e.aud);
  if(!auds.length){el.innerHTML='<div class="cempty">Geen entiteit met audit — vink "Audit" aan bij de klantstructuur voor de entiteit(en) die gecontroleerd worden.</div>';return;}
  let h='<div class="cbox"><div class="cline" style="padding:0"><span>Te controleren</span><span>'+auds.map(e=>esc(e.naam||'Naamloze entiteit')).join(', ')+'</span></div></div>';

  // 1. Basiskeuzes
  h+='<div class="csub">Basiskeuzes opdracht</div>';
  h+='<div class="cset" style="margin-bottom:10px">'+
    '<div class="field"><label>Soort opdracht</label>'+sel('audit.soort',AUD_SOORT,A.soort)+'</div>'+
    (A.soort==='assurance'?'<div class="field"><label>Onderwerp assurance-opdracht</label>'+inp('audit.assuranceOms',A.assuranceOms,'','s',' placeholder="Bijv. subsidieverantwoording, ISAE 3402"')+'</div>':'')+
    '<div class="field"><label>Verslaggevingsstelsel</label>'+sel('audit.gaap',AUD_GAAP,A.gaap)+'</div>'+
    '<div class="field"><label>Taal offerte en rapportage</label>'+sel('audit.taal',AUD_TAAL,A.taal)+(A.taal==='en'?'<div class="hint">De auditofferte krijgt Engelse standaardteksten en bedragen in Engelse notatie.</div>':'')+'</div>'+
    '<div class="field"><label>Eerstejaars of terugkerend</label>'+sel('audit.eerste',{1:'Eerstejaarsopdracht',0:'Terugkerende opdracht'},A.eerste?1:0,'n')+'</div>'+
    '<div class="field"><label>Boekjaar</label>'+inp('audit.boekjaar',A.boekjaar,'','s')+'</div>'+
    '<div class="field"><label>Toelichting controleobject (optioneel)</label>'+inp('audit.object',A.object,'','s',' placeholder="Bijv. geconsolideerde jaarrekening"')+'</div>'+
    '<div class="field"><label>Structuur</label>'+sel('audit.structuur',AUD_STRUCTUUR,A.structuur)+'</div>'+
    (A.structuur==='groep'?'<div class="field"><label>Aantal (significante) componenten</label>'+inp('audit.comp',A.comp)+'</div>':'')+
    '<div class="field"><label>Internationale componenten</label>'+tog('audit.intl',A.intl,'Ja, er zijn buitenlandse onderdelen')+'</div>'+
    (A.intl?'<div class="field"><label>Landen / componentaccountants</label>'+inp('audit.landen',A.landen,'','s',' placeholder="Bijv. Duitsland (eigen accountant), België"')+'</div>':'')+
    '</div>';
  {const TS=audToeslag(A,true);
  h+='<div class="cbox aud-regels"><div class="ar-h"><b>Doorwerking in de urenbegroting</b> <span class="ctag prod">voorbeeldwaarden</span>'+tog('audit.auto',A.auto!==false,'Toeslagen uit de basiskeuzes toepassen')+'</div>'+
    (TS.regels.length?'<div class="ar-l">'+TS.regels.map(x=>'<span class="'+(TS.aan?'on':'')+'">'+hx(x.t)+' <b>+'+nl(x.pct,0)+'%</b></span>').join('')+'<span class="tot">Samen <b>+'+nl(TS.pct,0)+'%</b> op uren en bedrag</span></div>':'<div class="chint">Deze basiskeuzes geven geen toeslag. IFRS, een groepscontrole, componenten en internationale onderdelen verhogen de urenbegroting.</div>')+'</div>';}
  if(A.structuur==='groep'&&A.auto===false&&!A.fases.some(f=>/groep/i.test(f.t)))h+='<div class="chint" style="margin:-4px 0 10px">Groepscontrole: <a style="cursor:pointer;text-decoration:underline" onclick="audAddGroepFase()">voeg een fase groepswerkzaamheden toe</a> en begroot daar de uren.</div>';

  // 2. Prijsmodel
  h+='<div class="csub">Prijsmodel</div><div class="aud-model">'+
    [['uren','Uren × tarief','Prijs = urenbegroting tegen (eventueel afwijkende) tarieven.'],['waarde','Value based','Prijs = basisfee + gewogen value drivers. De urenbegroting blijft intern als onderlegger.']]
     .map(([k,t,s])=>'<label class="aud-opt'+(A.model===k?' on':'')+'"><input type="radio" name="audModel" data-p="audit.model" data-t="s" value="'+k+'"'+(A.model===k?' checked':'')+' onchange="cv(this,1)"><b>'+t+'</b><span>'+s+'</span></label>').join('')+'</div>';

  // 3. Value drivers (alleen bij value based)
  if(A.model==='waarde')h+=audVbHTML(A);

  // 4. Tarieven
  h+='<div class="csub">'+(A.model==='waarde'?'Uurtarieven voor de interne begroting':'Uurtarieven Audit &amp; Assurance')+' <span class="ctag prod">standaard: tarievenkaart 2026</span><button class="cadd" style="margin-left:auto" onclick="audResetRates()">Standaardtarieven herstellen</button></div><div class="cset" style="grid-template-columns:repeat(5,1fr)">'+roles.map(k=>'<div class="field"><label>'+AUD_ROLLEN[k]+' <span class="aud-std">std '+eur0(AUD_TARIEF_DEF[k])+'</span></label>'+inp('audit.rates.'+k,A.rates[k],(+A.rates[k]||0)!==AUD_TARIEF_DEF[k]?'cdev':'')+'</div>').join('')+'</div>';

  // 5. Urenbegroting
  h+='<div class="csub">'+(A.model==='waarde'?'Interne urenbegroting (niet als prijsgrondslag naar de klant)':'Begroting per fase')+' '+TAG.uren+'<button class="cadd" style="margin-left:auto" onclick="audLoadTemplate()">Standaardbegroting laden</button></div>';
  h+='<table class="ctable aud"><thead><tr><th>Werkzaamheid</th>'+roles.map(k=>'<th class="r">'+AUD_KORT[k]+'</th>').join('')+'<th class="r">Bedrag</th><th></th></tr></thead><tbody>';
  A.fases.forEach((f,fi)=>{
    h+='<tr class="audf"><td><input class="cin" style="font-weight:700;color:var(--navy)" data-p="audit.fases.'+fi+'.t" data-t="s" value="'+esc(f.t)+'" oninput="cv(this)"></td>'+roles.map(k=>'<td class="r" id="o-audf-'+fi+'-'+k+'"></td>').join('')+'<td class="r" id="o-audf-'+fi+'"></td><td class="r"><button class="cdel" title="Fase verwijderen" onclick="audDel('+fi+')">&times;</button></td></tr>';
    f.items.forEach((it,ii)=>{const p='audit.fases.'+fi+'.items.'+ii;
      h+='<tr><td><input class="cin" data-p="'+p+'.t" data-t="s" value="'+esc(it.t)+'" oninput="cv(this)">'+(it.sub?'<div class="chint" style="margin-top:3px">'+esc(it.sub)+'</div>':'')+'</td>'+roles.map(k=>'<td class="r">'+inp(p+'.u.'+k,it.u[k],'num s')+'</td>').join('')+'<td class="r" id="o-aud-'+fi+'-'+ii+'"></td><td class="r"><button class="cdel" onclick="audDel('+fi+','+ii+')">&times;</button></td></tr>';});
    h+='<tr><td colspan="'+(roles.length+3)+'"><button class="cadd" onclick="audAdd('+fi+')">+ Werkzaamheid</button></td></tr>';
  });
  h+='<tr class="audt"><td>Totaal accountantscontrole</td>'+roles.map(k=>'<td class="r" id="o-audt-'+k+'"></td>').join('')+'<td class="r" id="o-audt"></td><td></td></tr></tbody></table>';
  h+='<button class="cadd" onclick="audAddFase()">+ Fase</button>';
  h+='<div class="cset" style="margin-top:14px"><div class="field"><label>Opslag kantoorkosten (%)</label>'+inp('audit.kk',A.kk)+'</div>'+
    (A.eerste?'<div class="field"><label>Initiële kosten 1e jaar (%)</label>'+inp('audit.init',A.init)+'<div class="hint">'+(A.model==='waarde'?'Bij value based zit het eerste jaar al in de drijvers; laat dit doorgaans op 0.':'Dossieropzet, overdracht vorige accountant, beginbalans (doorgaans 15–25%).'+(!(+A.init>0)&&AUD_UREN_REGELS.eerste?' <a style="cursor:pointer;text-decoration:underline" onclick="audEnsure().init=AUD_UREN_REGELS.eerste;renderCalc()">Neem '+nl(AUD_UREN_REGELS.eerste,0)+'% over</a>':''))+'</div></div>':'')+'</div>';

  // 6. Uitkomst
  h+='<div class="cfoot"><div class="cline"><span>Prijsmodel</span><span id="o-audmodel"></span></div><div class="cline"><span>Toeslag uit de basiskeuzes</span><span id="o-audtoeslag"></span></div><div class="cline"><span>Tijdsbesteding</span><span id="o-auduren"></span></div><div class="cline"><span>Gemiddeld tarief begroting</span><span id="o-audavg"></span></div><div class="cline"><span>Kantoorkosten</span><span id="o-audkk"></span></div><div class="cline"><span>Prijs volgens urenbegroting</span><span id="o-audurenbase"></span></div>'+
    (A.model==='waarde'?'<div class="cline"><span>Status prijs</span><span id="o-vbstatus"></span></div><div class="cline"><span>Verschil met urenbegroting (intern)</span><span id="o-audverschil"></span></div><div class="cline"><span>Effectief uurtarief (intern)</span><span id="o-audeff"></span></div>':'')+
    '<div class="cline"><span><b style="color:var(--navy)">Basisprijs per jaar</b></span><span id="o-audbase"></span></div>'+(A.eerste?'<div class="cline"><span>Initiële kosten eerste jaar (eenmalig)</span><span id="o-audinit"></span></div>':'')+'</div>';
  h+='<div id="audSig">'+audSignalHTML()+'</div>';
  el.innerHTML=h;
}
function audLoadTemplate(){const A=audEnsure();if(A.fases.some(f=>f.items.length)&&!confirm('De huidige begroting vervangen door de standaardbegroting?'))return;A.fases=audTemplate();if(A.structuur==='groep')A.fases.splice(3,0,audGroepFase());renderCalc();toast('Standaardbegroting controleopdracht geladen');}
function audAddGroepFase(){const A=audEnsure();A.fases.splice(Math.min(3,A.fases.length),0,audGroepFase());renderCalc();toast('Fase groepscontrole toegevoegd; begroot de uren per werkzaamheid');}
function audResetRates(){audEnsure().rates=Object.assign({},AUD_TARIEF_DEF);renderCalc();toast('Standaardtarieven Audit hersteld');}
function audAdd(fi){audEnsure().fases[fi].items.push(audItem('Nieuwe werkzaamheid'));renderCalc();}
function audAddFase(){audEnsure().fases.push({t:'Nieuwe fase',items:[audItem('Nieuwe werkzaamheid')]});renderCalc();}
function audDel(fi,ii){const A=audEnsure();if(ii==null){if(!confirm('Deze fase verwijderen?'))return;A.fases.splice(fi,1);}else A.fases[fi].items.splice(ii,1);renderCalc();}

/* Beheer: standaardtarieven Audit en standaardinstellingen value based pricing */
function audBeheerLog(t){AUDIT.unshift({d:new Date(),wie:USER.naam,wat:t});}
function audBeheerHTML(){
  const P=AUD_VB_PARAMS,lab={basisfee:'Basisfee',puntwaarde:'Waarde per gewogen punt',afronding:'Afronding op',band:'Governance-bandbreedte (%)'};
  return '<div class="card card-pad" style="margin-top:14px"><div class="card-title" style="margin-bottom:12px"><span class="dot"></span> Audit &amp; Assurance: standaardtarieven</div><div class="cset" style="grid-template-columns:repeat(5,1fr)">'+
    Object.keys(AUD_ROLLEN).map(k=>'<div class="field"><label>'+AUD_ROLLEN[k]+'</label><input value="'+AUD_TARIEF_DEF[k]+'" onchange="AUD_TARIEF_DEF.'+k+'=+this.value.replace(\',\',\'.\')||0;audBeheerLog(\'Standaardtarief Audit '+AUD_ROLLEN[k].toLowerCase()+' gewijzigd naar \'+this.value)"></div>').join('')+
    '</div><div class="chint" style="margin-top:8px">Nieuwe calculaties starten met deze tarieven. Afwijkingen in een calculatie worden gesignaleerd voor de review.</div></div>'+
    '<div class="card card-pad" style="margin-top:14px"><div class="card-title" style="margin-bottom:12px"><span class="dot"></span> Audit &amp; Assurance: doorwerking van de basiskeuzes in de uren</div><div class="cset" style="grid-template-columns:repeat(5,1fr)">'+
    Object.keys(AUD_UREN_REGELS).map(k=>'<div class="field"><label>'+AUD_UREN_LABELS[k]+' (%)</label><input value="'+AUD_UREN_REGELS[k]+'" onchange="AUD_UREN_REGELS.'+k+'=+this.value.replace(\',\',\'.\')||0;audBeheerLog(\'Urenregel Audit: '+AUD_UREN_LABELS[k].toLowerCase()+' gewijzigd naar \'+this.value+\'%\')"></div>').join('')+
    '</div><div class="chint" style="margin-top:8px">Voorbeeldwaarden, te vervangen door de regels van Audit. De toeslag geldt voor uren en bedrag van de hele begroting en is per calculatie uit te zetten; dat wordt dan gesignaleerd voor de review.</div></div>'+
    '<div class="card card-pad" style="margin-top:14px"><div class="card-title" style="margin-bottom:12px"><span class="dot"></span> Audit &amp; Assurance: value based pricing</div><div class="cset" style="grid-template-columns:repeat(4,1fr)">'+
    Object.keys(lab).map(k=>'<div class="field"><label>'+lab[k]+'</label><input value="'+P[k]+'" onchange="AUD_VB_PARAMS.'+k+'=+this.value.replace(\',\',\'.\')||0;audBeheerLog(\'Value based: '+lab[k].toLowerCase()+' gewijzigd naar \'+this.value)"></div>').join('')+'</div>'+
    '<table class="ctable" style="margin-top:12px"><thead><tr><th>Categorie</th><th>Standaardgewicht</th><th>Hulptekst</th></tr></thead><tbody>'+
    AUD_VB_CATS.map((c,i)=>'<tr><td><b>'+hx(c.cat)+'</b></td><td><select class="cin" style="width:auto" onchange="AUD_VB_CATS['+i+'].g=+this.value;audBeheerLog(\'Value based: standaardgewicht '+hx(c.cat).replace(/\'/g,'')+' gewijzigd naar \'+this.value)">'+[1,2,3].map(g=>'<option'+(g===c.g?' selected':'')+'>'+g+'</option>').join('')+'</select></td><td class="chint">'+hx(c.hint)+'</td></tr>').join('')+
    '</tbody></table><div class="chint" style="margin-top:8px">Geldt voor nieuwe calculaties. Alleen in deze sessie, nog niet centraal opgeslagen.</div></div>';
}

/* ===== Opslaan van calculaties (+ concept-offerte) en doorwerking in stap 1 t/m 4 ===== */
const STORE={items:{},db:null,mode:'geheugen',loaded:false};
function slug(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,80)||'onbekend';}
function stClone(o){return JSON.parse(JSON.stringify(o));}
function packOFF(o){if(!o)return null;const c=stClone(o);const f=c.f||{};
  Object.keys(f).forEach(k=>{const v=f[k];if(typeof v==='string'&&(v.startsWith('data:')||v.startsWith('blob:'))){const key=Object.keys(VVA).find(x=>VVA[x]===v);if(key)f[k]='@VVA:'+key;else if(v.startsWith('data:image')&&v.length<120000)f[k]=v;else delete f[k];}});
  return c;}
function unpackOFF(c){if(!c)return null;const o=stClone(c);const f=o.f||{};Object.keys(f).forEach(k=>{const v=f[k];if(typeof v==='string'&&v.startsWith('@VVA:'))f[k]=VVA[v.slice(5)]||'';});
  o.custom=o.custom||[];o.extraMods=o.extraMods||[];o.inc=o.inc||{};o.rev=o.rev||{};o.notes=o.notes||{};o.wide=o.wide||{};return o;}
function stVestiging(naam){const r=leadRow(naam);if(r&&r.dataset.vestiging)return r.dataset.vestiging;const p=presProspects[naam];return (p&&p.vestiging)||(USER.scope==='vestiging'?USER.vestiging:'Dordrecht');}
function leadRow(naam){return [...document.querySelectorAll('#prospectRows tr')].find(r=>{const c=r.querySelector('.cellmain');return c&&c.textContent.trim()===naam;});}
function offRow(naam){return [...document.querySelectorAll('#offRows tr')].find(r=>{const c=r.querySelector('.cellmain');return c&&c.textContent.trim()===naam;});}
function calcSig(){try{return JSON.stringify(CALC);}catch(e){return '';}}

/* laden bij start: gedeelde opslag (db) als die er is, anders lokaal in deze browser */
(async()=>{
  await new Promise(r=>setTimeout(r,0));
  try{STORE.db=window.claude&&claude.use?await claude.use('db'):null;}catch(e){STORE.db=null;}
  try{
    if(STORE.db){STORE.mode='gedeeld';const snap=await STORE.db.collection('audit_calculaties').get();snap.docs.forEach(d=>{const v=d.data();if(v&&v.naam)STORE.items[v.naam]=v;});}
    else{STORE.mode='lokaal';let raw=null;try{raw=localStorage.getItem('offertestraat.audit.calculaties');}catch(e){}if(raw){const v=JSON.parse(raw);Object.assign(STORE.items,v||{});}}
  }catch(e){STORE.mode=STORE.db?'gedeeld (niet bereikbaar)':'geheugen';}
  STORE.loaded=true;
  Object.values(STORE.items).forEach(stApplyEverywhere);
  const cur=document.getElementById('calcProspect').value;if(STORE.items[cur]&&calcSig()!==JSON.stringify(STORE.items[cur].calc)){CALC=stClone(STORE.items[cur].calc);renderCalc();}
  calcSaveState();
})();

async function stPersist(item){
  if(STORE.db){await STORE.db.collection('audit_calculaties').doc(slug(item.naam)).set(item);return 'gedeeld';}
  try{localStorage.setItem('offertestraat.audit.calculaties',JSON.stringify(STORE.items));return 'lokaal';}catch(e){return 'geheugen';}
}
let SAVING=false;
async function calcSave(){
  if(SAVING)return;const naam=document.getElementById('calcProspect').value;
  if(!CALC.entities.length){toast('Voeg minimaal één entiteit toe voordat je opslaat');return;}
  const R=calcCompute(),prev=STORE.items[naam];
  const item={naam,nr:CALC.nr,vestiging:stVestiging(naam),calc:stClone(CALC),
    concept:(OFF&&OFF.klant===naam)?packOFF(OFF):(prev?prev.concept:null),
    totaal:{jaar:Math.round(R.jaar*100)/100,maand:Math.round(R.maand*100)/100,eenmalig:Math.round(R.een.netto*100)/100,audit:R.aud&&R.aud.on?Math.round(R.aud.base*100)/100:0},
    offerteNr:(prev&&prev.offerteNr)||((offRow(naam)||{children:[]}).children[1]||{}).textContent||'OFF-2026-00'+(60+Object.keys(STORE.items).length),
    status:prev&&prev.status?prev.status:'Concept',versie:(prev&&prev.versie||0)+1,
    opgeslagen:new Date().toISOString(),door:USER.naam};
  if(JSON.stringify(item).length>250000){item.concept=item.concept?Object.assign({},item.concept,{f:Object.fromEntries(Object.entries(item.concept.f||{}).filter(([k,v])=>!(typeof v==='string'&&v.startsWith('data:'))))}):null;}
  SAVING=true;const btns=document.querySelectorAll('[data-save]');btns.forEach(b=>b.disabled=true);
  STORE.items[naam]=item;
  let waar;
  try{waar=await stPersist(item);}
  catch(e){waar=null;toast(e&&e.code==='not_granted'?'Opslaan niet toegestaan voor jouw rol; vraag bewerkrechten op deze pagina':'Opslaan is niet gelukt — probeer het opnieuw');}
  finally{SAVING=false;btns.forEach(b=>b.disabled=false);}
  if(!waar){calcSaveState();return;}
  stApplyEverywhere(item);calcSaveState();
  try{AUDIT.unshift({d:new Date(),wie:USER.naam,wat:'Calculatie '+item.nr+' opgeslagen ('+naam+', versie '+item.versie+')'});}catch(e){}
  toast('Calculatie '+item.nr+' opgeslagen'+(waar==='gedeeld'?'':waar==='lokaal'?' (in deze browser)':' (alleen deze sessie)')+' — bijgewerkt in Leads, Bedrijfspresentatie en Offertes');
}
/* een opgeslagen calculatie openen (vanuit stap 1, 2 of 4) */
function stLoad(naam){const it=STORE.items[naam];if(!it)return false;
  const cs=document.getElementById('calcProspect');if(![...cs.options].some(o=>o.text===naam))cs.add(new Option(naam));cs.value=naam;
  CALC=stClone(it.calc);if(it.concept){OFF=unpackOFF(it.concept);OFF.klant=naam;}renderCalc();calcSaveState();return true;}
function stOpenCalc(naam){if(!stLoad(naam)){calcSwitchProspect(naam);}go('calculatie');}
function stOpenConcept(naam){if(!stLoad(naam)){if(naam==='Sanitronics International'||naam==='PHI Factory B.V.'){ocOpenDemo(naam);return;}calcSwitchProspect(naam);}ocBuild();go('offerte-concept');}

/* doorwerking */
function stApplyEverywhere(it){stLead(it);stOfferte(it);updateMail();}
function stLead(it){
  let tr=leadRow(it.naam);
  if(!tr){const tb=document.getElementById('prospectRows');if(!tb)return;tr=document.createElement('tr');tr.dataset.status='In gesprek';tr.dataset.vestiging=it.vestiging;tr.dataset.bron='tel';
    tr.innerHTML='<td><div class="prospectcell"><span class="initials i-navy">'+hx(it.naam.split(/\s+/).slice(0,2).map(w=>w[0]).join('').toUpperCase())+'</span><div><div class="cellmain">'+hx(it.naam)+'</div><div class="cellsub"></div></div></div></td><td>—</td><td></td><td>'+hx(it.vestiging)+'</td>'+leadCells('tel','',it.vestiging)+'<td>zojuist</td><td><div class="rowicons"></div></td>';tb.prepend(tr);}
  if(['Nieuw','In gesprek'].includes(tr.dataset.status)){tr.dataset.status='In gesprek';}
  const st=tr.children[2];if(st&&!/Offerte uitgebracht|onboarding|afgerond/i.test(st.textContent))st.innerHTML='<span class="pill p-teal">In gesprek</span>';
  const sub=tr.querySelector('.cellsub');if(sub)sub.innerHTML='<span class="pill p-gray" style="font-size:10.5px;padding:1px 7px">'+hx(it.nr)+'</span> '+eur0(it.totaal.jaar)+' p/j';
  const ic=tr.querySelector('.rowicons');if(ic&&!ic.querySelector('[data-calc-open]'))ic.insertAdjacentHTML('afterbegin','<button class="iconbtn" data-calc-open title="Open calculatie" onclick="event.stopPropagation();stOpenCalc(\''+it.naam.replace(/'/g,"\\'")+'\')"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="2" width="16" height="20" rx="2"/><line x1="8" y1="6" x2="16" y2="6"/><line x1="8" y1="11" x2="8" y2="11.01"/><line x1="12" y1="11" x2="12" y2="11.01"/><line x1="16" y1="11" x2="16" y2="11.01"/><line x1="8" y1="15" x2="8" y2="15.01"/><line x1="12" y1="15" x2="12" y2="15.01"/><line x1="16" y1="15" x2="16" y2="18"/></svg></button>');
  if(!presProspects[it.naam]){presProspects[it.naam]={aanhef:'',email:'',vestiging:it.vestiging};if(typeof presFill==='function')presFill();}
  tr.dataset.scope=scoped(tr.dataset.vestiging)?'1':'0';applyPros();
}
function stOfferte(it){
  let tr=offRow(it.naam);const ob=document.getElementById('offRows');if(!ob)return;
  if(!tr){tr=document.createElement('tr');tr.className='clickable';tr.dataset.status=it.status||'Concept';tr.dataset.vestiging=it.vestiging;
    tr.innerHTML='<td><div class="prospectcell"><span class="initials i-teal">'+hx(it.naam.split(/\s+/).slice(0,2).map(w=>w[0]).join('').toUpperCase())+'</span><div><div class="cellmain">'+hx(it.naam)+'</div><div class="cellsub"></div></div></div></td><td></td><td class="amount"></td><td><span class="pill p-gray">Concept</span></td><td>'+hx(it.vestiging)+'</td><td></td><td><div class="rowicons"></div></td>';ob.prepend(tr);}
  tr.onclick=()=>stOpenConcept(it.naam);
  tr.children[1].textContent=it.offerteNr||tr.children[1].textContent;
  tr.children[2].textContent=eur0(it.totaal.jaar)+(it.totaal.eenmalig?' + '+eur0(it.totaal.eenmalig)+' eenm.':'');
  const sub=tr.querySelector('.cellsub');if(sub)sub.textContent='calculatie '+it.nr+' · versie '+it.versie+' · '+it.door;
  tr.children[5].textContent=new Date(it.opgeslagen).toLocaleDateString('nl-NL',{day:'2-digit',month:'short',year:'numeric'});
  tr.dataset.scope=scoped(tr.dataset.vestiging)?'1':'0';
  if(typeof filterOff==='function')filterOff(currentOffFilter,null);
}
function calcSaveState(){
  const el=document.getElementById('calcSaveState');if(!el)return;
  const naam=document.getElementById('calcProspect').value,it=STORE.items[naam];
  if(!it){el.innerHTML='<span class="pill p-gray">Nog niet opgeslagen</span>';return;}
  const dirty=JSON.stringify(it.calc)!==calcSig();
  el.innerHTML=(dirty?'<span class="pill p-crimson">Niet-opgeslagen wijzigingen</span> ':'<span class="pill p-mint">Opgeslagen</span> ')+'<span style="font-size:12px;color:var(--muted)">versie '+it.versie+' · '+fmtD(it.opgeslagen)+' · '+hx(it.door)+(STORE.mode==='lokaal'?' · in deze browser':'')+'</span>';
}
/* stap 2: opgeslagen calculatie tonen in de voorbereiding */
var _um0=updateMail;updateMail=function(){_um0();const box=document.getElementById('mailBody');if(!box)return;const naam=(document.getElementById('presProspect')||{}).value,it=STORE.items[naam];
  if(it)box.insertAdjacentHTML('afterbegin','<div class="splitnote" style="margin:0 0 12px"><b>Opgeslagen calculatie '+hx(it.nr)+'</b> (versie '+it.versie+', '+fmtD(it.opgeslagen)+')<br>'+eur(it.totaal.jaar)+' per jaar · '+eur(it.totaal.eenmalig)+' eenmalig<br><a class="calclink" style="display:inline" onclick="stOpenCalc(\''+naam.replace(/'/g,"\\'")+'\')">Open calculatie</a> · <a class="calclink" style="display:inline" onclick="stOpenConcept(\''+naam.replace(/'/g,"\\'")+'\')">Open concept-offerte</a></div>');};
var _pnc2=presNaarCalc;presNaarCalc=function(){const naam=document.getElementById('presProspect').value;
  if(STORE.items[naam]){stLoad(naam);CALC.menukaart=[...kaartSel];renderCalc();go('calculatie');toast('Opgeslagen calculatie '+CALC.nr+' geopend');return;}_pnc2();};

/* ===== Testbevindingen: melden vanuit elk scherm, gedeelde lijst ===== */
const FB={items:[],db:null,user:null,me:null,owner:false,mode:'geheugen',loaded:false};
const FB_TYPES=['Fout','Rekenregel','Onduidelijk','Verbetering','Nieuwe wens','Eindoordeel'];
const FB_PRIO={Must:'Must have',Should:'Should have',Could:'Could have'};
const FB_STATUS=['Nieuw','In behandeling','Opgenomen in bouw','Opgelost','Afgewezen'];
const FB_SCHERM={dashboard:'Dashboard',prospects:'1 Leads','nieuwe-prospect':'1 Leads – nieuwe lead',presentatie:'2 Bedrijfspresentatie',calculatie:'3 Calculatie',offertes:'4 Offertes','nieuwe-offerte':'4 Offertes – nieuwe offerte','offerte-concept':'4 Offertes – concept-offerte','offerte-detail':'4 Offertes – detail',klantportaal:'4 Offertes – klantportaal',klanten:'5 Klant aanmaken',opdrachten:'6 Opdrachtbevestigingen',herbevestig:'6 Opdrachtbevestigingen – herbevestigen',onboarding:'7 Onboarding',klantinfo:'Klantinformatie',bestuur:'Bestuursoverzicht',beheer:'Beheer',bevindingen:'Testbevindingen'};
function fbPage(){if(document.getElementById('pv')&&document.getElementById('pv').classList.contains('open'))return 'Klantweergave (voorstelpagina)';const a=document.querySelector('.page.active');const id=a?a.id.replace('page-',''):'';return FB_SCHERM[id]||id||'Onbekend';}
function fbContext(){const c=document.getElementById('calcProspect');const p=c&&c.value?c.value:'';let k='';try{k=typeof klantNaam==='function'?klantNaam():'';}catch(e){}return {lead:p,klant:k&&k!=='[klant]'?k:''};}
function fbEsc(s){return String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function fbOpts(arr,cur,all){return (all?'<option value="">'+all+'</option>':'')+arr.map(o=>{const v=Array.isArray(o)?o[0]:o,l=Array.isArray(o)?o[1]:o;return '<option value="'+fbEsc(v)+'"'+(v===cur?' selected':'')+'>'+fbEsc(l)+'</option>';}).join('');}
function fbSaveLocal(){try{localStorage.setItem('offertestraat.audit.bevindingen',JSON.stringify(FB.items));}catch(e){}}
async function fbLoad(manual){
  try{
    if(FB.db){const snap=await FB.db.collection('audit_bevindingen').get();FB.items=snap.docs.map(d=>Object.assign({id:d.id},d.data()));FB.mode='Gedeelde lijst: alle testers zien dezelfde meldingen';}
    else{let raw=null;try{raw=localStorage.getItem('offertestraat.audit.bevindingen');}catch(e){}FB.items=raw?JSON.parse(raw):[];FB.mode='Lokaal opgeslagen in deze browser (geen gedeelde lijst beschikbaar)';}
  }catch(e){FB.mode='Gedeelde lijst niet bereikbaar, probeer later opnieuw';}
  FB.loaded=true;fbRender();fbBadge();if(manual)toast('Bevindingen ververst');
}
(async()=>{
  await new Promise(r=>setTimeout(r,0));
  try{FB.db=(typeof STORE!=='undefined'&&STORE.db)||(window.claude&&claude.use?await claude.use('db'):null);}catch(e){FB.db=null;}
  try{FB.user=window.claude&&claude.use?await claude.use('user'):null;}catch(e){FB.user=null;}
  try{if(FB.user){FB.me=await FB.user.me();FB.owner=await FB.user.isOwner();}}catch(e){}
  if(!window.claude)FB.owner=true; // los bestand: eigenaar is degene die het opent
  await fbLoad(false);
})();
function fbBadge(){const n=FB.items.filter(i=>(i.status||'Nieuw')==='Nieuw').length;const b=document.getElementById('fbNavCount');if(b){b.textContent=n;b.style.display=n?'':'none';}}
function fbOpen(){
  const ctx=fbContext(),pg=fbPage();FB.draft={scherm:pg,lead:ctx.lead,klant:ctx.klant,rol:USER.rol+(USER.scope==='vestiging'?' · '+USER.vestiging:'')};
  let naam='';try{naam=localStorage.getItem('offertestraat.audit.tester')||'';}catch(e){}
  if(!naam&&FB.me&&FB.me.name)naam=FB.me.name;
  const box=document.getElementById('fbBox');
  box.innerHTML='<span class="fb-tag">Testomgeving</span><h2>Testbevinding melden</h2><div class="fb-note"><b>Dit formulier is voor testers van Opmaat.</b> Meld hier wat in de app niet werkt, onduidelijk is of beter kan. Je melding gaat naar het ontwikkelteam, niet naar een klant of collega.</div><div class="cellsub">Eén onderwerp per melding. Kijk eerst bij Testbevindingen of het al gemeld is.</div>'+
   '<div class="fb-ctx">Scherm: <b>'+fbEsc(pg)+'</b> · Rol: <b>'+fbEsc(FB.draft.rol)+'</b>'+(ctx.lead?' · Lead: <b>'+fbEsc(ctx.lead)+'</b>':'')+'<br>Dit wordt automatisch meegestuurd.</div>'+
   '<div class="fb-grid"><div class="field full"><label>Jouw naam <span class="req">*</span></label><input id="fbNaam" value="'+fbEsc(naam)+'" placeholder="Voor- en achternaam"></div>'+
   '<div class="field"><label>Type <span class="req">*</span></label><select id="fbType">'+fbOpts(FB_TYPES,'Fout')+'</select></div>'+
   '<div class="field"><label>Prioriteit <span class="req">*</span></label><select id="fbPrio">'+fbOpts(Object.entries(FB_PRIO),'Should')+'</select></div>'+
   '<div class="field full"><label>Scherm</label><select id="fbScherm">'+fbOpts([...new Set([pg,'Klantweergave (voorstelpagina)',...Object.values(FB_SCHERM),'Algemeen / hele tool'])],pg)+'</select></div>'+
   '<div class="field full"><label>Wat zie je? <span class="req">*</span></label><textarea id="fbWat" placeholder="Wat deed je en wat gebeurde er? Noem het veld, bedrag of de knop."></textarea></div>'+
   '<div class="field full"><label>Wat had je verwacht of wat stel je voor?</label><textarea id="fbVerw" placeholder="Hoe moet het volgens jou werken?"></textarea></div></div>'+
   '<div class="fb-act"><button class="btn btn-ghost" onclick="fbClose()">Annuleren</button><button class="btn btn-primary" id="fbSend" onclick="fbSubmit()">Testbevinding versturen</button></div>';
  document.getElementById('fbModal').classList.add('open');
  setTimeout(()=>document.getElementById(naam?'fbWat':'fbNaam').focus(),30);
}
function fbClose(){document.getElementById('fbModal').classList.remove('open');}
async function fbSubmit(){
  const naam=document.getElementById('fbNaam').value.trim(),wat=document.getElementById('fbWat').value.trim();
  if(!naam||!wat){toast('Vul je naam en "Wat zie je?" in');return;}
  try{localStorage.setItem('offertestraat.audit.tester',naam);}catch(e){}
  const btn=document.getElementById('fbSend');btn.disabled=true;btn.textContent='Versturen…';
  if(FB.db)await fbLoad(false);
  const nr=FB.items.reduce((m,i)=>Math.max(m,+i.nr||0),0)+1;
  const it={nr,tester:naam,testerId:(FB.me&&FB.me.id)||null,type:document.getElementById('fbType').value,prio:document.getElementById('fbPrio').value,
    scherm:document.getElementById('fbScherm').value,wat,verwacht:document.getElementById('fbVerw').value.trim(),rol:FB.draft.rol,lead:FB.draft.lead,klant:FB.draft.klant,
    status:'Nieuw',notitie:'',d:new Date().toISOString(),scherm_px:window.innerWidth+'×'+window.innerHeight,browser:navigator.userAgent.slice(0,160)};
  const id='b'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
  try{
    if(FB.db){await FB.db.collection('audit_bevindingen').doc(id).set(it);}
    FB.items.push(Object.assign({id},it));if(!FB.db)fbSaveLocal();
    fbClose();fbRender();fbBadge();toast('Bevinding #'+nr+' is verstuurd. Dank je!');
  }catch(e){btn.disabled=false;btn.textContent='Versturen';toast('Versturen lukte niet. Je tekst staat er nog; probeer het opnieuw.');}
}
async function fbSet(id,key,val){
  const it=FB.items.find(i=>i.id===id);if(!it)return;it[key]=val;
  try{if(FB.db){const c=Object.assign({},it);delete c.id;await FB.db.collection('audit_bevindingen').doc(id).set(c);}else fbSaveLocal();fbBadge();if(key==='status'){fbRender();toast('Status van #'+it.nr+': '+val);}}
  catch(e){toast('Opslaan lukte niet. Je hebt mogelijk geen schrijfrechten.');}
}
function fbFilterSel(id,label,vals){const s=document.getElementById(id);if(!s)return;const cur=s.value;s.innerHTML=fbOpts(vals,cur,label);if(cur&&![...s.options].some(o=>o.value===cur))s.value='';}
function fbRender(){
  const rows=document.getElementById('fbRows');if(!rows)return;
  const testers=[...new Set(FB.items.map(i=>i.tester))].sort(),schermen=[...new Set(FB.items.map(i=>i.scherm))].sort();
  fbFilterSel('fbFTester','Alle testers',testers);fbFilterSel('fbFType','Alle types',FB_TYPES);fbFilterSel('fbFPrio','Alle prioriteiten',Object.entries(FB_PRIO));
  fbFilterSel('fbFStatus','Alle statussen',FB_STATUS);fbFilterSel('fbFScherm','Alle schermen',schermen);
  const f={tester:fbV('fbFTester'),type:fbV('fbFType'),prio:fbV('fbFPrio'),status:fbV('fbFStatus'),scherm:fbV('fbFScherm')};
  const pr={Must:0,Should:1,Could:2};
  const list=FB.items.filter(i=>Object.keys(f).every(k=>!f[k]||(k==='status'?(i.status||'Nieuw'):i[k])===f[k])).sort((a,b)=>(pr[a.prio]-pr[b.prio])||(b.nr-a.nr));
  const all=FB.items;
  document.getElementById('fbKpis').innerHTML=[[all.length,'Meldingen totaal'],[all.filter(i=>i.prio==='Must').length,'Must have'],[all.filter(i=>(i.status||'Nieuw')==='Nieuw').length,'Nog niet beoordeeld'],[testers.length,'Testers']].map(k=>'<div class="card fb-kpi"><div class="n">'+k[0]+'</div><div class="l">'+k[1]+'</div></div>').join('');
  document.getElementById('fbMode').textContent=FB.mode+(FB.owner?' · jij beheert de status':'');
  rows.innerHTML=list.length?list.map(i=>{const st=i.status||'Nieuw';const d=i.d?new Date(i.d):null;
    return '<tr><td class="cellmain">#'+i.nr+'</td><td><div class="fb-txt">'+fbEsc(i.wat)+'</div>'+(i.verwacht?'<div class="fb-exp"><b>Verwacht / voorstel:</b> '+fbEsc(i.verwacht)+'</div>':'')+'</td>'+
      '<td><div class="cellmain" style="font-weight:600">'+fbEsc(i.scherm)+'</div><div class="cellsub">'+fbEsc(i.rol||'')+(i.lead?'<br>Lead: '+fbEsc(i.lead):'')+'</div></td>'+
      '<td><span class="fb-tag fb-t">'+fbEsc(i.type)+'</span><br><span class="fb-tag fb-p-'+fbEsc(i.prio)+'" style="margin-top:5px">'+fbEsc(FB_PRIO[i.prio]||i.prio)+'</span></td>'+
      '<td><div class="cellmain" style="font-weight:600">'+fbEsc(i.tester)+'</div><div class="cellsub">'+(d?d.toLocaleDateString('nl-NL',{day:'numeric',month:'short'})+' '+d.toLocaleTimeString('nl-NL',{hour:'2-digit',minute:'2-digit'}):'')+'</div></td>'+
      '<td>'+(FB.owner?'<select onchange="fbSet(\''+i.id+'\',\'status\',this.value)">'+fbOpts(FB_STATUS,st)+'</select><textarea placeholder="Notitie / reactie" onchange="fbSet(\''+i.id+'\',\'notitie\',this.value.trim())">'+fbEsc(i.notitie||'')+'</textarea>':'<div class="fb-st">'+fbEsc(st)+'</div>'+(i.notitie?'<div class="cellsub" style="white-space:pre-wrap;max-width:200px;margin-top:4px">'+fbEsc(i.notitie)+'</div>':''))+'</td></tr>';}).join('')
   :'<tr><td colspan="6" style="text-align:center;padding:34px;color:var(--muted)">'+(FB.items.length?'Geen meldingen met deze filters.':'Nog geen bevindingen gemeld. Gebruik de rode knop <b>Testbevinding melden</b> rechtsonder.')+'</td></tr>';
}
function fbV(id){const e=document.getElementById(id);return e?e.value:'';}
async function fbExport(){
  const cols=[['nr','Nr'],['d','Datum'],['tester','Tester'],['rol','Rol'],['scherm','Scherm'],['lead','Lead'],['type','Type'],['prio','Prioriteit'],['wat','Wat zie je'],['verwacht','Verwacht / voorstel'],['status','Status'],['notitie','Notitie'],['scherm_px','Schermformaat']];
  const q=v=>'"'+String(v==null?'':v).replace(/"/g,'""')+'"';
  const csv='﻿'+cols.map(c=>q(c[1])).join(';')+'\n'+FB.items.slice().sort((a,b)=>a.nr-b.nr).map(i=>cols.map(c=>q(c[0]==='prio'?(FB_PRIO[i.prio]||i.prio):c[0]==='status'?(i.status||'Nieuw'):c[0]==='d'&&i.d?new Date(i.d).toLocaleString('nl-NL'):i[c[0]])).join(';')).join('\n');
  const fn='Opmaat_testbevindingen_'+new Date().toISOString().slice(0,10)+'.csv';
  try{const dl=window.claude&&claude.use?await claude.use('downloads'):null;
    if(dl){await dl.save({filename:fn,data:csv});return;}
  }catch(e){if(e&&e.code==='declined')return;}
  try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download=fn;a.click();}catch(e){toast('Exporteren lukt hier niet');}
}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.getElementById('fbModal').classList.contains('open')){e.stopImmediatePropagation();fbClose();}},true);

renderServices();
updateVierOgen();
renderCalc();
leadsInit();
demoRowsDordrecht();
demoSanitronicsRows();
applyUser();
presFill();
document.getElementById('calcUpExtra').addEventListener('input',calcUpdate);
renderKG();
renderKaart();
(function(){
  const sel=document.getElementById('pfKeuze');
  if(sel)sel.addEventListener('change',function(){
    document.getElementById('pfNote').textContent=this.value==='geen'
      ?'Er wordt geen platformverhaal meegestuurd \u2014 alleen de dienstofferte(s).'
      :'Wordt als overkoepelend document met de offerte(s) meegestuurd, ongeacht het type dienst.';
  });
})();
