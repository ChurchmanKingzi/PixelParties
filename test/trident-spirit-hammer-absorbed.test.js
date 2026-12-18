'use strict';
// Trident Spirit - Hammer Absorbed: Beschwörung nur per Opfer von Trident-Spirit UND Hammer-Spirit (nicht in diesem Zug beschworen), Zusatzaktion,
// Aufstieg aus der Hand ohne Bedingung (einmal pro Zug) + Vollheilung/Statusreinigung; ein Gefallener steigt auf und wird wiederbelebt.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { GameEngine } = require('../cards/effects/_engine');
const { loadCardEffect } = require('../cards/effects/_loader');
const S = require('../cards/effects/trident-spirit-hammer-absorbed');

const CARD = 'Trident Spirit - Hammer Absorbed';
const TRIDENT = 'Spirit of the Shattered Trident';
const HAMMER = 'Spirit of the Relic Hammer';

const DB = require('../data/cards.json');
const ALLE = DB.cards || DB;
const ASC = ALLE.filter(c => c.cardType === 'Ascended Hero').map(c => c.name);
let _engine0 = null;
function asc() {   // eine Ascended-Karte mit Skript, deren Bedingung überspringbar ist, ohne eigene Aufstiegs-Sonderlogik
  _engine0 = _engine0 || new GameEngine({ gameState: { players: [{}, {}], log: [] } }, null, () => {});
  return ASC.filter(n => loadCardEffect(n) && !_engine0.isAscensionConditionUnskippable(n) && !loadCardEffect(n).plainHeroForm && !loadCardEffect(n).evolutionAnimation && !loadCardEffect(n).onIdentityExpire && n !== '???, the Throne Robber');
}

function neu() {
  const leer = () => [[], [], []];
  const hs = (pre) => [0, 1, 2].map(i => (i < 2 ? { name: `${pre}${i}`, hp: 300, maxHp: 400, atk: 40, statuses: {} } : { name: null, hp: 0 }));
  const gs = { turn: 5, activePlayer: 0, currentPhase: 2, log: [], hoptUsed: {}, areaZones: [[], []], players: [
    { username: 'Ich', socketId: 's1', hand: [], deck: [], mainDeck: [], discardPile: [], deletedPile: [], heroes: hs('I'), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []] },
    { username: 'Gegner', socketId: 's2', hand: [], deck: [], mainDeck: [], discardPile: [], deletedPile: [], heroes: hs('G'), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []] },
  ] };
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  const events = [];
  e.sync = () => {}; e._delay = async () => {}; e._broadcastEvent = (n, d) => events.push([n, d]);
  e.isPuzzle = true; e._cpuPlayerIdx = -1; e.promptGeneric = async () => true;
  const kreatur = (pi, hi, slot, name, frisch = false) => {
    gs.players[pi].supportZones[hi][slot] = [name];
    const i = e._trackCard(name, pi, 'support', hi, slot);
    i.turnPlayed = frisch ? gs.turn : gs.turn - 2;
    return i;
  };
  return { e, gs, events, kreatur };
}
const ctxVon = (t, inst) => t.e._createContext(inst, {});

test('Kartentext, Level 0, HP 250, Art und Skript', () => {
  const k = ALLE.find(c => c.name === CARD);
  assert.equal(k.level, 0); assert.equal(k.hp, 250);
  assert.ok(!/does not end your turn/.test(k.effect) && !/activate this effect the turn this Creature is summoned/.test(k.effect), 'neue Fassung ohne Haste und ohne „does not end your turn“');
  assert.ok(/revived\.$/.test(k.effect));
  const art = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'card-art', 'index.json'), 'utf8'));
  assert.equal(art[CARD].id, 'Trident_Spirit_Hammer_Absorbed');
  assert.ok(fs.existsSync(path.join(__dirname, '..', 'data', 'card-art', 'native', 'Trident_Spirit_Hammer_Absorbed.png')));
  assert.equal(S.inherentAction, true, 'zählt immer als zusätzliche Aktion');
  assert.equal(S.creatureEffect, true);
});

