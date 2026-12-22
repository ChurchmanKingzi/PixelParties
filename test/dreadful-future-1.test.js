'use strict';
// Deepsea-Tausch, Shapeshift/Deepsea Castle und Platzieren (Playtest „Dreadful Future", 22.12.2026). Echte Handler in `dreadful-future-1.spielweg.js`.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('path');
const { spawnSync } = require('child_process');

const r = spawnSync(process.execPath, [path.join(__dirname, 'dreadful-future-1.spielweg.js')], { encoding: 'utf8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (r.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;

test('Hilfsprozess liefert ein Ergebnis', () => {
  assert.ok(E, r.stderr || r.stdout);
  for (const [name, v] of Object.entries(E)) assert.equal(v.fehler, undefined, `${name}: ${v.fehler}`);
});

const DDG = 'Dark Deepsea God', BID = 'Blue-Ice Dragon', WOLF = 'Deepsea Werewolf', REAPER = 'Deepsea Reaper', L4 = 'Chaorc Ruin Mourner', L3 = 'Lunatic Golem', VILLAGER = 'Creepy Villager', MON = 'Deepsea Monstrosity';
const GOTT = { zone: [DDG, '', ''], ddg: 1, hpB: [250, 250, 250] };   // ein Exemplar, in der Zone der getauschten Creature, 150 Schaden
const dreiHand = [L4, REAPER, WOLF];
const FAELLE = [
  ['ddgShapeshift', 'Shapeshift → Dark Deepsea God: ein Exemplar, dieselbe Zone, Tribut bezahlt, Shapeshift verbraucht', { ok: true, ...GOTT, hand: dreiHand, ablage: ['Shapeshift'] }],
  ['ddgCastle', 'Deepsea Castle → Dark Deepsea God: ein Exemplar, dieselbe Zone', { ok: true, ...GOTT, hand: dreiHand }],
  ['ddgGiftHand', 'Divine Gift of the Deepsea → Dark Deepsea God aus der Hand', { ...GOTT, hand: dreiHand }],
  ['ddgGiftDeck', 'Divine Gift of the Deepsea → Dark Deepsea God aus dem Deck', { ...GOTT, hand: dreiHand }],
  ['ddgGarius', 'Garius → Dark Deepsea God aus dem Deck', { ...GOTT, hand: [REAPER, WOLF] }],
  ['cpuGarius', 'Die CPU bezahlt den Tribut, wenn die Vorleistung schon erbracht ist', { ...GOTT, hand: [WOLF, L3] }],
  ['ddgAbbruch', 'Tribut abgebrochen: kein Tausch, nichts verbraucht', { zone: [L4, WOLF, REAPER], ddg: 1, hand: [DDG, 'Shapeshift'], hpB: [400, 400, 400], ablage: [] }],
  ['opferSelbst', 'Die getauschte Creature bezahlt die Kosten ihres Ersatzes nicht mit', {
    bidZuWenig: { ok: false, zone: [L3, WOLF, ''], karten: 8, opfer: [] },
    bid: { ok: true, zone: [BID, '', ''], karten: 9, opfer: ['equip-0-0-1', 'equip-0-0-2'] },
    ddgZuWenig: { ok: false, zone: [L4, L3, ''], karten: 8, opfer: [] },
  }],
  ['festeZone', 'Plant Golem & Co. bleiben beim Tausch in derselben Zone; selbst gespielt gehen sie zum Gegner', { golem: ['Plant Golem', ''], hind: ['Elusive Hind', ''], gespielt: ['', 'Plant Golem'] }],
  ['offDuty', 'Off Duty gegen Shapeshift: alte Creature auf der Hand, neue im Deck, Zone leer', { zone: '', hand: [WOLF], birdDeck: true, birds: 1 }],
  ['keinTausch', 'Effektbeschwörung einer Deepsea fragt nicht nach dem Tausch; aus der Hand gespielt tauscht sie weiter', {
    garius: ['Deepsea Pirate', WOLF, ''], fragen: 0, karten: ['Deepsea Pirate', WOLF, L3], hand: { zone: ['Bird', 'Deepsea Pirate', ''], wolf: [WOLF] },
  }],
  ['remains', 'Drowned Remains antwortet auf den Deepsea-Tausch, nicht auf eine gewöhnliche Beschwörung', { tausch: 1, normal: 0 }],
  ['villager', 'Creepy Villager unter Beschwörungssperre: nicht aktivierbar, der Gott bleibt auf der Hand', {
    gesperrt: { ok: false, zone: VILLAGER, hand: [DDG], ddg: 1, hpB: 400 }, greatmaw: { ok: false, zone: VILLAGER, hand: [DDG], ddg: 1, hpB: 400 },
    frei: { ok: true, zone: DDG, hand: [VILLAGER], ddg: 1, hpB: 250 },
  }],
  ['encounter', 'Deepsea Encounter bietet nur an, was dort liegen darf und bezahlbar ist', {
    bird: { gefragt: true, angebot: ['Bird'], zone: 'Bird', karten: 8, gespielt: true }, gesperrt: { gefragt: false, angebot: null, zone: WOLF, karten: 8, gespielt: false },
    nurEiner: { gefragt: true, angebot: ['Bird'], zone: 'Bird', karten: 10, gespielt: true }, rider: { gefragt: true, angebot: ['Bird'], zone: 'Bird', karten: 9, gespielt: true },
    unbezahlbar: { gefragt: false, angebot: null, zone: L3, karten: 9, gespielt: false },
  }],
  ['encounterDdg', 'Deepsea Encounter → Dark Deepsea God: Tribut wird bezahlt, 150 Schaden', { ...GOTT, hand: [WOLF, L3, L3] }],
  ['encounterAbbruch', 'Deepsea Encounter: wer den Tribut abbricht, wählt neu', { angebote: [['Bird', DDG], ['Bird']], zone: ['Bird', L3, WOLF], ddg: 1, hpB: 400 }],
  ['surpriseParty', 'Surprise Party gegen Off Duty: die Creature liegt genau einmal im Deck', { offDuty: { deck: 1, brett: false }, ohne: { deck: 0, brett: true } }],
  ['deckPlatzNegiert', 'Platzieren aus dem Deck gegen Off Duty: keine zweite Kopie', { r: false, birds: 1 }],
  ['monstrosity', 'Deepsea Monstrosity kann keine andere Deepsea Monstrosity wählen', { nurMonstrosity: { zonen: [], zone: [MON, MON, ''] }, gemischt: { zonen: [2], zone: [MON, MON, ''] } }],
  ['pflichtkosten', 'The Root of all Evil und The Egg of God: Pflicht-Opfer der platzierten Creature werden bezahlt', {
    baum: { ok: true, bid: 1, opfer: 2 }, baumZuWenig: { ok: false, bid: 0, opfer: 0 }, ei: { zone: [BID, '', ''], bid: 1 }, eiZuWenig: { zone: ['The Egg of God', 'Bird', ''], bid: 1 },
  }],
];
for (const [fall, text, soll] of FAELLE) test(text, () => { assert.deepEqual(E[fall], soll); });

test('Deepsea Monstrosity: Kartentext nennt die Ausnahme, auch in der Kampagnen-Kopie und auf Deutsch', () => {
  for (const f of ['data/cards.json', 'public/academy/cards.json']) {
    const roh = require('../' + f), k = (Array.isArray(roh) ? roh : Object.values(roh)).find(c => (c.name || c.n) === MON);   // die Kampagnen-Kopie nutzt Kurzschlüssel (n, e)
    assert.match(k.effect || k.e, /Creatures in play, except "Deepsea Monstrosity"\./, f);
  }
  assert.match(JSON.stringify(require('../data/i18n/de-cards.json')), /im Spiel wählen, außer \\"Tiefsee-Monstrosität\\"/);
});
