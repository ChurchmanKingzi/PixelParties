// MOE WARS: Szenen der letzten Stufe. Eröffnung (Mini und Magenta), Hofstaat (Mary vor dem Kampf) und das Finale: Victory Phoenix Cannon, MOE Shield,
// Monami wird ein Cute Bird, der Fluch, Marys Sturz, Heimkehr. Gleiche Wünsche wie in ablauf.js; Licht, Feuer und Schild macht finale.js.
import { B, H, DT, richtung } from './spiel.js';
import { Finale, sanft, klemm01, SCHNABEL } from './finale.js';
import { musik, wendet, abgang, freieStelle } from './ablauf.js';
import { STUFEN } from './level.js';
import { SPRUECHE } from './story.js';

/** Mehrere Figuren gleichzeitig weich an ihre Plätze: wege = [[figur, x, y], …]. */
function* reise(dauer, wege, je) {
  const a = wege.map(([o]) => [o.x, o.y]);
  yield { ruhe: dauer, je: (t) => { const k = sanft(t / (dauer - .1)); wege.forEach(([o, x, y], i) => { o.x = a[i][0] + (x - a[i][0]) * k; o.y = a[i][1] + (y - a[i][1]) * k; }); if (je) je(t); } };
}
const gast = (s, id, x, y) => Object.assign(s.bosse.find(b => b.id === id && !b.weg) || s.boss(id, { gast: true, x, y }), { wach: false, besiegt: true, harmlos: true, unverwundbar: true });
const buehne = (s) => (s.finale = s.finale || new Finale(s));

/** Beginn der Stufe: die letzten beiden stellen sich in den Weg, Molinda blufft mit dem MOE Shield. */
export function* letzteHuerde(s) {
  const p = s.spieler, mi = gast(s, 'mini', -40, 70), ma = gast(s, 'magenta', B + 40, 70);
  yield* reise(1.8, [[p, B / 2, 214], [mi, 246, 96], [ma, 394, 100]]);
  yield { dialog: 'letzte_huerde' }; mi.geht = ma.geht = 6; s.melde('ramme'); yield { ruhe: .3 }; s.melde('abflug'); yield* reise(1, [[mi, 150, -60], [ma, 490, -60]]); s.bosse = []; s.kampfbeginn();
}

/** Vor dem Kampf: Mary dreht Molinda den Rücken zu und tröstet ihre Leute, dann stutzt sie Megu zurecht. Liefert Mary. */
export function* hofstaat(s, y) {
  const p = s.spieler, mi = gast(s, 'mini', 262, -214), ma = gast(s, 'magenta', 378, -214), b = s.boss('mary', { x: B / 2, y: -146 }), hoch = (t) => { for (const [i, o] of [mi, ma].entries()) o.hopp = [0, Math.round(Math.sin(t * 2.2 + i * 2) * 2)]; };
  // Die drei sind schon da: Molinda fliegt auf sie zu, sie kommen mit der Landschaft ins Bild (Spielgestalter 31.12.2026)
  yield musik(s, 'layn'); b.geht = 6; mi.geht = 1; ma.geht = 3; const px = p.x, py = p.y;
  yield { ruhe: 3.6, je: (t) => { const k = sanft(t / 3.5), alt = sanft((t - DT) / 3.5); s.fahrt = Math.max(1, Math.min(4, (k - alt) * 280 / DT / 23.5)); mi.y = ma.y = -214 + 280 * k; b.y = -146 + 280 * k; const q = sanft(t / 1.6); p.x = px + (B / 2 - px) * q; p.y = py + (226 - py) * q; hoch(t); } };
  s.fahrt = 1; mi.geht = ma.geht = null; yield { ruhe: .5 };
  yield { dialog: 'troestet' }; yield { ruhe: .35 }; b.geht = 2; yield { ruhe: .8 }; b.geht = null; yield { dialog: 'vor_mary' };
  const me = gast(s, 'megu', 60, -50); me.geht = 1; yield* reise(1.3, [[me, 184, 34], [b, B / 2, y]]);      // schräg von oben, und auch danach schaut sie schräg zu Mary (Spielgestalter 31.12.2026: Von der Seite ist sie am schwächsten)
  me.geht = null; yield { dialog: 'degradiert' };
  me.geht = 5; mi.geht = 5; ma.geht = 7; yield { ruhe: .35 }; s.melde('abflug'); yield* reise(1.1, [[me, 60, -60], [mi, 120, -60], [ma, 520, -60]]); s.bosse = [b];
  yield { dialog: 'abdanken' }; return b;
}

