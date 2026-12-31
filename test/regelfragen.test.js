'use strict';
// Entscheidungen des Spielgestalters vom 31.12.2026 zu den Regelfragen der Pool-Prüfung, gespielt als kleine Partien (`regelfragen.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawn } = require('node:child_process');

const spiele = () => new Promise((fertig) => {
  const p = spawn(process.execPath, [path.join(__dirname, 'regelfragen.spielweg.js')], { env: { ...process.env, PP_ST_SIM: '1' }, timeout: 180000 });
  let aus = '', err = ''; p.stdout.on('data', d => { aus += d; }); p.stderr.on('data', d => { err += d; });
  p.on('close', () => { const z = aus.split('\n').find(l => l.startsWith('ERGEBNIS ')); fertig(z ? JSON.parse(z.slice(9)) : { prozess: { fehler: `kein Ergebnis : ${err.slice(-1500)}` } }); });
});
const laeufe = spiele();
const gleich = (name, k, soll) => test(name, async () => assert.deepEqual((await laeufe)[k], soll));

test('die Hilfsprozesse liefern ein Ergebnis ohne Fehler', async () => {
  for (const [k, v] of Object.entries(await laeufe)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});
// [Boni für Flare, getroffene Ziele]
gleich('Tier 1 mit Bartas/Grisgar: das zweite Ziel vergibt den spielweiten Bonus nicht noch einmal', 'tierBonus', [1, 2]);
// [HP Wirker, HP Ziel 1, HP Ziel 2, Ablage] mit und ohne Spike Trap
gleich('Tier 3 - Inferno: die Ziele der Aufteilung sind gewählt, Spike Trap negiert', 'inferno', [[200, 400, 400, 1], [400, 300, 350, 1]]);
gleich('Gerrymander entscheidet bei Doom Prophecy über die Zone', 'gerryDoom', [1, 'Doom Clock']);
gleich('Gerrymander entscheidet bei Divine Gift of The Light: Ja ist Pflicht, Nein heilt nichts', 'gerryLight', [[1, true, 300], [1, null, 200]]);
gleich('Gerrymander entscheidet bei Deepsea Treasure', 'gerryTreasure', [[1, true], [1, false]]);
gleich('Mine! Mine! Mine! über einen übernommenen Hero: die Support Zone wird gewählt', 'mine', [['', '', 'Warhorse'], ['', '', '']]);
// Brett: nach Rocky, neu auf 3, zwei Züge später · Hand: nach Rocky, neu auf 3
gleich('Lawn Gnome: das neu gewählte Level ersetzt frühere Senkungen', 'gnom', [2, 3, 3, 2, 3]);
// [Reihenfolge der Fragen, bei P1 auf der Hand, bei P0 auf der Hand]
gleich('Circus Director: zuerst fragt der Kontrolleur der besiegten Creature', 'circus', [['11', true, false], ['100', false, true]]);
// [aktivierbar, wählbar, ausgeführt, Heroes, die gehandelt haben] in Main Phase 1 und in der Action Phase
gleich('Spirit of the Forbidden Grimoire: ein Effekt mit Aktionskosten kostet die Action', 'grimoire', [[false, null, false, 0], [true, ['The Spawn Mother'], true, 1]]);
gleich('Skeleton Necromancer: das abgeworfene Skeleton darf das Ziel sein, ohne Ziel in der Ablage muss es das', 'necromancer', [true, [1], ['Skeleton Archer', 'Skeleton Necromancer'], [], false, ['Skeleton Bard']]);
gleich('Pyraga reagiert nicht auf den Effekt, der sie bringt, auf den nächsten schon', 'pyraga', [['Pyraga+Monster Nest', 'Monster Nest'], 0, true]);
gleich('Taunting Elephant zählt Lunatic Golem ohne Lunatic-Cycle-Karte mit', 'elephant', [2, 1]);
gleich('Zwei + Teleportation Powder: die Ability kehrt mit dem Hero zurück', 'zweiPowder', ['weg', ['Fighting'], [], ['Luck']]);
gleich("Shu'Chaku nimmt den per Initiation Ritual angelegten Hero auf die Hand, mit Cost 0", 'shuChaku', [['Zamorin, the Spice Rajah'], [], true, 0]);
// [Handkarten, gespielt, angelegt]: mit Rings, ohne Rings, mit Rings bei falscher Handzahl
gleich('Rings of The Lovers: der betäubte Partner gibt Petrification Break frei', 'rings', [[6, true, true], [6, false, false], [3, false, false]]);
gleich('Scales of Justice verdoppelt den aktuellen Preis', 'scales', [[0, false], [80, true]]);
// je Gestalt vorher, währenddessen, nach dem Zug: [Stufe Butterfly Cloud mit Junshi, Loyals, Spiders, kontrolliert eine Creature, aufliegende]
gleich('Hulijing in Creature-Gestalt zählt als kontrollierte Creature', 'hulijing', [['Loyal Terrier', [2, 0, 0, false, 0], [1, 1, 0, true, 1], [2, 0, 0, false, 0]], ['Baby Spider', [2, 0, 0, false, 0], [1, 0, 1, true, 1], [2, 0, 0, false, 0]], ['Bird', [2, 0, 0, false, 0], [1, 0, 0, true, 1], [2, 0, 0, false, 0]]]);
