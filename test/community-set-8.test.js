'use strict';
// Behobene mittlere Fehler des Community-Sets (Playtest 22.12.2026), gespielt als kleine Partien (`community-set-8.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'community-set-8.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});
gleich('500 Piranhas sind auch bei vollen eigenen Support Zones spielbar', 'piranhas', { ok: true, gegner: '500 Piranhas in a Monster Suit', ablage: ['Bird'], ich: 'Bird' });
gleich('Bleed-Ziele richten sich nach der Kontrolle', 'ghoul', ['hero-1-0', 'hero-1-2']);
gleich('Grave Worm kehrt in die Zone des übernommenen Heroes zurück', 'wurm', { dort: 'Grave Worm', eigene: '' });
gleich('Weapon Storm fragt den wirkenden Hero', 'storm', false);
gleich('Water Golem: gelöscht ist nicht abgelegt, das Ziel überlebt Dark Gear', 'golem', { root: 0, vorher: true, ruht: true, nachher: true });
gleich('Monster Nest taucht nach Slippery Skates sofort auf', 'nest', { vorher: 'nested', nachher: 'support', bird: 'Bird' });
gleich('Artifacts mitten in einem Creature-Effekt sind kein Creature-Effekt', 'quelle', { fragen: 0, hp: 400, archer: 'Skeleton Archer' });
gleich("The Brewer's Blade: übernommener Träger, falscher Hero, Challenge", 'brewer', { uebernommen: 1, falscherHero: 0, challenge: 1 });
gleich('Charm of Balance geht bei jedem Handzuwachs über 7', 'charm', { charme: [8, ''], guards: [8, ''] });
gleich('Balloons gegen Afflicted Pests, Crimson Web und Gold Trap', 'balloons', { pests: ['Bird', 'Shield of Life', ''], web: [false, '', 400, ['Crimson Web']], gold: [2, -4] });
