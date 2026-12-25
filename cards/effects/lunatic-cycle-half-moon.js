// ═══════════════════════════════════════════
//  CARD EFFECT: "Lunatic Cycle - Half Moon"
//  Artifact (Equipment, Cost 12, Lunatic)
//
//  Play condition: ≥1 "Lunatic Cycle - Crescent
//  Moon" on the board (either side).
//  Equip to a Hero you control → that Hero cannot
//  take more than half its max HP as damage in a
//  single instance (rounded up).
//
//  Deckel am Endbetrag jedes Treffers über das
//  Engine-Feld `schadensDeckelAmWirt`.
// ═══════════════════════════════════════════

const { lunaticCycleCountByName } = require('./_lunatic-shared');

const PREREQ = 'Lunatic Cycle - Crescent Moon';

module.exports = {
  // Ausdrückliche Seitenbindung des Kartentexts („… a Hero you control“): CARD_API `equipOwnSideOnly`. `canEquipToHero` allein bindet nicht mehr an die eigene Seite.
  equipOwnSideOnly: true,
  isEquip: true,
  activeIn: ['support'],

  canEquipToHero(gs, playerIdx, heroIdx, engine) {
    return lunaticCycleCountByName(engine, PREREQ) >= 1;
  },

  schadensDeckelAmWirt: (engine, inst, hero) => Math.ceil((hero.maxHp || 0) / 2),

  hooks: {},
};
