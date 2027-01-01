// Backt sprites/titel-start.png: das erste Bild des Titel-Hintergrunds (ohne Logo, Knöpfe und Flammen). Es überbrückt das Laden (index.html,
// public/app-arcade.jsx) und muss darum genau dem Bild gleichen, mit dem der Titel beginnt. Nach Änderungen an Karte, Figuren oder Licht neu laufen lassen:
// node arcade/hour-of-the-beast/tools/titelstart.cjs [http://localhost:3000]   (Server muss laufen, Playwright)
// titel-start.json hält den Stand der Quellen fest; test/hour-of-the-beast.test.js vergleicht ihn.
const fs = require('fs'), path = require('path'), crypto = require('crypto'); const ORT = path.join(__dirname, '..');
function stand() { const h = crypto.createHash('sha1'); for (const n of ['daten/karte.json', 'sprites/boden.png', 'sprites/oben.png', 'sprites/chars1.png', 'sprites/chars2.png', 'sprites/chars3.png', 'sprites/chars4.png', 'sprites/bild_LightmapRitual.png']) h.update(fs.readFileSync(path.join(ORT, n))); return h.digest('hex'); }
module.exports = { stand };
if (require.main === module) (async () => {
  const { chromium } = require('playwright'), b = await chromium.launch(), p = await b.newPage(); await p.goto((process.argv[2] || 'http://localhost:3000') + '/arcade/hour-of-the-beast/index.html'); await p.waitForFunction('window.__hotb', null, { timeout: 30000 });
  const url = await p.evaluate(() => { const c = document.createElement('canvas'); c.width = 640; c.height = 360; window.__hotb.titelHintergrund(c.getContext('2d', { alpha: false }), false); window.__hotb.titelHintergrund(c.getContext('2d', { alpha: false }), false); return c.toDataURL('image/png'); });
  fs.writeFileSync(path.join(ORT, 'sprites/titel-start.png'), Buffer.from(url.split(',')[1], 'base64')); fs.writeFileSync(path.join(ORT, 'sprites/titel-start.json'), JSON.stringify({ stand: stand() }) + '\n', 'utf8');
  await b.close(); console.log('titel-start.png', fs.statSync(path.join(ORT, 'sprites/titel-start.png')).size, 'Byte');
})().catch((e) => { console.error(e); process.exit(1); });
