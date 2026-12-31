// ═══════════════════════════════════════════
//  CARD EFFECT: "Ritual Animal"
//  Creature (Summoning Magic Lv0, Normal, 25 HP) — PP MBS1, `_blut-shared.js`
//
//  "Your deck may contain any number of \"Ritual Animal\". If you have not summoned a \"Ritual Animal\" yet this
//   turn, a Hero with Decay Magic 3 may summon this Creature as an additional Action. When this Creature is
//   defeated, choose a target and Bleed it for the rest of the game."
//
//  Die Deckbauregel steht in `UNLIMITED_COPY_CARDS` (`public/app-shared.jsx` und `server.js`).
//  Opfern zählt als Besiegen. Wählbar ist jedes noch nicht blutende Ziel (auch eigene).
// ═══════════════════════════════════════════

const B = require('./_blut-shared');
const { heroAbilityLevel } = require('./_hooks');
const { bleedTarget, collectPlayerTargets } = require('./_bleed-shared');

const CARD_NAME = 'Ritual Animal';

module.exports = {
  activeIn: ['support'],

  inherentAction(gs, pi, heroIdx, engine) {
    return !!engine && heroAbilityLevel(engine, pi, heroIdx, 'Decay Magic') >= 3 && !engine.diesenZugBeschworen(pi, CARD_NAME);
  },

  cpuMeta: {
    preferDead: true,   // sein Tod lässt bluten
    todNuetzt(engine, inst) {
      if (!inst || inst.counters?.negated || inst.counters?.nulled) return false;
      const gegner = engine.opponentOf(inst.controller ?? inst.owner);
      return collectPlayerTargets(engine, gegner, { notBleeding: true }).length > 0;
    },
  },

  cpuResponse(engine, art, daten) {
    if (art !== 'effectTarget') return undefined;
    const pi = daten.playerIdx ?? engine._cpuPlayerIdx;
    const gegner = (daten.validTargets || []).filter(t => !t.ineligible && engine.zielSeite(t) !== pi);
    const wahl = gegner.find(t => t.type === 'hero') || gegner[0];
    return wahl ? [wahl.id] : undefined;
  },

  hooks: {
    onCreatureDeath: async (ctx) => {
      if (!ctx.creature || ctx.creature.instId !== ctx.card.id) return;
      const engine = ctx._engine, pi = ctx.cardOwner;
      const ziele = engine.gs.players.flatMap((_, p) => collectPlayerTargets(engine, p, { notBleeding: true }));
      if (!ziele.length) return;
      const ids = await engine.promptEffectTarget(pi, ziele, {
        title: CARD_NAME, source: CARD_NAME, description: 'Choose a target and Bleed it for the rest of the game.',
        confirmLabel: '🩸 Bleed', confirmClass: 'btn-danger', cancellable: false, maxTotal: 1, minRequired: 1, noSpellCancel: true,
      });
      const t = ziele.find(z => z.id === ids?.[0]);
      if (!t) return;
      const ort = { owner: t.owner, heroIdx: t.heroIdx, zoneSlot: t.type === 'hero' ? -1 : t.slotIdx };
      await B.zeige(engine, 'ritual', { from: { owner: ctx.creature.owner ?? pi, heroIdx: ctx.creature.heroIdx, zoneSlot: ctx.creature.zoneSlot }, to: [ort] }, 550);
      await bleedTarget(engine, t, CARD_NAME, pi, { animationType: 'bloody_cut' });
      engine.log('ritual_animal', { player: engine.gs.players[pi]?.username, target: t.cardName });
      engine.sync();
    },
  },
};
