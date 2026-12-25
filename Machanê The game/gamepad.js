/* Controle (Xbox e compatíveis, via Gamepad API) e tela cheia */
const PAD={used:false,x:0,y:0,prev:{},rep:{},focus:null};
/* ---------- tela cheia ---------- */
const fsEl=()=>document.fullscreenElement||document.webkitFullscreenElement;
function fsNote(){const s='A tela cheia foi bloqueada. Clique ou toque no botão "Tela cheia" (o controle não basta para o navegador). No iPhone ela não existe.';
 if(MG.active){MG.note={s:'Clique ou toque em "Tela" para a tela cheia',t:performance.now()}}else toast(s,5500)}
function toggleFull(){const d=document,el=d.documentElement;
 try{if(fsEl()){(d.exitFullscreen||d.webkitExitFullscreen).call(d);return}
  const f=el.requestFullscreen||el.webkitRequestFullscreen;if(!f){fsNote();return}const r=f.call(el);if(r&&r.catch)r.catch(fsNote)}catch(e){fsNote()}}
['fullscreenchange','webkitfullscreenchange'].forEach(ev=>document.addEventListener(ev,()=>setTimeout(()=>{fit();mgFit()},80)));

/* ---------- leitura ----------
   Proteções: ignora aparelhos que não são controle; o que já chega apertado/torto é bloqueado até soltar;
   um aperto precisa durar um instante; Start e View precisam ser segurados; o controle só vale depois de um A. */
const PADKEY='machane-controle';
const PADCFG=(()=>{try{return Object.assign({off:false,stick:true,maps:{}},JSON.parse(localStorage.getItem(PADKEY)||'{}'))}catch(e){return{off:false,stick:true,maps:{}}}})();
function padSave(){try{localStorage.setItem(PADKEY,JSON.stringify(PADCFG))}catch(e){}}
const PADDEF={A:{b:0},B:{b:1},X:{b:2},Y:{b:3},LT:{b:6},RT:{b:7},view:{b:8},start:{b:9},up:{b:12},down:{b:13},left:{b:14},right:{b:15}};
const PADRAW={}; /* por controle: memória de repouso, tempo de aperto e estado filtrado */
function padRawList(){try{return[...(navigator.getGamepads?navigator.getGamepads():[])].filter(g=>g&&g.connected&&g.buttons.length>=8&&g.axes.length>=2&&!/keyboard|teclado|mouse|touch|sensor|accel|gyro|consumer|system control/i.test(g.id))}catch(e){return[]}}
const btnDown=(g,i)=>!!(g.buttons[i]&&(g.buttons[i].pressed||g.buttons[i].value>.6));
function padMem(g){let r=PADRAW[g.index];if(r&&r.id===g.id)return r;
 r=PADRAW[g.index]={id:g.id,armed:false,since:{},stuck:{},tilt:[0,1].map(i=>Math.abs(g.axes[i]||0)>.3),ax:[0,0],st:null};
 g.buttons.forEach((_,i)=>{if(btnDown(g,i))r.stuck['b'+i]=true});return r}
function padRead(g,now){const r=padMem(g),map=PADCFG.maps[g.id]||PADDEF,s={};
 for(const n in PADDEF){const m=map[n];let d=false,k='';
  if(m&&m.b!=null){k='b'+m.b;d=btnDown(g,m.b)}else if(m&&m.a!=null){k='a'+m.a+':'+m.v;d=Math.abs((g.axes[m.a]||0)-m.v)<.2}
  if(!d){delete r.stuck[k];delete r.since[n];s[n]=false;continue}
  if(r.stuck[k]){s[n]=false;continue}
  if(!r.since[n])r.since[n]=now;const t=now-r.since[n];s[n]=t>=((n==='start'||n==='view')?350:35)}
 /* analógico: zona morta grande, com folga para não tremer na borda */
 [0,1].forEach(i=>{let v=g.axes[i]||0;if(r.tilt[i]){if(Math.abs(v)<.25)r.tilt[i]=false;v=0}
  if(!PADCFG.stick)v=0;r.ax[i]=Math.abs(v)>(r.ax[i]?.35:.5)?v:0});
 if(!r.armed){if(s.A)r.wasA=true;else if(r.wasA){r.armed=true;toast('Controle ligado',2000)}}
 const x=r.ax[0],y=r.ax[1];
 r.st={x:s.left?-1:s.right?1:x,y:s.up?-1:s.down?1:y,A:s.A,B:s.B,X:s.X,Y:s.Y,LT:s.LT,RT:s.RT,view:s.view,start:s.start,
  up:s.up||y<-.6,down:s.down||y>.6,left:s.left||x<-.6,right:s.right||x>.6};
 return r.st}
