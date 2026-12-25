MG.add({id:'cozinha',nome:'Cozinha Maluca',cat:'Competição em duplas',team:true,goal:'Sua dupla precisa entregar mais pratos.',
 rules:['Pegue o ingrediente na caixa.','Pique na tábua (3 toques).','Monte o prato conforme o pedido.','Leve o prato à janela de entrega.'],
 pc:'WASD/setas andam · Clique ou Espaço usa a estação.',touch:'Joystick anda · USAR na estação.',tune:'alegre',time:90,joy:true,buttons:[{k:'a',label:'USAR'}],
 REC:{Salada:['alface','tomate'],'Sanduíche':['pão','queijo'],Pizza:['pão','queijo','tomate']},
 ING:{alface:'#5ac44a',tomate:'#e23b30','pão':'#d9a45c',queijo:'#ffd34d'},
 st(t){const x=t?806:306,W=488;return[{k:'alface',x:x+10,y:110},{k:'tomate',x:x+130,y:110},{k:'pão',x:x+250,y:110},{k:'queijo',x:x+370,y:110},
  {k:'tabua',x:x+10,y:360},{k:'prato',x:x+W/2-52,y:370},{k:'lixo',x:x+W-110,y:360},{k:'entrega',x:x+W/2-80,y:610,w:160}].map(s=>({w:104,h:90,...s}))},
 init(m){const names=Object.keys(this.REC),orders=[];for(let i=0;i<30;i++){let o;do o=pick(names);while(o===orders[i-1]);orders.push(o)}
  m.d={orders,team:[0,1].map(t=>({n:0,plate:[],board:null,cut:0,st:this.st(t)}))};
  m.players.forEach(p=>{const i=m.players.filter(q=>q.team===p.team).indexOf(p);p.d={x:(p.team?806:306)+150+i*190,y:540,hold:null,walk:0,cool:0,made:0}})},
 role(){return'cozinheiro'},
 order(m,t){return this.REC[m.d.orders[m.d.team[t].n]]},
 ready(m,t){const need=this.order(m,t),pl=m.d.team[t].plate;return need.every(x=>pl.includes(x))},
 near(m,p){return m.d.team[p.team].st.find(s=>p.d.x>s.x-28&&p.d.x<s.x+s.w+28&&p.d.y>s.y-20&&p.d.y<s.y+s.h+48)},
 use(m,p,s){const e=p.d,T_=m.d.team[p.team],h=e.hold,need=this.order(m,p.team);
  if(this.ING[s.k]){if(!h){e.hold={i:s.k,cut:false};sfx('pass')}}
  else if(s.k==='tabua'){if(h&&!h.cut&&!h.plate&&!T_.board){T_.board=h;T_.cut=0;e.hold=null;sfx('pass')}else if(T_.board&&!h){T_.cut++;sfx('chop');fx(m,s.x+52,s.y+30,this.ING[T_.board.i],7,140,500);if(T_.cut>=3){e.hold={i:T_.board.i,cut:true};T_.board=null}}}
  else if(s.k==='prato'){if(h&&h.cut){if(need.includes(h.i)&&!T_.plate.includes(h.i)){T_.plate.push(h.i);e.hold=null;sfx('ok')}else{sfx('bad');popText(m,s.x+52,s.y-20,'Não está no pedido','#ff8a7a')}}else if(!h&&this.ready(m,p.team)){e.hold={plate:T_.plate};T_.plate=[];sfx('pass')}}
  else if(s.k==='lixo'){if(h){e.hold=null;sfx('crack')}}
  else if(s.k==='entrega'){if(h&&h.plate){const ok=need.length===h.plate.length&&need.every(x=>h.plate.includes(x));if(ok){T_.n++;e.made++;sfx('serve');popText(m,s.x+80,s.y-20,'+1 prato','#8fe37a');fx(m,s.x+80,s.y+20,'#ffd873',26,300)}else sfx('bad');e.hold=null}}},
 /* bot: decide a próxima estação olhando o pedido e o que o parceiro já faz */
 goal(m,p){const T_=m.d.team[p.team],h=p.d.hold,need=this.order(m,p.team),S=k=>T_.st.find(s=>s.k===k);
  const mate=m.players.find(q=>q!==p&&q.team===p.team);const busy=[mate.d.hold&&mate.d.hold.i,T_.board&&T_.board.i].filter(Boolean);
  if(h){if(h.plate)return S('entrega');if(!need.includes(h.i)||T_.plate.includes(h.i))return S('lixo');if(h.cut)return S('prato');return T_.board?null:S('tabua')}
  if(this.ready(m,p.team))return mate.d.hold&&mate.d.hold.plate?null:S('prato');
  if(T_.board)return S('tabua');const want=need.filter(i=>!T_.plate.includes(i)&&!busy.includes(i));return want.length?S(want[p.idx%want.length]):null},
 bot(m,p,dt){const b=p.bot,e=p.d;b.w=(b.w??rnd(.3,.9))-dt;const s=this.goal(m,p);if(!s)return;const x=s.x+s.w/2,y=s.y+s.h+(s.k==='entrega'?-30:14),dx=x-e.x,dy=y-e.y,l=Math.hypot(dx,dy);
  if(l>18){const sp=(.62+p.skill*.3)*(1-.18*p.dumb);p.ax=dx/l*sp;p.ay=dy/l*sp}else if(b.w<=0){press(p,'a');b.w=rnd(.3,.65)*(1.5-p.skill)*(1+.9*p.dumb)}},
 update(m,dt){m.players.forEach(p=>{const e=p.d;e.cool-=dt;const l=p.team?806:306,nx=clamp(e.x+p.ax*260*dt,l+24,l+464),ny=clamp(e.y+p.ay*260*dt,170,696);e.walk+=Math.hypot(nx-e.x,ny-e.y)/22;e.x=nx;e.y=ny;
   if((p.hit.a||p.hit.b)&&e.cool<=0){const s=this.near(m,p);if(s){e.cool=.15;this.use(m,p,s)}}})},
 teamScore(m,t){return m.d.team[t].n+m.d.team[t].plate.length*.1},
 hud(m,p){return m.d.team[p.team].n+' prato(s)'},result(m,p){return 'dupla: '+m.d.team[p.team].n+' prato(s)'},
 food(c,x,y,i,cut,r){const s=sprite('comida'+i+(cut?1:0),24,22,P=>{if(i==='tomate'){if(cut){[[2,4],[11,8]].forEach(a=>{P(a[0],a[1],10,9,'#c9281f');P(a[0]+1,a[1]+1,8,7,'#f0604c');P(a[0]+3,a[1]+2,1,2,'#ffe08a');P(a[0]+6,a[1]+4,1,2,'#ffe08a')})}else{P(4,6,16,12,'#d8342a');P(6,4,12,16,'#d8342a');P(6,6,5,4,'#ff8a74');P(16,8,3,9,'#a8221e');P(9,3,7,2,'#3f8a2f');P(11,1,2,4,'#5cb045')}}
   else if(i==='alface'){if(cut){[[2,5],[9,3],[13,10],[5,12]].forEach((a,k)=>{P(a[0],a[1],8,5,k%2?'#6cc24a':'#8fe06a');P(a[0]+1,a[1]+2,6,1,'#d4f5a8')})}else{P(3,7,18,11,'#4aa03c');P(5,4,14,15,'#5cb84a');P(7,6,10,10,'#86d864');P(11,6,2,12,'#d4f5a8');P(8,9,3,1,'#d4f5a8');P(13,11,3,1,'#d4f5a8');P(3,7,3,3,'#86d864');P(18,8,3,3,'#3a8a32')}}
   else if(i==='pão'){if(cut){[[1,6],[12,8]].forEach(a=>{P(a[0],a[1],10,10,'#b97430');P(a[0]+1,a[1]+1,8,8,'#f4dcae')})}else{P(2,7,20,11,'#c98238');P(4,5,16,3,'#e0a050');P(4,16,16,2,'#96591f');[7,12,17].forEach(x=>P(x,6,2,5,'#f4d090'))}}
   else if(cut){[[2,4],[11,9]].forEach(a=>{P(a[0],a[1],10,8,'#ffd34d');P(a[0],a[1]+6,10,2,'#d99a1a');P(a[0]+3,a[1]+2,2,2,'#e0a828')})}else{for(let k=0;k<18;k++)P(3+k,14-k*.5|0,1,4+k*.5|0,'#ffd34d');P(3,17,18,2,'#d99a1a');P(9,14,3,3,'#e0a828');P(16,10,3,3,'#e0a828');P(20,5,1,13,'#ffe99a')}});const k=r/11;c.drawImage(s,x-12*k,y-11*k,24*k,22*k)},
 draw(m,c){const t=m.age;mgBack(c,'cozinha',(g,P)=>{for(let y=0;y<305;y++)for(let x=0;x<500;x++){const u=x&31,v=y&31,q=((x>>5)+(y>>5))&1;P(x,y,1,1,(u===31||v===31)?'#b39c7c':shade(q?'#f0e3c8':'#dcc8a4',(nz(x*3,y*3)-.5)*.1+((u===0||v===0)?.25:0)))}[[0,'#4aa3ff'],[252,'#ff5d6c']].forEach(([x,k])=>{P(x,0,248,4,shade(k,-.2));P(x,4,248,1,shade(k,.4));P(x,302,248,3,shade(k,-.2))});P(246,0,8,305,INK);P(247,0,6,305,'#7d5230');P(247,0,2,305,'#cf9a60');for(let y=0;y<305;y+=26)P(247,y,6,1,'#4b2e18')});
  const names={alface:'Alface',tomate:'Tomate','pão':'Pão',queijo:'Queijo',tabua:'Tábua',prato:'Prato',lixo:'Lixo',entrega:'Entrega'};
  [0,1].forEach(q=>{const x0=q?806:306,T_=m.d.team[q];
   T_.st.forEach(s=>{const lx=s.k==='lixo',en=s.k==='entrega',b=sprite('balcao'+(en?'e'+q:lx?'l':'b')+s.w,s.w/2+2,s.h/2+10,P=>{const w=s.w/2,h=s.h/2+7,k=en?TEAMCOL[q]:lx?'#6d6878':'#b98350';P(1,1,w,h,shade(k,-.35));P(1,1,w,h-12,k);P(1,1,w,2,shade(k,.4));P(1,h-12,w,1,shade(k,-.55));if(!en&&!lx)for(let x=4;x<w-10;x+=16){P(x,h-9,13,7,shade(k,-.2));P(x+5,h-6,3,1,'#f2c94c')}if(en)for(let x=1;x<w;x+=10)P(x,1,5,5,'#fbf8ee')});c.fillStyle='rgba(30,14,20,.28)';c.fillRect(s.x+4,s.y+s.h+10,s.w,10);c.drawImage(b,s.x-2,s.y-2,b.width*2,b.height*2);
    if(this.ING[s.k]){c.fillStyle='#4b2e18';c.fillRect(s.x+20,s.y+8,64,46);c.fillStyle='#93622f';c.fillRect(s.x+24,s.y+12,56,38);this.food(c,s.x+42,s.y+26,s.k,false,14);this.food(c,s.x+62,s.y+26,s.k,false,14);this.food(c,s.x+52,s.y+38,s.k,false,15)}
    else if(s.k==='tabua'){c.fillStyle='#4b2e18';c.fillRect(s.x+12,s.y+8,80,50);c.fillStyle='#ecc88c';c.fillRect(s.x+15,s.y+11,74,44);c.fillStyle='#d3a865';for(let i=0;i<4;i++)c.fillRect(s.x+15,s.y+20+i*9,74,2);if(T_.board){this.food(c,s.x+48,s.y+34,T_.board.i,T_.cut>1,18);for(let k=0;k<3;k++){c.fillStyle=INK;c.fillRect(s.x+26+k*20,s.y-8,14,14);c.fillStyle=k<T_.cut?'#9be36a':'#fbf8ee';c.fillRect(s.x+29+k*20,s.y-5,8,8)}}else{c.fillStyle='#cfd6dc';c.fillRect(s.x+34,s.y+30,32,8);c.fillStyle='#4b2e18';c.fillRect(s.x+66,s.y+30,16,8)}}
    else if(s.k==='prato'){dot(c,s.x+52,s.y+34,33,'#8f8a9c');dot(c,s.x+52,s.y+31,32,'#fff');dot(c,s.x+52,s.y+31,23,'#dfe3ea');T_.plate.forEach((i,k)=>this.food(c,s.x+40+(k%2)*24,s.y+24+Math.floor(k/2)*16,i,true,13))}
    else if(lx){c.fillStyle=INK;c.fillRect(s.x+28,s.y+8,48,48);c.fillStyle='#454150';c.fillRect(s.x+32,s.y+18,40,34);c.fillStyle='#8f8a9c';c.fillRect(s.x+30,s.y+10,44,8)}
    tx(c,names[s.k],s.x+s.w/2,en?s.y+40:s.y+s.h-8,19)});
   const o=m.d.orders[T_.n];c.fillStyle='rgba(30,14,20,.28)';c.fillRect(x0+104,240,290,96);c.fillStyle=INK;c.fillRect(x0+98,226,294,104);c.fillStyle='#fffaf0';c.fillRect(x0+102,230,286,96);c.fillStyle='#d23f35';c.fillRect(x0+102,230,286,6);tx(c,'Pedido: '+o,x0+245,256,25,'#2a170b');this.REC[o].forEach((i,k)=>{const x=x0+245+(k-(this.REC[o].length-1)/2)*70;this.food(c,x,298,i,false,20);if(T_.plate.includes(i))tx(c,'✓',x+24,310,30,'#9be36a')});
   if(this.ready(m,q))tx(c,'Prato pronto!',x0+245,500,26,'#9be36a');tx(c,T_.n+' entregue'+(T_.n===1?'':'s'),x0+410,674,24,TEAMCOL[q])});
  m.players.slice().sort((a,b)=>a.d.y-b.d.y).forEach(p=>{const e=p.d;hero(c,e.x,e.y,p,3.1,{walk:e.walk,arms:!!e.hold});c.fillStyle=INK;c.fillRect(e.x-17,e.y-94,34,20);c.fillStyle='#fff';c.fillRect(e.x-15,e.y-92,30,12);c.fillRect(e.x-11,e.y-82,22,8);c.fillStyle='#d9d3e0';c.fillRect(e.x-11,e.y-78,22,4);const h=e.hold;if(h){const y=e.y-112;if(h.plate){dot(c,e.x,y,28,INK);dot(c,e.x,y,25,'#fff');h.plate.forEach((i,k)=>this.food(c,e.x-9+(k%2)*18,y-5+Math.floor(k/2)*13,i,true,10))}else this.food(c,e.x,y,h.i,h.cut,20)}tx(c,p.n,e.x,e.y+16,18,p.color)})}});
