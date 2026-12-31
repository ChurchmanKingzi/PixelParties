// ARCADE, gemeinsam: Text als echte Pixel auf der Leinwand. „Pixel Intv“ besteht aus Quadraten von 200 Einheiten (public/cardgen/glyphs.json); ein
// Schriftpixel wird hier genau ein (gross: 2, 3 …) Leinwandpixel, ohne Kantenglättung. Großbuchstaben sind 7 Pixel hoch, Unterlängen 2.
import { leinwand } from './sprites.js';
let GL = null;
const EIN = 200, lager = new Map();
// Das kleine Herz fehlt der Schrift; es wird mitten im Text immer rosa gezeichnet.
const HERZ = ['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...'], HERZFARBEN = ['#f8b4df', '#fc69c6', '#fc69c6', '#fe6794', '#ea2f80', '#ea2f80'];
export async function ladeSchrift() {
  if (GL) return; GL = (await fetch('/cardgen/glyphs.json').then(r => r.json())).glyphs;
  GL['♥'] = { a: 8 * EIN, herz: true, d: HERZ.map((z, y) => [...z].map((c, x) => (c === '#' ? `M${x * EIN} ${(6 - y) * EIN}h${EIN}v${-EIN}h${-EIN}z` : '')).join('')).join('') };
}
const LEER = { d: '', a: 800 };       // Leerzeichen und Unbekanntes: 4 Schriftpixel (die Umrissdatei führt kein Leerzeichen)
const zeichen = (c) => GL[c] || LEER;
export function breite(t, gross = 1) { let w = 0; for (const c of t) w += zeichen(c).a / EIN; return Math.round(w) * gross; }

function bild(t, farbe, kontur, gross) {
  const k = t + '|' + farbe + '|' + kontur + '|' + gross;
  let c = lager.get(k);
  if (c) return c;
  if (lager.size > 600) lager.clear();
  const w = breite(t) + 3, h = 13, roh = leinwand(w, h), g = roh.getContext('2d', { willReadFrequently: true });
  g.fillStyle = '#fff'; g.setTransform(1 / EIN, 0, 0, -1 / EIN, 1, 9);
  const herzen = []; let hx = 1;
  for (const z of t) { const q = zeichen(z); if (q.d) g.fill(new Path2D(q.d)); if (q.herz) herzen.push(Math.round(hx)); hx += q.a / EIN; g.translate(q.a, 0); }
  const d = g.getImageData(0, 0, w, h).data, an = (x, y) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 127;
  c = leinwand(w * gross, (h + 0) * gross); const o = c.getContext('2d');
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (an(x, y) && herzen.some(a => x >= a && x < a + 8)) o.fillStyle = HERZFARBEN[Math.max(0, Math.min(5, y - 3))];
    else if (an(x, y)) o.fillStyle = Array.isArray(farbe) ? farbe[Math.min(farbe.length - 1, Math.max(0, Math.floor((y - 2) / 7 * farbe.length)))] : farbe;
    else if (kontur && (an(x - 1, y) || an(x + 1, y) || an(x, y - 1) || an(x, y + 1) || an(x - 1, y - 1) || an(x + 1, y + 1) || an(x - 1, y + 1) || an(x + 1, y - 1))) o.fillStyle = kontur;
    else continue;
    o.fillRect(x * gross, y * gross, gross, gross);
  }
  lager.set(k, c);
  return c;
}
/** Text; (x, y) = linke obere Ecke der Großbuchstaben. o: farbe (oder Liste = waagerechte Farbbänder), kontur, gross, an: 'l' | 'm' | 'r'. */
export function text(g, t, x, y, o = {}) {
  if (!t) return;
  const s = o.gross || 1, w = breite(t, s) - s;
  const px = Math.round(x - (o.an === 'm' ? w / 2 : o.an === 'r' ? w : 0));
  g.drawImage(bild(t, o.farbe || '#ffffff', o.kontur === undefined ? '#12101f' : o.kontur, s), px - s, Math.round(y) - 2 * s);
}
/** Zeilenumbruch nach Pixelbreite. */
export function umbruch(t, max) {
  const z = []; let l = '';
  for (const w of t.split(' ')) { const p = l ? l + ' ' + w : w; if (breite(p) > max && l) { z.push(l); l = w; } else l = p; }
  if (l) z.push(l);
  return z;
}
