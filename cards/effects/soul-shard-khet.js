// ═══════════════════════════════════════════
//  CARD EFFECT: "Soul Shard Khet" (Body)
//  Creature (Summoning Magic Lv2, Normal, 100 HP)
//  Archetype: Soul Shards.
//
//  PASSIVE: This Creature's effects don't get
//    negated when it's summoned by the effect
//    of Necromancy.
//
//  ON SUMMON FROM DISCARD: you MAY immediately
//    summon a Creature from your discard pile
//    with any of your Heroes as an additional
//    Action.
//
//  Implementation note: the placed Creature
//  fires its full on-play / entering-zone
//  hooks (including its own discard-summon
//  trigger if it's another Soul Shard — Khet
//  passes `_summonedFromDiscard: true` in the
//  hookExtras so a chained Soul Shard correctly
//  detects the revive). Effects are NOT negated
//  by Khet — text doesn't say so.
//
//  HARD 1/TURN by name.
// ═══════════════════════════════════════════

const {
  canSummonSoulShard, markSoulShardSummoned, soulShardLimit,
  SOUL_SHARD_PILE_FUEL,
  soulShardEffectActivates_FromDiscard,
  markSoulShardEffectFired,
} = require('./_soul-shards-shared');
const { hasCardType, isSummonablePileCreature } = require('./_hooks');

const CARD_NAME = 'Soul Shard Khet';

/** Enumerate every (hero, free-slot) pair the player could host the
 *  Creature on — alive Hero, not frozen/stunned, meets level/school
 *  requirement, slot empty. One entry per individual free slot, so
 *  ALL free Support Zones of ALL eligible Heroes are offered as
 *  targets (standard summon-target highlighting), not just the
 *  leftmost slot per Hero. */
function eligibleHostSlots(engine, pi, creatureCardData) {
  const ps = engine.gs.players[pi];
  if (!ps) return [];
  const out = [];
  // Kontrolle statt Seite (Styx 28.9.): „with any of your Heroes" — alle
  // Helden, die `pi` kontrolliert; physische Adresse, `owner` = Seite.
  for (const { physOwner, heroIdx: hi, hero: h } of engine.heroesControlledBy(pi)) {
    if (!h?.name || h.hp <= 0) continue;
    const summon = require('./_summon-eligibility');
    if (!summon.heroAgiert(h)) continue;   // wie Soul Shard Ka: der Hero beschwört, er muss aktionsfähig sein
    if (summon.heroActionLocked(engine, pi, hi, physOwner)) continue;   // als additional Action: Aktionssperren, Duigno, Mission ohne Ladung
    if (!engine.heroMeetsLevelReq(physOwner, hi, creatureCardData, { pileSide: 'discard' })) continue;   // Lethe: Level im Ablagestapel
    if (!engine.beschwoerHeldBedingungOk(creatureCardData.name, physOwner, hi, pi)) continue;   // NECRO-02 (17.11.2026): Helden-Voraussetzung der Beschwörung (Spirits)
    // W63a (Al, 22.10.2026: Alices Effekt gilt fuer ALLE Beschwoerungs-Effekte; „erst die geteilte Zone, DANN die erste leere"): freie Zonen UND — mit
    // Alice-Teilung des Beschwoerers — die Zone einer GLEICHNAMIGEN Creature (`engine.beschwoerZonenFuer`).
    for (const zz of engine.beschwoerZonenFuer(pi, creatureCardData.name, { seite: physOwner, heroIdx: hi, nurBasis: true, namedHeroesOnly: true })) {
      out.push({ owner: physOwner, heroIdx: hi, slotIdx: zz.slotIdx, heroName: h.name, ...(zz.shared ? { shared: true, stackDepth: zz.stackDepth } : {}) });
    }
  }
  return require('./_alice-shared').geteiltZuerst(out);
}

