'use strict';
// Blue-Ice Dragon: wird er von einem EFFEKT beschworen (Salt Ray, Monster in a Bottle, Pinta …), gibt es keine Rückfrage „Zusatzaktion oder Aktion?",
// keine weiteren Aktionskosten, und er erleidet ganz normal Summoning Sickness (kein Haste). Beim normalen Ausspielen bleibt die Rückfrage.
const test = require('node:test');
const assert = require('node:assert/strict');
const { GameEngine } = require('../cards/effects/_engine');

const DRAGON = 'Blue-Ice Dragon';

function neu() {
  const leer = () => [[], [], []];
  const hs = (pre, hp) => [0, 1, 2].map(i => (i < 1 ? { name: `${pre}${i}`, hp, maxHp: hp, atk: 40, baseAtk: 40, statuses: {} } : { name: null, hp: 0 }));
  const gs = { turn: 5, activePlayer: 0, currentPhase: 3, log: [], hoptUsed: {}, areaZones: [[], []], players: [
    { username: 'Ich', socketId: null, hand: [DRAGON], heroes: hs('I', 600), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []],
      mainDeck: [], discardPile: [], deletedPile: [], gold: 0 },
    { username: 'Gegner', socketId: 's1', hand: [], heroes: hs('G', 600), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []],
      mainDeck: [], discardPile: [], deletedPile: [], gold: 0 } ] };
  gs.players[0].supportZones[0][0] = ['Cavalry']; gs.players[0].supportZones[0][1] = ['Cannon Tower'];
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  e.sync = () => {}; e._delay = async () => {}; e._broadcastEvent = () => {};
  e.isPuzzle = true; e._cpuPlayerIdx = 0; e.showTriggeredEffect = async () => {};
  e.performKettenfenster = async () => ({ negated: false });
  e._trackCard('I0', 0, 'hero', 0);
  for (const [i, n] of ['Cavalry', 'Cannon Tower'].entries()) e._trackCard(n, 0, 'support', 0, i).turnPlayed = 1;
  const fragen = [];
  e.promptGeneric = async (pi, p) => { fragen.push(p); return p.type === 'confirm' ? { cancelled: true } : true; };
  e._getCpuTargetResponse = async (ziele) => ziele.filter(z => !z.ineligible).slice(0, 2).map(z => z.id);
  e.heroMeetsLevelReq = () => true;
  return { e, gs, ps: gs.players[0], fragen };
}
const rueckfragen = (t) => t.fragen.filter(p => p.type === 'confirm' && /How do you want to summon/.test(p.message || ''));
const drache = (t) => t.e.cardInstances.find(c => c.name === DRAGON && c.zone === 'support');

test('Effekt-Beschwörung aus der Hand (summonFromPile, z. B. Salt Ray): keine Rückfrage, kein Haste', async () => {
  const t = neu();
  const inst = await t.e.summonFromPile(0, 'hand', DRAGON, 0, 2, { source: 'Salt Ray', sourceOwner: 0 });
  assert.ok(inst, 'Blue-Ice Dragon wurde beschworen');
  assert.equal(rueckfragen(t).length, 0, 'keine Rückfrage');
  assert.ok(drache(t));
  assert.equal(!!drache(t).counters?._hasHaste, false, 'Summoning Sickness bleibt');
  assert.equal(t.ps._blueIceFreeSummon, undefined, 'Merker verbraucht');
});

test('Effekt-Beschwörung „als zusätzliche Aktion" (Monster in a Bottle, Pinta …): keine Rückfrage, kein Haste', async () => {
  const t = neu();
  const inst = await t.e.summonFromPile(0, 'hand', DRAGON, 0, 2, { source: 'Monster in a Bottle', sourceOwner: 0, alsZusatzaktion: true });
  assert.ok(inst);
  assert.equal(rueckfragen(t).length, 0);
  assert.equal(!!drache(t).counters?._hasHaste, false);
});

test('Normales Ausspielen (vom Spieler angestoßen, beide Wege offen): die Rückfrage bleibt', async () => {
  const t = neu();
  // Wie doPlayCreature: die Hauptaktion zahlt („Hauptaktion zuerst"). ★ Spielgestalter 14.12.2026: das Angebot bleibt dann.
  t.e.spielBezahlungSetzen(0, DRAGON, 'haupt');
  const ok = await t.e._runBeforeSummon(DRAGON, 0, 0, { _isNormalSummon: true, isInherentAction: false }, 2);
  assert.ok(ok !== false);
  assert.equal(rueckfragen(t).length, 1, 'der Spieler wird gefragt');
});

test('Normales Ausspielen unter Duigno (Zusatzaktionen gesperrt): keine Rückfrage, die Hauptaktion zahlt', async () => {
  const t = neu();
  t.e.spielBezahlungSetzen(0, DRAGON, 'haupt');
  t.ps._additionalActionsLockedTurn = t.gs.turn;
  const ok = await t.e._runBeforeSummon(DRAGON, 0, 0, { _isNormalSummon: true, isInherentAction: false }, 2);
  assert.ok(ok !== false);
  assert.equal(rueckfragen(t).length, 0);
  assert.notEqual(t.gs._summonModeUpgradedToInherent, 0, 'keine Erstattung');
});
