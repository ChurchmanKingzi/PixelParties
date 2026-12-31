// MOE WARS: die „Cute“-Gegner. Verhalten als Generatoren: `yield n` wartet n Sekunden, `yield 0` ein Bild. Zahlen zum Austarieren stehen in TYPEN.
// `s.haerte` (0–6, fest je Stufe, level.js) macht die Fans auf den Etappen vor den Bossen schießfreudiger; in Bosskämpfen ist sie 0.
import { B, H, DT, EINHEIT, richtung, klemm } from './spiel.js';

/** Einen Ablauf einen Takt weiterdrehen (auch Bosse nutzen das). */
export function dreh(o) { o.warte = (o.warte || 0) - DT; if (o.warte > 0) return; const r = o.lauf.next(); if (r.done) { o.fertig = true; o.lauf = (function* () { for (;;) yield 1; })(); o.warte = 0; return; } o.warte = r.value ? o.warte + r.value : 0; }

const vorwaerts = (g) => { g.x += g.vx * DT; g.y += g.vy * DT; };
const kurs = (g, d, v) => { g.dir = d; g.vx = EINHEIT[d][0] * v; g.vy = EINHEIT[d][1] * v; };
const imBild = (g, r = 0) => g.x > r && g.x < B - r && g.y > r && g.y < H - r;

// Cute Cat: gerade durchs Bild; steht Molinda in ihrer Flugrichtung, schießt sie geradeaus.
// Die stärkeren Farben (Mini): rot = schnell, gold = zusätzlich in vier Richtungen, nacht = beides, acht Richtungen.
function katzeTick(s, g) {
  const T = TYPEN[g.typ], p = s.spieler, [dx, dy] = EINHEIT[g.dir];
  vorwaerts(g); g.pause -= DT;
  if (g.pause > 0 || !imBild(g, 4) || p.tot) return;
  if (T.rundum) {
    g.pause = T.takt * (s.haerte > 3 ? .8 : 1);
    for (let d = 0; d < 8; d += 8 / T.rundum) s.herz(g.x, g.y, EINHEIT[d][0] * 115, EINHEIT[d][1] * 115, { farbe: T.farbe, gr: 2 });
    s.melde('schussKatze', { x: g.x }); return;
  }
  // ab Härte 2 schießt sie auch ungefragt geradeaus, ab 3 im Dreierfächer, darunter zwei Herzen hintereinander
  const h = s.haerte, feuer = () => {
    g.pause = T.takt * (h > 4 ? .8 : 1); g.frei = 2.8 - h * .25; const a = Math.atan2(dy, dx);
    for (const w of h > 2 ? [-.2, 0, .2] : [0]) s.strahl(g.x + dx * 10, g.y + dy * 10, a + w, h > 2 ? 120 : 190, { farbe: T.farbe, gr: 2 });
    if (h === 1 || h === 2) s.herz(g.x + dx * 2, g.y + dy * 2, dx * 150, dy * 150, { farbe: T.farbe, gr: 2 });
    s.melde('schussKatze', { x: g.x });
  };
  if (h > 1 && (g.frei = (g.frei ?? s.zwischen(.5, 1.8)) - DT) <= 0) { feuer(); return; }
  const lx = p.x - g.x, ly = p.y - g.y, vor = lx * dx + ly * dy, quer = Math.abs(lx * dy - ly * dx);
  if (vor > 10 && quer < 13 + h * 2) feuer();
}

// Cute Dog: ein paar Schritte fliegen, stehen, 3× gerade + 3× schräg in vier Richtungen, dann neu auf Molinda ausrichten.
function* hund(s, g) {
  let d = g.dir;
  for (let runde = 0; ; runde++) {
    kurs(g, d, 88);
    for (let t = 0; t < (runde ? 1.15 : 1.0); t += DT) { vorwaerts(g); if (runde || imBild(g, 30)) { g.x = klemm(g.x, 24, B - 24); g.y = klemm(g.y, 30, H - 26); } yield 0; }
    g.vx = g.vy = 0; g.steht = true; yield .35;
    const h = s.haerte, salven = 3 + (h > 1 ? 1 : 0) + (h > 4 ? 1 : 0);
    for (const start of [0, 1]) for (let k = 0; k < salven; k++) {
      const voll = h > 3 && k === salven - 1;                  // ab Härte 4 endet jede Folge mit einem Stern in alle acht Richtungen
      for (let r = voll ? 0 : start; r < 8; r += voll ? 1 : 2) s.herz(g.x + EINHEIT[r][0] * 8, g.y + EINHEIT[r][1] * 8, EINHEIT[r][0] * 125, EINHEIT[r][1] * 125, { farbe: 'gelb', gr: 2 });
      s.melde('schussHund', { x: g.x }); yield k < salven - 1 ? (h > 1 ? .25 : .32) : .55;
    }
    g.steht = false;
    d = richtung(s.spieler.x - g.x, s.spieler.y - g.y); g.dir = d; yield .25;
  }
}

