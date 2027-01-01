// THE PIXEL CUP, Kern: der Computergegner. Er sieht nur, was ein Spieler auch sieht, und das erst nach seiner Reaktionszeit; er drückt dieselben Tasten und hat dieselben
// Abklingzeiten. Reihenfolge: ausweichen → stören, wenn Bartas auflädt → angreifen, wenn etwas treffen würde → sich in eine gute Lage bringen.
import { ACHT, richtung } from './figur.js';
import { abstand } from './kampf.js';
import { innen, mitteVon } from './arenen.js';

export class Cpu {
  /** zufall: 0..1 wie Math.random (Tests nehmen einen festen). */
  constructor(kampf, ich, { reaktion = .3, pause = .55, zufall = Math.random } = {}) { Object.assign(this, { k: kampf, ich, reaktion, pause, zufall, ruhe: .5 + zufall() * .5, denk: 0, seite: zufall() < .5 ? 1 : -1, ziel: null, mut: 1, gesehen: new WeakMap() }); }
  get feind() { return this.k.andere(this.ich)[0] || null; }
  /** Lage des Ziels zur Schusslinie in Richtung r: [Strecke entlang, Abstand quer dazu]. */
  linie(r, x, y, von = this.ich) { const [dx, dy] = ACHT[r], vx = dx, vy = dy * .8, l = Math.hypot(vx, vy), a = x - von.x, b = y - von.y; return [(a * vx + b * vy) / l, Math.abs(a * vy - b * vx) / l]; }
  besteRichtung(x, y) { let b = 0, q = 1e9; for (let r = 0; r < 8; r++) { const [l, s] = this.linie(r, x, y); if (l > 0 && s < q) { q = s; b = r; } } return [b, q]; }
  geahnt(ding, p) { if (!this.gesehen.has(ding)) this.gesehen.set(ding, this.zufall() < p); return this.gesehen.get(ding); }      // bemerkt er es überhaupt?

