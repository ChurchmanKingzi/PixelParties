// Pixel Academy — Kampagne, Tag 1 (Überfahrt und Ankunft auf Caldera Key).
// Stand aus dem Artefakt „Academy Playtest“. Dieser Unterordner wird vom Story-Modus (app-campaign.jsx) NICHT geladen; spielbar ist die Academy als eigener Modus unter public/academy/ (Quelle: academy/, Einstieg app-academy.jsx).
// Beim Übertragen: helpers.story (= { world, scenes }) und helpers.data (Personen, Bezeichnungen; siehe data.json) muss der Lader bereitstellen;
// io.popup({ type: 'aff' | 'met' | 'deck', … }) ist optional (ohne es entfallen nur die Einblendungen).
// Der Runner muss Texte als Funktion erlauben (text: (s) => …, ausgewertet mit dem Spielstand) und beim card-Schritt die Seltenheit (rarity) beachten; s.deck = Rowans aktuelles Deck, s.owned = Sammlung je Seltenheit.
const STORY = helpers.story, DATA = helpers.data;
const { AFF, MET, DECK, NOTE, REL, PHOTO, DECKCOUNT, WORDS, ALPHA, CHAL, CHALLENGE, CHAL_ASK, CHAL_PORCH, CHAL_OPEN, LEARN, TELL, WITNESS, FEEL, KNOWS, HEARD, OPINION, BOND, BONDV, ROWAN_BED, ROWAN_BED_SPOT } = helpers;
// ERSTSEMESTER-RALLYE, STATION „arcade“ (Murmel teal): Coin-Op Cove (harbour__2), Gastgeber Gus Pallino (Automaten-Bauer, 94-town-d.js),
// Wynn Achterberg führt an der Preistheke Buch (Tabelle). Spielgestalter 6.12.2026 (Rallye-Planung):
//   · Gus hat für die Rallye einen eigenen Automaten gebaut: „MARBLE RUN“ (Stelle „The rally cabinet“, Kachel 4/4 vor dem Automaten
//     links oben). Drei ECHTE Kartenspiel-Puzzles hintereinander über io.puzzle (game-bridge.js → app-academy.jsx → server.js
//     start_academy_puzzle), verschlüsselt unter data/academy-puzzles/rl_1…rl_3.json (Kopien aus der Puzzle-Bibliothek data/puzzles,
//     gleiche Verschlüsselung; die Server-Regel für Automaten-IDs kennt dafür rl_<n>). Reihenfolge leicht → mittel:
//       rl_1 „Ask First, Pop Last“ (easy), rl_2 „Three Heads, Three Clocks“ (easy; mit 3-Headed Giant wie im Rallye-Deck),
//       rl_3 „Exchange Rate“ (medium). Keines davon steht in Gus' normalen Sets (arcade-data.js). Lösungen nie hier notieren
//       (die Quelle geht an den Client).
//   · Alle drei gelöst = Murmel. Spielgestalter 7.12.2026: Ein Fehlschlag (oder Aufgeben) wiederholt NUR dieses Puzzle, es geht nicht
//     zu Stufe 1 zurück. Gelöste Stufen bleiben gelöst, auch wenn Rowan geht und später wiederkommt. Beliebig oft wiederholbar, kostet
//     keine Spielzeit und kein SC (der Stadtrat zahlt). Kein Lösungshinweis nach X Fehlversuchen (Vertrag).
//   · Echte Zeit: Während eines Puzzles zählt der Rallye-Timer ohnehin (window.ppDuelOn in io.puzzle); zwischen den Stufen und beim
//     Neustart zählt er über RL.CLOCK(true), am Ende jedes Zweigs RL.CLOCK(false).
//   · Belohnung: RL.MARBLE("arcade"), 1 aus 3 Karten (RL.PICK), 2 Rally Tokens, +1, wenn alle drei ohne einen einzigen Fehlversuch
//     gelingen (fails === 0; ein Ausfall des Automaten zählt nicht als Fehlversuch).
//   · Ohne Spiel (Seite allein, tools/check.js) bleibt io.puzzle aus: dann entscheidet eine Auswahl, ob die Stufe zählt.
// ZUSTAND (RL.sst(s, "arcade")): met (Erklärung gehört), runs (wie oft Rowan an den Automaten getreten ist), stage (gelöste Stufen,
//   0–3, wird nie zurückgesetzt), last ("" | "win" | "fail" | "err" | "nobridge"), failAt (Stufe des letzten Fehlschlags, 0–2),
//   fails (Fehlversuche insgesamt), best (weiteste Stufe), err (Text).
(function (world, scene) {
const W = STORY.world;
const RL = STORY.rally;
if (!RL || !RL.station) { console.warn("[Rallye] 97c ohne Kern (97-rally.js)"); return; }
const ID = "arcade";
// Die drei Stufen des Automaten: Datei (data/academy-puzzles/<id>.json) und Bildschirmtext
const PUZ = [
  { id: "rl_1", title: "Ask First, Pop Last", tier: "EASY" },
  { id: "rl_2", title: "Three Heads, Three Clocks", tier: "EASY" },
  { id: "rl_3", title: "Exchange Rate", tier: "MEDIUM" },
];
const A = (s) => RL.sst(s, ID);
const STAGE = (s) => A(s).stage || 0;
const LAST = (s) => A(s).last || "";

RL.station({ id: ID, name: "Marble Run", place: "arcade", host: "gus", color: "teal",
  clue: "Down by the water, where everything blinks and nobody is allowed to kick anything.",
  note: "Three puzzles on one cabinet. Miss one and you retry just that one; cleared stages stay cleared.",
  progress: (s) => STAGE(s) > 0 && STAGE(s) < 3 ? "Cleared so far: " + STAGE(s) + " of 3." : "" });

// Gus steht während der Rallye neben seinem Rallye-Automaten (sein normaler Platz am Eckautomaten bleibt leer)
RL.npc("gus", "arcade", ["harbour__2", 6, 4], "rl_arcade");
// Der Automat selbst als Stelle auf der Karte
RL.SPOTS.push(() => [{ id: "rl:arcade_cab", label: (typeof S !== "undefined" && S && RL.has(S, ID)) ? "Marble Run (cleared)" : "The rally cabinet",
  map: "harbour__2", tx: 4, ty: 4, lid: "arcade", action: { id: "rl_arcade_cab", scene: "rl_arcade" } }]);

// ── Ein Puzzle der laufenden Stufe spielen ──
RL.fx("rl:arcade", async (io) => {
  const n = Math.min(2, STAGE(S)), p = PUZ[n];
  if (!io || typeof io.puzzle !== "function") { mutate(s => { A(s).last = "nobridge"; }); return; }
  let res; try { res = await io.puzzle(p.id); } catch (e) { res = { solved: false, error: (e && e.message) || "error" }; }
  mutate(s => { const a = A(s);
    if (res && res.error) { a.last = "err"; a.err = String(res.error).slice(0, 80); return; }
    if (res && res.solved) { a.stage = n + 1; a.best = Math.max(a.best || 0, n + 1); a.last = "win"; }
    else { a.last = "fail"; a.failAt = n; a.fails = (a.fails || 0) + 1; }   // nur diese Stufe wiederholen (stage bleibt)
  });
});

const G = (t, o) => Object.assign({ say: "gus", text: t }, o || {});
const WY = (t, o) => Object.assign({ say: "wynn", text: t }, o || {});
const VI = (t, o) => Object.assign({ say: "victoria", text: t }, o || {});
const AS = (t, o) => Object.assign({ say: "ashton", text: t }, o || {});
const N = (t, o) => Object.assign({ text: t }, o || {});
const ROT = (arr, k) => (s) => arr[(A(s)[k] || 0) % arr.length];

scene("rl_arcade", { steps: [
  { show: "gus" },
  { when: (s) => RL.has(s, ID), jump: "done" },
  { when: (s) => !RL.open(s, ID), jump: "closed" },
  { when: (s) => !A(s).met, jump: "intro" },
  { jump: "again" },

  // ── Erklärung (beim ersten Mal) ──
  { label: "intro" },
  N("Coin-Op Cove is louder than usual. By the door stands a cabinet you haven't seen before, still smelling of hot solder, its marquee hand-painted in teal: MARBLE RUN. The coin slot has been taped over. Under it, somebody has cut a second, rounder slot, exactly the size of a marble."),
  G("\"Rally team! Finally. I've been standing next to her for an hour like a dad at a school play.\""),
  { when: (s) => !(s.flags || {}).met_gus, text: "The man in the Hawaiian shirt wipes a hand on it and offers you the hand. Welding goggles pushed up on his forehead, pixel tattoos up both forearms." },
  { when: (s) => !(s.flags || {}).met_gus, say: "gus", text: "\"Gus Pallino. This is my cove. That,\" a reverent nod at the cabinet, \"is my station.\"" },
  Object.assign({ when: (s) => !(s.flags || {}).met_gus }, MET("gus", "Gus Pallino")),
  G("\"Every year the council asks me for a rally station, and every year I build them something new. This year she's three cabinets in one box. Three puzzles, back to back, real cards, real rules.\""),
  G("\"One turn each. Knock out every enemy Hero before your turn ends. Clear one and she loads the next. Clear all three and she pays out the marble.\" He taps the round slot."),
  G("\"Miss one, give up, sneeze on the buttons? She loads that same one again. What you've cleared stays cleared. She keeps your place, even if you wander off and come back.\""),
  G("\"No coins today. The rally's on the council's tab. Play her as often as you like. She doesn't get tired. I get tired. She doesn't.\""),
  { show: "wynn" },
  WY("\"I'm keeping the times.\" From the prize counter, the student in the taped glasses lifts a laptop like a shield. \"Every team, every try. Two teams have cleared her so far. I have graphs.\""),
  VI("\"Three puzzles, and a mistake only costs you the puzzle you made it on.\" Victoria considers the cabinet the way other people consider a painting. \"Then nothing about it is luck. I find that very fair.\""),
  AS("\"Puzzles. How quaint.\" Ashton adjusts his collar, the white-and-gold one, so the light catches it. \"One pair of hands on the buttons, I take it? You do it, Vance. I'd hate to make it look easy in front of the locals.\""),
  { run: (s) => { A(s).met = 1; } },
  { jump: "ask" },

  // ── Wiederkommen ──
  { label: "again" },
  { when: (s) => !(A(s).runs || 0), text: "\"Back! Good. She's warmed up. Warm is good. Warm is when she's honest.\"", say: "gus" },
  { when: (s) => (A(s).runs || 0) > 0, say: "gus", text: ROT(["\"Again? Good. She likes a regular.\"", "\"She remembers you. That's a compliment. Mostly.\"", "\"Back for more, kid. She's been saving your seat.\""], "runs") },
  { when: (s) => STAGE(s) > 0 && STAGE(s) < 3, say: "gus", text: (s) => "\"She kept your place, see?\" The marquee blinks STAGE " + (STAGE(s) + 1) + ". \"What you cleared stays cleared.\"" },

  { label: "ask" },
  { prompt: "Marble Run: three puzzles, one turn each.", choice: [
    { text: "Step up to the cabinet.", goto: "play" },
    { text: "Not yet.", goto: "leave" },
  ] },

  // ── Ein Lauf: Stufe 1 bis 3 ──
  { label: "play" },
  RL.CLOCK(true),
  { run: (s) => { const a = A(s); a.last = ""; a.runs = (a.runs || 0) + 1; } },   // gelöste Stufen bleiben (stage)
  N((s) => STAGE(s) > 0 ? "You press START. The screen flickers, finds your place and skips ahead, ticking off what you've already cleared." : "You press START. The screen flickers, clears its throat in eight bits, and lights up."),
  { label: "next" },
  N((s) => "MARBLE RUN · STAGE " + (STAGE(s) + 1) + " OF 3 · " + PUZ[Math.min(2, STAGE(s))].tier + "\n\"" + PUZ[Math.min(2, STAGE(s))].title.toUpperCase() + "\""),
  { run: (s) => { A(s).last = ""; } },
  { fx: "rl:arcade" },
  // Ohne Spiel (oder wenn der Haken nicht lief): eine Auswahl entscheidet die Stufe
  { when: (s) => LAST(s) === "" || LAST(s) === "nobridge", prompt: "(The card game isn't connected here.)", choice: [
    { text: "Count this stage as solved.", steps: [{ run: (s) => { const a = A(s), n = Math.min(2, a.stage || 0); a.stage = n + 1; a.best = Math.max(a.best || 0, n + 1); a.last = "win"; } }] },
    { text: "Count it as missed.", steps: [{ run: (s) => { const a = A(s); a.failAt = Math.min(2, a.stage || 0); a.last = "fail"; a.fails = (a.fails || 0) + 1; } }] },
  ] },
  { when: (s) => LAST(s) === "err", jump: "broken" },
  { when: (s) => LAST(s) === "fail", jump: "lost" },
  { when: (s) => STAGE(s) >= 3, jump: "won" },
  { when: (s) => STAGE(s) === 1, text: "A cheerful chime. STAGE 1 CLEAR. The screen wipes itself in a staircase of teal pixels." },
  { when: (s) => STAGE(s) === 1, say: "gus", text: "\"One! Don't look at me, look at her. She's loading.\"" },
  { when: (s) => STAGE(s) === 2, text: "Two chimes, a little higher. STAGE 2 CLEAR. Somewhere inside the cabinet, something rolls downhill and stops." },
  { when: (s) => STAGE(s) === 2, say: "gus", text: "\"Two! Hear that? That's your marble, one stage from the slot. This last one eats people. Read everything twice.\"" },
  { when: (s) => STAGE(s) === 2 && !(A(s).fails || 0), say: "victoria", text: "\"Twice is the minimum. I would read it three times. I would also lose, but for other reasons.\"" },
  { jump: "next" },

  // ── Verloren: nur diese Stufe noch einmal ──
  { label: "lost" },
  RL.CLOCK(false),
  RL.MISS(ID),
  { when: (s) => (A(s).failAt || 0) === 0, text: "A low, sad bloop. The screen shows one word, GAME, and then, after a cruel pause, OVER." },
  { when: (s) => (A(s).failAt || 0) > 0, text: (s) => "STAGE " + ((A(s).failAt || 0) + 1) + " FAILED. The cabinet thinks about it, rattles, and lights the same stage up again. Everything before it stays lit." },
  { when: (s) => (A(s).failAt || 0) === 0, say: "gus", text: ROT(["\"Stage one ate you. It happens. It happens less, usually.\"", "\"Don't kick her. She remembers.\"", "\"Close. Probably. I wasn't watching. I was watching.\""], "fails") },
  { when: (s) => (A(s).failAt || 0) === 1, say: "gus", text: "\"Stage two bit back. That's fine. Stage one stays yours, kid. Breathe. She'll still be here.\"" },
  { when: (s) => (A(s).failAt || 0) === 2, say: "gus", text: "\"Stage THREE! So close she's blushing.\" He pats the cabinet's flank. \"The first two stay cleared. It's just you and the last one now.\"" },
  { when: (s) => (A(s).fails || 0) % 3 === 1, say: "ashton", text: "\"Unlucky, Vance. I'd have seen it, of course, but I was looking at the claw machine. It has a sort of honest stupidity I admire.\"" },
  { when: (s) => (A(s).fails || 0) % 3 === 2, say: "victoria", text: "\"You hesitated before the last card. You were right before the hesitation.\"" },
  { when: (s) => (A(s).fails || 0) % 3 === 0, say: "wynn", text: "\"Logged.\" Wynn types something. \"Don't worry. The average team takes four runs. I made the average up just now, but I believe in it.\"" },
  { text: (s) => "Marble Run waits at STAGE " + (STAGE(s) + 1) + "." },
  { choice: [
    { text: "Try that stage again.", goto: "play" },
    { text: "Leave it for now. There are other stations.", goto: "leave" },
  ] },

  // ── Gewonnen ──
  { label: "won" },
  RL.CLOCK(false),
  N("Three chimes, then a fanfare that is mostly one note played very fast. STAGE 3 CLEAR. ALL CLEAR. Deep in the cabinet something rolls, drops and rolls again, and a marble clatters into the round slot: teal lava glass, still warm from the solder lamp."),
  G("\"THREE! Kid! KID!\" Gus grabs your shoulders and very nearly shakes you. \"All three! She hasn't paid out like that since lunch!\""),
  { show: "wynn" },
  WY("\"Logged, logged, logged.\" Wynn's fingers are a blur. \"Your team is on the graph now. You're a dot. A very good dot.\""),
  { when: (s) => !(A(s).fails || 0), say: "gus", text: "\"And not one miss. All three, clean.\" He digs under the counter and comes up with a fistful of brass. \"That deserves a bonus. Don't tell the council. Tell the council.\"" },
  AS("\"Well played, Vance. Genuinely.\" A beat. \"I'd have done it in two, but nobody likes a show-off, so I let you.\""),
  VI("\"You read the last one four times. I counted. It was the correct number of times.\""),
  RL.MARBLE(ID),
  ...RL.PICK({ prompt: "Gus also has a shoebox of first-edition prizes behind the counter. One goes in your rally box." }),
  RL.TOKENS(2, "Gus's prize money for a clear Marble Run"),
  Object.assign({ when: (s) => !(A(s).fails || 0) }, RL.TOKENS(1, "Bonus: all three without a single miss")),
  { end: true },

  // ── Ausfall: Puzzle startete nicht ──
  { label: "broken" },
  RL.CLOCK(false),
  { say: "gus", text: (s) => "\"She's not booting.\" He thumps the side of the cabinet, gently, the way you'd wake a dog. \"Hang on. She says: " + (A(s).err || "something") + ". Try her again in a minute.\"" },
  { run: (s) => { A(s).last = ""; } },   // Ausfall: kein Fehlversuch, gelöste Stufen bleiben
  { end: true },

  // ── Gehen ──
  { label: "leave" },
  RL.CLOCK(false),
  G("\"Go on, then. She's not going anywhere. She's bolted to the floor. I bolted her.\""),
  { end: true },

  // ── Schon gewonnen ──
  { label: "done" },
  G((s) => ["\"You've got her marble! Go, go! Other stations! I'll be here in case anyone else wants to cry.\"", "\"Marble Run champion! You're on Wynn's graph. That's forever, kid. He backs it up twice.\""][(A(s).runs || 0) % 2]),
  { end: true },

  // ── Nicht mehr spielbar (Rallye vorbei oder genug Murmeln) ──
  { label: "closed" },
  G("\"Rally's run its course for your lot, kid. Tomorrow she goes back on free play. Come and lose to her for fun.\""),
  { end: true },
] });
})(defineWorld, defineScene);
