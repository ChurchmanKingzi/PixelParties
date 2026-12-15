'use strict';
// Karten-Editor der Pixel Academy (public/academy/mapedit/, mapedit-api.js, academy/src/core/map-events.js):
//   · jede Karte hat ihr eigenes Tileset (assets/map/ts/<id>.json + Blätter), vollständig und innerhalb der Blätter,
//   · die Speicher-Endpunkte prüfen streng und schreiben nur, wo es erlaubt ist,
//   · Karten-Ereignisse (Seitenwahl, Szenen, Figuren) arbeiten wie beschrieben,
//   · die Editor-Skripte sind syntaktisch in Ordnung.
// Bei Rot (Tileset): node academy/tools/mapedit/build-tilesets.js  (Prüfung der Pixel: python3 academy/tools/mapedit/verify_tilesets.py)
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const vm = require('vm');
const http = require('http');

const ROOT = path.join(__dirname, '..');
const MAP = path.join(ROOT, 'public', 'academy', 'assets', 'map');
const W = JSON.parse(fs.readFileSync(path.join(MAP, 'world.json'), 'utf8'));
const P = require(path.join(ROOT, 'public', 'academy', 'mapedit', 'tilepack.js'));
const pngSize = f => { const b = fs.readFileSync(f); return [b.readUInt32BE(16), b.readUInt32BE(20)]; };

test('jede Karte hat ein Tileset: Datei, Blätter in allen Fassungen, jedes gezeigte Sprite liegt ganz auf dem Blatt', () => {
  for (const [id, m] of Object.entries(W.maps)) {
    const f = path.join(MAP, 'ts', id + '.json');
    assert.ok(fs.existsSync(f), id + ': ts/' + id + '.json fehlt');
    const ts = JSON.parse(fs.readFileSync(f, 'utf8'));
    assert.equal(ts.id, id);
    const outdoor = !m.inside || !!m.ship, vers = P.versionsOf(outdoor);
    for (const v of vers) {
      const png = path.join(MAP, 'ts', P.fileOf(id, v));
      assert.ok(fs.existsSync(png), id + ': ' + P.fileOf(id, v) + ' fehlt');
      const [w, h] = pngSize(png);
      assert.equal(w, P.WIDTH, id + ' ' + v + ': Breite');
      assert.equal(h, ts.h[v], id + ' ' + v + ': Höhe passt nicht zur Tileset-Datei');
      assert.ok(h <= 8192, id + ' ' + v + ': zu hoch');
      const rows = ts.rows[v] || (v.startsWith('in_') ? ts.rows[''] : null);
      assert.ok(rows, id + ' ' + v + ': keine Zeilen');
      for (const i of P.usedIdx(m)) {
        const r = rows[i]; assert.ok(r, id + ' ' + v + ': ' + W.names[i] + ' fehlt im Tileset');
        assert.ok(r[0] >= 0 && r[1] >= 0 && r[0] + r[2] <= w && r[1] + r[3] <= h, id + ' ' + v + ': ' + W.names[i] + ' liegt nicht auf dem Blatt');
      }
    }
    assert.ok(ts.bg && Array.isArray(ts.bg.tiles), id + ': bg fehlt');
  }
});

test('Packer: Sprites überlappen sich auf dem Blatt nicht (Stichprobe)', () => {
  const ids = Object.keys(W.maps).filter((_, k) => k % 41 === 0);
  for (const id of ids) {
    const ts = JSON.parse(fs.readFileSync(path.join(MAP, 'ts', id + '.json'), 'utf8'));
    for (const v of Object.keys(ts.rows)) {
      const rs = Object.values(ts.rows[v]).map(r => [r[0], r[1], r[2], r[3]]).sort((a, b) => a[1] - b[1] || a[0] - b[0]);
      // Sweep nach y: jede Zeile gegen alle noch „offenen“
      let open = [];
      for (const r of rs) {
        open = open.filter(o => o[1] + o[3] > r[1]);
        for (const o of open) assert.ok(r[0] >= o[0] + o[2] || o[0] >= r[0] + r[2] || r[2] === 0 || o[2] === 0, id + ' ' + v + ': überlappende Sprites');
        open.push(r);
      }
    }
  }
});

