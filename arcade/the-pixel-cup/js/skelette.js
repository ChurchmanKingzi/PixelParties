// THE PIXEL CUP, Kern: Setts Skelette (Spielgestalter 2.1.2027). Zeichnet nicht und läuft in Node. Beschworen werden sie in sett.js.
// Ein Skelett ist eine echte Figur in k.diener, mit `herr` (Sett) und dessen `team`. Darum trifft es alles, was Kämpfer trifft, ohne eigene Regeln (`k.andere`, `k.betroffen`), es fliegt, taumelt und wird zum Kätzchen wie sie.
// Nur für Kämpfer gilt, was `k.figuren` bzw. `k.gegner` benutzt: Rundenende, Anzeige, Aggro. REGEL: Schaden eines Skeletts hat immer seinen Herrn als Verursacher (`k.wer`), er bekommt Groll und Aggro dafür ab.
// Jedes hat eine Anzeige (`ladung`, 0 bis 1), die sich langsam füllt; ist sie voll, zeigt es sein großes Kunststück, und sie ist wieder leer:
//   archer   hält Abstand, schießt langsame Pfeile (k.pfeile), sticht im Notfall zu. Voll: Pfeilhagel auf ein Gebiet (k.hagel).
//   knight   stapft auf Gegner zu und schlitzt sie, das macht kurz stumm. Voll: ein Riss in der Luft (k.risse), der durch alles hindurchfliegt und auch stumm macht.
//   bard     steht still. Solange er lebt (und nicht stumm ist), sind Sett und die anderen Skelette schneller, die Skelette stärker, und alle nehmen weniger Schaden. Voll: ein Solo, das sie kurz unverwundbar macht.
// PULVER (`p` = aufgenommene Staubhaufen) macht alles besser: `staerke` rechnet jeden Wert aus, beliebig weit.
import { Figur, ACHT, ART, richtung } from './figur.js';
import { innen, draussen, mitteVon } from './arenen.js';
import { zerstoere } from './falter.js';
import { treffDinge, dingBei, beschaedige } from './objekte.js';
import { neueUhren } from './ziele.js';
import { verstumme } from './sett.js';
import { tempoVon } from './zustaende.js';
const F = .72, abstand = (a, x, y) => Math.hypot(a.x - x, (a.y - y) / F);
/** lp, tempo (Pixel je Sekunde), stoss/halt wie GEWICHT (figur.js), alle = Sekunden zwischen zwei Angriffen, voll = Sekunden, bis die Anzeige voll ist; vor/nach = Startup und End-Lag. art: seine Angriffe; die Beschwörung selbst ist immer magisch. */
export const SKELETT = {
  archer: { name: 'Skeleton Archer', art: 'physisch', lp: 5, tempo: 40, stoss: 1, halt: 0, alle: 2.6, voll: 7.5, pfeil: { schaden: 2, tempo: 125, weit: 190, vor: .42, nach: .4 }, stich: { schaden: 1, vor: .22, nach: .4 }, hagel: { schaden: 2, r: 26, vorlauf: .75, dauer: 1.3, vor: .6, nach: .45 } },
  knight: { name: 'Skeleton Death Knight', art: 'physisch', lp: 20, tempo: 44, stoss: .8, halt: 2, alle: 2.6, voll: 6.5, hieb: { schaden: 3, weit: 28, stumm: .8, vor: .6, nach: .5 }, riss: { schaden: 3, lang: 21, tempo: 165, leben: 1.5, stumm: 1, vor: .6, nach: .55 } },
  bard: { name: 'Skeleton Bard', art: 'magisch', lp: 8, tempo: 0, stoss: 0, halt: 2, alle: 9, voll: 9, lied: { tempo: 1.2, schaden: .6, schutz: 1 }, solo: { segen: 2.6, vor: .25, nach: .2, dauer: .63 } },
};
export const SKELETTE = Object.keys(SKELETT), AUFTRITT = .55;
/** Was p Staubhaufen ausmachen. gr = Größe auf dem Schirm (wächst immer weiter, aber immer langsamer, damit es auf die Kampffläche passt). */
export const staerke = (p) => ({ lp: 1 + .6 * p, schaden: 1 + .35 * p, tempo: 1 + .12 * p, takt: 1 / (1 + .18 * p), voll: 1 / (1 + .15 * p), gr: (1 + p) ** .38 });

