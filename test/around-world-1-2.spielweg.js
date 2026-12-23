'use strict';
// Hilfsprozess zu `around-world-1-2.test.js` (kein eigener Test): „Around the World 1", mittlere Fehler (23.12.2026) in echten Partien. Eine Zeile `ERGEBNIS {…}`; eigener Prozess, weil der
// geladene Server Zeitgeber offen hält.
const { game, out, errs } = require('./partie.spielweg.js');
const x3 = (s) => [s, s, s];
const GATE = 'Unguarded Gate', BULL = 'White Sacrificial Bull';
const sup = (g, pi, hi) => g.ps[pi].supportZones[hi].map(z => z.join('+')).join('|');
const nimm = async (g, seite, hi) => { await g.run(g.e.actionTakeHeroPermanently(1 - seite, seite, hi, { sourceName: 'x', ohneSchutz: true })); await g.settle(); };
const fragen = (g, titel) => g.prompts.filter(p => String(p.title || '').startsWith(titel)).length;
const hp = (g, pi) => g.ps[pi].heroes.map(h => h.hp);
const SCHULEN = [x3('Magic Arts'), x3('Destruction Magic'), x3('Summoning Magic')];

// Unguarded Gate gegen eine Fireball-Abwehr: [Gate angeboten, HP des Ziels bzw. seiner Creature, …]
const abwehr = async (gegner, ziel) => {
  const g = await game({ gold: 60, hand: [GATE, 'Fireball'], heroes: [{ abil: SCHULEN }] }, gegner, { phase: 3 });
  await g.run(g.e.runHooks('onGameStart', { _skipReactionCheck: true }));   // Monia meldet ihren Schutz beim Spielstart an
  g.on(/Cool Rescue!/, 'save-all'); g.on(/Discard 2/, { selectedCards: [{ handIndex: 0, cardName: 'Tea' }, { handIndex: 1, cardName: 'Tea' }] }, { kind: 'handPick' });
  g.on(/^Fireball/, ziel, { p: 0 }); await g.play(0, 'Fireball'); await g.settle();
  return g;
};

