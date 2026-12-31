// Backt sprites/himmel/titel-start.png: das erste Bild des Titel-Hintergrunds (ohne Logo, Knöpfe und Molinda). Es überbrückt das Laden (index.html,
// public/app-arcade.jsx) und muss darum genau dem Bild gleichen, mit dem der Titel beginnt. Nach Änderungen am Titelhimmel (tools/kulisse.py titel), an der
// Inselverteilung oder den Zuschauern neu laufen lassen: node arcade/moe-wars/tools/titelstart.cjs [http://localhost:3000]   (Server muss laufen, Playwright)
// titel-start.json hält den Stand der Quellen fest; test/arcade.test.js vergleicht ihn.
const fs = require('fs'), path = require('path'), crypto = require('crypto'); const ORT = path.join(__dirname, '..');
async function stand() {
  const { Spiel, TITEL_SAAT, LEUTE_PLATZ } = await import('file://' + path.join(ORT, 'js/spiel.js')), h = crypto.createHash('sha1');
  for (const n of ['titel.json', 'titel-erde.png', 'titel-wolken.png', 'titel-inseln.png']) h.update(fs.readFileSync(path.join(ORT, 'sprites/himmel', n)));
  h.update(JSON.stringify([new Spiel({ saat: TITEL_SAAT }).inseln, LEUTE_PLATZ])); return h.digest('hex');
}
module.exports = { stand };
if (require.main === module) (async () => {
  const { chromium } = require('playwright'), b = await chromium.launch(), p = await b.newPage(); await p.goto((process.argv[2] || 'http://localhost:3000') + '/arcade/moe-wars/index.html'); await p.waitForFunction('window.__moe', null, { timeout: 30000 });
  const url = await p.evaluate(async () => {
    const [S, Z] = await Promise.all([import('/arcade/moe-wars/js/spiel.js'), import('/arcade/moe-wars/js/zeichnen.js')]), c = document.createElement('canvas'); c.width = S.B; c.height = S.H;
    const s = new S.Spiel({ saat: S.TITEL_SAAT }); s.titel = true; s.spieler.sichtbar = false; Z.szene(c.getContext('2d', { alpha: false }), s, 0); return c.toDataURL('image/png');
  });
  fs.writeFileSync(path.join(ORT, 'sprites/himmel/titel-start.png'), Buffer.from(url.split(',')[1], 'base64')); fs.writeFileSync(path.join(ORT, 'sprites/himmel/titel-start.json'), JSON.stringify({ sheet: 'himmel/titel-start.png', frameWidth: 640, frameHeight: 360, frames: 1, frameMs: 100, reihen: [''], stand: await stand() }) + '\n', 'utf8');
  await b.close(); console.log('titel-start.png', fs.statSync(path.join(ORT, 'sprites/himmel/titel-start.png')).size, 'Byte');
})().catch((e) => { console.error(e); process.exit(1); });
