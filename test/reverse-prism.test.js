'use strict';
// Reverse Prism: Post-Target-Reaktion — werden mehrere EIGENE Ziele von einer Attack/Spell/Creature-Wirkung getroffen, wählt der Gegner eines davon;
// alle anderen eigenen Ziele sind für diese Auflösung unberührt (auch bei eigenen Flächenschlägen wie Armageddon). Gegnerische Ziele werden normal getroffen.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { GameEngine } = require('../cards/effects/_engine');
const S = require('../cards/effects/reverse-prism');

const CARD = 'Reverse Prism';
const karte = (n) => (require('../data/cards.json').cards || require('../data/cards.json')).find(c => c.name === n);

/** Spieler 0 (Gegner, am Zug) und Spieler 1 (Ich, mit Reverse Prism auf der Hand). Beide: Helden H0/H1, je eine Creature in Zone 0 von Held 0 bzw. 1. */
function neu({ hand = [CARD] } = {}) {
  const leer = () => [[], [], []];
  const hs = (pre, hp) => [0, 1, 2].map(i => (i < 2 ? { name: `${pre}${i}`, hp, maxHp: hp, atk: 40, statuses: {} } : { name: null, hp: 0 }));
  const gs = { turn: 3, activePlayer: 0, currentPhase: 3, log: [], hoptUsed: {}, areaZones: [[], []], players: [
    { username: 'Gegner', socketId: null, hand: [], heroes: hs('G', 300), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [], discardPile: [], deletedPile: [], gold: 0 },
    { username: 'Ich', socketId: 's1', hand: [...hand], heroes: hs('I', 300), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [], discardPile: [], deletedPile: [], gold: 0 } ] };
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  const events = [];
  e.sync = () => {}; e._delay = async () => {}; e._broadcastEvent = (n, d) => events.push([n, d]);
  e.isPuzzle = true; e._cpuPlayerIdx = 1;
  e._canHeroActivateSurprise = () => true;
  e.promptGeneric = async () => true;                       // „Activate!"
  e._rxCastWirkerWaehlen = async () => true;
  const fragen = [];
  e.promptEffectTarget = async (pi, liste, cfg) => { fragen.push({ pi, ids: liste.map(t => t.id), cfg }); return [liste[fragen.waehle ?? 0].id]; };
  e.fragen = fragen;
  const kreatur = (pi, hi, slot, name = 'Archer') => { gs.players[pi].supportZones[hi][slot] = [name]; return e._trackCard(name, pi, 'support', hi, slot); };
  const eigeneK = kreatur(1, 0, 0), gegnerK = kreatur(0, 0, 0);
  return { e, gs, events, fragen, eigeneK, gegnerK, kreatur };
}
const held = (gs, owner, hi) => ({ type: 'hero', owner, heroIdx: hi, cardName: gs.players[owner].heroes[hi].name, id: `hero-${owner}-${hi}` });
const kr = (inst) => ({ type: 'creature', owner: inst.owner, heroIdx: inst.heroIdx, slotIdx: inst.zoneSlot, cardName: inst.name });
const quelle = (name, owner = 0, extra = {}) => ({ name, owner, controller: owner, heroIdx: 0, zone: 'hand', ...extra });

test('Kartendaten und Skript-Vertrag', () => {
  const k = karte(CARD);
  assert.equal(k.cardType, 'Spell'); assert.equal(k.subtype, 'Reaction'); assert.equal(k.level, 1); assert.equal(k.spellSchool1, 'Support Magic');
  assert.match(k.effect, /^Play this card immediately when multiple targets you control would be hit by a single Attack, Spell or Creature effect\./);
  assert.equal(S.isPostTargetReaction, true); assert.equal(S.postTargetKreaturWahl, true);
  assert.equal(S.canActivate(), false); assert.equal(S.neverPlayable, true);
});