// ───────── Speicher-Endpunkte ─────────
function sandbox() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ppmapedit-'));
  fs.writeFileSync(path.join(dir, 'world.json'), JSON.stringify({ names: W.names, maps: { radio__0: W.maps.radio__0 } }));
  return dir;
}
async function withApi(env, fn) {
  const dir = sandbox(), keep = {};
  for (const k of Object.keys(env)) { keep[k] = process.env[k]; if (env[k] == null) delete process.env[k]; else process.env[k] = env[k]; }
  process.env.PP_MAPEDIT_DIR = dir;
  delete require.cache[require.resolve('../mapedit-api.js')];
  const express = require('express'), app = express();
  app.use(express.json({ limit: '12mb' }));
  require('../mapedit-api.js')(app, express);
  const srv = http.createServer(app); await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const base = 'http://127.0.0.1:' + srv.address().port;
  try { await fn(base, dir); }
  finally { srv.close(); delete process.env.PP_MAPEDIT_DIR; for (const k of Object.keys(env)) { if (keep[k] == null) delete process.env[k]; else process.env[k] = keep[k]; } fs.rmSync(dir, { recursive: true, force: true }); }
}
const b64 = u8 => Buffer.from(u8).toString('base64');
function goodMap() {
  const m = JSON.parse(JSON.stringify(W.maps.radio__0));
  return m;
}
function fakePng(w, h) { const b = Buffer.alloc(200); Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]).copy(b); b.writeUInt32BE(w, 16); b.writeUInt32BE(h, 20); return b; }

test('mapedit-api: lokal erlaubt, speichert Karte + Tileset + Bündel; prüft Eingaben streng', async () => {
  await withApi({ NODE_ENV: 'development', PP_MAPEDIT: null }, async (base, dir) => {
    assert.deepEqual(await (await fetch(base + '/api/mapedit/status')).json(), { canSave: true });
    const put = (u, body, type) => fetch(base + u, { method: 'PUT', headers: { 'Content-Type': type || 'application/json' }, body: typeof body === 'string' || Buffer.isBuffer(body) ? body : JSON.stringify(body) });
    const m = goodMap(), ts = JSON.parse(fs.readFileSync(path.join(MAP, 'ts', 'radio__0.json'), 'utf8'));
    // gültig
    assert.equal((await put('/api/mapedit/sheet/radio__0.png', fakePng(2048, 64), 'image/png')).status, 200);
    assert.equal((await put('/api/mapedit/sheet/radio__0_in_dusk.png', fakePng(2048, 64), 'image/png')).status, 200);
    assert.equal((await put('/api/mapedit/map/radio__0', { map: Object.assign(m, { name: 'Test' }), tileset: ts })).status, 200);
    const bundle = JSON.parse(fs.readFileSync(path.join(dir, 'maps', '_bundle.json'), 'utf8'));
    assert.equal(bundle.maps.radio__0.name, 'Test');
    assert.ok(fs.existsSync(path.join(dir, 'ts', 'radio__0.json')) && fs.existsSync(path.join(dir, 'ts', 'radio__0.png')) && fs.existsSync(path.join(dir, 'maps', 'radio__0.json')));
    // ungültig
    assert.equal((await put('/api/mapedit/sheet/..%2Fevil.png', fakePng(2048, 64), 'image/png')).status, 400, 'Pfad-Trick');
    assert.equal((await put('/api/mapedit/sheet/radio__0.png', Buffer.from('kein png, aber lang genug '.repeat(10)), 'image/png')).status, 400, 'kein PNG');
    assert.equal((await put('/api/mapedit/sheet/radio__0.png', fakePng(100, 64), 'image/png')).status, 400, 'Breite');
    assert.equal((await put('/api/mapedit/sheet/x.gif', fakePng(2048, 64), 'image/png')).status, 400, 'Endung');
    assert.equal((await put('/api/mapedit/map/..%2Fevil', { map: goodMap() })).status, 400, 'Karten-ID');
    assert.equal((await put('/api/mapedit/map/radio__0', { map: Object.assign(goodMap(), { w: 99 }) })).status, 400, 'Feldgröße passt nicht zu terr');
    assert.equal((await put('/api/mapedit/map/radio__0', { map: Object.assign(goodMap(), { objs: [[999999, 0, 0]] }) })).status, 400, 'Sprite-Nummer');
    assert.equal((await put('/api/mapedit/map/radio__0', { map: Object.assign(goodMap(), { events: [{ id: 1 }] }) })).status, 400, 'Event');
    assert.equal((await put('/api/mapedit/map/radio__0', { map: goodMap(), tileset: { id: 'andere' } })).status, 400, 'Tileset-Kennung');
    assert.equal((await put('/api/mapedit/map/radio__0', { nix: 1 })).status, 400, 'ohne Karte');
  });
});

