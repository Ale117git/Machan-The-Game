/* Jogar com amigos: sala com código (WebRTC). O anfitrião roda a partida; os outros mandam só os comandos.
   papel 'tela'     = joga pela internet, vendo o jogo no próprio aparelho
   papel 'controle' = o celular vira controle e o jogo aparece só na tela do anfitrião */
const NV=3,NID='machane-jogo-'+NV+'-',NABC='ABCDEFGHJKLMNPQRSTUVWXYZ',NKEYS=new Set(['up','down','left','right','a','b','t0','t1','t2','t3','g0','g1','g2']);
const libs={};const loadLib=f=>libs[f]||(libs[f]=new Promise((r,x)=>{const s=E('script',{src:f});s.onload=r;s.onerror=()=>{delete libs[f];x(new Error('lib'))};document.head.append(s)}));
const nsend=(c,o)=>{try{if(c&&c.open)c.send(JSON.stringify(o))}catch(e){}};
const cleanName=n=>String(n||'').replace(/[^\p{L}\p{N} ._-]/gu,'').trim().slice(0,10)||'Jogador';
const okCol=(c,d)=>/^#[0-9a-f]{6}$/i.test(c)?c:d;
const siteBase=()=>/^https?:$/.test(location.protocol)&&!/claude|anthropic/.test(location.hostname)?location.origin+location.pathname:'';
const myCard=()=>({n:cleanName(playerName()),ha:menuLook.ha,sk:menuLook.sk,sh:menuLook.sh,g:menuState.gender});
function netErr(e){const t=e&&e.type;return t==='peer-unavailable'?'Não achei essa sala. Confira o código, veja se a sala está aberta e se os dois têm a versão mais nova do jogo.':t==='browser-incompatible'?'Este navegador não consegue jogar online.':'Não consegui conectar. Veja a internet. Dentro do site do Claude a conexão é bloqueada: abra o jogo pela pasta ou pelo site dele.'}

/* ---------- telas ---------- */
function nPanel(title,...kids){openPanel();clearInterval(autoT);panel.append(E('h2',{class:'ph'},title),...kids.flat().filter(Boolean))}
const nBtn=(t,fn,pri)=>E('button',{class:'btn'+(pri?' pri':''),onclick:()=>{audioInit();fn()}},t);
function netMenu(code){audioInit();if(!NET.role&&!$('nm').value.trim()){needName(()=>netMenu(code));return}if(NET.role==='host'){netLobby();return}if(NET.role){netWait();return}
 const inp=E('input',{id:'cod',maxlength:'4',placeholder:'ABCD',autocomplete:'off',autocapitalize:'characters',spellcheck:'false','aria-label':'Código da sala'});inp.value=code||'';inp.oninput=()=>inp.value=inp.value.toUpperCase().replace(/[^A-Z]/g,'');
 const go=r=>{const c=inp.value.trim();if(c.length!==4){toastIn('O código tem 4 letras.');return}netJoin(c,r)};
 nPanel('Jogar com amigos',code?null:nBtn('Criar uma sala',netHost,true),E('div',{class:'ncode'},E('label',{for:'cod'},'Entrar numa sala: código'),inp),
  nBtn('Jogar nesta tela (online)',()=>go('tela'),!!code),nBtn('Usar este celular como controle',()=>go('controle'),!!code),E('p',{class:'sub',id:'nmsg'},'Você entra como '+playerName()+'.'),nBtn('Voltar',closePanel))}
function toastIn(s){const e=$('nmsg');if(e){e.textContent=s;e.classList.add('warn')}else toast(s,5000)}
function netHost(){nPanel('Criando a sala...',E('p',{class:'sub',id:'nmsg'},'Só um instante.'),nBtn('Cancelar',()=>{netQuit();netMenu()}));
 loadLib('lib/peerjs.min.js').then(()=>{let tries=0;const open=()=>{const code=[0,0,0,0].map(()=>pick([...NABC])).join(''),p=new Peer(NID+code,window.PEER_OPTS||{});NET.peer=p;NET.role='host';NET.code=code;NET.cs=[];
   p.on('open',()=>{if(NET.peer!==p)return;NET.up=true;netLobby()});p.on('connection',c=>netAccept(c));
   p.on('disconnected',()=>{if(NET.peer===p&&!p.destroyed)setTimeout(()=>{try{p.reconnect()}catch(e){}},1500)});
   p.on('error',e=>{if(NET.peer!==p)return;if(e.type==='unavailable-id'&&tries++<5){p.destroy();open();return}if(!NET.up){netQuit();netMenu();toastIn(netErr(e))}})};open()}).catch(()=>{netQuit();netMenu();toastIn(netErr())})}
