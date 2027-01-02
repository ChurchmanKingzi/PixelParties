'use strict';
// Testrunde 7 (2.1.2027): die CPU-Sitze im Skill Test (bot.js, policy.js, mcts.js, prompts.js, unbekannt.js) — `skilltest-bots.spielweg.js`, eigener Prozess.
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'skilltest-bots.spielweg.js')], { encoding: 'utf-8', timeout: 180000 });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
  assert.deepEqual(E.konsole, []);
});

gleich('Rückstoß und Pflichtschaden trägt die Creature, nicht der letzte Hero', 'pflicht', [false, false, [['equip-0-0-0']]]);
gleich('mit 40 HP besiegt sich kein CPU-Sitz mit der eigenen Karte, auch nicht für einen gegangenen Spieler', 'selbst', {
  Cataclysm: [false, true], 'Last Resort': [false, true], 'Fire Bolts': [false, true], 'Alluring Light': [false, true], Bird: [false, true] });
gleich('die Probe sieht den Schaden am Ende der Round (Blood Rock)', 'bloodRock', [true, false]);
gleich('freie Karten, die nur ihm selbst schaden, bleiben liegen; nützt MOE Bomb, trifft sie den passenden Gegner', 'frei', {
  'MOE Bomb': true, 'Weird Doll': true, 'Cool Presents': true, 'Burned Contract': true, 'Pink Sky': true, nuetzt: [0, []] });
gleich('„up to 2 targets“ trifft zwei Gegner, Heilung geht an den Verletzten', 'ziele', [2, true, { 'Healing Potion': 6, 'Magic Cobalt': 6, Heal: 6 }]);
gleich('Hand-Reactions klappen auch mit mehreren möglichen Wirkern', 'reaktion', { "The Master's Plan": [false, true], Silence: [false, true], 'Ghostly Warning': [false, true] });
gleich('Flüche hängt die Vorbereitung nie an eigene Heroes, im Kampf gehen sie an einen Gegner', 'fluch', [[], [], 0, 1]);
gleich('das Vorausdenken kennt verdeckte Karten nicht und hinterlässt nichts', 'verdeckt', [0, 0, 4]);
gleich('Rick opfert keinen gesunden Hero, Kazena zieht auch ohne Deck', 'rick', [false, true]);
gleich('Folgefragen zur eigenen Karte bricht der Bot nicht ab', 'folge', []);
gleich('Tea und Beer bei zwei Status: der Bot heilt beide und behält seine Round [Züge, Karte noch da, Zielwahl offen, Status übrig]', 'statuswahl', { Tea: [3, false, false, 0], Beer: [3, false, false, 0] });
gleich('Versteinerte und abgetauchte Heroes greift er nicht an [Fehlgriffe]', 'immun', { versteinert: [], abgetaucht: [] });
gleich('Aktive Effekte von Ausrüstung, Areas und Handkarten nutzt er [nie benutzt]', 'brett', []);
