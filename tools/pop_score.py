"""拍手10番勝負の譜面を作る。入力は CC0 の MusicXML（MarkGotham/Hauptstimme・OpenScore/StringQuartets を手元に取得したもの）。
   python3 -I tools/pop_score.py <Hauptstimmeの場所> <StringQuartetsの場所> <出力.js>
   1曲＝使う小節の範囲の並び（間は「中略」）。音は [開始ms, 長さms, MIDI, 楽器, 強さ]。bars は [開始ms, 小節番号]、cuts は「中略」の[始まり,終わり]。楽器 0=弦高 1=弦低 2=木管 3=金管 4=ティンパニ"""
import zipfile,sys,json,glob,xml.etree.ElementTree as ET
from fractions import Fraction as F
STEP=dict(C=0,D=2,E=4,F=5,G=7,A=9,B=11)
DYN=dict(ppp=.28,pp=.36,p=.48,mp=.6,mf=.72,f=.9,ff=1.08,fff=1.15,fp=.6,sf=1,sfz=1,fz=1)
def inst(n):
    n=n.lower()
    if 'timp' in n:return 4
    if any(x in n for x in('horn','corn','tromb','trump','tuba','posaun','tromp')) and 'english' not in n:return 3
    if any(x in n for x in('flut','flöt','pic','oboe','clar','klar','bassoon','fag','contrab')) and 'contrabass' not in n.replace('contrabassoon',''):return 2
    if any(x in n for x in('cello','bass','violone','kontra')):return 1
    return 0
def load(path):
    z=zipfile.ZipFile(path);n=[x for x in z.namelist() if x.endswith(('.xml','.musicxml')) and not x.startswith('META')][0]
    root=ET.fromstring(z.read(n));names={p.get('id'):(p.findtext('part-name') or '') for p in root.iter('score-part')};P=[]
    for p in root.findall('part'):
        ev=[];div=1;tr=0;ties={};lens=[];k0=inst(names.get(p.get('id'),''));dyn=.72
        for mi,m in enumerate(p.findall('measure')):
            pos=mx=last=F(0)
            for e in m:
                t=e.tag
                if t=='attributes':
                    if e.find('divisions') is not None:div=int(e.findtext('divisions'))
                    x=e.find('transpose')
                    if x is not None:tr=int(float(x.findtext('chromatic') or 0))+12*int(x.findtext('octave-change') or 0)
                elif t=='backup':pos-=F(int(e.findtext('duration')),div)
                elif t=='forward':pos+=F(int(e.findtext('duration')),div);mx=max(mx,pos)
                elif t=='direction':
                    for q in e.iter('dynamics'):
                        for y in q:dyn=DYN.get(y.tag,dyn)
                elif t=='note':
                    if e.find('grace') is not None:continue
                    d=F(int(e.findtext('duration') or 0),div);ch=e.find('chord') is not None;st=last if ch else pos;pt=e.find('pitch')
                    if pt is not None:
                        k=(int(pt.findtext('octave'))+1)*12+STEP[pt.findtext('step')]+int(float(pt.findtext('alter') or 0))+tr
                        tt=[x.get('type') for x in e.findall('tie')];sh=any(e.find('notations/articulations/'+a) is not None for a in('staccato','staccatissimo'))
                        if 'stop' in tt and k in ties:
                            o=ties.pop(k);o[2]+=d
                            if 'start' in tt:ties[k]=o
                        else:
                            o=[mi,st,d,k,sh,dyn,k0];ev.append(o)
                            if 'start' in tt:ties[k]=o
                    if not ch:last=pos;pos+=d
                    mx=max(mx,pos)
            lens.append(mx)
        P.append((ev,lens))
    N=max(len(l) for _,l in P);off=[F(0)]
    for i in range(N):off.append(off[-1]+max((l[i] for _,l in P if i<len(l)),default=F(0)))
    return P,off
def build(path,segs):
    """segs: [(開始小節, 終わり小節, 4分音符の速さ[, {小節:速さ}])] 小節は1から"""
    P,off=load(path);ev=[];bars=[];t0=0.;cuts=[]
    for si,s in enumerate(segs):
        a,b,q=s[:3];ch=s[3] if len(s)>3 else {};bt={};t=t0;sp=q;spd={}
        for m in range(a,b+1):
            sp=ch.get(m,sp);bt[m]=t;spd[m]=sp;bars.append([round(t*1000),m]);t+=float(off[m]-off[m-1])*60/sp
        seen={}
        for E,_ in P:
            for mi,st,d,k,sh,dy,ins in E:
                m=mi+1
                if not a<=m<=b:continue
                u=60/spd[m];x=bt[m]+float(st)*u;L=float(d)*u*(.5 if sh else .93);key=(round(x*1000),k,ins)
                if key in seen and seen[key][1]>=L*1000:seen[key][4]=max(seen[key][4],dy);continue
                seen[key]=[round(x*1000),max(40,round(L*1000)),k,ins,dy]
        ev+=list(seen.values());t0=t+1.2
        if si<len(segs)-1:cuts.append([round(t*1000),round(t0*1000)])
    ev.sort();return dict(ev=ev,bars=bars,cuts=cuts)
H,Q='',''
def conf(name):
    h=lambda p:glob.glob(glob.escape(H)+'/data/'+p)[0];q=lambda p:sorted(glob.glob(glob.escape(Q)+'/scores/'+p))[0]
    return json.load(open(__file__.replace('pop_score.py',name+'.json'))),h,q
if __name__=='__main__':
    H,Q,out=sys.argv[1:4];C,h,q=conf(sys.argv[4] if len(sys.argv)>4 else 'pop_score');R={}
    for c in C:
        r=build((h if c['src']=='H' else q)(c['path']),[tuple([*s[:3],{int(k):v for k,v in s[3].items()}]) if len(s)>3 else tuple(s) for s in c['segs']]);R[c['id']]=r
        cur=0;g=[]
        for x in r['ev']:
            if cur and x[0]-cur>500:g.append((round(cur/1000,1),round((x[0]-cur)/1000,2),r['bars'][-1][1]-max([b[1] for b in r['bars'] if b[0]<=cur+20],default=0)))
            cur=max(cur,x[0]+x[1])
        print(c['id'],len(r['ev']),'音 終わり',cur/1000,'秒 沈黙(時刻,長さ,残り小節):',g)
    json_=json.dumps(R,separators=(',',':'))
    open(out,'w').write('/* 自動生成：tools/pop_score.py。元の譜面は CC0（Hauptstimme / OpenScore String Quartets） */\nObject.assign(window.SCORES=window.SCORES||{},'+json_+');\n');print(len(json_)//1024,'KB')
