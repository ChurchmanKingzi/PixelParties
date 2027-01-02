// THE PIXEL CUP, Anzeige: der Auswahlschirm. Alles auf einen Blick wie in Smash Bros. (Spielgestalter 2.1.2027: kein eigenes Fenster für die Zahl der Spieler): oben der Kämpfer des gewählten Platzes mit
// Vorführung, Aussehen und Fähigkeiten, darunter alle Kämpfer als Kacheln, unten die vier Plätze. Ein Platz ist immer angewählt; was man oben wählt, gilt sofort für ihn.
// `klickbar` sammelt, was man anklicken kann: [x, y, b, h, Art, Wert] (Arten: platz, weg, dazu, stufe, team, teams, kampf, kachel, skin, farbe, zeige); main.js führt es aus, dieselben Dinge gehen auch über Tasten.
import { text, breite, umbruch } from '../../shared/schrift.js';
import { rahmen, raster } from '../../shared/kasten.js';
import { HELDEN, KOEPFE, TASTEN, GEWICHT_TEXT, looks, lookFrei } from './helden.js';
import { ART } from './figur.js';
import { grund, farbName, farbton, vollerName } from './recolor.js';
import { ZUFALL, MINDESTENS, PLAETZE, TEAMS } from './aufstellung.js';
import { STUFEN } from './stufen.js';
const B = 640, GOLD = ['#fff196', '#fad54a', '#f9ac20', '#ee6428'], HELL = '#f7e0b5', MATT = '#a89370', SCHWARZ = '#08060c';

/** Kleines Feld mit Licht oben links und gerastertem Schatten unten rechts: Farbproben, Marken, Team-Schilder. */
function schild(g, x, y, b, h, hell, mittel, dunkel) { g.fillStyle = SCHWARZ; g.fillRect(x, y, b, h); g.fillStyle = mittel; g.fillRect(x + 1, y + 1, b - 2, h - 2); g.fillStyle = raster(g, hell, 8); g.fillRect(x + 1, y + 1, b - 2, Math.floor(h / 2) - 1); g.fillStyle = hell; g.fillRect(x + 1, y + 1, b - 3, 1); g.fillRect(x + 1, y + 1, 1, h - 3); g.fillStyle = raster(g, dunkel, 9); g.fillRect(x + 1, y + h - 4, b - 2, 3); g.fillStyle = dunkel; g.fillRect(x + 2, y + h - 2, b - 3, 1); g.fillRect(x + b - 2, y + 2, 1, h - 3); }
/** Farbprobe eines Recolors; das Original zeigt den Kopf selbst. */
function farbfeld(S, x, y, f, an, farbe) {
  const g = S.g, R = farbton(f.look); g.fillStyle = an ? farbe : SCHWARZ; g.fillRect(x - 1, y - 1, 14, 14); if (R) schild(g, x, y, 12, 12, R[5], R[3], R[2]); else { g.fillStyle = SCHWARZ; g.fillRect(x, y, 12, 12); g.drawImage(S.portraet(f.look), 9, 6, 10, 10, x + 1, y + 1, 10, 10); }
  if (!f.frei) { g.fillStyle = raster(g, SCHWARZ, 11); g.fillRect(x, y, 12, 12); }
}
function knopf(S, t, x, y, b, art, an, zeiger, aus = false) { const g = S.g, drauf = zeiger === art; rahmen(g, x, y, b, 20, aus ? '#59606e' : drauf ? '#ffffff' : an ? '#fad54a' : '#a89370', an && !aus ? '#02398c' : '#14285a'); text(g, t, x + b / 2, y + 7, { an: 'm', farbe: aus ? '#7f7f7f' : an || drauf ? '#ffffff' : HELL }); S.klickbar.push([x, y, b, 20, art]); }
/** Farben der Schwierigkeit [hell, mittel, dunkel]; auf Platz 1 steht dort auch „Player“, denn auch er kann eine CPU sein. */
export const STUFENFARBEN = { easy: ['#75f091', '#20ac37', '#167927'], medium: ['#fff196', '#f9ac20', '#be680e'], hard: ['#ff8566', '#e73b41', '#8b0d0d'], spieler: ['#7fdfff', '#1ca9fd', '#02398c'] };
/** Textraster mit Umriss: k schwarz, sonst Farbe aus F. */
function stempel(g, M, F, x, y) { M.forEach((z, j) => [...z].forEach((c, i) => { if (F[c]) { g.fillStyle = F[c]; g.fillRect(x + i, y + j, 1, 1); } })); }
const KREUZ = ['kk.....kk', 'khk...kmk', 'kmhk.kmdk', '.kmhkmdk.', '..kmmdk..', '.kmdkmhk.', 'kmdk.kmhk', 'kdk...kdk', 'kk.....kk'], PLUS = ['....kkkk....', '....khmk....', '....khmk....', '....khmk....', 'kkkkkhmkkkkk', 'khhhhhmmmmmk', 'kmmmmmmddddk', 'kkkkkmdkkkkk', '....kmdk....', '....kmdk....', '....kddk....', '....kkkk....'];

