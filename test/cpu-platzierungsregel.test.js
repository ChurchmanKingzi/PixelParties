'use strict';
// Spielgestalter 18.12.2026 (Salty Wastes): Die CPU beschwor Rap Harpyformer (Lv0) bei Echo, dem einzigen Helden mit Summoning Magic,
// und nahm so den höherstufigen Salt-Creatures die Support Zones weg. Regel: Creatures, deren Platz keinen besonderen Einfluss hat,
// gehen bevorzugt zum Helden mit dem niedrigsten Ability-Level ihrer Schule.
const test = require('node:test');
const assert = require('node:assert/strict');
const { GameEngine } = require('../cards/effects/_engine');
const { _test } = require('../cards/effects/_cpu');

const ECHO = 'Echo, Child of the Salt Dunes';
const LAYN = 'Layn, Defender of Deri';
const ELANA = 'Elana, the Rocky Rebel';

// Held 0 Layn, Held 1 Echo (Summoning Magic `sm`), Held 2 Elana.
function neu({ hand = ['Rap Harpyformer'], sm = 2, support = null } = {}) {
  const leer = () => [[], [], []];
  const hs = (namen) => namen.map(name => ({ name, hp: 300, maxHp: 300, atk: 0, baseAtk: 0, statuses: {}, buffs: {} }));
  const gs = { turn: 5, activePlayer: 0, currentPhase: 2, log: [], hoptUsed: {}, players: [
    { username: 'CPU', socketId: null, hand: [...hand], heroes: hs([LAYN, ECHO, ELANA]),
      abilityZones: [leer(), [Array(sm).fill('Summoning Magic'), [], []], leer()],
      supportZones: support || [leer(), leer(), leer()], surpriseZones: [[], [], []],
      mainDeck: ['Salt Shark'], discardPile: [], deletedPile: [], gold: 0 },
    { username: 'Gegner', socketId: 's1', hand: [], heroes: hs(['Barker, the Monster Tamer', 'Barker, the Monster Tamer', 'Barker, the Monster Tamer']),
      abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [], discardPile: [], deletedPile: [], gold: 0 } ] };
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  e.sync = () => {};
  for (let i = 0; i < sm; i++) e._trackCard('Summoning Magic', 0, 'ability', 1, 0);
  return e;
}
const db = (e, n) => e._getCardDB()[n];

test('Klassifizierung: platz-neutral nur ohne Bezug auf den eigenen Helden, Nachbarn oder eine bestimmte Zone', () => {
  const e = neu();
  for (const n of ['Rap Harpyformer', 'Smug Mastermind Antonia', 'Salt Shark', 'Salt Ray']) assert.equal(_test.kreaturPlatzNeutral(n, db(e, n)), true, n);
  for (const n of ['Elusive Hind', 'Clone', 'Slippery Pengu', 'Deepsea Witch', 'Cosmic Skeleton', 'Wavilion']) assert.equal(_test.kreaturPlatzNeutral(n, db(e, n)), false, n);
  assert.equal(_test.kreaturPlatzNeutral('Summoning Magic', db(e, 'Summoning Magic')), false, 'keine Creature');
});

test('Beschwörungs-Level: Summoning Magic des Helden', () => {
  const e = neu({ sm: 2 });
  const cd = db(e, 'Rap Harpyformer');
  assert.deepEqual([0, 1, 2].map(hi => _test.beschwoerLevel(e, 0, hi, cd)), [0, 2, 0]);
});

test('Zusatz-/Gratis-Beschwörung: Lv0-Creature nie zu Echo, solange ein Held ohne Summoning Magic frei ist', () => {
  const alt = process.env.PP_TRAIN;
  delete process.env.PP_TRAIN;
  try {
    for (const sm of [1, 2, 3]) {
      const e = neu({ sm });
      const cd = db(e, 'Rap Harpyformer');
      for (let i = 0; i < 30; i++) assert.notEqual(_test.pickHeroForActionCard(e, 0, cd, cd.name, 0), 1, `SM ${sm}`);
    }
    // Layn und Elana voll: dann eben Echo.
    const voll = [['Salt Worm'], ['Salt Worm'], ['Salt Worm']];
    const e = neu({ support: [voll.map(x => [...x]), [[], [], []], voll.map(x => [...x])] });
    const cd = db(e, 'Rap Harpyformer');
    assert.equal(_test.pickHeroForActionCard(e, 0, cd, cd.name, 0), 1);
  } finally { if (alt != null) process.env.PP_TRAIN = alt; }
});

