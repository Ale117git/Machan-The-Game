/* Pintura do sítio: chão, prédios, árvores e enfeites. A imagem tem 2 pixels por ponto do mapa. */
const PX=2,TP=T*PX;
/* ruído suave que se repete, usado em toda textura */
const NZ=(()=>{const S=256,a=new Float32Array(S*S);[[8,.5],[16,.27],[32,.15],[64,.08]].forEach(([n,w],o)=>{const g=[];for(let i=0;i<n*n;i++)g.push(hs(i%n,(i/n)|0,300+o));
 const st=S/n;for(let y=0;y<S;y++)for(let x=0;x<S;x++){const fx=x/st,fy=y/st,ix=fx|0,iy=fy|0,u=fx-ix,v=fy-iy,a0=u*u*(3-2*u),b0=v*v*(3-2*v),i1=(ix+1)%n,j1=(iy+1)%n;
  a[y*S+x]+=w*lerp(lerp(g[iy*n+ix],g[iy*n+i1],a0),lerp(g[j1*n+ix],g[j1*n+i1],a0),b0)}});return a})();
const nz=(x,y)=>NZ[((y&255)<<8)|(x&255)];
const RN=(()=>{const a=new Float32Array(65536);for(let i=0;i<65536;i++)a[i]=hs(i&255,i>>8,55);return a})();
const rn=(x,y)=>RN[((y&255)<<8)|(x&255)];
const BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>v/16-.47);
const bay=(x,y)=>BAY[(y&3)*4+(x&3)];
const PAL={g:['#437a3a','#4d8a3f','#589a45','#65a94c','#76b855'].map(hex),gl:hex('#93cf66'),gd:hex('#386b35'),
 d:['#a96f45','#b67c4d','#c28a58','#cc9864'].map(hex),p:['#b98a58','#c69a66','#d1a874','#dcb683'].map(hex),m:['#6b432b','#784d32','#87593b','#946646'].map(hex),
 f:['#4c913f','#57a046','#63ad4d','#6cb754'].map(hex),r:['#3c3d45','#44454e','#4c4d57','#555661'].map(hex),s:['#a9a59c','#b8b4aa','#c5c1b6','#d0ccc2'].map(hex)};
const ramp=(p,v)=>p[clamp(v*p.length|0,0,p.length-1)];
/* pinta w x h pixels a partir de um tipo de chão por pixel */
function paintGround(g,w,h,typeAt){const im=g.createImageData(w,h),D=im.data,TT=new Uint8Array(w*h);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++)TT[y*w+x]=typeAt(x,y);
 const at=(x,y)=>x<0||y<0||x>=w||y>=h?255:TT[y*w+x],leafy=t=>t===0||t===6;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const t=TT[y*w+x],n=nz(x>>1,y>>1),n2=nz(x*3+90,y*3+40),r=rn(x,y),b=bay(x,y);let c;
  if(t===0){c=ramp(PAL.g,(n-.5)*1.7+.5+(n2-.5)*.45+b*.13);if(r>.985)c=PAL.gl;else if(r<.012)c=PAL.gd;else if(rn(x,y-1)>.985)c=PAL.g[3];
   const lo=at(x,y+1);if(!leafy(lo)&&lo!==255)c=PAL.gd;else if(!leafy(at(x,y-1))&&y&&at(x,y-1)!==255)c=PAL.gl}
  else if(t===6){const s=((x/TP|0)>>1)&1;c=ramp(PAL.f,(s?.62:.3)+(n2-.5)*.5+b*.1);if(r>.99)c=PAL.gl}
  else if(t===2||t===9||t===3){const p=t===2?PAL.p:t===3?PAL.m:PAL.d;c=ramp(p,(n-.5)*1.3+.5+(n2-.5)*.7+b*.12);if(r>.993)c=t===3?hex('#a87a56'):hex('#e6c795');else if(r<.007)c=p[0];
   if(leafy(at(x,y-1))||leafy(at(x,y-2))||leafy(at(x,y-3)))c=mixc(c,[70,40,30],.34);else if(t===3&&at(x,y-2)!==3)c=mixc(c,[40,22,15],.4);else if(t!==3&&at(x,y+1)===3)c=mixc(c,[255,225,170],.25)}
  else if(t===8){c=ramp(PAL.r,.5+(n2-.5)*.9+b*.15);if(r>.985)c=hex('#6b6c78')}
  else if(t===10){const u=x&15,v=y&15,k=hs(x>>4,y>>4,31);c=ramp(PAL.s,.3+k*.5+(n2-.5)*.3);if(u===15||v===15)c=hex('#8b877e');else if(u===0||v===0)c=hex('#dedacf')}
  else if(t===4){c=hex('#38a5d0')}
  else if(t===5){const v=y&7,k=hs(x>>6,(y>>3)+((x>>6)&1),17);c=mixc(hex('#a97440'),hex('#c18a50'),k*.8+(nz(x,y*8)-.5)*.6);if(v===7)c=hex('#6d4424');else if(v===0)c=mixc(c,[255,230,180],.2);if((x&63)===0)c=hex('#6d4424')}
  else c=[0,0,0];
  const i=(y*w+x)*4;D[i]=c[0];D[i+1]=c[1];D[i+2]=c[2];D[i+3]=255}
 g.putImageData(im,0,0)}
