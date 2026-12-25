/* Modo história online: todos os amigos no mesmo sítio, com o mesmo relógio.
   G.net 'h' = anfitrião (cuida do tempo, dos bots e dos eventos)
   G.net 'g' = convidado (anda no próprio aparelho e pede as ações ao anfitrião)
   G.others  = os outros jogadores de verdade; quem usa o celular como controle anda na tela do anfitrião */
const DIRS='dulr',HST={last:0,skip:false,duel:0};
const low=s=>String(s).toLowerCase();
const looksOf=o=>({sh:o.sh,ha:o.ha,sk:o.sk,g:o.g,n:o.n});
const storyHumans=()=>[G.name,...G.others.map(o=>o.n)];
const castAll=o=>{if(G.net==='h')NET.cs.forEach(c=>{if(c.role==='tela')nsend(c.c,o)})};
function sayTo(n,s,ms){if(n===G.name){toast(s,ms);return}const o=G.others.find(o=>o.n===n),c=o&&NET.cs.find(c=>c.cid===o.cid);if(c&&c.role==='tela')nsend(c.c,{k:'aviso',s,ms});else if(c)toast(n+': '+s,ms)}
function mkOther(r,i){const o={cid:r.cid,ctl:r.role==='controle',n:r.card.n,g:r.card.g,ha:r.card.ha,sk:r.card.sk,sh:r.card.sh,x:0,y:0,dir:'d',st:0,mv:false,scene:'out',room:null,sl:false,slept:false,joined:0};const p=freeNear((24.2+i*1.3)*T,9.6*T);o.x=o.tx=p[0];o.y=o.ty=p[1];return o}

/* ---------- anfitrião: começar, entrar, sair ---------- */
function storyStart(){NET.plays=true;closePanel();NET.busy=true;G.others=NET.cs.map(mkOther);G.net='h';HST.skip=false;netTell();newGame();NET.cs.forEach((c,i)=>storyHello(c,G.others[i]))}
function storyHello(c,o){c.wc={};c.ctl='';if(c.role==='tela')nsend(c.c,{k:'hist',n:o.n,speed:G.speed,dayLen:G.dayLen,x:Math.round(o.x),y:Math.round(o.y)})}
function storyAdd(c){const o=mkOther(c,1),i=G.kids.findIndex(k=>k.ex&&low(k.n)===low(o.n));let out=i>=0?G.kids[i]:null;
 if(!out)out=[...G.kids].reverse().find(k=>!k.ex&&k.g===o.g)||[...G.kids].reverse().find(k=>!k.ex)||G.kids[G.kids.length-1];
 if(out){G.kids.splice(G.kids.indexOf(out),1);if(low(out.n)!==low(o.n)){delete G.scores[out.n];G.lista.names=G.lista.names.filter(n=>n!==out.n);['f','m'].forEach(g=>G.dorm[g]=G.dorm[g].filter(n=>n!==out.n));if(G.dorm[o.g].length>5)G.dorm[o.g==='f'?'m':'f'].push(o.n);else G.dorm[o.g].push(o.n);G.scores[o.n]=0}}
 G.others.push(o);storyHello(c,o);const s=o.n+' chegou ao machané!';toast(s,4000);castAll({k:'aviso',s,ms:4000})}
function storyDrop(c){const i=G.others.findIndex(o=>o.cid===c.cid);if(i<0)return;const o=G.others.splice(i,1)[0];G.kids.push({n:o.n,g:o.g,sh:o.sh,ha:o.ha,sk:o.sk,ex:true,x:o.scene==='out'?o.x:19*T,y:o.scene==='out'?o.y:26*T,hx:19*T,hy:27*T,vx:0,vy:0,t:0,st:0,dir:'d'});
 const s=o.n+' saiu. Um bot cuida do lugar até a volta.';toast(s,4500);castAll({k:'aviso',s,ms:4500})}
