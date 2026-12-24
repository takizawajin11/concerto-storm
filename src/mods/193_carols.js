/* =====================================================================
   聖夜の曲集：きよしこの夜／ひいらぎかざろう／ジングル・ベル／もろびとこぞりて
   どれも著作権の切れた旋律。書式は 190_live.js と同じ。演目（Pc）と譜面（lvDef）を同じ場所に置く
   ===================================================================== */
MOTIFS.stille=[[67,.45],[69,.15],[67,.3],[64,.9],[67,.45],[69,.15],[67,.3],[64,.9]];
MOTIFS.deck=[[79,.36],[77,.12],[76,.24],[74,.24],[72,.24],[74,.24],[76,.24],[72,.24]];
MOTIFS.jingle=[[76,.2],[76,.2],[76,.4],[76,.2],[76,.2],[76,.4],[76,.2],[79,.2],[72,.3],[74,.1],[76,.6]];
MOTIFS.joy=[[74,.3],[73,.22],[71,.08],[69,.45],[67,.15],[66,.3],[64,.3],[62,.6]];
SCEN.s1781.rep.push(Pc('deck','ウェールズの古い歌「ひいらぎかざろう」','室内楽',[Sl('hp','ハープ'),Sl('vn','ヴァイオリン')],[.4,.4,.2],'古典',null,'deck','piano'));
SCEN.s1832.rep.push(Pc('stille','グルーバー「きよしこの夜」（1818）','室内楽',[Sl('voice','歌'),Sl(['pf'],'ピアノ')],[.1,.8,.1],'ロマン',null,'stille','voice'));
SCEN.s1876.rep.push(Pc('jingle','ピアポント「ジングル・ベル」（1857）','室内楽',[Sl('voice','歌'),Sl(['pf'],'ピアノ')],[.4,.3,.3],'名人芸',null,'jingle','voice'));
SCEN.s1876.rep.push(Pc('joy','讃美歌「もろびとこぞりて」','宗教曲',[Sl('voice','合唱'),Sl('cond','指揮'),Sl('br','金管')],[.2,.6,.2],'古典',null,'joy','voice'));
/* ---- きよしこの夜（ハ長調。1拍＝8分音符） ---- */
const stC='g3 c4 e4 g3 c4 e4 ',stG='g3 b3 f4 g3 b3 f4 ',stF='a3 c4 f4 a3 c4 f4 ';
const stP='g4:1.5 a4:.5 g4:1 e4:3 ';
lvDef('stille',{t:'きよしこの夜',bpm:126,gate:1.15,tim:{mel:'voice',mid:'piano',bass:'piano'},ch:'sing',fin:'soft',segs:[
 {vol:.7,mel:stP+stP+'d5:2 d5:1 b4:3 c5:2 c5:1 g4:3',mid:stC+stC+stG+stC,bass:'c3:6 c3:6 g2:6 c3:6'},
 {vol:.8,mel:'a4:2 a4:1 c5:1.5 b4:.5 a4:1 '+stP+'a4:2 a4:1 c5:1.5 b4:.5 a4:1 '+stP,mid:stF+stC+stF+stC,bass:'f2:6 c3:6 f2:6 c3:6'},
 {vol:.9,mel:'d5:2 d5:1 f5:1.5 d5:.5 b4:1 c5:3 e5:3 c5:1 g4:1 e4:1 g4:1.5 f4:.5 d4:1 c4:6',mid:stG+stC+'g3 c4 e4 g3 b3 f4 e3+g3+c4:6',bass:'g2:6 c3:6 c3:3 g2:3 c2+c3:6'}]});
