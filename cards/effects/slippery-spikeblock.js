// ═══════════════════════════════════════════
//  CARD EFFECT: "Slippery Spikeblock"
//  Creature (Summoning Magic Lv0, 1 HP — Slippery)
//
//  At the beginning of each of your turns, slide
//  this Creature into the free Support Zone of an
//  adjacent Hero (if possible).
//
//  When this Creature is moved into a different
//  Hero's Support Zone, deal 80 damage to the
//  OPPONENT'S Hero in the same column as the
//  destination Hero (i.e. opp's heroIdx === this
//  Creature's new heroIdx).
//
//  Lv0 / 1 HP — the value is the slide-damage
//  cadence, not the body. Pairs with Slippery Ice
//  / Skates for free repositioning chips.
// ═══════════════════════════════════════════

const { onSlipperyTurnStart, slipperyOnMoveGate } = require('./_slippery-shared');

const CARD_NAME = 'Slippery Spikeblock';
const HIT_DAMAGE = 80;

/** Die Wirkung auf „the opponent's Hero in the same position" (Skill Test: der gewählte Gegner). */
async function gegenueberWirken(ctx) {
  const engine = ctx._engine;
  const pi = ctx.cardOwner;
  const gegenueber = engine.gegenueberHeld(ctx.card, pi);   // „the opponent's Hero in the same position": Brettseite gegenüber, vom Gegner kontrolliert
  if (!gegenueber) return;
  const { owner: oi, heroIdx: myHeroIdx, hero: oppHero } = gegenueber;

  // Ice-block crash animation on the opp Hero, then 80 damage.
  // Visual sequence is timed so the impact frame lines up with the
  // damage floater (client-side: `ice_block_crash` keyframes peak
  // at ~50% of 600ms).
  engine._broadcastEvent('play_zone_animation', {
    type: 'ice_block_crash', owner: oi, heroIdx: myHeroIdx, zoneSlot: -1,
  });
  await engine._delay(380);

  const source = { name: CARD_NAME, owner: pi, heroIdx: ctx.card.heroIdx };
  // `festesZiel`: trifft immer exakt das Gegenueber — kein anderes
  // Ziel, also schuetzt weder Submerged noch Dive Down (Als Ruling 9.10.).
  await engine.actionDealDamage(source, oppHero, HIT_DAMAGE, 'creature', { festesZiel: true, ohneWahl: true });

  const ps = engine.gs.players[pi];
  engine.log('slippery_spikeblock_hit', {
    player: ps?.username, column: myHeroIdx, damage: HIT_DAMAGE,
  });
  engine.sync();
}

module.exports = {
  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: {
    impact: { type: 'ice_block_crash' }, impactMs: 260,
  },

  activeIn: ['support'],

  hooks: {
    onTurnStart: onSlipperyTurnStart,

    onCardEnterZone: async (ctx) => {
      if (!slipperyOnMoveGate(ctx)) return;
      const pi = ctx.cardOwner;
      await ctx._engine.mitGewaehltemGegner(pi, CARD_NAME, 'Hit the Hero in the same position of which opponent?', () => !!ctx._engine.gegenueberHeld(ctx.card, pi), () => gegenueberWirken(ctx));
    },
  },
};
