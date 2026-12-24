"""足した文言を、断片ごとに既存の訳を引き当てて訳す。
  python3 tools/i18n/chunks.py en  のあと
  python3 tools/i18n/fragments.py <名前> <新しい訳.json>   → i18n/src/en_<名前>.tsv と fr_<名前>.tsv
  そのあと merge.py en / fr。MISSING と出た断片は json に足す"""
import json,re,glob,sys
NEW=json.load(open(sys.argv[2],encoding='utf-8'))   # {日本語の断片か単位:[英,仏]}
SP=re.compile(r'(<[^>]*>|⟦\d+⟧|\\n|\n)')
JP=re.compile(r'[\u3040-\u30ff\u4e00-\u9fff（）「」『』：。、・？！]')
units=[]
for f in sorted(glob.glob('/tmp/tr/c_*.txt')):
    for l in open(f,encoding='utf-8'):
        l=l.rstrip('\n')
        if l:i,k,src=l.split('|',2);units.append((i,src))
for li,lang in ((0,'en'),(1,'fr')):
    tr=json.load(open(f'i18n/{lang}.tr.json',encoding='utf-8'));D={}
    for k,v in tr.items():
        if not isinstance(v,str):continue
        a=SP.split(k);b=SP.split(v)
        if len(a)==len(b):
            for x,y in zip(a[::2],b[::2]):
                if JP.search(x) and x.strip() not in D:D[x.strip()]=(y if x==x.strip() and '\n' not in y and '\n' not in x else y.strip())
    out=[];bad=0
    for i,src in units:
        if src in NEW:out.append(f'{i}\t{NEW[src][li]}');continue
        parts=SP.split(src)
        for j in range(0,len(parts),2):
            p=parts[j]
            if not JP.search(p):continue
            c=p.strip()
            t=NEW[c][li] if c in NEW else D.get(c)
            if t is None:print(lang,'MISSING',i,repr(c));bad+=1;continue
            parts[j]=p.replace(c,t)
        out.append(f'{i}\t'+''.join(parts))
    open(f'i18n/src/{lang}_{sys.argv[1]}.tsv','w',encoding='utf-8').write('\n'.join(out)+'\n')
    print(lang,len(out),'units, missing',bad)
