'use strict';
// Abschlussprüfung über den ganzen Kartenpool (24.12.2026): je Fund eine echte Partie (`abschluss.spielweg.js`).
const test = require('node:test');
const assert = require('node:assert');
const { execFileSync } = require('node:child_process');
const path = require('node:path');

let erg;
test.before(() => {
  const aus = execFileSync(process.execPath, [path.join(__dirname, 'abschluss.spielweg.js')], { encoding: 'utf-8', maxBuffer: 1 << 26, timeout: 170000 });
  erg = JSON.parse(aus.split('\n').find(z => z.startsWith('ERGEBNIS ')).slice(9));
});

test('Chosen Sacrifice: ausgespielt nicht mehr „aus der Hand" opferbar', () => {
  assert.deepStrictEqual(erg.chosenSacrifice, { ziele: ['equip-0-0-1'], handInstanzen: 0 });
  assert.deepStrictEqual(erg.chosenSacrificeZwei, { ziele: ['equip-0-0-1', 'hand-0-0'], hand: 0, ablage: ['Chosen Sacrifice'] });
});

const gleich = (titel, schluessel, soll) => test(titel, () => assert.deepStrictEqual(erg[schluessel], soll));
gleich('Wowhalla schützt sich je Karte neu und nur gegen Bezahlung', 'wowhallaZweimal', [1, 0]);
gleich('Wowhalla legt nach dem Schutz gegen Cybug RHINOCEROS keine zweite Stack-Karte', 'wowhallaRhino', 0);
gleich('Idej Sword - Onima: auch Cloak of Edge geht auf die Hand zurück', 'onimaCloak', ['', ['Alchemy', 'Cloak of Edge']]);
gleich('Cybug BEE fängt die Suche ab: Riffels Effekt ist verbraucht, die übrigen Kopien gehen in die Ablage', 'beeRiffel', [true, 1, false]);
gleich('Zwei Cute Spiders aktivieren dieselbe Surprise nur einmal', 'zweiSpinnen', [300, 1]);
gleich('Cute Spider bietet Spider Silk Bridge an, Assault for Teocuilatl ohne Creature des Gegners nicht', 'spinneAngebot', { 'Spider Silk Bridge': 1, 'Assault for Teocuilatl': 0 });
gleich('Heirloom Flower Rose wirkt am übernommenen Hero für dessen Kontrolleur', 'roseApfel', [0, 400]);
gleich('Echo: eine von Off Duty negierte Kopie verbraucht „once per turn"', 'echoOffDuty', 1);
gleich('Rocket Sneeze: jede von zwei gleichnamigen Ausrüstungen ist ein eigener Anlass', 'sneezeZweiKatapulte', 2);
gleich('Mirjam: auch der tödliche Treffer erhöht die ATK (wirklich erlittener Schaden)', 'mirjamGerettet', [true, 140]);
gleich('Chaos-Diamond: aufgedeckte Spells sehen sich nicht selbst in der Ablage', 'chaosDiamond', [true, false, ['Heal', 'Shooting Star'], null, 2]);