module.exports = {
  activeIn: ['support'],
  bypassNecromancyNegation: true,
  canSummon: canSummonSoulShard,
  ...soulShardLimit(CARD_NAME),   // 1 je Zug ab dem Eintritt
  cpuMeta: { pileFuel: SOUL_SHARD_PILE_FUEL },
  // Sandy Blob gate — effect only runs when summoned from discard.
  summonEffectActivates: soulShardEffectActivates_FromDiscard,

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      markSoulShardSummoned(gs, pi, CARD_NAME);
      if (!ctx._summonedFromDiscard) return;

      const ps = gs.players[pi];
      if (!ps?.discardPile?.length || require('./_pfad-shared').ablageAusgangGesperrt(engine, pi)) return;   // The Eye of Ren, Stäbe, Knight of Kings [B]: nichts verlässt die Ablage

      // Step 1: build a gallery of distinct Creature names in the
      // own discard pile that can ALSO be summoned by at least one
      // alive Hero (level/school requirement). Names with no eligible
      // host get filtered out — picking them would just fizzle.
      const cardDB = engine._getCardDB();
      const seen = new Set();
      const gallery = [];
      for (const name of ps.discardPile) {
        if (!engine.darfAusAblageAufsFeld(name)) continue;   // v1389: Gigantisaur, Ifrit
        if (seen.has(name)) continue;
        const cd = cardDB[name];
        if (!cd || !isSummonablePileCreature(cd, name)) continue;
        if (!engine.isCreatureSummonable(name, pi)) continue;
        if (eligibleHostSlots(engine, pi, cd).length === 0) continue;
        seen.add(name);
        gallery.push({ name, source: 'discard' });
      }
      if (gallery.length === 0) return;

      const pick = await engine.promptGeneric(pi, {
        type: 'cardGallery',
        cards: gallery,
        title: CARD_NAME,
        description: 'Choose a Creature in your discard pile to summon as an additional Action.',
        cancellable: true,
      });
      if (!pick || pick.cancelled || !pick.cardName) return;
      const chosenName = pick.cardName;
      const chosenCd = cardDB[chosenName];
      if (!chosenCd) return;

      // Step 2: pick a host slot — every free Support Zone of every
      // eligible Hero is offered (standard summon targeting).
      const hosts = eligibleHostSlots(engine, pi, chosenCd);
      if (hosts.length === 0) return;
      let chosenHost;
      if (hosts.length === 1) {
        chosenHost = hosts[0];
      } else {
        const zones = hosts.map(h => ({
          owner: h.owner,   // Kontrolle statt Seite (Styx 28.9.)
          heroIdx: h.heroIdx, slotIdx: h.slotIdx,
          label: `${h.heroName} — Support ${h.slotIdx + 1}${h.shared ? ` (×${h.stackDepth})` : ''}`,
          ...(h.shared ? { shared: true, stackDepth: h.stackDepth } : {}),
        }));
        const zp = await ctx.promptZonePick(zones, {
          title: CARD_NAME,
          description: `Place ${chosenName} into which Support Zone?`,
          cancellable: true,
        });
        if (!zp) return;
        chosenHost = hosts.find(h => h.owner === (zp.owner ?? pi) && h.heroIdx === zp.heroIdx && h.slotIdx === zp.slotIdx)
          || hosts[0];
      }

      // Splice from discard, then summon via the canonical helper so
      // the placed Creature gets full on-play / entering-zone hooks.
      // Pass `_summonedFromDiscard: true` so a chained Soul Shard
      // correctly fires its own discard-trigger.
      // v1389: über die EINE Ablage-Stelle (Signal, Sperre, Rückgabe).
      const placeRes = await engine.summonFromDiscard(pi, pi, chosenName, chosenHost.heroIdx, chosenHost.slotIdx, {
        source: CARD_NAME, flug: false,
        heldSeite: chosenHost.owner,   // Kontrolle statt Seite (Styx 28.9.)
        summonOpts: { alsZusatzaktion: true },   // meldet die ausgeführte Zusatzaktion (Pharaoh, Hat of Madness …) und bucht die Mission-Ladung
        hookExtras: { _summonedBySoulShard: true, _isNormalSummon: false },
      });
      if (!placeRes) return;

      engine._broadcastEvent('summon_effect', {
        owner: chosenHost.owner, heroIdx: chosenHost.heroIdx,
        zoneSlot: placeRes.actualSlot, cardName: chosenName,
      });
      // Necromancy logs an additional-action use for animation/CPU
      // consistency — mirror that here so the same hooks fire.
      await engine.runHooks('onActionUsed', {
        actionType: 'creature', source: CARD_NAME, playerIdx: pi,
        cardName: chosenName, heroIdx: chosenHost.heroIdx,
        _skipReactionCheck: true,
      });
      await engine.runHooks('onAdditionalActionUsed', {
        actionType: 'creature', source: CARD_NAME, playerIdx: pi,
        cardName: chosenName, heroIdx: chosenHost.heroIdx, heroOwner: chosenHost.owner,
        _skipReactionCheck: true,
      });
      // Effect fully committed — Sandy Blob marker.
      markSoulShardEffectFired(ctx);
      engine.log('soul_shard_khet_revive', {
        player: ps.username, revived: chosenName,
        heroIdx: chosenHost.heroIdx, zoneSlot: placeRes.actualSlot,
      });
      engine.sync();
    },
  },
};
