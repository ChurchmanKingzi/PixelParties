'use strict';
// Marianne, the Cocky Caretaker: bis zu 3 vergiftete Gegner-Kreaturen dauerhaft übernehmen (in ihre freien Zonen); solange der Gegner keine Kreatur kontrolliert, 1×/Zug eine Zusatz-Beschwörung
// mit 1 Gift-Stapel und Negation bis zum Ende des Zuges.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { GameEngine } = require('../cards/effects/_engine');
const S = require('../cards/effects/marianne-the-cocky-caretaker');

const CARD = 'Marianne, the Cocky Caretaker';
const DB = require('../data/cards.json');
const ALLE = DB.cards || DB;

function neu() {
  const leer = () => [[], [], []];
  const hs = (pre, m) => [0, 1, 2].map(i => ({ name: i === 0 && m ? CARD : `${pre}${i}`, hp: 400, maxHp: 400, atk: 40, statuses: {} }));
  const gs = { turn: 5, activePlayer: 0, currentPhase: 2, log: [], hoptUsed: {}, areaZones: [[], []], players: [
    { username: 'Ich', socketId: 's1', hand: [], mainDeck: [], discardPile: [], deletedPile: [], heroes: hs('I', true), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []] },
    { username: 'Gegner', socketId: 's2', hand: [], mainDeck: [], discardPile: [], deletedPile: [], heroes: hs('G'), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []] },
  ] };
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  const events = [];
  e.sync = () => {}; e._delay = async () => {}; e._broadcastEvent = (n, d) => events.push([n, d]);
  e.isPuzzle = true; e._cpuPlayerIdx = -1; e.isCpuPlayer = () => true;
  e.showTriggeredEffect = async () => {};
  const inst = e._trackCard(CARD, 0, 'hero', 0, -1);
  const kreatur = (pi, hi, slot, name, gift) => {
    gs.players[pi].supportZones[hi][slot] = [name];
    const k = e._trackCard(name, pi, 'support', hi, slot);
    if (gift) { k.counters.poisoned = 1; k.counters.poisonStacks = 1; }
    return k;
  };
  const wahl = { ids: null, gesehen: null };
  e._getCpuTargetResponse = async (liste, cfg) => { wahl.gesehen = { liste, cfg }; return wahl.ids ? wahl.ids(liste) : liste.map(t => t.id).slice(0, cfg.maxTotal); };
  e.promptGeneric = async (pi, cfg) => { if (cfg.type === 'zonePick') return cfg.zones[0]; return true; };
  const ctx = (extra = {}) => e._createContext(inst, { ...extra });
  return { e, gs, events, ctx, inst, kreatur, wahl, m: gs.players[0].heroes[0] };
}

