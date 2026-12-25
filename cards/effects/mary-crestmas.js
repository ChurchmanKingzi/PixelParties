// COST-DISCARD-CHANNEL: n/a — der GEGNER wirft ab (v1041)
// ═══════════════════════════════════════════
//  HERO EFFECT: "Mary Crestmas"  (Crestmas, Crystals)
//
//  ① Whenever you add one or more cards from
//    your hand to your opponent's hand, you may
//    draw the same number of cards.
//  ② Once per turn, when this Hero would take
//    damage, you may force your opponent to
//    discard a card originally owned by you from
//    their hand to negate that damage.
//
//  Implementation:
//   • Listener (a) hooks `onCardsTransferredToOppHand`
//     (one giving = one trigger, `engine.alsEineGabe`)
//     and offers ONE draw of the same number of cards —
//     so "draw 2 or 3 cards" (Tuscan Artist) and
//     Intrude see the whole draw.
//   • Listener (b) hooks `beforeDamage`, gated
//     to Mary herself + a per-turn HOPT. The
//     "may" prompt opens only when opp has at
//     least one originally-Mary-side card in
//     hand to discard; otherwise the trigger
//     silently skips.
// ═══════════════════════════════════════════

const CARD_NAME = 'Mary Crestmas';

/** Handplätze des Gegners mit Karten, die ursprünglich `pi` gehören — über die Herkunftsmarke des Platzes und ohne die Karte, die er gerade spielt. */
const meineBeimGegner = (engine, pi, ops) => engine._handIndizesOhneAufloesende(ops).filter(i => engine._handOriginAt(ops, i) === pi);

