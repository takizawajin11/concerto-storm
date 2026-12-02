/* =====================================================================
   名曲を弾く：自分の指で旋律を鳴らす演奏モード
   ・生演奏（190_live.js）の LIVE[曲id] の譜面をそのまま使う
   ・旋律（mel）の音符が落ちてくる。線に重なった瞬間にその列を叩くと、その音が「その瞬間に」鳴る
     外すと音が抜ける。伴奏（mid・bass）は楽団が一定のテンポで付ける
   ・難しさで「自分で弾く音」の数が変わる。弾かない音は楽団が弾く
   ・★の合計で曲が解禁される。★4以上の曲は本編の演奏会で少し有利（弾き込んだ曲）
   ・自動テストでは window.PLAY_AUTO=1 で全部ぴったり叩く
   ===================================================================== */
const PLAY_KEY='concertoStormPlay';
const PLAY_META={
  gymno:{by:'サティ',w:'ジムノペディ 第1番',tim:'piano'},
  wiegen:{by:'ブラームス',w:'子守歌',tim:'voice'},
  surprise:{by:'ハイドン',w:'交響曲「驚愕」',tim:'violin'},
  b9:{by:'ベートーヴェン',w:'交響曲第9番「歓喜の歌」',tim:'voice'},
  bwv147:{by:'バッハ',w:'主よ、人の望みの喜びよ',tim:'flute'},
  noct92:{by:'ショパン',w:'夜想曲 第2番',tim:'piano'},
  b5:{by:'ベートーヴェン',w:'交響曲第5番「運命」',tim:'violin'},
  orphee:{by:'オッフェンバック',w:'天国と地獄（カンカン）',tim:'violin'},
  k525:{by:'モーツァルト',w:'アイネ・クライネ・ナハトムジーク',tim:'violin'},
  danube:{by:'J.シュトラウス2世',w:'美しく青きドナウ',tim:'violin'},
  seasons:{by:'ヴィヴァルディ',w:'四季「春」',tim:'violin'},
  cellosuite:{by:'バッハ',w:'無伴奏チェロ組曲 第1番',tim:'cello'},
  k331:{by:'モーツァルト',w:'トルコ行進曲',tim:'piano'},
  cap24:{by:'パガニーニ',w:'カプリース 第24番',tim:'violin'}};
