'use strict';
// Expedition: eigene Creatures ins Deck mischen; am Ende des nächsten eigenen Zuges 50 × n Attack-Schaden auf EIN Ziel, danach n Karten ziehen (echte Engine).
const test = require('node:test');
const assert = require('node:assert/strict');
const { GameEngine } = require('../cards/effects/_engine');
const S = require('../cards/effects/expedition');

const CARD = 'Expedition';

function neu(eigene, { gegner = [] } = {}) {
  const leer = () => [[], [], []];
  const gs = { turn: 3, activePlayer: 0, currentPhase: 2, log: [], players: [
    { username: 'A', socketId: null, hand: [CARD], heroes: [{ name: 'Held', hp: 400, maxHp: 400, statuses: {} }, { name: null, hp: 0 }, { name: null, hp: 0 }],
      abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: ['X1', 'X2', 'X3', 'X4'], discardPile: [], deletedPile: [] },
    { username: 'B', socketId: 's1', hand: [], heroes: [{ name: 'Gegner', hp: 600, maxHp: 600, statuses: {} }, { name: null, hp: 0 }, { name: null, hp: 0 }],
      abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [], discardPile: [], deletedPile: [] } ] };
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  e.sync = () => {}; e._delay = async () => {}; e._broadcastEvent = () => {};
  e.isPuzzle = true; e._cpuPlayerIdx = 0;
  const meine = eigene.map((n, i) => { gs.players[0].supportZones[0][i] = [n]; return e._trackCard(n, 0, 'support', 0, i); });
  const deren = gegner.map((n, i) => { gs.players[1].supportZones[0][i] = [n]; return e._trackCard(n, 1, 'support', 0, i); });
  return { e, gs, meine, deren };
}
const ctxFuer = (e, gs) => ({ _engine: e, cardOwner: 0, cardController: 0, cardHeroOwner: 0, cardHeroIdx: 0, cardZone: 'hand', card: { id: 1 }, playedCard: { id: 1 }, attachedHero: gs.players[0].heroes[0] });

test('Skript-Vertrag und Kartentext', () => {
  assert.equal(S.neverMultiTarget, true);
  assert.equal(typeof S.faelligAbarbeiten, 'function');
  const cd = require('../data/cards.json');
  const k = (cd.cards || cd).find(c => c.name === CARD);
  assert.equal(k.cardType, 'Attack');
  assert.match(k.effect, /then draw as many cards as you returned Creatures\. This Attack can never hit more than 1 target\.$/);
});

test('spellPlayCondition: braucht mindestens eine eigene Creature', () => {
  const ohne = neu([]);
  assert.equal(S.spellPlayCondition(ohne.gs, 0, ohne.e), false);
  const mit = neu(['Cavalry']);
  assert.equal(S.spellPlayCondition(mit.gs, 0, mit.e), true);
});

test('Teil 1: gewählte Creatures verlassen das Brett, gehen ins Deck, der Auftrag merkt n', async () => {
  const t = neu(['Cavalry', 'Cavalry', 'Cannon Tower']);
  t.e._getCpuTargetResponse = async (ziele) => ziele.slice(0, 2).map(z => z.id);
  await S.hooks.onPlay(ctxFuer(t.e, t.gs));
  const ps = t.gs.players[0];
  assert.equal(ps.mainDeck.length, 6, 'zwei Karten im Deck');
  assert.equal(ps.mainDeck.filter(n => n === 'Cavalry').length, 2);
  assert.equal(t.meine.filter(i => t.e.cardInstances.includes(i)).length, 1, 'die dritte bleibt stehen');
  assert.equal(t.gs._spellCancelled, undefined);
  assert.equal(t.gs._expeditionen.length, 1);
  assert.equal(t.gs._expeditionen[0].n, 2);
  assert.equal(t.gs._expeditionen[0].armedOnTurn, 3);
  assert.deepEqual(t.gs._expeditionen[0].karten, [{ name: 'Cavalry', deck: 0 }, { name: 'Cavalry', deck: 0 }], 'Name + Deck für den Ansturm');
});

test('Teil 1: keine Wahl → Karte wird nicht gespielt (kein Auftrag)', async () => {
  const t = neu(['Cavalry']);
  t.e._getCpuTargetResponse = async () => [];
  await S.hooks.onPlay(ctxFuer(t.e, t.gs));
  assert.equal(t.gs._spellCancelled, true);
  assert.equal(t.gs._expeditionen, undefined);
  assert.ok(t.e.cardInstances.includes(t.meine[0]));
});