/* sair do mundo: o anfitrião encerra para todos, o convidado só sai da sala */
function storyLeave(){if(G.net==='g'){netQuit();return}if(G.net==='h'){castAll({k:'fimh'});storyOver();toMenu();netLobby();return}toMenu()}
function storyOver(){G.net=null;NET.busy=false;NET.cs.forEach(c=>{if(c.role==='controle')nsend(c.c,{k:'fim'});c.ctl=''});netTell()}

/* ---------- ações que mudam o mundo: sempre decididas pelo anfitrião ---------- */
function netAct(a,v){if(G.net==='h')storyDo(G.name,a,v);else nsend(NET.conn,{k:'ac',a,v})}
function storyDo(n,a,v){const L=G.lista,A=G.attack,add=q=>G.scores[n]=Math.max(0,(G.scores[n]||0)+q);
 if(a==='assina'){if(L&&!L.names.includes(n)){L.names.push(n);if(n===G.name)L.playerOn=true}}
 else if(a==='limpa'){const l=v&&G.dirt&&G.dirt[v.r];if(l&&l[v.i]){l.splice(v.i,1);G.dirt={...G.dirt,[v.r]:l.slice()};add(1);sayTo(n,l.length?'Sujeira limpa. +1 ponto. Faltam '+l.length+' aqui.':'Tudo limpo aqui! +1 ponto.',2600)}}
 else if(a==='brinca'){const t=performance.now();HST.br=HST.br||{};if(t-(HST.br[n]||0)>4500){HST.br[n]=t;add(1)}}
 else if(a==='pasta'){const w=String(v);if(!L||!pasteWindow()||!L.names.includes(n)||!L.names.includes(w)||w===n)return;if(L.pasted[w]){sayTo(n,w+' já foi empastado.');return}
  const me=w===G.name,o=G.others.find(o=>o.n===w);if((me&&!G.sleeping)||(o&&!o.sl)){sayTo(n,w+' não está dormindo na cama.');return}
  L.pasted={...L.pasted,[w]:true};add(5);sayTo(n,'Você empastou '+w+'! +5 pontos.');if(me||o){G.scores[w]=Math.max(0,G.scores[w]-3);sayTo(w,n+' empastou você enquanto dormia! -3 pontos.',5000)}}
 else if(a==='duelo'){const m=A&&A.on&&A.mads[v];if(m&&(m.state==='come'||m.state==='stun')){m.state='fight';m.cool=13;m.by=n}}
 else if(a==='dfim'){const m=v&&A&&A.on&&A.mads[v.i];if(!m||m.state!=='fight'||m.by!==n)return;if(v.ok){m.state='back';A.han++;add(3);sayTo(n,'Você segurou o madrich! +3 pontos.')}else{m.state='stun';m.cool=2.5;sayTo(n,'O madrich venceu a briga.')}}
 else if(a==='pelo'){const p=G.pelo;if(!p||!p.open)return;p.ready=p.ready||[];if(p.ready.includes(n))return;p.ready=[...p.ready,n];if(p.wait==null)p.wait=20;const miss=storyWaiting();if(miss.length){const s=n+' está pronto para o Peolá. Falta: '+miss.join(', ')+'.';toast(s,5000);castAll({k:'aviso',s,ms:5000})}}
 else if(a==='show'){if(G.chara&&!G.showing)startShow()}}
const storyWaiting=()=>[G.name,...G.others.filter(o=>!o.ctl).map(o=>o.n)].filter(n=>!(G.pelo&&G.pelo.ready||[]).includes(n));
/* todos vão juntos para o Peolá */
function storyPelo(){G.pelo.open=false;G.pelo.wait=null;closePanel();G.trans=null;G.doorAnim=null;$('controls').hidden=true;const ids=drawGames(5);
 netPlay(ids,{pool:G.kids,done(res){G.pelo=null;const at=i=>freeNear((17.4+i*1.1)*T,28*T);const h=at(0);G.px=h[0];G.py=h[1];G.scene='out';G.room=null;G.sleeping=false;Object.keys(keys).forEach(k=>keys[k]=0);applyDeviceMode();
  G.others.forEach((o,i)=>{const p=at(i+1);o.x=o.tx=p[0];o.y=o.ty=p[1];o.scene='out';o.room=null;o.sl=false;const c=NET.cs.find(c=>c.cid===o.cid);if(c&&!o.ctl)nsend(c.c,{k:'pos',x:p[0],y:p[1]})});
  let s='O Peolá foi interrompido.';if(res.ok){G.joined++;G.others.forEach(o=>o.joined++);remember(ids);res.rows.forEach(r=>{if(G.scores[r.n]!=null)G.scores[r.n]+=r.pts});s='Peolá encerrado! Campeão: '+res.rows[0].n+'.'}
  toast(s,5500);castAll({k:'aviso',s,ms:5500});hudKey='';updateGoal()}})}

