<script>/* 95-rewards.js */
// BELOHNUNGEN MIT KARTEN (Spielgestalter 6.12.2026): „JEDE Miniquest und Aufgabe am Schwarzen Brett soll (eventuell neben anderen
// Rewards) IMMER auch mindestens eine appropriate Karte einbringen.“ Bausteine für alle Aufgaben, Jobs, Märkte und Pakete:
//   STORY.reward.card(names, o)   → Schritt: EINE Karte aus der Themenliste names (passend zur Aufgabe), Seltenheit gewürfelt nach
//                                   o.table (Standard JOB) oder fest o.rarity; o.from = Figur, von der die Kopie stammt.
//   STORY.reward.cards(list, o)   → Schritt: mehrere Würfe, list = [[names, table|rarity], …]
//   STORY.reward.bulk(n, table)   → Schritt: n Zufallskarten aus dem ganzen Kartenpool (Wochenmarkt-Bulk, Kartenbrot)
//   STORY.reward.distinct(n, key) → Schritt: n verschiedene Commons, die über key (s.vars[key]) noch nie kamen
//   STORY.reward.roll(table)      → Seltenheit würfeln; Tabellen: JOB, QUEST, BIG, BULK, BREAD
// Seltenheit ist eine Eigenschaft der gesammelten Kopie (rarities.js ORDER); Storm/Stained/Umbra brauchen ein Motiv mit Maske und
// kommen deshalb in keiner Tabelle vor. Der Kartenpool wird beim Laden der Seite geholt (PPCards.load, cards-ui.js).
(function () {
const T = {
  JOB: { common: 72, uncommon: 22, rare: 6 },                       // Job Board, kleine Aufträge
  QUEST: { uncommon: 60, rare: 32, prismatic: 8 },                  // Miniquest mit mehreren Schritten
  BIG: { rare: 45, prismatic: 35, super: 20 },                      // große Kette (Tauschkette, Stapellauf …)
  BULK: { common: 95, uncommon: 3, rare: 2 },                       // Wochenmarkt-Bulkpaket (Spielgestalter)
  BREAD: { common: 88, uncommon: 9, rare: 3 },                      // Kartenbrot der Bäckerei
};
const roll = (table) => {
  if (typeof table === "string" && !T[table]) return table;          // feste Seltenheit
  const t = typeof table === "string" ? T[table] : (table || T.JOB);
  const sum = Object.values(t).reduce((a, b) => a + b, 0); let r = Math.random() * sum;
  for (const [k, v] of Object.entries(t)) { if ((r -= v) < 0) return k; }
  return Object.keys(t)[0];
};
const one = (names) => { const a = (Array.isArray(names) ? names : [names]).filter(Boolean); return a[Math.floor(Math.random() * a.length)] || null; };
const fallback = () => {                                              // solange cards.json noch lädt: Karten aus bekannten Decks
  const D = (STORY.cardGift && STORY.cardGift.decks) || {}; const out = [];
  for (const d of Object.values(D)) for (const k of ["m", "a", "p"]) for (const n of (d && d[k]) || []) out.push(n);
  return out.length ? out : ["Fighting"];
};
const pool = () => { const C = window.PPCards; const p = C && C.poolNow ? C.poolNow() : null; if (!p && C && C.load) C.load(); return p && p.length ? p : fallback(); };
const R = STORY.reward = {
  T, roll, one, pool,
  card: (names, o) => { o = o || {}; return { cards: () => [[one(names), o.n || 1, o.rarity || roll(o.table)]], from: o.from }; },
  cards: (list, o) => { o = o || {}; return { cards: () => list.map(([names, t]) => [one(names), 1, roll(t)]), from: o.from }; },
  // distinct(n, key, rarity): n verschiedene Karten, die über diese Quelle (s.vars[key]) noch nie kamen — Schicht-Zugaben
  // (Spielgestalter 6.12.2026: „jedes Mal Karten als Zusatzbelohnungen; nur Commons, und immer verschiedene“). Ist der Pool
  // durch, beginnt die Liste von vorn.
  distinct: (n, key, rarity) => ({ cards: (s) => { const v = (s.vars = s.vars || {}); let seen = new Set(v[key] = v[key] || []);
    let p = pool().filter(c => !seen.has(c)); if (p.length < n) { v[key] = []; p = pool().slice(); }
    const out = []; for (let i = 0; i < n && p.length; i++) { const c = p.splice(Math.floor(Math.random() * p.length), 1)[0]; out.push([c, 1, rarity || "common"]); v[key].push(c); }
    return out; } }),
  bulk: (n, table) => ({ cards: () => { const p = pool(), out = {}; for (let i = 0; i < n; i++) { const c = p[Math.floor(Math.random() * p.length)], r = roll(table || "BULK"); out[c + "|" + r] = (out[c + "|" + r] || 0) + 1; }
    return Object.entries(out).map(([k, v]) => { const [c, r] = k.split("|"); return [c, v, r]; }); } }),
};
// ── Gemischte Belohnungen (Spielgestalter 6.12.2026: „Jobs sollten auch Packs, mehrere Karten, Kleidung, Sleeves, Geschenke und alles
// mögliche andere als Belohnungen liefern können“) ──
// STORY.reward.give(list, o) → Schritte. list = Einträge (beliebig gemischt), o.from = Figur (Herkunft der Karten, Signatur-Booster):
//   { card: [Namen], table|rarity }        eine Karte aus der Themenliste     { cards: [[Namen, table|rarity], …] }  mehrere Würfe
//   { bulk: n, table }                     n Zufallskarten                    { coins: n }
//   { pack: "random"|"signature"|<id>, n } Booster (nur freigeschaltete Sets; "signature" = Set des Decks von o.from, cards-ui.js packFor)
//   { item: "Name", n }                    Gegenstand, Geschenk oder Trinket (alles liegt in s.items; Name exakt wie in den Sprite-Dateien)
//   { sleeve: <id> | [ids] | "random" }    Sleeve (window.PPSleeveBox; schon vorhandene werden übersprungen, notfalls ein anderer)
//   { recipe: <id> }                       Rezept (95-recipes.js: STORY.recipes.take)
//   { clothes: <id>, name }                Kleidungsstück (clothes.js: STORY.clothes.give; id aus dessen Katalog CAT). Fehlt das System
//                                          (Artefakt ohne clothes.js), wird es in s.vars.clothes_owed vorgemerkt und später übernommen.
const PK = () => (typeof window !== "undefined" && window.PPCards) || null;
const packName = (kind, from) => { const C = PK(); if (!C) return "Booster Pack"; let p = null;
  if (kind === "signature" && C.packFor) p = C.packFor(from); else if (kind && kind !== "random" && C.PACKS) p = C.PACKS.find(x => x.id === kind) || null;
  if (!p && C.weighted) p = C.weighted(); return p && C.packItem ? C.packItem(p) : "Booster Pack"; };
const sleeveList = () => { try { return (window.PPSleeves || []).map(x => x.id); } catch (e) { return []; } };
const hasSleeve = (id) => { try { return !!(window.PPSleeveBox && window.PPSleeveBox.has(id)); } catch (e) { return false; } };
const sleeveName = (id) => { try { const x = (window.PPSleeves || []).find(v => v.id === id); return x ? x.name : id; } catch (e) { return id; } };
// Mehrzahl-Stücke („Hob's spare oilskin trousers“) heißen „They are …“; „A pair of …“ bleibt Einzahl
const CL_PL = (n) => !!n && !/^a pair\b/i.test(n) && /\b(trousers|shoes|boots|leathers|waders|spikes|leggings|plimsolls|sneakers|glasses|bottoms|slippers|clogs|stripes)\b/i.test(n);
R.give = (list, o) => { o = o || {}; const out = [];
  for (const e of [].concat(list || [])) {
    if (!e) continue;
    if (e.card) out.push(R.card(e.card, { table: e.table, rarity: e.rarity, n: e.n, from: o.from }));
    if (e.cards) out.push(R.cards(e.cards, { from: o.from }));
    if (e.bulk) out.push(R.bulk(e.bulk, e.table));
    if (e.coins) out.push({ coins: e.coins });
    if (e.item) out.push({ item: e.item, n: e.n || 1 });
    if (e.pack) for (let i = 0; i < (e.n || 1); i++) out.push({ item: () => packName(e.pack, o.from), n: 1 });
    if (e.sleeve) out.push({ run: (s) => { const want = e.sleeve === "random" ? sleeveList() : [].concat(e.sleeve);
        const free = want.filter(id => !hasSleeve(id)), pool = free.length ? free : sleeveList().filter(id => !hasSleeve(id));
        const id = pool.length ? pool[Math.floor(Math.random() * pool.length)] : null; s.vars._rw_sleeve = id || "";
        try { if (id && window.PPSleeveBox) window.PPSleeveBox.give(id); } catch (err) {} } },
      { when: (s) => !!(s.vars || {})._rw_sleeve, text: (s) => "(New card sleeve: " + sleeveName(s.vars._rw_sleeve) + ". It is in your Pockets.)" });
    if (e.recipe) out.push({ run: (s) => { const Rc = STORY.recipes; if (Rc && Rc.take) Rc.take(s, e.recipe); } });
    if (e.clothes) out.push({ run: (s) => { const C = STORY.clothes; if (C && C.give) { try { C.give(e.clothes); return; } catch (err) {} }
        const L = (s.vars.clothes_owed = s.vars.clothes_owed || []); if (L.indexOf(e.clothes) < 0) L.push(e.clothes); } },
      { text: "(" + (e.name || "A piece of clothing") + (CL_PL(e.name) ? ". They are in your Pockets, under Clothes. Put them on whenever you like.)" : ". It is in your Pockets, under Clothes. Put it on whenever you like.)") });
  }
  return out; };
if (typeof window !== "undefined" && window.addEventListener) window.addEventListener("load", () => { try { window.PPCards && window.PPCards.load(); } catch (e) {} });
})();
</script>
