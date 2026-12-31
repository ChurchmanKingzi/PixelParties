'use strict';
// Regelentscheidungen des Spielgestalters vom 31.12.2026 (zweite Fehlersuche), gespielt als kleine Partien (`runde2-regeln.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawn } = require('node:child_process');

const laeufe = new Promise((fertig) => {
  const p = spawn(process.execPath, [path.join(__dirname, 'runde2-regeln.spielweg.js')], { env: { ...process.env, PP_ST_SIM: '1' }, timeout: 180000 });
  let aus = '', err = ''; p.stdout.on('data', d => { aus += d; }); p.stderr.on('data', d => { err += d; });
  p.on('close', () => { const z = aus.split('\n').find(l => l.startsWith('ERGEBNIS ')); fertig(z ? JSON.parse(z.slice(9)) : { prozess: { fehler: `kein Ergebnis: ${err.slice(-1500)}` } }); });
});
const gleich = (name, k, soll) => test(name, async () => assert.deepEqual((await laeufe)[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', async () => {
  for (const [k, v] of Object.entries(await laeufe)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});
gleich('eine Reaction ist eine Action ihres Heroes, auch im Reaktionsfenster [HP nach Bleed, Crescent Moon, Zugzähler]', 'reaktion', [350, 1, 1]);
gleich('Flashbang: auch eine Reaction ist die „first Action“ [Phase ohne Flashbang, Zug beendet]', 'flashbang', [3, true]);
gleich('wer keine Action ausführen darf, spielt auch keine Reaction [gefragt, Handkarten danach, Potion beim Gegner]; Surprises bleiben frei', 'sperre', {
  frei: [1, 0, false], 'Spieler gesperrt': [0, 1, false], Bound: [0, 1, false], 'Plant Golem': [0, 1, false], 'Kent mit Schulden': [0, 1, false], 'Nicolas ohne Potion': [0, 1, false], 'Nicolas mit Potion': [1, 0, true],
  'Sol Rym nach seiner Action': [0, 1, false], 'Town Guard, Surprise': [true, true], 'Town Guard, Surprise gesperrt': [false, true],
});
gleich('eine Creature wirkt einen Spell: keine Action ihres Heroes [HP, Crescent Moon], aber eine ihres Spielers [Guillotine, Spells]', 'kreatur', { "Demon's Gate": [400, 0, 1, 1], 'Skeleton Wizard': [400, 0, 1, 1], 'Skeleton Priest': [400, 0, 1, 1] });
gleich('Madame Guillotine reagiert auf beide Inventing-Nutzungen mit Secret Lab Entrance', 'lab', [1, 2]);
gleich('Learning wirkt nach REVENGE!!! nicht mehr [mit, ohne]', 'learning', [false, true]);
gleich('Cactus Creature lenkt auch die Negierung einer eigenen Creature um [Bird, Cavalry, Hero, nach Ablauf]', 'kaktus', [[false, true, false, false], [false, false, true, false], [true, false, false, false]]);
gleich('Rewrite History: ein Gifttod zählt nicht als vom Gegner besiegt [in der Ablage, Einträge]', 'rewrite', [[true, 0], [true, 1]]);
gleich('Hulijing als Creature zählt bei Embodiment of Biseria und Midnight Assault', 'hulijing', [1, true, true]);
gleich('Night unter angenommenem Namen: gelöscht wird die Karte Night', 'night', ['Night, the Herald of Chess']);
gleich('Sleeping Beauty ahmt auch einen gewonnenen aktiven Effekt nach [vor, nach der Nutzung]', 'beauty', [false, true]);
gleich('gewonnener Effekt von Fern: der Erbe legt sich selbst an, schützt den Wirt und kehrt heim (abgenommen, zerstört)', 'fern',
  [0, 1].map(() => ['', 'Pseudonia, the Skill Devourer', 240, false, 'Pseudonia, the Skill Devourer', 200, 0, 0, 0]));
gleich('Teleport: Bakhms verdeckte Surprises ziehen mit um; ohne Platz drüben kein Tausch', 'bakhm', [[1, 1, true, true], [0, 0, true, true]]);
gleich('nach abgelehntem Reaktionsfenster ist die Zielwahl Pflicht [abbrechbar?]', 'pflicht', { 'Rockfall+': false, Rockfall: true, 'Missing People+': false, 'Tail Slap': false });
gleich('… freiwillige Teile bleiben dabei ablehnbar, die Karte kommt nicht zurück [Fenster, frei, auf der Hand]', 'verzicht', { 'Bottled Flame': [true, true, false], 'Magic Emerald': [true, true, false],
  'Temple of Sacrifice': [true, true, false], 'Mysterious Core': [true, true, false], 'Begin the Race!': [true, true, false], 'Cleansing of the Land': [true, true, false] });
gleich('Great Offensive mit Guardian Beast Hu legt den Server nicht still', 'kreis', [{ Hu: [false], 'zwei Hu + Fireball': [true, true] }, true]);
gleich('eine Surprise in der Kette (Lunar Eclipse) ist keine Action [gefragt, Zugzähler, Bleed]', 'surpriseKette', [[1, 0, 0], [1, 0, 0]]);
gleich('Gerrymander entscheidet auch bei „you may“ als Zielwahl (Maya: Ja = Pflicht, Nein = nichts) und bei Coffee, nicht bei der Zielwahl eines Spells', 'gerrymander', [[1, [false], 350], [1, [], 300], [1, false], 0]);

test('Wealth: der Kartentext nennt die Resource Phase (jede Wiederholung zahlt)', () => {
  assert.match(require('../data/cards.json').find(c => c.name === 'Wealth').effect, /^1\) Gain 4 additional Gold during each of your Resource Phases\./);
});
