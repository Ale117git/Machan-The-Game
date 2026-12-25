MG.add({id:'galinha',nome:'Roube a Galinha',cat:'Competição individual',goal:'Leve mais galinhas para o seu canto.',
 rules:['Pule o cercado para entrar e sair.','Pegue uma galinha e leve à área da sua cor.','Cada entrega vale 1 ponto.'],
 pc:'WASD/setas andam · Clique ou Espaço pula · Botão direito ou E pega.',touch:'Joystick anda · PULAR · PEGAR.',tune:'alegre',time:60,joy:true,buttons:[{k:'a',label:'PULAR'},{k:'b',label:'PEGAR'}],
 C:{x:620,y:260,w:360,h:280},
 init(m){const bases=[[310,106],[1140,106],[310,546],[1140,546]];
  m.players.forEach((p,i)=>{const[bx,by]=bases[i];p.d={bx,by,x:bx+75,y:by+90,n:0,z:0,air:0,hold:null,walk:0}});
  m.d.ch=[];for(let i=0;i<7;i++)m.d.ch.push(this.newChicken())},
 newChicken(){const C=this.C;return{x:rnd(C.x+40,C.x+C.w-40),y:rnd(C.y+50,C.y+C.h-30),vx:0,vy:0,t:0}},
 inside(x,y){const C=this.C;return x>C.x&&x<C.x+C.w&&y>C.y&&y<C.y+C.h},
 bot(m,p,dt){const d=p.d,b=p.bot,C=this.C;b.think=(b.think??0)-dt;
  let tx_,ty_;
  if(d.hold){tx_=d.bx+75;ty_=d.by+75}
  else{if(!b.ch||!m.d.ch.includes(b.ch)||b.think<=0){b.think=rnd(.6,1.4);b.ch=m.d.ch.slice().sort((a,z)=>Math.hypot(a.x-d.x,a.y-d.y)*rnd(.7,1.3)-Math.hypot(z.x-d.x,z.y-d.y))[0]}
   if(!b.ch)return;tx_=b.ch.x;ty_=b.ch.y;if(Math.hypot(tx_-d.x,ty_-d.y)<40&&Math.random()<dt*(3+p.skill*8)*(1-.72*p.dumb))press(p,'b')}
  const dx=tx_-d.x,dy=ty_-d.y,l=Math.hypot(dx,dy)||1;const sp=(.8+p.skill*.2)*(1-.3*p.dumb);p.ax=dx/l*sp;p.ay=dy/l*sp;
  if(!d.air&&this.inside(d.x+p.ax*55,d.y+p.ay*55)!==this.inside(d.x,d.y))press(p,'a')},
 update(m,dt){const C=this.C;
  m.d.ch.forEach(k=>{k.t-=dt;if(k.t<=0){k.t=rnd(.4,1.4);const a=rnd(0,6.28),s=Math.random()<.3?0:rnd(40,95);k.vx=Math.cos(a)*s;k.vy=Math.sin(a)*s}k.x=clamp(k.x+k.vx*dt,C.x+28,C.x+C.w-28);k.y=clamp(k.y+k.vy*dt,C.y+40,C.y+C.h-20)});
  m.players.forEach(p=>{const d=p.d,sp=d.hold?205:250;
   if(p.hit.a&&!d.air){d.air=.55;sfx('jump')}
   if(d.air){d.air=Math.max(0,d.air-dt);d.z=Math.sin((1-d.air/.55)*Math.PI)*60;if(!d.air){d.z=0;sfx('land')}}
   let nx=clamp(d.x+p.ax*sp*dt,F.x+24,F.x+F.w-24),ny=clamp(d.y+p.ay*sp*dt,F.y+60,F.y+F.h-6);
   if(!d.air){const was=this.inside(d.x,d.y);if(this.inside(nx,d.y)!==was)nx=d.x;if(this.inside(nx,ny)!==was)ny=d.y}
   d.walk+=Math.hypot(nx-d.x,ny-d.y)/22;d.x=nx;d.y=ny;
   if(p.hit.b&&!d.hold&&!d.air){const i=m.d.ch.findIndex(k=>Math.hypot(k.x-d.x,k.y-d.y)<52);if(i>=0){d.hold=m.d.ch.splice(i,1)[0];sfx('pass');fx(m,d.x,d.y-30,'#fff',10,150)}}
   if(d.hold&&!d.air&&d.x>d.bx&&d.x<d.bx+150&&d.y>d.by&&d.y<d.by+150){d.hold=null;d.n++;sfx('coin');popText(m,d.x,d.y-60,'+1',p.color);fx(m,d.x,d.y-20,p.color,18,220);m.d.ch.push(this.newChicken())}})},
 score(m,p){return p.d.n},hud(m,p){return p.d.n+' galinha'+(p.d.n===1?'':'s')},result(m,p){return this.hud(m,p)},
 chicken(c,x,y,flip_,t){shadowAt(c,x,y+1,15,5,.28);drawChickSprite(c,x,y+2,2,flip_,Math.floor(t*7+x)%2)},
 draw(m,c){const C=this.C;mgBack(c,'galinha',(g,P)=>{loGround(g,(x,y)=>{const a=x-160,b=y-82,w=C.w/2,h=C.h/2,n=(nz(x*3,y*3)-.5)*16;return a>-9+n&&b>-9+n&&a<w+9+n&&b<h+9+n?9:0});for(let i=0;i<90;i++){const x=C.x/2-150+8+hs(i,7,1)*(C.w/2-20),y=C.y/2-48+6+hs(i,8,2)*(C.h/2-12);P(x,y,6,1,i%2?'#f0d48a':'#d9b45c');if(i%3===0)P(x+2,y+1,4,1,'#b98a3a')}
   for(let i=0;i<14;i++){const x=hs(i,1,9)*480+8|0,y=hs(i,2,9)*280+10|0;if(x>150&&x<350&&y>70&&y<232)continue;P(x,y+2,1,4,'#2f6b2c');P(x-1,y,3,3,['#ee6f97','#f6cf57','#fdf6ea'][i%3]);P(x,y+1,1,1,'#f2b134')}});
  m.players.forEach(p=>{const d=p.d;for(let j=0;j<10;j++)for(let i=0;i<10;i++){c.fillStyle=(i+j)%2?p.color:'#fbf4e6';c.fillRect(d.bx+5+i*14,d.by+5+j*14,14,14)}c.strokeStyle=INK;c.lineWidth=4;c.strokeRect(d.bx+4,d.by+4,142,142);c.strokeStyle='#fbf4e6';c.lineWidth=4;c.strokeRect(d.bx+9,d.by+9,132,132);for(let i=0;i<Math.min(d.n,9);i++)this.chicken(c,d.bx+32+(i%3)*42,d.by+74+Math.floor(i/3)*30,false,0)});
  const post=(x,y)=>{const s=sprite('estaca',10,24,P=>{P(1,2,8,21,'#93663d');P(1,2,3,21,'#c08c58');P(7,2,2,21,'#5a381d');P(2,1,6,1,'#c08c58')});c.drawImage(s,x-10,y-38,20,48)},rail=(x,y,w)=>{c.fillStyle=INK;c.fillRect(x,y-2,w,12);c.fillStyle='#a8733f';c.fillRect(x,y,w,8);c.fillStyle='#cf9a60';c.fillRect(x,y,w,2)},vr=(x)=>{c.fillStyle=INK;c.fillRect(x-6,C.y-16,12,C.h);c.fillStyle='#93663d';c.fillRect(x-4,C.y-16,8,C.h);c.fillStyle='#c08c58';c.fillRect(x-4,C.y-16,2,C.h)};
  rail(C.x,C.y-26,C.w);rail(C.x,C.y-10,C.w);vr(C.x);vr(C.x+C.w);for(let i=0;i<=6;i++)post(C.x+i*60,C.y);for(let j=1;j<=4;j++){post(C.x,C.y+j*56);post(C.x+C.w,C.y+j*56)}
  const ents=m.d.ch.map(k=>({y:k.y,d:()=>this.chicken(c,k.x,k.y,k.vx<0,m.age)}));
  m.players.forEach(p=>{const d=p.d;ents.push({y:d.y,d:()=>{hero(c,d.x,d.y,p,3.4,{walk:d.walk,z:d.z,arms:!!d.hold});if(d.hold)drawChickSprite(c,d.x,d.y-d.z-66,2,p.dir==='l',Math.floor(m.age*12)%2);tx(c,p.n,d.x,d.y-d.z-(d.hold?116:86),20,p.color)}})});
  ents.sort((a,b)=>a.y-b.y).forEach(e=>e.d());
  rail(C.x,C.y+C.h-24,C.w);rail(C.x,C.y+C.h-8,C.w);for(let i=0;i<=6;i++)post(C.x+i*60,C.y+C.h)}});
