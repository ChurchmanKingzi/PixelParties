'use strict';
// Testrunde 7 (2.1.2027): woher eine Karte kommt — Besitzer, Stufe, Sperren und Ausgrauen je Quelle. Kleine Partien (`kartenquellen.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'kartenquellen.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});

// Orte: A = Ablage, L = Löschstapel, B = Brett, H = Hand, V = Crestinas Vorrat; Ziffer = Spieler
gleich("Crestinas Vorrat: dieselben Karten grau bzw. hell wie auf der Hand", 'grau', [true, { blocked: ['Disarm'], nie: ['Glass of Marbles'], tor: ['Debt-O-Tron Model Money Printer'], hand: ['Blueprints'], preis: ['Beer'], kredit: ['Debt-O-Tron Damage Fees'], reaktion: ['Gigantisaur Skull'], ohneHero: ['Backstab'] }]);
gleich('Knight of Kings [W] sperrt nur Karten von der Hand, keine Beschwörung von anderswo', 'sperre', { 'Pyramid of Schemers': true, 'Slave Trader': true, Pinta: true, 'Ash Worms': true, Hipdall: true, Hand: false });
gleich('Die Senkung einer Handkopie gilt nicht für die Karte im Deck, Mana Absorbing Crystal auch nicht', 'stufe', { Friedhelm: ['', 'deck'], Taio: ['hand', 'deck', 'deck'], 'Elven Druid': ['H0', 'B0,H0'] });
gleich('Planet in a Bottle, Reality Crack, Love Shot: eine gegnerische Area bleibt Karte des Gegners', 'area', { 'Planet in a Bottle': ['B0', 'A1'], 'Reality Crack': ['B0', 'A1'], 'Love Shot': ['B0', 'A1'] });
gleich('Sofort-Aktion mit gestohlenem und eigenem Attachment: jede Kopie behält ihren Besitzer', 'anhang', { 'gestohlen hero-1-0': ['A1,H0', 0], 'eigen hero-1-0': ['A0,H0', 1], 'gestohlen hero-0-1': ['A1,H0', 0], 'eigen hero-0-1': ['A0,H0', 1] });
const weg = ['A0 weg', 'A0 bleibt'];
gleich('Forbidden Grimoire wird verbraucht, wenn der Hero den Spell nur dank ihm wirkt, auch über einen Effekt', 'grimoire', { Learning: weg, Aurora: weg, Friedhelm: weg, Taio: weg, Archibald: weg });
gleich('Abwurf und Löschen der gestohlenen Kopie: die eigene bleibt meine', 'abwurf', { abwerfen: 'A0,A1', löschen: 'A0,L1' });
gleich('Unwanted Audience, von Divine Gift of Rain negiert, geht in die Ablage', 'regen', ['A0', true, 0, false, 0]);
gleich('Gestohlene Spells, die sich früh ablegen, gehen über Sofort-Aktion und Learning zu ihrem Besitzer', 'frueh', { 'Cell Escape': ['A1', 'A1'], 'Gather Intel': ['A1', 'A1'], 'Live Show': ['A1', 'A1'], 'Forbidden Zone': ['L1', 'L1'] });
gleich('Effekte „from your hand" nehmen auch aus Crestinas Vorrat', 'vorrat', {
  'Monster in a Bottle': ['B0', 0], 'Planet in a Bottle': ['B0', 0], 'Reality Crack': ['B0', 0], 'Metamorphosis of Serket': ['B0', 0], 'Difficulty Lever': ['A0', 0], 'Call for Help': ['B0', 0],
  'Victory Phoenix Cannon': ['A0', 0], Nieht: ['A0', 0], Taio: ['A0', 0], Shapeshifter: ['B0', 0],
});
gleich('Hammer Throw: eine Handkarte zahlt für ein Artifact aus dem Vorrat', 'hammer', [['B0', 'L0'], ['V0', '']]);
gleich('Bad Birthday Girl Cecilia holt meine Karte vom gegnerischen Coolness Stack: sie ist wieder meine', 'cecilia', ['A1', 'A0']);
gleich("Spells, die Demon's Gate, Chaorc Friendly Fireballer und Skeleton Wizard aus der Hand wirken, zählen als gespielte Handkarten", 'zaehlen', { "Demon's Gate": [false, 1], 'Chaorc Friendly Fireballer': [false, 1], 'Skeleton Wizard': [false, 1] });
gleich('Plätze, Ziele und Beschwörungssperren nennt der Server für Vorratskarten wie für Handkarten', 'listen', [[], [], true]);
gleich('Greatmaw Remora und Grinning Cat sperren auch Creatures aus dem Vorrat', 'vorratSperre', [true, false, false]);
gleich('Rabatte einer Handkarte gelten nicht für die Vorratskarte mit derselben Platznummer', 'vorratPreis', { Warhorse: [5, 8], Wheels: [7, 10], 'Cool Presents': [1, 'hand-0-1', 4, 'hand-0-0,hand-0-1'] });
gleich('Possessed Blade aus dem Vorrat: gratis an einen gegnerischen Hero ohne Abilities', 'klinge', [{ 0: -8, 1: -8, 2: -8, g0: -8, g1: 4, g2: -8 }, true, true]);