  /** Weg von allem, was gleich wehtut; null = nichts los. */
  gefahr() {
    const { k, ich } = this, f = this.feind; let x = 0, y = 0; const flieh = (px, py, r) => { const d = abstand(ich, px, py); if (d >= r) return; const s = (r - d) / r + .4, l = Math.hypot(ich.x - px, ich.y - py) || 1; x += (ich.x - px) / l * s || this.seite; y += (ich.y - py) / l * s; };
    for (const q of k.kreuze) if (q.t > this.reaktion && this.geahnt(q, .7)) flieh(q.x, q.y, 42);
    if (f && f.id === 'bartas' && f.anim === 'a' && f.seit > this.reaktion) flieh(f.x, f.y, 100);
    if (f && f.id === 'monia' && f.anim === 'a' && f.teil !== 'aus' && f.seit > this.reaktion * .8) flieh(f.x, f.y, 72);
    for (const s of k.sterne) if (s.von !== ich && s.t > .1 && this.geahnt(s, .3)) { const [l, q] = [(ich.x - s.x) * s.dx + (ich.y - s.y) * s.dy, Math.abs((ich.x - s.x) * s.dy * .8 - (ich.y - s.y) * s.dx)]; if (l > 0 && q < 14) { x += -s.dy * this.seite; y += s.dx * this.seite; } }
    if (!x && !y) return null;
    const l = Math.hypot(x, y), [zx, zy] = innen(k.arena, ich.x + x / l * 30, ich.y + y / l * 30);      // an der Wand entlang statt dagegen
    if (Math.hypot(zx - ich.x, zy - ich.y) < 12) { const [mx, my] = mitteVon(k.arena); return [-y / l * this.seite + (mx - ich.x) * .01, x / l * this.seite + (my - ich.y) * .01]; }
    return [zx - ich.x, zy - ich.y];
  }
  monia(f) {
    const { ich } = this, cd = ich.cd, d = abstand(ich, f.x, f.y), [r, quer] = this.besteRichtung(f.x, f.y), laedt = f.id === 'bartas' && f.anim === 'a' && f.seit > this.reaktion, offen = f.hilflos || f.aktiv;
    if (!cd.s && d > 24 && d < 92 && quer < 10 && (laedt || this.zufall() < .6)) return ['s', r];
    if (!cd.d && d < 26) return ['d', r];
    if (!cd.a && d < 54 && !laedt && (offen || this.zufall() < .3)) return ['a', r];
    if (!cd.w && quer < 9 && d > 18) return ['w', r];
    return null;
  }
  bartas(f) {
    const { ich, k } = this, cd = ich.cd, d = abstand(ich, f.x, f.y), [r, quer] = this.besteRichtung(f.x, f.y), laedt = f.id === 'bartas' && f.anim === 'a' && f.seit > this.reaktion;
    if (!cd.d && d < 29 && (ich.lp > 20 || f.lp <= 16)) return ['d', r];
    if (!cd.a && d < 84 && (f.hilflos || (f.id === 'monia' && f.cd.s > 1.5 && f.cd.w > .3) || this.zufall() < .05)) return ['a', r];
    if (!cd.w && Math.abs(d - 46) < 26 && quer < 18 && (laedt || f.hilflos || this.zufall() < .7)) return ['w', r];
    if (!cd.s && d > 44 && d < 110 && quer < 30 && this.zufall() < .6) return ['s', r];
    if (!cd.w && d < 30 && !k.kreuze.length && this.zufall() < .3) return ['w', (r + 4) % 8];      // Rückzug: das Kreuz hinter sich
    return null;
  }
  /** Wohin? Monia hält Abstand und sucht eine Schusslinie, Bartas rückt vor. */
  platz(f) {
    const { ich, k } = this, cd = ich.cd, nah = ich.id === 'bartas' ? (cd.d > .4 ? 52 : 14) : !cd.s ? 64 : !cd.a && this.mut > .5 ? 34 : cd.d < .2 && this.mut > .75 ? 20 : 96;
    const w = Math.atan2((ich.y - f.y) / .8, ich.x - f.x), r = Math.round((w + this.seite * .25) / (Math.PI / 4)) * Math.PI / 4; let [x, y] = innen(k.arena, f.x + Math.cos(r) * nah, f.y + Math.sin(r) * nah * .8);
    if (abstand(f, x, y) < nah * .6) { const [mx, my] = mitteVon(k.arena); [x, y] = [mx, my]; }      // in die Ecke gedrängt: zurück zur Mitte
    for (const q of k.kreuze) if (abstand(q, x, y) < 40) return null;
    return [x, y];
  }
  /** Ein Bild: {x, y} Laufrichtung (0, 0 = stehen), taste oder null, blick. */
  schritt(dt) {
    const { ich } = this, f = this.feind, aus = { x: 0, y: 0, taste: null, blick: null }; this.ruhe -= dt; this.denk -= dt; if (!f || ich.anim === 'ko') return aus;
    const g = this.gefahr(), laedt = f.id === 'bartas' && f.anim === 'a' && f.seit > this.reaktion;
    if (this.denk <= 0) {
      this.denk = .1 + this.zufall() * .1; if (this.zufall() < .06) this.seite = -this.seite; if (this.zufall() < .1) this.mut = this.zufall();
      if (ich.bereit && (this.ruhe <= 0 || laedt) && (!g || laedt) && !(f.schutz > .1)) { const t = this[ich.id](f); if (t) { [aus.taste, aus.blick] = t; this.ruhe = this.pause * (.6 + this.zufall() * .8); } }
      this.ziel = this.platz(f);
    }
    if (g) { aus.x = g[0]; aus.y = g[1] / .8; } else if (this.ziel) { const x = this.ziel[0] - ich.x, y = (this.ziel[1] - ich.y) / .8; if (Math.hypot(x, y) > (ich.frei && ich.anim !== 'idle' ? 4 : 10)) { aus.x = x; aus.y = y; } }
    if (!aus.x && !aus.y && ich.anim === 'idle' && !aus.taste) ich.blick = richtung(f.x - ich.x, f.y - ich.y);
    return aus;
  }
}
