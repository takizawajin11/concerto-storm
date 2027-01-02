"""小品（pop/）の確認。 python3 tests/pop.py [shot]　（譜面や会話の作りを数え、実際に押して遊ぶ）"""
import asyncio,sys
from playwright.async_api import async_playwright
SHOT=len(sys.argv)>1;U='http://localhost:8766/pop/'
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required']);errs=[]
    async def mk(u,w=390,h=844):
        c=await b.new_context(viewport={'width':w,'height':h});pg=await c.new_page();pg.on('pageerror',lambda e:errs.append(u+' '+str(e)));pg.on('response',lambda r:errs.append(r.url+' '+str(r.status)) if r.status>=400 and 'favicon' not in r.url else None);await pg.goto(U+u);await pg.wait_for_timeout(300);return pg
    shot=lambda pg,n:pg.screenshot(path=f'/tmp/pop_{n}.png') if SHOT else asyncio.sleep(0)
    need=lambda ok,msg:None if ok else errs.append(msg)
    size="(async(f)=>{const b=await f;return b&&b.type==='image/png'?b.size:0})"
    # ==== 催促係（日・英）：6人×27通りをすべてたどる
    for L,sub in(('ja',''),('en','en/')):
      pg=await mk('saisoku/'+sub);await shot(pg,'s1'+L)
      d=await pg.evaluate("""(()=>{const all=MASTERS.flatMap(m=>m.ex),r=[];for(const m of MASTERS){const c={};m.k.forEach(a=>a.k.forEach(b=>b.k.forEach(x=>c[x.e]=(c[x.e]||0)+1)));r.push([m.id,m.ex.length,c,['S','A','B','C'].every(k=>MUS[m.end[k][3]]&&m.end[k].length===5),['q','s','p','f','y','g','d'].every(k=>m.re[k].length)&&m.rt.length>=8&&m.rt.every(x=>x.includes('{x}')),!!FACES[m.id]&&Object.entries(PICAT[m.id]).every(([i,k])=>m.ex[i]&&PICS[k])]);}
        return [r,all.length,new Set(all).size,Object.entries(MUS).filter(([k,v])=>v.some(e=>e.length!==5||e.some(x=>typeof x!=='number'||!isFinite(x))||e[2]<20||e[2]>105)).map(x=>x[0]),Object.keys(U).length]})()""")
      for r in d[0]:need(r[1]==40 and r[2].get('S')==1 and len(r[2])==4 and r[3] and r[4] and r[5],'会話の形 '+L+r[0])
      need(d[1]==d[2],'言い訳の重複 '+L);need(not d[3],'音の値 '+str(d[3]));ks=d[4] if L=='ja' else ks;need(ks==d[4],'文言の数')
      await pg.evaluate("window.POP_FAST=1")
      for mi,(mid,*_) in enumerate(d[0]):
        need(await pg.evaluate(f"isOpen(store(),{mi})"),f'{mid} が開いていない')
        if mi<5:need(not await pg.evaluate(f"isOpen(store(),{mi+1})"),f'{mid} の次が先に開いている')
        for i in range(27):
          await pg.evaluate(f"start(M('{mid}'))")
          for k in (i//9,i//3%3,i%3):
            await pg.wait_for_function("document.querySelectorAll('#ans .o').length===3",timeout=5000)
            if SHOT and i==26 and k==2 and await pg.evaluate("document.querySelectorAll('.r.me').length")==3:await shot(pg,f's2{L}_{mid}')
            await pg.evaluate(f"document.querySelectorAll('#ans .o')[{k}].click()")
          await pg.wait_for_selector('.end',timeout=5000)
          if i in(0,26):t=await pg.inner_text('#app');need('undefined' not in t and '${' not in t,f'文言 {L} {mid}')
        if SHOT:await pg.wait_for_timeout(300);await shot(pg,f's3{L}_{mid}')
      o=await pg.evaluate("[gotAll(store()),MASTERS.every(m=>Object.keys(store().e[m.id]).length===4),rank(gotAll(store()))]");print(L,'図鑑',o);need(o[0]==240 and o[1],'図鑑が埋まらない')
      await pg.evaluate("home()");await shot(pg,'s4'+L);t=await pg.inner_text('#home');await pg.evaluate("zukan(MASTERS[3])");await shot(pg,'s5'+L);t+=await pg.inner_text('#zk');need('undefined' not in t,'一覧の文言 '+L)
      need(await pg.evaluate(size+"(chatCard(MASTERS[4],MASTERS[4].ex[5],null,'x'))")>20000,'催促係の画像')
      # 自由な返事。記号はそのまま文字として出る
      food='<b>パスタ</b>です' if L=='ja' else '<b>pasta</b> first'
      await pg.evaluate("free(MASTERS[1],3)");await pg.wait_for_selector('#tx');await pg.fill('#tx',food);await pg.click('#in button');await pg.wait_for_selector('#sh')
      need(await pg.evaluate("f=>document.querySelector('.me .m').textContent===f&&!document.querySelector('.me .m b')",food),'返事の記号');need(await pg.evaluate("MASTERS[1].re.f.includes(document.querySelectorAll('.r .m')[2].textContent)"),'食べ物への返し')
      # 言い訳、貸します
      await pg.evaluate("rent()");await shot(pg,'s6'+L);await pg.fill('#tx','<i>$&</i>');await pg.click('#in button');await pg.wait_for_selector('#r2');t=await pg.inner_text('#log');need('<i>$&</i>' in t and '{x}' not in t,'借りた言い訳 '+t);await pg.click('#r2');await pg.wait_for_selector('#r1');await shot(pg,'s7'+L)
      need(await pg.evaluate("gotAll(store())")==240,'借りた言い訳が図鑑に入った')
    # リンク：まだ開いていない先生・お題・貸します・おかしな値
    q=await mk('saisoku/?c=satie');need('サティ' in await q.inner_text('#home'),'リンク');q=await mk('saisoku/en/?c=bach&d=7');await q.wait_for_selector('#tx',timeout=9000);need('Bach' in await q.inner_text('#nm'),'お題のリンク');q=await mk('saisoku/?rent=1');need('貸します' in await q.inner_text('#home'),'貸しますのリンク');q=await mk('saisoku/?c=%3Cx&d=999');need('催促する' in await q.inner_text('#home'),'おかしなリンク')
    # ==== 拍手：譜面の数字
    pg=await mk('hakushu/');await shot(pg,'h1')
    q=await pg.evaluate("PIECES.map(p=>{const s=p.get(),e=s.ev,end=Math.max(...e.map(x=>x[0]+x[1]));let cur=0;const gaps=[];for(const x of e){if(x[0]-cur>500&&cur&&!s.cuts.some(c=>x[0]>=c[0]&&cur<=c[1]))gaps.push([cur/1000,(x[0]-cur)/1000]);cur=Math.max(cur,x[0]+x[1]);}return [p.id,e.length,end/1000,s.bars.length,p.crowd,gaps,e.every((x,i)=>x.length===5&&x.every(isFinite)&&x[1]>0&&x[2]>=20&&x[2]<=105&&(!i||x[0]>=e[i-1][0]))]})")
    for x in q:print(x[0],x[1],'音',x[2],'秒',x[3],'小節 最長の沈黙',max([g[1] for g in x[5]] or [0]));need(x[6],'音の値 '+x[0])
    G="G&&G.t0&&G.end&&!document.querySelector('#clap').classList.contains('hide')"
    async def go(pg,i,cond):await pg.evaluate(f"play({i})");await pg.wait_for_function(f"{G}&&{cond}",timeout=90000);await pg.evaluate("tap()");await pg.wait_for_selector('#sh',timeout=30000);return await pg.inner_text('#pan')
    last=q[0][5][-1];t=await go(pg,0,f"now()>{last[0]}+.8");print(t[:40].replace('\n',' / '));need('5小節' in t and '冗談' not in t,'残り小節（曲名はまだ伏せる）');await shot(pg,'h3')
    t=await go(pg,1,"now()>4");need('余韻' in t,'食い気味');t=await go(pg,1,"now()>G.end+.3");need('一番乗り' in t and '2つだけ' in t,'一番乗り');await shot(pg,'h4')
    t=await go(pg,4,"now()>1");need('253小節' in t,'中略をまたぐ小節数')
    await pg.evaluate("play(1)");await pg.wait_for_selector('#sh',timeout=30000);need('合流' in await pg.inner_text('#pan'),'合流')
    f=await pg.evaluate("store().f");need(f['bra3']['k']=='fly' and f['joke']['k']=='early','初見の結果が上書きされた')
    # 中略のあいだは押しても何も起きない
    await pg.evaluate("play(4)");await pg.wait_for_function(f"{G}&&inCut(now())",timeout=60000);await pg.evaluate("tap()");need(await pg.evaluate("!G.done"),'中略で反応した')
    # 10問の結果・抜き打ち・画像
    for l in('','en/','fr/'):
      z=await mk('hakushu/'+l)
      r=await z.evaluate("PIECES.map(p=>T.t[p.id]&&T.t[p.id].length===2&&!!T.by[p.by]).every(Boolean)&&JSON.stringify(Object.keys(TEXT.ja).sort())===JSON.stringify(Object.keys(T).sort())");need(r,'ことばの不足 '+l)
      need(not await z.evaluate("done(store(),0)"),'第2夜が先に開いている');await z.evaluate("(()=>{const o=store(),k=['win','early','win','late','win','fly','win','win','mid','win'];NIGHT(0).forEach((p,i)=>o.f[p.id]={k:k[i],v:.4+i*.05});POP.save(KEY,o);summary(0);})()");s=await z.inner_text('#pan');need('6 / 10' in s and 'undefined' not in s,'結果 '+l);await shot(z,'h5'+l[:2])
      need(await z.evaluate(size+"(sceneCard(4,'caught quiet',T.card.early(12),T.alone[0],T.q(1)))")>20000 and await z.evaluate(size+"(gridCard(rankOf(store(),0),grid(store(),0)))")>10000,'拍手の画像 '+l)
      await z.evaluate("home()");s=await z.inner_text('#pan');need('undefined' not in s,'最初の画面 '+l);await shot(z,'h6'+l[:2])
    await z.evaluate("svPlay(0,-1)")
    for n in(1,2):await z.wait_for_function(f"{G}&&G.sv&&now()>G.end+.25",timeout=60000);await z.evaluate("tap()");await z.wait_for_selector('#nx',timeout=9000);need(await z.inner_text('#tL')==f'Série {n}','抜き打ちの連続');await z.click('#nx')
    await z.wait_for_function(f"{G}&&G.sv&&now()>1.2&&!inCut(now())",timeout=60000);await z.evaluate("tap()");await z.wait_for_selector('#sh',timeout=30000);need(await z.evaluate("store().sv")==2,'抜き打ちの記録')
    # 2人で勝負：早すぎれば相手に1点、先に拍手すれば1点、3点で決着
    z=await mk('hakushu/');await z.evaluate("duPlay([2,1],-1)");await z.wait_for_function(f"{G.split('&&!doc')[0]}&&now()>1.2&&!inCut(now())",timeout=60000);await z.evaluate("duTap(1)");await z.wait_for_selector('#ds',timeout=9000);need(await z.inner_text('#d0 em')=='3' and '勝ち' in await z.inner_text('#d0'),'2人：早すぎ');await shot(z,'h9')
    await z.evaluate("duPlay([0,1],-1)");await z.wait_for_function(f"{G.split('&&!doc')[0]}&&now()>G.end+.2",timeout=60000);await z.keyboard.press('l');await z.keyboard.press('a');await z.wait_for_selector('#dn',timeout=9000);need([await z.inner_text('#d0 em'),await z.inner_text('#d1 em')]==['0','2'],'2人：先着');await z.evaluate("home()");need(await z.evaluate("$('#duo').classList.contains('hide')&&!Object.keys(store().f).length"),'2人の結果が1人の記録に混ざった')
    # 第2夜
    await z.evaluate("(()=>{const o=store();NIGHT(0).forEach(p=>o.f[p.id]={k:'win',v:.4});POP.save(KEY,o);N=1;home();})()");need('第11問' in await z.inner_text('#pan'),'第2夜の始まり');await shot(z,'h10')
    # 友だちからの挑戦
    z=await mk('hakushu/en/?q=2&r=w43',360,640);need('0.43' in await z.inner_text('#pan'),'挑戦の表示');await shot(z,'h7');await z.click('#go');await z.wait_for_function(f"{G}&&now()>G.end+.1",timeout=30000);await z.evaluate("tap()");await z.wait_for_selector('#sh',timeout=9000);s=await z.inner_text('#pan');need('faster than your friend' in s or 'Your friend wins' in s,'挑戦の勝ち負け');await shot(z,'h8')
    # 画面からはみ出さない
    for u in('hakushu/','hakushu/en/','hakushu/fr/','saisoku/','saisoku/en/','saisoku/?rent=1'):
      z=await mk(u,320,568);need(await z.evaluate("document.documentElement.scrollWidth<=320&&[...document.querySelectorAll('button')].filter(b=>b.offsetParent).every(b=>b.getBoundingClientRect().right<=321)"),'はみ出し '+u)
    print('ERR',errs);await b.close();sys.exit(1 if errs else 0)
asyncio.run(main())
