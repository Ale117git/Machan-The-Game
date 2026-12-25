/* Gerenciador central de partidas.
   Regra de ouro (para o multiplayer futuro): um minijogo só lê a ENTRADA de cada participante
   (ax, ay, held, hit). Teclado, toque e bot apenas escrevem essa entrada. */
const MG={defs:{},order:[],match:null,seq:null,
 add(d){this.defs[d.id]=d;this.order.push(d.id)},
 get active(){return!!this.match||!!this.seq}};
/* mine: aparece nesta tela. local: é comandado por este aparelho. (os outros vêm pela rede) */
MG.view='h';MG.guest=false;MG.cap=false;
const mine=p=>p.human&&p.view===MG.view,local=p=>mine(p)&&!p.cid;
const MGW=1600,MGH=720,F={x:300,y:96,w:1000,h:610};
const MGCOL=['#4aa3ff','#ff5d6c','#ffc53d','#6fe36a'],TEAMCOL=['#4aa3ff','#ff5d6c'],TEAMNAME=['Equipe Azul','Equipe Vermelha'];
const PLACE_PTS=[10,7,4,2];

/* ---------- participantes ---------- */
function mgPlayer(o,i){return{id:o.id||('p'+(i+1)),idx:i,n:o.n,human:!!o.human,cid:o.cid||null,view:o.view||'h',lag:0,seat:o.human?o.seat:-1,color:MGCOL[i],sh:MGCOL[i],ha:o.ha||'#2c2c2c',sk:o.sk||'#f1c9a0',g:o.g||'m',dir:'d',team:0,
 ax:0,ay:0,held:{},hit:{},q:{},bot:{},...botBrain()}}
/* nível dos bots: skill = habilidade, dumb = quanto eles se atrapalham */
function botBrain(){const l=menuState.bots;return{skill:rnd(...[[0,.35],[.15,.6],[.45,.95]][l]),dumb:[1,.6,0][l]}}
function press(p,k){if(MG.guest){netPress(k);return}p.q[k]=(p.q[k]||0)+1}
/* monta os 4 participantes: humanos primeiro, o resto bots */
function mgRoster(humans,name,pool){const out=[];for(let s=0;s<humans;s++)out.push({n:s===0?name:'Jogador '+(s+1),human:true,seat:s,sh:MGCOL[s],...(s?[0,{ha:'#6b4022',sk:'#d9a577',g:'m'},{ha:'#1c1a22',sk:'#b27b52',g:'f'},{ha:'#b5742f',sk:'#f1c9a0',g:'m'}][s]:{ha:menuLook.ha,sk:menuLook.sk,g:menuState.gender})});
 shuffle(pool||BOTS).filter(b=>!out.some(o=>o.n===b.n)).slice(0,4-out.length).forEach(b=>out.push({n:b.n,human:false,sh:b.sh,ha:b.ha,sk:b.sk,g:b.g}));return out}

/* ---------- tela ---------- */
const mgCv=document.createElement('canvas');mgCv.id='mg';mgCv.hidden=true;document.body.append(mgCv);
const mc=mgCv.getContext('2d');let mgS=1,mgOX=0,mgOY=0,mgDpr=1;
function mgFit(){mgDpr=Math.min(devicePixelRatio||1,2);const w=innerWidth,h=innerHeight;mgCv.width=Math.round(w*mgDpr);mgCv.height=Math.round(h*mgDpr);
 mgS=Math.min(mgCv.width/MGW,mgCv.height/MGH);mgOX=(mgCv.width-MGW*mgS)/2;mgOY=(mgCv.height-MGH*mgS)/2}
addEventListener('resize',mgFit);

/* ---------- desenho ---------- */
function rr(c,x,y,w,h,r,fill,stroke,lw){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=lw||3;c.stroke()}}
function tx(c,s,x,y,size,col,align,weight){
 if(c===lc){const t=c.getTransform();loText.push({s,x:t.a*x+t.c*y+t.e,y:Math.max(t.b*x+t.d*y+t.f,size*.32),size,col,align,weight,a:c.globalAlpha});return}
 c.font=(weight||800)+' '+size+'px Inter,system-ui,sans-serif';c.textAlign=align||'center';c.textBaseline='middle';c.lineJoin='round';c.lineWidth=Math.max(3,size/5);c.strokeStyle='rgba(24,12,16,.86)';if(col!=='#1a1205'&&col!=='#2a170b')c.strokeText(s,x,y);c.fillStyle=col||'#fff';c.fillText(s,x,y)}