const nPeople=()=>[...(NET.plays?[{...myCard(),n:cleanName(playerName()),how:'neste aparelho',host:true}]:[]),...NET.cs.filter(c=>c.ok).map(c=>({...c.card,how:c.role==='tela'?'online':'controle no celular',cid:c.cid}))];
function peopleList(l){return E('div',{class:'nlist'},[0,1,2,3].map(i=>{const p=l[i],cv_=E('canvas',{width:'40',height:'40'});if(p){const g=cv_.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(charSprite({sh:MGCOL[i],ha:p.ha,sk:p.sk,g:p.g},'d',0,''),4,3,20,20,0,0,40,40)}
  return E('div',{class:'np'+(p?'':' vago')},cv_,E('div',null,E('b',null,p?p.n:'Vaga livre'),E('span',null,p?p.how:'um bot joga no lugar')))}))}
function netLobby(){if(NET.role!=='host')return;if(NET.busy)return;const l=nPeople(),url=siteBase(),qr=E('div',{class:'nqr'});
 if(url)loadLib('lib/qrcode.js').then(()=>{const q=qrcode(0,'M');q.addData(url+'?sala='+NET.code);q.make();qr.innerHTML=q.createSvgTag({cellSize:4,margin:2,scalable:true})}).catch(()=>{});
 nPanel('Sala aberta',E('div',{class:'nroom'},E('div',null,E('span',{class:'sub'},'Código da sala'),E('div',{class:'nbig'},NET.code),E('p',{class:'sub'},url?'O amigo aponta a câmera para o quadrado, ou abre o jogo e digita o código.':'O amigo abre o jogo, toca em "Jogar com amigos" e digita o código.')),url?qr:null),
  peopleList(l),nBtn('Modo história: machané de 5 dias',storyStart,true),nBtn('Só o Peolá (5 minigames)',()=>netPlay(drawGames(5))),nBtn('Escolher um minigame',netPick),nBtn(NET.plays?'Eu jogo neste aparelho: sim':'Eu jogo neste aparelho: não, é só a tela',()=>{NET.plays=!NET.plays;netTell();netLobby()}),
  E('p',{class:'sub',id:'nmsg'},'Deixe esta aba aberta e na frente: é ela que roda a partida.'),nBtn('Fechar a sala',()=>{netQuit();netMenu()}))}
function netPick(){nPanel('Escolha um minigame',E('div',{class:'grid'},MG.order.map((id,i)=>nBtn((i+1)+'. '+MG.defs[id].nome,()=>netPlay([id])))),nBtn('Voltar',netLobby))}
function netWait(msg){nPanel(NET.me==='controle'?'Controle conectado':'Você está na sala '+NET.code,peopleList(NET.list),E('p',{class:'sub',id:'nmsg'},msg||'Esperando o anfitrião escolher o jogo.'),nBtn('Sair da sala',()=>{netQuit();netMenu()}))}

