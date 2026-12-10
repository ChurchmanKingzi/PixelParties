// Pixel Academy — Kampagne, Tag 1 (Überfahrt und Ankunft auf Caldera Key).
// Stand aus dem Artefakt „Academy Playtest“. Dieser Unterordner wird vom Story-Modus (app-campaign.jsx) NICHT geladen; spielbar ist die Academy als eigener Modus unter public/academy/ (Quelle: academy/, Einstieg app-academy.jsx).
// Beim Übertragen: helpers.story (= { world, scenes }) und helpers.data (Personen, Bezeichnungen; siehe data.json) muss der Lader bereitstellen;
// io.popup({ type: 'aff' | 'met' | 'deck', … }) ist optional (ohne es entfallen nur die Einblendungen).
// Der Runner muss Texte als Funktion erlauben (text: (s) => …, ausgewertet mit dem Spielstand) und beim card-Schritt die Seltenheit (rarity) beachten; s.deck = Rowans aktuelles Deck, s.owned = Sammlung je Seltenheit.
const STORY = helpers.story, DATA = helpers.data;
const { AFF, MET, DECK, NOTE, REL, PHOTO, DECKCOUNT, WORDS, ALPHA, CHAL, CHALLENGE, CHAL_ASK, CHAL_PORCH, CHAL_OPEN, LEARN, TELL, WITNESS, FEEL, KNOWS, HEARD, OPINION, BOND, BONDV, ROWAN_BED, ROWAN_BED_SPOT } = helpers;
// DIE CUP-WOCHE: PRACTICE NIGHT (Tag 16) UND INYAS WOCHE NACH DER LISTE (Tag 19–24). Spielgestalter 9.12.2026: längere Szenen
// brauchen Gameplay und Abwechslung (echte Duelle, Wahlen mit Gewicht, kleine Spielelemente). Bibel: Agenda 16 cp_open/cp_test/
// cp_book/cp_teach/cp_close (cup_practice_night), CAST.inya Arc inya_e2, likes „treated the same on Day 20 as on Day 18“.
//
//   PRACTICE NIGHT (cup_practice, Duel Terraces, Tag 16 ab 18:25, direkt NACH cup_signup aus 55h-freshman-cup.js; dort die einzige
//     Anmeldung, hier nur noch Zeyneps Erinnerung „Thursday at six“ für Unentschlossene):
//     · cp_test (19:00): ein echtes Testduell (Schlüssel cup_test, ohne Einsatz) gegen Inya, Baylee, Noor, Sunny oder Ashton nach Wahl;
//       Gideon spielt „by appointment“ (Absage, sein Termin ist Georgie). Danach eine Wahl, wem Rowan zusieht (Gideon gegen Georgie,
//       Ashtons Galerie, das Meer). Deck-Wissen über DECK(id).
//     · cp_book (20:00): Nathan nennt Rana fröhlich „Cup veteran“; sie geht mit dem Deck auf die oberste Terrasse. Tomis Buch mit
//       denselben Linien, Quoten und Variablen wie am Cup-Morgen (STORY.cup.ODDS aus 55h; vars.cup_bet, vars.cup_stake, höchstens
//       20 SC; Georgie hat keine Linie, unter sechzehn). Wer hier wettet, bekommt am Freitag keine zweite Wette (BOOK in 55h:
//       „book_old“). Dazu Tomis stehende, geerbte Linie: welche Erstsemester die Kapitänin als Erste aus der Nähe sieht (5 SC zu
//       zehn zu eins, vars.cup_cap_bet = rowan/nathan); ausgezahlt in cup_cap_pays, sobald Lilia Rowan rekrutiert hat (55e).
//     · cp_teach (20:30): zu Rana hinauf (Duell cup_test_rana mit Ziel: fünf Züge überstehen, sie fängt an; oder still dabeisitzen;
//       den Cup zu erwähnen kostet), oder am Tisch bleiben: der nächste Freund lehrt eine Sache (Inya ab Friend oder Route: Züge
//       zählen statt Leben; sonst Baylee: Hände flach). Gelesen in cup_r1/RANA (55h). vars.cp_rana, vars.cp_teach.
//     · cp_close (21:15): Zeynep packt, die Lampen gehen aus.
//   INYAS WOCHE (Bibel inya_e2; liest vars.cup_inya aus cup_roster und inya_told_rowan aus 55i):
//     · cupwk_row (Tag 21 vormittags in den Commons, sonst Tag 22 nachmittags): Gebäck „for Miss Kaboom“ auf ihrer Stufe, Hedda und
//       Tobias fühlen sich belogen, Nathan zählt ihre Ranked-Niederlagen. Rowans Haltung (vars.cupwk_row: defend/ask/agree/where);
//       Rana sagt, wo sie ist (inya_x_cove_week).
//     · cupwk_cove: Inya sitzt abends 18:00–20:40 an Tag 19–22 und 24 in der Driftwood Cove (Ort-Objekt; ihre übrigen Abendplätze
//       weichen solange). Beim ersten Besuch verbeugt sich der Tower-Junge aus dem Volleyball. Wer sie behandelt wie vorher (necken,
//       ein normales Duell mit Tischpreis, danach necken statt trösten), bekommt bis Tag 22 inya_e2_done (Rowan vorne im Notizbuch, in
//       Tinte); an Tag 24 nur noch cupwk_late_ok („Five days. I counted.“). Ehrfurcht, Fragen nach dem Großvater, ein Gefallen oder
//       „Felt like you needed it“ kosten −2 und schließen die Bucht (vars.cupwk_cove = fail); Trost ist knapp daneben (soft, sie
//       bleibt in der Bucht, man kann wiederkommen). Wer an der Tür nach der Einführung fragte (cup_inya = chuck), wird abgewiesen.
//       Gelesen: inya_e2_done in 55g (inya_gid_lunch) und 93-talk-g1 (P_INYA); vars.cupwk_cove = fail sperrt inya_gid_lunch.
//     · Inyas Tief auf der Tafel (STORY.ladder.form, Schnittstelle im Ladder-Modul): Tag 21–25 verliert sie im NPC-Lauf jeden Tag eine
//       Zeile an jemanden von unten (manchmal zwei; etwa sechs), bis Rowan sie in der Bucht gefunden hat; danach holt sie sich ihre Zeile
//       vom 21. in einem Aufstieg zurück. Nathan (cupwk_row) und P_INYA lesen die Tafel (STORY.cupWeek.inyaDip).
//     · inya_just_bell (Bibel q_inya_just_bell, Schritt 3 und 4; Tag 21–26, 19:45–21:45 in den Commons, frühestens am Tag nach der
//       Bucht): nach einem echten Spiel nach der Liste (Cup-Halbfinale, Ranked ab Tag 21 oder das Duell in der Bucht) holt Inya Rowan an
//       ihr kleines Feuer in der Bonfire Pit: Sie bat um die Commons, damit niemand sagen kann, der Name habe ihr das Bett gekauft.
//       Cute Bunny und Bunny Bombs (Common, von ihr), Inya +4, Flag inya_equal (gelesen in P_INYA und inya_gid_lunch, 55g).
// Akt 1: keine Vorzeichen auf Tag 26 oder den Visitor. Neue Fakten: data/knowledge/k70-cup-week.json, k71-inya-equal.json.
(function(world, scene){
const W = STORY.world, L = W.locations;
const V = (s) => s.vars || (s.vars = {});
const F = (k) => (s) => !!(s.flags || {})[k], NF = (k) => (s) => !(s.flags || {})[k];
const NOT = (f) => (s) => !f(s);
const AND = (...f) => (s) => f.every(g => g(s));
const OR = (...f) => (s) => f.some(g => g(s));
const HM = (t) => { const p = t.split(":"); return (+p[0]) * 60 + (+p[1]); };
const AL = { georgie: "Girl with the plush dragon", gideon: "Boy in white gloves", noor: "Girl with a rulebook", ashton: "Boy with a rose",
  mikoto: "Apologetic boy", tobias: "Boy with a broken nose", hedda: "Girl with a megaphone", tomi: "Boy in a yellow bandana",
  baylee: "Big quiet boy", sunny: "Girl with wet hair", rana: "Girl in a Rare scarf" };
const SAY = (id, text, o) => Object.assign({ say: id, text }, AL[id] ? { alias: AL[id] } : {}, o || {});
const ME = (t) => ({ say: "rowan", text: t });
const N = (t, o) => Object.assign({ text: t }, o || {});
const TH = (t, o) => Object.assign({ think: t }, o || {});
const OPT = (t, steps, o) => Object.assign({ text: t, steps: (t.charAt(0) === "\"" ? [ME(t)] : []).concat(steps || []) }, o || {});
const IF = (c, st) => Object.assign({}, st, { when: c });
const MT = (id) => (s) => !!(s.flags || {})["met_" + id];
const ROUTE = (id) => (s) => !!(STORY.romance && STORY.romance.route(s) === id);
const SET = (k, v) => ({ run: (s) => { V(s)[k] = v; } });
const IS = (k, v) => (s) => V(s)[k] === v;
const AT = (t) => ({ run: (s) => { s.minutes = Math.max(s.minutes, HM(t)); } });
const PLAYED = (id) => ({ run: (s) => { V(s)["duelw_day_" + id] = s.day; } });
const FREE_TODAY = (id) => (s) => V(s)["duelw_day_" + id] !== s.day;
const COINS = (n) => (s) => (s.coins || 0) >= n;
const ON_CAMPUS = (s) => { try { const P = STORY.places; let m = P.mapOf(s.location);
  if (!m && typeof CMAP !== "undefined" && CMAP && CMAP.placeOf) m = CMAP.placeOf(s.location); return !m || P.regionOfMap(m) === "academy"; } catch (e) { return true; } };
const IN_COMMONS = (s) => ((STORY.days && STORY.days.COMMONS) || ["commons_beach", "commons_room", "commons_kitchen", "commons_laundry", "commons_shore", "bonfire_pit"]).indexOf(s.location) >= 0;
const MINE = new Set(["cup_practice", "cup_cap_pays", "cupwk_row", "cupwk_row2", "inya_just_bell"]);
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
const REG = F("cup_registered");
const FREE = (s) => !(s.flags || {}).cup_registered && !(s.flags || {}).cup_declined;
const TOLD = F("inya_told_rowan");
const INYA_OK = (s) => { const f = s.flags || {}; return !!f.met_inya && !(f.inya_shut_out && !f.inya_forgave); };
const CLOSE_INYA = AND(INYA_OK, (s) => ROUTE("inya")(s) || BOND(s, "inya") >= 2);
// Quoten wie am Cup-Morgen (55h-freshman-cup.js, ODDS); Rückfall nur, falls 55h fehlt
const ODDS = () => (STORY.cup && STORY.cup.ODDS) || { own8: 2, own: 6, fiona8: 4, gideon: 2, inya: 4 };
const WORDS = (n) => ({ 5: "five", 10: "ten", 20: "twenty", 55: "fifty-five" })[n] || String(n);
const NUMS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
// Inyas Tief auf der Tafel (FORM unten): verlorene Ranked-Spiele seit der Liste (gestempelt oder im Morgenlauf), vor heute
const INYA_LOSSES = (s) => (V(s).lad_sw || []).filter(p => p.length >= 5 && p[4] === "inya" && p[2] >= 21 && p[2] < s.day).length;

// ═══════════════ Practice Night: Testduelle (cp_test) ═══════════════
// Ein Testspiel ohne Einsatz; pre/win/lose: Zeilen der Figur, table: Erzählsatz am Tisch
const TEST = (id, full, o) => [
  ...(o.pre || []),
  N(o.table),
  { duel: "cup_test", opponent: id, opponentName: full, mustWin: false, onWin: o.win || [], onLose: o.lose || [] },
  PLAYED(id),
  DECK(id),
  AFF(id, 1, "Tested with me at Practice Night"),
  SET("cp_test", id),
  { time: 25 }
];
const T_INYA = TEST("inya", "Inya Bell", {
  pre: [SAY("inya", "\"Practice Night. I play it like a final.\" She is already cutting. \"If that's a problem, go and play Sunny.\"")],
  table: "She plays it like a final. No chatter, no take-backs, the notebook shut under her elbow so it can't distract her.",
  win: [SAY("inya", "\"Rude.\" She looks at the board a second longer than she needs to. \"Good. Friday you'll do that again, and I'll be ready for it.\"")],
  lose: [SAY("inya", "\"Practice counts.\" She sweeps the bunnies back into the box. \"Anybody tells you it doesn't, they lost one.\"")]
});
const T_BAYLEE = TEST("baylee", "Baylee Halvorsen", {
  pre: [SAY("baylee", "\"Sorry.\" He has not done anything yet. \"In advance.\"")],
  table: "Every time Baylee makes a good play, he says sorry. He makes a lot of good plays. By turn six the boy at the next table is saying it for him.",
  win: [SAY("baylee", "\"Good game.\" A long pause. \"Sorry about turn four.\"")],
  lose: [SAY("baylee", "\"Sorry.\" He means the whole game.")]
});
const T_NOOR = TEST("noor", "Noor Al-Sayed", {
  pre: [SAY("noor", "\"I will announce every step. It is not for you. It is for me. On Friday I will do it in my head.\"")],
  table: "\"I am now entering my Action Phase,\" Noor tells the table, and the table, and you. She announces the Doom Clock every time it ticks. It is very hard not to start counting with her.",
  win: [SAY("noor", "\"You won on the step I did not announce.\" She writes it down. \"That is the lesson. Thank you.\"")],
  lose: [SAY("noor", "\"The Clock struck. That is all it ever does.\" She sounds almost sorry for you. \"It is a very honest deck.\"")]
});
const T_SUNNY = TEST("sunny", "Sunny Aldane", {
  pre: [SAY("sunny", "\"Practice? Mate, I'm still learning what half of these do.\" Huge grin. \"Let's find out together.\"")],
  table: "Sunny reads every card out loud the first time she plays it, laughs when it slides somewhere she didn't expect, and does not mind at all.",
  win: [SAY("sunny", "\"Ha! Good one, Wildcard. Show me that last bit again, slower.\"")],
  lose: [SAY("sunny", "\"Did I win? I won!\" She looks at the board. \"No idea how. Tell me so I can do it on Friday.\"")]
});
const T_ASHTON = TEST("ashton", "Ashton Beaumont-Lyle", {
  pre: [SAY("ashton", "\"Delighted. We have a gallery, so do try to lose elegantly.\" Three Tower girls have already turned their chairs round.")],
  table: "Ashton plays for the gallery: a flourish on every Spell, a pause before every Attack, the rose in his buttonhole adjusted between turns. The gallery claps the Spells.",
  win: [SAY("ashton", "\"Well played. Ruthless.\" He bows to the gallery on your behalf. \"They'll talk about that one. Mostly about me.\"")],
  lose: [SAY("ashton", "\"There.\" He lets the last card fall from a height. \"That's how you end a game. Practice the face.\"")]
});
const WATCH = { choice: [
  OPT("Watch Gideon's appointment.", [
    { show: "georgie" }, { show: "gideon" },
    N("At the quietest table on the Terraces the boy in white gloves is playing the girl with the plush dragon. The dragon has its own chair."),
    N("Georgie wins the first game in eleven turns without looking up. Gideon takes a small black notebook from his inside pocket and writes in it."),
    N("Georgie wins the second. He writes for longer. Nobody at the nearby tables is pretending not to watch."),
    DECK("gideon"), DECK("georgie"),
    LEARN("gideon_8", "gideon_x_by_appointment"),
    { exit: "georgie" }, { exit: "gideon" } ], { when: MT("gideon") }),
  OPT("Watch Ashton's table and its gallery.", [
    { show: "ashton" },
    N("Ashton's gallery has grown to five. He plays a Spell that pollutes the whole board and turns in his chair to receive the applause before it has finished resolving."),
    DECK("ashton"),
    { exit: "ashton" } ], { when: AND(MT("ashton"), NOT(IS("cp_test", "ashton"))) }),
  OPT("Lean on the rail and look at the sea for a minute.", [
    N("Past the last string of lamps the sea is dark and even. Behind you sixty people are shuffling at once, which sounds like rain."),
    TH("Friday's in three days. It doesn't feel like three.") ])
] };

// ═══════════════ Practice Night: Tomis Buch (cp_book) ═══════════════
const NUMW = { 2: "Two", 4: "Four", 6: "Six" };
const LINE = (k, say) => [SET("cup_bet", k), SAY("tomi", (s) => say.replace("#", NUMW[ODDS()[k]] || ODDS()[k]))];
const CAPLINE = [
  N("Tomi turns the binder over. On the back cover, in three different handwritings, one line has been written and crossed out and written again."),
  SAY("tomi", "\"And the standing line. I inherited it. A second-year had it off a third-year.\" He taps it. \"Which first-year the captain stops for first. Up close.\""),
  SAY("tomi", "\"Ten to one, five a ticket. Two years, no takers.\""),
  LEARN("tomi_x_captain_line"),
  { choice: [
    OPT("\"Five on me.\"", [SET("cup_cap_bet", "rowan"), { coins: -5 },
      SAY("tomi", "\"On yourself. At ten to one.\" He writes it under the crossings-out. \"First ticket in two years. I'm almost moved.\"")], { when: COINS(5) }),
    OPT("\"Five on Nathan.\"", [SET("cup_cap_bet", "nathan"), { coins: -5 },
      SAY("nathan", "\"ME? Rowan! That's the nicest thing anybody's ever — what are we betting on?\""),
      SAY("tomi", "\"Written.\" To you, not to Nathan: \"You're a good friend and a bad investor.\"")], { when: COINS(5) }),
    OPT("\"Not on that.\"", [SAY("tomi", "\"Nobody ever is.\" He turns the binder back over. \"That's what makes it a tradition.\"")])
  ] }
];
const TBOOK = [
  { show: "tomi" },
  N("At the top of the steps Tomi has the inside of his binder lid chalked with names. Nobody can play Friday yet, so tonight everybody wants to bet on it."),
  SAY("tomi", "\"Wildcard! The book's open on Friday. Public prices, paid at the end. One bet a customer, nothing over twenty.\""),
  { choice: [
    OPT("\"Me. Top eight.\"", LINE("own8", "\"# to one. A man who backs himself on a Tuesday. I like it. It's cheap to price.\""), { when: REG }),
    OPT("\"Me. The whole Cup.\"", LINE("own", "\"# to one, because it's Tuesday and I'm in a giving mood.\""), { when: REG }),
    OPT("\"Fiona Blackwood, top eight.\"", LINE("fiona8", "\"# to one.\" He squints at you. \"You've seen her play. Don't tell me. I'd only have to move the price.\""),
      { when: (s) => KNOWS(s, "fiona_4") }),
    OPT("\"Pryce, for the Cup.\"", LINE("gideon", "\"# to one. Safe as houses. He'd hate being called a house.\""), { when: MT("gideon") }),
    OPT("\"Inya, for the Cup.\"", LINE("inya", "\"Bell. # to one.\" He chalks it. \"Tidy player. Tidy goes a long way in a Swiss.\""), { when: MT("inya") }),
    OPT("\"What's Georgie's price?\"", [
      SAY("tomi", "\"Under sixteen. No line.\" The patter stops dead. \"The Charter says no stakes on a minor. My book says it louder.\""),
      LEARN("tomi_x_no_minors"),
      AFF("tomi", 1, "Asked, and took the answer") ]),
    OPT("\"Not tonight, Tomi.\"", [SAY("tomi", "\"Friday morning, then. Prices only go one way, Wildcard, and it isn't down.\"")])
  ] },
  IF((s) => !!V(s).cup_bet, { choice: [
    OPT("Five Smug Coins.", [SET("cup_stake", 5), { coins: -5 }], { when: COINS(5) }),
    OPT("Ten Smug Coins.", [SET("cup_stake", 10), { coins: -10 }], { when: COINS(10) }),
    OPT("Twenty Smug Coins.", [SET("cup_stake", 20), { coins: -20 }], { when: COINS(20) }),
    OPT("\"On second thought, no.\"", [SET("cup_bet", null), SAY("tomi", "\"Cold feet are free. Everything else costs.\"")])
  ] }),
  IF((s) => !!V(s).cup_stake, SAY("tomi", (s) => "\"" + WORDS(V(s).cup_stake).charAt(0).toUpperCase() + WORDS(V(s).cup_stake).slice(1) + " in, written down, both sides. That's your one bet. Friday I'll only wave.\"")),
  IF((s) => !!V(s).cup_stake, LEARN("tomi_x_honest_book")),
  ...CAPLINE
];

// ═══════════════ Practice Night (Tag 16) ═══════════════
scene("cup_practice", { steps: [
  // cp_open
  N("The lamps are lit all the way up the Terraces. Every table is claimed, by dorm at first: the Commons on the bottom tier, Rare Hall in the middle, the Tower at the top, where the breeze is."),
  N("Then people start swapping chairs, and by seven nobody is sitting with their own dorm any more."),
  { choice: [
    OPT("Stay for Practice Night.", []),
    OPT("Head off. You've seen enough decks for one week.", [
      IF(FREE, SAY("zeynep", "\"Thursday at six, Vance.\" She does not look up from her stamp. \"I mention it because I mention it to everybody.\"")),
      { time: 3 },
      { end: true } ])
  ] },
  // cp_test
  AT("19:00"),
  N("Seven o'clock. Zeynep rings a little brass bell nobody knew she had."),
  SAY("zeynep", "\"Practice Night. Nothing tonight goes in my ledger. No slips, no ladder, no prizes. Play whoever will have you.\""),
  { label: "pick" },
  { choice: [
    OPT("Find Inya.", [{ show: "inya" }, ...T_INYA, { exit: "inya" }], { when: AND(INYA_OK, FREE_TODAY("inya")) }),
    OPT("Sit down across from Baylee.", [{ show: "baylee" }, ...T_BAYLEE, { exit: "baylee" }], { when: AND(MT("baylee"), FREE_TODAY("baylee")) }),
    OPT("Ask Noor for a game.", [{ show: "noor" }, ...T_NOOR, { exit: "noor" }], { when: AND(MT("noor"), FREE_TODAY("noor")) }),
    OPT("Wave Sunny over.", [{ show: "sunny" }, ...T_SUNNY, { exit: "sunny" }], { when: AND(MT("sunny"), FREE_TODAY("sunny")) }),
    OPT("Take the empty chair at Ashton's table.", [{ show: "ashton" }, ...T_ASHTON, { exit: "ashton" }], { when: AND(MT("ashton"), FREE_TODAY("ashton")) }),
    OPT("Ask Gideon for a game.", [
      { show: "gideon" },
      SAY("gideon", "\"Mr. Vance. How kind.\" He does not stand. \"I'm afraid I play by appointment, and my appointment has already arrived.\""),
      N("He inclines his head toward the quietest table on the Terraces, where a girl of fourteen has set a plush dragon on the chair beside her and is shuffling with great seriousness."),
      LEARN("gideon_x_by_appointment"),
      SET("cp_gid", 1),
      { exit: "gideon" } ], { goto: "pick", when: AND(MT("gideon"), NOT(IS("cp_gid", 1))) }),
    OPT("Don't play. Walk the tables and watch.", [SET("cp_test", "watch")])
  ] },
  N("Up and down the steps, people are standing up and swapping tables. Somebody's cards blow off the rail and six people catch them."),
  WATCH,
  // cp_book
  AT("20:00"),
  { show: "nathan" }, { show: "rana" },
  N("Eight o'clock. Nathan comes bounding down the steps and stops dead at Rana's table, where she is shuffling alone."),
  SAY("nathan", "\"RANA! You've done this before! You're a Cup VETERAN!\" Pure delight. \"Second Cup! What's it LIKE?\""),
  N("Every table in earshot goes quiet. Rana stops shuffling."),
  SAY("rana", "\"Say it again.\""),
  SAY("nathan", "\"…Second. Cup?\""),
  N("Rana picks up her deck box, her cards and her scarf, and walks up past every tier to the empty top terrace without another word."),
  { exit: "rana" },
  SAY("nathan", "\"Was that a no? That felt like a no.\""),
  LEARN("rana_x_second_cup_snap"),
  { choice: [
    OPT("\"Nathan. Not that. Never that.\"", [SET("cp_nathan", "nudge"),
      SAY("nathan", "\"Oh.\" The penny drops all the way down. \"OH. Oh no. I'm going to write her an apology. A long one. With headings.\""),
      AFF("nathan", 1, "Told me straight, without making me feel stupid")]),
    OPT("Let it go. He'll work it out.", [SET("cp_nathan", "let"),
      N("He doesn't. He goes to find Tomi instead, still slightly puzzled, already happy again.")])
  ] },
  ...TBOOK,
  { exit: "tomi" }, { exit: "nathan" },
  { time: 8 },
  // cp_teach
  AT("20:30"),
  N("Half past eight. The crowd thins. The people who are left are the people who came to get better, and the tables get quiet."),
  { choice: [
    OPT("Go up to the top terrace.", [], { goto: "rana", when: MT("rana") }),
    OPT("Stay at your table.", [], { goto: "teach", when: OR(CLOSE_INYA, MT("baylee")) }),
    OPT("Call it a night.", [], { goto: "close" })
  ] },
  { label: "rana" },
  { show: "rana" },
  N("The top terrace is one lamp and one table. Rana is playing both sides of a game against herself, very fast, her back to the wall."),
  SAY("rana", "\"No.\" She doesn't look up. \"Whatever you came to say. No.\""),
  { choice: [
    OPT("\"I didn't come to say anything. Play the other side?\"", [SET("cp_rana", "duel")], { goto: "rduel" }),
    OPT("Sit at the end of the bench. Say nothing.", [SET("cp_rana", "sit"),
      N("You sit. She plays on, both sides, for a long time. Without looking she slides a packet of crackers along the bench until it bumps your hand."),
      SAY("rana", "\"Turn four.\" To the board, not to you. \"The whole swarm, turn four. Nobody plays it that early.\" She stops. \"Whatever.\""),
      DECK("rana"),
      AFF("rana", 1, "Sat there and didn't mention it")], { goto: "rend" }),
    OPT("\"Don't listen to Nathan. You'll smash it this time.\"", [SET("cp_rana", "cup"),
      SAY("rana", "\"This time.\" She scoops the cards together. \"Great. Thanks.\" She goes down the far stairs, two at a time."),
      { exit: "rana" },
      AFF("rana", -1, "Brought up the Cup anyway")], { goto: "close" })
  ] },
  { label: "rduel" },
  SAY("rana", "\"Fine. You're the board that has to hold.\" She deals you in. \"I go first. You've got five turns. Still standing when your sixth would start, my swarm's a turn slow.\""),
  SAY("rana", "\"Then I fix it. That's the whole game.\""),
  { duel: "cup_test_rana", opponent: "rana", opponentName: "Rana Marika", mustWin: false, goal: { survive: 5, foe: { first: true } },
    onWin: [SET("cp_rd", "held")], onLose: [SET("cp_rd", "broke")] },
  PLAYED("rana"),
  { time: 25 },
  IF(IS("cp_rd", "held"), SAY("rana", "\"A turn slow.\" She lays the Cybugs out in rows and moves one card. \"Locust under the Ants, not on top. Then it goes off on four, and you don't stand up on five.\"")),
  IF(IS("cp_rd", "held"), SAY("rana", "\"It's not that interesting.\" She is already reshuffling.")),
  IF(IS("cp_rd", "broke"), N("On her fifth turn the swarm goes off. Her hand goes to the last card and puts it down: no hover, no pause, nothing. It is the cleanest finish you have seen all night.")),
  IF(IS("cp_rd", "broke"), SAY("rana", "\"There.\" Quiet. \"That's how it goes when it doesn't count.\"")),
  IF(IS("cp_rd", "broke"), LEARN("rana_x_finishes_alone")),
  DECK("rana"),
  AFF("rana", 1, "Played the other side and didn't talk"),
  { label: "rend" },
  N("When you go down, she is still up there, the one lamp and the one table, playing both sides."),
  { exit: "rana" },
  { jump: "close" },
  { label: "teach" },
  { when: CLOSE_INYA, jump: "t_inya" },
  { show: "baylee" },
  N("Baylee sits down across from you without asking, the way he does everything, and puts both his hands on the table. Flat."),
  SAY("baylee", "\"Hands.\" He looks at yours. They are turning a card over and over. \"Flat. Between turns.\""),
  N("You put them flat. He nods, once, as if something has been settled, and says nothing else for ten minutes. On Friday's tables, you realize, half the room will be reading hands."),
  LEARN("baylee_x_hands_flat"),
  AFF("baylee", 1, "Listened to the one thing I said"),
  SET("cp_teach", "baylee"),
  { exit: "baylee" },
  { jump: "close" },
  { label: "t_inya" },
  { show: "inya" },
  N("Inya drops into the chair opposite with a pencil behind her ear and her notebook open to a page of tiny sums."),
  SAY("inya", "\"Friday, everybody counts life. Twenty, fourteen, six. It's a story.\" She taps the sums. \"Count turns. How many they've got before your thing goes off. That's a number.\""),
  SAY("inya", "\"Stories lose. Numbers don't.\" She shuts the notebook. \"Don't tell anybody. I'm playing half of them.\""),
  LEARN("inya_x_count_turns"),
  AFF("inya", 1, "Let me teach him something"),
  SET("cp_teach", "inya"),
  { exit: "inya" },
  // cp_close
  { label: "close" },
  AT("21:15"),
  { show: "zeynep" },
  N("At a quarter past nine Zeynep packs her ladder stamp into its box, and the lamps go out string by string, from the top terrace down."),
  IF(FREE, SAY("zeynep", "\"Thursday at six, Vance. Then the roster goes up on the arena doors on Friday morning, and the list is the list.\"")),
  IF(REG, SAY("zeynep", "\"Friday, Vance. The roster goes up on the arena doors in the morning. Eat breakfast.\"")),
  IF(F("cup_declined"), SAY("zeynep", "\"Goodnight, Vance.\" A small pause. \"You will still want to watch on Friday. Everyone does.\"")),
  N("People walk home down the steps in twos and threes, comparing what they saw."),
  { exit: "zeynep" },
  { time: 10 }
] });

// ═══════════════ Tomis stehende Linie zahlt aus (nach der Rekrutierung, 55e) ═══════════════
scene("cup_cap_pays", { steps: [
  { show: "tomi" },
  N("Tomi finds you with the binder already open at the back cover, where one line is no longer crossed out."),
  IF(IS("cup_cap_bet", "rowan"), SAY("tomi", "\"The standing line. Two years, no takers, and then one ticket, and it's on you, and she stops for you.\" He counts the coins out. \"Fifty-five.\"")),
  IF(IS("cup_cap_bet", "rowan"), { coins: 55 }),
  IF(IS("cup_cap_bet", "rowan"), SAY("tomi", "\"I'd like it noted I'm paying out on a line I inherited. That's the worst kind of loss. It's not even mine.\"")),
  IF(IS("cup_cap_bet", "nathan"), SAY("tomi", "\"The standing line. Your ticket was on Nathan.\" He shows you the back cover. \"First one she stopped for was you. You backed the wrong first-year.\"")),
  IF(IS("cup_cap_bet", "nathan"), SAY("tomi", "\"Nathan's taken it very well. He's asked to buy the binder.\"")),
  SET("cup_cap_paid", true),
  LEARN("tomi_x_honest_book"),
  { exit: "tomi" },
  { time: 3 }
] });

// ═══════════════ Die Reihe am Sonntag: wer sich belogen fühlt (Tag 21/22) ═══════════════
scene("cupwk_row", { steps: [
  N("Two Rare Hall girls come down the boardwalk carrying a white pastry box between them, very carefully, like something holy. They stop at the steps of bungalow 3."),
  N("One of them knocks. Nobody answers. They put the box down on the top step. On the lid, in curly pen: FOR MISS KABOOM. Then they go back up the boardwalk, whispering."),
  LEARN("inya_x_bowed_to"),
  { show: "hedda" }, { show: "tobias" }, { show: "nathan" },
  N("Three porches along, Hedda watches them go with her arms folded and her megaphone on the rail, untouched, which is worse."),
  SAY("hedda", "\"She said 'Inya Bell, bungalow three' to my FACE. On the FIRST day.\""),
  SAY("hedda", "\"I put it on the Commons team sheet. In INK.\""),
  SAY("tobias", "\"Name's on every box of them cards.\" He hasn't looked up from his boots. \"Mine never got on nothing but a list at the docks.\""),
  SAY("nathan", (s) => { const n = INYA_LOSSES(s);
    return n === 0 ? "\"And she hasn't been up the Terraces ONCE since the list went up. Not once! She LIVES up there.\""
      : n === 1 ? "\"And she lost a ranked game yesterday. INYA. I read it off the board twice. I thought the board was broken.\""
      : "\"And she's lost " + NUMS[Math.min(n, 10)].toUpperCase() + " ranked games since the list went up. I read the board every MORNING.\""; }),
  { choice: [
    OPT("\"She never lied. She just didn't put it on her jacket.\"", [SET("cupwk_row", "defend"),
      SAY("hedda", "\"That's a DISTINCTION.\" She thinks about it, visibly, and hates it. \"It's a real one. I hate that it's real.\""),
      SAY("tobias", "\"Ain't the same as lying. Fair.\""),
      AFF("tobias", 1, "Said it straight"), AFF("hedda", 1, "Gave me a distinction I couldn't argue with")]),
    OPT("\"Would you have sat next to her on day one, if you'd known?\"", [SET("cupwk_row", "ask"),
      SAY("tobias", "\"Ain't a fair question, Vance.\" A pause. \"Fair answer's no.\""),
      N("Hedda opens her mouth, and then the volume drops away."),
      SAY("hedda", "\"I'd have sat further away. On principle.\" Very quiet. \"And I'd have been wrong.\""),
      AFF("tobias", 1, "Asked the right question")]),
    OPT("\"She could have said something.\"", [SET("cupwk_row", "agree"),
      SAY("hedda", "\"THANK you.\""),
      SAY("tobias", "\"Could've, yeah. Never did.\"")]),
    OPT("\"Where is she?\"", [SET("cupwk_row", "where")])
  ] },
  WITNESS(["hedda", "tobias", "nathan", "rowan"], "hedda_x_felt_lied_to", "tobias_x_felt_lied_to"),
  { when: NOT(MT("rana")), jump: "end" },
  { show: "rana" },
  N("The door of bungalow 3 opens. Rana steps over the pastry box without looking at it."),
  IF(F("inya_e2_done"), SAY("rana", "\"Bell came back last night with sand in the radio.\" To you, nobody else. \"Whatever you did. Don't tell me.\"")),
  IF(NF("inya_e2_done"), SAY("rana", "\"Driftwood Cove.\" To you, nobody else. \"Evenings. She took the radio. Livvie's batteries.\"")),
  IF(AND(NF("inya_e2_done"), IS("cup_rana", "coach")), SAY("rana", "\"Don't coach her.\" A flat look. \"You know how that goes.\"")),
  IF(NF("inya_e2_done"), LEARN("inya_x_cove_week")),
  SAY("rana", "\"And if anybody knocks with pastries again, I'm eating them.\""),
  { exit: "rana" },
  { label: "end" },
  { exit: "hedda" }, { exit: "tobias" }, { exit: "nathan" },
  { time: 8 }
] });

// ═══════════════ Driftwood Cove: Inya versteckt sich (Tag 19–24, abends) ═══════════════
const VB_WON = F("beach_vb_won"), VB_LOST = F("beach_vb_lost");
const CAN_PLAY = AND((s) => V(s).duelw_day_inya !== s.day, (s) => V(s).duelw_no_inya !== s.day);
const PLAY_OPTS = [
  OPT("\"Deal me in. Whatever the usual is.\"", [], { goto: "play", when: AND(CAN_PLAY, NF("inya_rematch_promised")) }),
  OPT("\"You still owe me our game.\"", [], { goto: "play", when: AND(CAN_PLAY, F("inya_rematch_promised")) })
];
const TEASE = OPT("\"Bell. That's my rock.\"", [SET("cupwk_c", "tease"),
  SAY("inya", "\"It's a big beach. Find your own rock.\" She moves over anyway, exactly enough.")], { goto: "tease" });
scene("cupwk_cove", { steps: [
  { show: "inya" },
  { when: IS("cupwk_cove", "fail"), jump: "cold_again" },
  { when: F("cupwk_cove_seen"), jump: "again" },
  N("Driftwood Cove after supper. The tide is out and the rocks are still warm. On the big flat one at the far end sits Inya, hood up, notebook on her knee."),
  N("Beside her a little radio is reading out the weather for places nobody here will ever go."),
  IF(VB_WON, N("A Tower boy in a silk shirt is picking his way across the sand toward her. You know him: on Beach Day he carried her drink, and hated it.")),
  IF(VB_LOST, N("A Tower boy in a silk shirt is picking his way across the sand toward her. You know him: on Beach Day she carried his lemonade.")),
  IF(AND(NOT(VB_WON), NOT(VB_LOST)), N("A Tower boy in a silk shirt is picking his way across the sand toward her, as if the sand had been put there to inconvenience him.")),
  N("He stops at the foot of her rock and bows, properly, from the waist. \"Evening, Miss Kaboom. If you ever need anything carried. Anything at all.\""),
  SAY("inya", "\"No.\""),
  N("He waits, in case there is more. There isn't. He goes back across the sand a little faster than he came."),
  LEARN("inya_x_bowed_to"),
  { flag: "cupwk_cove_seen" },
  { when: IS("cup_inya", "chuck"), jump: "cold" },
  SAY("inya", "\"Vance.\" She doesn't look round. \"If you bow, the radio goes in the sea. They're Livvie's batteries. It still goes in.\""),
  IF(IS("cup_inya", "same"), SAY("inya", "\"Friday you said shift. Everybody else has said Miss since.\"")),
  IF(IS("cup_inya", "quiet"), SAY("inya", "\"You stood in my light on Friday. That was all right.\"")),
  IF(IS("cup_inya", "shield"), SAY("inya", "\"Come to do my room for me again?\" Cool. \"There's lots of it. It's a whole beach.\"")),
  IF(IS("cup_inya", "claim"), SAY("inya", "\"Come to tell the cove you knew first?\" Cool. \"It's not interested.\"")),
  IF(IS("cup_inya", "ask"), SAY("inya", "\"If it's a question, the answer's yes, and I'm not talking about it.\"")),
  IF(TOLD, SAY("inya", "\"I told you on Thursday so this bit would be easier.\" A beat. \"It isn't.\"")),
  IF(IS("cupwk_row", "agree"), SAY("inya", "\"Heard you on the row. 'She could have said something.'\" Flat. \"Could've. Didn't. Still don't want to.\"")),
  IF(IS("cupwk_row", "agree"), AFF("inya", -1, "Agreed with the row")),
  IF(IS("cupwk_row", "defend"), SAY("inya", "\"Hedda says you said I didn't put it on my jacket.\" She writes something. \"That's going somewhere. I haven't decided where.\"")),
  N("The notebook is open at the back. Three new lines since Friday, one under the other, in a smaller hand than usual."),
  { jump: "main" },
  { label: "again" },
  SAY("inya", "\"You again.\" She doesn't move the radio. \"Sit or don't. I'm not saving it.\""),
  { label: "main" },
  { choice: [
    TEASE,
    ...PLAY_OPTS,
    OPT("Sit down on the rock beside her. Say nothing.", [
      N("You sit. The radio says it will be fair later, for somewhere in the north. After a while her shoulder stops being stiff."),
      AFF("inya", 1, "Sat down and didn't say anything")], { goto: "second" }),
    OPT("\"Are you okay?\"", [
      SAY("inya", "\"Everybody's asked me that. Everybody's been very kind.\" She shuts the notebook. \"I hate it.\""),
      AFF("inya", -1, "Asked if I was okay, like everybody")], { goto: "second" }),
    OPT("\"What's he like? Your grandfather.\"", [
      AFF("inya", -2, "Asked about him")], { goto: "fail" })
  ] },
  { label: "second" },
  { choice: [
    TEASE,
    ...PLAY_OPTS,
    OPT("\"I didn't know I'd been playing royalty.\"", [AFF("inya", -2, "Called me royalty")], { goto: "fail" }),
    OPT("\"Think he'd look at a card I designed?\"", [AFF("inya", -2, "Wanted something from him")], { goto: "fail" })
  ] },
  { label: "tease" },
  SAY("inya", "\"Since you're on it.\" The deck box comes out of her hood pocket. \"Deal or go.\""),
  { choice: [
    OPT("\"Deal.\"", [], { goto: "play", when: CAN_PLAY }),
    OPT("\"Not tonight. I'm just sitting on my rock.\"", [
      SAY("inya", "\"Your rock.\" Something that is nearly a laugh. \"Sit badly on it, then.\""),
      AFF("inya", 1, "Sat on my rock like it was his")], { goto: "ok" })
  ] },
  { label: "play" },
  SAY("inya", "\"Usual rules. Mine.\" She clears the notebook off the rock. \"If you're nice to me, I'll know, and the radio goes in the sea.\""),
  ...DP_ASK("inya", "cupwk_inya", [], {}),
  { when: (s) => V(s).dp_back === 1, jump: "back" },
  N("You play on the flat of the rock with the radio between you. She plays fast and big, everything in early, the way she never plays, as if somebody behind her were saying her name."),
  { duel: "cupwk_inya", opponent: "inya", opponentName: "Inya Bell", mustWin: false,
    onWin: [SET("cupwk_d", "won"), ...DP_PAY("inya", true)],
    onLose: [SET("cupwk_d", "lost"), ...DP_PAY("inya", false)] },
  PLAYED("inya"),
  { time: 30 },
  { when: IS("cupwk_d", "lost"), jump: "lost" },
  N("She sees it a turn before you do: the bunnies spent on a turn that wasn't there, nothing left behind them. She looks at the rock for a long moment."),
  { choice: [
    OPT("\"Again.\"", [
      SAY("inya", "\"Rude.\" Her head comes up. \"Again. Properly this time. I was playing like an idiot.\""),
      AFF("inya", 2, "Beat me and said again")], { goto: "ok" }),
    OPT("\"You'll get them back. You're just off this week.\"", [
      SAY("inya", "\"Almost.\" She gathers the cards. \"That was almost the right thing, Vance.\""),
      AFF("inya", 1, "Meant well")], { goto: "soft" })
  ] },
  { label: "lost" },
  N("Her last bunny comes through on turn seven. She wins it the way she has lost all week, too big and too early, and this time it lands."),
  { choice: [
    OPT("\"You got lucky on turn five.\"", [
      SAY("inya", "\"I did not.\" A pause. \"I did. Turn five was luck.\" She is already shuffling. \"Rematch.\""),
      AFF("inya", 2, "Said turn five was luck")], { goto: "ok" }),
    OPT("\"Felt like you needed it.\"", [
      SAY("inya", "\"…What?\" Very still. \"You let me?\""),
      AFF("inya", -2, "Made it sound like he let me win")], { goto: "fail" })
  ] },
  { label: "back" },
  { run: (s) => { delete V(s).dp_back; } },
  SAY("inya", "\"So you're scared of me now too.\" She puts the deck away. \"Great. That's everybody.\""),
  { jump: "soft" },
  // Erfolg: bis Tag 22 inya_e2_done, an Tag 24 nur noch cupwk_late_ok
  { label: "ok" },
  { when: (s) => s.day > 22, jump: "late" },
  N("She opens the notebook, at the front this time, and writes one line, and tilts it so you can see. Your name. Everything else in the front is pencil. Yours is in ink."),
  SAY("inya", "\"Don't make it a thing. Ink's what I had.\" There are two pencils behind her ears."),
  LEARN("inya_x_front_rowan"),
  { flag: "inya_e2_done" },
  FEEL("inya", "rowan", 2, "The same on my rock as at the door"),
  NOTE("inya", "Hid at Driftwood Cove after the Cup roster. Rowan came and treated her exactly as before; she wrote him in the front of her notebook, in ink."),
  IF(ROUTE("inya"), N("For the length of one weather report she leans her head on your shoulder. Then she sits up as if it never happened.")),
  SAY("inya", "\"Breakfast at Mama's tomorrow. I'm going back to the steps tonight.\" She tucks the radio under her arm."),
  N("Inya goes up the beach steps ahead of you, two at a time, the radio still talking about the weather."),
  { exit: "inya" },
  { jump: "done" },
  { label: "late" },
  SAY("inya", "\"Five days.\" She doesn't say what she means by it. \"I counted. Doesn't matter. You came.\""),
  { flag: "cupwk_late_ok" },
  NOTE("inya", "Hid at Driftwood Cove the week after the Cup roster. Rowan came on the fifth evening and treated her the same as ever."),
  N("Inya goes up the beach steps ahead of you with the radio under her arm."),
  { exit: "inya" },
  { jump: "done" },
  { label: "soft" },
  SET("cupwk_cove", "soft"),
  SAY("inya", "\"Go on, Vance. I'm fine. I'm writing.\" She opens the notebook at the back."),
  { jump: "done" },
  { label: "fail" },
  SET("cupwk_cove", "fail"),
  N("Inya turns back to the sea. The radio goes on reading the weather."),
  SAY("inya", "\"Go away, Vance.\" Quite polite. \"Nicely.\""),
  NOTE("inya", "Hid at Driftwood Cove after the Cup roster. When Rowan found her, he treated her like the name on the door."),
  { jump: "done" },
  { label: "cold" },
  SAY("inya", "\"No.\" Before you have reached the rock. \"Not you. You asked for him in the first minute.\""),
  { choice: [
    OPT("\"That was a rotten thing to ask. I'm sorry.\"", [SET("cupwk_sorry", 1),
      SAY("inya", "\"Noted.\" She writes something at the back. \"Still no.\""),
      AFF("inya", 1, "Apologized for asking")]),
    OPT("Leave her to the radio.", [])
  ] },
  SET("cupwk_cove", "fail"), SET("cupwk_again_done", true),
  { jump: "done" },
  { label: "cold_again" },
  SAY("inya", "\"Not tonight, Vance.\""),
  { choice: [
    OPT("\"I was out of line. I'm sorry.\"", [SET("cupwk_sorry", 1),
      SAY("inya", "\"You were.\" She turns up the radio a notch. \"Go away nicely, then.\""),
      AFF("inya", 1, "Apologized, and went")], { when: NOT(IS("cupwk_sorry", 1)) }),
    OPT("Leave her to the radio.", [])
  ] },
  SET("cupwk_again_done", true),
  { label: "done" },
  { run: (s) => { V(s).cupwk_cove_day = s.day; } },
  { time: 5 }
] });

// Inya als Ort-Objekt in der Bucht (wie PUT in 55-first-friday.js); ihre übrigen Abendplätze weichen solange (busy in 93-talk-g1.js)
const COVE_DAYS = [19, 20, 21, 22, 24];
const COVE_OPEN = (s) => { const f = s.flags || {}, v = V(s);
  return !!f.inya_name_out && INYA_OK(s) && !f.inya_e2_done && !f.cupwk_late_ok && COVE_DAYS.indexOf(s.day) >= 0
    && s.minutes >= HM("18:00") && s.minutes < HM("20:40") && v.cupwk_cove_day !== s.day && !(v.cupwk_cove === "fail" && v.cupwk_again_done); };
if (L.beach_cove) {
  const o = { id: "cupwk_cove_inya", sprite: "inya", scene: "cupwk_cove", spot: ["tide", 56, 33], free: true, when: COVE_OPEN };
  Object.defineProperty(o, "label", { enumerable: true, configurable: true, get() { return (W.cast.inya && W.cast.inya.name) || "Inya"; } });
  (L.beach_cove.objects = L.beach_cove.objects || []).push(o);
}

// ═══════════════ Inyas Tief auf der Tafel (STORY.ladder.form, 50l-ladder.js) ═══════════════
// Ab dem ersten Lauf nach dem Cup (Tag 21; an Cup-Tagen wird nicht gestempelt) bis Tag 25 fordert jeden Tag jemand von unten Inya und
// gewinnt (eine Zeile, an jedem fünften Tag zwei; im Schnitt sechs über die Woche), ihre Stärke ist ×0,7. Hat Rowan sie in der Bucht
// gefunden (inya_e2_done / cupwk_late_ok, Tag cupwk_cove_day), endet das Tief nach diesem Tag; ab dem Tag danach holt sie sich ihre
// Zeile vom Morgen des 21. in einem einzigen Aufstieg zurück (einer je Ladder-Woche, wie für alle). Ohne Rowan erholt sie sich nur
// im normalen Lauf. Gelesen: Nathan in cupwk_row (INYA_LOSSES), P_INYA in 93-talk-g1.js („Down …“ / „Up …“ über STORY.cupWeek.inyaDip).
const FOUND = (s) => { const f = s.flags || {}; return (f.inya_e2_done || f.cupwk_late_ok) ? (V(s).cupwk_cove_day || s.day) : 0; };
const LWEEK = (d) => Math.floor((d - 1) / 7);
if (STORY.ladder && STORY.ladder.form) STORY.ladder.form.push((s, id, d, r) => {
  if (id !== "inya" || !(s.flags || {}).inya_name_out || d < 21) return null;
  const up = FOUND(s);
  if (d <= 25 && !(up && up < d)) return { str: 0.7, lose: r < 0.2 ? 2 : 1 };
  if (!up || up >= d || d > 33) return null;
  const now = STORY.ladder.rank(s, "inya"), pre = STORY.ladder.rankOn(s, "inya", 21);
  if (!now || !pre || now <= pre) return null;
  if ((V(s).lad_sw || []).some(p => p.length >= 5 && p[3] === "inya" && LWEEK(p[2]) === LWEEK(d))) return null;
  return { win: now - pre };
});
// Für Freetime-Zeilen: pre = Zeile am Morgen des 21., now = jetzt, low = tiefster Stand seither; down/up daraus
STORY.cupWeek = STORY.cupWeek || {};
let DIPC = null;
STORY.cupWeek.inyaDip = (s) => {
  const LD = STORY.ladder; if (!LD || !LD.rankOn || !s || s.day < 21) return null;
  const key = s.day + "|" + (V(s).lad_sw || []).length + "|" + V(s).ladder;
  if (DIPC && DIPC.s === s && DIPC.key === key) return DIPC.r;
  const pre = LD.rankOn(s, "inya", 21), now = LD.rank(s, "inya"); let r = null;
  if (pre && now) { let low = now; for (let d = 22; d <= s.day; d++) { const x = LD.rankOn(s, "inya", d); if (x && x > low) low = x; }
    r = { pre, now, low, down: now - pre, up: low - now }; }
  DIPC = { s, key, r };
  return r;
};

// ═══════════════ „Just Bell“: Inya an der Feuerstelle (Bibel q_inya_just_bell, Schritt 3 und 4) ═══════════════
// Schritt 3 („play her for real“) gilt als erfüllt, wenn Rowan sie nach der Liste wirklich gespielt hat: im Cup-Halbfinale (Setzplatz 8,
// duels.cup_sf), ranked ab Tag 21 (vars.lad_vs_inya, Ergebnis duels.lr_inya_<Tag>) oder in der Bucht (vars.cupwk_d; wer dort „Felt like
// you needed it“ sagt, hat die Bucht verloren). Schritt 4: diese Szene, Tag 21–26 abends in den Commons, frühestens am Tag nach der
// Bucht (inya_e2_done / cupwk_late_ok). Nie nach cup_inya = chuck oder vars.cupwk_cove = fail (Fail der Quest). Belohnung: zwei
// Commons aus ihrem Deck (Geschenke von Figuren sind Common, 05-helpers.js), Inya +4, Flag inya_equal (gelesen in 93-talk-g1.js P_INYA
// und 55g inya_gid_lunch; später Bibel q_chuck/v_inya_table). Die „technique“ go_wide der Bibel hat kein System im Code.
const JB_CUP = (s) => V(s).cup_seed === 8 && (s.duels || {}).cup_sf != null;
const JB_RANKED = (s) => V(s).lad_vs_inya != null && V(s).lad_vs_inya >= 21;
const JB_COVE = (s) => V(s).cupwk_d === "won" || V(s).cupwk_d === "lost";
const JB_HOW = (s) => JB_CUP(s) ? "cup" : JB_RANKED(s) ? "ranked" : JB_COVE(s) ? "cove" : null;
const JB_WON = (s) => { const h = JB_HOW(s), d = s.duels || {};
  return h === "cup" ? d.cup_sf === "won" : h === "ranked" ? d["lr_inya_" + V(s).lad_vs_inya] === "won" : V(s).cupwk_d === "won"; };
const JB = (h, won) => (s) => JB_HOW(s) === h && JB_WON(s) === won;
scene("inya_just_bell", { steps: [
  N("Evening on the row. At the far end of the beach a small fire is going in the bonfire pit, one person's worth, and somebody is feeding it driftwood a stick at a time."),
  N("From the fire, without getting up: \"Vance. Pit. Bring nothing. I've got carrots.\""),
  { when: (s) => s.location !== "bonfire_pit", goto: "bonfire_pit", travel: 4 },
  { show: "inya" },
  N("The pit is still black from the night of the bonfire. Her fire is the size of a dinner plate, built properly, with a wall of stones on the sea side. The notebook lies shut on the log."),
  IF(JB("cup", true), SAY("inya", "\"Semi-final, game three. Half the arena shouting my name, and you played the line that kills me anyway.\" She snaps a stick. \"Good.\"")),
  IF(JB("cup", false), SAY("inya", "\"Semi-final, game three. You lost it sitting up straight. You never once looked at the stands.\"")),
  IF(JB("ranked", true), SAY("inya", "\"The Terraces. You took my line with half the hill on my side.\" She snaps a stick. \"Nobody else this week would have. Good.\"")),
  IF(JB("ranked", false), SAY("inya", "\"The Terraces. You lost, you signed second, and you didn't say well played like it was a present.\"")),
  IF(JB("cove", true), SAY("inya", "\"On my rock. You beat me, and you didn't say sorry.\" She snaps a stick in half. \"Nobody else has managed that this week.\"")),
  IF(JB("cove", false), SAY("inya", "\"On my rock. I beat you, and you didn't make it sound like a present.\"")),
  SAY("inya", "\"Everybody else has been letting me have things. Cards. The last shower. The good chair at Mama's.\" A carrot comes out of her sleeve. \"Half.\""),
  N("The fire pops. She watches it the way she watches a board when she has already decided and is only checking the sum."),
  IF((s) => KNOWS(s, "inya_1"), SAY("inya", "\"I asked for the Commons. You know that bit.\"")),
  IF((s) => !KNOWS(s, "inya_1"), SAY("inya", "\"My entrance rank said Rare Hall. I asked for the Commons instead.\"")),
  IF((s) => KNOWS(s, "inya_x_likes_loud"), SAY("inya", "\"I said it was the noise. It's the noise too.\"")),
  SAY("inya", "\"Rare Hall, with that name on my file, and somebody says the name bought the bed. So I asked for the one bed nobody can say anything about.\""),
  SAY("inya", "\"By the door. In bungalow three.\" To the fire. \"It turned out to be the best one. That wasn't the plan.\""),
  LEARN("inya_1", "inya_x_commons_name"),
  { choice: [
    OPT("\"It's a good bed. I can hear your radio from mine.\"", [
      SAY("inya", "\"Livvie's batteries.\" Nearly a laugh. \"You're welcome. The whole row's welcome.\""),
      AFF("inya", 1, "Made it about the radio")]),
    OPT("\"Nobody's going to say that. I've watched you play.\"", [
      SAY("inya", "\"They'll say it.\" A shrug. \"Now they'll be wrong. That's the difference.\"")], { hint: "Honest" }),
    OPT("Pass her a stick for the fire. Say nothing.", [
      N("She puts it on the fire without a word, which from her is most of a paragraph."),
      AFF("inya", 1, "Passed me a stick and didn't talk")]),
    OPT("\"You could've had carpets. Nobody would've said a word to your face.\"", [
      SAY("inya", "\"To my face.\" Flat. \"That's the whole problem, Vance.\""),
      AFF("inya", -1, "Thought 'not to my face' was good enough")])
  ] },
  N("She opens the deck box, takes out two cards without having to look for them, and holds them out between two fingers."),
  SAY("inya", "\"Spares. Cute Bunny. Don't say it.\" The second card. \"Bunny Bombs. You pick when it goes. That's the whole card.\""),
  { card: "Cute Bunny", rarity: "common", from: "inya" },
  { card: "Bunny Bombs", rarity: "common", from: "inya" },
  SAY("inya", "\"It's not a present. Presents are for cheering people up.\" She shuts the box. \"It's what you trade somebody who plays you properly. Equal's equal.\""),
  { flag: "inya_equal" },
  LEARN("inya_x_equal"),
  AFF("inya", 4, "Played me properly, the week everybody else didn't"),
  FEEL("inya", "rowan", 2, "Didn't let me have anything the week of the list"),
  NOTE("inya", "At the bonfire pit she told Rowan why she asked for the Commons: so nobody could say the name bought her bed. She gave him two spare bunnies, as an equal."),
  IF(ROUTE("inya"), N("She shifts along the log until her shoulder is against yours, and looks very hard at the fire while she does it.")),
  TH("Two spare bunnies and a rule. From her, that's a speech."),
  N("The little fire burns down to a red plate. Up on the row the porch lamps come on one by one."),
  SAY("inya", "\"Don't tell Rana about the bed.\" She kicks sand over the embers. \"She thinks I'm here for the radio.\""),
  N("Inya walks up the beach toward bungalow 3 with the notebook under her arm, already writing."),
  { exit: "inya" },
  { time: 30 }
] });

// ═══════════════ Ereignisse ═══════════════
const JB_DUE = (s) => { const f = s.flags || {}, v = V(s);
  return s.day >= 21 && s.day <= 26 && INYA_OK(s) && !f.inya_equal && !!(f.inya_e2_done || f.cupwk_late_ok) && (v.cupwk_cove_day || 0) < s.day
    && !!JB_HOW(s) && v.cup_inya !== "chuck" && v.cupwk_cove !== "fail" && IN_COMMONS(s) && QUIET(s); };
const ROW_DUE =(s) => !!(s.flags || {}).inya_name_out && MT("inya")(s) && !V(s).cupwk_row && IN_COMMONS(s) && QUIET(s);
W.events = W.events || [];
W.events.push(
  { id: "cup_practice", scene: "cup_practice", day: 16, at: "duel_terraces", from: "18:25", to: "20:50",
    when: (s) => !!(s.eventsDone || {}).cup_signup },
  { id: "cup_cap_pays", scene: "cup_cap_pays", from: "12:30", to: "21:00",
    when: (s) => !!V(s).cup_cap_bet && !V(s).cup_cap_paid && !!(s.flags || {}).lilia_recruited && s.day > (V(s).lilia_rec_day || 99) && ON_CAMPUS(s) && QUIET(s) },
  { id: "cupwk_row", scene: "cupwk_row", day: 21, from: "08:30", to: "12:00", when: ROW_DUE },
  { id: "cupwk_row2", scene: "cupwk_row", day: 22, from: "16:00", to: "18:15", when: ROW_DUE },
  { id: "inya_just_bell", scene: "inya_just_bell", from: "19:45", to: "21:45", when: JB_DUE }
);
})(defineWorld, defineScene);
