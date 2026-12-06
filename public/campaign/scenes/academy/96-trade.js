// Pixel Academy — Kampagne, Tag 1 (Überfahrt und Ankunft auf Caldera Key).
// Stand aus dem Artefakt „Academy Playtest“. Dieser Unterordner wird vom Story-Modus (app-campaign.jsx) NICHT geladen; spielbar ist die Academy als eigener Modus unter public/academy/ (Quelle: academy/, Einstieg app-academy.jsx).
// Beim Übertragen: helpers.story (= { world, scenes }) und helpers.data (Personen, Bezeichnungen; siehe data.json) muss der Lader bereitstellen;
// io.popup({ type: 'aff' | 'met' | 'deck', … }) ist optional (ohne es entfallen nur die Einblendungen).
// Der Runner muss Texte als Funktion erlauben (text: (s) => …, ausgewertet mit dem Spielstand) und beim card-Schritt die Seltenheit (rarity) beachten; s.deck = Rowans aktuelles Deck, s.owned = Sammlung je Seltenheit.
const STORY = helpers.story, DATA = helpers.data;
const { AFF, MET, DECK, NOTE, REL, PHOTO, DECKCOUNT, WORDS, ALPHA, CHAL, CHALLENGE, CHAL_ASK, CHAL_PORCH, CHAL_OPEN, LEARN, TELL, WITNESS, FEEL, KNOWS, HEARD, OPINION } = helpers;
// FERNHANDEL UND KARTENTAUSCH (Runde 7, Agent „Post“): Angebote „Karte A gegen Karte B“ an drei Stellen.
//   1. POST: „The Mainland Swap Sheet“ an Catis Schalter (Option „Ask about mainland trades“ in 96-mail.js). Sechs Sammler vom
//      Festland, jede Woche vier neue Angebote. Rowan schickt seine Kopie für 2 SC Porto ab; die Gegenkarte kommt mit der ersten
//      Fähre ab drei Tagen später zu Cati (STORY.post.send, Brief „packet“ mit einem Zettel des Sammlers).
//   2. BRETT: Zettel unter „Trade offers“ am Schwarzen Brett auf dem Campus (drei je Woche, Studierende) und am Aushang in der Stadt
//      (drei je Woche, Leute aus Port Mulligan) über den Haken von 96-jobs.js (STORY.jobs.board.extra). Tausch sofort.
//   3. MITSCHÜLER: „Want to trade cards?“ im Gespräch, sobald Rowan ihr Deck kennt (deck_known_<id>). Sie wollen eine Karte aus IHREM
//      Deck, die Rowan übrig hat, und geben eine Karte aus ihrem Deck; einmal je Woche und Person; Zuneigung +1 (beim ersten Tausch +2).
// Regeln: dieselbe Seltenheit hin und zurück („whatever copy you send is the copy you get back“), nur Common bis Spectral (Storm,
//   Stained und Umbra brauchen ein Motiv mit Maske). Getauscht wird nur eine ÜBRIGE Kopie: Besitz minus der höchsten Nutzung in
//   irgendeinem Deck (S.deck und S.decks, je Seltenheit nach deck.rar), es geht nie eine Kopie verloren, die ein Deck braucht.
//   Die Wahl der Kopie: Fenster mit Kartenbildern (io.fx("trade"), installiert beim Laden der Seite), sonst Auswahl im Text.
// Angebote: jede Woche neu (Saat s.vars.trade_seed + Woche), ungefähr die Hälfte will eine Karte, die Rowan gerade übrig hat;
//   die Gegenkarte ist möglichst eine, die er noch nicht besitzt.
// ZUSTAND: s.trade = { wk, off: { post: [], campus: [], town: [] }, done: { angebotId: Tag }, met: { id: n }, n, log: [[A, B, r, wo, Tag]] }.
// VARS: trade_seed, tr_offer (laufendes Angebot), tr_rar (gewählte Kopie). Keine Flags, keine Gegenstände.
// API: STORY.trade.offers(s, place), find(s, id), spare(s, name) → { total, by: { seltenheit: n } }, postOpen(s).
(function (world, scene) {
const ALIAS = (id) => (typeof DATA !== "undefined" && DATA.alias && DATA.alias[id]) || undefined;
const SAY = (id, text) => ({ say: id, text, alias: ALIAS(id) }), ME = (text) => ({ say: "rowan", text }), N = (text) => ({ text });
const ORD = ["common", "uncommon", "rare", "prismatic", "super", "storm", "spectral", "stained", "umbra"];
const OK_R = new Set(["common", "uncommon", "rare", "prismatic", "super", "spectral"]);
const LBL = { common: "Common", uncommon: "Uncommon", rare: "Rare", prismatic: "Prismatic", super: "Super Rare", storm: "Storm Rare", spectral: "Spectral", stained: "Stained Rare", umbra: "Umbra" };
const WK = (s) => Math.floor(((s.day || 1) - 1) / 7);
const hash = (str) => { let h = 7; for (let i = 0; i < str.length; i++) h = (Math.imul(h, 31) + str.charCodeAt(i)) >>> 0; return h; };
const rng = (seed) => { let x = (seed >>> 0) || 1; return () => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; }; };

// ── Übrige Kopien (alle Decks beachten) ──
const CG = () => STORY.cardGift || {};
const ownedOf = (s) => s.owned || (CG().build ? CG().build(s).owned : {});
const decksOf = (s) => { const out = [], d0 = s.deck || (CG().build ? CG().build(s).deck : null); if (d0) out.push(d0);
  for (const d of s.decks || []) if (d && (!d0 || d.id !== d0.id)) out.push(d); return out; };
const useOf = (d, n) => {
  const tot = ((d.main || {})[n] || 0) + ((d.potions || {})[n] || 0) + ((d.heroes || []).indexOf(n) >= 0 ? 1 : 0), by = {}, rar = d.rar || {};
  for (const z of ["main", "potions"]) { const m = (rar[z] || {})[n]; if (m) for (const [r, k] of Object.entries(m)) by[r] = (by[r] || 0) + k; }
  const hi = (d.heroes || []).indexOf(n), hr = hi >= 0 && rar.heroes && rar.heroes[hi] ? rar.heroes[hi].hero : null;
  if (hr && hr !== "common") by[hr] = (by[hr] || 0) + 1;
  const nc = Object.values(by).reduce((a, b) => a + b, 0); by.common = Math.max(0, tot - nc); return { tot, by };
};
const spare = (s, n) => {
  const o = ownedOf(s)[n] || {}, total = Object.values(o).reduce((a, k) => a + (k > 0 ? k : 0), 0);
  let maxTot = 0; const maxBy = {};
  for (const d of decksOf(s)) { const u = useOf(d, n); maxTot = Math.max(maxTot, u.tot); for (const [r, k] of Object.entries(u.by)) maxBy[r] = Math.max(maxBy[r] || 0, k); }
  const any = total - maxTot, by = {}; if (any < 1) return { total: 0, by };
  for (const r of ORD) { const k = Math.min((o[r] || 0) - (maxBy[r] || 0), any); if (k > 0 && OK_R.has(r)) by[r] = k; }
  return { total: Object.keys(by).length ? any : 0, by };
};
const spareNames = (s) => Object.keys(ownedOf(s)).filter(n => spare(s, n).total > 0).sort();
const pool = () => { try { if (STORY.reward && STORY.reward.pool) return STORY.reward.pool(); } catch (e) {} return ["Fighting", "Attack", "Heal"]; };

// ── Wer bietet an ──
const COLLECTORS = [
  { k: "ashworth", who: "Mr. P. Ashworth", town: "Lindmouth", ad: "Gentleman collector, forty years in the hobby, seeks", back: "\"With compliments. I trust the card arrives as described. Mine did. P. Ashworth (Mr.)\"" },
  { k: "tillybo", who: "Tilly and Bo", town: "Grayford", ad: "WE WANT (pleese)", back: "\"THANK YOU!!! Bo wanted to keep yours but I said a deal is a deal. From Tilly (and Bo).\"" },
  { k: "gullclub", who: "the Gull and Anchor Card Club", town: "Port Selby", ad: "Club secretary, on behalf of the members, wishes to acquire", back: "\"Received with thanks and minuted. The members voted to send this one in a double sleeve. Hon. Sec., G&A Card Club.\"" },
  { k: "reyes", who: "J. Reyes", town: "Hallow Mill", ad: "Night-shift player, slow replies, honest trades. Looking for", back: "\"Sorry it took a while. Nights. Good luck at the Academy, everyone here is jealous. J.\"" },
  { k: "agathe", who: "Sister Agathe", town: "St. Brennock's", ad: "For the convent's Thursday games, kindly offered in exchange:", back: "\"God bless, and thank you. The other sisters are going to be furious. Sr. A.\"" },
  { k: "lindqvist", who: "K. Lindqvist", town: "Northpoint", ad: "Grinding the ladder, need", back: "\"Trade received. If you're ever on the ladder at three in the morning, look for me. I'll be there. K.L.\"" },
];
const CAMPUS = ["a Rare Hall second-year", "somebody in Spectral Tower", "a Commons third-year", "\"the Friday drafter with the green sleeves\"", "a first-year in Uncommon House", "an anonymous note signed only with a drawing of a frog"];
const TOWN = ["the barman at the Mulligan", "a fisherman's kid from the harbor", "the girl at the bakery counter", "a sailor waiting for the Saturday boat", "a retired schoolteacher on Main Street", "a deckhand off the ferry"];
const STUDENTS = new Set("inya willas ashton baylee jessica georgie livvie marit nathan rana teobalt viktor noor pippa sunny tomi gideon brant dom saoirse kenji priya octavia bex wren felix sammy leona victoria ophelia eberhart magnus maisie mikoto fiona freya hedda tobias ed eloise trixie dmitri rafa cas junho anni lucas tariq sebastian imara tavita pilar thandi keoni zeynep shirin baraka gani branden".split(" "));

// ── Angebote erzeugen (wöchentlich, fest je Spielstand) ──
const TR = (s) => { const t = (s.trade = s.trade || {}); t.off = t.off || {}; t.done = t.done || {}; t.met = t.met || {}; t.n = t.n || 0; t.log = t.log || []; return t; };
const seed = (s) => { if (s.vars.trade_seed == null) s.vars.trade_seed = Math.floor(Math.random() * 1e9); return s.vars.trade_seed; };
function gen(s, place, k) {
  const R = rng(hash(place + "|" + WK(s) + "|" + seed(s))), P = pool(), sp = spareNames(s), own = ownedOf(s), out = [];
  const pk = (a) => a[Math.floor(R() * a.length)];
  for (let i = 0; i < k; i++) {
    let want = (i % 2 === 0 && sp.length) ? pk(sp) : pk(P);
    const fresh = P.filter(n => !own[n] && n !== want);
    let give = fresh.length ? pk(fresh) : pk(P); if (give === want) give = pk(P);
    if (!want || !give || give === want || out.some(o => o.want === want)) continue;
    const o = { id: place.charAt(0) + WK(s) + "_" + i, place, want, give };
    if (place === "post") { const c = COLLECTORS[Math.floor(R() * COLLECTORS.length)]; o.who = c.who; o.town = c.town; o.c = c.k; }
    else o.who = pk(place === "town" ? TOWN : CAMPUS);
    out.push(o);
  }
  return out;
}
function genClass(s, id) {
  const names = (CG().names ? CG().names(id) : []).filter(n => n), own = ownedOf(s), R = rng(hash("k|" + id + "|" + WK(s) + "|" + seed(s)));
  const want = names.filter(n => spare(s, n).total > 0); if (!want.length) return null;
  const a = want[Math.floor(R() * want.length)], gives = names.filter(n => n !== a && !own[n]), g2 = gives.length ? gives : names.filter(n => n !== a);
  if (!g2.length) return null;
  return { id: "k_" + id + "_" + WK(s), place: "cls", npc: id, want: a, give: g2[Math.floor(R() * g2.length)] };
}
const ensure = (s) => { const t = TR(s); if (t.wk !== WK(s)) { t.wk = WK(s); t.off = { post: gen(s, "post", 4), campus: gen(s, "campus", 3), town: gen(s, "town", 3) }; t.cls = {}; } return t; };
const offers = (s, place) => (ensure(s).off[place] || []).filter(o => !TR(s).done[o.id]);
const clsOffer = (s, id) => { const t = ensure(s); if (!(id in t.cls)) t.cls[id] = genClass(s, id); const o = t.cls[id]; return o && !t.done[o.id] ? o : null; };
const find = (s, oid) => { const t = ensure(s); for (const L of Object.values(t.off)) for (const o of L || []) if (o.id === oid) return o; for (const o of Object.values(t.cls || {})) if (o && o.id === oid) return o; return null; };
const curO = (s) => find(s, (s.vars || {}).tr_offer);

const T = STORY.trade = STORY.trade || {};
Object.assign(T, { offers, find, spare, spareNames, clsOffer, postOpen: (s) => (s.day || 1) >= 2, LBL, OK_R, COLLECTORS });

// ── Der Tausch selbst ──
const UI = () => typeof window !== "undefined" && !!window.PPTradeUI;
const label = (o) => (o.place === "post" ? o.who + ", " + o.town : o.place === "cls" ? "[[" + o.npc + "|them]]" : o.who);
scene("trade_do", { steps: [
  { run: (s) => { delete s.vars.tr_rar; } },
  { when: (s) => !curO(s), text: "The offer has been crossed out. Somebody got there first." },
  { when: (s) => !curO(s), end: true },
  { text: (s) => { const o = curO(s); return (o.place === "post" ? "On the sheet, from " + o.who + " in " + o.town + ": " : o.place === "cls" ? "" : "On the slip, from " + o.who + ": ") + (o.place === "cls" ? "Your " : "your ") + o.want + " for their " + o.give + ". Same rarity both ways: whatever copy you send is the copy you get back."; } },
  { when: (s) => spare(s, curO(s).want).total < 1, text: (s) => "You don't have a spare " + curO(s).want + ". Every copy you own is in one of your decks, and they stay there." },
  { when: (s) => spare(s, curO(s).want).total < 1, end: true },
  { when: (s) => curO(s).place === "post" && (s.coins || 0) < 2, text: "Postage to the mainland is two coins, and you don't have two coins." },
  { when: (s) => curO(s).place === "post" && (s.coins || 0) < 2, end: true },
  { when: UI, fx: "trade" },
  { when: (s) => !UI(), prompt: "Which copy do you trade?", choice: ORD.filter(r => OK_R.has(r)).map(r => ({ text: "The " + LBL[r] + " copy.", when: (s) => !!curO(s) && (spare(s, curO(s).want).by[r] || 0) > 0, steps: [{ set: { tr_rar: r } }] }))
    .concat([{ text: "Keep my cards." }]) },
  { when: (s) => !s.vars.tr_rar || !((spare(s, curO(s).want).by || {})[s.vars.tr_rar] > 0), run: (s) => { delete s.vars.tr_rar; } },
  { when: (s) => !s.vars.tr_rar, text: "You slide the card back into the box. Not this one." },
  { when: (s) => !s.vars.tr_rar, end: true },
  // Kopie A abgeben (aus der Sammlung, nie aus einem Deck), B bekommen
  { run: (s) => {
    const o = curO(s), r = s.vars.tr_rar, t = TR(s);
    if (!s.owned || !s.deck) { const b = CG().build ? CG().build(s) : { owned: {}, deck: null }; if (!s.owned) s.owned = b.owned; if (!s.deck && b.deck) s.deck = b.deck; }
    const own = s.owned[o.want] = s.owned[o.want] || {}; own[r] = Math.max(0, (own[r] || 0) - 1); if (!own[r]) delete own[r]; if (!Object.keys(own).length) delete s.owned[o.want];
    if (s.collection && s.collection[o.want]) { s.collection[o.want] = Math.max(0, s.collection[o.want] - 1); if (!s.collection[o.want]) delete s.collection[o.want]; }
    t.done[o.id] = s.day; t.n++; t.log.push([o.want, o.give, r, o.place === "cls" ? o.npc : o.place, s.day]); if (t.log.length > 60) t.log.shift();
    if (o.place === "post" && STORY.post && STORY.post.send) {
      const c = COLLECTORS.find(x => x.k === o.c) || COLLECTORS[0], P = STORY.post;
      P.send(s, { type: "trade", kind: "packet", at: P.nextFerry(s.day + 3), title: "from " + o.who + ", " + o.town, lines: [c.back, "Inside, in two sleeves: " + o.give + ", " + LBL[r] + ", exactly as promised."], card: [o.give, r] });
    }
  } },
  { when: (s) => curO(s).place === "post", coins: -2 },
  { when: (s) => curO(s).place === "post", say: "cati", text: (s) => "Cati weighs the padded envelope, writes the grams down, and drops it in the mainland sack. \"Two coins. " + curO(s).who + " gets it off the next boat. Theirs comes back on one after that, if they're honest.\" She glances at the address. \"" + curO(s).town + ". They're usually honest in " + curO(s).town + ".\"" },
  { when: (s) => curO(s).place === "post", ...LEARN("cati_7") },
  { when: (s) => curO(s).place !== "post", text: (s) => curO(s).place === "cls" ? "You swap cards across the table, both of you checking the rarity twice." : "The trade is done in the time it takes to tear off a tab: their card in a sleeve, pinned to the board with your name on it by the afternoon." },
  { when: (s) => curO(s).place !== "post", cards: (s) => [[curO(s).give, 1, s.vars.tr_rar]] },
  { when: (s) => curO(s).place === "cls", run: (s, io) => { const id = curO(s).npc, t = TR(s), first = !t.met[id]; t.met[id] = (t.met[id] || 0) + 1; const n = first ? 2 : 1;
    s.vars["aff_" + id] = (s.vars["aff_" + id] || 0) + n; if (io && io.popup) io.popup({ type: "aff", id, n, why: first ? "Your first card trade" : "A fair trade" }); } },
  { time: 5 }
] });

// ── Post: das Swap Sheet bei Cati ──
const cur = () => (typeof S !== "undefined" && S ? S : null);
const optOf = (o, back) => ({ text: o.want + " for " + o.give + " (" + (o.place === "post" ? o.who + ", " + o.town : o.who) + ")", hint: "Trade",
  steps: [{ run: (s) => { s.vars.tr_offer = o.id; } }, { scene: "trade_do" }], goto: back });
scene("trade_post", { steps: [
  { when: (s) => !s.flags.trade_sheet_seen, say: "cati", text: "\"The Mainland Swap Sheet.\" She unhooks a mimeographed page from a nail behind the counter. \"Comes with the Saturday boat. Collectors on the mainland who'd give a kidney for a card from Caldera Key. You send yours, they send theirs, I weigh both.\"" },
  { when: (s) => !s.flags.trade_sheet_seen, say: "cati", text: "\"Same rarity both ways, that's the sheet's rule. And nobody's ever cheated on it, which is more than I can say for net-whist.\"" },
  { when: (s) => !s.flags.trade_sheet_seen, ...LEARN("cati_4") },
  { flag: "trade_sheet_seen" },
  { text: (s) => { const L = offers(s, "post"); return L.length ? "This week's sheet has " + WORDS(L.length) + " offer" + (L.length === 1 ? "" : "s") + " still open. Postage is two coins." : "Every offer on this week's sheet has been crossed out. A new sheet comes on Monday's sorting."; } },
  { label: "m" },
  { prompt: "The Mainland Swap Sheet:", get choice() { const s = cur(); return (s ? offers(s, "post") : []).map(o => optOf(o, "m")).concat([{ text: "Hand the sheet back." }]); } }
] });

// ── Brett (96-jobs.js: STORY.jobs.board.extra) ──
STORY.jobs = STORY.jobs || {}; STORY.jobs.board = STORY.jobs.board || {}; STORY.jobs.board.extra = STORY.jobs.board.extra || [];
STORY.jobs.board.extra.push((s, where) => offers(s, where === "town" ? "town" : "campus").map(o => ({ id: o.id, hint: "Trade",
  title: "\"WANTED: " + o.want + ". Will swap " + o.give + ".\"",
  text: "A white card pinned with a red tack, from " + o.who + ". Same rarity both ways; tear off a tab and it's done.",
  steps: [{ run: (s2) => { s2.vars.tr_offer = o.id; } }, { scene: "trade_do" }] })));

// ── Mitschüler ──
STORY.talkExtra = STORY.talkExtra || [];
const LINES = [
  ["\"Trade? Yeah, go on. I'd give you my", "for your", "copy. Same rarity, straight swap.\""],
  ["\"Funny you ask. I've been after your", "for weeks, and I've got a spare", "you haven't got. Same rarity?\""],
  ["\"I'll trade. You've got one", "I want, and my", "is doing nothing in my binder. Same rarity, no takebacks.\""],
];
for (const id of STUDENTS) {
  scene("trade_k_" + id, { steps: [
    ME("\"Want to trade cards?\""),
    { run: (s) => { const o = clsOffer(s, id); s.vars.tr_offer = o ? o.id : ""; } },
    { when: (s) => !s.vars.tr_offer, say: id, text: "\"Not this week. You've got nothing spare I need, and I'm not giving anything away for free.\"" },
    { when: (s) => !s.vars.tr_offer, end: true },
    { say: id, text: (s) => { const o = curO(s), L = LINES[hash(id) % LINES.length];
      return L === LINES[0] ? L[0] + " " + o.give + " " + L[1] + " " + o.want + " " + L[2] : L[0] + " " + o.want + " " + L[1] + " " + o.give + " " + L[2]; } },
    { scene: "trade_do" },
    { when: (s) => !!(s.trade && s.trade.done && s.trade.done[s.vars.tr_offer]), say: id, text: "\"Pleasure. Don't tell anyone what I gave you for it.\"" },
    { run: (s) => { delete s.vars.tr_offer; delete s.vars.tr_rar; } }
  ] });
}
STORY.talkExtra.push((id) => !STUDENTS.has(id) ? null : [
  { text: "\"Want to trade cards?\"", hint: "Trade", when: (s) => !!(s.flags || {})["deck_known_" + id] && (s.day || 1) >= 2 && !!clsOffer(s, id), steps: [{ scene: "trade_k_" + id }] }
]);

// ── Fenster: welche Kopie (io.fx("trade")) ──
function install() {
  if (window.PPTradeUI || typeof io === "undefined" || typeof $ !== "function") return;
  const st = document.createElement("style");
  st.textContent = [
    ".trd-row{display:flex;gap:10px;align-items:flex-start;flex-wrap:wrap;margin:6px 0}",
    ".trd-side{flex:1 1 140px;padding:6px 8px;background:var(--bg);box-shadow:0 0 0 2px var(--edge);font-size:16px;color:var(--dim)}",
    ".trd-side b{color:var(--text);font-weight:400}",
    ".trd-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:6px;margin:6px 0}",
    ".trd-grid .ppc-card.on{box-shadow:0 0 0 2px var(--gold),0 0 0 4px #000}",
    ".trd-bar{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}",
  ].join("\n");
  document.head.append(st);
  const C = () => window.PPCards || {};
  async function pick() {
    const s = S, o = curO(s); if (!o) return;
    try { unlockAudio(); } catch (e) {}
    try { if (C().load) await C().load(); if (C().ensure) C().ensure(); } catch (e) {}
    const sp = spare(s, o.want), ov = $("overlay"); ov.hidden = false;
    try { sfx("ui_prompt_open", .35); } catch (e) {}
    return new Promise((res) => {
      let sel = null;
      const close = (r) => { ov.hidden = true; ov.innerHTML = ""; if (r) mutate(x => { x.vars.tr_rar = r; }); res(); };
      const tile = (n, sub, r) => { try { return C().cardTile(n, sub, r); } catch (e) { const d = document.createElement("div"); d.textContent = n; return d; } };
      const draw = () => {
        const who = o.place === "cls" ? (typeof tagName === "function" ? tagName(o.npc) : o.npc) : o.who + (o.town ? ", " + o.town : "");
        ov.innerHTML = '<div><h2>Trade: ' + esc(o.want) + ' for ' + esc(o.give) + '</h2><div class="note">From ' + esc(who) + '. Same rarity both ways: the copy you send decides the copy you get. Only copies none of your decks need.</div>'
          + '<div class="trd-row"><div class="trd-side" id="trdA"><b>You give</b><br></div><div class="trd-side" id="trdB"><b>You get</b><br></div></div>'
          + '<div class="note">Your spare copies of ' + esc(o.want) + ':</div><div class="trd-grid" id="trdG"></div>'
          + '<div class="trd-bar"><button id="trdGo"' + (sel ? '' : ' disabled') + '>' + (sel ? 'Trade the ' + esc(LBL[sel]) + ' copy' : 'Pick a copy') + '</button><button id="trdNo">Keep my cards</button></div></div>';
        $("trdA").append(tile(o.want, sel ? LBL[sel] : "your copy", sel || "common"));
        $("trdB").append(tile(o.give, sel ? LBL[sel] : "same rarity", sel || "common"));
        const G = $("trdG");
        for (const r of ORD) { const k = sp.by[r] || 0; if (!k) continue;
          const b = tile(o.want, LBL[r] + " · ×" + k + " spare", r); b.classList.add("ppc-card"); if (sel === r) b.classList.add("on");
          b.onclick = (e) => { e.stopPropagation(); try { sfx("ui_click", .4); } catch (er) {} sel = sel === r ? null : r; draw(); }; G.append(b); }
        if (!G.children.length) G.outerHTML = '<div class="note">No spare copy. Your decks need every one you own.</div>';
        $("trdGo").onclick = (e) => { e.stopPropagation(); if (!sel) return; try { sfx("ui_click", .4); } catch (er) {} close(sel); };
        $("trdNo").onclick = (e) => { e.stopPropagation(); try { sfx("ui_click", .4); } catch (er) {} close(null); };
      };
      draw();
    });
  }
  const fx0 = io.fx;
  io.fx = async (name, ms) => { if (name === "trade") return pick(); return fx0 ? fx0(name, ms) : undefined; };
  window.PPTradeUI = { pick };
}
if (typeof window !== "undefined" && window.addEventListener) window.addEventListener("load", () => { try { install(); } catch (e) { console.error("[Tausch] Fenster:", e); } });
})(defineWorld, defineScene);
