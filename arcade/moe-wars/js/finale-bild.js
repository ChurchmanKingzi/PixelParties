// MOE WARS: malt die Bühne aus finale.js. Alles in ganzen Pixeln und harten Farbstufen; Dunkel und Licht sind Bayer-Raster, nie Alpha.
// Reihenfolge in zeichnen.js: himmel → hinten → Bosse → mitte (Phönix, Schädel) → Monami und Molinda → vorn (Schild, Teilchen, Blitz, Kinostreifen).
import { leinwand } from '../../shared/sprites.js';
import { raster, bayer } from '../../shared/kasten.js';
import { B, H } from './spiel.js';
import { PHOENIX_BILDER, klemm01 } from './finale.js';

const FEUER = ['#ffffff', '#f7f5b8', '#f6e70e', '#f47b22', '#ca2c29', '#6f1a13'], SOG = ['#6f1a13', '#ca2c29', '#f47b22', '#f6e70e', '#f7f5b8'], ASCHE = ['#d0d0d0', '#aaaaaa', '#8c8c8c', '#6f6f6f', '#404040'], ROSA = ['#ffffff', '#f9a4b5', '#f75981', '#dd4b76'];
const HERZCHEN = ['#.#', '###', '.#.'];      // das kleine Herz der Karte „MOE Shield“
const R = Math.round;

function klecks(g, farbe, x, y, n) {                    // Flammenzunge: ab 3 Pixeln eine Raute statt eines Klotzes
  g.fillStyle = farbe; n = Math.max(1, R(n)); x = R(x); y = R(y);
  if (n < 3) { g.fillRect(x, y, n, n); return; }
  const h = n >> 1; g.fillRect(x - h + 1, y - h, n - 2, n); g.fillRect(x - h, y - h + 1, n, n - 2); if (n > 4) g.fillRect(x - 1, y - h - 2, 2, 2);
}
const teil = (g, blatt, o) => {
  const k = o.alter / o.leben;
  if (o.art === 'feder') { const b = blatt.feder; if (k < .8 || R(o.alter * 14) % 2) b.zeichne(g, 0, Math.floor(o.alter * 5 + o.ph), o.x, o.y); return; }
  if (o.art === 'herzchen') { g.fillStyle = k > .75 ? '#dd4b76' : '#f75981'; const x = R(o.x), y = R(o.y); HERZCHEN.forEach((z, j) => [...z].forEach((c, i) => { if (c === '#') g.fillRect(x + i - 1, y + j - 1, 1, 1); })); g.fillStyle = '#f9a4b5'; g.fillRect(x - 1, y - 1, 1, 1); return; }
  const F = o.art === 'sog' ? SOG : o.art === 'asche' ? ASCHE : o.art === 'rosa' ? ROSA : FEUER;
  klecks(g, F[Math.min(F.length - 1, Math.floor(k * F.length))], o.x, o.y, o.art === 'sog' ? o.gr * (.6 + k * .7) : o.gr * (1 - k * .65));
};