/* ---------- anfitrião ---------- */
function netAccept(c){const r={c,cid:'c'+Math.random().toString(36).slice(2,8),ok:false,card:null,role:'',x:0,y:0,h:{},rtt:.08,seen:performance.now()};
 c.on('data',s=>{let o;try{o=JSON.parse(s)}catch(e){return}if(!o||typeof o!=='object')return;r.seen=performance.now();
  if(o.k==='oi'){if(r.ok)return;if(o.v!==NV){nsend(c,{k:'nao',m:'O jogo do anfitrião é de outra versão. Atualizem os dois.'});return}
   if(nPeople().length>=4){nsend(c,{k:'nao',m:'A sala já está cheia (4 jogadores).'});return}
   r.role=o.r==='controle'?'controle':'tela';let n=cleanName(o.n),b=n,i=2;const used=new Set(nPeople().map(p=>p.n.toLowerCase()));while(used.has(n.toLowerCase()))n=b.slice(0,8)+' '+i++;
   r.card={n,ha:okCol(o.ha,'#3a2a1a'),sk:okCol(o.sk,'#f1c9a0'),sh:okCol(o.sh,'#378add'),g:o.g==='f'?'f':'m'};r.ok=true;NET.cs.push(r);nsend(c,{k:'ok',cid:r.cid,n,busy:NET.busy&&G.net!=='h'});sfx('coin');netTell();if(G.net==='h')storyAdd(r);else if(!NET.busy)netLobby();return}
  if(!r.ok)return;if(o.k==='eu'||o.k==='ac'){if(G.net==='h')storyFrom(r,o);return}
  if(o.k==='in'){r.x=clamp(+o.x||0,-1,1);r.y=clamp(+o.y||0,-1,1);r.h={};if(o.h)for(const k in o.h)if(NKEYS.has(k)&&o.h[k])r.h[k]=true}
  else if(o.k==='pr'&&G.net==='h'&&!MG.active){if(NKEYS.has(o.b))storyCtlPress(r,o.b)}
  else if(o.k==='pr'){const m=MG.match,p=m&&m.players.find(p=>p.cid===r.cid);if(p&&NKEYS.has(o.b)&&m.state==='play'&&!m.paused&&(p.q[o.b]||0)<4)press(p,o.b)}
  else if(o.k==='go'){const m=MG.match,s=MG.seq;if(r.role!=='controle')return;if(m&&(m.state==='intro'||m.state==='results')){if(m.age>.8)m.next()}else if(s&&s.final&&s.age>.8)mgClose(true)}
  else if(o.k==='po')r.rtt=r.rtt*.7+clamp((performance.now()-o.t)/1000,0,1)*.3});
 c.on('close',()=>netDrop(r));c.on('error',()=>netDrop(r))}
function netDrop(r){const i=NET.cs.indexOf(r);if(i<0)return;NET.cs.splice(i,1);try{r.c.close()}catch(e){}
 if(MG.seq)MG.seq.players.forEach(p=>{if(p.cid===r.cid){p.human=false;p.cid=null;p.bot=p.bot||{};MG.note={s:p.n+' saiu. Um bot continua no lugar.',t:performance.now()}}});
 if(MG.match&&MG.match.def.id==='relampago')MG.match.players.forEach(p=>{if(!p.human&&p.bot.win==null)p.bot={t:0,d:.6,win:true}});
 if(G.net==='h')storyDrop(r);netTell();if(!NET.busy)netLobby()}
function netTell(){const l=nPeople();NET.cs.forEach(c=>nsend(c.c,{k:'gente',l,busy:NET.busy}))}
function netPlay(ids,op){op=op||{};const l=nPeople();if(!l.length){toastIn('Falta alguém para jogar: espere um amigo entrar ou marque que você joga neste aparelho.');return}
 const r=l.map((p,i)=>({n:p.n,human:true,seat:p.cid?-1:0,ha:p.ha,sk:p.sk,g:p.g,cid:p.cid||null,view:p.cid&&NET.cs.find(c=>c.cid===p.cid).role==='tela'?p.cid:'h'}));
 shuffle(op.pool||BOTS).filter(b=>!r.some(o=>o.n.toLowerCase()===b.n.toLowerCase())).slice(0,4-r.length).forEach(b=>r.push({n:b.n,human:false,ha:b.ha,sk:b.sk,g:b.g}));
 closePanel();NET.busy=true;NET.sent=null;NET.q=[];NET.mref=null;NET.fin=false;MG.cap=true;
 mgRun(ids,r,res=>{MG.cap=false;NET.cs.forEach(c=>{nsend(c.c,{k:'fim'});c.ctl=''});if(op.done){op.done(res);return}NET.busy=false;netTell();netLobby()});
 const ps=MG.seq.players.map(p=>({n:p.n,human:p.human,ha:p.ha,sk:p.sk,g:p.g,view:p.view,id:p.id}));NET.cs.forEach(c=>nsend(c.c,{k:'jogo',ps,ids}))}
/* transforma o estado em texto: jogadores viram referência, funções ficam de fora */
function nEnc(v,ps,dep){if(typeof v==='number')return Math.round(v*1000)/1000;if(v===undefined||typeof v==='function')return null;if(v===null||typeof v!=='object')return v;const i=ps.indexOf(v);if(i>=0)return{$p:i};if(v instanceof Map||v instanceof Set||dep>7||typeof v.draw==='function')return null;
 if(Array.isArray(v))return v.map(x=>nEnc(x,ps,dep+1));const o={};for(const k in v)if(typeof v[k]!=='function')o[k]=nEnc(v[k],ps,dep+1);return o}
