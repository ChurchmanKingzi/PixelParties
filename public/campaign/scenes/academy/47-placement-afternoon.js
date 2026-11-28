// Pixel Academy — Kampagne, Tag 1 (Überfahrt und Ankunft auf Caldera Key).
// Stand aus dem Artefakt „Academy Playtest“. Dieser Unterordner wird vom Story-Modus (app-campaign.jsx) NICHT geladen; spielbar ist die Academy als eigener Modus unter public/academy/ (Quelle: academy/, Einstieg app-academy.jsx).
// Beim Übertragen: helpers.story (= { world, scenes }) und helpers.data (Personen, Bezeichnungen; siehe data.json) muss der Lader bereitstellen;
// io.popup({ type: 'aff' | 'met' | 'deck', … }) ist optional (ohne es entfallen nur die Einblendungen).
// Der Runner muss Texte als Funktion erlauben (text: (s) => …, ausgewertet mit dem Spielstand) und beim card-Schritt die Seltenheit (rarity) beachten; s.deck = Rowans aktuelles Deck, s.owned = Sammlung je Seltenheit.
const STORY = helpers.story, DATA = helpers.data;
const { AFF, MET, DECK, NOTE, REL, PHOTO, DECKCOUNT, WORDS, ALPHA, CHAL, CHALLENGE, CHAL_ASK, CHAL_PORCH, CHAL_OPEN } = helpers;
// Der Placement-Nachmittag (Tag 1) in Etappen: Aufruf (placement_call, 13:30) → Runde 1 (placement_duel) → PAUSE 1 → Aufruf
// Runde 2 (placement_r2) → PAUSE 2 → Runde 3 mit Ergebnis (placement_r3) → Ausklang IN Dome 2. Rundenszenen: 14-14-day1-commons.js;
// Etappen, Aufrufzeiten und PL_IN: 05-helpers.js („Placement-Nachmittag“); wer wann wo steht: 90-people.js, gleichnamiger Abschnitt.
//
// ABLAUF (keine alphabetische Reihenfolge, nirgends): Die Wohnheime wechseln sich an den Tischen ab. Rare Hall und der Tower haben ihre
//   erste Runde vor halb zwei; die Commons spielen um 13:30; in den Pausen der Commons spielen Rare Hall und der Tower ihre Runden zwei
//   und drei (Dome 1: Georgie, Ms. Kirishima richtet dort; Dome 2: Rare Hall, ein Floor Judge im Cardigan); gegen halb fünf ist alles vorbei.
//   Aufruf Runde 2 frühestens 14:45 bzw. 25 Minuten nach Runde 1 (PL_CALL), Runde 3 frühestens 15:45. Früher geht es, sobald die Tische
//   frei sind (PL_READY), über Zeynep („Is my table ready?“) oder den Platz am Tisch („Your seat“). Wer beim Aufruf „One more minute“
//   sagt oder Tomi wegschickt, den holt Zeynep zwölf Minuten später (pl_fetch2/3; Ms. Kirishima notiert die Verspätung).
//   Herausforderungen gibt es in den Pausen nicht (CHAL endet mit dem Aufruf); Branden fragt trotzdem und bekommt „not between rounds“.
//
// STANDINGS der übrigen Commons (fest, passend zu Rowans Gegnerpools in placement_duel/_r2; nur so weit genannt, wie unten benutzt):
//   Runde 1: Whisper–Njord, Halvorsen–Hollis, Nordlicht–Hale, Crowe–Venture, Blackwood–Counts, Bell–Volkov, Helical–Thana,
//            Voltage–Reyes (jeweils der Erste gewinnt); Rowan–Marika.
//   Runde 2: Whisper–Helical, Halvorsen–Voltage, Bell–Marika (Rana hat es auf dem Brett und gewinnt nicht), Volkov–Reyes; wer aus
//            Njord/Hollis/Counts nicht gegen Rowan spielt, verliert (gegen Thana, Hale bzw. Venture); aus Nordlicht/Crowe/Blackwood
//            spielen die beiden übrigen gegeneinander (Nordlicht schlägt beide, Blackwood schlägt Crowe), nach Rowans Niederlage
//            in Runde 1 Nordlicht–Crowe und Blackwood–Hale.
//   Runde 3: nur Marika–Reyes (Rana gewinnt) wird genannt.
//   Tower (Pausen): Georgie schlägt Gideon (Runde 2, Pause 1) und Branden (Runde 3, Pause 2), 3–0 („sorry“ zu allen dreien);
//   Ashton verliert Runde 1 gegen Jessica. Rare Hall in Dome 2: Cas–Victoria (Pause 1), Noor–Pippa (Pause 2).
// Neue Flags: pl1_*_done/pl2_*/pl3_* (gesehen), pl_has_locust / pl_locust_back / pl_locust_zeynep (Ranas Locust gefunden / zurück /
//   bei Zeynep abgegeben), pl_rana_build, pl_rana_santangel, pl_rana_hands, pl_georgie_bench (Bank-Versprechen gehalten),
//   pl_hana_brace, pl_hana_chairs, pl_zeynep_q, pl_zeynep_tin, pl_rox_asked, pl_branden_after, pl_ed_bird, pl_hedda_signed,
//   pl_saw_ledger, pl_r2_called/pl_r3_called, pl_r2_late/pl_r3_late. Vars: pl_phase, pl_end1/2, pl_called2/3.

// Ein Ort ohne Kartenplatz für „in Dome 2“ (PL_IN setzt ihn): so bleibt Rowan nach dem Gespräch im Dome stehen.
if (STORY.world && STORY.world.locations) {
  const L0 = STORY.world.locations;
  L0.trial_dome_2 = { name: "Trial Dome 2", background: "trial_dome", music: "duel", travel: 2, travelFrom: { trial_dome: 0 } };
  if (L0.trial_dome) L0.trial_dome.travelFrom = Object.assign({}, L0.trial_dome.travelFrom, { trial_dome_2: 0 });
}

const W = STORY.world;
const AL = { nathan: "Spiky-haired boy", baylee: "Very tall boy in a straw hat", ed: "Boy in a battered hat", georgie: "Girl with the dark-purple feather",
  pippa: "Girl with a camera", gideon: "Boy in white gloves", inya: "Girl with the bunny clip", tomi: "Boy in a yellow bandana", noor: "Girl with a rulebook",
  livvie: "Girl with a clipboard", jessica: "Girl with the caskets", ashton: "Boy with a rose", victoria: "Girl with a parasol", rana: "Scowling girl",
  branden: "Flame-haired kid", sammy: "Boy in a long black coat", tobias: "Boy with a broken nose", dmitri: "Boy under a blanket", leona: "Girl with a satchel",
  maisie: "Girl in welding goggles", fiona: "Girl in black lace", cas: "Boy with a microphone", hedda: "Girl with a petition", freya: "Girl under a book",
  trixie: "Girl in a striped shirt", viktor: "Man with a compass" };
const T = (id, text, o) => Object.assign({ say: id, text, alias: AL[id] }, o || {});
const ME = (text) => ({ say: "rowan", text });
const UN = (id) => (s) => !s.flags["met_" + id];
const PH = (p) => (s) => PL_PH(s) === p;
const R1W = (s) => s.duels["placement_rana"] === "won";
const R2W = (s) => s.duels["placement_r2"] === "won";
const W2 = (s) => (R1W(s) ? 1 : 0) + (R2W(s) ? 1 : 0);
const SUR = { rana: "Marika", nathan: "Whisper", baylee: "Halvorsen", freya: "Nordlicht", hedda: "Njord", trixie: "Hollis", inya: "Bell", livvie: "Thana",
  maisie: "Voltage", fiona: "Blackwood", leona: "Helical", viktor: "Hale", tomi: "Reyes", ed: "Venture", sammy: "Counts", tobias: "Crowe", dmitri: "Volkov" };
const UP = (id) => (SUR[id] || id).toUpperCase();
const BEAT = (a, b) => UP(a) + " beat " + UP(b);
const ROW = (won, id) => won ? "VANCE beat " + UP(id) : UP(id) + " beat VANCE";
// Runde 2 der übrigen (siehe Kopf), als Tafelzeilen
const R2_OTHERS = (s) => {
  const x = s.vars["placement_r2"], out = [BEAT("nathan", "leona"), BEAT("baylee", "maisie"), BEAT("inya", "rana"), BEAT("dmitri", "tomi")];
  if (R1W(s)) {
    const two = ["freya", "tobias", "fiona"].filter(id => id !== x);
    out.push(two.indexOf("freya") >= 0 ? BEAT("freya", two.find(id => id !== "freya")) : BEAT("fiona", "tobias"));
    out.push(BEAT("livvie", "hedda"), BEAT("viktor", "trixie"), BEAT("ed", "sammy"));
  } else {
    out.push(BEAT("freya", "tobias"), BEAT("fiona", "viktor"));
    const rest = ["hedda", "trixie", "sammy"].filter(id => id !== x);
    out.push(BEAT("livvie", rest[0]), BEAT("ed", rest[1]));
  }
  return out;
};
// Wer nach Runde 2 ohne Niederlage ist (außer Rowan)
const TWO_OH = (s) => {
  const x = s.vars["placement_r2"], a = ["Whisper", "Halvorsen", "Bell"];
  if (R1W(s)) { a.push(x === "freya" ? "Blackwood" : "Nordlicht"); if (!R2W(s)) a.push(SUR[x]); }
  else a.push("Nordlicht", "Blackwood");
  return a.slice(0, -1).join(", ") + " and " + a[a.length - 1];
};

// ── Aufrufe (Ereignisse) ──
W.events.push(
  { id: "pl_call2", scene: "pl_call2", day: 1, when: (s)=>PL_PH(s) === "p1" && s.minutes >= PL_CALL(s, 2) && !s.flags["pl_r2_called"] },
  { id: "pl_fetch2", scene: "pl_fetch2", day: 1, when: (s)=>PL_PH(s) === "p1" && !!s.flags["pl_r2_called"] && s.minutes >= (s.vars["pl_called2"] || 0) + 12 },
  { id: "pl_call3", scene: "pl_call3", day: 1, when: (s)=>PL_PH(s) === "p2" && s.minutes >= PL_CALL(s, 3) && !s.flags["pl_r3_called"] },
  { id: "pl_fetch3", scene: "pl_fetch3", day: 1, when: (s)=>PL_PH(s) === "p2" && !!s.flags["pl_r3_called"] && s.minutes >= (s.vars["pl_called3"] || 0) + 12 },
  // Wer von sich aus kommt: Nathan gleich nach Runde 1, Branden etwas später (beide nur bei den Domes)
  { id: "pl_nathan_rush", scene: "pl1_nathan", day: 1, when: (s)=>PL_PH(s) === "p1" && s.minutes >= (s.vars["pl_end1"] || 0) + 3 && !s.flags["pl1_nathan_done"] && PL_HERE(s) },
  { id: "pl_branden_rush", scene: "pl1_branden", day: 1, when: (s)=>PL_PH(s) === "p1" && s.minutes >= (s.vars["pl_end1"] || 0) + 12 && !s.flags["pl1_branden_done"] && PL_HERE(s) }
);