// Cute Bunny: fällt ins Bild, bleibt am „Einschlagsort“, Schnellfeuer mit kurzer Reichweite (auch wenn Molinda weit weg ist).
function* hase(s, g) {
  g.vy = 40; g.dir = 2;
  while (g.y < g.zielY) { g.vy = Math.min(420, g.vy + 640 * DT); g.y += g.vy * DT; yield 0; }
  g.y = g.zielY; g.vy = 0; g.faellt = false; g.gelandet = s.zeit;
  s.effekte.push({ art: 'einschlag', x: g.x, y: g.y + 8, alter: 0, dauer: .4 }); s.melde('einschlag', { x: g.x }); yield .5;
  for (;;) {
    const h = s.haerte;
    for (let k = 0; k < 9 + h * 2; k++) {
      const w = s.zuSpieler(g) + s.zwischen(-.16, .16); g.dir = richtung(Math.cos(w), Math.sin(w));
      s.strahl(g.x + Math.cos(w) * 9, g.y + Math.sin(w) * 9, w, 170, { farbe: 'lila', gr: 1, leben: .62 + h * .05, verblueht: true });
      s.melde('schussHase', { x: g.x }); yield .12;
    }
    yield h > 2 ? .5 : .7;
  }
}

// Cute Phoenix: Zickzack, zieht Flammen nach, wirft Feuerherzen, die nach einer Strecke aufglimmen und detonieren.
function* phoenix(s, g) {
  let seite = s.zufall() < .5 ? 1 : -1;
  for (;;) {
    const ziel = s.zuSpieler(g), d = richtung(Math.cos(ziel), Math.sin(ziel));
    for (let z = 0; z < 4; z++) {
      let r = (d + seite + 8) % 8; seite = -seite;
      if ((g.y < 45 && EINHEIT[r][1] < 0) || (g.y > H - 60 && EINHEIT[r][1] > 0) || (g.x < 50 && EINHEIT[r][0] < 0) || (g.x > B - 50 && EINHEIT[r][0] > 0)) r = (r + 4) % 8;
      kurs(g, r, 135);
      for (let t = 0; t < .5; t += DT) {
        vorwaerts(g); g.spur = (g.spur || 0) - DT;
        if (g.spur <= 0 && imBild(g)) { g.spur = .1; s.flamme(g.x - EINHEIT[r][0] * 14, g.y - EINHEIT[r][1] * 14, 1.7); }
        yield 0;
      }
    }
    if (imBild(g, 10)) {
      const a = s.zuSpieler(g);
      for (const w of s.haerte > 4 ? [-.45, 0, .45] : [-.3, .3]) s.strahl(g.x, g.y, a + w, 135, { farbe: 'feuer', gr: 4, art: 'zuender', strecke: s.zwischen(110, 170), leben: 9 });
      s.melde('phoenix', { x: g.x });
    }
    yield .3;
  }
}

// Superfan: steht auf einer fliegenden Insel und zieht mit ihr mit; wirft Molinda schlängelnde Herzen zu. Besiegt platzt er vor Liebe: Herzen in alle
// Richtungen, die auch Gegner und Bosse treffen (`neutral`, siehe Spiel._treffer).
function* fan(s, g) {
  yield s.zwischen(.6, 1.6);
  for (;;) {
    const n = 3 + (s.haerte > 1 ? 1 : 0) + (s.haerte > 3 ? 1 : 0);
    if (imBild(g, 6)) for (let k = 0; k < n; k++) {
      const w = s.zuSpieler(g) + (k - (n - 1) / 2) * .2;
      s.strahl(g.x, g.y - 8, w, 118, { farbe: 'pink', gr: 3, quer: [-Math.sin(w), Math.cos(w), 9, 6, k * 2] }); s.melde('schussFan', { x: g.x }); yield .2;
    }
    yield 1.9;
  }
}
function fanPlatzt(s, g) {
  for (let i = 0; i < 16; i++) s.strahl(g.x, g.y, i / 16 * Math.PI * 2, 165, { gr: 4, neutral: true, farbe: BUNT[i % BUNT.length], leben: 5 });
  for (let i = 0; i < 12; i++) s.strahl(g.x, g.y, (i + .5) / 12 * Math.PI * 2, 105, { gr: 3, neutral: true, farbe: BUNT[(i + 2) % BUNT.length], leben: 5 });
  s.effekte.push({ art: 'punkte', text: '+' + TYPEN.fan.punkte, x: g.x, y: g.y - 26, alter: 0, dauer: 1.1 }); s.melde('fanPlatzt', { x: g.x });
}
const BUNT = ['molinda', 'gold', 'gruen', 'blau', 'violett'];