function nDec(v,ps){if(v===null||typeof v!=='object')return v;if(Array.isArray(v))return v.map(x=>nDec(x,ps));if(v.$p!==undefined)return ps[v.$p];const o={};for(const k in v)o[k]=nDec(v[k],ps);return o}
function nDiff(obj,cache,ps){let out=null;for(const k in obj){const s=JSON.stringify(nEnc(obj[k],ps,0));if(cache[k]!==s){cache[k]=s;(out=out||{})[k]=JSON.parse(s)}}return out}
/* chamado a cada quadro no anfitrião */
function netTick(t){if(NET.role!=='host'||!MG.seq)return;const s=MG.seq,m=MG.match,ps=s.players;
 ps.forEach(p=>{if(p.cid){const c=NET.cs.find(c=>c.cid===p.cid);p.lag=c?clamp(c.role==='tela'?c.rtt+.03:c.rtt/2,0,.25):0}});
 if(t-NET.last<32)return;NET.last=t;const screens=NET.cs.filter(c=>c.role==='tela');
 if(m&&screens.length){let o={k:'q'};if(NET.mref!==m){NET.mref=m;NET.sent={d:{},p:ps.map(()=>({})),h:{},pp:ps.map(()=>({}))};o.novo={id:m.def.id,i:m.index,n:m.total}}
  o.h=nDiff({state:m.state,paused:!!m.paused,rows:m.rows||null,totals:m.totals,lastBeep:m.lastBeep},NET.sent.h,ps);o.a=+m.age.toFixed(3);o.t=+m.t.toFixed(3);o.d=nDiff(m.d,NET.sent.d,ps);
  o.p=ps.map((p,i)=>nDiff(p.d||{},NET.sent.p[i],ps));o.pp=ps.map((p,i)=>nDiff({ax:p.ax,ay:p.ay,dir:p.dir,team:p.team,sh:p.sh,human:p.human},NET.sent.pp[i],ps));if(NET.q.length){o.e=NET.q}const txt_=JSON.stringify(o);NET.bytes=(NET.bytes||0)+txt_.length;screens.forEach(c=>{try{if(c.c.open)c.c.send(txt_)}catch(e){}})}
 NET.q=[];
 if(s.final&&!NET.fin){NET.fin=true;NET.cs.forEach(c=>nsend(c.c,{k:'final',totals:s.totals}))}
 /* o que cada celular-controle deve mostrar */
 NET.cs.forEach(c=>{if(c.role!=='controle')return;const p=ps.find(p=>p.cid===c.cid);if(!p)return;let u;if(s.final)u={st:'final'};else if(m){const d=m.def,b=CTL[d.id]||(typeof d.buttons==='function'?d.buttons(m,p):d.buttons)||[];u={st:m.paused?'pausa':m.state,id:d.id,nome:d.nome,b,joy:!!d.joy,col:p.color,n:p.n,pts:s.totals[p.id]}}if(!u)return;const j=JSON.stringify(u);if(j!==c.ctl){c.ctl=j;nsend(c.c,{k:'ctl',u})}})}
function netRead(p){const c=NET.cs.find(c=>c.cid===p.cid);if(!c){p.ax=p.ay=0;p.held={};return}p.held={...c.h};p.ax=c.x;p.ay=c.y;if(!p.ax&&!p.ay){p.ax=(c.h.right?1:0)-(c.h.left?1:0);p.ay=(c.h.down?1:0)-(c.h.up?1:0)}const d=Math.hypot(p.ax,p.ay);if(d>1){p.ax/=d;p.ay/=d}}
/* som, faísca e texto voador também vão para as telas dos amigos */
function buzz(p,n){const c=p&&p.cid&&NET.cs.find(c=>c.cid===p.cid);if(c&&c.role==='controle')nsend(c.c,{k:'vib',n})}
setInterval(()=>{const t=performance.now();if(NET.role==='host')NET.cs.slice().forEach(c=>{nsend(c.c,{k:'pi',t});if(t-c.seen>12000)netDrop(c)});else if(NET.role==='guest'&&NET.joined&&t-NET.seen>14000)netLost('A conexão com o anfitrião caiu.')},1500);

