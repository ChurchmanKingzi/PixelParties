'use strict';
// Gemeinsamer Aufbau der Interference-Prüfungen (`interference-alle-aoe.test.js`): echte Engine, Spieler 0 = Wirker (3 Helden à 1000 HP, ATK 150),
// Spieler 1 = Gegner (3 Helden à 1000 HP + 3 Kreaturen). `stufe` > 0 hängt Interference (N Kopien = Stufe N) an den ERSTEN gegnerischen Helden.
const { GameEngine } = require('../cards/effects/_engine');
const { loadCardEffect } = require('../cards/effects/_loader');
const ALLE = require('../data/cards.json');

const leer = () => [[], [], []];
function bauen(stufe, vorbereitung, schutzSeite = 1) {
  const hs = (pre) => [0, 1, 2].map(i => ({ name: `${pre}${i}`, hp: 1000, maxHp: 1000, atk: 150, baseAtk: 150, statuses: {} }));
  const gs = { turn: 5, activePlayer: 0, currentPhase: 3, log: [], hoptUsed: {}, areaZones: [[], []], players: [
    { username: 'Ich', socketId: 's1', hand: ['Fireball', 'Cavalry'], mainDeck: ['Cavalry', 'Archer', 'Fireball', 'Cavalry', 'Archer'], discardPile: ['Fireball'], deletedPile: [], gold: 50, heroes: hs('I'), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], potionDeck: [] },
    { username: 'Gegner', socketId: 's2', hand: ['Fireball'], mainDeck: ['Cavalry'], discardPile: [], deletedPile: [], gold: 50, heroes: hs('G'), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], potionDeck: [] },
  ] };
  if (stufe) gs.players[schutzSeite].abilityZones[0] = [Array(stufe).fill('Interference'), [], []];   // `schutzSeite` 0 = der Wirker selbst (Effekte „all targets you control“)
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
    if (cfg?._waehlbarProbe) { cfg._waehlbarProbe.ids = ok.map(t => t.id); return []; }   // Trockenlauf der „wählbaren Ziele"
    const gegn = ok.filter(t => (t.owner ?? 1) !== pi);
    const liste = gegn.length ? gegn : ok;
    return liste.slice(0, Math.max(cfg?.minRequired ?? 0, Math.min(cfg?.maxTotal ?? cfg?.selectCount ?? 99, 99))).map(t => t.id);
  };
  e._getCpuTargetResponse = async (liste, cfg) => e.promptEffectTarget(0, liste, cfg);
  e.promptGeneric = async (pi, p) => {
    if (p.type === 'zonePick') return { heroIdx: p.zones[0].heroIdx, slotIdx: p.zones[0].slotIdx, owner: p.zones[0].owner };
    if (p.type === 'optionPicker') return { optionId: p.options[0].id };
    if (p.type === 'cardGalleryMulti') { const n = Math.max(...(p.validCounts || [1])); return { selectedIndices: Array.from({ length: n }, (_, k) => k) }; }
    if (p.type === 'cardGallery') return { cardName: (p.cards || [])[0]?.name, source: (p.cards || [])[0]?.source };
    return p.type === 'confirm' ? { confirmed: true } : true;
  };
  if (vorbereitung) vorbereitung(e, gs);
  return { e, gs };
}

async function laufStandard(name, stufe, vorbereitung) {
  const cd = ALLE.find(c => c.name === name);
  const script = loadCardEffect(name);
  const { e, gs } = bauen(stufe, vorbereitung);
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


module.exports = { bauen, laufStandard, loadCardEffect, ALLE, leer };
