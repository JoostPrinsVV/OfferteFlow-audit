/* Pincodeslot voor de Opmaat-mockup.
   LET OP: dit is een drempel, geen beveiliging. De controle draait in de browser;
   wie de broncode of de bestanden rechtstreeks opvraagt, komt er omheen.
   Zet daarom geen klantdata of vertrouwelijke gegevens in deze mockup.
   De pincode staat hier als SHA-256-hash; wijzig de hash om de code te veranderen. */
(function(){
  var HASH='03ac674216f3e15c761ee1a5e255f067953623c8b388b4459e13f978d7c846f4',KEY='offertestraat.ontgrendeld';
  if(window.claude&&window.claude.use)return; /* als Claude-artifact: toegang loopt via het Claude-account */
  try{if(sessionStorage.getItem(KEY)==='1')return;}catch(e){}
  var base=new URL('../',document.currentScript.src).href;
  var st=document.createElement('style');st.id='vvLockStyle';
  st.textContent='body>*:not(#vvLock){display:none!important}'+
   '#vvLock{position:fixed;inset:0;z-index:99999;background:radial-gradient(ellipse 55% 65% at 26% 108%,#FF0044 0%,rgba(239,23,77,.6) 28%,rgba(239,23,77,0) 68%),radial-gradient(ellipse 55% 70% at 88% -12%,#00898C 0%,rgba(0,137,140,.55) 35%,rgba(0,137,140,0) 72%),linear-gradient(160deg,#03204F 0%,#0B1B4F 45%,#1E0B3E 75%,#290A32 100%);color:#fff;display:flex;align-items:center;justify-content:center;font-family:"IBM Plex Sans",Arial,sans-serif;overflow:hidden}'+
   '#vvLock .ln{position:absolute;border:1.4px solid #00B49C;border-radius:999px;pointer-events:none}'+
   '#vvLock .l1{width:520px;height:300px;left:-230px;top:-40px;transform:rotate(45deg)}'+
   '#vvLock .l2{width:560px;height:330px;right:-250px;top:-150px;transform:rotate(-35deg);border-color:#AE3255}'+
   '#vvLock .bx{position:relative;width:min(460px,88vw);text-align:left}'+
   '#vvLock .hd{display:flex;align-items:center;gap:12px;margin-bottom:40px}'+
   '#vvLock .hd img{width:38px;height:38px;object-fit:contain}'+
   '#vvLock .hd b{font-size:18px;letter-spacing:.2px}'+
   '#vvLock .lb{display:inline-block;background:#EF174D;color:#fff;font-size:13px;font-weight:600;padding:4px 16px;border-radius:999px;margin-bottom:16px}'+
   '#vvLock h1{font-family:"VV Serif","Blacker Pro Display",Georgia,serif;font-weight:800;font-size:clamp(30px,4.6vw,44px);line-height:1.1;margin:0 0 14px;color:#fff}'+
   '#vvLock p{font-size:16px;line-height:1.6;margin:0 0 28px;color:#fff}'+
   '#vvLock .pin{display:flex;gap:12px}'+
   '#vvLock .pin input{width:60px;height:68px;border-radius:14px;border:1.5px solid rgba(255,255,255,.7);background:rgba(255,255,255,.08);color:#fff;font:700 26px "IBM Plex Sans",Arial,sans-serif;text-align:center;outline:none}'+
   '#vvLock .pin input:focus{border-color:#00B49C;background:rgba(255,255,255,.16);outline:3px solid rgba(0,180,156,.35)}'+
   '#vvLock .pin.fout input{border-color:#EF174D;animation:vvShake .3s}'+
   '#vvLock .msg{min-height:22px;margin-top:14px;font-size:14px;font-weight:600;color:#fff}'+
   '@keyframes vvShake{25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}'+
   '@keyframes vvIn{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}'+
   '@keyframes vvL1{to{transform:rotate(49deg) translate(16px,10px)}}@keyframes vvL2{to{transform:rotate(-31deg) translate(-14px,12px)}}'+
   '#vvLock .bx{animation:vvIn .5s cubic-bezier(.2,.7,.3,1) both}#vvLock .l1{animation:vvL1 14s ease-in-out infinite alternate}#vvLock .l2{animation:vvL2 17s ease-in-out infinite alternate}'+
   '@media (prefers-reduced-motion:reduce){#vvLock .bx,#vvLock .l1,#vvLock .l2{animation:none}}'+
   '@media (max-width:700px){#vvLock .l1{width:340px;height:200px;left:-170px}#vvLock .l2{width:360px;height:210px;right:-190px;top:-110px}}';
  document.head.appendChild(st);
  function sha(t){return crypto.subtle.digest('SHA-256',new TextEncoder().encode(t)).then(function(b){return Array.prototype.map.call(new Uint8Array(b),function(x){return x.toString(16).padStart(2,'0');}).join('');});}
  function build(){
    var el=document.createElement('div');el.id='vvLock';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-labelledby','vvLockT');
    el.innerHTML='<div class="ln l1"></div><div class="ln l2"></div>'+
      '<div class="bx"><div class="hd"><img src="'+base+'assets/opmaat-wit.svg" alt="Opmaat"><b>Opmaat</b></div>'+
      '<span class="lb">Visser &amp; Visser</span><h1 id="vvLockT">Klaar om verder te bouwen aan je offerte?</h1><p>Voer je pincode in om Opmaat te openen.</p>'+
      '<div class="pin" id="vvPin">'+[1,2,3,4].map(function(i){return '<input type="password" inputmode="numeric" pattern="[0-9]*" maxlength="1" autocomplete="off" aria-label="Cijfer '+i+' van 4">';}).join('')+'</div>'+
      '<div class="msg" id="vvMsg" aria-live="polite"></div></div>';
    document.body.appendChild(el);
    var ins=[].slice.call(el.querySelectorAll('input')),pin=el.querySelector('#vvPin'),msg=el.querySelector('#vvMsg');
    function check(){var code=ins.map(function(i){return i.value;}).join('');if(code.length<4)return;
      sha(code).then(function(h){
        if(h===HASH){try{sessionStorage.setItem(KEY,'1');}catch(e){}el.remove();st.remove();}
        else{pin.classList.add('fout');msg.textContent='Deze pincode klopt niet. Probeer het opnieuw.';ins.forEach(function(i){i.value='';});ins[0].focus();setTimeout(function(){pin.classList.remove('fout');},350);}
      }).catch(function(){msg.textContent='Open Opmaat via https of localhost om de pincode te controleren.';});}
    ins.forEach(function(inp,i){
      inp.addEventListener('input',function(){inp.value=inp.value.replace(/\D/g,'').slice(-1);if(inp.value){msg.textContent='';if(ins[i+1])ins[i+1].focus();else check();}});
      inp.addEventListener('keydown',function(e){if(e.key==='Backspace'&&!inp.value&&ins[i-1]){ins[i-1].value='';ins[i-1].focus();}});
      inp.addEventListener('paste',function(e){var t=(e.clipboardData.getData('text')||'').replace(/\D/g,'').slice(0,4);if(t.length){e.preventDefault();ins.forEach(function(x,j){x.value=t[j]||'';});(ins[t.length]||ins[3]).focus();check();}});
    });
    ins[0].focus();
  }
  if(document.body)build();else document.addEventListener('DOMContentLoaded',build);
})();
