// ═══════════════════════════════════════════
//  CARD EFFECT: "Cybug BEE"
//  Creature (Summoning Magic Lv1, Surprise) — 10 HP
//
//  "Activate this Surprise when your opponent would add a card from
//   their deck to their hand by deleting 1 "Magnetic Glove" from
//   your hand or deck. Add the card your opponent searched to your
//   hand instead and place this Creature into one of the user's
//   free Support Zones. When this Creature is defeated, add a
//   "Magnetic Glove" from your discard pile to your hand."
//
//  Mechanics
//  ─────────
//   • Pre-search interrupt: hooks the engine's pre-deck-search
//     Surprise window (`surpriseBeforeOppDeckSearchTrigger`). Fires
//     INSIDE `actionAddCardFromDeckToHand` BEFORE the searched card
//     is spliced from opp's deck. Returning
//     `{ searchRedirected: true }` from `onSurpriseActivate` aborts
//     the original tutor — the Cybug BEE script moved the card to
//     its controller's hand itself, so the original caller does
//     nothing further.
//   • Activation cost: delete 1 "Magnetic Glove" from controller's
//     hand (preferred) or deck. The trigger gate refuses to prompt
//     without an available copy.
//   • Cross-side card transfer: opp's mainDeck → controller's hand,
//     animated via a zone-anchored `play_pile_transfer` with
//     `fromOwner`/`toOwner`. Opp's deck is reshuffled after the
//     splice — matches the search-and-reveal convention used by
//     every other deck-search path.
//   • Placement: standard Creature-Surprise — the engine's
//     `_activateSurprise` disposition places Cybug BEE into the
//     host Hero's first free Support Zone after `onSurpriseActivate`
//     returns.
//   • On-death recovery: pull 1 Magnetic Glove from discard to
//     hand, filtered to THIS specific Cybug BEE instance via
//     `instId` so multiple Cybugs don't trigger each other.
//   • Telekinesis disallowed: no real triggering search to redirect.
// ═══════════════════════════════════════════

const { ZONES } = require('./_hooks');
const { cybugKosten, recoverCybugFuel, hasCybugFuel } = require('./_cybug-shared');

const CARD_NAME = 'Cybug BEE';
const FUEL_CARD = 'Magnetic Glove';

/** Greift der Effekt in dieser Lage noch? Vor dem Bezahlen und noch einmal beim Auflösen gefragt. */
function wirkbar(ctx, sourceInfo) {
  const gs = ctx._engine.gs, pi = ctx.cardOwner;
  const oppIdx = sourceInfo?.searcher;
  if (!sourceInfo?.cardName || oppIdx == null || oppIdx === pi || !gs.players[oppIdx]) return false;
  // Hand-lock guard: `surpriseBeforeOppDeckSearchTrigger` already
  // rejects when locked, but a race could leave us mismatched. Asked
  // BEFORE paying so no Magnetic Glove is wasted on a redirect that
  // can't land.
  return !gs.players[pi].handLocked;
}

module.exports = {
  // Aktivierungskosten: vor dem Reaktionsfenster bezahlt, bei Negation nicht erstattet (Spielgestalter 22.12.2026).
  paySurpriseCost: cybugKosten(FUEL_CARD, wirkbar),

  isSurprise: true,
  activeIn: ['surprise', 'support'],

  canTelekinesisActivate: false,

  /**
   * Trigger: opp is about to add a named card from their deck to
   * their hand AND the controller can pay the Magnetic Glove cost.
   */
  surpriseBeforeOppDeckSearchTrigger(gs, ownerIdx, heroIdx, searchInfo, engine) {
    if (!searchInfo || searchInfo.searcher === ownerIdx) return false;
    if (!searchInfo.cardName) return false;
    // Hand-locked controllers can't fulfil "add the card to your
    // hand instead" — refuse to prompt so cost isn't wasted.
    if (gs.players[ownerIdx]?.handLocked) return false;
    if (engine?.borisHidesOpponentSide?.(ownerIdx)) return false;   // Boris: seine gesuchte Karte kann nicht auf unsere Hand
    return hasCybugFuel(engine, ownerIdx, FUEL_CARD);
  },

  /**
   * Kosten sind bezahlt (`paySurpriseCost`): steal the searched card from opp's
   * deck into the controller's hand. Returning
   * `{ searchRedirected: true }` aborts opp's tutor.
   */
  async onSurpriseActivate(ctx, sourceInfo) {
    const engine = ctx._engine;
    const gs = engine.gs;
    const pi = ctx.cardOwner;
    const ps = gs.players[pi];
    if (!ps) return null;

    const searchedCard = sourceInfo?.cardName;
    const oppIdx = sourceInfo?.searcher;
    if (!wirkbar(ctx, sourceInfo)) return null;
    const oppPs = gs.players[oppIdx];

    // Locate the named card in opp's deck (the caller's
    // `actionAddCardFromDeckToHand` already verified presence, but
    // re-check defensively).
    const deckIdx = (oppPs.mainDeck || []).indexOf(searchedCard);
    if (deckIdx < 0) return null;

    // Cross-side flight: opp's deck pile → my hand. The renderer
    // looks up the deck rect on opp's side (fromOwner) and the
    // hand rect on my side (toOwner), so the card visibly travels
    // across the table.
    //
    // BOTH `toHandIdx` AND `finalHandSize` are required for the
    // renderer's hand-landing projection to compute the correct
    // final slot position (the hand re-centers when a card is
    // added). Without `toHandIdx` the lookup falls back to the
    // hand container's geometric centre — the card visually lands
    // at the middle of the row instead of at its actual new slot.
    // The card is pushed to the END of the hand, so the landing
    // index is `ps.hand.length` BEFORE the push.
    const toHandIdx = (ps.hand?.length || 0);
    engine._broadcastEvent('play_pile_transfer', {
      fromOwner: oppIdx, toOwner: pi,
      cardName: searchedCard,
      from: 'deck', to: 'hand',
      toHandIdx,
      finalHandSize: toHandIdx + 1,
    });

    // Splice from opp's deck, push to controller's hand, track the
    // inst as an in-hand card on the controller's side.
    if (!(await engine.takeFromPile(oppPs, 'deck', deckIdx, { source: CARD_NAME, sourceOwner: pi }))) return;   // v820: Stapel-Schicht
    if (!ps.hand) ps.hand = [];
    const genommen = await engine.handZugang(ps, searchedCard, { von: 'fremdesDeck', source: CARD_NAME, originalOwner: oppIdx });   // v1396: aus dem GEGNERISCHEN Deck — keine Suche, nicht „from your deck“ (Als Ruling 25.9.)

    // Shuffle opp's deck post-search (standard search ritual).
    engine.shuffleDeck(oppIdx, 'main');

    engine.log('cybug_bee_steal', {
      player: ps.username,
      card: searchedCard,
      from: oppPs.username,
    });
    engine.sync();
    if (genommen) await engine.runHooks('onCardTakenFromOpponent', { takerPi: pi, fromZone: 'deck', cardName: searchedCard });   // Lilly: „add a card from your opponent's deck … to your hand"

    return { searchRedirected: true };
  },

  hooks: {
    onCreatureDeath: async (ctx) => {
      const death = ctx.creature;
      if (!death || !ctx.card) return;
      if (death.instId !== ctx.card.id) return;
      // Kontrolle statt Seite (Styx 28.9.): „your discard pile" = Kontrolleur beim Tod.
      const pi = death.controller ?? death.owner;
      await recoverCybugFuel(ctx._engine, pi, FUEL_CARD, CARD_NAME);
    },
  },
};
