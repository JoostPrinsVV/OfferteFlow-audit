/* ===== Opmaat — beheerdersdashboard over alle disciplines =====
   Leest per discipline wat in deze browser is bewaard (leads, offertes, opdrachtbevestigingen,
   onboarding, reviews, logboek, testbevindingen). Is een discipline nog niet geopend, dan komen
   de beginstand uit haar eigen pagina en de demogegevens uit shared/js/seed.js.
   Het dashboard wijzigt alleen testbevindingen (status en notitie); de rest is alleen-lezen. */

const $=(s,r)=>(r||document).querySelector(s),$$=(s,r)=>[...(r||document).querySelectorAll(s)];
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ls={get(k,d){try{const v=localStorage.getItem('offertestraat.'+k);return v?JSON.parse(v):d;}catch(e){return d;}},set(k,v){try{localStorage.setItem('offertestraat.'+k,JSON.stringify(v));}catch(e){}}};
const eur0=n=>'€ '+Math.round(n).toLocaleString('nl-NL');
const bedrag=t=>{const m=String(t||'').match(/€\s*([\d.]+)(?:,(\d+))?/);return m?+m[1].replace(/\./g,'')+(m[2]?+('0.'+m[2]):0):0;};
const MND={jan:0,feb:1,mrt:2,maa:2,apr:3,mei:4,jun:5,jul:6,aug:7,sep:8,okt:9,nov:10,dec:11};
function datum(t){const m=String(t||'').toLowerCase().match(/(\d{1,2})\s+([a-z]{3})[a-z.]*\s+(\d{4})/);return m&&MND[m[2]]!==undefined?new Date(+m[3],MND[m[2]],+m[1]):null;}
function dagen(d){return d?Math.floor((Date.now()-d.getTime())/864e5):null;}
function oud(n){return n==null?'':n<1?'vandaag':n<60?n+' dagen':n<730?Math.round(n/30)+' maanden':(n/365).toLocaleString('nl-NL',{maximumFractionDigits:1})+' jaar';}
const PILL={Concept:'p-gray',Verzonden:'p-teal',Geaccepteerd:'p-mint',Bevestigd:'p-mint',Afgewezen:'p-crimson',Geannuleerd:'p-crimson'};
const pill=s=>'<span class="pill '+(PILL[s]||'p-gray')+'">'+esc(s)+'</span>';
const RV={aangevraagd:'Wacht op review',directie:'Wacht op directie',afgewezen:'Afgewezen in review',goedgekeurd:'Goedgekeurd'};
const ALG={k:'algemeen',t:'Algemeen',kort:'AL'};
let DATA=[],F={disc:'alle',tab:'overzicht',status:'alle',q:'',fb:{status:'',prio:'',type:''}};

/* ---------- Gedeelde opslag (alleen als Claude-artifact) ----------
   Dan komen de gegevens uit de database van de artifact, zodat je het werk van alle collega's ziet. */
let DB=null;
async function dbStart(){try{DB=window.claude&&claude.use?await claude.use('db'):null;}catch(e){DB=null;}}
function dbLees(col){return Promise.race([DB.collection(col).get().then(s=>s.docs.map(d=>Object.assign({id:d.id},d.data()))),new Promise(r=>setTimeout(()=>r(null),10000))]).catch(()=>null);}
function bewaar(naam,inhoud,type){
  const lokaal=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([inhoud],{type:type||'text/csv'}));a.download=naam;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},500);};
  if(!(window.claude&&claude.use)){lokaal();return;}
  claude.use('downloads').then(dl=>dl?dl.save({filename:naam,data:inhoud}):lokaal()).catch(e=>{if(!(e&&e.code==='declined'))meld('Exporteren lukt hier niet');});
}

