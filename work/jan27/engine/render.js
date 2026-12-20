// node render.js <format.html> <resolved-spec.json> <outdir> <mode: frames|stills> [t1,t2,...]
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const fs = require('fs'); const path = require('path');
const [html, specFile, out, mode, list] = process.argv.slice(2);
(async () => {
  const spec = JSON.parse(fs.readFileSync(specFile, 'utf8'));
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  p.on('pageerror', e => console.log('PAGEERR', e.message));
  await p.addInitScript(s => { window.SPEC = s; }, spec);
  await p.goto('file://' + path.resolve(html));
  await p.waitForFunction(() => window.ready); await p.evaluate(() => window.ready);
  await p.waitForTimeout(300);
  fs.mkdirSync(out, { recursive: true });
  const ts = mode === 'stills' ? list.split(',').map(Number) : [...Array(Math.round(spec.dur * 30)).keys()].map(f => f / 30);
  let i = 0;
  for (const t of ts) {
    await p.evaluate(t => { window.pending = null; seek(t); }, t); await p.evaluate(() => window.pending); await p.evaluate(() => new Promise(r => requestAnimationFrame(() => r())));
    const name = mode === 'stills' ? `s${t.toFixed(2)}.jpg` : `f${String(i).padStart(4, '0')}.jpg`;
    await p.screenshot({ path: `${out}/${name}`, type: 'jpeg', quality: mode === 'stills' ? 88 : 94 }); i++;
  }
  await b.close();
})();
