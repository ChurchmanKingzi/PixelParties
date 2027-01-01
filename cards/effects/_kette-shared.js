'use strict';
// ═══════════════════════════════════════════
//  SHARED: Worauf antwortet eine Reaction? (Regelentscheidung 1.1.2027)
//
//  Jede Reaction antwortet auf die OBERSTE Karte der Kette, nie auf eine tiefere, auf der schon eine Antwort liegt. Eine `reactionCondition` prüft darum `oberstesGlied(chain)` (beim Auflösen:
//  `chain[myIndex - 1]`), nicht `chain[0]` und nicht „die jüngste passende Karte". Ausnahme: Pfeile, die der Angreifer übereinander auf seine eigene Attack legt (`_arrows-shared.js`).
//  Ein zweites Exemplar derselben Karte ist immer erlaubt, wenn es wieder auf eine passende oberste Karte trifft; einschränken darf das nur die Karte selbst („1 per turn").
// ═══════════════════════════════════════════

/** Das Glied, auf das jetzt geantwortet würde; beim Auflösen (`myIndex`) das Glied direkt unter der eigenen Karte. */
function oberstesGlied(chain, myIndex = null) {
  return (Number.isInteger(myIndex) ? chain?.[myIndex - 1] : chain?.[chain.length - 1]) || null;
}

module.exports = { oberstesGlied };