/* ---------- a cada quadro ---------- */
function storyTick(dt){if(G.net==='g'){storyGuest(dt);return}
 G.cast=true;try{
  const prev=G.t;G.t+=dt*G.speed;runSched(prev,G.t);if(G.showing)return;
  const p=G.pelo;if(p&&p.open){if(p.wait!=null)p.wait-=dt;const r=(p.ready||[]).length;if(r&&(p.wait<=0||!storyWaiting().length)){G.cast=false;storyPelo();return}if(!r&&G.t>=p.deadline)expirePelo()}
  updateAttack(dt)}finally{G.cast=false}
 if(kidsOutside())G.kids.forEach(k=>wander(k,dt,26,70,false));wander(G.rooster,dt,14,50,true);G.chicks.forEach(k=>wander(k,dt,16,48,true));
 G.others.forEach((o,i)=>{o.up=Math.max(0,(o.up||0)-dt);if(o.ctl)storyCtlMove(o,dt,i);else storyEase(o,dt)});
 const c=clockInfo(),nt=c.hour>=20||c.hour<5,walk=G.others.filter(o=>!o.ctl);if(nt&&!HST.skip&&G.sleeping&&walk.every(o=>o.sl)&&!(c.day===5)){HST.skip=true;walk.forEach(o=>o.slept=true);castAll({k:'aviso',s:'Todos dormiram. Boa noite... Zzz',ms:1600});doSleepThroughNight(G.room);setTimeout(()=>{HST.skip=false;G.others.forEach(o=>o.sl=false);castAll({k:'acorda'})},1300)}
 HST.last+=dt;if(HST.last>.08){HST.last=0;storySend()}}
function storyEase(o,dt){if(o.tx==null)return;const d=Math.hypot(o.tx-o.x,o.ty-o.y);if(d>60){o.x=o.tx;o.y=o.ty}else{const k=Math.min(1,dt*12);o.x+=(o.tx-o.x)*k;o.y+=(o.ty-o.y)*k}if(d>.8||o.mv)o.st+=dt*9}
const nr=v=>Math.round(v*2)/2;
function storySend(){const A=G.attack,ps=[{n:G.name,...myLook()},...G.others];
 const dyn={k:'w',t:+G.t.toFixed(2),kp:G.kids.map(k=>[nr(k.x),nr(k.y),DIRS.indexOf(k.dir),Math.floor(k.st)%4]),r:[nr(G.rooster.x),nr(G.rooster.y),G.rooster.dir,Math.floor(G.rooster.st)%4,+G.rooster.crow.toFixed(1)],ck:G.chicks.map(k=>[nr(k.x),nr(k.y),k.dir,Math.floor(k.st)%4]),
  md:A&&A.on?A.mads.map(m=>[nr(m.x),nr(m.y),DIRS.indexOf(m.dir),Math.floor(m.fr)%4,m.state]):null,
  pl:[[nr(G.px),nr(G.py),DIRS.indexOf(G.face),moving?1:0,G.scene==='in'?G.room:0,G.sleeping?1:0],...G.others.map(o=>[nr(o.x),nr(o.y),DIRS.indexOf(o.dir),o.mv?1:0,o.scene==='in'?o.room:0,o.sl?1:0])]};
 const slow={kids:G.kids.map(k=>looksOf(k)),people:ps.map(p=>({n:p===ps[0]?G.name:p.n,sh:p.sh,ha:p.ha,sk:p.sk,g:p.g})),scores:G.scores,lista:G.lista&&{names:G.lista.names,pasted:G.lista.pasted},pelo:G.pelo&&{open:!!G.pelo.open,ready:G.pelo.ready||[]},atk:A&&{on:A.on,han:A.han,mad:A.mad},dirt:G.dirt||{},team:G.team,chara:G.chara,dorm:G.dorm};
 NET.cs.forEach(c=>{if(c.role==='tela'&&c.wc)nsend(c.c,{...dyn,d:nDiff(slow,c.wc,[])});
  else if(c.role==='controle'){const i=G.others.findIndex(o=>o.cid===c.cid),u={st:'play',id:'mundo'+(c.duel?'d':''),nome:c.duel?'APERTE RÁPIDO!':'Machané',b:[{k:'a',label:c.duel?'LUTAR':'AÇÃO'}],joy:!c.duel,col:MGCOL[(i+1)%4],n:c.card.n},j=JSON.stringify(u);if(j!==c.ctl){c.ctl=j;nsend(c.c,{k:'ctl',u})}}})}
