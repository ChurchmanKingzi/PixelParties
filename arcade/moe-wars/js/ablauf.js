// MOE WARS: der rote Faden als Generator. Er gibt Wünsche an die Anzeige heraus und bekommt die Antwort zurück:
//   zahl            → so viele Sekunden weiterspielen          { bis: fn }     → weiterspielen, bis fn() wahr ist
//   { ruhe: s }     → Zwischenszene: Kulisse läuft, Steuerung nicht (je = Aufruf je Bild)
//   { dialog: id }  → Szene aus story.js                       { titel, unter } → Einblendung, blockiert nicht
//   { vorspann: true } → der Vorspann vor Stufe 1 (vorspann.js)
//   { abschluss: true } → Mary ist besiegt, das Spiel ist durchgespielt (Belohnung in Pixel Parties)
//   { geschafft: n } → Stufe n (ab 0) besiegt, die nächste wird frei
//   { wahl: [ids], stufe, alt } → Verbesserung der Stufe wählen, Antwort = id        { stand }       → Speicherpunkt am Stufenanfang     { sieg: true } → Abspann
import { B, H, DT, richtung } from './spiel.js';
import { STUFEN } from './level.js';
import { BOSSE } from './bosse.js';
import { POOLS } from './upgrades.js';
import { letzteHuerde, hofstaat, finale } from './schluss.js';

/** Tempo der Musikstücke, auf deren Schlag etwas passiert (Schleifen beginnen auf Schlag 1). theme_cute hat 168, gezählt wird halb so schnell. */
const BPM = { theme_cute: 84, elana: 94, mary: 156 };      // elana gemessen: 94 in jedem Abschnitt, die Schleife ist genau 160 Schläge lang
export const musik = (s, id) => { s.bpm = BPM[id] || 120; return { musik: id }; };

function* auftritt(s, id, y, szene, gesehen) {
  // Ab hier läuft die Szene, gesteuert wird nicht mehr (Spielgestalter 31.12.2026). Was noch an Beute liegt, fliegt Molinda zu, damit nichts verloren geht.
  s.raeume(); yield { musik: null }; const p = s.spieler;
  yield { ruhe: 1.6, je: (t) => { for (const q of s.beute) { const k = Math.min(1, t / 1.1) ** 2 * .3; q.x += (p.x - q.x) * k; q.y += (p.y - q.y) * k; } } };
  const reden = !gesehen.has(szene); let b;
  if (id === 'mary' && reden) b = yield* hofstaat(s, y);
  else { b = s.boss(id); const y0 = b.y; yield { ruhe: 1.5, je: (t) => { b.y = y0 + (y - y0) * (1 - (1 - Math.min(1, t / 1.4)) ** 3); } }; if (reden) yield { dialog: szene }; }
  if (id === 'mini') { s.sperreBomben(true); yield { ruhe: 1.5 }; if (reden) yield { dialog: 'sperre' }; }      // Marys Zauber: In diesem Kampf gibt es keine MOE Bombs
  yield musik(s, BOSSE[id].musik);
  yield { titel: b.name, unter: null, boss: true }; s.kampfbeginn(); b.wecke();
  return b;
}
function* sturzHerzen(s, b, dauer = 1.6) {     // besiegt: Herzen blühen überall an der Figur auf
  s.raeume(); let n = 0;
  yield { ruhe: dauer, je: () => { if (++n % 6 === 0) { const [dx, dy, r] = b.kreise[n / 6 % b.kreise.length]; s.bluehen(b.x + dx + s.zwischen(-r, r), b.y + dy + s.zwischen(-r, r), b.herz); s.melde('bluete'); } b.blitz = n % 10 < 5 ? .05 : 0; } };
  b.blitz = 0;
}
/** Umdrehen, ehe jemand davonfliegt: Wer nach oben verschwindet, zeigt den Rücken (Spielgestalter 31.12.2026); `geht` hat Vorrang vor dem Blick zum Gesprächspartner. */
export function* wendet(b, vx, vy) { b.geht = vy < 0 ? 6 : richtung(vx, vy); if (!b.ramme && b.blick !== b.geht) yield { ruhe: .35 }; }
export function* abgang(s, b, vx, vy, dauer = 1.3) { yield* wendet(b, vx, vy); s.melde('abflug', { x: b.x }); yield { ruhe: dauer, je: () => { vx *= 1.04; vy *= 1.04; b.x += vx * DT; b.y += vy * DT; } }; b.weg = true; s.bosse = s.bosse.filter(o => o !== b); }
/** Verbesserung der Stufe n wählen, immer nur direkt nach dem Sieg über ihren Boss; sie gilt, bis man ihn wieder besiegt. */
function* verbesserung(s, n) { const id = yield { wahl: POOLS[n], stufe: n, alt: s.upg[n] }; s.nimm(n, id); s.melde('upgrade'); }


