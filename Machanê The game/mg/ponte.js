MG.add({noClick:true,id:'ponte',nome:'Caminho Invisível',cat:'Memória e precisão',goal:'Atravesse a ponte primeiro.',
 rules:['O caminho certo aparece antes.','Depois ele some.','Bloco falso: você cai e volta ao início.','Todos têm o mesmo caminho.'],
 pc:'Cima, frente (direita) ou baixo: W/D/S ou setas.',touch:'Toque em CIMA, FRENTE ou BAIXO.',tune:'calma',time:75,N:8,
 buttons:[{k:'up',label:'CIMA'},{k:'right',label:'FRENTE'},{k:'down',label:'BAIXO'}],
 init(m){const path=[];for(let i=0;i<8;i++)path.push((Math.random()*3)|0);m.d={path,show:5};m.players.forEach(p=>p.d={s:0,best:0,cool:0,fall:0,row:1,done:0,fr:0})},
 bot(m,p,dt){const e=p.d,b=p.bot;if(m.t<m.d.show||e.done||e.fall>0)return;b.w=(b.w??rnd(.3,1.2))-dt;if(b.w>0)return;b.w=rnd(.45,.9)+(1-p.skill)*.4+p.dumb*.3;
  b.know=b.know||{};const s=e.s,right=m.d.path[s];let c;if(b.know[s]!=null&&Math.random()<.93-.1*p.dumb)c=b.know[s];else if(Math.random()<.55+p.skill*.35-.16*p.dumb){c=right}else c=(right+1+(Math.random()*2|0))%3;
  if(c===right)b.know[s]=c;press(p,['up','right','down'][c])},
 update(m,dt){const d=m.d;if(m.t<d.show){return}if(!d.went){d.went=true;sfx('go')}
  m.players.forEach(p=>{const e=p.d;if(e.done)return;if(e.fall>0){e.fall-=dt;if(e.fall<=0){e.s=0;e.row=1}return}e.cool-=dt;if(e.cool>0)return;
   const c=p.hit.up?0:p.hit.right?1:p.hit.down?2:-1;if(c<0)return;e.cool=.28;e.row=c;
   if(c===d.path[e.s]){e.s++;e.best=Math.max(e.best,e.s);sfx('jump');if(e.s>=8){e.done=m.t;sfx('coin');popText(m,1220,this.ly(p,1)-30,'Chegou!',p.color)}}
   else{e.fall=1.1;e.fx=this.bx(e.s);e.fy=this.ly(p,c);sfx('fall');fx(m,e.fx,e.fy,'#cdeeff',14,160)}});
  if(m.players.filter(p=>p.d.done).length>=1){d.end=d.end||m.t+6;if(m.t>d.end||m.players.every(p=>p.d.done))m.over=true}},
 bx(i){return 500+i*84},ly(p,row){return 165+p.idx*142+(row-1)*40},
 score(m,p){return p.d.done?10000-p.d.done:p.d.best},hud(m,p){return p.d.done?'atravessou':p.d.s+' de 8'},result(m,p){return p.d.done?p.d.done.toFixed(1)+' s':'chegou até o bloco '+p.d.best},
 status(m){return m.t<m.d.show?'Memorize: '+Math.ceil(m.d.show-m.t):'Vá!'},
 stone(v){return sprite('pedra'+v,36,26,P=>{const k=v===1?'#ffcf4a':v===2?'#8fd87a':'#8f94a8';P(3,4,30,18,shade(k,-.45));P(1,7,34,11,shade(k,-.45));P(3,2,30,15,k);P(1,4,34,11,k);P(4,2,28,3,shade(k,.4));P(3,14,30,3,shade(k,-.2));P(9,8,6,2,shade(k,-.18));P(21,6,8,2,shade(k,.22));P(24,11,4,1,shade(k,-.18))})},
 draw(m,c){const d=m.d,t=m.age,show=m.state!=='play'?false:m.t<d.show;mgBack(c,'ponte',(g,P)=>{noiseFill(g,0,0,500,305,'#1f6f9c',.35,3,6);const a=groundTex(78,305,0),b=groundTex(70,305,0);g.drawImage(a,0,0);g.drawImage(b,430,0);for(let y=0;y<305;y++){const e=(nz(y*3,8)-.5)*12|0,f=(nz(y*3,70)-.5)*12|0;P(68+e,y,14-e,1,'#1f6f9c');P(66+e,y,4,1,'#c9a06a');P(70+e,y,1,1,'#8fd8ee');P(430,y,6+f,1,'#1f6f9c');P(434+f,y,4,1,'#c9a06a');P(433+f,y,1,1,'#8fd8ee')}[[2,30],[8,112],[0,190]].forEach(q=>{P(q[0]+4,q[1],3,3,'#ee6f97');P(q[0]+14,q[1]+9,3,3,'#f6cf57')})});
  for(let i=0;i<90;i++){const x=F.x+160+hs(i,1,8)*690,y=F.y+((hs(i,2,8)*F.h+t*46)%F.h);c.fillStyle=i%3?'#3a93bf':'#a8e4f4';c.fillRect(Math.round(x/2)*2,Math.round(y/2)*2,4,14+i%3*6)}
  m.players.forEach(p=>{const e=p.d,y=this.ly(p,1);c.fillStyle='rgba(20,14,30,.3)';c.fillRect(326,y+48,116,12);c.fillStyle=INK;c.fillRect(326,y-54,116,108);c.fillStyle='#a8733f';c.fillRect(330,y-50,108,100);for(let j=0;j<5;j++){c.fillStyle=j%2?'#93622f':'#b98350';c.fillRect(330,y-50+j*20,108,18)}c.fillStyle=p.color;c.fillRect(330,y-50,8,100);
   c.fillStyle=INK;c.fillRect(1166,y-54,124,108);c.fillStyle=shade(p.color,-.2);c.fillRect(1170,y-50,116,100);c.fillStyle=p.color;c.fillRect(1170,y-50,116,8);for(let j=0;j<6;j++)for(let k=0;k<2;k++){c.fillStyle=(j+k)%2?'#fbf8ee':INK;c.fillRect(1172+k*14,y-48+j*16,14,16)}
   for(let i=0;i<8;i++)for(let r=0;r<3;r++){const safe=d.path[i]===r,x=this.bx(i),yy=this.ly(p,r),past=i<e.s&&safe,lit=show&&safe;c.fillStyle='rgba(200,240,250,.35)';c.fillRect(x-38,yy+16+Math.sin(t*3+i+r)*2,76,4);if(lit)glowLo(c,x,yy,60,'255,210,90',.6);c.drawImage(this.stone(lit?1:past?2:0),x-36,yy-22,72,52);if(lit)dot(c,x,yy-4,6+Math.sin(t*8+i)*2,'#fff')}
   if(e.fall>0){const k=1-e.fall/1.1;if(k<.7)hero(c,e.fx,e.fy+k*70,p,2.4,{arms:true,noShadow:true,sc:1-k});c.globalAlpha=1-k;c.strokeStyle='#e8faff';c.lineWidth=4;c.beginPath();c.ellipse(e.fx,e.fy+20,20+k*50,8+k*16,0,0,7);c.stroke();c.globalAlpha=1}else{const x=e.done?1240:e.s?this.bx(e.s-1):388,yy=e.s&&!e.done?this.ly(p,d.path[e.s-1]):y;hero(c,x,yy+6,p,2.4,{arms:!!e.done,walk:0,dir:e.done?'d':'r'})}
   tx(c,p.n,384,y-64,19,p.color)})}});
