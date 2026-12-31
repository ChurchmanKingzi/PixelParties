'use strict';
// ═══════════════════════════════════════════
//  NACHLAUF — zugesagte Folgen eines Heldeneffekts, wenn der Hero den Effekt inzwischen nicht mehr hat
//
//  Rha'Bi („At the start of your next turn, add all cards placed by this effect to your hand …") und Rick („revive that Hero … at the beginning of your next turn") versprechen etwas für den
//  nächsten eigenen Zug. ???, the Shapeshifter legt die Gestalt schon am Ende des Gegnerzuges ab (True Form kann zurückgenommen werden): der Zugbeginn-Haken der Gestalt läuft dann nicht mehr.
//  Die Zusage steht am Heldenobjekt; hier wird sie eingelöst — mit demselben Skript, an der eigenen Heldeninstanz. Hat der Hero den Effekt noch, tut das sein normaler Haken.
// ═══════════════════════════════════════════
const { loadCardEffect } = require('./_loader');
const { hatEffekt } = require('./_gained-effects-shared');

/** Karten mit Zusage: Skript-Vertrag `nachlaufOffen(engine, hero)` → steht noch etwas aus? und `nachlaufGefallen(engine, hero)` → der Hero ist gefallen, die Zusage verfällt. */
const KARTEN = ["Rha'Bi, the Living Skeleton", 'Rick, the Trigger Happy Undertaker'];

function* offene(engine, nur = null) {
  for (let seite = 0; seite < engine.gs.players.length; seite++) {
    for (const [heroIdx, hero] of (engine.gs.players[seite]?.heroes || []).entries()) {
      if (!hero?.name || (nur && hero !== nur)) continue;
      for (const name of KARTEN) {
        if (hatEffekt(hero, name)) continue;
        const skript = loadCardEffect(name);
        if (skript?.nachlaufOffen?.(engine, hero)) yield { seite, heroIdx, hero, skript };
      }
    }
  }
}

/** Zugbeginn, nach den Zugbeginn-Haken. */
async function zugbeginn(engine) {
  for (const { seite, heroIdx, hero, skript } of [...offene(engine)]) {
    const inst = engine.heldInstanz(seite, heroIdx);
    if (!inst || hero.hp <= 0) continue;
    await skript.hooks.onTurnStart(engine._createContext(inst, { event: 'onTurnStart', turn: engine.gs.turn, activePlayer: engine.gs.activePlayer }));
  }
}

/** Der Hero ist endgültig gefallen. */
async function gefallen(engine, hero) {
  for (const { skript } of [...offene(engine, hero)]) await skript.nachlaufGefallen(engine, hero);
}

module.exports = { zugbeginn, gefallen };
