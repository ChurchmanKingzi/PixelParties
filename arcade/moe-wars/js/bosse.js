// MOE WARS: die Bosse. Jeder Boss: Trefferkreise (relativ zur Bildmitte des Blatts), Lebenspunkte und ein Ablauf (Generator, siehe gegner.js).
// Alle Muster arbeiten mit `spiel.herz/strahl/spawn/flamme`; Zahlen zum Austarieren stehen direkt bei den Mustern.
import { B, H, DT, EINHEIT, richtung, klemm, schaue, wende } from './spiel.js';
import { dreh } from './gegner.js';
const TAU = Math.PI * 2;

/** Sanft (Sinus) in dauer Sekunden nach (x, y); je = Aufruf je Bild. */
function* flug(b, x, y, dauer, je) {
  const x0 = b.x, y0 = b.y;
  for (let t = DT; t < dauer; t += DT) { const k = .5 - Math.cos(Math.PI * t / dauer) / 2; b.x = x0 + (x - x0) * k; b.y = y0 + (y - y0) * k; if (je) je(t); yield 0; }
  b.x = x; b.y = y;
}
const anteil = (b) => b.lp / b.lpMax;

// ── Melissa: erratisch, mit Pausen; tiefrote Herzen in schneller Folge ──
function* melissa(s, b) {
  for (;;) {
    const wut = 1 - anteil(b), zuege = 2 + Math.floor(s.zufall() * 3);
    for (let i = 0; i < zuege; i++) {
      let x, y; do { x = s.zwischen(60, B - 60); y = s.zwischen(76, 205); } while (Math.hypot(x - b.x, y - b.y) < 110);
      let n = 0;
      yield* flug(b, x, y, Math.hypot(x - b.x, y - b.y) / (330 + 150 * wut), () => { if (++n % 14 === 0) { s.strahl(b.x, b.y + 6, s.zuSpieler(b) + s.zwischen(-.5, .5), 165, { farbe: 'tiefrot', gr: 2 }); s.melde('schussGegner'); } });
      yield .12;
    }
    b.ruht = true; yield .3;
    const salve = 10 + Math.round(8 * wut), dreifach = wut > .55;
    for (let i = 0; i < salve; i++) {
      const a = s.zuSpieler(b) + Math.sin(i * .9) * .14;
      for (const w of dreifach ? [-.32, 0, .32] : [0]) s.strahl(b.x, b.y + 6, a + w, 205, { farbe: 'tiefrot', gr: 2 });
      s.melde('schussGegner'); yield .115;
    }
    yield 1.15 - .45 * wut; b.ruht = false;
  }
}

// ── Monami: Schwärme von Cute Birds, keine eigenen Herzen ──
function* monami(s, b) {
  for (let runde = 0; ; runde++) {
    const wut = 1 - anteil(b);
    yield* flug(b, klemm(b.x + s.zwischen(-190, 190), 90, B - 90), s.zwischen(94, 140), 1.0);
    const n = 9 + Math.round(5 * wut), art = runde % 3;
    s.melde('schwarm');
    for (let i = 0; i < n; i++) {
      const a0 = i / n * TAU, halt = 1.05 + (art === 1 ? i * .11 : 0);
      const v = s.spawn('vogel', { x: b.x, y: b.y, halt, dir: 2, tempo: 330 + 70 * wut });
      let t = 0;
      v.tanz = (sp, g) => {               // kreisen erst um Monami, dann stoßen sie los
        t += DT; const r = Math.min(66, t * 150), a = a0 + t * 2.6; g.x = b.x + Math.cos(a) * r; g.y = b.y + 8 + Math.sin(a) * r * .72; g.dir = richtung(-Math.sin(a), Math.cos(a));
        if (g.halt <= 0) {
          const w = art === 0 ? a : art === 1 ? sp.zuSpieler(g) : Math.PI / 2 + (i - (n - 1) / 2) * .16;
          const tempo = 330 + 70 * wut; g.vx = Math.cos(w) * tempo; g.vy = Math.sin(w) * tempo; g.dir = richtung(g.vx, g.vy); sp.melde('vogel', { x: g.x });
        }
      };
    }
    yield 1.9 - .5 * wut;
    if (wut > .4) for (let i = 0; i < 3; i++) { vogelstoss(s); yield .35; }
    yield .9 - .5 * wut;
  }
}
/** Angekündigter Vogel vom Rand, zielt auf Molinda. */
export function vogelstoss(s, seite, pos) {
  const k = seite || ['l', 'r', 'o'][Math.floor(s.zufall() * 3)];
  const x = k === 'l' ? -24 : k === 'r' ? B + 24 : pos != null ? pos : s.zwischen(60, B - 60), y = k === 'o' ? -24 : k === 'u' ? H + 24 : pos != null ? pos : s.zwischen(40, H - 60);
  s.melde('warnung', { x: klemm(x, 0, B) });
  s.warnungen.push({ x: klemm(x, 12, B - 12), y: klemm(y, 34, H - 12), rest: .75, dann: (sp) => { sp.spawn('vogel', { x, y, winkel: Math.atan2(sp.spieler.y - y, sp.spieler.x - x) }); sp.melde('vogel', { x: klemm(x, 0, B) }); } });
}

