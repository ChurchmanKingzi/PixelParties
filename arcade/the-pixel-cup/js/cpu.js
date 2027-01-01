// THE PIXEL CUP, Kern: der Computergegner. Er spielt mit menschlicher Wahrnehmung (Spielgestalter 1.1.2027: er schlug im Nahkampf schneller zu, als ein Mensch kann):
// Er sieht den Feind so, wie er vor `reaktion` Sekunden war (`bild`), zielt also auch dorthin, wartet im Nahkampf noch einen zufälligen Moment (`zoegern`) und braucht nach
// einem Treffer kurz, um sich zu fangen. Er drückt dieselben Tasten und hat dieselben Startup- und End-Lags. Reihenfolge: ausweichen → stören, wenn Bartas auflädt → angreifen, wenn etwas treffen würde → sich in eine gute Lage bringen.
import { ACHT, richtung } from './figur.js';
import { abstand } from './kampf.js';
import { innen, mitteVon } from './arenen.js';

export class Cpu {
  /** zufall: 0..1 wie Math.random (Tests nehmen einen festen). */
  constructor(kampf, ich, { reaktion = .25, pause = .35, zufall = Math.random } = {}) { Object.assign(this, { k: kampf, ich, reaktion, pause, zufall, ruhe: .5 + zufall() * .5, denk: 0, seite: zufall() < .5 ? 1 : -1, ziel: null, mut: 1, gesehen: new WeakMap(), zeit: 0, spur: [], nah: 0, zoegern: .3 }); }
  /** So hat er den Feind vor Augen: Ort und Tun von eben, nicht von jetzt. */
  merke(f, dt) {
    this.zeit += dt; this.spur.push({ zeit: this.zeit, id: f.id, x: f.x, y: f.y, vx: f.frei ? f.vx : 0, vy: f.frei ? f.vy : 0, anim: f.anim, seit: f.seit, hilflos: f.hilflos, aktiv: f.aktiv, schutz: f.schutz, lp: f.lp, vorbei: f.zugeschlagen });
    while (this.spur.length > 1 && this.spur[1].zeit <= this.zeit - this.reaktion) this.spur.shift(); return this.spur[0];
  }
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
  /** Steht der Feind gerade offen da (mitten in einer Aktion, deren Schlag vorbei ist, oder wehrlos)? Das bestraft er am liebsten. */
  offen(f) { return f.hilflos || (f.aktiv && f.vorbei); }
  monia(f) {
    const { ich } = this, d = abstand(ich, f.x, f.y), [r, quer] = this.besteRichtung(f.x, f.y), laedt = f.id === 'bartas' && f.anim === 'a', offen = this.offen(f), z = this.zufall();
    if (ich.abbruch) return d < 30 && z < .7 ? ['d', r] : d < 92 && quer < 14 && z < .5 ? ['s', r] : null;      // getroffen: nachsetzen
    if (d < 28 && this.nah > this.zoegern) return z < .85 ? ['d', r] : ['a', r];
    if (d > 26 && d < 92 && quer < 10 && (laedt || offen || z < .22)) return ['s', r];
    if (d < 52 && !laedt && z < (offen ? .3 : .08)) return ['a', r];
    if (quer < 9 && d > 34 && d < 165 && (laedt || z < .3)) return ['w', r];
    return null;
  }
  bartas(f) {
    const { ich, k } = this, d = abstand(ich, f.x, f.y), [r, quer] = this.besteRichtung(f.x, f.y), laedt = f.id === 'bartas' && f.anim === 'a', offen = this.offen(f), z = this.zufall();
    if (ich.abbruch) return z < .5 ? ['s', r] : ['w', r];      // mit langem Arm getroffen: gleich eine Bombe hinterher
    if (d < 37 && this.nah > this.zoegern && (d > 25 || (z < .4 && ich.lp > 20))) return ['d', r];      // am liebsten mit ausgestreckter Faust, sonst explodiert er mit
    if (d < 84 && (f.anim === 'schleudern' ? z < .25 : z < .015)) return ['a', r];
    const [x, y] = innen(k.arena, f.x + f.vx * .55, f.y + f.vy * .55), e = abstand(ich, x, y), [q, neben] = this.besteRichtung(x, y);      // Kreuze brauchen Zeit: dorthin, wo der Feind gleich ist
    if (k.kreuze.length < 4) {
      if (Math.abs(e - 46) < 28 && neben < 20 && z < (laedt || offen ? .9 : .5)) return ['w', q];
      if (e > 40 && e < 112 && neben < 32 && z > .65) return ['s', q];
      if (d < 30 && !k.kreuze.length && z < .2) return ['w', (r + 4) % 8];      // Rückzug: das Kreuz hinter sich
    }
    return null;
  }
  /** Wohin? Die Laune (`naehe`) wechselt alle ein bis zwei Sekunden: meistens rangehen, manchmal auf Abstand. */
  platz(f) {
    const { ich, k } = this; if (this.zeit > (this.launeBis || 0)) { this.launeBis = this.zeit + 1 + this.zufall() * 1.4; const L = ich.id === 'bartas' ? [30, 30, 30, 50] : [18, 18, 18, 60, 95]; this.naehe = L[Math.floor(this.zufall() * L.length)]; }
    const nah = this.offen(f) ? (ich.id === 'bartas' ? 30 : 16) : this.naehe;
    const w = Math.atan2((ich.y - f.y) / .8, ich.x - f.x), r = Math.round((w + this.seite * .25) / (Math.PI / 4)) * Math.PI / 4; let [x, y] = innen(k.arena, f.x + Math.cos(r) * nah, f.y + Math.sin(r) * nah * .8);
    if (abstand(f, x, y) < nah * .6) { const [mx, my] = mitteVon(k.arena); [x, y] = [mx, my]; }      // in die Ecke gedrängt: zurück zur Mitte
    for (const q of k.kreuze) if (abstand(q, x, y) < 40) return null;
    return [x, y];
  }
  /** Ein Bild: {x, y} Laufrichtung (0, 0 = stehen), taste oder null, blick. */
  schritt(dt) {
    const { ich } = this, echt = this.feind, aus = { x: 0, y: 0, taste: null, blick: null }; this.ruhe -= dt; this.denk -= dt; if (!echt || ich.anim === 'ko') return aus; const f = this.merke(echt, dt);
    if (ich.hilflos) { this.ruhe = Math.max(this.ruhe, this.fang = this.fang || .08 + this.zufall() * .2); } else this.fang = 0;      // getroffen: erst einmal fangen
    if (abstand(ich, f.x, f.y) < (ich.id === 'bartas' ? 37 : 30)) this.nah += dt; else { this.nah = 0; this.zoegern = .06 + this.zufall() * .24; }
    if (ich.schutz > 0 && !this.steht) { this.steht = true; if (this.zufall() < .55) { this.ruhe = 0; this.nah = Math.max(this.nah, this.zoegern + .01); } } else if (!(ich.schutz > 0)) this.steht = false;      // aufgestanden und noch geschützt: gern gleich kontern
    const g = this.gefahr(), laedt = f.id === 'bartas' && f.anim === 'a';
    if (this.denk <= 0) {
      this.denk = .1 + this.zufall() * .1; if (this.zufall() < .06) this.seite = -this.seite; if (this.zufall() < .1) this.mut = this.zufall();
      if (ich.bereit && (this.ruhe <= 0 || laedt || ich.abbruch) && (!g || laedt) && !(f.schutz > .1)) { const t = this[ich.id](f); if (t) { [aus.taste, aus.blick] = t; this.ruhe = this.pause * (.6 + this.zufall() * .8); } }
      this.ziel = this.platz(f);
    }
    if (g) { aus.x = g[0]; aus.y = g[1] / .8; } else if (this.ziel) { const x = this.ziel[0] - ich.x, y = (this.ziel[1] - ich.y) / .8; if (Math.hypot(x, y) > (ich.frei && ich.anim !== 'idle' ? 4 : 10)) { aus.x = x; aus.y = y; } }
    if (!aus.x && !aus.y && ich.anim === 'idle' && !aus.taste) ich.blick = richtung(f.x - ich.x, f.y - ich.y);
    return aus;
  }
}