test('Bedingung: mindestens ZWEI eigene Ziele (Helden und/oder Kreaturen), Quelle Attack/Spell/Creature — auch die eigene', () => {
  const t = neu();
  const zwei = [held(t.gs, 1, 0), held(t.gs, 1, 1)];
  assert.equal(S.postTargetCondition(t.gs, 1, t.e, zwei, quelle('Fireball')), true, 'zwei eigene Helden');
  assert.equal(S.postTargetCondition(t.gs, 1, t.e, [held(t.gs, 1, 0), kr(t.eigeneK)], quelle('Fireball')), true, 'Held + Kreatur');
  assert.equal(S.postTargetCondition(t.gs, 1, t.e, [held(t.gs, 1, 0)], quelle('Fireball')), false, 'ein eigenes Ziel');
  assert.equal(S.postTargetCondition(t.gs, 1, t.e, [held(t.gs, 1, 0), held(t.gs, 0, 0), kr(t.gegnerK)], quelle('Fireball')), false, 'nur EIN eigenes Ziel + gegnerische');
  assert.equal(S.postTargetCondition(t.gs, 1, t.e, [held(t.gs, 1, 0), held(t.gs, 1, 1), held(t.gs, 0, 0)], quelle('Fireball')), true, 'zwei eigene + gegnerische');
  assert.equal(S.postTargetCondition(t.gs, 1, t.e, zwei, quelle('Armageddon', 1)), true, 'eigener Zauber (Armageddon des Besitzers)');
  assert.equal(S.postTargetCondition(t.gs, 1, t.e, zwei, quelle('Wooden Sword')), false, 'kein Attack/Spell/Creature');
  t.gs.players[1].heroes[1].hp = 0;
  assert.equal(S.postTargetCondition(t.gs, 1, t.e, zwei, quelle('Fireball')), false, 'gefallener Held zählt nicht');
});

test('Fenster-Hub: der GEGNER wählt unter meinen Zielen; die übrigen sind immun, das gewählte nicht', async () => {
  const t = neu();
  t.fragen.waehle = 1;                                      // wählt das zweite eigene Ziel
  const ziele = [held(t.gs, 1, 0), held(t.gs, 1, 1), kr(t.eigeneK), held(t.gs, 0, 0)];
  const res = await t.e._checkPostTargetHandReactions(ziele, quelle('Fireball'), { damageType: 'destruction_spell' });
  assert.notEqual(res?.effectNegated, true, 'die Quelle wird nicht negiert');
  assert.equal(t.fragen.length, 1);
  assert.equal(t.fragen[0].pi, 0, 'der Gegner entscheidet');
  assert.deepEqual(t.fragen[0].ids, ['hero-1-0', 'hero-1-1', `equip-1-0-0`], 'nur MEINE Ziele stehen zur Wahl');
  assert.equal(t.e.hasEffectImmunity(1, 0), true, 'Held I0 unberührt');
  assert.equal(t.e.hasEffectImmunity(1, 1), false, 'Held I1: gewählt, wird getroffen');
  assert.equal(t.e.creatureHasEffectImmunity(t.eigeneK), true, 'Kreatur unberührt');
  assert.equal(t.e.hasEffectImmunity(0, 0), false, 'gegnerischer Held normal');
  assert.deepEqual(t.gs.players[1].hand, [], 'Karte gespielt'); assert.ok(t.gs.players[1].discardPile.includes(CARD));
  const ev = t.events.find(([n]) => n === 'play_reverse_prism');
  assert.ok(ev); assert.equal(ev[1].all.length, 3);
  assert.deepEqual(ev[1].chosen, { owner: 1, heroIdx: 1, zoneSlot: -1 });
});

test('Gewählt wird eine Kreatur: Helden und die übrigen Kreaturen sind unberührt', async () => {
  const t = neu();
  const k2 = t.kreatur(1, 1, 1);
  t.fragen.waehle = 2;                                      // Reihenfolge: I0, I1, Kreatur(1,0,0), Kreatur(1,1,1) → die erste Kreatur
  const ziele = [held(t.gs, 1, 0), held(t.gs, 1, 1), kr(t.eigeneK), kr(k2)];
  await t.e._checkPostTargetHandReactions(ziele, quelle('Cataclysm'), { damageType: 'destruction_spell' });
  assert.equal(t.e.creatureHasEffectImmunity(t.eigeneK), false);
  assert.equal(t.e.creatureHasEffectImmunity(k2), true);
  assert.equal(t.e.hasEffectImmunity(1, 0), true); assert.equal(t.e.hasEffectImmunity(1, 1), true);
});

test('Ohne Reverse Prism auf der Hand / mit nur einem eigenen Ziel: keine Reaktion', async () => {
  const a = neu({ hand: [] });
  await a.e._checkPostTargetHandReactions([held(a.gs, 1, 0), held(a.gs, 1, 1)], quelle('Fireball'), {});
  assert.equal(a.fragen.length, 0);
  const b = neu();
  await b.e._checkPostTargetHandReactions([held(b.gs, 1, 0), held(b.gs, 0, 0)], quelle('Fireball'), {});
  assert.equal(b.fragen.length, 0); assert.deepEqual(b.gs.players[1].hand, [CARD]);
});