// ── Mini: Katzenflut, auch die stärkeren Farben ──
function* mini(s, b) {
  for (let runde = 0; ; runde++) {
    const wut = 1 - anteil(b), da = () => s.gegner.filter(g => !g.flieht).length, max = b.gast ? 7 : 15;
    yield* flug(b, klemm(s.zwischen(80, B - 80), 80, B - 80), s.zwischen(74, 122), .95);
    const topf = ['katze', 'katze', 'katze']; if (runde > 0 || b.gast) topf.push('katzeRot', 'katzeRot'); if (wut > .25) topf.push('katzeGold', 'katzeGold'); if (wut > .55) topf.push('katzeNacht');
    s.melde('katzen');
    const n = Math.min(max - da(), b.gast ? 3 : 5 + Math.round(3 * wut));
    for (let i = 0; i < n; i++) {
      const typ = topf[Math.floor(s.zufall() * topf.length)];
      if (i % 2 === 0) { const d = [1, 2, 3, 0, 4][Math.floor(s.zufall() * 5)]; s.spawn(typ, { x: b.x + EINHEIT[d][0] * 20, y: b.y + 10 + EINHEIT[d][1] * 18, dir: d }); }
      else { const l = s.zufall() < .5; s.spawn(typ, { x: l ? -20 : B + 20, y: klemm(s.spieler.y + s.zwischen(-90, 70), 45, H - 30), dir: l ? 0 : 4 }); }
      yield .16;
    }
    yield (b.gast ? 2.6 : 1.7) - .5 * wut;
  }
}

// ── Magenta: Kompositionen aus lila Herzen ──
const HERZFORM = Array.from({ length: 30 }, (_, i) => { const t = i / 30 * TAU; return [16 * Math.sin(t) ** 3 / 16, -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 16]; });
export const MUSTER = {
  /** Drehende Spirale mit zwei Tempi. */
  * spirale(s, b, f, { arme = 4, dauer = 3.2, takt = .13, dreh: dr = .21 } = {}) {
    let a = s.zufall() * TAU;
    for (let t = 0, i = 0; t < dauer; t += takt, i++) { for (let k = 0; k < arme; k++) s.strahl(b.x, b.y, a + k / arme * TAU, i % 2 ? 78 : 118, { farbe: f, gr: i % 2 ? 3 : 1 }); a += dr; s.melde('schussGegner'); yield takt; }
  },
  /** Ein Herz aus Herzen, das sich ausdehnt; mehrere Schichten, verschieden schnell. */
  * herzform(s, b, f, { mal = 3, tempo = 95 } = {}) {
    for (let m = 0; m < mal; m++) { const kipp = (m % 2 ? 1 : -1) * .18 * m; for (const [x, y] of HERZFORM) s.herz(b.x, b.y, (x * Math.cos(kipp) - y * Math.sin(kipp)) * tempo * (1 + m * .22), (x * Math.sin(kipp) + y * Math.cos(kipp)) * tempo * (1 + m * .22), { farbe: f, gr: m % 2 ? 1 : 2 }); s.melde('muster'); yield .75; }
  },
  /** Ringe: große langsame, dazwischen kleine schnelle, versetzt. */
  * ringe(s, b, f, { mal = 5, n = 16 } = {}) {
    const a0 = s.zuSpieler(b);
    for (let m = 0; m < mal; m++) { const gross = m % 2 === 0, k = gross ? n - 4 : n; for (let i = 0; i < k; i++) s.strahl(b.x, b.y, a0 + (i + .5) / k * TAU + m * .09, gross ? 62 : 128, { farbe: f, gr: gross ? 4 : 1 }); s.melde('muster'); yield gross ? .4 : .62; }
  },
  /** Vorhang von oben mit wandernder Lücke. */
  * vorhang(s, b, f, { reihen = 7, luecke = 82 } = {}) {
    let g = klemm(s.spieler.x + s.zwischen(-70, 70), 80, B - 80);
    for (let r = 0; r < reihen; r++) { for (let x = 10 + (r % 2) * 14; x < B; x += 28) if (Math.abs(x - g) > luecke / 2) s.herz(x, -8, 0, 88, { farbe: f, gr: r % 2 ? 2 : 3 }); g = klemm(g + s.zwischen(-58, 58), 60, B - 60); s.melde('schussGegner'); yield .62; }
  },
  /** Blüte: schwere langsame Herzen, dazu gezielte Fächer. */
  * bluete(s, b, f, { mal = 3 } = {}) {
    for (let m = 0; m < mal; m++) {
      for (let i = 0; i < 6; i++) s.strahl(b.x, b.y, i / 6 * TAU + m * .5, 170, { farbe: f, gr: 5, brems: { auf: 42, je: 150 }, leben: 7 });
      s.melde('muster'); yield .45;
      const a = s.zuSpieler(b); for (let w = -2; w <= 2; w++) s.strahl(b.x, b.y, a + w * .17, 158, { farbe: f, gr: 2 });
      s.melde('schussGegner'); yield .6;
    }
  },
  /** Mary: Flügelschlag, zwei gegenläufige Fächer von den Schwingen. */
  * schwingen(s, b, f, { mal = 7 } = {}) {
    for (let m = 0; m < mal; m++) { for (const k of [-1, 1]) for (let i = 0; i < 5; i++) s.strahl(b.x + k * 34, b.y - 8, Math.PI / 2 - k * (-.75 + i * .27 + m * .1), 92 + i * 13, { farbe: f, gr: i === 2 ? 3 : 2 }); s.melde('schussGegner'); yield .34; }
  },
};
function* magenta(s, b) {
  const folge = b.gast ? ['ringe', 'herzform', 'bluete'] : ['herzform', 'spirale', 'vorhang', 'bluete', 'ringe'];
  for (let i = 0; ; i++) {
    const wut = 1 - anteil(b);
    yield* flug(b, klemm(s.zwischen(110, B - 110), 110, B - 110), s.zwischen(78, 124), 1.0);
    const m = folge[i % folge.length], mehr = b.gast ? {} : { spirale: { arme: wut > .5 ? 5 : 4 }, herzform: { mal: wut > .5 ? 4 : 3 }, ringe: { mal: wut > .5 ? 7 : 5 } }[m];
    yield* MUSTER[m](s, b, 'violett', b.gast ? { mal: 2 } : mehr);
    yield (b.gast ? 2.2 : 1.1) - .4 * wut;
  }
}

