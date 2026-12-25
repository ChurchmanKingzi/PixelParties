'use strict';
// ═══════════════════════════════════════════
//  CARD EFFECT: "Sparrow Potion Creature" (Effekt-Override, kein Kartenname)
//  Creature/Token — 50 HP, kein Level — aktiver Effekt (einmal pro Zug)
//
//  Eine Potion, die „Sparrow, the Buffoon of the Treasure Cave" als Creature beschworen hat (`_potion-creature-shared.js`), trägt `counters._effectOverride = 'Sparrow Potion Creature'`.
//  Ihr aktiver Effekt IST der Effekt der Potion: derselbe Auslöseweg wie bei Tuscan Mystic und dem Potion Launcher (`loesePotionAus`), mit denselben Toren, Zielwahlen und Einmal-Regeln
//  (Magnetic Potion: nur eine je Zug — der Trank stempelt seine Zug-Sperre selbst). Einmal pro Zug und Beschwörungsschlaf regelt die Engine für jede Kreatur (HOPT je Instanz).
//  Reaktions-Tränke (Cloud in a Bottle …) haben kein nutzbares `canActivate` — die Kreatur ist dann ohne aktiven Effekt.
// ═══════════════════════════════════════════

const { potionSpielbar, loeseAus } = require('./_potion-creature-shared');

module.exports = {
  activeIn: ['support'],
  creatureEffect: true,

  canActivateCreatureEffect(ctx) {
    const inst = ctx.card;
    const name = inst?.counters?._potionKreatur;
    if (!name) return false;
    const engine = ctx._engine;
    const pi = inst.controller ?? inst.owner;
    return potionSpielbar(engine, pi, name);
  },

  onCreatureEffect: async (ctx) => {
    const engine = ctx._engine;
    const inst = ctx.card;
    const name = inst?.counters?._potionKreatur;
    if (!name) return false;
    const pi = inst.controller ?? inst.owner;
    if (!potionSpielbar(engine, pi, name)) return false;
    const r = await loeseAus(engine, pi, name, { ohneSparrow: true, zaehltNicht: true });   // die Karte IST schon die Kreatur - nichts zu beschwoeren
    engine.sync();
    return !!r;   // gefizzelt (kein Ziel mehr, Abbruch der Zielwahl) = nichts verbraucht
  },
};
