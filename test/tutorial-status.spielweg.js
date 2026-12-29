'use strict';
// Hilfsprozess zu `tutorial-status.test.js` (kein eigener Test): Blow of the Venom Snake legt ihr Poison an, BEVOR Reizas Treffer-Effekt läuft (29.12.2026) — sonst ist das Status-Tutorial unlösbar.
const { game, out, errs } = require('./partie.spielweg.js');
const BLOW = 'Blow of the Venom Snake', REIZA = 'Reiza, the Chief Tormentor', KF = Array(3).fill('Fighting');
const gift = (g) => g.ps[1].heroes[0].statuses?.poisoned?.stacks ?? 0;
/** Blow als `n`-te Attack des Zuges auf den Gegner (oder seine Creature): Poison-Stacks. */
const blow = async (held, n, { st, creature } = {}) => {
  const g = await game({ hand: [BLOW], heroes: [{ name: held, abil: [KF] }] }, { heroes: [{ hp: 900, maxHp: 900, ...(st ? { st } : {}), sup: creature ? [creature] : [] }] }, { phase: 3 });
  g.ps[0].attacksPlayedThisTurn = n - 1; g.on(/Blow/, [creature ? 'equip-1-0-0' : 'hero-1-0'], { kind: 'target' }); await g.play(0, BLOW, { hero: 0 });
  return creature ? g.inst(1, 0, 0)?.counters?.poisonStacks ?? 0 : gift(g);
};

const SZENEN = {
  ohneReiza: async () => [await blow('Bomb Berserker Bartas', 1), await blow('Bomb Berserker Bartas', 2), await blow('Bomb Berserker Bartas', 3)],
  mitReiza: async () => [await blow(REIZA, 1), await blow(REIZA, 2), await blow(REIZA, 3)],
  creature: async () => [await blow(REIZA, 2, { creature: 'Blue-Ice Dragon' }), await blow('Bomb Berserker Bartas', 2, { creature: 'Blue-Ice Dragon' })],
  schonVergiftet: async () => { const st = { poisoned: { appliedTurn: 4, appliedBy: 0, stacks: 1 } }; return [await blow('Bomb Berserker Bartas', 2, { st }), await blow(REIZA, 2, { st })]; },
  // Status-Tutorial (Mission 4), dieselbe Aufstellung und der vorgesehene Weg: alle drei Heroes fallen zu Beginn des Gegnerzugs
  tutorial: async () => {
    const g = await game({ hand: ['Quick Attack', BLOW, 'Poison Vial', 'Divine Gift of Fire'], heroes: [{ name: 'Bomb Berserker Bartas', hp: 300, abil: [['Destruction Magic'], ['Fighting']] }, { name: REIZA, abil: [['Decay Magic'], ['Fighting']] }, { name: 'Medea, the Swamp Witch', abil: [['Alchemy'], ['Decay Magic']] }] },
      { heroes: [{ name: 'Elana, the Rocky Rebel', hp: 160 }, { name: 'Alleria, the Queen of Spiders', hp: 200 }, { name: 'Madaga, the Forsaken Seafarer', hp: 280 }] }, { phase: 2 });
    g.on(/Quick/, ['hero-1-1'], { kind: 'target' }); g.on(/Divine/, { playerIdx: 1 }); g.on(/Vial/, ['hero-1-0'], { kind: 'target' }); g.on(/Blow/, ['hero-1-2'], { kind: 'target' });
    await g.play(0, 'Quick Attack', { hero: 1 }); await g.play(0, 'Divine Gift of Fire', { hero: 0 }); await g.play(0, 'Poison Vial'); await g.phase(3); await g.play(0, BLOW, { hero: 1 });
    const stacks = g.ps[1].heroes.map(h => h.statuses?.poisoned?.stacks); await g.end(); return [stacks, g.ps[1].heroes.map(h => h.hp), g.gs.result?.winnerIdx ?? null];
  },
};

(async () => {
  const nur = process.argv.slice(2), R = {};
  for (const [k, f] of Object.entries(SZENEN)) {
    if (nur.length && !nur.includes(k)) continue;
    errs.length = 0;
    try { R[k] = await f(); if (errs.length) R[k] = { fehler: errs.slice(0, 2).join(' | ').slice(0, 600) }; } catch (err) { R[k] = { fehler: String(err && err.stack).slice(0, 600) }; }
    if (nur.length) out(k, JSON.stringify(R[k]));
  }
  out('ERGEBNIS ' + JSON.stringify(R));
  process.exit(0);
})();