/* textura avulsa (usada nos minigames) */
function groundTex(w,h,type,night){const c=mkCv(w,h),g=c.getContext('2d');paintGround(g,w,h,typeof type==='function'?type:()=>type);if(night){g.globalCompositeOperation='multiply';g.fillStyle=night;g.fillRect(0,0,w,h);g.globalCompositeOperation='source-over'}return c}

const world=mkCv(W*TP,H*TP),g=world.getContext('2d');
const SOFT=t=>t===0||t===2||t===3||t===9;
paintGround(g,W*TP,H*TP,(x,y)=>{const o=map[(y/TP|0)*W+(x/TP|0)];if(!SOFT(o))return o;const k=o===3?20:30,a=clamp(((x+(nz(x*2,y*2)-.5)*k*2)/TP)|0,0,W-1),b=clamp(((y+(nz(x*2+130,y*2+70)-.5)*k*2)/TP)|0,0,H-1),t=map[b*W+a];return SOFT(t)?t:o});
const q=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
const SIGNS=[],LIGHTS=[],WINS=[];
const sign=(s,x,y,b)=>SIGNS.push({s,x,y,b});
const light=(x,y,r,k)=>LIGHTS.push({x,y,r,k:k||0});

/* estrada */
for(let x=0;x<W*TP;x+=48)q(x,2*TP+14,28,3,'#e6b84a');q(0,4*TP-8,W*TP,2,'#dcd6c8');q(0,4*TP-6,W*TP,6,'#8d897f');q(0,4*TP-1,W*TP,1,'#5c5850');for(let x=0;x<W*TP;x+=40)q(x,4*TP-6,1,5,'#6f6b63');
/* flores e pedras */
flowers.forEach(f=>{const X=f.x*TP,Y=f.y*TP,c=['#ee6f97','#f6cf57','#fdf6ea','#9a7ff0'][(hs(f.x,f.y,4)*4)|0];for(let i=0;i<4;i++){const x=X+4+hs(f.x,f.y,200+i)*22|0,y=Y+6+hs(f.x,f.y,210+i)*18|0;q(x,y+2,1,4,'#2f6b2c');q(x+1,y+4,2,1,'#3d8236');q(x-1,y,3,1,c);q(x,y-1,1,3,c);q(x,y,1,1,'#f2b134')}});
rocks.forEach(r=>{const X=r.x*TP,Y=r.y*TP;g.fillStyle='rgba(20,14,30,.3)';g.beginPath();g.ellipse(X+17,Y+27,14,4,0,0,7);g.fill();[[4,14,24,13,'#7b7884'],[7,9,17,8,'#93909c'],[9,10,9,3,'#bab7c2'],[5,17,6,3,'#a5a2ae'],[20,18,8,9,'#605d6a'],[5,25,22,2,'#4c4956'],[14,20,4,1,'#605d6a']].forEach(a=>q(X+a[0],Y+a[1],a[2],a[3],a[4]))});
/* tufos de capim */
for(let y=5;y<H;y++)for(let x=0;x<W;x++)if(map[y*W+x]===0&&!solid[y*W+x]&&hs(x,y,61)>.62){const X=x*TP+hs(x,y,62)*24|0,Y=y*TP+10+hs(x,y,63)*18|0;[[0,0,5],[2,-2,7],[4,-3,8],[6,-1,6],[8,1,4]].forEach((a,i)=>q(X+a[0],Y+a[1],1,a[2],i%2?'#8fcb62':'#3a7236'))}

