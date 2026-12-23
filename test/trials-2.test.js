'use strict';
// „Trials and Tribulations": die Entscheidungen des Spielgestalters (23.12.2026), gespielt als kleine Partien (`trials-2.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'trials-2.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});
gleich('Santa Klaus, Saint Nicolas, Arthor und das Legendary Sword lösen auch aus, wenn die Attack bzw. der Spell negiert wird', 'negiertLoest', [[true, 2, 4, 4, 400], [true, 2, 4, 4, 400], [true, 1, 3, 4, 400], [true, 1, 1, 4, 400], [true, 1, 2, 4, 400], ["Legendary Sword of a Barbarian King", "Archer", ""]]);
gleich('Ghostly Warning und Atta: wurde der Hero inzwischen übernommen, wirkt ihn sein neuer Kontrolleur; der Spell bleibt die Karte seines Besitzers', 'verzoegert', [[0, true, false, [false, true]], [1, true, false, [true, false]]]);
gleich('Ghostly Warning: der verzögerte Spell verbraucht sein „1 per game" durch die Negierung nicht — er wirkt bei der Rückkehr und ist erst dann verbraucht', 'geisterLimit', [[true, ["delayed_spell_cast"], true]]);
gleich('Off Duty: wird auch die Ersatz-Beschwörung negiert, gibt es noch eine Ersatzaktion', 'dienstfreiZweimal', [[1, 0, ["Archer", "", ""], 4, 2], [2, 0, ["Cute Dog", "", ""], 4, 3], [3, 0, ["Loyal Rottweiler", "", ""], 4, 4]]);
gleich('Eine negierte Beschwörung zählt als Beschwörung: Aggressive Town Guard ist danach keine Zusatzaktion mehr', 'negiertZaehlt', [[true, false, 1, 1, {"Aggressive Town Guard": 1}], [true, false, 1, 1, {"Aggressive Town Guard": 1}]]);
gleich('Abandoned Baby Batling: der Schaden steigt auch dann um 40, wenn die Beschwörung negiert wird', 'batling', [[100, ["Abandoned Baby Batling", "", ""], 0, false], [100, ["", "", ""], 0, true]]);
gleich('Dangerous Knowledge: nur ein unbesiegter gegnerischer Hero ist wählbar', 'wissen', [true, ["Santa Klaus", "Fiona, the Princess of Blackport"], false]);
gleich('Fans in High Positions: rettet auch einen übernommenen Hero, aber keinen, der beim Tod Frozen, Stunned oder negiert war', 'fans', [[400, 0, 1], [400, 0, 1], [0, 1, 0], [0, 1, 0], [0, 1, 0]]);
gleich('Cottage at the Forest\'s Edge: der wiederbelebte Hero fällt am Ende des Zuges seines AKTUELLEN Kontrolleurs', 'huette', [[true, 100, 0, 0], [true, 100, 100, 0]]);
gleich('Howling in the Night: ein bis zum nächsten eigenen Zug wiederbelebter gegnerischer Hero darf keine Spells nutzen (ein eigener schon)', 'geheul', [[false, false, true, false], [true, false, false, false]]);
gleich('Memory Blast: unter Boris sind eigene, vom Gegner übernommene Ziele nicht wählbar', 'gedaechtnis', [[true, ["hero-1-0", "hero-0-1"], 380, 1], [true, ["hero-1-0", "hero-0-1"], 400, 0], [true, ["hero-1-0"], 480, 1], [true, ["hero-1-0"], 500, 1]]);
gleich('Secret Spell Book: holt auch eigene Abilities und Surprises vom Gegner in passende Zonen zurück (Wahl), sonst in die Ablage', 'buch', [[true, 50, 1, 40, 0, 10, 2, 3, ["surprise", 0, 2, true], true, ["Secret Spell Book"], 2], [true, 50, 1, 40, 0, 0, 2, 3, ["discard", 1, -1, false], true, ["Fighting", "Booby Trap", "Secret Spell Book"], 0]]);
gleich('Hive\'s Crown, Loyal Rottweiler und Hockey Genie beschwören „durch ein Opfer": Rubin reagiert, Drowned Remains kann sie löschen', 'opferEffekt', [["Sparkfly Worker", "rubin", true, true, false, true, "Sparkfly Queen", []], ["Sparkfly Worker", "remains", true, false, true, false, "", ["Sparkfly Queen"]], ["Loyal Rottweiler", "rubin", true, true, false, true, "Loyal Terrier", []], ["Loyal Rottweiler", "remains", true, false, true, false, "", ["Loyal Terrier"]], ["Hockey Genie", "rubin", true, true, false, true, "Bird", []], ["Hockey Genie", "remains", true, false, true, false, "", ["Bird"]]]);
gleich('Hive\'s Crown: eine per Deepsea Succubus geliehene Sparkfly („cannot be defeated") ist kein Opfer', 'krone', [[true, "Sparkfly Queen"], [false, "Sparkfly Architect"]]);
gleich('Bunny Bombs: Bombe A (Spieler 0) löst Bombe B (Spieler 1) aus — es verliert der Kontrolleur der Bombe, die zum Unentschieden führt', 'bomben', [[[1], null, null], [[0], null, null]]);
gleich('Bomb Mite: am Zündtag negiert → die Explosion fällt aus (auch einen Zug später)', 'mite', [[100, 100, ""], [0, 0, "Bomb Mite"]]);
gleich('Vinepire heilt auch für den Schaden, den Ultimate Destroyer Punch dem Hero zufügt', 'vinepire', [true, 120, 160]);
gleich('Zira Racer: das aktuelle Level der Handkarte zählt (Rabatt auf die Kopie)', 'zira', [[2, true, 140], [1, true, 70], [0, true, 0]]);
gleich('Time Tyrant ist unter dem gegnerischen Hatusbal nicht aktivierbar', 'tyrant', [[true, 3], [false, 1]]);
gleich('Spirit of the Relic Hammer: die erste Creature, SEIT er liegt — eine vorher beschworene profitiert nicht und verbraucht nichts', 'relikt', [[true, false, true, false], [true, false, true, false]]);
gleich('500 Piranhas in a Monster Suit, vom Enhanced Guard Dog negiert: verbraucht (Ablage), nicht zurück auf die Hand', 'piranhas', [false, ["500 Piranhas in a Monster Suit"], ["Enhanced Guard Dog", "Bird", ""], false]);
gleich('Beato, the Butterfly Witch: beschworen (Action, Zusatzaktion) zählt als benutzte Spell School, platziert nicht', 'beato', [["aktion", "Bird", ["Summoning Magic"]], ["zusatz", "Aggressive Town Guard", ["Summoning Magic"]], ["platziert", "Bird", []], ["effekt", "Bird", []]]);
gleich('Cooldin unter Berserk: nur Areas, die keine Spells sind', 'cooldin', [["Blood Rock"], false, []]);
gleich('Hipdall: fragt auch bei einer Karte, die vom Stack aufs Feld geht — auf die Hand geholt, tritt sie nicht ein, die Deckkarte rückt nach', 'hipdall', [[{"played": true, "additionalAction": true}, 1, true, ["Hipdall, Protector of Coolness", "", ""], ["Bird", "Fireball"]], [{"played": true, "additionalAction": true}, 1, false, ["Hipdall, Protector of Coolness", "Swagdri, Forger of Coolness", ""], ["Bird"]]]);
gleich('Transdimensional Stab: Abwurf und Negation nach dem wirklichen Schaden (ohne Overkill, nach Senkungen)', 'stich', [[400, 3, "h", 120, 2], [400, 3, "e", 120, 2], [400, 2, "h", 0, 0], [400, 2, "e", 0, 0], [60, 2, "h", 60, 1], [60, 2, "e", 60, 1], [60, 1, "h", 0, 0], [60, 1, "e", 0, 0], [400, 0, "h", 0, 0], [400, 0, "e", 0, 0]]);
gleich('Invisibility Cloak: die Ersatz-Action darf jeder Hero des Gegners nutzen', 'tarnung', [true, 2, 400, 310, 1]);
gleich('Fire Bomb: nur ausgerüstete Artifacts, keine Artifact-Creatures', 'bombe', ["Legendary Sword of a Barbarian King"]);
gleich('Intrude: „negate that effect" — der ganze Effekt entfällt (Wheels: auch der Abwurf), die Nutzung ist verbraucht', 'eindringen', [[true, 1, ["Bird", "Bird", "Quick Attack"], ["Wheels"], true, 0], [true, 1, ["Wheels", "Bird", "Bird", "Quick Attack"], [], false, false]]);
gleich('Chaos Magic macht „only Spell this turn"-Spells nicht unspielbar: es WIRD der gefundene Spell', 'chaosEinzig', [["Trial of Coolness", true, 400, 400, ["trialOfCoolness"], ""], ["Eraser Beam", true, 0, 400, ["eraserBeam"], ""], ["Bird", true, 400, 400, [], true], ["Fireball", true, 400, 250, [], false], ["Fireball", true, 400, 250, [], false]]);
gleich('Wer schon brennt, ist nicht verbrennbar (Fiona: kein weiteres Gold); mehr Gift zählt weiter', 'verbrannt', [[24, 24, 44, 64, true, false], false]);
