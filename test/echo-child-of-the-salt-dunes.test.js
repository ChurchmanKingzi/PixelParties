'use strict';
// Echo, Child of the Salt Dunes (Hero, Salt): Schaden an Echo −40 (min. 0); einmal pro eigenem Zug darf nach einem überlebten Creature-Treffer eine Kopie
// von außerhalb des Spiels als Zusatzaktion beschworen werden (Effekte bis Zugende negiert).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { GameEngine } = require('../cards/effects/_engine');

const CARD = 'Echo, Child of the Salt Dunes';
const karte = (n) => require('../data/cards.json').find(c => c.name === n);

function neu({ turn = 5, activePlayer = 0, volleZonen = false } = {}) {
  const leer = () => [[], [], []];
  const hs = (pre, hp) => [0, 1, 2].map(i => (i < 1 ? { name: `${pre}${i}`, hp, maxHp: hp, atk: 40, baseAtk: 40, statuses: {} } : { name: null, hp: 0 }));
  const gs = { turn, activePlayer, currentPhase: 3, log: [], hoptUsed: {}, areaZones: [[], []], players: [
    { username: 'Ich', socketId: null, hand: [], heroes: hs('I', 600), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [], discardPile: [], deletedPile: [], gold: 0 },
    { username: 'Gegner', socketId: 's1', hand: [], heroes: hs('G', 600), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [], discardPile: [], deletedPile: [], gold: 0 } ] };
  gs.players[0].heroes[0] = { name: CARD, hp: 350, maxHp: 350, atk: 40, baseAtk: 40, statuses: {} };
  gs.players[0].abilityZones[0] = [['Summoning Magic'], ['Summoning Magic'], []];
  gs.players[0].supportZones[0][0] = ['Cavalry'];      // eigene Creature
  gs.players[1].supportZones[0][0] = ['Loyal Rottweiler'];
  if (volleZonen) { gs.players[0].supportZones[0][1] = ['Cannon Tower']; gs.players[0].supportZones[0][2] = ['Cannon Tower']; }
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  e.sync = () => {}; const verzoegert = []; e._delay = async (ms) => { verzoegert.push(ms); };
  e.isPuzzle = true; e._cpuPlayerIdx = 0; e.showTriggeredEffect = async () => {};
  e.performKettenfenster = async () => ({ negated: false });
  e._trackCard(CARD, 0, 'hero', 0); e._trackCard('G0', 1, 'hero', 0);
  const eigene = e._trackCard('Cavalry', 0, 'support', 0, 0); eigene.turnPlayed = 1;
  const feind = e._trackCard('Loyal Rottweiler', 1, 'support', 0, 0); feind.turnPlayed = 1;
  if (volleZonen) { e._trackCard('Cannon Tower', 0, 'support', 0, 1); e._trackCard('Cannon Tower', 0, 'support', 0, 2); }
  const ereignisse = []; e._broadcastEvent = (n, d) => ereignisse.push([n, d]);
  const fragen = []; const wahl = { karte: null };
  e.promptGeneric = async (pi, p) => {
    fragen.push(p);
    if (p.type === 'cardGallery') return wahl.karte === 'nein' ? { cancelled: true } : { cardName: wahl.karte || p.cards[0].name, source: p.cards[0].source };
    if (p.type === 'zonePick') { const z = p.zones[0]; return { owner: z.owner, heroIdx: z.heroIdx, slotIdx: z.slotIdx }; }
    return true;
  };
  const treffer = async (inst, n) => {
    await e.actionDealCreatureDamage({ name: 'Test', owner: 1, heroIdx: 0 }, inst, n, 'creature', { sourceOwner: 1, canBeNegated: true });
    await e._flushDeferredReactionSummons();
  };
  const kopien = (name) => e.cardInstances.filter(c => c.name === name && c.zone === 'support' && c.owner === 0);
  return { e, gs, eigene, feind, fragen, wahl, treffer, kopien, ereignisse, verzoegert };
}

