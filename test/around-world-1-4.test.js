'use strict';
// „Around the World 1": die leichten Fehler (23.12.2026), gespielt als kleine Partien (`around-world-1-4.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'around-world-1-4.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});
// Surprises
gleich('Afflicted Vermin: jede Beschwörung fragt die zweite gesetzte Vermin genau einmal', 'vermin', ['B summoned Bird', 'A summoned Afflicted Vermin', 'B summoned Bird']);
gleich('Bakhm: ohne wirksamen Effekt geht die verdeckte Creature in die echte Surprise Zone', 'bakhmStill', [[['support verdeckt'], true], [['surprise verdeckt'], false]]);
gleich('Bakhm: nach der Übernahme zeigt das Brett dem Besitzer keine Surprise-Plätze mehr', 'bakhmGeklaut', [true, 0]);
gleich('Bounce Trap fragt auch bei einem übernommenen Hero der eigenen Seite', 'bounce', [true, true, ['Bounce Trap']]);
gleich('Cactus Creature nennt eigene Effekte „your …"', 'cactus', ['your "Snowstorm Mischief"', 'the opponent\'s "Snowstorm Mischief"']);
gleich('Man-Eater Birds: auch eine Creature am selben Hero trifft ihn', 'voegel', [1, 1]);
// Zonen
gleich('Barrel Home wirkt sofort wieder, wenn Diver Helmet geht', 'helmFass', [['Diver Helmet', 'Bird', 'Bird'], ['_ZoneBarrel', 'Bird', 'Bird']]);
gleich('Gigalopolis: das Fenster zum Ablegen trägt ihren Namen, nicht Barrel Home', 'helmGiga', ['Gigalopolis, the Mega-City']);
// Preise, Limits, Spielbarkeit
gleich('Capture Net rechnet mit der Stufe auf dem Brett', 'netz', [0, 4]);
gleich('Ferns gewonnener Effekt halbiert die Equip-Kosten', 'pseudoniaFern', [8, 4]);
gleich('Swift Eagle Warrior: Doom Counter und Zuglimit sind auch bei Off Duty verbraucht', 'adler', [[2, false, false], [2, true, false]]);
gleich('Mass Multiplication: eine zweite Kopie auf der Hand ist wählbar', 'masse', [true, ['Mass Multiplication', 'Quick Attack']]);
gleich('You! Help! leuchtet nicht mehr, wenn kein Helfer übrig ist', 'hilfe', [true, false]);
gleich('Pressed Skill ist auch unter Hand-Sperre spielbar', 'gesperrteHand', [false, true, ['Alchemy']]);
gleich('Güldefaber und Teocuilatl: unter Tuscan Aristocrat nicht aktivierbar', 'goldsperre', [[false, false, false], [true, true, true], [false, false, false], [true, true, true]]);
gleich('Thep und Necromancy: unter Knight of Kings [B] nicht aktivierbar', 'schreiber', [[false, false], [true, false]]);
gleich('Resilient Monkee fragt nicht, solange Grinning Cat die Beschwörung sperrt', 'affe', [[0, true], [1, false]]);
// Je Hero einmal
gleich('Learning: eigener und übernommener Hero an derselben Position je einmal', 'lernen', 2);
gleich('Mummy Token: eigener und übernommener Hero an derselben Position je einmal', 'mumie', [true, true, false]);
// Verpufft, negiert
gleich('Excavator Bucket: eine verpuffte Aktivierung zählt als benutzt', 'bucket', [1, true]);
gleich('Memory Wipe fragt nach Blessing of the Sun nicht weiter', 'vergessen', [[1, 5], [3, 2]]);
gleich('Deepsea Stein geht nach No Retreat! in die Ablage', 'stein', [true, false, true, true]);
gleich('Off with His Head! beendet den Zug auch, wenn das Ziel verpufft', 'kopfAb', [1, true]);
// Kampf und Schaden
gleich('Don Quisto: Whirlwind Strike mit genau einem Ziel bekommt den Bonus angeboten', 'quisto', [1, 400]);
gleich('Mean Cute Cat zeigt die echten HP und warnt nicht fälschlich', 'katze', [true, false]);
gleich('Minocrete War Counselor: nur in diesem Zug verletzte Ziele', 'rat', [false, true, [['hero-1-1']]]);
gleich('Deepsea Siren: die Kette Siren → Siren → Hero gibt den Schaden weiter', 'siren', [70, 70, 370]);
// Opfer
gleich('Sacrificial Dagger: die Zone des Opfers ist frei, wenn Skullmael\'s Greatsword fragt', 'dolch', [1, 'Slimy Slime']);
gleich('Sacrificial Dagger: ein gerettetes Opfer löst nichts aus', 'dolchGerettet', [true, true, 0]);
gleich('The Egg of God opfert sich nicht an einem übernommenen Hero', 'ei', 'The Egg of God');
// Soul Shards
gleich('Soul Shard Ib fragt, ob es heilen soll', 'ib', [[1, true], [1, false]]);
gleich('Soul Shard Sah als Khet kann das echte Soul Shard Khet beschwören', 'sahKhet', ['Soul Shard Ka', 'Soul Shard Khet']);
// Kontrolle, Formen, Dauer
gleich('Rescue Mission ohne Umsetzen meldet den Kontrollwechsel (Very Special Prisoner)', 'rettung', [1, 0, 1]);
gleich('True Form: in der Action Phase kein Menü mit nicht nutzbarem Hero-Effekt', 'form', [['Kazena, the Storming Rebel', 'Transform back'], ['Transform back'], 0, false]);
gleich('True Form: nach der Rückverwandlung aus Hulijings Creature-Gestalt stimmen die max HP', 'fuchs', [120, [false, 400, 400]]);
gleich('Unwanted Audience gilt für neue Creatures auch, wenn die Karte die Ablage verlassen hat', 'zuschauer', [[true, true], [true, true]]);
gleich('Weakening Crystal negiert auch einen wiederbelebten Hero', 'kristall', [true, true, true]);
gleich('Reality Crack fragt die Kosten der Area ab', 'riss', [1, 3, ['Pyramid of Schemers']]);
gleich('Barrier of Undying: „owner\'s next turn" ist der Zug des Kartenbesitzers', 'untod', [2, ['Bird']]);
