'use strict';
// „Trials and Tribulations": Funde der Abschlussprüfung (23.12.2026), gespielt als kleine Partien (`abschluss-mp.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'abschluss-mp.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});
gleich('Defending the Gate, Banner Bearer und Royal Guard werden vor dem Flächenschlag gefragt: auch wenn er ihren eigenen Hero im selben Schlag besiegt, einfriert oder betäubt', 'schutzVorher', [[1, "Bird", false], [1, "Bird", false], [1, "Bird", false], [1, "Bird", false], [1, 0, null], [1, 0, 20]]);
gleich('Friert Iceage den Hero mit Cactus Creature selbst ein, darf sie den Status der übrigen Ziele desselben Schlags trotzdem noch umlenken', 'kaktusVorher', [1, true]);
gleich('Tharxian Horse teilt Spell-Schaden aus: es verbraucht kein Elixir of Strength und löst keine Attack-Effekte (Null) aus', 'tharxian', [[250, true, false], [250, true, false]]);
gleich('Gigantisaur Stomp ist kein Destruction Spell: unter Ida bleibt sein Schaden senkbar', 'stampfer', [["summoning_spell"], 250]);
gleich('Spike Trap trifft die Creature, die den Spell wirkt (Demon\'s Gate, Skeleton Priest), nicht den Hero über ihr', 'spikeTrap', [[400, 50, 400], [400, null, 400]]);
gleich('Reflection und Cactus Creature antworten auch auf den Status einer Surprise', 'statusAusSurprise', [[[], ["poisoned"]], [[], ["frozen"]], [[], ["burned"]], [[], "Cactus Creature"]]);
gleich('Bottled Flame: Divine Gift of Rain und Barrier of Faith dürfen vor dem Brennen antworten', 'flaschenfeuer', [[[true, true, true], true], [[false, false, false], false], [[false, true, true], true]]);
gleich('Unter „cannot draw or add cards" heilt Elixir of Recovery weiter; unter Knight of Kings [B] holt Planet in a Bottle eine Area aus der Hand', 'sperreNurTeil', [[true, true, false, 2], [true, true, ["Acid Rain"]], [true, false, []]]);
gleich('Frost Rune friert bis zum Ende des nächsten Gegnerzugs ein, egal in wessen Zug sie auslöst', 'frostRune', [[true, true, false, false], [true, true, true, false]]);
gleich('Besiegen Man-Eater Birds oder Assault for Teocuilatl eine Creature, darf Divine Gift of Rain sie schützen', 'regenVorBesiegen', [[1, "Burning Skeleton", 3], [1, "Burning Skeleton", 3]]);
gleich('Pure Advantage Camel löst auch aus, wenn der Gegner in MEINER Resource Phase zieht, nicht in seiner eigenen', 'kamel', [[true, true], [false, false]]);
gleich('Arcane Eyes: das Umdrehen der Surprise-Creatures ist nicht aktivierbar, Sabrina opfert nichts dafür, Reactions aus der Hand bleiben erlaubt', 'arkaneAugen', [[true, true, "", 400], [false, false, "Neurotoxic Mut-Ant", 400]]);
gleich('Elixir of Cold friert auch Ziele ein, die ein Spell ohne Schaden trifft; wen der Spell nicht berührt oder nur heilt, bleibt frei', 'kaltesElixier', [[[false, false, false], [true, false, false], false], [[false, false, false], [false, false, false], true], [[false, false, false], [true, true, true], true], [[false, false, false], [false, false, false], false], [[false, false, false], [false, false, false], false]]);
gleich('Afflicted Pests und Cactus Creature unter Bakhm wählen sich beim Auflösen nicht selbst', 'nichtSichSelbst', [["equip-0-0-0"], ["hero-1-0", "hero-1-2"]]);
gleich('500 Piranhas: die Wahl der Creature öffnet Divine Gift of Rain; geschützt bleibt sie liegen und die Piranhas sind verbraucht', 'piranhas', [[1, "Archer", 1, false], [1, "500 Piranhas in a Monster Suit", 0, false]]);
gleich('Fällt der einzige Wirker im selben Flächenschlag, darf er Chasing the Legend trotzdem noch für eine der getroffenen Creatures spielen', 'legendeImSchlag', [[1, 0, ["Bird"]], [1, 250, ["Bird"]]]);
