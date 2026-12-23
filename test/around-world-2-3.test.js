'use strict';
// „Around the World 2": die mittleren Fehler (23.12.2026), gespielt als kleine Partien (`around-world-2-3.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'around-world-2-3.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});
gleich('Potion Launcher und Tuscan Mystic spielen auch andere Karten des Potion Decks, mit Kosten; Mystic löscht danach, was nicht auf dem Brett liegt', 'launcher', [["Bird", ["Magnetic Potion", "Magnetic Potion"], ["Bird"], [], [], 24, 1], ["Icebolt", ["Magnetic Potion", "Magnetic Potion"], [], ["Icebolt"], [], 24, 1], ["Treasure Chest", ["Magnetic Potion", "Magnetic Potion"], [], ["Treasure Chest"], [], 34, 1], ["Snake Race Boat", ["Magnetic Potion", "Magnetic Potion"], [], [], ["Snake Race Boat"], 4, 1], ["Bird", ["Magnetic Potion", "Magnetic Potion"], ["Bird"], [], [], 24, 1]]);
gleich('mystic', 'mystic', [["Bird", ["Acid Vial"], ["Tuscan Mystic", "Bird"], [], ["Magnetic Potion"], 1], ["Icebolt", ["Acid Vial"], ["Tuscan Mystic"], [], ["Icebolt", "Magnetic Potion"], 1], ["Fireball", ["Acid Vial"], ["Tuscan Mystic"], [], ["Fireball", "Magnetic Potion"], 1]]);
gleich('Luck und Preserve Counter folgen der Kontrolle — übernommene Heroes und Creatures in ihrer Spalte gehören dazu, abgegebene nicht', 'zaehler', [[true, false], true, [true, "Bird", false]]);
gleich('Pavi — die beschworene Creature bekommt 1 HP, nicht die Kopie, die sie nachlegt', 'pavi', [1, 30]);
gleich('Puppet-Tokens sind Ziele von Arcane Lamp und Healing Potion, Burn/Poison an ihnen trifft den Pool; ohne Tokens fallen Tri Fecta/Tri Ad auch nach Wiederbelebung und True Form', 'puppets', [3, 350, ["burned", 60], ["poisoned", 30], [0, true, 0], [0, true, 0], ["Tri Fecta, the Puppet Master", 0]]);
gleich('Codumbus unter Siege — die Karte bleibt im Deck, die 2 Karten werden gezogen', 'codumbus', [[true, false, 2], [true, false, 3]]);
gleich('Frog Race Boat verstärkt auch Schaden, der nicht gesenkt werden kann', 'frog', [40, 140]);
gleich('Declare the Winner — ein Opfer, das Guardian Angel zurückholt, ist geopfert: seine Karten werden gelöscht', 'winner', [true, 3, 1]);
gleich('unter Race Boat Captain kosten Boote 4 — auch für Effekte, die nach den Kosten fragen', 'captain', [[4, false, false], [12, true, true]]);
gleich('Nimble und Resilient Monkee — höchstens eine je Zug, auf jedem Weg', 'monkeeLimit', [1, 1]);
gleich('Invest Counter — die der Heroes, die man kontrolliert', 'invest', [["Cheeky Monkee", "übernommen", true], ["Cheeky Monkee", "abgegeben", false], ["Nimble Monkee", "übernommen", true], ["Nimble Monkee", "abgegeben", false], ["Resilient Monkee", "übernommen", true], ["Resilient Monkee", "abgegeben", false], ["Criminal Monkee", "übernommen", true], ["Criminal Monkee", "abgegeben", false]]);
gleich('Muscle Training mit übernommenem Hero — SEIN Artifact zählt', 'muscle', [[["Fighting"], 1], [[], 2]]);
gleich('Elven Forager senkt nur Hand und Deck', 'forager', [0, 0, 1, 1, 1]);
gleich('eine liegende Acid Rain sieht auch die selbst gespielte zweite; die eigene Kopie löst durch ihren eigenen Guss nicht aus', 'acid', [[2, 2, 1], [4, 0, 0]]);
gleich('Navigation — [B] und [W] sind dieselbe Karte', 'navigation', [["Beer", "Quick Attack", "Tea"], ["Pawn of Kings [B]", "Pawn of Kings [W]"]]);
gleich('Deepsea-Limit „1 je Zug" zählt auch eine negiert gelegte Kopie', 'stein', [1, 1, true]);
gleich('No Retreat! negiert das Mischen für Champion, the Eye of the Storm', 'auge', [[1, 0, 170], [1, 2, 70]]);
gleich('Taio bietet keine Surprises aus dem Deck an; 54: Friedhelm mischt das Deck nach dem Suchen', 'suchen', [false, true]);
gleich('Smug Coin rettet vor Gegnerschaden des KONTROLLEURS und vor Bleed, nicht vor eigenem Schaden', 'coin', [1, 0, 1]);
gleich('ein unheilbarer Burn bleibt es auch, wenn ein neuer Burn dazukommt', 'unheilbar', [1, true]);
gleich('Krates greift beim Suchen von Stormkissed Waflav ein', 'krates', ["Stormkissed Waflav", true]);
gleich('der Stun von Thunderstruck Waflav hat eine Quelle (Elusive Hind darf abwehren)', 'thunder', [true, false, 0]);
gleich('das eigene Cardinal Beast in der Zone eines übernommenen Heroes lässt sich aktivieren', 'baihu', ["Cardinal Beast Baihu", true, true]);
gleich('wer Ghuanjuns Treffer mit 1 HP übersteht, gilt danach nicht als sterbend', 'ghuanjun', [1, false, false]);
gleich('Bamboo Staff schlägt nur bei Karten aus der EIGENEN Ablage; 23: Bamboo Shield fragt bei Burn je Hero', 'bamboo', [[true, true], [true, false], [340, 400, 340]]);
gleich('Bomblebee Cluster nicht bei gesperrten Zusatz-Actions und nicht beim bloßen Umsetzen', 'cluster', [true, false, [["Bomblebee"], 0]]);
gleich('Chaorcs — „als geopfert behandelt" ruft Corpse Cannibal; ein sterbender Warg zählt einmal; Calamitusk ruht unter Beschwörungssperre; der zweite Fireballer reagiert', 'chaorc', ["Chaorc Corpse Cannibal", 1, [true, false, "Bird"], 1]);
gleich('Cats of the Pharaoh beschwören nicht über einen Hero, der keine Actions ausführen darf', 'katzen', [true, false]);
gleich('ein von Tempeste Moana erwecktes Equip wechselt mit Bonus und Auslöser den Besitzer', 'moana', [[0, 40, 30], [0, "discard", [0]], [0, "hand", []]]);
gleich('ein vom Weather Orchestra angelegtes Instrument löst für den Spieler aus, dessen Hero ausgerüstet war', 'orchester', ["Rain Viola", [1, 0]]);
gleich('Charme Lv3 kennt seinen Wirker — Androphobia (eine Wahl zwischen eigenen Zielen …) bzw. Blinded greifen', 'charme', [[1, 1], [0, 0]]);
gleich('First Contact prüft die Bedingungen der Creature selbst', 'kontakt', [["Great Immortal Hydra", true, false], ["Cute Phoenix", true, false], ["Albrecht, the Nerd", true, false], ["Skeleton Mage", true, true]]);
gleich('Reaction-Attacks und -Spells melden ihre Treffer (Blade of the Frostbringer, Nieht, Vinepire)', 'epic', [true, true, [150, 75]]);
gleich('stirbt die platzierte Creature sofort, benutzt sie ihren Effekt nicht mehr', 'aeterna', [true, 0]);
gleich('„cannot be Frozen" gilt auch ohne `onPlay` (wiederbelebt / unter The Creepy Clown of Heaven beschworen), ruht aber mit Negation', 'frostfest', [[false, true], [false, true]]);
gleich('Hammer Horse — auch bei offener Anzahl, wenn es bei genau 1 Karte bleibt; nicht bei mehreren; No Retreat! negiert das Mischen', 'horse', [[1, 0, 5], [0, 2, 4], [1, 0, 1], [0, 2, 2], [1, true], [1, false]]);
gleich('Kunagi — je besiegter Creature 1 Karte, gleich womit; die Wiederholung wählt nur Gegnerziele', 'kunagi', [[3, 3], [2, 2], [3, 3], [true, false], false]);
gleich('das Idej Sword kostet am passenden Lord 0, auch wenn der betäubt ist; Kogarasu zählt das Fighting des ausgerüsteten (übernommenen) Heroes', 'schwert', [["Idej Sword - Kogarasu", 0], ["Idej Sword - Kogarasu", 0], ["Idej Sword - Kogarasu", 0], true, false]);

