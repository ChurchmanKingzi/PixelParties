'use strict';
// „Trials and Tribulations": Funde der Abschlussprüfung (23.12.2026), gespielt als kleine Partien (`abschluss-n11.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'abschluss-n11.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});
gleich('Hatusbal: die Bonuskarte kommt erst nach dem ganzen Effekt (Kitsune wirft sie nicht mit ab, Tanuki Escape sucht vorher, Orphy fragt nach dem Nachziehen der Leadership); unter dem Stab fällt sie aus', 'hatusbalDanach', [["deck_search", "deck_search", "kitsune_transformation", "hatusbal_draw1"], 2, 3, ["deck_search", "deck_search", "tanuki_escape", "hatusbal_draw1"], 6, ["Orphy sieht", 6], 8, ["staff_of_the_teleporter2", "hatusbal_draw0"], 3]);
gleich('Zielwahl von Creature-Effekten: die Schadenszahl stimmt (Boni des Heroes zählen nicht mit, Angler Angels +50 schon, nur beim ersten Treffer im Zug, nach dem Verdoppeln und nicht unter Spirit of the Ultimate Gun)', 'schadensVorschau', [["Fun-Fun Circus Strongman", "Frog Race Boat", [["30", 30]]], ["Fun-Fun Circus Strongman", "Angler Angel", [["80", 80]]], ["Elven Archer", "Angler Angel", [["100", 100]]], ["Elven Leader", "Angler Angel", [["100", 100], ["50", 50]]], ["Elven Archer", "Spirit of the Ultimate Gun", [["100", 100]]], ["Cosmic Skeleton", "Angler Angel", [["200", 200]]], ["Lunatic Golem", "Angler Angel", [["150", 150]]], ["Disgruntled Forest Warden", "Angler Angel", [["200", 200]]]]);
gleich('Zurückmischen unter Tuscan Artist (Orphy, Elana, Staff of the Teleporter, Crescent Moon): werden genau 2 oder 3 Karten nicht nachgezogen, warnt es vorher; „Back" führt zurück, nichts ist verloren', 'mischWarnung', [["Bonded Companion Orphy", "no", 1, 4], ["Bonded Companion Orphy", "yes", 1, 2], ["Staff of the Teleporter", "no", 1, 5], ["Staff of the Teleporter", "yes", 1, 2], ["Lunatic Cycle - Crescent Moon", "no", 1, 3], ["Lunatic Cycle - Crescent Moon", "yes", 1, 1], ["Elana, the Rocky Rebel", "no", 1, 2], ["Elana, the Rocky Rebel", "yes", 1, 0]]);
gleich('Sparkfly Queen: Architect-Gabe nur, wenn sie wirklich Karten zieht; „Potion" nimmt nur Potions aus dem Hauptdeck (Nicolas), nie aus dem Potion Deck (Entscheidung 182)', 'queenModi', [[1, false, false, false, 2], [4, false, true, true, 4], [4, true, false, false, 2], [6, true, true, true, 6], [["Acid Vial"], ["Bottled Flame"], false, false]]);
gleich('Sparkfly Queen: eine genommene Surprise bleibt am Hero der Queen um 3 Stufen gesenkt, wenn er sie setzt — er kann sie aktivieren; ein anderer Hero nicht', 'queenSurprise', [["Booby Trap", 0, true, 0, 1, 300], ["Firewall", 0, true, 0, 1, 300], ["Booby Trap", 1, true, 1, 0, 400]]);
gleich('Shroomasaur mit dem Namen einer Elven-, Cardinal-Beast- oder Circus-Creature zählt als solche: der Rider kommt, das vierte Cardinal Beast gewinnt, der Director reagiert auch bei Tod durch Schaden', 'shroomNamen', [["Elven Archer", 1, 0, "Elven Rider", false], ["Fun-Fun Circus Clown", 0, 2, "", true], ["Bird", 0, 0, "", false], ["Baihu", {"w": 0, "r": "cardinal_beast"}], ["Zhuque", null]]);
gleich('Fun-Fun Circus Director: fällt er im selben Schlag wie eine andere Circus-Creature, reagiert er nicht — gleich, in welcher Zone er liegt', 'directorFaelltMit', [[0, ["Heal", "Heal"], 0], [0, ["Heal", "Heal"], 0], [2, ["Fun-Fun Circus Strongman"], 3]]);
gleich('Eine negierte oder gefrorene Sparkfly gibt der Queen keine Gabe; eine negierte Greatmaw Remora ist im Beschwörungszug kein Opfer und geht später in die Ablage statt gelöscht zu werden', 'negierteOpfer', [[false, "Sparkfly Queen", {"worker": true}], [true, "Sparkfly Queen", {}], ["Necromancy", "Sparkfly Queen", {}], ["Greatmaw Shark", "Greatmaw Shark"], [0, [], ["Greatmaw Remora"]], [1, ["Greatmaw Remora"], []], [false, ["Bird"]], [true, ["Bird"]]]);
gleich('Tuscan Artist und Tuscan Aristocrat sperren nichts mehr aus, solange The Creepy Clown of Heaven ihren Effekt negiert (Adventurousness bringt Gold, Leadership warnt nicht und zieht)', 'tuscanUnterClown', [[false, false, 4, 1, 2], [true, true, 14, 0, 4]]);
