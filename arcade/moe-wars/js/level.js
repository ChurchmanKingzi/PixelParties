// MOE WARS: Stufen als Zeitpläne. `wellen(r)` liefert Zeilen { t (Sekunde), tu(spiel) }; die Helfer unten bauen sie. Seiten: l, r, o (oben), u (unten),
// lo/ro = schräg von links/rechts nach unten. pos = y (seitlich) bzw. x (oben/unten).
import { B, H } from './spiel.js';
import { vogelstoss, moniaStoss, stoerflug, SHOW } from './bosse.js';
const START = { l: (p) => ({ x: -22, y: p, dir: 0 }), r: (p) => ({ x: B + 22, y: p, dir: 4 }), o: (p) => ({ x: p, y: -22, dir: 2 }), u: (p) => ({ x: p, y: H + 22, dir: 6 }), lo: (p) => ({ x: -22, y: p, dir: 1 }), ro: (p) => ({ x: B + 22, y: p, dir: 3 }) };
const katzen = (t, seite, pos, n = 1, takt = .45, versatz = 0, typ = 'katze') => Array.from({ length: n }, (_, i) => ({ t: t + i * takt, tu: (s) => s.spawn(typ, START[seite](pos + i * versatz)) }));
const hund = (t, seite, pos) => [{ t, tu: (s) => s.spawn('hund', START[seite](pos)) }];
const phoenix = (t, seite, pos) => [{ t, tu: (s) => { s.spawn('phoenix', START[seite](pos)); s.melde('phoenixRuf'); } }];
const voegel = (t, seite, n = 1, takt = .4, pos) => Array.from({ length: n }, (_, i) => ({ t: t + i * takt, tu: (s) => vogelstoss(s, seite, pos) }));
/** Hase: fällt von einer Insel, wenn gerade eine passend im Bild steht, sonst von oben. */
const hase = (t, x, y) => [{ t, tu: (s) => {
  const i = s.inseln.find(q => q.y > 0 && q.y < y - 60 && q.x > 40 && q.x < B - 40);
  s.spawn('hase', i ? { x: i.x + s.zwischen(-14, 14), y: i.y, zielY: Math.max(y, i.y + 70) } : { x, y: -24, zielY: y });
} }];
const bombe = (t, x) => [{ t, tu: (s) => s.beute.push({ x, y: -14, alter: 0 }) }];
/** Magentas verlorene Bücher: die Spur, der Molinda in „Trial of Coolness“ folgt. n Stück in einer geschwungenen Reihe ab x. */
const spur = (t, x, n = 5, bogen = 40) => Array.from({ length: n }, (_, i) => ({ t: t + i * .55, tu: (s) => s.buch(x + Math.sin(i * .8) * bogen, -14) }));
/** Superfan: steht auf der nächsten Insel, die oben ins Bild kommt (im Bild ist er rund 10–18 Sekunden später). */
const fan = (...ts) => ts.map(t => ({ t, tu: (s) => { s.fanWartet++; } }));
/** Zwischenruf, siehe SPRUECHE in story.js. */
const sagt = (t, id) => [{ t, tu: (s) => s.sprich(id) }];
/** Mini und Magenta pesten in der letzten Stufe; was sie dabei abbekommen, fehlt ihnen im Endkampf. */
const stoert = (t, id, seite) => [{ t, tu: (s) => stoerflug(s, id, seite) }];
const monia = (t, seite) => [{ t, tu: (s) => moniaStoss(s, seite) }];
/** Scheinwerfer (Intermezzo): lichter = [[x, y, vx, vy, r], …] */
const licht = (t, dauer, ...lichter) => [{ t, tu: (s) => s.scheinwerfer(lichter.map(([x, y, vx = 0, vy = 0, r = 50]) => ({ x, y, vx, vy, r })), dauer) }];
/** Grüne Herzen aus dem Off, siehe SHOW in bosse.js. */
const show = (t, name, o) => [{ t, tu: (s) => s.laufe(SHOW[name](s, o)) }];

