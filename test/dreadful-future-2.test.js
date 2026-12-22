'use strict';
// Heroes, Rha'Bi, Kontrolle und Handtausch aus dem Playtest des Sets „Dreadful Future" (22.12.2026). Echte Handler in `dreadful-future-2.spielweg.js`.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('path');
const { spawnSync } = require('child_process');

const r = spawnSync(process.execPath, [path.join(__dirname, 'dreadful-future-2.spielweg.js')], { encoding: 'utf8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (r.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;

test('Hilfsprozess liefert ein Ergebnis', () => {
  assert.ok(E, r.stderr || r.stdout);
  for (const [name, v] of Object.entries(E)) assert.equal(v.fehler, undefined, `${name}: ${v.fehler}`);
});

const LEER = ',,|,,|,,', SCHILD = ',,|Shield of Death,,|,,', MUMIE = ',,|Deepsea Mummy,,|,,';
const LETTER = 'Letter of Misinformations';
const FAELLE = [
  ['rhabiJeHeld', "Rha'Bi: jeder Hero holt nur seine eigenen Karten; stirbt einer, werden nur seine gelöscht", { liegt: 2, nachTod: 1, zurueck: 1, geloescht: 1 }],
  ['rhabiLeger', "Rha'Bi: nach einem Kontrollwechsel kommen die Karten zu dem zurück, der sie gelegt hat", { gegner: 0, ich: 1, liegt: 0 }],
  ['verdeckt', "Verdeckte Karten sind keine Artefakte (Shu'Chaku) und keine Equips", { waehlbar: ['equip-0-1-0'], equip: [true, false], hand: ['Diver Helmet'] }],
  ['shuMehr', "Shu'Chaku: Areas und eigene Surprises sind wählbar, verdeckte Karten des Gegners nicht", { waehlbar: ['area-0-0', 'surprise-0-1'], area: 0, hand: ["Smuggler's Pier"] }],
  ['moniaLadungen', 'Cool Birthday Girl Monia: 3 Ladungen je Exemplar', { eine: { vor: 3, fragen: 3 }, zwei: { vor: 6, fragen: 6 } }],
  ['umhaengen', 'Monia schützt vor dem Umhängen durch den Gegner, nicht vor dem eigenen', { gegner: false, selbst: true }],
  ['siphem', 'Siphem zählt nur Karten, die man selbst zurückgibt', { ich: { hand: ['Bird'], zaehler: 1 }, gegner: { hand: ['Bird'], zaehler: 0 } }],
  ['lab', 'Secret Lab Entrance wirkt für den, der den Träger gerade kontrolliert', {
    eigener: { ok: true, fragen: 1, ablage: 2 }, uebernommen: { ok: true, fragen: 1, ablage: 2 }, andererHeld: { ok: true, fragen: 0, ablage: 1 },
  }],
  ['birthday', 'Birthday Present ist trotz eigenem Boris spielbar', { gate: true, gegner: ['Fireball'], ich: ['Bird', 'Cute Bird'] }],
  ['spy', "The Master's Spy löst Letter of Misinformations und Mary Crestmas aus, auf beiden Seiten und erst nach dem ganzen Tausch", {
    ohne: { a: ['Bird'], b: ['Fireball'], fragen: [] },
    mary: { a: ['Bird', 'Cute Bird'], b: ['Fireball', 'Quick Attack'], fragen: ['0:Mary', '1:Mary'] },
    letter: { a: ['Bird', 'Fireball'], b: [LETTER], fragen: ['0:Letter'] },
    beide: { a: [LETTER], b: ['Bird', 'Fireball', LETTER], fragen: ['0:Letter', '1:Letter', '1:Letter'] },
  }],
  ['kontrolle', 'Arms Trade, Overcharge, Shapeshift: Karten übernommener Heroes zählen, außer unter Charme; die eines abgetretenen Heroes nicht', {
    'Arms Trade': {
      frei: { frei: true, a: 'Shield of Death,,|,,|,,', b: LEER, besitzer: 1 }, apfel: { frei: true, a: 'Shield of Death,,|,,|,,', b: LEER, besitzer: 1 },
      charme: { frei: false, a: LEER, b: SCHILD, besitzer: 1 }, abgetreten: { frei: false, a: SCHILD, b: LEER, besitzer: 0 },
    },
    Overcharge: {   // Golden Apple: der Hero selbst ist „unaffected" und nimmt keine neue Ausrüstung auf
      frei: { frei: true, a: LEER, b: ',,|The Sun Sword,,|,,', besitzer: 0 }, apfel: { frei: false, a: LEER, b: SCHILD, besitzer: 1 },
      charme: { frei: false, a: LEER, b: SCHILD, besitzer: 1 }, abgetreten: { frei: false, a: SCHILD, b: LEER, besitzer: 0 },
    },
    Shapeshift: {
      frei: { frei: true, a: LEER, b: ',,|Bird,,|,,', besitzer: 0 }, apfel: { frei: true, a: LEER, b: ',,|Bird,,|,,', besitzer: 0 },
      charme: { frei: false, a: LEER, b: MUMIE, besitzer: 1 }, abgetreten: { frei: false, a: MUMIE, b: LEER, besitzer: 0 },
    },
  }],
  ['armsTradeHin', 'Arms Trade: auch ein übernommener Hero darf die Ausrüstung tragen; sie bleibt meine Karte', { ok: true, b: 'The Sun Sword,,', besitzer: 0, seite: 1, atk: 70, gold: 14 }],
  ['burgUndMond', 'Deepsea Castle und Blood Moon under the Sea wirken auch am übernommenen Hero', {
    eigen: { ok: true, brett: 'Bird', hand: 'Deepsea Mummy', schaden: 50, fragt: '0' }, frei: { ok: true, brett: 'Bird', hand: 'Deepsea Mummy', schaden: 50, fragt: '0' },
    andereSpalte: { ok: true, brett: 'Bird', hand: 'Deepsea Mummy', schaden: 0, fragt: '' },
    charme: { ok: false, brett: 'Deepsea Mummy', hand: 'Bird', schaden: 0, fragt: '' }, abgetreten: { ok: false, brett: 'Deepsea Mummy', hand: 'Bird', schaden: 0, fragt: '' },
  }],
  ['damus', 'Damus platziert die „Ifrit"-Creature aus der Hand', { text: true }],
];
for (const [fall, text, soll] of FAELLE) test(text, () => { assert.deepEqual(E[fall], soll); });
