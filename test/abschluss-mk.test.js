'use strict';
// „Trials and Tribulations": Funde der Abschlussprüfung (23.12.2026), gespielt als kleine Partien (`abschluss-mk.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'abschluss-mk.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});
gleich('Grundbegriff „Target" (Entscheidung 91), kleiner Durchlauf über die Wege, auf denen Karten Ziele anbieten: je Karte die angebotenen Nicht-Targets (Abilities, Surprises, Ausrüstung, Anhängsel, Areas, Permanents, Pollution Tokens) und die fehlenden Targets (Creatures, Tokens, durch Moana erweckte Ausrüstung, Artifact Creatures) — beides leer', 'zielAngebot', []);
gleich('`engine.istTarget`: Heroes, Creatures, Creature-Tokens, Puppets, Artifact Creatures und durch Moana erweckte Karten sind Targets; Pollution Tokens, Ausrüstung, Anhängsel, verdeckte Creatures, Abilities, Surprises, Areas und Handkarten nicht', 'istTarget', [["Cannon Tower", "Mummy Token", "Robird", "Lucky Puppet Laki", "Glass Sword"], ["Warhorse", "Curse", "Pollution Token", "Cactus Creature", "Fighting", "Booby Trap", "The Rebelliokai Trail", "Bird"], true, false, false, true]);
gleich('Wählt der Gegner eine Ausrüstung, ein Anhängsel, eine Ability, eine Surprise, eine Area oder einen Pollution Token (Sun Beam), reagiert keine Karte, die von „target" spricht (Martyry, Challenge, Anti-Magnet, MOE Shield, Divine Gift of Rain, Invisibility Cloak); wählt er eine Creature, schon', 'keineTargetReaktion', [["Warhorse", []], ["Curse", []], ["Pollution Token", []], ["Luck", []], ["Booby Trap", []], ["The Rebelliokai Trail", []], ["Cannon Tower", ["MOE Shield", "Divine Gift of Rain", "Invisibility Cloak", "Anti-Magnet"]]]);
gleich('Rain of Death, Divine Gift of Forgetting und Disarm treffen nur Abilities bzw. Ausrüstung: kein Hero ist betroffen — Divine Gift of Rain, MOE Shield, Barrier of Faith, Castling, Stellan und Charm of Balance melden sich nicht; bei Memory Wipe und Magic Amethyst (wählen den Hero) schon', 'heldNichtBetroffen', [["Rain of Death", [], 0, 0], ["Divine Gift of Forgetting", [], 0, 0], ["Memory Wipe", ["Divine Gift of Rain", "MOE Shield", "Barrier of Faith"], 1, 1], ["Magic Amethyst", ["Divine Gift of Rain", "Barrier of Faith"], 1, 1], ["Disarm", [], 0, 0]]);
gleich('Firework Cannon: eine zerstörte Ausrüstung ist kein getroffenes Target (Sun Beam auf Warhorse: der Stun wird angeboten), eine zerstörte Creature schon', 'feuerwerk', [["Warhorse", true, true], ["Cannon Tower", false, false]]);
gleich('Puppets sind Targets („all targets you control" auf Laki): Tears of Creation zählt sie, Medusa\'s Curse und Poisoned Well treffen sie, Laser Volley und Forbidden Zone schaden dem gemeinsamen HP-Vorrat je Ziel wie Boiling Oil; ein Pollution Token zählt nie', 'puppets', [30, ["Medusa's Curse", [true, true, true], false], ["Poisoned Well", [true, true, true], false], ["Boiling Oil", 320], ["Laser Volley", 800], ["Forbidden Zone", 200]]);
gleich('Preserving Puppet Vinny schützt Targets: eine durch Moana erweckte Ausrüstung mit Preserve Counter ja, dieselbe Karte als gewöhnliche Ausrüstung (Moana weg) nicht', 'vinny', [[true, true], [false, false]]);
gleich('Mine! Mine! Mine! wählt ein Artifact, keinen Hero: Divine Gift of Rain, Barrier of Faith und Future Tech Escape Device melden sich nicht', 'mine', [[], "", true]);
