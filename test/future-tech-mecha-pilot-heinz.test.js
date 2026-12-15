'use strict';
// Future Tech Mecha Pilot Heinz (Ascended Hero, Future Tech): Aufstieg auf einen „Visionary Genius Heinz" gegen das LÖSCHEN dreier verschiedener Ausrüstungen,
// Bonus „Equipment aus Deck oder Ablage auf die Hand", laufender HP-Zuschlag (100 je verschiedener Ausrüstung), Ausrüstungs-Effekte ein zweites Mal — echte Engine.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { GameEngine } = require('../cards/effects/_engine');
const S = require('../cards/effects/future-tech-mecha-pilot-heinz');

const CARD = 'Future Tech Mecha Pilot Heinz';
const BASIS = 'Visionary Genius Heinz';
const karte = (n) => require('../data/cards.json').find(c => c.name === n);
const lies = (p) => fs.readFileSync(path.join(__dirname, '..', p), 'utf8');

function neu({ equips = ['Pocket Catapult', 'Future Tech Gun', 'Future Tech Jetpack'], hand = [CARD], deck = [], ablage = [] } = {}) {
  const leer = () => [[], [], []];
  const hs = (pre, hp) => [0, 1, 2].map(i => (i < 1 ? { name: `${pre}${i}`, hp, maxHp: hp, atk: 40, baseAtk: 40, statuses: {} } : { name: null, hp: 0 }));
  const gs = { turn: 5, activePlayer: 0, currentPhase: 4, log: [], hoptUsed: {}, areaZones: [[], []], players: [
    { username: 'Ich', socketId: null, hand: hand.slice(), heroes: hs('I', 600), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: deck.slice(), discardPile: ablage.slice(), deletedPile: [], gold: 0 },
    { username: 'Gegner', socketId: 's1', hand: [], heroes: hs('G', 600), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [], discardPile: [], deletedPile: [], gold: 0 } ] };
  gs.players[0].heroes[0] = { name: BASIS, hp: 400, maxHp: 400, atk: 30, baseAtk: 30, statuses: {} };
  equips.forEach((n, i) => { gs.players[0].supportZones[0][i] = [n]; });
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  e.sync = () => {}; const verzoegert = []; e._delay = async (ms) => { verzoegert.push(ms); };
  e.isPuzzle = true; e._cpuPlayerIdx = 0; e.showTriggeredEffect = async () => {};
  e.performKettenfenster = async () => ({ negated: false });
  e.executeCardWithChain = async () => ({ negated: false });
  e._trackCard(BASIS, 0, 'hero', 0); e._trackCard('G0', 1, 'hero', 0);
  const insts = equips.map((n, i) => e._trackCard(n, 0, 'support', 0, i));
  const ereignisse = []; e._broadcastEvent = (n, d) => ereignisse.push([n, d]);
  const fragen = []; const wahl = { ids: null, karte: null };
  e.promptEffectTarget = async (pi, ziele, cfg) => {
    fragen.push({ ziele, cfg });
    return wahl.ids ? wahl.ids(ziele) : ziele.slice(0, 3).map(t => t.id);
  };
  e.promptGeneric = async (pi, p) => {
    fragen.push(p);
    if (p.type === 'cardGallery') return { cardName: wahl.karte || p.cards[0].name, source: wahl.karte ? (p.cards.find(c => c.name === wahl.karte)?.source) : p.cards[0].source };
    return true;
  };
  return { e, gs, insts, fragen, wahl, ereignisse, verzoegert, held: gs.players[0].heroes[0] };
}

const gelöscht = (t) => t.gs.players[0].deletedPile.slice();

test('Kartendaten: Ascended Hero, 600 HP, 200 ATK, Future Tech, PP MBS1, Bonus über zwei Zeilen', () => {
  const k = karte(CARD);
  assert.equal(k.cardType, 'Ascended Hero'); assert.equal(k.hp, 600); assert.equal(k.atk, 200);
  assert.equal(k.archetype, 'Future Tech'); assert.equal(k.setID, 'PP MBS1');
  assert.match(k.effect, /^You must play this Hero from your hand on top of a "Visionary Genius Heinz" you control by deleting three different Equipment Artifacts from its Support Zones\./);
  assert.match(k.effect, /for every different Artifact equipped to it\./);
  assert.match(k.effect, /trigger a second time\.$/);
  assert.equal(k.startingAbility1, 'Add an Equipment Artifact \nfrom your deck or discard pile to your hand');
  const de = require('../data/i18n/de-cards.json')[CARD];
  assert.ok(de && de.name && de.effect && de.startingAbility1.includes('\n'), 'deutsche Fassung samt zweizeiligem Bonus');
  const eng = new GameEngine({ gameState: { players: [] } }, null, () => {});
  assert.ok(eng.getAscendedFormsFor(BASIS).includes(CARD), 'Formlinie: Basis ist Visionary Genius Heinz');
});

