/* Som: tudo gerado na hora, sem arquivos. Saída -> compressor; música e efeitos com volumes separados. */
let AC=null,muted=false,OUT=null,SFXB=null,MUSB=null,REV=null,NOISE=null;
const VOL=(()=>{try{return Object.assign({mus:7,sfx:8,treme:!matchMedia('(prefers-reduced-motion:reduce)').matches},JSON.parse(localStorage.getItem('machane-som')||'{}'))}catch(e){return{mus:7,sfx:8,treme:true}}})();
function volSave(){try{localStorage.setItem('machane-som',JSON.stringify(VOL))}catch(e){}volApply()}
function volApply(){if(!AC)return;const t=AC.currentTime;OUT.gain.setTargetAtTime(muted?0:1,t,.02);SFXB.gain.setTargetAtTime((VOL.sfx/8)**1.6,t,.02);MUSB.gain.setTargetAtTime((VOL.mus/7)**1.6*.8,t,.05)}
function audioInit(){if(AC){if(AC.state==='suspended'&&!document.hidden)AC.resume();return}
 try{AC=new(window.AudioContext||window.webkitAudioContext)();const cp=AC.createDynamicsCompressor();cp.threshold.value=-16;cp.ratio.value=5;OUT=AC.createGain();SFXB=AC.createGain();MUSB=AC.createGain();SFXB.connect(OUT);MUSB.connect(OUT);OUT.connect(cp);cp.connect(AC.destination);
  const n=AC.sampleRate*1.6|0,im=AC.createBuffer(2,n,AC.sampleRate);for(let k=0;k<2;k++){const d=im.getChannelData(k);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,3.2)}REV=AC.createConvolver();REV.buffer=im;const rg=AC.createGain();rg.gain.value=.3;REV.connect(rg);rg.connect(MUSB);
  NOISE=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const d=NOISE.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;volApply()}catch(e){AC=null}}
document.addEventListener('visibilitychange',()=>{if(!AC)return;document.hidden?AC.suspend():AC.resume()});
function voice(at,f0,f1,dur,type,vol,filt,bus,att){const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f0,at);if(f1!==f0)o.frequency.linearRampToValueAtTime(f1,at+dur);let n=o;if(filt){const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=filt;o.connect(f);n=f}
 g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(vol,at+(att||.012));g.gain.exponentialRampToValueAtTime(.0001,at+dur);n.connect(g);g.connect(bus);o.start(at);o.stop(at+dur+.05);return g}
