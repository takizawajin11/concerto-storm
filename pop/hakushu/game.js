"use strict";
/* 拍手10番勝負。ことばは text.js、譜面は scores.js（自動生成）、音と共有は ../snd.js */
const LANG=document.documentElement.lang,T=TEXT[LANG]||TEXT.ja;if(T.L)POP.L=T.L;
const $=s=>document.querySelector(s),KEY='popHakushu2',PUB='https://takizawajin11.github.io/concerto-storm/pop/hakushu/'+(LANG==='ja'?'':LANG+'/');
/* 「冗談」だけは楽譜から手で写した：[時刻, 長さ, 音の一覧, パート(0=第1Vn 1=第2Vn 2=Va 3=Vc), 強さ] */
function joke(){
  const ev=[],bars=[],E=.147,S=.36;let t=.25;
  const put=(t0,u,p,line,v)=>{let b=0;for(const [m,d] of line){if(m)ev.push([t0+b*u,d*u*(p===0?.9:.86),[].concat(m),p,v]);b+=d;}};
  const ph=(tb,a,v)=>a.forEach((l,p)=>put(tb,E,p,l,v));
  /* 4つの楽句。第1ヴァイオリンの弾き始め（弱起）は up */
  const U=[79,77,71,79];
  const P=[
   [[[79,2],[80,1],[77,1],[79,1],[80,1],[82,1],[79,1],[75,1],[75,1]],[[70,2],[0,1],[68,2],[0,1],[67,2]],[[67,2],[0,1],[65,2],[0,1],[63,2]],[[51,2],[0,1],[46,2],[0,1],[39,2]]],
   [[[77,2],[79,1],[75,1],[74,1],[72,1],[70,1],[69,1],[70,1],[70,1]],[[74,2],[0,1],[69,2],[0,1],[65,2]],[[70,2],[0,1],[65,2],[0,1],[62,2]],[]],
   [[[71,2],[72,1],[68,1],[67,1],[65,1],[70,1],[72,1],[74,1],[75,1]],[[63,3],[62,3],[63,2]],[[56,3],[58,3],[58,2]],[[56,6],[55,2]]],
   [[[79,2],[80,1],[77,1],[75,1],[74,1],[75,2]],[[72,3],[68,3],[67,2]],[[60,3],[62,1],[63,1],[65,1],[63,2]],[[44,3],[46,3],[51,2]]]];
  const up=(i,tb,v)=>ev.push([tb-E,E*.85,[U[i]],0,v]);
  t+=E;up(0,t,.8);
  /* 主題をひととおり（続けて） */
  for(let i=0;i<4;i++){bars.push(t,t+6*E);
    if(i<3){ph(t,P[i],.8);if(i<2)up(i+1,t+12*E,.8);else ev.push([t+10*E,E*.85,[77],0,.8],[t+11*E,E*.85,[79],0,.8]);}
    else{put(t,E,0,[[80,2],[0,1],[77,1],[75,1],[74,1],[75,2]],.85);put(t,E,1,[[72,2],[0,1],[68,1],[67,1],[65,1],[63,2]],.85);put(t,E,2,[[56,3],[58,3],[51,2]],.85);put(t,E,3,[[53,2],[0,1],[58,2],[0,1],[51,2]],.85);}
    t+=12*E;}
  /* アダージョ4小節（単位は16分音符） */
  t+=.3;const A=t;
  put(A,S,0,[[[62,72],1],[[62,72],4],[70,.5],[68,1],[0,.5],[67,.5],[65,1],[0,.5],[70,2],[0,5],[[56,68],1],[[56,68],4],[67,.5],[65,1],[0,.5],[63,.5],[62,1],[0,.5],[63,2]],1);
  put(A,S,1,[[[56,68],1],[[56,68],4],[65,2],[0,2],[63,2],[0,5],[60,1],[60,4],[56,2],[0,2],[55,2]],.9);
  put(A,S,2,[[53,1],[53,4],[62,2],[0,2],[58,2],[0,5],[60,1],[60,4],[62,2],[0,2],[63,2]],.9);
  put(A,S,3,[[46,1],[46,6],[0,2],[43,2],[0,5],[44,1],[44,4],[46,2],[0,2],[39,2]],1);
  for(let i=0;i<4;i++)bars.push(A+S*(1+8*i));
  t=A+S*25+S*2+S*5;/* 最後の和音のあと、フェルマータの休み */
  /* 主題がちぎれて戻ってくる。間の休みは楽譜どおり（2小節） */
  for(let i=0;i<4;i++){up(i,t,.72);bars.push(t,t+6*E,t+12*E,t+18*E);ph(t,P[i],.72);t+=24*E;}
  bars.push(t,t+6*E);t+=12*E;/* 4つめのあとだけ、さらに2小節の沈黙 */
  up(0,t,.42);bars.push(t,t+6*E);ph(t,P[0],.42);
  return{ev:ev.sort((a,b)=>a[0]-b[0]),bars};
}
/* 弦楽器・木管・金管・ティンパニ。弦は高さで持ちかえる */
const KIND=e=>e[3]===7?(e[2]<55?'cpz':'vpz'):e[3]===4?'timp':e[3]===3?'brass':e[3]===2?(e[2]>=60?'flute':'cello'):e[3]===1||e[2]<55?'cello':'violin';
const J=(()=>{let c;return()=>c||(c=(()=>{const s=joke();return{ev:s.ev.flatMap(e=>e[2].map(m=>[Math.round(e[0]*1000),Math.round(e[1]*1000),m,m<55&&e[3]>=2?1:0,e[4]*(e[3]===0?1:.62)])),bars:s.bars.map((t,i)=>[Math.round(t*1000),i+1]),cuts:[]};})());})();
/* who=舞台の人数（4＝四重奏）、crowd=終わってから客席が拍手するまでの秒、vol=全体の音量 */
const Q=(id,by,who,crowd,vol)=>({id,by,who,crowd,vol,get:()=>id==='joke'?J():SCORES[id]});
const PIECES=[Q('joke','haydn',4,3.4,1.24),Q('bra3','bach',12,2.6,.67),Q('ditt','ditt',4,2.6,.91),Q('b7s','bee',12,2.6,.62),Q('h765','haydn',4,2.6,1.49),Q('grieg','grieg',4,2.8,.67),Q('b4f','bee',12,2.6,.51),Q('k428','moz',4,2.6,1.68),Q('b5f','bee',12,2.6,.39),Q('b8f','bee',12,2.6,.53),
/* 第2夜 */
Q('deb','deb',4,2.6,.88),Q('b8a','bee',12,2.6,.47),Q('h205','haydn',4,2.6,1.13),Q('rav','rav',4,2.6,.88),Q('bor','bor',4,2.8,.73),Q('b6f','bee',12,2.6,.56),Q('b9s','bee',12,2.6,.69),Q('sme','sme',4,2.8,2.08),Q('men','men',4,2.8,.90),Q('b2f','bee',12,2.6,.55)];
const NIGHT=n=>PIECES.slice(n*10,n*10+10);
const MARK={win:'👏',early:'😳',mid:'😳',fly:'😳',late:'🪑'},s2=x=>Math.max(0,x).toFixed(2);
/* ---------- ホールの絵 ---------- */
let seed=4;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};
function hallArt(n){
  seed=11;let s='<rect width="540" height="960" fill="#1d0f12"/><rect width="540" height="372" fill="#5a1f22"/>';
  for(let i=0;i<14;i++)s+=`<rect x="${i*40}" width="19" height="352" fill="#6d282a"/>`;
  s+='<path d="M45 330H495L540 400H0Z" fill="#c98f4e"/><path d="M0 400H540V414H0Z" fill="#8a5a2a"/>';
  const pl=(x,y,k,c)=>`<g transform="translate(${x},${y}) scale(${k})"><circle cy="-62" r="17" fill="#efc9a4"/><path d="M-17-66a17 17 0 0 1 34 0z" fill="#33241a"/><path class="shut" d="M-9-58h6M3-58h6" stroke="#5b3f2b" stroke-width="2.2"/><g class="open"><circle cx="-6" cy="-58" r="2.7" fill="#1b1613"/><circle cx="6" cy="-58" r="2.7" fill="#1b1613"/><path d="M-4-50h8" stroke="#1b1613" stroke-width="2"/></g><path d="M-26 0c0-32 8-44 26-44s26 12 26 44z" fill="#17161a"/><path d="M-5-44h10l-5 16z" fill="#fff"/>${c?'<ellipse cx="2" cy="-10" rx="15" ry="20" fill="#8f4a22"/><rect x="0" y="-54" width="4" height="34" fill="#5a2f14"/><line class="bow" x1="-24" y1="-14" x2="32" y2="-20" stroke="#f3e6c8" stroke-width="3"/>':'<ellipse cx="17" cy="-36" rx="15" ry="8" fill="#a4552a" transform="rotate(-24 17 -36)"/><line class="bow" x1="-14" y1="-22" x2="36" y2="-52" stroke="#f3e6c8" stroke-width="3"/>'}</g>`;
  s+='<path class="spot" d="M270-20 150 800H390Z" fill="#fff3c0" fill-opacity=".25"/>';
  if(n===4)[[140,0],[225,0],[312,0],[400,1]].forEach(([x,c])=>s+=pl(x,384,.95,c));
  else{for(let i=0;i<7;i++)s+=pl(90+i*60,340,.52,0);for(const x of [70,130,190,350,410,470])s+=pl(x,384,.62,x>400);
    s+='<g transform="translate(270,392)"><g class="cond"><path d="M-15-3c0-26 4-37 15-37s15 11 15 37z" fill="#101014"/><circle cy="-49" r="10" fill="#33241a"/><g class="open"><circle cy="-48" r="10" fill="#efc9a4"/><path d="M-10.3-50a10.3 10.3 0 0 1 20.6 0q-10-5-20.6 0z" fill="#33241a"/><path d="M-6.5-50l4.5 1.6M6.5-50l-4.5 1.6" stroke="#1b1613" stroke-width="1.5"/><circle cx="-3.6" cy="-46.5" r="1.5" fill="#1b1613"/><circle cx="3.6" cy="-46.5" r="1.5" fill="#1b1613"/><path d="M-3-41.5h6" stroke="#1b1613" stroke-width="1.5"/></g><path d="M-12-33-33-56M12-33 35-59" stroke="#101014" stroke-width="6.5" stroke-linecap="round"/><line x1="35" y1="-59" x2="49" y2="-76" stroke="#fff" stroke-width="2"/></g></g>';}
  const H=['#2b1d15','#4a3222','#15110f','#7a7068','#5e3c22','#3a2a20'],C=['#2a3040','#3b2430','#26352e','#40352a'];
  for(const [y,k,dx] of [[478,.46,51],[545,.54,60],[625,.64,72],[718,.76,86]]){
    s+=`<rect y="${y+46*k}" width="540" height="${62*k}" fill="#8d2b30"/><g>`;const m=Math.ceil(290/dx);
    for(let i=-m;i<=m;i++){const x=270+i*dx;if(!i&&y>540)continue;const c=H[Math.floor(rnd()*6)],near=Math.abs(i)<=3,e=(i<0?1:i>0?-1:0)*7;
      s+=`<g transform="translate(${x},${y}) scale(${k})"><g class="aud"><path d="M-52 92c0-52 14-66 52-66s52 14 52 66z" fill="${C[Math.floor(rnd()*4)]}"/><circle class="back${near?' t':''}" r="33" fill="${c}"/>${near?`<g class="face"><circle r="33" fill="#efc9a4"/><path d="M-34-3a34 34 0 0 1 68 0q-34-22-68 0z" fill="${c}"/><circle cx="${e-9}" cy="4" r="4" fill="#1b1613"/><circle cx="${e+11}" cy="4" r="4" fill="#1b1613"/><path d="M${e-6} 18h13" stroke="#1b1613" stroke-width="3.5"/></g>`:''}</g></g>`;}
    s+='</g>';}
  s+='<g class="sit" transform="translate(270,716) scale(.9)"><path d="M-58 330c0-274 16-298 58-298s58 24 58 298z" fill="#f2b632"/><circle r="38" fill="#2b1d15"/></g>';
  s+='<g class="stand" transform="translate(270,650) scale(.95)"><g class="sink"><path d="M-62 420C-62 60-44 18 0 18s62 42 62 402z" fill="#f2b632"/><g class="arm"><path d="M-48 58C-92 20-86-52-34-86M48 58C92 20 86-52 34-86" fill="none" stroke="#f2b632" stroke-width="25" stroke-linecap="round"/><ellipse cx="-17" cy="-99" rx="16" ry="21" fill="#efc9a4" transform="rotate(18 -17 -99)"/><ellipse cx="17" cy="-99" rx="16" ry="21" fill="#efc9a4" transform="rotate(-18 17 -99)"/></g><circle cy="-22" r="40" fill="#2b1d15"/></g></g>';
  s+='<g class="petal">';for(let i=0;i<34;i++)s+=`<g transform="translate(${Math.round(70+rnd()*400)},0)"><path d="M-11 0q11-13 22 0q-11 13-22 0z" fill="${['#ffd970','#f7a8a0','#fff','#8fd672'][i%4]}" style="--x:${Math.round(rnd()*80-40)}px;animation-delay:${(rnd()*.9).toFixed(2)}s;animation-duration:${(2+rnd()*1.6).toFixed(2)}s"/></g>`;s+='</g>';
  return s;
}
function draw(n){$('#hall').innerHTML=hallArt(n);}
/* ---------- 記録と、友だちからの挑戦（?q=問&r=結果） ---------- */
function store(){const o=POP.load(KEY);o.f=o.f||{};o.b=o.b||{};o.n=o.n||{};o.sv=o.sv||0;return o;}
const DARE=(()=>{const u=new URLSearchParams(location.search),q=+u.get('q');if(!(q>=1&&q<=PIECES.length))return null;const m=/^([wefl])(\d{0,4})$/.exec(u.get('r')||'');return{i:q-1,k:m?m[1]:'',v:m&&m[2]?+m[2]:0};})();
/* 第2夜は、第1夜の10問を聴くと開く */
const done=(o,n)=>NIGHT(n).every(p=>o.f[p.id]),nextQ=(o,n)=>{const k=NIGHT(n).findIndex(p=>!o.f[p.id]);return k<0?-1:n*10+k;};
const grid=(o,n)=>NIGHT(n).map(p=>o.f[p.id]?MARK[o.f[p.id].k]:'▫️');
function rankOf(o,n){const a=NIGHT(n).map(p=>o.f[p.id]).filter(Boolean),w=a.filter(x=>x.k==='win'),e=a.filter(x=>x.k!=='win'&&x.k!=='late').length,l=a.length-w.length-e;
  return{w:w.length,t:w.length?s2(w.reduce((s,x)=>s+x.v,0)/w.length):0,r:T.rank[w.length>=10?'god':w.length>=7?'pro':w.length>=5?'mid':e>=l?'solo':'late']};}
