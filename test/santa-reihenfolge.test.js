'use strict';
// Spielgestalter 26.12.2026 (Santa Klaus): „Attack/Spell wählen, Handkarten wählen, Attack/Spell wird dem Gegner gezeigt, Handkarten fliegen und sind übergeben, DANN resolved der Spell/die Attack.“
// Saint Nicolas „genauso“ (Spielgestalter 26.12.2026): seine Potion geht vor der Wirkung jeder Action.
// Santa zahlt auch für Beschwörungen (26.12.2026), wenn ER sie ausführt.
// Gespielt als kleine Partien (`santa-reihenfolge.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'santa-reihenfolge.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});
gleich("Spell mit Ziel (Fireball): gezeigt, übergeben, dann erst Bilder und Schaden", 'spell', [["gezeigt", "gabe", "wirkt"], 2, 2]);
gleich("Attack (Quick Attack): ebenso", 'attack', [["gezeigt", "gabe", "wirkt"], 2, 2]);
gleich("Spell ohne Zielwahl (Armageddon): ebenso, das erste Bild der Karte wartet", 'ohneZiel', [["gezeigt", "gabe", "wirkt"], 2, 3]);
gleich("Spell, der nur zieht (Supply Chain): erst übergeben, dann ziehen (gezogene Karten zahlen nie)", 'ziehen', [["gezeigt", "gabe", "wirkt"], 5, 2]);
gleich("Abbruch der Kartenwahl oder der Zielwahl: nichts gezeigt, nichts übergeben, die Karte bleibt auf der Hand", 'abbruch', [[[], 5, 0], [[], 5, 0]]);
gleich("In der Kette negiert: die zwei gewählten Karten gehen trotzdem", 'negiert', [2, 2]);
gleich("Reaction (Fireshield): erst übergeben, dann ihr Schaden", 'reaction', ["gabe", "gabe", "schaden"]);
gleich("Learning: jeder der beiden Spells zahlt vor seiner eigenen Wirkung", 'learning', [["gabe", "gabe", "schaden", "gabe", "gabe", "schaden"], 4]);
gleich("Ist eine gewählte Karte bis zur Übergabe weg, wählt er Ersatz", 'ersatz', [2, 2, false]);
gleich("Saint Nicolas, Spell: erst geht die Potion, dann wirkt der Spell", 'nicSpell', [["gabe", "wirkt"], 1, 1]);
gleich("Saint Nicolas, Attack: ebenso", 'nicAttack', [["gabe", "wirkt"], 1, 1]);
gleich("Saint Nicolas, Beschwörung: die Potion ist übergeben, bevor die Creature landet", 'nicCreature', [["gabe", "wirkt"], 1, 1]);
gleich("Saint Nicolas, Ability mit Action-Kosten (Adventurousness): ebenso", 'nicAbility', [["gabe", "wirkt"], 1, 1]);
gleich("Saint Nicolas, Necromancy: ebenso", 'nicNecromancy', [["gabe", "wirkt"], 1, 1]);
gleich("Saint Nicolas, Creatures, die sich selbst beschwören (Resilient Monkee, Pyramid of Schemers, Elven Druid): ebenso, eine Potion je Action", 'nicSelbst', [[["gabe", "wirkt"], 1, 1], [["gabe", "wirkt"], 1, 1], [["gabe", "wirkt"], 1, 1]]);
gleich("Saint Nicolas, geschenkte Action (Coffee): ebenso", 'nicCoffee', [["gabe", "wirkt"], 0, 1]);
gleich("Saint Nicolas: Abbruch der Potionwahl, der Zielwahl oder der Opferwahl kostet nichts", 'nicAbbruch', [[[], 2, 0], [[], 2, 0], [[], 2, 0]]);
gleich("Saint Nicolas, in der Kette negiert: die Potion geht trotzdem", 'nicNegiert', [1, 1]);
gleich("Santa Klaus, Beschwörung von der Hand: beide Karten sind übergeben, bevor die Creature landet", 'sanHand', [["gabe", "gabe", "landet"], 3, 2, ["Bird"]]);
gleich("… Creature, die sich selbst beschwört (Resilient Monkee): ebenso", 'sanMonkee', [["gabe", "gabe", "landet"], 3, 2, ["Resilient Monkee"]]);
gleich("… Beschwörung durch eine Creature „with the corresponding Hero“ (Elven Druid): ebenso", 'sanDruid', [["gabe", "gabe", "landet"], 3, 2, ["Elven Druid", "Elven Forager"]]);
gleich("… Necromancy: ebenso", 'sanNecromancy', [["gabe", "gabe", "landet"], 3, 2, ["Bird"]]);
gleich("… geschenkte Action (Coffee): ebenso", 'sanCoffee', [["gabe", "gabe", "landet"], 3, 2, ["Bird"]]);
gleich("… Monster in a Bottle und Tamed Primordium: jede beschworene Creature kostet zwei Karten", 'sanPrimordium', [["gabe", "gabe", "landet", "gabe", "gabe", "landet"], 1, 4, ["Tamed Primordium", "Archer"]]);
gleich("… Biomancy: ebenso", 'sanBiomancy', [["gabe", "gabe", "landet"], 3, 2, ["Healing Potion"]]);
gleich("… seine Surprise-Creature: zwei Karten, vor der Landung", 'sanSurprise', [["gabe", "gabe", "landet"], 3, 6, ["Pure Advantage Camel"]]);
gleich("… Forceful Revival: zwei Karten für die Attack, zwei für die Creature", 'sanRevival', [["gabe", "gabe", "gabe", "gabe", "landet"], 3, 4, ["Bird"]]);
gleich("… Monster in a Bottle: „summon“ kostet zwei Karten (die Potion selbst zählt nicht als Reserve), „place“ in seine Zone (Drill Sergeant) nichts", 'sanFremd', [[["gabe", "gabe", "landet"], 3, 2, ["Bird"]], [[], 3, 0, []], [["landet"], 5, 0, ["Drill Sergeant", "Bird"]]]);
gleich("… unter zwei Karten kann er nicht beschwören; Abbruch der Karten- oder Opferwahl kostet nichts", 'sanTor', [[[], 2, 0, []], [[], 1, 0, []], [[], 1, 0, []], [[], 0, 4, []], [[], 6, 0, []], [[], 6, 0, ["Bird", "Bird"]]]);
gleich("… Beschwörung negiert (Off Duty): die Karten gehen trotzdem", 'sanNegiert', [3, 2, []]);
gleich("… negierter Santa: kein Preis", 'sanStill', [["landet"], 5, 0, ["Bird"]]);
