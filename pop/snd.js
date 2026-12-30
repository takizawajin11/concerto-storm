/* pop/ の小品で共通の音。真面目版の snd/ の楽器音を借りる（真面目版のプログラムには触らない） */
const POP={ac:null,out:null,buf:{},ready:null};
POP.SMP={violin:[.42,'A3 A4 A5 A6 C4 C5 C6 E4 E5 E6 G3 G4 G5 G6'],cello:[.55,'A2 A3 A4 C2 C3 C4 C5 Ds2 Ds3 Ds4 Fs3 Fs4'],piano:[.55,'A2 A3 A4 A5 C2 C3 C4 C5 C6 Ds3 Ds4 Ds5 Fs3 Fs4 Fs5'],flute:[.42,'A4 A5 C4 C5 C6 E4 E5 E6']};
POP.n2m=n=>{const r=n.match(/^([A-G])(s?)(\d)$/);return(+r[3]+1)*12+{C:0,D:2,E:4,F:5,G:7,A:9,B:11}[r[1]]+(r[2]?1:0);};
POP.start=function(insts){
  if(!POP.ac){const C=window.AudioContext||window.webkitAudioContext;if(!C)return Promise.resolve();POP.ac=new C();
    const c=POP.ac.createDynamicsCompressor();c.connect(POP.ac.destination);POP.out=POP.ac.createGain();POP.out.gain.value=.9;POP.out.connect(c);}
  if(POP.ac.state==='suspended')POP.ac.resume();
  const jobs=[];for(const k of insts){if(POP.buf[k])continue;POP.buf[k]=[];for(const n of POP.SMP[k][1].split(' '))
    jobs.push(fetch(`../../snd/${k}/${n}.mp3`).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer();}).then(b=>new Promise((a,z)=>POP.ac.decodeAudioData(b,a,z))).then(b=>POP.buf[k].push({m:POP.n2m(n),b})).catch(()=>{}));}
  return Promise.race([Promise.all(jobs),new Promise(r=>setTimeout(r,8000))]);
};
POP.bus=function(){const g=POP.ac.createGain();g.connect(POP.out);return g;};
POP.note=function(bus,t,m,d,k,vol){
  const ac=POP.ac,arr=POP.buf[k]||[],g=ac.createGain();g.connect(bus);let s=null;
  for(const x of arr)if(!s||Math.abs(x.m-m)<Math.abs(s.m-m))s=x;
  if(s){const n=ac.createBufferSource();n.buffer=s.b;n.playbackRate.value=Math.pow(2,(m-s.m)/12);const v=POP.SMP[k][0]*vol,L=k==='piano'?Math.max(d*2,.6):d;
    g.gain.setValueAtTime(v,t);g.gain.setValueAtTime(v,t+L*.85);g.gain.linearRampToValueAtTime(.0001,t+L+.1);n.connect(g);n.start(t);n.stop(t+L+.15);}
  else{const o=ac.createOscillator();o.type='triangle';o.frequency.value=440*Math.pow(2,(m-69)/12);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.12*vol,t+.02);g.gain.linearRampToValueAtTime(.0001,t+d+.05);o.connect(g);o.start(t);o.stop(t+d+.1);}
};
/* 拍手1回ぶん：短い雑音 */
POP.clap=function(bus,t,vol,f){
  const ac=POP.ac;if(!POP.nz){const b=POP.nz=ac.createBuffer(1,ac.sampleRate*.12,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.exp(-i/(ac.sampleRate*.014));}
  const n=ac.createBufferSource(),p=ac.createBiquadFilter(),g=ac.createGain();n.buffer=POP.nz;p.type='bandpass';p.frequency.value=f||1300;p.Q.value=.8;g.gain.value=vol;n.connect(p);p.connect(g);g.connect(bus);n.start(t);
};
POP.crowd=function(bus,t,sec,vol){const N=Math.round(sec*95);for(let i=0;i<N;i++){const u=Math.random()*sec,e=Math.min(1,u/.9)*Math.min(1,(sec-u)/1.6);POP.clap(bus,t+u,vol*(.25+Math.random()*.75)*e,800+Math.random()*1300);}};
POP.fade=function(bus,s){if(!bus)return;const t=POP.ac.currentTime;bus.gain.cancelScheduledValues(t);bus.gain.setTargetAtTime(0,t,s||.05);setTimeout(()=>{try{bus.disconnect();}catch(e){}},2500);};
POP.share=function(txt,btn){const done=()=>{const o=btn.textContent;btn.textContent='コピーしました';setTimeout(()=>btn.textContent=o,1600);};
  if(navigator.share){navigator.share({text:txt}).catch(()=>{});return;}
  if(navigator.clipboard)navigator.clipboard.writeText(txt).then(done).catch(()=>prompt('コピーして送ってください',txt));else prompt('コピーして送ってください',txt);};
POP.load=k=>{try{return JSON.parse(localStorage.getItem(k)||'{}');}catch(e){return{};}};
POP.save=(k,o)=>{try{localStorage.setItem(k,JSON.stringify(o));}catch(e){}};