// Stellen auf der Karte: Ergebnistafel (draußen), Zeyneps Ledger und Ranas verlorene Karte (Dome 2), der eigene Platz am Tisch
if (typeof window !== "undefined") {
  window.ppSpotProviders = window.ppSpotProviders || [];
  window.ppSpotProviders.push(() => {
    const st = (typeof S !== "undefined") ? S : null;
    if (!st || st.day !== 1) return [];
    const ph = PL_PH(st), out = [], pause = ph === "p1" || ph === "p2", r = ph === "p1" ? 2 : 3;
    if (pause || (ph === "done" && st.minutes < 1080)) out.push({ id: "trial_dome:pl_board", label: "Results board", map: "campus_west", tx: 12, ty: 48, lid: "trial_dome", action: { id: "pl_board", scene: "pl_board" } });
    if (pause || (ph === "done" && st.minutes < 1065)) out.push({ id: "trial_dome:pl_ledger", label: "Zeynep's ledger", map: "campus_west__2", tx: 10, ty: 4, lid: "trial_dome", action: { id: "pl_ledger", scene: "pl_ledger" } });
    if (ph === "p1" && !st.flags["pl_has_locust"]) out.push({ id: "trial_dome:pl_locust", label: "Something under the bench", map: "campus_west__2", tx: 4, ty: 8, lid: "trial_dome", action: { id: "pl_locust", scene: "pl_find_locust" } });
    if (pause && (st.flags["pl_r" + r + "_called"] || st.minutes >= PL_READY(st, r))) out.push({ id: "trial_dome:pl_seat", label: "Your seat", map: "campus_west__2", tx: 7, ty: 8, lid: "trial_dome", action: { id: "pl_seat", scene: "pl_sit" } });
    return out;
  });
}

// ── Aufrufe und Abholen ──
scene("pl_call2", {
  steps: [
    { run: (s) => { s.vars["pl_called2"] = s.minutes; } },
    { when: (s)=>PL_HERE(s), jump: "here" },
    { text: "Running feet on the path behind you, and a yellow bandana." },
    T("tomi", "\"WILDCARD! Round two! Zeynep's rung the bell and she's got the face on!\""),
    { choice: [
      { text: "Run.", steps: [
        { text: "You run. Tomi runs beside you, binder thumping against his hip, quoting you the odds on arriving in time." },
        { goto: "trial_dome", travel: 10 },
        { scene: "placement_r2" } ] },
      { text: "\"Tell them I'm on my way.\"", steps: [
        ME("\"Tell them I'm on my way.\""),
        T("tomi", "\"On your way is a direction, not a speed!\""),
        { text: "And he is gone again, the way he came." },
        { flag: "pl_r2_called" } ] }
    ] },
    { end: true },
    { label: "here" },
    { text: "A handbell rings at the door of Dome 2: three brisk strokes, and the lawn goes quiet to listen." },
    { say: "zeynep", text: "\"The Commons, please! Round two. Pairings as posted.\"" },
    { choice: [
      { text: "Go in.", steps: [ { scene: "placement_r2" } ] },
      { text: "\"One more minute.\"", steps: [
        ME("\"One more minute.\""),
        { say: "zeynep", text: "\"A minute is sixty seconds, Mr. Vance. I am counting them.\"" },
        { flag: "pl_r2_called" } ] }
    ] }
  ]
});

scene("pl_fetch2", {
  steps: [
    { flag: "pl_r2_late" },
    { when: (s)=>PL_HERE(s), jump: "here" },
    { text: "Somebody clears her throat at your elbow. Zeynep is standing there with the ledger strapped shut under her arm. She is not out of breath, which is somehow worse." },
    { say: "zeynep", text: "\"Mr. Vance. Your table has been waiting twelve minutes. Ms. Kirishima has written down twelve. I would prefer it not to become thirteen.\"" },
    { text: "She walks you back to the domes at a pace that is not quite a march." },
    { goto: "trial_dome", travel: 10 },
    { scene: "placement_r2" },
    { end: true },
    { label: "here" },
    { text: "Zeynep appears at your elbow, the ledger strapped shut under her arm." },
    { say: "zeynep", text: "\"Sixty seconds was some time ago, Mr. Vance. Your table is waiting. So is Ms. Kirishima, and she is writing it down.\"" },
    { scene: "placement_r2" }
  ]
});

scene("pl_call3", {
  steps: [
    { run: (s) => { s.vars["pl_called3"] = s.minutes; } },
    { when: (s)=>PL_HERE(s), jump: "here" },
    { text: "Running feet again. The yellow bandana has gone slightly limp." },
    T("tomi", "\"Wildcard! Last round! I'm not running back a third time, I'm management!\""),
    { choice: [
      { text: "Run.", steps: [
        { text: "You run. Tomi does not, as promised; he walks very fast beside you instead and calls it supervision." },
        { goto: "trial_dome", travel: 10 },
        { scene: "placement_r3" } ] },
      { text: "\"Tell them I'm on my way.\"", steps: [
        ME("\"Tell them I'm on my way.\""),
        T("tomi", "\"I told them that last time! They wrote it down!\""),
        { flag: "pl_r3_called" } ] }
    ] },
    { end: true },
    { label: "here" },
    { text: "The handbell, three strokes, from the door of Dome 2. Fewer people look up this time. The ones who do look at you." },
    { say: "zeynep", text: "\"The Commons, please! Round three, the last. Pairings as posted.\"" },
    { choice: [
      { text: "Go in.", steps: [ { scene: "placement_r3" } ] },
      { text: "\"One more minute.\"", steps: [
        ME("\"One more minute.\""),
        { say: "zeynep", text: "\"You said that last time, Mr. Vance.\" A pause. \"No. You didn't. I am counting anyway.\"" },
        { flag: "pl_r3_called" } ] }
    ] }
  ]
});

scene("pl_fetch3", {
  steps: [
    { flag: "pl_r3_late" },
    { when: (s)=>PL_HERE(s), jump: "here" },
    { text: "Zeynep has come to find you, the ledger strapped under her arm and a small, exact frown between her eyebrows." },
    { say: "zeynep", text: "\"The last round, Mr. Vance. It is the only one left, which makes it the most important one by default. Come.\"" },
    { goto: "trial_dome", travel: 10 },
    { scene: "placement_r3" },
    { end: true },
    { label: "here" },
    { text: "Zeynep is at your elbow, the ledger strapped shut under her arm. She does not say anything at all. She simply waits, and it works." },
    { scene: "placement_r3" }
  ]
});

// Platz am Tisch (sichtbar ab PL_READY oder nach dem Aufruf)
scene("pl_sit", {
  steps: [
    { when: PH("p2"), jump: "p2" },
    { when: (s)=>!PH("p1")(s), end: true },
    { text: "You sit down at the table before anybody calls you. Zeynep looks up, looks at the score clock, and rings the bell for your opponent anyway." },
    { scene: "placement_r2" },
    { end: true },
    { label: "p2" },
    { text: "You sit down in the same chair for the third time. Zeynep looks at you over her glasses, and rings." },
    { scene: "placement_r3" }
  ]
});

// ── Fundstücke ──
scene("pl_board", {
  steps: [
    { text: "A blackboard on an easel beside the path, under a little tin roof. Somebody with beautiful handwriting keeps it in chalk: every Commons result, as soon as Zeynep has stamped it." },
    { text: "COMMONS, ROUND ONE: " + [BEAT("nathan", "hedda"), BEAT("baylee", "trixie"), BEAT("freya", "viktor"), BEAT("tobias", "ed"), BEAT("fiona", "sammy")].join(" · ") + " ·" },
    { text: (s) => [BEAT("inya", "dmitri"), BEAT("leona", "livvie"), BEAT("maisie", "tomi"), ROW(R1W(s), "rana")].join(" · ") },
    { when: PH("p1"), text: (s) => "ROUND TWO, DOME 2: VANCE v. " + UP(s.vars["placement_r2"]) + ". Underneath, smaller: TABLES BACK TO THE COMMONS WHEN RARE HALL AND THE TOWER ARE DONE." },
    { when: (s)=>PH("p1")(s) && !s.flags["met_" + s.vars["placement_r2"]], think: "A name I don't know yet. Somebody out here does." },
    { when: (s)=>PL_PH(s) === "p2" || PL_PH(s) === "done", text: (s) => "ROUND TWO: " + [ROW(R2W(s), s.vars["placement_r2"])].concat(R2_OTHERS(s)).join(" · ") },
    { when: (s)=>PL_PH(s) === "p2" || PL_PH(s) === "done", think: "Bell beat Marika. Rana's line has a little chalk mark next to it, where somebody started to write something and rubbed it out." },
    { when: PH("p2"), text: (s) => "ROUND THREE, DOME 2: VANCE v. " + UP(s.vars["placement_r3"]) + "." },
    { when: PH("done"), text: (s) => "ROUND THREE: " + ROW(s.duels["placement_r3"] === "won", s.vars["placement_r3"]) + " · MARIKA beat REYES · and the rest, in a column that runs off the bottom of the board." },
    { when: PH("done"), think: (s) => "And there I am, " + PLACEMENT(s).rec + ". In chalk it looks almost permanent." },
    { time: 2 }
  ]
});

scene("pl_ledger", {
  steps: [
    { text: "Zeynep's ledger lies open on the console beside her: tall, narrow, bound in black, brass at the corners. Nobody else touches it. You can, however, read upside down." },
    { text: "Every result of the afternoon is entered in the same small, upright hand, line after line, as even as a fence." },
    { when: (s)=>!s.flags["pl_saw_ledger"], text: "Except one. Your line is written larger and slower, every letter finished, as if somebody had changed pens for it." },
    { when: (s)=>!s.flags["pl_saw_ledger"], think: "Or I'm imagining it. It's a ledger. Nobody does calligraphy in a ledger." },
    { when: (s)=>!s.flags["pl_saw_ledger"] && PL_PH(s) !== "done", say: "zeynep", text: "\"Reading upside down is still reading, Mr. Vance.\" She turns the page. Then, after a moment, turns it back." },
    { when: (s)=>!!s.flags["pl_saw_ledger"], think: "Still larger. Still slower. Still probably my imagination." },
    { flag: "pl_saw_ledger" },
    { time: 1 }
  ]
});

