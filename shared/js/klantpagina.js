/* ===== Opmaat — de offerte als interactieve klantpagina, voor elke discipline =====
   De klantomgeving was een diavoorstelling. Dit is een echte webpagina: één doorlopende pagina
   met secties, een menu dat meeloopt, onderwerpen waar de klant doorheen klikt, een prijsblok
   waarin hij opties kiest, vragen stellen in een eigen paneel en het akkoord onderaan.
   Doel van de pagina: inzicht in dienstverlening, aanbod en prijs, en de klant binnenhalen.
   - De inhoud komt uit dezelfde velden als de concept-offerte (OFF.f) en uit de calculatie.
   - Pagina's die in de concept-offerte zijn uitgezet, staan ook hier niet.
   - "Als document" toont de offerte nog als pagina's, voor wie dat wil; de PDF blijft bestaan.
   Wordt als allerlaatste script geladen. Stijl in shared/css/klantpagina.css. */

const KP={sectie:'',maand:false,onderwerp:0,stap:0,mijl:0,vraag:false,spy:null};
function kpEn(){return typeof audPvEn==='function'&&audPvEn();}
function KL(nl,en){return kpEn()?en:nl;}
function kpAud(){return typeof optAudDeck==='function'&&optAudDeck();}
function kv(k){let v=String(F(k)||'');try{if(typeof tok==='function')v=tok(v);}catch(e){}return String(v||'').trim();}
function ak(k){return kv(typeof AK==='function'?AK(k):k);}
function kpInc(id){return OC_SLIDES.some(s=>s.id===id)&&OFF.inc[id]!==false;}
function kpRegels(t){return String(t||'').split('\n').map(l=>l.replace(/^[-•*]\s*/,'').trim()).filter(Boolean);}
function kpLijst(t,cls){const l=kpRegels(t);return l.length?'<ul class="kp-ul'+(cls?' '+cls:'')+'">'+l.map(x=>'<li>'+hx(x)+'</li>').join('')+'</ul>':'';}
/* vrije tekst: alinea's, en regels met een streepje als opsomming */
function kpTekst(t){t=String(t||'').trim();if(!t)return '';
  return t.split(/\n\s*\n/).map(blok=>{const r=blok.split('\n').map(x=>x.trim()).filter(Boolean);
    if(r.length>1&&r.every(x=>/^[-•*]\s*/.test(x)))return kpLijst(blok);
    const los=[],uit=[];r.forEach(x=>{if(/^[-•*]\s+/.test(x))los.push(x);else{if(los.length){uit.push(kpLijst(los.join('\n')));los.length=0;}uit.push('<p>'+hx(x)+'</p>');}});
    if(los.length)uit.push(kpLijst(los.join('\n')));return uit.join('');}).join('');}
function kpBedrag(n){return typeof optBedrag==='function'?optBedrag(n):eur0(n);}
function kpIni(n){return String(n||'?').split(/\s+/).slice(0,2).map(w=>w[0]||'').join('').toUpperCase();}
function kpVoornaam(){return String(PORTAL.contact||'').trim().split(/\s+/)[0]||'';}

/* ---------- Prijs: opbouw van het basisvoorstel ---------- */
function kpPrijs(){const R=calcCompute(),l=[];
  if(kpAud()){const A=audEnsure();l.push({t:(kpEn()&&typeof AUD_SOORT_EN!=='undefined'&&AUD_SOORT_EN[A.soort]?AUD_SOORT_EN[A.soort]:audSoortLabel(A))+' '+A.boekjaar,a:R.aud.base});
    return {lijnen:l,een:R.aud.init||0,eenDetail:R.aud.init?[[KL('Initiële kosten eerste jaar','First-year set-up'),R.aud.init]]:[]};}
  const add=(t,a)=>{if(a>0)l.push({t,a});};
  add('Administratie'+(R.adm.length>1?' ('+R.adm.length+' entiteiten)':''),R.admTot);
  add('Samenstellen jaarrekening'+(R.sam.length>1?'en ('+R.sam.length+')':''),R.samTot);
  add('Aangifte vennootschapsbelasting'+(R.vpb.length>1?' ('+R.vpb.length+')':''),R.vpbTot);
  add('Aangifte inkomstenbelasting'+(R.ib.length>1?' ('+R.ib.length+')':''),R.ibTot);add('Overige fiscale producten',R.fovTot);
  add('Salarisverwerking',R.salStr);add('DGA-verwerking',R.salDga);
  if(R.aud&&R.aud.on)add(audSoortLabel(CALC.audit)+' '+CALC.audit.boekjaar,R.aud.base);
  R.ov.filter(x=>x.o.freq==='jaar').forEach(x=>add(x.o.oms||'Overige dienstverlening',x.a));
  const E=R.een,d=[];if(E.onb)d.push(['Onboarding',E.onb]);if(E.inrJR)d.push(['Inrichting jaarrekening',E.inrJR]);if(E.inrSal)d.push(['Inrichting salarisadministratie',E.inrSal]);
  if(E.extra)d.push(['Overige inrichting',E.extra]);if(E.ov)d.push(['Overig eenmalig',E.ov]);if(E.audInit)d.push(['Initiële kosten controle',E.audInit]);if(E.korting)d.push(['Investeringskorting',-E.korting]);
  return {lijnen:l,een:E.netto,eenDetail:d};}
function kpTot(){return typeof optTotaal==='function'?optTotaal():(()=>{const b=typeof optBasis==='function'?optBasis():{jaar:calcCompute().jaar,een:calcCompute().een.netto};return {b,gek:[],plusJaar:0,plusEen:0,jaar:b.jaar,een:b.een,maand:b.jaar/12};})();}
function kpOpties(){return typeof optLijst==='function'?optLijst():[];}