export function hinten(g, f, strahl) {
  if (f.nacht > 0) { g.fillStyle = raster(g, f.farbe, f.zoom && f.nacht > .5 ? 16 : 11 * f.nacht);      // in der Nahaufnahme eine ruhige Fläche statt des vergrößerten Rasters
    g.fillRect(0, 0, B, H); }
  const l = f.laden || (f.phoenix && f.phoenix.art !== 'schlag' && { x: f.phoenix.x, y: f.phoenix.y, k: .8 });
  if (l && strahl) for (let i = 0; i < 9; i++) strahl(g, i % 2 ? '#ca2c29' : '#f47b22', l.x, l.y, i / 9 * Math.PI * 2 + f.t * .35, .03 + .07 * l.k * (.7 + .3 * Math.sin(f.t * 5 + i * 2)));
  if (f.zoom && f.nacht > .5 && strahl) for (let i = 0; i < 10; i++) strahl(g, i % 2 ? '#40284a' : '#404040', f.zoom.x, f.zoom.y, i / 10 * Math.PI * 2 - f.t * .4, .09);
  else if (f.schaedel && strahl) for (let i = 0; i < 8; i++) strahl(g, i % 2 ? '#404040' : '#40284a', f.schaedel.x, f.schaedel.y, i / 8 * Math.PI * 2 - f.t * .3, .08 * f.schaedel.k);
}
let _matt = null;
/** Blatt mit Raster-Deckung 0..1 (Schädel, Flügel, die vergehen). */
function matt(g, b, reihe, frame, x, y, deckung) {
  if (deckung <= 0) return; if (deckung >= 1) { b.zeichne(g, reihe, frame, x, y); return; }
  _matt = _matt || leinwand(260, 260); const q = _matt.getContext('2d'); q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, 260, 260); b.zeichne(q, reihe, frame, 130, 130);
  q.globalCompositeOperation = 'destination-in'; q.fillStyle = raster(q, '#ffffff', deckung * 16); q.fillRect(0, 0, 260, 260); g.drawImage(_matt, R(x - b.w / 2) - (130 - b.w / 2), R(y - b.h / 2) - (130 - b.h / 2));
}
export function mitte(g, f, blatt) {
  const p = f.phoenix, l = f.laden, d = f.schaedel;
  if (l && l.k > .02) {                                // Glutball in Marys Händen
    const r = 5 + 26 * l.k + Math.sin(f.t * 22) * 2 * l.k; [['#6f1a13', 1.25, 6], ['#ca2c29', 1, 10], ['#f47b22', .8, 16], ['#f6e70e', .58, 16], ['#f7f5b8', .36, 16]].forEach(([c, m, n]) => { g.fillStyle = raster(g, c, n); const q = r * m; for (let y = -Math.floor(q); y <= q; y++) { const w = R(Math.sqrt(Math.max(0, q * q - y * y)) + Math.sin(y * 1.7 + f.t * 30) * l.k); if (w > 0) g.fillRect(R(l.x) - w, R(l.y) + y, w * 2, 1); } });
  }
  if (p) {
    const b = blatt.phoenixGross, n = PHOENIX_BILDER[p.art], i = p.art === 'flug' ? Math.floor(p.t * 24) % n : p.art === 'wachs' ? Math.min(n - 1, Math.floor(p.t / p.dauer * n)) : Math.min(n - 1, Math.floor((p.t / p.dauer) ** .8 * n));
    if (p.art !== 'schlag' || p.t < p.dauer) b.zeichne(g, p.art === 'wachs' ? 'wachs' : p.art + (i >> 4), i & 15, p.x, p.y);
  }
  if (d) matt(g, blatt.schaedel, 0, blatt.schaedel.frame(d.t), d.x, d.y + Math.sin(d.t * 2.4) * 4, d.k * .9);
}
const BOGEN = ['#b33d5f', '#dd4b76', '#f75981', '#f9a4b5', '#fae5eb'];
/** Der Schild: der Bogen der Karte (Rand, Licht oben, Mitte, Schatten unten), nur groß; Treffer laufen als Wellen nach außen. Darunter ein zartrosa Schleier. */
function schild(g, q) {
  const w = Math.floor(q.halb * klemm01(q.k)), x0 = R(q.x);
  for (let dx = -w; dx <= w; dx++) {
    const u = dx / q.halb, rand = w - Math.abs(dx); let hub = 0, hell = 0;
    for (const o of q.wellen) { const e = Math.abs(Math.abs(q.x + dx - o.x) - o.t * 260), a = Math.max(0, 1 - e / 22) * (1 - o.t / 1.2); hub += Math.sin(o.t * 26 - Math.abs(dx) * .12) * 3.4 * a; hell = Math.max(hell, a); }
    const y = R(q.y + 40 * u * u + hub), d = Math.max(2, Math.min(11, 3 + rand * .7)) - (Math.abs(u) > .8 ? 1 : 0), x = x0 + dx, lauf = ((dx - q.t * 90) % 120 + 120) % 120 < 14 || hell > .35;
    for (let j = 0; j < d; j++) {
      const k = j / (d - 1 || 1), stufe = j === 0 || j >= d - 1 || rand < 2 ? 0 : k < .32 ? 3 : k < .6 ? 2 + (bayer(x, y + j) > 11 ? 1 : 0) : 1 + (bayer(x, y + j) > 7 ? 1 : 0);
      g.fillStyle = BOGEN[Math.min(4, stufe + (lauf && stufe ? 1 : 0) + (hell > .7 && stufe ? 1 : 0))]; g.fillRect(x, y + j, 1, 1);
    }
    for (let j = 0; j < 40 * (1 - u * u); j++) if (bayer(x, y + d + j) < (hell > .3 ? 6 : 4) * (1 - j / 40)) { g.fillStyle = j < 12 ? '#fae5eb' : '#f9a4b5'; g.fillRect(x, y + d + j, 1, 1); }
  }
}
export function vorn(g, f, blatt) {
  if (f.schild && f.schild.k > 0) schild(g, f.schild);
  for (const o of f.teile) teil(g, blatt, o);
  const h = f.herz; if (h) { const b = blatt.verwandlung, i = Math.min(4, Math.floor(h.t / .07)); b.zeichne(g, 0, i, h.x + (h.t > .55 ? R(Math.sin(h.t * 90)) : 0), h.y, h.t > .72 && R(h.t * 40) % 2 ? '#ffffff' : null); }
  if (f.blitz > 0) { g.fillStyle = raster(g, '#ffffff', 16 * Math.min(1, f.blitz * 1.3)); g.fillRect(0, 0, B, H); }
}
/** Kinostreifen; nach Zoom und Beben, vor dem Dialogfenster. */
export function streifen(g, f) {
  if (f.balken > 0) { const n = R(26 * f.balken); g.fillStyle = '#08060c'; g.fillRect(0, 0, B, n); g.fillRect(0, H - n, B, n); }
}
/** Mary außerhalb des Kampfs, von vorn aus Flügeln und Körper zusammengesetzt. gestalt: 'keucht' | 'altert' (b.wandel 0..1) | 'alt' | 'kahl' (die Flügel vergehen, b.wandel 0..1) | 'stuerzt'. */
export function mary(g, s, b, blatt, fern) {
  const k = blatt.maryKoerper, fl = blatt.maryFluegel, x = b.x + (b.hopp ? b.hopp[0] : 0), y = b.y + (b.hopp ? b.hopp[1] : 0), t = b.t, w = b.wandel || 0;
  if (b.gestalt === 'stuerzt') { fern(g, k, 'stuerzt', Math.floor(t * 11) % k.m.stuerzt, x, y, b.mal ?? 1, b.deckung ?? 1); return; }
  if (b.gestalt === 'alt') { blatt.maryAlt.zeichne(g, 'r' + b.blick, blatt.maryAlt.frame(t * .8), x, y); return; }
  const f = fl.frame(t * (b.gestalt === 'keucht' ? .75 : .9));
  if (b.gestalt === 'keucht') { fl.zeichne(g, 'jung', f, x, y); k.zeichne(g, 'keucht', Math.floor(t * 7) % k.m.keucht, x, y); return; }
  if (b.gestalt === 'altert') {                        // das Grau kriecht von den Federspitzen zum Rücken, während sie die Hände vors Gesicht schlägt
    matt(g, fl, 'jung', f, x, y, 1); matt(g, fl, 'grau', f, x, y, klemm01(w * 1.5 - .3)); const i = Math.min(63, Math.floor(w * 64)); k.zeichne(g, 'altert' + (i >> 4), i & 15, x, y); return;
  }
  matt(g, fl, 'grau', f, x, y, 1 - w); k.zeichne(g, 'alt', 0, x, y);
}