/** Zange: je n Katzen von links und rechts zugleich. */
const zange = (t, pos, n = 3, takt = .35, versatz = 0, typ = 'katze') => [...katzen(t, 'l', pos, n, takt, versatz, typ), ...katzen(t, 'r', pos + 30, n, takt, versatz, typ)];
/** Reihe: n Katzen nebeneinander über die ganze Breite, kurz nacheinander. */
const reihe = (t, n, typ = 'katze', seite = 'o') => katzen(t, seite, B / (n + 1), n, .12, B / (n + 1), typ);
const paar = (t, a, b, art) => [...art(t, ...a), ...art(t + .4, ...b)];
const rudel = (t, ...xs) => xs.flatMap((x, i) => hund(t + i * .35, 'o', x));

// VERSTÄRKUNG (Spielgestalter 31.12.2026: Molindas Herzen werden durch die Verbesserungen viel stärker, also brauchen die Etappen vor den Bossen mehr
// Gegner und mehr Schüsse; Bosse wachsen NICHT mit, und nichts hängt davon ab, was man gerade besitzt, damit man alte Stufen später zerlegen kann).
// Je Stufe eine zweite Schicht Wellen über der ersten, dazu `haerte` = Schießfreude der Fans (gegner.js).
const MEHR = {
  rot: { haerte: 1, wellen: [katzen(7, 'o', 320, 3, .5), voegel(13, null, 2), katzen(22.5, 'l', 150, 3), hase(27, 480, 160), reihe(35, 4), katzen(46.5, 'r', 120, 3), hund(51, 'o', 480), zange(60, 90, 3), reihe(63, 5), hund(64.5, 'o', 320)] },
  gelb: { haerte: 2, wellen: [reihe(3.5, 5), zange(7, 120, 3), hase(11, 180, 170), reihe(12.5, 5), hund(15, 'r', 120), reihe(20, 6), zange(24.5, 200, 4), hase(26, 450, 150), hund(29, 'l', 220), reihe(33, 6), hase(34, 160, 150), zange(37, 80, 4), rudel(40, 160, 480), reihe(43.5, 7), hund(45, 'o', 320), katzen(56, 'o', 220, 2, .1, 200), hase(68, 320, 170)] },
  weiss: { haerte: 3, wellen: [reihe(4, 6), zange(7, 220, 4), voegel(11.5, null, 5), hund(15, 'o', 320), katzen(16, 'l', 100, 3, .5, 60, 'katzeRot'), reihe(20, 6), rudel(23.5, 120, 520), zange(28, 80, 3, .5, 60, 'katzeRot'), paar(30.5, [160, 160], [480, 160], hase), voegel(34, null, 6), reihe(37, 7),
    hund(41, 'l', 220), hund(41.4, 'r', 90), hase(44.5, 320, 120), zange(49.5, 150, 4), katzen(53, 'o', 320, 1, 1, 0, 'katzeGold'), reihe(57, 7), reihe(61, 7), paar(62, [200, 170], [440, 170], hase), zange(64, 100, 4, .3, 50, 'katzeRot'), rudel(66, 160, 480), voegel(68, null, 8)] },
  blau: { haerte: 4, wellen: [zange(4.5, 120, 4), hund(7.5, 'o', 320), reihe(10, 6), voegel(14, null, 5), paar(15, [480, 170], [160, 170], hase), reihe(18.5, 7), zange(21.5, 90, 3, .5, 60, 'katzeRot'), hund(25, 'l', 120), hund(25.4, 'r', 220), reihe(29, 5, 'katzeRot'), katzen(35, 'o', 200, 2, .1, 240, 'katzeGold'),
    voegel(39, 'o', 6), hase(40, 320, 140), reihe(42.5, 7), zange(46, 180, 4), rudel(49.5, 200, 440), reihe(52, 7), katzen(57, 'l', 110, 1, 1, 0, 'katzeGold'), zange(61.5, 80, 5, .3, 50, 'katzeRot'), reihe(65, 8), paar(66, [200, 160], [440, 160], hase), rudel(67, 120, 320, 520), voegel(69, null, 8)] },
  lila: { haerte: 4, wellen: [reihe(3.5, 6), zange(7, 200, 4), voegel(12.5, 'o', 6), hund(16, 'l', 100), hund(16.4, 'r', 100), reihe(19.5, 6, 'katzeRot'), hase(23.5, 320, 190), katzen(28, 'l', 120, 1, 1, 0, 'katzeGold'), katzen(28, 'r', 200, 1, 1, 0, 'katzeGold'), reihe(31.5, 8), zange(36, 80, 4, .3, 60, 'katzeRot'),
    voegel(39.5, null, 8), rudel(43, 160, 320, 480), reihe(47.5, 6), katzen(51, 'o', 320, 1, 1, 0, 'katzeNacht'), paar(52, [140, 160], [500, 160], hase), zange(55, 120, 5, .3, 45), voegel(59.5, null, 5), katzen(61, 'o', 160, 2, .1, 320, 'katzeGold'), reihe(63, 7), hund(65, 'l', 90), hund(65.3, 'r', 90), hund(65.6, 'o', 320), reihe(69, 6, 'katzeRot')] },
  gruen: { haerte: 4, wellen: [reihe(5.5, 6), voegel(12, null, 4), hund(13.5, 'o', 200), hase(19, 480, 150), zange(21.5, 90, 4), reihe(30, 7), hund(32, 'l', 120), voegel(33.5, null, 5), zange(41, 160, 4, .35, 40, 'katzeRot'), katzen(42, 'o', 320, 1, 1, 0, 'katzeGold'), reihe(51, 7), paar(52.5, [160, 150], [480, 150], hase),
    hund(59.5, 'o', 320), zange(62, 80, 5), voegel(65, null, 6), reihe(73, 7), katzen(76, 'l', 110, 1, 1, 0, 'katzeGold'), katzen(76, 'r', 200, 1, 1, 0, 'katzeGold'), rudel(79, 200, 440), reihe(83, 7, 'katzeRot')] },
  orange: { haerte: 6, wellen: [reihe(4.5, 8), reihe(13, 8), reihe(28.5, 8, 'katzeRot'), zange(41.5, 130, 5, .3, 40, 'katzeRot'), reihe(49, 9), voegel(52.5, null, 8), zange(8, 160, 4, .3, 50), hund(11, 'l', 90), hund(11.3, 'r', 90), voegel(15.5, null, 8), katzen(18.5, 'o', 160, 2, .1, 320, 'katzeGold'), reihe(21.5, 7, 'katzeRot'), paar(23, [160, 160], [480, 160], hase), rudel(26.5, 140, 320, 500), katzen(30, 'o', 320, 1, 1, 0, 'katzeNacht'),
    reihe(34.5, 9), zange(35.5, 90, 4, .3, 60, 'katzeRot'), voegel(39.5, 'o', 8), phoenix(45, 'l', 100), katzen(46.5, 'l', 100, 1, 1, 0, 'katzeGold'), katzen(46.5, 'r', 220, 1, 1, 0, 'katzeGold'), hund(50, 'l', 80), hund(50.3, 'r', 80), reihe(54, 9), katzen(57, 'l', 120, 1, 1, 0, 'katzeNacht'), katzen(57, 'r', 200, 1, 1, 0, 'katzeNacht'),
    voegel(59, null, 10), paar(60, [200, 170], [440, 170], hase), reihe(62, 8, 'katzeRot'), phoenix(64, 'o', 160), phoenix(64.4, 'o', 480), zange(66, 120, 5), rudel(68, 120, 250, 390, 520), katzen(70, 'o', 200, 2, .1, 240, 'katzeNacht')] },
};

