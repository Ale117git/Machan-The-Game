MG.add({id:'lava',nome:'Fuga da Lava',cat:'Sobrevivência e plataforma',goal:'Suba e seja o último fora da lava.',
 rules:['Pule de plataforma em plataforma.','As plataformas laranja quebram.','A lava sobe cada vez mais rápido.','Tocou na lava, está fora.'],
 pc:'A/D ou setas andam · Clique, Espaço ou W pula.',touch:'Joystick para os lados · PULAR.',tune:'tensa',time:90,joy:true,buttons:[{k:'a',label:'PULAR'}],
 init(m){m.d={pl:[],top:640,row:0,lava:790,cam:0};m.d.pl.push({x:F.x,y:640,w:F.w,row:0,temp:false});this.grow(m,-600);
  m.players.forEach((p,i)=>p.d={x:520+i*190,y:640,vx:0,vy:0,on:m.d.pl[0],alive:true,die:0,walk:0,high:0})},
 /* duas plataformas por andar, sempre alcançáveis pela do andar de baixo */
 grow(m,until){const d=m.d;d.anchor=d.anchor??800;while(d.top>until){d.top-=92;d.row++;const off=(Math.random()<.5?-1:1)*rnd(100,230);let a=d.anchor+off;if(a<F.x+110||a>F.x+F.w-110)a=d.anchor-off;d.anchor=a;
   d.pl.push({x:a-85,y:d.top,w:170,row:d.row,temp:d.row>3&&Math.random()<.3,main:true});const b=a<800?rnd(a+230,F.x+F.w-90):rnd(F.x+90,a-230);d.pl.push({x:b-70,y:d.top,w:140,row:d.row,temp:d.row>2&&Math.random()<.45})}},
 bot(m,p,dt){const e=p.d,b=p.bot;if(!e.alive)return;if(e.on){b.from=e.on.row;const up=m.d.pl.filter(q=>q.row===e.on.row+1&&!q.gone);const t=up.sort((a,z)=>Math.abs(a.x+a.w/2-e.x)-Math.abs(z.x+z.w/2-e.x))[0];if(t!==b.t){b.t=t;b.wait=rnd(.08,.5)*(1.3-p.skill)+p.dumb*rnd(.1,.6);b.err=rnd(-1,1)*((1-p.skill)*80+p.dumb*42)}}
  const t=b.t;if(!t)return;const cx=t.x+t.w/2+(b.err||0),dx=cx-e.x;
  if(e.on){b.wait-=dt;const o=e.on,edge=clamp(cx,o.x+8,o.x+o.w-8);if(Math.abs(dx)>170&&Math.abs(edge-e.x)>10)p.ax=Math.sign(edge-e.x);else if(b.wait<=0){press(p,'a');p.ax=clamp(dx/40,-1,1)}}else p.ax=clamp(dx/30,-1,1)},
 update(m,dt){const d=m.d;d.lava-=(m.t<3?0:16+m.t*1.15)*dt;
  m.players.forEach(p=>{const e=p.d;if(!e.alive)return;e.vx=p.ax*300;if((p.hit.a||p.hit.up)&&e.on){e.vy=-680;e.on=null;sfx('jump')}
   const nx=clamp(e.x+e.vx*dt,F.x+16,F.x+F.w-16);e.walk+=Math.abs(nx-e.x)/20;e.x=nx;
   if(e.on){if(e.on.gone||e.x<e.on.x-10||e.x>e.on.x+e.on.w+10){e.on=null;e.vy=0}}
   if(!e.on){const py=e.y;e.vy=Math.min(900,e.vy+1700*dt);e.y+=e.vy*dt;if(e.vy>0){const q=d.pl.find(q=>!q.gone&&py<=q.y+1&&e.y>=q.y&&e.x>q.x-10&&e.x<q.x+q.w+10);if(q){e.y=q.y;e.vy=0;e.on=q;e.high=Math.max(e.high,q.row);sfx('land')}}}
   if(e.on&&e.on.temp&&e.on.t==null){e.on.t=.9;sfx('crack')}
   if(e.y>d.lava+6){e.alive=false;e.die=m.t;sfx('boom');fx(m,e.x,this.sy(d,d.lava),'#ff8a2a',34,340);popText(m,e.x,this.sy(d,d.lava)-50,p.n+' caiu na lava',p.color)}});
  d.pl.forEach(q=>{if(q.t!=null&&!q.gone){q.t-=dt;if(q.t<=0){q.gone=true;fx(m,q.x+q.w/2,this.sy(d,q.y),'#d8703a',14,160,600)}}});
  const alive=m.players.filter(p=>p.d.alive);const humans=alive.filter(p=>p.human),ref=humans.length?humans:alive;
  if(ref.length){const top=Math.min(...ref.map(p=>p.d.y));d.cam=Math.min(d.cam,d.cam+(top-330-d.cam)*Math.min(1,dt*4),d.lava-690)}
  this.grow(m,d.cam-200);d.pl=d.pl.filter(q=>q.y<d.lava+100);if(alive.length<=1)m.over=true},
 sy(d,y){return y-d.cam},
 score(m,p){return p.d.alive?1000+p.d.high:p.d.die},hud(m,p){return (p.d.alive?'andar ':'caiu no andar ')+p.d.high},result(m,p){return this.hud(m,p)},
 status(m){return m.players.filter(p=>p.d.alive).length+' subindo'},
 plat(w,tmp){return sprite('plat'+(w|0)+tmp,(w/2|0)+4,24,P=>{const n=(w/2|0),k=tmp?'#c9763a':'#7c788c';P(1,1,n+2,16,shade(k,-.3));for(let x=1;x<n+2;x++){const h=nz(x*9,tmp*40+3);P(x,1,1,4,shade(k,.3));P(x,5,1,8,shade(k,(h-.5)*.6));P(x,13,1,3+h*7|0,shade(k,-.35))}for(let x=8;x<n-4;x+=17){P(x,5,1,8,shade(k,-.45));P(x+1,9,9,1,shade(k,-.3))}if(!tmp)for(let x=2;x<n;x+=3)if(hs(x,3,9)>.4)P(x,1,2,2+hs(x,4,9)*3|0,'#5a8f4c');if(tmp)for(let x=6;x<n-4;x+=12){P(x,6,3,2,'#5a2410');P(x+3,8,2,3,'#5a2410')}})},
 draw(m,c){const d=m.d,t=m.age;mgBack(c,'lava',(g,P)=>{dith(g,0,0,500,305,['#150d24','#231430','#3a1a36','#5c2434','#8a3326'])});
  const rk=SPR.rocha||(SPR.rocha=(()=>{const b=mkCv(500,400),g=b.getContext('2d');for(let i=0;i<46;i++){const x=hs(i,1,61)*500|0,y=hs(i,2,61)*380|0,w=22+hs(i,3,61)*34|0,h=12+hs(i,4,61)*16|0;[[0,0],[0,-400]].forEach(o=>{g.fillStyle='rgba(20,8,24,.35)';g.fillRect(x,y+o[1],w,h);g.fillStyle='rgba(255,170,120,.09)';g.fillRect(x,y+o[1],w,2);g.fillRect(x,y+o[1],2,h)})}for(let y=0;y<400;y++){const l=14+(NZ[((y*2)&255)<<8|10])*34|0,r=14+(NZ[((y*2)&255)<<8|120])*34|0;g.fillStyle='#1c0f24';g.fillRect(0,y,l,1);g.fillRect(500-r,y,r,1);g.fillStyle='#4a2338';g.fillRect(l-2,y,2,1);g.fillRect(500-r,y,2,1)}return b})()),oy=((-d.cam*.5)%800+800)%800;[oy-800,oy].forEach(y=>c.drawImage(rk,F.x,F.y+Math.round(y/2)*2,1000,800));
  d.pl.forEach(q=>{if(q.gone)return;const y=this.sy(d,q.y),j=q.t!=null?Math.round(rnd(-1,1))*2:0;if(y<F.y-50||y>F.y+F.h+30)return;const s=this.plat(q.w,q.temp?1:0);c.drawImage(s,q.x+j-4,y-2,s.width*2,48)});
  m.players.forEach(p=>{const e=p.d;if(e.alive){const y=this.sy(d,e.y);hero(c,e.x,y,p,3,{walk:e.walk,arms:!e.on,noShadow:!e.on,name:p.n});if(y>F.y+F.h)poly(c,[[e.x-16,F.y+F.h-30],[e.x+16,F.y+F.h-30],[e.x,F.y+F.h-6]],p.color)}});
  const ly=this.sy(d,d.lava);c.save();c.globalCompositeOperation='lighter';const gl=c.createLinearGradient(0,ly-260,0,ly);gl.addColorStop(0,'rgba(255,90,30,0)');gl.addColorStop(1,'rgba(255,90,30,.42)');c.fillStyle=gl;c.fillRect(F.x,ly-260,F.w,260);c.restore();
  ['#7a1420','#d8321a','#ff7a24','#ffc24a'].forEach((col,k)=>{c.fillStyle=col;for(let x=0;x<F.w;x+=4){const y=ly-8+k*13+Math.sin(x/52+t*(2+k*.5)+k)*8+Math.sin(x/19-t*2.4+k*2)*4;c.fillRect(F.x+x,Math.round(y/2)*2,4,k===3?6:900)}});for(let i=0;i<16;i++){const u=(t*.4+hs(i,7,3))%1,x=F.x+hs(i,8,3)*F.w;dot(c,x,ly+60+hs(i,9,3)*120,u*12,'#ffb03a');dot(c,x,ly+60+hs(i,9,3)*120,u*7,'#ff7a24')}
  for(let i=0;i<34;i++){const k=(t*.45+hs(i,3,3))%1;c.globalAlpha=1-k;c.fillStyle=i%2?'#ffd35a':'#ff7a24';c.fillRect(Math.round((F.x+hs(i,4,4)*F.w+Math.sin(t*2+i)*16)/2)*2,Math.round((ly-k*260)/2)*2,4,4)}c.globalAlpha=1}});