/* quem está com o celular de controle anda dentro da tela do anfitrião */
function storyCtlMove(o,dt,i){const c=NET.cs.find(c=>c.cid===o.cid);if(!c)return;if(G.trans)return;
 if(o.scene!==G.scene||o.room!==G.room){o.scene=G.scene;o.room=G.room;o.x=G.px+(i%2?-9:9);o.y=G.py;const can=G.scene==='in'?(x,y)=>roomCanMove(G.room,x,y):canMove;if(!can(o.x,o.y)){o.x=G.px;o.y=G.py}}
 if(c.duel){c.duel.t-=dt;o.mv=false;if(c.duel.t<=0){const d=c.duel;c.duel=null;storyDo(o.n,'dfim',{i:d.i,ok:d.n>=d.goal})}return}
 const can=o.scene==='in'?(x,y)=>roomCanMove(o.room,x,y):canMove,m=Math.hypot(c.x,c.y);o.mv=m>.2;if(o.mv){const vx=c.x/Math.max(1,m)*68*dt,vy=c.y/Math.max(1,m)*68*dt;if(can(o.x+vx,o.y))o.x+=vx;if(can(o.x,o.y+vy))o.y+=vy;o.dir=Math.abs(c.x)>Math.abs(c.y)?(c.x<0?'l':'r'):(c.y<0?'u':'d');o.st+=dt*9}
 if(o.scene==='out'){const f=camFor();if(o.x<f.x+6||o.x>f.x+VW-6||o.y<f.y+16||o.y>f.y+VH-2){const p=freeNear(G.px+(i%2?-10:10),G.py);if(m<.2||o.x<f.x-8||o.x>f.x+VW+8||o.y<f.y-8||o.y>f.y+VH+16){o.x=p[0];o.y=p[1]}else{o.x=clamp(o.x,f.x+6,f.x+VW-6);o.y=clamp(o.y,f.y+16,f.y+VH-2)}}}}
function storyCtlPress(c,b){const o=G.others.find(o=>o.cid===c.cid);if(!o||b!=='a')return;if(c.duel){c.duel.n++;sfx('tap');return}
 const A=G.attack;if(A&&A.on&&o.scene==='out'){const i=A.mads.findIndex(m=>(m.state==='come'||m.state==='stun')&&Math.hypot(m.x-o.x,m.y-o.y)<30);if(i>=0){storyDo(o.n,'duelo',i);c.duel={i,t:5,n:0,goal:rnd(15,21)};return}}
 if(o.scene==='in'&&o.room==='refeit'){const q=roomOrigin('refeit');if(Math.hypot(q.ox+10.9*T-o.x,q.oy+3*T-o.y)<28&&!G.lista.names.includes(o.n)){storyDo(o.n,'assina');sfx('sign');toast(o.n+' assinou a lista de empastamento.');return}}
 if(o.scene==='in'){const l=G.dirt&&G.dirt[o.room]||[],i=l.findIndex(s=>Math.hypot(s.x-o.x,s.y+4-o.y)<18);if(i>=0){storyDo(o.n,'limpa',{r:o.room,i});sfx('ok');return}}
 o.up=.6;sfx('jump')}

