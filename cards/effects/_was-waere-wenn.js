'use strict';
// Was-wäre-wenn der CPU auf KOPIEN der Stapel: die echte Hand und die echten Stapel tragen Überlagerungen mit Nebenwirkungen (`push` der Ablage leitet
// unter The Root of all Evil / Madaga / Wildur um und meldet Ankünfte; `splice` der Hand vergisst Aufgedecktes und Herkunft). „push, bewerten, pop" darauf
// nahm der CPU Karten aus der Ablage. Darum: Kopien einsetzen, `aendern(probe)` darauf anwenden, `bewerten()` (synchron), die echten Listen zurücksetzen.

const STAPEL = { hand: 'hand', deck: 'mainDeck', ablage: 'discardPile', geloescht: 'deletedPile' };

/**
 * @param {(probe: {hand: string[], deck: string[], ablage: string[], geloescht: string[], ablegen: (name: string) => void, ausHand: (idx: number) => void}) => void} aendern
 *   `ablegen` legt dorthin, wo die Karte wirklich landen würde; `ausHand` nimmt einen Handplatz und zieht die Merkfelder der Plätze dahinter nach.
 */
function wasWaereWenn(engine, pi, aendern, bewerten) {
  const ps = engine.gs.players[pi], alt = {}, probe = {};
  for (const [kurz, feld] of Object.entries(STAPEL)) { alt[feld] = ps[feld]; probe[kurz] = [...(ps[feld] || [])]; }
  probe.ablegen = (name) => {
    const ziel = engine.stapelEntscheid(pi, 'discard', name);
    if (ziel.owner !== pi) return;
    if (ziel.pile === 'discard') probe.ablage.push(name);
    else if (ziel.pile === 'deleted') probe.geloescht.push(name);
  };
  probe.ausHand = (idx) => {
    probe.hand = probe.hand.filter((_, i) => i !== idx);   // engine-direkt-ok: Bewertung auf einer Kopie
    for (const feld of engine._handIndexedFields?.keys() || []) {
      const m = ps[feld];
      if (!m || typeof m !== 'object' || !Object.keys(m).length) continue;
      if (!(feld in alt)) alt[feld] = m;
      ps[feld] = Object.fromEntries(Object.entries(m).filter(([k]) => +k !== idx).map(([k, v]) => [+k > idx ? +k - 1 : k, v]));
    }
  };
  try {
    aendern(probe);
    for (const [kurz, feld] of Object.entries(STAPEL)) ps[feld] = probe[kurz];   // engine-direkt-ok: Kopien nur für die Bewertung
    return bewerten();
  } finally {
    for (const feld of Object.keys(alt)) { if (alt[feld] === undefined) delete ps[feld]; else ps[feld] = alt[feld]; }   // engine-direkt-ok: die echten Listen kommen unverändert zurück
  }
}

module.exports = { wasWaereWenn };
