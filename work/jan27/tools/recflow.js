// Generic frame-exact recorder for the real Clari web build.
// node recflow.js <flow> <outdir>     flows: checkin | summary | insights
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const fs = require('fs'); const seed = require('./seed');
const URL = 'http://localhost:8090';
const [flow, OUT] = process.argv.slice(2);
fs.mkdirSync(OUT, { recursive: true });
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, locale: 'en-GB', timezoneId: 'Europe/London' });
  const p = await ctx.newPage();
  await p.goto(URL); await p.waitForTimeout(1200);
  await p.evaluate(([data]) => { localStorage.clear(); for (const [k, v] of Object.entries(data)) localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v));
    localStorage.setItem('consentAccepted', JSON.stringify({ accepted: true, timestamp: new Date().toISOString(), version: '1.0' })); localStorage.setItem('demoPro', '1'); }, [seed()]);
  await p.clock.install({ time: new Date('2026-12-20T09:12:00Z') });
  const route = { checkin: '/log', summary: '/report', insights: '/insights' }[flow];
  await p.goto(URL + route); await p.clock.runFor(3000); await p.waitForTimeout(900);
  await p.addStyleTag({ content: 'textarea:focus,input:focus{outline:none!important;box-shadow:none!important}' });
  const sc = await p.evaluateHandle(() => [...document.querySelectorAll('div')].filter(d => d.scrollHeight > d.clientHeight + 50 && getComputedStyle(d).overflowY !== 'visible').sort((a, b) => b.scrollHeight - a.scrollHeight)[0]);
  let f = 0; const taps = [];
  const shot = async (n) => { for (let i = 0; i < n; i++) { await p.screenshot({ path: `${OUT}/f${String(f++).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 93 }); await p.clock.runFor(1000 / 30); } };
  const ease = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  const scrollTo = async (y, n) => { const y0 = await p.evaluate(el => el.scrollTop, sc); for (let i = 1; i <= n; i++) { await p.evaluate(([el, v]) => { el.scrollTop = v; }, [sc, y0 + (y - y0) * ease(i / n)]); await shot(1); } };
  const tapText = async (text, hold, dy = 0) => { const el = p.getByText(text, { exact: true }).first(); const bx = await el.boundingBox(); const x = bx.x + bx.width / 2, y = bx.y + bx.height / 2 + dy; taps.push([f, x, y]); await p.touchscreen.tap(x, y); await shot(hold); };
  const yOf = async (text) => p.evaluate(([el, t]) => { const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) if (n.textContent.trim() === t) return n.parentElement.getBoundingClientRect().y + el.scrollTop; return null; }, [sc, text]);
  if (flow === 'checkin') {
    await shot(12);
    await scrollTo(430, 14);
    await tapText('Fatigue', 9); await tapText('Fatigue', 10); await tapText('Joint Pain', 10);
    await scrollTo((await yOf('Brain Fog')) - 380, 14); await tapText('Brain Fog', 10);
    await scrollTo((await yOf('Sleep Disruption')) - 380, 12); await tapText('Sleep Disruption', 9); await tapText('Sleep Disruption', 10);
    await scrollTo((await yOf('What triggered symptoms today?')) - 200, 14); await tapText('Caffeine', 9); await tapText('Stress', 10);
    const end = await p.evaluate(el => el.scrollHeight - el.clientHeight, sc); await scrollTo(end, 18);
    await shot(4); await tapText('Save Check-In', 50);
  } else if (flow === 'summary') {
    await shot(24); await scrollTo(330, 30); await shot(14); await scrollTo(1150, 60); await shot(30);
  } else if (flow === 'insights') {
    await p.evaluate(([el, v]) => { el.scrollTop = v; }, [sc, (await yOf('TRIGGER ANALYSIS')) - 140]); await p.clock.runFor(1500); await p.waitForTimeout(300);
    await shot(30); await scrollTo((await yOf('Triggers and symptom severity')) - 150, 50); await shot(60);
  }
  fs.writeFileSync(OUT + '/taps.json', JSON.stringify({ frames: f, taps }));
  console.log(flow, 'frames', f, 'taps', taps.length);
  await b.close();
})();