export function neuesSkelett(k, herr, id, x, y, p = 0) {
  const S = SKELETT[id], V = staerke(p), d = new Figur(id, k.blaetter[id], x, y, herr.blick); Object.assign(d, { herr, team: herr.team, pulver: p, V, gr: V.gr, lp: Math.round(S.lp * V.lp), auftritt: AUFTRITT, ladung: 0, ruhe: .3, denk: 0, ziel: null }); d.lpMax = d.lp; d.art = { ...ART[id], tempo: S.tempo * V.tempo, stoss: S.stoss / V.gr, halt: S.halt + p };
  neueUhren(d); k.diener.push(d); k.zeige('grab', x, y, { ebene: 0, gr: V.gr }); return d;
}
/** Es zerfällt und hinterlässt einen Haufen Knochenstaub. */
export function zerfalle(k, d) { if (d.weg) return; d.weg = true; d.lp = 0; k.zeige('zerfall', d.x, d.y, { ebene: 1, blatt: d.id + '-' + d.anim, reihe: d.reihe, bild: d.bild, gr: d.gr, z: d.hoehe + d.z }); k.staub.push({ x: d.x, y: d.y, t: 0, von: d.herr, form: Math.floor(k.zufall() * 3) }); k.klang('zerfaellt', d.x); }

/** Der Bard, dessen Lied für a gerade gilt (sein stärkster), oder null. */
export function lied(k, a) { if (!k.diener.length) return null; const herr = a.herr || a; let b = null; for (const d of k.diener) if (d.id === 'bard' && d.herr === herr && d !== a && !d.weg && !(d.stumm > 0) && !(d.katze > 0) && !(d.auftritt > 0) && (!b || d.pulver > b.pulver)) b = d; return b; }
/** Wie viel von n Schaden kommt bei a an? Nie weniger als 1. */
export function gemildert(k, a, n) { if (a.id !== 'sett' && !a.herr) return n; const b = lied(k, a); return b ? Math.max(1, n - Math.round(SKELETT.bard.lied.schutz * b.V.schaden)) : n; }
const wucht = (k, d, n) => { const b = lied(k, d); return Math.max(1, Math.round(n * d.V.schaden + (b ? SKELETT.bard.lied.schaden * b.V.schaden : 0))); };

