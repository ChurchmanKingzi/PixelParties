// ═══════════════════════════════════════════
//  CARD EFFECT: "Cute Wings"
//  Artifact (Equipment, Cost 10)
//
//  "Equip this card to a Hero you control. All Creatures that Hero
//   summons count as 'Cute' Creatures."
//
//  This is a PURELY PASSIVE equip — it has no hooks / active behaviour of
//  its own (same shape as Diver Helmet). The grant is enforced by every
//  consumer reading the shared helper `heroHasCuteWings` in
//  `_cute-shared.js`. "Creatures that Hero summons" shows up two ways:
//   • SUMMON-DECISION gates — "would a Creature summoned by THIS Hero
//     count as Cute?" — Cute Princess Mary's "only Cute / Cute ignores
//     level" gate and Army of the Cute's "Cute target" pick both add
//     `|| heroHasCuteWings(engine, pi, heroIdx)`, so a Wings Hero may
//     summon ANY Creature (Mary) / pick ANY Creature (Army caster).
//   • BOARD membership — `isCuteCreatureInst` (Pink Sky, Cute
//     Conversion): nur Creatures, die DIESER Hero mit angelegten Wings
//     beschworen hat (Entscheidung 149, Spielgestalter 26.12.2026);
//     ein „place" zählt, wenn es von ihm ausgeht (Entscheidung 150).
//     Gemerkt bei der Landung (`engine.beschwoererSetzen`), gültig,
//     solange diese Wings liegen.
//
//  Equipment placement is driven by the card DB subtype ('Equipment') in
//  server.js `doPlayArtifact`, not by this module, so no placement logic
//  is needed here. `isEquip: true` is declared so the loader recognises
//  the module (it has no hooks) and treats it as an equip consistently.
//
//  When authoring a NEW card that checks whether a Creature is "Cute",
//  consult the `_cute-shared.js` helpers — never read `cardData.archetype`
//  directly, or the Wings grant is silently ignored.
// ═══════════════════════════════════════════

module.exports = {

  /**
   * „Equip this card to a Hero you control." — Seitenbindung, siehe
   * `equipOwnSideOnly` in CARD_API.md. Ohne die Fahne gilt die
   * Hausvorgabe „Ausruestung darf an beide Seiten" (Al, 5.9.: der
   * Kartentext ist bindend).
   */
  equipOwnSideOnly: true,
  isEquip: true,
  activeIn: ['support'],
};