scene("pl_find_locust", {
  steps: [
    { text: "Under the front bench, half in shadow, a single sleeved card lies face down on the floor." },
    { text: "You turn it over. Cybug LOCUST. The sleeve is matte black, scuffed white at one corner where a thumb has worried at it for a long time." },
    { think: "Rana's. It must have gone under when she swept her deck off the table. She would never have left it on purpose. It's the card she built the whole thing around." },
    { flag: "pl_has_locust" },
    NOTE("rana", "Dropped a sleeved Cybug LOCUST under the bench in Dome 2 after your placement game."),
    { time: 1 }
  ]
});

// ── Staff ──
scene("pl_zeynep", {
  steps: [
    { when: PH("done"), jump: "after" },
    { text: "Zeynep has set up at the console by the wall: the black ledger open, the brass stamp on its reel at her hip, a tin of slips beside her, each one held down by a pebble." },
    { say: "zeynep", text: "\"Mr. Vance.\" She does not look up. \"Result, question, or loitering?\"" },
    { choice: [
      { text: "\"Is my table ready?\"", steps: [
        ME("\"Is my table ready?\""),
        { when: (s)=>PH("p1")(s) && s.minutes >= PL_READY(s, 2), jump: "go2" },
        { when: (s)=>PH("p2")(s) && s.minutes >= PL_READY(s, 3), jump: "go3" },
        { say: "zeynep", text: "\"No. Rare Hall has it, and Rare Hall is thinking.\" She glances at the score clock. \"I will ring. You will hear. Everybody hears.\"" },
        { time: 1 },
        { end: true },
        { label: "go2" },
        { say: "zeynep", text: "\"It is. Rare Hall has just signed and gone.\" She turns a fresh slip to face you. \"Sit. I will ring for the other one.\"" },
        { scene: "placement_r2" },
        { end: true },
        { label: "go3" },
        { say: "zeynep", text: "\"It is.\" A fresh slip, the last. \"Sit. I will ring for the other one.\"" },
        { scene: "placement_r3" },
        { end: true } ] },
      { text: "\"Can I ask a rules question?\"", when: (s)=>!s.flags["pl_zeynep_q"], steps: [
        ME("\"Can I ask a rules question?\""),
        { text: "Something happens to her face that, on anybody else, would be a smile." },
        { say: "zeynep", text: "\"Ask it precisely.\"" },
        { choice: [
          { text: "\"Why does the winner sign first?\"", steps: [
            ME("\"Why does the winner sign first?\""),
            { say: "zeynep", text: "\"Because a loser who signs first sometimes signs a different result. Not on purpose.\" She taps the ledger. \"People's hands write what they hoped.\"" },
            { say: "zeynep", text: "\"The winner's hand writes what happened, and the loser has to read it before he signs. It is the only kind thing in the whole procedure. Nobody notices it.\"" } ] },
          { text: "\"What happens if a game runs out of time?\"", steps: [
            ME("\"What happens if a game runs out of time?\""),
            { say: "zeynep", text: "\"Then the clock decides that nobody won, and I write a D in the column, and everyone looks at it as if I had spilled something.\"" },
            { say: "zeynep", text: "\"A draw is a result. It is the result people like least. That is not the same thing.\"" } ] }
        ] },
        { say: "zeynep", text: "\"That was a proper question.\" She writes something in the margin of a slip that is not a result. \"Ask me another one some time. When there is time.\"" },
        AFF("zeynep", 2, "Asked a real rules question"),
        { flag: "pl_zeynep_q" },
        NOTE("zeynep", "Likes a rules question asked precisely. Told you to ask her another one, \"when there is time\".") ] },
      { text: "\"What do you play, yourself?\"", when: (s)=>PH("p2")(s) && !s.flags["pl_zeynep_deck"], steps: [
        ME("\"What do you play, yourself?\""),
        { say: "zeynep", text: "\"Three lords. A hundred health each, and nothing touches them.\" A pause. \"Until something does.\"" },
        { say: "zeynep", text: "\"A thing should be either correct or dead. My deck agrees with me. That is rarer than you would think.\"" },
        { flag: "pl_zeynep_deck" } ] },
      { text: "\"Loitering.\"", steps: [
        ME("\"Loitering.\""),
        { say: "zeynep", text: "\"Then loiter there. Not on the ledger side.\"" } ] }
    ] },
    { time: 2 },
    { end: true },
    { label: "after" },
    { text: "Zeynep is packing up: slips squared into the tin, pebbles into a cloth bag, the ledger closed and strapped. She does it in an exact order, and you suspect it is the same order every day." },
    { say: "zeynep", text: "\"Results go to the board. The board goes to the council. The council goes to supper.\" She buckles the strap. \"I go running.\"" },
    { choice: [
      { text: "Carry the slip tin for her.", when: (s)=>!s.flags["pl_zeynep_tin"], steps: [
        { text: "She looks at the tin, then at you, then at the tin." },
        { say: "zeynep", text: "\"It goes to the council room. In that order: the tin, then you, then me. Nobody opens it.\"" },
        { text: "You carry it as far as the door. There she takes it back, as if the agreement had always been the door." },
        { say: "zeynep", text: "\"Thank you, Mr. Vance.\" A pause. \"Correct line.\"" },
        AFF("zeynep", 1, "Carried the slip tin"),
        { flag: "pl_zeynep_tin" } ] },
      { text: "\"Thanks for the card.\"", steps: [
        ME("\"Thanks for the card.\""),
        { say: "zeynep", text: "\"Do not thank me. Thank the arithmetic. I only wrote it down.\"" } ] },
      { text: "Leave her to it." }
    ] },
    { time: 3 }
  ]
});

scene("pl_hana", {
  steps: [
    { when: PH("done"), jump: "after" },
    { when: PH("p1"), text: "Ms. Kirishima stands by the judge's chair in Dome 1, clipboard against her chest, watching a fourteen-year-old take apart a boy in white gloves. Her eyes do not leave the table." },
    { when: PH("p2"), text: "Ms. Kirishima is back at the judge's chair in Dome 1, watching the same fourteen-year-old take apart a ten-year-old who will not stop talking." },
    { say: "hana", text: "\"Mr. Vance.\" Very low; the dome carries everything. \"I am judging. If you wish to watch, sit at the side. If you wish to speak, wait.\"" },
    { choice: [
      { text: "Sit at the side and watch.", steps: [ { scene: "pl_watch_d1" } ] },
      { text: "Wait for a gap between turns.", when: (s)=>!s.flags["pl_hana_brace"], steps: [
        { text: "You wait. On the table a turn ends; she marks something. In the gap before the next one, without looking down, she turns the black brace on her right wrist a quarter-turn, and her face does nothing at all." },
        ME("\"Is it always like this? The first time?\""),
        { say: "hana", text: "\"The first time is always like this.\" Still watching the table. \"The tenth time is also like this. One stops mentioning it.\"" },
        { say: "hana", text: "\"Your hands shake, Mr. Vance. It is not a rule violation. It is only information.\"" },
        { when: PH("p1"), say: "hana", text: "\"She is fourteen.\" The smallest movement of her chin toward the girl at the table. \"When she wins, she apologizes. Do not laugh at that, ever, and we shall get on.\"" },
        AFF("hana", 1, "Waited for the gap"),
        { flag: "pl_hana_brace" },
        NOTE("hana", "Wears a black brace on her right wrist and adjusts it when she thinks nobody is looking.") ] },
      { text: "\"Is my table ready?\"", steps: [
        ME("\"Is my table ready?\""),
        { say: "hana", text: "\"Ask Zeynep. Zeynep knows. I only rule.\"" } ] },
      { text: "Leave quietly." }
    ] },
    { time: 2 },
    { end: true },
    { label: "after" },
    { text: "Ms. Kirishima is folding the judges' chairs along the wall of Dome 2, one at a time, left-handed, and leaning them against the curve of the wall." },
    { say: "hana", text: "\"The cleaning staff do this at six. I prefer it done.\"" },
    { choice: [
      { text: "Help her stack them.", when: (s)=>!s.flags["pl_hana_chairs"], steps: [
        { text: "You take the other end of the row. Neither of you says anything. Eleven chairs. She counts them under her breath in a language that is not English, and then again in English, as if to be sure." },
        { say: "hana", text: "\"…You stayed to stack the chairs.\"" },
        { text: "She looks at you as if you were a ruling she had not expected to have to make." },
        { say: "hana", text: "\"Nobody stays to stack the chairs.\"" },
        AFF("hana", 3, "Stayed to stack the chairs"),
        { flag: "pl_hana_chairs" } ] },
      { text: "\"'A measurement, not a verdict.' Did you mean that?\"", steps: [
        ME("\"'A measurement, not a verdict.' Did you mean that?\""),
        { say: "hana", text: "\"I never say anything I do not mean, Mr. Vance. It saves a great deal of time.\"" },
        { say: "hana", text: "\"A measurement changes when the thing it measures changes. A verdict does not. You may decide which one you were given.\"" } ] },
      { text: "\"Good evening, Ms. Kirishima.\"", steps: [
        ME("\"Good evening, Ms. Kirishima.\""),
        { say: "hana", text: "\"It is not yet evening, Mr. Vance. Good afternoon.\"" } ] }
    ] },
    { time: 3 }
  ]
});

scene("pl1_rox", {
  steps: [
    { text: "Coach Delgado is leaning on the curve of Dome 2 with one foot flat against the wall behind her, stopwatch in her fist, timing something only she can see." },
    { say: "rox", text: "\"Rookie.\"" },
    { choice: [
      { text: "\"Did you see my hands?\"", when: (s)=>!s.flags["pl_rox_asked"], steps: [
        ME("\"Did you see my hands?\""),
        { say: "rox", text: "\"I saw.\" She does not look at them now. \"I'll say something when I've got something worth saying. Not before.\"" },
        { say: "rox", text: "\"Drink some water. That's not advice about your hands. That's advice about the weather.\"" },
        { flag: "pl_rox_asked" },
        NOTE("rox", "Saw your hands shake at the placement table. Says she will say something when she has something worth saying.") ] },
      { text: "\"What are you timing?\"", steps: [
        ME("\"What are you timing?\""),
        { say: "rox", text: "\"How long people take to walk from the door to the chair. Then how long they take to walk out.\"" },
        ME("\"And?\""),
        { say: "rox", text: "\"Out's always faster. Win or lose.\" A short bark of a laugh. \"Nobody likes a room once they've been measured in it.\"" } ] },
      { text: "Nod, and leave her to it.", steps: [
        { say: "rox", text: "\"Mm.\"" },
        { text: "She clicks the stopwatch. You have no idea what she has just timed." } ] }
    ] },
    { time: 2 }
  ]
});

