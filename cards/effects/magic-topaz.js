// COST-DISCARD-CHANNEL: n/a in dieser Datei — die Kosten („eine Karte
//   abwerfen, um das Juwel zu behalten") sitzen im geteilten Helfer
//   `_magic-gem-shared.js`, der den Kanal fuer alle sieben Gems
//   bedient (v1041).
// ═══════════════════════════════════════════
//  CARD EFFECT: "Magic Topaz"
//  Artifact (Reaction, Cost 5)
//
//  Play immediately when one of your Heroes
//  performs an Attack. Increase that Attack's
//  damage by 60.
//  You may discard a card from your hand to keep
//  this card in your hand. Once per turn.
//
//  Same arrow-modifier scaffolding as
//  Angelfeather Arrow — armAttackerWithArrow
//  pushes a `{ flatDamage: 60 }` rider onto the
//  attacker's `_armedArrows` list. Engine's
//  `_actionDealDamageImpl` reads it during the
//  damage pipeline and bumps each hit.
// ═══════════════════════════════════════════

const { arrowTriggerCondition, armAttackerWithArrow } = require('./_arrows-shared');
const { canPlayMagicGem, maybeKeepGemInHand, stempelGem } = require('./_magic-gem-shared');

const CARD_NAME = 'Magic Topaz';
const FLAT_DAMAGE_BONUS = 60;

module.exports = {
  isReaction: true,
  isArrow: true,

  // The engine's reaction chain auto-discards each non-initial link
  // after its resolve runs (see `_resolveReactionChain`). Topaz opts
  // out so the keep-in-hand prompt has time to redirect the card back
  // to hand instead of into the discard pile.
  skipPostResolveDiscard: true,

  // Strictly reactive — never proactively playable.
  canActivate: () => false,

  // Spielgestalter-Entscheidung 16.11.2026: „1 per turn" gilt ab dem Ausspielen (vor dem Kettenfenster) — auch ein danach negierter Topaz ist verbraucht (Engine: `_promptReactionsForChain`).
  stempelBeiAktivierung(engine, pi) { stempelGem(engine, pi, CARD_NAME); },

  reactionCondition: (gs, pi, engine, chainCtx) => {
    if (!canPlayMagicGem(gs, pi, CARD_NAME)) return false;
    return arrowTriggerCondition(gs, pi, engine, chainCtx);
  },

  resolve: async (engine, pi, _sel, _val, chain, idx) => {
    armAttackerWithArrow(engine, pi, chain, {
      flatDamage: FLAT_DAMAGE_BONUS,
      sourceCard: CARD_NAME,
    });
    engine.log('arrow_armed', {
      player: engine.gs.players[pi]?.username, arrow: CARD_NAME,
    });
    engine.sync();

    // Disposition: the engine's auto-discard is suppressed via
    // `skipPostResolveDiscard`, so we own the routing here.
    const { keepInHand } = await maybeKeepGemInHand(engine, pi, CARD_NAME);
    const ps = engine.gs.players[pi];
    if (!ps) return;
    if (keepInHand) {
      // „keep this card in your hand": sie war nie weg — kein „add" (Vampire on Fire, Albrecht), und aus Crestinas Vorrat gespielt bleibt sie dort.
      const vorrat = !!chain?.[idx]?.fromCreation;
      engine.handkarteZurueck(pi, CARD_NAME, { ausVorrat: vorrat }, vorrat ? {} : { originalOwner: engine.gs.players.indexOf(engine.handKartenBesitzerPs(ps, CARD_NAME)) });
      engine.log('magic_topaz_kept_in_hand', { player: ps.username });
    } else {
      engine.legeInStapel(engine.handKartenBesitzerPs(ps, CARD_NAME), 'discard', CARD_NAME);   // W64c: Ablage des permanenten Besitzers (gestohlene Handkarte)
    }
    engine.sync();
  },
};
