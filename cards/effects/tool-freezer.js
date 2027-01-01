// ═══════════════════════════════════════════
//  CARD EFFECT: "Tool Freezer"
//  Artifact (Reaction) — When your opponent
//  plays ANY Artifact (including Equipment and
//  Reaction Artifacts), negate it. The opponent
//  does not pay the negated Artifact's cost.
//  This card's cost becomes 2× the negated
//  Artifact's current cost.
//
//  Can only react if the Artifact's current cost
//  is ≤ floor(player's gold / 2) — i.e., player
//  can afford 2× the cost.
//
//  Uses ice negation animation on the chain card.
// ═══════════════════════════════════════════

/**
 * Find the most recent Artifact link in the chain owned by the opponent.
 * This is the artifact Tool Freezer will negate. Beim Auflösen (`myIndex`) nur unterhalb des
 * Freezers: genau das bezahlte Artefakt, nicht eine spätere, schon aufgelöste Antwort.
 */
function getTargetArtifactLink(chain, pi, myIndex = null) {
  if (!chain || chain.length === 0) return null;
  // Search from the end — the most recently played card
  const aufloesen = Number.isInteger(myIndex);
  for (let i = (aufloesen ? myIndex : chain.length) - 1; i >= 0; i--) {
    const link = chain[i];
    if (hasCardType(link, 'Artifact') && link.owner !== pi && (aufloesen || !link.negated)) {
      if (link.negated) return null;   // inzwischen von einer anderen Karte negiert
      return { link, index: i };
    }
  }
  return null;
}

const { hasCardType } = require('./_hooks');

/**
 * „twice the negated Artifact's Cost": der Cost der KARTE. Wurde sie „without paying its Cost" gespielt (Dajan, Misfire, Experimentation …), steht in der Kette 0 — ihr Cost bleibt
 * trotzdem der aufgedruckte (Spielgestalter 23.12.2026), bei veraenderlichen Kosten × die getroffene Wahl (`link.kartenCost`; noch keine Wahl = 0, Cool Repair, Staff of Illusions). Ein Artifact, dessen Cost wirklich 0 WURDE (Idej Sword an Idej Lord Daiyo), kostet weiter 0.
 */
function kostenDesArtifacts(link, engine) {
  if (link.goldCost > 0) return link.goldCost;
  const gratis = link.ohneBezahlung || !!engine?.gs?.players?.[link.owner]?._freeArtifactNames?.[link.cardName] || !!engine?.freeArtifactArmed?.(link.owner);
  return gratis ? (link.kartenCost ?? engine._getCardDB()[link.cardName]?.cost ?? 0) : 0;
}

module.exports = {
  isReaction: true,
  isTargetingArtifact: true,
  erlaesstArtifactKosten: true,   // „Your opponent does not have to pay the negated Artifact's costs": alles Gold, auch Zusatzkosten (The Eye of Ren) — Engine `_artefaktKostenErlassen`

  /**
   * Reacts when an opponent plays ANY Artifact (initial or reaction),
   * and its current cost is affordable (≤ floor(gold / 2)).
   */
  reactionCondition: (gs, pi, engine, chainCtx) => {
    if (!chainCtx?.chain || chainCtx.chain.length < 1) return false;

    const target = getTargetArtifactLink(chainCtx.chain, pi);
    if (!target) return false;
    // Dieses Artifact hat schon ein eigener Tool Freezer im Visier; ein SPÄTER gespieltes (z. B. der gegnerische Tool Freezer dagegen) darf der zweite nehmen.
    if (chainCtx.chain.some((l, i) => i > target.index && l.cardName === 'Tool Freezer' && l.owner === pi && !l.negated)) return false;

    // Check affordability: artifact cost ≤ floor(player's gold / 2)
    const artifactCost = kostenDesArtifacts(target.link, engine);
    const ps = gs.players[pi];
    if (!ps) return false;
    if (!engine.canAffordGold(pi, artifactCost * 2, 'Tool Freezer')) return false;   // samt Kredit (Kent)

    return true;
  },

  /**
   * Dynamic cost: 2× the target artifact's current cost.
   * Overrides the base card cost (1G in cards.json).
   */
  dynamicCost: (gs, pi, engine, chainCtx) => {
    const target = getTargetArtifactLink(chainCtx?.chain, pi);
    if (!target) return 0;
    return kostenDesArtifacts(target.link, engine) * 2;
  },

  // Not proactively activatable (reaction only)
  canActivate: () => false,
  getValidTargets: () => [],
  targetingConfig: {
    description: 'Tool Freezer can only be activated as a Reaction to an Artifact.',
    confirmLabel: 'OK',
    confirmClass: 'btn-info',
    cancellable: true,
    alwaysConfirmable: true,
  },
  validateSelection: () => true,

  /**
   * Resolve: negate the target artifact link.
   * The Gold cost is waived / refunded by the engine (`erlaesstArtifactKosten`).
   * Ice negation animation (no flash).
   */
  resolve: async (engine, pi, selectedIds, validTargets, chain, myIndex) => {
    if (!chain || myIndex === undefined) return;

    // Find the target artifact to negate
    const target = getTargetArtifactLink(chain, pi, myIndex);
    if (!target) return;

    engine.negateChainLink(chain, target.index, { negationStyle: 'ice' });

    engine.log('tool_freezer', {
      negated: target.link.cardName,
      owner: pi,
      artifactCost: target.link.goldCost || 0,
      toolFreezerCost: kostenDesArtifacts(target.link, engine) * 2,
    });
  },
};
