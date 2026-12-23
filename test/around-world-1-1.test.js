'use strict';
// „Around the World 1": schwere Fehler und Entscheidungen des Spielgestalters vom 23.12.2026, gespielt als kleine Partien (`around-world-1-1.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'around-world-1-1.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});
gleich('Cosmic Exploding Skull: jede Kopie fällt genau einmal', 'skulls', [2, 1, "||", []]);
gleich('Jungle Moat: Cute Cat stirbt genau einmal', 'moatHero', [1, []]);
gleich('Sinister Idol nimmt die oberste Kopie, auch mit Performance dazwischen', 'abilityOben', [10, ["Trade", "Performance"]]);
gleich('Royal Corgi löscht mitten im Zug keine Handkarten', 'corgi', [15, 0]);
gleich('Pollution Tokens: das Handlimit greift bei jedem Weg auf die Hand sofort', 'pollutionLimit', [3, true]);
gleich('Divine Gift of Time rettet alle Karten mit einer Frage', 'giftOfTime', [1, 7, ["Divine Gift of Time"]]);
gleich('Mana Beacon: null Karten erlaubt, danach nur Pollution-Spells', 'beacon', [true, false]);
gleich('Call of the Deepsea bietet die gerade gespielte Creature nicht an', 'callDeepsea', [1, []]);
gleich('Warrior of Teocuilatl schützt nicht vor Opferkosten', 'warriorOpfer', [0, "||", "Archer of Teocuilatl||", []]);
gleich('Quetzahuitl fragt trotz Elixir of Immortality und lässt es dann liegen', 'quetza', [[true, ["Quetzahuitl, Receiver of Sacrifices", "-", "-"], null, 1], [true, ["Gon, the Frostbringer", "-", "-"], null, 0]]);
gleich('Punch in the Box: Hälfte des wirklich zugefügten Schadens, auch bei tödlichen Treffern', 'punch', [[250, 325], [0, 375]]);
gleich('White Sacrificial Bull hält den Spieler im Spiel', 'bull', [[], [0]]);
gleich('Aligning Goals leiht nur den Effekt, keine Kontrolle', 'aligning', [1, null, true, []]);
gleich('Learning auch nach einem negierten Spell', 'learning', [true, ["The Master's Plan"]]);
gleich('Blessing of the Sun gegen Sparky Slime: Hero negiert, Abilities bleiben', 'blessing', [[true, false], [true, true]]);
gleich('Blessing of the Sun gegen Soul Absorption', 'blessingSoul', ["230", "000"]);
gleich('Cold Coffin auf gefrorene Ziele: der höhere Timer gilt', 'coffin', [[true, 10000], 2, true, true]);
gleich('Reincarnation belebt auch gegnerische Heroes', 'reincarnation', [true, ["hero-0-1", "hero-1-0"], 400]);
gleich('Loot the Princess: die Beute reagiert nicht auf denselben Schlag', 'lootHat', ["Hat of Madness||", 0]);
gleich('Loot the Princess mit Mind Control: der aktuelle Beherrscher des Nutzers bleibt es', 'lootMind', [["Mind Control||", 0, null, 0], ["Mind Control||", 0, 0, 1], ["Mind Control||", 0, 0, 1]]);
gleich('Off with His Head! negiert: kein Zugende, die Action bleibt', 'offNegiert', [0, 400, true]);
gleich('Party Crasher: auch bei besiegten Heroes, nicht bei Kosten', 'crasher', [[1, 0], [1, 0], [0, 0]]);
gleich('Hat of Madness reagiert auf Reactions aus der Hand und auf Surprises', 'hut', {"audience": 1, "time": 1, "guardian": 1, "dive": 1, "town": 1, "batling": 1, "Toxic Trap": 1, "Bluff": 1, "Jumper Spider": 1});
gleich('Test Flight und Anti Magic Shield: Stufenvergleich, ohne Magic Arts zählt 0', 'stufenvergleich', [280, 400, 280, 400]);