/** Heimflug: noch einmal durch alle Gebiete, von hinten nach vorn (Spielgestalter 31.12.2026: „das Spiel Revue passieren lassen“). In jedem kommt vorbei, wer dort
    das Sagen hatte. Molinda und Monami schauen die ganze Zeit in Flugrichtung. */
const REVUE = [['gruen', 'megu', 150], ['lila', 'magenta', 480], ['blau', 'monia', 170], ['weiss', 'mini', 470], ['gelb', null, 0], ['rot', 'melissa', 165]], REVUE_ZEIT = 4.8;
/** Monia ist längst tief gefallen: winzig und halb durchsichtig weit unten, wo gerade keine nahe Insel davorliegt. */
function tiefUnten(s) {
  let best = [150, 150], weit = -1e9;
  for (let x = 70; x <= 230; x += 20) for (let y = 128; y <= 168; y += 20) { const d = Math.min(150, ...[1, 2, 3, 4].flatMap(t => s.inseln.map(i => Math.hypot(i.x - x, i.y + i.tempo * 3.2 * t - y - t * 16)))); if (d > weit) { weit = d; best = [x, y]; } }
  return best;
}
function* rueckflug(s, f) {
  const p = s.spieler, schar = []; s.mischDauer = 1.3; p.geht = 6;
  for (const [thema, id, x] of REVUE) {
    s.wechsle(thema); f.ort = { text: STUFEN.find(q => q.farbe === thema).name, t: 0 };
    const o = id && id !== 'melissa' ? gast(s, id, x, -60) : null, da = [];      // Melissa liegt am Boden: Von ihr steigt nur eine Verwünschung auf
    let sagt = false;
    if (o) o.ruheblick = 2;
    if (id === 'magenta' || id === 'mini') for (let i = 0; i < 6; i++) { const g = s.spawn(id === 'mini' ? 'katze' : ['hase', 'katze', 'hund'][i % 3], { x: -99, y: -99, dir: 2 }); g.faellt = false; g.harmlos = true; g.kreis = { x, y: -60, rx: 58, ry: 30, a: i / 6 * Math.PI * 2, v: 1.1 }; da.push(g); }
    if (id === 'megu') s.scheinwerfer([{ x, y: -112, r: 46, vy: 104 }], 3.8);      // zieht genau mit ihr mit
    if (id === 'monia') { [o.x, o.y] = tiefUnten(s); Object.assign(o, { aus: true, stuerzt: true, tief: true, blick: 2, mal: .64, deckung: .7 }); }
    if (!id) for (let i = 0; i < 7; i++) { const g = s.spawn('vogel', { x: -99, y: H + 40, dir: 6 }); g.harmlos = true; g.faellt = false; g.formation = [(i - 3) * 44, Math.abs(i - 3) * 15]; schar.push(g); }
    if (!id) s.melde('vogel');
    yield { ruhe: REVUE_ZEIT, je: (t) => {
      s.fahrt += (3.2 - s.fahrt) * DT * 2; p.x += (B / 2 - p.x) * DT * 2; p.y += (224 - p.y) * DT * 2;
      if (!sagt && t > (id ? 1.3 : 1.6)) { sagt = true; if (id === 'monia' || id === 'melissa') { f.blase = { text: SPRUECHE['revue_' + id].text, x, y: H - 22, t: 0, dauer: 3.3, steigt: id === 'melissa' }; s.melde(id === 'melissa' ? 'fluchtief' : 'bluete'); } else s.sprich('revue_' + (id || 'monami')); }
      if (id === 'monia') { o.y += 16 * DT; o.x += Math.sin(t * 1.3) * 5 * DT; o.mal = .64 - t * .025; if (f.blase) { f.blase.x = o.x; f.blase.y = o.y - 15; } if (Math.floor(t * 4) !== Math.floor((t - DT) * 4)) s.rauch(o.x + 3, o.y - 9, 5, -14, 1.6, .45, true); }
      else if (o) { o.y = -60 + Math.max(0, t - .5) * 104; o.geht = o.y < p.y - 30 ? (o.x < p.x ? 1 : 3) : (o.x < p.x ? 7 : 5); for (const g of da) { g.kreis.x = o.x; g.kreis.y = o.y + 4; } }
      for (const g of schar) { const hin = thema === 'gelb' ? 86 + Math.max(0, 1.4 - t) * 170 : 86 - t * 150; g.x = p.x + 20 + g.formation[0]; g.y = p.y - 150 + hin + g.formation[1] + Math.sin(t * 3 + g.formation[0]) * 3; g.dir = 6; }
    } };
    f.blase = null; if (o) s.bosse = s.bosse.filter(q => q !== o); for (const g of da) g.weg = true; if (thema === 'rot') for (const g of schar) g.weg = true;
  }
  s.spruch = null; f.ort = null; p.geht = null;
}

