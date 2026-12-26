'use strict';
// ═══════════════════════════════════════════
//  GETEILT: „chooses exactly 1 Hero they control" / „chooses one of their own Heroes"
//  (Flesh-Eating Swarm Trap, Party Crasher)
//
//  Spielgestalter 25.12.2026: die auslösende Karte muss EXAKT EINEN Hero und NICHTS anderes
//  wählen. Was sie in EINER Wahl nimmt, zählt die Engine (`chosenHero` am Kettenglied,
//  `opts.anzahlGewaehlt` im Zielfenster). Karten, die in mehreren Schritten wählen, stehen
//  hier: im Moment der Heldenwahl sieht das Fenster ihre übrigen Wahlen noch nicht.
//  Nur Pflichtwahlen.
//
//  Nr. 127: es zählt, was TATSÄCHLICH gewählt wurde. „You may then choose …" (Loot the Princess, Pressure
//  Projectile, Kappa Sword Slash, dritter Strong Ox Headbutt) fragt am eigenen Hero darum VOR dem Schaden:
//  abgelehnt → jetzt öffnet das Fenster der beiden, etwas gewählt → sie lösen nicht aus. „Up to" mit genau
//  einem gewählten Hero löst aus.
//    promptDamageTarget({ …, spaetereWahl: (t) => boolean })       steht nach dieser Wahl noch eine freiwillige an?
//    const z = await zusatzwahlZuerst(ctx, target, spaetereWahl, waehle, { damageType });
//    if (z?.negiert) return;                                       // abgefangen
//    `promptEffectTarget` kennt `spaetereWahl` auch (Exorcism, Inheritance Ceremony); danach selbst `heldenwahlNachholen(ctx, target)`, wenn nichts mitgewählt wurde (Entscheidung 138).
//    …Schaden…; const wahl = z ? z.wahl : await waehle();         // z = null: nicht am eigenen Hero, Reihenfolge wie gedruckt
// ═══════════════════════════════════════════

const WAEHLT_MEHR = new Set([
  'Alliance', 'Alluring Light', 'Difficulty Lever', 'Disarm', 'Divine Gift of Equality', 'Expedition', 'Fire Bolts', 'Javelin Throw', 'Overcharge',
  'Patty, the Ninja of Revenge', 'Sickly Cheese', 'Sword in a Bottle', 'Tea', 'Telekinesis', 'The Yeeting', 'Weapon Storm',
]);

/** Wählt diese Karte laut Text außer dem einen Hero noch etwas anderes? */
const waehltMehr = (cardName) => WAEHLT_MEHR.has(cardName);

/** Eine Ziel-Einzelwahl: der eigene Hero des Wählenden (nur dann können die beiden Karten antworten)? */
const eigenerHero = (engine, t, pi) => t?.type === 'hero' && engine.kontrolleurVonHeld(t.owner, t.heroIdx) === pi;

/**
 * Freiwillige Zusatzwahl am eigenen Hero vorziehen und danach das aufgeschobene Heldenwahl-Fenster öffnen (siehe Kopf).
 * @returns {Promise<null|{wahl: any, negiert?: boolean}>} null = nichts vorgezogen
 */
async function zusatzwahlZuerst(ctx, target, spaetereWahl, waehle, { damageType } = {}) {
  const engine = ctx._engine, pi = ctx.cardOwner;
  if (!eigenerHero(engine, target, pi) || !spaetereWahl(target)) return null;
  const wahl = await waehle();
  if (wahl) return { wahl };
  return { wahl: null, ...(await heldenwahlNachholen(ctx, target, { damageType }) ? { negiert: true } : {}) };
}

/** Das aufgeschobene Heldenwahl-Fenster (`spaetereWahl`) öffnen: es wurde nichts weiter gewählt. @returns {Promise<boolean>} true = die Karte ist negiert */
async function heldenwahlNachholen(ctx, target, opts = {}) {
  const engine = ctx._engine;
  const pt = await engine._checkPostTargetHandReactions([target], ctx.card, { ausZielwahl: true, nurHeldenwahl: true, ...opts });
  if (!pt?.effectNegated) return false;
  engine._negiereLaufendeKarte(ctx.card, { immer: true });
  await engine.negationsBilder(ctx.card, [target], pt);
  return true;
}

module.exports = { waehltMehr, WAEHLT_MEHR, eigenerHero, zusatzwahlZuerst, heldenwahlNachholen };
