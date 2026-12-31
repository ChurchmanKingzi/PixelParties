'use strict';
// Skulltop Castle (Area, Magic Arts Lv1): „Both players may once per turn choose a card from their opponent's discard pile and add it to their hand. Cards added this way cannot be shuffled into the deck
// and are deleted the next time they would be sent to the discard pile." Die Szenen laufen über die echten Wege (`activateAreaEffect`, Hand-Abwurf, `doPlayCreature`, Zerstören, Schadenstod, Heldentod,
// Mischen); Hilfsprozess `skulltop-castle.spielweg.js`.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const lies = (p) => fs.readFileSync(path.join(__dirname, '..', p), 'utf8');
const r = spawnSync(process.execPath, [path.join(__dirname, 'skulltop-castle.spielweg.js')], { encoding: 'utf8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (r.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
if (!zeile) throw new Error('Kein ERGEBNIS vom Spielweg-Helfer.\n' + r.stdout + '\n' + r.stderr);
const E = JSON.parse(zeile.slice('ERGEBNIS '.length));
const ok = (k) => { assert.ok(!E[k].fehler, k + ': ' + E[k].fehler); return E[k]; };

test('Kartendaten (Level 1, Text en/de/Academy), Kartenbild, Skript-Verträge', () => {
  const c = require('../data/cards.json').find(x => x.name === 'Skulltop Castle');
  assert.equal(c.subtype, 'Area'); assert.equal(c.level, 1); assert.match(c.effect, /Cards added this way cannot be shuffled into the deck and are deleted the next time they would be sent to the discard pile\.$/);
  assert.match(require('../data/i18n/de-cards.json')['Skulltop Castle'].effect, /gelöscht, wenn sie das nächste Mal in den Ablagestapel gelegt würden\.$/);
  for (const p of ['academy/src/generated/cards.json', 'public/academy/cards.json']) { const t = lies(p); assert.ok(t.includes('"n":"Skulltop Castle","t":"Spell","s":"Area","l":1,'), p + ' Level'); assert.ok(t.includes('are deleted the next time they would be sent to the discard pile.'), p + ' Text'); }
  assert.equal(require('../data/card-art/index.json')['Skulltop Castle'].id, 'Skulltop_Castle'); assert.ok(fs.existsSync(path.join(__dirname, '..', 'data', 'card-art', 'native', 'Skulltop_Castle.png')));
  const sk = require('../cards/effects/skulltop-castle.js'); assert.equal(sk.areaEffect, true); assert.deepEqual(sk.activeIn, ['hand', 'area']);
});

test('Aktivieren: Karte aus der Ablage des Gegners auf die Hand, markiert, Besitzer bleibt der Gegner, Flug mit Arkan-Stil; Abbrechen kostet nichts; kein Angebot ohne Karten/bei Hand-Sperre', () => {
  const x = ok('nehmen');
  assert.deepEqual(x.hand, ['Heal']); assert.ok(!x.ablageB.includes('Heal')); assert.deepEqual(x.marke, { 0: true }); assert.equal(x.besitzer, 1); assert.deepEqual(x.flug, ['discard>hand~arkan#0']); assert.equal(x.hopt, 3);
  const a = ok('abbrechen'); assert.deepEqual(a.hand, []); assert.ok(a.ablageB.includes('Heal')); assert.equal(a.hopt, null);
  const k = ok('keinAngebot'); assert.equal(k.leer, false); assert.equal(k.fragenLeer, 0); assert.equal(k.gesperrt, false); assert.equal(k.fragenGesperrt, 0);
  const g = ok('gegnerNimmt'); assert.equal(g.ok, true); assert.deepEqual(g.handB, ['Quick Attack']); assert.deepEqual(g.ablageA, []); assert.deepEqual(g.markeB, { 0: true }); assert.equal(g.hopt1, 3); assert.equal(g.hopt0, null, 'jeder Spieler hat seine eigene Sperre');
});

test('Abwerfen aus der Hand: die markierte Karte wird im Gelöscht-Stapel des BESITZERS gelöscht; eine eigene gleichnamige Kopie geht normal in die eigene Ablage', () => {
  const x = ok('abwerfen');
  assert.deepEqual(x.nachMarkiert.geloeschtB, ['Heal']); assert.deepEqual(x.nachMarkiert.ablageA, []); assert.ok(!x.nachMarkiert.ablageB.includes('Heal')); assert.deepEqual(x.nachMarkiert.marke, {}, 'Marke verbraucht');
  assert.deepEqual(x.danach.ablageA, ['Heal']); assert.deepEqual(x.danach.geloeschtA, []); assert.deepEqual(x.danach.geloeschtB, ['Heal'], 'die eigene Kopie berührt den Gelöscht-Stapel des Gegners nicht');
  assert.deepEqual(ok('spliceWandert').marke, { 1: true }, 'die Marke folgt der Karte durch Hand-Splices');
});

test('Auf dem Brett: die Marke reist mit; Zerstören, Schadenstod und Heldentod (Ausrüstung) löschen statt abzulegen — Flug gleich zum Gelöscht-Stapel', () => {
  const b = ok('brett'); assert.equal(b.gespielt, true); assert.equal(b.marke, true); assert.deepEqual(b.flug, ['support>deleted']); assert.deepEqual(b.geloeschtB, ['Bird']); assert.deepEqual(b.ablageA, []);
  const t = ok('tod'); assert.deepEqual(t.geloeschtB.sort(), ['Bird', 'Communication Device']); assert.deepEqual(t.ablageA, []);
});

test('Nicht ins Deck mischbar: Hand-Plätze mit Marke, Namensliste, Rückgabe aus der Hand und Brett-Bounce lassen die markierte Karte aus', () => {
  const m = ok('mischen');
  assert.deepEqual(m.plaetze, [0], 'nur der eigene Platz'); assert.deepEqual(m.namen, ['Heal'], 'bei zwei Kopien (eine markiert) bleibt eine mischbar'); assert.equal(m.rueck, null); assert.equal(m.rueckEigene, true);
  assert.equal(m.bounce, false); assert.equal(m.instNoch, 'support', 'die markierte Brettkarte bleibt liegen');
});

test('Surprise: zurückgeholt, gesetzt, zerstört → EIN Flug aus der Surprise Zone zum Gelöscht-Stapel des BESITZERS (toOwner), nicht zur eigenen Ablage; auch beim Auslösen gelöscht', () => {
  const x = ok('surprise');
  assert.equal(x.marke, true); assert.deepEqual(x.fl, [{ von: 'surprise', nach: 'deleted', owner: 0, fromOwner: null, toOwner: 1 }]); assert.deepEqual(x.geloeschtB, ['Booby Trap']); assert.deepEqual(x.ablageA, []); assert.deepEqual(x.geloeschtA, []);
  const a = ok('surpriseAusloesen'); assert.deepEqual(a.geloeschtB, ['Booby Trap']); assert.ok(!a.ablageB.includes('Booby Trap'));
});

test('Das Deck-Tor: egal wie eine markierte Karte ins Deck soll (legeInStapel, rohes push/unshift/splice, Mulligan, Brettkarte) — sie wird NICHT eingefügt, bleibt/kommt markiert auf die Hand; die eigene Kopie und fremde Namen sind unberührt', () => {
  const d = ok('deckTor');
  for (const k of ['legeInStapel', 'push', 'unshift', 'splice']) { assert.deepEqual(d[k].hand, ['Heal', 'Heal'], k); assert.deepEqual(d[k].marke, { 1: true }, k + ': Marke bleibt'); assert.equal(d[k].deckPlus, 0, k + ': nichts im Deck'); }
  assert.equal(d.eigene.deckPlus, 1, 'die EIGENE, unmarkierte Kopie darf ins Deck'); assert.deepEqual(d.eigene.hand, ['Heal']);
  assert.deepEqual(d.mulligan.hand, ['Heal'], 'Mulligan lässt die markierte Karte auf der Hand (kein Verlust)'); assert.deepEqual(d.mulligan.marke, { 0: true }); assert.equal(d.mulligan.deckPlus, 1, 'nur die eigene Kopie von vorhin'); assert.deepEqual(d.mulligan.deckB, ['Quick Attack', 'Quick Attack'], 'auch nicht ins Deck des Besitzers');
  const b = ok('deckTorBrett'); assert.equal(b.marke, true); assert.deepEqual(b.hand, ['Bird']); assert.deepEqual(b.markeHand, { 0: true }); assert.equal(b.deckPlus, 0);
});

test('Client: Flugstil „arkan" (blaue Partikel, Klang), Area-Hintergrund, Ebenen', () => {
  const ui = lies('public/app-board.jsx'); assert.match(ui, /flightStyle === 'arkan'/); assert.match(ui, /elem_ice/);
  const areas = lies('public/app-areas.jsx');
  assert.match(areas, /'Skulltop Castle':\s*\{ tier: 'opaque',\s*C: \(\) => <SkulltopCastleOverlay \/> \}/); assert.match(areas, /const SkulltopCastleOverlay = React\.memo/);
  for (const f of ['szene', 'rand', 'fahnen', 'boee-a', 'boee-b', 'boee-c', 'bach', 'mulden', 'vogel', 'funkel', 'nebel']) assert.ok(fs.existsSync(path.join(__dirname, '..', 'public', 'areas', 'skulltop-castle', f + '.png')), f);
});