/* só conta controle que já foi ligado com A */
function padList(){return PADCFG.off?[]:padRawList().filter(g=>PADRAW[g.index]&&PADRAW[g.index].armed&&PADRAW[g.index].id===g.id)}
function padState(g){return PADRAW[g.index].st}
addEventListener('gamepaddisconnected',e=>delete PADRAW[e.gamepad.index]);
/* nos jogos de setas, Y/B/A/X também valem como cima/direita/baixo/esquerda */
const FACE_GAMES=['ritmo','memoria','ponte'];
function padKeys(m,s){const face=FACE_GAMES.includes(m.def.id);
 return{up:s.up||(face&&s.Y),down:s.down||(face&&s.A),left:s.left||(face&&s.X),right:s.right||(face&&s.B),a:!face&&(s.A||s.RT),b:!face&&(s.X||s.B)}}
/* o controle N comanda o jogador real N; com um só jogador, qualquer controle serve */
function padsOf(m,p){const all=padList(),humans=m.players.filter(local).length;return humans===1?all:all.filter((g,i)=>i===p.seat)}
function padMerge(m,p,held){padsOf(m,p).forEach(g=>{const s=padState(g),k=padKeys(m,s);for(const n in k)if(k[n])held[n]=true;if(s.x||s.y){p.ax=s.x;p.ay=s.y}})}

/* ---------- navegação nos menus ---------- */
function padScope(){if(!panel.hidden)return[panel];if(!$('menu').hidden)return[$('menu')];const b=$('board');if(b&&!b.hidden)return[$('bbtns'),b];return[]}
function padItems(){const out=[];padScope().forEach(c=>c.querySelectorAll('button,input').forEach(e=>{if(!e.disabled&&e.getClientRects().length&&!out.includes(e))out.push(e)}));return out}
function padSetFocus(e){if(PAD.focus)PAD.focus.classList.remove('gpfocus');PAD.focus=e;if(e){e.classList.add('gpfocus');e.scrollIntoView({block:'nearest',inline:'nearest'})}}
function padEnsure(){const l=padItems();if(!l.includes(PAD.focus))padSetFocus(l.find(e=>e.classList.contains('pri'))||l[0]||null);return l}
function padMove(dir){const l=padEnsure(),f=PAD.focus;if(!f)return;
 if(f.type==='range'&&(dir==='left'||dir==='right')){f.value=+f.value+(dir==='right'?1:-1);f.dispatchEvent(new Event('input',{bubbles:true}));return}
 const c=e=>{const r=e.getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2]},[ax,ay]=c(f);let best=null,bs=1e9;
 l.forEach(e=>{if(e===f)return;const[x,y]=c(e),dx=x-ax,dy=y-ay;const main=dir==='left'?-dx:dir==='right'?dx:dir==='up'?-dy:dy,side=(dir==='left'||dir==='right')?Math.abs(dy):Math.abs(dx);
  if(main<4)return;const s=main+side*2.2;if(s<bs){bs=s;best=e}});
 if(best){padSetFocus(best);sfx('tick')}}
