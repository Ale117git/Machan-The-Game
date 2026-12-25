/* Modo Tabuleiro (teste): 4 hanichim, dados, medalhas e um minijogo por rodada */
const BOARD_PTS=[
 [25,9],[25,12.5],[25,16.5],[25,20],[24,24],
 [28,22.5],[33,22.5],[38,22.5],[43,25],[43,30],[40,35],[34,35.5],[29,35.5],[25,38],
 [22,43],[22,48],[21.5,54],[17,55],[12.5,55],[9.8,51],[9.8,47],[10.5,43],[11,39],[11.5,35],[12,31],[12,27],
 [11.8,23.5],[10,17.5],[10.5,14],[14.5,14],[18.5,14],[22,13.5],
 [20,26],[16,27],[18,43],[14,43]];
const BN=BOARD_PTS.map((p,i)=>({i,x:p[0]*T,y:p[1]*T,next:[],type:'moeda'}));
(function(){
 for(let i=0;i<31;i++)BN[i].next=[i+1]; BN[31].next=[1]; BN[0].next=[1];
 BN[4].next=[5,32];BN[32].next=[33];BN[33].next=[25];
 BN[13].next=[14,34];BN[34].next=[35];BN[35].next=[21];
 const set=(t,l)=>l.forEach(i=>BN[i].type=t);
 set('vazio',[0,1,4,13]);set('perde',[7,15,23,31,33]);set('piscina',[28,9]);
 set('galo',[17,11,35]);set('quarto',[25,21]);set('loja',[2,30]);
})();
const SPACE={vazio:['#d8d2c0',''],moeda:['#4a90d9','Moedas'],perde:['#e04b3a','Inspeção'],piscina:['#40c4e0','Piscina'],galo:['#f4b942','Galo'],quarto:['#b266d9','Quarto'],loja:['#58b24a','Refeitório']};
const FORK={5:'Campo (volta longa)',32:'Atalho pelo Peolá',14:'Galinheiro (volta longa)',34:'Atalho pelo palco'};
const B={on:false,run:0,players:[],round:0,rounds:5,medal:0,turn:-1,cam:{x:0,y:0},games:[],attack:0};
const bsleep=(ms,run)=>new Promise(r=>setTimeout(()=>{if(run===B.run)r()},ms));

function bUI(){let el=$('board');if(el)return el;
 el=E('div',{id:'board'},E('div',{id:'bcards'}),E('button',{class:'chip btnc',id:'bexit',onclick:boardExit},'Sair'),E('div',{id:'bmsg',class:'chip'}),E('div',{id:'bbtns'}));
 $('stage').append(el);return el}
function bMsg(s){$('bmsg').textContent=s}
function bCards(){$('bcards').replaceChildren(...B.players.map((p,i)=>E('div',{class:'chip bcard'+(i===B.turn?' on':''),style:'border-left:4px solid '+p.sh},
 E('b',null,p.n),E('span',null,p.medals+' medalha'+(p.medals===1?'':'s')),E('span',null,p.coins+' moedas'+(p.double?' · 2x':'')))))}
function bAsk(title,text,opts){return new Promise(res=>{openPanel();clearInterval(autoT);
 panel.append(E('h2',{class:'ph'},title),E('p',{class:'sub'},text),...opts.map(o=>E('button',{class:'btn'+(o[2]?' pri':''),onclick:()=>{closePanel();res(o[1])}},o[0])))})}
function bButtons(list){return new Promise(res=>{$('bbtns').replaceChildren(...list.map(o=>E('button',{class:'btn'+(o[2]?' pri':''),onclick:()=>{$('bbtns').replaceChildren();res(o[1])}},o[0])))})}

function moveMedal(){const busy=new Set(B.players.map(p=>p.node));
 let c=BN.filter(n=>n.i!==B.medal&&n.i>1&&!busy.has(n.i));B.medal=pick(c).i}

function boardStart(){if(!$('nm').value.trim()){needName(boardStart);return}
 audioInit();const run=++B.run;
 const name=playerName();
 G.name=name;G.gender=menuState.gender;G.mode='play';G.scene='board';G.t=G.dayLen*3/24;G.paused=false;G.history=[];G.scores={};
 B.players=mgRoster(humanCount(),name).map((p,i)=>({...p,me:p.human,node:0,x:BN[0].x+(i-1.5)*7,y:BN[0].y,coins:10,medals:0,double:false,wins:0,tx:null,ty:null}));
 B.on=true;B.round=0;B.turn=-1;B.medal=0;moveMedal();B.games=shuffle(MG.order);B.attack=pick([2,3,4]);B.cam={x:BN[0].x,y:BN[0].y};
 $('menu').hidden=true;$('menu').style.display='none';$('hud').hidden=true;$('topbtns').hidden=true;$('toast').hidden=true;
 applyDeviceMode();$('controls').hidden=true;bUI().hidden=false;bCards();$('bbtns').replaceChildren();
 boardLoop(run);
}
function boardExit(){B.run++;B.on=false;clearInterval(autoT);closePanel();$('board').hidden=true;toMenu()}

