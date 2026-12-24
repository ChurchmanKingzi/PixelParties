'use strict';
// Rettungs-Dash (`cards/effects/_schutz-regie.js`): Angriffsanimation und Dash laufen zusammen (Monia mit Schild-Blase), bei Martyry/Challenge landen die Bilder am Platz des ursprünglichen Ziels beim Anwender.
const test = require('node:test');
const assert = require('node:assert/strict');
const { GameEngine } = require('../cards/effects/_engine');
const regie = require('../cards/effects/_schutz-regie');

const MONIA = 'Cool Birthday Girl Monia';
function neu(ja = true) {
  const leer = () => [[], [], []];
  const hs = (pre, name) => [0, 1, 2].map(i => ({ name: i === 0 && name ? name : `${pre}${i}`, hp: 400, maxHp: 400, atk: 40, statuses: {} }));
  const sp = (n, m) => ({ username: n, socketId: n, hand: [], mainDeck: ['Spearman', 'Spearman'], discardPile: [], deletedPile: [], heroes: hs(n, m), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], permanents: [], gold: 0 });
  const gs = { turn: 5, activePlayer: 1, currentPhase: 3, log: [], hoptUsed: {}, areaZones: [[], []], players: [sp('Ich', MONIA), sp('Gegner')] };
  const e = new GameEngine({ gameState: gs, players: [], spectators: [] }, null, () => {});
  const gesendet = [], t0 = Date.now();
  e.io = { to: () => ({ emit: (n, d) => gesendet.push([n, d, Date.now() - t0]) }), emit() {} };
  e.sync = () => {}; e.isPuzzle = true; e._cpuPlayerIdx = -1;
  e.promptGeneric = async (pi, cfg) => { gesendet.push(['frage', cfg, Date.now() - t0]); return cfg.title === MONIA ? ja : true; };
  gs.players[0].supportZones[2][1] = ['Spearman'];
  const inst = e._trackCard('Spearman', 0, 'support', 2, 1);
  e._activationSource = { cardName: 'Icebolt', owner: 1, turn: 5 };
  const erste = (n) => gesendet.find(x => x[0] === n), stelle = (n) => gesendet.findIndex(x => x[0] === n);
  return { e, gs, inst, gesendet, erste, stelle };
}
const Q = { name: 'Icebolt', owner: 1, controller: 1, heroIdx: 0 };
const kreaturZiel = (inst) => ({ type: 'equip', owner: 0, heroIdx: 2, slotIdx: 1, cardName: inst.name, cardInstance: inst });
const schaden = (t) => t.e.processCreatureDamageBatch([{ inst: t.inst, amount: 9999, type: 'destruction_spell', source: Q, sourceOwner: 1, canBeNegated: true }]);

test('Monia: Frage zuerst, dann Geschoss und Dash gleichzeitig, sie ist vor dem Einschlag da und fliegt erst nach dem Rest der Animation zurück', async () => {
  const t = neu();
  await t.e.spielZauberBilder('Icebolt', { owner: 1, heroIdx: 0, targets: [kreaturZiel(t.inst)] });
  assert.equal(t.stelle('play_projectile_animation'), -1, 'das Geschoss wartet auf die Antwort');
  await schaden(t);
  const dash = t.erste('play_schutz_dash'), bolzen = t.erste('play_projectile_animation'), eis = t.erste('play_zone_animation'), ende = t.erste('play_schutz_dash_ende');
  assert.ok(dash && bolzen && eis && ende);
  assert.ok(t.stelle('frage') < t.stelle('play_projectile_animation'));
  assert.ok(Math.abs(bolzen[2] - dash[2]) < 120, `gleichzeitig (${dash[2]}/${bolzen[2]})`);
  assert.ok(eis[2] - dash[2] >= dash[1].flug - 40, 'angekommen, bevor es einschlägt');
  assert.ok(ende[2] - eis[2] >= 700, 'der Rest der Animation läuft aus');
  assert.deepEqual(dash[1].ziele, [{ owner: 0, heroIdx: 2, zoneSlot: 1 }]);
  assert.ok(ende[1].rueck > dash[1].flug, 'zurück geht es langsamer');
  assert.equal(t.gs.players[0].supportZones[2][1].length, 1, 'die Creature ist sicher');
});

