// MOE WARS: Bühne der Schlussszene (und der Auftritte in Stufe 7). Der Kern: Zustand und Teilchen, zeichnet nicht; gemalt wird er in finale-bild.js.
// Spiel.finale lebt auch in Gesprächen weiter (schritt je Takt), darum flackert, glüht und rieselt alles, während jemand redet.
//   nacht 0..1 (Ziel: nachtZiel) dunkler Himmel · balken 0..1 Kinostreifen, blendet die Anzeige aus · beben (Pixel, klingt aus) · blitz 0..1
//   laden { x, y, k } Glut sammelt sich · phoenix { x, y, art: 'flug' | 'schlag', t, dauer, ab: darüber noch unsichtbar } · schild { x, y, halb, k, t, wellen }
//   zoom { n, x, y } Nahaufnahme, nur ganzzahlig und als harter Schnitt
//   ende { t, aus } Schlussbild; aus = nur noch Herz und Strahlen (hinter der Siegestafel)
//   ort { text, t } Name des Gebiets im unteren Kinostreifen (Heimflug)
//   blase { text, x, y, t, dauer, steigt } große Sprechblase, ihre Spitze zeigt auf (x, y); steigt = kommt vom Boden herauf
//   schaedel { x, y, k, t } · herz { x, y, t, dann } großes Herz der Verwandlung
import { B, H, DT } from './spiel.js';

const zw = (a, b) => a + (b - a) * Math.random();      // nur Schmuck: braucht nicht den Zufall des Spiels
export const klemm01 = (x) => Math.max(0, Math.min(1, x));
export const sanft = (t) => { const k = klemm01(t); return k * k * (3 - 2 * k); };
/** Von der Bildmitte des Phönix-Blatts bis zu seiner Schnabelspitze. */
export const SCHNABEL = 172;
export const PHOENIX_BILDER = 36, PHOENIX_REIHE = 18;

export class Finale {
  constructor(s) { this.s = s; this.nacht = 0; this.nachtZiel = 0; this.farbe = '#0a081a'; this.balken = 0; this.balkenZiel = 0; this.beben = 0; this.blitz = 0; this.t = 0; this.teile = []; this.laden = this.phoenix = this.schild = this.schaedel = this.herz = this.ende = this.ort = this.blase = null; this.brandung = 0; this.zoom = null; }
  neu(o) { if (this.teile.length < 1500) this.teile.push({ x: 0, y: 0, vx: 0, vy: 0, alter: 0, leben: 1, gr: 3, schwer: 0, zug: 0, art: 'feuer', ...o }); }
  /** Höhe des Schildbogens an der Stelle x (gewölbt wie auf der Karte). */
  bogen(x) { const q = this.schild; return q ? q.y + 40 * ((x - q.x) / q.halb) ** 2 : H; }

  /** Der Phönix trifft auf: Blitz, Beben, eine Welle durch den Schild, dann brandet das Feuer nach beiden Seiten ab. */
  zerschelle(dauer = 2.6) {
    const p = this.phoenix; p.art = 'schlag'; p.t = 0; p.dauer = dauer; p.y0 = p.y; this.blitz = 1; this.beben = 9; this.brandung = dauer * .8; this.brandungVoll = this.brandung; this.schild.wellen.push({ x: p.x, t: 0 });
    for (let i = 0; i < 90; i++) { const a = zw(Math.PI * 1.02, Math.PI * 1.98), v = zw(90, 420); this.neu({ x: p.x + zw(-30, 30), y: this.schild.y - 6, vx: Math.cos(a) * v * 1.5, vy: Math.sin(a) * v * .7, leben: zw(.5, 1.3), gr: zw(2, 6), schwer: 170, zug: 1.2 }); }
  }
  /** Großes Herz umhüllt jemanden und platzt; `dann` läuft im Augenblick, in dem es ganz zu ist. */
  verwandle(x, y, dann) { this.herz = { x, y, t: 0, dann }; }
  federn(x, y, n, breit = 40) { for (let i = 0; i < n; i++) this.neu({ art: 'feder', x: x + zw(-breit, breit), y: y + zw(-26, 14), vx: zw(-26, 26), vy: zw(-34, 6), schwer: 22, zug: .9, leben: zw(2.4, 4.4), ph: zw(0, 6) }); }
  staub(x, y, n, farbe = 'asche') { for (let i = 0; i < n; i++) { const a = zw(0, 6.3), v = zw(8, 60); this.neu({ art: farbe, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 10, leben: zw(.6, 1.5), gr: zw(1, 3.4), zug: 1 }); } }