scene("pl2_rox", {
  steps: [
    { text: "Coach Delgado sits at the end of the bench in Dome 1, elbows on her knees, watching the ten-year-old's hands and not the girl's." },
    { say: "rox", text: "\"Rookie.\" Without turning her head. \"Ten years old. Quick hands, quicker mouth. One of those I can work with.\"" },
    { choice: [
      { text: "\"Which one?\"", steps: [
        ME("\"Which one?\""),
        { say: "rox", text: "\"The hands are his. The mouth's whoever coaches him.\" A bark of a laugh, quiet, for her. \"Lord help them.\"" } ] },
      { text: "\"And mine?\"", steps: [
        ME("\"And mine?\""),
        { say: "rox", text: "\"Not yet.\" She still does not turn. \"I'll say something when I've got something. I'm close. Go play your round.\"" },
        { flag: "pl_rox_asked" } ] }
    ] },
    { time: 2 }
  ]
});

// ── Zuschauen ──
scene("pl_watch_d1", {
  steps: [
    { when: PH("p2"), jump: "p2" },
    { when: (s)=>!PH("p1")(s), end: true },
    { text: "Dome 1 is quieter than yours was. At the table a small girl sits with a green plush dragon on the left edge of the felt, where she asked the judge whether it was permitted. Opposite her, a boy in white gloves plays with exquisite manners, and is losing." },
    { when: (s)=>!!s.flags["georgie_bench_promise"] && !s.flags["pl_georgie_bench"], jump: "promise1" },
    { jump: "game1" },
    { label: "promise1" },
    { text: "You take the end of the bench at the side, as promised. Not the front." },
    { text: "She looks up once, finds you exactly where you said you would be, and does not look up again." },
    AFF("georgie", 2, "Kept his word about the bench"),
    { flag: "pl_georgie_bench" },
    { label: "game1" },
    { text: "At a table the hesitation goes out of her entirely. She speaks in short, exact game language, and every word is a decision someone else will have to live with." },
    { text: "It ends quietly. The boy in the gloves looks at the board for a while, then offers his hand. She takes it." },
    T("georgie", "\"Sorry.\""),
    T("gideon", "\"Don't be.\" Soft, clipped, courteous; something in it is not courteous at all, and is aimed at himself."),
    { text: "Ms. Kirishima records the result without a word. Then, once, she looks at the girl over the top of her red glasses, and it is the softest you have seen her face all day." },
    NOTE("georgie", "Beat Gideon in her second placement round, and said sorry."),
    { flag: "pl_watch1a" },
    { time: 8 },
    { end: true },
    { label: "p2" },
    { text: "In Dome 1 the small girl with the dragon is playing a ten-year-old with flame-orange hair, and the ten-year-old is talking." },
    T("branden", "\"— and TECHNICALLY that's a —\""),
    { say: "hana", text: "\"It is not.\"" },
    T("branden", "\"…Technically it's not.\""),
    { when: (s)=>!!s.flags["georgie_bench_promise"] && !s.flags["pl_georgie_bench"], text: "You take the end of the bench at the side, as you promised her, not the front. She sees you, and her shoulders come down half an inch." },
    Object.assign(AFF("georgie", 2, "Kept his word about the bench"), { when: (s)=>!!s.flags["georgie_bench_promise"] && !s.flags["pl_georgie_bench"] }),
    { when: (s)=>!!s.flags["georgie_bench_promise"], flag: "pl_georgie_bench" },
    { text: "She waits for him to finish, every time. Then she takes something else away from him, very gently, like somebody tidying a room." },
    { text: "It is over in eleven turns. Branden stares at the board as if it had been rude to him." },
    T("georgie", "\"Sorry, Branden.\""),
    { text: "He makes a noise like a kettle." },
    T("branden", "\"Don't SAY sorry! That's TEN! That's ten times! And this one COUNTS!\""),
    T("georgie", "\"…Sorry.\""),
    { when: (s)=>!!s.flags["met_rana"], text: "On the front bench Rana is biting her nails to the quick, and has been for the whole game." },
    { when: (s)=>!s.flags["met_rana"], text: "On the front bench a girl in a studded gray collar is biting her nails to the quick, and has been for the whole game." },
    REL("branden", "georgie"),
    { flag: "pl_watch1b" },
    { time: 8 }
  ]
});

scene("pl_watch_d2", {
  steps: [
    { when: PH("p2"), jump: "p2" },
    { when: (s)=>!PH("p1")(s), end: true },
    { text: "At your old table a boy with a radio voice and no microphone is playing a girl with a parasol folded across her knees. A very tall third-year in a cardigan crouches at the table's edge to give a ruling, so that nobody is being loomed over." },
    { text: "The boy is commentating his own game. You can tell because his lips never stop moving, and every time the judge glances up they stop, and then start again." },
    T("cas", "\"…and he goes to the Hero, folks, bold, BOLD —\""),
    T("victoria", "\"Mr. Abernathy. You are narrating again.\""),
    T("cas", "\"…The box apologizes.\""),
    { text: "She plays the rest of the game with perfect calm, makes no mistake you can see, and loses anyway, as if it had been arranged in advance and she had kindly agreed to it." },
    T("victoria", "\"Thank you. That was very thorough.\""),
    { flag: "pl_watch2a" },
    { time: 6 },
    { end: true },
    { label: "p2" },
    { text: "Rare Hall again at your table: a quiet girl with a rulebook against a girl who has had to hand her camera to Zeynep for the length of the game and keeps glancing at it like a parent at a school gate." },
    { text: "The quiet one plays the way some people speak: complete, exact, nothing wasted. Every so often she waits, politely, for the other girl to stop looking at the camera." },
    T("noor", "\"Your turn, Pippa.\""),
    T("pippa", "\"I know. I'm just saying goodbye to it.\""),
    { text: "The girl with no camera catches your eye across the dome, mouths \"hi\", points at Zeynep, at the camera, and then, tragically, at her own heart." },
    { flag: "pl_watch2b" },
    { time: 6 }
  ]
});

// ── Pause 1: Commons ──
scene("pl1_rana", {
  steps: [
    { when: (s)=>!!s.flags["pl1_rana_done"], jump: "again" },
    { text: "Behind the first dome, where the path gives up and the ferns begin, Rana is sitting on the curb with her deck in her lap." },
    { text: "She is cutting the same three cards to the top, over and over, without looking at them." },
    { when: R1W, say: "rana", text: "\"Don't.\" She has not looked up. \"Whatever it is. Don't.\"" },
    { when: (s)=>!R1W(s), say: "rana", text: "\"If you've come to say well played, I know. I was there.\"" },
    { choice: [
      { text: "\"The Locust line was good. You set it up two turns early.\"", when: R1W, steps: [
        ME("\"The Locust line was good. You set it up two turns early.\""),
        { say: "rana", text: "\"It's supposed to come in early. You chain it off the Ants before their next turn and the whole swarm comes in at once.\" Fast, flat, exact. \"It's not that interesting.\"" },
        { text: "For a moment, saying it, she looked almost happy. Then she remembers who she is talking to, and it goes." },
        { say: "rana", text: "\"I had you. Turn six. It was on the board.\" Her hand opens and closes on her knee. \"Whatever.\"" },
        AFF("rana", 2, "Talked about her build"),
        { flag: "pl_rana_build" } ] },
      { text: "\"What should I have done on turn four?\"", when: (s)=>!R1W(s), steps: [
        ME("\"What should I have done on turn four?\""),
        { say: "rana", text: "\"Not held.\" Instantly. \"Everybody holds against bugs. Bugs don't care. You go at the hive before it's a hive.\"" },
        { say: "rana", text: "\"You'd have lost anyway. But slower. Slower's respectable.\"" },
        { text: "It is the longest thing she has said to you, and none of it was an insult." },
        AFF("rana", 2, "Asked her, as an equal"),
        { flag: "pl_rana_build" } ] },
      { text: "Give her the Locust from under the bench.", when: (s)=>!!s.flags["pl_has_locust"] && !s.flags["pl_locust_back"], steps: [
        { text: "You hold it out. Black sleeve, scuffed white at one corner." },
        { say: "rana", text: "\"Where was that.\"" },
        ME("\"Under the front bench. It must have gone when you swept up.\""),
        { say: "rana", text: "\"I'd have noticed.\" She takes it, looks at it a second too long, and slides it into the middle of the deck without looking at you. \"…Thanks.\"" },
        { text: "It is very quiet, and you suspect it is the first thanks anybody has had out of her all day." },
        AFF("rana", 2, "Brought back her Locust"),
        { flag: "pl_locust_back" } ] },
      { text: "\"Are you all right?\"", steps: [
        ME("\"Are you all right?\""),
        { say: "rana", text: "\"Do I look like I need a nurse?\"" },
        { text: "She cuts the three cards to the top again, harder." },
        AFF("rana", -1, "Asked if she was all right") ] },
      { text: "Sit down on the curb, a few feet away, and say nothing.", steps: [
        { text: "You sit. She does not tell you to go away, which is not the same as asking you to stay. A gull walks past. Neither of you looks at it." },
        { text: "After a long time:" },
        { say: "rana", text: "\"He stood in the door. The turtleneck. Four minutes.\" She does not say whose four minutes they were. \"He signed my form last year. The one that put me back.\"" },
        { say: "rana", text: "\"So now they read out 'repeating year' after my name. In case the benches wanted to know where to look.\"" },
        AFF("rana", 2, "Sat with her without asking"),
        { flag: "pl_rana_santangel" },
        NOTE("rana", "Says Prof. Santángel signed the form that held her back a year, and that he watched the first four minutes of your game against her.") ] }
    ] },
    { flag: "pl1_rana_done" },
    { say: "rana", text: "\"Go away now. Your next one's on the board.\"" },
    { time: 5 },
    { end: true },
    { label: "again" },
    { text: "Rana is still on the curb, still cutting three cards to the top. She does not look up." },
    { say: "rana", text: "\"Still here. Still not interesting.\"" },
    { time: 1 }
  ]
});

