// ═══════════════════════════════════════════
//  CARD EFFECT: "Visionary Genius Heinz"
//  Hero — Active effect (HOPT).
//
//  You may once per turn discard up to 4 copies
//  of the SAME card name from your hand to draw
//  that many cards.
//
//  Flow (single in-place click-to-mark prompt):
//   1. All hand cards are highlighted. Player
//      clicks a card to mark it for discard.
//   2. The first click locks the card NAME —
//      every hand card with a different name
//      dims and becomes un-clickable. Further
//      clicks toggle copies of the SAME name on
//      and off.
//   3. The confirm button shows "Discard X" with
//      X = current marked count, capped at 4.
//   4. Cancel / Esc aborts. Confirm discards
//      every marked card, then draws X.
//   5. Toggling the LAST marked card off re-
//      enables every hand card (the lock lifts).
//
//  Implementation:
//   • One `handPick` prompt with `nameLock-
//     OnFirstSelect: true` — the client renders
//     the dynamic eligibility, dimming, and the
//     "Discard X" button label.
//   • Discards selected indices in descending
//     order so each splice doesn't shift the
//     remaining picks.
//   • 300ms breathing pause before
//     `actionDrawCards` so the client commits
//     the post-discard state separately from
//     the first draw — without it, React 18
//     batches the two sync events and the first
//     draw lands without its hand-fly-in
//     animation (same fix shape as Triceras).
// ═══════════════════════════════════════════

const { sameCardName } = require('./_hooks');   // [B]/[W] sind Kopien derselben Karte

const CARD_NAME = 'Visionary Genius Heinz';
const MAX_DISCARDS = 4;

module.exports = {
  activeIn: ['hero'],
  heroEffect: true,

  // CPU rough threat: averages ~2 draws per activation when the
  // archetype is set up. Lower bound 1, upper bound 4 — the gate
  // already evaluates the actual hand state, so this is just a
  // ballpark for the recon prior.
  supportYield() {
    return { drawsPerTurn: 2 };
  },

  canActivateHeroEffect(ctx) {
    const pi = ctx.cardOwner;
    const ps = ctx.players[pi];
    if (!ps) return false;
    // D1 (Regel von Al): "discard up to 4 copies ... to draw that many" ist ein Mischeffekt (der Abwurf ist eigenstaendig - es gibt Decks,
    // die abwerfen wollen): unter Hand-/Zieh-Sperre bleibt die Aktivierung moeglich, man wirft dann nur ab. (Z6 H04-16 hatte das
    // gesperrt, davor galt nur `handLocked`.) Tuscan Artist: Heinz kann 1 oder 4 Kopien waehlen, bleibt also ebenfalls nutzbar.
    return (ps.hand?.length || 0) >= 1;
  },

  async onHeroEffect(ctx) {
    const engine = ctx._engine;
    const pi = ctx.cardOwner;
    const ps = ctx.players[pi];
    if (!ps || (ps.hand?.length || 0) < 1) return false;

    const eligibleIndices = (ps.hand || []).map((_, i) => i);
    const result = await engine.promptGeneric(pi, {
      type: 'handPick',
      costFor: CARD_NAME,   // ★ v1041: Kosten-Abwurf-Lernkanal
      costKind: 'draw',
      title: CARD_NAME,
      description: 'Click a card in your hand. Click further copies of the same card to mark them too. Click again to unmark. Up to 4 total.',
      eligibleIndices,
      minSelect: 1,
      maxSelect: MAX_DISCARDS,
      // Engages the client's name-lock UX: after the first click,
      // only same-name copies ([B]/[W] ignored) are clickable, and the confirm button
      // becomes "Discard X" where X = current marked count.
      nameLockOnFirstSelect: true,
      cancellable: true,
      confirmLabel: 'Discard',
    });
    if (!result || result.cancelled
        || !Array.isArray(result.selectedCards)
        || result.selectedCards.length === 0) {
      return false;
    }

    // Defensive — every selected card should share the same name
    // (the client enforced the lock), but verify.
    const targetName = result.selectedCards[0].cardName;
    const picked = result.selectedCards.filter(s => sameCardName(s.cardName, targetName)).slice(0, MAX_DISCARDS);
    if (picked.length === 0) return false;

    // Sort descending so each splice doesn't shift remaining indices.
    picked.sort((a, b) => b.handIndex - a.handIndex);

    // ★ W74c: Boris darf den Abwurf ignorieren — einmal gefragt (vor dem ersten Abwurf), die Antwort gilt für den ganzen Stapel. Die Wirkung hängt an der
    // ANZAHL der abgeworfenen Karten ("that many", "the same number"): bei Verzicht 0, der Effekt endet ohne Wirkung.
    // Aktiviert ist der Effekt trotzdem (Sperre gestempelt) — er läuft nur mit 0 abgeworfenen Karten und zieht deshalb nichts.
    if (await engine.borisVerzicht(pi, picked.length, { source: CARD_NAME, skipVoidsEffect: true })) {
      engine.log('heinz_research', { player: ps.username, cardName: targetName, discarded: 0, drew: 0, borisSkipped: true });
      engine.sync();
      return true;
    }

    // v696: Flug (vom exakten Hand-Slot) und Abwurf-Takt (0,5 s je
    // Karte) kommen aus `actionDiscardHandCard` selbst — der frühere
    // eigene Broadcast + 120-ms-Stagger ist entfallen.
    let discarded = 0;
    await engine.abwurfStapel(pi, picked.length, { source: CARD_NAME }, async () => {   // EIN Vorgang (Cute Bunny)
    for (const { cardName, handIndex } of picked) {
      // Re-resolve the index — a chained hook between picks could
      // have shifted the hand. Fall back to first-by-name.
      let resolvedIdx = handIndex;
      if (resolvedIdx == null || resolvedIdx < 0
          || resolvedIdx >= ps.hand.length || ps.hand[resolvedIdx] !== cardName) {
        resolvedIdx = ps.hand.indexOf(cardName);
      }
      if (resolvedIdx < 0) continue;
      const ok = await engine.actionDiscardHandCard(pi, cardName, resolvedIdx, {
        source: CARD_NAME,
      });
      if (!ok) continue;
      discarded++;
    }
    });
    if (discarded === 0) return false;

    // Breathing room before the draws so the client commits the
    // post-discard state separately from the first draw — same fix
    // applied to Triceras. Without this, React 18 batches the
    // discard-shrink and the iter-0 draw-grow into a single render
    // and the first card's hand-fly-in animation is skipped.
    await engine._delay(300);
    await engine.actionDrawCards(pi, discarded);

    engine.log('heinz_research', {
      player: ps.username, cardName: targetName, discarded, drew: discarded,
    });
    engine.sync();
    return true;
  },
};
