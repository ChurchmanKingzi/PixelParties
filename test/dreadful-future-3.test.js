'use strict';
// Playtest des Sets „Dreadful Future" (22.12.2026): Attacks, Reaktionsfenster, Action-Kosten. Echte Handler in `dreadful-future-3.spielweg.js`.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('path');
const { spawnSync } = require('child_process');

const r = spawnSync(process.execPath, [path.join(__dirname, 'dreadful-future-3.spielweg.js')], { encoding: 'utf8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (r.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;

test('Hilfsprozess liefert ein Ergebnis', () => {
  assert.ok(E, r.stderr || r.stdout);
  for (const [name, v] of Object.entries(E)) assert.equal(v.fehler, undefined, `${name}: ${v.fehler}`);
});

const ERSETZT = { bomben: 2, hand: 2, poster: 'Wanted Poster', bird: 'Bird', schaden: 50, karte: 1 };   // nur die Explosion (50) wirkt, die Bombe liegt einmal mehr in der Ablage
const FAELLE = [
  // Ziffern: erste Attack gelang, zweite ist ausgegraut, zweite gelang, zweite liegt noch auf der Hand
  ['dorf', 'Rioting Village sperrt die zweite Attack nur vom Brett, nie aus einer Hand; die Anzeige stimmt mit dem Server überein', { eigeneHand: '1010', gegnerHand: '1010', brett: '1101' }],
  ['dorfReaktion', 'Reaction-Attacks (Decapitating Strike) zählen als Attack und fallen unter Rioting Villages Grenze', {
    frei: { angebot: true, gezaehlt: 1 }, gesperrt: { angebot: false, gezaehlt: 1 }, ohneDorf: { angebot: true, gezaehlt: 2 }, eigene: [false, true] }],
  ['bombe', 'Future Tech Doomsday Bomb ersetzt jede Attack ihres Trägers vollständig, nur „cannot be negated" (Surefire Shot, Midnight Assault) nicht', {
    ochse: ERSETZT, ochseOhne: { ...ERSETZT, bomben: 1, hand: 1, schaden: 200 }, beute: ERSETZT, mitternacht: { ...ERSETZT, bomben: 1, bird: '', schaden: 0 }, punch: ERSETZT, surefire: { ...ERSETZT, bomben: 1, schaden: 200 } }],
  ['bombeTraeger', 'Future Tech Doomsday Bomb liegt nur einmal in der Ablage, auch wenn ihr Träger in der Explosion fällt', [[2, false, 0], [2, true, 0]]],
  // Phase danach / negierende Karte gespielt
  ['nachtraeglich', 'Zusatzaktion mit nachträglicher Bedingung kostet negiert die Action, eine vorher feststehende nicht', {
    rumorNegiert: '4/1', rumorTreffer: '2/0', rumorDaneben: '4/0', pillarNegiert: '4/1', pillarTreffer: '2/0', experimentNegiert: '2/1' }],
  ['nachtraeglicheKarten', 'Vertrag `zusatzaktionNachErgebnis`/`zusatzaktionNachWahl`: die bekannten Karten', {
    ergebnis: ['at-the-source-of-the-light', 'divine-gift-of-death', 'pawn-sacrifice', 'pillar-of-light', 'spreading-rumor', 'toxic-fumes'],
    wahl: ['board-of-kings', 'curse', 'fire-bolts', 'forbidden-curse-of-aging', 'frost-breaker', 'gate-to-the-armory', 'gather-intel', 'goldify', 'live-show', 'quest-of-the-chosen-one', 'shapeshift',
      'temple-of-sacrifice', 'the-salt-dunes', 'you-re-alive'] }],
  ['wizard', 'Skeleton Wizard wirkt Pillar of Light auch in Main Phase 2 und nie für eine Action', {
    main1: { gezeigt: true, phase: 2, marke: false, ablage: 1, gehandelt: 0 }, main2: { gezeigt: true, phase: 4, marke: false, ablage: 1, gehandelt: 0 } }],
  // Ziffern: Karte des Gegners eingesetzt, Stubborn Getaway angeboten
  ['stubborn', 'Stubborn Getaway hilft gegen Weathercock, Castling und Shamanic Curse, wenn der betroffene Hero sie wirken kann', { weathercock: '11', castling: '11', fluch: '11', falscherHeld: '10' }],
  ['callForHelp', 'Call for Help: Areas und Attachments sind wählbar, Reactions nicht', ['Haste', 'Light Ball', 'Rioting Village']],
  ['core', "The Core's Awakening antwortet auf eigene Reaktions-Artifacts, außer Cute Camera hat die Kette geschlossen", {
    eigene: "The Core's Awakening", ohneKopie: '', misfire: '', kamera: "Cute Camera+The Core's Awakening", kameraZu: 'Cute Camera' }],
  ['ozean', 'Dark Ocean: Reaktionen auf die Beschwörung ja, auf den On-Summon-Effekt nein', { beschwoerung: true, effekt: false, effektOhne: true, platziert: true }],
  ['rocketFist', 'Rocket Fist kehrt auf die Hand zurück (auch im Sofort-Guss), Vampire on Fire löscht sie stattdessen', {
    ohne: 'Hand', vampir: 'gelöscht', abgelehnt: 'Hand', ueberlebt: 'Ablage', sofort: 'Hand', sofortVampir: 'gelöscht' }],
];
for (const [fall, text, soll] of FAELLE) test(text, () => { assert.deepEqual(E[fall], soll); });
