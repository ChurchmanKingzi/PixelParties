'use strict';
// Spielgestalter 28.12.2026: „Wende die Tally auch auf andere Removal-Karten wie Yeeting an" — jede CPU entfernt die Karte, von der der Gegner am meisten hat (`_ertragsbuch.js`).
const test = require('node:test');
const assert = require('node:assert/strict');
const { GameEngine } = require('../cards/effects/_engine');
const Buch = require('../cards/effects/_ertragsbuch');
const karte = (n) => require(`../cards/effects/${n}`);
const DB = Object.fromEntries((() => { const c = require('../data/cards.json'); return Array.isArray(c) ? c : c.cards; })().map(c => [c.name, c]));

/** feind/eigen: [Zone, Held, Platz, Karte]; Seite 1 = Gegner. */
function lage({ feind = [], eigen = [], turn = 7, helden = ['Ingo, the Boogey Man', 'Alice, the Puppeteer Girl', 'Layn, Defender of Deri'] } = {}) {
  const leer = () => [[], [], []];
  const seite = (u, namen) => ({ username: u, hand: [], heroes: namen.map(name => ({ name, hp: 400, maxHp: 400, atk: 40, baseAtk: 40, statuses: {}, buffs: {} })), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: leer(),
    abilityGivenThisTurn: [], heroesActedThisTurn: [], mainDeck: ['Juice'], potionDeck: [], discardPile: [], deletedPile: [], permanents: [], gold: 10 });
  const gs = { turn, activePlayer: 0, currentPhase: 2, hoptUsed: {}, areaZones: [[], []], players: [seite('CPU', ['Johanna, Crusader of Light', 'Barker, the Monster Tamer', 'Cute Nerd Magenta']), seite('Gegner', helden)] };
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} }; e.sync = () => {}; e._cpuPlayerIdx = 0;
  const lege = (s, [zone, h, z, n]) => {
    if (zone === 'ability') (gs.players[s].abilityZones[h][z]).push(n); else if (zone === 'support') gs.players[s].supportZones[h][z] = [n]; else if (zone === 'area') gs.areaZones[s].push(n);
    e._trackCard(n, s, zone, h, z).turnPlayed = turn - 4;
  };
  feind.forEach(x => lege(1, x)); eigen.forEach(x => lege(0, x));
  return e;
}
const TYP = { ability: 'ability', support: 'equip', area: 'area' };
const ziele = (e) => { const m = new Map(); for (const c of e.cardInstances.filter(c => TYP[c.zone])) m.set(`${c.owner}-${c.zone}-${c.heroIdx}-${c.zoneSlot}`, { id: `${c.name}@${c.owner}`, type: TYP[c.zone], owner: c.owner, heroIdx: c.heroIdx, slotIdx: c.zoneSlot, cardName: c.name, _cardInstance: c, cardInstance: c }); return [...m.values()]; };
const wahl = (e, title, dazu = {}) => Buch.entfernungsWahl(e, 0, ziele(e), { title, cancellable: true, maxTotal: 1, ...dazu });

test('Entfernungs-Karten werden am Text erkannt, Karten für Ablage, Hand oder Schaden nicht', () => {
  for (const n of ['The Yeeting', 'Sun Beam', 'Wall Breaker General Ralzish', 'Fire Bomb', 'Coolness Overcharge', 'Deepsea Reaper', 'Deepsea Poltergeister', 'Missing People', 'Smug Mastermind Antonia', 'Hammer Skeleton']) assert.equal(Buch.istEntfernung(DB[n]), true, n);
  for (const n of ['Quick Attack', 'Icebolt', 'Juice', 'Heal', 'Capture', 'Future Tech Fists', 'Singing', 'Charme']) assert.equal(Buch.istEntfernung(DB[n]), false, n);
});

test('Areas, Attachments und Abilities zählen mit: Gathering Storm vor einer kleinen Creature, nie die eigene Karte', () => {
  const e = lage({ feind: [['support', 0, 0, 'Vinepire'], ['support', 1, 0, 'Gathering Storm'], ['ability', 2, 0, 'Leadership']], eigen: [['support', 0, 0, 'Gathering Storm']] });
  for (const n of ['Wall Breaker General Ralzish', 'Coolness Overcharge', 'Smug Mastermind Antonia']) assert.deepEqual(wahl(e, n), ['Gathering Storm@1'], n);
});

test('Was die Karte wirklich gebracht hat, entscheidet: eine viel genutzte Ability schlägt eine kleine Creature', () => {
  const feind = [['support', 0, 0, 'Vinepire'], ['ability', 2, 0, 'Leadership']], still = lage({ feind }), fleissig = lage({ feind });
  assert.deepEqual(wahl(still, 'Coolness Overcharge'), ['Vinepire@1']);
  for (let i = 0; i < 12; i++) Buch.ausLog(fleissig, 'draw', { player: 'Gegner', source: 'Leadership' });
  assert.deepEqual(wahl(fleissig, 'Coolness Overcharge'), ['Leadership@1']);
});

