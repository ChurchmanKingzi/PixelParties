// ═══════════════════════════════════════════
//  CARD EFFECT: "Frog Race Boat"
//  Artifact / Equipment (Race Boats, Cost 12)
//
//  „A Hero can only have 1 "Race Boat" Artifact equipped to it. The first
//   damage the equipped Hero deals in any way to a single target each turn
//   is increased by 50 times the number of Creatures in its other Support
//   Zones."
//
//  ── ALS VORGABEN (10.10., bindend) ────────────────────────────────────
//  · „Creatures in its Support Zones" = ALLE Creatures des Helden, auch die
//    in Bonus-Zonen von „Flying Island in the Sky" (`kreaturenAmHeld`). „Other"
//    meint die Zonen ausser der des Bootes selbst — das Boot ist keine Creature
//    und stoert die Zaehlung nicht.
//
//  ── Auslegung ─────────────────────────────────────────────────────────
//  · „deals in any way": jeder DIREKTE Schaden des Helden — Attack, Spell,
//    Effekt —, nicht Status-Ticks, nicht der Schaden einer Creature in seinen
//    Zonen (`schadenKommtVomTraeger`, wie „defeats a target").
//  · „to a single target": ein Schadensereignis OHNE Flaechenschlag. Laeuft der
//    Schaden in einer Mehrziel-Klammer (`beginAoeStrike`/`beginMultiHit` mit 2+
//    Zielen), ist er KEIN Einzelzielschaden — er bekommt den Bonus nicht und
//    verbraucht ihn auch nicht (die Fifth-Circle-Regel „genau 1 Ziel"). Hero- und
//    Creature-Ziele laufen ueber ZWEI Hooks (`beforeDamage` bzw.
//    `beforeCreatureDamageBatch`, nur Batch mit EINEM Eintrag), teilen sich aber
//    EINEN Zaehler.
//  · „first … each turn": der erste qualifizierende Treffer JEDER Runde (auch der
//    des Gegners: frisch je Spielerzug). Gezaehlt wird am HERO
//    (`hero._einzelschadenZug`, Engine): auch Schaden vor dem Anlegen und
//    Schaden ohne Creature (+0) verbraucht den Bonus; negierter nicht.
//  · Nur Schaden > 0 zaehlt als Treffer. Der Bonus wird vor den uebrigen
//    Rechnungen aufgeschlagen (`modifyAmount`, wie Thorad).
// ═══════════════════════════════════════════

const RB = require('./_race-boat-shared');

const CARD_NAME = 'Frog Race Boat';
const PRO_KREATUR = 50;

/** Der Bonus dieses Treffers, falls er qualifiziert; sonst 0. */
function bonusFuerEinzeltreffer(ctx, t, source, type, amount) {
  const engine = ctx._engine;
  if (!(amount > 0)) return 0;
  if (RB.inFlaechenschlag(engine)) return 0;
  if (engine.gs._spellCasterOverride) return 0;               // eine Creature wirkt den Zauber, nicht der Held
  if (!RB.schadenKommtVomTraeger(engine, t, source, type)) return 0;
  if (t.hero[`_einzelschadenZug${require('./_opp').zugFeld(engine.gs)}`] === engine.gs.turn) return 0;   // verbraucht ist der Bonus mit dem ersten wirklich gemachten Schaden, auch vor dem Anlegen (`engine._ersterSchadenMerken`)
  const n = RB.kreaturenAmHeld(engine, t.seite, t.heroIdx, t.inst.id);   // „other": unter Tempeste Moana ist das Boot selbst eine Creature
  engine.log('frog_race_boat', { hero: t.hero.name, creatures: n, bonus: PRO_KREATUR * n });
  return PRO_KREATUR * n;
}

module.exports = {
  activeIn: ['support'],

  /** Schadensvorschau der Zielwahl: der erste Einzelschaden des Heroes in diesem Zug. */
  estimateDamageBonus(engine, seite, heroIdx, baseDamage, damageType, opts, inst) {
    if (!opts?.isSingleTarget || !inst || damageType === 'creature' || engine.gs._spellCasterOverride || engine.gs.players[seite]?.heroes?.[heroIdx]?.[`_einzelschadenZug${require('./_opp').zugFeld(engine.gs)}`] === engine.gs.turn) return baseDamage;
    return baseDamage + PRO_KREATUR * RB.kreaturenAmHeld(engine, seite, heroIdx, inst.id);
  },

  /** „A Hero can only have 1 "Race Boat" Artifact equipped to it." */
  canEquipToHero: RB.canEquipToHero,

  hooks: {
    /** Heldenziel: ein einzelnes Schadensereignis. */
    beforeDamage: async (ctx) => {
      const t = RB.traeger(ctx);
      if (!t) return;
      const bonus = bonusFuerEinzeltreffer(ctx, t, ctx.source, ctx.type, ctx.amount);
      if (bonus > 0) ctx.modifyAmount(bonus);
    },

    /** True Damage (Rockfall, Surefire Shot …): „cannot be reduced or negated" verbietet nur Senkungen, der Bonus erhöht (wie Cheering Rabbit). */
    beforeTrueDamage: async (ctx) => {
      const t = RB.traeger(ctx);
      if (!t) return;
      const bonus = bonusFuerEinzeltreffer(ctx, t, ctx.source, ctx.type, ctx.amount);
      if (bonus > 0) ctx.modifyAmount(bonus);
    },

    /** Creature-Ziel: nur ein Batch mit GENAU einem Eintrag ist ein Einzelziel. */
    beforeCreatureDamageBatch: async (ctx) => {
      const t = RB.traeger(ctx);
      if (!t) return;
      const entries = ctx.entries || [];
      if (entries.length !== 1) return;
      const e = entries[0];
      const bonus = bonusFuerEinzeltreffer(ctx, t, e.source, e.type, e.amount);
      if (bonus > 0) { if (typeof e.modifyAmount === 'function') e.modifyAmount(bonus); else e.amount += bonus; }   // Zuschlag, nicht absolut
    },
  },

  _test: { PRO_KREATUR },
};
