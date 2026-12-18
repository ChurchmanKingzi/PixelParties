'use strict';
// Szenarien für `interference-alle-aoe.test.js`: je Karte eine Vorbereitung des Bretts und der Auslöser (Hand-Spiel, Aktivierung, Tod, Zugende, Reaktion …). Spieler 0 wirkt, Spieler 1 trägt Interference —
// `schutzSeite: 0` für Effekte auf EIGENE Ziele (Great Immortal Hydra …), `ausgenommen: [heldIdx]` für das erste Ziel eines Schlags, das nicht Teil des Flächenanteils ist (Explosivo's Sword).
const { loadCardEffect } = require('./interference.harness');
const spiel = async (e, name, heroIdx = 0) => {
  const inst = e._trackCard(name, 0, 'hand', heroIdx, -1);
  await e.runHooks('onPlay', { _onlyCard: inst, playedCard: inst, cardName: name, zone: 'hand', heroIdx, _skipReactionCheck: true });
  e._untrackCard(inst.id);
};
const ausruesten = (e, gs, pi, h, slot, name) => { gs.players[pi].supportZones[h][slot] = [name]; return e._trackCard(name, pi, 'support', h, slot); };
const kreatur = (e, gs, pi, h, slot, name) => ausruesten(e, gs, pi, h, slot, name);
const SZENARIEN = {
  'Blind Destruction': { vorbereitung: (e, gs) => { for (let h = 0; h < 3; h++) { ausruesten(e, gs, 1, h, 2, "Skullmael's Greatsword"); } ausruesten(e, gs, 0, 1, 2, "Skullmael's Greatsword"); }, lauf: (e) => spiel(e, 'Blind Destruction') },
  'Dance of the Flame Pillars': { vorbereitung: (e, gs) => { gs.players[0].discardPile = ['Fireball', 'Flame Avalanche', 'Magic Arrows']; }, lauf: (e) => spiel(e, 'Dance of the Flame Pillars') },
  'Energy Drain': { vorbereitung: (e, gs) => { gs.players[0].heroes[0].hp = 500; }, lauf: (e) => spiel(e, 'Energy Drain') },
  'Rain of Arrows': { vorbereitung: (e, gs) => { kreatur(e, gs, 0, 1, 0, 'Archer'); kreatur(e, gs, 0, 1, 1, 'Archer'); kreatur(e, gs, 0, 2, 0, 'Archer'); }, lauf: (e) => spiel(e, 'Rain of Arrows') },
  'Holy Selection': { vorbereitung: (e, gs) => { gs.players[1].abilityZones[0][1] = ['Necromancy']; gs.players[1].abilityZones[1][0] = ['Necromancy']; gs.players[1].abilityZones[2][0] = ['Necromancy']; }, lauf: (e) => spiel(e, 'Holy Selection') },
};
// ── Batch 2 ──
const area = async (e, gs, name, pi = 0) => {
  const inst = e._trackCard(name, pi, 'area', -1, -1);
  gs.areaZones[pi] = [name];
  return inst;
};
Object.assign(SZENARIEN, {
  'Future Tech Organnon': { vorbereitung: (e, gs) => { gs.players[0].discardPile = ['Future Tech Organnon', 'Future Tech Organnon']; gs.players[0].abilityZones[0] = [['Inventing', 'Inventing', 'Inventing'], [], []]; }, lauf: (e) => spiel(e, 'Future Tech Organnon') },
  'Book of Doom': { vorbereitung: () => {}, lauf: async (e, gs) => { const s = loadCardEffect('Book of Doom'); const z = s.getValidTargets(gs, 0, e).filter(t => t.owner === 1 && !t.ineligible); await s.resolve(e, 0, z.map(t => t.id), z); } },
  'Future Tech Bomb': { vorbereitung: (e, gs) => { gs.players[0].discardPile = ['Future Tech Bomb', 'Future Tech Organnon', 'Future Tech Fists', 'Future Tech Mech']; }, lauf: (e) => loadCardEffect('Future Tech Bomb').resolve(e, 0, [], []) },
  'Blood Rock (Zugende Gegner)': { vorbereitung: (e, gs) => { area(e, gs, 'Blood Rock', 0); }, lauf: async (e, gs) => { gs.activePlayer = 1; await e.runHooks('onTurnEnd', { activePlayer: 1 }); } },
  'The Salt Dunes (Zugende)': { vorbereitung: (e, gs) => { area(e, gs, 'The Salt Dunes', 0); }, lauf: async (e, gs) => { gs.activePlayer = 1; await e.runHooks('onTurnEnd', { activePlayer: 1 }); } },
  'Future Tech Fists': { vorbereitung: (e, gs) => { gs.players[0].discardPile = ['Future Tech Fists', 'Future Tech Fists']; ausruesten(e, gs, 0, 0, 0, 'Future Tech Fists'); }, lauf: async (e, gs) => { const inst = e.cardInstances.find(c => c.name === 'Future Tech Fists'); await loadCardEffect('Future Tech Fists').onEquipEffect(e._createContext(inst, {})); } },
  "Explosivo's Sword": { ausgenommen: [1], vorbereitung: (e, gs) => { ausruesten(e, gs, 0, 0, 0, "Explosivo's Sword"); gs.players[1].heroes[1].hp = 10; }, lauf: async (e, gs) => { await e.actionDealDamage({ name: 'Attack', owner: 0, heroIdx: 0, controller: 0 }, gs.players[1].heroes[1], 100, 'attack'); } },
});
// ── Batch 3: Kreaturen ──
const toeten = (name, extra = {}) => ({
  vorbereitung: (e, gs) => { const i = kreatur(e, gs, 0, 0, 0, name); if (extra.zaehler) Object.assign(i.counters, extra.zaehler); },
  lauf: async (e, gs) => {
    const inst = e.cardInstances.find(c => c.name === name && c.owner === 0);
    await e.actionDealCreatureDamage({ name: extra.quelle || 'Fireball', owner: 1, heroIdx: 0, controller: 1 }, inst, 9999, extra.art || 'creature', { sourceOwner: 1, canBeNegated: true });
  },
});
Object.assign(SZENARIEN, {
  'Exploding Skull': toeten('Exploding Skull'),
  'Realmniversal Emperor': toeten('Realmniversal Emperor'),
    'Bunny Bombs': toeten('Bunny Bombs', { zaehler: { bunnyBombCounter: 5 } }),
  'Cyclson': toeten('Cyclson', { quelle: 'Archer', art: 'creature' }),
  'Carpet Bomblebee': { vorbereitung: (e, gs) => { kreatur(e, gs, 0, 0, 0, 'Carpet Bomblebee'); }, lauf: async (e, gs) => { const opfer = e.cardInstances.find(c => c.owner === 1 && c.zone === 'support'); await e.actionDealCreatureDamage({ name: 'Fireball', owner: 0, heroIdx: 0, controller: 0 }, opfer, 9999, 'creature', { sourceOwner: 0 }); } },
  'Cavalry (Held + Kreaturen im Support)': { vorbereitung: (e, gs) => { kreatur(e, gs, 1, 0, 0, 'Archer'); kreatur(e, gs, 1, 0, 1, 'Cavalry'); kreatur(e, gs, 0, 0, 0, 'Cavalry'); }, lauf: async (e, gs) => { const inst = e.cardInstances.find(c => c.name === 'Cavalry' && c.owner === 0); await loadCardEffect('Cavalry').onCreatureEffect(e._createContext(inst, {})); } },
});
// ── Batch 4 ──
const beschwoeren = (name, extra = {}) => ({
  vorbereitung: (e, gs) => { if (extra.prep) extra.prep(e, gs); },
  lauf: async (e, gs) => {
    gs.players[0].supportZones[0][1] = [name];
    const inst = e._trackCard(name, 0, 'support', 0, 1);
    inst.turnPlayed = gs.turn;
    await e.runHooks('onPlay', { _onlyCard: inst, playedCard: inst, cardName: name, zone: 'support', heroIdx: 0, zoneSlot: 1, _skipReactionCheck: true });
  },
});
Object.assign(SZENARIEN, {
  'Bomb Mite (Zugende)': { vorbereitung: (e, gs) => { const i = kreatur(e, gs, 0, 0, 0, 'Bomb Mite'); i.turnPlayed = 3; }, lauf: async (e, gs) => { gs.activePlayer = 0; await e.runHooks('onTurnEnd', { activePlayer: 0 }); } },
  'The Spawn Mother': beschwoeren('The Spawn Mother'),
  'Yolomungandr (Beschwörung)': beschwoeren('Yolomungandr, Ender of Coolness', { prep: (e, gs) => { gs.players[0].coolnessStack = ['Fireball', 'Fireball', 'Fireball']; } }),
  'Spirit of the Barbarian Sword': beschwoeren('Spirit of the Barbarian Sword', { prep: (e, gs) => { gs.areaZones[0] = ['Blood Rock']; e._trackCard('Blood Rock', 0, 'area', -1, -1); ausruesten(e, gs, 0, 0, 0, 'Legendary Sword of a Barbarian King'); } }),
  'Heat Wave': { vorbereitung: (e, gs) => {}, lauf: async (e, gs) => { for (const h of gs.players[1].heroes) { h.statuses = h.statuses || {}; await e.actionAddStatus(h, 'burned', { source: { name: 'x', owner: 0 } }).catch(() => {}); } await spiel(e, 'Heat Wave'); } },
  'Gathering Storm': { vorbereitung: () => {}, lauf: async (e, gs) => { gs.players[0].supportZones[0][1] = ['Gathering Storm']; const inst = e._trackCard('Gathering Storm', 0, 'support', 0, 1); inst.heroIdx = 0; gs.activePlayer = 1; await e.runHooks('onTurnStart', { activePlayer: 1 }); } },
});
// ── Batch 5: eigene Seite + Sonderwege ──
Object.assign(SZENARIEN, {
  'Great Immortal Hydra (eigene Helden)': { schutzSeite: 0, vorbereitung: (e, gs) => { const i = kreatur(e, gs, 0, 1, 0, 'Great Immortal Hydra'); i.counters.level = 1; }, lauf: async (e, gs) => { gs.activePlayer = 0; await e.runHooks('onTurnEnd', { activePlayer: 0 }); } },
  'Golden Exploding Skull (eigene Ziele)': { schutzSeite: 0, vorbereitung: (e, gs) => { kreatur(e, gs, 0, 1, 0, 'Golden Exploding Skull'); kreatur(e, gs, 0, 2, 0, 'Archer'); }, lauf: async (e, gs) => { const inst = e.cardInstances.find(c => c.name === 'Golden Exploding Skull'); await e.actionDealCreatureDamage({ name: 'Fireball', owner: 1, heroIdx: 0, controller: 1 }, inst, 9999, 'creature', { sourceOwner: 1 }); } },
  'Dark Deepsea God': { vorbereitung: () => {}, lauf: async (e, gs) => { gs.players[0].supportZones[0][1] = ['Dark Deepsea God']; const inst = e._trackCard('Dark Deepsea God', 0, 'support', 0, 1); await loadCardEffect('Dark Deepsea God').fireDdgAoE(e, 0, inst, false); } },
});
// ── Batch 6: Reaktionen/Sonderwege ──
const effektInst = (e, gs, name, zone, pi = 0, h = 0, slot = 0) => { if (zone === 'support') gs.players[pi].supportZones[h][slot] = [name]; return e._trackCard(name, pi, zone, h, slot); };
Object.assign(SZENARIEN, {
  'Core Explosion': { vorbereitung: () => {}, lauf: async (e, gs) => { await loadCardEffect('Core Explosion').creatureDefeatedResolve(e, 0, { owner: 0, controller: 0, heroIdx: 0, zoneSlot: 0, name: 'Cavalry', level: 3, instId: 'x' }, { name: 'Fireball', owner: 1, controller: 1 }, { casterIdx: 0 }); } },
  'Corpse Explosion': { vorbereitung: () => {}, lauf: async (e, gs) => { await loadCardEffect('Corpse Explosion').creatureDefeatedResolve(e, 0, { owner: 0, controller: 0, heroIdx: 0, zoneSlot: 0 }); } },
  'Rocket Sneeze': { vorbereitung: () => {}, lauf: async (e, gs) => { await loadCardEffect('Rocket Sneeze').oppPreDamageResolve(e, 0, gs.players[1].heroes[1], 1, { name: 'Fireball', owner: 0, controller: 0, heroIdx: 0 }, 40, 'destruction_spell'); } },
  'Skull Carpet Bombing': { vorbereitung: () => {}, lauf: async (e, gs) => { const inst = e._trackCard('Skull Carpet Bombing', 0, 'surprise', 0, 0); await loadCardEffect('Skull Carpet Bombing').onSurpriseActivate(e._createContext(inst, {})); } },
  'Spider Avalanche': { vorbereitung: (e, gs) => { kreatur(e, gs, 0, 1, 0, 'Archer'); kreatur(e, gs, 0, 1, 1, 'Archer'); kreatur(e, gs, 0, 2, 0, 'Archer'); }, lauf: async (e, gs) => { const inst = e._trackCard('Spider Avalanche', 0, 'surprise', 0, 0); await loadCardEffect('Spider Avalanche').onSurpriseActivate(e._createContext(inst, {}), {}); } },
  'Land Sharks': { vorbereitung: (e, gs) => { gs.players[0].abilityZones[0] = [['Summoning Magic', 'Summoning Magic', 'Summoning Magic'], [], []]; }, lauf: async (e, gs) => { gs.players[0].supportZones[0] = [['Land Sharks'], ['Land Sharks'], ['Land Sharks']]; const inst = e._trackCard('Land Sharks', 0, 'support', 0, 0); await loadCardEffect('Land Sharks').onCreatureEffect(e._createContext(inst, {})); } },
  'Thebinxan War Counselor (falsche Ansage)': { vorbereitung: () => {}, lauf: async (e, gs) => { const orig = e.promptGeneric; e.promptGeneric = async (pi, p) => (p.type === 'optionPicker' ? { optionId: p.options[p.options.length - 1].id } : orig(pi, p)); gs.players[0].mainDeck = ['Cavalry']; const inst = kreatur(e, gs, 0, 0, 0, 'Thebinxan War Counselor'); gs.players[0].gold = 500; await loadCardEffect('Thebinxan War Counselor').onCreatureEffect(e._createContext(inst, {})); } },
  'Ritual Chamber (Effekt 1)': { schutzSeite: 0, vorbereitung: () => {}, lauf: async (e, gs) => { const inst = e._trackCard('Ritual Chamber', 0, 'area', -1, -1); gs.areaZones[0] = ['Ritual Chamber']; inst.counters.sacrificeCounters = 5; inst.counters.sacrifice = 5; inst.counters.counters = 5; const s = loadCardEffect('Ritual Chamber'); const ctx = e._createContext(inst, {}); try { await s.onAreaEffect(ctx); } catch (err) { console.log('RC', err.message); } } },
});
// ── Batch 7 ──
Object.assign(SZENARIEN, {
  'Guardian Beast Hou': { vorbereitung: (e, gs) => { gs.players[0].discardPile = ['Fireball', 'Fireball', 'Fireball']; gs.players[1].discardPile = ['Fireball', 'Fireball', 'Fireball']; }, lauf: async (e, gs) => { const inst = kreatur(e, gs, 0, 0, 0, 'Guardian Beast Hou'); await loadCardEffect('Guardian Beast Hou').onCreatureEffect(e._createContext(inst, {})); } },
  'Whale Race Boat': { vorbereitung: (e, gs) => { ausruesten(e, gs, 0, 0, 2, 'Whale Race Boat'); }, lauf: async (e, gs) => { const s = loadCardEffect('Whale Race Boat'); const inst = e.cardInstances.find(c => c.name === 'Whale Race Boat'); const ctx = e._createContext(inst, { heroIdx: 0, playerIdx: 0, heroOwner: 0 }); await s.hooks.onAnyActionResolved(ctx); } },
  'Future Tech Doomsday Bomb': { vorbereitung: (e, gs) => { gs.players[0].discardPile = ['Future Tech Doomsday Bomb', 'Future Tech Doomsday Bomb']; ausruesten(e, gs, 0, 0, 2, 'Future Tech Doomsday Bomb'); }, lauf: async (e, gs) => { const s = loadCardEffect('Future Tech Doomsday Bomb'); const inst = e.cardInstances.find(c => c.name === 'Future Tech Doomsday Bomb'); const ctx = e._createContext(inst, { source: { name: 'Attack', owner: 0, controller: 0, heroIdx: 0 }, target: gs.players[1].heroes[1], amount: 100 }); await s.hooks.onAttackDeclare(ctx); } },
  'Kit (Modus B)': { vorbereitung: (e, gs) => { gs.players[0].heroes[0].name = 'Kit, the Shark Researcher'; gs.players[0].mainDeck = ['Cavalry']; gs.players[1].hand = ['Fireball']; }, lauf: async (e, gs) => { const s = loadCardEffect('Kit, the Shark Researcher'); const kit = e.cardInstances.find(c => c.name === 'I0'); kit.name = 'Kit, the Shark Researcher'; const ab = e._trackCard('Alchemy', 0, 'ability', 0, 0); const orig = e.promptGeneric; e.promptGeneric = async (pi, p) => { if (p.type === 'optionPicker') { const o = p.options.find(x => /damage|50|B|2/i.test(x.id + x.label)) || p.options[1]; return { optionId: o.id }; } return orig(pi, p); }; await s.hooks.onCardEnterZone(e._createContext(kit, { toZone: 'ability', toHeroIdx: 0, enteringCard: ab })); } },
});

module.exports = { SZENARIEN };