/* campo */
(function(){const X=26*TP,Y=24*TP,w=16*TP,h=9*TP,L='rgba(250,250,240,.88)';g.strokeStyle=L;g.lineWidth=2;g.strokeRect(X+16,Y+16,w-32,h-32);q(X+w/2-1,Y+16,2,h-32,L);g.beginPath();g.arc(X+w/2,Y+h/2,38,0,7);g.stroke();q(X+w/2-3,Y+h/2-3,6,6,L);
 [[X+16,1],[X+w-16,-1]].forEach(([x,s])=>{g.strokeRect(s>0?x:x-60,Y+h/2-58,60,116);g.strokeRect(s>0?x:x-26,Y+h/2-32,26,64)});
 for(let i=0;i<70;i++)q(X+w/2-30+hs(i,1,90)*60,Y+h/2-30+hs(i,2,90)*60,2,1,'#8a7a46')})();
sign('Campo',34,33.6);

/* prédios */
function roofRows(X,Y,w,h,base,ridge){for(let y=0;y<h;y++){const low=y>ridge,row=(low?y-ridge:y)/8|0;for(let x=0;x<w;x++){const u=(x+(row&1)*5)%10,v=(low?y-ridge:y)%8;let k=(low?.06+.1*(y-ridge)/(h-ridge):-.2)+(hs((x+(row&1)*5)/10|0,row+(low?90:0),71)-.5)*.16;if(v===7)k-=.26;else if(v===6)k-=.1;else if(v===0)k+=.09;if(u===0)k-=.14;if(y<2)k-=.1;if(x<3)k+=.12;if(x>w-5)k-=.16;q(X+x,Y+y,1,1,shade(base,k))}}
 q(X,Y+ridge-2,w,5,shade(base,.22));q(X,Y+ridge+3,w,2,shade(base,-.4));for(let x=0;x<w;x+=12)q(X+x,Y+ridge-2,1,5,shade(base,-.15));
 q(X,Y+h-3,w,3,shade(base,-.45));for(let i=0;i<w*h/260;i++){const x=hs(i,X,72)*w|0,y=hs(i,Y,73)*h|0;if(hs(i,3,74)>.6)q(X+x,Y+y,3,1,'#6f8a48')}}
function windowAt(x,y,w,h){q(x-2,y-2,w+4,h+4,'#4a2f1c');q(x-1,y-1,w+2,h+2,'#f0e5cc');q(x,y,w,h,'#6fb2d6');q(x,y,w,h/2,'#96cfe8');q(x+2,y+1,3,h-3,'#c9ebf6');q(x+w/2-1,y,1,h,'#f0e5cc');q(x-3,y+h+2,w+6,3,'#7a4d2b');for(let i=0;i<w+4;i+=3)q(x-2+i,y+h,2,2,i%2?'#ee6f97':'#5aa04a');WINS.push({x:x/2,y:y/2,w:w/2,h:h/2})}
bl.forEach((b,bi)=>{const X=b.x*TP,Y=b.y*TP,w=b.w*TP,h=b.h*TP,rh=Math.round(h*b.rr),wh=h-rh;
 g.fillStyle='rgba(20,14,30,.3)';g.fillRect(X+6,Y+h,w-4,7);g.fillRect(X+w,Y+14,8,h-8);
 for(let y=0;y<wh;y++)for(let x=4;x<w-4;x++){let k=(nz(x*4+bi*40,y*4)-.5)*.22;if(bi===2){if(x%12===0)k-=.3;else if(x%12===1)k+=.12}else if(y%9===8)k-=.09;if(y<7)k-=.42-y*.04;if(x>w-9)k-=.12;q(X+x,Y+rh+y,1,1,shade(b.wall,k))}
 for(let x=4;x<w-4;x+=9)[['#8c8792','#77727e','#9b96a1'][(x/9|0)%3]].forEach(c=>{q(X+x,Y+h-7,Math.min(8,w-4-x),6,c);q(X+x,Y+h-7,Math.min(8,w-4-x),1,'#b9b4bf')});q(X+4,Y+h-1,w-8,1,'#3a3540');
 roofRows(X-5,Y-4,w+10,rh+4,b.roof,Math.round(rh*.42));
 const occ=b.doors.map(d=>d*TP+16);b.doors.forEach(d=>{const x=d*TP+4,dh=Math.min(wh-4,34);q(x-3,Y+h-dh-5,30,dh+4,'#3d2514');q(x,Y+h-dh-2,24,dh,'#7a4a28');for(let i=0;i<4;i++)q(x+i*6,Y+h-dh-2,1,dh,'#5d361b');q(x+2,Y+h-dh+1,20,2,'#93603a');q(x+18,Y+h-dh/2-3,3,3,'#f2c94c');q(x-4,Y+h-2,32,4,'#a9a59c');q(x-4,Y+h-2,32,1,'#d8d4ca')});
 if(wh>=36)for(let x=X+20;x<X+w-36;x+=44)if(!occ.some(o=>Math.abs(o-(x+10))<34))windowAt(x,Y+rh+14,20,Math.min(17,wh-28));
 b.doors.forEach(d=>light(d*T+8,b.y*T+b.h*T-2,40));
 b.labels.forEach(l=>sign(l[0],b.x+b.w*l[1],b.y+b.h*b.rr*.72,1))});
