'use strict';
// ═══════════════════════════════════════════════════════════════════
//  SKILL TEST — WAS DER BOT NICHT SEHEN KANN, WÜRFELT ER FÜR SEINE VORAUSSCHAU AUS
//
//  Gegenstück zu cards/effects/_cpu-unbekannt.js (Duell). Hier gibt es keine eigenen Decks: jede Karte kommt aus dem gemeinsamen Pool. Darum wird
//  jede unbekannte Handkarte und jede verdeckte Surprise der anderen Sitze durch eine zufällige Karte ersetzt, die nach allem öffentlich
//  Sichtbaren noch dort liegen könnte. Die Auswahl hängt nur von öffentlichem Wissen ab, nie von den echten Karten; derselbe `wurf` ergibt
//  dieselbe Verteilung (Alternativen einer Entscheidung werden auf derselben verglichen).
//  Der Pool selbst bleibt unberührt. NUR nach `engine.snapshot()` und vor `engine.restore()` aufrufen: das Zurücksetzen nimmt alles wieder weg.
// ═══════════════════════════════════════════════════════════════════
const { folge, umbenennen, unbekannteHandplaetze } = require('../cards/effects/_cpu-unbekannt');

/** Namen, die `seat` offen sehen kann (Bretter, Ablagen, eigene Hand). */
function sichtbar(engine, seat) {
  const out = new Set();
  for (const inst of engine.cardInstances) {
    const fremd = (inst.controller ?? inst.owner) !== seat;
    if (fremd && (inst.zone === 'hand' || (inst.faceDown && !inst.knownToOpponent))) continue;
    out.add(inst.name);
  }
  for (const ps of engine.gs.players) for (const stapel of [ps.discardPile, ps.deletedPile]) for (const n of stapel || []) out.add(n);
  for (const n of engine.gs.players[seat].hand || []) out.add(n);
  return out;
}

function verdecktesAuswuerfeln(engine, seat, wurf) {
  const gs = engine.gs, pool = engine.room && engine.room.skillTest && engine.room.skillTest.pool, db = engine._getCardDB();
  if (!pool || !pool.names || !gs.players[seat]) return;
  const { usableInBattle } = require('./autoprep');
  const zufall = folge(wurf), da = sichtbar(engine, seat);
  const offen = [...pool.names].filter(n => !da.has(n) && db[n]).sort();
  const istSurprise = (n) => /Surprise/.test(db[n].subtype || '');
  const hand = offen.filter(n => db[n].cardType !== 'Ability' && !istSurprise(n) && usableInBattle(db[n]));   // Abilities und Surprises liegen fast immer schon auf dem Brett
  const ziehe = (liste) => (liste.length ? liste.splice(Math.floor(zufall() * liste.length), 1)[0] : null);   // jede Karte gibt es nur einmal
  gs.players.forEach((ps, og) => {
    if (og === seat || !ps || engine.handsRevealedTo(seat, og)) return;   // Arcane Eyes: die Hand liegt offen
    const plaetze = unbekannteHandplaetze(engine, seat, og);
    const insts = plaetze.map(i => engine._findHandInstanceAt(og, i));   // vor dem ersten Umbenennen: der Rang je Name zählt
    plaetze.forEach((i, k) => { const n = ziehe(hand); if (n) { ps.hand[i] = n; umbenennen(insts[k], n); } });   // engine-direkt-ok: nur in der Simulation, restore() setzt zurück
  });
  for (const inst of engine.cardInstances) {
    if (!inst.faceDown || inst.knownToOpponent || inst.zone !== 'surprise' || (inst.controller ?? inst.owner) === seat) continue;
    const zone = gs.players[inst.heroOwner ?? inst.owner]?.surpriseZones?.[inst.heroIdx], stelle = zone ? zone.indexOf(inst.name) : -1, cd = db[inst.name];
    if (stelle < 0 || !cd || Object.keys(inst.counters || {}).length) continue;
    const passt = offen.filter(n => istSurprise(n) && db[n].cardType === cd.cardType);
    const n = passt[Math.floor(zufall() * passt.length)];
    if (!n) continue;
    offen.splice(offen.indexOf(n), 1);
    zone[stelle] = n; umbenennen(inst, n);
  }
}

module.exports = { verdecktesAuswuerfeln };
