// ═══════════════════════════════════════════
//  CARD EFFECT: "Mut-Ant Soldier"
//  Creature (Summoning Magic Lv2) — 50 HP, PP MBS1, Mut-Ants
//
//  „Up to 3 times per turn, when a "Mut-Ant" Hero or Creature you control takes any damage, you may immediately deal
//   10 damage to any target on the board."
//
//  • Je getroffenem Mut-Ant ein Auslöser (Flächenschlag auf drei = bis zu drei), Deckel 3 je Zug und Soldat
//    (Spielgestalter 24.12.2026). Auch wenn der Soldat selbst an dem Schaden stirbt (`engine.nachSchadenAnmelden`).
//  • Nur WIRKLICH genommener Schaden zählt (0 zählt nicht); auch eigener und Status-Schaden. Eine abgelehnte
//    Gelegenheit verbraucht nichts.
// ═══════════════════════════════════════════

'use strict';

const shared = require('./_mut-ant-shared');
const { usesLeft, spendUse } = require('./_charges');

const CARD_NAME = 'Mut-Ant Soldier';
const SCHADEN = 10;
const MAX_JE_ZUG = 3;
const STICH_MS = 420;

const LADUNG = { key: 'mutSoldat', max: MAX_JE_ZUG };
const uebrig = (ctx) => usesLeft(ctx.card, ctx._engine.gs, LADUNG);

async function gegenschlag(ctx) {
  const engine = ctx._engine;
  if (engine.gs.result || uebrig(ctx) <= 0) return;
  const platz = shared.kartenPlatz(engine, ctx.card);
  const ziel = await shared.waehleZiel(ctx, {
    schaden: SCHADEN, titel: CARD_NAME,
    text: (n) => `A Mut-Ant took damage! Deal ${n} damage to any target? (${uebrig(ctx)} left this turn)`,
  });
  if (!ziel || !spendUse(ctx.card, engine.gs, LADUNG)) return;
  shared.bild(engine, 'mut_stachel', platz, [shared.zielPlatz(ziel)]);
  await engine._delay(STICH_MS - 120);
  await shared.trifft(ctx, ziel, SCHADEN);
  engine.sync();
}

module.exports = {
  chargesPerTurn: MAX_JE_ZUG, chargeKey: LADUNG.key,   // Ladungsanzeige oben rechts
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
      engine.nachSchadenAnmelden(ctx.entries, ctx.card, async (entries) => {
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