/** platz: der angewählte Platz; zeiger: Art unter der Maus; gewarnt: seit wann (Sekunden) er vergeblich auf ein gesperrtes Aussehen gedrückt hat. */
export function auswahlSchirm(S, A, platz, zeit, dt, besitz, gewarnt, zeiger) {
  const g = S.g, id = A.held(platz), F = A.platzFarben(), farbe = F[platz], blink = Math.floor(zeit * 4) % 2 ? '#ffffff' : farbe; S.klickbar = [];
  S.grund('', 'Arrows: fighter / skin   Q / E: color   1 - 4: slot   L: level   ' + (A.teams ? 'R: team' : 'T: teams') + '   Enter: next   Esc: back'); text(g, 'Choose your fighters', 12, 6, { gross: 2, farbe: GOLD, kontur: '#270d0c' });
  knopf(S, A.teams ? 'Teams' : 'Free-for-all', 396, 4, 104, 'teams', A.teams, zeiger); knopf(S, 'Fight!', 508, 4, 120, 'kampf', true, zeiger, !A.moeglich);
  rahmen(g, 12, 30, 308, 182, farbe); rahmen(g, 328, 30, 300, 182, MATT);
  if (id) vorstellung(S, A, platz, id, zeit, dt, besitz, gewarnt, farbe, blink); else { text(g, '?', 166, 74, { an: 'm', gross: 9, farbe: GOLD, kontur: '#270d0c' }); text(g, 'Random', 166, 42, { an: 'm', gross: 2, farbe: '#ffffff', kontur: SCHWARZ }); umbruch('Anybody might show up! A new fighter is drawn for every match, and again for every rematch.', 264).forEach((z, j) => text(g, z, 346, 50 + j * 13, { farbe: HELL })); }
  kacheln(S, A, platz, F, blink); for (let i = 0; i < PLAETZE; i++) feld(S, A, i, platz, F, blink, besitz, zeit, zeiger);
  if (!A.moeglich) text(g, 'Everybody is on the same team!', B / 2, 262, { an: 'm', farbe: '#ff8566', kontur: SCHWARZ });
}
/** Alle Kämpfer und Zufall. Die Marken darauf zeigen, welche Plätze ihn gewählt haben. */
const GROSS = 11;      // bis zu so viele Kämpfer: eine Reihe großer Kacheln mit Namen; darüber kleine ohne Namen in zwei Reihen (Platz für 45), der Name des gewählten steht groß in der Vorstellung
function kacheln(S, A, platz, F, blink) {
  const g = S.g, n = Math.max(6, KOEPFE.length) + 1, klein = n > GROSS + 1, D = klein ? 24 : 36, je = klein ? Math.ceil(n / Math.ceil(n / 23)) : n, W = klein ? 26 : Math.min(50, Math.floor((B - 20) / n)), nr = A.plaetze[platz].nr, zeilen = Math.ceil(n / je);
  for (let i = 0; i < n; i++) {
    const zufall = i === n - 1, j = zufall ? ZUFALL : i, da = KOEPFE[i], z = Math.floor(i / je), hier = z === zeilen - 1 ? n - je * (zeilen - 1) : je, x0 = Math.round(B / 2 - hier * W / 2), x = x0 + i % je * W + Math.floor((W - D) / 2), y = klein ? Math.round(241 - zeilen * 13) + z * 26 : 225, an = j === nr, t = (q) => text(g, '?', x + D / 2, y + D / 2 - 7, { an: 'm', gross: 2, ...q }); if (!zufall && !da) { rahmen(g, x, y, D, D, '#291f3d', '#12101f'); t({ farbe: '#3e3e51' }); continue; }
    if (klein) { g.fillStyle = SCHWARZ; g.fillRect(x, y, D, D); g.fillStyle = an ? blink : MATT; g.fillRect(x + 1, y + 1, D - 2, D - 2); g.fillStyle = '#14285a'; g.fillRect(x + 2, y + 2, D - 4, D - 4); } else rahmen(g, x, y, D, D, an ? blink : MATT, '#14285a');
    if (zufall) t({ farbe: GOLD }); else if (klein) g.drawImage(S.portraet(da), 4, 1, 20, 20, x + 2, y + 2, 20, 20); else g.drawImage(S.portraet(da), x + 4, y + 4); if (!klein) text(g, zufall ? 'Random' : HELDEN[da].name, x + 18, y - 9, { an: 'm', farbe: an ? '#ffffff' : MATT }); S.klickbar.push(klein ? [x - 1, y - 1, W, 26, 'kachel', j] : [x - 2, y - 10, 40, 48, 'kachel', j]);
    A.plaetze.slice(0, A.n).map((p, q) => q).filter(q => A.plaetze[q].nr === j).forEach((q, k) => { if (klein) { const m = x + k % 2 * 13 - 1, o = y + (k > 1 ? -1 : 14); g.fillStyle = SCHWARZ; g.fillRect(m, o, 12, 11); g.fillStyle = F[q]; g.fillRect(m + 1, o + 1, 10, 9); g.fillStyle = raster(g, SCHWARZ, 8); g.fillRect(m + 1, o + 9, 10, 1); g.fillRect(m + 10, o + 2, 1, 7); text(g, String(q + 1), m + 6, o + 2, { an: 'm', farbe: '#ffffff', kontur: SCHWARZ }); return; } const m = x - 2 + k * 11; g.fillStyle = SCHWARZ; g.fillRect(m, y + 26, 11, 13); g.fillStyle = F[q]; g.fillRect(m + 1, y + 27, 9, 11); g.fillStyle = raster(g, '#ffffff', 8); g.fillRect(m + 1, y + 27, 9, 1); g.fillRect(m + 1, y + 27, 1, 10); g.fillStyle = raster(g, SCHWARZ, 8); g.fillRect(m + 1, y + 37, 9, 1); g.fillRect(m + 9, y + 28, 1, 9); text(g, String(q + 1), m + 5.5, y + 29, { an: 'm', farbe: '#ffffff', kontur: SCHWARZ }); });
  }
}
/** Ein Platz: Wer steht hier, in welchem Team? Leere Plätze laden zum Hinzufügen ein. */
function feld(S, A, i, platz, F, blink, besitz, zeit, zeiger) {
  const g = S.g, x = 12 + i * 156, y = 272, W = 148, H = 66, an = i === platz;
  if (i >= A.n) { const erster = i === A.n, hell = erster && zeiger === 'dazu'; rahmen(g, x, y, W, H, hell ? '#ffffff' : erster ? '#6b4a2a' : '#291f3d', '#12101f'); if (!erster) return; stempel(g, PLUS, hell ? { k: SCHWARZ, h: '#ffffff', m: '#fff196', d: '#f9ac20' } : { k: SCHWARZ, h: '#fff196', m: '#f9ac20', d: '#be680e' }, x + W / 2 - 6, y + 17); text(g, 'Add a fighter', x + W / 2, y + 39, { an: 'm', farbe: hell ? '#ffffff' : MATT }); S.klickbar.push([x, y, W, H, 'dazu']); return; }
  const id = A.held(i), look = id && A.look(i), frei = A.erlaubt(i, id, besitz); rahmen(g, x, y, W, H, an ? blink : F[i], an ? '#2b457e' : '#14285a');
  if (i && A.n > MINDESTENS) { stempel(g, KREUZ, { k: SCHWARZ, h: '#f9b3b3', m: '#f03232', d: '#8b0d0d' }, x + W - 14, y + 5); S.klickbar.push([x + W - 17, y + 2, 15, 15, 'weg', i]); }
  if (A.teams) { const T = TEAMS[A.plaetze[i].team]; schild(g, x + 6, y + 50, 44, 12, T.farben[1], T.farben[0], '#14285a'); text(g, T.name, x + 28, y + 53, { an: 'm', farbe: '#ffffff', kontur: SCHWARZ }); S.klickbar.push([x + 5, y + 48, 46, 15, 'team', i]); }
  g.fillStyle = SCHWARZ; g.fillRect(x + 5, y + 5, 46, 44); if (id) g.drawImage(S.portraet(look), 3, 2, 22, 21, x + 6, y + 6, 44, 42); else text(g, '?', x + 28, y + 17, { an: 'm', gross: 3, farbe: GOLD, kontur: '#270d0c' }); if (!frei) S.schloss(x + 40, y + 37);
  text(g, `${i + 1}  ${A.platzName(i)}`, x + 56, y + 8, { farbe: F[i] }); const name = id ? HELDEN[id].name : 'Random'; text(g, name, x + 56, y + 23, { gross: breite(name, 2) <= W - 62 ? 2 : 1, farbe: '#ffffff', kontur: SCHWARZ }); if (id) text(g, farbName(look), x + 56, y + 41, { farbe: (farbton(look) || [])[4] || MATT });
  { const s = A.cpu(i) ? A.plaetze[i].stufe : 'spieler'; schild(g, x + 56, y + 50, 52, 12, ...STUFENFARBEN[s]); text(g, A.cpu(i) ? STUFEN[s].name : 'Player', x + 82, y + 53, { an: 'm', farbe: '#ffffff', kontur: SCHWARZ }); S.klickbar.push([x + 55, y + 48, 54, 15, 'stufe', i]); }
  S.klickbar.push([x, y, W, H, 'platz', i]);
}
/** Der Kämpfer des Platzes: Vorführung, Aussehen, Farben, Fähigkeiten. */
function vorstellung(S, A, platz, id, zeit, dt, besitz, gewarnt, farbe, blink) {
  const g = S.g, h = HELDEN[id], look = A.look(platz, id), skin = grund(look), frei = A.erlaubt(platz, id, besitz), p = S._probe(id, look, dt, A.gegenueber(platz)); g.drawImage(p.c, 0, 15, 150, 87, 16, 34, 300, 174); S.hp(h.lp, 54, 41, 2);
  const [art, wie] = GEWICHT_TEXT[ART[id].gewicht], voll = vollerName(id, look), namen = breite(voll, 2) < 292 ? [voll] : umbruch(voll, 140), y = 192 - namen.length * 17; g.fillStyle = raster(g, SCHWARZ, 8); g.fillRect(16, y - 4, 300, 208 - y + 4); namen.forEach((z, i) => text(g, z, 166, y + i * 17, { an: 'm', gross: 2, farbe: '#ffffff', kontur: SCHWARZ }));
  if (frei) { const b = breite(art + ':') + 5, x = Math.round(166 - (b + breite(wie)) / 2); text(g, art + ':', x, 196, { farbe: '#fad54a' }); text(g, wie, x + b, 196, { farbe: '#ffffff' }); } else text(g, 'Locked! Unlock it in Pixel Parties first.', 166, 196, { an: 'm', farbe: gewarnt < 1 && Math.floor(gewarnt * 10) % 2 ? '#ffffff' : '#ff8566' });
  const L = looks(id); if (L.length > 1) L.forEach((a, i) => { const x = 20, y = 58 + i * 36; rahmen(g, x, y, 34, 34, a === skin ? blink : MATT, '#14285a'); g.drawImage(S.portraet(a), x + 3, y + 3); if (!A.cpu(platz) && !lookFrei(id, a, besitz)) { g.fillStyle = raster(g, SCHWARZ, 5); g.fillRect(x + 3, y + 3, 28, 28); S.schloss(x + 21, y + 20); } S.klickbar.push([x, y, 34, 34, 'skin', a]); });
  text(g, 'Q', 282, 38, { an: 'm', farbe: '#fad54a' }); text(g, 'E', 307, 38, { an: 'm', farbe: '#fad54a' }); A.farben(platz, id).forEach((f, i) => { const x = 283 + i % 2 * 17 - 7, y = 50 + Math.floor(i / 2) * 17; farbfeld(S, x + 4, y, f, f.look === look, blink); if (f.frei) S.klickbar.push([x + 2, y - 2, 17, 17, 'farbe', f.look]); });
  TASTEN.forEach((t, i) => { const q = h.faehig[t], y = 35 + i * 35; if (p.taste === t) { g.fillStyle = raster(g, farbe, 6); g.fillRect(332, y - 1, 292, 35); } g.drawImage(S.symbol(id, t, look), 334, y); text(g, t.toUpperCase(), 375, y + 1, { farbe: '#fad54a' }); text(g, q.name, 387, y + 1, { farbe: '#ffffff' }); S.artzeichen(q.art, 612, y); umbruch(q.text, 244).slice(0, 2).forEach((z, j) => text(g, z, 375, y + 12 + j * 10, { farbe: HELL })); S.klickbar.push([332, y, 292, 35, 'zeige', t]); });
  text(g, 'Passive:', 335, 177, { farbe: '#fad54a' }); text(g, h.passiv[0], 335 + breite('Passive: '), 177, { farbe: '#ffffff' }); umbruch(h.passiv[1], 286).slice(0, 2).forEach((z, j) => text(g, z, 335, 187 + j * 10, { farbe: HELL }));
}
