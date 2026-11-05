const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 500, height: 820 } });
  const errs = []; p.on('console', m => { if (m.type()==='error') errs.push(m.text()); }); p.on('pageerror', e => errs.push(String(e)));
  await p.goto('http://127.0.0.1:3000/?emu=1'); await p.waitForTimeout(2500);
  const S='/tmp/claude-0/-home-user-NewLolo/b88ab53b-5043-5f2a-ab85-8e344ba830ff/scratchpad/';
  await p.screenshot({ path: S+'title.png' });
  await p.keyboard.press('Enter'); await p.waitForTimeout(800);
  await p.keyboard.press('Enter'); await p.waitForTimeout(800);
  await p.screenshot({ path: S+'after.png' });
  console.log('frame', await p.evaluate(()=>window.__emu.frame), 'errors:', errs.concat(await p.evaluate(()=>window.__emu.errors)));
  await b.close();
})();
