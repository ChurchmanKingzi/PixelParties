'use strict';
// Ritual Chamber (Area, Decay Magic Lv1): „Whenever a target is defeated, place 1 Sacrifice Counter on this card. Either player may once per turn remove a number of Sacrifice Counters from this card
// to activate one of these effects: 1: 50 damage to all targets you control. 3: Creature from your discard pile to your hand. 5: place a level 3 or lower Creature from your discard pile into the free
// Support Zone of any Hero you control." Die Szenen laufen über die echten Wege (`actionDealCreatureDamage` → `onTargetsDefeated`, `activateAreaEffect`); Hilfsprozess `ritual-chamber.spielweg.js`.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const lies = (p) => fs.readFileSync(path.join(__dirname, '..', p), 'utf8');
const r = spawnSync(process.execPath, [path.join(__dirname, 'ritual-chamber.spielweg.js')], { encoding: 'utf8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (r.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
if (!zeile) throw new Error('Kein ERGEBNIS vom Spielweg-Helfer.\n' + r.stdout + '\n' + r.stderr);
const E = JSON.parse(zeile.slice('ERGEBNIS '.length));
const ok = (k) => { assert.ok(!E[k].fehler, k + ': ' + E[k].fehler); return E[k]; };

test('Kartendaten, Kartenbild, Skript-Verträge', () => {
  const c = require('../data/cards.json').find(x => x.name === 'Ritual Chamber');
  assert.equal(c.subtype, 'Area'); assert.equal(c.level, 1); assert.equal(c.spellSchool1, 'Decay Magic');
  assert.match(c.effect, /Whenever a target is defeated, place 1 Sacrifice Counter on this card/); assert.match(c.effect, /^5: Place a level 3 or lower Creature from your discard pile into the free Support Zone of any Hero you control\.$/m);
  const art = require('../data/card-art/index.json')['Ritual Chamber']; assert.equal(art.id, 'Ritual_Chamber');
  assert.ok(fs.existsSync(path.join(__dirname, '..', 'data', 'card-art', 'native', 'Ritual_Chamber.png')));
  const sk = require('../cards/effects/ritual-chamber.js');
  assert.equal(sk.areaEffect, true); assert.equal(sk.hitsMultipleTargets, true); assert.deepEqual(sk.activeIn, ['hand', 'area']);
  assert.deepEqual(sk._intern.STUFEN, { schnitt: 1, hand: 3, ritual: 5 });
});

test('Zählen: JEDES besiegte Ziel (beide Seiten) legt 1 Opfermarker; Abzeichen zeigt den Stand', () => {
  const x = ok('zaehlen');
  assert.equal(x.nachEins, 1); assert.equal(x.nachGegner, 2); assert.equal(x.badge, '☠️2'); assert.deepEqual(x.anim, ['ritual_counter', 'ritual_counter']);
});

test('Stufe 1: 50 Schaden an ALLEN eigenen Zielen (Helden + Kreaturen), nicht an denen des Gegners; 1 Marker weg, Sperre belegt', () => {
  const x = ok('stufe1');
  assert.deepEqual(x.hpA, [350, 350, 350]); assert.deepEqual(x.hpB, [400, 400, 400]); assert.equal(x.kreatur[1], -10, 'die 40-HP-Kreatur nimmt 50'); assert.equal(x.gegnerKreatur, undefined, 'Kreatur des Gegners unberührt');
  assert.equal(x.hopt, 3); assert.equal(x.marker, 2, '2 − 1 bezahlt + 1 für die gefallene eigene Kreatur');
  assert.equal(x.anim.filter(a => a === 'ritual_cuts').length, 4, 'Schnitte auf jedem getroffenen Ziel (3 Helden + 1 Kreatur)');
});

test('Stufe 3: Kreatur aus der Ablage auf die Hand (nur Kreaturen angeboten), 3 Marker weg; Stufe 3 erst ab 3 Markern', () => {
  const x = ok('stufe3');
  assert.deepEqual(x.galerie, ['Afflicted Pests', 'Aggressive Town Guard'], 'nur Kreaturen, keine Attack'); assert.deepEqual(x.optionen, ['1', '3'], 'mit 3 Markern: Stufe 1 und 3, noch nicht 5');
  assert.deepEqual(x.hand, ['Aggressive Town Guard']); assert.equal(x.marker, 0); assert.ok(!x.ablage.includes('Aggressive Town Guard'));
  const w = ok('zuWenigMarker'); assert.equal(w.ok, false); assert.equal(w.optionen, null, 'weder Marker noch Ziele: kein Angebot');
});

test('Stufe 5: Level ≤ 3 aus der Ablage in eine freie Zone eines eigenen Helden PLATZIEREN (Level 5 nicht angeboten), 5 Marker weg; Ritual-Bild', () => {
  const x = ok('stufe5');
  assert.deepEqual(x.optionen, ['1', '3', '5']); assert.deepEqual(x.galerie, ['Afflicted Pests'], 'Cute Hydra (Lv 5) nicht angeboten');
  assert.deepEqual(x.kreatur, { heroIdx: 1, slot: 2, controller: 0 }); assert.deepEqual(x.brettA[1][2], ['Afflicted Pests']); assert.equal(x.marker, 0);
  assert.deepEqual(x.ablage, ['Cute Hydra']); assert.deepEqual(x.anim, ['ritual_counter', 'ritual_blood_summon']);
});

test('Stufe 5 platziert auch in Zonen toter und handlungsunfähiger Helden', () => {
  const x = ok('stufe5Tot');
  assert.equal(x.zonen, 9, 'alle neun Zonen wählbar'); assert.equal(x.hatToten, true); assert.equal(x.hatBetaeubten, true);
  assert.deepEqual(x.brettA[0][1], ['Afflicted Pests'], 'Kreatur liegt in der Zone des toten Helden'); assert.equal(x.marker, 0);
});

test('Abbrechen kostet nichts (Marker bleiben, Sperre frei); beide Spieler dürfen aktivieren (eigene Ablage, eigene Sperre); CPU nie Stufe 1', () => {
  const a = ok('abbrechen'); assert.equal(a.marker, 5); assert.equal(a.hopt, null); assert.deepEqual(a.ablage, ['Afflicted Pests']);
  const g = ok('gegnerAktiviert'); assert.equal(g.ok, true); assert.equal(g.marker, 0); assert.deepEqual(g.handB, ['Aggressive Town Guard']); assert.equal(g.hopt1, 3); assert.equal(g.hopt0, null);
  const c = ok('cpu'); assert.equal(c.nurEins, false, 'mit nur Stufe 1 aktiviert die CPU nie'); assert.equal(c.mitFuenf, true); assert.deepEqual(c.wahl, { optionId: '5' }); assert.equal(c.wahl1, null);
});

test('Client: Area-Hintergrund, Zonen-Animationen, Klänge, Einbindung', () => {
  const areas = lies('public/app-areas.jsx');
  assert.match(areas, /'Ritual Chamber':\s*\{ tier: 'opaque',\s*C: \(\) => <RitualChamberOverlay \/> \}/); assert.match(areas, /const RitualChamberOverlay = React\.memo/);
  for (const f of ['raum', 'rand', 'flamme', 'kerze', 'licht-l', 'licht-r', 'blut']) assert.ok(fs.existsSync(path.join(__dirname, '..', 'public', 'areas', 'ritual-chamber', f + '.png')), f);
  const fx = lies('public/app-fx-124.jsx');
  for (const t of ['ritual_counter', 'ritual_cuts', 'ritual_blood_summon']) { assert.ok(fx.includes(`ppFxUeberschreiben('${t}'`), t); assert.match(lies('public/app-shared.jsx'), new RegExp(`\\n  ${t}: \\[`), 'Klang ' + t); }
  assert.ok(lies('scripts/build.js').includes("'app-fx-124'")); assert.ok(lies('public/index.html').includes('/dist/app-fx-124.js'));
  const sk = lies('cards/effects/ritual-chamber.js');
  assert.equal(Number(/const CUTS_MS = (\d+)/.exec(sk)[1]), Number(/CUTS_MS: (\d+)/.exec(fx)[1]), 'CUTS_MS spiegelt PP_FX124'); assert.equal(Number(/const RITUAL_MS = (\d+)/.exec(sk)[1]), Number(/RITUAL_MS: (\d+)/.exec(fx)[1]), 'RITUAL_MS spiegelt PP_FX124');
});
