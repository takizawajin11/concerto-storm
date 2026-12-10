/* =====================================================================
   生演奏・名曲を弾く の譜面を5曲足す（白鳥の湖／交響曲第40番／きらきら星／メヌエット ト長調／エリーゼのために）
   書式は 190_live.js と同じ。どれも冒頭の抜粋
   ===================================================================== */
MOTIFS.elise=[[76,.15],[75,.15],[76,.15],[75,.15],[76,.15],[71,.15],[74,.15],[72,.15],[69,.5]];
MOTIFS.minuetg=[[74,.3],[67,.15],[69,.15],[71,.15],[72,.15],[74,.3],[67,.3],[67,.3]];
SCEN.s1723.rep.push(Pc('minuetg','「アンナ・マクダレーナの音楽帳」より メヌエット ト長調','独奏',[Sl(['pf'],'チェンバロ')],[.3,.5,.2],'古典',null,'minuetg','piano'));
SCEN.s1781.rep.push(Pc('k265','モーツァルト「きらきら星変奏曲」','独奏',[Sl(['pf'],'ピアノ')],[.5,.2,.3],'古典',null,'twinkle','piano'));
SCEN.s1781.rep.push(Pc('sym40','モーツァルト 交響曲第40番 ト短調（1788）','交響曲',[Sl('cond','指揮'),Sl('vn','コンサートマスター'),Sl('va','ヴィオラ'),Sl('cb','コントラバス')],[.4,.4,.2],'ロマン',null,'sym40','violin'));
SCEN.s1876.rep.push(Pc('elise','ベートーヴェン「エリーゼのために」（1867年出版）','独奏',[Sl(['pf'],'ピアノ')],[.2,.7,.1],'ロマン',null,'elise','piano'));
/* ---- 白鳥の湖 情景（ロ短調） ---- */
const swM='f#5:2 b4:.5 c#5:.5 d5:.5 e5:.5 f#5:1.5 d5:.5 f#5:1.5 d5:.5 f#5:1.5 b4:.5 d5:.5 b4:.5 g4:.5 d5:.5 b4:3 r:1';
const swI='=.5 '+'b3 d4 f#4 d4 '.repeat(4)+'g3 b3 d4 b3 '.repeat(2)+'b3 d4 f#4 d4 b3:2';
const swB='b2:4 b2:4 g2:4 b2:4';
lvDef('swan',{t:'情景（白鳥の主題）',bpm:84,gate:1.1,tim:{mel:'flute',mid:'piano'},ch:'sing',fin:'big',segs:[
 {vol:.7,mel:swM,mid:swI,bass:swB},
 {vol:.9,mel:swM,mid:swI,bass:swB},
 {vol:1.2,mel:'f#5+f#6:2 b5:.5 c#6:.5 d6:.5 e6:.5 f#6:1.5 d6:.5 f#6:1.5 d6:.5 f#6:1.5 b5:.5 d6:.5 b5:.5 g5:.5 d6:.5 b4+b5:4',mid:swI,bass:'b1+b2:4 b1+b2:4 g1+g2:4 b1+b2:4'}]});
/* ---- 交響曲第40番 第1楽章（ト短調） ---- */
const s4A='d5:1 eb5:.5 d5:.5 d5:1 eb5:.5 d5:.5 d5:1 bb5:1 r:1 bb5:.5 a5:.5 g5:1 g5:.5 f5:.5 eb5:1 eb5:.5 d5:.5 c5:1 c5:1 r:1';
const s4B='c5:1 d5:.5 c5:.5 c5:1 d5:.5 c5:.5 c5:1 a5:1 r:1 a5:.5 g5:.5 f#5:1 f#5:.5 eb5:.5 d5:1 d5:.5 c5:.5 bb4:1 bb4:1 r:2';
const s4g='g3+bb3 '.repeat(8),s4a='a3+c4 '.repeat(8),s4bG='g2:1 r:1 g2:1 r:1 ';
lvDef('sym40',{t:'第1楽章 モルト・アレグロ',bpm:208,gate:.9,rit:false,ch:'drive',fin:'normal',segs:[
 {vol:.7,mel:'r:3 eb5:.5 d5:.5 '+s4A+' d5:.5 c5:.5',mid:'=.5 '+s4g.repeat(5),bass:s4bG.repeat(5)},
 {vol:.8,mel:s4B,mid:'=.5 '+s4a.repeat(3)+s4g,bass:'a2:1 r:1 a2:1 r:1 a2:1 r:1 a2:1 r:1 d3:1 r:1 d3:1 r:1 '+s4bG},
 {vol:1,mel:'r:3 eb5:.5 d5:.5 '+s4A+' r:1 g4+bb4+d5:2',mid:'=.5 '+s4g.repeat(5)+'g3+bb3:2',bass:s4bG.repeat(5)+'g2:2'}]});
