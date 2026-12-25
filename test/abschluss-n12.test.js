'use strict';
// „Trials and Tribulations": Funde der Abschlussprüfung (23.12.2026), gespielt als kleine Partien (`abschluss-n12.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'abschluss-n12.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});
gleich('Homecoming holt die Creature auch dann auf die Hand, wenn eine Karte sie auf eigenem Weg wegräumt (Hulijings Creature am Zugende, Detection, Monster Nest)', 'heimkehrWege', [[true, false, [], 1], [["Pure Advantage Camel"], ["Homecoming"], ["", "", ""]], [true, [], 1]]);
gleich('Homecoming fragt nicht, wenn eine Creature nur in die Surprise Zone umgesetzt wird (sie bleibt auf dem Brett)', 'heimkehrUmsetzen', [0, true, ["Pure Advantage Camel"]]);
gleich('Teleport: Sids Nutzungsrecht an seiner Beute, verbrauchte „once per turn"-Effekte und der zweite Zug des Heroes ziehen mit ihm um', 'teleportMarken', [[false, true], 140, [true, true]]);
gleich('Sid: vor der Starthand genommene Karten sind nicht gezogen — Glimpse of the Future fragt nur, wenn sie wirklich gezogen wurde', 'sidStarthand', [[true, 0], [true, 1]]);
gleich('Heldentod: neben einer von Moana erweckten Ausrüstung geht die gleichnamige normale in die Ablage, die erweckte bleibt', 'heldentodGleicherName', [[["", "The Brewer's Blade", ""], [1], ["The Brewer's Blade"]], [["The Brewer's Blade", "", ""], [0], ["The Brewer's Blade"]]]);
gleich('Create Secret Room: „Activate now" nur für Surprises, die etwas bewirken können; wartet eine auf einen anderen Auslöser, wählt der Nutzer ihr Ziel frei', 'geheimraum', [["Booby Trap", "hand,activate,no", 0, 0], ["Anti Grav Trap", "hand,activate,no", 1, 0], ["Bounce Trap", "hand,activate,no", 1, 0], ["Noble Mummy Guards", "hand,activate,no", 0, 0], ["Reflection", "hand,no", 0, 1], ["Cybug BEE", "hand,no", 0, 1], ["Cybug LADYBUG", "hand,no", 0, 1], ["Reverse Trap", "hand,no", 0, 1], ["Defending the Gate", "hand,no", 0, 1]]);
gleich('Madame Guillotine: legt ihr eigener Creepy Clown eine Creature auf meine Seite, ist das kein Platzieren des Gegners', 'guillotine', [["Mischief Militia - Chilly Wizard", "", "", "", "", "", "", "", ""], 0, 1]);
gleich('"Deadly Poison" tickt auch bei vollen HP: mit Inverted Centaur wird die Heilung zu Schaden', 'giftHeilung', [340, 330, 400, 400]);
gleich('Blood-Soaked Coin, Arcane Lamp: genau ein Ziel ist markierbar', 'einZiel', [["Blood-Soaked Coin", 1], ["Arcane Lamp", 1]]);
gleich('Hulijings Creature verlässt das Brett für alle Karten sichtbar: Non-Fungible Monkee gibt für einen Monkee 4 Gold', 'hulijingAbgang', 4);
gleich('Create Secret Room: „Leave it" gilt für den ganzen Spell — Fireball fragt beim Schaden nicht noch einmal, der nächste Spell schon', 'geheimraumNein', [[true, 1, "Booby Trap"], [true, 2, "Booby Trap"]]);
gleich('Sid und Mulligan: die geraubten Karten gehen ins Deck ihres Besitzers, eigene Tränke ins eigene Potion Deck', 'sidMulligan', [2, 0, 2, 3, ["Acid Vial"], 1, [1], 0, 0]);
