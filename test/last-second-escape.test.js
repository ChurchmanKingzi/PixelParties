'use strict';
// Last Second Escape (Spell, Reaction, Magic Arts Lv3) — „Play this card immediately when a Hero you control that can use this Spell would be defeated by an Attack or Spell. Negate all effects that
// Attack or Spell would have on that Hero (including damage). Then, shuffle all cards in the Hero's Support Zones back into their owners' decks." Tokens verschwinden (können im Deck nicht existieren).
// Die Szenen laufen durch die ECHTE Schadens-Pipeline mit dem Vor-Schaden-Reaktionsfenster; Fragen sind Stubs (Hilfsprozess `last-second-escape.spielweg.js`).
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const lies = (p) => fs.readFileSync(path.join(__dirname, '..', p), 'utf8');
const r = spawnSync(process.execPath, [path.join(__dirname, 'last-second-escape.spielweg.js')], { encoding: 'utf8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (r.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
if (!zeile) throw new Error('Kein ERGEBNIS vom Spielweg-Helfer.\n' + r.stdout + '\n' + r.stderr);
const E = JSON.parse(zeile.slice('ERGEBNIS '.length));
const FRAGE = ['0:Last Second Escape/confirm/fenster'];
const QA = ['Quick Attack', 'Quick Attack'];

test('Kartendaten: Reaction Lv3 Magic Arts, Text (en/de/Academy), Kartenbild, Skript-Vertrag', () => {
  const c = require('../data/cards.json').find(x => x.name === 'Last Second Escape');
  assert.equal(c.cardType, 'Spell'); assert.equal(c.subtype, 'Reaction'); assert.equal(c.level, 3); assert.equal(c.spellSchool1, 'Magic Arts');
  assert.match(c.effect, /shuffle all cards in the Hero's Support Zones back into their owners' decks\./);
  assert.ok(require('../data/i18n/de-cards.json')['Last Second Escape'].effect);
  assert.ok(lies('academy/src/generated/cards.json').includes('shuffle all cards in the Hero'));
  assert.equal(require('../data/card-art/index.json')['Last Second Escape'].id, 'Last_Second_Escape');
  assert.ok(fs.existsSync(path.join(__dirname, '..', 'data', 'card-art', 'native', 'Last_Second_Escape.png')));
  const sk = require('../cards/effects/last-second-escape.js');
  assert.equal(sk.isPreDamageReaction, true); assert.equal(sk.casterIsTarget, true); assert.equal(sk.firesOnDefeat, true); assert.deepEqual(sk.activeIn, ['hand']); assert.equal(sk.neverPlayable, true);
});

test('Tödlicher Spell: der Treffer wird negiert, ALLE Support-Karten (Creatures, Equip) gehen ins Deck ihres Besitzers, das Deck wird gemischt', () => {
  const x = E.basis;
  assert.ok(!x.fehler, x.fehler);
  assert.equal(x.hp, 100, 'Held lebt, kein Schaden'); assert.deepEqual(x.ergebnis, { cancelled: true, dealt: 0 }); assert.deepEqual(x.fragen, FRAGE);
  assert.deepEqual(x.brettH0, [], 'Support Zonen leer'); assert.deepEqual(x.deckA, ['Bird', ...QA, 'Royal Corgi', 'Wooden Sword'].sort()); assert.deepEqual(x.ablageA, ['Last Second Escape']);
  assert.deepEqual(x.deckFluege, ['Bird>deck', 'Royal Corgi>deck', 'Wooden Sword>deck'], 'sichtbarer Flug jeder Karte ins Deck'); assert.deepEqual(x.mischungen, [0]);
  assert.deepEqual(x.anim, [{ o: 0, h: 0, s: [0, 1, 2] }], 'Bild mit den belegten Plätzen');
});

test('Insta-Kill durch einen Spell (Niederlage ohne Schaden) wird ebenfalls verhindert', () => {
  assert.deepEqual(E.instaKill.ergebnis, { defeated: false }); assert.equal(E.instaKill.hp, 100); assert.deepEqual(E.instaKill.brettH0, []); assert.deepEqual(E.instaKill.deckFluege.length, 3);
});

test('Tokens verschwinden aus dem Spiel (kein Deck); gestohlene Karten gehen ins Deck ihres BESITZERS (beide Decks gemischt)', () => {
  const x = E.tokenUndFremde;
  assert.deepEqual(x.deckA, ['Bird', ...QA].sort(), 'kein Token im Deck'); assert.ok(!x.deckA.some(n => /Token/.test(n)));
  assert.deepEqual(x.deckB, [...QA, 'Royal Corgi'].sort(), 'die Creature von Spieler 1 kehrt in SEIN Deck zurück');
  assert.ok(x.deckFluege.includes('Invader Token>deleted'), 'Token fliegt nicht ins Deck'); assert.deepEqual(x.mischungen.sort(), [0, 1]); assert.deepEqual(x.brettH0, []);
});

test('Nur die Support Zones DIESES Helden; nicht bewegliche Karten bleiben; leere Zonen gehen auch', () => {
  assert.deepEqual(E.nurDieserHeld.brettH1, ['Royal Corgi@10'], 'anderer Held des Besitzers unberührt'); assert.deepEqual(E.nurDieserHeld.brettB, ['Sky Shaman@00'], 'andere Seite unberührt'); assert.deepEqual(E.nurDieserHeld.deckA, ['Bird', ...QA].sort());
  assert.deepEqual(E.unbeweglich.brettH0, ['Royal Corgi@01'], 'immovable bleibt liegen'); assert.deepEqual(E.unbeweglich.deckA, ['Bird', ...QA].sort());
  assert.equal(E.leer.hp, 100); assert.deepEqual(E.leer.deckFluege, []); assert.deepEqual(E.leer.anim, [{ o: 0, h: 0, s: [] }]);
});

test('Nicht angeboten: nicht tödlich, Magic Arts nur Lv2, Quelle kein Attack/Spell; Ablehnen: der Held fällt, die Karten bleiben', () => {
  assert.deepEqual(E.nichtTodlich.fragen, []); assert.equal(E.nichtTodlich.hp, 40); assert.deepEqual(E.nichtTodlich.brettH0.length, 3);
  assert.deepEqual(E.zuWenigStufe.fragen, []); assert.equal(E.zuWenigStufe.hp, 0);
  assert.deepEqual(E.keinSpell.fragen, []); assert.equal(E.keinSpell.hp, 0);
  assert.deepEqual(E.abgelehnt.fragen, FRAGE); assert.equal(E.abgelehnt.hp, 0); assert.deepEqual(E.abgelehnt.anim, []); assert.deepEqual(E.abgelehnt.deckFluege, []); assert.deepEqual(E.abgelehnt.handA, ['Last Second Escape']);
});

test('Homecoming greift beim Verlassen des Bretts: die Creature geht auf die Hand statt ins Deck', () => {
  const x = E.mitHomecoming;
  assert.deepEqual(x.handA, ['Bird']); assert.deepEqual(x.deckA, QA); assert.deepEqual(x.ablageA.sort(), ['Homecoming', 'Last Second Escape']); assert.equal(x.hp, 100);
  assert.deepEqual(x.fragen, [FRAGE[0], '0:Homecoming/confirm/fenster', '0:Homecoming/optionPicker']);
});

test('Client und Verdrahtung: Animation, Ereignis, Server-Wartezeit passt zur Animation', () => {
  const ui = lies('public/app-board.jsx'); assert.match(ui, /play_last_second_escape/); assert.match(ui, /ppFx122Start/);
  const fx = lies('public/app-fx-122.jsx'); assert.match(fx, /root\.ppFx122Start/); assert.match(fx, /PP_FX122/);
  assert.ok(lies('scripts/build.js').includes("'app-fx-122'")); assert.ok(lies('public/index.html').includes('/dist/app-fx-122.js'));
  const sk = lies('cards/effects/last-second-escape.js');
  assert.equal(Number(/const T_FLUG_MS = (\d+)/.exec(sk)[1]), Number(/T_FLUG = (\d+)/.exec(fx)[1]), 'Flüge der Karten beginnen mit dem Auflösen der Umrandungen');
});