/* caixa d'água e chaminé (enfeites do telhado) */
(function(){let X=9.3*TP,Y=19.6*TP;q(X-1,Y+22,30,5,'rgba(20,14,30,.35)');q(X,Y+6,28,20,'#2f7fc0');q(X+3,Y+6,5,20,'#63aee2');q(X+22,Y+6,6,20,'#1f5f98');q(X-2,Y,32,8,'#4a9bd8');q(X-2,Y,32,2,'#8cc8ee');q(X-2,Y+7,32,1,'#1b5284');
 X=5.6*TP;Y=30.5*TP;q(X,Y,14,18,'#a5553c');for(let i=0;i<4;i++)q(X,Y+4+i*4,14,1,'#7c3b29');q(X-2,Y-2,18,4,'#7c3b29');q(X+3,Y-1,8,2,'#231512')})();
/* refeitório: telhado de seis águas */
(function(){const X=GZ.x*TP,Y=GZ.y*TP,s=GZ.w*TP,cx=X+s/2,cy=Y+s/2-10,Hh=s-24;g.fillStyle='rgba(20,14,30,.3)';g.fillRect(X+18,Y+s-6,s-26,12);
 q(X+22,Y+s-44,s-44,44,'#d9b98c');for(let x=0;x<s-44;x+=11)q(X+22+x,Y+s-44,1,44,'#b8956a');q(X+22,Y+s-44,s-44,10,'rgba(40,20,10,.42)');q(X+22,Y+s-7,s-44,7,'#8c8792');
 [[X+34,1],[X+s-54,1]].forEach(a=>windowAt(a[0],Y+s-30,20,14));
 q(cx-15,Y+s-36,30,36,'#3d2514');q(cx-12,Y+s-33,24,33,'#7a4a28');for(let i=0;i<4;i++)q(cx-12+i*6,Y+s-33,1,33,'#5d361b');q(cx+6,Y+s-18,3,3,'#f2c94c');q(cx-16,Y+s-2,32,4,'#c5c1b6');
 const sec=[-.02,.16,.24,.1,-.12,-.22];for(let r=0;r<Hh;r++){const t=r/(Hh-1),half=Math.round(s/4+s/4*(1-Math.abs(2*t-1)))+4;for(let c=-half;c<half;c++){const a=Math.atan2(r-Hh/2,c),i=Math.floor((a+Math.PI)/(Math.PI/3)+6)%6,m=((i+.5)*Math.PI/3)-Math.PI,d=c*Math.cos(m)+(r-Hh/2)*Math.sin(m),v=((d|0)+800)%8;let k=sec[i]+(hs(d/8|0,((a*14)|0)+50,75)-.5)*.1;if(v===7)k-=.24;else if(v===0)k+=.08;if(Math.abs(((a+Math.PI)%(Math.PI/3))-Math.PI/6)>Math.PI/6-.02)k+=.22;if(c<=-half+1||c>=half-2||r<2)k-=.4;q(cx+c,Y-4+r,1,1,shade('#c8713f',k))}}
 q(cx-7,cy-9,14,12,'#8a4526');q(cx-5,cy-12,10,8,'#e0975e');q(cx-1,cy-20,2,9,'#4a2c18');light(18.5*T,22*T,46);sign('Refeitório',18.5,19.9,1)})();