// ── Zwischenszenen einzelner Stufen ──
/** Nach Mini (sie flieht zu Mary, Molinda will hinterher): Monia platzt herein, rammt Molinda und schleppt sie weit weg in einen anderen Himmel. Kein Kampf. */
function* rammflug(s) {
  const p = s.spieler, m = s.boss('monia', { x: -50, y: 210, ramme: true, dir: 0 }); s.melde('ramme');
  let naechste = 0;
  yield { ruhe: 1.1, je: (t) => { m.x += (B / 2 - 110 - m.x) * DT * 5; m.y += (150 - m.y) * DT * 5; if (t > naechste && t < .8) { naechste = t + .06; s.flamme(m.x - 14, m.y, .9); } } };
  m.ramme = false; yield { dialog: 'monia_kommt' };
  // Anlauf von unten, dann mitten hinein
  const x0 = p.x;
  yield { ruhe: .9, je: () => { m.x += (x0 - m.x) * DT * 6; m.y += (H + 40 - m.y) * DT * 5; } };
  m.ramme = true; m.dir = 6; m.y = H + 30; m.x = p.x; m.zielt = { a: -Math.PI / 2 }; s.melde('anlauf'); yield { ruhe: .7, je: () => { m.x = p.x; } };
  m.zielt = null; s.melde('ramme');
  yield { ruhe: .28, je: () => { m.y += (p.y + 20 - m.y) * DT * 14; } };
  s.melde('aufprall'); s.effekte.push({ art: 'einschlag', x: p.x, y: p.y + 8, alter: 0, dauer: .4 }); p.taumelt = true;
  const ohne = s.helferin; let spur = 0; if (ohne) ohne.zurueck = 60;
  yield { ruhe: 3.6, je: (t) => {
    s.fahrt = t < 2.9 ? Math.min(90, 1 + t * 70) : Math.max(1, 90 - (t - 2.9) * 130);
    if (t > .8) s.wechsle('blau');
    p.x += (B / 2 - p.x) * DT * 2 + Math.sin(t * 47) * 1.2; p.y += (170 - p.y) * DT * 3; p.blick = p.ziel = Math.floor(t * 11) % 8;
    m.x = p.x + Math.sin(t * 31); m.y = p.y + 21;
    spur -= DT; if (spur <= 0) { spur = .05; s.flamme(m.x + s.zwischen(-5, 5), m.y + 16 + s.zwischen(0, 40), .5); }
  } };
  s.fahrt = 1; s.helferin = null; let v = -170;
  yield { ruhe: 1.3, je: (t) => { v += 260 * DT; p.y = Math.min(250, Math.max(60, p.y + v * DT)); p.blick = p.ziel = t < 1 ? Math.floor(t * 9) % 8 : 6; m.y += (110 - m.y) * DT * 4; m.x += (B / 2 + 90 - m.x) * DT * 4; if (t > .4) m.ramme = false; } };
  p.taumelt = false; yield { dialog: 'monia_fort' };
  m.ramme = true; m.dir = 7; s.melde('ramme'); yield* abgang(s, m, 260, -190, 1);
  if (ohne) { s.holeHelferin(); s.helferin.y = H + 40; yield { ruhe: 1.8 }; }
  yield { dialog: 'weit_weg' };
}
/** Monias „cooler Abgang“: sie trudelt aus dem Himmel, in den sie nie gehörte. */
function* absturz(s, m) {
  m.ramme = false; m.blitz = 0;                          // keine Herzen, kein Drama: Sie hört einfach auf
  yield { ruhe: .8, je: () => { m.x += (B / 2 - m.x) * DT * 4; m.y += (120 - m.y) * DT * 4; } };
  yield { dialog: 'nach_monia' };
  m.aus = true; m.ramme = false; s.melde('stottern', { x: m.x }); yield { ruhe: .5 }; yield* abschuss(s, m, 6, true); yield { dialog: 'sturz_monia' };
}
/** Melissa brennt: Ab jetzt qualmt und stottert sie ununterbrochen, auch während die beiden reden (Spiel._qualm). Dann stürzt sie in die Tiefe: kreiselt,
    wird kleiner und ganz langsam durchsichtig (`mal`, `deckung`, gemalt hinter den nahen Inseln), zieht ihre Rauchfahne hinter sich her und schlägt unten auf. */
