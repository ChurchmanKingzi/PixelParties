'use strict';
// Homecoming (Spell, Reaction, Magic Arts Lv0) — „Play this card immediately when a Creature leaves the board. That Creature is added back to its original owner's hand."
// Die Szenen laufen über die echten Abgangswege der Engine (Ablegen, Schadenstod, Löschen, Deck, Opfer, Bounce, Diebstahl) mit dem echten Hand-Fenster
// `_checkCreatureLeftBoardHandReactions`; Auswahlfenster sind Stubs (Hilfsprozess `homecoming.spielweg.js`).
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const lies = (p) => fs.readFileSync(path.join(__dirname, '..', p), 'utf8');
const r = spawnSync(process.execPath, [path.join(__dirname, 'homecoming.spielweg.js')], { encoding: 'utf8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (r.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
if (!zeile) throw new Error('Kein ERGEBNIS vom Spielweg-Helfer.\n' + r.stdout + '\n' + r.stderr);
const E = JSON.parse(zeile.slice('ERGEBNIS '.length));
const FENSTER = (pi) => pi + ':Homecoming/confirm/fenster';

test('Kartendaten: Text (en/de/Academy), Kartenbild, Skript-Vertrag', () => {
  const c = require('../data/cards.json').find(x => x.name === 'Homecoming');
  assert.equal(c.cardType, 'Spell'); assert.equal(c.subtype, 'Reaction'); assert.equal(c.level, 0); assert.equal(c.spellSchool1, 'Magic Arts');
  assert.equal(c.effect, "Play this card immediately when a Creature leaves the board. That Creature is added back to its original owner's hand.");
  assert.match(require('../data/i18n/de-cards.json').Homecoming.effect, /wieder zur Hand ihres ursprünglichen Besitzers hinzugefügt/);
  for (const p of ['academy/src/generated/cards.json', 'public/academy/cards.json']) assert.ok(lies(p).includes("That Creature is added back to its original owner's hand."), p);
  assert.ok(require('../data/card-art/index.json').Homecoming);
  assert.ok(fs.existsSync(path.join(__dirname, '..', 'data', 'card-art', 'native', 'Homecoming.png')));
  const sk = require('../cards/effects/homecoming.js');
  assert.deepEqual(sk.activeIn, ['hand']); assert.equal(sk.isCreatureLeftBoardReaction, true); assert.equal(sk.isReaction, undefined);
  assert.equal(typeof sk.creatureLeftBoardResolve, 'function'); assert.equal(typeof sk.cpuResponse, 'function');
});

test('Abgänge: Ablegen, Schadenstod, Löschen, zurück ins Deck, Opfer — die Kreatur landet auf der Hand, Homecoming in der Ablage', () => {
  for (const k of ['ablegenEigene', 'schadenstod', 'loeschen', 'insDeck', 'opfer']) {
    const x = E[k];
    assert.ok(!x.fehler, k + ': ' + x.fehler);
    assert.deepEqual(x.brettA, [], k); assert.deepEqual(x.handA, ['Bird'], k + ' Hand'); assert.deepEqual(x.ablageA, ['Homecoming'], k + ' Ablage'); assert.deepEqual(x.geloeschtA, [], k);
    assert.deepEqual(x.fragen, [FENSTER(0), '0:Homecoming/optionPicker'], k + ': genau ein Fenster (+ Wahl des Wirkers)'); assert.equal(x.heim.length, 1, k + ' Animation');
    assert.equal(x.deckA, 2, k + ' Deck unverändert');
  }
  assert.equal(E.opfer.opfer, 1, 'das Opfer zählt trotzdem (nur das Ziel ändert sich)');
});

test('Der Gegner darf Homecoming auf MEINE Kreatur spielen — sie geht zu meiner Hand (ursprünglicher Besitzer)', () => {
  const x = E.gegnerHoltHeim;
  assert.deepEqual(x.fragen, [FENSTER(1), '1:Homecoming/optionPicker']); assert.deepEqual(x.handA, ['Bird']); assert.deepEqual(x.handB, []); assert.deepEqual(x.ablageB, ['Homecoming']); assert.deepEqual(x.ablageA, []);
});

test('Gestohlene Kreatur (Besitzer A, Kontrolleur B): stirbt sie oder wird gebounct, kommt sie auf die Hand von A', () => {
  assert.deepEqual(E.gestohlenStirbt.vorher, { kontrolleur: 1, besitzer: 0, ok: true });
  for (const k of ['gestohlenStirbt', 'gestohlenBounce']) {
    const x = E[k];
    assert.deepEqual(x.handA, ['Bird'], k); assert.deepEqual(x.handB, [], k); assert.deepEqual(x.ablageB, ['Homecoming'], k + ': die Karte des Kontrolleurs B'); assert.deepEqual(x.ablageA, [], k);
    assert.deepEqual(x.fragen, [FENSTER(1), '1:Homecoming/optionPicker'], k + ': dem Kontrolleur zuerst');
  }
});

test('Nicht angeboten: Bounce zur eigenen Hand, Token, Artifact, Umsetzen auf dem Brett, keine Karte in der Hand', () => {
  assert.deepEqual(E.bounceEigene.fragen, [], 'eigener Bounce änderte nichts'); assert.deepEqual(E.bounceEigene.handA, ['Homecoming', 'Bird']);
  assert.deepEqual(E.tokenKeinFenster.fragen, [], 'Token'); assert.deepEqual(E.tokenKeinFenster.handA, ['Homecoming']);
  assert.deepEqual(E.artifactKeinFenster.fragen, [], 'Artifact'); assert.deepEqual(E.artifactKeinFenster.brettA, ['Bird@00']);
  assert.deepEqual(E.umsetzenKeinFenster.fragen, [], 'Diebstahl ist kein Abgang'); assert.deepEqual(E.umsetzenKeinFenster.brettB, ['Bird@00']);
  assert.deepEqual(E.ohneKarte.fragen, []); assert.deepEqual(E.ohneKarte.ablageA, ['Bird']);
});

test('Ablehnen: die Kreatur geht normal in die Ablage, Homecoming bleibt auf der Hand', () => {
  const x = E.abgelehnt;
  assert.deepEqual(x.fragen, [FENSTER(0)]); assert.deepEqual(x.ablageA, ['Bird']); assert.deepEqual(x.handA, ['Homecoming']); assert.deepEqual(x.heim, []);
});

test('Höchstens eine Reaktion je Abgang, der Kontrolleur zuerst; jeder weitere Abgang öffnet sein eigenes Fenster', () => {
  const z = E.zweiKarten;
  assert.deepEqual(z.fragen, [FENSTER(0), '0:Homecoming/optionPicker']); assert.deepEqual(z.handB, ['Homecoming'], 'B wird nicht mehr gefragt'); assert.deepEqual(z.handA, ['Bird']);
  const y = E.zweiAbgaenge;
  assert.deepEqual(y.handA.sort(), ['Bird', 'Royal Corgi']); assert.deepEqual(y.ablageA, ['Homecoming', 'Homecoming']); assert.equal(y.heim.length, 2);
});

test('Rückflug: ein einziger Flug vom Brett auf den Handplatz (mit Index), Flugstil „heimkehr" — nie auf die Handmitte, nie über die Ablage', () => {
  for (const k of ['ablegenEigene', 'gegnerHoltHeim', 'schadenstod', 'loeschen', 'insDeck', 'opfer', 'gestohlenStirbt', 'gestohlenBounce']) {
    const f = E[k].fluege.filter(x => x.nach === 'hand');
    assert.equal(f.length, 1, k + ': ein Flug zur Hand'); assert.equal(f[0].von, 'support', k); assert.equal(f[0].stil, 'heimkehr', k); assert.equal(f[0].idx, 0, k + ': Handplatz');
    assert.ok(!E[k].fluege.some(x => x.von === 'support' && x.nach !== 'hand'), k + ': kein Vorab-Flug zur Ablage');
  }
  assert.equal(E.schadenstod.fluege.find(x => x.nach === 'hand').groesse, 1, 'Schadenstod: Endgröße der Hand');
  assert.deepEqual(E.schadenstod.amBrettBeiFrage, ['Bird@00'], 'beim Fenster liegt die Kreatur noch auf ihrem Platz');
  assert.equal(E.zweiAbgaenge.fluege.filter(x => x.nach === 'hand').map(x => x.idx).join(), '1,1', 'zweiter Rückflug auf den zweiten Platz');
  assert.deepEqual(E.ohneKarte.fluege, [{ von: 'support', nach: 'discard', idx: null, groesse: null, stil: null }], 'ohne Homecoming bleibt alles beim Alten');
  const ui = lies('public/app-board.jsx'); assert.match(ui, /flightStyle === 'heimkehr'/); assert.match(ui, /ptLichterSpur 480ms steps\(6\)/);
});

test('Engine-Vertrag: Verteiler in runHooks, Fenster-Methode, Bounce-Umleitung zum Besitzer', () => {
  const eng = lies('cards/effects/_engine.js');
  assert.match(eng, /_checkCreatureLeftBoardHandReactions\(_gehend, hookCtx\)/); assert.match(eng, /async _checkCreatureLeftBoardHandReactions\(inst, hookCtx\)/);
  assert.match(eng, /cardInstance\._returnToHand && cardInstance\._returnToHandBesitzer && toZone === ZONES\.HAND/);
  const ui = lies('public/app-board.jsx'); assert.match(ui, /play_homecoming/); assert.match(lies('public/app-fx-120.jsx'), /ppFx120Start/);
});
