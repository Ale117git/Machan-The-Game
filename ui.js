/* painéis, placar e a briga rápida usada nos eventos (conversa e Noite do Ataque) */
const panel=$('panel');
function openPanel(){panel.hidden=false;panel.replaceChildren();G.paused=true;G.panelOpen=true}
function closePanel(){panel.hidden=true;panel.replaceChildren();G.paused=false;G.panelOpen=false}
let autoT=0;

function standings(title,rows,cb,btn,auto){
  openPanel();clearInterval(autoT);
  panel.append(E('h2',{class:'ph'},title));
  const list=E('div',{class:'rank'});
  rows.forEach((r,i)=>list.append(E('div',{class:'rk'+(r.me?' me':'')},E('b',null,(i+1)+'º'),E('span',null,r.n),E('em',null,r.label||''),E('strong',null,cb&&cb.pts?'+'+(PTS[i]||0):''))));
  const label=btn||'Continuar',go=()=>{clearInterval(autoT);const names=rows.map(r=>r.n);closePanel();if(cb&&cb.fn)cb.fn(names)};
  const b=E('button',{class:'btn pri',onclick:go},auto?label+' ('+auto+')':label);panel.append(list,b);
  if(auto){let n=auto;autoT=setInterval(()=>{n--;b.textContent=label+' ('+n+')';if(n<=0)go()},1000)}
}

/* ---------- mini-tap legado (conversa / briga) ---------- */
function miniTap(def,parts,opts,done){
  openPanel();const dur=opts.dur||8,quick=!!opts.quick;
  const bots=parts.filter(p=>!p.me).map(p=>({n:p.n,c:0,rate:opts.rate?rnd(opts.rate[0],opts.rate[1]):rnd(3.2,6)}));
  let me=0,phase='ready',raf=0,last=0;const start=performance.now();
  const big=E('div',{class:'count'},'3'),bars=E('div',{class:'bars'}),rows={};
  [{n:G.name,me:true},...bots].forEach(p=>{const f=E('i'),c=E('b',null,'0');rows[p.n]={f,c,me:!!p.me};bars.append(E('div',{class:'bar'+(p.me?' me':'')},E('span',null,p.n),E('div',{class:'track'},f),c))});
  const btn=E('button',{class:'tapbtn'},'TOQUE!');
  const tap=()=>{if(phase==='go'){me++;sfx('tap');if(VOL.treme)big.animate([{transform:'scale(1.25) rotate('+rnd(-4,4)+'deg)'},{transform:'none'}],120)}};
  btn.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();tap()});panel.onpointerdown=e=>{if(e.pointerType==='mouse'&&e.button===0)tap()};
  const key=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();tap()}};window.addEventListener('keydown',key);
  panel.append(E('h2',{class:'ph'},quick?'Briga com o madrich':def.nome),E('p',{class:'sub'},quick?'Toque o mais rápido que puder por '+dur+' segundos.':def.desc),big,bars,btn);
  function frame(now){const dt=Math.min(.05,(now-(last||now))/1000);last=now;const e=(now-start)/1000;
    if(e<3){big.textContent=String(3-Math.floor(e))}
    else if(e<3+dur){phase='go';big.textContent=(3+dur-e).toFixed(1)+' s';bots.forEach(b=>b.c+=b.rate*dt*(.8+Math.random()*.4))}
    else{phase='end';finish();return}
    const mx=Math.max(20,dur*7,me);rows[G.name].f.style.width=(me/mx*100)+'%';rows[G.name].c.textContent=me;
    bots.forEach(b=>{rows[b.n].f.style.width=(b.c/mx*100)+'%';rows[b.n].c.textContent=Math.floor(b.c)});raf=requestAnimationFrame(frame)}
  function finish(){window.removeEventListener('keydown',key);panel.onpointerdown=null;const arr=[{n:G.name,me:true,v:me},...bots.map(b=>({n:b.n,v:Math.floor(b.c)}))].sort((a,b)=>b.v-a.v);
    if(quick){big.textContent=arr[0].me?'Você venceu!':'O madrich venceu';sfx(arr[0].me?'win':'bad');setTimeout(()=>{closePanel();done(arr)},1100)}else done(arr)}
  raf=requestAnimationFrame(frame)}