function* qualmt(s, b, dauer = 1.7) { b.qualmt = { rauch: 0, peng: .2 }; yield { ruhe: dauer }; }
/** Freie Stelle zwischen den nahen Inseln, wie sie am Ende des Sturzes stehen. */
export function freieStelle(s, b, dauer) {
  const r = b.x < B / 2 ? 1 : -1; let ziel = null, weit = -1;
  for (let x = 90; x <= B - 90; x += 46) for (let y = 175; y <= 265; y += 30) { const d = Math.min(150, ...s.inseln.map(i => Math.hypot(i.x - x, i.y + i.tempo * dauer - y) - 120)) - Math.abs(x - b.x - r * 110) * .25; if (d > weit || !ziel) { weit = d; ziel = [x, y]; } }
  return ziel;
}
/** kuehl: Monia. Kein Trudeln, keine Flammen: Sie hat nur den Motor ausgemacht und fällt seelenruhig, das Gesicht zum Betrachter, ein dünner Rauchfaden hinterher. */
function* abschuss(s, b, dauer = 7, kuehl = false) {
  const x0 = b.x, y0 = b.y, r = b.x < B / 2 ? 1 : -1, ziel = freieStelle(s, b, dauer); let rauch = 0, feuer = .4, dreh = 0;
  b.qualmt = null; b.stuerzt = true; b.hopp = null; s.melde('absturz', { x: b.x });
  yield { ruhe: dauer, je: (t) => {
    const k = Math.min(1, t / dauer), w = k * k * (3 - 2 * k), m = b.mal = 1 / (1 + 6 * k ** 2.2);                       // Fall ins Bild hinein: Größe wie bei echter Entfernung
    b.tief = b.tief || m < .4 || (m < .85 && s.inseln.every(i => Math.hypot(i.x - b.x, i.y - b.y) > 135));      // erst wenn sie frei fällt, rutscht sie hinter die Inseln
    b.deckung = 1 - .8 * Math.max(0, (k - .12) / .88);
    b.x = x0 + (ziel[0] - x0) * w + Math.sin(t * (kuehl ? 1.1 : 2.6)) * (kuehl ? 14 : 30) * m * Math.min(1, t) * r; b.y = y0 + (ziel[1] - y0) * w - Math.sin(Math.min(1, t / .9) * Math.PI) * (kuehl ? 0 : 20) + Math.cos(t * 2.6) * 8 * m * Math.min(1, t);
    dreh += DT * (3 + k * 8); b.blick = b.ziel = kuehl ? 2 : (Math.floor(dreh) * r + 8000) % 8; rauch -= DT; feuer -= DT;
    if (rauch <= 0) { rauch = kuehl ? .16 : .035; s.rauch(b.x + s.zwischen(-7, 7) * m, b.y + (kuehl ? -24 : s.zwischen(-7, 7)) * m, s.zwischen(-12, 12) * m, s.zwischen(-34, -14) * m, 2.4, m, b.tief); }
    if (feuer <= 0 && !kuehl) { feuer = .7; s.effekte.push({ art: 'explosion', x: b.x + s.zwischen(-10, 10) * m, y: b.y + s.zwischen(-10, 10) * m, alter: 0, dauer: .4, mal: m, tief: b.tief }); s.melde('stottern', { x: b.x }); }
  } };
  s.effekte.push({ art: 'puff', x: b.x, y: b.y, alter: 0, dauer: .7, mal: .3, tief: true }); s.bosse = s.bosse.filter(o => o !== b); s.melde('aufprallFern'); yield { ruhe: 1.4 };
}
/** Stufe 2: Fünf Katzen kommen als „Empfangskomitee“ angeflogen und schießen auf Molinda. Molinda putzt sie noch in der Szene weg. */
function* empfang(s) {
  yield { musik: 'score_strand_ruhig_tag' }; yield { ruhe: .5 }; const p = s.spieler, x0 = p.x, y0 = p.y;
  const da = Array.from({ length: 5 }, (_, i) => s.spawn('katze', { x: B / 2 + (i - 2) * 72, y: -24 - Math.abs(i - 2) * 14, dir: 2 })), y = da.map(g => g.y);
  const flug = (t) => { const k = 1 - (1 - Math.min(1, t / 1.8)) ** 3; p.x = x0 + (B / 2 - x0) * k; p.y = y0 + (226 - y0) * k; da.forEach((g, i) => { g.y = y[i] + (112 + (i % 2) * 14) * k; }); };
  yield { ruhe: 1.2, je: flug }; const p1 = [p.x, p.y], y1 = da.map(g => g.y); yield { dialog: 'heimkehr' };
  yield { ruhe: .7, je: (t) => { da.forEach((g, i) => { g.y = y1[i] + 26 * Math.min(1, t / .6); }); } };
  yield { musik: null }; let n = 0;
  yield { ruhe: 2.1, je: (t) => {                       // drei Salven; Molinda weicht zurück und zappelt
    if (n < 3 && t > n * .55) { n++; for (const g of da) s.strahl(g.x, g.y + 10, s.zuSpieler(g) + s.zwischen(-.09, .09), 210, { farbe: 'rosa', gr: 2, harmlos: true }); s.melde('schussKatze', { x: B / 2 }); }
    if (t > .5) { p.x = p1[0] + Math.sin(t * 13) * 16; p.y = p1[1] + Math.min(20, (t - .5) * 60); for (const h of s.feind) if (Math.hypot(h.x - p.x, h.y - p.y) < 13) { h.weg = true; s.bluehen(h.x, h.y, h.farbe); s.melde('verletzt'); } s.feind = s.feind.filter(h => !h.weg); }
  } };
  yield { dialog: 'verrat' }; n = 0;                   // Sie macht kurzen Prozess: Keine der Katzen überlebt die Szene, sonst träfe sie Molinda gleich zu Kampfbeginn
  yield { ruhe: 1.9, je: (t) => {
    if (n < da.length && t > .1 + n * .24) { const g = da[n++], a = Math.atan2(g.y - p.y, g.x - p.x); s.schuesse.push({ x: p.x, y: p.y - 10, vx: Math.cos(a) * 430, vy: Math.sin(a) * 430, gr: 3, r: 7, schaden: 1, farbe: 'molinda', opfer: g }); s.melde('schuss', { x: p.x }); }
    for (const h of s.schuesse) if (h.opfer && !h.opfer.weg && Math.hypot(h.x - h.opfer.x, h.y - h.opfer.y) < 16) { h.weg = true; h.opfer.weg = true; s.effekte.push({ art: 'puff', x: h.opfer.x, y: h.opfer.y, alter: 0, dauer: .45 }); s.bluehen(h.opfer.x, h.opfer.y, 'rosa'); s.melde('besiegt', { typ: 'katze', x: h.opfer.x }); }
    s.schuesse = s.schuesse.filter(h => !h.weg);
  } };
  for (const g of da) if (!g.weg) { g.weg = true; s.effekte.push({ art: 'puff', x: g.x, y: g.y, alter: 0, dauer: .45 }); } s.schuesse = [];
  yield { dialog: 'putsch' }; s.kampfbeginn(); yield musik(s, STUFEN[1].musik);
}
/** Stufe 3: Mini kesselt Molinda mit Katzen ein und prahlt; Molinda wirft eine MOE Bomb (die kostet nichts), Mini kreischt und flieht rauchend nach oben. */
function* ueberfall(s) {
  yield musik(s, 'mini'); const p = s.spieler, x0 = p.x, y0 = p.y, n = 16, b = s.boss('mini', { x: B / 2, y: -50 }); b.unverwundbar = true; s.melde('katzen');
  const da = Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2, g = s.spawn('katze', { x: -99, y: -99, dir: 2 }); g.kreis = { x: B / 2, y: 172, rx: 390, ry: 255, a, v: .28 }; return g; });
  yield { ruhe: 1.9, je: (t) => { const k = 1 - (1 - Math.min(1, t / 1.7)) ** 3; p.x = x0 + (B / 2 - x0) * k; p.y = y0 + (178 - y0) * k; for (const g of da) { g.kreis.rx = 390 - 214 * k; g.kreis.ry = 255 - 165 * k; } b.y = -50 + 96 * k; } };
  yield { dialog: 'ueberfall' }; s.bomben.push({ x: p.x, y: p.y - 18, alter: 0 }); s.melde('bombeLos');
  yield { ruhe: 1.5, je: (t) => { if (t > .5) b.blick = b.ziel = 2; } };                             // sie sieht sie kommen
  b.qualmt = { rauch: 0, peng: .3 }; s.melde('kreischt'); yield { ruhe: .5 }; yield { dialog: 'kreischen' };
  s.melde('ramme'); yield* abgang(s, b, 30, -120, 1.4); for (const g of da) g.weg = true; yield { dialog: 'hinterher' }; s.kampfbeginn(); yield musik(s, STUFEN[2].musik);
}
/** Stufe 5: Molinda ertappt Magenta beim Lesen, umschwärmt von Fans, die sie gar nicht wollte. Magenta erschrickt, lässt ihre Bücher fallen, stammelt und flieht. */
function* begegnung(s) {
  yield musik(s, 'score_bibliothek'); const p = s.spieler, x0 = p.x, y0 = p.y, b = s.boss('magenta', { x: B / 2, y: -60 }), typen = ['katze', 'hund', 'katze', 'hase']; b.unverwundbar = b.harmlos = true; b.ruheblick = 6;
  const da = Array.from({ length: 11 }, (_, i) => { const g = s.spawn(typen[i % 4], { x: -99, y: -99, dir: 2 }); g.faellt = false; g.kreis = { x: b.x, y: b.y, rx: 104, ry: 46, a: i / 11 * Math.PI * 2, v: .55 }; return g; }), folge = () => { for (const g of da) { g.kreis.x = b.x; g.kreis.y = b.y; } };
  yield { ruhe: 1.9, je: (t) => { const k = 1 - (1 - Math.min(1, t / 1.8)) ** 3; b.y = -60 + 156 * k; p.x = x0 + (B / 2 - x0) * k; p.y = y0 + (214 - y0) * k; folge(); } };
  yield { ruhe: .8 }; yield { dialog: 'ertappt' }; b.ruheblick = 2; s.melde('eep', { x: b.x }); for (let i = 0; i < 5; i++) s.buch(b.x + (i - 2) * 17, b.y + 10 + (i % 2) * 8);
  yield { ruhe: .7, je: (t) => { b.hopp = [Math.round(Math.sin(t * 60)), -Math.round(Math.sin(Math.min(1, t / .45) * Math.PI) * 16)]; } }; b.hopp = null;
  yield { dialog: 'gestammel' }; yield* wendet(b, 26, -60); s.melde('ramme'); let v = -60;
  yield { ruhe: 1.5, je: () => { v *= 1.05; b.y += v * DT; b.x += 26 * DT; folge(); } }; for (const g of da) g.weg = true; s.bosse = s.bosse.filter(o => o !== b);
  yield { dialog: 'hat_nein' }; s.kampfbeginn(); yield musik(s, STUFEN[4].musik);
}
/** Zwei Helferinnen oder eine kommen Mary zu Hilfe: gaeste = [[id, x, y], …], x < Mitte kommt von links. */
function* verstaerkung(s, b, gaeste, szene) {
  s.raeume(); b.wach = false; b.unverwundbar = b.harmlos = true;
  for (const o of s.bosse) if (o !== b) { o.wach = false; o.unverwundbar = o.harmlos = true; }
  const neu = gaeste.map(([id, x, y]) => [s.boss(id, { gast: true, x: x < B / 2 ? -40 : B + 40, y: id === 'megu' ? y - 120 : y }), x, x < B / 2 ? -40 : B + 40, y, id === 'megu' ? y - 120 : y]);      // Megu immer schräg von oben: Von der Seite sieht sie am schwächsten aus
  yield { ruhe: 1.3, je: (t) => { const k = 1 - (1 - Math.min(1, t / 1.2)) ** 3; for (const [o, x, x0, y, y0] of neu) { o.x = x0 + (x - x0) * k; o.y = y0 + (y - y0) * k; if (o.id === 'megu') o.geht = k < .97 ? (x < B / 2 ? 1 : 3) : null; } b.x += (B / 2 - b.x) * DT * 3; } };
  for (const [o] of neu) if (s.restLp[o.id] != null) { o.lp = s.restLp[o.id]; o.spur = o.lp / o.lpMax; }      // was sie unterwegs eingesteckt haben, fehlt ihnen jetzt
  yield { dialog: szene }; s.kampfbeginn(); for (const o of s.bosse) o.wecke();
}

