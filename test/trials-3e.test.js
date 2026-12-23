'use strict';
// „Trials and Tribulations": mittlere Fehler (23.12.2026), gespielt als kleine Partien (`trials-3e.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'trials-3e.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});
gleich('Vengeful Attack: nach einem Platztausch (Teleport) ist der Hero wählbar, der getötet hat, nicht sein alter Platz', 'racheTausch', [true, true, ["hero-1-1 Gon, the Frostbringer"]]);
gleich('The White Eye: abwerfen muss, wer den getroffenen Hero KONTROLLIERT', 'augeKontrolle', [[2, 1], [2, 1]]);
gleich('Stealth: eine Senkung durch Forbidden Grimoire oder Ethan zählt — der Icebolt ist dann Level 0 bzw. 1', 'stealthSenkung', [["hero-1-0", "hero-1-1", "hero-1-2"], ["hero-1-1", "hero-1-2"], ["hero-1-1", "hero-1-2"], ["hero-1-0", "hero-1-1", "hero-1-2"]]);
gleich('Alliance: sind alle übrigen Heroes des Nutzers durch Stealth unwählbar oder besiegt, ist der Alliance-Hero wählbar (auch wenn sie nur eine zweite Alliance schützt)', 'bundStealth', [["hero-0-1", "hero-0-2"], ["hero-0-0"], ["hero-0-0"], ["hero-0-2"], ["hero-0-0", "hero-0-1"]]);
gleich('Knife Throw: auch negiert ist es die einzige Attack des Zuges, die Ersatzaktion darf keine weitere Attack sein', 'messerNegiert', [[true, ["Bird"], true], [true, ["Critical Strike", "Bird", "Quick Attack"], false]]);
gleich('Coreling: „may activate its active effect this turn" anderer Karten bleibt den ganzen Zug; die Haste vom Spirit fällt weiter mit ihm', 'corelingHaste', [true, true, false]);
gleich('Coreling: ein Sieg mit einer übernommenen Creature zählt für ihren Kontrolleur, nicht für ihren Besitzer', 'corelingTat', [[true, 0, true, "Coreling"], [true, 0, true, "Coreling"]]);
gleich('Jump in the River: der Schutz endet mit dem Zug des Gegners, Burn und Poison treffen zu Beginn des eigenen Zuges wieder', 'flussEnde', [[false, 60], [true, 60], [false, 30], [true, 30]]);
gleich('Jump in the River: eine Creature, die von allem unberührt ist (Baihu, Hot Skull Potato), ist kein anderes Ziel und hält den Schutz nicht', 'flussUnberuehrt', [[0, false], [0, false], [40, false], [0, true], [40, false], [0, true], [40, false], [0, true]]);
gleich('Blackport Soldier #55: auch die eigene Heilung wirkt nicht auf die eigenen Creatures (ihre eigene schon); ohne ihn wird geheilt', 'soldatHeilung', [60, 80, 60, 120, 120, 120]);
gleich('Open Invitation: unter Hatusbal des Gegners wird der Ascended Hero nicht zurückgemischt', 'einladung', [["Kohta, Master of Super-Killing", "Kohta, the Silent Observer", true], ["Kohta, Master of Super-Killing", "Kohta, Master of Super-Killing", false]]);
gleich('Barkeeper: Siege und Jenny sperren nur Karten aus Deck oder Ablage, das Beer kommt von außerhalb; Cats of the Pharaoh und eine Hand-Sperre sperren es', 'wirt', [6, 6, 6, 0, 0]);
gleich('Last Resort: auch ein Abzug an der Handkopie (Fiona, Divine Gift of Magic) senkt die Stufe nicht; ein anderer Spell wird gesenkt', 'letzterAusweg', [[0, false, false], [3, false, true], [true, true, false]]);
gleich('Memory Wipe: „They must send“ — die Abilities wählt, wer den Hero kontrolliert', 'wischWahl', [[0, 1, 1, 1], 2, 0]);
gleich('Forbidden Grimoire: auch ein Spell, der als Reaction, Surprise oder Ersatzaktion nur dank ihm gewirkt wird, verbraucht es — mit eigener Stufe bleibt es', 'grimoireWege', [[true, false], [true, true], [true, false], [true, true], [true, false], [true, true], [true, false], [true, true]]);
gleich('Forbidden Grimoire: auf einem übernommenen Hero und bei einem negierten Spell geht es ebenso in die Ablage (die seines Besitzers)', 'grimoireFremd', [[true, false, [false, true]], [true, true, [false, false]], [true, 400, false]]);
gleich('Legendary Sword: beim übernommenen Hero beschwört ER, mit seinen Stufen in seine Zone', 'schwertFremd', [["", "", ""], ["Legendary Sword of a Barbarian King", "Bird", ""], 0]);
gleich('Charme Stufe 3: auch die Creatures in den Support Zones des Heroes sind bis Zugende unberührt; danach wieder angreifbar', 'charmeZonen', [["Bird", 0], ["Bird", 0], ["Bird", 0], ["Bird", 0], ["", 0], ["Bird", 0], ["", 0], ["", 0]]);
gleich('Charme Stufe 1 mit Luck: die Ansage gilt wie bei eigenem Luck bis zum eigenen nächsten Zug', 'charmeLuck', [[true, 3, true], [true, 0, false], [true, 3, true], [true, 0, false]]);
gleich('Truth-Seeing Eye: auch der Schaden der Attacks und Spells lässt sich nicht umleiten (Bubbles, Brachion, Johanna, Mean Cute Cat, Prophecy of Tempeste)', 'augeUmleiter', ["bubbles 0", "bubbles 40", "brachion 0", "brachion 40", "johanna 20", "johanna 40", "katze 0", "katze 40", "tempeste 0", "tempeste 40"]);
gleich('Enhanced Guard Dog: auch wer genau eine Karte ohne Zerstörung ablegen lässt (Areas, Overheat, Exorcism, Barrel Home, Memory Wipe), wird von ihm ganz negiert', 'hundFenster', ["Overheat: Hund 1 Verlust 0 HP 400 Area ", "Cleansing of the Land: Hund 1 Verlust 0 HP 400 Area ", "Attack of a God: Hund 1 Verlust 0 HP 400 Area ", "Reality Crack: Hund 1 Verlust 0 HP 400 Area ", "Cataclysm: Hund 1 Verlust 0 HP 400 Area ", "Exorcism: Hund 1 Verlust 0 HP 400 Area ", "Exorcism: Hund 0 Verlust 1 HP 400 Area ", "Barrel Home: Hund 1 Verlust 0 HP 400 Area ", "Memory Wipe: Hund 1 Verlust 0 HP 400 Area ", "Bucket: 1 1"]);
gleich('Fire Bomb: Enhanced Guard Dog wird nur bei genau einer Karte seiner Seite gefragt, auch bei einer Ability, und negiert dann die ganze Bombe', 'bombeHund', ["zwei: Hund 0 Verlust 2/0", "je eine: Hund 1 Verlust 0/0", "Ability: Hund 1 Verlust 0/0"]);
gleich('Trap Sabotage: negiert Enhanced Guard Dog die Karte, bleiben auch die Kopien der Surprise in Hand und Deck', 'sabotageHund', [0, 3]);
gleich('Disarm: auch der einzige mögliche Hero wird gewählt, Glass Wall und Create Secret Room reagieren', 'disarmEinzig', ["Glass Wall true Schild Shield of Life,,,,,,,,", "Glass Wall true Schild Shield of Life,,,Shield of Life,,,,,"]);
