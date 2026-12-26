// ═══════════════════════════════════════════
//  CARD EFFECT: "Soul Shard Ib" (Heart)
//  Creature (Summoning Magic Lv1, Normal, 50 HP)
//  Archetype: Soul Shards.
//
//  PASSIVE: This Creature's effects don't get
//    negated when it's summoned by the effect
//    of Necromancy.
//
//  ON SUMMON FROM DISCARD: heal the corresponding
//    Hero's HP for 40 × the number of different
//    Creatures in your discard pile.
//
//  "Corresponding Hero" = Ib's host (the Hero
//  whose Support Zone now contains Ib). For
//  Necromancy revives that's the Necromancy
//  Hero; for hand plays it's whichever Hero the
//  player picked.
//
//  HARD 1/TURN by name.
// ═══════════════════════════════════════════

const {
  canSummonSoulShard, markSoulShardSummoned, soulShardLimit,
  distinctCreatureNamesInDiscard,
  SOUL_SHARD_PILE_FUEL,
  soulShardEffectActivates_FromDiscard,
  markSoulShardEffectFired,
} = require('./_soul-shards-shared');

const CARD_NAME = 'Soul Shard Ib';
const HEAL_PER_CREATURE = 40;

module.exports = {
  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: {
    impact: { type: 'heal_sparkle' }, impactMs: 260,
  },

  activeIn: ['support'],
  bypassNecromancyNegation: true,
  canSummon: canSummonSoulShard,
  ...soulShardLimit(CARD_NAME),   // 1 je Zug ab dem Eintritt
  cpuMeta: { pileFuel: SOUL_SHARD_PILE_FUEL },
  // Sandy Blob gate — heal effect only runs when summoned from discard.
  summonEffectActivates: soulShardEffectActivates_FromDiscard,

  cpuResponse(engine, kind, promptData) {
    if (kind === 'generic' && promptData?.type === 'confirm' && promptData?.title === CARD_NAME) return true;
    return undefined;
  },

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      markSoulShardSummoned(gs, pi, CARD_NAME);
      if (!ctx._summonedFromDiscard) return;

      const heroIdx = ctx.cardHeroIdx;
      // Kontrolle statt Seite (Styx 28.9.): „the corresponding Hero" steht in
      // der Spalte, in der Ib liegt — bei seitenfremder Beschwoerung die Gegenseite.
      const feld = ctx.cardHeroOwner ?? pi;
      const hero = gs.players[feld]?.heroes?.[heroIdx];
      if (!hero?.name || hero.hp <= 0) return;

      const distinct = distinctCreatureNamesInDiscard(engine, pi);
      if (distinct <= 0) return;
      const healAmount = HEAL_PER_CREATURE * distinct;
      if (!engine.heilZielLegal({ type: 'hero', owner: feld, heroIdx }, ctx.card)) return;   // volle HP: kein legales Heilziel (Entscheidung 178)

      // „you may heal"
      const will = await engine.promptGeneric(pi, {
        type: 'confirm', title: CARD_NAME, showCard: CARD_NAME,
        message: `Heal ${hero.name} for ${healAmount} HP?`,
        confirmLabel: '💚 Heal!', cancelLabel: 'No', cancellable: true, gerrymanderEligible: true,
      });
      if (!will || will.cancelled || will.confirmed === false) return;
      if (hero.hp <= 0) return;

      // Heal animation on the host's portrait.
      engine._broadcastEvent('play_zone_animation', {
        type: 'heal_sparkle', owner: feld, heroIdx, zoneSlot: -1,
      });
      await engine._delay(280);

      const source = { name: CARD_NAME, owner: pi, heroIdx, cardInstance: ctx.card };
      await engine.actionHealHero(source, hero, healAmount);

      // Effect fully committed — Sandy Blob marker.
      markSoulShardEffectFired(ctx);
      engine.log('soul_shard_ib_heal', {
        player: gs.players[pi]?.username, hero: hero.name,
        distinctCreatures: distinct, healed: healAmount,
      });
      engine.sync();
    },
  },
};
