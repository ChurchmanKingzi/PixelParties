// ═══════════════════════════════════════════
//  CARD EFFECT: "Mischief Militia - Chilly Dog"
//  Creature — Summoning Magic Lv1, 50 HP
//
//  Two passive auras:
//
//  1) FROZEN ≠ NEGATED on your side. Own-side
//     Heroes / Abilities / Creatures keep firing
//     their effects while Frozen. Stunned and
//     Negated still silence. (Card text:
//     "[Frozen] Heroes still can't perform
//     Actions" — Action eligibility is gated
//     elsewhere in the engine and is NOT lifted
//     by Chilly Dog, only passive hook firing
//     and effect / ability activation.)
//
//     Wiring: derived LIVE by the engine helper
//     `engine._isChillyDogActiveFor(pi)`, which
//     walks `cardInstances` and returns true iff
//     a Chilly Dog with an active effect sits on
//     pi's support side. Puzzle-mode boards (and
//     any other off-hook insertion path) work
//     instantly — the rule is "while a Chilly
//     Dog exists", not "when a Chilly Dog is
//     summoned". Hero scripts ask `frostStumm`
//     (`_hooks.js`), Creatures
//     `engine.isCreatureEffectSuppressed`.
//
//  2) Own-side Frozen Creatures may use their
//     active effects the turn they are summoned.
//     Also derived live (`beschwoerungsSchlaf`,
//     server activation gate): thawed again, the
//     normal rule is back — no Haste stamp.
// ═══════════════════════════════════════════

module.exports = {
  activeIn: ['support'],
  hooks: {},   // rein abgeleitete Auren; ohne das Feld verwirft der Loader das Skript
  // Engine-level opt-in honoured by `_isFrozenSilenceLifted(pi)`. While
  // any face-up Support Zone card on `pi`'s side carries this flag AND
  // is itself active (not negated / stunned / nulled / face-down /
  // attached to a dead Hero), Frozen Heroes / Abilities / Creatures
  // on that side keep firing passives and remain activatable. Stunned
  // / Negated / Nulled still silence. Frozen Heroes still can't
  // perform Actions — that gate is enforced separately.
  liftsFrozenSilenceForOwnSide: true,

  cpuMeta: {
    onDeathBenefit: 0,
  },
};
