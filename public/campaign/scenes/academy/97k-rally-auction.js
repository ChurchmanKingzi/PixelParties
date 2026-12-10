// Pixel Academy — Kampagne, Tag 1 (Überfahrt und Ankunft auf Caldera Key).
// Stand aus dem Artefakt „Academy Playtest“. Dieser Unterordner wird vom Story-Modus (app-campaign.jsx) NICHT geladen; spielbar ist die Academy als eigener Modus unter public/academy/ (Quelle: academy/, Einstieg app-academy.jsx).
// Beim Übertragen: helpers.story (= { world, scenes }) und helpers.data (Personen, Bezeichnungen; siehe data.json) muss der Lader bereitstellen;
// io.popup({ type: 'aff' | 'met' | 'deck', … }) ist optional (ohne es entfallen nur die Einblendungen).
// Der Runner muss Texte als Funktion erlauben (text: (s) => …, ausgewertet mit dem Spielstand) und beim card-Schritt die Seltenheit (rarity) beachten; s.deck = Rowans aktuelles Deck, s.owned = Sammlung je Seltenheit.
const STORY = helpers.story, DATA = helpers.data;
const { AFF, MET, DECK, NOTE, REL, PHOTO, DECKCOUNT, WORDS, ALPHA, CHAL, CHALLENGE, CHAL_ASK, CHAL_PORCH, CHAL_OPEN, LEARN, TELL, WITNESS, FEEL, KNOWS, HEARD, OPINION, BOND, BONDV, ROWAN_BED, ROWAN_BED_SPOT } = helpers;
// TOWN RALLY: STATION „auction“ — DIE FISCHAUKTION (Spielgestalter 6./7.12.2026). Kern: 97-rally.js (STORY.rally = RL).
//   · Festes Ereignis um 18:00 (rl_auction_call im Kern, nach der dritten Murmel): Rowan wird zur Fischhalle gerufen, wo auch er gerade ist.
//     EINE Chance. Tomasz „Ox“ Wierzbicki versteigert zwei Lose gegen Rally Tokens: (1) eine Kiste mit Karten für die Rallye-Box,
//     (2) die Murmel. Murmel gewonnen → RL.MARBLE("auction"); verloren → RL.FAIL("auction"). Während der Auktion zählt der echte Timer
//     (RL.CLOCK(true)).
//   · BIETSPIEL in Runden (Auswahl): Rowan bietet +1, springt +2, wartet, oder fragt Ashton/Victoria (kostet keine Runde). Danach bietet
//     höchstens EIN Rivale (feste, lesbare Muster unten in RIV). Bietet niemand, ruft Ox „going once“, „going twice“, beim dritten Mal
//     „sold“. Die Tafel oben (#rlAuc, Pixelrahmen, Palette) zeigt Los, Preis in Münzen, Höchstbieter und die drei Lampen.
//   · MUSTER (Lösung, für Prüfende; Spielgestalter 8.12.2026: Preise etwa verdoppelt, seit es 24 Fundstellen gibt): Los 1 — Freya ruft
//     einmal „sechs“, Magnus bietet +1 bis 9, gibt aber auf, sobald Rowan einmal gesprungen ist: Sprung auf 2, Freya 6, Rowan 7 →
//     zugeschlagen für 7. Los 2 — Inya bietet NUR, wenn Rowan vorn liegt (bis 6; ist Rowan gesprungen, bis 20), Livvie eröffnet nie und
//     bietet sonst +1 bis 8, Jessica bietet einmal beim ersten „going twice“ den Preis +2 (mindestens 4): warten, warten (Jessica 4),
//     warten (Livvie 5), Rowan 6, Livvie 7, Rowan 8 → zugeschlagen für 8. Naiv (immer sofort +1) kostet es deutlich mehr; Springen verliert.
//     Die günstigsten Wege sind per Durchsuchung aller Bietfolgen geprüft (Scratchpad).
//   · Münzen in der Stadt (andere Dateien, 24 Funde + 4 Leute) reichen für etwa 15–25 bis zum Abend; um 18:00 hat man meist 12–20.
(function (world, scene) {
const W = STORY.world, L = W.locations, RL = STORY.rally;
if (!RL || !RL.station) return;
const CC_ = (s, w) => w == null ? true : typeof w === "function" ? !!w(s) : (typeof cmpCond === "function" ? cmpCond(s, w) : true);
const DA = () => (typeof DATA !== "undefined" && DATA.alias) || {};
const N = (text, o) => Object.assign({ text }, o || {});
const SAY = (id) => (text, o) => Object.assign({ say: id, text, alias: DA()[id] }, o || {});
const ME = (text) => ({ say: "rowan", text });
const OX = SAY("tomasz"), V = SAY("victoria"), A = SAY("ashton");
const met = (s, id) => !!((s && s.flags) || {})["met_" + id];
const first = (id) => (typeof DATA !== "undefined" && DATA.people[id] && DATA.people[id].first) || (W.cast[id] && W.cast[id].name) || id;
const who = (s, id) => met(s, id) ? first(id) : "the " + String(DA()[id] || "student").replace(/^./, (c) => c.toLowerCase());
const Who = (s, id) => { const t = who(s, id); return t.charAt(0).toUpperCase() + t.slice(1); };
const WORD = (n) => ["nothing", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen"][n] || String(n);
const snd = (n, v, d) => { const go = () => { try { sfx(n, v); } catch (e) {} }; if (d) setTimeout(go, d); else go(); };

RL.station({ id: "auction", name: "Fish Auction", place: "fish_market", host: "tomasz", color: "red", once: true,
  clue: "At six the Ox sells what the sea brought in. Bring brass, not silver.",
  note: "Six o'clock sharp at the fish market on the harbor. Bid with Rally Tokens. One chance." });

// ═══════════ Zustand der Auktion ═══════════
// a = RL.sst(s, "auction"): lot (1|2), p (Preis), lead (Bieter-ID oder ""), c (Rufe 0–3), j (Rowan ist bei diesem Los gesprungen),
//   used: { freya, jessica } (einmalige Gebote), who/line (Rivalengebot dieser Runde), sold (Los zugeschlagen), lot1 / won / done, paid
const AU = (s) => RL.sst(s, "auction");
const LOTS = { 1: "A crate of cards for the rally box", 2: "The lava-glass marble" };
// Rivalen in fester Reihenfolge; bid(a) → neues Gebot oder 0. Höchstens einer bietet pro Runde.
const RIV = {
  1: [
    { id: "freya", bid: (a) => !a.used.freya && a.lead !== "freya" && a.p < 6 ? (a.used.freya = 1, 6) : 0 },
    { id: "magnus", bid: (a) => a.lead !== "magnus" && !a.j && a.p + 1 <= 9 ? a.p + 1 : 0 },
  ],
  2: [
    { id: "inya", bid: (a) => a.lead === "rowan" && a.p + 1 <= (a.j ? 20 : 6) ? a.p + 1 : 0 },
    { id: "livvie", bid: (a) => a.lead && a.lead !== "livvie" && a.p + 1 <= 8 ? a.p + 1 : 0 },
  ],
};
// Sonderbieter beim ersten „going twice“ eines Loses (einmal)
const SPECIAL = { 2: { id: "jessica", bid: (a) => !a.used.jessica && a.lead !== "jessica" ? (a.used.jessica = 1, Math.max(4, a.p + 2)) : 0 } };
const LINES = {
  freya: (p) => "\"" + WORD(p).replace(/^./, c => c.toUpperCase()) + "!\" A single shout from the back. Then she drinks her probably-lemonade and looks at nobody.",
  magnus: (p) => "A hand goes up without the tablet going down. \"" + WORD(p).replace(/^./, c => c.toUpperCase()) + ".\"",
  inya: (p) => "\"" + WORD(p).replace(/^./, c => c.toUpperCase()) + ".\" She doesn't look at Ox. She looks at you.",
  livvie: (p) => "The clipboard goes up, the pencil pointing at the ceiling. \"" + WORD(p).replace(/^./, c => c.toUpperCase()) + ".\"",
  jessica: (p) => "A lace glove lifts, unhurried, exactly as Ox draws breath. \"" + WORD(p).replace(/^./, c => c.toUpperCase()) + ", please.\"",
};
const RIVAL_IDS = ["freya", "magnus", "inya", "livvie", "jessica"];
const leadName = (s, id) => !id ? "nobody yet" : id === "rowan" ? "the Herrings" : who(s, id);

// Runde: Rowans Gebot schon eingetragen (oder nicht); jetzt die Rivalen, dann Ox' Ruf
const round = (s) => { const a = AU(s); a.who = ""; a.line = "";
  for (const r of RIV[a.lot] || []) { const n = r.bid(a); if (n) { a.p = n; a.lead = r.id; a.c = 0; a.who = r.id; a.line = LINES[r.id](n); return; } }
  a.c = (a.c || 0) + 1;
  if (a.c === 2 && SPECIAL[a.lot]) { const r = SPECIAL[a.lot], n = r.bid(a); if (n) { a.p = n; a.lead = r.id; a.c = 0; a.who = r.id; a.line = LINES[r.id](n); return; } }
  if (a.c >= 3 && a.lead) a.sold = 1;
  if (a.c >= 3 && !a.lead) a.sold = 1;   // niemand: Los geht zurück in die Kiste
};
const rowanBid = (k) => (s) => { const a = AU(s); a.p = (a.p || 0) + k; a.lead = "rowan"; a.c = 0; if (k > 1) a.j = 1; };
const canBid = (k) => (s) => { const a = AU(s); return a.lead !== "rowan" && RL.tokens(s) >= (a.p || 0) + k; };
const newLot = (n) => (s) => { const a = AU(s); a.lot = n; a.p = 0; a.lead = ""; a.c = 0; a.j = 0; a.sold = 0; a.who = ""; a.line = ""; a.used = a.used || {}; a.tellA = 0; a.tellV = 0; };

// ═══════════ Tafel oben (Pixelrahmen, Palette, Münzsymbole als Canvas) ═══════════
const CSS = "#rlAuc{position:fixed;left:50%;top:100px;margin-left:-180px;width:360px;z-index:40;background:#12101f;color:#ebdcc1;padding:6px 8px;font-family:inherit;" +
  "box-shadow:0 0 0 3px #a89370,0 0 0 6px #12101f;font-size:17px;line-height:1.3;pointer-events:none}" +
  "#rlAuc .t{color:#fbc86a}#rlAuc .row{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-top:4px}" +
  "#rlAuc canvas{width:20px;height:20px;image-rendering:pixelated}#rlAuc .lamp{padding:1px 5px;background:#3e3e51;color:#7e7d9b;box-shadow:0 0 0 2px #12101f}" +
  "#rlAuc .lamp.on{background:#b5171c;color:#ffffff;animation:rlAucBlink 0.6s steps(1) infinite}#rlAuc .lamp.sold{background:#29663f;color:#ffffff}" +
  "@keyframes rlAucBlink{0%{background:#b5171c}50%{background:#6a1c14}}";
const coin = () => { const c = document.createElement("canvas"); c.width = 10; c.height = 10; c.setAttribute("data-pp-px", "aus");
  const g = c.getContext("2d"); g.imageSmoothingEnabled = false;
  for (let y = 0; y < 10; y++) for (let x = 0; x < 10; x++) { const dx = x - 4.5, dy = y - 4.5, r = Math.sqrt(dx * dx + dy * dy); if (r > 4.8) continue;
    g.fillStyle = r > 3.9 ? "#8b5b04" : (dx + dy < -2 ? "#fbc86a" : "#d1a148"); g.fillRect(x, y, 1, 1); }
  g.fillStyle = "#8b5b04"; g.fillRect(4, 3, 2, 4); g.fillRect(3, 4, 4, 1); return c; };
let cssDone = false;
const panel = (off) => {
  if (typeof document === "undefined" || typeof S === "undefined" || !S) return;
  let el = document.getElementById("rlAuc");
  if (off) { if (el) el.remove(); return; }
  if (!cssDone) { cssDone = true; const e = document.createElement("style"); e.textContent = CSS; document.head.appendChild(e); }
  if (!el) { el = document.createElement("div"); el.id = "rlAuc"; document.body.appendChild(el); snd("ui_prompt_open", .35); }
  const a = AU(S);
  el.innerHTML = "<div class=\"t\">Lot " + (a.lot || 1) + ": " + (LOTS[a.lot] || "") + "</div>" +
    "<div class=\"row\">Price: <span class=\"pr\"></span> " + (a.p || 0) + "</div>" +
    "<div class=\"row\">High bid: " + leadName(S, a.lead) + " · you hold " + RL.tokens(S) + "</div>" +
    "<div class=\"row\"><span class=\"lamp" + (a.c >= 1 && !a.sold ? " on" : "") + "\">ONCE</span><span class=\"lamp" + (a.c >= 2 && !a.sold ? " on" : "") + "\">TWICE</span>" +
    "<span class=\"lamp" + (a.sold ? " sold" : "") + "\">SOLD</span></div>";
  const pr = el.querySelector(".pr"); const n = Math.min(12, a.p || 0); for (let i = 0; i < n; i++) pr.appendChild(coin());
};
RL.fx("rl:auc", async (io, arg) => { panel(arg === "off"); });
// Ruf mit Klang: Glocke (ping) für „going once/twice“, Hammer (heavy_impact) für „sold“
RL.fx("rl:call", async () => { if (typeof S === "undefined" || !S) return; const a = AU(S);
  if (a.sold) { snd("heavy_impact", .55); snd("ping", .3, 140); } else if (a.c >= 1) { snd("ping", .4); if (a.c >= 2) snd("ping", .4, 220); } panel(); });
RL.fx("rl:bid", async () => { snd("gold_gain", .3); panel(); });

// ═══════════ Hinweise der Begleiter ═══════════
const TELL_A = {
  1: ["\"Magnus has a number, and the number's in that tablet. Nine, I'd wager. But he only trusts the model while the room behaves. Jump the price once, and he'll decide the model's broken and fold. Watch.\"",
    "\"Freya shouts one number and goes home. It's charming. Let her.\""],
  2: ["\"Look at Inya, Vance. She isn't bidding for the marble, she's bidding against you. The moment you're on top, she's there, but only up to six. Jump, and it's personal: she'll go all the way out of spite.\"",
    "\"The clipboard girl, Livvie, priced it at eight. She'll never start the bidding. Somebody else always has to start it for her.\""],
};
const TELL_V = {
  1: ["\"Miss Nordlicht said she always says her number once. Six.\" Victoria watches the girl with the bottle. \"She will not say a second number.\"",
    "\"The boy with the tablet bids one more each time. He has not looked up once. I think he is reading, not watching.\""],
  2: ["\"Miss Montclair has not moved since we came in. She is waiting for something.\" A pause. \"Mr. Wierzbicki says 'going twice' very loudly. I think she is waiting for that.\"",
    "\"Nobody wants to be first. Everyone here is waiting for someone else to be first.\""],
};
const ask = (T, k) => (s) => { const a = AU(s), key = k === "a" ? "tellA" : "tellV"; const L_ = T[a.lot] || []; const i = (a[key] || 0) % L_.length; a[key] = (a[key] || 0) + 1; return L_[i]; };

// ═══════════ Szene ═══════════
const RIVAL_SAY = RIVAL_IDS.map(id => ({ when: (s) => AU(s).who === id, say: id, alias: DA()[id], text: (s) => AU(s).line }));
const CALL = [
  { when: (s) => !AU(s).who && !AU(s).sold && AU(s).c === 1, say: "tomasz", fx: "rl:call", text: (s) => "\"" + (AU(s).lead ? WORD(AU(s).p).replace(/^./, c => c.toUpperCase()) + " to " + leadName(s, AU(s).lead) + "! " : "Nobody? ") + "Going ONCE!\"" },
  { when: (s) => !AU(s).who && !AU(s).sold && AU(s).c === 2, say: "tomasz", fx: "rl:call", text: (s) => "\"" + (AU(s).lead ? WORD(AU(s).p).replace(/^./, c => c.toUpperCase()) + "! " : "") + "Going TWICE!\" The whole hall holds its breath, which smells of fish." },
  { when: (s) => !!AU(s).who, fx: "rl:bid" },
];
const MENU = (lot) => ({ prompt: (lot === 1 ? "The crate" : "The marble"), choice: [
  { text: "Bid one more.", when: canBid(1), steps: [{ run: rowanBid(1) }, { fx: "rl:bid" }, { say: "rowan", text: (s) => "You raise your hand. \"" + WORD(AU(s).p).replace(/^./, c => c.toUpperCase()) + ".\"" }] },
  { text: "Jump: bid two more.", when: canBid(2), steps: [{ run: rowanBid(2) }, { fx: "rl:bid" }, { say: "rowan", text: (s) => "\"" + WORD(AU(s).p).replace(/^./, c => c.toUpperCase()) + "!\" Loud, so the whole hall hears it." }] },
  { text: "Wait.", steps: [N((s) => AU(s).lead === "rowan" ? "You keep your hand down. The bid is yours; let it sit." : "You keep your hand down and watch the room.")] },
  { text: "Ask Ashton about the room.", goto: "ask", steps: [{ say: "ashton", text: ask(TELL_A, "a") }] },
  { text: "Ask Victoria what she sees.", goto: "ask", steps: [{ say: "victoria", text: ask(TELL_V, "v") }] },
] });
// Bietrunden eines Loses als Schrittfolge mit eigenen Sprungmarken
const LOT = (n) => [
  { label: "lot" + n }, { run: newLot(n), fx: "rl:auc" },
  { label: "r" + n },
  { fx: "rl:auc" },
  Object.assign(MENU(n), {}),
  { run: (s) => round(s) },
  ...RIVAL_SAY,
  ...CALL,
  { when: (s) => !AU(s).sold, jump: "r" + n },
];
// Wiedereinstieg nach einer Frage an die Begleiter (kostet keine Runde)
const ASK_BACK = [{ label: "ask" }, { when: (s) => AU(s).lot === 1, jump: "r1" }, { when: (s) => AU(s).lot === 2, jump: "r2" }];

scene("rl_auction", { steps: [
  { run: (s) => { RL.st(s).phase = "auction"; const a = AU(s); a.used = {}; a.start = s.minutes; } },
  RL.CLOCK(true),
  N("Somewhere on the harbor a handbell clangs, and doesn't stop: six o'clock. Every rally team in Port Mulligan turns at once, like a flock."),
  N("The fish market's big doors stand open. The day's catch is gone; the slabs are hosed down and steaming, and on the auction block, where the cod went this morning, stand a battered crate and a little dish with something red in it."),
  { fx: "fadeout", ms: 400 },
  { goto: "fish_market", travel: 0 },
  { fx: "fadein", ms: 400 },
  // Ox stellt sich nur vor, wenn Rowan ihn noch nicht kennt (Spielstand; Spielgestalter 8.12.2026)
  OX("\"RALLY! Gather in, gather in, mind the drain!\" A man the size of a door, in a rubber apron, beats a wooden mallet on the block. \"Tomasz Wierzbicki. Ox. Every year the council gives me the rally lots, and every year I sell them like fish: fast, loud, and no crying.\"", { alias: "Huge man in a rubber apron", when: (s) => !met(s, "tomasz") }),
  Object.assign({ when: (s) => !met(s, "tomasz") }, MET("tomasz", "Tomasz \"Ox\" Wierzbicki")),
  OX("\"RALLY! Gather in, gather in, mind the drain!\" Ox beats a wooden mallet on the block, rubber apron and all. \"Every year the council gives me the rally lots, and every year I sell them like fish: fast, loud, and no crying.\"", { when: (s) => met(s, "tomasz") }),
  OX("\"Two lots. Rally Tokens only, no money, no favors, no grandmothers. Bid with your hand, nice and high. When I say SOLD, it's sold.\""),
  { show: ["inya", "magnus", "livvie"], for: 1 },
  N((s) => "The hall is full: the Gulls by the ice chest, " + who(s, "inya") + " perfectly still; the Marlins at the front, " + who(s, "magnus") + " on his tablet; the Eels by the door, " + who(s, "livvie") + " with her clipboard up."),
  { show: "jessica", for: 1 },
  N((s) => "The Crabs, the Oysters, a dozen others. " + Who(s, "jessica") + " stands by a pillar with her parasol furled, as if the auction were a concert."),
  A("\"I've been to Sotheby's, Vance. This is louder. I love it.\" He leans in. \"Ask me about anybody. I've been watching people since I was four.\""),
  V("", { text: (s) => "\"I shall count the tokens.\" She counts them twice. \"We have " + WORD(RL.tokens(s)) + ". You may ask me what I notice. I notice a great deal.\"" }),
  { when: (s) => RL.tokens(s) === 0, say: "ashton", text: "\"No tokens. Then we watch, darling, and look rich. It's what my family does best.\"" },
  // ── Los 1: Kiste mit Karten ──
  OX("\"Lot one! A crate from the council's cupboard: cards for your rally box! Two of them, your choice when you win! Who'll start me? Anybody start me?\""),
  ...LOT(1),
  { run: (s) => { const a = AU(s); a.lot1 = a.lead || ""; a.lot1p = a.p; } },
  { fx: "rl:call" },
  { when: (s) => AU(s).lot1 === "rowan", say: "tomasz", text: (s) => "\"SOLD! To the Herrings, for " + WORD(AU(s).p) + "!\" The mallet comes down so hard the dish on the block jumps." },
  { when: (s) => AU(s).lot1 === "rowan", run: (s) => { const p = AU(s).p; RL.st(s).tok = Math.max(0, RL.tokens(s) - p); }, text: (s) => "You count " + WORD(AU(s).lot1p) + " brass tokens into Ox's enormous palm. He opens the crate for you: Commons, smelling faintly of herring." },
  ...RL.PICK({ prompt: "First card from the crate." }).map(st => Object.assign({}, st, { when: st.when ? ((s) => AU(s).lot1 === "rowan" && CC_(s, st.when)) : ((s) => AU(s).lot1 === "rowan") })),
  ...RL.PICK({ prompt: "Second card from the crate." }).map(st => Object.assign({}, st, { when: st.when ? ((s) => AU(s).lot1 === "rowan" && CC_(s, st.when)) : ((s) => AU(s).lot1 === "rowan") })),
  { when: (s) => !!AU(s).lot1 && AU(s).lot1 !== "rowan", say: "tomasz", text: (s) => "\"SOLD! To " + leadName(s, AU(s).lot1) + ", for " + WORD(AU(s).p) + "!\" Bang." },
  { when: (s) => !AU(s).lot1, say: "tomasz", text: "\"Nobody? Back in the cupboard, then. The council will be crushed.\"" },
  { fx: "rl:auc|off" },
  { when: (s) => AU(s).lot1 === "magnus", say: "magnus", text: "\"Within the model.\" He doesn't look up." },
  // ── Los 2: die Murmel ──
  OX("\"Lot two! The one you came for!\" He holds the little dish up to the light. The marble in it is the deep red of a harbor lamp. \"Lava glass, from the crater, one of ten! Who'll start me?\""),
  ...LOT(2),
  { run: (s) => { const a = AU(s); a.won = a.lead === "rowan" ? 1 : 0; a.paid = a.won ? a.p : 0; a.done = 1; } },
  { fx: "rl:call" },
  { when: (s) => !!AU(s).won, say: "tomasz", text: (s) => "\"SOLD! The marble, to the Herrings, for " + WORD(AU(s).p) + "!\" BANG. The dish jumps, the marble rolls, and Ox catches it between two fingers the size of sausages." },
  { when: (s) => !!AU(s).won, run: (s) => { RL.st(s).tok = Math.max(0, RL.tokens(s) - AU(s).paid); } },
  { when: (s) => !!AU(s).won, show: "victoria", for: 1 },
  { when: (s) => !!AU(s).won, text: "He drops it into Victoria's hand, since she's the one holding it out." },
  { when: (s) => !!AU(s).won, ...RL.MARBLE("auction") },
  { when: (s) => !!AU(s).won, say: "victoria", text: "\"Red.\" She closes her hand around it. \"I do not like auctions. I liked this one.\"" },
  { when: (s) => !!AU(s).won, say: "ashton", text: "\"A Beaumont-Lyle has never bought anything so cheaply in his life. I feel liberated.\"" },
  { when: (s) => !AU(s).won && !!AU(s).lead, say: "tomasz", text: (s) => "\"SOLD! The marble, to " + leadName(s, AU(s).lead) + ", for " + WORD(AU(s).p) + "!\" BANG." },
  { when: (s) => !AU(s).won && !AU(s).lead, say: "tomasz", text: "\"Nobody? NOBODY? Then it goes back to the council, and they can explain it to the mayor.\"" },
  { fx: "rl:auc|off" },
  { when: (s) => !AU(s).won, ...RL.FAIL("auction") },
  { when: (s) => !AU(s).won && AU(s).lead === "inya", say: "inya", text: "\"Mine.\" She doesn't even look at the marble. She looks at you." },
  { when: (s) => !AU(s).won, say: "victoria", text: "\"The auction is closed to us now. There will be a line through it on the sheet.\" She looks at the sheet as if it might argue. \"There are other stations.\"" },
  { when: (s) => !AU(s).won, say: "ashton", text: "\"Outbid at a fish auction. Clemmie must never know. Come on, Vance: five from what's left.\"" },
  { run: (s) => { RL.st(s).phase = "on"; } },
  RL.CLOCK(false),
  { fx: "rl:auc|off" },
  { mapTo: ["harbour", 13, 22] },
  { end: true },
  ...ASK_BACK,
] });
})(defineWorld, defineScene);
