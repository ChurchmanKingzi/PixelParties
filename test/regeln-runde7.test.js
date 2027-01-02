'use strict';
// Testrunde 7 (2.1.2027): Funde im Duell. Kleine Partien (`regeln-runde7.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'regeln-runde7.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});

const ok = [0, 0];
gleich('Sword in a Bottle, Sacrificial Dagger und Alluring Light: die ATK zählt erst beim Schaden, nach den Pfeilen', 'atkPfeil', { 0: [ok, ok, ok, 80], 1: [ok, ok, ok, 90] });
gleich('Knife Throw, Friendship und Rubin sperren auch Reactions aus der Hand', 'reactionSperren', { 'Knife Throw': false, 'Heavy Hit': true, supportSpellLocked: ['Corpse Explosion'], _destructionSpellLockTurn: ['Looting'], null: ['Looting', 'Corpse Explosion'] });
gleich('Stealth, Dive Down und Butterfly Cloud schützen nur, solange ein anderer Hero für diese Quelle wählbar ist', 'schutzPaare', {
  'Jetpack+Stealth': ['1', '0'], 'Jetpack+Cloud': ['1', '0'], 'Jetpack+Dive': ['1', '0'], 'Jack+Stealth': ['1', '1'], 'Jack+Cloud': ['1', '1'], 'Jack+Dive': ['1', '1'],
  'Cloud+Stealth': ['01', '01'], 'Cloud+Cloud': ['01', '01'], 'normal+Stealth': ['0', '0'], 'normal+Cloud': ['0', '0'] });
const weg = [['Quick Attack', 'Haressassin', false], ['Bird,Quick Attack,Quick Attack', 'Haressassin', false], ['Bird', 'Fun-Fun Circus Clown']];
gleich("Hunting, Sas'Za und Circus Director holen nichts auf die Hand, was gelöscht wird oder nicht auf die Hand darf", 'aufDieHand', {
  frei: [['Quick Attack,Haressassin', '', true], ['Bird,Quick Attack,Quick Attack,Haressassin', '', true], ['Bird,Fun-Fun Circus Clown', '']],
  'Bottomless Sand Hole': weg, 'Ankhota, the Burier': weg, handLocked: [['Quick Attack', '', false], ['Bird', '', false], ['Bird', '']] });
gleich('Divine Gift of the Guardian: unter Hand-Spielsperre und Namenssperre kein Angebot', 'guardian', { frei: [true, false, true], Hand: [false, true, false], Name: [false, true, false] });
gleich('Invisibility Cloak zählt nur die gewählten eigenen Ziele', 'umhang', { 'Whirlwind Strike hero-1-0': [true, true], 'Compulsory Body Swap hero-0-0,hero-1-0': [true, true], 'Compulsory Body Swap hero-1-1,hero-1-0': [true, false] });
gleich('Create Secret Room und Trex: Level 0 auch neben Mana Absorbing Crystal und Garland of Strength', 'stufeNull', [0, true, 0, true, 0, 0]);
gleich('Off with His Head! bleibt die einzige Aktion, auch wenn Tuscan Prisoner das Zugende verhindert', 'kopfAb', { 'Off with His Head!': [0, false], 'Heavy Hit': [0, true] });
gleich('Cool Presents und Chatty Town Guard: die eigene Hand-Sperre stört nicht', 'geschenk', [true, true, true, true]);
gleich('Ladder to the Sky: eine Beschwörungssperre dieses Zuges stört nicht', 'leiter', [false, true, true]);
gleich('Board of Kings: ein unwählbarer Nachbar deckt nicht', 'koenigsbrett', { Thicket: 'equip-0-0-1', 'Perfect Disguise': 'equip-0-0-1', null: 'equip-0-0-0' });
gleich('Jump in the River: ein Hero mit Anti Magic ist für den Spell kein anderes Ziel', 'fluss', [[true, 200], [true, 400], [true, 400]]);

// Regelentscheidungen des Spielgestalters vom 2.1.2027
const L = 'Locke', Y = 'Little Lyta';
gleich('Night holt auch den Zugbeginn-Effekt von Locke und Little Lyta nach, genau einmal', 'nachtZugbeginn', { [`${L} rechts 1`]: 1, [`${L} rechts 0`]: 1, [`${L} links 1`]: 1, [`${Y} rechts 1`]: 1, [`${Y} rechts 0`]: 1, [`${Y} links 0`]: 1 });
gleich('You are the Chosen One!!! sperrt alle Karten, egal woher; Effekte ohne Karte bleiben', 'auserwaehlt', { 0: [null, true, true, true, false, true], 1: [true, false, false, true, false, false] });
gleich('Friedhelms Spell zählt als von der Hand gespielt (Ancestral)', 'friedhelm', [true, 1]);
gleich('Loot the Princess unter Schadenssperre: 0 Schaden, aber die Beute; ohne Beute grau', 'beuteGesperrt', [[true, 400, true], [false, 400, false]]);
gleich('Winged Haressassin zählt nur die gewählten eigenen Ziele', 'haressassin', { 'hero-1-0,hero-0-1': [true, 400, 350], 'hero-1-0': [true, 400, 400], 'hero-1-0,hero-1-1': [false, 350, 400] });
gleich("Broghan: die Deckgröße zählt beim Treffer (Rainbow's Arrow: +10 und zwei Karten weniger)", 'broghan', [[0, 0], [0, 30]]);