// ── Monia: rammt wie ein Stier in langen Geraden durch die Arena; Flammenspur; wird mit jedem Treffer schneller, nie langsamer ──
function* monia(s, b) {
  b.ramme = true;
  for (;;) {
    // Zielen: kurz stehen, Linie durch Molinda bis hinter den gegenüberliegenden Rand
    const a = s.zuSpieler(b), dx = Math.cos(a), dy = Math.sin(a);
    b.dir = richtung(dx, dy); b.zielt = { a }; s.melde('anlauf');
    yield Math.max(.34, .72 - .34 * (1 - anteil(b)));
    b.zielt = null; s.melde('ramme');
    let spur = 0, drin = false;
    for (;;) {
      const v = 270 + 300 * (1 - anteil(b)); b.x += dx * v * DT; b.y += dy * v * DT; spur -= v * DT;
      const innen = b.x > 24 && b.x < B - 24 && b.y > 30 && b.y < H - 26; if (innen) drin = true;
      if (spur <= 0 && b.x > -10 && b.x < B + 10 && b.y > -10 && b.y < H + 10) { spur = 13; s.flamme(b.x - dx * 12, b.y - dy * 12, 2.3); }
      if ((drin && !innen) || b.x < -60 || b.x > B + 60 || b.y < -60 || b.y > H + 60) break;
      yield 0;
    }
    b.x = klemm(b.x, 24, B - 24); b.y = klemm(b.y, 32, H - 28); s.melde('aufprall');
  }
}

// ── Mary: riesige Schwingen, Cute Phoenixe, knallpinke Muster; unter Druck kommen Mini und Magenta ──
function* mary(s, b) {
  const folge = ['schwingen', 'herzform', 'spirale', 'ringe', 'bluete'];
  for (let i = 0; ; i++) {
    const wut = 1 - anteil(b), hilfe = s.bosse.length > 1;
    if (s.gegner.filter(g => g.typ === 'phoenix').length < (hilfe ? 1 : wut > .5 ? 3 : 2)) { const l = s.zufall() < .5 ? -1 : 1; s.spawn('phoenix', { x: b.x + l * 70, y: b.y + 24, dir: 2 }); s.melde('phoenixRuf'); }
    yield* flug(b, klemm(s.zwischen(150, B - 150), 150, B - 150), s.zwischen(96, 122), 1.5);
    const m = folge[i % folge.length];
    yield* MUSTER[m](s, b, 'pink', hilfe ? { mal: 2, dauer: 1.8, arme: 3 } : { spirale: { arme: 5, takt: .15 }, herzform: { mal: 3, tempo: 84 }, ringe: { mal: 5, n: 18 } }[m]);
    yield (hilfe ? 2 : 1.25) - .4 * wut;
  }
}