test('Action Phase: Kandidaten einer platz-neutralen Creature nur beim niedrigsten Level; andere Creatures unberührt', () => {
  const e = neu({ hand: ['Rap Harpyformer', 'Slippery Pengu'] });
  const k = (cardName, handIdx, heroIdx, zoneSlot) => ({ cardName, handIdx, heroIdx, zoneSlot, cardType: 'Creature' });
  const alle = [];
  for (const hi of [0, 1, 2]) for (const z of [0, 1, 2]) { alle.push(k('Rap Harpyformer', 0, hi, z)); alle.push(k('Slippery Pengu', 1, hi, z)); }
  alle.push({ cardName: 'Fireball', handIdx: 2, heroIdx: 1, cardType: 'Spell' });
  const rest = _test.platzRegelFiltern(e, 0, alle);
  assert.deepEqual([...new Set(rest.filter(c => c.cardName === 'Rap Harpyformer').map(c => c.heroIdx))], [0, 2]);
  assert.equal(rest.filter(c => c.cardName === 'Slippery Pengu').length, 9, 'Nachbar-Creature: Platz zählt, alle Helden bleiben');
  assert.ok(rest.some(c => c.cardType === 'Spell'));
  // Nur Echo hat noch Kandidaten (die anderen sind voll) → Echo bleibt.
  const nurEcho = alle.filter(c => c.cardName === 'Rap Harpyformer' && c.heroIdx === 1);
  assert.equal(_test.platzRegelFiltern(e, 0, nurEcho).length, 3);
});

test('Echo: Kopie unter Echos Summoning-Magic-Level nur in eine sonst leere Spalte, wenn keine Echo-Creature mehr wartet', () => {
  const echo = require('../cards/effects/echo-child-of-the-salt-dunes');
  const frage = (e, karten) => echo.cpuResponse(e, 'generic', { type: 'cardGallery', title: ECHO, cards: karten.map(name => ({ name, source: 'echo' })), _cpuEcho: { pi: 0, feld: 0, heroIdx: 1 } });
  // Leere Spalte, nichts auf der Hand, Deck ohne Salt-Creatures: Lv0-Kopie ist frei.
  const leer = neu({ hand: [] });
  leer.gs.players[0].mainDeck = ['Alchemy'];
  assert.equal(frage(leer, ['Rap Harpyformer']).cardName, 'Rap Harpyformer');
  // Salt Shark (Lv3) noch im Deck: Echos Zonen bleiben frei.
  assert.equal(frage(neu({ hand: [] }), ['Rap Harpyformer']).cancelled, true);
  // Salt Shark (Lv3, nur Echo kann ihn beschwören) wartet auf der Hand: keine Lv0-Kopie.
  assert.equal(frage(neu({ hand: ['Salt Shark'] }), ['Rap Harpyformer']).cancelled, true);
  // Eine Zone schon besetzt: keine Lv0-Kopie mehr.
  const besetzt = neu({ hand: [], support: [[[], [], []], [['Salt Worm'], [], []], [[], [], []]] });
  assert.equal(frage(besetzt, ['Rap Harpyformer']).cancelled, true);
  // Kopie auf Echos Level (SM 2, Salt Worm Lv2) immer — und die höchststufige zuerst.
  assert.equal(frage(besetzt, ['Rap Harpyformer', 'Salt Worm']).cardName, 'Salt Worm');
});

