'use strict';
// Wächter: jeder Effekt, der als Attack/Spell gilt, definiert ein Level (Heldeneffekt: Ability-Level, sonst 0) — scripts/checks/check-treated-as-level.js.
const test = require('node:test');
const assert = require('node:assert/strict');
const { pruefe, pruefeDeklaration } = require('../scripts/checks/check-treated-as-level');
const CARDS = require('../data/cards.json');
const karten = Array.isArray(CARDS) ? CARDS : Object.values(CARDS);

test('alle Skripte, die als Attack/Spell gelten, definieren ein Level', () => {
  const { verstoesse, gepruefte } = pruefe({ karten });
  assert.deepEqual(verstoesse, [], 'Verstöße:\n  ' + verstoesse.join('\n  '));
  for (const n of ['Serket, Dread of the Desert', 'Broghan, the Frozen Guardian of the North', 'Alice, the Puppeteer Girl', 'Javelin Throw']) {
    assert.ok(gepruefte.includes(n), `Orakel findet ${n}: ${gepruefte.join(', ')}`);
  }
});

test('Deklaration: Heldenkarte → Ability (Attack Fighting, Spell Magieschule), sonst Ability oder ausdrücklich level', () => {
  assert.equal(pruefeDeklaration('treatedAsAttack', { ability: 'Fighting' }, true), null);
  assert.equal(pruefeDeklaration('treatedAsSpell', { school: 'Destruction Magic' }, true), null);
  assert.match(pruefeDeklaration('treatedAsAttack', { level: 0 }, true), /braucht die Ability/, 'Held: keine feste Zahl');
  assert.match(pruefeDeklaration('treatedAsAttack', {}, true), /braucht die Ability/);
  assert.match(pruefeDeklaration('treatedAsAttack', { ability: 'Luck' }, true), /Fighting/);
  assert.match(pruefeDeklaration('treatedAsSpell', { school: 'Fighting' }, true), /Magieschule/);
  assert.equal(pruefeDeklaration('treatedAsAttack', { level: 0 }, false), null, 'Gegenstand: ausdrücklich Level 0');
  assert.equal(pruefeDeklaration('treatedAsAttack', { ability: 'Fighting' }, false), null);
  assert.match(pruefeDeklaration('treatedAsAttack', {}, false), /kein Level/);
  assert.match(pruefeDeklaration('treatedAsAttack', true, false), /keine Deklaration/);
});

test('Vollständigkeit: ein Effekt, der eine Attack/Spell meldet, ohne Deklaration wird gemeldet', () => {
  const k = (name, cardType) => ({ name, cardType });
  const skripte = {
    A: { modul: {}, quelle: "await engine.alsAttackKette({ name: 'A', resolve })" },                                   // Held ohne Deklaration
    B: { modul: { treatedAsAttack: { ability: 'Fighting' } }, quelle: "await engine.alsAttackKette({ name: 'B' })" },  // in Ordnung
    C: { modul: {}, quelle: "await engine.heldenEffektZielwahl(ctx, { damageType: 'attack', baseDamage: 80 })" },       // Serket ohne Deklaration
    D: { modul: {}, quelle: "await engine.alsSpellKette({ name: 'D' })" },                                              // Spell ohne Deklaration
    E: { modul: {}, quelle: "// engine.alsAttackKette(…) nur im Kommentar\nconst x = 1;" },                            // Kommentar zählt nicht
    F: { modul: {}, quelle: "await engine.alsAttackKette({ name: 'F' })" },                                             // echte Attack-Karte: gedruckte Stufe
    G: { modul: {}, quelle: "src = { treatedAsAttack: engine.heldenAngriffStempel(s, h) }; await engine.alsAttackKette({})" }, // Stempel zählt
    H: { modul: { treatedAsSpell: { school: 'Destruction Magic' } }, quelle: "await engine.alsSpellKette({})" },        // in Ordnung
  };
  const r = pruefe({
    karten: [k('A', 'Hero'), k('B', 'Hero'), k('C', 'Hero'), k('D', 'Artifact'), k('E', 'Hero'), k('F', 'Attack'), k('G', 'Creature'), k('H', 'Hero')],
    ladeSkript: (n) => skripte[n],
  });
  assert.deepEqual(r.verstoesse.map(v => v.split(':')[0]).sort(), ['A', 'C', 'D']);
});
