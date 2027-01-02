// Karten im Playtest: Sammlung (je Seltenheit), Deckbau mit den Regeln des Spiels, Booster öffnen, Läden.
// Lädt NACH dem Host-Skript (_tail) und benutzt dessen Namen (S, mutate, esc, sfx, $, DATA, W, showPanel, unlockAudio, toast, updateBar …).
// Zustand:  S.owned = { Kartenname: { common: n, rare: n, … } }   (die Sammlung; jede Kopie hat eine Seltenheit)
//           S.deck  = { id, name, heroes: [3 Namen], main: { Name: n }, potions: { Name: n }, rar?, cover? }   (das Deck, mit dem
//                     Rowan spielt; Duelle, Regeln, Verkauf und Kartengeschenke lesen nur dieses)
//           S.decks = [ Decks wie S.deck ]   (alle Kampagnen-Decks; der Eintrag mit S.deck.id spiegelt S.deck, syncDecks).
//                     rar (optional) = Seltenheit je Kopie: { main: { Name: { rare: n, … } }, potions: { … },
//                     heroes: [{ hero, ability1, ability2 }] }, nur Nicht-Common; was nicht drinsteht, ist Common.
//                     Bearbeitet werden die Decks im Spiel im Deck-Builder des Spiels (game-bridge.js, public/app-academy.jsx),
//                     im Playtest hier im Deck-Fenster (Decks anlegen, kopieren, umbenennen, löschen, wechseln).
//           S.items[<Pack>] = ungeöffnete Booster eines Pack-Typs des Spiels (PACKS unten, Name = packItem, etwa
//                     'Rise of Monia Booster' oder 'Hero Pack'); S.items['Booster Pack'] (ältere Stände) öffnet sich als
//                     zufälliger Pack-Typ. Szenen dürfen weiter { item: "Booster Pack" } vergeben: io.mutate macht daraus
//                     beim Vergeben einen konkreten Pack-Typ (packFor: passend zur gebenden Figur, sonst gewichtet zufällig);
//                     ein bestimmter Typ: { item: "Rise of Monia Booster" } usw.
//           S.flags.shop_open_<laden> = Laden freigeschaltet (Testschalter; sonst or_tour_done bzw. town_shops_open, siehe shopOpen)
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
  // Pack-Typen des Spiels (data/shop/Boosterpacks/boosters.json; Pools wie rarities.js cardsOfPack). w = Gewicht beim Zufall.
  const PACKS = [
    { id: 'clash', name: 'Clash of Heroes', w: 16 }, { id: 'monia', name: 'Rise of Monia', w: 14 }, { id: 'future', name: 'Dreadful Future', w: 12 },
    { id: 'world1', name: 'Around the World 1', w: 11 }, { id: 'world2', name: 'Around the World 2', w: 11 }, { id: 'community', name: 'Community Pack', w: 10 },
    { id: 'trials', name: 'Trials and Tribulations', w: 12 }, { id: 'hero', name: 'Hero Pack', w: 7 }, { id: 'ability', name: 'Ability Pack', w: 7 },
  ];
  const packItem = (p) => /Pack$/.test(p.name) ? p.name : p.name + ' Booster';
  // Anzeigename (QUESTS.md › Mikoto, 71-q-mikoto-set.js STORY.setname): Das Community-Set heißt nach Mikotos Quest anders; der
  // Gegenstandsschlüssel packItem(p) bleibt dabei immer gleich (gekaufte Packs). Alle Anzeigen nehmen packLabel / label, nie p.name direkt.
  const setName = () => { try { return typeof STORY !== 'undefined' && STORY.setname ? STORY.setname : null; } catch (e) { return null; } };
  const packLabel = (p) => { const n = setName(); return p && p.id === 'community' && n ? n.label(S) : packItem(p); };
  const label = (key) => { const p = PACK_BY_ITEM[key]; return p ? packLabel(p) : key; };
  const PACK_BY_ITEM = {}, PACK_BY_ID = {};
  for (const p of PACKS) { PACK_BY_ITEM[packItem(p)] = p; PACK_BY_ID[p.id] = p; }
  const isPack = (k) => k === BOOSTER || !!PACK_BY_ITEM[k];
  // Ungeöffnete Booster: [Gegenstand, Anzahl], konkrete Typen in der Reihenfolge von PACKS, dann ältere 'Booster Pack'
  const packKeys = () => { const it = (S && S.items) || {}; return PACKS.map(packItem).concat([BOOSTER]).filter(k => it[k] > 0).map(k => [k, it[k]]); };
  const packCount = () => packKeys().reduce((a, x) => a + x[1], 0);
  const GAME = new URLSearchParams(location.search).has('game');
  const NICOLAS = 'Nicolas, the Hidden Alchemist';
  // Läden: die Ware ist dieselbe wie in Pixel Academy (Q.system.SHOPS); freigeschaltet über ein Flag (shop_open_<id>).
  const SHOPS = {
    campus_store: { name: 'The Campus Store', packs: true, singles: 0, buys: 0, note: 'Boosters and sleeves. No singles, and the store does not buy cards.' },
    card_shop: { name: 'The Sleeve & Binder', packs: 'all', singles: 10, buys: SELL_RATE, note: 'Singles change every day. Dex and Mika buy cards at half their value.' },
  };
  let CDB = null, POOL = null, loading = null, ART = null, MASKS = null, GART = null;
  const POOLS = {};
  const card = (n) => (CDB && CDB[n]) || null;
  // Kampagnen-Bann (Spielgestalter): Cosmic-Depths-Karten spielt allein der Visitor. Sie kommen in keinem Booster, Laden,
  // Draft, Fund oder Geschenk der Kampagne vor. window.PPBanned(name) gilt auch für fnd.js und 95-rewards.js.
  const BANNED = new Set(['Analyzer from the Cosmic Depths', 'Gatherer from the Cosmic Depths', 'Life-Searcher from the Cosmic Depths',
    'Invader from the Cosmic Depths', 'Argos, the Eye of the Cosmos', 'The Cosmic Depths', 'Arrival from the Cosmic Depths',
    'Cosmic Malfunction', 'Cosmic Manipulation']);
  const banned = (x) => { const n = typeof x === 'string' ? x : x && (x.n || x.name); const c = typeof x === 'string' ? card(x) : x;
    return BANNED.has(n) || !!(c && (c.ar || c.archetype) === 'Cosmic Depths'); };
  window.PPBanned = banned;

  // ── Laden der Kartendaten ──
  function load() {
    if (CDB) return Promise.resolve(CDB);
    // Rückfall-Kunst: der Atlas des Hauptspiels (/cardgen/art.json), für Karten, die im Academy-Atlas (assets/cardart/) fehlen
    // Index der Hauptspiel-Kunst: zuerst die Teil-Atlanten (art-chunks.json, je ~16 Motive), sonst der alte Gesamt-Atlas (art.json)
    if (GART === null) {
      GART = false;
      const get = (u) => fetch(u).then(r => (r.ok ? r.json() : null)).catch(() => null);
      get('/cardgen/art-chunks.json').then(j => (j && Array.isArray(j.chunks) ? j : get('/cardgen/art.json'))).then(j => { GART = j && (j.a || j.b) ? j : false; });
    }
    if (!loading) loading = fetch('cards.json').then(r => r.json()).then(list => {
      CDB = {}; for (const c of list) CDB[c.n] = c;
      POOL = list.filter(c => c.art && c.t !== 'Ascended Hero' && !banned(c)).map(c => c.n);
      return CDB;
    }).catch(e => { console.warn('cards.json', e); CDB = {}; POOL = []; return CDB; });
    return loading;
  }

  // ── Pack-Pools: wie im Shop des Spiels (rarities.js cardsOfPack: Pack-Art nach Set/Typ, keine Tokens, nur Karten mit
  //    Kartenbild). Im Spiel zählt das Kartenbild-Verzeichnis des Spiels (/data/card-art/index.json), im Playtest das Motiv im
  //    Atlas der Academy (art). Ohne rarities.js: der alte Gesamtpool.
  async function artIndex() {
    if (!GAME) return null;
    if (ART === null) ART = await fetch('/data/card-art/index.json').then(r => (r.ok ? r.json() : false)).catch(() => false);
    return ART || null;
  }
  async function poolOf(id) {
    await load();
    if (POOLS[id]) return POOLS[id];
    if (!R || !R.cardsOfPack) return POOL;
    const ai = await artIndex();
    const list = Object.values(CDB).filter(c => (ai ? true : !!c.art) && !banned(c)).map(c => ({ name: c.n, cardType: c.t, setID: c.set, archetype: c.ar }));
    return (POOLS[id] = R.cardsOfPack(id, list, ai || undefined).map(c => c.name));
  }
  // Umbra/Stained/Storm nur für Karten mit Motiv-Maske (wie der Server); im Playtest ohne Masken jede Karte.
  async function maskFn() {
    if (MASKS) return MASKS;
    let fx = null; try { fx = window.parent && window.parent !== window ? window.parent.PpRarityFx : null; } catch (e) {}
    if (fx && fx.loadMasks && fx.hasMask) { try { await fx.loadMasks(); MASKS = (n) => !!fx.hasMask(n); return MASKS; } catch (e) {} }
    return () => true;
  }
  // ── Welcher Pack-Typ? ──
  // SETS IN DER KAMPAGNE (Spielgestalter 6.12.2026): Hero und Ability Pack gibt es immer; von den Sets zu Beginn nur Set 1, Clash of
  // Heroes. Die übrigen erscheinen nach und nach („Release“ an einem festen Tag, je zwei Wochen; Testschalter Flag set_<id>).
  // Gesperrte Sets gibt es weder im Laden noch als zufälligen Booster (Belohnungen, Pakete, „Booster Pack“); schon besessene
  // Booster eines Sets lassen sich trotzdem öffnen.
  const ALWAYS = { hero: 1, ability: 1 };
  const RELEASE = { clash: 1, monia: 15, future: 29, world1: 43, world2: 57, trials: 71, community: 85 };
  const unlocked = (p) => !!p && (!!ALWAYS[p.id] || (S && (!!(S.flags || {})['set_' + p.id] || (S.day || 1) >= (RELEASE[p.id] || 1))));
  const openPacks = () => { const a = PACKS.filter(unlocked); return a.length ? a : PACKS.filter(p => ALWAYS[p.id] || p.id === 'clash'); };
  const nextRelease = () => { const d = (S && S.day) || 1; let best = null; for (const p of PACKS) { const r = RELEASE[p.id]; if (r && !unlocked(p) && (!best || r < RELEASE[best.id])) best = p; } return best ? { pack: best, day: RELEASE[best.id], inDays: RELEASE[best.id] - d } : null; };
  const weighted = (rnd) => { const L = openPacks(), r = (rnd == null ? Math.random() : rnd) * L.reduce((a, p) => a + p.w, 0); let x = r; for (const p of L) { x -= p.w; if (x < 0) return p; } return L[0]; };
  // Typ einer Figur: der Set-Pack, aus dem die meisten Karten ihres Duelldecks stammen (Helden und Fähigkeiten zählen
  // nicht; dafür gibt es eigene Packs). Ohne Duelldeck oder ohne Kartendaten: keiner.
  const SIG = {};
  function signature(id) {
    if (!id || !CDB || !R || !R.packOfCard) return null;
    if (SIG[id] !== undefined) return SIG[id];
    const CG = (typeof STORY !== 'undefined' && STORY.cardGift) || {};
    const names = CG.names ? CG.names(id) : [], n = {};
    for (const nm of names) { const c = card(nm); if (!c || c.t === 'Hero' || c.t === 'Ability' || c.t === 'Ascended Hero') continue; const k = R.packOfCard({ name: c.n, setID: c.set, archetype: c.ar }); n[k] = (n[k] || 0) + 1; }
    let best = null; for (const k of Object.keys(n)) if (!best || n[k] > n[best]) best = k;
    return (SIG[id] = best ? PACK_BY_ID[best] || null : null);
  }
  // packFor(id): Booster von einer Figur sind meist (60 %) aus „ihrem“ Set, sonst und ohne Figur gewichtet zufällig.
  function packFor(id) { const sig = signature(id); if (sig && unlocked(sig) && Math.random() < 0.6) return sig; return weighted(); }
  // Wer gibt gerade? Tischpreis (dp_id), dann die sprechende Figur, sonst die einzige Figur auf der Bühne.
  function giverNow() {
    const v = (S && S.vars) || {}, ok = (id) => !!id && id !== 'rowan' && id !== '__rowan' && !!(W.cast || {})[id];
    if (ok(v.dp_id)) return v.dp_id;
    try { if (ok(speakerId)) return speakerId; } catch (e) {}
    try { const on = (actors || []).filter(ok); if (on.length === 1) return on[0]; } catch (e) {}
    return null;
  }
  // Szenen-Schritte { item: "Booster Pack" } laufen über io.mutate: neue allgemeine Booster werden sofort zu einem Pack-Typ
  // (die Einblendung „Item found“ zeigt dann seinen Namen). Was schon vorher als 'Booster Pack' im Stand lag, bleibt so.
  if (typeof io !== 'undefined' && io.mutate) {
    const baseMutate = io.mutate;
    io.mutate = (fn) => baseMutate((s) => {
      const before = (s.items || {})[BOOSTER] || 0;
      fn(s);
      const after = (s.items || {})[BOOSTER] || 0;
      if (after > before) {
        const who = giverNow();
        for (let i = 0; i < after - before; i++) { const k = packItem(packFor(who)); s.items[k] = (s.items[k] || 0) + 1; }
        if (before) s.items[BOOSTER] = before; else delete s.items[BOOSTER];
      }
    });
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
    syncDecks(S);
  }
  // ── Mehrere Decks (S.decks): S.deck ist das gespielte Deck und die Wahrheit für seinen Eintrag in S.decks ──
  const clone = (x) => JSON.parse(JSON.stringify(x));
  const newDeckId = () => 'd' + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36);
  function syncDecks(s) {
    if (!s || !s.deck) return;
    if (!s.deck.id) s.deck.id = 'd1';
    if (!Array.isArray(s.decks)) s.decks = [];
    s.decks = s.decks.filter(d => d && typeof d === 'object' && d.id);
    const i = s.decks.findIndex(d => d.id === s.deck.id), c = clone(s.deck);
    if (i >= 0) s.decks[i] = c; else s.decks.unshift(c);
  }
  const cleanDeck = (d) => {
    const cnt = (o) => { const out = {}; for (const [n, k] of Object.entries(o && typeof o === 'object' ? o : {})) { const v = Math.floor(Number(k) || 0); if (v > 0) out[n] = Math.min(60, v); } return out; };
    const out = { id: String(d.id || newDeckId()).slice(0, 40), name: String(d.name || 'Deck').slice(0, 40), heroes: (Array.isArray(d.heroes) ? d.heroes : []).filter(h => typeof h === 'string').slice(0, 3), main: cnt(d.main), potions: cnt(d.potions) };
    if (d.rar && typeof d.rar === 'object') out.rar = clone(d.rar);
    if (typeof d.cover === 'string' && d.cover) out.cover = d.cover;
    return out;
  };
  // Alle Decks (mit dem aktuellen Stand des gespielten Decks)
  function decks() { if (!S) return []; ensure(); return clone(S.decks); }
  // Aus dem Deck-Builder des Spiels: die ganze Liste und welches Deck gespielt wird
  function setDecks(list, activeId) {
    const L = (Array.isArray(list) ? list : []).filter(d => d && typeof d === 'object').map(cleanDeck);
    if (!L.length) return;
    mutate(s => { s.decks = L; s.deck = clone(L.find(d => d.id === activeId) || L[0]); });
  }
  // Seltenheiten je Kopie (rar) passend zu den Stückzahlen halten (Playtest-Fenster ändert nur Stückzahlen)
  function clipRar(d, heroesBefore) {
    if (!d.rar) return;
    for (const z of ['main', 'potions']) {
      const m = d.rar[z]; if (!m) continue;
      for (const n of Object.keys(m)) {
        let left = (d[z] || {})[n] || 0;
        for (const r of ORDER.slice().reverse()) { if (!m[n][r]) continue; const k = Math.min(m[n][r], left); left -= k; if (k) m[n][r] = k; else delete m[n][r]; }
        if (!Object.keys(m[n]).length) delete m[n];
      }
      if (!Object.keys(m).length) delete d.rar[z];
    }
    if (d.rar.heroes && JSON.stringify(heroesBefore) !== JSON.stringify(d.heroes)) delete d.rar.heroes;
    if (!Object.keys(d.rar).length) delete d.rar;
  }
  const ownedTotal = (n) => Object.values((S.owned || {})[n] || {}).reduce((a, k) => a + k, 0);
  const bestRarity = (n) => { const o = (S.owned || {})[n] || {}; let b = 'common'; for (const r of ORDER) if (o[r] > 0) b = r; return b; };
  const used = (n) => ((S.deck.main[n] || 0) + (S.deck.potions[n] || 0) + (S.deck.heroes.includes(n) ? 1 : 0));
  const sum = (o) => Object.values(o).reduce((a, k) => a + k, 0);
  const abilitiesOf = (h) => { const c = card(h); if (c) return [c.a1, c.a2].filter(Boolean); const d = DATA.rowan.heroes.find(x => x.name === h); return d ? d.abilities : []; };
  const typeOf = (n) => { const c = card(n); if (c) return c.t; const d = [...DATA.rowan.main, ...DATA.rowan.potions].find(x => x.name === n); return d ? String(d.type || '').replace(/\s*\(.*$/, '') : ''; };
  // Kopiengrenzen wie im Deck-Builder des Spiels (`getCardMax`/`mainDeckMax` in public/app-shared.jsx, `academyKopienMax` in server.js): The Sacred Jewel, Blade und Mirror, Cecilia.
  const mainMax = (d) => ((d.main || {})['The Sacred Mirror'] || 0) >= 4 ? 80 : 60;
  function maxCopies(n) {
    const c = card(n), t = typeOf(n), d = S.deck, four = (x) => (d.main[x] || 0) >= 4;
    if (n === 'Infinitely Reproducing Slime') return Infinity;
    if (c && c.m != null) return c.m;
    if (t === 'Ability') return Infinity;
    if (t === 'Potion') return 2;
    if (t === 'Artifact' && four('The Sacred Jewel')) return 5;
    if ((t === 'Attack' || t === 'Spell' || t === 'Creature') && four('The Sacred Blade')) return 5;
    if ((t === 'Attack' || t === 'Spell' || t === 'Artifact') && d.heroes.includes('Cecilia, the Harrowing Crusader')) return 5;
    return 4;
  }
  // Potions im Main Deck: dieselbe Rechnung wie Deck-Editor und Seitenwechsel (public/potion-deck-clauses.js: Nicolas ODER ein Platz der „Secret Spice“-Artefakte; diese Plätze zählen nicht
  // gegen die 15). Im Playtest ohne Spielserver fehlt das Modul: dann gilt nur Nicolas.
  let SPICE_DB = null;
  function potionRules(d, mainPot, pot) {
    const P = window.PotionDeckClauses;
    if (!P || !P.uncoveredMainPotions || !CDB) return { open: d.heroes.includes(NICOLAS) ? 0 : mainPot, counted: mainPot + pot };
    if (!SPICE_DB) { SPICE_DB = {}; for (const c of Object.values(CDB)) SPICE_DB[c.n] = { name: c.n, cardType: c.t, archetype: c.ar, effect: c.e }; }
    const list = (o) => Object.entries(o || {}).flatMap(([n, k]) => Array(k).fill(n));
    const deck = { heroes: d.heroes.map(hero => ({ hero })), mainDeck: list(d.main), potionDeck: list(d.potions) };
    return { open: P.uncoveredMainPotions(deck, SPICE_DB), counted: P.countedPotions(deck, SPICE_DB) };
  }
  // Deckbau-Regeln des Spiels für ein Deck der Kampagne ({ heroes, main, potions }): dieselbe Rechnung wie Deck-Builder und Server (public/deck-rules.js, die Instanz des Spielfensters).
  // o.drafted: gedraftet (Friday Night Draft, Rallye-Draft) — die Kopien begrenzt der Pool. null = keine Regeln da (Playtest ohne Spiel).
  function rules(d, o) {
    let D = null; try { const P = window.parent; if (P && P !== window && P.DeckRules && P.CARDS_BY_NAME && Object.keys(P.CARDS_BY_NAME).length) D = P.DeckRules.create(() => P.CARDS_BY_NAME); } catch (e) {}
    if (!D || !d) return null;
    const list = (z) => Object.entries(z || {}).flatMap(([n, k]) => Array(Math.max(0, Math.min(100, Math.floor(Number(k) || 0)))).fill(n));
    const deck = { heroes: (d.heroes || []).map(hero => ({ hero })), mainDeck: list(d.main), potionDeck: list(d.potions), sideDeck: [], mode: o && o.drafted ? 'drafted' : 'standard' };
    return D.deckProblems(deck, o && o.drafted ? { heroCount: 3 } : undefined).all.map(t => t + '.');
  }
  function problems() {
    const d = S.deck, out = rules(d);
    if (!out) return oldProblems(d);
    for (const n of new Set([...d.heroes, ...Object.keys(d.main), ...Object.keys(d.potions)])) if (used(n) > ownedTotal(n)) out.push(n + ': you own ' + ownedTotal(n) + ', the deck uses ' + used(n) + '.');
    return out;
  }
  function oldProblems(d) {   // Playtest ohne Spiel: die wichtigsten Regeln von Hand
    const out = [], main = sum(d.main), pot = sum(d.potions);
    if (d.heroes.length !== 3) out.push('Needs exactly 3 Heroes (' + d.heroes.length + '/3).');
    const mm = mainMax(d);
    if (main < 60 || main > mm) out.push(mm === 60 ? 'Main deck needs exactly 60 cards (' + main + '/60).' : 'Main deck needs 60 to ' + mm + ' cards (' + main + ').');
    if (pot !== 0 && (pot < 5 || pot > 15)) out.push('Potion Deck must have 0 or 5–15 cards (' + pot + ').');
    if (Object.keys(d.potions).some(n => typeOf(n) !== 'Potion')) out.push('The Potion Deck may only contain Potions.');
    const mainPot = Object.entries(d.main).filter(([n]) => typeOf(n) === 'Potion').reduce((a, [, k]) => a + k, 0);
    const pr = potionRules(d, mainPot, pot);
    if (pr.open > 0) out.push('Potions in the main deck need ' + NICOLAS + ' or matching "Secret Spice" Artifacts.');
    if (pr.counted > 15) out.push('At most 15 Potions in main deck and Potion Deck together (' + pr.counted + ').');
    for (const n of new Set([...Object.keys(d.main), ...Object.keys(d.potions)])) {
      const k = (d.main[n] || 0) + (d.potions[n] || 0);
      if (k > maxCopies(n)) out.push(n + ': at most ' + maxCopies(n) + ' copies (' + k + ').');
      if (used(n) > ownedTotal(n)) out.push(n + ': you own ' + ownedTotal(n) + ', the deck uses ' + used(n) + '.');
    }
    return out;
  }

  // ── Darstellung ──
  const CSS = `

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
.ppc-coin{color:var(--gold)}
.ppc-decks{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:0 0 8px}.ppc-decks button{padding:0 8px;font-size:15px;box-shadow:none}.ppc-decks button.on{border-color:var(--gold);color:var(--gold)}
.ppc-decks input{font:inherit;font-size:16px;background:#0a0810;color:var(--text);border:2px solid var(--edge);padding:1px 6px;width:14ch}
.ppc-packs{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}`;
  const st = document.createElement('style'); st.textContent = CSS; document.head.append(st);
  // Kartenmotiv 76×51: zuerst der Academy-Atlas (c.art), sonst die Kunst des Hauptspiels (Befund 7.12.2026: 85 Karten wie Aggressive
  // Town Guard, Cannon Tower, Summoning Magic fehlten im Academy-Atlas und zeigten nur das Karomuster). artCrop liefert die Quelle und
  // den Ausschnitt im Seitenverhältnis 76:51 (mittig zugeschnitten); gezeichnet wird ohne Glättung (pixelated, nächster Nachbar).
  const AW = 76, AH = 51;
  const fit = (x, y, w, h) => { if (w / h > AW / AH) { const cw = h * AW / AH; return [x + (w - cw) / 2, y, cw, h]; } const ch = w * AH / AW; return [x, y + (h - ch) / 2, w, ch]; };
  const SHEET = {};   // Bildgröße je Teil-Atlas (für background-size), erst nach dem Laden bekannt
  function artCrop(n) {
    const c = card(n);
    if (c && c.art) return { url: 'assets/cardart/' + c.art[0] + '.png', r: [c.art[1] * AW, c.art[2] * AH, AW, AH] };
    const g = GART; if (!g) return null;
    const a = g.a && g.a[n];
    if (a && g.chunks) { const url = '/cardgen/chunks/' + g.chunks[a[0]]; return { url, r: fit(a[1], a[2], a[3], a[4]), sheet: SHEET[url], needSheet: true }; }
    if (a) return { url: '/cardgen/' + (g.atlas || 'art.png'), r: fit(a[0], a[1], a[2], a[3]), sheet: g.size };
    if (g.b && g.b[n]) return { url: '/cardgen/art/' + encodeURIComponent(g.b[n]), whole: true };
    return null;
  }
  function cssOf(a) {
    if (a.whole) return 'background-image:url("' + a.url + '");background-size:cover;background-position:center';
    const [x, y, w] = a.r, f = AW / w;
    return 'background-image:url("' + a.url + '");background-position:' + Math.round(-x * f) + 'px ' + Math.round(-y * f) + 'px' +
      (a.sheet && f !== 1 ? ';background-size:' + Math.round(a.sheet[0] * f) + 'px ' + Math.round(a.sheet[1] * f) + 'px' : '');
  }
  // Motiv auf ein .art-Element legen; bei Teil-Atlanten unbekannter Größe erst nach dem Laden des Chunks (vorher leer)
  function artInto(d, n) {
    const a = artCrop(n); d.className = 'art' + (a ? '' : ' none'); if (!a) return d;
    if (a.needSheet && !a.sheet) {
      const im = new Image();
      im.onload = () => { SHEET[a.url] = [im.naturalWidth, im.naturalHeight]; a.sheet = SHEET[a.url]; d.style.cssText = cssOf(a); };
      im.src = a.url;
    } else d.style.cssText = cssOf(a);
    return d;
  }
  const artCss = (n) => { const a = artCrop(n); return a && !(a.needSheet && !a.sheet) ? cssOf(a) : null; };
  const artDiv = (n) => artInto(document.createElement('div'), n);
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

  // ── Fenster: Deck, Laden ──
  // Eine eigene Sammlungsansicht gibt es nicht: im Spiel zeigt die Galerie des Deck-Editors alle Karten samt Rarities, hier die
  // Liste „Not in the deck“; ungeöffnete Booster öffnet das Fenster „Pockets“ (trinkets-ui.js).
  async function open() {
    unlockAudio(); sfx('ui_prompt_open', .35); ensure(); await load();
    const o = $('overlay'); o.hidden = false;
    const draw = () => {
      o.innerHTML = '<div><h2>Your deck</h2><div id="pbody"></div><p><button id="ovok">Close</button></p></div>';
      $('ovok').onclick = () => { o.hidden = true; o.innerHTML = ''; };
      deckView($('pbody'), draw);
    };
    draw();
  }
  function deckView(body, redraw) {
    const d = S.deck, probs = problems(), main = sum(d.main), pot = sum(d.potions);
    // Deckwahl: das gewählte Deck ist das, mit dem Rowan spielt (★); hier bearbeitet wird immer dieses.
    const all = decks();
    const bar = '<div class="ppc-decks"><span class="note">Your decks:</span>' + all.map(x => '<button data-deck="' + esc(x.id) + '"' + (x.id === d.id ? ' class="on" title="You play this deck in duels"' : ' title="Play and edit this deck"') + '>' + (x.id === d.id ? '★ ' : '') + esc(x.name) + '</button>').join('')
      + '<button id="ppcDNew" title="An empty new deck">+ New</button><button id="ppcDCopy" title="A copy of this deck">Copy</button>'
      + '<button id="ppcDDel"' + (all.length > 1 ? '' : ' disabled') + '>Delete</button> <input id="ppcDName" maxlength="40" value="' + esc(d.name).replace(/"/g, '&quot;') + '" title="Rename this deck"></div>';
    body.innerHTML = bar + '<div class="note">' + esc(d.name) + ' · ' + d.heroes.length + ' Heroes + ' + d.heroes.length * 2 + ' starting Abilities + ' + main + ' main deck + ' + pot + ' Potion Deck</div>'
      + (probs.length ? '<div class="ppc-bad">' + probs.map(esc).join('<br>') + '</div>' : '<div class="ppc-ok">Legal deck.</div>')
      + (Object.values(S.owned).every(o => Object.keys(o).every(r => r === 'common' || !o[r])) ? '<div class="note">Your first deck was the prize for the Wildcard Qualifier: a printed copy of your winning list. Every card in it is a Common.</div>' : '')
      + '<div class="ppc-detail" id="ppcDet" hidden></div><div class="ppc-two"><div id="ppcDeck"></div><div id="ppcPool"></div></div>';
    const det = $('ppcDet'), L = $('ppcDeck'), P = $('ppcPool');
    const change = (fn) => { mutate(s => { const hb = (s.deck.heroes || []).slice(); fn(s.deck); for (const k of ['main', 'potions']) for (const n of Object.keys(s.deck[k])) if (!s.deck[k][n]) delete s.deck[k][n]; clipRar(s.deck, hb); syncDecks(s); }); sfx('ui_click', .3); redraw(); };
    body.querySelectorAll('[data-deck]').forEach(b => { b.onclick = () => { const id = b.dataset.deck; if (id === d.id) return; mutate(s => { syncDecks(s); const t = s.decks.find(x => x.id === id); if (t) s.deck = clone(t); }); sfx('ui_click', .3); redraw(); }; });
    $('ppcDNew').onclick = () => { mutate(s => { syncDecks(s); const nd = { id: newDeckId(), name: 'Deck ' + (s.decks.length + 1), heroes: [], main: {}, potions: {} }; s.decks.push(nd); s.deck = clone(nd); }); sfx('ui_click', .3); redraw(); };
    $('ppcDCopy').onclick = () => { mutate(s => { syncDecks(s); const nd = Object.assign(clone(s.deck), { id: newDeckId(), name: (s.deck.name + ' (copy)').slice(0, 40) }); s.decks.push(nd); s.deck = clone(nd); }); sfx('ui_click', .3); redraw(); };
    const del = $('ppcDDel');
    del.onclick = () => {
      if (all.length < 2) return;
      if (!del.dataset.sure) { del.dataset.sure = 1; del.textContent = 'Delete ' + d.name + '?'; return; }
      mutate(s => { syncDecks(s); s.decks = s.decks.filter(x => x.id !== s.deck.id); s.deck = clone(s.decks[0]); }); sfx('ui_click', .3); redraw();
    };
    $('ppcDName').onchange = (e) => { const v = String(e.target.value || '').trim().slice(0, 40); if (!v || v === d.name) return; mutate(s => { s.deck.name = v; syncDecks(s); }); redraw(); };
    const row = (n, k, minus, plus) => { const r = document.createElement('div'); r.className = 'ppc-row'; r.innerHTML = '<span class="n">' + k + '</span><span class="nm">' + esc(n) + '</span>'; r.querySelector('.nm').onclick = () => showDetail(det, n); if (minus) { const b = document.createElement('button'); b.textContent = '−'; b.title = 'Take one out'; b.onclick = minus; r.append(b); } if (plus) { const b = document.createElement('button'); b.textContent = '+'; b.title = 'Put one more in'; b.onclick = plus; r.append(b); } return r; };
    const head = (t) => { const h = document.createElement('div'); h.className = 'hh'; h.textContent = t; return h; };
    L.append(head('HEROES (' + d.heroes.length + '/3)'));
    for (const h of d.heroes) { const r = row(h, 1, () => change(x => { x.heroes = x.heroes.filter(y => y !== h); })); r.querySelector('.nm').innerHTML = esc(h) + '<br><small class="note">' + esc(abilitiesOf(h).join(' + ')) + '</small>'; L.append(r); }
    L.append(head('MAIN DECK (' + main + '/' + mainMax(d) + ')'));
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
  // openBooster(after, key): einen ungeöffneten Booster öffnen (key = Gegenstand, sonst der erste vorhandene). Inhalt aus dem
  // Pool genau dieses Pack-Typs; ein älteres 'Booster Pack' wird erst hier zu einem (gewichtet zufälligen) Typ.
  let opening = false;
  async function openBooster(after, key) {
    if (opening || !S) return;
    const have = packKeys().map(x => x[0]);
    if (!have.length) return;
    if (!key || have.indexOf(key) < 0) key = have[0];
    const pk = PACK_BY_ITEM[key] || weighted();
    opening = true;
    let pool = [], hasMask = () => true;
    try { pool = await poolOf(pk.id); hasMask = await maskFn(); } catch (e) {} finally { opening = false; }
    if (!pool || !pool.length || !((S.items || {})[key] > 0)) return;
    // Kampagnen-Booster: Verteilung wie im Shop (rarities.js rollPack), aber exklusiv dürfen auch Commons darin sein —
    // was sonst eine Uncommon wäre, ist mit 50 % Wahrscheinlichkeit eine Common.
    // Umbra gibt es in regulären Packs der Kampagne nicht (Spielgestalter 6.12.2026): wird zu Stained (dieselbe Motiv-Pflicht).
    let pack = (R ? R.rollPack(pool, { hasMask }) : pool.slice(0, 9).map(n => ({ name: n, rarity: 'common' }))).map(c => (c.rarity === 'uncommon' && Math.random() < 0.5 ? { name: c.name, rarity: 'common' } : c.rarity === 'umbra' ? { name: c.name, rarity: 'stained' } : c));
    if (window.PPDrinks) pack = window.PPDrinks.luckySeven(pack, hasMask);   // Lucky Seven: jede Karte eine Seltenheit höher
    mutate(s => { s.items[key]--; if (!s.items[key]) delete s.items[key]; for (const c of pack) { const o = (s.owned[c.name] = s.owned[c.name] || {}); o[c.rarity] = (o[c.rarity] || 0) + 1; s.collection[c.name] = (s.collection[c.name] || 0) + 1; } });
    if (window.ppAcademyBooster) { window.ppAcademyBooster(pack, after, pk.id); return; }   // im Spiel: Öffnung wie im Shop (game-bridge.js)
    sfx('reveal', .5);
    const o = $('overlay'); o.hidden = false;
    o.innerHTML = '<div><h2>' + esc(packLabel(pk)) + '</h2><div class="note">Click a card to turn it over.</div><div class="ppc-grid ppc-pack" id="ppcP"></div><div class="ppc-detail" id="ppcDet" hidden></div><p><button id="ppcAll">Turn them all</button> <button id="ovok">Back</button></p></div>';
    const P = $('ppcP'), det = $('ppcDet');
    pack.forEach((c) => {
      const b = document.createElement('button'); b.className = 'ppc-card'; b.innerHTML = '<div class="art none"></div><div>?</div>';
      b.onclick = () => { if (b.dataset.up) return showDetail(det, c.name); b.dataset.up = 1; const t = cardTile(c.name, LABEL[c.rarity], c.rarity, (x) => showDetail(det, x)); b.replaceWith(t); sfx(c.rarity === 'common' || c.rarity === 'uncommon' ? 'draw' : 'buff', .4); };
      P.append(b);
    });
    $('ppcAll').onclick = () => P.querySelectorAll('button.ppc-card:not([data-up])').forEach(b => { if (!b.classList.contains('ppc-r-common') && b.textContent === '?') b.click(); });
    $('ovok').onclick = () => { o.innerHTML = ''; if (after) after(); else o.hidden = true; };
  }

  // ── Läden ──
  const shopHere = () => { if (!S) return null; for (const id of Object.keys(SHOPS)) { if (S.location === id) return id; try { if (CMAP && CMAP.A && CMAP.inner(id) === CMAP.A.id) return id; } catch (e) {} } return null; };
  // Freigabe (Spielgestalter 6.12.2026): der Campus Store öffnet direkt nach Tavitas Tour (or_tour_done, auch verpasst/abgebrochen;
  // spätestens ab Tag 3); die Läden der Stadt erst nach der großen Schnitzeljagd (Flag town_shops_open, setzt die Jagd): bis dahin
  // sind die Ladenleute von der Academy dafür bezahlt, die First-Years bei Laune zu halten. shop_open_<id> bleibt als Testschalter.
  const shopOpen = (id) => !!S.flags['shop_open_' + id] || (id === 'campus_store' ? !!S.flags.or_tour_done || S.day >= 3 : !!S.flags.town_shops_open);
  const SHUT = {
    campus_store: '<p>The shutter is down. A card in the window: OPEN AFTER ORIENTATION.</p>',
    card_shop: '<p>The till is taped shut, and a crate of hand-drawn maps and clue cards sits where the boosters should be.</p>' +
      '<p><b>DEX</b> "Can\'t sell you a thing yet, sorry. The Academy pays the whole street to keep you first-years entertained till the welcome hunt\'s over, and that\'s all of us, all day. After that? Shop\'s yours."</p>',
  };
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  // Booster im Laden: die Sleeve & Binder führt alle Pack-Typen, der Campus Store jeden Tag drei (fest je Tag)
  function shopPacks(id) {
    if (SHOPS[id].packs === 'all') return openPacks();
    const r = rng(S.day * 104729 + 17), left = openPacks(), out = [];
    while (out.length < 3 && left.length) { const tot = left.reduce((a, p) => a + p.w, 0); let x = r() * tot, i = 0; for (; i < left.length - 1; i++) { x -= left[i].w; if (x < 0) break; } out.push(left.splice(i, 1)[0]); }
    return PACKS.filter(p => out.indexOf(p) >= 0);
  }
  function singles(id) {
    const s = SHOPS[id]; if (!s.singles || !POOL) return [];
    const r = rng(S.day * 7919 + id.length * 31), tiers = ['uncommon', 'uncommon', 'rare', 'rare', 'rare', 'prismatic', 'prismatic', 'super', 'storm', 'uncommon'];
    const sold = (S.shopSold || {})[id + '|' + S.day] || [];
    return tiers.slice(0, s.singles).map((rar, i) => ({ i, name: POOL[Math.floor(r() * POOL.length)], rarity: rar, price: Math.max(1, Math.round(VALUE[rar] * MARKUP)), sold: sold.includes(i) }));
  }
  // Hinweis im Laden: frisch erschienenes Set (die ersten sieben Tage) und das nächste mit Erscheinungstag
  const relNote = () => { const d = (S && S.day) || 1, fresh = PACKS.filter(p => RELEASE[p.id] > 1 && unlocked(p) && d - RELEASE[p.id] < 7), nx = nextRelease();
    // Das Community-Set ist kein Set neuer Karten (QUESTS.md › Mikoto): „Out this week“ statt „New“, unbenannt mit Arbeitstitel
    const comm = (p) => p.id === 'community', nm = (p) => comm(p) ? packLabel(p) : p.name, n = setName();
    const t = [].concat(fresh.map(p => comm(p) ? 'Out this week: ' + nm(p) + '.' : 'New this week: ' + p.name + '!'),
      nx ? ['Next set: ' + nm(nx.pack) + (comm(nx.pack) && !(n && n.named(S)) ? ', working title' : '') + ', out on day ' + nx.day + '.'] : []);
    return t.length ? '<div class="note">' + esc(t.join(' ')) + '</div>' : ''; };
  // Werbetext des Community-Sets: Chucks Satz von seinem Aushang (QUESTS.md › Mikoto; STORY.setname.BLURB), solange es im Regal liegt
  const blurb = (list) => { const n = setName(); return n && n.BLURB && list.some(p => p.id === 'community') ? '<div class="note">' + esc(packLabel(PACK_BY_ID.community) + ': "' + n.BLURB + '" (Chuck Kaboom)') + '</div>' : ''; };
  async function shop(id) {
    unlockAudio(); sfx('ui_prompt_open', .35); ensure(); await load();
    const s = SHOPS[id], o = $('overlay'); o.hidden = false;
    const draw = () => {
      o.innerHTML = '<div><h2>' + esc(s.name) + '</h2><div class="note">' + esc(s.note) + ' · You have <span class="ppc-coin">' + S.coins + ' SC</span></div>'
        + (s.packs ? '<div class="hh">BOOSTERS</div>' + relNote() + blurb(shopPacks(id)) + '<div class="ppc-packs">' + shopPacks(id).map(p => '<button data-buy="' + p.id + '"' + (S.coins < PACK_PRICE ? ' disabled' : '') + '>' + esc(packLabel(p)) + ' — ' + PACK_PRICE + ' SC</button>').join('') + '</div>' : '')
        + (s.singles ? '<div class="hh">SINGLES TODAY</div><div class="ppc-grid" id="ppcS"></div>' : '')
        + (s.buys ? '<div class="hh">SELL</div><div class="note">Only copies your deck does not use. They pay ' + Math.round(s.buys * 100) + ' % of a card\'s value.</div><div id="ppcSell"></div>' : '')
        + '<div class="ppc-detail" id="ppcDet" hidden></div><p><button id="ovok">Leave the shop</button></p></div>';
      $('ovok').onclick = () => { o.hidden = true; o.innerHTML = ''; };
      const det = $('ppcDet');
      if (s.packs) o.querySelectorAll('[data-buy]').forEach(b => { b.onclick = () => { const p = PACK_BY_ID[b.dataset.buy]; if (!p || S.coins < PACK_PRICE) return; const k = packItem(p); mutate(x => { x.coins -= PACK_PRICE; x.items[k] = (x.items[k] || 0) + 1; }); sfx('shop_purchase', .5); draw(); }; });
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
  window.deckPanel = () => { open(); };
  $('bDeck').onclick = () => open('deck');
  // Kartenbild in der Einblendung: im Spiel das echte Kartenbild (cardImageUrl des Hauptspiels); fehlt es oder lädt es nicht,
  // das Motiv aus dem Atlas, ganzzahlig doppelt groß auf einer Leinwand (ohne Glättung), sonst ein Kartenrücken-Muster.
  const artCanvas = (n, k) => {
    const c = card(n), cv = document.createElement('canvas'); cv.width = 76 * k; cv.height = 51 * k;
    cv.style.cssText = 'width:' + (76 * k) + 'px;height:' + (51 * k) + 'px;flex:0 0 auto;border:3px solid var(--edge);image-rendering:pixelated;background:var(--bg)';
    const src = artCrop(n);
    if (src) { const im = new Image(); im.onload = () => { const g = cv.getContext('2d'); g.imageSmoothingEnabled = false; const r = src.whole ? fit(0, 0, im.naturalWidth, im.naturalHeight) : src.r; g.drawImage(im, r[0], r[1], r[2], r[3], 0, 0, 76 * k, 51 * k); }; im.src = src.url; }
    else { const g = cv.getContext('2d'); for (let y = 0; y < 51 * k; y += 4) for (let x = 0; x < 76 * k; x += 4) { g.fillStyle = ((x + y) / 4) % 2 ? '#291f3d' : '#1a1a2e'; g.fillRect(x, y, 4, 4); } }
    return cv;
  };
  // Eintrag [Name, Anzahl, Seltenheit, o]: o.head / o.body ersetzen Überschrift und Zeile („Card received“, Name), z. B. bei Tauschgeschäften
  io.revealCards = async (list) => { ensure(); await load(); for (const [n, k, r, o] of list) {
    const t = toast('up', (o && o.head) || 'Card received', (o && o.body != null) ? esc(o.body) : esc(n) + (r && r !== 'common' ? ' · ' + esc(LABEL[r] || r) : '') + (k > 1 ? ' ×' + k : ''));
    // Die Kartenbilder des Spiels gibt es nicht als Dateien: der Karten-Shim des HAUPTFENSTERS fängt `/cards/…`-Quellen ab und lässt die
    // Karte zeichnen. Ein <img> dieses iframes sieht den Shim nicht (eigener Prototyp) und bekäme nur einen 404 — darum das Bild mit dem
    // `Image` des Hauptfensters anfordern und das fertige Bild auf eine eigene Leinwand kopieren (der Blob im Shim-Cache kann später verfallen).
    t.prepend(cardPic(n, r, 'height:128px;width:auto;flex:0 0 auto;border:3px solid var(--edge);image-rendering:pixelated'));
    setTimeout(() => t.remove(), 7000);
  } };
  // Kartenbild als Element: erst das Motiv (artCanvas), dann die fertige Karte aus dem Hauptfenster (siehe oben). css: Stil des fertigen Bilds.
  // Auch für Kartenwahlen (choose() in _tail.html, Optionen mit `card`).
  const cardPic = (n, r, css) => {
    let url = null, P = null; try { if (window.parent && window.parent !== window && window.parent.cardImageUrl) { P = window.parent; url = P.cardImageUrl(n); if (url && P.ppRarityUrl) url = P.ppRarityUrl(url, r, true); } } catch (e) {}
    const ph = artCanvas(n, 2); ph.classList.add('cardpic-ph');   // Motiv in fester, ganzzahliger Größe, bis die Karte da ist
    if (url) {
      const im = new P.Image();
      im.onload = () => {
        if (!im.naturalWidth) return;
        const cv = document.createElement('canvas'); cv.width = im.naturalWidth; cv.height = im.naturalHeight; cv.className = 'cardpic';
        const g = cv.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(im, 0, 0);
        if (css) cv.style.cssText = css;
        if (ph.isConnected) ph.replaceWith(cv); else ph._pp = cv;
      };
      im.src = url;
    }
    return ph;
  };
  io.cardPic = (n, r) => { ensure(); return cardPic(n, r || 'common', ''); };
  // Läden: die Theke im Laden ist eine anklickbare Stelle auf der Karte (statt eines Knopfes unter der Textbox)
  const SHOP_COUNTER = { campus_store: [5, 7], card_shop: [3, 16] };
  const COUNTER_PEOPLE = { card_shop: ['mika', 'dex'] };
  // Person hinter der Theke: ein Figurenobjekt (Ortsobjekte wie in mapPeople, _tail.html), das jetzt gilt und auf der Ladenkarte steht
  const counterPerson = (id, room) => {
    const ids = COUNTER_PEOPLE[id]; if (!ids || typeof W === 'undefined' || typeof cmpCond !== 'function') return null;
    for (const who of ids) for (const [lid, loc] of Object.entries(W.locations)) for (const o of (loc.objects || [])) {
      if (o.sprite !== who || !Array.isArray(o.spot) || o.spot[0] !== room) continue;
      try { if (cmpCond(S, o.when)) return Object.assign({}, o, { at: lid }); } catch (e) {}
    }
    return null;
  };
  (window.ppSpotProviders = window.ppSpotProviders || []).push(() => {
    const out = [];
    for (const id of Object.keys(SHOPS)) {
      let room = null; try { room = CMAP && CMAP.inner ? CMAP.inner(id) : null; } catch (e) {}
      const at = SHOP_COUNTER[id]; if (!room || !at) continue;
      // Verkauft der Laden (noch) nicht, spricht die Theke die Person dahinter an (Spielgestalter 8.12.2026: derselbe Dialog wie bei Mika,
      // keine Info-Box): wer gerade dort steht (COUNTER_PEOPLE, in dieser Reihenfolge; auch Rallye-Figuren aus RL.npc). Sonst die Info-Box.
      const who = shopOpen(id) ? null : counterPerson(id, room);
      out.push({ id: 'shop:' + id + (shopOpen(id) ? '' : who ? ':talk' : ':closed'), label: shopOpen(id) ? 'Browse ' + SHOPS[id].name : who ? (who.label || SHOPS[id].name) : SHOPS[id].name + ' (not selling yet)', map: room, tx: at[0], ty: at[1],
        act: () => { if (shopOpen(id)) { shop(id); return; } const w = counterPerson(id, room); if (w && typeof talkTo === 'function') { sfx('ui_prompt_open', .4); talkTo(w); return; } showPanel(SHOPS[id].name, SHUT[id] || '<p>Closed to you for now.</p>'); } });
    }
    return out;
  });
  // Testhilfe im Flags-Fenster: Läden freischalten, Booster dazulegen
  const baseDebug = $('bDebug').onclick;
  $('bDebug').onclick = () => {
    baseDebug(); const p = $('pbody'); if (!p) return;
    const b = document.createElement('p'); b.innerHTML = '<button id="ppcT1">Test: unlock all shops (town too)</button> <button id="ppcT2">Test: +1 old Booster Pack</button> <button id="ppcT4">Test: +1 of each pack type</button> <button id="ppcT3">Test: +100 SC</button>';
    p.append(b);
    $('ppcT1').onclick = () => { mutate(s => { for (const id of Object.keys(SHOPS)) s.flags['shop_open_' + id] = true; s.flags.town_shops_open = true; }); refresh(); };
    $('ppcT2').onclick = () => { mutate(s => { s.items[BOOSTER] = (s.items[BOOSTER] || 0) + 1; }); };
    $('ppcT3').onclick = () => { mutate(s => { s.coins += 100; }); };
    $('ppcT4').onclick = () => { mutate(s => { for (const p of PACKS) { const k = packItem(p); s.items[k] = (s.items[k] || 0) + 1; } }); };
  };
  // Läden als Orte bekannt machen, Zustand früh anlegen
  for (const id of Object.keys(SHOPS)) if (W.locations[id]) Object.assign(W.locations[id], { shop: id });
  const t0 = setInterval(() => { if (S) { ensure(); save(); clearInterval(t0); } }, 200);
  load();
  window.PPCards = { ensure, problems, rules, open, shop, openBooster, load, SHOPS, decks, setDecks, syncDecks: () => syncDecks(S), artCss, artInto,
    PACKS, packItem, packLabel, label, packFor, isPack, packKeys, packCount, poolOf, unlocked, openPacks, nextRelease, RELEASE, weighted,
    card, artDiv, rtag, showDetail, cardTile, LABEL, maskFn,
    poolNow: () => POOL || null, banned, shopOpen };   // poolNow: alle Kartennamen mit Motiv, sobald load() fertig ist (sonst null)   // Kartenanzeige für andere Fenster (Friday Night Draft, fnd.js)
})();
