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

const { offeneSupportNamen, opferTod, verlaesstSelbst } = require('./_hooks');

const CARD_NAME = 'Wanted Poster';
const DRAW_COUNT = 2;

/**
 * True iff the death event's source is the equipped Hero (and not a
 * Creature hosted on that Hero's Support Zone). Mirrors the
 * `sourceOwner / sourceHeroIdx` matching pattern used by Blade of the
 * Swamp Witch / Ghuanjun.
 */
function _isHeroSource(ctx) {
  return vomTraeger(ctx._engine, ctx, ctx.cardHeroOwner ?? ctx.cardOwner, ctx.cardHeroIdx);
}

function vomTraeger(engine, ctx, seite, heroIdx) {
  if (opferTod(ctx)) return false;   // Opfer sind nicht „besiegt" (Spielgestalter 24.12.2026): Heroes (Rick …) wie Creatures
  // Welle 12 (Q101, Al): ein Knife-Kill zählt als Kill des Helden (`heldQuelle` = Angriffs-Quelle des Helden).
  if (ctx.heldQuelle && engine.quelleIstHeld(ctx.heldQuelle, seite, heroIdx)) return true;
  const src = ctx.source;
  if (!src) return false;
  // Styx 28.9.: „dieser Held" = Brettseite + Index (geliehener Held).
  if (!engine.quelleIstHeld(src, seite, heroIdx)) return false;
  // A Creature sitting in the equipped Hero's Support Zone shares the
  // same `heroIdx` (the host) — but the Creature is the source of its
  // own attacks/effects, not the Hero. Synthetic sources from Attack /
  // Spell cards have no `.zone` field; treat them as hero-side.
  if (src.zone === 'support') return false;
  return true;
}

/** „draw 2 cards" je besiegtem Ziel. */
async function ziehe(engine, pi, besiegt) {
  await zeigeAuftritt(engine, pi);
  await engine.actionDrawCards(pi, DRAW_COUNT, { source: CARD_NAME });
  engine.log('wanted_poster_draw', {
    player: engine.gs.players[pi]?.username,
    defeated: besiegt || '?',
    drawCount: DRAW_COUNT,
  });
  engine.sync();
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
  bypassDeadHeroFilterHooks: ['onCardLeaveZone'],   // der eigene Abgang mit dem gefallenen Träger (`onCardLeaveZone`) muss ankommen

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
      await ziehe(ctx._engine, ctx.cardOwner, ctx.hero?.name);
    },

    /**
     * Fällt der Träger im selben Schlag, geht das Poster vor den übrigen Niederlagen dieses Schlags vom Brett — es zählt sie trotzdem
     * (Spielgestalter 24.12.2026: 2 Karten je besiegtem Ziel, unabhängig vom Sitz).
     */
    onCardLeaveZone: async (ctx) => {
      if (!verlaesstSelbst(ctx) || ctx.fromZone !== 'support') return;
      const engine = ctx._engine, pi = ctx.cardOwner;
      const seite = ctx.cardHeroOwner ?? pi, heroIdx = ctx.fromHeroIdx ?? ctx.cardHeroIdx;
      const traeger = engine.gs.players[seite]?.heroes?.[heroIdx];
      if (!traeger || traeger.hp > 0) return;
      engine.nachhallImSchlag(async (hook, h) => {
        if (vomTraeger(engine, h, seite, heroIdx)) await ziehe(engine, pi, h.hero?.name || h.creature?.name);
      });
    },

    /**
     * Creature death (any path — damage, sacrifice, destroy) triggered
     * by the equipped Hero. Same source-match gate as onHeroKO.
     */
    onCreatureDeath: async (ctx) => {
      if (!_isHeroSource(ctx)) return;
      await ziehe(ctx._engine, ctx.cardOwner, ctx.creature?.name);
    },
  },
};
