/* Menu inicial: personagem, opções e telas que não aparecem durante o jogo */
const LOOKS={ha:['#3a2a1a','#1c1a22','#6b4022','#b5742f','#e2b65a','#a33a24','#8b8fa3'],sk:['#f1c9a0','#fbdcc0','#d9a577','#b27b52','#8a5a3a','#5f3d28'],sh:['#378add','#d23f35','#2f9e63','#f0a534','#8a5fc8','#e06a9c','#2c3e66','#e8e2d4']};
(function(){const K='machane-visual';
 try{const s=JSON.parse(localStorage.getItem(K)||'{}');['ha','sk','sh'].forEach(k=>{if(LOOKS[k].includes(s[k]))menuLook[k]=s[k]});if(s.g==='m'||s.g==='f')menuState.gender=s.g;if(typeof s.n==='string')$('nm').value=s.n.slice(0,10);if([0,1,2].includes(s.b))menuState.bots=s.b}catch(e){}
 const save=()=>{try{localStorage.setItem(K,JSON.stringify({...menuLook,g:menuState.gender,n:$('nm').value,b:menuState.bots}))}catch(e){}};
 const paint=()=>{document.querySelectorAll('[data-l]').forEach(b=>b.firstElementChild.style.background=menuLook[b.dataset.l]);document.querySelectorAll('[data-g]').forEach(b=>b.classList.toggle('on',b.dataset.g===menuState.gender))};
 document.querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>{const k=b.dataset.l,l=LOOKS[k];menuLook[k]=l[(l.indexOf(menuLook[k])+1)%l.length];audioInit();sfx('tick');paint();save()});
 document.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{menuState.gender=b.dataset.g;audioInit();sfx('tick');paint();save()});
 const bt=()=>document.querySelectorAll('[data-b]').forEach(b=>b.classList.toggle('on',+b.dataset.b===menuState.bots));document.querySelectorAll('[data-b]').forEach(b=>b.onclick=()=>{menuState.bots=+b.dataset.b;audioInit();sfx('tick');bt();save()});bt();
 $('nm').addEventListener('input',save);$('nm').addEventListener('blur',save);paint();
 const show=o=>{$('home').hidden=o;$('opts').hidden=!o;audioInit();sfx('tap')};
 $('openOpts').onclick=()=>show(true);$('closeOpts').onclick=()=>{show(false);if(PAD.used)padSetFocus($('openOpts'))};
 [['vmus','mus'],['vsfx','sfx']].forEach(([id,k])=>{const e=$(id),v=$(id+'v'),u=()=>v.textContent=VOL[k]?String(VOL[k]):'mudo';e.value=VOL[k];u();e.oninput=()=>{VOL[k]=+e.value;u();audioInit();volSave();if(k==='sfx')sfx('coin')}});
 const mk=$('menuShake'),tr=()=>mk.textContent='Tremida: '+(VOL.treme?'ligada':'desligada');tr();mk.onclick=()=>{VOL.treme=!VOL.treme;audioInit();volSave();sfx('tap');tr()};
 /* prévia do personagem */
 const pc=$('prev').getContext('2d');let last=0;
 (function loop(t){requestAnimationFrame(loop);if($('menu').hidden||$('home').hidden||MG.active||t-last<60)return;last=t;const s=t/1000,seq=['d','d','l','d','r','d'],d=seq[(s/1.6|0)%6],up=(s/1.6|0)%6===3,w=d!=='d';
  pc.clearRect(0,0,112,112);pc.imageSmoothingEnabled=false;pc.fillStyle='rgba(20,12,24,.4)';pc.beginPath();pc.ellipse(56,99,34,8,0,0,7);pc.fill();pc.fillStyle='#7d5230';pc.beginPath();pc.ellipse(56,97,32,8,0,0,7);pc.fill();pc.fillStyle='#6cb754';pc.beginPath();pc.ellipse(56,94,32,8,0,0,7);pc.fill();pc.fillStyle='#93cf66';pc.fillRect(34,92,3,2);pc.fillRect(74,95,3,2);pc.fillRect(48,97,3,2);
  drawLook(pc,56,95-(up?Math.abs(Math.sin(s*7))*8|0:0),2,{...menuLook,g:menuState.gender,n:'eu'},d,w?Math.floor(s*7)%4:0,up?'up':'')})(0);
 /* gente andando no cenário do menu */
 G.kids=BOTS.map((b,i)=>{const p=freeNear((14+hs(i,1,7)*9)*T,(24+hs(i,2,7)*7)*T);return{...b,x:p[0],y:p[1],hx:p[0],hy:p[1],vx:0,vy:0,t:0,st:0,dir:'d'}});
 const rp=freeNear(15*T,30*T);Object.assign(G.rooster,{x:rp[0],y:rp[1],hx:rp[0],hy:rp[1]});G.menuT=.57;G.t=G.dayLen*G.menuT})();
