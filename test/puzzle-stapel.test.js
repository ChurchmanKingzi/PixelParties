'use strict';
// Puzzle-Daten: ein Stapel je Ability und Held (puzzle-stapel.js). Gleichnamige Kopien in getrennten Zonen zaehlten im Spiel als Level 1
// und belegten eine Zone zu viel (CP101: zwei Creativity bei Elana nebeneinander). Der Lader legt sie zusammen; die Bibliothek fuehrt keine.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { abilityStapelZusammenlegen } = require('../puzzle-stapel');

const root = path.join(__dirname, '..');
const ABILITIES = new Set(['Creativity', 'Fighting', 'Performance', 'Toughness', 'Magic Arts']);
const istAbility = (n) => ABILITIES.has(n);
const pzMit = (abilityZones, supportZones) => ({ players: [{ heroes: [{ name: 'A' }, { name: 'B' }, { name: 'C' }], abilityZones, supportZones }, { abilityZones: [[[], [], []]] }] });

test('zwei getrennte Kopien werden ein Stapel (Level 2), die Zone wird frei', () => {
  const pz = pzMit([[['Fighting'], [], []], [[], [], []], [['Creativity'], ['Creativity'], ['Performance']]]);
  const a = abilityStapelZusammenlegen(pz, { istAbility });
  assert.deepEqual(pz.players[0].abilityZones[2], [['Creativity', 'Creativity'], [], ['Performance']]);
  assert.deepEqual(pz.players[0].abilityZones[0], [['Fighting'], [], []]);
  assert.equal(a.length, 1);
  assert.equal(a[0].ability, 'Creativity');
  assert.equal(a[0].ueberschuss, 0);
  assert.deepEqual(abilityStapelZusammenlegen(pz, { istAbility }), [], 'idempotent');
});

test('Performance obenauf wandert mit, hoechstens Level 3, Ueberschuss bleibt liegen und wird gemeldet', () => {
  const pz = pzMit([[['Fighting'], ['Fighting', 'Performance'], []], [['Creativity', 'Creativity'], ['Creativity', 'Creativity'], []], [[], [], []]]);
  const a = abilityStapelZusammenlegen(pz, { istAbility });
  assert.deepEqual(pz.players[0].abilityZones[0], [['Fighting', 'Fighting', 'Performance'], [], []]);
  assert.deepEqual(pz.players[0].abilityZones[1], [['Creativity', 'Creativity', 'Creativity'], ['Creativity'], []]);
  assert.equal(a.find(x => x.ability === 'Creativity').ueberschuss, 1);
});

test('Support Zonen (Xal): ein Stapel ueber beide Zonenarten, die echte Zone hat Vorrang', () => {
  const pz = pzMit([[['Fighting'], [], []], [[], [], []], [[], [], []]], [[['Fighting'], ['Toughness'], ['Cute Doggy']], [[], [], []], [[], [], []]]);
  abilityStapelZusammenlegen(pz, { istAbility });
  assert.deepEqual(pz.players[0].abilityZones[0], [['Fighting', 'Fighting'], [], []]);
  assert.deepEqual(pz.players[0].supportZones[0], [[], ['Toughness'], ['Cute Doggy']]);
  // Ohne `istAbility` bleiben Support Zonen unberuehrt.
  const pz2 = pzMit([[['Fighting'], [], []]], [[['Fighting'], [], []]]);
  abilityStapelZusammenlegen(pz2);
  assert.deepEqual(pz2.players[0].supportZones[0], [['Fighting'], [], []]);
});

test('Bibliotheks-Puzzles: je Held hoechstens ein Stapel je Ability', () => {
  const src = fs.readFileSync(path.join(root, 'server.js'), 'utf8');
  const m = /const PUZZLE_SECRET = process\.env\.PUZZLE_SECRET \|\| '([^']+)'/.exec(src);
  assert.ok(m, 'PUZZLE_SECRET in server.js gefunden');
  const key = crypto.scryptSync(process.env.PUZZLE_SECRET || m[1], 'pxl-puzzle-salt', 32);
  const dec = (s) => { const [iv, d] = s.split(':'); const c = crypto.createDecipheriv('aes-256-cbc', key, Buffer.from(iv, 'base64')); return JSON.parse(c.update(d, 'base64', 'utf8') + c.final('utf8')); };
  const cards = JSON.parse(fs.readFileSync(path.join(root, 'data', 'cards.json'), 'utf8'));
  const abil = new Set((Array.isArray(cards) ? cards : Object.values(cards)).filter(c => (c.cardType || '').split('/').some(t => t.trim() === 'Ability')).map(c => c.name));
  const dir = path.join(root, 'data', 'puzzles');
  const fehler = [];
  let n = 0;
  for (const stufe of fs.readdirSync(dir)) {
    const sd = path.join(dir, stufe);
    if (!fs.statSync(sd).isDirectory()) continue;
    for (const f of fs.readdirSync(sd).filter(x => x.endsWith('.json'))) {
      const pz = dec(JSON.parse(fs.readFileSync(path.join(sd, f), 'utf8')).data);
      n++;
      for (const a of abilityStapelZusammenlegen(pz, { istAbility: (x) => abil.has(x) })) fehler.push(`${stufe}/${f}: ${a.ability} bei Spieler ${a.seite}, Held ${a.heldIdx} (${a.von} neben ${a.nach})`);
    }
  }
  assert.ok(n > 0, 'Puzzles gefunden');
  assert.deepEqual(fehler, [], 'getrennte Stapel derselben Ability:\n' + fehler.join('\n'));
});