  schritt() {
    this.t += DT; const zu = (a, z, v) => (a < z ? Math.min(z, a + DT * v) : Math.max(z, a - DT * v));
    this.nacht = zu(this.nacht, this.nachtZiel, .9); this.balken = zu(this.balken, this.balkenZiel, 2.4);
    this.beben = Math.max(0, this.beben - DT * Math.max(3, this.beben * 2.2)); this.blitz = Math.max(0, this.blitz - DT * 3.2);
    const l = this.laden, p = this.phoenix, q = this.schild;
    if (l) {                                           // Glut aus dem ganzen Himmel strudelt in Marys Hände
      for (let i = 0; i < 2 + 6 * l.k; i++) this.neu({ art: 'sog', cx: l.x, cy: l.y, a: zw(0, 6.3), r: zw(130, 390), dr: zw(.8, 2.1), leben: zw(.55, 1.05), gr: zw(1.5, 3.6) });
      this.beben = Math.max(this.beben, l.k * 3);
    }
    if (p) {
      p.t += DT;
      if (p.art === 'schlag') p.y = p.y0 + 190 * klemm01(p.t / p.dauer) ** .85;      // er stürzt weiter und vergeht dabei am Schild, Zeile für Zeile
      else for (let i = 0; i < 4; i++) this.neu({ x: p.x + zw(-74, 74), y: p.y + SCHNABEL - zw(20, 130), vx: zw(-20, 20), vy: zw(-200, -80), leben: zw(.35, .9), gr: zw(1.5, 4.5) });
    }
    if (q) { q.t += DT; for (const w of q.wellen) w.t += DT; q.wellen = q.wellen.filter(w => w.t < 1.2); if (Math.random() < .12 * q.k) this.neu({ art: 'herzchen', x: q.x + zw(-1, 1) * q.halb, y: q.y + zw(-26, 44), vx: zw(-6, 6), vy: zw(-22, -8), leben: zw(.8, 1.6) }); }
    if (this.brandung > 0 && q) {                      // das Feuer brandet am Bogen entlang nach außen und schlägt an den Rändern hoch
      const k = this.brandung / this.brandungVoll; this.brandung -= DT;
      for (let i = 0; i < 4 + 13 * k; i++) { const r = Math.random() < .5 ? -1 : 1; this.neu({ art: 'gleit', r, u: zw(0, 34), ab: zw(1, 15 * k + 4), v: zw(130, 330) * (.55 + .45 * k), leben: zw(.55, 1.15), gr: zw(2.5, 7.5) * (.55 + .45 * k) }); }
      for (let i = 0; i < 5 * k; i++) this.neu({ x: q.x + zw(-70, 70), y: q.y - zw(4, 30), vx: zw(-60, 60), vy: zw(-260, -90), leben: zw(.4, 1), gr: zw(2, 6) });
      this.beben = Math.max(this.beben, 4.5 * k); if (Math.random() < DT * 5) q.wellen.push({ x: q.x + zw(-60, 60), t: 0 });
    }
    if (this.schaedel) this.schaedel.t += DT; if (this.ende) this.ende.t += DT; if (this.ort) this.ort.t += DT; if (this.blase) this.blase.t += DT;
    const h = this.herz;
    if (h) {
      const vor = h.t; h.t += DT; if (vor < .42 && h.t >= .42 && h.dann) h.dann();
      if (h.t > .85) { this.herz = null; this.blitz = Math.max(this.blitz, .35); for (let i = 0; i < 34; i++) { const a = i / 34 * Math.PI * 2, v = zw(60, 210); this.neu({ art: i % 3 ? 'herzchen' : 'rosa', x: h.x + Math.cos(a) * 14, y: h.y + Math.sin(a) * 12, vx: Math.cos(a) * v, vy: Math.sin(a) * v, zug: 2.4, leben: zw(.5, 1.1), gr: zw(1.5, 3.5) }); } this.s.melde('platzt', { x: h.x }); }
    }
    for (const o of this.teile) {
      o.alter += DT;
      if (o.art === 'sog') { const k = o.alter / o.leben, r = o.r * (1 - k * k); o.a += o.dr * DT; o.x = o.cx + Math.cos(o.a) * r; o.y = o.cy + Math.sin(o.a) * r * .7; continue; }
      if (o.art === 'gleit') {
        if (!q || o.u > q.halb) { o.art = 'feuer'; o.vx = o.r * o.v * .8; o.vy = zw(-150, 40); o.zug = 1.6; o.schwer = -60; } else { o.u += o.v * DT; o.x = q.x + o.r * o.u; o.y = this.bogen(o.x) - 4 - o.ab; o.ab += 13 * DT; }
        continue;
      }
      const z = Math.max(0, 1 - o.zug * DT); o.vx *= z; o.vy = o.vy * z + o.schwer * DT; o.x += o.vx * DT + (o.ph != null ? Math.sin(o.alter * 3.4 + o.ph) * 26 * DT : 0); o.y += o.vy * DT;
    }
    this.teile = this.teile.filter(o => o.alter < o.leben && o.x > -60 && o.x < B + 60 && o.y > -120 && o.y < H + 40);
  }
}
