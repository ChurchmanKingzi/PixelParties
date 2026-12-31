// MOE WARS: malt die Bühne aus finale.js. Alles in ganzen Pixeln und harten Farbstufen; Dunkel und Licht sind Bayer-Raster, nie Alpha.
// Reihenfolge in zeichnen.js: himmel → hinten → Bosse → mitte (Phönix, Schädel) → Monami und Molinda → vorn (Schild, Teilchen, Blitz, Kinostreifen).
import { leinwand } from '../../shared/sprites.js';
import { raster, bayer } from '../../shared/kasten.js';
import { B, H } from './spiel.js';
import { text, breite, umbruch } from '../../shared/schrift.js';
import { PHOENIX_BILDER, PHOENIX_REIHE, SCHNABEL, klemm01 } from './finale.js';

const FEUER = ['#ffffff', '#f7f5b8', '#f6e70e', '#f47b22', '#ca2c29', '#6f1a13'], SOG = ['#6f1a13', '#ca2c29', '#f47b22', '#f6e70e', '#f7f5b8'], ASCHE = ['#d0d0d0', '#aaaaaa', '#8c8c8c', '#6f6f6f', '#404040'], ROSA = ['#ffffff', '#f9a4b5', '#f75981', '#dd4b76'], GOLD = ['#fff196', '#ffdd00', '#fff196', '#c68206'];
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
  const F = o.art === 'sog' ? SOG : o.art === 'asche' ? ASCHE : o.art === 'rosa' ? ROSA : o.art === 'gold' ? [GOLD[Math.floor(o.alter * 6 + o.ph) % 4]] : FEUER;
  klecks(g, F[Math.min(F.length - 1, Math.floor(k * F.length))], o.x, o.y, o.art === 'sog' ? o.gr * (.6 + k * .7) : o.gr * (1 - k * .65));
};

/** Dunkel über dem Himmel: Der ist selbst im Bayer-Raster gemalt. Läge dasselbe Raster darüber, bliebe je nach Scrollstand immer nur EINE seiner Farben übrig
    und der Ton spränge beim Ziehen. Deshalb hier ein unregelmäßiges Raster (Interleaved Gradient Noise). */
