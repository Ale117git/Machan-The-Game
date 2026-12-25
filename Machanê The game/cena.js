/* Cenas: mundo aberto, tabuleiro, Charavatá, luz e clima */
const menuLook={sh:'#378add',ha:'#3a2a1a',sk:'#f1c9a0'};
const myLook=()=>({sh:menuLook.sh,ha:menuLook.ha,sk:menuLook.sk,g:G.mode==='menu'?menuState.gender:G.gender,n:'eu'});
const now=()=>performance.now()/1000;
/* ---------- luz ---------- */
const LM=mkCv(VW/4,VH/4),lm=LM.getContext('2d');
function glowImg(col){return SPR['luz'+col]||(SPR['luz'+col]=(()=>{const c=mkCv(64,64),a=c.getContext('2d'),r=a.createRadialGradient(32,32,1,32,32,32);r.addColorStop(0,'rgba('+col+',1)');r.addColorStop(.35,'rgba('+col+',.55)');r.addColorStop(1,'rgba('+col+',0)');a.fillStyle=r;a.fillRect(0,0,64,64);return c})())}
const LCOL=['255,196,120','255,206,130','120,200,255','255,150,70'];
function ambient(){const c=lightColor(clockInfo().hour);return c}
function glowOn(c,x,y,r,k,a){c.globalAlpha=a;c.drawImage(glowImg(LCOL[k]),x-r,y-r,r*2,r*2);c.globalAlpha=1}
function applyLights(list,col,dk){lm.setTransform(1,0,0,1,0,0);lm.globalCompositeOperation='source-over';lm.fillStyle=rgb(col);lm.fillRect(0,0,LM.width,LM.height);
 const p=clamp((dk-.18)*2.1,0,1);if(p>0){lm.setTransform(.25,0,0,.25,0,0);lm.globalCompositeOperation='lighter';list.forEach(l=>{if(l.x>-l.r&&l.x<VW+l.r&&l.y>-l.r&&l.y<VH+l.r)glowOn(lm,l.x,l.y,l.r,l.k||0,p*.85*(l.k===3?.86+.14*Math.sin(now()*11+Math.sin(now()*7)):1))})}
 ctx.save();ctx.imageSmoothingEnabled=true;ctx.globalCompositeOperation='multiply';ctx.drawImage(LM,0,0,VW,VH);
 if(p>0){ctx.globalCompositeOperation='lighter';list.forEach(l=>{if(l.k!==2&&l.x>-60&&l.x<VW+60&&l.y>-60&&l.y<VH+60)glowOn(ctx,l.x,l.y,l.k===3?34:15,l.k||0,p*.42)})}
 ctx.restore();ctx.imageSmoothingEnabled=false}