function padClick(){padEnsure();const f=PAD.focus;if(!f)return;if(f.id==='nm'){padKeyboard();return}if(f.type==='range')return;audioInit();f.click()}
function padBack(){if(panel.hidden){if(!$('menu').hidden&&!$('opts').hidden)$('closeOpts').click();return}const b=[...panel.querySelectorAll('button')].find(e=>/^(Voltar|Cancelar|Sair|Fechar|Deixar|Agora não|Passar|Continuar jogando|Pronto)/.test(e.textContent));if(b)b.click()}
/* teclado na tela para escrever o nome sem largar o controle */
function padKeyboard(cb){const nm=$('nm');openPanel();const show=E('div',{class:'count'},nm.value||'_');const up=()=>show.textContent=nm.value||'_';
 const key=(t,fn)=>E('button',{class:'btn',onclick:()=>{fn();up()}},t);
 panel.append(E('h2',{class:'ph'},'Seu nome'),show,E('div',{class:'kbd'},[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map(ch=>key(ch,()=>{if(nm.value.length<10)nm.value+=nm.value?ch.toLowerCase():ch})),
  key('Espaço',()=>{if(nm.value&&nm.value.length<10)nm.value+=' '}),key('Apagar',()=>nm.value=nm.value.slice(0,-1))),
  E('button',{class:'btn pri',onclick:()=>{if(cb&&!nm.value.trim())return;nm.dispatchEvent(new Event('input'));closePanel();G.paused=true;if(cb)cb()}},'Pronto'));padSetFocus(panel.querySelector('.kbd button'))}
/* menu do botão Menu (Start) durante o mundo ou o tabuleiro */
function padMenu(){openPanel();panel.append(E('h2',{class:'ph'},'Pausa'),E('button',{class:'btn pri',onclick:closePanel},'Continuar jogando'),
 E('button',{class:'btn',onclick:()=>{$('bSound').click()}},'Som ligado/desligado'),E('button',{class:'btn',onclick:toggleFull},'Tela cheia'),E('button',{class:'btn',onclick:()=>padConfig(padMenu)},'Controle'),
 E('button',{class:'btn',onclick:()=>{closePanel();if(B.on)boardExit();else storyLeave()}},G.net==='g'?'Sair da sala':G.net==='h'?'Encerrar para todos':'Voltar ao menu principal'))}

/* ---------- tela "Controle": ligar/desligar, analógico, configurar botões e ver o que chega ---------- */
const WIZ=[['A','A (embaixo)'],['B','B (direita)'],['X','X (esquerda)'],['Y','Y (em cima)'],['up','setinha para CIMA'],['down','setinha para BAIXO'],['left','setinha para ESQUERDA'],['right','setinha para DIREITA'],['start','Start (botão Menu)'],['view','View (dois quadradinhos)'],['RT','gatilho direito (RT)']];
let PADWIZ=null,PADLIVE=null;
function padRawText(){const l=padRawList();if(!l.length)return'Nenhum controle encontrado. Ligue o controle e aperte um botão.';
 return l.map(g=>{const b=g.buttons.map((_,i)=>btnDown(g,i)?i:null).filter(v=>v!==null),a=[...g.axes].map(v=>v.toFixed(1));
  return g.id.slice(0,40)+' ('+(g.mapping||'sem padrão')+') | botões: '+(b.join(' ')||'nenhum')+' | eixos: '+a.join(' ')}).join('\n')}
function padConfig(back){PADWIZ=null;openPanel();const live=E('pre',{class:'padlive'},padRawText());PADLIVE=live;
 const again=()=>padConfig(back);
 panel.append(E('h2',{class:'ph'},'Controle'),E('p',{},'Aperte A no controle para ligar. Se os botões saírem trocados, use "Configurar botões".'),
  E('button',{class:'btn pri',onclick:()=>{closePanel();if(back)back()}},'Voltar'),
  E('button',{class:'btn',onclick:()=>{PADCFG.off=!PADCFG.off;padSave();padUse(false);again()}},'Controle: '+(PADCFG.off?'desligado':'ligado')),
  E('button',{class:'btn',onclick:()=>{PADCFG.stick=!PADCFG.stick;padSave();again()}},'Analógico: '+(PADCFG.stick?'ligado':'desligado (só setinhas)')),
  E('button',{class:'btn',onclick:()=>padWizard(back)},'Configurar botões'),
  E('button',{class:'btn',onclick:()=>{PADCFG.maps={};padSave();again()}},'Restaurar padrão'),live)}
function padWizard(back){const g=padRawList()[0];if(!g){toast('Aperte um botão do controle e tente de novo',2500);return}
 openPanel();const txt=E('div',{class:'count'},''),sub=E('p',{},'');PADLIVE=E('pre',{class:'padlive'},'');
 const w=PADWIZ={id:g.id,i:0,map:{},wait:true,rest:null,hold:null,t:0,back,txt,sub};
 panel.append(E('h2',{class:'ph'},'Configurar botões'),txt,sub,E('button',{class:'btn',onclick:()=>padWizStep(null)},'Pular este'),E('button',{class:'btn',onclick:()=>padConfig(back)},'Cancelar'),PADLIVE);padWizText()}
function padWizText(){const w=PADWIZ;w.txt.textContent='Aperte: '+WIZ[w.i][1];w.sub.textContent=(w.i+1)+' de '+WIZ.length+'. Aperte e solte, uma vez.'}
function padWizStep(src){const w=PADWIZ;if(!w)return;if(src)w.map[WIZ[w.i][0]]=src;w.i++;w.wait=true;w.hold=null;
 if(w.i<WIZ.length){padWizText();return}
 if(w.map.A){PADCFG.maps[w.id]=Object.assign({},PADDEF,w.map);padSave();Object.values(PADRAW).forEach(r=>{r.since={};r.stuck={}});toast('Botões salvos',2000)}else toast('O botão A não foi marcado. Nada mudou.',3000);
 padConfig(w.back)}
function padWizFrame(now){const w=PADWIZ,g=padRawList().find(q=>q.id===w.id);if(!g)return;
 if(panel.hidden||!panel.contains(w.txt)){PADWIZ=null;return}
 if(!w.rest){w.rest={a:[...g.axes],b:g.buttons.map((_,i)=>btnDown(g,i))};return}
 let src=null;g.buttons.forEach((_,i)=>{if(!src&&btnDown(g,i)&&!w.rest.b[i])src={b:i}});
 /* algumas ligações mandam as setinhas como "eixo" em vez de botão */
 if(!src)for(let i=2;i<g.axes.length;i++){const v=g.axes[i];if(Math.abs(v-w.rest.a[i])>.5&&Math.abs(v)<=1.01&&Math.abs(v)>.1){src={a:i,v:Math.round(v*100)/100};break}}
 if(!src&&['up','down','left','right'].includes(WIZ[w.i][0]))for(let i=0;i<2;i++){const v=g.axes[i];if(Math.abs(v)>.9&&Math.abs(w.rest.a[i])<.3){src={a:i,v:Math.sign(v)};break}}
 if(w.wait){if(!src)w.wait=false;return}
 if(src){const k=JSON.stringify(src);if(w.hold!==k){w.hold=k;w.t=now}else if(now-w.t>120)padWizStep(src)}else w.hold=null}
/* setas do teclado também navegam nos menus */
addEventListener('keydown',e=>{const d={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right'}[e.key];if(!d||MG.active||!padScope().length)return;
 const t=e.target;if(t&&t.tagName==='INPUT'&&(d==='left'||d==='right'))return;e.preventDefault();if(t&&t.blur)t.blur();padMove(d)});

/* ---------- laço ---------- */
function padHit(now,id,down){const k=id,was=PAD.prev[k];PAD.prev[k]=down;if(!down)return false;if(!was){PAD.rep[k]=now+380;return true}if(now>PAD.rep[k]){PAD.rep[k]=now+140;return 'rep'}return false}
function padUse(on){if(PAD.used===on)return;PAD.used=on;document.body.classList.toggle('gamepad',on);if(!on)padSetFocus(null)}
function padFrame(now){requestAnimationFrame(padFrame);PAD.x=0;PAD.y=0;
 if(PADLIVE&&PADLIVE.isConnected){const t=padRawText();if(PADLIVE.textContent!==t)PADLIVE.textContent=t}
 if(PADWIZ){padWizFrame(now);return}
 if(!PADCFG.off)padRawList().forEach(g=>padRead(g,now));
 const list=padList();if(!list.length){if(PAD.used)padUse(false);return}
 list.forEach((g,i)=>{const s=padState(g),h={};['A','B','X','Y','view','start','up','down','left','right','RT'].forEach(n=>h[n]=padHit(now,i+n,s[n]));
  if(Object.values(h).some(Boolean)||s.x||s.y){padUse(true);audioInit()}
  if(MG.active){padMatch(g,i,s,h);return}
  const inMenu=padScope().length;
  if(inMenu){const tap=panel.querySelector('.tapbtn');if(tap&&!panel.hidden){if(h.A===true)tap.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));return}
   ['up','down','left','right'].forEach(d=>{if(h[d])padMove(d)});if(h.A===true)padClick();else if(h.B===true)padBack();else if(h.start===true&&B.on&&panel.hidden)padMenu();else if(PAD.used)padEnsure();return}
  padSetFocus(null);if(G.mode!=='play')return;PAD.x=s.x;PAD.y=s.y;
  if(h.A===true)act();else if(h.start===true)padMenu();else if(h.view===true||h.Y===true)$('bScore').click()})}
