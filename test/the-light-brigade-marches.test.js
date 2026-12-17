'use strict';
// The Light Brigade Marches: bis zu 3 Handkarten löschen, dann (Anzahl + 1) Karten aus der Ablage auf die Hand; 1 pro Zug; zusätzliche Aktion (echte Handler aus server.js).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const S = require('../cards/effects/the-light-brigade-marches');

const CARD = 'The Light Brigade Marches';
const r = spawnSync(process.execPath, [path.join(__dirname, 'the-light-brigade-marches.spielweg.js')], { encoding: 'utf8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (r.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice('ERGEBNIS '.length)) : null;

test('Karte: Normal, Stufe 3, Magic Arts + Support Magic, neuer Text, DE-Text, Kartenbild', () => {
  const cd = require('../data/cards.json');
  const k = (cd.cards || cd).find(c => c.name === CARD);
  assert.equal(k.cardType, 'Spell'); assert.equal(k.subtype, 'Normal'); assert.equal(k.level, 3);
  assert.equal(k.spellSchool1, 'Magic Arts'); assert.equal(k.spellSchool2, 'Support Magic');
  assert.equal(k.effect, 'Delete up to 3 cards from your hand. Then, add the same number of cards +1 from your discard pile to your hand. You can only play 1 "The Light Brigade Marches" per turn. This counts as an additional Action.');
  const de = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'i18n', 'de-cards.json'), 'utf8'));
  assert.match(de[CARD].effect, /Dies zählt als zusätzliche Aktion\.$/);
  const art = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'card-art', 'index.json'), 'utf8'));
  assert.equal(art[CARD].id, 'The_Light_Brigade_Marches');
  assert.ok(fs.existsSync(path.join(__dirname, '..', 'data', 'card-art', 'native', 'The_Light_Brigade_Marches.png')));
});

test('Skript-Vertrag: zusätzliche Aktion, Limit-Haken, Spielbedingung', () => {
  assert.equal(S.inherentAction, true);
  assert.equal(typeof S.onFizzledPlay, 'function');
  assert.equal(S.cpuResponse(null, 'generic', { type: 'handPick', title: CARD }).selectedCards.length, 0);
  assert.ok(S._test.LB.LEG_KARTEN > 0);
});

test('Drei löschen → vier aus der Ablage: Hand −3 +4, die gelöschten Karten liegen im Gelöscht-Stapel, die Ablage enthält nur die gespielte Karte', () => {
  assert.ok(E, 'Spielweg lief nicht: ' + (r.stderr || '').slice(-500));
  const d = E.drei;
  assert.deepEqual([...d.hand].sort(), ['Fireball', 'Heal', 'Leadership', 'Leadership', 'Quick Attack']);
  assert.deepEqual([...d.geloescht].sort(), ['Fireball', 'Heal', 'Quick Attack']);
  assert.deepEqual(d.ablage, [CARD]);
  assert.deepEqual(d.anim, [{ nDel: 3, nAdd: 4 }]);
  assert.equal(d.hopt, true);
});

test('Flüge: gelöschte Karten Hand → Gelöscht, geholte Ablage → Hand, dicht gestaffelt (45 ms), langsam (Flugdauer = Marsch + 300 ms, damit die Eskorte mithält) — sie landen zusammen', () => {
  const f = E.drei.flug;
  assert.deepEqual(f.filter(x => x.startsWith('hand>deleted')).map(x => x.split(':')[2]), ['1800', '1755', '1710']);
  assert.deepEqual(f.filter(x => x.startsWith('discard>hand')).map(x => x.split(':')[2]), ['1800', '1755', '1710', '1665']);
  assert.ok(f.every(x => !x.startsWith('hand>discard') || x.includes(CARD)), 'nur die gespielte Karte selbst geht in die Ablage');
});