/** Ab Härte 2 lässt ein Vogel im Vorbeiflug ein langsames Herz auf Molinda fallen, ab 5 zwei. */
function vogelWurf(s, g) {
  if (s.haerte < 2 || (g.wuerfe ?? 0) >= (s.haerte > 4 ? 2 : 1) || !imBild(g, 30)) return;
  g.wurf = (g.wurf ?? s.zwischen(.1, .8)) - DT; if (g.wurf > 0) return;
  g.wurf = .45; g.wuerfe = (g.wuerfe ?? 0) + 1; s.strahl(g.x, g.y, s.zuSpieler(g) + s.zwischen(-.15, .15), 112, { farbe: 'blau', gr: 2 }); s.melde('schussGegner', { x: g.x });
}

const ablauf = (s, g) => dreh(g);
export const TYPEN = {
  katze: { blatt: 'cute-cat-flug', lp: 1, r: 10, tempo: 78, takt: .85, farbe: 'rosa', punkte: 100, tick: katzeTick },
  katzeRot: { blatt: 'cute-cat-rot', lp: 1, r: 10, tempo: 165, takt: .5, farbe: 'tiefrot', punkte: 200, tick: katzeTick },
  katzeGold: { blatt: 'cute-cat-gold', lp: 3, r: 10, tempo: 72, takt: 1.35, rundum: 4, farbe: 'gold', punkte: 250, tick: katzeTick },
  katzeNacht: { blatt: 'cute-cat-nacht', lp: 5, r: 10, tempo: 120, takt: 1.35, rundum: 8, farbe: 'violett', punkte: 400, tick: katzeTick },
  hund: { blatt: 'cute-dog-flug', lp: 1, r: 12, farbe: 'gelb', punkte: 200, lauf: hund, tick: ablauf },
  hase: { blatt: 'cute-bunny-flug', lp: 1, r: 11, farbe: 'lila', punkte: 150, lauf: hase, tick: ablauf },
  vogel: { blatt: 'cute-bird-flug', lp: 1, r: 8, tempo: 400, farbe: 'weiss', punkte: 150, tick: (s, g) => { if (g.halt > 0) { g.halt -= DT; if (g.tanz) g.tanz(s, g); return; } vorwaerts(g); vogelWurf(s, g); } },
  fan: { blatt: 'creature:super-fan', lp: 3, r: 11, farbe: 'pink', punkte: 1000, lauf: fan, tod: fanPlatzt, tick: ablauf },
  phoenix: { blatt: 'cute-phoenix-flug', lp: 6, r: 14, farbe: 'feuer', punkte: 500, lauf: phoenix, tick: ablauf },
};
for (const T of Object.values(TYPEN)) {
  const tick = T.tick;
  T.tick = (s, g) => {
    g.t += DT; g.blitz = Math.max(0, (g.blitz || 0) - DT);
    if (g.insel) { g.x = g.insel.x + g.platz[0]; g.y = g.insel.y + g.platz[1]; if (g.flieht) { g.harmlos = true; return; } }      // er kann ja nicht wegfliegen
    if (g.flieht) { if (!g.flucht) { g.flucht = true; kurs(g, g.x < B / 2 ? 5 : 7, 300); g.harmlos = true; } vorwaerts(g); return; }
    tick(s, g);
  };
}

let _nr = 0;
/** o: x, y, dir (0–7) oder winkel (Vogel: freier Kurs), zielY (Hase) … */
export function neuerGegner(s, typ, o) {
  const T = TYPEN[typ], g = { id: ++_nr, typ, lp: T.lp, r: T.r, t: s.zufall() * 2, pause: .2, dir: 2, vx: 0, vy: 0, ...o };
  if (T.tempo) { const v = (o.tempo || T.tempo); if (o.winkel != null) { g.vx = Math.cos(o.winkel) * v; g.vy = Math.sin(o.winkel) * v; g.dir = richtung(g.vx, g.vy); } else kurs(g, g.dir, v); }
  if (T.lauf) g.lauf = T.lauf(s, g);
  if (typ === 'hase') g.faellt = true;
  return g;
}
