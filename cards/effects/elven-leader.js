// ═══════════════════════════════════════════
//  CARD EFFECT: "Elven Leader"
//  Creature (Summoning Magic Lv2) — 50 HP
//
//  HOPT creature effect: choose a target and deal
//  50 damage. Then repeat as many times as you
//  control Creatures OTHER than Leader itself.
//
//  Repeat semantics:
//    - Base: 1 damage instance (the first target).
//    - Extra repeats: current count of other
//      Creatures you control, re-evaluated at the
//      START of the effect. Creatures dying during
//      the cascade do NOT change the planned
//      repeat count — that would let Leader kill
//      its own retinue and shrink the cascade
//      mid-fire, which nobody wants.
//    - Each iteration re-prompts for a fresh
//      target. Als Ruling (Al 26.10.): NUR die
//      ERSTE Wahl ist abbrechbar (Abbruch = die
//      Fähigkeit wird nicht eingesetzt, nichts
//      verbraucht); die Wiederholungen („Repeat
//      this effect …") sind Pflicht und nicht mehr
//      abbrechbar. Hat der Spieler keine legalen
//      Ziele mehr, endet die Schleife.
// ═══════════════════════════════════════════

const { hasCardType } = require('./_hooks');

const CARD_NAME = 'Elven Leader';
const DAMAGE    = 50;

/**
 * Count Creatures (any archetype) that `ownerIdx` controls in support
 * zones, excluding a specific instance (Leader itself). Face-down and
 * Token/Creature cards are all counted — the card text doesn't
 * discriminate.
 */
function countOtherCreatures(engine, ownerIdx, exceptInstId) {
  const cardDB = engine._getCardDB();
  let n = 0;
  for (const inst of engine.creaturesMitHeld()) {
    if (inst.id === exceptInstId) continue;
    if (inst.controller !== ownerIdx) continue;
    if (inst.zone !== 'support' || inst.faceDown) continue;
    const cd = inst.counters?._cardDataOverride || cardDB[inst.name]; // token-override-aware (Biomancy Token — Als AoE-Report)
    if (!cd) continue;
    if (!hasCardType(cd, 'Creature')) continue;
    n++;
  }
  return n;
}

module.exports = {
  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: {
    projectile: { emoji: '🏹', duration: 520 },
    stagger: 110, flightMs: 330,
  },

  requiresTarget: true,
  // ^ Tagged for Blinded gating — see cards/effects/_hooks.js (blinded status).
  activeIn: ['support'],

  creatureEffect: true,

  canActivateCreatureEffect() { return true; },

  async onCreatureEffect(ctx) {
    const engine      = ctx._engine;
    const gs          = engine.gs;
    const pi          = ctx.cardOwner;
    const heroIdx     = ctx.cardHeroIdx;
    const sourceOwner = ctx.cardHeroOwner;

    // Snapshot the cascade count NOW — 1 base hit plus current other
    // creatures. If Leader kills one of its own mid-cascade, the
    // planned total is unchanged.
    const otherCreatures = countOtherCreatures(engine, pi, ctx.card.id);
    const totalHits      = 1 + otherCreatures;

    engine.log('elven_leader_start', {
      player: gs.players[pi]?.username,
      planned_hits: totalHits,
      other_creatures: otherCreatures,
    });

    let hitsDealt = 0;
    for (let i = 0; i < totalHits; i++) {
      const remaining = totalHits - i;
      const target = await ctx.promptDamageTarget({
        side: 'any',
        types: ['hero', 'creature'],
        damageType: 'creature',
        baseDamage: DAMAGE,
        title: CARD_NAME,
        description: remaining === 1
          ? `Deal ${DAMAGE} damage to any target. (Last hit)`
          : `Deal ${DAMAGE} damage to any target. (${remaining} hits remaining)`,
        confirmLabel: `🏹 ${DAMAGE} Damage!`,
        confirmClass: 'btn-danger',
        cancellable: i === 0,   // Als Ruling (Al 26.10.): nur die erste Wahl ist abbrechbar, die Wiederholungen nicht
      });
      // No legal targets OR (first prompt only) player cancelled → end cascade early
      if (!target) break;

      const tgtOwner    = target.owner;
      const tgtHeroIdx  = target.heroIdx;
      const tgtZoneSlot = target.type === 'hero' ? undefined : target.slotIdx;
      const impactSlot  = target.type === 'hero' ? -1 : target.slotIdx;

      // Der Leader SCHIESST EINEN PFEIL (kein Dolch): dieselbe Pfeil-Animation wie Archer / Elven Archer (app-fx-52, `archerPfeil`) — ein Holzpfeil fliegt von der Zone des Leaders zum Ziel, der Einschlag
      // ist Teil der Animation; der Schaden folgt nach dem Flug. Clients ohne Pfeil (Animationen aus, Retro) bekommen die Emoji-Flugbahn (🏹) als `ersatz`.
      const alt = ['play_projectile_animation', {
        sourceOwner, sourceHeroIdx: heroIdx, sourceZoneSlot: ctx.card.zoneSlot,
        targetOwner: tgtOwner, targetHeroIdx: tgtHeroIdx,
        targetZoneSlot: tgtZoneSlot,
        emoji: '🏹',
        emojiStyle: { fontSize: 28 },
        duration: 550,
      }, 0];
      const pfeilGespielt = await require('./_arrows-shared').archerPfeil(engine, ctx.card, {
        type: target.type === 'hero' ? 'hero' : 'equip', owner: tgtOwner, heroIdx: tgtHeroIdx, slotIdx: target.slotIdx,
      }, alt);
      if (!pfeilGespielt) {
        engine._broadcastEvent(alt[0], alt[1]);
        await engine._delay(450);
        // Einschlag-Blitz
        engine._broadcastEvent('play_zone_animation', {
          type: 'strike', owner: tgtOwner, heroIdx: tgtHeroIdx, zoneSlot: impactSlot,
        });
        await engine._delay(200);
      }

      if (target.type === 'hero') {
        const tgtHero = gs.players[tgtOwner]?.heroes?.[tgtHeroIdx];
        if (tgtHero && tgtHero.hp > 0) await ctx.dealDamage(tgtHero, DAMAGE, 'creature');
      } else if (target.cardInstance) {
        await engine.actionDealCreatureDamage(
          { name: CARD_NAME, owner: pi, heroIdx },
          target.cardInstance, DAMAGE, 'creature',
          { sourceOwner: pi, canBeNegated: true },
        );
      }
      hitsDealt++;

      // Small pause between consecutive hits keeps the animation readable
      if (i < totalHits - 1) await engine._delay(150);
    }

    engine.log('elven_leader_done', {
      player: gs.players[pi]?.username,
      hits_dealt: hitsDealt,
      hits_planned: totalHits,
    });

    engine.sync();
    return hitsDealt > 0;
  },
};
