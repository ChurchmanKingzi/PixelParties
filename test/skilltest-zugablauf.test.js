'use strict';
// Testrunde 6 (1.1.2027): Zugablauf im Skill Test mit drei bis fünf Spielern (`skilltest-zugablauf.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'skilltest-zugablauf.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) { assert.ok(!v?.fehler, `${k}: ${v?.fehler}`); assert.ok(!k.endsWith('_meldungen'), `${k}: ${v}`); }
});

gleich('Solange eine Potion läuft, warten Passen, Aufgeben und Weggang; eine nur geöffnete Zielwahl geht beim Passen zurück auf die Hand', 'freieKarte', {
  passen: [false, true, false, false, 0, true, 1], aufgeben: [750, 1, [0]], gehen: [true, 1, 1, []], ruecknahme: [true, false, true, false, true, 1] });
gleich('Nach Ablauf der Zugzeit spielt die CPU auch eine offene Zielwahl zu Ende; die Bedenkzeit eines anderen zählt nicht mit', 'zeit', {
  zielwahl: [true, 1], untaetig: [true, true], fremdeFrage: [0, null, null, 0, true, true] });
gleich('Fragen an den Zugbeginnen von Round 1: Passen wird abgewiesen, nach Aufgeben beginnt der Nächste, kein Zugbeginn läuft doppelt', 'runde1', { passen: [false, [0, 1], 0, 1, 0], aufgeben: [null, [0, 1], 1, 1, 0] });
gleich('„Immediately end your turn" beendet die Round des Spielers [am Zug, fertig, gezählte Züge]', 'zugende', Object.fromEntries(['Armageddon', 'Phoenix Bombardment', 'Great Offensive', 'Off with His Head!', 'Gate to the Armory',
  'Gigantisaur Chimera', 'Rebelliokai Terror Tengu', 'Gangster Angel', 'Teocuilatl, the Embodiment of Gods'].map(n => [n, [1, true, 1]])));
gleich('Ein Zugende durch einen Effekt in der letzten Aktion der Round überspringt den nächsten Startspieler nicht; jeder Sitz hat eine End Phase', 'reihenfolge', [2, 3, 3, [0, 1, 2, 3]]);
gleich('Wer sich mit einer freien Karte selbst besiegt, ist nicht mehr am Zug', 'raus', [[0], 1]);
gleich('Ein Aufgegebener bekommt auch mit einem lebenden Hero keinen Zug, die Partie läuft weiter', 'aufgegeben', [true, [0, 1, 3, 3, 0, 1, 3, 0], 3]);
gleich('Wer in der Vorbereitung geht, dessen Sitz spielt im Kampf die CPU; wer zurück ist, spielt selbst', 'vorbereitung', [[true, true], [false, false]]);
gleich('Kommt der Mensch zurück, beginnt die CPU keine weitere Karte', 'rueckkehr', [[], true, 0, true]);
gleich('Lizbeth nutzt Spell Schools und aktive Abilities der Heroes jedes Gegners', 'lizbeth', [1, 2, 3].map(d => [true, [['Leadership', d]], true]));
gleich('Betrayal ist gegen jeden Gegner spielbar; nach einer freien Karte gegen einen Spieler sind Karten gegen andere nicht grau', 'spielbar', { betrayal: true, nachLampe: [['Dark Gear'], false] });
gleich('Drei Heroes auf der Hand, einer davon Zhigao: das automatische Aufstellen ergibt ein erlaubtes Brett', 'zhigao', [[true, true, null], [true, true, null], [true, true, null], 'Zamorin, the Spice Rajah']);
gleich('Acid Rain, Ghazma und Resistance („first … every turn") gelten je Round genau einmal im Zug jedes Spielers, auch wenn er wieder an die Reihe kommt', 'jederZug', { abwehr: [[1, false], [2, false], [1, true]], regen: [[0, true], [1, true], [2, true], [0, false], [1, false], [2, false]], ghazma: [[2, 0], [2, 0], [2, 0]] });
gleich('Skeleton Demon antwortet auf eine CPU-Karte noch in deren Auflösung [Fragen: am Zug, beschäftigt], danach am Zug, Schaden', 'folgen', { Boomerang: [[[0, true]], 0, 50], 'Spontaneous Reappearance': [[[0, true]], 1, 50] });
const jeder = ['1@0', '1@2', '2@0', '2@1'];
gleich('Jump in the River, Dive Down, Fun-Fun Circus Clown: jeder Halter wird im Zug jedes Gegners gefragt', 'halter', { 'Jump in the River': jeder, 'Dive Down': jeder, 'Fun-Fun Circus Clown': jeder, audience: true });

gleich('Wer wieder einen lebenden Hero hat, ist zurück im Spiel; Cardinal Beast Baihu verlässt mit seinem Besitzer das Brett', 'wiederda', [[1], ['', 'Bird', ''], true, [], [0, 1, 2, 3], { 0: 1, 2: 2, 1: 3, 3: 4 }]);

gleich('Cheering Rabbit, Idej Sword - Muras: der erste Attack zählt im Zug jedes Spielers für sich', 'ersterWurf', [[1, false], [0, true], [1, false], [0, true], [1, false]]);

test('Duell: die Zugmarke ist genau `gs.turn`, im Skill Test je Spieler am Zug', () => {
  const { zugFeld } = require('../cards/effects/_opp.js');
  assert.strictEqual(zugFeld({ turn: 7, activePlayer: 1 }), '');
  assert.strictEqual(zugFeld({ turn: 7, activePlayer: 2, skillTest: {} }), '@2');
});

test('Vorbereitung: Surprise-Creatures liegen nur verdeckt in Surprise Zones', () => {
  const Rules = require('../public/skilltest-rules.js'), cards = Object.fromEntries(require('../data/cards.json').map(c => [c.name, c])), ps = Rules.emptyPlayer(); ps.heroes[0] = 'Gon, the Frostbringer';
  const nimmt = (n, kind) => Rules.zoneAccepts({ cards }, ps, n, { kind, hi: 0, slot: 0 });
  assert.deepEqual([nimmt('Water Golem', 'support'), nimmt('Water Golem', 'surprise'), nimmt('Bird', 'support')], [false, true, true]);
});