test('Nicht zuständig: Schaden, Status, Heroes zur Wahl, fremde Karten; freiwillig nichts Wertloses', () => {
  const e = lage({ feind: [['support', 0, 0, 'Vinepire']] });
  assert.equal(wahl(e, 'Sun Beam', { baseDamage: 50 }), undefined);
  assert.equal(wahl(e, 'Sun Beam', { appliesStatus: 'frozen' }), undefined);
  assert.equal(wahl(e, 'Juice'), undefined);
  assert.equal(Buch.entfernungsWahl(e, 0, [...ziele(e), { id: 'hero-1-0', type: 'hero', owner: 1, heroIdx: 0 }], { title: 'Sun Beam' }), undefined);
  assert.equal(wahl(lage({ eigen: [['support', 0, 0, 'Vinepire']] }), 'Sun Beam'), undefined, 'nur eigene Ziele: entscheidet das Gehirn');
  const tot = lage({ feind: [['ability', 0, 0, 'Fighting']] }); tot.gs.players[1].heroes[0].hp = 0;
  assert.deepEqual(wahl(tot, 'Coolness Overcharge'), []);
});

test('Pollution Token des Gegners bleiben liegen; Schutz der ersten Runde: nichts verschwenden', () => {
  const e = lage({ feind: [['support', 0, 0, 'Pollution Token'], ['support', 0, 1, 'Vinepire']] });
  assert.deepEqual(wahl(e, 'Sun Beam', { maxTotal: 3 }), ['Vinepire@1']);
  e.gs.firstTurnProtectedPlayer = 1;
  assert.equal(wahl(e, 'Sun Beam'), undefined);
  assert.equal(karte('the-yeeting').cpuShouldPlay(Object.assign(lage({ feind: [['support', 1, 0, 'Gathering Storm']] }), {}), 0), true);
});

test('Fire Bomb: alle Artifacts ODER eine Ability — die größere Summe', () => {
  const cfg = { maxTotal: 9, exclusiveTypes: true, maxPerType: { equip: 9, ability: 1 } };
  const viele = lage({ feind: [['support', 0, 0, 'The Stormblade'], ['support', 1, 0, 'The Stormblade'], ['ability', 2, 0, 'Leadership']] });
  assert.equal(wahl(viele, 'Fire Bomb', cfg).length, 2);
  const eine = lage({ feind: [['support', 0, 0, 'The Stormblade'], ['ability', 2, 0, 'Leadership']] });
  for (let i = 0; i < 20; i++) Buch.ausLog(eine, 'draw', { player: 'Gegner', source: 'Leadership' });
  assert.deepEqual(wahl(eine, 'Fire Bomb', cfg), ['Leadership@1']);
});

test('The Yeeting: nur für eine Karte, die 150 eigenen Schaden wert ist', () => {
  const Y = karte('the-yeeting'), klein = lage({ feind: [['support', 0, 0, 'Vinepire']] }), gross = lage({ feind: [['support', 0, 0, 'Vinepire'], ['support', 1, 0, 'Gathering Storm']] });
  assert.equal(Y.cpuShouldPlay(klein, 0), false);
  assert.equal(Y.cpuShouldPlay(gross, 0), true);
  assert.deepEqual(Y.cpuResponse(gross, 'effectTarget', { validTargets: ziele(gross) }), ['Gathering Storm@1']);
  assert.deepEqual(Y.cpuResponse(klein, 'effectTarget', { validTargets: ziele(klein) }), []);
});

test('Eigene Zielregeln rechnen mit dem Ertragsbuch: Kidnapping, Narw, Burned Contract, Overheat', () => {
  const e = lage({ feind: [['support', 0, 0, 'Vinepire'], ['support', 1, 0, 'Icy Slime'], ['support', 2, 0, 'Vinepire']] });
  Buch.ausSchaden(e, { name: 'Icy Slime', owner: 1 }, 900, 0);
  for (const [datei, title] of [['kidnapping', 'Kidnapping'], ['slippery-narw', 'Slippery Narw'], ['burned-contract', 'Burned Contract']]) assert.deepEqual(karte(datei).cpuResponse(e, 'effectTarget', { validTargets: ziele(e), config: { title }, playerIdx: 0 }), ['Icy Slime@1'], title);
});

test('Destructive Puppet Shishi: drei gegnerische Karten nach Wert; der Gegner gibt die billigste her (der Zweig lief vorher nie)', () => {
  const S = karte('destructive-puppet-shishi'), e = lage({ feind: [['support', 0, 0, 'Vinepire'], ['support', 1, 0, 'Gathering Storm'], ['support', 2, 0, 'Icy Slime'], ['ability', 2, 0, 'Fighting']] });
  const drei = S.cpuResponse(e, 'effectTarget', { validTargets: ziele(e), config: { title: 'Destructive Puppet Shishi', maxTotal: 3 }, playerIdx: 0 });
  assert.equal(drei.length, 3); assert.ok(drei.includes('Gathering Storm@1') && drei.includes('Vinepire@1'), drei.join());
  const eins = S.cpuResponse(e, 'effectTarget', { validTargets: ziele(e).filter(t => drei.includes(t.id)), config: { title: 'Destructive Puppet Shishi', maxTotal: 1 }, playerIdx: 1 });
  assert.equal(eins.length, 1); assert.notEqual(eins[0], 'Gathering Storm@1');
});
