'use strict';
// Malt das Vorschaubild (1920×1080) mit den Bausteinen der Bühne: partien/<name>/thumbnail.js setzt window.THUMB = { karten: [Namen], *mal(B) }.
// B.ebene() = neue Pixel-Ebene im 640×360-Raster, B.gross() = neue Ebene in voller Auflösung (für Karten); Reihenfolge = Reihenfolge der Aufrufe.
const { boot } = require('./boot'), fs = require('fs'), path = require('path'), O = require('./ort');
(async () => {
  const B = await boot(), { ev, G } = B; await ev('film.load()'); await ev('film.attach(0)'); await ev(fs.readFileSync(path.join(O.PARTIE_DIR, 'thumbnail.js'), 'utf-8') + ';0'); await ev('film.karten(THUMB.karten || [])'); await B.stopPump(); await ev(`${G}.__clk.freeze()`);
  const url = await ev(`(() => { const E = []; const neu = (w, h) => { const k = document.createElement('canvas'); k.width = w; k.height = h; const c = k.getContext('2d'); c.imageSmoothingEnabled = false; E.push(k); return c; };
    FX.clear(); THUMB.mal({ ebene: () => neu(W, H), gross: () => neu(1920, 1080) }); const z = document.createElement('canvas'); z.width = 1920; z.height = 1080; const c = z.getContext('2d'); c.imageSmoothingEnabled = false; for (const k of E) c.drawImage(k, 0, 0, 1920, 1080); return z.toDataURL('image/png'); })()`);
  fs.writeFileSync(process.argv[2], Buffer.from(url.split(',')[1], 'base64')); console.log('Vorschaubild:', process.argv[2], Math.round(fs.statSync(process.argv[2]).size / 1024) + ' KB'); B.close();
})().catch(e => { console.error(String(e.stack || e).slice(0, 1500)); process.exit(1); });
