'use strict';
// „Trials and Tribulations": Funde der Abschlussprüfung (23.12.2026), gespielt als kleine Partien (`abschluss-ml.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'abschluss-ml.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});
gleich('Terror zählt jede aufgelöste Karte des Zugspielers, auch über einen Effekt gespielte (Learning, Taio, You are the Chosen One!!!, Friedhelm, Legendary Sword, Training)', 'terrorWege', [["Butterfly Cloud", "Fireball"], ["Fireball", "Trunk Sand"], ["Fireball", "You are the Chosen One!!!"], ["Fireball", "Friedhelm, the Misled Avenger"], ["Bird", "Trunk Sand"], ["Fighting", "Training"]]);
gleich('Luck und Liquid Luck: „your opponent plays a card" fragt, wer sie gespielt hat, nicht, bei wem sie landet (Plant Golem, Powder Keg …)', 'luckWer', [[true, 1], [true, 1], [true, 1], [true, 1], [true, 1], [true, 1], 0]);
gleich('Plant Golem beim Gegner: beschworen hat ihn der Spielende — Epic Entrance bekommt der Gegner angeboten, Layns Bonus gibt der Layn des Beschwörers', 'beschwoererFenster', [[1, 150, 0, 1], [1, 0, 0, 1]]);
gleich('Learning: ein Nein gilt nur für diesen Spell, das Einmal-Limit ist erst mit der Wahl verbraucht', 'learningNein', [[1, 1, false, false], [1, 1, true, true]]);
gleich('Dajan: Possessed Blade hat keinen festen Preis und ist während des Gratis-Effekts gesperrt; ein Nullpreis (Misfire) macht sie wirklich gratis', 'dajanSchwert', [["Possessed Blade of Sinister Vengeance"], false, 100, true, 100, true, 100]);
gleich('Cool Repair: „half the equipped Artifact\'s Cost" ist die Hälfte dessen, was der Träger zahlen müsste (Fern halbiert, Tsu\'Ki −10)', 'coolRepair', [[50, 21, true], [50, 9, true], [12, -3, true]]);
gleich('Frog Race Boat und Shield of Death: „the first … each turn" zählt am Hero, auch was vor dem Anlegen geschah', 'ersterSchaden', [[250, 200], [300, 250], 1, 0]);
gleich('???, the Throne Robber als Fern, the Liberated Fairy: der Pflicht-Abstieg am Ende des Gegnerzugs holt die angelegte Fern zurück', 'thronFern', ["", "Fern, the Liberated Fairy", "Fern, the Liberated Fairy", "???, the Throne Robber", "", true]);
gleich('???, the Throne Robber nach dem Abstieg von Stormkissed Waflav: kein Aufstiegsziel für Waflav-Formen mehr', 'thronWaflav', ["???, the Throne Robber", false, null, false]);
gleich('Interference: Ultimate Destroyer Punch und Explosion Toss treffen zwei Ziele (Creature und Hero), der Hero ist also geschützt', 'zweiZiele', [["", 250], ["", 325], ["", 400], [1, 300], [1, 350], [1, 400]]);
gleich('Golden Wings: auch gegen Karten, die eine Creature nur wählen; Golden Wings und Reverse Prism fragen nach einem Nein nicht noch einmal', 'fluegel', [["Kidnapping", 1], ["Capture Net", 1], ["Snow Cannon", 1], ["Poison Vial", 1], ["Book of Doom", 1], ["Magic Hammer", 1], ["Attack", 1], 1]);
gleich('Cosmic Malfunction: auch gegen Kidnapping, Capture Net, Missing People, Sculpture Theft und Gold Trap', 'kosmisch', [[1, true], [1, true], [1, true], [1, true], [1, true]]);
gleich('„when your opponent chooses a target you control": nicht gegen Flächen und nicht, wenn man selbst gewählt hat (Big Oopsie, Chain Lightning, Cardinal Beast Qinglong)', 'ohneWahl', [["Fireball", 1, 1, 0], ["Howling in the Night", 0, 0, 0], ["Blind Destruction", 0, 0, 0], ["Big Oopsie", 0, 1, 0], ["Chain Lightning", 0, 0, 0], ["Qinglong", true, 0, 0, 0, 0]]);
gleich('Spectral Armor, Bamboo Shield: kommt der Treffer nicht an (Accidental Dodge), gilt die Marke nicht dem nächsten Schaden', 'marken', [[400, 0, 0, 300], [400, 0, 0, 300], [400, 0, 0, 300]]);
gleich('Surprise Party und Legendary Explorer Dajan: die Creature kommt direkt aus dem Deck (Cosmic Manipulation; ohne Level brächte sie nichts und fragt nicht)', 'ausDemDeck', [["Cavalry", 1], ["Pollution Spewer", 0, true]]);
gleich('Divine Gift of Coolness ist eine Attack: Pfeile lassen sich nach der Wahl des Heroes anketten wie an Alliance', 'coolPfeile', [["Alliance", true, "", true], ["Divine Gift of Coolness", true, "", true]]);
gleich('Clash of Champions verbietet nur Negieren, Umleiten und Senken: Punch in the Box antwortet auf den genommenen Schaden, Bamboo Shield bleibt zu', 'clashPunch', [0, ["Bamboo Shield", "Spectral Armor"], true]);
