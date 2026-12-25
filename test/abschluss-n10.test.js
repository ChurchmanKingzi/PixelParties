'use strict';
// „Trials and Tribulations": Funde der Abschlussprüfung (23.12.2026), gespielt als kleine Partien (`abschluss-n10.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'abschluss-n10.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});
gleich('Kent: Damage Fees aus dem Minus gespielt sperrt die Actions nicht für den Rest des Zuges (nach dem Loan Shredder darf er wieder handeln), Kents Kredit weiterhin', 'kentAusDemMinus', [[-6, -16, 0, true], [4, -6, 0, false]]);
gleich('Puppets sind Targets: die Waflav-Formen (Aufstieg, Surge) und Trial of Coolness bieten sie an, eine geschützte Puppet kehrt nach ihrer Niederlage zurück', 'puppetsAlsZiel', [["Flamebathed Waflav", true], ["Swampborne Waflav", true], ["Thunderstruck Waflav", true], [true, ["Destructive Puppet Shishi", "Creative Puppet Brammi", ""]], [false, ["", "Creative Puppet Brammi", ""]]]);
gleich('Paraseed: ein besiegter Hero wird nicht neu vergiftet (Swampborne Waflav bekommt nichts geschenkt), nach einer Wiederbelebung ist er es sofort', 'paraseedAmToten', [[100, true, 1], [0, false, 1], [0, false, 1], [100, true, 2]]);
gleich('Paraseed nistet sich auch bei der Artifact Creature ein, die sie besiegt hat (Missing Parts, Scrap Plow)', 'paraseedArtifactCreature', [["Debt-O-Tron Model Missing Parts", "Paraseed", []], ["Debt-O-Tron Model Scrap Plow", "Paraseed", []], ["Steam Dwarf Exterminator", "Paraseed", []]]);
gleich('Eine geladene Time Bomblebee ist gegen Schaden und Niederlage geschützt, nicht gegen einen Kontrollwechsel (Molinda, Marianne); eingefroren ruht der Schutz (500 Piranhas)', 'bombeUebernehmen', [["Time Bomblebee", "", ""], 1, ["Time Bomblebee", "", ""], ["500 Piranhas in a Monster Suit", "", ""], ["Time Bomblebee", "", ""]]);
gleich('Backup Duplicator zeigt dem Gegner alle gesuchten Artifacts im Aufdeck-Fenster, auch wenn es mehrere sind', 'duplicatorAufdecken', [[["Debt-O-Tron Model Loan Shredder"]], [["Debt-O-Tron Model Loan Shredder", "Debt-O-Tron Model Missing Parts"]]]);
gleich('Trial of Knowledge: Shamanic Curse und Celia werden gegen eine Prüfung, deren Stufe nicht mehr steigen kann, nicht angeboten', 'knowledgeUnerhoehbar', [[true, false], [false, true]]);
gleich('Artifact Creatures haben kein Level, auch nicht 0: Glass Wall und Creepy Clown in the Box reagieren nicht auf Missing Parts', 'artifactCreatureOhneLevel', [["Glass Wall", "Debt-O-Tron Model Missing Parts", false], ["Glass Wall", "Steam Dwarf Exterminator", true], ["Creepy Clown in the Box", "Debt-O-Tron Model Missing Parts", false], ["Creepy Clown in the Box", "Skeleton Archer", true]]);
gleich('Echo: „once per turn" gilt je Spieler — ein eigener und ein übernommener Echo beschwören zusammen nur eine Kopie', 'echoJeSpieler', [[1, 2], [1, 2]]);
gleich('Salt Worm: der Abwurf für seine Heilung darf mit Boris ignoriert werden (Karte bleibt, geheilt wird trotzdem)', 'saltWormBoris', [["Boris", 200, ["Bird"], []], ["Boris", 200, [], ["Bird"]], ["Gon, ", 200, [], ["Bird"]]]);