test('Bedingung: 3 VERSCHIEDENE Ausrüstungen am Visionary Genius Heinz', () => {
  const ok = neu();
  assert.equal(S.ascensionCondition(ok.gs, 0, 0, ok.e, 0), true);
  const zwei = neu({ equips: ['Pocket Catapult', 'Future Tech Gun'] });
  assert.equal(S.ascensionCondition(zwei.gs, 0, 0, zwei.e, 0), false, 'nur 2');
  const gleich = neu({ equips: ['Pocket Catapult', 'Pocket Catapult', 'Pocket Catapult'] });
  assert.equal(S.ascensionCondition(gleich.gs, 0, 0, gleich.e, 0), false, 'dreimal derselbe Name zählt einmal');
  const kein = neu(); kein.gs.players[0].heroes[0].name = 'Alex, Trainer of Heroes';
  assert.equal(S.ascensionCondition(kein.gs, 0, 0, kein.e, 0), false, 'falsche Basis');
  assert.equal(S.ascensionConditionLive, true);
});

test('Aufstieg: Auswahl abbrechbar, drei Ausrüstungen werden GELÖSCHT, Held steigt auf (HP +200 Aufstieg, +100 je verbliebener Ausrüstung)', async () => {
  const t = neu({ equips: ['Pocket Catapult', 'Future Tech Gun', 'Future Tech Jetpack', 'Future Tech Bazooka'] });
  t.wahl.ids = (z) => z.filter(x => x.cardName !== 'Future Tech Bazooka').map(x => x.id);   // das Bazooka bleibt liegen
  const r = await t.e.performAscension(0, 0, CARD, 0, {});
  assert.equal(r.success, true);
  assert.equal(t.held.name, CARD);
  assert.deepEqual(gelöscht(t).sort(), ['Future Tech Gun', 'Future Tech Jetpack', 'Pocket Catapult'], 'Deleted Pile, nicht Ablage');
  assert.deepEqual(t.gs.players[0].discardPile, []);
  assert.equal(t.fragen[0].cfg.maxTotal, 3); assert.equal(t.fragen[0].cfg.minRequired, 3); assert.equal(t.fragen[0].cfg.cancellable, true);
  assert.equal(t.fragen[0].cfg.geheimeWahl, true);
  assert.ok(t.ereignisse.filter(([n, d]) => n === 'play_pile_transfer' && d.to === 'deleted').length === 3, 'drei sichtbare Flüge in den Deleted Pile');
  // 400 → 600 Aufstieg, dazu 100 für das eine verbliebene Bazooka
  assert.equal(t.held.maxHp, 700); assert.equal(t.held.hp, 700); assert.equal(t.held._heinzHp, 100);
});

test('Gleiche Namen in der Auswahl: es wird neu gefragt, danach abgebrochen = nichts geschieht', async () => {
  const t = neu({ equips: ['Pocket Catapult', 'Pocket Catapult', 'Future Tech Gun', 'Future Tech Jetpack'] });
  let n = 0;
  t.wahl.ids = (z) => (n++ === 0 ? z.slice(0, 3).map(x => x.id) : null);
  // erste Wahl = zwei Pocket Catapult + Gun (ungültig), zweite = Abbruch (null)
  const r = await t.e.performAscension(0, 0, CARD, 0, {});
  assert.equal(r.success, false, 'Abbruch: nichts bezahlt');
  assert.equal(t.fragen.length, 2, 'zweite Frage nach ungültiger Wahl');
  assert.match(t.fragen[1].cfg.description, /DIFFERENT/);
  assert.equal(t.held.name, BASIS);
  assert.deepEqual(gelöscht(t), []);
  assert.deepEqual(t.gs.players[0].hand, [CARD], 'Karte bleibt auf der Hand');
});

test('Ohne 3 verschiedene Ausrüstungen: kein Aufstieg, Karte bleibt auf der Hand', async () => {
  const t = neu({ equips: ['Pocket Catapult', 'Future Tech Gun'] });
  const r = await t.e.performAscension(0, 0, CARD, 0, {});
  assert.equal(r.success, false);
  assert.deepEqual(t.gs.players[0].hand, [CARD]);
  assert.equal(t.fragen.length, 0);
});

