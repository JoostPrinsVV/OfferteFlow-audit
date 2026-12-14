/* Klikbare tegels voor een OfferteStraat-omgeving zonder eigen uitbreidingen (nu: Accountancy).
   Wordt na app.js geladen. De Audit-omgeving regelt dit zelf in audit/js/app-extra.js. */
(function(){
  var st=document.createElement('style');
  st.textContent='.xtile,.act.xclick{cursor:pointer}.card.stat.xtile{transition:border-color .15s,transform .15s}.card.stat.xtile:hover{border-color:var(--navy);transform:translateY(-2px)}'+
    '.act.xclick{border-radius:8px}.act.xclick:hover{background:#F4F7FA}.xtile:focus-visible,.act.xclick:focus-visible{outline:2px solid var(--navy);outline-offset:2px}';
  document.head.appendChild(st);
  function $$(s){return [].slice.call(document.querySelectorAll(s));}
  function tile(el,fn,title,cls){if(!el)return;el.classList.add(cls||'xtile');el.setAttribute('role','button');el.setAttribute('tabindex','0');if(title)el.title=title;
    el.onclick=fn;el.onkeydown=function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();fn();}};}
  function tiles(sel,list,cls){$$(sel).forEach(function(el,i){if(list[i])tile(el,list[i][0],list[i][1],cls);});}
  function naar(p){return function(){go(p);};}
  function filter(p,f){return function(){go(p);var b=document.querySelector('#page-'+p+' .fpill[data-f="'+f+'"]');if(b)b.click();var t=document.querySelector('#page-'+p+' .tablecard');if(t)t.scrollIntoView({behavior:'smooth',block:'start'});};}
  function scroll(sel){return function(){var e=document.querySelector(sel);if(e)e.scrollIntoView({behavior:'smooth',block:'start'});};}

  function wire(){
    tiles('#page-dashboard .grid-4 .stat',[[naar('prospects'),'Naar leads'],[naar('offertes'),'Naar offertes'],[naar('opdrachten'),'Naar opdrachtbevestigingen'],[naar('onboarding'),'Naar onboarding']]);
    tiles('#page-dashboard .act-list .act',[[naar('prospects'),'Naar leads'],[naar('offertes'),'Naar offertes'],[naar('klanten'),'Naar klant aanmaken'],[naar('onboarding'),'Naar onboarding']],'xclick');
    tiles('#page-offertes .grid-4 .stat',[[filter('offertes','alle'),'Alle offertes'],[filter('offertes','alle'),'Alle offertes'],[filter('offertes','Geaccepteerd'),'Geaccepteerde offertes'],[filter('offertes','Afgewezen'),'Afgewezen offertes']]);
    tiles('#page-opdrachten .grid-4 .stat',[[filter('opdrachten','alle'),'Alle opdrachtbevestigingen'],[filter('opdrachten','Bevestigd'),'Bevestigd'],[filter('opdrachten','Verzonden'),'Verzonden'],[filter('opdrachten','Geannuleerd'),'Geannuleerd']]);
    var taken=scroll('#task1');tiles('#page-onboarding .grid-4 .stat',[[taken,'Naar de checklist'],[taken,'Naar de checklist'],[taken,'Naar de checklist'],[taken,'Naar de checklist']]);
  }
  function wireKlantinfo(){var k=scroll('#page-klantinfo .card:not(.stat)');tiles('#page-klantinfo .stat',[[k,'Naar de vastleggingen'],[k,'Naar de vastleggingen'],[naar('offertes'),'Naar offertes'],[k,'Naar de vastleggingen']]);}
  function wireBestuur(){tiles('#page-bestuur .stat',[[naar('prospects'),'Naar leads'],[naar('offertes'),'Naar offertes'],[scroll('#page-bestuur table'),'Conversie per vestiging'],[naar('offertes'),'Naar offertes']]);}
  /* pagina's die hun tegels zelf opnieuw tekenen: na elke keer tekenen opnieuw koppelen */
  [['renderKG',wireKlantinfo],['renderBestuur',wireBestuur]].forEach(function(x){var o=window[x[0]];if(typeof o!=='function')return;window[x[0]]=function(){var r=o.apply(this,arguments);try{x[1]();}catch(e){}return r;};});
  wire();wireKlantinfo();wireBestuur();
})();
