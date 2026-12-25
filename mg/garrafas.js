MG.add({noClick:true,id:'garrafas',nome:'Jogo das Garrafas',cat:'Raciocínio e dedução',goal:'Descubra a ordem secreta das 3 garrafas com poucas perguntas.',
 rules:['Um participante esconde a ordem, o outro adivinha.','Troque duas garrafas e pergunte.','A resposta diz só QUANTAS estão no lugar.','Cada um adivinha uma vez.'],
 pc:'Clique em duas garrafas para trocar e em Perguntar. Teclas: A/D, Espaço escolhe, E confirma.',touch:'Toque em duas garrafas para trocar e depois em Perguntar.',tune:'calma',
 COL:['#e24b4a','#3fbf5a','#3f7fe0'],NAME:['Vermelha','Verde','Azul'],
 PERMS:[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]],
 init(m){m.d={turn:-1,res:m.players.map(()=>null)};this.nextTurn(m)},
 nextTurn(m){const d=m.d;d.turn++;if(d.turn>=4){m.over=true;return}
  d.g=m.players[d.turn];d.s=m.players[(d.turn+3)%4];d.phase=d.s.human&&m.players.filter(p=>p.human&&p.view===d.s.view).length>1?'pass':'set';d.t=0;d.cur=0;d.sel=-1;d.arr=shuffle([0,1,2]);d.log=[];d.cand=this.PERMS.slice();d.wait=1.2;d.secret=null},
 actor(m){return m.d.phase==='guess'?m.d.g:m.d.s},
 swap(m,i){const d=m.d;if(d.sel<0){d.sel=i;sfx('tick');return}if(d.sel!==i){[d.arr[d.sel],d.arr[i]]=[d.arr[i],d.arr[d.sel]];sfx('pass')}d.sel=-1},
 confirm(m){const d=m.d;d.sel=-1;
  if(d.phase==='pass'){d.phase='set';d.t=0;return}
  if(d.phase==='set'){d.secret=d.arr.slice();d.phase='guess';d.t=0;d.wait=1.4;let a;do a=shuffle([0,1,2]);while(a.join()===d.secret.join());d.arr=a;sfx('coin');return}
  if(d.phase!=='guess')return;
  const hits=d.arr.filter((v,i)=>v===d.secret[i]).length;d.log.push({a:d.arr.slice(),hits});
  d.cand=d.cand.filter(q=>q.filter((v,i)=>v===d.arr[i]).length===hits);
  if(hits===3){this.endTurn(m,true)}else sfx(hits?'good':'miss')},
 endTurn(m,won){const d=m.d,n=d.log.length;d.res[d.turn]={won,n:Math.max(1,n),t:d.t};d.phase='done';d.wait=2;sfx(won?'serve':'lose');if(won)fx(m,800,330,'#f4b942',30,320)},
 bot(m,p,dt){const d=m.d,b=p.bot;if(!d.phase||d.phase==='done'||p!==this.actor(m))return;d.wait-=dt;if(d.wait>0)return;
  if(d.phase!=='guess'){press(p,'b');d.wait=.8;return}
  if(!b.plan){const forget=Math.random()<.35*(1-p.skill)+.3*p.dumb;b.plan=pick(forget||!d.cand.length?this.PERMS:d.cand)}
  const i=d.arr.findIndex((v,k)=>v!==b.plan[k]);
  if(i>=0){const j=d.arr.indexOf(b.plan[i]);[d.arr[i],d.arr[j]]=[d.arr[j],d.arr[i]];sfx('pass');d.wait=rnd(.35,.7)*(1+p.dumb)}else{press(p,'b');b.plan=null;d.wait=rnd(.8,1.6)*(1+1.4*p.dumb)}},
 update(m,dt){const d=m.d;d.t+=dt;if(d.turn>=4)return;
  if(d.phase==='done'){d.wait-=dt;if(d.wait<=0)this.nextTurn(m);return}
  if(d.phase==='guess'&&(d.t>40||d.log.length>=8)){this.endTurn(m,false);return}
  if(d.phase!=='guess'&&d.t>25){this.confirm(m);return}
  const p=this.actor(m);
  [0,1,2].forEach(i=>{if(p.hit['g'+i]&&d.phase!=='pass'){d.cur=i;this.swap(m,i)}});
  if(p.hit.left){d.cur=(d.cur+2)%3}if(p.hit.right){d.cur=(d.cur+1)%3}
  if(p.hit.a){if(d.phase==='pass')this.confirm(m);else this.swap(m,d.cur)}else if(p.hit.b)this.confirm(m)},
 score(m,p){const r=m.d.res[p.idx];return r?(r.won?1000-r.n*40-r.t:0):0},
 result(m,p){const r=m.d.res[p.idx];return r?(r.won?r.n+' pergunta'+(r.n>1?'s':'')+' · '+Math.round(r.t)+' s':'não descobriu'):'-'},
 hud(m,p){const r=m.d.res[p.idx];return r?this.result(m,p):m.d.g===p?'adivinhando':m.d.s===p?'escondendo':'esperando'},
 bottle(c,x,y,col,sc,hidden){const s=sprite('garrafa'+(hidden?'x':col),58,102,(P,g)=>{const k=hidden?'#5b5563':col;P(20,2,18,9,'#d9a45c');P(20,2,18,2,'#f2cf94');P(20,9,18,2,'#9c6c34');P(21,11,16,18,k);P(21,11,4,18,shade(k,.4));P(33,11,4,18,shade(k,-.3));P(19,26,20,4,shade(k,-.2));for(let i=0;i<9;i++)P(18-i*1.5|0,29+i,22+(i*1.5|0)*2,1,k);P(4,38,50,60,k);P(4,38,6,60,shade(k,.18));P(12,42,5,48,shade(k,.55));P(19,42,2,40,shade(k,.35));P(46,38,8,60,shade(k,-.28));P(4,92,50,6,shade(k,-.35));P(23,54,22,26,hidden?'#3d3845':'#f6ead0');if(!hidden){P(23,54,22,2,'#fff');P(27,60,14,2,k);P(27,65,14,2,k);P(27,70,9,2,k)}});c.drawImage(s,x-58*sc,y-124*sc,116*sc,204*sc);if(hidden)tx(c,'?',x,y+8*sc,60*sc,'#ffe08a')},
 draw(m,c){const d=m.d,t=m.age;mgBack(c,'garrafas',(g,P)=>{noiseFill(g,0,0,500,190,'#4a2f4e',.25);for(let x=0;x<500;x+=25){P(x,0,1,190,'#2e1b33');P(x+1,0,1,190,'#6a4870')}
   [[30,60],[360,60]].forEach(([x,y])=>{P(x,y,112,7,'#8d5c30');P(x,y,112,2,'#cf9a60');P(x+6,y+7,4,8,'#5a381d');P(x+102,y+7,4,8,'#5a381d');['#7f5a9a','#c9823a','#4f8f6a','#a8434a','#4a7ab0','#c9a04a'].forEach((k,i)=>{const h=18+hs(i,x,3)*14|0;P(x+8+i*17,y-h,12,h,shade(k,-.25));P(x+8+i*17,y-h,3,h,k);P(x+11+i*17,y-h-6,6,6,shade(k,-.35))})});
   planks(g,0,186,500,119,'#94602f',17,5);P(0,182,500,5,'#cf9a60');P(0,187,500,3,'#4b2e18');loVin(g,.6)});
  [430,1170].forEach((x,i)=>{const s=Math.sin(t*1.4+i)*5;c.fillStyle=INK;c.fillRect(x-2+s*.3,96,4,60);c.fillRect(x-16+s,154,32,38);c.fillStyle='#ffd98a';c.fillRect(x-11+s,160,22,26);c.fillStyle='#fff6cf';c.fillRect(x-5+s,166,10,14);glowLo(c,x+s,174,150,'255,190,100',.5+.05*Math.sin(t*9+i))});
  if(d.turn>=4)return;const g=d.g,s=d.s;
  tx(c,s.n+' esconde  →  '+g.n+' adivinha',800,122,28,'#fff');
  if(d.phase==='pass'){tx(c,s.n+', monte a ordem secreta.',800,260,40,s.color);tx(c,'Os outros não podem olhar!',800,320,30,'#fff');if(m.state==='play'&&mine(s))uiBtn(c,630,520,340,90,'Sou '+s.n,()=>press(s,'b'),{size:32,fg:'#1a1205'});return}
  const setting=d.phase==='set',hide=setting&&!mine(s);
  hero(c,390,474,s,3.4,{noShadow:true,arms:d.phase==='done'&&!d.res[d.turn].won});hero(c,1210,474,g,3.4,{noShadow:true,arms:d.phase==='done'&&d.res[d.turn].won});tx(c,s.n,390,496,22,s.color);tx(c,g.n,1210,496,22,g.color);
  tx(c,setting?(mine(s)?s.n+': escolha a ordem secreta':s.n+' está escondendo a ordem...'):d.phase==='done'?(d.res[d.turn].won?'Descobriu!':'Acabaram as tentativas'):g.n+': '+d.log.length+' pergunta(s) · '+Math.max(0,Math.ceil(40-d.t))+' s',800,160,28,'#ffcf4a');
  if(!setting){[0,1,2].forEach(i=>this.bottle(c,690+i*110,254,d.secret?this.COL[d.secret[i]]:'#444',.42,d.phase!=='done'));tx(c,'Secreta',575,250,24,'#f0e2cd')}
  [0,1,2].forEach(i=>{const x=600+i*200,y=410-(d.sel===i?30+Math.sin(t*8)*3:0);shadowAt(c,x,484,58,11,.35);this.bottle(c,x,y,this.COL[d.arr[i]],1,hide);if(!hide)tx(c,this.NAME[d.arr[i]],x,512,24,'#fff');
   const p=this.actor(m);if(mine(p)&&d.cur===i&&(DEVICE!=='mobile'||PAD.used)&&d.phase!=='done')poly(c,[[x-18,542],[x+18,542],[x,526]],'#fff');
   if(mine(p)&&d.phase!=='done'&&m.state==='play')MG.hot.push({x:x-80,y:270,w:160,h:250,fn:()=>press(p,'g'+i)})});
  const p=this.actor(m);if(mine(p)&&d.phase!=='done'&&m.state==='play')uiBtn(c,630,552,340,70,setting?'Esconder':'Perguntar',()=>press(p,'b'),{size:30,fg:'#1a1205'});
  d.log.slice(-4).forEach((l,i)=>{const x=322+i*248;c.fillStyle=INK;c.fillRect(x-16,640,236,44);c.fillStyle='#f6ead0';c.fillRect(x-12,644,228,36);l.a.forEach((v,k)=>{dot(c,x+8+k*30,662,13,INK);dot(c,x+8+k*30,662,10,this.COL[v])});tx(c,l.hits+' certa'+(l.hits===1?'':'s'),x+152,663,24,'#2a170b')})}});
