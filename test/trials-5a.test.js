'use strict';
// „Trials and Tribulations": leichte Fehler (23.12.2026), gespielt als kleine Partien (`trials-5a.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'trials-5a.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});
gleich('Wendy, the Shy Girl: ohne mögliche Beschwörung (volle Zonen, keine Schule, gefrorener Hero, Sperre) kein Angebot; zwei Kopien fragen nach einem Nein nur einmal', 'wendyAngebot', [[1, true], [0, false], [0, false], [0, false], [0, false], [1, false]]);
gleich('Ethan, the Prodigy: zwei Kopien auf der Hand fragen nach einem Nein nur einmal; unter einer Beschwörungssperre auch über einen übernommenen Hero kein Angebot', 'ethanAngebot', [[true, 1, 1], [true, 1, 2], [true, 0, 2]]);
gleich('Celia, the Class Clown und Shamanic Curse: überlebt der Spell, trägt er die höhere Stufe bis zum Ende seiner Auflösung (Iceage bietet mit 4 Schulen die Stufe 5 nicht mehr an, bei Lord Mithuru kostet sie 1 mehr)', 'celiaStufe', [[null, 0, ["❄️ Level 4"], true], [null, 0, ["❄️ Level 2"], true], ["celia", 1, [], true], ["celia", 1, ["❄️ Level 3"], true], ["fluch", 1, [], true], ["fluch", 1, ["❄️ Level 3"], true]]);
gleich('Crum, the Class Pet: am Zugende wird nur die geholte Kopie gelöscht — liegt sie gesetzt auf dem Brett oder im Deck, bleibt eine gleichnamige andere in der Ablage; liegt sie selbst in der Ablage oder Hand, geht sie', 'crumKopie', [["gesetzt", 2, ["Quick Attack"], ["Bird", "Anti Grav Trap"], [], ["Anti Grav Trap"]], ["abgeworfen", 2, ["Anti Grav Trap", "Quick Attack"], ["Bird"], ["Anti Grav Trap"], []], ["hand", 2, ["Anti Grav Trap", "Quick Attack"], ["Bird"], ["Anti Grav Trap"], []], ["deck", 2, ["Quick Attack"], ["Bird", "Anti Grav Trap"], [], []]]);
gleich('Cute Familiar: ihr Effekt leuchtet nur, wenn ein Hero mit Charme 2 wirklich etwas tun könnte (Handkarte, Ability mit Aktionskosten; auch ein übernommener Hero)', 'familiarNutzlos', [[true, 1], [false, 0], [true, 1], [true, 1], [false, 0]]);
gleich('Beato, the Eternal Butterfly: der Aufstiegsbonus nimmt jeden Namen nur einmal an und nur Karten aus der Auswahl', 'beatoVerschieden', [["Quick Attack", "Icebolt"], ["Quick Attack", "Icebolt", "Bird"], ["Quick Attack", "Bird"]]);
gleich('Difficulty Lever: auch ein übernommener Hero steht als Wirker zur Wahl, und wirkt, wenn die eigenen nicht handeln können', 'hebelUebernommen', [[true, [["hero-0-0", "hero-0-1", "hero-0-2", "hero-1-0"]], 250, 250, [["Fireball", "Difficulty Lever"], []], ["Quick Attack"]], [true, [], 250, 250, [["Fireball", "Difficulty Lever"], []], ["Quick Attack"]]]);
gleich('Accidental Dodge / Test Flight: ein Hero, der dem Treffer schon entgeht, wird für eine zweite Kopie nicht mehr angeboten; ein zweiter Hero im selben Treffer schon', 'dodgeZweiteKopie', [[2, 1, 400, 400], [3, 0, 250, 250], [2, 1, 400, 400]]);
gleich('Pet Snake: ihr Effekt leuchtet nur mit einem vergifteten Ziel; geblendet nur mit einem eigenen (auch einem übernommenen Hero)', 'schlangeZiel', [false, true, true, false, true, true]);
gleich('Santa Klaus: geliehen gilt seine eigene Negation, nicht die des eigenen Heroes auf demselben Platz (zwei weitere Karten nötig)', 'santaGeliehen', [[false, 0], [true, 2], [false, 0]]);
gleich('Barrel Home: die unverrückbare Divine Gift of Coolness steht nicht zur Wahl, eine andere Karte geht und die Zone schließt sich', 'fassCoolness', [[["equip-0-0-1", "equip-0-0-2"]], [["Divine Gift of Coolness", "_ZoneBarrel", "Cute Dog"], ["", "", "_ZoneBarrel"], ["", "", "_ZoneBarrel"]], ["Bird"]]);
gleich('Reine Such-Karten (Divine Gift of Creation …) sind bei leerem Deck grau, genau wie sie der Server dann ablehnt; mit Karten im Deck nicht', 'leeresDeckGrau', [[["Divine Gift of Creation"], false], [[], true]]);
gleich('Divine Gift of Skill: „Action-locked" bleibt sichtbar, solange der Hero gesperrt ist, auch nach der 4. zusätzlichen Ability; ohne Sperre verschwindet das Abzeichen mit der letzten, die Sperre mit Magic Arts am Wirker', 'skillAbzeichen', [[4, true], [0, true], null, [4, false], null]);
gleich('Divine Gift of The Light: die Heilung ist freiwillig (Abbruch heilt nichts, die Gelegenheit des Zuges ist vorbei), und auch Artifact-Creatures stehen zur Wahl', 'lichtDarfNein', [[1, ["hero-0-0", "hero-0-1", "equip-0-0-0", "equip-0-0-2", "hero-1-0"], true, 100, 1], [1, ["hero-0-0", "hero-0-1", "equip-0-0-0", "equip-0-0-2", "hero-1-0"], true, 100, 101]]);
gleich('Divine Gift of Equality: zweites Ziel sind nur Heroes und Creatures, keine Ausrüstung, Attachments oder Tokens', 'gleichheitZiele', [[["hero-0-0"], ["hero-0-1", "hero-1-0", "equip-1-0-1"]], 60, ["Divine Gift of Equality"], ["Quick Attack"]]);
gleich('Knight of Kings [B] mit Board of Kings: Wise Village Elder leuchtet nicht mit Abilities nur im Deck, Peter Röll bietet keine aus dem Deck an; Handkarten bleiben möglich', 'deckZu', [[false, []], [true, [["Toughness/hand"]]], [true, [["Friendship/deck"]]]]);
