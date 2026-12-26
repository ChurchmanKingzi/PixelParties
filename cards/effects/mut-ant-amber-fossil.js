// ═══════════════════════════════════════════
//  CARD EFFECT: "Mut-Ant Amber Fossil"
//  Creature (Summoning Magic Lv3) — 80 HP, PP MBS1, Mut-Ants
//
//  „While none of your Heroes is "Formikael, the Mut-Ant King", all damage this Creature would take from any sources
//   becomes 0, but it cannot use its active effect. You may once per turn choose exactly 2 targets and deal 10
//   damage to them."
//
//  • „becomes 0" ist eine Senkung: Schaden, der „cannot be reduced or negated" ist (Acid Vial, Rockfall, aufgehobener
//    Schutz durch Neurotoxic), geht durch (Spielgestalter 16.11.2026: unreduzierbarer Schaden toppt Schilde).
//  • Zwei VERSCHIEDENE Ziele; eigene Ziele und das Fossil selbst sind erlaubt (Spielgestalter 24.12.2026).
// ═══════════════════════════════════════════

'use strict';

const shared = require('./_mut-ant-shared');

const CARD_NAME = 'Mut-Ant Amber Fossil';
const SCHADEN = 10;
const STRAHL_MS = 700;

const erstarrt = (ctx) => !shared.hatKoenig(ctx._engine, ctx.cardOwner);

module.exports = {
  activeIn: ['support'],
  creatureEffect: true,
  requiresTarget: true,
  hookPriority: { beforeCreatureDamageBatch: -10 },   // nach den anderen Stapel-Haken: „becomes 0" ist das letzte Wort

  canActivateCreatureEffect(ctx) { return !erstarrt(ctx); },

  async onCreatureEffect(ctx) {
    const engine = ctx._engine;
    if (erstarrt(ctx)) return false;
    const n = shared.mitBonus(engine, ctx.cardOwner, SCHADEN);
    const ziele = await ctx.promptMultiTarget({
      types: ['hero', 'creature'], side: 'any', min: 2, max: 2, genauNoetig: true,
      baseDamage: n, damageType: 'creature', title: CARD_NAME,
      description: `Choose exactly 2 targets and deal ${n} damage to each.`,
      confirmLabel: `⚡ ${n}!`, confirmClass: 'btn-danger', cancellable: true,
    });
    if (!Array.isArray(ziele) || ziele.length !== 2) return false;
    shared.bild(engine, 'mut_harz', ctx.card, ziele.map(shared.zielPlatz));
    await engine._delay(STRAHL_MS - 150);
    for (const z of ziele) await shared.trifft(ctx, z, SCHADEN);
    engine.sync();
    return true;
  },

  hooks: {
    beforeCreatureDamageBatch: (ctx) => {
      const engine = ctx._engine;
      if (!erstarrt(ctx)) return;
      for (const e of ctx.entries || []) {
        if (e.inst !== ctx.card || e.cancelled || !(e.amount > 0)) continue;
        if (e.cannotBeReduced || e.cannotBeNegated || e.canBeNegated === false) continue;
        e.amount = 0;
        e._verhindert = true;   // auch Flachboni (Niu, Darge) legen nichts mehr drauf
        engine._broadcastEvent('play_zone_animation', { type: 'mut_bernstein', owner: engine.physicalSide(e.inst), heroIdx: e.inst.heroIdx, zoneSlot: e.inst.zoneSlot });
        engine._flashCreatureDamageZero(e.inst);
        e._nullGezeigt = true;
        engine.log('mut_ant_amber', { card: CARD_NAME, source: e.source?.name || null });
      }
    },
  },

  cpuResponse(engine, kind, payload) {
    if (kind !== 'effectTarget' || !engine.isPuzzle || payload?.config?.title !== CARD_NAME) return undefined;
    const erste = shared.cpuZiel(engine, payload, SCHADEN);
    if (!erste) return undefined;
    const rest = (payload.validTargets || []).filter(t => !t.ineligible && t.id !== erste[0]);
    const zweite = shared.cpuZiel(engine, { ...payload, validTargets: rest }, SCHADEN) || (rest.length ? [rest[0].id] : []);
    return zweite.length ? [erste[0], zweite[0]] : undefined;
  },
};
