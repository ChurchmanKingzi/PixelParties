// ═══════════════════════════════════════════
//  CARD EFFECT: "Diver Helmet"
//  Artifact (Equipment, Cost 4)
//
//  "The equipped Hero and all cards in its Support
//   Zones are unaffected by Areas."
//
//  This is a PURELY PASSIVE equip (its one hook
//  only re-checks the zone Areas). The helmet
//  works by every Area card (and the engine, for
//  engine-level Area rules) consulting
//  `_diver-helmet-shared.js` and skipping any Hero
//  / Creature it protects.
//
//  Equipment placement is driven by the card DB
//  subtype ('Equipment') in server.js
//  `doPlayArtifact`, not by this module, so no
//  placement logic is needed here. `isEquip: true`
//  is declared so the loader treats it as an
//  equip consistently.
//
//  When authoring a NEW Area, see CARD_API.md →
//  "Areas — respect Diver Helmet".
// ═══════════════════════════════════════════

module.exports = {
  isEquip: true,
  activeIn: ['support'],

  hooks: {
    // Der Schutz gilt auch nachträglich (Spielgestalter 22.12.2026): Zonen-Wirkungen von Barrel Home / Gigalopolis enden mit dem Anlegen. Die Negation von The Cosmic Depths hebt
    // die Engine auf (`_areaNegationenAbgleichen`), ATK-Auren gleicht sie ohnehin bei jedem `sync()` ab.
    onCardEnterZone: async (ctx) => {
      if (ctx.enteringCard?.id !== ctx.card.id || ctx.toZone !== 'support') return;
      await require('./_zonen-welt-shared').abgleichen(ctx._engine);
      ctx._engine.sync();
    },
    /** Verlässt der Helm den Helden, wirken Barrel Home / Gigalopolis sofort wieder (wie bei Shipwrecked) — der Hook feuert VOR dem Zonenwechsel, darum ohne diese Karte rechnen. */
    onCardLeaveZone: async (ctx) => {
      if (ctx._teleportBewegung) return;   // Teleport: der Helm bleibt liegen, die Spalte ist durchgehend geschützt
      if (ctx.leavingCard?.id !== ctx.card?.id || (ctx.fromZone && ctx.fromZone !== 'support')) return;
      await require('./_zonen-welt-shared').abgleichen(ctx._engine, { ausserHelm: ctx.card });
    },
  },

  // CPU: Diver Helmet is a binary ON/OFF protection toggle, not a
  // stackable stat stick. `protectiveToggleEquip` tells the CPU equip
  // planner (pickHeroForEquip in _cpu.js) to (a) never put a 2nd one on
  // an already-protected Hero, (b) skip playing it entirely when every
  // eligible Hero is already protected, and (c) otherwise send it to
  // the most valuable Hero by the engine's own MCTS hero-value criteria.
  cpuMeta: { protectiveToggleEquip: true },
};
