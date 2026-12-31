// MOE WARS: der Vorspann vor Stufe 1 (Spielgestalter 31.12.2026): was der Cute Heaven ist, wer dort herrscht und warum Molinda losfliegen muss.
// Lebende Bilder zwischen zwei schwarzen Balken, darunter der Text des Erzählers; Molinda fällt ihm ins Wort. Jedes Bild malt sich allein aus seiner Zeit t
// (Sekunden), kein Zustand. Weiter geht es nur mit Leertaste, Enter oder Linksklick (der erste Druck schreibt die Zeile fertig), Escape überspringt alles;
// die Bilder laufen dabei endlos weiter.
import { B, H } from './spiel.js';
import { text, umbruch } from '../../shared/schrift.js';
import { raster } from '../../shared/kasten.js';
import { klang, musik } from '../../shared/bruecke.js';
import * as Z from './zeichnen.js';

const OBEN = 30, UNTEN = 74, MITTE = (OBEN + H - UNTEN) / 2, M = B / 2;
const sanft = (k) => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); }, aus = (k) => 1 - (1 - Math.max(0, Math.min(1, k))) ** 3;
let mehr = 0;      // Flügel schlagen in echter Zeit, auch wenn die Handlung langsamer läuft
const tier = (g, n, r, t, x, y, farbe) => Z.figur(g, n, r, t + mehr, x, y, farbe);
const herz = (g, farbe, gr, x, y) => Z.blatt.herzen.zeichne(g, farbe, gr, x, y);
const bluehe = (g, farbe, t, x, y) => { const h = Z.blatt.herzen, [ab, n] = h.m.bluehen; if (t >= 0 && t < .4) h.zeichne(g, farbe, ab + Math.min(n - 1, Math.floor(t / .4 * n)), x, y); };
const puff = (g, t, x, y) => { const b = Z.blatt.puff; if (t >= 0 && t < .5) b.zeichne(g, 0, Math.min(b.n - 1, Math.floor(t / .5 * b.n)), x, y); };
/** Schattenriss mit farbigem Saum: So zeigen sich die Alpha Cutes, bevor man ihnen begegnet. */
function riss(g, n, t, x, y, farbe) { for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) tier(g, n, 2, t, x + dx, y + dy, farbe); tier(g, n, 2, t, x, y, '#12101f'); }
/** Blickrichtung (0–7) von (x, y) zum Ziel. */
export const blick = (x, y, zx, zy) => (Math.round(Math.atan2(zy - y, zx - x) / (Math.PI / 4)) + 8) % 8;
/** Tiere im Kreis um (x, y); alle schauen immer auf `ziel` (sonst die Mitte), auch wenn es sich bewegt. */
function kreis(g, t, x, y, rx, ry, n = 12, ziel = [x, y], arten = ['cute-cat-flug', 'cute-dog-flug', 'cute-bunny-flug', 'cute-bird-flug']) {
  Array.from({ length: n }, (_, i) => [i, i / n * Math.PI * 2 + t * .22]).sort((a, b) => Math.sin(a[1]) - Math.sin(b[1])).forEach(([i, a]) => { const px = x + Math.cos(a) * rx, py = y + Math.sin(a) * ry; tier(g, arten[i % arten.length], blick(px, py, ...ziel), t + i * .37, px, py + Math.sin(t * 3 + i) * 3); });
}

