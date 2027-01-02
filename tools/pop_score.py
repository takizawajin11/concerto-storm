"""拍手10番勝負の譜面を作る。入力は CC0 の MusicXML（MarkGotham/Hauptstimme・OpenScore/StringQuartets を手元に取得したもの）。
   python3 -I tools/pop_score.py <Hauptstimmeの場所> <StringQuartetsの場所> <出力.js>
   1曲＝使う小節の範囲の並び（間は「中略」）。音は [開始ms, 長さms, MIDI, 楽器, 強さ]。bars は [開始ms, 小節番号]、cuts は「中略」の[始まり,終わり]。楽器 0=弦高 1=弦低 2=木管 3=金管 4=ティンパニ 7=弦をはじく"""
import zipfile,sys,json,glob,xml.etree.ElementTree as ET
from fractions import Fraction as F
STEP=dict(C=0,D=2,E=4,F=5,G=7,A=9,B=11)
DYN=dict(ppp=.28,pp=.36,p=.48,mp=.6,mf=.72,f=.9,ff=1.08,fff=1.15)
ACC=dict(sf=1,sfz=1,fz=1,sff=1.12,sffz=1.12,rf=.95,rfz=.95)  # その音だけ強く
def inst(n):
    n=n.lower()
    if 'timp' in n:return 4
    if any(x in n for x in('horn','corn','tromb','trump','tuba','posaun','tromp')) and 'english' not in n:return 3
    if any(x in n for x in('flut','flöt','pic','oboe','clar','klar','bassoon','fag','contrab')) and 'contrabass' not in n.replace('contrabassoon',''):return 2
    if any(x in n for x in('cello','bass','violone','kontra')):return 1
    return 0
SH='FCGDAEB'
def upper(step,octv,fif,tr):
    """トリルの上の音（調号にしたがう）"""
    i='CDEFGAB'.index(step)+1;o=octv+(i>6);t='CDEFGAB'[i%7];al=0
    if fif>0 and t in SH[:fif]:al=1
    if fif<0 and t in SH[::-1][:-fif]:al=-1
    return (o+1)*12+STEP[t]+al+tr