export const BOSSE = {
  melissa: { name: 'Cute Meanie Melissa', blatt: 'arcade:moe-wars/melissa-flug', lp: 62, kreise: [[0, 2, 14], [-12, -3, 8], [12, -3, 8]], farben: ['#ff6666', '#c80000', '#780000'], herz: 'tiefrot', lauf: melissa, musik: 'theme_lunatic' },
  monami: { name: 'Cute Ditz Monami', blatt: 'arcade:moe-wars/monami-flug', lp: 58, kreise: [[0, 14, 11], [-24, -6, 14], [24, -6, 14]], farben: ['#ffffff', '#d6b3f9', '#7e41ba'], herz: 'weiss', lauf: monami, musik: 'theme_harpyformers' },
  mini: { name: 'Cute Annoyance Mini', blatt: 'arcade:moe-wars/mini-flug', lp: 68, kreise: [[0, 2, 14]], farben: ['#f8b4df', '#fc69c6', '#c80480'], herz: 'rosa', lauf: mini, musik: 'mini' },
  magenta: { name: 'Cute Nerd Magenta', blatt: 'arcade:moe-wars/magenta-flug', lp: 140, kreise: [[0, 3, 12], [-19, 0, 7], [19, 0, 7]], farben: ['#c98aff', '#7a2bd0', '#401a66'], herz: 'violett', lauf: magenta, musik: 'theme_dreamlanders' },
  monia: { name: 'Cool Rescuer Monia', blatt: 'arcade:moe-wars/monia-flug', ramme: 'arcade:moe-wars/monia-ramme', lp: 115, kreise: [[0, 0, 15]], farben: ['#ffd61a', '#ff7d00', '#b62600'], herz: 'feuer', lauf: monia, musik: 'monia' },
  mary: { name: 'Cute Princess Mary', blatt: 'arcade:moe-wars/mary-flug', lp: 320, kreise: [[0, 18, 15], [0, 0, 15], [-20, 2, 15], [20, 2, 15], [-33, -12, 13], [33, -12, 13]], farben: ['#ffe469', '#ff8b1a', '#cc2b00'], herz: 'pink', lauf: mary, musik: 'mary' },
};

class Boss {
  constructor(s, id, o) {
    const T = BOSSE[id];
    Object.assign(this, { id, name: T.name, kreise: T.kreise, herz: T.herz, x: B / 2, y: -60, dir: 2, blick: 2, ziel: 2, dreh: 0, t: 0, blitz: 0, spur: 1, warte: 0, harmlos: true, unverwundbar: true, wach: false }, o);
    this.lpMax = this.lp = Math.round(T.lp * (this.gast ? .45 : 1)); this.lauf = T.lauf(s, this);
  }
  tick(s) {
    this.t += DT; this.blitz = Math.max(0, this.blitz - DT); this.spur += (anteil(this) - this.spur) * DT * 3;
    if (this.wach && !this.besiegt) { schaue(this, s.spieler.x - this.x, s.spieler.y - this.y); dreh(this); } else this.ziel = 2;      // im Kampf schaut sie zu Molinda
    wende(this, .06);
  }
  /** Kampf beginnt: verwundbar, gefährlich, Ablauf startet. */
  wecke() { this.wach = true; this.harmlos = this.unverwundbar = false; }
  /** Im Profil liegen beide Flügel hinter der Figur, also auch ihre Trefferkreise. */
  beruehrt(x, y, r) { const p = this.blick === 0 ? -1 : this.blick === 4 ? 1 : 0; return this.kreise.some(([dx, dy, q]) => (this.x + (p ? p * Math.abs(dx) : dx) - x) ** 2 + (this.y + dy - y) ** 2 < (q + r) ** 2); }
  treffer(s, n) {
    if (this.unverwundbar || this.besiegt) return;
    this.lp = Math.max(0, this.lp - n); this.blitz = .09; s.melde('trefferBoss');
    if (this.lp <= 0) {
      this.besiegt = true; this.harmlos = this.unverwundbar = true; this.zielt = null; s.punkte += this.gast ? 2000 : 5000;
      s.melde('bossBesiegt', { id: this.id });
      if (this.gast) { this.weg = true; s.effekte.push({ art: 'puff', x: this.x, y: this.y, alter: 0, dauer: .45 }); for (let i = 0; i < 8; i++) s.effekte.push({ art: 'herz', farbe: this.herz, x: this.x + s.zwischen(-24, 24), y: this.y + s.zwischen(-20, 20), alter: -i * .06, dauer: .31 }); }
    }
  }
}
export const neuerBoss = (s, id, o = {}) => new Boss(s, id, o);
