let toastT=0;
function toast(s,ms){if(G.cast)castAll({k:'aviso',s,ms});const t=$('toast');t.textContent=s;t.hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>{t.hidden=true},ms||3400)}
function award(order){order.forEach((n,i)=>{G.scores[n]=(G.scores[n]||0)+(PTS[i]||0)})}
function infoPanel(title,paras,btn,fn,extra){if(G.net){if(G.cast)castAll({k:'painel',t:title,p:paras,b:btn});const c=G.cast;G.cast=false;storyPanel(title,paras,btn);G.cast=c;return}openPanel();panel.append(E('h2',{class:'ph'},title),...paras.map(p=>E('p',{class:'sub'},p)));if(extra)panel.append(extra);panel.append(E('button',{class:'btn pri',onclick:()=>{closePanel();if(fn)fn()}},btn||'Continuar'))}
const SCHED=[[0,'dawn'],[2.5,'peloAnn'],[3,'peloStart'],[6,'noon'],[9,'peloEnd'],[13,'charaCall'],[15,'attack'],[16,'charaAuto'],[17.5,'attackEnd'],[18,'lista'],[18.5,'pasteOpen'],[22,'pasteRes']];
function runSched(a,b){const c0=G.cast;if(G.net==='h')G.cast=true;try{runSched0(a,b)}finally{G.cast=c0}}
function runSched0(a,b){const D=G.dayLen;for(let d=0;d<5;d++)for(const s of SCHED){const occ=d*D+s[0]/24*D;if(a<occ&&occ<=b)fire(s[1],d+1)}}
function crow(){rooster();if(G.cast)castAll({k:'som',n:'galo'});G.rooster.crow=2.4}
function fire(k,day){
if(k==='dawn'){crow();if(G.lista)G.lista.pasted={};if(G.net){if(day>1){if(G.slept)G.scores[G.name]+=2;G.others.forEach(o=>{if(o.slept)G.scores[o.n]+=2;o.slept=false})}toast('Dia '+day+' começou. Cocoricó!'+(day>1?' Quem dormiu ganhou +2 pontos.':''))}else if(day>1&&G.slept){G.scores[G.name]+=2;toast('Dia '+day+'. Cocoricó! Você descansou bem: +2 pontos.')}else toast('Dia '+day+' começou. Cocoricó!');G.slept=false;G.sleeping=false;G.dirt={}}
else if(k==='peloAnn')peloAnnounce(day);
else if(k==='peloStart')peloStart(day);
else if(k==='peloEnd')peloEnd();
else if(k==='noon'){crow();toast('Meio-dia. Cocoricó! Hora do almoço no refeitório.')}
else if(k==='charaCall'&&day===5){G.chara=true;sfx('bell');toast('A Charavatá vai começar. Vá ao palco!',5000)}
else if(k==='charaAuto'&&day===5&&G.mode==='play')startShow();
else if(k==='attack'&&day===G.attackDay)startAttack();
else if(k==='attackEnd'&&G.attack&&G.attack.on)endAttack();
else if(k==='lista'&&day<5){crow();toast(G.net?'Meia-noite. Às 00:30 começa o empastamento para quem assinou a lista!':G.lista.playerOn?'Meia-noite. Às 00:30 começa o empastamento!':'Meia-noite. Você não assinou a lista: ninguém te empasta e você não empasta ninguém.',5500)}
else if(k==='pasteOpen'&&day<5&&G.lista)toast('00:30. Quem assinou a lista já pode empastar nos quartos.',4500);
else if(k==='pasteRes'&&day<5&&G.lista)resolvePaste();
updateGoal()}
function peloAnnounce(day){G.pelo={open:false,joined:false,deadline:0};sfx('bell');toast('ATENÇÃO! O PEOLÁ COMEÇARÁ EM BREVE!',6000)}
function peloStart(day){if(!G.pelo)G.pelo={open:false,joined:false,deadline:0};G.pelo.open=true;G.pelo.deadline=G.t+Math.max(G.dayLen/24,22*G.speed);sfx('bell');toast('O Peolá começou! Vá até a área do Peolá para entrar.',6000)}
function expirePelo(){G.pelo=null;for(let i=0;i<4;i++)award(shuffle(G.kids.map(k=>k.n)));toast('Você perdeu o Peolá de hoje.',4500);updateGoal()}
function peloEnd(){if(G.pelo&&G.pelo.open)expirePelo();G.pelo=null;G.dirt={};['meninas','meninos','refeit'].forEach(k=>{const L=[],o=roomOrigin(k),r=ROOMS[k];let tries=0;while(L.length<4&&tries++<200){const x=o.ox+T*(1+Math.random()*(r.w-2)),y=o.oy+T*(3+Math.random()*(r.h-4.5));if(roomCanMove(k,x,y)&&Math.abs(x-roomDoorX(k))>20)L.push({x,y,s:(Math.random()*3)|0})}G.dirt[k]=L});
toast('O Peolá terminou. Tempo livre: limpar a casa, comer, conversar, brincar.',5500)}
function startActivityFood(){openPanel();panel.append(E('h2',{class:'ph'},'Preparar lanche'),E('p',{class:'sub'},'O que você quer comer?'));
FOODS.forEach(f=>panel.append(E('button',{class:'btn',onclick:()=>{closePanel();toast('Preparando '+f.n.toLowerCase()+'...',1500);setTimeout(()=>toast(f.t),1600)}},f.n)));panel.append(E('button',{class:'btn',onclick:closePanel},'Deixar para depois'))}
function talkTo(k){openPanel();const line=pick(CHAT);panel.append(E('h2',{class:'ph'},k.n),E('p',{class:'sub'},k.n+': '+line),
E('button',{class:'btn',onclick:()=>{closePanel();toast(k.n+': '+pick(CHAT),4200)}},'Conversar'),
E('button',{class:'btn',onclick:()=>{closePanel();miniTap({nome:'Brincadeira'},[{n:G.name,me:true},{n:k.n}],{dur:4,quick:true,rate:[3,5]},arr=>{if(arr[0].me){if(G.net)netAct('brinca');else G.scores[G.name]+=1;toast('Você ganhou a brincadeira com '+k.n+'. +1 ponto.')}else toast(k.n+' ganhou a brincadeira.')})}},'Brincar de quem toca mais rápido'),
E('button',{class:'btn',onclick:closePanel},'Sair'))}
function cleanSpot(k,sp){const L=G.dirt&&G.dirt[k];if(!L)return;const i=L.indexOf(sp);if(G.net){if(i>=0){sfx('ok');netAct('limpa',{r:k,i})}return}if(i>=0)L.splice(i,1);G.scores[G.name]+=1;sfx('ok');toast(L.length?'Sujeira limpa. +1 ponto. Faltam '+L.length+' aqui.':'Tudo limpo aqui! +1 ponto.',2800)}
function drinkWater(){G.water=(G.water||0)+1;sfx('ok');toast(G.water>3?'Você já bebeu bastante água hoje.':'Você bebeu um copo de água gelada.')}
const FIELD={x:26*T,y:24*T,w:16*T,h:9*T};
const SPAWNS=[[30*T,13*T],[44*T,22*T],[44*T,36*T],[23*T,34*T]];
function startAttack(){const D=G.dayLen/24,real=D*2.5/G.speed;G.attack={on:true,end:G.t+D*2.5,mads:[],total:8,spawned:0,han:0,mad:0,interval:real/9,since:99};sfx('alarm');
G.kids.forEach(k=>{k.hx=FIELD.x+rnd(16,FIELD.w-16);k.hy=FIELD.y+FIELD.h+rnd(6,14)});
infoPanel('Noite do Ataque!',['Os madrichim estão vindo invadir o campo. Defenda a área marcada.','Chegue perto de um madrich e toque em Lutar: vence quem tocar mais rápido.','Madrich que entra no campo vale ponto para os madrichim. Madrich derrotado vale ponto para os hanichim.'],'Defender!')}
function spawnMad(){const A=G.attack,s=pick(SPAWNS);A.mads.push({x:s[0],y:s[1],sx:s[0],sy:s[1],state:'come',cool:0,fr:0,checked:false,dir:'d'});A.spawned++}
function updateAttack(dt){const A=G.attack;if(!A||!A.on)return;A.since+=dt;
if(A.spawned<A.total&&A.since>=A.interval&&A.mads.filter(m=>m.state==='come'||m.state==='stun'||m.state==='fight').length<3){spawnMad();A.since=0}
const cx=FIELD.x+FIELD.w/2,cy=FIELD.y+FIELD.h/2;
A.mads.forEach(m=>{if(m.state==='gone')return;
if(m.state==='back'){const dx=m.sx-m.x,dy=m.sy-m.y,d=Math.hypot(dx,dy);if(d<4)m.state='gone';else{m.x+=dx/d*50*dt;m.y+=dy/d*50*dt;m.dir=dx<0?'l':'r';m.fr+=dt*8}return}
if(m.state==='fight'){m.cool-=dt;if(m.cool<=0)m.state='come';return}
if(m.state==='stun'){m.cool-=dt;if(m.cool<=0)m.state='come';return}
const dx=cx-m.x,dy=cy-m.y,d=Math.hypot(dx,dy);const ms=26*Math.min(2.2,Math.sqrt(G.speed));m.x+=dx/d*ms*dt;m.y+=dy/d*ms*dt;m.dir=Math.abs(dx)>Math.abs(dy)?(dx<0?'l':'r'):(dy<0?'u':'d');m.fr+=dt*6;
const inside=m.x>FIELD.x&&m.x<FIELD.x+FIELD.w&&m.y>FIELD.y&&m.y<FIELD.y+FIELD.h;
if(inside){A.mad++;m.state='gone';sfx('bad');toast('Um madrich invadiu o campo! Ponto dos madrichim.',2500)}
else if(!m.checked&&Math.abs(m.x-cx)<FIELD.w/2+34&&Math.abs(m.y-cy)<FIELD.h/2+34){m.checked=true;if(Math.random()<.4){A.han++;m.state='back';toast('Os hanichim seguraram um madrich!',2500)}}});
if(A.spawned>=A.total&&A.mads.every(m=>m.state==='gone')||G.t>=A.end)endAttack()}
function nearMad(){const A=G.attack;if(!A||!A.on)return null;return A.mads.find(m=>(m.state==='come'||m.state==='stun')&&Math.hypot(m.x-G.px,m.y-G.py)<26)||null}
function startDuel(m){if(G.net){const i=G.attack.mads.indexOf(m);netAct('duelo',i);miniTap({nome:'Briga'},[{n:G.name,me:true},{n:'Madrich'}],{dur:5,quick:true,rate:[3.6,5.2]},arr=>netAct('dfim',{i,ok:!!arr[0].me}));return}
miniTap({nome:'Briga'},[{n:G.name,me:true},{n:'Madrich'}],{dur:5,quick:true,rate:[3.6,5.2]},arr=>{const A=G.attack;if(!A||!A.on)return;if(arr[0].me){m.state='back';A.han++;G.scores[G.name]+=3;toast('Você segurou o madrich! +3 pontos.')}else{m.state='stun';m.cool=2.5;toast('O madrich venceu a briga.')}})}
function endAttack(){const A=G.attack;A.on=false;const win=A.han>A.mad;if(win){G.team.han++;Object.keys(G.scores).forEach(n=>G.scores[n]+=5)}else G.team.mad++;
G.kids.forEach(k=>{k.hx=(14+Math.random()*8)*T;k.hy=(24+Math.random()*5)*T});
infoPanel('Fim da Noite do Ataque',['Hanichim '+A.han+' x '+A.mad+' Madrichim.',win?'Os hanichim defenderam o campo. Todos ganham +5 pontos.':'Os madrichim levaram a melhor desta vez.'],'Continuar',updateGoal)}
/* uma lista só para o machané inteiro, na parede do refeitório: todos os hanichim já assinaram, falta o jogador */
function newLista(){G.lista={names:G.kids.map(k=>k.n),pasted:{},playerOn:false}}
const needSign=()=>!!G.lista&&!G.lista.playerOn&&clockInfo().day===1;
function openLista(){const L=G.lista;if(!L)return;openPanel();const mk=(n,i,me)=>E('div',{class:'sg'+(me?' me':''),style:'--r:'+((hs(i,n.length,19)-.5)*5).toFixed(1)+'deg'},E('b',null,(i+1)+'.'),E('span',null,n));
 const sheet=E('div',{class:'sheet'},E('h3',null,'Lista de empastamento'),E('div',{class:'sgs'},L.names.filter(n=>n!==G.name).map((n,i)=>mk(n,i)),L.playerOn?mk(G.name,L.names.length-1,true):E('div',{class:'sg empty'},E('b',null,(L.names.length+1)+'.'),E('span',null,'............'))));
 panel.append(sheet,E('p',{class:'sub'},L.playerOn?'Você assinou. Toda noite, das 00:30 às 04:00, você pode empastar quem está dormindo. Se você estiver dormindo, também pode ser empastado.':'Quem assina vale para todas as noites: pode empastar e ser empastado. A assinatura não sai mais.'));
 if(!L.playerOn)panel.append(E('button',{class:'btn pri',onclick:()=>{const L=G.lista;if(G.net)netAct('assina');if(!L.names.includes(G.name))L.names.push(G.name);L.playerOn=true;sfx('sign');closePanel();openLista();setTimeout(()=>sfx('ok'),420);updateGoal()}},'Assinar: '+G.name));
 panel.append(E('button',{class:'btn'+(L.playerOn?' pri':''),onclick:closePanel},L.playerOn?'Fechar':'Agora não'))}
