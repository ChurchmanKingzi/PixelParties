// Pixel Academy — Kampagne, Tag 1 (Überfahrt und Ankunft auf Caldera Key).
// Stand aus dem Artefakt „Academy Playtest“. Dieser Unterordner wird vom Story-Modus (app-campaign.jsx) NICHT geladen; spielbar ist die Academy als eigener Modus unter public/academy/ (Quelle: academy/, Einstieg app-academy.jsx).
// Beim Übertragen: helpers.story (= { world, scenes }) und helpers.data (Personen, Bezeichnungen; siehe data.json) muss der Lader bereitstellen;
// io.popup({ type: 'aff' | 'met' | 'deck', … }) ist optional (ohne es entfallen nur die Einblendungen).
// Der Runner muss Texte als Funktion erlauben (text: (s) => …, ausgewertet mit dem Spielstand) und beim card-Schritt die Seltenheit (rarity) beachten; s.deck = Rowans aktuelles Deck, s.owned = Sammlung je Seltenheit.
const STORY = helpers.story, DATA = helpers.data;
const { AFF, MET, DECK, NOTE, REL, PHOTO, DECKCOUNT, WORDS, ALPHA, CHAL, CHALLENGE, CHAL_ASK, CHAL_PORCH, CHAL_OPEN, LEARN, TELL, WITNESS, FEEL, KNOWS, HEARD, OPINION, BOND, BONDV, ROWAN_BED, ROWAN_BED_SPOT } = helpers;
// ═══════════════════════════════════════════════════════════════════════════════════════════════════
// FIGUREN-QUEST: BRANDEN — „Under Sixteen“ (QUESTS.md › Branden; Rahmen 70-quests.js; Streich und Annis Runde: 71-q-branden-ding.js,
// STORY.ding). Branden ist ZEHN: alles kindgerecht, Rowan ist älterer Freund und Trainingspartner. Kein Flirt, kein Alkohol, kein Einsatz
// um Münzen oder Karten, nichts nach sieben Uhr abends (Thandi: „indoors after seven“; 91-ambient.js KIDS: Branden geht um 19:00 hinein).
// Bauweise wie 71-q-baylee.js: Szenen q_branden_…, Flags/Vars q_branden_…, nur die Schnittstellen STORY.quest / QUEST.* / STORY.ding.
// KEIN Questlog, keine Toasts: Termine nur im Kalender (der Streich, das Feuer), sonst erinnert Branden im Gespräch.
//
// ZEITFENSTER (OPEN O-181): Start an Tag 8–60 nachmittags in der Student Lounge (14:00–16:30, Branden laut Tagesplan dort, 91-ambient.js
//   14–18 Uhr), nie an Tag 12, 19, 20, 23, 26, 27, 47. Branden ist weder Wirt noch Opfer eines Wirts (70-quests.js): keine Visitor-Fassung.
//   Die Trainingspartien spielen an Brandens Duelltisch in der Lounge, 14:00–17:00 (Gesprächsoption bei ihm), höchstens eine je Tag.
//
// ABLAUF (Stufen über QUEST.stage, intern):
//   1  q_branden_start (Lounge): Ein Brief vom Verband ist mit der Fähre gekommen: nächste Saison „CATEGORY: UNDER SIXTEEN“, Georgies
//      Klasse (OPEN O-179). Dort rollen die Großen einen in wenigen Zügen über. „Do it like they do. Beat me by turn eight.“ Drei Partien,
//      acht, sieben, sechs; er zählt laut mit und schreibt danach auf, in welchem Zug er anders hätte spielen müssen ([NEU] der Zettel mit
//      den Zugnummern, „turn sheet“; rückwirkend: Smalltalk in 93-talk-g4.js, Zugnummern auf der Hand). Partie 1 gleich oder später
//      („"Eight, then?"“). Ziel-Duell goal: { winBy: 8 } gegen sein Deck Hot Stuff; io.lastDuel → met (Ziel erreicht) | late (Server-Grund
//      goal_missed: Zeit um) | lost (alles andere: Branden gewinnt, Aufgabe, verwirkt, Startfehler); Züge (OPEN O-180). Verfehlt Rowan
//      das Ziel, hat Branden etwas richtig gemacht, oder Rowan gesteht, geschont zu haben (q_branden_soft, −1): Schonen erkennt das Spiel
//      nicht, Rowan sagt es selbst.
//   2  Partie 2 (winBy 7), frühestens am Tag danach. Danach der Streich: „Training's not just GAMES. It's TIMING.“ Termin P = nächster
//      Werktag (Annis Runde gibt es nur werktags), 16:30 an der Bank unter der Laterne vor der Rare Hall (gate 17/23).
//   3  P: q_branden_plan an der Bank (Branden ruft bis 17:44, oder Ansprechen; ab Viertel vor sechs ist es zu spät: „Even the EGG can't
//      make six from here.“, gilt als verpasst): vier Wecker im Socken, Annis Fahrplan auf einem Heftblatt, vier
//      Fundstellen; Knobelei in der Halle (Modul). Um sechs q_branden_six (in der Halle, vor ihr, oder später an der Bank: Branden
//      erzählt, q_branden_told). Auswertung je Zahl der pünktlichen Wecker; die Lehre: „You knew when Anni does her thing, so you were
//      where she WASN'T. That's what the big kids do to ME.“ Um Viertel vor sieben läuft er zum Tower. Stufe 4.
//   4  Partie 3 (winBy 6): „I'm going to be WATCHING for it.“ Er sieht es kommen (oder hält durch). Hinten auf den Zettel schreibt er
//      etwas, das Rowan nicht sehen darf. Das Feuer: nächster Freitag F (heute, wenn die Partie an einem Freitag bis 16:45 endet; nicht 19
//      und 47), 17:30 am Freitagsfeuer der Bonfire Pit (Thandi hat ihn bis sieben „with Rowan
//      Vance“ ausgetragen). Stufe 5.
//   5  q_branden_fire: Marshmallows; zwei Zweitsemester setzen sich dazu und fragen mit einem Nicken, wer das ist. Rowans Antwort lässt
//      ihn „zuerst angesehen“ werden (Bibel branden_want: ohne Rettungsring; „My training partner.“ am besten). Er gibt Rowan den Zettel
//      (Andenken): vorn die drei Partien, hinten in Kinderschrift „TRAINING PARTNER“. Baylee (wenn da und gekannt) bringt ihn um sieben
//      langsam den Hügel hinauf (Rückgriff auf baylee_x_walked_branden), sonst holt ihn Thandi. QUEST.finish (Skill „Too Much“).
//      Andenken: der Zettel als Gegenstand „Branden's Turn Sheet“ (sprites-items.js, Pockets › Bag) und als Form des Skills.
// VERFALL UND NACHHOLEN (OPEN O-182): Streich verpasst (keine Wecker abgeholt) → einmal auf den nächsten Werktag verlegt (Branden: „You
//   didn't COME.“), beim zweiten Mal fällt er aus (q_branden_ding_off, Stufe 4). Feuer verpasst → einmal auf den nächsten Freitag, beim
//   zweiten Mal endet die Quest still (QUEST.fail, q_branden_lapsed). Ohne Fortschritt (Stufe/Partie) 14 Tage → still beendet (wie Ashton); die Frist ruht, solange Streich oder Feuer noch bevorstehen.
//
// GELESEN: met_branden, met_anni, met_baylee, met_thandi, branden_prank_buddy, branden_scolded, branden_marshmallow_pact, beat_branden,
//   <id>_hollowed, Wissen branden_5, baylee_x_walked_branden; STORY.ding.*.
// NEUE FLAGS: q_branden_soft, (Var q_branden_slow: kam am Streichtag erst nach 17:45), q_branden_told, q_branden_ding_off, q_branden_ding_off_heard, q_branden_pmiss_told, q_branden_fmiss_told, q_branden_partner,
//   q_branden_lapsed, q_branden_lapsed_told; Vars q_branden_d0, q_branden_gday, q_branden_r1..3 (met|late|lost), q_branden_t1..3 (Züge),
//   q_branden_P, q_branden_pmiss, q_branden_F, q_branden_fmiss, q_branden_heard, q_branden_where, q_branden_sig, q_branden_sigday,
//   q_branden_lapsed; (Modul) Var ding, Flags ding_caught, ding_anni_round.
// NEUE FAKTEN: data/knowledge/k78-q-branden.json.
// ═══════════════════════════════════════════════════════════════════════════════════════════════════
(function(world, scene){
const W = STORY.world, Q = STORY.quest, DG = STORY.ding;
const ID = "branden";
const F = (k) => (s) => !!(s.flags || {})[k], NF = (k) => (s) => !(s.flags || {})[k];
const AND = (...f) => (s) => f.every(g => g(s)), OR = (...f) => (s) => f.some(g => g(s)), NOT = (f) => (s) => !f(s);
const V = (s, k) => (s.vars || {})[k];
const AL = (id) => (typeof DATA !== "undefined" && DATA.alias && DATA.alias[id]) || undefined;
const SAY = (id, text, o) => { const st = Object.assign({ say: id, text }, o || {});
  if (!("alias" in st)) Object.defineProperty(st, "alias", { enumerable: true, configurable: true, get: () => AL(id) }); return st; };
const ME = (t) => ({ say: "rowan", text: t });
const N = (t, o) => Object.assign({ text: t }, o || {});
const OPT = (t, steps, o) => Object.assign({ text: t, steps: (t.charAt(0) === "\"" ? [ME(t)] : []).concat(steps || []) }, o || {});
const IF = (c, st) => Object.assign({}, st, { when: c });
const SET = (k, v) => ({ run: (s) => { s.vars = s.vars || {}; s.vars[k] = typeof v === "function" ? v(s) : v; }, _h: ["set", k] });
const BR = (t, o) => SAY("branden", t, o), BA = (t, o) => SAY("baylee", t, o);
const RUN = (s) => Q.running(s, ID);
const STG = (s) => Q.stage(s, ID);
const AT_STAGE = (...n) => (s) => RUN(s) && n.indexOf(STG(s)) >= 0;
const MIN = (h, m) => h * 60 + (m || 0);
const DOWOF = (d) => ((d - 1) % 7 + 7) % 7;                                  // 0 = Montag (Tag 1 ist ein Montag)
const DAYNAME = (d) => ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"][DOWOF(d)];
const PLACE = (id, s) => { try { const P = STORY.talkHelp && STORY.talkHelp.place; return P ? P(id, s) : null; } catch (e) { return null; } };
const NOT_HOST = (id) => (s) => { try { return !!(s.flags || {})["memories_back_" + id]
  || !(s.day >= 27 && typeof STORY.visitorHost === "function" && STORY.visitorHost(s) === id); } catch (e) { return true; } };
const UP = (id) => (s) => !(s.flags || {})[id + "_hollowed"] && NOT_HOST(id)(s);
const cap = (t) => t ? t.charAt(0).toUpperCase() + t.slice(1) : t;
const UPW = (n) => WORDS(n).toUpperCase();
const ML = (id) => (s) => !!(s.flags || {})["met_" + id];
// Branden nennt Rowan „Timekeeper“, wenn Rowan auf der Fähre die Zeit genommen hat (branden_prank_buddy), sonst „ancient one“
const NICK = (s) => (s.flags || {}).branden_prank_buddy ? "Timekeeper" : "Ancient one";

// ═══════════════ Tage ═══════════════
const BLOCK = new Set([12, 19, 20, 23, 26, 27, 47]);                       // Ladder-Morgen, Cup, Bucht-Sturm, die Nacht an der Tür, Zwischenprüfungen
const START_OK = (s) => s.day >= 8 && s.day <= 60 && !BLOCK.has(s.day) && UP(ID)(s);
const WEEKDAY = (d) => DOWOF(d) <= 4;
const nextPrank = (d) => { let x = d + 1; while (x < d + 20 && (!WEEKDAY(x) || BLOCK.has(x))) x++; return x; };
// Das Feuer ist das Freitagsfeuer der Commons (55-first-friday.js); am First Friday (Tag 12) brennt es auch, nur nicht am Cup (19) und an
// Tag 47 (Zwischenprüfungen), wie die Sperrtage der anderen Quests. Tag 26 geht (umb_last_evening beginnt erst 18:00 an Bungalow 5, der
// erste Friday Night Draft um 18:30 in der Stadt: Rowan wählt). Die Partie 3 an einem Freitag bis Viertel vor fünf: dann noch heute.
// Längste Wartezeit so zwei Wochen (Partie 3 an Tag 13–18 → 26), die Verfallsfrist ruht so lange (OPEN O-181).
const FIRE_BLOCK = new Set([19, 47]);
const nextFire = (d, today) => { let x = today ? d : d + 1; while (x < d + 30 && (DOWOF(x) !== 4 || FIRE_BLOCK.has(x))) x++; return x; };
// „Friday. Not this one, …“: wie weit das Feuer weg ist, in Brandens Worten (gezählt werden die Freitage dazwischen)
const FWHEN = (s, up) => { const f = F_(s), n = f - s.day;
  if (n <= 0) return up ? "TODAY" : "Today"; if (n === 1) return "Tomorrow";
  let skip = 0; for (let x = s.day + 1; x < f; x++) if (DOWOF(x) === 4) skip++;
  if (!skip) return DOWOF(s.day) === 4 ? "Next Friday" : DAYNAME(f);
  if (DOWOF(s.day) === 4) return DAYNAME(f) + (skip >= 2 ? ". Not next Friday, and not the one after either" : ". Not next Friday, the one AFTER");
  return DAYNAME(f) + (skip >= 2 ? ". Not this one, and not the next one either" : ". Not this one, the one AFTER"); };
const P_ = (s) => V(s, "q_branden_P") || 0, F_ = (s) => V(s, "q_branden_F") || 0;
const WHEN = (s, d) => d === s.day ? "Today" : d === s.day + 1 ? "Tomorrow" : DAYNAME(d) + (d - s.day >= 7 ? ", not this one, the next one" : "");
// Brandens Tisch in der Lounge (Tagesplan), nachmittags; höchstens eine Partie am Tag
const AT_TABLE = (s) => s.location === "student_lounge" && PLACE(ID, s) === "student_lounge" && s.minutes >= MIN(14) && s.minutes < MIN(17);
const GAME_OK = (s) => AT_TABLE(s) && (V(s, "q_branden_gday") || 0) < s.day;
const AT_GATE = (s) => ["main_gate", "rare_lobby", "rare_common_room"].indexOf(s.location) >= 0;
const PRANK_DAY = (s) => AT_STAGE(3)(s) && s.day === P_(s);
const ARMED = (s) => !!DG && DG.armed(s, P_(s));
const SETTLED = (s) => !!DG && DG.settled(s);
const BAY = (s) => ML("baylee")(s) && UP("baylee")(s);
const ANN = (s) => ML("anni")(s);

// ═══════════════ Anmelden ═══════════════
Q.def(ID, {
  title: "Under Sixteen",
  start: "q_branden_start",
  window: START_OK,
  cheat: (s) => {
    if (s.day < 8) s.day = 8;
    while (!START_OK(s) && s.day < 60) s.day++;
    s.minutes = MIN(14, 30);
    s.flags = s.flags || {}; s.vars = s.vars || {};
    s.flags.met_branden = true;
  }
});

// ═══════════════ Die drei Partien ═══════════════
const X_OF = { 1: 8, 2: 7, 3: 6 };
const LINES = {
  1: { greeting: "Turn ONE! I'm counting out LOUD. Eight's the line, Rowan. Don't you DARE go easy!",
    victory: "I'm still HERE! You'd better not have gone EASY!", defeat: "Okay. OKAY. I'm writing it DOWN.",
    heroKilled: "That's one! I SAW that coming! …I didn't see that coming." },
  2: { greeting: "SEVEN! Seven's the line! Like the big kids! GO!",
    victory: "STILL HERE! Seven turns and STILL HERE!", defeat: "That was FAST. That was REALLY fast. Good.",
    heroKilled: "HEY! I was going to burn you with that one!" },
  3: { greeting: "Six. I'm WATCHING for it this time. Go on. Try.",
    victory: "I SAW it coming! I SAW it!", defeat: "Turn six. I saw it. I SAW it, I just couldn't stop it.",
    heroKilled: "That one I saw. I'm counting it as SEEN." }
};
const R_ = (n) => (s) => V(s, "q_branden_r" + n) || "late";
const T_ = (n) => (s) => V(s, "q_branden_t" + n) || X_OF[n];
const IS = (n, r) => (s) => R_(n)(s) === r;
// Zug, in dem er hätte anders spielen müssen (met) bzw. in dem er es richtig gemacht hat (late)
const K_ = (n) => (s) => { const t = T_(n)(s); return n === 3 ? Math.max(2, t - 1) : Math.max(2, t - 3); };
const RESULT = (n) => ({ run: (s, io) => {
  const d = io && io.lastDuel, ok = !!d && d.duel === "q_branden_game" + n, X = X_OF[n];
  const t = ok && typeof d.turns === "number" && d.turns > 0 ? d.turns : X;
  // Ziel erreicht → met; Zeit abgelaufen (Server: goal_missed) → late; alles andere (Branden gewinnt, Aufgabe, verwirkt, Startfehler) → lost
  const r = ok && d.goalMet ? "met" : ok && !d.error && /goal_missed/.test(String(d.reason || "")) ? "late" : "lost";
  s.vars["q_branden_r" + n] = r; s.vars["q_branden_t" + n] = r === "late" ? X : t; s.vars.q_branden_gday = s.day;
}, _h: ["set", "q_branden_r" + n] });
// eine Zeile des Zettels (Großbuchstaben, Zahlen in Worten)
const LESSON = { 1: ["STOP SETTING UP", "KEEP A BLOCKER BACK"], 2: ["BURN THE BIG ONE FIRST", "BURNED THE BIG ONE FIRST"], 3: ["SAW IT. ONE TURN LATE", "SAW IT COMING"] };
const SHEETLINE = (n) => (s) => {
  const r = R_(n)(s), X = X_OF[n];
  const head = "GAME " + UPW(n) + ": ";
  if (r === "lost") return head + "I WON (DOESN'T COUNT).";
  if (r === "late") return head + "NOT BY " + UPW(X) + "! TURN " + UPW(K_(n)(s)) + ", " + LESSON[n][1] + ".";
  return head + "TURN " + UPW(T_(n)(s)) + ". TURN " + UPW(K_(n)(s)) + ", " + LESSON[n][0] + ".";
};
const SHEET = (s) => [1, 2, 3].map(n => SHEETLINE(n)(s)).join(" ");

// Nach der Partie: was Branden sagt und aufschreibt (je Ausgang)
function AFTER(n) {
  const X = X_OF[n], XW = WORDS(X);
  const steps = [];
  // ── Ziel erreicht ──
  if (n === 1) steps.push(
    N((s) => "He counts the turns out loud, his and yours, all the way through. On " + WORDS(T_(1)(s)) + " he stops counting, because there's nothing left to count.", { when: IS(1, "met") }),
    BR((s) => "\"" + cap(WORDS(T_(1)(s))) + ".\" Quietly, for him. Then, at full volume: \"TURN " + UPW(T_(1)(s)) + "! I didn't even GET to my good bit!\"", { when: IS(1, "met") }));
  if (n === 2) steps.push(
    N((s) => "Turn " + WORDS(T_(2)(s)) + ". He calls it out himself as it goes in, before you can, like somebody reading the weather.", { when: IS(2, "met") }),
    BR("\"That was FAST. That's what they DO.\" He doesn't sound upset. He sounds like he's been shown a trick.", { when: IS(2, "met") }));
  if (n === 3) steps.push(
    BR((s) => "\"Turn " + WORDS(T_(3)(s)) + ".\" He's bouncing. \"I SAW it. I saw it on turn " + WORDS(K_(3)(s)) + " and I couldn't stop it, but I SAW it!\"", { when: IS(3, "met") }),
    BR("\"That's the first time I ever SAW it coming. Before, it just CAME.\"", { when: IS(3, "met") }),
    IF(NOT(IS(3, "lost")), LEARN("branden_x_saw_it_coming")));
  // ── verfehlt: er hat gehalten ──
  steps.push(
    BR(n === 1 ? "\"" + cap(XW) + " turns and I'm still HERE!\" He's on his feet. Then, narrowly: \"Did you go EASY?\""
      : n === 2 ? "\"SEVEN! And I'm still HERE!\" He climbs onto his chair to say it, then climbs down again, slowly, and narrows his eyes. \"You didn't go EASY. Did you?\""
      : "\"Six, and still HERE.\" He doesn't jump up this time. He looks at you very hard instead. \"Did you go EASY? Tell the TRUTH.\"", { when: IS(n, "late") }),
    { when: IS(n, "late"), choice: [
      OPT("\"No. You stopped me.\"", [
        BR((s) => "\"I STOPPED you.\" " + (n === 1 ? "He says it like a law." : n === 2 ? "Loud enough for the whole lounge." : "Quietly, which is worse.") + " \"Turn " + WORDS(K_(n)(s)) + ". " + (n === 1 ? "I kept a blocker back. I'm doing that FOREVER." : n === 2 ? "I burned your big one first. FIRST." : "I saw it coming and I was somewhere ELSE.") + "\""),
        AFF("branden", 1, "Told me I'd stopped him")]),
      OPT("\"…Maybe a bit.\"", [
        BR("\"Don't write that down.\" Small and very quick. Then: \"Don't go easy. Not EVER. If you go easy, I don't learn anything. I just win, and winning's not the POINT today.\""),
        { flag: "q_branden_soft" }, AFF("branden", -1, "Went easy on me")], { hint: "Honest" })
    ] });
  // ── verloren: er hat gewonnen ──
  steps.push(
    BR(n === 1 ? "\"I WON.\" He doesn't look pleased. He looks suspicious. \"That's not what they DO. They don't lose to me. That's the whole POINT of them.\""
      : n === 2 ? "\"I won. AGAIN.\" He says it like bad news. \"You're supposed to be the big kids. Big kids don't LOSE to me.\""
      : "\"I won.\" Not even loud. \"That's no good. I wanted to SEE it coming, and nothing CAME.\"", { when: IS(n, "lost") }),
    { when: IS(n, "lost"), choice: [
      OPT("\"You played well.\"", [BR("\"I ALWAYS play well.\" Fiercely. \"Do it like THEM.\"")]),
      OPT("\"Next time I'll be faster.\"", [BR("\"You'd BETTER.\" A grin, at last. \"I'll be READY.\""), AFF("branden", 1, "Promised to be faster")])
    ] });
  // ── der Zettel ──
  if (n === 1) steps.push(
    N("He pulls a page from a school notebook out of his sleeve, folded in four, and flattens it on the table with both hands."),
    BR("\"Turn sheet. A NEW one. For this.\" He writes GAME ONE at the top, in capitals, with his tongue out."),
    { when: IS(1, "met"), choice: [
      OPT("\"Where did it go wrong?\"", [
        N("He frowns at the cards for a long time, which for Branden is eleven seconds."),
        BR((s) => "\"Turn " + WORDS(K_(1)(s)) + ". I was setting up, and you were HITTING.\" He writes it down. \"They don't WAIT for you to set up. That's the whole THING.\""),
        AFF("branden", 1, "Made me find the turn myself")]),
      OPT("\"You were setting up. I was hitting.\"", [
        BR((s) => "\"…Turn " + WORDS(K_(1)(s)) + ". I was setting up.\" He writes it down, hard. \"They don't WAIT for you to set up.\"")])
    ] },
    LEARN("branden_x_turn_sheet"));
  else steps.push(
    N(n === 2 ? "Out comes the turn sheet from his sleeve, softer already from folding. He writes GAME TWO under the first line, in capitals, and pauses over it."
      : "The turn sheet again, soft as a hanky by now. GAME THREE goes under the two lines already there, and he holds the pencil over it for a long time.", { when: NOT(IS(n, "lost")) }),
    N(n === 2 ? "Out comes the turn sheet. He writes GAME TWO, then I WON, then, after a fight with himself, DOESN'T COUNT."
      : "The turn sheet again. GAME THREE, I WON, and this time DOESN'T COUNT goes down without a fight.", { when: IS(n, "lost") }),
    BR((s) => "\"Turn " + WORDS(K_(n)(s)) + ".\" He taps the pencil on it. \"" + (n === 2 ? "Burn the big one FIRST. Not the little ones. The little ones are a TRAP." : "One turn late. Next time I see it two turns early.") + "\"", { when: IS(n, "met") }));
  return steps;
}
const GAME = (n) => [
  { duel: "q_branden_game" + n, opponent: "branden", opponentName: "Branden Sunflower", goal: { winBy: X_OF[n] }, lines: LINES[n], mustWin: false },
  RESULT(n),
  { time: 30 },
  ...AFTER(n)
];

// ═══════════════ 1 · Der Brief (Student Lounge) ═══════════════
scene("q_branden_start", {
  background: "student_lounge",
  steps: [
    QUEST.begin(ID), QUEST.stage(ID, 1), SET("q_branden_d0", (s) => s.day),
    { show: "branden" },
    N("At the duel table by the lounge window, Branden is sitting still. Branden. Sitting still. In front of him is an envelope with a stamp on it, opened very neatly, which is also not like him."),
    BR("\"It came on the ferry.\" He doesn't look up. \"From the federation. About next season.\""),
    N("He turns the letter round so you can read it. Under a crest and a lot of small print, one line has been gone over in pencil until the paper shines: CATEGORY: UNDER SIXTEEN."),
    BR("\"I'm too old for the ten-and-unders next year. So they put me in the under-sixteens.\" Small and quick: \"Georgie's category.\"", { when: (s) => !KNOWS(s, "branden_5") }),
    BR("\"I TOLD you. Next year.\" Small and quick: \"It's got a STAMP now.\"", { when: (s) => KNOWS(s, "branden_5") }),
    LEARN("branden_5", "branden_x_u16_letter"),
    BR("\"I watched the under-sixteens at nationals. They don't PLAY. They just hit you. The big kids roll you over by turn six, before your deck's even AWAKE.\""),
    BR("\"I've never been beaten by turn eight. Not since I was SEVEN.\" A pause. \"So I don't know what it looks like. Coming.\""),
    LEARN("branden_x_u16_fast"),
    { choice: [
      OPT("\"What do you need?\"", [BR("\"YOU.\" At once. \"Do it like they do. Beat me by turn eight.\""), AFF("branden", 1, "Asked what I needed")]),
      OPT("\"You'll be fine. You're a champion.\"", [
        BR("\"I'm a champion of TEN-AND-UNDERS.\" Fiercely. \"That's the PROBLEM.\""),
        AFF("branden", -1, "Told me I'd be fine"),
        BR("\"Do it like they do. Beat me by turn eight.\"")]),
      OPT("Sit down across from him and wait.", [
        N("You sit down across from him and wait. It takes him nine seconds, which you suspect is a record."),
        BR("\"Do it like they do. Beat me by turn eight.\"")])
    ] },
    BR("\"Then seven. Then six. Three games. I count OUT LOUD, and afterwards I write down where I went wrong.\" He jabs the table. \"And you don't go easy. That's a rule. It's MY rule.\""),
    BR("\"And it's my REMATCH. From the ferry. I said tomorrow.\" A pause. \"It's a LOT of tomorrows later. It still counts.\"", { when: F("beat_branden") }),
    NOTE("branden", "Next year he has to play the under-sixteens, Georgie's category, where the big kids win fast. Asked you to beat him by turn eight, then seven, then six, so that he learns to see it coming."),
    { choice: [
      OPT("\"Deal.\"", [], { hint: "Duel" }),
      OPT("\"Not today.\"", [
        BR("\"Tomorrow, then. Tomorrow's a REAL day.\" He folds the letter in half, then in half again. \"Not a LATER.\""),
        { talk: true, time: 2 }, { end: true }])
    ] },
    { label: "game" },
    ...GAME(1),
    QUEST.stage(ID, 2),
    BR("\"Tomorrow. SEVEN.\" He tucks the sheet up his sleeve, next to something that crackles like a booster wrapper."),
    AFF("branden", 2, "Beat me fast, like they do")
  ]
});
// Partie 1, wenn Rowan beim Brief „Not today.“ gesagt hat
scene("q_branden_game1", { background: "student_lounge", steps: [
  { show: "branden" },
  BR("\"EIGHT.\" He's got the table cleared before you've sat down. \"I've been practicing my face. This is my face for when I lose.\" It is not a convincing face."),
  ...GAME(1),
  QUEST.stage(ID, 2),
  BR("\"Tomorrow. SEVEN.\""),
  AFF("branden", 2, "Beat me fast, like they do")
] });

// ═══════════════ 2 · Sieben, und der Streich ═══════════════
scene("q_branden_game2", { background: "student_lounge", steps: [
  { show: "branden" },
  BR("\"SEVEN.\" He shows you the sheet, with GAME ONE on it, before he lets you sit. \"I've read it NINE times. I'm not setting up this time.\""),
  ...GAME(2),
  AFF("branden", 2, "Beat me fast again"),
  SET("q_branden_P", (s) => nextPrank(s.day)), SET("q_branden_pmiss", 0),
  QUEST.stage(ID, 3),
  BR("\"Training's not just GAMES.\" He leans over the table and lowers his voice, which for Branden is still quite loud. \"It's TIMING. The big kids know when you're going to do your thing. So they're somewhere ELSE.\""),
  BR("\"So I'm going to practice knowing. On Anni.\"", { when: ANN }),
  BR("\"So I'm going to practice knowing. On Anni. She's on my floor, she's got a red PEN, she does ROUNDS.\"", { when: NOT(ANN) }),
  BR("\"It's a prank. A NICE one. At the Rare Hall, because they've had the shield for THREE YEARS and they need a ding.\""),
  BR("\"And nobody gets wet. You said, about the lifebuoy. This one's DRY.\"", { when: F("branden_scolded") }),
  { choice: [
    OPT("\"I'm in.\"", [BR("\"I KNEW it.\""), AFF("branden", 1, "Said yes to the ding")]),
    OPT("\"Is a prank training?\"", [BR("\"EVERYTHING's training.\" Very seriously. \"Teeth are training.\"")]),
    OPT("\"What's a ding?\"", [BR("\"You'll SEE. That's the POINT of a ding.\"")])
  ] },
  BR((s) => "\"" + WHEN(s, P_(s)) + ". Half past four. The bench outside the Rare Hall, under the lamp.\" He taps his wrist. \"Bring a WATCH.\""),
  NOTE("branden", "Has a prank planned for the Rare Hall, 'a nice one': meet him on the bench under the lamp outside the Rare Hall at half past four, with a watch."),
  { talk: true, time: 2 }
] });

// ═══════════════ 3 · Der Streich: an der Bank ═══════════════
const TIMETABLE_STEP = N(() => "His capitals, pressed so hard they come through on the back: " + (DG ? DG.TIMETABLE : ""));
scene("q_branden_plan", { background: "main_gate", steps: [
  { show: "branden" },
  N("On the bench under the lamp outside the Rare Hall, Branden is sitting on a bulging sock. The sock is ticking."),
  BR((s) => "\"" + NICK(s).toUpperCase() + "! You CAME!\""),
  N("He tips the sock out onto the bench between you: four kitchen timers. A china hen the size of a loaf, a red plastic tomato, a tin rocket with fins and a little white egg."),
  BR("\"The Hen's an HOUR. The Tomato's forty-five. The Rocket's half an hour. The Egg's fifteen minutes.\" He taps each one. \"And they only ding if you wind them ALL the way. Otherwise they just tick and give up.\""),
  LEARN("branden_x_timers"),
  BR("\"At six o'clock, all four go DING. At ONCE.\" He holds up four fingers, then closes them into a fist. \"One ding is a timer. Four dings at once is an EVENT.\""),
  BR("\"Four places. I picked them. I've been in nine times as a GUEST and I signed my name BIG.\""),
  N("He counts them off on his fingers: under the karaoke machine's dust cover, in the cookie tin by the kettle, behind the inter-dorm shield, and in the empty brass mailbox at the bottom of the wall."),
  BR("\"And ANNI.\" He hands you a folded sheet."),
  TIMETABLE_STEP,
  BR("\"Five o'clock she reads the lobby board. Quarter past she goes UP. Half past she comes DOWN and reads the shield. Quarter to, she's GONE.\" A pause. \"If she sees you hiding a timer, she'll do a FACE.\"",
    { when: (s) => !DG || DG.roundOn(s) }),
  BR("\"Only Anni's not doing her round this week. Thandi says she's poorly.\" Quickly: \"So it's EASY mode. It still has to be SIX.\"", { when: (s) => !!DG && !DG.roundOn(s) }),
  BR("\"I can't go in. Anni knows my FACE.\" He points straight up at the upstairs windows. \"I'll be HERE. Under the window. Watching.\""),
  { choice: [
    OPT("\"Why six?\"", [BR("\"Because at six EVERYBODY comes down for supper. Maximum AUDIENCE.\"")]),
    OPT("\"Which one goes where?\"", [BR("\"That's YOUR job.\" Delighted. \"You're the timekeeper. I did the RESEARCH.\"")]),
    OPT("Take the sock.", [N("You take the sock. It ticks against your leg like a second, smaller heart.")])
  ] },
  DG ? DG.arm() : { run: () => {} },
  LEARN("branden_x_six_oclock_ding"),
  NOTE("branden", "The Six O'Clock Ding: four kitchen timers hidden round the Rare Hall, all to ring at six at once. Only full winds ring. Anni reads the noticeboards there at five."),
  { show: "branden", for: 2 },
  N((s) => "It's " + (DG ? DG.CLOCK(s.minutes) : "half past four") + ". Branden sits down on his hands, to keep them still, and looks at the door of the Rare Hall as if it owed him money."),
  { talk: true, time: 1 },
  { mapTo: ["gate", 17, 22] }
] });
// Ansprechen an der Bank: vor dem Plan der Plan, nach sechs die Auswertung, sonst Anfeuern
const LATE_CALL = MIN(17, 45);                                                 // danach klingelt um sechs nichts mehr pünktlich
scene("q_branden_bench", { background: "main_gate", steps: [
  { when: AND(NOT(ARMED), (s) => s.minutes < LATE_CALL), scene: "q_branden_plan" }, { when: AND(NOT(ARMED), (s) => s.minutes < LATE_CALL), end: true },
  { when: NOT(ARMED), show: "branden" },
  BR((s) => "\"It's " + (DG ? DG.CLOCK(s.minutes) : "nearly six") + ".\" He holds the sock against his chest. \"Even the EGG can't make six from here. Ancient people are SLOW.\"", { when: NOT(ARMED) }),
  IF(NOT(ARMED), SET("q_branden_slow", (s) => s.day)),
  { when: NOT(ARMED), talk: true, time: 1 }, { when: NOT(ARMED), end: true },
  { when: (s) => s.minutes >= MIN(18), scene: "q_branden_six" }, { when: (s) => s.minutes >= MIN(18), end: true },
  { show: "branden" },
  BR((s) => s.minutes < MIN(17) ? "\"GO! It's " + DG.CLOCK(s.minutes) + "! Anni's at FIVE!\"" : "\"She's IN there! I SAW her go in!\" In a whisper that carries. \"GO!\""),
  { choice: [
    OPT("Read his timetable again.", [TIMETABLE_STEP]),
    OPT("\"Going.\"", [])
  ] },
  { talk: true, time: 1 }
] });

// ═══════════════ Sechs Uhr ═══════════════
const RES = (s) => (DG ? DG.result(s) : { on: 0, early: 0, late: 0, caught: 0, none: 4, list: [] });
const TN = (t) => (DG && DG.TIMERS[t] ? DG.TIMERS[t].name : t);
const PL = (x) => (DG && x && x.spot && DG.SPOTS[x.spot] ? DG.SPOTS[x.spot].from : "somewhere inside");
const LIST = (a) => a.length < 2 ? (a[0] || "") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1];
const LATECAP = MIN(18, 43);                                                   // Branden wartet höchstens bis Viertel vor sieben
const OF = (kind) => (s) => RES(s).list.filter(x => x.kind === kind && (kind !== "late" || x.ring <= LATECAP));
const ON = (s) => RES(s).on;
const WHERE = (s) => V(s, "q_branden_where") || "out";
const INH = (s) => WHERE(s) === "in";
const HEARD = (s) => !!V(s, "q_branden_heard");
// Ein zu spät gezogener Wecker (k-ter in der Reihenfolge des Klingelns)
const LATE = (k) => N((s) => { const x = OF("late")(s)[k]; return x ? "Then, at " + DG.CLOCK(x.ring) + ", " + (INH(s) ? "from " + PL(x) : "from somewhere inside") + ": " + TN(x.t) + ". On its own. Late." : ""; },
  { sfx: "ping", when: (s) => HEARD(s) && OF("late")(s).length > k });
scene("q_branden_six", { background: "@view", steps: [
  SET("q_branden_heard", (s) => !DG || DG.settled(s) ? 0 : (s.minutes <= MIN(18, 2) ? 1 : 0)),   // gehört hat Rowan es nur, wenn er um sechs da war
  SET("q_branden_where", (s) => (DG && DG.inside(s)) ? "in" : "out"),
  DG ? DG.settle() : { run: () => {} },
  { when: AND(NOT(HEARD), INH), text: "Outside, Branden is still on the bench under the lamp. You go out to him." },
  { when: AND(NOT(HEARD), INH), goto: "main_gate", travel: 0 }, { when: AND(NOT(HEARD), INH), mapTo: ["gate", 17, 22] },
  { when: NOT(HEARD), scene: "q_branden_told" }, { when: NOT(HEARD), jump: "bye" },
  // ── was Rowan hört ──
  N((s) => "Six o'clock. And from " + LIST(OF("on")(s).map(PL)) + ", all at once: *DING*.", { sfx: "ping", when: (s) => INH(s) && ON(s) >= 1 }),
  N((s) => "Six o'clock. Through the open windows of the Rare Hall, from " + (ON(s) > 1 ? WORDS(ON(s)) + " places at once" : "somewhere inside") + ": *DING*.", { sfx: "ping", when: (s) => !INH(s) && ON(s) >= 1 }),
  N("The whole Rare Hall stops. Somebody on the stairs shouts, \"WHO'S GOT AN EGG TIMER?\" and somebody else shouts back, \"WHO'S GOT FOUR?\"", { when: (s) => ON(s) === 4 }),
  N("Blue collars come out of doors on two floors at once, looking for the joke. One of them finds it and holds it up, still ringing, to general applause.", { when: (s) => ON(s) === 3 }),
  N((s) => "Two at once, " + (new Set(OF("on")(s).map(x => DG && DG.SPOTS[x.spot] ? DG.SPOTS[x.spot].room : x.spot)).size > 1 ? "from two different rooms" : "from two corners of the same room")
    + ", which might be a coincidence. Somebody laughs, then somebody else does, which settles it.", { when: (s) => ON(s) === 2 }),
  N("One ding. A girl in a blue collar looks round, finds nothing, shrugs and goes in to supper.", { when: (s) => ON(s) === 1 }),
  N("Six o'clock comes, and goes. Nothing dings.", { when: (s) => ON(s) === 0 && !OF("late")(s).length }),
  N("Six o'clock comes. Nothing dings, yet.", { when: (s) => ON(s) === 0 && OF("late")(s).length > 0 }),
  LATE(0), LATE(1), LATE(2), LATE(3),
  { run: (s) => { s.minutes = Math.max(s.minutes, OF("late")(s).reduce((m, x) => Math.max(m, x.ring), MIN(18)) + 2); }, _h: ["time_set"] },
  { when: INH, text: "You go out to the bench, at the speed of somebody with nowhere particular to be." },
  { when: INH, goto: "main_gate", travel: 0 }, { when: INH, mapTo: ["gate", 17, 22] },
  { show: "branden" },
  // ── Branden ──
  BR("\"FOUR!\" He's standing on the bench. \"ALL FOUR! At SIX! Did you HEAR it? They heard it in the TOWER!\"", { when: (s) => ON(s) === 4 }),
  BR("\"TIMEKEEPER!\"", { when: (s) => ON(s) === 4 && !!(s.flags || {}).branden_prank_buddy }),
  N("Above you, blue collars are leaning out of three windows, looking for whoever did it. Branden looks at the sky as if he has never seen a kitchen timer in his life.", { when: (s) => ON(s) === 4 }),
  BR((s) => "\"A " + WORDS(ON(s)).toUpperCase() + "-DING!\" Pleased, then, fairly: \"A " + WORDS(ON(s)) + "-ding counts. Four would've counted MORE.\"", { when: (s) => ON(s) === 2 || ON(s) === 3 }),
  BR("\"One ding.\" Small and quick. \"Don't write that down.\" Then: \"Anni's very hard to time. It's not your fault. It's ANNI's.\"", { when: (s) => ON(s) === 1 }),
  BR("\"Nothing DINGED.\" He looks at the windows for a long time. Then, bravely: \"That's okay. That's DATA.\"", { when: (s) => ON(s) === 0 }),
  IF((s) => ON(s) === 4, AFF("branden", 2, "The Six O'Clock Ding: all four at once")),
  IF((s) => ON(s) === 2 || ON(s) === 3, AFF("branden", 1, "The Six O'Clock Ding")),
  BR((s) => "\"Anni's got " + LIST(OF("caught")(s).map(x => TN(x.t))) + "! I SAW her through the window, carrying it like a BABY.\" Delighted, then worried: \"She'll bring it to my DOOR. She checks my door anyway. I pretend I'm asleep.\"",
    { when: (s) => OF("caught")(s).length > 0 }),
  IF((s) => OF("caught")(s).length > 0, LEARN("anni_x_checks_branden_door")),
  BR((s) => "\"And " + LIST(OF("early")(s).map(x => TN(x.t))) + " went off EARLY. On its own. I heard it from HERE.\" He shakes his head like an old man. \"An early ding's just a timer going off.\"",
    { when: (s) => OF("early")(s).length > 0 }),
  BR("\"They'll bring them BACK. They've all got my name on the bottom.\" Smugly. \"That's not getting CAUGHT. That's called SIGNING it.\"", { when: (s) => ON(s) >= 2 }),
  BR("\"But SEE?\" He grabs your sleeve. \"You knew when Anni does her thing, so you were where she WASN'T.\" He thinks about it with his whole face. \"That's what the big kids do to ME.\""),
  BR("\"Six. Next game.\" He points at you. \"And I'm going to be WATCHING for it.\""),
  { label: "bye" },
  N((s) => "It's " + (DG ? DG.CLOCK(s.minutes) : "after six") + ", and he has to be in by seven. He takes his sock back, "
    + (RES(s).none > 0 ? "and whatever is still in it" : "empty now, and flaps it like a flag") + ", and sets off up the path to the Tower at a run."),
  { exit: "branden" },
  { flag: "q_branden_told" }, QUEST.stage(ID, 4),
  NOTE("branden", "After the Six O'Clock Ding: 'You knew when Anni does her thing, so you were where she wasn't. That's what the big kids do to me.' Next game: by turn six."),
  { talk: true, time: 1 }
] });
// Branden erzählt, wie es war (Rowan war um sechs nicht da; an der Bank nach sechs oder am Tag danach)
scene("q_branden_told", { background: "@view", steps: [
  { show: "branden" },
  DG ? DG.settle() : { run: () => {} },
  N("He holds out his hand for the sock before anything else. You give it back. He looks inside, counts, and nods.", { when: (s) => s.day > P_(s) && ARMED(s) }),
  BR((s) => "\"Nothing DINGED.\" Small and quick. \"" + (s.day > P_(s) ? "I sat on the bench till quarter to seven." : "I've been on this bench since HALF PAST FOUR.") + " You didn't hide ANY of them.\"", { when: (s) => !DG || !DG.any(s) }),
  BR("\"You took the SOCK. Taking the sock is a PROMISE.\"", { when: (s) => !DG || !DG.any(s) }),
  IF((s) => !DG || !DG.any(s), AFF("branden", -1, "Didn't hide the timers")),
  BR("\"You MISSED it!\" At once, at full volume. \"ALL FOUR! At SIX! The Rare Hall went MAD!\"", { when: (s) => ON(s) === 4 }),
  BR((s) => "\"You MISSED it! A " + WORDS(ON(s)).toUpperCase() + "-DING! At six!\" Fairly: \"Four would've counted more.\"", { when: (s) => ON(s) === 2 || ON(s) === 3 }),
  BR("\"One ding.\" Small and quick. \"At six. Just the one. Don't write that down.\"", { when: (s) => ON(s) === 1 }),
  BR("\"Nothing dinged at six.\" He thinks. \"Some of them dinged at OTHER times. That's not the same.\"", { when: (s) => ON(s) === 0 && !!DG && DG.any(s) }),
  IF((s) => ON(s) >= 2, AFF("branden", 1, "The Six O'Clock Ding")),
  BR((s) => "\"And Anni's got " + LIST(OF("caught")(s).map(x => TN(x.t))) + ". She'll bring it to my DOOR.\"", { when: (s) => OF("caught")(s).length > 0 }),
  BR("\"But if you know when somebody does their thing, you can be where they AREN'T.\" He nods, very seriously. \"That's what the big kids do to ME. Six, next game. I'm WATCHING for it.\"",
    { when: (s) => !!DG && DG.any(s) }),
  BR("\"Six, next game. I'm going to be WATCHING for it.\"", { when: (s) => !DG || !DG.any(s) }),
  { flag: "q_branden_told" }, QUEST.stage(ID, 4),
  { talk: true, time: 1 }
] });

// ═══════════════ 4 · Sechs ═══════════════
scene("q_branden_game3", { background: "student_lounge", steps: [
  { show: "branden" },
  BR("\"SIX.\" He sits on his hands, then takes them out again, because he needs them. \"I've been thinking about the ding. About Anni. About being where they AREN'T.\""),
  BR("\"I'm going to watch for your THING. Go on. Try.\""),
  ...GAME(3),
  AFF("branden", 2, "Played me properly, three times"),
  N("Then he turns the sheet over and writes something on the back with his arm curled round it, so you can't see, and puts it up his sleeve very fast."),
  BR("\"Don't LOOK.\""),
  SET("q_branden_F", (s) => nextFire(s.day, DOWOF(s.day) === 4 && s.minutes <= MIN(16, 45))), SET("q_branden_fmiss", 0),
  QUEST.stage(ID, 5),
  BR((s) => "\"" + FWHEN(s) + ". The fire at the Commons, half past five. Marshmallows.\" A breath. \"Thandi says I can, till SEVEN, if somebody ancient is there. You're ancient.\""),
  BR("\"Not on CUP day. Thandi says the Commons will be full of ancient people CRYING.\"", { when: (s) => s.day < 19 && F_(s) > 19 }),
  BR("\"Not in EXAMS week. Thandi says. It's HER rule.\"", { when: (s) => s.day < 47 && F_(s) > 47 }),
  { choice: [
    OPT("\"I'll be there.\"", [BR("\"With a FORK. A long one. Not a STICK.\""), AFF("branden", 1, "Said yes to the fire")]),
    OPT("\"Ancient?\"", [BR("\"You're NINETEEN.\" With great patience. \"That's practically a GRANDDAD.\"")])
  ] },
  NOTE("branden", "Asked you to the Friday fire at the Commons Bonfire Pit, half past five, for marshmallows. Thandi lets him stay till seven if somebody older is there."),
  { talk: true, time: 1 }
] });

// ═══════════════ 5 · Marshmallows am Feuer ═══════════════
scene("q_branden_fire", { background: "bonfire_pit", steps: [
  { show: "branden" },
  N("Somebody has lit the Friday fire early, for the cooking crowd. Branden is already there, on a log, with a bag of marshmallows the size of a pillow and a toasting fork longer than he is."),
  BR("\"Thandi signed me out till SEVEN. In the BOOK. 'With Rowan Vance.'\" He says it like a title."),
  BR("\"It's not the volcano. The volcano's still OWED.\" Darkly. \"But it's fire. Fire counts.\"", { when: F("branden_marshmallow_pact") }),
  IF(BAY, { show: "baylee", for: 9 }),
  N("Baylee is on the next log with his elbows on his knees, watching the marshmallows the way he watches weather.", { when: BAY }),
  BA("\"Evening.\"", { when: BAY }),
  N("Branden toasts one for you. It catches; he blows it out; it is black right through. He hands it over with ceremony, on the end of the fork."),
  N("A couple of second-years from the Commons come and sit down across the fire, and one of them nods at Branden: who's this, then?"),
  N("They look at you, to hear what you'll say."),
  { choice: [
    OPT("\"This is Branden. My training partner.\"", [
      N("And everybody looks at Branden. First. Before the fire, before the marshmallows, before you."),
      N("He doesn't say national champion. He doesn't say anything. He goes red to the ears, holds his fork very straight and nods, once, like somebody who has been introduced properly."),
      BR("\"…Yeah.\""),
      { flag: "q_branden_partner" }, AFF("branden", 3, "Called me his training partner, at the fire")], { hint: "Kind" }),
    OPT("\"National champion. Ten and under. Two years running.\"", [
      N("Everybody looks at Branden first. The second-years are impressed, and say so."),
      BR("\"Twice,\" he adds, to be accurate. Then, much quieter, as if it surprises him: \"I didn't even have to SAY it.\""),
      AFF("branden", 2, "Told them I'm a champion, so I didn't have to")]),
    OPT("Let him introduce himself.", [
      BR("\"Branden Sunflower! National champion! Ten and under! Two years—\""),
      N("The second-years laugh, not unkindly, and go back to their marshmallows. Branden sits down again, a bit smaller, and toasts one very carefully.")])
  ] },
  IF(BAY, { show: "baylee", for: 7 }),
  N("Later, when the second-years have gone to find more sticks, he takes the turn sheet out of his sleeve. It has gone soft as cloth from folding."),
  N((s) => "On the front, in pencil gone shiny: " + SHEET(s)),
  BR("\"You keep it. I know it by HEART.\""),
  N("He turns it over. On the back, in big uneven capitals, gone over twice so they'll last: TRAINING PARTNER."),
  BR("\"I wrote it FIRST. Before you said it. You can check, the pencil's older.\"", { when: F("q_branden_partner") }),
  BR("\"That's you.\" Fiercely. \"Don't argue. I wrote it in PENCIL, and pencil's official.\"", { when: NF("q_branden_partner") }),
  { choice: [
    OPT("Fold it up and put it away carefully.", [N("You fold it along its old folds and put it in your inside pocket. He watches it all the way in.")]),
    OPT("\"Thank you, Branden.\"", [BR("\"Partners don't SAY thank you.\" But he's grinning so hard his freckles move."), N("You fold it along its old folds and put it in your inside pocket.")])
  ] },
  { item: "Branden's Turn Sheet" },
  LEARN("branden_x_training_partner"),
  NOTE("branden", "At the Friday fire he gave you his turn sheet from your three training games. On the back, in his capitals: TRAINING PARTNER."),
  { run: (s) => { s.minutes = Math.max(s.minutes, MIN(18, 45)); }, _h: ["time_set"] },
  // ── um sieben hinauf zum Tower ──
  BA("\"Nearly seven.\"", { when: BAY }),
  N("Baylee stands up and holds out a hand, and Branden takes it without arguing, which is a first. They set off up the path to the Tower at Baylee's pace, which is very slow, on purpose.", { when: BAY }),
  BR("\"He walks REALLY slowly!\" Then, from further up the path: \"SIX! NEXT TIME, FIVE!\"", { when: BAY }),
  { when: BAY, exit: "baylee" },
  N("At a quarter to seven Thandi comes down the beach path with a green book under her arm, and Branden goes with her, walking backward most of the way.", { when: AND(NOT(BAY), ML("thandi")) }),
  N("At a quarter to seven the junior warden from the Tower comes down the beach path with a green book under her arm, and Branden goes with her, walking backward most of the way.", { when: AND(NOT(BAY), NOT(ML("thandi"))) }),
  BR("\"SIX! NEXT TIME, FIVE!\"", { when: NOT(BAY) }),
  { exit: "branden" },
  QUEST.finish(ID),
  { talk: true, time: 1 }
] });

// ═══════════════ Verlegen, Verfall ═══════════════
// Morgens (STORY.earlyWake, gibt nie eine Weckzeit vor; vorn eingereiht, damit es jeden Morgen läuft)
const LAPSE_DAYS = 14;
const LAPSE = (s, st) => { s.vars.q_branden_lapsed = st; s.flags.q_branden_lapsed = true; QUEST.fail(ID).run(s); };
STORY.earlyWake = STORY.earlyWake || [];
STORY.earlyWake.unshift((s) => {
  try {
    if (!RUN(s)) return null;
    const v = s.vars;
    // der Streichtag ist vorbei
    if (STG(s) === 3 && P_(s) && s.day > P_(s)) {
      if (ARMED(s)) { if (DG && !DG.settled(s)) DG.settle().run(s); QUEST.stage(ID, 4).run(s); }   // Branden erzählt (Option „So? The ding?“)
      else {
        v.q_branden_pmiss = (v.q_branden_pmiss || 0) + 1;
        if (v.q_branden_pmiss >= 2) { s.flags.q_branden_ding_off = true; s.flags.q_branden_told = true; QUEST.stage(ID, 4).run(s); }
        else { v.q_branden_P = nextPrank(s.day); s.flags.q_branden_pmiss_told = false; }
      }
    }
    // das Feuer ist vorbei
    if (STG(s) === 5 && F_(s) && s.day > F_(s)) {
      v.q_branden_fmiss = (v.q_branden_fmiss || 0) + 1;
      if (v.q_branden_fmiss >= 2) { LAPSE(s, 5); return null; }
      v.q_branden_F = nextFire(s.day - 1); s.flags.q_branden_fmiss_told = false;
    }
    // ohne Fortschritt (Stufe oder Partie) 14 Tage: still beendet
    // (solange ein Termin aussteht, Streich oder Feuer, läuft die Frist nicht)
    const sig = STG(s) * 1000 + (v.q_branden_gday || 0);
    if ((STG(s) === 3 && P_(s) >= s.day) || (STG(s) === 5 && F_(s) >= s.day)) { v.q_branden_sig = sig; v.q_branden_sigday = s.day; return null; }
    if (v.q_branden_sig !== sig) { v.q_branden_sig = sig; v.q_branden_sigday = s.day; return null; }
    if (s.day - (v.q_branden_sigday || s.day) >= LAPSE_DAYS) LAPSE(s, STG(s));
  } catch (e) {}
  return null;
});

// ═══════════════ Ereignisse ═══════════════
W.events = W.events || [];
W.events.push(
  // Einstieg: nachmittags in der Lounge, wenn Branden laut Tagesplan dort ist
  { id: "ev_q_branden_start", scene: "q_branden_start", from: "14:00", to: "16:30",
    when: (s) => START_OK(s) && s.location === "student_lounge" && PLACE(ID, s) === "student_lounge" && Q.ready(s, ID) },
  // Streichtag: Branden ruft von der Bank, wenn Rowan am Tor ist
  { id: "ev_q_branden_call", scene: "q_branden_plan", once: false, from: "16:15", to: "17:44",
    when: (s) => PRANK_DAY(s) && !ARMED(s) && s.location === "main_gate" },
  // sechs Uhr: in der Halle oder davor
  { id: "ev_q_branden_six", scene: "q_branden_six", once: false, from: "18:00", to: "18:44",
    when: (s) => PRANK_DAY(s) && ARMED(s) && !SETTLED(s) && AT_GATE(s) },
  // das Feuer
  { id: "ev_q_branden_fire", scene: "q_branden_fire", once: false, from: "17:15", to: "18:30",
    when: (s) => AT_STAGE(5)(s) && s.day === F_(s) && s.location === "bonfire_pit" }
);

// ═══════════════ Branden (und Baylee) auf der Karte ═══════════════
// Bühnenplätze (06-talk.js, 99-talk-route.js): vor ihnen weichen Tagesplan, Gesprächsplätze und Abendregel; sie enden mit ihrem when.
{
  STORY.stageAt = STORY.stageAt || [];
  const fig = (lid, id, tag, spot, sc, open) => STORY.stageAt.push({ id, lid, spot, tag: "q_branden_" + tag, own: true, scene: sc,
    when: (s) => { try { return !!s && !!open(s); } catch (e) { return false; } } });
  const BENCH = (s) => PRANK_DAY(s) && s.minutes >= MIN(16, 15) && s.minutes < MIN(18, 45) && !SETTLED(s);
  const FIRE = (s) => AT_STAGE(5)(s) && s.day === F_(s) && s.minutes >= MIN(17, 15) && s.minutes < MIN(18, 45);
  fig("main_gate", "branden", "bench", ["gate", 17, 23], "q_branden_bench", BENCH);
  fig("bonfire_pit", "branden", "fire", ["commons", 45, 34], "q_branden_fire", FIRE);
  fig("bonfire_pit", "baylee", "fire", ["commons", 48, 34], "q_branden_fire", AND(FIRE, BAY));
}

// ═══════════════ Gesprächsoptionen (99-talk-route.js, STORY.talkExtra) ═══════════════
STORY.talkExtra = STORY.talkExtra || [];
const OPTS = {};
OPTS.branden = [
  // die Partien (an seinem Tisch in der Lounge)
  { text: "\"Eight, then?\"", hint: "Duel", when: AND(AT_STAGE(1), GAME_OK), steps: [ME("\"Eight, then?\""), { scene: "q_branden_game1" }] },
  { text: "\"Ready for seven?\"", hint: "Duel", when: AND(AT_STAGE(2), GAME_OK), steps: [ME("\"Ready for seven?\""), { scene: "q_branden_game2" }] },
  { text: "\"Six, then?\"", hint: "Duel", when: AND(AT_STAGE(4), F("q_branden_told"), GAME_OK), steps: [ME("\"Six, then?\""), { scene: "q_branden_game3" }] },
  // Erinnerungen, wenn gerade keine Partie geht
  { text: "\"About our training…\"", when: AND(AT_STAGE(1, 2), NOT(GAME_OK)),
    steps: [ME("\"About our training…\""),
      BR((s) => (V(s, "q_branden_gday") || 0) >= s.day ? "\"One a DAY. Thandi says. It's not my rule, it's HERS.\"" : "\"At my TABLE. In the lounge, after lunch.\" He holds up " + (STG(s) === 1 ? "eight" : "seven") + " fingers, counting them twice. \"Before five.\""),
      { talk: true, time: 1 }] },
  { text: "\"About the training…\"", when: AND(AT_STAGE(4), F("q_branden_told"), NOT(GAME_OK)),
    steps: [ME("\"About the training…\""),
      BR((s) => (V(s, "q_branden_gday") || 0) >= s.day ? "\"Tomorrow. One a DAY.\"" : "\"SIX. At my table, in the lounge, after lunch.\" He narrows his eyes. \"I'm already watching for it.\""),
      { talk: true, time: 1 }] },
  // der Streich
  { text: "\"When's the… thing?\"", when: (s) => AT_STAGE(3)(s) && (s.day < P_(s) || (s.day === P_(s) && s.minutes < MIN(16, 15))) && (s.flags || {}).q_branden_pmiss_told !== false,
    steps: [ME("\"When's the… thing?\""),
      BR((s) => "\"" + WHEN(s, P_(s)) + ". Half past four. The bench outside the Rare Hall.\" Mysteriously: \"Bring a WATCH.\""),
      { talk: true, time: 1 }] },
  { text: "\"About the… thing.\"", when: (s) => AT_STAGE(3)(s) && (V(s, "q_branden_pmiss") || 0) === 1 && (s.flags || {}).q_branden_pmiss_told === false,
    steps: [ME("\"About the… thing.\""),
      BR("\"You didn't COME.\" Small and quick. Then, louder, because he's decided to be: \"It's okay. Ancient people forget. I've MOVED it.\"", { when: (s) => !V(s, "q_branden_slow") }),
      BR("\"You came at nearly SIX.\" Small and quick. Then, louder: \"It's okay. Ancient people are slow. I've MOVED it.\"", { when: (s) => !!V(s, "q_branden_slow") }),
      BR((s) => "\"" + WHEN(s, P_(s)) + ". Half past four. The bench. And if you don't come THEN, it's off.\""),
      AFF("branden", -1, "Didn't come to the bench"), SET("q_branden_slow", 0),
      { flag: "q_branden_pmiss_told" }, { talk: true, time: 1 }] },
  { text: "\"So? The ding?\"", when: AND(AT_STAGE(4), NF("q_branden_told"), NF("q_branden_ding_off")),
    steps: [ME("\"So? The ding?\""), { scene: "q_branden_told" }] },
  { text: "\"About the ding…\"", when: AND(AT_STAGE(4), F("q_branden_ding_off"), NF("q_branden_ding_off_heard")),
    steps: [ME("\"About the ding…\""),
      BR("\"It's OFF.\" He doesn't look at you. \"Grown-ups say later, and later doesn't EXIST.\" Then, because he can't help it: \"Six, next game. I'm still WATCHING for it.\""),
      { flag: "q_branden_ding_off_heard" }, { talk: true, time: 1 }] },
  // das Feuer
  { text: "\"Friday, then?\"", when: (s) => AT_STAGE(5)(s) && (s.day < F_(s) || (s.day === F_(s) && s.minutes < MIN(17, 15))),
    steps: [ME("\"Friday, then?\""),
      BR((s) => "\"" + FWHEN(s, true) + ". Half past five. The fire at the Commons. I'm bringing the marshmallows. ALL of them.\""),
      { talk: true, time: 1 }] },
  { text: "\"About the fire…\"", when: (s) => AT_STAGE(5)(s) && (V(s, "q_branden_fmiss") || 0) === 1 && (s.flags || {}).q_branden_fmiss_told === false,
    steps: [ME("\"About the fire…\""),
      BR((s) => "\"I toasted YOURS as well.\" Small and quick. \"" + (BAY(s) ? "Baylee" : "A second-year") + " ate it.\""),
      BR((s) => "\"" + FWHEN(s) + ". Half past five. Again. Same fire. It's a different fire, but it's the SAME fire.\""),
      AFF("branden", -1, "Didn't come to the fire"),
      { flag: "q_branden_fmiss_told" }, { talk: true, time: 1 }] },
  // still beendet
  { text: "\"About the training…\"", when: AND(F("q_branden_lapsed"), NF("q_branden_lapsed_told")),
    steps: [ME("\"About the training…\""),
      BR("\"I'm training on my OWN now.\" Brightly, too brightly. \"It's fine. I've got a SHEET.\""),
      AFF("branden", -1, "Stopped training with me"),
      { flag: "q_branden_lapsed_told" }, { talk: true, time: 1 }] }
];
STORY.talkExtra.push((id) => OPTS[id] || null);

// ═══════════════ Kalender (feste Termine, die Rowan kennt) ═══════════════
const DX = (window.ppDatesExtra = window.ppDatesExtra || []);
DX.push(
  { day: (s) => AT_STAGE(3)(s) && P_(s) >= s.day ? P_(s) : null, at: "16:30", short: "Branden's bench",
    title: "Branden: the bench under the lamp outside the Rare Hall. Bring a watch.", place: "main_gate", known: (s) => AT_STAGE(3)(s) && !!P_(s) && (s.flags || {}).q_branden_pmiss_told !== false },
  { day: (s) => AT_STAGE(5)(s) && F_(s) >= s.day ? F_(s) : null, at: "17:30", short: "Marshmallows",
    title: "Marshmallows with Branden at the Friday fire, Bonfire Pit", place: "bonfire_pit", known: (s) => AT_STAGE(5)(s) && !!F_(s) && (s.flags || {}).q_branden_fmiss_told !== false }
);
})(defineWorld, defineScene);
