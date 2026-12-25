function clockInfo(){const D=G.dayLen,t=Math.max(0,G.t),h6=(t%D)/D*24,hour=(6+h6)%24,day=Math.min(5,Math.floor(t/D)+1);return{h6,hour,day}}
function hhmm(hour){const hh=Math.floor(hour),mm=Math.floor((hour-hh)*6)*10;return String(hh).padStart(2,'0')+':'+String(mm).padStart(2,'0')}
function phaseName(hour){return hour>=6&&hour<12?'Manhã':hour>=12&&hour<18?'Tarde':hour>=18?'Noite':'Madrugada'}
const LK=[[0,[58,66,128]],[4.6,[66,72,134]],[5.8,[214,164,168]],[7,[255,220,188]],[8.6,[255,255,255]],[16,[255,255,255]],[17.2,[255,224,186]],[18.3,[238,176,156]],[19.4,[146,120,176]],[20.6,[68,74,138]],[24,[58,66,128]]];
function lightColor(hour){for(let i=1;i<LK.length;i++){if(hour<=LK[i][0]){const a=LK[i-1],b=LK[i];return mixc(a[1],b[1],(hour-a[0])/(b[0]-a[0]))}}return LK[LK.length-1][1]}
function darkness(hour){const c=lightColor(hour);return 1-(c[0]+c[1]+c[2])/765}
function drawClockIcon(hour){const c=$('ico'),x=c.getContext('2d'),S=c.width;x.clearRect(0,0,S,S);x.imageSmoothingEnabled=false;const s=S/8;const night=hour>=19.5||hour<5.5,dusk=(hour>=5.5&&hour<7.5)||(hour>=17&&hour<19.5);
const px=(a,b,w=1,h=1)=>{x.fillRect(a*s,b*s,w*s,h*s)};
if(night){x.fillStyle='#cfd8f0';[[3,1],[4,1],[2,2],[2,3],[2,4],[3,5],[4,5],[3,2],[3,3],[3,4]].forEach(p=>px(p[0],p[1]));x.fillStyle='#fff';px(6,1);px(5,6)}
else{x.fillStyle=dusk?'#f08a4b':'#ffd34d';px(2,2,4,4);px(3,1,2,6);px(1,3,6,2);if(dusk){x.fillStyle='#8a3d2a';px(0,6,8,2)}}}