scene("pl1_nathan", {
  steps: [
    { when: (s)=>!!s.flags["pl1_nathan_done"], jump: "again" },
    { say: "nathan", text: "\"ROWAN!\"" },
    { text: "Nathan arrives at a dead run, skids on the gravel and very nearly takes out a Rare Hall girl carrying four cups of water. He apologizes to her, and then, separately, to the water." },
    { say: "nathan", text: "\"I BEAT NJORD! Hedda! The petition girl! She's started a petition against ME now! It's got two signatures and one of them's hers!\"" },
    { when: R1W, say: "nathan", text: "\"And you beat REPEATING YEAR! Everybody's saying it! Well, I'm saying it, and then everybody!\"" },
    { when: (s)=>!R1W(s), say: "nathan", text: "\"And you — okay, you lost, but to REPEATING YEAR, and she's had a whole extra year, so really it's like losing to a second-year, which is basically winning!\"" },
    { choice: [
      { text: "\"Her name's Rana.\"", steps: [
        ME("\"Her name's Rana.\""),
        { say: "nathan", text: "\"I know her name! It's on the —\" He stops. For once, he hears it. \"…Rana. Yeah. Okay. Rana.\"" },
        { text: "He looks, briefly, like a man who has stepped on something and is not sure whose it was." },
        { flag: "pl_nathan_rana" } ] },
      { text: "\"Who've you got next?\"", steps: [
        ME("\"Who've you got next?\""),
        { say: "nathan", text: "\"HELICAL! Who's Helical? Nobody knows! I've asked six people and they all said 'gold jacket, I think' and then looked confused!\"" } ] },
      { text: "\"Nathan. Indoor voice.\"", steps: [
        ME("\"Nathan. Indoor voice.\""),
        { say: "nathan", text: "\"We're OUTDOORS.\" A pause. Then, in what he sincerely believes is a whisper: \"We're outdoors.\"" } ] }
    ] },
    { flag: "pl1_nathan_done" },
    { time: 3 },
    { end: true },
    { label: "again" },
    { say: "nathan", text: "\"Still one and oh! Still loud about it! Zeynep says if I ask her the time again she'll stamp me!\"" },
    { time: 1 }
  ]
});

scene("pl1_branden", {
  steps: [
    { when: (s)=>!!s.flags["pl1_branden_done"], jump: "again" },
    { text: "Something small and flame-haired hits you at waist height." },
    { when: (s)=>!!s.flags["met_branden"], say: "branden", text: "\"WILDCARD! Play me! Practice! You've got a break, I've got a break, everybody's got a break!\"" },
    { when: UN("branden"), say: "branden", alias: AL.branden, text: "\"You're the Wildcard! I'm Branden! Branden Sunflower! Play me! Practice! You've got a break, I've got a break, everybody's got a break!\"" },
    MET("branden", "Branden Sunflower"),
    { say: "branden", text: "\"I'm one and oh. I beat a girl with GOGGLES on her head. In NINE turns. Nine!\"" },
    { choice: [
      { text: "\"Not between rounds, Branden.\"", steps: [
        ME("\"Not between rounds, Branden.\""),
        { say: "branden", text: "\"That's what EVERYBODY says! It's not even a rule!\"" },
        { text: "From inside Dome 1, without raising her voice, Ms. Kirishima says: \"It is a rule.\"" },
        { say: "branden", text: "\"…It's a rule.\"" } ] },
      { text: "\"After the placements. If there's time.\"", steps: [
        ME("\"After the placements. If there's time.\""),
        { say: "branden", text: "\"Ancient people always say after.\" He narrows his eyes. \"I'll remember. I've got an amazing memory. It's my best thing after my deck.\"" },
        { flag: "pl_branden_after" } ] },
      { text: "\"Who've you got next?\"", steps: [
        ME("\"Who've you got next?\""),
        { say: "branden", text: "\"Don't know! They post it when they post it! But if it's Georgie, I'm READY. I've been ready nine times.\"" } ] }
    ] },
    { text: "Then he is off again round the curve of the dome, sleeves flapping past his hands, to ask somebody else." },
    { flag: "pl1_branden_done" },
    { time: 2 },
    { end: true },
    { label: "again" },
    { say: "branden", text: "\"I'm not asking YOU any more. I'm asking people who say yes.\" Nobody has said yes." },
    { time: 1 }
  ]
});

scene("pl1_tomi", {
  steps: [
    { text: "Tomi has set up shop on an upturned crate beside the results board, binder open on his knees, pencil behind one ear, doing brisk trade in nothing anybody could name." },
    { when: UN("tomi"), say: "tomi", alias: AL.tomi, text: "\"Tomi. Tomás Reyes, bungalow five, the book, the binder, the whole operation.\"" },
    MET("tomi", "Tomás Reyes"),
    { say: "tomi", text: "\"Wildcard! You didn't throw up. That's ten Smug Coins in the bag, and I didn't even have to watch.\"" },
    { choice: [
      { text: "\"What's the book saying?\"", steps: [
        ME("\"What's the book saying?\""),
        { when: R1W, say: "tomi", text: "\"Nine up, nine down, same as every Swiss round since chairs. You're in the top half, and the top half's got Nordlicht in it, and she's never lost a game she announced.\"" },
        { when: (s)=>!R1W(s), say: "tomi", text: "\"Nine up, nine down, same as every Swiss round since chairs. You're in the bottom half with the interesting people. Long odds on you going winless. People like you. It's bad for my margins.\"" },
        { say: "tomi", text: "\"Hot money's on Bell. The bunny clip. She took Volkov apart like a watch, and then put him back together for him, which was the scary part.\"" } ] },
      { text: "\"How did yours go?\"", steps: [
        ME("\"How did yours go?\""),
        { say: "tomi", text: "\"Voltage. Robots on credit.\" He shows you a line in the binder, crossed through very neatly. \"I paid the bill. In full. With interest.\"" },
        { say: "tomi", text: "\"It's fine. I'm not here to win. I'm here to know who does.\"" } ] },
      { text: "\"Anybody betting against Rana?\"", steps: [
        ME("\"Anybody betting against Rana?\""),
        { say: "tomi", text: "\"No.\" Flat and fast, with no patter in it at all. \"Not with me. You don't make book on a Commons kid having a bad year. Bad business.\"" },
        AFF("tomi", 1, "Asked the right question"),
        NOTE("tomi", "Won't take bets against Rana: \"You don't make book on a Commons kid having a bad year.\"") ] },
      { text: "Leave him to it." }
    ] },
    { time: 3 }
  ]
});

scene("pl1_ed", {
  steps: [
    { text: "Ed is lying flat on his back along the top bench of Dome 2, hat on his chest, staring straight up at the lattice of the roof." },
    { when: UN("ed"), say: "ed", alias: AL.ed, text: "\"Hey! You're the Wildcard! Ed. Ed Venture. Bungalow five. Look up.\"" },
    MET("ed", "Ed Venture"),
    { say: "ed", text: "\"There's a BIRD in here. There was one in Dome one, too. Or it's the same bird. I think it goes between them.\"" },
    { say: "ed", text: "\"I watched yours! From up here! Your hands were going like —\" He does it, both hands, a whole-body tremor. \"— and then you played like a machine. A shaky machine. It was great.\"" },
    { choice: [
      { text: "\"How did your game go?\"", steps: [
        ME("\"How did your game go?\""),
        { say: "ed", text: "\"Crowe won. I think. He said he won, and he seemed like he'd know. I was watching the bird.\"" },
        { say: "ed", text: "\"There's always another round, right? That's the whole thing about rounds.\"" } ] },
      { text: "Lie down on the bench and look for the bird.", steps: [
        { text: "You lie down on the bench beside him. The lattice goes up and up, cream and sky-blue. For a long time nothing happens at all." },
        { text: "Then something small and brown crosses a triangle of light, and is gone." },
        { say: "ed", text: "\"SEE?\"" },
        AFF("ed", 2, "Looked for the bird"),
        { flag: "pl_ed_bird" } ] },
      { text: "\"Do my hands really look like that?\"", steps: [
        ME("\"Do my hands really look like that?\""),
        { say: "ed", text: "\"Kind of? But then they stop. Like a dog that's finished barking.\" He thinks about it. \"That's a compliment. I like dogs.\"" } ] }
    ] },
    { time: 3 }
  ]
});

scene("pl1_inya", {
  steps: [
    { text: "Inya is doing calf stretches against the wall of Dome 1, as if the placements were a footrace, the bunny clip in her hair catching the sun." },
    { when: UN("inya"), say: "inya", alias: AL.inya, text: "\"Inya. Bell. Bungalow three. One and oh.\"" },
    MET("inya", "Inya Bell"),
    { say: "inya", text: "\"Volkov. He said his deck waits for the full moon. I didn't.\"" },
    { when: R1W, say: "inya", text: "\"So you're in my half. Good. Don't lose before I get to you.\"" },
    { when: (s)=>!R1W(s), say: "inya", text: "\"Rana got you. She's good.\" A short look toward the back of the dome. \"She's better than her collar. Don't tell her I said so, she'll argue with it.\"" },
    { choice: [
      { text: "\"You share a bungalow with Rana, don't you?\"", steps: [
        ME("\"You share a bungalow with Rana, don't you?\""),
        { say: "inya", text: "\"She hung a sheet round her bed. I talk through the sheet. She hasn't answered yet.\" A beat. \"She will. A rabbit takes about a week to trust a new hutch. I'm on day one.\"" } ] },
      { text: "\"Good luck in round two.\"", steps: [
        ME("\"Good luck in round two.\""),
        { say: "inya", text: "\"I don't need luck. I need you to keep winning, so it means something when I beat you.\"" } ] }
    ] },
    { time: 3 }
  ]
});

// Der Gegner der zweiten Runde (je nach Auslosung genau einer) wartet auf dem Vorplatz
scene("pl1_opp_freya", {
  steps: [
    { text: "A tall girl with a pale braid is reading on the step of Dome 2, in the one patch of shade, as if the afternoon had been arranged around her." },
    { when: UN("freya"), say: "freya", alias: AL.freya, text: "\"Freya Nordlicht. We are paired. I read the board.\"" },
    { when: (s)=>!!s.flags["met_freya"], say: "freya", text: "\"Vance. We are paired. I read the board.\"" },
    MET("freya", "Freya Nordlicht"),
    { say: "freya", text: "\"I will tell you what I play when we sit down. Not before. I have a rule about it.\"" },
    { say: "freya", text: "\"I watched your hands through the door.\" She turns a page. \"They are very good hands, when they are still.\"" },
    { choice: [
      { text: "\"And when they aren't?\"", steps: [
        ME("\"And when they aren't?\""),
        { say: "freya", text: "\"Then they are interesting.\"" },
        { text: "She looks up at last, and holds it a second longer than she needs to." } ] },
      { text: "\"What are you reading?\"", steps: [
        ME("\"What are you reading?\""),
        { say: "freya", text: "\"A book about snow. It is very long and nothing happens. I find it restful.\"" } ] }
    ] },
    { time: 3 }
  ]
});