// name = Kartenname, bild = Kartenbild (data/card-art/native): Die „Trial“-Karten zeigen Molinda vor genau diesen Bossen. farbe = Farbe des Bosses
// (Spielgestalter 31.12.2026: Melissa rot, Monami gelb, Mini weiß, Monia blau, Magenta lila, Megu grün, Mary orange); so heißt auch der Himmel der
// Stufe (Kulisse und Dekoration: tools/kulisse.py, THEMEN).
export const STUFEN = [
  { farbe: 'rot', name: 'Trial of Dominance', bild: 'Trial_of_Dominance', boss: 'melissa', musik: 'theme_cute', wellen: [
    fan(3, 23), katzen(1.5, 'o', 200, 3, .6, 0), katzen(5, 'o', 440, 3, .6, 0), katzen(9, 'l', 110, 3, .5, 0), katzen(11, 'r', 190, 3, .5, 0),
    voegel(15, 'l', 1), voegel(16.5, 'r', 1), hase(18, 320, 150), katzen(20, 'o', 120, 2, .5, 0), katzen(20, 'o', 520, 2, .5, 0),
    bombe(23, 330), hund(25, 'o', 320), katzen(29, 'lo', 40, 4, .5, 0), hase(32, 170, 190), hase(33, 480, 130), voegel(36, 'o', 3, .5),
    hund(39, 'l', 120), katzen(41, 'r', 260, 3, .5, -40), katzen(44, 'ro', 30, 4, .45, 0), hund(48, 'r', 90), hund(49, 'l', 200), voegel(53, null, 4, .45), bombe(54, 180),
    katzen(56, 'o', 100, 5, .3, 110), hase(58, 320, 180) ] },
  { farbe: 'gelb', name: 'Trial of Loyalty', bild: 'Trial_of_Loyalty', boss: 'monami', musik: 'theme_cute', wellen: [
    // Spielgestalter 31.12.2026: erst alles AUSSER Cute Birds, gegen Ende fast nur noch Vögel (Monamis Visitenkarte)
    fan(3, 20, 36), hund(2, 'o', 320), katzen(5, 'o', 110, 5, .2, 105), hund(9, 'o', 200), hund(9.6, 'o', 440), hase(13, 320, 140), katzen(16, 'l', 80, 4, .35, 55), katzen(18, 'r', 300, 4, .35, -55), bombe(21, 460), hase(23, 140, 200), hase(23.6, 500, 200), hund(27, 'o', 320),
    katzen(31, 'lo', 0, 4, .4, 0), katzen(31, 'ro', 0, 4, .4, 0), hund(35, 'l', 80), hund(35.5, 'r', 80), hase(39, 320, 210), katzen(41, 'u', 80, 5, .3, 120), sagt(12, 'autogramme'),
    voegel(46.5, 'l', 4, .35), sagt(47.5, 'visitenkarte'), voegel(49, 'r', 4, .35), bombe(51, 240), voegel(52, 'o', 6, .25), voegel(55, null, 7, .26), voegel(58.5, 'l', 5, .22), voegel(59.5, 'r', 5, .22), sagt(60.5, 'vogelflut'), voegel(63, 'o', 8, .2), voegel(66.5, null, 10, .2), voegel(70, 'l', 6, .18), voegel(70.4, 'r', 6, .18), voegel(73, 'o', 10, .15) ] },
  { farbe: 'weiss', name: 'Trial of Annoyance', bild: 'Trial_of_Annoyance', boss: 'mini', musik: 'theme_cute', wellen: [
    fan(2, 18, 34), sagt(10, 'fluchtweg'), sagt(27, 'staubfluse'), sagt(47, 'rueckwaerts'), hase(1.5, 160, 120), hase(2, 480, 120), hase(5, 320, 170), voegel(7, null, 3, .4), katzen(9, 'l', 70, 5, .35, 50), hund(13, 'o', 160), hund(13.6, 'o', 480), katzen(17, 'o', 80, 6, .22, 96, 'katze'),
    hase(21, 110, 200), hase(21.5, 530, 200), hase(22, 320, 110), bombe(24, 320), katzen(26, 'r', 90, 3, .5, 70, 'katzeRot'), voegel(29, null, 5, .3), hund(32, 'l', 100), hund(32.5, 'r', 220), hase(35, 320, 150),
    katzen(38, 'lo', 0, 4, .35), katzen(39, 'ro', 0, 4, .35), katzen(43, 'l', 140, 2, 1, 80, 'katzeRot'), hund(46, 'o', 320), hase(48, 200, 180), hase(48.5, 440, 180), voegel(51, null, 6, .28), bombe(53, 160), katzen(55, 'u', 100, 5, .25, 110), hund(58, 'o', 220), hund(58.5, 'o', 420) ] },
  // Monia hat Molinda hierher gerammt: Sie folgt Magentas verlorenen Büchern, Monia fliegt ihr immer wieder in die Quere.
  { farbe: 'blau', name: 'Trial of Coolness', bild: 'Trial_of_Coolness', boss: 'monia', musik: 'theme_cool', wellen: [
    fan(2, 20, 37), sagt(9.2, 'freihaendig'), sagt(20.2, 'augenzu'), sagt(25, 'einmischen'), sagt(41.2, 'umweg'), sagt(51.2, 'schraube'), spur(1.5, 200), katzen(3, 'o', 440, 3, .5, 0), voegel(6, 'l', 3, .35), monia(9, 'r'), spur(11, 430, 5, 60), katzen(12, 'l', 90, 4, .35, 50, 'katzeRot'), hund(16, 'o', 200), hund(16.6, 'o', 440), monia(20, 'l'),
    voegel(23, null, 5, .3), bombe(24, 320), spur(26, 320, 6, 90), hase(27, 140, 150), hase(27.5, 500, 150), monia(31, 'o'), katzen(33, 'lo', 0, 4, .35, 0, 'katzeRot'), hund(37, 'l', 90), hund(37.4, 'r', 90), monia(41, 'r'),
    spur(43, 160, 5, 50), voegel(44, 'o', 6, .25), katzen(48, 'o', 90, 5, .2, 115), monia(51, 'l'), monia(53, 'r'), bombe(54, 460), hase(55, 320, 190), spur(56, 480, 5, 40), hund(58, 'o', 320), voegel(60, null, 6, .26), monia(63, 'o') ] },
  { farbe: 'lila', name: 'Trial of Knowledge', bild: 'Trial_of_Knowledge', boss: 'magenta', musik: 'theme_cute', wellen: [
    fan(2, 14, 26, 38), sagt(9, 'hunde'), sagt(24, 'vonallein'), sagt(37, 'niedlich'), sagt(51, 'heimgehen'), hund(1.5, 'o', 150), hund(2, 'o', 490), katzen(5, 'l', 90, 4, .3, 60, 'katzeRot'), hase(8, 320, 130), voegel(10, null, 6, .26), katzen(14, 'o', 220, 2, .8, 200, 'katzeGold'), hase(18, 120, 170), hase(18.4, 520, 170), hund(21, 'o', 320),
    bombe(23, 420), katzen(25, 'lo', 0, 5, .3), katzen(25, 'ro', 0, 5, .3), voegel(30, null, 5, .3), hund(33, 'l', 70), hund(33.4, 'r', 70), hund(33.8, 'o', 320), hase(38, 220, 200), hase(38.5, 420, 200), katzen(41, 'r', 80, 4, .4, 50, 'katzeRot'),
    katzen(45, 'l', 100, 1, 1, 0, 'katzeGold'), katzen(45, 'r', 180, 1, 1, 0, 'katzeGold'), bombe(48, 200), voegel(49, null, 8, .24), hund(53, 'o', 200), hund(53.4, 'o', 440), katzen(56, 'o', 70, 6, .16, 100), hase(58, 320, 160) ] },
  // Megus Show: Scheinwerfer (wer im Dunkeln fliegt, verliert Beliebtheit) und grüne Herzen aus dem Off, dazwischen das übliche Publikum.
  { farbe: 'gruen', name: 'Intermezzo', bild: 'Performance', boss: 'megu', musik: 'elana', wellen: [
    fan(2, 18, 36, 54), sagt(14, 'laecheln'), sagt(33, 'fuermich'), sagt(51, 'hund'), sagt(56.5, 'mezzo'), sagt(74, 'applaus'), show(1, 'laola'), katzen(4, 'l', 100, 3, .5, 0), katzen(4.4, 'r', 180, 3, .5, 0), licht(7, 6.5, [320, 210, 0, 0, 62]), show(10, 'kreuz', { mal: 4 }), voegel(15, null, 3, .4), show(17, 'kanonen'), hund(20, 'o', 320),
    licht(23, 8, [190, 200, 30, 0, 54], [450, 200, -30, 0, 54]), show(26, 'tanz', { mal: 4, seite: 1 }), hase(33, 160, 140), hase(33.4, 480, 140), show(35, 'herz'), bombe(37, 320), katzen(39, 'o', 100, 5, .25, 110, 'katzeRot'),
    licht(43, 9, [320, 230, 42, 16, 52]), voegel(46, 'o', 4, .5), show(48, 'laola', { mal: 1 }), show(54, 'ring'), hund(57, 'l', 80), hund(57.4, 'r', 80), show(61, 'tanz', { mal: 5, seite: -1 }), bombe(63, 180),
    licht(66, 10, [150, 160, 26, 12, 46], [490, 240, -26, -12, 46], [320, 270, 0, 0, 40]), katzen(68, 'lo', 0, 4, .5), show(70, 'kreuz', { mal: 5 }), voegel(74, null, 5, .3), show(78, 'kanonen', { mal: 6 }), show(80, 'herz', { mal: 1 }) ] },
  { farbe: 'orange', name: 'The Final Trial', bild: 'The_Final_Trial', boss: 'mary', musik: 'theme_cardinalbeasts', wellen: [
    fan(2, 14, 26, 38), stoert(8, 'mini', 'l'), sagt(9, 'schildtest'), stoert(18, 'magenta', 'r'), sagt(19, 'buchwurm'), stoert(27, 'mini', 'r'), sagt(29, 'nichtzurueck'), stoert(36, 'magenta', 'l'), stoert(45, 'mini', 'l'), stoert(46, 'magenta', 'r'), sagt(47, 'weissman'), stoert(56, 'magenta', 'l'), stoert(62, 'mini', 'r'), sagt(63.5, 'kaputt'), phoenix(1.5, 'o', 320), voegel(6, null, 4, .35), katzen(9, 'o', 90, 5, .25, 115, 'katzeRot'), hund(13, 'o', 200), hund(13.4, 'o', 440), phoenix(17, 'l', 80), hase(20, 460, 170), bombe(22, 320), voegel(24, null, 6, .26),
    katzen(28, 'l', 90, 2, .8, 90, 'katzeGold'), phoenix(31, 'r', 80), hase(33, 180, 190), hase(33.4, 320, 130), katzen(37, 'lo', 0, 4, .35, 0, 'katzeRot'), katzen(37, 'ro', 0, 4, .35, 0, 'katzeRot'), bombe(41, 480), phoenix(42, 'o', 160), phoenix(42.5, 'o', 480), voegel(48, null, 8, .24), hund(52, 'o', 320), katzen(55, 'o', 320, 1, 1, 0, 'katzeNacht') ] },
].map((s) => { const wellen = [...s.wellen, ...MEHR[s.farbe].wellen].flat(2); return { ...s, haerte: MEHR[s.farbe].haerte, wellen, dauer: Math.max(...wellen.map(w => w.t)) }; });
