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
  const { hasCardType, isArtifactCreature, hasNumericCreatureLevel, baseCardName } = require('./_hooks');
  const cardDB = engine._getCardDB();
  const namen = new Set();
  const ziele = [...engine.getCreatureTargets(pi), ...engine.heldCreatures().filter(i => i.controller === pi).map(i => ({ cardInstance: i, cardName: i.name }))];   // samt Hulijing in Creature-Gestalt
  for (const t of ziele) {
    const c = (t.cardInstance ? engine.getEffectiveCardData(t.cardInstance) : null) || cardDB[t.cardName];
    if (c && hasCardType(c, 'Creature') && !isArtifactCreature(c) && hasNumericCreatureLevel(c) && engine.originalStufe(c) === 0) namen.add(baseCardName(t.cardName)); // stufe-ok: Kreatur, kein Spell
  }
  return namen;
}

/** Einschlag des brennenden Klumpens / der Blitze (`T` in public/app-fx-138.jsx): so lange wartet das Skript vor der Wirkung. */
const KLUMPEN_MS = 520, BLITZ_MS = 120;

/**
 * Animation eines Slime-Effekts (`play_slime_effect` → app-fx-138). `art` = 'splashy' | 'shiny' | 'fiery' | 'sparky' | 'shadowy' | 'cloudy';
 * `to` = Zone `{ owner, heroIdx, zoneSlot }` (−1 = Held), `staerke` = Zahl für die Größe (Splashy: verschiedene Creatures).
 */
function slimeSzene(ctx, art, to = null, staerke = undefined) {
  const slot = ctx.card?.zoneSlot;
  if (slot == null || slot < 0) return;   // liegt nicht in einer Support Zone: kein Bild
  ctx._engine._broadcastEvent('play_slime_effect', {
    art, from: { owner: ctx.cardHeroOwner ?? ctx.cardOwner, heroIdx: ctx.card.heroIdx ?? ctx.cardHeroIdx, zoneSlot: slot },
    ...(to ? { to } : null), ...(staerke != null ? { staerke } : null),
  });
}

/** So lange braucht ein Slime vom Zustand bis zur fertigen Figur: Karte im Feld, die Figur steigt aus ihr auf (app-fx-46: 567 ms). */
const LANDUNG_MS = 700;
const { Merker } = require('./_gedaechtnis');
const gelandet = new Merker();   // Instanz → Platz und Zug der letzten Landung (Slime Rancher löst denselben Einsatz-Effekt zweimal aus: gewartet wird einmal)

/** Erste Zeile jedes Einsatz-Effekts (`onPlay`) eines Slimes (Spielgestalter 24.12.2026: „Slimes sollen erst komplett auf dem Board erscheinen, inklusive ihres Idle-Sprites, ehe ihre Effekte auslösen"). */
async function slimeGelandet(ctx) {
  const inst = ctx.card, engine = ctx._engine;
  if (!inst || inst.zone !== 'support') return;
  const platz = `${engine.gs?.turn}:${inst.heroIdx}:${inst.zoneSlot}`;
  if (gelandet.get(inst) === platz) return;
  gelandet.set(inst, platz);
  engine.sync();
  await engine._delay(LANDUNG_MS);
}

/** Zone eines gewählten Ziels (Held oder Creature) für `slimeSzene`. */
const zielZone = (t) => ({ owner: t.owner, heroIdx: t.heroIdx, zoneSlot: t.type === 'hero' ? -1 : (t.slotIdx ?? -1) });

module.exports = { slimeLevelUpHook, levelNullNamen, slimeSzene, slimeGelandet, zielZone, KLUMPEN_MS, BLITZ_MS, LANDUNG_MS };
