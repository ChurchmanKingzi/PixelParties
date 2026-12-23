'use strict';
// „Trials and Tribulations": leichte Fehler (23.12.2026), gespielt als kleine Partien (`trials-5c.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'trials-5c.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});
gleich('Cool Tech Jetpack: wird der Träger mit leerer Hand gewählt, war das schon das „erste Mal" des Zuges — die zweite Wahl fragt nicht mehr', 'duesen', [[2, 2, 360], [0, 0, 320]]);
gleich('Hipdall holt auch eine gestohlene Karte (sie liegt im Stapel ihres Besitzers) auf die Hand; sie bleibt dessen Karte', 'hipdallGestohlen', [1, true, 0, 2, false, true]);
gleich('Spielt Swagdri ein Artifact vom Coolness Stack und wird es gelöscht, kann Hipdall es auf die Hand holen — auch ein negiertes', 'hipdallSwagdri', [[false, 1, true, false, 2], [true, 1, true, false, 2]]);
gleich('Field Standard erfrischt auch Wowkyrie, Swagdri, Thrysh und Phatnir (Level 1 oder weniger)', 'feldstandard', [["Wowkyrie", true, false, true, true, false], ["Swagdri", true, false, true, true, false], ["Thrysh", true, false, true, true, false], ["Phatnir", true, false, true, true, false]]);
gleich('Thrysh mischt das Deck, wenn die Ausrüstung daraus kommt (nicht bei einer aus dem Coolness Stack)', 'thryshMischt', [[true, 1, "Modnir, Hammer of Coolness"], [true, 0, "Modnir, Hammer of Coolness"]]);
gleich('Die oberste Karte des Coolness Stacks leuchtet nur, wenn sie spielbar ist: Platz, Hero, der sie beschwören oder tragen kann, und für String of Fine ein erlaubtes Ziel', 'stapelLeuchtet', [["Hipdall", true, true], ["Hipdall", false, "no_legal_target"], ["Hipdall", false, "no_legal_target"], ["Wildur", true, true], ["Wildur", false, "no_legal_target"], ["Modnir", true, true], ["Modnir", false, "no_legal_target"], ["String of Fine", true, true], ["String of Fine", false, "condition"]]);
gleich('Burned Contract ist ohne Creature auf dem Brett nicht spielbar', 'vertrag', [[false, 0, 0], [true, 1, 1]]);
gleich('Coolness Overcharge: Karten, die das Brett nicht verlassen können (Divine Gifts), sind kein Ziel', 'ueberladen', [["ability-0-0-0", "ability-0-0-1", "ability-0-0-2", "area-0-0", "equip-1-0-1", "coolness-0"]]);
gleich('Pusher: [B] und [W] gehören nicht zum Namen — beide Fassungen verlassen Hand und Deck', 'schubser', [true, ["Bird"], [], ["Pawn of Kings [B]", "Pawn of Kings [B]", "Pawn of Kings [W]", "Pawn of Kings [W]"]]);
gleich('Enhanced Guard Dog: trifft ein Effekt beide Seiten, zählt nur die eigene („exactly 1 card from your side") — er negiert dann die ganze Karte', 'wachhund', [["Blind Destruction", 1, 2, ["Enhanced Guard Dog", "Legendary Sword of a Barbarian King", ""], [400, 400]], ["Blind Destruction", 0, 0, ["", "", ""], [350, 300]], ["Sun Beam", 1, 2, ["Enhanced Guard Dog", "Legendary Sword of a Barbarian King", ""], [400, 400]], ["Giant Exploding Skull", 1, 1, ["Enhanced Guard Dog", "Bird", ""], [400, 400]]]);
gleich('Empty Armor: die 100 Schaden sind Kosten — sie bleiben auch, wenn Off Duty die Zusatzbeschwörung negiert, und es gibt keine Ersatzaktion (die Aktion des Heros ist ja noch da)', 'ruestung', [[2, 1, "yes", 300, "", true, 0, 2], [3, 1, "yes", 300, "", true, 0, 3], [3, 1, "no", 400, "", true, 1, 4], [3, 0, "yes", 300, "Empty Armor", false, 0, 3], [3, 0, "no", 400, "Empty Armor", false, 0, 4]]);
gleich('Chaos Magic: wird der gefundene Spell nach der Zielwahl negiert (MOE Shield), gilt er nicht als aufgelöst — ein späteres Chaos Magic findet ihn wieder', 'chaosNegiert', [[0, 250, ["Chaos Magic", "Fireball"], ["Fireball"]], [1, 400, ["Chaos Magic"], ["Fireball"]]]);
gleich('Plant Golem: auch der übernommene Hero darf nicht handeln — seine Handkarten leuchten nicht (negierter Golem: doch)', 'golem', [[{}, false], [{"0": ["Heavy Hit", "Quick Attack"]}, true]]);
gleich('Intrude: mit leerem eigenem Deck derselben Art fehlt der Knopf „Draw … as well"', 'leeresDeck', [false, true]);