const PLAY_ORDER=['gymno','wiegen','surprise','b9','bwv147','noct92','b5','orphee','k525','danube','seasons','cellosuite','k331','cap24'];
const PLAY_DIFF=[{k:'e',n:'やさしい',gap:.42},{k:'n',n:'中くらい',gap:.24},{k:'h',n:'名人',gap:.1}];
const PLAY_COL=['#f0c860','#f08fa0','#7fd6c8','#b9a0f0'];
const PLAY_KEYS=['d','f','j','k'];
const PLAY_WIN={p:.065,g:.14};
let PLY=null;
function plLoad(){try{const o=JSON.parse(localStorage.getItem(PLAY_KEY)||'{}');o.best=o.best||{};o.daily=o.daily||{};return o;}catch(e){return{best:{},daily:{}};}}
function plSave(o){try{localStorage.setItem(PLAY_KEY,JSON.stringify(o));}catch(e){}}
const plIds=()=>PLAY_ORDER.filter(id=>LIVE[id]);
function plBest(o,id){const b=o.best[id]||{};let st=0;for(const k in b)st=Math.max(st,b[k].st||0);return st;}
function plTotal(o){return plIds().reduce((a,id)=>a+plBest(o,id),0);}
const plNeed=i=>i<3?0:(i-2)*3;
function plToday(){const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
function plDailyId(day){let h=7;for(const c of day)h=(h*31+c.charCodeAt(0))%100003;const ids=plIds();return ids[h%ids.length];}
function plYesterday(){const d=new Date(Date.now()-864e5);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
const plStars=n=>'★'.repeat(n)+'☆'.repeat(5-n);
/* 譜面 → 時刻つきの音符の列 */
function plChart(id,gap){
  const sc=LIVE[id],spb=60/sc.bpm,gate=sc.gate||1,mel=[],acc=[];let b0=0;
  for(const seg of sc.segs){
    const B=Math.max(...['mel','mid','bass'].map(v=>seg[v]?lvBeats(seg[v]):0));
    for(const v of ['mel','mid','bass']){const line=seg[v];if(!line)continue;let b=0;
      for(const [n,d] of line){if(n){const o={t:(b0+b)*spb,d:d*spb*gate,m:Array.isArray(n)?n:[n],v,vol:LV_VOL[v]*seg.vol};(v==='mel'?mel:acc).push(o);}b+=d;}}
    b0+=B;}
  mel.sort((a,b)=>a.t-b.t);let last=-9;
  for(const n of mel){if(n.t-last>=gap-1e-6){n.me=true;last=n.t;}}
  const mine=mel.filter(n=>n.me),top=n=>Math.max(...n.m),srt=mine.map(top).sort((a,b)=>a-b);
  for(const n of mine){const p=top(n),lo=srt.indexOf(p),hi=srt.lastIndexOf(p);n.lane=Math.min(3,Math.floor((lo+hi+1)/2/srt.length*4));}
  return{sc,mel,acc,mine,len:b0*spb};
}
/* ---------- 画面 ---------- */
function plRoot(){let r=document.getElementById('play');if(!r){r=document.createElement('div');r.id='play';document.body.appendChild(r);}r.classList.remove('hidden');return r;}
function plClose(){plStop();const r=document.getElementById('play');if(r)r.remove();PLY=null;try{title();}catch(e){}}
function plOpen(){try{ac();}catch(e){}plList();}
function plList(){
  plStop();const r=plRoot(),o=plLoad(),tot=plTotal(o),ids=plIds(),day=plToday(),did=plDailyId(day),dk=o.diff||'e';
  const dDone=o.daily.last===day,streak=(o.daily.last===day||o.daily.last===plYesterday())?(o.daily.streak||0):0;
  const row=(id,i)=>{const m=PLAY_META[id],need=plNeed(i),open=tot>=need,b=(o.best[id]||{})[dk];
    if(!open)return`<div class="plrow lock"><div class="pln"><b>🔒 ？？？</b><small>${m.by}</small></div><div class="pls">あと★${need-tot}</div></div>`;
    return`<button class="plrow" data-pl="${id}"><div class="pln"><b>${m.w}</b><small>${m.by}・${Math.round(plChart(id,9).len)}秒</small></div><div class="pls">${b?`<span class="st">${plStars(b.st)}</span><small>${b.s.toLocaleString()}点${b.fc?' 👑':''}</small>`:'<small>まだ弾いていない</small>'}</div></button>`;};
  const dm=PLAY_META[did];
  r.innerHTML=`<div class="plwrap">
   <div class="plhead"><div><b>🎹 名曲を弾く</b><small>音符が線に重なった瞬間に叩く。旋律はあなたの指で鳴る</small></div><button class="btn" id="plX">✕ 戻る</button></div>
   <div class="pltot"><span>★ ${tot}<small> / ${ids.length*5}</small></span><span>🔥 連続 ${streak} 日</span></div>
   ${soundOn?'':'<button class="btn gold" id="plSnd">♪ 音がOFFです。ここを押して音を出す</button>'}
   <button class="pldaily${dDone?' done':''}" data-pl="${did}" data-daily="1"><span>今日の一曲${dDone?'（済）':''}</span><b>${dm.w}</b><small>${dm.by}　1日1回弾くと「連続日数」が伸びる。鍵のかかった曲でも弾ける</small></button>
   <div class="pldiff">${PLAY_DIFF.map(d=>`<button class="btn${d.k===dk?' gold':''}" data-pd="${d.k}">${d.n}</button>`).join('')}</div>
   <div class="pldnote">${dk==='e'?'やさしい：拍の頭だけ自分で弾く。あいだの音は楽団が弾く':dk==='n'?'中くらい：こまかい音以外は自分で弾く':'名人：旋律の音をすべて自分で弾く'}</div>
   <div class="pllist">${ids.map(row).join('')}</div>
   <div class="plfoot">★4以上を取った曲は「弾き込んだ曲」になり、本編の演奏会で評判が少し上がる。</div></div>`;
  r.querySelector('#plX').onclick=plClose;
  const sb=r.querySelector('#plSnd');if(sb)sb.onclick=()=>{soundOn=true;try{updSnd();ac();}catch(e){}plList();};
  r.querySelectorAll('[data-pd]').forEach(b=>b.onclick=()=>{const q=plLoad();q.diff=b.dataset.pd;plSave(q);plList();});
  r.querySelectorAll('[data-pl]').forEach(b=>b.onclick=()=>plStart(b.dataset.pl,dk,!!b.dataset.daily));
}
function plStop(){
  if(!PLY)return;PLY.over=true;cancelAnimationFrame(PLY.raf);
  if(PLY.bus&&AC){try{PLY.bus.gain.cancelScheduledValues(AC.currentTime);PLY.bus.gain.setTargetAtTime(0,AC.currentTime,.04);const b=PLY.bus;setTimeout(()=>{try{b.disconnect();}catch(e){}},600);}catch(e){}}
  if(PLY.onKey)document.removeEventListener('keydown',PLY.onKey);
  if(PLY.onVis)document.removeEventListener('visibilitychange',PLY.onVis);
}
function plStart(id,dk,daily){
  plStop();const df=PLAY_DIFF.find(d=>d.k===dk)||PLAY_DIFF[0],ch=plChart(id,df.gap),m=PLAY_META[id],r=plRoot();
  r.innerHTML=`<div class="plgame"><div class="plbar"><div class="plt"><b>${m.w}</b><small>${m.by}・${df.n}</small></div><div class="plsc"><b id="plScore">0</b><small>点</small></div><button class="btn" id="plQ">✕</button></div>
   <div class="plfev"><i id="plFev"></i><span>客席の熱</span></div><canvas id="plCv"></canvas></div>`;
  const cv=r.querySelector('#plCv'),lead=2.4,now0=performance.now()/1000;
  PLY={id,dk,daily,ch,m,cv,cx:cv.getContext('2d'),t0:now0+lead,score:0,combo:0,maxc:0,np:0,ng:0,nm:0,fev:0,fever:false,fx:[],flash:[0,0,0,0],over:false,tim:(LIVE[id].tim&&LIVE[id].tim.mel)||m.tim,bus:null,a0:0};
  const c=ac();
  if(c){try{PLY.bus=c.createGain();PLY.bus.gain.value=1;PLY.bus.connect(MASTER);PLY.a0=c.currentTime+lead-Math.min(.25,c.outputLatency||c.baseLatency||0);
    for(const n of ch.acc)for(const p of n.m)lvTone(PLY.bus,PLY.a0+n.t,p,n.d,(LIVE[id].tim&&LIVE[id].tim[n.v])||(m.tim==='piano'?'piano':n.v==='bass'?'cello':'violin'),n.vol*.5);
    for(const n of ch.mel)if(!n.me)for(const p of n.m)lvTone(PLY.bus,PLY.a0+n.t,p,n.d,PLY.tim,n.vol*.55);
    for(let i=0;i<3;i++)lvTone(PLY.bus,PLY.a0-lead+.3+i*.6,84,.08,'piano',.5);}catch(e){PLY.bus=null;}}
  const fit=()=>{const dpr=Math.min(2,window.devicePixelRatio||1),w=cv.clientWidth,h=cv.clientHeight;cv.width=w*dpr;cv.height=h*dpr;PLY.W=w;PLY.H=h;PLY.dpr=dpr;};fit();PLY.fit=fit;
  cv.addEventListener('pointerdown',e=>{e.preventDefault();const b=cv.getBoundingClientRect();plTap(Math.max(0,Math.min(3,Math.floor((e.clientX-b.left)/b.width*4))));});
  PLY.onKey=e=>{if(e.repeat)return;const i=PLAY_KEYS.indexOf(e.key.toLowerCase());if(i>=0){e.preventDefault();plTap(i);}else if(e.key==='Escape')plList();};
  document.addEventListener('keydown',PLY.onKey);
  PLY.onVis=()=>{if(document.hidden&&PLY&&!PLY.over)plList();};document.addEventListener('visibilitychange',PLY.onVis);
  r.querySelector('#plQ').onclick=plList;
  PLY.raf=requestAnimationFrame(plFrame);
}
const plNow=()=>performance.now()/1000-PLY.t0;
function plJudge(n,kind){
  n.hit=kind;const P_=PLY;
  if(kind==='m'){P_.nm++;P_.combo=0;P_.fev=Math.max(0,P_.fev-12);P_.fever=false;}
  else{if(kind==='p')P_.np++;else P_.ng++;P_.combo++;P_.maxc=Math.max(P_.maxc,P_.combo);
    const up=100/Math.max(6,P_.ch.mine.length*.45);P_.fev=Math.min(100,P_.fev+(kind==='p'?up:up/2));if(P_.fev>=100&&!P_.fever){P_.fever=true;P_.fx.push({k:'txt',s:'BRAVO!',t:performance.now(),lane:-1});}
    P_.score+=Math.round((kind==='p'?100:60)*(1+Math.min(P_.combo,50)/50)*(P_.fever?2:1));
    const el=document.getElementById('plScore');if(el)el.textContent=P_.score.toLocaleString();}
  P_.fx.push({k:'txt',s:kind==='p'?'PERFECT':kind==='g'?'GOOD':'MISS',t:performance.now(),lane:n.lane,c:kind});
  if(kind!=='m')P_.fx.push({k:'ring',t:performance.now(),lane:n.lane});
  const f=document.getElementById('plFev');if(f){f.style.width=P_.fev+'%';f.parentNode.classList.toggle('on',P_.fever);}
}
function plTap(lane){
  if(!PLY||PLY.over)return;PLY.flash[lane]=performance.now();const t=plNow();let best=null;
  for(const n of PLY.ch.mine){if(n.hit||n.lane!==lane)continue;const dt=Math.abs(n.t-t);if(dt<=PLAY_WIN.g&&(!best||dt<Math.abs(best.t-t)))best=n;if(n.t-t>PLAY_WIN.g)break;}
  if(!best)return;
  if(PLY.bus&&AC){try{for(const p of best.m)lvTone(PLY.bus,AC.currentTime,p,best.d,PLY.tim,best.vol);}catch(e){}}
  plJudge(best,Math.abs(best.t-t)<=PLAY_WIN.p?'p':'g');
}
function plFrame(){
  const P_=PLY;if(!P_||P_.over)return;const t=plNow(),ch=P_.ch;
  if(P_.cv.clientWidth!==P_.W||P_.cv.clientHeight!==P_.H)P_.fit();
  for(const n of ch.mine){if(n.hit)continue;
    if(window.PLAY_AUTO&&t>=n.t){if(P_.bus&&AC){try{for(const p of n.m)lvTone(P_.bus,AC.currentTime,p,n.d,P_.tim,n.vol);}catch(e){}}P_.flash[n.lane]=performance.now();plJudge(n,'p');}
    else if(t>n.t+PLAY_WIN.g)plJudge(n,'m');else if(n.t>t+.3)break;}
  plDraw(t);
  if(t>ch.len+1.3){plEnd();return;}
  P_.raf=requestAnimationFrame(plFrame);
}
function plRR(x,X,Y,w,h,r){x.beginPath();x.moveTo(X+r,Y);x.arcTo(X+w,Y,X+w,Y+h,r);x.arcTo(X+w,Y+h,X,Y+h,r);x.arcTo(X,Y+h,X,Y,r);x.arcTo(X,Y,X+w,Y,r);x.closePath();}
function plDraw(t){
  const P_=PLY,x=P_.cx,W=P_.W,H=P_.H,lw=W/4,hy=H-Math.min(110,H*.18),sp=hy/1.5,nowp=performance.now();
  x.setTransform(P_.dpr,0,0,P_.dpr,0,0);x.clearRect(0,0,W,H);
  const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,P_.fever?'#3a2408':'#160d0a');g.addColorStop(1,P_.fever?'#6a4310':'#2a1810');x.fillStyle=g;x.fillRect(0,0,W,H);
  for(let i=0;i<4;i++){const fl=Math.max(0,1-(nowp-P_.flash[i])/180);
    x.fillStyle=`rgba(255,255,255,${.025+(i%2)*.02+fl*.12})`;x.fillRect(i*lw,0,lw,H);
    x.fillStyle=PLAY_COL[i];x.globalAlpha=.16+fl*.5;plRR(x,i*lw+6,hy+14,lw-12,H-hy-22,12);x.fill();x.globalAlpha=1;
    if(!('ontouchstart' in window)){x.fillStyle='rgba(255,255,255,.55)';x.font='bold 16px sans-serif';x.textAlign='center';x.fillText(PLAY_KEYS[i].toUpperCase(),i*lw+lw/2,hy+(H-hy)/2+12);}}
  x.fillStyle='rgba(240,213,138,.9)';x.fillRect(0,hy-2,W,4);x.fillStyle='rgba(240,213,138,.18)';x.fillRect(0,hy-9,W,18);
  if(P_.combo>=5){x.fillStyle='rgba(255,255,255,.1)';x.font=`bold ${Math.min(120,W*.3)}px serif`;x.textAlign='center';x.fillText(P_.combo,W/2,hy*.5);x.font='14px sans-serif';x.fillText('COMBO',W/2,hy*.5+24);}
  for(const n of P_.ch.mel){const y=hy-(n.t-t)*sp;if(y<-60)break;if(y>H+40)continue;
    if(!n.me){if(y<hy){x.fillStyle='rgba(255,255,255,.22)';x.beginPath();x.arc(W/2+((Math.max(...n.m)%7)-3)*lw*.22,y,3,0,7);x.fill();}continue;}
    if(n.hit&&n.hit!=='m')continue;
    const cx=n.lane*lw+lw/2,w=lw*.8,tl=Math.min(n.d*sp*.8,70);
    x.globalAlpha=n.hit==='m'?.25:1;
    if(tl>26){x.fillStyle=PLAY_COL[n.lane];x.globalAlpha*=.35;plRR(x,cx-w*.16,y-tl,w*.32,tl,6);x.fill();x.globalAlpha=n.hit==='m'?.25:1;}
    x.fillStyle=PLAY_COL[n.lane];x.shadowColor=PLAY_COL[n.lane];x.shadowBlur=P_.fever?18:8;plRR(x,cx-w/2,y-11,w,22,11);x.fill();x.shadowBlur=0;
    x.fillStyle='rgba(255,255,255,.75)';plRR(x,cx-w/2+6,y-7,w-12,5,3);x.fill();x.globalAlpha=1;}
  if(t<0){x.fillStyle='#f0d58a';x.font='bold 64px serif';x.textAlign='center';x.fillText(Math.max(1,Math.ceil(-t/.8)),W/2,hy*.45);x.font='14px sans-serif';x.fillStyle='#f5e6c0';x.fillText('線に重なった瞬間に、その列を叩く',W/2,hy*.45+34);}
  P_.fx=P_.fx.filter(f=>nowp-f.t<600);
  for(const f of P_.fx){const u=(nowp-f.t)/600;
    if(f.k==='ring'){x.strokeStyle=PLAY_COL[f.lane];x.globalAlpha=1-u;x.lineWidth=4;x.beginPath();x.arc(f.lane*lw+lw/2,hy,14+u*46,0,7);x.stroke();x.globalAlpha=1;}
    else{x.globalAlpha=1-u;x.textAlign='center';if(f.lane<0){x.fillStyle='#ffe9a8';x.font='bold 44px serif';x.fillText(f.s,W/2,hy*.3-u*20);}
      else{x.fillStyle=f.c==='p'?'#ffe9a8':f.c==='g'?'#bfe8c0':'#f09090';x.font='bold 15px sans-serif';x.fillText(f.s,f.lane*lw+lw/2,hy-34-u*26);}x.globalAlpha=1;}}
}
const PLAY_LINES=['','「まだ譜面と相談している」','「旋律は聴き取れた」','「堅実に弾き通した」','「客席から溜め息がもれた」','「この指は、この曲のためにある」'];
function plEnd(){
  const P_=PLY;if(!P_||P_.over)return;P_.over=true;cancelAnimationFrame(P_.raf);document.removeEventListener('keydown',P_.onKey);document.removeEventListener('visibilitychange',P_.onVis);
  const N=P_.ch.mine.length,acc=N?(P_.np+P_.ng*.6)/N:0,st=acc>=.95?5:acc>=.85?4:acc>=.7?3:acc>=.5?2:1,fc=P_.nm===0;
  const o=plLoad(),tot0=plTotal(o),b=o.best[P_.id]=o.best[P_.id]||{},old=b[P_.dk],rec=!old||P_.score>old.s;
  b[P_.dk]={s:Math.max(P_.score,old?old.s:0),st:Math.max(st,old?old.st:0),fc:fc||(old&&old.fc)||false};
  let streakUp=0;
  if(P_.daily){const day=plToday();if(o.daily.last!==day){o.daily.streak=(o.daily.last===plYesterday()?(o.daily.streak||0):0)+1;o.daily.last=day;streakUp=o.daily.streak;}}
  plSave(o);const tot=plTotal(o),ids=plIds(),opened=ids.filter((id,i)=>plNeed(i)>tot0&&plNeed(i)<=tot);
  const idx=ids.indexOf(P_.id),next=ids.find((id,i)=>i>idx&&plNeed(i)<=tot);
  const r=plRoot(),df=PLAY_DIFF.find(d=>d.k===P_.dk);
  r.innerHTML=`<div class="plwrap plres"><div class="plrt"><small>${P_.m.by}・${df.n}</small><b>${P_.m.w}</b></div>
   <div class="plrs" id="plRS">${plStars(st)}</div><div class="plrl">${PLAY_LINES[st]}</div>
   <div class="plrn"><b>${P_.score.toLocaleString()}</b> 点${rec?'<span class="rec">自己最高！</span>':''}</div>
   <div class="plrc"><span>PERFECT <b>${P_.np}</b></span><span>GOOD <b>${P_.ng}</b></span><span>MISS <b>${P_.nm}</b></span><span>最大コンボ <b>${P_.maxc}</b></span></div>
   ${fc?'<div class="plrx">👑 一音も落とさなかった</div>':''}
   ${st>=4&&(!old||old.st<4)?'<div class="plrx">🎹 「弾き込んだ曲」になった。本編の演奏会でこの曲の評判が上がる</div>':''}
   ${streakUp?`<div class="plrx">🔥 今日の一曲：連続 ${streakUp} 日</div>`:''}
   ${opened.map(id=>`<div class="plrx new">🔓 新しい曲：${PLAY_META[id].w}</div>`).join('')}
   <button class="btn gold" id="plAgain">もう一度弾く</button>
   ${next?`<button class="btn" id="plNext">次の曲：${PLAY_META[next].w}</button>`:''}
   <button class="btn" id="plBack">曲を選ぶ</button><button class="btn" id="plShare">結果を共有する</button></div>`;
  const id=P_.id,dk=P_.dk;
  r.querySelector('#plAgain').onclick=()=>plStart(id,dk,false);
  const nb=r.querySelector('#plNext');if(nb)nb.onclick=()=>plStart(next,dk,false);
  r.querySelector('#plBack').onclick=plList;
  r.querySelector('#plShare').onclick=e=>{const url=location.href.split('#')[0].split('?')[0],txt=`『協奏の嵐』で ${P_.m.by}「${P_.m.w}」を弾いた ${plStars(st)} ${P_.score.toLocaleString()}点（${df.n}） ${url}`;
    try{if(navigator.share){navigator.share({text:txt}).catch(()=>{});return;}navigator.clipboard.writeText(txt).then(()=>{e.target.textContent='コピーしました';});}catch(_){}};
  if(P_.bus&&AC&&st>=3){try{const k=(P_.ch.mel[P_.ch.mel.length-1]||{m:[72]}).m[0];for(let i=0;i<st;i++)lvTone(P_.bus,AC.currentTime+.15+i*.12,k+[0,4,7,12,16][i],.5,'piano',.5);}catch(e){}}
}
/* ---------- タイトルの入口 ---------- */
const _titlePL=title;
title=function(){_titlePL();try{const box=document.querySelector('#main .title');if(!box||box.querySelector('#playBtn'))return;
  const at=box.querySelector('#firstBtn')||[...box.children].find(e=>e.classList.contains('staff'));if(!at)return;
  const o=plLoad(),tot=plTotal(o),b=document.createElement('button');b.className='btn playbtn';b.id='playBtn';
  b.innerHTML=`<span class="pb1">🎹 名曲を弾く</span><span class="pb2">落ちてくる音符を叩くと、その瞬間に旋律が鳴る。1曲30秒</span><span class="pb3">${tot?`★ ${tot}`:'音が出ます'}</span>`;
  at.insertAdjacentElement('afterend',b);b.onclick=plOpen;}catch(e){}};
/* ---------- 本編とのつながり：弾き込んだ曲は少し有利 ---------- */
const plMastered=id=>{try{return !!LIVE[id]&&plBest(plLoad(),id)>=4;}catch(e){return false;}};
const _evalLineupPL=evalLineup;
evalLineup=function(p,L,opt){const r=_evalLineupPL(p,L,opt);
  try{if(r&&p&&typeof PR!=='undefined'&&PR&&PR.p===p&&PR.mode!=='boss'&&plMastered(p.id)){r.q+=.5;r.stars=r.q<13?1:r.q<17?2:r.q<21?3:r.q<25?4:5;r.notes.push('あなたが弾き込んだ曲（+0.5）');}}catch(e){}
  return r;};
const _programListPL=programList;
programList=function(){_programListPL();try{const list=[recitalPiece()].concat(SC.rep||[]);
  document.querySelectorAll('#scene [data-pi]').forEach(b=>{const p=list[+b.dataset.pi];if(p&&plMastered(p.id)){const s=document.createElement('span');s.className='lvbadge';s.textContent='🎹 弾き込んだ曲';const a=b.querySelector('.lvbadge')||b.querySelector('b');if(a)a.after(s);}});}catch(e){}};
