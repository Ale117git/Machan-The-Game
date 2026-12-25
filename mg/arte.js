/* Arte dos minigames. O cenário é pintado numa tela pequena (500x305) e ampliado 2x: tudo vira pixel art.
   Os textos ficam numa fila e são escritos por cima, em alta resolução. */
const LOW=500,LOH=305,loCv=mkCv(LOW,LOH),lc=loCv.getContext('2d');let loText=[];
function mgScene(m,c,dx,dy,dw,dh){loText=[];lc.setTransform(1,0,0,1,0,0);lc.imageSmoothingEnabled=false;lc.globalAlpha=1;lc.fillStyle='#120b14';lc.fillRect(0,0,LOW,LOH);lc.setTransform(.5,0,0,.5,-F.x/2,-F.y/2);
 lc.save();m.def.draw(m,lc);lc.restore();if(m.state!=='intro')drawParts(lc,m);
 c.imageSmoothingEnabled=false;c.drawImage(loCv,dx,dy,dw,dh);const k=dw/F.w;
 loText.forEach(t=>{c.globalAlpha=t.a;tx(c,t.s,dx+t.x*2*k,dy+t.y*2*k,t.size*k,t.col,t.align,t.weight)});c.globalAlpha=1}
/* fundo pintado uma vez por minigame */
function mgBack(c,key,paint){const s=SPR['fundo'+key]||(SPR['fundo'+key]=(()=>{const b=mkCv(LOW,LOH),g=b.getContext('2d');paint(g,(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))});return b})());c.drawImage(s,F.x,F.y,F.w,F.h)}
/* degradê pontilhado */
function dith(g,x,y,w,h,cols){const p=cols.map(a=>hex(a)),im=g.createImageData(w,h),D=im.data;for(let j=0;j<h;j++){const v=j/(h-1)*(p.length-1);for(let i=0;i<w;i++){const k=clamp(Math.round(v+bay(i,j)*.95),0,p.length-1),o=(j*w+i)*4;D[o]=p[k][0];D[o+1]=p[k][1];D[o+2]=p[k][2];D[o+3]=255}}g.putImageData(im,x,y)}
function noiseFill(g,x,y,w,h,col,amt,sx,sy,ox){for(let j=0;j<h;j++)for(let i=0;i<w;i++){const v=(nz(i*(sx||3)+(ox||0),j*(sy||3)+(ox||0))-.5)*amt+bay(i,j)*.04;g.fillStyle=shade(col,Math.round(v*14)/14);g.fillRect(x+i,y+j,1,1)}}
function planks(g,x,y,w,h,col,ph,ox){for(let j=0;j<h;j++){const r=j/ph|0,v=j%ph,off=hs(r,ox||1,81)*70|0;for(let i=0;i<w;i++){const b=(i+off)/70|0;let s=(hs(b,r+(ox||0),82)-.5)*.2+(nz(i,j*7)-.5)*.2;if(v===ph-1)s-=.32;else if(v===0)s+=.13;if((i+off)%70===0)s-=.28;g.fillStyle=shade(col,s);g.fillRect(x+i,y+j,1,1)}}}
function hills(g,y,h,col,seed,rough){for(let x=0;x<LOW;x++){const t=y-(nz(x*rough+seed,seed*3)-.35)*h;g.fillStyle=col;g.fillRect(x,t|0,1,LOH-(t|0));g.fillStyle=shade(col,.14);g.fillRect(x,t|0,1,1)}}
function starsAt(g,n,h,seed){for(let i=0;i<n;i++){const x=hs(i,seed,501)*LOW|0,y=hs(i,seed,502)*h|0,b=hs(i,seed,503);g.fillStyle=b>.85?'#fff6cf':b>.5?'#a9b8ea':'#5d6bab';g.fillRect(x,y,b>.94?2:1,b>.94?2:1)}}
function loVin(g,a){const r=g.createRadialGradient(250,150,110,250,150,300);r.addColorStop(0,'rgba(10,5,20,0)');r.addColorStop(1,'rgba(10,5,20,'+a+')');g.fillStyle=r;g.fillRect(0,0,LOW,LOH)}
function glowLo(c,x,y,r,col,a){c.save();c.globalCompositeOperation='lighter';c.globalAlpha=a;c.drawImage(glowImg(col),x-r,y-r,r*2,r*2);c.restore()}
/* arena de grama ou terra tirada da mesma textura do sítio */
const loGround=(g,type,night)=>g.drawImage(groundTex(LOW,LOH,type,night),0,0);
/* moldura: o acampamento de noite em volta do minigame */
function campFrame(c){const s=SPR.moldura||(SPR.moldura=(()=>{const b=mkCv(800,360),g=b.getContext('2d');dith(g,0,0,800,360,['#130b24','#1d1236','#2f1b4c','#4a2759','#6e3658','#8f4a4e']);for(let i=0;i<150;i++){const x=hs(i,1,511)*800|0,y=hs(i,2,511)*190|0;g.fillStyle=hs(i,3,511)>.6?'#fff0c4':'#7d78b8';g.fillRect(x,y,1,1)}
  for(let x=0;x<800;x++){const h1=250-(nz(x>>1,40)-.3)*110,h2=290-(nz(x,99)-.3)*70;g.fillStyle='#2b1a3c';g.fillRect(x,h1|0,1,200);g.fillStyle='#1d1230';g.fillRect(x,h2|0,1,200)}
  [[-20,170,0],[70,205,3],[96,236,1],[640,208,2],[690,180,3],[734,212,0]].forEach(a=>{const t=mkCv(92,112),q=t.getContext('2d');q.drawImage(treeSprite(a[2]),0,0);q.globalCompositeOperation='source-atop';q.fillStyle='rgba(24,12,44,.74)';q.fillRect(0,0,92,112);g.drawImage(t,a[0],a[1])});
  /* barracas acesas */[[14,318,'#c9563f'],[716,316,'#3f7fae']].forEach(([x,y,col])=>{for(let i=0;i<34;i++){g.fillStyle=shade(col,i%6<1?-.35:-.12);g.fillRect(x+34-i,y-34+i,i*2,1);g.fillStyle=shade(col,-.45);g.fillRect(x+34+i*.35,y-34+i,i*.65,1)}g.fillStyle='#ffd98a';for(let i=0;i<20;i++)g.fillRect(x+34-i*.4,y-20+i,i*.8,1);g.fillStyle='rgba(255,190,100,.18)';g.fillRect(x-10,y,90,5)});
  g.fillStyle='#140c22';g.fillRect(0,350,800,10);return b})());c.imageSmoothingEnabled=false;c.drawImage(s,0,0,MGW,MGH);
 const t=now();[[0,300],[1300,1600]].forEach(([a,b],k)=>{c.strokeStyle='#1c130f';c.lineWidth=3;c.beginPath();for(let i=0;i<=12;i++){const u=i/12,x=lerp(a,b,u),y=(k?148:398)+Math.sin(u*Math.PI)*34;i?c.lineTo(x,y):c.moveTo(x,y)}c.stroke();for(let i=1;i<12;i++){const u=i/12,x=lerp(a,b,u),y=(k?148:398)+Math.sin(u*Math.PI)*34,col=['255,214,120','255,140,120','140,214,255'][i%3];glowLo(c,x,y+8,24,col,.45+.25*Math.sin(t*2+i*1.7));c.fillStyle='rgb('+col+')';c.fillRect(x-4,y+2,8,10)}})}
