// HOUR OF THE BEAST, Anzeige: malt den Zustand des Kerns (rpg.js) auf eine Leinwand von 320×240, genau wie das Original, und zeigt davon einen Ausschnitt von 320×180
// in doppelter Größe. Reihenfolge: Boden, Ereignisse unten, Figuren nach ihrer Höhe im Bild, Mauerkronen, Licht- und Nebelbilder, Fackeln, Dunkelheit.
// Übergänge laufen im Bayer-Raster, nicht weich.
import { ladeBild, leinwand } from '../../shared/sprites.js';
import { raster, bayer } from '../../shared/kasten.js';
export const B = 640, H = 360, BK = 320, HK = 240, SICHT = 180;
const ORT = '/arcade/hour-of-the-beast/sprites/', SCHWARZ = '#000000';
const LICHTER = ['LightmapRitual', 'LightmapRitual1', 'LightmapEingang', 'LightmapEingangDunkel', 'LightmapEingangLinks', 'LightmapEingangRechts', 'LightmapRhia', 'LightmapRhiaDunkel', 'LightmapRachel', 'LightmapAsriel', 'LightmapAsrielDunkel', 'LightmapErwin', 'LightmapErwinDunkel', 'Bombenrisse',
  'FogOfWarAsriel', 'FogOfWarDoorLeft', 'FogOfWarDoorRight', 'FogOfWarDoorRitual', 'FogOfWarEIngang', 'FogOfWarErwin', 'FogOfWarRachel', 'FogOfWarRhia', 'FogOfWarRitualraum'];
const bild = {}, nebel = {};
const hole = async (n) => { bild[n] = await ladeBild(ORT + n + '.png'); };
/** Alles, was die Karte braucht (der Titel zeigt sie schon). */
export const ladeKarte = () => Promise.all([...['boden', 'oben', 'chars1', 'chars2', 'chars3', 'chars4', 'chars5', 'object1', 'logo', 'knall'], ...LICHTER.map(n => 'bild_' + n)].map(hole));
export const ladeKulissen = () => Promise.all([...['sterne', 'wand', 'wurzel', 'lichtung', 'lava', 'asche', 'krater', 'kirchhof', 'kerker'].map(n => 'kulisse_' + n), ...['kuchentisch', 'schild', 'erde1', 'erde2', 'gitter', 'lupe'].map(n => 'ding_' + n), 'maedchen', 'testament'].map(hole));
export const dasBild = (n) => bild[n];

/** Ein Nebelbild in Stufe 1–16 des Rasters. */
function nebelbild(n, stufe) {
  if (stufe >= 16) return bild['bild_' + n]; const k = n + stufe; if (nebel[k]) return nebel[k];
  const c = leinwand(BK, HK), g = c.getContext('2d'); g.drawImage(bild['bild_' + n], 0, 0); g.globalCompositeOperation = 'destination-in'; g.fillStyle = raster(g, '#ffffff', stufe); g.fillRect(0, 0, BK, HK);
  return nebel[k] = c;
}
/** Figur aus einem RPG-Maker-Blatt: (x, y) = linke obere Ecke der 24×32. */
export function figur(g, blatt, nr, dir, pat, x, y) { const b = bild[blatt]; if (b) g.drawImage(b, nr % 4 * 72 + pat * 24, (nr >> 2) * 128 + dir * 32, 24, 32, x, y, 24, 32); }
export const px = (f) => Math.round(f.x * 16 - f.zug[0] * f.rest / 16), py = (f) => Math.round(f.y * 16 - f.zug[1] * f.rest / 16);

// Fackeln: aufsteigende Funken, gelb bis dunkelrot (im Original das KazeParticles-Plugin: 2 je Bild, 35 Bilder lang, wachsen von 1 auf 4)
const GLUT = ['#fff196', '#ffdd00', '#ffb91a', '#ff8b1a', '#e73b41', '#8b0d0d'];
class Fackel {
  constructor(x, y) { this.x = x; this.y = y; this.f = []; }
  schritt(an) {
    this.f = this.f.filter(p => ++p.t < p.n);
    if (an) for (let i = 0; i < 2; i++) { const w = (Math.random() - .5) * .5; this.f.push({ x: this.x + (Math.random() * 2 - 1) * 3.5, y: this.y + (Math.random() * 2 - 1) * 1.5, vx: Math.sin(w) * .3, vy: -Math.cos(w) * (.25 + Math.random() * .12), t: 0, n: 22 + Math.random() * 14 }); }
  }
  male(g) { for (const p of this.f) { const k = p.t / p.n, s = k < .25 ? 1 : k < .75 ? 2 : 1, x = Math.round(p.x + p.vx * p.t), y = Math.round(p.y + p.vy * p.t); g.fillStyle = GLUT[Math.min(5, Math.floor(k * 6))]; g.fillRect(x, y, s, s); } }
}

