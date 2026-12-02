"""名曲を弾く。 python3 tests/play.py [shot]"""
import asyncio,sys,os
from playwright.async_api import async_playwright
SHOT=len(sys.argv)>1
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch();errs=[]
    url=os.environ.get('CS_URL','http://localhost:8766/index.html')
    pg=await b.new_page(viewport={'width':400,'height':860});pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(url);await pg.wait_for_timeout(600)
    r=await pg.evaluate("JSON.stringify(plIds().map(id=>{const c=plChart(id,.42),h=plChart(id,.1);return[id,c.mine.length,h.mine.length,Math.round(c.len),!!PLAY_META[id],[0,1,2,3].map(l=>h.mine.filter(n=>n.lane===l).length).join('/')]}))")
    print(r)
    if await pg.evaluate("plIds().length")!=14:errs.append('曲数')
    if await pg.evaluate("plIds().some(id=>plChart(id,.42).mine.length<8)"):errs.append('音符が少なすぎる曲')
    await pg.evaluate("document.querySelector('#playBtn').click()");await pg.wait_for_timeout(300)
    if SHOT:await pg.screenshot(path='/tmp/pl_list.png')
    print('rows',await pg.evaluate("document.querySelectorAll('#play .plrow').length"),'locked',await pg.evaluate("document.querySelectorAll('#play .plrow.lock').length"))
    # 何もしない → 全部ミスで★1
    await pg.evaluate("plStart('orphee','e',false)");await pg.wait_for_timeout(5000)
    if SHOT:await pg.screenshot(path='/tmp/pl_miss.png')
    await pg.wait_for_selector('#plAgain',timeout=30000)
    a=await pg.evaluate("JSON.stringify(plLoad().best.orphee)");print('idle',a)
    if '"st":1' not in a:errs.append('放置で★1にならない')
    # 自動で全部ぴったり → ★5、今日の一曲で連続1日
    await pg.evaluate("window.PLAY_AUTO=1;document.querySelector('#plBack').click()");await pg.wait_for_timeout(200)
    await pg.evaluate("document.querySelector('.pldaily').click()");await pg.wait_for_timeout(6500)
    if SHOT:await pg.screenshot(path='/tmp/pl_game.png')
    await pg.wait_for_selector('#plAgain',timeout=45000);await pg.wait_for_timeout(700)
    if SHOT:await pg.screenshot(path='/tmp/pl_res.png')
    o=await pg.evaluate("plLoad()");print('daily',o['daily'],'total',await pg.evaluate("plTotal(plLoad())"))
    did=await pg.evaluate("plDailyId(plToday())")
    if o['best'][did]['e']['st']!=5 or not o['best'][did]['e']['fc']:errs.append('自動演奏で★5にならない')
    if o['daily'].get('streak')!=1:errs.append('連続日数')
    await pg.evaluate("document.querySelector('#plBack').click()");await pg.wait_for_timeout(200)
    if SHOT:await pg.screenshot(path='/tmp/pl_list2.png')
    await pg.evaluate("document.querySelector('#plX').click()");await pg.wait_for_timeout(300)
    if not await pg.evaluate("!!document.querySelector('#playBtn')&&!document.querySelector('#play')"):errs.append('戻れない')
    # 歴史の競演：放置は負け、自動演奏は勝ち、勝つと次が開く
    await pg.evaluate("window.PLAY_AUTO=0;plOpen()");await pg.wait_for_timeout(200)
    print('duels',await pg.evaluate("document.querySelectorAll('#play [data-du]').length"))
    bal=await pg.evaluate("""(()=>{const out={};for(const d of PLAY_DUELS)for(const df of PLAY_DIFF){const rp=[.55,.62,.7,.76,.82][PLAY_DUELS.indexOf(d)]+({e:0,n:.04,h:.08})[df.k];const need=[];
      for(const acc of [.6,.7,.8,.9,.97]){let win=0;for(let k=0;k<200;k++){const ch=plChart(d.piece,df.gap,d.g);let s=0,c=0,fv=0,fe=false,rs=0,rc=0;const up=100/Math.max(6,ch.mine.length*.45);
        for(const n of ch.mine){const u=Math.random();if(u<acc){c++;fv=Math.min(100,fv+up);if(fv>=100)fe=true;s+=plPts('p',c,fe,n.x2);}else if(u<acc+(1-acc)*.6){c++;fv=Math.min(100,fv+up/2);if(fv>=100)fe=true;s+=plPts('g',c,fe,n.x2);}else{c=0;fv=Math.max(0,fv-12);fe=false;}
          const v=Math.random();if(v<rp){rc++;rs+=plPts('p',rc,false,n.x2);}else if(v<rp+(1-rp)*.6){rc++;rs+=plPts('g',rc,false,n.x2);}else rc=0;}
        if(s>rs)win++;}need.push(Math.round(win/2));}out[d.id+df.k]=need.join(' ');}return out})()""")
    print('勝率% (自分のPERFECT率 60/70/80/90/97)');[print(' ',k,v) for k,v in bal.items()]
    await pg.evaluate("plDuel('d1717','e')");await pg.wait_for_timeout(200)
    if SHOT:await pg.screenshot(path='/tmp/pl_vs.png')
    await pg.evaluate("document.querySelector('#plGo').click()");await pg.wait_for_selector('#plAgain',timeout=40000)
    if await pg.evaluate("!!(plLoad().duel.d1717||{}).e"):errs.append('放置で競演に勝ってしまう')
    await pg.evaluate("window.PLAY_AUTO=1;plDuel('d1800','e');document.querySelector('#plGo').click()");await pg.wait_for_timeout(11500)
    if SHOT:await pg.screenshot(path='/tmp/pl_dgame.png')
    await pg.wait_for_selector('#plAgain',timeout=40000);await pg.wait_for_timeout(600)
    if SHOT:await pg.screenshot(path='/tmp/pl_dres.png',full_page=True)
    if not await pg.evaluate("!!(plLoad().duel.d1800||{}).e"):errs.append('自動演奏で競演に勝てない')
    await pg.evaluate("plDuel('d1717','e');document.querySelector('#plGo').click()");await pg.wait_for_selector('#plNext',timeout=40000)
    if not await pg.evaluate("PLY.fled"):errs.append('マルシャンが逃げない')
    await pg.evaluate("document.querySelector('#plBack').click()");await pg.wait_for_timeout(200)
    if SHOT:await pg.screenshot(path='/tmp/pl_dlist.png')
    print(errs);await b.close();sys.exit(1 if errs else 0)
asyncio.run(main())
