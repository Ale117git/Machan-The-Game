/* Peolá: sorteia 5 dos minijogos sem repetir até todos terem saído */
let peolaDeck=[];
function drawGames(n){const out=[];while(out.length<n){if(!peolaDeck.length)peolaDeck=shuffle(MG.order.filter(i=>!out.includes(i)));out.push(peolaDeck.pop())}return out}
function remember(ids){ids.forEach(id=>{const g=MG.defs[id];G.history.push({id,nome:g.nome,desc:g.goal})})}
const playerName=()=>$('nm').value.trim().slice(0,10)||'Jogador';
/* ninguém joga sem nome: assim cada um aparece com o nome certo em todas as telas */
function needName(cb){if($('nm').value.trim()){cb();return}audioInit();if(PAD.used){padKeyboard(cb);return}
 openPanel();const i=E('input',{id:'nm2',maxlength:'10',placeholder:'Escreva seu nome',autocomplete:'off','aria-label':'Seu nome'}),go=()=>{const v=i.value.trim();if(!v){i.focus();return}$('nm').value=v;$('nm').dispatchEvent(new Event('input'));closePanel();cb()};
 i.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter')go()};panel.append(E('h2',{class:'ph'},'Como você se chama?'),E('p',{class:'sub'},'Esse nome aparece no jogo e nas telas dos seus amigos.'),i,E('button',{class:'btn pri',onclick:go},'Pronto'),E('button',{class:'btn',onclick:closePanel},'Voltar'));setTimeout(()=>i.focus(),60)}
/* quantos jogadores reais; em tela de toque só há controles para um */
function humanCount(){return resolveDevice()==='mobile'&&padList().length<menuState.humans?1:menuState.humans}
function joinPelo(){const p=G.pelo;if(!p||!p.open||p.joined)return;if(G.net){netAct('pelo');toast((p.ready||[]).includes(G.name)?'Esperando os outros chegarem...':'Você está pronto. O Peolá começa quando todos entrarem, ou em 20 segundos.',4000);return}p.open=false;p.joined=true;G.joined++;
 const ids=drawGames(5);G.paused=true;$('controls').hidden=true;
 mgRun(ids,mgRoster(humanCount(),G.name,G.kids),res=>{G.paused=false;G.pelo=null;G.px=19*T;G.py=28*T;Object.keys(keys).forEach(k=>keys[k]=0);applyDeviceMode();
  if(res.ok){remember(ids);res.rows.forEach(r=>G.scores[r.n]=(G.scores[r.n]||0)+r.pts);toast('Peolá encerrado! Campeão: '+res.rows[0].n+'.',5500)}else toast('Você saiu do Peolá.',3500);
  hudKey='';updateGoal()})}
/* jogar os minigames direto do menu */
function quickPlay(ids){if(!$('nm').value.trim()){needName(()=>quickPlay(ids));return}audioInit();const name=playerName();mgRun(ids,mgRoster(humanCount(),name),()=>{})}
function gamePicker(){audioInit();openPanel();G.panelOpen=true;
 panel.append(E('h2',{class:'ph'},'Escolha um minigame'),E('div',{class:'grid'},MG.order.map((id,i)=>E('button',{class:'btn',onclick:()=>{closePanel();quickPlay([id])}},(i+1)+'. '+MG.defs[id].nome))),
  E('button',{class:'btn pri',onclick:()=>{closePanel();quickPlay(MG.order.slice())}},'Jogar os '+MG.order.length+' em sequência'),E('button',{class:'btn',onclick:closePanel},'Voltar'))}
