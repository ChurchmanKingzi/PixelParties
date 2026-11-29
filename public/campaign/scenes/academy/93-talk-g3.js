// Pixel Academy — Kampagne, Tag 1 (Überfahrt und Ankunft auf Caldera Key).
// Stand aus dem Artefakt „Academy Playtest“. Dieser Unterordner wird vom Story-Modus (app-campaign.jsx) NICHT geladen; spielbar ist die Academy als eigener Modus unter public/academy/ (Quelle: academy/, Einstieg app-academy.jsx).
// Beim Übertragen: helpers.story (= { world, scenes }) und helpers.data (Personen, Bezeichnungen; siehe data.json) muss der Lader bereitstellen;
// io.popup({ type: 'aff' | 'met' | 'deck', … }) ist optional (ohne es entfallen nur die Einblendungen).
// Der Runner muss Texte als Funktion erlauben (text: (s) => …, ausgewertet mit dem Spielstand) und beim card-Schritt die Seltenheit (rarity) beachten; s.deck = Rowans aktuelles Deck, s.owned = Sammlung je Seltenheit.
const STORY = helpers.story, DATA = helpers.data;
const { AFF, MET, DECK, NOTE, REL, PHOTO, DECKCOUNT, WORDS, ALPHA, CHAL, CHALLENGE, CHAL_ASK, CHAL_PORCH, CHAL_OPEN, LEARN, TELL, WITNESS, FEEL, KNOWS, HEARD, OPINION } = helpers;
// GESPRÄCHSSTUFEN, Gruppe 3 (Rare Hall): Eberhart, Mikoto, Teobalt, Jun-ho, Cas, Rafa, Marit, Eloise, Noor, Sunny, Pippa, Victoria.
// Rahmen: 06-talk.js (Stufen) und 99-talk-route.js (Szenenwahl, Plätze). Hier: Szenen talk_<id>_<stufe> für alle Stufen ab
// post_placement bis week2, dazu tod für Pippa und Marit (beide sind bei Fionas Truth or Dare im Kreis), und die Plätze (STORY.talkAt).
// Diese Datei wird aus einem Entwurf erzeugt (Generator im Arbeitsordner der Gruppe); Änderungen von Hand sind trotzdem möglich.
//
// AUFBAU JEDER SZENE: kennt Rowan die Figur nicht (met_<id> fehlt), zuerst ein kurzes Kennenlernen mit MET; dann die Stufen-Szene;
//   Flag talk_<id>_<stufe>_seen; beim nächsten Ansprechen in derselben Stufe nur eine kurze andere Zeile.
//   Ereignisse, bei denen Rowan nicht sicher dabei war (Bonfire, Night Market, Beach Day), erzählt die Figur oder fragt danach.
//   Zwei Fassungen, wo eine Stufe ein Ereignis und den Morgen danach umfasst: bonfire (Tag 5 am Feuer / Tag 6 früh), town
//   (Tag 6 / Tag 7 vormittags), club_fair (Tag 3 an den Ständen 14:30–17:00 / danach und Tag 4).
//
// PLACEMENTS DER RARE HALL (Tag 1, Schweizer System über ALLE Wohnheime, alle gleichzeitig in beiden Domes; vollständige Tabelle im
//   Kopf von 47-placement-afternoon.js bzw. PL_TABLE in 05-helpers.js; hier nur die Spiele der Rare Hall, jeweils der Erste gewinnt):
//   R1: Eberhart–Jun-ho, Sunny–Rafa, Noor–Marit, Teobalt–Cas, Pippa–Victoria, Eloise–Mikoto
//   R2: Eberhart–Freddie (T), Sunny–Leona (C), Nathan (C)–Pippa, Baylee (C)–Eloise, Teobalt–Noor, Cas–Victoria, Jun-ho–Rafa, Mikoto–Marit
//   R3: Eberhart–Sunny, Jun-ho–Teobalt (Zimmergenossen), Noor–Pippa, Cas–Ed (C), Gideon (T)–Mikoto, Victoria–Eloise, Rafa–Marit
//   Ausnahme: Rowan kann Noor in Runde 2 bekommen (nach Sieg gegen Rana); dann Teobalt–Fiona statt Teobalt–Noor, und verliert Rowan
//   gegen Noor, verliert sie Runde 3 gegen Freya und Pippa gegen Jessica (Texte von Noor und Pippa unten mit PL_GAME).
//   Bilanz: Eberhart 3–0 · Sunny, Teobalt, Jun-ho, Noor, Cas 2–1 · Eloise, Pippa, Mikoto, Victoria, Rafa 1–2 · Marit 0–3
//   (Marit steht damit an Tag 2 auf Platz 144, ganz unten; Rowan mit 0–3 ist 143.)
//
// NEUE FLAGS: talk_<id>_<stufe>_seen (je Figur und Stufe) · talk_eberhart_shuffled (Rowan hat ihm sein Mischen gezeigt) ·
//   talk_cas_replay (Cas hat Rowan die gebuchte Wiederholung seines Placement-Spiels kommentiert) · talk_noor_seven (Rowan will
//   Artikel sieben lesen) · talk_noor_circle (in die Liste des Judge Circle eingetragen) · talk_sunny_squad (Swim Squad) ·
//   talk_marit_maybe (Theater-Club, „maybe“) · talk_rafa_club (Rafas inoffizieller Kochclub) · talk_teobalt_bday (Geburtstag Tag 9
//   gewusst bzw. nachgratuliert) · talk_pippa_darkroom (Rowan möchte die Dunkelkammer sehen: Haken für den geplanten Filmabend).
//   Fotos (PHOTO, Ids g3_…): Pippa an der Arena, Board, Club Fair, Bonfire, Night Market; Eloise am Strand.
// TOD: nur Pippa und Marit haben eine tod-Szene; die übrigen zehn spielen am Tag danach die Szene der Tagesstufe (STORY.baseEpoch, 99).
(function(world, scene){
const W = STORY.world, L = W.locations, EP = STORY.epochs, H = STORY.talkHelp;
const OUTSIDE = (s) => typeof CMAP !== "undefined" && !!CMAP && !!CMAP.A && !CMAP.A.inside;
const VIEW = { bg: "@view", when: OUTSIDE };
const F = (k) => (s) => !!(s.flags || {})[k], NF = (k) => (s) => !(s.flags || {})[k];
const NEW = (id) => (s) => !(s.flags || {})["met_" + id], MT = (id) => (s) => !!(s.flags || {})["met_" + id];
const AND = (...f) => (s) => f.every(g => g(s)), OR = (...f) => (s) => f.some(g => g(s)), NOT = (f) => (s) => !f(s);
const DAY = (d) => (s) => s.day === d, D3 = DAY(3), D5 = DAY(5), D6 = DAY(6), D7 = DAY(7), D8 = DAY(8);
const BEF = (h) => (s) => s.minutes < h * 60, AFT = (h) => (s) => s.minutes >= h * 60;
const P = (s) => PLACEMENT(s);
const RW = (s) => PLACEMENT(s).wins >= 2, RL = (s) => PLACEMENT(s).wins < 2;
const W0 = (s) => PLACEMENT(s).wins === 0, W1 = (s) => PLACEMENT(s).wins === 1;
const FAIR = (s) => s.day === 3 && s.minutes >= 870 && s.minutes < 1020;        // an den Ständen der Club Fair
const NM = (s) => s.day === 6 && s.minutes >= 1080;                               // Night Market
const BOARD = (s) => s.day === 2 && s.minutes < 535;                              // vor dem Board, vor Orientation
// Bezeichnungen, solange Rowan den Namen nicht kennt, und die Namen für MET (wie in den übrigen Szenen)
const AL = { eberhart: "Boy with a scar", mikoto: "Apologetic boy", teobalt: "Boy with a clipboard", junho: "Boy with a row of boxes",
  cas: "Boy with a microphone", rafa: "Boy in a chef's bandana", marit: "Girl with orange bows", eloise: "Girl in a red beret",
  noor: "Girl with a rulebook", sunny: "Girl with a towel", pippa: "Girl with a camera", victoria: "Girl with a parasol" };
const FULL = { eberhart: "Eberhart von Düsterwald", mikoto: "Mikoto Yamaguchi", teobalt: "Teobalt Fullington", junho: "Park Jun-ho",
  cas: "Cas Abernathy", rafa: "Rafa Okonjo", marit: "Marit Solberg", eloise: "Eloise Lafayette", noor: "Noor Al-Sayed",
  sunny: "Sunny Aldane", pippa: "Pippa Lund", victoria: "Victoria Capulet" };

// ───────── Szenen ─────────

scene("talk_eberhart_post_placement", {
  steps: [
    VIEW,
    { when: F("talk_eberhart_post_placement_seen"), jump: "again" },
    { text: (s) => MT("eberhart")(s) ? "On the path outside the gym, whose door still says OPENS TOMORROW, Eberhart is shuffling a deck against his palm: ten riffles, a cut, ten riffles." : "On the path outside the gym, whose door still says OPENS TOMORROW, a tall boy with a scar on his cheek is shuffling a deck against his palm: ten riffles, a cut, ten riffles." },
    { when: NEW("eberhart"), jump: "meet" },
    { label: "main" },
    { say: "eberhart", text: "\"Three bouts. Three won.\" Not a boast; an entry in a log. \"The third was against Aldane, who plays as she swims, and very nearly reached the wall first.\"" },
    LEARN("eberhart_x_placement", "sunny_x_placement"),
    { say: "eberhart", text: "\"The chairs were too low. I told the floor judge. She wrote it down. That is all one can ask of a floor judge.\"" },
    LEARN("eberhart_x_chairs_low"),
    { when: RW, say: "eberhart", text: (s) => ("\"" + P(s).rec + ", I am told. Good. Tomorrow it is worth nothing, and we begin again from it. That is also good.\"") },
    { when: RL, say: "eberhart", text: (s) => ("\"" + P(s).rec + ", I am told. Then you know where the work is. Most people must guess.\"") },
    TELL("eberhart", "rowan_x_placement_record"),
    NOTE("eberhart", "Won all three of his placements. Says the chairs in the domes are too low."),
    { choice: [
      { text: "\"Congratulations. Three and oh.\"", steps: [{ say: "rowan", text: "\"Congratulations. Three and oh.\"" }, { say: "eberhart", text: "\"Thank you.\" The short bow. \"It is one afternoon. I train for the other afternoons.\"" }, LEARN("eberhart_1"), AFF("eberhart", 1, "Congratulated him plainly")] },
      { text: "\"What are you doing out here? The gym's shut.\"", steps: [{ say: "rowan", text: "\"What are you doing out here? The gym's shut.\"" }, { say: "eberhart", text: "\"The gym is shut. The hands are not.\" Ten more riffles. \"Ten minutes, every day. Today the domes nearly took the ten minutes. I did not allow it.\"" }, LEARN("eberhart_x_shuffle_drill"), { when: F("eberhart_shuffle_owed"), say: "eberhart", text: "\"You also owe ten minutes. I mention it.\"" }] },
      { text: "Leave him to the shuffling.", steps: [{ text: "He does not look up as you go. But the next riffle comes out a fraction quieter, as if not to follow you." }] }] },
    { flag: "talk_eberhart_post_placement_seen" },
    { time: 5 },
    { end: true },
    { label: "meet" },
    { say: "eberhart", alias: AL.eberhart, text: "\"Vance. The Wildcard, from the roll call.\" A short, exact bow of the head. \"Düsterwald. Eberhart. Rare Hall.\"" },
    LEARN("eberhart_habit"),
    TELL("eberhart", "rowan_x_wildcard"),
    MET("eberhart", FULL.eberhart),
    { jump: "main" },
    { label: "again" },
    { say: "eberhart", text: "\"Vance.\" Riffle, cut. \"Still ten minutes. Not eleven.\"" },
    { time: 2 }
  ]
});

scene("talk_eberhart_evening1", {
  steps: [
    VIEW,
    { when: F("talk_eberhart_evening1_seen"), jump: "again" },
    { text: (s) => MT("eberhart")(s) ? "In the dusk Eberhart stands beneath the main gate with one hand flat on the iron, as though taking its pulse." : "In the dusk a tall boy with a scar on his cheek stands beneath the main gate with one hand flat on the iron, as though taking its pulse." },
    { when: NEW("eberhart"), jump: "meet" },
    { label: "main" },
    { say: "eberhart", text: "\"The gate is shut at ten, the porter says. I asked whether anybody checks it. He said, 'Who?'\" A pause. \"So. I do.\"" },
    LEARN("eberhart_x_checks_gate"),
    { say: "eberhart", text: "\"Yamaguchi is in the room. He has drawn a line down the middle of it in chalk and believes I have not seen it. I step over it with care.\"" },
    LEARN("eberhart_x_rooms_with_mikoto", "mikoto_x_chalk_line"),
    { choice: [
      { text: "\"Doesn't the line bother you?\"", steps: [{ say: "rowan", text: "\"Doesn't the line bother you?\"" }, { say: "eberhart", text: "\"No. A line is a rule one can see. He is calmer with it. I sleep at nine and rise at five; the line does not interfere.\"" }, LEARN("eberhart_1"), AFF("eberhart", 1, "Asked about his roommate"), NOTE("eberhart", "Steps carefully over the chalk line Mikoto drew down the middle of Rare Hall 101, and lets him believe he has not noticed.")] },
      { text: "\"Good night, then.\"", steps: [{ say: "rowan", text: "\"Good night, then.\"" }, { say: "eberhart", text: "\"Good night.\" The short bow, the one habit he allows himself." }, LEARN("eberhart_habit")] }] },
    { flag: "talk_eberhart_evening1_seen" },
    { time: 5 },
    { end: true },
    { label: "meet" },
    { say: "eberhart", alias: AL.eberhart, text: "\"Vance. The Wildcard, from the roll call.\" A short, exact bow of the head. \"Düsterwald. Eberhart. Rare Hall.\"" },
    LEARN("eberhart_habit"),
    TELL("eberhart", "rowan_x_wildcard"),
    MET("eberhart", FULL.eberhart),
    { jump: "main" },
    { label: "again" },
    { say: "eberhart", text: "\"It is not yet ten. I am early. That is the correct way to be.\"" },
    { time: 2 }
  ]
});

scene("talk_eberhart_day2", {
  steps: [
    VIEW,
    { when: F("talk_eberhart_day2_seen"), jump: "again" },
    { when: BOARD, text: (s) => MT("eberhart")(s) ? "Eberhart stands at the back of the crowd before the board with his arms folded, reading it from a distance at which most people would squint." : "A tall boy with a scar on his cheek stands at the back of the crowd before the board with his arms folded, reading it from a distance at which most people would squint." },
    { when: NEW("eberhart"), jump: "meet" },
    { label: "main" },
    { say: "eberhart", text: "\"The board has put me where the afternoon put me. Near the top of the bottom.\" He considers this. \"It is a fair description.\"" },
    { say: "eberhart", text: "\"Ranked play counts from today. Twenty places either way. People will challenge in the first hour as though the board were a train leaving.\"" },
    { say: "eberhart", text: "\"I will challenge nobody today. I will watch three games and write down what I see. Tomorrow I will know whom to ask.\"" },
    LEARN("eberhart_x_scouts_first"),
    { choice: [
      { text: "Shuffle for him: ten riffles, a cut, ten riffles.", when: AND(F("eberhart_shuffle_owed"), NF("talk_eberhart_shuffled")), steps: [{ text: "You take out your deck and shuffle while he watches your hands, not the cards. Ten riffles. A cut. Ten more. Your thumbs slip once, on the seventh." }, { say: "eberhart", text: "\"The seventh was afraid. The others were honest. Again tomorrow, with somebody watching.\"" }, TELL("eberhart", "rowan_x_hands_shake"), AFF("eberhart", 2, "Kept his word about the shuffle"), { flag: "talk_eberhart_shuffled" }] },
      { text: "\"Want a game, then? Ranked.\"", steps: [{ say: "rowan", text: "\"Want a game, then? Ranked.\"" }, { say: "eberhart", text: "\"Not today. I said so.\" Then, because it is the correct thing: \"Ask me again after the first week. Ask properly, and I will say yes.\"" }, LEARN("eberhart_x_ask_properly"), NOTE("eberhart", "Will not play ranked in the first days. Told Rowan to ask him properly after the first week.")] },
      { text: "Leave him to the board.", steps: [] }] },
    { flag: "talk_eberhart_day2_seen" },
    { time: 5 },
    { end: true },
    { label: "meet" },
    { say: "eberhart", alias: AL.eberhart, text: "\"Vance. The Wildcard, from the roll call.\" A short, exact bow of the head. \"Düsterwald. Eberhart. Rare Hall.\"" },
    LEARN("eberhart_habit"),
    TELL("eberhart", "rowan_x_wildcard"),
    MET("eberhart", FULL.eberhart),
    { jump: "main" },
    { label: "again" },
    { say: "eberhart", text: "\"I have watched two games. The third is late. That is also information.\"" },
    { time: 2 }
  ]
});

scene("talk_eberhart_classes", {
  steps: [
    VIEW,
    { when: F("talk_eberhart_classes_seen"), jump: "again" },
    { when: NEW("eberhart"), jump: "meet" },
    { label: "main" },
    { when: D3, say: "eberhart", text: "\"Table Practicum. Coach Delgado spent forty minutes on how to present a deck to an opponent.\" Something very like approval. \"Forty minutes was correct. It should have been sixty.\"" },
    { when: D5, say: "eberhart", text: "\"Table Practicum again. Delgado had us cut for each other, in pairs, until nobody's hands shook. Mine did not shake. My partner's stopped by the end.\"" },
    { say: "eberhart", text: "\"Professor Santángel calls on people by ladder rank. He called on me fourth. I had read the chapter. He looked disappointed that I had, and pleased.\"" },
    { choice: [
      { text: "\"Is there anything here you're bad at?\"", steps: [{ say: "rowan", text: "\"Is there anything here you're bad at?\"" }, { say: "eberhart", text: "\"Lore.\" At once. \"Professor Ashdown asked what the story on a card is for. I said it is for the art department. She wrote something down.\"" }, { say: "eberhart", text: "\"I will read the chapter twice.\"" }, LEARN("eberhart_x_bad_at_lore"), AFF("eberhart", 1, "Asked what he was bad at"), NOTE("eberhart", "Admits he is bad at Lore & History: told Prof. Ashdown that the story on a card \"is for the art department\".")] },
      { text: "\"Delgado's given you extra work, hasn't she?\"", steps: [{ say: "rowan", text: "\"Delgado's given you extra work, hasn't she?\"" }, { say: "eberhart", text: "\"A harder regimen. I did not ask for it.\" He very nearly smiles. \"I have already done the first day of it.\"" }, LEARN("eberhart_x_harder_regimen")] },
      { text: "Leave him to it.", steps: [] }] },
    { flag: "talk_eberhart_classes_seen" },
    { time: 5 },
    { end: true },
    { label: "meet" },
    { text: "A tall boy with cropped ash-blond hair and a scar across his left cheek, his red jacket buttoned to the throat, is standing at something like parade rest." },
    { say: "eberhart", alias: AL.eberhart, text: "\"Vance. The Wildcard, from the roll call.\" A short, exact bow of the head. \"Düsterwald. Eberhart. Rare Hall.\"" },
    LEARN("eberhart_habit"),
    TELL("eberhart", "rowan_x_wildcard"),
    MET("eberhart", FULL.eberhart),
    { jump: "main" },
    { label: "again" },
    { say: "eberhart", text: "\"The chapter. Twice. I am on the second time.\"" },
    { time: 2 }
  ]
});

scene("talk_eberhart_club_fair", {
  steps: [
    VIEW,
    { when: F("talk_eberhart_club_fair_seen"), jump: "again" },
    { when: FAIR, text: (s) => MT("eberhart")(s) ? "At the edge of the Club Fair Eberhart stands with four leaflets in his hand that he did not ask for, declining a fifth." : "At the edge of the Club Fair a tall boy with a scar on his cheek stands with four leaflets in his hand that he did not ask for, declining a fifth." },
    { when: NEW("eberhart"), jump: "meet" },
    { label: "main" },
    { say: "eberhart", text: "\"There is no fencing club. I asked. I was offered the outdoor club, the swim squad and the theater. The theater said I had presence.\" Flatly: \"I declined presence.\"" },
    LEARN("eberhart_x_fences", "eberhart_3"),
    { say: "eberhart", text: "\"Yamaguchi signed six sheets and then crossed out four, because he could not do six well. That was the first sensible thing anybody did at that fair.\"" },
    LEARN("mikoto_x_two_clubs"),
    TELL("eberhart", "mikoto_x_two_clubs"),
    { choice: [
      { text: "\"You could start a fencing club.\"", steps: [{ say: "rowan", text: "\"You could start a fencing club.\"" }, { say: "eberhart", text: "\"Then I would have to recruit.\" He looks at the stalls, the shouting, the megaphone. \"No.\"" }, { say: "eberhart", text: "\"Perhaps in the spring. If somebody asks properly.\"" }, LEARN("eberhart_x_fencing_club_spring"), NOTE("eberhart", "There is no fencing club on the island. He would start one \"perhaps in the spring\", if somebody asked properly.")] },
      { text: "\"Not joining anything, then?\"", steps: [{ say: "rowan", text: "\"Not joining anything, then?\"" }, { say: "eberhart", text: "\"I have joined the gym. It does not shout.\"" }, { text: "He folds the leaflets once, square, and puts them in his pocket rather than in the bin. It seems to be a courtesy to the people who wrote them." }, AFF("eberhart", 1, "Did not press him to join anything")] }] },
    { flag: "talk_eberhart_club_fair_seen" },
    { time: 5 },
    { end: true },
    { label: "meet" },
    { say: "eberhart", alias: AL.eberhart, text: "\"Vance. The Wildcard, from the roll call.\" A short, exact bow of the head. \"Düsterwald. Eberhart. Rare Hall.\"" },
    LEARN("eberhart_habit"),
    TELL("eberhart", "rowan_x_wildcard"),
    MET("eberhart", FULL.eberhart),
    { jump: "main" },
    { label: "again" },
    { say: "eberhart", text: "\"A fifth leaflet. Swim squad. Aldane is persistent.\" He folds it square with the others." },
    { time: 2 }
  ]
});

scene("talk_eberhart_bonfire", {
  steps: [
    VIEW,
    { when: F("talk_eberhart_bonfire_seen"), jump: "again" },
    { when: NEW("eberhart"), jump: "meet" },
    { label: "main" },
    { when: D5, say: "eberhart", text: "\"There is a fire on the Commons beach. One can hear it from here: singing, and somebody counting badly.\" He does not turn toward it. \"I was invited. I said no. It was a correct no.\"" },
    Object.assign({}, LEARN("eberhart_3"), { when: D5 }),
    { when: D5, choice: [
      { text: "\"Come down for ten minutes. You can stand at the edge and not sing.\"", steps: [{ say: "rowan", text: "\"Come down for ten minutes. You can stand at the edge and not sing.\"" }, { say: "eberhart", text: "\"Ten minutes.\" He checks the gate, then his watch. \"At nine. When it is darker and nobody will make a fuss of it.\"" }, LEARN("eberhart_x_bonfire_nine"), AFF("eberhart", 1, "Invited him without pressing")] },
      { text: "\"Fair enough. Enjoy the quiet.\"", steps: [{ say: "rowan", text: "\"Fair enough. Enjoy the quiet.\"" }, { say: "eberhart", text: "\"Thank you for not saying that it will be fun.\" The short bow. \"It would have been, I expect. That is not the point.\"" }, LEARN("eberhart_dislike_2")] }] },
    { when: D6, say: "eberhart", text: "\"The fire. Yamaguchi came in at eleven smelling of smoke and told me all of it, about a shell that people pass round. Twice.\" A pause. \"I listened. Both times.\"" },
    Object.assign({}, LEARN("eberhart_x_listened_twice"), { when: D6 }),
    Object.assign({}, TELL("eberhart", "nathan_x_shell_story"), { when: D6 }),
    Object.assign({}, NOTE("eberhart", "Listened to Mikoto's whole account of the Bonfire Mixer, twice, at eleven at night."), { when: D6 }),
    { flag: "talk_eberhart_bonfire_seen" },
    { time: 5 },
    { end: true },
    { label: "meet" },
    { text: "A tall boy with cropped ash-blond hair and a scar across his left cheek, his red jacket buttoned to the throat, is standing at something like parade rest." },
    { say: "eberhart", alias: AL.eberhart, text: "\"Vance. The Wildcard, from the roll call.\" A short, exact bow of the head. \"Düsterwald. Eberhart. Rare Hall.\"" },
    LEARN("eberhart_habit"),
    TELL("eberhart", "rowan_x_wildcard"),
    MET("eberhart", FULL.eberhart),
    { jump: "main" },
    { label: "again" },
    { say: "eberhart", text: "\"Vance.\" The short bow. \"Nothing to report. That is a good report.\"" },
    { time: 2 }
  ]
});

scene("talk_eberhart_town", {
  steps: [
    VIEW,
    { when: F("talk_eberhart_town_seen"), jump: "again" },
    { when: NEW("eberhart"), jump: "meet" },
    { label: "main" },
    { say: "eberhart", text: "\"Half of Rare Hall has gone to the town on the carts. The gym is empty. I have had the heavy bag to myself for two hours.\" It is, unmistakably, happiness." },
    LEARN("eberhart_x_empty_gym"),
    { say: "eberhart", text: "\"I will go to the town on another Saturday, with a list. One does not go to a town without a list.\"" },
    { choice: [
      { text: "\"What would be on the list?\"", steps: [{ say: "rowan", text: "\"What would be on the list?\"" }, { say: "eberhart", text: "\"Shoe polish. Black sleeves. A book.\" A short silence. \"A book I need not name.\"" }, LEARN("eberhart_x_town_list"), AFF("eberhart", 1, "Asked about his list"), NOTE("eberhart", "Wants three things from Port Mulligan: shoe polish, black sleeves, and a book he would not name.")] },
      { text: "\"I'll bring you back something.\"", steps: [{ say: "rowan", text: "\"I'll bring you back something.\"" }, { say: "eberhart", text: "\"That is kind and unnecessary.\" He considers it. \"Unnecessary things are sometimes the kind ones. Thank you.\"" }] }] },
    { flag: "talk_eberhart_town_seen" },
    { time: 5 },
    { end: true },
    { label: "meet" },
    { text: "A tall boy with cropped ash-blond hair and a scar across his left cheek, his red jacket buttoned to the throat, is standing at something like parade rest." },
    { say: "eberhart", alias: AL.eberhart, text: "\"Vance. The Wildcard, from the roll call.\" A short, exact bow of the head. \"Düsterwald. Eberhart. Rare Hall.\"" },
    LEARN("eberhart_habit"),
    TELL("eberhart", "rowan_x_wildcard"),
    MET("eberhart", FULL.eberhart),
    { jump: "main" },
    { label: "again" },
    { say: "eberhart", text: "\"The heavy bag is still free. I am not.\"" },
    { time: 2 }
  ]
});

scene("talk_eberhart_beach", {
  steps: [
    VIEW,
    { when: F("talk_eberhart_beach_seen"), jump: "again" },
    { when: NEW("eberhart"), jump: "meet" },
    { label: "main" },
    { say: "eberhart", text: "\"The Beach Day. Aldane came to the door of the gym to tell me that there is a rope swing.\" Flatly: \"There is a rope swing.\"" },
    { say: "eberhart", text: "\"I swam at six this morning, before the volleyball. A kilometer to the buoy and back. The sea is better without the volleyball.\"" },
    LEARN("eberhart_x_dawn_swim"),
    NOTE("eberhart", "Swims a kilometer out to the buoy and back at six in the morning, before anybody else is on the beach."),
    { choice: [
      { text: "\"Have you ever done anything just for fun?\"", steps: [{ say: "rowan", text: "\"Have you ever done anything just for fun?\"" }, { say: "eberhart", text: "\"Yes.\" A long pause. \"Once. I will tell you when I remember what it was.\"" }, { text: "It takes you a moment to understand that this was a joke. By then he has gone back to his wraps, and the corner of his mouth has gone back too." }, LEARN("eberhart_x_dry_humor"), AFF("eberhart", 1, "Gave him room to make a joke")] },
      { text: "\"Sunny came all the way to the gym? She doesn't give up.\"", steps: [{ say: "rowan", text: "\"Sunny came all the way to the gym? She doesn't give up.\"" }, { say: "eberhart", text: "\"No. It is a quality I respect, in her and in the tide.\"" }] }] },
    { flag: "talk_eberhart_beach_seen" },
    { time: 5 },
    { end: true },
    { label: "meet" },
    { text: "A tall boy with cropped ash-blond hair and a scar across his left cheek, his red jacket buttoned to the throat, is standing at something like parade rest." },
    { say: "eberhart", alias: AL.eberhart, text: "\"Vance. The Wildcard, from the roll call.\" A short, exact bow of the head. \"Düsterwald. Eberhart. Rare Hall.\"" },
    LEARN("eberhart_habit"),
    TELL("eberhart", "rowan_x_wildcard"),
    MET("eberhart", FULL.eberhart),
    { jump: "main" },
    { label: "again" },
    { say: "eberhart", text: "\"One kilometer. Tomorrow, one more hundred meters.\"" },
    { time: 2 }
  ]
});

scene("talk_eberhart_week2", {
  steps: [
    VIEW,
    { when: F("talk_eberhart_week2_seen"), jump: "again" },
    { when: NEW("eberhart"), jump: "meet" },
    { label: "main" },
    { say: "eberhart", text: "\"The printed sheet. I have climbed. Not far. Correctly.\" He says it as if reading out a weather report. \"Seven bouts this week. Five won. Two I learned from.\"" },
    { say: "eberhart", text: "\"Coach Delgado has given me the harder regimen in full. Five in the morning is now half past four. I have thanked her by doing it.\"" },
    LEARN("eberhart_x_harder_regimen", "eberhart_1"),
    { choice: [
      { text: "\"Then let me ask properly. A ranked game, when the board allows it.\"", steps: [{ say: "rowan", text: "\"Then let me ask properly. A ranked game, when the board allows it.\"" }, { say: "eberhart", text: "\"Now it is asked properly.\" The short bow. \"Yes. On the Terraces, when the twenty places allow it. Bring the ten minutes first.\"" }, LEARN("eberhart_x_ask_properly"), AFF("eberhart", 1, "Asked him properly")] },
      { text: "\"What are you working on?\"", steps: [{ say: "rowan", text: "\"What are you working on?\"" }, { say: "eberhart", text: "\"The second turn. Mine is honest and slow. Delgado says that honesty is not a speed.\"" }, LEARN("eberhart_x_second_turn"), NOTE("eberhart", "Is working on his second turn, which Coach Delgado calls \"honest and slow\".")] }] },
    { flag: "talk_eberhart_week2_seen" },
    { time: 5 },
    { end: true },
    { label: "meet" },
    { text: "A tall boy with cropped ash-blond hair and a scar across his left cheek, his red jacket buttoned to the throat, is standing at something like parade rest." },
    { say: "eberhart", alias: AL.eberhart, text: "\"Vance. The Wildcard, from the roll call.\" A short, exact bow of the head. \"Düsterwald. Eberhart. Rare Hall.\"" },
    LEARN("eberhart_habit"),
    TELL("eberhart", "rowan_x_wildcard"),
    MET("eberhart", FULL.eberhart),
    { jump: "main" },
    { label: "again" },
    { say: "eberhart", text: "\"Vance.\" The short bow. \"Half past four. The gym is open to you. You are not obliged.\"" },
    { time: 2 }
  ]
});

scene("talk_mikoto_post_placement", {
  steps: [
    VIEW,
    { when: F("talk_mikoto_post_placement_seen"), jump: "again" },
    { text: (s) => MT("mikoto")(s) ? "On the steps of Rare Hall Mikoto sits with his notebook open from the back, the nice end. A large gull stands two steps down, watching the notebook as if it might contain bread." : "On the steps of Rare Hall a thin boy in round glasses sits with his notebook open from the back, the nice end. A large gull stands two steps down, watching the notebook as if it might contain bread." },
    { when: NEW("mikoto"), jump: "meet" },
    { label: "main" },
    { say: "mikoto", text: "\"Rowan! I won one! The middle one! Against Marit, and she said *ALAS* so loudly that the floor judge dropped her pen, and then she shook my hand and called me a worthy foe. Nobody's ever called me a foe.\"" },
    LEARN("mikoto_x_placement", "marit_x_placement", "marit_habit"),
    FEEL("mikoto", "marit", 1, "She called him a worthy foe after he beat her"),
    { say: "mikoto", text: "\"I lost the other two. The first to Eloise, who had the time painted on her hand, and the last to Gideon Pryce, who was very polite about it. That made it worse. No, better. I'm not sure.\"" },
    LEARN("mikoto_x_placement"),
    { when: (s) => PLACEMENT(s).wins >= 2, say: "mikoto", text: (s) => ("\"And you went " + P(s).rec + "! I heard Cas tell the fountain. That's on the nice list. Your page, I mean. You've got a page.\"") },
    Object.assign({}, LEARN("mikoto_x_nice_list", "cas_x_tells_fountain"), { when: RW }),
    Object.assign({}, TELL("cas", "rowan_x_placement_record"), { when: RW }),
    { when: W1, say: "mikoto", text: "\"And you went one and two! Same as me! That's a club. That's two of us still walking about.\"" },
    { when: W0, say: "mikoto", text: "\"And you had a hard afternoon, I heard. Sorry. Marit had the same, and she says it's 'a tragedy in three acts', which sounds much better than 'lost'. I'd borrow it.\"" },
    Object.assign({}, LEARN("marit_x_placement"), { when: W0 }),
    TELL("mikoto", "rowan_x_placement_record"),
    { choice: [
      { text: "\"Whose gull is that?\"", steps: [{ say: "rowan", text: "\"Whose gull is that?\"" }, { say: "mikoto", text: "\"Mine? I think? She followed me off the ferry. She took my sandwich on deck and now she seems to think we have a contract.\" A helpless giggle. \"She's Mrs. Pemberton. I decided while she was eating. I'm not good at names, I'm just *firm* about them.\"" }, LEARN("mikoto_x_gull_pemberton"), AFF("mikoto", 1, "Asked about the gull"), NOTE("mikoto", "The gull that took his sandwich on the ferry has followed him ever since. He calls her Mrs. Pemberton.")] },
      { text: "\"A worthy foe. Marit's right.\"", steps: [{ say: "rowan", text: "\"A worthy foe. Marit's right.\"" }, { say: "mikoto", text: "\"Oh, don't. I'll laugh.\" He laughs. \"There. Sorry. It's on the nice list now, so I'll have to read it every night.\"" }, LEARN("mikoto_x_nice_list", "mikoto_2"), AFF("mikoto", 2, "Called him a worthy foe")] }] },
    { flag: "talk_mikoto_post_placement_seen" },
    { time: 5 },
    { end: true },
    { label: "meet" },
    { say: "mikoto", alias: AL.mikoto, text: "\"Sorry! Sorry. You're Rowan Vance, they read it out, I wrote it down. Mikoto. Yamaguchi. If I laugh, it's because I'm nervous. It isn't you.\"" },
    LEARN("mikoto_2"),
    MET("mikoto", FULL.mikoto),
    { jump: "main" },
    { label: "again" },
    { say: "mikoto", text: "\"Mrs. Pemberton's still here. I think she's on the nice list too. I haven't decided which side of the line she sleeps on.\"" },
    { time: 2 }
  ]
});

scene("talk_mikoto_evening1", {
  steps: [
    VIEW,
    { when: F("talk_mikoto_evening1_seen"), jump: "again" },
    { text: (s) => MT("mikoto")(s) ? "Mikoto sits on the bottom step of Rare Hall in the dusk with a mug of milk tea held in both hands, as if it were the last warm thing on the island." : "A thin boy in round glasses sits on the bottom step of Rare Hall in the dusk with a mug of milk tea held in both hands, as if it were the last warm thing on the island." },
    LEARN("mikoto_like_6"),
    { when: NEW("mikoto"), jump: "meet" },
    { label: "main" },
    { say: "mikoto", text: "\"Ebi goes to bed at nine. Exactly nine. So I sit out here till half past, so the light's off when I go in and he can't see me being awake.\"" },
    LEARN("mikoto_x_waits_lights_out", "eberhart_x_rooms_with_mikoto", "mikoto_1"),
    { say: "mikoto", text: "\"Sorry. Eberhart. I'm not supposed to say Ebi. It keeps getting out. I've started putting a coin in a cup every time.\" A giggle, then horror. \"It's his cup.\"" },
    LEARN("eberhart_6", "mikoto_x_coin_cup"),
    { choice: [
      { text: "\"Does he know about the cup?\"", steps: [{ say: "rowan", text: "\"Does he know about the cup?\"" }, { say: "mikoto", text: "\"No! Yes? He drank from it at dinner and found eleven coins and looked at me for four seconds. Then he put them all back. All eleven.\" He holds the mug very tightly. \"That's a kind thing, isn't it? It's going on the list.\"" }, LEARN("eberhart_x_coins_back"), FEEL("mikoto", "eberhart", 1, "Eberhart quietly put back the eleven coins"), AFF("mikoto", 1, "Listened to the cup story"), NOTE("mikoto", "Puts a coin in a cup every time he calls Eberhart \"Ebi\". Eberhart found eleven and put them all back.")] },
      { text: "\"Call him Ebi. He'll live.\"", steps: [{ say: "rowan", text: "\"Call him Ebi. He'll live.\"" }, { say: "mikoto", text: "\"He asked me not to. Very politely. That's the worst kind of asking; you can't argue with polite.\" A small, guilty smile. \"I'll try for a whole day. Tomorrow. Probably Thursday.\"" }] }] },
    { flag: "talk_mikoto_evening1_seen" },
    { time: 5 },
    { end: true },
    { label: "meet" },
    { say: "mikoto", alias: AL.mikoto, text: "\"Sorry! Sorry. You're Rowan Vance, they read it out, I wrote it down. Mikoto. Yamaguchi. If I laugh, it's because I'm nervous. It isn't you.\"" },
    LEARN("mikoto_2"),
    MET("mikoto", FULL.mikoto),
    { jump: "main" },
    { label: "again" },
    { say: "mikoto", text: "\"Twenty-five past. Nearly. I'll go in at the half. Good night, sorry, good night.\"" },
    { time: 2 }
  ]
});

scene("talk_mikoto_day2", {
  steps: [
    VIEW,
    { when: F("talk_mikoto_day2_seen"), jump: "again" },
    { when: BOARD, text: (s) => MT("mikoto")(s) ? "Mikoto is at the back of the crowd by the board, standing on tiptoe, then apologizing to the person in front of him for standing on tiptoe." : "A thin boy in round glasses is at the back of the crowd by the board, standing on tiptoe, then apologizing to the person in front of him for standing on tiptoe." },
    { when: NEW("mikoto"), jump: "meet" },
    { label: "main" },
    { say: "mikoto", text: "\"I found myself! It took nine minutes. Jun-ho says his index would have made it forty seconds. I said I liked the nine; I was looking at everybody else on the way.\"" },
    { when: BEF(9), say: "mikoto", text: "\"Orientation's at nine. I've been to the Lecture Hall twice already to check it's there. It's there. It's big. There's a hologram table in the pit the size of a boat.\"" },
    { when: AFT(9), say: "mikoto", text: "\"Orientation took the whole morning. I took eleven pages of notes and one page of worries, which is very good for me. Usually it's the other way round.\"" },
    Object.assign({}, LEARN("mikoto_3"), { when: AFT(9) }),
    { choice: [
      { text: "\"Want to walk over together?\"", when: BEF(9), steps: [{ say: "rowan", text: "\"Want to walk over together?\"" }, { say: "mikoto", text: "\"Yes! Yes. Please. Sorry, I said yes three times. One of them was for Mrs. Pemberton.\"" }, AFF("mikoto", 2, "Offered to walk to Orientation with him")] },
      { text: "\"Nine minutes isn't bad.\"", steps: [{ say: "rowan", text: "\"Nine minutes isn't bad.\"" }, { say: "mikoto", text: "\"It isn't, is it? Ebi found himself in one. He didn't even look pleased. He looked like a man reading a bus timetable.\"" }, AFF("mikoto", 1, "Liked his nine minutes")] }] },
    { flag: "talk_mikoto_day2_seen" },
    { time: 5 },
    { end: true },
    { label: "meet" },
    { say: "mikoto", alias: AL.mikoto, text: "\"Sorry! Sorry. You're Rowan Vance, they read it out, I wrote it down. Mikoto. Yamaguchi. If I laugh, it's because I'm nervous. It isn't you.\"" },
    LEARN("mikoto_2"),
    MET("mikoto", FULL.mikoto),
    { jump: "main" },
    { label: "again" },
    { say: "mikoto", text: "\"Sorry! Hi! Still on the board. I checked again.\"" },
    { time: 2 }
  ]
});

scene("talk_mikoto_classes", {
  steps: [
    VIEW,
    { when: F("talk_mikoto_classes_seen"), jump: "again" },
    { when: NEW("mikoto"), jump: "meet" },
    { label: "main" },
    { when: D3, say: "mikoto", text: "\"Lore and History! Professor Ashdown says every card has a story under it, and we're to trust the stories about as far as we can throw the Founder.\" A giggle. \"I don't think it was a joke. I laughed anyway. She looked at me. I've written down 'the look'.\"" },
    Object.assign({}, LEARN("mikoto_2"), { when: D3 }),
    { when: D5, say: "mikoto", text: "\"Card Design! Chuck — sorry, they say just Chuck, it feels rude — took Jun-ho's first card and redesigned it on a napkin in front of everybody. Jun-ho said 'thank you, that's correct' and didn't speak until lunch.\"" },
    Object.assign({}, LEARN("junho_x_napkin_redesign"), { when: D5 }),
    Object.assign({}, WITNESS(["mikoto"], "junho_x_napkin_redesign"), { when: D5 }),
    { say: "mikoto", text: "\"My skeletons are in the lab drawer. They get up again, you see, when they die. Nothing's ever properly finished. I find that very calming.\"" },
    LEARN("mikoto_deck"),
    { choice: [
      { text: "\"Can I see them?\"", steps: [{ say: "rowan", text: "\"Can I see them?\"" }, { say: "mikoto", text: "\"Really? Oh. Oh, okay.\" He opens the notebook to a page of very small skeletons, each one labeled. \"That's Bonesy. That's Professor Bonesy. That's Bonesy's cousin, who's a bit of a disappointment.\"" }, LEARN("mikoto_10"), AFF("mikoto", 2, "Asked to see his skeletons"), NOTE("mikoto", "Draws his own skeleton cards and names every one: Bonesy, Professor Bonesy, Bonesy's disappointing cousin.")] },
      { text: "\"You laughed at a professor?\"", steps: [{ say: "rowan", text: "\"You laughed at a professor?\"" }, { say: "mikoto", text: "\"I didn't mean to! It comes out when I'm frightened, and she's very frightening, in a nice way. In a field-vest way.\"" }, LEARN("mikoto_2")] }] },
    { flag: "talk_mikoto_classes_seen" },
    { time: 5 },
    { end: true },
    { label: "meet" },
    { text: "A thin boy in round glasses, the sleeves of his gold jacket hanging past his knuckles, nearly walks into you and apologizes before either of you has stopped." },
    { say: "mikoto", alias: AL.mikoto, text: "\"Sorry! Sorry. You're Rowan Vance, they read it out, I wrote it down. Mikoto. Yamaguchi. If I laugh, it's because I'm nervous. It isn't you.\"" },
    LEARN("mikoto_2"),
    MET("mikoto", FULL.mikoto),
    { jump: "main" },
    { label: "again" },
    { say: "mikoto", text: "\"Bonesy says hello. Sorry. I say hello. Bonesy can't talk; he's a card.\"" },
    { time: 2 }
  ]
});

scene("talk_mikoto_club_fair", {
  steps: [
    VIEW,
    { when: F("talk_mikoto_club_fair_seen"), jump: "again" },
    { when: FAIR, text: (s) => MT("mikoto")(s) ? "Mikoto stands exactly between the gardening club and the swim squad, clutching a pen, with a sign-up sheet pointing at him from each direction." : "A thin boy in round glasses stands exactly between the gardening club and the swim squad, clutching a pen, with a sign-up sheet pointing at him from each direction." },
    { when: NEW("mikoto"), jump: "meet" },
    { label: "main" },
    { say: "mikoto", text: "\"I signed six sheets. Then I crossed out four, because I can't do six things well. I can barely do one. Ebi said it was the first sensible thing anybody had done all afternoon.\"" },
    LEARN("mikoto_x_two_clubs"),
    { say: "mikoto", text: (s) => ("\"I kept the Design Guild and the gardening club. " + (s.flags["met_trixie"] ? "Trixie" : "There's a girl in a striped shirt who") + " was asking the gardening table about bees, and she laughed at something I said. On purpose, I think. With me, not at me.\"") },
    LEARN("mikoto_x_two_clubs"),
    { choice: [
      { text: "\"Gardening? You?\"", steps: [{ say: "rowan", text: "\"Gardening? You?\"" }, { say: "mikoto", text: "\"I know. Plants are terrifying. They just sit there, deciding things.\" A giggle. \"But somebody has to name all the bee families, and I'm good at names. Everybody says so. Well. Two people.\"" }, LEARN("mikoto_x_two_clubs", "mikoto_10"), NOTE("mikoto", "Kept two clubs from the Club Fair: the Design Guild and, unexpectedly, the gardening club, after somebody there laughed with him about bees.")] },
      { text: "\"Two clubs is a good choice.\"", steps: [{ say: "rowan", text: "\"Two clubs is a good choice.\"" }, { say: "mikoto", text: "\"Is it? Thank you. I'll put 'good choice' on the list, with your name. You've got quite a lot of line on that page now.\"" }, LEARN("mikoto_x_nice_list"), AFF("mikoto", 1, "Said two was a good choice")] }] },
    { flag: "talk_mikoto_club_fair_seen" },
    { time: 5 },
    { end: true },
    { label: "meet" },
    { say: "mikoto", alias: AL.mikoto, text: "\"Sorry! Sorry. You're Rowan Vance, they read it out, I wrote it down. Mikoto. Yamaguchi. If I laugh, it's because I'm nervous. It isn't you.\"" },
    LEARN("mikoto_2"),
    MET("mikoto", FULL.mikoto),
    { jump: "main" },
    { label: "again" },
    { say: "mikoto", text: "\"Two sheets. Still two. I keep checking they haven't turned back into six.\"" },
    { time: 2 }
  ]
});

scene("talk_mikoto_bonfire", {
  steps: [
    VIEW,
    { when: F("talk_mikoto_bonfire_seen"), jump: "again" },
    { when: D5, text: (s) => MT("mikoto")(s) ? "Mikoto sits on a driftwood log at the edge of the firelight, holding a marshmallow on a stick at the exact distance from the flames that he has read about." : "A thin boy in round glasses sits on a driftwood log at the edge of the firelight, holding a marshmallow on a stick at the exact distance from the flames that he has read about." },
    { when: NEW("mikoto"), jump: "meet" },
    { label: "main" },
    { when: D5, say: "mikoto", text: "\"Everybody's here! All the dorms! Sunny came out of the sea and stood by the fire steaming. Cas is commentating the marshmallows, and mine's in the lead.\"" },
    Object.assign({}, LEARN("cas_1"), { when: D5 }),
    { when: D5, say: "mikoto", text: "\"There's a talking shell at nine. You hold it and say something true. I've got a true thing about the ferry, and a truer one I'm not going to say.\"" },
    { when: D5, choice: [
      { text: "\"Tell me the truer one.\"", steps: [{ say: "rowan", text: "\"Tell me the truer one.\"" }, { say: "mikoto", text: "\"Later! After the shell. If I've still got the nerve. I've only got one nerve, and it's being used for the marshmallow.\"" }] },
      { text: "Toast a marshmallow next to him.", steps: [{ text: "You find a stick. He shows you, very seriously, the correct distance. Yours catches fire at once. He laughs, and for once he does not apologize for it." }, AFF("mikoto", 1, "Sat with him at the fire")] }] },
    { when: D6, say: "mikoto", text: "\"The fire! Were you there? I held the shell. I said the ferry thing. Nathan's story was forty minutes long and about a goat, and nobody stopped him, and that was the nicest part.\"" },
    { when: D6, choice: [
      { text: "\"I was there. Your ferry story was good.\"", steps: [{ say: "rowan", text: "\"I was there. Your ferry story was good.\"" }, { say: "mikoto", text: "\"You heard it? Oh no. Oh, good. Both.\"" }, AFF("mikoto", 1, "Liked his story at the fire")] },
      { text: "\"I missed it. What was the truer thing?\"", steps: [{ say: "rowan", text: "\"I missed it. What was the truer thing?\"" }, { say: "mikoto", text: "\"I said I wasn't going to say it!\" A giggle, and then, very fast: \"It's that I like it here. That's all. It's so small it sounds like nothing. I've never been able to say it about anywhere.\"" }, LEARN("mikoto_x_likes_it_here"), AFF("mikoto", 2, "Asked, and listened"), NOTE("mikoto", "The true thing he did not say at the bonfire: he likes it here, which he has never been able to say about anywhere.")] }] },
    { flag: "talk_mikoto_bonfire_seen" },
    { time: 5 },
    { end: true },
    { label: "meet" },
    { say: "mikoto", alias: AL.mikoto, text: "\"Sorry! Sorry. You're Rowan Vance, they read it out, I wrote it down. Mikoto. Yamaguchi. If I laugh, it's because I'm nervous. It isn't you.\"" },
    LEARN("mikoto_2"),
    MET("mikoto", FULL.mikoto),
    { jump: "main" },
    { label: "again" },
    { say: "mikoto", text: "\"Still the right distance. Still not on fire. Sorry. I'm very proud.\"" },
    { time: 2 }
  ]
});

scene("talk_mikoto_town", {
  steps: [
    VIEW,
    { when: F("talk_mikoto_town_seen"), jump: "again" },
    { when: NM, text: (s) => MT("mikoto")(s) ? "At the Night Market Mikoto holds a paper cone of something sugared and bright, keeping his back very carefully between it and the gull on the roof of the stall." : "At the Night Market a thin boy in round glasses holds a paper cone of something sugared and bright, keeping his back very carefully between it and the gull on the roof of the stall." },
    { when: NEW("mikoto"), jump: "meet" },
    { label: "main" },
    { say: "mikoto", text: "\"Port Mulligan! There's a shop that sells only sleeves. *Only sleeves!* Jun-ho went in and came out very quiet, like after church.\"" },
    { when: OR(NM, D7), say: "mikoto", text: "\"And at the end of the market a woman reads your deck for five credits. I didn't, I'm not brave, but Marit did, and she came out and said it was 'tragically vague', and she was delighted.\"" },
    Object.assign({}, LEARN("marit_x_deck_reading"), { when: OR(NM, D7) }),
    Object.assign({}, TELL("mikoto", "marit_x_deck_reading"), { when: OR(NM, D7) }),
    { choice: [
      { text: "\"Did the gull come to town with you?\"", steps: [{ say: "rowan", text: "\"Did the gull come to town with you?\"" }, { say: "mikoto", text: "\"On the cart! On the *roof* of the cart! The driver said 'is that yours?' and I said 'it's complicated'.\" He looks amazed at himself. \"I've never said that about anything.\"" }, LEARN("mikoto_x_gull_pemberton"), AFF("mikoto", 1, "Asked after Mrs. Pemberton")] },
      { text: "\"Have your deck read. I'll stand next to you.\"", when: NM, steps: [{ say: "rowan", text: "\"Have your deck read. I'll stand next to you.\"" }, { say: "mikoto", text: "\"Would you? No. No. Yes?\" A long, wobbling pause. \"...Next time. Put it on the list for next time. That's two of us on it.\"" }, AFF("mikoto", 1, "Offered to stand next to him")] }] },
    { flag: "talk_mikoto_town_seen" },
    { time: 5 },
    { end: true },
    { label: "meet" },
    { say: "mikoto", alias: AL.mikoto, text: "\"Sorry! Sorry. You're Rowan Vance, they read it out, I wrote it down. Mikoto. Yamaguchi. If I laugh, it's because I'm nervous. It isn't you.\"" },
    LEARN("mikoto_2"),
    MET("mikoto", FULL.mikoto),
    { jump: "main" },
    { label: "again" },
    { say: "mikoto", text: "\"The cone's empty. Mrs. Pemberton had the last bit. I didn't let her; she took it. That's different.\"" },
    { time: 2 }
  ]
});

scene("talk_mikoto_beach", {
  steps: [
    VIEW,
    { when: F("talk_mikoto_beach_seen"), jump: "again" },
    { text: (s) => MT("mikoto")(s) ? "Mikoto sits under a borrowed umbrella with his trousers rolled to the knee and his bare feet in the sand, which he regards with deep suspicion." : "A thin boy in round glasses sits under a borrowed umbrella with his trousers rolled to the knee and his bare feet in the sand, which he regards with deep suspicion." },
    { when: NEW("mikoto"), jump: "meet" },
    { label: "main" },
    { say: "mikoto", text: "\"Sunny's lifeguarding. She blew the whistle at me for going in up to my ankles. She said it was 'to get me used to the sound'. I'm used to it. I'm very used to it.\"" },
    { say: "mikoto", text: "\"There's volleyball. I'm keeping score. It's the only job where nobody hits you with the ball. They can. They mostly don't.\"" },
    { choice: [
      { text: "\"Come in up to the knees. I'll go first.\"", steps: [{ say: "rowan", text: "\"Come in up to the knees. I'll go first.\"" }, { say: "mikoto", text: "\"Knees. Okay. Knees. If I laugh, it's the cold.\"" }, { text: "It is the cold, mostly. He laughs the whole way in, and does not apologize once." }, AFF("mikoto", 2, "Took him into the sea, up to the knees")] },
      { text: "\"Who's winning?\"", steps: [{ say: "rowan", text: "\"Who's winning?\"" }, { say: "mikoto", text: "\"The tall Commons boy, Baylee, by eleven. But he's going red in real time, so really it's the sun.\"" }] }] },
    { flag: "talk_mikoto_beach_seen" },
    { time: 5 },
    { end: true },
    { label: "meet" },
    { say: "mikoto", alias: AL.mikoto, text: "\"Sorry! Sorry. You're Rowan Vance, they read it out, I wrote it down. Mikoto. Yamaguchi. If I laugh, it's because I'm nervous. It isn't you.\"" },
    LEARN("mikoto_2"),
    MET("mikoto", FULL.mikoto),
    { jump: "main" },
    { label: "again" },
    { say: "mikoto", text: "\"Knees. I did knees. It's on the list with a star.\"" },
    { time: 2 }
  ]
});

scene("talk_mikoto_week2", {
  steps: [
    VIEW,
    { when: F("talk_mikoto_week2_seen"), jump: "again" },
    { when: NEW("mikoto"), jump: "meet" },
    { label: "main" },
    { when: F("mikoto_rowrow"), say: "mikoto", text: "\"Row-Row! Sorry. Hi.\"" },
    Object.assign({}, LEARN("mikoto_habit"), { when: F("mikoto_rowrow") }),
    { say: "mikoto", text: "\"The printed sheet! I went down three places and then up five, so I'm up two, which Maggie says is 'statistically a shrug'. Sorry. Magnus. He says I'm not to call him Maggie.\"" },
    LEARN("mikoto_1"),
    { say: "mikoto", text: "\"And I've got a timetable now. Ebi made me one. It's the same as his, but with the five o'clock crossed out and 'Mikoto: seven' written in. He didn't say anything. He just left it on the line.\"" },
    LEARN("eberhart_x_timetable_for_mikoto", "mikoto_like_8"),
    FEEL("mikoto", "eberhart", 1, "Eberhart made him his own timetable"),
    NOTE("mikoto", "Eberhart made him a timetable, copied from his own, with the five o'clock crossed out and \"Mikoto: seven\" written in."),
    { choice: [
      { text: "\"That's a kind thing to do.\"", steps: [{ say: "rowan", text: "\"That's a kind thing to do.\"" }, { say: "mikoto", text: "\"I know! I laughed when I saw it, and then I had to sit down for a bit. It's pinned on my side. Square. He'd want it square.\"" }, AFF("mikoto", 1, "Saw the kindness in it too")] },
      { text: "\"Ebi, though?\"", steps: [{ say: "rowan", text: "\"Ebi, though?\"" }, { say: "mikoto", text: "\"It slipped out! Eleven coins in the cup this week. That's better than last week. Last week was nineteen.\"" }, LEARN("mikoto_x_coin_cup")] }] },
    { flag: "talk_mikoto_week2_seen" },
    { time: 5 },
    { end: true },
    { label: "meet" },
    { text: "A thin boy in round glasses, the sleeves of his gold jacket hanging past his knuckles, nearly walks into you and apologizes before either of you has stopped." },
    { say: "mikoto", alias: AL.mikoto, text: "\"Sorry! Sorry. You're Rowan Vance, they read it out, I wrote it down. Mikoto. Yamaguchi. If I laugh, it's because I'm nervous. It isn't you.\"" },
    LEARN("mikoto_2"),
    MET("mikoto", FULL.mikoto),
    { jump: "main" },
    { label: "again" },
    { say: "mikoto", text: "\"Seven o'clock. It says so on the card. I'm early. That's new.\"" },
    { time: 2 }
  ]
});

scene("talk_teobalt_post_placement", {
  steps: [
    VIEW,
    { when: F("talk_teobalt_post_placement_seen"), jump: "again" },
    { text: (s) => MT("teobalt")(s) ? "Teobalt stands on the sand behind the bungalow row with his clipboard held level, looking up at a roof with the expression of a doctor reading an X-ray." : "A boy in a long red coat stands on the sand behind the bungalow row with his clipboard held level, looking up at a roof with the expression of a doctor reading an X-ray." },
    { when: NEW("teobalt"), jump: "meet" },
    { label: "main" },
    { say: "teobalt", text: "\"Rowan. Two things. One: bungalow four has a loose sheet over the porch. Two: so has three. Three is confidential until I know whether it's all of them.\"" },
    LEARN("teobalt_habit", "teobalt_x_roof_list"),
    { say: "teobalt", text: "\"My placements went two and one. I lost the last to my roommate.\" For a man with a clipboard, he sounds almost delighted. \"Jun-ho has already sent me notes on it. Numbered. I've sent notes on his notes.\"" },
    LEARN("teobalt_x_placement", "junho_x_rooms_with_teobalt", "junho_x_placement", "junho_8"),
    { when: RW, say: "teobalt", text: (s) => ("\"And you went " + P(s).rec + ". I had you a line lower in my estimate. I've moved you. No, you may not see the estimate.\"") },
    { when: RL, say: "teobalt", text: (s) => ("\"You went " + P(s).rec + ". Three games are not a line. I've said so to several people today, and I'll say it to you.\"") },
    TELL("teobalt", "rowan_x_placement_record"),
    { choice: [
      { text: "\"Which bungalow leaks worst?\"", steps: [{ say: "rowan", text: "\"Which bungalow leaks worst?\"" }, { say: "teobalt", text: "\"I won't know until it rains. So I asked Mama Odalys when it rains.\" A pause. \"She said, 'When it wants to.' I've written that down as a provisional time.\"" }, LEARN("teobalt_x_roof_list"), AFF("teobalt", 1, "Took his roof list seriously"), NOTE("teobalt", "Is listing every roof on the Commons row, since nobody else has. Mama Odalys told him it rains \"when it wants to\".")] },
      { text: "\"Need a hand with the list?\"", steps: [{ say: "rowan", text: "\"Need a hand with the list?\"" }, { say: "teobalt", text: "\"Yes.\" At once; it seems to surprise him. \"Hold the clipboard level while I look. That's the job. You're teal.\"" }, LEARN("teobalt_x_teal"), AFF("teobalt", 2, "Offered to help with the list")] }] },
    { flag: "talk_teobalt_post_placement_seen" },
    { time: 5 },
    { end: true },
    { label: "meet" },
    { say: "teobalt", alias: AL.teobalt, text: "\"Mr. Vance. The one name on the passenger list in ink.\" He clicks his pen and stows it behind his ear. \"Teobalt Fullington, Rare Hall. I had you down already. Now I have you down with a face.\"" },
    LEARN("teobalt_x_pen_click"),
    TELL("teobalt", "rowan_x_wildcard"),
    MET("teobalt", FULL.teobalt),
    { jump: "main" },
    { label: "again" },
    { say: "teobalt", text: "\"Bungalow five, also loose. That's a trend. I'll inform the trend.\"" },
    { time: 2 }
  ]
});

scene("talk_teobalt_evening1", {
  steps: [
    VIEW,
    { when: F("talk_teobalt_evening1_seen"), jump: "again" },
    { when: NEW("teobalt"), jump: "meet" },
    { label: "main" },
    { say: "teobalt", text: "\"Rare Hall dined at half past six, in a room with a carpet. I ate quickly and came out to finish the Quad. A hundred and ninety paces corner to corner, both diagonals now.\"" },
    LEARN("teobalt_x_measures"),
    { say: "teobalt", text: "\"The Commons fed eighteen people tonight off one stove. I could hear it from the road. I'm adding the kitchen to my list. Not because it's broken. Because it isn't, and it ought to be on a list that says so.\"" },
    { choice: [
      { text: "\"You're going to look after the Commons, aren't you?\"", steps: [{ say: "rowan", text: "\"You're going to look after the Commons, aren't you?\"" }, { say: "teobalt", text: "\"Somebody ought to. It isn't my dorm.\" He clicks the pen. \"That's no reason. I checked. I checked twice.\"" }, LEARN("teobalt_x_looks_after_commons"), AFF("teobalt", 1, "Saw what he meant to do"), NOTE("teobalt", "Means to look after the Commons row although it is not his dorm; he \"checked twice\" that this was no reason not to.")] },
      { text: "\"Get some sleep, Teobalt.\"", steps: [{ say: "rowan", text: "\"Get some sleep, Teobalt.\"" }, { say: "teobalt", text: "\"At eleven. It's on the rota.\" A pause. \"Thank you. People don't often say it as if they mean it.\"" }, LEARN("teobalt_like_7"), AFF("teobalt", 1, "Told him to rest, and meant it")] }] },
    { flag: "talk_teobalt_evening1_seen" },
    { time: 5 },
    { end: true },
    { label: "meet" },
    { say: "teobalt", alias: AL.teobalt, text: "\"Mr. Vance. The one name on the passenger list in ink.\" He clicks his pen and stows it behind his ear. \"Teobalt Fullington, Rare Hall. I had you down already. Now I have you down with a face.\"" },
    LEARN("teobalt_x_pen_click"),
    TELL("teobalt", "rowan_x_wildcard"),
    MET("teobalt", FULL.teobalt),
    { jump: "main" },
    { label: "again" },
    { say: "teobalt", text: "\"A hundred and ninety. Still. The Quad is very consistent. I approve of the Quad.\"" },
    { time: 2 }
  ]
});

scene("talk_teobalt_day2", {
  steps: [
    VIEW,
    { when: F("talk_teobalt_day2_seen"), jump: "again" },
    { when: BOARD, text: (s) => MT("teobalt")(s) ? "Teobalt stands a little in front of the board with his clipboard, ticking names as they clatter into place, as if the board might otherwise lose some." : "A boy in a long red coat stands a little in front of the board with his clipboard, ticking names as they clatter into place, as if the board might otherwise lose some." },
    { when: NEW("teobalt"), jump: "meet" },
    { label: "main" },
    { say: "teobalt", text: "\"A hundred and forty-four. I counted them in as they came up. All present.\" A small, private satisfaction. \"The board doesn't need me. It's nice to be sure.\"" },
    LEARN("teobalt_x_measures"),
    { when: BEF(9), say: "teobalt", text: "\"Orientation at nine, then tours by dorm from the fountain at eleven. The Commons tour has the longest walk and the shortest guide. I've told the guide. She said, 'Thanks, Fullington.' She knew my name. I'm not sure how I feel about that.\"" },
    { when: AFT(9), say: "teobalt", text: "\"Orientation ran nine minutes over. I timed it. I don't blame the Chancellor. Nine minutes is the length of a good argument.\"" },
    Object.assign({}, LEARN("teobalt_x_measures"), { when: AFT(9) }),
    { choice: [
      { text: "\"Any rota for today?\"", steps: [{ say: "rowan", text: "\"Any rota for today?\"" }, { say: "teobalt", text: "\"Three things. One: Orientation. Two: the tour. Three: lunch, which I've put on the rota for everybody who forgets lunch.\" He glances at you. \"You're on it. Teal.\"" }, LEARN("teobalt_habit", "teobalt_x_rotas", "teobalt_x_teal")] },
      { text: "\"How's the room document?\"", when: F("rel_junho_teobalt"), steps: [{ say: "rowan", text: "\"How's the room document?\"" }, { say: "teobalt", text: "\"Version seven. There's a section now called 'Sounds'. Jun-ho hums when he's sorting; I click my pen. We've agreed that we'll both stop, and neither of us has.\"" }, LEARN("junho_3", "junho_x_rooms_with_teobalt", "teobalt_x_pen_click"), AFF("teobalt", 1, "Asked after the room document"), NOTE("teobalt", "His room document with Jun-ho is on version seven and has a section called \"Sounds\".")] }] },
    { flag: "talk_teobalt_day2_seen" },
    { time: 5 },
    { end: true },
    { label: "meet" },
    { say: "teobalt", alias: AL.teobalt, text: "\"Mr. Vance. The one name on the passenger list in ink.\" He clicks his pen and stows it behind his ear. \"Teobalt Fullington, Rare Hall. I had you down already. Now I have you down with a face.\"" },
    LEARN("teobalt_x_pen_click"),
    TELL("teobalt", "rowan_x_wildcard"),
    MET("teobalt", FULL.teobalt),
    { jump: "main" },
    { label: "again" },
    { say: "teobalt", text: "\"Still a hundred and forty-four. I checked at noon. Item: steady.\"" },
    { time: 2 }
  ]
});

scene("talk_teobalt_classes", {
  steps: [
    VIEW,
    { when: F("talk_teobalt_classes_seen"), jump: "again" },
    { when: NEW("teobalt"), jump: "meet" },
    { label: "main" },
    { say: "teobalt", text: "\"First lectures. Three things.\" Three fingers. \"One: the Lecture Hall seats two hundred, and the whole Game Design year sat in the first four rows, because Jun-ho sat there first.\"" },
    LEARN("teobalt_habit"),
    { say: "teobalt", text: "\"Two: Ms. Kirishima reads the roll in exactly ninety seconds. Three: I've started a list of what nobody has explained yet. It's longer than the list of what they have.\"" },
    LEARN("teobalt_x_unexplained_list"),
    { choice: [
      { text: "\"What's at the top?\"", steps: [{ say: "rowan", text: "\"What's at the top?\"" }, { say: "teobalt", text: "\"Where the student body is told things. There's a council, there's a board, there's a Charter. There isn't a noticeboard that says what changed.\" He taps the pen. \"I don't like it when nobody knows what changed.\"" }, LEARN("teobalt_x_unexplained_list", "teobalt_dislike_4"), AFF("teobalt", 1, "Asked about his list"), NOTE("teobalt", "Keeps a list of everything nobody at the Academy has explained yet. At the top: there is no noticeboard that says what changed.")] },
      { text: "\"You'll end up on the council.\"", steps: [{ say: "rowan", text: "\"You'll end up on the council.\"" }, { say: "teobalt", text: "\"Don't. People say that like a threat.\" But he writes something down, very small, at the edge of the page." }] }] },
    { flag: "talk_teobalt_classes_seen" },
    { time: 5 },
    { end: true },
    { label: "meet" },
    { say: "teobalt", alias: AL.teobalt, text: "\"Mr. Vance. The one name on the passenger list in ink.\" He clicks his pen and stows it behind his ear. \"Teobalt Fullington, Rare Hall. I had you down already. Now I have you down with a face.\"" },
    LEARN("teobalt_x_pen_click"),
    TELL("teobalt", "rowan_x_wildcard"),
    MET("teobalt", FULL.teobalt),
    { jump: "main" },
    { label: "again" },
    { say: "teobalt", text: "\"Item four: why the Lecture Hall clock is two minutes slow. I'm asking nobody. I'm just watching it.\"" },
    { time: 2 }
  ]
});

scene("talk_teobalt_club_fair", {
  steps: [
    VIEW,
    { when: F("talk_teobalt_club_fair_seen"), jump: "again" },
    { when: FAIR, text: (s) => MT("teobalt")(s) ? "Teobalt stands at the heart of the Club Fair with two clipboards, his own and one stenciled COUNCIL · EVENTS, directing traffic round the fountain." : "A boy in a long red coat stands at the heart of the Club Fair with two clipboards, his own and one stenciled COUNCIL · EVENTS, directing traffic round the fountain." },
    { when: NEW("teobalt"), jump: "meet" },
    { label: "main" },
    { when: FAIR, say: "teobalt", text: "\"The events secretary handed me her clipboard for 'one minute' at half past two.\" He checks his watch. \"She's at the cake stall. I have moved three stalls, settled a border dispute and confiscated a megaphone.\"" },
    { when: NOT(FAIR), say: "teobalt", text: "\"The events secretary handed me her clipboard at the fair for 'one minute'. I gave it back at five with the fair finished, three stalls moved and one megaphone confiscated.\"" },
    LEARN("teobalt_x_ran_club_fair"),
    { say: "teobalt", text: (s) => ("\"The megaphone was " + (s.flags["met_hedda"] ? "Hedda's" : "a girl with a petition's") + ". She had it back at five, with a receipt. I don't confiscate without a receipt.\"") },
    Object.assign({}, LEARN("hedda_1"), { when: F("met_hedda") }),
    { say: "teobalt", text: "\"I haven't joined anything. Everything there needs a rota, and if I join one, the others will know.\"" },
    { choice: [
      { text: "\"Join the Judge Circle. Noor would find you a use.\"", steps: [{ say: "rowan", text: "\"Join the Judge Circle. Noor would find you a use.\"" }, { say: "teobalt", text: "\"Miss Al-Sayed doesn't have a rota. She has a Charter.\" A small pause. \"I might. For the minutes. Somebody ought to keep accurate minutes.\"" }, LEARN("teobalt_x_judge_circle_minutes"), NOTE("teobalt", "Is thinking of joining the Judge Circle, \"for the minutes\".")] },
      { text: "\"Did you give Pilar her clipboard back in one piece?\"", steps: [{ say: "rowan", text: "\"Did you give Pilar her clipboard back in one piece?\"" }, { say: "teobalt", text: "\"Better than one piece. It has tabs now.\" He looks very slightly guilty. \"That was the arrangement, whether she knew it or not.\"" }, AFF("teobalt", 1, "Appreciated the tabs")] }] },
    { flag: "talk_teobalt_club_fair_seen" },
    { time: 5 },
    { end: true },
    { label: "meet" },
    { say: "teobalt", alias: AL.teobalt, text: "\"Mr. Vance. The one name on the passenger list in ink.\" He clicks his pen and stows it behind his ear. \"Teobalt Fullington, Rare Hall. I had you down already. Now I have you down with a face.\"" },
    LEARN("teobalt_x_pen_click"),
    TELL("teobalt", "rowan_x_wildcard"),
    MET("teobalt", FULL.teobalt),
    { jump: "main" },
    { label: "again" },
    { say: "teobalt", text: "\"Megaphone, returned. Receipt, signed. Item: closed.\"" },
    { time: 2 }
  ]
});

scene("talk_teobalt_bonfire", {
  steps: [
    VIEW,
    { when: F("talk_teobalt_bonfire_seen"), jump: "again" },
    { when: D5, text: (s) => MT("teobalt")(s) ? "Teobalt stands by the woodpile with a sheet of paper headed FIRE ROTA, assigning logs." : "A boy in a long red coat stands by the woodpile with a sheet of paper headed FIRE ROTA, assigning logs." },
    { when: NEW("teobalt"), jump: "meet" },
    { label: "main" },
    { when: D5, say: "teobalt", text: "\"The Commons asked nobody to organize this. That's exactly why it needs organizing.\" He hands a log to a passing second-year without looking up. \"Thank you. Thursday.\"" },
    Object.assign({}, LEARN("teobalt_x_rotas"), { when: D5 }),
    { when: D5, say: "teobalt", text: "\"Firelight duels at a quarter past eight, the talking shell at nine, embers about ten. I didn't write the program. I only put it on paper, so it would happen.\"" },
    { when: D5, choice: [
      { text: "\"Sit down. Somebody else can do the wood.\"", steps: [{ say: "rowan", text: "\"Sit down. Somebody else can do the wood.\"" }, { say: "teobalt", text: "\"Sit?\" As if the word were in a foreign alphabet. Then, very carefully, he sits on the end of a log. \"Four minutes. I'll sit four minutes.\"" }, LEARN("teobalt_like_7"), AFF("teobalt", 2, "Told him to sit down, and meant it")] },
      { text: "\"What's my job?\"", steps: [{ say: "rowan", text: "\"What's my job?\"" }, { say: "teobalt", text: "\"Teal: marshmallows. Keep them away from Mr. Abernathy. He commentates them and forgets to eat them.\"" }, LEARN("cas_1")] }] },
    { when: D6, say: "teobalt", text: "\"The fire went to schedule within four minutes. That's the Commons for you: no rota, and somehow on time.\" He sounds personally moved by it." },
    Object.assign({}, LEARN("teobalt_x_bonfire_on_time"), { when: D6 }),
    { when: D6, say: "teobalt", text: "\"Somebody held the shell for forty minutes. I didn't stop him. A schedule is for the people in it, not the other way round.\"" },
    Object.assign({}, NOTE("teobalt", "Was moved that the Commons bonfire ran to schedule \"within four minutes\" without a rota."), { when: D6 }),
    { flag: "talk_teobalt_bonfire_seen" },
    { time: 5 },
    { end: true },
    { label: "meet" },
    { say: "teobalt", alias: AL.teobalt, text: "\"Mr. Vance. The one name on the passenger list in ink.\" He clicks his pen and stows it behind his ear. \"Teobalt Fullington, Rare Hall. I had you down already. Now I have you down with a face.\"" },
    LEARN("teobalt_x_pen_click"),
    TELL("teobalt", "rowan_x_wildcard"),
    MET("teobalt", FULL.teobalt),
    { jump: "main" },
    { label: "again" },
    { say: "teobalt", text: "\"Embers by ten. As planned. As hoped. The two aren't always the same.\"" },
    { time: 2 }
  ]
});

scene("talk_teobalt_town", {
  steps: [
    VIEW,
    { when: F("talk_teobalt_town_seen"), jump: "again" },
    { when: AND(D6, BEF(12)), text: (s) => MT("teobalt")(s) ? "Beside the lodge at the main gate Teobalt sits on a folding chair with the sign-out book on his knees and a pen behind each ear." : "Beside the lodge at the main gate a boy in a long red coat sits on a folding chair with the sign-out book on his knees and a pen behind each ear." },
    { when: NEW("teobalt"), jump: "meet" },
    { label: "main" },
    { when: AND(D6, BEF(12)), say: "teobalt", text: "\"Shuttle carts to Port Mulligan on the hour, nine to twelve. The porter keeps the book. I keep it with him, because the porter has a bad knee and says he hasn't.\"" },
    Object.assign({}, LEARN("teobalt_x_sign_out_book"), { when: AND(D6, BEF(12)) }),
    { when: D6, say: "teobalt", text: "\"Last cart back at half past nine. The gate shuts at ten. I've written both on the back of every first-year hand that would let me. Eleven hands. Eloise asked for both of hers.\"" },
    Object.assign({}, LEARN("teobalt_x_sign_out_book", "eloise_x_writes_on_hand"), { when: D6 }),
    Object.assign({}, TELL("teobalt", "eloise_x_writes_on_hand"), { when: D6 }),
    { when: D7, say: "teobalt", text: "\"Yesterday's sign-out book balanced. Forty-one out, forty-one back, three of them carrying lanterns from the Night Market that I didn't ask about.\"" },
    { choice: [
      { text: "\"Are you going into town yourself?\"", steps: [{ say: "rowan", text: "\"Are you going into town yourself?\"" }, { say: "teobalt", text: "\"For one hour. I have a list.\" He shows you: STAPLES. RED INK. A STAPLER (MINE, IF FOUND)." }, LEARN("teobalt_x_lost_stapler", "teobalt_like_5"), NOTE("teobalt", "Still looking for his stapler. His town list says: \"A STAPLER (MINE, IF FOUND).\"")] },
      { text: "Hold out your hand for the times.", when: D6, steps: [{ text: "He writes 21:30 and 22:00 on the back of your hand in very neat figures, then a third word, smaller: TEAL." }, LEARN("teobalt_x_teal"), { say: "teobalt", text: "\"So you'll know whose list you're on.\"" }, AFF("teobalt", 1, "Let him write the times on his hand")] }] },
    { flag: "talk_teobalt_town_seen" },
    { time: 5 },
    { end: true },
    { label: "meet" },
    { say: "teobalt", alias: AL.teobalt, text: "\"Mr. Vance. The one name on the passenger list in ink.\" He clicks his pen and stows it behind his ear. \"Teobalt Fullington, Rare Hall. I had you down already. Now I have you down with a face.\"" },
    LEARN("teobalt_x_pen_click"),
    TELL("teobalt", "rowan_x_wildcard"),
    MET("teobalt", FULL.teobalt),
    { jump: "main" },
    { label: "again" },
    { say: "teobalt", text: "\"Twenty-one thirty. It's on your hand. I can see it from here.\"" },
    { time: 2 }
  ]
});

scene("talk_teobalt_beach", {
  steps: [
    VIEW,
    { when: F("talk_teobalt_beach_seen"), jump: "again" },
    { text: (s) => MT("teobalt")(s) ? "Teobalt sits at a towel table under the only umbrella on the beach set square to the sun, with a bottle of sun cream and a list in front of him." : "A boy in a long red coat sits at a towel table under the only umbrella on the beach set square to the sun, with a bottle of sun cream and a list in front of him." },
    { when: NEW("teobalt"), jump: "meet" },
    { label: "main" },
    { say: "teobalt", text: "\"Lifeguard on duty from two till five. Miss Aldane is very good. She's blown the whistle at me twice, and I was on dry land both times. She says it's 'to keep me honest'.\"" },
    { say: "teobalt", text: "\"I've drawn up a sun-cream rota. Nobody has signed it. Everybody has used the sun cream. That's a success that doesn't look like one.\"" },
    LEARN("teobalt_x_rotas"),
    { choice: [
      { text: "Sign the rota.", steps: [{ text: "You write your name in the teal column. He looks at it for slightly too long." }, { say: "teobalt", text: "\"Thank you. You're the first. The first is always the hardest one to get.\"" }, AFF("teobalt", 2, "Signed the sun-cream rota")] },
      { text: "\"Are you going in the water?\"", steps: [{ say: "rowan", text: "\"Are you going in the water?\"" }, { say: "teobalt", text: "\"Later. When it's less... populated.\" His eyes go, very briefly, to the far end of the cove, toward the tide pools. Then back to the list. \"Later.\"" }, LEARN("teobalt_x_avoids_crowded_water")] }] },
    { flag: "talk_teobalt_beach_seen" },
    { time: 5 },
    { end: true },
    { label: "meet" },
    { say: "teobalt", alias: AL.teobalt, text: "\"Mr. Vance. The one name on the passenger list in ink.\" He clicks his pen and stows it behind his ear. \"Teobalt Fullington, Rare Hall. I had you down already. Now I have you down with a face.\"" },
    LEARN("teobalt_x_pen_click"),
    TELL("teobalt", "rowan_x_wildcard"),
    MET("teobalt", FULL.teobalt),
    { jump: "main" },
    { label: "again" },
    { say: "teobalt", text: "\"One signature. Teal. It's a column now.\"" },
    { time: 2 }
  ]
});

scene("talk_teobalt_week2", {
  steps: [
    VIEW,
    { when: F("talk_teobalt_week2_seen"), jump: "again" },
    { when: NEW("teobalt"), jump: "meet" },
    { label: "main" },
    { say: "teobalt", text: "\"The printed sheet goes up on Mondays at a quarter to eight. I was there at twenty to. Three people were already there, and one of them was Jun-ho, holding his index.\"" },
    { say: "teobalt", text: "\"Room inspection on the fourteenth. I'm on the panel for the Commons. Tell bungalow seven: corners. It's always the corners.\"" },
    LEARN("teobalt_x_inspection_panel"),
    TELL("teobalt", "rowan_x_bungalow7"),
    { when: (s) => s.day >= 9, say: "teobalt", text: "\"The council made me a cake on Tuesday shaped like a clipboard. I'd scheduled eleven minutes for it. It took fourteen.\" A pause. \"I've moved the three minutes to 'things I'll allow'.\"" },
    Object.assign({}, LEARN("teobalt_x_birthday"), { when: (s) => s.day >= 9 }),
    { choice: [
      { text: "\"Isn't tomorrow your birthday?\"", when: AND(D8, NF("talk_teobalt_bday")), steps: [{ say: "rowan", text: "\"Isn't tomorrow your birthday?\"" }, { say: "teobalt", text: "\"Who told you?\" It is not a question. \"...Cas. Cas told you. Cas tells the fountain everything.\"" }, LEARN("teobalt_x_birthday", "cas_x_tells_fountain"), AFF("teobalt", 1, "Knew about his birthday"), { flag: "talk_teobalt_bday" }] },
      { text: "\"Happy birthday, Teobalt. Late.\"", when: AND((s) => s.day >= 9, NF("talk_teobalt_bday")), steps: [{ say: "rowan", text: "\"Happy birthday, Teobalt. Late.\"" }, { say: "teobalt", text: "\"It was on Tuesday —\" He stops. \"Thank you. Late is still on the list. It's on the good part.\"" }, LEARN("teobalt_x_birthday"), AFF("teobalt", 2, "Remembered his birthday"), { flag: "talk_teobalt_bday" }] },
      { text: "\"Corners. Got it.\"", steps: [{ say: "rowan", text: "\"Corners. Got it.\"" }, { say: "teobalt", text: "\"And under the beds. Mr. Whisper's side especially. I've seen Mr. Whisper's side through a window. I'm sorry I have.\"" }] }] },
    { flag: "talk_teobalt_week2_seen" },
    { time: 5 },
    { end: true },
    { label: "meet" },
    { say: "teobalt", alias: AL.teobalt, text: "\"Mr. Vance. The one name on the passenger list in ink.\" He clicks his pen and stows it behind his ear. \"Teobalt Fullington, Rare Hall. I had you down already. Now I have you down with a face.\"" },
    LEARN("teobalt_x_pen_click"),
    TELL("teobalt", "rowan_x_wildcard"),
    MET("teobalt", FULL.teobalt),
    { jump: "main" },
    { label: "again" },
    { say: "teobalt", text: "\"Corners.\" He points the pen at you, kindly. \"And under the beds.\"" },
    { time: 2 }
  ]
});

scene("talk_junho_post_placement", {
  steps: [
    VIEW,
    { when: F("talk_junho_post_placement_seen"), jump: "again" },
    { text: (s) => MT("junho")(s) ? "Jun-ho sits on the edge of the path below the ladder board with his tablet on his knee, the stylus moving in small exact strokes. The board above him still shows only a hundred and six names." : "A neat boy with a stylus behind his ear sits on the edge of the path below the ladder board with his tablet on his knee, the stylus moving in small exact strokes. The board above him still shows only a hundred and six names." },
    { when: NEW("junho"), jump: "meet" },
    { label: "main" },
    { say: "junho", text: "\"Two and one. I lost the first to Eberhart, which was expected, and won the last against Teobalt, which wasn't.\"" },
    LEARN("junho_x_placement", "eberhart_x_placement", "teobalt_x_placement"),
    { say: "junho", text: "\"He shook my hand and said, 'Comment one: well played.' I've had comments two to nine since. They're all correct.\"" },
    LEARN("teobalt_habit"),
    { say: "junho", text: (s) => ("\"You went " + P(s).rec + ". Tomorrow at a quarter to eight they'll put you up there. I've worked out where.\" He turns the tablet face down. \"I won't tell you. You should get to find it. It's the one thing the board does well.\"") },
    TELL("junho", "rowan_x_placement_record"),
    { choice: [
      { text: "\"How's the index?\"", steps: [{ say: "rowan", text: "\"How's the index?\"" }, { say: "junho", text: "\"Version four. It has a pronunciation column now. I don't know why I added it. I expect to find out.\"" }, LEARN("junho_x_board_index"), AFF("junho", 1, "Asked after the index")] },
      { text: "\"You beat your own roommate. How's the room?\"", steps: [{ say: "rowan", text: "\"You beat your own roommate. How's the room?\"" }, { say: "junho", text: "\"Better. We've added a clause.\" He shows you: ROOM DOCUMENT v6 · §9 PLACEMENTS: NOT DISCUSSED AFTER 22:00. \"It was his idea. It's a good idea. We discussed it until ten.\"" }, LEARN("junho_3", "junho_x_rooms_with_teobalt"), AFF("junho", 1, "Asked about the room"), NOTE("junho", "Beat his roommate Teobalt in the last placement round. Their room document now has a clause: placements are not discussed after ten.")] }] },
    { flag: "talk_junho_post_placement_seen" },
    { time: 5 },
    { end: true },
    { label: "meet" },
    { say: "junho", alias: AL.junho, text: "\"Vance, from the roll call. Park Jun-ho. Game Design, Rare Hall.\" He straightens a pen that was straight. \"Patch one: name first, then the rest.\"" },
    LEARN("junho_x_game_design", "junho_4", "junho_habit", "junho_5"),
    MET("junho", FULL.junho),
    { jump: "main" },
    { label: "again" },
    { say: "junho", text: "\"Version four point one. Minor fix. Somebody's name has a silent letter.\"" },
    { time: 2 }
  ]
});

scene("talk_junho_evening1", {
  steps: [
    VIEW,
    { when: F("talk_junho_evening1_seen"), jump: "again" },
    { text: (s) => MT("junho")(s) ? "In the dark under the ladder board Jun-ho holds his tablet up beside the empty lower rows, its light making a small cold room around his face." : "In the dark under the ladder board a neat boy with a stylus behind his ear holds his tablet up beside the empty lower rows, its light making a small cold room around his face." },
    { when: NEW("junho"), jump: "meet" },
    { label: "main" },
    { say: "junho", text: "\"I'm testing the index in bad light. Most people will read the board at a quarter to eight, half asleep. The index should work for half asleep.\"" },
    LEARN("junho_x_board_index"),
    { say: "junho", text: "\"An observation: in the dark the board is very beautiful. A proposed adjustment: none.\" He looks faintly alarmed at himself. \"That's the first time I've had none.\"" },
    LEARN("junho_5"),
    { choice: [
      { text: "\"Then leave it there.\"", steps: [{ say: "rowan", text: "\"Then leave it there.\"" }, { say: "junho", text: "\"Yes.\" He puts the stylus behind his ear. It takes him a while. \"Thank you. That was the right note.\"" }, LEARN("junho_like_4"), AFF("junho", 2, "Told him it was finished"), NOTE("junho", "Looked at the ladder board in the dark and, for the first time, had no adjustment to propose.")] },
      { text: "\"What does half asleep need?\"", steps: [{ say: "rowan", text: "\"What does half asleep need?\"" }, { say: "junho", text: "\"Big letters and no decisions.\" He writes it down. \"That's good. That's a design principle. May I credit you?\"" }, { say: "rowan", text: "\"Sure.\"" }, { say: "junho", text: "\"Credited.\"" }, AFF("junho", 1, "Gave him a design principle")] }] },
    { flag: "talk_junho_evening1_seen" },
    { time: 5 },
    { end: true },
    { label: "meet" },
    { say: "junho", alias: AL.junho, text: "\"Vance, from the roll call. Park Jun-ho. Game Design, Rare Hall.\" He straightens a pen that was straight. \"Patch one: name first, then the rest.\"" },
    LEARN("junho_x_game_design", "junho_4", "junho_habit", "junho_5"),
    MET("junho", FULL.junho),
    { jump: "main" },
    { label: "again" },
    { say: "junho", text: "\"Still no adjustment. I'm keeping an eye on it.\"" },
    { time: 2 }
  ]
});

scene("talk_junho_day2", {
  steps: [
    VIEW,
    { when: F("talk_junho_day2_seen"), jump: "again" },
    { when: BOARD, text: (s) => MT("junho")(s) ? "Jun-ho stands beneath the board with his tablet held up beside it, comparing, his lips moving very slightly." : "A neat boy with a stylus behind his ear stands beneath the board with his tablet held up beside it, comparing, his lips moving very slightly." },
    { when: NEW("junho"), jump: "meet" },
    { label: "main" },
    { say: "junho", text: "\"A hundred and forty-four. The first year in placement order, from a hundred and seven down. I've timed people finding themselves: two minutes eleven on average. With the index, forty seconds.\"" },
    LEARN("junho_x_board_index"),
    { when: BEF(9), say: "junho", text: "\"I showed it to the girl with the stamp. She said it was 'cute'.\" A pause while he decides what that was. \"I've filed it under feedback, unclassified.\"" },
    { when: AFT(9), say: "junho", text: "\"Orientation explained the ladder in twenty-six minutes. The board explains it in one look, if you already understand it. I've noted the gap.\"" },
    { choice: [
      { text: "\"Can I see the index?\"", steps: [{ say: "rowan", text: "\"Can I see the index?\"" }, { text: "He hands you the tablet. Every first-year by surname, with a rank and a column headed SAY IT. Beside your name he has written it the way the roll call said it, and a second version, smaller, the way you say it." }, LEARN("junho_x_board_index"), { say: "junho", text: "\"The second one is yours. I asked people. I didn't ask you; I'm sorry. I asked how you'd said it on the ferry.\"" }, AFF("junho", 1, "Looked at the index properly"), NOTE("junho", "His index to the ladder board has a column for how each name is said. He wrote Rowan's the way Rowan says it.")] },
      { text: "\"Cute is a compliment, Jun-ho.\"", steps: [{ say: "rowan", text: "\"Cute is a compliment, Jun-ho.\"" }, { say: "junho", text: "\"Is it?\" He considers this seriously. \"Then it's a compliment about the index and not the design. I'll accept half.\"" }] }] },
    { flag: "talk_junho_day2_seen" },
    { time: 5 },
    { end: true },
    { label: "meet" },
    { say: "junho", alias: AL.junho, text: "\"Vance, from the roll call. Park Jun-ho. Game Design, Rare Hall.\" He straightens a pen that was straight. \"Patch one: name first, then the rest.\"" },
    LEARN("junho_x_game_design", "junho_4", "junho_habit", "junho_5"),
    MET("junho", FULL.junho),
    { jump: "main" },
    { label: "again" },
    { say: "junho", text: "\"Forty seconds. Thirty-eight, with you. You already knew where to look.\"" },
    { time: 2 }
  ]
});

scene("talk_junho_classes", {
  steps: [
    VIEW,
    { when: F("talk_junho_classes_seen"), jump: "again" },
    { when: NEW("junho"), jump: "meet" },
    { label: "main" },
    { when: D3, say: "junho", text: "\"Lore and History. Professor Ashdown says flavor text is evidence, and we're to weigh it like evidence.\" A small approving nod. \"I've started weighing it. Most of it is light.\"" },
    { when: D5, say: "junho", text: "\"Card Design Basics. Chuck asked for a volunteer card and I gave him mine. He redesigned it on a napkin.\" Shorter, stiffer: \"It's better. The napkin is better. I said, 'Thank you, that's correct,' and didn't speak until lunch.\"" },
    Object.assign({}, LEARN("junho_x_napkin_redesign"), { when: D5 }),
    { say: "junho", text: "\"I've drafted a patch: when something I made is improved in front of people, I say thank you first and think afterward. Version one is going badly.\"" },
    LEARN("junho_4"),
    { choice: [
      { text: "\"What did the napkin change?\"", when: D5, steps: [{ say: "rowan", text: "\"What did the napkin change?\"" }, { say: "junho", text: "\"One word. 'May' instead of 'must'.\" He looks at a point somewhere past you. \"Mine was correct and still. With 'may', it moves. I don't yet know how to see that.\"" }, LEARN("junho_x_napkin_redesign"), AFF("junho", 1, "Asked about the napkin"), NOTE("junho", "Chuck redesigned his first card on a napkin by changing one word; it was better, and he does not yet know how to see why.")] },
      { text: "\"Light how?\"", when: D3, steps: [{ say: "rowan", text: "\"Light how?\"" }, { say: "junho", text: "\"A card that says it was forged by a dead king, and does one damage. The dead king is doing a great deal of work.\"" }] },
      { text: "\"Thanking people first is a good patch.\"", steps: [{ say: "rowan", text: "\"Thanking people first is a good patch.\"" }, { say: "junho", text: "\"Thank you.\" He stops. \"...That was the patch. It worked. It was specific, and it was in time.\"" }, AFF("junho", 1, "Encouraged the patch")] }] },
    { flag: "talk_junho_classes_seen" },
    { time: 5 },
    { end: true },
    { label: "meet" },
    { say: "junho", alias: AL.junho, text: "\"Vance, from the roll call. Park Jun-ho. Game Design, Rare Hall.\" He straightens a pen that was straight. \"Patch one: name first, then the rest.\"" },
    LEARN("junho_x_game_design", "junho_4", "junho_habit", "junho_5"),
    MET("junho", FULL.junho),
    { jump: "main" },
    { label: "again" },
    { say: "junho", text: "\"Patch one point one. Thank you, then a breath, then the rest. Testing well.\"" },
    { time: 2 }
  ]
});

scene("talk_junho_club_fair", {
  steps: [
    VIEW,
    { when: F("talk_junho_club_fair_seen"), jump: "again" },
    { when: FAIR, text: (s) => MT("junho")(s) ? "Jun-ho stands at the Design Guild's table straightening their sign-up sheet, which nobody asked him to do and which is now much better." : "A neat boy with a stylus behind his ear stands at the Design Guild's table straightening their sign-up sheet, which nobody asked him to do and which is now much better." },
    { when: NEW("junho"), jump: "meet" },
    { label: "main" },
    { say: "junho", text: "\"I've joined the Design Guild and offered to redo their sign-up sheet. They said yes to the first and 'please, if you like' to the second.\" He looks pleased. \"That's a yes with a qualifier.\"" },
    LEARN("junho_x_design_guild"),
    { say: "junho", text: (s) => ("\"" + (s.flags["met_eloise"] ? "Eloise" : "The girl in the red beret") + " painted the theater club's banner instead of joining anything. I watched. Her letters aren't level.\" A pause. \"It doesn't matter at all. I can't explain why it doesn't.\"") },
    LEARN("eloise_x_theater_banner"),
    TELL("junho", "eloise_x_theater_banner"),
    { choice: [
      { text: "\"You like the way she paints.\"", steps: [{ say: "rowan", text: "\"You like the way she paints.\"" }, { say: "junho", text: "\"I like that it's wrong and works. I'd like to know how.\" Shorter, stiffer: \"That's all. That's the whole observation.\"" }, LEARN("junho_x_eloise_banner"), NOTE("junho", "Watched Eloise paint the theater banner with crooked letters at the Club Fair, and could not explain why it did not matter.")] },
      { text: "\"Join something that isn't design.\"", steps: [{ say: "rowan", text: "\"Join something that isn't design.\"" }, { say: "junho", text: "\"I considered the gardening club. The beds are labeled. Somebody else labeled them.\" A long pause. \"It would be restful, to be somewhere that's already finished.\"" }, AFF("junho", 1, "Suggested he rest")] }] },
    { flag: "talk_junho_club_fair_seen" },
    { time: 5 },
    { end: true },
    { label: "meet" },
    { say: "junho", alias: AL.junho, text: "\"Vance, from the roll call. Park Jun-ho. Game Design, Rare Hall.\" He straightens a pen that was straight. \"Patch one: name first, then the rest.\"" },
    LEARN("junho_x_game_design", "junho_4", "junho_habit", "junho_5"),
    MET("junho", FULL.junho),
    { jump: "main" },
    { label: "again" },
    { say: "junho", text: "\"The Guild's sheet is on version two. Version two has columns.\"" },
    { time: 2 }
  ]
});

scene("talk_junho_bonfire", {
  steps: [
    VIEW,
    { when: F("talk_junho_bonfire_seen"), jump: "again" },
    { when: NEW("junho"), jump: "meet" },
    { label: "main" },
    { when: D5, say: "junho", text: "\"There's a bonfire on the Commons beach. I went at seven, stood at the edge, counted the logs and came back. Fourteen logs. It seemed well built.\"" },
    { when: D5, say: "junho", text: "\"I'm told that isn't how one goes to a bonfire.\"" },
    { when: D6, say: "junho", text: "\"Teobalt says the bonfire went to schedule within four minutes. He was very moved. He made me read the schedule afterward so that I could be moved too.\"" },
    Object.assign({}, LEARN("teobalt_x_bonfire_on_time"), { when: D6 }),
    Object.assign({}, TELL("junho", "teobalt_x_bonfire_on_time"), { when: D6 }),
    { when: D6, say: "junho", text: "\"I went for a while. I counted the logs. Fourteen. Then I came back. I'm told that isn't how one goes to a bonfire.\"" },
    LEARN("junho_x_counted_logs"),
    { choice: [
      { text: "\"Next time, stay past the logs.\"", steps: [{ say: "rowan", text: "\"Next time, stay past the logs.\"" }, { say: "junho", text: "\"What happens past the logs?\"" }, { say: "rowan", text: "\"People.\"" }, { say: "junho", text: "\"Ah.\" He writes it down. \"Patch: stay past the logs. Scheduled for the next bonfire.\"" }, LEARN("junho_x_counted_logs", "junho_4"), AFF("junho", 1, "Told him to stay past the logs"), NOTE("junho", "Went to the Bonfire Mixer, counted the logs and left. Has a patch scheduled for next time: \"stay past the logs\".")] },
      { text: "\"Counting the logs is one way of going.\"", steps: [{ say: "rowan", text: "\"Counting the logs is one way of going.\"" }, { say: "junho", text: "\"Is it? Teobalt said that too. I think he was being kind. I think you are too. I'll accept both.\"" }] }] },
    { flag: "talk_junho_bonfire_seen" },
    { time: 5 },
    { end: true },
    { label: "meet" },
    { say: "junho", alias: AL.junho, text: "\"Vance, from the roll call. Park Jun-ho. Game Design, Rare Hall.\" He straightens a pen that was straight. \"Patch one: name first, then the rest.\"" },
    LEARN("junho_x_game_design", "junho_4", "junho_habit", "junho_5"),
    MET("junho", FULL.junho),
    { jump: "main" },
    { label: "again" },
    { say: "junho", text: "\"Fourteen. I'm fairly sure. One of them may have been a person sitting very still.\"" },
    { time: 2 }
  ]
});

scene("talk_junho_town", {
  steps: [
    VIEW,
    { when: F("talk_junho_town_seen"), jump: "again" },
    { when: NEW("junho"), jump: "meet" },
    { label: "main" },
    { say: "junho", text: "\"The Sleeve & Binder sorts its singles by color, then by cost, then by nothing. I offered to fix the third part. Dex said the third part is 'the charm'.\"" },
    { say: "junho", text: "\"I've been thinking about it for an hour. It may be the charm. I find that very upsetting.\"" },
    LEARN("junho_5"),
    { say: "junho", text: "\"Mikoto bought sleeves with skeletons on them. He asked three times whether they're legal for tournaments. They are. He's very happy.\"" },
    LEARN("mikoto_x_skeleton_sleeves"),
    TELL("junho", "mikoto_x_skeleton_sleeves"),
    { choice: [
      { text: "\"Did you buy anything?\"", steps: [{ say: "rowan", text: "\"Did you buy anything?\"" }, { say: "junho", text: "\"Labels. Two hundred. And one booster, to see how the store folds the wrapper.\" He shows you; it is unopened. \"I'll open it when I know what I'm testing.\"" }, LEARN("junho_x_unopened_booster", "junho_like_3"), NOTE("junho", "Bought two hundred labels and one booster in town, and will not open the booster until he knows what he is testing.")] },
      { text: "\"Leave the charm alone.\"", steps: [{ say: "rowan", text: "\"Leave the charm alone.\"" }, { say: "junho", text: "\"Yes.\" Then, again: \"Yes. That's the note. That was a good note.\"" }, AFF("junho", 1, "Gave him a good note")] }] },
    { flag: "talk_junho_town_seen" },
    { time: 5 },
    { end: true },
    { label: "meet" },
    { say: "junho", alias: AL.junho, text: "\"Vance, from the roll call. Park Jun-ho. Game Design, Rare Hall.\" He straightens a pen that was straight. \"Patch one: name first, then the rest.\"" },
    LEARN("junho_x_game_design", "junho_4", "junho_habit", "junho_5"),
    MET("junho", FULL.junho),
    { jump: "main" },
    { label: "again" },
    { say: "junho", text: "\"Still unopened. I'm close to a hypothesis.\"" },
    { time: 2 }
  ]
});

scene("talk_junho_beach", {
  steps: [
    VIEW,
    { when: F("talk_junho_beach_seen"), jump: "again" },
    { text: (s) => MT("junho")(s) ? "Jun-ho stands by the volleyball net with a tape measure, apparently at nobody's request." : "A neat boy with a stylus behind his ear stands by the volleyball net with a tape measure, apparently at nobody's request." },
    { when: NEW("junho"), jump: "meet" },
    { label: "main" },
    { say: "junho", text: "\"The net is four centimeters lower on the sea side. The sand slopes. Nobody noticed, because the game is still fun.\" As if reporting a serious finding: \"That's interesting. The flaw doesn't matter to anybody but me.\"" },
    LEARN("junho_5"),
    { say: "junho", text: "\"Teobalt has a sun-cream rota. I signed it in the wrong column on purpose. It's a joke. I've told him it's a joke. He's laughing on the inside; I can tell from the clipboard.\"" },
    LEARN("junho_x_rota_joke", "teobalt_x_rotas"),
    TELL("teobalt", "junho_x_rota_joke"),
    { choice: [
      { text: "\"Want to play? Four centimeters and all.\"", steps: [{ say: "rowan", text: "\"Want to play? Four centimeters and all.\"" }, { say: "junho", text: "\"Badly?\"" }, { say: "rowan", text: "\"Very badly.\"" }, { say: "junho", text: "\"...Then yes. That's an acceptable specification.\"" }, { text: "He is, in fact, terrible. He loses every point with a small precise nod, as if confirming a hypothesis, and he stays until the end." }, LEARN("junho_x_bad_volleyball"), AFF("junho", 2, "Got him to play, flaw and all")] },
      { text: "\"You made a joke.\"", steps: [{ say: "rowan", text: "\"You made a joke.\"" }, { say: "junho", text: "\"I did. Version one. It landed with one person out of one.\" A very small smile. \"That's a hundred percent. I'm not going to test it again.\"" }] }] },
    { flag: "talk_junho_beach_seen" },
    { time: 5 },
    { end: true },
    { label: "meet" },
    { say: "junho", alias: AL.junho, text: "\"Vance, from the roll call. Park Jun-ho. Game Design, Rare Hall.\" He straightens a pen that was straight. \"Patch one: name first, then the rest.\"" },
    LEARN("junho_x_game_design", "junho_4", "junho_habit", "junho_5"),
    MET("junho", FULL.junho),
    { jump: "main" },
    { label: "again" },
    { say: "junho", text: "\"Still four centimeters. I've stopped minding. Mostly.\"" },
    { time: 2 }
  ]
});

scene("talk_junho_week2", {
  steps: [
    VIEW,
    { when: F("talk_junho_week2_seen"), jump: "again" },
    { when: NEW("junho"), jump: "meet" },
    { label: "main" },
    { say: "junho", text: "\"The first printed sheet. I stood next to it from twenty to eight with the index. Eleven people used it. Two said thank you. One asked whether I worked for the board.\"" },
    LEARN("junho_x_board_index"),
    { say: "junho", text: "\"I said no. Then I said, not yet.\" A pause, examining that. \"I don't know why I said 'not yet'. I'll find out.\"" },
    LEARN("junho_x_board_ambition"),
    { say: "junho", text: "\"Patch report: I've changed how I say good morning. The previous version was testing as cold. Teobalt says the new one is warmer by a degree. I'm aiming for three.\"" },
    LEARN("junho_4"),
    { choice: [
      { text: "\"Go on, then. Say it.\"", steps: [{ say: "rowan", text: "\"Go on, then. Say it.\"" }, { say: "junho", text: "\"Good morning, Rowan.\" Carefully, with a full stop at the end." }, { say: "rowan", text: "\"That's at least two degrees.\"" }, { say: "junho", text: "\"Thank you. That was specific and kind. Those are the two things.\"" }, AFF("junho", 2, "Tested his good morning")] },
      { text: "\"You'd be good at running the board.\"", steps: [{ say: "rowan", text: "\"You'd be good at running the board.\"" }, { say: "junho", text: "\"I'd make it legible. Legible isn't always kind. A board where everybody can find themselves in four seconds is a board where nobody can fail to.\"" }, LEARN("junho_x_legible_unkind"), NOTE("junho", "Is beginning to think a perfectly legible ladder board might be an unkind one.")] }] },
    { flag: "talk_junho_week2_seen" },
    { time: 5 },
    { end: true },
    { label: "meet" },
    { say: "junho", alias: AL.junho, text: "\"Vance, from the roll call. Park Jun-ho. Game Design, Rare Hall.\" He straightens a pen that was straight. \"Patch one: name first, then the rest.\"" },
    LEARN("junho_x_game_design", "junho_4", "junho_habit", "junho_5"),
    MET("junho", FULL.junho),
    { jump: "main" },
    { label: "again" },
    { say: "junho", text: "\"Good morning.\" A pause. \"Two and a half degrees, I'm told.\"" },
    { time: 2 }
  ]
});

scene("talk_cas_post_placement", {
  steps: [
    VIEW,
    { when: F("talk_cas_post_placement_seen"), jump: "again" },
    { text: (s) => MT("cas")(s) ? "On a bollard at the Academy pier Cas sits with his long scarf over his knees, watching the ferry being made ready to leave. The microphone is clipped back on his lapel." : "On a bollard at the Academy pier a boy with a microphone clipped to his lapel sits with his long scarf over his knees, watching the ferry being made ready to leave. The microphone is clipped back on his lapel." },
    { when: NEW("cas"), jump: "meet" },
    { label: "main" },
    { say: "cas", text: "\"And she's making ready to go, folks, the Second Chance, a lovely line coming off the stern —\" He stops. \"Sorry. I've been quiet for three games. It's all coming out at once.\"" },
    LEARN("cas_1"),
    { say: "cas", text: "\"Two and one, no microphone. I lost the first to Teobalt, on time management. Then I beat Victoria, who said 'thank you, that was very thorough', and Ed Venture from the Commons, who watched a bird in the roof the whole time.\"" },
    LEARN("cas_x_placement", "teobalt_x_placement", "victoria_x_placement"),
    { when: F("isle_cas_booked"), say: "cas", text: "\"And you booked a replay. Right.\" The voice comes on like a lamp. \"Game two. Abernathy at the table, no microphone, and for the first time in his life the only commentary is the sound of his own cards. Folks, it's deafening.\"" },
    { when: F("isle_cas_booked"), say: "cas", text: "\"...And he wins it anyway. Not prettily. Quietly.\" The ordinary voice, careful on the consonants: \"Th-thank you. For listening to it.\"" },
    Object.assign({}, LEARN("cas_7"), { when: F("isle_cas_booked") }),
    Object.assign({}, AFF("cas", 1, "Listened to the replay he had booked"), { when: F("isle_cas_booked") }),
    { when: F("isle_cas_booked"), flag: "talk_cas_replay" },
    { when: RW, say: "cas", text: (s) => ("\"And the Wildcard? " + P(s).rec + " on his first real table. The box has it written down. The box is quietly impressed.\"") },
    { when: RL, say: "cas", text: (s) => ("\"And the Wildcard? " + P(s).rec + " on his first real table. The box has seen worse debuts. Most of them were its own.\"") },
    TELL("cas", "rowan_x_placement_record", "rowan_x_first_table"),
    { choice: [
      { text: "\"How was playing without the microphone?\"", when: NF("isle_cas_booked"), steps: [{ say: "rowan", text: "\"How was playing without the microphone?\"" }, { say: "cas", text: "\"Quiet.\" He touches the clip. \"I could hear my own breathing. I'd forgotten I did it. Now I can't stop noticing.\"" }, LEARN("cas_x_no_mic_placements"), AFF("cas", 1, "Asked how the quiet was"), NOTE("cas", "Played his placements without the microphone and found he could hear his own breathing.")] },
      { text: "\"Do you love boats, or just this one?\"", steps: [{ say: "rowan", text: "\"Do you love boats, or just this one?\"" }, { say: "cas", text: "\"All of them. A boat is a sentence that knows where it's going.\" He watches the ferry. \"But this one brought us. I wanted to see it off properly. Somebody should.\"" }, LEARN("cas_like_3", "cas_x_saw_ferry_off"), NOTE("cas", "Came down to the pier on the first afternoon to see the ferry off \"properly\", because somebody should.")] }] },
    { flag: "talk_cas_post_placement_seen" },
    { time: 5 },
    { end: true },
    { label: "meet" },
    { say: "cas", alias: AL.cas, text: "\"And joining us now, folks, the Wildcard himself.\" An open hand passes you to an invisible colleague. \"Caspian Abernathy. Cas, off air. The microphone isn't plugged into anything; I'll save you asking.\"" },
    LEARN("cas_1", "cas_2"),
    TELL("cas", "rowan_x_wildcard"),
    MET("cas", FULL.cas),
    { jump: "main" },
    { label: "again" },
    { say: "cas", text: "\"And she's gone round the point. Lovely pictures. Lovely, lovely pictures.\"" },
    { time: 2 }
  ]
});

scene("talk_cas_evening1", {
  steps: [
    VIEW,
    { when: F("talk_cas_evening1_seen"), jump: "again" },
    { when: NEW("cas"), jump: "meet" },
    { label: "main" },
    { say: "cas", text: "\"And right on cue, folks, the lamp at Mulligan Point comes on. One long, two short.\" He lowers the open hand. \"I walked all the way out here to say that sentence. Worth it.\"" },
    LEARN("cas_x_lighthouse_call"),
    { say: "cas", text: "\"Rafa's still down at the Commons. I could smell the kitchen from the road. I narrated the smell for a quarter of a mile; a man with a dog crossed the street.\"" },
    LEARN("cas_like_4"),
    { choice: [
      { text: "\"Call the lamp again. I'll listen.\"", steps: [{ say: "rowan", text: "\"Call the lamp again. I'll listen.\"" }, { say: "cas", text: "\"...Really?\"" }, { text: "He does: three sentences, unhurried, about light going out over the water to look for a boat that isn't there yet. No jokes. The last word catches for half a second, and he lets it." }, { say: "cas", text: "\"That one was mine. Not the box's. Thank you.\"" }, LEARN("cas_7", "cas_like_1"), AFF("cas", 2, "Listened to him without the box"), NOTE("cas", "Walked out to the lighthouse on the first evening to call the lamp coming on: one long, two short.")] },
      { text: "\"You never switch off, do you?\"", steps: [{ say: "rowan", text: "\"You never switch off, do you?\"" }, { say: "cas", text: "\"...No. People say that.\" The baritone thins a little. \"It isn't a complaint, usually.\" A pause. \"It's usually a complaint.\"" }, LEARN("cas_dislike_5"), AFF("cas", -1, "Told him he never switches off")] }] },
    { flag: "talk_cas_evening1_seen" },
    { time: 5 },
    { end: true },
    { label: "meet" },
    { say: "cas", alias: AL.cas, text: "\"And joining us now, folks, the Wildcard himself.\" An open hand passes you to an invisible colleague. \"Caspian Abernathy. Cas, off air. The microphone isn't plugged into anything; I'll save you asking.\"" },
    LEARN("cas_1", "cas_2"),
    TELL("cas", "rowan_x_wildcard"),
    MET("cas", FULL.cas),
    { jump: "main" },
    { label: "again" },
    { say: "cas", text: "\"One long, two short. Every eleven seconds. I've counted. I'm going to count a bit more.\"" },
    { time: 2 }
  ]
});

scene("talk_cas_day2", {
  steps: [
    VIEW,
    { when: F("talk_cas_day2_seen"), jump: "again" },
    { when: NEW("cas"), jump: "meet" },
    { label: "main" },
    { say: "cas", text: "\"The board, folks! A hundred and forty-four names, clattering into place. I called the whole first-year block as it came up. Zeynep asked me to do it more quietly. I did it in a whisper. She said that was worse.\"" },
    LEARN("cas_1"),
    { when: AFT(9), say: "cas", text: "\"And Orientation: the Lecture Hall, two hundred seats, and every one of them has a felt playmat where the writing desk should be. The box has never felt more at home.\"" },
    { choice: [
      { text: "\"Did you find yourself on it?\"", steps: [{ say: "rowan", text: "\"Did you find yourself on it?\"" }, { say: "cas", text: "\"Rare block, upper end. Two and one. A modest debut, a solid platform.\" Off air, quietly: \"My mother rang the porter's desk to ask. I don't know how she knew there was a desk.\"" }, LEARN("cas_x_mother_rang"), AFF("cas", 1, "Asked about his own line"), NOTE("cas", "His mother rang the Rare Hall porter's desk on the second morning to ask where he had placed.")] },
      { text: "\"You could commentate the ladder for real.\"", steps: [{ say: "rowan", text: "\"You could commentate the ladder for real.\"" }, { say: "cas", text: "\"The Top Deck. Bex Calloway runs it. Second-year, cat ears, terrifying.\" The hand opens toward a future. \"Week three, maybe, if I'm good. If I'm quiet when I'm told.\"" }, LEARN("cas_x_top_deck_hope", "bex_1"), NOTE("cas", "Hopes Bex Calloway will give him a slot on The Top Deck, \"week three, maybe\".")] }] },
    { flag: "talk_cas_day2_seen" },
    { time: 5 },
    { end: true },
    { label: "meet" },
    { say: "cas", alias: AL.cas, text: "\"And joining us now, folks, the Wildcard himself.\" An open hand passes you to an invisible colleague. \"Caspian Abernathy. Cas, off air. The microphone isn't plugged into anything; I'll save you asking.\"" },
    LEARN("cas_1", "cas_2"),
    TELL("cas", "rowan_x_wildcard"),
    MET("cas", FULL.cas),
    { jump: "main" },
    { label: "again" },
    { say: "cas", text: "\"The board's gone quiet. The box is resting its voice. That's a lie, but a hopeful one.\"" },
    { time: 2 }
  ]
});

scene("talk_cas_classes", {
  steps: [
    VIEW,
    { when: F("talk_cas_classes_seen"), jump: "again" },
    { when: NEW("cas"), jump: "meet" },
    { label: "main" },
    { say: "cas", text: "\"Voice and Stage Presence, with Ms. Laurent. Exercise one: stand on the stage of the Little Theater for sixty seconds, in silence, while the class looks at you.\"" },
    { when: D3, say: "cas", text: "\"Marit did it like a statue that's been told a secret. Victoria did it as though she'd been waiting all her life to be allowed. I lasted forty-one seconds and then described the curtains.\"" },
    Object.assign({}, LEARN("marit_x_silent_minute", "victoria_x_silent_minute"), { when: D3 }),
    Object.assign({}, TELL("cas", "marit_x_silent_minute", "victoria_x_silent_minute"), { when: D3 }),
    { when: D5, say: "cas", text: "\"On Wednesday I lasted forty-one seconds and then described the curtains. Today, fifty-three. Then I said 'and the curtain falls', which Ms. Laurent says counts as a relapse.\"" },
    LEARN("cas_x_stage_minute"),
    { choice: [
      { text: "\"That's a good start.\"", steps: [{ say: "rowan", text: "\"That's a good start.\"" }, { say: "cas", text: "\"Is it?\" Then, without the voice: \"It is. I'll get to sixty. I'll get there quietly.\"" }, AFF("cas", 2, "Took his seconds seriously")] },
      { text: "\"What did Ms. Laurent say?\"", steps: [{ say: "rowan", text: "\"What did Ms. Laurent say?\"" }, { say: "cas", text: "\"'Mr. Abernathy, the curtains did not need you.'\" A rueful grin. \"She's right. They were doing very well on their own.\"" }, LEARN("cas_x_stage_minute"), NOTE("cas", "Cannot yet last Ms. Laurent's silent minute on stage; he ends up describing the curtains.")] }] },
    { flag: "talk_cas_classes_seen" },
    { time: 5 },
    { end: true },
    { label: "meet" },
    { say: "cas", alias: AL.cas, text: "\"And joining us now, folks, the Wildcard himself.\" An open hand passes you to an invisible colleague. \"Caspian Abernathy. Cas, off air. The microphone isn't plugged into anything; I'll save you asking.\"" },
    LEARN("cas_1", "cas_2"),
    TELL("cas", "rowan_x_wildcard"),
    MET("cas", FULL.cas),
    { jump: "main" },
    { label: "again" },
    { say: "cas", text: "\"Sixty seconds. The box is in training. The box is mostly breathing.\"" },
    { time: 2 }
  ]
});

scene("talk_cas_club_fair", {
  steps: [
    VIEW,
    { when: F("talk_cas_club_fair_seen"), jump: "again" },
    { when: FAIR, text: (s) => MT("cas")(s) ? "At The Top Deck's stall a second-year in a cat-eared headset is recording interviews, and Cas hovers at her elbow like a man waiting to be picked for a team." : "At The Top Deck's stall a second-year in a cat-eared headset is recording interviews, and a boy with a microphone clipped to his lapel hovers at her elbow like a man waiting to be picked for a team." },
    { when: NEW("cas"), jump: "meet" },
    { label: "main" },
    { when: FAIR, say: "cas", text: "\"Bex Calloway, folks, live from the Club Fair. She wants 'a Commons voice'.\" He looks at you, then at your gray collar, then back at you, with dawning professional interest." },
    { when: NOT(FAIR), say: "cas", text: "\"Bex Calloway wants 'a Commons voice' for The Top Deck. She said so at the fair, into her own microphone.\" He looks at your gray collar with professional interest." },
    { say: "cas", text: "\"I put my name on her sheet twice. Once in my writing, once in my best writing. She said once was plenty.\"" },
    LEARN("cas_x_top_deck_hope"),
    { choice: [
      { text: "\"You think I should talk to her?\"", steps: [{ say: "rowan", text: "\"You think I should talk to her?\"" }, { say: "cas", text: "\"I think the Wildcard on a microphone would get the whole island listening.\" Off air, carefully: \"And I'd like to share a booth with somebody who lets me finish my sentences.\"" }, LEARN("cas_x_wants_rowan_voice", "cas_dislike_2"), AFF("cas", 1, "Took his idea seriously"), NOTE("cas", "Thinks Rowan should be The Top Deck's \"Commons voice\"; would like a booth partner who lets him finish his sentences.")] },
      { text: "\"Which other clubs did you join?\"", steps: [{ say: "rowan", text: "\"Which other clubs did you join?\"" }, { say: "cas", text: "\"Sailing, at the boathouse, if Saoirse will have me. She says I may come if I don't commentate the knots.\" A pause. \"I commentated the knots.\"" }, LEARN("cas_x_sailing")] }] },
    { flag: "talk_cas_club_fair_seen" },
    { time: 5 },
    { end: true },
    { label: "meet" },
    { say: "cas", alias: AL.cas, text: "\"And joining us now, folks, the Wildcard himself.\" An open hand passes you to an invisible colleague. \"Caspian Abernathy. Cas, off air. The microphone isn't plugged into anything; I'll save you asking.\"" },
    LEARN("cas_1", "cas_2"),
    TELL("cas", "rowan_x_wildcard"),
    MET("cas", FULL.cas),
    { jump: "main" },
    { label: "again" },
    { say: "cas", text: "\"Once was plenty, she said. I've decided 'plenty' is encouraging.\"" },
    { time: 2 }
  ]
});

scene("talk_cas_bonfire", {
  steps: [
    VIEW,
    { when: F("talk_cas_bonfire_seen"), jump: "again" },
    { when: NEW("cas"), jump: "meet" },
    { label: "main" },
    { when: D5, say: "cas", text: "\"And here at the Commons fire the marshmallow event is under way, and Yamaguchi has gone out to an early lead. Golden, even, never once in the flame. A masterclass in distance.\"" },
    Object.assign({}, LEARN("cas_1"), { when: D5 }),
    { when: D5, say: "cas", text: "\"Rafa's on the grill and I'm on the commentary. Between us we're a whole broadcast. He hands me the plates, I describe them, and people eat them faster.\"" },
    Object.assign({}, LEARN("cas_like_4"), { when: D5 }),
    { when: D5, choice: [
      { text: "\"Call the next firelight duel.\"", steps: [{ say: "rowan", text: "\"Call the next firelight duel.\"" }, { say: "cas", text: "\"With pleasure.\"" }, { text: "He calls it standing, scarf over one shoulder, and three people who weren't watching start to watch. He gets every name right, and when the loser stands up, Cas gives him the last line, warmly." }, AFF("cas", 1, "Gave him a match to call")] },
      { text: "Steal his marshmallow.", steps: [{ say: "cas", text: "\"And the Wildcard steals the champion's marshmallow! A dark day for the sport! Unforced error from Abernathy, who'll want to see that one again.\"" }] }] },
    { when: D6, say: "cas", text: "\"The fire! Did you hear the talking shell? Nathan held it for forty minutes. I didn't commentate once. Not once. I've never been so proud of myself, or so tired.\"" },
    Object.assign({}, LEARN("cas_x_bonfire_quiet", "nathan_x_shell_story"), { when: D6 }),
    { when: D6, say: "cas", text: "\"Marit made an entrance down the dunes with a lantern. I described it back to her afterward, in full. She asked for it twice.\" The voice drops a register. \"That was the best part of the night, actually.\"" },
    Object.assign({}, LEARN("marit_x_lantern_entrance", "marit_like_3"), { when: D6 }),
    Object.assign({}, TELL("cas", "marit_x_lantern_entrance"), { when: D6 }),
    Object.assign({}, NOTE("cas", "Did not commentate Nathan's forty-minute story at the bonfire. Described Marit's lantern entrance back to her afterward, twice."), { when: D6 }),
    { flag: "talk_cas_bonfire_seen" },
    { time: 5 },
    { end: true },
    { label: "meet" },
    { say: "cas", alias: AL.cas, text: "\"And joining us now, folks, the Wildcard himself.\" An open hand passes you to an invisible colleague. \"Caspian Abernathy. Cas, off air. The microphone isn't plugged into anything; I'll save you asking.\"" },
    LEARN("cas_1", "cas_2"),
    TELL("cas", "rowan_x_wildcard"),
    MET("cas", FULL.cas),
    { jump: "main" },
    { label: "again" },
    { say: "cas", text: "\"Embers, folks. The fire's down to embers and the box is down to a whisper. A good night.\"" },
    { time: 2 }
  ]
});

scene("talk_cas_town", {
  steps: [
    VIEW,
    { when: F("talk_cas_town_seen"), jump: "again" },
    { when: NM, text: (s) => MT("cas")(s) ? "Under a string of paper lanterns at the Night Market Cas stands with a skewer of something charred in one hand, the other open toward the crowd." : "Under a string of paper lanterns at the Night Market a boy with a microphone clipped to his lapel stands with a skewer of something charred in one hand, the other open toward the crowd." },
    { when: NEW("cas"), jump: "meet" },
    { label: "main" },
    { say: "cas", text: "\"Port Mulligan's Night Market, folks: lanterns, skewers, cards printed in languages the box can't pronounce. And at the far end, a woman reading decks for five credits.\"" },
    { when: OR(NM, D7), say: "cas", text: "\"Marit had hers read. Madame Oru turned three cards and said something about a lamp and too many windows.\" Off air: \"Marit went quiet for nearly ten seconds. Then she bought a lantern.\"" },
    Object.assign({}, LEARN("marit_x_deck_reading"), { when: OR(NM, D7) }),
    Object.assign({}, TELL("cas", "marit_x_deck_reading"), { when: OR(NM, D7) }),
    { choice: [
      { text: "\"Did you have yours read?\"", steps: [{ say: "rowan", text: "\"Did you have yours read?\"" }, { say: "cas", text: "\"No. I'd have talked over her.\" A beat. \"...And I was afraid she'd say something I couldn't describe.\"" }, LEARN("cas_x_afraid_of_reading"), AFF("cas", 1, "Asked, and got the real answer"), NOTE("cas", "Did not have his deck read at the Night Market, afraid the reader would say something he could not describe.")] },
      { text: "\"Describe the market for me.\"", steps: [{ say: "rowan", text: "\"Describe the market for me.\"" }, { say: "cas", text: "\"Two hundred lanterns. A brass band with four players and three tunes. A man selling fried dough shaped like the island.\" The hand opens. \"You can eat the volcano, folks. The volcano is the best bit.\"" }] }] },
    { flag: "talk_cas_town_seen" },
    { time: 5 },
    { end: true },
    { label: "meet" },
    { say: "cas", alias: AL.cas, text: "\"And joining us now, folks, the Wildcard himself.\" An open hand passes you to an invisible colleague. \"Caspian Abernathy. Cas, off air. The microphone isn't plugged into anything; I'll save you asking.\"" },
    LEARN("cas_1", "cas_2"),
    TELL("cas", "rowan_x_wildcard"),
    MET("cas", FULL.cas),
    { jump: "main" },
    { label: "again" },
    { say: "cas", text: "\"The volcano was the best bit. I stand by that call.\"" },
    { time: 2 }
  ]
});

scene("talk_cas_beach", {
  steps: [
    VIEW,
    { when: F("talk_cas_beach_seen"), jump: "again" },
    { when: NEW("cas"), jump: "meet" },
    { label: "main" },
    { say: "cas", text: "\"Live from Driftwood Cove! Sunny Aldane in the high chair, whistle at the ready, and she's blown it, folks, at Nathan Whisper, who has cannonballed onto a second-year's playmat. A clear foul.\"" },
    LEARN("sunny_x_beach_lifeguard", "cas_1"),
    { say: "cas", text: "\"I came for the boats. There aren't any. Saoirse's surfing lesson is the nearest thing. I'm told a surfboard is a boat with commitment issues.\"" },
    LEARN("cas_like_3"),
    { choice: [
      { text: "\"Go and take the surfing lesson.\"", steps: [{ say: "rowan", text: "\"Go and take the surfing lesson.\"" }, { say: "cas", text: "\"Me? On a board?\" He looks out at the break, then at you. \"...If I fall off, you commentate. That's the deal.\"" }, AFF("cas", 1, "Sent him toward the water")] },
      { text: "\"You're allowed a day off, you know.\"", steps: [{ say: "rowan", text: "\"You're allowed a day off, you know.\"" }, { say: "cas", text: "\"From what?\" He stops, and the open hand comes down. \"...Oh. From the voice.\" Quietly: \"Watch the water with me for ten minutes?\"" }, { text: "You watch the water. He manages seven, and they are the best seven minutes of quiet you have had all week." }, AFF("cas", 2, "Sat with him in the quiet")] }] },
    { flag: "talk_cas_beach_seen" },
    { time: 5 },
    { end: true },
    { label: "meet" },
    { say: "cas", alias: AL.cas, text: "\"And joining us now, folks, the Wildcard himself.\" An open hand passes you to an invisible colleague. \"Caspian Abernathy. Cas, off air. The microphone isn't plugged into anything; I'll save you asking.\"" },
    LEARN("cas_1", "cas_2"),
    TELL("cas", "rowan_x_wildcard"),
    MET("cas", FULL.cas),
    { jump: "main" },
    { label: "again" },
    { say: "cas", text: "\"Seven minutes. The box was off for seven whole minutes. Nobody tell the box.\"" },
    { time: 2 }
  ]
});

scene("talk_cas_week2", {
  steps: [
    VIEW,
    { when: F("talk_cas_week2_seen"), jump: "again" },
    { when: NEW("cas"), jump: "meet" },
    { label: "main" },
    { say: "cas", text: "\"The first weekly sheet, folks. Abernathy, C., up four. Not a headline, but a lovely piece of filler.\"" },
    { when: (s) => s.day <= 9, say: "cas", text: "\"And on the ninth The Top Deck returns: season premiere, live from the studio, doors at half past six. Bex says I may hold a cable.\" The hand opens. \"The cable and I are very excited.\"" },
    { when: (s) => s.day > 9, say: "cas", text: "\"And I held a cable at The Top Deck's premiere. I held it beautifully. Bex said so. Well. Bex said 'fine'. I'm counting it.\"" },
    LEARN("cas_x_top_deck_cable"),
    { choice: [
      { text: "\"I'll be in the audience.\"", when: (s) => s.day <= 9, steps: [{ say: "rowan", text: "\"I'll be in the audience.\"" }, { say: "cas", text: "\"Then the box will have a familiar face in the third row. That's worth a lot to a box.\"" }, AFF("cas", 1, "Promised to come to the premiere")] },
      { text: "\"How's Rafa?\"", steps: [{ say: "rowan", text: "\"How's Rafa?\"" }, { say: "cas", text: "\"Frying something at eleven at night on a hotplate we are absolutely not allowed. I describe every dish. He's started plating for the commentary.\"" }, LEARN("cas_x_rooms_with_rafa", "rafa_3", "cas_5"), NOTE("cas", "Rafa fries things at eleven at night on a hotplate they are not allowed; Cas describes every dish, and Rafa has started plating for the commentary.")] }] },
    { flag: "talk_cas_week2_seen" },
    { time: 5 },
    { end: true },
    { label: "meet" },
    { say: "cas", alias: AL.cas, text: "\"And joining us now, folks, the Wildcard himself.\" An open hand passes you to an invisible colleague. \"Caspian Abernathy. Cas, off air. The microphone isn't plugged into anything; I'll save you asking.\"" },
    LEARN("cas_1", "cas_2"),
    TELL("cas", "rowan_x_wildcard"),
    MET("cas", FULL.cas),
    { jump: "main" },
    { label: "again" },
    { say: "cas", text: "\"Up four, folks. Filler. Lovely filler.\"" },
    { time: 2 }
  ]
});

scene("talk_rafa_post_placement", {
  steps: [
    VIEW,
    { when: F("talk_rafa_post_placement_seen"), jump: "again" },
    { text: (s) => MT("rafa")(s) ? "Bungalow one is hot and loud. At the long table Rafa has an apron over his black jacket and a hill of peppers in front of him, and Mama Odalys's radio is playing to the onions." : "Bungalow one is hot and loud. At the long table a boy in a chef's bandana has an apron over his black jacket and a hill of peppers in front of him, and Mama Odalys's radio is playing to the onions." },
    { when: NEW("rafa"), jump: "meet" },
    { label: "main" },
    { say: "rafa", text: "\"One and two. Lost to Sunny, lost to Jun-ho, beat the loud girl with the bows in the last; she died very well. The first two, I was thinking about rice.\" The knife shrugs. \"You can't think about rice and win. I've tried both.\"" },
    LEARN("rafa_x_placement", "sunny_x_placement", "junho_x_placement", "marit_x_placement"),
    { when: RW, say: "rafa", text: (s) => ("\"" + P(s).rec + ". I heard. Good. Sit. A winner still eats.\"") },
    { when: RL, say: "rafa", text: (s) => ("\"" + P(s).rec + ". I heard. Okay. Sit. Losing on an empty stomach is twice the losing.\"") },
    TELL("rafa", "rowan_x_placement_record"),
    { when: F("rafa_chopped_together"), say: "rafa", text: "\"You chopped onions with me this morning. Mama said they were 'acceptable'. She meant mine. Yours, she said, were 'enthusiastic'.\"" },
    { say: "rafa", text: "\"Supper's at six for the Commons. I'm not Commons. I'm staying anyway, till she tells me to go. She hasn't. I'm counting that as a job.\"" },
    LEARN("rafa_2"),
    { choice: [
      { text: "Char peppers with him.", steps: [{ show: "odalys" }, { text: "He shows you how to blacken the skins over the flame and let them sweat in a bowl under a plate. Mama Odalys glances over once and says nothing, which you understand is the highest grade in this room." }, { say: "rafa", text: "\"You hear that silence? That's a pass.\"" }, AFF("rafa", 2, "Helped with the peppers")] },
      { text: "\"What's for supper?\"", steps: [{ say: "rowan", text: "\"What's for supper?\"" }, { say: "rafa", text: "\"Black beans, rice, plantain, and something with pork that Mama won't name in front of the petition girl.\" He grins. \"You'll see. Come hungry. That's an instruction.\"" }] }] },
    { flag: "talk_rafa_post_placement_seen" },
    { time: 5 },
    { end: true },
    { label: "meet" },
    { say: "rafa", alias: AL.rafa, text: "\"Vance. The Wildcard.\" He looks you over the way a cook looks into a pot. \"You look like a man who skipped something. Rafael Okonjo. Rafa. You eaten?\"" },
    LEARN("rafa_habit"),
    TELL("rafa", "rowan_x_wildcard"),
    MET("rafa", FULL.rafa),
    { jump: "main" },
    { label: "again" },
    { say: "rafa", text: "\"Peppers are sweating. So am I. Six o'clock, Vance. Hungry.\"" },
    { time: 2 }
  ]
});

scene("talk_rafa_evening1", {
  steps: [
    VIEW,
    { when: F("talk_rafa_evening1_seen"), jump: "again" },
    { text: (s) => MT("rafa")(s) ? "The long table has been wiped down. Rafa stands at the sink with a towel over his shoulder, drying pots with the care of a man handling instruments." : "The long table has been wiped down. A boy in a chef's bandana stands at the sink with a towel over his shoulder, drying pots with the care of a man handling instruments." },
    { when: NEW("rafa"), jump: "meet" },
    { label: "main" },
    { say: "rafa", text: "\"Eighteen plates came back clean. Eighteen. One came back twice: the clipboard girl from three. Mama slid her another and said nothing. I'm learning when to say nothing.\"" },
    { say: "rafa", text: (s) => ("\"And " + (s.flags["met_hedda"] ? "Hedda" : "the petition girl") + " said, 'Fine. FINE. The rice is good.'\" He holds a pot up to the light, very casually. \"That was my rice.\"") },
    LEARN("rafa_x_commons_rice"),
    { choice: [
      { text: "\"How do you make it?\"", steps: [{ say: "rowan", text: "\"How do you make it?\"" }, { say: "rafa", text: "\"Toast it first, in the fat, till it smells like bread. Then the water. Then you leave it alone. Most people can't leave it alone.\" He points the towel at you. \"Most people are most people.\"" }, LEARN("rafa_x_commons_rice"), AFF("rafa", 2, "Asked for the recipe"), NOTE("rafa", "Made the rice for the first Commons supper. The secret: toast it in the fat first, then leave it alone.")] },
      { text: "\"Go home, Rafa. It's late.\"", steps: [{ say: "rowan", text: "\"Go home, Rafa. It's late.\"" }, { say: "rafa", text: "\"Home is up the hill, with a hatch in the wall.\" He hangs the towel on its nail. \"Five more minutes. Then I go.\"" }] }] },
    { flag: "talk_rafa_evening1_seen" },
    { time: 5 },
    { end: true },
    { label: "meet" },
    { say: "rafa", alias: AL.rafa, text: "\"Vance. The Wildcard.\" He looks you over the way a cook looks into a pot. \"You look like a man who skipped something. Rafael Okonjo. Rafa. You eaten?\"" },
    LEARN("rafa_habit"),
    TELL("rafa", "rowan_x_wildcard"),
    MET("rafa", FULL.rafa),
    { jump: "main" },
    { label: "again" },
    { say: "rafa", text: "\"Last pot. Then the hill. Good night, Vance.\" A look. \"You eaten? You have. I watched.\"" },
    { time: 2 }
  ]
});

scene("talk_rafa_day2", {
  steps: [
    VIEW,
    { when: F("talk_rafa_day2_seen"), jump: "again" },
    { when: NEW("rafa"), jump: "meet" },
    { label: "main" },
    { say: "rafa", text: "\"Orientation was three hours of people telling me where things are. Nobody told me where the kitchen is. I already knew. It was the only thing I knew.\"" },
    { say: "rafa", text: "\"The board put me low. Good. Low is quiet. Nobody challenges you down there but people who want a game, and those are the good ones.\"" },
    { choice: [
      { text: "\"You eaten?\"", steps: [{ say: "rowan", text: "\"You eaten?\"" }, { say: "rafa", text: "\"...Nobody asks me that.\" He looks honestly startled. \"No. I was going to. I was busy feeding Cas.\"" }, { text: "He takes a roll out of his apron pocket and eats it in four bites while you watch." }, { say: "rafa", text: "\"There. Happy?\" A pause. \"Me too, actually.\"" }, LEARN("rafa_x_forgets_to_eat"), AFF("rafa", 2, "Asked whether he had eaten"), NOTE("rafa", "Forgets to eat while he feeds everybody else. Nobody asks him whether he has eaten.")] },
      { text: "\"What's Mama teaching you?\"", steps: [{ say: "rowan", text: "\"What's Mama teaching you?\"" }, { say: "rafa", text: "\"Today? Nothing. Today I wash. You don't get taught till she's watched you wash for a week.\" As if describing a sacred order: \"Thursday, she says. Maybe a peeler.\"" }, LEARN("rafa_x_mama_apprentice")] }] },
    { flag: "talk_rafa_day2_seen" },
    { time: 5 },
    { end: true },
    { label: "meet" },
    { say: "rafa", alias: AL.rafa, text: "\"Vance. The Wildcard.\" He looks you over the way a cook looks into a pot. \"You look like a man who skipped something. Rafael Okonjo. Rafa. You eaten?\"" },
    LEARN("rafa_habit"),
    TELL("rafa", "rowan_x_wildcard"),
    MET("rafa", FULL.rafa),
    { jump: "main" },
    { label: "again" },
    { say: "rafa", text: "\"Roll's gone. Second roll's in the other pocket, for emergencies. You're not an emergency. Yet.\"" },
    { time: 2 }
  ]
});

scene("talk_rafa_classes", {
  steps: [
    VIEW,
    { when: F("talk_rafa_classes_seen"), jump: "again" },
    { when: NEW("rafa"), jump: "meet" },
    { label: "main" },
    { say: "rafa", text: "\"Auxiliary does events, and events need food, so I'm on the event-staff track. Today was 'floor'. Floor means you carry chairs. I carried forty chairs, and nobody fed the people carrying chairs.\"" },
    LEARN("rafa_x_event_staff"),
    { say: "rafa", text: "\"So I fed the people carrying chairs. Banana bread from Mama's tin. Now Ms. Laurent wants to know where the bread came from.\"" },
    { choice: [
      { text: "\"Where did the bread come from?\"", steps: [{ say: "rowan", text: "\"Where did the bread come from?\"" }, { say: "rafa", text: "\"From a tin, on a shelf, belonging to a woman who doesn't need to know.\" He taps his nose. \"She'll know. She knows everything. I'll confess on Monday with a slice.\"" }] },
      { text: "\"What would you cook for a whole tournament?\"", steps: [{ say: "rowan", text: "\"What would you cook for a whole tournament?\"" }, { say: "rafa", text: "\"Oh.\" He nearly sits down on nothing. \"Rice and beans for the players: slow food, keeps you level. Fried plantain at the break, for morale. And for the finalists —\" He stops. \"No. That's for when I do it.\"" }, LEARN("rafa_11"), AFF("rafa", 2, "Asked what he would cook"), NOTE("rafa", "Already has a menu for catering a whole tournament. The finalists' dish is a secret \"for when I do it\".")] }] },
    { flag: "talk_rafa_classes_seen" },
    { time: 5 },
    { end: true },
    { label: "meet" },
    { say: "rafa", alias: AL.rafa, text: "\"Vance. The Wildcard.\" He looks you over the way a cook looks into a pot. \"You look like a man who skipped something. Rafael Okonjo. Rafa. You eaten?\"" },
    LEARN("rafa_habit"),
    TELL("rafa", "rowan_x_wildcard"),
    MET("rafa", FULL.rafa),
    { jump: "main" },
    { label: "again" },
    { say: "rafa", text: "\"Forty-one chairs today. One more than yesterday. Same bread.\"" },
    { time: 2 }
  ]
});

scene("talk_rafa_club_fair", {
  steps: [
    VIEW,
    { when: F("talk_rafa_club_fair_seen"), jump: "again" },
    { when: FAIR, text: (s) => MT("rafa")(s) ? "Behind a trestle table at the edge of the Club Fair Rafa is handing out squares of something golden from a tray, and the queue is longer than any club's." : "Behind a trestle table at the edge of the Club Fair a boy in a chef's bandana is handing out squares of something golden from a tray, and the queue is longer than any club's." },
    { when: NEW("rafa"), jump: "meet" },
    { label: "main" },
    { when: FAIR, say: "rafa", text: "\"There's no cooking club. I asked. So I brought a tray and stood here.\" He hands a square to a boy still signing up for something. \"Now there's a cooking club. It's me.\"" },
    { when: NOT(FAIR), say: "rafa", text: "\"There was no cooking club at the fair. So I brought a tray of cornbread and stood at the edge. By five there was a cooking club. It's me, and a sheet.\"" },
    LEARN("rafa_x_cooking_club"),
    { say: "rafa", text: "\"Pilar from the council came over to tell me I need a charter. I gave her a square. She went away to think about it.\"" },
    { choice: [
      { text: "Take a square.", when: FAIR, steps: [{ text: "It is cornbread, still warm, with something hot hidden in it that arrives a second late." }, { say: "rafa", text: "\"That's the second bite. Everybody comes back for the second bite.\"" }, AFF("rafa", 1, "Came back for the second bite")] },
      { text: "\"Put me on the sheet.\"", steps: [{ say: "rowan", text: "\"Put me on the sheet.\"" }, { say: "rafa", text: "\"Write your name. Underneath, write what you want to eat.\" He watches you write. \"Good. That's the most important sheet on this island.\"" }, LEARN("rafa_x_cooking_club"), AFF("rafa", 1, "Joined his cooking club"), { flag: "talk_rafa_club" }, NOTE("rafa", "Started an unofficial cooking club at the Club Fair with a tray of cornbread. The sign-up sheet asks what you want to eat.")] }] },
    { flag: "talk_rafa_club_fair_seen" },
    { time: 5 },
    { end: true },
    { label: "meet" },
    { say: "rafa", alias: AL.rafa, text: "\"Vance. The Wildcard.\" He looks you over the way a cook looks into a pot. \"You look like a man who skipped something. Rafael Okonjo. Rafa. You eaten?\"" },
    LEARN("rafa_habit"),
    TELL("rafa", "rowan_x_wildcard"),
    MET("rafa", FULL.rafa),
    { jump: "main" },
    { label: "again" },
    { say: "rafa", text: "\"Tray's empty. Charter's pending. Club's thriving.\"" },
    { time: 2 }
  ]
});

scene("talk_rafa_bonfire", {
  steps: [
    VIEW,
    { when: F("talk_rafa_bonfire_seen"), jump: "again" },
    { when: D5, text: (s) => MT("rafa")(s) ? "At the grill by the fire Rafa has his sleeves pushed up and the firelight on his face, feeding people in order of how unhappy they look." : "At the grill by the fire a boy in a chef's bandana has his sleeves pushed up and the firelight on his face, feeding people in order of how unhappy they look." },
    Object.assign({}, LEARN("rafa_1"), { when: D5 }),
    { when: NEW("rafa"), jump: "meet" },
    { label: "main" },
    { when: D5, say: "rafa", text: "\"Corn, plantain, and fish from this morning's boats. Mama gave me the grill for the night. The *whole* grill.\" He turns a skewer. \"I'm being calm about it. Look how calm I'm being.\"" },
    { when: D5, choice: [
      { text: "\"What's good?\"", steps: [{ say: "rowan", text: "\"What's good?\"" }, { say: "rafa", text: "\"Everything. But for you —\" He picks a skewer without looking. \"Plantain. You've had a week. Plantain is for a week.\"" }, AFF("rafa", 1, "Let him choose")] },
      { text: "\"Give me the tongs for ten minutes. Go and eat.\"", steps: [{ say: "rowan", text: "\"Give me the tongs for ten minutes. Go and eat.\"" }, { say: "rafa", text: "\"...You'd do that?\" He hands you the tongs as if they were a baby. \"Ten minutes. Turn them at the char, not before.\"" }, { text: "He sits on a log and eats for the first time all evening, and does not once take his eyes off the grill." }, LEARN("rafa_x_forgets_to_eat"), AFF("rafa", 2, "Took the grill so he could eat")] }] },
    { when: D6, say: "rafa", text: "\"The fire? Forty skewers. Thirty-nine came back as sticks. The fortieth I gave to the gull that follows Mikoto, because it had been very patient.\"" },
    Object.assign({}, LEARN("mikoto_x_gull_pemberton"), { when: D6 }),
    Object.assign({}, TELL("rafa", "mikoto_x_gull_pemberton"), { when: D6 }),
    { when: D6, say: "rafa", text: "\"Cas commentated every plate, and people ate faster. I think we've invented something.\"" },
    Object.assign({}, LEARN("cas_like_4"), { when: D6 }),
    { when: D6, choice: [
      { text: "\"I missed it. Save me a skewer next time.\"", steps: [{ say: "rowan", text: "\"I missed it. Save me a skewer next time.\"" }, { say: "rafa", text: "\"I saved you one this time. It's in Mama's warmer, behind the beans. Go. Don't tell Cas.\"" }, AFF("rafa", 1, "Wanted a skewer")] },
      { text: "\"You invented a cooking show.\"", steps: [{ say: "rowan", text: "\"You invented a cooking show.\"" }, { say: "rafa", text: "\"Don't say that in front of him. He'll want a theme tune.\"" }] }] },
    { flag: "talk_rafa_bonfire_seen" },
    { time: 5 },
    { end: true },
    { label: "meet" },
    { say: "rafa", alias: AL.rafa, text: "\"Vance. The Wildcard.\" He looks you over the way a cook looks into a pot. \"You look like a man who skipped something. Rafael Okonjo. Rafa. You eaten?\"" },
    LEARN("rafa_habit"),
    TELL("rafa", "rowan_x_wildcard"),
    MET("rafa", FULL.rafa),
    { jump: "main" },
    { label: "again" },
    { say: "rafa", text: "\"Grill's cold. Hands are warm. Good night.\"" },
    { time: 2 }
  ]
});

scene("talk_rafa_town", {
  steps: [
    VIEW,
    { when: F("talk_rafa_town_seen"), jump: "again" },
    { when: NM, text: (s) => MT("rafa")(s) ? "At a spice stall at the Night Market Rafa and an old woman with gold teeth are arguing, with enormous pleasure, about cardamom." : "At a spice stall at the Night Market a boy in a chef's bandana and an old woman with gold teeth are arguing, with enormous pleasure, about cardamom." },
    { when: NEW("rafa"), jump: "meet" },
    { label: "main" },
    { say: "rafa", text: "\"Port Mulligan's got a fish market at six, a fruit man who talks about his knee, and now this.\" He holds up a twist of paper. \"Black cardamom. Smoked. She had three jars. I have one. That was a negotiation.\"" },
    LEARN("rafa_like_6"),
    { say: "rafa", text: "\"Mama sent me with a list. I did the list. This isn't on the list. This is for me.\"" },
    { choice: [
      { text: "\"What will you make with it?\"", steps: [{ say: "rowan", text: "\"What will you make with it?\"" }, { say: "rafa", text: "\"Something for my father's weekly call.\" He says it lightly. \"So that when he asks what I'm learning, I can say 'smoke', and he can't argue with smoke.\"" }, LEARN("rafa_x_cardamom_father", "rafa_dislike_5"), AFF("rafa", 1, "Asked what it was for"), NOTE("rafa", "Bought smoked black cardamom at the Night Market \"for my father's weekly call\".")] },
      { text: "\"Let me buy you something that's not on a list.\"", steps: [{ say: "rowan", text: "\"Let me buy you something that's not on a list.\"" }, { say: "rafa", text: "\"Off the list?\" He is visibly moved. \"A pear. That one.\" A finger moves. \"Not that one. That one's been to a party.\"" }, AFF("rafa", 1, "Bought him something off the list")] }] },
    { flag: "talk_rafa_town_seen" },
    { time: 5 },
    { end: true },
    { label: "meet" },
    { say: "rafa", alias: AL.rafa, text: "\"Vance. The Wildcard.\" He looks you over the way a cook looks into a pot. \"You look like a man who skipped something. Rafael Okonjo. Rafa. You eaten?\"" },
    LEARN("rafa_habit"),
    TELL("rafa", "rowan_x_wildcard"),
    MET("rafa", FULL.rafa),
    { jump: "main" },
    { label: "again" },
    { say: "rafa", text: "\"Smoke. I'll practice saying it on the phone.\"" },
    { time: 2 }
  ]
});

scene("talk_rafa_beach", {
  steps: [
    VIEW,
    { when: F("talk_rafa_beach_seen"), jump: "again" },
    { text: (s) => MT("rafa")(s) ? "Rafa has claimed a towel table at the back of the cove and filled it for a crowd that hasn't arrived yet: rice balls, cut mango, a cool box of something pink." : "A boy in a chef's bandana has claimed a towel table at the back of the cove and filled it for a crowd that hasn't arrived yet: rice balls, cut mango, a cool box of something pink." },
    { when: NEW("rafa"), jump: "meet" },
    { label: "main" },
    { say: "rafa", text: "\"Swim squad asked for 'snacks'. These are snacks.\" They are a feast. \"If I called it lunch, Mama would want to inspect it. Snacks don't get inspected.\"" },
    { say: "rafa", text: "\"Sunny's eaten four rice balls between whistles. Baylee's going red in real time; I've given him mango and the shady end of the table. Somebody has to look after the big ones.\"" },
    { choice: [
      { text: "\"Did you swim?\"", steps: [{ say: "rowan", text: "\"Did you swim?\"" }, { say: "rafa", text: "\"Me? I cook near water. That's my relationship with water. It's a good one. It's respectful.\"" }, LEARN("rafa_x_no_swim"), NOTE("rafa", "Does not swim: \"I cook near water. That's my relationship with water.\"")] },
      { text: "Sit down and eat with him.", steps: [{ text: "You sit. He serves you before himself, which you expected, and then, after a look from you, serves himself, which you did not." }, LEARN("rafa_x_forgets_to_eat"), { say: "rafa", text: "\"There. Two people eating. That's a table.\"" }, AFF("rafa", 2, "Made him sit and eat")] }] },
    { flag: "talk_rafa_beach_seen" },
    { time: 5 },
    { end: true },
    { label: "meet" },
    { say: "rafa", alias: AL.rafa, text: "\"Vance. The Wildcard.\" He looks you over the way a cook looks into a pot. \"You look like a man who skipped something. Rafael Okonjo. Rafa. You eaten?\"" },
    LEARN("rafa_habit"),
    TELL("rafa", "rowan_x_wildcard"),
    MET("rafa", FULL.rafa),
    { jump: "main" },
    { label: "again" },
    { say: "rafa", text: "\"Mango's gone. Rice balls are going. The pink stuff is a secret, even from me.\"" },
    { time: 2 }
  ]
});

scene("talk_rafa_week2", {
  steps: [
    VIEW,
    { when: F("talk_rafa_week2_seen"), jump: "again" },
    { when: NEW("rafa"), jump: "meet" },
    { label: "main" },
    { say: "rafa", text: "\"The printed sheet says I went down two. Good. I played four games this week and lost three of them talking about lunch.\"" },
    { say: "rafa", text: "\"Mama gave me a peeler on Thursday. My own, with my name scratched in the handle.\" He shows you: RAFA, in her capitals. \"I'm not going to make a thing of it.\"" },
    LEARN("rafa_x_peeler", "rafa_x_mama_apprentice"),
    { when: MT("hedda"), say: "rafa", text: "\"And Hedda left a leaflet on my tray. About fish. I read it to the end. Twice.\" He checks a pot that isn't there. \"She'd written 'acceptable' next to my name. I'm going to get a better word than 'acceptable' out of her if it takes all year.\"" },
    Object.assign({}, LEARN("rafa_x_hedda_word"), { when: MT("hedda") }),
    { choice: [
      { text: "\"You're making a thing of it.\"", steps: [{ say: "rowan", text: "\"You're making a thing of it.\"" }, { say: "rafa", text: "\"I'm making the biggest thing of it.\" A big warm laugh. \"Don't tell anybody in Rare Hall. They'll all want peelers.\"" }, AFF("rafa", 1, "Let him make a thing of it")] },
      { text: "\"What would it take, a better word from Hedda?\"", when: MT("hedda"), steps: [{ say: "rowan", text: "\"What would it take, a better word from Hedda?\"" }, { say: "rafa", text: "\"Fish she can't argue with. Caught right, used whole, nothing wasted.\" He has thought about this. \"So: a fisherman, a recipe and nerve. I have one of the three.\"" }, LEARN("rafa_x_hedda_word"), NOTE("rafa", "Wants to earn a better word than \"acceptable\" from Hedda, with fish she cannot argue with.")] }] },
    { flag: "talk_rafa_week2_seen" },
    { time: 5 },
    { end: true },
    { label: "meet" },
    { say: "rafa", alias: AL.rafa, text: "\"Vance. The Wildcard.\" He looks you over the way a cook looks into a pot. \"You look like a man who skipped something. Rafael Okonjo. Rafa. You eaten?\"" },
    LEARN("rafa_habit"),
    TELL("rafa", "rowan_x_wildcard"),
    MET("rafa", FULL.rafa),
    { jump: "main" },
    { label: "again" },
    { say: "rafa", text: "\"Peeler's in my pocket. It goes everywhere now. You eaten?\"" },
    { time: 2 }
  ]
});

scene("talk_marit_post_placement", {
  steps: [
    VIEW,
    { when: F("talk_marit_post_placement_seen"), jump: "again" },
    { text: (s) => MT("marit")(s) ? "Under the arch of the main gate Marit stands with her arms flung wide, declaiming at the stone. The stone, delighted, answers." : "Under the arch of the main gate a girl with flame-orange hair and orange bows stands with her arms flung wide, declaiming at the stone. The stone, delighted, answers." },
    { when: NEW("marit"), jump: "meet" },
    { label: "main" },
    { say: "marit", text: "\"Rowan **VANCE!** You find me in *mourning!* **ZERO** wins! **THREE** losses! A *tragedy* in three acts, and I played every one of them to the back row!\"" },
    LEARN("marit_x_placement"),
    { say: "marit", text: "\"Act one: Noor, who ruled on my opening while beating me with it. Act two: Mikoto, who apologized all the way to my Hero. Act three: Rafa, who gave me a biscuit afterward. I died *beautifully* every time.\"" },
    LEARN("noor_x_placement", "mikoto_x_placement", "rafa_x_placement"),
    { say: "marit", text: "\"I'm fine, actually,\" she adds, quick and ordinary. \"Three twenty-minute games. Nobody died. I just like saying it.\"" },
    LEARN("marit_x_real_voice"),
    { when: RW, say: "marit", text: (s) => ("\"And YOU! " + P(s).rec + "! " + (s.flags["marit_cast_rowan"] ? "The BROODING STRANGER" : "The Wildcard") + " triumphs in the domes! I demand it told at supper speed, with pauses!\"") },
    { when: RL, say: "marit", text: (s) => ("\"And you went " + P(s).rec + ". Then we are a COMPANY of tragedians!\" Ordinary: \"Sit with me a minute. Losing's nicer in pairs.\"") },
    TELL("marit", "rowan_x_placement_record"),
    { choice: [
      { text: "\"Zero and three, and you're still the loudest person on the island.\"", steps: [{ say: "rowan", text: "\"Zero and three, and you're still the loudest person on the island.\"" }, { say: "marit", text: "\"*Thank* you.\" She bows to the arch. The arch bows back. \"That's the only review I wanted.\"" }, AFF("marit", 1, "Gave her the review she wanted")] },
      { text: "\"Does it actually sting?\"", steps: [{ say: "rowan", text: "\"Does it actually sting?\"" }, { say: "marit", text: "\"A bit.\" The ordinary voice, after a moment. \"Not the losing. The quiet afterward, when they write down the result and nobody says anything.\"" }, LEARN("marit_x_quiet_afterward"), { say: "marit", text: "\"But the *ARCH* applauded!\"" }, AFF("marit", 2, "Asked gently how it really felt"), NOTE("marit", "Lost all three of her placements and did not mind the losing; she minded the quiet afterward, when nobody said anything.")] }] },
    { flag: "talk_marit_post_placement_seen" },
    { time: 5 },
    { end: true },
    { label: "meet" },
    { say: "marit", alias: AL.marit, text: "\"Rowan **VANCE!** The last name on the roll, read out to a *gasp!* I *led* the gasp!\" Two flame-orange tufts of hair quiver. \"Marit Solberg! Commentary track! Theater kid **EXTRAORDINAIRE!**\"" },
    LEARN("marit_x_theater_kid"),
    TELL("marit", "rowan_x_wildcard"),
    MET("marit", FULL.marit),
    { jump: "main" },
    { label: "again" },
    { say: "marit", text: "\"**ENCORE!**\" To the arch. The arch obliges. Ordinary: \"It does that every time. I'm in love.\"" },
    { time: 2 }
  ]
});

scene("talk_marit_evening1", {
  steps: [
    VIEW,
    { when: F("talk_marit_evening1_seen"), jump: "again" },
    { text: (s) => MT("marit")(s) ? "At the edge of the water on the Commons beach, Marit is watching the sun go down as if she had paid for the seat." : "At the edge of the water on the Commons beach, a girl with flame-orange hair and orange bows is watching the sun go down as if she had paid for the seat." },
    { when: NEW("marit"), jump: "meet" },
    { label: "main" },
    { say: "marit", text: "\"*Seven o'clock!* Exactly as the porter promised! Down it goes, like a *CURTAIN!*\" Ordinary: \"I came down to see if it really does it all at once. It really does.\"" },
    { say: "marit", text: "\"Rare Hall dines under a portrait of a man with a quill. The Commons had *eighteen people* and *one pot*, and I could hear the laughing from the road. I'm coming down here for every sunset. I've decided.\"" },
    LEARN("marit_x_sunsets"),
    { choice: [
      { text: "\"Every sunset? That's a lot of evenings.\"", steps: [{ say: "rowan", text: "\"Every sunset? That's a lot of evenings.\"" }, { say: "marit", text: "\"That's the *point!*\" Quick, ordinary: \"I don't know what I'm going to do with that much evening. So I'll do this with it.\"" }, AFF("marit", 1, "Understood about the evenings")] },
      { text: "\"Come down for supper some night. Mama won't mind.\"", steps: [{ say: "rowan", text: "\"Come down for supper some night. Mama won't mind.\"" }, { say: "marit", text: "\"Won't she?\" Both hands to her collar. \"A **CAMEO APPEARANCE!** At the Commons table!\" Ordinary: \"I'd like that. I'd be very well behaved. For about four minutes.\"" }, LEARN("marit_x_commons_supper"), AFF("marit", 2, "Invited her to the Commons table"), NOTE("marit", "Comes down to the Commons beach for the sunset. Would like to be invited to Mama's table.")] }] },
    { flag: "talk_marit_evening1_seen" },
    { time: 5 },
    { end: true },
    { label: "meet" },
    { say: "marit", alias: AL.marit, text: "\"Rowan **VANCE!** The last name on the roll, read out to a *gasp!* I *led* the gasp!\" Two flame-orange tufts of hair quiver. \"Marit Solberg! Commentary track! Theater kid **EXTRAORDINAIRE!**\"" },
    LEARN("marit_x_theater_kid"),
    TELL("marit", "rowan_x_wildcard"),
    MET("marit", FULL.marit),
    { jump: "main" },
    { label: "again" },
    { say: "marit", text: "\"And the house lights come *UP!*\" The stars, she means. Ordinary: \"Isn't it good? It's free.\"" },
    { time: 2 }
  ]
});

scene("talk_marit_day2", {
  steps: [
    VIEW,
    { when: F("talk_marit_day2_seen"), jump: "again" },
    { when: BOARD, text: (s) => MT("marit")(s) ? "Marit stands on the curb of the path by the board, reading the first-year names aloud as they clatter in, to an audience that did not ask for one and is enjoying it anyway." : "A girl with flame-orange hair and orange bows stands on the curb of the path by the board, reading the first-year names aloud as they clatter in, to an audience that did not ask for one and is enjoying it anyway." },
    { when: NEW("marit"), jump: "meet" },
    { label: "main" },
    { say: "marit", text: "\"And at a hundred and forty-**FOUR**, ladies and gentlemen, the bottom of the bill, a *star* in the making —\" Ordinary: \"It's me. I'm a hundred and forty-four. I'm thrilled. There's nowhere to go but up.\"" },
    LEARN("marit_x_placement"),
    { when: AFT(8.1), say: "marit", text: "\"And Professor Santángel opened the Season from the steps in eleven words. I counted. I've never been so jealous of a man's economy.\"" },
    { choice: [
      { text: "\"A hundred and forty-four is a long way up.\"", steps: [{ say: "rowan", text: "\"A hundred and forty-four is a long way up.\"" }, { say: "marit", text: "\"It's a **JOURNEY!**\" Then, ordinary: \"Honestly? I'd rather climb from the bottom with everybody watching than start in the middle and have nobody notice.\"" }, LEARN("marit_dislike_4"), AFF("marit", 1, "Took her climb seriously"), NOTE("marit", "Placed last of all the first-years, a hundred and forty-four, and is thrilled: \"nowhere to go but up\".")] },
      { text: "Read your own line off the board for her, as grandly as you can.", steps: [{ text: "You find your line and read it out in your biggest voice. She clutches her heart." }, { say: "marit", text: "\"*Projection!* From the *diaphragm!* Rowan Vance, you have been holding out on me!\"" }, AFF("marit", 2, "Played along with the bit")] }] },
    { flag: "talk_marit_day2_seen" },
    { time: 5 },
    { end: true },
    { label: "meet" },
    { say: "marit", alias: AL.marit, text: "\"Rowan **VANCE!** The last name on the roll, read out to a *gasp!* I *led* the gasp!\" Two flame-orange tufts of hair quiver. \"Marit Solberg! Commentary track! Theater kid **EXTRAORDINAIRE!**\"" },
    LEARN("marit_x_theater_kid"),
    TELL("marit", "rowan_x_wildcard"),
    MET("marit", FULL.marit),
    { jump: "main" },
    { label: "again" },
    { say: "marit", text: "\"And at a hundred and forty-four —\" Ordinary: \"Still me. I'll tell you when it changes. You'll hear.\"" },
    { time: 2 }
  ]
});

scene("talk_marit_classes", {
  steps: [
    VIEW,
    { when: F("talk_marit_classes_seen"), jump: "again" },
    { when: NEW("marit"), jump: "meet" },
    { label: "main" },
    { when: D3, say: "marit", text: "\"Voice and Stage Presence! Ms. Laurent made us each stand on the stage of the Little Theater for sixty seconds in *total silence* while the class looked at us.\"" },
    { when: D3, say: "marit", text: "\"I did it like a statue that had been told a secret. Ms. Laurent said 'better', which from her is a standing ovation.\" Ordinary: \"I nearly broke at fifty. The silence in that room has *weight*.\"" },
    Object.assign({}, LEARN("marit_x_silent_minute"), { when: D3 }),
    { when: D5, say: "marit", text: "\"Casting One! Play-by-play and color! I am color. I am *all* of the color. Ms. Laurent has asked me to leave some for the others.\"" },
    Object.assign({}, LEARN("marit_x_theater_kid"), { when: D5 }),
    { when: D5, say: "marit", text: "\"Cas does play-by-play, and he's so good it's annoying.\" Quick, ordinary: \"He catches on a word, sometimes, when he isn't on. Only for half a second. I wait for him. I'm good at waiting, when it's somebody else.\"" },
    Object.assign({}, LEARN("cas_7", "cas_like_5"), { when: D5 }),
    Object.assign({}, WITNESS(["marit"], "cas_7"), { when: D5 }),
    { choice: [
      { text: "\"What's the hardest part of the silent minute?\"", when: D3, steps: [{ say: "rowan", text: "\"What's the hardest part of the silent minute?\"" }, { say: "marit", text: "\"Not filling it.\" The ordinary voice, straight away. \"Every bone in me wants to fill it. I'm working on it. Don't tell anybody; it ruins the brand.\"" }, LEARN("marit_x_silent_minute"), AFF("marit", 2, "Asked about the silence"), NOTE("marit", "Finds Ms. Laurent's silent minute on stage the hardest exercise: \"Every bone in me wants to fill it.\"")] },
      { text: "\"Save some color for Cas.\"", when: D5, steps: [{ say: "rowan", text: "\"Save some color for Cas.\"" }, { say: "marit", text: "\"He doesn't need color. He has *timing*.\" Ordinary: \"I'd trade him, honestly.\"" }] },
      { text: "\"You're a natural.\"", steps: [{ say: "rowan", text: "\"You're a natural.\"" }, { say: "marit", text: "\"I'm a **TRAINED** natural! Years of practice! In front of a *mirror!*\" Ordinary: \"And a dog. The dog was a tough crowd.\"" }, AFF("marit", 1, "Called her a natural")] }] },
    { flag: "talk_marit_classes_seen" },
    { time: 5 },
    { end: true },
    { label: "meet" },
    { say: "marit", alias: AL.marit, text: "\"Rowan **VANCE!** The last name on the roll, read out to a *gasp!* I *led* the gasp!\" Two flame-orange tufts of hair quiver. \"Marit Solberg! Commentary track! Theater kid **EXTRAORDINAIRE!**\"" },
    LEARN("marit_x_theater_kid"),
    TELL("marit", "rowan_x_wildcard"),
    MET("marit", FULL.marit),
    { jump: "main" },
    { label: "again" },
    { say: "marit", text: "\"Sixty seconds. I did fifty-eight and a gasp. The gasp was involuntary. It counts as art.\"" },
    { time: 2 }
  ]
});

scene("talk_marit_club_fair", {
  steps: [
    VIEW,
    { when: F("talk_marit_club_fair_seen"), jump: "again" },
    { when: FAIR, text: (s) => MT("marit")(s) ? "The theater club's stall is a costume rail, a trunk and Marit, standing on the trunk, recruiting the entire fair at once." : "The theater club's stall is a costume rail, a trunk and a girl with flame-orange hair and orange bows, standing on the trunk, recruiting the entire fair at once." },
    { when: NEW("marit"), jump: "meet" },
    { label: "main" },
    { when: FAIR, say: "marit", text: "\"**AUDITIONS!** Thursday! The Little Theater! Bring a monologue, bring a *pulse!*\" She spots you. \"Rowan Vance! A face for the back row! I'm putting you down as a *maybe*, in very large letters!\"" },
    { when: NOT(FAIR), say: "marit", text: "\"The theater club has sixteen new members, ladies and gentlemen, and *eleven* of them are mine! I recruited from a trunk. It's the only way.\"" },
    LEARN("marit_x_theater_recruiter"),
    { say: "marit", text: "\"And my roommate painted the banner! THEATER, in letters that lean as if they're running for a bus.\" Ordinary: \"She was supposed to join something. She painted for three hours instead. It's the best thing at the fair.\"" },
    LEARN("marit_x_rooms_with_eloise", "eloise_x_theater_banner"),
    TELL("marit", "eloise_x_theater_banner"),
    { choice: [
      { text: "\"Put me down as a maybe.\"", steps: [{ say: "rowan", text: "\"Put me down as a maybe.\"" }, { say: "marit", text: "\"*MAYBE!*\" She writes it enormous. \"A maybe is a yes that hasn't found its *entrance*.\"" }, AFF("marit", 1, "Let her put him down as a maybe"), { flag: "talk_marit_maybe" }] },
      { text: "\"Who are you casting as the villain?\"", steps: [{ say: "rowan", text: "\"Who are you casting as the villain?\"" }, { say: "marit", text: "\"Nobody yet. A villain must be *found*, not cast.\" She narrows her eyes at the fair in general. \"I'll know him when he annoys me.\"" }] }] },
    { flag: "talk_marit_club_fair_seen" },
    { time: 5 },
    { end: true },
    { label: "meet" },
    { say: "marit", alias: AL.marit, text: "\"Rowan **VANCE!** The last name on the roll, read out to a *gasp!* I *led* the gasp!\" Two flame-orange tufts of hair quiver. \"Marit Solberg! Commentary track! Theater kid **EXTRAORDINAIRE!**\"" },
    LEARN("marit_x_theater_kid"),
    TELL("marit", "rowan_x_wildcard"),
    MET("marit", FULL.marit),
    { jump: "main" },
    { label: "again" },
    { say: "marit", text: "\"The maybe is still in very large letters. They don't fade. I used the good pen.\"" },
    { time: 2 }
  ]
});

scene("talk_marit_bonfire", {
  steps: [
    VIEW,
    { when: F("talk_marit_bonfire_seen"), jump: "again" },
    { when: NEW("marit"), jump: "meet" },
    { label: "main" },
    { when: D5, say: "marit", text: "\"**BEHOLD!** The Commons fire! I made an *entrance* down the dunes with a *lantern!* Did you see? Cas saw. Cas described it back to me *afterward*, in full.\"" },
    Object.assign({}, LEARN("marit_habit", "marit_x_lantern_entrance"), { when: D5 }),
    { when: D5, say: "marit", text: "\"Fires are my favorite thing,\" she says, ordinary. \"A big room with no walls, and everybody facing the same way.\" Then, at full volume, to the circle: \"WHO HAS THE SHELL?\"" },
    Object.assign({}, LEARN("marit_like_7"), { when: D5 }),
    { when: D6, say: "marit", text: "\"The *FIRE!* Rowan Vance, last night was a **TRIUMPH!** Forty minutes of Nathan Whisper and a goat, and not one person left!\"" },
    Object.assign({}, LEARN("nathan_x_shell_story"), { when: D6 }),
    { when: D6, say: "marit", text: "\"That's what I want,\" she adds, ordinary. \"A story so bad and so honest that nobody leaves.\"" },
    { choice: [
      { text: "\"Which bit would you put in a play?\"", steps: [{ say: "rowan", text: "\"Which bit would you put in a play?\"" }, { say: "marit", text: "\"Easy. When the shell went round, and everybody went *quiet* to listen.\" A small, real pause. \"Not the bad quiet. The other one.\"" }, LEARN("marit_like_7"), AFF("marit", 1, "Asked about her favorite moment"), NOTE("marit", "Loves bonfires: \"a big room with no walls, and everybody facing the same way\".")] },
      { text: "\"Your entrance was very good.\"", when: D5, steps: [{ say: "rowan", text: "\"Your entrance was very good.\"" }, { say: "marit", text: "\"It was *magnificent*.\" Ordinary: \"I practiced on the dune for twenty minutes. Don't tell. I fell over twice.\"" }, LEARN("marit_x_lantern_entrance"), AFF("marit", 1, "Praised the entrance")] }] },
    { flag: "talk_marit_bonfire_seen" },
    { time: 5 },
    { end: true },
    { label: "meet" },
    { say: "marit", alias: AL.marit, text: "\"Rowan **VANCE!** The last name on the roll, read out to a *gasp!* I *led* the gasp!\" Two flame-orange tufts of hair quiver. \"Marit Solberg! Commentary track! Theater kid **EXTRAORDINAIRE!**\"" },
    LEARN("marit_x_theater_kid"),
    TELL("marit", "rowan_x_wildcard"),
    MET("marit", FULL.marit),
    { jump: "main" },
    { label: "again" },
    { say: "marit", text: "\"And the embers go down, and the curtain comes in, *slowly*...\" Ordinary: \"Good night, fire.\"" },
    { time: 2 }
  ]
});

scene("talk_marit_town", {
  steps: [
    VIEW,
    { when: F("talk_marit_town_seen"), jump: "again" },
    { when: NM, text: (s) => MT("marit")(s) ? "At the Night Market Marit holds a paper lantern above her head like a torch in a play about a revolution." : "At the Night Market a girl with flame-orange hair and orange bows holds a paper lantern above her head like a torch in a play about a revolution." },
    { when: NEW("marit"), jump: "meet" },
    { label: "main" },
    { say: "marit", text: "\"Port Mulligan! *Lanterns!* A brass band with *three tunes!* And a fortune-teller at the end of the yard who reads your *deck!*\"" },
    { when: OR(NM, D7), say: "marit", text: "\"Madame Oru turned three of my cards and said I was 'a lamp in a room with too many windows'.\" Ordinary, after a beat: \"I don't know what it means. I bought a lantern about it.\"" },
    Object.assign({}, LEARN("marit_x_deck_reading"), { when: OR(NM, D7) }),
    { choice: [
      { text: "\"What do you think it means?\"", when: OR(NM, D7), steps: [{ say: "rowan", text: "\"What do you think it means?\"" }, { say: "marit", text: "\"That I'm very bright and none of it stays in.\" The ordinary voice, quite quiet. Then, too brightly: \"Or that I need *CURTAINS!* Ha!\"" }, { text: "She swings the lantern. It does not quite cover the pause." }, LEARN("marit_x_deck_reading"), AFF("marit", 1, "Asked what she thought"), NOTE("marit", "Had her deck read at the Night Market: \"a lamp in a room with too many windows\". Bought a lantern about it.")] },
      { text: "\"Tragically vague.\"", when: OR(NM, D7), steps: [{ say: "rowan", text: "\"Tragically vague.\"" }, { say: "marit", text: "\"**TRAGICALLY VAGUE!** Exactly! I *said* that! You *get* it!\"" }, AFF("marit", 1, "Got the joke")] },
      { text: "\"Are you going to the Night Market?\"", when: NOT(OR(NM, D7)), steps: [{ say: "rowan", text: "\"Are you going to the Night Market?\"" }, { say: "marit", text: "\"Am I *GOING?* There are lanterns! There is a fortune-teller! There will be *DRAMA!*\" Ordinary: \"There'll be fried dough, mostly. I'm going for the dough.\"" }] }] },
    { flag: "talk_marit_town_seen" },
    { time: 5 },
    { end: true },
    { label: "meet" },
    { say: "marit", alias: AL.marit, text: "\"Rowan **VANCE!** The last name on the roll, read out to a *gasp!* I *led* the gasp!\" Two flame-orange tufts of hair quiver. \"Marit Solberg! Commentary track! Theater kid **EXTRAORDINAIRE!**\"" },
    LEARN("marit_x_theater_kid"),
    TELL("marit", "rowan_x_wildcard"),
    MET("marit", FULL.marit),
    { jump: "main" },
    { label: "again" },
    { say: "marit", text: "\"The lantern is lit. The room has windows. We're managing.\"" },
    { time: 2 }
  ]
});

scene("talk_marit_beach", {
  steps: [
    VIEW,
    { when: F("talk_marit_beach_seen"), jump: "again" },
    { when: NEW("marit"), jump: "meet" },
    { label: "main" },
    { say: "marit", text: "\"Driftwood Cove! A *beach day*, ladies and gentlemen! Sunny in the high chair, Saoirse on a surfboard, and Baylee Halvorsen turning the color of a *stage light!*\"" },
    LEARN("sunny_x_beach_lifeguard"),
    { say: "marit", text: "\"I have been into the sea *once*, dramatically, and now I am drying in the sun, *dramatically*.\" She lies on a towel in a black swimsuit with the flame clips still in, like an exclamation mark at rest." },
    LEARN("marit_4"),
    { say: "marit", text: "\"Pippa's got about forty frames of me already,\" she says, ordinary. \"She says I'm the only person on the island who poses correctly. She means constantly.\"" },
    { choice: [
      { text: "Lie down on the next towel and say nothing for a while.", steps: [{ text: "You do. For almost a minute she manages it too. Then, quietly, in the real voice:" }, { say: "marit", text: "\"This is nice. This is the good kind.\"" }, LEARN("marit_x_shared_quiet"), AFF("marit", 2, "Shared a quiet minute"), NOTE("marit", "Can manage nearly a minute of comfortable quiet, if somebody lies on the next towel and does not fill it.")] },
      { text: "\"Do one more dramatic entrance into the sea. I'll watch.\"", steps: [{ say: "rowan", text: "\"Do one more dramatic entrance into the sea. I'll watch.\"" }, { say: "marit", text: "\"*FINALLY!* An *audience!*\"" }, { text: "She runs, shrieks at the cold, and goes under in a way that would earn a curtain call anywhere." }, AFF("marit", 1, "Gave her an audience")] }] },
    { flag: "talk_marit_beach_seen" },
    { time: 5 },
    { end: true },
    { label: "meet" },
    { say: "marit", alias: AL.marit, text: "\"Rowan **VANCE!** The last name on the roll, read out to a *gasp!* I *led* the gasp!\" Two flame-orange tufts of hair quiver. \"Marit Solberg! Commentary track! Theater kid **EXTRAORDINAIRE!**\"" },
    LEARN("marit_x_theater_kid"),
    TELL("marit", "rowan_x_wildcard"),
    MET("marit", FULL.marit),
    { jump: "main" },
    { label: "again" },
    { say: "marit", text: "\"Still drying. Dramatically. It's a long run.\"" },
    { time: 2 }
  ]
});

scene("talk_marit_week2", {
  steps: [
    VIEW,
    { when: F("talk_marit_week2_seen"), jump: "again" },
    { when: NEW("marit"), jump: "meet" },
    { label: "main" },
    { say: "marit", text: "\"The *SHEET!* From a hundred and forty-four to a hundred and *twenty-nine!* Fifteen places, ladies and gentlemen! A *rise!* A *narrative!*\"" },
    { when: (s) => s.day <= 9, say: "marit", text: "\"And on the ninth, The Top Deck returns! Bex says I may sit in the audience and 'react'. I have been rehearsing my reactions.\"" },
    { when: (s) => s.day > 9, say: "marit", text: "\"And Bex let me react at The Top Deck's premiere. I reacted so well they put a camera on me. *Twice*.\"" },
    LEARN("marit_x_top_deck_react"),
    { when: F("marit_cast_rowan"), say: "marit", text: "\"My brooding stranger is on the sheet too. I *checked*. I check every Monday.\"" },
    { choice: [
      { text: "\"Show me a reaction.\"", steps: [{ say: "rowan", text: "\"Show me a reaction.\"" }, { text: "She gasps, clutches her collar, staggers, recovers." }, { say: "marit", text: "\"That one's 'Lilia Mann is still number one'.\" Ordinary: \"I've got eleven. That's the best one.\"" }, AFF("marit", 1, "Asked for a reaction")] },
      { text: "\"Fifteen places. You must be proud.\"", steps: [{ say: "rowan", text: "\"Fifteen places. You must be proud.\"" }, { say: "marit", text: "\"*Proud?*\" Then, ordinary: \"...Yes. Actually. I lost a lot of games to get here, and I won some I didn't expect.\"" }, AFF("marit", 1, "Was glad for her")] }] },
    { flag: "talk_marit_week2_seen" },
    { time: 5 },
    { end: true },
    { label: "meet" },
    { say: "marit", alias: AL.marit, text: "\"Rowan **VANCE!** The last name on the roll, read out to a *gasp!* I *led* the gasp!\" Two flame-orange tufts of hair quiver. \"Marit Solberg! Commentary track! Theater kid **EXTRAORDINAIRE!**\"" },
    LEARN("marit_x_theater_kid"),
    TELL("marit", "rowan_x_wildcard"),
    MET("marit", FULL.marit),
    { jump: "main" },
    { label: "again" },
    { say: "marit", text: "\"A hundred and twenty-nine! I've written it on my mirror. I'll tell you when it changes.\"" },
    { time: 2 }
  ]
});

scene("talk_marit_tod", {
  steps: [
    VIEW,
    { when: F("talk_marit_tod_seen"), jump: "again" },
    { when: NEW("marit"), jump: "meet" },
    { label: "main" },
    { say: "marit", text: "\"Rowan Vance. Last night.\" The ordinary voice, straight away. \"Fiona's game. Did that really happen, or did I write it?\"" },
    { when: F("tod_marit_hushed"), say: "marit", text: "\"A whole minute of silence. Ashton's dare. I want you to know I hated every second of it, and I'm *proud* of every second of it. Those aren't opposites. I checked.\"" },
    Object.assign({}, LEARN("marit_x_tod_silence"), { when: F("tod_marit_hushed") }),
    { when: F("tod_kissed_marit"), say: "marit", text: "\"And you —\" The big voice tries: \"The *BROODING* —\" and gives up. \"No. I'm not doing a bit about it. It was nice. I'm saying it plainly, so it's said.\"" },
    Object.assign({}, LEARN("marit_x_tod_kiss_nice"), { when: F("tod_kissed_marit") }),
    { when: AND(F("tod_named_marit"), NF("tod_kissed_marit")), say: "marit", text: "\"And you said my name. When Fiona asked. In front of the whole *cove*.\" Ordinary: \"I've thought about it all day. I'm not telling you what. That's a cliffhanger.\"" },
    Object.assign({}, LEARN("marit_x_named_at_tod"), { when: AND(F("tod_named_marit"), NF("tod_kissed_marit")) }),
    { when: F("tod_fiona_secret"), say: "marit", text: "\"And Fiona's candle.\" Very quietly. \"Nobody filled that silence. Not even me. That was the best thing anybody on this island did all week.\"" },
    { when: NF("tod_fiona_secret"), say: "marit", text: "\"Fiona promised us darkness, and we got a ghost story with *feelings*. Best night of term, and it's only the first week.\"" },
    { choice: [
      { text: "\"You were wonderful last night.\"", steps: [{ say: "rowan", text: "\"You were wonderful last night.\"" }, { say: "marit", text: "\"**WONDERFUL!**\" Ordinary: \"Thank you. I was a lot. I was the correct amount for a larger room.\"" }, AFF("marit", 1, "Said she was wonderful")] },
      { text: "\"Are you all right? It got quiet at the end.\"", steps: [{ say: "rowan", text: "\"Are you all right? It got quiet at the end.\"" }, { say: "marit", text: "\"I'm all right.\" The real voice. \"Quiet's easier with people in it.\" She bumps your shoulder. \"Thank you for asking it the gentle way.\"" }, LEARN("marit_x_shared_quiet"), AFF("marit", 2, "Asked gently after the quiet")] }] },
    { flag: "talk_marit_tod_seen" },
    { time: 5 },
    { end: true },
    { label: "meet" },
    { say: "marit", alias: AL.marit, text: "\"Rowan **VANCE!** The last name on the roll, read out to a *gasp!* I *led* the gasp!\" Two flame-orange tufts of hair quiver. \"Marit Solberg! Commentary track! Theater kid **EXTRAORDINAIRE!**\"" },
    LEARN("marit_x_theater_kid"),
    TELL("marit", "rowan_x_wildcard"),
    MET("marit", FULL.marit),
    { jump: "main" },
    { label: "again" },
    { say: "marit", text: "\"**EXEUNT!**\" Ordinary: \"I'm still a bit tired from being magnificent. Talk later?\"" },
    { time: 2 }
  ]
});

scene("talk_eloise_post_placement", {
  steps: [
    VIEW,
    { when: F("talk_eloise_post_placement_seen"), jump: "again" },
    { text: (s) => MT("eloise")(s) ? "Out at the tide pools, far past where the path gives up, Eloise kneels on a rock with a sketchbook, painting the inside of a pool. The tide has come in round her rock while she wasn't looking." : "Out at the tide pools, far past where the path gives up, a girl in a red beret kneels on a rock with a sketchbook, painting the inside of a pool. The tide has come in round her rock while she wasn't looking." },
    { when: NEW("eloise"), jump: "meet" },
    { label: "main" },
    { say: "eloise", text: "\"Oh. Rowan. Like the berry.\" She doesn't look up. \"The pools are green underneath. Not sea green. A green with a secret. I've been trying for an hour.\"" },
    LEARN("eloise_habit"),
    { say: "eloise", text: "\"My games were one, then two. I won the first because it was on my hand and I was there. Then I lost to a very tall boy in a straw hat, who said yup to every color, and to the girl with the parasol, who said my Heroes had very kind faces. They do.\"" },
    LEARN("eloise_x_placement", "victoria_x_placement", "mikoto_x_placement", "eloise_x_writes_on_hand"),
    { say: "eloise", text: "\"I wasn't sure where to go after. So I walked until the island ran out.\" She looks at the water round her rock, slowly. \"It's run out more than I thought.\"" },
    LEARN("eloise_x_tide_pools"),
    { choice: [
      { text: "\"The tide's coming in. Let me walk you back.\"", steps: [{ say: "rowan", text: "\"The tide's coming in. Let me walk you back.\"" }, { say: "eloise", text: "\"Is it? It is.\" She looks at the water as if it were a color she would have to mix. \"Yes. Walk me. Tell me when to step, as if it were weather.\"" }, LEARN("eloise_like_7", "eloise_like_5"), AFF("eloise", 2, "Found her when she had wandered off"), NOTE("eloise", "Wandered out to the tide pools after her placements and did not notice the tide coming in round her rock.")] },
      { text: "\"What color is it?\"", steps: [{ say: "rowan", text: "\"What color is it?\"" }, { say: "eloise", text: "\"Green that's thinking about being black. It's very hard. You have to wait until it decides.\" She dabs. \"I'll be here until it decides.\"" }, LEARN("eloise_habit"), AFF("eloise", 1, "Asked about the color")] }] },
    { flag: "talk_eloise_post_placement_seen" },
    { time: 5 },
    { end: true },
    { label: "meet" },
    { say: "eloise", alias: AL.eloise, text: "\"Oh. You're the one they read out last. I kept that it was last.\" She shows you the back of her hand, where a name is written in paint. \"Eloise. Lafayette. It's on my hand, with the room.\"" },
    LEARN("eloise_x_writes_on_hand"),
    TELL("eloise", "rowan_x_wildcard"),
    MET("eloise", FULL.eloise),
    { jump: "main" },
    { label: "again" },
    { say: "eloise", text: "\"I'll go in a minute. I've written the time on my wrist, look.\" She shows you: HOME — 6." },
    LEARN("eloise_x_writes_on_hand"),
    { time: 2 }
  ]
});

scene("talk_eloise_evening1", {
  steps: [
    VIEW,
    { when: F("talk_eloise_evening1_seen"), jump: "again" },
    { text: (s) => MT("eloise")(s) ? "On the Commons beach in the last of the light Eloise sits on an upturned bucket, painting the sunset in quick wet strokes before it can change its mind." : "On the Commons beach in the last of the light a girl in a red beret sits on an upturned bucket, painting the sunset in quick wet strokes before it can change its mind." },
    { when: NEW("eloise"), jump: "meet" },
    { label: "main" },
    { say: "eloise", text: "\"Marit says the sun goes down at seven here, all year. Like a shop.\" She paints. \"It doesn't go down. It goes orange, then a red like a bruise, then a blue that isn't anywhere in my box.\"" },
    { say: "eloise", text: "\"The Commons were having supper. Through the window it was all one yellow. Eighteen people, one yellow. I painted the window instead of the sky for a while.\"" },
    { choice: [
      { text: "\"Can I see?\"", steps: [{ say: "rowan", text: "\"Can I see?\"" }, { text: "She turns the pad. Three bands of sky, and the bungalow window one bright square under them, the warmest thing on the page." }, { say: "eloise", text: "\"Tell me what it makes you feel. Not what it's of.\"" }, { say: "rowan", text: "\"Like I'm on the inside of that window.\"" }, { say: "eloise", text: "\"Oh. Good. That's what it's doing, then.\"" }, LEARN("eloise_like_2", "eloise_8"), AFF("eloise", 2, "Said what the painting made him feel")] },
      { text: "\"Aren't you cold?\"", steps: [{ say: "rowan", text: "\"Aren't you cold?\"" }, { say: "eloise", text: "\"Am I?\" She considers her arms. \"Yes. I'll notice in a minute.\"" }] }] },
    { flag: "talk_eloise_evening1_seen" },
    { time: 5 },
    { end: true },
    { label: "meet" },
    { say: "eloise", alias: AL.eloise, text: "\"Oh. You're the one they read out last. I kept that it was last.\" She shows you the back of her hand, where a name is written in paint. \"Eloise. Lafayette. It's on my hand, with the room.\"" },
    LEARN("eloise_x_writes_on_hand"),
    TELL("eloise", "rowan_x_wildcard"),
    MET("eloise", FULL.eloise),
    { jump: "main" },
    { label: "again" },
    { say: "eloise", text: "\"The blue's gone. It does that. It's always the blue that leaves first.\"" },
    { time: 2 }
  ]
});

scene("talk_eloise_day2", {
  steps: [
    VIEW,
    { when: F("talk_eloise_day2_seen"), jump: "again" },
    { when: NEW("eloise"), jump: "meet" },
    { label: "main" },
    { say: "eloise", text: "\"There was a board this morning that clattered. Everybody looked up at once, like birds. I painted the looking up.\"" },
    { say: "eloise", text: "\"I found my name after Victoria showed me. She knew which line from right across the Quad. She remembers exactly which blue anything was.\"" },
    LEARN("victoria_x_remembers_colors"),
    TELL("eloise", "victoria_x_remembers_colors"),
    { when: AFT(9), say: "eloise", text: "\"Orientation was in a room with strip lights.\" A small shudder. \"Everybody was a little bit green for three hours. I kept my eyes on the window.\"" },
    Object.assign({}, LEARN("eloise_dislike_4"), { when: AFT(9) }),
    { choice: [
      { text: "\"Did you hear any of it?\"", when: AFT(9), steps: [{ say: "rowan", text: "\"Did you hear any of it?\"" }, { say: "eloise", text: "\"Some. The Charter has nine articles. The ladder is a ladder. There's a Founder who tells stories, and we're not to believe them.\" A faint smile. \"I'll believe the ones with good colors.\"" }, LEARN("eloise_dislike_4"), AFF("eloise", 1, "Asked what she had kept"), NOTE("eloise", "Cannot bear strip lighting. Sat through Orientation looking at the window.")] },
      { text: "\"Want me to tell you when the tours start?\"", when: BEF(11), steps: [{ say: "rowan", text: "\"Want me to tell you when the tours start?\"" }, { say: "eloise", text: "\"Would you? Say it like weather.\"" }, { say: "rowan", text: "\"Eleven. At the fountain.\"" }, { text: "She writes it on her hand anyway, in green: FOUNTAIN — 11. \"In case the weather changes.\"" }, LEARN("eloise_like_5", "eloise_x_writes_on_hand"), AFF("eloise", 1, "Kept the time for her")] },
      { text: "Let her paint.", steps: [] }] },
    { flag: "talk_eloise_day2_seen" },
    { time: 5 },
    { end: true },
    { label: "meet" },
    { text: "A girl in a wine-red beret, with dried paint in her hair, looks at you as if you were a color she had been trying to mix all day." },
    { say: "eloise", alias: AL.eloise, text: "\"Oh. You're the one they read out last. I kept that it was last.\" She shows you the back of her hand, where a name is written in paint. \"Eloise. Lafayette. It's on my hand, with the room.\"" },
    LEARN("eloise_x_writes_on_hand"),
    TELL("eloise", "rowan_x_wildcard"),
    MET("eloise", FULL.eloise),
    { jump: "main" },
    { label: "again" },
    { say: "eloise", text: "\"Fountain at eleven. It's on my hand. Unless I've washed it, and I haven't, look.\"" },
    { time: 2 }
  ]
});

scene("talk_eloise_classes", {
  steps: [
    VIEW,
    { when: F("talk_eloise_classes_seen"), jump: "again" },
    { when: NEW("eloise"), jump: "meet" },
    { label: "main" },
    { when: D3, say: "eloise", text: "\"Lore and History. Professor Ashdown showed us an old card with no art at all. Just a frame and a name.\" She has gone quiet. \"Somebody painted it later. Or never. I can't stop thinking about the never.\"" },
    Object.assign({}, LEARN("eloise_x_artless_card"), { when: D3 }),
    { when: D5, say: "eloise", text: "\"Card Design. Chuck asked what my card wants. I said, to look back at you. He said, 'Good. Now make it cost three.'\" A slow frown. \"I don't know what three costs. In color.\"" },
    Object.assign({}, LEARN("eloise_x_first_card", "eloise_want"), { when: D5 }),
    { when: D5, say: "eloise", text: "\"And Jun-ho tidied my brushes while I was talking. Every one, by size. He didn't ask.\" A pause. \"It was wrong, and it was nice. I put them back the way they were afterward, and then I wished I hadn't.\"" },
    Object.assign({}, LEARN("junho_x_tidied_brushes"), { when: D5 }),
    { choice: [
      { text: "\"What do you think was meant to be there?\"", when: D3, steps: [{ say: "rowan", text: "\"What do you think was meant to be there?\"" }, { say: "eloise", text: "\"Whatever looked at it longest.\" As if it were obvious. \"That's what's on every card, really. Whoever looked longest.\"" }, LEARN("eloise_x_artless_card"), AFF("eloise", 1, "Asked what belonged there"), NOTE("eloise", "Was shaken by an old card in Lore & History with a frame, a name and no art at all.")] },
      { text: "\"What would three look like?\"", when: D5, steps: [{ say: "rowan", text: "\"What would three look like?\"" }, { say: "eloise", text: "\"A small door. Not too small.\" She holds her hands apart, adjusts, adjusts. \"That. That's three.\"" }, LEARN("eloise_x_first_card"), AFF("eloise", 1, "Asked what three would look like"), NOTE("eloise", "Told Chuck her first card \"wants to look back at you\"; is now trying to find out what three costs, in color.")] }] },
    { flag: "talk_eloise_classes_seen" },
    { time: 5 },
    { end: true },
    { label: "meet" },
    { text: "A girl in a wine-red beret, with dried paint in her hair, looks at you as if you were a color she had been trying to mix all day." },
    { say: "eloise", alias: AL.eloise, text: "\"Oh. You're the one they read out last. I kept that it was last.\" She shows you the back of her hand, where a name is written in paint. \"Eloise. Lafayette. It's on my hand, with the room.\"" },
    LEARN("eloise_x_writes_on_hand"),
    TELL("eloise", "rowan_x_wildcard"),
    MET("eloise", FULL.eloise),
    { jump: "main" },
    { label: "again" },
    { say: "eloise", text: "\"I'm still on three. Three is a lot of color for a small door.\"" },
    { time: 2 }
  ]
});

scene("talk_eloise_club_fair", {
  steps: [
    VIEW,
    { when: F("talk_eloise_club_fair_seen"), jump: "again" },
    { when: FAIR, text: (s) => MT("eloise")(s) ? "Eloise kneels on the paving beside the theater club's stall over a banner as long as a bench, painting THEATER in letters that lean as if they were running somewhere. She has not joined anything." : "A girl in a red beret kneels on the paving beside the theater club's stall over a banner as long as a bench, painting THEATER in letters that lean as if they were running somewhere. She has not joined anything." },
    { when: NEW("eloise"), jump: "meet" },
    { label: "main" },
    { when: FAIR, say: "eloise", text: "\"Marit asked me to join the theater club. I said I'd paint the banner. She said that wasn't joining. I said it was, from the other side.\"" },
    { when: NOT(FAIR), say: "eloise", text: "\"I painted the theater club's banner at the fair instead of joining anything. The letters lean. Marit says it's 'kinetic'. Jun-ho says it's three degrees.\"" },
    LEARN("eloise_x_theater_banner"),
    { say: "eloise", text: "\"There's a photo club and a gardening club and a club that argues about rules. They're all lovely colors. I'd only join one and forget which.\"" },
    LEARN("eloise_3"),
    { choice: [
      { text: "\"The letters lean.\"", steps: [{ say: "rowan", text: "\"The letters lean.\"" }, { say: "eloise", text: "\"They're running toward the stage. Letters that stand still don't get to be in plays.\"" }, AFF("eloise", 1, "Noticed the letters")] },
      { text: "\"Join the photo club. Pippa will remind you where you're meant to be.\"", steps: [{ say: "rowan", text: "\"Join the photo club. Pippa will remind you where you're meant to be.\"" }, { say: "eloise", text: "\"She would, wouldn't she? She asks before she takes a photograph, too. I like that in a reminder.\" She writes on her hand: PIPPA — PHOTO? \"There. Now I can't forget, unless I wash.\"" }, LEARN("pippa_x_asks_first", "eloise_x_photo_club_maybe", "eloise_x_writes_on_hand"), NOTE("eloise", "Painted the theater club's banner at the Club Fair instead of joining. Might join Pippa's photo club.")] }] },
    { flag: "talk_eloise_club_fair_seen" },
    { time: 5 },
    { end: true },
    { label: "meet" },
    { say: "eloise", alias: AL.eloise, text: "\"Oh. You're the one they read out last. I kept that it was last.\" She shows you the back of her hand, where a name is written in paint. \"Eloise. Lafayette. It's on my hand, with the room.\"" },
    LEARN("eloise_x_writes_on_hand"),
    TELL("eloise", "rowan_x_wildcard"),
    MET("eloise", FULL.eloise),
    { jump: "main" },
    { label: "again" },
    { say: "eloise", text: "\"The paint's dry. The letters are still running. Some of them will get there.\"" },
    { time: 2 }
  ]
});

scene("talk_eloise_bonfire", {
  steps: [
    VIEW,
    { when: F("talk_eloise_bonfire_seen"), jump: "again" },
    { when: D5, text: (s) => MT("eloise")(s) ? "A little way back from the fire Eloise sits painting it with her fingers, because she forgot her brushes. Her hands are orange to the wrist." : "A little way back from the fire a girl in a red beret sits painting it with her fingers, because she forgot her brushes. Her hands are orange to the wrist." },
    Object.assign({}, LEARN("eloise_x_bonfire_paintings"), { when: D5 }),
    { when: NEW("eloise"), jump: "meet" },
    { label: "main" },
    { when: D5, say: "eloise", text: "\"Fire is the only thing that's never the same color twice. I've done eleven, and none of them are it.\"" },
    { when: D5, say: "eloise", text: "\"Victoria's over there under her parasol, against the sparks. She told me the middle of the flame is the color of the ribbon she wore last Tuesday. She was right. She's always right about blue.\"" },
    Object.assign({}, LEARN("victoria_x_remembers_colors", "victoria_6"), { when: D5 }),
    { when: D5, choice: [
      { text: "\"Paint one with me in it.\"", steps: [{ say: "rowan", text: "\"Paint one with me in it.\"" }, { say: "eloise", text: "\"Sit there. No — there, where the light does that.\"" }, { text: "She paints you in four strokes, mostly shadow, with one bright line along the jaw." }, LEARN("eloise_7"), { say: "eloise", text: "\"There. You're mostly a warm gray. I like you best in that color.\"" }, AFF("eloise", 2, "Sat for her by the fire"), NOTE("eloise", "Painted the Bonfire Mixer eleven times with her fingers, and Rowan once: \"mostly a warm gray\".")] },
      { text: "\"Your hands are orange.\"", steps: [{ say: "rowan", text: "\"Your hands are orange.\"" }, { say: "eloise", text: "\"Are they?\" She looks. \"Oh. Yes. They'll be orange till Tuesday. It's a good color for a Tuesday.\"" }] }] },
    { when: D6, say: "eloise", text: "\"The fire last night. I painted it eleven times with my fingers, and then Marit took me down to the water to wash, and the sea went orange.\" A small, amazed smile. \"Only for a moment. But it did.\"" },
    Object.assign({}, LEARN("eloise_x_bonfire_paintings"), { when: D6 }),
    { when: D6, choice: [
      { text: "\"I'd have liked to see that.\"", steps: [{ say: "rowan", text: "\"I'd have liked to see that.\"" }, { say: "eloise", text: "\"You can't, now. That's the best kind.\" She shows you her hands, still faintly orange at the nails. \"This is all that's left of it. I'm keeping it till Tuesday.\"" }, AFF("eloise", 1, "Wished he had seen it")] },
      { text: "Let her be.", steps: [] }] },
    { flag: "talk_eloise_bonfire_seen" },
    { time: 5 },
    { end: true },
    { label: "meet" },
    { say: "eloise", alias: AL.eloise, text: "\"Oh. You're the one they read out last. I kept that it was last.\" She shows you the back of her hand, where a name is written in paint. \"Eloise. Lafayette. It's on my hand, with the room.\"" },
    LEARN("eloise_x_writes_on_hand"),
    TELL("eloise", "rowan_x_wildcard"),
    MET("eloise", FULL.eloise),
    { jump: "main" },
    { label: "again" },
    { say: "eloise", text: "\"Twelve. None of them are it. That's how you know it's fire.\"" },
    { time: 2 }
  ]
});

scene("talk_eloise_town", {
  steps: [
    VIEW,
    { when: F("talk_eloise_town_seen"), jump: "again" },
    { when: NM, text: (s) => MT("eloise")(s) ? "Under the lanterns of the Night Market Eloise stands with her head tipped back, not painting, only looking, a paper bag of something forgotten in one hand." : "Under the lanterns of the Night Market a girl in a red beret stands with her head tipped back, not painting, only looking, a paper bag of something forgotten in one hand." },
    { when: NEW("eloise"), jump: "meet" },
    { label: "main" },
    { when: NM, say: "eloise", text: "\"There are two hundred lanterns and no two the same yellow. I counted. No — I stopped at thirty and started looking.\"" },
    { when: D7, say: "eloise", text: "\"There were two hundred lanterns at the Night Market last night, and no two the same yellow. I counted to thirty, and then I stopped counting and looked.\"" },
    { say: "eloise", text: "\"The café on Main Street has a yellow wall that changes temperature at three. I sat with it all afternoon.\" She is pleased. \"It changed. Nobody else noticed. That's all right. It was mostly for me.\"" },
    LEARN("eloise_x_cafe_yellow"),
    { choice: [
      { text: "\"What's in the bag?\"", when: NM, steps: [{ say: "rowan", text: "\"What's in the bag?\"" }, { say: "eloise", text: "\"Oh.\" She looks inside, surprised. \"Pigment! Real pigment. A red made from a beetle. I bought it an hour ago and forgot I was somebody who'd bought something.\"" }, LEARN("eloise_x_beetle_red", "eloise_like_6"), AFF("eloise", 1, "Asked about the bag"), NOTE("eloise", "Bought a red pigment made from a beetle at the Night Market, and forgot she had.")] },
      { text: "\"Did you make the last cart?\"", when: D7, steps: [{ say: "rowan", text: "\"Did you make the last cart?\"" }, { say: "eloise", text: "\"Teobalt had written it on both my hands. I made it with four minutes to spare.\" She looks faintly surprised. \"I was looking at the harbor the whole time. The hands remembered for me.\"" }, LEARN("eloise_x_writes_on_hand", "teobalt_x_sign_out_book"), AFF("eloise", 1, "Asked whether she got home")] },
      { text: "\"The last cart's at half past nine. I'll tell you when.\"", when: AND(D6, BEF(21.5)), steps: [{ say: "rowan", text: "\"The last cart's at half past nine. I'll tell you when.\"" }, { say: "eloise", text: "\"Say it like weather.\"" }, { say: "rowan", text: "\"The weather says half past nine.\"" }, { say: "eloise", text: "\"Then it'll be half past nine. I'll be there.\"" }, LEARN("eloise_like_5"), AFF("eloise", 2, "Kept the time for her without scolding")] },
      { text: "Let her look.", steps: [] }] },
    { flag: "talk_eloise_town_seen" },
    { time: 5 },
    { end: true },
    { label: "meet" },
    { say: "eloise", alias: AL.eloise, text: "\"Oh. You're the one they read out last. I kept that it was last.\" She shows you the back of her hand, where a name is written in paint. \"Eloise. Lafayette. It's on my hand, with the room.\"" },
    LEARN("eloise_x_writes_on_hand"),
    TELL("eloise", "rowan_x_wildcard"),
    MET("eloise", FULL.eloise),
    { jump: "main" },
    { label: "again" },
    { say: "eloise", text: "\"Thirty-one. That one's a new yellow. I'll stop counting now. I won't.\"" },
    { time: 2 }
  ]
});

scene("talk_eloise_beach", {
  steps: [
    VIEW,
    { when: F("talk_eloise_beach_seen"), jump: "again" },
    { text: (s) => MT("eloise")(s) ? "At the far end of the cove, in the shade of a rock, Eloise is painting the water at the edge, where it goes from green to nothing." : "At the far end of the cove, in the shade of a rock, a girl in a red beret is painting the water at the edge, where it goes from green to nothing." },
    { when: NEW("eloise"), jump: "meet" },
    { label: "main" },
    { say: "eloise", text: "\"The water's clear right up to the sand, so it isn't a color there at all. It's a *window*.\" She dabs. \"I've been trying to paint a window for an hour. You can only paint what's behind it.\"" },
    { say: "eloise", text: "\"Pippa took a photograph of me painting. She asked first. She always asks first.\" She seems faintly surprised at how much that matters. \"Do you think it'll be in color?\"" },
    LEARN("pippa_x_asks_first"),
    FEEL("eloise", "pippa", 1, "Pippa asked before photographing her"),
    PHOTO("g3_beach_eloise", "Eloise painting the water's edge at Driftwood Cove (she asked first)", { who: ["eloise"], off: true }),
    { choice: [
      { text: "\"Come into the water. Just the window part.\"", steps: [{ say: "rowan", text: "\"Come into the water. Just the window part.\"" }, { say: "eloise", text: "\"Into the window?\" She takes her shoes off at once. \"Yes. I've wanted to stand in one all day.\"" }, AFF("eloise", 2, "Took her into the window")] },
      { text: "\"Black and white, I think. Pippa shoots film.\"", steps: [{ say: "rowan", text: "\"Black and white, I think. Pippa shoots film.\"" }, { say: "eloise", text: "\"Oh.\" A long, thoughtful pause. \"Then I'll be all the grays. That's nice. I like being all the grays.\"" }, TELL("eloise", "pippa_4"), AFF("eloise", 1, "Answered her question")] }] },
    { flag: "talk_eloise_beach_seen" },
    { time: 5 },
    { end: true },
    { label: "meet" },
    { say: "eloise", alias: AL.eloise, text: "\"Oh. You're the one they read out last. I kept that it was last.\" She shows you the back of her hand, where a name is written in paint. \"Eloise. Lafayette. It's on my hand, with the room.\"" },
    LEARN("eloise_x_writes_on_hand"),
    TELL("eloise", "rowan_x_wildcard"),
    MET("eloise", FULL.eloise),
    { jump: "main" },
    { label: "again" },
    { say: "eloise", text: "\"Still a window. I've painted the sand under it instead. That's cheating. It's good cheating.\"" },
    { time: 2 }
  ]
});

scene("talk_eloise_week2", {
  steps: [
    VIEW,
    { when: F("talk_eloise_week2_seen"), jump: "again" },
    { when: NEW("eloise"), jump: "meet" },
    { label: "main" },
    { say: "eloise", text: "\"There's a sheet with everybody's names on it now, printed. I'm in the middle. Victoria says it's a good middle; it has a view both ways.\"" },
    { say: "eloise", text: "\"Felix from upstairs drew what I look like inside my head. Just once, on a napkin, in the Mess.\" She has gone a little pink. \"It was right. Nobody's ever drawn the inside right.\"" },
    LEARN("eloise_x_felix_drawing", "eloise_like_8", "felix_1"),
    { say: "eloise", text: "\"I'm painting him something back. It's taking a long time. It has to be just as right, or I won't give it to him.\"" },
    LEARN("eloise_x_painting_for_felix"),
    { choice: [
      { text: "\"What does it look like, so far?\"", steps: [{ say: "rowan", text: "\"What does it look like, so far?\"" }, { say: "eloise", text: "\"Like a room with the lamp still on.\" She looks away. \"That's all I'll say. If I say more, it goes.\"" }, LEARN("eloise_x_painting_for_felix"), AFF("eloise", 1, "Asked about the painting"), NOTE("eloise", "Is painting something for Felix, the second-year who drew \"the inside\" of her. So far it looks \"like a room with the lamp still on\".")] },
      { text: "\"He'll love it.\"", steps: [{ say: "rowan", text: "\"He'll love it.\"" }, { say: "eloise", text: "\"You can't know that.\" Then, softly: \"But thank you for saying it like weather.\"" }, LEARN("eloise_like_5"), AFF("eloise", 1, "Said it like weather")] }] },
    { flag: "talk_eloise_week2_seen" },
    { time: 5 },
    { end: true },
    { label: "meet" },
    { text: "A girl in a wine-red beret, with dried paint in her hair, looks at you as if you were a color she had been trying to mix all day." },
    { say: "eloise", alias: AL.eloise, text: "\"Oh. You're the one they read out last. I kept that it was last.\" She shows you the back of her hand, where a name is written in paint. \"Eloise. Lafayette. It's on my hand, with the room.\"" },
    LEARN("eloise_x_writes_on_hand"),
    TELL("eloise", "rowan_x_wildcard"),
    MET("eloise", FULL.eloise),
    { jump: "main" },
    { label: "again" },
    { say: "eloise", text: "\"The lamp's still on. In the painting, I mean. I'm leaving it on.\"" },
    { time: 2 }
  ]
});

scene("talk_noor_post_placement", {
  steps: [
    VIEW,
    { when: F("talk_noor_post_placement_seen"), jump: "again" },
    { when: BEF(17.5), text: (s) => MT("noor")(s) ? "In the Rare Hall lobby, beneath twelve framed house rules, Noor stands with the Charter open on one arm, reading rule seven against rule eleven." : "In the Rare Hall lobby, beneath twelve framed house rules, a girl in a blue hijab stands with the Charter open on one arm, reading rule seven against rule eleven." },
    { when: AFT(17.5), text: (s) => MT("noor")(s) ? "On the steps of Rare Hall Noor stands with the Charter open on one arm, looking back through the glass at the twelve framed house rules in the lobby, now locked away from her for the night." : "On the steps of Rare Hall a girl in a blue hijab stands with the Charter open on one arm, looking back through the glass at the twelve framed house rules in the lobby, now locked away from her for the night." },
    { when: NEW("noor"), jump: "meet" },
    { label: "main" },
    { say: "noor", text: "\"Mr. Vance. Two of the house rules contradict each other. I have now confirmed it in four lights: the window, the lamp, the window again, and the porter's torch.\"" },
    LEARN("noor_x_house_rules"),
    { when: (s) => !PL_GAME(s, "noor", 2) || PL_GAME(s, "noor", 2).opp !== "rowan", say: "noor", text: "\"My placements went two and one. I lost to Teobalt, correctly. I beat Marit and Pippa. Pippa had to give her camera to the registrar for the length of the game, and played as if she were waiting for news from a hospital.\"" },
    { when: (s) => !!PL_GAME(s, "noor", 2) && PL_GAME(s, "noor", 2).opp === "rowan" && PL_GAME(s, "noor", 2).won === false, say: "noor", text: "\"My placements went two and one. I lost to you, correctly. I beat Marit and Pippa. Pippa had to give her camera to the registrar for the length of the game, and played as if she were waiting for news from a hospital.\"" },
    { when: (s) => !!PL_GAME(s, "noor", 2) && PL_GAME(s, "noor", 2).opp === "rowan" && PL_GAME(s, "noor", 2).won === true, say: "noor", text: "\"My placements went two and one. I beat Marit, and you, and then I lost the last to Freya Nordlicht, who announced her deck before the first card. I respect that more than I can say.\"" },
    LEARN("noor_x_placement", "marit_x_placement"),
    Object.assign({}, LEARN("pippa_x_placement", "pippa_x_without_camera"), { when: (s) => !(PL_GAME(s, "noor", 2) && PL_GAME(s, "noor", 2).opp === "rowan" && PL_GAME(s, "noor", 2).won === true) }),
    { say: "noor", text: (s) => ("\"Yours, I am told, went " + P(s).rec + ". To be precise, a placement is provisional. I mention it so that you will remember that, whichever way it went.\"") },
    LEARN("noor_habit"),
    TELL("noor", "rowan_x_placement_record"),
    { choice: [
      { text: "\"Which rules contradict?\"", steps: [{ say: "rowan", text: "\"Which rules contradict?\"" }, { say: "noor", text: "\"Seven: residents shall not prop open the courtyard door. Eleven: the courtyard door shall be propped for deliveries.\" She closes the book. \"Deliveries come at all hours. So the door is always propped, and everybody is always in breach.\"" }, LEARN("noor_x_house_rules"), AFF("noor", 1, "Asked which rules"), NOTE("noor", "Found that two of Rare Hall's twelve framed house rules contradict each other: seven and eleven, about the courtyard door.")] },
      { text: "\"I haven't read article seven yet.\"", when: F("noor_article_seven_homework"), steps: [{ say: "rowan", text: "\"I haven't read article seven yet.\"" }, { say: "noor", text: "\"You have not been given your copy yet. Tomorrow.\" A pause. \"I appreciate that you remembered the assignment. Most people remember only that there was one.\"" }, AFF("noor", 1, "Remembered the assignment")] }] },
    { flag: "talk_noor_post_placement_seen" },
    { time: 5 },
    { end: true },
    { label: "meet" },
    { say: "noor", alias: AL.noor, text: "\"Mr. Vance. The entrant in ink.\" She marks her place in a heavy blue book before she looks up. \"Noor Al-Sayed. We have not been introduced, which is an omission. Now we have.\"" },
    TELL("noor", "rowan_x_wildcard"),
    MET("noor", FULL.noor),
    { jump: "main" },
    { label: "again" },
    { say: "noor", text: "\"Seven and eleven. I shall write to the warden. Politely, and with a diagram.\"" },
    { time: 2 }
  ]
});

scene("talk_noor_evening1", {
  steps: [
    VIEW,
    { when: F("talk_noor_evening1_seen"), jump: "again" },
    { text: (s) => MT("noor")(s) ? "The Quad is nearly empty. Noor sits on the rim of the fountain under a lamp, reading, her pencil moving one tab at a time." : "The Quad is nearly empty. A girl in a blue hijab sits on the rim of the fountain under a lamp, reading, her pencil moving one tab at a time." },
    { when: NEW("noor"), jump: "meet" },
    { label: "main" },
    { say: "noor", text: "\"Rowan. The fountain is quieter at night. So are people.\" She marks her page. \"I came out because my roommate is unpacking. She unpacks by throwing. I like her already, and I have nowhere to sit.\"" },
    { say: "noor", text: "\"You had your first supper at the Commons. I could hear it from the road; the whole row laughed at once. Article four says every dorm is equal. I am not sure article four has heard the Commons.\"" },
    LEARN("noor_1"),
    { choice: [
      { text: "\"Is there a rule against joining them for supper?\"", steps: [{ say: "rowan", text: "\"Is there a rule against joining them for supper?\"" }, { say: "noor", text: "\"There is not.\" A very small smile. \"Which, to be precise, means that it is permitted.\"" }, LEARN("noor_habit", "noor_x_article_four"), AFF("noor", 1, "Asked the right question"), NOTE("noor", "Thinks the Commons' laughter at supper is a better argument for article four of the Charter than article four is.")] },
      { text: "\"Good night, Noor.\"", steps: [{ say: "rowan", text: "\"Good night, Noor.\"" }, { say: "noor", text: "\"Good night. Mind the third step on the library side. It is loose. I have reported it twice: once is a complaint, twice is a record.\"" }, LEARN("noor_x_reports_twice")] }] },
    { flag: "talk_noor_evening1_seen" },
    { time: 5 },
    { end: true },
    { label: "meet" },
    { say: "noor", alias: AL.noor, text: "\"Mr. Vance. The entrant in ink.\" She marks her place in a heavy blue book before she looks up. \"Noor Al-Sayed. We have not been introduced, which is an omission. Now we have.\"" },
    TELL("noor", "rowan_x_wildcard"),
    MET("noor", FULL.noor),
    { jump: "main" },
    { label: "again" },
    { say: "noor", text: "\"Still reading. Still quiet. Both are the correct state of affairs.\"" },
    { time: 2 }
  ]
});

scene("talk_noor_day2", {
  steps: [
    VIEW,
    { when: F("talk_noor_day2_seen"), jump: "again" },
    { when: NEW("noor"), jump: "meet" },
    { label: "main" },
    { when: AFT(9), say: "noor", text: "\"Orientation. The Chancellor quoted the Charter in her welcome, and quoted it correctly.\" A pause. \"I had prepared to be disappointed. I am adjusting.\"" },
    { when: BEF(9), say: "noor", text: "\"Orientation at nine. The Chancellor will quote the Charter. I am prepared to be disappointed, and would prefer not to be.\"" },
    { when: F("noor_article_seven_homework"), say: "noor", text: "\"You will have your own copy today. Article seven. Two exceptions. I shall not tell you which. I said I would rather be checked than believed.\"" },
    { say: "noor", text: "\"Ranked play counts from today. I have already been asked for three rulings by people who were not playing each other. I gave them anyway. One of them was right, and he was pleased.\"" },
    LEARN("noor_like_1"),
    { choice: [
      { text: "\"I'll read it tonight.\"", when: AND(F("noor_article_seven_homework"), NF("talk_noor_seven")), steps: [{ say: "rowan", text: "\"I'll read it tonight.\"" }, { say: "noor", text: "\"Then come and tell me tomorrow. Exactly what it says, and not what you think it means. We will argue about the meaning afterward. That is the enjoyable part.\"" }, AFF("noor", 1, "Took the homework seriously"), { flag: "talk_noor_seven" }] },
      { text: "\"Who do you go to when you need a ruling?\"", steps: [{ say: "rowan", text: "\"Who do you go to when you need a ruling?\"" }, { say: "noor", text: "\"Ms. Kirishima.\" Without hesitation. \"She reads to the end of the sentence. I have met very few adults who do.\"" }, LEARN("noor_x_kirishima_model", "noor_2"), AFF("noor", 1, "Asked about her teacher"), NOTE("noor", "Means to become the kind of judge Ms. Kirishima is: \"She reads to the end of the sentence.\"")] }] },
    { flag: "talk_noor_day2_seen" },
    { time: 5 },
    { end: true },
    { label: "meet" },
    { say: "noor", alias: AL.noor, text: "\"Mr. Vance. The entrant in ink.\" She marks her place in a heavy blue book before she looks up. \"Noor Al-Sayed. We have not been introduced, which is an omission. Now we have.\"" },
    TELL("noor", "rowan_x_wildcard"),
    MET("noor", FULL.noor),
    { jump: "main" },
    { label: "again" },
    { say: "noor", text: "\"Rowan.\" A nod that counts as a ruling. \"Nothing has changed since this morning. I checked.\"" },
    { time: 2 }
  ]
});

scene("talk_noor_classes", {
  steps: [
    VIEW,
    { when: F("talk_noor_classes_seen"), jump: "again" },
    { when: NEW("noor"), jump: "meet" },
    { label: "main" },
    { say: "noor", text: "\"Rules and Judging. Ms. Kirishima began with 'card text beats rule text' and 'cannot beats can', and looked round the room to see who already knew.\" Very slightly: \"Three of us did.\"" },
    { say: "noor", text: "\"My roommate has asked me to referee a dispute between her and the pool timetable. I found for the timetable. She has appealed. There is no court of appeal. She has appealed to it anyway.\"" },
    { choice: [
      { text: "\"Who were the other two who knew?\"", steps: [{ say: "rowan", text: "\"Who were the other two who knew?\"" }, { say: "noor", text: "\"Teobalt, because he had read ahead. And you, I think, though you did not raise your hand.\" She looks at you, level. \"Or you did not know, and your face is simply very calm. Either is a skill.\"" }, AFF("noor", 1, "Asked about the room")] },
      { text: "\"Sunny appealed to a court that doesn't exist?\"", steps: [{ say: "rowan", text: "\"Sunny appealed to a court that doesn't exist?\"" }, { say: "noor", text: "\"She has written the court a letter, addressed to 'whoever'. I am, apparently, 'whoever'.\" The faintest smile. \"I am considering it.\"" }, LEARN("noor_x_rooms_with_sunny", "noor_x_sunny_appeals"), NOTE("noor", "Her roommate Sunny appeals Noor's rulings to a court of appeal that does not exist, addressed to \"whoever\".")] }] },
    { flag: "talk_noor_classes_seen" },
    { time: 5 },
    { end: true },
    { label: "meet" },
    { say: "noor", alias: AL.noor, text: "\"Mr. Vance. The entrant in ink.\" She marks her place in a heavy blue book before she looks up. \"Noor Al-Sayed. We have not been introduced, which is an omission. Now we have.\"" },
    TELL("noor", "rowan_x_wildcard"),
    MET("noor", FULL.noor),
    { jump: "main" },
    { label: "again" },
    { say: "noor", text: "\"Card text beats rule text. Cannot beats can. Lunch beats both, my roommate says. She is not entirely wrong.\"" },
    { time: 2 }
  ]
});

scene("talk_noor_club_fair", {
  steps: [
    VIEW,
    { when: F("talk_noor_club_fair_seen"), jump: "again" },
    { when: FAIR, text: (s) => MT("noor")(s) ? "The Judge Circle's stall is a folding table, a stack of rulings in plastic sleeves and Noor, sitting very straight behind it, unapproached for twenty minutes." : "The Judge Circle's stall is a folding table, a stack of rulings in plastic sleeves and a girl in a blue hijab, sitting very straight behind it, unapproached for twenty minutes." },
    { when: NEW("noor"), jump: "meet" },
    { label: "main" },
    { say: "noor", text: "\"The Judge Circle. Mondays, seven o'clock, Seminar Room 2B. Bring a ruling you got wrong.\" She regards the sheet with perfect composure. \"It is not a popular invitation. It is a good one.\"" },
    LEARN("noor_x_judge_circle"),
    { say: "noor", text: "\"The theater club has sixteen names. The swim squad has my roommate, shouting. We have four, and one of them is Teobalt, who said he would think about it and signed while he was thinking.\"" },
    LEARN("teobalt_x_judge_circle_minutes"),
    { choice: [
      { text: "Sign the sheet.", when: NF("talk_noor_circle"), steps: [{ text: "You write your name. She reads the whole line before she says anything." }, { say: "noor", text: "\"Thank you. Bring a ruling you got wrong. You will have one by Monday. Everybody does.\"" }, AFF("noor", 2, "Signed up for the Judge Circle"), { flag: "talk_noor_circle" }] },
      { text: "\"What's the ruling you got wrong?\"", steps: [{ say: "rowan", text: "\"What's the ruling you got wrong?\"" }, { say: "noor", text: "\"On the ferry I told a boy he could not shuffle his discard pile. He could; it was a casual game.\" A breath. \"I apologized at the docks. He did not remember. I did.\"" }, LEARN("noor_x_ferry_ruling"), AFF("noor", 1, "Asked about her mistake"), NOTE("noor", "The ruling she got wrong: on the ferry she told a boy he could not shuffle his discard pile in a casual game. She apologized at the docks.")] }] },
    { flag: "talk_noor_club_fair_seen" },
    { time: 5 },
    { end: true },
    { label: "meet" },
    { say: "noor", alias: AL.noor, text: "\"Mr. Vance. The entrant in ink.\" She marks her place in a heavy blue book before she looks up. \"Noor Al-Sayed. We have not been introduced, which is an omission. Now we have.\"" },
    TELL("noor", "rowan_x_wildcard"),
    MET("noor", FULL.noor),
    { jump: "main" },
    { label: "again" },
    { say: "noor", text: "\"Five names, now. I do not say that one of them is yours. I say there are five.\"" },
    { time: 2 }
  ]
});

scene("talk_noor_bonfire", {
  steps: [
    VIEW,
    { when: F("talk_noor_bonfire_seen"), jump: "again" },
    { when: D5, text: (s) => MT("noor")(s) ? "At the very edge of the firelight, where the sand is cool, Noor sits on a folded jacket with her knees drawn up, watching the circle the way she watches a table." : "At the very edge of the firelight, where the sand is cool, a girl in a blue hijab sits on a folded jacket with her knees drawn up, watching the circle the way she watches a table." },
    { when: NEW("noor"), jump: "meet" },
    { label: "main" },
    { when: D5, say: "noor", text: "\"I am not here for the singing. I am here because my roommate said that if I did not come she would carry me, and she would.\" A pause. \"I have stated my intentions: one hour. Then the library.\"" },
    Object.assign({}, LEARN("noor_like_4"), { when: D5 }),
    { when: D5, say: "noor", text: "\"The firelight duels are unofficial. No holograms, no clock. I have been asked for nine rulings. I gave seven, and declined two, because the players were enjoying not knowing.\"" },
    Object.assign({}, LEARN("noor_x_declined_rulings"), { when: D5 }),
    { when: D5, choice: [
      { text: "\"Why decline the two?\"", steps: [{ say: "rowan", text: "\"Why decline the two?\"" }, { say: "noor", text: "\"Because a ruling is for when people need one. They did not. They needed to argue, and laugh, and lose a little.\" She watches the fire. \"Knowing when not to rule is also judging.\"" }, LEARN("noor_x_declined_rulings"), AFF("noor", 1, "Asked why"), NOTE("noor", "At the bonfire she declined two rulings because the players \"were enjoying not knowing\".")] },
      { text: "\"One hour, then the library. Want me to remind you?\"", steps: [{ say: "rowan", text: "\"One hour, then the library. Want me to remind you?\"" }, { say: "noor", text: "\"No.\" Then, after a moment: \"Remind me at the second hour.\"" }, AFF("noor", 1, "Offered to keep the time")] }] },
    { when: D6, say: "noor", text: "\"The fire. I stayed two hours, not one. My roommate has entered it in her table of my moments of rule-bending, as a gold medal.\" Composed: \"I contest the medal. I do not contest the two hours.\"" },
    Object.assign({}, LEARN("noor_x_bonfire_two_hours", "sunny_x_medal_table"), { when: D6 }),
    Object.assign({}, TELL("noor", "sunny_x_medal_table"), { when: D6 }),
    Object.assign({}, NOTE("noor", "Stayed at the Bonfire Mixer for two hours instead of the one she had stated, and contests Sunny's gold medal for it."), { when: D6 }),
    { flag: "talk_noor_bonfire_seen" },
    { time: 5 },
    { end: true },
    { label: "meet" },
    { say: "noor", alias: AL.noor, text: "\"Mr. Vance. The entrant in ink.\" She marks her place in a heavy blue book before she looks up. \"Noor Al-Sayed. We have not been introduced, which is an omission. Now we have.\"" },
    TELL("noor", "rowan_x_wildcard"),
    MET("noor", FULL.noor),
    { jump: "main" },
    { label: "again" },
    { say: "noor", text: "\"Still within my stated intentions. Approximately.\"" },
    { time: 2 }
  ]
});

scene("talk_noor_town", {
  steps: [
    VIEW,
    { when: F("talk_noor_town_seen"), jump: "again" },
    { when: NEW("noor"), jump: "meet" },
    { label: "main" },
    { when: (s) => s.day === 6 && s.minutes < 1320, say: "noor", text: "\"I did not go into town. I went to the library, which on a Saturday belongs entirely to me and the girl at the tutor desk, who also did not go into town.\" Something very like warmth: \"We nodded.\"" },
    Object.assign({}, LEARN("noor_like_7"), { when: (s) => s.day === 6 && s.minutes < 1320 }),
    { when: (s) => s.day === 6 && s.minutes < 1080, say: "noor", text: "\"My roommate has promised to bring me back 'something illegal' from the Night Market. I have asked her to define the term. She said, 'Fried.'\"" },
    { when: (s) => (s.day === 6 && s.minutes >= 1290) || s.day === 7, say: "noor", text: "\"My roommate came back from the Night Market with fried dough shaped like the island and said it was 'to make up for the rule I wasn't breaking'.\" A pause. \"I ate it standing up. That way it does not count.\"" },
    { choice: [
      { text: "\"A library on a Saturday sounds perfect.\"", steps: [{ say: "rowan", text: "\"A library on a Saturday sounds perfect.\"" }, { say: "noor", text: "\"It is.\" Without irony. \"You may come next Saturday. You may not turn pages loudly.\"" }, LEARN("noor_like_7"), AFF("noor", 1, "Understood about the library")] },
      { text: "\"What were you reading?\"", steps: [{ say: "rowan", text: "\"What were you reading?\"" }, { say: "noor", text: "\"The minutes of the council, from its first year. One secretary, in the second year, wrote everything in green ink. It is very hard to read and completely accurate.\" With feeling: \"I admire them enormously.\"" }, LEARN("noor_x_green_ink"), NOTE("noor", "Spent the first town Saturday in the library reading old council minutes, and admires a long-gone secretary who wrote everything in green ink.")] }] },
    { flag: "talk_noor_town_seen" },
    { time: 5 },
    { end: true },
    { label: "meet" },
    { say: "noor", alias: AL.noor, text: "\"Mr. Vance. The entrant in ink.\" She marks her place in a heavy blue book before she looks up. \"Noor Al-Sayed. We have not been introduced, which is an omission. Now we have.\"" },
    TELL("noor", "rowan_x_wildcard"),
    MET("noor", FULL.noor),
    { jump: "main" },
    { label: "again" },
    { say: "noor", text: "\"Page two hundred and eleven. Green ink. Still accurate.\"" },
    { time: 2 }
  ]
});

scene("talk_noor_beach", {
  steps: [
    VIEW,
    { when: F("talk_noor_beach_seen"), jump: "again" },
    { text: (s) => MT("noor")(s) ? "Noor walks the length of Driftwood Cove along the waterline with her shoes in one hand and her black jacket folded over the other arm, at exactly the pace of someone who has decided to walk." : "A girl in a blue hijab walks the length of Driftwood Cove along the waterline with her shoes in one hand and her black jacket folded over the other arm, at exactly the pace of someone who has decided to walk." },
    LEARN("noor_like_7"),
    { when: NEW("noor"), jump: "meet" },
    { label: "main" },
    { say: "noor", text: "\"I have walked the cove four times. My roommate is in the lifeguard's chair and blows her whistle every time I pass, as a greeting. I have asked her not to. She has asked me to define 'greeting'.\"" },
    LEARN("noor_x_rooms_with_sunny", "sunny_x_beach_lifeguard"),
    { say: "noor", text: "\"I like the sea. It has no exceptions. It comes in and it goes out, and the ruling is the same for everybody on the sand.\"" },
    LEARN("noor_x_likes_sea"),
    { choice: [
      { text: "Walk a length with her.", steps: [{ text: "You walk. She says nothing for the whole of the first hundred meters, and it is not an unfriendly nothing. At the rocks she turns." }, { say: "noor", text: "\"Thank you. People usually talk. You walked.\"" }, AFF("noor", 2, "Walked with her without talking")] },
      { text: "\"Sunny's going to blow that whistle all afternoon.\"", steps: [{ say: "rowan", text: "\"Sunny's going to blow that whistle all afternoon.\"" }, { say: "noor", text: "\"Yes.\" A small exhale that in somebody else might be a laugh. \"I have decided to count them. Eleven so far. I may keep a table of my own.\"" }, LEARN("noor_x_counts_whistles"), NOTE("noor", "Counts the whistles Sunny blows at her on the beach, and may start \"a table of my own\".")] }] },
    { flag: "talk_noor_beach_seen" },
    { time: 5 },
    { end: true },
    { label: "meet" },
    { say: "noor", alias: AL.noor, text: "\"Mr. Vance. The entrant in ink.\" She marks her place in a heavy blue book before she looks up. \"Noor Al-Sayed. We have not been introduced, which is an omission. Now we have.\"" },
    TELL("noor", "rowan_x_wildcard"),
    MET("noor", FULL.noor),
    { jump: "main" },
    { label: "again" },
    { say: "noor", text: "\"Five lengths. Twelve whistles. The table is growing.\"" },
    { time: 2 }
  ]
});

scene("talk_noor_week2", {
  steps: [
    VIEW,
    { when: F("talk_noor_week2_seen"), jump: "again" },
    { when: NEW("noor"), jump: "meet" },
    { label: "main" },
    { say: "noor", text: "\"The printed sheet: I have gone up six. I also found two typing errors in it and reported both to the registrar, who said 'Thank you, Al-Sayed' in a tone I am choosing to hear as gratitude.\"" },
    LEARN("noor_x_reports_twice"),
    { when: D8, say: "noor", text: "\"Tonight is the first Judge Circle. Seven o'clock. I am chairing. Ms. Kirishima will sit at the back and say nothing, which is the most frightening thing an adult can do.\"" },
    { when: (s) => s.day > 8, say: "noor", text: "\"I chaired the first Judge Circle on Monday. Twelve people argued about a single trigger for an hour and forty minutes. It was the best evening I have had on this island.\"" },
    LEARN("noor_x_judge_circle"),
    { when: (s) => s.day <= 10, say: "noor", text: "\"And on the tenth every list registered at the placements must be countersigned at the council desk, or it costs ten places. I mention it because I shall be checking them.\"" },
    { choice: [
      { text: "\"I'll bring my ruling I got wrong.\"", when: F("talk_noor_circle"), steps: [{ say: "rowan", text: "\"I'll bring my ruling I got wrong.\"" }, { say: "noor", text: "\"Good. Bring it written down. People remember their mistakes more kindly than they made them.\"" }, AFF("noor", 1, "Kept his place in the Circle")] },
      { text: "\"Do you ever bend a rule?\"", steps: [{ say: "rowan", text: "\"Do you ever bend a rule?\"" }, { say: "noor", text: "\"No.\" Then, precisely: \"My roommate keeps a table that says otherwise. It has three entries. I contest all three.\"" }, LEARN("sunny_x_medal_table"), AFF("noor", 1, "Asked her honestly")] }] },
    { flag: "talk_noor_week2_seen" },
    { time: 5 },
    { end: true },
    { label: "meet" },
    { say: "noor", alias: AL.noor, text: "\"Mr. Vance. The entrant in ink.\" She marks her place in a heavy blue book before she looks up. \"Noor Al-Sayed. We have not been introduced, which is an omission. Now we have.\"" },
    TELL("noor", "rowan_x_wildcard"),
    MET("noor", FULL.noor),
    { jump: "main" },
    { label: "again" },
    { say: "noor", text: "\"Countersign by the tenth. I shall not remind you a third time. I shall remind you a second.\"" },
    { time: 2 }
  ]
});

scene("talk_sunny_post_placement", {
  steps: [
    VIEW,
    { when: F("talk_sunny_post_placement_seen"), jump: "again" },
    { text: (s) => MT("sunny")(s) ? "In the shallows behind the bungalow row Sunny stands in the sea up to her knees, red jacket in a heap on the sand, towel round her neck, looking at the water the way other people look at a menu." : "In the shallows behind the bungalow row a tall, sun-browned girl stands in the sea up to her knees, red jacket in a heap on the sand, towel round her neck, looking at the water the way other people look at a menu." },
    { when: NEW("sunny"), jump: "meet" },
    { label: "main" },
    { say: "sunny", text: "\"Two and one! Beat Rafa, beat Leona from the Commons, who kept playing my own cards at me, lost to Eberhart in the last. He bowed before *and* after. I bowed back and nearly went over the chair.\"" },
    LEARN("sunny_x_placement", "rafa_x_placement", "eberhart_x_placement", "eberhart_2"),
    { say: "sunny", text: "\"The chairs in there are too low, by the way. Eberhart says so too. First thing we've agreed on.\"" },
    LEARN("eberhart_x_chairs_low"),
    TELL("sunny", "eberhart_x_chairs_low"),
    { when: RW, say: "sunny", text: (s) => ("\"" + P(s).rec + " for you, I heard. Nice. Tomorrow it's ranked and it counts, so enjoy tonight.\"") },
    { when: RL, say: "sunny", text: (s) => ("\"" + P(s).rec + ", I heard. Right. Didn't go your way. Feet in the sea, that's the fix. Come on.\"") },
    TELL("sunny", "rowan_x_placement_record"),
    { when: F("sunny_invited_swim"), say: "sunny", text: "\"And six o'clock's still on. Here. Don't be late, I'll know.\"" },
    Object.assign({}, LEARN("sunny_x_evening_swim"), { when: F("sunny_invited_swim") }),
    { choice: [
      { text: "Take your shoes off and stand in the water with her.", steps: [{ text: "It is warm as a bath and clear to the ankle bones. Sunny says nothing for nearly a whole minute, which you are beginning to understand is a present she gives on purpose." }, { say: "sunny", text: "\"There. Better, yeah? That's the fix for everything. Domes included.\"" }, AFF("sunny", 1, "Stood in the water with her")] },
      { text: "\"Did Eberhart say anything after the game?\"", steps: [{ say: "rowan", text: "\"Did Eberhart say anything after the game?\"" }, { say: "sunny", text: "\"'Your second turn was honest. The fourth was afraid.'\" She grins. \"Nobody's ever told me I was afraid. I was *raging*. I'm getting him in a rematch. He'll bow, and I'll win.\"" }, LEARN("sunny_x_rematch_eberhart"), AFF("sunny", 1, "Asked about her game"), NOTE("sunny", "Lost her last placement to Eberhart and wants a rematch; he told her that her fourth turn \"was afraid\".")] }] },
    { flag: "talk_sunny_post_placement_seen" },
    { time: 5 },
    { end: true },
    { label: "meet" },
    { say: "sunny", alias: AL.sunny, text: "\"You're the Wildcard! Vance, from the roll call.\" A grin with the whole face. \"Nice shoulders, by the way. That's a compliment, don't make it weird. Sunny Aldane. Lifeguard. Sports scholarship.\"" },
    LEARN("sunny_1"),
    TELL("sunny", "rowan_x_wildcard"),
    MET("sunny", FULL.sunny),
    { jump: "main" },
    { label: "again" },
    { say: "sunny", text: "\"Still here. Still wet. Still undefeated by the sea.\"" },
    { time: 2 }
  ]
});

scene("talk_sunny_evening1", {
  steps: [
    VIEW,
    { when: F("talk_sunny_evening1_seen"), jump: "again" },
    { text: (s) => MT("sunny")(s) ? "In the cove behind the row Sunny is pulling her goggles on, and the sea has gone gold." : "In the cove behind the row a tall girl with a towel round her neck is pulling her goggles on, and the sea has gone gold." },
    { when: NEW("sunny"), jump: "meet" },
    { label: "main" },
    { say: "sunny", text: "\"Six o'clock! This is where it happens.\" She snaps the strap. \"Five times across and back. Two hundred meters point to point, near enough. Then supper, if anybody's feeding Rare Hall.\"" },
    LEARN("sunny_x_evening_swim"),
    { when: F("sunny_invited_swim"), say: "sunny", text: "\"You came! Ha! In or out? No dramas either way.\"" },
    Object.assign({}, LEARN("sunny_habit"), { when: F("sunny_invited_swim") }),
    { choice: [
      { text: "Swim one length with her.", steps: [{ text: "You swim one length. She swims three in the time it takes you, then circles back and swims the last ten meters beside you, matching your pace exactly." }, { say: "sunny", text: "\"Not bad! Your kick's lazy. I like you anyway. There, said it.\"" }, TELL("sunny", "rowan_x_lazy_kick"), LEARN("sunny_x_evening_swim"), AFF("sunny", 2, "Swam with her"), NOTE("sunny", "Swims five lengths of the Commons cove at six in the evening.")] },
      { text: "\"I'll count for you.\"", steps: [{ say: "rowan", text: "\"I'll count for you.\"" }, { say: "sunny", text: "\"Ha! Yes. Count out loud. If you lose count, I'm adding two.\"" }, AFF("sunny", 1, "Counted her lengths")] }] },
    { flag: "talk_sunny_evening1_seen" },
    { time: 5 },
    { end: true },
    { label: "meet" },
    { say: "sunny", alias: AL.sunny, text: "\"You're the Wildcard! Vance, from the roll call.\" A grin with the whole face. \"Nice shoulders, by the way. That's a compliment, don't make it weird. Sunny Aldane. Lifeguard. Sports scholarship.\"" },
    LEARN("sunny_1"),
    TELL("sunny", "rowan_x_wildcard"),
    MET("sunny", FULL.sunny),
    { jump: "main" },
    { label: "again" },
    { say: "sunny", text: "\"Four. Five. Done! Go on, you're Commons. They're ringing for you.\"" },
    { time: 2 }
  ]
});

scene("talk_sunny_day2", {
  steps: [
    VIEW,
    { when: F("talk_sunny_day2_seen"), jump: "again" },
    { when: NEW("sunny"), jump: "meet" },
    { label: "main" },
    { say: "sunny", text: "\"Lifeguard, day one of the job, officially! I've blown the whistle eleven times. Nine at Hedda, who swims in the Commons lane by the drain like she's protesting it. She is protesting it.\"" },
    LEARN("sunny_1"),
    { say: "sunny", text: "\"And the board came up this morning. I'm in the Rare block, upper middle. Coach Delgado walked past and said, 'Engine, no race.' Rude. Correct, but rude.\"" },
    LEARN("sunny_x_engine_no_race"),
    { when: AFT(12), say: "sunny", text: "\"And a Tower boy with a rose asked me to dinner from the side of the pool. I laughed so hard I swallowed half the deep end.\" The grin. \"Said I'd think about it over forty lengths. Thirty-one in, I'm leaning yes.\"" },
    Object.assign({}, LEARN("sunny_3"), { when: AFT(12) }),
    { choice: [
      { text: "\"Race me sometime.\"", steps: [{ say: "rowan", text: "\"Race me sometime.\"" }, { say: "sunny", text: "\"Oh, you're on. Fifty meters. Loser buys breakfast.\" She sticks out a wet hand to shake. \"You'll lose. It'll be great.\"" }, LEARN("sunny_like_8"), AFF("sunny", 1, "Challenged her to a race")] },
      { text: "\"What does she mean, no race?\"", steps: [{ say: "rowan", text: "\"What does she mean, no race?\"" }, { say: "sunny", text: "\"That I swim fast and play fast and don't plan.\" The grin stays, but it thins a little. \"She's not wrong. I want to be quick enough. I don't always know for what.\"" }, LEARN("sunny_x_engine_no_race", "sunny_want"), AFF("sunny", 1, "Asked what the coach meant"), NOTE("sunny", "Coach Delgado says she has \"an engine and no race\". Sunny admits she does not always know what she is being quick for.")] }] },
    { flag: "talk_sunny_day2_seen" },
    { time: 5 },
    { end: true },
    { label: "meet" },
    { say: "sunny", alias: AL.sunny, text: "\"You're the Wildcard! Vance, from the roll call.\" A grin with the whole face. \"Nice shoulders, by the way. That's a compliment, don't make it weird. Sunny Aldane. Lifeguard. Sports scholarship.\"" },
    LEARN("sunny_1"),
    TELL("sunny", "rowan_x_wildcard"),
    MET("sunny", FULL.sunny),
    { jump: "main" },
    { label: "again" },
    { say: "sunny", text: "\"Whistle number twelve. That one was for you. You looked like you were about to dive.\"" },
    { time: 2 }
  ]
});

scene("talk_sunny_classes", {
  steps: [
    VIEW,
    { when: F("talk_sunny_classes_seen"), jump: "again" },
    { when: NEW("sunny"), jump: "meet" },
    { label: "main" },
    { say: "sunny", text: "\"Table Practicum! Forty minutes on how to *hand somebody a deck*. Eberhart nearly cried with joy. I nearly cried too, the other way.\"" },
    { when: D3, say: "sunny", text: (s) => ("\"Dinner with " + (s.flags["met_ashton"] ? "Ashton" : "the Tower boy with the rose") + " was fun, by the way. He's a lot of fun. He's also a lot.\" She laughs. \"I'm giving it the week.\"") },
    { when: D5, say: "sunny", text: (s) => ("\"" + (s.flags["met_ashton"] ? "Ashton" : "the Tower boy with the rose").charAt(0).toUpperCase() + (s.flags["met_ashton"] ? "Ashton" : "the Tower boy with the rose").slice(1) + " is still fun. He's started talking about himself in three acts, though. I keep waiting for the interval.\"") },
    LEARN("sunny_3"),
    { say: "sunny", text: "\"And Professor Santángel calls on people by ladder rank. He got to me sixth, and I answered before he'd finished the question.\" A shrug. \"I was right, though. He said, 'Correct, and early.' I'm taking that as a love letter.\"" },
    LEARN("sunny_x_correct_early"),
    { choice: [
      { text: "\"Correct and early sounds like you.\"", steps: [{ say: "rowan", text: "\"Correct and early sounds like you.\"" }, { say: "sunny", text: "\"Doesn't it? Put it on a T-shirt.\" Then, more honestly: \"I'd like to be correct and on time, just once. You know?\"" }, LEARN("sunny_x_correct_early"), AFF("sunny", 1, "Saw her clearly")] },
      { text: "\"Did you learn anything in Practicum?\"", steps: [{ say: "rowan", text: "\"Did you learn anything in Practicum?\"" }, { say: "sunny", text: "\"Where your hands go. Flat on the table, where people can see them.\" She looks at her own hands, then grins. \"Lifeguards know that already. You keep your hands where the swimmer can see them.\"" }, LEARN("sunny_x_hands_visible"), AFF("sunny", 1, "Asked what she had learned"), NOTE("sunny", "Hated forty minutes of Table Practicum, but liked the part about keeping your hands where people can see them.")] }] },
    { flag: "talk_sunny_classes_seen" },
    { time: 5 },
    { end: true },
    { label: "meet" },
    { say: "sunny", alias: AL.sunny, text: "\"You're the Wildcard! Vance, from the roll call.\" A grin with the whole face. \"Nice shoulders, by the way. That's a compliment, don't make it weird. Sunny Aldane. Lifeguard. Sports scholarship.\"" },
    LEARN("sunny_1"),
    TELL("sunny", "rowan_x_wildcard"),
    MET("sunny", FULL.sunny),
    { jump: "main" },
    { label: "again" },
    { say: "sunny", text: "\"Hands flat. Where you can see them. See?\" She waves both." },
    { time: 2 }
  ]
});

scene("talk_sunny_club_fair", {
  steps: [
    VIEW,
    { when: F("talk_sunny_club_fair_seen"), jump: "again" },
    { when: FAIR, text: (s) => MT("sunny")(s) ? "The swim squad's stall is a lifeguard's chair carried up from the pool, with Sunny standing on the seat of it, shouting." : "The swim squad's stall is a lifeguard's chair carried up from the pool, with a tall girl with a towel round her neck standing on the seat of it, shouting." },
    { when: NEW("sunny"), jump: "meet" },
    { label: "main" },
    { when: FAIR, say: "sunny", text: "\"*SWIM SQUAD!* Early mornings, cold water, big breakfasts! Hey, Wildcard! Nice shoulders, sign here. That's a compliment and a recruitment strategy!\"" },
    { when: NOT(FAIR), say: "sunny", text: "\"Swim squad's got fourteen new names! Twelve because I stood on the chair. Two because they actually wanted to. Those are the ones I'm keeping an eye on.\"" },
    LEARN("sunny_x_swim_squad", "sunny_like_6"),
    { say: "sunny", text: "\"Noor's at the Judge Circle table looking like she's timing the whole fair. I've told everybody who signed for me to go and sign for her too. That's teamwork. That's roommates.\"" },
    LEARN("noor_x_rooms_with_sunny", "noor_x_judge_circle"),
    { choice: [
      { text: "Sign the swim squad's sheet.", when: NF("talk_sunny_squad"), steps: [{ say: "sunny", text: "\"*YES!* Six in the morning, Tuesday. Bring a towel and no dramas.\" She draws a star next to your name. \"That's for not dithering.\"" }, LEARN("sunny_dislike_2"), AFF("sunny", 2, "Signed up without dithering"), { flag: "talk_sunny_squad" }] },
      { text: "\"I can't swim fast enough for a squad.\"", steps: [{ say: "rowan", text: "\"I can't swim fast enough for a squad.\"" }, TELL("sunny", "rowan_x_lazy_kick"), { say: "sunny", text: "\"Mate, that's the point of a squad.\" She jumps down. \"You try something you're bad at, in front of people. That's my favorite kind of person.\"" }, LEARN("sunny_like_4"), AFF("sunny", 1, "Admitted he was bad at it")] }] },
    { flag: "talk_sunny_club_fair_seen" },
    { time: 5 },
    { end: true },
    { label: "meet" },
    { say: "sunny", alias: AL.sunny, text: "\"You're the Wildcard! Vance, from the roll call.\" A grin with the whole face. \"Nice shoulders, by the way. That's a compliment, don't make it weird. Sunny Aldane. Lifeguard. Sports scholarship.\"" },
    LEARN("sunny_1"),
    TELL("sunny", "rowan_x_wildcard"),
    MET("sunny", FULL.sunny),
    { jump: "main" },
    { label: "again" },
    { say: "sunny", text: "\"Six a.m. Tuesday! I'm saying it to everybody. I've said it nineteen times.\"" },
    { time: 2 }
  ]
});

scene("talk_sunny_bonfire", {
  steps: [
    VIEW,
    { when: F("talk_sunny_bonfire_seen"), jump: "again" },
    { when: D5, text: (s) => MT("sunny")(s) ? "Sunny arrives at the fire straight out of the sea, dripping, towel round her neck, and stands so close to the flames that she steams." : "A tall, sun-browned girl arrives at the fire straight out of the sea, dripping, towel round her neck, and stands so close to the flames that she steams." },
    { when: NEW("sunny"), jump: "meet" },
    { label: "main" },
    { when: D5, say: "sunny", text: "\"Night swim's done, the fire's lit, there's corn! Best day of the week, and it's only Friday!\"" },
    { when: D5, say: "sunny", text: "\"And Noor's here! Look at her, at the edge, on a jacket, with a face like she's timing us. I said I'd carry her. She came on her own feet. That's a gold medal. That's going on the table.\"" },
    Object.assign({}, LEARN("sunny_x_medal_table"), { when: D5 }),
    { when: D6, say: "sunny", text: "\"Last night! Did you see Noor? Two hours! *TWO!* I've put it on the table with a gold star, and she's lodged an appeal.\" She laughs mid-sentence. \"There's no court of appeal. I've checked. She checked first.\"" },
    Object.assign({}, LEARN("sunny_x_medal_table", "noor_x_bonfire_two_hours", "noor_x_sunny_appeals"), { when: D6 }),
    Object.assign({}, TELL("sunny", "noor_x_bonfire_two_hours"), { when: D6 }),
    { choice: [
      { text: "\"What table?\"", steps: [{ say: "rowan", text: "\"What table?\"" }, { say: "sunny", text: "\"My medal table of Noor bending rules. Very rare event. Three entries in five days, and the fire's the big one.\" She lowers her voice, which for Sunny is still loud. \"Don't tell her I'm proud of her. She'll make a ruling about it.\"" }, LEARN("sunny_x_medal_table"), AFF("sunny", 1, "Asked about the medal table"), NOTE("sunny", "Keeps a medal table of Noor's rare moments of rule-bending. The bonfire is \"the big one\".")] },
      { text: "\"Sit down before you set your towel on fire.\"", when: D5, steps: [{ say: "rowan", text: "\"Sit down before you set your towel on fire.\"" }, { say: "sunny", text: "\"Ha! It's wet, it's fine. That's literally the job.\" She sits anyway, close, shoulder to shoulder. \"Hi.\"" }, AFF("sunny", 1, "Got her to sit down")] }] },
    { flag: "talk_sunny_bonfire_seen" },
    { time: 5 },
    { end: true },
    { label: "meet" },
    { say: "sunny", alias: AL.sunny, text: "\"You're the Wildcard! Vance, from the roll call.\" A grin with the whole face. \"Nice shoulders, by the way. That's a compliment, don't make it weird. Sunny Aldane. Lifeguard. Sports scholarship.\"" },
    LEARN("sunny_1"),
    TELL("sunny", "rowan_x_wildcard"),
    MET("sunny", FULL.sunny),
    { jump: "main" },
    { label: "again" },
    { say: "sunny", text: "\"Still steaming. Still happy. Corn?\"" },
    { time: 2 }
  ]
});

scene("talk_sunny_town", {
  steps: [
    VIEW,
    { when: F("talk_sunny_town_seen"), jump: "again" },
    { when: NM, text: (s) => MT("sunny")(s) ? "At the Night Market Sunny is working her way through a piece of fried dough shaped like the island, starting with the volcano." : "At the Night Market a tall girl with a towel round her neck is working her way through a piece of fried dough shaped like the island, starting with the volcano." },
    { when: NEW("sunny"), jump: "meet" },
    { label: "main" },
    { when: NM, say: "sunny", text: "\"Off shift at six, the six o'clock cart, dough. Best possible order of events.\" She holds it up. \"You can eat the volcano. I'm eating the volcano.\"" },
    { when: NM, say: "sunny", text: "\"Bought one for Noor too. She'll say it isn't regulation. Then she'll eat it standing up, so it doesn't count.\"" },
    { when: OR(D6, D7), say: "sunny", text: (s) => ("\"And I ended it with " + (s.flags["met_ashton"] ? "Ashton" : "the Tower boy with the rose") + (s.day === 7 ? " yesterday morning" : " this morning") + ". Mid-swim. Five days, all fun, then all foreground.\" A shrug that sends water everywhere. \"No dramas. He took it like a curtain call.\"") },
    Object.assign({}, LEARN("sunny_3"), { when: OR(D6, D7) }),
    { when: AND(D6, BEF(18)), say: "sunny", text: "\"Pool's open till six on Saturdays and somebody's got to watch the deep end. Then I'm getting the cart down to the Night Market. You going? Go. Eat the volcano.\"" },
    Object.assign({}, LEARN("sunny_1"), { when: AND(D6, BEF(18)) }),
    { when: D7, say: "sunny", text: "\"Did you get to the market? I ate the volcano. Noor ate hers standing up, so it doesn't count.\"" },
    { choice: [
      { text: "\"Race you to the end of the market.\"", when: NM, steps: [{ say: "rowan", text: "\"Race you to the end of the market.\"" }, { say: "sunny", text: "\"In a crowd? With dough?\" She is already gone. \"*GO!*\"" }, { text: "She wins, obviously, by a length and a half, apologizes to nobody, and offers you the last of the volcano." }, LEARN("sunny_like_8"), AFF("sunny", 2, "Raced her through the market")] },
      { text: "\"What's your favorite thing about the island so far?\"", steps: [{ say: "rowan", text: "\"What's your favorite thing about the island so far?\"" }, { say: "sunny", text: "\"The sea at night from the quay. Black and flat and huge. You can hear it, but you can't see it.\" Quieter, briefly: \"I like knowing exactly where it is. Can't help it.\"" }, LEARN("sunny_x_knows_where_sea"), NOTE("sunny", "Likes to know exactly where the sea is, even at night: \"Can't help it.\"")] }] },
    { flag: "talk_sunny_town_seen" },
    { time: 5 },
    { end: true },
    { label: "meet" },
    { say: "sunny", alias: AL.sunny, text: "\"You're the Wildcard! Vance, from the roll call.\" A grin with the whole face. \"Nice shoulders, by the way. That's a compliment, don't make it weird. Sunny Aldane. Lifeguard. Sports scholarship.\"" },
    LEARN("sunny_1"),
    TELL("sunny", "rowan_x_wildcard"),
    MET("sunny", FULL.sunny),
    { jump: "main" },
    { label: "again" },
    { say: "sunny", text: "\"Volcano: eaten. Island: mostly eaten. The harbor bit was stale.\"" },
    { time: 2 }
  ]
});

scene("talk_sunny_beach", {
  steps: [
    VIEW,
    { when: F("talk_sunny_beach_seen"), jump: "again" },
    { text: (s) => MT("sunny")(s) ? "High in the lifeguard's chair at Driftwood Cove Sunny sits with the whistle in her teeth and her sunglasses pushed up, watching the whole cove at once." : "High in the lifeguard's chair at Driftwood Cove a tall girl with a towel round her neck sits with the whistle in her teeth and her sunglasses pushed up, watching the whole cove at once." },
    LEARN("sunny_x_beach_lifeguard"),
    { when: NEW("sunny"), jump: "meet" },
    { label: "main" },
    { say: "sunny", text: "\"On duty two till five. Nobody drowns on my watch. Baylee's in up to his shins and holding his breath, bless him. I'm counting it as swimming.\"" },
    LEARN("baylee_5"),
    { say: "sunny", text: "\"Whistle count: fourteen. Six for Nathan, who cannonballed onto a second-year's playmat. Five for Teobalt, on dry land, to keep him honest. Three for you, if you keep looking at the water like that.\"" },
    { choice: [
      { text: "\"Come down for five minutes. I'll watch the water.\"", steps: [{ say: "rowan", text: "\"Come down for five minutes. I'll watch the water.\"" }, { say: "sunny", text: "\"No. Not on shift.\" Short, calm, entirely practical. \"Nobody watches the water but me.\" Then the grin comes back. \"Ask me at five past five. I'll say yes so fast.\"" }, LEARN("sunny_x_never_leaves_post"), AFF("sunny", 1, "Respected her shift"), NOTE("sunny", "Will not leave the lifeguard's chair on shift, not even for five minutes: \"Nobody watches the water but me.\"")] },
      { text: "\"You look happy up there.\"", steps: [{ say: "rowan", text: "\"You look happy up there.\"" }, { say: "sunny", text: "\"I am! Best seat on the island. I can see everybody.\" A beat. \"If I can see everybody, everybody's fine. That's the whole trick.\"" }, AFF("sunny", 1, "Noticed she was happy")] }] },
    { flag: "talk_sunny_beach_seen" },
    { time: 5 },
    { end: true },
    { label: "meet" },
    { say: "sunny", alias: AL.sunny, text: "\"You're the Wildcard! Vance, from the roll call.\" A grin with the whole face. \"Nice shoulders, by the way. That's a compliment, don't make it weird. Sunny Aldane. Lifeguard. Sports scholarship.\"" },
    LEARN("sunny_1"),
    TELL("sunny", "rowan_x_wildcard"),
    MET("sunny", FULL.sunny),
    { jump: "main" },
    { label: "again" },
    { say: "sunny", text: "\"Fifteen. That one was a happy one. Still counting.\"" },
    { time: 2 }
  ]
});

scene("talk_sunny_week2", {
  steps: [
    VIEW,
    { when: F("talk_sunny_week2_seen"), jump: "again" },
    { when: NEW("sunny"), jump: "meet" },
    { label: "main" },
    { say: "sunny", text: "\"Printed sheet's up! I'm up eleven. I play fast, I lose fast, I win faster. Coach says I've found a race. She didn't say which. I'm taking it.\"" },
    LEARN("sunny_x_engine_no_race"),
    { when: D8, say: "sunny", text: "\"And tomorrow I start teaching Baylee to swim. Six foot seven and scared of the shallow end. I'm going to be so patient. I've been practicing patience on Noor.\"" },
    { when: (s) => s.day > 8, say: "sunny", text: "\"And Baylee's started lessons! Six foot seven and scared of the shallow end, and today he put his face in. His whole face! I cheered so loud Hedda complained.\"" },
    LEARN("sunny_5", "baylee_5"),
    { choice: [
      { text: "\"Teach me too.\"", steps: [{ say: "rowan", text: "\"Teach me too.\"" }, { say: "sunny", text: "\"Six a.m. Pool. Bring nothing but nerve.\" A wet high five. \"You'll love it. You'll hate it first.\"" }, AFF("sunny", 1, "Asked to learn from her")] },
      { text: "\"You're good with beginners.\"", steps: [{ say: "rowan", text: "\"You're good with beginners.\"" }, { say: "sunny", text: "\"Beginners are the best ones! They're scared and they come anyway.\" The grin. \"That's the bravest thing there is. Everybody else is just showing off.\"" }, LEARN("sunny_5"), AFF("sunny", 1, "Praised her teaching"), NOTE("sunny", "Is teaching Baylee to swim, and thinks beginners who are scared and come anyway are \"the bravest thing there is\".")] }] },
    { flag: "talk_sunny_week2_seen" },
    { time: 5 },
    { end: true },
    { label: "meet" },
    { say: "sunny", alias: AL.sunny, text: "\"You're the Wildcard! Vance, from the roll call.\" A grin with the whole face. \"Nice shoulders, by the way. That's a compliment, don't make it weird. Sunny Aldane. Lifeguard. Sports scholarship.\"" },
    LEARN("sunny_1"),
    TELL("sunny", "rowan_x_wildcard"),
    MET("sunny", FULL.sunny),
    { jump: "main" },
    { label: "again" },
    { say: "sunny", text: "\"Six a.m.! I'll know if you're late!\"" },
    { time: 2 }
  ]
});

scene("talk_pippa_post_placement", {
  steps: [
    VIEW,
    { when: F("talk_pippa_post_placement_seen"), jump: "again" },
    { text: (s) => MT("pippa")(s) ? "On a low wall on the path below the Great Arena, just out of sight of the domes, Pippa sits with her camera in her lap, looking back toward the lawn where the Tower first-years are still standing about with their cards." : "On a low wall on the path below the Great Arena, just out of sight of the domes, a freckled girl in a yellow bow tie sits with her camera in her lap, looking back toward the lawn where the Tower first-years are still standing about with their cards." },
    { when: NEW("pippa"), jump: "meet" },
    { label: "main" },
    { say: "pippa", text: "\"Rowan! It's all right, you can move; the light's gone flat anyway.\" The camera comes down without a click. \"I'm waiting for Georgie. She's still on the lawn with the Tower lot. I said I'd walk her up for supper.\"" },
    LEARN("pippa_2"),
    { say: "pippa", text: (s) => "\"One and two, mine. I lost the last to " + ((PL_GAME(s, "pippa", 3) || {}).opp === "jessica" ? "Jessica" : "Noor") + ". They made me give my camera to the registrar for the whole game.\" A long, tragic breath. \"Twenty minutes. I could see it across the dome. It was being so brave.\"" },
    LEARN("pippa_x_placement", "pippa_x_without_camera"),
    Object.assign({}, LEARN("noor_x_placement"), { when: (s) => (PL_GAME(s, "pippa", 3) || {}).opp !== "jessica" }),
    { say: "pippa", text: (s) => ("\"And you went " + P(s).rec + "! I didn't see it. I was at my own table, saying goodbye to my camera. I'm still cross.\"") },
    TELL("pippa", "rowan_x_placement_record"),
    { when: AND(F("pippa_owes_portrait"), NF("pippa_photographed"), NF("tod_pippa_photo")), say: "pippa", text: "\"And you still owe me a go. With my camera. I haven't forgotten. I'm only being very patient about it.\"" },
    { choice: [
      { text: "\"Georgie won all three, didn't she?\"", steps: [{ say: "rowan", text: "\"Georgie won all three, didn't she?\"" }, { say: "pippa", text: "\"Three and oh, and she said sorry to every one of them.\" She glows like a parent at a prize-giving. \"She made me promise not to watch. Jessica sent me a note. It just said: '3–0. Sorry, sorry, sorry.'\"" }, LEARN("georgie_x_placement", "georgie_habit", "pippa_2"), AFF("pippa", 1, "Asked about Georgie"), NOTE("pippa", "Waited below the domes to walk Georgie up after her placements. Heard about Georgie's three and oh in a note from Jessica.")] },
      { text: "\"Take a picture while you wait.\"", steps: [{ say: "rowan", text: "\"Take a picture while you wait.\"" }, { say: "pippa", text: "\"Of what? Oh —\" She swings the camera round, squints, and catches the long shadow of the arena lying across the empty path. \"That. Thank you. I'd been sitting in it.\"" }, PHOTO("g3_arena_shadow", "The Great Arena's long afternoon shadow across an empty path", { who: [] }), AFF("pippa", 1, "Showed her a picture")] }] },
    { flag: "talk_pippa_post_placement_seen" },
    { time: 5 },
    { end: true },
    { label: "meet" },
    { say: "pippa", alias: AL.pippa, text: "\"Don't move — okay. Sorry. Got you.\" The camera comes down from one freckled eye. \"You're Vance. Pippa Lund. I'm the photographer; nobody asked me to be. It's film, so you'll see it in a week.\"" },
    LEARN("pippa_habit", "pippa_4"),
    PHOTO("g3_meet_pippa", "Rowan, the moment before he and Pippa spoke for the first time", { who: ["rowan"] }),
    MET("pippa", FULL.pippa),
    { jump: "main" },
    { label: "again" },
    { say: "pippa", text: "\"Still waiting. She'll come out when she's ready. She always does. I'm good at the waiting part.\"" },
    { time: 2 }
  ]
});

scene("talk_pippa_evening1", {
  steps: [
    VIEW,
    { when: F("talk_pippa_evening1_seen"), jump: "again" },
    { text: (s) => MT("pippa")(s) ? "On the steps of Rare Hall Pippa sits with a small card on her knee and a pen between her teeth. Beside her, very straight, Victoria watches the card being written as if it were a letter from far away." : "On the steps of Rare Hall a freckled girl with a camera sits with a small card on her knee and a pen between her teeth. Beside her, very straight, Victoria watches the card being written as if it were a letter from far away." },
    { when: NEW("pippa"), jump: "meet" },
    { label: "main" },
    { say: "pippa", text: "\"Tomorrow's card. 'P. writes tomorrow's tonight': that's the deal.\" She writes, then reads it out. \"Seven: breakfast, I'll come. Seven forty-five: the board. Nine: Orientation, end of a row.\"" },
    LEARN("victoria_5", "pippa_x_rooms_with_victoria"),
    { say: "pippa", text: "\"Victoria asked for 'the end of a row' herself. I wrote it in capitals.\" A sideways look, very fond. \"She chose something. It's the first thing on any card she's chosen.\"" },
    LEARN("victoria_x_chose_end_of_row"),
    TELL("pippa", "victoria_x_chose_end_of_row"),
    { say: "pippa", text: "\"Georgie's tucked up in the Tower. She said supper was a seven. That's high for a Monday.\"" },
    LEARN("pippa_2"),
    { choice: [
      { text: "\"What does your card say for tomorrow?\"", steps: [{ say: "rowan", text: "\"What does your card say for tomorrow?\"" }, { say: "pippa", text: "\"I don't do one. I just follow hers.\" She laughs, and then stops. \"...Huh. That's a strange thing to hear myself say.\"" }, LEARN("pippa_x_no_card_of_her_own"), AFF("pippa", 2, "Asked about her own card"), NOTE("pippa", "Writes Victoria's day on a card every night and keeps none for herself: \"I just follow hers.\"")] },
      { text: "\"Can I hear what tomorrow's got?\"", steps: [{ say: "rowan", text: "\"Can I hear what tomorrow's got?\"" }, { say: "pippa", text: "\"Ask her. It's hers.\"" }, { show: "victoria" }, { text: "Victoria inclines her head: you may. You read the card aloud. When you reach END OF A ROW she nods once, as if a bargain had been kept." }, AFF("pippa", 1, "Asked Victoria rather than about her"), AFF("victoria", 1, "Asked before reading her card")] }] },
    { flag: "talk_pippa_evening1_seen" },
    { time: 5 },
    { end: true },
    { label: "meet" },
    { say: "pippa", alias: AL.pippa, text: "\"Don't move — okay. Sorry. Got you.\" The camera comes down from one freckled eye. \"You're Vance. Pippa Lund. I'm the photographer; nobody asked me to be. It's film, so you'll see it in a week.\"" },
    LEARN("pippa_habit", "pippa_4"),
    PHOTO("g3_meet_pippa", "Rowan, the moment before he and Pippa spoke for the first time", { who: ["rowan"] }),
    MET("pippa", FULL.pippa),
    { jump: "main" },
    { label: "again" },
    { say: "pippa", text: "\"Card's done. Tomorrow's written. Mine, never, as usual.\" Brightly: \"Night, Rowan!\"" },
    { time: 2 }
  ]
});

scene("talk_pippa_day2", {
  steps: [
    VIEW,
    { when: F("talk_pippa_day2_seen"), jump: "again" },
    { when: NEW("pippa"), jump: "meet" },
    { label: "main" },
    { say: "pippa", text: "\"The board! I got the whole clatter in one frame. Everybody's faces turning up at once, like sunflowers.\"" },
    PHOTO("g3_board_faces", "The first-years' faces turning up at the ladder board at 7:45, all at once", { who: [], off: true }),
    { when: AFT(9), say: "pippa", text: "\"And Victoria sat at the end of a row through Orientation, exactly as it said on the card. Three hours. She didn't move once. I moved about four hundred times.\"" },
    Object.assign({}, LEARN("victoria_x_chose_end_of_row"), { when: AFT(9) }),
    { say: "pippa", text: "\"Georgie's on the board at a hundred and seven. The top of the first years! She asked me not to say. I'm not saying. I'm just walking round with my face doing this.\"" },
    LEARN("georgie_x_placement"),
    { choice: [
      { text: "Frame her with your hands. \"Hold that face.\"", steps: [{ say: "pippa", text: "\"What? Oh — no —\" She goes scarlet and laughs and covers her face. \"That's not *fair*. You haven't even got a camera. That's the worst kind.\"" }, LEARN("pippa_like_2"), AFF("pippa", 2, "Framed her, for once")] },
      { text: "\"Did you get one of me at the board?\"", steps: [{ say: "rowan", text: "\"Did you get one of me at the board?\"" }, { say: "pippa", text: "\"The back of your head. A very honest back of a head.\" She considers. \"You stood still longer than anybody. You were reading somebody else's line.\"" }, PHOTO("g3_board_rowan", "Rowan at the ladder board, from behind, reading somebody else's line", { who: ["rowan"], off: true }), AFF("pippa", 1, "Asked to be in her pictures")] }] },
    { flag: "talk_pippa_day2_seen" },
    { time: 5 },
    { end: true },
    { label: "meet" },
    { say: "pippa", alias: AL.pippa, text: "\"Don't move — okay. Sorry. Got you.\" The camera comes down from one freckled eye. \"You're Vance. Pippa Lund. I'm the photographer; nobody asked me to be. It's film, so you'll see it in a week.\"" },
    LEARN("pippa_habit", "pippa_4"),
    PHOTO("g3_meet_pippa", "Rowan, the moment before he and Pippa spoke for the first time", { who: ["rowan"] }),
    MET("pippa", FULL.pippa),
    { jump: "main" },
    { label: "again" },
    { say: "pippa", text: "\"Rowan! Don't move — no, it's fine, I've got that one already.\"" },
    { time: 2 }
  ]
});

scene("talk_pippa_classes", {
  steps: [
    VIEW,
    { when: F("talk_pippa_classes_seen"), jump: "again" },
    { when: NEW("pippa"), jump: "meet" },
    { label: "main" },
    { say: "pippa", text: "\"Auxiliary does everything a tournament needs that isn't playing or designing, so I'm on the event-staff track, which means stills. Bex wants me for The Top Deck.\" She hugs the camera. \"Somebody *wants* me for something.\"" },
    LEARN("pippa_x_event_staff_stills"),
    { say: "pippa", text: "\"We had Voice and Stage Presence. Sixty seconds on a stage, standing still, being looked at. I went up with the camera round my neck, and Ms. Laurent asked me to take it off.\"" },
    { say: "pippa", text: "\"I did fifty seconds without it.\" A small, wry face. \"It felt like being in the bath in the middle of the Quad.\"" },
    LEARN("pippa_x_silent_minute"),
    { choice: [
      { text: "\"Fifty's good. Without the camera, fifty's really good.\"", steps: [{ say: "rowan", text: "\"Fifty's good. Without the camera, fifty's really good.\"" }, { say: "pippa", text: "\"Is it?\" She looks at you as though you'd done something. \"...Thanks. I'm going to think about that more than I should.\"" }, AFF("pippa", 2, "Said fifty seconds was good")] },
      { text: "\"What did you look at, up there?\"", steps: [{ say: "rowan", text: "\"What did you look at, up there?\"" }, { say: "pippa", text: "\"The exit sign. Green. Very reassuring.\" Then: \"And Victoria, in the second row. She doesn't look at you; she looks just next to you. It's the kindest thing.\"" }, LEARN("victoria_x_looks_beside"), NOTE("pippa", "Lasted fifty seconds of the silent minute on stage without her camera: \"like being in the bath in the middle of the Quad\".")] }] },
    { flag: "talk_pippa_classes_seen" },
    { time: 5 },
    { end: true },
    { label: "meet" },
    { say: "pippa", alias: AL.pippa, text: "\"Don't move — okay. Sorry. Got you.\" The camera comes down from one freckled eye. \"You're Vance. Pippa Lund. I'm the photographer; nobody asked me to be. It's film, so you'll see it in a week.\"" },
    LEARN("pippa_habit", "pippa_4"),
    PHOTO("g3_meet_pippa", "Rowan, the moment before he and Pippa spoke for the first time", { who: ["rowan"] }),
    MET("pippa", FULL.pippa),
    { jump: "main" },
    { label: "again" },
    { say: "pippa", text: "\"Fifty seconds. I might try fifty-one. Don't watch. Do watch. I don't know.\"" },
    { time: 2 }
  ]
});

scene("talk_pippa_club_fair", {
  steps: [
    VIEW,
    { when: F("talk_pippa_club_fair_seen"), jump: "again" },
    { when: FAIR, text: (s) => MT("pippa")(s) ? "The photo club's stall is a table and a shoebox of prints from other years. Pippa is not at the stall, because she is twenty meters away photographing it." : "The photo club's stall is a table and a shoebox of prints from other years. A freckled girl with a camera is not at the stall, because she is twenty meters away photographing it." },
    { when: NEW("pippa"), jump: "meet" },
    { label: "main" },
    { say: "pippa", text: "\"Photo club! It's mostly me and two second-years who argue about lenses. We have a darkroom! It's a cupboard! It's the best cupboard on the island!\"" },
    LEARN("pippa_x_photo_club", "pippa_4"),
    { when: FAIR, say: "pippa", text: "\"I'm getting the whole fair. Marit on her trunk. Eloise's banner with all the letters running. Noor at her table like a lighthouse with nobody to warn.\"" },
    Object.assign({}, TELL("pippa", "eloise_x_theater_banner", "marit_x_theater_recruiter"), { when: FAIR }),
    Object.assign({}, PHOTO("g3_fair_noor", "Noor alone at the Judge Circle table at the Club Fair, 'like a lighthouse with nobody to warn'", { who: ["noor"], off: true }), { when: FAIR }),
    { when: NOT(FAIR), say: "pippa", text: "\"I got the whole fair: Marit on her trunk, Eloise's banner, Noor at her table like a lighthouse with nobody to warn. Roll six. And it isn't even the first week.\"" },
    { choice: [
      { text: "\"I'd like to see how a darkroom works, one day.\"", when: NF("talk_pippa_darkroom"), steps: [{ say: "rowan", text: "\"I'd like to see how a darkroom works, one day.\"" }, { say: "pippa", text: "\"Would you? Really?\" Then, quickly, with a joke in front of it: \"It's very dark. That's the main feature. I'll show you, when the first rolls are ready.\"" }, AFF("pippa", 1, "Wanted to see the darkroom"), { flag: "talk_pippa_darkroom" }] },
      { text: "Stand in front of the photo club's stall.", when: FAIR, steps: [{ text: "You stand in front of the stall. She lowers the camera, raises it, lowers it." }, { say: "pippa", text: "\"You're supposed to *pose*.\"" }, { say: "rowan", text: "\"I'm told you hate that.\"" }, { say: "pippa", text: "\"...I do. Stay exactly like that.\"" }, LEARN("pippa_dislike_2"), PHOTO("g3_fair_rowan", "Rowan in front of the photo club's stall, refusing to pose", { who: ["rowan"] }), AFF("pippa", 1, "Refused to pose")] },
      { text: "\"Roll six already?\"", steps: [{ say: "rowan", text: "\"Roll six already?\"" }, { say: "pippa", text: "\"I know. I know. I'm going to be poor and very well documented.\"" }] }] },
    { flag: "talk_pippa_club_fair_seen" },
    { time: 5 },
    { end: true },
    { label: "meet" },
    { say: "pippa", alias: AL.pippa, text: "\"Don't move — okay. Sorry. Got you.\" The camera comes down from one freckled eye. \"You're Vance. Pippa Lund. I'm the photographer; nobody asked me to be. It's film, so you'll see it in a week.\"" },
    LEARN("pippa_habit", "pippa_4"),
    PHOTO("g3_meet_pippa", "Rowan, the moment before he and Pippa spoke for the first time", { who: ["rowan"] }),
    MET("pippa", FULL.pippa),
    { jump: "main" },
    { label: "again" },
    { say: "pippa", text: "\"Roll six! Somebody stop me. Don't stop me.\"" },
    { time: 2 }
  ]
});

scene("talk_pippa_bonfire", {
  steps: [
    VIEW,
    { when: F("talk_pippa_bonfire_seen"), jump: "again" },
    { when: D5, text: (s) => MT("pippa")(s) ? "At the edge of the firelight Pippa crouches with the camera up, not taking pictures, waiting for the moment the sparks go up." : "At the edge of the firelight a freckled girl in a yellow bow tie crouches with the camera up, not taking pictures, waiting for the moment the sparks go up." },
    { when: NEW("pippa"), jump: "meet" },
    { label: "main" },
    { when: D5, say: "pippa", text: "\"Fire's impossible on film. Too bright and too dark, all at once. I'm going to try anyway. Everything good is impossible on film.\"" },
    { when: D5, say: "pippa", text: "\"Victoria's under her parasol with it open against the sparks, and her sister's two logs behind pretending to be there by coincidence. I've got four of that. I'm going to get forty.\"" },
    Object.assign({}, LEARN("victoria_8"), { when: D5 }),
    Object.assign({}, PHOTO("g3_fire_victoria", "Victoria under her parasol at the Bonfire Mixer, open against the sparks", { who: ["victoria"], off: true }), { when: D5 }),
    { when: D5, choice: [
      { text: "\"Now. The sparks.\"", steps: [{ say: "rowan", text: "\"Now. The sparks.\"" }, { text: "She swings, waits half a breath, and presses: a log collapses at exactly that moment, and the whole fire goes up like a flock of birds." }, { say: "pippa", text: "\"Did you *see* that? You called it. You *called* it!\"" }, PHOTO("g3_fire_sparks", "The bonfire going up in sparks, the moment Rowan called it", { who: [] }), AFF("pippa", 1, "Called the shot")] },
      { text: "\"Put the camera down for a minute and sit.\"", steps: [{ say: "rowan", text: "\"Put the camera down for a minute and sit.\"" }, { say: "pippa", text: "\"...Okay.\" She does. Her hands don't know what to do; she puts them round her knees. \"This is nice. It's strange. It's nice.\"" }, AFF("pippa", 2, "Asked her to be in it instead of behind it")] }] },
    { when: D6, say: "pippa", text: "\"Last night! I've got the whole fire on film and none of it will come out, and I don't care.\" She is very pleased. \"Twelve frames of Victoria under her parasol with sparks going up past it. If even one of them works...\"" },
    { when: D6, choice: [
      { text: "\"Were you in any of them?\"", steps: [{ say: "rowan", text: "\"Were you in any of them?\"" }, { say: "pippa", text: "\"In the pictures? No. I'm never in the pictures.\" Brightly: \"That's the job!\" Then the question catches up with her. \"...Somebody else would have to take one.\"" }, LEARN("pippa_3"), AFF("pippa", 1, "Asked whether she was in them")] },
      { text: "\"One of them will work.\"", steps: [{ say: "rowan", text: "\"One of them will work.\"" }, { say: "pippa", text: "\"You can't know that.\" She hugs the camera. \"But it's a nice thing to say to a camera.\"" }] }] },
    { flag: "talk_pippa_bonfire_seen" },
    { time: 5 },
    { end: true },
    { label: "meet" },
    { say: "pippa", alias: AL.pippa, text: "\"Don't move — okay. Sorry. Got you.\" The camera comes down from one freckled eye. \"You're Vance. Pippa Lund. I'm the photographer; nobody asked me to be. It's film, so you'll see it in a week.\"" },
    LEARN("pippa_habit", "pippa_4"),
    PHOTO("g3_meet_pippa", "Rowan, the moment before he and Pippa spoke for the first time", { who: ["rowan"] }),
    MET("pippa", FULL.pippa),
    { jump: "main" },
    { label: "again" },
    { say: "pippa", text: "\"Twelve frames. One of them's going to be good. I can feel it in the camera.\"" },
    { time: 2 }
  ]
});

scene("talk_pippa_town", {
  steps: [
    VIEW,
    { when: F("talk_pippa_town_seen"), jump: "again" },
    { when: NM, text: (s) => MT("pippa")(s) ? "At the Night Market Pippa is photographing the lanterns from underneath, lying flat on the cobbles while people politely step over her." : "At the Night Market a freckled girl with a camera is photographing the lanterns from underneath, lying flat on the cobbles while people politely step over her." },
    { when: NEW("pippa"), jump: "meet" },
    { label: "main" },
    { when: NM, say: "pippa", text: "\"The Night Market! Two hundred lanterns and a brass band! I've done a whole roll of lanterns from below. People keep stepping over me. One of them gave me a coin.\"" },
    Object.assign({}, PHOTO("g3_market_lanterns", "The Night Market's lanterns from underneath, shot lying flat on the cobbles", { who: [] }), { when: NM }),
    { when: NM, say: "pippa", text: "\"Marit had her deck read and came out looking as if she'd seen something. Then she bought a lantern and was Marit again. I got the in-between.\" Quietly: \"I'm not showing anybody that one. Not even her.\"" },
    Object.assign({}, LEARN("marit_x_deck_reading"), { when: NM }),
    Object.assign({}, TELL("pippa", "marit_x_deck_reading"), { when: NM }),
    Object.assign({}, PHOTO("g3_market_marit", "Marit coming away from the deck reading at the Night Market, the moment before she was Marit again", { who: ["marit"], off: true }), { when: NM }),
    { when: AND(D6, BEF(18)), say: "pippa", text: "\"Port Mulligan! I've done the whole of Main Street and half the harbor. Tonight's the Night Market. Lanterns! I'm going to lie on the ground.\"" },
    { when: D7, say: "pippa", text: "\"The Night Market! I did a whole roll of lanterns lying flat on the cobbles. People stepped over me. One gave me a coin. I've got Marit, too, just after her reading. I'm not showing anybody that one.\"" },
    Object.assign({}, LEARN("marit_x_deck_reading"), { when: D7 }),
    Object.assign({}, PHOTO("g3_market_lanterns", "The Night Market's lanterns from underneath, shot lying flat on the cobbles", { who: [], off: true }), { when: D7 }),
    Object.assign({}, PHOTO("g3_market_marit", "Marit coming away from the deck reading at the Night Market, the moment before she was Marit again", { who: ["marit"], off: true }), { when: D7 }),
    { choice: [
      { text: "Lie down on the cobbles beside her and look up.", when: NM, steps: [{ text: "From underneath, the lanterns are a ceiling of paper moons. She doesn't take a picture for a while." }, { say: "pippa", text: "\"See? It's better from down here. Everything is.\"" }, AFF("pippa", 2, "Lay down on the cobbles with her")] },
      { text: "\"Who gave you the coin?\"", when: OR(NM, D7), steps: [{ say: "rowan", text: "\"Who gave you the coin?\"" }, { say: "pippa", text: "\"An old man with a dog. He said, 'For the arts.'\" She holds it up. \"I'm keeping it in the camera bag forever. It's my first commission.\"" }] },
      { text: "\"Save me a lantern.\"", when: AND(D6, BEF(18)), steps: [{ say: "rowan", text: "\"Save me a lantern.\"" }, { say: "pippa", text: "\"I'll save you a whole roll of them. You'll hate it. Lanterns all look the same in gray. That's what makes it hard.\"" }] }] },
    { flag: "talk_pippa_town_seen" },
    { time: 5 },
    { end: true },
    { label: "meet" },
    { say: "pippa", alias: AL.pippa, text: "\"Don't move — okay. Sorry. Got you.\" The camera comes down from one freckled eye. \"You're Vance. Pippa Lund. I'm the photographer; nobody asked me to be. It's film, so you'll see it in a week.\"" },
    LEARN("pippa_habit", "pippa_4"),
    PHOTO("g3_meet_pippa", "Rowan, the moment before he and Pippa spoke for the first time", { who: ["rowan"] }),
    MET("pippa", FULL.pippa),
    { jump: "main" },
    { label: "again" },
    { say: "pippa", text: "\"Roll eight. I'm going to run out of film before I run out of island.\"" },
    { time: 2 }
  ]
});

scene("talk_pippa_beach", {
  steps: [
    VIEW,
    { when: F("talk_pippa_beach_seen"), jump: "again" },
    { text: (s) => MT("pippa")(s) ? "Under a sun hat at the edge of the volleyball court Pippa sits on a towel with her camera in a plastic bag. At the towel table beside her, under an even bigger hat, Georgie is beating two upper-years at cards." : "Under a sun hat at the edge of the volleyball court a freckled girl in a yellow bow tie sits on a towel with her camera in a plastic bag. At the towel table beside her, under an even bigger hat, Georgie is beating two upper-years at cards." },
    { when: NEW("pippa"), jump: "meet" },
    { label: "main" },
    { say: "pippa", text: "\"Look at her! Two third-years, and she's said sorry eleven times.\" She glows. \"I'm not even taking pictures of it. I just want to watch.\"" },
    LEARN("georgie_habit", "pippa_2"),
    { say: "pippa", text: "\"Sunny's in the high chair. Marit's gone into the sea dramatically twice. Victoria's under her parasol with her shoes on, very content. Golden hour's at six. That's when it gets really good.\"" },
    LEARN("pippa_like_7"),
    { choice: [
      { text: "\"Go and sit with Georgie. I'll guard the camera.\"", steps: [{ say: "rowan", text: "\"Go and sit with Georgie. I'll guard the camera.\"" }, { say: "pippa", text: "\"You'd guard it?\" She considers you, the bag, you. \"...Okay. Ten minutes. Don't let a gull near it. They know.\"" }, { show: "georgie" }, { text: "She sits at Georgie's elbow and loses three hands in a row, delighted. When she comes back she checks the camera once, and then not again." }, AFF("pippa", 2, "Guarded her camera")] },
      { text: "\"What's so special about golden hour?\"", steps: [{ say: "rowan", text: "\"What's so special about golden hour?\"" }, { say: "pippa", text: "\"Everything goes warm and forgiving. Even Gideon looks relaxed at golden hour.\" A beat. \"Almost.\"" }, LEARN("pippa_like_7"), NOTE("pippa", "Thinks golden hour makes everybody look forgiving: \"Even Gideon looks relaxed at golden hour. Almost.\"")] }] },
    { flag: "talk_pippa_beach_seen" },
    { time: 5 },
    { end: true },
    { label: "meet" },
    { say: "pippa", alias: AL.pippa, text: "\"Don't move — okay. Sorry. Got you.\" The camera comes down from one freckled eye. \"You're Vance. Pippa Lund. I'm the photographer; nobody asked me to be. It's film, so you'll see it in a week.\"" },
    LEARN("pippa_habit", "pippa_4"),
    PHOTO("g3_meet_pippa", "Rowan, the moment before he and Pippa spoke for the first time", { who: ["rowan"] }),
    MET("pippa", FULL.pippa),
    { jump: "main" },
    { label: "again" },
    { say: "pippa", text: "\"Five rolls. The sun's getting lower. Don't go anywhere; you'll be in the light in an hour.\"" },
    { time: 2 }
  ]
});

scene("talk_pippa_week2", {
  steps: [
    VIEW,
    { when: F("talk_pippa_week2_seen"), jump: "again" },
    { when: NEW("pippa"), jump: "meet" },
    { label: "main" },
    { say: "pippa", text: "\"A whole week! The first rolls are ready to develop.\" She is practically vibrating. \"Except the darkroom's booked solid by second-years till Thursday. *Thursday!* I'll explode.\"" },
    { say: "pippa", text: "\"I've got the rolls in a shoebox under the bed, all labeled. Victoria labeled them, actually. In her handwriting they look very important.\"" },
    LEARN("pippa_x_thirteen_rolls", "pippa_x_rooms_with_victoria"),
    { when: D8, say: "pippa", text: "\"And tomorrow's The Top Deck's premiere, and Bex wants stills. Stills! Of the actual show!\"" },
    { when: (s) => s.day > 8, say: "pippa", text: "\"And I shot stills at The Top Deck's premiere. Bex said 'nice' about one of them. Just 'nice'. I've been floating ever since.\"" },
    LEARN("pippa_x_top_deck_stills"),
    { choice: [
      { text: "\"Can I see them, when they're developed?\"", steps: [{ say: "rowan", text: "\"Can I see them, when they're developed?\"" }, { say: "pippa", text: "\"You'll see them. You'll hate yourself in every one. That's how you know they're good.\" Quieter: \"...Yes. You can see them. You first, actually.\"" }, AFF("pippa", 2, "Asked to see her photographs")] },
      { text: "\"How many rolls was it?\"", steps: [{ say: "rowan", text: "\"How many rolls was it?\"" }, { say: "pippa", text: "\"Thirteen. One's still in the camera.\" She hugs it. \"I know. I'm going to be poor and very well documented.\"" }, LEARN("pippa_x_thirteen_rolls"), NOTE("pippa", "Shot thirteen rolls of film in her first week. They wait under her bed for the darkroom, labeled in Victoria's handwriting.")] }] },
    { flag: "talk_pippa_week2_seen" },
    { time: 5 },
    { end: true },
    { label: "meet" },
    { say: "pippa", alias: AL.pippa, text: "\"Don't move — okay. Sorry. Got you.\" The camera comes down from one freckled eye. \"You're Vance. Pippa Lund. I'm the photographer; nobody asked me to be. It's film, so you'll see it in a week.\"" },
    LEARN("pippa_habit", "pippa_4"),
    PHOTO("g3_meet_pippa", "Rowan, the moment before he and Pippa spoke for the first time", { who: ["rowan"] }),
    MET("pippa", FULL.pippa),
    { jump: "main" },
    { label: "again" },
    { say: "pippa", text: "\"Thursday! Darkroom! Don't let me forget. As if.\"" },
    { time: 2 }
  ]
});

scene("talk_pippa_tod", {
  steps: [
    VIEW,
    { when: F("talk_pippa_tod_seen"), jump: "again" },
    { when: NEW("pippa"), jump: "meet" },
    { label: "main" },
    { say: "pippa", text: "\"Last night.\" She is already pink. \"Can we — I'm going to talk about it once and then never again, like a normal person.\"" },
    { when: F("tod_pippa_photo"), say: "pippa", text: "\"You took one of me. With my camera. By the fire.\" Quietly: \"It's on the roll. I keep putting my hand on the camera to check it's still in there. It's still in there.\"" },
    Object.assign({}, LEARN("pippa_like_2"), { when: F("tod_pippa_photo") }),
    { when: F("tod_kissed_pippa"), say: "pippa", text: "\"And the dare. The —\" She covers her face with both hands. \"That happened. I was there. I've decided I was there.\"" },
    Object.assign({}, LEARN("pippa_x_tod_kiss"), { when: F("tod_kissed_pippa") }),
    { when: AND(F("tod_named_pippa"), NF("tod_kissed_pippa")), say: "pippa", text: "\"And you said — when Fiona asked who — you said —\" Into her hands: \"I've been completely normal about it all day. Ask anybody. Don't ask anybody.\"" },
    Object.assign({}, LEARN("pippa_x_named_at_tod"), { when: AND(F("tod_named_pippa"), NF("tod_kissed_pippa")) }),
    { when: F("tod_pippa_golden_hour"), say: "pippa", text: "\"And golden hour. Six o'clock. You said yes. I've cleaned the lens three times.\"" },
    Object.assign({}, LEARN("pippa_x_golden_hour_date", "pippa_like_7"), { when: F("tod_pippa_golden_hour") }),
    { when: F("tod_fiona_secret"), say: "pippa", text: "\"And Fiona's candle.\" The brightness goes, gently. \"I didn't take a picture of her afterward. She asked me not to, with her face. Some things you don't put on film.\"" },
    Object.assign({}, LEARN("pippa_x_not_on_film"), { when: F("tod_fiona_secret") }),
    { when: NOT(OR(F("tod_pippa_photo"), F("tod_kissed_pippa"), F("tod_named_pippa"), F("tod_pippa_golden_hour"))), say: "pippa", text: "\"Fiona made me put the camera in a velvet box all night. I kept seeing perfect pictures and having to just... look at them. It was awful. It was lovely.\"" },
    { choice: [
      { text: "\"Last night was good.\"", steps: [{ say: "rowan", text: "\"Last night was good.\"" }, { say: "pippa", text: "\"It was, wasn't it?\" She bumps your shoulder, a fraction harder than she needs to. \"Okay. Done. Normal now.\"" }, AFF("pippa", 1, "Said it was a good night")] },
      { text: "\"You don't have to be normal about it.\"", steps: [{ say: "rowan", text: "\"You don't have to be normal about it.\"" }, { say: "pippa", text: "\"...Oh.\" She lowers her hands. \"Okay. Then I'm going to be a bit abnormal about it for about a week, and you'll have to put up with it.\"" }, AFF("pippa", 2, "Let her not be normal about it")] }] },
    { flag: "talk_pippa_tod_seen" },
    { time: 5 },
    { end: true },
    { label: "meet" },
    { say: "pippa", alias: AL.pippa, text: "\"Don't move — okay. Sorry. Got you.\" The camera comes down from one freckled eye. \"You're Vance. Pippa Lund. I'm the photographer; nobody asked me to be. It's film, so you'll see it in a week.\"" },
    LEARN("pippa_habit", "pippa_4"),
    PHOTO("g3_meet_pippa", "Rowan, the moment before he and Pippa spoke for the first time", { who: ["rowan"] }),
    MET("pippa", FULL.pippa),
    { jump: "main" },
    { label: "again" },
    { say: "pippa", text: "\"Completely normal. Fully normal. Don't look at me like that, I'll take your picture.\"" },
    { time: 2 }
  ]
});

scene("talk_victoria_post_placement", {
  steps: [
    VIEW,
    { when: F("talk_victoria_post_placement_seen"), jump: "again" },
    { text: (s) => MT("victoria")(s) ? "On the bench in the shade at the edge of the Quad Victoria sits very straight under her parasol, her card squared to her knee." : "On the bench in the shade at the edge of the Quad a girl in ribbons and ruffles sits very straight under her parasol, her card squared to her knee." },
    { when: NEW("victoria"), jump: "meet" },
    { label: "main" },
    { say: "victoria", text: "\"Rowan. The card says BENCH again, if you like. I liked.\"" },
    LEARN("victoria_5", "victoria_2"),
    { say: "victoria", text: "\"I have had three duels. I lost to Pippa, who apologized, and to Mr. Abernathy, who narrated. I won against Miss Lafayette.\" A considered pause. \"She said I described her Heroes beautifully. I had only said what they were.\"" },
    LEARN("victoria_x_placement", "pippa_x_placement", "cas_x_placement", "eloise_x_placement"),
    { when: F("pl_watch2a"), say: "victoria", text: "\"You were in the dome when I played Mr. Abernathy. You did not stare. I noticed, and I appreciated it.\"" },
    { when: RW, say: "victoria", text: (s) => ("\"" + P(s).words.charAt(0).toUpperCase() + P(s).words.slice(1) + ", I am told. You look as people look after a card has been written out correctly.\"") },
    { when: RL, say: "victoria", text: (s) => ("\"" + P(s).words.charAt(0).toUpperCase() + P(s).words.slice(1) + ", I am told. It did not sit properly. I shall not ask. If you sit, I shall not ask more quietly.\"") },
    TELL("victoria", "rowan_x_placement_record"),
    { choice: [
      { text: "\"Did you enjoy any of it?\"", steps: [{ say: "rowan", text: "\"Did you enjoy any of it?\"" }, { say: "victoria", text: "\"Yes. Miss Lafayette's Heroes have very kind faces. Her water card is the blue of a vein at the wrist. I told her so, and she wrote it on her hand.\"" }, LEARN("victoria_like_3", "victoria_x_remembers_colors", "eloise_x_writes_on_hand"), AFF("victoria", 1, "Asked whether she had enjoyed it"), NOTE("victoria", "Won one placement, against Eloise, whose Heroes she \"described beautifully\"; she had only said what they were.")] },
      { text: "Sit on the left side of the bench and say nothing.", steps: [{ text: "You sit. She does not look at you; she looks at the fountain, which is changing its mind at the top. After a while:" }, { say: "victoria", text: "\"That was correct.\"" }, LEARN("victoria_like_4"), AFF("victoria", 2, "Sat with her without talking")] }] },
    { flag: "talk_victoria_post_placement_seen" },
    { time: 5 },
    { end: true },
    { label: "meet" },
    { say: "victoria", alias: AL.victoria, text: "\"You are Rowan Vance. Your name was read out on the Quad.\" Pale-gold ringlets, a parasol, eyes that rest on the fountain rather than on you. \"I am Victoria Capulet. Mine was read out as well, so we are even.\"" },
    LEARN("victoria_x_looks_beside"),
    MET("victoria", FULL.victoria),
    { jump: "main" },
    { label: "again" },
    { say: "victoria", text: "\"It is still the bench. The card was right twice today.\"" },
    { time: 2 }
  ]
});

scene("talk_victoria_evening1", {
  steps: [
    VIEW,
    { when: F("talk_victoria_evening1_seen"), jump: "again" },
    { text: (s) => MT("victoria")(s) ? "On the steps of Rare Hall Victoria sits beside Pippa with her parasol furled across her knees, watching the card for tomorrow being written as if it were a letter from far away." : "On the steps of Rare Hall a girl in ribbons and ruffles sits beside Pippa with her parasol furled across her knees, watching the card for tomorrow being written as if it were a letter from far away." },
    { when: NEW("victoria"), jump: "meet" },
    { label: "main" },
    { say: "victoria", text: "\"Pippa is writing tomorrow. I am waiting for it.\" Her eyes rest on the card, not on you. \"Seven: breakfast. Seven forty-five: the board. Nine: Orientation. I asked for the end of a row.\"" },
    LEARN("victoria_5", "victoria_x_chose_end_of_row"),
    { say: "victoria", text: "\"It is the first thing on any card that I have chosen. I should like it to be honored, and I believe it will be.\"" },
    LEARN("victoria_want"),
    { choice: [
      { text: "\"The end of a row is a good choice.\"", steps: [{ say: "rowan", text: "\"The end of a row is a good choice.\"" }, { say: "victoria", text: "\"Thank you. It is near a door, and nobody need climb over me.\" She considers. \"The light from the aisle will also fall on one side only. I have chosen well.\"" }, LEARN("victoria_x_chose_end_of_row"), AFF("victoria", 1, "Approved of her choice"), NOTE("victoria", "Chose something for her own card for the first time: \"the end of a row\" at Orientation.")] },
      { text: "\"What would you put on it, if you could have anything?\"", steps: [{ say: "rowan", text: "\"What would you put on it, if you could have anything?\"" }, { text: "A very long silence, in which she is plainly thinking and not ignoring you." }, { say: "victoria", text: "\"Fountain. Four o'clock. Alone, but with somebody arriving at a quarter past.\" She looks at you directly, briefly. \"That is a strange answer. It is the true one.\"" }, LEARN("victoria_x_fountain_four"), AFF("victoria", 2, "Asked what she would like")] }] },
    { flag: "talk_victoria_evening1_seen" },
    { time: 5 },
    { end: true },
    { label: "meet" },
    { say: "victoria", alias: AL.victoria, text: "\"You are Rowan Vance. Your name was read out on the Quad.\" Pale-gold ringlets, a parasol, eyes that rest on the fountain rather than on you. \"I am Victoria Capulet. Mine was read out as well, so we are even.\"" },
    LEARN("victoria_x_looks_beside"),
    MET("victoria", FULL.victoria),
    { jump: "main" },
    { label: "again" },
    { say: "victoria", text: "\"The card is finished. Pippa has written 'P. writes tomorrow's tonight' at the bottom again. That is the best line on it.\"" },
    { time: 2 }
  ]
});

scene("talk_victoria_day2", {
  steps: [
    VIEW,
    { when: F("talk_victoria_day2_seen"), jump: "again" },
    { when: NEW("victoria"), jump: "meet" },
    { label: "main" },
    { when: AFT(9), say: "victoria", text: "\"Orientation lasted three hours. I sat at the end of a row. Nobody climbed over me.\" This, with deep satisfaction. \"Pippa moved four hundred times. I counted forty and then decided to stop.\"" },
    Object.assign({}, LEARN("victoria_x_chose_end_of_row"), { when: AFT(9) }),
    { say: "victoria", text: "\"The board this morning was very loud. It sounds like a great many cards shuffled by somebody who does not care for them.\" A pause. \"Ophelia stood behind me while it clattered. She did not touch my shoulder. She very nearly did.\"" },
    LEARN("victoria_8", "victoria_9"),
    { choice: [
      { text: "\"Your sister looks out for you.\"", steps: [{ say: "rowan", text: "\"Your sister looks out for you.\"" }, { say: "victoria", text: "\"Yes. Always somewhere near, and never fussing.\" A careful sentence: \"I followed her here. I should like, one day, to be the one who is somewhere near.\"" }, LEARN("victoria_x_followed_ophelia", "victoria_8"), AFF("victoria", 1, "Asked about her sister"), NOTE("victoria", "Followed her sister Ophelia to the Academy. Would like, one day, \"to be the one who is somewhere near\".")] },
      { text: "\"What did you think of the Charter?\"", steps: [{ say: "rowan", text: "\"What did you think of the Charter?\"" }, { say: "victoria", text: "\"It is well made. Nine articles, and none of them hurried.\" She considers. \"Miss Al-Sayed says the seventh has two exceptions. A beautiful thing with two flaws is the best kind.\"" }, AFF("victoria", 1, "Asked her opinion")] }] },
    { flag: "talk_victoria_day2_seen" },
    { time: 5 },
    { end: true },
    { label: "meet" },
    { say: "victoria", alias: AL.victoria, text: "\"You are Rowan Vance. Your name was read out on the Quad.\" Pale-gold ringlets, a parasol, eyes that rest on the fountain rather than on you. \"I am Victoria Capulet. Mine was read out as well, so we are even.\"" },
    LEARN("victoria_x_looks_beside"),
    MET("victoria", FULL.victoria),
    { jump: "main" },
    { label: "again" },
    { say: "victoria", text: "\"Good day. The card says LUNCH at half past twelve. It is twenty past. I am early, which a lady is permitted to be.\"" },
    { time: 2 }
  ]
});

scene("talk_victoria_classes", {
  steps: [
    VIEW,
    { when: F("talk_victoria_classes_seen"), jump: "again" },
    { when: NEW("victoria"), jump: "meet" },
    { label: "main" },
    { when: D3, say: "victoria", text: "\"Voice and Stage Presence. Ms. Laurent asked each of us to stand on the stage for sixty seconds in silence while the class watched.\" She seems puzzled that this was meant to be difficult. \"I stood. It was the most restful minute of the day.\"" },
    Object.assign({}, LEARN("victoria_x_silent_minute"), { when: D3 }),
    { when: D3, say: "victoria", text: "\"Mr. Abernathy lasted forty-one seconds and then described the curtains. They were very good curtains. He was right about them.\"" },
    Object.assign({}, LEARN("cas_x_stage_minute"), { when: D3 }),
    Object.assign({}, TELL("victoria", "cas_x_stage_minute"), { when: D3 }),
    { when: D5, say: "victoria", text: "\"Casting One. Ms. Laurent says that my commentary is 'a different program', and has forbidden anybody to laugh at it.\" A pause. \"Nobody had laughed. But I liked being protected in advance.\"" },
    { when: D5, say: "victoria", text: "\"I commentated a practice duel. I described the Heroes' faces and the color of each sky, and Mr. Abernathy did everything else. He translated me, he said. He did it very kindly.\"" },
    Object.assign({}, LEARN("victoria_3", "cas_x_kind_to_victoria"), { when: D5 }),
    { choice: [
      { text: "\"Describe a card for me. Any card.\"", steps: [{ say: "rowan", text: "\"Describe a card for me. Any card.\"" }, { say: "victoria", text: "\"Your storm card.\" At once. \"It has a very good sky. The lightning is the wrong blue, but the clouds were painted by somebody who had looked at clouds.\" She folds her hands. \"You may tell the artist, if you meet them.\"" }, LEARN("victoria_7"), AFF("victoria", 1, "Asked her to describe a card")] },
      { text: "\"'A different program' sounds like a compliment.\"", steps: [{ say: "rowan", text: "\"'A different program' sounds like a compliment.\"" }, { say: "victoria", text: "\"I have decided that it is one. Ophelia says I may decide such things.\"" }, AFF("victoria", 1, "Called it a compliment")] }] },
    { flag: "talk_victoria_classes_seen" },
    { time: 5 },
    { end: true },
    { label: "meet" },
    { say: "victoria", alias: AL.victoria, text: "\"You are Rowan Vance. Your name was read out on the Quad.\" Pale-gold ringlets, a parasol, eyes that rest on the fountain rather than on you. \"I am Victoria Capulet. Mine was read out as well, so we are even.\"" },
    LEARN("victoria_x_looks_beside"),
    MET("victoria", FULL.victoria),
    { jump: "main" },
    { label: "again" },
    { say: "victoria", text: "\"Sixty seconds. I could have done sixty minutes. I did not say so; it would have been unkind to Mr. Abernathy.\"" },
    { time: 2 }
  ]
});

scene("talk_victoria_club_fair", {
  steps: [
    VIEW,
    { when: F("talk_victoria_club_fair_seen"), jump: "again" },
    { when: FAIR, text: (s) => MT("victoria")(s) ? "On her bench at the edge of the Quad Victoria sits under her parasol as far from the Club Fair as the Quad allows, watching it as one watches weather out at sea." : "On her bench at the edge of the Quad a girl in ribbons and ruffles sits under her parasol as far from the Club Fair as the Quad allows, watching it as one watches weather out at sea." },
    { when: NEW("victoria"), jump: "meet" },
    { label: "main" },
    { when: FAIR, say: "victoria", text: "\"A great many people are shouting about clubs. Pippa wrote CLUB FAIR, 2:30 — OPTIONAL on my card. I have opted to observe.\"" },
    { when: NOT(FAIR), say: "victoria", text: "\"There was a Club Fair. I observed it from this bench. Pippa had written OPTIONAL on my card, and I opted.\"" },
    LEARN("victoria_5", "victoria_dislike_3"),
    { say: "victoria", text: "\"The theater club's banner was very good. The letters lean, as people lean when they are hurrying toward something they want. Miss Lafayette painted it. Miss Solberg stood on a trunk below it, which was less good, but more like her.\"" },
    LEARN("eloise_x_theater_banner", "marit_x_theater_recruiter"),
    TELL("victoria", "eloise_x_theater_banner", "marit_x_theater_recruiter"),
    { choice: [
      { text: "\"Is there a club you'd want, if it were quiet?\"", steps: [{ say: "rowan", text: "\"Is there a club you'd want, if it were quiet?\"" }, { say: "victoria", text: "\"A club for sitting by the fountain at four.\" She considers it. \"It would have very few members and no meetings. I should like to be its president.\"" }, LEARN("victoria_x_fountain_club"), AFF("victoria", 1, "Asked what she would want"), NOTE("victoria", "Would found \"a club for sitting by the fountain at four\", with very few members and no meetings.")] },
      { text: "\"Can I fetch you a leaflet from anywhere?\"", steps: [{ say: "rowan", text: "\"Can I fetch you a leaflet from anywhere?\"" }, { say: "victoria", text: "\"No, thank you. But it was a kind question, and you asked it instead of doing it.\"" }, AFF("victoria", 1, "Asked instead of doing")] }] },
    { flag: "talk_victoria_club_fair_seen" },
    { time: 5 },
    { end: true },
    { label: "meet" },
    { say: "victoria", alias: AL.victoria, text: "\"You are Rowan Vance. Your name was read out on the Quad.\" Pale-gold ringlets, a parasol, eyes that rest on the fountain rather than on you. \"I am Victoria Capulet. Mine was read out as well, so we are even.\"" },
    LEARN("victoria_x_looks_beside"),
    MET("victoria", FULL.victoria),
    { jump: "main" },
    { label: "again" },
    { say: "victoria", text: "\"Still observing. It is very loud weather today.\"" },
    { time: 2 }
  ]
});

scene("talk_victoria_bonfire", {
  steps: [
    VIEW,
    { when: F("talk_victoria_bonfire_seen"), jump: "again" },
    { when: D5, text: (s) => MT("victoria")(s) ? "On a log at the edge of the fire Victoria sits perfectly straight with her parasol open against the sparks. Two logs behind her, an older girl with chopped blond hair is pretending to be there by coincidence." : "On a log at the edge of the fire a girl in ribbons and ruffles sits perfectly straight with her parasol open against the sparks. Two logs behind her, an older girl with chopped blond hair is pretending to be there by coincidence." },
    Object.assign({}, LEARN("victoria_8"), { when: D5 }),
    { when: NEW("victoria"), jump: "meet" },
    { label: "main" },
    { when: D5, say: "victoria", text: "\"Pippa wrote BONFIRE, 7 — STAY AS LONG AS YOU LIKE. I asked what 'as long as I like' meant. She said I would know.\" A pause. \"I do not know yet. I am finding out.\"" },
    Object.assign({}, LEARN("victoria_5"), { when: D5 }),
    { when: D5, say: "victoria", text: "\"The fire is a beautiful color at the center: the blue of the ribbon I wore last Tuesday. Miss Lafayette agrees. She is painting it with her fingers.\"" },
    Object.assign({}, LEARN("victoria_6", "eloise_x_bonfire_paintings"), { when: D5 }),
    { when: D5, choice: [
      { text: "\"Is the noise all right?\"", steps: [{ say: "rowan", text: "\"Is the noise all right?\"" }, { say: "victoria", text: "\"No. But the fire is worth it.\" She tilts the parasol a fraction. \"Thank you for asking before the noise became worse, and not after.\"" }, LEARN("victoria_dislike_3"), AFF("victoria", 1, "Asked about the noise")] },
      { text: "\"Your sister's two logs back.\"", steps: [{ say: "rowan", text: "\"Your sister's two logs back.\"" }, { say: "victoria", text: "\"Yes. She is being somewhere near.\" She does not turn round. \"She believes I have not seen her. I have let her believe it for eleven years. It is a gift.\"" }, LEARN("victoria_x_lets_ophelia_believe", "victoria_8"), AFF("victoria", 1, "Noticed her sister"), NOTE("victoria", "Lets her sister Ophelia believe she has not seen her \"being somewhere near\": \"It is a gift.\"")] }] },
    { when: D6, say: "victoria", text: "\"I stayed at the bonfire for one hour and fifty minutes. That was as long as I liked.\" She reports it as if it were the discovery of a small country. \"I did not know it would be a number.\"" },
    Object.assign({}, LEARN("victoria_x_as_long_as_liked"), { when: D6 }),
    { when: D6, choice: [
      { text: "\"One hour fifty is a good number.\"", steps: [{ say: "rowan", text: "\"One hour fifty is a good number.\"" }, { say: "victoria", text: "\"I thought so too. I have asked Pippa to write it down, so that I shall know next time.\"" }, AFF("victoria", 1, "Liked her number")] },
      { text: "Say nothing, and let her keep it.", steps: [] }] },
    { flag: "talk_victoria_bonfire_seen" },
    { time: 5 },
    { end: true },
    { label: "meet" },
    { say: "victoria", alias: AL.victoria, text: "\"You are Rowan Vance. Your name was read out on the Quad.\" Pale-gold ringlets, a parasol, eyes that rest on the fountain rather than on you. \"I am Victoria Capulet. Mine was read out as well, so we are even.\"" },
    LEARN("victoria_x_looks_beside"),
    MET("victoria", FULL.victoria),
    { jump: "main" },
    { label: "again" },
    { say: "victoria", text: "\"The sparks went up past the parasol. They did not touch it. I found that very courteous of them.\"" },
    { time: 2 }
  ]
});

scene("talk_victoria_town", {
  steps: [
    VIEW,
    { when: F("talk_victoria_town_seen"), jump: "again" },
    { when: NEW("victoria"), jump: "meet" },
    { label: "main" },
    { when: D6, say: "victoria", text: "\"Maison Topdeck has a cloth the color of a pigeon's neck when it turns. Madame has measured me for a coat in it. It will take eleven weeks.\" With satisfaction: \"I asked for it to take a long time.\"" },
    Object.assign({}, LEARN("victoria_x_pigeon_coat"), { when: D6 }),
    { when: D6, say: "victoria", text: "\"Pippa has gone to lie on the ground under the lanterns at the Night Market. I shall not go. Too many people, and the lanterns would be too many colors at once.\"" },
    Object.assign({}, LEARN("victoria_dislike_3"), { when: D6 }),
    { when: D7, say: "victoria", text: "\"Today is Sunday. Tea with Miss Montclair at four. She is a lady, and speaks to me as one.\" A pause. \"I am looking forward to it in a way I can feel in my hands.\"" },
    Object.assign({}, LEARN("victoria_x_tea_jessica"), { when: D7 }),
    { choice: [
      { text: "\"Pigeon's neck. That's a good color.\"", steps: [{ say: "rowan", text: "\"Pigeon's neck. That's a good color.\"" }, { say: "victoria", text: "\"It is two colors that have agreed to take turns. Like a well-run household.\"" }, LEARN("victoria_x_pigeon_coat"), AFF("victoria", 1, "Liked the color"), NOTE("victoria", "Is being measured for a coat in a cloth \"the color of a pigeon's neck when it turns\", and asked for it to take a long time.")] },
      { text: "\"Ask Pippa to put one lantern on your card. Just one, from far away.\"", when: D6, steps: [{ say: "rowan", text: "\"Ask Pippa to put one lantern on your card. Just one, from far away.\"" }, { say: "victoria", text: "\"One lantern. From far away.\" She nods slowly. \"That would be a different thing from the Night Market. I might like that.\"" }, AFF("victoria", 2, "Thought of something she could choose")] }] },
    { flag: "talk_victoria_town_seen" },
    { time: 5 },
    { end: true },
    { label: "meet" },
    { say: "victoria", alias: AL.victoria, text: "\"You are Rowan Vance. Your name was read out on the Quad.\" Pale-gold ringlets, a parasol, eyes that rest on the fountain rather than on you. \"I am Victoria Capulet. Mine was read out as well, so we are even.\"" },
    LEARN("victoria_x_looks_beside"),
    MET("victoria", FULL.victoria),
    { jump: "main" },
    { label: "again" },
    { say: "victoria", text: "\"Eleven weeks. I have counted them. Pippa has drawn a very small coat at the end of the last one.\"" },
    { time: 2 }
  ]
});

scene("talk_victoria_beach", {
  steps: [
    VIEW,
    { when: F("talk_victoria_beach_seen"), jump: "again" },
    { text: (s) => MT("victoria")(s) ? "Victoria sits under her parasol on a folding chair at Driftwood Cove, fully dressed, shoes on, ankles crossed, entirely content." : "A girl in ribbons and ruffles sits under her parasol on a folding chair at Driftwood Cove, fully dressed, shoes on, ankles crossed, entirely content." },
    { when: NEW("victoria"), jump: "meet" },
    { label: "main" },
    { say: "victoria", text: "\"The card says BEACH, 1 — SHOES OPTIONAL. I have kept them on. It is my option.\" A long pause. \"The sea is the color of the inside of a mussel shell. Nobody has painted it correctly yet. Miss Lafayette is trying.\"" },
    LEARN("victoria_5"),
    { say: "victoria", text: "\"Miss Aldane has blown her whistle forty times. Each one makes me blink. But she is keeping everybody alive, so I have decided to forgive the whistle.\"" },
    { choice: [
      { text: "Offer her your arm. \"Walk down to the water? Shoes on.\"", steps: [{ say: "victoria", text: "\"Shoes on.\" She considers the sand, the distance, the offered arm. Then she takes it." }, LEARN("victoria_like_5"), { text: "You walk her to the edge of the wet sand and stop exactly there. She watches the water come up to an inch from her shoes, and go away again." }, { say: "victoria", text: "\"It came as far as it was allowed. I like it very much.\"" }, AFF("victoria", 2, "Offered his arm and walked her to the water")] },
      { text: "\"Are you enjoying it?\"", steps: [{ say: "rowan", text: "\"Are you enjoying it?\"" }, { say: "victoria", text: "\"Yes. I did not expect to. I have written 'enjoyed: beach' on the back of the card, in my own hand. It is the first thing I have written on one.\"" }, LEARN("victoria_x_writes_on_card"), AFF("victoria", 1, "Asked whether she was enjoying it"), NOTE("victoria", "Wrote \"enjoyed: beach\" on the back of Pippa's card in her own hand, the first thing she has written on one.")] }] },
    { flag: "talk_victoria_beach_seen" },
    { time: 5 },
    { end: true },
    { label: "meet" },
    { say: "victoria", alias: AL.victoria, text: "\"You are Rowan Vance. Your name was read out on the Quad.\" Pale-gold ringlets, a parasol, eyes that rest on the fountain rather than on you. \"I am Victoria Capulet. Mine was read out as well, so we are even.\"" },
    LEARN("victoria_x_looks_beside"),
    MET("victoria", FULL.victoria),
    { jump: "main" },
    { label: "again" },
    { say: "victoria", text: "\"The sea is still the inside of a mussel shell. It has not changed its mind. I respect that.\"" },
    { time: 2 }
  ]
});

scene("talk_victoria_week2", {
  steps: [
    VIEW,
    { when: F("talk_victoria_week2_seen"), jump: "again" },
    { when: NEW("victoria"), jump: "meet" },
    { label: "main" },
    { say: "victoria", text: "\"The printed sheet has my name in a very small font. I went down two places and up five. Pippa says that is progress. I say it is arithmetic.\"" },
    { say: "victoria", text: "\"Ms. Laurent let me commentate a real practice game with Mr. Abernathy. I said the Hero's cloak was the color of wet slate. Somebody at the back wrote it down.\" A pause. \"I did not know that people wrote down what I said.\"" },
    LEARN("victoria_3"),
    { choice: [
      { text: "\"People should write down what you say.\"", steps: [{ say: "rowan", text: "\"People should write down what you say.\"" }, { say: "victoria", text: "\"Should they?\" She considers it with total seriousness. \"Then I shall try to say things that are worth the ink.\"" }, AFF("victoria", 1, "Took her words seriously")] },
      { text: "\"Is the card still every night?\"", steps: [{ say: "rowan", text: "\"Is the card still every night?\"" }, { say: "victoria", text: "\"Every night. P. writes tomorrow's tonight.\" A pause. \"Last night I wrote one line on it myself: 'Fountain, four o'clock.' Pippa did not cross it out.\"" }, LEARN("victoria_x_writes_on_card", "victoria_5"), AFF("victoria", 1, "Asked about the card"), NOTE("victoria", "Has begun adding lines of her own to Pippa's card: \"Fountain, four o'clock.\"")] }] },
    { flag: "talk_victoria_week2_seen" },
    { time: 5 },
    { end: true },
    { label: "meet" },
    { say: "victoria", alias: AL.victoria, text: "\"You are Rowan Vance. Your name was read out on the Quad.\" Pale-gold ringlets, a parasol, eyes that rest on the fountain rather than on you. \"I am Victoria Capulet. Mine was read out as well, so we are even.\"" },
    LEARN("victoria_x_looks_beside"),
    MET("victoria", FULL.victoria),
    { jump: "main" },
    { label: "again" },
    { say: "victoria", text: "\"Good day. Fountain, four o'clock. It is on the card, and in my hand.\"" },
    { time: 2 }
  ]
});


// ───────── Plätze (STORY.talkAt) ─────────
// Jede Figur steht zu einer Zeit nur an EINEM Ort: Ein Platz hier gilt nur, solange dieselbe Figur nicht anderswo als Figur einer
// Geschichtsszene steht (Stränge 41–44, Placement-Nachmittag usw.; ambient- und talk-Plätze zählen nicht), sie Rowan nicht folgt
// und, am Truth-or-Dare-Abend ab 21:30, nicht am Feuer sitzt. Ereignis-Plätze (EV) haben Vorrang vor den Lückenfüllern (FILL)
// derselben Figur. Ab Tag 2 weicht der Tagesplan aus 91-ambient.js automatisch, solange hier ein Platz gilt.
let OTH = null;
const others = (id) => { if (!OTH) { OTH = {}; for (const l of Object.values(L)) for (const o of l.objects || [])
  if (o.sprite && !o._amb && !/^talk_/.test(String(o.id || ""))) (OTH[o.sprite] = OTH[o.sprite] || []).push(o); } return OTH[id] || []; };
const shown = (o, s) => { try { return typeof o.when === "function" ? !!o.when(s) : (typeof cmpCond === "function" && o.when != null ? !!cmpCond(s, o.when) : false); } catch (e) { return false; } };
const todLate = (s) => !!(STORY.days && STORY.days.todTonight && STORY.days.todTonight(s)) && (s.minutes >= 1290 || s.minutes < 330);
const FREE = (id) => (s) => !others(id).some(o => shown(o, s)) && !(s.flags || {})["follow_" + id] && !todLate(s);
const at = H.at, hours = H.hours, both = H.both;
const EVW = {};   // Ereignis-Bedingungen je Figur (für den Vorrang vor den Lückenfüllern)
const PUT = (id, lid, spot, when, tag) => STORY.talkAt.push({ id, lid, spot, tag: "g3_" + tag, when: both(when, FREE(id)) });
const EV = (id, lid, spot, when, tag) => { (EVW[id] = EVW[id] || []).push(when); PUT(id, lid, spot, when, tag); };
const FILL = (id, lid, spot, when, tag) => PUT(id, lid, spot, (s) => when(s) && !(EVW[id] || []).some(w => w(s)), tag);
const WEEKDAY = (s) => s.day >= 2 && ((s.day - 1) % 7) <= 4;

// Tag 1 nach den Placements (bis 18:00): die Rare Hall kommt aus Dome 2 und verteilt sich
const PP = at("post_placement");
EV("eberhart", "gym", ["campus_sw", 46, 17], PP, "pp");                       // vor der (noch verschlossenen) Turnhalle, mischt
EV("mikoto", "main_gate", ["gate", 21, 18], PP, "pp");                         // auf den Stufen der Rare Hall, mit der Möwe
EV("marit", "main_gate", ["gate", 36, 9], PP, "pp");                           // unter dem Torbogen (Echo)
EV("noor", "rare_lobby", ["gate__0", 12, 13], both(PP, hours(0, 17.5)), "pp"); // unter den zwölf Hausregeln in der Lobby
EV("noor", "main_gate", ["gate", 15, 19], both(PP, hours(17.5, 18)), "pp2");   // die Lobby schließt um 17:30: vor der Tür
EV("teobalt", "commons_beach", ["commons", 27, 26], PP, "pp");                 // hinter der Bungalow-Reihe, Dächerliste
EV("sunny", "commons_shore", ["commons", 37, 42], PP, "pp");                   // in der Bucht hinter der Reihe
EV("rafa", "commons_kitchen", ["commons__0", 10, 6], PP, "pp");                // in Mamas Küche, Paprika
EV("cas", "ferry_dock", ["gate", 33, 36], PP, "pp");                           // am Anleger der Academy, die Fähre legt ab
EV("eloise", "tide_pools", ["tide", 27, 31], PP, "pp");                        // weit draußen bei den Gezeitentümpeln
EV("junho", "quad", ["campus_core", 27, 26], PP, "pp");                        // unter dem Ladder Board, Register
EV("pippa", "great_arena", ["campus_west", 24, 41], PP, "pp");                 // unterhalb der Arena, wartet auf Georgie (außerhalb des Dome-Vorplatzes)
EV("victoria", "quad", ["campus_core", 33, 35], PP, "pp");                     // ihre Bank im Schatten
// Tag 1 abends (die Commons essen bei Mama; die Rare Hall hat ihren eigenen Speisesaal und ist danach draußen)
const E1 = both(at("evening1"), hours(18, 23));
EV("eberhart", "main_gate", ["gate", 37, 11], E1, "e1");                       // prüft das Tor
EV("mikoto", "main_gate", ["gate", 22, 18], E1, "e1");                         // wartet auf den Stufen, bis bei Eberhart das Licht aus ist
EV("pippa", "main_gate", ["gate", 16, 19], E1, "e1");                          // schreibt Victorias Karte für morgen
EV("victoria", "main_gate", ["gate", 14, 19], E1, "e1");
EV("marit", "commons_shore", ["commons", 51, 35], E1, "e1");                   // Sonnenuntergang am Commons-Strand
EV("cas", "lighthouse", ["lighthouse", 38, 27], E1, "e1");                     // das Leuchtfeuer geht an
EV("rafa", "commons_kitchen", ["commons__0", 12, 7], E1, "e1");                // nach dem Essen beim Abtrocknen
EV("teobalt", "quad", ["campus_core", 24, 32], E1, "e1");                      // schreitet den Quad ab
EV("junho", "quad", ["campus_core", 26, 26], E1, "e1");                        // testet sein Register im schlechten Licht
EV("noor", "quad", ["campus_core", 34, 33], E1, "e1");                         // am Brunnen, liest
EV("eloise", "commons_shore", ["commons", 20, 37], E1, "e1");                  // malt den Sonnenuntergang
EV("sunny", "commons_shore", ["commons", 34, 40], both(E1, hours(18, 19)), "e1"); // sechs Uhr: ihre Bahnen in der Bucht
// Tag 2, 07:30–08:55: das Board klappert die First-Years hoch (Orientation um 9)
const BRD = both(at("day2"), hours(7.5, 8.92));
EV("junho", "quad", ["campus_core", 27, 26], BRD, "brd");
EV("teobalt", "quad", ["campus_core", 29, 27], BRD, "brd");
EV("eberhart", "quad", ["campus_core", 25, 27], BRD, "brd");
EV("marit", "quad", ["campus_core", 31, 27], BRD, "brd");
EV("mikoto", "quad", ["campus_core", 33, 26], BRD, "brd");
// Tag 3, 14:30–17:00: Club Fair, Stände um den Brunnen
const CF = both(at("club_fair"), FAIR);
EV("marit", "quad", ["campus_core", 31, 27], CF, "cf");                        // Theater-Club, auf dem Koffer
EV("eloise", "quad", ["campus_core", 28, 27], CF, "cf");                       // malt das Banner des Theater-Clubs
EV("teobalt", "quad", ["campus_core", 34, 27], CF, "cf");                      // mit Pilars Klemmbrett
EV("mikoto", "quad", ["campus_core", 38, 27], CF, "cf");                       // zwischen Gartenclub und Swim Squad
EV("noor", "quad", ["campus_core", 39, 29], CF, "cf");                         // Judge Circle
EV("sunny", "quad", ["campus_core", 42, 31], CF, "cf");                        // Swim Squad, auf dem Rettungsschwimmerstuhl
EV("cas", "quad", ["campus_core", 46, 29], CF, "cf");                          // am Stand von The Top Deck
EV("pippa", "quad", ["campus_core", 35, 31], CF, "cf");                        // Foto-Club
EV("rafa", "quad", ["campus_core", 38, 33], CF, "cf");                         // Maisbrot vom Blech
EV("junho", "quad", ["campus_core", 24, 30], CF, "cf");                        // Design Guild
EV("victoria", "quad", ["campus_core", 33, 35], CF, "cf");                     // ihre Bank, so weit weg wie möglich
EV("eberhart", "quad", ["campus_core", 23, 34], CF, "cf");                     // am Rand, lehnt Flugblätter ab
// Tag 5, 19:00–22:30: Commons Bonfire Mixer (am Truth-or-Dare-Abend nur bis 21:30, dann gehört das Feuer Fiona)
const BF = both(at("bonfire"), (s) => s.day === 5 && s.minutes >= 1140 && s.minutes < 1350);
EV("marit", "bonfire_pit", ["commons", 40, 33], BF, "bf");
EV("cas", "bonfire_pit", ["commons", 39, 35], BF, "bf");
EV("rafa", "bonfire_pit", ["commons", 37, 33], BF, "bf");                      // am Grill
EV("sunny", "bonfire_pit", ["commons", 45, 35], BF, "bf");                     // nass aus dem Meer
EV("pippa", "bonfire_pit", ["commons", 41, 36], BF, "bf");
EV("victoria", "bonfire_pit", ["commons", 36, 35], BF, "bf");                  // Schirm gegen die Funken
EV("mikoto", "bonfire_pit", ["commons", 35, 34], BF, "bf");
EV("teobalt", "bonfire_pit", ["commons", 44, 33], BF, "bf");                   // Feuer-Rota am Holzstapel
EV("eloise", "bonfire_pit", ["commons", 33, 33], BF, "bf");
EV("noor", "bonfire_pit", ["commons", 31, 34], BF, "bf");                      // am Rand des Lichts
// Tag 6: erster Stadtsamstag. Teobalt trägt morgens die Ausfahrten am Tor ein; abends Night Market im alten Zollhof (bis zum letzten Wagen 21:30)
EV("teobalt", "main_gate", ["gate", 33, 13], both(at("town"), (s) => s.day === 6 && s.minutes < 720), "tw");
const NMT = both(at("town"), (s) => NM(s) && s.minutes < 1290);
EV("rafa", "night_market", ["harbour", 24, 16], NMT, "nm");                    // Gewürzstand
EV("marit", "night_market", ["harbour", 30, 15], NMT, "nm");                   // mit Laterne
EV("pippa", "night_market", ["harbour", 34, 15], NMT, "nm");                   // liegt unter den Laternen
EV("cas", "night_market", ["harbour", 42, 15], NMT, "nm");
EV("mikoto", "night_market", ["harbour", 33, 19], NMT, "nm");
EV("eloise", "night_market", ["harbour", 47, 16], NMT, "nm");
EV("sunny", "night_market", ["harbour", 27, 19], NMT, "nm");                   // nach der Schicht mit dem Sechs-Uhr-Wagen
// Tag 7, 13:30–18:00: Beach Day an der Driftwood Cove
const BD = both(at("beach"), (s) => s.day === 7 && s.minutes >= 810 && s.minutes < 1080);
EV("sunny", "beach_cove", ["tide", 47, 33], BD, "bd");                         // Rettungsschwimmerstuhl
EV("pippa", "beach_cove", ["tide", 42, 36], BD, "bd");
EV("marit", "beach_cove", ["tide", 50, 35], BD, "bd");
EV("cas", "beach_cove", ["tide", 54, 36], BD, "bd");
EV("rafa", "beach_cove", ["tide", 43, 38], BD, "bd");                          // Picknick-Tisch
EV("eloise", "beach_cove", ["tide", 56, 34], BD, "bd");
EV("mikoto", "beach_cove", ["tide", 47, 39], BD, "bd");
EV("teobalt", "beach_cove", ["tide", 41, 34], BD, "bd");                       // Sonnencreme-Rota
EV("junho", "beach_cove", ["tide", 52, 39], BD, "bd");                         // am Volleyballnetz
EV("victoria", "beach_cove", ["tide", 53, 38], BD, "bd");
EV("noor", "beach_cove", ["tide", 36, 39], BD, "bd");                          // geht die Wasserlinie ab
// Lücken im Tagesplan (ab Tag 2), wenn kein Ereignis die Figur woanders hinführt
FILL("rafa", "commons_kitchen", ["commons__0", 11, 5], (s) => s.day >= 2 && s.minutes >= 900 && s.minutes < 1080, "kit");   // ersetzt die Zeile aus 91 (dort x 20, außerhalb der Küche)
FILL("mikoto", "main_gate", ["gate", 21, 18], (s) => WEEKDAY(s) && s.minutes >= 840 && s.minutes < 1080, "steps");
FILL("eloise", "commons_shore", ["commons", 20, 37], (s) => s.day >= 2 && s.minutes >= 1020 && s.minutes < 1140, "sunset");
FILL("teobalt", "rare_lobby", ["gate__0", 10, 13], (s) => s.day >= 2 && s.minutes >= 1080 && s.minutes < 1260, "eve");
FILL("eberhart", "gym", ["campus_sw__3", 14, 6], (s) => s.day >= 2 && s.minutes >= 420 && s.minutes < 510, "dawn");

})(defineWorld, defineScene);