test('Teil 2: nicht im selben Zug fällig; im nächsten eigenen Zug 50 × n Schaden, danach n Karten ziehen', async () => {
  const t = neu([]);
  const gegnerHero = t.gs.players[1].heroes[0];
  t.gs._expeditionen = [{ pi: 0, armedOnTurn: 3, heroIdx: 0, heroOwner: 0, n: 3, karten: [{ name: 'Cavalry', deck: 0 }, { name: 'Cavalry', deck: 0 }, { name: 'Cannon Tower', deck: 1 }] }];
  const ereignisse = []; t.e._broadcastEvent = (typ, d) => ereignisse.push([typ, d]);
  t.e._fireAttackDeclare = async (q, tg, d) => d;
  t.e._createContext = () => ({ promptDamageTarget: async () => ({ type: 'hero', owner: 1, heroIdx: 0, cardName: 'Gegner' }) });

  await S.faelligAbarbeiten(t.e);                       // Zug 3 (derselbe Zug): nichts
  assert.equal(gegnerHero.hp, 600);
  assert.equal(t.gs._expeditionen.length, 1);

  t.gs.turn = 5; t.gs.activePlayer = 1;                 // Zug des Gegners: nichts
  await S.faelligAbarbeiten(t.e);
  assert.equal(gegnerHero.hp, 600);

  t.gs.turn = 5; t.gs.activePlayer = 0;                 // eigener nächster Zug: fällig
  const handVorher = t.gs.players[0].hand.length;
  await S.faelligAbarbeiten(t.e);
  assert.equal(gegnerHero.hp, 450, '3 × 50 Schaden');
  assert.equal(t.gs.players[0].hand.length, handVorher + 3, 'drei Karten gezogen');
  assert.equal(t.gs._expeditionen.length, 0, 'Auftrag verbraucht');
  const rammen = ereignisse.filter(([typ]) => typ === 'play_ram_animation').map(([, d]) => d);
  assert.deepEqual(rammen.map(d => [d.cardName, d.sourceDeck]), [['Cavalry', 0], ['Cavalry', 0], ['Cannon Tower', 1]], 'jede Creature rast aus ihrem Deck');
  assert.ok(rammen.every(d => d.targetOwner === 1 && d.sourceHeroIdx === -1));
  assert.equal(ereignisse.filter(([typ, d]) => typ === 'play_zone_animation' && d.type === 'udp_impact').length, 3, 'je Creature ein Einschlag');
  assert.equal(ereignisse.filter(([typ]) => typ === 'play_screen_shake').length, 3, 'je Creature ein Wackeln');
});

test('Teil 2: besiegter Wirker-Held → die Attacke läuft trotzdem (es sind die Creatures, die treffen)', async () => {
  const t = neu([]);
  t.gs.players[0].heroes[0].hp = 0;
  t.e._createContext = () => ({ promptDamageTarget: async () => ({ type: 'hero', owner: 1, heroIdx: 0, cardName: 'Gegner' }) });
  t.gs._expeditionen = [{ pi: 0, armedOnTurn: 3, heroIdx: 0, heroOwner: 0, n: 2 }];
  t.gs.turn = 5;
  await S.faelligAbarbeiten(t.e);
  assert.equal(t.gs.players[1].heroes[0].hp, 500);
  assert.equal(t.gs.players[0].hand.length, 3, 'zwei Karten gezogen');
  assert.equal(t.gs._expeditionen.length, 0);
});

// ───── Sonderfälle ─────
function faellig(t, extra = {}) {
  t.gs._expeditionen = [{ pi: 0, armedOnTurn: 3, heroIdx: 0, heroOwner: 0, n: 3, karten: [{ name: 'Cavalry', deck: 0 }, { name: 'Cavalry', deck: 0 }, { name: 'Cavalry', deck: 0 }], ...extra }];
  t.gs.turn = 5; t.gs.activePlayer = 0;
}
const ziel = (owner = 1, heroIdx = 0) => async () => ({ type: 'hero', owner, heroIdx, cardName: 'Gegner' });

