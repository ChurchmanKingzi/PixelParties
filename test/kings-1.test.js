'use strict';
// Knight of Kings [W] und [B], gespielt als kleine Partien (`kings-1.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'kings-1.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});

gleich("Knight [W] in der Main Phase: Zusatzaktion, danach ist die ganze Hand gesperrt", 'wMain', [true, ["Knight of Kings [W]"], [false, false, false, false, false, false, false], 8, "all"]);
gleich("Knight [W]: Abbruch kostet nichts und sperrt nichts", 'wAbbruch', [[], ["Knight of Kings [W]", "Beer", "Quick Attack"], null]);
gleich("Knight [W] in der Action Phase: Zusatzaktion mit Handsperre, normale Aktion ohne, oder Abbruch", 'wAction', {"special": [["Knight of Kings [W]"], 3, "all", false], "normal": [["Knight of Kings [W]"], 4, null, false], "cancel": [[], 3, null, true]});
gleich("Knight [W] mit Board of Kings: „of Kings“-Karten bleiben spielbar", 'wBoard', [{"Beer": false, "Bird": false, "Queen of Kings [W]": true, "Castling": true}, "of-kings"]);
gleich("Knight [W]: ohne Board of Kings gilt die Sperre auch für „of Kings“-Karten", 'wBoardWeg', [false, "of-kings", false, "all"]);
gleich("Knight [W]: nur der erste Knight des Zuges zählt als Zusatzaktion", 'wZweiter', {"main": [false, true, 4, 1], "nachB": [["Knight of Kings [B]"], false, 4], "platziert": [["Knight of Kings [B]"], false]});
gleich("Knight [W]: die Sperre endet mit dem Zug und gilt nur für die eigene Hand", 'wEnde', [[true, false], false, true, true]);
gleich("Knight [W]: auch Reaktionen aus der Hand sind gesperrt", 'wReaktion', [true, false]);
gleich("Knight [W]: ohne tauglichen Hero oder freie Zone nicht beschwörbar", 'wGeht', [[false, 2, null], [false, 2, null], [false, 2, null]]);
gleich("Knight [B]: die Sperre gilt nur mit Rook und Board of Kings und einem wirksamen Knight", 'bWann', {"voll": [[false, false], [true, true]], "fremdesBoard": [[false, false], [true, true]], "queenB": [[false, false], [true, true]], "queenW": [[false, false], [true, true]], "ohneBoard": [[true, true], [true, true]], "ohneRook": [[true, true], [true, true]], "fremderRook": [[true, true], [true, true]], "nurQueen": [[true, true], [true, true]], "beide": [[false, false], [false, false]], "verdeckt": [[true, true], [true, true]], "gefroren": [[true, true], [true, true]], "heldBetaeubt": [[false, false], [true, true]], "heldTot": [[false, false], [true, true]], "negiert": [[true, true], [true, true]], "negiertQueen": [[false, false], [true, true]]});
gleich("Knight [B]: der Gegner darf weiter ziehen", 'bZiehen', [1, 3]);
gleich("Knight [B]: sein Besitzer darf in den fremden Stapel greifen", 'bFremd', [true, false]);
gleich("Knight [B]: die Sperre endet mit Knight oder Rook", 'bEnde', [[false, 1, true], [false, 1, true]]);
gleich("Knight [B]: Effekte, die nur von Deck oder Ablage leben, sind ausgegraut", 'bGrau', {"Garius, the Great Reformer": [[false, 0, 0], [true, 1, 0]], "Cute Annoyance Mini": [[false, 0, 0], [true, 1, -2]], "Cecilia, the Harrowing Crusader": [[false, 0, 0], [true, 1, 1]], "Elven Druid": [[false, 0, 0], [true, 1, 0]], "Monster Nest": [[false, 0, 0], [true, 1, 0]], "Skeleton Necromancer": [[false, 0, 0], [true, 1, -1]], "Steam Dwarf Engineer": [[false, 0, 0], [true, 1, 0]], "Trapping": [[false, 0, 0], [true, 1, 0]], "Inventing": [[false, 0, 0], [true, 1, 0]], "Living Illusion": [[false, 0, 0], [true, 1, -1]], "Raise the Minions!": [[false, 0, 0], [true, 1, -1]], "Mysterious Core": [[false, 0, 0], [true, 1, -1]], "Create Illusion": [[false, 0, 0], [true, 1, -1]], "Surprise Party": [[false, 0, 0], [true, 0, -1]]});
gleich("Knight [B]: bei „hand or deck“ stehen nur Handkarten zur Wahl", 'bHandOderDeck', [[["hand"], ["Bird"]], [["deck", "hand"], ["Bird"]]]);
gleich("Knight [B]: Auslöser im gegnerischen Zug stellen keine Frage ohne Wirkung", 'bAusloeser', {"Hell Fox": [[0, 0], [1, 1]], "Pinaxolotl": [[0, 0], [3, 1]], "Loyal Shepherd": [[0, 0], [2, 1]], "Monsieur Pete, the Booty Raider": [[0, 0], [1, 1]]});
gleich("Knight [B]: gegnerischer Stapel und Umsortieren bleiben erlaubt", 'bErlaubt', {"Infiltration": 1, "Skulltop": [false, true, 1], "Premonition": "Cute Cat"});
gleich("Chaos Magic unter Knight [B]: aufgedeckte Karten bleiben im Deck", 'bChaosMagic', [[0, 0, true, 0], [1, 1, true, 0]]);
