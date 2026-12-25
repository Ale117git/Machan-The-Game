const G={mode:'menu',t:0,speed:1,dayLen:1200,paused:true,panelOpen:false,scene:'out',room:null,name:'',gender:'f',px:25.5*T,py:8.5*T,face:'d',step:0,sleeping:false,sleepRoom:null,slept:false,scores:{},team:{han:0,mad:0},peula:null,plan:[],slot:0,today:[],history:[],joined:0,lista:null,attack:null,attackDay:2,kids:[],dorm:{f:[],m:[]},chara:false,showing:false,showT:0,lines:[],trans:null,doorAnim:null,rooster:{x:0,y:0,dir:'r',st:0,crow:0,t:0,vx:0,vy:0,hx:0,hy:0},chicks:[],others:[],net:null,cast:false,camX:0,camY:0,goalT:0};
const DOORS={meninas:{x:5*T+8,y:28*T+6},meninos:{x:8*T+8,y:28*T+6},madr:{x:7*T+8,y:34*T+6},refeit:{x:18.5*T,y:22*T+7}};
const menuState={gender:'f',speed:2,humans:1,bots:1,device:'auto'};
let DEVICE='mobile'; // 'pc' | 'mobile' resolved at start
function freeNear(x,y){for(let r=0;r<60;r+=4)for(let a=0;a<6.3;a+=.7){const px=x+Math.cos(a)*r,py=y+Math.sin(a)*r;if(canMove(px,py))return[px,py]}return[x,y]}
function newGame(){if(!$('nm').value.trim()){needName(newGame);return}audioInit();const name=G.net==='h'?cleanName(playerName()):playerName();if(G.net!=='h')G.others=[];
G.name=name;G.gender=menuState.gender;G.speed=menuState.speed;G.t=0;G.slot=0;G.today=[];G.history=[];G.joined=0;G.peula=null;G.lista=null;G.attack=null;G.attackDay=pick([2,3,4]);G.team={han:0,mad:0};G.chara=false;G.showing=false;G.sleeping=false;G.slept=false;G.trans=null;G.doorAnim=null;G.scene='out';G.room=null;G.pelo=null;G.dirt={};G.water=0;
/* quatro por quarto: cada pessoa de verdade ocupa a vaga de um bot */
const hs_=[{n:name,g:G.gender},...G.others];let ks=BOTS.filter(b=>!hs_.some(h=>low(h.n)===low(b.n)));['f','m'].forEach(g=>{let x=ks.filter(b=>b.g===g).length+hs_.filter(h=>h.g===g).length-4;while(x-->0){const l=ks.filter(b=>b.g===g).pop();ks=ks.filter(b=>b!==l)}});
G.kids=ks.map(b=>{const p=freeNear((15+Math.random()*7)*T,(24+Math.random()*5)*T);return{...b,x:p[0],y:p[1],hx:p[0],hy:p[1],vx:0,vy:0,t:0,st:0,dir:'d'}});
G.dorm={f:[],m:[]};hs_.forEach(h=>G.dorm[h.g].push(h.n));G.kids.forEach(k=>G.dorm[k.g].push(k.n));
G.scores={};[...hs_,...G.kids].forEach(k=>G.scores[k.n]=0);
const rp=freeNear(15*T,54.5*T);Object.assign(G.rooster,{x:rp[0],y:rp[1],hx:rp[0],hy:rp[1],crow:0});
G.chicks=[0,1,2,3].map(i=>{const p=freeNear((12+i*2.4)*T,(54+Math.random()*1.6)*T);return{x:p[0],y:p[1],hx:p[0],hy:p[1],vx:0,vy:0,t:0,st:0,dir:i%2?'l':'r'}});
G.px=25.5*T;G.py=8.5*T;G.face='d';enterWorld();
newLista();G.cast=G.net==='h';runSched(-1,0);G.cast=false;updateGoal();toast('Você chegou ao machané! A lista de empastamento está no refeitório. Vá lá assinar.',6000)}
function enterWorld(){G.mode='play';G.paused=false;
const menuEl=$('menu'); if(menuEl){menuEl.hidden=true; menuEl.style.display='none'}
$('hud').hidden=false;$('topbtns').hidden=false;
if($('panel')){$('panel').hidden=true}
applyDeviceMode()}
function resolveDevice(){
  if(menuState.device==='pc')return 'pc';
  if(menuState.device==='mobile')return 'mobile';
  // notebook/desktop = PC mesmo com tela touch; mobile só se janela bem estreita
  const shortSide=Math.min(innerWidth,innerHeight);
  const longSide=Math.max(innerWidth,innerHeight);
  if(shortSide>=700||longSide>=1100)return 'pc';
  const touch=('ontouchstart' in window)||navigator.maxTouchPoints>0;
  return (touch&&shortSide<700)?'mobile':'pc';
}
function applyDeviceMode(){
  DEVICE=resolveDevice();
  document.body.classList.toggle('device-pc',DEVICE==='pc');
  document.body.classList.toggle('device-mobile',DEVICE==='mobile');
  const ctrl=$('controls');
  if(ctrl){ctrl.hidden=DEVICE!=='mobile'||G.mode!=='play'}
  // limpa estado de input cruzado
  joy.x=0;joy.y=0;joy.on=false;
  Object.keys(keys).forEach(k=>keys[k]=0);
}
function toMenu(){G.net=null;G.others=[];G.mode='menu';G.paused=true;G.scene='out';G.t=G.dayLen*G.menuT;G.attack=null;G.pelo=null;G.chara=false;G.lista=null;G.showing=false;G.trans=null;G.doorAnim=null;panel.hidden=true;G.panelOpen=false;const me=$('menu'); if(me){me.hidden=false; me.style.display=''}
$('hud').hidden=true;$('topbtns').hidden=true;$('controls').hidden=true;$('caption').hidden=true;$('toast').hidden=true;document.body.classList.remove('device-pc','device-mobile')}
const keys={},joy={x:0,y:0,on:false,id:null,ox:0,oy:0};
addEventListener('keydown',e=>{if(MG.active)return;const k=e.key.toLowerCase();if(['arrowup','arrowdown','arrowleft','arrowright',' '].includes(k)&&!G.panelOpen)e.preventDefault();keys[k]=1;
  if(G.panelOpen)return;
  if(k==='e'||k==='enter')act();
  if(k===' ')act();
});
/* botão esquerdo do mouse = ação */
$('stage').addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'||e.button!==0||e.target!==cv||MG.active)return;e.preventDefault();if(document.activeElement&&document.activeElement.blur)document.activeElement.blur();act(true)});
addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=0});
(function(){const zone=$('joyzone'),base=$('joybase'),knob=$('joyknob'),hint=$('joyhint');
function setK(x,y){const R=base.offsetWidth*.5,dx=x-joy.ox,dy=y-joy.oy,d=Math.hypot(dx,dy);let nx=dx,ny=dy;
if(d>R){const k=(d-R)/d;joy.ox+=dx*k;joy.oy+=dy*k;nx=dx-dx*k;ny=dy-dy*k;base.style.left=(joy.ox-base.offsetWidth/2)+'px';base.style.top=(joy.oy-base.offsetHeight/2)+'px'}
const m=Math.min(1,Math.hypot(nx,ny)/R),a=Math.atan2(ny,nx);knob.style.transform='translate('+Math.cos(a)*m*R+'px,'+Math.sin(a)*m*R+'px)';
const dz=.14,mm=m<dz?0:(m-dz)/(1-dz);joy.x=Math.cos(a)*mm;joy.y=Math.sin(a)*mm}
zone.addEventListener('pointerdown',e=>{if(G.panelOpen||joy.on)return;e.preventDefault();joy.on=true;joy.id=e.pointerId;zone.setPointerCapture(e.pointerId);const r=zone.getBoundingClientRect(),s=$('stage').getBoundingClientRect();base.hidden=false;hint.hidden=true;joy.ox=e.clientX-r.left;joy.oy=e.clientY-r.top;base.style.left=(joy.ox-base.offsetWidth/2)+'px';base.style.top=(joy.oy-base.offsetHeight/2)+'px';knob.style.transform='translate(0,0)';
zone._r=r;setK(e.clientX-r.left,e.clientY-r.top)});
zone.addEventListener('pointermove',e=>{if(!joy.on||e.pointerId!==joy.id)return;const r=zone._r;setK(e.clientX-r.left,e.clientY-r.top)});
const end=e=>{if(e.pointerId!==joy.id)return;joy.on=false;joy.x=0;joy.y=0;base.hidden=true;hint.hidden=false};
zone.addEventListener('pointerup',end);zone.addEventListener('pointercancel',end)})();
// botões mobile separados
(function(){
  const bj=$('btnJump'),ba=$('btnAct');
  if(ba)ba.addEventListener('pointerdown',e=>{e.preventDefault();act()});
})();
$('bScore').onclick=()=>{if(G.mode==='play'&&!G.panelOpen&&!G.trans)showScore()};
$('bSound').onclick=()=>{muted=!muted;$('bSound').textContent=muted?'Mudo':'Som';volApply()};
function act(click){if(G.mode!=='play'||G.panelOpen||G.trans)return;audioInit();if(G.scene==='show'){if(G.net!=='g')G.showT=9999;return}const a=currentAction();if(a)a.fn();else if(!click)toast('Chegue perto de um lugar para interagir.',2200)}
function enterRoom(k){startTrans('enter',k)}
function exitRoom(){startTrans('exit',G.room)}
function startTrans(kind,key){G.trans={kind,key,t:0,sw:false,sy:G.py};sfx('door');G.sleeping=false}
function updateTrans(dt){const r=G.trans;r.t+=dt;const u=r.t,d=DOORS[r.key];
if(r.kind==='enter'){if(u<.5){G.doorAnim={x:d.x,y:d.y,p:u/.5};G.py=r.sy-9*(u/.5);G.face='u'}
else if(u>=1&&!r.sw){r.sw=true;G.doorAnim=null;G.scene='in';G.room=r.key;G.px=roomDoorX(r.key);G.py=roomDoorY(r.key)-3;G.face='u'}
if(u>=1.5)G.trans=null}
else{if(u>=.5&&!r.sw){r.sw=true;G.scene='out';G.room=null;G.px=d.x;G.py=d.y-9;G.face='d'}
if(r.sw){const p=clamp((u-.5)/.5,0,1);G.doorAnim={x:d.x,y:d.y,p:1-Math.max(0,p-.5)*2};G.py=d.y-9+9*p}
if(u>=1.1){G.doorAnim=null;G.py=d.y;G.trans=null}}}
function irisR(){const r=G.trans;if(!r)return null;const u=r.t,M=270;
if(r.kind==='enter'){if(u<.5)return null;if(u<1)return lerp(M,0,(u-.5)/.5);return lerp(0,M,clamp((u-1)/.5,0,1))}
if(u<.5)return lerp(M,0,u/.5);return lerp(0,M,clamp((u-.5)/.6,0,1))}
function kidsAsleep(){const h=clockInfo().hour;return h>=23.5||h<6}
function kidsOutside(){return!kidsAsleep()}
function wander(k,dt,sp,rad,anim){k.t-=dt;if(k.t<=0){k.t=1+Math.random()*2;const a=Math.random();k.vx=a<.3?0:(Math.random()-.5)*2;k.vy=a<.3?0:(Math.random()-.5)*2;if(Math.hypot(k.x-k.hx,k.y-k.hy)>rad){k.vx=Math.sign(k.hx-k.x);k.vy=Math.sign(k.hy-k.y)}}
const nx=k.x+k.vx*sp*dt,ny=k.y+k.vy*sp*dt;let mv=false;if(canMove(nx,k.y)){k.x=nx;mv=true}else k.t=0;if(canMove(k.x,ny)){k.y=ny;mv=true}else k.t=0;
if(k.vx||k.vy)k.dir=anim?(k.vx<0?'l':'r'):(Math.abs(k.vx)>Math.abs(k.vy)?(k.vx<0?'l':'r'):(k.vy<0?'u':'d'));if(mv&&(k.vx||k.vy))k.st+=dt*6}
function currentAction(){
if(G.scene==='in'){let b=null,bd=1e9;roomPOIs(G.room).forEach(p=>{const d=Math.hypot(p.x-G.px,p.y-G.py);if(d<p.r&&d<bd){bd=d;b=p}});return b}
if(G.scene!=='out')return null;
const m=nearMad();if(m)return{label:'Lutar',fn:()=>startDuel(m)};
const L=[];for(const k in DOORS){const d=DOORS[k];L.push({x:d.x,y:d.y,r:20,pr:40,label:'Entrar',fn:()=>enterRoom(k)})}
if(G.pelo&&G.pelo.open)L.push({x:19*T,y:27*T,r:80,pr:20,label:'Entrar no Peolá',fn:joinPelo});
else L.push({x:19*T,y:27*T,r:80,label:'Peolá',fn:()=>toast('Área do Peolá. O evento acontece todo dia a partir das 09:00.')});
if(kidsOutside())G.kids.forEach(k=>L.push({x:k.x,y:k.y,r:26,pr:30,label:'Falar com '+k.n,fn:()=>talkTo(k)}));
L.push({x:18*T,y:38.5*T,r:72,label:G.chara?'Começar Charavatá':'Palco',pr:G.chara?30:0,fn:G.chara?()=>G.net?netAct('show'):startShow():()=>toast('O palco é da Charavatá, no último dia do machané.')});
L.push({x:13.5*T,y:19*T,r:50,label:'Piscina',fn:()=>toast('A piscina está convidativa, mas ainda tem muito dia pela frente.')});
L.push({x:15*T,y:54.5*T,r:64,label:'Galinheiro',fn:()=>toast('O galo canta de manhã, ao meio-dia e de madrugada.')});
L.push({x:34*T,y:28.5*T,r:84,label:'Campo',fn:()=>toast(G.attack&&G.attack.on?'Defenda este campo dos madrichim!':'Campo de futebol. Na Noite do Ataque, é aqui que defendemos.')});
L.push({x:25.5*T,y:8*T,r:36,label:'Entrada',fn:()=>toast('Entrada do sítio, perto da rodovia.')});
let b=null,bs=1e9;L.forEach(p=>{const d=Math.hypot(p.x-G.px,p.y-G.py);if(d<p.r){const s=d-(p.pr||0);if(s<bs){bs=s;b=p}}});return b}
function movePlayer(dt){let vx=0,vy=0;if(keys.arrowleft||keys.a)vx--;if(keys.arrowright||keys.d)vx++;if(keys.arrowup||keys.w)vy--;if(keys.arrowdown||keys.s)vy++;if(!vx&&!vy){vx=joy.x||PAD.x;vy=joy.y||PAD.y}
const m=Math.hypot(vx,vy);if(m>1){vx/=m;vy/=m}
if(G.sleeping){if(m>.4){G.sleeping=false;toast('Você acordou.')}return false}
const sp=68,can=G.scene==='in'?(x,y)=>roomCanMove(G.room,x,y):canMove;let mv=false;
if(vx){const nx=G.px+vx*sp*dt;if(can(nx,G.py)){G.px=nx;mv=true}}
if(vy){const ny=G.py+vy*sp*dt;if(can(G.px,ny)){G.py=ny;mv=true}}
if(vx||vy)G.face=Math.abs(vx)>Math.abs(vy)?(vx<0?'l':'r'):(vy<0?'u':'d');if(mv){const a=Math.floor(G.step/2);G.step+=dt*9;if(Math.floor(G.step/2)!==a){sfx('step');if(G.scene==='out')dust(G.px,G.py)}}return mv}
let lastT=performance.now(),moving=false;
function update(dt){
if(MG.active)return;
if(G.rooster.crow>0)G.rooster.crow-=dt;
if(G.mode==='menu'){G.kids.forEach(k=>wander(k,dt,22,80,false));wander(G.rooster,dt,14,40,true);return}
if(G.mode!=='play')return;
if(G.scene==='board'){updateBoard(dt);return}
if(G.scene==='show'){G.showT+=dt;const i=Math.floor(G.showT/3.4);if(i>=G.lines.length){$('caption').hidden=true;if(G.net!=='g')finishShow()}else{$('caption').hidden=false;$('caption').textContent=G.lines[i]}return}
if(G.net){storyTick(dt);if(!G.net||MG.active||G.scene==='show')return}
if(G.trans){updateTrans(dt);return}
if(G.net){moving=G.panelOpen?false:movePlayer(dt);G.goalT+=dt;if(G.goalT>.5){G.goalT=0;updateGoal()}return}
if(G.paused)return;
const prev=G.t;G.t+=dt*G.speed;runSched(prev,G.t);
if(G.pelo&&G.pelo.open&&G.t>=G.pelo.deadline)expirePelo();
updateAttack(dt);moving=movePlayer(dt);
if(kidsOutside())G.kids.forEach(k=>wander(k,dt,26,70,false));
wander(G.rooster,dt,14,50,true);G.chicks.forEach(k=>wander(k,dt,16,48,true));
G.goalT+=dt;if(G.goalT>.5){G.goalT=0;updateGoal()}}
function camFor(){return{x:Math.round(clamp(G.px-VW/2,0,W*T-VW)*2)/2,y:Math.round(clamp(G.py-VH/2-8,0,H*T-VH)*2)/2}}
let hudKey='';
function hud(){if(G.mode!=='play'&&G.mode!=='menu')return;const c=clockInfo(),k=c.day+'|'+hhmm(c.hour)+'|'+(G.scores[G.name]|0);if(k===hudKey)return;hudKey=k;
$('clock').textContent='Dia '+c.day+' de 5  '+hhmm(c.hour);$('phase').textContent=phaseName(c.hour);$('pts').textContent=(G.scores[G.name]||0)+' pts';drawClockIcon(c.hour)}
function actLabel(){
  if(G.mode!=='play')return;
  const ba=$('btnAct'),bj=$('btnJump');
  if(!ba)return;
  let a=null;
  if(!G.trans&&!G.panelOpen&&(G.scene==='out'||G.scene==='in'))a=currentAction();
  if(G.scene==='show'){ba.textContent='Pular'}else ba.textContent=a?a.label:'Ação';
  if(bj)bj.style.display='none';
  ba.classList.toggle('idle',!a&&G.scene!=='show');
}
function loop(now){const dt=Math.min(.05,(now-lastT)/1000);lastT=now;if(QUAL>2&&!MG.active&&!document.hidden){slowN=Math.max(0,slowN+(dt>.03?1:-2));if(slowN>80){QUAL=2;setupCanvas()}}update(dt);render();hud();actLabel();requestAnimationFrame(loop)}
let QUAL=4,slowN=0; /* cai para 2 se o aparelho não acompanhar */
function setupCanvas(){
  /* múltiplo par do tamanho lógico: o pixel art fica exato e o texto, nítido */
  const css=$('stage').clientWidth||VW,k=clamp(Math.ceil(css*(window.devicePixelRatio||1)/VW/2)*2,2,QUAL);
  cv.width=VW*k;cv.height=VH*k;ctx.setTransform(k,0,0,k,0,0);ctx.imageSmoothingEnabled=false;
}
function fit(){
  const s=$('stage'),cs=getComputedStyle(document.body);
  const pl=parseFloat(cs.paddingLeft)||0,pr=parseFloat(cs.paddingRight)||0,pt=parseFloat(cs.paddingTop)||0,pb=parseFloat(cs.paddingBottom)||0;
  const aw=document.body.clientWidth-pl-pr,ah=document.body.clientHeight-pt-pb;
  // encaixa 16:9 sem cortar
  let w=aw,h=w*9/16;
  if(h>ah){h=ah;w=h*16/9}
  w=Math.max(240,Math.floor(w));h=Math.max(135,Math.floor(w*9/16));
  // se ainda passa da altura, reduz
  if(h>ah){h=Math.floor(ah);w=Math.floor(h*16/9)}
  s.style.width=w+'px';s.style.height=h+'px';
  s.style.fontSize=Math.max(11,Math.min(18,h/20))+'px';
  setupCanvas();
  // sem bloqueio de rotação — joga em qualquer orientação
  const rot=$('rotate'); if(rot) rot.hidden=true;
}
addEventListener('resize',fit);addEventListener('orientationchange',()=>setTimeout(fit,120));
(function(){
document.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{menuState.gender=b.dataset.g;document.querySelectorAll('[data-g]').forEach(x=>x.classList.toggle('on',x===b))});
$('dur').oninput=()=>{const m=+$('dur').value;menuState.speed=20/m;$('durv').textContent=m+' min'};
document.querySelectorAll('[data-h]').forEach(b=>b.onclick=()=>{menuState.humans=+b.dataset.h;document.querySelectorAll('[data-h]').forEach(x=>x.classList.toggle('on',x===b));const n=menuState.humans;
  $('mnote').textContent=n===1?'Você e 3 bots.':resolveDevice()==='mobile'&&padList().length<n?'Para '+n+' jogadores reais é preciso um controle para cada um, ou um computador. No celular sem controles joga 1 pessoa e 3 bots.':n+' jogadores (um controle para cada, ou mesmo teclado), '+(4-n)+' bot(s). Online ainda não existe.'});
document.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{
  menuState.device=b.dataset.d;
  document.querySelectorAll('[data-d]').forEach(x=>x.classList.toggle('on',x===b));
  const dn=$('dnote');
  if(dn)dn.textContent=b.dataset.d==='pc'?'WASD ou setas andam. Clique esquerdo, Espaço ou E faz a ação.':b.dataset.d==='mobile'?'Joystick e botão de ação na tela.':'O jogo descobre sozinho se é PC ou celular.';
});
const startBtn=$('start');
if(startBtn)startBtn.onclick=()=>{try{newGame()}catch(err){console.error('newGame error',err);alert('Erro ao iniciar: '+(err&&err.message||err))}};
})();
$('hud').hidden=true;$('topbtns').hidden=true;$('controls').hidden=true;$('caption').hidden=true;$('toast').hidden=true;
// detectar default
DEVICE=resolveDevice();
document.body.classList.add(DEVICE==='pc'?'device-pc':'device-mobile');
fit();
