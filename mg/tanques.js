MG.add({id:'tanques',nome:'Batalha de Tanques',cat:'Sobrevivência competitiva',goal:'Seja o último tanque inteiro.',
 rules:['Só dá para atirar PARADO.','Os tiros ricocheteiam nas paredes.','Cuidado: o seu próprio tiro também acerta você.'],
 pc:'WASD/setas movem e miram · solte e clique (ou Espaço) para atirar.',touch:'Joystick move e mira · solte e toque em ATIRAR.',tune:'tensa',time:75,joy:true,buttons:[{k:'a',label:'ATIRAR'}],
 W:[[520,220,40,170],[1040,220,40,170],[520,520,200,40],[880,520,200,40],[740,330,120,50],[730,160,140,40]],
 init(m){const s=[[360,160,0],[1240,160,3.14],[360,640,0],[1240,640,3.14]];m.players.forEach((p,i)=>p.d={x:s[i][0],y:s[i][1],a:s[i][2],alive:true,die:0,cool:1,still:0,walk:0});m.d.b=[]},
 solid(x,y,r){if(x-r<F.x||x+r>F.x+F.w||y-r<F.y||y+r>F.y+F.h)return true;return this.W.some(w=>x+r>w[0]&&x-r<w[0]+w[2]&&y+r>w[1]&&y-r<w[1]+w[3])},
 stepBullet(b,dt){let nx=b.x+b.vx*dt,ny=b.y+b.vy*dt,hit=false;if(this.solid(nx,b.y,6)){b.vx=-b.vx;nx=b.x;hit=true}if(this.solid(nx,ny,6)){b.vy=-b.vy;ny=b.y;hit=true}b.x=nx;b.y=ny;return hit},
 /* o bot simula a trajetória (com 2 ricochetes) para decidir se atira */
 aim(m,p,ang){const b={x:p.d.x+Math.cos(ang)*40,y:p.d.y+Math.sin(ang)*40,vx:Math.cos(ang)*430,vy:Math.sin(ang)*430};if(this.solid(b.x,b.y,6))return false;let n=0;
  for(let i=0;i<70&&n<=2;i++){if(this.stepBullet(b,1/30))n++;for(const q of m.players){if(!q.d.alive)continue;if(Math.hypot(q.d.x-b.x,q.d.y-b.y)<30)return q!==p}}return false},
 bot(m,p,dt){const d=p.d,b=p.bot;if(!d.alive)return;
  const danger=m.d.b.find(s=>{const dx=d.x-s.x,dy=d.y-s.y,l=Math.hypot(dx,dy);return l<150&&(dx*s.vx+dy*s.vy)/(l*430)>.9&&(s.owner!==p||s.n>0)});
  if(danger&&p.skill>.45&&Math.random()<.9){const s=(d.x-danger.x)*danger.vy-(d.y-danger.y)*danger.vx>0?1:-1;p.ax=s*danger.vy/430;p.ay=-s*danger.vx/430;b.shot=null;return}
  if(b.shot){b.shot.t-=dt;if(b.shot.stage===0){p.ax=Math.cos(b.shot.ang);p.ay=Math.sin(b.shot.ang);b.shot.stage=1}else if(b.shot.t<=0){press(p,'a');b.shot=null;b.think=rnd(1.8,3.6)+p.dumb*1.2}return}
  b.think=(b.think??rnd(.8,1.8))-dt;
  if(m.t>3&&b.think<=0&&d.cool<=0){const st=rnd(0,6.28);for(let i=0;i<24;i++){const a=st+i*Math.PI/12;if(this.aim(m,p,a)){b.shot={ang:a+rnd(-.34,.34)*(1.2-p.skill+p.dumb*.6),t:.45+rnd(.1,.7)*(1.2-p.skill),stage:0};return}}b.think=rnd(.8,1.6)}
  b.wt=(b.wt??0)-dt;if(b.wt<=0){b.wt=rnd(.5,1.3);b.wa=rnd(0,6.28)}if(this.solid(d.x+Math.cos(b.wa)*45,d.y+Math.sin(b.wa)*45,24))b.wa+=1.7;p.ax=Math.cos(b.wa);p.ay=Math.sin(b.wa)},
 update(m,dt){m.players.forEach(p=>{const d=p.d;if(!d.alive)return;d.cool-=dt;const l=Math.hypot(p.ax,p.ay);
   if(l>.15){d.a=Math.atan2(p.ay,p.ax);d.still=0;const nx=d.x+p.ax*150*dt,ny=d.y+p.ay*150*dt;if(!this.solid(nx,d.y,24)){d.x=nx;d.walk+=dt*10}if(!this.solid(d.x,ny,24)){d.y=ny;d.walk+=dt*10}}else d.still+=dt;
   if(p.hit.a&&l<=.15&&d.cool<=0&&m.d.b.filter(s=>s.owner===p).length<2){d.cool=.9;const x=d.x+Math.cos(d.a)*40,y=d.y+Math.sin(d.a)*40,s={x,y,vx:Math.cos(d.a)*430,vy:Math.sin(d.a)*430,owner:p,n:0,life:4};if(this.solid(x,y,6)){s.x=d.x;s.y=d.y;s.vx=-s.vx;s.vy=-s.vy;s.n=1}m.d.b.push(s);sfx('shot');fx(m,x,y,'#ffd873',8,140,0)}});
  m.d.b.forEach(s=>{for(let k=0;k<3;k++){if(this.stepBullet(s,dt/3)){s.n++;sfx('bounce');fx(m,s.x,s.y,'#fff',4,100,0)}
     for(const q of m.players){const d=q.d;if(!d.alive||(q===s.owner&&s.n===0))continue;if(Math.hypot(d.x-s.x,d.y-s.y)<28&&s.life>0){d.alive=false;d.die=m.t;s.life=0;sfx('boom');m.shake=14;fx(m,d.x,d.y,q.color,40,360);fx(m,d.x,d.y,'#555',20,160,-60);popText(m,d.x,d.y-40,q.n+' eliminado',q.color)}}}
   s.life-=dt;if(s.n>4)s.life=0});m.d.b=m.d.b.filter(s=>s.life>0);
  if(m.players.filter(p=>p.d.alive).length<=1)m.over=true},
 score(m,p){return p.d.alive?1000:p.d.die},status(m){return m.players.filter(p=>p.d.alive).length+' tanques vivos'},
 hud(m,p){return p.d.alive?'vivo':'eliminado'},result(m,p){return p.d.alive?'sobreviveu':'caiu aos '+Math.round(p.d.die)+' s'},
 draw(m,c){mgBack(c,'tanques',(g,P)=>{loGround(g,(x,y)=>nz(x+40,y+90)>.68?3:9);for(let i=0;i<7;i++){let x=hs(i,1,41)*500,y=hs(i,2,41)*305,a=hs(i,3,41)*6;for(let k=0;k<60;k++){a+=(hs(i,k,42)-.5)*.16;x+=Math.cos(a)*4;y+=Math.sin(a)*4;const nx=-Math.sin(a)*9,ny=Math.cos(a)*9;[1,-1].forEach(s=>P(x+nx*s,y+ny*s,4,3,'rgba(70,40,25,.35)'))}}
   for(let i=0;i<9;i++){const x=20+hs(i,1,43)*460,y=15+hs(i,2,43)*270;g.fillStyle='rgba(50,28,20,.4)';g.beginPath();g.ellipse(x,y,9,6,0,0,7);g.fill();g.fillStyle='rgba(235,195,140,.35)';g.fillRect(x-8,y+5,16,1)}});
  this.W.forEach((w,i)=>{const s=SPR['muro'+w.join()]||(SPR['muro'+w.join()]=(()=>{const W2=w[2]/2+6,H2=w[3]/2+12,b=mkCv(W2,H2),g=b.getContext('2d'),P=(x,y,a,h,k)=>{g.fillStyle=k;g.fillRect(x,y,a,h)};P(4,6,W2-4,H2-6,'rgba(30,14,20,.35)');P(0,0,W2-4,H2-4,INK);for(let y=1;y<H2-5;y+=9){const r=(y/9)|0,fr=y>H2-16;for(let x=1-(r%2)*7;x<W2-5;x+=14){const a=Math.max(1,x),q=Math.min(W2-5,x+13),k=fr?'#a8834e':'#d3ac6c';if(q<=a)continue;P(a,y,q-a,Math.min(8,H2-5-y),k);P(a,y,q-a,2,shade(k,.28));P(a,y+6,q-a,2,shade(k,-.25));P(a+((q-a)/2|0),y+3,1,3,shade(k,-.3))}}return b})());c.drawImage(s,w[0]-2,w[1]-2,s.width*2,s.height*2)});
  m.players.forEach(p=>{const d=p.d,x=d.x,y=d.y;shadowAt(c,x+3,y+8,36,28,.3);c.save();c.translate(x,y);c.rotate(d.a);
   if(!d.alive){c.fillStyle=INK;c.fillRect(-32,-26,64,52);c.fillStyle='#4a3f3a';c.fillRect(-27,-21,54,42);c.fillStyle='#2c2422';c.fillRect(-14,-12,26,22);c.restore();for(let i=0;i<6;i++){const u=(m.age*.5+i/6)%1;c.globalAlpha=(1-u)*.6;dot(c,x+Math.sin(i*3+u*3)*10,y-u*70,8+u*12,'#4a4450')}c.globalAlpha=1;const f=Math.sin(m.age*14)*5;poly(c,[[x-14,y+6],[x+14,y+6],[x+f,y-28]],'#e8542a');poly(c,[[x-7,y+6],[x+7,y+6],[x+f*.6,y-14]],'#ffd35a');return}
   [-30,18].forEach(v=>{c.fillStyle=INK;c.fillRect(-36,v-2,72,16);c.fillStyle='#3d3944';c.fillRect(-34,v,68,12);for(let i=0;i<8;i++){c.fillStyle='#6d6878';c.fillRect(-34+((i*9+d.walk*6)%66+66)%66,v,4,12)}});
   c.fillStyle=INK;c.fillRect(-30,-22,60,44);c.fillStyle=p.color;c.fillRect(-26,-18,52,36);c.fillStyle=shade(p.color,.35);c.fillRect(-26,-18,52,6);c.fillStyle=shade(p.color,-.3);c.fillRect(-26,12,52,6);c.fillStyle='rgba(0,0,0,.22)';c.fillRect(-24,-8,8,16);
   c.fillStyle=INK;c.fillRect(0,-9,54,18);c.fillStyle='#5b5666';c.fillRect(2,-5,48,10);c.fillStyle='#8f8a9c';c.fillRect(2,-5,48,4);c.fillStyle=INK;c.fillRect(44,-10,12,20);dot(c,0,0,18,INK);dot(c,0,0,14,shade(p.color,-.12));dot(c,-2,-2,10,shade(p.color,.18));dot(c,-3,-4,4,'#ffffffaa');c.restore();
   tx(c,p.n,x,y-52,20,p.color);if(d.still>.05&&d.cool<=0){c.fillStyle='#fff6cf';for(let k=0;k<7;k++){const r=66+k*16+(m.age*40)%16;c.globalAlpha=1-k/7;c.fillRect(x+Math.cos(d.a)*r-3,y+Math.sin(d.a)*r-3,6,6)}c.globalAlpha=1}});
  m.d.b.forEach(s=>{for(let k=1;k<6;k++){c.globalAlpha=.6-k*.1;dot(c,s.x-s.vx*.012*k,s.y-s.vy*.012*k,8-k,'#ffd9a0')}c.globalAlpha=1;dot(c,s.x,s.y,11,INK);dot(c,s.x,s.y,8,'#ffb03a');dot(c,s.x-2,s.y-2,4,'#fff6cf');glowLo(c,s.x,s.y,34,'255,180,80',.6)})}});