/* ---------- 画面 ---------- */
let G=null;
const app=$('#app'),setC=(...c)=>{app.className=c.join(' ');};
function pan(h,low){const p=$('#pan');p.className='pan'+(low?' low':'');p.innerHTML=h;p.scrollTop=0;}
const on=(q,f)=>{const e=$(q);if(e)e.onclick=f;};
function idle(){stop();$('#duo').classList.add('hide');draw(4);setC();$('#clap').classList.add('hide');$('#cut').classList.add('hide');$('.top').classList.add('hide');}
let N=0;/* いま見ている夜 */
function home(){
  idle();const o=store(),two=done(o,0),d=DARE&&!o.n[PIECES[DARE.i].id+'_d']?DARE:null;if(d)N=d.i<10?0:1;else if(!two)N=0;
  const nx=nextQ(o,N),i=d?d.i:nx,any=Object.keys(o.f).length,dt=d&&d.k?T.dare[d.k](d.k==='w'?s2(d.v/100):d.v):'';
  pan(`<h1>${T.h1}</h1><p>${T.lead}</p>${dt?`<p class="note">${dt}</p>`:''}
   ${nx<0&&!d?`<button class="b y" id="sm">${T.sum}</button>`:`<button class="b y" id="go">${T.go(i+1)}</button>`}
   ${two?`<div class="nt">${T.nt.map((t,k)=>`<button data-n="${k}"${k===N?' class="on"':''}>${t}</button>`).join('')}</div>`:''}
   ${any||d?`<div class="qs">${NIGHT(N).map((p,j)=>{const k=N*10+j,f=o.f[p.id];return`<button class="q${f?' d':k===i?' nx':''}" data-k="${k}" aria-label="${T.q(k+1)}"${f||k===nx||k===i?'':' disabled'}>${f?MARK[f.k]:k+1}</button>`;}).join('')}</div>`:''}
   <div class="row"><button class="b g" id="du">${T.du}</button>${two?`<button class="b g" id="sv">${T.sv}${o.sv?'<br>'+T.svBest(o.sv):''}</button>`:''}</div>
   ${any&&!two?`<p class="sm">${T.nt[1]}${T.sep}${T.ntL}<br>${T.sv}${T.sep}${T.svL}</p>`:''}
   <p class="sm">${T.snd}</p><div class="lg">${[['ja','日本語',''],['en','English','en/'],['fr','Français','fr/']].filter(x=>x[0]!==LANG).map(x=>`<a href="${POP.base}hakushu/${x[2]}${d?location.search:''}" lang="${x[0]}">${x[1]}</a>`).join('')}</div>${T.other?`<div class="lg"><a href="${POP.base}saisoku/${LANG==='ja'?'':'en/'}">${T.other}</a></div>`:''}`);
  on('#go',()=>play(i,d));on('#sm',()=>summary(N));on('#sv',ambush);on('#du',duo);document.querySelectorAll('.q').forEach(b=>b.onclick=()=>play(+b.dataset.k));document.querySelectorAll('.nt button').forEach(b=>b.onclick=()=>{N=+b.dataset.n;home();});
}
function stop(){if(!G)return;G.over=true;cancelAnimationFrame(G.raf);(G.tm||[]).forEach(clearTimeout);if(G.roll)G.roll();if(G.bus)POP.fade(G.bus);if(G.cb)POP.fade(G.cb,.4);G=null;}
/* 抜き打ち用：途中から、速さを変えて */
function slice(sc,from,sp){
  const t0=sc.bars[from][0],f=x=>(x-t0)*sp+(from?250:0);
  return{ev:sc.ev.filter(e=>e[0]>=t0-5).map(e=>[f(e[0]),e[1]*sp,e[2],e[3],e[4]]),bars:sc.bars.slice(from).map(b=>[f(b[0]),b[1]]),cuts:sc.cuts.filter(c=>c[0]>t0).map(c=>c.map(f))};
}
async function play(i,dare,sv,du){
  stop();const p=PIECES[i];draw(p.who);setC();$('.top').classList.remove('hide');$('#cut').classList.add('hide');$('#tL').textContent=sv?T.svN(sv.n):T.q(i+1);$('#tR').textContent=p.who===4?T.quartet:T.orch;
  pan(du?'':`<p class="big">${T.tune}</p>`);const g=G={i,p,dare,sv,du,tm:[],done:false};if(du){$('.top').classList.add('hide');duMsg(T.tune,T.tune);$('#pan').className='hide';}
  await POP.start(['violin','cello','flute']);if(G!==g)return;
  if(!POP.ac){pan(`<p>${T.noaudio}</p>`);return;}
  if(POP.ac.state!=='running'){await Promise.race([POP.ac.resume().catch(()=>{}),new Promise(r=>setTimeout(r,1500))]);if(G!==g)return;if(POP.ac.state!=='running'){if(du)$('#duo').classList.add('hide');pan(`<p>${T.tapOn}</p><button class="b y" id="go">${T.svGo}</button>`);on('#go',()=>{if(du)$('#duo').classList.remove('hide');play(i,dare,sv,du);});return;}}
  let sc=p.get();const cut=sv||du;if(cut)sc=slice(sc,cut.from,cut.sp);
  g.ev=sc.ev.map(e=>[e[0]/1000,(e[0]+e[1])/1000]);g.bars=sc.bars;g.cuts=sc.cuts;g.end=Math.max(...g.ev.map(e=>e[1]));g.lastOn=Math.max(...g.ev.map(e=>e[0]));
  g.bus=POP.bus();g.cb=POP.bus();g.t0=POP.ac.currentTime+1.1;g.roll=POP.roll(g.bus,g.t0,sc.ev,KIND,p.vol);
  $('#pan').className='hide';if(du)duMsg('','');else $('#clap').classList.remove('hide');g.raf=requestAnimationFrame(loop);
}
const now=()=>POP.ac.currentTime-G.t0-Math.min(.25,POP.ac.outputLatency||0);
const inCut=t=>G.cuts.some(c=>t>=c[0]/1000-.05&&t<c[1]/1000);
const leftAt=t=>{const b=G.bars;let c=b[0][1];for(const x of b)if(x[0]/1000<=t+.02)c=x[1];return b[b.length-1][1]-c;};
function loop(){
  const g=G;if(!g||g.over)return;const t=now();
  if(!g.all)app.classList.toggle('play',g.ev.some(e=>t>=e[0]-.03&&t<e[1]+.06));
  $('#cut').classList.toggle('hide',g.done||!inCut(t));
  if(!g.done&&t>g.end+g.p.crowd){g.done=true;g.all=true;crowd();if(g.du)duEnd(-1,'late',0,0);else finish('late',t-g.end,0);}
  g.raf=requestAnimationFrame(loop);
}
function crowd(){const g=G;app.classList.add('all');POP.crowd(g.cb,POP.ac.currentTime+.02,6,.22);}
function solo(n){const g=G,t=POP.ac.currentTime;for(let k=0;k<n;k++)POP.clap(g.cb,t+k*.21,.95,1150);}
function tap(){
  const g=G;if(!g||g.done||!g.ev||g.du)return;const t=now();if(t<0||inCut(t))return;g.done=true;$('#clap').classList.add('hide');
  const last=t>=g.lastOn;/* もう次の音はない */
  if(t<g.end-.12){
    const mid=g.ev.some(e=>t>=e[0]&&t<e[1]),nx=g.ev.find(e=>e[0]>t+.05),left=leftAt(t),k=last?'fly':mid?'mid':'early';
    solo(last?5:8);setC('caught');if(navigator.vibrate)navigator.vibrate(last?40:[50,60,50]);g.tm.push(setTimeout(()=>app.classList.add('quiet'),last?1100:1750));
    $('#tR').textContent=T.hush;const w=nx?Math.max(0,nx[0]-t):0;if(!last)g.tm.push(setTimeout(()=>{$('#tR').textContent=T.play;},w*1000));
    g.tm.push(setTimeout(()=>finish(k,t,left),last?Math.max(1800,(g.end-t+.5)*1000):Math.max(2600,(w+2.1)*1000)));
  }else{const d=Math.max(0,t-g.end);solo(6);setC('bravo');g.tm.push(setTimeout(()=>{g.all=true;crowd();},550));g.tm.push(setTimeout(()=>finish('win',d,0),1500));}
}
/* 友だちとの勝ち負け。早すぎは負け、合流はそれより上 */
function versus(k,v){
  const d=G.dare;if(!d||!d.k)return'';const sc={w:3,l:2,f:1,e:0},me=k==='win'?3:k==='late'?2:k==='fly'?1:0,fr=sc[d.k];
  if(me===3&&fr===3){const x=d.v/100-v;return x>=0?T.vs.up(s2(x)):T.vs.dn(s2(-x));}
  return me===fr?(me===2?'':T.vs.both):me>fr?T.vs.win:T.vs.lose;
}
function finish(k,v,left){
  const g=G;if(!g)return;$('#clap').classList.add('hide');if(g.sv)return svEnd(k,v,left);
  const p=g.p,o=store(),id=p.id;o.n[id]=(o.n[id]||0)+1;if(g.dare)o.n[id+'_d']=1;const first=!o.f[id];if(first)o.f[id]={k,v:+(+v).toFixed(3)};
  if(k==='win'&&(o.b[id]==null||v<o.b[id]))o.b[id]=v;POP.save(KEY,o);
  const lose=k==='early'||k==='mid';$('#tR').textContent=lose?(left>0?T.left(left):T.play):T.end;
  const head=k==='early'?T.alone[(g.i*3+o.n[id]-1)%T.alone.length]:T.head[k],sub=k==='early'||k==='mid'?T.sub[k](left):k==='win'?T.sub.win(s2(v),first):T.sub[k],vs=versus(k,v);
  const know=!lose||o.n[id]>1,tt=T.t[id],info=`<p class="sm"><b>${T.by[p.by]}${T.sep}${tt[0]}</b><br>${tt[1]}</p>`,n1=g.i<10?0:1,nx=nextQ(o,n1),all=nx<0;
  const code=k==='win'?'w'+Math.round(v*100):k==='late'?'l':k==='fly'?'f':'e'+left,txt=(lose?T.share.early(left):k==='win'?T.share.win(s2(v)):T.share[k]())+' '+PUB+`?q=${g.i+1}&r=${code}`;
  const more=all?`<button class="b ${lose?'':'y'}" id="sm">${T.sum}</button>`:`<button class="b ${lose?'':'y'}" id="nx">${T.next(nx+1)}</button>`;
  pan(`<h2>${head}</h2><p class="big">${sub}</p>${vs?`<p class="note">${vs}</p>`:''}<div id="inf">${know?info:''}</div>
   ${lose?`<button class="b y" id="ag">${T.again}</button>${know?more:''}`:more}
   <button class="b" id="sh">${T.send}</button>
   <div class="row">${know?(lose?'':`<button class="b g" id="ag">${T.again2}</button>`):`<button class="b g" id="ct">${T.quiet}</button>`}<button class="b g" id="hm">${T.home}</button></div>
   <p class="sm">${T.tried(o.n[id],o.b[id]!=null?s2(o.b[id]):null)}</p>`,true);
  let card=null;sceneCard(p.who,lose||k==='fly'?'caught quiet':k==='win'?'bravo':'',T.card[k==='mid'?'early':k]instanceof Function?T.card[k==='mid'?'early':k](k==='win'?s2(v):left):T.card[k],head,T.q(g.i+1)).then(b=>{card=b;});
  const i=g.i;on('#ag',()=>play(i,g.dare));on('#nx',()=>play(nx));on('#sm',()=>summary(n1));on('#hm',()=>{N=n1;home();});on('#sh',e=>POP.share(txt,e.currentTarget,card,'applause'));
  on('#ct',e=>{$('#inf').innerHTML=info;const b=document.createElement('div');b.innerHTML=more;e.currentTarget.replaceWith(b.firstChild);on('#nx',()=>play(nx));on('#sm',()=>summary(n1));});
}
function summary(n){
  idle();N=n;const o=store(),r=rankOf(o,n),g=grid(o,n),gs=g.slice(0,5).join('')+'\n'+g.slice(5).join('');
  pan(`<p class="sm">${T.rt}・${T.nt[n]}</p><h2>${r.r[0]}</h2><p>${r.r[1]}</p><p class="grid">${g.slice(0,5).join(' ')}<br>${g.slice(5).join(' ')}</p><p class="big">${T.rs(r.w,r.t)}</p>
   <button class="b y" id="sh">${T.sendR}</button>${n===0&&!done(o,1)?`<button class="b" id="n2">${T.ntN}</button>`:''}<div class="row"><button class="b g" id="sv">${T.sv}</button><button class="b g" id="du">${T.du}</button></div><div class="row"><button class="b g" id="hm">${T.home}</button><button class="b g" id="rd">${T.redo}</button></div><p class="sm">${T.rn}</p>`);
  let card=null;gridCard(r,g,T.nt[n]).then(b=>{card=b;});
  on('#sh',e=>POP.share(T.shareR(gs,r.w,r.r[0])+' '+PUB,e.currentTarget,card,'applause-10'));on('#hm',home);on('#sv',ambush);on('#du',duo);on('#n2',()=>play(nextQ(store(),1)));
  on('#rd',e=>{const b=e.currentTarget;if(b.dataset.ok){const x=store();NIGHT(n).forEach(p=>delete x.f[p.id]);if(n===0)N=0;POP.save(KEY,x);home();}else{b.dataset.ok=1;b.textContent=T.redoQ;}});
}
/* ---------- 抜き打ち：曲も、始まる場所も、速さもばらばら ---------- */
function ambush(){
  idle();const o=store();pan(`<h2>${T.sv}</h2><p>${T.svD}</p>${o.sv?`<p class="big">${T.svBest(o.sv)}</p>`:''}<button class="b y" id="go">${T.svGo}</button><button class="b g" id="hm">${T.home}</button>`);
  on('#go',()=>svPlay(0,-1));on('#hm',home);
}
/* いちど聴いた曲から選ぶ（2人で勝負は全部から） */
function pick(prev,any){const o=store(),a=PIECES.map((p,i)=>i).filter(i=>i!==prev&&(any||o.f[PIECES[i].id]||i<10)),i=a[Math.floor(Math.random()*a.length)],b=PIECES[i].get().bars,end=b[b.length-1][0],c=b.map((x,k)=>k).filter(k=>end-b[k][0]>=6500&&end-b[k][0]<=23000);
  return{i,from:c.length?c[Math.floor(Math.random()*c.length)]:0,sp:.88+Math.random()*.27};}