function tone(f0,f1,t0,dur,type,vol,filt){netEv('t',f0,f1,t0,dur,type,vol,filt);if(!AC||muted)return;voice(AC.currentTime+t0,f0,f1,dur,type||'square',vol||.1,filt,SFXB)}
function hiss(at,dur,vol,f0,f1,kind,bus){const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=NOISE;s.loop=true;f.type=kind||'bandpass';f.frequency.setValueAtTime(f0,at);f.frequency.exponentialRampToValueAtTime(f1||f0,at+dur);g.gain.setValueAtTime(vol,at);g.gain.exponentialRampToValueAtTime(.0001,at+dur);s.connect(f);f.connect(g);g.connect(bus||SFXB);s.start(at,Math.random()*.8);s.stop(at+dur+.02)}
function noise(t0,dur,vol,f0,f1,kind){if(!AC||muted)return;hiss(AC.currentTime+t0,dur,vol,f0,f1,kind)}
/* cada efeito: notas [f0,f1,início,duração,onda,volume,filtro] e ruídos [início,duração,volume,f0,f1,tipo] */
const SFX2={tap:[[[520,600,0,.05,'triangle',.09]]],ok:[[[523,523,0,.09,'triangle',.1],[784,784,.08,.16,'triangle',.1],[1568,1568,.08,.12,'sine',.03]]],bad:[[[220,130,0,.26,'sawtooth',.06,900]],[[0,.12,.05,400,200]]],
 door:[[[120,85,0,.18,'triangle',.14]],[[0,.07,.14,900,400],[.16,.09,.1,500,250]]],win:[[523,659,784,1047,1319].map((f,i)=>[f,f,i*.095,.24,'triangle',.1]).concat([[262,262,0,.5,'triangle',.07],[392,392,.28,.5,'triangle',.07]])],
 bell:[[[880,880,0,.7,'sine',.12],[1760,1760,0,.4,'sine',.04],[1320,1320,.16,.8,'sine',.1]]],alarm:[[0,1,2,3].map(i=>[420,720,i*.25,.22,'sawtooth',.06,1800])],
 count:[[[440,440,0,.16,'triangle',.13],[880,880,0,.08,'sine',.05]]],go:[[[880,880,0,.35,'triangle',.13],[1320,1320,0,.3,'sine',.06]],[[0,.18,.05,5000,8000,'highpass']]],lose:[[[392,370,0,.22,'triangle',.11],[330,311,.2,.24,'triangle',.11],[262,240,.42,.5,'triangle',.11]]],
 coin:[[[988,988,0,.07,'square',.045],[1319,1319,.07,.2,'square',.045]]],splash:[[[260,110,0,.09,'sine',.09]],[[0,.16,.11,1400,500]]],shot:[[[260,60,0,.14,'triangle',.18]],[[0,.13,.18,2600,300,'lowpass']]],bounce:[[[720,480,0,.06,'triangle',.08]]],
 boom:[[[130,34,0,.5,'sine',.32]],[[0,.5,.3,1800,90,'lowpass']]],jump:[[[260,600,0,.15,'triangle',.09]]],land:[[[130,75,0,.09,'sine',.16]],[[0,.06,.06,600,200]]],crack:[[[180,110,0,.06,'triangle',.07]],[[0,.09,.12,2200,700]]],fall:[[[640,110,0,.45,'triangle',.09]]],
 tick:[[[1200,1200,0,.025,'triangle',.07]]],pass:[[[400,760,0,.1,'triangle',.09]],[[0,.09,.04,2500,4500]]],chop:[[[190,120,0,.05,'triangle',.1]],[[0,.04,.14,3000,1500]]],serve:[[[784,784,0,.14,'sine',.12],[1175,1175,.1,.35,'sine',.12]]],tug:[[[105,150,0,.15,'sawtooth',.05,700]],[[0,.1,.04,700,300]]],
 perfect:[[[1047,1047,0,.1,'triangle',.09],[1568,1568,.03,.1,'sine',.05]]],good:[[[784,784,0,.08,'triangle',.08]]],miss:[[[170,140,0,.12,'sawtooth',.045,700]]],step:[[],[[0,.045,.035,900,380]]],raio:[[[392,392,0,.07,'square',.05],[523,523,.07,.07,'square',.05],[784,784,.14,.16,'square',.06]]],acerto:[[[784,784,0,.07,'square',.05],[1047,1047,.07,.07,'square',.05],[1568,1568,.14,.2,'triangle',.1]],[[0,.12,.06,3000,7000,'highpass']]],erro:[[[300,90,0,.35,'sawtooth',.09,1200],[150,45,0,.4,'sine',.25]],[[0,.22,.16,1500,150,'lowpass']]],sign:[[],[[0,.12,.1,2500,4200],[.14,.09,.09,4200,2200],[.26,.16,.1,2200,5000]]],swish:[[],[[0,.28,.09,500,3800]]]};
/* impacto: cada som do minigame também mexe a câmera [tremida, câmera lenta, zoom] */
const JUICE={boom:[20,.09,.05],shot:[5,0,0],land:[4,0,.008],fall:[9,.05,.02],coin:[3,.03,.02],bad:[6,0,0],crack:[1.5,0,0],chop:[3,0,.01],splash:[1,0,0],serve:[6,.05,.04],perfect:[3,0,.012],good:[1,0,.005],jump:[1.5,0,0],bounce:[1,0,0],erro:[18,.08,.02],acerto:[7,.05,.04],pass:[1,0,.006]};
function juice(n){const m=MG.match,j=JUICE[n];if(!j||!m||m.state!=='play'||!VOL.treme)return;m.shake=Math.max(m.shake,j[0]);if(j[1])m.slow=Math.max(m.slow||0,j[1]);m.zoom=Math.max(m.zoom||0,j[2])}
const sfxLast={};
function sfx(n){if(G.cast)castAll({k:'som',n});const t=performance.now();if(t-(sfxLast[n]||0)<45)return;sfxLast[n]=t;netEv('s',n);juice(n);if(n==='galo'){NET.mute=true;rooster();NET.mute=false;return}const l=SFX2[n];if(!l||!AC||muted)return;NET.mute=true;(l[0]||[]).forEach(a=>tone(...a));(l[1]||[]).forEach(a=>noise(...a));NET.mute=false}
function rooster(){[[540,620,0,.13],[560,650,.18,.13],[640,800,.36,.15],[760,1150,.56,.25],[1150,950,.8,.35],[950,520,1.12,.3]].forEach(a=>tone(a[0],a[1],a[2],a[3],'sawtooth',.08,2200))}

