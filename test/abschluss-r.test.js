'use strict';
// „Trials and Tribulations": Funde der Abschlussprüfung (23.12.2026), gespielt als kleine Partien (`abschluss-r.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'abschluss-r.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});
gleich('Cybug RHINOCEROS schickt eine per Effekt gebrachte Area weg: sie liegt einmal in der Ablage und nicht mehr in der Area Zone', 'rhinoArea', [["Aquanian Orkallion", true, 1, []], ["Planet in a Bottle", true, 1, []], ["Reality Crack", true, 1, []], ["Time Distortion", true, 1, []], ["Spirit of the Barbarian Sword", true, 1, []]]);
gleich('Deepsea Monstrosity stirbt, während sie einen Effekt kopiert: SIE liegt in der Ablage, ihre Zone ist frei; ohne Störung wirkt die Kopie wie bisher', 'monstrosity', [["Deepsea Werewolf", "Booby Trap", ["", "", ""], false, ["Deepsea Monstrosity"], ["Deepsea Werewolf"], 400, []], ["Deepsea Werewolf", "Firewall", ["", "", ""], false, ["Deepsea Monstrosity"], ["Deepsea Werewolf"], 320, []], ["Deepsea Werewolf", "Man-Eater Birds", ["", "", ""], false, ["Deepsea Monstrosity"], ["Deepsea Werewolf"], 400, []], ["Deepsea Werewolf", null, ["Deepsea Monstrosity", "", ""], true, [], ["Deepsea Werewolf"], 320, []], ["Deepsea Mummy", null, ["Deepsea Monstrosity", "", ""], true, [], ["Deepsea Mummy"], 400, ["stunned"]], ["Deepsea Bats", null, ["Deepsea Monstrosity", "Deepsea Bats", ""], true, [], ["Deepsea Bats"], 400, []]]);
gleich('Racket Arrow nimmt das Ziel der Attack auf die Hand: kein Schaden, keine Schadensreaktion, keine Verdopplung', 'racket', [[["Chasing the Legend", "Bird"], 0, true, 300], [["Bird"], 0, true, 300], [["Bird"], 0, true, 300], [["Spectral Armor", "Bird"], 0, true, 300]]);
gleich('Wählt eine Karte des Gegners mitten in einer Attack ein Ziel, bleibt es ein Treffer auf genau 1 Ziel', 'einZiel', [["Shield of Death", "Reiza", ["stunned", "poisoned"], 400, false, 0], ["Shield of Death", "Andras", [], 320, false, 1], ["Shield of Death", "Nieht", [], 400, true, 0], ["Cybug ANTS", "Reiza", ["stunned", "poisoned"], 400, false, 0], ["Cybug ANTS", "Andras", [], 320, false, 1], ["Cybug ANTS", "Nieht", [], 400, true, 0], ["Mountain Tear River", "Reiza", ["stunned", "poisoned"], 400, false, 0], ["Mountain Tear River", "Andras", [], 320, false, 2], ["Mountain Tear River", "Nieht", [], 400, true, 0]]);
gleich('Definitely not Andras: eingefroren oder besiegt durch die Vergeltung des ersten Treffers, trifft seine Attack trotzdem alle Ziele', 'alleZiele', [["ohne", 320, 320, 320, 40, 400, [], false], ["Heart of Ice", 320, 320, 320, 40, 400, ["frozen"], false], ["Spiky Armor", 320, 320, 320, 40, 0, [], false], ["Fireshield", 320, 320, 320, 40, 0, [], false], ["Punch in the Box", 320, 320, 320, 40, 20, [], false]]);
gleich('Man-Eater Birds: der Spell, den die gefressene Creature wirkt, tut dem Hero nichts', 'voegel', [["Elven Archer", 1, ["", "", ""], 400], ["Skeleton Priest", 1, ["", "", ""], 400], ["Demon's Gate", 1, ["", "", ""], 400], ["Chaorc Friendly Fireballer", 1, ["", "", ""], 400]]);
gleich('Rückt sofort eine andere Creature in den Platz der besiegten nach, trifft die Folgewirkung sie nicht (Reiza, Clone)', 'platz', [["Bird", 120, false, false], ["Cannon Tower", 220, true, true], ["Bird", 120, false, false], ["Cannon Tower", 220, false, false]]);
gleich('Jumpscare am Zugbeginn: die Zielwahl kommt direkt nach dem auslösenden Effekt, vor dem nächsten; nichts bleibt offen', 'jumpscare', [[["Taunting Elephant", "Jumpscare", "Jumpscare", "Taunting Elephant", "Taunting Elephant"], ["stunned"], 40, 0, null, 0], [["Taunting Elephant", "Jumpscare", "Jumpscare", "Taunting Elephant", "Taunting Elephant"], ["stunned"], 40, 0, null, 0]]);
gleich('Divine Gift of Equality auf einen Hero mit Anti Magic: gespielt und wirkungslos, die Karte ist verbraucht', 'equality', [true, 400, 0, false, ["Divine Gift of Equality"], 4]);
gleich('Bomb Arrow wählt als Artifact: Deepsea Encounter antwortet nur auf die Zielwahl der Attack', 'bombe', [[0, ["Bird", "Bird", ""], 350, 120], [2, ["", "Bird", ""], 400, 20]]);
gleich('Eine besiegte, nur geliehene Creature (Singing, Lovely Teddy, Aligning Goals): ihr Todes-Effekt gehört dem Kontrolleur, nicht dem Nutzer', 'leihe', [["Singing", [1], [3, 0], ["Cute Phoenix", 1, null]], ["Lovely Teddy", [1], [3, 0], ["Cute Phoenix", 1, null]], ["Aligning Goals", [1], [3, 0], ["Cute Phoenix", 1, null]]]);
gleich('Remote Detonator zählt nur wirklich gelöschte Golems', 'detonator', [[0, 300, 3, ["Remote Detonator"]], [2, 700, 1, ["Remote Detonator"]], [3, 900, 0, ["Remote Detonator"]]]);
gleich('Ist die Creature, deren Effekt trifft, schon vom Brett (Green Dragoneer opfert sich selbst), reagiert keine Surprise; opfert er eine andere, schon', 'quelleFort', [["Jumpscare", true, 0, 300], ["Jumpscare", false, 1, 300], ["Creepy Clown in the Box", true, 0, 300], ["Creepy Clown in the Box", false, 1, 400], ["Firewall", true, 0, 300], ["Firewall", false, 1, 300], ["Rolling Boulder", true, 0, 300], ["Rolling Boulder", false, 1, 400]]);
gleich('„into its/the same Support Zone": ist die Zone inzwischen gefüllt, wird nichts platziert — nie in eine andere Zone', 'festeZone', [[["Paraseed", "", ""], false, ["Quick Attack"]], [["Chaorc Corpse Cannibal", "", ""], true, ["Quick Attack"]], null, null, 1]);
