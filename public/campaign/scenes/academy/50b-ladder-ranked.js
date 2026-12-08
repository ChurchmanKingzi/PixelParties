// Pixel Academy — Kampagne, Tag 1 (Überfahrt und Ankunft auf Caldera Key).
// Stand aus dem Artefakt „Academy Playtest“. Dieser Unterordner wird vom Story-Modus (app-campaign.jsx) NICHT geladen; spielbar ist die Academy als eigener Modus unter public/academy/ (Quelle: academy/, Einstieg app-academy.jsx).
// Beim Übertragen: helpers.story (= { world, scenes }) und helpers.data (Personen, Bezeichnungen; siehe data.json) muss der Lader bereitstellen;
// io.popup({ type: 'aff' | 'met' | 'deck', … }) ist optional (ohne es entfallen nur die Einblendungen).
// Der Runner muss Texte als Funktion erlauben (text: (s) => …, ausgewertet mit dem Spielstand) und beim card-Schritt die Seltenheit (rarity) beachten; s.deck = Rowans aktuelles Deck, s.owned = Sammlung je Seltenheit.
const STORY = helpers.story, DATA = helpers.data;
const { AFF, MET, DECK, NOTE, REL, PHOTO, DECKCOUNT, WORDS, ALPHA, CHAL, CHALLENGE, CHAL_ASK, CHAL_PORCH, CHAL_OPEN, LEARN, TELL, WITNESS, FEEL, KNOWS, HEARD, OPINION } = helpers;
// RANKED-DUELLE SELBST STARTEN (Spielgestalter 8.12.2026: „Gibt es aktuell bereits einen Weg, selbst Ranked-Duelle zu initiieren? Falls
// nicht, braucht es den noch! … Und in jedem Fall braucht das gewisse Schranken, sonst ist der Spieler nach einer Woche Top-Ten auf der
// Ladder, weil die CPUs leider nicht gut genug spielen …“).
//
// OPTION „Challenge <Name> to a ranked game.“ (STORY.talkExtra → jede Gesprächshülle talkw_* aus 99-talk-route.js), sichtbar ab Tag 2
//   nach Santángels Eröffnung (08:05), für jede benannte Figur mit Duelldeck, die Rowan kennt und die auf der Tafel innerhalb von zwanzig
//   Zeilen steht (Kanon: ±20, „by name and aloud, to the person's face“). Tafel: 50-orientation.js (STORY.orBoard, Oberstufe UPPER,
//   Platztausche vars.lad_sw). Gespielt wird auf den Terraces, Zeynep stempelt; Tischpreis wie bei allen gewerteten Duellen (DP_ASK).
//
// SCHRANKEN (Santángels Regeln plus „Registrar's notes“ von Zeynep, am Aushang unter der Tafel und beim ersten Ranked-Duell erklärt):
//   hours   gestempelt wird nur 15:00–22:00 (Zeyneps Tisch: Arena bis 18 Uhr, danach Terraces; 91-ambient.js)
//   today   ein gestempeltes Ranked-Duell je Spieler und Tag (vars.lad_day; das Duell mit Magnus an Tag 2 zählt mit)
//   same    dieselben zwei Spieler höchstens einmal in sieben Tagen (vars.lad_vs_<id>)
//   week    ein Aufstieg je Ladder-Woche: eine genommene Zeile gilt erst, wenn das Montagsblatt sie druckt; bis dahin darf Rowan sie
//           verteidigen, aber nicht von ihr aus nach oben fordern (vars.lad_up = Tag des Aufstiegs; Wochen ab Montag, Tag 1, 8, 15 …)
//   ledger  Zeilen 1–20 dürfen Herausforderer ohne drei gestempelte Siege ablehnen, Zeilen 1–8 ohne fünf (vars.lad_w)
//   stamp   Zeynep selbst spielt nicht ranked, solange sie den Stempel hält
//   cup     nicht während des Freshman Cups (Tag 19/20, 08:30–17:30)
// Rechnung: höchstens zwanzig Zeilen je Woche, und nur gegen benannte Gegner in Reichweite; vor dem ersten Stichtag (Tag 31) sind die
// Top Acht damit praktisch außer Reichweite, und für die Spitze braucht es eine Seite voller Siege.
//
// VARS: lad_day, lad_n (gestempelte Spiele), lad_w (Siege), lad_up, lad_vs_<id>, lad_sw, lad_l0 (Rowans Zeile vor dem ersten Tausch),
//   ladder (Rowans Zeile). FLAGS: lad_rules (Zeyneps Regeln gehört/gelesen), lad_played_<id>.
// Die Tafel nach Tag 2: Stelle „The ladder board“ am Uhrturm (Szene lad_board; an Tag 2 or_board_read mit Reichweite angehängt).
(function (world, scene) {
const B = () => STORY.orBoard || {};
const HM = (t) => { const p = t.split(":"); return (+p[0]) * 60 + (+p[1]); };
const N = (text, o) => Object.assign({ text }, o || {});
const ME = (text) => ({ say: "rowan", text });
const V = (s) => s.vars || (s.vars = {});
const WEEK = (d) => Math.floor((d - 1) / 7);               // Tag 1 ist ein Montag
const DOW = (s) => (s.day - 1) % 7;
const LINE = (s, id) => { try { return B().rank(s, id) || null; } catch (e) { return null; } };
const MY = (s) => LINE(s, "rowan") || V(s).ladder || 143;
const RW = (n) => n >= 100 ? "a hundred and " + WORDS(n - 100) : WORDS(n);
const CAP = (t) => t.charAt(0).toUpperCase() + t.slice(1);
const OPEN = (s) => s.day > 2 || (s.day === 2 && s.minutes >= HM("08:05"));
const HAS = (id) => { const D = STORY.duelTalk || {}; return D.hasDeck ? D.hasDeck(id) : false; };
const SPOKEN = { inya: "Inya Bell", junho: "Park Jun-ho" };
const FORMAL = (id) => SPOKEN[id] || String(((STORY.world.cast || {})[id] || {}).name || id).replace(/\s*\(.*?\)/g, "").replace(/\s*"[^"]*"/g, "").replace(/\s+/g, " ").trim();
const NEED = (line) => line <= 8 ? 5 : line <= 20 ? 3 : 0;

// Wer ist in Reichweite? (sichtbar nur für Bekannte mit Deck und eigener Zeile)
function CAN(s, id) {
  if (!s || id === "rowan" || !OPEN(s) || !HAS(id)) return false;
  const f = s.flags || {}; if (!f["met_" + id] || f["follow_" + id]) return false;
  const o = LINE(s, id); if (!o) return false;
  return Math.abs(o - MY(s)) <= 20;
}
function VERDICT(s, id) {
  const v = V(s), m = s.minutes, o = LINE(s, id), me = MY(s);
  if (id === "zeynep") return "stamp";
  if ((s.day === 19 || s.day === 20) && m >= 510 && m < 1050) return "cup";
  if (m < HM("15:00")) return "early";
  if (m >= HM("22:00") || m < HM("07:00")) return "late";
  if (v.lad_day === s.day) return "today";
  if (v["lad_vs_" + id] != null && s.day - v["lad_vs_" + id] < 7) return "same";
  if (o < me && v.lad_up != null && WEEK(v.lad_up) === WEEK(s.day)) return "week";
  if (o < me && (v.lad_w || 0) < NEED(o)) return "ledger";
  return "yes";
}

// ── Zeilen der Figuren (einige eigene, sonst allgemein; Rowan sagt den Namen laut, wie es die Regel verlangt) ──
const YES = {
  dom: "\"In range.\" He checks it on the tablet anyway, then once more on the board in his head. \"Objectively, accepted. I'll bring my notes. You won't have any.\"",
  saoirse: "\"Ranked? Ah, go on, so.\" She stretches like a cat in a sunny window. \"Terraces. I'll have to find my shoes. I won't, but I'll look.\"",
  kenji: "\"Ranked. Sure.\" He's already walking, headphones round his neck. \"GG in advance.\"",
  priya: "She takes three slow breaths before she answers. Always three. \"Fair. Terraces.\"",
  willas: "\"Ranked, is it? Good lad.\" He claps you on the shoulder hard enough to count as a challenge of its own. \"Hurts us first, eh? Come on.\"",
  magnus: "\"Finally.\" The tablet is already out. \"The model says fifty-four percent. The model's never seen you on a table, Vance. Neither have I, properly.\"",
  georgie: "Georgie looks at you, then up the hill toward the board, then at her shoes. \"…Okay. Ranked.\" Very small. \"I'm sorry in advance.\"",
  nathan: "\"RANKED? Me? Against YOU?\" He's bouncing before you've finished. \"YES. Terraces! I'm going to lose SO hard, Rowan, it's going to be AMAZING!\"",
  gideon: "\"In range, Vance.\" He smiles without his eyes. \"I was hoping you'd count. Terraces.\"",
  sebastian: "\"Said aloud and in range. The rules are rather clear on what happens next.\" He offers you the path with one hand. \"After you.\"",
  octavia: "\"A ranked challenge.\" She makes a note in a leather book before she looks up. \"Accepted, formally. The Council likes things done formally.\"",
  rana: "Rana doesn't say yes. She picks up her deck box and starts walking toward the Terraces, and that's yes."
};
const YES_GEN = [
  "\"In range, said aloud. That's that, then.\" A nod at the hill. \"Terraces.\"",
  "\"Ranked?\" A look at you, a longer one at the board. \"Fine. Bring the good deck.\"",
  "\"Nobody loses a line for saying yes.\" A shrug. \"Let's go and get it stamped.\""
];
const NO = {
  stamp: "\"I hold the stamp, Vance. Somebody holding the stamp doesn't play for lines.\" Zeynep doesn't look up from the ledger. \"Practice games, any time. Not that.\"",
  cup: "\"Not during the Cup. Nobody stamps anything till it's over.\"",
  early: "\"Zeynep stamps from three. Find me after three and we'll play it.\"",
  late: "\"The registrar's shut. Ask me tomorrow, after three.\"",
  today: "\"You've had your stamped game today. One a day, Zeynep won't take a second. Tomorrow.\"",
  same: (s, id) => "\"We played for lines on day " + V(s)["lad_vs_" + id] + ". A week between the same two names: it's in Zeynep's notes. Day " + (V(s)["lad_vs_" + id] + 7) + ", then.\"",
  week: "\"You took a line this week already. It isn't yours to climb from till Monday's sheet prints it.\" A shrug. \"Defend it till then. Ask me after Monday.\"",
  ledger: (s, id) => "\"Up here we can turn down anybody without a page in the ledger. I'm turning you down.\" Not unkindly. \"Come back with " + WORDS(NEED(LINE(s, id))) + " stamped wins. You've got " + WORDS(V(s).lad_w || 0) + ".\""
};
const NO_OWN = {
  dom: { ledger: (s) => "\"Objectively, no. You have " + WORDS(V(s).lad_w || 0) + " stamped wins. The notes say five, for anyone this high. I didn't write the notes. I'd have said six.\"" },
  saoirse: { ledger: "\"Ah, you're grand. Come back when you've a few wins stamped, though, or Dom'll make a face at me for a week.\"" },
  magnus: { same: "\"Seven days. I've got the date in the model.\" A pause. \"I've got the time as well. Don't be late.\"" },
  nathan: { today: "\"You've already HAD one today! One a DAY, Rowan, Zeynep said! Tomorrow, though! TOMORROW!\"" }
};

function rankedScene(id) {
  if (!HAS(id) || !(STORY.world.cast || {})[id]) return null;
  const name = "ladr_" + id; if (STORY.scenes[name]) return name;
  const K = "lr_" + id, codes = ["stamp", "cup", "early", "late", "today", "same", "week", "ledger"];
  const said = (k) => { const own = (NO_OWN[id] || {})[k], t = own || NO[k]; return { say: id, text: typeof t === "function" ? (s) => t(s, id) : t }; };
  const swap = (won) => ({ run: (s) => {
    const v = V(s), me = MY(s), o = LINE(s, id);
    v.lad_day = s.day; v["lad_vs_" + id] = s.day; v.lad_n = (v.lad_n || 0) + 1; if (won) v.lad_w = (v.lad_w || 0) + 1;
    v["duelw_day_" + id] = s.day; v["duelw_n_" + id] = (v["duelw_n_" + id] || 0) + 1; if (won) v["duelw_w_" + id] = (v["duelw_w_" + id] || 0) + 1;
    s.flags["lad_played_" + id] = true; v.lr_moved = 0;
    if (o && ((won && me > o) || (!won && me < o))) {
      if (!(v.lad_sw || []).length) v.lad_l0 = me;
      v.lad_sw = (v.lad_sw || []).concat([[me, o, s.day, won ? "rowan" : id, won ? id : "rowan"]]); v.ladder = o; v.lr_moved = won ? 1 : -1;
      if (won) v.lad_up = s.day;
    }
  } });
  const result = [
    { when: (s) => V(s).lr_moved === 1, text: (s) => "Zeynep stamps it. Far up the hill, faint, the board clatters: two rows only. You are line " + RW(MY(s)) + " now." },
    { when: (s) => V(s).lr_moved === -1, text: (s) => "The stamp comes down, and far up the hill the board clatters, two rows only: theirs and yours. You are line " + RW(MY(s)) + " now." },
    { when: (s) => !V(s).lr_moved && V(s).lr_won === 1, text: "Zeynep stamps it. Nothing moves on the board: you were above them, and you still are. A line defended." },
    { when: (s) => !V(s).lr_moved && V(s).lr_won !== 1, text: "Zeynep stamps it. Nothing moves on the board: they were above you already, and they've defended it." },
    { run: (s) => { delete V(s).lr_moved; delete V(s).lr_won; } }
  ];
  // Das Spiel selbst (auch für Herausforderungen AN Rowan, 50c-ladder-life.js): Terraces, Zeynep, Tischpreis, Duell, Tausch
  const play = "ladr_play_" + id;
  if (!STORY.scenes[play]) {
    const ps = [
      // auf die Terraces (vom Dome-Gelände drei Minuten, sonst zehn)
      { when: (s) => s.location !== "duel_terraces", run: (s) => { s.minutes += PL_HERE(s) ? 3 : 10; } },
      { when: (s) => s.location !== "duel_terraces", goto: "duel_terraces" },
      { when: (s) => DOW(s) < 5 && s.minutes < HM("18:00"), text: "The Duel Terraces step down the hillside under the striped awnings. Somebody runs to the Arena for the registrar, and Zeynep comes back up the steps with the ledger under her arm and the stamp in her pocket." },
      { when: (s) => !(DOW(s) < 5 && s.minutes < HM("18:00")), text: "The Duel Terraces step down the hillside under the striped awnings. At the top of the steps Zeynep has her card table, the ledger and a thermos." },
      { say: "zeynep", text: (s) => "\"Ranked. " + B().line(s, "rowan") + " against " + B().line(s, id) + "\" She writes both lines before either of you sits down. \"Lines " + MY(s) + " and " + LINE(s, id) + ". Winner signs first.\"" },
      // Zeyneps Regeln beim ersten Mal (wer sie am Aushang gelesen hat, hört nur die Kurzfassung)
      { when: (s) => !s.flags.lad_rules, say: "zeynep", text: "\"Three things the Professor didn't say on the steps, because they're mine. One stamped game a day per player. The same two names once a week, no more. And a line you take is yours to defend at once, but not to climb from till Monday's sheet prints it.\"" },
      { when: (s) => !s.flags.lad_rules, say: "zeynep", text: "\"And the top of the board may turn down anybody without a page in my ledger: three stamped wins for the top twenty, five for the top eight. They're entitled. They earned the lines.\"" },
      { when: (s) => !!s.flags.lad_rules, say: "zeynep", text: "\"One a day, once a week per pair, one climb a sheet. You know the notes.\"" },
      { flag: "lad_rules" },
      ...DP_ASK(id, K, [], {}),
      { when: (s) => V(s).dp_back === 1, jump: "back" },
      { duel: K, opponent: id, opponentName: FORMAL(id), mustWin: false,
        onWin: [N("The last card goes down. Your opponent looks at the board state for a moment longer than they need to, then signs second, under your name."),
          { run: (s) => { V(s).lr_won = 1; } }, swap(true), ...result, ...DP_PAY(id, true), NOTE(id, "Lost a stamped ranked game to you on the Terraces.")],
        onLose: [N("You sign second, under their name. Zeynep blots the ink before she reaches for the stamp."),
          { run: (s) => { V(s).lr_won = 0; } }, swap(false), ...result, ...DP_PAY(id, false), NOTE(id, "Beat you in a stamped ranked game on the Terraces.")] },
      { time: 30 },
      { end: true },
      { label: "back" }, { run: (s) => { delete V(s).dp_back; } },
      N("Zeynep draws one neat line through both names. \"Withdrawn. That's a thing that happens too.\""), { time: 2 }, { end: true }
    ];
    const dstep = ps.find(x => x && x.duel);
    Object.defineProperty(dstep, "duel", { configurable: true, enumerable: true, get() { const st = (typeof S !== "undefined" && S) || null; return K + "_" + ((st && st.day) || 0); } });
    scene(play, { steps: ps });
  }
  const steps = [
    ME(() => "\"" + FORMAL(id) + ".\" You say it aloud, the way the rules want it. \"I'm challenging you. Ranked.\""),
    { run: (s) => { V(s).lr_v = VERDICT(s, id); } },
    ...codes.map(k => ({ when: (s) => V(s).lr_v === k, jump: k })),
    { run: (s) => { delete V(s).lr_v; } },
    { say: id, text: YES[id] || ((s) => YES_GEN[(s.day + id.length) % YES_GEN.length]) },
    { scene: play },
    { end: true }
  ];
  for (const k of codes) steps.push({ label: k }, { run: (s) => { delete V(s).lr_v; } }, said(k), { time: 2 }, { end: true });
  scene(name, { steps });
  return name;
}

STORY.talkExtra = STORY.talkExtra || [];
STORY.talkExtra.push((id) => { const sc = rankedScene(id); return sc ? [{ text: "Challenge [[" + id + "|them]] to a ranked game.", hint: "Ranked", when: (s) => CAN(s, id), steps: [{ scene: sc }] }] : []; });
STORY.ladderRanked = { can: CAN, verdict: VERDICT, scene: rankedScene, need: NEED, formal: FORMAL, line: LINE, my: MY, week: WEEK };

// ── Die Tafel lesen: Reichweite, Ledger, Zeyneps Notizen ──
const INRANGE = (s) => { const b = B().all ? B().all(s) : {}, me = MY(s), out = [];
  for (const [r, id] of Object.entries(b)) { const n = +r; if (id === "rowan" || Math.abs(n - me) > 20) continue; out.push([n, id]); }
  return out.sort((a, c) => a[0] - c[0]); };
const RANGE_STEPS = [
  N((s) => { const L = INRANGE(s).filter(([, id]) => !!(s.flags || {})["met_" + id]);
    return L.length ? "Names you know within twenty lines: " + L.map(([n, id]) => n + " " + B().line(s, id)).join(" · ")
      : "Within twenty lines of yours there's nobody you could put a face to yet."; }),
  N((s) => { const v = V(s), n = v.lad_n || 0, w = v.lad_w || 0;
    const parts = [n ? "Stamped ranked games: " + n + ", " + w + " won." : "No stamped ranked games yet."];
    if (v.lad_day === s.day) parts.push("You've had today's.");
    if (v.lad_up != null && WEEK(v.lad_up) === WEEK(s.day)) parts.push("You climbed this week; the next climb waits for Monday's sheet.");
    return parts.join(" "); }),
  { when: (s) => !s.flags.lad_rules, text: "Pinned under the notice, a second sheet in a square, careful hand: REGISTRAR'S NOTES. Results stamped from three to ten. One stamped game per player per day. The same two names once in seven days. A line taken may be defended at once, but not climbed from until the Monday sheet prints it." },
  { when: (s) => !s.flags.lad_rules, text: "Lines one to twenty may decline a challenger with fewer than three stamped wins; lines one to eight, fewer than five. Z. ARSLAN, REGISTRAR." },
  { flag: "lad_rules" }
];
scene("lad_range", { steps: RANGE_STEPS });
scene("lad_board", {
  background: "quad",
  steps: [
    N("The ladder board: a hundred and forty-four rows of black flaps in a white frame. Line one, MANN, L., and under it the gap, one row deep."),
    N((s) => { const me = MY(s); return "Yours: " + me + " " + B().line(s, "rowan") + " Within twenty lines: " + Math.max(1, me - 20) + " to " + Math.min(144, me + 20) + "."; }),
    ...RANGE_STEPS,
    { time: 2 }
  ]
});
if (STORY.scenes.or_board_read) {
  const st = STORY.scenes.or_board_read.steps, i = st.findIndex(x => x && x.time != null && Object.keys(x).length === 1);
  st.splice(i < 0 ? st.length : i, 0, { scene: "lad_range" });
}
// Stelle am Uhrturm ab Tag 3 (an Tag 2 or_board_read aus 50-orientation.js, an derselben Stelle)
if (typeof window !== "undefined") {
  window.ppSpotProviders = window.ppSpotProviders || [];
  window.ppSpotProviders.push(() => {
    const st = (typeof S !== "undefined") ? S : null;
    if (!st || st.day < 3) return [];
    return [{ id: "quad:lad_board", label: "The ladder board", map: "campus_core", tx: 27, ty: 25, lid: "quad", action: { id: "lad_board", scene: "lad_board" } }];
  });
}
})(defineWorld, defineScene);
