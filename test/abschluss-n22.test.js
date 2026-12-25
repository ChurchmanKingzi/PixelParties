'use strict';
// „Trials and Tribulations": Funde der Abschlussprüfung (23.12.2026), gespielt als kleine Partien (`abschluss-n22.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'abschluss-n22.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});
gleich('Schadensquelle ist der wirkende Hero, auch ein übernommener: Rools Schadens-Verdopplung trifft ihn, nicht den eigenen Hero am gleichen Platz (Memory Blast, Armageddon, Explosion Toss, Flesh-Eating Swarm Trap, Flächen auf Creatures); auch der Rückstoß von Fire Bolts nutzt nicht die Unreasonable Anger des eigenen Heroes', 'fremderSchuetze', [["Memory Blast", false, true], ["Armageddon", false, true], ["Energy Drain", false, true], ["Fire Bolts", 350, true], ["Explosion Toss", false, true], ["Flesh-Eating Swarm Trap", false, true]]);
gleich('Komplett nutzlos = nicht spielbar: Energy Drain bei vollem oder unheilbarem Nutzer (Nao darf überheilen), Memory Blast bei leerer Gegnerablage, End of the Future ohne weitere Handkarte, Divine Gift of Fire, wenn schon alles brennt', 'nutzlos', [[false, false, 400], [true, true, 399], [true, true, 350], [false, false, 400], [true, false, 400], [false, true, 390], [true, 0], [true, false, 400], [false, true, 350], [true, false], [false, true]]);
gleich('Holy Selection wickelt den Zugspieler zuerst ab, unabhängig vom Sitz (Entscheidung 61)', 'zugspielerZuerst', [["Gon", "Zamorin"], ["Zamorin", "Gon"]]);
gleich('Great Offensive fragt nur nach Creatures, die ihren Effekt gerade nutzen können (auch wenn ein Effekt davor sie erst freigibt); kann es keine, ist sie nicht spielbar', 'offensive', [[true, false, [], 400, 0], [true, false, [], 400, 0], [false, true, [], 300, 1], [false, true, [["Glasowt", "Mr. Jiggles", "Sarcophagus of Sealed Magic"], ["Mr. Jiggles", "Sarcophagus of Sealed Magic"]], 0, 1]]);
gleich('Wirkt eine Karte zwingend (Chaos-Diamond, Friedhelm, Kohtas Wiederholung), sind „you may"-Effekte ANDERER Karten weiter ablehnbar, eigene (Learning) wie die des Gegners (Smugness); Pflicht bleiben nur ihre eigenen Wahlen', 'zwang', [[[[true, false]], 450, [false]], [[[true, false]], true], [[[true, false]], 400, [false]], [[[true, false]], 600, [true, false]]]);
gleich('Learning: bricht man die Zielwahl des gewählten Spells ab, bleibt er auf der Hand, „once per turn" ist nicht verbraucht, und man darf neu wählen oder ablehnen', 'learningAbbruch', [[2, [true], ["Fireball", "Icebolt", "Quick Attack"], ["Rockfall", "Piercer of Heavens"], 0, 1], [2, [true], ["Fireball", "Rockfall", "Icebolt", "Quick Attack"], ["Piercer of Heavens"], 150, 0]]);
gleich('Learning eines übernommenen Heroes fragt dessen eigene Beschränkungen, nicht die des eigenen Heroes am gleichen Platz (Saint Nicolas, Santa Klaus)', 'learningFremd', [1, 1, 1]);
gleich('Treffer ohne Zielwahl („the Hero in the same position", „the corresponding Hero"): „is hit by …"-Karten auf der Hand (Unreasonable Anger, Barrier of Faith) werden gefragt, die Barrier wehrt den Schaden ab', 'ohneWahl', [["Moonlight Butterfly", "Unreasonable Anger", 1, 250, 400, ["unreasonable_anger"], []], ["Moonlight Butterfly", "Barrier of Faith", 3, 400, 400, [], []], ["Slippery Spikeblock", "Unreasonable Anger", 1, 400, 320, [], ["unreasonable_anger"]], ["Slippery Spikeblock", "Barrier of Faith", 3, 400, 400, [], []], ["500 Piranhas in a Monster Suit", "Unreasonable Anger", 1, 320, 400, ["unreasonable_anger"], []], ["500 Piranhas in a Monster Suit", "Barrier of Faith", 3, 400, 400, [], []]]);
