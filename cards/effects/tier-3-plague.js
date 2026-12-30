// ═══════════════════════════════════════════
//  CARD EFFECT: "Tier 3 - Plague"
//  Spell (Decay Magic / Magic Arts Lv3, Normal) — „Tiered Spells" (PP MBS1), Regeln: `_tier-shared.js`
//
//  "You cannot use this Spell unless you have already used at least 1 "Tier 1" and 1 "Tier 2" Spell this game. All
//  targets your opponent controls take damage from their negative status effects as if it was your opponent's Start
//  Phase. If this is the first Spell you use this turn, this counts as an additional Action. This Spell cannot be
//  used as an additional Action, except by its own effect."
//
//  Der Sickness-Bonus legt vorher je Sickness 1 Gift-Stapel auf jedes nicht giftimmune Ziel des Gegners. Danach
//  nehmen alle Ziele des Gegners Schaden durch Poison und Burn wie in dessen Startphase
//  (`processBurnDamage`/`processPoisonDamage` für seine Seite).
// ═══════════════════════════════════════════

const T = require('./_tier-shared');

const CARD_NAME = 'Tier 3 - Plague';

/** Alle Ziele, die der Gegner kontrolliert. */
function feindZiele(engine, gi) {
  return { helden: engine.getControlledHeroTargets(gi), kreaturen: engine.getCreatureTargets(gi) };
}
/** Trifft die Karte irgendwen? (Bonus-Gift oder schon tickender Status.) */
function lohnt(engine, pi) {
  const gi = engine.opponentOf(pi);
  const { helden, kreaturen } = feindZiele(engine, gi);
  if (T.bonus(engine.gs, 'plague') > 0) return helden.length + kreaturen.length > 0;
  return helden.some(t => { const s = engine.gs.players[t.owner]?.heroes?.[t.heroIdx]?.statuses; return s?.poisoned || s?.burned; })
    || kreaturen.some(t => t.cardInstance?.counters?.poisoned || t.cardInstance?.counters?.burned);
}

module.exports = {
  // ★ CPU-Lücke (siehe `_cpu-leitplanken.js`): wer Rails für ein Deck mit dieser Karte baut, muss sie behandeln.
  cpuLuecke: 'Den günstigsten Zeitpunkt (möglichst viel Gift/Brand beim Gegner) wählt die CPU nicht.',

  blockedByFirstTurnProtection: true,
  nurEigeneZusatzaktion: true,
  inherentAction: (gs, pi) => T.erstesMalImZug(gs, pi),

  spellPlayCondition: (gs, pi, engine) => T.darfTier3(gs, pi) && (!engine || lohnt(engine, pi)),

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine, gs = engine.gs, pi = ctx.cardOwner, heroIdx = ctx.cardHeroIdx;
      const hero = ctx.attachedHero || gs.players[pi]?.heroes?.[heroIdx];
      if (!hero?.name || engine.wirkerBesiegt(hero)) return;
      const gi = engine.opponentOf(pi);
      const { helden, kreaturen } = feindZiele(engine, gi);
      await T.zeige(engine, 'plague', { from: T.ortHeld(ctx.cardHeroOwner, heroIdx), pl: gi, to: [...helden, ...kreaturen].map(T.ortZiel) }, 1200);
      const n = T.bonus(gs, 'plague');
      if (n > 0) {
        for (const t of helden) await engine.addHeroStatus(t.owner, t.heroIdx, 'poisoned', { addStacks: n, appliedBy: pi });
        for (const t of kreaturen) if (t.cardInstance) await engine.applyCreatureStatus(t.cardInstance, 'poisoned', { addStacks: true, stacks: n, sourceOwner: pi, source: CARD_NAME });
      }
      await engine.processBurnDamage(gi);
      await engine.processPoisonDamage(gi);
    },
  },
};