/* ---------- Onderwerpen: vrije pagina's en dienstmodules uit de offerte ---------- */
function kpOnderwerp(s){
  if(s.mod){const k='m_'+s.mod.key+'_';return {t:s.mod.t,tag:s.mod.p||'',h:(kv(k+'wat')?'<h4>'+KL('Wat we doen','What we do')+'</h4>'+kpTekst(kv(k+'wat')):'')+(kv(k+'waarom')?'<h4>'+KL('Waarom dit voor jou werkt','Why this works for you')+'</h4>'+kpTekst(kv(k+'waarom')):'')};}
  const p='c_'+s.id+'_',g=k=>kv(p+k),lay=((OFF.custom||[]).find(c=>c.id===s.id)||{}).lay||'';let h='';
  if(g('sub'))h+='<p class="kp-lead">'+hx(g('sub'))+'</p>';
  if(g('lead'))h+='<p class="kp-lead">'+hx(g('lead'))+'</p>';
  if(g('k1')||g('t1'))h+='<div class="kp-kol">'+[1,2,3].filter(i=>g('k'+i)||g('t'+i)).map(i=>'<div><h4>'+hx(g('k'+i))+'</h4>'+kpTekst(g('t'+i))+'</div>').join('')+'</div>';
  if(g('lt')||g('rt'))h+='<div class="kp-kol twee">'+[['lk','lt'],['rk','rt']].filter(([a,b])=>g(a)||g(b)).map(([a,b])=>'<div>'+(g(a)?'<h4>'+hx(g(a).split('|')[0].trim())+'</h4>':'')+kpTekst(g(b))+'</div>').join('')+'</div>';
  if(g('tekst2')||g('kop2')){const foto=typeof img==='function'?img(p+'foto'):'';h+='<div class="kp-beeld">'+(foto?'<img src="'+foto+'" alt="">':'')+'<div>'+(g('kop2')?'<h4>'+hx(g('kop2'))+'</h4>':'')+kpTekst(g('tekst2'))+'</div></div>';}
  if(g('tegels'))h+='<div class="kp-tegels">'+kpRegels(g('tegels')).map(r=>{const c=r.split('|').map(x=>x.trim());return '<div><b>'+hx(c[0])+'</b>'+(c[1]?'<span>'+hx(c.slice(1).join(' · '))+'</span>':'')+'</div>';}).join('')+'</div>';
  if(g('tabel')){const r=kpRegels(g('tabel')).map(x=>x.split('|').map(c=>c.trim()));if(r.length)h+='<div class="kp-tw"><table class="kp-tabel"><thead><tr>'+r[0].map(c=>'<th>'+hx(c)+'</th>').join('')+'</tr></thead><tbody>'+r.slice(1).map(x=>'<tr>'+x.map((c,i)=>(i?'<td>':'<th scope="row">')+hx(c)+(i?'</td>':'</th>')).join('')+'</tr>').join('')+'</tbody></table></div>';}
  if(g('f1t')||g('f1i'))h+='<div class="kp-fasen">'+[1,2,3].filter(i=>g('f'+i+'t')||g('f'+i+'i')).map(i=>'<div><small>'+hx(g('f'+i+'l'))+'</small><h4>'+hx(g('f'+i+'t'))+'</h4>'+(g('f'+i+'s')?'<p class="kp-sub">'+hx(g('f'+i+'s'))+'</p>':'')+kpTekst(g('f'+i+'i'))+(g('f'+i+'m')?'<p class="kp-mijl">'+hx(g('f'+i+'m'))+'</p>':'')+'</div>').join('')+'</div>'+(g('chips')?'<div class="kp-chips">'+g('chips').split(',').map(c=>'<span>'+hx(c.trim())+'</span>').join('')+'</div>':'');
  if(g('bt'))h+='<div class="kp-balk">'+(g('bl')?'<b>'+hx(g('bl'))+'</b>':'')+'<span>'+hx(g('bt'))+'</span></div>';
  return {t:g('titel').replace(/\n/g,' ')||s.t,tag:g('tag')||g('toc')||'',h,lay};
}

