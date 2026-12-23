// ═══════════════════════════════════════════
//  Baustein: „Slime"-Kreaturen — Stufenanstieg zu Beginn des eigenen Zugs.
//
//  Kartentext (Cloudy, Fiery, Hardy, Icy, Rocky, Shadowy, Shiny, Slimy, Sparky, Splashy Slime):
//  „At the beginning of each of your turns, you MAY increase this Creature's level on your side of the board by 1."
//
//  Als Ruling (Al 26.10.): „may" = eine Ja/Nein-Frage statt automatischer Erhöhung. Nein/Abbruch = die Stufe bleibt, es wird nichts
//  verbraucht (der Anstieg selbst ist die einzige Wirkung). Die CPU nimmt die Erhöhung wie bisher immer (`cpuAutoConfirm`).
// ═══════════════════════════════════════════

/**
 * `onTurnStart`-Hook einer Slime-Karte (statt `ctx.changeLevel(1)` ohne Frage).
 * @param {string} cardName  Kartenname (Titel der Frage)
 */
function slimeLevelUpHook(cardName) {
  return async (ctx) => {
    if (!ctx.isMyTurn) return;
    const ja = await ctx.promptConfirmEffect({
      title: cardName,
      message: `Increase ${cardName}'s level by 1?`,
      cpuAutoConfirm: true,
    });
    if (!ja) return;
    await ctx.changeLevel(1);
  };
}

/**
 * Namen der Creatures, die `pi` kontrolliert und deren GEDRUCKTES Level 0 ist („Creature … with an original level of 0": Splashy, Shiny Slime).
 * Wirksame Kartendaten (Biomancy-Token tragen den Namen einer Potion). Ohne Level ist nicht Level 0: Tokens (Invader, Mummy …), Artifact Creatures
 * (Als Ruling 9.10.) und Puppets (nur „wählbar als Creature") zählen nicht.
 */
function levelNullNamen(engine, pi) {
  const { hasCardType, isArtifactCreature, hasNumericCreatureLevel } = require('./_hooks');
  const cardDB = engine._getCardDB();
  const namen = new Set();
  for (const t of engine.getCreatureTargets(pi)) {
    const c = (t.cardInstance ? engine.getEffectiveCardData(t.cardInstance) : null) || cardDB[t.cardName];
    if (c && hasCardType(c, 'Creature') && !isArtifactCreature(c) && hasNumericCreatureLevel(c) && c.level === 0) namen.add(t.cardName); // stufe-ok: Kreatur, kein Spell
  }
  return namen;
}

module.exports = { slimeLevelUpHook, levelNullNamen };