/* ---- ひいらぎかざろう（ハ長調） ---- */
const dkA='g5:1.5 f5:.5 e5:1 d5:1 c5:1 d5:1 e5:1 c5:1 d5:.5 e5:.5 f5:.5 d5:.5 e5:1.5 d5:.5 c5:1 b4:1 c5:2';
const dkAi='e4+g4:2 e4+g4:2 e4+g4:2 e4+g4:2 d4+f4:2 e4+g4:1 d4+f4:1 e4+g4:1 d4+f4:1 e4+g4:2',dkAb='c3:2 c3:2 c3:2 c3:2 g2:2 c3:1 g2:1 c3:1 g2:1 c3:2';
lvDef('deck',{t:'ひいらぎかざろう',bpm:138,gate:.85,rit:false,tim:{mel:'piano',mid:'piano',bass:'piano'},ch:'drive',fin:'big',segs:[
 {vol:.8,mel:dkA+' '+dkA,mid:dkAi+' '+dkAi,bass:dkAb+' '+dkAb},
 {vol:.7,mel:'d5:1.5 e5:.5 f5:1 d5:1 e5:1.5 f5:.5 g5:1 d5:1 e5:.5 f#5:.5 g5:1 a5:.5 b5:.5 c6:1 b5:1 a5:1 g5:2',
  mid:'b3+d4:2 b3+d4:2 c4+e4:2 c4+e4:2 c4+e4:2 c4+f#4:2 b3+d4:1 c4+f#4:1 b3+d4:2',bass:'g2:2 g2:2 c3:2 c3:2 c3:2 d3:2 d3:1 d3:1 g2:2'},
 {vol:1,mel:'g5:1.5 f5:.5 e5:1 d5:1 c5:1 d5:1 e5:1 c5:1 a5:.5 a5:.5 a5:.5 a5:.5 g5:1.5 f5:.5 e5:1 d5:1 c5+e5+c6:2',
  mid:'e4+g4:2 e4+g4:2 e4+g4:2 e4+g4:2 c4+f4:2 e4+g4:1 d4+f4:1 c4+e4:1 b3+d4:1 c4+e4:2',bass:'c3:2 c3:2 c3:2 c3:2 f2:2 c3:1 g2:1 c3:1 g2:1 c2+c3:2'}]});
/* ---- ジングル・ベル（ハ長調。くり返しの部分） ---- */
const jbA='e5 e5 e5:2 e5 e5 e5:2 e5 g5 c5:1.5 d5:.5 e5:4',jbB='f5 f5 f5:1.5 f5:.5 f5 e5 e5 e5:.5 e5:.5';
const jbC='c3 g2 c3 g2 ',jbCi='r e4+g4 r e4+g4 ',jbFi='r f4+a4 r f4+a4 r f4+a4 r e4+g4 ';
lvDef('jingle',{t:'ジングル・ベル',bpm:164,gate:.8,rit:false,tim:{mel:'voice',mid:'piano',bass:'piano'},ch:'drive',fin:'big',segs:[
 {vol:.8,mel:jbA,mid:jbCi.repeat(4),bass:jbC.repeat(4)},
 {vol:.9,mel:jbB+' e5 d5 d5 e5 d5:2 g5:2',mid:jbFi+'r f#4+a4 r f#4+a4 r d4+g4 r d4+g4',bass:'f2 c3 f2 c3 c3 g2 c3 g2 d3 a2 d3 a2 g2 d3 g2 b2'},
 {vol:1,mel:jbA+' '+jbB+' g5 g5 f5 d5 c5+e5+c6:4',mid:jbCi.repeat(4)+jbFi+'r d4+f4 r d4+f4 e4+g4:4',bass:jbC.repeat(4)+'f2 c3 f2 c3 c3 g2 c3 g2 g2 d3 g2 b2 c2+c3:4'}]});
/* ---- もろびとこぞりて（ニ長調。旋律は「アンティオーク」） ---- */
const jyD='f#3+a3:2 ',jyR='d5:.5 c#5:.5 b4:.5 a4:.5 ';
lvDef('joy',{t:'もろびとこぞりて',bpm:92,gate:.95,tim:{mel:'voice',mid:'piano',bass:'cello'},ch:'any',fin:'big',segs:[
 {vol:.9,mel:'d5:1 c#5:.75 b4:.25 a4:1.5 g4:.5 f#4:1 e4:1 d4:1.5 a4:.5 b4:1.5 b4:.5 c#5:1.5 c#5:.5 d5:1.5 d5:.5',
  mid:jyD+jyD+'e3+g3:2 '+jyD+'g3+b3:2 e3+a3:2 '+jyD,bass:'d3:2 d3:2 a2:1 a2:1 d3:2 g2:2 a2:2 d3:2'},
 {vol:.8,mel:jyR+'a4:.75 g4:.25 f#4:.5 d5:.5 '+jyR+'a4:.75 g4:.25 f#4:.5 f#4:.5 f#4:.5 f#4:.5 f#4:.5 f#4:.25 g4:.25 a4:1.5 g4:.25 f#4:.25 e4:.5 e4:.5 e4:.5 e4:.25 f#4:.25 g4:1.5 f#4:.25 e4:.25',
  mid:jyD.repeat(6)+'e3+a3:2 e3+g3:2',bass:'d3:2 d3:2 d3:2 d3:2 d3:2 d3:2 a2:2 a2:2'},
 {vol:1.1,mel:'d4:.5 d5:1 b4:.5 a4:.75 g4:.25 f#4:.5 g4:.5 f#4:1 e4:1 d4+f#4+d5:2',mid:'f#3+a3:1 g3+b3:1 f#3+a3:2 f#3+a3:1 e3+g3:1 f#3+a3:2',bass:'d3:1 g2:1 a2:2 d3:1 a2:1 d2+d3:2'}]});
