// ═══════════════════════════════════════════
//  CARD EFFECT: "Mut-Ant King's Egg"
//  Creature (Summoning Magic Lv0) — 200 HP, PP MBS1, Mut-Ants
//
//  „You can only summon 1 "Mut-Ant King's Egg" per game. At the end of each of your turns, place 1 Incubation
//   Counter on this Creature. Damage this Creature would take cannot be negated (but it can still be reduced).
//   This Creature cannot be defeated, except by damage. This Creature is unaffected by all effects that would make it
//   untargetable by your opponent's cards or effects. When this Creature's HP are healed or increased, permanently
//   reduce its max HP by 50. This Creature's effects cannot be negated."
//
//  Die Klauseln sind Engine-Verträge (s. CARD_API, „Mut-Ants"):
//  • einmal pro Spiel: `eintrittsLimitErreicht` / `beimEintritt` (jeder Weg aufs Brett, auch „place")
//  • `onlyDefeatedByDamage` (+ `cannotBeSacrificed`): kein Zerstören, Opfern oder Ablegen vom Brett
//    (Formikael opfert es ausdrücklich — `_opferErlaubt`)
//  • `damageCannotBeNegated`: Senkungen bleiben möglich
//  • `immuneToUntargetability`, `effectsCannotBeNegated`
//  • `onOwnHpGained`: nur bei ECHTEM Zuwachs (Spielgestalter 24.12.2026), max HP nie unter 1
// ═══════════════════════════════════════════

'use strict';

const { legeBrut } = require('./_mut-ant-shared');

const CARD_NAME = "Mut-Ant King's Egg";
const SCHRUMPF = 50;

const schonBeschworen = (gs, pi) => !!gs?.players?.[pi]?._mutAntEiBeschworen;

module.exports = {
  activeIn: ['support'],

  cannotBeSacrificed: true,
  onlyDefeatedByDamage: true,
  damageCannotBeNegated: true,
  immuneToUntargetability: true,
  effectsCannotBeNegated: true,

  puzzleCounters: [{ key: 'incubationCounter', label: 'Incubation Counters', icon: '🥚', max: 20 }],

  canSummon(ctx) { return !schonBeschworen(ctx?._engine?.gs, ctx?.cardOwner); },
  async beforeSummon(ctx) { return !schonBeschworen(ctx?._engine?.gs, ctx?.cardOwner); },
  eintrittsLimitErreicht(engine, pi) { return schonBeschworen(engine?.gs, pi); },
  beimEintritt(engine, pi) { const ps = engine?.gs?.players?.[pi]; if (ps) ps._mutAntEiBeschworen = true; },
  // Spielgestalter-Entscheidung 16.11.2026: eine in der Kette negierte Karte hat ihr „1 per game" verbraucht.
  onFizzledPlay: ({ gs, pi }) => { if (gs.players[pi]) gs.players[pi]._mutAntEiBeschworen = true; },

  onOwnHpGained(engine, inst) {
    const basis = engine._getCardDB()[inst.name]?.hp ?? 0;
    const max = inst.counters.maxHp ?? basis;
    const weg = Math.min(SCHRUMPF, max - 1);   // nie unter 1 (besiegt wird es nur durch Schaden)
    if (weg <= 0) return;
    const neu = max - weg;
    inst.counters.maxHp = neu;   // engine-direkt-ok: eigene dauerhafte Senkung der Kreatur (Selbstwirkung)
    if ((inst.counters.currentHp ?? max) > neu) inst.counters.currentHp = neu;   // engine-direkt-ok: Klemmen auf das eigene neue Maximum
    engine._broadcastEvent('play_zone_animation', { type: 'mut_schale', owner: engine.physicalSide(inst), heroIdx: inst.heroIdx, zoneSlot: inst.zoneSlot });
    engine.log('mut_ant_egg_shrink', { card: inst.name, amount: weg, newMax: neu });
  },

  hooks: {
    onTurnEnd: async (ctx) => {
      if (!ctx.isMyTurn) return;
      const engine = ctx._engine;
      legeBrut(engine, ctx.card, 1, CARD_NAME);
      await engine._delay(350);
    },
  },

  cpuMeta: { dealsDamage: false },
};
