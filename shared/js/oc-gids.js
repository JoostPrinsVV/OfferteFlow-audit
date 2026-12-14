/* ===== Opmaat — de concept-offerte pagina voor pagina, voor elke discipline =====
   De concept-offerte toonde alle pagina's onder elkaar. Deze laag zet links een overzicht
   van de pagina's met hun status en toont rechts één pagina tegelijk, met de velden ernaast.
   De opbouw van de pagina's zelf (renderOC, ocSlides) blijft ongewijzigd.
   Wordt als laatste van de gedeelde modules geladen. Stijl in shared/css/calc-gids.css. */

const OG={id:null,alleen:false,alles:xLS.get('ocWeergave','een')==='alles'};
function ogDeel(n){return ['Voorpagina en inhoud','Deel 1','Deel 2','Deel 3','Afsluiting'][n]||'';}
function ogMist(){const m={};try{ocMissing().forEach(x=>{m[x.s.id]=(m[x.s.id]||0)+1;});}catch(e){}return m;}
function ogStatus(s,mist){const inc=OFF.inc[s.id]!==false;return !inc?'uit':mist[s.id]?'mist':OFF.rev[s.id]?'klaar':'open';}
function ogLijst(){return OC_SLIDES.filter(s=>document.getElementById('row-'+s.id));}
function ogZicht(mist){const l=ogLijst();return OG.alleen?l.filter(s=>['mist','open'].includes(ogStatus(s,mist))||s.id===OG.id):l;}
function ogGa(id,stil){if(!document.getElementById('row-'+id))return;OG.id=id;ogTeken();
  if(!stil){const d=document.getElementById('ocDeck');window.scrollTo({top:Math.max(0,d.getBoundingClientRect().top+window.scrollY-150),behavior:typeof uiAnim==='function'&&uiAnim()?'smooth':'auto'});}}
function ogStap(n){const l=ogZicht(ogMist()),i=l.findIndex(s=>s.id===OG.id),j=i+n;if(j>=0&&j<l.length)ogGa(l[j].id);}
function ogKlaarEnVerder(){const s=OC_SLIDES.find(x=>x.id===OG.id);if(!s)return;const mist=ogMist();
  if(mist[s.id]){toast('Vul eerst de verplichte tekst'+(mist[s.id]>1?'en':'')+' op deze pagina in');const f=document.querySelector('#side-'+s.id+' .req-miss textarea, #side-'+s.id+' .req-miss input');if(f)f.focus();return;}
  if(OFF.inc[s.id]!==false&&!OFF.rev[s.id]){const c=document.querySelector('#side-'+s.id+' .rv input');if(c){c.checked=true;}ocRev(s.id,true);}
  const l=ogLijst(),m2=ogMist(),i=l.findIndex(x=>x.id===s.id),rest=l.slice(i+1).concat(l.slice(0,i)).find(x=>['mist','open'].includes(ogStatus(x,m2)));
  if(rest)ogGa(rest.id);else{ogTeken();toast('Alle pagina\'s zijn nagelopen');}}