test('Kartendaten: Hero, 350 HP, 40 ATK, Adventurousness/Summoning Magic, Archetyp Salt, PP MBS1', () => {
  const k = karte(CARD);
  assert.equal(k.cardType, 'Hero'); assert.equal(k.hp, 350); assert.equal(k.atk, 40);
  assert.equal(k.startingAbility1, 'Adventurousness'); assert.equal(k.startingAbility2, 'Summoning Magic');
  assert.equal(k.archetype, 'Salt'); assert.equal(k.setID, 'PP MBS1');
  assert.match(k.effect, /^Any damage this Hero takes is reduced by 40\./);
  assert.match(k.effect, /for the rest of the turn\.$/);
});

test('Schaden an Echo: ALLER Schaden −40, mindestens 0', async () => {
  const t = neu();
  const held = t.gs.players[0].heroes[0];
  await t.e.actionDealDamage({ name: 'Test', owner: 1, heroIdx: 0 }, held, 100, 'attack', {});
  assert.equal(held.hp, 350 - 60);
  const hp1 = held.hp;
  await t.e.actionDealDamage({ name: 'Test', owner: 1, heroIdx: 0 }, held, 30, 'destruction_spell', {});
  assert.equal(held.hp, hp1, '30 − 40 → 0 Schaden');
  await t.e.actionDealDamage({ name: 'Test', owner: 1, heroIdx: 0 }, held, 40, 'other', {});
  assert.equal(held.hp, hp1, 'auch Typ „other"');
  // Der Gegnerheld ist nicht betroffen.
  const g = t.gs.players[1].heroes[0];
  await t.e.actionDealDamage({ name: 'Test', owner: 0, heroIdx: 0 }, g, 100, 'attack', {});
  assert.equal(g.hp, 500);
  assert.ok(t.ereignisse.some(([n]) => n === 'play_echo_dampen'), 'Dämpfungs-Animation');
});

test('Überlebter Treffer (eigene Creature, eigener Zug): Kopie von außerhalb, Zusatzaktion, negiert', async () => {
  const t = neu();
  assert.equal(t.kopien('Cavalry').length, 1);
  await t.treffer(t.eigene, 10);
  const alle = t.kopien('Cavalry');
  assert.equal(alle.length, 2, 'eine Kopie dazu');
  const kopie = alle.find(c => c.id !== t.eigene.id);
  assert.notEqual(kopie.zoneSlot, 0);
  assert.equal(kopie.heroIdx, 0, 'mit Echos Held, in seiner Spalte');
  assert.ok(kopie.counters?.negated, 'negiert');
  assert.equal(kopie.counters.buffs?.echo_negated?.expiresAtTurn, t.gs.turn + 1, 'bis zum Ende des Zuges (läuft zu Beginn des Gegnerzuges ab)');
  assert.equal(t.fragen[0].type, 'cardGallery');
  const ev = t.ereignisse.filter(([n]) => n === 'play_echo_summon');
  assert.equal(ev.length, 1);
  assert.equal(ev[0][1].ms, 1300);
  assert.ok(t.verzoegert.includes(800));
});

test('Gegnerische Creature (überlebt, mein Zug): Kopie wird MEINE Creature', async () => {
  const t = neu();
  await t.treffer(t.feind, 10);
  assert.equal(t.kopien('Loyal Rottweiler').length, 1, 'beschworen auf meiner Seite');
});

test('Einmal pro Zug: zweiter überlebter Treffer fragt nicht noch einmal; nächster Zug wieder', async () => {
  const t = neu();
  await t.treffer(t.eigene, 10);
  const n = t.fragen.length;
  await t.treffer(t.eigene, 10);
  assert.equal(t.fragen.length, n, 'keine zweite Abfrage');
  t.gs.turn = 7;
  await t.treffer(t.eigene, 10);
  assert.ok(t.fragen.length > n, 'neuer Zug: wieder möglich');
});

test('„may": Abbruch → keine Kopie und nicht verbraucht', async () => {
  const t = neu(); t.wahl.karte = 'nein';
  await t.treffer(t.eigene, 10);
  assert.equal(t.kopien('Cavalry').length, 1);
  t.wahl.karte = null;
  await t.treffer(t.eigene, 10);
  assert.equal(t.kopien('Cavalry').length, 2, 'der zweite Treffer im selben Zug darf noch');
});