async function boardLoop(run){
 await bAsk('Tabuleiro do machané','Junte moedas e compre medalhas no ponto marcado. Cada uma custa 20 moedas. No fim de cada rodada tem um minijogo do Peolá. São '+B.rounds+' rodadas.',[['Começar',1,true]]);
 for(B.round=1;B.round<=B.rounds;B.round++){
  G.t=G.dayLen*[3,6,9.5,12.2,15][B.round-1]/24; /* o dia passa junto com as rodadas */
  for(let i=0;i<B.players.length;i++){B.turn=i;bCards();await boardTurn(B.players[i],run);if(run!==B.run)return}
  B.turn=-1;bCards();
  await boardMini(run);
  if(B.round===B.attack)await boardAttack(run);
  else if(B.round%2===0&&B.round<B.rounds)await boardNight(run);
 }
 boardEnd(run);
}

async function boardTurn(p,run){
 bMsg('Rodada '+B.round+' de '+B.rounds+' · vez de '+p.n);
 let kind;
 if(p.me)kind=await bButtons([['Dado normal (1 a 6)','n',true],['Dado arriscado (0 a 10)','r']]);
 else{await bsleep(700,run);kind=Math.random()<.3?'r':'n'}
 const roll=()=>kind==='n'?1+(Math.random()*6|0):pick([0,0,3,6,8,10]);
 let n=roll();if(p.double){n+=roll();p.double=false}
 sfx('tap');bMsg(p.n+' tirou '+n);await bsleep(800,run);
 for(let s=n;s>0;s--){
  const opts=BN[p.node].next;let to=opts[0];
  if(opts.length>1){
   if(p.me){bMsg('Qual caminho? Faltam '+s);to=await bButtons(opts.map(o=>[FORK[o],o]))}
   else to=medalDist(opts[0])<=medalDist(opts[1])?opts[0]:opts[1];
  }
  await boardStep(p,to,run);
  bMsg(p.n+' andando · faltam '+(s-1));
  if(p.node===B.medal)await boardBuy(p,run);
 }
 if(n>0)await boardSpace(p,run);
 bCards();await bsleep(600,run);
}
function medalDist(from){const q=[[from,0]],seen=new Set();while(q.length){const[i,d]=q.shift();if(i===B.medal)return d;if(seen.has(i))continue;seen.add(i);BN[i].next.forEach(j=>q.push([j,d+1]))}return 999}
function boardStep(p,to,run){p.node=to;p.tx=BN[to].x;p.ty=BN[to].y;return new Promise(r=>{p.done=()=>{if(run===B.run)r()}})}
async function boardBuy(p,run){
 if(p.coins<20){bMsg(p.n+' passou pela medalha, mas não tem 20 moedas');await bsleep(900,run);return}
 const yes=p.me?await bAsk('Medalha','Comprar por 20 moedas?',[['Comprar',true,true],['Agora não',false]]):true;
 if(!yes)return;
 p.coins-=20;p.medals++;sfx('win');moveMedal();bCards();bMsg(p.n+' ganhou uma medalha! Ela mudou de lugar.');await bsleep(1400,run);
}
function coins(p,v){p.coins=Math.max(0,p.coins+v);bCards()}
async function boardSpace(p,run){
 const t=BN[p.node].type;let msg='';
 if(t==='moeda'){coins(p,3);msg=p.n+' achou 3 moedas';sfx('ok')}
 else if(t==='perde'){coins(p,-3);msg='Inspeção dos madrichim: '+p.n+' perdeu 3 moedas';sfx('bad')}
 else if(t==='piscina'){for(let k=0;k<3;k++){const prev=BN.find(a=>a.i!==0&&a.next.includes(p.node));if(prev)await boardStep(p,prev.i,run)}msg='Empurraram '+p.n+' na piscina: voltou 3 casas';sfx('bad')}
 else if(t==='galo'){sfx('bell');rooster();
  const ev=pick([0,1,2]);
  if(ev===0){B.players.forEach(q=>coins(q,2));msg='O galo cantou: todos ganham 2 moedas'}
  else if(ev===1){moveMedal();msg='O galo cantou: a medalha mudou de lugar'}
  else{const q=pick(B.players.filter(q=>q!==p));[p.node,q.node]=[q.node,p.node];[p,q].forEach(a=>{a.x=BN[a.node].x;a.y=BN[a.node].y});msg='O galo cantou: '+p.n+' e '+q.n+' trocaram de lugar'}}
 else if(t==='quarto'){const rivals=B.players.filter(q=>q!==p&&q.coins>0);
  if(!rivals.length)msg='Ninguém para empastar';else{
   const q=p.me?await bAsk('Quarto','Quem você vai empastar? Você leva até 5 moedas.',rivals.map(r=>[r.n+' ('+r.coins+')',r])):rivals.sort((a,b)=>b.coins-a.coins)[0];
   const v=Math.min(5,q.coins);coins(q,-v);coins(p,v);msg=p.n+' empastou '+q.n+' e levou '+v+' moedas';sfx('ok')}}
 else if(t==='loja'){if(p.coins>=6&&!p.double){const yes=p.me?await bAsk('Refeitório','Comprar um dado duplo por 6 moedas? Vale na sua próxima vez.',[['Comprar',true,true],['Passar',false]]):Math.random()<.5;
   if(yes){coins(p,-6);p.double=true;msg=p.n+' comprou um dado duplo'}}}
 if(msg){bMsg(msg);bCards();await bsleep(1500,run)}
}

