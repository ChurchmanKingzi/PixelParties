'use strict';
// Dragsparov, the King of Dragons: legt Kasperov [B]/[W] aus Hand/Deck unter sich (+200 HP), führt dessen Effekt selbst aus; die Einmal-Sperre
// des Effekts ist mit dem echten Kasperov und anderen Dragsparov geteilt. Archetypen Chess + Dream Landers.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { GameEngine } = require('../cards/effects/_engine');
const { hasArchetype } = require('../cards/effects/_hooks');
const S = require('../cards/effects/dragsparov-the-king-of-dragons');

const CARD = 'Dragsparov, the King of Dragons';
const KB = 'Kasperov, the King of Kings [B]';
const KW = 'Kasperov, the King of Kings [W]';
const PAWN = 'Pawn of Kings [B]';
const PAWNW = 'Pawn of Kings [W]';
const DB = require('../data/cards.json');
const ALLE = DB.cards || DB;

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
  const kreatur = (pi, hi, slot, name, alt = true) => {
    gs.players[pi].supportZones[hi][slot] = [name];
    const i = e._trackCard(name, pi, 'support', hi, slot);
    i.turnPlayed = alt ? gs.turn - 2 : gs.turn;
    return i;
  };
  return { e, gs, events, kreatur };
}
const ctxVon = (t, inst) => t.e._createContext(inst, {});

test('Kartendaten: 200 HP im Text, Archetypen Chess + Dream Landers, Art, Skript', () => {
  const k = ALLE.find(c => c.name === CARD);
  assert.equal(k.level, 0); assert.equal(k.hp, 50);
  assert.ok(/gains 200 HP/.test(k.effect) && !/150 HP/.test(k.effect));
  assert.equal(k.archetype, 'Dream Landers'); assert.equal(k.archetype2, 'Chess');
  assert.ok(hasArchetype(k, 'Chess') && hasArchetype(k, 'Dream Landers') && !hasArchetype(k, 'Spiders'));
  const art = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'card-art', 'index.json'), 'utf8'));
  assert.equal(art[CARD].id, 'Dragsparov_the_King_of_Dragons');
  assert.ok(fs.existsSync(path.join(__dirname, '..', 'data', 'card-art', 'native', 'Dragsparov_the_King_of_Dragons.png')));
  assert.deepEqual(S.attachableHeroes, [KB, KW]);
});

test('Modus A: Kasperov aus der Hand anlegen — +200 HP, Anlege-Effekt verbraucht die Einmal-Sperre nicht', async () => {
  const t = neu();
  const d = t.kreatur(0, 0, 0, CARD);
  t.gs.players[0].hand = [KB];
  const ctx = ctxVon(t, d);
  assert.equal(S.canActivateCreatureEffect(ctx), true);
  const hp0 = d.counters.maxHp ?? 50;
  const ok = await S.onCreatureEffect(ctx);
  assert.equal(ok, true);
  assert.equal(d.counters.attachedHero, KB);
  assert.ok(!t.gs.players[0].hand.includes(KB), 'Karte hat die Hand verlassen');
  assert.equal(ctx._skipCreatureEffectHopt, true);
  assert.equal((d.counters.maxHp ?? 0) - hp0 >= 0 ? (d.counters.maxHp ?? 50) : 0, 250, '50 + 200 HP');
  assert.equal(S.canActivateCreatureEffect(ctxVon(t, d)), false, 'ohne Pawn kein Modus B');
});

test('Beide Varianten verfügbar: Galerie-Wahl; nur eine: keine Frage; keine: nicht aktivierbar', async () => {
  const t = neu();
  const d = t.kreatur(0, 0, 0, CARD);
  t.gs.players[0].hand = [KB]; t.gs.players[0].mainDeck = [KW];
  let gefragt = null;
  t.e.promptGeneric = async (pi, cfg) => { if (cfg.type === 'cardGallery') { gefragt = cfg.cards.map(c => c.name); return { cardName: KW, source: 'deck' }; } return true; };
  await S.onCreatureEffect(ctxVon(t, d));
  assert.deepEqual(gefragt.sort(), [KB, KW].sort());
  assert.equal(d.counters.attachedHero, KW, 'die gewählte Variante, aus dem Deck');
  assert.ok(!t.gs.players[0].mainDeck.includes(KW));
  const u = neu(); const d2 = u.kreatur(0, 0, 0, CARD);
  assert.equal(S.canActivateCreatureEffect(ctxVon(u, d2)), false, 'weder Hand noch Deck');
});