const SZENEN = {
  gateHind: async () => { const g = await abwehr({ hand: ['Tea', 'Tea'], heroes: [{ sup: ['Elusive Hind'] }] }, 'equip-1-0-0'); return [fragen(g, GATE), sup(g, 1, 0)]; },
  gateMonia: async () => { const g = await abwehr({ hand: ['Tea', 'Tea'], heroes: [{ sup: ['Bird'] }, {}, 'Cool Rescuer Monia'].map(h => typeof h === 'string' ? { name: h } : h) }, 'equip-1-0-0'); return [fragen(g, GATE), sup(g, 1, 0), g.ps[1].hand.includes('Tea')]; },
  gateDiamond: async () => { const g = await abwehr({ heroes: [{ sup: ['Bird'] }, {}, { name: 'Diamond, the Keeper of Peace' }] }, 'equip-1-0-0'); return [fragen(g, GATE), sup(g, 1, 0), g.ps[1].heroes[2].hp]; },
  gateIdej: async () => { const g = await abwehr({ heroes: [{ sup: ['Idej Projection'] }] }, 'hero-1-0'); return [fragen(g, GATE), g.ps[1].heroes[0].hp]; },
  gateHermes: async () => {
    const g = await game({ hand: [GATE], heroes: [{ abil: [x3('Decay Magic')], sur: 'Spike Trap' }, { abil: [x3('Magic Arts')] }] }, { gold: 60, hand: ['Boots of Hermes', 'Quick Attack'], heroes: [{ abil: [x3('Fighting')] }] }, { phase: 3, active: 1 });
    g.on(/^Quick/, 'hero-0-0', { p: 1 }); await g.play(1, 'Quick Attack'); await g.settle(); return [fragen(g, 'Boots of Hermes'), fragen(g, GATE), g.ps[0].heroes[0].hp];
  },
  gateBirds: async () => {
    const g = await game({ gold: 60, hand: [GATE], heroes: [{ abil: SCHULEN, sup: ['Cannon Tower'] }] }, { heroes: [{}, { abil: [x3('Summoning Magic')], sur: 'Man-Eater Birds' }] }, { phase: 2 });
    g.on(/Cannon Tower/, 'hero-1-1', { p: 0 }); await g.creature(0, 0, 0); await g.settle(); return [fragen(g, GATE), sup(g, 0, 0), sup(g, 1, 1), g.ps[1].discardPile, g.ps[1].heroes[1].hp < 400];
  },
  // Eine in der Kette negierte Kirin geht in die Ablage, statt zu verschwinden.
  kirin: async () => {
    const K = 'Rebelliokai Courtly Kirin';
    const g = await game({ gold: 60, hand: [GATE], heroes: [{ abil: [x3('Magic Arts')] }, { name: 'Broghan, the Frozen Guardian of the North' }] }, { hand: [K, 'Rebelliokai Backup Bakus'], heroes: [{ abil: SCHULEN }] }, { phase: 2 });
    g.on(/Broghan/, 'hero-1-0', { p: 0 }); g.on(/Kirin/, 'yes'); await g.heroFx(0, 1); await g.settle(); return [fragen(g, GATE), g.ps[1].discardPile, g.inv || []];
  },
  // Temple of Sacrifice: ein Opfer von mehreren Zielen zugleich ist EIN Ereignis.
  temple: async () => {
    const R = ['Crocodile Race Boat', 'Frog Race Boat', 'Snake Race Boat'];
    const g = await game({ hand: ['Declare the Winner'], area: 'Temple of Sacrifice', heroes: [{ abil: [['Fighting']], sup: [R[0]] }, { sup: [R[1]] }, { sup: [R[2]] }] }, {}, { phase: 3 });
    await g.play(0, 'Declare the Winner'); await g.settle(); return fragen(g, 'Temple of Sacrifice');
  },
  // Zwei Verwandlungen übereinander lassen sich beide zurücknehmen; die Karte kehrt zu ihrem Besitzer zurück.
  trueForm: async () => {
    const F = 'Kazena, the Storming Rebel', E = 'Echo, Child of the Salt Dunes';
    const g = await game({ hand: ['True Form', F], heroes: [{ name: E, abil: [x3('Magic Arts')] }] }, {}, {}); g.on(/True Form/, F); await g.play(0, 'True Form'); const war = g.ps[0].heroes[0].name;
    await nimm(g, 0, 0); await g.end(); await g.settle(); const angebot = g.e.getActiveHeroEffects(1).length > 0; await g.run(g.e.performTrueFormRevert(1, 0, 0)); await g.settle();
    return [war, angebot, g.ps[0].heroes[0].name, g.ps[0].discardPile.includes(F), g.ps[1].discardPile.includes(F)];
  },
  // Karten, die „all Heroes" treffen, treffen auch den Bull, der als Hero zählt.
  bullFlaeche: async () => {
    const g = await game({ hand: ['Realmniversal Emperor'], gold: 60, heroes: [{ sup: ['Blood Rock'] }] }, { heroes: [{ sup: [BULL] }, { sup: ['Bird'] }] }, { phase: 2 });
    await g.run(g.e.actionAoeHit({ name: 'x', owner: 0, controller: 0, heroIdx: 0 }, { damage: 60, damageType: 'other', side: 'enemy', types: ['hero'], sourceName: 'x' })); await g.settle();
    const i = g.inst(1, 0, 0), v = g.inst(1, 1, 0); return [hp(g, 1), i ? (i.counters.currentHp ?? null) : 'weg', v?.counters?.currentHp ?? null];
  },
  // Unwarranted Burst of Courage & Co.: maßgeblich ist das aktuelle Level der Creature.
  goldify: async () => {
    const U = 'Unwarranted Burst of Courage', f = async (plus) => {
      const g = await game({ hand: ['Goldify', ...(plus ? [U] : [])], heroes: [{ sup: ['Bird'] }, { abil: [x3('Decay Magic')] }, { abil: [x3('Summoning Magic')] }] }, {}, { phase: 2 });
      g.on(new RegExp(U), ['equip-0-0-0'], { kind: 'target' }); g.on(new RegExp(U), { optionId: String(plus) }, { kind: 'optionPicker' }); if (plus) await g.play(0, U, { hero: 2 });
      g.on(/Goldify/, 'equip-0-0-0', { kind: 'target' }); const gold = g.ps[0].gold; await g.play(0, 'Goldify', { hero: 1 }); await g.settle(); return [sup(g, 0, 0).includes('Bird'), g.ps[0].gold - gold];
    };
    return [await f(0), await f(1), await f(3)];
  },
  warrior: async () => {
    const W = 'Warrior of Teocuilatl', f = async (fest) => {
      const g = await game({}, { area: 'Doom Clock', heroes: [{ sup: [W, 'Bird'] }] }, { phase: 3 }); g.e.cardInstances.find(c => c.zone === 'area').counters.doom = 3;
      const i = g.inst(1, 0, 1); await g.run(g.e.processCreatureDamageBatch([{ inst: i, amount: 30, type: 'other', source: { name: 'x', owner: 0, heroIdx: 0 }, sourceOwner: 0, canBeNegated: !fest }])); await g.settle(); return [fragen(g, W), i.counters.currentHp ?? null];
    };
    return [await f(false), await f(true)];
  },
  // Pharaohs Pflichtopfer endet auch bei lauter ungültigen Antworten.
  pharaoh: async () => {
    const g = await game({ heroes: [{ name: 'Pharaoh, the Lone Living Being', sup: ['Bird'] }] }, {}, { phase: 3 }); g.ps[0].heroes[0]._divinityCounters = 1; g.on(/Pharaoh/, 'hero-1-2', { always: true }); await g.end(); return [sup(g, 0, 0), g.ps[0].heroes[0]._divinityCounters ?? 0];
  },
  // Ohne passende Creature im Deck ist Living Illusion unspielbar.
  illusion: async () => {
    const f = async (karte) => { const g = await game({ hand: ['Living Illusion'], deck: [karte, karte], heroes: [{ abil: SCHULEN }] }, {}, { phase: 3 }); g.ps[0].mainDeck = g.ps[0].mainDeck.filter(c => c === karte); return [await g.play(0, 'Living Illusion'), g.ps[0].hand.includes('Living Illusion')]; };
    return [await f('Embodiment of Aeterna'), await f('Bird')];
  },
};

(async () => {
  const nur = process.argv.slice(2); const E = {};
  for (const [k, f] of Object.entries(SZENEN)) {
    if (nur.length && !nur.includes(k)) continue;
    errs.length = 0;
    try { E[k] = await f(); if (errs.length) E[k] = { fehler: errs.slice(0, 2).join(' | ').slice(0, 600) }; } catch (err) { E[k] = { fehler: String(err && err.stack).slice(0, 600) }; }
    if (nur.length) out(k, JSON.stringify(E[k], null, 1));
  }
  out('ERGEBNIS ' + JSON.stringify(E));
  process.exit(0);
})();