scene("pl1_opp_tobias", {
  steps: [
    { text: "A broad boy with a broken nose sits on the low wall beside a heap of Rare Hall bags, hood up under his jacket, watching them the way a dog watches a gate." },
    { when: UN("tobias"), say: "tobias", alias: AL.tobias, text: "\"Crowe. Tobias. We're on the board together.\"" },
    { when: (s)=>!!s.flags["met_tobias"], say: "tobias", text: "\"We're on the board together.\"" },
    MET("tobias", "Tobias Crowe"),
    { say: "tobias", text: "\"Watching the bags.\" He does not get up. \"Rare lot leave them on the grass like nobody's ever been poor.\"" },
    { choice: [
      { text: "\"Watching them for whom?\"", steps: [
        ME("\"Watching them for whom?\""),
        { say: "tobias", text: "\"For them.\" A long look. \"Somebody should. Wasn't going to be them.\"" } ] },
      { text: "\"How did your first go?\"", steps: [
        ME("\"How did your first go?\""),
        { say: "tobias", text: "\"Beat a lad in a cowboy hat. He was looking at the ceiling half the game.\" A shrug. \"Felt like robbing a church.\"" } ] }
    ] },
    { time: 3 }
  ]
});

scene("pl1_opp_fiona", {
  steps: [
    { text: "In the deepest shade on the lawn a pale girl in black lace is standing perfectly still, which on a day this hot is a kind of performance." },
    { when: UN("fiona"), say: "fiona", alias: AL.fiona, text: "\"Fiona Blackwood. The board has chosen us for each other, Mr. Vance. I approve of the board.\"" },
    { when: (s)=>!!s.flags["met_fiona"], say: "fiona", text: "\"Mr. Vance. The board has chosen us for each other. I approve of the board.\"" },
    MET("fiona", "Fiona Blackwood"),
    { say: "fiona", text: "\"My first was a boy in a long coat. He thanked me for beating him.\" A pause, placed like a candle. \"I have never been thanked for a funeral before. I found I rather liked it.\"" },
    { choice: [
      { text: "\"That's Sammy. He'll follow you around now.\"", steps: [
        ME("\"That's Sammy. He'll follow you around now.\""),
        { say: "fiona", text: "\"Then he will need a better coat.\"" } ] },
      { text: "\"Is it hot, in all that lace?\"", steps: [
        ME("\"Is it hot, in all that lace?\""),
        { say: "fiona", text: "\"Unbearably.\" For one second her voice is entirely ordinary. Then the other one comes back. \"The dead do not complain.\"" } ] }
    ] },
    { time: 3 }
  ]
});

scene("pl1_opp_hedda", {
  steps: [
    { text: "A tiny girl with green hair and flowers behind both ears is going from person to person with a clipboard and a megaphone, and getting a signature from about one in five." },
    { when: UN("hedda"), say: "hedda", alias: AL.hedda, text: "\"Hedda Njord! We're paired! For the record, I'm not a loser. I'm a pre-winner.\"" },
    { when: (s)=>!!s.flags["met_hedda"], say: "hedda", text: "\"Vance! We're paired. For the record, I'm not a loser. I'm a pre-winner.\"" },
    MET("hedda", "Hedda Njord"),
    { say: "hedda", text: "\"Petition against shouting in domes.\" She holds out the clipboard. \"Specifically Nathan Whisper. He CELEBRATED. In a DOME.\"" },
    { choice: [
      { text: "Sign it.", steps: [
        { text: "You sign. Above your name there are two others, and one of them is hers." },
        { say: "hedda", text: "\"THANK you. Solidarity.\" Then, quieter: \"I'm still going to defend the forest against you. Nothing personal.\"" },
        AFF("hedda", 1, "Signed her petition"),
        { flag: "pl_hedda_signed" } ] },
      { text: "\"He's my roommate.\"", steps: [
        ME("\"He's my roommate.\""),
        { say: "hedda", text: "\"Then you have SUFFERED.\" She writes something down. \"Witness statement.\"" } ] }
    ] },
    { time: 3 }
  ]
});

scene("pl1_opp_trixie", {
  steps: [
    { text: "A gap-toothed girl in a yellow-and-black striped shirt is crouched over a patch of clover at the edge of the lawn, talking to it." },
    { when: UN("trixie"), say: "trixie", alias: AL.trixie, text: "\"Hi! Trixie! We're paired! Sorry in advance!\" To the clover: \"Not you.\"" },
    { when: (s)=>!!s.flags["met_trixie"], say: "trixie", text: "\"Hi! We're paired! Sorry in advance!\" To the clover: \"Not you.\"" },
    MET("trixie", "Trixie Hollis"),
    { say: "trixie", text: "\"Baylee beat me. His things fly. Bees fly TOO. It was very unfair, aerodynamically.\"" },
    { choice: [
      { text: "\"Who are you talking to?\"", steps: [
        ME("\"Who are you talking to?\""),
        { say: "trixie", text: "\"A bumblebee. She's very busy. I said I'd keep her company till she's done.\"" } ] },
      { text: "\"Good luck.\"", steps: [
        ME("\"Good luck.\""),
        { say: "trixie", text: "\"You too! Not too much, though.\" The gap-toothed grin." } ] }
    ] },
    { time: 3 }
  ]
});

scene("pl1_opp_sammy", {
  steps: [
    { text: "A slight boy in a long black coat, far too warm for the day, is standing in the exact patch of shade where somebody in black lace stood an hour ago, as if it might still be warm." },
    { when: UN("sammy"), say: "sammy", alias: AL.sammy, text: "\"Sammy Counts. We're paired.\" Low and slow. Then, in a quite different voice: \"I lost to Fiona Blackwood. In round ONE. She said 'how fitting'. At me.\"" },
    { when: (s)=>!!s.flags["met_sammy"], say: "sammy", text: "\"We're paired.\" Low and slow. Then, in a quite different voice: \"I lost to Fiona Blackwood. In round ONE. She said 'how fitting'. At me.\"" },
    MET("sammy", "Sammy Counts"),
    { choice: [
      { text: "\"Congratulations?\"", steps: [
        ME("\"Congratulations?\""),
        { say: "sammy", text: "\"THANK you. Nobody else gets it.\"" } ] },
      { text: "\"You know she's just a person, right?\"", steps: [
        ME("\"You know she's just a person, right?\""),
        { say: "sammy", text: "\"…Don't ruin it.\"" } ] }
    ] },
    { time: 3 }
  ]
});

// ── Pause 1: der Tower wartet ──
scene("pl1_ashton", {
  steps: [
    { text: "A tall boy with violet hair is walking a short line up and down the grass as if it were a drawing room, a rose in his lapel, squaring a deck that has been square for an hour." },
    { when: UN("ashton"), say: "ashton", alias: AL.ashton, text: "\"The Wildcard! Ashton Beaumont-Lyle. You'll know the name. If you don't, nobody does.\"" },
    { when: (s)=>!!s.flags["met_ashton"], say: "ashton", text: "\"Vance! Rescue me. I am between rounds, and between rounds is a very long corridor.\"" },
    MET("ashton", "Ashton Beaumont-Lyle"),
    { say: "ashton", text: "\"They call the Tower a pair at a time while your lot are out here, and I am, apparently, always the pair after next.\"" },
    { say: "ashton", text: "\"And in the first round the draw paired me with Miss Montclair.\" His eyes go, for less than a second, to a folding chair across the lawn. \"She won. Eleven turns. She was gracious about it, which was the worst part.\"" },
    REL("ashton", "jessica"),
    { choice: [
      { text: "\"The draw has a sense of humor.\"", steps: [
        ME("\"The draw has a sense of humor.\""),
        { say: "ashton", text: "\"The draw has a sense of theater. I respect it. I resent it, but I respect it.\"" } ] },
      { text: "\"Look at the cards, not the faces.\"", steps: [
        ME("\"Look at the cards, not the faces.\""),
        { say: "ashton", text: "\"Somebody wise said that.\" A slow, delighted smile. \"Clearly unbearable.\" Then, quieter: \"I looked at the face. Every turn. I knew I would.\"" },
        AFF("ashton", 1, "Gave him back his own advice") ] },
      { text: "Leave him walking his line." }
    ] },
    { time: 3 }
  ]
});

scene("pl1_jessica", {
  steps: [
    { text: "A girl with golden curls sits on a folding chair in the shade with a leather casket on her knee, watching the dome doors with the patience of somebody who was taught that watching is a skill." },
    { when: UN("jessica"), say: "jessica", alias: AL.jessica, text: "\"Mr. Vance. Jessica Montclair. Spectral Tower, Auxiliary track.\"" },
    MET("jessica", "Jessica Montclair"),
    { say: "jessica", text: "\"I am one and nothing. I beat Mr. Beaumont-Lyle in eleven turns, and he thanked me as if I had passed him the salt.\"" },
    { say: "jessica", text: "\"You will hear that I enjoyed it. I did not. Not very much.\"" },
    { choice: [
      { text: "\"How's the loudspeaker?\"", steps: [
        ME("\"How's the loudspeaker?\""),
        { say: "jessica", text: "\"Unrepentant.\"" },
        { text: "Inside a dome somebody plays a card, and the loudspeaker, in the voice of a very happy second-year, shouts: \"UN-BELIEVABLE!\"" },
        { say: "jessica", text: "\"You see.\"" } ] },
      { text: "\"Good luck in round two.\"", steps: [
        ME("\"Good luck in round two.\""),
        { say: "jessica", text: "\"Thank you. I shall try not to need it.\"" } ] }
    ] },
    { time: 2 }
  ]
});

