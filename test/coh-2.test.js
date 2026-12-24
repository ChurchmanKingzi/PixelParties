'use strict';
// Clash of Heroes: Entscheidungen des Spielgestalters (24.12.2026), gespielt als kleine Partien (`coh-2.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'coh-2.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});

gleich("Bound sperrt Abilities und Heldeneffekte, die eine Aktion kosten", 'bound', [[["Adventurousness"], ["Champion, the Stormbringer", "Güldefaber, the King of Dwarfs"]], [[], []]]);
gleich("Bound lässt freie Abilities zu", 'boundFrei', [5, 5]);
gleich("Friendship 1: auch ein negierter Support Magic Spell gilt als benutzt", 'friend', {"nichts": [false, 100], "normal": [true, 300], "negiert": [true, 100]});
gleich("Vampiric Sword heilt die Hälfte der wirklich verlorenen HP", 'vampir', [[15, 30], [20, 40]]);
gleich("Vampiric Sword: ebenso bei einer Creature", 'vampirCreature', [20, 60]);
gleich("Spiky Armor antwortet auch auf die eigene Attack", 'spiky', [true, true]);
gleich("Storm Ring darf Healing Melody ab 2 Zielen negieren", 'melodie', [[100, true, true], [300, false, true]]);
gleich("Storm Ring darf Grand Feast negieren", 'festmahl', [[180, [], ["Grand Feast", "Heavy Hit"], null], [100, ["Storm Ring"], ["Grand Feast", "Heavy Hit"], null]]);
gleich("Epic Entrance nimmt Pfeile (Darge zählt mit)", 'entrance', [[[[50, 50]], ["Epic Entrance"], null], [[[50, 160]], ["Angelfeather Arrow", "Epic Entrance"], null]]);
gleich("Party Crasher nimmt Pfeile", 'crasher', [[100, ["Party Crasher"], null], [160, ["Angelfeather Arrow", "Party Crasher"], null]]);
gleich("Darge: Arrow Slit zählt als Arrow, Magic Topaz nicht", 'darge', {"keiner": [80, 1], "einer": [190, 1], "slit": [300, 1], "topaz": [140, 1]});
gleich("Wanted Poster zieht nicht für Opfer", 'posterOpfer', [[1, 3], [1, 3]]);
gleich("Wanted Poster zieht nicht für Creatures, die der Gegner bei Tail Slap selbst besiegt", 'posterTail', [[1, ["Bird"]], [3, ["Bird"]]]);
gleich("Time Distortion: Meditation zieht bei 3 Deckkarten eine der anderen", 'zeit', [null, true, 7]);
gleich("Time Distortion ohne wählbaren Spell lässt das Deck vollständig", 'zeitNichts', ["Bird", "Bird"]);
gleich("Dajan spielt Areas und Artifact Creatures aus dem Deck, Karten mit veränderlichen Kosten nicht", 'dajan', {"Smuggler's Pier": [true, "area", -4, 1, 0, 1], "Pollution Spewer": [true, 0, -4, 1, 0, 1], "Robird": [true, 0, 6, 1, 0, 1], "Powder Keg": [true, 1, -4, 1, 0, 1], "Beer": [false, null, -4, 2, 0, 0], "Book of Doom": [false, null, -4, 2, 0, 0]});
gleich("Dajan: Debt-O-Tron-Modelle nur mit weniger als 0 Gold, eine Handkarte wird gelöscht", 'dajanDebt', [[0, 0, 3], [1, 1, 2]]);
gleich("Omikron: der Text nennt die Beschwörung von außerhalb des Spiels", 'omikronText', true);