test('Beschwörung: je EIN Trident- und Hammer-Spirit, nicht in diesem Zug beschworen', () => {
  const t = neu();
  assert.equal(S.canSummon({ _engine: t.e, cardOwner: 0 }), false, 'ohne Spirits');
  t.kreatur(0, 0, 0, TRIDENT);
  assert.equal(S.canSummon({ _engine: t.e, cardOwner: 0 }), false, 'nur der Trident');
  t.kreatur(0, 0, 1, TRIDENT);
  assert.equal(S.canSummon({ _engine: t.e, cardOwner: 0 }), false, 'zwei Trident genügen nicht');
  const h = t.kreatur(0, 1, 0, HAMMER, true);
  assert.equal(S.canSummon({ _engine: t.e, cardOwner: 0 }), false, 'der Hammer wurde in diesem Zug beschworen');
  h.turnPlayed = t.gs.turn - 1;
  assert.equal(S.canSummon({ _engine: t.e, cardOwner: 0 }), true, 'Trident + Hammer, beide älter');
  // Gegnerische Spirits zählen nicht
  const u = neu(); u.kreatur(1, 0, 0, TRIDENT); u.kreatur(1, 0, 1, HAMMER);
  assert.equal(S.canSummon({ _engine: u.e, cardOwner: 0 }), false, 'nur Spirits, die ich kontrolliere');
});

test('Opfer: beide Spirits kommen in die Ablage; bei mehreren Kopien wird gefragt', async () => {
  const t = neu();
  const tri1 = t.kreatur(0, 0, 0, TRIDENT), tri2 = t.kreatur(0, 0, 1, TRIDENT);
  const ham = t.kreatur(0, 1, 0, HAMMER);
  const host = t.kreatur(0, 1, 1, 'Cute Princess');                                       // irgendeine andere Kreatur bleibt stehen
  const ctx = { ...ctxVon(t, host), cardOwner: 0, cardHeroIdx: 1, cardName: CARD, card: { id: -1 } };
  t.e.isCpuPlayer = () => true;
  let gefragt = 0;
  t.e._getCpuTargetResponse = async (list) => { gefragt++; return [list.find(x => x.cardInstance === tri2).id]; };
  const r = await S.paySummonCost(ctx);
  assert.ok(r, 'bezahlt');
  assert.equal(gefragt, 1, 'nur beim doppelten Trident gefragt (der Hammer ist eindeutig)');
  const namen = t.gs.players[0].discardPile;
  assert.ok(namen.includes(TRIDENT) && namen.includes(HAMMER));
  assert.equal(t.e.cardInstances.filter(c => c.zone === 'support' && c.name === TRIDENT).length, 1, 'ein Trident bleibt stehen');
  assert.equal(tri1.zone, 'support'); assert.notEqual(tri2.zone, 'support'); assert.notEqual(ham.zone, 'support');
  assert.equal(host.zone, 'support', 'die andere Kreatur bleibt');
});

test('Volle Zone: die beiden Spirits dürfen die Zone leeren (W19a) — sonst ist die Zone kein Ziel', () => {
  const t = neu();
  t.kreatur(0, 0, 0, TRIDENT); t.kreatur(0, 0, 1, HAMMER); t.kreatur(0, 0, 2, 'Cute Princess');
  const slots = S.getBouncePlacementTargets(t.gs, 0, t.e);
  assert.deepEqual(slots.map(s => s.slotIdx).sort(), [0, 1], 'die zwei Spirit-Zonen, nicht die der fremden Kreatur');
  assert.equal(S.canPlaceOnOccupiedSlot(t.gs, 0, 0, 0, t.e), true);
  assert.equal(S.canPlaceOnOccupiedSlot(t.gs, 0, 0, 2, t.e), false);
  assert.equal(S.canBypassFreeZoneRequirement(t.gs, 0, 0, null, t.e), true);
  // zwei Trident in zwei Zonen: keine Zone ist ein Ziel (es fehlt der Hammer)
  const u = neu(); u.kreatur(0, 0, 0, TRIDENT); u.kreatur(0, 0, 1, TRIDENT); u.kreatur(0, 0, 2, 'Cute Princess');
  assert.deepEqual(S.getBouncePlacementTargets(u.gs, 0, u.e), []);
});

function aktiv(t, hand) {
  const inst = t.kreatur(0, 0, 0, CARD, true);                 // gerade beschworen: Haste entfällt, der Effekt wird hier direkt gerufen
  t.gs.players[0].hand = hand;
  t.e.isCpuPlayer = () => true;
  t.e.promptGeneric = async (pi, cfg) => (cfg?.type === 'cardGallery' ? { cardName: cfg.cards[0].name, source: 'hand' } : true);
  t.e._getCpuTargetResponse = async (list) => [list.find(x => !x.ineligible).id];
  return inst;
}