function padMatch(g,i,s,h){const q=MG.seq,m=MG.match,ok=h.A===true||h.start===true;
 if(q.final){if(ok&&q.age>.8&&!MG.guest)mgClose(true);return}if(!m)return;
 if(m.paused){if(h.left||h.right||h.up||h.down){m.sel=(m.sel+((h.right||h.down)?1:3))%4;sfx('tick')}
  if(h.start===true||h.B===true)mgPause(m,false);else if(h.A===true)mgPauseChoose(m,m.sel);return}
 if(h.view===true||(h.start===true&&(m.state==='play'||m.state==='count'))){mgPause(m,true);return}
 if(m.state==='intro'||m.state==='results'){if(ok&&m.age>.6)m.next();return}
 if(m.state!=='play')return;
 const humans=m.players.filter(local),p=humans.length===1?humans[0]:humans.find(p=>p.seat===i);if(!p)return;
 /* apertos novos (sem repetição automática: segurar não conta como tocar várias vezes) */
 const k=padKeys(m,s),kp=PAD.prev['k'+i]||{};for(const n in k)if(k[n]&&!kp[n])press(p,n);PAD.prev['k'+i]=k}
function mgPause(m,on){m.paused=on;m.sel=0;mgMusic(on||m.state!=='play'?null:m.def.tune)}
function mgPauseChoose(m,n){if(n===0)mgPause(m,false);else if(n===1){muted=!muted;volApply()}else if(n===2)toggleFull();else mgAbort()}
function padStartLoop(){document.querySelector('#topbtns').append(E('button',{class:'chip btnc',id:'bMenu',onclick:()=>{if(G.mode==='play'&&!G.panelOpen&&!G.trans&&!G.showing)padMenu()}},'Menu'),E('button',{class:'chip btnc',id:'bFull',onclick:toggleFull},'Tela cheia'));
 $('menuFull').onclick=toggleFull;$('menuPad').onclick=()=>padConfig();
 addEventListener('pointerdown',e=>{if(e.isTrusted)padUse(false)},true);requestAnimationFrame(padFrame)}
padStartLoop();
/* tudo carregado: começa o jogo */
lastT=performance.now();requestAnimationFrame(loop);
