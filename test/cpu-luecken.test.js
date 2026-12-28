'use strict';
// Offene CPU-Lücken sichtbar halten (Spielgestalter 28.12.2026): Wer Rails für ein Deck baut, das eine Karte mit `cpuLuecke` nutzt, soll sie sehen und behandeln.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { loadCardEffect } = require('../cards/effects/_loader');

const dir = path.join(__dirname, '..', 'cards', 'effects');
const luecken = require('../data/cards.json').map(c => c.name)
  .map(n => [n, loadCardEffect(n)?.cpuLuecke]).filter(([, l]) => l);

test('CPU-Lücken: die Talismane, die die CPU nicht richtig bedient, sind markiert', () => {
  const namen = luecken.map(([n]) => n);
  for (const n of ['Scales of Justice', 'Reins of The Chariot', 'Lantern of The Hermit']) assert.ok(namen.includes(n), n);
});

test('CPU-Lücken: eine Leitplanke, die eine solche Karte nennt, behandelt sie (`behandelt`)', () => {
  for (const f of fs.readdirSync(dir).filter(f => /^_leitplanke-.*\.js$/.test(f))) {
    const quelle = fs.readFileSync(path.join(dir, f), 'utf8');
    for (const [name, luecke] of luecken) {
      if (!quelle.includes(name)) continue;
      const behandelt = require(path.join(dir, f)).behandelt || [];
      assert.ok(behandelt.includes(name), `${f} nennt "${name}" — offene CPU-Lücke: ${luecke}\nLücke in der Leitplanke behandeln und \`behandelt: ['${name}']\` eintragen.`);
    }
  }
});