/** vorwahl: Start aus der Stufenwahl (mit Vorspann). nochmal: Stufe neu versucht, dann ohne ihre Eröffnungsszene. gesehen: Gespräche vor dem Boss, die er schon
    kennt (main.js führt die Liste je Durchlauf); sie entfallen beim neuen Versuch. */
export function* ablauf(s, ab = 0, vorwahl = false, nochmal = false, gesehen = new Set()) {
  s.wechsle(STUFEN[ab].farbe, true); if (ab === 0 && vorwahl) yield { vorspann: true };
  for (let n = ab; n < STUFEN.length; n++) {
    const st = STUFEN[n];
    s.wechsle(st.farbe); s.zugabe = s.werte.zugabe; s.haltein(); yield { stand: n }; yield musik(s, st.musik);
    const szene = !(nochmal && n === ab) && ['monami', 'mini', 'magenta', 'megu', 'mary'].includes(st.boss);      // diese Stufen beginnen mit einer Szene: vom ersten Bild an keine Steuerung
    yield { titel: 'Stage ' + (n + 1), unter: st.name }; yield szene ? { ruhe: 1.4 } : 1.4;
    if (st.boss === 'megu' && szene) {                  // die Gastgeberin eröffnet ihre Show selbst und singt dann aus dem Off
      const m = s.boss('megu', { tanzt: true });
      yield { ruhe: 1.6, je: (t) => { m.y = -60 + 178 * (1 - (1 - Math.min(1, t / 1.4)) ** 3); } };
      yield { dialog: 'vor_megu' }; yield* abgang(s, m, 0, -110, 1.2);
    }
    if (szene) { if (st.boss === 'monami') yield* empfang(s); else if (st.boss === 'mini') yield* ueberfall(s); else if (st.boss === 'magenta') yield* begegnung(s); else if (st.boss === 'mary') yield* letzteHuerde(s); }
    s.restLp = {};
    s.starteWellen(st.wellen); s.haerte = st.haerte;
    yield { bis: () => s.wellenFertig && !s.spots.length && !s.laeufer.length && !s.bosse.length && (s.gegner.length === 0 || s.wellen.uhr > st.dauer + 9) };
    s.wellen = null; s.haerte = 0;               // Bosse und ihre Helfer bleiben immer gleich stark
    const b = yield* auftritt(s, st.boss, { mary: 102, monami: 102, megu: 122 }[st.boss] || 86, st.boss === 'megu' ? 'finale_megu' : 'vor_' + st.boss, gesehen);
    if (st.boss === 'mary') {
      yield { bis: () => b.lp <= b.lpMax * .62 };
      if (!b.besiegt) yield* verstaerkung(s, b, [['mini', 110, 100], ['magenta', B - 110, 100]], 'hilfe_mary');
      yield { bis: () => b.lp <= b.lpMax * .32 };
      if (!b.besiegt) yield* verstaerkung(s, b, [['megu', s.spieler.x < B / 2 ? B - 84 : 84, 214]], 'hilfe_megu');
    }
    yield { bis: () => b.besiegt };
    if (st.boss === 'mary') yield { abschluss: true };
    yield st.boss === 'mary' ? musik(s, 'theme_loyals') : { musik: null }; s.raeume();      // Mary ist am Boden: Triumph!
    if (st.boss === 'monia') yield* absturz(s, b);
    else if (st.boss === 'mary') yield* finale(s, b);
    else {
      yield* sturzHerzen(s, b, 1.6);
      for (const o of s.bosse) if (o !== b) { o.besiegt = o.unverwundbar = o.harmlos = true; }
      if (st.boss === 'melissa') yield* qualmt(s, b);
      yield { dialog: 'nach_' + st.boss };
      if (st.boss === 'monami') { yield* abgang(s, b, 0, 60, 1.6); s.holeHelferin(); s.helferin.x = b.x; s.helferin.y = H + 40; yield { titel: 'Monami joins you!', unter: 'White hearts and Cute Birds fight at your side.' }; yield { ruhe: 1.6 }; }
      else if (st.boss === 'mini') { s.melde('kreischt'); s.melde('ramme'); yield* abgang(s, b, 40, -150, 1.3); s.sperreBomben(false); yield { ruhe: .5 }; yield { dialog: 'mini_fort' }; yield* rammflug(s); }
      else if (st.boss === 'magenta') { s.melde('eep', { x: b.x }); yield* abgang(s, b, 0, -120, 1.3); yield { dialog: 'magenta_fort' }; }        // sie flieht zu Mary; Megu verschafft ihr die Zeit
      else if (st.boss === 'megu') { yield* abgang(s, b, 0, -70, 1.4); s.wechsle('orange'); yield { ruhe: 2.6 }; yield { dialog: 'himmel_pink' }; }
      else if (st.boss === 'melissa') { yield* abschuss(s, b); yield { dialog: 'sturz_melissa' }; }
    }
    yield { geschafft: n };
    s.spieler.herzen++; yield* verbesserung(s, n);
    yield { ruhe: 1 };
  }
  yield { musik: 'win' }; yield { sieg: true };
}
