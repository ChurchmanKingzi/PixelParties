// ═══ GESCHLOSSENES MODUL: Buddy Decks (Campus Store) ═══
// Spielgestalter 10.12.2026: Der Campus Store verkauft die Decks ALLER Figuren mit Deck. Ein Deck erscheint, sobald Rowan bei der Figur
// 25 Zuneigung hat, kostet 100 SC und ist nur einmal zu haben. Verkauft wird es aus einem langen Regal im Gang des Ladens, das sich
// sichtbar füllt: verfügbares Deck = kleine Deckbox, verkauftes = Schildchen mit rotem X, noch nicht freigeschaltet = leerer Platz
// (nur das Preisschild an der Kante). Ein Klick irgendwo aufs Regal öffnet das Kaufmenü mit allen verfügbaren Decks, sonst sagt
// die Textbox „Nothing to buy yet.“ bzw. „All sold out.“
//
// Schnittstelle (andere Dateien lesen nur diese):
//   STORY.buddy.list()        → [{ id, deck, cover }] alle Buddy Decks (sobald geladen; vorher [])
//   STORY.buddy.slots(s)      → je Regalplatz { id, state: 'stock' | 'sold' | 'empty' } (Plätze in der Reihenfolge der Freischaltung)
//   STORY.buddy.stock(s)      → ids, die gerade zu kaufen sind
//   STORY.buddy.sold(s, id)   → true, wenn Rowan das Deck schon gekauft hat
//   STORY.buddy.open()        → Kaufmenü öffnen (bzw. den Satz der Textbox)
// Spielstand (nur hier geschrieben): S.buddy = { on: [ids in der Reihenfolge der Freischaltung], sold: { id: Tag } }.
// Daten: public/campaign/decks/academy-buddies.json (tools/decks.py, aus cast.CAST und den Deckdateien academy_<id>.txt);
//        beim Kauf die Deckdatei der Figur. Im Playtest ohne Spielserver fehlen beide: das Regal bleibt leer.
// Gekauft: alle Karten des Decks als Common in die Sammlung (S.owned, S.collection) und das Deck als fertige Liste in S.decks
// (Deck-Builder des Spiels, game-bridge.js); gespielt wird es erst, wenn Rowan es dort auswählt.
// Karte: Das Regal steht im Gang rechts im Campus Store (Kartengenerator tools/mapgen/rooms.py, Zweig b_store: SHELF_TX/SHELF_TY hier
// müssen dort zu BUDDY_SHELF passen). Es ist ein Laufzeit-Sprite (Leinwand, wie die Stempel-Häuschen in 96-travel.js), das bei
// jeder Änderung neu gezeichnet wird; Pixelart in Kartenpixeln, Farben aus der Palette (data/palette.json).
(function () {
  'use strict';
  if (typeof window === 'undefined' || typeof STORY === 'undefined' || STORY.buddy) return;
  const PRICE = 100, NEED = 25, STORE = 'campus_store', STORE_NAME = 'The Campus Store';
  const SHELF_TX = 18, SHELF_TY = 3, SHELF_CELLS = 12;          // linke Fußzelle, Fußzeile, Breite in Zellen (= BUDDY_SHELF in rooms.py)
  const PER = 31, PITCH = 6, W = SHELF_CELLS * 16;               // Plätze je Brett, Abstand der Plätze, Breite in Kartenpixeln
  let LIST = [], loading = null;

  // ── Daten ──
  const load = () => loading || (loading = (async () => {
    try { const r = await fetch('/campaign/decks/academy-buddies.json', { cache: 'no-store' }); if (r.ok) { const j = await r.json(); if (Array.isArray(j)) LIST = j.filter(e => e && e.id); } } catch (e) {}
    redraw();
  })());
  const parseDeck = (t) => { const d = { name: '', cover: '', heroes: [], main: {}, potions: {} }; let sec = '';
    for (const l0 of String(t).split(/\r?\n/)) { const l = l0.trim(); if (!l) continue;
      if (/^Name:/.test(l)) { d.name = l.slice(5).trim(); continue; }
      if (/^Cover:/.test(l)) { d.cover = l.slice(6).trim(); continue; }
      if (/^==/.test(l)) { sec = /HEROES/.test(l) ? 'h' : /MAIN/.test(l) ? 'm' : /POTION/.test(l) ? 'p' : ''; continue; }
      const m = /^(\d+)x\s+(.+)$/.exec(l);
      if (sec === 'h') d.heroes.push(l); else if (m && sec === 'm') d.main[m[2]] = (d.main[m[2]] || 0) + Number(m[1]); else if (m && sec === 'p') d.potions[m[2]] = (d.potions[m[2]] || 0) + Number(m[1]); }
    return d; };
  const DECKS = {};
  const deckOf = async (id) => {
    if (DECKS[id]) return DECKS[id];
    try { const r = await fetch('/campaign/decks/academy_' + id + '.txt', { cache: 'no-store' }); if (!r.ok) return null;
      const d = parseDeck(await r.text()); if (d.heroes.length !== 3) return null; return (DECKS[id] = d); } catch (e) { return null; }
  };
  const sum = (o) => Object.values(o || {}).reduce((a, b) => a + b, 0);
  // Startfähigkeiten der Heroes (je zwei, aus cards.json): gehören zum Deck (3 Heroes + 6 Abilities + 60 Main Deck = mindestens 69 Karten)
  // und kommen beim Kauf mit in die Sammlung. Heroes im Menü nur mit Vornamen (ohne Titel), damit jede Zeile einzeilig bleibt.
  const abilitiesOf = (d) => { const out = []; for (const h of d.heroes) { const c = window.PPCards && window.PPCards.card ? window.PPCards.card(h) : null; if (c) { if (c.a1) out.push(c.a1); if (c.a2) out.push(c.a2); } } return out; };
  const countOf = (d) => d.heroes.length + abilitiesOf(d).length + sum(d.main) + sum(d.potions);
  // Name ohne Titel: dieselbe Regel wie beim Namen der CPU-Gegner im Duell (heroDisplayName, public/app-shared.jsx; die Academy läuft im
  // iframe des Spiels und nimmt dessen Funktion). Ohne Spielseite (Playtest) dieselben Syntax-Regeln: vor dem Komma, vor „ the “, sonst das letzte Wort.
  const firstName = (h) => {
    try { const f = window.heroDisplayName || (window.parent && window.parent !== window && window.parent.heroDisplayName); if (typeof f === 'function') { const v = f(String(h)); if (v) return v; } } catch (e) {}
    const n = String(h).trim(); if (n === 'Mary Crestmas') return n;
    const c = n.indexOf(','); if (c > 0) return n.slice(0, c).trim();
    const t = /^(.+?)\s+the\s+/i.exec(n); if (t) return t[1].trim();
    const p = n.split(/\s+/); return p.length > 1 ? p[p.length - 1] : n;
  };

  // ── Zustand ──
  const st = (s) => (s && s.buddy && Array.isArray(s.buddy.on)) ? s.buddy : { on: [], sold: {} };
  const affOf = (id) => { try { return typeof affection === 'function' ? affection(id) : 0; } catch (e) { return 0; } };   // _tail.html
  const metOf = (id) => { try { return typeof met === 'function' ? met(id) : true; } catch (e) { return true; } };
  // Neu freigeschaltet (25 Zuneigung, schon kennengelernt): hinten an die Reihe, damit das Regal von links nach rechts voll wird
  const unlockNew = () => {
    if (typeof S === 'undefined' || !S || !LIST.length) return false;
    const b = st(S), fresh = LIST.filter(e => b.on.indexOf(e.id) < 0 && metOf(e.id) && affOf(e.id) >= NEED).map(e => e.id);
    if (!fresh.length) return false;
    mutate(s => { const x = s.buddy && Array.isArray(s.buddy.on) ? s.buddy : (s.buddy = { on: [], sold: {} }); if (!x.sold) x.sold = {}; for (const id of fresh) if (x.on.indexOf(id) < 0) x.on.push(id); });
    return true;
  };
  const sold = (s, id) => !!(st(s).sold || {})[id];
  const stock = (s) => st(s).on.filter(id => !sold(s, id) && LIST.some(e => e.id === id));
  const slots = (s) => { const b = st(s), out = b.on.filter(id => LIST.some(e => e.id === id)).map(id => ({ id, state: sold(s, id) ? 'sold' : 'stock' }));
    while (out.length < LIST.length) out.push({ id: null, state: 'empty' }); return out; };
  const shopOpen = () => { try { return window.PPCards && window.PPCards.shopOpen ? window.PPCards.shopOpen(STORE) : true; } catch (e) { return true; } };

  // ── Das Regal als Sprite (Kartenpixel) ──
  // Farben (Palette): Holz hell/mittel/dunkel, Rückwand, Umriss, Schild, Gold; Deckboxen je Figur ein fester Farbton (hell, Grund, Seite)
  const C = { k: '#12101f', h: '#b29466', w: '#886c44', d: '#6b4a2a', b: '#3a2412', B: '#27180c', g: '#fbc86a', p: '#f7e0b5', l: '#ebdcc1', x: '#e92f38', X: '#9d342f' };
  const BOX = [['#ec7f79', '#e94e53', '#9d342f'], ['#f4ae64', '#f29a3e', '#be680e'], ['#ffd066', '#fbc86a', '#c68206'], ['#92d3a9', '#5bbd7e', '#29663f'],
    ['#91e6e6', '#07aec5', '#1788bd'], ['#89abdc', '#6d9bf8', '#2f539d'], ['#d6bbf1', '#ac87de', '#58238c'], ['#f8b4c8', '#f174ab', '#a60f39'],
    ['#d2d2db', '#a5b0c0', '#59606e'], ['#fff8e8', '#ebdcc1', '#b29466']];
  // Nacht (dunkler Raum): Farbe für Farbe wie die Nachtblätter (96-travel.js NIGHT), auf die Palette gerastet
  const NIGHT = { '#12101f': '#170b28', '#b29466': '#535353', '#886c44': '#3e3e51', '#6b4a2a': '#282834', '#3a2412': '#12101f', '#27180c': '#12101f',
    '#fbc86a': '#686868', '#f7e0b5': '#7e7d9b', '#ebdcc1': '#7e7d9b', '#e92f38': '#291f3d', '#9d342f': '#19062d' };
  const nightOf = (h) => NIGHT[h] || (BOX.some(t => t[0] === h) ? '#59606e' : BOX.some(t => t[1] === h) ? '#3e3e51' : '#282834');
  const hash = (id) => { let a = 7; for (const ch of String(id)) a = (a * 31 + ch.charCodeAt(0)) >>> 0; return a; };
  // Schrift für das Schild: 3 × 5 Pixel je Buchstabe
  const FONT = { B: ['110', '101', '110', '101', '110'], U: ['101', '101', '101', '101', '111'], D: ['110', '101', '101', '101', '110'], Y: ['101', '101', '010', '010', '010'],
    E: ['111', '100', '110', '100', '111'], C: ['011', '100', '100', '100', '011'], K: ['101', '101', '110', '101', '101'], S: ['011', '100', '010', '001', '110'] };
  const TITLE = 'BUDDY DECKS';
  const tiers = () => Math.max(4, Math.ceil(Math.max(1, LIST.length) / PER));
  const heightOf = () => 9 + tiers() * 9 + 2;
  const canvases = { day: null, night: null };
  function paint(c, night) {
    const H = heightOf(); if (c.height !== H) c.height = H;
    const g = c.getContext('2d'); g.clearRect(0, 0, W, H);
    const f = (x, y, w, h, col) => { g.fillStyle = night ? nightOf(col) : col; g.fillRect(x, y, w, h); };
    // Korpus: Umriss, Seitenwangen, Kopfbrett, Rückwand, Sockel
    f(0, 0, W, H, C.k);
    f(1, 1, W - 2, 7, C.w); f(1, 1, W - 2, 1, C.h); f(1, 8, W - 2, 1, C.d);
    f(1, 9, 2, H - 11, C.w); f(W - 3, 9, 2, H - 11, C.d); f(1, 9, 1, H - 11, C.h);
    f(3, 9, W - 6, H - 11, C.b);
    f(1, H - 2, W - 2, 1, C.d);
    // Schild „BUDDY DECKS“ in der Mitte des Kopfbretts: dunkle Tafel, goldene Buchstaben
    const tw = TITLE.length * 4 - 1, px0 = Math.floor((W - tw) / 2);
    f(px0 - 2, 1, tw + 4, 7, C.k); f(px0 - 1, 2, tw + 2, 5, C.B);
    [...TITLE].forEach((ch, i) => { const gl = FONT[ch]; if (!gl) return; gl.forEach((row, y) => { for (let x = 0; x < 3; x++) if (row[x] === '1') f(px0 + i * 4 + x, 2 + y, 1, 1, C.g); }); });
    // Bretter mit Preisschildchen je Platz, darauf Deckboxen oder Schildchen
    const S0 = typeof S !== 'undefined' ? S : null, sl = slots(S0);
    for (let t = 0; t < tiers(); t++) {
      const y0 = 9 + t * 9;                                      // Innenraum y0 … y0+6, Brett y0+7 (Kante hell) und y0+8
      f(3, y0, W - 6, 1, C.B);                                   // Schatten unter dem Brett darüber
      f(3, y0 + 7, W - 6, 1, C.h); f(3, y0 + 8, W - 6, 1, C.d);
      for (let i = 0; i < PER; i++) {
        const k = t * PER + i, x = 3 + i * PITCH; if (k >= sl.length) continue;
        f(x + 2, y0 + 8, 1, 1, C.p);                             // Preisschildchen an der Brettkante: jeder Platz bleibt als Platz erkennbar
        const e = sl[k];
        if (e.state === 'stock') {
          const [L, M, D] = BOX[hash(e.id) % BOX.length];
          f(x, y0 + 1, 4, 1, L); f(x, y0 + 2, 4, 4, M); f(x, y0 + 3, 4, 1, C.l); f(x + 4, y0 + 1, 1, 6, D); f(x, y0 + 6, 4, 1, D);
        } else if (e.state === 'sold') {
          f(x, y0 + 1, 5, 6, C.B); f(x, y0 + 1, 5, 1, C.k);      // gekauft: die Deckbox ist weg, übrig bleibt die dunkle Lücke im Regal
        }
      }
    }
  }
  const mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = heightOf(); c.setAttribute('data-pp-px', 'aus'); return c; };
  let sig = '';
  function redraw() {
    if (!canvases.day) return;
    const s = typeof S !== 'undefined' ? S : null, k = LIST.length + '|' + slots(s).map(e => e.state[0]).join('');
    if (k === sig) return; sig = k;
    const h0 = canvases.day.height;
    paint(canvases.day, false); paint(canvases.night, true);
    canvases.day.ppVer = (canvases.day.ppVer || 0) + 1;   // engine.js darkCv: die abgedunkelte Fassung (Raum ohne Licht) neu rechnen
    if (canvases.day.height !== h0) fixMeta();
  }
  let D0 = null, IDX = -1;
  const fixMeta = () => { if (!D0 || IDX < 0) return; const h = canvases.day.height;
    D0.ometa[IDX][3] = h; if (D0.ometaP && D0.ometaP[4] && D0.ometaP[4][IDX]) D0.ometaP[4][IDX][3] = h; };
  const storeMap = (D) => { for (const [id, m] of Object.entries((D && D.maps) || {})) if (m && m.inside && m.name === STORE_NAME) return id; return null; };
  // Weltdaten (einmal, vor dem Start der Engine): Sprite buddy_shelf, Objekt im Gang, Fußzellen gesperrt
  (window.ppWorldPatches = window.ppWorldPatches || []).push((D) => {
    const id = storeMap(D), m = id && D.maps[id];
    if (!m || !D.names || !D.ometa || D.__buddyShelf || !Array.isArray(m.objs) || m.w < SHELF_TX + SHELF_CELLS) return D; D.__buddyShelf = true;
    canvases.day = mk(); canvases.night = mk(); sig = ''; redraw();
    IDX = D.names.length; D0 = D; D.names.push('buddy_shelf');
    const H = canvases.day.height;
    D.ometa.push([0, 0, W, H, SHELF_CELLS, 1, 0, 0, W >> 1, null, null, canvases.day]);
    if (D.ometaP && D.ometaP[4]) D.ometaP[4][IDX] = [0, 0, W, H, SHELF_CELLS, 1, 0, 0, W >> 1, null, null, canvases.night];
    m.objs.push([IDX, SHELF_TX * 16 + (W >> 1), SHELF_TY * 16 + 16]);
    const str = typeof m.block === 'string', B = str ? Uint8Array.from(atob(m.block), (ch) => ch.charCodeAt(0)) : Uint8Array.from(m.block);
    for (let x = SHELF_TX; x < SHELF_TX + SHELF_CELLS; x++) B[SHELF_TY * m.w + x] = 1;
    if (str) { let t = ''; for (let k = 0; k < B.length; k++) t += String.fromCharCode(B[k]); m.block = btoa(t); } else m.block = B;
    return D;
  });
  // Neues freigeschaltet oder verkauft: neu zeichnen (die Engine malt die Leinwand in jedem Bild, das Regal ändert sich sofort)
  setInterval(() => { try { unlockNew(); redraw(); } catch (e) {} }, 1000);

  // ── Kaufmenü ──
  const say = (t) => { try { if (typeof CMAP !== 'undefined' && CMAP && CMAP.say) CMAP.say('Buddy Decks', t, true); } catch (e) {} };
  const nameOf = (id) => { try { return typeof castName === 'function' ? castName(id) : id; } catch (e) { return id; } };
  const boxPic = (id) => {   // die Deckbox des Regals, ganzzahlig vergrößert (Pixelart)
    const c = document.createElement('canvas'); c.width = 5; c.height = 6; c.setAttribute('data-pp-px', 'aus');
    c.style.cssText = 'width:30px;height:36px;image-rendering:pixelated;flex:0 0 auto';
    const g = c.getContext('2d'), [L, M, D] = BOX[hash(id) % BOX.length], f = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
    f(0, 0, 4, 1, L); f(0, 1, 4, 4, M); f(0, 2, 4, 1, C.l); f(4, 0, 1, 6, D); f(0, 5, 4, 1, D);
    return c;
  };
  async function buy(id) {
    if (typeof S === 'undefined' || !S || sold(S, id) || stock(S).indexOf(id) < 0 || S.coins < PRICE) return false;
    const d = await deckOf(id); if (!d) { say('The box is empty. Somebody packed the cards somewhere else.'); return false; }
    try { if (window.PPCards && window.PPCards.load) await window.PPCards.load(); } catch (e2) {}
    const abil = abilitiesOf(d);
    if (sold(S, id) || S.coins < PRICE) return false;
    const e = LIST.find(x => x.id === id) || {};
    mutate(s => {
      s.coins -= PRICE;
      const x = s.buddy && Array.isArray(s.buddy.on) ? s.buddy : (s.buddy = { on: [], sold: {} }); if (!x.sold) x.sold = {}; x.sold[id] = s.day;
      s.owned = s.owned || {}; s.collection = s.collection || {};
      const add = (n, k) => { const o = (s.owned[n] = s.owned[n] || {}); o.common = (o.common || 0) + k; s.collection[n] = (s.collection[n] || 0) + k; };
      for (const h of d.heroes) add(h, 1);
      for (const a of abil) add(a, 1);
      for (const [n, k] of Object.entries(d.main)) add(n, k);
      for (const [n, k] of Object.entries(d.potions)) add(n, k);
      if (!Array.isArray(s.decks)) s.decks = [];
      const deck = { id: 'buddy_' + id, name: String(d.name || e.deck || 'Buddy Deck').slice(0, 40), heroes: d.heroes.slice(0, 3), main: Object.assign({}, d.main), potions: Object.assign({}, d.potions) };
      if (d.cover) deck.cover = d.cover;
      if (!s.decks.some(x => x.id === deck.id)) s.decks.push(deck);
    });
    try { sfx('shop_purchase', .5); } catch (e2) {}
    try { if (typeof toast === 'function') toast('deck', 'Buddy Deck: ' + esc(d.name || e.deck || ''), esc(nameOf(id)) + '’s deck, ' + countOf(d) + ' cards. It waits in your decks.'); } catch (e2) {}
    redraw();
    return true;
  }
  // Menü (shop-ui.js): die Deckboxen stehen als Ware im Regal; ein Klick auf die Box wählt sie, ein zweiter Klick kauft (100 SC)
  async function open() {
    try { if (typeof unlockAudio === 'function') unlockAudio(); } catch (e) {}
    await load(); unlockNew(); redraw();
    if (!shopOpen()) { say('Nothing to buy yet.'); return; }
    if (!stock(S).length) { say(st(S).on.length ? 'All sold out.' : 'Nothing to buy yet.'); return; }   // nichts freigeschaltet / alles Freigeschaltete gekauft
    try { sfx('ui_prompt_open', .35); } catch (e) {}
    try { if (window.PPCards && window.PPCards.load) await window.PPCards.load(); } catch (e) {}
    const U = window.PPShopUI; let armed = null;
    const ids0 = stock(S).concat(st(S).on.filter(id => sold(S, id) && LIST.some(e => e.id === id))), decks = {};
    await Promise.all(ids0.map(async id => { decks[id] = await deckOf(id); }));
    const bigBox = (id, owned) => {   // Gesicht der Figur über ihrer Deckbox, beides ganzzahlig vergrößert
      const w = document.createElement('span'); w.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:6px';
      try { const fc = window.PPGifts && window.PPGifts.face ? window.PPGifts.face(id) : null; if (fc) { fc.style.cssText = 'width:48px;height:48px;image-rendering:pixelated;box-shadow:0 0 0 2px #886c44'; w.append(fc); } } catch (e) {}
      const c = boxPic(id); c.style.width = '50px'; c.style.height = '60px'; if (owned) c.style.filter = 'grayscale(1) brightness(.7)'; w.append(c); return w;
    };
    U.open({ cls: 'sx-buddy', title: 'Buddy Decks', sub: 'The decks your friends play, boxed and ready. One of each, ' + PRICE + ' SC. Click a box to pick it, click again to buy.', accent: ['#29663f', '#f7e0b5'],
      render: (ctl, body) => {
        const list = stock(S), mine = st(S).on.filter(id => sold(S, id) && LIST.some(e => e.id === id));
        const mkItem = (id, own) => { const d = decks[id], e = LIST.find(x => x.id === id) || {}, isArmed = armed === id && !own;
          return U.item({ name: (d && d.name) || e.deck || id, sub: esc(nameOf(id)) + '’s deck' + (d ? '<br>' + countOf(d) + ' cards' : ''), cls: isArmed ? 'armed' : '',
            price: isArmed ? null : PRICE, note: isArmed ? 'CLICK AGAIN TO BUY' : null, state: own ? 'owned' : !d ? 'sold' : S.coins < PRICE ? 'poor' : 'ok', stamp: own ? 'IN YOUR DECKS' : 'EMPTY BOX', art: bigBox(id, own),
            tip: () => U.html('div', '', '<b>' + esc((d && d.name) || e.deck || id) + '</b> · ' + esc(nameOf(id)) + '’s deck' + (d ? '<br>' + esc(d.heroes.map(firstName).join(', ')) + '<br>' + countOf(d) + ' cards' : '')),
            onClick: async () => {
              if (S.coins < PRICE) { ctl.msg('A deck costs ' + PRICE + ' SC. You have ' + S.coins + '.', 'bad'); sfx('ui_cancel', .3); return; }
              if (armed !== id) { armed = id; sfx('ui_click', .3); ctl.msg('Click ' + (d ? d.name : 'the box') + ' again to buy it for ' + PRICE + ' SC.', ''); ctl.draw(); return; }
              armed = null; if (await buy(id)) { ctl.msg((d ? d.name : 'The deck') + ' is yours. Find it in your decks.', 'good'); if (!stock(S).length) { ctl.close(); say('All sold out.'); return; } } ctl.draw(); } }); };
        body.append(U.shelf('ON THE SHELF', list.map(id => mkItem(id, false)), {}));
        if (mine.length) body.append(U.shelf('ALREADY YOURS', mine.map(id => mkItem(id, true)), {}));
      } });
  }
  // Anklickbar: das ganze Regal (eine breite Stelle, engine.js setSpots px/wpx/hpx)
  (window.ppSpotProviders = window.ppSpotProviders || []).push(() => {
    let room = null; try { room = CMAP && CMAP.inner ? CMAP.inner(STORE) : null; } catch (e) {}
    if (!room || IDX < 0) return [];
    return [{ id: 'buddy:shelf', label: 'Buddy Decks', map: room, tx: SHELF_TX + (SHELF_CELLS >> 1), ty: SHELF_TY, px: SHELF_TX * 16 + (W >> 1), wpx: W, hpx: heightOf(), act: () => open() }];
  });
  // Testhilfe im Flags-Fenster
  try {
    const base = $('bDebug').onclick;
    $('bDebug').onclick = () => { base(); const p = $('pbody'); if (!p) return; const b = document.createElement('p');
      b.innerHTML = '<button id="ppbT1">Test: unlock 10 Buddy Decks</button> <button id="ppbT2">Test: unlock all Buddy Decks</button>'; p.append(b);
      const un = (n) => { load().then(() => { mutate(s => { const x = s.buddy && Array.isArray(s.buddy.on) ? s.buddy : (s.buddy = { on: [], sold: {} }); if (!x.sold) x.sold = {}; for (const e of LIST) { if (n <= 0) break; if (x.on.indexOf(e.id) < 0) { x.on.push(e.id); n--; } } }); redraw(); }); };
      $('ppbT1').onclick = () => un(10); $('ppbT2').onclick = () => un(1e9); };
  } catch (e) {}
  load();
  STORY.buddy = { list: () => LIST.slice(), slots, stock, sold, open, buy };
})();
