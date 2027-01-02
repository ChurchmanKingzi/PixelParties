'use strict';
// Cheatcode 4444 (Hauptmenü): schaltet alle Skins frei — echter Server auf freiem Port mit Wegwerf-Datenbank.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const net = require('net');
const { spawn } = require('child_process');

const root = path.join(__dirname, '..');
const SKINS = [...new Set(Object.values(JSON.parse(fs.readFileSync(path.join(root, 'data', 'skins.json'), 'utf8'))).flat())];
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pp-cheat-skins-'));
const dbPath = path.join(tmp, 'test.db');
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
let proc = null, B = '';

async function dbx(stmt) {   // kurzlebige Verbindung; bei BUSY nochmal (der Server schreibt an derselben Datei)
  for (let i = 0; ; i++) {
    const c = require('@libsql/client').createClient({ url: 'file:' + dbPath });
    try { return await c.execute(stmt); }
    catch (e) { if (!/SQLITE_BUSY|locked/i.test(String(e && (e.code || e.message))) || i > 100) throw e; await sleep(30); }
    finally { try { c.close(); } catch { /* ok */ } }
  }
}

test.before(async () => {
  await dbx('PRAGMA journal_mode = WAL');
  const port = await new Promise((res, rej) => { const s = net.createServer(); s.listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => res(p)); }); s.on('error', rej); });
  B = 'http://127.0.0.1:' + port + '/api';
  proc = spawn(process.execPath, [path.join(root, 'server.js')], {
    cwd: root, stdio: ['ignore', 'pipe', 'pipe'],
    env: { ...process.env, PORT: String(port), PP_DB_PATH: dbPath, PP_DEMO_RECORD: '0', NODE_ENV: 'test' },
  });
  await new Promise((resolve, reject) => {
    let log = '';
    const to = setTimeout(() => reject(new Error('Server startet nicht:\n' + log.slice(-2000))), 90000);
    const on = (d) => { log += d; if (log.includes('running on')) { clearTimeout(to); resolve(); } };
    proc.stdout.on('data', on); proc.stderr.on('data', on);
    proc.on('exit', (c) => { clearTimeout(to); reject(new Error('Server beendet (' + c + '):\n' + log.slice(-2000))); });
  });
}, { timeout: 100000 });
test.after(async () => {
  if (proc) { proc.kill('SIGKILL'); await sleep(200); }
  try { fs.rmSync(tmp, { recursive: true, force: true }); } catch { /* ok */ }
});

test('4444: Gäste nicht, sonst alle Skins (auch die freischaltbaren); nochmal ändert nichts, Kopien bleiben', async () => {
  let g = null;
  for (let i = 0; i < 20 && !(g && g.token); i++) { g = await (await fetch(B + '/auth/guest', { method: 'POST' })).json(); if (!g.token) await sleep(100); }
  await sleep(150);
  const api = async (method, p) => { const r = await fetch(B + p, { method, headers: { 'Content-Type': 'application/json', 'x-auth-token': g.token } }); return { status: r.status, data: await r.json() }; };
  assert.strictEqual((await api('POST', '/cheat/unlock-skins')).status, 403);

  await dbx({ sql: 'UPDATE users SET is_guest = 0 WHERE id = ?', args: [g.user.id] });
  await dbx({ sql: "INSERT INTO user_shop_items (id, user_id, item_type, item_id, dupes) VALUES ('x1', ?, 'skin', ?, 2)", args: [g.user.id, SKINS[0]] });
  const a = await api('POST', '/cheat/unlock-skins');
  assert.strictEqual(a.status, 200, JSON.stringify(a.data));
  assert.strictEqual(a.data.newSkins, SKINS.length - 1);
  const o = (await api('GET', '/shop/owned')).data;
  assert.deepStrictEqual([...o.owned.skin].sort(), [...SKINS].sort());
  assert.strictEqual(o.dupes.skin[SKINS[0]], 2);
  assert.strictEqual((await api('POST', '/cheat/unlock-skins')).data.newSkins, 0);
});

test('der Shop zeigt jeden Skin aus data/skins.json außer den freischaltbaren; jeder Held dort ist eine Karte', async () => {
  const zuordnung = JSON.parse(fs.readFileSync(path.join(root, 'data', 'skins.json'), 'utf8'));
  const karten = new Set(JSON.parse(fs.readFileSync(path.join(root, 'data', 'cards.json'), 'utf8')).map(c => c.name));
  assert.deepStrictEqual(Object.keys(zuordnung).filter(h => !karten.has(h)), []);
  const lock = require('../unlockable-skins').unlockableSkinNames();
  const shop = (await (await fetch(B + '/shop/catalog')).json()).skins.map(s => s.skinName);
  assert.deepStrictEqual(shop.sort(), SKINS.filter(n => !lock.has(n)).sort());
});
