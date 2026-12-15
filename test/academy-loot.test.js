'use strict';
// Tages-Loot der Academy (academy/src/loot-spawn.js, loot-tables.js) und die persönlichen Stücke der Bungalows (bungalow-items.js):
// Determinismus, Fundstellen nie auf gesperrten/verdeckten/reservierten Zellen (gegen die echte world.json), Tabellen nennen nur,
// was es gibt, Sprites nur in Palettenfarben, Tagesertrag in den Grenzen, die im Kopf von loot-tables.js stehen.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const ROOT = path.join(__dirname, '..');
const SRC = path.join(ROOT, 'academy', 'src');
// src/ ist in Unterordner gegliedert: Datei nach Namen suchen (erste Fundstelle).
const find = (name, dir = SRC) => { for (const e of fs.readdirSync(dir, { withFileTypes: true })) { const p = path.join(dir, e.name); if (e.isFile() && e.name === name) return p; if (e.isDirectory()) { const r = find(name, p); if (r) return r; } } return null; };
const C = require(find('loot-spawn.js'));
const TB = require(find('loot-tables.js'));
const D = JSON.parse(fs.readFileSync(path.join(ROOT, 'public', 'academy', 'assets', 'map', 'world.json'), 'utf8'));
const T = 16;

// Feste Stellen der Geschichte (nur die Zellen, kein Text): SPOT_POS aus _tail.html
function spotPos() {
  const s = fs.readFileSync(find('_tail.html'), 'utf8'), a = s.indexOf('const SPOT_POS = {'), b = s.indexOf('\n};', a), out = {};
  assert.ok(a > 0 && b > a, 'SPOT_POS nicht gefunden');
  for (const m of s.slice(a, b).matchAll(/\[\s*'([\w]+)'\s*,\s*(\d+)\s*,\s*(\d+)\s*\]/g)) (out[m[1]] = out[m[1]] || []).push([+m[2], +m[3]]);
  return out;
}
const EXT = { keep: require(path.join(ROOT, 'academy', 'tools', 'keep-cells.js')).data(), spots: spotPos() };
const IDS = Object.keys(D.maps);
const CAND = {}; for (const id of IDS) CAND[id] = C.candidates(D, id, EXT);
const CARDS = require(find('cards.json')).filter(c => c.art && c.t !== 'Ascended Hero');
const POOLS = C.cardPools(CARDS, TB);
const PPSPR = (() => {
  const window = {}; const ctx = vm.createContext({ window, console });
  for (const f of ['sprites-pal.js', 'sprites-gifts-1.js', 'sprites-gifts-2.js', 'sprites-gifts-3.js', 'sprites-items.js'])
    vm.runInContext(fs.readFileSync(find(f), 'utf8'), ctx, { filename: f });
  return window.PPSPR;
})();
const NAMES = { gift: k => (PPSPR.gifts[k] && PPSPR.gifts[k].name) || null, item: k => (PPSPR.items[k] && PPSPR.items[k].name) || null };
const PALETTE = new Set(JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'palette.json'), 'utf8')).farben.map(f => f.hex.toLowerCase()));
const tables = () => [['DEFAULT', TB.DEFAULT]].concat(TB.REGIONS.map(r => ['REGIONS.' + r.id, r]), Object.keys(TB.MAPS).map(k => ['MAPS.' + k, TB.MAPS[k]]),
  TB.ROOMS.map(r => ['ROOMS ' + r.room, r]), TB.AREAS.map(a => ['AREAS ' + (a.place || a.map), a]));

test('Loot: derselbe Tag ergibt dieselben Plätze, ein anderer Tag oder Spielstand andere', () => {
  let same = 0, total = 0, otherSeed = 0;
  for (const id of IDS) {
    const a = C.daySlots(D, id, 4711, 5, EXT, TB), b = C.daySlots(D, id, 4711, 5, EXT, TB, CAND[id]);
    assert.deepEqual(a, b, id + ': nicht deterministisch');
    const next = new Set(C.daySlots(D, id, 4711, 6, EXT, TB, CAND[id]).map(s => s.x + ',' + s.y));
    const seed2 = new Set(C.daySlots(D, id, 4712, 5, EXT, TB, CAND[id]).map(s => s.x + ',' + s.y));
    for (const s of a) { total++; if (next.has(s.x + ',' + s.y)) same++; if (seed2.has(s.x + ',' + s.y)) otherSeed++; }
    for (const s of a) assert.deepEqual(C.resolve(s, C.tableFor(D, id, s.x, s.y, TB), TB, POOLS, NAMES), C.resolve(s, C.tableFor(D, id, s.x, s.y, TB), TB, POOLS, NAMES));
  }
  assert.ok(total > 40, 'zu wenig Loot auf der Insel: ' + total);
  assert.ok(same < total * 0.1, 'am nächsten Tag liegt zu viel an derselben Stelle: ' + same + '/' + total);
  assert.ok(otherSeed < total * 0.1, 'ein anderer Spielstand hat dieselben Stellen: ' + otherSeed + '/' + total);
});