/* borda da piscina */
(function(){const X=12*TP,Y=17*TP,w=3*TP,h=4*TP;q(X-6,Y-6,w+12,h+12,'#e9e4d8');q(X-6,Y+h+4,w+12,2,'#a39f94');q(X-2,Y-2,w+4,h+4,'#6fb7cc');q(X,Y,w,h,'#2f9ccb');q(X,Y,w,8,'#1f7fae');
 q(X+w-3,Y+16,8,2,'#dfe6ea');q(X+w-3,Y+24,8,2,'#dfe6ea');
 [[16.1,17.2,'#e5574c'],[16.1,19.4,'#f0b53c']].forEach(a=>{const x=a[0]*TP-26,y=a[1]*TP;q(x+2,y+20,18,4,'rgba(20,14,30,.25)');q(x,y,18,22,'#f6f1e4');for(let i=0;i<4;i++)q(x,y+2+i*6,18,3,a[2]);q(x,y,18,2,'#fff')})})();
sign('Piscina',13.5,22.5);sign('Peolá',19,30.7);sign('Rod. Manoel Urbano',12,2.15,2);
light(13.5*T,19*T,44,2);

/* ---------- objetos em pé (entram na ordem de profundidade) ---------- */
function treeSprite(v){return sprite('arv'+v,92,112,(P,c)=>{
 if(v===3){/* açaizeiro */for(let i=0;i<62;i++){const x=43+Math.round(Math.sin(i/26)*5);P(x,108-i,6,1,i%7<2?'#7d654a':'#9b8160');P(x+4,108-i,2,1,'#6a543c')}
  const cx=46,cy=44;for(let f=0;f<9;f++){const a=-Math.PI+f*Math.PI/8,L=36+(f%2)*4;for(let i=2;i<L;i++){const x=cx+Math.cos(a)*i,y=cy+Math.sin(a)*i*.7+i*i*.017,w=Math.sin(i/L*3.1)*7+1;for(let k=-w;k<=w;k+=1.5)P(x+k*.45|0,y+Math.abs(k)*.9|0,2,2,k<0?'#4f9a48':'#2f7340');P(x|0,y|0,2,1,'#8ccc66')}}
  [[42,46],[47,48],[44,51],[49,45]].forEach(a=>{P(a[0],a[1],4,4,'#3b2250');P(a[0],a[1],2,1,'#7a55a0')});return}
 const tr=v===2?'#6d4a30':'#7a5334';P(41,78,10,30,tr);P(47,78,4,30,shade(tr,-.3));P(42,80,2,26,shade(tr,.18));P(37,104,18,4,shade(tr,-.15));P(35,107,6,2,shade(tr,-.3));P(51,107,6,2,shade(tr,-.3));
 const cs=v===0?['#235a38','#2f7540','#418f48','#5cab50','#86c95f']:v===1?['#2a5f2f','#3c7d36','#549a3f','#74b54a','#a3d264']:['#1f5140','#2a6b4c','#3a8558','#56a266','#82c47c'];
 const bl_=v===2?[[46,30,24],[30,46,20],[62,48,20],[46,58,24]]:[[46,28,24],[26,44,22],[66,44,22],[36,60,22],[58,60,22]];
 for(let y=0;y<92;y++)for(let x=0;x<92;x++){let best=-1,l=0;bl_.forEach(b=>{const dx=(x-b[0])/b[2],dy=(y-b[1])/(b[2]*.88),d=dx*dx+dy*dy+(nz(x*7+v*50,y*7)-.5)*.5;if(d<1){const s=-dx*.45-dy*.75;if(best<0||1-d>.12){best=1;l=s}}});
  if(best<0)continue;let k=.42+l*.42+(nz(x*9,y*9+v*30)-.5)*.75-(y-46)/190;c.fillStyle=cs[clamp(k*5|0,0,4)];c.fillRect(x,y,1,1)}
 if(v===1)for(let i=0;i<12;i++){const x=18+hs(i,1,33)*56|0,y=22+hs(i,2,33)*48|0;P(x,y,4,5,'#f0a534');P(x,y,2,2,'#ffdf86');P(x+3,y+3,1,2,'#c06a22')}})}