function title(c,s,x,y,size,col){c.font=size+'px "Press Start 2P",monospace';c.textAlign='center';c.textBaseline='middle';c.lineJoin='miter';c.miterLimit=2;c.lineWidth=size/4;c.strokeStyle='#2a0f14';c.strokeText(s,x,y+size*.1);c.strokeText(s,x,y);c.fillStyle='#a8481f';c.fillText(s,x,y+size*.09);c.fillStyle=col||'#ffcf4a';c.fillText(s,x,y)}
function dot(c,x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,7);c.fill()}
function poly(c,pts,col){c.fillStyle=col;c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();c.fill()}
function starShape(c,x,y,r,col,rot){const P=[];for(let i=0;i<10;i++){const a=(rot||0)-Math.PI/2+i*Math.PI/5,q=i%2?r*.45:r;P.push([x+Math.cos(a)*q,y+Math.sin(a)*q])}poly(c,P,col)}
/* personagem: (x,y) são os pés; s é o tamanho antigo do pixel (altura = 22s) */
function hero(c,x,y,p,s,o){o=o||{};const lo=c===lc,k=lo?(s>=4.8?4:2):s*.56;
 if(o.walk!=null&&(Math.abs(p.ax)>.2||Math.abs(p.ay)>.2))p.dir=Math.abs(p.ax)>=Math.abs(p.ay)?(p.ax<0?'l':'r'):(p.ay<0?'u':'d');
 const dir=o.back?'u':o.dir||(o.walk!=null?p.dir||'d':'d'),fr=o.walk?Math.floor(o.walk)%4:0;
 if(!o.noShadow)shadowAt(c,x,y,11*k,3.6*k,.3);y-=(o.z||0);
 if(lo){const f=o.sc||1;drawLook(c,x,y,k*f,p,dir,fr,o.arms?'up':'')}
 else{const b=bigSprite(charSprite(p,dir,fr,o.arms?'up':blinkNow(p)?'blink':''));c.imageSmoothingEnabled=true;c.drawImage(b,x-CFX*k,y-CFY*k,CW*k,CH*k);c.imageSmoothingEnabled=false}
 if(o.name)tx(c,o.name,x,y-41*k,Math.max(17,s*5),p.color)}

/* ---------- partículas ---------- */
function fx(m,x,y,col,n,spd,grav){netEv('f',Math.round(x),Math.round(y),col,n,spd,grav);for(let i=0;i<(n||10);i++){const a=rnd(0,6.28),v=rnd(.3,1)*(spd||200);m.parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:rnd(.35,.8),col,g:grav==null?300:grav,s:rnd(4,9)})}}
function popText(m,x,y,s,col){netEv('p',Math.round(x),Math.round(y),s,col);m.pops.push({x,y,s,col,life:1})}

/* ---------- entrada ---------- */
const mgTouch={stick:null,buttons:{}};
function mgButtons(m){const p=m.players.find(local);if(!p)return[];const d=m.def;const list=typeof d.buttons==='function'?d.buttons(m,p):(d.buttons||[]);
 const pos={a:[1455,590,100],b:[1455,375,82],up:[150,450,74],down:[150,625,74],left:[1375,600,70],right:[1525,600,70]};
 if(list.some(b=>b.k==='up')&&list.some(b=>b.k==='left'))Object.assign(pos,{up:[150,440,76],down:[150,620,76],left:[1370,590,72],right:[1520,590,72]});
 else if(list.some(b=>b.k==='up'))Object.assign(pos,{up:[1455,250,78],right:[1455,425,78],down:[1455,600,78]});
 return list.map(b=>({k:b.k,label:b.label,x:pos[b.k][0],y:pos[b.k][1],r:pos[b.k][2],p}))}
const mgPoint=e=>({x:(e.clientX*mgDpr-mgOX)/mgS,y:(e.clientY*mgDpr-mgOY)/mgS});
mgCv.addEventListener('pointerdown',e=>{e.preventDefault();audioInit();try{mgCv.setPointerCapture(e.pointerId)}catch(_){}
 const m=MG.match,pt=mgPoint(e);
 const hs=MG.hot.slice().reverse().find(h=>pt.x>=h.x&&pt.x<=h.x+h.w&&pt.y>=h.y&&pt.y<=h.y+h.h);
 if(hs){if(hs.up)mgUp=hs;else hs.fn();return}
 if(!m||m.state!=='play')return;
 if(e.pointerType==='mouse'&&!m.def.noClick){/* esquerdo = ação, direito = segunda ação */const p=m.players.find(local);if(p){const k=e.button===2?'b':'a';mgTouch.buttons[e.pointerId]={k,p};p.held[k]=true;press(p,k)}return}
 const touch=DEVICE==='mobile';if(!touch)return;
 const b=mgButtons(m).find(b=>Math.hypot(pt.x-b.x,pt.y-b.y)<b.r*1.15);
 if(b){mgTouch.buttons[e.pointerId]=b;b.p.held[b.k]=true;press(b.p,b.k);return}
 if(m.def.joy&&pt.x<700&&!mgTouch.stick)mgTouch.stick={id:e.pointerId,ox:pt.x,oy:pt.y,x:0,y:0}});