test('Flächenschlag des Besitzers (Armageddon-Weg `dealDamageToTargets`): nur das vom Gegner gewählte eigene Ziel nimmt Schaden, gegnerische Ziele werden normal getroffen', async () => {
  const t = neu();
  t.gs.activePlayer = 1;                                    // ich wirke selbst (Armageddon-Muster)
  t.fragen.waehle = 1;                                      // der Gegner wählt Held I1
  const q = { name: 'Armageddon', owner: 1, controller: 1, heroIdx: 0 };
  const ziele = [
    { type: 'hero', owner: 1, heroIdx: 0 }, { type: 'hero', owner: 1, heroIdx: 1 }, { type: 'creature', inst: t.eigeneK },
    { type: 'hero', owner: 0, heroIdx: 0 }, { type: 'hero', owner: 0, heroIdx: 1 }, { type: 'creature', inst: t.gegnerK },
  ];
  const kHp = (inst) => inst.counters?.currentHp ?? karte(inst.name).hp;
  const vorher = { eK: kHp(t.eigeneK), gK: kHp(t.gegnerK) };
  const res = await t.e.dealDamageToTargets(q, ziele, { damage: 50, damageType: 'destruction_spell', sourceName: 'Armageddon', istFlaeche: true, hitDelay: 0, bilderGespielt: true });
  assert.ok(!res?.cancelled);
  assert.equal(t.fragen.length, 1, 'genau EINE Wahl');
  const hp = (pi, hi) => t.gs.players[pi].heroes[hi].hp;
  assert.equal(hp(1, 0), 300, 'I0 unberührt');
  assert.equal(hp(1, 1), 250, 'I1 gewählt → getroffen');
  assert.equal(hp(0, 0), 250, 'gegnerischer Held G0 normal getroffen');
  assert.equal(hp(0, 1), 250, 'gegnerischer Held G1 normal getroffen');
  assert.equal(kHp(t.eigeneK), vorher.eK, 'eigene Kreatur unberührt');
  assert.ok(kHp(t.gegnerK) < vorher.gK || !t.e.cardInstances.includes(t.gegnerK), 'gegnerische Kreatur getroffen');
  assert.equal(t.e.creatureHasEffectImmunity(t.eigeneK), true);
});

// ── Animation (app-fx-93) ──
const wurzel = path.join(__dirname, '..');
const quelle93 = fs.readFileSync(path.join(wurzel, 'public', 'app-fx-93.jsx'), 'utf8');

test('app-fx-93: Klänge an den Bildzeitpunkten, alle Klangdateien existieren, Pixelart', () => {
  const namen = new Set([...quelle93.matchAll(/klang\('([a-z_0-9]+)'/g)].map(m => m[1]));
  assert.ok(namen.size >= 3);
  for (const n of namen) assert.ok(fs.existsSync(path.join(wurzel, 'public', 'sounds', n + '.ogg')), `${n}.ogg fehlt`);
  assert.equal(/globalAlpha|rotate\(|createLinearGradient|createRadialGradient|shadowBlur|rgba\(/.test(quelle93), false);
  assert.match(quelle93, /imageSmoothingEnabled = false/); assert.match(quelle93, /image-rendering:pixelated/);
});

test('app-fx-93: gebaut, eingebunden, am Socket-Ereignis angeschlossen; Dauer deckt sich mit dem Server', () => {
  assert.match(fs.readFileSync(path.join(wurzel, 'scripts', 'build.js'), 'utf8'), /'app-fx-93'/);
  assert.match(fs.readFileSync(path.join(wurzel, 'public', 'index.html'), 'utf8'), /dist\/app-fx-93\.js/);
  const board = fs.readFileSync(path.join(wurzel, 'public', 'app-board.jsx'), 'utf8');
  assert.match(board, /socket\.on\('play_reverse_prism', onReversePrism\)/);
  assert.match(board, /socket\.off\('play_reverse_prism', onReversePrism\)/);
  assert.match(quelle93, /GESAMT_MS = 1050/);
  assert.match(fs.readFileSync(path.join(wurzel, 'cards', 'effects', 'reverse-prism.js'), 'utf8'), /ANIM_MS = 1050/);
});