/* ---------- convidado ---------- */
function netJoin(code,role){nPanel('Entrando na sala '+code+'...',E('p',{class:'sub',id:'nmsg'},'Só um instante.'),nBtn('Cancelar',()=>{netQuit();netMenu(code)}));
 if(role==='controle'&&!fsEl()&&document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(()=>{});
 const bad=m=>{netQuit();netMenu(code);toastIn(m)};
 loadLib('lib/peerjs.min.js').then(()=>{const p=new Peer(window.PEER_OPTS||{});NET.peer=p;NET.role='guest';NET.me=role;NET.code=code;NET.joined=false;
  const to=setTimeout(()=>{if(NET.peer===p&&!NET.joined)bad('A conexão demorou demais. Algumas redes, como a da escola, bloqueiam: tente pela internet do celular.')},15000);
  p.on('error',e=>{if(NET.peer===p&&!NET.joined){clearTimeout(to);bad(netErr(e))}});
  p.on('open',()=>{const c=p.connect(NID+code,{reliable:true,serialization:'raw'});NET.conn=c;c.on('open',()=>nsend(c,{k:'oi',v:NV,r:role,...myCard()}));
   c.on('data',s=>{let o;try{o=JSON.parse(s)}catch(e){return}NET.seen=performance.now();if(o.k==='nao'){clearTimeout(to);bad(o.m)}else netGot(o,c,()=>clearTimeout(to))});c.on('close',()=>{if(NET.peer===p&&NET.joined)netLost('O anfitrião fechou a sala.')})})}).catch(()=>bad(netErr()))}
function netGot(o,c,okd){if(NET.me==='tela'&&storyGot(o))return;
 if(o.k==='ok'){okd();NET.name=o.n;NET.joined=true;NET.cid=o.cid;NET.busy=o.busy;sfx('coin');netWait(o.busy?'Tem uma partida acontecendo. Você entra na próxima.':'');return}
 if(o.k==='pi'){nsend(c,{k:'po',t:o.t});return}
 if(o.k==='gente'){NET.list=(o.l||[]).slice(0,4).map(p=>({...p,n:cleanName(p.n),ha:okCol(p.ha,'#3a2a1a'),sk:okCol(p.sk,'#f1c9a0'),how:String(p.how||'')}));NET.busy=o.busy;if(!MG.active&&$('ctl').hidden&&!G.net&&G.mode==='menu')netWait(o.busy?'Tem uma partida acontecendo. Você entra na próxima.':'');return}
 if(o.k==='ctl'&&NET.me==='controle'){ctlShow(o.u);return}
 if(o.k==='vib'){try{navigator.vibrate&&navigator.vibrate(o.n)}catch(e){}return}
 if(o.k==='fim'){if(NET.me==='controle'){$('ctl').hidden=true}else if(MG.guest)netCloseView();if(!G.net)netWait();return}
 if(NET.me!=='tela')return;
 if(o.k==='jogo'){if(!o.ps.some(p=>p.view===NET.cid))return;closePanel();MG.guest=true;MG.view=NET.cid;const ps=o.ps.map((p,i)=>{const q=mgPlayer({...p,ha:okCol(p.ha,'#3a2a1a'),sk:okCol(p.sk,'#f1c9a0'),seat:p.view===NET.cid?0:-1},i);q.d={};return q}),totals={};ps.forEach(p=>totals[p.id]=0);
  MG.seq={net:true,players:ps,totals,wins:{},ids:o.ids,i:0,age:0,final:false,done(){}};MG.match=null;mgKeys.clear();mgTouch.stick=null;mgTouch.buttons={};mgCv.hidden=false;mgFit();mgLast=0;cancelAnimationFrame(mgRaf);mgRaf=requestAnimationFrame(mgLoop);return}
 if(!MG.guest||!MG.seq)return;const s=MG.seq,ps=s.players;
 if(o.k==='final'){MG.match=null;s.totals=o.totals;s.final=true;s.age=0;return}
 if(o.k==='q'){let m=MG.match;if(o.novo){const def=MG.defs[o.novo.id];if(!def){netLost('Versões diferentes do jogo.');return}ps.forEach(p=>{p.d={};p.dir='d'});m=MG.match={net:true,def,players:ps,index:o.novo.i,total:o.novo.n,totals:s.totals,state:'intro',age:0,t:0,parts:[],pops:[],d:{},shake:0,next(){}}}
  if(!m)return;const old=m.state;if(o.h){const h=nDec(o.h,ps);if('paused' in h){h.held=h.paused;delete h.paused}Object.assign(m,h);if(h.totals)s.totals=h.totals}m.age=o.a;m.t=o.t;if(o.d)Object.assign(m.d,nDec(o.d,ps));
  o.p.forEach((q,i)=>{if(q)Object.assign(ps[i].d,nDec(q,ps))});o.pp.forEach((q,i)=>{if(q){if(ps[i].view===NET.cid)delete q.human;Object.assign(ps[i],q)}});if(m.def.hydrate)m.def.hydrate(m);
  if(m.state!==old){m.parts=[];if(m.state==='play'){mgKeys.clear();mgTouch.stick=null;mgTouch.buttons={}}}
  (o.e||[]).forEach(e=>{const[k,...a]=e;if(k==='s')sfx(a[0]);else if(k==='t')tone(...a);else if(k==='f')fx(m,...a);else if(k==='p')popText(m,...a);else if(k==='m')mgMusic(a[0]);else if(k==='q')setTempo(a[0]);else if(k==='k'&&m.def.markFx&&ps[a[0]])m.def.markFx(m,ps[a[0]],a[1])})}}
let lastIn='';
/* a cada quadro na tela do convidado: anima entre um pacote e outro e manda os comandos */
function netStep(m,dt){m.age+=dt;if(m.state==='play'&&!m.held)m.t+=dt;m.shake=Math.max(0,m.shake-dt*30);m.zoom=Math.max(0,(m.zoom||0)-dt*.35);
 m.parts.forEach(q=>{q.life-=dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=q.g*dt});m.parts=m.parts.filter(q=>q.life>0);m.pops.forEach(q=>{q.life-=dt;q.y-=50*dt});m.pops=m.pops.filter(q=>q.life>0);
 if(m.state==='results'&&m.age<4&&Math.random()<.5)m.parts.push({x:rnd(150,650),y:-10,vx:rnd(-30,30),vy:rnd(80,180),life:3,col:pick(['#4aa3ff','#f4b942','#fff']),g:40,s:rnd(6,11)});
 const p=m.players.find(local);if(!p)return;const ax=p.ax,ay=p.ay;if(m.state==='play'&&!m.paused)mgReadHumans(m);else{p.ax=p.ay=0;p.held={}}
 const o={k:'in',x:Math.round(p.ax*20)/20,y:Math.round(p.ay*20)/20,h:p.held},j=JSON.stringify(o);if(j!==lastIn){lastIn=j;nsend(NET.conn,o)}p.ax=ax;p.ay=ay}
function netPress(k){nsend(NET.conn,{k:'pr',b:k})}
function netCloseView(){MG.guest=false;MG.view='h';mgClose(false);lastIn=''}
function netLost(msg){netQuit();netMenu();toastIn(msg)}
function netQuit(){const p=NET.peer;NET.cs.forEach(c=>nsend(c.c,{k:'fim'}));const host=NET.role==='host';NET.peer=null;NET.role=null;NET.conn=null;NET.cs=[];NET.joined=false;NET.up=false;NET.busy=false;MG.cap=false;$('ctl').hidden=true;if(MG.guest)netCloseView();else if(host&&MG.seq)mgClose(false);if(G.net){G.net=null;closePanel();toMenu()}if(p)setTimeout(()=>{try{p.destroy()}catch(e){}},150)}

/* ---------- celular como controle ---------- */
const CTL={memoria:[{k:'up',label:'●',c:'#e24b4a'},{k:'right',label:'■',c:'#3f7fe0'},{k:'down',label:'▲',c:'#3fbf5a'},{k:'left',label:'★',c:'#f4b942'}],
 garrafas:[{k:'left',label:'◀'},{k:'right',label:'▶'},{k:'a',label:'TROCAR'},{k:'b',label:'PRONTO'}],batata:[{k:'left',label:'◀'},{k:'right',label:'▶'},{k:'a',label:'PASSAR'}]};
const CT={x:0,y:0,h:{},id:null};let ctlKey='';
function ctlSend(){nsend(NET.conn,{k:'in',x:CT.x,y:CT.y,h:CT.h})}
function ctlShow(u){const el=$('ctl');if(el.hidden){el.hidden=false;closePanel();if(navigator.wakeLock)navigator.wakeLock.request('screen').catch(()=>{})}
 el.style.setProperty('--pc',okCol(u.col,'#f4b942'));const play=u.st==='play'||u.st==='count',key=JSON.stringify([play,u.id,u.b,u.joy,u.n]);$('ctlInfo').textContent=u.st==='final'?'Ranking final na tela!':(u.n||'')+'  ·  '+(u.nome||'')+(u.st==='pausa'?'  ·  pausa':'');
 if(key===ctlKey&&play)return;ctlKey=key;CT.x=CT.y=0;CT.h={};CT.id=null;ctlSend();const pad=$('ctlPad');pad.replaceChildren();
 if(!play){pad.append(E('div',{class:'cmsg'},u.st==='intro'?'Leia as regras na tela grande.':u.st==='results'?'Veja o resultado na tela grande.':u.st==='final'?'Fim do Peolá!':'Aguarde...'));if(['intro','results','final'].includes(u.st))pad.append(E('button',{class:'cbtn go',onclick:()=>nsend(NET.conn,{k:'go'})},u.st==='intro'?'Começar':'Continuar'));return}
 if(u.joy){const j=E('div',{class:'cjoy'},E('div',{class:'cbase'},E('div',{class:'cknob'}))),base=j.firstChild,knob=base.firstChild;
  const mv=e=>{const r=base.getBoundingClientRect(),R=r.width*.36;let x=(e.clientX-CT.ox)/R,y=(e.clientY-CT.oy)/R;const d=Math.hypot(x,y);if(d>1){x/=d;y/=d}knob.style.transform='translate('+x*R+'px,'+y*R+'px)';x=d<.2?0:Math.round(x*12)/12;y=d<.2?0:Math.round(y*12)/12;if(x!==CT.x||y!==CT.y){CT.x=x;CT.y=y;ctlSend()}};
  const up=e=>{if(e.pointerId!==CT.id)return;CT.id=null;CT.x=CT.y=0;knob.style.transform='';ctlSend()};
  j.addEventListener('pointerdown',e=>{e.preventDefault();if(CT.id!=null)return;CT.id=e.pointerId;try{j.setPointerCapture(e.pointerId)}catch(_){}const r=base.getBoundingClientRect(),inn=Math.hypot(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2)<r.width*.6;CT.ox=inn?r.left+r.width/2:e.clientX;CT.oy=inn?r.top+r.height/2:e.clientY;mv(e)});j.addEventListener('pointermove',e=>{if(e.pointerId===CT.id)mv(e)});j.addEventListener('pointerup',up);j.addEventListener('pointercancel',up);pad.append(j)}
 const dirs=u.b.every(b=>['up','down','left','right'].includes(b.k)),box_=E('div',{class:'cbtns'+(dirs?' cross':'')+(u.joy?'':' wide')});
 u.b.forEach(b=>{const e=E('button',{class:'cbtn k-'+b.k,'aria-label':b.label},b.label);if(b.c)e.style.setProperty('--bc',okCol(b.c,'#f4b942'));
  e.addEventListener('pointerdown',v=>{v.preventDefault();try{e.setPointerCapture(v.pointerId)}catch(_){}e.classList.add('on');CT.h[b.k]=true;nsend(NET.conn,{k:'pr',b:b.k});ctlSend();try{navigator.vibrate&&navigator.vibrate(12)}catch(_){}});
  const off=()=>{e.classList.remove('on');if(CT.h[b.k]){delete CT.h[b.k];ctlSend()}};e.addEventListener('pointerup',off);e.addEventListener('pointercancel',off);e.addEventListener('contextmenu',v=>v.preventDefault());box_.append(e)});if(u.b.length)pad.append(box_)}
document.body.append(E('div',{id:'ctl',hidden:''},E('div',{class:'ctop'},E('span',{id:'ctlInfo'}),E('button',{class:'btn',onclick:()=>{if(NET.quitAsk&&performance.now()-NET.quitAsk<2500){netQuit();netMenu()}else{NET.quitAsk=performance.now();$('ctlInfo').textContent='Toque em Sair de novo para confirmar'}}},'Sair')),E('div',{id:'ctlPad'})));
$('withFriends').onclick=()=>netMenu();
addEventListener('beforeunload',()=>{try{NET.peer&&NET.peer.destroy()}catch(e){}});
/* link com ?sala=ABCD já abre a tela de entrar */
(function(){const c=(new URLSearchParams(location.search).get('sala')||'').toUpperCase().replace(/[^A-Z]/g,'').slice(0,4);if(c.length===4)setTimeout(()=>netMenu(c),300)})();
