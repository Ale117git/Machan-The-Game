const ROOMS={
meninas:{w:20,h:11,name:'Quarto das meninas',wall:'#9a6070',floor:['#c9a27a','#bf986f'],dorm:'f'},
meninos:{w:20,h:11,name:'Quarto dos meninos',wall:'#4f6f94',floor:['#c9a27a','#bf986f'],dorm:'m'},
madr:{w:14,h:9,name:'Quarto dos madrichim',wall:'#7a6a3a',floor:['#b9966a','#af8c60'],dorm:null},
refeit:{w:20,h:11,name:'Refeitório e banheiros',wall:'#8a5a3a',floor:['#d9c9a3','#cfbf99'],dorm:null}};
function roomOrigin(k){const r=ROOMS[k];return{ox:Math.round((VW-r.w*T)/2),oy:Math.round((VH-r.h*T)/2)+6}}
function roomSolids(k){const r=ROOMS[k],s=[];
if(r.dorm||k==='madr'){const n=k==='madr'?3:6;for(let i=0;i<n;i++)s.push({x:1+i*3,y:2,w:2,h:3});s.push({x:Math.floor(r.w/2)-1,y:k==='madr'?6:7,w:2,h:1})}
if(k==='refeit'){s.push({x:1,y:2,w:8,h:1},{x:2,y:5,w:4,h:1},{x:2,y:8,w:4,h:1},{x:7,y:5,w:2,h:1},{x:12,y:2,w:1,h:4},{x:12,y:8,w:1,h:2},{x:13,y:2,w:2,h:2},{x:15,y:2,w:2,h:2},{x:18,y:2,w:1,h:2})}
return s}
function bedList(k){const r=ROOMS[k];if(!r.dorm&&k!=='madr')return[];const n=k==='madr'?3:6,own=r.dorm?G.dorm[r.dorm]:[],a=[];for(let i=0;i<n;i++)a.push({x:1+i*3,y:2,owner:own[i]||null});return a}
function roomBounds(k){const r=ROOMS[k],o=roomOrigin(k);return{x0:o.ox+T+4,x1:o.ox+(r.w-1)*T-4,y0:o.oy+2*T+11,y1:o.oy+(r.h-1)*T-1}}
function roomBlocked(k,x,y){const o=roomOrigin(k);for(const s of roomSolids(k)){const l=o.ox+s.x*T,t=o.oy+s.y*T;if(x>l-3&&x<l+s.w*T+3&&y>t&&y<t+s.h*T+5)return true}return false}
function roomDoorX(k){const o=roomOrigin(k);return o.ox+ROOMS[k].w*T/2}
function roomDoorY(k){const o=roomOrigin(k);return o.oy+(ROOMS[k].h-1)*T}
function roomCanMove(k,x,y){const b=roomBounds(k);const dx=Math.abs(x-roomDoorX(k)),inDoor=dx<13&&y>=b.y1-1;if(inDoor)return y<=roomDoorY(k)+6;return x>=b.x0&&x<=b.x1&&y>=b.y0&&y<=b.y1&&!roomBlocked(k,x,y)}
function roomPOIs(k){const o=roomOrigin(k),L=[];
L.push({x:roomDoorX(k),y:roomDoorY(k)+2,r:22,label:'Sair',fn:()=>exitRoom()});
bedList(k).forEach(b=>{const cx=o.ox+b.x*T+T,cy=o.oy+(b.y+3)*T+6;
if(b.owner===G.name)L.push({x:cx,y:cy,r:26,label:G.sleeping?'Acordar':'Cama',fn:()=>toggleSleep(k,b)});
else if(b.owner)L.push({x:cx,y:cy,r:26,label:pasteWindow()&&G.lista&&G.lista.playerOn&&G.lista.names.includes(b.owner)?'Empastar '+b.owner:'Cama de '+b.owner,fn:()=>tryPaste(b.owner)})});
if(k==='madr')L.push({x:o.ox+10*T,y:o.oy+5*T,r:30,label:'Quadro do Peolá',fn:showPlan});
if(k==='refeit'){L.push({x:o.ox+4*T,y:o.oy+3*T+6,r:34,label:'Preparar lanche',fn:startActivityFood});L.push({x:o.ox+8*T,y:o.oy+3*T+6,r:20,label:'Beber água',fn:drinkWater});
if(G.lista)L.push({x:o.ox+10.9*T,y:o.oy+3*T,r:26,pr:10,label:G.lista.playerOn?'Ver a lista':'Assinar a lista',fn:openLista});
L.push({x:o.ox+17.5*T,y:o.oy+4*T+4,r:30,label:'Escovar os dentes',fn:()=>toast('Dentes escovados. Cuidado com a pasta na madrugada.')})}
(G.dirt&&G.dirt[k]||[]).forEach(sp=>L.push({x:sp.x,y:sp.y+4,r:16,pr:25,label:'Limpar',fn:()=>cleanSpot(k,sp)}));
return L}
