MG.add({id:'piso',nome:'Piso Desmoronando',cat:'Sobrevivência',goal:'Seja o último em cima dos blocos.',
 rules:['Bloco pisado começa a rachar.','Depois ele some, mas no começo volta.','A arena vai encolhendo.','Caiu, está fora.'],
 pc:'WASD ou setas para andar.',touch:'Use o joystick.',tune:'tensa',time:70,joy:true,
 S:84,X:338,Y:108,COLS:11,ROWS:7,
 init(m){m.d={g:[],shrink:9};for(let i=0;i<77;i++)m.d.g.push({st:0,t:0});
  const s=[[1,1],[9,1],[1,5],[9,5]];m.players.forEach((p,i)=>p.d={x:this.X+(s[i][0]+.5)*this.S,y:this.Y+(s[i][1]+.5)*this.S,alive:true,die:0,walk:0,fall:0})},
 cell(x,y){const i=Math.floor((x-this.X)/this.S),j=Math.floor((y-this.Y)/this.S);return i<0||j<0||i>=11||j>=7?-1:j*11+i},
 center(k){return[this.X+(k%11+.5)*this.S,this.Y+(Math.floor(k/11)+.5)*this.S]},
 neigh(k){const i=k%11,j=Math.floor(k/11),o=[];for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const x=i+a,y=j+b;if((a||b)&&x>=0&&y>=0&&x<11&&y<7)o.push(y*11+x)}return o},
 bot(m,p,dt){const d=p.d,b=p.bot,g=m.d.g;if(!d.alive)return;const here=this.cell(d.x,d.y);b.t=(b.t??rnd(.3,.8))-dt;
  const near=b.goal!=null&&Math.hypot(this.center(b.goal)[0]-d.x,this.center(b.goal)[1]-d.y)<12;
  if(b.goal==null||near||g[b.goal].st===2||(near&&b.t<=0)){if(near&&here>=0&&g[here].t<.8+p.skill*.35+p.dumb*rnd(0,.5))return;
   const val=k=>g[k].st===2?-99:(g[k].st===0?20:8-g[k].t*4)+this.neigh(k).filter(n=>g[n].st===0).length+rnd(0,5*(1-p.skill)+13*p.dumb);
   const o=here>=0?this.neigh(here).filter(k=>{const a=here%11,q=(here/11)|0,x=k%11,y=(k/11)|0;return a===x||q===y||[q*11+x,y*11+a].every(c=>g[c].st===0||(g[c].st===1&&g[c].t<1.2))}):[];o.sort((a,z)=>val(z)-val(a));b.goal=o[0];b.t=rnd(.05,.45)}
  if(b.goal==null)return;const[x,y]=this.center(b.goal),l=Math.hypot(x-d.x,y-d.y)||1;p.ax=(x-d.x)/l;p.ay=(y-d.y)/l},
 update(m,dt){const g=m.d.g;
  g.forEach((t,k)=>{if(t.st===2&&m.t<32){t.t+=dt;if(t.t>7){t.st=0;t.t=0}}/* no começo o piso se refaz */
   if(t.st===1){t.t+=dt;if(t.t>2){t.st=2;sfx('crack');const[x,y]=this.center(k);fx(m,x,y,'#8a6a4a',8,120,500)}}});
  if(m.t>m.d.shrink){m.d.shrink+=2.2;const solid=g.map((t,k)=>k).filter(k=>g[k].st===0);if(solid.length){const r=k=>Math.abs(k%11-5)/5+Math.abs(Math.floor(k/11)-3)/3+Math.random()*.3;solid.sort((a,b)=>r(b)-r(a));solid.slice(0,3).forEach(k=>{g[k].st=1;g[k].t=0})}}
  m.players.forEach(p=>{const d=p.d;if(!d.alive){d.fall+=dt;return}const nx=clamp(d.x+p.ax*170*dt,this.X+6,this.X+11*this.S-6),ny=clamp(d.y+p.ay*170*dt,this.Y+6,this.Y+7*this.S-6);d.walk+=Math.hypot(nx-d.x,ny-d.y)/20;d.x=nx;d.y=ny;
   const k=this.cell(nx,ny);if(k<0)return;const t=g[k];if(t.st===0&&m.t>.8){t.st=1;t.t=0}else if(t.st===2){d.alive=false;d.die=m.t;sfx('fall');popText(m,d.x,d.y-30,p.n+' caiu',p.color)}});
  if(m.players.filter(p=>p.d.alive).length<=1)m.over=true},
 score(m,p){return p.d.alive?1000:p.d.die},hud(m,p){return p.d.alive?'de pé':'caiu'},result(m,p){return p.d.alive?'sobreviveu':'caiu aos '+Math.round(p.d.die)+' s'},
 status(m){return m.players.filter(p=>p.d.alive).length+' de pé'},
 slab(k,v){return sprite('laje'+k+v,42,50,(P,g)=>{const col=v===0?(k?'#c9935a':'#b98350'):v===1?'#e0a040':'#d8553a';P(1,1,38,46,shade(col,-.5));g.save();planks(g,1,1,38,38,col,9,k+3);g.restore();P(1,1,38,2,shade(col,.4));P(1,1,2,38,shade(col,.22));P(37,1,2,38,shade(col,-.3));[[4,5],[33,5],[4,33],[33,33]].forEach(a=>{P(a[0],a[1],2,2,'#4b2e18');P(a[0],a[1],1,1,'#ffe0a8')});for(let i=0;i<4;i++)P(3+i*10,40,7,7,shade(col,-.38));if(v){const L=[[8,8],[11,11],[13,15],[17,17],[18,21],[15,25],[13,29]];L.forEach(a=>P(a[0],a[1],4,4,'#3a1a10'));if(v>1)[[20,17],[24,15],[28,13],[31,16],[33,21],[21,25],[25,29],[29,33]].forEach(a=>P(a[0],a[1],4,4,'#3a1a10'))}})},
 draw(m,c){const t=m.age;mgBack(c,'piso',(g,P)=>{dith(g,0,0,500,305,['#2b6fb8','#4a92d0','#7ab8e2','#aed8ee','#e8eede'])});
  for(let i=0;i<14;i++){const u=((t*.05+hs(i,1,5))%1),x=F.x+hs(i,2,5)*F.w-80,y=F.y+F.h+60-u*(F.h+160),s=SPR.nuvem||sprite('nuvem',80,34,P=>{P(6,18,68,12,'#fff');P(16,10,30,10,'#fff');P(26,4,16,8,'#fff');P(44,12,20,8,'#fff');P(6,26,68,4,'#cfe4f2')},true),k=1+hs(i,3,5);c.globalAlpha=.55;c.drawImage(s,Math.round(x/2)*2,Math.round(y/2)*2,160*k,68*k)}c.globalAlpha=1;
  m.d.g.forEach((q,k)=>{if(q.st===2)return;const[cx,cy]=this.center(k),v=q.st===0?0:q.t>1.2?2:1,j=q.st===1&&q.t>.9?Math.round(rnd(-1,1))*2:0;c.drawImage(this.slab((k+(k/11|0))%2,v),cx-42+j,cy-42,84,100)});
  m.players.slice().sort((a,b)=>a.d.y-b.d.y).forEach(p=>{const d=p.d;if(d.alive)hero(c,d.x,d.y+10,p,3.2,{walk:d.walk,name:p.n});else if(d.fall<.8){const s=1-d.fall/.8;if(s>.06)hero(c,d.x,d.y+10+d.fall*60,p,3.2,{noShadow:true,arms:true,sc:s})}})}});