test('Laufender HP-Zuschlag: +100 je verschiedener Ausrüstung, Verlust senkt max UND aktuelle HP (nie unter 1)', async () => {
  const t = neu({ equips: ['Pocket Catapult', 'Future Tech Gun', 'Future Tech Jetpack'] });
  t.wahl.ids = (z) => z.map(x => x.id);
  await t.e.performAscension(0, 0, CARD, 0, {});
  assert.equal(t.held._heinzHp, 0, 'alle drei gelöscht');
  assert.equal(t.held.maxHp, 600);
  // Zwei Ausrüstungen kommen dazu — das Brett ändert sich, der Hook gleicht ab.
  const kopf = t.e._trackCard('Future Tech Bazooka', 0, 'support', 0, 0); t.gs.players[0].supportZones[0][0] = ['Future Tech Bazooka'];
  const fist = t.e._trackCard('Future Tech Fists', 0, 'support', 0, 1); t.gs.players[0].supportZones[0][1] = ['Future Tech Fists'];
  const ctx = (o) => ({ _engine: t.e, cardOwner: 0, cardHeroOwner: 0, cardHeroIdx: 0, attachedHero: t.held, ...o });
  S.hooks.onCardEnterZone(ctx({ toZone: 'support', toHeroIdx: 0 }));
  assert.equal(t.held._heinzHp, 200); assert.equal(t.held.maxHp, 800); assert.equal(t.held.hp, 800);
  assert.ok(t.ereignisse.some(([n, d]) => n === 'play_heinz_boost' && d.delta === 200 && d.owner === 0 && d.heroIdx === 0), 'Aufwertungs-Animation');
  // Schaden, dann geht eine Ausrüstung verloren: max −100, aktuelle −100.
  t.held.hp = 500;
  const ev0 = t.ereignisse.length;
  t.gs.players[0].supportZones[0][0] = [];
  kopf.zone = 'discard';
  S.hooks.onEquipLost(ctx({ fromZone: 'support', leavingCard: kopf }));
  assert.equal(t.held._heinzHp, 100); assert.equal(t.held.maxHp, 700); assert.equal(t.held.hp, 400);
  assert.ok(t.ereignisse.slice(ev0).some(([n, d]) => n === 'play_heinz_boost' && d.delta === -100), 'Abwertungs-Animation');
  // Gleiche Namen zählen einmal.
  t.e._trackCard('Future Tech Fists', 0, 'support', 0, 2); t.gs.players[0].supportZones[0][2] = ['Future Tech Fists'];
  S.hooks.onCardEnterZone(ctx({ toZone: 'support', toHeroIdx: 0 }));
  assert.equal(t.held._heinzHp, 100, 'zweite Kopie derselben Ausrüstung ändert nichts');
  // Ein anderer Held (Basisform) bekommt keinen Zuschlag.
  const fremd = neu(); S.hooks.onCardEnterZone({ _engine: fremd.e, cardOwner: 0, cardHeroOwner: 0, cardHeroIdx: 0, attachedHero: fremd.held, toZone: 'support' });
  assert.equal(fremd.held._heinzHp, undefined);
});

test('Echter Engine-Weg: Ausrüstung geht in die Ablage → der Hook gleicht den HP-Zuschlag selbst ab', async () => {
  const t = neu({ equips: ['Pocket Catapult', 'Future Tech Gun', 'Future Tech Jetpack', 'Future Tech Bazooka'] });
  t.wahl.ids = (z) => z.filter(x => x.cardName !== 'Future Tech Bazooka').map(x => x.id);
  await t.e.performAscension(0, 0, CARD, 0, {});
  assert.equal(t.held._heinzHp, 100); assert.equal(t.held.maxHp, 700);
  t.held.hp = 650;
  const bazooka = t.e.cardInstances.find(c => c.name === 'Future Tech Bazooka' && c.zone === 'support');
  await t.e.sendBoardCardToDiscard(bazooka, { source: 'Test' });
  assert.equal(t.held._heinzHp, 0, 'der Hook hat abgeglichen');
  assert.equal(t.held.maxHp, 600); assert.equal(t.held.hp, 550);
});