test('Modus B ([B] angelegt): Pawn opfern, of-Kings-Kreatur in dieselbe Zone — danach gesperrt, auch für einen echten Kasperov [B]', async () => {
  const t = neu();
  const d = t.kreatur(0, 0, 0, CARD); d.counters.attachedHero = KB;
  const pawn = t.kreatur(0, 1, 0, PAWN);
  t.gs.players[0].hand = ['Rook of Kings [B]'];
  t.e.isCpuPlayer = () => true;
  t.e._getCpuTargetResponse = async (list) => [list[0].id];
  const ctx = ctxVon(t, d);
  assert.equal(S.canActivateCreatureEffect(ctx), true);
  const ok = await S.onCreatureEffect(ctx);
  assert.equal(ok, true);
  assert.notEqual(pawn.zone, 'support', 'Pawn geopfert');
  assert.ok(t.e.cardInstances.some(c => c.zone === 'support' && c.name === 'Rook of Kings [B]' && c.heroIdx === 1 && c.zoneSlot === 0), 'Rook in der Zone des Pawns');
  assert.equal(t.gs.hoptUsed[t.e.heroHoptKey(KB, 0)], t.gs.turn, 'Sperre des Effekts (= Schlüssel des echten Kasperov [B])');
  // zweiter Dragsparov mit demselben Effekt: gesperrt
  const d2 = t.kreatur(0, 1, 1, CARD); d2.counters.attachedHero = KB;
  t.kreatur(0, 1, 2, PAWN);
  assert.equal(S.canActivateCreatureEffect(ctxVon(t, d2)), false, 'zweite Kopie: derselbe Effekt nie öfter als einmal pro Zug');
  // echter Kasperov [B] auf dem Helden nutzt dieselbe Sperre (Server liest `hero-effect:<Name>:<pi>`)
  assert.equal(t.e.heroHoptKey(KB, 0), `hero-effect:${KB}:0`);
});

test('Echter Kasperov [B] hat den Effekt schon benutzt → Dragsparov [B] darf nicht', () => {
  const t = neu();
  const d = t.kreatur(0, 0, 0, CARD); d.counters.attachedHero = KB;
  t.kreatur(0, 1, 0, PAWN); t.gs.players[0].hand = ['Rook of Kings [B]'];
  assert.equal(S.canActivateCreatureEffect(ctxVon(t, d)), true);
  t.gs.hoptUsed[t.e.heroHoptKey(KB, 0)] = t.gs.turn;
  assert.equal(S.canActivateCreatureEffect(ctxVon(t, d)), false);
});

test('[W] angelegt: passiv — stirbt eine of-Kings-Kreatur, darf ein Pawn als Zusatzaktion beschworen werden; geteilte Sperre', async () => {
  const t = neu();
  const d = t.kreatur(0, 0, 0, CARD); d.counters.attachedHero = KW;
  assert.equal(S.canActivateCreatureEffect(ctxVon(t, d)), false, '[W] hat keinen aktiven Effekt');
  const knight = t.kreatur(0, 1, 0, 'Knight of Kings [W]');
  t.gs.players[0].hand = [PAWNW];
  t.e.isCpuPlayer = () => true;
  t.e._getCpuTargetResponse = async (list) => [list[0].id];
  let bestaetigt = 0;
  t.e.promptGeneric = async (pi, cfg) => { if (cfg.type === 'confirm' && cfg.title === CARD) { bestaetigt++; return true; } if (cfg.type === 'cardGallery') return { cardName: cfg.cards[0].name, source: cfg.cards[0].source }; if (cfg.type === 'zonePick') return { heroIdx: cfg.zones[0].heroIdx, slotIdx: cfg.zones[0].slotIdx }; return true; };
  await t.e.actionDestroyCard({ name: 'Fireball', owner: 1, controller: 1 }, knight, { sourceOwner: 1 });
  assert.equal(bestaetigt, 1, 'Frage unter dem Namen Dragsparov');
  assert.equal(t.gs.hoptUsed['kasperov-w:0'], t.gs.turn, 'Sperre = die des echten Kasperov [W]');
  assert.ok(t.e.cardInstances.some(c => c.zone === 'support' && c.name === PAWNW), 'Pawn beschworen');
});

test('Ohne angelegten Kasperov [W] oder mit [B]: der passive Auslöser feuert nicht', async () => {
  const t = neu();
  const d = t.kreatur(0, 0, 0, CARD); d.counters.attachedHero = KB;
  const knight = t.kreatur(0, 1, 0, 'Knight of Kings [W]');
  t.gs.players[0].hand = [PAWNW];
  let gefragt = 0;
  t.e.promptGeneric = async () => { gefragt++; return true; };
  await t.e.actionDestroyCard({ name: 'Fireball', owner: 1, controller: 1 }, knight, { sourceOwner: 1 });
  assert.equal(gefragt, 0);
});

test('Client: zweiter Archetyp in Filter, Tooltip und Archetyp-Liste', () => {
  const rd = (f) => fs.readFileSync(path.join(__dirname, '..', 'public', f), 'utf8');
  assert.ok(/archetype2 === f\.archetype/.test(rd('app-deckbuilder.jsx')));
  assert.ok(/card\.archetype2 &&/.test(rd('app-shared.jsx')));
  assert.ok(/arSet\.add\(c\.archetype2\)/.test(rd('app-shared.jsx')));
  assert.ok(/ERBT_ANGELEGTEN_HELDEN = new Set\(\['Dragsparov, the King of Dragons'\]\)/.test(rd('app-board.jsx')), 'Tooltip von Dragsparov zeigt den angelegten Helden');
});
