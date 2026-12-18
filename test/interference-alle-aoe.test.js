'use strict';
// Interference gegen ALLE Mehrziel-Schläge: jede AoE-Karte (Spells, Attacks, Artefakte, Kreatur-Effekte) wird mit der echten Engine ausgelöst — Ziele: 3 Helden + 3 Kreaturen des Gegners —
// einmal ohne und einmal mit Interference (Stufe 1/2/3) am ersten gegnerischen Helden. Erwartung: Stufe 2: der Held nimmt 0; Stufe 1: höchstens die aufgerundete Hälfte; Stufe 3: KEIN gegnerischer Held nimmt Schaden.
// Neue AoE-Karten tragen sich in `AOE_KARTEN` ein (Merkmal: „kann EIN Einsatz mehrere Ziele treffen?", CARD_API „Interference"). Andras (Hit-all): `definitely-not-andras.test.js`.
const test = require('node:test');
const assert = require('node:assert/strict');
const { GameEngine } = require('../cards/effects/_engine');
const { loadCardEffect } = require('../cards/effects/_loader');
const ALLE = require('../data/cards.json');

const AOE_KARTEN = [
  'Armageddon', 'Boiling Oil', 'Butterfly Cloud', 'Call for Help', 'Cataclysm', 'Chain Lightning', 'Chaos Magic', 'Explosion', 'Fireball', 'Flame Avalanche',
  'Forbidden Zone', 'Laser Volley', 'Magic Arrows', 'Pyroblast', 'Ricochet', 'Time Distortion', 'Whirlwind Strike',            // Spells / Attacks
  'Difficulty Lever',                                                                                                              // Artefakt
  'Assault Eagle', 'Gangster Angel', 'Mr. Jiggles', 'Rebelliokai Oblivious Oni', 'Cardinal Beast Qinglong',                       // Kreatur-Effekte
];

const leer = () => [[], [], []];
function bauen(stufe) {
  const hs = (pre) => [0, 1, 2].map(i => ({ name: `${pre}${i}`, hp: 1000, maxHp: 1000, atk: 150, baseAtk: 150, statuses: {} }));
  const gs = { turn: 5, activePlayer: 0, currentPhase: 3, log: [], hoptUsed: {}, areaZones: [[], []], players: [
    { username: 'Ich', socketId: 's1', hand: ['Fireball', 'Cavalry'], mainDeck: ['Cavalry', 'Archer', 'Fireball', 'Cavalry', 'Archer'], discardPile: ['Fireball'], deletedPile: [], gold: 50, heroes: hs('I'), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], potionDeck: [] },
    { username: 'Gegner', socketId: 's2', hand: ['Fireball'], mainDeck: ['Cavalry'], discardPile: [], deletedPile: [], gold: 50, heroes: hs('G'), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], potionDeck: [] },
  ] };
  if (stufe) gs.players[1].abilityZones[0] = [Array(stufe).fill('Interference'), [], []];
  gs.players[1].supportZones[1][0] = ['Archer']; gs.players[1].supportZones[1][1] = ['Cavalry']; gs.players[1].supportZones[2][0] = ['Cavalry'];
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  e.sync = () => {}; e._delay = async () => {}; e._broadcastEvent = () => {}; e.showTriggeredEffect = async () => {};
  e.isPuzzle = true; e._cpuPlayerIdx = 0; e.isCpuPlayer = (pi) => pi === 0;
  for (let h = 0; h < 3; h++) { e._trackCard(`I${h}`, 0, 'hero', h, -1); e._trackCard(`G${h}`, 1, 'hero', h, -1); }
  e._trackCard('Archer', 1, 'support', 1, 0); e._trackCard('Cavalry', 1, 'support', 1, 1); e._trackCard('Cavalry', 1, 'support', 2, 0);
  e.performKettenfenster = async () => ({ negated: false });
  e.promptEffectTarget = async (pi, ziele, cfg) => {
    const ok = ziele.filter(t => !t.ineligible);
    const gegn = ok.filter(t => (t.owner ?? 1) !== pi);
    const liste = gegn.length ? gegn : ok;
    return liste.slice(0, Math.max(cfg?.minRequired ?? 0, Math.min(cfg?.maxTotal ?? cfg?.selectCount ?? 99, 99))).map(t => t.id);
  };
  e._getCpuTargetResponse = async (liste, cfg) => e.promptEffectTarget(0, liste, cfg);
  e.promptGeneric = async (pi, p) => {
    if (p.type === 'zonePick') return { heroIdx: p.zones[0].heroIdx, slotIdx: p.zones[0].slotIdx, owner: p.zones[0].owner };
    if (p.type === 'cardGallery') return { cardName: (p.cards || [])[0]?.name, source: (p.cards || [])[0]?.source };
    return p.type === 'confirm' ? { confirmed: true } : true;
  };
  return { e, gs };
}

