'use strict';
// Blackport Soldier #55: „While you control this Creature, Creatures you control are unaffected by your other cards and effects (except their own effects)."
// Echte Engine: eigener Schaden (auch Flächenschlag), Zerstören, Opfer-Kandidaten, Bounce; Wirkungen des Gegners und eigene Wirkungen der Kreatur gehen durch; legale Ziele bleiben.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { GameEngine } = require('../cards/effects/_engine');
const S = require('../cards/effects/blackport-soldier-55');

const CARD = 'Blackport Soldier #55';

function neu() {
  const leer = () => [[], [], []];
  const hs = (pre, hp) => [0, 1, 2].map(i => (i < 2 ? { name: `${pre}${i}`, hp, maxHp: hp, atk: 40, statuses: {} } : { name: null, hp: 0 }));
  const gs = { turn: 3, activePlayer: 0, currentPhase: 3, log: [], hoptUsed: {}, areaZones: [[], []], players: [
    { username: 'Ich', socketId: 's1', hand: [], heroes: hs('I', 400), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [], discardPile: [], deletedPile: [] },
    { username: 'Gegner', socketId: null, hand: [], heroes: hs('G', 400), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [], discardPile: [], deletedPile: [] } ] };
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  const events = [];
  e.sync = () => {}; e._delay = async () => {}; e._broadcastEvent = (n, d) => events.push([n, d]);
  e.isPuzzle = true; e._cpuPlayerIdx = -1;
  e.promptGeneric = async () => true;
  const kreatur = (pi, hi, slot, name) => { gs.players[pi].supportZones[hi][slot] = [name]; return e._trackCard(name, pi, 'support', hi, slot); };
  return { e, gs, events, kreatur };
}
const lebt = (t, inst) => ((t.gs.players[inst.owner].supportZones[inst.heroIdx] || [])[inst.zoneSlot] || []).length > 0;   // steht noch im Platz (gestorbene wandern in die Ablage)

test('Kartentext, Art und Skript-Vertrag', () => {
  const cd = require('../data/cards.json');
  const k = (cd.cards || cd).find(c => c.name === CARD);
  assert.equal(k.cardType, 'Creature'); assert.equal(k.hp, 50);
  assert.equal(k.effect, 'While you control this Creature, Creatures you control are unaffected by your other cards and effects (except their own effects).');
  const de = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'i18n', 'de-cards.json'), 'utf8'));
  assert.match(de[CARD].effect, /von deinen anderen Karten und Effekten unbeeinflusst/);
  const art = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'card-art', 'index.json'), 'utf8'));
  assert.equal(art[CARD].id, 'Blackport_Soldier_55');
  assert.ok(fs.existsSync(path.join(__dirname, '..', 'data', 'card-art', 'native', 'Blackport_Soldier_55.png')));
  assert.equal(typeof S.guardsCreatureFromOwn, 'function');
});

test('Eigener Schaden: alle eigenen Kreaturen (auch #55 selbst) bleiben unversehrt, gegnerische nehmen ihn', async () => {
  const t = neu();
  const soldat = t.kreatur(0, 0, 0, CARD), spear = t.kreatur(0, 0, 1, 'Spearman'), feind = t.kreatur(1, 0, 0, 'Spearman');
  await t.e.actionDealCreatureDamage({ name: 'Armageddon', owner: 0, controller: 0 }, spear, 9999, 'spell', { sourceOwner: 0 });
  await t.e.actionDealCreatureDamage({ name: 'Armageddon', owner: 0, controller: 0 }, soldat, 9999, 'spell', { sourceOwner: 0 });
  await t.e.actionDealCreatureDamage({ name: 'Armageddon', owner: 0, controller: 0 }, feind, 9999, 'spell', { sourceOwner: 0 });
  assert.ok(lebt(t, spear) && lebt(t, soldat), 'eigene Kreaturen leben');
  assert.equal(lebt(t, feind), false, 'gegnerische Kreatur stirbt');
});

test('Ohne #55 trifft der eigene Schaden normal', async () => {
  const t = neu();
  const spear = t.kreatur(0, 0, 1, 'Spearman');
  await t.e.actionDealCreatureDamage({ name: 'Armageddon', owner: 0, controller: 0 }, spear, 9999, 'spell', { sourceOwner: 0 });
  assert.equal(lebt(t, spear), false);
});

test('Schaden des GEGNERS trifft auch mit #55', async () => {
  const t = neu();
  t.kreatur(0, 0, 0, CARD);
  const spear = t.kreatur(0, 0, 1, 'Spearman');
  await t.e.actionDealCreatureDamage({ name: 'Armageddon', owner: 1, controller: 1 }, spear, 9999, 'spell', { sourceOwner: 1 });
  assert.equal(lebt(t, spear), false);
});

