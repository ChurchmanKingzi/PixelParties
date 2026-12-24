'use strict';
// Clash of Heroes: leichte Fehler, gespielt als kleine Partien (`coh-4.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'coh-4.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});

gleich("Gon verlängert auch den Frost einer eigenen Karian, egal wer links steht", 'gon', [2, 2]);
gleich("Inya bietet ihren Buddy auch in einer zusätzlichen Support Zone an", 'inya', [0, "", 1, "Burning Finger"]);
gleich("Inya fragt nicht, solange keine Creature beschworen werden darf", 'inyaSperre', [0, 1]);
gleich("Andras darf Animal Training und Tail Slap auf ein zweites Ziel ausdehnen; der Gegner wählt bei Tail Slap nur einmal", 'andras', {"Animal Training": [100, 100, 0, 0], "Tail Slap": [150, 150, 0, 1]});
gleich("Bartas bietet beim gelernten Alice-Effekt kein wirkungsloses zweites Ziel an", 'bartas', [true, true, 0]);
gleich("Eine übernommene Alice füllt nicht den Orb einer eigenen Beato", 'aliceOrb', [true, 0, 0]);
gleich("Alex fragt unter Knight of Kings [B] nichts", 'alex', [true, false]);
gleich("Kassaran fragt nicht nach einer Kopie, die nicht aus dem Deck darf", 'kassaran', [1, 0]);
gleich("Mizune ist unter einer Ziehsperre grau, außer die Surprise wirkt beim Gang in die Ablage", 'mizune', [true, false, true]);
gleich("Omikron ist unter einer Beschwörungssperre grau", 'omikron', [true, false]);
gleich("Trade ist unter Knight of Kings [B] nicht nutzbar", 'trade', [true, false]);
gleich("Cure leuchtet nur mit einem anderen, heilbaren Ziel", 'cure', {"verbündeter": [true, true], "nurNutzer": [false, false], "unheilbar": [false, false]});
gleich("Beer leuchtet nur mit einem heilbaren Ziel", 'beer', [false, true, true]);
gleich("Slow und Rain of Spores sind grau, wenn es nichts abzuwerfen gibt", 'leereHaende', [true, true, false, true, true, false]);
gleich("Die zweite Aktion von Soul Shard Ba lässt nur Abilities ihres Heroes leuchten", 'soulShardBa', [[0, 1], [0], false, true]);
gleich("Dajan bietet nur Artifacts an, die er auch spielen kann", 'dajan', {"Secret Blue Spice": [false, false], "Secret Spice Jar": [false, false], "Open Invitation": [false, false], "Difficulty Lever": [false, false], "Mysterious Core": [true, true]});
gleich("Giga Steroids aus dem Deck geben die zweite Aktion", 'dajanSteroids', [true, 3, true, true, ["Giga Steroids"]]);
gleich("Sabrina bietet Water Golem nur mit einem Platz für ihn an", 'sabrina', [null, ["equip-0-1-0"], ["equip-0-0-1"]]);
gleich("Elixir of Immortality: bei Gleichnamigen wählt man, welche Kopie zurückkommt", 'elixir', [["Haressassin", "", ""], ["Hero 1 (Gon, the Frostbringer), Support Zone 1", "Hero 2 (Zamorin, the Spice Rajah), Support Zone 1"], ["", "Haressassin", ""]]);
gleich("Energy Drain: eine Negation verhindert auch die Heilung, der Schaden folgt der echten Heilung", 'drain', {"normal": [100, 50, 50, 50, 70], "teil": [50, 25, 25, 25, 95], "voll": [0, 0, 0, 0, 120], "ring": [0, 0, 0, 0, 120], "ida": [100, 50, 0, 0, 120]});
gleich("Artifacts aus Crestinas Vorrat zählen alle Handkarten als andere und werden ausgegraut, wenn sie nicht gehen", 'vorrat', {"money": [false, true, 1], "moneyLeer": [true, false], "moneyBeide": [false, true], "shardLeer": [true, false], "wheels": [true, 1, 3, ["Wheels", "Quick Attack"]], "gem": [true, true], "steroids": [true, 1, true], "pier": [true, 1, ["Smuggler's Pier"]], "stab": [true, 1, 2, ["Staff of Uncontrollable Destruction", "Staff of Uncontrollable Destruction"]]});
gleich("Eine zweite Shard of Chaos ist ein löschbares Artifact", 'shards', [false, true]);
gleich("Holy Selection mit Ida bietet auch eine gestohlene Creature an", 'holy', [["hero-0-1", "equip-1-0-0"], null]);
gleich("Chain Lightning lässt sich nicht durch einen Abbruch verpuffen", 'chain', [true, true, true]);
gleich("Invisibility geht, sobald der letzte andere Hero übernommen wird", 'unsichtbar', ["", false]);
gleich("Güldefaber darf seinen 20-Gold-Effekt mit jeder Aktion nutzen", 'gulde', [true, true, 40]);