function vignette(a){const s=SPR.vin||(SPR.vin=(()=>{const c=mkCv(192,108),x=c.getContext('2d'),r=x.createRadialGradient(96,54,44,96,54,122);r.addColorStop(0,'rgba(12,8,24,0)');r.addColorStop(1,'rgba(12,8,24,1)');x.fillStyle=r;x.fillRect(0,0,192,108);return c})());ctx.save();ctx.imageSmoothingEnabled=true;ctx.globalAlpha=a;ctx.drawImage(s,0,0,VW,VH);ctx.restore()}
/* sombras de nuvens passando de dia */
const CLOUD=(()=>{const c=mkCv(256,256),x=c.getContext('2d'),im=x.createImageData(256,256);for(let i=0;i<65536;i++){const v=clamp((NZ[i]-.56)*7,0,1);im.data[i*4]=20;im.data[i*4+1]=30;im.data[i*4+2]=60;im.data[i*4+3]=v*255}x.putImageData(im,0,0);return c})();
function clouds(cx,cy,a){if(a<=0)return;const S=512,ox=((-cx-now()*7)%S+S)%S-S,oy=((-cy-now()*2)%S+S)%S-S;ctx.save();ctx.imageSmoothingEnabled=true;ctx.globalAlpha=a;for(let x=ox;x<VW;x+=S)for(let y=oy;y<VH;y+=S)ctx.drawImage(CLOUD,x,y,S,S);ctx.restore()}
/* ---------- vida no ar: vaga-lumes, borboletas, folhas, fumaça, poeira ---------- */
const DUST=[];
function dust(x,y){for(let i=0;i<2;i++)DUST.push({x:x+rnd(-2,2),y:y+rnd(-1,1),vx:rnd(-6,6),vy:rnd(-9,-3),l:.45})}
function airLife(cx,cy,dk){const t=now(),P=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x*2)/2,Math.round(y*2)/2,w,h)};
 for(let i=0;i<26;i++){const bx=hs(i,1,401)*W*T,by=(6+hs(i,2,401)*56)*T,x=bx+Math.sin(t*.35+i)*34+Math.sin(t*1.1+i*2)*9-cx,y=by+Math.cos(t*.3+i*1.7)*22+Math.sin(t*1.7+i)*5-cy;if(x<-9||y<-9||x>VW+9||y>VH+9)continue;
  if(dk>.4){const a=.5+.5*Math.sin(t*2.2+i*2);ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=a*.6;ctx.drawImage(glowImg('200,255,120'),x-5,y-5,10,10);ctx.restore();if(a>.4)P(x,y,1,1,'#f2ffb0')}
  else if(i<9&&dk<.2){const w=Math.sin(t*14+i)>0,c=['#f6cf57','#ee6f97','#8ab8f5'][i%3];P(x-(w?1.5:.5),y,w?1.5:.5,1.5,c);P(x+.5,y,w?1.5:.5,1.5,c);P(x,y,.5,2,'#2a1a12')}}
 if(dk<.35)for(let i=0;i<9;i++){const u=(t*.05+hs(i,1,402))%1,x=((hs(i,2,402)*VW*2+t*13-cx)%(VW+40)+VW+40)%(VW+40)-20+Math.sin(t*2+i)*6,y=u*(VH+20)-10;P(x,y,Math.sin(t*4+i)>0?2:1,1,['#a3d264','#e0b04a','#74b54a'][i%3])}
 for(let i=0;i<7;i++){const u=(t*.22+i/7)%1,x=5.95*T-cx+Math.sin(u*4+i)*3+u*9,y=30.2*T-cy-u*30,s=1.5+u*3.5;ctx.globalAlpha=(1-u)*.42;P(x,y,s,s,'#e8e6ee')}ctx.globalAlpha=1;
 for(let i=DUST.length-1;i>=0;i--){const d=DUST[i];d.l-=.016;d.x+=d.vx*.016;d.y+=d.vy*.016;if(d.l<=0){DUST.splice(i,1);continue}ctx.globalAlpha=d.l*1.6;P(d.x-cx,d.y-cy,1.5,1.5,'#e0c49a')}ctx.globalAlpha=1}
function poolAnim(cx,cy){const X=12*T-cx,Y=17*T-cy;if(X<-60||Y<-80||X>VW||Y>VH+10)return;const t=now();for(let y=4;y<64;y+=2)for(let x=0;x<48;x+=2){const v=Math.sin((x+Math.sin(y*.22+t)*5)*.42+t*.9)+Math.sin((y+Math.sin(x*.2-t)*5)*.36-t*.7);if(v>1.15){ctx.fillStyle=v>1.6?'#d8f6ff':'#79cdea';ctx.fillRect(X+x,Y+y,2,v>1.6?1:.5)}}
 const bx=X+24+Math.sin(t*.4)*11,by=Y+38+Math.cos(t*.33)*13;shadowAt(ctx,bx+1,by+2,7,3.4,.22);ctx.fillStyle='#e5574c';ctx.beginPath();ctx.ellipse(bx,by,6.5,4.3,0,0,7);ctx.fill();ctx.fillStyle='#fff';[0,1.57,3.14,4.71].forEach(a=>ctx.fillRect(bx+Math.cos(a)*4.6-1,by+Math.sin(a)*3-1,2,2));ctx.fillStyle='#3aa6d0';ctx.beginPath();ctx.ellipse(bx,by,3,1.7,0,0,7);ctx.fill()}