test('Kartendaten, Art, Skript und Animation', () => {
  const k = ALLE.find(c => c.name === CARD);
  assert.match(k.effect, /^You may once per turn choose up to 3 Poisoned Creatures your opponent controls/);
  assert.match(k.effect, /While your opponent controls no Creatures, this Hero may once per turn summon a Creature as an additional Action, but inflict 1 Stack of Poison to it and negate its effects until the end of the turn\.$/);
  assert.ok(!/level 3 or lower/.test(k.effect), 'der alte erste Satz ist weg');
  const art = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'card-art', 'index.json'), 'utf8'));
  assert.equal(art[CARD].id, 'Marianne_the_Cocky_Caretaker');
  assert.ok(fs.existsSync(path.join(__dirname, '..', 'data', 'card-art', 'native', 'Marianne_the_Cocky_Caretaker.png')));
  const de = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'i18n', 'de-cards.json'), 'utf8'));
  assert.match(de[CARD].effect, /Giftstapel/);
  assert.equal(S.heroEffect, true);
  const board = fs.readFileSync(path.join(__dirname, '..', 'public', 'app-board.jsx'), 'utf8');
  assert.ok(/^\s*poison_hearts: \(\(\) => \{/m.test(board), 'giftige Herzen');
  const shared = fs.readFileSync(path.join(__dirname, '..', 'public', 'app-shared.jsx'), 'utf8');
  assert.ok(/^\s*poison_hearts: \[/m.test(shared), 'Klang');
});

test('Gate: nur mit einem übernehmbaren VERGIFTETEN Gegner und einer freien Zone', () => {
  const t = neu();
  assert.equal(S.canActivateHeroEffect(t.ctx()), false, 'kein Ziel');
  const k = t.kreatur(1, 0, 0, 'Spearman', false);
  assert.equal(S.canActivateHeroEffect(t.ctx()), false, 'nicht vergiftet');
  k.counters.poisoned = 1;
  assert.equal(S.canActivateHeroEffect(t.ctx()), true);
  for (let z = 0; z < 3; z++) t.kreatur(0, 0, z, 'Archer', false);
  assert.equal(S.canActivateHeroEffect(t.ctx()), false, 'keine freie Zone unter Marianne');
});

test('Übernahme: bis zu 3 vergiftete Kreaturen, dauerhaft, in Mariannes Zonen; Nicht-Vergiftete bleiben', async () => {
  const t = neu();
  const a = t.kreatur(1, 0, 0, 'Spearman', true), b = t.kreatur(1, 1, 0, 'Archer', true), c = t.kreatur(1, 2, 0, 'Cavalry', true), d = t.kreatur(1, 2, 1, 'Box Spider', true);
  const frei = t.kreatur(1, 1, 1, 'Bomblebee', false);
  assert.equal(await S.onHeroEffect(t.ctx()), true);
  assert.equal(t.wahl.gesehen.cfg.maxTotal, 3, 'höchstens 3');
  assert.equal(t.wahl.gesehen.liste.length, 4, 'nur die Vergifteten werden angeboten');
  const gehoert = [a, b, c, d].filter(i => (i.controller ?? i.owner) === 0);
  assert.equal(gehoert.length, 3, 'genau drei übernommen');
  for (const i of gehoert) { assert.equal(i.owner, 0); assert.equal(i.heroIdx, 0, 'unter Marianne'); assert.ok(i.counters.poisoned, 'Gift bleibt'); }
  assert.equal((frei.controller ?? frei.owner), 1, 'nicht vergiftet: bleibt beim Gegner');
  assert.equal(t.gs.players[0].supportZones[0].filter(z => z.length).length, 3, 'drei Zonen belegt');
  assert.ok(t.events.filter(([n, x]) => n === 'play_zone_animation' && x.type === 'poison_hearts').length >= 3, 'giftige Herzen');
});

test('Begrenzt durch die freien Zonen unter Marianne', async () => {
  const t = neu();
  t.kreatur(0, 0, 0, 'Archer', false); t.kreatur(0, 0, 1, 'Archer', false);
  t.kreatur(1, 0, 0, 'Spearman', true); t.kreatur(1, 1, 0, 'Cavalry', true);
  assert.equal(await S.onHeroEffect(t.ctx()), true);
  assert.equal(t.wahl.gesehen.cfg.maxTotal, 1, 'nur eine Zone frei');
  assert.equal(t.gs.players[0].supportZones[0].filter(z => z.length).length, 3);
});

test('Abbrechen: nichts übernommen, Effekt nicht verbraucht (false)', async () => {
  const t = neu();
  t.kreatur(1, 0, 0, 'Spearman', true);
  t.wahl.ids = () => [];
  assert.equal(await S.onHeroEffect(t.ctx()), false);
});

test('Kontroll-Schutz: gesperrte Kontrolle wird gar nicht erst angeboten', () => {
  const t = neu();
  const k = t.kreatur(1, 0, 0, 'Spearman', true);
  k.counters._cardinalImmune = 1;
  assert.equal(S.canActivateHeroEffect(t.ctx()), false);
});

test('Zusatz-Beschwörung: zu Beginn des eigenen Zuges genau EINE Ladung (kein Stapeln)', async () => {
  const t = neu();
  S.hooks.onTurnStart(t.ctx({ isMyTurn: true }));
  S.hooks.onTurnStart(t.ctx({ isMyTurn: true }));
  const id = S._test.typeIdFuer(0, 0);
  assert.equal(t.inst.counters.aaGrants[id], 1);
  S.hooks.onTurnStart(t.ctx({ isMyTurn: false }));
  assert.equal(t.inst.counters.aaGrants[id], 1);
  const cfg = t.e._additionalActionTypes[id];
  assert.equal(cfg.heroRestricted, true); assert.deepEqual(cfg.allowedCategories, ['creature']); assert.equal(cfg.freeInActionPhase, true);
});

test('Zusatz-Beschwörung nur, SOLANGE der Gegner keine Kreatur kontrolliert', () => {
  const t = neu();
  S.hooks.onTurnStart(t.ctx({ isMyTurn: true }));
  const cfg = t.e._additionalActionTypes[S._test.typeIdFuer(0, 0)];
  const spear = ALLE.find(c => c.name === 'Spearman');
  const zauber = ALLE.find(c => c.cardType === 'Spell');
  assert.equal(cfg.filter(spear), true, 'Gegner ohne Kreaturen');
  assert.equal(cfg.filter(zauber), false, 'nur Kreaturen');
  const k = t.kreatur(1, 0, 0, 'Archer', false);
  assert.equal(cfg.filter(spear), false, 'Gegner kontrolliert eine Kreatur');
  t.kreatur(0, 1, 0, 'Bomblebee', false);                      // eigene zählen nicht
  k.counters._heldKreatur = 0;
  t.gs.players[1].supportZones[0][0] = [];
  t.e.cardInstances = t.e.cardInstances.filter(c => c !== k);
  assert.equal(cfg.filter(spear), true, 'wieder leer');
});

test('Gelandet: 1 Gift-Stapel und unverhinderbare Negation bis zum Ende des Zuges, giftige Herzen — noch vor dem „On Summon"', async () => {
  const t = neu();
  S.hooks.onTurnStart(t.ctx({ isMyTurn: true }));
  const id = S._test.typeIdFuer(0, 0);
  const anbieter = t.e.consumeAdditionalAction(0, id);
  assert.ok(anbieter, 'Ladung verbraucht');
  assert.equal(t.inst.counters.aaGrants[id], 0);
  const k = t.kreatur(0, 0, 0, 'Spearman', false);
  await t.e.zusatzPlatziert(anbieter, k, 0);
  assert.equal(k.counters.poisoned, 1); assert.equal(k.counters.poisonStacks, 1);
  assert.ok(k.counters.negated, 'negiert'); assert.ok(k.counters._negatedHard, 'unverhinderbar');
  const fr = k.counters.buffs && Object.values(k.counters.buffs).find(b => (b.clearCountersOnExpire || []).includes('negated'));
  assert.ok(fr, 'Negation trägt eine Frist'); assert.equal(fr.expiresAtTurn, t.gs.turn + 1, 'fällt zu Beginn des nächsten Zuges'); assert.equal(fr.expiresForPlayer, 1, 'des Gegners (= Ende dieses Zuges)');
  assert.ok(fr.clearCountersOnExpire.includes('_negatedHard'));
  assert.ok(t.events.some(([n, x]) => n === 'play_zone_animation' && x.type === 'poison_hearts' && x.zoneSlot === 0), 'giftige Herzen an der neuen Kreatur');
  assert.equal(S._test.gegnerHatKreaturen(t.e, 0), false);
});

test('Engine-Vertrag: der Server ruft `zusatzPlatziert` vor `onPlay`', () => {
  const sv = fs.readFileSync(path.join(__dirname, '..', 'server.js'), 'utf8');
  const i = sv.indexOf('room.engine.zusatzPlatziert(consumedInst, inst, pi)');
  const j = sv.indexOf("runHooks('onPlay', { _onlyCard: inst, playedCard: inst, cardName, zone: 'support', heroIdx: zielHeroIdx, zoneSlot: actualZoneSlot, _isNormalSummon: true", i);
  assert.ok(i > 0 && j > i, 'Reihenfolge');
});

test('Mehrere gewählte Kreaturen: keine Zonenwahl, in Wahlreihenfolge von links nach rechts (zentrale Regel)', async () => {
  const t = neu();
  t.kreatur(0, 0, 1, 'Bomblebee', false);                    // Zone 1 belegt → frei sind 0 und 2
  const a = t.kreatur(1, 0, 0, 'Spearman', true), b = t.kreatur(1, 1, 0, 'Archer', true);
  delete t.e.promptGeneric;                                  // die echte Engine-Abfrage (mit der zentralen Vereinfachung)
  let gefragt = 0; const echt = t.e.promptGeneric.bind(t.e);
  t.e.promptGeneric = async (pi, cfg) => { if (cfg.type === 'zonePick') gefragt++; return echt(pi, cfg); };
  t.wahl.ids = (liste) => [b, a].map(i => liste.find(x => x.cardInstance === i).id);   // Reihenfolge der Wahl: Archer, dann Spearman
  assert.equal(await S.onHeroEffect(t.ctx()), true);
  assert.equal(b.zoneSlot, 0, 'zuerst gewählt → ganz links');
  assert.equal(a.zoneSlot, 2, 'danach die nächste freie Zone');
  assert.equal(a.heroIdx, 0); assert.equal(b.heroIdx, 0);
});