// ── Verhalten ──
/** Ein Denkschritt je Bild: Anzeige füllen, Ziel suchen, gehen, angreifen. */
export function denke(k, d, dt) {
  const S = SKELETT[d.id], b = lied(k, d); d.schwung = (b ? 1 + (SKELETT.bard.lied.tempo - 1) * b.V.tempo : 1) * tempoVon(d); if (d.auftritt > 0) { d.auftritt -= dt; return; }
  if (!(d.stumm > 0 && S.art === 'magisch')) d.ladung = Math.min(1, d.ladung + dt / (S.voll * d.V.voll)); d.ruhe -= dt * d.schwung; d.denk -= dt; if (!d.bereit && !d.frei) return;
  if (d.denk <= 0 || !d.ziel || d.ziel.weg || d.ziel.anim === 'ko') { d.denk = .25 + k.zufall() * .2; d.ziel = waehle(k, d); } const z = d.ziel; if (!z) { d.gehe(0, 0); return; }
  const l = abstand(d, z.x, z.y), hin = [z.x - d.x, (z.y - d.y) / .8]; if (d.katze > 0) { if (d.id !== 'bard') d.gehe(...weg(k, d, hin)); return; }
  if (d.ladung >= 1 && d.bereit && kunststueck(k, d, z, l)) return; VERHALTEN[d.id](k, d, z, l, hin, S); if (d.anim === 'idle') d.blick = richtung(hin[0], hin[1] * .8);
}
/** Der Nächste; einen Kämpfer nimmt es lieber als ein fremdes Skelett. Der Knight ist Setts Leibwächter: Wer seinem Herrn zu nahe kommt, auf den geht er zuerst los. */
function waehle(k, d) { let best = null, n = 1e9; for (const a of k.andere(d)) { const w = abstand(d, a.x, a.y) * (a.herr ? 1.5 : 1) + (a.segen > 0 ? 60 : 0) + (d.id === 'knight' ? Math.min(90, abstand(d.herr, a.x, a.y)) * .8 : 0); if (w < n) { n = w; best = a; } } return best; }
/** Weg vom Ziel, aber nicht in die Ecke: am Rand entlang und zur Mitte. */
function weg(k, d, [x, y]) { const l = Math.hypot(x, y) || 1, [mx, my] = mitteVon(k.arena), [ix, iy] = innen(k.arena, d.x - x / l * 26, d.y - y / l * 21); return Math.hypot(ix - d.x, iy - d.y) < 14 ? [-y / l * (d.seite || (d.seite = k.zufall() < .5 ? 1 : -1)) + (mx - d.x) * .012, x / l * d.seite + (my - d.y) * .015] : [ix - d.x, iy - d.y]; }
/** Ein Schritt in die Richtung, um Dinge herum. */
function geh(k, d, [x, y]) { const l = Math.hypot(x, y) || 1, ux = x / l, uy = y / l, q = k.dinge.length && dingBei(k, d.x + ux * 13, d.y + uy * 10, 7); if (q) { const s = (q.x - d.x) * uy - (q.y - d.y) * ux > 0 ? 1 : -1; d.gehe(ux * .2 - uy * s, uy * .2 + ux * s); } else d.gehe(x, y); }
const schlage = (d, taste, blick, V, mal = 1, dauer = 0) => { d.blick = blick; if (!d.aktion(taste, dauer, { vor: V.vor * mal, nach: V.nach * mal })) return false; d.taste = taste; d.tat = {}; return true; };
const VERHALTEN = {
  archer(k, d, z, l, hin, S) {
    const blick = richtung(hin[0], hin[1] * .8), T = d.V.takt; if (z.wehrlosBeimLaden || (z.anim === 'a' && z.aktiv && z.id === 'bartas' && !(z.panzer > 0))) d.ruhe = Math.min(d.ruhe, 0);      // holt einer zu etwas Großem aus, schießt er sofort: Ein Pfeil genügt, um das abzubrechen
    if (l < 22 && d.ruhe <= 0 && schlage(d, 'd', blick, S.stich, T)) { d.ruhe = S.alle * T * .7; return; }
    if (d.ruhe <= 0 && l < S.pfeil.weit && l > 22 && schlage(d, 'w', blick, S.pfeil, T)) { d.ruhe = S.alle * T; return; }
    if (l < 88) geh(k, d, weg(k, d, hin)); else if (l > 150) geh(k, d, hin); else d.gehe(0, 0);
  },
  knight(k, d, z, l, hin, S) { const nah = S.hieb.weit * (.75 + .25 * d.gr); if (l < nah) { d.gehe(0, 0); if (d.ruhe <= 0 && schlage(d, 'd', richtung(hin[0], hin[1] * .8), S.hieb, d.V.takt)) d.ruhe = S.alle * d.V.takt; } else { if (d.id === 'knight' && abstand(d.herr, z.x, z.y) < 60) d.schwung *= 1.35; geh(k, d, hin); } },      // ist Sett in Bedrängnis, beeilt er sich
  bard() { },
};
/** Anzeige voll: das große Kunststück, sobald es etwas bringt. */
function kunststueck(k, d, z, l) {
  const S = SKELETT[d.id], [hx, hy] = [z.x - d.x, z.y - d.y]; let ok = false;
  if (d.id === 'archer') ok = l < 240 && schlage(d, 's', richtung(hx, hy), S.hagel); else if (d.id === 'knight') ok = l < 150 && schlage(d, 's', richtung(hx, hy), S.riss); else ok = l < 230 && schlage(d, 's', 2, S.solo, 1, S.solo.dauer);
  if (ok) { d.ladung = 0; k.klang({ archer: 'spannt', knight: 'ausholen', bard: 'solo' }[d.id], d.x); } return ok;
}
/** Das Schlagbild ist erreicht. */
export function skelettSchlag(k, d) {
  const S = SKELETT[d.id], [dx, dy] = ACHT[d.blick], z = d.ziel, lebt = z && !z.weg && z.anim !== 'ko';
  if (d.id === 'archer' && d.anim === 'w') { let x = lebt ? z.x - d.x : dx, y = lebt ? (z.y - d.y) / .8 : dy; const l = Math.hypot(x, y) || 1, w = Math.atan2(y, x) + (k.zufall() - .5) * .14; x = Math.cos(w); y = Math.sin(w); k.pfeile.push({ x: d.x + x * 11, y: d.y + y * 9, z: 12 * d.gr, dx: x, dy: y, t: 0, tempo: S.pfeil.tempo * (1 + .06 * d.pulver), weit: S.pfeil.weit * 1.25, schaden: wucht(k, d, S.pfeil.schaden), von: d.herr, gr: d.gr, l }); k.klang('schiesst', d.x); }
  if (d.id === 'archer' && d.anim === 'd') stosse(k, d, 15, 15, S.stich.schaden, 90, 1);
  if (d.id === 'archer' && d.anim === 's') { const t = S.hagel.vorlauf * .5, [x, y] = innen(k.arena, lebt ? z.x + (z.frei ? z.vx * t : 0) : d.x + dx * 70, lebt ? z.y + (z.frei ? z.vy * t : 0) : d.y + dy * 56); k.hagel.push({ x, y, r: S.hagel.r * d.gr, t: 0, vorlauf: S.hagel.vorlauf, dauer: S.hagel.dauer, schaden: wucht(k, d, S.hagel.schaden), von: d.herr, takt: 0, x0: d.x, y0: d.y, gr: d.gr }); k.klang('schiesst', d.x); k.klang('hagel', x); }
  if (d.id === 'knight' && d.anim === 'd') { k.klang('knochenhieb', d.x); for (const a of stosse(k, d, 17 * d.gr, 20 * d.gr, S.hieb.schaden, 130, 2)) verstumme(k, a, S.hieb.stumm); }
  if (d.id === 'knight' && d.anim === 's') { k.risse.push({ x: d.x + dx * 14, y: d.y + dy * 11, dx, dy, blick: d.blick, t: 0, lang: S.riss.lang * d.gr, tempo: S.riss.tempo, leben: S.riss.leben, schaden: wucht(k, d, S.riss.schaden), von: d.herr, erwischt: new Set() }); k.klang('riss', d.x); k.ruckeln = Math.max(k.ruckeln, 3); }
  if (d.id === 'bard') { const n = S.solo.segen * (1 + .15 * d.pulver); for (const a of [d.herr, ...k.diener.filter(q => q.herr === d.herr && !q.weg)]) if (a.anim !== 'ko') { a.segen = Math.max(a.segen || 0, n); k.zeige('noten', a.x, a.y, { z: 20, ebene: 2 }); } k.zeige('klangwelle', d.x, d.y, { ebene: 0 }); }
}
/** Ein Stoß oder Hieb mit der Waffe: alle im Umkreis r um den Punkt `vor` Pixel vor ihm. Rückgabe: wen er getroffen hat. */
function stosse(k, d, vor, r, schaden, kraft, wuchtig) {
  const [dx, dy] = ACHT[d.blick], x = d.x + dx * vor, y = d.y + dy * vor * .8, n = wucht(k, d, schaden), L = []; treffDinge(k, x, y, r * .6, n); for (const a of k.erreichbar(d, x, y, r)) if (k.trifft(a, n, [dx * kraft, dy * kraft * .8], 'treffer', .12, wuchtig)) { k.faust(a, d); L.push(a); } return L;
}