test('Nur im Zug des Kontrolleurs; besiegte Creature löst nichts aus; ohne freie Zone nichts', async () => {
  const gegnerZug = neu({ activePlayer: 1 });
  await gegnerZug.treffer(gegnerZug.eigene, 10);
  assert.equal(gegnerZug.fragen.length, 0, 'Zug des Gegners');
  const tot = neu();
  await tot.treffer(tot.eigene, 9999);
  assert.equal(tot.fragen.length, 0, 'besiegt');
  const voll = neu({ volleZonen: true });
  await voll.treffer(voll.eigene, 10);
  assert.equal(voll.fragen.length, 0, 'keine freie Zone von Echos Spalte');
});

test('Echo gelähmt (Frozen): kein Auslöser', async () => {
  const t = neu();
  t.gs.players[0].heroes[0].statuses = { frozen: true };
  await t.treffer(t.eigene, 10);
  assert.equal(t.fragen.length, 0);
});

test('CPU: wählt die HP-stärkste Kopie und die erste Zone', () => {
  const S = require('../cards/effects/echo-child-of-the-salt-dunes.js');
  const e = { _getCardDB: () => ({ A: { hp: 50 }, B: { hp: 200 } }) };
  assert.deepEqual(S.cpuResponse(e, 'generic', { title: CARD, type: 'cardGallery', cards: [{ name: 'A', source: 'echo' }, { name: 'B', source: 'echo' }] }), { cardName: 'B', source: 'echo' });
  assert.deepEqual(S.cpuResponse(e, 'generic', { title: CARD, type: 'zonePick', zones: [{ owner: 0, heroIdx: 0, slotIdx: 1 }] }), { owner: 0, heroIdx: 0, slotIdx: 1 });
});

// ── Animation (app-fx-100) ──
const wurzel = path.join(__dirname, '..');
const lies = (...p) => fs.readFileSync(path.join(wurzel, ...p), 'utf8');
const fx = lies('public', 'app-fx-100.jsx');

test('app-fx-100: Klänge je Bildzeitpunkt; alle Klänge existieren als Datei', () => {
  const namen = new Set([...fx.matchAll(/\[(?:[A-Z_]+(?: \+ \d+)?|\d+), '([a-z_0-9]+)'/g)].map(m => m[1]));
  for (const n of ['pull_sparkle', 'elem_wind', 'booster_glitter', 'negate']) assert.ok(namen.has(n), `Klang ${n} fehlt`);
  for (const n of namen) assert.ok(fs.existsSync(path.join(wurzel, 'public', 'sounds', n + '.ogg')), `${n}.ogg fehlt`);
});

test('app-fx-100: gebaut, eingebunden, an beide Socket-Ereignisse angeschlossen', () => {
  assert.match(lies('scripts', 'build.js'), /'app-fx-100'/);
  assert.match(lies('public', 'index.html'), /dist\/app-fx-100\.js/);
  const board = lies('public', 'app-board.jsx');
  for (const [ev, fn] of [['play_echo_summon', 'onEchoSummon'], ['play_echo_dampen', 'onEchoDampen']]) {
    assert.match(board, new RegExp(`socket\\.on\\('${ev}', ${fn}\\)`));
    assert.match(board, new RegExp(`socket\\.off\\('${ev}', ${fn}\\)`));
  }
});

test('app-fx-100: Zeiten stimmen mit dem Kartenskript überein', () => {
  const zahl = (re, text) => +text.match(re)[1];
  const skript = lies('cards', 'effects', 'echo-child-of-the-salt-dunes.js');
  assert.equal(zahl(/\bANIM_MS\s*=\s*(\d+)/, skript), zahl(/\bGESAMT_MS\s*=\s*(\d+)/, fx));
  assert.equal(zahl(/\bECHO_NACH_MS\s*=\s*(\d+)/, skript), zahl(/\bECHO_MS\s*=\s*(\d+)/, fx));
});

test('app-fx-100: Pixelart — kein Alpha, keine Drehung, keine Verläufe, keine weichen Schatten', () => {
  assert.equal(/globalAlpha|rotate\(|createLinearGradient|createRadialGradient|shadowBlur|rgba\(/.test(fx), false);
  assert.match(fx, /imageSmoothingEnabled = false/);
  assert.match(fx, /image-rendering:pixelated/);
});