mgCv.addEventListener('contextmenu',e=>e.preventDefault());
mgCv.addEventListener('pointermove',e=>{const s=mgTouch.stick;if(!s||s.id!==e.pointerId)return;const pt=mgPoint(e);let dx=(pt.x-s.ox)/80,dy=(pt.y-s.oy)/80;const d=Math.hypot(dx,dy);if(d>1){dx/=d;dy/=d}s.x=d<.18?0:dx;s.y=d<.18?0:dy});
let mgUp=null;
function mgRelease(e){if(mgUp){const h=mgUp;mgUp=null;if(e.type==='pointerup')h.fn()}const s=mgTouch.stick;if(s&&s.id===e.pointerId)mgTouch.stick=null;const b=mgTouch.buttons[e.pointerId];if(b){b.p.held[b.k]=false;delete mgTouch.buttons[e.pointerId]}}
mgCv.addEventListener('pointerup',mgRelease);mgCv.addEventListener('pointercancel',mgRelease);
const KEYMAP=[
 {KeyW:'up',KeyS:'down',KeyA:'left',KeyD:'right',Space:'a',KeyE:'b'},
 {ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',Enter:'a',ShiftRight:'b'},
 {KeyI:'up',KeyK:'down',KeyJ:'left',KeyL:'right',KeyU:'a',KeyO:'b'},
 {Numpad8:'up',Numpad5:'down',Numpad4:'left',Numpad6:'right',Numpad7:'a',Numpad9:'b'}];
const mgKeys=new Set();
function mgKey(e,down){const m=MG.match;if(!MG.active)return;if(e.code.startsWith('Arrow')||e.code==='Space'||e.code==='Enter')e.preventDefault();
 if(down&&e.repeat)return;down?mgKeys.add(e.code):mgKeys.delete(e.code);if(!m)return;
 if(down&&(e.code==='Enter'||e.code==='Space')&&(m.state==='intro'||m.state==='results')){if(m.age>.6)m.next();return}
 if(m.state!=='play')return;const solo=m.players.filter(local).length===1;
 m.players.forEach(p=>{if(!local(p))return;const k=KEYMAP[p.seat][e.code]||(solo&&KEYMAP[1][e.code]);if(k&&down)press(p,k)})}
addEventListener('keydown',e=>mgKey(e,true));addEventListener('keyup',e=>mgKey(e,false));
addEventListener('blur',()=>{mgKeys.clear();mgTouch.stick=null;mgTouch.buttons={}});
function mgReadHumans(m){const solo=m.players.filter(local).length===1;
 m.players.forEach(p=>{if(p.human&&p.cid){netRead(p);return}if(!local(p))return;const held={};const maps=[KEYMAP[p.seat]];if(solo)maps.push(KEYMAP[1]);
  maps.forEach(km=>{for(const code in km)if(mgKeys.has(code))held[km[code]]=true});
  Object.values(mgTouch.buttons).forEach(b=>{if(b.p===p)held[b.k]=true});
  p.held=held;p.ax=(held.right?1:0)-(held.left?1:0);p.ay=(held.down?1:0)-(held.up?1:0);
  const s=mgTouch.stick;if(s&&m.def.joy){p.ax=s.x;p.ay=s.y}
  padMerge(m,p,held);const d=Math.hypot(p.ax,p.ay);if(d>1){p.ax/=d;p.ay/=d}})}

/* botão desenhado no canvas e clicável */
MG.hot=[];
function uiBtn(c,x,y,w,h,label,fn,o){o=o||{};const bg=o.bg||'#f4b942',fg=o.fg||'#fff';c.fillStyle='rgba(15,6,14,.5)';c.fillRect(x+4,y+9,w-2,h);c.fillStyle=INK;c.fillRect(x,y+4,w,h-8);c.fillRect(x+4,y,w-8,h);c.fillStyle=bg;c.fillRect(x+4,y+4,w-8,h-8);c.fillStyle=shade(bg,.35);c.fillRect(x+4,y+4,w-8,4);c.fillStyle=shade(bg,-.28);c.fillRect(x+4,y+h-10,w-8,6);tx(c,label,x+w/2,y+h/2-1,o.size||30,fg==='#1a1205'?'#2a170b':fg);if(fn)MG.hot.push({x,y,w,h,fn})}

function mgFsBtn(c,x,y){uiBtn(c,x,y,235,54,fsEl()?'Sair da tela cheia':'Tela cheia',toggleFull,{bg:'#2f5a41',size:20});MG.hot[MG.hot.length-1].up=true}
function padHint(d){const id=d.id;if(FACE_GAMES.includes(id))return 'Controle: direcional ou Y/B/A/X nas setas · Menu pausa';
 const t={barcos:'aperte A várias vezes',garrafas:'direcional escolhe · A troca · X confirma',galinha:'analógico anda · A pula · X pega',tanques:'analógico move e mira · solte e aperte A',salto:'aperte A várias vezes',piso:'analógico anda',batata:'direcional escolhe · A passa',labirinto:'analógico anda',estrelas:'analógico anda',cabo:'aperte A no tempo certo',lava:'analógico anda · A pula',cozinha:'analógico anda · A usa',relampago:'analógico mexe · A faz a ação',travesseiro:'analógico anda · A bate',futebol:'analógico corre · A chuta',cadeiras:'analógico corre',lanterna:'analógico anda e aponta',queimada:'analógico anda · A joga a bola',colchoes:'A solta o colchão',bandeira:'analógico corre · A dá arrancada',estatua:'segure A ou o analógico para a direita'}[id];return 'Controle: '+t+' · Menu pausa'}
function drawPause(c,m){MG.hot=[];c.fillStyle='rgba(18,8,22,.8)';c.fillRect(0,0,MGW,MGH);box(c,540,100,520,520);title(c,'PAUSA',800,180,52);
 ['Continuar',muted?'Som: desligado':'Som: ligado','Tela cheia','Sair do minijogo'].forEach((s,i)=>{const y=250+i*90;uiBtn(c,600,y,400,72,s,()=>mgPauseChoose(m,i),{bg:i===m.sel?'#f4b942':'#2f5a41',fg:i===m.sel?'#1a1205':'#fff'});if(i===2)MG.hot[MG.hot.length-1].up=true})}

/* ---------- ciclo da partida ---------- */
function makeTeams(players){const s=shuffle(players);s.forEach((p,i)=>p.team=i<2?0:1)}
function newMatch(def,players,index,total,totals,done){
 players.forEach(p=>{p.sh=p.color;p.dir='d';p.ax=p.ay=0;p.held={};p.hit={};p.q={};p.bot={};p.team=0});
 if(def.team){makeTeams(players);players.forEach(p=>p.sh=TEAMCOL[p.team])}
 const m={def,players,index,total,totals,done,state:'intro',age:0,t:0,parts:[],pops:[],d:{},over:false,shake:0};
 m.next=()=>{MG.hot=[];sfx('swish');if(m.state==='intro'){m.state='count';m.age=0;m.lastBeep=-1}else if(m.state==='results'){m.done(m)}};
 def.init(m);return m}
function mgScore(m){const ps=m.players;
 if(m.def.team){const ts=[0,1].map(t=>m.def.teamScore(m,t));const tie=Math.abs(ts[0]-ts[1])<1e-6;
  return ps.map(p=>({p,v:ts[p.team],place:tie?1:(ts[p.team]>ts[1-p.team]?0:2),pts:tie?7:(ts[p.team]>ts[1-p.team]?10:4)})).sort((a,b)=>b.v-a.v||a.p.team-b.p.team)}
 const rows=ps.map(p=>({p,v:m.def.score(m,p)})).sort((a,b)=>b.v-a.v);
 rows.forEach((r,i)=>{r.place=i&&Math.abs(r.v-rows[i-1].v)<1e-6?rows[i-1].place:i;r.pts=PLACE_PTS[r.place]});return rows}
function mgFinish(m){if(m.state==='end'||m.state==='results')return;m.state='end';m.age=0;mgTouch.stick=null;mgTouch.buttons={};
 m.rows=mgScore(m);m.rows.forEach(r=>m.totals[r.p.id]=(m.totals[r.p.id]||0)+r.pts);mgMusic(null);sfx('go')}

function mgStep(m,dt){
 if(m.net){netStep(m,dt);return}
 if(m.paused)return;
 if(m.slow>0){m.slow-=dt;dt*=.12} /* câmera lenta no impacto */
 m.zoom=Math.max(0,(m.zoom||0)-dt*.35);
 m.age+=dt;m.shake=Math.max(0,m.shake-dt*30);
 m.parts.forEach(q=>{q.life-=dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=q.g*dt});m.parts=m.parts.filter(q=>q.life>0);
 m.pops.forEach(q=>{q.life-=dt;q.y-=50*dt});m.pops=m.pops.filter(q=>q.life>0);
 if(m.state==='intro'){if(m.age>15)m.next()}
 else if(m.state==='count'){const n=Math.floor(m.age/.8);if(n!==m.lastBeep&&n<4){m.lastBeep=n;sfx(n<3?'count':'go')}
  if(m.age>=2.8){m.state='play';m.age=0;mgKeys.clear();m.players.forEach(p=>p.q={});mgMusic(m.def.tune)}}
 else if(m.state==='play'){m.t+=dt;mgReadHumans(m);
  m.players.forEach(p=>{if(!p.human){p.ax=0;p.ay=0;p.held={};m.def.bot(m,p,dt)}p.hit=p.q;p.q={}});
  m.def.update(m,dt);
  if(m.over||(m.def.time&&m.t>=m.def.time))mgFinish(m)}
 else if(m.state==='end'){if(m.age>1.6){m.state='results';m.age=0;sfx(m.rows.some(r=>r.p.human&&r.place===0)?'win':'lose')}}
 else if(m.state==='results'){if(m.age<4&&Math.random()<.5){const w=m.rows[0].p;m.parts.push({x:rnd(150,650),y:-10,vx:rnd(-30,30),vy:rnd(80,180),life:3,col:pick([w.color,'#f4b942','#fff']),g:40,s:rnd(6,11)})}
  if(m.age>14)m.next()}}

function drawHUD(c,m){const d=m.d&&m.def;
 box(c,F.x-8,8,F.w+16,82);tx(c,d.nome,F.x+22,49,32,'#ffcf4a','left');
 if(d.time){const l=Math.max(0,d.time-m.t),hot=l<10;c.fillStyle=INK;c.fillRect(F.x+F.w-284,42,166,16);c.fillStyle=hot?'#e8542a':'#6cc25a';c.fillRect(F.x+F.w-281,45,160*l/d.time,10);tx(c,Math.ceil(l)+' s',F.x+F.w-18,49,hot?38+Math.sin(m.t*12)*3:34,hot?'#ff8a6a':'#fff','right')}
 if(d.status)tx(c,d.status(m),F.x+F.w/2+40,49,25,'#f6e6cc');
 m.players.forEach((p,i)=>{const y=100+i*72;box(c,8,y,276,68,{line:p.color,lw:mine(p)?5:2,bg:mine(p)?'#4a3414':'#2f2126'});
  face(c,p,20,y+12,2.2);if(d.team){c.fillStyle=INK;c.fillRect(52,y+42,18,16);c.fillStyle=TEAMCOL[p.team];c.fillRect(55,y+45,12,10)}
  tx(c,p.n+(p.human?'':' (bot)'),76,y+24,22,p.color,'left');tx(c,(d.team?(p.team?'Verm. · ':'Azul · '):'')+(d.hud?d.hud(m,p):''),76,y+48,19,'#f0e2cd','left',600)});
 uiBtn(c,1330,14,122,56,muted?'Mudo':'Som',()=>{muted=!muted;volApply();if(muted)mgMusic(null);else if(m.state==='play')mgMusic(d.tune)},{bg:'#2f5a41',size:22});
 uiBtn(c,1464,14,122,56,'Sair',()=>mgAbort(),{bg:'#8c2f2c',size:22});mgFsBtn(c,1340,80)}
function drawControls(c,m){const mob=!PAD.used&&DEVICE==='mobile';if(mob){
  if(m.def.joy){const s=mgTouch.stick,x=s?s.ox:150,y=s?s.oy:560;c.globalAlpha=s?.9:.6;dot(c,x,y,104,INK);dot(c,x,y,98,'#4a343a');dot(c,x,y,84,'#33232a');[[0,-68],[0,68],[-68,0],[68,0]].forEach(a=>dot(c,x+a[0],y+a[1],7,'#cf9a60'));const kx=x+(s?s.x*62:0),ky=y+(s?s.y*62:0);dot(c,kx,ky+5,46,INK);dot(c,kx,ky,44,'#f6e6cc');dot(c,kx-8,ky-10,16,'#fff');c.globalAlpha=1}
  mgButtons(m).forEach(b=>{const on=b.p.held[b.k],bg=b.k==='a'?'#f4b942':'#3d7a55',dy=on?6:0;dot(c,b.x,b.y+9,b.r+4,INK);dot(c,b.x,b.y+dy,b.r+4,INK);dot(c,b.x,b.y+dy,b.r,shade(bg,-.25));dot(c,b.x,b.y+dy-5,b.r-3,on?shade(bg,.3):bg);tx(c,b.label,b.x,b.y+dy-3,b.label.length>6?24:30)})}
 else if(m.state==='count'||m.t<6){/* dica só no começo, para não cobrir o jogo */
  const hs_=m.players.filter(local).length,s=!hs_?'Cada um joga pelo seu celular':PAD.used?padHint(m.def):hs_>1?'J1: WASD, clique ou Espaço, E    J2: setas, Enter, Shift direito'+(hs_>2?'    J3: IJKL, U, O':'')+(hs_>3?'    J4: numérico 8456, 7, 9':''):m.def.pc;
  c.globalAlpha=m.state==='count'?1:clamp((6-m.t)*2,0,1);c.font='700 21px Inter,sans-serif';const w=Math.min(980,c.measureText(s).width+60);c.fillStyle='rgba(28,15,20,.86)';c.fillRect(800-w/2,662,w,40);c.fillStyle='#cf9a60';c.fillRect(800-w/2,662,w,3);tx(c,s,800,684,21,'#fff','center',700);c.globalAlpha=1}}

function mgStage(c){c.setTransform(1,0,0,1,0,0);c.fillStyle='#120b14';c.fillRect(0,0,mgCv.width,mgCv.height);c.setTransform(mgS,0,0,mgS,mgOX,mgOY);campFrame(c)}
function mgDraw(m){const c=mc;MG.hot=[];mgStage(c);
 if(m.state==='intro'){drawIntro(c,m);wipe(c,1-m.age*3);return}
 if(m.state==='results'){drawResults(c,m);drawParts(c,m);wipe(c,1-m.age*3);return}
 c.fillStyle=INK;c.fillRect(F.x-8,F.y-4,F.w+16,F.h+12);
 c.save();c.beginPath();c.rect(F.x,F.y,F.w,F.h);c.clip();const sh=m.shake>0?[Math.round(rnd(-1,1)*m.shake),Math.round(rnd(-1,1)*m.shake)]:[0,0];
 {const z=m.zoom||0;mgScene(m,c,F.x+sh[0]-F.w*z/2,F.y+sh[1]-F.h*z/2,F.w*(1+z),F.h*(1+z))}m.pops.forEach(q=>{const k=clamp((1-q.life)*7,.4,1);c.globalAlpha=Math.min(1,q.life*3);tx(c,q.s,q.x,q.y,34*k,q.col)});c.globalAlpha=1;c.restore();
 if(m.state!=='play')MG.hot=[];
 c.strokeStyle='#cf9a60';c.lineWidth=3;c.strokeRect(F.x-3,F.y-1,F.w+6,F.h+4);
 drawHUD(c,m);drawControls(c,m);
 if(m.state==='count'){const n=3-Math.floor(m.age/.8);c.fillStyle='rgba(18,8,22,.4)';c.fillRect(F.x,F.y,F.w,F.h);const u=(m.age/.8)%1,k=1+.8*Math.pow(1-u,4);title(c,n>0?String(n):'JÁ!',800,380,Math.round(100*k),n>0?null:'#9be36a');wipe(c,1-m.age*3)}
 if(m.state==='end'){title(c,'FIM!',800,380,Math.round(110*(1+.8*Math.pow(clamp(1-m.age*2.5,0,1),2))));wipe(c,(m.age-1.25)*3)}}
function drawParts(c,m){m.parts.forEach(q=>{c.globalAlpha=Math.min(1,q.life*3);const s=Math.max(2,Math.round(q.s/2)*2);c.fillStyle=q.col;c.fillRect(Math.round((q.x-s/2)/2)*2,Math.round((q.y-s/2)/2)*2,s,s)});c.globalAlpha=1}
function drawIntro(c,m){const d=m.def;mgFsBtn(c,1345,20);
 title(c,d.nome.toUpperCase(),800,54,38);
 const lab=(d.team?'Competição em duplas':d.cat)+(m.total>1?'  ·  Jogo '+(m.index+1)+' de '+m.total:'');c.font='800 24px Inter,sans-serif';const lw=c.measureText(lab).width+50;c.fillStyle=INK;c.fillRect(800-lw/2-4,96,lw+8,44);c.fillStyle=d.team?'#6a4294':'#2f6b4a';c.fillRect(800-lw/2,100,lw,36);tx(c,lab,800,119,24);
 /* ilustração: o próprio cenário do jogo, vivo */
 box(c,34,152,660,416,{line:'#ffcf4a',lw:4});c.save();c.beginPath();c.rect(50,168,628,384);c.clip();mgScene(m,c,50,168,628,384);c.restore();MG.hot=[];
 box(c,708,152,858,416);
 let y=194;const head=s=>tx(c,s,744,y,28,'#ffcf4a','left');head('Objetivo');tx(c,d.goal,744,y+36,24,'#fff','left',600);y+=86;
 head('Regras');d.rules.forEach((r,i)=>{c.fillStyle='#cf9a60';c.fillRect(746,y+31+i*32,9,9);tx(c,r,768,y+36+i*32,22,'#f6ead8','left',600)});y+=36+d.rules.length*32+18;
 head('Controles');const ct=PAD.used?padHint(d):DEVICE==='mobile'?d.touch:d.pc;c.font='600 22px Inter,sans-serif';let line='',ly=y+36;ct.split(' ').forEach(w=>{if(c.measureText(line+w).width>780){tx(c,line,744,ly,22,'#fff','left',600);ly+=28;line=''}line+=w+' '});tx(c,line,744,ly,22,'#fff','left',600);
 if(d.team){[0,1].forEach(t=>{const x=34+t*430;box(c,x,580,416,128,{line:TEAMCOL[t],lw:4});tx(c,TEAMNAME[t],x+24,606,23,TEAMCOL[t],'left');m.players.filter(p=>p.team===t).forEach((p,i)=>{face(c,p,x+22+i*194,630,2.6);tx(c,p.n,x+80+i*194,646,22,p.color,'left');if(d.role)tx(c,d.role(m,p).replace(' e ','/'),x+80+i*194,672,17,'#f0e2cd','left',600)})})}
 else m.players.forEach((p,i)=>{const x=100+i*190;shadowAt(c,x,690,46,10,.4);hero(c,x,688-Math.abs(Math.sin(m.age*3+i))*7,p,4,{noShadow:true});tx(c,p.n,x,704,22,p.color)});
 uiBtn(c,1060,594,400,92,MG.guest?'Já vai começar ('+Math.max(0,Math.ceil(15-m.age))+')':'Começar ('+Math.max(0,Math.ceil(15-m.age))+')',()=>{if(m.age>.3)m.next()},{size:36,fg:'#1a1205'})}
function podium(c,x,y,w,h,n,col){c.fillStyle=INK;c.fillRect(x-w/2-4,y-4,w+8,h+8);c.fillStyle=col;c.fillRect(x-w/2,y,w,h);c.fillStyle=shade(col,.35);c.fillRect(x-w/2,y,w,8);c.fillStyle=shade(col,-.25);c.fillRect(x+w/2-10,y+8,10,h-8);if(h>44)tx(c,n+'º',x,y+Math.min(h/2+4,60),40,'#2a170b')}
function rays(c,x,y,t,a){c.save();c.beginPath();c.rect(0,0,MGW,MGH);c.clip();c.globalAlpha=a;c.fillStyle='#ffcf4a';for(let i=0;i<12;i++){const b=t*.25+i*Math.PI/6;c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(b)*1100,y+Math.sin(b)*1100);c.lineTo(x+Math.cos(b+.2)*1100,y+Math.sin(b+.2)*1100);c.fill()}c.restore()}
function drawResults(c,m){const d=m.def,rows=m.rows,win=rows[0];rays(c,340,360,m.age,.1);mgFsBtn(c,1345,20);
 title(c,'RESULTADO',800,50,38);
 const tie=rows.every(r=>r.place===rows[0].place);
 tx(c,tie?'Empate!':d.team?TEAMNAME[win.p.team]+' venceu!':rows.filter(r=>r.place===0).map(r=>r.p.n).join(' e ')+(rows.filter(r=>r.place===0).length>1?' venceram!':' venceu!'),800,108,34,tie?'#fff':d.team?TEAMCOL[win.p.team]:win.p.color);
 const winners=rows.filter(r=>r.place===0||tie).slice(0,4);
 winners.forEach((r,i)=>{const n=winners.length,x=330+(i-(n-1)/2)*(n>2?140:200),j=Math.abs(Math.sin(m.age*5+i))*46,w=n>2?124:180;podium(c,x,460,w,100,1,'#f0b53c');shadowAt(c,x,464,46,9,.35);hero(c,x,464-j,r.p,n>2?7:10,{noShadow:true,arms:true});tx(c,r.p.n,x,592-8,26,r.p.color)});
 rows.forEach((r,i)=>{const y=146+i*104,x=650+Math.max(0,(1-(m.age*3-.6-i*.4)))*1000;box(c,x,y,916,98,{line:r.p.color,lw:3,bg:mine(r.p)?'#4a3414':'#2f2126'});
  tx(c,(r.place+1)+'º',x+52,y+50,36,'#ffcf4a');face(c,r.p,x+92,y+17,3.2);tx(c,r.p.n,x+172,y+50,30,r.p.color,'left');
  tx(c,d.result?d.result(m,r.p):'',x+370,y+50,24,'#f0e2cd','left',600);tx(c,'+'+r.pts,x+738,y+50,38,'#9be36a');tx(c,m.totals[r.p.id]+' no total',x+888,y+50,22,'#fff','right',600)});
 if(m.total>1){const gen=m.players.slice().sort((a,b)=>m.totals[b.id]-m.totals[a.id]);tx(c,'Placar geral:   '+gen.map((p,i)=>(i+1)+'º '+p.n+' '+m.totals[p.id]).join('      '),1100,590,23,'#fff')}
 uiBtn(c,610,622,380,80,MG.guest?'Aguarde ('+Math.max(0,Math.ceil(14-m.age))+')':'Continuar ('+Math.max(0,Math.ceil(14-m.age))+')',()=>{if(m.age>.8)m.next()},{fg:'#1a1205'})}

