'use strict';
// Arcade: Abschluss-Belohnung (arcade-belohnung.js). Skins neu oder ein Rang höher, je Konto und Spiel genau einmal.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { createClient } = require('@libsql/client');
const B = require('../arcade-belohnung');
const R = path.join(__dirname, '..');
const lies = (p) => fs.readFileSync(path.join(R, p), 'utf8');

async function bank() {
  const c = createClient({ url: ':memory:' }); await c.execute(B.TABELLE);
  return { run: async (sql, args = []) => ({ rowsAffected: (await c.execute({ sql, args })).rowsAffected }) };
}
const vergabe = (besitz) => async (u, s) => { const k = u + '|' + s; if (!(k in besitz)) { besitz[k] = 0; return { isNew: true, dupes: 0 }; } if (besitz[k] >= 8) return null; return { isNew: false, dupes: ++besitz[k] }; };
const SKINS = JSON.parse(lies('data/skins.json')), heldVon = (s) => Object.keys(SKINS).find(h => SKINS[h].includes(s)) || null;

test('MOE Wars bringt Sickly Mary, Dead Singer Molinda und Delusional Monia; alle drei gibt es', () => {
  assert.deepStrictEqual(B.skinsVon('moe-wars'), ['Sickly Mary', 'Dead Singer Molinda', 'Delusional Monia']);
  assert.deepStrictEqual(B.skinsVon('moe-wars').map(heldVon), ['Cute Princess Mary', 'Cute Angel Molinda', 'Cool Rescuer Monia']);
  for (const x of ['../server', 'gibt-es-nicht', '', null, {}]) assert.strictEqual(B.skinsVon(x), null);
});
test('Neue Skins werden frei, vorhandene steigen einen Rang; jedes weitere Mal gibt es nichts', async () => {
  const db = await bank(), besitz = { 'a|Sickly Mary': 2, 'a|Delusional Monia': 8 }, los = (userId, spielId = 'moe-wars') => B.abschluss({ db, userId, spielId, gibSkin: vergabe(besitz), heldVon });
  const r = await los('a'); assert.strictEqual(r.neu, true);
  assert.deepStrictEqual(r.skins, [{ skinName: 'Sickly Mary', heroName: 'Cute Princess Mary', isNew: false, dupes: 3 }, { skinName: 'Dead Singer Molinda', heroName: 'Cute Angel Molinda', isNew: true, dupes: 0 }]);      // Monia steht schon auf dem höchsten Rang
  for (let i = 0; i < 3; i++) assert.deepStrictEqual(await los('a'), { neu: false, skins: [] });
  assert.strictEqual(besitz['a|Sickly Mary'], 3); assert.strictEqual((await los('b')).skins.length, 3, 'jedes Konto für sich'); assert.strictEqual(await los('a', 'unbekannt'), null); assert.strictEqual(await los(null), null);
});
test('Zwei gleichzeitige Meldungen zählen nur einmal', async () => {
  const db = await bank(), besitz = {}, r = await Promise.all(Array.from({ length: 6 }, () => B.abschluss({ db, userId: 'a', spielId: 'moe-wars', gibSkin: vergabe(besitz), heldVon })));
  assert.strictEqual(r.filter(q => q.neu).length, 1); assert.deepStrictEqual(Object.values(besitz), [0, 0, 0]);
});
test('Verdrahtung: Gast-Fortschritt zieht mit um, Testhilfe gibt nichts, gemeldet wird beim Sieg, gezeigt erst am Ende', () => {
  const s = lies('server.js'); assert.match(s, /GAST_TABELLEN = \[[^\]]*'arcade_completions'/); assert.match(s, /app\.post\('\/api\/arcade\/complete', authMiddleware/); assert.match(s, /db\.execute\(arcadeBelohnung\.TABELLE\)/);
  assert.match(lies('arcade/moe-wars/js/main.js'), /w\.abschluss\) \{ if \(!adr\.has\('god'\)\) abschluss\(\)/); assert.match(lies('arcade/moe-wars/js/main.js'), /w\.sieg\) \{ abspann\(\)/);
  assert.match(lies('public/app-arcade.jsx'), /pp-skin-unlocked/); assert.match(lies('public/app-main.jsx'), /addEventListener\('pp-skin-unlocked', onLokal\)/);
});