test('Sonderfall: Treffer im Zielfenster NEGIERT → kein Schaden, kein Ziehen, Flags aufgeräumt, Auftrag verbraucht, kein Ansturm', async () => {
  const t = neu([]);
  const ereignisse = []; t.e._broadcastEvent = (typ, d) => ereignisse.push(typ);
  t.e._createContext = () => ({ promptDamageTarget: async () => { t.gs._spellNegatedByEffect = true; t.gs._zielNegiertDurchSchutz = true; return null; } });
  faellig(t);
  await S.faelligAbarbeiten(t.e);
  assert.equal(t.gs.players[1].heroes[0].hp, 600);
  assert.equal(t.gs.players[0].hand.length, 1, 'nichts gezogen');
  assert.equal(t.gs._expeditionen.length, 0, 'Auftrag verbraucht');
  assert.equal(t.gs._spellNegatedByEffect, undefined, 'Negations-Flag aufgeräumt');
  assert.equal(t.gs._zielNegiertDurchSchutz, undefined);
  assert.ok(!ereignisse.includes('play_ram_animation'), 'kein Ansturm, wenn nichts trifft');
});

test('Sonderfall: Schaden wird NEGIERT (Damage Immune) → kein Schaden, aber die Karten werden trotzdem gezogen', async () => {
  const t = neu([]);
  const h = t.gs.players[1].heroes[0];
  h.buffs = { damage_immune: { damageMultiplier: 0, appliedTurn: 1 } };
  t.e._createContext = () => ({ promptDamageTarget: ziel() });
  faellig(t);
  const hand = t.gs.players[0].hand.length;
  await S.faelligAbarbeiten(t.e);
  assert.equal(h.hp, 600, 'immun: kein Schaden');
  assert.equal(t.gs.players[0].hand.length, hand + 3, '„then draw" hängt nicht am Schaden');
});

test('Sonderfall: Wirker-Held handlungsunfähig (Frozen / Stunned / Webbed) → die Attacke läuft trotzdem, mit Schaden und Ziehen', async () => {
  for (const status of ['frozen', 'stunned', 'webbed']) {
    const t = neu([]);
    t.gs.players[0].heroes[0].statuses[status] = { appliedTurn: 4 };
    t.e._createContext = () => ({ promptDamageTarget: ziel() });
    faellig(t);
    await S.faelligAbarbeiten(t.e);
    assert.equal(t.gs.players[1].heroes[0].hp, 450, status);
    assert.equal(t.gs.players[0].hand.length, 4, status);
    assert.equal(t.gs._expeditionen.length, 0, status);
  }
});

test('Sonderfall: ein ANDERER Held steht jetzt in der Stelle des Wirkers → die Attacke läuft trotzdem', async () => {
  const t = neu([]);
  t.gs.players[0].heroes[0].name = 'Ersatzheld';
  t.e._createContext = () => ({ promptDamageTarget: ziel() });
  faellig(t);
  await S.faelligAbarbeiten(t.e);
  assert.equal(t.gs.players[1].heroes[0].hp, 450);
  assert.equal(t.gs.players[0].hand.length, 4);
});

test('Sonderfall: Wirker stirbt zwischendurch durch echten Schaden → die Attacke läuft trotzdem (Schaden + Ziehen)', async () => {
  const t = neu([]);
  const h = t.gs.players[0].heroes[0];
  t.e._createContext = () => ({ promptDamageTarget: ziel() });
  faellig(t, { n: 2 });
  await t.e.actionDealDamage({ name: 'Test', owner: 1, heroIdx: 0, controller: 1 }, h, 9999, 'attack');
  assert.ok(h.hp <= 0, 'Held ist besiegt');
  t.gs.result = undefined;   // der Test hat nur EINEN Helden; wir prüfen den Auftrag, nicht das Spielende
  const hand = t.gs.players[0].hand.length;
  await S.faelligAbarbeiten(t.e);
  assert.equal(t.gs.players[1].heroes[0].hp, 500, '2 × 50 Schaden trotz totem Wirker');
  assert.equal(t.gs.players[0].hand.length, hand + 2);
  assert.equal(t.gs._expeditionen.length, 0);
});

test('Sonderfall: Spiel ist schon entschieden → nichts passiert, nichts bricht', async () => {
  const t = neu([]);
  t.gs.result = { winner: 1 };
  faellig(t);
  await S.faelligAbarbeiten(t.e);
  assert.equal(t.gs.players[1].heroes[0].hp, 600);
  assert.equal(t.gs._expeditionen.length, 1, 'Auftrag unberührt');
});

