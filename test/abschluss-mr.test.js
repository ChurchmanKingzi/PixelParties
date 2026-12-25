'use strict';
// „Trials and Tribulations": Funde der Abschlussprüfung (23.12.2026), gespielt als kleine Partien (`abschluss-mr.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'abschluss-mr.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});
gleich('The Spawn Mother, Plant Golem, The Creepy Clown of Heaven: ihr Effekt als erste Action lässt die zweite (Duigno, Giga Steroids) offen, zählt als Action (Flashbang) und ist auch negiert die erste Action', 'effektAlsErsteAction', [[3, "", true, 4, false], [3, "", true, 4, false], ["", true, 4], ["", true, 4], ["", true, 4], [false, 3, true, 4], [1]]);
gleich('Charme 1 kopiert in der Action Phase eine Ability mit Aktionskosten: das ist die erste Action, Duignos zweite bleibt offen und ist danach verbraucht', 'charmeErsteAction', [true, 34, 3, true, 4, false]);
gleich('Nach Adventurousness als erster Action endet die Action Phase mit dem zweiten Spell bzw. der zweiten Attack', 'zweiterSpell', [[3, true, 4], [3, true, 4]]);
gleich('Buttap: Schaden nach der aktuellen Stufe genau der obersten Karte (Elven Forager senkt Elven Druid auf 1)', 'buttapStufe', [50, 100]);
gleich('Summoning Instructions deckt „level 3 or lower" nach der aktuellen Stufe: Phatnir mit 5 Karten im Coolness Stack ist Stufe 3', 'anleitungStufe', [[3, true], [4, false]]);
gleich('Inconspicuous Lawn Gnome auf der Hand mit Stufe 3: Rocky Slime darf ihn senken, Stellan nimmt ihn nicht mehr als Level-0-Creature', 'gnomAufDerHand', [[false, 0, 1, "Inconspicuous Lawn Gnome"], [true, 2, 0, ""]]);
gleich('„If you do": Moonlight Butterfly, Wendy, Divine Gift of the Deepsea wirken nicht weiter, wenn die Creature gelöscht statt zurückgegeben wird (Ankhota, Bottomless Sand Hole, Vampire on Fire)', 'geloeschtStattZurueck', [[false, 0, false, 0, ""], [false, 0, false, 0, ""], [false, 0, false, 0, ""], [true, 150, true, 1, "Archer"]]);
gleich('Vampire on Fire löscht die genommene/zurückgeholte Karte: Infiltration lässt den Gegner nicht ziehen, Jenny zieht nichts, Spirit of the Shattered Trident gibt kein Gold', 'vampirWennDuDas', [[0, 0, 1, [0, false, true], [0, false, true]], [1, 1, 3, [5, true, false], [5, true, false]]]);
gleich('Blackport Soldier #55: die eigenen Effekte einer Creature wirken auf sie selbst (Rückkehr auf die Hand, Status, Selbstopfer, eigener Brand); eine zweite Kopie und jede andere Karte prallen ab', 'blackportEigene', [[true, 1, true, 150, [20, true], ["", 400], 150, [180, true], 240], [true, 1, true, 150, [20, true], ["", 400], 300, [300, false], 240]]);
gleich('The Spawn Mother: nutzt der Gegner sie nur geliehen (Lovely Teddy, Singing), geht sie auf die Hand ihres Kontrolleurs; gestohlen auf die Hand des neuen Kontrolleurs', 'spawnMotherGeliehen', [[false, true], [true, false]]);
gleich('Eine auf Brett oder Hand geänderte Stufe (Inconspicuous Lawn Gnome) ändert nie das „original level": Embodiment of Biseria, Dark Deepsea God, Shiny Slime, Splashy Slime, Dark Gear, Diamond', 'gnomOriginal', [[6, 6, 3], false, 2, 0, 0, 8, [3, 0], [0, true]]);
gleich('Gerrymander legt seinem Besitzer auch das „you may" von Hammer Horse und Sky Archeologist des Gegners vor', 'gerryMay', [[[1, true]], [[1, true]]]);
gleich('White Sacrificial Bull: Frozen, Stunned oder negiert zählt er nicht als Hero — ohne lebenden Hero verliert sein Spieler, auch wenn der Bull erst danach eingefroren wird', 'bullNegiert', [[null, null], ["negated", 0], ["frozen", 0], ["stunned", 0], ["danach", null, 0]]);
