// ═══════════════════════════════════════════
//  CARD EFFECT: "Tier 2 - Sickness"
//  Spell (Decay Magic / Magic Arts Lv2, Normal) — „Tiered Spells" (PP MBS1), Regeln: `_tier-shared.js`
//
//  "Your opponent must discard 1 card from their hand, if possible. If they cannot, they must discard the top card
//  of their deck instead. Your opponent may then draw as many cards as they discarded from their hand. For the rest
//  of the game, all "Tier 3 - Plague" Spells apply a Stack of Poison to all affected targets before resolving their
//  actual effects. This Spell can never be used as an additional Action."
//
//  Der Virus-Bonus gilt je Karte: abgeworfen wird aus der Hand, soviel da ist, der Rest oben vom Deck; nachgezogen
//  werden darf nur, was aus der Hand kam.
// ═══════════════════════════════════════════

const T = require('./_tier-shared');

const CARD_NAME = 'Tier 2 - Sickness';

const zahl = (gs) => 1 + T.bonus(gs, 'sickness');

module.exports = {
  // ★ CPU-Lücke (siehe `_cpu-leitplanken.js`): wer Rails für ein Deck mit dieser Karte baut, muss sie behandeln.
  cpuLuecke: 'Ob der Gegner durch das Nachziehen profitiert, wägt die CPU nicht ab; Virus-Bonus baut sie nicht gezielt auf.',

  blockedByFirstTurnProtection: true,
  nurEigeneZusatzaktion: true,

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine, gs = engine.gs, pi = ctx.cardOwner, heroIdx = ctx.cardHeroIdx;
      const hero = ctx.attachedHero || gs.players[pi]?.heroes?.[heroIdx];
      if (!hero?.name || engine.wirkerBesiegt(hero)) return;
      const gi = engine.opponentOf(pi), ps = gs.players[gi];
      const n = zahl(gs);
      await T.zeige(engine, 'sickness', { from: T.ortHeld(ctx.cardHeroOwner, heroIdx), pl: gi }, 900);
      const hand = engine.handSizeWithoutResolving(gi);
      const ausHand = Math.min(n, hand);
      let abgeworfen = 0;
      if (ausHand > 0) {
        await engine.actionPromptForceDiscard(gi, ausHand, { source: CARD_NAME, sourceOwner: pi });
        abgeworfen = Math.max(0, hand - engine.handSizeWithoutResolving(gi));
      }
      // Was die Hand nicht hergab, kommt oben vom Deck.
      if (n > hand) await engine.actionMillCards(gi, n - hand, { source: CARD_NAME, sourceOwner: pi });
      if (abgeworfen > 0 && (ps.mainDeck || []).length > 0 && !ps.handLocked && !ps.drawLocked) {
        const ja = await engine.promptGeneric(gi, {
          type: 'confirm', title: CARD_NAME, message: `Draw ${abgeworfen} card${abgeworfen === 1 ? '' : 's'}?`,
          confirmLabel: `Draw ${abgeworfen}`, cancelLabel: 'No', cancellable: true, cpuDispatch: CARD_NAME,
        });
        if (ja === true || ja?.confirmed) await engine.actionDrawCards(gi, abgeworfen, { source: CARD_NAME });
      }
      engine.log('tier_sickness', { player: ps.username, discarded: n });
      T.gibBonus(engine, pi, 'plague', CARD_NAME);
    },
  },

  cpuResponse(engine, art, daten) {
    if (art === 'generic' && daten?.type === 'confirm') return { confirmed: true };
    return undefined;
  },
};
