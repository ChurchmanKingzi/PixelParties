// Pixel Academy — Kampagne, Tag 1 (Überfahrt und Ankunft auf Caldera Key).
// Stand aus dem Artefakt „Academy Playtest“. Dieser Unterordner wird vom Story-Modus (app-campaign.jsx) NICHT geladen; spielbar ist die Academy als eigener Modus unter public/academy/ (Quelle: academy/, Einstieg app-academy.jsx).
// Beim Übertragen: helpers.story (= { world, scenes }) und helpers.data (Personen, Bezeichnungen; siehe data.json) muss der Lader bereitstellen;
// io.popup({ type: 'aff' | 'met' | 'deck', … }) ist optional (ohne es entfallen nur die Einblendungen).
// Der Runner muss Texte als Funktion erlauben (text: (s) => …, ausgewertet mit dem Spielstand) und beim card-Schritt die Seltenheit (rarity) beachten; s.deck = Rowans aktuelles Deck, s.owned = Sammlung je Seltenheit.
const STORY = helpers.story, DATA = helpers.data;
const { AFF, MET, DECK, NOTE, REL, PHOTO, DECKCOUNT, WORDS, ALPHA, CHAL, CHALLENGE, CHAL_ASK, CHAL_PORCH, CHAL_OPEN, LEARN, TELL, WITNESS, FEEL, KNOWS, HEARD, OPINION, BOND, BONDV, ROWAN_BED, ROWAN_BED_SPOT } = helpers;
// ERSTSEMESTER-RALLYE, STATION „kids“ (Murmel rose): die Ruiz-Zwillinge Leo und Luz (94-town-b.js) auf der Hafenmauer (harbour,
// wo sie werktags nachmittags ohnehin sitzen; Fischkiste als Kartentisch). Spielgestalter 6./7.12.2026:
//   · Eine Runde SKILL TEST, 1 gegen 1: io.skillTest mit genau einem CPU-Sitz (Rowan + ein Kind; game-bridge.js lässt ohnehin nur
//     einen Sitz zu, mehr als zwei Spieler funktionieren in der Academy von der Bedienung her nicht). Format wie im Kartenclub bei
//     Ms. Ames (vereinfacht, 18 Handkarten, Recycler, Ready), keine Wertung, schwächste Bot-Stufe (server.js start_campaign_skilltest).
//   · Wer spielt: beim ersten Mal wirft Luz die Münze aus ihrem Schuh (gelost), danach gilt die Regel der Hafenmauer „Winner stays on“
//     (das Kind, das Rowan zuletzt geschlagen hat, bleibt sitzen; bei Abbruch ebenso).
//   · Gewonnen = Platz 1 (Rowan schlägt das Kind). Verloren oder abgebrochen = beliebig oft neu, kostet keine Spielzeit.
//   · Echte Zeit: während der Runde zählt der Rallye-Timer (window.ppDuelOn), in der Szene über RL.CLOCK(true/false).
//   · Belohnung: RL.MARBLE("kids"), 1 aus 3 Karten (RL.PICK), 2 Rally Tokens.
//   · Ohne Spiel (Seite allein, tools/check.js): eine Auswahl entscheidet die Runde.
// ZUSTAND (RL.sst(s, "kids")): met (Erklärung gehört), kid ("leo" | "luz", wer zuletzt gespielt hat), runs, losses, last ("" | "win" |
//   "lose" | "abort" | "nobridge"), place (Rowans Platz der letzten echten Runde).
(function (world, scene) {
const W = STORY.world;
const RL = STORY.rally;
if (!RL || !RL.station) { console.warn("[Rallye] 97d ohne Kern (97-rally.js)"); return; }
const ID = "kids", TWINS = ["leo", "luz"];
const K = (s) => RL.sst(s, ID);
const KID = (s) => K(s).kid || "luz";
const OTHER = (s) => KID(s) === "leo" ? "luz" : "leo";
const NM = (id) => (W.cast[id] && W.cast[id].name) || id;
const LAST = (s) => K(s).last || "";
const MET_ = (s, id) => !!(s.flags || {})["met_" + id];

RL.station({ id: ID, name: "The Twins' Table", place: "harbor", host: "leo", color: "rose",
  clue: "Two referees, four minutes apart in age. Their table smells faintly of fish.",
  note: "One round of Skill Test, one against one. Win it." });

// Die Zwillinge sitzen während der Rallye an ihrer Fischkiste auf der Hafenmauer
RL.npc("leo", "harbor", ["harbour", 8, 26], "rl_kids");
RL.npc("luz", "harbor", ["harbour", 10, 26], "rl_kids");
RL.SPOTS.push(() => [{ id: "rl:kids_table", label: (typeof S !== "undefined" && S && RL.has(S, ID)) ? "The twins' table (cleared)" : "A fish crate with cards on it",
  map: "harbour", tx: 9, ty: 26, lid: "harbor", action: { id: "rl_kids_table", scene: "rl_kids" } }]);

// ── Die Runde: Rowan gegen das Kind, das gerade sitzt ──
RL.fx("rl:kids", async (io) => {
  const k = KID(S);
  if (!io || typeof io.skillTest !== "function") { mutate(s => { K(s).last = "nobridge"; }); return; }
  let r = null; try { r = await io.skillTest({ id: "rally_kids", seats: [{ id: k, name: NM(k) }], avatar: k, simplified: true, ranked: false }); } catch (e) { r = null; }
  mutate(s => { const a = K(s);
    if (!r || !r.placement) { a.last = "abort"; return; }
    a.place = r.placement; a.last = r.placement === 1 ? "win" : "lose";
    if (a.last === "lose") a.losses = (a.losses || 0) + 1;
  });
});

const LE = (t, o) => Object.assign({ say: "leo", text: t }, o || {});
const LZ = (t, o) => Object.assign({ say: "luz", text: t }, o || {});
const VI = (t, o) => Object.assign({ say: "victoria", text: t }, o || {});
const AS = (t, o) => Object.assign({ say: "ashton", text: t }, o || {});
const N = (t, o) => Object.assign({ text: t }, o || {});
// Zeile des Kindes, das gerade spielt (bzw. des anderen)
const KS = (f) => ({ get say() { try { return KID(S); } catch (e) { return "luz"; } }, text: f });

scene("rl_kids", { steps: [
  { show: "leo" }, { show: "luz" },
  { when: (s) => RL.has(s, ID), jump: "done" },
  { when: (s) => !RL.open(s, ID), jump: "closed" },
  { when: (s) => !K(s).met, jump: "intro" },
  { jump: "again" },

  // ── Erklärung (beim ersten Mal) ──
  { label: "intro" },
  N("On the harbor wall somebody has built a card table out of a fish crate and a tea towel. A cardboard sign leans against it, in two different handwritings: RALLY STATION. SKILL TEST. ONE AGAINST ONE. NO CRYING. Underneath, smaller: (except Leo)."),
  { when: (s) => !MET_(s, "leo") && !MET_(s, "luz"), text: "Two freckled nine-year-olds in matching striped shirts are guarding it. The boy has a bandage on his nose; the girl has braces and glitter stickers on everything, including the sign." },
  LE("\"A rally team! Luz! A REAL one!\""),
  LZ("\"I can see them, Leo. I've got eyes.\""),
  { when: (s) => !MET_(s, "leo") || !MET_(s, "luz"), say: "leo", text: "\"I'm Leo. That's Luz. I'm older.\"" },
  { when: (s) => !MET_(s, "leo") || !MET_(s, "luz"), say: "luz", text: "\"I'm older. By four minutes. He knows.\"" },
  Object.assign({ when: (s) => !MET_(s, "leo") }, MET("leo", "Leo Ruiz")),
  Object.assign({ when: (s) => !MET_(s, "luz") }, MET("luz", "Luz Ruiz")),
  LZ("\"We're a station. Mom asked the mayor and the mayor said yes, and Mom said, 'Don't make it weird.'\""),
  LE("\"It's Skill Test! Like at Ms. Ames's club. You get eighteen cards in your hand—\""),
  LZ("\"—you build your board, you feed the Recycler what you don't want—\""),
  LE("\"—you press Ready, and then you FIGHT.\""),
  LZ("\"One against one. You against one of us. Beat us and you get the marble.\" She pats a jam jar with a single pink marble rolling around inside it. \"Lose and you can play again. Lose again and you can play again. We've got all evening.\""),
  LE("\"We've got till bedtime.\""),
  LZ("\"Bedtime's a scam.\""),
  VI("\"I have played Skill Test once.\" Victoria studies the fish crate. \"I came eighth out of eight. I learned a great deal about the other seven.\""),
  AS("\"Against a nine-year-old.\" Ashton straightens the white-and-gold collar with two fingers. \"Do try to lose gracefully, Vance. Or win gracefully. Either way, gracefully. People are looking.\""),
  LE("\"Who's he?\""),
  LZ("\"He's shiny.\" Luz looks at the collar with real respect. \"Not as shiny as me.\""),
  // Wer spielt? Erstes Mal: Münzwurf aus Luz' Schuh
  LE("\"I'm playing.\""), LZ("\"No, I'M playing.\""), LE("\"You played the last team!\""), LZ("\"The last team didn't COUNT, they were Academy babies.\""),
  N("Luz takes off a sneaker, shakes a coin out of it and flips it onto the crate. Leo calls heads before it lands, then tails, then heads again."),
  { run: (s) => { const a = K(s); a.kid = Math.random() < 0.5 ? "leo" : "luz"; a.met = 1; } },
  { when: (s) => KID(s) === "leo", say: "leo", text: "\"HEADS! Heads! I said heads first! Everyone heard!\"" },
  { when: (s) => KID(s) === "leo", say: "luz", text: "\"You said all of them.\" She puts her shoe back on with enormous dignity. \"Fine. Lose, then. I'll play the winner.\"" },
  { when: (s) => KID(s) === "luz", say: "luz", text: "\"Tails. TAILS. It's a shoe coin. It knows.\"" },
  { when: (s) => KID(s) === "luz", say: "leo", text: "\"Rigged.\" He sits down next to the crate anyway, arms folded. \"Rule of the wall: winner stays on. If she wins, she stays. If she loses, it's me.\"" },
  { jump: "ask" },

  // ── Wiederkommen ──
  { label: "again" },
  { when: (s) => !(K(s).runs || 0), say: "luz", text: "\"You came BACK. Leo, they came back.\"" },
  { when: (s) => (K(s).runs || 0) > 0 && LAST(s) === "lose", text: (s) => NM(KID(s)) + " is still sitting at the crate, exactly where the last round ended, as if nobody had moved since." },
  KS((s) => (K(s).runs || 0) > 0 && LAST(s) === "lose" ? ["\"Winner stays on. That's me. I'm the winner.\"", "\"Again? Okay. I'll go slow. I won't go slow.\"", "\"You were SO close. You weren't. You were a bit close.\""][(K(s).losses || 1) % 3] : "\"Round? Round. Sit.\""),

  { label: "ask" },
  { text: (s) => "Skill Test against " + NM(KID(s)) + ", one against one." },
  { choice: [
    { text: "Sit down at the crate.", goto: "play" },
    { text: "Not yet.", goto: "leave" },
  ] },

  // ── Die Runde ──
  { label: "play" },
  RL.CLOCK(true),
  { run: (s) => { const a = K(s); a.runs = (a.runs || 0) + 1; a.last = ""; } },
  { text: (s) => NM(OTHER(s)) + " deals, very fast and very badly, and appoints " + (OTHER(s) === "leo" ? "himself" : "herself") + " referee. " + NM(KID(s)) + " fans out eighteen cards behind a cupped hand, like a poker player in a film." },
  { fx: "rl:kids" },
  // Ohne Spiel (oder wenn der Haken nicht lief): eine Auswahl entscheidet die Runde
  { when: (s) => LAST(s) === "" || LAST(s) === "nobridge", prompt: "(The card game isn't connected here.)", choice: [
    { text: "Count the round as won.", steps: [{ run: (s) => { const a = K(s); a.last = "win"; a.place = 1; } }] },
    { text: "Count it as lost.", steps: [{ run: (s) => { const a = K(s); a.last = "lose"; a.place = 2; a.losses = (a.losses || 0) + 1; } }] },
  ] },
  { when: (s) => LAST(s) === "win", jump: "won" },
  { when: (s) => LAST(s) === "lose", jump: "lost" },
  // abgebrochen: zählt nicht, dasselbe Kind bleibt sitzen
  RL.CLOCK(false),
  N((s) => "The round falls apart before it's finished. " + NM(KID(s)) + " insists it doesn't count. " + NM(OTHER(s)) + " insists it doesn't count either, for completely different reasons."),
  { jump: "ask" },

  // ── Verloren ──
  { label: "lost" },
  RL.CLOCK(false),
  RL.MISS(ID),
  KS((s) => ["\"WINNER STAYS ON!\" Arms in the air, all the way up. \"I'm the winner. That's me. I'm staying on.\"", "\"Again! I won AGAIN!\" A victory lap around the crate, which is a very small lap.", "\"Good game. GOOD GAME.\" Said exactly the way a grown-up says it, which is somehow worse."][((K(s).losses || 1) - 1) % 3]),
  { text: (s) => NM(OTHER(s)) + (OTHER(s) === "leo" ? " is furious on your behalf. \"You had her! You had her in the third round! Why'd you feed the Recycler the good one?\"" : " leans over the crate. \"You fed the Recycler your best card. I saw. Everybody on the harbor saw.\"") },
  { when: (s) => (K(s).losses || 0) % 2 === 1, say: "ashton", text: "\"Beaten by a child. I shan't tell a soul, Vance.\" He considers. \"I shall tell everyone. Kindly.\"" },
  { when: (s) => (K(s).losses || 0) % 2 === 0, say: "victoria", text: "\"You were winning until the fourth round. Then you were not. I think the fourth round is the problem.\"" },
  { text: (s) => NM(KID(s)) + " stays on. Rule of the wall." },
  { choice: [
    { text: "Again.", goto: "play" },
    { text: "Leave it for now. There are other stations.", goto: "leave" },
  ] },

  // ── Gewonnen ──
  { label: "won" },
  RL.CLOCK(false),
  { text: (s) => "Your last attack lands. " + NM(KID(s)) + " stares at the board for a long second, then at you, then at the board again, as if it might change its mind." },
  { when: (s) => KID(s) === "leo", say: "leo", text: "\"That's... okay. OKAY. That was a good one.\" His bandage wobbles. \"I let you. I didn't let you. Good game.\"" },
  { when: (s) => KID(s) === "leo", say: "luz", text: "\"He didn't let you. He NEVER lets anyone.\" Luz is delighted. \"You beat Leo! Leo, they beat you!\"" },
  { when: (s) => KID(s) === "luz", say: "luz", text: "\"Hm.\" She inspects your board very closely, card by card, the way a judge inspects a cake. \"Okay. Good game. Your board was boring but it was a good kind of boring.\"" },
  { when: (s) => KID(s) === "luz", say: "leo", text: "\"YES! Somebody beat Luz! Finally! I've been waiting my whole LIFE.\" He shakes your hand with both of his." },
  N("Luz unscrews the jam jar with great ceremony and tips the marble into your palm: rose-pink lava glass, warm from sitting in the sun on the wall all afternoon."),
  LZ("\"You have to say thank you to the station.\""),
  LE("\"We're the station.\""),
  { when: (s) => (K(s).runs || 0) === 1, say: "ashton", text: "\"First try. Of course.\" Ashton applauds, three slow claps. \"I taught Vance everything, you know.\" He has taught you nothing." },
  { when: (s) => (K(s).runs || 0) > 1, say: "ashton", text: "\"There. Honor restored. I never doubted you, Vance, apart from all the times I did.\"" },
  { when: (s) => (K(s).losses || 0) > 0, say: "victoria", text: "\"You kept your best card this time.\" Victoria nods to herself. \"I will remember that. I expect I will forget it during an actual game.\"" },
  { when: (s) => !(K(s).losses || 0), say: "victoria", text: "\"You recycled nothing you needed. I had assumed that was a thing people only claim to do.\"" },
  RL.MARBLE(ID),
  ...RL.PICK({ prompt: "The twins insist on a prize from their binders, too. Nothing shiny, Luz says firmly. Pick one for your rally box." }),
  RL.TOKENS(2, "The twins' prize money, counted out twice"),
  { end: true },

  // ── Gehen ──
  { label: "leave" },
  RL.CLOCK(false),
  { say: "luz", text: "\"We'll be here.\"" }, { say: "leo", text: "\"Till bedtime.\"" }, { say: "luz", text: "\"Bedtime's a scam.\"" },
  { end: true },

  // ── Schon gewonnen ──
  { label: "done" },
  LE("\"You already won! Go win other stuff!\""),
  LZ("\"And tell people we're hard. Tell them we're really hard.\""),
  { end: true },

  // ── Nicht mehr spielbar ──
  { label: "closed" },
  LZ("\"The station's closed for your team.\" She shows you the sign. Someone has added: CLOSED. (FOR YOU.)"),
  { end: true },
] });
})(defineWorld, defineScene);