function pasteWindow(){const c=clockInfo();return!!G.lista&&c.h6>=18.5&&c.h6<22}
function tryPaste(owner){const L=G.lista,h6=clockInfo().h6;if(!L||h6<18){toast('Cama de '+owner+'.');return}
if(!pasteWindow()){toast(h6<18.5?'Ainda é cedo. Espere 00:30.':'A hora de empastar já passou.');return}
if(!L.playerOn){toast('Você não assinou a lista. Ela está na parede do refeitório.');sfx('bad');return}
if(!L.names.includes(owner)){toast(owner+' não está na lista. Não pode ser empastado.');sfx('bad');return}
if(L.pasted[owner]){toast(owner+' já foi empastado.');return}
if(G.net){netAct('pasta',owner);return}
L.pasted[owner]=true;G.scores[G.name]+=5;sfx('win');toast('Você empastou '+owner+'! +5 pontos.')}
function resolvePaste(){const L=G.lista,msgs=[];G.slept=G.sleeping;G.others.forEach(o=>o.slept=o.sl||o.slept);
/* a cada noite, três hanichim acordam para empastar */
shuffle(G.kids.map(k=>k.n).filter(n=>L.names.includes(n))).slice(0,3).forEach(b=>{const t=pick(L.names.filter(n=>n!==b&&!L.pasted[n]));if(!t)return;G.scores[b]+=3;
const h=G.others.find(o=>o.n===t);if(h){if(h.sl){G.scores[t]=Math.max(0,G.scores[t]-3);L.pasted[t]=true;msgs.push(b+' empastou '+t+', que dormia. -3 pontos para '+t+'.')}else msgs.push(b+' tentou empastar '+t+', mas '+t+' não estava dormindo.');return}
if(t===G.name&&G.net){if(G.sleeping){G.scores[t]=Math.max(0,G.scores[t]-3);L.pasted[t]=true;msgs.push(b+' empastou '+t+', que dormia. -3 pontos para '+t+'.')}else msgs.push(b+' tentou empastar '+t+', mas '+t+' não estava dormindo.');return}
if(t===G.name){if(G.sleeping){G.scores[G.name]=Math.max(0,G.scores[G.name]-3);L.pasted[G.name]=true;msgs.push(b+' empastou você enquanto dormia. -3 pontos.');sfx('bad')}else msgs.push(b+' tentou empastar você, mas você estava acordado.')}
else{L.pasted[t]=true;msgs.push(b+' empastou '+t+'. +3 pontos para '+b+'.')}});
infoPanel('04:00, resultado do empastamento',msgs.length?msgs:['Ninguém empastou ninguém.'],'Continuar',updateGoal)}
function toggleSleep(k,b){
  if(G.sleeping){G.sleeping=false;toast('Você acordou.');return}
  if(G.net){G.sleeping=true;G.sleepRoom=k;toast('Você deitou. À noite, quando todos estiverem deitados, o dia passa. Ande para levantar.',5000);return}
  const c=clockInfo();
  const night=(c.hour>=20||c.hour<5)&&!(c.day===5&&c.h6>=13);
  openPanel();
  panel.append(E('h2',{class:'ph'},night?'Dormir':'Descansar na cama'));
  panel.append(E('p',{class:'sub'},night
    ?'É noite. Você pode dormir e avançar para o amanhecer do próximo dia.'
    :'Você pode descansar e avançar o tempo para o próximo período.'));
  if(night){
    panel.append(E('button',{class:'btn pri',onclick:()=>{closePanel();doSleepThroughNight(k)}},'Dormir até o amanhecer'));
  } else {
    // opções de avanço diurno
    const opts=[];
    // Peolá começa às 09:00 (SCHED peloStart em h6=3)
    if(c.hour<9)opts.push({label:'Descansar até o começo do Peolá (09:00)',targetHour:9,pri:true});
    if(c.hour<12)opts.push({label:'Descansar até o meio-dia',targetHour:12});
    if(c.hour>=9&&c.hour<15)opts.push({label:'Descansar até o fim do Peolá (15:00)',targetHour:15});
    else if(c.hour<9)opts.push({label:'Descansar até o fim do Peolá (15:00)',targetHour:15});
    if(c.hour<18)opts.push({label:'Descansar até o entardecer (18:00)',targetHour:18});
    if(c.hour<21)opts.push({label:'Descansar até a noite (21:00)',targetHour:21});
    if(!opts.length)opts.push({label:'Descansar um pouco (+2h)',targetHour:(c.hour+2)%24});
    opts.forEach(o=>panel.append(E('button',{class:'btn'+(o.pri?' pri':''),onclick:()=>{closePanel();skipToHour(o.targetHour,k)}},o.label)));
  }
  panel.append(E('button',{class:'btn',onclick:()=>{closePanel();G.sleeping=true;G.sleepRoom=k;toast('Você deitou. Mexa-se para acordar.');}},'Só deitar (sem avançar tempo)'));
  panel.append(E('button',{class:'btn',onclick:closePanel},'Cancelar'));
}
function skipToHour(targetHour,room){
  const c=clockInfo();
  const D=G.dayLen;
  // hora do jogo: 0h = início do dia às 06:00 → hour 6 = h6 0
  // target em clock hour (0-24), converte para t absoluto no dia atual
  let targetH6=(targetHour-6+24)%24;
  let targetT=(c.day-1)*D + (targetH6/24)*D;
  if(targetT<=G.t+1){ // se já passou, vai pro próximo dia nesse horário
    targetT=c.day*D + (targetH6/24)*D;
  }
  // não ultrapassar fim do dia 5
  targetT=Math.min(targetT,5*D-1);
  const prev=G.t;
  G.sleeping=true;G.sleepRoom=room;G.slept=true;
  // pequena transição
  toast('Zzz... o tempo passa.',1800);
  setTimeout(()=>{
    G.t=targetT;
    runSched(prev,G.t);
    G.sleeping=false;
    sfx('ok');
    const nc=clockInfo();
    toast('Você acordou. '+hhmm(nc.hour)+' — '+phaseName(nc.hour)+'.',3500);
    updateGoal();
  },900);
}
function doSleepThroughNight(room){
  const c=clockInfo();
  const D=G.dayLen;
  // avança para 06:10 do próximo dia (ou mesmo dia se ainda madrugada antes de 6)
  let day=c.day;
  day=Math.min(5,c.day+1); /* o dia do jogo vira às 06:00, então de madrugada também é o próximo */
  const targetT=(day-1)*D + 0.05*D; // ~07:00-ish start is h6~0 = 06:00; small offset
  const prev=G.t;
  G.sleeping=true;G.sleepRoom=room;G.slept=true;
  toast('Boa noite... Zzz',1600);
  setTimeout(()=>{
    G.t=Math.min(targetT,5*D-1);
    runSched(prev,G.t);
    G.sleeping=false;
    sfx('ok');
    const nc=clockInfo();
    toast('Bom dia! '+hhmm(nc.hour)+' — Dia '+nc.day+'.',3500);
    updateGoal();
  },1000);
}

