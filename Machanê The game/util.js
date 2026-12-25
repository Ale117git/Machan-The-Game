const T=16,VW=384,VH=216;
const $=id=>document.getElementById(id);
function E(tag,props,...kids){const e=document.createElement(tag);if(props)for(const k in props){const v=props[k];if(k==='class')e.className=v;else if(k==='style')e.style.cssText=v;else if(k.startsWith('on'))e[k]=v;else e.setAttribute(k,v)}kids.flat().forEach(c=>{if(c==null||c===false)return;e.append(c.nodeType?c:document.createTextNode(String(c)))});return e}
function hs(x,y,s){let h=Math.imul(x+1,374761393)^Math.imul(y+1,668265263)^Math.imul(s+1,1274126177);h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296}
const rnd=(a,b)=>a+Math.random()*(b-a);
const pick=a=>a[(Math.random()*a.length)|0];
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=(Math.random()*(i+1))|0;[a[i],a[j]]=[a[j],a[i]]}return a}
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const lerp=(a,b,t)=>a+(b-a)*t;
const mixc=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];
const rgb=c=>'rgb('+(c[0]|0)+','+(c[1]|0)+','+(c[2]|0)+')';
/* estado da sala online (usado pelo som e pelos minigames; o resto está em net.js) */
const NET={role:null,code:'',peer:null,cs:[],conn:null,me:null,plays:true,last:0,sent:null,busy:false,list:[],seen:0};
function netEv(...a){if(MG.cap&&!NET.mute&&NET.q&&NET.q.length<120)NET.q.push(a)}
