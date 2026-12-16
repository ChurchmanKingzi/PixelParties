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
  const ctx = { window: {}, STORY: { scenes: {} }, console, CMAP: null };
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
    portrait: { act: 'enter', who: 'lena' }, sidechar: { act: 'show', who: 'lena' }, fade: { dir: 'out' }, sound: { kind: 'sfx', name: 'ding' }, menu: { which: 'cards' },
    npcTalk: { who: 'inya' }, screenFx: { fx: 'tint', preset: 'sepia' }, weather: { kind: 'rain', min: 60 }, music: { act: 'volume', vol: 50 }, shop: { title: 'x', items: [{ kind: 'item', name: 'Bag of Flour', price: 5 }] } };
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

// ───────── Runde 3: weitere Auslöser, Fundus, Bedingungen, Laufzeit-Objekte ─────────
test('map-events: neue Auslöser (Erzeugt, Gelöscht, Aufgerufen, Erreicht Ort, Sobald erfüllt, Parallel) wählen ihre Seite; Aufrufen und Löschen betten Szenen ein', () => {
  const { EV } = loadEvents();
  const ev = { id: 'a', x: 1, y: 1, look: { k: 'none' }, pages: [
    { cond: {}, trig: 'call', cmds: [{ t: 'text', text: 'called' }] }, { cond: {}, trig: 'remove', cmds: [{ t: 'flag', name: 'bye' }] },
    { cond: {}, trig: 'arrive', watch: 'player', at: [3, 3], cmds: [] }, { cond: {}, trig: 'parallel', every: 2, cmds: [{ t: 'var', name: 'n', op: 'add', val: 1 }] },
    { cond: {}, trig: 'talk', cmds: [{ t: 'call', id: 'a' }, { t: 'evctl', act: 'remove', id: 'this' }, { t: 'teleport', map: 'm', x: 1, y: 2, fx: 'iris' }] }] };
  EV.install({ maps: { m: { events: [ev] } } });
  const S = { minutes: 600, flags: {}, vars: {} };
  assert.equal(EV.pick(ev, S, 'call'), 0); assert.equal(EV.pick(ev, S, 'remove'), 1); assert.equal(EV.pick(ev, S, 'parallel'), 3); assert.equal(EV.pick(ev, S, 'talk'), 4);
  const steps = plain(EV.compile(ev.pages[4].cmds, { ev, map: 'm', n: 0 }));
  assert.equal(steps.length, 4, 'Aufruf, Löschen + eingebettete Szene, Teleport');
  assert.ok(steps[0].sceneFn === undefined || typeof steps[0] === 'object');
  assert.deepEqual(steps[3], { tpNow: ['m', 1, 2], fx: 'iris' });
  assert.equal(EV.run('mev:m:a', S, 'talk').silent, false, 'der Aufruf einer Seite mit Text macht den Ablauf zum Gespräch');
});
test('map-events: Fundus – Ereignisse mit use erben die Seiten der gemeinsamen Ereignisse, eigene Seiten kommen danach und gewinnen', () => {
  const { EV } = loadEvents();
  const common = [{ id: 'npc_inya', name: 'Inya', x: 0, y: 0, look: { k: 'person', who: 'inya' }, pages: [{ cond: {}, trig: 'talk', cmds: [{ t: 'npcTalk', who: 'inya' }] }] }];
  const own = { id: 'e1', x: 3, y: 3, use: 'npc_inya', look: { k: 'none' }, pages: [{ cond: { flag: 'late' }, trig: 'talk', cmds: [{ t: 'text', text: 'Own' }] }] };
  EV.install({ maps: { m: { events: [own] } }, common: { events: common } });
  const S = { minutes: 600, flags: {}, vars: {} };
  assert.equal(own.pages.length, 2); assert.equal(own.__off, 1);
  assert.equal(plain(EV.look(own, S)).who, 'inya', 'Aussehen kommt von der Vorlage'); assert.equal(own.name, 'Inya');
  assert.equal(EV.pick(own, S, 'talk'), 0, 'ohne Bedingung die geerbte Seite'); S.flags.late = true; assert.equal(EV.pick(own, S, 'talk'), 1, 'eigene Seite überschreibt');
  assert.equal(EV.people(S, id => 'spr:' + id, () => true).length, 1, 'nur die Figur auf der Karte, nicht die im Fundus');
});
test('map-events: Bedingungen Karte, Kartenname, Wochentag, Stufe, Szene, Figur-Ort', () => {
  const ctx = { window: {}, STORY: { scenes: {}, epoch: () => 'day2', talkHelp: { place: (id) => id === 'inya' ? 'quad' : null } }, console, CMAP: { A: { id: 'campus_core', name: 'Campus: The Quad' } } };
  ctx.window.STORY = ctx.STORY; vm.createContext(ctx); vm.runInContext(fs.readFileSync(path.join(ROOT, 'academy', 'src', 'core', 'map-events.js'), 'utf8'), ctx);
  const EV = ctx.window.ppMapEvents, S = { day: 3, minutes: 600, flags: {}, location: 'quad', scenesDone: { intro: true } };
  assert.ok(EV.test1({ k: 'map', id: 'campus_core' }, S) && !EV.test1({ k: 'map', id: 'other' }, S) && EV.test1({ k: 'map', id: 'other', not: true }, S));
  assert.ok(EV.test1({ k: 'mapname', text: 'quad' }, S) && !EV.test1({ k: 'mapname', text: 'library' }, S));
  assert.ok(EV.test1({ k: 'weekday', days: [2] }, S) && !EV.test1({ k: 'weekday', days: [0, 1] }, S), 'Tag 3 = Mittwoch');
  assert.ok(EV.test1({ k: 'epoch', is: ['day2', 'town'] }, S) && EV.test1({ k: 'loc', id: 'quad' }, S) && EV.test1({ k: 'scene', id: 'intro' }, S) && EV.test1({ k: 'scene', id: 'x', not: true }, S));
  assert.ok(EV.test1({ k: 'npcAt', who: 'inya', loc: 'quad' }, S) && !EV.test1({ k: 'npcAt', who: 'inya', loc: 'library' }, S));
});
test('Server: Fundus, Karten löschen und umbenennen, Laufzeit-Objekte (xobjs, rtHide, rt)', async () => {
  await withApi({ NODE_ENV: 'development', PP_MAPEDIT: null }, async (base, dir) => {
    const call = (m, u, body) => fetch(base + u, { method: m, headers: { 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
    const cev = [{ id: 'npc_x', name: 'X', x: 0, y: 0, look: { k: 'person', who: 'x' }, pages: [{ cond: {}, trig: 'talk', cmds: [{ t: 'npcTalk', who: 'x' }] }] }];
    assert.equal((await call('PUT', '/api/mapedit/common', { events: cev })).status, 200);
    assert.equal((await call('PUT', '/api/mapedit/common', { events: [{ id: 'bad', x: 0, y: 0, pages: [{ cmds: [{ t: 'nope' }] }] }] })).status, 400);
    assert.deepEqual(JSON.parse(fs.readFileSync(path.join(dir, 'maps', '_bundle.json'), 'utf8')).common.events[0].id, 'npc_x');
    const m = goodMap(); m.name = 'Neu'; m.events = [{ id: 'inst', x: 1, y: 1, use: 'npc_x', look: { k: 'person', who: 'x' }, pages: [] }];
    m.xobjs = [['stampbooth_academy', 472, 480, { stamp: 'quad' }]]; m.rtHide = [['stampbooth_academy', 456, 480, [[28, 29]]]]; m.rt = 1;
    assert.equal((await call('PUT', '/api/mapedit/map/test_a', { map: m })).status, 200);
    assert.equal((await call('PUT', '/api/mapedit/map/test_a', { map: Object.assign(goodMap(), { xobjs: [['x y', 1, 2]] }) })).status, 400, 'Name');
    assert.equal((await call('PUT', '/api/mapedit/map/test_a', { map: Object.assign(goodMap(), { events: [{ id: 'q', x: 1, y: 1, pages: [] }] }) })).status, 400, 'ohne Seiten und ohne use');
    // Verweise: eine zweite Karte teleportiert dorthin; Umbenennen zieht sie nach
    const m2 = goodMap(); m2.events = [{ id: 'tp', x: 1, y: 1, pages: [{ cond: {}, trig: 'touch', cmds: [{ t: 'teleport', map: 'test_a', x: 1, y: 1 }] }] }]; m2.exits = { N: 'test_a' };
    assert.equal((await call('PUT', '/api/mapedit/map/test_b', { map: m2 })).status, 200);
    const r = await call('POST', '/api/mapedit/rename/test_a', { to: 'test_c' }); assert.equal(r.status, 200); assert.equal((await r.json()).refs, 2);
    const b = JSON.parse(fs.readFileSync(path.join(dir, 'maps', '_bundle.json'), 'utf8'));
    assert.ok(b.maps.test_c && !b.maps.test_a); assert.equal(b.maps.test_b.events[0].pages[0].cmds[0].map, 'test_c'); assert.equal(b.maps.test_b.exits.N, 'test_c');
    assert.equal((await call('POST', '/api/mapedit/rename/radio__0', { to: 'z' })).status, 409, 'Originalkarten behalten die Kennung');
    assert.equal((await call('DELETE', '/api/mapedit/map/radio__0')).status, 409, 'Originalkarten lassen sich nicht löschen');
    assert.equal((await call('DELETE', '/api/mapedit/map/test_c')).status, 200);
    assert.ok(!JSON.parse(fs.readFileSync(path.join(dir, 'maps', '_bundle.json'), 'utf8')).maps.test_c && !fs.existsSync(path.join(dir, 'maps', 'test_c.json')));
  });
});
test('Fundus und Laufzeit-Daten im Repo: jede Figur hat ein Fundus-Ereignis, runtime.json passt zu runtime.png und zur world.json', () => {
  const bundle = JSON.parse(fs.readFileSync(path.join(MAP, 'maps', '_bundle.json'), 'utf8'));
  const gd = JSON.parse(fs.readFileSync(path.join(MAP, 'lib', 'gamedata.json'), 'utf8'));
  const have = new Set((bundle.common && bundle.common.events || []).map(e => e.id));
  for (const [id] of gd.people) if (id !== 'rowan') assert.ok(have.has('npc_' + id), 'Fundus ohne ' + id);
  const bad = []; require('../mapedit-api.js')._test.checkEvents(bundle.common.events, m => bad.push(m)); assert.deepEqual(bad, [], 'Fundus-Ereignisse sind gültig');
  const rt = JSON.parse(fs.readFileSync(path.join(MAP, 'lib', 'runtime.json'), 'utf8')), png = fs.readFileSync(path.join(MAP, 'lib', 'runtime.png'));
  const W2 = png.readUInt32BE(16), H2 = png.readUInt32BE(20);
  assert.equal(rt.base, W.names.length, 'runtime.json gehört zu dieser world.json (sonst neu backen: academy/tools/mapedit/bake-runtime.js)');
  for (const [n, sp] of Object.entries(rt.sprites)) assert.ok(sp.x + sp.w <= W2 && sp.y + sp.h <= H2, n + ' liegt auf dem Blatt');
  for (const [id, v] of Object.entries(rt.objs)) for (const a of v.add) assert.ok(rt.sprites[a[0]], id + ': ' + a[0]);
  for (const [id, v] of Object.entries(rt.maps)) { const r = v.rec; assert.equal(Buffer.from(r.terr, 'base64').length, r.w * r.h, id + ' terr'); for (const o of r.xobjs) assert.ok(rt.sprites[o[0]], id + ': ' + o[0]); }
  assert.ok(rt.maps.ferry && rt.maps.ferry__1 && rt.objs.campus_core.add.some(a => a[4] === 'quad'), 'Fähre, Wheelhouse und das Stempel-Häuschen am Quad');
});
test('Spiel und Editor: neue Skripte sind eingebunden und fehlerfrei (ppfx, Musik-Bus, Test-Modus)', () => {
  const head = fs.readFileSync(path.join(ROOT, 'academy', 'src', '_head.html'), 'utf8');
  assert.ok(head.includes('<script src="ppfx.js"></script>') && head.indexOf('ppfx.js') < head.indexOf('map-events.js'));
  for (const f of ['academy/src/core/ppfx.js', 'academy/src/core/map-events.js', 'public/academy/ppfx.js']) assert.doesNotThrow(() => new vm.Script(fs.readFileSync(path.join(ROOT, f), 'utf8'), { filename: f }), f);
  const app = fs.readFileSync(path.join(ROOT, 'public', 'app-main.jsx'), 'utf8');
  assert.match(app, /_ppMusicFxApply/); assert.match(fs.readFileSync(path.join(ROOT, 'public', 'app-academy.jsx'), 'utf8'), /type === 'music_fx'[\s\S]{0,500}_ppMusicFxApply/);
  assert.match(fs.readFileSync(path.join(ROOT, 'public', 'app-academy.jsx'), 'utf8'), /mapedit-test[\s\S]{0,500}__ppAcademyTest/);
});
