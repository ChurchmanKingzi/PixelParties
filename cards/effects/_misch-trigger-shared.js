// ═══════════════════════════════════════════
//  Gemeinsam: AUSGELÖSTE Effekte, die Handkarten ins Deck mischen
//  (The Stormblade, Lunatic Cycle - Crescent Moon, Bonded Companion Orphy)
//
//  Spielgestalter 23.12.2026: „No Retreat! sollte auch Stormblades oder
//  Crescent Moons Trigger negieren können!" — der Auslöser öffnet NACH der
//  Kartenwahl und VOR dem Mischen das Kettenfenster
//  (`engine._passivAusloesungNegiert`); wird er negiert, wird nichts gemischt
//  und nichts gezogen, „once per turn" bleibt verbraucht.
//  Dazu trägt das Skript `shufflesIntoDeckIf: nurAlsAusloesung` (das
//  Ausspielen/Ausrüsten selbst mischt nichts).
// ═══════════════════════════════════════════

/** Vertrag `shufflesIntoDeckIf` (No Retreat!): nur der AUSGELÖSTE Effekt mischt, das Ausspielen der Karte nicht. */
const nurAlsAusloesung = (gs, pi, engine, link) => link?.cardType === 'TriggeredEffect';

/**
 * Kettenfenster für den Mischeffekt von `kartenName`.
 * @param {{cardName: string, handIndex: number}[]} auswahl  gewählte Handkarten
 * @returns {Promise<null | {cardName: string, handIndex: number}[]>}  `null` = negiert; sonst die noch vorhandenen Karten, von hinten nach vorn
 *   sortiert (eine Antwort im Fenster kann die Hand verändert haben: verschobene Plätze werden neu gesucht, verschwundene Karten entfallen).
 */
async function mischFenster(engine, kartenName, pi, heroIdx, auswahl) {
  if (await engine._passivAusloesungNegiert?.(kartenName, pi, heroIdx)) { engine.sync(); return null; }
  const hand = engine.gs.players[pi]?.hand || [];
  const belegt = new Set();
  const offen = [];
  const raus = [];
  for (const k of auswahl) {
    if (hand[k.handIndex] === k.cardName) { belegt.add(k.handIndex); raus.push({ cardName: k.cardName, handIndex: k.handIndex }); } else offen.push(k);
  }
  for (const k of offen) {
    const i = hand.findIndex((n, idx) => n === k.cardName && !belegt.has(idx));
    if (i >= 0) { belegt.add(i); raus.push({ cardName: k.cardName, handIndex: i }); }
  }
  return raus.sort((a, b) => b.handIndex - a.handIndex);
}

module.exports = { nurAlsAusloesung, mischFenster };