/** Dieselbe Flamme ohne Zustand, allein aus der Zeit t (Sekunden): für die Bilder von Intro und Outro. */
export function flamme(g, t, x, y) {
  const r = (i, j) => { const s = Math.sin(i * 91.7 + j * 47.3 + x) * 43758.5453; return s - Math.floor(s); };
  for (let i = 0; i < 56; i++) {
    const n = 22 + r(i, 1) * 14, takt = t * 60 + r(i, 2) * n, lauf = Math.floor(takt / n), alt = takt % n, k = alt / n, w = (r(i, lauf + 3) - .5) * .5, s = k < .25 ? 1 : k < .75 ? 2 : 1;
    g.fillStyle = GLUT[Math.min(5, Math.floor(k * 6))]; g.fillRect(Math.round(x + (r(i, lauf + 5) * 2 - 1) * 3.5 + Math.sin(w) * .3 * alt), Math.round(y + (r(i, lauf + 7) * 2 - 1) * 1.5 - Math.cos(w) * (.25 + r(i, lauf + 9) * .12) * alt), s, s);
  }
}

/** Die Zeit vergeht: Wanduhr, deren Zeiger von z.uhr.von nach .bis laufen (Stunden). Licht oben links, gerastert. */
function wanduhr(g, u, cx, cy) {
  const k = u.t / u.d, R = 30, h = u.von + (u.bis - u.von) * Math.max(0, Math.min(1, (k - .12) / .76)), sicht = Math.min(1, k / .1, (1 - k) / .1);
  for (let y = -R - 3; y <= R + 3; y++) for (let x = -R - 3; x <= R + 3; x++) {
    const r = Math.hypot(x, y), b = bayer(x + 64, y + 64) / 16; if (r > R + 2.6 || b >= sicht) continue; const licht = .5 - (x + y) / (R * 3.2);
    let T, w; if (r > R + 1.6) { g.fillStyle = '#08060c'; g.fillRect(cx + x, cy + y, 1, 1); continue; }
    if (r > R - 3.4) { T = ['#270d0c', '#5a341a', '#b06746', '#f4ae64']; w = licht * 3.4; } else { T = ['#a89370', '#e2d8cb', '#fff8e8']; w = .7 + licht * 1.5 - (r > R - 5.4 ? .7 : 0); }
    w = Math.max(0, Math.min(T.length - 1.01, w)); g.fillStyle = T[Math.floor(w) + (w % 1 > b ? 1 : 0)]; g.fillRect(cx + x, cy + y, 1, 1);
  }
  if (sicht < 1) return;
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.fillStyle = i % 3 ? '#a89370' : '#520a0c'; g.fillRect(Math.round(cx + Math.sin(a) * 22 - (i % 3 ? 0 : .5)), Math.round(cy - Math.cos(a) * 22 - (i % 3 ? 0 : .5)), i % 3 ? 1 : 2, i % 3 ? 1 : 2); }
  const zeiger = (a, l, d, f) => { g.fillStyle = f; for (let i = -3; i <= l; i += .5) g.fillRect(Math.round(cx + Math.sin(a) * i), Math.round(cy - Math.cos(a) * i), d, d); };
  zeiger(h / 12 * Math.PI * 2, 13, 2, '#270d0c'); zeiger(h % 1 * Math.PI * 2, 20, 1, '#8b0d0d'); g.fillStyle = '#f4ae64'; g.fillRect(cx, cy, 2, 2);
}

