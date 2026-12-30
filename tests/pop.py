"""小品（pop/）の確認。 python3 tests/pop.py [shot]"""
import asyncio,sys
from playwright.async_api import async_playwright
SHOT=len(sys.argv)>1;U='http://localhost:8766/pop/'
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required']);errs=[]
    def mk(pg):pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('response',lambda r:errs.append(r.url+' '+str(r.status)) if r.status>=400 and 'favicon' not in r.url else None);return pg
    shot=lambda pg,n:pg.screenshot(path=f'/tmp/pop_{n}.png') if SHOT else asyncio.sleep(0)
    # ---- 催促係：27通りすべてたどる
    pg=mk(await b.new_page(viewport={'width':390,'height':844}));await pg.goto(U+'saisoku/');await pg.wait_for_timeout(300);await shot(pg,'s1')
    st=await pg.evaluate("(()=>{const c={},d=allEx.length;TREE.o.forEach(a=>a.k.forEach(b=>b.k.forEach(x=>c[x.e]=(c[x.e]||0)+1)));return [d,new Set(allEx).size,c]})()");print('言い訳',st)
    if st[0]!=st[1]:errs.append('言い訳の重複')
    await pg.evaluate("window.POP_FAST=1")
    for i in range(27):
      await pg.evaluate("start()")
      for k in (i//9,i//3%3,i%3):
        await pg.wait_for_function("document.querySelectorAll('#ans .o').length===3",timeout=5000)
        if SHOT and i==26 and k==2 and await pg.evaluate("document.querySelectorAll('.r.me').length")==3:await shot(pg,'s2')
        await pg.evaluate(f"document.querySelectorAll('#ans .o')[{k}].click()")
      await pg.wait_for_selector('.end',timeout=5000)
    o=await pg.evaluate("store()");print('結末',o['e'],'図鑑',len(o['x']))
    if len(o['x'])!=st[0] or len(o['e'])!=4:errs.append('図鑑が埋まらない')
    await pg.wait_for_timeout(300);await shot(pg,'s3');await pg.evaluate("zukan()");await shot(pg,'s4')
    # ---- 拍手：譜面の数字
    pg=mk(await b.new_page(viewport={'width':390,'height':844}));await pg.goto(U+'hakushu/');await pg.wait_for_timeout(400);await shot(pg,'h1')
    q=await pg.evaluate("PIECES.map(p=>{const s=p.get(),e=s.ev,end=Math.max(...e.map(x=>x[0]+x[1]));let cur=0;const gaps=[];for(const x of e){if(x[0]-cur>.6&&cur)gaps.push([+cur.toFixed(1),+(x[0]-cur).toFixed(2),s.bars.filter(b=>b>cur+.02).length]);cur=Math.max(cur,x[0]+x[1]);}return [p.id,e.length,+end.toFixed(1),s.bars.length,gaps]})");[print(x) for x in q]
    bad=await pg.evaluate("PIECES.some(p=>p.get().ev.some(x=>x[2].some(m=>!(m>=36&&m<=100))||!(x[1]>0)||!(x[0]>=0)))")
    if bad:errs.append('音の範囲')
    # 早すぎる拍手（いちばん長い沈黙の中で）
    last=q[0][4][-1]
    await pg.evaluate("play(0)");await pg.wait_for_function("G&&G.t0&&!document.querySelector('#clap').classList.contains('hide')",timeout=15000)
    await pg.wait_for_function(f"now()>{last[0]}+.8",timeout=60000);await pg.evaluate("tap()");await pg.wait_for_timeout(700);await shot(pg,'h2')
    await pg.wait_for_selector('#sh',timeout=20000);await shot(pg,'h3');t=await pg.inner_text('#pan');print(t[:60].replace('\n',' / '))
    if '5小節' not in t:errs.append('残り小節')
    # 終わってから0.4秒で拍手 → 一番乗り。待ちすぎ → 合流
    await pg.evaluate("play(1)");await pg.wait_for_function("G&&G.t0&&G.end&&now()>G.end+.4",timeout=40000);await pg.evaluate("tap()");await pg.wait_for_timeout(1000);await shot(pg,'h4')
    await pg.wait_for_selector('#sh',timeout=9000);t=await pg.inner_text('#pan');print(t[:70].replace('\n',' / '))
    if '一番乗り' not in t:errs.append('一番乗り')
    await pg.evaluate("play(1)");await pg.wait_for_selector('#sh',timeout=45000);t=await pg.inner_text('#pan');print(t[:50].replace('\n',' / '))
    if '合流' not in t:errs.append('合流')
    print('ERR',errs);await b.close();sys.exit(1 if errs else 0)
asyncio.run(main())