test('Loot: Fundstellen sind begehbar, erreichbar, unverdeckt und nie auf reservierten Zellen', () => {
  const classes = {};
  for (const id of IDS) {
    const m = D.maps[id], w = m.w, h = m.h, B = C.bytes(m.block), TR = C.bytes(m.terr), cand = CAND[id], set = new Set(cand);
    const k = C.klass(D, id, TB); classes[k] = (classes[k] || 0) + (cand.length ? 1 : 0);
    if (!cand.length) continue;
    const near = (x, y, r) => { for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { const X = x + dx, Y = y + dy; if (X >= 0 && Y >= 0 && X < w && Y < h) assert.ok(!set.has(Y * w + X), id + ': Fundstelle auf reservierter Zelle ' + X + ',' + Y); } };
    for (const i of cand) {
      const x = i % w, y = (i - x) / w;
      assert.ok(B[i] !== 1 && TR[i] >= 2, id + ': gesperrte Zelle ' + x + ',' + y);
      if (!m.inside) assert.ok(x >= 2 && y >= 2 && x < w - 2 && y < h - 2, id + ': Fundstelle am Kartenrand ' + x + ',' + y);
    }
    // verdeckt: kein stehendes Sprite über dem Punkt, an dem das Fundstück liegt (Zellenmitte unten)
    for (const o of m.objs) {
      const md = D.ometa[o[0]], nm = D.names[o[0]]; if (!md || md[6] || /^lamp_glow$/.test(nm)) continue;
      const x0 = o[1] - md[8], x1 = x0 + md[2], y0 = o[2] - md[3], y1 = o[2];
      for (let cy = Math.max(0, Math.floor(y0 / T)); cy <= Math.min(h - 1, Math.floor(y1 / T)); cy++) for (let cx = Math.max(0, Math.floor(x0 / T)); cx <= Math.min(w - 1, Math.floor(x1 / T)); cx++) {
        const px = cx * T + 8, py = cy * T + 12;
        if (px >= x0 && px < x1 && py >= y0 && py <= y1) assert.ok(!set.has(cy * w + cx), id + ': Fundstelle unter ' + nm + ' bei ' + cx + ',' + cy);
      }
    }
    for (const d of m.doors || []) near(d[0], d[1], 2);
    for (const p of m.places || []) near(p.x, p.y, 1);
    for (const s of m.spots || []) near(s.x, s.y, 1);
    for (const f of m.finds || []) near(f[0], f[1], 1);
    for (const s of m.signs || []) near(s[0], s[1], 0);
    if (m.inside && m.spawn) near(m.spawn[0], m.spawn[1], 1);
    for (const c of (EXT.keep.out[id] || []).concat(EXT.keep.rooms[id] || [])) near(c[0], c[1], 0);
    for (const c of EXT.spots[id] || []) near(c[0], c[1], 1);
    // erreichbar: alle Fundstellen hängen über begehbare Zellen an einem Eingang
    const seen = new Uint8Array(w * h), q = [];
    const push = (x, y) => { if (x < 0 || y < 0 || x >= w || y >= h) return; const i = y * w + x; if (!seen[i] && B[i] !== 1 && TR[i] >= 2) { seen[i] = 1; q.push(i); } };
    for (const d of m.doors || []) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) push(d[0] + dx, d[1] + dy);
    if (m.inside && m.spawn) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) push(m.spawn[0] + dx, m.spawn[1] + dy);
    if (!m.inside) {
      const ex = m.exits || {};
      for (let x = 0; x < w; x++) { if (ex.N) push(x, 0); if (ex.S) push(x, h - 1); }
      for (let y = 0; y < h; y++) { if (ex.W) push(0, y); if (ex.E) push(w - 1, y); }
      for (const p of m.places || []) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) push(p.x + dx, p.y + dy);
      if (D.start && D.start[0] === id) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) push(D.start[1] + dx, D.start[2] + dy);
    }
    for (let k2 = 0; k2 < q.length; k2++) { const i = q[k2], x = i % w, y = (i - x) / w; push(x + 1, y); push(x - 1, y); push(x, y + 1); push(x, y - 1); }
    for (const i of cand) assert.ok(seen[i], id + ': Fundstelle nicht erreichbar ' + (i % w) + ',' + Math.floor(i / w));
    // die Plätze des Tages liegen auf Fundstellen und halten Abstand
    for (let day = 1; day <= 5; day++) {
      const L = C.daySlots(D, id, 99, day, EXT, TB, cand);
      L.forEach((s, n) => {
        assert.ok(set.has(s.y * w + s.x), id + ': Platz außerhalb der Fundstellen');
        assert.ok(s.i >= 0 && s.i < 31, id + ': Platznummer passt nicht in die Bitmaske');
        for (let j = 0; j < n; j++) assert.ok(Math.max(Math.abs(L[j].x - s.x), Math.abs(L[j].y - s.y)) >= TB.TUNING.minGap, id + ': zwei Fundstücke zu dicht');
      });
    }
  }
  for (const k of Object.keys(TB.TUNING.density)) assert.ok(classes[k] > 0, 'kein Kartentyp ' + k + ' mit Fundstellen');
  assert.deepEqual(C.daySlots(D, 'ferry', 1, 3, EXT, TB), [], 'auf der Fähre liegt kein Loot');
});

