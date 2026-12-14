/* ===== Opmaat Audit — de auditofferte (NL en EN) =====
   Eigen pagina's voor de offerte van Audit & Assurance: opdracht en scope, controleaanpak,
   aandachtspunten, data en AI, planning, team, prijsvoorstel, aannames en voorwaarden.
   Standaardteksten staan hieronder in twee talen; per offerte zijn ze aan te passen.
   Klantspecifieke vrije tekst (gesprek, risico's, team) schrijf je zelf in de gekozen taal. */

const AUD_SOORT_EN={wettelijk:'Statutory audit',vrijwillig:'Voluntary audit',beoordeling:'Review engagement',assurance:'Other assurance engagement'};
const AUD_GAAP_EN={nl:'Dutch GAAP (Title 9, Book 2 DCC / DAS)',ifrs:'IFRS (EU)',overig:'Other framework / specific conditions'};

/* Standaardteksten: [sleutel, Nederlands, Engels] */
const AUD_TXT=[
 ['datum',()=>new Date().toLocaleDateString('nl-NL',{day:'2-digit',month:'long',year:'numeric'}),()=>new Date().toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'})],
 ['cover_tagline','',''],
 ['d1_sub','Wat je ons vertelde en hoe wij naar de controle kijken.','What you told us and how we look at the audit.'],
 ['d2_sub','Onze controleaanpak, de inzet van data en AI, de planning en het team.','Our audit approach, the use of data and AI, the timeline and the team.'],
 ['d3_sub','Ons prijsvoorstel, de uitgangspunten en de eerste stap.','Our fee proposal, the assumptions and the first step.'],
 ['blik_titel','Zekerheid die je verder helpt','Assurance that moves you forward'],
 ['scope_titel','De opdracht in één oogopslag','The engagement at a glance'],
 ['scope_tekst','',''],
 ['aanpak_titel','Onze controleaanpak','Our audit approach'],
 ['aanpak_intro','We controleren risicogericht: onze aandacht gaat naar de posten en processen die er voor jouw onderneming toe doen. Bevindingen stemmen we het hele jaar met je af, niet pas achteraf.','Our audit is risk-based: we focus on the items and processes that matter for your business. We share our findings with you throughout the year, not only at the end.'],
 ['f1_t','Planning en risicoanalyse','Planning and risk assessment'],
 ['f1_s','We leren je onderneming, processen en systemen kennen, bepalen de materialiteit en leggen de aanpak vast in een controleplan.','We get to know your business, processes and systems, determine materiality and set out our approach in an audit plan.'],
 ['f2_t','Interimcontrole','Interim audit'],
 ['f2_s','We toetsen de opzet, het bestaan en waar relevant de werking van de interne beheersing en de IT-omgeving. Wat we zien, delen we direct.','We assess the design, implementation and, where relevant, the operating effectiveness of internal controls and the IT environment. We share what we find straight away.'],
 ['f3_t','Jaareindecontrole','Year-end audit'],
 ['f3_s','We controleren de jaarrekening met data-analyse, cijferanalyses, aansluitingen en gerichte detailcontroles.','We audit the financial statements using data analytics, analytical procedures, reconciliations and targeted tests of detail.'],
 ['f4_t','Afronding en rapportage','Completion and reporting'],
 ['f4_s','We bespreken onze bevindingen met je, brengen het accountantsverslag uit en geven de verklaring af.','We discuss our findings with you, issue our report to management and provide our opinion.'],
 ['risico_titel','Waar wij extra op letten','Where we focus'],
 ['risico_intro','Op basis van wat we nu weten, vragen deze onderwerpen de meeste aandacht. In de planningsfase scherpen we dit samen met je aan.','Based on what we know today, these topics need the most attention. We will refine them together with you during the planning phase.'],
 ['data_titel','Data en AI in de controle','Data and AI in the audit'],
 ['data_intro','Technologie maakt de controle scherper en voor jou minder belastend. Het oordeel blijft altijd bij onze accountants.','Technology makes the audit sharper and less demanding for you. The judgement always remains with our auditors.'],
 ['dt1_t','Data-analyse op volledige populaties','Data analytics on full populations'],
 ['dt1_s','Waar de data het toelaat, analyseren we alle transacties en niet alleen een steekproef. Afwijkingen komen zo sneller boven water.','Where the data allows, we analyse all transactions instead of a sample. Exceptions surface sooner.'],
 ['dt2_t','AI-ondersteunde dossiervorming','AI-supported audit file'],
 ['dt2_s','AI ondersteunt bij documentverwerking, aansluitingen, risicoanalyse en de opbouw van het dossier.','AI supports document processing, reconciliations, risk assessment and building the audit file.'],
 ['dt3_t','Professioneel oordeel','Professional judgement'],
 ['dt3_s','Elke uitkomst wordt beoordeeld en gereviewd door onze accountants. Technologie ondersteunt dat oordeel en vervangt het niet.','Every outcome is assessed and reviewed by our auditors. Technology supports that judgement and does not replace it.'],
 ['dt4_t','Wat we van jou nodig hebben','What we need from you'],
 ['dt4_s','Tijdige, volledige en bruikbare data-extracties uit je systemen. Vooraf stemmen we af wat we nodig hebben en hoe je het aanlevert.','Timely, complete and usable data extracts from your systems. We agree in advance what we need and how you provide it.'],
 ['plan_titel','Planning van de controle','Audit timeline'],
 ['pl1_w','Najaar','Autumn'],['pl1_t','Planning','Planning'],['pl1_l','Startgesprek met de directie\nControleplan en afspraken over aanlevering','Kick-off meeting with management\nAudit plan and agreements on deliverables'],
 ['pl2_w','Rond jaareinde','Around year-end'],['pl2_t','Interimcontrole','Interim audit'],['pl2_l','Processen en interne beheersing\nBespreking van de bevindingen','Processes and internal controls\nDiscussion of our findings'],
 ['pl3_w','Voorjaar','Spring'],['pl3_t','Jaareindecontrole','Year-end audit'],['pl3_l','Controle van de jaarrekening\nAfstemming van de concepten','Audit of the financial statements\nReview of the drafts'],
 ['pl4_w','Aansluitend','Afterwards'],['pl4_t','Rapportage','Reporting'],['pl4_l','Eindbespreking en accountantsverslag\nAfgifte van de verklaring','Closing meeting and report to management\nIssue of our opinion'],
 ['team_titel','Jouw controleteam','Your audit team'],
 ['fee_titel','Ons prijsvoorstel','Our fee proposal'],
 ['fee_intro','Je weet vooraf waar je aan toe bent. Het honorarium geldt voor de beschreven scope en uitgangspunten. Alle bedragen zijn exclusief btw.','You know where you stand in advance. The fee applies to the scope and assumptions described. All amounts exclude VAT.'],
 ['fee_incl','Controle volgens de beschreven aanpak\nTussentijdse afstemming en bespreking van bevindingen\nAccountantsverslag en eindbespreking\nAfgifte van de verklaring','Audit in line with the approach described\nInterim alignment and discussion of findings\nReport to management and closing meeting\nIssue of our opinion'],
 ['fee_excl','Werk door wijzigingen in scope, structuur of verslaggeving\nHerstelwerk bij onvolledige of te late aanlevering\nAanvullende verklaringen en bijzondere opdrachten','Work arising from changes in scope, structure or reporting\nRework due to incomplete or late deliverables\nAdditional opinions and special engagements'],
 ['fee_meerwerk','Meerwerk stemmen we vooraf met je af. We voeren het uit tegen deze uurtarieven.','We agree any additional work with you in advance. It is charged at these hourly rates.'],
 ['v1_t','Akkoord en opdrachtbevestiging','Approval and engagement letter'],
 ['v1_l','Na jouw akkoord doorlopen we de klant- en opdrachtacceptatie en ontvang je de opdrachtbevestiging.','After your approval we complete client and engagement acceptance and send you the engagement letter.'],
 ['v2_t','Startgesprek en planning','Kick-off and planning'],
 ['v2_l','We plannen het startgesprek, stemmen de aanlevering af en leggen de planning van de controle vast.','We schedule the kick-off meeting, agree on the deliverables and confirm the audit timeline.'],
 ['vw_tekst','Wij vinden het belangrijk dat je vooraf weet waar je aan toe bent: wat wij leveren, welk honorarium daarbij hoort en welke uitgangspunten gelden.\n\nDeze offerte is onder voorbehoud van klant- en opdrachtacceptatie. Ons voorstel is gebaseerd op prijspeil 2026; jaarlijks indexeren wij ons honorarium. Op onze dienstverlening zijn de algemene voorwaarden van Visser & Visser van toepassing.','We believe you should know where you stand in advance: what we deliver, the fee involved and the assumptions that apply.\n\nThis proposal is subject to client and engagement acceptance. Our proposal is based on 2026 price levels; we index our fees annually. The general terms and conditions of Visser & Visser apply to our services.'],
 ['vw_punten','Een controleklare jaarrekening en aangesloten administratie bij de start van de jaareindecontrole\nTijdige en volledige aanlevering volgens de afgesproken planning\nBetrokken medewerkers zijn tijdens de controle beschikbaar\nStructuur, activiteiten en systemen blijven zoals bij aanvang bekend','Audit-ready financial statements and reconciled records at the start of the year-end audit\nTimely and complete deliverables in line with the agreed timeline\nRelevant staff are available during the audit\nStructure, activities and systems remain as known at the start']
];
/* Vaste labels op de pagina's */
const AUD_LBL={
 nl:{voorstel:'Voorstel',inhoud:'Inhoud',deel:'Deel',d:['Visie','Controle&shy;aanpak','Voorstel en<br>opvolging'],bijl:'Voorwaarden',bijl2:'Uitgangspunten',gesprek:'Klantgesprek',hoorden:'Wat we van je hoorden',blik:'Onze blik',tussen:'Wat wij daarin zien',opdracht:'Opdracht',scope:'Scope',
   s_soort:'Opdracht',s_obj:'Object',s_ent:'Entiteiten',s_bj:'Boekjaar',s_gaap:'Verslaggeving',s_str:'Structuur',s_int:'Internationaal',s_jr:'Type',enkel:'Enkelvoudige controle',groep:'Groepscontrole',comp:'componenten',eerste:'Eerstejaarsopdracht, inclusief onderzoek van de beginbalans',terug:'Terugkerende opdracht',
   aanpak:'Controleaanpak',risico:'Aandachtspunten',risico_h:'Significante risico\'s en aandachtspunten',data:'Data en AI',planning:'Planning',team:'Visser &amp; Visser',rol:n=>'De rol van '+n,offerte:'Offerte',incl:'Inbegrepen',excl:'Niet inbegrepen',tarieven:'Uurtarieven meerwerk',eenmalig:'Eenmalig',init:'Initiële kosten eerste controlejaar',perjaar:'Honorarium per jaar',uren:u=>'Indicatieve tijdsbesteding: circa '+u+' uur',vast:'Vaste prijs voor de beschreven scope',
   vervolg:'Vervolg',stap:'De eerstvolgende<br>stap',vw:'Voorwaarden',uitg:'Uitgangspunten',einde:'Ga naar<br>visser-visser.nl<br>voor meer informatie',site:'visser-visser.nl',toc:{k11:'Wat we van je hoorden',k12:'Onze blik op de controle',scope:'Opdracht en scope',aanpak:'Onze controleaanpak',risico:'Waar wij extra op letten',data:'Data en AI in de controle',plan:'Planning',team:'Jouw controleteam',fee:'Ons prijsvoorstel',vervolg:'De eerstvolgende stap'}},
 en:{voorstel:'Proposal',inhoud:'Contents',deel:'Part',d:['Our view','Audit<br>approach','Proposal and<br>next steps'],bijl:'Terms',bijl2:'Assumptions',gesprek:'Our conversation',hoorden:'What we heard from you',blik:'Our view',tussen:'What we see in this',opdracht:'Engagement',scope:'Scope',
   s_soort:'Engagement',s_obj:'Subject',s_ent:'Entities',s_bj:'Financial year',s_gaap:'Reporting framework',s_str:'Structure',s_int:'International',s_jr:'Type',enkel:'Single-entity audit',groep:'Group audit',comp:'components',eerste:'First-year engagement, including audit of the opening balances',terug:'Recurring engagement',
   aanpak:'Audit approach',risico:'Focus areas',risico_h:'Significant risks and focus areas',data:'Data and AI',planning:'Timeline',team:'Visser &amp; Visser',rol:n=>n+'’s role',offerte:'Proposal',incl:'Included',excl:'Not included',tarieven:'Hourly rates for additional work',eenmalig:'One-off',init:'Initial costs first audit year',perjaar:'Annual fee',uren:u=>'Indicative time: approximately '+u+' hours',vast:'Fixed fee for the scope described',
   vervolg:'Next steps',stap:'The next<br>step',vw:'Terms',uitg:'Assumptions',einde:'Visit<br>visser-visser.nl<br>for more information',site:'visser-visser.nl',toc:{k11:'What we heard from you',k12:'Our view of the audit',scope:'Engagement and scope',aanpak:'Our audit approach',risico:'Where we focus',data:'Data and AI in the audit',plan:'Timeline',team:'Your audit team',fee:'Our fee proposal',vervolg:'The next step'}}
};
const AUD_ROLLEN_EN={acc:'Auditor (partner)',man:'Manager',sr:'Senior associate',as:'Associate',jr:'Junior associate'};

function audHasAudit(){try{return CALC.entities.some(e=>e.aud);}catch(e){return false;}}
function audDeckOn(){return audHasAudit()&&OFF.f.aud_deck!=='0';}
function audLang(){return audEnsure().taal==='en'?'en':'nl';}
function AK(k){return 'au_'+audLang()+'_'+k;}
function audDeckDefaults(){AUD_TXT.forEach(([k,nl,en])=>{def('au_nl_'+k,typeof nl==='function'?nl():nl);def('au_en_'+k,typeof en==='function'?en():en);});
  def('au_risico','');def('au_fee_uren','1');def('au_vw_rv','1');['t1','t2','t3'].forEach(t=>{def(t+'_naam','');def(t+'_functie','');def(t+'_rol','');});
  def('klant',document.getElementById('calcProspect').value);def('plaats','');def('cover_img','');def('k_kern','');def('k_samenv',CALC.gesprek||'');def('k12_tekst','');}
function aAmt(n){return audLang()==='en'?'€ '+Math.round(+n).toLocaleString('en-GB'):amt(n);}
function aSoort(lower){const A=audEnsure(),en=audLang()==='en';let t=A.soort==='assurance'&&A.assuranceOms?A.assuranceOms:(en?AUD_SOORT_EN:AUD_SOORT)[A.soort];return lower?t.charAt(0).toLowerCase()+t.slice(1):t;}
function aLines(k){return F(k).split('\n').map(l=>l.replace(/^[-–•*]\s*/,'').trim()).filter(Boolean);}

function audDeckSlides(){
  audDeckDefaults();
  const R=calcCompute(),A=audEnsure(),lang=audLang(),en=lang==='en',L=AUD_LBL[lang],K=klantNaam(),S=[];
  const sl=o=>S.push(o),IN=h=>'<div class="sl-in">'+h+'</div>';
  const lbl=t=>t+(en?' — Engels':'');
  /* voorpagina en inhoud */
  sl({id:'cover',deel:0,n:'',t:'Voorpagina',cls:'dark cov',foot:'cover',
    html:()=>{const im=img('cover_img');
      return '<svg class="cov-art" viewBox="0 0 1920 1080" preserveAspectRatio="none"><defs><clipPath id="blobc"><path d="'+VVA.blob+'"/></clipPath><clipPath id="curvc"><rect x="1192" y="0" width="728" height="385"/></clipPath></defs>'+
        (im?'<image href="'+im+'" x="871" y="16" width="1440" height="960" preserveAspectRatio="xMidYMid slice" clip-path="url(#blobc)"/>':'<path d="'+VVA.blob+'" fill="rgba(255,255,255,.09)" stroke="rgba(255,255,255,.28)" stroke-width="2"/><text x="1440" y="430" fill="rgba(255,255,255,.6)" font-size="26" text-anchor="middle" font-family="IBM Plex Sans">Upload een foto van de klant of vestiging</text>')+
        '<g clip-path="url(#curvc)"><path fill="#EF174D" d="'+VVA.curve+'"/></g></svg>'+
        '<div class="cov-t"><div class="sl-tag">'+L.voorstel+'</div><div class="h1">'+hx(aSoort())+' '+hx(A.boekjaar)+'<br>'+hx(K)+(F('plaats')?',<br>'+hx(F('plaats')):'')+'</div><div class="cov-d">'+hx(F(AK('datum')))+'</div></div>'+(F(AK('cover_tagline'))?'<div class="cov-tl">'+TL(AK('cover_tagline'))+'</div>':'');},
    fields:[['klant','Klantnaam'],['plaats','Plaats'],[AK('datum'),lbl('Datum')],[AK('cover_tagline'),lbl('Slogan onderaan'),'area'],['cover_img','Omslagfoto (wordt in de vorm uit de huisstijl geplaatst)','img']]});
  sl({id:'inhoud',deel:0,n:'',t:'Inhoud',cls:'dark',auto:'De inhoudsopgave wordt automatisch opgebouwd uit de opgenomen pagina\'s.',
    html:()=>{const x=[-.16,29.27,60.36];
      return IN('<div class="sl-tag">'+L.inhoud+'</div><div class="toc3">'+[1,2,3].map((d,i)=>'<div style="left:'+x[i]+'cqw"><div class="d">'+L.deel+' '+d+'</div><div class="t ser">'+L.d[i]+'</div><ul class="ar">'+S.filter(s=>s.deel===d&&!s.div&&!s.notoc&&OFF.inc[s.id]!==false).map(s=>'<li>'+hx(s.toc||s.t)+'</li>').join('')+'</ul></div>').join('')+
        (OFF.inc['au-vw']!==false?'<div class="bl" style="left:60.36cqw"><div class="s">'+L.bijl+'</div><div class="b ser">'+L.bijl2+'</div></div>':'')+'</div>');}});
  const div=d=>sl({id:'d'+d,deel:d,div:true,n:'Deel '+d,t:'Deel '+d+' · '+AUD_LBL.nl.d[d-1].replace(/<br>|&shy;/g,' ').replace('  ',' '),cls:'dark',
    html:()=>{const P=PERSONS[d],foto=F('d'+d+'_foto')!=='0';return (foto?'<img class="person'+(P.m?' m':'')+'" src="'+VVA[P.src]+'" style="left:'+cq(P.l)+';top:'+cq(P.t)+';width:'+cq(P.w)+'">':'')+IN('<div class="dv-t'+(foto?'':' wide')+'"><div class="sl-tag">'+L.deel+' '+d+'</div><div class="h1">'+(foto?L.d[d-1]:L.d[d-1].replace('<br>',' '))+'</div>'+(F(AK('d'+d+'_sub'))?'<p class="sub"'+(foto?'':' style="max-width:52cqw;font-size:1.3cqw;line-height:2.08cqw;font-weight:500"')+'>'+T(AK('d'+d+'_sub'),'')+'</p>':'')+'</div>');},
    fields:[[AK('d'+d+'_sub'),lbl('Introductie'),'area'],['d'+d+'_foto','Foto tonen','check']]});

  /* Deel 1 — visie */
  div(1);
  sl({id:'k11',deel:1,n:'1.1',t:'Klantgesprek',toc:L.toc.k11,cls:'light',req:['k_kern','k_samenv'],
    html:()=>IN('<div class="sl-tag">'+L.gesprek+'</div><div style="position:relative"><div class="c1 quote ser">“'+T('k_kern','De kerngedachte van de klant in één zin')+'”</div><div class="c2"><h3>'+L.hoorden+'</h3>'+BL('k_samenv','Samenvatting van het klantgesprek in korte punten')+'</div></div>'),
    fields:[['k_kern','Kerngedachte (1 zin, in woorden van de klant)','area',en?'Schrijf dit in het Engels: de offerte is Engelstalig.':'Wat de klant echt bezighoudt.'],['k_samenv','Samenvatting klantgesprek','area','Eén punt per regel']]});
  sl({id:'k12',deel:1,n:'1.2',t:'Onze blik op de controle',toc:L.toc.k12,cls:'light',req:['k12_tekst'],
    html:()=>IN('<div class="sl-tag">'+L.blik+'</div><div style="position:relative"><div class="c1"><h2>'+T(AK('blik_titel'),'Kop')+'</h2></div><div class="c2"><h3>'+L.tussen+'</h3><p>'+T('k12_tekst','Wat betekent de controle voor deze klant: waarom nu, voor wie, en wat levert zekerheid op?')+'</p></div></div>'),
    fields:[[AK('blik_titel'),lbl('Kop')],['k12_tekst','Onze blik','area','Waarom deze controle voor deze klant waarde heeft: financiers, aandeelhouders, groei, controleplicht.']]});
  sl({id:'au-scope',deel:1,n:'1.3',t:'Opdracht en scope',toc:L.toc.scope,cls:'light',auto:'Volgt uit de basiskeuzes in de calculatie (stap 3). Wijzig ze daar.',
    html:()=>{const rows=[[L.s_soort,aSoort()],A.object?[L.s_obj,A.object]:null,[L.s_ent,R.aud.ents.join(', ')],[L.s_bj,A.boekjaar],[L.s_gaap,(en?AUD_GAAP_EN:AUD_GAAP)[A.gaap]],
        [L.s_str,(A.structuur==='groep'?L.groep+(+A.comp>0?' · '+A.comp+' '+L.comp:''):L.enkel)],A.intl?[L.s_int,A.landen||'✓']:null,[L.s_jr,A.eerste?L.eerste:L.terug]].filter(Boolean);
      return IN('<div class="sl-tag">'+L.opdracht+'</div><div style="position:relative"><div class="c1"><h2>'+T(AK('scope_titel'),'Kop')+'</h2>'+(F(AK('scope_tekst'))?'<p>'+T(AK('scope_tekst'),'')+'</p>':'')+'</div><div class="c2"><h3>'+L.scope+'</h3><ul class="ar">'+rows.map(r=>'<li><b>'+r[0]+':</b> '+hx(r[1])+'</li>').join('')+'</ul></div></div>');},
    fields:[[AK('scope_titel'),lbl('Kop')],[AK('scope_tekst'),lbl('Toelichting (optioneel)'),'area']]});

  /* Deel 2 — controleaanpak */
  div(2);
  sl({id:'au-aanpak',deel:2,n:'2.1',t:'Controleaanpak',toc:L.toc.aanpak,cls:'light',
    html:()=>IN('<div class="sl-tag">'+L.aanpak+'</div><h2>'+T(AK('aanpak_titel'),'Kop')+'</h2><p style="max-width:58cqw">'+T(AK('aanpak_intro'),'')+'</p><div class="cards4" style="margin-top:2.2cqw;padding:2.8cqw;border-radius:1.6cqw;gap:2.4cqw">'+[1,2,3,4].map(i=>'<div><div class="ser au-num">'+i+'</div><h4 style="font-size:1.25cqw;line-height:1.9cqw">'+T(AK('f'+i+'_t'),'Fase')+'</h4><p>'+T(AK('f'+i+'_s'),'Toelichting')+'</p></div>').join('')+'</div>'),
    fields:[[AK('aanpak_titel'),lbl('Kop')],[AK('aanpak_intro'),lbl('Introductie'),'area']].concat(...[1,2,3,4].map(i=>[[AK('f'+i+'_t'),lbl('Fase '+i)],[AK('f'+i+'_s'),lbl('Toelichting fase '+i),'area']]))});
  sl({id:'au-risico',deel:2,n:'2.2',t:'Aandachtspunten',toc:L.toc.risico,cls:'light',req:['au_risico'],
    html:()=>IN('<div class="sl-tag">'+L.risico+'</div><div style="position:relative"><div class="c1"><h2>'+T(AK('risico_titel'),'Kop')+'</h2><p>'+T(AK('risico_intro'),'')+'</p></div><div class="c2"><h3>'+L.risico_h+'</h3>'+BL('au_risico','Bijv. omzetverantwoording en afgrenzing · waardering voorraad · consolidatie en intercompany')+'</div></div>'),
    fields:[[AK('risico_titel'),lbl('Kop')],[AK('risico_intro'),lbl('Introductie'),'area'],['au_risico','Aandachtspunten voor deze klant (één per regel)','area',en?'Schrijf dit in het Engels.':'Klantspecifiek: wat vraagt bij deze onderneming de meeste aandacht?']]});
  sl({id:'au-data',deel:2,n:'2.3',t:'Data en AI',toc:L.toc.data,cls:'light',
    html:()=>IN('<div class="sl-tag">'+L.data+'</div><h2>'+T(AK('data_titel'),'Kop')+'</h2><p style="max-width:58cqw">'+T(AK('data_intro'),'')+'</p><div class="cards4" style="margin-top:2.2cqw;padding:2.8cqw;border-radius:1.6cqw;gap:2.4cqw">'+[1,2,3,4].map(i=>'<div>'+CARD_IC[i-1]+'<h4 style="font-size:1.25cqw;line-height:1.9cqw">'+T(AK('dt'+i+'_t'),'Onderwerp')+'</h4><p>'+T(AK('dt'+i+'_s'),'Toelichting')+'</p></div>').join('')+'</div>'),
    fields:[[AK('data_titel'),lbl('Kop')],[AK('data_intro'),lbl('Introductie'),'area']].concat(...[1,2,3,4].map(i=>[[AK('dt'+i+'_t'),lbl('Blok '+i)],[AK('dt'+i+'_s'),lbl('Toelichting blok '+i),'area']]))});
  sl({id:'au-plan',deel:2,n:'2.4',t:'Planning',toc:L.toc.plan,cls:'dark',
    html:()=>{const qx=[6.9,29.2,51.5,73.8];return IN('<div class="sl-tag">'+L.planning+'</div><h2>'+T(AK('plan_titel'),'Kop')+'</h2><div class="tl2"><span class="yr">'+hx(A.boekjaar)+'</span>'+qx.map((x,i)=>'<span class="qh" style="left:'+x+'cqw">'+hx(F(AK('pl'+(i+1)+'_w')))+'</span>').join('')+'<div class="bar"></div>'+qx.map((x,i)=>'<div class="it" style="left:'+(x+4.3)+'cqw;top:'+(i%2?15.6:9.4)+'cqw"><h5>'+T(AK('pl'+(i+1)+'_t'),'Mijlpaal')+'</h5><ul>'+aLines(AK('pl'+(i+1)+'_l')).map(l=>'<li>– '+hx(l)+'</li>').join('')+'</ul></div>').join('')+'</div>');},
    fields:[[AK('plan_titel'),lbl('Kop')]].concat(...[1,2,3,4].map(i=>[[AK('pl'+i+'_w'),lbl('Moment '+i+' (bijv. maand of periode)')],[AK('pl'+i+'_t'),lbl('Mijlpaal '+i)],[AK('pl'+i+'_l'),lbl('Activiteiten '+i+' (één per regel)'),'area']]))});
  sl({id:'au-team',deel:2,n:'2.5',t:'Controleteam',toc:L.toc.team,cls:'light',req:['t1_naam'],
    html:()=>IN('<div class="sl-tag">'+L.team+'</div><h2>'+T(AK('team_titel'),'Kop')+'</h2><div class="team3">'+['t1','t2','t3'].filter((t,j)=>j===0||F(t+'_naam')||F(t+'_functie')).map(t=>{const n=F(t+'_naam'),ini=n?n.split(' ').filter(w=>/^[A-Z]/.test(w)).map(w=>w[0]).slice(0,2).join(''):'?',ph=img(t+'_foto');
      return '<div><div class="ph1"><div class="av">'+(ph?'<img src="'+ph+'">':hx(ini))+'</div><div><b>'+T(t+'_naam','Naam')+'</b><div class="fn">'+T(t+'_functie','Functie')+'</div></div></div><h3>'+(n?L.rol(hx(n.split(' ')[0])):L.rol('…'))+'</h3><p>'+T(t+'_rol','Wat deze persoon in de controle doet en wanneer de klant hem of haar spreekt.')+'</p></div>';}).join('')+'</div>'),
    fields:[[AK('team_titel'),lbl('Kop')]].concat(...['t1','t2','t3'].map((t,j)=>[[t+'_naam',['Verantwoordelijk accountant','Manager','Teamlid'][j]+' — naam'],[t+'_functie','Functie'+(en?' (in het Engels)':'')],[t+'_rol','Rol in de controle'+(en?' (in het Engels)':''),'area'],[t+'_foto','Foto (optioneel)','img']]))});

  /* Deel 3 — voorstel */
  div(3);
  sl({id:'au-fee',deel:3,n:'3.1',t:'Prijsvoorstel',toc:L.toc.fee,cls:'light',auto:'Het honorarium komt live uit de calculatie ('+CALC.nr+', '+(A.model==='waarde'?'value based':'uren × tarief')+'). Wijzigen doe je in stap 3.',
    html:()=>{const RL=en?AUD_ROLLEN_EN:AUD_ROLLEN,urenTonen=A.model==='uren'&&F('au_fee_uren')!=='0';
      return IN('<div class="ofl"><div class="sl-tag">'+L.offerte+'</div><h2>'+T(AK('fee_titel'),'Kop')+'</h2><p class="lead">'+T(AK('fee_intro'),'')+'</p><div class="ofm"><div><div class="mh">'+L.incl+'</div>'+aLines(AK('fee_incl')).map(l=>'<div class="mr"><span>- '+hx(l)+'</span></div>').join('')+'</div><div><div class="mh">'+L.excl+'</div>'+aLines(AK('fee_excl')).map(l=>'<div class="mr"><span>- '+hx(l)+'</span></div>').join('')+'</div></div></div>'+
        '<div class="ofr"><div class="grp"><div class="gh"><span>'+hx(aSoort())+' '+hx(A.boekjaar)+'</span><span>'+aAmt(R.aud.base)+'</span></div><div class="gl"><span>- '+(A.model==='waarde'?L.vast:(urenTonen?L.uren(Math.round(R.aud.uren).toLocaleString(en?'en-GB':'nl-NL')):L.vast))+'</span><span></span></div></div>'+
        (R.aud.init?'<div class="grp"><div class="gh"><span>'+L.eenmalig+'</span><span>'+aAmt(R.aud.init)+'</span></div><div class="gl"><span>- '+L.init+'</span><span></span></div></div>':'')+
        '<div class="grp"><div class="gh"><span>'+L.tarieven+'</span><span></span></div><div class="gl" style="display:block"><span>'+T(AK('fee_meerwerk'),'')+'</span></div>'+Object.keys(RL).map(k=>'<div class="gl"><span>- '+RL[k]+'</span><span>'+aAmt(A.rates[k])+'</span></div>').join('')+'</div>'+
        '<div class="tot" style="position:relative;margin-top:1.6cqw"><div class="gh"><span>'+L.perjaar+'</span><span>'+aAmt(R.aud.base)+'</span></div></div></div>');},
    fields:[[AK('fee_titel'),lbl('Kop')],[AK('fee_intro'),lbl('Introductie'),'area'],[AK('fee_incl'),lbl('Inbegrepen (één per regel)'),'area'],[AK('fee_excl'),lbl('Niet inbegrepen (één per regel)'),'area'],[AK('fee_meerwerk'),lbl('Zin over meerwerk'),'area']].concat(A.model==='uren'?[['au_fee_uren','Indicatieve uren tonen','check']]:[])});
  sl({id:'au-vervolg',deel:3,n:'3.2',t:'Vervolg',toc:L.toc.vervolg,cls:'light',
    html:()=>IN('<div class="sl-tag">'+L.vervolg+'</div><h2>'+L.stap+'</h2><div class="vb2" style="right:-1.56cqw">'+[1,2].map(v=>'<div><div class="vh"><i>'+v+'</i>'+T(AK('v'+v+'_t'),'Stap')+'</div><p>'+T(AK('v'+v+'_l'),'Toelichting')+'</p></div>').join('')+'</div>'),
    fields:[[AK('v1_t'),lbl('Stap 1')],[AK('v1_l'),lbl('Toelichting stap 1'),'area'],[AK('v2_t'),lbl('Stap 2')],[AK('v2_l'),lbl('Toelichting stap 2'),'area']]});

  /* aannames en voorwaarden, achterkant */
  sl({id:'au-vw',deel:4,n:'Bijlage',t:'Aannames en voorwaarden',cls:'light',auto:'De uitgangspunten bestaan uit je eigen lijst'+(A.model==='waarde'?' en, als je dat aanvinkt, de randvoorwaarden bij de value drivers.':'.'),
    html:()=>{const rv=A.model==='waarde'&&F('au_vw_rv')!=='0'?A.vb.rows.filter(r=>+r.score&&String(r.randvoorwaarde||'').trim()).map(r=>r.randvoorwaarde.trim()):[];
      const pts=aLines(AK('vw_punten')).concat(rv.filter((x,i)=>rv.indexOf(x)===i));
      return IN('<div class="sl-tag tl">'+L.vw+'</div><div class="vw2" style="position:relative"><div class="c1" style="width:40cqw">'+F(AK('vw_tekst')).split(/\n\s*\n/).map(p=>'<p>'+hx(p).replace(/\n/g,'<br>')+'</p>').join('')+'</div><div class="c2"><h3 style="font-size:1.25cqw">'+L.uitg+'</h3><ul class="ar">'+pts.map(u=>'<li>'+hx(u)+'</li>').join('')+'</ul></div></div>');},
    fields:[[AK('vw_tekst'),lbl('Voorwaarden'),'area'],[AK('vw_punten'),lbl('Uitgangspunten (één per regel)'),'area']].concat(A.model==='waarde'?[['au_vw_rv','Randvoorwaarden van de value drivers opnemen','check',en?'Let op: randvoorwaarden staan in de taal waarin je ze bij de calculatie hebt ingevuld.':'']]:[])});
  sl({id:'end',deel:4,n:'',t:'Achterkant',cls:'dark cov',foot:'cover',auto:'Vaste achterpagina.',
    html:()=>'<div class="bk"><div class="mk">'+VVA.mark+'</div><div class="h1">'+L.einde+'</div><div class="lnk">'+L.site+'</div></div>'});

  /* vrije pagina's en eigen volgorde, zoals in de platformofferte */
  ocCustomSlides().forEach(c=>S.push(c));
  const nat=new Map(S.map((s,i)=>[s.id,i])),ord=OFF.order||[],key=s=>{const i=ord.indexOf(s.id);return i<0?100000+nat.get(s.id):i;};
  S.sort((a,b)=>a.deel-b.deel||key(a)-key(b));
  return S;
}

/* inhaken op de bestaande offerte-opbouw */
/* Audit- en platformofferte hebben elk hun eigen paginavolgorde en eigen vrije pagina's */
function audOrderSync(){const m=audDeckOn()?'aud':'plat';if((OFF.orderMode||'plat')!==m){const t=OFF.order;OFF.order=OFF.orderAlt||null;OFF.orderAlt=t;OFF.orderMode=m;}}
var _ocsAud=ocCustomSlides;ocCustomSlides=function(){const on=audDeckOn();return _ocsAud().filter(s=>!!s.custom.aud===on);};
var _oapAud=ocAddPage;ocAddPage=function(){const n=(OFF.custom||[]).length;_oapAud();const c=OFF.custom||[];if(c.length>n&&audDeckOn()){c[c.length-1].aud=true;renderOC();}};
var _osAud=ocSlides;ocSlides=function(){audOrderSync();return audDeckOn()?audDeckSlides():_osAud();};
var _shAud=slideHTML;slideHTML=function(s){let h=_shAud(s);
  if(audDeckOn()){const L=AUD_LBL[audLang()];h=h.replace(/<span class="deel" style="color:#101D4E;font-size:1\.56cqw">[^<]*<\/span>/,'').replace(/<span class="deel">Deel (\d)<\/span>/,'<span class="deel">'+L.deel+' $1</span>').replace('<span class="deel">Uitgangspunten</span>','<span class="deel">'+L.bijl2+'</span>');}
  return h;};
function audDeckSet(v){OFF.f.aud_deck=v;renderOC();toast(v==='0'?'Platformofferte (alle diensten) getoond':'Auditofferte getoond');}
function audLangSet(l){audEnsure().taal=l;renderOC();toast(l==='en'?'Offerte in het Engels':'Offerte in het Nederlands');}
function audDeckBar(){
  let bar=document.getElementById('audDeckBar');const deck=document.getElementById('ocDeck');if(!deck)return;
  if(!audHasAudit()){if(bar)bar.remove();return;}
  if(!bar){bar=document.createElement('div');bar.id='audDeckBar';bar.className='aud-deckbar';const top=document.querySelector('#page-offerte-concept .oc-top');(top||deck).parentNode.insertBefore(bar,top||deck);}
  const on=audDeckOn(),lang=audLang(),seg=(cur,opts,fn)=>'<span class="aud-lv">'+opts.map(([v,t])=>'<label class="'+(v===cur?'on':'')+'"><input type="radio" name="'+fn+'"'+(v===cur?' checked':'')+' onchange="'+fn+'(\''+v+'\')">'+t+'</label>').join('')+'</span>';
  bar.innerHTML='<span class="adb-l">Offerte</span>'+seg(on?'1':'0',[['1','Audit &amp; Assurance'],['0','Platform (alle diensten)']],'audDeckSet')+
    (on?'<span class="adb-l">Taal</span>'+seg(lang,[['nl','Nederlands'],['en','Engels']],'audLangSet')+'<span class="chint" style="margin:0">'+(lang==='en'?'Standaardteksten zijn Engels. Vrije tekst (gesprek, aandachtspunten, team) schrijf je zelf in het Engels.':'Audit krijgt een eigen offerte, los van de overige dienstverlening.')+'</span>':'<span class="chint" style="margin:0">De platformofferte is alleen in het Nederlands beschikbaar.</span>');
}
var _roAud=renderOC;renderOC=function(){_roAud();audDeckBar();};

/* ---------- Klantomgeving bij de auditofferte: eigen akkoordpagina en Engelse bediening ---------- */
const AUD_PV_EN=[
  [/^Jouw voorstel van$/,'Your proposal from'],[/^Voor$/,'For'],[/^\. Log in met het e-mailadres waarop je de uitnodiging ontving\.$/,'. Log in with the email address at which you received the invitation.'],
  [/^E-mailadres$/,'Email address'],[/^Eenmalige code$/,'One-time code'],[/^Demo: de code is$/,'Demo: the code is'],[/^Inloggen$/,'Log in'],[/^Stuur mij een inlogcode$/,'Send me a login code'],
  [/Beveiligde, persoonlijke omgeving/,'Secure, personal environment'],[/^Voorstel voor /,'Proposal for '],[/^Vraag stellen$/,'Ask a question'],[/^Akkoord$/,'Agreement'],[/^Naam$/,'Name'],
  [/Ik ga akkoord met dit voorstel en de voorwaarden/,'I agree to this proposal and its terms and conditions'],[/^Akkoord geven$/,'Confirm agreement'],
  [/^Voorbeeldweergave: zo ziet de klant zijn persoonlijke voorstelpagina$/,'Preview: this is how the client sees the personal proposal page'],[/^Esc om te sluiten$/,'Esc to close'],[/Terug naar Opmaat/,'Back to Opmaat']];
const AUD_PV_T={'Voorpagina':'Cover','Inhoud':'Contents','Klantgesprek':'Our conversation','Onze blik op de controle':'Our view of the audit','Opdracht en scope':'Engagement and scope','Controleaanpak':'Audit approach','Aandachtspunten':'Areas of focus','Data en AI':'Data and AI','Planning':'Timeline','Controleteam':'Audit team','Prijsvoorstel':'Fee proposal','Vervolg':'Next steps','Aannames en voorwaarden':'Assumptions and terms','Achterkant':'Back cover','Akkoord':'Agreement'};
function audPvT(t){const m=String(t).match(/^(Deel )(\d.*)$/);if(m){const d=m[2].split(' · ');return 'Part '+d[0]+(d[1]?' · '+({'Visie':'Vision','Controle aanpak':'Audit approach','Controleaanpak':'Audit approach','Voorstel en opvolging':'Proposal and next steps'}[d[1]]||d[1]):'');}return AUD_PV_T[t]||t;}
const AUD_PV_TOAST={'Vul je e-mailadres in':'Enter your email address','Dit e-mailadres heeft geen toegang tot deze offerte':'This email address has no access to this proposal','Onjuiste code':'Incorrect code','Vul je naam in en vink akkoord aan':'Enter your name and tick the agreement box','Akkoord vastgelegd':'Agreement recorded','Je vraag is verstuurd naar je platform-team':'Your question has been sent to your audit team'};
function audPvEn(){return audDeckOn()&&audLang()==='en';}
function audPvVertaal(root){
  const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;
  while((n=w.nextNode())){if(n.parentElement.closest('.pv-sl .sl-p:not(.pv-akk)'))continue;const t=n.nodeValue;if(!t.trim())continue;
    for(const [re,en] of AUD_PV_EN){if(re.test(t.trim())){n.nodeValue=t.replace(t.trim(),t.trim().replace(re,en));break;}}}
  root.querySelectorAll('.pv-top select option').forEach(o=>{const m=o.textContent.match(/^(\d+\. )(.*)$/);if(m)o.textContent=m[1]+audPvT(m[2]);});
  root.querySelectorAll('[placeholder]').forEach(i=>{const p={'naam@bedrijf.nl':'name@company.com','6 cijfers':'6 digits'}[i.placeholder];if(p)i.placeholder=p;});
  root.querySelectorAll('[title="Sluiten"]').forEach(b=>b.title='Close');
}
function audPvAkkoord(){
  const sl=document.querySelector('#pvIn .pv-sl .sl-p');if(!sl||!sl.querySelector('.pv-form'))return;sl.classList.add('pv-akk');
  const en=audLang()==='en',R=audCompute(),A=audEnsure(),c1=sl.querySelector('.c1'),h=sl.querySelector('h2'),ak=PORTAL.stats.akkoord;
  if(h)h.innerHTML=en?'Ready to move<br>forward together?':'Klaar om samen<br>vooruit te gaan?';
  if(c1)c1.innerHTML=en?'<p>'+(A.model==='waarde'?'Fixed fee':'Fee')+' per year <b>'+aAmt(R.base)+'</b>'+(R.init?' and a one-off first-year fee of <b>'+aAmt(R.init)+'</b>':'')+', excluding VAT.</p><p>Once you agree, we start our client acceptance procedures and you receive the engagement letter.</p>'
    :'<p>'+(A.model==='waarde'?'Vaste prijs':'Honorarium')+' per jaar <b>'+aAmt(R.base)+'</b>'+(R.init?' en eenmalig in het eerste jaar <b>'+aAmt(R.init)+'</b>':'')+', exclusief btw.</p><p>Met je akkoord starten we het cliëntonderzoek en ontvang je de opdrachtbevestiging.</p>';
  if(en&&ak){const f=sl.querySelector('.pv-form');f.innerHTML='<h3>Thank you, '+hx(ak.naam.split(' ')[0])+'!</h3><p>Your agreement was recorded on '+new Date(ak.d).toLocaleString('en-GB',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'})+'. We will be in touch shortly.</p>';}
  if(typeof optAkkoordTekst==='function')optAkkoordTekst();   // met opties: de gekozen samenstelling in plaats van alleen het honorarium
}
(function(){
  const pr=pvRender;pvRender=function(){pr.apply(this,arguments);try{if(!audDeckOn())return;audPvAkkoord();const pv=document.getElementById('pv');
    if(audPvEn()){audPvVertaal(document.getElementById('pvIn'));pv.lang='en';}else pv.lang='nl';}catch(e){console.error(e);}};
  const po=pvOpen;pvOpen=function(){const r=po.apply(this,arguments);try{const pv=document.getElementById('pv'),p=pv.querySelector('.pv-prev');
    if(p&&!p.dataset.nl)p.dataset.nl=p.innerHTML;if(p){p.innerHTML=p.dataset.nl;if(audPvEn())audPvVertaal(p);}}catch(e){}return r;};
  const pvq=pvVraag;pvVraag=function(){if(!audPvEn())return pvq.apply(this,arguments);const s=PV.slides[PV.i],t=prompt('Ask your question about "'+audPvT(s.t)+'"');
    if(t&&t.trim()){PORTAL.stats.vragen.unshift({t:t.trim(),pagina:s.t,d:new Date()});pLog('Vraag gesteld over '+s.t,(PORTAL.contact||'Klant')+' (klant)');toast(AUD_PV_TOAST['Je vraag is verstuurd naar je platform-team']);}};
  /* meldingen aan de klant in het Engels zolang de Engelse klantomgeving open is */
  const to=toast;toast=function(m){const pv=document.getElementById('pv');return to.call(this,pv&&pv.classList.contains('open')&&audPvEn()&&AUD_PV_TOAST[m]?AUD_PV_TOAST[m]:m);};
})();