const ANKOMMEN = [['cute-cat-flug', 'rosa'], ['cute-dog-flug', 'gelb'], ['cute-bunny-flug', 'lila'], ['cute-bird-flug', 'weiss'], ['super-fan', 'pink']];
const ALPHAS = [['mini-flug', '#ffffff'], ['monami-flug', '#ffdd00'], ['mary-flug', '#ff8b1a'], ['megu-flug', '#20ac37'], ['magenta-flug', '#a040ff']];
/** abgang: so lange läuft das Bild nach dem letzten Klick noch weiter (`geht` = Sekunden seitdem, sonst 0). nah: Kamera auf doppelte Größe (dann zählen nur ±160 × ±64 Pixel um die Mitte). himmel: Thema der Kulisse, fahrt: ihr Tempo (1 = wie im Spiel), toene: [[Zeit, Klang, laut, Tonhöhe]], texte: string = Erzähler, [wer, text] = Figur. */
export const BILDER = [
  { himmel: 'titel', fahrt: 2.4, musik: 'score_emotional', texte: ['High above the clouds, far beyond the reach of anything ordinary, lies the Cute Heaven.', 'Only the cute ever ascend to it.'],
    male(g, t) { for (let i = 0; i < 22; i++) { const v = 34 + i * 13 % 30, y = H - ((t * v + i * 61) % (H + 40)) + 10, x = 40 + i * 149 % (B - 80) + Math.sin(t * 1.4 + i) * 12; for (let k = 1; k < 4; k++) if ((Math.floor(t * 9) + k + i) % 2) Z.punkt(g, '#fae5eb', x + Math.sin(t * 3 + k + i) * 2, y + 6 + k * 7, 2); herz(g, ['rosa', 'molinda', 'weiss'][i % 3], 1 + i % 3, x, y); } } },
  { himmel: 'orange', fahrt: .7, nah: true, texte: ['Up here, cuteness is everything. Cuteness is power. Cuteness is influence.'],
    male(g, t) { const y = MITTE + 6; Z.grossesHerz(g, 'rosa', M, y - 8 + Math.round(Math.sin(t * 2) * 3)); for (let i = 0; i < 10; i++) { const k = (t * .5 + i / 10) % 1; herz(g, 'rosa', k < .5 ? 2 : 1, M + Math.cos(i * 2.4) * (20 + k * 70), y - 12 + Math.sin(i * 2.4) * (14 + k * 40)); } kreis(g, t, M, y - 4, 118, 48, 10); } },
  { himmel: 'titel', fahrt: .8, nah: true, toene: ANKOMMEN.map((_, i) => [1.2 + i * .75, 'bluete', .9, .9 + i * .06]), texte: ['Most who arrive are ... well, the riffraff. They are given the shape of adorable little animals, and may stay up here as Fans.'],
    male(g, t) { ANKOMMEN.forEach(([n, f], i) => { const x = M + (i - 2) * 58, y = MITTE + (i % 2 ? 16 : -14), k = t - 1.2 - i * .75; if (k < .12) herz(g, f, 4, x, y + (1 - aus(t / 1.1)) * 230 + Math.sin(t * 3 + i) * 3); else tier(g, n, 2, t, x, y + Math.sin(t * 2.6 + i) * 4); puff(g, k, x, y); bluehe(g, f, k - .1, x, y - 20); }); } },
  { himmel: 'lila', fahrt: .8, nah: true, toene: ALPHAS.map((_, i) => [.5 + i * .35, 'muster', .4, .8 + i * .1]), texte: ['But the very cutest of them all keep their human form, and are granted wings to fly.', 'They are called the Alpha Cutes.'],
    male(g, t) { ALPHAS.forEach(([n, f], i) => { const k = aus((t - .5 - i * .35) / .9); if (k > 0) riss(g, n, t + i, M + [-134, -74, 2, 68, 126][i], MITTE + [14, -10, 6, -14, 12][i] - (1 - k) * 130 + Math.sin(t * 1.7 + i) * 4, f); }); } },
  { himmel: 'gelb', fahrt: .8, nah: true, toene: Array.from({ length: 9 }, (_, i) => [.6 + i * .5, 'schuss', .5]), texte: ['An Alpha Cute wants only one thing: Fans. As many as she can possibly get.', 'And she wins them over with her Love Shots.'],
    male(g, t) {
      const ax = M - 92, ay = MITTE; riss(g, 'megu-flug', t, ax, ay, '#fe6794');
      for (let i = 0; i < 9; i++) {                    // jedes Tier: getroffen, verliebt, schließt sich an
        const x = M + 42 + i % 3 * 42, y = MITTE - 38 + Math.floor(i / 3) * 38, s = .6 + i * .5, d = Math.hypot(x - ax, y - ay) / 340, k = t - s;
        if (k > 0 && k < d) herz(g, 'molinda', 3, ax + (x - ax) * k / d, ay + (y - ay) * k / d);
        const z = sanft((k - d - .45) / 1.3), w = i / 9 * Math.PI * 2 + t * .5, zx = ax + Math.cos(w) * 50, zy = ay + Math.sin(w) * 42, n = ['cute-cat-flug', 'cute-dog-flug', 'cute-bunny-flug', 'cute-bird-flug'][i % 4];
        const px = x + (zx - x) * z, py = y + (zy - y) * z; tier(g, n, k > d ? blick(px, py, ax, ay) : 0, t + i, px, py + Math.sin(t * 3 + i) * 3); bluehe(g, 'molinda', k - d, x, y); if (k > d + .2) herz(g, 'molinda', 1, x + (zx - x) * z, y + (zy - y) * z - 20 + Math.sin(t * 5 + i) * 2);
      }
    } },
  { himmel: 'orange', fahrt: .9, nah: true, toene: [[.8, 'muster', .9], [1.6, 'heilen', .7]], texte: ['And above them all, since forever and a day, has ruled only one: Molinda, the Cutest Being in the Sky!', '(Self-proclaimed.)', ['molinda', 'SELF-proclaimed?! I heard that, sweetie-pie! ♥']],
    male(g, t, nr) {
      const k = aus((t - .3) / 1.6), y = MITTE - 4 - (1 - k) * 110 + Math.sin(t * 1.8) * 3;
      for (let i = 0; i < 16; i++) if (i % 2 === 0) Z.strahl(g, i % 4 ? '#fff8e8' : '#fbe181', M, MITTE - 8, i / 16 * Math.PI * 2 + t * .12, .13);
      Z.grossesHerz(g, 'rosa', M, MITTE - 2); kreis(g, t, M, MITTE, 122, 44, 11, [M, y]);
      tier(g, 'molinda-flug', nr === 2 ? 3 : 2, t, M, y); for (let i = 0; i < 5; i++) bluehe(g, 'molinda', (t * .9 + i * .23) % 1.2, M + Math.cos(i * 5) * 46, y + Math.sin(i * 4) * 34);
    } },
  { himmel: 'rot', fahrt: .7, nah: true, musik: 'theme_lunatic', toene: [[.5, 'aufprall', .8, .6], [2.2, 'schuss_boss', .7]], texte: ['But every now and then, an upstart appears: new to the sky, and foolish enough to believe she could compete.', 'This one is called Melissa. And she has just moved into Molinda\'s territory!'],
    male(g, t, nr) {
      const y = MITTE - 2; Z.grossesHerz(g, 'rot', M, y);
      for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, k = sanft((t - .6 - i * .16) / 2), r = 210 - 118 * k, w = a + t * .3 * k, px = M + Math.cos(w) * r, py = y + Math.sin(w) * r * .5; tier(g, ['cute-cat-flug', 'cute-dog-flug', 'cute-bunny-flug'][i % 3], blick(px, py, M, y), t + i, px, py); }
      if (nr === 0) riss(g, 'melissa-flug', t, M, y, '#f03232'); else { tier(g, 'melissa-flug', 2, t, M, y); for (let i = 0; i < 8; i++) { const k = (t * .7 + i / 8) % 1, a = i * .785 + .3; herz(g, 'tiefrot', 2 + i % 2, M + Math.cos(a) * k * 300, y + Math.sin(a) * k * 170); } }
    } },
  { himmel: 'titel', fahrt: .9, nah: true, musik: 'theme_cute', texte: [['molinda', 'Awww! Somebody parked her grumpy little tushy in MY sky? How precious! ♥'], ['molinda', 'Do not fret, Fans! Your flawless, humble Molinda will be back before you can say "adorable"! ♥♥']],
    abgang: 3.6, male(g, t, nr, geht) { const weg = sanft(geht / 2.4), my = MITTE - 6 - weg * 150 + Math.sin(t * 2) * 3; kreis(g, t, M, MITTE, 112, 44, 11, [M, my]); tier(g, 'molinda-flug', weg > 0 ? 6 : 2, t, M, my); if (weg > 0) for (let i = 0; i < 7; i++) herz(g, 'molinda', i % 3, M + Math.sin(i * 2.1 + t * 4) * 7, my + 20 + i * 12); for (let i = 0; i < 4; i++) bluehe(g, 'molinda', (t + i * .3) % 1.3, M + Math.cos(i * 4 + 1) * 40, my - 4 + Math.sin(i * 3) * 30); } },
];