const treeKind=t=>{const r=hs(t.x,t.y,8);return r>.8?3:r>.62?1:r>.3?0:2};
trees.forEach(t=>{t.v=treeKind(t);t.ph=hs(t.x,t.y,12)*6;g.fillStyle='rgba(20,14,40,.26)';g.beginPath();g.ellipse(t.x*TP+22,t.y*TP+29,t.v===3?14:30,t.v===3?5:11,0,0,7);g.fill()});
const TREE_SEG=78;
function drawTree(t,cx,cy,alpha){const s=treeSprite(t.v),x=(t.x+.5)*T-23-cx,y=(t.y+1)*T-55-cy,n=performance.now()/1000,sw=Math.round(Math.sin(n*1.1+t.ph)*1.4+Math.sin(n*2.3+t.ph*2)*.5)/2;if(alpha<1)ctx.globalAlpha=alpha;
 const cut=t.v===3?52:TREE_SEG;ctx.drawImage(s,0,cut,92,112-cut,x,y+cut/2,46,(112-cut)/2);ctx.drawImage(s,0,0,92,cut/2,x+sw,y,46,cut/4);ctx.drawImage(s,0,cut/2,92,cut/2,x+sw/2,y+cut/4,46,cut/4);ctx.globalAlpha=1}
const lampSprite=()=>sprite('poste',16,60,P=>{P(7,12,3,46,'#4b4552');P(7,12,1,46,'#7d7687');P(5,55,7,4,'#37323d');P(3,4,11,10,'#37323d');P(5,6,7,7,'#ffe08a');P(6,7,3,3,'#fff6cf');P(4,2,9,2,'#4b4552')});
const LAMPS=[[23.4,12.4],[27.8,18],[13.4,23.6],[24.6,31.5],[12.4,35.4],[24.2,36.8],[15.6,45.6],[25.4,23.6],[10.8,29.4],[42.6,28.5],[21.4,22.8]].map(p=>({x:p[0]*T,y:p[1]*T}));
LAMPS.forEach(l=>light(l.x,l.y-26,62,1));
const curtainSprite=()=>sprite('palco',336,104,P=>{P(0,0,8,102,'#5a3a22');P(328,0,8,102,'#5a3a22');P(0,0,3,102,'#85593a');P(328,0,3,102,'#85593a');P(0,2,336,9,'#6d4629');P(0,2,336,3,'#95673f');
 for(let x=8;x<328;x++){const u=(x-8)%16,k=u<3?-.32:u<6?-.1:u<10?.12:u<13?0:-.2;P(x,11,1,82+((x>>3)%2),shade('#b5303c',k))}for(let x=8;x<328;x+=16){P(x,11,16,9,'#8c2130');P(x+2,11,12,12,'#d2424c');P(x+5,20,6,5,'#d2424c');P(x+6,24,4,2,'#f2c14e')}
 for(let x=8;x<328;x++)P(x,90+((x>>3)%2),1,3,'#f2c14e');for(let i=0;i<8;i++){P(24+i*40,2,12,8,'#2d2834');P(26+i*40,8,8,4,'#ffe08a')}});
const gateSprite=()=>sprite('portal',160,84,P=>{[[2,'#6b4527'],[144,'#6b4527']].forEach(a=>{P(a[0],20,14,62,a[1]);P(a[0],20,4,62,'#93663d');P(a[0]+10,20,4,62,'#4b2e18');for(let i=0;i<5;i++)P(a[0],28+i*12,14,1,'#543318');P(a[0]-2,78,18,5,'#8c8792')});
 P(0,14,160,9,'#7d5230');P(0,14,160,3,'#aa7a4a');P(0,21,160,2,'#4b2e18');P(20,0,120,26,'#5a381d');P(22,2,116,22,'#a8733f');P(22,2,116,3,'#cf9a60');P(22,9,116,1,'#8d5c30');P(22,17,116,1,'#8d5c30');[[24,4],[134,4],[24,20],[134,20]].forEach(a=>P(a[0],a[1],2,2,'#f2c94c'))});