/* ---------- Gegevens per discipline ---------- */
function rijen(html){const t=document.createElement('table');t.innerHTML='<tbody>'+html+'</tbody>';return $$('tr',t);}
const tx=(r,s)=>{const e=s?$(s,r):r;return e?e.textContent.replace(/\s+/g,' ').trim():'';};
async function laad(d){
  let st=ls.get(d.k+'.staat',null);const inst=ls.get(d.k+'.instellingen',{});
  let rows=st&&st.v===2&&st.rows?st.rows:null,bron='bewaard',fb=null;
  if(!rows){bron='beginstand';rows={};
    try{const doc=new DOMParser().parseFromString(await (await fetch('../'+d.k+'/index.html',{cache:'no-store'})).text(),'text/html');
      ['prospectRows','offRows','obRows'].forEach(id=>{const e=doc.getElementById(id);rows[id]=e?e.innerHTML:'';});}catch(e){bron='niet bereikbaar';}}
  if(DB){                                            // gedeelde onderdelen gaan voor op wat in deze browser staat
    const delen=await dbLees(d.k+'_staat');
    if(delen){bron='gedeeld';st=Object.assign({},st&&st.v===2?st:{});
      delen.forEach(x=>{if(x.v!==2||typeof x.json!=='string')return;
        try{if(x.id==='leads')rows.prospectRows=x.json;else if(x.id==='offertes')rows.offRows=x.json;
          else if(x.id==='ob'){const o=JSON.parse(x.json);rows.obRows=o.rows||'';st.ob=o.map||[];}
          else if(['onb','klant','reviews','log'].includes(x.id))st[x.id]=JSON.parse(x.json);}catch(e){}});}
    const l=await dbLees(d.k+'_bevindingen');if(l)fb=l;
  }
  const reviews=(st&&st.reviews)||{},klant=new Set((st&&st.klant)||KLANT_SEED),onb=(st&&st.onb)||ONB_SEED(),obMap=new Map((st&&st.ob)||[]);
  const leads=rijen(rows.prospectRows||'').map(r=>({naam:tx(r,'.cellmain'),contact:tx(r.children[1]),status:r.dataset.status||'',vest:r.dataset.vestiging||''})).filter(l=>l.naam);
  const offertes=rijen(rows.offRows||'').map(r=>{const naam=tx(r,'.cellmain'),dt=datum(tx(r.children[5])),rv=reviews[naam];
    return {naam,nr:tx(r.children[1]),bedrag:bedrag(tx(r.children[2])),status:r.dataset.status||'',vest:r.dataset.vestiging||'',datumTxt:tx(r.children[5]),dt,dagen:dagen(dt),review:rv&&rv.status!=='geen'?rv.status:'',zelf:!!(rv&&rv.zelf&&rv.status==='goedgekeurd'),reviewer:rv?(rv.reviewer||''):'',aanvrager:rv?rv.aanvrager:''};}).filter(o=>o.naam);
  const obs=rijen(rows.obRows||'').map(r=>{const dt=datum(tx(r.children[4]));return {nr:tx(r.children[0]),naam:tx(r,'.prospectcell .cellmain'),offerte:tx(r.children[2]),status:r.dataset.status||'',datumTxt:tx(r.children[4]),dagen:dagen(dt),bedrag:bedrag(tx(r.children[5]))};}).filter(o=>o.nr);
  const taken=Object.entries(onb).flatMap(([naam,o])=>o.tasks.map(t=>Object.assign({naam},t)));
  return {d,bron,herinner:+inst.herinnerDagen||14,leads,offertes,obs,onb,taken,klant,obMap,reviews,
    log:((st&&st.log)||[]).map(a=>({d:new Date(a.d),wie:a.wie,wat:a.wat,disc:d})),
    fb:(fb||ls.get(d.k+'.bevindingen',[])).map(i=>Object.assign({},i,{disc:d}))};
}
let ALG_FB=null;
async function laadAlles(){if(DB===null)await dbStart();DATA=await Promise.all(DISCIPLINES.map(laad));if(DB){const l=await dbLees('algemeen_bevindingen');if(l)ALG_FB=l;}teken();}
function zicht(){return DATA.filter(x=>F.disc==='alle'||x.d.k===F.disc);}
function fbAlle(){return DATA.flatMap(x=>x.fb).concat((ALG_FB||ls.get('algemeen.bevindingen',[])).map(i=>Object.assign({},i,{disc:ALG})));}

