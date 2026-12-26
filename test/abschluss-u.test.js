'use strict';
// „Trials and Tribulations": Funde der Abschlussprüfung (23.12.2026), gespielt als kleine Partien (`abschluss-u.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'abschluss-u.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});
gleich('Eine zweite Kopie im selben Zug wirkt normal, wenn nur die erste nach der Zielwahl negiert wurde (Whirlwind Strike, Duel, Chain Lightning)', 'zweiteKopie', [["Whirlwind Strike", 0, true, 80], ["Duel", 0, true, 240], ["Chain Lightning", 0, true, 450]]);
gleich('Wer die Zielwahl abbricht, behält Karte, Action und „1 per turn", auch wenn vorher ein eigener Creature-Effekt negiert wurde (Trap Sabotage, Treasure Theft, Vengeful Attack)', 'abbruchNachNegation', [["Trap Sabotage", true, true, 3], ["Treasure Theft", true, true, 3], ["Vengeful Attack", true, false]]);
gleich('Ein negierter Creature-Effekt lässt den nächsten Kettenblitz (Bottled Lightning, Qinglong) nicht nach dem ersten Ziel abreißen, und ein danach ausgelöster Jumpscare wirkt', 'kettenblitz', [["Bottled Lightning", true, [150, 100, 50]], ["Cardinal Beast Qinglong", true, [120, 80, 40]], ["Jumpscare", true, true]]);
gleich('Party Crasher: hat die negierte Karte die Hauptaktion genommen, gibt es die zusätzliche Action auch bei Karten, die sonst „as an additional Action" zählen; wird die Ersatzaktion wieder negiert, kommt die nächste sofort', 'partyCrasher', [["Calm Diatribe", 4, 1], ["Divine Gift of Skill", 4, 1], [["The Master's Plan", "Party Crasher"], 2]]);
gleich('Ein negiertes ANLEGEN einer Ability gibt keine Ersatzaktion (es hat keine Action gekostet), auch bei Abilities, deren Effekt eine Action kostet', 'abilityAnlegen', [true, 0]);
gleich('Eine negierte Beschwörung verbraucht „1 per turn" (500 Piranhas, Queen of Kings [W]) und zählt für „not summoned yet this turn" (Knight of Kings [W], Coreling) und Baby Spiders eine Zusatzaktion', 'beschwoerungsLimits', [["500 Piranhas in a Monster Suit", true, true, false], ["Queen of Kings [W]", true, true, false], ["Knight of Kings [W]", true, true, false], ["Coreling", true, true, false], ["Baby Spider", true, true, false]]);
gleich('Eraser Beam ist nach einem negierten Spell nicht mehr spielbar, und nach einem negierten Eraser Beam kein weiterer Spell', 'eraserBeam', [["Fireball", ["Bird"], "Eraser Beam", false], ["Eraser Beam", ["Bird"], "Fireball", false]]);
gleich('„discard/remove … to choose a target": wird der Effekt nach der Zielwahl negiert, bleibt der Preis bezahlt (Spinor, Invader, Cheeky Monkee, Siphem, Deep-Drowned Waflav); ein Abbruch der Zielwahl kostet nichts', 'preisBezahlt', [["Gigantisaur Spinor", true, "4/4/0/4", "0/4/0/4"], ["Gigantisaur Spinor", "abgebrochen", "4/4/0/4", "4/4/0/4"], ["Invader from the Cosmic Depths", true, "4/4/0/4", "3/4/0/4"], ["Invader from the Cosmic Depths", "abgebrochen", "4/4/0/4", "4/4/0/4"], ["Cheeky Monkee", true, "4/4/0/4", "4/4/0/"], ["Cheeky Monkee", "abgebrochen", "4/4/0/4", "4/4/0/4"], ["Siphem, the Deepsea Demon", true, "4/4/4/4", "4/3/4/4"], ["Siphem, the Deepsea Demon", "abgebrochen", "4/4/4/4", "4/4/4/4"], ["Deep-Drowned Waflav", true, "4/4/4/4", "4/4/3/4"], ["Deep-Drowned Waflav", "abgebrochen", "4/4/4/4", "4/4/4/4"]]);
gleich('„You may spend your Action …": wird die Aktivierung von Plant Golem, The Creepy Clown of Heaven oder The Spawn Mother negiert, ist die Action verbraucht', 'aktionAlsPreis', [["Plant Golem", true, 4, [1]], ["The Creepy Clown of Heaven", true, 4, [1]], ["The Spawn Mother", true, 4, [1]]]);
gleich('Mission of the Light Brigade: eine negierte Attack, Creature oder Quick Attack verbraucht ihre Ladung wie eine aufgelöste', 'missionLadung', [["Trunk Sand", true, 2, 1], ["Bird", true, 2, 1], ["Quick Attack", true, 2, 1], ["Aggressive Town Guard", true, 2, 1]]);
gleich('Wird die zweite Action einer Action Phase (Attack/Spell) in der Kette negiert, endet die Action Phase', 'zweiteAktionNegiert', [["Trunk Sand", true, 3, 4], ["Bird", true, 3, 4]]);
gleich('Party Crasher negiert die Wahl eines eigenen Heroes: You! Help! merkt sich den gewählten Helfer, Greatmaw Shark hat sein Opfer gebracht, Luna Kiai bleibt aufgedeckt, Stormkissed Waflav ist abgeworfen', 'heldGewaehlt', [[true, false], [true, ["Greatmaw Shark", "", ""]], [true, true, false], [true, false]]);
gleich('Auch ausgelöste Effekte zahlen mit der Zielwahl: Smug Mastermind Antonia (Abwurf) und Priest of Luna (zurückgemischt, „once per turn" verbraucht) nach einer Negation durch Dream Dust', 'ausgeloesterPreis', [["Smug Mastermind Antonia", true, [3, 4], [2, 5], "Dragsparov, the King of Dragons"], ["Priest of Luna", true, [3, 4], [3, 2], "Dragsparov, the King of Dragons"]]);
gleich('Ein Effekt, der einen Hero nur wählt und keinen Schaden macht (Surprise abgelehnt), verbraucht das Surprise-Fenster des nächsten Effekts nicht: Booby Trap wird beim folgenden Treffer wieder angeboten', 'surpriseFenster', [[0, 0, 1], [1, 1, 1]]);
