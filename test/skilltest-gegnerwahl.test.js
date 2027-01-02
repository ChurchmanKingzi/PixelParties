'use strict';
// Testrunde 7 (2.1.2027), Skill Test mit vier Spielern (`skilltest-gegnerwahl.spielweg.js`, eigener Prozess): „your opponent" von Karten, die in einer anderen Karte gespielt werden; übernommene Heroes; Weggang mitten im Umverteilen.
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'skilltest-gegnerwahl.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));
/** Gefragt wurde nur S0, und getroffen ist nur der gewählte S2 (`auch`: wer selbst eine Karte ausgespielt hat). */
const gewaehlt = (karten, auch = []) => ({ fragen: karten.map(n => `0:${n}`), getroffen: [2, ...auch] });

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});

gleich('Zusatz-, Sofort- und Ersatzaktionen fragen, gegen wen die Karte geht; eine Creature, die beim Beschwören niemanden meint, fragt nicht', 'zusatz', {
  Kidnapping: gewaehlt(['Kidnapping']), Iceage: gewaehlt(['Iceage']), 'Plant Golem': gewaehlt(['Plant Golem']), Champion: gewaehlt(['Champion, the Stormbringer']), 'Deepsea Pirate': gewaehlt(['Deepsea Pirate']),
  Informant: { fragen: [], getroffen: [] }, "The Master's Plan": gewaehlt(['Slow'], [3]), Silence: gewaehlt(['Slow'], [3]) });
gleich('Ein geliehener Effekt fragt für sich, auch wenn die leihende Ability schon einen Gegner hat', 'geliehen', { Singing: gewaehlt(['Singing', 'Skeleton Skull Bat']), Charme: gewaehlt(['Charme', 'Thieving']) });
gleich('Artifact aus dem Deck, Potion aus dem Potion Deck: die Ziele liegen beim gewählten Gegner', 'gratis', { Dajan: gewaehlt(['Snow Cannon']), Launcher: gewaehlt(['Smoke Vial']) });
gleich('Ghostly Warning holt den Spell gegen den angesagten Gegner nach; ist er ausgeschieden, wird neu gefragt', 'geist', { da: [['0:Iceage'], [2]], raus: [['0:Iceage', '0:Iceage'], [4]] });
gleich('Die äußere Karte behält ihren Gegner; ein Abbruch der Wahl führt zurück zur Aktionswahl; die CPU wählt selbst', 'rahmen', { innen: 2, danach: [3, 3, 3, true], abbruch: [2, 1, true, false, 1], cpu: [1, true] });
gleich('Aufgeben lässt dauerhaft abgegebene Heroes stehen und gibt übernommene heil zurück [ausgeschieden, HP des Aufgebenden, HP und Kontrolle des heimgekehrten]', 'aufgeben', [[2], [0, 900, 0], 900, null]);
gleich('Wer nur noch durch einen übernommenen Hero lebt, wird für jede Reaction gefragt [nicht gefragt]', 'nurUebernommen', []);
gleich('Light Brigade Conference: geht der Spieler mittendrin, verteilt die CPU nach ihrem Plan [höchstens 6 Schritte, keiner auf 1 HP, Summe bleibt]', 'konferenz', Array(3).fill([true, true, 1700]));

// ── Testrunde 8 (2.1.2027) ──
gleich('Censpartan War Counselor besiegt nur Creatures des angesagten Gegners [Sitze der Ziele, Creatures je Sitz]', 'censpartan', [[2], [1, 3, 1, 3]]);
const frei = (gegen) => [[true, false], [true, true, gegen]];
gleich('„counts as an additional Action, if your opponent …" gilt, wenn irgendein Gegner es erfüllt; mit erschöpftem Hero wird nur nach diesen gefragt [frisch: gespielt, danach erschöpft; erschöpft: in der Liste, gespielt, zur Wahl]', 'zusatzBedingung', {
  Polymorph: frei(null), 'Hole in the Sky': frei(null), 'Secret Entrance': frei([2, 3]), 'I Found You!': frei([2, 3]), Kidnapping: frei([2, 3]), 'Market Crash': frei(null) });
gleich('Divine Gift of Fire fragt einmal, ohne Ausgeschiedene ohne Ziele; Powder Keg fragt den Getroffenen nicht', 'eineFrage', { feuer: [[[0, 1, 2, 3]], [0, 0, 3, 0, 0]], fass: [['0:Powder Keg'], [2]] });
gleich('Mehrere Halter: der Betroffene zuerst, dann reihum', 'reihenfolge', Object.fromEntries(['Loot the Leftovers', 'Hydra Blood Arrow', 'Bubbles, the Bouncy Bunny', 'Cool Rescuer Monia'].map(k => [k, [2, 3, 0, 1]])));
const beide = [true, false, true, false];
gleich('Blind gestohlene, getauschte und verschenkte Handkarten: den Namen sehen nur die beiden Beteiligten [Sitze 0–3]', 'handDieb', { 'Secret Entrance': [beide, true], 'Thieving Strike': [beide, true], tausch: [beide, beide], geschenk: [true, false, false, true] });
gleich("Off with His Head!: nur Heroes von Gegnern mit mehr unbesiegten Heroes [angebotene Sitze, HP danach]", 'kopfAb', [[1, 3], 0]);