// ── Pause 2 ──
scene("pl2_rana", {
  steps: [
    { when: (s)=>!!s.flags["pl2_rana_done"], jump: "again" },
    { text: "Rana is on the front bench of Dome 1 with her knees drawn up, watching the small girl with the dragon take a ten-year-old apart. She is biting her nails, steadily, down to the quick." },
    { think: "She didn't touch them once at our table. Not once." },
    NOTE("rana", "Bites her nails during other people's games, not her own."),
    { say: "rana", text: "\"Bell beat me.\" She does not take her eyes off the table. \"Round two. I had her. Turn seven, it was on the board, three different ways.\"" },
    { say: "rana", text: "\"My hand just stopped.\" A flat little pause. \"Like it does. Don't look at me like that.\"" },
    { choice: [
      { text: "Hold up your own hand. It is shaking.", steps: [
        { text: "You hold it out between you, palm down. It shakes, small and fine and ugly, the way it has shaken all day." },
        { text: "She looks at it. Really looks, the way she looked at the board." },
        { say: "rana", text: "\"…At least yours does it before.\" Very quietly. \"Mine waits till it matters.\"" },
        AFF("rana", 2, "Showed her his hands"),
        { flag: "pl_rana_hands" } ] },
      { text: "\"What stops it?\"", steps: [
        ME("\"What stops it?\""),
        { say: "rana", text: "\"If I knew that, I'd still have a blue collar.\"" },
        { text: "She goes back to her nails." } ] },
      { text: "Sit down beside her and watch the game.", steps: [
        { text: "You sit. On the table the girl with the dragon waits politely for the ten-year-old to finish a sentence, then takes something else away from him." },
        { say: "rana", text: "\"Watch the kid.\" Rana nods at her, barely. \"She doesn't stop. She says sorry, and she doesn't stop.\"" },
        AFF("rana", 1, "Watched without talking") ] }
    ] },
    { when: (s)=>!!s.flags["pl_locust_zeynep"] && !s.flags["pl_locust_back"], say: "rana", text: "\"Zeynep gave me my Locust back. Said you found it.\" She bites the side of her thumb. \"…Don't make it a thing.\"" },
    Object.assign(AFF("rana", 1, "Found her Locust"), { when: (s)=>!!s.flags["pl_locust_zeynep"] && !s.flags["pl_locust_back"] }),
    { when: (s)=>!!s.flags["pl_locust_zeynep"], flag: "pl_locust_back" },
    { text: "In the doorway, for exactly as long as it takes the girl at the table to win, there is a man in a black turtleneck, turning a ring on his right hand. Then there isn't." },
    { text: "Rana has gone very still." },
    { say: "rana", text: "\"Don't,\" she says, \"say his name in here.\"" },
    { flag: "pl2_rana_done" },
    { time: 5 },
    { end: true },
    { label: "again" },
    { text: "Rana is still on the front bench, still watching somebody else's game, still biting her nails." },
    { say: "rana", text: "\"Go and win something. One of us should.\"" },
    { time: 1 }
  ]
});

scene("pl2_nathan", {
  steps: [
    { when: (s)=>!!s.flags["pl2_nathan_done"], jump: "again" },
    { say: "nathan", text: "\"TWO AND OH! Me! Helical played my OWN CARDS against me, Rowan, my own guys, and I still won! I've never been so honored!\"" },
    { when: (s)=>s.vars["placement_r3"] === "nathan", say: "nathan", text: "\"And it's US! Roommate derby! Table one! I've told everybody! Baylee's going to sit in the middle of the bench so it's fair!\"" },
    { when: (s)=>s.vars["placement_r3"] === "nathan", think: "Of course it's Nathan." },
    { when: (s)=>s.vars["placement_r3"] === "baylee", say: "nathan", text: "\"And you've got BAYLEE! Ha! Good luck! He's a mountain! I've got Bell, which is also bad, but differently!\"" },
    { when: (s)=>W2(s) === 1, say: "nathan", text: "\"And you're one and one, which is the middle, which is FINE. Mama Odalys says the middle of the pot's where the flavor is!\"" },
    { when: (s)=>W2(s) === 0, say: "nathan", text: "\"And you're — okay, that's the bottom. But the bottom's the bit you bounce off! Physics!\"" },
    { choice: [
      { text: "\"Well played, Nathan. Really.\"", steps: [
        ME("\"Well played, Nathan. Really.\""),
        { say: "nathan", text: "\"…Yeah?\"" },
        { text: "For a second he isn't loud at all. Then he is again, all at once, as if he had caught himself standing somewhere without a coat." },
        { say: "nathan", text: "\"ANYWAY.\"" },
        AFF("nathan", 1, "Meant it") ] },
      { text: "\"Did you sign Hedda's petition?\"", steps: [
        ME("\"Did you sign Hedda's petition?\""),
        { say: "nathan", text: "\"I signed it TWICE. I think she's right. I AM too loud.\" A pause. \"…In a good way.\"" } ] }
    ] },
    { flag: "pl2_nathan_done" },
    { time: 3 },
    { end: true },
    { label: "again" },
    { say: "nathan", text: "\"Still two and oh! Don't jinx it! Don't LOOK at it!\"" },
    { time: 1 }
  ]
});

scene("pl2_baylee", {
  steps: [
    { text: "Baylee is sitting on the grass with his back against the curve of Dome 2, straw hat tipped forward, perfectly still." },
    { say: "baylee", text: "\"Hey.\"" },
    { say: "baylee", text: "\"Two and oh.\" A long pause. \"Didn't think.\"" },
    { when: (s)=>s.vars["placement_r3"] === "baylee", say: "baylee", text: "\"Us, then.\" A longer pause. \"…Good.\"" },
    { when: (s)=>s.vars["placement_r3"] === "nathan", say: "baylee", text: "\"Nathan says sit in the middle of the bench. So it's fair.\" He thinks about that for a while. \"I'll sit at the end.\"" },
    { when: (s)=>W2(s) < 2, say: "baylee", text: "\"Last one counts the same as the first.\" He says it as if he had read it somewhere, and agreed with it." },
    { choice: [
      { text: "Sit down next to him.", steps: [
        { text: "You sit. The dome is warm against your back. Neither of you says anything for a while, and it is the most restful conversation you have had all day." },
        AFF("baylee", 1, "Sat a while") ] },
      { text: "Leave him be." }
    ] },
    { time: 3 }
  ]
});

scene("pl2_tomi", {
  steps: [
    { text: "Tomi is still on his crate by the board. The binder has acquired a second binder." },
    { say: "tomi", text: "\"Oh and two, me. I'm a rounding error. But the BOOK, Wildcard. The book is having the day of its life.\"" },
    { choice: [
      { text: "\"Standings?\"", steps: [
        ME("\"Standings?\""),
        { say: "tomi", text: (s) => "\"Two and oh: " + TWO_OH(s) + (W2(s) === 2 ? ". And you, which nobody had at the start of the day except me, in pencil." : ".") + " Volkov beat me, by the way. He yawned on lethal.\"" },
        { say: "tomi", text: "\"Bell beat Marika on turn eight.\" Quieter. \"Marika had her on seven. Everybody saw it.\"" },
        { text: "He says it without any patter at all, and he does not write it down." } ] },
      { text: "\"Is Rana all right?\"", steps: [
        ME("\"Is Rana all right?\""),
        { say: "tomi", text: "\"Marika's never all right. She's just good.\" He closes the binder on his pencil. \"Don't tell her I said either.\"" } ] },
      { text: "Leave him to it." }
    ] },
    { time: 2 }
  ]
});

// Livvie zählt mit: was Runde 3 für Rowans Rang heißt (dieselben Zahlen wie PL_RANK in 14-14-day1-commons.js)
const PL_RANK_IF = (s, won) => ({ WWW: 108, WWL: 112, WLW: 116, LWW: 120, WLL: 126, LWL: 130, LLW: 134, LLL: 143 })[(R1W(s) ? "W" : "L") + (R2W(s) ? "W" : "L") + (won ? "W" : "L")];
scene("pl2_livvie", {
  steps: [
    { text: "On the back bench of Dome 2 a girl with a clipboard is keeping a column of figures for the whole of the Commons, in pencil, with the concentration of somebody balancing a till." },
    { when: UN("livvie"), say: "livvie", alias: AL.livvie, text: "\"Livvie. Thana. Bungalow three. Sorry, I'm in the middle of you.\"" },
    MET("livvie", "Livvie Thana"),
    { say: "livvie", text: "\"One and one, me. I've put it in pencil.\"" },
    { choice: [
      { text: "\"What does my column say?\"", steps: [
        ME("\"What does my column say?\""),
        { say: "livvie", text: (s) => "\"Win the last and you're about " + PL_RANK_IF(s, true) + ". Lose it and you're about " + PL_RANK_IF(s, false) + ".\" She turns the clipboard so you can see the arithmetic. \"Tiebreaks are your opponents' records. Lose late and it's cheaper.\"" },
        { say: "livvie", text: "\"Sorry. That was a lot of numbers to say to somebody's face.\"" },
        NOTE("livvie", "Kept a pencil column of every Commons result at the placements, and worked out your rank before Zeynep did.") ] },
      { text: "\"Why pencil?\"", steps: [
        ME("\"Why pencil?\""),
        { say: "livvie", text: "\"Because ink's for when it's paid.\" She does not look up. \"Nothing's paid till the stamp.\"" } ] }
    ] },
    { time: 3 }
  ]
});

scene("pl2_hedda", {
  steps: [
    { when: UN("hedda"), say: "hedda", alias: AL.hedda, text: "\"Hedda Njord. Petitions. Don't make the face, everybody makes the face.\"" },
    MET("hedda", "Hedda Njord"),
    { when: (s)=>s.vars["placement_r2"] === "hedda" && R2W(s), say: "hedda", text: "\"The forest regroups. I've regrouped. Look.\" A fresh clipboard. \"Abolition of round three. It's got one signature.\"" },
    { when: (s)=>s.vars["placement_r2"] === "hedda" && !R2W(s), say: "hedda", text: "\"We DEFENDED it.\" She is still pink with it. \"Thank you for being the forest's problem. Sincerely. I mean that.\"" },
    { when: (s)=>s.vars["placement_r2"] !== "hedda", say: "hedda", text: "\"Oh and two! Thana beat me. She apologized in a really reasonable voice, which is the WORST kind.\"" },
    { when: (s)=>s.vars["placement_r3"] === "hedda", say: "hedda", text: "\"And we're paired. Last round. I've named it the Pre-Winners' Final. It's on the petition.\"" },
    { choice: [
      { text: "Sign whatever she's holding.", when: (s)=>!s.flags["pl_hedda_signed2"], steps: [
        { text: "You sign. She reads your signature, upside down, very seriously, as if checking it against a list." },
        { say: "hedda", text: "\"Solidarity.\"" },
        AFF("hedda", 1, "Signed again"),
        { flag: "pl_hedda_signed2" } ] },
      { text: "\"What happens to the petitions?\"", steps: [
        ME("\"What happens to the petitions?\""),
        { say: "hedda", text: "\"I keep them.\" A pause. \"Somebody has to keep them. That's the part nobody signs up for.\"" } ] }
    ] },
    { time: 2 }
  ]
});

scene("pl2_sammy", {
  steps: [
    { text: "Sammy is standing by the results board in his long black coat, very straight, practicing looking ominous at it." },
    { when: UN("sammy"), say: "sammy", alias: AL.sammy, text: "\"Sammy Counts.\" Low and slow. \"Nobody knows my deck.\"" },
    MET("sammy", "Sammy Counts"),
    { when: (s)=>s.vars["placement_r2"] === "sammy" && R2W(s), say: "sammy", text: "\"Well played. Earlier.\" The low voice; then the ordinary one, soft and flat-voweled. \"No, really. I've been thinking about it.\"" },
    { when: (s)=>s.vars["placement_r2"] === "sammy" && !R2W(s), say: "sammy", text: "\"I won.\" Still astonished, in his ordinary voice. \"Against you. As foretold.\" He tries the low voice on it, and it doesn't fit." },
    { when: (s)=>s.vars["placement_r2"] !== "sammy", say: "sammy", text: "\"Ed Venture beat me. He was looking at the ceiling the WHOLE TIME. I have never felt so unsinister.\"" },
    { when: (s)=>s.vars["placement_r3"] === "sammy", say: "sammy", text: "\"And then there's you. Last round.\" He does a face. It is mostly eyebrows. \"I've been practicing.\"" },
    { say: "sammy", text: "\"Fiona says I stand too straight to be ominous.\" He says it as if it were the best thing anybody has said to him all year." },
    { time: 2 }
  ]
});

