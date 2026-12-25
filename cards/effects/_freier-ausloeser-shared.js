'use strict';
// ═══════════════════════════════════════════
//  Surprises ohne echten Auslöser: Telekinesis, Sabrina, Baby Spider, Cute Spider (`sourceInfo.telekinesis`)
//
//  Nr. 119 (Spielgestalter 25.12.2026): auch Surprises, die auf einen Angreifer oder eine Creature antworten (Frost Rune, Tharxian Horse, Man-Eater Birds,
//  Crimson Web, Anti Grav Trap …), lassen sich so aktivieren. „The attacker"/„that Creature" ist dann ein frei gewähltes Ziel, das Negieren entfällt.
//
//    const q = await freierAusloeser(ctx, sourceInfo, { types, title, description, … });   // ohne Telekinesis: `sourceInfo` unverändert
//    if (!q) return null;                                                                   // kein Ziel
//    …Wirkung wie immer gegen `q` (isCreatureSource/resolveSourceCreature, q.owner/q.heroIdx)…
//    return negiertAusloeser(sourceInfo);                                                   // null statt `{ effectNegated: true }`
// ═══════════════════════════════════════════

/** Die Quelle, gegen die sich die Surprise richtet; ohne echten Auslöser wählt der Spieler sie (`cfg` wie `promptDamageTarget`). */
async function freierAusloeser(ctx, sourceInfo, cfg) {
  if (!sourceInfo?.telekinesis) return sourceInfo;
  const t = await ctx.promptDamageTarget({
    side: 'any', types: ['hero', 'creature'], dealsDamage: false, confirmClass: 'btn-danger',
    cancellable: false,   // pflichtwahl: die Surprise ist schon aufgedeckt
    noSpellCancel: true, ...cfg,
  });
  if (!t) return null;
  const inst = t.type === 'hero' ? null : (t.cardInstance || null);
  return {
    ...sourceInfo, owner: t.owner, heroIdx: t.heroIdx, cardName: inst ? inst.name : null,
    ...(inst ? { cardInstance: inst, _creatureCasterForSource: inst } : {}),   // auch Puppets und verwandelte Karten zählen hier als Creature
  };
}

/** Rückgabe von `onSurpriseActivate`: ohne echten Auslöser gibt es nichts zu negieren. */
const negiertAusloeser = (sourceInfo) => (sourceInfo?.telekinesis ? null : { effectNegated: true });

module.exports = { freierAusloeser, negiertAusloeser };
