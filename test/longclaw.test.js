'use strict';
// Longclaw (PP MSTR, Creature/Normal, Summoning Magic Lv1, 50 HP): „The effects of your Thieving Abilities steal double the amount of Gold." Mehrere skalieren multiplikativ.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { GameEngine } = require('../cards/effects/_engine');
const { loadCardEffect } = require('../cards/effects/_loader');

const CARD = 'Longclaw';
const ALLE = require('../data/cards.json');
const root = path.join(__dirname, '..');

function neu(gegnerGold = 100) {
  const leer = () => [[], [], []];
  const held = (n) => ({ name: n, hp: 400, maxHp: 400, atk: 40, statuses: {} });
  const gs = { turn: 5, activePlayer: 0, currentPhase: 3, log: [], hoptUsed: {}, areaZones: [[], []], players: [
    { username: 'Ich', socketId: 's1', hand: [], mainDeck: ['x'], potionDeck: [], discardPile: [], deletedPile: [], permanents: [], gold: 0,
      heroes: [held('H0'), held('H1'), { name: null, hp: 0 }], abilityZones: [[['Thieving'], [], []], leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []] },
    { username: 'Gegner', socketId: 's2', hand: [], mainDeck: ['y'], potionDeck: [], discardPile: [], deletedPile: [], permanents: [], gold: gegnerGold,
      heroes: [held('G0'), { name: null, hp: 0 }, { name: null, hp: 0 }], abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []] },
  ] };
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  const events = [];
  e.sync = () => {}; e._delay = async () => {}; e._broadcastEvent = (n, d) => events.push([n, d]);
  e.isPuzzle = true; e._cpuPlayerIdx = -1;
  const gezeigt = [];
  e.showTriggeredEffect = async (name) => { gezeigt.push(name); };
  e._trackCard('H0', 0, 'hero', 0, -1); e._trackCard('H1', 0, 'hero', 1, -1); e._trackCard('G0', 1, 'hero', 0, -1);
  return { e, gs, events, gezeigt, ich: gs.players[0], gegner: gs.players[1] };
}
const lege = (t, pi, hi, slot) => { t.gs.players[pi].supportZones[hi][slot] = [CARD]; return t.e._trackCard(CARD, pi, 'support', hi, slot); };
async function stiehl(t, level) {
  const s = loadCardEffect('Thieving');
  const inst = t.e._trackCard('Thieving', 0, 'ability', 0, 0);
  const ctx = t.e._createContext(inst, {});
  await s.onFreeActivate(ctx, level);
}

test('Kartendaten: Creature/Normal, Summoning Magic, Lv 1, 50 HP, PP MSTR, ohne Archetyp; de/Academy/Kartenbild', () => {
  const k = ALLE.find(c => c.name === CARD);
  assert.equal(k.cardType, 'Creature'); assert.equal(k.subtype, 'Normal'); assert.equal(k.level, 1); assert.equal(k.hp, 50);
  assert.equal(k.spellSchool1, 'Summoning Magic'); assert.equal(k.setID, 'PP MSTR'); assert.equal(k.archetype, '');
  assert.equal(k.effect, 'The effects of your Thieving Abilities steal double the amount of Gold.');
  const de = require('../data/i18n/de-cards.json');
  assert.equal(de[CARD].name, 'Langkralle'); assert.match(de[CARD].effect, /doppelt so viel Gold/);
  for (const f of ['public/academy/cards.json', 'academy/src/generated/cards.json']) {
    const a = JSON.parse(fs.readFileSync(path.join(root, f), 'utf8')).find(c => c.n === CARD);
    assert.ok(a, f); assert.equal(a.t, 'Creature'); assert.equal(a.l, 1); assert.equal(a.h, 50); assert.equal(a.e, k.effect);
  }
  assert.ok(fs.existsSync(path.join(root, 'data/card-art/native/Longclaw.png')));
});

test('Ohne Longclaw: Thieving unverändert (4/8/12)', async () => {
  for (const [lv, n] of [[1, 4], [2, 8], [3, 12]]) {
    const t = neu(); await stiehl(t, lv);
    assert.equal(t.ich.gold, n, `Lv ${lv}`); assert.equal(t.gegner.gold, 100 - n);
  }
});

test('Mit Longclaw: doppelt so viel Gold (8/16/24), die Karte wird gezeigt', async () => {
  for (const [lv, n] of [[1, 8], [2, 16], [3, 24]]) {
    const t = neu(); lege(t, 0, 0, 0); await stiehl(t, lv);
    assert.equal(t.ich.gold, n, `Lv ${lv}`); assert.equal(t.gegner.gold, 100 - n);
    assert.deepEqual(t.gezeigt, [CARD]);
  }
});

test('MEHRERE Longclaws skalieren multiplikativ: 2 → ×4, 3 → ×8 (auch bei verschiedenen Helden)', async () => {
  let t = neu(1000); lege(t, 0, 0, 0); lege(t, 0, 1, 0); await stiehl(t, 1);
  assert.equal(t.ich.gold, 16, '4 × 2 × 2');
  t = neu(1000); lege(t, 0, 0, 0); lege(t, 0, 0, 1); lege(t, 0, 1, 2); await stiehl(t, 2);
  assert.equal(t.ich.gold, 64, '8 × 2 × 2 × 2');
});

test('Klemmung auf das Gold des Gegners bleibt; Gold-Gewinn-Sperre des Diebes wie bisher', async () => {
  let t = neu(10); lege(t, 0, 0, 0); await stiehl(t, 3);
  assert.equal(t.ich.gold, 10, '24 gefordert, nur 10 da'); assert.equal(t.gegner.gold, 0);
  t = neu(100); lege(t, 0, 0, 0); t.ich.goldLocked = true; await stiehl(t, 1);
  assert.equal(t.ich.gold, 0, 'gesperrt: der Dieb bekommt nichts'); assert.equal(t.gegner.gold, 92, 'der Gegner verliert die verdoppelte Menge trotzdem');
});

test('Nur eigene, aktive Longclaws auf dem Brett zählen: gegnerische, negierte, gefrorene und Handkarten nicht', async () => {
  let t = neu(); lege(t, 1, 0, 0); await stiehl(t, 1);
  assert.equal(t.ich.gold, 4, 'Longclaw des Gegners');
  t = neu(); const l = lege(t, 0, 0, 0); l.counters.negated = true; await stiehl(t, 1);
  assert.equal(t.ich.gold, 4, 'negiert');
  t = neu(); const f = lege(t, 0, 0, 0); f.counters.frozen = true; await stiehl(t, 1);
  assert.equal(t.ich.gold, 4, 'gefroren');
  t = neu(); t.ich.hand = [CARD]; t.e._trackCard(CARD, 0, 'hand', -1, -1); await stiehl(t, 1);
  assert.equal(t.ich.gold, 4, 'Handkarte');
  // der Gegner profitiert von SEINER Longclaw nicht beim Dieb-Spieler
  t = neu(); lege(t, 1, 0, 0); lege(t, 0, 0, 0); await stiehl(t, 1);
  assert.equal(t.ich.gold, 8, 'nur die eigene');
});

test('Vertrag: Longclaw trägt thievingGoldFaktor 2; thieving.js liest den geteilten Helfer', () => {
  assert.equal(loadCardEffect(CARD).thievingGoldFaktor, 2);
  assert.match(fs.readFileSync(path.join(root, 'cards/effects/thieving.js'), 'utf8'), /thievingGoldFaktor\(engine, pi\)/);
});