const _nacht = {};
function nacht(g, farbe, dichte) {
  const n = Math.max(0, Math.min(32, R(dichte * 2))), k = farbe + n;
  if (!_nacht[k]) { const c = leinwand(128, 128), q = c.getContext('2d'); q.fillStyle = farbe; for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) { const v = 52.9829189 * ((.06711056 * x + .00583715 * y) % 1) % 1; if (v * 32 < n) q.fillRect(x, y, 1, 1); } _nacht[k] = g.createPattern(c, 'repeat'); }
  return _nacht[k];
}
export function hinten(g, f, strahl, grossesHerz) {
  if (f.ende) {                                        // Schlussbild: Strahlenkranz und das große Herz der Karten
    const t = f.ende.t, x = B / 2, y = 190; g.fillStyle = raster(g, '#4b1021', 6); g.fillRect(0, 0, B, H);
    for (let i = 0; i < 16; i++) strahl(g, i % 2 ? '#fbe181' : '#f9a4b5', x, y, i / 16 * Math.PI * 2 + t * .16, .09);
    if (t > .1) grossesHerz(g, 'rosa', x, y + 4, t < .22 ? 1 : 2);
  }
  if (f.nacht > 0) { g.fillStyle = f.zoom && f.nacht > .5 ? f.farbe : nacht(g, f.farbe, 11.5 * f.nacht);      // in der Nahaufnahme eine ruhige Fläche statt des vergrößerten Rasters
    g.fillRect(0, 0, B, H); }
  const l = f.laden || (f.phoenix && f.phoenix.art !== 'schlag' && { x: f.phoenix.x, y: f.phoenix.y + SCHNABEL - 50, k: .8 });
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
    const b = blatt.phoenixGross, i = Math.floor(p.t * 22) % PHOENIX_BILDER, male = () => b.zeichne(g, 'flug' + Math.floor(i / PHOENIX_REIHE), i % PHOENIX_REIHE, p.x, p.y);
    if (p.ab == null && p.art !== 'schlag') male();
    else if (p.art !== 'schlag' || p.t < p.dauer) {      // hart abgeschnitten: oben an der Glut, aus der er schlüpft, unten am Schild, an dem er vergeht
      g.save(); g.beginPath();
      if (p.art !== 'schlag') for (let x = R(p.x) - 80; x < p.x + 80; x++) { const z = R(p.ab - 8 - 26 * Math.abs(Math.sin(x * .83 + f.t * 17) * Math.sin(x * .29 - f.t * 9))); g.rect(x, z, 1, H - z + 200); } else for (let x = R(p.x) - 80; x < p.x + 80; x++) g.rect(x, 0, 1, Math.max(0, R(f.bogen(x) - 2 - 5 * Math.abs(Math.sin(x * .9 + f.t * 21) * Math.sin(x * .31 - f.t * 13)))));
      g.clip(); male(); g.restore();
    }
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
/** Große Sprechblase in Pixelart: Papier mit Schatten unten rechts, fester Umriss, Zipfel bis zur (fernen) Sprecherin. */
function blase(g, q) {
  const auf = klemm01(q.t / (q.steigt ? .7 : .18)), zu = klemm01((q.dauer - q.t) / .2); if (zu <= 0) return;
  const zeilen = umbruch(q.text, 134), w = Math.max(...zeilen.map(z => breite(z, 2))) + 26, h = zeilen.length * 21 + 17, x = R(Math.max(12, Math.min(B - w - 12, q.x - w * .42))), wackel = q.steigt ? R(Math.sin(q.t * 46) * Math.max(0, 2.4 - q.t)) : 0;
  const oben = q.steigt ? R(H - (H - 92) * (1 - (1 - auf) ** 3)) : R(Math.max(32, q.y - 30 - h)), y = oben + wackel, sx = R(Math.max(x + 16, Math.min(x + w - 40, q.x - 10))), unten = y + h, tx = R(q.x), ty = R(q.y);
  if (!q.steigt && auf < 1) { g.fillStyle = '#ffffff'; g.fillRect(tx - 6, ty - 26, 12, 8); return; }
  const kasten = (r, farbe) => { g.fillStyle = farbe; g.fillRect(x + 4 - r, y - r, w - 8 + 2 * r, h + 2 * r); g.fillRect(x + 2 - r, y + 2 - r, w - 4 + 2 * r, h - 4 + 2 * r); g.fillRect(x - r, y + 4 - r, w + 2 * r, h - 8 + 2 * r); };
  const zipfel = (r, farbe) => { g.fillStyle = farbe; for (let j = unten - 3; j <= ty + (r ? 1 : -2); j++) { const k = (j - unten + 3) / Math.max(1, ty - unten + 3), m = sx + 11 + (tx - sx - 11) * k, b = Math.max(r ? 1 : 0, 11 * (1 - k) ** 1.15) + r; if (b > 0) g.fillRect(R(m - b), j, Math.max(1, R(b * 2)), 1); } };
  kasten(2, '#12101f'); zipfel(2, '#12101f'); kasten(0, '#ffffff'); zipfel(0, '#ffffff');
  g.fillStyle = raster(g, '#b4cff8', 7); g.fillRect(x + 4, y + h - 5, w - 8, 4); g.fillRect(x + w - 5, y + 5, 4, h - 10); g.fillStyle = raster(g, '#b4cff8', 3); g.fillRect(x + 4, y + h - 9, w - 9, 4);
  let rest = Math.floor(Math.max(0, q.t - (q.steigt ? .35 : .18)) * 34); zeilen.forEach((z, i) => { if (rest > 0) text(g, z.slice(0, rest), x + 13, y + 10 + i * 21, { gross: 2, farbe: q.steigt ? '#a60f39' : '#12101f', kontur: null }); rest -= z.length + 1; });
}
export function vorn(g, f, blatt) {
  if (f.schild && f.schild.k > 0) schild(g, f.schild);
  for (const o of f.teile) teil(g, blatt, o);
  const h = f.herz; if (h) { const b = blatt.verwandlung, i = Math.min(4, Math.floor(h.t / .07)); b.zeichne(g, 0, i, h.x + (h.t > .55 ? R(Math.sin(h.t * 90)) : 0), h.y, h.t > .72 && R(h.t * 40) % 2 ? '#ffffff' : null); }
  if (f.blase) blase(g, f.blase);
  if (f.blitz > 0) { g.fillStyle = raster(g, '#ffffff', 16 * Math.min(1, f.blitz * 1.3)); g.fillRect(0, 0, B, H); }
}
/** Schlussbild, vorn: goldene Leisten mit Herzen, fallende Lettern, Schriftband. */
function endkarte(g, f, blatt) {
  const t = f.ende.t, hz = blatt.herzen, F = ['#ffffff', '#fae5eb', '#f8b4df', '#fc69c6', '#ea2f80', '#a60f39'];
  for (const [y, r] of [[24, 1], [H - 25, -1]]) {      // Zierleiste an beiden Kinostreifen
    [['#7a4a06', 0], ['#ffdd00', 1], ['#fff196', 2], ['#c68206', 3], ['#7a4a06', 4]].forEach(([c, i]) => { g.fillStyle = c; g.fillRect(0, y + i * r - (r < 0 ? 0 : 0), B, 1); });
    for (let x = 20; x < B; x += 40) hz.zeichne(g, x % 80 === 20 ? 'gold' : 'molinda', x % 80 === 20 ? 2 : 3, x, y + 2 * r);
  }
  const wort = 'The End', gross = 7, ganz = breite(wort) * gross; let x = R(B / 2 - ganz / 2);
  [...wort].forEach((c, i) => {
    const a = t - .25 - i * .18, w = breite(c) * gross; if (c !== ' ' && a > 0) {
      const y = 44 - (a < .16 ? (1 - a / .16) * 90 : 0) + (a >= .16 && a < .3 ? Math.sin((a - .16) / .14 * Math.PI) * 5 : Math.sin(t * 2.6 + i * .7) * 2 * Math.min(1, Math.max(0, t - 2)));
      text(g, c, x + 4, R(y) + 5, { gross, farbe: '#4b1021', kontur: '#4b1021' }); text(g, c, x, R(y), { gross, farbe: F, kontur: '#4b1021' });
    }
    x += w + (c === ' ' ? 0 : gross);
  });
  const k = klemm01((t - 1.8) / .35); if (k > 0) {     // Schriftband rollt aus der Mitte auf
    const h = 34, w = R(248 * k), y = 274, m = B / 2;
    for (const r of [-1, 1]) for (let i = -16; i < 34; i++) {      // Enden: liegen tiefer dahinter, mit Schwalbenschwanz
      const x = r > 0 ? m + w + i : m - w - 1 - i, ein = Math.max(0, i - 33 + 14), oben = y + 9, mitte = oben + h / 2, rand = i === 33 || i === 32;
      const stueck = (a, b) => { if (b <= a) return; g.fillStyle = '#4b1021'; g.fillRect(x, a, 1, b - a); if (!rand && b - a > 4) { g.fillStyle = '#a60f39'; g.fillRect(x, a + 2, 1, b - a - 4); g.fillStyle = raster(g, i < 6 ? '#4b1021' : '#ea2f80', i < 6 ? 11 - Math.max(0, i) : 4); g.fillRect(x, a + 2, 1, b - a - 4); } };
      if (ein) { stueck(oben, mitte - ein); stueck(mitte + ein, oben + h); } else stueck(oben, oben + h);
    }
    g.fillStyle = '#4b1021'; g.fillRect(m - w - 2, y - 2, w * 2 + 4, h + 4); g.fillStyle = '#ea2f80'; g.fillRect(m - w, y, w * 2, h); g.fillStyle = '#fc69c6'; g.fillRect(m - w, y, w * 2, 3); g.fillStyle = raster(g, '#fc69c6', 8); g.fillRect(m - w, y + 3, w * 2, 5); g.fillStyle = raster(g, '#a60f39', 8); g.fillRect(m - w, y + h - 8, w * 2, 5); g.fillStyle = '#a60f39'; g.fillRect(m - w, y + h - 3, w * 2, 3);
    g.fillStyle = '#ffdd00'; g.fillRect(m - w, y + 4, w * 2, 1); g.fillRect(m - w, y + h - 5, w * 2, 1);
    if (k === 1) { text(g, 'All hail the Cutest Being in the Sky!', m, y + 11, { an: 'm', gross: 2, farbe: ['#ffffff', '#fff196'], kontur: '#4b1021' }); hz.zeichne(g, 'gold', 4, m - w, y + h / 2); hz.zeichne(g, 'gold', 4, m + w, y + h / 2); }
  }
}
/** Kinostreifen; nach Zoom und Beben, vor dem Dialogfenster. */
export function streifen(g, f, blatt) {
  if (f.balken > 0) { const n = R(26 * f.balken); g.fillStyle = '#08060c'; g.fillRect(0, 0, B, n); g.fillRect(0, H - n, B, n); }
  if (f.ort) { const k = klemm01(Math.min(f.ort.t * 3, (4.4 - f.ort.t) * 3)); if (k > 0) { const w = breite(f.ort.text, 1); text(g, f.ort.text, B / 2, H - 17 + R((1 - k) * 16), { an: 'm', farbe: ['#ffffff', '#fbe181'], kontur: '#4b1021' }); for (const r of [-1, 1]) blatt.herzen.zeichne(g, 'gold', 1, B / 2 + r * (w / 2 + 12), H - 13 + R((1 - k) * 16)); } }
  if (f.ende && !f.ende.aus) endkarte(g, f, blatt);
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
