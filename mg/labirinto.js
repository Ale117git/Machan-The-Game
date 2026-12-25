MG.add({id:'labirinto',nome:'Labirinto Maluco',cat:'Corrida',goal:'Chegue primeiro à saída no centro.',
 rules:['Todos largam juntos, um em cada canto.','Os quatro lados são iguais (espelhados).','Algumas paredes mudam de lugar.','A lama deixa você lento.'],
 pc:'WASD ou setas para andar.',touch:'Use o joystick.',tune:'alegre',time:90,joy:true,
 W:17,H:11,S:54,X:341,Y:104,
 /* paredes: bit 1=direita, 2=baixo. O sorteio é espelhado para os 4 cantos serem iguais */
 mirror(x,y,side){const W=this.W,H=this.H,o=[[x,y,side]];const mx=side===1?[W-2-x,y,1]:[W-1-x,y,2];o.push(mx);o.slice().forEach(([a,b,s])=>o.push(s===2?[a,H-2-b,2]:[a,H-1-b,1]));return o},
 set(g,x,y,s,v){if(x<0||y<0||x>=this.W||y>=this.H||(s===1&&x>=this.W-1)||(s===2&&y>=this.H-1))return;const i=y*this.W+x;g[i]=v?g[i]|s:g[i]&~s},
 open(g,x,y,dx,dy){const W=this.W;if(x+dx<0||y+dy<0||x+dx>=W||y+dy>=this.H)return false;if(dx===1)return!(g[y*W+x]&1);if(dx===-1)return!(g[y*W+x-1]&1);if(dy===1)return!(g[y*W+x]&2);return!(g[(y-1)*W+x]&2)},
 dist(g){const W=this.W,D=new Array(W*this.H).fill(999),goal=5*W+8,q=[goal];D[goal]=0;while(q.length){const k=q.shift(),x=k%W,y=(k/W)|0;[[1,0],[-1,0],[0,1],[0,-1]].forEach(([dx,dy])=>{if(this.open(g,x,y,dx,dy)){const n=(y+dy)*W+x+dx;if(D[n]>D[k]+1){D[n]=D[k]+1;q.push(n)}}})}return D},
 build(){const W=this.W,H=this.H,g=new Array(W*H).fill(3),seen=new Set(),QW=9,QH=6;
  const carve=(x,y)=>{seen.add(y*W+x);for(const[dx,dy]of shuffle([[1,0],[-1,0],[0,1],[0,-1]])){const a=x+dx,b=y+dy;if(a<0||b<0||a>=QW||b>=QH||seen.has(b*W+a))continue;const s=dx?1:2;this.mirror(Math.min(x,a),Math.min(y,b),s).forEach(([p,q,t])=>this.set(g,p,q,t,0));carve(a,b)}};carve(0,0);
  for(let i=0;i<2;i++){const x=(Math.random()*8)|0,y=(Math.random()*5)|0,s=Math.random()<.5?1:2;this.mirror(x,y,s).forEach(([p,q,t])=>this.set(g,p,q,t,0))}return g},
 init(m){let g,n=0;do g=this.build();while(this.dist(g)[0]<24&&++n<60);s=[[0,0],[16,0],[0,10],[16,10]];m.d={g,D:this.dist(g),next:8,changed:[],flash:0,mud:[]};
  const mx=2+(Math.random()*4|0),my=1+(Math.random()*3|0);[[mx,my],[16-mx,my],[mx,10-my],[16-mx,10-my]].forEach(a=>m.d.mud.push(a[1]*17+a[0]));
  m.players.forEach((p,i)=>p.d={cx:s[i][0],cy:s[i][1],fx:s[i][0],fy:s[i][1],k:1,done:0,walk:0})},
 bot(m,p,dt){const d=p.d,b=p.bot;if(d.done||d.k<1)return;b.w=(b.w??rnd(.3,.9))-dt;if(b.w>0)return;
  const k=d.cy*17+d.cx;const opts=[[1,0],[-1,0],[0,1],[0,-1]].filter(([x,y])=>this.open(m.d.g,d.cx,d.cy,x,y));if(!opts.length)return;
  opts.sort((a,z)=>m.d.D[k+a[1]*17+a[0]]-m.d.D[k+z[1]*17+z[0]]);let c=opts[0];
  if(opts.length>2&&Math.random()<.28*(1.1-p.skill)+.24*p.dumb){const o=opts.filter(([x,y])=>!b.dir||x!==-b.dir[0]||y!==-b.dir[1]);c=pick(o.length?o:opts);b.w=rnd(.2,.6)}else if(Math.random()<.05+.1*p.dumb){b.w=rnd(.3,.8)}
  b.dir=c;p.ax=c[0];p.ay=c[1];b.w=(1-p.skill)*.09+p.dumb*.17},
 update(m,dt){const d=m.d;d.flash=Math.max(0,d.flash-dt);
  if(m.t>d.next){d.next+=7;for(let tries=0;tries<30;tries++){const g=d.g.slice(),ch=[];for(let i=0;i<3;i++){const x=(Math.random()*8)|0,y=(Math.random()*5)|0,s=Math.random()<.5?1:2,add=!(g[y*17+x]&s);this.mirror(x,y,s).forEach(([a,b,t])=>{this.set(g,a,b,t,add);ch.push([a,b,t,add])})}
     const D=this.dist(g);if(m.players.every(p=>D[p.d.cy*17+p.d.cx]<999&&D[p.d.fy*17+p.d.fx]<999)){d.g=g;d.D=D;d.changed=ch;d.flash=1.5;sfx('crack');break}}}
  m.players.forEach(p=>{const e=p.d;if(e.done)return;
   if(e.k<1){const slow=d.mud.includes(e.cy*17+e.cx)?.45:1;e.k=Math.min(1,e.k+dt*6*slow);e.walk+=dt*12}
   if(e.k>=1){e.fx=e.cx;e.fy=e.cy;const tryDir=(x,y)=>{if((x||y)&&this.open(d.g,e.cx,e.cy,x,y)){e.cx+=x;e.cy+=y;e.k=0;return true}return false};
    const hx=Math.abs(p.ax)>.25?Math.sign(p.ax):0,hy=Math.abs(p.ay)>.25?Math.sign(p.ay):0;
    if(Math.abs(p.ax)>Math.abs(p.ay)){if(!tryDir(hx,0))tryDir(0,hy)}else if(!tryDir(0,hy))tryDir(hx,0)}
   if(e.cx===8&&e.cy===5&&e.k>=1){e.done=m.t;sfx('coin');const[x,y]=this.pt(8,5);fx(m,x,y,p.color,30,300);popText(m,x,y-40,p.n+' saiu!',p.color);if(!d.first){d.first=m.t}}});
  if(m.players.filter(p=>p.d.done).length>=3||(d.first&&m.t>d.first+20))m.over=true},
 pt(x,y){return[this.X+(x+.5)*this.S,this.Y+(y+.5)*this.S]},
 score(m,p){return p.d.done?10000-p.d.done:-m.d.D[p.d.cy*17+p.d.cx]},hud(m,p){return p.d.done?'saiu em '+p.d.done.toFixed(1)+' s':'faltam '+m.d.D[p.d.cy*17+p.d.cx]},result(m,p){return this.hud(m,p)},
 hedge(v,hi){return sprite('cerca'+v+(hi?1:0),v?13:38,v?42:17,P=>{const w=v?11:36,h=v?40:15,cs=hi?['#c9582a','#f0843c','#ffb060','#ffd9a0']:['#23552f','#357a3a','#4c9a46','#7cc25c'];for(let y=1;y<h+1;y++)for(let x=1;x<w+1;x++){if((x<2||x>w-1)&&(y<2||y>h-1))continue;const side=y>h-4;let k=.55+(nz(x*13+v*70,y*13)-.5)*1.5-(y/h)*.25;P(x,y,1,1,side?shade(cs[0],-.25):cs[clamp(k*4|0,0,3)])}if(!hi)[[5,4],[24,7]].forEach((a,i)=>{const x=v?a[1]-2:a[0],y=v?a[0]+4:a[1]-2;P(x,y,2,2,i?'#ee6f97':'#fdf6ea')})})},
 draw(m,c){const d=m.d,S=this.S,X=this.X,Y=this.Y,t=m.age;mgBack(c,'labirinto',(g,P)=>{loGround(g,0);const x0=(X-300)/2,y0=(Y-96)/2,s=groundTex(17*27,11*27,2);g.drawImage(s,x0,y0);for(let i=0;i<17;i++)for(let j=0;j<11;j++)if((i+j)%2){g.fillStyle='rgba(255,240,200,.10)';g.fillRect(x0+i*27,y0+j*27,27,27)}});
  d.mud.forEach(k=>{const[x,y]=this.pt(k%17,(k/17)|0);c.fillStyle='#5a3a22';c.beginPath();c.ellipse(x,y+2,25,18,0,0,7);c.fill();c.fillStyle='#7d5236';c.beginPath();c.ellipse(x,y,22+Math.sin(t*3+k)*2,15,0,0,7);c.fill();dot(c,x-6+Math.sin(t*4)*4,y-3,4,'#a8744c');dot(c,x+8,y+4,3,'#a8744c')});
  const[gx,gy]=this.pt(8,5);glowLo(c,gx,gy,60+Math.sin(t*5)*8,'255,210,90',.8);starShape(c,gx,gy,24,INK,Math.sin(t*2)*.3);starShape(c,gx,gy,19,'#ffcf4a',Math.sin(t*2)*.3);
  const wall=(x,y,s,hi)=>{const px=X+x*S,py=Y+y*S,v=s===1,q=this.hedge(v,hi);if(v){c.fillStyle='rgba(30,14,20,.28)';c.fillRect(px+S+8,py-2,8,S+8);c.drawImage(q,px+S-12,py-16,26,84)}else{c.fillStyle='rgba(30,14,20,.28)';c.fillRect(px-6,py+S+10,S+16,8);c.drawImage(q,px-10,py+S-18,76,34)}};
  const ents=[],fl=d.flash>0&&Math.floor(d.flash*8)%2,isNew=(x,y,s)=>fl&&d.changed.some(a=>a[3]&&a[0]===x&&a[1]===y&&a[2]===s);
  for(let y=0;y<11;y++)for(let x=0;x<17;x++){const v=d.g[y*17+x];if(v&2&&y<10)ents.push({y:(y+1)*S,d:()=>wall(x,y,2,isNew(x,y,2))});if(v&1&&x<16)ents.push({y:(y+1)*S-6,d:()=>wall(x,y,1,isNew(x,y,1))})}
  for(let x=0;x<17;x++)ents.push({y:0,d:()=>wall(x,-1,2)},{y:11*S+1,d:()=>wall(x,10,2)});for(let y=0;y<11;y++)ents.push({y:(y+1)*S-6,d:()=>{wall(-1,y,1);wall(16,y,1)}});
  m.players.forEach(p=>{const e=p.d,x=lerp(e.fx,e.cx,e.k),y=lerp(e.fy,e.cy,e.k),[a,b]=this.pt(x,y);ents.push({y:(y+.5)*S+20,d:()=>{hero(c,a,b+20,p,2.2,{walk:e.walk,sc:.8});if(p.human)tx(c,p.n,a,b-50,18,p.color)}})});
  ents.sort((a,b)=>a.y-b.y).forEach(e=>e.d());
  m.players.forEach(p=>{const e=p.d,[a,b]=this.pt(lerp(e.fx,e.cx,e.k),lerp(e.fy,e.cy,e.k));if(!p.human){dot(c,a,b-50,7,INK);dot(c,a,b-50,5,p.color)}});
  if(d.flash>0)tx(c,'As paredes mudaram!',800,130,30,'#ffb060')}});
