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
    this.zeit += dt; this.spur.push({ zeit: this.zeit, id: f.id, x: f.x, y: f.y, vx: f.frei ? f.vx : 0, vy: f.frei ? f.vy : 0, anim: f.anim, seit: f.seit, hilflos: f.hilflos, aktiv: f.aktiv, schutz: f.schutz, lp: f.lp, vorbei: f.zugeschlagen, katze: f.katze });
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
    this.sanft = !x && !y;      // nur Falter in der Nähe: ausweichen, aber dabei ruhig weiter angreifen
    for (const q of k.falter) if (q.von !== ich && !(ich.katze > 0) && q.t > this.reaktion && q.art !== 'schwarm' && this.geahnt(q, q.art === 'passiv' ? .85 : .3)) flieh(q.x, q.y, 26);
    if (f && f.anim === 'falter' && f.seit > this.reaktion) flieh(f.x, f.y, 52);
    for (const b of k.boeen) if (b.von !== ich && b.t > .12 && this.geahnt(b, .4) && abstand(ich, b.x, b.y) < 70) { x += -b.dy * this.seite; y += b.dx * this.seite; }
    if (ich.katze > 0 && f) flieh(f.x, f.y, 90);      // als Kätzchen bleibt nur Weglaufen
    if (!x && !y) return null;
    const l = Math.hypot(x, y), [zx, zy] = innen(k.arena, ich.x + x / l * 30, ich.y + y / l * 30);      // an der Wand entlang statt dagegen
    if (Math.hypot(zx - ich.x, zy - ich.y) < 12) { const [mx, my] = mitteVon(k.arena); return [-y / l * this.seite + (mx - ich.x) * .01, x / l * this.seite + (my - ich.y) * .01]; }
    return [zx - ich.x, zy - ich.y];
  }
  /** Steht der Feind gerade offen da (mitten in einer Aktion, deren Schlag vorbei ist, oder wehrlos)? Das bestraft er am liebsten. */
  offen(f) { return f.katze > 0 || f.hilflos || (f.aktiv && f.vorbei); }
  monia(f) {
    const { ich, k } = this, d = abstand(ich, f.x, f.y), [r, quer] = this.besteRichtung(f.x, f.y), laedt = f.id === 'bartas' && f.anim === 'a', offen = this.offen(f), z = this.zufall();
    if (ich.abbruch) return d < 30 && z < .7 ? ['d', r] : d < 92 && quer < 14 && z < .5 ? ['s', r] : null;      // getroffen: nachsetzen
    if (d < 28 && this.nah > this.zoegern) return z < .85 ? ['d', r] : ['a', r];
    if (d > 26 && d < 92 && quer < 10 && (laedt || offen || z < .22)) return ['s', r];
    if (d < 52 && !laedt && z < (offen ? .3 : .08)) return ['a', r];
    const schwaerme = k.falter.filter(q => q.von !== ich && abstand(ich, q.x, q.y) < 90); if (schwaerme.length) { const [e] = this.besteRichtung(schwaerme[0].x, schwaerme[0].y), n = schwaerme.filter(q => { const [l, s] = this.linie(e, q.x, q.y); return l > 0 && s < 12; }).length; if (z < n * .14) return ['w', e]; }      // Falter vom Himmel holen, am liebsten mehrere auf einmal
    if (quer < 9 && d > 34 && d < 165 && (laedt || z < (f.id === 'beato' ? .1 : .3))) return ['w', r];
    return null;
  }
  bartas(f) {
    const { ich, k } = this, d = abstand(ich, f.x, f.y), [r, quer] = this.besteRichtung(f.x, f.y), laedt = f.id === 'bartas' && f.anim === 'a', offen = this.offen(f), z = this.zufall();
    if (ich.abbruch) return z < .5 ? ['s', r] : ['w', r];      // mit langem Arm getroffen: gleich eine Bombe hinterher
    if (d < 37 && this.nah > this.zoegern && (d > 25 || (z < .4 && ich.lp > 20))) return ['d', r];      // am liebsten mit ausgestreckter Faust, sonst explodiert er mit
    if (d < 40 && ich.panzer > 1.1 && this.nah > this.zoegern && z > .55) return ['a', r];      // taumelfest und bedrängt: Haken stoppen ihn jetzt nicht
    if (d < 84 && (f.anim === 'schleudern' ? z < .25 : z < .015)) return ['a', r];
    const [x, y] = innen(k.arena, f.x + f.vx * .55, f.y + f.vy * .55), e = abstand(ich, x, y), [q, neben] = this.besteRichtung(x, y);      // Kreuze brauchen Zeit: dorthin, wo der Feind gleich ist
    if (k.kreuze.length < 4) {
      if (Math.abs(e - 46) < 28 && neben < 20 && z < (laedt || offen ? .9 : .5)) return ['w', q];
      if (e > 40 && e < 112 && neben < 32 && z > .65) return ['s', q];
      if (d < 30 && !k.kreuze.length && z < .2) return ['w', (r + 4) % 8];      // Rückzug: das Kreuz hinter sich
    }
    return null;
  }
  /** Beato hält Abstand: Wolken aus der Ferne, der Windstoß gegen Aufdringliche (am liebsten Richtung Wand), die Gestalt im richtigen Moment, und Kätzchen werden nachgesetzt. */
  beato(f) {
    const { ich, k } = this, d = abstand(ich, f.x, f.y), [r, quer] = this.besteRichtung(f.x, f.y), laedt = f.id === 'bartas' && f.anim === 'a', offen = this.offen(f), z = this.zufall(), fern = f.anim === 'falter';
    if (ich.abbruch) return f.id === 'bartas' ? (z < .25 ? ['a', r] : d < 32 ? ['d', r] : null) : z < .45 ? ['a', r] : ['w', r];
    const [dx, dy] = ACHT[r], [wx, wy] = innen(k.arena, f.x + dx * 75, f.y + dy * 60), wand = Math.hypot(f.x + dx * 75 - wx, f.y + dy * 60 - wy) > 12;
    if (d < 29 && this.nah > this.zoegern) return z < (f.id === 'bartas' ? .85 : .6) ? ['d', r] : ['a', r];
    if (quer < 13 && d < 95 && !f.hilflos && z < (laedt ? .7 : f.id === 'bartas' ? .05 : wand ? .5 : d < 50 ? .35 : .08)) return ['a', r];
    const eigene = k.falter.filter(q => q.von === ich && q.art === 'wolke').length;
    if (d > (f.id === 'bartas' ? 48 : 30) && d < 150 && eigene < 4 && z < (f.id === 'bartas' ? (laedt ? .6 : .1) : offen || fern ? .8 : .45)) return ['w', r];      // Bartas ist aus der Nähe harmloser als auf Bombenweite: an ihn heran
    if (!laedt && d > 60 && d < 130 && z > (f.id === 'bartas' ? .84 : .95)) { this.halten = 1.6 + this.zufall() * 1.8; return ['s', r]; }
    return null;
  }
  /** Als großer Falter: dicht um den Feind kreisen, bis der Schwarm aufgebraucht ist oder es brenzlig wird. */
  alsFalter(f, dt, aus) {
    const { ich, k } = this; if (ich.anim === 's') { aus.halt = 's'; return aus; } this.halten -= dt; const voll = k.falter.filter(q => q.von === ich && q.art === 'schwarm').length, brenzlig = (f.id === 'bartas' && f.anim === 'a' && f.seit > this.reaktion) || k.kreuze.some(q => q.t > this.reaktion && abstand(ich, q.x, q.y) < 36);
    if (this.halten > 0 && voll > 3 && !brenzlig) aus.halt = 's'; const w = Math.atan2((ich.y - f.y) / .8, ich.x - f.x) + this.seite * .9, r = f.katze > 0 ? 12 : 17, [x, y] = innen(k.arena, f.x + Math.cos(w) * r, f.y + Math.sin(w) * r * .8); aus.x = x - ich.x; aus.y = (y - ich.y) / .8; return aus;
  }
  /** Wohin? Die Laune (`naehe`) wechselt alle ein bis zwei Sekunden: meistens rangehen, manchmal auf Abstand. */
  platz(f) {
    const { ich, k } = this; if (this.zeit > (this.launeBis || 0)) { this.launeBis = this.zeit + 1 + this.zufall() * 1.4; const L = { bartas: [30, 30, 30, 50], monia: f.id === 'beato' ? [16, 16, 16, 16, 60] : [18, 18, 18, 60, 95], beato: f.id === 'bartas' ? [16, 16, 16, 110] : [16, 16, 60, 80, 100] }[ich.id]; this.naehe = L[Math.floor(this.zufall() * L.length)]; }
    const nah = f.anim === 'falter' ? 95 : this.offen(f) ? { bartas: 30, monia: 16, beato: 45 }[ich.id] : this.naehe;
    const w = Math.atan2((ich.y - f.y) / .8, ich.x - f.x), frei = (x, y) => !k.kreuze.some(q => abstand(q, x, y) < 40), ort = (dreh) => { const r = Math.round((w + this.seite * .25) / (Math.PI / 4) + dreh) * Math.PI / 4; return innen(k.arena, f.x + Math.cos(r) * nah, f.y + Math.sin(r) * nah * .8); };
    let [x, y] = ort(0); if (!frei(x, y)) { const a = [1, -1, 2, -2, 3, -3, 4].map(ort).find(q => frei(...q)); if (!a) return null; [x, y] = a; }      // dort liegt eine Bombe: von einer anderen Seite heran
    if (abstand(f, x, y) < nah * .6) [x, y] = mitteVon(k.arena);      // in die Ecke gedrängt: zurück zur Mitte
    return [x, y];
  }
  /** Ein Bild: {x, y} Laufrichtung (0, 0 = stehen), taste oder null, blick. */
  schritt(dt) {
    const { ich } = this, echt = this.feind, aus = { x: 0, y: 0, taste: null, blick: null, halt: null }; this.ruhe -= dt; this.denk -= dt; if (!echt || ich.anim === 'ko') return aus; const f = this.merke(echt, dt);
    if (ich.id === 'beato' && (ich.anim === 's' || ich.anim === 'falter')) return this.alsFalter(f, dt, aus);
    if (ich.hilflos) { this.ruhe = Math.max(this.ruhe, this.fang = this.fang || .08 + this.zufall() * .2); } else this.fang = 0;      // getroffen: erst einmal fangen
    if (abstand(ich, f.x, f.y) < (ich.id === 'bartas' ? 37 : 30)) this.nah += dt; else { this.nah = 0; this.zoegern = .06 + this.zufall() * .24; }
    if (ich.schutz > 0 && !this.steht) { this.steht = true; if (this.zufall() < .55) { this.ruhe = 0; this.nah = Math.max(this.nah, this.zoegern + .01); } } else if (!(ich.schutz > 0)) this.steht = false;      // aufgestanden und noch geschützt: gern gleich kontern
    const g = this.gefahr(), laedt = f.id === 'bartas' && f.anim === 'a';
    if (this.denk <= 0) {
      this.denk = .1 + this.zufall() * .1; if (this.zufall() < .06) this.seite = -this.seite; if (this.zufall() < .1) this.mut = this.zufall();
      if (ich.bereit && (this.ruhe <= 0 || laedt || ich.abbruch) && (!g || laedt || this.sanft) && !(f.schutz > .1)) { const t = this[ich.id](f); if (t) { [aus.taste, aus.blick] = t; this.ruhe = this.pause * (.6 + this.zufall() * .8); } }
      this.ziel = this.platz(f);
    }
    if (g) { aus.x = g[0]; aus.y = g[1] / .8; } else if (this.ziel) { const x = this.ziel[0] - ich.x, y = (this.ziel[1] - ich.y) / .8; if (Math.hypot(x, y) > (ich.frei && ich.anim !== 'idle' ? 4 : 10)) { aus.x = x; aus.y = y; } }
    if (!aus.x && !aus.y && ich.anim === 'idle' && !aus.taste) ich.blick = richtung(f.x - ich.x, f.y - ich.y);
    return aus;
  }
}
