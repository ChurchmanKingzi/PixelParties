// THE PIXEL CUP, Kern: Wen greift ein Computergegner an, und wer zieht gerade AGGRO auf sich? Nötig, sobald mehr als zwei kämpfen (Spielgestalter 2.1.2027). Zeichnet nicht und läuft in Node.
// Für die Zielwahl zählen Nähe, Gefährlichkeit, wer wenig Leben hat, wer gerade offen dasteht, wer ihm selbst am meisten angetan hat (Groll) und die Aggro; wie viel wovon, sagt sein PROFIL.
// Jeder CPU-Kämpfer bekommt je Match ein zufälliges Profil und behält es über alle Runden. Es wird NIRGENDS angezeigt: Man erkennt es nur daran, wie er kämpft.
// AGGRO (REGEL: Nur wegzulaufen darf nie die beste Taktik sein): Jeder hat drei Uhren: `untaetig` (kein Schaden ausgeteilt), `heil` (keinen Schaden genommen) und `abseits` (kein Gegner näher als ABSEITS).
// `abseits` trifft, wer sich zurückhält und von hinten schießt (2.1.2027: Beato gewann so zu viert 7 von 10 Runden, weil sie kaum etwas abbekam); sie läuft zurück, sobald er wieder mittendrin ist, normal Kämpfende
// bleiben fast immer unter 7. Läuft eine zu lange, wird er für
// alle anderen zum lohnendsten Ziel, und sie jagen ihn (`f.gejagt`: nah heran, kurze Pausen, vorhalten, den Weg abschneiden; cpu.js). Schaden dreht die ersten beiden zurück, aber nur je Punkt ein Stück: Ein Kratzer aus der Ferne reicht nicht. Gilt für Spieler wie CPU.
// Alle Zahlen hierfür führt `verbuche`, gerufen von Kampf.zieheAb: Jeder Schaden braucht dafür einen Verursacher (`Kampf.wer`, siehe dort).
import { KOPF } from './kaempfer/alle-cpu.js';
const abstand = (a, b) => Math.hypot(a.x - b.x, (a.y - b.y) / .72), klemme = (x, a, b) => Math.max(a, Math.min(b, x));
/** [ab … Sekunden, volle Aggro (1) nach … Sekunden]; danach steigt sie bis HOECHSTE weiter. JE_PUNKT: so viele Sekunden dreht ein Schadenspunkt die Uhr zurück. */
export const AGGRO = { untaetig: [6, 12], heil: [9, 18], abseits: [4, 8] }, JE_PUNKT = 1, HOECHSTE = 1.5, JAGD = .7, RUHE = .3, ABSEITS = 60, WARNUNG = .5;      // gejagt wird ab JAGD und bis RUHE, also nicht nur bis zum ersten Kratzer

export function neueUhren(f) { Object.assign(f, { untaetig: 0, heil: 0, abseits: 0, gewalt: 0, gejagt: false, groll: new Map() }); }
/** a verliert n Lebenspunkte durch von (null = unbekannt). */
export function verbuche(a, n, von) {
  a.heil = Math.max(0, a.heil - n * JE_PUNKT); if (!von || von.team === a.team) return;
  von.untaetig = Math.max(0, von.untaetig - n * JE_PUNKT); von.gewalt += n; a.groll.set(von, (a.groll.get(von) || 0) + n);
}
export function uhrenSchritt(k, dt) { for (const f of k.figuren) { if (f.anim === 'ko') continue; f.abseits = klemme(f.abseits + (k.andere(f).every(g => abstand(f, g) > ABSEITS) ? dt : -dt), 0, 24); f.untaetig += dt; f.heil += dt; f.gewalt *= Math.exp(-dt / 12); for (const [g, n] of f.groll) f.groll.set(g, n * Math.exp(-dt / 30)); }
  if (k.figuren.length < 3) return;      // im Duell gibt es nichts zu wählen, und die Balance dort (labor.mjs) bleibt unberührt
  const L = k.figuren.filter(f => f.anim !== 'ko'), hoch = Math.max(...L.map(aggro)); for (const f of L) f.gejagt = aggro(f) >= (f.gejagt ? RUHE : JAGD) && aggro(f) > hoch - .15;      // immer nur der Auffälligste
}
const stufe = (t, [ab, voll]) => klemme((t - ab) / (voll - ab), 0, HOECHSTE);
/** 0 = nichts; ab WARNUNG sieht man es über seinem Kopf, ab JAGD machen die anderen Ernst. */
export const aggro = (f) => stufe(f.untaetig, AGGRO.untaetig) + stufe(f.heil, AGGRO.heil) + stufe(f.abseits, AGGRO.abseits);