test('Gleichzeitig getroffen (Schadensstapel): fällt #55 durch eine gegnerische Quelle im selben Stapel, hat er die anderen eigenen Kreaturen noch geschützt', async () => {
  const t = neu();
  const soldat = t.kreatur(0, 0, 0, CARD), spear = t.kreatur(0, 0, 1, 'Spearman');
  const q0 = { name: 'Armageddon', owner: 0, controller: 0 }, q1 = { name: 'Fireball', owner: 1, controller: 1 };
  const e = (inst, q, so) => ({ inst, amount: 9999, type: 'spell', source: q, sourceOwner: so, canBeNegated: true });
  await t.e.processCreatureDamageBatch([e(soldat, q1, 1), e(spear, q0, 0)]);
  assert.equal(lebt(t, soldat), false, '#55 fällt durch die gegnerische Quelle');
  assert.equal(lebt(t, spear), true, 'der andere eigene Treffer wurde noch abgeblockt');
});

test('Eigene Wirkung der Kreatur geht durch (Quelle = die Kreatur selbst)', async () => {
  const t = neu();
  t.kreatur(0, 0, 0, CARD);
  const spear = t.kreatur(0, 0, 1, 'Spearman');
  assert.equal(S._test.istEigeneWirkung(spear, spear), true);
  assert.equal(S._test.istEigeneWirkung(spear, { name: 'Spearman' }), true);
  assert.equal(S._test.istEigeneWirkung(spear, { name: 'Armageddon' }), false);
  await t.e.actionDealCreatureDamage(spear, spear, 9999, 'creature', { sourceOwner: 0 });
  assert.equal(lebt(t, spear), false, 'eigener Effekt der Kreatur wirkt');
});

test('Zerstören durch eine eigene Karte prallt ab; Zerstören durch den Gegner wirkt', async () => {
  const t = neu();
  t.kreatur(0, 0, 0, CARD);
  const spear = t.kreatur(0, 0, 1, 'Spearman'), spear2 = t.kreatur(0, 1, 0, 'Spearman');
  await t.e.actionDestroyCard({ name: 'Book of Doom', owner: 0, controller: 0 }, spear, {});
  assert.equal(lebt(t, spear), true, 'eigenes Book of Doom');
  await t.e.actionDestroyCard({ name: 'Book of Doom', owner: 1, controller: 1 }, spear2, {});
  assert.equal(lebt(t, spear2), false, 'gegnerisches Book of Doom');
});

test('Opfern: eigene Kreaturen sind keine Opferkandidaten; ohne #55 schon', () => {
  const t = neu();
  const spear = t.kreatur(0, 0, 1, 'Spearman');
  assert.deepEqual(t.e.getSacrificableCreatures(0).map(c => c.cardName), ['Spearman']);
  t.kreatur(0, 0, 0, CARD);
  assert.deepEqual(t.e.getSacrificableCreatures(0).map(c => c.cardName), [], 'auch #55 selbst nicht');
  assert.ok(spear);
});

test('Ruht bei Negation: eine negierte #55 schützt nicht', async () => {
  const t = neu();
  const soldat = t.kreatur(0, 0, 0, CARD), spear = t.kreatur(0, 0, 1, 'Spearman');
  soldat.counters = { ...(soldat.counters || {}), negated: true };
  await t.e.actionDealCreatureDamage({ name: 'Armageddon', owner: 0, controller: 0 }, spear, 9999, 'spell', { sourceOwner: 0 });
  assert.equal(lebt(t, spear), false);
});

test('Legales Ziel bleibt: Zielwahl-Filter schließt eigene Kreaturen mit #55 NICHT aus (kein Zielschutz)', () => {
  const t = neu();
  t.kreatur(0, 0, 0, CARD);
  const spear = t.kreatur(0, 0, 1, 'Spearman');
  assert.equal(t.e._boardGuardsCreatureChoice(spear, 0), false);
  assert.equal(t.e._boardGuardsCreatureChoice(spear, 1), false);
});

// ── Echter Spielweg (server.js `doPlaySpell`): Armageddon des Besitzers ──
const { spawnSync } = require('child_process');
const r = spawnSync(process.execPath, [path.join(__dirname, 'blackport-soldier-55.spielweg.js')], { encoding: 'utf8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (r.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice('ERGEBNIS '.length)) : null;

test('Spielweg: eigenes Armageddon — ohne #55 stirbt die eigene Kreatur, mit #55 überleben #55 und die andere eigene Kreatur; die gegnerische stirbt', () => {
  assert.ok(E, 'Spielweg lief nicht: ' + (r.stderr || '').slice(-500));
  assert.deepEqual(E.ohne.eigenSpear, []);
  assert.deepEqual(E.ohne.gegnerSpear, []);
  assert.deepEqual(E.mit.eigenSoldat, [CARD]);
  assert.deepEqual(E.mit.eigenSpear, ['Spearman']);
  assert.deepEqual(E.mit.gegnerSpear, []);
});
