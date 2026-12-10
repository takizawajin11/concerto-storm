"""本編の演奏会を自分で弾く。 python3 tests/playcon.py s1781 k525"""
import asyncio,sys,os
from playwright.async_api import async_playwright
SC=sys.argv[1] if len(sys.argv)>1 else 's1781'
PID=sys.argv[2] if len(sys.argv)>2 else 'k525'
SHOT=len(sys.argv)>3
CLR="for(let j=0;j<5;j++)document.querySelectorAll('.cardov').forEach(x=>x.click());while(MQ.length)MQ.shift();nextModal();"
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required']);pg=await b.new_page(viewport={'width':400,'height':860})
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m:errs.append(m.text) if m.type=='warning' and '生演奏' in m.text else None)
    await pg.goto(os.environ.get('CS_URL','http://localhost:8766/index.html'));await pg.wait_for_timeout(600)
    bad=await pg.evaluate("Object.keys(LIVE).filter(id=>!Object.values(SCEN).some(s=>s.rep.some(r=>r.id===id)))")
    print('scores',await pg.evaluate("Object.keys(LIVE).join(',')"),'orphans',bad)
    await pg.click(f'[data-s="{SC}"]');await pg.wait_for_timeout(300)
    await pg.evaluate("document.querySelector('[data-h]').click()");await pg.wait_for_timeout(300)
    await pg.evaluate("document.querySelector('#mBtns button.gold').click()");await pg.wait_for_timeout(1200)
    await pg.evaluate(CLR+"try{closeScene()}catch(e){};window.LIVE_FORCE=1;P().money=9000;P().stamina=100;SC.chars.filter(c=>!G.charOwner[c.id]).slice(0,8).forEach(c=>{if(!G.members.includes(c.id))G.members.push(c.id)});const _pc=SC.rep.find(r=>r.id==='"+PID+"');if(_pc&&_pc.by&&charById(_pc.by)&&!G.members.includes(_pc.by)&&_pc.by!==G.pid)G.members.push(_pc.by);TAB='map';render();")
    await pg.wait_for_timeout(1300);await pg.evaluate(CLR)
    await pg.evaluate("document.querySelector('#aConcert').click()");await pg.wait_for_timeout(300)
    await pg.evaluate("document.querySelector('#scene [data-h]').click()");await pg.wait_for_timeout(300)
    print('badge',await pg.evaluate("document.querySelectorAll('.lvbadge').length"))
    if SHOT:await pg.screenshot(path='/tmp/lv_list.png')
    idx=await pg.evaluate(f"[recitalPiece()].concat(SC.rep).findIndex(r=>r.id==='{PID}')")
    await pg.evaluate(f"document.querySelector('#scene [data-pi=\"{idx}\"]').click()");await pg.wait_for_timeout(300)
    print('button',await pg.evaluate("(()=>{const b=document.querySelector('#goPlay');return b?[b.disabled,PR.L.includes('you')]:null})()"))
    await pg.evaluate("(()=>{if(!PR.L.includes('you')){const i=PR.p.slots.findIndex((s,i)=>candidates(s).includes('you')||true);PR.L[i]='you';lineup();}})()");await pg.wait_for_timeout(200)
    if SHOT:await pg.screenshot(path='/tmp/pc_lineup.png',full_page=True)
    if await pg.evaluate("!document.querySelector('#goPlay')||document.querySelector('#goPlay').disabled"):errs.append('自分で弾くボタンが押せない')
    q0=await pg.evaluate("evalLineup(PR.p,PR.L).q");st0=await pg.evaluate("P().stamina")
    await pg.evaluate("window.PLAY_AUTO=1;document.querySelector('#goPlay').click()");await pg.wait_for_timeout(5000)
    if SHOT:await pg.screenshot(path='/tmp/pc_game.png')
    await pg.wait_for_selector('#plGoOn',timeout=45000);await pg.wait_for_timeout(500)
    if SHOT:await pg.screenshot(path='/tmp/pc_res.png')
    await pg.evaluate("document.querySelector('#plGoOn').click()");await pg.wait_for_timeout(1500)
    for i in range(14):
      if await pg.evaluate('document.body.innerText.includes("あなたが自分で弾いた")'):break
      await pg.evaluate("document.querySelectorAll('.cardov').forEach(x=>x.click())");await pg.wait_for_timeout(1000)
    ok=await pg.evaluate('document.body.innerText.includes("あなたが自分で弾いた")')
    print('note shown',ok,'q0',q0,'stamina',st0,'->',await pg.evaluate("P().stamina"),'cb',await pg.evaluate("PLAY_CB"))
    if SHOT:await pg.screenshot(path='/tmp/pc_end.png')
    if not ok:errs.append('結果に本番の出来が出ない')
    if await pg.evaluate("!!PLAY_CB||!!document.querySelector('#play')||G.flags.liveOff===true"):errs.append('後始末')
    print('ERR',errs);await b.close();sys.exit(1 if errs else 0)
asyncio.run(main())
