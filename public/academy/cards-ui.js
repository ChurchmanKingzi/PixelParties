// Karten im Playtest: Sammlung (je Seltenheit), Deckbau mit den Regeln des Spiels, Booster öffnen, Läden.
// Lädt NACH dem Host-Skript (_tail) und benutzt dessen Namen (S, mutate, esc, sfx, $, DATA, W, showPanel, unlockAudio, toast, updateBar …).
// Zustand:  S.owned = { Kartenname: { common: n, rare: n, … } }   (die Sammlung; jede Kopie hat eine Seltenheit)
//           S.deck  = { name, heroes: [3 Namen], main: { Name: n }, potions: { Name: n } }   (Rowans aktuelles Deck)
//           S.items['Booster Pack'] = Anzahl ungeöffneter Booster; S.flags.shop_open_<laden> = Laden freigeschaltet
// Karten:   cards.json (aus data/cards.json des Spiels, mit Bildposition aus Pixel Academy: art = [Blatt, Spalte, Zeile])
// Regeln:   wie isDeckLegal/getCardMax in public/app-shared.jsx, vereinfacht auf das, was Rowans Sammlung betreffen kann:
//           3 Helden (verschieden), Main Deck genau 60, je Karte höchstens 4 (Fähigkeiten beliebig, Potions 2 über Main + Potion
//           Deck), Potion Deck 0 oder 5–15 und nur Potions, Potions im Main Deck nur mit Nicolas, Potions insgesamt höchstens 15,
//           und nie mehr Kopien, als man besitzt.
(function () {
  'use strict';
  const R = window.PpRarities;
  const ORDER = R ? R.ORDER : ['common', 'uncommon', 'rare', 'prismatic', 'super', 'storm', 'spectral', 'stained', 'umbra'];
  const LABEL = R ? R.LABEL : { common: 'Common' };
  const VALUE = { common: 1, uncommon: 4, rare: 12, prismatic: 30, super: 70, storm: 140, spectral: 280, stained: 520, umbra: 1000 };
  const PACK_PRICE = 45, MARKUP = 1.6, SELL_RATE = 0.5, BOOSTER = 'Booster Pack';
  const NICOLAS = 'Nicolas, the Hidden Alchemist';
  // Läden: die Ware ist dieselbe wie in Pixel Academy (Q.system.SHOPS); freigeschaltet über ein Flag (shop_open_<id>).
  const SHOPS = {
    campus_store: { name: 'The Campus Store', packs: true, singles: 0, buys: 0, note: 'Boosters and sleeves. No singles, and the store does not buy cards.' },
    card_shop: { name: 'The Sleeve & Binder', packs: true, singles: 10, buys: SELL_RATE, note: 'Singles change every day. Dex and Mika buy cards at half their value.' },
  };
  let CDB = null, POOL = null, loading = null;
  const card = (n) => (CDB && CDB[n]) || null;

  // ── Laden der Kartendaten ──
  function load() {
    if (CDB) return Promise.resolve(CDB);
    if (!loading) loading = fetch('cards.json').then(r => r.json()).then(list => {
      CDB = {}; for (const c of list) CDB[c.n] = c;
      POOL = list.filter(c => c.art && c.t !== 'Ascended Hero').map(c => c.n);
      return CDB;
    }).catch(e => { console.warn('cards.json', e); CDB = {}; POOL = []; return CDB; });
    return loading;
  }

  // ── Zustand: beim ersten Gebrauch aus Rowans Startdeck aufbauen ──
  function ensure() {
    if (!S) return;
    const D = DATA.rowan;
    if (!S.owned) {
      S.owned = {};
      const add = (n, k) => { const o = (S.owned[n] = S.owned[n] || {}); o.common = (o.common || 0) + k; };
      for (const h of D.heroes) add(h.name, 1);
      for (const c of D.main) add(c.name, c.n);
      for (const c of D.potions) add(c.name, c.n);
      for (const [n, k] of Object.entries(S.collection || {})) add(n, k);   // was Szenen vorher geschenkt haben
    }
    if (!S.deck) {
      S.deck = { name: D.name, heroes: D.heroes.map(h => h.name), main: {}, potions: {} };
      for (const c of D.main) S.deck.main[c.name] = c.n;
      for (const c of D.potions) S.deck.potions[c.name] = c.n;
    }
  }
  const ownedTotal = (n) => Object.values((S.owned || {})[n] || {}).reduce((a, k) => a + k, 0);
  const bestRarity = (n) => { const o = (S.owned || {})[n] || {}; let b = 'common'; for (const r of ORDER) if (o[r] > 0) b = r; return b; };
  const used = (n) => ((S.deck.main[n] || 0) + (S.deck.potions[n] || 0) + (S.deck.heroes.includes(n) ? 1 : 0));
  const sum = (o) => Object.values(o).reduce((a, k) => a + k, 0);
  const abilitiesOf = (h) => { const c = card(h); if (c) return [c.a1, c.a2].filter(Boolean); const d = DATA.rowan.heroes.find(x => x.name === h); return d ? d.abilities : []; };
  const typeOf = (n) => { const c = card(n); if (c) return c.t; const d = [...DATA.rowan.main, ...DATA.rowan.potions].find(x => x.name === n); return d ? String(d.type || '').replace(/\s*\(.*$/, '') : ''; };
  function maxCopies(n) { const c = card(n), t = typeOf(n); if (c && c.m != null) return c.m; if (t === 'Ability') return Infinity; if (t === 'Potion') return 2; if (t === 'Hero') return 4; return 4; }
  function problems() {
    const d = S.deck, out = [], main = sum(d.main), pot = sum(d.potions);
    if (d.heroes.length !== 3) out.push('Needs exactly 3 Heroes (' + d.heroes.length + '/3).');
    if (main !== 60) out.push('Main deck needs exactly 60 cards (' + main + '/60).');
    if (pot !== 0 && (pot < 5 || pot > 15)) out.push('Potion Deck must have 0 or 5–15 cards (' + pot + ').');
    if (Object.keys(d.potions).some(n => typeOf(n) !== 'Potion')) out.push('The Potion Deck may only contain Potions.');
    const mainPot = Object.entries(d.main).filter(([n]) => typeOf(n) === 'Potion').reduce((a, [, k]) => a + k, 0);
    if (mainPot && !d.heroes.includes(NICOLAS)) out.push('Potions in the main deck need ' + NICOLAS + '.');
    if (mainPot + pot > 15) out.push('At most 15 Potions in main deck and Potion Deck together (' + (mainPot + pot) + ').');
    for (const n of new Set([...Object.keys(d.main), ...Object.keys(d.potions)])) {
      const k = (d.main[n] || 0) + (d.potions[n] || 0);
      if (k > maxCopies(n)) out.push(n + ': at most ' + maxCopies(n) + ' copies (' + k + ').');
      if (used(n) > ownedTotal(n)) out.push(n + ': you own ' + ownedTotal(n) + ', the deck uses ' + used(n) + '.');
    }
    return out;
  }

  // ── Darstellung ──
  const CSS = `
.ppc-tabs{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 8px}.ppc-tabs button.on{border-color:var(--gold);color:var(--gold)}
.ppc-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:6px}
.ppc-card{display:flex;flex-direction:column;align-items:center;gap:2px;padding:3px;font-size:14px;line-height:1.05;text-align:center;box-shadow:none;min-height:96px}
.ppc-card .art{width:76px;height:51px;image-rendering:pixelated;background:#0a0810 no-repeat;border:2px solid #000}
.ppc-card .art.none{background:repeating-conic-gradient(#262038 0% 25%,#1a1626 0% 50%) 0 0/8px 8px}
.ppc-card small{color:var(--dim);font-size:13px}
.ppc-r-common{border-color:var(--edge)}.ppc-r-uncommon{border-color:#7fb069}.ppc-r-rare{border-color:#7fd6e8}.ppc-r-prismatic{border-color:#b48ae0}.ppc-r-super{border-color:#e8c170}
.ppc-r-storm{border-color:#5a8de0;box-shadow:0 0 0 2px #1d2f55}.ppc-r-spectral{border-color:#d8f6ff;box-shadow:0 0 0 2px #7fd6e8}.ppc-r-stained{border-color:#e08a4a;box-shadow:0 0 0 2px #d9576b}.ppc-r-umbra{border-color:#0d0b14;box-shadow:0 0 0 2px #b48ae0}
.ppc-rt{font-family:var(--title);font-size:11px;padding:0 4px;border:2px solid currentColor}
.ppc-rt.common{color:var(--dim)}.ppc-rt.uncommon{color:#7fb069}.ppc-rt.rare{color:#7fd6e8}.ppc-rt.prismatic{color:#b48ae0}.ppc-rt.super{color:#e8c170}.ppc-rt.storm{color:#5a8de0}.ppc-rt.spectral{color:#d8f6ff}.ppc-rt.stained{color:#e08a4a}.ppc-rt.umbra{color:#b48ae0}
.ppc-two{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:12px}@media(max-width:700px){.ppc-two{grid-template-columns:1fr}}
.ppc-row{display:flex;gap:6px;align-items:center;padding:1px 0;font-size:17px}.ppc-row .n{color:var(--gold);min-width:2.2ch;text-align:right}.ppc-row .nm{flex:1;min-width:0;cursor:pointer}
.ppc-row button{padding:0 7px;font-size:15px;box-shadow:none}.ppc-bad{border-left:3px solid var(--red);padding-left:8px;color:#ffb3bd;font-size:16px}.ppc-ok{border-left:3px solid var(--green);padding-left:8px;color:var(--green);font-size:16px}
.ppc-detail{display:flex;gap:10px;align-items:flex-start;border-left:3px solid var(--cyan);padding:6px 8px;margin:8px 0;font-size:16px;color:var(--dim)}.ppc-detail b{color:var(--text);font-weight:400}
.ppc-search{font:inherit;font-size:17px;background:#0a0810;color:var(--text);border:2px solid var(--edge);padding:2px 8px;width:100%;margin:0 0 6px}
.ppc-pack .ppc-card{animation:ppcin .1s steps(1) both}@keyframes ppcin{from{visibility:hidden}to{visibility:visible}}
.ppc-coin{color:var(--gold)}`;
  const st = document.createElement('style'); st.textContent = CSS; document.head.append(st);
  const artDiv = (n) => { const c = card(n), d = document.createElement('div'); d.className = 'art' + (c && c.art ? '' : ' none'); if (c && c.art) d.style.cssText = 'background-image:url("assets/cards' + c.art[0] + '.png");background-position:' + (-c.art[1] * 76) + 'px ' + (-c.art[2] * 51) + 'px'; return d; };
  const rtag = (r) => '<span class="ppc-rt ' + r + '">' + esc(LABEL[r] || r) + '</span>';
  function cardTile(n, sub, rar, onClick) {
    const b = document.createElement('button'); b.className = 'ppc-card ppc-r-' + (rar || 'common'); b.append(artDiv(n));
    const t = document.createElement('div'); t.innerHTML = esc(n) + (sub ? '<br><small>' + sub + '</small>' : ''); b.append(t);
    if (onClick) b.onclick = (e) => { e.stopPropagation(); onClick(n); }; return b;
  }
  function detailHtml(n) {
    const c = card(n), d = [...DATA.rowan.heroes, ...DATA.rowan.main, ...DATA.rowan.potions].find(x => x.name === n);
    const kind = c ? [c.t, c.s, c.l != null ? 'Lv ' + c.l : '', c.s1, c.ar].filter(Boolean).join(' · ') : (d && d.type) || '';
    const text = (d && d.effect) || (c && c.e) || '';
    const own = (S.owned || {})[n] || {};
    const owned = ORDER.filter(r => own[r] > 0).map(r => rtag(r) + ' ×' + own[r]).join(' ');
    return '<b>' + esc(n) + '</b> · ' + esc(kind) + (owned ? '<br>You own: ' + owned : '') + '<br>' + esc(text);
  }
  function showDetail(box, n) { box.innerHTML = ''; box.append(artDiv(n)); const t = document.createElement('div'); t.innerHTML = detailHtml(n); box.append(t); box.hidden = false; }

  // ── Fenster: Deck, Sammlung, Laden ──
  async function open(tab) {
    unlockAudio(); sfx('ui_prompt_open', .35); ensure(); await load();
    const o = $('overlay'); o.hidden = false;
    const draw = (t) => {
      o.innerHTML = '<div><h2>' + ({ deck: 'Your deck', coll: 'Your collection' }[t]) + '</h2><div class="ppc-tabs"><button data-t="deck">Deck</button><button data-t="coll">Collection</button></div><div id="pbody"></div><p><button id="ovok">Close</button></p></div>';
      o.querySelectorAll('[data-t]').forEach(b => { if (b.dataset.t === t) b.classList.add('on'); b.onclick = () => draw(b.dataset.t); });
      $('ovok').onclick = () => { o.hidden = true; o.innerHTML = ''; };
      if (t === 'deck') deckView($('pbody'), () => draw('deck')); else collView($('pbody'), () => draw('coll'));
    };
    draw(tab || 'deck');
  }
  function deckView(body, redraw) {
    const d = S.deck, probs = problems(), main = sum(d.main), pot = sum(d.potions);
    body.innerHTML = '<div class="note">' + esc(d.name) + ' · ' + d.heroes.length + ' Heroes + ' + d.heroes.length * 2 + ' starting Abilities + ' + main + ' main deck + ' + pot + ' Potion Deck</div>'
      + (probs.length ? '<div class="ppc-bad">' + probs.map(esc).join('<br>') + '</div>' : '<div class="ppc-ok">Legal deck.</div>')
      + (Object.values(S.owned).every(o => Object.keys(o).every(r => r === 'common' || !o[r])) ? '<div class="note">Your first deck was the prize for the Wildcard Qualifier: a printed copy of your winning list. Every card in it is a Common.</div>' : '')
      + '<div class="ppc-detail" id="ppcDet" hidden></div><div class="ppc-two"><div id="ppcDeck"></div><div id="ppcPool"></div></div>';
    const det = $('ppcDet'), L = $('ppcDeck'), P = $('ppcPool');
    const change = (fn) => { mutate(s => { fn(s.deck); for (const k of ['main', 'potions']) for (const n of Object.keys(s.deck[k])) if (!s.deck[k][n]) delete s.deck[k][n]; }); sfx('ui_click', .3); redraw(); };
    const row = (n, k, minus, plus) => { const r = document.createElement('div'); r.className = 'ppc-row'; r.innerHTML = '<span class="n">' + k + '</span><span class="nm">' + esc(n) + '</span>'; r.querySelector('.nm').onclick = () => showDetail(det, n); if (minus) { const b = document.createElement('button'); b.textContent = '−'; b.title = 'Take one out'; b.onclick = minus; r.append(b); } if (plus) { const b = document.createElement('button'); b.textContent = '+'; b.title = 'Put one more in'; b.onclick = plus; r.append(b); } return r; };
    const head = (t) => { const h = document.createElement('div'); h.className = 'hh'; h.textContent = t; return h; };
    L.append(head('HEROES (' + d.heroes.length + '/3)'));
    for (const h of d.heroes) { const r = row(h, 1, () => change(x => { x.heroes = x.heroes.filter(y => y !== h); })); r.querySelector('.nm').innerHTML = esc(h) + '<br><small class="note">' + esc(abilitiesOf(h).join(' + ')) + '</small>'; L.append(r); }
    L.append(head('MAIN DECK (' + main + '/60)'));
    for (const [n, k] of Object.entries(d.main).sort()) L.append(row(n, k, () => change(x => { x.main[n]--; }), used(n) < ownedTotal(n) && k < maxCopies(n) ? () => change(x => { x.main[n]++; }) : null));
    L.append(head('POTION DECK (' + pot + ')'));
    if (!pot) { const e = document.createElement('div'); e.className = 'note'; e.textContent = 'Empty. That is allowed.'; L.append(e); }
    for (const [n, k] of Object.entries(d.potions).sort()) L.append(row(n, k, () => change(x => { x.potions[n]--; }), used(n) < ownedTotal(n) && (d.main[n] || 0) + k < maxCopies(n) ? () => change(x => { x.potions[n]++; }) : null));
    // Rechts: was man besitzt und noch nicht (ganz) im Deck hat
    P.append(head('NOT IN THE DECK'));
    const spare = Object.keys(S.owned).filter(n => ownedTotal(n) - used(n) > 0).sort();
    if (!spare.length) { const e = document.createElement('div'); e.className = 'note'; e.textContent = 'Every card you own is in the deck. New cards come from shops, gifts and trades.'; P.append(e); }
    for (const n of spare) {
      const t = typeOf(n), free = ownedTotal(n) - used(n), r = row(n, free, null, null);
      if (t === 'Hero') { if (d.heroes.length < 3 && !d.heroes.includes(n)) { const b = document.createElement('button'); b.textContent = 'Hero'; b.onclick = () => change(x => { x.heroes.push(n); }); r.append(b); } }
      else {
        if (t !== 'Potion' || d.heroes.includes(NICOLAS)) { const b = document.createElement('button'); b.textContent = '+ Main'; b.onclick = () => change(x => { x.main[n] = (x.main[n] || 0) + 1; }); r.append(b); }
        if (t === 'Potion') { const b = document.createElement('button'); b.textContent = '+ Potion'; b.onclick = () => change(x => { x.potions[n] = (x.potions[n] || 0) + 1; }); r.append(b); }
      }
      P.append(r);
    }
  }
  function collView(body, redraw) {
    const boosters = (S.items || {})[BOOSTER] || 0;
    body.innerHTML = '<div class="note">Everything you own, by rarity. <span class="ppc-coin">' + S.coins + ' SC</span></div>'
      + (boosters ? '<p><button id="ppcOpen">Open a Booster Pack (' + boosters + ' unopened)</button></p>' : '')
      + '<input class="ppc-search" id="ppcQ" placeholder="Search your cards" autocomplete="off"><div class="ppc-detail" id="ppcDet" hidden></div><div class="ppc-grid" id="ppcG"></div>';
    if (boosters) $('ppcOpen').onclick = () => openBooster(redraw);
    const det = $('ppcDet'), G = $('ppcG');
    const fill = () => {
      const q = $('ppcQ').value.trim().toLowerCase(); G.innerHTML = '';
      for (const n of Object.keys(S.owned).sort()) {
        if (q && !n.toLowerCase().includes(q)) continue;
        const o = S.owned[n]; for (const r of ORDER) if (o[r] > 0) G.append(cardTile(n, '×' + o[r] + ' · ' + LABEL[r], r, (x) => showDetail(det, x)));
      }
    };
    $('ppcQ').oninput = fill; fill();
  }
  function openBooster(after) {
    if (!((S.items || {})[BOOSTER] > 0) || !POOL || !POOL.length) return;
    // Kampagnen-Booster: Verteilung wie im Shop (rarities.js rollPack), aber exklusiv dürfen auch Commons darin sein —
    // was sonst eine Uncommon wäre, ist mit 50 % Wahrscheinlichkeit eine Common.
    const pack = (R ? R.rollPack(POOL) : POOL.slice(0, 9).map(n => ({ name: n, rarity: 'common' }))).map(c => (c.rarity === 'uncommon' && Math.random() < 0.5 ? { name: c.name, rarity: 'common' } : c));
    mutate(s => { s.items[BOOSTER]--; if (!s.items[BOOSTER]) delete s.items[BOOSTER]; for (const c of pack) { const o = (s.owned[c.name] = s.owned[c.name] || {}); o[c.rarity] = (o[c.rarity] || 0) + 1; s.collection[c.name] = (s.collection[c.name] || 0) + 1; } });
    if (window.ppAcademyBooster) { window.ppAcademyBooster(pack, after); return; }   // im Spiel: Öffnung wie im Shop (game-bridge.js)
    sfx('reveal', .5);
    const o = $('overlay'); o.hidden = false;
    o.innerHTML = '<div><h2>Booster Pack</h2><div class="note">Click a card to turn it over.</div><div class="ppc-grid ppc-pack" id="ppcP"></div><div class="ppc-detail" id="ppcDet" hidden></div><p><button id="ppcAll">Turn them all</button> <button id="ovok">Back to the collection</button></p></div>';
    const P = $('ppcP'), det = $('ppcDet');
    pack.forEach((c) => {
      const b = document.createElement('button'); b.className = 'ppc-card'; b.innerHTML = '<div class="art none"></div><div>?</div>';
      b.onclick = () => { if (b.dataset.up) return showDetail(det, c.name); b.dataset.up = 1; const t = cardTile(c.name, LABEL[c.rarity], c.rarity, (x) => showDetail(det, x)); b.replaceWith(t); sfx(c.rarity === 'common' || c.rarity === 'uncommon' ? 'draw' : 'buff', .4); };
      P.append(b);
    });
    $('ppcAll').onclick = () => P.querySelectorAll('button.ppc-card:not([data-up])').forEach(b => { if (!b.classList.contains('ppc-r-common') && b.textContent === '?') b.click(); });
    $('ovok').onclick = () => open('coll').then(() => { if (after) {} });
  }

  // ── Läden ──
  const shopHere = () => { if (!S) return null; for (const id of Object.keys(SHOPS)) { if (S.location === id) return id; try { if (CMAP && CMAP.A && CMAP.inner(id) === CMAP.A.id) return id; } catch (e) {} } return null; };
  const shopOpen = (id) => !!S.flags['shop_open_' + id];
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function singles(id) {
    const s = SHOPS[id]; if (!s.singles || !POOL) return [];
    const r = rng(S.day * 7919 + id.length * 31), tiers = ['uncommon', 'uncommon', 'rare', 'rare', 'rare', 'prismatic', 'prismatic', 'super', 'storm', 'uncommon'];
    const sold = (S.shopSold || {})[id + '|' + S.day] || [];
    return tiers.slice(0, s.singles).map((rar, i) => ({ i, name: POOL[Math.floor(r() * POOL.length)], rarity: rar, price: Math.max(1, Math.round(VALUE[rar] * MARKUP)), sold: sold.includes(i) }));
  }
  async function shop(id) {
    unlockAudio(); sfx('ui_prompt_open', .35); ensure(); await load();
    const s = SHOPS[id], o = $('overlay'); o.hidden = false;
    const draw = () => {
      o.innerHTML = '<div><h2>' + esc(s.name) + '</h2><div class="note">' + esc(s.note) + ' · You have <span class="ppc-coin">' + S.coins + ' SC</span></div>'
        + (s.packs ? '<div class="hh">BOOSTERS</div><p><button id="ppcBuy">Buy a Booster Pack — ' + PACK_PRICE + ' SC</button></p>' : '')
        + (s.singles ? '<div class="hh">SINGLES TODAY</div><div class="ppc-grid" id="ppcS"></div>' : '')
        + (s.buys ? '<div class="hh">SELL</div><div class="note">Only copies your deck does not use. They pay ' + Math.round(s.buys * 100) + ' % of a card\'s value.</div><div id="ppcSell"></div>' : '')
        + '<div class="ppc-detail" id="ppcDet" hidden></div><p><button id="ovok">Leave the shop</button></p></div>';
      $('ovok').onclick = () => { o.hidden = true; o.innerHTML = ''; };
      const det = $('ppcDet');
      if (s.packs) { const b = $('ppcBuy'); b.disabled = S.coins < PACK_PRICE; b.onclick = () => { mutate(x => { x.coins -= PACK_PRICE; x.items[BOOSTER] = (x.items[BOOSTER] || 0) + 1; }); draw(); }; }
      if (s.singles) for (const c of singles(id)) {
        const t = cardTile(c.name, c.sold ? 'sold' : LABEL[c.rarity] + ' · ' + c.price + ' SC', c.rarity, (n) => showDetail(det, n));
        if (!c.sold) { const b = document.createElement('button'); b.textContent = 'Buy'; b.disabled = S.coins < c.price; b.onclick = (e) => { e.stopPropagation(); mutate(x => { x.coins -= c.price; const ow = (x.owned[c.name] = x.owned[c.name] || {}); ow[c.rarity] = (ow[c.rarity] || 0) + 1; x.collection[c.name] = (x.collection[c.name] || 0) + 1; x.shopSold = x.shopSold || {}; (x.shopSold[id + '|' + x.day] = x.shopSold[id + '|' + x.day] || []).push(c.i); }); sfx('shop_purchase', .5); draw(); }; t.append(b); }
        $('ppcS').append(t);
      }
      if (s.buys) {
        const box = $('ppcSell');
        for (const n of Object.keys(S.owned).sort()) for (const r of ORDER) {
          const k = (S.owned[n] || {})[r] || 0, free = ownedTotal(n) - used(n); if (!k || free <= 0) continue;
          const price = Math.max(1, Math.floor(VALUE[r] * s.buys)), row = document.createElement('div'); row.className = 'ppc-row';
          row.innerHTML = '<span class="n">' + Math.min(k, free) + '</span><span class="nm">' + esc(n) + ' ' + rtag(r) + '</span>';
          row.querySelector('.nm').onclick = () => showDetail(det, n);
          const b = document.createElement('button'); b.textContent = 'Sell for ' + price + ' SC'; b.onclick = () => { mutate(x => { x.owned[n][r]--; if (!x.owned[n][r]) delete x.owned[n][r]; if (!Object.keys(x.owned[n]).length) delete x.owned[n]; x.coins += price; x.collection[n] = Math.max(0, (x.collection[n] || 0) - 1); }); draw(); };
          row.append(b); box.append(row);
        }
      }
    };
    draw();
  }

  // ── Anbindung an den Host ──
  window.deckPanel = (coll) => { open(coll ? 'coll' : 'deck'); };
  $('bDeck').onclick = () => open('deck');
  // Kartenbild in der Einblendung: im Spiel das echte Kartenbild (cardImageUrl des Hauptspiels); fehlt es oder lädt es nicht,
  // das Motiv aus dem Atlas, ganzzahlig doppelt groß auf einer Leinwand (ohne Glättung), sonst ein Kartenrücken-Muster.
  const artCanvas = (n, k) => {
    const c = card(n), cv = document.createElement('canvas'); cv.width = 76 * k; cv.height = 51 * k;
    cv.style.cssText = 'width:' + (76 * k) + 'px;height:' + (51 * k) + 'px;flex:0 0 auto;border:3px solid var(--edge);image-rendering:pixelated;background:var(--bg)';
    if (c && c.art) { const im = new Image(); im.onload = () => { const g = cv.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(im, c.art[1] * 76, c.art[2] * 51, 76, 51, 0, 0, 76 * k, 51 * k); }; im.src = 'assets/cards' + c.art[0] + '.png'; }
    else { const g = cv.getContext('2d'); for (let y = 0; y < 51 * k; y += 4) for (let x = 0; x < 76 * k; x += 4) { g.fillStyle = ((x + y) / 4) % 2 ? '#291f3d' : '#1a1a2e'; g.fillRect(x, y, 4, 4); } }
    return cv;
  };
  io.revealCards = async (list) => { ensure(); await load(); for (const [n, k, r] of list) {
    const t = toast('up', 'Card received', esc(n) + (r && r !== 'common' ? ' · ' + esc(LABEL[r] || r) : '') + (k > 1 ? ' ×' + k : ''));
    let url = null; try { if (window.parent && window.parent !== window && window.parent.cardImageUrl) url = window.parent.cardImageUrl(n); } catch (e) {}
    const fallback = () => artCanvas(n, 2);
    if (url) { const im = new Image(); im.alt = ''; im.style.cssText = 'height:128px;width:auto;flex:0 0 auto;border:3px solid var(--edge);image-rendering:pixelated'; im.onerror = () => { im.replaceWith(fallback()); }; im.src = url; t.prepend(im); }
    else t.prepend(fallback());
    setTimeout(() => t.remove(), 7000);
  } };
  // Läden: die Theke im Laden ist eine anklickbare Stelle auf der Karte (statt eines Knopfes unter der Textbox)
  const SHOP_COUNTER = { campus_store: [5, 7], card_shop: [3, 16] };
  (window.ppSpotProviders = window.ppSpotProviders || []).push(() => {
    const out = [];
    for (const id of Object.keys(SHOPS)) {
      let room = null; try { room = CMAP && CMAP.inner ? CMAP.inner(id) : null; } catch (e) {}
      const at = SHOP_COUNTER[id]; if (!room || !at) continue;
      out.push({ id: 'shop:' + id + (shopOpen(id) ? '' : ':closed'), label: shopOpen(id) ? 'Browse ' + SHOPS[id].name : SHOPS[id].name + ' (closed to you)', map: room, tx: at[0], ty: at[1],
        act: () => { if (shopOpen(id)) shop(id); else showPanel(SHOPS[id].name, '<p>Closed to you for now.</p>'); } });
    }
    return out;
  });
  // Testhilfe im Flags-Fenster: Läden freischalten, Booster dazulegen
  const baseDebug = $('bDebug').onclick;
  $('bDebug').onclick = () => {
    baseDebug(); const p = $('pbody'); if (!p) return;
    const b = document.createElement('p'); b.innerHTML = '<button id="ppcT1">Test: unlock both shops</button> <button id="ppcT2">Test: +1 Booster Pack</button> <button id="ppcT3">Test: +100 SC</button>';
    p.append(b);
    $('ppcT1').onclick = () => { mutate(s => { for (const id of Object.keys(SHOPS)) s.flags['shop_open_' + id] = true; }); refresh(); };
    $('ppcT2').onclick = () => { mutate(s => { s.items[BOOSTER] = (s.items[BOOSTER] || 0) + 1; }); };
    $('ppcT3').onclick = () => { mutate(s => { s.coins += 100; }); };
  };
  // Läden als Orte bekannt machen, Zustand früh anlegen
  for (const id of Object.keys(SHOPS)) if (W.locations[id]) Object.assign(W.locations[id], { shop: id });
  const t0 = setInterval(() => { if (S) { ensure(); save(); clearInterval(t0); } }, 200);
  load();
  window.PPCards = { ensure, problems, open, shop, openBooster, load, SHOPS };
})();
