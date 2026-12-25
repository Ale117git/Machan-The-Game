MG.add({id:'salto',nome:'Salto de Distância',cat:'Individual por turnos',goal:'Dê o salto mais longo.',
 rules:['Um de cada vez.','Toque várias vezes para acumular força.','Todos têm 4 segundos.','O salto acontece sozinho no fim.'],
 pc:'Na sua vez, clique ou aperte Espaço várias vezes.',touch:'Na sua vez, toque em PULAR várias vezes.',tune:'corrida',
 buttons:[{k:'a',label:'PULAR'}],
 init(m){m.d={i:0,ph:'call',t:0,f:0,n:0,x:0,z:0,rec:0,done:[]};m.players.forEach(p=>p.d={dist:null,n:0})},
 cur(m){return m.players[m.d.i]},
 bot(m,p,dt){const b=p.bot;if(this.cur(m)!==p||m.d.ph!=='charge')return;b.c=(b.c??.2)-dt;if(b.c<=0){press(p,'a');b.c=1/((3.8+p.skill*3.2)*(1-.18*p.dumb))*rnd(.7,1.4)}},
 go(m,ph){m.d.ph=ph;m.d.t=0},
 update(m,dt){const d=m.d,p=this.cur(m);d.t+=dt;
  if(d.ph==='call'){if(d.t>1.8){this.go(m,'count');d.beep=-1}}
  else if(d.ph==='count'){const n=Math.floor(d.t/.7);if(n!==d.beep&&n<3){d.beep=n;sfx('count')}if(d.t>2.1){this.go(m,'charge');sfx('go')}}
  else if(d.ph==='charge'){const n=Math.min(2,p.hit.a||0);if(n){d.n+=n;sfx('tap')}if(d.t>4){d.target=Math.round((2+Math.min(d.n,40)*.24+Math.random()*.06)*100)/100;d.x=0;this.go(m,'jump');sfx('jump')}}
  else if(d.ph==='jump'){const k=Math.min(1,d.t/2);d.x=d.target*k;d.z=Math.sin(k*Math.PI)*(90+d.target*14);if(Math.random()<.7)m.parts.push({x:this.sx(d,d.x)-30,y:560-d.z-30,vx:-160,vy:0,life:.35,col:'#fff',g:0,s:7});
   if(k>=1){d.z=0;p.d.dist=d.target;p.d.n=d.n;sfx('land');fx(m,this.sx(d,d.x),560,'#e8c98a',26,260);if(d.target>d.rec){if(d.rec)popText(m,this.sx(d,d.x),380,'NOVO RECORDE!','#ffd873');d.rec=d.target;sfx('coin')}this.go(m,'show')}}
  else if(d.ph==='show'){if(d.t>2){d.i++;d.n=0;d.x=0;if(d.i>=4){d.i=3;m.over=true;d.ph='end'}else this.go(m,'call')}}},
 cam(d){return Math.max(0,d.x*85-420)},sx(d,x){return 470+x*85-this.cam(d)},
 score(m,p){return p.d.dist||0},hud(m,p){return p.d.dist?p.d.dist.toFixed(2)+' m':this.cur(m)===p?'saltando':'assistindo'},result(m,p){return (p.d.dist||0).toFixed(2)+' m'},
 status(m){return 'Recorde: '+m.d.rec.toFixed(2)+' m'},
 draw(m,c){const d=m.d,p=this.cur(m),cam=this.cam(d),t=m.age;mgBack(c,'salto',(g,P)=>{dith(g,0,0,500,232,['#4aa8e0','#74c0ea','#a2d8f0','#cdebf2','#f3ecd2']);P(396,34,30,30,'#fff3b8');P(392,38,38,22,'#fff3b8');P(400,30,22,38,'#fff3b8')});
  for(let i=0;i<7;i++){const x=F.x+((i*240-cam*.18+t*5)%1680+1680)%1680-240,y=150+(i%3)*46,s=sprite('nuvem',80,34,P=>{P(6,18,68,12,'#fff');P(16,10,30,10,'#fff');P(26,4,16,8,'#fff');P(44,12,20,8,'#fff');P(6,26,68,4,'#cfe4f2')},true);c.drawImage(s,Math.round(x/2)*2,y,160,68)}
  const lay=(key,k,col,h,seed)=>{const s=SPR['morro'+key]||(SPR['morro'+key]=(()=>{const b=mkCv(1024,120),g=b.getContext('2d');for(let x=0;x<1024;x++){const y=70-(NZ[(seed<<8)|((x>>2)&255)]-.3)*h|0;g.fillStyle=col;g.fillRect(x,y,1,120-y);g.fillStyle=shade(col,.2);g.fillRect(x,y,1,2);if(hs(x,seed,5)>.7){g.fillStyle=shade(col,-.12);g.fillRect(x,y+4+hs(x,seed,6)*40,3,2)}}return b})());let x=F.x-((cam*k)%2048);for(;x<F.x+F.w;x+=2048)c.drawImage(s,Math.round(x/2)*2,340,2048,240)};lay('a',.25,'#7fb6a8',150,20);lay('b',.45,'#5c9a5e',110,90);
  for(let i=0;i<10;i++){const x=F.x+((i*210-cam*.7)%2100+2100)%2100-200;c.drawImage(treeSprite([0,3,1,2][i%4]),Math.round(x/2)*2,350,184,224)}
  const gs=SPR.pista||(SPR.pista=groundTex(512,72,0));let gx=F.x-(cam%1024);for(;gx<F.x+F.w;gx+=1024)c.drawImage(gs,Math.round(gx/2)*2,566,1024,144);
  const s0=this.sx(d,0);c.fillStyle='#b5503c';c.fillRect(F.x,562,Math.max(0,s0-F.x),62);for(let i=0;i<8;i++){c.fillStyle='rgba(255,255,255,.65)';const x=s0-60-i*90;c.fillRect(x,592,40,3)}c.fillStyle='#8c3a2c';c.fillRect(F.x,618,Math.max(0,s0-F.x),6);
  const sd=SPR.areia||(SPR.areia=(()=>{const b=mkCv(700,31),g=b.getContext('2d');noiseFill(g,0,0,700,31,'#e6c486',.3);g.fillStyle='#b98f54';g.fillRect(0,0,700,2);g.fillRect(0,29,700,2);return b})());c.drawImage(sd,s0,562,1400,62);c.fillStyle='#fbf8ee';c.fillRect(s0-6,560,12,66);c.fillStyle='#e8543c';c.fillRect(s0-6,582,12,20);
  for(let i=0;i<=14;i++){const x=this.sx(d,i);if(x<F.x-20||x>F.x+F.w+20)continue;c.fillStyle='#fbf8ee';c.fillRect(x-2,624,4,i%2?12:20);tx(c,i+'m',x,660,22)}
  m.players.forEach(q=>{if(q.d.dist){const x=this.sx(d,q.d.dist);c.fillStyle=INK;c.fillRect(x-4,504,8,60);c.fillStyle='#fbf8ee';c.fillRect(x-2,506,4,56);poly(c,[[x+2,506],[x+38+Math.sin(t*5)*3,518],[x+2,530]],q.color)}});
  if(d.rec){const x=this.sx(d,d.rec);c.fillStyle='#ffcf4a';for(let y=300;y<620;y+=18)c.fillRect(x-2,y+(t*20%18),4,9)}
  if(d.ph!=='end'){const x=this.sx(d,d.ph==='call'||d.ph==='count'||d.ph==='charge'?0:d.x);if(d.z)shadowAt(c,x,568,30,8,.25);hero(c,x-(d.ph==='charge'?20:0),568,p,6.5,{z:d.z,arms:d.ph==='jump'||d.ph==='show',walk:d.ph==='charge'?d.n*.9:0,dir:d.ph==='show'?'d':'r',name:p.n,noShadow:!!d.z})}
  m.players.filter(q=>q!==p).forEach((q,i)=>hero(c,346+i*64,702,q,2.8,{arms:d.ph==='show',back:d.ph!=='show'}));
  if(d.ph==='call')tx(c,'Vez de '+p.n,800,250,60,p.color);
  if(d.ph==='count')tx(c,String(3-Math.floor(d.t/.7)),800,250,90,'#fff');
  if(d.ph==='charge'){tx(c,'TOQUE!  '+Math.max(0,4-d.t).toFixed(1)+' s',800,164,42,'#fff');c.fillStyle=INK;c.fillRect(496,204,608,52);c.fillStyle='#4a343a';c.fillRect(502,210,596,40);const k=Math.min(1,d.n/32);c.fillStyle=k>.75?'#e8542a':k>.4?'#f4b942':'#6cc25a';c.fillRect(502,210,596*k,40);c.fillStyle='rgba(255,255,255,.35)';c.fillRect(502,210,596*k,10);for(let i=1;i<10;i++){c.fillStyle='rgba(20,10,16,.4)';c.fillRect(502+i*59.6,210,3,40)}tx(c,d.n+' cliques',800,286,32,'#fff')}
  if(d.ph==='show')tx(c,d.target.toFixed(2)+' metros',800,250,60,'#fff')}});
