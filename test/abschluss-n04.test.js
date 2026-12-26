'use strict';
// „Trials and Tribulations": Funde der Abschlussprüfung (23.12.2026), gespielt als kleine Partien (`abschluss-n04.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'abschluss-n04.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});
gleich('Vacarn löscht auch geopferte und zerstörte Skeletons: The Bonegrinder fragt dann nicht (vorher gab es über ihn zusätzlich eine Karte)', 'vacarnBonegrinder', [["Vacarn", "Opfer", 0, [], ["Treasure Skeleton"]], ["Vacarn", "Zerstörung", 0, [], ["Treasure Skeleton"]], ["Vacarn", "Schaden", 0, [], ["Treasure Skeleton"]], ["Zamori", "Opfer", 1, [], ["Treasure Skeleton"]], ["Zamori", "Zerstörung", 1, [], ["Treasure Skeleton"]], ["Zamori", "Schaden", 1, [], ["Treasure Skeleton"]]]);
gleich('Guardian Beast Shu: Pawn of Kings [B] und [W] sind Kopien voneinander — die andere Fassung im Deck wird mitgezogen', 'shuFassungen', [true, ["Pawn of Kings [B]"], 4]);
gleich('Sculpture Guards: eine zweite Kopie wird im selben Schlag für das zweite Frozen-Ziel angeboten', 'guardsZweiteKopie', [400, "Bird", 120, 0]);
gleich('Skeleton Bard: wirkt der wiederholte Skeleton Priest seinen Spell, trifft Booby Trap den Priest (den Anwender) und nicht den Bard', 'bardPriest', [["Skeleton Bard", ""], 400]);
gleich('Skeleton Bard: eine negierte Aktivierung bzw. Zugabe verbraucht das gemeinsame „once per turn" aller Bards, eine abgebrochene nicht', 'bardLimit', [["Treasure Skeleton", "Spearman", 0], ["Skeleton Archer", "Winged Skeleton", 0], ["Skeleton Archer", null, 2]]);
gleich('Sleeping Beauty: auch ihr gemeinsames „once per turn" ist nach einer negierten Aktivierung verbraucht', 'beautyLimit', [2, 1, 0]);
gleich('Sculpture Theft: auch die einzige eingefrorene Creature wird gewählt — Winged Skeleton darf sie zurückrufen', 'theftEinzelziel', [1, 1, 0]);
gleich('Chilly Wizard: zieht er mit Slippery Ice um (oder tauscht Teleport die Heroes), geht sein Frozen auf den Hero der neuen Zone über', 'wizardUmzug', [[true, false, false], [false, true, false], [false, true, false]]);
gleich('Loyal Bone Dog wird abgeworfen: The Bonegrinder darf ihn löschen und eine Karte ziehen lassen', 'boneDogAbwurf', [1, [], ["Loyal Bone Dog"], "Treasure Skeleton"]);
gleich('Skeleton Demon zählt jede aufgenommene Karte (Shu: eine aus dem Deck, eine aus der Ablage = 100) und nennt bei einer Rückgabe die Karte, die sie auslöst', 'demonZaehlt', [["Triggered by Guardian Beast Shu. Deal 100 damage (50 × 2) to a target."], 2, ["Triggered by Winged Skeleton. Deal 50 damage (50 × 1) to a target."]]);
gleich('Mischief Invasion: Chilly Wizard darf auch bei vollen eigenen Support Zones direkt in eine gegnerische, und zählt neben einer Creature für den letzten eigenen Platz', 'invasionWizard', [true, "Mischief Militia - Chilly Wizard", [1, 0], false, [], 2]);
gleich('Guardian Beast Hu: eine Zahlung, nach der keine Aktion mehr möglich wäre, wird mit Hinweis neu gefragt, statt still zu verpuffen', 'huZahlung', [false, true]);
gleich('Raise the Minions!: Skeleton King Skullmael („only control 1") wird höchstens einmal angeboten', 'raiseSkullmael', [[["Burning Skeleton", 1], ["Skeleton King Skullmael", 1]], 2, ["Skeleton King Skullmael", "Burning Skeleton", ""], ["Skeleton King Skullmael", "Raise the Minions!"]]);
gleich('Colored Snow: ein Nein gilt für die ganze Karte, sie fragt nicht je eingefrorenem Ziel erneut', 'coloredSnowNein', [1, 1]);
gleich('Die Surprise-Frage nennt die Creature als Anwender, wenn sie den Spell selbst wirkt (Skeleton Priest)', 'surpriseAnwender', ["Skeleton Priest's Burning Finger"]);
gleich('Thaw Blader taut eine Creature nicht auf, wenn Sculpture Guards seinen Schaden negiert', 'bladerGuards', [[120, true], [null, false]]);
