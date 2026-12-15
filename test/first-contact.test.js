'use strict';
// First Contact (Spell, Magic Arts Lv1, Reaction) — Reaktion auf die EIGENE Beschwörung einer Kreatur, von der man im Spiel noch keine Kopie beschworen hat. Echte Engine: Karten-/Skriptdaten,
// Zähler „Kopien im Spiel" samt Fenster, Fenster-Bedingung (eigene Beschwörung, erste Kopie, erster Zug, eigener Zug, Kopie auf der Hand), 3/2/1 Kopien nach Level, Zusatzaktionen, danach Gegner-Aktion und Zugende.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { GameEngine } = require('../cards/effects/_engine');
const S = require('../cards/effects/first-contact');

const CARD = 'First Contact';
const KREATUR = 'Burning Skeleton';   // Level 1, Summoning Magic, ohne On-Summon-Effekt
const raw = require('../data/cards.json');
const alle = () => (raw.cards || raw);
const karte = (n) => alle().find(c => c.name === n);
const lies = (p) => fs.readFileSync(path.join(__dirname, '..', p), 'utf8');

function neu({ turn = 5, hand = [CARD, KREATUR, KREATUR, KREATUR] } = {}) {
  const leer = () => [[], [], []];
  const held = (n, hp) => ({ name: n, hp, maxHp: hp, atk: 40, baseAtk: 40, statuses: {} });
  const gs = { turn, activePlayer: 0, currentPhase: 3, log: [], hoptUsed: {}, areaZones: [[], []], players: [
    { username: 'Ich', socketId: 's0', hand: [...hand], heroes: [held('I0', 600), { name: null, hp: 0 }, { name: null, hp: 0 }],
      abilityZones: [[['Summoning Magic', 'Summoning Magic', 'Summoning Magic'], [], []], leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [], discardPile: [], deletedPile: [], gold: 0 },
    { username: 'Gegner', socketId: 's1', hand: [], heroes: [held('G0', 600), { name: null, hp: 0 }, { name: null, hp: 0 }],
      abilityZones: [[[], [], []], leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [], discardPile: [], deletedPile: [], gold: 0 } ] };
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  e.sync = () => {}; e._delay = async () => {}; e.isPuzzle = true; e.showTriggeredEffect = async () => {};
  e.performKettenfenster = async () => ({ negated: false });
  e.promptGeneric = async () => ({ cancelled: true });
  const ereignisse = []; e._broadcastEvent = (n, d) => ereignisse.push([n, d]);
  e._trackCard('I0', 0, 'hero', 0); e._trackCard('G0', 1, 'hero', 0);
  return { e, gs, ereignisse };
}
/** Beschwört `name` für `pi` über den Hook (wie die Engine); gibt Instanz und das gefeuerte Fenster zurück. */
async function beschwoere(t, pi, name, slot = 0) {
  const inst = t.e._trackCard(name, pi, 'support', 0, slot);
  t.gs.players[pi].supportZones[0][slot] = [name];
  const fenster = [];
  const orig = t.e.runHooks.bind(t.e);
  t.e.runHooks = async (h, c) => { if (h === 'onCreatureSummoned') fenster.push({ ...c, _fenster: t.e._summonWindow }); return orig(h, c); };
  await t.e.runHooks('onCardEnterZone', { _engine: t.e, enteringCard: inst, toZone: 'support', toHeroIdx: 0, cardOwner: pi });
  t.e.runHooks = orig;
  return { inst, fenster: fenster[0] };
}
/** Antwortet auf die Bestätigung mit „Ja" und auf die Zonenwahl mit der ersten angebotenen Zone. */
const jaUndErsteZone = (log) => async (_pi, d) => {
  log?.push(d.type);
  if (d.type === 'zonePick') return { heroIdx: d.zones[0].heroIdx, slotIdx: d.zones[0].slotIdx, owner: d.zones[0].owner };
  return { confirmed: true, cancelled: false };
};
const kette = (f) => ({ hookName: 'onCreatureSummoned', hookCtx: f });

test('Kartendaten: Text, Magic Arts Lv1 Reaction, Kartenbild, Deutsch', () => {
  const k = karte(CARD);
  assert.equal(k.cardType, 'Spell'); assert.equal(k.subtype, 'Reaction'); assert.equal(k.spellSchool1, 'Magic Arts'); assert.equal(k.level, 1);
  assert.match(k.effect, /^Play this card immediately when you summon a Creature which you have not summoned any copies of yet this game\./);
  assert.ok(fs.existsSync(path.join(__dirname, '..', 'data/card-art/native/First_Contact.png')));
  assert.equal(require('../data/card-art/index.json')[CARD].id, 'First_Contact');
  assert.ok(require('../data/i18n/de-cards.json')[CARD].effect);
});

test('Zähler: Fenster meldet die Kopien VOR dieser Beschwörung, je Spieler und Basisname', async () => {
  const t = neu();
  const a = await beschwoere(t, 0, KREATUR, 0);
  assert.equal(a.fenster.vorherKopien, 0); assert.equal(a.fenster._fenster.vorherKopien, 0);
  const b = await beschwoere(t, 0, KREATUR, 1);
  assert.equal(b.fenster.vorherKopien, 1, 'zweite Kopie');
  const c = await beschwoere(t, 1, KREATUR, 2);
  assert.equal(c.fenster.vorherKopien, 0, 'der Gegner zählt für sich');
  const d = await beschwoere(t, 0, 'Pawn of Kings [B]', 2);
  const e2 = await beschwoere(t, 0, 'Pawn of Kings [W]', 0);
  assert.equal(d.fenster.vorherKopien, 0); assert.equal(e2.fenster.vorherKopien, 1, '[B]/[W] sind derselbe Name');
});

test('Zähler: Umsetzen (_isMove) zählt nicht als Beschwörung', async () => {
  const t = neu();
  const inst = t.e._trackCard(KREATUR, 0, 'support', 0, 0);
  await t.e.runHooks('onCardEnterZone', { _engine: t.e, enteringCard: inst, toZone: 'support', toHeroIdx: 0, cardOwner: 0, _isMove: true });
  assert.ok(!t.gs.players[0]._beschworenNamen?.[KREATUR]);
});

test('Bedingung: eigene Beschwörung, erste Kopie, eigener Zug, nicht im ersten Zug, Kopie auf der Hand', async () => {
  const t = neu();
  const g = await beschwoere(t, 0, KREATUR);
  assert.equal(S.reactionCondition(t.gs, 0, t.e, kette(g.fenster)), true, 'Grundfall');
  assert.equal(S.reactionCondition(t.gs, 1, t.e, kette(g.fenster)), false, 'der Gegner reagiert nicht auf MEINE Beschwörung');
  assert.equal(S.reactionCondition(t.gs, 0, t.e, { hookName: 'onCardPlayed', hookCtx: g.fenster }), false);
  const zweite = await beschwoere(t, 0, KREATUR, 1);
  assert.equal(S.reactionCondition(t.gs, 0, t.e, kette(zweite.fenster)), false, 'schon eine Kopie beschworen');

  const t1 = neu({ turn: 1 }); t1.e.isPuzzle = false;
  const e1 = await beschwoere(t1, 0, KREATUR);
  assert.equal(S.reactionCondition(t1.gs, 0, t1.e, kette(e1.fenster)), false, 'erster eigener Zug');
  const tp = neu({ turn: 1 }); tp.e.isPuzzle = true;
  const ep = await beschwoere(tp, 0, KREATUR);
  assert.equal(S.reactionCondition(tp.gs, 0, tp.e, kette(ep.fenster)), true, 'Puzzle: Sperre des ersten Zuges aufgehoben');
  const t2 = neu({ turn: 2 }); t2.gs.activePlayer = 1;   // Zug 2 gehört dem Gegner: für Spieler 0 kein eigener Zug
  const e2 = await beschwoere(t2, 0, KREATUR);
  assert.equal(S.reactionCondition(t2.gs, 0, t2.e, kette(e2.fenster)), false, 'Gegnerzug');
  const t3 = neu({ turn: 3 });
  const e3 = await beschwoere(t3, 0, KREATUR);
  assert.equal(S.reactionCondition(t3.gs, 0, t3.e, kette(e3.fenster)), true, 'zweiter eigener Zug (Zug 3)');
  const t4 = neu({ hand: [CARD] });
  const e4 = await beschwoere(t4, 0, KREATUR);
  assert.equal(S.reactionCondition(t4.gs, 0, t4.e, kette(e4.fenster)), false, 'keine Kopie auf der Hand');
});

test('Kopien nach Level: 3 / 2 / 1', () => {
  const f = S._test.kopienFuerLevel;
  assert.deepEqual([0, 1, 2, 3, 4, 9].map(f), [3, 3, 2, 1, 1, 1]);
});

test('Auflösung: bis zu 3 Kopien als Zusatzaktionen, danach Gegner-Aktion und Zugende (nach der Kette)', async () => {
  const t = neu();
  const g = await beschwoere(t, 0, KREATUR);
  t.e._summonWindow = g.fenster._fenster;
  t.gs.players[0].hand = [CARD, KREATUR, KREATUR, KREATUR];   // drei Kopien auf der Hand (die erste steht schon auf dem Brett)
  // ein zweiter Held mit Summoning Magic, damit alle drei Kopien Platz haben (ein Held hat nur drei Support Zones)
  t.gs.players[0].heroes[1] = { name: 'I1', hp: 600, maxHp: 600, atk: 40, baseAtk: 40, statuses: {} };
  t.gs.players[0].abilityZones[1] = [['Summoning Magic', 'Summoning Magic', 'Summoning Magic'], [], []];
  t.e._trackCard('I1', 0, 'hero', 1);
  t.gs.players[0].heroesActedThisTurn = [0];   // die auslösende Beschwörung war die Hauptaktion des Helden
  t.e.promptGeneric = jaUndErsteZone();
  const ok = await S.resolve(t.e, 0, null, null, [{ casterOwner: 0, casterHeroIdx: 0 }], 0);
  assert.equal(ok, true);
  const brett = t.e.cardInstances.filter(c => c.name === KREATUR && c.zone === 'support' && c.owner === 0);
  assert.equal(brett.length, 4, 'die ausgelöste Kreatur + 3 Kopien');
  assert.equal(t.gs.players[0].hand.filter(n => n === KREATUR).length, 0);
  assert.equal(t.gs.players[0]._beschworenNamen[KREATUR], 4);
  assert.equal(t.e._postChainActions.length, 2, 'Gegner-Aktion und Zugende warten auf das Ende der Kette');

  const aufrufe = [];
  t.e.performImmediateActionAnyHero = async (o, cfg) => { aufrufe.push(['aktion', o, cfg.title, cfg.cancellable]); return { played: false }; };
  t.e.advanceToPhase = async (pi, ph, opts) => { aufrufe.push(['phase', pi, ph, opts?.turnEndSource?.name]); return true; };
  await t.e._runPostChainActions();
  assert.deepEqual(aufrufe, [['aktion', 1, CARD, true], ['phase', 0, 5, CARD]]);
});

test('Auflösung: Level 2 → höchstens 2 Kopien, „None" bricht ab, der Nachteil greift trotzdem', async () => {
  const lv2 = alle().find(c => c.cardType === 'Creature' && c.level === 2 && c.hp && c.spellSchool1 === 'Summoning Magic' && !/[Ss]ummon/.test(c.effect || '')).name;
  const t = neu({ hand: [CARD, lv2, lv2, lv2] });
  const g = await beschwoere(t, 0, lv2);
  t.e._summonWindow = g.fenster._fenster;
  const fragen = [];
  t.e.promptGeneric = jaUndErsteZone(fragen);
  await S.resolve(t.e, 0, null, null, [{ casterOwner: 0, casterHeroIdx: 0 }], 0);
  assert.equal(t.e.cardInstances.filter(c => c.name === lv2 && c.zone === 'support').length, 3, 'Auslöser + 2 Kopien');
  assert.equal(fragen.filter(x => x === 'confirm').length, 2, 'zwei Rückfragen, keine dritte');

  const t2 = neu(); const g2 = await beschwoere(t2, 0, KREATUR);
  t2.e._summonWindow = g2.fenster._fenster;
  t2.e.promptGeneric = async () => ({ cancelled: true });
  await S.resolve(t2.e, 0, null, null, [{ casterOwner: 0, casterHeroIdx: 0 }], 0);
  assert.equal(t2.e.cardInstances.filter(c => c.name === KREATUR && c.zone === 'support').length, 1, 'keine Kopie');
  assert.equal(t2.e._postChainActions.length, 2, 'Gegner-Aktion und Zugende bleiben (ohne Kopie keine weiteren Schritte)');
});

test('Zugende gilt nur dem Zug der Karte', async () => {
  const t = neu();
  const g = await beschwoere(t, 0, KREATUR);
  t.e._summonWindow = g.fenster._fenster;
  t.e.promptGeneric = async () => ({ cancelled: true });
  await S.resolve(t.e, 0, null, null, [{ casterOwner: 0, casterHeroIdx: 0 }], 0);
  t.gs.turn += 1; t.gs.activePlayer = 1;   // der Zug ist anderweitig schon zu Ende
  const aufrufe = [];
  t.e.performImmediateActionAnyHero = async () => { aufrufe.push('aktion'); return { played: false }; };
  t.e.advanceToPhase = async () => { aufrufe.push('phase'); return true; };
  await t.e._runPostChainActions();
  assert.ok(!aufrufe.includes('phase'));
});

test('Bild: Portal öffnet neben der Kreatur, je Kopie ein Strom in die gewählte Zone, danach schließt es', async () => {
  const t = neu();
  const g = await beschwoere(t, 0, KREATUR);
  t.e._summonWindow = g.fenster._fenster;
  t.gs.players[0].hand = [CARD, KREATUR, KREATUR];
  t.gs.players[0].heroesActedThisTurn = [0];
  t.e.promptGeneric = jaUndErsteZone();
  await S.resolve(t.e, 0, null, null, [{ casterOwner: 0, casterHeroIdx: 0 }], 0);
  const fc = t.ereignisse.filter(x => x[0] === 'play_first_contact').map(x => x[1]);
  assert.deepEqual(fc.map(x => x.phase), ['open', 'copy', 'copy', 'close']);
  assert.deepEqual(fc[0].zone, { owner: 0, heroIdx: 0, zoneSlot: 0 }, 'Portal neben der ursprünglich beschworenen Kreatur');
  for (const c of [fc[1], fc[2]]) { assert.equal(c.cardName, KREATUR); assert.equal(c.zone.owner, 0); assert.ok(c.zone.zoneSlot >= 1); }
  assert.notEqual(fc[1].zone.zoneSlot, fc[2].zone.zoneSlot, 'jede Kopie in ihre eigene Zone');
});

test('Bild: lehnt der Spieler die erste Kopie ab, öffnet sich kein Portal', async () => {
  const t = neu();
  const g = await beschwoere(t, 0, KREATUR);
  t.e._summonWindow = g.fenster._fenster;
  t.e.promptGeneric = async () => ({ cancelled: true });
  await S.resolve(t.e, 0, null, null, [{ casterOwner: 0, casterHeroIdx: 0 }], 0);
  assert.equal(t.ereignisse.filter(x => x[0] === 'play_first_contact').length, 0);
});

test('Bild: Zeiten deckeln sich mit dem Client, Verdrahtung (Bundle, index.html, Board, Klänge, Teile aus app-fx-104)', () => {
  const fx = lies('public/app-fx-106.jsx'), fx104 = lies('public/app-fx-104.jsx');
  assert.match(fx, new RegExp(`EMERGE_MS = 160, FLUG_MS = 360, LAND_MS = EMERGE_MS \\+ FLUG_MS`));
  assert.equal(S._test.LANDUNG_MS, 160 + 360);
  assert.match(fx104, /RISS_MS = 520/); assert.equal(S._test.RISS_MS, 520);
  assert.match(fx104, /ZU_MS = 320/); assert.equal(S._test.ZU_MS, 320);
  assert.match(fx104, /root\.ppFx104Teile = \{/);
  assert.match(lies('scripts/build.js'), /'app-fx-106'/);
  assert.match(lies('public/index.html'), /\/dist\/app-fx-106\.js/);
  const board = lies('public/app-board.jsx');
  assert.match(board, /socket\.on\('play_first_contact', onFirstContact\)/);
  assert.match(board, /socket\.off\('play_first_contact', onFirstContact\)/);
  for (const n of ['elem_dark', 'pull_crack', 'summon', 'heavy_impact', 'pull_shatter']) {
    assert.match(fx + fx104, new RegExp(`'${n}'`));
    assert.ok(fs.existsSync(path.join(__dirname, '..', 'public/sounds', n + '.ogg')), n);
  }
  assert.doesNotMatch(fx, /rotate\(|box-shadow|filter:|globalAlpha/);
});