function boardMini(run){return new Promise(res=>{
 bMsg('Hora do Peolá!');const id=B.games[(B.round-1)%B.games.length];$('board').hidden=true;
 mgRun([id],B.players,r=>{if(run!==B.run)return;$('board').hidden=false;
  if(!r.ok){boardExit();return}
  remember([id]);const gain=[10,6,3,1];r.rows.forEach((row,i)=>{const p=B.players.find(q=>q.n===row.n);p.coins+=gain[i];if(row.wins)p.wins++});bCards();res()})})}
async function boardNight(run){
 const L=shuffle(B.players).slice(0,2),[a,b]=L,v=Math.min(4,b.coins);coins(b,-v);coins(a,v);sfx('bell');
 await bAsk('Lista de empastamento','Os nomes da noite: '+a.n+' e '+b.n+'. '+a.n+' acordou primeiro, empastou '+b.n+' e levou '+v+' moedas.',[['Amanhecer',1,true]]);
}
async function boardAttack(run){
 await bAsk('Noite do Ataque','Os madrichim estão vindo. Toque mais rápido que eles: se vencer, todos ganham 8 moedas. Se perder, todos perdem 4.',[['Defender',1,true]]);
 const win=await new Promise(res=>miniTap({nome:'Ataque'},[{n:G.name,me:true},{n:'Madrich'}],{dur:5,quick:true,rate:[3.6,5.2]},arr=>res(arr[0].me)));
 if(run!==B.run)return;
 B.players.forEach(p=>coins(p,win?8:-4));
}
async function boardEnd(run){
 sfx('win');
 const max=Math.max(...B.players.map(p=>p.wins)),best=B.players.filter(p=>p.wins===max);best.forEach(p=>p.medals++);bCards();
 await bAsk('Charavatá','Medalha bônus para quem venceu mais minijogos: '+best.map(p=>p.n).join(' e ')+'.',[['Ver o resultado',1,true]]);
 const r=B.players.slice().sort((a,b)=>b.medals-a.medals||b.coins-a.coins);
 await bAsk(r[0].n+' venceu o machané!',r.map((p,i)=>(i+1)+'º '+p.n+': '+p.medals+' medalhas, '+p.coins+' moedas').join(' | '),[['Voltar ao menu',1,true]]);
 if(run===B.run)boardExit();
}

function updateBoard(dt){
 B.players.forEach(p=>{if(p.tx==null)return;const dx=p.tx-p.x,dy=p.ty-p.y,d=Math.hypot(dx,dy),s=110*dt;
  p.step=(p.step||0)+dt*10;
  if(d<=s){p.x=p.tx;p.y=p.ty;p.tx=null;const f=p.done;p.done=null;if(f)f()}else{p.x+=dx/d*s;p.y+=dy/d*s}});
 const f=B.players[B.turn]||{x:BN[B.medal].x,y:BN[B.medal].y};
 B.cam.x+=(f.x-B.cam.x)*Math.min(1,dt*5);B.cam.y+=(f.y-B.cam.y)*Math.min(1,dt*5);
}
bUI().hidden=true;
$('startBoard').onclick=boardStart;$('pickGames').onclick=gamePicker;
