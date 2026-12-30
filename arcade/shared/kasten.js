// ARCADE, gemeinsam: Tafeln, Balken und Bayer-Raster in Pixelart (harte Kanten, Licht oben links, gerasterte Übergänge, Farben aus data/palette.json).
import { leinwand } from './sprites.js';
const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const muster = {};
/** Füllmuster: Farbe mit Dichte 0..16 von 16 Pixeln. */
export function raster(g, farbe, dichte) {
  const n = Math.max(0, Math.min(16, Math.round(dichte))), k = farbe + n;
  if (!muster[k]) {
    const c = leinwand(4, 4), q = c.getContext('2d'); q.fillStyle = farbe;
    for (let i = 0; i < 16; i++) if (B4[i] < n) q.fillRect(i % 4, i >> 2, 1, 1);
    muster[k] = g.createPattern(c, 'repeat');
  }
  return muster[k];
}
/** Schwelle 0..15 des Bayer-Rasters an der Stelle (x, y). */
export const bayer = (x, y) => B4[(y & 3) * 4 + (x & 3)];

export function rahmen(g, x, y, w, h, farbe = '#a89370', grund = '#1a1a2e') {
  g.fillStyle = '#08060c'; g.fillRect(x + 1, y - 1, w - 2, h + 2); g.fillRect(x - 1, y + 1, w + 2, h - 2); g.fillRect(x, y, w, h);
  g.fillStyle = farbe; g.fillRect(x + 1, y + 1, w - 2, h - 2);
  g.fillStyle = '#12101f'; g.fillRect(x + 3, y + 3, w - 6, h - 6);
  g.fillStyle = grund; g.fillRect(x + 4, y + 4, w - 8, h - 8);
  g.fillStyle = raster(g, '#291f3d', 8); g.fillRect(x + 4, y + 4, w - 8, 5);
  g.fillStyle = raster(g, '#291f3d', 4); g.fillRect(x + 4, y + 9, w - 8, 4);
  g.fillStyle = raster(g, '#08060c', 7); g.fillRect(x + 4, y + h - 9, w - 8, 5);
  g.fillStyle = raster(g, '#ffffff', 7); g.fillRect(x + 1, y + 1, w - 3, 1); g.fillRect(x + 1, y + 1, 1, h - 3);
  g.fillStyle = raster(g, '#08060c', 8); g.fillRect(x + 2, y + h - 2, w - 3, 1); g.fillRect(x + w - 2, y + 2, 1, h - 3);
}
/** Lebensbalken: anteil 0..1, spur = nachlaufender Verlust; farben [hell, mittel, dunkel]. */
export function balken(g, x, y, w, h, anteil, spur, farben) {
  g.fillStyle = '#08060c'; g.fillRect(x - 2, y - 1, w + 4, h + 2); g.fillRect(x - 1, y - 2, w + 2, h + 4);
  g.fillStyle = '#e2d8cb'; g.fillRect(x - 1, y - 1, w + 2, h + 2);
  g.fillStyle = '#291f3d'; g.fillRect(x, y, w, h);
  const s = Math.round(w * Math.max(0, spur)), n = anteil > 0 ? Math.max(1, Math.round(w * anteil)) : 0;
  g.fillStyle = '#fff196'; g.fillRect(x, y, s, h);
  g.fillStyle = farben[1]; g.fillRect(x, y, n, h);
  g.fillStyle = farben[0]; g.fillRect(x, y, n, 1); g.fillStyle = raster(g, farben[0], 8); g.fillRect(x, y + 1, n, 1);
  g.fillStyle = raster(g, farben[2], 8); g.fillRect(x, y + h - 2, n, 1); g.fillStyle = farben[2]; g.fillRect(x, y + h - 1, n, 1);
}