test('Sonderfall: zwei Expeditions im selben Zug fällig → beide lösen nacheinander aus (Schaden und Ziehen je Auftrag)', async () => {
  const t = neu([]);
  t.e._createContext = () => ({ promptDamageTarget: ziel() });
  faellig(t, { n: 1, karten: [{ name: 'Cavalry', deck: 0 }] });
  t.gs._expeditionen.push({ pi: 0, armedOnTurn: 3, heroIdx: 0, heroOwner: 0, n: 2, karten: [{ name: 'Cavalry', deck: 0 }, { name: 'Cavalry', deck: 0 }] });
  const hand = t.gs.players[0].hand.length;
  await S.faelligAbarbeiten(t.e);
  assert.equal(t.gs.players[1].heroes[0].hp, 600 - 50 - 100);
  assert.equal(t.gs.players[0].hand.length, hand + 3);
  assert.equal(t.gs._expeditionen.length, 0);
});

test('Sonderfall: Ziel ist eine Creature → sie nimmt den Schaden (stirbt bei Überschuss), danach wird gezogen', async () => {
  const t = neu([], { gegner: ['Cavalry'] });
  const inst = t.deren[0];
  t.e._createContext = () => ({ promptDamageTarget: async () => ({ type: 'equip', owner: 1, heroIdx: 0, slotIdx: 0, cardName: 'Cavalry', cardInstance: inst }) });
  faellig(t);
  const hand = t.gs.players[0].hand.length;
  await S.faelligAbarbeiten(t.e);
  assert.ok(!t.e.cardInstances.includes(inst) || inst.zone !== 'support', 'die Creature (150 Schaden) ist besiegt');
  assert.equal(t.gs.players[0].hand.length, hand + 3);
});

test('Sonderfall: der Wirker kann sich nicht selbst als Ziel wählen (Filter der Zielwahl)', async () => {
  const t = neu([]);
  let filter = null;
  t.e._createContext = () => ({ promptDamageTarget: async (cfg) => { filter = cfg.condition; return { type: 'hero', owner: 1, heroIdx: 0, cardName: 'Gegner' }; } });
  faellig(t);
  await S.faelligAbarbeiten(t.e);
  assert.equal(filter({ type: 'hero', owner: 0, heroIdx: 0 }), false, 'eigener Wirker-Held ausgeschlossen');
  assert.equal(filter({ type: 'hero', owner: 1, heroIdx: 0 }), true);
});

test('Sonderfall: Auftrag, dessen Ziel gar nicht mehr existiert (keine legalen Ziele) → verfällt still, kein Absturz', async () => {
  const t = neu([]);
  t.e._createContext = () => ({ promptDamageTarget: async () => null });
  faellig(t);
  await S.faelligAbarbeiten(t.e);
  assert.equal(t.gs.players[0].hand.length, 1);
  assert.equal(t.gs._expeditionen.length, 0);
});

test('Teil 1: nur unbewegliche Creatures (immovable) → Karte nicht spielbar', () => {
  const t = neu(['Cavalry']);
  t.meine[0].counters = { immovable: 1 };
  assert.equal(S.spellPlayCondition(t.gs, 0, t.e), false);
});

test('Teil 1: eine Creature, die ein anderer besitzt (gestohlen) → geht ins Deck ihres BESITZERS', async () => {
  const t = neu([], { gegner: ['Cavalry'] });
  const fremd = t.deren[0];
  fremd.controller = 0;   // Spieler 0 kontrolliert sie, Spieler 1 besitzt sie
  t.e._getCpuTargetResponse = async (ziele) => ziele.map(z => z.id);
  await S.hooks.onPlay(ctxFuer(t.e, t.gs));
  assert.equal(t.gs.players[1].mainDeck.filter(n => n === 'Cavalry').length, 1, 'Deck des Besitzers');
  assert.equal(t.gs.players[0].mainDeck.filter(n => n === 'Cavalry').length, 0);
  assert.deepEqual(t.gs._expeditionen[0].karten, [{ name: 'Cavalry', deck: 1 }]);
});

test('Sonderfall: Expedition wird beim Spielen im Kettenfenster NEGIERT → Creatures bleiben, Deck unverändert, kein Auftrag (echter Sofort-Guss)', async () => {
  const t = neu(['Cavalry']);
  t.gs.players[0].abilityZones[0][0] = ['Fighting'];
  t.e._getCpuTargetResponse = async (ziele) => ziele.map(z => z.id);
  const wirken = () => t.e._castSpellImmediately(0, 0, CARD, { fromZone: 'hand', pool: [CARD], poolIndex: 0, by: 'test', alsZusatzaktion: true, ohneWisdom: true });
  t.e.performKettenfenster = async () => ({ negated: true });
  await wirken();
  assert.ok(t.e.cardInstances.includes(t.meine[0]), 'Creature steht noch');
  assert.equal(t.gs.players[0].mainDeck.length, 4, 'Deck unverändert');
  assert.equal(t.gs._expeditionen, undefined, 'kein Auftrag');
  t.e.performKettenfenster = async () => ({ negated: false });   // Gegenprobe: ohne Negation wirkt sie
  await wirken();
  assert.ok(!t.e.cardInstances.includes(t.meine[0]));
  assert.equal(t.gs._expeditionen.length, 1);
});

