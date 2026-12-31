// ═══════════════════════════════════════════
//  „PERFORMS AN ACTION" — gemeinsamer Ausloeser (v1157)
//
//  Al 17.9.: Karten mit „Whenever the equipped Hero performs an Action"
//  reagieren auch auf REAKTIONEN, die dieser Held wirkt (z.B.
//  Decapitating Strike).
//
//  Zwei Engine-Kanaele ergeben zusammen die Handlung eines Helden:
//    • `onAnyActionResolved` — jede Aktion aus jedem Aktionspfad,
//      inklusive inhaerenter und Zusatzaktionen; Heldeneffekte nur mit
//      Aktionskosten (Als Ruling 4.8.);
//    • `onReactionResolved`  — eine Hand-/Kettenreaktion, die ein Held
//      gewirkt hat (`engine._rxAufgeloest`). Artefakte und Potions ohne
//      Wirker melden sich dort nicht.
//  Beide liefern `playerIdx`, `heroIdx`, `actionType`, `playedCardName`;
//  der Reaktionskanal zusaetzlich `isReaction: true`.
//
//  `onAnyActionResolved` selbst bleibt reaktionsfrei: die Aktions-Oekonomie
//  haengt daran. Bleed und der Zugzaehler zaehlen Reaktionen trotzdem
//  (Spielgestalter 31.12.2026: jede Reaction eines Heroes ist eine Action).
//
//  Verwendung im Kartenskript:
//    hooks: { ...handlungsHooks(async (ctx) => { … }) }
// ═══════════════════════════════════════════

//  ★ REGEL (Spielgestalter 23.12.2026, für ALLE Karten): „when … uses/performs an Attack/Spell/Action" löst auch aus, wenn die Attack/der Spell/
//  die Action NEGIERT wurde — benutzt ist benutzt. Die Engine meldet das getrennt:
//    • `onActionPrevented`   — negierte Aktion oder Reaktion (Felder wie `onAnyActionResolved`, dazu `wurdeNegiert: true`; Reaktion: `isReaction`);
//    • `afterSpellPrevented` / `afterAttackPrevented` — negierter Spell / negierte Attack (Felder wie `afterSpellResolved`, `damageTargets: []`).
//  `handlungsHooks` und `gewirktHooks` hören beides. NICHT gemeint sind Texte, die ein Ergebnis verlangen („hits", „defeats", „after it has resolved").
function handlungsHooks(fn) {
  return { onAnyActionResolved: fn, onReactionResolved: fn, onActionPrevented: fn };
}

/** „When this Hero uses/performs an Attack or Spell": aufgelöst ODER negiert (`ctx.wurdeNegiert`). */
function gewirktHooks(fn) {
  return { afterSpellResolved: fn, afterSpellPrevented: fn, afterAttackPrevented: fn };
}

module.exports = { handlungsHooks, gewirktHooks };