/** Gewichte der Zielwahl: naehe, gefahr (negativ = meidet Gefährliche), schwach, offen, rache, aggro, treue (bleibt beim Ziel), andrang (meidet Ziele, auf die schon andere losgehen), zufall.
 *  Spielweise: pause = Ruhe zwischen Aktionen (mal), drang = Anteil der Launen, in denen er ganz nah heranwill, scheu = Anteil, in denen er auf Abstand bleibt, rueckzug = darunter (Anteil Leben) hält er sich zurück. */
export const PROFILE = {
  ausgeglichen: { naehe: 1, gefahr: .4, schwach: .6, offen: .3, rache: .6, aggro: 1.8, treue: .3, andrang: .3, zufall: .15, pause: 1, drang: 0, scheu: 0, rueckzug: 0 },
  vorsichtig: { naehe: .8, gefahr: -.7, schwach: .8, offen: .8, rache: .2, aggro: 1.6, treue: .2, andrang: .5, zufall: .15, pause: 1.1, drang: 0, scheu: .3, rueckzug: .35 },
  aggressiv: { naehe: 1.6, gefahr: .2, schwach: .3, offen: .2, rache: .4, aggro: 1.8, treue: .2, andrang: 0, zufall: .1, pause: .8, drang: .6, scheu: 0, rueckzug: 0 },
  rachsuechtig: { naehe: .5, gefahr: .1, schwach: .2, offen: .2, rache: 2.4, aggro: 1.6, treue: .4, andrang: 0, zufall: .1, pause: .95, drang: .25, scheu: 0, rueckzug: 0 },
  aasgeier: { naehe: .5, gefahr: -.2, schwach: 1.9, offen: .9, rache: .2, aggro: 1.7, treue: .2, andrang: -.2, zufall: .1, pause: 1, drang: 0, scheu: .15, rueckzug: .2 },      // stürzt sich auf Angeschlagene und auf Ziele, die schon jemand beschäftigt
  grosswildjaeger: { naehe: .5, gefahr: 1.9, schwach: -.3, offen: .2, rache: .4, aggro: 1.8, treue: .5, andrang: .1, zufall: .1, pause: .95, drang: .2, scheu: 0, rueckzug: 0 },      // will den Stärksten
  sprunghaft: { naehe: .7, gefahr: .2, schwach: .3, offen: .4, rache: .3, aggro: 1.6, treue: -.3, andrang: .1, zufall: 1.3, pause: .95, drang: .25, scheu: .15, rueckzug: 0 },
};
/** Ein Profil je CPU, möglichst lauter verschiedene. */
export function loseProfile(n, zufall = Math.random) { const aus = []; let topf = []; while (aus.length < n) { if (!topf.length) topf = Object.keys(PROFILE); aus.push(topf.splice(Math.floor(zufall() * topf.length), 1)[0]); } return aus; }

/** Wie gefährlich ist er? Was er zuletzt angerichtet hat, wie viel er noch aushält, wie viele Runden er schon gewonnen hat. */
const gefaehrlich = (f) => Math.min(1, f.gewalt / 40) * .55 + f.lp / f.lpMax * .25 + Math.min(1, f.siege || 0) * .2;
/** Wer zu dritt und zu viert sonst zu gut wegkommt, zieht von sich aus Blicke auf sich: eine glühende Ida, bevor sie alles niederbrennt, und Beato mit ihren Faltern ein wenig. Sett dagegen hält weniger aus als alle anderen und verschwindet hinter seinen Skeletten: Auf ihn kommt man erst später. Auch Bartas und Monia, die immer mittendrin stehen, lassen die anderen eher in Ruhe. Wirkt nur auf die Zielwahl, also nie im Duell. */
const reiz = (f) => { const r = KOPF[f.id] && KOPF[f.id].reiz; return typeof r === 'function' ? r(f) : r || 0; };      // `reiz` in js/kaempfer/<id>/cpu.js
export function wert(cpu, f) {
  const { ich, k, P, gegner } = cpu, d = abstand(ich, f), andrang = k.figuren.filter(q => q !== ich && q.zielt === f && q.team !== f.team).length;
  return P.naehe * (1 - Math.min(1, d / 230)) + P.gefahr * gefaehrlich(f) + P.schwach * (1 - f.lp / f.lpMax + (f.lp <= 20 ? .35 : 0)) + P.offen * (d < 110 && cpu.offen(f) ? 1 : 0) + P.rache * Math.min(1.4, (ich.groll.get(f) || 0) / (ich.lpMax * .3))
    + reiz(f) + P.aggro * aggro(f) + (f === gegner ? P.treue : 0) - P.andrang * andrang + (P.zufall + cpu.S.wirr) * cpu.zufall();
}
/** Das Ziel für die nächste knappe Sekunde. */
export function waehleZiel(cpu) { let best = null, hoch = -1e9; for (const f of cpu.k.gegner(cpu.ich)) { const w = wert(cpu, f); if (w > hoch) { hoch = w; best = f; } } return best; }
