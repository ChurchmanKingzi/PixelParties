'use strict';
// Testrunde 6 (1.1.2027): Funde im Duell. Kleine Partien (`regeln-runde6.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'regeln-runde6.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});

const frei = [0, 3, true, true], A = 'Anti Magic', B = 'Energy Aura', C = 'Diver Helmet', G = "Gwen's Altar", T = 'Shared Blood Tanks';
gleich('Die zweite Performance kopiert die Ability, auf der sie liegt; negiert geht genau sie', 'performance', { liegt: [0, 100, [2, 2, 0]], negiert: [0, 0, [2, 1, 0]] });
gleich('Per Opfer beschworene Creature, dann negiert: die Hauptaktion bleibt frei', 'opfer', { 'Archer of Teocuilatl+1': frei, 'Archer of Teocuilatl+2': frei, 'Suspicious Monster+1': frei, 'Suspicious Monster+2': frei });
gleich('Nach Sculpture Guards bieten Bubbles, Johanna und Prophecy of Tempeste keine Umleitung an', 'umleiter', { Bubbles: [0, 0, [900, 900, 900]], Johanna: [0, 0, [900, 900, 900]], Prophecy: [0, 0, [900, 900, 900]] });
gleich('Bomb Arrow besiegt das Ziel vorher: Shattering Strike und Pusher lösen ihr „defeats" nicht aus', 'pfeilKill', { 'Shattering Strike': [0, false, 900, true], Pusher: [0, false, 900, true] });
gleich('Definitely not Andras: höchstens 100 Schaden, auch für Rettungen und Hydra Blood Arrow', 'andras', { 'Smug Coin': [50, 1, 0], 'Paraseed Zombie': [50, 0, 0], 'Hydra Blood Arrow': [900, 3, 0] });
gleich('Fighting von einem betäubten Hero entfernt: die ATK gehen mit', 'stumm', [[500, 60], [400, 50], [0, 0, 0]]);
gleich('Leafagami Snake hält die Abilities auch gegen Quest of the Chosen One', 'schlange', [[3, 1, 0], 0, true]);
gleich("Gwen's Altar und Shared Blood Tanks achten auf Anti Magic, Energy Aura und Diver Helmet", 'blut', { [`${G}/${A}`]: 350, [`${G}/${B}`]: 350, [`${G}/${C}`]: 350, [`${G}/-`]: 300, [`${T}/${A}`]: 400, [`${T}/${B}`]: 400, [`${T}/${C}`]: 400, [`${T}/-`]: 350 });
gleich('Crown of The Emperor: Wowhalla darf die Area schützen; nur die negierte Doom Clock steht', 'krone', [0, false, [1, 0], [0, 1]]);
gleich('True Form auf Formikael: das HP-Maximum steigt nicht', 'trueForm', [[600, 600, 40], [600, 600, 40], [600, 600, 40]]);
gleich('Hydra Blood Arrow zählt für Darge; Stubborn Getaway antwortet auf sie, auch über einem eigenen Pfeil', 'hydra', [0, 130, 0, 140]);
gleich('Nach Bamboo Shield wird Spectral Armor nicht mehr angeboten', 'bambus', [0, 900, 0]);
gleich('Verlässt Toughness Ferns Spalte, während sie angelegt ist, kommt der Bonus nicht zurück', 'fern', [[1, 2, 0], 200, 0]);
gleich('Hero-Effekte leuchten nur, wenn sie gehen: neben Dajans Gratis-Artifact und mit Piggyfied Hero nicht', 'leuchten', [['Dajan', 'Zwei'], ['Dajan'], ['Zwei'], []]);
gleich('Hat Night Little Lytas Wahl geerbt, fragt sie am Spielbeginn nicht noch einmal', 'lyta', [[1, 0], [0, 2]]);

// Regelentscheidungen des Spielgestalters vom 1.1.2027
gleich('ATK und Zahl der Creatures zählen erst beim Schaden, nach den Pfeilen', 'zaehlzeit', { Massacre: [0, 130], Attack: [0, 80, 0, 90], 'Critical Strike': [0, 160, 0, 180], 'Rocket Fist': [0, 80, 0, 90] });
gleich('Besiegt ein Pfeil das Ziel vorher, verpufft die Attack auch bei einem Hero', 'verpufft', [0, 1, [0, 900, 900]]);
gleich('Aquatic Shield, dann Cloud in a Bottle: 25 von 150; umgekehrt 0', 'wolke', [[0, 25], [0, 0]]);
gleich('Smug Coin und Elixir of Rage retten Monia Bot auch vor umgeleitetem Schaden', 'moniaBot', { 'Smug Coin': [0, 1, 900], 'Elixir of Rage': [0, 1, 900], '-': [0, 0, 900] });
gleich('Night links von Barker holt seine Creature nach, genau einmal', 'barker', [[['Barker', ''], [1, 0], 1], [['Night', ''], [1, 0], 1], [['', 'Barker'], [1, 0], 1]]);
gleich('Garland of Strength: erst +1, dann senken', 'girlande', [8, 0, 2, false]);
gleich('Rain of Death löscht auch die zurückgelassenen Abilities der angelegten Fern', 'fernRegen', [[0, 0, 0], 400, 10]);
