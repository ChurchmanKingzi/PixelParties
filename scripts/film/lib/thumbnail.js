'use strict';
// Malt das Vorschaubild (1920×1080) mit den Bausteinen der Bühne: partien/<name>/thumbnail.js setzt window.THUMB = { karten: [Namen], *mal(B) }.
// B.ebene() = neue Pixel-Ebene im 640×360-Raster, B.gross() = neue Ebene in voller Auflösung (für Karten); Reihenfolge = Reihenfolge der Aufrufe.
// THUMB.hoch = { name(B) } schreibt thumbnail-<name>.png im Hochformat (1080×1920, Titelbild für TikTok und Reels; die Profilseiten zeigen davon nur die mittleren 1080×1440).
// Figuren und Effekte immer aus der Originalgrafik des Spiels nehmen (SHEET, THUMB.bilder = { name: '/film/quelle/card-art/native/….png' } → BILD.name), nichts neu malen. THUMB.varianten = { name(B) } schreibt zusätzlich thumbnail-<name>.png, für den Vergleichstest bei YouTube.
const { boot } = require('./boot'), fs = require('fs'), path = require('path'), O = require('./ort');
(async () => {
  const B = await boot(), { ev, G } = B; await ev('film.load()'); await ev('film.attach(0)'); await ev('(() => {' + fs.readFileSync(path.join(O.PARTIE_DIR, 'thumbnail.js'), 'utf-8') + '\n})();0'); await ev('film.karten(THUMB.karten || [])'); await ev(`(async () => { window.BILD = {}; for (const [n, u] of Object.entries(THUMB.bilder || {})) { const i = new Image(); i.src = u; await i.decode(); BILD[n] = i; } })()`); await B.stopPump(); await ev(`${G}.__clk.freeze()`);
  for (const v of [null, ...await ev('Object.keys({ ...THUMB.varianten, ...THUMB.hoch })')]) { const ziel = v ? process.argv[2].replace(/\.png$/, `-${v}.png`) : process.argv[2];
    const url = await ev(`(() => { const E = [], MAL = ${v ? `(THUMB.hoch || {})[${JSON.stringify(v)}]` : 'null'}, [GW, GH] = MAL ? [1080, 1920] : [1920, 1080]; const neu = (w, h) => { const k = document.createElement('canvas'); k.width = w; k.height = h; const c = k.getContext('2d'); c.imageSmoothingEnabled = false; E.push(k); return c; };
      FX.clear(); (MAL || ${v ? `THUMB.varianten[${JSON.stringify(v)}]` : 'THUMB.mal'})({ ebene: () => neu(W, H), gross: () => neu(GW, GH) }); const z = document.createElement('canvas'); z.width = GW; z.height = GH; const c = z.getContext('2d'); c.imageSmoothingEnabled = false; for (const k of E) c.drawImage(k, 0, 0, GW, GH); return z.toDataURL('image/png'); })()`);
    fs.writeFileSync(ziel, Buffer.from(url.split(',')[1], 'base64')); console.log('Vorschaubild:', ziel, Math.round(fs.statSync(ziel).size / 1024) + ' KB'); } B.close();
})().catch(e => { console.error(String(e.stack || e).slice(0, 1500)); process.exit(1); });
