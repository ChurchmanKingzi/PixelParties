'use strict';
// Interference gegen ALLE Mehrziel-Schläge: jede AoE-Karte (Spells, Attacks, Artefakte, Kreatur-Effekte, Trigger) wird mit der echten Engine ausgelöst — Ziele: 3 Helden + 3 Kreaturen des Gegners —
// einmal ohne und einmal mit Interference (Stufe 1/2/3) am ersten gegnerischen Helden. Erwartung: Stufe 2: der Held nimmt 0; Stufe 1: höchstens die aufgerundete Hälfte; Stufe 3: KEIN gegnerischer Held nimmt Schaden.
// Aufbau: `interference.harness.js`. Neue AoE-Karten tragen sich in `AOE_KARTEN` (Standardlauf) bzw. `SZENARIEN` (eigene Vorbereitung/Auslöser) ein — Merkmal: „kann EIN Einsatz mehrere Ziele treffen?"
// (CARD_API „Interference"). Andras (Hit-all): `definitely-not-andras.test.js`.
const test = require('node:test');
const assert = require('node:assert/strict');
const { bauen, laufStandard } = require('./interference.harness');
const { SZENARIEN } = require('./interference.szenarien');

const AOE_KARTEN = [
  'Armageddon', 'Boiling Oil', 'Butterfly Cloud', 'Call for Help', 'Cataclysm', 'Chain Lightning', 'Chaos Magic', 'Explosion', 'Fireball', 'Flame Avalanche',
  'Forbidden Zone', 'Laser Volley', 'Magic Arrows', 'Pyroblast', 'Ricochet', 'Time Distortion', 'Whirlwind Strike',            // Spells / Attacks
  'Difficulty Lever',                                                                                                              // Artefakt
  'Assault Eagle', 'Gangster Angel', 'Mr. Jiggles', 'Rebelliokai Oblivious Oni', 'Cardinal Beast Qinglong',                       // Kreatur-Effekte
];


async function pruefe(name, lauf, ausgenommen = []) {
  const zufall = Math.random; Math.random = () => 0.42;   // deterministisch (Chaos Magic, Call for Help …)
  const e1 = console.error, w1 = console.warn; console.error = () => {}; console.warn = () => {};
  try {
    const basis = await lauf(0);
    const fehler = [];
    if (!(basis[0] > 0)) return [`${name}: Probelauf trifft Held 0 nicht (${basis})`];
    const s1 = await lauf(1), s2 = await lauf(2), s3 = await lauf(3);
    if (s2[0] !== 0) fehler.push(`${name}: Stufe 2 — Held 0 nimmt ${s2[0]} statt 0`);
    if (s1[0] > Math.ceil(basis[0] / 2)) fehler.push(`${name}: Stufe 1 — Held 0 nimmt ${s1[0]} (Basis ${basis[0]}, erlaubt ${Math.ceil(basis[0] / 2)})`);
    if (s3.some((x, i) => x !== 0 && !ausgenommen.includes(i))) fehler.push(`${name}: Stufe 3 — ein Held nimmt trotzdem Schaden (${s3})`);
    return fehler;
  } finally { Math.random = zufall; console.error = e1; console.warn = w1; }
}

test('Interference: jede AoE-Karte der Liste greift die Schutzstufen 1/2/3 (Held 0 des Gegners)', async () => {
  const fehler = [];
  for (const name of AOE_KARTEN) fehler.push(...await pruefe(name, (stufe) => laufStandard(name, stufe)));
  assert.deepEqual(fehler, []);
});

test('Interference: Karten mit eigener Vorbereitung/Auslöser', async () => {
  const fehler = [];
  for (const [name, sz] of Object.entries(SZENARIEN)) {
    const seite = sz.schutzSeite ?? 1;
    fehler.push(...await pruefe(name, async (stufe) => {
      const { e, gs } = bauen(stufe, sz.vorbereitung, seite);
      gs._spellDamageLog = [];
      await sz.lauf(e, gs);
      return gs.players[seite].heroes.map(h => 1000 - h.hp);
    }, sz.ausgenommen));
  }
  assert.deepEqual(fehler, []);
});