/* ---------- sequência de jogos ---------- */
function drawFinal(c,s){MG.hot=[];mgStage(c);rays(c,800,330,s.age,.12);
 title(c,'RANKING GERAL',800,60,44);
 const r=s.players.slice().sort((a,b)=>s.totals[b.id]-s.totals[a.id]),H=[250,185,135,90],X=[800,540,1060,1320];
 r.forEach((p,i)=>{const u=clamp((s.age-(3-i)*.35)/.7,0,1),rise=1-Math.pow(1-u,3),h=Math.max(6,H[i]*rise),x=X[i];podium(c,x,590-h,230,h,i+1,['#f0b53c','#b9bdc9','#c9824a','#5b8a68'][i]);shadowAt(c,x,594-h,48,9,.35);hero(c,x,594-h-(i===0?Math.abs(Math.sin(s.age*5))*36:0),p,8,{noShadow:true,arms:i===0});tx(c,p.n+'  ·  '+s.totals[p.id]+' pts',x,622,28,p.color)});
 if(Math.random()<.5)(s.conf=s.conf||[]).push({x:rnd(100,1500),y:-10,vy:rnd(120,240),w:rnd(6,12),c:pick(['#ffcf4a','#4aa3ff','#ff5d6c','#6fe36a','#fff']),p:rnd(0,6)});
 (s.conf||[]).forEach(q=>{q.y+=q.vy/60;c.fillStyle=q.c;c.fillRect(q.x+Math.sin(s.age*3+q.p)*20,q.y,q.w*Math.abs(Math.cos(s.age*5+q.p))+2,q.w)});if(s.conf)s.conf=s.conf.filter(q=>q.y<740);
 uiBtn(c,610,648,380,62,MG.guest?'Aguarde o anfitrião':'Continuar',()=>{if(s.age>.8&&!MG.guest)mgClose(true)},{fg:'#1a1205'});wipe(c,1-s.age*3)}