async function lauf(name, stufe) {
  const cd = ALLE.find(c => c.name === name);
  const script = loadCardEffect(name);
  const { e, gs } = bauen(stufe);
  gs._spellDamageLog = [];
  const typ = cd.cardType;
  if ((typ === 'Spell' || typ === 'Attack') && script?.hooks?.onPlay) {
    const inst = e._trackCard(name, 0, 'hand', 0, -1);
    await e.runHooks('onPlay', { _onlyCard: inst, playedCard: inst, cardName: name, zone: 'hand', heroIdx: 0, _skipReactionCheck: true });
    e._untrackCard(inst.id);
  } else if (typ === 'Artifact') {
    const inst = e._trackCard(name, 0, 'support', 0, 0); gs.players[0].supportZones[0][0] = [name];
    if (script.onEquipEffect) await script.onEquipEffect(e._createContext(inst, {}));
    else {   // Artefakt mit `resolve` (Difficulty Lever)
      const ziele = script.getValidTargets ? script.getValidTargets(gs, 0, e).filter(x => !x.ineligible) : [];
      await script.resolve(e, 0, ziele.slice(0, 3).map(x => x.id), ziele);
    }
  } else if (typ === 'Creature') {
    const inst = e._trackCard(name, 0, 'support', 0, 0); gs.players[0].supportZones[0][0] = [name];
    await script.onCreatureEffect(e._createContext(inst, {}));
  } else throw new Error(`${name}: Kartenart ${typ} nicht vorgesehen`);
  return gs.players[1].heroes.map(h => 1000 - h.hp);
}

test('Interference: jede AoE-Karte der Liste greift die Schutzstufen 1/2/3 (Held 0 des Gegners)', async () => {
  const zufall = Math.random; Math.random = () => 0.42;   // deterministisch (Chaos Magic, Call for Help …)
  const warn = console.error, warn2 = console.warn; console.error = () => {}; console.warn = () => {};
  const fehler = [];
  try {
    for (const name of AOE_KARTEN) {
      const basis = await lauf(name, 0);
      if (!(basis[0] > 0 && basis.filter(x => x > 0).length >= 1)) { fehler.push(`${name}: Probelauf trifft Held 0 nicht (${basis})`); continue; }
      const s1 = await lauf(name, 1), s2 = await lauf(name, 2), s3 = await lauf(name, 3);
      if (s2[0] !== 0) fehler.push(`${name}: Stufe 2 — Held 0 nimmt ${s2[0]} statt 0`);
      if (s1[0] > Math.ceil(basis[0] / 2)) fehler.push(`${name}: Stufe 1 — Held 0 nimmt ${s1[0]} (Basis ${basis[0]}, erlaubt ${Math.ceil(basis[0] / 2)})`);
      if (s3.some(x => x !== 0)) fehler.push(`${name}: Stufe 3 — ein Held nimmt trotzdem Schaden (${s3})`);
    }
  } finally { Math.random = zufall; console.error = warn; console.warn = warn2; }
  assert.deepEqual(fehler, []);
});
