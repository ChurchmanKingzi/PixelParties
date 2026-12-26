'use strict';
// „Trials and Tribulations": Funde der Abschlussprüfung (23.12.2026), gespielt als kleine Partien (`abschluss-ma.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'abschluss-ma.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});
gleich('Staff of Illusions, gratis über Swagdri oder Sky Archeologist gespielt: die Zonenwahl geht an den Spieler (sie ging an niemanden, die Partie stand)', 'stabZone', [[0, "zonePick"], ["Swagdri, Forger of Coolness", "Bird", ""], [0, "zonePick"], ["Sky Archeologist", "Bird", ""]]);
gleich('Eine Frage ohne gültigen Empfänger geht an den Spieler der wirkenden Karte, sonst gilt sie als abgebrochen — sie hält die Partie nie an', 'frageOhneEmpfaenger', [[false, null, null], [false, null, null], [false, 1, {"confirmed": true}], [false, 1, ["hero-1-0"]]]);
gleich('Swagdri und Sky Archeologist spielen Book of Doom, Dark Gear und Staff of Illusions auch mit 0 Gold (gratis)', 'gratisPreis', [["Book of Doom", true, true, 0], 1, ["Dark Gear", true, true, 0], 1, ["Staff of Illusions", true, true, 0], 1]);
gleich('Ida trifft auch mit Destruction-Reactions und -Surprises nur 1 Ziel: Corpse Explosion, Aquatic Arrows, Mountain Tear River, Point-Blank Annihilation', 'idaReaktionen', [1, 1, 1, 1]);
gleich('Corpse Explosion auf die eigene Seite (ein gegnerisches Ziel fiel): der Spieler der Karte ist die Quelle des Schadens', 'explosionEigen', [[[50, 50, 50], [0, 0], []], [[50, 0, 0], [0, 0], [0]]]);
gleich('Kappa Sword Slash gegen einen Hero gilt als EIN Attack: Don Quisto fragt und zahlt einmal, Great Detective Doq rät einmal', 'kappaEinmal', [[1, 20, 380], [1, 0, 450]]);
gleich('Arthor, Inheritor of the Barbarian Sword: jeder Einsatz seines Effekts gegen einen Hero meldet eine neue Attack (Glass Sword, gewonnener Don Quisto … hörten nur die erste)', 'arthorJedenZug', [1, 2]);
gleich('Grisgar darf auch nach Kidnapping, Exorcism, Dangerous Knowledge, Audience with a hostile King, Overheat und Aligning Goals ein zweites Ziel treffen — ein anderes als das erste; Disarm trifft kein Ziel (Entscheidung 143)', 'grisgarZweit', [["Kidnapping", 1, 2], ["Exorcism", 1, 4], ["Dangerous Knowledge", 1, 2], ["Audience with a hostile King", 1, 2], ["Disarm", 0, 2], ["Overheat", 1, 2], ["Aligning Goals", 1, 2]]);
gleich('Grisgar: ist kein anderes Ziel des Spells mehr da, kommt nach Kidnapping keine Frage; Andras bekommt sie auch nach Midnight Assault', 'zweitGrenzen', [0, true, 1, 0]);
gleich('Grisgar: hat der Gegner nur noch das getroffene Ziel, darf ein eigenes das zweite sein (Petrifier); sagt der Spell „your opponent controls", bleibt es dabei', 'letztesGegnerziel', [[1, 2], [0, 0]]);
gleich('The White Eye und Invisibility erkennen auch Ziele, die ein Spell ohne Schaden trifft (Kidnapping, Refreshing Night)', 'zielOhneSchaden', [["Kidnapping", "The White Eye", 1], ["Kidnapping", "Invisibility", false], ["Refreshing Night", "The White Eye", 1], ["Refreshing Night", "Invisibility", false]]);
gleich('Nieht zieht nicht für eine Creature auf der Gegnerseite, die er selbst führt (Little Lyta); Capture zieht für die Attack, nicht noch einmal für die Bonus-Attack auf die übernommene Creature', 'niehtFuehrt', [0, 0, 1]);
gleich('Codumbus: eine Artifact Creature trifft die Ansage „Attack/Spell/Creature" wie auch „Artifact"', 'codumbusRobird', [true, true, false]);
gleich('Aktuelle Stufe von Attacks: Sorin darf Kappa Sword Slash mit Stufe 3, Invader wirft sie mit ihrer Handstufe ab, Accidental Dodge wehrt sie nach ihr ab', 'attackStufe', [false, true, 160, true, 0]);
gleich('Stellan und Charm of Balance: wählt der Gegner den Hero und nimmt ihm Abilities (Memory Wipe, Compulsory Body Swap), ist er „affected" — Rain of Death und Divine Gift of Forgetting wählen keinen Hero', 'heldBetroffen', [["Memory Wipe", 1, 1, 0], ["Rain of Death", 0, 0, 0], ["Divine Gift of Forgetting", 0, 0, 0], ["Compulsory Body Swap", 1, 1, 0]]);
gleich('Big Gwen Guard (Level 0): in der Action Phase darf auch ein Hero ohne Summoning Magic sie normal beschwören statt eine aufgedeckte Karte abzuwerfen', 'gwenNormal', [["Big Gwen Guard", true, 4], ["Big Gwen Guard", false, 3]]);
gleich('„Treated as having been sacrificed" (Chaorc Rider Warg): eine Creature, die im selben Schlag fällt, löst nicht mehr aus — egal, auf welchem Platz sie lag; eine überlebende schon', 'opferImSchlag', [false, false, true, false, false, true, false, false, true, false, false, true, 0, 2]);
gleich('Arrow Slit ist ein „Arrow" Artifact: Archer schießt auch für sie und nimmt sie als Abwurf (Magic Topaz weiter nicht)', 'archerSlit', [2, true, false]);
gleich('Gatherer from the Cosmic Depths verschiebt keine Change Counter von sich auf sich selbst: als einzige Quelle und einziges Ziel ist sie dafür nicht aktivierbar', 'gathererSelbst', [[false, false, []], [true, true, [["equip-0-0-1"]]]]);
gleich('Dive Bomblebee kann auch offen vor dem Gegner liegende Karten (Divine Gift of Nature) und die oberste Karte seines Coolness Stacks unter das Deck legen', 'diveOffen', [["Divine Gift of Nature", 0, 2, "Divine Gift of Nature"], ["Quick Attack", 1, 1, "Quick Attack"]]);
gleich('„With different names": Queen of Kings [B] und [W] sind ein Name — Cute Dog, Magic Lamp, Reunion und Tamed Hell Fox nehmen nicht beide, Priest of Luna zählt sie als einen', 'gleicheKoenigin', [1, 1, false, false, 1]);
gleich('Sparky Slime: „until your next turn" gilt auch an einem dauerhaft übernommenen Hero der Gegenspalte (er wurde schon am Ende des laufenden Zuges frei)', 'sparkyUebernommen', [[true, true, false], [true, true, false]]);
gleich('Ebenso Tamed Hell Fox, Tanuki Escape, Inventing 3 (auch gegenüber der abgeworfenen/zurückgemischten Karte) und Shiny Slime', 'gleicherNameWeitere', [["Beer"], ["Queen of Kings [B]", "Queen of Kings [W]"], ["handPick", "cardGalleryMulti", "deckSearchReveal"], 1, ["Wheels"], ["forceDiscardCancellable", "cardGallery", "deckSearchReveal"], 2]);