test('Eine löschen → zwei holen; keine löschen → eine holen', () => {
  assert.deepEqual([...E.eine.hand].sort(), ['Fireball', 'Leadership', 'Quick Attack']);
  assert.deepEqual(E.eine.geloescht, ['Heal']);
  assert.deepEqual([...E.keine.hand].sort(), ['Heal', 'Quick Attack']);
  assert.deepEqual(E.keine.geloescht, []);
  assert.deepEqual(E.keine.anim, [{ nDel: 0, nAdd: 1 }]);
  assert.ok(!E.keine.flug.some(x => x.startsWith('hand>deleted')));
});

test('Zu kleine Ablage: gelöscht wird, was gewählt wurde, hinzugefügt wird, was da ist', () => {
  assert.deepEqual(E.wenigAblage.geloescht.sort(), ['Heal', 'Leadership']);
  assert.deepEqual([...E.wenigAblage.hand].sort(), ['Fireball', 'Quick Attack']);
});

test('Abbruch (Hand- oder Ablage-Wahl): nichts passiert, Limit unverbraucht, Karte bleibt auf der Hand', () => {
  for (const k of ['abbruchHand', 'abbruchAblage']) {
    assert.deepEqual(E[k].geloescht, [], k); assert.equal(E[k].hopt, false, k); assert.ok(E[k].hand.includes(CARD), k); assert.deepEqual(E[k].flug, [], k);
  }
});

test('Nicht spielbar: leere Ablage, oder schon einmal in diesem Zug gespielt', () => {
  assert.equal(E.leereAblage.ok, false); assert.ok(E.leereAblage.hand.includes(CARD));
  assert.equal(E.schonGespielt.ok, false); assert.ok(E.schonGespielt.hand.includes(CARD));
});

test('Client: Flugstil brigade fliegt gleichmäßig (eigene Keyframes, linear), ohne Kartenflug-Baustein und ohne Spur-Warteschlange; Server sendet ihn mit flugMs an jeden Flug', () => {
  const src = fs.readFileSync(path.join(__dirname, '..', 'public', 'app-board.jsx'), 'utf8');
  assert.match(src, /@keyframes pileTransferBrigade \{/);
  assert.match(src, /@keyframes pileTransferBrigadeHand \{/);
  assert.match(src, /flightStyle === 'brigade' \? \(isToHand \? 'pileTransferBrigadeHand' : 'pileTransferBrigade'\)/);
  assert.match(src, /flightStyle === 'brigade' \? 'linear'/);
  assert.match(src, /&& flightStyle !== 'brigade';/, 'keine Spur-Warteschlange');
  assert.match(src, /!flightStyle && !laneDelay && !window\.__ppFx70FlugAus/, 'der Kartenflug-Baustein (feste 560 ms) greift nur ohne Flugstil');
  const sk = fs.readFileSync(path.join(__dirname, '..', 'cards', 'effects', 'the-light-brigade-marches.js'), 'utf8');
  assert.equal((sk.match(/flightStyle: 'brigade'/g) || []).length, 2, 'Löschflug und Rückholflug');
});

test('Client: die Prozession hat ihren Schmuck (Banner mit Sonne, Fußschatten, Staub, Funkeln, goldene Ringe) und die Karten ihre Funkenspur; CSS-Farben sind Text, kein ppHex-Objekt', () => {
  const fx = fs.readFileSync(path.join(__dirname, '..', 'public', 'app-fx-126.jsx'), 'utf8');
  for (const n of ['ppFx126Banner', 'ppFx126Schatten', 'ppFx126Ring', 'staub', 'funkel']) assert.ok(fx.includes(n), n);
  assert.ok(!/PP_FX126_(?:GOLD|BLAU|STAUB|STANGE|SCHATTEN) = .*ppHex/.test(fx), '`ctx.fillStyle` braucht Farbtext (ppHex liefert ein Objekt: schwarze Flächen)');
  const b = fs.readFileSync(path.join(__dirname, '..', 'public', 'app-board.jsx'), 'utf8');
  assert.match(b, /if \(flightStyle === 'brigade'\) \{\n\s+const FUNKEN/);
});