/* ---------- Secties ---------- */
function kpSecties(){
  const S=[],aud=kpAud(),add=(id,nav,h,cls)=>{if(h)S.push({id,nav,h,cls:cls||''});},kop=(tag,t,sub)=>'<header class="kp-kop">'+(tag?'<span class="kp-tag">'+hx(tag)+'</span>':'')+'<h2>'+hx(t)+'</h2>'+(sub?'<p>'+hx(sub)+'</p>':'')+'</header>';
  const T=kpTot(),P=kpPrijs(),opts=kpOpties(),akk=PORTAL.stats.akkoord;
  /* in het kort */
  const nDienst=P.lijnen.length,kort=[[KL('Wat je krijgt','What you get'),aud?KL('Een controle die past bij jullie organisatie','An audit that fits your organisation'):nDienst+' '+KL('onderdelen in één voorstel','services in one proposal'),'aanbod',KL('Bekijk het aanbod','See the offer')],
    [KL('Wat het kost','What it costs'),kpBedrag(T.jaar)+' '+KL('per jaar','per year'),'prijs',opts.length?KL('Stel je voorstel samen','Build your proposal'):KL('Bekijk de opbouw','See the breakdown')],
    [KL('Hoe we starten','How we start'),aud?ak('pl1_t')||KL('Planning en kennismaking','Planning and kick-off'):kv('v1_t')||'Kennismaking en onboarding','planning',KL('Bekijk de planning','See the timeline')]];
  add('kort','',kop('',KL('In het kort','At a glance'))+'<div class="kp-kort">'+kort.map(k=>'<button onclick="kpNaar(\''+k[2]+'\')"><small>'+k[0]+'</small><b>'+hx(k[1])+'</b><span>'+k[3]+' &rarr;</span></button>').join('')+'</div>','kp-smal');
  /* persoonlijke video */
  if(!aud&&kpInc('video')&&kv('video_url'))add('video',KL('Video','Video'),kop(KL('Even persoonlijk','A personal note'),kv('video_titel')||'Even persoonlijk',kv('video_tekst'))+'<div class="kp-video"><a class="kp-btn" href="'+hx(kv('video_url'))+'" target="_blank" rel="noopener">'+KL('Bekijk de video','Watch the video')+'</a></div>');
  /* het gesprek en onze blik */
  if(kpInc('k11')||kpInc('k12')){let h=kop(KL('Wat we hoorden','What we heard'),aud?(ak('blik_titel')||KL('Jullie situatie en onze blik','Your situation and our view')):(kv('k12_titel')||'Jullie situatie en onze visie'));
    h+='<div class="kp-gesprek">'+(kpInc('k11')&&kv('k_kern')?'<blockquote>'+hx(kv('k_kern'))+'</blockquote>':'')+'<div>'+(!aud&&kv('k12_lead')?'<p class="kp-lead">'+hx(kv('k12_lead'))+'</p>':'')+(kpInc('k12')?kpTekst(kv('k12_tekst')):'')+
      (kpInc('k11')&&kv('k_samenv')?'<details class="kp-meer"><summary>'+KL('Lees de samenvatting van ons gesprek','Read the summary of our conversation')+'</summary>'+kpTekst(kv('k_samenv'))+'</details>':'')+'</div></div>';
    add('gesprek',KL('Jullie situatie','Your situation'),h);}
  /* audit: opdracht en scope */
  if(aud&&kpInc('au-scope')){const A=audEnsure(),en=kpEn(),f=[[KL('Soort opdracht','Engagement'),en&&typeof AUD_SOORT_EN!=='undefined'&&AUD_SOORT_EN[A.soort]||audSoortLabel(A)],[KL('Boekjaar','Financial year'),A.boekjaar],[KL('Verslaggeving','Reporting framework'),en&&typeof AUD_GAAP_EN!=='undefined'&&AUD_GAAP_EN[A.gaap]||AUD_GAAP[A.gaap]],
      [KL('Structuur','Structure'),A.structuur==='groep'?KL('Groepscontrole','Group audit')+(+A.comp?' · '+A.comp+' '+KL('componenten','components'):''):KL('Enkelvoudig','Single entity')],[KL('Internationaal','International'),A.intl?(A.landen||KL('Ja','Yes')):KL('Alleen Nederland','Netherlands only')],[KL('Relatie','Relationship'),A.eerste?KL('Eerste controlejaar','First-year audit'):KL('Terugkerende opdracht','Recurring engagement')]];
    add('scope',KL('Opdracht','Engagement'),kop(KL('Opdracht en scope','Engagement and scope'),ak('scope_titel')||KL('Waar de controle over gaat','What the audit covers'))+'<div class="kp-feiten">'+f.map(x=>'<div><small>'+x[0]+'</small><b>'+hx(x[1])+'</b></div>').join('')+'</div>'+kpTekst(ak('scope_tekst'))+
      '<p class="kp-ent"><b>'+KL('Te controleren','In scope')+':</b> '+hx(CALC.entities.filter(e=>e.aud).map(e=>e.naam).join(', '))+'</p>');}
  /* aanpak: audit in vier fasen; platform als onderwerpen waar je doorheen klikt */
  if(aud&&kpInc('au-aanpak')){const st=[1,2,3,4].filter(i=>ak('f'+i+'_t'));KP.stap=Math.min(KP.stap,Math.max(0,st.length-1));
    add('aanbod',KL('Aanpak','Approach'),kop(KL('Controleaanpak','Audit approach'),ak('aanpak_titel')||KL('Zo pakken we de controle aan','How we approach the audit'),ak('aanpak_intro'))+
      '<div class="kp-stappen" role="tablist">'+st.map((i,n)=>'<button role="tab" aria-selected="'+(n===KP.stap)+'" class="'+(n===KP.stap?'on':'')+'" onclick="KP.stap='+n+';kpDeel(\'aanbod\')"><span>'+(n+1)+'</span>'+hx(ak('f'+i+'_t'))+'</button>').join('')+'</div>'+
      '<div class="kp-paneel">'+(st.length?'<h3>'+hx(ak('f'+st[KP.stap]+'_t'))+'</h3>'+kpTekst(ak('f'+st[KP.stap]+'_s')):'')+'</div>');}
  if(aud&&kpInc('au-risico')&&(kv('au_risico')||ak('risico_intro')))add('risico',KL('Aandachtspunten','Focus areas'),kop(KL('Aandachtspunten','Areas of focus'),ak('risico_titel')||KL('Waar we extra op letten','Where we look closely'),ak('risico_intro'))+kpLijst(kv('au_risico'),'kp-vink'));
  if(aud&&kpInc('au-data')){const dt=[1,2,3,4].filter(i=>ak('dt'+i+'_t'));add('data',KL('Data en AI','Data and AI'),kop(KL('Data en AI','Data and AI'),ak('data_titel')||KL('Slimmer controleren met data','Smarter auditing with data'),ak('data_intro'))+'<div class="kp-tegels vier">'+dt.map(i=>'<div><b>'+hx(ak('dt'+i+'_t'))+'</b><span>'+hx(ak('dt'+i+'_s'))+'</span></div>').join('')+'</div>');}
  const onderwerpen=OC_SLIDES.filter(s=>OFF.inc[s.id]!==false&&(s.custom||s.mod)).map(kpOnderwerp).filter(o=>o.h);
  if(!aud&&kpInc('a24')&&(kv('a24_punten')||kv('a24_tekst')))onderwerpen.push({t:kv('a24_titel')||'Meerwaarde',tag:'Meerwaarde',h:kpTekst(kv('a24_tekst'))+kpLijst(kv('a24_punten'),'kp-vink')});
  if(onderwerpen.length){KP.onderwerp=Math.min(KP.onderwerp,onderwerpen.length-1);const o=onderwerpen[KP.onderwerp];
    add(aud?'meer':'aanbod',aud?KL('Verdieping','In depth'):KL('Ons voorstel','Our proposal'),kop(aud?KL('Verdieping','In depth'):KL('Ons voorstel','Our proposal'),aud?KL('Meer over ons voorstel','More about our proposal'):(kv('d2_titel')||'Wat we voor jullie gaan doen'),KL('Klik door de onderwerpen. Je hoeft niet alles te lezen; kies wat voor jou telt.','Click through the topics. You do not need to read everything; pick what matters to you.'))+
      '<div class="kp-verken"><div class="kp-ond" role="tablist" aria-label="'+KL('Onderwerpen','Topics')+'">'+onderwerpen.map((x,i)=>'<button role="tab" aria-selected="'+(i===KP.onderwerp)+'" class="'+(i===KP.onderwerp?'on':'')+'" onclick="KP.onderwerp='+i+';kpDeel(\''+(aud?'meer':'aanbod')+'\')">'+(x.tag?'<small>'+hx(x.tag)+'</small>':'')+hx(x.t)+'</button>').join('')+'</div>'+
      '<article class="kp-paneel"><h3>'+hx(o.t)+'</h3>'+o.h+'<div class="kp-pn"><button class="kp-lk" onclick="kpVraagOpen(\''+hx(o.t).replace(/'/g,'')+'\')">'+KL('Vraag hierover stellen','Ask about this')+'</button>'+
      (KP.onderwerp<onderwerpen.length-1?'<button class="kp-btn licht" onclick="KP.onderwerp++;kpDeel(\''+(aud?'meer':'aanbod')+'\',true)">'+KL('Volgende','Next')+': '+hx(onderwerpen[KP.onderwerp+1].t)+' &rarr;</button>':'<button class="kp-btn" onclick="kpNaar(\'prijs\')">'+KL('Door naar het prijsvoorstel','Continue to the fee proposal')+' &rarr;</button>')+'</div></article></div>');}
  /* planning */
  const mijl=aud?(kpInc('au-plan')?[1,2,3,4].filter(i=>ak('pl'+i+'_t')).map(i=>({w:ak('pl'+i+'_w'),t:ak('pl'+i+'_t'),l:ak('pl'+i+'_l')})):[]):(kpInc('p33')?[1,2,3,4].filter(i=>kv('q'+i+'_t')).map(i=>({w:'Q'+i+' '+kv('tl_jaar'),t:kv('q'+i+'_t'),l:kv('q'+i+'_l')})):[]);
  if(mijl.length){KP.mijl=Math.min(KP.mijl,mijl.length-1);
    add('planning',KL('Planning','Timeline'),kop(KL('Planning','Timeline'),aud?(ak('plan_titel')||KL('Wanneer gebeurt wat','When things happen')):'Zo ziet het eerste jaar eruit')+
      '<div class="kp-tijd" role="tablist">'+mijl.map((m,i)=>'<button role="tab" aria-selected="'+(i===KP.mijl)+'" class="'+(i===KP.mijl?'on':'')+'" onclick="KP.mijl='+i+';kpDeel(\'planning\')"><small>'+hx(m.w)+'</small><b>'+hx(m.t)+'</b></button>').join('')+'</div><div class="kp-paneel"><h3>'+hx(mijl[KP.mijl].t)+'</h3><p>'+hx(mijl[KP.mijl].l)+'</p></div>');}
  /* team */
  if(kpInc(aud?'au-team':'a23')){const team=[1,2,3].filter(i=>kv('t'+i+'_naam')).map(i=>({n:kv('t'+i+'_naam'),f:kv('t'+i+'_functie'),r:kv('t'+i+'_rol'),foto:typeof img==='function'?img('t'+i+'_foto'):''}));
    if(team.length)add('team','Team',kop('Team',aud?(ak('team_titel')||KL('Jullie controleteam','Your audit team')):'Jullie vaste team')+'<div class="kp-team">'+team.map(p=>'<div class="kp-pers">'+(p.foto?'<img src="'+p.foto+'" alt="">':'<span class="kp-av" aria-hidden="true">'+hx(kpIni(p.n))+'</span>')+'<b>'+hx(p.n)+'</b><small>'+hx(p.f)+'</small><p>'+hx(p.r)+'</p><button class="kp-lk" onclick="kpVraagOpen(\''+hx(p.n).replace(/'/g,'')+'\')">'+KL('Stel een vraag aan','Ask a question to')+' '+hx(p.n.split(' ')[0])+'</button></div>').join('')+'</div>');}
  /* prijs */
  add('prijs',KL('Prijs','Fee'),kop(KL('Prijsvoorstel','Fee proposal'),aud?(ak('fee_titel')||KL('Onze prijs','Our fee')):'Jullie investering',aud?ak('fee_intro'):kv('p32_intro'))+'<div id="kpPrijs">'+kpPrijsHTML()+'</div>'+
    (aud&&(ak('fee_incl')||ak('fee_excl'))?'<div class="kp-kol twee kp-incl"><div><h4>'+KL('Inbegrepen','Included')+'</h4>'+kpLijst(ak('fee_incl'),'kp-vink')+'</div><div><h4>'+KL('Niet inbegrepen','Not included')+'</h4>'+kpLijst(ak('fee_excl'),'kp-kruis')+'</div></div>'+(ak('fee_meerwerk')?'<p class="kp-noot">'+hx(ak('fee_meerwerk'))+'</p>':''):'')+
    (!aud&&kv('software')?'<p class="kp-noot">'+hx(kv('software'))+'</p>':''),'kp-tint');
  /* over V&V */
  if(!aud&&kpInc('b_cijfers')){const c=[[kv('cijfer_groei'),kv('cijfer_groei_l')],[kv('cijfer_vest'),'vestigingen'],[kv('cijfer_mw'),'medewerkers'],[kv('cijfer_top'),'positie in de top van Nederland']].filter(x=>x[0]);
    if(c.length)add('over','Over ons',kop('Visser & Visser','Een platform voor ondernemers die vooruit willen')+'<div class="kp-cijfers">'+c.map(x=>'<div><b>'+hx(x[0])+'</b><span>'+hx(x[1])+'</span></div>').join('')+'</div>','kp-donker');}
  /* vervolg en voorwaarden */
  const verv=(aud?[1,2].map(i=>[ak('v'+i+'_t'),ak('v'+i+'_l')]):[1,2].map(i=>[kv('v'+i+'_t'),kv('v'+i+'_l')])).filter(x=>x[0]);
  let up=[];try{up=aud?kpRegels(ak('vw_punten')):calcUitgangspunten(calcCompute()).map(u=>String(u).replace(/<[^>]+>/g,''));}catch(e){}
  const vwT=aud?ak('vw_tekst'):kv('vw_extra');
  add('afspraken',KL('Afspraken','Terms'),kop(KL('Vervolg en afspraken','Next steps and terms'),KL('Wat er na je akkoord gebeurt','What happens after you agree'))+
    (verv.length?'<ol class="kp-verv">'+verv.map(x=>'<li><b>'+hx(x[0])+'</b><span>'+hx(x[1])+'</span></li>').join('')+'</ol>':'')+
    (up.length?'<details class="kp-acc"><summary>'+KL('Uitgangspunten','Assumptions')+' <span>'+up.length+'</span></summary><ul class="kp-ul">'+up.map(u=>'<li>'+hx(u)+'</li>').join('')+'</ul></details>':'')+
    (vwT?'<details class="kp-acc"><summary>'+KL('Voorwaarden','Terms and conditions')+'</summary>'+kpTekst(vwT)+'</details>':''));
  /* akkoord */
  add('akkoord',KL('Akkoord','Agreement'),'<div id="kpAkk">'+kpAkkoordHTML()+'</div>','kp-akkoord');
  return S;
}
function kpPrijsHTML(){const T=kpTot(),P=kpPrijs(),opts=kpOpties(),k=typeof optKeuzes==='function'?optKeuzes():{},vast=!!PORTAL.stats.akkoord,max=Math.max(1,...P.lijnen.map(l=>l.a)),d=KP.maand?12:1,per=KP.maand?KL('per maand','per month'):KL('per jaar','per year');
  return '<div class="kp-pr"><div class="kp-pr-l"><div class="kp-pr-h"><h3>'+KL('Opbouw van het basisvoorstel','Breakdown of the base proposal')+'</h3><span class="kp-sw" role="group" aria-label="'+KL('Bedragen tonen','Show amounts')+'"><button class="'+(KP.maand?'':'on')+'" onclick="KP.maand=false;kpDeel(\'prijs\')">'+KL('Per jaar','Per year')+'</button><button class="'+(KP.maand?'on':'')+'" onclick="KP.maand=true;kpDeel(\'prijs\')">'+KL('Per maand','Per month')+'</button></span></div>'+
    P.lijnen.map(l=>'<div class="kp-ln" title="'+hx(l.t)+': '+kpBedrag(l.a)+' '+KL('per jaar','per year')+'"><span>'+hx(l.t)+'</span><div class="kp-ln-b"><i style="width:'+Math.max(2,l.a/max*100)+'%"></i></div><b>'+kpBedrag(l.a/d)+'</b></div>').join('')+
    (P.een?'<details class="kp-acc klein"><summary>'+KL('Eenmalig bij de start','One-off at the start')+' <span>'+kpBedrag(P.een)+'</span></summary>'+P.eenDetail.map(x=>'<div class="kp-ln geen"><span>'+hx(x[0])+'</span><b>'+(x[1]<0?'− ':'')+kpBedrag(Math.abs(x[1]))+'</b></div>').join('')+'</details>':'')+
    (opts.length?'<h3 class="kp-opt-h">'+KL('Maak het compleet','Complete your proposal')+'</h3><p class="kp-sub">'+KL('Kies wat je erbij wilt. Je ziet meteen wat het met de prijs doet.','Choose what you would like to add. You see the effect on the fee straight away.')+'</p><div class="opt-list">'+opts.map(o=>'<label class="opt-card'+(k[o.id]?' on':'')+(vast?' vast':'')+'"><input type="checkbox"'+(k[o.id]?' checked':'')+(vast?' disabled':'')+' onchange="kpKies(\''+o.id+'\',this.checked)"><span class="opt-sw" aria-hidden="true"></span><span class="opt-b">'+(o.aanbevolen?'<em>'+KL('Aanbevolen','Recommended')+'</em>':'')+'<b>'+hx(o.t)+'</b><span>'+hx(o.s)+'</span></span><span class="opt-p"><b>'+kpBedrag(o.freq==='een'?o.prijs:o.prijs/d)+'</b><small>'+(o.freq==='een'?KL('eenmalig','one-off'):per)+'</small></span></label>').join('')+'</div>':'')+'</div>'+
    '<aside class="kp-pr-r"><h3>'+KL('Jouw voorstel','Your proposal')+'</h3><div class="os-l"><span>'+KL('Basisvoorstel','Base proposal')+'</span><b>'+kpBedrag(T.b.jaar/d)+'</b></div>'+T.gek.filter(o=>o.freq==='jaar').map(o=>'<div class="os-l plus"><span>'+hx(o.t)+'</span><b>+ '+kpBedrag(o.prijs/d)+'</b></div>').join('')+
    '<div class="os-t"><span>'+(KP.maand?KL('Per maand','Per month'):KL('Per jaar','Per year'))+'</span><b id="kpTotaal">'+kpBedrag(KP.maand?T.maand:T.jaar)+'</b><small>'+(KP.maand?kpBedrag(T.jaar)+' '+KL('per jaar','per year'):kpBedrag(T.maand)+' '+KL('per maand','per month'))+(T.plusJaar?' · + '+kpBedrag(T.plusJaar)+' '+KL('t.o.v. het basisvoorstel','versus the base proposal'):'')+'</small></div>'+
    (T.een?'<div class="os-e"><div class="os-l"><span>'+KL('Eenmalig','One-off')+'</span><b>'+kpBedrag(T.een)+'</b></div></div>':'')+'<p>'+KL('Bedragen exclusief btw.','Amounts exclude VAT.')+'</p>'+
    (vast?'<div class="os-ok">'+KL('Akkoord gegeven op dit voorstel.','Agreement recorded for this proposal.')+'</div>':'<button class="kp-btn breed" onclick="kpNaar(\'akkoord\')">'+KL('Naar akkoord','Go to agreement')+' &rarr;</button><button class="kp-lk" onclick="kpVraagOpen(\''+KL('Prijsvoorstel','Fee proposal')+'\')">'+KL('Vraag over de prijs','Question about the fee')+'</button>')+'</aside></div>';}
function kpAkkoordHTML(){const T=kpTot(),a=PORTAL.stats.akkoord,K=klantNaam();
  const som='<ul class="kp-som"><li><span>'+KL('Basisvoorstel','Base proposal')+'</span><b>'+kpBedrag(T.b.jaar)+'</b></li>'+T.gek.map(o=>'<li><span>'+hx(o.t)+'</span><b>+ '+kpBedrag(o.prijs)+(o.freq==='een'?' '+KL('eenmalig','one-off'):'')+'</b></li>').join('')+'<li class="tot"><span>'+KL('Per jaar','Per year')+'</span><b>'+kpBedrag(T.jaar)+'</b></li>'+(T.een?'<li><span>'+KL('Eenmalig','One-off')+'</span><b>'+kpBedrag(T.een)+'</b></li>':'')+'</ul>';
  if(a)return '<div class="kp-ak"><div><span class="kp-tag mint">'+KL('Akkoord','Agreed')+'</span><h2>'+KL('Bedankt','Thank you')+', '+hx(a.naam.split(' ')[0])+'!</h2><p>'+KL('Je akkoord is vastgelegd op ','Your agreement was recorded on ')+fmtD(a.d)+'. '+KL('We nemen snel contact met je op en sturen de opdrachtbevestiging.','We will be in touch shortly and send the engagement letter.')+'</p></div><div class="kp-ak-f">'+som+'</div></div>';
  return '<div class="kp-ak"><div><span class="kp-tag">'+KL('Akkoord','Agreement')+'</span><h2>'+KL('Klaar om samen vooruit te gaan?','Ready to move forward together?')+'</h2><p>'+KL('Met je akkoord starten we het cliëntonderzoek en ontvang je de opdrachtbevestiging. Twijfel je nog ergens over? Stel je vraag, dan komen we er snel op terug.','Once you agree, we start our client acceptance procedures and you receive the engagement letter. Still in doubt? Ask your question and we will get back to you quickly.')+'</p><button class="kp-lk wit" onclick="kpVraagOpen()">'+KL('Eerst een vraag stellen','Ask a question first')+'</button></div>'+
    '<div class="kp-ak-f"><h3>'+KL('Voorstel voor ','Proposal for ')+hx(K)+'</h3>'+som+(kpOpties().length?'<button class="kp-lk" onclick="kpNaar(\'prijs\')">'+KL('Samenstelling aanpassen','Change selection')+'</button>':'')+
    '<label for="pvNaam">'+KL('Naam','Name')+'</label><input id="pvNaam" value="'+hx(PORTAL.contact)+'" autocomplete="name"><label class="kp-chk"><input type="checkbox" id="pvOk"> <span>'+KL('Ik ga akkoord met dit voorstel en de voorwaarden','I agree to this proposal and its terms and conditions')+'</span></label><button class="kp-btn breed rood" onclick="pvAkkoord()">'+KL('Akkoord geven','Confirm agreement')+'</button></div></div>';}

/* ---------- Pagina ---------- */
function kpRender(){
  const box=document.getElementById('pvIn'),pv=document.getElementById('pv'),oud=document.getElementById('kpScroll'),top=oud?oud.scrollTop:0,K=klantNaam(),aud=kpAud(),S=kpSecties(),T=kpTot(),a=PORTAL.stats.akkoord,vn=kpVoornaam();
  pv.classList.add('kp');pv.lang=kpEn()?'en':'nl';
  const titel=aud?(()=>{const A=audEnsure();return (kpEn()&&typeof AUD_SOORT_EN!=='undefined'&&AUD_SOORT_EN[A.soort]||audSoortLabel(A))+' '+A.boekjaar;})():(kv('cover_sub')||'Ons voorstel'),tag=aud?ak('cover_tagline'):kv('cover_tagline'),foto=typeof img==='function'?img('cover_img'):'',datum=aud?ak('datum'):kv('datum');
  const nav=S.filter(s=>s.nav);
  box.innerHTML='<header class="kp-nav"><span class="kp-logo">'+VVA.logo+'</span><nav id="kpMenu" aria-label="'+KL('Secties','Sections')+'">'+nav.map(s=>'<button data-s="'+s.id+'" onclick="kpNaar(\''+s.id+'\')">'+hx(s.nav)+'</button>').join('')+'</nav>'+
      '<button class="kp-nb menu" aria-label="'+KL('Secties','Sections')+'" aria-expanded="false" onclick="kpMenu()"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="20" y2="17"/></svg></button>'+
      '<button class="kp-nb tekst" onclick="kpDocument()" title="'+KL('De offerte als pagina\'s, zoals in de PDF','The proposal as pages, as in the PDF')+'">'+KL('Als document','As document')+'</button><button class="kp-nb tekst" onclick="pvPdf()">PDF</button><button class="kp-nb" onclick="pvClose()" aria-label="'+KL('Sluiten','Close')+'">&times;</button><i id="kpVoortgang"></i></header>'+
    '<div id="kpScroll" class="kp-scroll"><section class="kp-hero" data-s="top"><div class="kp-in"><div class="kp-hero-t"><span class="kp-tag">'+KL('Voorstel','Proposal')+(datum?' · '+hx(datum):'')+'</span><h1>'+(vn?KL('Hallo ','Hello ')+hx(vn)+',<br>':'')+hx(titel)+'<br><em>'+KL('voor ','for ')+hx(K)+'</em></h1>'+(tag?'<p>'+hx(tag)+'</p>':'')+
      '<div class="kp-hero-k"><div><small>'+KL('Per jaar','Per year')+'</small><b>'+kpBedrag(T.jaar)+'</b></div>'+(T.een?'<div><small>'+KL('Eenmalig','One-off')+'</small><b>'+kpBedrag(T.een)+'</b></div>':'')+(PORTAL.geldig?'<div><small>'+KL('Geldig tot','Valid until')+'</small><b>'+new Date(PORTAL.geldig).toLocaleDateString(kpEn()?'en-GB':'nl-NL',{day:'numeric',month:'long'})+'</b></div>':'')+'</div>'+
      '<div class="kp-hero-a"><button class="kp-btn rood" onclick="kpNaar(\''+(S.find(s=>s.id==='gesprek')?'gesprek':'aanbod')+'\')">'+KL('Bekijk het voorstel','View the proposal')+'</button><button class="kp-btn glas" onclick="kpNaar(\'prijs\')">'+KL('Direct naar de prijs','Straight to the fee')+'</button></div></div>'+(foto?'<div class="kp-hero-f"><img src="'+foto+'" alt=""></div>':'<div class="kp-hero-f leeg"></div>')+'</div></section>'+
      S.map(s=>'<section class="kp-sec '+s.cls+'" id="kp-'+s.id+'" data-s="'+s.id+'"><div class="kp-in">'+s.h+'</div></section>').join('')+
      '<footer class="kp-voet"><span class="kp-logo">'+VVA.logo+'</span><span class="ser">Altijd vooruit</span><button class="kp-lk wit" onclick="kpNaar(\'top\')">'+KL('Terug naar boven','Back to top')+' &uarr;</button></footer></div>'+
    '<div class="kp-bar"><div class="kp-bar-p" id="kpBarP">'+kpBarHTML(T)+'</div><button class="kp-btn glas" onclick="kpVraagOpen()"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg><span>'+KL('Vraag stellen','Ask a question')+'</span></button>'+
      (a?'<span class="kp-bar-ok">'+KL('Akkoord gegeven','Agreement recorded')+'</span>':'<button class="kp-btn rood" onclick="kpNaar(\'akkoord\')">'+KL('Akkoord geven','Give agreement')+'</button>')+'</div>'+
    '<div id="kpVraag" class="kp-vraag" role="dialog" aria-modal="true" aria-labelledby="kpVraagT"></div><div id="kpSheet" class="kp-sheet" onclick="if(event.target===this)kpMenu(false)"></div>';
  const sc=document.getElementById('kpScroll');sc.scrollTop=top;sc.addEventListener('scroll',kpSpy,{passive:true});kpSpy();
  if(KP.vraag)kpVraagTeken();
}
function kpBarHTML(T){return '<b>'+kpBedrag(T.jaar)+'</b> <span>'+KL('per jaar','per year')+'</span>'+(T.een?' <i>·</i> <b>'+kpBedrag(T.een)+'</b> <span>'+KL('eenmalig','one-off')+'</span>':'')+(T.gek.length?' <i>·</i> <span>'+T.gek.length+' '+KL('optie'+(T.gek.length>1?'s':''),'option'+(T.gek.length>1?'s':''))+'</span>':'');}
/* één sectie opnieuw opbouwen, zonder dat de pagina verspringt */
function kpDeel(id,bovenaan){const S=kpSecties().find(s=>s.id===id),el=document.getElementById('kp-'+id);if(!S||!el){kpRender();return;}
  X$('.kp-in',el).innerHTML=S.h;const p=X$('.kp-paneel',el);if(p&&typeof uiAnim==='function'&&uiAnim()){p.classList.remove('ui-wissel');void p.offsetWidth;p.classList.add('ui-wissel');}
  if(bovenaan)kpNaar(id);}
function kpNaar(id){kpMenu(false);const sc=document.getElementById('kpScroll');if(!sc)return;const el=id==='top'?sc.firstElementChild:document.getElementById('kp-'+id);if(!el)return;
  sc.scrollTo({top:id==='top'?0:el.offsetTop-8,behavior:typeof uiAnim==='function'&&uiAnim()?'smooth':'auto'});}
function kpSpy(){const sc=document.getElementById('kpScroll');if(!sc)return;const y=sc.scrollTop+sc.clientHeight*0.35;let cur='top',titel='';
  X$$('.kp-sec',sc).forEach(s=>{if(s.offsetTop<=y)cur=s.dataset.s;});
  const v=document.getElementById('kpVoortgang');if(v)v.style.width=Math.min(100,sc.scrollTop/Math.max(1,sc.scrollHeight-sc.clientHeight)*100)+'%';
  if(cur===KP.sectie)return;KP.sectie=cur;
  X$$('#kpMenu button').forEach(b=>{const on=b.dataset.s===cur;b.classList.toggle('on',on);if(on){titel=b.textContent;if(b.scrollIntoView)b.scrollIntoView({block:'nearest',inline:'center'});}});
  try{pvTrack();PV.cur=titel||(cur==='top'?KL('Begin','Start'):cur==='kort'?KL('In het kort','At a glance'):cur);}catch(e){}}
function kpMenu(open){const sh=document.getElementById('kpSheet');if(!sh)return;const on=open===undefined?!sh.classList.contains('open'):!!open;
  if(on)sh.innerHTML='<div class="kp-sheet-in"><div class="kp-sheet-h"><b>'+KL('Ga naar','Go to')+'</b><button class="kp-nb donker" onclick="kpMenu(false)" aria-label="'+KL('Sluiten','Close')+'">&times;</button></div>'+X$$('#kpMenu button').map(b=>'<button class="'+(b.classList.contains('on')?'on':'')+'" onclick="kpNaar(\''+b.dataset.s+'\')">'+hx(b.textContent)+'</button>').join('')+'<button onclick="kpMenu(false);kpDocument()">'+KL('Bekijk als document','View as document')+'</button></div>';
  sh.classList.toggle('open',on);const m=X$('.kp-nb.menu');if(m)m.setAttribute('aria-expanded',on);}

/* ---------- Kiezen in het prijsblok ---------- */
function kpKies(id,aan){if(PORTAL.stats.akkoord)return;const k=optKeuzes(),o=optLijst().find(x=>x.id===id);if(!o)return;
  if(aan)k[id]=true;else delete k[id];pLog('Klant '+(aan?'koos':'verwijderde')+' optie: '+o.t,(PORTAL.contact||'Klant')+' (klant)');
  const sc=document.getElementById('kpScroll'),y=sc.scrollTop;document.getElementById('kpPrijs').innerHTML=kpPrijsHTML();document.getElementById('kpAkk').innerHTML=kpAkkoordHTML();
  const T=kpTot();document.getElementById('kpBarP').innerHTML=kpBarHTML(T);X$$('.kp-hero-k b')[0].textContent=kpBedrag(T.jaar);X$$('.kp-kort button')[1].querySelector('b').textContent=kpBedrag(T.jaar)+' '+KL('per jaar','per year');sc.scrollTop=y;
  if(typeof uiAnim==='function'&&uiAnim())[document.getElementById('kpTotaal'),X$('#kpBarP b')].forEach(el=>{if(el){el.classList.remove('opt-tik');void el.offsetWidth;el.classList.add('opt-tik');}});
  if(typeof stSoon==='function')stSoon();}

/* ---------- Vraag stellen, in de huisstijl ---------- */
function kpVraagOpen(over){KP.vraag=true;KP.over=over||'';kpVraagTeken();setTimeout(()=>{const t=document.getElementById('kpVraagTekst');if(t)t.focus();},60);}
function kpVraagDicht(){KP.vraag=false;const el=document.getElementById('kpVraag');if(el)el.classList.remove('open');}
function kpVraagTeken(){const el=document.getElementById('kpVraag');if(!el)return;const l=PORTAL.stats.vragen||[],secties=X$$('#kpMenu button').map(b=>b.textContent),nu=KP.over||(X$('#kpMenu button.on')||{}).textContent||KL('Algemeen','General'),opt=[...new Set([nu,KL('Algemeen','General')].concat(secties))];
  el.innerHTML='<div class="kp-vr"><div class="kp-vr-h"><div><span class="kp-tag">'+KL('We denken mee','We are here to help')+'</span><h3 id="kpVraagT">'+KL('Stel je vraag','Ask your question')+'</h3></div><button class="kp-nb" onclick="kpVraagDicht()" aria-label="'+KL('Sluiten','Close')+'">&times;</button></div>'+
    '<div class="kp-vr-b"><p>'+KL('Je vraag komt direct bij je contactpersoon van Visser & Visser. Je krijgt antwoord per e-mail of telefoon.','Your question goes straight to your contact at Visser & Visser. You will get an answer by email or phone.')+'</p>'+
    '<label for="kpVraagOver">'+KL('Waar gaat het over?','What is it about?')+'</label><select id="kpVraagOver">'+opt.map(o=>'<option'+(o===nu?' selected':'')+'>'+hx(o)+'</option>').join('')+'</select>'+
    '<label for="kpVraagTekst">'+KL('Je vraag','Your question')+'</label><textarea id="kpVraagTekst" placeholder="'+KL('Bijv. kunnen we de planning naar voren halen?','E.g. can we bring the timeline forward?')+'"></textarea>'+
    '<button class="kp-btn breed rood" onclick="kpVraagStuur()">'+KL('Vraag versturen','Send question')+'</button>'+
    (l.length?'<h4>'+KL('Je eerdere vragen','Your earlier questions')+'</h4>'+l.map(v=>'<div class="kp-vr-i"><small>'+hx(v.pagina)+' · '+fmtD(v.d)+'</small><p>'+hx(v.t)+'</p><span>'+KL('Verstuurd; we komen erop terug','Sent; we will get back to you')+'</span></div>').join(''):'')+'</div></div>';
  el.classList.add('open');}
function kpVraagStuur(){const t=(document.getElementById('kpVraagTekst').value||'').trim(),over=document.getElementById('kpVraagOver').value;
  if(!t){toast(KL('Typ eerst je vraag','Type your question first'));document.getElementById('kpVraagTekst').focus();return;}
  PORTAL.stats.vragen.unshift({t,pagina:over,d:new Date()});pLog('Vraag gesteld over '+over+': '+t,(PORTAL.contact||'Klant')+' (klant)');
  try{notify('offerte','De klant stelt een vraag over '+over,klantNaam()+' · '+t,'klantportaal');}catch(e){}
  KP.over=over;kpVraagTeken();toast(KL('Je vraag is verstuurd','Your question has been sent'));}

/* ---------- Als document: de oude weergave met pagina's ---------- */
function kpDocument(){PV.modus='document';PV.i=0;document.getElementById('pv').classList.remove('kp');pvRender();}
function kpPagina(){PV.modus='pagina';pvRender();}

/* ---------- Koppeling met de klantomgeving ---------- */
(function(){
  const pr=pvRender;pvRender=function(){
    if(PV.stage==='deck'&&PV.modus!=='document'){try{kpRender();return;}catch(e){console.error('Klantpagina kon niet worden opgebouwd',e);PV.modus='document';}}
    document.getElementById('pv').classList.remove('kp');const r=pr.apply(this,arguments);
    try{if(PV.stage==='deck'){const t=X$('#pvIn .pv-top');if(t&&!X$('.kp-terug',t))X$('.pv-k',t).insertAdjacentHTML('afterend','<button class="kp-terug" onclick="kpPagina()">&larr; '+KL('Terug naar de pagina','Back to the page')+'</button>');}}catch(e){}
    return r;};
  const po=pvOpen;pvOpen=function(){PV.modus='pagina';KP.sectie='';KP.vraag=false;KP.onderwerp=0;KP.stap=0;KP.mijl=0;return po.apply(this,arguments);};
  const pc=pvClose;pvClose=function(){document.getElementById('pv').classList.remove('kp');return pc.apply(this,arguments);};
  document.addEventListener('keydown',e=>{const pv=document.getElementById('pv');if(!pv||!pv.classList.contains('kp'))return;
    if(e.key==='Escape'&&KP.vraag){e.stopImmediatePropagation();kpVraagDicht();}
    else if(e.key==='ArrowLeft'||e.key==='ArrowRight')e.stopImmediatePropagation();},true);
})();