/* mensagens dos convidados durante a história */
function storyFrom(c,o){const w=G.others.find(q=>q.cid===c.cid);if(!w)return;
 if(o.k==='eu'){w.tx=clamp(+o.x||0,0,W*T);w.ty=clamp(+o.y||0,0,H*T);w.dir=DIRS[o.f]||'d';w.mv=!!o.m;const r=ROOMS[o.r]?o.r:null,s=r?'in':'out';if(s!==w.scene||r!==w.room){w.scene=s;w.room=r;w.x=w.tx;w.y=w.ty}w.sl=!!o.s}
 else if(o.k==='ac'&&typeof o.a==='string')storyDo(w.n,o.a,o.v)}

/* ---------- convidado ---------- */
function storyJoin(o){closePanel();G.net='g';G.others=[];Object.assign(G,{name:cleanName(o.n),gender:menuState.gender,speed:clamp(+o.speed||2,.5,20),dayLen:+o.dayLen||1200,t:0,history:[],joined:0,lista:null,attack:null,pelo:null,chara:false,showing:false,sleeping:false,slept:false,trans:null,doorAnim:null,scene:'out',room:null,dirt:{},water:0,kids:[],scores:{},team:{han:0,mad:0},dorm:{f:[],m:[]},px:+o.x||25*T,py:+o.y||9*T,face:'d'});
 enterWorld();hudKey='';updateGoal();toast('Você chegou ao machané com seus amigos! A lista de empastamento está no refeitório.',6000)}
function storyGuest(dt){G.t+=dt*G.speed;G.kids.forEach(k=>storyEase(k,dt));G.others.forEach(o=>storyEase(o,dt));[G.rooster,...G.chicks].forEach(k=>storyEase(k,dt));if(G.attack&&G.attack.mads)G.attack.mads.forEach(m=>storyEase(m,dt));
 HST.last+=dt;if(HST.last>.08){HST.last=0;nsend(NET.conn,{k:'eu',x:nr(G.px),y:nr(G.py),f:DIRS.indexOf(G.face),m:moving?1:0,r:G.scene==='in'?G.room:0,s:G.sleeping?1:0})}}
