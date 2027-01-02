'use strict';
// Testrunde 8 (2.1.2027): Funde im Duell. Kleine Partien (`regeln-runde8.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'regeln-runde8.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});

gleich('Pfeil unter Hammer Throw: die gelöschte Karte links davon verschiebt nichts', 'pfeilItemLock', { Juice: ['Acid Vial,Beer,Quick Attack', 'Flame Arrow,Quick Attack', 'Juice'], Beer: ['Acid Vial,Juice,Quick Attack', 'Flame Arrow,Quick Attack', 'Beer'] });
const tauch = k => ({ [`${k} normal`]: [0, 0], [`${k} Stealth`]: [50, 0], [`${k} Jetpack`]: [50, 0], [`${k} tot`]: [50, 150] });
gleich('Dive Down und Jump in the River: wer gewählt werden konnte, wird auch getroffen; Flächenschaden nicht neben einem treffbaren Hero', 'tauchen', { ...tauch('Dive Down'), ...tauch('Jump in the River'), 'Dive Down Butterfly Cloud': [0, 150], 'Dive Down Invisibility': [0, 150] });
gleich('Sword in a Bottle beachtet Butterfly Cloud auch neben zu schwachem Stealth', 'schwertWolke', [0, 100]);
gleich('You are the Chosen One!!!: danach geht keine andere Karte, egal woher', 'chosen', Object.fromEntries(['King Zi', 'Dajan', 'Chaos-Diamond', 'Bifab', 'String of Fine'].map(n => [n, [true, false]])));
gleich('Dajan spielt kein namentlich gesperrtes Artifact', 'dajanName', [true, false]);
gleich('The Hands of Big Gwen lässt sich unter Siege anlegen', 'gwen', 'The Hands of Big Gwen');
gleich('Knight of Kings [B]: Potion Deck und Side Deck offen, Pawn Chain nur mit Pawn auf der Hand', 'knight', { stone: true, edge: true, pawn0: false, pawn1: true });
gleich('„until the beginning of your next turn" schützt noch vor Burn dieses Zugbeginns', 'fristBrand', { ...Object.fromEntries(['Gou', 'Monkee', 'Choir', 'Aquatic', 'Guardian'].map(n => [n, [0, 60]])), nichts: [60, 60] });
gleich('Box Spider legt keine gesperrte Surprise', 'box', [1, 0, 0]);
gleich('Create Secret Room bietet keine gesperrte Karte an', 'geheimraum', ['Bird,Heal', 'Heal']);
gleich('Invisibility fällt ab, wenn der einzige andere Hero (Jack) nicht wählbar ist', 'unsichtbar', ['', 'Invisibility']);
gleich('Swagdri: das Artifact vom Coolness Stack zählt als von der Hand gespielt', 'swagdri', [0, 1]);
gleich('Hammer Throw: jedes gespielte Artifact kostet eine Handkarte', 'itemLock', { Deepsea: [1, 'Glass Sword'], Backpack3: [2, 'Glass Sword'], Backpack2: [0, ''], Modnir1: [1, 'Modnir, Hammer of Coolness'], Modnir0: [0, ''], Boots: [1, ''] });
gleich('Anti Intruder System geht auch unter Hand-Spielsperre ins Deck zurück', 'intruder', [false, true]);
gleich('Jennys Zieh-Sperre meint nur das eigene Deck', 'jenny', { 'Cell Escape deck': true, 'Finders Keepers deck': true, 'Cell Escape true': false, 'Finders Keepers true': false });
gleich('Off with His Head! negiert: keine weitere Action in diesem Zug', 'kopfNegiert', [0, 400, true]);
gleich('Flame Avalanche und Last Resort: das Schadensverbot gilt auch nach einer Negation [negiert, gesperrt]', 'schadenNegiert', Object.fromEntries(['Flame Avalanche', 'Last Resort'].flatMap(k => ['MOE Shield', "The Master's Plan"].map(n => [`${k} ${n}`, [true, true]]))));
gleich('Teleportal: nach Kazena und Jenny spielbar, nicht unter Cats of the Pharaoh und Siege', 'teleportal', { frei: [true, true], Kazena: [true, true], Jenny: [true, true], Cats: [false, false], Siege: [false, false] });
