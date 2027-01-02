// THE PIXEL CUP, Kern: der Computergegner. Er spielt mit menschlicher Wahrnehmung (Spielgestalter 1.1.2027: er schlug im Nahkampf schneller zu, als ein Mensch kann):
// Er sieht den Feind so, wie er vor `reaktion` Sekunden war (`bild`), zielt also auch dorthin, wartet im Nahkampf noch einen zufälligen Moment (`zoegern`) und braucht nach
// einem Treffer kurz, um sich zu fangen. Er drückt dieselben Tasten und hat dieselben Startup- und End-Lags. Reihenfolge: ausweichen → stören, wenn Bartas auflädt → angreifen, wenn etwas treffen würde → sich in eine gute Lage bringen.
import { ACHT, richtung } from './figur.js';
import { abstand } from './kampf.js';
import { innen, mitteVon } from './arenen.js';
import { aufStacheln, deckung, dingBei, trittauf } from './objekte.js';
import { HIEB, WIRBEL } from './karian.js';
/** Womit man einen Fels aus dem Weg räumt: [Taste, Reichweite]. */
const RAEUMEN = { monia: ['d', 34], bartas: ['d', 38], beato: ['d', 34], karian: ['d', 62] };

export class Cpu {
  /** zufall: 0..1 wie Math.random (Tests nehmen einen festen). */
  constructor(kampf, ich, { reaktion = .25, pause = .35, zufall = Math.random } = {}) { Object.assign(this, { k: kampf, ich, reaktion, pause, zufall, ruhe: .5 + zufall() * .5, denk: 0, seite: zufall() < .5 ? 1 : -1, ziel: null, mut: 1, gesehen: new WeakMap(), zeit: 0, spur: [], nah: 0, zoegern: .3 }); }
  /** So hat er den Feind vor Augen: Ort und Tun von eben, nicht von jetzt. */
  merke(f, dt) {
    this.zeit += dt; this.spur.push({ zeit: this.zeit, id: f.id, x: f.x, y: f.y, vx: f.frei ? f.vx : 0, vy: f.frei ? f.vy : 0, anim: f.anim, seit: f.seit, hilflos: f.hilflos, aktiv: f.aktiv, schutz: f.schutz, lp: f.lp, vorbei: f.zugeschlagen, katze: f.katze, art: f.art, fliegt: f.fliegt, teil: f.teil, panzer: f.panzer });
    while (this.spur.length > 1 && this.spur[1].zeit <= this.zeit - this.reaktion) this.spur.shift(); return this.spur[0];
  }
  get feind() { return this.k.andere(this.ich)[0] || null; }
  /** Lage des Ziels zur Schusslinie in Richtung r: [Strecke entlang, Abstand quer dazu]. */
  linie(r, x, y, von = this.ich) { const [dx, dy] = ACHT[r], vx = dx, vy = dy * .8, l = Math.hypot(vx, vy), a = x - von.x, b = y - von.y; return [(a * vx + b * vy) / l, Math.abs(a * vy - b * vx) / l]; }
  besteRichtung(x, y) { let b = 0, q = 1e9; for (let r = 0; r < 8; r++) { const [l, s] = this.linie(r, x, y); if (l > 0 && s < q) { q = s; b = r; } } return [b, q]; }
  geahnt(ding, p) { if (!this.gesehen.has(ding)) this.gesehen.set(ding, this.zufall() < p); return this.gesehen.get(ding); }      // bemerkt er es überhaupt?

