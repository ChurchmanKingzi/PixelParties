'use strict';
// Future Tech, Guardian Beasts, Cybugs, Troop Annihilation, Diver Helmet und Energy Aura aus dem Playtest des Sets „Dreadful Future" (22.12.2026).
// Echte Handler in `dreadful-future-4.spielweg.js`.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('path');
const { spawnSync } = require('child_process');

const r = spawnSync(process.execPath, [path.join(__dirname, 'dreadful-future-4.spielweg.js')], { encoding: 'utf8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (r.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;

test('Hilfsprozess liefert ein Ergebnis', () => {
  assert.ok(E, r.stderr || r.stdout);
  for (const [name, v] of Object.entries(E)) assert.equal(v.fehler, undefined, `${name}: ${v.fehler}`);
});

const HOU = 'Guardian Beast Hou';
const FAELLE = [
  ['atkNachTod', 'Future Tech Gun / Infinite Energy Core: als Moana-Creature besiegt, fällt die ATK auf den Grundwert zurück', { 'Future Tech Gun': { vor: true, weg: '', atk: 50 }, 'Ancient Tech Infinite Energy Core': { vor: true, weg: '', atk: 50 } }],
  ['kostenAsh', 'Guardian Beasts: Ash Worms zählt als gelöscht und kommt danach genau einmal aufs Feld', { einmal: 1, zone: [HOU, 'Ash Worms', ''], gezogen: 1, geloescht: 0 }],
  ['kostenHydra', 'Guardian Beasts: eine gerettete Cute Hydra gilt nicht als gelöscht (Kosten nicht erfüllt) und liegt genau einmal vor', { gerettet: { einmal: 1, feld: true, betaeubt: false }, abgelehnt: { einmal: 1, feld: false, betaeubt: true } }],
  ['niu', 'Ganz verhinderter Schaden (Guardian Beast Gou) bekommt keinen Bonus von Guardian Beast Niu', { geschuetzt: 0, ohne: 100 }],
  ['geliehenerName', 'Future Tech Prototypes: der geänderte Name gilt für Blueprints und den Infinite Energy Core, die Karte bleibt liegen', { vor: false, nach: true, kernBonus: 20, hand: true, ablage: true }],
  ['weathercock', 'Future Tech Weathercock nimmt die umbenannte Karte und mischt genau sie ins Deck', { umbenannt: { hp: 400, imDeck: 1, ablage: false }, ohne: { hp: 300, imDeck: 0, ablage: true } }],
  ['modifier', 'Zwei Future Tech Magic Modifier auf demselben Spell addieren sich', { eins: [-1], zwei: [-3] }],
  ['helm', 'Diver Helmet verhindert die Negation durch The Cosmic Depths und hebt sie nachträglich auf, fremde Negationen nicht', { vorher: [false, false], nachher: [true, false], fremd: [true, true] }],
  ['conference', 'Light Brigade Conference fasst einen Hero mit Diver Helmet und seine Zonen nicht an', { mit: ['hero-0-1', 'hero-0-2'], ohne: ['hero-0-0', 'hero-0-1', 'hero-0-2', 'equip-0-0-1'] }],
  ['cybugs', 'Cybugs: der Treibstoff ist Kosten — auch bei negierter Aktivierung genau eine Kopie gelöscht', { negiert: { geloescht: 1, hand: 1, instanzen: 1, feld: false }, wirkt: { geloescht: 1, hand: 1, instanzen: 1, feld: true }, vertrag: true }],
  ['troop', 'Troop Annihilation: freie Wahl der Surprise Zone mit Kartenbild, der Gegner erfährt keinen Namen, eine einzige Zone ohne Frage', {
    frei: { zonen: ['', 'Cybug LOCUST', 'Cybug BEE'], bild: ['Cybug BEE', 'Cybug LOCUST'], gegner: false, eigenerFlug: ['Cybug BEE', 'Cybug LOCUST'], fremderFlug: ['?', '?'], log: false },
    eine: { zonen: ['Booby Trap', 'Booby Trap', 'Cybug BEE'], bild: [], gegner: false, eigenerFlug: ['Cybug BEE'], fremderFlug: ['?'], log: false },
  }],
  ['zonenBild', 'Jede Zonenwahl zeigt links die platzierte Karte (genannte Creature, sonst Titelkarte)', { genannt: ['Cute Bunny', null], quelle: ['Future Tech Mech', 'The Cosmic Depths'], titel: ['Diver Helmet', null], gesetzt: ['Cybug BEE', null], ohne: [null, null] }],
  ['aura', 'Energy Aura als Creature: trifft ein Flächen-Spell Träger und Aura, bleibt der Hero verschont und es werden 2 Karten gezogen; trifft er nur die Aura, nicht', {
    mit: { hero: 400, gezogen: 2, ablage: 1, getroffen: true, rest: 0 }, ohne: { hero: 400, gezogen: 2, ablage: 1, getroffen: true, rest: 0 }, nurAura: { hero: 400, gezogen: 0, ablage: 1, getroffen: false, rest: 0 },
  }],
];
for (const [fall, text, soll] of FAELLE) test(text, () => { assert.deepEqual(E[fall], soll); });
