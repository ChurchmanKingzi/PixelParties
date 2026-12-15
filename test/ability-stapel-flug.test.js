// Wächter: Effekte, die eine Ability aus DECK oder ABLAGE anlegen, müssen einen Flug „Stapel → Ability Zone" senden
// (`engine.abilityFlugVonStapel` bzw. `deck_to_ability_animation`/`play_pile_transfer`). Ohne ihn erscheint die Karte ohne Flug (direktes Anlegen)
// oder fliegt sichtbar von der Hand (Durchgang über `handZugangSync` + `attachAbilityFromHand`).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { GameEngine } = require('../cards/effects/_engine');

const DIR = path.join(__dirname, '..', 'cards', 'effects');

test('Skripte, die Abilities aus Deck/Ablage anlegen, senden einen Stapel-Flug', () => {
  const fehlt = [];
  for (const f of fs.readdirSync(DIR).filter(n => n.endsWith('.js') && !n.startsWith('_'))) {
    const s = fs.readFileSync(path.join(DIR, f), 'utf8');
    const holtAusStapel = /takeFromPile(Sync)?\(\s*\w+,\s*'(deck|discard)'/.test(s);
    const legtAn = /abilityOrtBelegen\(|attachAbilityFromHand\(/.test(s);
    if (!holtAusStapel || !legtAn) continue;
    if (/abilityFlugVonStapel|deck_to_ability_animation|play_pile_transfer|gibFrei\(/.test(s)) continue;
    fehlt.push(f);
  }
  assert.deepEqual(fehlt, [], `Anlegen aus Deck/Ablage ohne Flug: ${fehlt.join(', ')}`);
});

test('abilityFlugVonStapel: Ereignis mit Quelle, Slot und gegnerischer Zielseite; im Schnellmodus nichts', async () => {
  const e = Object.create(GameEngine.prototype);
  const ev = []; let wartet = 0;
  e._broadcastEvent = (n, d) => ev.push([n, d]);
  e._delay = async (ms) => { wartet += ms; };
  await e.abilityFlugVonStapel(0, 'deck', 'Training', 1, 2, { art: 'ability', slot: 1 });
  assert.deepEqual(ev[0], ['deck_to_ability_animation', { owner: 0, heroIdx: 2, slotIdx: 1, cardName: 'Training', count: 1, source: 'deck', destOwner: 1 }]);
  assert.equal(wartet, 480);   // Landung bei 80 % der 600 ms
  await e.abilityFlugVonStapel(0, 'discard', 'Divinity', 0, 0, { art: 'support', slot: 0 });
  assert.deepEqual(ev[1][1], { owner: 0, heroIdx: 0, slotIdx: 0, cardName: 'Divinity', count: 1, source: 'discard', zoneKind: 'support' });
  e._fastMode = true;
  await e.abilityFlugVonStapel(0, 'deck', 'Training', 0, 0, { art: 'ability', slot: 0 });
  assert.equal(ev.length, 2);
});
