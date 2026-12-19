'use strict';
// Modus „Single Hero“ (Spielgestalter 19.12.2026): nur der MITTLERE Hero wird geladen; die äußeren Hero-/Ability-/Support-/Surprise-Zonen existieren nicht
// (Server: leere Hero-Plätze + `gameState.singleHero`; Client: app-board.jsx zeichnet nur die mittlere Spalte). Karten, die einen Hero automatisch besiegen
// (Hand of Death, Eraser Beam …), sind gebannt: ein Deck mit ihnen startet kein Single-Hero-Spiel. Bannliste: public/single-hero.js.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('path');
const fs = require('fs');
const { spawnSync } = require('child_process');
const SH = require('../public/single-hero.js');

const KARTEN = new Set(JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'cards.json'), 'utf8')).map(c => c.name));

test('Bannliste: jeder Name ist eine echte Karte, Hand of Death und Eraser Beam stehen drin', () => {
  for (const n of SH.BANNED) assert.ok(KARTEN.has(n), `„${n}“ steht in public/single-hero.js, ist aber keine Karte`);
  assert.ok(SH.isBanned('Hand of Death') && SH.isBanned('Eraser Beam'));
  assert.ok(!SH.isBanned('Fireball'));
  assert.equal(new Set(SH.BANNED).size, SH.BANNED.length, 'doppelte Einträge');
});

test('Deckprüfung: Haupt-, Potion- und Seitendeck, nur der mittlere Hero zählt', () => {
  const deck = { mainDeck: ['Fireball', 'Hand of Death', 'Hand of Death'], potionDeck: [], sideDeck: ['Eraser Beam'], heroes: [{ hero: 'A' }, { hero: 'B' }, { hero: 'Kohta, Master of Super-Killing' }] };
  assert.deepEqual(SH.bannedInDeck(deck), ['Hand of Death', 'Eraser Beam'], 'äußerer Hero Kohta wird nie geladen, zählt also nicht');
  assert.deepEqual(SH.bannedInDeck({ ...deck, heroes: [{ hero: 'A' }, { hero: 'Kohta, Master of Super-Killing' }, {}] }), ['Kohta, Master of Super-Killing', 'Hand of Death', 'Eraser Beam']);
  assert.deepEqual(SH.bannedInDeck({ mainDeck: ['Fireball'], heroes: [] }), []);
  assert.deepEqual(SH.bannedInDeck(null), []);
});

test('Server und Client sind verdrahtet', () => {
  const server = fs.readFileSync(path.join(__dirname, '..', 'server.js'), 'utf8');
  assert.match(server, /singleHero: !!room\.singleHero/, 'game state trägt das Flag');
  assert.match(server, /singleHero: !!gs\.singleHero/, 'der Client bekommt das Flag');
  const board = fs.readFileSync(path.join(__dirname, '..', 'public', 'app-board.jsx'), 'utf8');
  assert.match(board, /heldenSpalten = gameState && gameState\.singleHero \? \[1\] : \[0, 1, 2\]/);
  assert.equal((board.match(/heldenSpalten\.flatMap/g) || []).length, 3, 'Hero-, Ability- und Support-Reihe');
  const html = fs.readFileSync(path.join(__dirname, '..', 'public', 'index.html'), 'utf8');
  assert.match(html, /\/single-hero\.js/);
});

const r = spawnSync(process.execPath, [path.join(__dirname, 'single-hero.spielweg.js')], { encoding: 'utf8', timeout: 240000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (r.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice('ERGEBNIS '.length)) : null;

test('Lauf: Aufbau mit leeren äußeren Plätzen, gebannte Decks starten nicht, eine CPU-Partie läuft zu Ende', () => {
  assert.ok(E, 'Hilfsprozess ohne Ergebnis:\n' + (r.stderr || '').slice(-1500));
  assert.ok(!E.fehler, E.fehler);
  assert.equal(E.flag, true);
  for (const [s, helden] of E.helden.entries()) {
    assert.deepEqual(helden, [null, E.mitteHeld[s], null], `Spieler ${s}: nur die Mitte geladen`);
    assert.deepEqual(E.faehigkeiten[s].map((n, i) => (i === 1 ? n > 0 : n === 0)), [true, true, true], `Spieler ${s}: Starting Abilities nur in der mittleren Spalte`);
    assert.deepEqual([E.hp[s][0], E.hp[s][2]], [0, 0]);
    assert.ok(E.hp[s][1] > 0);
  }
  if (E.gebannt0 !== undefined) {
    assert.equal(E.gebannt0.seat, 0); assert.ok(E.gebannt0.cards.length);
    assert.equal(E.gebannt1.seat, 1);
    assert.equal(E.normalHelden, 3, 'ohne Single Hero ist das Deck spielbar und hat drei Heroes');
    assert.equal(E.normalFlag, false);
  }
  assert.ok(E.partie && E.partie !== 'ZEIT' && E.partie.outcome != null, 'Partie ohne Ergebnis: ' + JSON.stringify(E.partie));
});
