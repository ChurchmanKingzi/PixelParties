'use strict';
// „Trials and Tribulations": leichte Fehler (23.12.2026), gespielt als kleine Partien (`trials-5d.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'trials-5d.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});
gleich('Intrude: zieht der Gegner aus MEINEM Deck, nennt die Frage „your Deck", und „negieren" bricht den ganzen Effekt ab (Cell Escape zieht auch das zweite Mal nicht)', 'intrudeEigenesDeck', [[["your", "your"], 5], [["your"], 1], 0]);
gleich('Fire Bomb: auch Artifacts an besiegten Heroes sind wählbar, wie deren Abilities', 'fireBombBesiegt', [[["equip-1-0-0-Shield of Life"]], ["", "", ""]]);
gleich('Create Secret Room: wer den Hero zeitweise übernimmt, sieht die verborgene Karte nicht; eine gewöhnliche Surprise sieht er', 'geheimraumUebernommen', [[["Bird"], ["Booby Trap"]], [["?"], ["Booby Trap"]], [["Bird"], ["Booby Trap"]]]);
gleich('Fiona, the Empty Vessel: unter Siege (Suchsperre) nicht aktivierbar, ohne Siege schon', 'fionaSiege', [[false, 1], [true, 2]]);
gleich('Kohta, the Silent Observer: fragt nicht nach einer Wiederholung, die gar nicht mehr geht (Skeleton Reaper ohne Ziel), sonst weiterhin', 'kohtaOhneZiel', [0, 1]);
gleich('Alliance, Prayer, Intrude und Gathering Storm („attach to the user"): nur ein Hero mit eigener freier Support Zone kann sie spielen, auch ein übernommener', 'anUserPlatz', [[false, true, false, true], [false, true, false, true], [false, true, false, true], [false, true, false, true]]);
gleich('Blackport Soldier #55: Cloud Pillow, Loyal Labradoodle, The Great Wall of Deri und Psychic Scout mindern den Schaden der eigenen Creatures nicht mehr; ohne #55 schon', 'soldat55Minderung', [40, 20, 40, 20, 40, 30, 40, 0]);
gleich('Sleeping Beauty: nur der verbundene Hero selbst zählt, nicht ein gleichnamiger zweiter', 'beautyGleicherName', [[false, true, false], [false, true, true]]);
gleich('Alleria: umgeleiteter Schaden einer Creature lässt sich mindern (Cloudy), der einer Attack weiterhin nicht', 'alleriaCreature', [[325, 400], [360, 400]]);
gleich('Biomancy Token: „any target on the board" schließt ihn selbst ein', 'biomancySelbst', [[true], ["", "", ""]]);
gleich('Spirit of the Shattered Trident: wird die Beschwörung negiert, ist das Artifact trotzdem gelöscht; als Zusatzaktion in der Action Phase bleibt die Hauptaktion offen', 'tridentNegiert', [["", 1, 2], ["", 1, 3], ["Shattered Trident, Treasure of the Deepsea", 0, 4]]);
gleich('Blind Destruction: mit dem Spirit of the Shattered Trident zurückgeholte Artifacts sind nicht abgeworfen und zählen nicht für den Schaden', 'blindZurueckgeholt', [[400, 3], [300, 2]]);
gleich('Corpse Explosion: besiegt ein Spell einen Hero ohne Schaden (Hand of Death), bekommen beide Spieler das Angebot; getroffen wird die Gegenseite des Besiegten', 'corpseOhneSchaden', [[1, 350, 400], [1, 350, 400]]);
gleich('Spirit of the Heart Bow: Land Sharks (3 Zonen) sind ohne drei freie Zonen keine Beute, eine Bird daneben schon', 'herzbogenPlatz', [[false, [], ""], [true, [["equip-1-1-0"]], "Bird"]]);
gleich('Laser Volley: eine übernommene Creature auf der anderen Brettseite wird richtig verschont, und der Gegner darf mehr Karten abwerfen, als Ziele da sind', 'laserVolley', [["equip-1-1-0", "equip-0-1-0"], true, "Bomblebee", "", 0, 400]);
gleich('Torchure: ein Hero, an dem das Gift nicht haften kann (Stoneskin, Resistance), zahlt die Kosten nicht und ist nicht wählbar', 'torchureImmun', [[false, []], [false, []], [true, [["hero-0-1"]]]]);
gleich('Festive Werz: unter Handsperre keine Zahlung; Tuscan Artist des Gegners sperrt genau 2 und 3 Karten, 1 und 4 bleiben', 'werzZiehsperre', [[[], 20, 1], [[[["0", "5", "20"], ""]], 20, 1], [[[["0", "5", "10", "15", "20"], "slider"]], 30, 3]]);
gleich('Monia Bot: zwei Monia Bots fragen je Effekt höchstens einmal, statt sich den Treffer neunmal zuzuschieben', 'moniaZwei', [2, 800, 760, 400]);