function showPlan(){infoPanel('Quadro do Peolá',['O Peolá é uma sequência de 5 minijogos com 4 participantes.','Cada jogo dá 10, 7, 4 e 2 pontos. Nas duplas, 10 para quem vence e 4 para quem perde.'],'Fechar')}
function showScore(){const rows=Object.keys(G.scores).map(n=>({n,me:n===G.name,v:G.scores[n]})).sort((a,b)=>b.v-a.v).map(r=>({n:r.n,me:r.me,label:r.v+' pts'}));
standings('Placar dos hanichim',rows,null,'Fechar');panel.insertBefore(E('p',{class:'sub'},'Noites do Ataque ganhas: hanichim '+G.team.han+', madrichim '+G.team.mad),panel.children[1])}
function updateGoal(){if(G.mode!=='play'){return}const c=clockInfo();let g;
if(G.pelo&&G.pelo.open)g=(G.pelo.ready||[]).includes(G.name)?'Esperando os outros no Peolá':'Peolá agora: vá até a área do evento';
else if(G.attack&&G.attack.on)g='Defenda o campo dos madrichim';
else if(pasteWindow())g=G.lista.playerOn?'Empaste quem está dormindo':'Você não assinou a lista';
else if(c.day===5&&c.h6>=13)g='Vá ao palco: Charavatá';
else if(needSign())g='Assine a lista no refeitório';else if(c.h6<3)g='Peolá às 09:00';else if(c.h6<9)g='Peolá em andamento';else g=c.h6<18?'Tempo livre: explore a casa':'Noite: cuidado com a pasta de dente';
$('goal').textContent=g}
function showOn(){G.showing=true;G.scene='show';$('hud').hidden=true;$('topbtns').hidden=true;$('controls').hidden=true;G.showT=0;G.sleeping=false}
function startShow(){if(G.showing)return;closePanel();G.trans=null;showOn();
const lines=['Os hanichim sobem ao palco para a Charavatá.','Cada cena lembra um momento do machané.'];
const seen=[];G.history.forEach(d=>{if(!seen.includes(d.id)){seen.push(d.id);if(seen.length<=4)lines.push('Cena: '+d.nome+'. '+d.desc)}});
lines.push('Os hanichim imitam os madrichim e todos riem.','Aplausos! Fim do machané.');G.lines=lines;castAll({k:'show',l:lines})}
function finishShow(){G.showing=false;G.mode='end';G.scene='out';
G.kids.forEach(k=>G.scores[k.n]+=Math.round(rnd(0,6)));G.scores[G.name]+=G.joined;G.others.forEach(o=>G.scores[o.n]+=o.joined);
const rows=Object.keys(G.scores).map(n=>({n,me:n===G.name,v:G.scores[n]})).sort((a,b)=>b.v-a.v);
const host_=G.net==='h';if(host_){castAll({k:'fimh',rows:rows.map(r=>({n:r.n,v:r.v}))});storyOver()}
const win=rows[0],pos=rows.findIndex(r=>r.me)+1;
standings('Resultado final',rows.map(r=>({n:r.n,me:r.me,label:r.v+' pts'})),null,'Voltar ao menu');
panel.insertBefore(E('p',{class:'sub'},(win.me?'Você venceu o machané! ':win.n+' venceu o machané. Você ficou em '+pos+'º. ')+'Bônus de presença nas peulot: +'+G.joined+'.'),panel.children[1]);
const btn=panel.lastChild;btn.onclick=()=>{closePanel();toMenu();if(host_)netLobby()}}
