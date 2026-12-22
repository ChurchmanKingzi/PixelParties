'use strict';
// Platzier-Regel (Spielgestalter 22.12.2026): „Auch ‚place'-Effekte erfordern noch immer Kosten wie Tribute (z. B. Blue-Ice Dragon, Foresta) und umgehen nicht Beschränkungen wie
// ‚You can only control 1' oder ‚You can only summon this card while X is true'." Gespielt im echten Spielweg (`dreadful-future-5.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'dreadful-future-5.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});

// Lagen: Tribut nicht zahlbar | zahlbar (platziert/Opfer) | „only control 1" schon da | noch nicht da | Bedingung nicht erfüllt | erfüllt | Spirit: kein Schwert | anderer Hero | Schwert.
// Der Wert für „anderer Hero" ist 1, wenn der Effekt auf jeden eigenen Hero legen darf, sonst 0; `FREMD` stünde für eine Landung beim falschen Hero.
const EIN_HERO = '0 1/2 0 1 0 1 0 0 1', JEDER_HERO = '0 1/2 0 1 0 1 0 1 1';
const ERWARTET = {
  ...Object.fromEntries(['Barker (Deck)', 'Barker (Hand)', 'Create Illusion', 'Living Illusion', 'Forceful Revival', 'Drill Sergeant', 'Shadowy Slime', 'Omikron', 'Hulijing', 'Klaus',
    'Rewrite History', 'Hockey Genie', 'Monster Nest', 'Vullary'].map(k => [k, EIN_HERO])),
  ...Object.fromEntries(['Reincarnation', 'Staff of Illusions', "The Master's Key", 'Cardinal Beast Xuanwu', 'Embodiment of Aeterna', 'Cloudy Slime', 'Ladder to the Sky'].map(k => [k, JEDER_HERO])),
  'Lone Survivor': '0 0/0 0 1 0 1 0 1 1',          // nur ohne eigene Creatures spielbar: ein Tribut ist nie zahlbar
  Layn: '0 1/2 0 1 1 1 0 1 1',                     // Layn ist selbst ein Ascended Hero: die Bedingung des Warden ist immer erfüllt
  'Steam Dwarf Engineer': '1 1/0 0 1 0 1 0 0 1',   // „negate those sacrifices": nur die Opfer entfallen, jede andere Beschränkung gilt
};
for (const [karte, werte] of Object.entries(ERWARTET)) test(`Platzier-Regel: ${karte}`, () => assert.equal(E.regel[karte], werte));
test('Platzier-Regel: jeder gespielte Weg hat eine Erwartung', () => assert.deepEqual(Object.keys(E.regel).sort(), Object.keys(ERWARTET).sort()));

test('abgebrochene Tributwahl: nichts platziert, nichts geopfert, die Karte bleibt, wo sie war', () => assert.deepEqual(E.abbruch, {}));
test('„You can only play 1 per turn" und Beschwörungssperren gelten auf jedem Weg', () => {
  assert.deepEqual(E.einerJeZug, []);
  assert.deepEqual(E.sperre, []);
});
test('Ausnahmen nur nach Kartentext: Creepy Villager legt den Gott ohne Tribut; Sparkfly Queen nur über ihren Ausnahmeweg', () =>
  assert.deepEqual(E.ausnahmen, { villager: [1, ['Creepy Villager']], normal: [false, true], ohneBedingung: [true, false] }));
test('Creepy Clown in the Box legt einen Spirit nur zu einem gegnerischen Hero mit dem Schwert', () => assert.deepEqual(E.clown, { ohne: [0, false, 1], mit: [1, true, 0] }));