module.exports = {
  // CPU: confirm this Hero's beneficial "you may" prompts (draw-on-transfer,
  // negate-damage) — the default brain declines cancellable confirms raised
  // outside a card-cast (these are passive trigger hooks), which would
  // otherwise make both effects no-ops for the CPU. (Title must equal the
  // card name for this lookup.)
  cpuResponse(engine, kind, promptData) {
    // KEINE !showCard-Bedingung: promptConfirmEffect defaultet showCard
    // inzwischen IMMER auf den Kartennamen — die alte Bedingung war nie
    // erfüllt und der Confirm wurde still declined (Barker-Bugklasse).
    if (promptData?.type === 'confirm') return { confirmed: true };
    return undefined;
  },
  activeIn: ['hero'],

  hooks: {

    /**
     * Effect ①: draw on hand-to-opp-hand transfers initiated by
     * Mary's controller. The hook fires once per giving, however
     * many cards it moved.
     */
    onCardsTransferredToOppHand: async (ctx) => {
      const engine = ctx._engine;
      const pi = ctx.cardOwner;
      // Only fire when WE are the giver — receiving cards from opp
      // doesn't count.
      if (ctx.fromPi !== pi) return;
      const hero = ctx.attachedHero;
      if (!hero?.name || hero.hp <= 0) return;
      const ps = engine.gs.players[pi];
      const n = ctx.anzahl;
      if (!ps || !require('./_draw-block-shared').ziehFrageLohnt(engine, pi, n)) return;

      const verschenkt = n > 1 ? `${n} cards` : (ctx.cardNames[0] || 'A card');
      const confirmed = await ctx.promptConfirmEffect({
        title: CARD_NAME,
        message: `${verschenkt} just left your hand for ${engine.gs.players[ctx.toPi]?.username || 'your opponent'}'s. Draw ${n} card${n === 1 ? '' : 's'}?`,
      });
      if (!confirmed) return;

      await engine.actionDrawCards(pi, n);
      engine.log('mary_crestmas_draw', {
        player: ps.username, transferred: verschenkt,
      });
      engine.sync();
    },

    /**
     * Effect ②: pre-damage HOPT-gated negation. Targets Mary
     * specifically — incoming damage to other heroes / creatures on
     * the same side doesn't trigger this. The "may" confirm opens
     * only when opp actually has an originally-pi-side card to
     * discard, otherwise the trigger fizzles silently and HOPT is
     * preserved.
     */
    beforeDamage: async (ctx) => {
      const inst = ctx.card;
      if (!inst) return;
      if (ctx._engine.gs.players[ctx.cardOwner]?._maryNegateUsed === ctx._engine.gs.turn) return;   // „Once per turn" (jeder Zug, auch der des Gegners), v1275: pro Spieler

      const engine = ctx._engine;
      const pi = ctx.cardOwner;
      const oi = engine.opponentOf(pi);
      // „this Hero" auf der Brettseite (uebernommen: beim Gegner), Styx 28.9.
      const myHero = ctx.attachedHero;
      if (!myHero || myHero.hp <= 0) return;
      // The hook fires for every damage event in the engine — only
      // react when the target IS Mary herself.
      if (ctx.target !== myHero) return;
      if (!(ctx.amount > 0) || ctx.cancelled) return;   // „would take damage": 0 Schaden oder schon negiert ist keiner

      // Mary needs an opp-hand card originally owned by us to use
      // as the discard cost.
      const ops = engine.gs.players[oi];
      if (!ops || meineBeimGegner(engine, pi, ops).length === 0) return;

      // Unnegierbarer Schaden (Club of Gobbo …): erlaubt, aber mit dem üblichen Hinweis
      const hinweis = ctx.cannotBeNegated ? `${engine._nutzlosHinweis({ cannotBeNegated: true, cannotBeReduced: ctx.cannotBeReduced }, 'damage')} ` : '';
      const confirmed = await ctx.promptConfirmEffect({
        title: CARD_NAME,
        message: `${myHero.name} would ${ctx.amount >= 100000 ? 'be defeated' : `take ${ctx.amount} damage`}. ${hinweis}Force ${ops.username} to discard one of your originally-owned cards from their hand to negate it?`,
      });
      if (!confirmed) return;

      // Force the opp to discard one of their originally-pi-owned
      // hand cards via `forceDiscard` with eligibility filter. The
      // discard is mandatory (forceDiscard, non-cancellable) once
      // Mary's controller commits — opp picks WHICH card.
      // Re-collect indices in case the hand mutated mid-prompt.
      let reEligible = meineBeimGegner(engine, pi, ops);
      if (reEligible.length === 0) return;

      // ★ W74c: ERST Erstrunden-Schutz und Ambush the Scout (das Fenster fehlte hier), DANN Boris des Gegners. Ignoriert der Gegner den erzwungenen
      // Abwurf per Boris, wird nichts abgeworfen — der Abwurf ist Marys Preis, die Schadens-Negation gilt trotzdem (Kosten überspringen negiert
      // den Effekt nicht; Rückfrage an Al).
      if (engine.gs.firstTurnProtectedPlayer === oi) return;
      if (await engine.checkHandInteractionReaction(oi, 'discard', { byPi: pi, count: 1, sourceName: CARD_NAME })) { engine.gs.players[pi]._maryNegateUsed = engine.gs.turn; return; }   // negiert: verbraucht
      reEligible = meineBeimGegner(engine, pi, ops);   // Stand nach dem Fenster
      if (reEligible.length === 0) return;
      const borisIgnoriert = await engine.borisVerzicht(oi, 1, { source: CARD_NAME, sourceOwner: pi });

      let dRes = { cardName: null };
      if (!borisIgnoriert) {
        dRes = await engine.promptGeneric(oi, {
          type: 'forceDiscard',
          title: CARD_NAME,
          description: `${ops.username}, discard one of your opponent's originally-owned cards to negate ${ctx.amount} damage to ${myHero.name}.`,
          instruction: 'Click a highlighted card in your hand to discard it.',
          eligibleIndices: reEligible,
          cancellable: false,
        });
        if (!dRes || dRes.cardName == null) return;

        const ok = await engine.actionDiscardHandCard(oi, dRes.cardName, dRes.handIndex, {
          source: CARD_NAME,
          sourceOwner: pi,   // W74c: fremder Zwangsabwurf (das Ambush-Fenster lief oben)
          _skipHandInteractionCheck: true,
        });
        if (!ok) return;
      }

      // Cost paid — claim Mary's HOPT and cancel the damage.
      engine.gs.players[pi]._maryNegateUsed = engine.gs.turn;   // v1275: pro Spieler
      if (await engine._passivAusloesungNegiert(CARD_NAME, pi, ctx.cardHeroIdx, { quelle: ctx.source })) { engine.sync(); return; }   // „may … to negate": kettbar (Unguarded Gate)
      if (!ctx.cannotBeNegated) ctx.setAmount(0);   // „negate that damage": nur der Schaden, Zusatzwirkungen (Freeze von Icebolt …) bleiben
      engine.log('mary_crestmas_negate', {
        player: engine.gs.players[pi]?.username,
        attacker: ctx.source?.name || 'unknown',
        forcedDiscard: dRes.cardName,
      });
      engine.sync();
    },
  },
};