test('Loot-Tabellen: nur vorhandene Karten, Geschenke, Orte, Räume und Fundarten', () => {
  const KINDS = ['card', 'coins', 'gift', 'snack', 'purse', 'rare'], ars = new Set(CARDS.map(c => c.ar).filter(Boolean)), types = new Set(CARDS.map(c => c.t));
  const roomNames = IDS.filter(id => D.maps[id].inside).map(id => D.maps[id].name || ''), places = new Set();
  for (const id of IDS) for (const p of D.maps[id].places || []) places.add(p.id);
  for (const k of Object.keys(TB.GIFTS)) for (const g of TB.GIFTS[k]) assert.ok(NAMES.gift(g), 'GIFTS.' + k + ': Geschenk ' + g + ' gibt es nicht');
  for (const [name, t] of tables()) {
    if (t.kinds) { for (const k of Object.keys(t.kinds)) assert.ok(KINDS.includes(k) && t.kinds[k] >= 0, name + ': Fundart ' + k); assert.ok(Object.values(t.kinds).reduce((a, b) => a + b, 0) > 0, name + ': leere Fundarten'); }
    for (const g of t.gifts || []) assert.ok(NAMES.gift(g), name + ': Geschenk ' + g + ' gibt es nicht');
    for (const g of t.snacks || []) assert.ok(NAMES.item(g), name + ': Gegenstand ' + g + ' gibt es nicht');
    for (const s of t.cards || []) {
      assert.ok(s.w > 0 && (s.any || s.ar || s.name || s.type), name + ': Kartenauswahl ohne Inhalt');
      for (const a of s.ar || []) assert.ok(ars.has(a), name + ': Archetyp ' + a + ' gibt es nicht');
      if (s.type) assert.ok(types.has(s.type), name + ': Kartentyp ' + s.type);
      assert.ok(POOLS.of(s).length > 0, name + ': Auswahl ' + JSON.stringify(s) + ' trifft keine Karte');
    }
  }
  for (const R of TB.REGIONS) for (const id of R.maps) assert.ok(D.maps[id] && !D.maps[id].inside, 'REGIONS.' + R.id + ': Außenkarte ' + id + ' gibt es nicht');
  for (const id of Object.keys(TB.MAPS)) assert.ok(D.maps[id], 'MAPS: Karte ' + id + ' gibt es nicht');
  for (const R of TB.ROOMS) assert.ok(roomNames.some(n => new RegExp(R.room).test(n)), 'ROOMS: kein Raum heißt ' + R.room);
  for (const A of TB.AREAS) { if (A.place) assert.ok(places.has(A.place), 'AREAS: Ort ' + A.place + ' gibt es nicht'); else assert.ok(D.maps[A.map] && A.rect && A.rect.length === 4, 'AREAS: Rechteck ohne Karte'); }
  for (const k of Object.keys(TB.TUNING.density)) { const d = TB.TUNING.density[k]; assert.ok(d.per > 0 && d.min >= 0 && d.max >= d.min && d.max <= 30 && d.chance > 0 && d.chance <= 1, 'density.' + k); }
  // ortsgebundene Archetypen fallen nie aus dem allgemeinen Vorrat
  const any = new Set(POOLS.of({ any: true })), byName = {}; for (const c of CARDS) byName[c.n] = c;
  for (const n of any) assert.ok(!POOLS.local.has(byName[n].ar), n + ' ist ortsgebunden und trotzdem im allgemeinen Vorrat');
  // Beispiel aus dem Auftrag: Paraseed nur im und um das Gewächshaus
  const gh = IDS.find(id => /^The Greenhouse/.test(D.maps[id].name || '')); assert.ok(gh, 'kein Gewächshaus');
  const has = (t) => (t.cards || []).some(s => (s.ar || []).includes('Paraseed'));
  assert.ok(has(C.tableFor(D, gh, 3, 3, TB)));
  const out = D.maps[gh].out[0], door = D.maps[out].doors.find(d => d[2] === gh);
  assert.ok(has(C.tableFor(D, out, door[0], door[1] + 3, TB)), 'vor dem Gewächshaus');
  assert.ok(!has(C.tableFor(D, out, door[0] > 40 ? 2 : D.maps[out].w - 3, door[1], TB)), 'weit weg vom Gewächshaus');
});

