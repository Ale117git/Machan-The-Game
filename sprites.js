/* Personagens e bichos em pixel art. Cada desenho é montado uma vez e guardado pronto. */
const cv=$('cv'),ctx=cv.getContext('2d');
const mkCv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const hex=c=>[parseInt(c.slice(1,3),16),parseInt(c.slice(3,5),16),parseInt(c.slice(5,7),16)];
const full=c=>c.length===4?'#'+c[1]+c[1]+c[2]+c[2]+c[3]+c[3]:c;
function shade(c,k){const a=hex(full(c));return rgb(a.map(v=>k<0?v*(1+k):v+(255-v)*k))}
const INK='#1c130f',SPR={};
/* monta um desenho e contorna sozinho com uma linha escura */
function sprite(key,w,h,paint,noInk){let s=SPR[key];if(s)return s;const c=mkCv(w,h),g=c.getContext('2d',{willReadFrequently:true});
 paint((x,y,a,b,col)=>{g.fillStyle=col;g.fillRect(x,y,a,b)},g);
 if(!noInk){const d=g.getImageData(0,0,w,h),p=d.data,o=new Uint8Array(w*h);for(let i=0;i<w*h;i++)o[i]=p[i*4+3]>120?1:0;const k=hex(INK);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(o[i])continue;if((x&&o[i-1])||(x<w-1&&o[i+1])||(y&&o[i-w])||(y<h-1&&o[i+w])){p[i*4]=k[0];p[i*4+1]=k[1];p[i*4+2]=k[2];p[i*4+3]=255}}
  g.putImageData(d,0,0)}
 return SPR[key]=c}
function flip(key,src){return SPR[key]||(SPR[key]=(()=>{const c=mkCv(src.width,src.height),g=c.getContext('2d');g.translate(c.width,0);g.scale(-1,1);g.drawImage(src,0,0);return c})())}