/* ---------- música: melodias originais. m = graus da escala por colcheia (. pausa, - segura), c = acorde por compasso ---------- */
const MAJ=[0,2,4,5,7,9,11],MIN=[0,2,3,5,7,8,10],FREY=[0,1,4,5,7,8,10];
const SONGS={
 menu:{b:92,r:57,s:MIN,d:1,m:'4---5-4-2---1-2-3---4-3-1-------2---3-2-0---1-2-1---0---0-------4---5-7-9---8-7-6---5-4-5-------4-3-2-1-2---0-1-0-------0-------',c:'0356035403560450'},
 dia:{b:104,r:60,s:MAJ,d:1,m:'2.4.5.4.2-..1.2.3.5.4.3.1-......2.4.7.6.5-..4.3.2.1.2.4.2-......5.5.7.5.4-..2.4.3.3.5.3.1-......0.2.4.5.7-..5.4.2.4.1.2.0-......',c:'0340035003400450'},
 noite:{b:72,r:55,s:MIN,d:0,m:'4-----3-2-------2-----1-0-------3-----2-4-------1-----0-1-------4-----5-7-------6-----5-4-------3-2-1-2-0-------1-----0-0-------',c:'0055336600553400'},
 ataque:{b:132,r:52,s:FREY,d:3,m:'0.0.1.0.4.3.1.0.0.0.1.4.5.4.3.1.7.7.8.7.5.4.3.1.0.1.4.3.1.1.0...0.0.1.0.4.3.1.0.4.4.5.7.8.7.5.4.3.4.5.4.3.1.0.1.0.0.1.1.0...0...',c:'0011003300110110'},
 show:{b:120,r:62,s:FREY,d:3,m:'0.1.4.4.5.4.1.0.3.3.5.4.3-..1...4.5.7.7.8.7.5.4.5.4.3.1.0-......7.7.8.7.5.4.5.7.5.5.4.3.4-..3.1.1.3.4.5.4.3.1.3.1.0.1.0-......',c:'0033001100330110'},
 alegre:{b:126,r:60,s:MAJ,d:2,m:'4.4.2.4.7.5.4.2.3.3.1.3.5-..4...4.4.2.4.7.8.9.7.6.5.4.6.7-......9.9.7.5.4.5.7.5.8.8.6.4.3-..4...5.7.5.4.2.4.2.1.0.2.1.6,0-......',c:'0340055004500450'},
 tensa:{b:138,r:50,s:MIN,d:3,m:'0...0.2.3...2...0...0.2.4...3...0...0.2.3.4.5.4.3...2...1...1...4...4.5.7...5...4...3.2.3...4...5.4.3.2.3.2.1.0.1...1.2.1...1...',c:'0055003300556644'},
 calma:{b:88,r:62,s:MAJ,d:1,m:'2---4---5---4---3---2---1-------2---4---7---5---4---3---2-------5---7---9---7---6---5---4-------3---4---3---1---0-------0-------',c:'0354035403450450'},
 corrida:{b:148,r:57,s:MIN,d:3,m:'0.2.4.4.5.4.2.4.3.3.2.1.2-..0...0.2.4.4.7.6.5.4.5.4.3.2.4-......7.7.6.5.4.5.6.4.5.5.4.3.2-..3...4.3.2.3.4.2.1.0.1.2.1.6,0-......',c:'0056003400560440'}};
