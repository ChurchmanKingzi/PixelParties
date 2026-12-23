'use strict';
// Aggressive Town Guard (Schlaghagel, `play_guard_rush` → app-fx-135) und Kazena, the Storming Rebel (Windhose, Zonen-Animation `wind_burst` → app-fx-134).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const wache = require('../cards/effects/aggressive-town-guard');
const lies = (p) => fs.readFileSync(path.join(__dirname, '..', p), 'utf8');

function engineAttrappe() { const lauf = []; return { lauf, _broadcastEvent: (n, d) => lauf.push([n, d]), _delay: async (ms) => { lauf.push(['warten', ms]); } }; }
const schlagMs = () => Number(/const SCHLAG_MS = (\d+)/.exec(lies('cards/effects/aggressive-town-guard.js'))[1]);

test('Negierter Schlag: ein Ereignis mit Quelle (Brettseite) und Zielen, danach die Wartezeit bis zum Einschlag', async () => {
  const e = engineAttrappe();
  await wache.spellVisual(e, { owner: 1, heroOwner: 0, heroIdx: 2, zoneSlot: 1, targets: [{ type: 'hero', owner: 1, heroIdx: 0 }, { type: 'equip', owner: 1, heroIdx: 1, slotIdx: 2 }] });
  assert.deepEqual(e.lauf[0], ['play_guard_rush', { sourceOwner: 0, sourceHeroIdx: 2, sourceZoneSlot: 1, schlagMs: schlagMs(), targets: [{ owner: 1, heroIdx: 0, zoneSlot: -1 }, { owner: 1, heroIdx: 1, zoneSlot: 2 }] }]);
  assert.equal(e.lauf[1][0], 'warten');
  assert.ok(e.lauf[1][1] >= schlagMs());
  const leer = engineAttrappe(); await wache.spellVisual(leer, { owner: 0, heroIdx: 0, targets: [] });
  assert.equal(leer.lauf.length, 0, 'ohne Ziel weder Bild noch Wartezeit');
});

test('Einschlag der Riesenfaust am Client und Schaden am Server liegen auf demselben Zeitpunkt', () => {
  assert.equal(Number(/\bEIN: (\d+)/.exec(lies('public/app-fx-135.jsx'))[1]), schlagMs());
});

test('Client: beide Module sind gebaut, eingebunden und verdrahtet', () => {
  for (const m of ['app-fx-134', 'app-fx-135']) { assert.ok(lies('scripts/build.js').includes(`'${m}'`)); assert.ok(lies('public/index.html').includes(`/dist/${m}.js`)); }
  const brett = lies('public/app-board.jsx');
  assert.match(brett, /socket\.on\('play_guard_rush', onGuardRush\)/);
  assert.match(brett, /socket\.off\('play_guard_rush', onGuardRush\)/);
  assert.match(lies('public/app-fx-134.jsx'), /ppFxUeberschreiben\('wind_burst'/);
  assert.match(lies('public/app-fx-134.jsx'), /PP_ANIM_MINDAUER\.wind_burst/);
  assert.match(lies('public/app-shared.jsx'), /\n  wind_burst: \[/);
  assert.match(lies('cards/effects/kazena-the-storming-rebel.js'), /type: 'wind_burst'/);
});