/* ---------- Openstaande workflows ---------- */
function workflows(x){
  const w=[],link=(p)=>'../'+x.d.k+'/index.html#'+p,mk=(soort,t,s,n,page,laat)=>w.push({soort,t,s,dagen:n,href:link(page),laat:!!laat,disc:x.d});
  Object.entries(x.reviews).forEach(([naam,r])=>{if(['aangevraagd','directie','afgewezen'].includes(r.status))mk('review',naam,RV[r.status]+(r.aanvrager?' · ingediend door '+r.aanvrager:''),dagen(r.aangevraagdOp?new Date(r.aangevraagdOp):null),'offertes',r.status==='afgewezen');});
  x.offertes.filter(o=>o.status==='Verzonden').forEach(o=>mk('klant',o.naam,o.nr+' · '+eur0(o.bedrag)+' · wacht op reactie van de klant',o.dagen,'offertes',o.dagen!=null&&o.dagen>x.herinner));
  x.offertes.filter(o=>o.status==='Geaccepteerd'&&!x.klant.has(o.naam)).forEach(o=>mk('aanmaken',o.naam,o.nr+' · geaccepteerd, klant nog niet aangemaakt in AFAS en Ilse',o.dagen,'klanten',true));
  x.obs.filter(o=>o.status==='Concept').forEach(o=>mk('ob',o.naam,o.nr+' · opdrachtbevestiging nog niet verstuurd',o.dagen,'opdrachten'));
  x.obs.filter(o=>o.status==='Verzonden').forEach(o=>mk('ob',o.naam,o.nr+' · wacht op ondertekening (PKI)',o.dagen,'opdrachten',o.dagen!=null&&o.dagen>x.herinner));
  Object.entries(x.onb).forEach(([naam,o])=>{const open=o.tasks.filter(t=>t.status!=='done'),u=open.filter(t=>t.urgent).length;if(open.length)mk('onboarding',naam,open.length+' open ta'+(open.length===1?'ak':'ken')+(u?' · '+u+' urgent':'')+' · gestart '+o.start,null,'onboarding',u>0);});
  return w;
}
const WF={review:['Review en goedkeuring','Offertes die wachten op een reviewer of de directie, of zijn afgewezen'],klant:['Wacht op de klant','Verzonden offertes zonder reactie'],aanmaken:['Klant aanmaken','Geaccepteerde offertes waarvoor de klant nog niet is aangemaakt'],ob:['Opdrachtbevestigingen','Nog te versturen of wachtend op ondertekening'],onboarding:['Onboarding','Trajecten met open taken']};

