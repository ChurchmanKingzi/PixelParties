'use strict';
// „Around the World 2": die leichten Fehler (23.12.2026), gespielt als kleine Partien (`around-world-2-4.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'around-world-2-4.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});
gleich('Sculpture Guards: gegen Frost Breaker nicht aktivierbar (er taut zuerst auf); 179: bei Heat Wave nur für Ziele, die Schaden nehmen', 'guards', [["Frost Breaker", 0, 100], ["Heat Wave", 0, 400], ["Heat Wave", 2, 400]]);
gleich('Monkees „as an additional Action" werden nicht angeboten, wenn die Zahlung Kent überziehen (und damit alle Actions sperren) würde', 'kent', [[false, true], [true, false]]);
gleich('Race Boat Captain — Darion zahlt für ein Boot von der Hand die Hälfte von 4, für eins aus dem Deck die Hälfte des gedruckten Preises', 'darion', [2, 6]);
gleich('Tempeluna — nach dem Anlegen einer Fee ist ihr Effekt diesen Zug grau', 'tempeluna', [true, "Jenny, the Class Fairy", 0]);
gleich('Champion, the Eye of the Storm — mit Distracting Crystal auf der eigenen Hand fragt es nicht', 'auge', [true, false]);
gleich('gesperrte Stapel (Knight of Kings [B]) — nichts anbieten, was nicht ausführbar ist', 'kings', [true, [false], [0, ""], [0, 0]]);
gleich('Xuanwu unter fremder Kontrolle benutzt die Ablage des Kontrolleurs', 'xuanwu', [[], []]);
gleich('Perilous Journey macht auch einen schon liegenden Burn unheilbar', 'burn', [true, true]);
gleich('Omikrons Illusion zählt mit dem Ende ihrer Negation als viertes Cardinal Beast', 'omikron', [false, false, 0]);
gleich('Cardinal Beasts bleiben unbetroffen — Marken, Level, Demon Counter und max. HP', 'cardinal', [[0, true], 0, [50, false], 1, 20]);
gleich('Ghuanjun — die Zielwahl nennt den Schaden, den er wirklich verursacht', 'ghuanjun', ["80", 80]);
gleich('Bamboo Shield schützt keinen Hero, den der Gegner kontrolliert', 'schild', [1, 0]);
gleich('zwei Tushus — nur der vorgemerkte bekommt das Scroll Token', 'tushu', ["", "Fireball"]);
gleich('The Weather Orchestra — Artifacts mit Kosten 0 zählen mit; ein von Moana erwecktes Instrument ist wählbar', 'orchester', [["Charm of Balance", "Explosivo's Sword", "The Weather Orchestra"], [true], true, ""]);
gleich('Prophecy of Tempeste — kein Angebot bei 0 Schaden; Zielzonen und Spielbarkeit nach Kontrolle', 'prophecy', [0, 1, [], ["Prophecy of Tempeste"]]);
gleich('Dance of the Flame Pillars in Runde 1 — nur das geschützte Ziel fällt weg', 'ersteRunde', [300, 400]);
gleich('Looming Threat ist gesperrt, solange eine diesen Zug aufgedeckte Karte (Luna Kiai) in der Hand liegt', 'looming', [false, true]);
gleich('Idej Sword - Muras — nach einer Attack auf anderem Weg steht keine Zusatzaktion mehr da', 'muras', [true, true, 0]);
gleich('Idej Sword - Onima — nach Kontrolle: mein Hero beim Gegner löst aus, sein Hero bei mir nicht', 'onima', [[1], [], 0]);
gleich('Off Duty mischt auch eine als Reaktion beschworene Creature (Courtly Kirin) ins Deck', 'offduty', [true, false, false]);
gleich('Reunion ist gesperrt ohne Creature im Stapel, ohne freie Zone oder unter einer Beschwörungssperre', 'reunion', [false, true, true, true]);
gleich('Backup Bakus fragt unter Siege nicht (die Karte käme nicht aus der Ablage)', 'bakus', [1, 0]);
gleich('Yukana wirkt die geprüfte Kopie (Stufe 2), nicht die auf 0 gesenkte', 'yukana', 2);
gleich('Dream World Switcheroo wird bei Anhang-Spells nicht angeboten', 'switcheroo', [0, 1]);
gleich('Vullary bietet unter Grinning Cat keine andere Creature an', 'vullary', [["Bird"], ["Grinning Cat"]]);
gleich('Smugbeths geliehene Abilities ruhen, wenn sein Hero Webbed ist', 'smugbeth', [1, 0]);
gleich('Colored Snow fragt bei leerem Potion Deck nicht', 'schnee', [1, 0]);
gleich('Chilly Wizard — bei vollen eigenen Zonen direkt zum Gegner; Mischief Invasion bietet auch gegnerische Zonen an', 'wizard', [true, true, true, ["Mischief Militia - Chilly Wizard", 1, 0], ["Bird", "Bird", "Bird"], "Mischief Militia - Chilly Wizard", 1, ["", "", ""]]);
gleich('ein erneuerter Freeze zählt weiter als „already Frozen during your last turn"', 'erneuert', [true, 10000, true]);
gleich('Weapon Unleashing — das Abzeichen „Second Action" endet mit dem Zug', 'abzeichen', [true, true, false]);
gleich('Cute Spider — reine Kettenreaktionen bietet sie nicht an; bei mehreren möglichen Heroes wählt der Spieler', 'spinne', [["Reverse Trap", 0, []], ["Lunar Eclipse", 0, []], ["Mountain Tear River", 2, ["hero-0-0,hero-0-1", "hero-1-0,hero-1-1", "hero-1-1,hero-1-2"]]]);
