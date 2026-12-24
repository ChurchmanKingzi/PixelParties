// ═══════════════════════════════════════════
//  CARD EFFECT: "Wanted Poster"
//  Artifact (Equipment, Cost 5)
//
//  Whenever the equipped Hero defeats a target,
//  draw 2 cards. Maximum 1 Wanted Poster per Hero.
//
//  "Defeats" = the target dies AND the kill's
//  damage source is the equipped Hero. Covers:
//    • Basic attacks (executeAttack — synthetic
//      source { owner, heroIdx, usesHeroAtk: true }).
//    • Attack / Spell cards cast by the Hero
//      (Hammer Throw, Magic Hammer, etc.).
//    • The Hero's own active effect (heroEffect:
//      true scripts — source = hero's cardInstance,
//      zone === 'hero').
//    • Abilities attached to the Hero that deal
//      damage (source.zone === 'ability').
//
//  Excludes: kills by Creatures hosted on the
//  Hero's Support Zone — the Creature is the
//  source, not the Hero. Detected via
//  `source.zone === 'support'` skip.
//  Ebenso nicht: Opfer (auch wenn ein Spell des Helden sie
//  verlangt) und Creatures, die der Gegner bei Tail Slap
//  selbst besiegt (Spielgestalter 24.12.2026).
// ═══════════════════════════════════════════

const { offeneSupportNamen } = require('./_hooks');

const CARD_NAME = 'Wanted Poster';
const DRAW_COUNT = 2;

/**
 * True iff the death event's source is the equipped Hero (and not a
 * Creature hosted on that Hero's Support Zone). Mirrors the
 * `sourceOwner / sourceHeroIdx` matching pattern used by Blade of the
 * Swamp Witch / Ghuanjun.
 */
function _isHeroSource(ctx) {
  // Welle 12 (Q101, Al): ein Knife-Kill zählt als Kill des Helden (`heldQuelle` = Angriffs-Quelle des Helden).
  if (ctx.heldQuelle && ctx._engine.quelleIstHeld(ctx.heldQuelle, ctx.cardHeroOwner ?? ctx.cardOwner, ctx.cardHeroIdx)) return true;
  const src = ctx.source;
  if (!src) return false;
  // Styx 28.9.: „dieser Held" = Brettseite + Index (geliehener Held).
  if (!ctx._engine.quelleIstHeld(src, ctx.cardHeroOwner ?? ctx.cardOwner, ctx.cardHeroIdx)) return false;
  // A Creature sitting in the equipped Hero's Support Zone shares the
  // same `heroIdx` (the host) — but the Creature is the source of its
  // own attacks/effects, not the Hero. Synthetic sources from Attack /
  // Spell cards have no `.zone` field; treat them as hero-side.
  if (src.zone === 'support') return false;
  return true;
}


/**
 * Auftritt links am Feld beim AUSLOESEN (Als Regel 21.8.).
 * Passive Effekte, die sich AKTIVIEREN, zeigen ihre Karte — anders als
 * dauerhaft laufende Passiva. Aus einem Hook heraus gibt es keinen
 * Aktivierungsweg, der das erledigt, und `announceActiveEffect` schickt
 * den Reveal nur an den Besitzer; deshalb an den ganzen Raum.
 * Siehe CARD_API.md, Abschnitt „Auftritt bei passiven Effekten".
 */
async function zeigeAuftritt(engine, ownerIdx) {
  engine._broadcastEvent('card_reveal', {
    cardName: CARD_NAME, playerIdx: ownerIdx, sfx: 'ability_activate',
  });
  await engine._delay(420);
}

module.exports = {
  // Ausdrückliche Seitenbindung des Kartentexts („… a Hero you control“): CARD_API `equipOwnSideOnly`. `canEquipToHero` allein bindet nicht mehr an die eigene Seite.
  equipOwnSideOnly: true,
  activeIn: ['support'],

  /**
   * One Wanted Poster per Hero. Same anti-stack guard the rest of the
   * Equipment family uses (Vampiric Sword, Slippery Skates, Phalanx
   * Pike). Card text explicitly enforces this.
   */
  canEquipToHero(gs, playerIdx, heroIdx, engine) {
    return !offeneSupportNamen(gs, playerIdx, heroIdx, engine).includes(CARD_NAME);
  },

  hooks: {
    /**
     * Hero KO triggered by the equipped Hero. Fires for opponent heroes
     * the Hero defeated AND for the equipped Hero's own KO if somehow
     * self-sourced (rare — self-damage spells, mirrored Booby Trap,
     * etc.). The engine passes `_bypassDeadHeroFilter: true` for
     * ON_HERO_KO so this hook fires even when the Hero killed itself.
     */
    onHeroKO: async (ctx) => {
      if (!_isHeroSource(ctx)) return;
      const engine = ctx._engine;
      const pi = ctx.cardOwner;
      await zeigeAuftritt(engine, pi);
      await engine.actionDrawCards(pi, DRAW_COUNT, { source: CARD_NAME });
      engine.log('wanted_poster_draw', {
        player: engine.gs.players[pi]?.username,
        defeated: ctx.hero?.name || '?',
        drawCount: DRAW_COUNT,
      });
      engine.sync();
    },

    /**
     * Creature death (any path — damage, sacrifice, destroy) triggered
     * by the equipped Hero. Same source-match gate as onHeroKO.
     */
    onCreatureDeath: async (ctx) => {
      if (!_isHeroSource(ctx)) return;
      const engine = ctx._engine;
      const pi = ctx.cardOwner;
      // Opfer sind nicht „besiegt" (Spielgestalter 24.12.2026, wie Idej Sword - Kunagi)
      const tot = ctx.creature?.instId ? engine.cardInstances.find(c => c.id === ctx.creature.instId) : null;
      if ((tot?.counters?._sacrificedTurn ?? ctx.creature?.counters?._sacrificedTurn) === engine.gs.turn) return;
      await zeigeAuftritt(engine, pi);
      await engine.actionDrawCards(pi, DRAW_COUNT, { source: CARD_NAME });
      engine.log('wanted_poster_draw', {
        player: engine.gs.players[pi]?.username,
        defeated: ctx.creature?.name || '?',
        drawCount: DRAW_COUNT,
      });
      engine.sync();
    },
  },
};