let mgLast=0,mgRaf=0;
function mgLoop(now){if(!MG.seq)return;const dt=Math.min(.05,(now-(mgLast||now))/1000);mgLast=now;
 try{const s=MG.seq;if(s.final){s.age+=dt;drawFinal(mc,s);if(s.age>20&&!s.net)mgClose(true)}
  else if(MG.match){mgStep(MG.match,dt);if(MG.match){mgDraw(MG.match);if(MG.match.paused)drawPause(mc,MG.match);else if(MG.match.held)title(mc,'PAUSA DO ANFITRIÃO',800,380,44)}else if(s.net){MG.hot=[];mgStage(mc);title(mc,'CARREGANDO...',800,360,40)}}
  if(MG.cap)netTick(now);if(s.net&&performance.now()-NET.seen>3500)tx(mc,'Esperando o anfitrião...',800,330,40,'#ffd873')
  if(MG.note&&now-MG.note.t<3500)tx(mc,MG.note.s,800,140,28,'#ffd873')}
 catch(err){console.error('minigame',err);const m=MG.match;if(m&&(m.state==='play'||m.state==='count'||m.state==='intro')){toast('Este minijogo falhou e foi encerrado.');mgAbort()}else mgClose(false)}
 if(MG.seq)mgRaf=requestAnimationFrame(mgLoop)}