/** Alles, was die Skelette in die Luft gebracht haben. */
export function dienerSchritt(k, dt) {
  for (const s of k.pfeile) {
    k.wer = s.von; s.t += dt; const v = s.tempo * dt; s.x += s.dx * v; s.y += s.dy * v * .8; zerstoere(k, s.x, s.y, 6, s.von); if (k.boeen.some(b => b.von.team !== s.von.team && abstand(b, s.x, s.y) < 18)) { s.weg = true; k.zeige('pfeilbruch', s.x, s.y, { z: s.z, ebene: 1 }); continue; }
    const a = k.andere(s.von).find(q => !(q.schutz > 0) && abstand(q, s.x, s.y) < 8 + s.gr), d = a ? null : dingBei(k, s.x, s.y, 2); if (d) beschaedige(k, d, s.schaden); if (a) { k.trifft(a, s.schaden, [s.dx * 70, s.dy * 56], 'treffer', .1, 1); k.klang('pfeiltrifft', s.x); }
    if (a || d || s.t * s.tempo > s.weit || draussen(k.arena, s.x, s.y, 12)) { s.weg = true; k.zeige('pfeilbruch', s.x, s.y, { z: a || d ? s.z : 2, ebene: 1 }); }
  }
  for (const h of k.hagel) {
    k.wer = h.von; h.t += dt; if (h.t < h.vorlauf) continue; if (h.t > h.vorlauf + h.dauer) { if (h.t > h.vorlauf + h.dauer + .5) h.weg = true; continue; }      // die letzten Pfeile stecken noch kurz im Boden
    h.takt -= dt; if (h.takt > 0) continue; h.takt = h.dauer / 5; k.klang('einschlaege', h.x); treffDinge(k, h.x, h.y, h.r * .8, h.schaden); zerstoere(k, h.x, h.y, h.r, h.von);
    for (const a of k.andere(h.von)) if (!(a.schutz > 0) && abstand(a, h.x, h.y) < h.r + 5) { k.zieheAb(a, h.schaden, h.von); a.blitz = Math.max(a.blitz || 0, .05); if (a.wehrlosBeimLaden) { a.treffe([0, 0], 'treffer', .5); k.klang('verpufft', a.x); } k.klang('pieks', a.x); }      // er prasselt auf einen nieder, wirft aber niemanden um
  }
  for (const s of k.risse) {
    k.wer = s.von; s.t += dt; s.x += s.dx * s.tempo * dt; s.y += s.dy * s.tempo * .8 * dt; if (s.t > s.leben || draussen(k.arena, s.x, s.y, 24)) { s.weg = true; continue; }
    const u = [s.dx, s.dy * .8 / F], m = Math.hypot(...u), drin = (o, r) => { const a = o.x - s.x, b = (o.y - s.y) / F; return Math.abs(a * u[0] + b * u[1]) / m < 7 + r && Math.abs(a * u[1] - b * u[0]) / m < s.lang + r * .5; };
    for (const a of k.andere(s.von)) if (!s.erwischt.has(a) && !(a.schutz > 0) && drin(a, 5)) { s.erwischt.add(a); k.trifft(a, s.schaden, [s.dx * 110, s.dy * 88], 'treffer', .12, 1); verstumme(k, a, SKELETT.knight.riss.stumm); k.zeige('faustknall', a.x, a.y, { z: 14, ebene: 2 }); }
    for (const d of [...k.dinge]) if (!s.erwischt.has(d) && drin(d, d.r * .7)) { s.erwischt.add(d); beschaedige(k, d, s.schaden); } for (const q of k.falter) if (!q.weg && q.von.team !== s.von.team && drin(q, 4)) zerstoere(k, q.x, q.y, 2, s.von);
  }
  k.wer = null; for (const n of ['pfeile', 'hagel', 'risse']) k[n] = k[n].filter(s => !s.weg);
}
