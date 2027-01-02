'use strict';
// Academy-Skills in echten kleinen Partien (`academy-skills-duell.spielweg.js`, eigener Prozess): Funde aus Testrunde 8 (2.1.2027).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'academy-skills-duell.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});

gleich('Called Turn trifft jedes Ziel des Gegners: unverletzte Creatures, Artifact Creatures und Tokens (Mummy Token fällt), keine Ausrüstung', 'calledTurn',
  [['Bird@0 20', 'Dragolfin@0 80', 'Pocket Catapult@1 -', 'Robird@0 20'], [300, 300, 300], [400, 400, 400], true]);
gleich('Straight In: nur mit einem handlungsfähigen Hero der nötigen Stufe und ohne Beschwörungssperre', 'straightIn', {
  'ohne Stufe': [[], true], 'nur Hero 2': [['3-Headed Giant@2 -'], false], 'alle Frozen': [[], true], 'ein Hero frei': [['Bird@1 -'], false], 'Beschwörungssperre': [[], true] });
gleich('Encore gilt den Creatures, die du kontrollierst: nicht der übernommenen beim Gegner, wohl aber der genommenen und Artifact Creatures', 'encore', {
  marke: 0, beimGegner: [[], [], false], genommen: [['Bird@0 60'], [], true], robird: [['Robird@0 60'], true] });
gleich('Old Money: auch Reaction Artifacts, Preise je Ziel und Stufe (einmal vom Ganzen), Lolek; nie der Gegner', 'oldMoney', {
  jessica: { 'Spiky Armor': 2, 'Dark Gear L3': 13, 'Book of Doom ×2': 6, angebot: true, Lolek: 5, gegner: 5 }, anni: { 'Spiky Armor': 4, 'Dark Gear L3': 15, 'Book of Doom ×2': 8, angebot: false, Lolek: 6, gegner: 5 } });
gleich('Match Point erhöht auch Schaden, der nicht gesenkt oder negiert werden kann', 'matchPoint', [120, 180, 200, 300, 250, 375]);
gleich('Hotfix: eine Potion aus dem Potion Deck geht dorthin zurück und wird von dort ersetzt', 'hotfix', [['Blood Potion', 'Bird', 'Acid Vial'], ['Juice', 'Juice'], ['Acid Vial', 'Blood Potion'], true]);
gleich('„Creatures you summon“: der Beschwörer zählt, nicht die Seite; Artifact Creatures und Tokens zählen mit', 'beschworen', {
  anni: [[1], false, [11], [130]], baylee: [[1], false, [101], [220]], inya: [false, false, true, 2], mummy: [[1, 60]] });
gleich('Split bietet keine Kopie an, die sich nicht platzieren lässt, und bleibt dann unverbraucht', 'split', { Bird: [2, 0, true, true], Robird: [1, 1, false, false] });
gleich('Adjourned: der fünfte Gegnerzug fällt auch aus, wenn Rowans Zug davor übersprungen wurde', 'adjourned', { false: '0:4 0:4 1:5 0:5', true: '0:4 1:5 0:5 1:6' });
gleich('Cold Open: alle Ziele der ersten Freeze-Karte bleiben länger eingefroren, die nächste Karte nicht [Dauer je Hero]', 'coldOpen', { freya: [2, 2, 2], sunny: [1, 1, 1], nacheinander: [2, 1] });
gleich('Denied negiert auch einen als Surprise ausgelösten Spell [eingefroren, verbraucht, in der Ablage, Zone]', 'denied', [false, true, true, 0]);
gleich('Hop Wide: die zweite Kopie kommt nur zu einem Hero, der sie selbst beschwören könnte', 'hopWide', { frei: ['Skeleton@0', 'Skeleton@0'], 'voll, anderer ohne Stufe': ['Skeleton@0'], 'voll, anderer mit Stufe': ['Skeleton@0', 'Skeleton@2'] });
