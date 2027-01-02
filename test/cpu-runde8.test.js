'use strict';
// Testrunde 8 (2.1.2027): Die CPU im Duell spielt, was sie vorher liegen ließ oder gegen sich selbst richtete (späte Partie, Crestinas Vorrat, „Immune", Schadenskarten mit „heal"
// im Text, Coolness Stack, freie Effekte, Divine Awakening, Life Serum).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'cpu-runde8.spielweg.js')], { encoding: 'utf-8', timeout: 240000 });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
  assert.deepEqual(E.konsole, []);
});

test('Spät in der Partie und ohne Suche: was nur ihr schadet, bleibt liegen, Nützliches spielt sie', () => {
  for (const wann of ['zug61', 'speicher']) {
    const r = Object.fromEntries(E.spaet[wann]);
    for (const k of ['MOE Bomb', 'Burned Contract', 'Cool Presents']) assert.equal(r[k], 'Hand', `${wann}: ${k}`);
    assert.notEqual(r['Blood-Soaked Coin'], 'SCHADET', `${wann}: Blood-Soaked Coin`);
    for (const k of ['Acid Vial', 'Life Serum']) assert.equal(r[k], 'gespielt', `${wann}: ${k}`);
  }
});
test('Crestina: aus dem Vorrat spielt sie jede Kartenart', () => {
  for (const [k, v] of Object.entries(E.vorrat)) assert.equal(v, 'gespielt', k);
});
const JE_KOPIE = [[true, false, 0], [false, true, 0], [false, false, 0], [false, true, 0], [false, true, 0]];
gleich('Crestina: jede Kopie hat ihre eigene Stufe, auch für die CPU [von der Hand, aus dem Vorrat, abgelehnt]; Wolflesia wirkt Spells aus dem Vorrat', 'vorratStufe', {
  Explosion: JE_KOPIE, Haressassin: JE_KOPIE, wolflesia: [false, true, 0], heroes: [[1, 2], [2]] });
gleich('„Immune" nach Freeze oder Stun: der letzte Hero wird trotzdem besiegt', 'immun', [true, true]);
gleich('Zielwahl: Schadenskarten mit „heal" im Text treffen den Gegner, Life Serum den schwächsten eigenen Hero, Petrifying Potion den stärksten gegnerischen', 'ziele', {
  frostBreaker: true, thawBlader: true, fruitBat: true, pressure: [true, 0], lifeSerum: [[400, 400, 400], [400, 250, 400]], petrifying: [[false, true, false], [false, false, false]] });
gleich('Coolness Stack: alle sieben Karten spielt sie von dort [liegen geblieben]', 'coolness', []);
gleich('Freie Effekte: Cloak of Edge, Skeleton Death Knight, Lovely Teddy; Charme 3 nur, wenn der Hero etwas bringt [Fireball noch auf der Hand, Treffer, ohne Nutzen eingesetzt]', 'frei', {
  cloak: 60, deathKnight: true, teddy: true, charme: [false, 2, false] });
gleich('Divine Awakening: Aufstieg ohne Bedingung, außer die Karte verbietet es', 'awakening', [true, true, false]);
