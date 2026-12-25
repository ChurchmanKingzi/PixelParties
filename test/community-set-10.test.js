'use strict';
// Rulings vom 23.12.2026, Zusatzaktions-Beschwörungen und gestohlene Heroes, gespielt als kleine Partien (`community-set-10.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'community-set-10.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});
gleich('Icebolt auf Brachion mit Cool Birthday Girl Monia: weder Schaden noch Freeze, kein Hinweis (Nr. 92)', 'brachion', { schaden: false, frozen: false, hinweis: false });
gleich('Negierte Potions zählen für Nicolas', 'nicolas', [true, true, false]);
gleich('Sorin schränkt auch Midnight Assault ein', 'sorin', [false, true]);
gleich('Divine Gift of Forgetting: nur der eigene Hatusbal sperrt', 'vergessen', [false, 1, true, 0]);
gleich('Heinz behält seine HP, solange er negiert ist', 'heinz', [700, 700, 700]);
gleich('Treasure Theft stiehlt einen als Equip angelegten Hero', 'diebstahl', { opfer: false, dieb: true });
const ZA = [1, true, 0, false];   // [Zusatzaktionen, beschworen] frei, dann gesperrt
gleich('„summon as an additional Action“ zählt als Zusatzaktion und fällt bei einer Sperre weg', 'zusatz', { 'Old Couple': ZA, 'Chaorc Rider Warg': ZA, 'Enhanced Guard Dog': ZA, 'Chaorc Corpse Cannibal': ZA, 'Ethan, the Prodigy': ZA });
const GZ = ['hero-0-0', 'hero-1-0', 'hero-1-1'];
gleich('„your opponent controls“ meint auch den eigenen, gestohlenen Hero', 'gegnerziele', { Cavalry: GZ, Ricochet: GZ, 'Teleportation Powder': GZ, 'Overheal Shock': GZ, "The Master's Orders": GZ });
gleich('Golden Apple und Charme holen den eigenen Hero für einen Zug zurück', 'rueckleihe', { 'Golden Apple': [0, 1], Charme: [0, 1] });
gleich('Creatures in der Spalte des gestohlenen Heroes gehören dem Dieb', 'platziert', { Boulder: [0, 1, 0], Mummy: [0, 1], Keg: [0, 1, 0] });
gleich('Future Tech Control Device am eigenen, gestohlenen Hero', 'control', { fremd: false, eigen: true, l: [[0, 0]], fuehrt: [0, 1], unterhalt: 1 });
gleich('Slippery Fridge und Fern erreichen den übernommenen Hero', 'umhaengen', { fridge: ['Cute Wings', 'Legendary Sword of a Barbarian King'], fern: ['Fern, the Liberated Fairy', '', 'Fern, the Liberated Fairy'] });
gleich('Divine Gift of Skill wirkt auch an einem übernommenen Hero', 'gabe', [true, true, true, true, true, false]);
gleich('Slippery Whoolmoth trifft gegenüber nur einen gegnerischen Hero', 'gegenueber', [280, 400]);
gleich('Pollution Tokens gehen nicht in die Zonen eines abgegebenen Heroes', 'verschmutzung', [0, 2, true]);
