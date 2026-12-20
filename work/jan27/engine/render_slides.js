// node render_slides.js  -> renders every photo post (TikTok 1080x1920; Instagram 1080x1440 for carousel days) and the stories
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const fs = require('fs'); const path = require('path');
const ROOT = path.resolve(__dirname, '..'); const MEDIA = path.resolve(ROOT, '../../media/jan27');
const posts = JSON.parse(fs.readFileSync(ROOT + '/specs/photos.json', 'utf8'));
const IG = ['P2', 'P4', 'P6', 'P9', 'P11', 'P13', 'P16', 'P18', 'P20', 'P23', 'P25', 'P27'];
const only = process.argv.slice(2);
(async () => {
  const b = await chromium.launch();
  for (const [id, P] of Object.entries(posts)) {
    if (only.length && !only.includes(id)) continue;
    const n = P.items.length + 2;
    for (const size of IG.includes(id) ? ['tt', 'ig'] : ['tt']) {
      const dir = `${MEDIA}/photos/${P.date}-${id.toLowerCase()}/${size}`; fs.mkdirSync(dir, { recursive: true });
      for (let i = 0; i < n; i++) {
        const p = await b.newPage({ viewport: { width: 1080, height: size === 'tt' ? 1920 : 1440 } });
        await p.addInitScript(([P, i, size]) => { window.POST = P; window.IDX = i; window.SIZE = size; }, [P, i, size]);
        await p.goto('file://' + __dirname + '/slides.html'); await p.evaluate(() => window.ready); await p.waitForTimeout(80);
        await p.screenshot({ path: `${dir}/${String(i + 1).padStart(2, '0')}.jpg`, type: 'jpeg', quality: 92 }); await p.close();
      }
    }
    console.log(id, 'done');
  }
  await b.close();
})();
