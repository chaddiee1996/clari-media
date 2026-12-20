// node render.js stills 0,3,6.5,9,12.3,14.2,15.8   |   node render.js frames 16.4
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const fs = require('fs'); const path = require('path');
const [mode, arg] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  await p.goto('file://' + path.resolve('reel.html'));
  await p.evaluate(() => window.ready);
  await p.waitForTimeout(500);
  if (mode === 'stills') {
    fs.mkdirSync('stills', { recursive: true });
    for (const t of arg.split(',').map(Number)) {
      await p.evaluate(t => seek(t), t); await p.evaluate(() => new Promise(r => requestAnimationFrame(() => r())));
      await p.screenshot({ path: `stills/t${t.toFixed(2)}.png` });
    }
  } else {
    fs.mkdirSync('frames', { recursive: true });
    const N = Math.round(+arg * 30);
    for (let f = 0; f < N; f++) {
      await p.evaluate(t => seek(t), f / 30); await p.evaluate(() => new Promise(r => requestAnimationFrame(() => r())));
      await p.screenshot({ path: `frames/f${String(f).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 94 });
    }
  }
  await b.close();
})();