test('Zonenwahl-Prompt mit Creature (Sofort-Beschwörung, Monster in a Bottle): nur die Zonen der Helden mit dem niedrigsten Level', () => {
  const e = neu();
  const zonen = [];
  for (const hi of [0, 1, 2]) for (const slotIdx of [0, 1, 2]) zonen.push({ heroIdx: hi, slotIdx, owner: 0 });
  const helden = (zs) => [...new Set(zs.map(z => z.heroIdx))];
  assert.deepEqual(helden(_test.zonenNachPlatzRegel(e, 0, { _cpuKreatur: 'Rap Harpyformer' }, zonen)), [0, 2]);
  assert.equal(_test.zonenNachPlatzRegel(e, 0, { _cpuKreatur: 'Slippery Pengu' }, zonen).length, 9, 'Platz zählt');
  assert.equal(_test.zonenNachPlatzRegel(e, 0, {}, zonen).length, 9, 'ohne Creature unverändert');
  const geteilt = [...zonen.filter(z => z.heroIdx === 1).map(z => ({ ...z, shared: true })), { heroIdx: 0, slotIdx: 0, owner: 0 }];
  assert.equal(_test.zonenNachPlatzRegel(e, 0, { _cpuKreatur: 'Rap Harpyformer' }, geteilt).length, 4, 'geteilte Zonen bleiben');
  // Auch die Heuristik der CPU wählt nie Echo.
  for (let i = 0; i < 30; i++) {
    const r = _test.cpuGenericChoice(e, { type: 'zonePick', title: 'Salt Ray', _cpuKreatur: 'Rap Harpyformer', zones: zonen, cancellable: true }, 0);
    assert.notEqual(r.heroIdx, 1);
  }
});

test('Zentrale Erkennung: welche Creature ein Zonenwahl-Prompt legt (ohne `_cpuKreatur` an der Karte)', () => {
  const e = neu();
  const k = (pd) => _test.kreaturAusZonenPrompt(e, { type: 'zonePick', ...pd });
  assert.equal(k({ title: 'Necromancy', description: 'Place Salt Worm into a Support Zone.' }), 'Salt Worm');
  assert.equal(k({ title: 'Ash Worms', description: 'Summon Ash Worms into which Support Zone?' }), 'Ash Worms');
  assert.equal(k({ title: 'Cute Bunny', description: 'Choose a Support Zone.' }), 'Cute Bunny', 'Titel = Creature (Selbstbeschwörung)');
  assert.equal(k({ title: 'Eraser Beam — Pollution', description: 'Place Pollution Token 1/3 into a free Support Zone.' }), 'Pollution Token');
  assert.equal(k({ title: 'Gangster Angel', description: 'Place Angler Angel into a free Support Zone.' }), 'Angler Angel', 'Beschreibung vor Titel');
  assert.equal(k({ title: 'Acid Rain', description: 'Select a zone.' }), null);
  assert.equal(k({ title: 'Necromancy', description: 'Place Salt Worm into a Support Zone.', _cpuKreatur: 'Salt Shark' }), 'Salt Shark', 'ausdrücklich geht vor');
  // Wirkung: Necromancy legt Rap Harpyformer nicht zu Echo …
  const zonen = [];
  for (const hi of [0, 1, 2]) zonen.push({ heroIdx: hi, slotIdx: 0, owner: 0 });
  const pd = { type: 'zonePick', title: 'Necromancy', description: 'Place Rap Harpyformer into a Support Zone.', zones: zonen };
  assert.deepEqual(_test.zonenNachPlatzRegel(e, 0, pd, zonen).map(z => z.heroIdx), [0, 2]);
  // … aber eine Wahl BESETZTER Zonen (eine Karte wählen, Fun-Fun Circus Clown) bleibt unverändert.
  const besetzt = neu({ support: [[['Rap Harpyformer'], [], []], [['Rap Harpyformer'], [], []], [['Rap Harpyformer'], [], []]] });
  assert.equal(_test.zonenNachPlatzRegel(besetzt, 0, { ...pd, title: 'Fun-Fun Circus Clown', description: 'Choose the card to remove 1 Applause Counter from.' }, zonen).length, 3);
});