function storyGot(o){
 if(o.k==='hist'){storyJoin(o);return true}if(G.net!=='g')return false;
 if(o.k==='aviso'){toast(String(o.s),o.ms);return true}if(o.k==='som'){if(!MG.active){if(o.n==='galo')rooster();else sfx(o.n)}return true}
 if(o.k==='painel'){storyPanel(String(o.t),o.p.map(String),o.b);return true}
 if(o.k==='acorda'){G.sleeping=false;return true}
 if(o.k==='pos'){G.px=o.x;G.py=o.y;G.scene='out';G.room=null;G.trans=null;G.doorAnim=null;G.sleeping=false;Object.keys(keys).forEach(k=>keys[k]=0);applyDeviceMode();return true}
 if(o.k==='show'){closePanel();G.trans=null;G.lines=o.l.map(String);showOn();return true}
 if(o.k==='fimh'){const rows=o.rows;G.net=null;$('caption').hidden=true;G.scene='out';G.showing=false;const back=()=>{toMenu();netWait()};if(!rows){back();return true}G.mode='end';const me=rows.findIndex(r=>r.n===G.name);standings('Resultado final',rows.map((r,i)=>({n:r.n,me:i===me,label:r.v+' pts'})),null,'Voltar para a sala');panel.insertBefore(E('p',{class:'sub'},me===0?'Você venceu o machané!':rows[0].n+' venceu o machané. Você ficou em '+(me+1)+'º.'),panel.children[1]);panel.lastChild.onclick=()=>{closePanel();back()};return true}
 if(o.k!=='w')return false;
 const d=o.d||{},dt=o.t-G.t;if(Math.abs(dt)>.8*G.speed+1)G.t=o.t;else G.t+=dt*.2;
 if(d.kids){const old=G.kids;G.kids=d.kids.map(k=>{const q=old.find(z=>z.n===k.n);return{...k,x:q?q.x:0,y:q?q.y:0,st:0,dir:'d'}})}
 if(d.people){const old=G.others;HST.people=d.people;G.others=d.people.filter(p=>p.n!==G.name).map(p=>({...(old.find(z=>z.n===p.n)||{x:0,y:0,st:0,dir:'d',scene:'out'}),...p}))}
 const put=(k,a)=>{if(!k||!a)return;const far=Math.hypot(a[0]-k.x,a[1]-k.y)>60;k.tx=a[0];k.ty=a[1];if(far){k.x=a[0];k.y=a[1]}};
 G.kids.forEach((k,i)=>{const a=o.kp[i];put(k,a);if(a)k.dir=DIRS[a[2]]});put(G.rooster,o.r);G.rooster.dir=o.r[2];G.rooster.crow=o.r[4];if(G.chicks.length!==o.ck.length)G.chicks=o.ck.map(a=>({x:a[0],y:a[1],st:0,dir:a[2]}));G.chicks.forEach((k,i)=>{put(k,o.ck[i]);k.dir=o.ck[i][2]});
 (HST.people||[]).forEach((p,i)=>{const q=G.others.find(z=>z.n===p.n),a=o.pl[i];if(!q||!a)return;const r=a[4]||null;if(r!==q.room){q.x=a[0];q.y=a[1]}q.room=r;q.scene=r?'in':'out';put(q,a);q.dir=DIRS[a[2]];q.mv=!!a[3];q.sl=!!a[5]});
 if('scores' in d)G.scores=d.scores;if('dorm' in d)G.dorm=d.dorm;if('dirt' in d)G.dirt=d.dirt;if('team' in d)G.team=d.team;if('chara' in d)G.chara=d.chara;
 if('lista' in d)G.lista=d.lista&&{...d.lista,playerOn:d.lista.names.includes(G.name)};if('pelo' in d)G.pelo=d.pelo&&{...d.pelo,deadline:1e18};
 if('atk' in d)G.attack=d.atk&&{...d.atk,mads:G.attack&&G.attack.mads||[]};if(G.attack&&o.md)G.attack.mads=o.md.map((a,i)=>{const m=G.attack.mads[i]||{x:a[0],y:a[1],st:0};put(m,a);m.dir=DIRS[a[2]];m.fr=a[3];m.state=a[4];return m});
 return true}
/* avisos em painel não travam o mundo; se a pessoa está ocupada, viram um aviso curto */
function storyPanel(t,p,b){if(G.panelOpen||G.trans||MG.active||G.showing){toast(t+' '+(p[0]||''),5500);return}openPanel();panel.append(E('h2',{class:'ph'},t),...p.map(s=>E('p',{class:'sub'},s)),E('button',{class:'btn pri',onclick:()=>{closePanel();updateGoal()}},b||'Continuar'))}
/* ---------- desenho dos amigos ---------- */
const otherCol=o=>MGCOL[(G.net==='g'?Math.max(0,(HST.people||[]).findIndex(p=>p.n===o.n)):Math.max(0,G.others.indexOf(o))+1)%4];
function drawOther(o,cx,cy){const x=o.x-cx,y=o.y-cy,c=otherCol(o);ctx.strokeStyle=c;ctx.globalAlpha=.8;ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(Math.round(x),y-.5,7,2.7,0,0,7);ctx.stroke();ctx.globalAlpha=1;drawPerson(x,y,o.dir,o.mv?Math.floor(o.st)%4:0,o,null,false,{pose:o.up>0?'up':''});pixText(ctx,o.n,x,y-21.5,5.8,c);
 const k=o.cid&&NET.cs.find(k=>k.cid===o.cid);if(k&&k.duel){ctx.fillStyle=INK;ctx.fillRect(x-14,y-34,28,5);ctx.fillStyle='#ffcf4a';ctx.fillRect(x-13,y-33,26*Math.min(1,k.duel.n/k.duel.goal),3)}}