const goalSprite=()=>sprite('trave',14,56,P=>{P(1,0,3,54,'#fbf8ee');P(1,0,12,3,'#fbf8ee');P(10,3,2,50,'#cfcabd');for(let i=0;i<9;i++)P(3,6+i*5,8,1,'#dfdbd0');for(let i=0;i<2;i++)P(5+i*3,3,1,48,'#dfdbd0')});
const flagSprite=()=>sprite('mastro',10,100,P=>{P(4,4,3,94,'#cfcad4');P(6,4,1,94,'#8f8a98');P(3,0,5,5,'#f2c94c');P(1,94,9,5,'#8c8792')});
const tableSprite=()=>sprite('mesa',60,34,P=>{P(4,20,52,5,'#6b4527');P(8,24,4,9,'#4b2e18');P(48,24,4,9,'#4b2e18');P(2,8,56,12,'#a8733f');P(2,8,56,2,'#cf9a60');P(2,13,56,1,'#8d5c30');P(12,4,7,6,'#e5574c');P(13,5,2,2,'#ffb0a0');P(30,5,10,4,'#f6f1e4');P(33,3,4,3,'#f0a534')});
const DECO=[{s:curtainSprite,x:18*T,y:36.4*T,w:336,h:104},{s:gateSprite,x:25.5*T,y:7*T,w:160,h:84,t:'MACHANÉ'},{s:goalSprite,x:26.5*T,y:30.2*T,w:14,h:56},{s:goalSprite,x:41.5*T,y:30.2*T,w:14,h:56,f:1},{s:tableSprite,x:22.4*T,y:21.4*T,w:60,h:34},...LAMPS.map(l=>({s:lampSprite,x:l.x,y:l.y,w:16,h:60}))];
const FIRE={x:21.5*T,y:29.8*T};light(FIRE.x,FIRE.y-6,96,3);[-5,-2,2,5].forEach(i=>light((18+i)*T-8,38.5*T,52,0));
/* fogueira: base pintada no chão, chama animada */
(function(){const X=FIRE.x*2,Y=FIRE.y*2;g.fillStyle='rgba(40,25,20,.55)';g.beginPath();g.ellipse(X,Y-4,26,13,0,0,7);g.fill();for(let i=0;i<11;i++){const a=i/11*6.283,x=X+Math.cos(a)*22,y=Y-4+Math.sin(a)*11;q(x-4,y-3,8,7,'#6f6b78');q(x-4,y-3,8,2,'#a29eac');q(x-4,y+3,8,1,'#45414e')}})();
function drawFire(c,x,y,k,t){const L=(a,b,w,h,col)=>{c.fillStyle=col;c.fillRect(Math.round((x+a*k)/k)*k,Math.round((y+b*k)/k)*k,w*k,h*k)};L(-11,-7,22,4,'#5a381d');L(-9,-10,18,3,'#7d5230');L(-11,-7,3,4,'#d9a45c');
 for(let i=0;i<9;i++){const u=i-4,h=(1-Math.abs(u)/5.4)*(20+Math.sin(t*9+i*1.9)*5+Math.sin(t*15+i)*3);L(u*2-1,-9-h,2,h,'#e8542a');L(u*2-1,-9-h*.72,2,h*.72,'#f7902c');if(Math.abs(u)<4)L(u*2-1,-9-h*.44,2,h*.44,'#ffd35a');if(Math.abs(u)<2)L(u*2-1,-9-h*.2,2,h*.2,'#fff4c0')}
 for(let i=0;i<5;i++){const v=(t*.7+i*.21)%1;L(Math.sin(t*3+i*2)*7,-28-v*26,1,1,v<.6?'#ffd35a':'#e8542a')}}
/* varal de luzes na área do Peolá */
const STR=[[14.2,23.2],[23.6,23.2],[23.6,30.8],[14.2,30.8]].map(p=>[p[0]*T,p[1]*T]);
STR.forEach((p,i)=>{const n=STR[(i+1)%4];light((p[0]+n[0])/2,(p[1]+n[1])/2-16,58,1)});
/* mapa pequeno */
const miniMap=(()=>{const c=mkCv(W,H),m=c.getContext('2d'),C={0:'#4f8f43',2:'#d0a874',3:'#7d5236',4:'#3fa9d6',5:'#b98a4e',6:'#69b553',8:'#50515b',9:'#bd8655',10:'#c5c1b6'};for(let y=0;y<H;y++)for(let x=0;x<W;x++){m.fillStyle=C[map[y*W+x]];m.fillRect(x,y,1,1)}trees.forEach(t=>{m.fillStyle='#2f6b3a';m.fillRect(t.x,t.y,1,1)});bl.forEach(b=>{m.fillStyle=b.roof;m.fillRect(b.x,b.y,b.w,b.h)});m.fillStyle='#c8713f';m.fillRect(GZ.x,GZ.y,GZ.w,GZ.h);return c})();
function txt(c,s,x,y){pixText(c,s,x,y,7,'#fff')}