/** Feuerschein der Explosion, Bild n: von (x, y) aus dünner werdendes Raster, nur im Ritualraum. */
const RITUALRAUM = [[112, 16, 96, 96], [96, 48, 128, 48], [144, 0, 32, 16], [144, 112, 32, 32]], scheine = [];
function schein(x, y, n) {
  if (scheine[n]) return scheine[n]; const c = leinwand(BK, HK), g = c.getContext('2d'), R = [150, 130, 100, 70][n]; g.fillStyle = ['#fff196', '#ffb91a', '#ff8b1a', '#e73b41'][n];
  for (const [a, b, w, h] of RITUALRAUM) for (let v = b; v < b + h; v++) for (let u = a; u < a + w; u++) if (bayer(u, v) < 11 * (1 - Math.hypot(u - x, v - y) / R)) g.fillRect(u, v, 1, 1);
  return scheine[n] = c;
}

export class Buehne {
  constructor() { this.c = leinwand(BK, HK); this.g = this.c.getContext('2d', { alpha: false }); this.fackeln = {}; this.cam = null; }
  /** Ein Takt (1/60 s) für alles, was nur Anzeige ist. */
  schritt(z) {
    for (const n in z.flammen) if (!this.fackeln[n]) this.fackeln[n] = new Fackel(...z.flammen[n]);
    for (const n in this.fackeln) { const an = !!z.flammen[n]; this.fackeln[n].schritt(an); if (!an && !this.fackeln[n].f.length) delete this.fackeln[n]; }
    const ziel = Math.max(0, Math.min(HK - SICHT, py(z.held) + 8 - SICHT / 2)), d = ziel - this.cam;
    if (this.cam == null || z.blende.jetzt === 1 || z.ton.jetzt === 0) this.cam = ziel; else this.cam += Math.abs(d) < 1.5 ? d : Math.sign(d) * 1.5;
  }
  male(z, karte) {
    const g = this.g; g.drawImage(bild.boden, 0, 0);
    const stuecke = []; for (const id in z.fig) { const f = z.fig[id]; if (f.bild && !f.weggeraeumt) stuecke.push([f, +id]); }
    const malen = ([f]) => { if (f.halb) g.globalAlpha = .5; figur(g, f.bild, f.nr, f.dir, f.pat, px(f) - 4, py(f) - 16); g.globalAlpha = 1; };
    stuecke.filter(([f]) => f.ebene === 0).forEach(malen);
    [...stuecke.filter(([f]) => f.ebene === 1), [z.held, 0]].sort((a, b) => py(a[0]) - py(b[0]) || a[1] - b[1]).forEach(malen);
    g.drawImage(bild.oben, 0, 0); stuecke.filter(([f]) => f.ebene === 2).forEach(malen);
    for (const id of Object.keys(z.bilder).map(Number).sort((a, b) => a - b)) {
      const p = z.bilder[id]; if (p.deckt <= 0 || !bild['bild_' + p.name]) continue;
      if (p.name.startsWith('Fog')) { const s = Math.round(p.deckt / 100 * 16); if (s > 0) g.drawImage(nebelbild(p.name, s), 0, 0); } else { g.globalAlpha = Math.round(p.deckt / 5) / 20; g.drawImage(bild['bild_' + p.name], 0, 0); g.globalAlpha = 1; }
    }
    for (const n in this.fackeln) this.fackeln[n].male(g);
    if (z.knall) {      // Feuerschein im Ritualraum, der Feuerball an der Wand, davor noch einmal, wer dort steht; die Dunkelheit legt sich darüber
      const k = z.knall, n = Math.min(5, Math.floor(k.t / k.d * 6)); if (n < 4) g.drawImage(schein(k.x, k.y, n), 0, 0); g.drawImage(bild.knall, n * 96, 0, 96, 96, k.x - 48, k.y - 51, 96, 96);
      if (n < 4) [...stuecke.filter(([f]) => f.ebene === 1), [z.held, 0]].filter(([f]) => Math.abs(px(f) + 8 - k.x) < 72 && py(f) < 112).sort((a, b) => py(a[0]) - py(b[0])).forEach(malen);
    }
    const dunkel = Math.max(1 - z.ton.jetzt, z.blende.jetzt); if (dunkel > 0) { g.fillStyle = dunkel >= 1 ? SCHWARZ : raster(g, SCHWARZ, dunkel * 16); g.fillRect(0, 0, BK, HK); }
    if (z.uhr) wanduhr(g, z.uhr, 160, Math.round(this.cam) + 84);
  }
  zeige(g, dy = 0) { g.imageSmoothingEnabled = false; g.drawImage(this.c, 0, Math.round(this.cam + dy), BK, SICHT, 0, 0, B, H); }
}
export { bayer, raster };
