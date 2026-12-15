'use strict';
// Epic Entrance (Attack/Reaction, Fighting Lv1) — Reaktion auf die Beschwörung eines GEGNERS; Schaden = 50 × gedrucktes Level der Kreatur. Echte Engine: Karten-/Skriptdaten, Fenster-Bedingung
// (Gegner-Beschwörung, Level ≥ 1), Auflösung (Schaden, Verpuffen), Animations-Verdrahtung (Sprung, 180°-Drehung, Aufprall).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { GameEngine } = require('../cards/effects/_engine');
const S = require('../cards/effects/epic-entrance');

const CARD = 'Epic Entrance';
const raw = require('../data/cards.json');
const alle = () => (raw.cards || raw);
const karte = (n) => alle().find(c => c.name === n);
const lies = (p) => fs.readFileSync(path.join(__dirname, '..', p), 'utf8');
const stufe = (l) => alle().find(c => c.cardType === 'Creature' && c.level === l && c.hp).name;   // irgendeine Kreatur dieser Stufe

function neu() {
  const leer = () => [[], [], []];
  const held = (n, hp) => ({ name: n, hp, maxHp: hp, atk: 40, baseAtk: 40, statuses: {} });
  const gs = { turn: 5, activePlayer: 0, currentPhase: 3, log: [], hoptUsed: {}, areaZones: [[], []], players: [
    { username: 'Ich', socketId: 's0', hand: [], heroes: [held('I0', 600), { name: null, hp: 0 }, { name: null, hp: 0 }],
      abilityZones: [[['Fighting'], [], []], leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [], discardPile: [], deletedPile: [], gold: 0 },
    { username: 'Gegner', socketId: 's1', hand: [CARD], heroes: [held('G0', 600), { name: null, hp: 0 }, { name: null, hp: 0 }],
      abilityZones: [[['Fighting'], [], []], leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [], discardPile: [], deletedPile: [], gold: 0 } ] };
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  e.sync = () => {}; e._delay = async () => {}; e.isPuzzle = true; e.showTriggeredEffect = async () => {};
  e.performKettenfenster = async () => ({ negated: false });
  e.promptGeneric = async () => ({ cancelled: true });
  const ereignisse = []; e._broadcastEvent = (n, d) => ereignisse.push([n, d]);
  e._trackCard('I0', 0, 'hero', 0); e._trackCard('G0', 1, 'hero', 0);
  return { e, gs, ereignisse };
}
/** Beschwört `name` für `pi` über den Hook (wie die Engine), gibt Instanz und Fenster zurück. */
async function beschwoere(t, pi, name) {
  const inst = t.e._trackCard(name, pi, 'support', 0, 0);
  const fenster = [];
  const orig = t.e.runHooks.bind(t.e);
  t.e.runHooks = async (h, c) => { if (h === 'onCreatureSummoned') fenster.push({ ...c, _fenster: t.e._summonWindow }); return orig(h, c); };
  await t.e.runHooks('onCardEnterZone', { _engine: t.e, enteringCard: inst, toZone: 'support', toHeroIdx: 0, cardOwner: pi });
  t.e.runHooks = orig;
  return { inst, fenster: fenster[0] };
}

test('Kartendaten: Text ohne Spielgrenze, Fighting Lv1, Kartenbild, Deutsch, Academy-Kopien', () => {
  const k = karte(CARD);
  assert.equal(k.cardType, 'Attack'); assert.equal(k.subtype, 'Reaction'); assert.equal(k.spellSchool1, 'Fighting'); assert.equal(k.level, 1);
  assert.equal(k.effect, "Play this card immediately when your opponent summons a Creature. Deal damage equal to 50 times that Creature's original level to it.");
  assert.match(require('../data/i18n/de-cards.json')[CARD].effect, /Levels dieser Kreatur zu\.$/);
  for (const p of ['academy/src/generated/cards.json', 'public/academy/cards.json']) assert.ok(lies(p).includes("Deal damage equal to 50 times that Creature's original level to it.\",\"set\""), p);
  assert.ok(fs.existsSync(path.join(__dirname, '..', 'data/card-art/native/Epic_Entrance.png')));
  assert.equal(require('../data/card-art/index.json')[CARD].id, 'Epic_Entrance');
});

test('Fenster trägt Instanz und gedrucktes Level', async () => {
  const t = neu();
  const n = stufe(2);
  const { inst, fenster } = await beschwoere(t, 1, n);
  assert.equal(fenster.originalLevel, 2);
  assert.equal(fenster.creature, inst);
  assert.equal(fenster._fenster.originalLevel, 2);
});

test('Bedingung: nur auf die Beschwörung eines Gegners, Level ≥ 1, Kreatur steht', async () => {
  const t = neu();
  const kette = (f) => ({ hookName: 'onCreatureSummoned', hookCtx: f });
  const g = await beschwoere(t, 1, stufe(1));
  assert.equal(S.reactionCondition(t.gs, 0, t.e, kette(g.fenster)), true, 'Gegner beschwört');
  assert.equal(S.reactionCondition(t.gs, 1, t.e, kette(g.fenster)), false, 'eigene Beschwörung');
  const t2 = neu(); const e0 = await beschwoere(t2, 1, alle().find(c => c.cardType === 'Creature' && c.level === 0 && c.hp).name);
  assert.equal(S.reactionCondition(t2.gs, 0, t2.e, kette(e0.fenster)), false, 'Level 0 = 0 Schaden');
  assert.equal(S.reactionCondition(t.gs, 0, t.e, { hookName: 'onCardPlayed', hookCtx: g.fenster }), false);
  g.inst.zone = 'discard';
  assert.equal(S.reactionCondition(t.gs, 0, t.e, kette(g.fenster)), false, 'schon weg');
});

for (const lv of [1, 2, 3]) {
  test(`Auflösung: Level ${lv} → ${50 * lv} Schaden an der Kreatur, Bild-Ereignis zeigt Held und Zone`, async () => {
    const t = neu();
    const { inst } = await beschwoere(t, 1, stufe(lv));
    t.e._summonWindow = { creature: inst, originalLevel: lv };
    const log = []; const orig = t.e.actionDealCreatureDamage.bind(t.e);
    t.e.actionDealCreatureDamage = async (src, i, amt, type, o) => { log.push([src.name, i, amt, type, o]); return orig(src, i, amt, type, o); };
    const ok = await S.resolve(t.e, 0, null, null, [{ casterOwner: 0, casterHeroIdx: 0 }], 0);
    assert.equal(ok, true);
    assert.equal(log.length, 1);
    assert.equal(log[0][2], 50 * lv); assert.equal(log[0][3], 'attack'); assert.equal(log[0][1], inst);
    const ev = t.ereignisse.find(x => x[0] === 'play_epic_entrance');
    assert.deepEqual(ev[1], { owner: 0, heroIdx: 0, zone: { owner: 1, heroIdx: 0, zoneSlot: 0 } });
  });
}

test('Auflösung: Kreatur schon weg → verpufft ohne Schaden', async () => {
  const t = neu();
  const { inst } = await beschwoere(t, 1, stufe(2));
  t.e._summonWindow = { creature: inst, originalLevel: 2 };
  inst.zone = 'discard';
  assert.equal(await S.resolve(t.e, 0, null, null, [{ casterOwner: 0, casterHeroIdx: 0 }], 0), false);
  assert.equal(t.ereignisse.some(x => x[0] === 'play_epic_entrance'), false);
});

test('Zeiten der Animation decken sich mit der Client-Datei', () => {
  const js = lies('public/app-fx-105.jsx');
  assert.match(js, /SPRUNG_MS = 440, FLUG_MS = 200/);
  assert.equal(S._test.TREFFER_MS, 640);
});

test('Verdrahtung: Build-Liste, index.html, Brett-Ereignis, Klänge, Held-Sprite statt Karte', () => {
  assert.ok(lies('scripts/build.js').includes("'app-fx-105'"));
  assert.ok(lies('public/index.html').includes('/dist/app-fx-105.js'));
  const b = lies('public/app-board.jsx');
  assert.ok(b.includes("socket.on('play_epic_entrance', onEpicEntrance)") && b.includes("socket.off('play_epic_entrance', onEpicEntrance)"));
  const js = lies('public/app-fx-105.jsx');
  const namen = new Set([...js.matchAll(/T\([^,]+, '([a-z_]+)', \{/g)].map(m => m[1]));
  assert.ok(namen.size >= 5, 'Klänge gefunden');
  for (const n of namen) assert.ok(fs.readdirSync(path.join(__dirname, '..', 'public/sounds')).some(f => f.startsWith(n + '.')), n);
  assert.ok(js.includes('_ppFigurPlatz') && js.includes('Math.PI / 8'), 'Held-Sprite und 22,5°-Drehung');
  assert.ok(!/\.rotate\(|rotate\(/.test(js.replace(/\/\/.*$/gm, '')), 'keine stufenlose Canvas-Drehung');
});