function signs(cx,cy){SIGNS.forEach(s=>{if(s.b)oneSign(s,cx,cy)})}
function oneSign(s,cx,cy){const x=s.x*T-cx,y=s.y*T-cy-(s.b?0:7);if(x<-60||y<-10||x>VW+60||y>VH+10)return;if(s.b===2){pixText(ctx,s.s,x,y+2,7,'#f3ead2');return}
 ctx.font='800 6px Inter,sans-serif';const w=Math.ceil(ctx.measureText(s.s).width)+9,l=Math.round(x-w/2);if(!s.b){ctx.fillStyle=INK;ctx.fillRect(x-2,y+4,4,8);ctx.fillStyle='#7d5230';ctx.fillRect(x-1,y+4,2,7)}ctx.fillStyle=INK;ctx.fillRect(l-.5,y-5.5,w+1,11);ctx.fillStyle='#a8733f';ctx.fillRect(l,y-5,w,10);ctx.fillStyle='#cf9a60';ctx.fillRect(l,y-5,w,1);ctx.fillStyle='#7d5230';ctx.fillRect(l,y+4,w,1);ctx.fillStyle='#f2c94c';ctx.fillRect(l+1,y-.5,1,1);ctx.fillRect(l+w-2,y-.5,1,1);ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#2a170b';ctx.fillText(s.s,x,y+.6)}
function bulbs(cx,cy,on){STR.forEach((p,i)=>{const n=STR[(i+1)%4];ctx.fillStyle='#5a381d';const px=p[0]-cx,py=p[1]-cy;ctx.fillRect(px-1,py-24,2,24);ctx.strokeStyle='#3a2a22';ctx.lineWidth=.5;ctx.beginPath();for(let k=0;k<=12;k++){const u=k/12,x=lerp(p[0],n[0],u)-cx,y=lerp(p[1],n[1],u)-24+Math.sin(u*Math.PI)*8-cy;k?ctx.lineTo(x,y):ctx.moveTo(x,y)}ctx.stroke();for(let k=1;k<12;k++){const u=k/12,x=lerp(p[0],n[0],u)-cx,y=lerp(p[1],n[1],u)-24+Math.sin(u*Math.PI)*8-cy;ctx.fillStyle=on?['#ffe08a','#ff9f7a','#a8e0ff'][k%3]:'#d8cdb4';ctx.fillRect(x-1,y,2,2.5)}})}
/* chão + objetos em ordem de profundidade + luz; extra = pessoas da cena */
function sceneBase(cx,cy,extra,focus,over){
 ctx.drawImage(world,cx*PX,cy*PX,VW*PX,VH*PX,0,0,VW,VH);poolAnim(cx,cy);if(over)over();
 const inV=(x,y,m)=>x>cx-m&&x<cx+VW+m&&y>cy-10&&y<cy+VH+60,ents=extra.slice(),dk=darkness(clockInfo().hour);
 trees.forEach(t=>{const x=(t.x+.5)*T,y=(t.y+1)*T;if(inV(x,y,30))ents.push({y:y-1,d:()=>{const hid=focus&&focus.y<y-1&&focus.y>y-46&&Math.abs(focus.x-x)<20;drawTree(t,cx,cy,hid?.55:1)}})});
 DECO.forEach(o=>{if(!inV(o.x,o.y,90))return;ents.push({y:o.y,d:()=>{const s=o.f?flip('trave2',o.s()):o.s();ctx.drawImage(s,o.x-o.w/4-cx,o.y-o.h/2-cy,o.w/2,o.h/2);if(o.t){ctx.font='7px "Press Start 2P",monospace';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#3a200e';ctx.fillText(o.t,o.x-cx,o.y-o.h/2-cy+7.5)}}})});
 if(G.mode!=='menu')SIGNS.forEach(s=>{if(!s.b)ents.push({y:s.y*T+3,d:()=>oneSign(s,cx,cy)})});
 if(inV(FIRE.x,FIRE.y,30))ents.push({y:FIRE.y,d:()=>drawFire(ctx,FIRE.x-cx,FIRE.y-cy+1,.5,now())});
 if(inV(18.4*T,27*T,30))ents.push({y:27*T,d:()=>{const x=18.4*T-cx,y=27*T-cy;ctx.drawImage(flagSprite(),x-2.5,y-49,5,50);for(let i=0;i<24;i++){const w=Math.round(Math.sin(now()*3.2-i*.3)*i/9*2)/2;ctx.fillStyle='#fdfbf4';ctx.fillRect(x+1.5+i,y-47+w,1,15);ctx.fillStyle='#2f6fc4';ctx.fillRect(x+1.5+i,y-45.5+w,1,2);ctx.fillRect(x+1.5+i,y-36+w,1,2);if(Math.sin(now()*3.2-i*.3)>.6){ctx.fillStyle='rgba(20,20,50,.12)';ctx.fillRect(x+1.5+i,y-47+w,1,15)}
   }const w=Math.round(Math.sin(now()*3.2-3.6)*1.3*2)/2,sx=x+13.5,sy=y-39.5+w;ctx.strokeStyle='#2f6fc4';ctx.lineWidth=.7;[1,-1].forEach(s=>{ctx.beginPath();for(let k=0;k<3;k++){const a=k*2.0944-Math.PI/2*s;ctx[k?'lineTo':'moveTo'](sx+Math.cos(a)*3,sy+Math.sin(a)*3)}ctx.closePath();ctx.stroke()})}});
 ents.sort((a,b)=>a.y-b.y).forEach(e=>e.d());bulbs(cx,cy,dk>.25);
 if(dk>.25){WINS.forEach(w=>{const x=w.x-cx,y=w.y-cy;if(x<-20||y<-20||x>VW||y>VH)return;ctx.globalAlpha=clamp((dk-.25)*4,0,.9);ctx.fillStyle='#ffd98a';ctx.fillRect(x,y,w.w,w.h);ctx.fillStyle='#f0e5cc';ctx.fillRect(x+w.w/2-.5,y,.5,w.h);ctx.globalAlpha=1})}
 clouds(cx,cy,clamp(.24-dk*.9,0,.17));
 const L=LIGHTS.map(l=>({x:l.x-cx,y:l.y-cy,r:l.r,k:l.k}));if(dk>.25)WINS.forEach(w=>L.push({x:w.x+w.w/2-cx,y:w.y+w.h-cy,r:26,k:0}));if(focus)L.push({x:focus.x-cx,y:focus.y-10-cy,r:42,k:0});
 applyLights(L,ambient(),dk);airLife(cx,cy,dk);if(G.mode!=='menu')signs(cx,cy);return dk}

function pinAt(x,y,col){const b=Math.round(Math.sin(now()*5)*2)/2;x=Math.round(x);y=Math.round(y)+b;ctx.fillStyle=INK;ctx.fillRect(x-5,y-10,10,7);ctx.fillRect(x-3,y-4,6,3);ctx.fillRect(x-1.5,y-2,3,3);ctx.fillStyle=col;ctx.fillRect(x-4,y-9,8,5);ctx.fillRect(x-2,y-4,4,2);ctx.fillRect(x-.5,y-2,1,2);ctx.fillStyle='rgba(255,255,255,.6)';ctx.fillRect(x-4,y-9,8,1)}
/* para onde o jogador deve ir agora */
function goalSpot(){if(G.scene!=='out')return null;if(G.pelo&&G.pelo.open)return{x:19*T,y:27*T,c:'#ffd34d'};if(G.attack&&G.attack.on)return{x:FIELD.x+FIELD.w/2,y:FIELD.y+FIELD.h/2,c:'#ff6b4a'};if(G.chara)return{x:18*T,y:38.5*T,c:'#ff8fb0'};if(needSign())return{x:DOORS.refeit.x,y:DOORS.refeit.y+6,c:'#8fe0d0'};return null}
function compass(cx,cy){const s=goalSpot();if(!s)return;const x=s.x-cx,y=s.y-cy;if(x>20&&x<VW-20&&y>24&&y<VH-14){pinAt(x,y-30,s.c);return}
 const a=Math.atan2(y-VH/2,x-VW/2),k=Math.min((VW/2-26)/Math.abs(Math.cos(a)||1e-6),(VH/2-34)/Math.abs(Math.sin(a)||1e-6))+Math.sin(now()*5)*2,px=VW/2+Math.cos(a)*k,py=VH/2+Math.sin(a)*k;ctx.save();ctx.translate(px,py);ctx.rotate(a);[[INK,1.5],[s.c,0]].forEach(([c,o])=>{ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(9+o*1.4,0);ctx.lineTo(-6-o,-7-o*1.3);ctx.lineTo(-2.5,0);ctx.lineTo(-6-o,7+o*1.3);ctx.fill()});ctx.restore()}
function prompt(a,cx,cy){if(!a||a.x==null||G.panelOpen||G.trans)return;const x=clamp(a.x-cx,40,VW-40),sy=clamp(a.y-cy-26,30,VH-30),near=G.scene==='in'||Math.abs(x-(G.px-cx))<60&&sy>G.py-cy-40&&sy<G.py-cy+6,y=near?clamp(G.py-cy-37,16,VH-30):sy,key=PAD.used?'A':DEVICE==='mobile'?'':'E';ctx.font='800 6.4px Inter,sans-serif';const w=ctx.measureText(a.label).width+(key?17:8),l=Math.round(x-w/2),b=Math.round(Math.sin(now()*4))/2;
 ctx.fillStyle=INK;ctx.fillRect(l-1,y-7+b,w+2,13);ctx.fillRect(x-2,y+6+b,4,2);ctx.fillStyle='#f6f1e4';ctx.fillRect(l,y-6+b,w,11);ctx.textBaseline='middle';ctx.textAlign='left';if(key){if(key==='E'){/* desenho do mouse com o botão esquerdo aceso */ctx.fillStyle=INK;ctx.fillRect(l+3,y-5+b,7,9);ctx.fillStyle='#fff';ctx.fillRect(l+4,y-4+b,5,7);ctx.fillStyle='#e8543c';ctx.fillRect(l+4,y-4+b,2.5,3);ctx.fillStyle=INK;ctx.fillRect(l+6.25,y-4+b,.5,3);ctx.fillRect(l+4,y-1+b,5,.5)}else{ctx.fillStyle='#2f6b4a';ctx.fillRect(l+2,y-4+b,8,8);ctx.fillStyle='#fff';ctx.textAlign='center';ctx.fillText(key,l+6,y+.4+b);ctx.textAlign='left'}}ctx.fillStyle='#2a1a12';ctx.fillText(a.label,l+(key?13:4),y+.1+b)}
function drawMini(){const s=goalSpot(),x=VW-52,y=24;ctx.globalAlpha=.88;ctx.fillStyle=INK;ctx.fillRect(x-2,y-2,W+4,H+4);ctx.fillStyle='#cf9a60';ctx.fillRect(x-1,y-1,W+2,H+2);ctx.drawImage(miniMap,x,y);ctx.globalAlpha=1;if(s&&now()%0.8<.5){ctx.fillStyle=INK;ctx.fillRect(x+s.x/T-2,y+s.y/T-2,5,5);ctx.fillStyle=s.c;ctx.fillRect(x+s.x/T-1,y+s.y/T-1,3,3)}G.others.forEach(o=>{if(o.scene!=='out')return;const a=x+o.x/T,b=y+o.y/T;ctx.fillStyle=INK;ctx.fillRect(a-1.5,b-1.5,4,4);ctx.fillStyle=otherCol(o);ctx.fillRect(a-.5,b-.5,2,2)});const px=x+G.px/T,py=y+G.py/T;ctx.fillStyle=INK;ctx.fillRect(px-1.5,py-1.5,4,4);ctx.fillStyle='#fff';ctx.fillRect(px-.5,py-.5,2,2)}

let menuCam=0;
function renderOut(cx,cy,showPlayer){const E_=[];
 if(kidsOutside()||G.mode==='menu')G.kids.forEach(k=>E_.push({y:k.y,d:()=>drawPerson(k.x-cx,k.y-cy,k.dir,Math.floor(k.st)%4,k,G.mode==='menu'?null:k.n,false)}));
 G.chicks.forEach(k=>E_.push({y:k.y,d:()=>drawChick(k.x-cx,k.y-cy,k.dir,Math.floor(k.st))}));
 E_.push({y:G.rooster.y,d:()=>drawRooster(G.rooster.x-cx,G.rooster.y-cy,G.rooster.dir,Math.floor(G.rooster.st),G.rooster.crow>0)});
 if(G.attack&&G.attack.on)G.attack.mads.forEach(m=>{if(m.state!=='gone')E_.push({y:m.y,d:()=>drawPerson(m.x-cx,m.y-cy,m.dir,Math.floor(m.fr)%4,{sh:'#e04b3a',ha:'#1a1a1a',sk:'#d9a577',mad:true,n:'M'},'Madrich',false)})});
 G.others.forEach(o=>{if(o.scene==='out'&&!(o.sl))E_.push({y:o.y,d:()=>drawOther(o,cx,cy)})});
 if(showPlayer)E_.push({y:G.py,d:()=>{const x=G.px-cx,y=G.py-cy,u=now()*1.5%1;ctx.strokeStyle='rgba(255,225,120,'+(.65*(1-u))+')';ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(x,y-.5,6+u*4,2.4+u*1.6,0,0,7);ctx.stroke();drawPerson(x,y,G.face,moving?Math.floor(G.step)%4:0,myLook(),G.name,true)}});
 const da=G.doorAnim;
 sceneBase(cx,cy,E_,showPlayer?{x:G.px,y:G.py}:null,()=>{
  if(G.attack&&G.attack.on){ctx.strokeStyle=Math.floor(now()*3)%2?'#ff6b4a':'#fff';ctx.lineWidth=2;ctx.setLineDash([5,4]);ctx.strokeRect(FIELD.x-cx,FIELD.y-cy,FIELD.w,FIELD.h);ctx.setLineDash([])}
  if(da){const bx=da.x-cx,by=da.y-6-cy;ctx.fillStyle='#1a0f08';ctx.fillRect(bx-6,by-15,12,14);ctx.fillStyle='rgba(255,205,120,.5)';ctx.fillRect(bx-6,by-15,12,14);ctx.fillStyle='#7a4a28';ctx.fillRect(bx-6,by-15,Math.max(1,12*(1-da.p)),14)}});
 if(G.rooster.crow>0)bubble(G.rooster.x-cx,G.rooster.y-cy-24,'Cocoricó!');
 if(showPlayer){compass(cx,cy);prompt(currentAction(),cx,cy);drawMini()}
 vignette(.3)}
function renderMenu(){menuCam+=.004;const u=.5+.5*Math.sin(menuCam*.35),cx=Math.round(lerp(4,8.5,u)*T*2)/2,cy=Math.round((17.6+Math.sin(menuCam*.22)*1.6)*T*2)/2;renderOut(cx,cy,false)}

function renderShow(){const t=G.showT,open=clamp(t/2.5,0,1);const P=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)};
 const bg=SPR.showbg||(SPR.showbg=(()=>{const c=mkCv(768,432),q=c.getContext('2d'),sk=['#2a1b4a','#4a2a6a','#8a3f78','#d8616a','#f59a5c','#ffd07a'].map(hex);for(let y=0;y<230;y++)for(let x=0;x<768;x+=2){const v=clamp(y/230*5+bay(x>>1,y>>1),0,4.99),i=v|0;q.fillStyle=rgb(sk[i+((v-i)>.5?1:0)]);q.fillRect(x,y,2,1)}
  q.fillStyle='#ffe9a8';q.beginPath();q.arc(384,190,40,0,7);q.fill();for(let x=0;x<768;x++){const h=54+(nz(x>>1,20)-.4)*120;q.fillStyle='#5a2f5e';q.fillRect(x,240-h,1,h);const h2=26+(nz(x,90)-.4)*90;q.fillStyle='#38224a';q.fillRect(x,250-h2,1,h2+4)}[0,1,2,3,4,5,6].forEach(i=>q.drawImage(treeSprite(i%4),60+i*100,150,92,112));
  q.fillStyle='rgba(56,34,74,.5)';q.fillRect(0,150,768,110);const fl=groundTex(768,176,5);q.drawImage(fl,0,256);q.fillStyle='rgba(0,0,0,.3)';q.fillRect(0,256,768,5);q.fillStyle='#5a2f1a';q.fillRect(0,384,768,48);for(let i=0;i<16;i++){q.fillStyle='#2d2834';q.fillRect(14+i*48,384,22,10);q.fillStyle='#ffe08a';q.fillRect(16+i*48,384,18,4)}return c})());
 ctx.drawImage(bg,0,0,VW,VH);
 ctx.save();ctx.globalCompositeOperation='lighter';[70,192,314].forEach((x,i)=>{const a=Math.sin(t*.9+i*2)*.18;ctx.save();ctx.translate(x,-4);ctx.rotate(a);const r=ctx.createLinearGradient(0,0,0,190);r.addColorStop(0,['rgba(255,220,140,.5)','rgba(255,140,170,.45)','rgba(140,200,255,.5)'][i]);r.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=r;ctx.beginPath();ctx.moveTo(-6,0);ctx.lineTo(6,0);ctx.lineTo(44,190);ctx.lineTo(-44,190);ctx.fill();ctx.restore()});ctx.restore();
 [...G.others,...(G.mode==='play'?[{...myLook(),n:G.name}]:[]),...G.kids].slice(0,6).forEach((k,i)=>{const x=62+i*52,j=open>.9?Math.abs(Math.sin(t*5+i))*5:0;shadowAt(ctx,x,168,11,3.4);drawLook(ctx,x,168-j,1,k,Math.floor(t*.8+i)%3===0?'l':'d',Math.floor(t*4+i)%4,Math.floor(t*1.2+i*.7)%4===0?'up':'')});
 shadowAt(ctx,VW/2,188,13,4);drawLook(ctx,VW/2,188,1,{sh:'#e04b3a',ha:'#1a1a1a',sk:'#d9a577',mad:true,n:'M'},'d',Math.floor(t*4)%4,Math.floor(t*1.5)%3===0?'up':'');pixText(ctx,'Madrich?',VW/2,143,7);
 const cw=(VW/2-16)*(1-open)+16;for(let x=0;x<cw;x+=1){const u=x%12,k=u<2?-.35:u<5?-.1:u<8?.14:-.05;const c=shade('#b5303c',k);P(x,0,1,196,c);P(VW-x-1,0,1,196,c)}
 for(let x=0;x<VW;x+=24){P(x,0,24,15,'#8c2130');P(x+2,0,20,18,'#c23a46');P(x+7,18,10,4,'#c23a46');P(x+9,21,6,2,'#f2c14e')}
 for(let i=0;i<14;i++){const x=14+i*28,y=216-Math.abs(Math.sin(t*3+i*1.3))*3;P(x-6,y-9,12,12,'#1c1526');P(x-4,y-13,8,6,'#1c1526')}
 ctx.font='13px "Press Start 2P",monospace';ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineWidth=4;ctx.lineJoin='round';ctx.strokeStyle='#3a0f18';ctx.strokeText('CHARAVATÁ',VW/2,40);ctx.fillStyle='#ffd34d';ctx.fillText('CHARAVATÁ',VW/2,40);vignette(.35)}

function render(){if(MG.active)return;ctx.imageSmoothingEnabled=false;
 if(G.mode==='menu')renderMenu();else if(G.scene==='show')renderShow();else if(G.scene==='board')renderBoard();
 else if(G.scene==='in'){drawRoom(G.room);if(!G.sleeping){prompt(currentAction(),0,0)}else{ctx.fillStyle='rgba(8,8,30,.6)';ctx.fillRect(0,0,VW,VH);ctx.font='16px "Press Start 2P",monospace';ctx.textAlign='center';ctx.fillStyle='#cfe0ff';'Zzz'.split('').forEach((z,i)=>ctx.fillText(z,VW/2-20+i*20,VH/2+Math.sin(now()*2+i)*5))}}
 else{const c=camFor();G.camX=c.x;G.camY=c.y;renderOut(c.x,c.y,true)}
 const r=irisR();if(r!=null){const c=G.scene==='in'?{x:G.px,y:G.py-8}:{x:G.px-G.camX,y:G.py-G.camY-8};ctx.fillStyle='#0b0712';ctx.beginPath();ctx.rect(0,0,VW,VH);ctx.arc(c.x,c.y,Math.max(.01,r),0,6.2832,true);ctx.fill('evenodd')}}

/* ---------- tabuleiro ---------- */
const SPICON={moeda:P=>{P(5,2,6,1,'#8a5a10');P(4,3,8,8,'#ffd34d');P(5,11,6,1,'#8a5a10');P(6,5,4,4,'#e0a030');P(5,3,2,3,'#fff3b0')},perde:P=>{P(4,6,8,3,'#fff')},piscina:P=>{[[3,4],[5,7],[3,10]].forEach(a=>{P(a[0],a[1],4,2,'#fff');P(a[0]+5,a[1]-1,4,2,'#fff')})},
 galo:P=>{P(5,4,6,7,'#b5551d');P(6,2,4,2,'#d8412f');P(11,6,2,2,'#fff3b0');P(9,5,1,1,'#fff')},quarto:P=>{P(3,7,11,4,'#fff');P(3,4,2,9,'#6b4527');P(6,5,3,2,'#f6cf57')},loja:P=>{P(4,3,2,9,'#fff');P(10,3,2,9,'#fff');P(3,3,1,4,'#fff');P(6,3,1,4,'#fff')},vazio:()=>{}};
const spaceSprite=t=>sprite('casa'+t,38,28,(P,c)=>{const col=SPACE[t][0],E_=(x,y,a,b,k)=>{c.fillStyle=k;c.beginPath();c.ellipse(x,y,a,b,0,0,7);c.fill()};E_(19,16,17,10.5,shade(col,-.45));E_(19,12.5,17,10.5,'#f6f1e4');E_(19,12.5,14,8.3,col);E_(19,11,12,6,shade(col,.14));c.translate(11,4);SPICON[t]((x,y,w,h,k)=>{c.fillStyle='rgba(0,0,0,.3)';c.fillRect(x+1,y+1,w,h)},c);SPICON[t]((x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(x,y,w,h)},c)});
const medalSprite=()=>sprite('medalha',30,40,(P,c)=>{P(6,0,7,16,'#d23f35');P(17,0,7,16,'#2f6fc4');P(6,0,3,16,'#f0796c');P(17,0,3,16,'#6aa3e8');c.fillStyle='#b87a14';c.beginPath();c.arc(15,25,12,0,7);c.fill();c.fillStyle='#ffd34d';c.beginPath();c.arc(15,24,11,0,7);c.fill();c.fillStyle='#e9a52a';c.beginPath();c.arc(15,24,7.5,0,7);c.fill();c.fillStyle='#fff3b0';for(let k=0;k<10;k++){}P(13,18,4,12,'#fff3b0');P(9,22,12,4,'#fff3b0');P(11,20,8,8,'#fff3b0')});
function renderBoard(){const cx=Math.round(clamp(B.cam.x-VW/2,0,W*T-VW)*2)/2,cy=Math.round(clamp(B.cam.y-VH/2,0,H*T-VH)*2)/2,E_=[];
 B.players.forEach((p,i)=>{const same=B.players.filter(o=>o.node===p.node&&o.tx==null),k=same.indexOf(p),off=same.length>1&&k>=0?(k-(same.length-1)/2)*11:0,mv=p.tx!=null,dir=mv?(Math.abs(p.tx-p.x)>Math.abs(p.ty-p.y)?(p.tx<p.x?'l':'r'):(p.ty<p.y?'u':'d')):'d',hop=mv?Math.abs(Math.sin(p.step*.8))*5:0;
  E_.push({y:p.y+(i===B.turn?.5:0),d:()=>{const x=p.x+off-cx,y=p.y+1-cy;if(i===B.turn&&!mv)pinAt(x,y-27,p.sh);shadowAt(ctx,x,y,5.5,2);drawPerson(x,y-hop,dir,mv?Math.floor(p.step)%4:0,p,p.n,p.me,{noShadow:true})}})});
 const m=BN[B.medal];E_.push({y:m.y-1,d:()=>{const x=m.x-cx,y=m.y-cy-14+Math.sin(now()*3.4)*2;ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.6;ctx.drawImage(glowImg('255,210,90'),x-22,y-26,44,44);ctx.restore();const w=15*Math.abs(Math.cos(now()*1.8))*.55+6.8;ctx.drawImage(medalSprite(),x-w/2,y-18,w,20)}});
 sceneBase(cx,cy,E_,null,()=>{BN.forEach(a=>a.next.forEach(j=>{const b=BN[j],d=Math.hypot(b.x-a.x,b.y-a.y),n=d/7|0;for(let i=1;i<n;i++){const u=i/n,x=lerp(a.x,b.x,u)-cx,y=lerp(a.y,b.y,u)-cy;if(x<-4||y<-4||x>VW+4||y>VH+4)continue;ctx.fillStyle='rgba(40,22,14,.45)';ctx.fillRect(Math.round(x-2),Math.round(y-1)+1,4,3);ctx.fillStyle='#f6ecd2';ctx.fillRect(Math.round(x-2),Math.round(y-1),4,2.5)}}));
  BN.forEach(n=>{const x=Math.round(n.x-cx),y=Math.round(n.y-cy);if(x<-30||y<-20||x>VW+30||y>VH+20)return;ctx.drawImage(spaceSprite(n.type),x-9.5,y-7,19,14)})});
 BN.forEach(n=>{if(n.type!=='moeda'&&SPACE[n.type][1])pixText(ctx,SPACE[n.type][1],n.x-cx,n.y-cy+14,5.2,'#fff')});vignette(.28)}
