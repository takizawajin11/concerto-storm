"use strict";
/* 催促係。会話と結末は data.js、音楽と顔は music.js、音と共有は ../snd.js。
   リンク：?c=先生 でその先生から、?c=先生&d=言い訳番号 で「自分ならこう返す」から始まる（まだ開いていない先生でも） */
const $=s=>document.querySelector(s),KEY=U.key,PUB='https://takizawajin11.github.io/concerto-storm/pop/saisoku/'+U.dir;if(U.L)POP.L=U.L;
const KN=['violin','cello','flute','brass','timp','piano','snare'],HALF=['ovh','rollh','be2h','gymh','br1i','b147h'];
const kindOf=e=>e[3]===7?(e[2]<55?'cpz':'vpz'):e[3]===2&&e[2]<60?'cello':KN[e[3]];
/* 使いやすい形にする。ex＝言い訳の一覧（番号がリンクになるので、並べかえない） */
const node=a=>a.length===3?{o:a[0],m:a[1],e:a[2]}:{o:a[0],m:a[1],h:a[2],n:a[3],k:a[4].map(node)};
for(const m of MASTERS){m.k=m.t.map(node);m.ex=[m.m];const w=n=>{m.ex.push(n.m);(n.k||[]).forEach(w);};m.k.forEach(w);}
const M=id=>MASTERS.find(m=>m.id===id),TOTAL=MASTERS.reduce((s,m)=>s+m.ex.length,0);
/* ---------- 記録：x[先生]=見た言い訳の番号, e[先生]=結末の回数, n[先生]=催促の回数 ---------- */
function store(){const o=POP.load(KEY);o.x=o.x||{};o.e=o.e||{};o.n=o.n||{};o.op=o.op||{};return o;}
const got=(o,m)=>Object.keys(o.x[m.id]||{}).length,gotAll=o=>MASTERS.reduce((s,m)=>s+got(o,m),0),plays=o=>MASTERS.reduce((s,m)=>s+(o.n[m.id]||0),0);
const rank=n=>RANKS.filter(r=>n>=r[0]).pop()[1];
/* 次の先生は、前の先生から1度回収するか、3回催促すると開く */
const cleared=(o,m)=>{const e=o.e[m.id]||{};return!!(e.S||e.A)||(o.n[m.id]||0)>=3;};
const isOpen=(o,i)=>i===0||!!o.op[MASTERS[i].id]||cleared(o,MASTERS[i-1])&&isOpen(o,i-1);
const LINK=(()=>{const u=new URLSearchParams(location.search),m=M(u.get('c')||'');if(!m)return null;const d=u.get('d');return{m,d:/^\d{1,2}$/.test(d||'')&&+d<m.ex.length?+d:-1};})();
let S=null,BUS=null,ROLL=null;
/* 会話の間。画面をたたくと、待たずに進む */
let SKIP=null;const wait=ms=>new Promise(r=>{const t=setTimeout(go,window.POP_FAST?3:ms);function go(){clearTimeout(t);SKIP=null;r();}SKIP=go;}),flat=s=>s.replace(/　/g,' ');
/* ---------- チャット ---------- */
function add(cls,h){const d=document.createElement('div');d.className=cls;d.innerHTML=h;$('#log').appendChild(d);$('#log').scrollTop=1e6;return d;}
const av=m=>`<div class="av">${FACES[m.id]}</div>`,he=h=>add('r',av(S.m)+h),photo=(m,i)=>{const k=(PICAT[m.id]||{})[i];return k?PICS[k]:null;},mine=t=>add('r me',`<i></i><div class="m">${POP.esc(t)}</div>`);
function sheet(n){
  const L=y=>[0,1,2,3,4].map(i=>`<line x1="12" x2="308" y1="${y+i*10}" y2="${y+i*10}" stroke="#4b3b2c" stroke-width="1.2"/>`).join('');let s=L(30)+L(100);
  s+='<path d="M27 78c-6 2-9-6-3-8 5-1 7 4 4 7m1 1C36 70 27 46 27 34c0-9 4-15 7-13 4 4-2 14-9 20-8 7-10 12-7 18 4 8 17 6 17-2 0-7-10-9-12-2-1 3 1 5 3 6" fill="none" stroke="#2a1e14" stroke-width="2.4" stroke-linecap="round"/>';
  const one=(x,y)=>`<ellipse cx="${x}" cy="${y}" rx="7" ry="5.2" fill="#2a1e14" transform="rotate(-20 ${x} ${y})"/><line x1="${x+6.4}" x2="${x+6.4}" y1="${y-2}" y2="${y-31}" stroke="#2a1e14" stroke-width="2"/>`;
  if(n>=7)for(let r=0;r<2;r++)for(let i=0;i<14;i++)s+=one(58+i*18,[55,50,45,60,40,55,50][(i*3+r*2)%7]+r*70);else for(let i=0;i<n;i++)s+=one(74+i*30,55-i*5);
  return `<svg viewBox="0 0 320 160" role="img" aria-label="${U.sheet(n)}">${s}</svg>`;
}
async function say(txt,n){
  const me=S,m=me.m,d=he('<div class="m dots"><span></span><span></span><span></span></div>');$('#st').textContent=U.typing;await wait(Math.min(1900,700+txt.length*32));if(S!==me)return false;
  d.innerHTML=`${av(m)}<div class="m">${txt}</div>`;$('#st').textContent=U.online;POP.blip(0);
  const i=m.ex.indexOf(txt);if(i>=0){const o=store(),x=o.x[m.id]=o.x[m.id]||{};if(!x[i]){x[i]=1;me.nw++;POP.save(KEY,o);}}
  const ph=photo(m,i)||(n!=null?sheet(n):null);if(ph){await wait(550);if(S!==me)return false;he(`<div class="m pic">${ph}</div>`);}
  $('#log').scrollTop=1e6;return true;
}
function clock(h){const c=$('#cd'),m=S.m;c.textContent=typeof h==='number'?U.clock(m,h):h;c.classList.remove('b');void c.offsetWidth;c.classList.add('b');}
function choices(list){
  const a=$('#ans');a.innerHTML=`<p>${U.ask}</p>`;
  list.forEach(n=>{const b=document.createElement('button');b.className='o';b.textContent=n.o;b.onclick=()=>pickOne(n);a.appendChild(b);});$('#log').scrollTop=1e6;
}
async function read(t){const me=S,d=mine(t);POP.blip(1);await wait(520);if(S!==me)return false;d.querySelector('i').textContent=U.read;await wait(300);return S===me;}
async function pickOne(n){
  const me=S;$('#ans').innerHTML='<p>…</p>';if(!await read(n.o)||!await say(n.m,n.e?null:n.n))return;
  if(n.e){await wait(1300);if(S===me)ending(n);return;}
  await wait(350);if(S!==me)return;clock(n.h);choices(n.k);
}
function open(m){
  quiet();S={m,nw:0};$('#home').classList.add('hide');$('#zk').classList.add('hide');$('#log').innerHTML='';$('#ans').innerHTML='<p>…</p>';$('#nm').textContent=U.who(m);$('#st').textContent=U.online;
  S.snd=POP.start(['piano','violin','cello','flute']);add('sys',U.fic(m));
}
async function start(m){
  open(m);clock(m.h0);const me=S;await wait(300);if(S!==me)return;add('r me',`<i>${U.read}</i><div class="m">${m.you}</div>`);await wait(500);if(S!==me)return;
  if(await say(m.m,m.n))choices(m.k);
}
/* ---------- 音楽 ---------- */
function quiet(){if(ROLL){ROLL();ROLL=null;}if(BUS){POP.fade(BUS);BUS=null;}}
async function music(k){const me=S;await S.snd;if(S!==me||!POP.ac)return;quiet();BUS=POP.bus();ROLL=POP.roll(BUS,POP.ac.currentTime+.25,MUS[k],kindOf,1);}
/* ---------- 結末 ---------- */
function ending(n){
  const me=S,m=me.m,e=m.end[n.e],o=store(),was=MASTERS.map((x,i)=>isOpen(o,i));o.n[m.id]=(o.n[m.id]||0)+1;const ec=o.e[m.id]=o.e[m.id]||{};ec[n.e]=(ec[n.e]||0)+1;POP.save(KEY,o);
  const nw=MASTERS.findIndex((x,i)=>!was[i]&&isOpen(o,i));clock(e[0]);me.end=n;
  const c=add('end '+n.e,`<div class="t"><small>${U.end(n.e)}</small><h2>${e[1]}</h2><p>${e[2]}</p><div class="ex">${U.key1}<br><b>${U.q(flat(n.m))}</b></div><small>♪${e[4]}</small></div>`);
  if(nw>=0)add('new',U.late(MASTERS[nw]));
  music(e[3]);const idx=m.ex.indexOf(n.m),all=gotAll(o),nx=nw>=0?nw:MASTERS.findIndex((x,i)=>isOpen(o,i)&&!o.n[x.id]);
  $('#ans').innerHTML=`<p>${U.stat(got(o,m),m.ex.length,me.nw,Object.keys(ec).length,rank(all))}</p>
   ${nx>=0?`<button class="k y" id="nx">${U.goto(MASTERS[nx])}</button>`:''}<button class="k ${nx>=0?'':'y'}" id="ag">${U.again}</button>
   <button class="k" id="sh">${U.share}</button><div class="two"><button class="k g" id="op">${U.own}</button><button class="k g" id="hm">${U.list}</button></div>`;
  let card=null;chatCard(m,n.m,null,U.cardEnd(n.e,e[1])).then(b=>{card=b;});
  if(nx>=0)$('#nx').onclick=()=>start(MASTERS[nx]);$('#ag').onclick=()=>start(m);$('#hm').onclick=home;$('#op').onclick=()=>free(m,idx);
  $('#sh').onclick=ev=>POP.share(U.shEnd(m,flat(n.m))+`${PUB}?c=${m.id}`,ev.currentTarget,card,'saisoku-'+m.id);
  const top=()=>{if(S===me)$('#log').scrollTop=c.offsetTop-$('#log').offsetTop-8;};setTimeout(top,60);
}
/* ---------- 自分ならこう返す：お題は言い訳、返事は自由 ---------- */
function react(m,t){
  const ty=(U.types.find(x=>x[1].test(t))||[])[0]||([...t].length<=U.short?'s':'d'),a=m.re[ty];let h=0;for(const c of t)h=(h*31+c.codePointAt(0))>>>0;return a[h%a.length];
}
async function free(m,i){
  open(m);const me=S;clock(m.h0);$('#cd').textContent=U.free;add('sys',U.topic);const ex=m.ex[i];
  if(!await say(ex))return;
  $('#ans').innerHTML=`<p>${U.ask2}</p><form id="in"><input id="tx" maxlength="${U.max}" autocomplete="off" enterkeyhint="send" aria-label="${U.lab}" placeholder="${U.ph}"><button disabled>${U.send}</button></form><div class="two"><button class="k g" id="ot">${U.other}</button><button class="k g" id="hm">${U.list}</button></div>`;
  const t=$('#tx'),b=$('#in button');t.oninput=()=>{b.disabled=!t.value.trim();};$('#hm').onclick=home;$('#ot').onclick=()=>free(m,other(m,i));
  $('#in').onsubmit=async ev=>{ev.preventDefault();const v=t.value.trim().slice(0,U.max);if(!v)return;$('#ans').innerHTML='<p>…</p>';
    let card=null;chatCard(m,ex,v,U.own).then(x=>{card=x;});if(!await read(v)||!await say(react(m,v)))return;
    $('#ans').innerHTML=`<button class="k y" id="sh">${U.show}</button><button class="k" id="re">${U.rewrite}</button><div class="two"><button class="k g" id="ot">${U.other}</button><button class="k g" id="hm">${U.list}</button></div>`;
    $('#sh').onclick=e=>POP.share(U.shOwn(m,flat(ex),v)+`${PUB}?c=${m.id}&d=${i}`,e.currentTarget,card,'saisoku-reply');
    $('#re').onclick=()=>free(m,i);$('#ot').onclick=()=>free(m,other(m,i));$('#hm').onclick=home;};
}
/* 別のお題は、もう見た言い訳から（少なければ全部から） */
function other(m,i){const o=store(),x=Object.keys(o.x[m.id]||{}).map(Number).filter(k=>k!==i),a=x.length>=4?x:m.ex.map((_,k)=>k).filter(k=>k!==i);return a[Math.floor(Math.random()*a.length)];}
/* ---------- 言い訳、貸します：自分の締切を書くと、先生の言い訳が借りられる（先生は最初から全員） ---------- */
function rent(){
  quiet();S=null;const h=$('#home');h.className='one';h.classList.remove('hide');h.scrollTop=0;
  h.innerHTML=`<h1>${U.rent}</h1><p>${U.rentD}</p><form id="in"><input id="tx" maxlength="${U.dir?24:14}" autocomplete="off" enterkeyhint="go" aria-label="${U.rent}" placeholder="${U.rentP}"><button>${U.rentB}</button></form><div class="chips">${U.chips.map(c=>`<button type="button">${c}</button>`).join('')}</div><button class="k g" id="hm">${U.list}</button><p class="sm">${U.rentF}</p>`;
  $('#in').onsubmit=e=>{e.preventDefault();lend($('#tx').value.trim()||U.rentP);};h.querySelectorAll('.chips button').forEach(b=>b.onclick=()=>lend(b.textContent));$('#hm').onclick=home;
}
async function lend(x,m,prev){
  m=m||MASTERS[Math.floor(Math.random()*MASTERS.length)];let i;do i=Math.floor(Math.random()*m.rt.length);while(i===prev);
  open(m);const me=S;$('#cd').textContent=U.rent;$('#log').innerHTML='';add('sys',U.rentF);const fill=t=>{const y=t.replace(/\{x\}/g,()=>x);return U.dir?y[0].toUpperCase()+y.slice(1):y;},t=fill(m.rt[i]);
  if(!await say(POP.esc(t)))return;
  $('#ans').innerHTML=`<button class="k y" id="sh">${U.rentS}</button><button class="k" id="cp">${U.rentC}</button><div class="two"><button class="k g" id="r1">${U.rentN}</button><button class="k g" id="r2">${U.rentW}</button></div><div class="two"><button class="k g" id="r3">${U.rentX}</button><button class="k g" id="hm">${U.list}</button></div>`;
  let card=null;chatCard(m,t,null,x,U.barR).then(b=>{card=b;});$('#cp').onclick=e=>POP.copy(U.rentT(m,flat(t)),e.currentTarget);
  $('#sh').onclick=e=>POP.share(U.rentSh(m,flat(t))+PUB+'?rent=1',e.currentTarget,card,'saisoku-rent');$('#r1').onclick=()=>lend(x,m,i);$('#r2').onclick=()=>{let k;do k=MASTERS[Math.floor(Math.random()*MASTERS.length)];while(k===m);lend(x,k);};$('#r3').onclick=rent;$('#hm').onclick=home;
}
/* ---------- 図鑑と一覧 ---------- */
function zukan(m){
  const o=store(),z=$('#zk'),x=o.x[m.id]||{},e=o.e[m.id]||{};z.classList.remove('hide');
  z.innerHTML=`<h2>${U.zk}</h2><p class="sm">${U.zk2(gotAll(o),TOTAL,rank(gotAll(o)))}</p><div class="tabs">${MASTERS.map((k,i)=>isOpen(o,i)?`<button data-i="${i}"${k===m?' class="on"':''}>${k.name}</button>`:'').join('')}</div>
   <h3>${U.ends} ${Object.keys(e).length} / 4</h3><ul>${['S','A','B','C'].map(k=>`<li class="${e[k]?'':'n'}">${e[k]?`${KIND_END[k]}${U.sep}${m.end[k][1]}${U.times(e[k])}`:k==='S'?U.hidS:U.hid}</li>`).join('')}</ul>
   <h3>${U.exs} ${got(o,m)} / ${m.ex.length}</h3><ul>${m.ex.map((t,i)=>`<li class="${x[i]?'':'n'}">${x[i]?U.q(t):U.hidQ}</li>`).join('')}</ul><button class="k" id="zc">${U.close}</button>`;
  z.scrollTop=0;$('#zc').onclick=()=>z.classList.add('hide');z.querySelectorAll('.tabs button').forEach(b=>b.onclick=()=>zukan(MASTERS[+b.dataset.i]));
}
function home(){
  quiet();S=null;const o=store(),n=plays(o),h=$('#home'),T=U.h1;h.classList.remove('hide');$('#zk').classList.add('hide');h.scrollTop=0;
  const note=m=>`<p class="sm">${U.note(m)}</p>`,oth=`<a href="${POP.base}hakushu/${U.dir}">${U.oth}</a><a href="${POP.base}saisoku/${U.dir?'':'en/'}" lang="${U.dir?'ja':'en'}">${U.dir?'日本語版':'English version'}</a>`,rb=`<button class="k g" id="rn">${U.rent}</button>`;
  if(!n){const m=LINK?LINK.m:MASTERS[0];h.className='one';h.innerHTML=`<h1>${T}</h1><p>${m===MASTERS[0]?U.l0:U.l1(m)}</p><button class="k y" id="go">${U.go}</button>${rb}${note(m)}${oth}`;$('#go').onclick=()=>start(m);$('#rn').onclick=()=>rent();return;}
  const all=gotAll(o),nx=MASTERS.findIndex((m,i)=>isOpen(o,i)&&!cleared(o,m)),ss=MASTERS.filter(m=>(o.e[m.id]||{}).S).length;h.className='many';
  h.innerHTML=`<h1>${U.h2}</h1><div class="rk"><b>${rank(all)}</b><br>${U.rk(all,TOTAL,ss,MASTERS.length)}</div><div class="ms">${MASTERS.map((m,i)=>{const op=isOpen(o,i),e=o.e[m.id]||{};return`<button class="mr${i===nx?' nx':''}" data-i="${i}"${op?'':' disabled'}>${av(m)}<span><b>${op?U.who(m):U.lock}</b><small>${op?m.pitch:U.lockD}</small></span>${op?`<span class="pc">${got(o,m)} / ${m.ex.length}<br>${e.S?U.hist:''}</span>`:''}</button>`;}).join('')}</div>
   <button class="k" id="op">${U.ownL}</button>${rb.replace('k g','k')}<button class="k g" id="z0">${U.zkL}</button><p class="sm">${U.foot}</p>${oth}`;$('#rn').onclick=()=>rent();
  h.querySelectorAll('.mr').forEach(b=>b.onclick=()=>start(MASTERS[+b.dataset.i]));$('#z0').onclick=()=>zukan(MASTERS[0]);
  $('#op').onclick=()=>{const a=MASTERS.filter((m,i)=>isOpen(o,i)),m=a[Math.floor(Math.random()*a.length)];free(m,other(m,-1));};
}
/* ---------- 見せる画像：言い訳と、返事（なければ「？」） ---------- */
const FONT=U.font;
async function chatCard(m,ex,re,tag,bar){
  const c=POP.canvas(),x=c.getContext('2d'),rr=(a,b,w,h,r)=>{x.beginPath();x.roundRect?x.roundRect(a,b,w,h,r):x.rect(a,b,w,h);x.fill();};
  x.fillStyle='#d9e4ea';x.fillRect(0,0,1200,630);x.fillStyle='#2c3b46';x.fillRect(0,0,1200,92);x.fillStyle='#fff';x.font='900 38px '+FONT;x.fillText(U.who(m),40,59);
  x.font='700 23px '+FONT;x.textAlign='right';x.fillText(tag,1160,57,700);x.textAlign='left';
  const im=await POP.svgImg(FACES[m.id].replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="400" height="480" '));if(im){x.save();x.beginPath();x.arc(112,222,72,0,7);x.fillStyle='#fff';x.fill();x.clip();x.drawImage(im,12,118,200,240);x.restore();}
  const big=bar&&ex!==m.m,F=big?60:44,Z=big?80:60;/* 貸し出しの画像は、言い訳を大きく */
  const bub=(t,y,mine)=>{x.font=`800 ${F}px ${FONT}`;const w=x.measureText(t).width+4,LW=big?880:800,n=Math.min(4,Math.ceil(w/LW+(w>LW?.08:0))),W=(n>1?LW+12:w)+60,X=mine?1160-W:206,H=n*Z+44;x.fillStyle=mine?'#8fd672':'#fff';rr(X,y,W,H,34);x.fillStyle='#1b1613';POP.wrap(x,t,X+30,y+Z+6,LW+8,Z,4);return y+H;};
  const y=bub(flat(ex),138,false);const ph=re?null:photo(m,m.ex.indexOf(ex))||(bar&&ex===m.m?sheet(m.n):null);if(ph&&y<262){const g=await POP.svgImg(ph.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="'+(ph.includes('0 320 200')?800:640)+'" '));if(g){const H=y<250?232:220,w=ph.includes('0 320 200')?336:420;x.fillStyle='#fff';rr(206,y+20,w+24,H+2,28);x.save();x.beginPath();x.roundRect?x.roundRect(218,y+32,w,H-22,16):x.rect(218,y+32,w,H-22);x.clip();x.fillStyle='#f6ecd4';x.fillRect(218,y+32,w,H-22);x.drawImage(g,218,y+32,w,w*(ph.includes('0 320 200')?.625:.5));x.restore();}}
  if(!bar)bub(re||U.none,Math.max(y+34,300),true);
  x.fillStyle='#d63b2f';rr(40,520,1120,80,40);x.fillStyle='#fff';x.font='900 38px '+FONT;x.textAlign='center';x.fillText(bar||(re?U.bar1:U.bar0),600,574,1080);
  return POP.blob(c);
}
POP.warm(['piano','violin','cello']);
$('#log').addEventListener('click',()=>{if(SKIP)SKIP();});
/* 文字を打つとき、キーボードに隠れないように */
if(window.visualViewport){const f=()=>{const v=visualViewport,on=document.activeElement&&document.activeElement.id==='tx'&&v.height<innerHeight-120;$('#app').style.height=on?v.height+'px':'';if(on){scrollTo(0,0);$('#log').scrollTop=1e6;}};visualViewport.addEventListener('resize',f);document.addEventListener('focusout',()=>setTimeout(f,60));}
$('#bk').onclick=home;$('#bk').setAttribute('aria-label',U.back);
document.addEventListener('visibilitychange',()=>{if(document.hidden)quiet();});
home();
/* 友だちからのリンク */
if(LINK){const o=store();o.op[LINK.m.id]=1;POP.save(KEY,o);if(LINK.d>=0)free(LINK.m,LINK.d);else home();}
else if(new URLSearchParams(location.search).get('rent'))rent();