function svPlay(n,prev){const k=pick(prev);play(k.i,null,{n,from:k.from,sp:k.sp});}
/* ---------- 2人で勝負：画面の上と下（上は逆さ）。先に拍手したほうが1点、早すぎたら相手に1点 ---------- */
function duo(){
  idle();pan(`<h2>${T.du}</h2><p class="big">${T.duH}</p><p>${T.duD}</p><button class="b y" id="go">${T.svGo}</button><button class="b g" id="hm">${T.home}</button><p class="sm">${T.duK}</p>`);
  on('#go',()=>duPlay([0,0],-1));on('#hm',home);
}
function duMsg(a,b,ca,cb){[[0,a,ca],[1,b,cb]].forEach(([k,m,c])=>{const e=$('#d'+k);e.className='half'+(c?' '+c:'');e.querySelector('i').innerHTML=m;});}
function duPlay(sc,prev){
  const k=pick(prev,true);$('#duo').classList.remove('hide');$('#dmid').innerHTML='';[0,1].forEach(i=>{$('#d'+i+' em').textContent=sc[i];$('#d'+i+' b').textContent=T.duC;});play(k.i,null,null,{sc,from:k.from,sp:k.sp});
}
function duTap(w){
  const g=G;if(!g||!g.du||g.done||!g.ev)return;const t=now();if(t<0||inCut(t))return;g.done=true;
  if(t<g.end-.12){const last=t>=g.lastOn;solo(4);duEnd(w,last?'fly':'early',0,last?0:leftAt(t));}
  else{solo(6);g.tm.push(setTimeout(()=>{g.all=true;crowd();},450));duEnd(w,'win',Math.max(0,t-g.end),0);}
}
function duEnd(w,k,v,left){
  const g=G,sc=g.du.sc,pt=k==='late'?-1:k==='win'?w:1-w;if(pt>=0)sc[pt]++;[0,1].forEach(i=>{$('#d'+i+' em').textContent=sc[i];});
  const say=i=>k==='late'?T.duL:k==='win'?(i===w?T.duW(s2(v)):T.duS):i===w?(k==='fly'?T.duF:T.duE(left)):T.duO,cl=i=>k==='late'?'':i===pt?'up':'dn';duMsg(say(0),say(1),cl(0),cl(1));
  const p=g.p,over=sc.find(x=>x>=3),tt=T.t[p.id];
  g.tm.push(setTimeout(()=>{
    if(over!=null)[0,1].forEach(i=>{const h=$('#d'+i);h.className='half '+(sc[i]>=3?'up':'dn');h.querySelector('b').textContent=sc[i]>=3?T.duV:T.duZ;});
    $('#dmid').innerHTML=`<span>${T.by[p.by]}${T.sep}${tt[0]}</span><div><button class="b y" id="dn">${over!=null?T.duR:T.duN}</button>${over!=null?`<button class="b" id="ds">${T.send}</button>`:''}<button class="b g" id="dh">${T.home}</button></div>`;
    on('#dn',()=>duPlay(over!=null?[0,0]:sc,g.i));on('#dh',home);on('#ds',e=>POP.share(T.duT(Math.max(...sc),Math.min(...sc))+' '+PUB,e.currentTarget));
  },k==='early'?1500:1900));
}
function svEnd(k,v,left){
  const g=G,n=g.sv.n+(k==='win'?1:0),p=g.p,tt=T.t[p.id],o=store();if(n>o.sv){o.sv=n;POP.save(KEY,o);}$('#tL').textContent=T.svN(n);
  const info=`<p class="sm"><b>${T.by[p.by]}${T.sep}${tt[0]}</b></p>`;
  if(k==='win'){pan(`<h2>${T.head.win}</h2><p class="big">${T.sub.win(s2(v),false)}</p>${info}<button class="b y" id="nx">${T.svNx}</button>`,true);on('#nx',()=>svPlay(n,g.i));return;}
  const lose=k!=='late',sub=k==='early'||k==='mid'?T.sub[k](left):T.sub[k];
  pan(`<h2>${T.svOut(n)}</h2><p class="big">${sub}</p>${info}<p class="sm">${T.svBest(o.sv)}</p><button class="b y" id="ag">${T.svRe}</button><button class="b" id="sh">${T.send}</button><button class="b g" id="hm">${T.home}</button>`,true);
  let card=null;sceneCard(p.who,lose?'caught quiet':'',T.svOut(n).replace(/<[^>]+>/g,''),T.sv,T.sv).then(b=>{card=b;});
  on('#ag',()=>svPlay(0,g.i));on('#hm',home);on('#sh',e=>POP.share(T.svShare(n)+' '+PUB,e.currentTarget,card,'applause-ambush'));
}
/* ---------- 見せる画像 ---------- */
const FONT='"Hiragino Sans","Noto Sans JP","Noto Sans CJK JP","Helvetica Neue",Arial,sans-serif';
async function sceneCard(who,cls,line,head,tag){
  const c=POP.canvas(),x=c.getContext('2d'),W=600;x.fillStyle='#1d0f12';x.fillRect(0,0,1200,630);
  const css='.petal,.open{display:none}.caught .open{display:inline}.caught .shut{display:none}.face,.stand,.spot{opacity:0}.caught .face,.caught .stand,.caught .spot,.bravo .stand{opacity:1}.caught .back.t,.caught .sit,.bravo .sit{opacity:0}';
  const im=await POP.svgImg(`<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1134" viewBox="0 330 540 567"><style>${css}</style><g class="${cls}">${hallArt(who)}</g></svg>`);if(im)x.drawImage(im,0,0,W,630);
  const g=x.createLinearGradient(W-90,0,W,0);g.addColorStop(0,'rgba(29,15,18,0)');g.addColorStop(1,'#1d0f12');x.fillStyle=g;x.fillRect(W-90,0,92,630);
  x.fillStyle='#ffd970';x.font='800 27px '+FONT;x.fillText(T.card.ttl+'　'+tag,636,88,530);
  x.fillStyle='#fff';x.font='900 52px '+FONT;const n=POP.wrap(x,head,636,182,525,68,3);
  x.fillStyle='#ffd970';x.font='800 34px '+FONT;POP.wrap(x,line,636,182+n*68+18,525,46,2);
  x.fillStyle='#f2b632';x.beginPath();x.roundRect?x.roundRect(636,500,525,80,40):x.rect(636,500,525,80);x.fill();x.fillStyle='#241a08';x.font='900 34px '+FONT;x.textAlign='center';x.fillText('👏 '+T.card.ask,898,553,480);
  return POP.blob(c);
}
async function gridCard(r,g,nt){
  const c=POP.canvas(),x=c.getContext('2d');x.fillStyle='#5a1f22';x.fillRect(0,0,1200,630);x.fillStyle='#6d282a';for(let i=0;i<20;i++)x.fillRect(i*64,0,30,630);x.fillStyle='rgba(29,15,18,.72)';x.fillRect(0,0,1200,630);
  x.textAlign='center';x.fillStyle='#ffd970';x.font='800 30px '+FONT;x.fillText(T.card.ttl+(nt?'　'+nt:''),600,82);x.fillStyle='#fff';x.font='900 66px '+FONT;x.fillText(r.r[0],600,174,1100);
  x.font='84px '+FONT;g.forEach((m,i)=>x.fillText(m,600+(i%5-2)*132,300+Math.floor(i/5)*112));
  x.fillStyle='#ffd970';x.font='900 42px '+FONT;x.fillText(T.rs(r.w,r.t).replace('<br>',' · ').replace(/<[^>]+>/g,'').replace(/&nbsp;/g,' '),600,500,1100);x.fillStyle='#fff';x.font='800 32px '+FONT;x.fillText(T.card.ask,600,566);
  return POP.blob(c);
}
POP.warm(['violin','cello','flute']);$('#clap').textContent=T.clap;$('#cut').textContent=T.cut;
$('#clap').addEventListener('pointerdown',e=>{e.preventDefault();tap();});
[0,1].forEach(w=>$('#d'+w).addEventListener('pointerdown',e=>{e.preventDefault();duTap(w);}));
document.addEventListener('keydown',e=>{if(G&&G.du&&!e.repeat){const k=e.key.toLowerCase();if(k==='a'||k==='l'){e.preventDefault();duTap(k==='a'?0:1);}return;}
  if((e.key===' '||e.key==='Enter')&&!e.repeat&&!$('#clap').classList.contains('hide')){e.preventDefault();tap();}});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&G&&!G.done)home();});
home();
