'use strict';
// „Trials and Tribulations": mittlere Fehler (23.12.2026), gespielt als kleine Partien (`trials-3f.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'trials-3f.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});
gleich('Spirit of the Ultimate Gun verdoppelt auch Schaden, der „nicht gesenkt oder negiert" werden kann (Glasowt), und zwei Spirits verdoppeln ihn nur einmal', 'gunWahrerSchaden', [200, 400, 400]);
gleich('Spirit of the Ultimate Gun: gefragt ist der Core des beschwörenden Heroes, auch wenn er übernommen ist', 'gunUebernommen', [[[], ["Spirit of the Ultimate Gun"]], [[], []]]);
gleich('Audience with a hostile King: Resistance, Barrier of Faith und Future Tech Escape Device schützen vor dem Abstieg', 'audienceSchutz', [["Layn, Defender of Deri", 0, ["Audience with a hostile King"]], ["Layn, Master of Deri's Relic", 0, ["Audience with a hostile King"]], ["Layn, Master of Deri's Relic", 0, ["Audience with a hostile King"]], ["Layn, Master of Deri's Relic", 0, ["Audience with a hostile King"]]]);
gleich('Spirit of the Shattered Trident: greift der Gegner mit „Mine! Mine! Mine!" zu, kommt das Artifact nach Bezahlung wirklich zurück; Ablehnen lässt es ihm', 'dreizackMine', [[1, [["Legendary Sword of a Barbarian King"], ["Quick Attack"]], ["Bird"], 25, ["", "", ""]], [1, [["Bird"], ["Quick Attack", "Legendary Sword of a Barbarian King"]], [], 20, ["", "", ""]]]);
gleich('Spirit of the Shattered Trident: Smug Coin, die sich nach der Rettung löschen würde, lässt sich zurückholen', 'dreizackCoin', [[1, ["Smug Coin"], [], 23, ["", "", ""]], [1, ["Bird"], ["Smug Coin"], 20, ["", "", ""]]]);
gleich('Spirit of the Shattered Trident: beschwört ein übernommener Hero, zählt dessen Ausrüstung als Preis der Zusatzaktion', 'dreizackUebernommen', [[["", "Spirit of the Shattered Trident", ""], ["", "", ""], ["Shattered Trident, Treasure of the Deepsea"]], [["", "Spirit of the Shattered Trident", ""], ["Smug Coin", "", ""], ["Shattered Trident, Treasure of the Deepsea"]]]);
gleich('Spirit of the Shattered Trident: gehen mehrere Artifacts gleichzeitig (Blind Destruction, Disarm, Tod des Trägers), genügt ein Abwurf für alle', 'dreizackMehrere', [[1, ["Bird", "Legendary Sword of a Barbarian King", "Legendary Sword of a Barbarian King", "Smug Coin"], ["Bird"], 33], [1, ["Bird", "Bird"], ["Legendary Sword of a Barbarian King", "Smug Coin", "Legendary Sword of a Barbarian King"], 20], [1, ["Bird", "Legendary Sword of a Barbarian King", "Smug Coin"], ["Bird"], 28], [1, ["Bird", "Legendary Sword of a Barbarian King", "Legendary Sword of a Barbarian King", "Quick Attack"], ["Bird"], 34]]);
gleich('Spirit of the Forbidden Grimoire: eine Creature, deren Effekt unterdrückt ist (Frozen, Stunned), ist nicht ausleihbar', 'grimoireGefroren', [[true, true], [false, false], [false, false]]);
gleich('Voice in your Head: auch ein übernommener Ascended Hero darf sie wirken', 'voiceUebernommen', [true, 7]);
gleich('Spirit of the Barbarian Sword: ist die einzige Area geschützt und wird keine abgelegt, kommt auch keine neue ins Spiel', 'schwertOhneArea', [[[["Cottage at the Forest's Edge"], []], false], [[[], ["Wowhalla, the Hall of the Cool"]], true]]);
gleich('Waitress: die Zonen eines Heroes, der nicht handeln kann (Webbed), stehen als Beschwörungsort nicht zur Wahl', 'waitressWebbed', [[["", "Waitress", ""], ["", "", ""], ["", "", ""]], [["", "", ""], ["", "", ""], ["Waitress", "", ""]]]);
gleich('Biomancy Token: der Token kommt als Creature in die Support Zone, Bounce Trap wird angeboten', 'tokenBounceTrap', [true, true]);
gleich('Shared Blood Tanks: nimmt der Auslöser gar keinen Bleed-Schaden (Diamond, Chuck), bluten die anderen nicht mit', 'blutKette', [[350, null], [400, 40], [-50, 350], [0, 400]]);
gleich('Piggyfied Hero: ist das Schwein negiert oder gefroren, ruht die ganze Verwandlung (Abilities zählen wieder)', 'schweinRuht', [[false, true, false], [true, false, true], [true, false, true]]);
gleich('Sleeping Beauty: kostet der Effekt des verbundenen Heroes die Action, kostet er sie auch über Sleeping Beauty', 'dornroeschenAktion', [true, 4, false, 4, true, 4, true, 4]);
gleich('Lizbeth, the Reaper of the Light nutzt gegnerisches Wealth, Cannibalism, Hunting, Resistance und Smugness wie eigene; auch, wenn sie übernommen ist', 'lizbethLeihe', [["Wealth", 52], ["Cannibalism", 350], ["Hunting", [[["Barkeeper"], [], []], [["Barkeeper"], [], []], [[], [], []]], ["", "", ""]], ["Smugness", 0, 100], ["frozen", []], ["stunned", []], ["negated", []], ["bound", []], ["burned", []], ["Wealth übernommen", 40]]);
gleich('Lizbeth: geliehenes Fighting zählt sofort neu, wenn eine Fighting-Karte mitten im Zug verschwindet — beim Gegner wie bei ihr selbst', 'lizbethFighting', [140, 120, 120, 120, 110, 110, 110, "eigenes", 140, 140, 140, 140]);
gleich('Heat Wave trifft bei Ida nur ein gewähltes Ziel, auch wenn sie übernommen ist; bei anderen Heroes weiter alle', 'idaHeatWave', [[["-400", "-400", "-400"], ["B400", "-400", "-400"]], [["-400", "-400", "-400"], ["B250", "-400", "-400"]], [["-400", "B400", "B400"], ["B400", "B400", "B400"]], [["-400", "-400", "-400"], ["-400", "B400", "-400"]]]);
gleich('Zombified Assault: wirkt ein übernommener Hero, kommt der Schaden von ihm und nicht vom eigenen Hero auf demselben Platz', 'zombifiedUebernommen', [[320, 370, 370], [320, 370, 370]]);
gleich('Learning: der freie Spell nach einem mit Silence negierten Spell ist der eine erlaubte weitere Spell; wer ihn ablehnt, darf noch einen anderen spielen', 'learningSilence', [[0, ["Graveyard Gathering", "Fire Bolts"], true], [1, ["Fire Bolts", "Refreshing Night"], false]]);
gleich('Old Couple: die Beschwörungssperre bleibt, auch wenn Off Duty die zweite Creature negiert', 'oldCoupleSperre', [[false, ["Aggressive Town Guard", "", ""], true], [false, ["Aggressive Town Guard", "", ""], false]]);
gleich('Old Couple: beschwört ein übernommener Hero, beschwört derselbe Hero auch den Partner', 'oldCoupleUebernommen', [[[[[], [], []], [["Bird"], ["Archer"], []]], 0, 1], [[[[], [], []], [["Bird"], ["Archer"], []]], 0, 1]]);
gleich('Controlled Attack auf einen eigenen Hero, den der Gegner kontrolliert: seine Abilities und sein aktiver Effekt sind wirklich benutzbar', 'controlledZurueck', [[[false, false], [["Leadership"], [1]], true, true, [2, 1], [3, 0]], [true, [10, 0], 4], [[false, false], [["Leadership"], [1]], true, true, [2, 1], [3, 0]], [true, [10, 0], 4]]);
gleich('Corpse Explosion: der Schaden einer Corpse Explosion, der wieder etwas besiegt, löst die nächste aus — bei Creatures wie bei Heroes', 'corpseKette', [[2, ["Corpse Explosion", "Corpse Explosion", "Elven Archer"], [[350, 350, 350], [350, 350, 350]]], [2, ["Corpse Explosion", "Corpse Explosion"], [[350, 0, 350], [0, 350, 350]]]]);
gleich('Trample Sounds in the Forest: der Gegner darf darauf reagieren wie auf jede Reaction aus der Hand', 'trampleReaktion', [["", 1, ["Trample Sounds in the Forest"]], ["Silence", 0, ["Trample Sounds in the Forest"]], ["The Master's Plan", 0, ["Trample Sounds in the Forest"]], ["Cute Camera", 0, ["Trample Sounds in the Forest"]], ["Reverse Trap", 0, []]]);
