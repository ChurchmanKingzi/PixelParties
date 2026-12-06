<script>/* 95-rewards.js */
// BELOHNUNGEN MIT KARTEN (Spielgestalter 6.12.2026): „JEDE Miniquest und Aufgabe am Schwarzen Brett soll (eventuell neben anderen
// Rewards) IMMER auch mindestens eine appropriate Karte einbringen.“ Bausteine für alle Aufgaben, Jobs, Märkte und Pakete:
//   STORY.reward.card(names, o)   → Schritt: EINE Karte aus der Themenliste names (passend zur Aufgabe), Seltenheit gewürfelt nach
//                                   o.table (Standard JOB) oder fest o.rarity; o.from = Figur, von der die Kopie stammt.
//   STORY.reward.cards(list, o)   → Schritt: mehrere Würfe, list = [[names, table|rarity], …]
//   STORY.reward.bulk(n, table)   → Schritt: n Zufallskarten aus dem ganzen Kartenpool (Wochenmarkt-Bulk, Kartenbrot)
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
  bulk: (n, table) => ({ cards: () => { const p = pool(), out = {}; for (let i = 0; i < n; i++) { const c = p[Math.floor(Math.random() * p.length)], r = roll(table || "BULK"); out[c + "|" + r] = (out[c + "|" + r] || 0) + 1; }
    return Object.entries(out).map(([k, v]) => { const [c, r] = k.split("|"); return [c, v, r]; }); } }),
};
if (typeof window !== "undefined" && window.addEventListener) window.addEventListener("load", () => { try { window.PPCards && window.PPCards.load(); } catch (e) {} });
})();
</script>