Object.values(SONGS).forEach(s=>{const o=[];for(const ch of s.m){if(ch===',')o[o.length-1]-=7;else o.push(ch==='.'?null:ch==='-'?'-':+ch)}s.n=o});
const deg=(s,d)=>{const o=Math.floor(d/7),k=((d%7)+7)%7;return 440*Math.pow(2,(s.r+s.s[k]+12*o-69)/12)};
let tempo=1;function setTempo(k){if(k!==tempo)netEv('q',k);tempo=k}
let song=null,songName=null,stepAt=0,stepN=0,mgSong=null;
function setSong(n){if(n===songName)return;songName=n;song=SONGS[n]||null;stepN=0;stepAt=AC?AC.currentTime+.12:0}
function mgMusic(n){netEv('m',n||null);tempo=1;mgSong=n||null;setSong(mgSong)}
function playStep(s,i,t,e){const n=s.n.length,k=i%n,v=s.n[k],bar=(k/8)|0,q=k%8,ch=+s.c[bar%s.c.length],lp=(i/n|0)%2,M=MUSB;
 if(typeof v==='number'){let L=1;while(L<8&&s.n[(k+L)%n]==='-')L++;const f=deg(s,v+7),d=Math.max(.2,L*e*.95);voice(t,f,f,d,'triangle',.06,0,M).connect(REV);voice(t,f*1.004,f*1.004,d*.7,'square',.012,2400,M);if(lp&&s.d>1)voice(t,f/2,f/2,d*.6,'square',.01,1600,M)}
 if(q===0)[0,2,4].forEach(a=>{const f=deg(s,ch+a);const g=voice(t,f,f,e*8,'sawtooth',.011,760,M,.16);g.connect(REV)});
 if(s.d===0){if(q===0||q===4){const f=deg(s,ch-7);voice(t,f,f,e*3.6,'sine',.09,0,M)}if(q%2===0&&k%16>3){const f=deg(s,ch+[0,2,4,2][q/2]+7);voice(t,f,f,.7,'sine',.018,0,M).connect(REV)}return}
 const bs=s.d>=3?[1,0,1,0,1,0,1,1]:s.d===2?[1,0,0,1,1,0,1,0]:[1,0,0,0,1,0,0,1];if(bs[q]){const f=deg(s,ch-7+(q===3||q===7?4:0));voice(t,f,f,e*1.5,'triangle',.11,700,M)}
 if(q%2===1&&s.d<3)[0,2,4].forEach(a=>{const f=deg(s,ch+a+7);voice(t,f,f,.13,'triangle',.015,0,M)});
 if(s.d>=1&&(q===0||(s.d>1&&q===4)||(s.d>2&&q===3)))voice(t,140,42,.16,'sine',.17,0,M,.004);
 if(s.d>=2&&(q===2||q===6)){hiss(t,.12,.05,1800,1200,'bandpass',M);voice(t,210,150,.07,'triangle',.05,0,M,.003)}
 if(s.d>=1&&(s.d>1||q%2===0))hiss(t,q%2?.03:.05,q%2?.012:.02,8000,8000,'highpass',M)}
/* escolhe a trilha do mundo conforme a cena e a hora */
function worldSong(){if(G.mode==='menu')return'menu';if(G.scene==='show')return'show';if(G.scene==='board')return'alegre';if(G.attack&&G.attack.on)return'ataque';if(G.mode==='end')return'menu';const h=clockInfo().hour;return h>=6&&h<18.6?'dia':'noite'}
let ambT=0;
setInterval(()=>{if(!AC||AC.state!=='running')return;volApply();if(!MG.active)setSong(worldSong());
 if(song){const e=30/song.b/tempo;if(stepAt<AC.currentTime-.4)stepAt=AC.currentTime+.05;while(stepAt<AC.currentTime+.24){if(!muted&&VOL.mus>0)playStep(song,stepN,stepAt,e);stepN++;stepAt+=e}}
 /* passarinhos de dia, grilos de noite */
 if(!MG.active&&!muted&&performance.now()>ambT&&(G.scene==='out'||G.scene==='board')){const h=clockInfo().hour,nt=h>=18.8||h<5.4;if(nt){for(let i=0;i<4;i++)tone(4300,4250,i*.055,.035,'sine',.012);ambT=performance.now()+rnd(700,1900)}else{const f=rnd(2300,3400),n=1+(Math.random()*4|0);for(let i=0;i<n;i++)tone(f,f*rnd(.8,1.3),i*.12,.08,'sine',.014);ambT=performance.now()+rnd(1500,5200)}}},60);