const TEMPO = 26, BLENDE = .8, LANGSAM = .6;        // Zeichen je Sekunde, Schwarzblende, Tempo der Handlung in den Bildern
export class Vorspann {
  constructor(figuren, dialog, ton) { this.figuren = figuren; this.dialog = dialog; this.ton = ton; this.offen = false; }
  starte(fertig) { this.fertig = fertig; this.offen = true; this.nr = -1; this.sperre = .3; this._bild(); }
  get _roh() { const x = this.b.texte[this.z]; return typeof x === 'string' ? { text: x } : { wer: x[0], text: x[1] }; }
  _bild() { this.nr++; this.z = 0; this.zeit = this.tz = 0; this.raus = this.geht = null; if (this.nr >= BILDER.length) { this._ende(); return; } this.b = BILDER[this.nr]; if (this.b.musik) musik(this.b.musik); }
  _ende() { const f = this.fertig; this.offen = false; this.fertig = null; if (f) f(); }
  schritt(dt, weiter, ueberspringen) {
    if (!this.offen) return;
    if (ueberspringen) { this._ende(); return; }
    const alt = this.zeit; this.zeit += dt; this.sperre -= dt;
    for (const [t, name, laut, rate] of this.b.toene || []) if (t > alt * LANGSAM && t <= this.zeit * LANGSAM) this.ton(name, { laut, rate: rate || 1 });
    if (this.raus != null) { this.raus += dt; if (this.raus >= BLENDE) this._bild(); return; }
    if (this.zeit < BLENDE && !this.z) return;
    const r = this._roh, n = r.text.length, vor = Math.floor(this.tz * TEMPO); this.tz += dt;
    if (vor < n && Math.floor(this.tz * TEMPO / 3) !== Math.floor(vor / 3)) klang('ui_click', { volume: .32, rate: r.wer ? this.figuren[r.wer].stimme : 1.15, dedupe: 45 });
    if (this.geht != null) { this.geht += dt; if (this.geht >= this.b.abgang || (weiter && this.geht > .3)) this.raus = 0; return; }
    if (!weiter || this.sperre > 0) return;
    if (this.tz * TEMPO < n) { this.tz = n / TEMPO; return; }
    if (this.z + 1 < this.b.texte.length) { this.z++; this.tz = 0; } else if (this.b.abgang) { this.geht = 0; this.ton('upgrade', { laut: .8, rate: 1.2 }); } else this.raus = 0;
  }
  zeichne(g) {
    if (!this.offen) return;
    const t = this.zeit, r = this._roh;
    g.imageSmoothingEnabled = false; g.save(); g.beginPath(); g.rect(0, OBEN, B, H - OBEN - UNTEN); g.clip();
    if (this.b.nah) { g.translate(M, MITTE); g.scale(2, 2); g.translate(-M, -MITTE); }
    Z.kulisse(g, { scroll: 40 + this.nr * 9 + t * this.b.fahrt, zeit: t, inseln: [], fern: true }, this.b.himmel); mehr = t * (1 - LANGSAM); this.b.male(g, t * LANGSAM, this.z, this.geht || 0);
    const d = this.raus != null ? this.raus / BLENDE : 1 - t / BLENDE; if (d > 0) { g.fillStyle = raster(g, '#08060c', Math.min(16, d * 17)); g.fillRect(0, 0, B, H); }
    g.restore(); g.fillStyle = '#08060c'; g.fillRect(0, 0, B, OBEN); g.fillRect(0, H - UNTEN, B, UNTEN);
    g.fillStyle = '#fe6794'; g.fillRect(0, OBEN - 1, B, 1); g.fillRect(0, H - UNTEN, B, 1);
    text(g, 'Esc: skip', B - 10, 11, { an: 'r', farbe: '#7f7f7f', kontur: null });
    if (this.raus != null || (t < BLENDE && !this.z)) return;
    const f = r.wer && this.figuren[r.wer], bild = r.wer && this.dialog.bilder[r.wer], x0 = bild ? 104 : 24, zeilen = umbruch(r.text, (B - x0 - 24) / 2); let rest = Math.floor(this.tz * TEMPO);
    if (bild) { g.fillStyle = f.farbe; g.fillRect(14, H - UNTEN + 11, 80, 55); g.fillStyle = '#12101f'; g.fillRect(15, H - UNTEN + 12, 78, 53); g.drawImage(bild, Math.round(bild.width / 2 - 38), Math.round(Math.min(bild.height, 135) / 2 - 25), Math.min(76, bild.width), 51, 16, H - UNTEN + 13, 76, 51); }
    zeilen.forEach((l, i) => { if (rest > 0) text(g, l.slice(0, rest), bild ? x0 : M, H - UNTEN / 2 - zeilen.length * 10 + 3 + i * 20 + (rest >= l.length ? 0 : 0), { gross: 2, an: bild ? 'l' : 'm', farbe: f ? '#f8b4df' : '#ffffff', kontur: null }); rest -= l.length + 1; });
    if (rest >= 0 && this.geht == null && Math.floor(this.tz * 3) % 2 === 0) { g.fillStyle = f ? f.farbe : '#fe6794'; for (let i = 0; i < 5; i++) g.fillRect(B - 24 + i, H - 14 + i, 10 - i * 2, 1); }      // weiter
  }
}