test('Effekt: Aufstieg ohne Bedingung, volle Heilung, negative Status weg, Zug endet (Grundmechanik)', async () => {
  const kand = asc();
  assert.ok(kand.length > 0, 'es gibt überspringbare Ascended Heroes mit Skript');
  const name = kand[0];
  const t = neu();
  const inst = aktiv(t, [name]);
  const held = t.gs.players[0].heroes[0];
  held.statuses = { frozen: { duration: 2 }, burned: { duration: 2 } };
  const ctx = ctxVon(t, inst);
  assert.equal(S.canActivateCreatureEffect(ctx), true);
  const ok = await S.onCreatureEffect(ctx);
  assert.equal(ok, true);
  assert.equal(held.name, name, 'aufgestiegen');
  assert.equal(held.hp, held.maxHp, 'vollständig geheilt');
  assert.ok(!held.statuses.frozen && !held.statuses.burned, 'negative Status entfernt');
  assert.ok(!t.gs.players[0].hand.includes(name), 'die Karte hat die Hand verlassen');
  assert.ok(t.events.some(([n, d]) => n === 'play_zone_animation' && d.type === 'trident_absorbed_ascend'));
  assert.equal(t.gs._spellEndsTurn, 'baseMechanic', 'der Aufstieg beendet den Zug (der Server löst den Reiter ein)');
});

test('Effekt: ein BESIEGTER Held steigt auf und wird wiederbelebt (volle HP)', async () => {
  const name = asc()[0];
  const t = neu();
  const inst = aktiv(t, [name]);
  const held = t.gs.players[0].heroes[1];
  held.hp = 0; held._koProcessed = true;
  t.gs.players[0].heroes[0].hp = 0;                                  // beide gefallen: der erste Kandidat im Test ist Held 0
  const ctx = ctxVon(t, inst);
  assert.equal(S.canActivateCreatureEffect(ctx), true, 'auch ein Gefallener steht zur Wahl');
  const ok = await S.onCreatureEffect(ctx);
  assert.equal(ok, true);
  const h0 = t.gs.players[0].heroes[0];
  assert.equal(h0.name, name);
  assert.ok(h0.hp > 0 && h0.hp === h0.maxHp, 'wiederbelebt mit voller HP');
  assert.equal(t.gs.heroRevivalCount, 1, 'zählt als Wiederbelebung');
  assert.ok(t.events.some(([n, d]) => n === 'play_zone_animation' && d.type === 'trident_absorbed_ascend'));
});

test('Nicht aktivierbar: keine Ascended-Karte in der Hand, oder Aufstieg gesperrt; unumgängliche Bedingungen stehen nicht zur Wahl', async () => {
  const name = asc()[0];
  const t = neu();
  const inst = aktiv(t, []);
  assert.equal(S.canActivateCreatureEffect(ctxVon(t, inst)), false, 'leere Hand');
  t.gs.players[0].hand = [name];
  assert.equal(S.canActivateCreatureEffect(ctxVon(t, inst)), true);
  t.e.sperreAufstieg(0);
  assert.equal(S.canActivateCreatureEffect(ctxVon(t, inst)), false, 'Unlikely Encounter');
  const u = neu(); const i2 = aktiv(u, []);
  const unum = ASC.filter(n => u.e.isAscensionConditionUnskippable(n));
  assert.ok(unum.length >= 1);
  u.gs.players[0].hand = [unum[0]];
  assert.equal(S.canActivateCreatureEffect(ctxVon(u, i2)), false, `${unum[0]}: Bedingung nicht umgehbar`);
});

test('Server und Engine: Zugende-Reiter der Kreatur und ascendDefeated sind verdrahtet', () => {
  const sv = fs.readFileSync(path.join(__dirname, '..', 'server.js'), 'utf8');
  assert.ok(/Zug-Ende-Reiter eines Kreatur-Effekts/.test(sv));
  const en = fs.readFileSync(path.join(__dirname, '..', 'cards', 'effects', '_engine.js'), 'utf8');
  assert.ok(/opts\.ascendDefeated/.test(en));
});
