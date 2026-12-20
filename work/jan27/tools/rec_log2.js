// Real check-in: Fatigue to Severe, then open its note and type one line. Fake clock, exact 30 fps.
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const fs = require('fs'); const seed = require('./seed');
const URL = 'http://localhost:8090'; const OUT = process.argv[2] || 'frames_log2'; const MODE = process.argv[3] || 'record';
fs.mkdirSync(OUT, { recursive: true });
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, locale: 'en-GB', timezoneId: 'Europe/London' });
  const p = await ctx.newPage();
  await p.goto(URL); await p.waitForTimeout(1500);
  const data = seed();
  await p.evaluate(([data]) => { localStorage.clear(); for (const [k, v] of Object.entries(data)) localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v));
    localStorage.setItem('consentAccepted', JSON.stringify({ accepted: true, timestamp: new Date().toISOString(), version: '1.0' })); localStorage.setItem('demoPro', '1'); }, [data]);
  await p.clock.install({ time: new Date('2026-12-20T09:12:00Z') });
  await p.goto(URL + '/log'); await p.clock.runFor(4000); await p.waitForTimeout(800);
  // browser-only focus ring: hide it so the screen matches the phone
  await p.addStyleTag({ content: 'textarea:focus,input:focus{outline:none!important;box-shadow:none!important}' });
  const card = p.getByText('Fatigue', { exact: true }).first();
  const scroller = await p.evaluateHandle(() => [...document.querySelectorAll('div')].filter(d => d.scrollHeight > d.clientHeight + 50 && getComputedStyle(d).overflowY !== 'visible').sort((a, b) => b.scrollHeight - a.scrollHeight)[0]);
  const box0 = await card.boundingBox(); await p.evaluate(([el, dy]) => { el.scrollTop += dy; }, [scroller, box0.y - 255]);
  await p.clock.runFor(600); await p.waitForTimeout(300);
  const box = await card.boundingBox();
  let f = 0; const shot = async (n) => { for (let i = 0; i < n; i++) { await p.screenshot({ path: `${OUT}/f${String(f++).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 95 }); await p.clock.runFor(1000 / 30); } };
  const tapAt = async (x, y) => { await p.touchscreen.tap(x, y); };
  const taps = [];
  const cx = box.x + box.width / 2, cy = box.y + box.height / 2 - 10;
  if (MODE === 'record') await shot(18);
  for (let i = 0; i < 3; i++) { taps.push([f, cx, cy]); await tapAt(cx, cy); if (MODE === 'record') await shot(16); else { await p.clock.runFor(600); } }
  // the pencil button on the card: find an element near the card's bottom right
  await p.clock.runFor(300); await p.waitForTimeout(200);
  const cardBox = await p.evaluate(() => { const t = [...document.querySelectorAll('div')].find(d => d.textContent === 'Fatigue'); let el = t; for (let i = 0; i < 6; i++) { el = el.parentElement; const r = el.getBoundingClientRect(); if (r.width > 150 && r.height > 100) return { x: r.x, y: r.y, w: r.width, h: r.height }; } return null; });
  console.log('card', JSON.stringify(cardBox));
  const px = 166, py = 330;
  if (MODE === 'record') await shot(4);
  taps.push([f, px, py]); await tapAt(px, py);
  if (MODE === 'still') { await p.clock.runFor(800); await p.waitForTimeout(300); await p.screenshot({ path: OUT + '/after_pencil.png' }); await b.close(); return; }
  await shot(14);
  const input = p.getByPlaceholder(/Add a note about this symptom/);
  await input.focus({preventScroll:true});
  const line = 'Wiped out by 3pm.';
  for (const ch of line) { await p.keyboard.type(ch); await shot(2); }
  await shot(14);
  console.log('frames', f); fs.writeFileSync(OUT + '/taps.json', JSON.stringify(taps));
  await b.close();
})();
