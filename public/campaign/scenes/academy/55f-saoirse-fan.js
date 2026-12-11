// Pixel Academy — Kampagne, Tag 1 (Überfahrt und Ankunft auf Caldera Key).
// Stand aus dem Artefakt „Academy Playtest“. Dieser Unterordner wird vom Story-Modus (app-campaign.jsx) NICHT geladen; spielbar ist die Academy als eigener Modus unter public/academy/ (Quelle: academy/, Einstieg app-academy.jsx).
// Beim Übertragen: helpers.story (= { world, scenes }) und helpers.data (Personen, Bezeichnungen; siehe data.json) muss der Lader bereitstellen;
// io.popup({ type: 'aff' | 'met' | 'deck', … }) ist optional (ohne es entfallen nur die Einblendungen).
// Der Runner muss Texte als Funktion erlauben (text: (s) => …, ausgewertet mit dem Spielstand) und beim card-Schritt die Seltenheit (rarity) beachten; s.deck = Rowans aktuelles Deck, s.owned = Sammlung je Seltenheit.
const STORY = helpers.story, DATA = helpers.data;
const { AFF, MET, DECK, NOTE, REL, PHOTO, DECKCOUNT, WORDS, ALPHA, CHAL, CHALLENGE, CHAL_ASK, CHAL_PORCH, CHAL_OPEN, LEARN, TELL, WITNESS, FEEL, KNOWS, HEARD, OPINION, BOND, BONDV, ROWAN_BED, ROWAN_BED_SPOT } = helpers;
// SAOIRSE IST ROWANS LAUTESTER FAN IM BATTLE TEAM (Spielgestalter 9.12.2026, Bibel cast.CAST.saoirse.rowanFan; in JEDEM Lauf).
// Lilia ist Woche 1–3 nicht auf der Insel (Bibel lilia.presence (0)); sie hört von Rowan durch Saoirse, die ihr jeden Abend am Telefon
// von ihm erzählt, und durch Kenjis Tapes. Saoirse bleibt Saoirse: faul, neckend, schmeichelt nie. Sie lobt SPIELZÜGE, nicht Ergebnisse,
// und nur, was Rowan wirklich getan hat: Vor jedem Spiel gegen sie wählt der Spieler seine Linie (vars.sfan_line), und genau die nennt
// sie danach. Bewunderung für sein Spiel, kein Flirt-Strang (sie ist erst später romanceable; 42b-romance-route.js bleibt unberührt).
// Lilia selbst tritt hier nicht auf und erfährt nichts, was eine Rekrutierung ankündigt; kein lilia_*-Flag (die Rekrutierung schreibt
// eine andere Datei).
//
//   DER FUNKE (Flag saoirse_fan) — das erste Spiel, das sie von ihm sieht, ist eines gegen sie selbst. Szene sfan_spark, drei Auslöser:
//     sfan_spark_arena  Training in der Great Arena (ab Tag 3 werktags 15:05–17:30, Rowan auf den Rängen): Saoirse holt ihn an Tisch vier.
//     sfan_spark_boat   Bootshaus (ab Tag 2, 10:00–22:00, wenn sie dort ist): sie spielt gerade gegen sich selbst und teilt aus.
//     sfan_spark_find   ERSATZ, damit es in jedem Lauf passiert: ab Tag 4 (nicht Tag 5 und Tag 12, die Feuerabende) abends 19:15–22:30,
//                       am Wochenende auch morgens 07:10–08:20, wo immer Rowan in den Commons ist: sie kommt barfuß die Bungalowreihe herauf
//                       und spielt mit ihm auf der Verandastufe. Bis Tag 20; Rowan schläft jede Nacht in den Commons.
//     sfan_after        Hat Rowan sie selbst zu einem Spiel gebeten (duelw_saoirse, 49-card-gifts.js) und ist sie noch da, ist DAS der
//                       Funke: Sie will wissen, was er in der Mitte gemacht hat (Rowan wählt seine Linie im Nachhinein).
//     Alle Auslöser warten, solange ein anderes Ereignis fällig ist oder in der nächsten Stunde ansteht (QUIET).
//     Das Spiel: echtes Duell, Saoirse legt einseitig zwanzig Münzen hin (Rowan setzt nichts; nicht ablehnbar: sie teilt einfach aus).
//     Danach sfan_verdict: sie nennt seine Linie, freut sich über einen Sieg mehr als jeder andere; Rowans Antwort.
//   ALLTAG (alles nur mit saoirse_fan):
//     sfan_team         Training, Rowan auf den Rängen (ab Tag nach dem Funken, bis Tag 18, werktags 15:10–17:40): sie schwärmt vor dem
//                       Team; Willas grummelt, Dom notiert, Kenji hat das Tape schon geschnitten.
//     sfan_call         Sie fordert ihn wieder heraus („One more, pet. I want to see that line again.“): wo sie gerade steht und Rowan auch,
//                       15:00–21:30, frühestens zwei Tage nach dem Funken, dann höchstens alle drei Tage (fester Würfel je Tag), bis Tag 25,
//                       nicht an Cup-Tagen. Annehmen → Tischpreis (DP_ASK) → Linie wählen → Duell → ihr Wort zur Linie. Ranked kann
//                       sie nicht (Zeile zwei gegen Rowans Zeile, Ladder-Regel ±20); das sagt sie in der Freetime.
//     sfan_phone        Abends am Bootshaus (Tag 8–20, 20:00–22:45): sie sitzt am Ende der Slipanlage, wo es einen Balken Empfang gibt,
//                       und erzählt Lilia von ihm; nur ihre Seite ist zu hören. Ersatz sfan_phone_shore (Tag 13–18, 21:00–22:40, am
//                       Strand der Commons: am Slip ist der Empfang weg). Flag sfan_phone.
//     Freetime: SMALL5.saoirse, SMALL5.dom, SMALL5.kenji (93-talk-g5.js) und SMALL.willas (93-talk-g4.js) haben Zeilen mit saoirse_fan.
// Schnittstelle: STORY.saoirseFan = { on(s), line(s), how(s) } — how(s): Rowans Linie als Nebensatz („came at me on your first card“).
// Flags: saoirse_fan (gesetzt: sfan_verdict; gelesen: alle Ereignisse hier, Freetime-Zeilen), sfan_phone (gesetzt: sfan_phone,
//   sfan_phone_shore; gelesen: deren Bedingungen, SMALL5.saoirse).
// Vars: sfan_day (Tag des Funkens), sfan_where (arena/boat/find/after), sfan_line (early/hold/own), sfan_won (1/0, letztes Spiel gegen
//   sie), sfan_t (Rowans Züge im Funken), sfan_call (Tag der letzten Herausforderung), sfan_calls (Zahl). Setzt außerdem duelw_day_saoirse
//   (wie das Herausfordern aus der Freetime: ein Spiel mit ihr je Tag).
// Neue Fakten: data/knowledge/k67-saoirse-fan.json.
(function(world, scene){
const W = STORY.world;
const V = (s) => s.vars || (s.vars = {});
const F = (k) => (s) => !!(s.flags || {})[k];
const HM = (t) => { const p = t.split(":"); return (+p[0]) * 60 + (+p[1]); };
const DOW = (s) => ((s.day - 1) % 7 + 7) % 7;                     // 0 = Montag (Tag 1 ist ein Montag)
const AL = (id) => (typeof DATA !== "undefined" && DATA.alias && DATA.alias[id]) || undefined;
const SAY = (id, text, o) => Object.assign({ say: id, alias: AL(id), text }, o || {});
const SAO = (text, o) => SAY("saoirse", text, Object.assign({ alias: "Barefoot girl with copper curls" }, o || {}));
const ME = (t) => ({ say: "rowan", text: t });
const N = (t, o) => Object.assign({ text: t }, o || {});
const TH = (t, o) => Object.assign({ think: t }, o || {});
const OPT = (t, steps, o) => Object.assign({ text: t, steps: (t.charAt(0) === "\"" ? [ME(t)] : []).concat(steps || []) }, o || {});
const IF = (c, st) => Object.assign({}, st, { when: c });
const CAP = (t) => t.charAt(0).toUpperCase() + t.slice(1);
const MT = (id) => (s) => !!(s.flags || {})["met_" + id], UN = (id) => (s) => !(s.flags || {})["met_" + id];
const FAN = F("saoirse_fan");
const LINE = (k) => (s) => V(s).sfan_line === k;
const WON = (s) => V(s).sfan_won === 1, LOST = (s) => V(s).sfan_won !== 1;
const WHERE = (k) => (s) => V(s).sfan_where === k;
const COMMONS = (STORY.days && STORY.days.COMMONS) || ["commons_beach", "commons_room", "commons_kitchen", "commons_laundry", "commons_shore", "bonfire_pit"];
const HASH = (str) => { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };

// Rowans Linie, wie Saoirse sie anderen erzählt (Freetime anderer Dateien liest das über STORY.saoirseFan.how)
const HOW = { early: "came at me on your first card", hold: "kept your answer back the whole game", own: "never once looked at my side" };
STORY.saoirseFan = { on: (s) => !!(s && s.flags && s.flags.saoirse_fan), line: (s) => (s && s.vars && s.vars.sfan_line) || null,
  how: (s) => HOW[(s && s.vars && s.vars.sfan_line) || ""] || "played me" };

// Steht Saoirse gerade dort, wo Rowan ist? (Platz auf der Karte: 06-talk.js place, sonst Tagesplan aus 91-ambient.js)
const HERE = (s) => {
  try { const P = STORY.talkHelp && STORY.talkHelp.place; if (P && P("saoirse", s) === s.location) return true; } catch (e) {}
  try { const A = STORY.ambient, k = A && A.at && A.at("saoirse", s); if (!k) return false;
    return (A.PLAN || []).some(r => r[0] === "saoirse" && r[1] === k && r[2] === s.location); } catch (e) { return false; }
};
// Kein anderes Ereignis fällig oder in der nächsten Stunde (sonst verpasst Rowan es über einem Spiel von dreißig Minuten).
// Wiedereintritt: Andere Bedingungen (Ladder, lad_call) fragen ihrerseits alle Ereignisse ab; dann gelten unsere als „nicht fällig“.
const MINE = new Set(["sfan_spark_arena", "sfan_spark_boat", "sfan_spark_find", "sfan_after", "sfan_team", "sfan_call", "sfan_phone", "sfan_phone_shore"]);
let probing = false;
const QUIET = (s) => {
  if (probing) return false;
  probing = true;
  try {
    for (const ev of (W.events || [])) {
      if (!ev || !ev.scene || MINE.has(ev.id)) continue;
      if (ev.once !== false && s.eventsDone && s.eventsDone[ev.id || ev.scene]) continue;
      if (ev.day != null && ev.day !== s.day) continue;
      if (ev.at && ev.at !== s.location) continue;
      const f = ev.from != null ? HM(ev.from) : 0, t = ev.to != null ? HM(ev.to) : 1440;
      if (t <= s.minutes || f > s.minutes + 60) continue;
      let ok = false;
      try { ok = typeof ev.when === "function" ? !!ev.when(s) : (typeof cmpCond === "function" ? !!cmpCond(s, ev.when) : !ev.when); } catch (e) { ok = true; }
      if (ok) return false;
    }
    return true;
  } finally { probing = false; }
};
const LW = (n) => n === 100 ? "a hundred" : n > 100 ? "a hundred and " + WORDS(n - 100) : WORDS(n);

// ═══════════════ Die Linie (vor jedem Spiel gegen sie; Saoirse nennt sie danach) ═══════════════
const SET = (k) => ({ run: (s) => { V(s).sfan_line = k; } });
const LINE_CHOICE = (again) => ({ choice: [
  OPT("Go at her early, before anything surfaces.", [SET("early"),
    N("You go at her from the first card, before her side of the table has time to do anything at all.")]),
  OPT("Keep one answer back for whatever comes up.", [SET("hold"),
    N("There is one card in your hand that answers something big. You make up your mind not to spend it on anything small.")]),
  OPT("Play your own game. Don't watch her water.", [SET("own"),
    N("You stop watching her side of the table. Your hand, your count, your turns.")]),
  ...(again ? [OPT("Change nothing. Same line as last time.", [N("Same line as last time. She will know it when she sees it; that is rather the point.")], { when: (s) => !!V(s).sfan_line })] : [])
] });
// Rowans Züge aus dem eben gespielten Duell (game-bridge.js: io.lastDuel.turns), sonst 0
const TURNS = (re) => ({ run: (s, io) => { const d = io && io.lastDuel; V(s).sfan_t = (d && re.test(String(d.duel || "")) && typeof d.turns === "number") ? d.turns : 0; } });
const T = (s) => V(s).sfan_t || 0;

// ═══════════════ sfan_spark · der Funke (Arena, Bootshaus oder Verandastufe) ═══════════════
scene("sfan_spark", {
  background: "@view",
  steps: [
    { show: "saoirse" },
    { when: WHERE("arena"), jump: "arena" },
    { when: WHERE("boat"), jump: "boat" },
    // ── Verandastufe in den Commons (Ersatz) ──
    { bg: "commons_beach" },
    N((s) => s.minutes < 720
      ? "Early on the row. Somebody is coming up the boardwalk from the sea, barefoot and dripping, a deck box in one hand and a pair of sandals in the other, reading the bungalow numbers out loud as she passes them."
      : "Evening on the row. Somebody is coming up the boardwalk barefoot, a deck box in one hand and a pair of sandals in the other, reading the bungalow numbers out loud as she passes them."),
    IF(MT("saoirse"), SAO("\"…six, seven. There he is.\" Saoirse stops at the foot of the porch steps. \"Wildcard. Half the hill's been telling me about you, and I've never once seen you play. That's careless of me.\"")),
    IF(UN("saoirse"), SAO("\"…six, seven. Seven.\" She stops at the foot of the porch steps. \"You'll be the Wildcard. Saoirse Flynn: boathouse, Battle Team, no shoes. Half the hill's been telling me about you, and I've never once seen you play.\"")),
    IF(UN("saoirse"), LEARN("saoirse_1", "saoirse_2")),
    MET("saoirse", "Saoirse Flynn"),
    N("She sits down on the step without being asked, puts the sandals beside her, side by side, very neatly, and starts to shuffle."),
    N("Somewhere behind a screen door somebody says SAOIRSE FLYNN in what they believe is a whisper."),
    { jump: "deal" },
    // ── Bootshaus ──
    { label: "boat" },
    { bg: "boathouse" },
    N((s) => s.minutes >= 1080
      ? "The boathouse at dusk: doors open to the water, a lamp on a nail, the tide talking under the floor. Saoirse sits cross-legged on an upturned dinghy, dealing a game against nobody."
      : "The boathouse doors stand open to the water. Sails on hooks, a dinghy on trestles, the tide talking under the floor. Saoirse sits cross-legged on an upturned boat, dealing a game against nobody."),
    IF(MT("saoirse"), SAO("\"Ah, there's the weather.\" She doesn't look up. \"I've been playing myself all day and I keep losing. Sit. That's the good crate.\"")),
    IF(UN("saoirse"), SAO("\"Ah. You'll be the Wildcard.\" She doesn't look up. \"Saoirse. I live here; the doors don't shut. I've been playing myself all day and I keep losing. Sit. That's the good crate.\"")),
    IF(UN("saoirse"), LEARN("saoirse_1")),
    MET("saoirse", "Saoirse Flynn"),
    { jump: "deal" },
    // ── Training in der Great Arena ──
    { label: "arena" },
    { bg: "great_arena" },
    { show: ["saoirse", "rox"] },
    N("Practice. The hologram is dark, and the stage is four plain tables now, with Coach Delgado walking between them and her stopwatch clicking."),
    N((s) => "At the far table " + (MT("saoirse")(s) ? "Saoirse" : "[[saoirse|the barefoot number two]]") + " is losing a drill to [[kenji|a boy in big headphones]] with great contentment. Between hands she looks up into the stands, finds you, and stops shuffling."),
    SAO("\"Coach. The Wildcard's up in the gray end.\" Lazily, but the whole hall hears it. \"You want me faster. I'm told he's fast.\""),
    SAY("rox", "\"Flynn. Stands are for watching.\""),
    SAO("\"One game. Not ranked, not stamped. I'll even wear shoes for it.\""),
    N("Coach Delgado looks at the bare feet, then at you, then at her stopwatch, in that order."),
    SAY("rox", "\"Table four. One game.\" A beat. \"And you won't.\""),
    N("You come down the steps with your deck box. Table four is at the edge of the stage, under the one lamp that works. Saoirse is already sitting cross-legged on her chair, dealing."),
    IF(UN("saoirse"), SAO("\"Saoirse Flynn. Number two, the boathouse, no shoes. Sit.\"")),
    IF(UN("saoirse"), LEARN("saoirse_2", "saoirse_4")),
    MET("saoirse", "Saoirse Flynn"),
    // ── Austeilen (alle Fassungen) ──
    { label: "deal" },
    { run: (s) => { V(s).sfan_day = s.day; } },
    SAO("\"Twenty on the table, mine. Nothing of yours.\" She counts the coins onto the corner and doesn't look at them again. \"I'm not taking a first-year's money in his first fortnight.\""),
    TH("Number two in the school, dealing like she's half asleep. Fine. How do I play her?"),
    LINE_CHOICE(false),
    { duel: "sfan_spark", opponent: "saoirse", opponentName: "Saoirse Flynn", mustWin: false,
      onWin: [TURNS(/^sfan_spark/), { run: (s) => { V(s).sfan_won = 1; } },
        { coins: 20, text: "Saoirse pushes the twenty Smug Coins across to your side without looking at them." }],
      onLose: [TURNS(/^sfan_spark/), { run: (s) => { V(s).sfan_won = 0; } }] },
    { time: 30 },
    { run: (s) => { V(s).duelw_day_saoirse = s.day; } },
    { scene: "sfan_verdict" },
    { when: WHERE("arena"), jump: "arena_end" },
    { when: WHERE("boat"), jump: "boat_end" },
    // ── Schluss: Verandastufe ──
    N("She gets up, collects her sandals and does not put them on. Halfway down the boardwalk she turns round and walks backward for a few steps, pointing at you, and then she's gone toward the headland."),
    { exit: "saoirse" },
    { time: 5 },
    { end: true },
    // ── Schluss: Bootshaus ──
    { label: "boat_end" },
    SAO("\"Go on home before Mama counts heads. Come back when you like. The doors don't shut.\""),
    N("When you look back from the path she is still on the dinghy, with your game laid out again in front of her, turn by turn, and her chin on her fist."),
    { time: 5 },
    { end: true },
    // ── Schluss: Arena ──
    { label: "arena_end" },
    SAY("rox", "\"Stands, Vance.\" She points up them with the stopwatch. Then, not loud: \"Good game.\""),
    WITNESS(["rox", "dom", "kenji", "willas", "priya"], "rowan_x_played_saoirse"),
    N("You go back up the steps. Before you have reached your seat Saoirse has wandered over to the next table and is telling Kenji all about it, with her hands."),
    { time: 5 }
  ]
});

// Auslöser-Hüllen: merken, wo der Funke spielt, dann die gemeinsame Szene
for (const w of ["arena", "boat", "find"]) scene("sfan_spark_" + w, { background: "@view", steps: [{ run: (s) => { V(s).sfan_where = w; } }, { scene: "sfan_spark" }] });

// ═══════════════ sfan_after · Funke nach einem Spiel, um das Rowan sie gebeten hat ═══════════════
scene("sfan_after", {
  background: "@view",
  steps: [
    { show: "saoirse" },
    { run: (s, io) => { const d = io && io.lastDuel, v = V(s); v.sfan_day = s.day; v.sfan_where = "after";
      v.sfan_won = (s.duels || {})["dw_saoirse_" + s.day] === "won" ? 1 : 0;
      v.sfan_t = (d && /^dw_saoirse/.test(String(d.duel || "")) && typeof d.turns === "number") ? d.turns : 0; } },
    N("Saoirse doesn't gather her cards. She sits looking at your side of the table instead of her own, chin on her fist, and says nothing for so long that you check whether she has fallen asleep."),
    SAO("\"Go on, then. What were you doing?\" Flat and exact, the card-table voice. \"In the middle there. Tell me.\""),
    { choice: [
      OPT("\"Going at you before anything could come up.\"", [SET("early")]),
      OPT("\"Keeping one answer back for the big one.\"", [SET("hold")]),
      OPT("\"Playing my own game. Not watching your side.\"", [SET("own")])
    ] },
    { scene: "sfan_verdict" },
    { time: 3 }
  ]
});

// ═══════════════ sfan_verdict · was sie gesehen hat (aus sfan_spark und sfan_after) ═══════════════
scene("sfan_verdict", {
  steps: [
    { show: "saoirse" },
    IF(WON, N("Saoirse looks at the board for a long moment, cards still in her hand. Then she lays them face up, puts both bare feet on the edge of the table and laughs at the ceiling, long and helpless.")),
    IF(LOST, N("The big one comes up out of the water, and that is the game. Saoirse doesn't gather the cards. She is looking at your side of the table, not hers.")),
    // seine Linie, genau benannt
    IF((s) => LINE("early")(s) && WON(s), SAO("\"Your first card.\" Flat and exact. \"You came at me on your first card and you never once let me sit. I never got to wait for anything.\"")),
    IF((s) => LINE("early")(s) && LOST(s), SAO("\"You came at me on your first card and you never let up. I had to bring her up before she was ready.\" She taps the big Creature. \"I never hurry. You hurried me.\"")),
    IF((s) => LINE("hold")(s) && WON(s), SAO("\"You kept the one card back.\" Flat and exact. \"Turn after turn, with the board going to pieces, and you never spent it. I thought you'd lost your nerve. Then she came up, and there it was in your hand.\"")),
    IF((s) => LINE("hold")(s) && LOST(s), SAO("\"You kept your answer back for the big one, and you were right to.\" She taps the table where it came up. \"I came up somewhere you weren't looking. That's not a mistake. That's the sea.\"")),
    IF((s) => LINE("own")(s) && WON(s), SAO("\"You never once looked at my side.\" Flat and exact. \"Everybody watches the water, waiting for something to come up. You counted your own hand and went where you were going.\"")),
    IF((s) => LINE("own")(s) && LOST(s), SAO("\"Your own game, all the way down. You didn't look at my water once.\" A slow nod. \"That's how somebody beats me, some day. Not today, that's all.\"")),
    IF((s) => WON(s) && T(s) > 0, SAO((s) => "\"" + CAP(WORDS(T(s))) + " turns.\" Quieter, to herself, as if she were filing it somewhere she means to find it again.")),
    IF((s) => LOST(s) && T(s) > 0, SAO((s) => "\"" + CAP(WORDS(T(s))) + " turns, and I wasn't bored for one of them. You've no idea how rare that is.\"")),
    // und dann die Freude, laut
    IF(WON, SAO("\"Ah, that's lovely. That's the loveliest thing that's happened to me all week, and I've had a grand week.\" She means it. You have never seen anybody so pleased to lose.")),
    IF(WON, SAO("\"Lilia beats me. Dom nearly does, once a term, and writes it up for a week. And now a gray collar still smelling of the ferry.\"")),
    IF(WON, NOTE("saoirse", "You beat her at her own table in your first weeks. She was more delighted about it than you were.")),
    IF(LOST, SAO("\"That was a lovely game. I mean it, now. I don't say it.\"")),
    IF(LOST, NOTE("saoirse", "Beat you in your first game against her, and talked about your play for days afterward anyway.")),
    SAO("\"They said you bring your own weather. I thought it was only a thing people say.\""),
    { choice: [
      OPT("\"It was one game.\"", [
        SAO("\"It was. And I'll be thinking about a move out of it for a month. Most people give me none.\"")]),
      OPT("\"Again?\"", [
        SAO("\"Not tonight. I want to think about it first.\" She sounds faintly surprised at herself. \"I never think about anything, pet. That's a compliment.\""),
        AFF("saoirse", 1, "Wanted another game straight away")]),
      OPT("\"You went easy on me.\"", [
        SAO("\"I did not.\" No lilt in it at all. \"I don't play anybody soft. Don't take a good game off yourself like that.\""),
        AFF("saoirse", -1, "Thought I'd played soft")]),
      OPT("Square the deck and say nothing.", [
        N("You square the deck. Your hands, you notice, stopped shaking somewhere in the middle of the game and haven't started again."),
        SAO("\"Shaking at the start, steady at the end.\" She has been watching them the whole time. \"Best way round.\""),
        WITNESS(["saoirse"], "rowan_x_hands_shake")])
    ] },
    { flag: "saoirse_fan" },
    AFF("saoirse", 2, "Gave me a game worth watching"),
    LEARN("saoirse_x_rowan_fan"),
    WITNESS(["saoirse", "rowan"], "rowan_x_played_saoirse"),
    NOTE("saoirse", "Rates you out loud since your first game against her: she talks about your plays, never your results.")
  ]
});

// ═══════════════ sfan_team · sie schwärmt vor dem Team (Training, Rowan auf den Rängen) ═══════════════
const WHERE_SAID = { arena: "on that stage", boat: "in my own boathouse", find: "on his own porch step", after: "across my own table" };
scene("sfan_team", {
  background: "great_arena",
  steps: [
    { show: ["saoirse", "willas", "dom", "kenji", "rox"] },
    N("Practice. Four tables on the stage, the hologram dark, the stands a quarter full and mostly asleep. Between drills Saoirse wanders to the edge of the stage with a water bottle, sees you, and stops."),
    SAO("\"Lads.\" Not loud. Then loud. \"LADS. Gray end, fourth row. That's him. That's the Wildcard.\""),
    IF(LINE("early"), SAO((s) => "\"First card, he came at me. First card! " + CAP(WHERE_SAID[V(s).sfan_where] || "across a table") + ". Have any of you got the nerve? Willas, have you?\"")),
    IF(LINE("hold"), SAO("\"Kept one card back the whole game, with the board going to pieces round him, and never spent it till it counted. Have any of you got the patience? Willas, have you?\"")),
    IF(LINE("own"), SAO("\"Never once looked at my side. Not once. Played his own game as if I'd gone home. Have any of you got the cheek? Willas, have you?\"")),
    SAY("willas", "\"We KNOW, Flynn.\" From the next table, without looking up. \"You said. At breakfast. Twice.\""),
    SAO("\"Three times. You left after two.\""),
    SAY("dom", "\"Noted.\""),
    N("[[dom|Dom]] does not look up from his tablet either. He types something a good deal longer than 'noted'."),
    SAY("kenji", "\"Tape?\" [[kenji|Kenji]], mid-shuffle, to nobody."),
    SAO("\"Tape.\""),
    SAY("kenji", "\"Already cut. It goes over with the captain's post.\" Click. \"Everything does.\""),
    LEARN("kenji_x_tapes_rowan"),
    { choice: [
      OPT("Wave down at her.", [
        N("She waves back with the whole water bottle, and Coach Delgado's whistle goes at both of you at once.")]),
      OPT("\"I lost, though.\"", [
        SAO("\"I didn't say you won. I said you played.\" Flat and exact, across half the hall. \"There's a difference, and it's the only one I care about.\""),
        AFF("saoirse", 1, "Didn't fish for a compliment")], { when: LOST }),
      OPT("\"I beat you, though.\"", [
        SAO("\"He did!\" Delighted, to the whole stage. \"He did, and he's not even sorry. Lads, he's not even sorry!\""),
        N("A towel comes over from Willas's table and lands on her head. She leaves it there.")], { when: WON }),
      OPT("Sink down in your seat.", [
        N("You sink down in your seat. It does not help. Three rows of gray collars have turned round to look at you."),
        SAO("\"Shy, and fast with it. My favorite kind of player.\"")])
    ] },
    SAY("rox", "\"Flynn. Drills.\" A beat. \"Fine. He's fast. Drills.\""),
    N("Saoirse goes back to her table at exactly the speed of somebody who has been told twice."),
    N("A minute and a half later [[willas|Willas]] is at the rail in front of you, towel round his neck, scowling at the stage instead of at you."),
    SAY("willas", "\"Don't let it go to your head.\" He rubs his scar. \"…That came out wrong. She doesn't talk like that about anybody. Just don't let it go to your head, is all.\""),
    N("He pushes off the rail and goes back to his table before you can answer."),
    LEARN("saoirse_x_rowan_fan"),
    WITNESS(["dom", "kenji", "willas", "priya", "rox"], "saoirse_x_rowan_fan", "rowan_x_played_saoirse"),
    NOTE("kenji", "Cut tape of your games for Saoirse; it went to the mainland with the captain's post."),
    { time: 10 }
  ]
});

// ═══════════════ sfan_call · „One more, pet.“ (sie fordert ihn wieder heraus) ═══════════════
const DIE = (s, tag) => HASH(String(V(s).lad_seed || 7) + "|sfan|" + tag + "|" + s.day);
const CALLN = (s) => V(s).sfan_calls || 0;
const callPlay = (() => {
  const K = "sfan_call";
  const steps = [
    ...DP_ASK("saoirse", K, [], {}),
    { when: (s) => V(s).dp_back === 1, jump: "back" },
    SAO("\"How are you coming at me this time?\" Lazily, dealing. \"Don't tell me. Show me.\""),
    LINE_CHOICE(true),
    { duel: K, opponent: "saoirse", opponentName: "Saoirse Flynn", mustWin: false,
      onWin: [{ run: (s) => { V(s).sfan_won = 1; } }, ...DP_PAY("saoirse", true)],
      onLose: [{ run: (s) => { V(s).sfan_won = 0; } }, ...DP_PAY("saoirse", false)] },
    { time: 30 },
    { run: (s) => { const v = V(s); v.duelw_day_saoirse = s.day; } },
    IF((s) => LINE("early")(s) && WON(s), SAO("\"Straight at me again, from the first card. You don't even pretend.\" She's grinning. \"Don't ever pretend.\"")),
    IF((s) => LINE("early")(s) && LOST(s), SAO("\"First card, straight at me, and I only just got her up in time.\" She taps your side of the table. \"Keep the speed. Lovely to sit across from.\"")),
    IF((s) => LINE("hold")(s) && WON(s), SAO("\"The card you kept back. You did it again.\" Flat, exact, and delighted underneath. \"I was looking for it the whole game, and I still never saw it coming.\"")),
    IF((s) => LINE("hold")(s) && LOST(s), SAO("\"You held the answer, and I had to go the long way round it. Nobody makes me go the long way round.\"")),
    IF((s) => LINE("own")(s) && WON(s), SAO("\"Your own game again. I might as well have played with my eyes shut.\" A slow, happy stretch. \"I very nearly did.\"")),
    IF((s) => LINE("own")(s) && LOST(s), SAO("\"Your own game all the way down. One day it'll be enough, and I want to be sitting here when it is.\"")),
    IF(WON, NOTE("saoirse", "Asks you for rematches. Beating her makes her happier than winning does.")),
    IF(LOST, NOTE("saoirse", "Asks you for rematches, and talks about your line whether you win or not.")),
    { end: true },
    { label: "back" }, { run: (s) => { delete V(s).dp_back; } }, { time: 2 }
  ];
  const dstep = steps.find(x => x && x.duel);
  // Duell-Id je Tag ("sfan_call_<Tag>"), wie duelw_* in 49-card-gifts.js; im Prüflauf ohne Spielstand "sfan_call_0"
  Object.defineProperty(dstep, "duel", { configurable: true, enumerable: true, get() { const st = (typeof S !== "undefined" && S) || null; return K + "_" + ((st && st.day) || 0); } });
  scene("sfan_call_play", { steps });
  return "sfan_call_play";
})();
scene("sfan_call", {
  background: "@view",
  steps: [
    { show: "saoirse" },
    { run: (s) => { const v = V(s); v.sfan_call = s.day; v.sfan_calls = CALLN(s) + 1; } },
    IF((s) => s.location === "great_arena", N("Between drills Saoirse leans on the edge of the stage and crooks a finger at you, up in the stands. Coach Delgado sees it, sighs, and lets it go.")),
    IF((s) => s.location === "boathouse", N("Saoirse is sitting on the slip with her feet in the water and a deck in her lap. When she sees you she pats the boards beside her.")),
    IF((s) => s.location !== "great_arena" && s.location !== "boathouse", N("Saoirse comes up beside you barefoot, deck box tucked under one arm as if it had been there all day.")),
    IF(WON, SAO("\"You beat me last time, and I've told everybody. Sit down and do it again, or I'm a liar.\"")),
    IF((s) => LOST(s) && CALLN(s) % 3 === 1, SAO("\"One more, pet. I want to see that line again.\"")),
    IF((s) => LOST(s) && CALLN(s) % 3 === 2, SAO("\"Wildcard. I've been thinking about your game for two days and I've found an answer to it.\" A pause. \"Probably.\"")),
    IF((s) => LOST(s) && CALLN(s) % 3 === 0, SAO("\"Deal you in? I'll be slow. You be fast. It's lovely when it works.\"")),
    { choice: [
      OPT("\"Deal.\"", [{ scene: callPlay }], { hint: "Duel" }),
      OPT("\"Not today.\"", [
        SAO("\"Grand. Tomorrow, then, or the day after, or whenever the tide's right.\" She doesn't mind in the least, and doesn't pretend to."),
        { time: 2 }])
    ] }
  ]
});

// ═══════════════ sfan_phone · Telefon mit Lilia (Bootshaus, Ende der Slipanlage) ═══════════════
const PHONE_LINE = [
  IF(LINE("early"), SAO("\"No, listen. Listen to me, Lil. First card. He came at me on his first card, and he never once let me sit.\"")),
  IF(LINE("hold"), SAO("\"No, listen. Listen to me, Lil. He kept the one card back, the whole game, with everything going wrong round him, and never spent it till it counted.\"")),
  IF(LINE("own"), SAO("\"No, listen. Listen to me, Lil. He never once looked at my side. Not once. As if I'd gone home.\""))
];
scene("sfan_phone", {
  background: "boathouse",
  steps: [
    { show: "saoirse" },
    { flag: "sfan_phone" },
    N("Late at the boathouse. The doors stand open, the lamp on its nail is out, and the only light is the harbor's, laid across the water in long yellow stripes."),
    N("At the very end of the slip, where the planks go down into the sea, Saoirse sits with her feet in the tide and a phone held up to her ear, a little high, as if the signal were a draft she had to stand in."),
    N("She hasn't seen you. Her voice comes back along the water, unhurried."),
    ...PHONE_LINE,
    N("A pause. On the mainland somebody is saying something. Saoirse laughs at it, low."),
    SAO("\"I am not. I'm telling you what he did. You'd have pulled the same face; I've seen you pull it.\""),
    SAO("\"…Kenji's sending you the tape. Watch it yourself, so.\" A long stretch, phone and all. \"How's the tour? …Grand. You sound tired. You always sound tired, and then you win.\""),
    LEARN("saoirse_x_phones_lilia"),
    { choice: [
      OPT("Clear your throat.", [
        N("Saoirse turns round on the slip, unhurried, and doesn't look in the least caught."),
        SAO("\"Speak of the devil, Lil. He's standing on my slip.\""),
        N("A pause while the mainland says something."),
        SAO("\"She says hello.\" Another pause. \"She says she's heard quite enough about you for one week.\" A lazy grin. \"She hasn't.\""),
        AFF("saoirse", 1, "Didn't creep about on my slip")]),
      OPT("Sit down on a crate and wait till she's done.", [
        N("You sit on a crate by the door. The tide goes in and out under the floor a few times. When she says goodnight, she says it as if the two of them had the whole year to talk in."),
        SAO("\"Night, Lil. Win something.\""),
        N("She comes up the slip with the phone in her back pocket and the sea running off her ankles."),
        SAO("\"That was the captain. Every night of her tour, end of the slip, one bar.\" She waggles the phone. \"She's sick of hearing about you. Then she says, go on.\""),
        AFF("saoirse", 1, "Waited without a fuss")]),
      OPT("Go back the way you came.", [
        N("You go back the way you came, quietly. Behind you, carried on the water, her voice goes on: \"…and then he just sat there, Lil, as if he'd all night…\"")])
    ] },
    NOTE("saoirse", "Phones Lilia on the mainland every evening from the end of the boathouse slip, and tells her about your games."),
    { time: 10 }
  ]
});
// Ersatz: am Strand der Commons (am Slip ist der Empfang weg)
scene("sfan_phone_shore", {
  background: "commons_shore",
  steps: [
    { show: "saoirse" },
    { flag: "sfan_phone" },
    N("Late on the row. Down on the sand below the boardwalk somebody is walking the tide line barefoot with a phone held up to the sky, as if the signal were a draft she had to stand in."),
    SAO("\"…no, the slip's gone dead tonight, so I've walked round for a bar. I'm on the Wildcard's beach, Lil. Don't laugh.\""),
    ...PHONE_LINE,
    SAO("\"…Kenji's sending you the tape. Watch it yourself, so. How's the tour? …Grand. You always sound tired, and then you win.\""),
    LEARN("saoirse_x_phones_lilia"),
    { choice: [
      OPT("Go down onto the sand.", [
        N("Saoirse sees you coming and lifts the phone away from her ear a little, so that the mainland can hear the sea."),
        SAO("\"He's here, Lil. On his own beach, in his socks.\" A pause. \"She says hello.\" A lazy grin. \"She says I'm to stop telling her things. She won't mean it tomorrow.\""),
        AFF("saoirse", 1, "Came down onto the sand")]),
      OPT("Stay on the porch and leave her to it.", [
        N("You stay on the porch. Her voice goes off along the tide line toward the headland, unhurried, and the one word of it that carries back up the beach is your name."),
        { exit: "saoirse" }])
    ] },
    NOTE("saoirse", "Phones Lilia on the mainland every evening, and tells her about your games."),
    { time: 10 }
  ]
});

// ═══════════════ Ereignisse ═══════════════
const TOUR = (s) => { const f = s.flags || {}; return !!f.or_tour_started && !f.or_tour_done && !f.or_tour_left; };   // Rundgang an Tag 2 läuft
const OPEN = (s) => !FAN(s) && s.day <= 20 && !(s.flags || {}).follow_saoirse && !TOUR(s);
const PRACTICE = (s) => DOW(s) <= 4 && s.day >= 3;
const NOT_CUP = (s) => s.day !== 19 && s.day !== 20;
W.events = W.events || [];
W.events.push(
  // der Funke: wer zuerst greift
  { id: "sfan_after", scene: "sfan_after", when: (s) => OPEN(s) && V(s).duelw_day_saoirse === s.day && !!(s.duels || {})["dw_saoirse_" + s.day] && HERE(s) },
  { id: "sfan_spark_arena", scene: "sfan_spark_arena", at: "great_arena", from: "15:05", to: "17:30",
    when: (s) => OPEN(s) && PRACTICE(s) && NOT_CUP(s) && V(s).duelw_day_saoirse !== s.day && HERE(s) && QUIET(s) },
  { id: "sfan_spark_boat", scene: "sfan_spark_boat", at: "boathouse", from: "10:00", to: "22:00",
    when: (s) => OPEN(s) && s.day >= 2 && V(s).duelw_day_saoirse !== s.day && HERE(s) && QUIET(s) },
  // Ersatz: abends nach dem Essen, am Wochenende auch morgens, wo immer Rowan in den Commons ist
  { id: "sfan_spark_find", scene: "sfan_spark_find",
    when: (s) => OPEN(s) && s.day >= 4 && s.day !== 5 && s.day !== 12 && COMMONS.indexOf(s.location) >= 0 && V(s).duelw_day_saoirse !== s.day
      && ((s.minutes >= HM("19:15") && s.minutes < HM("22:30")) || (DOW(s) >= 5 && s.minutes >= HM("07:10") && s.minutes < HM("08:20")))
      && QUIET(s) },
  // Alltag
  { id: "sfan_team", scene: "sfan_team", at: "great_arena", from: "15:10", to: "17:40",
    when: (s) => FAN(s) && s.day > (V(s).sfan_day || 99) && s.day <= 18 && PRACTICE(s) && NOT_CUP(s) && HERE(s) && QUIET(s) },
  { id: "sfan_call", scene: "sfan_call", once: false, from: "15:00", to: "21:30",
    when: (s) => { const v = V(s);
      if (!FAN(s) || s.day > 25 || !NOT_CUP(s) || (s.flags || {}).follow_saoirse) return false;
      if (s.day < (v.sfan_day || 99) + 2 || (v.sfan_call && s.day - v.sfan_call < 3)) return false;
      if (v.duelw_day_saoirse === s.day || v.duelw_no_saoirse === s.day || v.sfan_call === s.day) return false;
      if (DIE(s, "call") % 100 >= 55 || !HERE(s)) return false;
      return QUIET(s); } },
  { id: "sfan_phone", scene: "sfan_phone", at: "boathouse", from: "20:00", to: "22:45",
    when: (s) => FAN(s) && s.day >= 8 && s.day <= 20 && !(s.flags || {}).sfan_phone && HERE(s) && QUIET(s) },
  { id: "sfan_phone_shore", scene: "sfan_phone_shore", from: "21:00", to: "22:40",
    when: (s) => FAN(s) && s.day >= 13 && s.day <= 18 && !(s.flags || {}).sfan_phone && (s.location === "commons_shore" || s.location === "commons_beach") && QUIET(s) }
);

// Faktentext je nach Ausgang des ersten Spiels (People-Fenster)
STORY.factText = STORY.factText || {};
STORY.factText.rowan_x_played_saoirse = (s) => { const v = s.vars || {}; if (!(s.flags || {}).saoirse_fan) return null;
  return v.sfan_won === 1 && v.sfan_day ? "He played Saoirse Flynn, the school's number two, in his first weeks on the island, and has beaten her at least once; she has talked about his game ever since."
    : "He played Saoirse Flynn, the school's number two, in his first weeks on the island; she has talked about his game ever since, win or lose."; };
})(defineWorld, defineScene);
