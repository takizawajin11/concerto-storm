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
  stille:{by:'グルーバー',w:'きよしこの夜',tim:'voice'},
  deck:{by:'ウェールズ古謡',w:'ひいらぎかざろう',tim:'piano'},
  jingle:{by:'ピアポント',w:'ジングル・ベル',tim:'voice'},
  joy:{by:'讃美歌',w:'もろびとこぞりて',tim:'voice'},
  k265:{by:'モーツァルト',w:'きらきら星変奏曲',tim:'piano'},
  minuetg:{by:'ペツォルト',w:'メヌエット ト長調',tim:'piano'},
  swan:{by:'チャイコフスキー',w:'白鳥の湖',tim:'flute'},
  elise:{by:'ベートーヴェン',w:'エリーゼのために',tim:'piano'},
  sym40:{by:'モーツァルト',w:'交響曲第40番',tim:'violin'},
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
const PLAY_ORDER=['k265','gymno','wiegen','minuetg','surprise','b9','swan','bwv147','elise','noct92','b5','orphee','sym40','k525','danube','seasons','cellosuite','k331','cap24'];
const PLAY_XMAS=['stille','deck','jingle','joy'];
/* 聖夜の季節：12月1日〜1月6日（公現祭）。window.PLAY_DATE='2026-12-24' で確かめられる */
const plDate=()=>window.PLAY_DATE?new Date(window.PLAY_DATE+'T12:00:00'):new Date();
const plSeason=()=>{const d=plDate(),m=d.getMonth()+1;return m===12||(m===1&&d.getDate()<=6);};
const PLAY_DIFF=[{k:'e',n:'やさしい',gap:.42},{k:'n',n:'中くらい',gap:.24},{k:'h',n:'名人',gap:.1}];
const PLAY_INST=[['auto','おまかせ'],['violin','ヴァイオリン'],['cello','チェロ'],['flute','フルート'],['voice','歌'],['piano','ピアノ']];
const plInstName=k=>(PLAY_INST.find(x=>x[0]===k)||PLAY_INST[0])[1];
const plEsc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const PLAY_COL=['#f0c860','#f08fa0','#7fd6c8','#b9a0f0'];
const PLAY_KEYS=['d','f','j','k'];
const PLAY_WIN={p:.065,g:.14};
/* 歴史の競演：史実の「弾き比べ」を、同じ譜面の点の取り合いにする。g は見せ場（曲の45〜80%）の仕掛け
   flee=半ばで勝っていれば相手が逃げる／late=音符が線の近くまで見えない／flip=列が左右逆／fast=音符が速い／dense=旋律を全部弾く */
const PLAY_DUELS=[
  {id:'d1717',y:1717,at:'ドレスデン',me:'バッハ',rv:'マルシャン',piece:'bwv147',tim:'piano',g:'flee',gn:'夜明けの馬車',
   say:'「フランス王の宮廷を知らぬ者に、何が弾けるかね」',
   fact:'フランスの名手マルシャンとの弾き比べ。約束の朝、マルシャンは早朝の馬車で町を去っていたと伝えられる。バッハはひとりで弾いた。'},
  {id:'d1722',y:1722,at:'ローマの劇場',me:'ファリネッリ',rv:'トランペット吹き',piece:'seasons',tim:'voice',g:'dense',gn:'息くらべ',
   say:'「歌手の息が、ラッパに勝てるものか」',
   fact:'17歳のファリネッリは、ポルポラのオペラの舞台でトランペット奏者と音の長さと装飾を競い、相手が息切れしたあとも歌い続けて喝采を浴びた、と伝えられる。'},
  {id:'d1781',y:1781,at:'ウィーン宮廷',me:'モーツァルト',rv:'クレメンティ',piece:'k331',tim:'piano',g:'late',gn:'皇帝が置いた初見の譜面',
   say:'「指は嘘をつかない。三度の重音をご覧にいれよう」',
   fact:'1781年のクリスマス・イヴ、皇帝ヨーゼフ2世の前での競演。勝敗はつかなかったとされる。モーツァルトは手紙で、クレメンティを「ただの機械」と書いた。'},
  {id:'d1789',y:1789,at:'ドレスデン、ロシア大使邸',me:'モーツァルト',rv:'ヘスラー',piece:'sym40',tim:'piano',g:'fast',gn:'オルガンから鍵盤へ',
   say:'「私は老バッハの孫弟子だ。足鍵盤なら誰にも負けぬ」',
   fact:'旅の途中のモーツァルトは、オルガンの名手ヘスラーとオルガンとクラヴィーアで腕を比べた。モーツァルトは手紙で、ヘスラーは老バッハの和声を覚えただけだ、と辛口に書いている。'},
  {id:'d1799',y:1799,at:'ウィーン、ヴェツラー男爵邸',me:'ベートーヴェン',rv:'ヴェルフル',piece:'elise',tim:'piano',g:'late',gn:'即興の応酬',
   say:'「私の手は大きいのでね。さあ、君の主題をどうぞ」',
   fact:'大きな手で知られたピアニスト、ヴェルフルとの即興くらべ。互いに主題を出し合って弾き、当時の評は二人をほぼ互角と見た。'},
  {id:'d1800',y:1800,at:'ウィーン、フリース伯爵邸',me:'ベートーヴェン',rv:'シュタイベルト',piece:'b5',tim:'piano',g:'flip',gn:'逆さに置いた譜面',
   say:'「私の五重奏のあとで、まだ弾く気かね」',
   fact:'ベートーヴェンはシュタイベルトの曲のチェロの譜面を逆さに置き、その音型で即興したと伝えられる。シュタイベルトは途中で部屋を出て、二度とウィーンに戻らなかったという。'},
  {id:'d1816',y:1816,at:'ミラノ、スカラ座',me:'パガニーニ',rv:'ラフォン',piece:'cap24',tim:'violin',g:'fast',gn:'悪魔の速弾き',
   say:'「フランス楽派の気品を、お見せしよう」',
   fact:'フランスの名手ラフォンがパガニーニに挑んだ演奏会。どちらが勝ったかは語る人によって違う。パガニーニ自身は、自分に分があったと語っている。'},
  {id:'d1837',y:1837,at:'パリ、ベルジョイオーゾ公女のサロン',me:'リスト',rv:'タールベルク',piece:'noct92',tim:'piano',g:'dense',gn:'三本の手',
   say:'「手は二本で足りると、誰が決めたのです」',
   fact:'パリを二分した人気者どうしの競演。判定は「タールベルクは世界一のピアニスト、リストは唯一のピアニスト」だったと伝えられる。'}];