test('mapedit-api: im Produktivbetrieb ohne PP_MAPEDIT=1 wird nichts geschrieben', async () => {
  await withApi({ NODE_ENV: 'production', PP_MAPEDIT: null }, async (base, dir) => {
    assert.deepEqual(await (await fetch(base + '/api/mapedit/status')).json(), { canSave: false });
    const r = await fetch(base + '/api/mapedit/map/radio__0', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ map: goodMap() }) });
    assert.equal(r.status, 403);
    const s = await fetch(base + '/api/mapedit/sheet/radio__0.png', { method: 'PUT', headers: { 'Content-Type': 'image/png' }, body: fakePng(2048, 64) });
    assert.equal(s.status, 403);
    assert.ok(!fs.existsSync(path.join(dir, 'maps')) && !fs.existsSync(path.join(dir, 'ts')));
  });
});

// ───────── Karten-Ereignisse im Spiel ─────────
const plain = x => JSON.parse(JSON.stringify(x));   // Werte aus dem vm-Kontext haben eigene Array-Klassen
function loadEvents() {
  const ctx = { window: {}, STORY: { scenes: {} }, console };
  ctx.window.STORY = ctx.STORY; vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'academy', 'src', 'core', 'map-events.js'), 'utf8'), ctx);
  return { EV: ctx.window.ppMapEvents, STORY: ctx.STORY };
}
test('map-events: letzte passende Seite gilt (Uhrzeit auch über Mitternacht, Merker), Szenen entstehen, Figuren haben Platz und Weg', () => {
  const { EV, STORY } = loadEvents();
  const ev = { id: 'ev1', x: 5, y: 6, who: 'ansel', trigger: 'talk', route: { pts: [[5, 9], [8, 9]], mode: 'ping', speed: 2, pause: 3 },
    pages: [{ cond: {}, cmds: [{ t: 'say', who: null, text: 'Hi' }, { t: 'choice', opts: [{ text: 'A', cmds: [{ t: 'flag', name: 'f1', val: true }] }, { text: 'B', cmds: [] }] }, { t: 'goto', map: 'radio', x: 3, y: 4 }] },
      { cond: { from: '22:00', to: '02:00' }, cmds: [{ t: 'text', text: 'Late' }] }, { cond: { flag: 'seen' }, cmds: [] }] };
  EV.install({ maps: { radio: { events: [ev] }, other: {} } });
  const S = { minutes: 12 * 60, flags: {} };
  assert.equal(EV.pick(ev, S), 0);
  S.minutes = 23 * 60; assert.equal(EV.pick(ev, S), 1, 'Abend');
  S.minutes = 1 * 60; assert.equal(EV.pick(ev, S), 1, 'nach Mitternacht');
  S.minutes = 12 * 60; S.flags.seen = true; assert.equal(EV.pick(ev, S), 2, 'Merker');
  S.flags.seen = false;
  const sc = STORY.scenes.mev_radio_ev1_0; assert.ok(sc, 'Szene fehlt');
  assert.deepEqual(plain(sc.steps[0]), { say: 'ansel', text: 'Hi' }, 'ohne Sprecher spricht die Figur selbst');
  assert.deepEqual(plain(sc.steps[1].choice[0].steps), [{ flag: 'f1' }]);
  assert.deepEqual(plain(sc.steps[2]), { tpNow: ['radio', 3, 4] }, 'Teleport bricht den Ablauf sofort ab');
  const ppl = EV.people(S, id => 'spr:' + id, () => true);
  assert.equal(ppl.length, 1);
  assert.deepEqual(plain(ppl[0].near), ['radio', 5, 6, 'fest']);
  assert.deepEqual(plain(ppl[0].walk), { to: [[5, 9], [8, 9]], mode: 'ping', speed: 60, pause: [3, 4.5] });
  assert.deepEqual(plain(EV.talk('mev:radio:ev1', S)), { sprite: 'ansel', scene: 'mev_radio_ev1_0', id: 'mev:radio:ev1', page: 0, silent: false });
  S.flags.seen = true; assert.equal(EV.talk('mev:radio:ev1', S).silent, true, 'Seite ohne Befehle: läuft still, ohne Gespräch');
});
test('map-events: unsichtbare Ereignisse sind Stellen; „Beim Betreten“ läuft nur einmal', () => {
  const { EV } = loadEvents();
  EV.install({ maps: { m1: { events: [
    { id: 'a', x: 1, y: 2, who: null, trigger: 'talk', pages: [{ cond: {}, cmds: [{ t: 'text', text: 'Note' }] }] },
    { id: 'b', x: 3, y: 4, who: null, trigger: 'auto', pages: [{ cond: {}, cmds: [{ t: 'text', text: 'Welcome' }] }] }] } } });
  const S = { minutes: 600, flags: {} };
  const spots = EV.spots(S, () => { });
  assert.deepEqual(plain(spots.map(s => [s.id, s.map, s.tx, s.ty])), [['mev:m1:a', 'm1', 1, 2]]);
  const t = EV.auto('m1', S); assert.ok(t && t.scene === 'mev_m1_b_0');
  S.flags[t.flag] = true; assert.equal(EV.auto('m1', S), null);
  assert.equal(EV.people(S, x => x, () => true).length, 0, 'ohne Figur keine Gestalt auf der Karte');
});