/* ---------- pessoas: 28x44, pés em (14,42) ---------- */
const CW=28,CH=44,CFX=14,CFY=42;
function charSprite(l,dir,fr,pose){const key='c'+[l.sh,l.ha,l.sk,l.g||'m',l.mad?1:0,dir,fr,pose||''].join('|');if(SPR[key])return SPR[key];
 if(dir==='r')return flip(key,charSprite(l,'l',fr,pose));
 const sh=l.sh,ha=l.ha,sk=l.sk,girl=l.g==='f',shD=shade(sh,-.24),shL=shade(sh,.25),haD=shade(ha,-.3),haL=shade(ha,.22),skD=shade(sk,-.17),pt=l.mad?'#3a3a44':'#3c4c72',ptD=shade(pt,-.25),up=pose==='up',blink=pose==='blink';
 return sprite(key,CW,CH,P=>{const st=fr===1?1:fr===3?-1:0,b=st?-1:0,t=l.mad?-2:0,Y=b+t;
  const leg=(x,lift,w)=>{P(x,33+Y-lift,w,7-Y,pt);P(x+w-1,33+Y-lift,1,7-Y,ptD);P(x-(dir==='l'?1:0),40-lift,w+(dir==='l'?1:0),2,'#efe7d6')};
  if(dir==='l'){if(st){leg(st>0?9:15,st>0?0:2,4);leg(st>0?16:10,st>0?2:0,4)}else{leg(11,0,5);P(15,33+t,1,7-t,ptD)}}
  else{leg(9,st>0?2:0,4);leg(15,st<0?2:0,4)}
  /* tronco */
  const bx=dir==='l'?9:8,bw=dir==='l'?10:12;P(bx,22+Y,bw,11,sh);P(bx+bw-2,22+Y,2,11,shD);P(bx,31+Y,bw,2,shD);P(bx,22+Y,bw,1,shL);
  if(l.mad){P(bx,26+Y,bw,2,'#f6f1e4')}else if(dir!=='u'){P(dir==='l'?10:11,22+Y,dir==='l'?5:6,2,'#f6f1e4');P(dir==='l'?11:13,24+Y,2,2,'#f6f1e4')}
  /* braços */
  if(up){[[5,0],[20,0]].forEach(a=>{const x=dir==='l'?(a[0]===5?8:17):a[0];P(x,12+Y,3,5,sk);P(x,17+Y,3,7,sh);P(x+2,17+Y,1,7,shD)})}
  else if(dir==='l'){const o=st*2;P(12-(st>0?2:0)+(st<0?1:0),24+Y,4,5,shD);P(12-o,28+Y,3,4,sk)}
  else{[[5,st>0?1:0],[20,st<0?1:0]].forEach(a=>{P(a[0],23+Y+a[1],3,5,a[0]===5?sh:shD);P(a[0],28+Y+a[1],3,3,a[0]===5?sk:skD)})}
  /* cabelo de trás */
  if(girl){if(dir==='l')P(16,10+Y,6,15,haD);else if(dir==='d'){P(5,10+Y,4,14,haD);P(19,10+Y,4,14,haD)}}
  /* cabeça */
  P(8,8+Y,12,14,sk);P(7,9+Y,14,12,sk);P(8,21+Y,12,1,skD);
  if(dir==='d'){P(6,14+Y,1,3,skD);P(21,14+Y,1,3,skD);
   if(blink){P(10,16+Y,2,1,INK);P(16,16+Y,2,1,INK)}else{P(10,14+Y,2,4,INK);P(16,14+Y,2,4,INK);P(10,14+Y,1,1,'#fff');P(16,14+Y,1,1,'#fff')}
   P(8,18+Y,2,1,'#e58f7a');P(18,18+Y,2,1,'#e58f7a');P(up?12:13,19+Y,up?4:2,up?2:1,'#8d3f35');
   P(7,6+Y,14,5,ha);P(8,5+Y,12,1,ha);P(7,11+Y,1,3,ha);P(20,11+Y,1,3,ha);P(8,11+Y,5,1,ha);P(9,6+Y,6,1,haL);P(8,7+Y,2,1,haL);P(18,6+Y,3,5,haD)}
  else if(dir==='l'){P(6,16+Y,1,2,sk);if(blink)P(9,16+Y,2,1,INK);else{P(9,14+Y,2,4,INK);P(9,14+Y,1,1,'#fff')}P(9,18+Y,2,1,'#e58f7a');P(8,19+Y,2,1,'#8d3f35');P(15,14+Y,2,3,skD);
   P(8,5+Y,12,1,ha);P(7,6+Y,14,5,ha);P(16,11+Y,5,6,ha);P(18,8+Y,3,9,haD);P(7,11+Y,2,1,ha);P(9,6+Y,6,1,haL)}
  else{P(8,5+Y,12,1,ha);P(7,6+Y,14,12,ha);P(8,18+Y,12,2,haD);P(9,6+Y,6,1,haL);P(19,8+Y,2,9,haD);if(girl){P(7,17+Y,14,8,ha);P(8,25+Y,12,1,haD);P(10,9+Y,1,14,haL)}}
  if(girl&&dir!=='u'){P(dir==='l'?14:18,4+Y,5,3,'#f6f1e4');P(dir==='l'?16:20,5+Y,1,1,'#d9786a')}
  /* madrich: boné e apito */
  if(l.mad){P(7,4+Y,14,5,'#d23f35');P(8,3+Y,12,1,'#e8695c');P(18,4+Y,3,5,'#a32c28');if(dir==='d')P(8,9+Y,12,2,'#a32c28');if(dir==='l')P(3,8+Y,8,2,'#a32c28');if(dir!=='u'){P(13,24+Y,1,3,'#222');P(12,27+Y,3,2,'#ffd34d')}}
 })}
