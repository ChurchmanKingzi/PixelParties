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
    s.laufe(seitenwind(s, 4 + Math.round(5 * wut) + Math.min(2, runde), .42 - .16 * wut)); s.melde('schwarm');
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
    if (wut > .35) for (let i = 0; i < 3 + Math.round(3 * wut); i++) { vogelstoss(s); yield .26; }
    yield .9 - .5 * wut;
  }
}
/** Monami: Während der Schwarm um sie kreist, stoßen von der ersten Runde an Vögel abwechselnd von links und rechts herein, jeder dritte auf fester Höhe. */
function* seitenwind(s, n, takt) {
  let k = s.zufall() < .5 ? 0 : 1; yield .5;
  for (let i = 0; i < n; i++, k++) { vogelstoss(s, k % 2 ? 'l' : 'r', i % 3 === 2 ? 110 + (i * 53) % 200 : undefined); if (i % 4 === 3) vogelstoss(s, k % 2 ? 'r' : 'l'); yield takt; }
}
/** Angekündigter Vogel vom Rand, zielt auf Molinda. */
export function vogelstoss(s, seite, pos) {
  const k = seite || ['l', 'r', 'o'][Math.floor(s.zufall() * 3)];
  const x = k === 'l' ? -24 : k === 'r' ? B + 24 : pos != null ? pos : s.zwischen(60, B - 60), y = k === 'o' ? -24 : k === 'u' ? H + 24 : pos != null ? pos : s.zwischen(40, H - 60);
  s.melde('warnung', { x: klemm(x, 0, B) });
  s.warnungen.push({ x: klemm(x, 12, B - 12), y: klemm(y, 34, H - 12), rest: .75, dann: (sp) => { sp.spawn('vogel', { x, y, winkel: Math.atan2(sp.spieler.y - y, sp.spieler.x - x) }); sp.melde('vogel', { x: klemm(x, 0, B) }); } });
}

