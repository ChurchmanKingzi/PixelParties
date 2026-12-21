// ═══════════════════════════════════════════
//  GETEILTER HELFER: Menge-Faktor für die Gold-Diebstähle der Thieving-Abilities (Longclaw)
//
//  „The effects of your Thieving Abilities steal double the amount of Gold." (Longclaw) — jede Karte mit dem Skript-Vertrag `thievingGoldFaktor` (Zahl > 0) auf dem Brett unter der Kontrolle des
//  Diebes multipliziert die Menge; MEHRERE SKALIEREN MULTIPLIKATIV (Produkt). Ruhende Karten (Frost, Betäubung, Negierung: `engine.isCardPassiveDormant`) zählen nicht.
// ═══════════════════════════════════════════

const { loadCardEffect } = require('./_loader');

/** @returns {{ faktor: number, karten: Array<object> }} Produkt der Faktoren und die beteiligten Karten-Instanzen. */
function thievingGoldFaktor(engine, pi) {
  let faktor = 1;
  const karten = [];
  for (const inst of engine.cardInstances || []) {
    if (inst.zone !== 'support') continue;
    if ((inst.controller ?? inst.owner) !== pi) continue;
    let f;
    try { f = loadCardEffect(inst.name)?.thievingGoldFaktor; } catch { f = undefined; }
    if (!(typeof f === 'number' && f > 0)) continue;
    if (engine.isCardPassiveDormant(inst)) continue;
    faktor *= f;
    karten.push(inst);
  }
  return { faktor, karten };
}

module.exports = { thievingGoldFaktor };
