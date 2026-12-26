'use strict';
// „Trials and Tribulations": Funde der Abschlussprüfung (23.12.2026), gespielt als kleine Partien (`abschluss-n13.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'abschluss-n13.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});
gleich('Jenny holt Abilities zurück, die Leafagami Snake festhält: sie bleiben liegen, die Snake zieht je Ability 1 Karte, der Effekt ist genutzt (auch in Support Zones); ohne Snake wie bisher', 'jennySchlange', [[true, false, 3, 2, 0, true], [true, false, 1, 4, 2, true], [true, false, ["Leafagami Snake", "Trade", ""], 1]]);
gleich('Nach dem Suchen im Deck wird gemischt (Magnetic Glove, Cute Cheese, Magic Lamp, Cool Cheese, Mysterious Core, Sky Shaman …): eine geordnete Deckspitze bleibt nicht liegen; aufgedeckte oberste Karten mischen nicht', 'sucheMischt', [["Magnetic Glove", 20, true], ["Cute Cheese", 20, true], ["Magic Lamp", 20, true], ["Cool Cheese", 20, true], ["Mysterious Core", 20, true], true]);
gleich('Spectral Armor wird bei jeder neuen Quelle angeboten: auch wenn eine zweite gleichnamige Creature im selben Zug denselben Hero trifft (ebenso Cloud in a Bottle)', 'spectralZweiteQuelle', [[325, 2], [325, 2]]);
gleich('Spectral Armor: trifft ein Schlag Hero und Creature, wählt der Spieler, welches Ziel geschützt wird (zwei Kopien: beide); wer ablehnt, wird für die Creature nicht noch einmal gefragt', 'spectralZielwahl', [["equip-1-0-0", 250, 45, 1], ["hero-1-0", 325, null, 1], [null, 325, 45, 2], ["no", 250, null, 1]]);
gleich('Koperniko bleibt nach Idol of Crestina still, auch wenn die Resource Phase vorbei ist; Magnetic Glove im selben Zug löst ihn weiter aus', 'kopernikoIdol', [0, 0, 2]);
gleich('Silent Water Mizune: die Zusatzkarte gibt es nur, wenn der Hero die Surprise wirklich auslösen könnte (nicht unter Null Zone, Howling in the Night, Berserk; nicht bei schon verbrauchtem „1 per game")', 'mizuneKoennte', [["-", 2], ["nulled", 1], ["frightened", 1], ["berserked", 1], ["frozen", 1], ["bound", 2], ["Tharxian Horse", 1]]);
gleich('Skulltop Castle: eine genommene Karte wird auch dann gelöscht, wenn Mizune, Detection, Weird Doll oder Fire Bomb sie vom Brett räumen', 'skulltopRaeumer', [["Booby Trap", false, true], ["Booby Trap", false, true], ["Weird Doll", "Trade", false, true], ["Fire Bomb", "Trade", false, true]]);
gleich('Infighting erkennt auch Mut-Ant Royal Guard und Neurotoxic Mut-Ant (beide wählen „a target")', 'infightingMutAnts', [["Mut-Ant Royal Guard", true, 110, false], ["Neurotoxic Mut-Ant", true, 110, true], ["The Oracle of Heaven", false, 120, false]]);
gleich('Divine Gift of Time holt auch eine zweite Divine Gift of Time zurück, die gerade in die Ablage kam; die gespielte bleibt dort und fragt nicht noch einmal', 'giftOfTimeZweite', [["Bird", "Divine Gift of Time", "Fireball"], ["Divine Gift of Time"], 1]);
gleich('Aurora Borealis bietet als dritten Spell nur an, was ohne die beiden gelöschten wirkbar ist (You are the Chosen One!!!, Divine Gift of Magic); mit passender Handkarte gehen beide weiter', 'auroraDritterSpell', [[["Fireball", "Icebolt"], null, [], 400], [null, null, [], 400], [["You are the Chosen One!!!", "Heal", "Icebolt"], null, ["Heal", "Icebolt"], 250], [["Divine Gift of Magic", "Fireball", "Icebolt"], ["Compulsory Body Swap"], ["Fireball", "Icebolt"], 400]]);
gleich('Verdeckt liegende Surprises sind keine Handkarten: Mana Absorbing Crystal auf der Hand verteuert sie nicht, Ethan, the Prodigy senkt sie nicht; Spider Hive wirkt weiter', 'surpriseStufeBrett', [0, 0, 1, 1, 1, 1]);