function ogWeergave(alles){OG.alles=alles;xLS.set('ocWeergave',alles?'alles':'een');ogTeken();}
function ogTeken(){
  const deck=document.getElementById('ocDeck');if(!deck||!OC_SLIDES.length)return;
  const l=ogLijst();if(!l.length)return;const mist=ogMist();
  if(!OG.id||!l.some(s=>s.id===OG.id))OG.id=(l.find(s=>['mist','open'].includes(ogStatus(s,mist)))||l[0]).id;
  let balk=document.getElementById('ogBalk');
  if(!balk){deck.insertAdjacentHTML('beforebegin','<div id="ogBalk" class="og-balk"></div>');balk=document.getElementById('ogBalk');}
  const open=l.filter(s=>['mist','open'].includes(ogStatus(s,mist))).length,nMist=Object.keys(mist).length;
  balk.innerHTML='<span class="rv-l">Pagina\'s</span><span class="og-b-t">'+(open?'<b>'+open+'</b> van '+l.length+' nog na te lopen'+(nMist?' · <b class="og-rood">'+nMist+'</b> met een verplichte tekst':''):'Alle '+l.length+' pagina\'s zijn nagelopen')+'</span>'+
    '<label class="og-chk"><input type="checkbox"'+(OG.alleen?' checked':'')+(OG.alles?' disabled':'')+' onchange="OG.alleen=this.checked;ogTeken()"> Alleen wat aandacht vraagt</label>'+
    '<span class="aud-lv og-wg"><label class="'+(OG.alles?'':'on')+'"><input type="radio" name="ogW"'+(OG.alles?'':' checked')+' onchange="ogWeergave(false)">Per pagina</label><label class="'+(OG.alles?'on':'')+'"><input type="radio" name="ogW"'+(OG.alles?' checked':'')+' onchange="ogWeergave(true)">Alles onder elkaar</label></span>';
  deck.classList.toggle('og-een',!OG.alles);
  let rail=document.getElementById('ogRail'),voet=document.getElementById('ogVoet');
  if(OG.alles){if(rail)rail.remove();if(voet)voet.remove();X$$('.og-nu',deck).forEach(e=>e.classList.remove('og-nu'));return;}
  if(!rail){deck.insertAdjacentHTML('afterbegin','<nav id="ogRail" class="og-rail" aria-label="Pagina\'s van de offerte"></nav>');rail=document.getElementById('ogRail');}
  if(!voet){deck.insertAdjacentHTML('beforeend','<div id="ogVoet" class="og-voet"></div>');voet=document.getElementById('ogVoet');}
  const zicht=ogZicht(mist),lab={mist:'tekst nodig',open:'nalopen',klaar:'nagelopen',uit:'niet opgenomen'};let h='',deel=-1;
  zicht.forEach(s=>{if(s.deel!==deel){deel=s.deel;h+='<div class="og-d">'+ogDeel(deel)+'</div>';}const st=ogStatus(s,mist);
    h+='<button class="og-i '+st+(s.id===OG.id?' nu':'')+'" onclick="ogGa(\''+s.id+'\')" aria-current="'+(s.id===OG.id?'page':'false')+'" title="'+hx(s.t)+': '+lab[st]+'"><span class="og-st" aria-hidden="true"></span><span class="og-t">'+(s.n?'<small>'+hx(s.n)+'</small> ':'')+hx(s.t)+'</span>'+(st==='mist'?'<span class="og-m">'+mist[s.id]+'</span>':'')+'</button>';});
  rail.innerHTML='<select class="og-sel" aria-label="Kies een pagina" onchange="ogGa(this.value)">'+zicht.map((s,i)=>'<option value="'+s.id+'"'+(s.id===OG.id?' selected':'')+'>'+(i+1)+'. '+hx(s.t)+' — '+lab[ogStatus(s,mist)]+'</option>').join('')+'</select><div class="og-l">'+h+'</div>';
  X$$('.oc-row',deck).forEach(r=>r.classList.toggle('og-nu',r.id==='row-'+OG.id));
  const cur=OC_SLIDES.find(s=>s.id===OG.id),gs=X$('.gs-card',deck);if(gs)gs.classList.toggle('og-nu',!!cur&&cur.deel===1);
  const i=zicht.findIndex(s=>s.id===OG.id),st=cur?ogStatus(cur,mist):'open';
  voet.innerHTML='<button class="btn btn-ghost"'+(i>0?'':' disabled')+' onclick="ogStap(-1)">&larr; Vorige</button><span class="og-v-m">Pagina '+(i+1)+' van '+zicht.length+(cur?' · '+hx(cur.t):'')+'</span>'+
    '<button class="btn btn-ghost"'+(i<zicht.length-1?'':' disabled')+' onclick="ogStap(1)">Volgende &rarr;</button>'+
    (st==='klaar'||st==='uit'?'':'<button class="btn btn-mint" onclick="ogKlaarEnVerder()">Nagelopen, naar de volgende &rarr;</button>');
  const act=X$('.og-i.nu',rail);if(act&&act.scrollIntoView)act.scrollIntoView({block:'nearest'});
}
(function(){
  ['renderOC','ocStatus'].forEach(n=>{const o=window[n];if(typeof o==='function')window[n]=function(){const r=o.apply(this,arguments);try{ogTeken();}catch(e){console.error(e);}return r;};});
  const gm=window.ocGoMissing;if(typeof gm==='function')window.ocGoMissing=function(){const m=ocMissing()[0];if(m&&!OG.alles){ogGa(m.s.id);setTimeout(()=>{const f=document.querySelector('#side-'+m.s.id+' .req-miss textarea, #side-'+m.s.id+' .req-miss input');if(f)f.focus();},80);return;}return gm.apply(this,arguments);};
  /* een video- of ander anker: eerst de juiste pagina tonen */
  const o=window.go;window.go=function(p){const r=o.apply(this,arguments);try{if(p==='offerte-concept')ogTeken();}catch(e){}return r;};
  document.addEventListener('keydown',e=>{if(xActive()!=='offerte-concept'||OG.alles||/INPUT|TEXTAREA|SELECT/.test((document.activeElement||{}).tagName||'')||document.body.classList.contains('xd-open')||(document.getElementById('pv')||{classList:{contains:()=>false}}).classList.contains('open'))return;
    if(e.key==='ArrowRight'){ogStap(1);}else if(e.key==='ArrowLeft'){ogStap(-1);}});
  const sub=document.getElementById('ocSub');
  const ro2=window.renderOC;window.renderOC=function(){const r=ro2.apply(this,arguments);try{const s=document.getElementById('ocSub');if(s)s.textContent='Concept voor '+klantNaam()+' op basis van calculatie '+CALC.nr+'. Loop de pagina\'s één voor één na: vul de persoonlijke teksten aan en markeer een pagina als nagelopen.';}catch(e){}return r;};
})();