/** Nach dem Kampf. */
export function* finale(s, b) {
  const f = buehne(s), p = s.spieler; if (!s.helferin) s.holeHelferin(); const m = s.helferin;
  // Ihre Leute flüchten aus dem Bild; Mary bebt vor Wut
  const rest = s.bosse.filter(o => o !== b); for (const o of rest) { Object.assign(o, { wach: false, besiegt: true, harmlos: true, unverwundbar: true, geht: 6 }); }
  let n = 0; f.balkenZiel = 1; b.geht = 2; if (rest.length) s.melde('abflug');
  yield* reise(1.8, [[p, B / 2, 228], [b, B / 2, 78], ...rest.map(o => [o, o.x < B / 2 ? -70 : B + 70, -40])], () => { if (++n % 9 === 0) { s.bluehen(b.x + s.zwischen(-34, 34), b.y + s.zwischen(-24, 34), 'pink'); s.melde('bluete'); } b.hopp = [Math.round(Math.sin(n * 1.9)), 0]; });
  s.bosse = [b]; yield { dialog: 'nach_mary' };

  // ── Victory Phoenix Cannon ──
  yield musik(s, 'mary'); m.frei = true; m.geht = 6; b.hopp = null; f.farbe = '#0a081a'; f.nachtZiel = 1; f.laden = { x: b.x, y: 0, k: 0 }; s.melde('aufladen');
  const m0 = [m.x, m.y];
  yield { ruhe: 3, je: (t) => { const k = sanft(t / 2.8); b.y = 78 - 24 * k; b.hopp = [Math.round(Math.sin(t * 60) * 2 * k), 0]; f.laden.y = b.y + 34; f.laden.k = k; m.x = m0[0] + (B / 2 + 74 - m0[0]) * k; m.y = m0[1] + (224 - m0[1]) * k; } };
  f.blitz = 1; f.beben = 6; f.laden = null; b.hopp = null; f.phoenix = { x: B / 2, y: b.y + 34 - SCHNABEL, art: 'flug', t: 0, ab: b.y + 20 };      // er schlüpft aus der Glut in Marys Händen, zuletzt lodert seine Flammenfahne auf
  s.melde('phoenixGross'); s.fahrt = 5;
  yield { ruhe: 1.5, je: (t) => { const k = sanft(t / 1.1); f.phoenix.y = 88 + 28 * k - SCHNABEL; f.phoenix.ab = t < .5 ? 74 - 40 * t : 54 - (t - .5) * 420; b.y = 54 - 14 * k; f.beben = Math.max(f.beben, 2.4); } };
  f.phoenix.ab = null; const y0 = f.phoenix.y; yield { ruhe: 1.3, je: (t) => { f.phoenix.y = y0 + Math.sin(t * 2.4) * 5; f.beben = Math.max(f.beben, 1.6); } };
  yield { dialog: 'schild' };                          // „MOE Shield. ♥“ – „'Kay! ♥“
  const m1 = [m.x, m.y], y1 = f.phoenix.y; f.schild = { x: B / 2, y: 158, halb: 150, k: 0, t: 0, wellen: [] };
  p.frei = true; yield* reise(.8, [[p, B / 2, 262]], (t) => { const k = sanft(t / .5); m.x = m1[0] + (B / 2 - m1[0]) * k; m.y = m1[1] + (197 - m1[1]) * k; f.phoenix.y = y1 + 8 * k; });
  s.melde('schildAuf'); yield { ruhe: .75, je: (t) => { f.schild.k = sanft(t / .45); } }; f.schild.k = 1;
  const y2 = f.phoenix.y, ziel = f.schild.y - SCHNABEL + 4; s.fahrt = 9; s.melde('sturzflug'); yield { ruhe: .42, je: (t) => { f.phoenix.y = y2 + (ziel - y2) * klemm01(t / .4) ** 2.2; f.beben = Math.max(f.beben, 3); } };
  s.fahrt = 1; f.zerschelle(2.7); s.melde('zerschellt');
  yield { ruhe: 3.4, je: (t) => { m.y = 197 + Math.sin(t * 40) * Math.max(0, 2.2 - t); if (t > 2.4) f.nachtZiel = 0; } }; f.phoenix = null;
  yield { ruhe: .9, je: (t) => { f.schild.k = 1 - sanft(t / .8); if (Math.random() < .5) f.neu({ art: 'herzchen', x: B / 2 + (Math.random() * 2 - 1) * 150 * f.schild.k, y: 168 + Math.random() * 20, vx: 0, vy: -26, leben: 1 }); } }; f.schild = null;

  // ── Mary ist am Ende ihrer Kräfte ──
  b.gestalt = 'keucht'; s.melde('keucht'); m.geht = null; yield* reise(1, [[b, B / 2, 84], [m, B / 2 + 66, 216], [p, B / 2, 228]]); p.frei = false; f.zoom = { n: 2, x: b.x, y: b.y }; yield musik(s, 'theme_loyals'); yield { ruhe: 1.7 }; f.zoom = null; yield { dialog: 'keucht' }; yield musik(s, 'mary');
  // ── Barrage auf Monami ──
  b.gestalt = null; b.geht = 1; m.geht = null; let voll = 0; const mx = m.x, my = m.y;
  const salve = (t) => {
    if (voll < 1) for (let i = 0; i < 2; i++) { const a = Math.atan2(m.y - b.y, m.x - b.x) + s.zwischen(-.5, .5); s.strahl(b.x + s.zwischen(-30, 30), b.y + s.zwischen(-14, 20), a, s.zwischen(230, 380), { farbe: 'pink', gr: Math.floor(s.zwischen(1, 4.9)), barrage: true }); }
    if (++n % 4 === 0) s.melde('schussGegner', { x: b.x });
    for (const h of s.feind) if (h.barrage) { const a = Math.atan2(m.y - h.y, m.x - h.x), v = Math.hypot(h.vx, h.vy); h.vx += (Math.cos(a) * v - h.vx) * DT * 7; h.vy += (Math.sin(a) * v - h.vy) * DT * 7; if (Math.hypot(h.x - m.x, h.y - m.y) < 15) { h.weg = true; s.bluehen(h.x + s.zwischen(-8, 8), h.y + s.zwischen(-8, 8), 'pink'); if (n % 5 === 0) s.melde('verletzt', { x: m.x }); } }
    m.x = mx + Math.sin(t * 47) * 3; m.y = my + Math.sin(t * 39) * 2; b.hopp = [Math.round(Math.sin(t * 70)), Math.round(Math.sin(t * 53))]; f.beben = Math.max(f.beben, 1.4);
  };
  yield { ruhe: 2.8, je: salve }; yield { musik: null }; f.verwandle(m.x, m.y - 2, () => { m.verwandelt = true; s.melde('verwandelt', { x: m.x }); }); voll = 1;
  yield { ruhe: 1.3, je: () => { for (const h of s.feind) if (h.barrage) { h.weg = true; s.bluehen(h.x, h.y, 'pink'); } } }; b.hopp = null; b.geht = null;
  yield { dialog: 'zwitscher' }; m.geht = 6; s.melde('vogel', { x: m.x }); const kreis = (t) => { const a = Math.PI / 2 - t * 2.6; const zx = b.x + Math.cos(a) * 62, zy = b.y + 4 + Math.sin(a) * 26; m.geht = richtung(zx - m.x, zy - m.y); m.x += (zx - m.x) * DT * 5; m.y += (zy - m.y) * DT * 5; };
  yield { ruhe: 2.6, je: kreis }; m.geht = null; yield* reise(.4, [[m, b.x + 58, b.y + 6]]); yield { dialog: 'mein_fan' };

  // ── Forbidden Curse of Aging ──
  f.farbe = '#0a081a'; f.nachtZiel = .9; yield { musik: 'theme_doomclock' }; yield { ruhe: .9 }; yield { dialog: 'warnung' };
  f.schaedel = { x: B / 2, y: 176, k: 0, t: 0 }; s.melde('fluch');
  yield { ruhe: 1.7, je: (t) => { f.schaedel.k = sanft(t / 1.4); f.schaedel.y = 186 - 34 * f.schaedel.k; f.beben = Math.max(f.beben, 1.5); if (Math.random() < .5) f.staub(B / 2 + (Math.random() * 2 - 1) * 50, f.schaedel.y + 30, 1); } };
  yield { ruhe: .55, je: (t) => { const k = klemm01(t / .5) ** 2; f.schaedel.y = 152 + (b.y + 4 - 152) * k; f.schaedel.k = 1 - .35 * k; } };
  f.blitz = .8; f.beben = 7; b.gestalt = 'altert'; b.wandel = 0; b.t = 0; s.melde('altert'); f.zoom = { n: 3, x: b.x, y: b.y + 2 };      // Nahaufnahme
  yield { ruhe: 4.8, je: (t) => { f.schaedel.k = Math.max(0, .65 - t * .6); b.wandel = klemm01((t - .25) / 3.6); if (Math.random() < .55) f.staub(b.x + (Math.random() * 2 - 1) * 40, b.y + (Math.random() * 2 - 1) * 26, 1); } };
  f.schaedel = null; f.zoom = null; f.nacht = f.nachtZiel = 0; f.blitz = .5; b.gestalt = 'alt';

  // ── Alle starren sie an ──
  const mi = gast(s, 'mini', -50, 120), ma = gast(s, 'magenta', B + 50, 120), me = gast(s, 'megu', 110, -50); me.geht = 1; yield { musik: null };
  yield* reise(1.6, [[mi, 168, 128], [ma, 456, 140], [me, 230, 42], [m, b.x + 76, b.y + 30]]); mi.geht = richtung(b.x - mi.x, b.y - mi.y); ma.geht = richtung(b.x - ma.x, b.y - ma.y); yield { ruhe: .9 }; mi.geht = ma.geht = me.geht = null;
  yield { dialog: 'entgeistert' }; s.melde('kreischt'); mi.geht = 5; ma.geht = 7; yield { ruhe: .3 }; s.melde('abflug'); yield* reise(1.1, [[mi, 20, -70], [ma, B - 20, -70]]); s.bosse = s.bosse.filter(o => o !== mi && o !== ma);
  yield { dialog: 'grossmama' }; yield* wendet(me, 0, -1); yield* abgang(s, me, -20, -90, 1.2); yield { dialog: 'nie_mehr' };

  // ── Das Gesetz des Niedlicheren: Ohne Niedlichkeit keine Flügel ──
  b.gestalt = 'kahl'; b.wandel = 0; b.geht = 2; s.melde('federn'); f.zoom = { n: 2, x: b.x, y: b.y + 6 }; yield { ruhe: 2, je: (t) => { b.wandel = klemm01(t / 1.6); if (t < 1.7 && ++n % 2 === 0) f.federn(b.x, b.y, 1); } };
  yield { ruhe: .8 }; yield { dialog: 'oh_oh' }; f.zoom = null;       // ein Augenblick Stille, dann greift die Schwerkraft
  b.gestalt = 'stuerzt'; b.stuerzt = true; b.mal = 1; s.melde('absturz', { x: b.x }); const [zx, zy] = freieStelle(s, b, 5.5), x0 = b.x, yy = b.y; let feder = 0;
  yield { ruhe: 5.5, je: (t) => { const k = klemm01(t / 5.5), w = sanft(k), q = b.mal = 1 / (1 + 6 * k ** 2.1); b.tief = b.tief || q < .4 || (q < .85 && s.inseln.every(i => Math.hypot(i.x - b.x, i.y - b.y) > 135)); b.deckung = 1 - .8 * Math.max(0, (k - .15) / .85); b.x = x0 + (zx - x0) * w + Math.sin(t * 2.4) * 16 * q; b.y = yy + (zy - yy) * w; if ((feder -= DT) < 0 && q > .3) { feder = .16; f.federn(b.x, b.y, 1, 14 * q); } } };
  s.effekte.push({ art: 'puff', x: b.x, y: b.y, alter: 0, dauer: .7, mal: .3, tief: true }); s.bosse = []; s.melde('aufprallFern'); yield { ruhe: 1 };
  m.geht = null; yield* reise(.9, [[m, B / 2 + 62, 220]]); f.verwandle(m.x, m.y, () => { m.verwandelt = false; s.melde('zurueck', { x: m.x }); }); yield { ruhe: 1.3 }; yield { dialog: 'gesetz' };

  // ── Heimkehr ──
  m.frei = false; m.geht = null; s.rede(null);         // beide schauen in Flugrichtung, bis sie zu Hause sind
  yield musik(s, 'theme_cute'); s.melde('ramme'); yield* rueckflug(s, f); s.fahrt = 4; s.wechsle('titel'); yield { ruhe: 2.8, je: (t) => { s.fahrt = Math.max(1, Math.min(4, 4 - (t - 1.6) * 3)); } }; s.fahrt = 1; s.mischDauer = null;
  const typen = ['katze', 'hund', 'hase', 'katze', 'vogel', 'hase'], da = Array.from({ length: 16 }, (_, i) => { const g = s.spawn(typen[i % 6], { x: -99, y: -99, dir: 2 }); g.faellt = false; g.harmlos = true; g.kreis = { x: B / 2, y: 196, rx: 375, ry: 220, a: i / 16 * Math.PI * 2, v: .42 }; return g; }); s.melde('katzen');
  yield { ruhe: 2.4, je: (t) => { const k = sanft(t / 2.2); p.x += (B / 2 - p.x) * DT * 3; p.y += (200 - p.y) * DT * 3; for (const g of da) { g.kreis.x = p.x + 20; g.kreis.y = p.y - 8; g.kreis.rx = 375 - 185 * k; g.kreis.ry = 220 - 116 * k; } } };
  yield { dialog: 'daheim' }; s.melde('fanPlatzt'); let z = 0;
  // Schlussbild (finale-bild.js, `endkarte`): großes Herz, Strahlenkranz, die Lettern fallen nacheinander, beide schauen zum Betrachter
  yield musik(s, 'win'); m.frei = true; p.geht = m.geht = 2; yield* reise(.9, [[p, B / 2 - 26, 196], [m, B / 2 + 44, 200]]); f.ende = { t: 0 };
  yield { ruhe: 8.5, je: (t) => {
    if (t > .2 && t < 1.6 && ++z % 13 === 0) s.melde('kanone'); else if (t > 1.7) { if (++z % 3 === 0) f.neu({ art: z % 2 ? 'herzchen' : 'gold', x: Math.random() * B, y: -4, vx: 0, vy: 40 + Math.random() * 40, leben: 6, gr: 2, ph: Math.random() * 6 }); if (z % 70 === 0) s.melde('bluete'); }
  } };
  f.ende.aus = true; f.balkenZiel = 0; yield { ruhe: .5 };
}