def load(path):
    """音 = [小節, 位置, 長さ, MIDI, 短く切るか, 強さ, 楽器, 飾り]。飾り：('tr',上の音) ('tm',刻みの長さ) ('gr',[前打音])"""
    z=zipfile.ZipFile(path);n=[x for x in z.namelist() if x.endswith(('.xml','.musicxml')) and not x.startswith('META')][0]
    root=ET.fromstring(z.read(n));names={p.get('id'):(p.findtext('part-name') or '') for p in root.iter('score-part')};P=[]
    for p in root.findall('part'):
        ev=[];div=1;tr=0;fif=0;ties={};lens=[];k0=inst(names.get(p.get('id'),''));dyn=.72;one=None;pz=False;wd=None;wedges=[];marks=[];grace=[]
        for mi,m in enumerate(p.findall('measure')):
            pos=mx=last=F(0)
            for e in m:
                t=e.tag
                if t=='attributes':
                    if e.find('divisions') is not None:div=int(e.findtext('divisions'))
                    if e.find('key/fifths') is not None:fif=int(e.findtext('key/fifths'))
                    x=e.find('transpose')
                    if x is not None:tr=int(float(x.findtext('chromatic') or 0))+12*int(x.findtext('octave-change') or 0)
                elif t=='backup':pos-=F(int(e.findtext('duration')),div)
                elif t=='forward':pos+=F(int(e.findtext('duration')),div);mx=max(mx,pos)
                elif t=='direction':
                    for q in e.iter('dynamics'):
                        for y in q:
                            if y.tag in DYN:dyn=DYN[y.tag];marks.append((mi,pos,dyn))
                            elif y.tag in ACC:one=(mi,pos,ACC[y.tag])
                            elif y.tag in('fp','sfp'):one=(mi,pos,1);dyn=.48;marks.append((mi,pos,dyn))
                    for w in e.iter('wedge'):
                        if w.get('type') in('crescendo','diminuendo'):wd=(mi,pos,w.get('type'),dyn)
                        elif w.get('type')=='stop' and wd:wedges.append((*wd,mi,pos));wd=None
                    for w in e.iter('words'):
                        x=(w.text or '').lower()
                        if 'pizz' in x:pz=True
                        elif 'arco' in x:pz=False
                elif t=='note':
                    ch=e.find('chord') is not None;pt=e.find('pitch')
                    if pt is not None:k=(int(pt.findtext('octave'))+1)*12+STEP[pt.findtext('step')]+int(float(pt.findtext('alter') or 0))+tr
                    if e.find('grace') is not None:
                        if pt is not None and not ch:grace.append(k)
                        continue
                    d=F(int(e.findtext('duration') or 0),div);st=last if ch else pos
                    if pt is not None:
                        tt=[x.get('type') for x in e.findall('tie')];A=e.find('notations/articulations');g=lambda a:A is not None and A.find(a) is not None
                        sh=g('staccato') or g('staccatissimo') or g('spiccato');v=dyn
                        if one and one[0]==mi and one[1]==st:v=max(v,one[2])
                        if g('accent') or g('strong-accent'):v=min(1.15,v*1.18)
                        if 'stop' in tt and k in ties:
                            o=ties.pop(k);o[2]+=d
                            if 'start' in tt:ties[k]=o
                        else:
                            orn=None;T=e.find('notations/ornaments/tremolo')
                            if T is not None and T.get('type','single')=='single' and (T.text or '0').strip().isdigit():
                                fl={'eighth':1,'16th':2,'32nd':3}.get(e.findtext('type'),0);orn=('tm',F(1,2**(int(T.text)+fl)))
                            elif e.find('notations/ornaments/trill-mark') is not None:orn=('tr',upper(pt.findtext('step'),int(pt.findtext('octave')),fif,tr))
                            elif grace and not ch:orn=('gr',grace[-4:])
                            o=[mi,st,d,k,sh,v,7 if pz and k0<2 else k0,orn];ev.append(o)
                            if 'start' in tt:ties[k]=o
                        if not ch:grace=[]
                    if not ch:last=pos;pos+=d
                    mx=max(mx,pos)
            lens.append(mx)
        P.append((ev,lens,wedges,marks))
    N=max(len(l) for _,l,*_ in P);off=[F(0)]
    for i in range(N):off.append(off[-1]+max((l[i] for _,l,*_ in P if i<len(l)),default=F(0)))
    # だんだん強く・弱く：次に強さの指示があればそこへ、なければ3割ほど変える
    for ev,_,W,MK in P:
        ab=lambda m,x:off[m]+x;M=sorted((ab(m,x),v) for m,x,v in MK)
        for m0,p0,ty,v0,m1,p1 in W:
            a,b=ab(m0,p0),ab(m1,p1)
            if b<=a:continue
            nx=next(((x,v) for x,v in M if b-F(1,2)<=x<=b+1),None);v1=nx[1] if nx and (nx[1]>v0)==(ty=='crescendo') and nx[1]!=v0 else v0*(1.3 if ty=='crescendo' else .74)
            for o in ev:
                x=ab(o[0],o[1])
                if a<=x<b or x==b and not nx:o[5]=min(1.15,o[5]+float((x-a)/(b-a))*(v1-v0))
    return [(e,l) for e,l,*_ in P],off
def build(path,segs):
    """segs: [(開始小節, 終わり小節, 4分音符の速さ[, {小節:速さ}])] 小節は1から"""
    P,off=load(path);ev=[];bars=[];t0=0.;cuts=[]
    for si,s in enumerate(segs):
        a,b,q=s[:3];ch=s[3] if len(s)>3 else {};bt={};t=t0;sp=q;spd={}
        for m in range(a,b+1):
            sp=ch.get(m,sp);bt[m]=t;spd[m]=sp;bars.append([round(t*1000),m]);t+=float(off[m]-off[m-1])*60/sp
        seen={}
        for E,_ in P:
            for mi,st,d,k,sh,dy,ins,orn in E:
                m=mi+1
                if not a<=m<=b:continue
                u=60/spd[m];x=bt[m]+float(st)*u;L=float(d)*u*(.5 if sh else .93);N=[]
                if ins==7:L=min(L,.3)
                if orn and orn[0]=='tm':
                    g=float(orn[1])*u
                    while g<.07:g*=2
                    n=max(1,round(float(d)*u/g));N=[(x+i*g,g*.86,k,dy*(1 if i==0 else .86)) for i in range(n)]
                elif orn and orn[0]=='tr' and float(d)*u>.2:
                    n=max(3,int(float(d)*u/.078)|1);g=float(d)*u/n;N=[(x+i*g,g*.95,orn[1] if i%2 else k,dy*(1 if i==0 else .82)) for i in range(n)]
                else:
                    if orn and orn[0]=='gr':
                        g=orn[1];w=min(.075,.2/len(g));N=[(max(0,x-(len(g)-i)*w),w*.95,q,dy*.75) for i,q in enumerate(g)]
                    N.append((x,L,k,dy))
                for x,L,k,dy in N:
                    key=(round(x*1000),k,ins)
                    if key in seen and seen[key][1]>=L*1000:seen[key][4]=max(seen[key][4],round(dy,2));continue
                    seen[key]=[round(x*1000),max(40,round(L*1000)),k,ins,round(dy,2)]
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