// ── Mini: Katzenflut, auch die stärkeren Farben. Sie selbst tut nichts, sie schickt nur ihre Fans; darum müssen es sehr viele sein ──
const KATZEN_MAX = 15;
/** Überwiegend ganz normale Cute Cats; die zähen Sorten mit Rundumschuss bleiben wenige, sonst wird aus dem Katzen-Spam ein Herzen-Spam. */
const katzenWahl = (s, wut, runde) => {
  const da = (typ) => s.gegner.filter(g => g.typ === typ).length, w = s.zufall();
  if (wut > .6 && w < .05 && !da('katzeNacht')) return 'katzeNacht'; if (wut > .3 && w < .14 && da('katzeGold') < 2) return 'katzeGold';
  return runde > 0 && w > .78 ? 'katzeRot' : 'katze';
};
/** Neben den großen Angriffen tröpfeln ständig einzelne Katzen vom Rand herein, immer schneller. */
function* rieseln(s, b) {
  for (let i = 0; !b.besiegt; i++) {
    const wut = 1 - anteil(b), typ = katzenWahl(s, wut, i > 8 ? 1 : 0), k = Math.floor(s.zufall() * 5);
    if (s.gegner.length < KATZEN_MAX) s.spawn(typ, k < 2 ? { x: -20, y: s.zwischen(50, H - 40), dir: 0 } : k < 4 ? { x: B + 20, y: s.zwischen(50, H - 40), dir: 4 } : { x: s.zwischen(40, B - 40), y: H + 20, dir: 6 });
    yield 1.5 - .5 * wut;
  }
}
/** Angriffe: Haufen aus Mini heraus, Reihe über die ganze Breite, Zange von beiden Seiten, Kessel aus acht Richtungen. */
const ANGRIFFE = [
  function* (s, b, n, typ) { for (let i = 0; i < n; i++) { const d = [1, 2, 3, 0, 4][i % 5]; s.spawn(typ(), { x: b.x + EINHEIT[d][0] * 20, y: b.y + 10 + EINHEIT[d][1] * 18, dir: d }); yield .09; } },
  function* (s, b, n, typ) { const l = s.zufall() < .5; for (let i = 0; i < n; i++) { const x = (i + .5) / n * B; s.spawn(typ(), { x: l ? x : B - x, y: -20, dir: 2 }); yield .06; } },
  function* (s, b, n, typ) { for (let i = 0; i < n / 2; i++) { const y = klemm(s.spieler.y + (i - n / 4) * 34, 45, H - 30); s.spawn(typ(), { x: -20, y, dir: 0 }); s.spawn(typ(), { x: B + 20, y: klemm(y + 17, 45, H - 25), dir: 4 }); yield .1; } },
  function* (s, b, n, typ) { const { x, y } = s.spieler; for (let i = 0; i < n; i++) { const d = i % 8, w = 250 + Math.floor(i / 8) * 46; s.spawn(typ(), { x: x - EINHEIT[d][0] * w, y: y - EINHEIT[d][1] * w, dir: d }); } s.melde('katzen'); yield .3; },
];
function* mini(s, b) {
  if (!b.gast) {
    s.laufe(rieseln(s, b));
    for (let runde = 0; ; runde++) {
      const wut = 1 - anteil(b), n = Math.min(KATZEN_MAX - s.gegner.length, 5 + Math.round(3 * wut));
      yield* flug(b, s.zwischen(80, B - 80), s.zwischen(74, 122), .8); s.melde('katzen');
      if (n > 2) yield* ANGRIFFE[runde % 4](s, b, n, () => katzenWahl(s, wut, runde));
      yield 1.7 - .5 * wut;
    }
  }
  for (let runde = 0; ; runde++) {      // als Marys Helferin kommt sie mit weniger
    const wut = 1 - anteil(b), da = () => s.gegner.filter(g => !g.flieht).length, max = 7;
    yield* flug(b, klemm(s.zwischen(80, B - 80), 80, B - 80), s.zwischen(74, 122), .95);
    const topf = ['katze', 'katze', 'katze']; topf.push('katzeRot', 'katzeRot'); if (wut > .25) topf.push('katzeGold', 'katzeGold'); if (wut > .55) topf.push('katzeNacht');
    s.melde('katzen');
    const n = Math.min(max - da(), 3);
    for (let i = 0; i < n; i++) {
      const typ = topf[Math.floor(s.zufall() * topf.length)];
      if (i % 2 === 0) { const d = [1, 2, 3, 0, 4][Math.floor(s.zufall() * 5)]; s.spawn(typ, { x: b.x + EINHEIT[d][0] * 20, y: b.y + 10 + EINHEIT[d][1] * 18, dir: d }); }
      else { const l = s.zufall() < .5; s.spawn(typ, { x: l ? -20 : B + 20, y: klemm(s.spieler.y + s.zwischen(-90, 70), 45, H - 30), dir: l ? 0 : 4 }); }
      yield .16;
    }
    yield 2.6 - .5 * wut;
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
const VERLEGEN = ['S-sorry!', 'E-excuse me!', 'P-please d-dodge!', 'I am s-so sorry!', 'W-watch out!', 'Eep!'];
/** Zweite Stimme zu Magentas großen Mustern: gezielte Fächer, langsame Ringe oder eine dünne Spirale, damit es keine sichere Ecke gibt. */
const NEBENHER = {
  * faecher(s, b, w) { for (let k = 0; k < 5 + Math.round(3 * w); k++) { yield .6 - .18 * w; const a = s.zuSpieler(b); for (let i = -3; i <= 3; i++) s.strahl(b.x, b.y, a + i * .15, 195, { farbe: 'violett', gr: 2 }); s.melde('schussGegner'); } },
  * kreise(s, b, w) { for (let k = 0; k < 4 + Math.round(2 * w); k++) { yield .7; const a = s.zuSpieler(b); for (let i = 0; i < 18; i++) s.strahl(b.x, b.y, a + (i + k % 2 * .5) / 18 * TAU, 96, { farbe: 'violett', gr: 3 }); s.melde('muster'); } },
  * faden(s, b, w) { let a = s.zufall() * TAU; for (let k = 0; k < 30; k++) { for (const q of [0, TAU / 3, TAU * 2 / 3]) s.strahl(b.x, b.y, a + q, 150, { farbe: 'violett', gr: 1 }); a -= .27; if (k % 4 === 0) s.melde('schussGegner'); yield .11; } },
};
function* magenta(s, b) {
  const folge = b.gast ? ['ringe', 'herzform', 'bluete'] : ['herzform', 'spirale', 'vorhang', 'bluete', 'ringe'], dazu = { herzform: 'faecher', spirale: 'kreise', vorhang: 'faecher', bluete: 'faden', ringe: 'faecher' };
  for (let i = 0; ; i++) {
    const wut = 1 - anteil(b);
    yield* flug(b, klemm(s.zwischen(110, B - 110), 110, B - 110), s.zwischen(78, 124), b.gast ? 1.0 : .75);
    const m = folge[i % folge.length], mehr = b.gast ? {} : { spirale: { arme: wut > .5 ? 6 : 5 }, herzform: { mal: wut > .5 ? 5 : 4 }, ringe: { mal: wut > .5 ? 9 : 7, n: 20 }, vorhang: { reihen: 9, luecke: 66 }, bluete: { mal: wut > .5 ? 4 : 3 } }[m];
    s.effekte.push({ art: 'punkte', klein: true, text: VERLEGEN[i % VERLEGEN.length], x: b.x, y: b.y - 32, alter: 0, dauer: 1.5 });      // sie entschuldigt sich für jeden Angriff
    if (!b.gast) s.laufe(NEBENHER[dazu[m]](s, b, wut));
    yield* MUSTER[m](s, b, 'violett', b.gast ? { mal: 2 } : mehr);
    yield b.gast ? 2.2 - .4 * wut : .65 - .3 * wut;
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

/** Monia als Störenfried in ihrer Stufe: Pfeilkette, dann rast sie einmal quer durchs Bild. Unverwundbar, aber sie rammt und hinterlässt Flammen. */
function* moniaStoert(s, b) {
  b.ramme = true; const a = s.zuSpieler(b), dx = Math.cos(a), dy = Math.sin(a);
  b.dir = richtung(dx, dy); b.zielt = { a }; s.melde('anlauf'); yield 1.05;
  b.zielt = null; b.harmlos = false; s.melde('ramme');
  for (let spur = 0, weg = 0; weg < 860;) { const v = 430; b.x += dx * v * DT; b.y += dy * v * DT; weg += v * DT; spur -= v * DT; if (spur <= 0 && b.x > -10 && b.x < B + 10 && b.y > -10 && b.y < H + 10) { spur = 15; s.flamme(b.x - dx * 12, b.y - dy * 12, 1.8); } yield 0; }
  b.weg = true;
}
export function moniaStoss(s, seite) {
  if (s.bosse.length) return;
  const [x, y] = { l: [16, s.zwischen(60, 220)], r: [B - 16, s.zwischen(60, 220)], o: [s.zwischen(90, B - 90), 26], u: [s.zwischen(90, B - 90), H - 14] }[seite];
  const b = s.boss('monia', { x, y, stoer: true }); b.wach = true; b.lauf = moniaStoert(s, b);
}

// ── Störflüge von Mini und Magenta (letzte Stufe): herein, zweimal angreifen, wieder weg. Man kann sie treffen, aber nicht besiegen (`stoer` in Boss.treffer) ──
function* stoertGast(s, b, seite) {
  const l = seite === 'l' ? 1 : -1;
  yield* flug(b, B / 2 - l * s.zwischen(130, 200), s.zwischen(62, 104), 1);
  for (let m = 0; m < 3 && !b.genug; m++) {
    if (b.id === 'mini') {
      if (m !== 1) for (const k of [-1, 1]) s.spawn('katze', { x: b.x + k * 26, y: b.y + 12, dir: 2 });
      const a = s.zuSpieler(b); for (let i = -2; i <= 2; i++) s.strahl(b.x, b.y, a + i * .2, 138, { farbe: 'weiss', gr: 2 }); s.melde('schussKatze', { x: b.x });
    } else {
      s.effekte.push({ art: 'punkte', klein: true, text: VERLEGEN[(m + Math.floor(s.zeit)) % VERLEGEN.length], x: b.x, y: b.y - 32, alter: 0, dauer: 1.4 });
      for (let i = 0; i < 14; i++) s.strahl(b.x, b.y, (i + m * .5) / 14 * TAU, 88, { farbe: 'violett', gr: 3 }); s.melde('muster', { x: b.x });
    }
    yield .7; if (!b.genug) yield* flug(b, klemm(b.x + l * s.zwischen(80, 130), 80, B - 80), s.zwischen(58, 124), 1.1);
  }
  b.unverwundbar = b.harmlos = true; b.geht = 6; if (b.genug) { s.melde(b.id === 'mini' ? 'kreischt' : 'eep', { x: b.x }); b.qualmt = { rauch: 0, peng: .3 }; }
  yield .25; yield* flug(b, b.x + l * 60, -70, .9); b.weg = true;
}
export function stoerflug(s, id, seite) {
  if (s.bosse.some(b => b.id === id)) return;
  const b = s.boss(id, { x: seite === 'l' ? -40 : B + 40, y: 80, stoer: true, gast: true }); if (s.restLp[id] != null) { b.lp = s.restLp[id]; b.spur = anteil(b); }
  b.wecke(); b.unverwundbar = b.lp <= b.lpMax * STOER_REST; b.lauf = stoertGast(s, b, seite);
}
const STOER_REST = .3;      // tiefer als bis hier geht es unterwegs nicht

// ── Megu: Show im Takt der Musik. s.achtel zählt halbe Schläge ──
/** Warten bis zum n-ten nächsten halben Schlag. */
function* achtel(s, n = 1) { const z = s.achtel + n; while (s.achtel < z) yield 0; }
const GRUEN = 'gruen';
/** Ein Pulk in Herzform, der geschlossen fliegt. */
function pulk(s, x, y, a, tempo, gross = 15, n = 12) { for (let i = 0; i < n; i++) { const [hx, hy] = HERZFORM[Math.floor(i / n * 30)]; s.strahl(x + hx * gross, y + hy * gross, a, tempo, { farbe: GRUEN, gr: 2 }); } s.strahl(x, y, a, tempo, { farbe: GRUEN, gr: 4 }); }
/** Muster aus dem Off (Intermezzo; Megu selbst ist nicht zu sehen). Alles auf den Schlag. */
export const SHOW = {
  /** La Ola: Eine Welle läuft oben durch die Reihe, die Herzen schlängeln sich herab. */
  * laola(s, { mal = 2 } = {}) {
    for (let m = 0; m < mal; m++) {
      const l = m % 2; for (let i = 0; i < 24; i++) { if (i % 8 < 5) s.herz(l ? B - 14 - i * 27 : 14 + i * 27, -8, 0, 92, { farbe: GRUEN, gr: i % 8 === 2 ? 4 : 2, quer: [1, 0, 16, 3.2, i * .4] }); if (i % 6 === 0) s.melde('showHerz'); yield .055; }
      yield* achtel(s, 2);
    }
  },
  /** Kreuzfeuer: im Schlag diagonale Reihen von links und rechts. */
  * kreuz(s, { mal = 6 } = {}) {
    for (let m = 0; m < mal; m++) { for (const k of [-1, 1]) for (let i = 0; i < 4; i++) s.herz(k < 0 ? -10 - i * 15 : B + 10 + i * 15, 24 + (m % 3) * 46 - i * 9, -k * 128, 74, { farbe: GRUEN, gr: 2 }); s.melde('showHerz'); yield* achtel(s, 2); }
  },
  /** Tanzreihen: Säulen rücken im Schlag von einer Seite herein, mit einer Lücke, die mitwandert. */
  * tanz(s, { mal = 6, seite = 1 } = {}) {
    let g = klemm(s.spieler.y, 80, H - 70);
    for (let m = 0; m < mal; m++) { for (let y = 20; y < H; y += 33) if (Math.abs(y - g) > 44) s.herz(seite > 0 ? B + 12 : -12, y, -seite * 96, 0, { farbe: GRUEN, gr: 3, huepf: true }); g = klemm(g + s.zwischen(-52, 52), 64, H - 56); s.melde('showHerz'); yield* achtel(s, 4); }
  },
  /** Konfettikanonen: aus beiden unteren Ecken in hohem Bogen. */
  * kanonen(s, { mal = 4 } = {}) {
    for (let m = 0; m < mal; m++) { const k = m % 2 ? -1 : 1; for (let i = 0; i < 11; i++) s.herz(k > 0 ? -6 : B + 6, H + 4, k * (70 + i * 27), -330 - s.zwischen(0, 70), { farbe: GRUEN, gr: i % 3 ? 2 : 3, schwer: 235, leben: 7 }); s.melde('showKanone', { x: k > 0 ? 0 : B }); yield* achtel(s, 4); }
  },
  /** Ein riesiges Herz sinkt durchs Bild; man passt hindurch. */
  * herz(s, { mal = 2 } = {}) {
    for (let m = 0; m < mal; m++) { const x = klemm(s.spieler.x + s.zwischen(-60, 60), 130, B - 130); for (const [hx, hy] of HERZFORM) s.herz(x + hx * 104, -112 + hy * 104, 0, 84, { farbe: GRUEN, gr: 3, weitWeg: 260 }); s.melde('showKanone', { x }); yield* achtel(s, 9); }
  },
  /** Der Ring schließt sich von außen, eine Lücke bleibt. */
  * ring(s, { mal = 2 } = {}) {
    for (let m = 0; m < mal; m++) { const x = B / 2 + s.zwischen(-110, 110), y = 190, l = s.zufall() * TAU; for (let i = 0; i < 34; i++) { const a = i / 34 * TAU, d = Math.abs(((a - l + 9.42) % TAU) - Math.PI); if (d > .5) s.herz(x + Math.cos(a) * 420, y + Math.sin(a) * 420, -Math.cos(a) * 118, -Math.sin(a) * 118, { farbe: GRUEN, gr: 2, leben: 5.6, weitWeg: 330, verblueht: true }); } s.melde('showHerz'); yield* achtel(s, 7); }
  },
};
/** Der Bosskampf: Megu steht und tanzt auf der Stelle; jeder Schlag schickt Wellen und Pulks. */
/** Megus Scheinwerfer auch im Kampf: jede zweite ihrer Nummern läuft auf dunkler Bühne, dazwischen bleibt es ein paar Sekunden hell. Die Lichter wandern in der unteren Hälfte
    (oben steht sie selbst); je wütender, desto kleiner und schneller. */
function buehnenlicht(s, w, i) {
  const dauer = 13 * 60 / s.bpm, r = 62 - 12 * w, v = 26 + 26 * w, x = s.spieler.x, k = i / 2 % 3, l = x < B / 2 ? 1 : -1;
  s.scheinwerfer([
    [{ x: klemm(x + l * 70, 90, B - 90), y: 236, vx: l * v, vy: 0, r: r + 8 }],                                                   // ein großes Licht, das über die Bühne zieht
    [{ x: 190, y: 220, vx: v, vy: 0, r }, { x: B - 190, y: 256, vx: -v, vy: 0, r }],                                             // zwei, die sich kreuzen
    [{ x: 130, y: 236, vx: 0, vy: v * .5, r, oben: 190 }, { x: B / 2, y: 262, vx: v * .7, vy: 0, r }, { x: B - 130, y: 236, vx: 0, vy: -v * .5, r, oben: 190 }],
  ][k], dauer);
}
function* megu(s, b) {
  b.tanzt = true;
  const mitte = Math.PI / 2, T = {
    * welle(w) { for (let k = 0; k < 8; k++) { const gross = k % 2 === 0, n = (gross ? 13 : 17) + Math.round(3 * w); for (let i = 0; i < n; i++) s.strahl(b.x, b.y, (i + (k % 4) / 4) / n * TAU, gross ? 72 : 122, { farbe: GRUEN, gr: gross ? 4 : 2 }); s.melde('megu'); yield* achtel(s, 2); } },
    * pulks(w) { for (let k = 0; k < 8; k++) { const a = s.zuSpieler(b); if (k % 2 === 0) pulk(s, b.x, b.y, a, 138); else for (const d of [-.62, .62]) pulk(s, b.x, b.y, a + d, 112, 13, 10); if (w > .5 && k % 2) pulk(s, b.x, b.y, a, 170, 9, 8); s.melde('megu'); yield* achtel(s, 2); } },
    * windmuehle(w) { const arme = w > .5 ? 5 : 4, dr = s.zufall() < .5 ? .2 : -.2; let a = s.zufall() * TAU; for (let k = 0; k < 18; k++) { for (let i = 0; i < arme; i++) s.strahl(b.x, b.y, a + i / arme * TAU, 104, { farbe: GRUEN, gr: k % 4 ? 2 : 4 }); a += dr * (k < 9 ? 1 : -1); s.melde('megu'); yield* achtel(s, 1); } },
    * schunkeln(w) { for (let k = 0; k < 8; k++) { const l = mitte + (k % 2 ? 1 : -1) * (.34 + .1 * (k % 4)); for (let a = .1; a < Math.PI - .1; a += .135) if (Math.abs(a - l) > .23) s.strahl(b.x, b.y, a, 96 + 18 * w, { farbe: GRUEN, gr: 3 }); s.melde('megu'); yield* achtel(s, 2); } },
    * publikum(w) { const art = ['tanz', 'kanonen', 'kreuz'][Math.floor(s.zufall() * 3)]; s.laufe(SHOW[art](s, { mal: 3, seite: s.spieler.x < B / 2 ? 1 : -1 })); for (let k = 0; k < 6; k++) { if (k % 2 === 0) { const n = 12; for (let i = 0; i < n; i++) s.strahl(b.x, b.y, (i + .5 * (k % 4 ? 1 : 0)) / n * TAU, 84, { farbe: GRUEN, gr: 3 }); s.melde('megu'); } yield* achtel(s, 2); } },
  };
  const folge = ['welle', 'pulks', 'schunkeln', 'windmuehle', 'publikum'];
  yield* achtel(s, 2);
  for (let i = 0; ; i++) {
    if (b.gast) {      // an Marys Seite: sparsam, jeden zweiten Schlag
      for (let k = 0; k < 4; k++) { if (i % 2) pulk(s, b.x, b.y, s.zuSpieler(b), 112, 13, 10); else for (let j = 0; j < 9; j++) s.strahl(b.x, b.y, (j + k * .25) / 9 * TAU, 78, { farbe: GRUEN, gr: 3 }); s.melde('megu'); yield* achtel(s, 5); }
      yield* achtel(s, 8); continue;
    }
    if (i % 2 === 0) buehnenlicht(s, 1 - anteil(b), i);
    yield* T[folge[i % folge.length]](1 - anteil(b)); yield* achtel(s, anteil(b) > .5 ? 4 : 2);
  }
}

// ── Mary: riesige Schwingen, Cute Phoenixe, knallpinke Muster; unter Druck kommen Mini und Magenta, dann Megu ──
/** Mary: Am Anfang eine Dame (ruhige, schöne Muster, eins nach dem anderen). Je enger es wird, desto brutaler (schneller, zwei Muster zugleich) und
    hinterhältiger: Herzen aus dem Rücken, von unten und von den Seiten, mit nur einem Augenblick Warnung. */
const TUECKE = {
  * unten(s, w) { const p = s.spieler, n = 4 + Math.round(3 * w), x0 = klemm(p.x, 110, B - 110); for (let i = 0; i < n; i++) s.warnungen.push({ x: klemm(x0 + (i - (n - 1) / 2) * 46, 14, B - 14), y: H - 16, rest: .7 }); yield .7; for (let r = 0; r < 3; r++) { for (let i = 0; i < n; i++) s.herz(klemm(x0 + (i - (n - 1) / 2) * 46, 14, B - 14), H + 8, 0, -(150 + 40 * w), { farbe: 'pink', gr: 2 + r % 2 }); s.melde('schussGegner'); yield .2; } },
  * seiten(s, w) { const y = klemm(s.spieler.y, 70, H - 50); for (const x of [16, B - 16]) for (const k of [-1, 0, 1]) s.warnungen.push({ x, y: y + k * 26, rest: .7 }); yield .7; for (let r = 0; r < 4; r++) { for (const l of [-1, 1]) for (const k of [-1, 0, 1]) s.herz(l < 0 ? -8 : B + 8, y + k * 26, -l * (165 + 45 * w), 0, { farbe: 'pink', gr: 2 }); s.melde('schussGegner'); yield .24; } },
  * peitsche(s, w, b) { for (let r = 0; r < 5 + Math.round(3 * w); r++) { const a = s.zuSpieler(b); for (let i = 0; i < 3; i++) s.strahl(b.x + (i - 1) * 26, b.y, a, 210 + 60 * w, { farbe: 'pink', gr: 1 + r % 3 }); s.melde('schussGegner'); yield .22; } },
};
function* mary(s, b) {
  const folge = ['schwingen', 'herzform', 'spirale', 'ringe', 'bluete'], tuecke = ['unten', 'peitsche', 'seiten'];
  for (let i = 0; ; i++) {
    const wut = 1 - anteil(b), hilfe = s.bosse.length > 1;
    if (s.gegner.filter(g => g.typ === 'phoenix').length < (hilfe ? 1 : wut > .5 ? 3 : 2)) { const l = s.zufall() < .5 ? -1 : 1; s.spawn('phoenix', { x: b.x + l * 70, y: b.y + 24, dir: 2 }); s.melde('phoenixRuf'); }
    yield* flug(b, klemm(s.zwischen(150, B - 150), 150, B - 150), s.zwischen(96, 122), 1.5 - .6 * wut);
    if (wut > .3) s.laufe(TUECKE[tuecke[i % 3]](s, wut, b));
    const m = folge[i % folge.length];
    yield* MUSTER[m](s, b, 'pink', hilfe ? { mal: 2, dauer: 1.8, arme: 3 } : { spirale: { arme: wut > .6 ? 6 : 5, takt: .15 }, herzform: { mal: wut > .6 ? 4 : 3, tempo: 84 }, ringe: { mal: wut > .6 ? 7 : 5, n: 18 } }[m]);
    yield (hilfe ? 1.8 : 1.3) - .9 * wut;
  }
}

export const BOSSE = {
  melissa: { name: 'Cute Meanie Melissa', blatt: 'arcade:moe-wars/melissa-flug', lp: 50, kreise: [[0, 2, 14], [-12, -3, 8], [12, -3, 8]], farben: ['#ff6666', '#c80000', '#780000'], herz: 'tiefrot', lauf: melissa, musik: 'theme_lunatic' },
  monami: { name: 'Cute Ditz Monami', blatt: 'arcade:moe-wars/monami-flug', lp: 58, kreise: [[0, 14, 11], [-24, -6, 14], [24, -6, 14]], farben: ['#feff66', '#ffdd00', '#c68206'], herz: 'gelb', lauf: monami, musik: 'theme_harpyformers' },
  mini: { name: 'Cute Annoyance Mini', blatt: 'arcade:moe-wars/mini-flug', lp: 68, kreise: [[0, 2, 14]], farben: ['#ffffff', '#e5edfa', '#89abdc'], herz: 'weiss', lauf: mini, musik: 'mini' },
  magenta: { name: 'Cute Nerd Magenta', blatt: 'arcade:moe-wars/magenta-flug', lp: 190, kreise: [[0, 3, 12], [-19, 0, 7], [19, 0, 7]], farben: ['#c98aff', '#7a2bd0', '#401a66'], herz: 'violett', lauf: magenta, musik: 'theme_dreamlanders' },
  monia: { name: 'Cool Rescuer Monia', blatt: 'arcade:moe-wars/monia-flug', ramme: 'arcade:moe-wars/monia-ramme', lp: 115, gibtAuf: .1, kreise: [[0, 0, 15]], farben: ['#b4cff8', '#4580f6', '#0351c9'], herz: 'blau', lauf: monia, musik: 'monia' },
  megu: { name: 'Cute Starlet Megu', blatt: 'arcade:moe-wars/megu-flug', lp: 300, kreise: [[0, 6, 11], [-17, -4, 9], [17, -4, 9]], farben: ['#b3f9cf', '#20ac37', '#167927'], herz: 'gruen', lauf: megu, musik: 'elana' },
  mary: { name: 'Cute Princess Mary', blatt: 'arcade:moe-wars/mary-flug', lp: 380, kreise: [[0, 18, 15], [0, 0, 15], [-20, 2, 15], [20, 2, 15], [-33, -12, 13], [33, -12, 13]], farben: ['#ffe469', '#ff8b1a', '#cc2b00'], herz: 'pink', lauf: mary, musik: 'mary',
    sprueche: [[.93, 'maske1'], [.8, 'maske2'], [.68, 'maske3'], [.52, 'maske4'], [.42, 'maske5'], [.24, 'maske6'], [.14, 'maske7'], [.05, 'maske8']] },
};

class Boss {
  constructor(s, id, o) {
    const T = BOSSE[id];
    Object.assign(this, { id, name: T.name, kreise: T.kreise, herz: T.herz, x: B / 2, y: -60, dir: 2, blick: 2, ziel: 2, dreh: 0, t: 0, blitz: 0, spur: 1, warte: 0, harmlos: true, unverwundbar: true, wach: false }, o);
    this.lpMax = this.lp = Math.round(T.lp * (this.gast ? .45 : 1)); this.lauf = T.lauf(s, this);
  }
  tick(s) {
    if (this.tanzt) { const k = s.achtel % 8; this.hopp = [k < 4 ? -1 : 1, -Math.round(3 * Math.sin(Math.PI * s.phase))]; }      // nur in der Anzeige: ihr Platz bleibt fest
    this.t += DT; this.blitz = Math.max(0, this.blitz - DT); this.spur += (anteil(this) - this.spur) * DT * 3;
    if (this.qualmt) s._qualm(this);
    if (this.geht != null) { this.ziel = this.geht; dreh(this); } else if (this.wach && !this.besiegt) { schaue(this, s.spieler.x - this.x, s.spieler.y - this.y); dreh(this); } else this.ziel = 2;      // im Kampf schaut sie zu Molinda
    wende(this, .06);
  }
  /** Kampf beginnt: verwundbar, gefährlich, Ablauf startet. */
  wecke() { this.wach = true; this.harmlos = this.unverwundbar = false; }
  /** Im Profil liegen beide Flügel hinter der Figur, also auch ihre Trefferkreise. */
  beruehrt(x, y, r) { const p = this.blick === 0 ? -1 : this.blick === 4 ? 1 : 0; return this.kreise.some(([dx, dy, q]) => (this.x + (p ? p * Math.abs(dx) : dx) - x) ** 2 + (this.y + dy - y) ** 2 < (q + r) ** 2); }
  treffer(s, n) {
    if (this.unverwundbar || this.besiegt) return;
    const vor = this.lp; this.lp = Math.max(0, this.lp - n); this.blitz = .09; s.melde('trefferBoss');
    for (const [g, id] of BOSSE[this.id].sprueche || []) if (vor > g * this.lpMax && this.lp <= g * this.lpMax && this.lp > 0) s.sprich(id);
    if (this.stoer) { const unten = this.lpMax * STOER_REST; if (this.lp <= unten) { this.lp = unten; this.genug = this.unverwundbar = true; } s.restLp[this.id] = this.lp; return; }      // Störflug: nie besiegt, aber es bleibt an ihr hängen
    if (this.lp <= (this.gast ? 0 : this.lpMax * (BOSSE[this.id].gibtAuf || 0))) {      // gibtAuf: Monia hört mit einem Rest auf, weil „immer gewinnen unfair wäre“
      this.besiegt = true; this.harmlos = this.unverwundbar = true; this.zielt = null; s.punkte += this.gast ? 2000 : 5000;
      s.melde('bossBesiegt', { id: this.id });
      if (this.gast) { this.weg = true; s.effekte.push({ art: 'puff', x: this.x, y: this.y, alter: 0, dauer: .45 }); for (let i = 0; i < 8; i++) s.effekte.push({ art: 'herz', farbe: this.herz, x: this.x + s.zwischen(-24, 24), y: this.y + s.zwischen(-20, 20), alter: -i * .06, dauer: .31 }); }
    }
  }
}
export const neuerBoss = (s, id, o = {}) => new Boss(s, id, o);
