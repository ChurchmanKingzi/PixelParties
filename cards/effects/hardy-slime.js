// ═══════════════════════════════════════════
//  CARD EFFECT: "Hardy Slime"
//  Creature (Summoning Magic Lv0, Slimes) — 30 HP.
//
//  When you summon this Creature, your opponent
//  has to choose it with all Attacks, Spells and
//  Creature effects they use until your next turn,
//  if possible.
//  You can only activate this effect once per
//  turn. At the beginning of each of your turns,
//  you may increase this Creature's level on
//  your side of the board by 1.
//
//  Wiring: stamps the engine's generic
//  forcesTargeting counters on its instance —
//  same mechanism Deepsea Horror Clown uses,
//  honored by `_applyForcesTargetingFilter` in
//  the engine. The taunt expires at the end of
//  the opponent's next turn (`untilTurn = turn
//  + 1` is enough; the engine check is
//  `gs.turn > untilTurn`).
//
//  ★ W43a (Al, 22.10.2026): der Taunt gilt NUR für
//  Zielwahlen, die von einem Attack, Spell oder
//  Creature effect stammen (`tauntNurAttackSpellKreatur`
//  → `engine.tauntGiltFuerQuelle`), nicht für Artefakt-,
//  Trank-, Ability-, Helden- oder Equip-Effekte.
//
//  Hard once-per-turn so a re-summoned Hardy
//  via Reincarnation / Necromancy etc. can't
//  re-stamp the taunt the same turn.
// ═══════════════════════════════════════════

const { slimeLevelUpHook, slimeGelandet } = require('./_slime-shared');

module.exports = {
  // ★ W43a: Taunt nur für Attacks, Spells und Creature effects (s. Kopf; gelesen von `_applyForcesTargetingFilter`).
  tauntNurAttackSpellKreatur: true,

  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: {
    impact: { type: 'pollution_place' }, impactMs: 260,
  },

  activeIn: ['support'],

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      await slimeGelandet(ctx);   // erst steht der Slime samt Figur auf dem Brett, dann wirkt er
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      const oppIdx = engine.opponentOf(pi);

      const inst = ctx.card;
      inst.counters = inst.counters || {};
      // engine-direkt-ok: Selbstwirkung — der Spott der eben beschworenen eigenen Kreatur
      inst.counters.forcesTargeting = true;
      inst.counters.forcesTargeting_pi = gs.skillTest ? null : oppIdx;   // engine-direkt-ok: Skill Test: jeder Gegner (`null` = jeder fremde Wirker)
      inst.counters.forcesTargeting_nurAttackSpellKreatur = true;   // engine-direkt-ok: Selbstwirkung; hängt am Spott, nicht am Kartennamen (Deepsea Monstrosity kopiert ihn)
      inst.counters.forcesTargeting_untilTurn = (gs.turn || 0) + (gs.activePlayer === oppIdx ? 0 : 1);   // im Zug des Gegners beschworen: bis zum Ende dieses Zuges
      inst.counters.forcesTargeting_fristBeginn = true;   // engine-direkt-ok: (Selbstwirkung, s. oben) W68a: „until your next turn" — endet zu BEGINN des nächsten eigenen Zuges (ein übersprungener Zug beendet ihn nicht)
      inst.counters.forcesTargeting_nurDabei = true;   // engine-direkt-ok: Selbstwirkung; „has to choose it": bei mehreren Zielen muss er dabei sein, die übrigen sind frei
      // Mirror as a buff entry so BuffColumn renders the standard 🎯
      // taunt icon (no bespoke overlay needed).
      if (!inst.counters.buffs) inst.counters.buffs = {};
      inst.counters.buffs.forcesTargeting = true;   // engine-direkt-ok: Anzeige-Spiegel an der eigenen Kreatur

      engine._broadcastEvent('play_zone_animation', {
        type: 'pollution_place', owner: pi,
        heroIdx: inst.heroIdx, zoneSlot: inst.zoneSlot,
      });
      engine.log('hardy_slime_taunt', {
        player: gs.players[pi]?.username,
        untilTurn: inst.counters.forcesTargeting_untilTurn,
      });
      engine.sync();
    },

    // Als Ruling (Al 26.10.): „you may increase this Creature's level by 1" = Ja/Nein-Frage (Nein/Abbruch: Stufe bleibt) — `_slime-shared`.
    onTurnStart: slimeLevelUpHook('Hardy Slime'),
  },
};