// Gewürze: EINE Rechnung für Deckbauer, Speichern und Side-Deck-Phase (`public/potion-deck-clauses.js`)
test('Secret Spices decken Potions im Main Deck, auch ohne Nicolas; der Client kennt jede Konstante', () => {
  const P = require('../public/potion-deck-clauses.js');
  const DB = Object.fromEntries(require('../data/cards.json').map(c => [c.name, c]));
  const deck = (main) => ({ mainDeck: [...main, 'Bird'], potionDeck: [], sideDeck: [], heroes: ['Gon, the Frostbringer', 'Lord Mithuru, the Rotten Mastermind', 'Taio, the Sun Fencer'].map(hero => ({ hero })) });
  const B = 'Secret Blue Spice', Q = 'Elixir of Quickness', V = 'Poison Vial';
  assert.equal(P.uncoveredMainPotions(deck([B, B, B, B, Q, V]), DB), 0);
  assert.ok(P.uncoveredMainPotions(deck([Q, V]), DB) > 0);
  assert.ok(P.spiceTable(DB)[B].includes(Q));
  const client = require('node:fs').readFileSync(path.join(__dirname, '..', 'public', 'app-shared.jsx'), 'utf-8');
  for (const [, feld] of client.matchAll(/\bPDC\.(\w+)/g)) assert.ok(feld in P, `PotionDeckClauses.${feld} fehlt`);
});