/* caixa padrão das telas */
function box(c,x,y,w,h,o){o=o||{};c.fillStyle='rgba(15,6,14,.45)';c.fillRect(x+4,y+8,w,h);c.fillStyle=INK;c.fillRect(x,y+4,w,h-8);c.fillRect(x+4,y,w-8,h);c.fillStyle=o.bg||'#2f2126';c.fillRect(x+4,y+4,w-8,h-8);c.strokeStyle=o.line||'#cf9a60';c.lineWidth=o.lw||3;c.strokeRect(x+9,y+9,w-18,h-18)}
/* rosto do participante */
function face(c,p,x,y,k){const s=bigSprite(charSprite(p,'d',0,blinkNow(p)?'blink':''));c.imageSmoothingEnabled=true;c.drawImage(s,4*6,3*6,20*6,20*6,x,y,20*k,20*k);c.imageSmoothingEnabled=false}
/* troca de tela em quadradinhos: v de 0 (aberto) a 1 (fechado) */
function wipe(c,v){if(v<=0)return;c.fillStyle='#120b14';for(let y=0;y<9;y++)for(let x=0;x<20;x++){const k=clamp(v*2.2-(x+y)/28*1.2,0,1),s=80*k;if(s>0)c.fillRect(x*80+40-s/2,y*80+40-s/2,s+1,s+1)}}
