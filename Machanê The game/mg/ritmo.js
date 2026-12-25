MG.add({noClick:true,id:'ritmo',nome:'Ritmo em Duplas',cat:'Competição em equipes',team:true,goal:'Some mais pontos que a outra dupla.',
 rules:['Cada integrante cuida de duas setas.','Aperte quando a seta chegar na linha.','Perfect 100 · Good 50 · Miss 0.','Acertos seguidos aumentam o combo.'],
 pc:'Use só as suas setas, no tempo certo.',touch:'Toque só nas suas duas setas.',BEAT:.6,
 DIR:['left','down','up','right'],ANG:{left:Math.PI,down:Math.PI/2,up:-Math.PI/2,right:0},
 keys(m,p){return m.players.filter(q=>q.team===p.team)[0]===p?['up','down']:['left','right']},
 role(m,p){return this.keys(m,p)[0]==='up'?'cima e baixo':'esquerda e direita'},
 buttons(m,p){const L={up:'▲',down:'▼',left:'◀',right:'▶'};return MG.defs.ritmo.keys(m,p).map(k=>({k,label:L[k]}))},
 init(m){const notes=[];let last='';for(let i=0;i<56;i++){const t=2+i*this.BEAT;if(i%8===7)continue;let d;do d=pick(this.DIR);while(d===last&&Math.random()<.6);last=d;notes.push({t,dir:d});if(i>24&&Math.random()<.2)notes.push({t:t+this.BEAT/2,dir:pick(this.DIR)})}
  notes.sort((a,b)=>a.t-b.t);m.d={notes:[0,1].map(()=>notes.map(n=>({...n,s:0}))),end:notes[notes.length-1].t+1.2,beat:-1,combo:[0,0],msg:[null,null],flash:{}};m.players.forEach(p=>p.d={pts:0,perf:0,max:0})},
 bot(m,p){const b=p.bot,list=m.d.notes[p.team],mine=this.keys(m,p);b.plan=b.plan||new Map();
  list.forEach(n=>{if(n.s||!mine.includes(n.dir)||n.t-m.t>.3)return;if(!b.plan.has(n)){const r=Math.random();b.plan.set(n,r<.05+.09*(1-p.skill)+.13*p.dumb?null:n.t+rnd(-.17,.17)*(1.15-p.skill*.7+.25*p.dumb))}
   const at=b.plan.get(n);if(at!=null&&m.t>=at){press(p,n.dir);b.plan.set(n,null)}})},
 say(m,team,s,col){m.d.msg[team]={s,col,t:m.t}},
 update(m){const d=m.d,beat=Math.floor(m.t/this.BEAT*2);
  if(beat!==d.beat){d.beat=beat;const i=beat%16;if(!muted){if(i%4===0)tone(110,60,0,.14,'sine',.12);else if(i%4===2)tone(300,120,0,.07,'square',.03);tone([262,330,392,330,294,370,440,370,220,277,330,277,247,294,370,294][i],[262,330,392,330,294,370,440,370,220,277,330,277,247,294,370,294][i],0,.2,'triangle',.035)}}
  m.players.forEach(p=>{const mt=m.t-(p.lag||0);this.keys(m,p).forEach(k=>{if(!p.hit[k])return;d.flash[p.team+k]=m.t;const n=d.notes[p.team].find(n=>!n.s&&n.dir===k&&Math.abs(n.t-mt)<.17);
     if(n){const perf=Math.abs(n.t-mt)<.075;n.s=1;d.combo[p.team]++;const v=Math.round((perf?100:50)*(1+Math.min(d.combo[p.team],20)/20));p.d.pts+=v;if(perf)p.d.perf++;this.say(m,p.team,perf?'PERFECT':'GOOD',perf?'#ffd873':'#8fe37a');sfx(perf?'perfect':'good');fx(m,this.lx(p.team,k),590,p.color,perf?14:6,220)}
     else{d.combo[p.team]=0;this.say(m,p.team,'MISS','#ff7a6a');sfx('miss')}})});
  const L=[0,1].map(t=>Math.max(...m.players.filter(p=>p.team===t).map(p=>p.lag||0)));d.notes.forEach((list,t)=>list.forEach(n=>{if(!n.s&&m.t-n.t>.17+L[t]){n.s=2;d.combo[t]=0;this.say(m,t,'MISS','#ff7a6a')}}));
  if(m.t>d.end)m.over=true},
 lx(team,dir){return 375+team*500+this.DIR.indexOf(dir)*116},
 teamScore(m,t){return m.players.filter(p=>p.team===t).reduce((a,p)=>a+p.d.pts,0)},
 hud(m,p){return this.keys(m,p)[0]==='up'?'▲ ▼':'◀ ▶'},result(m,p){return p.d.pts+' · '+p.d.perf+' perfects'},
 arrow(c,x,y,s,dir,col,fill){c.save();c.translate(x,y);c.rotate(this.ANG[dir]);c.beginPath();[[s,0],[0,-s],[0,-s*.45],[-s,-s*.45],[-s,s*.45],[0,s*.45],[0,s]].forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();if(fill){c.fillStyle=col;c.fill()}c.strokeStyle=fill?'#14100a':col;c.lineWidth=5;c.stroke();c.restore()},
 draw(m,c){const d=m.d,t=m.age,bt=1-((m.t/this.BEAT)%1);mgBack(c,'ritmo',(g,P)=>{dith(g,0,0,500,305,['#160c2c','#2a1350','#4d1f6e','#7a2f78','#a8486f']);for(let x=0;x<500;x++){const u=x%14;P(x,0,1,26,shade('#7a1f4a',u<3?-.35:u<8?.1:-.1))}for(let x=0;x<500;x+=28){P(x,24,28,4,'#5a1638');P(x+4,28,20,4,'#7a1f4a');P(x+12,31,4,2,'#f2c14e')}});
  c.save();c.globalCompositeOperation='lighter';[['120,90,255',420],['255,90,160',800],['90,200,255',1180]].forEach(([k,x],i)=>{const a=Math.sin(t*1.1+i*2)*.4;c.save();c.translate(x,100);c.rotate(a);const r=c.createLinearGradient(0,0,0,620);r.addColorStop(0,'rgba('+k+',.55)');r.addColorStop(1,'rgba('+k+',0)');c.fillStyle=r;c.beginPath();c.moveTo(-10,0);c.lineTo(10,0);c.lineTo(110,620);c.lineTo(-110,620);c.fill();c.restore()});c.restore();
  for(let i=0;i<22;i++){const x=F.x+12+i*47,h=30+Math.abs(Math.sin(m.t*Math.PI/this.BEAT+i*.7))*14;c.fillStyle='#1a0d2a';c.fillRect(x-14,706-h,28,40);c.fillRect(x-10,694-h,20,16);if(i%3===0)c.fillRect(x-18,686-h,6,24)}
  [0,1].forEach(q=>{const x0=320+q*500;c.fillStyle=INK;c.fillRect(x0-4,104,468,594);c.fillStyle='rgba(22,12,40,.94)';c.fillRect(x0,108,460,586);c.strokeStyle=TEAMCOL[q];c.lineWidth=4;c.strokeRect(x0+4,112,452,578);tx(c,TEAMNAME[q],x0+24,138,27,TEAMCOL[q],'left');tx(c,String(this.teamScore(m,q)),x0+436,140,36,'#fff','right');
   const mates=m.players.filter(p=>p.team===q);
   this.DIR.forEach(dir=>{const p=mates.find(z=>this.keys(m,z).includes(dir));if(!p)return;const x=this.lx(q,dir),on=m.t-(d.flash[q+dir]??-9)<.14;c.globalAlpha=.16;c.fillStyle=p.color;c.fillRect(x-54,172,108,470);c.globalAlpha=1;for(let k=0;k<8;k++){c.globalAlpha=.1;c.fillStyle='#fff';c.fillRect(x-54,172+((k*62+m.t*230)%470),108,2)}c.globalAlpha=1;if(on)glowLo(c,x,590,100,'255,255,255',.5);c.fillStyle='#120820';c.fillRect(x-50,540,100,100);c.strokeStyle=on?'#fff':shade(p.color,-.1);c.lineWidth=4;c.strokeRect(x-48,542,96,96);this.arrow(c,x,590,on?40:34+bt*4,dir,on?'#fff':p.color,on);tx(c,p.n,x,666,19,p.color)});
   d.notes[q].forEach(n=>{const y=590-(n.t-m.t)*230;if(n.s===1||y<190||y>650)return;const p=mates.find(z=>this.keys(m,z).includes(n.dir));if(!p)return;const x=this.lx(q,n.dir);if(n.s!==2){c.globalAlpha=.3;c.fillStyle=p.color;c.fillRect(x-16,y-70,32,60);c.globalAlpha=1}this.arrow(c,x,y,34,n.dir,n.s===2?'#5d5568':p.color,true);if(n.s!==2)dot(c,x,y,7,'#ffffffcc')});
   const g=d.msg[q];if(g&&m.t-g.t<.6){const k=1+.5*Math.pow(clamp(1-(m.t-g.t)*5,0,1),2);tx(c,g.s==='PERFECT'?'PERFEITO':g.s==='GOOD'?'BOM':'ERROU',x0+230,430,42*k,g.col)}if(d.combo[q]>2)tx(c,'Combo '+d.combo[q],x0+230,482,28+Math.min(12,d.combo[q]*.4),'#ffcf4a')})}});
