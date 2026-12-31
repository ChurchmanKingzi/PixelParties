// ═══════════════════════════════════════════
//  Shared helpers for the Harpyformer archetype.
//
//  All Harpyformers share the same inherent-
//  action rule: summoning the first Creature
//  of your turn counts as an additional Action.
// ═══════════════════════════════════════════

const { deckAusgangGesperrt } = require('./_pfad-shared');

/**
 * inherentAction function shared by every Harpyformer.
 * Returns true (= counts as additional action) only when
 * no other creature has been summoned yet this turn.
 *
 * Usage in a card module:
 *   const { harpyformerInherentAction } = require('./_harpyformer-shared');
 *   module.exports = { inherentAction: harpyformerInherentAction, ... };
 */
function harpyformerInherentAction(gs, pi) {
  const ps = gs.players[pi];
  return ps ? (ps._creaturesSummonedThisTurn || 0) === 0 : false;
}

/** „When you summon this Creature, you may search your deck …": Such-/Hand-Sperre oder Knight of Kings [B] (nichts verlässt das Deck) → gar nicht erst fragen. */
const sucheGesperrt = (engine, pi) => engine._isSearchBlocked(pi, {}, 'deck') || deckAusgangGesperrt(engine, pi);

/**
 * Discard an Ability from hand to pay a Harpyformer's creature-effect
 * activation cost. Direct in-hand selection (forceDiscardCancellable)
 * — ineligible cards dim, all copies of `abilityName` highlight as
 * discard targets. The player clicks one to discard, or cancels to
 * abort the activation entirely.
 *
 * On a successful discard, fires the engine's standard onDiscard hook
 * via `actionDiscardHandCard` so listeners (Rebelliokai Kind Kitsune,
 * any "when discarded by an effect" cards) trigger correctly.
 *
 * Returns true on success (caller proceeds to apply the harpyformer's
 * payoff), false on cancel / no eligible card (caller should return
 * false from onCreatureEffect so HOPT isn't stamped).
 *
 * Usage:
 *   const ok = await harpyformerDiscardCost(engine, pi, 'Support Magic', {
 *     title: CARD_NAME,
 *     description: 'Discard "Support Magic" to heal a target by 100 HP.',
 *     source: CARD_NAME,
 *     logType: 'ballad_discard',
 *   });
 *   if (!ok) return false;
 */
async function harpyformerDiscardCost(engine, pi, abilityName, opts = {}) {
  const harpy = engine.cardInstances.find(c => c._darkDealVon === pi);   // Dark Deal: der Aktivierende wirft ab
  return engine.alsAktivierungsZahler({ card: harpy, cardOwner: pi }, (zahler) => _abwurf(engine, zahler, abilityName, opts, !!harpy));
}

async function _abwurf(engine, pi, abilityName, opts, dunkel) {
  const ps = engine.gs.players[pi];
  if (!ps) return false;

  const eligibleIndices = [];
  for (let i = 0; i < (ps.hand || []).length; i++) {
    if (ps.hand[i] === abilityName) eligibleIndices.push(i);
  }
  // Keine Ability zum Abwerfen: Boris erlässt die Kosten — nicht bei „and if you do" (Choir), dort hängt die Wirkung am Abwurf.
  if (eligibleIndices.length === 0) return !opts.nurWennAbgeworfen && !!(await engine.borisVerzicht(pi, 1, { source: opts.source || abilityName, unbezahlbar: true }));

  const result = await engine.promptGeneric(pi, {
    type: 'forceDiscardCancellable',
    // ★ v1037: Dieser Abwurf ist eine KOSTE, kein Abwurf-Duell. Die
    // Marke `costFor` unterscheidet beides — daran haengen der
    // Lernkanal (`_costDiscardLog`) und die CPU-Entscheidung
    // („lohnt sich die Zahlung fuer DIESEN Effekt?"). Jede kuenftige
    // Karte mit Abwurfkosten sollte sie ebenso setzen.
    costFor: opts.title || abilityName,
    // ★ v1038: Die SORTE der Gegenleistung entscheidet, welche Lage
    // ueberhaupt zaehlt (Gold beim Goldeffekt, gegnerische Restpunkte
    // beim Schadenseffekt). Ein Wort je Karte; die Buckets stehen in
    // `_deck-profile.costDiscardTags`.
    ...(opts.costKind ? { costKind: opts.costKind } : {}),
    ...(opts.costTags ? { costTags: opts.costTags } : {}),
    title: opts.title || 'Discard Ability',
    description: opts.description || `Discard "${abilityName}" to activate this effect.`,
    instruction: `Click a "${abilityName}" in your hand to discard it.`,
    eligibleIndices,
    cancellable: !dunkel,
  }) || (dunkel ? {} : null);
  if (dunkel && (result.cancelled || result.cardName !== abilityName)) { result.cancelled = false; result.cardName = abilityName; result.handIndex = eligibleIndices[0]; }
  if (!result || result.cancelled || result.cardName == null) return false;
  // Defensive: only allow the named ability through, in case the
  // client ever sends a different hand index.
  if (result.cardName !== abilityName) return false;

  // ★ W74c: Boris darf auch diese Abwurf-KOSTEN ignorieren — die Karte bleibt auf der Hand, der Effekt läuft weiter.
  // „…, and if you do, …" (Harpyformer Choir, Al 26.10.): die Folgewirkung gibt es NUR, wenn der Abwurf wirklich durchgeht — bei Verzicht liefert die Funktion `'entfallen'`
  // (Aktivierung verbraucht, Wirkung entfällt); alle anderen Harpyformer haben feste Kosten („discard … to …"): Verzicht → Kosten gratis, Wirkung läuft (`true`).
  if (await engine.borisVerzicht(pi, 1, { source: opts.source || abilityName })) return opts.nurWennAbgeworfen ? 'entfallen' : true;

  const ok = await engine.actionDiscardHandCard(pi, abilityName, result.handIndex, {
    source: opts.source || abilityName,
  });
  if (!ok) return false;

  if (opts.logType) {
    engine.log(opts.logType, { player: ps.username, card: abilityName });
  }
  return true;
}

/** Lassen sich die Kosten zahlen: die Ability liegt auf der Hand, oder Boris erlässt sie? */
const kostenTragbar = (engine, pi, abilityName) => (engine.gs.players[pi]?.hand || []).includes(abilityName) || engine.discardCostWaived(pi);

module.exports = { harpyformerInherentAction, kostenTragbar, harpyformerDiscardCost, sucheGesperrt };
