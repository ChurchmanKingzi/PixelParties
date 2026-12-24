// ═══════════════════════════════════════════
//  CARD EFFECT: "Mut-Ant Soldier"
//  Creature (Summoning Magic Lv2) — 50 HP, PP MBS1, Mut-Ants
//
//  „Up to 3 times per turn, when a "Mut-Ant" Hero or Creature you control takes any damage, you may immediately deal
//   10 damage to any target on the board."
//
//  • Je getroffenem Mut-Ant ein Auslöser (Flächenschlag auf drei = bis zu drei), Deckel 3 je Zug und Soldat
//    (Spielgestalter 24.12.2026). Auch wenn der Soldat selbst an dem Schaden stirbt (`entries._nachSchaden`).
//  • Nur WIRKLICH genommener Schaden zählt (0 zählt nicht); auch eigener und Status-Schaden. Eine abgelehnte
//    Gelegenheit verbraucht nichts.
// ═══════════════════════════════════════════

'use strict';

const shared = require('./_mut-ant-shared');

const CARD_NAME = 'Mut-Ant Soldier';
const SCHADEN = 10;
const MAX_JE_ZUG = 3;
const STICH_MS = 420;

function verbraucht(ctx) {
  const c = ctx.card.counters || {};
  return c.mutSoldat?.turn === ctx._engine.gs.turn ? c.mutSoldat.n : 0;
}

async function gegenschlag(ctx) {
  const engine = ctx._engine;
  if (engine.gs.result || verbraucht(ctx) >= MAX_JE_ZUG) return;
  const platz = shared.kartenPlatz(engine, ctx.card);
  const ziel = await shared.waehleZiel(ctx, {
    schaden: SCHADEN, titel: CARD_NAME,
    text: (n) => `A Mut-Ant took damage! Deal ${n} damage to any target? (${MAX_JE_ZUG - verbraucht(ctx)} left this turn)`,
  });
  if (!ziel || verbraucht(ctx) >= MAX_JE_ZUG) return;
  if (!ctx.card.counters) ctx.card.counters = {};
  ctx.card.counters.mutSoldat = { turn: engine.gs.turn, n: verbraucht(ctx) + 1 };
  shared.bild(engine, 'mut_stachel', platz, [shared.zielPlatz(ziel)]);
  await engine._delay(STICH_MS - 120);
  await shared.trifft(ctx, ziel, SCHADEN);
  engine.sync();
}

module.exports = {
  activeIn: ['support'],
  requiresTarget: true,

  hooks: {
    afterDamage: async (ctx) => {
      const engine = ctx._engine;
      const t = ctx.target;
      if (!t?.name || !(ctx.amount > 0) || (ctx.realDealt != null && !(ctx.realDealt > 0)) || !shared.istMutAnt(engine, t.name)) return;
      const seite = engine._findHeroOwner(t);
      if (seite < 0 || engine.heroSideOf(seite, t) !== ctx.cardOwner) return;
      await gegenschlag(ctx);
    },
    // Kreaturenschaden: VOR dem Schaden anmelden, damit ein Soldat, der dabei selbst fällt, noch zurückschlägt.
    beforeCreatureDamageBatch: (ctx) => {
      const engine = ctx._engine;
      const pi = ctx.cardOwner;
      const liste = ctx.entries._nachSchaden || (ctx.entries._nachSchaden = []);
      liste.push(async (entries) => {
        const n = entries.filter(e => e.inst && !e.cancelled && (e.realDealt || 0) > 0
          && (e.inst.controller ?? e.inst.owner) === pi && shared.istMutAnt(engine, e.inst.name)).length;
        for (let i = 0; i < n; i++) await gegenschlag(ctx);
      });
    },
  },

  cpuResponse(engine, kind, payload) {
    if (kind !== 'effectTarget' || payload?.config?.title !== CARD_NAME) return undefined;
    return shared.cpuZiel(engine, payload, SCHADEN);
  },

  _test: { MAX_JE_ZUG },
};