test('Editor-Skripte sind syntaktisch in Ordnung, und das Hauptmenü öffnet ihn mit 3333', () => {
  const dir = path.join(ROOT, 'public', 'academy', 'mapedit');
  for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.js'))) assert.doesNotThrow(() => new vm.Script(fs.readFileSync(path.join(dir, f), 'utf8'), { filename: f }), f);
  const idx = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
  for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.js'))) assert.ok(idx.includes('src="' + f + '"'), f + ' fehlt in index.html');
  const menu = fs.readFileSync(path.join(ROOT, 'public', 'app-screens.jsx'), 'utf8');
  assert.match(menu, /slice\(-4\) === '3333'[\s\S]{0,120}setScreen\('mapeditor'\)/);
  assert.match(fs.readFileSync(path.join(ROOT, 'public', 'app-main.jsx'), 'utf8'), /screen === 'mapeditor' \? <MapEditorScreen \/>/);
});

// ───────── Runde 2: Auslöser, Bedingungen, Befehlskatalog, neue Karten ─────────
test('map-events: Ansprechen und Berühren sind getrennte Auslöser mit eigener Seitenwahl', () => {
  const { EV, STORY } = loadEvents();
  const ev = { id: 'p', x: 4, y: 4, look: { k: 'person', who: 'ansel' }, pages: [
    { cond: {}, trig: 'talk', cmds: [{ t: 'say', text: 'Hello' }] },
    { cond: {}, trig: 'touch', cmds: [{ t: 'flag', name: 'bumped' }] },
    { cond: { flag: 'late' }, trig: 'talk', cmds: [{ t: 'text', text: 'Late' }] }] };
  EV.install({ maps: { m: { events: [ev] } } });
  const S = { minutes: 600, flags: {}, vars: {}, items: {} };
  assert.equal(EV.pick(ev, S, 'talk'), 0);
  assert.equal(EV.pick(ev, S, 'touch'), 1, 'Berühren findet seine eigene Seite');
  S.flags.late = true;
  assert.equal(EV.pick(ev, S, 'talk'), 2, 'späte Ansprech-Seite');
  assert.equal(EV.pick(ev, S, 'touch'), 1, 'Berühren bleibt unberührt davon');
  assert.equal(EV.pick(ev, S, 'auto'), -1, 'kein Betreten-Auslöser');
  S.flags.late = false;
  assert.equal(EV.run('mev:m:p', S, 'touch').silent, true, 'reine Merker-Seite läuft ohne Gespräch');
  assert.equal(EV.run('mev:m:p', S, 'talk').silent, false, 'Dialog öffnet das Gespräch');
});
test('map-events: Bedingungen (Merker, Zahl, Gegenstand, Tageszeit, Verknüpfung)', () => {
  const { EV } = loadEvents();
  const S = { minutes: 600, flags: { a: true }, vars: { n: 3 }, items: { Key: 1 }, coins: 10 };
  assert.ok(EV.pageOk({ flag: 'a' }, S) && !EV.pageOk({ notFlag: 'a' }, S));
  assert.ok(EV.pageOk({ all: [{ k: 'flag', name: 'a' }, { k: 'var', name: 'n', op: '>=', val: 3 }] }, S));
  assert.ok(!EV.pageOk({ all: [{ k: 'flag', name: 'a' }, { k: 'var', name: 'n', op: '>', val: 3 }] }, S));
  assert.ok(EV.pageOk({ all: [{ k: 'item', name: 'Key' }, { k: 'coins', op: '>=', val: 10 }, { k: 'flag', name: 'zz', not: true }] }, S));
  assert.ok(EV.pageOk({ from: '08:00', to: '12:00' }, S) && !EV.pageOk({ from: '13:00', to: '14:00' }, S));
});
test('Befehlskatalog: Editor, Server und Spiel kennen dieselben Befehle, jeder wird zu Schritten', () => {
  const src = fs.readFileSync(path.join(ROOT, 'academy', 'src', 'core', 'map-events.js'), 'utf8');
  const cmds = fs.readFileSync(path.join(ROOT, 'public', 'academy', 'mapedit', 'cmds.js'), 'utf8');
  const api = fs.readFileSync(path.join(ROOT, 'mapedit-api.js'), 'utf8');
  const defs = [...cmds.slice(cmds.indexOf('const DEFS = {')).matchAll(/^    (\w+): \{ g:/gm)].map(m => m[1]);
  assert.ok(defs.length >= 30, 'DEFS gefunden: ' + defs.length);
  const server = new Set([...api.match(/const CMD_TYPES = new Set\(\[([^\]]*)\]/)[1].matchAll(/'(\w+)'/g)].map(m => m[1]));
  const runtime = new Set([...src.matchAll(/case '(\w+)'/g)].map(m => m[1]));
  for (const d of defs) { assert.ok(server.has(d), d + ' fehlt im Server'); assert.ok(runtime.has(d), d + ' fehlt im Spiel'); }
  const { EV } = loadEvents();
  const sample = { say: { text: 'x' }, text: { text: 'x' }, think: { text: 'x' }, choice: { opts: [{ text: 'a', cmds: [{ t: 'text', text: 'y' }] }] }, if: { cond: { flag: 'a' }, then: [{ t: 'text', text: 't' }], else: [{ t: 'text', text: 'e' }] },
    call: { id: 'x' }, flag: { name: 'f' }, var: { name: 'v', op: 'add', val: 1 }, wait: { ms: 300 }, end: {}, scene: { id: 'x' }, time: { mode: 'add', min: 30 }, aff: { who: 'lena', act: 'add', n: 2 }, coins: { act: 'add', n: 5 },
    item: { name: 'Bag of Flour', act: 'add', n: 1 }, card: { name: 'X', act: 'add', n: 1 }, clothes: { act: 'giveWear', id: 'beanie' }, duel: { opp: 'ansel', win: [], lose: [] }, teleport: { map: 'm', x: 1, y: 2 },
    camera: { to: 'cell', x: 1, y: 1 }, lock: { on: true }, playerMove: { mode: 'dir', dir: 'N', n: 2 }, playerFace: { dir: 'S' }, screen: { to: 'cut' }, evctl: { act: 'hide' }, evMove: { x: 1, y: 1 }, spawn: { what: 'object', sprite: 'bench', x: 1, y: 1 },
    portrait: { act: 'enter', who: 'lena' }, sidechar: { act: 'show', who: 'lena' }, fade: { dir: 'out' }, sound: { kind: 'sfx', name: 'ding' }, menu: { which: 'cards' } };
  for (const d of defs) {
    assert.ok(sample[d], 'Beispiel für ' + d);
    const out = EV.compile([Object.assign({ t: d }, sample[d])], { ev: { id: 'e', who: 'ansel' }, map: 'm', n: 0 });
    assert.ok(out.length >= (d === 'end' || d === 'if' ? 1 : 1), d + ' ergibt Schritte');
  }
  const out = plain(EV.compile([{ t: 'teleport', map: 'm', x: 1, y: 2 }, { t: 'item', name: 'K', act: 'remove', n: 2 }, { t: 'aff', who: 'lena', act: 'sub', n: 3 }], { ev: { id: 'e' }, map: 'm', n: 0 }));
  assert.deepEqual(out, [{ tpNow: ['m', 1, 2] }, { item: 'K', n: -2 }, { add: { aff_lena: -3 } }]);
});
test('Neue Karte: Server nimmt Karten ohne Bündel-Vorlage mit Events (Aussehen, Auslöser, Befehle) an und weist Unfug ab', async () => {
  await withApi({ NODE_ENV: 'development', PP_MAPEDIT: null }, async (base) => {
    const put = (id, map) => fetch(base + '/api/mapedit/map/' + id, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ map }) });
    const m = goodMap(); m.name = 'Neu'; m.out = ['radio__0', 3, 3]; m.spawn = [2, 2];
    m.events = [{ id: 'tp', name: 'Tür', x: 1, y: 1, look: { k: 'none' }, pages: [{ cond: { all: [{ k: 'flag', name: 'a' }] }, trig: 'touch', cmds: [{ t: 'teleport', map: 'radio__0', x: 3, y: 3 }] }] },
      { id: 'drop', x: 2, y: 2, look: { k: 'drop', art: 'loot_coins' }, pages: [{ cond: {}, trig: 'talk', cmds: [{ t: 'coins', act: 'add', n: 5 }, { t: 'evctl', act: 'remove' }] }] }];
    assert.equal((await put('test_neu', m)).status, 200);
    assert.equal((await put('test_neu', Object.assign(goodMap(), { events: [{ id: 'x', x: 1, y: 1, pages: [{ cond: {}, cmds: [{ t: 'rm_rf' }] }] }] }))).status, 400, 'unbekannter Befehl');
    assert.equal((await put('test_neu', Object.assign(goodMap(), { events: [m.events[0], m.events[0]] }))).status, 400, 'doppelte Event-ID');
    assert.equal((await put('test_neu', Object.assign(goodMap(), { out: 'draußen' }))).status, 400, 'Ausgang');
  });
});
