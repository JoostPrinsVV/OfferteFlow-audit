/* Pincodeslot voor de OfferteStraat-mockup.
   LET OP: dit is een drempel, geen beveiliging. De controle draait in de browser;
   wie de broncode of de bestanden rechtstreeks opvraagt, komt er omheen.
   Zet daarom geen klantdata of vertrouwelijke gegevens in deze mockup.
   De pincode staat hier als SHA-256-hash; wijzig de hash om de code te veranderen. */
(function(){
  var HASH='03ac674216f3e15c761ee1a5e255f067953623c8b388b4459e13f978d7c846f4',KEY='offertestraat.ontgrendeld';
  try{if(sessionStorage.getItem(KEY)==='1')return;}catch(e){}
  var base=new URL('../',document.currentScript.src).href;
  var st=document.createElement('style');st.id='vvLockStyle';
  st.textContent='body>*:not(#vvLock){display:none!important}'+
   '#vvLock{position:fixed;inset:0;z-index:99999;background:#F1F6F9;color:#101D4F;display:flex;align-items:center;justify-content:center;font-family:"IBM Plex Sans",Arial,sans-serif;overflow:hidden}'+
   '#vvLock .pl{position:absolute;height:120px;border-radius:120px}'+
   '#vvLock .p1{width:520px;background:#EF174D;transform:rotate(-38deg);right:-60px;bottom:40px}'+
   '#vvLock .p2{width:460px;background:#00B49C;transform:rotate(14deg);right:60px;bottom:150px;mix-blend-mode:multiply}'+
   '#vvLock .p3{width:500px;background:#28899F;transform:rotate(-38deg);right:-180px;bottom:240px;mix-blend-mode:multiply}'+
   '#vvLock .bx{position:relative;width:min(420px,88vw);text-align:left}'+
   '#vvLock .hd{display:flex;align-items:center;gap:12px;margin-bottom:44px}'+
   '#vvLock .hd img{width:38px;height:38px;object-fit:contain}'+
   '#vvLock .hd b{font-size:18px;letter-spacing:.2px}'+
   '#vvLock h1{font-size:30px;line-height:1.25;margin:0 0 10px;font-weight:700}'+
   '#vvLock p{font-size:15px;line-height:1.6;margin:0 0 26px;color:#101D4F}'+
   '#vvLock .pin{display:flex;gap:12px}'+
   '#vvLock .pin input{width:58px;height:66px;border-radius:12px;border:2px solid #101D4F;background:#fff;color:#101D4F;font:700 26px "IBM Plex Sans",Arial,sans-serif;text-align:center;outline:none}'+
   '#vvLock .pin input:focus{border-color:#008F8E;outline:3px solid rgba(0,180,156,.3)}'+
   '#vvLock .pin.fout input{border-color:#EF174D;animation:vvShake .3s}'+
   '#vvLock .msg{min-height:22px;margin-top:14px;font-size:13.5px;font-weight:700;color:#101D4F}'+
   '@keyframes vvShake{25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}'+
   '@media (max-width:700px){#vvLock .pl{height:80px}#vvLock .p1{width:340px;bottom:10px}#vvLock .p2{width:300px;bottom:80px;right:30px}#vvLock .p3{width:320px;bottom:140px;right:-140px}}';
  document.head.appendChild(st);
  function sha(t){return crypto.subtle.digest('SHA-256',new TextEncoder().encode(t)).then(function(b){return Array.prototype.map.call(new Uint8Array(b),function(x){return x.toString(16).padStart(2,'0');}).join('');});}
  function build(){
    var el=document.createElement('div');el.id='vvLock';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-labelledby','vvLockT');
    el.innerHTML='<div class="pl p1"></div><div class="pl p2"></div><div class="pl p3"></div>'+
      '<div class="bx"><div class="hd"><img src="'+base+'assets/logo-vv.png" alt="Visser &amp; Visser"><b>OfferteStraat</b></div>'+
      '<h1 id="vvLockT">Klaar om verder te bouwen aan je offerte?</h1><p>Voer je pincode in om de OfferteStraat te openen.</p>'+
      '<div class="pin" id="vvPin">'+[1,2,3,4].map(function(i){return '<input type="password" inputmode="numeric" pattern="[0-9]*" maxlength="1" autocomplete="off" aria-label="Cijfer '+i+' van 4">';}).join('')+'</div>'+
      '<div class="msg" id="vvMsg" aria-live="polite"></div></div>';
    document.body.appendChild(el);
    var ins=[].slice.call(el.querySelectorAll('input')),pin=el.querySelector('#vvPin'),msg=el.querySelector('#vvMsg');
    function check(){var code=ins.map(function(i){return i.value;}).join('');if(code.length<4)return;
      sha(code).then(function(h){
        if(h===HASH){try{sessionStorage.setItem(KEY,'1');}catch(e){}el.remove();st.remove();}
        else{pin.classList.add('fout');msg.textContent='Deze pincode klopt niet. Probeer het opnieuw.';ins.forEach(function(i){i.value='';});ins[0].focus();setTimeout(function(){pin.classList.remove('fout');},350);}
      }).catch(function(){msg.textContent='Open de OfferteStraat via https of localhost om de pincode te controleren.';});}
    ins.forEach(function(inp,i){
      inp.addEventListener('input',function(){inp.value=inp.value.replace(/\D/g,'').slice(-1);if(inp.value){msg.textContent='';if(ins[i+1])ins[i+1].focus();else check();}});
      inp.addEventListener('keydown',function(e){if(e.key==='Backspace'&&!inp.value&&ins[i-1]){ins[i-1].value='';ins[i-1].focus();}});
      inp.addEventListener('paste',function(e){var t=(e.clipboardData.getData('text')||'').replace(/\D/g,'').slice(0,4);if(t.length){e.preventDefault();ins.forEach(function(x,j){x.value=t[j]||'';});(ins[t.length]||ins[3]).focus();check();}});
    });
    ins[0].focus();
  }
  if(document.body)build();else document.addEventListener('DOMContentLoaded',build);
})();