// Gegner der dritten Runde, die nicht ohnehin auf dem Vorplatz stehen
scene("pl2_opp_leona", {
  steps: [
    { text: "A girl you are almost sure you have seen before is sitting on the bench by the board with a satchel and a paperback. You could not describe her to anyone." },
    { when: UN("leona"), say: "leona", alias: AL.leona, text: "\"Leona. We're paired. You'll forget my face before the end of it. Everybody does; it's restful.\"" },
    { when: (s)=>!!s.flags["met_leona"], say: "leona", text: "\"We're paired. You'll forget my face before the end of it. Everybody does; it's restful.\"" },
    MET("leona", "Leona"),
    { say: "leona", text: "\"I'm reading one where the narrator did it.\" She holds up the paperback, cover inward. \"Knox's seventh rule says the detective mustn't commit the crime. It doesn't say a word about the narrator.\"" },
    { choice: [
      { text: "\"Is that fair?\"", steps: [
        ME("\"Is that fair?\""),
        { say: "leona", text: "\"Perfectly. Every clue's on the page. You just trusted the wrong person.\" Mild and even. \"That's how I play, too.\"" } ] },
      { text: "\"Don't tell me who it is.\"", steps: [
        ME("\"Don't tell me who it is.\""),
        { say: "leona", text: "\"I just did.\"" } ] }
    ] },
    { time: 2 }
  ]
});

scene("pl2_opp_dmitri", {
  steps: [
    { text: "A hollow-eyed boy under a blanket is lying full length on the bench in the shade with his eyes closed." },
    { when: UN("dmitri"), say: "dmitri", alias: AL.dmitri, text: "\"Dmitri.\" He does not open his eyes. \"We are paired. I am resting them for it. It is the only preparation I trust.\"" },
    { when: (s)=>!!s.flags["met_dmitri"], say: "dmitri", text: "\"We are paired.\" He does not open his eyes. \"I am resting them for it. It is the only preparation I trust.\"" },
    MET("dmitri", "Dmitri Volkov"),
    { say: "dmitri", text: "\"I beat Reyes. He apologized to his own binder.\" The faintest smile. \"I have been up since three. It helps more than you would think.\"" },
    { time: 2 }
  ]
});

scene("pl2_opp_maisie", {
  steps: [
    { text: "A freckled girl in overalls is kneeling by the door of Dome 2 with the cover off something electrical and her welding goggles pushed up into her hair." },
    { when: UN("maisie"), say: "maisie", alias: AL.maisie, text: "\"Maisie. We're paired, love. Pass us that.\" You pass her that." },
    { when: (s)=>!!s.flags["met_maisie"], say: "maisie", text: "\"We're paired, love. Pass us that.\" You pass her that." },
    MET("maisie", "Maisie Voltage"),
    { say: "maisie", text: "\"It's humming flat, this. I told 'em this morning. Nobody listens to the girl in overalls till the lights go.\"" },
    { say: "maisie", text: "\"Halvorsen sent me robots home. Bill came early.\" She screws the cover back on. \"Same as me dad's van.\"" },
    { time: 2 }
  ]
});

scene("pl2_opp_trixie", {
  steps: [
    { text: "Trixie is sitting cross-legged in the clover again, explaining something to it." },
    { when: UN("trixie"), say: "trixie", alias: AL.trixie, text: "\"Hi! Trixie! We're paired! Sorry in advance!\"" },
    { when: (s)=>!!s.flags["met_trixie"], say: "trixie", text: "\"We're paired! Sorry in advance! Again!\"" },
    MET("trixie", "Trixie Hollis"),
    { when: (s)=>s.vars["placement_r2"] === "hedda", say: "trixie", text: "\"I lost to Livvie. She apologized for every single turn, and then she won, and apologized for that.\"" },
    { when: (s)=>s.vars["placement_r2"] !== "hedda", say: "trixie", text: "\"I lost to Ed. He was looking at the ceiling. There's a bird. Did you know there's a bird?\"" },
    { time: 2 }
  ]
});

scene("pl2_gideon", {
  steps: [
    { text: "A boy in white gloves stands by the results board, reading the Commons column with the polite attention he might give a menu in a language he despised." },
    { when: UN("gideon"), say: "gideon", alias: AL.gideon, text: "\"Gideon Pryce. The Tower. You will have heard, or you will.\"" },
    MET("gideon", "Gideon Pryce"),
    { say: "gideon", text: "\"I was beaten by a fourteen-year-old who apologized.\" Soft, clipped. \"I have been beaten before. I had not been apologized to. It turns out to be the worse of the two.\"" },
    { say: "gideon", text: (s) => "\"You are " + ["nothing and two", "one and one", "two and nothing"][W2(s)] + ". Dome two, a repeating year in the first round. I read your line before my own; it seemed only fair, since you will read mine.\"" },
    { choice: [
      { text: "\"She means it, you know. The sorry.\"", steps: [
        ME("\"She means it, you know. The sorry.\""),
        { say: "gideon", text: "\"Yes.\" A pause, filed away somewhere. \"That is precisely the difficulty.\"" } ] },
      { text: "\"How's the Tower doing?\"", steps: [
        ME("\"How's the Tower doing?\""),
        { say: "gideon", text: "\"As the Tower does. Expensively.\"" } ] }
    ] },
    { time: 2 }
  ]
});

// ── Nach den Placements (bis zum Abendessen): der Tower ist fertig, ein paar bleiben noch ──
scene("pl3_georgie", {
  steps: [
    { text: "Georgie sits at the very edge of the grass with the dragon in her lap and her deck box shut, looking like somebody who has just been let out of somewhere." },
    { when: UN("georgie"), say: "georgie", alias: AL.georgie, text: "\"You're Rowan Vance. They read it out on the Quad. I'm Georgie.\" She goes pink. \"Santa. Georgie Santa.\"" },
    MET("georgie", "Georgie Santa"),
    { say: "georgie", text: "\"Three.\" Very quietly. \"I said sorry to all of them. Branden says that's cheating.\"" },
    { when: (s)=>!!s.flags["pl_georgie_bench"], say: "georgie", text: "\"You sat at the side. Thank you. I didn't look.\" A pause. \"Once. I looked once.\"" },
    { when: (s)=>!!s.flags["georgie_bench_promise"] && !s.flags["pl_georgie_bench"], say: "georgie", text: "\"You weren't on the bench.\" Not accusing; reporting it, the way she would report a ruling. \"It's all right. I counted the steps instead.\"" },
    { choice: [
      { text: "\"Three wins. You should be proud.\"", steps: [
        ME("\"Three wins. You should be proud.\""),
        { say: "georgie", text: "\"I'm —\" She tries the word, and puts it down again. \"…pleased. Proud is for after. Ms. Kirishima said.\"" } ] },
      { text: "\"How was the walking in?\"", steps: [
        ME("\"How was the walking in?\""),
        { say: "georgie", text: "\"Fourteen steps. Then a table.\" She almost smiles. \"It's always a table.\"" },
        AFF("georgie", 1, "Asked the right question") ] }
    ] },
    { time: 2 }
  ]
});

scene("pl3_branden", {
  steps: [
    { when: UN("branden"), say: "branden", alias: AL.branden, text: "\"I'm Branden Sunflower and I'm NOT TALKING ABOUT IT.\"" },
    MET("branden", "Branden Sunflower"),
    { say: "branden", text: "\"She said SORRY. Ten times now! And this one COUNTED!\"" },
    { say: "branden", text: "\"Two and one, though. Two and one's GOOD. For somebody ancient it'd be amazing.\"" },
    { when: (s)=>!!s.flags["pl_branden_after"], say: "branden", text: "\"And you said after. It's after.\"" },
    { choice: [
      { text: "\"Not today, Branden. Today's done.\"", steps: [
        ME("\"Not today, Branden. Today's done.\""),
        { say: "branden", text: "\"Ancient people.\" But he says it with a sigh, like a ten-year-old who has had a very long day, which is what he is." } ] },
      { text: "\"Next time she'll say sorry eleven times.\"", steps: [
        ME("\"Next time she'll say sorry eleven times.\""),
        { say: "branden", text: "\"NEXT TIME she'll say it to the FLOOR, because I'll be too far ahead to hear it.\"" } ] }
    ] },
    { time: 2 }
  ]
});

scene("pl3_ashton", {
  steps: [
    { when: UN("ashton"), say: "ashton", alias: AL.ashton, text: "\"Ashton Beaumont-Lyle. You'll know the name. If you don't, nobody does.\"" },
    MET("ashton", "Ashton Beaumont-Lyle"),
    { say: "ashton", text: "\"One and two, Vance. I lost the two best-dressed games on the island and won the dullest one.\"" },
    { say: "ashton", text: "\"The last one I looked at the cards the whole time.\" He considers his rose. \"It was very dull, and I loved it.\"" },
    { when: PL_PLACEMENT_WON(), say: "ashton", text: "\"And you won yours. Of course you did. I shall want it turn by turn, at supper time, with the hesitations left in.\"" },
    { when: PL_PLACEMENT_LOST(), say: "ashton", text: "\"And yours went against you. It will have been the room, not the cards. Rooms pass, Vance. I have lost in some excellent ones.\"" },
    { time: 2 }
  ]
});

scene("pl3_jessica", {
  steps: [
    { when: UN("jessica"), say: "jessica", alias: AL.jessica, text: "\"Mr. Vance. Jessica Montclair. You were read out on the Quad, and one does listen.\"" },
    MET("jessica", "Jessica Montclair"),
    { say: "jessica", text: "\"Two and one. Respectable, which is what I was sent here to be.\"" },
    { say: "jessica", text: "\"Mr. Beaumont-Lyle won his last by looking at his cards. I noticed. I shall not tell him I noticed.\"" },
    { say: "jessica", text: "\"Yours is done, and you are upright. I shall not ask the result on a lawn. Tell me when there is somewhere to sit.\"" },
    { time: 2 }
  ]
});

function PL_PLACEMENT_WON() { return (s) => !!s.flags["placement_won"]; }
function PL_PLACEMENT_LOST() { return (s) => !!s.flags["placement_lost"]; }
