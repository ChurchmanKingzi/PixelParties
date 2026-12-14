// Kleine Funde in den Wohnhäusern: in jedem Haus liegen zwei bis vier Kleinigkeiten versteckt (Truhe, Schublade, unterm Bett,
// zwischen Büchern, hinterm Blumentopf, in der Sofaritze, im Küchenschrank, in Manteltaschen, hinter Fass und Korb).
// WO sie liegen, legt der Kartengenerator fest (tools/mapgen/rooms.py, Room.hideouts): world.json › maps[<Raum>].finds =
// [[x, y, Versteck], …] — die Zelle des Möbelstücks; daneben ist immer eine freie, von der Tür aus erreichbare Zelle.
// WAS dort liegt, entscheidet dieses Skript, fest je Raum und Stelle (Streuwert aus Raumkennung und Nummer, kein Zufall beim Laden):
//   Münzen 2–8 SC (meistens), selten 12–15 SC; eine Karte aus dem laufenden Kartenvorrat (Seltenheit nach STORY.reward.T.BULK,
//   selten fest „rare“); ein Gebäck aus De Wits Bäckerei (snacks.js); selten ein kleines Geschenk (g1_… mit Laden).
//   Größenordnung wie die Funde draußen (48-finds.js: 3–15 SC, einzelne Karten). Trinkets, Booster, Schlüssel und Quest-Dinge
//   liegen hier NIE (sie gehören den Funden draußen und den Geschichten).
// Die Stellen hängen als versteckte Stellen an window.ppSpotProviders (hidden: blinken erst aus der Nähe, wie die Funde draußen).
// Jede Stelle gibt es einmal: Spielstand S.vars.hfinds = { <Raum>: Bitmaske der geleerten Stellen }. Fehlt das Feld (älterer
// Spielstand), ist noch nichts gefunden. Einblendung und Klang kommen von mutate() (foundToasts: Münzen, Gegenstand, Karte).
// Läuft nach _tail.html, cards-ui.js und den sprites-*.js (nutzt S, STORY, CMAP, mutate, io, sfx).
(function () {
  'use strict';
  if (window.PPHouseFinds || typeof STORY === 'undefined') return;

  const hash = (str) => { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  const rng = (seed) => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

  // Versteck: [Beschriftung der Stelle, Satz beim Finden]
  const HIDE = {
    chest: ['Look in the chest', 'At the bottom of the chest, under a folded blanket.'],
    drawer: ['Open the drawer', 'The drawer sticks. Something slides to the front.'],
    bed: ['Look under the bed', 'Under the bed, behind a lonely slipper.'],
    books: ['Look between the books', 'Tucked between two books, flat as a bookmark.'],
    plant: ['Look behind the plant pot', 'Behind the pot, where the broom never reaches.'],
    seat: ['Feel between the cushions', 'Deep between the cushions, where everything ends up.'],
    kitchen: ['Look in the cupboard', 'On the top shelf, behind the good plates.'],
    wardrobe: ['Check the coat pockets', 'In a coat pocket nobody has checked in a while.'],
    store: ['Look behind it', 'Wedged in behind it, a little dusty.'],
  };
  // Was wo eher liegt (Gewichte je Versteck; Grundwerte in BASE)
  const BASE = { coins: 54, card: 26, snack: 10, gift: 5, purse: 3, rare: 2 };
  const LEAN = { kitchen: { snack: 3 }, store: { snack: 2, card: .5 }, books: { card: 1.6, snack: .2 }, drawer: { card: 1.4 }, chest: { gift: 2, purse: 2 }, wardrobe: { gift: 2, snack: .3 },
    bed: { snack: .2 }, plant: { snack: 0, gift: .5 }, seat: { snack: .3 } };
  const SNACKS = ['ginger_biscuits', 'coconut_rolls', 'currant_bun', 'stroopwafel'];

  const maps = () => { try { return CMAP.D.maps; } catch (e) { return null; } };
  const taken = (s, rid, i) => !!((((s.vars || {}).hfinds || {})[rid] || 0) & (1 << i));
  const snackNames = () => { const I = (window.PPSPR || {}).items || {}; return SNACKS.map(k => I[k] && I[k].name).filter(Boolean); };
  const giftNames = () => { const G = (window.PPSPR || {}).gifts || {}; return Object.keys(G).filter(k => /^g1_/.test(k) && G[k].shop && G[k].name).sort().map(k => G[k].name); };

  // Der Inhalt einer Stelle: { kind, coins | card: [Name, Seltenheit] | item }
  function loot(rid, i, hide) {
    const r = rng(hash(rid + '#' + i + '#house-find'));
    const w = Object.assign({}, BASE), lean = LEAN[hide] || {};
    for (const k of Object.keys(lean)) w[k] *= lean[k];
    let sum = 0; for (const k of Object.keys(w)) sum += w[k];
    let x = r() * sum, kind = 'coins';
    for (const k of Object.keys(w)) { if ((x -= w[k]) < 0) { kind = k; break; } }
    const coins = () => ({ kind: 'coins', coins: 2 + Math.floor(r() * 7) });
    if (kind === 'purse') return { kind: 'coins', coins: 12 + Math.floor(r() * 4) };
    if (kind === 'snack') { const L = snackNames(); return L.length ? { kind: 'item', item: L[Math.floor(r() * L.length)] } : coins(); }
    if (kind === 'gift') { const L = giftNames(); return L.length ? { kind: 'item', item: L[Math.floor(r() * L.length)] } : coins(); }
    if (kind === 'card' || kind === 'rare') {
      let pool = []; try { pool = (STORY.reward && STORY.reward.pool && STORY.reward.pool()) || []; } catch (e) {}
      if (!pool.length) return coins();
      const name = pool[Math.floor(r() * pool.length)];
      let rar = 'common';
      if (kind === 'rare') rar = 'rare';
      else { const T = (STORY.reward.T || {}).BULK || { common: 1 }; let tot = 0; for (const k of Object.keys(T)) tot += T[k]; let y = r() * tot; for (const k of Object.keys(T)) { if ((y -= T[k]) < 0) { rar = k; break; } } }
      return { kind: 'card', card: [name, rar] };
    }
    return coins();
  }

  function pick(rid, i, hide) {
    if (typeof S === 'undefined' || !S || taken(S, rid, i)) return;
    const L = loot(rid, i, hide);
    try { if (CMAP && CMAP.say) CMAP.say((HIDE[hide] || HIDE.store)[0], (HIDE[hide] || HIDE.store)[1]); } catch (e) {}
    mutate((s) => {
      const v = (s.vars = s.vars || {}), h = (v.hfinds = v.hfinds || {});
      h[rid] = (h[rid] || 0) | (1 << i);
      if (L.kind === 'coins') s.coins = (s.coins || 0) + L.coins;
      else if (L.kind === 'item') s.items[L.item] = (s.items[L.item] || 0) + 1;
      else if (L.kind === 'card') { const o = (s.owned[L.card[0]] = s.owned[L.card[0]] || {}); o[L.card[1]] = (o[L.card[1]] || 0) + 1; s.collection[L.card[0]] = (s.collection[L.card[0]] || 0) + 1; }
    });
    if (L.kind === 'card') { try { if (io && io.revealCards) io.revealCards([[L.card[0], 1, L.card[1]]]); } catch (e) {} }
    try { if (typeof refresh === 'function') refresh(); } catch (e) {}
    return L;
  }

  let ALL = null;                                           // [[Raum, Nummer, x, y, Versteck]], einmal aus der Karte gelesen
  function all() {
    if (ALL) return ALL;
    const M = maps(); if (!M) return [];
    ALL = [];
    for (const rid of Object.keys(M)) { const f = M[rid] && M[rid].finds; if (f) f.forEach((e, i) => { if (i < 30) ALL.push([rid, i, e[0], e[1], e[2]]); }); }
    return ALL;
  }

  (window.ppSpotProviders = window.ppSpotProviders || []).push(() => {
    if (typeof S === 'undefined' || !S) return [];
    const out = [];
    for (const [rid, i, x, y, hide] of all()) {
      if (taken(S, rid, i)) continue;
      out.push({ id: 'hfind:' + rid + ':' + i, label: (HIDE[hide] || HIDE.store)[0], map: rid, tx: x, ty: y, hidden: true, act: () => pick(rid, i, hide) });
    }
    return out;
  });

  // Die Karte lädt nach diesem Skript: sobald ihre Räume da sind, die Stellen einmal anmelden (sonst erst beim nächsten refresh()).
  let tries = 0;
  const kick = () => { if (all().length || tries++ > 120) { try { if (typeof refreshSpots === 'function') refreshSpots(); } catch (e) {} return; } setTimeout(kick, 250); };
  kick();

  window.PPHouseFinds = { all, loot, pick, taken: (rid, i) => taken(S, rid, i), BASE, LEAN };
})();