  /** Ein fremder Fels steht zwischen ihm und dem Feind: weg damit, wenn er in Reichweite ist. */
  raeume(f) {
    const { ich, k } = this; if (!k.dinge.length) return null; const d = deckung(k, ich.x, ich.y, f.x, f.y, q => q.von !== ich); if (!d) return null; const [t, weit] = RAEUMEN[ich.id];
    return abstand(ich, d.x, d.y) < weit && this.zufall() < .6 ? [t, this.besteRichtung(d.x, d.y)[0]] : null;
  }
  /** Weg von allem, was gleich wehtut; null = nichts los. */
  gefahr() {
    const { k, ich } = this, f = this.feind; let x = 0, y = 0; const flieh = (px, py, r) => { const d = abstand(ich, px, py); if (d >= r) return; const s = (r - d) / r + .4, l = Math.hypot(ich.x - px, ich.y - py) || 1; x += (ich.x - px) / l * s || this.seite; y += (ich.y - py) / l * s; };
    for (const q of k.kreuze) if (q.t > this.reaktion && this.geahnt(q, .7)) flieh(q.x, q.y, 42);
    if (f && f.id === 'bartas' && f.anim === 'a' && f.seit > this.reaktion) flieh(f.x, f.y, 94);
    if (f && f.id === 'monia' && f.anim === 'a' && f.teil !== 'aus' && f.seit > this.reaktion * .8) flieh(f.x, f.y, 60);
    if (f && f.id === 'karian' && f.anim === 's' && !f.vorbei && f.teil !== 'aus' && f.seit > this.reaktion) flieh(f.x, f.y, WIRBEL + 20);
    for (const s of k.sterne) if (s.von !== ich && s.t > .1 && this.geahnt(s, .3)) { const [l, q] = [(ich.x - s.x) * s.dx + (ich.y - s.y) * s.dy, Math.abs((ich.x - s.x) * s.dy * .8 - (ich.y - s.y) * s.dx)]; if (l > 0 && q < 14) { x += -s.dy * this.seite; y += s.dx * this.seite; } }
    this.sanft = !x && !y;      // nur Falter in der Nähe: ausweichen, aber dabei ruhig weiter angreifen
    for (const q of k.falter) if (q.von !== ich && !(ich.katze > 0) && q.t > this.reaktion && q.art !== 'schwarm' && !(ich.id === 'karian' && q.art === 'wolke') && this.geahnt(q, q.art === 'passiv' ? .85 : .3)) flieh(q.x, q.y, 26);
    if (f && f.anim === 'falter' && f.seit > this.reaktion) flieh(f.x, f.y, 52);
    for (const b of k.boeen) if (b.von !== ich && b.t > .12 && this.geahnt(b, .4) && abstand(ich, b.x, b.y) < 70) { x += -b.dy * this.seite; y += b.dx * this.seite; }
    if (ich.katze > 0 && f) flieh(f.x, f.y, f.id === 'beato' && ich.id === 'karian' ? 45 : 90);      // als Kätzchen bleibt nur Weglaufen
    if (!x && !y) return null;
    const l = Math.hypot(x, y), [zx, zy] = innen(k.arena, ich.x + x / l * 30, ich.y + y / l * 30);      // an der Wand entlang statt dagegen
    if (Math.hypot(zx - ich.x, zy - ich.y) < 12) { const [mx, my] = mitteVon(k.arena); return [-y / l * this.seite + (mx - ich.x) * .01, x / l * this.seite + (my - ich.y) * .01]; }
    return [zx - ich.x, zy - ich.y];
  }
  /** Steht der Feind gerade offen da (mitten in einer Aktion, deren Schlag vorbei ist, oder wehrlos)? Das bestraft er am liebsten. */
  offen(f) { return f.katze > 0 || f.hilflos || (f.aktiv && f.vorbei); }
  /** Holt der Feind lange zu etwas Großem aus (Big Bang, Wirbelattacke)? Dann stören, was das Zeug hält. */
  laedt(f) { return (f.id === 'bartas' && f.anim === 'a') || (this.ich.id !== 'bartas' && f.id === 'karian' && f.anim === 's' && f.teil === 'an' && f.seit < .5); }
  monia(f) {
    const { ich, k } = this, d = abstand(ich, f.x, f.y), [r, quer] = this.besteRichtung(f.x, f.y), laedt = this.laedt(f), offen = this.offen(f), z = this.zufall();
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
    if (d < 76 && (f.anim === 'schleudern' ? z < .25 : z < .015)) return ['a', r];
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
    const { ich, k } = this, d = abstand(ich, f.x, f.y), [r, quer] = this.besteRichtung(f.x, f.y), laedt = this.laedt(f), offen = this.offen(f), z = this.zufall(), fern = f.anim === 'falter';
    if (ich.abbruch) return f.id === 'bartas' ? (z < .25 ? ['a', r] : d < 32 ? ['d', r] : null) : z < .45 ? ['a', r] : ['w', r];
    const [dx, dy] = ACHT[r], [wx, wy] = innen(k.arena, f.x + dx * 75, f.y + dy * 60), wand = Math.hypot(f.x + dx * 75 - wx, f.y + dy * 60 - wy) > 12;
    if (d < 29 && this.nah > this.zoegern) return z < (f.id === 'bartas' ? .85 : .6) ? ['d', r] : ['a', r];
    if (quer < 13 && d < 95 && !f.hilflos && z < (laedt ? .7 : f.id === 'bartas' ? .05 : wand ? .5 : d < 50 ? .35 : .08)) return ['a', r];
    const eigene = k.falter.filter(q => q.von === ich && q.art === 'wolke').length;
    if (d > (f.id === 'bartas' ? 48 : 30) && d < 150 && eigene < (f.id === 'karian' ? 8 : 4) && z < (f.id === 'karian' ? .75 : f.id === 'bartas' ? (laedt ? .6 : .1) : offen || fern ? .8 : .45)) return ['w', r];      // Bartas ist aus der Nähe harmloser als auf Bombenweite: an ihn heran
    if (!laedt && d > (f.id === 'karian' ? 95 : 60) && d < 130 && z > (f.id === 'bartas' ? .84 : .95)) { this.halten = 1.6 + this.zufall() * 1.8; return ['s', r]; }
    return null;
  }
  /** Karian: hinter dem eigenen Fels stehen und hindurchstechen; Stacheln vor Anstürmende; der Wirbel, wenn einer zwischen ihm und Fels oder Stacheln steht oder ihm zu nahe kommt. */
  karian(f) {
    const { ich, k } = this, d = abstand(ich, f.x, f.y), [r, quer] = this.besteRichtung(f.x, f.y), laedt = f.id === 'bartas' && f.anim === 'a', offen = this.offen(f), z = this.zufall(), hinter = [f.x + (f.x - ich.x) / (d || 1) * 45, f.y + (f.y - ich.y) / (d || 1) * 45];
    const fels = k.dinge.filter(q => q.von === ich && !q.weg), crash = fels.some(q => abstand(q, ...hinter) < 24) || (trittauf(f) && aufStacheln(k, ...hinter, 14));
    if (laedt && d < WIRBEL - 6 && f.panzer > 0 && f.seit < .3) return ['s', r];      // gerade angefangen und gegen Haken gefeit: Der Wirbel ist knapp schneller
    if (laedt) return d < HIEB && quer < 11 && !(f.panzer > 0) && f.seit < .6 && d > 40 ? ['d', r] : d > 60 && f.seit < .4 && z < .3 ? ['w', r] : null;      // stören, solange er sich stören lässt; sonst weg oder einen Fels dazwischen
    const schwarm = k.falter.filter(q => q.von !== ich && q.t > .2 && abstand(ich, q.x, q.y) < 40); if (schwarm.length > 3 && d > HIEB) { const [e] = this.besteRichtung(schwarm[0].x, schwarm[0].y); if (z < .2) return ['d', e]; }      // Falter zerschneiden, aber nicht darüber das Näherkommen vergessen
    if (ich.abbruch) return d < WIRBEL && z < .3 ? ['s', r] : z < .7 ? ['d', r] : null;
    if (d < WIRBEL - 4 && !laedt && z < (crash ? .55 : f.id === 'beato' ? .6 : offen || ich.taumel > 1 ? (f.id === 'monia' ? .3 : .4) : f.id === 'bartas' ? .35 : .06)) return ['s', r];      // taumelfest: jetzt stört ihn beim Ausholen kein Haken
    if (d > 22 && d < 95 && quer < 26 && trittauf(f) && !k.stacheln.some(s => s.von === ich && s.t < 4) && z < (f.id === 'beato' ? .005 : .5)) return ['a', r];
    if (d < HIEB && quer < 11 && (d > 26 || this.nah > this.zoegern)) return z < (f.id === 'bartas' ? .6 : f.id === 'beato' ? .95 : .8) ? ['d', r] : null;
    if (d > 44 && d < 130 && quer < 22 && !fels.some(q => abstand(q, ich.x, ich.y) < 60) && z < (f.id === 'beato' ? .05 : fels.length < 2 ? .3 : .08)) return ['w', r];
    return null;
  }
  /** Der Weg zum Ziel, um Felsen und Stacheln herum: aus 16 Richtungen die beste. Stacheln kosten viel, sind aber nicht verboten: Ist der Feind offen, geht es nicht weiter oder ist er auf der Flucht (eilig), geht er durch. */
  umweg(x, y, f, eilig = false) {
    const { ich, k } = this; if (!k.dinge.length && !k.stacheln.length) return [x, y]; const l = Math.hypot(x, y); if (l < 1) return [x, y]; const auf = trittauf(ich), drauf = auf && aufStacheln(k, ich.x, ich.y), teuer = eilig ? .25 : drauf ? .5 : this.offen(f) ? .7 : this.stockt > 1.2 ? .4 : ich.id === 'karian' ? 2.6 : 1.6; let best = null;
    for (let i = 0; i < 16; i++) {
      const w = i * Math.PI / 8, ux = Math.cos(w), uy = Math.sin(w); let p = 1 - (ux * x + uy * y) / l - (this.weg === i ? .12 : 0);
      for (const weit of [10, 20, 30]) { if (weit > l + 8) break; const px = ich.x + ux * weit, py = ich.y + uy * weit * .8, [ix, iy] = innen(k.arena, px, py); if (Math.hypot(ix - px, iy - py) > 2) p += .5; if (dingBei(k, px, py, 7)) p += weit < 20 ? 3 : 1.2; if (auf && aufStacheln(k, px, py)) p += teuer * (weit < 20 ? 1 : .5); }
      if (!best || p < best[0]) best = [p, ux, uy, i];
    }
    this.weg = best[3]; if (best[0] > 2.2 && !drauf && !eilig) return [0, 0];      // lieber kurz warten, bis die Stacheln weg sind
    return [best[1] * l, best[2] * l];
  }
  /** Als großer Falter: dicht um den Feind kreisen, bis der Schwarm aufgebraucht ist oder es brenzlig wird. */
  alsFalter(f, dt, aus) {
    const { ich, k } = this; if (ich.anim === 's') { aus.halt = 's'; return aus; } this.halten -= dt; const voll = k.falter.filter(q => q.von === ich && q.art === 'schwarm').length, brenzlig = (f.id === 'bartas' && f.anim === 'a' && f.seit > this.reaktion) || k.kreuze.some(q => q.t > this.reaktion && abstand(ich, q.x, q.y) < 36);
    if (this.halten > 0 && voll > 3 && !brenzlig) aus.halt = 's'; const w = Math.atan2((ich.y - f.y) / .8, ich.x - f.x) + this.seite * .9, r = f.katze > 0 ? 12 : 17, [x, y] = innen(k.arena, f.x + Math.cos(w) * r, f.y + Math.sin(w) * r * .8); aus.x = x - ich.x; aus.y = (y - ich.y) / .8; return aus;
  }
  /** Wohin? Die Laune (`naehe`) wechselt alle ein bis zwei Sekunden: meistens rangehen, manchmal auf Abstand. */
  platz(f) {
    const { ich, k } = this; if (this.zeit > (this.launeBis || 0)) { this.launeBis = this.zeit + 1 + this.zufall() * 1.4; const L = { bartas: [30, 30, 30, 50], monia: f.id === 'beato' ? [16, 16, 16, 16, 60] : f.id === 'karian' ? [14, 14, 16, 16] : [18, 18, 18, 60, 95], beato: f.id === 'bartas' ? [16, 16, 16, 110] : f.id === 'karian' ? [88, 92, 98] : [16, 16, 60, 80, 100], karian: f.id === 'bartas' ? [44, 50, 64] : f.id === 'monia' ? [50, 56, 66] : f.id === 'beato' ? [22, 26, 30] : [50, 50, 54, 40, 90] }[ich.id]; this.naehe = L[Math.floor(this.zufall() * L.length)]; }
    const nah = f.anim === 'falter' ? 95 : this.offen(f) ? { bartas: 30, monia: 16, beato: f.id === 'karian' ? 92 : 45, karian: 44 }[ich.id] : this.naehe;
    if (ich.id === 'karian' && f.anim !== 'falter') { const q = k.dinge.find(q => q.von === ich && abstand(q, f.x, f.y) < HIEB - 12 && abstand(q, ich.x, ich.y) < 70); if (q) { const l = Math.hypot(q.x - f.x, q.y - f.y) || 1; return innen(k.arena, q.x + (q.x - f.x) / l * 21, q.y + (q.y - f.y) / l * 17); } }      // Deckung: der Fels zwischen ihm und dem Feind
    const w = Math.atan2((ich.y - f.y) / .8, ich.x - f.x), frei = (x, y) => !k.kreuze.some(q => abstand(q, x, y) < 40) && !dingBei(k, x, y, 7) && !(trittauf(ich) && aufStacheln(k, x, y)), ort = (dreh) => { const r = Math.round((w + this.seite * .25) / (Math.PI / 4) + dreh) * Math.PI / 4; return innen(k.arena, f.x + Math.cos(r) * nah, f.y + Math.sin(r) * nah * .8); };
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
    const g = this.gefahr(), laedt = this.laedt(f);
    if (this.denk <= 0) {
      this.denk = .1 + this.zufall() * .1; if (this.zufall() < .06) this.seite = -this.seite; if (this.zufall() < .1) this.mut = this.zufall();
      if (ich.bereit && (this.ruhe <= 0 || laedt || ich.abbruch) && (!g || laedt || this.sanft) && !(f.schutz > .1)) { const t = this.raeume(f) || this[ich.id](f); if (t) { [aus.taste, aus.blick] = t; this.ruhe = (ich.id === 'karian' && f.id === 'beato' ? .25 : 1) * this.pause * (.6 + this.zufall() * .8); } }
      this.ziel = this.platz(f);
    }
    if (g) { aus.x = g[0]; aus.y = g[1] / .8; } else if (this.ziel) { const x = this.ziel[0] - ich.x, y = (this.ziel[1] - ich.y) / .8; if (Math.hypot(x, y) > (ich.frei && ich.anim !== 'idle' ? 4 : 10)) { aus.x = x; aus.y = y; } }
    if ((aus.x || aus.y) && !aus.taste) { [aus.x, aus.y] = this.umweg(aus.x, aus.y, f, !!g && !this.sanft); }      // wer flieht, läuft auch über Stacheln
    const fern = abstand(ich, f.x, f.y); if (fern < (this.rekord || 1e9) - 8 || fern < 50) { this.rekord = fern; this.stockt = 0; } else { this.stockt = (this.stockt || 0) + dt; if (this.stockt > 4) { this.rekord = fern; this.stockt = 0; } }      // kommt er dem Feind nicht näher? Dann werden ihm Stacheln egal (`umweg`)
    if (!aus.x && !aus.y && ich.anim === 'idle' && !aus.taste) ich.blick = richtung(f.x - ich.x, f.y - ich.y);
    return aus;
  }
}
