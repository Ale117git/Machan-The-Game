MG.add({id:'barcos',nome:'Corrida de Barcos',cat:'Competição individual',goal:'Cruze a linha de chegada primeiro.',
 rules:['Cada toque é uma remada.','Quanto mais rápido tocar, mais rápido o barco vai.','A ordem de chegada define a classificação.'],
 pc:'Clique ou aperte Espaço bem rápido para remar.',touch:'Toque em REMAR o mais rápido que puder.',tune:'corrida',time:45,buttons:[{k:'a',label:'REMAR'}],
 init(m){m.players.forEach(p=>p.d={x:0,v:0,done:0,stroke:0})},
 bot(m,p,dt){const b=p.bot;b.c=(b.c??rnd(.2,.5))-dt;if(b.c<=0){press(p,'a');b.c=1/((4+p.skill*2.8)*(1-.3*p.dumb))*rnd(.75,1.35);if(Math.random()<.03)b.c+=.5}},
 update(m,dt){m.players.forEach(p=>{const d=p.d;const n=Math.min(2,p.hit.a||0);if(n&&!d.done){d.v+=n*24;d.stroke=1;sfx('splash');fx(m,this.px(d)-60,this.lane(p)+10,'#cdeeff',4,120)}
   d.v*=Math.pow(.18,dt);d.stroke=Math.max(0,d.stroke-dt*5);
   if(!d.done){d.x+=d.v*dt;if(d.x>=1000){d.x=1000;d.done=m.t;popText(m,F.x+F.w-90,this.lane(p),m.players.filter(q=>q.d.done).length+'º',p.color);sfx('coin')}}
   if(d.v>60&&Math.random()<.4)m.parts.push({x:this.px(d)-70,y:this.lane(p)+rnd(-10,20),vx:-80,vy:0,life:.4,col:'#ffffff',g:0,s:6})});
  if(m.players.every(p=>p.d.done))m.over=true},
 lane(p){return F.y+95+p.idx*140},px(d){return F.x+110+d.x/1000*(F.w-190)},
 place(m,p){return 1+m.players.filter(q=>this.score(m,q)>this.score(m,p)).length},
 score(m,p){return p.d.done?10000-p.d.done:p.d.x},
 hud(m,p){return p.d.done?'Chegou em '+p.d.done.toFixed(1)+' s':this.place(m,p)+'º · '+Math.round(p.d.x/10)+'%'},
 result(m,p){return p.d.done?p.d.done.toFixed(2)+' s':Math.round(p.d.x/10)+'% do percurso'},
 boat(col){return sprite('barco'+col,96,34,(P,c)=>{const S=(pts,k)=>poly(c,pts,k);S([[2,6],[72,6],[93,11],[76,30],[12,30]],shade(col,-.35));S([[4,7],[72,7],[90,11],[75,24],[9,24]],col);S([[4,7],[72,7],[90,11],[88,13],[5,13]],shade(col,.4));P(14,14,58,5,'#6d4629');P(14,14,58,1,'#4b2e18');[24,44,62].forEach(x=>{P(x,13,5,7,'#b98350');P(x,13,5,1,'#e0b47c')});P(12,26,64,2,'#f6f1e4')})},
 draw(m,c){const t=m.age;mgBack(c,'barcos',(g,P)=>{noiseFill(g,0,0,500,305,'#2480ae',.28,3,5);for(let x=0;x<500;x++){const a=9+nz(x*2,9)*10|0,b=8+nz(x*2,77)*10|0;P(x,0,1,a+3,'#c9a06a');P(x,a+3,1,2,'#8fd8ee');P(x,0,1,a,'#58a047');P(x,a-1,1,2,'#3c7a37');P(x,305-b-3,1,b+3,'#c9a06a');P(x,305-b-5,1,2,'#8fd8ee');P(x,305-b,1,b,'#58a047')}
   planks(g,0,18,88,268,'#a8733f',8,3);P(86,18,3,268,'#4b2e18');for(let i=0;i<5;i++){P(84,26+i*62,8,9,'#6d4629');P(84,26+i*62,8,2,'#cf9a60')}
   for(let j=0;j<54;j++)for(let i=0;i<3;i++)P(484+i*5,16+j*5,5,5,(i+j)%2?'#1c130f':'#fbf8ee')});
  for(let i=0;i<120;i++){const x=F.x+184+((hs(i,1,8)*790-t*(18+i%4*9))%790+790)%790,y=F.y+44+hs(i,2,8)*520,w=10+Math.sin(t*2+i)*6;c.fillStyle=i%3?'#3f9dc8':'#8fd8ee';c.fillRect(Math.round(x/2)*2,Math.round(y/2)*2,Math.round(w/2)*2,2)}
  for(let i=1;i<4;i++)for(let x=F.x+196;x<F.x+F.w-40;x+=34){const y=F.y+25+i*140+Math.sin(t*3+x)*2;c.fillStyle=INK;c.fillRect(x+9,y-7,16,14);c.fillStyle=(x/34|0)%2?'#e8543c':'#fbf8ee';c.fillRect(x+11,y-5,12,10);c.fillStyle='rgba(255,255,255,.5)';c.fillRect(x+11,y-5,12,3)}
  m.players.forEach(p=>{const d=p.d,x=this.px(d),y=this.lane(p)+Math.sin(t*4+p.idx)*3,a=d.stroke*1.6-.5;
   c.fillStyle='rgba(8,40,70,.4)';c.beginPath();c.ellipse(x+4,y+32,94,13,0,0,7);c.fill();for(let k=0;k<12;k++){const u=(t*1.6+k/12)%1,f=d.stroke*.7+.3;c.globalAlpha=(1-u)*f;c.fillStyle='#dff6ff';c.fillRect(Math.round((x-84-u*76)/2)*2,Math.round((y+24+(k%2?1:-1)*u*18)/2)*2,8,4)}c.globalAlpha=1;
   hero(c,x-4,y+14,p,3.6,{noShadow:true,dir:'r',walk:0});c.drawImage(this.boat(p.color),x-96,y-10,192,68);
   c.save();c.translate(x+8,y+4);c.rotate(a);c.fillStyle=INK;c.fillRect(-6,-10,12,64);c.fillRect(-13,40,26,30);c.fillStyle='#b98350';c.fillRect(-4,-8,8,60);c.fillStyle='#e0b47c';c.fillRect(-10,43,20,24);c.restore();
   tx(c,p.n+'  '+this.place(m,p)+'º',x,y-68,22,p.color)})}});