/* ids: lista de minijogos; roster: 4 participantes; done({ok,rows}) */
function mgRun(ids,roster,done){
 audioInit();const players=roster.map(mgPlayer),totals={},wins={};players.forEach(p=>{totals[p.id]=0;wins[p.id]=0});
 const s=MG.seq={ids,players,totals,wins,done,i:0,age:0,final:false};
 mgKeys.clear();mgTouch.stick=null;mgTouch.buttons={};mgCv.hidden=false;mgFit();
 const next=()=>{const def=MG.defs[s.ids[s.i]];MG.match=newMatch(def,players,s.i,s.ids.length,totals,m=>{
   m.rows.forEach(r=>{if(r.place===0)wins[r.p.id]++});s.i++;
   if(s.i<s.ids.length)next();else if(s.ids.length>1){MG.match=null;s.final=true;s.age=0;sfx('win')}else mgClose(true)})};
 next();mgLast=0;cancelAnimationFrame(mgRaf);mgRaf=requestAnimationFrame(mgLoop)}
function mgAbort(){if(MG.guest){netQuit();netMenu();return}mgClose(false)}
function mgClose(ok){const s=MG.seq;if(!s)return;MG.seq=null;MG.match=null;MG.hot=[];mgMusic(null);setTimeout(()=>{if(!MG.seq)mgCv.hidden=true},400);mgKeys.clear();cancelAnimationFrame(mgRaf);
 const rows=s.players.slice().sort((a,b)=>s.totals[b.id]-s.totals[a.id]).map(p=>({n:p.n,pts:s.totals[p.id],wins:s.wins[p.id],human:p.human}));
 s.done({ok,rows})}