/* versão ampliada, para telas em alta resolução */
function bigSprite(s){if(s._big)return s._big;const c=mkCv(s.width*6,s.height*6),g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(s,0,0,c.width,c.height);return s._big=c}
const blinkNow=l=>{const t=performance.now()/1000+((l.n||'').length*1.7+(l.n||'a').charCodeAt(0)*.37);return t%3.7<.13};
/* k = tamanho de cada pixel do desenho */
function drawLook(c,x,y,k,l,dir,fr,pose){const s=charSprite(l,dir,fr||0,pose||(blinkNow(l)?'blink':''));c.drawImage(s,x-CFX*k,y-CFY*k,CW*k,CH*k)}
function shadowAt(c,x,y,rx,ry,a){c.fillStyle='rgba(20,14,30,'+(a||.28)+')';c.beginPath();c.ellipse(x,y,rx,ry,0,0,7);c.fill()}
function pixText(c,s,x,y,size,col,align){c.font='700 '+size+'px Inter,system-ui,sans-serif';c.textAlign=align||'center';c.textBaseline='alphabetic';c.lineJoin='round';c.lineWidth=size/3;c.strokeStyle='rgba(20,13,10,.86)';c.strokeText(s,x,y);c.fillStyle=col||'#fff';c.fillText(s,x,y)}
/* no mundo: 1 pixel do desenho = meio pixel do cenário */
function drawPerson(x,y,dir,fr,look,label,me,o){o=o||{};x=Math.round(x*2)/2;y=Math.round(y*2)/2;if(!o.noShadow)shadowAt(ctx,x,y-.5,5.5,2);drawLook(ctx,x,y,.5,look,dir,fr,o.pose);if(label)pixText(ctx,label,x,y-21.5,5.6,me?'#ffd34d':'#fff')}
function drawChar(x,y,dir,fr,shirt,hair,skin,adult,label,me){drawPerson(x,y,dir,fr,{sh:shirt,ha:hair,sk:skin,g:'m',mad:/^Madrich/.test(label||''),n:label||''},label,me)}

/* ---------- galinheiro ---------- */
function chickSprite(fr,col){return sprite('gal'+fr+col,20,18,P=>{const l=fr%2;P(8,14,1,3-l,'#e79a2f');P(12,14,1,2+l,'#e79a2f');P(5,7,11,7,col);P(4,5,4,6,col);P(6,13,9,1,shade(col,-.18));P(15,4,3,7,col);P(9,8,6,3,shade(col,-.12));P(14,2,4,5,col);P(15,1,3,1,'#d8412f');P(16,3,1,1,'#222');P(18,4,1,2,'#f2a93c');P(17,7,1,2,'#d8412f')})}
function drawChickSprite(c,x,y,k,left,fr,col){const s=chickSprite(fr%2,col||'#f7f1e2');c.drawImage(left?flip('galf'+fr%2+(col||''),s):s,x-10*k,y-17*k,20*k,18*k)}
function drawChick(x,y,dir,fr){x=Math.round(x*2)/2;y=Math.round(y*2)/2;shadowAt(ctx,x,y-.3,4,1.3);drawChickSprite(ctx,x,y,.5,dir==='l',fr)}
function roosterSprite(fr,crow){return sprite('galo'+fr+crow,30,34,P=>{const l=fr%2,h=crow?-3:0;P(12,28,1,5-l,'#e79a2f');P(17,28,1,4+l,'#e79a2f');P(1,9,4,12,'#256b52');P(3,7,4,14,'#2f8a68');P(6,9,3,12,'#17493a');P(6,17,16,11,'#b5551d');P(8,15,13,3,'#d98a3a');P(9,20,9,5,'#8a3d17');P(18,8+h,6,12-h,'#e0963c');P(18,14+h,7,4,'#f0b24d');P(18,5+h,6,6,'#c4601f');P(17,2+h,2,4,'#d8412f');P(20,1+h,2,4,'#d8412f');P(23,3+h,2,3,'#d8412f');P(21,7+h,1,1,'#fff');P(22,7+h,1,1,'#111');P(24,8+h,3,crow?1:2,'#f2a93c');if(crow)P(24,11+h,3,1,'#f2a93c');P(22,11+h,2,4,'#d8412f')})}
function drawRooster(x,y,dir,fr,crow){x=Math.round(x*2)/2;y=Math.round(y*2)/2;shadowAt(ctx,x,y-.3,6,1.8);const s=roosterSprite(fr%2,crow?1:0),q=dir==='l'?flip('galof'+fr%2+(crow?1:0),s):s;ctx.drawImage(q,x-7.5,y-16.5,15,17)}
function bubble(x,y,s){ctx.font='800 6px Inter,sans-serif';ctx.textAlign='center';ctx.textBaseline='alphabetic';const w=ctx.measureText(s).width+8;x=Math.round(x);y=Math.round(y);ctx.fillStyle=INK;ctx.fillRect(x-w/2-1,y-9,w+2,12);ctx.fillRect(x-w/2,y-10,w,14);ctx.fillRect(x-2,y+3,5,3);ctx.fillStyle='#fffaf0';ctx.fillRect(x-w/2,y-9,w,12);ctx.fillRect(x-1,y+3,3,2);ctx.fillStyle='#2a1a12';ctx.fillText(s,x,y-.6)}
