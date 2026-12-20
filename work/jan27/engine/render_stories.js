const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const fs = require('fs'); const path = require('path');
const ROOT = path.resolve(__dirname, '..'); const OUT = path.resolve(ROOT, '../../media/jan27/stories'); fs.mkdirSync(OUT, { recursive: true });
const st = JSON.parse(fs.readFileSync(ROOT + '/specs/stories.json', 'utf8'));
(async () => { const b = await chromium.launch();
  for (const [id, S] of Object.entries(st)) { const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
    await p.addInitScript(S => { window.STORY = S; }, S); await p.goto('file://' + __dirname + '/story.html'); await p.evaluate(() => window.ready); await p.waitForTimeout(150);
    await p.screenshot({ path: `${OUT}/${S.date}-story.jpg`, type: 'jpeg', quality: 92 }); await p.close(); }
  await b.close(); })();
