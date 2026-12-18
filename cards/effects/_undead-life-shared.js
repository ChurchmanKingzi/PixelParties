'use strict';
// ═══════════════════════════════════════════
//  GETEILTER BAUSTEIN: Anzeige-Marke „untotes Bonus-Leben" am HELDEN (Undead Guardian Angel)
//
//  Solange eine Undead Guardian Angel mit ihrem Bonus-Leben (`counters._summonedByNecromancy`, nicht verbraucht `_ugaVerbraucht`, lebend) in der Support Zone eines Helden steht, trägt dieser Held
//  `hero._undeadLife = true` — reine Anzeige (Abzeichen „Has an additional life thanks to Undead Guardian Angel", `StatusBadges`), die Wirkung selbst liegt in `undead-guardian-angel.js`.
//  Wird bei jedem `sync()` nachgezogen (wie `_soulmates-shared.abgleichen`): Verbrauch, Tod, Bounce, Wechsel der Kreatur — die Marke folgt dem Brett und bleibt nie stehen.
// ═══════════════════════════════════════════

const KARTE = 'Undead Guardian Angel';

/** Setzt/entfernt `hero._undeadLife` an allen Helden nach dem Stand des Bretts. */
function abgleichen(engine) {
  const gs = engine.gs;
  if (!gs?.players) return;
  const haben = new Set();
  for (const inst of engine.cardInstances || []) {
    if (inst.name !== KARTE || inst.zone !== 'support' || inst.faceDown) continue;
    const c = inst.counters || {};
    if (!c._summonedByNecromancy || c._ugaVerbraucht || !((c.currentHp ?? 1) > 0)) continue;
    haben.add(`${engine.physicalSide(inst)}:${inst.heroIdx}`);
  }
  gs.players.forEach((ps, pi) => (ps?.heroes || []).forEach((h, hi) => {
    if (!h) return;
    if (haben.has(`${pi}:${hi}`)) { if (!h._undeadLife) h._undeadLife = true; }   // engine-direkt-ok: reine Anzeige-Marke
    else if (h._undeadLife) delete h._undeadLife;                                 // engine-direkt-ok: reine Anzeige-Marke
  }));
}

module.exports = { abgleichen };
