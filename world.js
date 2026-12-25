const W=46,H=64;
const map=new Uint8Array(W*H),solid=new Uint8Array(W*H),res=new Uint8Array(W*H);
const R=(x,y,w,h,t)=>{for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)if(i>=0&&j>=0&&i<W&&j<H)map[j*W+i]=t};
const S=(x,y,w,h)=>{for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)if(i>=0&&j>=0&&i<W&&j<H)solid[j*W+i]=1};
const nb=(x,y)=>(x<0||y<0||x>=W||y>=H)?255:map[y*W+x];
R(0,0,W,4,8);R(4,11,34,12,9);R(3,22,36,16,9);R(10,37,16,10,9);R(9,47,14,10,9);
for(let y=0;y<H;y++)for(let x=0;x<W;x++){if(map[y*W+x]===9){const n=[[0,-1],[0,1],[-1,0],[1,0]].some(d=>nb(x+d[0],y+d[1])===0);if(n&&hs(x,y,77)<0.4)map[y*W+x]=0}}
R(24,4,3,7,2);R(14,23,10,8,2);R(12,33,3,2,3);R(24,36,3,2,3);R(20,12,3,2,3);R(33,14,3,2,3);R(8,40,3,2,3);R(30,20,2,2,3);
R(11,16,5,6,10);R(12,17,3,4,4);R(26,24,16,9,6);R(13,36,10,5,5);
S(0,0,W,4);S(12,17,3,4);
const bl=[
{x:4,y:19,w:7,h:9,wall:'#b98f7a',roof:'#8a3f2c',rr:.86,labels:[['Meninas',.25,.5],['Meninos',.75,.5]],div:.5,doors:[5,8]},
{x:5,y:30,w:5,h:4,wall:'#d8c38a',roof:'#8a4a38',rr:.62,labels:[['Madrichim',.5,.5]],doors:[7]},
{x:11,y:47,w:9,h:5,wall:'#caa27a',roof:'#8a4a38',rr:.6,labels:[['Galinheiro',.5,.5]],doors:[15]}];
const GZ={x:16,y:17,w:5,h:5};
function mark(x,y,w,h){for(let j=y-1;j<=y+h;j++)for(let i=x-1;i<=x+w;i++)if(i>=0&&j>=0&&i<W&&j<H)res[j*W+i]=1}
bl.forEach(b=>{S(b.x,b.y,b.w,b.h);mark(b.x,b.y,b.w,b.h)});
S(GZ.x,GZ.y,GZ.w,GZ.h);mark(GZ.x,GZ.y,GZ.w,GZ.h);S(23,5,1,2);S(27,5,1,2);mark(23,5,5,2);S(18,26,1,1);mark(18,26,1,1);
S(21,29,1,1); /* fogueira */
for(let y=0;y<H;y++)for(let x=0;x<W;x++){if(map[y*W+x]!==0)for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const a=x+i,b=y+j;if(a>=0&&b>=0&&a<W&&b<H)res[b*W+a]=1}}
const trees=[],rocks=[],flowers=[];
for(let y=0;y<H;y++)for(let x=0;x<W;x++){
if(map[y*W+x]!==0||res[y*W+x]||solid[y*W+x])continue;
const bd=x<3||x>=W-3||y>=H-4,south=y>=37&&x>=26,sw=y>=36&&x<=9,nw=y<=10&&x<=12;
const p=bd?0.6:south?0.5:sw?0.4:nw?0.12:0.03;
if(hs(x,y,7)<p){trees.push({x,y,v:hs(x,y,8)>0.5?1:0});S(x,y,1,1)}
else if(hs(x,y,9)>0.992){rocks.push({x,y});S(x,y,1,1)}
else if(hs(x,y,3)>0.93)flowers.push({x,y})}
function blocked(x,y){const tx=Math.floor(x/T),ty=Math.floor(y/T);if(tx<0||ty<0||tx>=W||ty>=H)return true;return solid[ty*W+tx]===1}
function canMove(x,y){return!(blocked(x-4,y)||blocked(x+4,y)||blocked(x-4,y-5)||blocked(x+4,y-5))}