test('Monia abgelehnt: die Bilder laufen im alten Takt, kein Dash, die Creature fällt', async () => {
  const t = neu(false);
  await t.e.spielZauberBilder('Icebolt', { owner: 1, heroIdx: 0, targets: [kreaturZiel(t.inst)] });
  await schaden(t);
  const a = t.erste('play_projectile_animation'), b = t.erste('play_zone_animation');
  assert.ok(b[2] - a[2] >= 400); assert.equal(t.stelle('play_schutz_dash'), -1);
  assert.equal((t.gs.players[0].supportZones[2][1] || []).length, 0);
});

test('Öffnet sich gar kein Fenster, spielt der Wächter die Bilder von selbst ab', async () => {
  const t = neu();
  t.e._broadcastEvent('play_zone_animation', { type: 'ice_encase', owner: 0, heroIdx: 2, zoneSlot: 1 });
  await t.e._delay(100);
  assert.equal(t.stelle('play_zone_animation'), -1);
  await new Promise(r => setTimeout(r, 400));
  assert.ok(t.erste('play_zone_animation')); assert.equal(t.e._schutzHalt, null);
});

test('Eigene Effekte und fremde Karten werden nicht zurückgehalten', () => {
  const t = neu();
  t.e._activationSource = { cardName: 'Icebolt', owner: 0, turn: 5 };
  t.e._broadcastEvent('play_zone_animation', { type: 'ice_encase', owner: 0, heroIdx: 2, zoneSlot: 1 });
  t.e._broadcastEvent('play_zone_animation', { type: 'ice_encase', owner: 0, heroIdx: 1, zoneSlot: -1 });
  assert.equal(t.gesendet.filter(x => x[0] === 'play_zone_animation').length % 2, 0); assert.ok(t.erste('play_zone_animation')); assert.ok(!t.e._schutzHalt);
});

test('Martyry/Challenge: der Anwender rast los, bekommt Geschoss und Einschlag am Platz des Ziels ab und fliegt danach zurück', async () => {
  const t = neu();
  regie.umleiten(t.e, 0, 1, kreaturZiel(t.inst), 'Martyry', { type: 'heal_sparkle' });
  await t.e.spielZauberBilder('Icebolt', { owner: 1, heroIdx: 0, targets: [{ type: 'hero', owner: 0, heroIdx: 1 }] });
  await t.e.actionDealDamage(Q, t.gs.players[0].heroes[1], 120, 'destruction_spell');
  const vorher = t.gesendet.length;
  assert.equal(t.stelle('play_schutz_dash_ende'), -1, 'noch steht er vor dem Ziel');
  await new Promise(r => setTimeout(r, 1300));
  const dash = t.erste('play_schutz_dash'), bolzen = t.erste('play_projectile_animation'), eis = t.erste('play_zone_animation');
  assert.equal(dash[1].art, 'opfer'); assert.equal(dash[1].sourceHeroIdx, 1);
  assert.deepEqual([bolzen[1].targetHeroIdx, bolzen[1].targetZoneSlot], [2, 1]); assert.deepEqual([eis[1].heroIdx, eis[1].zoneSlot], [2, 1]);
  assert.ok(bolzen[2] >= dash[2] && bolzen[2] - dash[2] < 400); assert.ok(eis[2] - dash[2] >= dash[1].flug - 40);
  assert.equal(t.gs.players[0].heroes[1].hp, 280);
  assert.ok(t.gesendet.slice(vorher).some(x => x[0] === 'play_schutz_dash_ende' && !x[1].tot));
  assert.ok(t.gesendet.some(x => x[0] === 'play_zone_animation' && x[1].type === 'heal_sparkle' && x[1].heroIdx === 2));
  assert.equal(t.e._schutzUmleitung, null);
});

test('In Simulationen macht die Regie nichts', async () => {
  const t = neu(); t.e._inMctsSim = true; t.e._fastMode = true;
  regie.umleiten(t.e, 0, 1, kreaturZiel(t.inst), 'Martyry'); regie.vormerken(t.e, { seite: 0, heroIdx: 0, name: MONIA }, t.inst);
  assert.ok(!t.e._schutzUmleitung && !t.e._schutzRettungen);
});
