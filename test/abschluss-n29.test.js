'use strict';
// „Trials and Tribulations": Funde der Abschlussprüfung (23.12.2026), gespielt als kleine Partien (`abschluss-n29.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'abschluss-n29.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});
gleich('Toras trifft mit Ultimate Destroyer Punch nur die Creature (nie mehr als 1 Ziel), jeder andere Hero auch ihren Hero', 'torasFaust', [["", 400], ["", 280]]);
gleich('Kohtas Super-Kill zählt auch bei einem Hero als „defeats a target with an Attack": Explosivo\'s Sword und Skullmael\'s Greatsword lösen aus', 'kohtaHero', [[0, 300, 0], [300, 300, 0], [0, 400, 1]]);
gleich('Jack hat einen Hero besiegt und benutzt danach selbst Alliance: „attach to the user" ist keine Wahl', 'jackAllianz', [0, ["Alliance", "", ""], false]);
gleich('Bow of the Hunt Goddess: der Pfeil aus dem Deck kostet unter Rusting Crystal das Doppelte, wie einer aus der Hand', 'bogenPreis', [[10, 300], [10, 300]]);
gleich('Dritter Ferocious Tiger Kick: betäubt auch eine Creature, die gerade erst von einer Negation frei wurde', 'trittCreature', [[true, false], [true, true]]);
gleich('Darions Equip-Stapel: Cloak of Edge zählt als Ability, Artifact-Effekte bieten sie in der Rückfrage nicht an', 'stapelUmhang', [["Wanted Poster", "Club of Gobbo"], ["Wanted Poster", "Club of Gobbo"], ["Wanted Poster", "Club of Gobbo"]]);
gleich('Liegt Cloak of Edge zuunterst im Stapel, bleibt für „any card" die Wahl unter allen Karten des Stapels', 'stapelUnten', [[["Cloak of Edge", "Wanted Poster", "Club of Gobbo"], "Cloak of Edge+Wanted Poster"], [["Cloak of Edge", "Wanted Poster", "Club of Gobbo"], "Cloak of Edge+Wanted Poster"], [["Cloak of Edge", "Wanted Poster", "Club of Gobbo"], "Cloak of Edge+Wanted Poster"]]);
gleich('Definitely not Andras: Explosivo\'s Sword explodiert erst, wenn seine Attack alle Ziele getroffen hat (nur sein eigener Kill zieht Karten)', 'andrasExplosion', [["Attack", "Attack", "Attack", "Explosivo's Sword", "Explosivo's Sword"], 1, [0, 0, 200]]);
gleich('Santa Klaus: die gerade auflösende eigene Attack ist keine Reservekarte, mit nur einer weiteren Karte wirkt er keine Reaction', 'santaReserve', [[false, 0], [true, 2]]);
gleich('Rakah bekommt für einen geopferten Clone die HP des Vorrats, den er mit seinem Hero teilt', 'rakahKlon', [100, 0]);
gleich('Xiong und Looting: liegt die Karte in beiden Ablagen, wählt der Spieler, aus welcher er sie nimmt', 'beideAblagen', [[2, true, false], [2, false, true]]);
gleich('Attack of a God: liegt nur Gigalopolis, ist die Karte grau (0 Areas, keine Wirkung)', 'gottGigalopolis', [[true, false, 400], [false, true, 200]]);
gleich('Schadensvorschau: Definitely not Andras zeigt höchstens 100, ein Grundschaden von 0 zeigt den Bonus von The Master\'s Sword', 'vorschau', [["Delete 10 cards and deal 100 damage to a target.", 100], ["Deal 50 (0+50) base ATK damage.", 50], ["Deal 80 damage to a target.", 80]]);
