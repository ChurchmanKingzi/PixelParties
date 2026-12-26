'use strict';
// „Trials and Tribulations": Funde der Abschlussprüfung (23.12.2026), gespielt als kleine Partien (`abschluss-n16.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'abschluss-n16.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});
gleich('Archibald: der Nachguss kostet die Wisdom-Abwürfe für Stufe +1 genau einmal (Lv-1-Spell 2 Karten, Lv-2-Spell 3 Karten)', 'archibaldWisdom', [[1, 2], [1, 3], [1, 2]]);
gleich('Shamanic Curse und Celia negieren keinen Spell, der „regardless of its level" benutzt wird (Love Shot, Shared Blood Tanks, Sol Rym, Time Distortion, Difficulty Lever); einen gewöhnlichen schon', 'stufeEgal', [[true, true, 0], [true, true, 0], [true, true, 0], [true, true, 0], [true, true, 0], [true, false, 1]]);
gleich('The White Eye fragt je Spell höchstens einmal und nie, weil Firework Cannon danach ein Ziel betäubt; nach Chaos Magic schweigt die Kanone, wenn der gefundene Spell ein Ziel traf', 'augeUndKanone', [["Firework Cannon"], ["The White Eye"], ["The White Eye"], ["Firework Cannon"]]);
gleich('Eine Karte aus der Hand des Gegners zu nehmen (Charme 2) oder Magic Topaz auf der Hand zu behalten ist kein „add": Vampire on Fire greift nicht', 'vampirHand', [[0, true, 0], [0, true], [["Quick Attack", "Magic Topaz"], false]]);
gleich('Layn legt ihre Creatures auch in die Zonen gelöschter Heroes', 'laynGeloescht', [["Bird", "Bird", "Klaus' Mom"], ["Klaus' Mom", "", ""], ["", "", ""]]);
gleich('Deepsea Idol hebt auch das auf, was dieselbe Quelle danach noch täte: Yuki-Onnas verlängerter Frost trifft nur die Heroes', 'idolYuki', [true, 2, 4]);
gleich('Androphobia reagiert auch auf Artifact-Schaden, der als Attack zählt (Crusader\'s Flintlock)', 'androphobiaAttack', 2);
gleich('Alliance: auf die Wahl des Heroes dürfen Frost Rune und Cool Tech Jetpack antworten — negiert liegt die Attack in der Ablage, ohne Antwort steht das Bündnis', 'allianceFenster', [["", true, true, null], ["", true, false, null], ["Alliance", false, false, 0]]);
gleich('Wer getroffen wird, ohne gewählt zu sein (Ultimate Destroyer Punch, Slippery Spikeblock), löst Frost Rune nicht aus — Booby Trap („hit") schon', 'ohneWahl', [[0, 280], [1, 280], [0, 2, 320]]);