const PLAY_GTXT={flee:'ここまで勝っていれば、相手は逃げ出す',late:'音符が線の近くまで見えない',flip:'列が左右逆になる',fast:'音符が速く落ちてくる',dense:'旋律の音をすべて自分で弾く'};
const PLAY_RP=[.55,.58,.62,.66,.7,.73,.78,.82];
const plPts=(kind,combo,fever,x2)=>Math.round((kind==='p'?100:60)*(1+Math.min(combo,50)/50)*(fever?2:1)*(x2?2:1));
let PLY=null,plTwoOn=false;
function plLoad(){try{const o=JSON.parse(localStorage.getItem(PLAY_KEY)||'{}');o.best=o.best||{};o.daily=o.daily||{};o.duel=o.duel||{};return o;}catch(e){return{best:{},daily:{},duel:{}};}}
function plSave(o){try{localStorage.setItem(PLAY_KEY,JSON.stringify(o));}catch(e){}}
const plIds=()=>PLAY_ORDER.filter(id=>LIVE[id]);
function plBest(o,id){const b=o.best[id]||{};let st=0;for(const k in b)st=Math.max(st,b[k].st||0);return st;}
function plTotal(o){return plIds().reduce((a,id)=>a+plBest(o,id),0);}
const plNeed=i=>i<3?0:(i-2)*3;
function plToday(){const d=plDate();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
function plDailyId(day){const md=day.slice(5);if((md==='12-24'||md==='12-25')&&LIVE.stille)return'stille';if(md==='12-31'&&LIVE.b9)return'b9';if(md==='01-01'&&LIVE.joy)return'joy';let h=7;for(const c of day)h=(h*31+c.charCodeAt(0))%100003;const ids=plIds();return ids[h%ids.length];}
function plYesterday(){const d=new Date(plDate().getTime()-864e5);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
const plPlayed=o=>plIds().filter(id=>o.best[id]&&Object.keys(o.best[id]).length).length;
const plFcH=o=>plIds().filter(id=>((o.best[id]||{}).h||{}).fc).length;
const plDuelWon=(o,k)=>PLAY_DUELS.filter(d=>{const w=o.duel[d.id]||{};return k?w[k]:(w.e||w.n||w.h);}).length;
const PLAY_ACH=[
  {k:'first',n:'はじめの一曲',d:'1曲弾く',f:o=>[plPlayed(o),1]},
  {k:'rep10',n:'レパートリー',d:'10曲弾く',f:o=>[plPlayed(o),10]},
  {k:'repall',n:'全曲制覇',d:'すべての曲を弾く',f:o=>[plPlayed(o),plIds().length]},
  {k:'st30',n:'★の収集家',d:'★を合計30集める',f:o=>[plTotal(o),30]},
  {k:'st70',n:'★の殿堂',d:'★を合計70集める',f:o=>[plTotal(o),70]},
  {k:'five5',n:'完璧主義',d:'5曲で★5を取る',f:o=>[plIds().filter(id=>plBest(o,id)>=5).length,5]},
  {k:'fc1',n:'一音も落とさず',d:'「名人」で1曲をノーミスで弾く',f:o=>[plFcH(o),1]},
  {k:'fc5',n:'鉄の指',d:'「名人」で5曲をノーミスで弾く',f:o=>[plFcH(o),5]},
  {k:'day3',n:'日課',d:'今日の一曲を3日つづける',f:o=>[o.daily.max||o.daily.streak||0,3]},
  {k:'day7',n:'修練',d:'今日の一曲を7日つづける',f:o=>[o.daily.max||o.daily.streak||0,7]},
  {k:'duel1',n:'決闘者',d:'歴史の競演に1勝する',f:o=>[plDuelWon(o),1]},
  {k:'duelall',n:'歴史を塗りかえる',d:'歴史の競演すべてに勝つ',f:o=>[plDuelWon(o),PLAY_DUELS.length]},
  {k:'duelh',n:'名人位',d:'歴史の競演すべてに「名人」で勝つ',f:o=>[plDuelWon(o,'h'),PLAY_DUELS.length]},
  {k:'vs1',n:'受けて立つ',d:'挑戦状に1勝する',f:o=>[(o.vs||{}).w||0,1]},
  {k:'vs5',n:'好敵手',d:'挑戦状に5勝する',f:o=>[(o.vs||{}).w||0,5]},
  {k:'sent',n:'果たし状',d:'挑戦状を作って送る',f:o=>[o.sent||0,1]},
  {k:'xmas',n:'聖夜の楽士',d:'聖夜の曲集を4曲とも弾く',f:o=>[PLAY_XMAS.filter(id=>o.best[id]&&Object.keys(o.best[id]).length).length,PLAY_XMAS.length]},
  {k:'two',n:'連弾',d:'ふたりで1曲弾く',f:o=>[o.two||0,1]},
  {k:'con1',n:'舞台の人',d:'本編の演奏会を自分で弾く',f:o=>[(o.con||{}).n||0,1]},
  {k:'con5',n:'喝采',d:'本編の演奏会を自分で弾いて★5',f:o=>[(o.con||{}).best>=5?1:0,1]}];
const PLAY_RANK=[[0,'見習い'],[2,'楽士'],[5,'首席奏者'],[9,'名手'],[13,'巨匠'],[17,'楽聖']];
const plAchSet=o=>PLAY_ACH.filter(a=>{const [c,g]=a.f(o);return c>=g;}).map(a=>a.k);
const plRank=o=>{const n=plAchSet(o).length;let r=PLAY_RANK[0][1];for(const [m,t] of PLAY_RANK)if(n>=m)r=t;return r;};
function plAchNew(a0,o){const r0=PLAY_RANK.filter(x=>a0.length>=x[0]).pop()[1],a1=plAchSet(o),nw=PLAY_ACH.filter(a=>a1.includes(a.k)&&!a0.includes(a.k)),r1=plRank(o);
  return nw.map(a=>`<div class="plrx ach">🎖 勲章「${a.n}」<small>${a.d}</small></div>`).join('')+(r1!==r0?`<div class="plrx ach rank">称号が上がった：<b>${r1}</b></div>`:'');}
const plStars=n=>'★'.repeat(n)+'☆'.repeat(5-n);
/* 譜面 → 時刻つきの音符の列 */
function plChart(id,gap,g){
  const sc=LIVE[id],spb=60/sc.bpm,gate=sc.gate||1,mel=[],acc=[];let b0=0;
  for(const seg of sc.segs){
    const B=Math.max(...['mel','mid','bass'].map(v=>seg[v]?lvBeats(seg[v]):0));
    for(const v of ['mel','mid','bass']){const line=seg[v];if(!line)continue;let b=0;
      for(const [n,d] of line){if(n){const o={t:(b0+b)*spb,d:d*spb*gate,m:Array.isArray(n)?n:[n],v,vol:LV_VOL[v]*seg.vol};(v==='mel'?mel:acc).push(o);}b+=d;}}
    b0+=B;}
  mel.sort((a,b)=>a.t-b.t);let last=-9;
  const w0=b0*spb*.45,w1=b0*spb*.8,inW=n=>!!g&&g!=='flee'&&n.t>=w0&&n.t<w1;
  for(const n of mel){if(n.t-last>=(g==='dense'&&inW(n)?.1:gap)-1e-6){n.me=true;last=n.t;}}
  const mine=mel.filter(n=>n.me),top=n=>Math.max(...n.m),srt=mine.map(top).sort((a,b)=>a-b);
  for(const n of mine){const p=top(n),lo=srt.indexOf(p),hi=srt.lastIndexOf(p);n.lane=Math.min(3,Math.floor((lo+hi+1)/2/srt.length*4));if(inW(n)){n.x2=true;if(g==='flip')n.lane=3-n.lane;if(g==='fast')n.sp=1.7;if(g==='late')n.late=true;}}
  return{sc,mel,acc,mine,len:b0*spb,w0,w1};
}
/* ---------- 画面 ---------- */
function plRoot(){let r=document.getElementById('play');if(!r){r=document.createElement('div');r.id='play';document.body.appendChild(r);}r.classList.remove('hidden');return r;}
function plClose(){plStop();const r=document.getElementById('play');if(r)r.remove();PLY=null;try{title();}catch(e){}}
function plOpen(){try{ac();}catch(e){}plList();}
function plList(){
  plStop();const r=plRoot(),o=plLoad(),tot=plTotal(o),ids=plIds(),day=plToday(),did=plDailyId(day),dk=o.diff||'e';
  const ach=plAchSet(o),dDone=o.daily.last===day,streak=(o.daily.last===day||o.daily.last===plYesterday())?(o.daily.streak||0):0;
  const row=(id,i)=>{const m=PLAY_META[id],need=plNeed(i),open=tot>=need,b=(o.best[id]||{})[dk];
    if(!open)return`<div class="plrow lock"><div class="pln"><b>🔒 ？？？</b><small>${m.by}</small></div><div class="pls">あと★${need-tot}</div></div>`;
    return`<button class="plrow" data-pl="${id}"><div class="pln"><b>${m.w}</b><small>${m.by}・${Math.round(plChart(id,9).len)}秒</small></div><div class="pls">${b?`<span class="st">${plStars(b.st)}</span><small>${b.s.toLocaleString()}点${b.fc?' 👑':''}</small>`:'<small>まだ弾いていない</small>'}</div></button>`;};
  const dwon=d=>{const w=o.duel[d.id]||{};return PLAY_DIFF.filter(x=>w[x.k]).length;};
  const drow=(d,i)=>{const open=i===0||dwon(PLAY_DUELS[i-1])>0,w=o.duel[d.id]||{};
    if(!open)return`<div class="plrow lock"><div class="pln"><b>🔒 ${d.y}年</b><small>前の競演に勝つと開く</small></div></div>`;
    return`<button class="plrow duel" data-du="${d.id}"><div class="pln"><b>${d.me} 対 ${d.rv}</b><small>${d.y}年・${d.at}</small></div><div class="pls"><span class="st">${PLAY_DIFF.map(x=>w[x.k]?'●':'○').join('')}</span><small>${w[dk]?'勝った':'まだ勝っていない'}</small></div></button>`;};
  const xrow=id=>{if(!LIVE[id])return'';const m=PLAY_META[id],b=(o.best[id]||{})[dk];
    return`<button class="plrow xmas" data-pl="${id}"><div class="pln"><b>${m.w}</b><small>${m.by}・${Math.round(plChart(id,9).len)}秒</small></div><div class="pls">${b?`<span class="st">${plStars(b.st)}</span><small>${b.s.toLocaleString()}点${b.fc?' 👑':''}</small>`:'<small>まだ弾いていない</small>'}</div></button>`;};
  const xsec=`<div class="plsec">🎄 聖夜の曲集<small>${plSeason()?'クリスマスから公現祭までの季節の曲。':''}ふたりで弾いても楽しい。★は曲の解禁には数えない</small></div><div class="pllist">${PLAY_XMAS.map(xrow).join('')}</div>`;
  const dm=PLAY_META[did];
  r.innerHTML=`<div class="plwrap">
   <div class="plhead"><div><b>🎹 名曲を弾く</b><small>音符が線に重なった瞬間に叩く。旋律はあなたの指で鳴る</small></div><button class="btn" id="plX">✕ 戻る</button></div>
   <div class="pltot"><span>★ ${tot}<small> / ${ids.length*5}</small></span><span>🔥 連続 ${streak} 日</span></div>
   <details class="plach"><summary>称号：<b>${plRank(o)}</b><small>勲章 ${ach.length} / ${PLAY_ACH.length}</small></summary>${PLAY_ACH.map(a=>{const [c,g]=a.f(o),ok=c>=g;return`<div class="${ok?'ok':''}"><span>${ok?'🎖':'・'} ${a.n}</span><small>${a.d}${ok?'':`（${Math.min(c,g)}/${g}）`}</small></div>`;}).join('')}</details>
   ${soundOn?'':'<button class="btn gold" id="plSnd">♪ 音がOFFです。ここを押して音を出す</button>'}
   <button class="pldaily${dDone?' done':''}" data-pl="${did}" data-daily="1"><span>今日の一曲${dDone?'（済）':''}</span><b>${dm.w}</b><small>${dm.by}　1日1回弾くと「連続日数」が伸びる。鍵のかかった曲でも弾ける</small></button>
   ${plSeason()?xsec:''}
   <div class="plsec">⚔ 歴史の競演<small>史実の弾き比べ。同じ曲を弾いて、客席を奪い合う</small></div>
   <div class="pllist">${PLAY_DUELS.map(drow).join('')}</div>
   <div class="plsec">♪ 曲を弾く</div>
   <div class="plmode"><button class="btn${plTwoOn?'':' gold'}" data-two="0">ひとりで</button><button class="btn${plTwoOn?' gold':''}" data-two="1">👥 ふたりで対決（1台で）</button></div>
   ${plTwoOn?'<div class="pldnote two">画面の左半分と右半分に分かれて、同じ曲を同時に弾く。PCは左が D・F、右が J・K。点の多いほうが勝ち</div>':''}
   <div class="pldiff">${PLAY_DIFF.map(d=>`<button class="btn${d.k===dk?' gold':''}" data-pd="${d.k}">${d.n}</button>`).join('')}</div>
   <div class="plinst"><span>あなたの楽器</span>${PLAY_INST.map(x=>`<button class="btn${x[0]===(o.inst||'auto')?' gold':''}" data-pin="${x[0]}">${x[1]}</button>`).join('')}</div>
   <div class="pldnote">難しさは競演にも効く。${dk==='e'?'やさしい：拍の頭だけ自分で弾く。あいだの音は楽団が弾く':dk==='n'?'中くらい：こまかい音以外は自分で弾く':'名人：旋律の音をすべて自分で弾く'}</div>
   <div class="pllist">${ids.map(row).join('')}</div>
   ${plSeason()?'':xsec}
   ${o.off?`<div class="plfoot">叩くタイミングの補正：${o.off>0?'+':''}${o.off} ミリ秒 <button class="btn" id="plOff0">補正を消す</button></div>`:''}
   <div class="plfoot">★4以上を取った曲は「弾き込んだ曲」になり、本編の演奏会で評判が少し上がる。</div></div>`;
  r.querySelector('#plX').onclick=plClose;
  const o0=r.querySelector('#plOff0');if(o0)o0.onclick=()=>{const q=plLoad();q.off=0;plSave(q);plList();};
  const sb=r.querySelector('#plSnd');if(sb)sb.onclick=()=>{soundOn=true;try{updSnd();ac();}catch(e){}plList();};
  r.querySelectorAll('[data-pd]').forEach(b=>b.onclick=()=>{const q=plLoad();q.diff=b.dataset.pd;plSave(q);plList();});
  r.querySelectorAll('[data-pl]').forEach(b=>b.onclick=()=>plStart(b.dataset.pl,dk,!!b.dataset.daily&&!plTwoOn,null,null,plTwoOn));
  r.querySelectorAll('[data-two]').forEach(b=>b.onclick=()=>{plTwoOn=b.dataset.two==='1';plList();});
  r.classList.toggle('snow',plSeason());
  r.querySelectorAll('[data-pin]').forEach(b=>b.onclick=()=>{const q=plLoad();q.inst=b.dataset.pin;plSave(q);plList();});
  r.querySelectorAll('[data-du]').forEach(b=>b.onclick=()=>plDuel(b.dataset.du,dk));
}
function plDuel(did,dk){
  plStop();const d=PLAY_DUELS.find(x=>x.id===did),r=plRoot(),m=PLAY_META[d.piece],df=PLAY_DIFF.find(x=>x.k===dk)||PLAY_DIFF[0];
  r.innerHTML=`<div class="plwrap plres plvs"><div class="plrt"><small>${d.y}年・${d.at}</small><b>${d.me} <i>対</i> ${d.rv}</b></div>
   <div class="plvsq">${d.rv}${d.say}</div>
   <div class="plrx">あなたは<b>${d.me}</b>として弾く。曲は ${m.w}（${df.n}）</div>
   <div class="plrx">同じ譜面を相手も弾く。曲が終わったとき、点の多いほうが客席を取る</div>
   <div class="plrx new">★ 見せ場「${d.gn}」：${PLAY_GTXT[d.g]}。${d.g==='flee'?'':'そのあいだ得点は2倍'}</div>
   <button class="btn gold" id="plGo">競演を始める</button><button class="btn" id="plBack">戻る</button></div>`;
  r.querySelector('#plGo').onclick=()=>plStart(d.piece,dk,false,d);r.querySelector('#plBack').onclick=plList;
}
function plStop(){
  if(!PLY)return;PLY.over=true;cancelAnimationFrame(PLY.raf);
  if(PLY.bus&&AC){try{PLY.bus.gain.cancelScheduledValues(AC.currentTime);PLY.bus.gain.setTargetAtTime(0,AC.currentTime,.04);const b=PLY.bus;setTimeout(()=>{try{b.disconnect();}catch(e){}},600);}catch(e){}}
  if(PLY.onKey)document.removeEventListener('keydown',PLY.onKey);
  if(PLY.onVis)document.removeEventListener('visibilitychange',PLY.onVis);
}
function plStart(id,dk,daily,duel,con,two){
  plStop();const df=PLAY_DIFF.find(d=>d.k===dk)||PLAY_DIFF[0],ch=plChart(id,df.gap,duel&&duel.g),m=PLAY_META[id],r=plRoot();
  r.classList.remove('snow');
  r.innerHTML=two?`<div class="plgame"><div class="plbar two"><div class="p2 a"><small>左のひと</small><b id="plS0">0</b></div><div class="plt"><b>${m.w}</b><small>${df.n}</small></div><div class="p2 b"><small>右のひと</small><b id="plS1">0</b></div><button class="btn" id="plQ">✕</button></div><canvas id="plCv"></canvas></div>`:`<div class="plgame"><div class="plbar"><div class="plt"><b>${duel?`${duel.me} 対 ${duel.rv}`:m.w}</b><small>${duel?m.w:m.by}・${df.n}</small></div><div class="plsc"><b id="plScore">0</b><small>点</small></div><button class="btn" id="plQ">✕</button></div>
   <div class="plfev"><i id="plFev"></i><span>客席の熱</span></div>${duel?`<div class="pldu"><span>${duel.me}</span><div><i id="plDu"></i></div><span>${duel.rv}</span></div>`:''}<canvas id="plCv"></canvas></div>`;
  const cv=r.querySelector('#plCv'),lead=2.4,now0=performance.now()/1000;
  PLY={id,dk,daily,ch,m,cv,cx:cv.getContext('2d'),t0:now0+lead,score:0,combo:0,maxc:0,np:0,ng:0,nm:0,fev:0,fever:false,fx:[],flash:[0,0,0,0],over:false,tim:(duel&&duel.tim)||(LIVE[id].tim&&LIVE[id].tim.mel)||m.tim,bus:null,a0:0,duel:duel||null,con:con||null,dts:[],off:(plLoad().off||0)/1000,rs:0,rc:0,fled:false,gst:0,
    rp:duel?(PLAY_RP[PLAY_DUELS.indexOf(duel)]||.6)+({e:0,n:.04,h:.08})[dk]:0};
  if(two){PLY.two=true;PLY.pp=[0,1].map(()=>({score:0,combo:0,maxc:0,np:0,ng:0,nm:0}));for(const n of ch.mine){n.l2=n.lane>>1;n.h=[0,0];}}
  PLY.xmas=PLAY_XMAS.includes(id);
  const myInst=plLoad().inst||'auto';PLY.inst='auto';
  if(!two&&!con&&!(duel&&!duel.ghost)&&myInst!=='auto'){PLY.inst=myInst;PLY.tim=myInst;if(myInst==='cello'){const av=ch.mel.reduce((a,n)=>a+n.m[0],0)/Math.max(1,ch.mel.length);if(av>62)for(const n of ch.mel)n.m=n.m.map(x=>x-12);}}
  const c=ac();
  if(c){try{PLY.bus=c.createGain();PLY.bus.gain.value=1;PLY.bus.connect(MASTER);PLY.a0=c.currentTime+lead-Math.min(.25,c.outputLatency||c.baseLatency||0);
    let cast=null;if(con){try{cast=lvCast(con.p,con.L,con.ev,LIVE[id]).cast;const w=(cast.mel||[]).filter(x=>x.id)[0];if(w&&LV_TIM[w.r])PLY.tim=LV_TIM[w.r];}catch(e){cast=null;}}
    const dflt=v=>(LIVE[id].tim&&LIVE[id].tim[v])||(PLY.tim==='piano'?'piano':v==='bass'?'cello':'violin');
    for(const n of ch.acc){let tim=dflt(n.v),vol=n.vol*.5,x=1;
      if(cast&&cast[n.v]){const on=cast[n.v].filter(w=>w.id);if(!on.length)continue;x=on.reduce((a,w)=>a+w.x,0)/on.length;tim=LV_TIM[on[0].r]||tim;vol=n.vol*.7;}
      const bad=Math.random()<(1-x)*(1-x)*.2,dt=(Math.random()*2-1)*(1-x)*.04;
      for(const p of n.m)lvTone(PLY.bus,Math.max(c.currentTime,PLY.a0+n.t+dt),p+(bad?pick([-1,1,2]):0),n.d,tim,vol);}
    for(const n of ch.mel)if(!n.me)for(const p of n.m)lvTone(PLY.bus,PLY.a0+n.t,p,n.d,PLY.tim,n.vol*.55);
    for(let i=0;i<3;i++)lvTone(PLY.bus,PLY.a0-lead+.3+i*.6,84,.08,'piano',.5);}catch(e){PLY.bus=null;}}
  const fit=()=>{const dpr=Math.min(2,window.devicePixelRatio||1),w=cv.clientWidth,h=cv.clientHeight;cv.width=w*dpr;cv.height=h*dpr;PLY.W=w;PLY.H=h;PLY.dpr=dpr;};fit();PLY.fit=fit;
  cv.addEventListener('pointerdown',e=>{e.preventDefault();const b=cv.getBoundingClientRect();plTap(Math.max(0,Math.min(3,Math.floor((e.clientX-b.left)/b.width*4))));});
  PLY.onKey=e=>{if(e.repeat)return;const i=PLAY_KEYS.indexOf(e.key.toLowerCase());if(i>=0){e.preventDefault();plTap(i);}else if(e.key==='Escape')plQuit();};
  document.addEventListener('keydown',PLY.onKey);
  PLY.onVis=()=>{if(document.hidden&&PLY&&!PLY.over)plQuit();};document.addEventListener('visibilitychange',PLY.onVis);
  r.querySelector('#plQ').onclick=plQuit;
  PLY.raf=requestAnimationFrame(plFrame);
}
const plNow=()=>performance.now()/1000-PLY.t0;
function plQuit(){if(PLY&&PLY.con){plStop();const r=document.getElementById('play');if(r)r.remove();PLY=null;}else plList();}
function plJudge(n,kind){
  n.hit=kind;const P_=PLY;
  if(kind==='m'){P_.nm++;P_.combo=0;P_.fev=Math.max(0,P_.fev-12);P_.fever=false;}
  else{if(kind==='p')P_.np++;else P_.ng++;P_.combo++;P_.maxc=Math.max(P_.maxc,P_.combo);
    const up=100/Math.max(6,P_.ch.mine.length*.45);P_.fev=Math.min(100,P_.fev+(kind==='p'?up:up/2));if(P_.fev>=100&&!P_.fever){P_.fever=true;P_.fx.push({k:'txt',s:'BRAVO!',t:performance.now(),lane:-1});}
    P_.score+=plPts(kind,P_.combo,P_.fever,n.x2);
    const el=document.getElementById('plScore');if(el)el.textContent=P_.score.toLocaleString();}
  P_.fx.push({k:'txt',s:kind==='p'?'PERFECT':kind==='g'?'GOOD':'MISS',t:performance.now(),lane:n.lane,c:kind});
  if(kind!=='m')P_.fx.push({k:'ring',t:performance.now(),lane:n.lane});
  plDuBar();
  const f=document.getElementById('plFev');if(f){f.style.width=P_.fev+'%';f.parentNode.classList.toggle('on',P_.fever);}
}
function plDuBar(){const P_=PLY;if(!P_||!P_.duel)return;const el=document.getElementById('plDu');if(el)el.style.width=(P_.score+P_.rs?P_.score/(P_.score+P_.rs)*100:50)+'%';}
function plBan(s){PLY.fx.push({k:'ban',s,t:performance.now(),life:2200});}
/* 相手も同じ音符を弾く。見せ場の入りと、マルシャンの逃げ出しもここで */
function plRival(t){
  const P_=PLY,d=P_.duel,ch=P_.ch;
  if(d.ghost){const N=ch.mine.length;let k=0;for(const n of ch.mine){if(n.t>t)break;k++;}P_.rs=Math.round(d.score*Math.pow(N?k/N:1,1.15));plDuBar();return;}
  if(P_.gst===0&&t>=ch.w0-1.4){P_.gst=1;if(d.g!=='flee')plBan('見せ場：'+d.gn+'（得点2倍）');}
  if(P_.gst===1&&t>=ch.w0){P_.gst=2;if(d.g==='flee'){if(P_.score>P_.rs){P_.fled=true;plBan(d.rv+'は馬車で逃げ出した！');}else plBan(d.rv+'は居座った。追い上げろ');}}
  if(P_.gst===2&&t>=ch.w1){P_.gst=3;if(d.g!=='flee')plBan('見せ場、ここまで');}
  for(const n of ch.mine){if(n.rv)continue;if(n.t>t)break;n.rv=1;if(P_.fled)continue;
    const u=Math.random(),k=u<P_.rp?'p':u<P_.rp+(1-P_.rp)*.6?'g':'m';
    if(k==='m')P_.rc=0;else{P_.rc++;P_.rs+=plPts(k,P_.rc,false,n.x2);}}
  plDuBar();
}
function plHit2(n,side,kind){
  const P_=PLY,q=P_.pp[side],lane=side*2+n.l2;n.h[side]=kind;
  if(kind==='m'){q.nm++;q.combo=0;}else{if(kind==='p')q.np++;else q.ng++;q.combo++;q.maxc=Math.max(q.maxc,q.combo);q.score+=plPts(kind,q.combo,false,false);
    const el=document.getElementById('plS'+side);if(el)el.textContent=q.score.toLocaleString();
    if(P_.bus&&AC){try{for(const p of n.m)lvTone(P_.bus,AC.currentTime,p-(side?12:0),n.d,P_.tim,n.vol*.75);}catch(e){}}
    P_.fx.push({k:'ring',t:performance.now(),lane});}
  P_.fx.push({k:'txt',s:kind==='p'?'PERFECT':kind==='g'?'GOOD':'MISS',t:performance.now(),lane,c:kind});
}
function plTap2(lane){
  const P_=PLY,side=lane>>1,l2=lane&1,t=plNow()-P_.off;let best=null;
  for(const n of P_.ch.mine){if(n.h[side]||n.l2!==l2)continue;const dt=Math.abs(n.t-t);if(dt<=PLAY_WIN.g&&(!best||dt<Math.abs(best.t-t)))best=n;if(n.t-t>PLAY_WIN.g)break;}
  if(best)plHit2(best,side,Math.abs(best.t-t)<=PLAY_WIN.p?'p':'g');
}
function plFrame2(t){
  const P_=PLY,au=window.PLAY_AUTO;
  for(const n of P_.ch.mine){if(n.h[0]&&n.h[1])continue;if(n.t>t+.3)break;
    for(const side of [0,1]){if(n.h[side])continue;
      if(au&&(side===0||au===1)&&t>=n.t){P_.flash[side*2+n.l2]=performance.now();plHit2(n,side,'p');}
      else if(t-P_.off>n.t+PLAY_WIN.g)plHit2(n,side,'m');}}
}
function plTap(lane){
  if(!PLY||PLY.over)return;PLY.flash[lane]=performance.now();if(PLY.two){plTap2(lane);return;}const t=plNow()-PLY.off;let best=null;
  for(const n of PLY.ch.mine){if(n.hit||n.lane!==lane)continue;const dt=Math.abs(n.t-t);if(dt<=PLAY_WIN.g&&(!best||dt<Math.abs(best.t-t)))best=n;if(n.t-t>PLAY_WIN.g)break;}
  if(!best)return;
  if(PLY.bus&&AC){try{for(const p of best.m)lvTone(PLY.bus,AC.currentTime,p,best.d,PLY.tim,best.vol);}catch(e){}}
  PLY.dts.push(t-best.t);
  plJudge(best,Math.abs(best.t-t)<=PLAY_WIN.p?'p':'g');
}
function plFrame(){
  const P_=PLY;if(!P_||P_.over)return;const t=plNow(),ch=P_.ch;
  if(P_.cv.clientWidth!==P_.W||P_.cv.clientHeight!==P_.H)P_.fit();
  if(P_.two)plFrame2(t);else for(const n of ch.mine){if(n.hit)continue;
    if(window.PLAY_AUTO&&t>=n.t){if(P_.bus&&AC){try{for(const p of n.m)lvTone(P_.bus,AC.currentTime,p,n.d,P_.tim,n.vol);}catch(e){}}P_.flash[n.lane]=performance.now();plJudge(n,'p');}
    else if(t-P_.off>n.t+PLAY_WIN.g)plJudge(n,'m');else if(n.t>t+.3)break;}
  if(P_.duel)plRival(t);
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
  const inG=P_.duel&&P_.gst===2&&P_.duel.g!=='flee';if(inG){x.strokeStyle='rgba(255,233,168,.8)';x.lineWidth=3;x.strokeRect(1.5,1.5,W-3,hy-3);}
  for(const n of P_.ch.mel){const y=hy-(n.t-t)*sp*(n.sp||1);if(y<-60){if(n.t-t>3)break;continue;}if(y>H+40)continue;if(n.late&&y<hy*.52)continue;
    if(!n.me){if(y<hy){x.fillStyle='rgba(255,255,255,.22)';x.beginPath();x.arc(W/2+((Math.max(...n.m)%7)-3)*lw*.22,y,3,0,7);x.fill();}continue;}
    for(const [ln,hs] of (P_.two?[[n.l2,n.h[0]],[2+n.l2,n.h[1]]]:[[n.lane,n.hit]])){
    if(hs&&hs!=='m')continue;
    const cx=ln*lw+lw/2,w=lw*.8,tl=Math.min(n.d*sp*.8,70);
    x.globalAlpha=hs==='m'?.25:1;
    if(tl>26){x.fillStyle=PLAY_COL[ln];x.globalAlpha*=.35;plRR(x,cx-w*.16,y-tl,w*.32,tl,6);x.fill();x.globalAlpha=hs==='m'?.25:1;}
    x.fillStyle=PLAY_COL[ln];x.shadowColor=PLAY_COL[ln];x.shadowBlur=P_.fever?18:8;plRR(x,cx-w/2,y-11,w,22,11);x.fill();x.shadowBlur=0;
    x.fillStyle='rgba(255,255,255,.75)';plRR(x,cx-w/2+6,y-7,w-12,5,3);x.fill();if(n.x2){x.strokeStyle='#fff';x.lineWidth=2;plRR(x,cx-w/2,y-11,w,22,11);x.stroke();}x.globalAlpha=1;}}
  if(P_.two){x.fillStyle='rgba(255,255,255,.5)';x.fillRect(W/2-1.5,0,3,H);}
  if(P_.xmas){x.fillStyle='rgba(255,255,255,.75)';for(let i=0;i<46;i++){const sy=((nowp/1000*(18+i%7*6)+i*61)%(hy+20))-10,sx=((i*97.3)%W)+Math.sin(nowp/900+i)*8;x.beginPath();x.arc(sx,sy,1+(i%3)*.7,0,7);x.fill();}}
  if(t<0){x.fillStyle='#f0d58a';x.font='bold 64px serif';x.textAlign='center';x.fillText(Math.max(1,Math.ceil(-t/.8)),W/2,hy*.45);x.font='14px sans-serif';x.fillStyle='#f5e6c0';x.fillText(P_.duel?P_.duel.rv+P_.duel.say:P_.two?'ふたりとも、線に重なった瞬間に自分の側の列を叩く':'線に重なった瞬間に、その列を叩く',W/2,hy*.45+34,W-16);}
  P_.fx=P_.fx.filter(f=>nowp-f.t<(f.life||600));
  for(const f of P_.fx){const u=(nowp-f.t)/(f.life||600);
    if(f.k==='ban'){x.globalAlpha=Math.min(1,(1-u)*4);x.fillStyle='rgba(20,12,8,.88)';x.fillRect(0,hy*.2-24,W,40);x.fillStyle='#ffe9a8';x.font='bold 17px serif';x.textAlign='center';x.fillText(f.s,W/2,hy*.2+2,W-16);x.globalAlpha=1;continue;}
    if(f.k==='ring'){x.strokeStyle=PLAY_COL[f.lane];x.globalAlpha=1-u;x.lineWidth=4;x.beginPath();x.arc(f.lane*lw+lw/2,hy,14+u*46,0,7);x.stroke();x.globalAlpha=1;}
    else{x.globalAlpha=1-u;x.textAlign='center';if(f.lane<0){x.fillStyle='#ffe9a8';x.font='bold 44px serif';x.fillText(f.s,W/2,hy*.3-u*20);}
      else{x.fillStyle=f.c==='p'?'#ffe9a8':f.c==='g'?'#bfe8c0':'#f09090';x.font='bold 15px sans-serif';x.fillText(f.s,f.lane*lw+lw/2,hy-34-u*26);}x.globalAlpha=1;}}
}
const PLAY_LINES=['','「まだ譜面と相談している」','「旋律は聴き取れた」','「堅実に弾き通した」','「客席から溜め息がもれた」','「この指は、この曲のためにある」'];
function plEnd(){
  const P_=PLY;if(!P_||P_.over)return;P_.over=true;cancelAnimationFrame(P_.raf);document.removeEventListener('keydown',P_.onKey);document.removeEventListener('visibilitychange',P_.onVis);
  const N=P_.ch.mine.length,acc=N?(P_.np+P_.ng*.6)/N:0,st=acc>=.95?5:acc>=.85?4:acc>=.7?3:acc>=.5?2:1,fc=P_.nm===0;
  if(P_.two){plTwoEnd();return;}
  if(P_.con){plConEnd(st,fc);return;}
  if(P_.duel&&P_.duel.ghost){plGhostEnd(st,fc);return;}
  if(P_.duel){plDuelEnd(st,fc);return;}
  const o=plLoad(),a0=plAchSet(o),tot0=plTotal(o),b=o.best[P_.id]=o.best[P_.id]||{},old=b[P_.dk],rec=!old||P_.score>old.s;
  b[P_.dk]={s:Math.max(P_.score,old?old.s:0),st:Math.max(st,old?old.st:0),fc:fc||(old&&old.fc)||false};
  let streakUp=0;
  if(P_.daily){const day=plToday();if(o.daily.last!==day){o.daily.streak=(o.daily.last===plYesterday()?(o.daily.streak||0):0)+1;o.daily.last=day;streakUp=o.daily.streak;o.daily.max=Math.max(o.daily.max||0,o.daily.streak);}}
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
   ${plAchNew(a0,o)}
   ${plOffHtml(P_)}
   <button class="btn gold" id="plAgain">もう一度弾く</button>
   ${next?`<button class="btn" id="plNext">次の曲：${PLAY_META[next].w}</button>`:''}
   <button class="btn dare" id="plDare">⚔ この点で挑戦状を送る<small>リンクを受け取った人は、同じ曲であなたの点と競う</small></button>
   <button class="btn" id="plCard">🖼 演奏証明カードを作る</button>
   <button class="btn" id="plBack">曲を選ぶ</button><button class="btn" id="plShare">結果を共有する</button><div id="plDareBox"></div></div>`;
  const id=P_.id,dk=P_.dk;
  r.querySelector('#plAgain').onclick=()=>plStart(id,dk,false);
  plOffBind(r,P_);
  const nb=r.querySelector('#plNext');if(nb)nb.onclick=()=>plStart(next,dk,false);
  const res={id:P_.id,dk:P_.dk,score:P_.score,st,fc,inst:P_.inst};
  r.querySelector('#plDare').onclick=()=>plDare(res);r.querySelector('#plCard').onclick=()=>plCard(res);
  r.querySelector('#plBack').onclick=plList;
  r.querySelector('#plShare').onclick=e=>{const url=location.href.split('#')[0].split('?')[0],txt=`『協奏の嵐』で ${P_.m.by}「${P_.m.w}」を弾いた ${plStars(st)} ${P_.score.toLocaleString()}点（${df.n}） ${url}`;
    try{if(navigator.share){navigator.share({text:txt}).catch(()=>{});return;}navigator.clipboard.writeText(txt).then(()=>{e.target.textContent='コピーしました';});}catch(_){}};
  if(P_.bus&&AC&&st>=3){try{const k=(P_.ch.mel[P_.ch.mel.length-1]||{m:[72]}).m[0];for(let i=0;i<st;i++)lvTone(P_.bus,AC.currentTime+.15+i*.12,k+[0,4,7,12,16][i],.5,'piano',.5);}catch(e){}}
}
function plTwoEnd(){
  const P_=PLY,[a,b]=P_.pp,w=a.score===b.score?-1:a.score>b.score?0:1,o=plLoad(),a0=plAchSet(o),df=PLAY_DIFF.find(x=>x.k===P_.dk),r=plRoot();
  o.two=(o.two||0)+1;plSave(o);
  const col=(q,nm,cls)=>`<span class="${cls}"><small>${nm}</small><b>${q.score.toLocaleString()}</b><em>PERFECT ${q.np}・MISS ${q.nm}<br>最大コンボ ${q.maxc}</em></span>`;
  r.innerHTML=`<div class="plwrap plres"><div class="plrt"><small>ふたりで対決・${df.n}</small><b>${P_.m.w}</b></div>
   <div class="plrs two">${w<0?'引き分け':w===0?'左のひとの勝ち':'右のひとの勝ち'}</div>
   <div class="plrl">${w<0?'ぴったり同じ点。もう一曲、どうぞ':Math.abs(a.score-b.score)<600?'わずかの差だった。もう一度やれば分からない':'見事な勝ちっぷり。負けたほうは難しさを変えて、もう一度'}</div>
   <div class="plvsn two">${col(a,'左のひと','a')}<i>—</i>${col(b,'右のひと','b')}</div>
   ${plAchNew(a0,o)}
   <button class="btn gold" id="plAgain">もう一度、同じ曲で</button><button class="btn" id="plBack">曲を選ぶ</button></div>`;
  const id=P_.id,dk=P_.dk;r.querySelector('#plAgain').onclick=()=>plStart(id,dk,false,null,null,true);r.querySelector('#plBack').onclick=plList;
  if(P_.bus&&AC){try{for(let j=0;j<4;j++)lvTone(P_.bus,AC.currentTime+.15+j*.12,72+[0,4,7,12][j],.5,'piano',.5);}catch(e){}}
}
/* 叩くタイミングの癖（早い／遅い）を見せて、ワンタップで合わせられるようにする */
function plOffAvg(P_){if(P_.dts.length<8||window.PLAY_AUTO)return 0;const a=P_.dts.slice().sort((x,y)=>x-y);return Math.round(a[Math.floor(a.length/2)]*1000);}
function plOffHtml(P_){const a=plOffAvg(P_);if(Math.abs(a)<30)return'';
  return`<div class="plrx off">叩くタイミングが平均 <b>${Math.abs(a)}</b> ミリ秒 ${a>0?'遅い':'早い'}。音の遅れる機器（無線イヤホンなど）かもしれない<button class="btn" id="plOff">この分を自動で合わせる</button></div>`;}
function plOffBind(r,P_){const b=r.querySelector('#plOff');if(!b)return;b.onclick=()=>{const o=plLoad();o.off=Math.max(-250,Math.min(250,(o.off||0)+plOffAvg(P_)));plSave(o);b.textContent='合わせました';b.disabled=true;};}
/* ---------- 本編の演奏会を自分で弾く ---------- */
const PLAY_CONB={e:[-1,0,.3,.7,1.2],n:[-1,0,.4,1,1.7],h:[-1,0,.5,1.2,2]};
let PLAY_CB=null;
function plConEnd(st,fc){
  const P_=PLY,c=P_.con,b=PLAY_CONB[P_.dk][st-1]+(fc?.3:0),r=plRoot(),df=PLAY_DIFF.find(x=>x.k===P_.dk);
  const o=plLoad(),a0=plAchSet(o);o.con=o.con||{n:0,best:0};o.con.n++;o.con.best=Math.max(o.con.best,st);plSave(o);
  r.innerHTML=`<div class="plwrap plres"><div class="plrt"><small>本番・${df.n}</small><b>${c.p.t}</b></div>
   <div class="plrs">${plStars(st)}</div><div class="plrl">${PLAY_LINES[st]}</div>
   <div class="plrn">今夜の評判 <b>${b>=0?'+':''}${b.toFixed(1)}</b></div>
   <div class="plrc"><span>PERFECT <b>${P_.np}</b></span><span>GOOD <b>${P_.ng}</b></span><span>MISS <b>${P_.nm}</b></span><span>最大コンボ <b>${P_.maxc}</b></span></div>
   ${fc?'<div class="plrx">👑 一音も落とさなかった（+0.3）</div>':''}
   ${plAchNew(a0,o)}
   ${plOffHtml(P_)}
   <button class="btn gold" id="plGoOn">客席の反応を見る</button></div>`;
  plOffBind(r,P_);
  r.querySelector('#plGoOn').onclick=()=>{plStop();r.remove();PLY=null;PLAY_CB={p:c.p,b,st,note:`あなたが自分で弾いた：${plStars(st)}（${b>=0?'+':''}${b.toFixed(1)}）`};
    const fl=G.flags,was=fl.liveOff;fl.liveOff=true;try{perform();}finally{fl.liveOff=was;}};
}
const plB64=t=>btoa(unescape(encodeURIComponent(t))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const plUnB64=t=>decodeURIComponent(escape(atob(t.replace(/-/g,'+').replace(/_/g,'/'))));
const plBaseUrl=()=>location.href.split('#')[0].split('?')[0].replace(/index\.html$/,'');
function plName(box,then){
  const o=plLoad();if(o.name){then(o.name);return;}
  box.innerHTML=`<div class="plrx name">挑戦状とカードに載せる名前<input id="plNm" maxlength="16" placeholder="名前（16文字まで）"><button class="btn gold" id="plNmOk">決める</button></div>`;
  const inp=box.querySelector('#plNm');inp.focus();
  box.querySelector('#plNmOk').onclick=()=>{const v=inp.value.trim().slice(0,16);if(!v)return;const q=plLoad();q.name=v;plSave(q);box.innerHTML='';then(v);};
}
function plDare(res){
  const box=document.getElementById('plDareBox');if(!box)return;
  plName(box,name=>{const m=PLAY_META[res.id],df=PLAY_DIFF.find(d=>d.k===res.dk);
    const url=plBaseUrl()+'?vs='+plB64(JSON.stringify({p:res.id,d:res.dk,s:res.score,n:name,i:res.inst}));
    const txt=`${name}からの挑戦状：${m.by}「${m.w}」${res.score.toLocaleString()}点（${df.n}）。この点を超えられますか？ ${url}`;
    {const q=plLoad();q.sent=(q.sent||0)+1;plSave(q);}
    box.innerHTML=`<div class="plrx dare"><b>挑戦状ができた</b><textarea readonly id="plDareT">${plEsc(txt)}</textarea><button class="btn gold" id="plDareGo">送る・コピーする</button></div>`;
    box.querySelector('#plDareGo').onclick=e=>{try{if(navigator.share){navigator.share({text:txt}).catch(()=>{});return;}navigator.clipboard.writeText(txt).then(()=>{e.target.textContent='コピーしました';});}catch(_){const ta=box.querySelector('#plDareT');ta.select();}};
    box.scrollIntoView({block:'nearest'});});
}
/* 挑戦状を受け取った側 */
function plVsOpen(q){
  let v=null;try{v=JSON.parse(plUnB64(q));}catch(e){}
  if(!v||!LIVE[v.p]||!PLAY_META[v.p]||!PLAY_DIFF.some(d=>d.k===v.d)||!(v.s>=0&&v.s<1e7))return false;
  const name=String(v.n||'').replace(/[<>&"'`]/g,'').trim().slice(0,16)||'？',score=Math.round(+v.s),m=PLAY_META[v.p],df=PLAY_DIFF.find(d=>d.k===v.d),r=plRoot();try{ac();}catch(e){}
  r.innerHTML=`<div class="plwrap plres plvs"><div class="plrt"><small>挑戦状が届いた</small><b>${plEsc(name)} <i>対</i> あなた</b></div>
   <div class="plvsq">${plEsc(name)}「${m.by}の ${m.w} で <b>${score.toLocaleString()}</b> 点を出した。超えられるかな」</div>
   <div class="plrx">曲は ${m.w}（${df.n}・${Math.round(plChart(v.p,9).len)}秒）。同じ譜面を弾いて、点の多いほうが勝ち</div>
   <div class="plrx">音符が線に重なった瞬間に、その列を叩く（PCは D・F・J・K）。音が出ます</div>
   <button class="btn gold" id="plGo">受けて立つ</button><button class="btn" id="plBack">やめておく</button></div>`;
  const g={ghost:true,id:'vs',me:'あなた',rv:name,score,g:null,say:'「この点を超えてみて」'};
  r.querySelector('#plGo').onclick=()=>plStart(v.p,v.d,false,g);r.querySelector('#plBack').onclick=plList;return true;
}
function plGhostEnd(st,fc){
  const P_=PLY,d=P_.duel,won=P_.score>d.score,df=PLAY_DIFF.find(x=>x.k===P_.dk),r=plRoot(),o=plLoad();
  const a0=plAchSet(o);o.vs=o.vs||{w:0,l:0};o.vs[won?'w':'l']++;plSave(o);
  r.innerHTML=`<div class="plwrap plres"><div class="plrt"><small>挑戦状・${P_.m.w}・${df.n}</small><b>あなた <i>対</i> ${plEsc(d.rv)}</b></div>
   <div class="plrs ${won?'':'lose'}">${won?'勝ち':'負け'}</div>
   <div class="plrl">${won?`${plEsc(d.rv)}の点を超えた。挑戦状を送り返そう`:`あと ${(d.score-P_.score+1).toLocaleString()} 点。もう一度やれば届く`}</div>
   <div class="plvsn"><span><small>あなた</small><b>${P_.score.toLocaleString()}</b></span><i>—</i><span><small>${plEsc(d.rv)}</small><b>${d.score.toLocaleString()}</b></span></div>
   <div class="plrc"><span>PERFECT <b>${P_.np}</b></span><span>GOOD <b>${P_.ng}</b></span><span>MISS <b>${P_.nm}</b></span><span>最大コンボ <b>${P_.maxc}</b></span></div>
   <div class="plrx">挑戦状の通算：${o.vs.w} 勝 ${o.vs.l} 敗</div>
   ${plAchNew(a0,o)}
   ${plOffHtml(P_)}
   <button class="btn${won?'':' gold'}" id="plAgain">${won?'もう一度弾く':'もう一度挑む'}</button>
   <button class="btn dare${won?' gold':''}" id="plDare">⚔ ${won?'この点で挑戦状を送り返す':'自分の点で挑戦状を送る'}</button>
   <button class="btn" id="plCard">🖼 演奏証明カードを作る</button>
   <button class="btn" id="plBack">ほかの曲も弾いてみる</button><div id="plDareBox"></div></div>`;
  const id=P_.id,dk=P_.dk,res={id,dk,score:P_.score,st,fc,inst:P_.inst};plOffBind(r,P_);
  r.querySelector('#plAgain').onclick=()=>plStart(id,dk,false,d);r.querySelector('#plDare').onclick=()=>plDare(res);
  r.querySelector('#plCard').onclick=()=>plCard(res);r.querySelector('#plBack').onclick=plList;
}
/* 演奏証明カード：正方形の画像にして、共有か保存 */
function plCard(res){
  const box=document.getElementById('plDareBox');if(!box)return;
  plName(box,name=>{const m=PLAY_META[res.id],df=PLAY_DIFF.find(d=>d.k===res.dk),cv=document.createElement('canvas');cv.width=cv.height=1080;const x=cv.getContext('2d');
    const g=x.createLinearGradient(0,0,1080,1080);g.addColorStop(0,'#1a0f0a');g.addColorStop(1,'#4a2c14');x.fillStyle=g;x.fillRect(0,0,1080,1080);
    x.strokeStyle='#cfa84f';x.lineWidth=6;x.strokeRect(36,36,1008,1008);x.lineWidth=2;x.strokeRect(54,54,972,972);
    x.textAlign='center';x.fillStyle='#f0d58a';x.font='italic 44px Georgia,serif';x.fillText('Concerto Storm',540,150);
    x.fillStyle='#f5e6c0';x.font='30px serif';x.fillText('演奏証明',540,205);
    x.fillStyle='#fff';let fs=78;x.font=`bold ${fs}px serif`;while(x.measureText(m.w).width>900&&fs>36){fs-=4;x.font=`bold ${fs}px serif`;}x.fillText(m.w,540,390);
    x.fillStyle='#f5e6c0';x.font='40px serif';x.fillText(m.by,540,460);
    x.fillStyle='#f0d58a';x.font='130px serif';x.fillText(plStars(res.st),540,640);
    x.fillStyle='#fff';x.font='bold 96px Georgia,serif';x.fillText(res.score.toLocaleString(),540,780);
    x.fillStyle='#f5e6c0';x.font='34px serif';x.fillText(`${df.n}${res.inst&&res.inst!=='auto'?'・'+plInstName(res.inst):''}${res.fc?'・👑':''}`,540,840);
    x.font='bold 46px serif';x.fillStyle='#f0d58a';x.fillText(name,540,915);x.font='26px serif';x.fillStyle='#f5e6c0';x.fillText(plRank(plLoad()),540,952);
    x.font='26px sans-serif';x.fillStyle='rgba(245,230,192,.75)';x.fillText(plToday()+'　'+plBaseUrl().replace(/^https?:\/\//,''),540,996);
    const fname=`concerto-storm_${res.id}.png`;
    box.innerHTML=`<div class="plrx dare"><b>演奏証明カード</b><img id="plCardI" alt=""><button class="btn gold" id="plCardGo">共有・保存する</button></div>`;
    box.querySelector('#plCardI').src=cv.toDataURL('image/png');
    box.querySelector('#plCardGo').onclick=()=>{cv.toBlob(b=>{if(!b)return;try{const f=new File([b],fname,{type:'image/png'});if(navigator.canShare&&navigator.canShare({files:[f]})){navigator.share({files:[f]}).catch(()=>{});return;}}catch(_){}
      const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=fname;document.body.appendChild(a);a.click();a.remove();},'image/png');};
    box.scrollIntoView({block:'nearest'});});
}
function plDuelEnd(st,fc){
  const P_=PLY,d=P_.duel,won=P_.score>P_.rs,o=plLoad(),a0=plAchSet(o),w=o.duel[d.id]=o.duel[d.id]||{},first=won&&!w[P_.dk];
  if(won)w[P_.dk]=true;plSave(o);
  const i=PLAY_DUELS.indexOf(d),next=won?PLAY_DUELS[i+1]:null,df=PLAY_DIFF.find(x=>x.k===P_.dk),all=won&&PLAY_DUELS.every(x=>(o.duel[x.id]||{})[P_.dk]),r=plRoot();
  r.innerHTML=`<div class="plwrap plres"><div class="plrt"><small>${d.y}年・${d.at}・${df.n}</small><b>${d.me} <i>対</i> ${d.rv}</b></div>
   <div class="plrs ${won?'':'lose'}">${won?'勝ち':'負け'}</div>
   <div class="plrl">${won?(P_.fled?`${d.rv}は逃げ、客席はあなたのものになった`:`客席は${d.me}を選んだ`):`今夜の客席は${d.rv}のものだった`}</div>
   <div class="plvsn"><span><small>${d.me}</small><b>${P_.score.toLocaleString()}</b></span><i>—</i><span><small>${d.rv}</small><b>${P_.rs.toLocaleString()}</b></span></div>
   <div class="plrc"><span>PERFECT <b>${P_.np}</b></span><span>GOOD <b>${P_.ng}</b></span><span>MISS <b>${P_.nm}</b></span><span>最大コンボ <b>${P_.maxc}</b></span></div>
   ${fc?'<div class="plrx">👑 一音も落とさなかった</div>':''}
   ${all&&first?`<div class="plrx new">🏆 すべての競演を制した（${df.n}）</div>`:''}
   ${plAchNew(a0,o)}
   <div class="plrx fact"><b>史実では</b>${d.fact}</div>
   ${next?`<button class="btn gold" id="plNext">次の競演：${next.y}年 ${next.me} 対 ${next.rv}</button>`:''}
   <button class="btn${next?'':' gold'}" id="plAgain">${won?'もう一度弾く':'もう一度挑む'}</button><button class="btn" id="plBack">戻る</button></div>`;
  const dk=P_.dk;r.querySelector('#plAgain').onclick=()=>plStart(d.piece,dk,false,d);
  const nb=r.querySelector('#plNext');if(nb)nb.onclick=()=>plDuel(next.id,dk);r.querySelector('#plBack').onclick=plList;
  if(P_.bus&&AC&&won){try{for(let j=0;j<4;j++)lvTone(P_.bus,AC.currentTime+.15+j*.12,72+[0,4,7,12][j],.5,'piano',.5);}catch(e){}}
}
/* ---------- タイトルの入口 ---------- */
const _titlePL=title;
title=function(){_titlePL();try{const box=document.querySelector('#main .title');if(!box||box.querySelector('#playBtn'))return;
  const at=box.querySelector('#firstBtn')||[...box.children].find(e=>e.classList.contains('staff'));if(!at)return;
  const o=plLoad(),tot=plTotal(o),b=document.createElement('button');b.className='btn playbtn';b.id='playBtn';
  b.innerHTML=`<span class="pb1">🎹 名曲を弾く</span><span class="pb2">落ちてくる音符を叩くと、その瞬間に旋律が鳴る。史実の競演に挑む「対決」つき</span><span class="pb3">${plSeason()?'🎄 聖夜の曲集':tot?`★ ${tot}`:'音が出ます'}</span>`;
  at.insertAdjacentElement('afterend',b);b.onclick=plOpen;
  if(!window._plVsDone){window._plVsDone=1;const q=new URLSearchParams(location.search).get('vs');if(q)setTimeout(()=>{try{plVsOpen(q);}catch(e){}},50);}}catch(e){}};
/* ---------- 本編とのつながり：弾き込んだ曲は少し有利 ---------- */
const plMastered=id=>{try{return !!LIVE[id]&&plBest(plLoad(),id)>=4;}catch(e){return false;}};
const _evalLineupPL=evalLineup;
evalLineup=function(p,L,opt){const r=_evalLineupPL(p,L,opt);
  try{if(r&&p&&typeof PR!=='undefined'&&PR&&PR.p===p&&PR.mode!=='boss'&&plMastered(p.id)){r.q+=.5;r.stars=r.q<13?1:r.q<17?2:r.q<21?3:r.q<25?4:5;r.notes.push('あなたが弾き込んだ曲（+0.5）');}
    if(r&&PLAY_CB&&PLAY_CB.p===p){r.q+=PLAY_CB.b;r.stars=r.q<13?1:r.q<17?2:r.q<21?3:r.q<25?4:5;r.notes.push(PLAY_CB.note);}}catch(e){}
  return r;};
const _programListPL=programList;
programList=function(){_programListPL();try{const list=[recitalPiece()].concat(SC.rep||[]);
  document.querySelectorAll('#scene [data-pi]').forEach(b=>{const p=list[+b.dataset.pi];if(p&&plMastered(p.id)){const s=document.createElement('span');s.className='lvbadge';s.textContent='🎹 弾き込んだ曲';const a=b.querySelector('.lvbadge')||b.querySelector('b');if(a)a.after(s);}});}catch(e){}};
const _concertResultPL=concertResult;
let _plNote=null;
concertResult=function(p,L,ev,fi){if(PLAY_CB){_plNote=`<div class="stx">🎹 ${PLAY_CB.note}</div>`;PLAY_CB=null;}return _concertResultPL(p,L,ev,fi);};
const _modalPL=modal;
modal=function(title,body,btns,cls){try{if(_plNote&&G&&title===paperOf(P().city)){body=body+_plNote;_plNote=null;}}catch(e){}return _modalPL(title,body,btns,cls);};
const _playMotifPL=playMotif;
playMotif=function(id,tim,delay){if(PLAY_CB)return 0;return _playMotifPL(id,tim,delay);};
/* 布陣の画面に「自分で弾いて本番」。あなたが舞台に乗っているときだけ */
const _lineupPL=lineup;
lineup=function(){_lineupPL();try{const p=PR.p,go=$('#go');if(!go||!p||!LIVE[p.id]||PR.mode==='boss')return;
  const on=PR.L.includes('you'),b=document.createElement('button');b.className='btn goplay';b.id='goPlay';
  b.innerHTML=`🎹 自分で弾いて本番<small>${on?'出来がそのまま今夜の評判になる（−1.0〜+2.3）。伴奏はいまの編成の音':'あなたが舞台に乗ると、自分で弾ける'}</small>`;
  b.disabled=!on||go.disabled||!soundOn;($('#chg')||go).insertAdjacentElement('afterend',b);
  b.onclick=()=>{const L=PR.L.slice(),ev=_evalLineupPL(p,L);ac();plStart(p.id,plLoad().diff||'e',false,null,{p,L,ev});};}catch(e){}};
