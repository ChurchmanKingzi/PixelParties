// Tages-Loot: Auf jeder Karte (innen und außen) liegen jeden Tag ein paar kleine Fundstücke am Boden: einzelne Karten, ein paar
// Smug Coins, kleine Geschenke, selten ein Gebäck. Sie liegen jeden Tag woanders, nicht jeder Platz ist jeden Tag belegt, und was
// dort liegt, hat nichts damit zu tun, was man gestern dort aufgehoben hat. WAS wo liegen kann, steht in loot-tables.js (Tabellen je
// Region, Karte, Raum und Bereich; dort auch alle Stellschrauben und die Wirtschaftsrechnung). Dieses Skript ist geschlossen:
// Story-Dateien müssen es nicht kennen.
//
// Ablauf
//   • Samen: Spielstand-Samen (S.vars.wx_seed, derselbe wie beim Wetter) + Spieltag + Karten-Id. Neuladen am selben Tag ergibt
//     dieselben Fundstücke an denselben Stellen; am nächsten Tag ist alles neu gewürfelt.
//   • Wo: Die Stellen werden zur Laufzeit aus der Karte bestimmt (candidates): begehbar, von den Eingängen aus erreichbar
//     (Türen, Kartenränder mit Übergang, benannte Orte; drinnen der Eingang des Raums), nicht verdeckt (unter keinem Sprite, das
//     danach gezeichnet wird: Dächer, Baumkronen, Möbel, Teppiche), nicht an Türen, Kartenrändern, Orten, Stellen (Spots),
//     Schildern, Verstecken der Hausfunde, Stempel-Häuschen und nicht auf Figurenzellen (keep-cells.js, erzeugt beim Bau aus
//     tools/mapgen/data/keep_cells.json und room_cells.json). Nichts ist fest verdrahtet: verschiebt der Kartengenerator ein Haus,
//     wandert der Loot mit.
//   • Steht gerade eine Figur auf oder neben einer Stelle, oder liegt dort eine Handlung der Geschichte (Spot), bleibt das
//     Fundstück so lange unsichtbar (es ist nicht weg).
//   • Spielstand: S.vars.loot = { d: Tag, m: { <Karte>: Bitmaske der heute aufgehobenen Plätze } }. Mit dem neuen Tag beginnt das
//     Feld neu (es bleibt klein). Fehlt es (älterer Spielstand), ist heute noch nichts aufgehoben.
//   • Anzeige: kleine Bodensprites (flach: Figuren laufen darüber) mit einem Funkeln im festen Takt (ganze Pixel, kein Alpha);
//     die Stelle selbst ist eine versteckte Stelle wie die Hausfunde (das Karo blinkt erst aus der Nähe). Aufheben mit der Aktion.
//   • Ton: Aufheben „pull_sparkle“; die Einblendung samt Klang (Münzen „gold_gain“, Gegenstand „shop_purchase“, Karte „reveal“)
//     kommt von mutate() (foundToasts). Das Funkeln am Boden ist Dauer-Kulisse und bewusst stumm.
// Konsole/Tests: PPLoot.today(karte) → Plätze des Tages, PPLoot.pick(karte, nr), PPLoot.where() → alle Karten mit Loot heute,
//   PPLoot.sync() gleicht sofort ab. Tag wechseln zum Prüfen: S.day++ ; PPLoot.sync().
// Geladen im Kopf (nach map-states.js und loot-tables.js); in Node (Tests) steht nur der Kern (PPLootCore) bereit.
(function (root) {
  'use strict';
  const T = 16;
  const hash = (str) => { let h = 2166136261; str = String(str); for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  const rng = (seed) => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const bytes = (v) => {
    if (typeof v !== 'string') return v;
    if (typeof atob === 'function') { const s = atob(v), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return a; }
    return new Uint8Array(Buffer.from(v, 'base64'));
  };
  const weighted = (r, obj) => { let sum = 0; const ks = Object.keys(obj); for (const k of ks) sum += Math.max(0, obj[k] || 0); if (sum <= 0) return ks[0]; let x = r() * sum; for (const k of ks) { if ((x -= Math.max(0, obj[k] || 0)) < 0) return k; } return ks[ks.length - 1]; };

  // ───────── Kern (ohne Browser): Stellen, Tabellen, Tageswurf ─────────
  const WATER = 2;                                   // wie engine.js: Terrain darunter (deep, sea) ist nicht begehbar
  const NOCOVER = /^(lamp_glow$|loot_)/;             // Lichtkreise der Laternen (nur abends, durchscheinend) und der Loot selbst decken nichts zu
  const rowOf = (o, h) => Math.min(h, Math.max(0, Math.floor((o[2] - 1) / T)));
  // Kartentyp für die Dichte (loot-tables.js › TUNING.density)
  function parentOf(D, id) { let m = D.maps[id], n = 0; while (m && m.inside && m.out && D.maps[m.out[0]] && n++ < 4) { id = m.out[0]; m = D.maps[id]; } return id; }
  function regionOf(D, id, TB) { const p = parentOf(D, id); for (const R of TB.REGIONS) if (R.maps.indexOf(p) >= 0) return R; return null; }
  function klass(D, id, TB) {
    const m = D.maps[id], reg = regionOf(D, id, TB), campus = !!reg && reg.id === 'campus';
    if (!m.inside) return campus ? 'campusOutdoor' : 'outdoor';
    if (/Bungalow/.test(m.name || '')) return 'bungalow';
    if (m.finds && m.finds.length) return 'house';
    return campus ? 'campusIndoor' : 'indoor';
  }
  // ext = { keep: { out: { karte: [[x, y] …] }, rooms: { … } }, spots: { karte: [[x, y] …] } }   (beides optional)
  function candidates(D, id, ext) {
    const m = D.maps[id]; if (!m || !m.w || !m.objs) return [];
    const w = m.w, h = m.h, n = w * h, B = bytes(m.block), TR = bytes(m.terr);
    const ok = new Uint8Array(n);
    for (let i = 0; i < n; i++) ok[i] = B[i] !== 1 && TR[i] >= WATER ? 1 : 0;
    if (m.diag) for (const k of m.diag) ok[k] = 0;                                  // schräge Hauswände (island.js maskDiagonals)
    const cut = (x0, y0, x1, y1, arr) => { for (let y = Math.max(0, y0); y <= Math.min(h - 1, y1); y++) for (let x = Math.max(0, x0); x <= Math.min(w - 1, x1); x++) arr[y * w + x] = 0; };
    for (const r of m.rects || []) cut(Math.floor((r[0] - 3) / T), Math.floor(r[1] / T), Math.floor((r[0] + r[2] + 2) / T), Math.floor((r[1] + r[3] + 3) / T), ok);
    // Erreichbar: Flut von den Eingängen
    const seen = new Uint8Array(n), q = [];
    const start = (x, y) => { if (x < 0 || y < 0 || x >= w || y >= h) return; const i = y * w + x; if (ok[i] && !seen[i]) { seen[i] = 1; q.push(i); } };
    const around = (x, y, r, fn) => { for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) fn(x + dx, y + dy); };
    if (m.inside) { if (m.spawn) around(m.spawn[0], m.spawn[1], 1, start); for (const d of m.doors || []) around(d[0], d[1], 1, start); }
    else {
      for (const d of m.doors || []) around(d[0], d[1], 1, start);
      const ex = m.exits || {};
      if (ex.N) for (let x = 0; x < w; x++) start(x, 0);
      if (ex.S) for (let x = 0; x < w; x++) start(x, h - 1);
      if (ex.W) for (let y = 0; y < h; y++) start(0, y);
      if (ex.E) for (let y = 0; y < h; y++) start(w - 1, y);
      for (const p of m.places || []) around(p.x, p.y, 1, start);
      if (D.start && D.start[0] === id) around(D.start[1], D.start[2], 1, start);
    }
    for (let k = 0; k < q.length; k++) { const i = q[k], x = i % w, y = (i - x) / w; start(x + 1, y); start(x - 1, y); start(x, y + 1); start(x, y - 1); }
    // Verdeckt: unter einem Sprite, das nach dem Fundstück gezeichnet wird. Stehende Dinge kommen immer danach (das Fundstück ist
    // flach); flache (Teppiche, Wandbilder, Bodenplatten) nur, wenn sie in einer späteren Zeile stehen.
    const free = new Uint8Array(n); for (let i = 0; i < n; i++) free[i] = seen[i];
    for (const o of m.objs) {
      const md = D.ometa[o[0]], nm = D.names[o[0]]; if (!md || !nm || NOCOVER.test(nm)) continue;
      const x0 = o[1] - md[8] - 1, x1 = o[1] - md[8] + md[2], y0 = o[2] - md[3] - 1, y1 = o[2];
      const cx0 = Math.floor(x0 / T), cx1 = Math.floor(x1 / T), cy1 = Math.floor(y1 / T);
      let cy0 = Math.floor(y0 / T);
      if (md[6]) { const r = rowOf(o, h); cut(cx0, cy0, cx1, Math.min(cy1, r - 1), free); continue; }
      cut(cx0, cy0, cx1, cy1, free);
    }
    // Reserviert: Türen, Eingang, Kartenrand, Orte, Stellen, Schilder, Verstecke, Zustandszellen, Figurenzellen
    const ban = (x, y) => { if (x >= 0 && y >= 0 && x < w && y < h) free[y * w + x] = 0; };
    for (const d of m.doors || []) { around(d[0], d[1], 2, ban); if (d[5] != null) around(Math.floor(d[5] / T), Math.floor(d[6] / T), 2, ban); }
    if (m.inside) { if (m.spawn) { around(m.spawn[0], m.spawn[1], 1, ban); for (let y = m.spawn[1]; y < h; y++) for (let dx = -1; dx <= 1; dx++) ban(m.spawn[0] + dx, y); } }
    else { cut(0, 0, w - 1, 1, free); cut(0, h - 2, w - 1, h - 1, free); cut(0, 0, 1, h - 1, free); cut(w - 2, 0, w - 1, h - 1, free); }
    for (const p of m.places || []) around(p.x, p.y, 1, ban);
    for (const s of m.spots || []) around(s.x, s.y, 1, ban);
    for (const s of m.signs || []) { ban(s[0], s[1]); ban(s[0], s[1] + 1); }
    for (const f of m.finds || []) around(f[0], f[1], 1, ban);
    if (m.states) for (const k of Object.keys(m.states)) for (const c of (m.states[k].free || []).concat(m.states[k].shut || [])) ban(c[0], c[1]);
    const K = (ext && ext.keep) || {};
    for (const c of ((K.out || {})[id] || []).concat((K.rooms || {})[id] || [])) ban(c[0], c[1]);
    for (const c of ((ext && ext.spots) || {})[id] || []) around(c[0], c[1], 1, ban);
    const out = []; for (let i = 0; i < n; i++) if (free[i]) out.push(i);
    return out;
  }
  // Tabelle einer Zelle: DEFAULT ← Region ← Karte ← Raum (innen; draußen im Umkreis seiner Tür) ← Bereich (Ort, Rechteck)
  const reCache = {};
  const re = (s, f) => reCache[s + '/' + (f || '')] || (reCache[s + '/' + (f || '')] = new RegExp(s, f || ''));
  function tableFor(D, id, x, y, TB) {
    const m = D.maps[id], t = Object.assign({}, TB.DEFAULT), lay = (o) => { if (!o) return; for (const k of ['kinds', 'cards', 'gifts', 'snacks']) if (o[k]) t[k] = o[k]; };
    lay(regionOf(D, id, TB)); lay(TB.MAPS[id]);
    if (m.inside) { for (const R of TB.ROOMS) if (re(R.room).test(m.name || '')) { lay(R); break; } }
    else for (const R of TB.ROOMS) {
      if (!R.around) continue; let hit = false;
      for (const d of m.doors || []) { const to = D.maps[d[2]]; if (to && re(R.room).test(to.name || '') && Math.max(Math.abs(d[0] - x), Math.abs(d[1] - y)) <= R.around) { hit = true; break; } }
      if (hit) { lay(R); break; }
    }
    for (const A of TB.AREAS) {
      if (A.place) { const p = (m.places || []).find(q => q.id === A.place); if (p && Math.max(Math.abs(p.x - x), Math.abs(p.y - y)) <= (A.radius || 0)) { lay(A); break; } }
      else if (A.rect && A.map === id && x >= A.rect[0] && y >= A.rect[1] && x <= A.rect[2] && y <= A.rect[3]) { lay(A); break; }
    }
    return t;
  }
  function slotCount(D, id, nCand, TB) { const d = TB.TUNING.density[klass(D, id, TB)]; return { n: nCand ? Math.max(d.min, Math.min(d.max, Math.round(nCand / d.per))) : 0, chance: d.chance }; }
  // Die Plätze eines Tages: [{ i, x, y, kind, r }] — i = Platznummer (Bit im Spielstand), r = Samen des Inhalts
  function daySlots(D, id, seed, day, ext, TB, cand) {
    if (day < TB.TUNING.firstDay || re(TB.TUNING.skip).test(id) || !D.maps[id]) return [];
    cand = cand || candidates(D, id, ext); if (!cand.length) return [];
    const m = D.maps[id], w = m.w, r = rng(hash(seed + '|' + day + '|' + id + '|loot')), { n, chance } = slotCount(D, id, cand.length, TB), out = [], gap = TB.TUNING.minGap;
    for (let i = 0; i < n; i++) {
      const lies = r() < chance, tries = [r(), r(), r(), r(), r(), r()], kr = r();    // immer gleich viele Würfe je Platz
      if (!lies) continue;
      for (const tr of tries) {
        const c = cand[Math.floor(tr * cand.length)], x = c % w, y = (c - x) / w;
        if (out.some(s => Math.max(Math.abs(s.x - x), Math.abs(s.y - y)) < gap)) continue;
        const kind = weighted(() => kr, tableFor(D, id, x, y, TB).kinds);
        out.push({ i, x, y, kind, r: hash(seed + '|' + day + '|' + id + '|' + i + '|what') });
        break;
      }
    }
    return out;
  }
  // Kartenvorrat nach Auswahl: list = [{ n, t, ar }], erlaubt = Set der Namen im laufenden Vorrat (oder null = alle)
  function cardPools(list, TB) {
    const local = new Set();
    const scan = (t) => { for (const s of (t && t.cards) || []) for (const a of s.ar || []) local.add(a); };
    scan(TB.DEFAULT); TB.REGIONS.forEach(scan); Object.keys(TB.MAPS).forEach(k => scan(TB.MAPS[k])); TB.ROOMS.forEach(scan); TB.AREAS.forEach(scan);
    const sorted = list.slice().sort((a, b) => (a.n < b.n ? -1 : a.n > b.n ? 1 : 0)), free = sorted.filter(c => !c.ar || !local.has(c.ar)), memo = {};
    const of = (sel) => {
      const key = JSON.stringify(sel); if (memo[key]) return memo[key];
      let L;
      if (sel.ar) L = sorted.filter(c => sel.ar.indexOf(c.ar) >= 0);
      else if (sel.name) L = free.filter(c => re(sel.name, 'i').test(c.n));
      else if (sel.type) L = free.filter(c => c.t === sel.type);
      else L = free;
      return (memo[key] = L.map(c => c.n));
    };
    return { of, local };
  }
  // Inhalt eines Platzes. names = { gift(key) → Name | null, item(key) → Name | null }, pools = cardPools(…) oder null
  function resolve(slot, table, TB, pools, names) {
    const r = rng(slot.r), U = TB.TUNING, span = (a) => a[0] + Math.floor(r() * (a[1] - a[0] + 1));
    const coins = () => ({ kind: 'coins', coins: span(U.coins) });
    if (slot.kind === 'purse') return { kind: 'coins', coins: span(U.purse), purse: true };
    if (slot.kind === 'gift' || slot.kind === 'snack') {
      const L = (slot.kind === 'gift' ? table.gifts : table.snacks) || [], N = L.map(k => (slot.kind === 'gift' ? names.gift(k) : names.item(k))).filter(Boolean);
      return N.length ? { kind: 'item', item: N[Math.floor(r() * N.length)] } : coins();
    }
    if (slot.kind === 'card' || slot.kind === 'rare') {
      if (!pools) return coins();
      const W = {}, P = {}; (table.cards || []).forEach((s, i) => { const L = pools.of(s); if (L.length) { W[i] = s.w || 1; P[i] = L; } });
      if (!Object.keys(W).length) return coins();
      const L = P[weighted(r, W)], name = L[Math.floor(r() * L.length)];
      return { kind: 'card', card: [name, slot.kind === 'rare' ? 'rare' : weighted(r, U.rarity)] };
    }
    return coins();
  }
  const Core = { hash, rng, bytes, candidates, tableFor, slotCount, daySlots, cardPools, resolve, klass, regionOf, parentOf };
  if (typeof module === 'object' && module.exports) module.exports = Core;
  if (root) root.PPLootCore = Core;
  if (!root || typeof document === 'undefined' || root.PPLoot) return;

  // ───────── Laufzeit (Browser) ─────────
  const TB = () => root.PPLootTables;
  // Bodensprites (ein Zeichen = ein Kartenpixel, '.' durchsichtig; Farben aus data/palette.json wie sprites-pal.js)
  const PAL = { k: '#282834', K: '#08060c', H: '#ffffff', W: '#f1e5fa', S: '#ebdcc1', A: '#e0c085', g: '#d1a148', G: '#fbc86a', E: '#fad54a', j: '#fff196', B: '#9d612f', b: '#6e4421', Z: '#3a2412',
    U: '#4e77ca', u: '#02398c', D: '#89abdc', R: '#fe7476', x: '#8b0d0d', X: '#ef2929', O: '#f29a3e', 6: '#aa5300', F: '#c7855b', Y: '#a8a8a8' };
  const ART = {
    loot_card: ['.kkkkkkk.', '.kUUUUUk.', '.kUDuDUk.', '.kUuHuUk.', '.kUDuDUk.', '.kUuHuUk.', '.kUDuDUk.', '.kUUUUuk.', '.kkkkkkk.', '..ZZZZZZZ'],
    loot_card_gold: ['.kkkkkkk.', '.kEEEEEk.', '.kEjGjEk.', '.kEGHGEk.', '.kEjGjEk.', '.kEGHGEk.', '.kEjGjEk.', '.kEEEEgk.', '.kkkkkkk.', '..ZZZZZZZ'],
    loot_coins: ['....kkk...', '...kjEEk..', '.kkkEEgk..', 'kjEEkggkk.', 'kEEgkkkEEk', 'kEggkkEEgk', '.kkkkkEggk', '..ZZZZkkk.'],
    loot_pouch: ['...kkk....', '..kFBFk...', '...kxk....', '..kBBBk...', '.kBFBBBk..', 'kBFBBBbbk.', 'kBBBEBbbk.', 'kBBBBbbbk.', '.kbbbbbk..', '..kkkkkZZ.'],
    loot_parcel: ['.kkkkkkkk.', 'kSSSxSSSAk', 'kSSSxSSAAk', 'kxxxXxxxxk', 'kSSSxSSAAk', 'kSSSxSAAAk', 'kSAAxAAAAk', '.kkkkkkkk.', '..ZZZZZZZZ'],
    loot_bag: ['..kkkkkk..', '.kSSSSSAk.', '.kkkkkkkk.', '.kSSSSAAk.', '.kSSOSAAk.', '.kSO6OAAk.', '.kSSOSAAk.', '.kSSAAAAk.', '.kkkkkkkk.', '..ZZZZZZZ.'],
  };
  const SPRITE = { card: 'loot_card', rare: 'loot_card_gold', coins: 'loot_coins', purse: 'loot_pouch', gift: 'loot_parcel', snack: 'loot_bag' };
  const LABEL = { card: 'A card on the ground', rare: 'A card on the ground', coins: 'A few coins', purse: 'A small pouch', gift: 'A little parcel', snack: 'A paper bag' };
  const LINES = {
    card: ['A card, face down, a little scuffed at one corner. Nobody is looking for it.', 'A single card, dropped out of somebody’s sleeve or pocket. Finders keepers.', 'A card lies here, face down. You turn it over.'],
    rare: ['A card, face down. The back catches the light in a way the others do not.', 'A card lies here, and it shimmers. Somebody is going to miss this one.'],
    coins: ['A few Smug Coins, dropped and never missed.', 'Loose change. On this island that still means Smug Coins.', 'Coins on the ground. You look around. Nobody.'],
    purse: ['A small pouch with a drawstring, heavier than it looks.', 'A little coin pouch. No name on it, and nobody anywhere near.'],
    gift: ['A little parcel in brown paper, tied with string. No name on it.', 'Somebody put this down and walked off without it.', 'A small wrapped something, a bit dusty. It is yours now.'],
    snack: ['A paper bag from the bakery, still folded shut.', 'A bakery bag, forgotten here. Whatever is inside is still good.'],
  };
  const canvasOf = (rows) => { const c = document.createElement('canvas'); c.width = rows[0].length; c.height = rows.length; const g = c.getContext('2d');
    rows.forEach((row, y) => { for (let x = 0; x < row.length; x++) { const col = PAL[row[x]]; if (col) { g.fillStyle = col; g.fillRect(x, y, 1, 1); } } }); return c; };
  const IDX = {};                                   // Sprite-Name -> Nummer in D.names
  (root.ppWorldPatches = root.ppWorldPatches || []).push((D) => {
    if (!D || !D.names || !D.ometa || D.__loot) return D; D.__loot = true;
    for (const n of Object.keys(ART)) { const c = canvasOf(ART[n]); IDX[n] = D.names.length; D.names.push(n); D.ometa.push([0, 0, c.width, c.height, 1, 1, 1, 0, c.width >> 1, null, null, c]); }
    return D;
  });
  // Funkeln: ein kleiner Stern, der im festen Takt (8 Bilder/s) an zwei Stellen aufblitzt; reine Funktion der Zeit
  const GLINT = [[1], [3], [5], [3], [1], [0], [0], [0], [0], [0], [0], [0]];
  if (root.ppMapAnim && root.ppMapAnim.hook) root.ppMapAnim.hook((D, name) => {
    if (!/^loot_/.test(name || '')) return null;
    return (g, ob, m, left, top, time) => {
      const f = Math.floor(time / 125) + ((ob[1] * 7 + ob[2] * 13) & 7);
      for (const [dx, dy, off] of [[1, 0, 0], [m[2] - 2, m[3] - 4, 6]]) {
        const s = GLINT[(f + off) % GLINT.length][0]; if (!s) continue;
        const cx = Math.round(left + dx), cy = Math.round(top + dy), a = (s - 1) >> 1;
        g.fillStyle = '#fff196'; g.fillRect(cx - a, cy, s, 1); g.fillRect(cx, cy - a, 1, s);
        g.fillStyle = '#ffffff'; g.fillRect(cx, cy, 1, 1);
      }
    };
  });

  const st = () => { try { return (typeof S !== 'undefined' && S) || null; } catch (e) { return null; } };          // S, CMAP, mutate …: _tail.html
  const mp = () => { try { return (typeof CMAP !== 'undefined' && CMAP && CMAP.D && CMAP) || null; } catch (e) { return null; } };
  const seedOf = (s) => hash('loot|' + ((s.vars && s.vars.wx_seed) || 1));
  let extMemo = null, extKey = '';
  function ext() {                                  // Figurenzellen (keep-cells.js) und feste Stellen der Geschichte (Ort:Aktion, Häuschen, Inselstellen)
    const spots = {}, add = (e) => { if (e && e[0]) (spots[e[0]] = spots[e[0]] || []).push([e[1], e[2]]); };
    try { if (typeof SPOT_POS !== 'undefined') Object.keys(SPOT_POS).forEach(k => add(SPOT_POS[k])); } catch (e) {}
    try { const b = STORY.travel && STORY.travel.booths; if (b) Object.keys(b).forEach(k => add(b[k])); } catch (e) {}
    try { const sp = root.CalderaIsland && root.CalderaIsland.SPOTS; if (sp) Object.keys(sp).forEach(k => add(sp[k])); } catch (e) {}
    const key = JSON.stringify(spots); if (key !== extKey) { extKey = key; extMemo = { keep: root.PPKeepCells || {}, spots }; candMemo = {}; dayMemo = {}; }
    return extMemo;
  }
  let candMemo = {}, dayMemo = {}, dayKey = '';
  function today(id) {
    const s = st(), C = mp(); if (!s || !C || !TB()) return [];
    const e = ext(), key = seedOf(s) + '|' + s.day; if (key !== dayKey) { dayKey = key; dayMemo = {}; }
    if (dayMemo[id]) return dayMemo[id];
    const cand = candMemo[id] || (candMemo[id] = candidates(C.D, id, e));
    return (dayMemo[id] = daySlots(C.D, id, seedOf(s), s.day, e, TB(), cand));
  }
  const takenMask = (s, id) => { const L = s.vars && s.vars.loot; return L && L.d === s.day && L.m ? (L.m[id] || 0) : 0; };
  // Was gerade zu sehen ist: nicht aufgehoben, Zelle jetzt begehbar, keine Figur darauf oder daneben, keine Handlung der Geschichte dort
  let busySpots = [];
  function visible(id) {
    const s = st(), C = mp(); if (!s || !C) return [];
    const m = C.D.maps[id]; if (!m) return [];
    const mask = takenMask(s, id), B = bytes(m.block), ppl = (C.people || []).filter(p => p.map === id);
    return today(id).filter(sl => {
      if (mask & (1 << sl.i)) return false;
      if (B[sl.y * m.w + sl.x] === 1) return false;
      const px = sl.x * T + 8, py = sl.y * T + 12;
      if (ppl.some(p => Math.abs(p.x - px) < 20 && Math.abs(p.y - py) < 20)) return false;
      if (busySpots.some(b => b.map === id && Math.abs(b.tx - sl.x) <= 1 && Math.abs(b.ty - sl.y) <= 1)) return false;
      return true;
    });
  }
  function names() {
    const P = root.PPSPR || {};
    return { gift: (k) => (P.gifts && P.gifts[k] && P.gifts[k].name) || null, item: (k) => (P.items && P.items[k] && P.items[k].name) || null };
  }
  let poolMemo = null, poolSrc = null;
  function pools() {
    const PC = root.PPCards, names = PC && PC.poolNow && PC.poolNow(); if (!names || !names.length) { try { if (PC && PC.load) PC.load(); } catch (e) {} return null; }
    if (poolSrc !== names) { poolSrc = names; poolMemo = cardPools(names.map(n => PC.card(n)).filter(Boolean).map(c => ({ n: c.n, t: c.t, ar: c.ar })), TB()); }
    return poolMemo;
  }
  function what(id, sl) { const C = mp(); return resolve(sl, tableFor(C.D, id, sl.x, sl.y, TB()), TB(), pools(), names()); }
  function pick(id, i) {
    const s = st(), C = mp(); if (!s || !C) return null;
    const sl = today(id).find(x => x.i === i); if (!sl || (takenMask(s, id) & (1 << i))) return null;
    const L = what(id, sl), lines = LINES[sl.kind] || LINES.coins, line = lines[sl.r % lines.length];
    try { if (typeof sfx === 'function') sfx('pull_sparkle', .4); } catch (e) {}
    try { if (C.say) C.say(LABEL[sl.kind] || 'Something on the ground', line); } catch (e) {}
    mutate((z) => {
      const v = (z.vars = z.vars || {}); if (!v.loot || v.loot.d !== z.day) v.loot = { d: z.day, m: {} };
      v.loot.m[id] = (v.loot.m[id] || 0) | (1 << i);
      if (L.kind === 'coins') z.coins = (z.coins || 0) + L.coins;
      else if (L.kind === 'item') { z.items = z.items || {}; z.items[L.item] = (z.items[L.item] || 0) + 1; }
      else if (L.kind === 'card') { z.owned = z.owned || {}; const o = (z.owned[L.card[0]] = z.owned[L.card[0]] || {}); o[L.card[1]] = (o[L.card[1]] || 0) + 1; z.collection[L.card[0]] = (z.collection[L.card[0]] || 0) + 1; }
    });
    if (L.kind === 'card') { try { if (io && io.revealCards) io.revealCards([[L.card[0], 1, L.card[1]]]); } catch (e) {} }
    sync();
    try { if (typeof refresh === 'function') refresh(); } catch (e) {}
    return L;
  }

  // Die Karten, die gerade Loot zeigen: die aktuelle und ihre Nachbarn (Türen, Ränder, Ausgang), damit beim Betreten schon alles liegt
  function nearMaps(C, id) {
    const m = C.D.maps[id], out = [id]; if (!m) return out;
    for (const d of m.doors || []) if (C.D.maps[d[2]]) out.push(d[2]);
    for (const k of Object.keys(m.exits || {})) if (C.D.maps[m.exits[k]]) out.push(m.exits[k]);
    if (m.out && C.D.maps[m.out[0]]) out.push(m.out[0]);
    return out.filter((x, i) => out.indexOf(x) === i);
  }
  const mine = new Set(Object.keys(ART));
  const applied = {};                               // karte -> Signatur der eingehängten Fundstücke
  let shown = [], lastD = null;
  function sync() {
    const s = st(), C = mp(); if (!s || !C || !C.where || !TB() || IDX.loot_card == null) return false;
    if (C.D !== lastD) { lastD = C.D; for (const k of Object.keys(applied)) delete applied[k]; candMemo = {}; dayMemo = {}; }
    let cur; try { cur = C.where().map; } catch (e) { return false; }
    // Handlungen der Geschichte, die gerade auf der Karte liegen (alle Stellen außer den eigenen): dort bleibt Loot unsichtbar
    busySpots = []; for (const f of root.ppSpotProviders || []) { if (f === provider) continue; try { for (const x of f() || []) if (x && x.tx != null) busySpots.push(x); } catch (e) {} }
    const want = nearMaps(C, cur), isLoot = (o) => mine.has(C.D.names[o[0]]) && o[3] !== 'ev';   // o[3] === 'ev': Objekte der Karten-Ereignisse (map-events.js)
    let changed = false;
    for (const id of Object.keys(applied).concat(want).filter((x, i, a) => a.indexOf(x) === i)) {
      const m = C.D.maps[id]; if (!m || !Array.isArray(m.objs)) continue;
      const vis = want.indexOf(id) >= 0 ? visible(id) : [];
      const objs = vis.map(sl => [IDX[SPRITE[sl.kind] || 'loot_coins'], sl.x * T + 8, sl.y * T + 14]);
      const sig = objs.map(o => o.join(',')).join(';'), have = m.objs.filter(isLoot).map(o => o.join(',')).join(';');
      if (sig === have && (applied[id] || '') === sig) { if (!sig) delete applied[id]; continue; }
      m.objs = m.objs.filter(o => !isLoot(o)).concat(objs);
      if (sig) applied[id] = sig; else delete applied[id];
      if (C.addMap) C.addMap(id, m);                // die Engine baut die Zeilen der Karte neu (auch wenn der Spieler gerade dort steht)
      changed = true;
    }
    const list = []; for (const id of want) for (const sl of visible(id)) list.push({ id: 'loot:' + id + ':' + sl.i + ':' + s.day, label: LABEL[sl.kind] || 'Something on the ground', map: id, tx: sl.x, ty: sl.y, hidden: true, act: () => pick(id, sl.i) });
    const key = list.map(x => x.id).join(',');
    if (key !== shown.map(x => x.id).join(',')) { shown = list; changed = true; try { if (typeof refreshSpots === 'function') refreshSpots(); } catch (e) {} }
    return changed;
  }
  const provider = () => shown;
  (root.ppSpotProviders = root.ppSpotProviders || []).push(provider);
  setInterval(() => { try { sync(); } catch (e) { console.warn('[loot]', e); } }, 300);

  root.PPLoot = {
    today, visible, pick, sync, what,
    // alle Karten mit Loot heute: { karte: [Plätze] } (rechnet jede Karte einmal durch; für Konsole und Tests)
    where() { const C = mp(), o = {}; if (!C) return o; for (const id of Object.keys(C.D.maps)) { const L = today(id); if (L.length) o[id] = L; } return o; },
    candidates(id) { const C = mp(); return C ? (candMemo[id] || (candMemo[id] = candidates(C.D, id, ext()))) : []; },
  };
})(typeof window !== 'undefined' ? window : null);