test('Ascension Bonus: Equipment aus Deck ODER Ablage (Galerie mit Herkunft), Deck wird gemischt', async () => {
  const t = neu({ equips: ['Pocket Catapult', 'Future Tech Gun', 'Future Tech Jetpack'], deck: ['Cavalry', 'Future Tech Bazooka', 'Future Tech Battery', 'Pocket Catapult'], ablage: ['Future Tech Fists', 'Future Tech Lamp'] });
  t.wahl.ids = (z) => z.map(x => x.id);
  t.wahl.karte = 'Future Tech Fists';
  let gemischt = 0; t.e.shuffleDeck = () => { gemischt++; };
  await t.e.performAscension(0, 0, CARD, 0, {});
  const gal = t.fragen.find(f => f.type === 'cardGallery');
  assert.ok(gal, 'Bonus-Galerie');
  assert.deepEqual(gal.cards.map(c => `${c.source}:${c.name}`).sort(), ['deck:Future Tech Bazooka', 'deck:Pocket Catapult', 'discard:Future Tech Fists'], 'nur Equipment; Cavalry/Battery/Lamp fehlen');
  assert.equal(gal.cancellable, false);
  assert.ok(t.gs.players[0].hand.includes('Future Tech Fists'), 'Karte auf der Hand');
  assert.ok(!t.gs.players[0].discardPile.includes('Future Tech Fists'));
  // Aus dem Deck: Karte kommt aus dem Deck.
  const t2 = neu({ equips: ['Pocket Catapult', 'Future Tech Gun', 'Future Tech Jetpack'], deck: ['Future Tech Bazooka'], ablage: [] });
  t2.wahl.ids = (z) => z.map(x => x.id);
  await t2.e.performAscension(0, 0, CARD, 0, {});
  assert.deepEqual(t2.gs.players[0].hand, ['Future Tech Bazooka']);
  assert.deepEqual(t2.gs.players[0].mainDeck, []);
});

test('Ascension Bonus ohne Equipment in Deck/Ablage: nichts geschieht', async () => {
  const t = neu({ deck: ['Cavalry'], ablage: ['Future Tech Lamp'] });
  t.wahl.ids = (z) => z.map(x => x.id);
  await t.e.performAscension(0, 0, CARD, 0, {});
  assert.equal(t.held.name, CARD);
  assert.equal(t.fragen.filter(f => f.type === 'cardGallery').length, 0);
});

test('Zweiter Lauf: derselbe Ausrüstungs-Effekt noch einmal (ctx.zweitesMal), mit Übertaktungs-Animation', async () => {
  const t = neu({ equips: ['Pocket Catapult'] });
  t.held.name = CARD;
  const inst = t.insts[0];
  let aufrufe = 0, zweitesMal = null;
  const script = { onEquipEffect: async (ctx) => { aufrufe++; zweitesMal = ctx.zweitesMal; return true; } };
  const ok = await S.zweiterEquipLauf({ engine: t.e, pi: 0, hero: t.held, heroIdx: 0, brett: 0, inst, script });
  assert.equal(ok, true);
  assert.equal(aufrufe, 1); assert.equal(zweitesMal, true);
  const ev = t.ereignisse.filter(([n]) => n === 'play_heinz_overdrive');
  assert.equal(ev.length, 1);
  assert.deepEqual(ev[0][1].to, { owner: 0, heroIdx: 0, zoneSlot: 0 });
  assert.equal(ev[0][1].ms, 650);
  assert.ok(t.verzoegert.includes(650));
});

test('Zweiter Lauf entfällt: andere Form, tot, negiert, Ausrüstung weg', async () => {
  const lauf = async (aend) => {
    const t = neu({ equips: ['Pocket Catapult'] });
    t.held.name = CARD;
    aend(t);
    let n = 0;
    const ok = await S.zweiterEquipLauf({ engine: t.e, pi: 0, hero: t.held, heroIdx: 0, brett: 0, inst: t.insts[0], script: { onEquipEffect: async () => { n++; return true; } } });
    return { ok, n };
  };
  assert.deepEqual(await lauf((t) => { t.held.name = BASIS; }), { ok: false, n: 0 }, 'Basisform verdoppelt nichts');
  assert.deepEqual(await lauf((t) => { t.held.hp = 0; }), { ok: false, n: 0 });
  assert.deepEqual(await lauf((t) => { t.held.statuses.negated = { turns: 1 }; }), { ok: false, n: 0 });
  assert.deepEqual(await lauf((t) => { t.insts[0].zone = 'discard'; }), { ok: false, n: 0 });
});

