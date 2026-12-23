'use strict';
// „Trials and Tribulations": mittlere Fehler (23.12.2026), gespielt als kleine Partien (`trials-3d.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'trials-3d.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});
gleich('Bifab und String of Fine vom Coolness Stack sind gespielte Spells: nicht ohne handlungsfähigen Hero und nicht nach einem Trial; Silence darf sie negieren und danach geht auch das zweite nicht mehr', 'stackSpells', [[true, 2], [false, 1], [1, 1, ["Bifab, Bridge to Coolness"], []], ["String of Fine"], [true, false], false]);
gleich('Boulder in a Bottle belegt auch die Zusatzzonen von Flying Island, landet in der gewählten Zusatzzone und funktioniert, wenn nur noch solche frei sind', 'boulderInsel', [[["Flying Island in the Sky", "Boulder in a Bottle", "_ZoneBlocked", "_ZoneBlocked", "_ZoneBlocked"], []], [["Flying Island in the Sky", "_ZoneBlocked", "_ZoneBlocked", "_ZoneBlocked", "Boulder in a Bottle"], []], [["Flying Island in the Sky", "Bird", "Bird", "Boulder in a Bottle", "_ZoneBlocked"], []]]);
gleich('Boulder in a Bottle sperrt auch jede Support Zone, die erst später frei wird (Creature, Equip oder Umzug, neue Zusatzzone); verlässt er das Feld, sind alle wieder frei', 'boulderSpaeterFrei', ["Bird|Cloak|Boulder", "Bird|x|Boulder", "x|x|Boulder", false, false, "x|x|Boulder|x|x", "||||", ["Boulder in a Bottle"]]);
gleich('Boulder in a Bottle zu platzieren ist eine Beschwörung durch mich: Cybug RHINOCEROS, Bounce Trap und Off Duty werden angeboten; danach liegt der Boulder genau einmal im Gelöscht-Stapel', 'boulderPlatziert', [[true, ["", "", ""], 1, ["Boulder in a Bottle"]], [true, ["", "", ""], 1, ["Boulder in a Bottle"]], [true, ["", "", ""], 1, ["Boulder in a Bottle"]]]);
gleich('Mass Routing: der Boulder ist keine Karte fürs Main Deck, er geht in den Gelöscht-Stapel seines Besitzers', 'boulderRouting', [["", "", ""], false, 1]);
gleich('Powder Keg lässt sich auf meinen Hero legen, den der Gegner dauerhaft übernommen hat', 'kegUebernommen', [["Bird", "Powder Keg", ""], 1, 0, 20]);
gleich('Kazena sperrt die Hand: Cool Rescue holt keine Karte vom Coolness Stack; Cooldin darf trotz Siege eine Area aus der Hand spielen, nicht aber nach Duignos zweiter Aktion', 'coolSperren', [[true, false, 2], ["Dark Ocean"], ["Dark Ocean"], []]);
gleich('Knight of Kings [B] mit Rook und Board: keine Karte kommt aus dem Deck auf den Coolness Stack (Lolki, Wowkyrie, The Nornstellar, Wowhalla)', 'stapelDecksperre', [[2, 3, 4], [1, 1, 1]]);
gleich('Wowhalla verlässt das Feld: auch wenn Hipdall eine Karte rettet, bleibt kein Coolness Stack zurück', 'stapelVergeht', [[], [], 1, 1]);
gleich('Off Duty darf auch antworten, wenn Hipdall oder Wildur vom Coolness Stack beschworen wird', 'stapelOffDuty', [[1, ["", "", ""], true, 1], [1, ["", "", ""], true, 1], [1, ["", "", ""], true, 1]]);
gleich('Gestohlene Karten gehören auch nach dem Coolness Stack noch ihrem Besitzer: beschworen, ausgerüstet oder über Swagdri gespielt gehen sie danach in dessen Stapel', 'stapelGestohlen', [[true, false, true], [true, false, true], [false, false, true], [true, false, true]]);
gleich('Karten vom Coolness Stack landen bei den Heroes, die ich kontrolliere: der übernommene Hero ist wählbar, der abgegebene nicht mehr', 'stapelUebernommen', [[1, 0, 0], [[1, 0, 0], false], [[1, 0, 0], false]]);
gleich('Modnir und Swellpnir wirken nur, wenn sie vom Coolness Stack gespielt wurden; Cool Repair legt Modnir ohne Wirkung an', 'modnirHerkunft', [100, [true, [0, 0, 0]]]);
gleich('Swagdri spielt das Artifact wie aus der Hand: der Gegner darf mit Rusty Touch antworten, Artifact-Creatures wie Robird sind beschwörbar und Boomerangs Sperre gilt', 'swagdriWieHand', [[true, 1], true, 2, false, 2, 2]);
gleich('Swagdri: wird die Auswahl des Artifacts abgebrochen, bleibt es oben auf dem Coolness Stack und Swagdri ist noch nicht benutzt', 'swagdriAbbruch', [[["Tea", "Blueprints"], []], 1]);
gleich('Phatnir ist auch auf dem Feld um die Karten im Coolness Stack niedriger: Capture Net kostet bei 7 Karten 4 Gold', 'phatnirStufe', [1, 36]);
gleich('Ragnarock legt auch die oberste Kopie einer Ability in einer Support Zone ab, braucht je Exemplar eine eigene Karte vom Stack und darf Cloak of Edge beantworten', 'ragnarock', [["Alchemy+Alchemy", ["Alchemy"]], [2, ["Ragnarock"]], [true, 0, ""]]);
gleich('Thorad verstärkt auch Rockfall, Piercer of Heavens und Pressure Projectile gegen Heroes sowie Decay-Magic-Schaden', 'thorad', [200, 240, 250, 290, 150, 190, 150, 190, [230, 0, 0], [150, 0, 0]]);
gleich('Wildur lenkt nach dem Wiederkommen sofort wieder die erste abgelegte Karte des Zuges auf den Coolness Stack', 'wildurWieder', [["Wildur, the Shining Coolness"], "Wildur, the Shining Coolness", true, []]);
gleich('Wowkyrie kann Schaden nicht verhindern, der nicht negiert werden kann (Rockfall, Piercer of Heavens); gewöhnlichen Schaden schon', 'wowkyrie', [true, false, false, false]);
