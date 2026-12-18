'use strict';
// ═══════════════════════════════════════════
//  CARD EFFECT: "Crying Seagulls"
//  Creature (Normal, Lv0, 30 HP, Summoning Magic) — PP MBS1
//
//  „Any damage the corresponding Hero would take, except from Spells, is halved (rounded up)."
//  (Neufassung 18.12.2026: vorher Lv1 mit „Attacks are treated as Spells, and being hit by a Creature effect is treated as being hit by a Spell".)
//
//  ── Auslegung ───────────────────────────────────────────────────────────
//  • „corresponding Hero" = der Held, in dessen Support Zone die Kreatur steht (Brettseite der Kreatur, Spalte `heroIdx`). Schaden an anderen Helden und an Kreaturen bleibt unberührt.
//  • JEDER Schaden, den dieser Held erleidet, außer Schaden von SPELLS: Attacks, Creature-Effekte, Heldeneffekte, Burn/Poison/Bleed, Flächenschaden, Rückstoß …
//    „Von Spells" = `engine.quelleIstSpell(source, { damageType })` — echte Spell-Karten UND als Spell geltende Heldeneffekte/Stempel (Alice, Clash of Champions …). Quellen ohne Namen
//    (Status-Ticks) zählen als NICHT von einem Spell (kein Rückgriff auf den „laufenden" Spell).
//  • Halbiert, aufgerundet: Multiplikator 0,5 in „Punkt vor Strich" (`ctx.multiplyAmount(0.5)`, die Engine rundet den Endbetrag auf: 25 → 13). Eine Sperre „cannot be reduced" (Ida, True
//    Damage) geht vor. Mehrere Seagulls beim selben Helden: jede halbiert (Faktor 0,25).
//  • Passiv: ruht, solange die Kreatur negiert/gefroren/betäubt ist (`isCardPassiveDormant`).
// ═══════════════════════════════════════════

const CARD_NAME = 'Crying Seagulls';

module.exports = {
  activeIn: ['support'],

  hooks: {
    beforeDamage: async (ctx) => {
      if (ctx.cancelled) return;
      const engine = ctx._engine;
      const inst = ctx.card;
      if (!inst || inst.zone !== 'support' || inst.faceDown) return;
      if (inst.counters?.negated || inst.counters?.nulled) return;
      if (engine.isCardPassiveDormant?.(inst)) return;
      const ziel = ctx.target;
      if (!ziel || ziel.hp === undefined) return;                         // nur Helden
      const feld = engine.physicalSide(inst);
      const selbst = engine.gs.players[feld]?.heroes?.[inst.heroIdx];
      if (ziel !== selbst) return;                                         // nur der zugehörige Held
      if (ctx.cannotBeReduced) return;
      const q = ctx.source;
      const name = (q && typeof q === 'object') ? (q.name || q.cardName) : (typeof q === 'string' ? q : null);
      if (name && engine.quelleIstSpell(q, { damageType: ctx.type })) return;   // „except from Spells"
      const vorher = ctx.amount;
      ctx.multiplyAmount(0.5);
      if (vorher > 0) engine.log('crying_seagulls_halve', { target: ziel.name, from: vorher, to: ctx.amount, source: name || null });
    },
  },

  _test: { CARD_NAME },
};