test('Puzzle-Beginn: Heinz mit Ausrüstungen bekommt den HP-Zuschlag sofort (`puzzleAufbau`, vom Server aufgerufen)', () => {
  const t = neu({ equips: ['Pocket Catapult', 'Future Tech Gun', 'Pocket Catapult'] });
  t.held.name = CARD; t.held.hp = 600; t.held.maxHp = 600;
  assert.equal(typeof S.puzzleAufbau, 'function');
  S.puzzleAufbau(t.e, 0, 0);
  assert.equal(t.held._heinzHp, 200, '2 verschiedene Ausrüstungen');
  assert.equal(t.held.maxHp, 800); assert.equal(t.held.hp, 800);
  S.puzzleAufbau(t.e, 0, 0);                                                   // idempotent
  assert.equal(t.held.maxHp, 800);
  const src = lies('server.js');
  assert.match(src, /puzzleAufbau\(room\.engine, pi, hi\)/, 'Server ruft den Vertrag nach dem Puzzle-Aufbau');
  assert.ok(src.indexOf('puzzleAufbau(room.engine') > src.indexOf('room.engine.init();'));
});

test('Server ruft den zweiten Lauf nur nach einem vollzogenen ersten Lauf (Abbruch = keine Verdopplung)', () => {
  const src = lies('server.js');
  const i = src.indexOf('async function doActivateEquipEffect');
  const kern = src.slice(i, src.indexOf('async function', i + 20));
  assert.match(kern, /if \(resolved !== false\) \{[\s\S]*?zweiterEquipLauf\(\{ engine: room\.engine, pi, hero, heroIdx, brett: _brett, inst, script \}\)[\s\S]*?\} else \{/);
  // Pocket Catapult und Potion Launcher sind Klick-Effekte (`equipEffect`) und damit genau die Fälle des Kartentextes.
  assert.equal(require('../cards/effects/pocket-catapult').equipEffect, true);
  assert.equal(require('../cards/effects/future-tech-potion-launcher').equipEffect, true);
});

test('CPU: Preis = drei Ausrüstungen mit verschiedenen Namen; Bonus = teuerste Ausrüstung', () => {
  const e = neu().e;
  const ziele = [
    { id: 'a', cardName: 'Pocket Catapult' }, { id: 'b', cardName: 'Pocket Catapult' }, { id: 'c', cardName: 'Future Tech Gun' },
    { id: 'd', cardName: 'Future Tech Jetpack', ineligible: true }, { id: 'f', cardName: 'Future Tech Fists' }];
  assert.deepEqual(S.cpuResponse(e, 'effectTarget', { config: { _heinzKosten: true }, validTargets: ziele }), ['a', 'c', 'f']);
  const bonus = S.cpuResponse(e, 'generic', { type: 'cardGallery', title: CARD, cards: [{ name: 'Pocket Catapult', source: 'deck' }, { name: 'Future Tech Fists', source: 'discard' }] });
  assert.deepEqual(bonus, { cardName: 'Future Tech Fists', source: 'discard' });
  assert.equal(S.cpuResponse(e, 'effectTarget', { config: {}, validTargets: ziele }), undefined);
});

test('Animation app-fx-101: Klänge vorhanden, Anbindung, Zeiten wie im Server, Pixelart-Regeln', () => {
  const fx = lies('public/app-fx-101.jsx');
  const skript = lies('cards/effects/future-tech-mecha-pilot-heinz.js');
  for (const m of fx.matchAll(/'((?:ability_activate|elem_lightning|buff|debuff))'/g)) assert.ok(fs.existsSync(path.join(__dirname, '..', 'public', 'sounds', m[1] + '.ogg')), m[1]);
  assert.equal(Number(/const OVERDRIVE_MS = (\d+)/.exec(fx)[1]), Number(/const ANIM_MS = (\d+)/.exec(skript)[1]), 'Server und Client warten gleich lang');
  assert.match(lies('scripts/build.js'), /'app-fx-101'/);
  assert.match(lies('public/index.html'), /\/dist\/app-fx-101\.js/);
  const board = lies('public/app-board.jsx');
  for (const ev of ['play_heinz_overdrive', 'play_heinz_boost']) {
    assert.match(board, new RegExp(`socket\\.on\\('${ev}'`)); assert.match(board, new RegExp(`socket\\.off\\('${ev}'`));
  }
  const code = fx.replace(/^\s*\/\/.*$/gm, '');
  assert.ok(!/rotate\(|\.rotate|createLinearGradient|createRadialGradient|globalAlpha|shadowBlur|filter\s*=|blur\(/.test(code), 'keine Drehung, Verläufe, Alpha, Weichzeichner');
  assert.ok(!/rgba\(|hsl\(/.test(code), 'nur Palettenfarben');
});