test('Zugwechsel: der echte Zugwechsel löst den Auftrag am Ende des nächsten eigenen Zuges aus — nicht am Ende des Zuges, in dem er entstand, und nicht in einem übersprungenen', async () => {
  const t = neu([]);
  t.gs.players[0].mainDeck = ['A', 'B', 'C', 'D', 'E'];
  t.e._createContext = () => ({ promptDamageTarget: ziel() });
  t.e._fireAttackDeclare = async (q, tg, d) => d;
  t.gs._expeditionen = [{ pi: 0, armedOnTurn: 3, heroIdx: 0, heroOwner: 0, n: 2, karten: [{ name: 'Cavalry', deck: 0 }, { name: 'Cavalry', deck: 0 }] }];
  const hp = () => t.gs.players[1].heroes[0].hp;
  t.gs.turn = 3; t.gs.activePlayer = 0;
  await t.e._switchTurnInner();                 // Ende des Zuges, in dem sie entstand
  assert.equal(hp(), 600, 'im selben Zug nicht fällig');
  assert.equal(t.gs._expeditionen.length, 1);
  t.gs.turn = 4; t.gs.activePlayer = 1;
  await t.e._switchTurnInner();                 // Ende des Gegnerzuges
  assert.equal(hp(), 600, 'Gegnerzug: nicht fällig');
  t.gs.turn = 5; t.gs.activePlayer = 0;
  await t.e._switchTurnInner({ uebersprungen: true });   // übersprungener eigener Zug
  assert.equal(hp(), 600, 'übersprungener Zug zählt nicht');
  assert.equal(t.gs._expeditionen.length, 1);
  t.gs.turn = 7; t.gs.activePlayer = 0;          // der übersprungene Zug hat eine eigene Zugnummer (Zugende-Merker je Zugnummer)
  await t.e._switchTurnInner();                 // der echte nächste eigene Zug
  assert.equal(hp(), 500, '2 × 50 Schaden');
  assert.equal(t.gs._expeditionen.length, 0);
});

test('Teil 2 (echte Zielwahl, ohne Test-Ersatz): tot / Frozen / Stunned / Webbed / Blinded → Zielwahl, Schaden und Ziehen laufen durch', async () => {
  for (const zustand of ['tot', 'frozen', 'stunned', 'webbed', 'blinded', 'blinded_hit']) {
    const t = neu([]);
    const h = t.gs.players[0].heroes[0];
    if (zustand === 'tot') h.hp = 0; else h.statuses[zustand] = { appliedTurn: 4 };
    t.e._getCpuTargetResponse = async (ziele) => { const z = ziele.find(x => x.type === 'hero' && x.owner === 1); return z ? [z.id] : []; };
    faellig(t, { n: 2 });
    const hand = t.gs.players[0].hand.length;
    await S.faelligAbarbeiten(t.e);
    assert.equal(t.gs.players[1].heroes[0].hp, 500, zustand + ': 2 × 50 Schaden');
    assert.equal(t.gs.players[0].hand.length, hand + 2, zustand + ': 2 Karten gezogen');
  }
});

test('Blinded gilt nur für das SPIELEN von der Hand, nicht für die Auslösung (canPlayDespiteStatuses nur währenddessen aktiv)', () => {
  const t = neu([]);
  assert.equal(S.canPlayDespiteStatuses(t.gs), false, 'ohne laufende Auslösung: Spielen bleibt gesperrt (wie jede Attack)');
  t.gs._expeditionAusloesung = true;
  assert.equal(S.canPlayDespiteStatuses(t.gs), true);
});

test('Nach der Auslösung bleibt keine Ausnahme zurück (Flag weg, auch bei Fehler im Ablauf)', async () => {
  const t = neu([]);
  t.e._createContext = () => ({ promptDamageTarget: async () => { throw new Error('kaputt'); } });
  faellig(t);
  await S.faelligAbarbeiten(t.e);
  assert.equal(t.gs._expeditionAusloesung, undefined);
});
