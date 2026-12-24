// ═══════════════════════════════════════════
//  CARD EFFECT: "Chosen Sacrifice"
//  Creature (Summoning Magic Lv0, 20 HP)
//
//  "When you would sacrifice a Creature you control, you may instead
//   sacrifice this Creature in your hand. When you sacrifice this
//   Creature, draw 1 card OR gain 4 Gold."
//
//  ── Substitute-from-hand ──
//  `sacrificableFromHand: true` is the engine marker (read by
//  `_collectSacrificeCandidates` → `_getHandSacrificeSubstitutes`) that
//  injects this card, while it sits in hand, as a selectable tribute in
//  EVERY "sacrifice a Creature you control" picker — rendered as a
//  clickable hand card (`type: 'hand'`, the Rocky Slime mixed-target
//  pattern). Hand substitutes are EXEMPT from the cost's filter (e.g.
//  "not summoned this turn"), matching "you may INSTEAD sacrifice this".
//
//  PRECONDITION (Als Ruling): the substitution requires a LEGAL TRIBUTE
//  FOR THAT COST on the board — "When you WOULD sacrifice a Creature you
//  control" presupposes a sacrifice that could actually happen. Not
//  merely any Creature: the board Creature must survive the cost's own
//  filter (e.g. "not summoned this turn") and must not be the Creature
//  whose effect is being paid for. With no such tribute this card is NOT
//  offered at all. Enforced centrally in `_collectSacrificeCandidates`,
//  so it holds for every sacrifice cost in the game rather than per card.
//  The substitute itself stays exempt from that filter — the restriction
//  describes the tribute being REPLACED, not the replacement.
//
//  ── On-sacrifice reward ──
//  Fires whenever THIS instance is sacrificed (from hand via the
//  substitution, or from the board if it was summoned and later
//  sacrificed). The self-instance check (`creature.id === card.id`)
//  means a SEPARATE copy being sacrificed doesn't trigger it — but
//  unlike a "whenever a Creature is sacrificed" board passive, this IS
//  meant to fire for its own sacrifice ("When you sacrifice THIS
//  Creature"). Mandatory choice: draw 1 OR gain 4 Gold.
// ═══════════════════════════════════════════

// Als Ruling 17.8. ("Tuscan Aristocrat"): eine Gold-OPTION faellt weg,
// solange der Gewinn gesperrt ist — statt eine Wahl anzubieten, die
// nichts bringt. Auslegung in `_gold-block-shared.js`.
const { goldGainWouldBeBlocked } = require('./_gold-block-shared');
const { waehlePfad, ziehenGesperrt } = require('./_pfad-shared');

const CARD_NAME = 'Chosen Sacrifice';

module.exports = {
  activeIn: ['hand', 'support'],

  // Engine: usable as a substitute sacrifice straight from hand.
  sacrificableFromHand: true,

  hooks: {
    onCreatureSacrificed: async (ctx) => {
      // Only THIS instance's own sacrifice (a different copy doesn't
      // trigger the reward).
      if (ctx.creature?.id !== ctx.card.id) return;
      const engine = ctx._engine;
      const pi = ctx.cardController ?? ctx.cardOwner;
      const ps = engine.gs.players[pi];
      if (!ps) return;
      // „When you sacrifice this Creature": erst wenn sie wirklich weg ist (Barrier of Undying rettet sie); aus der Hand geopfert sofort.
      await engine.nachOpfer(ctx.creature, async () => {
        // Spielgestalter-Entscheidung 18.11.2026 (allgemeine Regel, `_pfad-shared.js`): jede Option fällt weg, solange ihr Weg gesperrt ist — Gold bei gesperrtem Goldgewinn (Ruling 17.8.), Karte bei
        // Hand-/Zieh-Sperre (früher blieb „Draw" wählbar und zog nichts). Genau ein freier Weg → automatisch, ohne Menü; kein Weg frei → wie bisher „draw" (läuft ins Leere, kein Menü mehr).
        const res = await waehlePfad(engine, pi, [
          { id: 'draw', label: '🃏 Draw 1 card', offen: !ziehenGesperrt(engine, pi, 1) },
          { id: 'gold', label: '💰 Gain 4 Gold', offen: !goldGainWouldBeBlocked(engine, pi) },
        ], {
          title: CARD_NAME,
          description: 'You sacrificed Chosen Sacrifice — choose your reward:',
          cancellable: false,
          gerrymanderEligible: true,
        });
        const mode = res.id || 'draw';
        if (mode === 'gold') {
          await engine.actionGainGold(pi, 4);
        } else {
          await engine.actionDrawCards(pi, 1);
        }
        engine.log('chosen_sacrifice_reward', { player: ps.username, reward: mode });
        engine.sync();
      });
    },
  },

  cpuMeta: {
    // A 20-HP body whose whole job is to be thrown away — its sacrifice
    // pays a card draw OR 4 Gold, so it's worth clearly more dead than
    // alive (net-positive to sacrifice).
    onDeathBenefit: 20,
  },
};
