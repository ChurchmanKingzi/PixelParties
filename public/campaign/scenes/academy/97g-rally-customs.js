// Pixel Academy — Kampagne, Tag 1 (Überfahrt und Ankunft auf Caldera Key).
// Stand aus dem Artefakt „Academy Playtest“. Dieser Unterordner wird vom Story-Modus (app-campaign.jsx) NICHT geladen; spielbar ist die Academy als eigener Modus unter public/academy/ (Quelle: academy/, Einstieg app-academy.jsx).
// Beim Übertragen: helpers.story (= { world, scenes }) und helpers.data (Personen, Bezeichnungen; siehe data.json) muss der Lader bereitstellen;
// io.popup({ type: 'aff' | 'met' | 'deck', … }) ist optional (ohne es entfallen nur die Einblendungen).
// Der Runner muss Texte als Funktion erlauben (text: (s) => …, ausgewertet mit dem Spielstand) und beim card-Schritt die Seltenheit (rarity) beachten; s.deck = Rowans aktuelles Deck, s.owned = Sammlung je Seltenheit.
const STORY = helpers.story, DATA = helpers.data;
// TOWN RALLY, Station „customs“ (Murmel pearl): Zollhaus an der Werft, Gastgeberin Kerensa Voss (96-shipyard.js). Kern: 97-rally.js.
//   · Logikrätsel „Frachtbriefe“: Auf dem Karren stehen Kisten für die Fähre. Zu jeder Kiste drei Papiere: das Manifest des Absenders,
//     die Ladeliste des Fährzahlmeisters und Kerensas Wiegeschein. Der Wiegeschein und die Tafel an der Wand (feste Fakten: Fährtage,
//     Gewicht eines Boosters, Leergewicht der Kiste, Playset = vier Karten) stimmen immer; in Manifest und Ladeliste ist GENAU EINE Zeile
//     falsch. Rowan markiert sie (eigenes Overlay, Pixelart-Papiere mit harten Rahmen wie RL.sheet, Stempel fällt in ganzen Pixeln, Ton).
//   · Zwei richtig markierte Kisten = Murmel. Falsch markiert: Kerensa nimmt die Papiere zurück, die nächste Kiste ist ein ANDERER Satz
//     (SETS, sieben Sätze; zuerst ungesehene, nie derselbe zweimal hintereinander). Wiederholen beliebig, keine Lösung nach Fehlversuchen.
//     „Ask Victoria“ gibt je Satz einen Denkanstoß, nie die Zeile.
//   · Uhr: RL.CLOCK(true) während des Overlays (echte Zeit zählt), danach RL.CLOCK(false).
//   · Belohnung: RL.MARBLE("customs"), RL.PICK (1 aus 3), 2 Rally Tokens.
// ZUSTAND: RL.sst(s, "customs") = { intro, solved (0–2), seen: [Satz-Ids], cur, res: "ok"|"no"|"quit", why, wins }.
(function (world, scene) {
const RL = STORY.rally;
if (!RL || !RL.station) return;
const ID = "customs";
const SAY = (id) => (text, o) => Object.assign({ say: id, text }, o || {});
const N = (text, o) => Object.assign({ text }, o || {});
const Ke = SAY("kerensa"), Vi = SAY("victoria"), As = SAY("ashton");
const SS = (s) => RL.sst(s, ID);
const MET_ = (s, id) => !!(s.flags || {})["met_" + id];

RL.station({ id: ID, name: "Customs House", place: "w_customs", host: "kerensa", color: "pearl",
  clue: "Where everything on the island is weighed, and nothing is shaken.", note: "The Customs House at the shipyard. Bring your reading eyes." });
RL.npc("kerensa", "w_customs", ["shipyard__6", 9, 5], "rl_customs");

// ═══════════ Rätselsätze ═══════════
// docs[0] Manifest (Absender), docs[1] Ladeliste der Fähre, docs[2] Wiegeschein (immer richtig). bad: [Dokument, Zeile] der falschen Zeile.
// Eindeutigkeit (geprüft 8.12.2026): Die falsche Zeile muss der Wand oder dem Wiegeschein WIDERSPRECHEN, nicht nur unbelegt sein; jede
// andere Zeile ist belegt oder mit beidem verträglich. Sonst wäre jede unbelegte Zeile ein gleich guter Kandidat (darum „nothing else“
// bei twins: ohne das könnte Kiste 11 auch Booster enthalten; und „Count“ statt „Declared count“ bei playsets: eine Angabe darüber,
// was jemand erklärt hat, kann wahr sein, obwohl die Zahl falsch ist).
const FACTS = ["The ferry crosses on Wednesdays and Saturdays. Never on other days.", "One sealed Booster Pack weighs 22 g.",
  "An empty standard card crate weighs 1,500 g.", "A playset is four copies of one card.", "Kerensa's ticket is always right."];
const SETS = [
  { id: "packs", crate: "Crate 7", bad: [0, 1],
    docs: [{ t: "Shipper's manifest", by: "Harrow & Sons, card wholesalers, mainland", l: ["Crate 7: Booster Packs, sealed", "Count: 50 packs", "Posted: Monday", "To: The Sleeve & Binder, Main Street"] },
      { t: "Ferry cargo list", by: "Purser, MV Kittiwake", l: ["Crate 7, one, \"cards (sealed)\"", "Came over: Wednesday ferry", "Seal no. 2207, intact"] },
      { t: "Customs ticket", by: "K. Voss", l: ["Crate 7, seal 2207, intact", "Gross weight: 2,380 g", "Crate, empty: 1,500 g", "Weighed: Wednesday"] }],
    hint: "\"Take the crate away from the weight. Then divide what is left.\"",
    why: "\"Two thousand three hundred and eighty, less the crate: eight hundred and eighty grams. Forty packs. Not fifty. Somebody in Harrow rounded up.\"" },
  { id: "thursday", crate: "Crate 3", bad: [1, 1],
    docs: [{ t: "Shipper's manifest", by: "Pell's Paper Goods, mainland", l: ["Crate 3: Deck boxes, 12", "Posted: Tuesday", "To: Coin-Op Cove, Harbor"] },
      { t: "Ferry cargo list", by: "Purser, MV Kittiwake", l: ["Crate 3, deck boxes", "Came over: Thursday ferry", "Seal no. 5130, intact"] },
      { t: "Customs ticket", by: "K. Voss", l: ["Crate 3: 12 deck boxes, counted", "Seal 5130, intact", "Weighed: Thursday morning"] }],
    hint: "\"Read the wall before you read the papers. The wall has a list of days on it.\"",
    why: "\"There is no Thursday ferry. There has never been a Thursday ferry. It came on Wednesday and sat in my shed overnight, as crates do.\"" },
  { id: "twins", crate: "Crates 11 and 12", bad: [1, 1],
    docs: [{ t: "Shipper's manifest", by: "Harrow & Sons, card wholesalers, mainland", l: ["Crate 11: Card sleeves, 600", "Crate 12: Booster Packs, 24", "Posted: Saturday"] },
      { t: "Ferry cargo list", by: "Purser, MV Kittiwake", l: ["Crate 11: sleeves", "Crate 11: booster packs", "Came over: Wednesday ferry"] },
      { t: "Customs ticket", by: "K. Voss", l: ["Crate 11: 600 sleeves, nothing else", "Crate 12, net: 528 g", "Both seals intact"] }],
    hint: "\"Two crates went on that ferry. Count the numbers on them, not what is inside.\"",
    why: "\"Two crates, both called eleven. The boosters were in twelve. Five hundred and twenty-eight grams, twenty-four packs, exactly as declared.\"" },
  { id: "playsets", crate: "One binder", bad: [1, 1],
    docs: [{ t: "Shipper's manifest", by: "A. Penrose, private seller, mainland", l: ["Binder: 9 playsets of Commons", "Total: 36 cards", "Including: Summoning Magic, four"] },
      { t: "Ferry cargo list", by: "Purser, MV Kittiwake", l: ["One binder, cards", "Count: 40 cards", "Came over: Saturday ferry"] },
      { t: "Customs ticket", by: "K. Voss", l: ["Binder: 36 cards, counted", "Commons only", "Weighed: Saturday"] }],
    hint: "\"Four copies make a set. Nine sets make a number. Only one of these papers has a different number.\"",
    why: "\"Nine playsets. Thirty-six cards. The purser wrote forty because forty is a nicer number. Round numbers are for people who stopped counting.\"" },
  { id: "seal", crate: "Crate 4", bad: [1, 1],
    docs: [{ t: "Shipper's manifest", by: "Harrow & Sons, card wholesalers, mainland", l: ["Crate 4: Booster Packs, 30", "Seal no. 4471", "Posted: Thursday"] },
      { t: "Ferry cargo list", by: "Purser, MV Kittiwake", l: ["Crate 4, cards", "Seal no. 4417, intact", "Came over: Saturday ferry"] },
      { t: "Customs ticket", by: "K. Voss", l: ["Crate 4, seal 4471, intact", "Gross weight: 2,160 g", "Weighed: Saturday"] }],
    hint: "\"Somebody copied a number in a hurry. Read every digit, in order.\"",
    why: "\"Four four seven one. The purser wrote four four one seven. Same seal, a tired hand. The weight agrees: thirty packs.\"" },
  { id: "spectral", crate: "Lot 9", bad: [0, 2],
    docs: [{ t: "Shipper's manifest", by: "House clearance, mainland", l: ["Lot 9: bulk cards, unsorted", "To: Merrick Sloane, Market Square", "Rarities: Commons only"] },
      { t: "Ferry cargo list", by: "Purser, MV Kittiwake", l: ["Lot 9, one box", "Came over: Wednesday ferry", "Seal no. 3318, intact"] },
      { t: "Customs ticket", by: "K. Voss", l: ["Lot 9, seal 3318, intact", "Inside: 25 cards, counted", "24 Commons, 1 Spectral (foil)"] }],
    hint: "\"The ticket says what was inside. Find the paper that promised something else.\"",
    why: "\"Commons only, it says. One of them is a Spectral foil. Nobody lied on purpose. Nobody looked. That is worse.\"" },
  { id: "dates", crate: "Crate 2", bad: [1, 0],
    docs: [{ t: "Shipper's manifest", by: "Pell's Paper Goods, mainland", l: ["Crate 2: Card sleeves, 400", "Posted: Thursday the 9th", "To: Quigley & Daughter, Main Street"] },
      { t: "Ferry cargo list", by: "Purser, MV Kittiwake", l: ["Came over: Wednesday the 8th", "Crate 2, sleeves", "Seal no. 6062, intact"] },
      { t: "Customs ticket", by: "K. Voss", l: ["Crate 2: 400 sleeves, counted", "Off the Saturday ferry", "Weighed: Saturday the 11th"] }],
    hint: "\"Put the three dates in a row. A crate cannot cross the water before it is posted.\"",
    why: "\"Posted Thursday, weighed Saturday, off the Saturday ferry. The purser has it crossing the day before it was posted. A very fast crate.\"" },
];
RL.CUSTOMS_SETS = SETS;
const pickSet = (s) => {
  const z = SS(s), seen = z.seen || [], last = z.cur;
  let pool = SETS.filter(x => seen.indexOf(x.id) < 0 && x.id !== last);
  if (!pool.length) { z.seen = []; pool = SETS.filter(x => x.id !== last); }
  return pool[Math.floor(Math.random() * pool.length)];
};

// ═══════════ Overlay ═══════════
const e_ = (t) => String(t == null ? "" : t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;" })[c]);
const sb = (t) => { try { return typeof sub === "function" ? sub(t) : t; } catch (e) { return t; } };
const CSS = ".rlCus{max-width:760px}.rlCus h2{margin:0 0 2px}.rlCus .sub{color:var(--dim);margin:0 0 10px;font-size:16px}" +
  ".rlCus .docs{display:flex;flex-wrap:wrap;gap:16px;margin:6px 6px 14px}" +
  ".rlCus .doc{flex:1 1 200px;position:relative;padding:8px 8px 10px;background:#ebdcc1;color:#12101f;box-shadow:0 0 0 3px #a89370,0 0 0 6px #12101f}" +
  ".rlCus .doc.f{background:#e2d8cb;box-shadow:0 0 0 3px #886c44,0 0 0 6px #12101f}.rlCus .doc.k{background:#e6e6e6;box-shadow:0 0 0 3px #a5b0c0,0 0 0 6px #12101f}" +
  ".rlCus .doc h3{margin:0;font-size:17px;font-weight:400;color:#12101f}.rlCus .doc .by{display:block;color:#59606e;font-size:14px;margin:0 0 6px;border-bottom:2px solid #ccb799;padding-bottom:4px}" +
  ".rlCus .ln{display:block;width:100%;text-align:left;margin:0;padding:3px 4px;background:transparent;color:#12101f;box-shadow:none;border:0;border-bottom:2px solid #ccb799;font-size:16px;line-height:1.15;cursor:pointer}" +
  ".rlCus .ln:hover{background:#f7e0b5}.rlCus .ln.on{background:#fbc86a;box-shadow:inset 0 0 0 2px #b5171c}.rlCus div.ln{cursor:default}.rlCus div.ln:hover{background:transparent}" +
  ".rlCus .facts{margin:0 6px 12px;padding:6px 8px;background:#12101f;box-shadow:0 0 0 2px #a89370;font-size:15px;color:#ccb799}.rlCus .facts b{font-weight:400;color:#fbc86a}" +
  ".rlCus .hint{min-height:20px;margin:0 6px 8px;color:#7bbeea;font-size:16px}.rlCus .row{display:flex;gap:8px;flex-wrap:wrap;margin:0 6px}" +
  ".rlCus .stamp{position:absolute;left:50%;top:38%;margin-left:-56px;width:112px;text-align:center;padding:2px 0;font-size:22px;background:#ebdcc1;pointer-events:none;animation:rlCusStamp .2s steps(4,end) both}" +
  ".rlCus .stamp.ok{color:#29663f;box-shadow:0 0 0 3px #29663f,0 0 0 5px #ebdcc1,0 0 0 7px #29663f}.rlCus .stamp.no{color:#b5171c;box-shadow:0 0 0 3px #b5171c,0 0 0 5px #ebdcc1,0 0 0 7px #b5171c}" +
  "@keyframes rlCusStamp{from{transform:translateY(-16px)}to{transform:translateY(0)}}";
let cssDone = false;
const ensureCss = () => { if (cssDone || typeof document === "undefined") return; cssDone = true; const e = document.createElement("style"); e.textContent = CSS; document.head.appendChild(e); };
const snd = (n, v, d) => { try { if (window.playSFX) window.playSFX(n, { dedupe: 0, category: null, volume: v, delay: d || 0 }); else sfx(n, v); } catch (e) {} };

RL.fx("rl:customs", async () => {
  if (typeof S === "undefined" || !S || typeof document === "undefined") return;
  const o = document.getElementById("overlay"); if (!o) return;
  ensureCss();
  const set = pickSet(S);
  mutate((s) => { const z = SS(s); z.cur = set.id; z.res = "quit"; z.why = ""; });
  const solved = SS(S).solved || 0;
  let sel = null, hinted = false;
  const draw = () => {
    let h = "<div class=\"rlCus\"><h2>Customs · " + e_(set.crate) + "</h2><p class=\"sub\">Crate " + (solved + 1) + " of 2 for the ferry. One line in the first two papers is not true. Mark it.</p>";
    h += "<div class=\"facts\"><b>On the wall:</b> " + FACTS.map(e_).join(" · ") + "</div><div class=\"docs\">";
    set.docs.forEach((d, i) => {
      h += "<div class=\"doc" + (i === 1 ? " f" : i === 2 ? " k" : "") + "\" data-d=\"" + i + "\"><h3>" + e_(d.t) + "</h3><span class=\"by\">" + e_(d.by) + "</span>";
      d.l.forEach((t, j) => { h += i === 2 ? "<div class=\"ln\">" + e_(t) + "</div>" : "<button class=\"ln" + (sel && sel[0] === i && sel[1] === j ? " on" : "") + "\" data-i=\"" + i + "\" data-j=\"" + j + "\">" + e_(t) + "</button>"; });
      h += "</div>";
    });
    h += "</div><div class=\"hint\" id=\"rlCusHint\">" + (hinted ? "Victoria: " + e_(set.hint) : "") + "</div><div class=\"row\"><button id=\"rlCusGo\"" + (sel ? "" : " disabled") + ">" + (sel ? "Hand Kerensa the marked line" : "Mark a line first") + "</button>" +
      "<button id=\"rlCusHelp\"" + (hinted ? " disabled" : "") + ">Ask Victoria</button><button id=\"rlCusOut\">Step away from the cart</button></div></div>";
    o.innerHTML = h;
    o.querySelectorAll("button.ln").forEach((b) => { b.onclick = (ev) => { ev.stopPropagation(); const p = [+b.dataset.i, +b.dataset.j]; sel = sel && sel[0] === p[0] && sel[1] === p[1] ? null : p; snd("ui_click", .4); draw(); }; });
  };
  o.hidden = false; draw(); snd("ui_prompt_open", .35);
  return new Promise((res) => {
    let done = false;
    const close = () => { o.hidden = true; o.innerHTML = ""; res(); };
    o.onclick = (ev) => {
      const t = ev.target; if (done || !t || !t.id) return;
      if (t.id === "rlCusHelp") { ev.stopPropagation(); hinted = true; snd("ui_click", .4); draw(); return; }
      if (t.id === "rlCusOut") { ev.stopPropagation(); done = true; snd("ui_cancel", .4); o.onclick = null; close(); return; }
      if (t.id === "rlCusGo" && sel) {
        ev.stopPropagation(); done = true;
        const ok = sel[0] === set.bad[0] && sel[1] === set.bad[1];
        mutate((s) => { const z = SS(s); z.res = ok ? "ok" : "no"; z.why = ok ? set.why : ""; z.seen = (z.seen || []).concat([set.id]); if (ok) z.solved = (z.solved || 0) + 1; });
        // Stempel: fällt in vier ganzen Schritten auf das markierte Papier; Aufprall-Ton zum Bildzeitpunkt des letzten Schritts
        const doc = o.querySelector(".doc[data-d=\"" + sel[0] + "\"]"); const st = document.createElement("div");
        st.className = "stamp " + (ok ? "ok" : "no"); st.textContent = ok ? "CLEARED" : "TRUE LINE"; if (doc) doc.appendChild(st);
        snd("ui_click", .3); snd(ok ? "heavy_impact" : "ui_error", ok ? .35 : .45, 190);
        if (ok) snd("ping", .4, 420);
        setTimeout(() => { o.onclick = null; close(); }, 1100);
      }
    };
  });
});

// ═══════════ Szene ═══════════
const Z = (f) => (s) => f(SS(s), s);
const OPEN = (s) => RL.open(s, ID);
const NOT_OPEN = (s) => !OPEN(s);
scene("rl_customs", { steps: [
  // nicht (mehr) spielbar
  { when: (s) => RL.has(s, ID), say: "kerensa", text: "\"Pearl marble, issued. Two crates, cleared.\" She does not look up from the scale. \"There is no ferry until Wednesday. You, however, may go now. Pleasantly.\"" },
  { when: (s) => !RL.has(s, ID) && RL.on(s) && RL.marbles(s) >= RL.NEED, say: "kerensa", text: "\"Five marbles. Declared and accounted for. The Market Square is expecting you, and I am expecting a parcel.\"" },
  { when: (s) => !RL.has(s, ID) && !RL.on(s), say: "kerensa", text: "\"The cart is locked for the evening. Customs closes on the minute, rally or no rally.\"" },
  { when: NOT_OPEN, end: true },
  // erstes Mal
  { when: Z(z => !z.intro), text: "The Customs House is busier than it should be at this hour. A handcart stands beside the brass scale, and on it two crates for the ferry, each with a sheaf of papers tied to the lid with string." },
  { when: (s) => !SS(s).intro && !MET_(s, "kerensa"), say: "kerensa", text: "\"Kerensa Voss. Customs.\" She looks your team up and down exactly once. \"You are a station visit. I am told I am a station.\"", alias: "Customs officer with a brass scale" },
  { when: (s) => !SS(s).intro && !MET_(s, "kerensa"), run: (s) => { s.names = s.names || {}; if (!s.names.kerensa) s.names.kerensa = "Kerensa Voss"; s.flags.met_kerensa = true; } },
  { when: Z(z => !z.intro), say: "kerensa", text: "\"The committee asked me for a game. I said I do not play games in office hours.\" She squares the papers on the first crate. \"Then I said I would do my job, and you could help.\"" },
  { when: Z(z => !z.intro), say: "kerensa", text: "\"Three papers to every crate. The sender's manifest. The purser's cargo list. My ticket. My ticket is right. The wall is right. In the other two, one line is not.\"" },
  { when: Z(z => !z.intro), say: "kerensa", text: "\"Find it. Mark it. Two crates, two lines, and the pearl marble is yours. Mark a true line, and I take the papers back and give you a different crate. Nobody guesses at the same papers twice.\"" },
  { when: Z(z => !z.intro), say: "victoria", text: "\"One false line among true ones.\" Victoria is already reading the wall. \"That is a very fair kind of problem.\"" },
  { when: Z(z => !z.intro), say: "ashton", text: "\"You do the reading, Vance. I'll stand by the scale and look like someone who has never smuggled anything in his life.\"" },
  { when: Z(z => !z.intro), say: "kerensa", text: "She looks at his collar, then at the scale, as if estimating both. \"Interesting.\"" },
  { when: Z(z => !z.intro), run: (s) => { SS(s).intro = 1; } },
  { when: Z(z => !!z.intro && (z.solved || 0) === 0 && !z.res), say: "kerensa", text: "\"The cart is where you left it. So are the lies.\"" },
  { when: Z(z => !!z.res && (z.solved || 0) === 0), say: "kerensa", text: "\"Back.\" She slides a fresh sheaf across the scale. \"A different crate. The old one has gone to the ferry with its mistakes.\"" },
  { when: Z(z => (z.solved || 0) === 1), say: "kerensa", text: "\"One crate cleared. One to go. I kept your place.\"" },
  { choice: [
    { text: "Take the papers.", hint: "Puzzle", goto: "go" },
    { text: "\"We'll come back.\"", steps: [{ say: "kerensa", text: "\"The crates are not going anywhere until six. Neither, legally, am I.\"" }] }] },
  { end: true },
  { label: "go" },
  RL.CLOCK(true),
  { fx: "rl:customs" },
  RL.CLOCK(false),
  { when: Z(z => z.res === "no"), ...RL.MISS(ID) },
  // richtig
  { when: Z(z => z.res === "ok"), say: "kerensa", text: "\"Correct.\" She stamps the ticket once, firmly, like a judge." },
  { when: Z(z => z.res === "ok" && !!z.why), say: "kerensa", text: (s) => SS(s).why },
  { when: Z(z => z.res === "ok" && (z.solved || 0) < 2), say: "kerensa", text: "\"Second crate.\" She lifts the next sheaf of papers off the cart." },
  { when: Z(z => z.res === "ok" && (z.solved || 0) < 2), say: "victoria", text: "\"Good. Read the wall first, every time. It is the only paper that cannot be wrong.\"" },
  { when: Z(z => z.res === "ok" && (z.solved || 0) < 2), choice: [
    { text: "Take the second crate's papers.", hint: "Puzzle", goto: "go" },
    { text: "\"In a minute.\"", steps: [{ say: "kerensa", text: "\"I will keep your place. I keep everything.\"" }] }] },
  { when: Z(z => z.res === "ok" && (z.solved || 0) < 2), end: true },
  // falsch
  { when: Z(z => z.res === "no"), say: "kerensa", text: "\"No. That line is true.\" She takes the papers back before you can look again and drops them in a tray marked RETURNED. \"Different crate.\"" },
  { when: Z(z => z.res === "no" && (z.seen || []).length === 1), say: "ashton", text: "\"Steady, Vance. Even the best of us occasionally accuse an honest purser.\"" },
  { when: Z(z => z.res === "no" && (z.seen || []).length === 2), say: "victoria", text: "\"Do the arithmetic on paper, not in your head. Mine is always wrong in my head.\"" },
  { when: Z(z => z.res === "no"), choice: [
    { text: "Take the next crate.", hint: "Puzzle", goto: "go" },
    { text: "\"We'll come back.\"", steps: [{ say: "kerensa", text: "\"Then the cart will be here. It is very patient. It learned it from me.\"" }] }] },
  { when: Z(z => z.res === "no"), end: true },
  // abgebrochen
  { when: Z(z => z.res !== "ok"), say: "kerensa", text: "\"You stepped away from the cart. Sensible, when the numbers start swimming. They will be here.\"" },
  { when: Z(z => z.res !== "ok"), end: true },
  // gewonnen (zwei Kisten)
  { text: "Kerensa ties the two tickets together with a length of string and hangs them on a nail with all the others. Then she opens a drawer marked UNCLAIMED." },
  { say: "kerensa", text: "\"A marble.\" She weighs it before she hands it over, because of course she does. \"Nine grams. Pearl. Declared as: earned.\"" },
  RL.MARBLE(ID),
  { say: "kerensa", text: "\"You read the way I weigh. All of it, once, properly.\" From her, that is a medal. \"The committee left cards for the winners. Unclaimed, as of now. Choose.\"" },
  ...RL.PICK({ prompt: "Three cards in brown paper, each with a weighed tag. Pick one for your rally box." }),
  RL.TOKENS(2, "From Kerensa: \"A refund. You overpaid. You didn't.\""),
  { say: "victoria", text: "\"You looked at the numbers first. I would have done the same.\" A small pause. \"I would have been slower.\"" },
  { say: "ashton", text: "\"I'd have charmed the purser and saved us the arithmetic. But this was very nearly as stylish.\"" },
  { run: (s) => { const z = SS(s); z.wins = 1; z.res = ""; } },
] });
})(defineWorld, defineScene);
