/* pop/ の小品で共通の音。真面目版の snd/ の楽器音を借りる（真面目版のプログラムには触らない） */
const POP={ac:null,out:null,buf:{},ready:null};
POP.base=document.currentScript.src.replace(/[^/]*$/,'');
POP.SMP={violin:[.42,'A3 A4 A5 A6 C4 C5 C6 E4 E5 E6 G3 G4 G5 G6'],cello:[.55,'A2 A3 A4 C2 C3 C4 C5 Ds2 Ds3 Ds4 Fs3 Fs4'],piano:[.55,'A2 A3 A4 A5 C2 C3 C4 C5 C6 Ds3 Ds4 Ds5 Fs3 Fs4 Fs5'],flute:[.42,'A4 A5 C4 C5 C6 E4 E5 E6']};
POP.n2m=n=>{const r=n.match(/^([A-G])(s?)(\d)$/);return(+r[3]+1)*12+{C:0,D:2,E:4,F:5,G:7,A:9,B:11}[r[1]]+(r[2]?1:0);};
POP.start=function(insts){
  if(!POP.ac){const C=window.AudioContext||window.webkitAudioContext;if(!C)return Promise.resolve();POP.ac=new C();
    const c=POP.ac.createDynamicsCompressor();c.connect(POP.ac.destination);POP.out=POP.ac.createGain();POP.out.gain.value=.9;POP.out.connect(c);}
  if(POP.ac.state==='suspended')POP.ac.resume();
  const jobs=[];for(const k of insts){if(POP.buf[k])continue;POP.buf[k]=[];for(const n of POP.SMP[k][1].split(' '))
    jobs.push(fetch(`${POP.base}../snd/${k}/${n}.mp3`).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer();}).then(b=>new Promise((a,z)=>POP.ac.decodeAudioData(b,a,z))).then(b=>POP.buf[k].push({m:POP.n2m(n),b})).catch(()=>{}));}
  return Promise.race([Promise.all(jobs),new Promise(r=>setTimeout(r,8000))]);
};
POP.bus=function(){const g=POP.ac.createGain();g.connect(POP.out);return g;};
POP.note=function(bus,t,m,d,k,vol){
  if(k==='timp')return POP.timp(bus,t,m,vol);if(k==='snare')return POP.clap(bus,t,.9*vol,2600);if(k==='brass')return POP.brass(bus,t,m,d,vol);
  const ac=POP.ac,arr=POP.buf[k]||[],g=ac.createGain();g.connect(bus);let s=null;
  for(const x of arr)if(!s||Math.abs(x.m-m)<Math.abs(s.m-m))s=x;
  if(s){const r=Math.pow(2,(m-s.m)/12),v=POP.SMP[k][0]*vol,L=k==='piano'?Math.max(d*2,.6):d;
    g.gain.setValueAtTime(v,t);g.gain.setValueAtTime(v,t+L*.85);g.gain.linearRampToValueAtTime(.0001,t+L+.1);
    /* 録音は2秒ほどで消えるので、長い音は弓を返すように重ねてつなぐ */
    const use=(s.b.duration-.45)/r,X=.22;let p=0,first=true;
    do{const n=ac.createBufferSource(),q=ac.createGain(),off=first?0:.35,len=first?use:use-.35/r,last=k==='piano'||p+len>=L+.1,a=t+p;n.buffer=s.b;n.playbackRate.value=r;
      if(!first){q.gain.setValueAtTime(.0001,a);q.gain.linearRampToValueAtTime(1,a+X);}
      if(!last){q.gain.setValueAtTime(1,a+Math.max(X,len-X));q.gain.linearRampToValueAtTime(.0001,a+len);}
      n.connect(q);q.connect(g);n.start(a,off);n.stop(last?t+L+.15:a+len+.02);if(last)break;p+=Math.max(.3,len-X);first=false;}while(p<L);}
  else{const o=ac.createOscillator();o.type='triangle';o.frequency.value=440*Math.pow(2,(m-69)/12);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.12*vol,t+.02);g.gain.linearRampToValueAtTime(.0001,t+d+.05);o.connect(g);o.start(t);o.stop(t+d+.1);}
};
/* 金管とティンパニは録音がないので合成（音色の下支え） */
POP.brass=function(bus,t,m,d,vol){const ac=POP.ac,o=ac.createOscillator(),f=ac.createBiquadFilter(),g=ac.createGain(),h=440*Math.pow(2,(m-69)/12),v=.075*vol;o.type='sawtooth';o.frequency.value=h;f.type='lowpass';f.frequency.setValueAtTime(h*1.5,t);f.frequency.linearRampToValueAtTime(Math.min(3200,h*5),t+.05);
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.03);g.gain.setValueAtTime(v,t+Math.max(.03,d*.85));g.gain.linearRampToValueAtTime(.0001,t+d+.07);o.connect(f);f.connect(g);g.connect(bus);o.start(t);o.stop(t+d+.1);};
POP.timp=function(bus,t,m,vol){const ac=POP.ac,o=ac.createOscillator(),g=ac.createGain(),h=440*Math.pow(2,(m-69)/12);o.frequency.setValueAtTime(h*1.06,t);o.frequency.exponentialRampToValueAtTime(h,t+.06);g.gain.setValueAtTime(.5*vol,t);g.gain.exponentialRampToValueAtTime(.001,t+.38);o.connect(g);g.connect(bus);o.start(t);o.stop(t+.4);POP.clap(bus,t,.12*vol,420);};
/* 長い譜面は少しずつ予約する。ev=[[開始ms,長さms,音,楽器,強さ]]、kinds=楽器番号→音。戻り値を呼ぶと止まる */
POP.roll=function(bus,t0,ev,kinds,vol){let i=0;const go=()=>{const lim=POP.ac.currentTime+1.6;while(i<ev.length&&t0+ev[i][0]/1000<lim){const e=ev[i++],k=kinds(e);POP.note(bus,Math.max(POP.ac.currentTime,t0+e[0]/1000),e[2],e[1]/1000,k,e[4]*vol);}if(i>=ev.length)clearInterval(h);};const h=setInterval(go,350);go();return()=>clearInterval(h);};
/* 拍手1回ぶん：短い雑音 */
POP.clap=function(bus,t,vol,f){
  const ac=POP.ac;if(!POP.nz){const b=POP.nz=ac.createBuffer(1,ac.sampleRate*.12,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.exp(-i/(ac.sampleRate*.014));}
  const n=ac.createBufferSource(),p=ac.createBiquadFilter(),g=ac.createGain();n.buffer=POP.nz;p.type='bandpass';p.frequency.value=f||1300;p.Q.value=.8;g.gain.value=vol;n.connect(p);p.connect(g);g.connect(bus);n.start(t);
};
POP.crowd=function(bus,t,sec,vol){const N=Math.round(sec*95);for(let i=0;i<N;i++){const u=Math.random()*sec,e=Math.min(1,u/.9)*Math.min(1,(sec-u)/1.6);POP.clap(bus,t+u,vol*(.25+Math.random()*.75)*e,800+Math.random()*1300);}};
POP.fade=function(bus,s){if(!bus)return;const t=POP.ac.currentTime;bus.gain.cancelScheduledValues(t);bus.gain.setTargetAtTime(0,t,s||.05);setTimeout(()=>{try{bus.disconnect();}catch(e){}},2500);};
/* ---- 見せる：文と画像。POP.L は文言（ことば別に上書きする） ---- */
POP.L={copied:'コピーしました',copy:'文をコピー',save:'画像を保存',close:'閉じる',paste:'コピーして送ってください',alt:'結果の画像'};
POP.copy=function(txt,btn){const done=()=>{const o=btn.textContent;btn.textContent=POP.L.copied;setTimeout(()=>btn.textContent=o,1600);};
  if(navigator.clipboard)navigator.clipboard.writeText(txt).then(done).catch(()=>prompt(POP.L.paste,txt));else prompt(POP.L.paste,txt);};
/* card は先に作っておいた Blob（なければ文だけ）。スマホは共有の画面、パソコンは画像と文の小窓 */
POP.share=function(txt,btn,card,name){
  const f=card&&window.File?new File([card],(name||'card')+'.png',{type:'image/png'}):null,touch=matchMedia('(pointer:coarse)').matches;
  if(f&&touch&&navigator.canShare&&navigator.canShare({files:[f]})){navigator.share({files:[f],text:txt}).catch(()=>{});return;}
  if(touch&&navigator.share){navigator.share({text:txt}).catch(()=>{});return;}
  if(!card){POP.copy(txt,btn);return;}
  const u=URL.createObjectURL(card),d=document.createElement('div');d.className='popsh';d.setAttribute('role','dialog');
  d.style.cssText='position:fixed;inset:0;z-index:50;background:rgba(0,0,0,.72);display:flex;flex-direction:column;gap:12px;align-items:center;justify-content:center;padding:20px';
  const im=new Image();im.src=u;im.alt=POP.L.alt;im.style.cssText='max-width:min(92vw,620px);border-radius:12px';d.appendChild(im);
  const B=(t,g)=>{const b=document.createElement('button');b.textContent=t;b.style.cssText='width:min(92vw,360px);border:0;border-radius:25px;padding:13px;font:800 16px sans-serif;font-family:inherit;background:#fff;color:#1b1613;cursor:pointer';b.onclick=()=>g(b);d.appendChild(b);return b;};
  const end=()=>{d.remove();URL.revokeObjectURL(u);if(btn)btn.focus();};
  B(POP.L.copy,b=>POP.copy(txt,b)).focus();B(POP.L.save,()=>{const a=document.createElement('a');a.href=u;a.download=(name||'card')+'.png';a.click();});B(POP.L.close,end);
  d.onclick=e=>{if(e.target===d)end();};d.onkeydown=e=>{if(e.key==='Escape')end();};document.body.appendChild(d);};
POP.canvas=function(){const c=document.createElement('canvas');c.width=1200;c.height=630;return c;};
POP.blob=c=>new Promise(r=>{try{c.toBlob(r,'image/png');}catch(e){r(null);}});
POP.svgImg=function(svg){return new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);});};
/* 折り返して書く。日本語は1字ずつ、欧文は語ごと。行数を返す */
POP.wrap=function(x,t,px,py,w,lh,max,re){const u=/[぀-ヿ一-鿿]/.test(t)?[...t]:(t.match(/\S+\s*/g)||[]),L=[];let l='';for(const c of u){if(x.measureText(l+c).width>w&&l&&!/^[、。」』）？！…]/.test(c)){L.push(l);l=c;}else l+=c;}if(l)L.push(l);
  if(!re&&L.length>1&&L.length<(max||9)+1&&x.measureText(l).width<w*.2)return POP.wrap(x,t,px,py,w*(L.length>2?.88:.76),lh,max,1);/* 最後の行に1字だけ残さない */
  if(max&&L.length>max){L.length=max;L[max-1]=L[max-1].replace(/.$/,'…');}L.forEach((s,i)=>x.fillText(s.trimEnd(),px,py+i*lh));return L.length;};
POP.esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
POP.load=k=>{try{return JSON.parse(localStorage.getItem(k)||'{}');}catch(e){return{};}};
POP.save=(k,o)=>{try{localStorage.setItem(k,JSON.stringify(o));}catch(e){}};