/* ---- きらきら星変奏曲 K.265 主題（ハ長調） ---- */
const twA='c5 c5 g5 g5 a5 a5 g5:2 f5 f5 e5 e5 d5 d5 c5:2',twAb='c3 c4 e4 c4 f4 c4 e4 c4 d4 b3 c4 a3 f3 g3 c3:2';
lvDef('k265',{t:'主題「ああ、お母さん聞いて」',bpm:112,gate:.85,rit:true,ch:'any',fin:'soft',segs:[
 {vol:.8,mel:twA,bass:twAb},
 {vol:.7,mel:'g5 g5 f5 f5 e5 e5 d5:2 g5 g5 f5 f5 e5 e5 d5:2',bass:'e4 e4 d4 d4 c4 c4 b3:2 e4 e4 d4 d4 c4 c4 g3:2'},
 {vol:.9,mel:'c5 c5 g5 g5 a5 a5 g5:2 f5 f5 e5 e5 d5 d5 c5:3',bass:'c3 c4 e4 c4 f4 c4 e4 c4 d4 b3 c4 a3 f3 g3 c3+c4:3'}]});
/* ---- メヌエット ト長調（ペツォルト作。アンナ・マクダレーナの音楽帳） ---- */
const mgA='d5:1 g4 a4 b4 c5 d5:1 g4:1 g4:1 e5:1 c5 d5 e5 f#5 g5:1 g4:1 g4:1 c5:1 d5 c5 b4 a4 b4:1 c5 b4 a4 g4 ';
lvDef('minuetg',{t:'メヌエット ト長調',bpm:132,gate:.9,ch:'any',fin:'normal',segs:[
 {vol:.8,mel:'=.5 '+mgA+'f#4:1 g4 a4 b4 g4 a4:3 '+mgA+'a4:1 b4 a4 g4 f#4 g4:3',
  bass:'g3:2 a3:1 b3:3 c4:3 b3:3 a3:3 g3:3 d4:1 b3:1 g3:1 d4:1 d3:.5 c4:.5 b3:.5 a3:.5 b3:2 a3:1 g3:1 b3:1 g3:1 c4:3 b3:1 c4:.5 b3:.5 a3:.5 g3:.5 a3:2 f#3:1 g3:2 b3:1 c4:1 d4:1 d3:1 g3:2 g2:1'},
 {vol:.9,mel:'=.5 b5:1 g5 a5 b5 g5 a5:1 d5 e5 f#5 d5 g5:1 e5 f#5 g5 d5 c#5:1 b4 c#5 a4:1 a4 b4 c#5 d5 e5 f#5 g5:1 f#5:1 e5:1 f#5:1 a4:1 c#5:1 d5:3',
  bass:'g3:3 f#3:3 e3:1 g3:1 e3:1 a3:2 a2:1 a3:3 b3:1 d4:1 c#4:1 d4:1 f#3:1 a3:1 d4:1 d3:1 c4:1'},
 {vol:1,mel:'=.5 d5:1 g4 f#4 g4:1 e5:1 g4 f#4 g4:1 d5:1 c5:1 b4:1 a4 g4 f#4 g4 a4:1 d4 e4 f#4 g4 a4 b4 c5:1 b4:1 a4:1 b4 d5 g4:1 f#4:1 g4+b4+d5:3',
  bass:'b3:3 c4:3 b3:1 a3:1 g3:1 d4:3 r:2 f#3:1 e3:1 g3:1 f#3:1 g3:1 b2:1 d3:1 g2+g3:3'}]});
/* ---- エリーゼのために（イ短調。1拍＝8分音符） ---- */
const elA='e5 d#5 e5 b4 d5 c5 a4:1 r c4 e4 a4 b4:1 r e4 g#4 b4 c5:1 r e4 e5 d#5 e5 d#5 e5 b4 d5 c5 a4:1 r c4 e4 a4 b4:1 r e4 c5 b4 ';
const elL='a2 e3 a3 r:1.5 e2 e3 g#3 r:1.5 a2 e3 a3 r:1.5 ',elLA='r:3 '+elL+'r:3 '+elL.slice(0,elL.indexOf('a2',3));
lvDef('elise',{t:'バガテル「エリーゼのために」',bpm:138,gate:1.2,tim:{mel:'piano',bass:'piano'},ch:'sing',fin:'soft',segs:[
 {vol:.7,mel:'=.5 e5 d#5 '+elA+'a4:1 r:1 e5 d#5',bass:'=.5 r:1 '+elLA+'a2 e3 a3 r:1.5'},
 {vol:.8,mel:'=.5 '+elA+'a4:1 r b4 c5 d5',bass:'=.5 '+elLA+'a2 e3 a3 r:1.5'},
 {vol:.9,mel:'=.5 e5:1.5 g4 f5 e5 d5:1.5 f4 e5 d5 c5:1.5 e4 d5 c5 b4:1 r e4 e5 r r e5 e6 r:1 d#5 e5 r:1 d#5 e5 d#5 '+elA+'a4:3',
  bass:'=.5 c3 g3 c4 r:1.5 g2 g3 b3 r:1.5 a2 e3 a3 r:1.5 e2 e3 e4 r:1.5 r:6 '+elLA+'a2+e3+a3:3'}]});