/* ---------- Tekenen ---------- */
function kpi(n,l,s,warn){return '<div class="kpi'+(warn?' warn':'')+'"><b>'+n+'</b><span>'+l+'</span>'+(s?'<small>'+s+'</small>':'')+'</div>';}
function tag(d){return '<span class="dtag d-'+d.k+'">'+esc(d.t)+'</span>';}
function tekenOverzicht(){
  const Z=zicht(),som=f=>Z.reduce((s,x)=>s+f(x),0),W=Z.flatMap(workflows);
  const open=x=>x.offertes.filter(o=>['Concept','Verzonden'].includes(o.status));
  let h='<div class="kpis">'+kpi(som(x=>x.leads.filter(l=>!/onboarding|afgerond/i.test(l.status)).length),'Actieve leads',som(x=>x.leads.filter(l=>l.status==='Nieuw').length)+' nieuw')+
    kpi(som(x=>open(x).length),'Openstaande offertes',eur0(som(x=>open(x).reduce((s,o)=>s+o.bedrag,0)))+' totaal')+
    kpi(W.filter(w=>w.soort==='review').length,'Wacht op review','vier ogen, vóór delen met de klant',W.some(w=>w.soort==='review'))+
    kpi(W.filter(w=>w.laat).length,'Opvolging nodig','te laat of geblokkeerd',W.some(w=>w.laat))+
    kpi(som(x=>x.taken.filter(t=>t.status!=='done').length),'Open onboardingtaken',som(x=>Object.keys(x.onb).length)+' trajecten')+'</div>';
  h+='<div class="dgrid">'+Z.map(x=>{const st=s=>x.offertes.filter(o=>o.status===s),acc=st('Geaccepteerd').length,afw=st('Afgewezen').length,w=workflows(x);
    const stappen=[['Leads',x.leads.length],['Offertes in concept',st('Concept').length],['Offertes verzonden',st('Verzonden').length],['Offertes geaccepteerd',acc],['Opdracht bevestigd',x.obs.filter(o=>o.status==='Bevestigd').length],['In onboarding',Object.keys(x.onb).length]],max=Math.max(1,...stappen.map(s=>s[1]));
    return '<section class="card dcard"><div class="dc-h"><div>'+tag(x.d)+'<h2>'+esc(x.d.t)+'</h2></div><a class="btn btn-navy" href="../'+x.d.k+'/index.html">Open '+esc(x.d.t)+'</a></div>'+
      '<div class="dc-n"><div><b>'+eur0(open(x).reduce((s,o)=>s+o.bedrag,0))+'</b><span>openstaande offertewaarde</span></div><div><b>'+(acc+afw?Math.round(acc/(acc+afw)*100)+'%':'—')+'</b><span>conversie ('+acc+' van '+(acc+afw)+' beslist)</span></div><div><b>'+w.length+'</b><span>openstaande workflows'+(w.filter(i=>i.laat).length?' · '+w.filter(i=>i.laat).length+' vragen opvolging':'')+'</span></div></div>'+
      '<div class="pijp" role="img" aria-label="Pijplijn '+esc(x.d.t)+': '+stappen.map(s=>s[0]+' '+s[1]).join(', ')+'">'+stappen.map(s=>'<div class="pj" title="'+esc(s[0])+': '+s[1]+'"><span>'+s[0]+'</span><div class="pj-b"><i style="width:'+(s[1]/max*100)+'%"></i></div><b>'+s[1]+'</b></div>').join('')+'</div>'+
      '<p class="bron">'+(x.bron==='bewaard'?'Stand uit deze browser.':x.bron==='beginstand'?'Beginstand: deze discipline is in deze browser nog niet gebruikt.':'De gegevens van deze discipline zijn niet bereikbaar.')+'</p></section>';}).join('')+'</div>';
  const log=Z.flatMap(x=>x.log).sort((a,b)=>b.d-a.d).slice(0,12);
  h+='<section class="card"><div class="c-h"><h2>Recente activiteit</h2><span>'+(log.length?'laatste '+log.length:'')+'</span></div>'+(log.length?'<div class="tw"><table><thead><tr><th>Moment</th><th>Discipline</th><th>Gebruiker</th><th>Actie</th></tr></thead><tbody>'+log.map(a=>'<tr><td class="nw">'+a.d.toLocaleString('nl-NL',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'})+'</td><td>'+tag(a.disc)+'</td><td>'+esc(a.wie)+'</td><td>'+esc(a.wat)+'</td></tr>').join('')+'</tbody></table></div>':'<div class="leeg"><b>Nog geen activiteit</b><span>Zodra er in een discipline wordt gewerkt, verschijnt het logboek hier.</span></div>')+'</section>';
  return h;
}
function tekenOffertes(){
  const Z=zicht(),q=F.q.toLowerCase(),stats=['alle','Concept','Verzonden','Geaccepteerd','Afgewezen'];
  const ok=o=>(F.status==='alle'||o.status===F.status)&&(!q||(o.naam+' '+o.nr+' '+o.vest).toLowerCase().includes(q));
  const alle=Z.flatMap(x=>x.offertes),n=s=>alle.filter(o=>s==='alle'||o.status===s).length;
  let h='<section class="card"><div class="filters">'+stats.map(s=>'<button class="fpill'+(F.status===s?' active':'')+'" onclick="F.status=\''+s+'\';teken()">'+(s==='alle'?'Alle statussen':s)+' <span class="cnt">'+n(s)+'</span></button>').join('')+
    '<div class="search"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.5" y2="16.5"/></svg><input id="zoek" placeholder="Zoek op klant, nummer of vestiging..." value="'+esc(F.q)+'" oninput="F.q=this.value;teken(true)"></div></div>';
  let totaal=0;
  h+='<div class="tw"><table><thead><tr><th>Klant</th><th>Offerte</th><th class="r">Bedrag</th><th>Status</th><th>Review</th><th>Vestiging</th><th>Aangemaakt</th><th>Opvolging</th><th></th></tr></thead>';
  Z.forEach(x=>{const l=x.offertes.filter(ok).sort((a,b)=>(b.dt||0)-(a.dt||0));totaal+=l.length;if(!l.length)return;
    h+='<tbody><tr class="groep"><td colspan="9">'+tag(x.d)+' <b>'+l.length+' offerte'+(l.length===1?'':'s')+'</b> · '+eur0(l.reduce((s,o)=>s+o.bedrag,0))+' · openstaand '+eur0(l.filter(o=>['Concept','Verzonden'].includes(o.status)).reduce((s,o)=>s+o.bedrag,0))+'</td></tr>'+
      l.map(o=>{const laat=o.status==='Verzonden'&&o.dagen!=null&&o.dagen>x.herinner,geenKlant=o.status==='Geaccepteerd'&&!x.klant.has(o.naam);
        const opv=laat?'<span class="pill p-crimson">Herinneren · '+oud(o.dagen)+'</span>':geenKlant?'<span class="pill p-crimson">Klant aanmaken</span>':o.status==='Verzonden'?'<span class="mut">wacht op klant</span>':o.status==='Concept'&&!o.review?'<span class="mut">nog niet ingediend</span>':'<span class="mut">—</span>';
        return '<tr><td><b>'+esc(o.naam)+'</b></td><td class="nw">'+esc(o.nr)+'</td><td class="r nw">'+eur0(o.bedrag)+'</td><td>'+pill(o.status)+'</td><td>'+(o.review?'<span class="pill '+(o.review==='goedgekeurd'?'p-mint':o.review==='afgewezen'?'p-crimson':'p-teal')+'">'+RV[o.review]+'</span>'+(o.zelf?'<br><span class="mut" title="Gereviewd door de indiener zelf: '+esc(o.reviewer)+'">zelf gereviewd</span>':o.reviewer&&o.review==='goedgekeurd'?'<br><span class="mut">door '+esc(o.reviewer)+'</span>':''):'<span class="mut">—</span>')+'</td><td>'+esc(o.vest)+'</td><td class="nw">'+esc(o.datumTxt)+'</td><td>'+opv+'</td><td class="r"><a class="lnk" href="../'+x.d.k+'/index.html#offertes">Openen</a></td></tr>';}).join('')+'</tbody>';});
  h+='</table></div>'+(totaal?'':'<div class="leeg"><b>Geen offertes gevonden</b><span>Pas het filter of de zoekterm aan.</span></div>')+'</section>';
  return h;
}
function tekenWorkflows(){
  const W=zicht().flatMap(workflows),laat=W.filter(w=>w.laat).length;
  let h='<div class="kpis">'+Object.keys(WF).map(k=>{const l=W.filter(w=>w.soort===k);return kpi(l.length,WF[k][0],l.filter(w=>w.laat).length?l.filter(w=>w.laat).length+' vragen opvolging':'op schema',l.some(w=>w.laat));}).join('')+'</div>';
  if(!W.length)return h+'<section class="card"><div class="leeg"><b>Geen openstaande workflows</b><span>Alles is afgehandeld.</span></div></section>';
  Object.keys(WF).forEach(k=>{const l=W.filter(w=>w.soort===k).sort((a,b)=>(b.laat-a.laat)||((b.dagen||0)-(a.dagen||0)));if(!l.length)return;
    h+='<section class="card"><div class="c-h"><div><h2>'+WF[k][0]+'</h2><p>'+WF[k][1]+'</p></div><span>'+l.length+' open</span></div>'+l.map(w=>'<div class="wf'+(w.laat?' laat':'')+'">'+tag(w.disc)+'<div class="wf-b"><b>'+esc(w.t)+'</b><span>'+esc(w.s)+'</span></div>'+
      (w.laat?'<span class="pill p-crimson">Opvolgen</span>':'')+(w.dagen!=null?'<span class="mut nw">'+oud(w.dagen)+'</span>':'')+'<a class="btn btn-ghost" href="'+w.href+'">Openen</a></div>').join('')+'</section>';});
  return h+(laat?'':'');
}

/* ---------- Testbevindingen (over alle disciplines) ---------- */
const FB_TYPES=['Fout','Rekenregel','Onduidelijk','Verbetering','Nieuwe wens','Eindoordeel'],FB_PRIO={Must:'Must have',Should:'Should have',Could:'Could have'},FB_STATUS=['Nieuw','In behandeling','Opgenomen in bouw','Opgelost','Afgewezen'];
function fbZicht(){const f=F.fb;return fbAlle().filter(i=>(F.disc==='alle'||i.disc.k===F.disc)&&(!f.status||(i.status||'Nieuw')===f.status)&&(!f.prio||i.prio===f.prio)&&(!f.type||i.type===f.type))
  .sort((a,b)=>(({Must:0,Should:1,Could:2})[a.prio]-({Must:0,Should:1,Could:2})[b.prio])||(new Date(b.d)-new Date(a.d)));}
function fbZet(disc,id,veld,v){
  const x=DATA.find(d=>d.d.k===disc),gedeeld=DB&&(disc==='algemeen'?ALG_FB:x&&x.bron==='gedeeld');
  if(gedeeld){const l=disc==='algemeen'?ALG_FB:x.fb,it=l.find(i=>i.id===id);if(!it)return;it[veld]=v;
    const c=Object.assign({},it);delete c.id;delete c.disc;
    DB.collection(disc+'_bevindingen').doc(id).set(c).then(()=>{if(veld==='status')meld('Status bijgewerkt: '+v);},()=>meld('Opslaan lukte niet. Je hebt mogelijk geen schrijfrechten.'));
    if(veld==='status')teken();return;}
  const l=ls.get(disc+'.bevindingen',[]),it=l.find(i=>i.id===id);if(!it)return;it[veld]=v;ls.set(disc+'.bevindingen',l);
  if(x)x.fb=l.map(i=>Object.assign({},i,{disc:x.d}));if(veld==='status'){teken();meld('Status bijgewerkt: '+v);}}
function tekenFb(){
  const alle=fbAlle().filter(i=>F.disc==='alle'||i.disc.k===F.disc),l=fbZicht(),sel=(k,opts,leeg)=>'<select onchange="F.fb.'+k+'=this.value;teken()"><option value="">'+leeg+'</option>'+opts.map(o=>{const v=Array.isArray(o)?o[0]:o,t=Array.isArray(o)?o[1]:o;return '<option value="'+esc(v)+'"'+(F.fb[k]===v?' selected':'')+'>'+esc(t)+'</option>';}).join('')+'</select>';
  let h='<div class="kpis">'+kpi(alle.length,'Meldingen totaal')+kpi(alle.filter(i=>i.prio==='Must').length,'Must have','',alle.some(i=>i.prio==='Must'&&(i.status||'Nieuw')==='Nieuw'))+kpi(alle.filter(i=>(i.status||'Nieuw')==='Nieuw').length,'Nog niet beoordeeld')+kpi(alle.filter(i=>i.status==='Opgelost').length,'Opgelost')+kpi(new Set(alle.map(i=>i.tester)).size,'Testers')+'</div>';
  h+='<section class="card"><div class="filters">'+sel('status',FB_STATUS,'Alle statussen')+sel('prio',Object.entries(FB_PRIO),'Alle prioriteiten')+sel('type',FB_TYPES,'Alle types')+'<span class="sp"></span><button class="btn btn-ghost" onclick="fbExport()">Exporteren (CSV)</button><button class="btn btn-navy" onclick="fbNieuw()">Testbevinding melden</button></div>';
  h+=l.length?'<div class="tw"><table><thead><tr><th>Nr</th><th>Bevinding</th><th>Scherm</th><th>Type en prioriteit</th><th>Tester</th><th>Status en notitie</th></tr></thead><tbody>'+l.map(i=>{const d=i.d?new Date(i.d):null,st=i.status||'Nieuw';
    return '<tr><td class="nw"><b>'+i.disc.kort+'-'+i.nr+'</b><br>'+tag(i.disc)+'</td><td><div class="fb-w">'+esc(i.wat)+'</div>'+(i.verwacht?'<div class="fb-v"><b>Verwacht of voorstel:</b> '+esc(i.verwacht)+'</div>':'')+'</td><td><b>'+esc(i.scherm)+'</b><br><span class="mut">'+esc(i.rol||'')+'</span></td>'+
      '<td><span class="pill p-gray">'+esc(i.type)+'</span><br><span class="pill '+(i.prio==='Must'?'p-crimson':i.prio==='Should'?'p-teal':'p-gray')+'" style="margin-top:5px">'+esc(FB_PRIO[i.prio]||i.prio)+'</span></td>'+
      '<td><b>'+esc(i.tester)+'</b><br><span class="mut">'+(d?d.toLocaleDateString('nl-NL',{day:'numeric',month:'short'})+' '+d.toLocaleTimeString('nl-NL',{hour:'2-digit',minute:'2-digit'}):'')+'</span></td>'+
      '<td><select aria-label="Status van '+i.disc.kort+'-'+i.nr+'" onchange="fbZet(\''+i.disc.k+'\',\''+i.id+'\',\'status\',this.value)">'+FB_STATUS.map(s=>'<option'+(s===st?' selected':'')+'>'+s+'</option>').join('')+'</select><textarea aria-label="Notitie bij '+i.disc.kort+'-'+i.nr+'" placeholder="Notitie of reactie" onchange="fbZet(\''+i.disc.k+'\',\''+i.id+'\',\'notitie\',this.value.trim())">'+esc(i.notitie||'')+'</textarea></td></tr>';}).join('')+'</tbody></table></div>'
    :'<div class="leeg"><b>'+(alle.length?'Geen meldingen met dit filter':'Nog geen testbevindingen')+'</b><span>'+(alle.length?'Pas het filter aan.':'Testers melden een bevinding met de knop rechtsonder in een discipline, of hier via "Testbevinding melden".')+'</span></div>';
  return h+'</section><p class="bron">'+(DB?'Testbevindingen komen uit de gedeelde opslag: je ziet de meldingen van alle testers.':'Testbevindingen worden in deze browser bewaard, per discipline. Een tester die op een ander apparaat werkt, exporteert zijn lijst en stuurt die op.')+'</p>';
}
function fbExport(){const q=v=>'"'+String(v==null?'':v).replace(/"/g,'""')+'"',l=fbZicht();if(!l.length){meld('Er is niets om te exporteren');return;}
  const csv='﻿'+['Nr;Discipline;Datum;Tester;Rol;Scherm;Lead;Type;Prioriteit;Wat zie je;Verwacht of voorstel;Status;Notitie'].concat(l.map(i=>[i.disc.kort+'-'+i.nr,i.disc.t,i.d?new Date(i.d).toLocaleString('nl-NL'):'',i.tester,i.rol,i.scherm,i.lead,i.type,FB_PRIO[i.prio]||i.prio,i.wat,i.verwacht,i.status||'Nieuw',i.notitie].map(q).join(';'))).join('\r\n');
  bewaar('Opmaat_testbevindingen_'+new Date().toISOString().slice(0,10)+'.csv',csv);meld(l.length+' bevinding'+(l.length===1?'':'en')+' geëxporteerd');}
function fbNieuw(){const naam=ls.get('algemeen.tester','')||'';
  $('#dlgIn').innerHTML='<span class="lbl mint">Testomgeving</span><h2>Testbevinding melden</h2><p class="dlg-n"><b>Dit formulier is voor testers van Opmaat.</b> Meld hier wat op de startpagina of in dit dashboard niet werkt, onduidelijk is of beter kan. Voor een scherm binnen een discipline gebruik je de knop rechtsonder in die discipline.</p>'+
    '<label>Jouw naam *<input id="fbN" value="'+esc(naam)+'" placeholder="Voor- en achternaam"></label><div class="two"><label>Type *<select id="fbT">'+FB_TYPES.map(t=>'<option>'+t+'</option>').join('')+'</select></label><label>Prioriteit *<select id="fbP">'+Object.entries(FB_PRIO).map(([k,v])=>'<option value="'+k+'"'+(k==='Should'?' selected':'')+'>'+v+'</option>').join('')+'</select></label></div>'+
    '<label>Scherm<select id="fbS"><option>Beheerdersdashboard</option><option>Startpagina</option><option>Pincodeslot</option><option>Algemeen / hele tool</option></select></label><label>Wat zie je? *<textarea id="fbW" placeholder="Wat deed je en wat gebeurde er?"></textarea></label><label>Wat had je verwacht of wat stel je voor?<textarea id="fbV"></textarea></label>'+
    '<div class="dlg-a"><button class="btn btn-ghost" onclick="dlgDicht()">Annuleren</button><button class="btn btn-crimson" onclick="fbVerstuur()">Testbevinding versturen</button></div>';
  $('#dlg').classList.add('open');setTimeout(()=>$(naam?'#fbW':'#fbN').focus(),40);}
function dlgDicht(){$('#dlg').classList.remove('open');}
function fbVerstuur(){const naam=$('#fbN').value.trim(),wat=$('#fbW').value.trim();if(!naam||!wat){meld('Vul je naam en "Wat zie je?" in');return;}
  ls.set('algemeen.tester',naam);const l=ALG_FB||ls.get('algemeen.bevindingen',[]),nr=l.reduce((m,i)=>Math.max(m,+i.nr||0),0)+1;
  l.push({id:'b'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),nr,tester:naam,type:$('#fbT').value,prio:$('#fbP').value,scherm:$('#fbS').value,wat,verwacht:$('#fbV').value.trim(),rol:'Beheerdersdashboard',lead:'',status:'Nieuw',notitie:'',d:new Date().toISOString()});
  if(ALG_FB){const it=l[l.length-1],c=Object.assign({},it);delete c.id;
    DB.collection('algemeen_bevindingen').doc(it.id).set(c).then(()=>meld('Bevinding AL-'+nr+' is verstuurd. Dank je!'),()=>{l.pop();teken();meld('Versturen lukte niet. Je hebt mogelijk geen schrijfrechten.');});dlgDicht();teken();return;}
  ls.set('algemeen.bevindingen',l);dlgDicht();teken();meld('Bevinding AL-'+nr+' is verstuurd. Dank je!');}

/* ---------- Logboek (over alle disciplines) ---------- */
function logZicht(){const q=(F.lq||'').toLowerCase();return zicht().flatMap(x=>x.log).filter(a=>(!F.lrv||/review|goedgekeurd|afgewezen/i.test(a.wat))&&(!q||(a.wat+' '+a.wie).toLowerCase().includes(q))).sort((a,b)=>b.d-a.d);}
function tekenLog(){const l=logZicht(),alle=zicht().flatMap(x=>x.log),zelf=alle.filter(a=>/zelf gereviewd/i.test(a.wat)).length;
  let h='<div class="kpis">'+kpi(alle.length,'Vastgelegde acties','laatste 150 per discipline')+kpi(alle.filter(a=>/review|goedgekeurd|afgewezen/i.test(a.wat)).length,'Reviews en besluiten')+kpi(zelf,'Zelf gereviewd','zonder tweede beoordelaar',zelf>0)+kpi(new Set(alle.map(a=>a.wie)).size,'Gebruikers')+'</div>';
  h+='<section class="card"><div class="filters"><label class="chk"><input type="checkbox"'+(F.lrv?' checked':'')+' onchange="F.lrv=this.checked;teken()"> Alleen reviews en besluiten</label><span class="sp"></span><button class="btn btn-ghost" onclick="logExport()">Exporteren (CSV)</button>'+
    '<div class="search"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.5" y2="16.5"/></svg><input id="zoek" placeholder="Zoek op klant, gebruiker of actie..." value="'+esc(F.lq||'')+'" oninput="F.lq=this.value;teken(true)"></div></div>';
  h+=l.length?'<div class="tw"><table><thead><tr><th>Moment</th><th>Discipline</th><th>Gebruiker</th><th>Actie</th></tr></thead><tbody>'+l.map(a=>'<tr'+(/zelf gereviewd/i.test(a.wat)?' class="zelf"':'')+'><td class="nw">'+a.d.toLocaleString('nl-NL',{day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'})+'</td><td>'+tag(a.disc)+'</td><td class="nw">'+esc(a.wie)+'</td><td>'+esc(a.wat)+'</td></tr>').join('')+'</tbody></table></div>'
    :'<div class="leeg"><b>'+(alle.length?'Niets gevonden':'Nog geen acties vastgelegd')+'</b><span>'+(alle.length?'Pas de zoekterm of het filter aan.':'Elke actie in een discipline komt hier te staan: wie, wanneer en wat.')+'</span></div>';
  return h+'</section><p class="bron">'+(DB?'Het logboek komt uit de gedeelde opslag.':'Het logboek wordt in deze browser bewaard.')+' Wie een offerte zelf reviewt, staat hier met naam, rol, tijdstip en toelichting.</p>';}
function logExport(){const q=v=>'"'+String(v==null?'':v).replace(/"/g,'""')+'"',l=logZicht();if(!l.length){meld('Er is niets om te exporteren');return;}
  const csv='\ufeff'+['Moment;Discipline;Gebruiker;Actie'].concat(l.map(a=>[a.d.toLocaleString('nl-NL'),a.disc.t,a.wie,a.wat].map(q).join(';'))).join('\r\n');
  bewaar('Opmaat_logboek_'+new Date().toISOString().slice(0,10)+'.csv',csv);meld(l.length+' regels geëxporteerd');}

/* ---------- Navigatie ---------- */
const TABS={overzicht:['Overzicht',tekenOverzicht],offertes:['Offertes',tekenOffertes],workflows:['Workflows en opvolging',tekenWorkflows],logboek:['Logboek',tekenLog],bevindingen:['Testbevindingen',tekenFb]};
function teken(houdFocus){
  const W=DATA.flatMap(workflows),tel={offertes:DATA.reduce((s,x)=>s+x.offertes.length,0),workflows:W.length,bevindingen:fbAlle().filter(i=>(i.status||'Nieuw')==='Nieuw').length};
  $('#tabs').innerHTML=Object.entries(TABS).map(([k,v])=>'<button role="tab" aria-selected="'+(F.tab===k)+'" class="tab'+(F.tab===k?' on':'')+'" onclick="naar(\''+k+'\')">'+v[0]+(tel[k]?' <span class="cnt">'+tel[k]+'</span>':'')+'</button>').join('');
  $('#disc').innerHTML=[{k:'alle',t:'Alle disciplines'}].concat(DISCIPLINES).map(d=>'<button class="fpill'+(F.disc===d.k?' active':'')+'" onclick="F.disc=\''+d.k+'\';teken()">'+esc(d.t)+'</button>').join('');
  $('#inhoud').innerHTML=TABS[F.tab][1]();
  if(houdFocus){const z=$('#zoek');if(z){z.focus();z.setSelectionRange(z.value.length,z.value.length);}}
}
function naar(t){if(!TABS[t])t='overzicht';F.tab=t;if(location.hash!=='#'+t)history.replaceState(null,'','#'+t);teken();window.scrollTo(0,0);}
let meldT=0;function meld(t){const e=$('#meld');e.textContent=t;e.classList.add('show');clearTimeout(meldT);meldT=setTimeout(()=>e.classList.remove('show'),2600);}
window.addEventListener('hashchange',()=>naar(location.hash.slice(1)));
window.addEventListener('storage',laadAlles);
document.addEventListener('keydown',e=>{if(e.key==='Escape')dlgDicht();});
F.tab=TABS[location.hash.slice(1)]?location.hash.slice(1):'overzicht';
laadAlles();