test('Loot: Inhalt eines Fundstücks ist gültig, der Tagesertrag bleibt klein', () => {
  const DAYS = 60, sum = { n: 0, coins: 0, card: 0, rare: 0, item: 0 }, cardNames = new Set(CARDS.map(c => c.n)), itemNames = new Set();
  for (const k of Object.keys(PPSPR.gifts)) itemNames.add(PPSPR.gifts[k].name); for (const k of Object.keys(PPSPR.items)) itemNames.add(PPSPR.items[k].name);
  for (let day = 1; day <= DAYS; day++) for (const id of IDS) for (const s of C.daySlots(D, id, 2024, day, EXT, TB, CAND[id])) {
    const w = C.resolve(s, C.tableFor(D, id, s.x, s.y, TB), TB, POOLS, NAMES); sum.n++;
    if (w.kind === 'coins') { assert.ok(w.coins >= 1 && w.coins <= TB.TUNING.purse[1]); sum.coins += w.coins; }
    else if (w.kind === 'card') { assert.ok(cardNames.has(w.card[0]) && ['common', 'uncommon', 'rare'].includes(w.card[1]), 'Karte ' + w.card); sum.card++; if (w.card[1] === 'rare') sum.rare++; }
    else { assert.equal(w.kind, 'item'); assert.ok(itemNames.has(w.item), 'Gegenstand ' + w.item); sum.item++; }
  }
  const per = (k) => sum[k] / DAYS;
  // Grenzen für die GANZE Insel (338 Karten) je Tag; siehe Kopf von loot-tables.js
  assert.ok(per('n') > 50 && per('n') < 160, 'Fundstücke je Tag: ' + per('n'));
  assert.ok(per('coins') < 120, 'SC je Tag: ' + per('coins'));
  assert.ok(per('rare') < 5, 'Rares je Tag: ' + per('rare'));
  assert.ok(per('item') > 10, 'Geschenke je Tag: ' + per('item'));
  // ohne Kartenvorrat (noch nicht geladen) oder ohne Sprites gibt es Münzen statt eines Fehlers
  assert.equal(C.resolve({ kind: 'card', r: 1 }, TB.DEFAULT, TB, null, NAMES).kind, 'coins');
  assert.equal(C.resolve({ kind: 'gift', r: 1 }, TB.DEFAULT, TB, POOLS, { gift: () => null, item: () => null }).kind, 'coins');
});

test('Loot- und Bungalow-Sprites: gleich breite Zeilen, nur Palettenfarben; jedes persönliche Stück hat einen Text', () => {
  for (const f of ['loot-spawn.js', 'bungalow-items.js', 'loot-tables.js']) {
    const s = fs.readFileSync(find(f), 'utf8');
    for (const m of s.matchAll(/#[0-9a-fA-F]{6}\b/g)) assert.ok(PALETTE.has(m[0].toLowerCase()), f + ': ' + m[0] + ' ist keine Palettenfarbe');
  }
  const loot = fs.readFileSync(find('loot-spawn.js'), 'utf8'), seen = [];
  for (const m of loot.matchAll(/^\s+(loot_\w+): (\[[^\]]+\]),$/gm)) { const rows = vm.runInNewContext(m[2]); seen.push(m[1]); assert.ok(rows.length <= 16 && rows.every(r => r.length === rows[0].length && r.length <= 16), m[1]); }
  assert.equal(seen.length, 6);
  const window = { CalderaIsland: { LOOK: {} } };
  vm.runInNewContext(fs.readFileSync(path.join(SRC, 'bungalow-items.js'), 'utf8'), { window, setInterval: () => 0, console }, { filename: 'bungalow-items.js' });
  const PB = window.PPBungalow; assert.ok(PB && PB.ART && PB.PAL);
  for (const n of Object.keys(PB.ART)) {
    const rows = PB.ART[n].rows || PB.ART[n];
    assert.ok(Array.isArray(rows) && rows.every(r => r.length === rows[0].length), n + ': ungleich breite Zeilen');
    for (const r of rows) for (const ch of r) assert.ok(ch === '.' || PB.PAL[ch], n + ': Zeichen ' + ch + ' ohne Farbe');
    assert.ok(typeof PB.LOOK[n] === 'string' && PB.LOOK[n].length > 20, n + ': kein Text');
  }
  for (const n of ['i_bed_red_own', 'i_bed_teal_own', 'i_chest_own']) assert.ok(window.CalderaIsland.LOOK[n], n + ': kein Text');
  assert.ok(PB.SLOTS.floor.length >= 3 && PB.SLOTS.wall.length >= 1, 'freie Plätze in Bungalow 7');
});
