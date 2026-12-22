<script>/* 44-teobalt-freddie.js */
// Strang „Teobalt & Freddie“ — eingehängt (Testfassung ab Tag 2, siehe 45-days.js und 90-people.js).
//
// SO IST ES EINGEHÄNGT (Teobalt steht jeweils als anklickbare Figur da; Bedingung immer: tf_stage passt und day > tf_day):
//   1. tf_notice: Tag 2–3, 19:00–21:00, Sand hinter Bungalow 4 (commons 29/27), tf_stage 0.
//   2. tf_advice: Tag 4–5, 12:00–14:00, Quad (campus_core 33/24), tf_stage 1.
//   3. tf_beach: Tag 5–7, 06:30–07:15, Wasserkante der Bucht (commons 30/41), tf_stage 2. An einem solchen Morgen weckt
//      sleep (45-days.js) Rowan schon um 06:30 statt 07:00, mit einem Gedanken über die leere Bucht.
//   4. tf_choice: Tag 7–9, 20:30–22:30, Bonfire Pit (commons 44/34; Ort bonfire_pit), tf_stage 3; nicht am Abend von
//      Fionas Truth or Dare (s.vars.tod_day, fest Tag 3; die Ausnahme greift hier also nicht mehr).
//   5. tf_coda: Morgen 06:30–07:15 an der Wasserkante, wenn !tf_coda_done && (tf_stage 4 && day > tf_day + 2 || day >= 12);
//      auch hier frühes Wecken. Die Logik steht als STORY.days.tfMorning in 45-days.js.
//
// Worum es geht: Teobalt verliebt sich in der ersten Woche sichtbar in Freddie – für alle sichtbar außer für ihn selbst,
// ab Stufe 2 dann auch für ihn. Rowan kann helfen, ihm raten, einfach mit ihr zu reden, oder abraten; er kann am Ende die
// beiden zusammenbringen oder sich heraushalten. Greift Rowan nie ein, finden die beiden trotzdem zusammen, nur langsamer
// (Coda, Fassung „slow“: Freddie ergreift selbst die Initiative).
//
// Keine Voraussetzung außer der Stufe: tf_notice und tf_coda stellen Teobalt/Freddie selbst vor, falls Rowan sie
// noch nicht kennt (Fähre/Insel sind optional). Variable tf_stage (0–5), tf_day (Tag der letzten Stufe,
// gesetzt per run). Szenen bitte jeweils nur anbieten, wenn tf_stage den genannten Wert hat und s.day > s.vars.tf_day.
//
// 1. tf_notice  – Tag 2 oder 3, abends 19:00–21:00, Commons-Strand hinter der Bungalow-Reihe (commons_beach), an den
//                 Stelzen von Bungalow 4. Teobalt listet die Bungalows (Haken aus isle_teobalt: niemand hat sie
//                 gelistet): vor allem, was dort nicht ganz regelkonform ist (Heddas Plakate ohne Stempel, Maisies
//                 Werkbank am Verlängerungskabel, Tomis Binder auf der Stufe, Ranas Laken; teobalt_x_bungalow_irregulars) und führt eine goldene Spalte über Freddies Abendschwimmen. Bedingung: tf_stage 0, day >= 2.
//                 Setzt: tf_stage=1, tf_pointed | tf_teased | tf_silent, REL teobalt–freddie, NOTE.
// 2. tf_advice  – Tag 4 oder 5, Mittagspause 12:00–14:00, Quad. Teobalt hat ein „logistisches Problem“ (Plan für einen
//                 Zufall). Bedingung: tf_stage 1. Setzt: tf_stage=2, tf_helped | tf_talk | tf_discouraged.
// 3. tf_beach   – Tag 5–7, morgens 06:30–07:00 (Rowan früh wach, z. B. Weckaktion in Bungalow 7), Commons-Strand/Bucht.
//                 Teobalt mit absurd gründlicher Ausrüstung; Freddie ist begeistert, dass jemand ihre Zeiten ernst nimmt.
//                 Bedingung: tf_stage 2. Setzt: tf_stage=3, tf_stayed | tf_left_towel, tf_towel, tf_bathroom, tf_sums,
//                 tf_freddie_knows_towel.
// 4. tf_choice  – Tag 7–9, abends 20:30–22:30, Bonfire Pit am Ostende der Bucht (bonfire_pit). Rowan kann einen festen
//                 Termin vorschlagen (Freddie bringt ihm Meeresschwimmen bei, beide stoppen sich gegenseitig), Freddie ein
//                 Wort weitersagen, oder sich heraushalten. Bedingung: tf_stage 3. Setzt: tf_stage=4, tf_together
//                 (+ tf_appointment | tf_told_her) oder tf_open.
// 5. tf_coda    – ab Tag 12 (oder frühestens 3 Tage nach tf_choice), morgens 06:30–07:00, Commons-Strand. Spielt auch,
//                 wenn Rowan den Strang nie oder nur teilweise gesehen hat (tf_stage 0–3), dann in der langsamen Fassung.
//                 Bedingung: !tf_coda_done && (tf_stage 4 && day > tf_day+2 || day >= 12). Setzt: tf_stage=5, tf_coda_done,
//                 tf_together, ggf. tf_slow_way.
// 6. tf_race    – frühestens zwei Tage nach tf_coda, morgens 06:30–07:15 an der Wasserkante: Freddie schlägt Teobalt im
//                 Wettschwimmen, er ist ein schlechter Verlierer und entschuldigt sich eine Stunde später („well swum“-Regel).
//                 Bedingung: tf_coda_done && !tf_race_done && day > tf_day + 1. Setzt: tf_race_done, vars.tf_race_day.
//
// Andere Figuren: Baylee (Stufe 1), Sunny (Stufe 3, nur mit met_sunny), Nathan und Baylee (Stufe 4). Nathan und Baylee
// gelten immer als bekannt (sie stellen sich in der ersten Szene auf der Fähre vor). Fremdflags, die gelesen werden:
// freddie_jumped (Pier-Schwimmen an Tag 1), isle_teobalt_done, rel_junho_teobalt / met_junho, chat_teobalt_2 (Rota mit
// sechs Kindern), chat_freddie_1 (ein Bad, sieben Leute), met_sunny.
// Teobalts früherer stiller Schwarm für Noor ist gestrichen (Steckbrief und Daten); dieser Strang ersetzt ihn.
(function(world,scene){
const TF = (s)=>(s.vars.tf_stage||0);
const TFDAY = { run: (s)=>{ s.vars.tf_day = s.day; } };

scene("tf_notice", {
  background: "commons_shore",   // hinter der Bungalow-Reihe, an den Stelzen von Bungalow 4
  steps: [
    { text: "Supper is over and the light has gone thin and amber. Behind the bungalow row, at the stilts of bungalow 4, somebody in a long red coat buttoned to the collar is kneeling in the sand." },
    { when: (s)=>!!s.flags["met_teobalt"], text: "Teobalt. He has a clipboard, a flashlight, a folding ruler and a pen behind one ear, and he is following an orange extension cord down off the porch of bungalow 4 and in under the boards, with the air of a man taking a pulse." },
    { when: (s)=>!s.flags["met_teobalt"], text: "A boy with dark-blue hair in neat spikes. He has a clipboard, a flashlight, a folding ruler and a pen behind one ear, and he is following an orange extension cord down off the porch of bungalow 4 and in under the boards, like a man taking a pulse." },
    LEARN("teobalt_x_clipboard"),
    { when: (s)=>!s.flags["met_teobalt"], jump: "intro" },
    { when: (s)=>!!s.flags["isle_teobalt_done"], say: "teobalt", text: "\"Rowan. Good evening. You will remember that nobody has listed the bungalows. I am listing them.\"" },
    { when: (s)=>!s.flags["isle_teobalt_done"], say: "teobalt", text: "\"Rowan. Good evening. Nobody has listed the bungalows, so I am listing them. It is not my dorm. It is, however, a gap. You are bungalow seven; that much was read aloud.\"" },
    { jump: "page" },
    { label: "intro" },
    { say: "teobalt", alias: "Boy with a clipboard", text: "\"Good evening. You live in this row. May I have your name and your bungalow? It is for the survey.\"" },
    { say: "rowan", text: "\"Rowan Vance. Seven.\"" },
    TELL("teobalt", "rowan_x_bungalow7"),
    { say: "teobalt", text: "\"Seven. Thank you.\" A mark. \"Teobalt Fullington, Rare Hall. Nobody has listed the bungalows, so I am listing them. It is not my dorm. It is, however, a gap.\"" },
    MET("teobalt", "Teobalt Fullington"),
    NOTE("teobalt", "Lives in Rare Hall."),
    LEARN("teobalt_x_dorm"),
    { label: "page" },
    { text: "He hands you the clipboard, so that you can admire it. The page is ruled in four inks, teal, orange, violet and gray, one bungalow to a row, under three headings: AS FOUND · PERMITTED? · BY WHOM. The middle column is very nearly all N." },
    LEARN("teobalt_x_color_code"),
    { say: "teobalt", text: "\"Bungalow two: posters. Eleven of them, on two rails, a post and a palm tree, and not one stamped by the council. Miss Njord says a stamp would be asking permission to be right.\"" },
    { say: "teobalt", text: "\"Bungalow four: a workbench on the porch, running off this.\" He lifts the cord an inch. \"I asked Miss Voltage who had approved it. She asked me to hold a soldering iron. I held it. That is not an answer.\"" },
    { say: "teobalt", text: "\"Bungalow five: a card binder doing business on the step, with prices. Bungalow three: a bedsheet hung from the rafters, which is either a curtain or a structural alteration. I have entered it as both.\"" },
    LEARN("teobalt_x_bungalow_list", "teobalt_x_bungalow_irregulars"),
    { think: "And that's only what he's found. He hasn't been to supper." },
    { say: "teobalt", text: "\"I am not reporting any of it. I am writing it down. One day somebody will write the Commons down for worse reasons, and it is better if the first list was made by somebody who likes the place.\"" },
    { text: "Down the right-hand edge runs one more column, in gold. Only the row for bungalow 4, where the swimmer goes in, has anything in it, and it is very full." },
    { text: "SWIMMER (1). IN 19:02. OUT 19:11. 9 MIN 06 S. GOGGLES: GREEN. HUMS UNDERWATER (NOT AUDIBLE; INFERRED FROM BUBBLES)." },
    { text: "OBSERVED: LAUGHS. VOLUME 4 (OF 4). CRAB: ONE. NAME UNDER DISCUSSION." },
    NOTE("teobalt", "Is listing everything on the Commons row that the rules do not know about (posters, cords, binders, bedsheets); not to report it, he says, but so that somebody who likes the place writes it down first."),
    { think: "That isn't against any rule I know of." },
    { text: "Out in the shallows something red-haired comes up, blows like a small whale, and goes under again." },
    { say: "teobalt", text: "\"Nine minutes and six seconds,\" he says, to nobody in particular. \"Her second this evening. The first was also nine minutes and six seconds. In the sea, that is remarkable.\"" },
    NOTE("freddie", "Swims in the cove behind the bungalows after supper, about nine minutes at a time."),
    LEARN("freddie_x_evening_swims"),
    NOTE("freddie", "According to Teobalt's notes, she hums underwater and laughs at the top of his scale."),
    LEARN("freddie_x_hums_underwater"),
    { choice: [
      { text: "\"That's a lot of column for one swimmer.\"", hint: "Point it out", steps: [
        { say: "rowan", text: "\"That's a lot of column for one swimmer.\"" },
        { say: "teobalt", text: "\"It is a safety column. A person swimming alone after supper, underneath a building, is a risk. Somebody ought to have it written down.\"" },
        { say: "rowan", text: "\"And the humming?\"" },
        { say: "teobalt", text: "\"The humming is…\" The pen stops. \"The humming is context.\"" },
        { say: "rowan", text: "\"The rest of the page is four colors. What's the gold for?\"" },
        { say: "teobalt", text: "\"Teal is for worries.\" He looks at the column as if somebody else had written it. \"This is not teal. I checked.\"" },
        { when: (s)=>!s.flags["chat_teobalt_x"], ...NOTE("teobalt", "Color-codes his lists: teal is for worries.") },
        { say: "teobalt", text: "\"I have not yet decided what gold is for. I shall have to decide.\"" },
        { flag: "tf_pointed" }
      ] },
      { text: "\"Volume four out of four. Is that a lot?\"", hint: "Tease", steps: [
        { say: "rowan", text: "\"Volume four out of four. Is that a lot?\"" },
        { say: "teobalt", text: "\"It is the top of the scale. I drew the scale up this evening, so it may need revising.\" Entirely in earnest." },
        { say: "teobalt", text: "\"She was laughing at the crab. The crab had not done anything. I found that I wanted to know why.\"" },
        { say: "rowan", text: "\"Did you ask her?\"" },
        { say: "teobalt", text: "\"I wrote it down. It is very nearly the same thing.\"" },
        { think: "It isn't. He very nearly knows it isn't." },
        { flag: "tf_teased" }
      ] },
      { text: "Say nothing, and hand the clipboard back.", steps: [
        { text: "You hand the clipboard back. He squares it against his forearm, and the pen goes back behind his ear, and misses, and he has to try again." },
        { think: "Teobalt Fullington has missed his own ear." },
        { flag: "tf_silent" }
      ] }
    ] },
    { when: (s)=>!!s.flags["met_freddie"], show: "freddie" },
    { when: (s)=>!!s.flags["met_freddie"], text: "The water by the stilts boils. Freddie comes up with her goggles on and something clenched in one fist, sees the coat, and waves the something." },
    { when: (s)=>!s.flags["met_freddie"], show: "freddie" },
    { when: (s)=>!s.flags["met_freddie"], text: "The water by the stilts boils. A red-haired girl in diving goggles comes up with something clenched in one fist, sees the coat, and waves the something." },
    { say: "freddie", alias: "Girl in diving goggles", text: "\"TEOBALT! WHAT WAS THAT ONE?\"" },
    { say: "teobalt", text: "\"Nine minutes and six seconds!\"" },
    { text: "It is a good deal louder than anything you have heard him say. It carries right across the cove." },
    { when: (s)=>!!s.flags["met_freddie"], say: "freddie", text: "\"SAME AS LAST TIME? I'm a *machine*! Hello, Rowan!\"" },
    { when: (s)=>!s.flags["met_freddie"], say: "freddie", alias: "Girl in diving goggles", text: "\"SAME AS LAST TIME? I'm a *machine*! Hello, Teobalt's friend!\"" },
    { when: (s)=>!s.flags["met_freddie"], say: "teobalt", text: "\"Miss Camara,\" Teobalt tells you, a little stiffly. \"Of Spectral Tower, though she swims from the Commons end. Winifred, on the list. She does not care for it.\"" },
    { when: (s)=>!s.flags["met_freddie"], say: "freddie", alias: "Girl in diving goggles", text: "\"FREDDIE! It's *Freddie*! Hello!\"" },
    { when: (s)=>!s.flags["met_freddie"], ...NOTE("freddie", "Lives in Spectral Tower, but swims from the Commons end of the cove.") },
    Object.assign(LEARN("freddie_x_spectral"), { when: (s)=>!s.flags["met_freddie"] }),
    { when: (s)=>!s.flags["met_freddie"], ...NOTE("freddie", "Goes by Freddie; she does not care for Winifred.") },
    Object.assign(LEARN("freddie_x_winifred"), { when: (s)=>!s.flags["met_freddie"] }),
    MET("freddie", "Freddie Camara"),
    { text: "She goes under feet last, like a duck." },
    { say: "teobalt", text: "\"Nine minutes and six seconds,\" he tells the clipboard, quietly, and writes it down a second time." },
    { think: "That's three times. He's told the sea, Freddie and the clipboard." },
    { when: (s)=>!!s.flags["freddie_jumped"], say: "teobalt", text: "\"I also had her at the pier, on the first morning, from the rail. Eight minutes and four seconds.\"" },
    { when: (s)=>!!s.flags["freddie_jumped"], say: "teobalt", text: "\"Miss Aldane, the lifeguard, says seven and a half. Miss Camara says eight and a half. Neither of them had a watch.\" A small pause. \"I had a watch.\"" },
    Object.assign(LEARN("sunny_1"), { when: (s)=>!!s.flags["freddie_jumped"] }),
    { when: (s)=>!!s.flags["freddie_jumped"], ...NOTE("teobalt", "Timed Freddie's swim to the pier on the first morning: eight minutes and four seconds.") },
    { show: "baylee" },
    { text: "Baylee goes past on the boardwalk behind you with a mug in each hand. He looks at the coat, then at the water, then at you." },
    { say: "baylee", text: (s)=> s.day <= 2 ? "\"Second night running.\"" : "\"Third night running.\"" },
    TELL("baylee", "teobalt_x_fond_of_freddie"),
    { say: "teobalt", text: "\"The survey is thorough,\" Teobalt agrees, and Baylee nods slowly, as if that were one way of putting it, and walks on." },
    Object.assign(NOTE("baylee", "Has noticed Teobalt at bungalow 4 two nights running."), { when: (s)=>s.day <= 2 }),
    Object.assign(NOTE("baylee", "Has noticed Teobalt at bungalow 4 three nights running."), { when: (s)=>s.day > 2 }),
    { say: "teobalt", text: "\"Bungalow five,\" he says. \"Tomorrow.\"" },
    { text: "He makes no move toward it. The water under bungalow 4 has gone still, and he is watching the place where it went still." },
    { think: "Everyone on this beach can see it except the man holding the clipboard." },
    LEARN("teobalt_x_fond_of_freddie"),
    REL("teobalt", "freddie"),
    NOTE("teobalt", "Keeps a column in gold ink about Freddie's evening swims. He says it is for safety."),
    LEARN("teobalt_x_gold_column"),
    { set: { tf_stage: 1 } },
    TFDAY,
    { time: 15 }
  ]
});

scene("tf_advice", {
  background: "quad",
  steps: [
    { text: "Midday on the Quad. Teobalt is crossing it with his clipboard held level and the pen behind his ear." },
    { text: "He is not crossing it in a straight line. He is walking in a slight, worried curve, and the curve ends at you." },
    { say: "teobalt", text: "\"Rowan. Have you four minutes? I have a problem, and it is a question of logistics.\"" },
    { when: (s)=>!!s.flags["tf_pointed"], say: "teobalt", text: (s)=>{ const n = s.day - (s.vars.tf_day || s.day - 2); return "\"You asked me what the gold was for. I have spent " + (n <= 1 ? "an evening" : n === 2 ? "two evenings" : "three evenings") + " on the question. I have an answer, and I do not care for it.\""; } },
    { when: (s)=>!!s.flags["tf_teased"], say: "teobalt", text: "\"You asked whether I had asked her. I had not. It has since become apparent that writing a thing down is not very nearly the same.\"" },
    { when: (s)=>!!s.flags["tf_silent"] && !!s.flags["rel_junho_teobalt"], say: "teobalt", text: "\"Jun-ho read my bungalow survey last night. He returned it with one comment. It said: 'Column G?' With a question mark. He never uses them.\"" },
    { when: (s)=>!!s.flags["tf_silent"] && !s.flags["rel_junho_teobalt"], say: "teobalt", text: "\"My roommate, Park Jun-ho, read my bungalow survey last night. He returned it with one comment. It said: 'Column G?' With a question mark. He never uses them.\"" },
    { when: (s)=>!!s.flags["tf_silent"] && !s.flags["rel_junho_teobalt"], ...NOTE("teobalt", "Shares a room in Rare Hall with Park Jun-ho.") },
    Object.assign(LEARN("teobalt_x_roommate_junho"), { when: (s)=>!!s.flags["tf_silent"] && !s.flags["rel_junho_teobalt"] }),
    { when: (s)=>!!s.flags["tf_silent"] && !s.flags["rel_junho_teobalt"], ...REL("junho", "teobalt") },
    { when: (s)=>!!s.flags["tf_silent"] && !!s.flags["met_junho"], ...NOTE("junho", "Returned Teobalt's bungalow survey with one comment: 'Column G?'") },
    { when: (s)=>!(s.flags["tf_pointed"] || s.flags["tf_teased"] || s.flags["tf_silent"]), say: "teobalt", text: "\"I have been keeping a column in my bungalow survey that has nothing to do with bungalows. I noticed last night.\"" },
    Object.assign(TELL("junho", "teobalt_x_gold_column"), { when: (s)=>!!s.flags["tf_silent"] }),
    { say: "teobalt", text: "\"I appear to be — \" He looks at the clipboard, as if the word might be on it. \"Fond of somebody. In a way that is not on any list I have made before.\"" },
    LEARN("teobalt_x_fond_of_freddie"),
    { choice: [
      { text: "\"It's Freddie.\"", steps: [
        { say: "rowan", text: "\"It's Freddie.\"" },
        { say: "teobalt", text: "\"…I had not used the name.\" He looks down at the clipboard, at the long gold column. \"Yes. I see how you knew.\"" }
      ] },
      { text: "\"Who?\"", hint: "Let him say it", steps: [
        { say: "rowan", text: "\"Who?\"" },
        { say: "teobalt", text: "\"Miss Camara.\" He says it the way other people give a password. \"Freddie. She has asked me to call her Freddie. I have not yet managed it out loud.\"" },
        NOTE("teobalt", "Finds it hard to call Freddie by her first name out loud."),
        LEARN("teobalt_x_says_miss_camara"),
        { say: "rowan", text: "\"You just did.\"" },
        { say: "teobalt", text: "\"So I did.\" He seems unsure whether to write it down." }
      ] }
    ] },
    { say: "teobalt", text: "\"The problem is this. I should like to be in the same place as her, at the same time, without it appearing to have been arranged. I have drawn up a schedule for a coincidence.\"" },
    { text: "He unclips a page and hands it to you. PLAN FOR AN ACCIDENTAL MEETING (v. 4). 06:38, happen to be walking along the beach. 06:40, notice the swim. 06:41, remark on the water temperature (prepared: 24°)." },
    { text: "Below that, the contingencies. IF ACCOMPANIED BY LIFEGUARD: abort, return 06:55. IF RAINING: see Appendix A. IF SHE SPEAKS FIRST: see Appendix B." },
    { text: "Appendix B is a blank page." },
    NOTE("teobalt", "His plan has no answer for what to do if Freddie speaks first: Appendix B is blank."),
    LEARN("teobalt_x_coincidence_plan"),
    { say: "rowan", text: "\"Appendix B is empty.\"" },
    { say: "teobalt", text: "\"Appendix B is the difficulty. She always speaks first. She speaks first from underwater. I have tried four drafts and they all begin, 'Yes.'\"" },
    LEARN("freddie_x_always_speaks_first"),
    { choice: [
      { text: "\"Give me a pen. Let's write Appendix B.\"", hint: "Help him plan", steps: [
        { say: "rowan", text: "\"Give me a pen. Let's write Appendix B.\"" },
        { text: "The spare pen leaves his ear and arrives in your hand before you have finished the sentence." },
        { say: "teobalt", text: "\"Teal or orange?\"" },
        { say: "rowan", text: "\"Whichever one's for hope.\"" },
        { say: "teobalt", text: "\"There is no color for hope.\" He seems surprised by it himself. \"I have never needed one. Use orange; orange is for ordinary, and I should like this to be ordinary.\"" },
        NOTE("teobalt", "Has no ink color for hope; he has never needed one."),
        LEARN("teobalt_x_no_color_hope"),
        { text: "You write, in orange, under APPENDIX B: 1. Answer her. 2. Ask what she found. 3. Tell her the time." },
        { say: "teobalt", text: "\"'Tell her the time.'\"" },
        { say: "rowan", text: "\"She asked you for her time the other night. She'll ask again. Have it ready.\"" },
        { say: "teobalt", text: "\"…Then I shall need two stopwatches. In case one fails.\"" },
        { say: "rowan", text: "\"That isn't what I — \"" },
        { say: "teobalt", text: "\"It is a sound plan. I am adding the spare.\" He writes SPARE in the margin and underlines it. He looks happier than you have ever seen him." },
        NOTE("teobalt", "Will bring two stopwatches to the beach, in case one fails."),
        LEARN("teobalt_x_spares"),
        AFF("teobalt", 2, "Wrote Appendix B"),
        { flag: "tf_helped" }
      ] },
      { text: "\"Throw the plan away. Just talk to her.\"", hint: "Just talk", steps: [
        { say: "rowan", text: "\"Throw the plan away. Just talk to her.\"" },
        { say: "teobalt", text: "\"Without a document.\" It is not quite a question. \"And if there is a silence?\"" },
        { say: "rowan", text: "\"Then she'll fill it. She fills everything. She shouted at you from underwater, Teobalt.\"" },
        { say: "teobalt", text: "\"That is true.\" He considers it. \"That is the most reassuring thing anybody has said to me this week.\"" },
        { text: "He folds the plan in half, and then, out of habit, in quarters. It goes into the inside pocket of the coat, not into the bin." },
        { say: "teobalt", text: "\"I shall go without an agenda. I shall make a note not to make notes.\"" },
        { text: "He makes it." },
        NOTE("teobalt", "Has decided to talk to Freddie without an agenda."),
        AFF("teobalt", 1, "Told me plainly"),
        { flag: "tf_talk" }
      ] },
      { text: "\"I'd leave it, Teobalt. It might not go the way the plan says.\"", hint: "Discourage", steps: [
        { say: "rowan", text: "\"I'd leave it, Teobalt. It might not go the way the plan says.\"" },
        { text: "He is quiet for long enough that a gull lands on the path, looks at the two of you, and leaves again." },
        { say: "teobalt", text: "\"No. It might not.\" Evenly. \"That is the part I cannot put in a column. Everything else on this island I can measure. Not that.\"" },
        LEARN("teobalt_fear"),
        { say: "teobalt", text: "\"Thank you. That is accurate, and accurate is what I asked for.\"" },
        { text: "He takes the plan back and writes one word across the top of it, in gray. DEFERRED." },
        NOTE("teobalt", "Has marked his plan for Freddie DEFERRED: it is the one thing he cannot measure."),
        AFF("teobalt", 1, "Did not flatter me"),
        { flag: "tf_discouraged" }
      ] }
    ] },
    { say: "teobalt", text: "\"Thank you for the four minutes. It was seven. I shall carry the difference.\"" },
    { text: "He sets off again across the Quad. For the first few paces it is a straight line." },
    { when: (s)=>!!s.flags["met_marit"], show: "marit" },
    { when: (s)=>!!s.flags["met_marit"], text: "He has gone perhaps ten paces when Marit arrives at your elbow as if lowered from the flies, collar first, watching him go." },
    { when: (s)=>!s.flags["met_marit"], show: "marit" },
    { when: (s)=>!s.flags["met_marit"], text: "He has gone perhaps ten paces when a girl with flame-orange hair, tied up in two tall tufts with orange bows, arrives at your elbow, blue collar first, watching him go." },
    { say: "marit", alias: "Girl with orange bows", text: "\"And **EXIT** the clerk, stage left, carrying his heart in *triplicate!*\" Then, delighted: \"He hummed at breakfast. In Rare Hall. *Teobalt.* Half the common room put their spoons down.\"" },
    LEARN("teobalt_x_fond_of_freddie"),
    LEARN("marit_x_dorm"),
    { say: "marit", alias: "Girl with orange bows", text: "Quick and low, in a perfectly ordinary voice: \"Whoever she is, she'd better be kind to him. He mended my shutter without being asked.\"" },
    LEARN("teobalt_x_mended_shutter"),
    TELL("marit", "teobalt_x_fond_of_freddie"),
    { say: "rowan", text: "\"I think she will be.\"" },
    { say: "marit", alias: "Girl with orange bows", text: "\"**SPLENDID.** I shall need that for the second act!\" And she is gone across the grass, announcing lunch to nobody in particular." },
    { when: (s)=>!!s.flags["met_marit"], ...NOTE("marit", "Says Teobalt has been humming at breakfast in Rare Hall, and that he mended her shutter without being asked.") },
    NOTE("teobalt", "Has realized he is fond of Freddie. He drew up a plan for an accidental meeting."),
    { set: { tf_stage: 2 } },
    TFDAY,
    { time: 8 }
  ]
});

scene("tf_beach", {
  background: "commons_shore",   // die Bucht hinter der Reihe, an der Wasserlinie
  steps: [
    { text: "Twenty to seven, and the cove behind the bungalow row is gray and glassy and nearly empty. Nearly. At the waterline, on a folding stool, sits a long red coat buttoned to the collar." },
    { when: (s)=>!!s.flags["tf_helped"], text: "Around it, on a groundsheet squared to the tideline: two stopwatches, a thermometer, a tide table in a plastic sleeve, a flask, a first-aid tin and a whistle on a lanyard." },
    { when: (s)=>!!s.flags["tf_helped"], text: "The clipboard is on his knee. APPENDIX B is clipped to the front, in your orange handwriting, and somebody has underlined line three twice." },
    { when: (s)=>!!s.flags["tf_talk"], text: "Around it, on a groundsheet squared to the tideline: a thermometer, a tide table in a plastic sleeve, a flask and a first-aid tin. On the clipboard, in large capitals, he has written NO AGENDA." },
    { when: (s)=>!!s.flags["tf_talk"], text: "There is one stopwatch. He is holding it in both hands." },
    { when: (s)=>!s.flags["tf_helped"] && !s.flags["tf_talk"], text: "A sign propped against the stool says SURVEY: STILTS, B1–B8. The tape measure is still in its case." },
    { say: "teobalt", text: "\"Rowan. You are early. That is either bad sleep or a roommate.\"" },
    { say: "rowan", text: "\"Bad sleep. And you?\"" },
    { when: (s)=>!!s.flags["tf_helped"], say: "teobalt", text: "\"I slept adequately. I have brought two of everything that can fail, and one of everything that cannot.\"" },
    Object.assign(LEARN("teobalt_x_spares"), { when: (s)=>!!s.flags["tf_helped"] }),
    { when: (s)=>!!s.flags["tf_talk"], say: "teobalt", text: "\"I have brought nothing with an agenda. The thermometer has no agenda. It is a thermometer.\"" },
    { when: (s)=>!s.flags["tf_helped"] && !s.flags["tf_talk"], say: "teobalt", text: "\"I am surveying the stilts. At this hour the light is good for stilts.\"" },
    { when: (s)=>!s.flags["tf_helped"] && !s.flags["tf_talk"], text: "He has not looked at a single stilt. He is looking at the swimming buoy, and at the red head going round it in a long, unhurried crawl." },
    { when: (s)=>!!s.flags["tf_helped"] || !!s.flags["tf_talk"], text: "Out by the swimming buoy a red head is going round in a long, unhurried crawl. The stopwatch is already running." },
    { when: (s)=>!s.flags["tf_helped"] && !s.flags["tf_talk"], jump: "leaving" },
    { jump: "landing" },

    { label: "leaving" },
    { text: "She turns for the shore. Teobalt stands up at once, folds the stool and tucks it under his arm." },
    { say: "teobalt", text: "\"I have done the stilts,\" he says, which he has not. \"You advised me to leave it. I am leaving it.\"" },
    { choice: [
      { text: "\"Stay. She's nearly in.\"", steps: [
        { say: "rowan", text: "\"Stay. She's nearly in.\"" },
        { say: "rowan", text: "\"I said it might not go to plan. I didn't say don't turn up.\"" },
        { text: "He looks at the stool under his arm as if it had made the decision without him. Then he unfolds it again and sits down, very straight." },
        { say: "teobalt", text: "\"That is a distinction. I shall note it.\"" },
        AFF("teobalt", 1, "Asked me to stay"),
        { flag: "tf_stayed" }
      ] },
      { text: "Let him go.", steps: [
        { text: "You say nothing. He unbuttons the top of the coat, takes out a towel folded in thirds, lays it on the bottom step of bungalow 4, and weights it with a pebble and a slip of paper." },
        { text: "Then he walks away up the beach in a dead straight line, without looking back once, which must take some doing." },
        NOTE("teobalt", "Left Freddie a warm towel and her swim times on a step, then walked off before she landed."),
        LEARN("teobalt_x_warm_towel"),
        { flag: "tf_left_towel" }
      ] }
    ] },
    { when: (s)=>!!s.flags["tf_left_towel"], jump: "towel" },

    { label: "landing" },
    { show: "freddie" },
    { text: "Freddie wades out of the shallows, shoves the goggles up into her hair, and stops dead at the sight of him." },
    { say: "freddie", text: "\"Is that a STOPWATCH? At this HOUR? Teobalt! Are you timing the *morning* ones too?\"" },
    { when: (s)=>!!s.flags["tf_helped"], say: "teobalt", text: "\"Yes.\" His eyes go, once, to the orange line on the clipboard. \"Eleven minutes and forty seconds, to the buoy and back. There was a current.\"" },
    { when: (s)=>!!s.flags["tf_talk"], say: "teobalt", text: "\"Yes. I did not plan to. That is, I planned not to plan to.\" He holds out the stopwatch like evidence. \"Eleven minutes and forty seconds.\"" },
    { when: (s)=>!!s.flags["tf_stayed"], say: "teobalt", text: "\"I was surveying the stilts.\" A pause. \"Eleven minutes and forty seconds. To the buoy and back.\"" },
    { say: "freddie", text: "\"Nobody times me *properly*! Sunny times me but she rounds *down*. My brothers used to count out loud, and they *cheated*, they skipped the sevens.\"" },
    { flag: "freddie_said_brothers" },
    NOTE("freddie", "Her brothers used to count her swims out loud, and cheated."),
    WITNESS(["rowan", "teobalt"], "freddie_x_brothers_cheated", "sunny_x_times_freddie"),
    { when: (s)=>!!s.flags["met_sunny"], ...NOTE("sunny", "Times Freddie's swims; Freddie says she rounds down.") },
    { say: "teobalt", text: "\"Nobody will skip a seven on this watch.\" Gravely. \"It is calibrated.\"" },
    FEEL("freddie", "teobalt", 1, "Times her swims properly"),
    { when: (s)=>!!s.flags["tf_helped"], say: "freddie", text: "\"Is that a *second* watch? Why have you got two?\"" },
    { when: (s)=>!!s.flags["tf_helped"], say: "teobalt", text: "\"In case the first one fails.\"" },
    { when: (s)=>!!s.flags["tf_helped"], say: "freddie", text: "\"He brought a SPARE. Rowan. He brought a spare *watch*. For *me*.\"" },
    Object.assign(WITNESS(["rowan", "freddie"], "teobalt_x_spares"), { when: (s)=>!!s.flags["tf_helped"] }),
    { when: (s)=>!s.flags["tf_helped"], say: "freddie", text: "\"And a *thermometer*. What's it say?\"" },
    { when: (s)=>!s.flags["tf_helped"], say: "teobalt", text: "\"Twenty-four degrees.\"" },
    { when: (s)=>!s.flags["tf_helped"], say: "freddie", text: "\"I *said* it was twenty-four! I said it to a fish!\"" },
    { text: "She opens the fist she came out of the sea with. On her palm lies a small orange starfish, curling one arm in a slow, offended way." },
    { say: "freddie", text: "\"Look what was on the buoy chain. She hasn't got a brain. Not one. And she eats by pushing her stomach out of her body and *onto* her dinner.\"" },
    { say: "teobalt", text: "\"…That cannot be efficient.\"" },
    { say: "freddie", text: "\"It's *brilliant*! She never has to fit the dinner in!\"" },
    NOTE("freddie", "Collects sea facts: a starfish has no brain and eats by pushing its stomach out."),
    WITNESS(["rowan", "teobalt"], "freddie_x_sea_facts"),
    { text: "Teobalt writes it down. Freddie watches him do it with her mouth slightly open." },
    { say: "freddie", text: "\"Are you writing that *down*?\"" },
    { say: "teobalt", text: "\"Yes. It is accurate information.\"" },
    { when: (s)=>!!s.flags["bf_tf_dance"], say: "freddie", text: "\"He wrote the DANCE down too, Rowan! At the mixer! With the *time*!\"" },
    { say: "freddie", text: "\"Nobody writes down my facts.\" Much more quietly. \"They say 'mm' and go and have breakfast.\"" },
    NOTE("teobalt", "Writes down Freddie's sea facts, as accurate information."),
    NOTE("freddie", "Loves being timed properly. Says nobody ever writes down her facts."),
    WITNESS(["rowan", "teobalt"], "freddie_x_loves_being_timed"),
    FEEL("freddie", "teobalt", 1, "Wrote her sea facts down"),
    { when: (s)=>!!s.flags["met_sunny"], show: "sunny" },
    { when: (s)=>!!s.flags["met_sunny"], text: "Up on the lifeguard chair at the far end of the cove, Sunny lowers her own stopwatch, looks at the two of them, and very deliberately puts it in her pocket." },
    Object.assign(TELL("sunny", "teobalt_x_fond_of_freddie"), { when: (s)=>!!s.flags["met_sunny"] }),
    { choice: [
      { text: "\"Did you bring her a towel as well, Teobalt?\"", hint: "Nudge", steps: [
        { say: "rowan", text: "\"Did you bring her a towel as well, Teobalt?\"" },
        { text: "He gives you one short look, the look of a man whose coat has been searched in public. Then he unbuttons the top of the coat and takes out a towel folded in thirds." },
        { text: "Freddie wraps it round her shoulders and her eyes go very wide." },
        { say: "freddie", text: "\"It's WARM. Why is it warm?\"" },
        { say: "teobalt", text: "\"I kept it inside my coat. It is why the coat is buttoned.\"" },
        NOTE("teobalt", "Keeps a towel warm inside his buttoned coat for Freddie."),
        WITNESS(["rowan", "freddie"], "teobalt_x_warm_towel"),
        { say: "freddie", text: "\"That's the nicest thing anyone's ever done with a coat.\"" },
        FEEL("freddie", "teobalt", 1, "Kept a towel warm for her in his coat"),
        AFF("freddie", 1, "Pointed out the towel"),
        { flag: "tf_towel" }
      ] },
      { text: "\"Teobalt, tell her about the bathroom rota.\"", hint: "You know them both", when: (s)=>!!s.flags["chat_teobalt_2"] && !!s.flags["chat_freddie_1"], steps: [
        { say: "rowan", text: "\"Teobalt, tell her about the bathroom rota.\"" },
        { say: "teobalt", text: "\"There were six of us, and one bathroom. I drew up a rota when I was ten. In wax crayon.\"" },
        { say: "freddie", text: "\"SIX? One *bathroom*? We were SEVEN and one bathroom! We didn't have a rota, we had a *scrum*!\"" },
        { say: "teobalt", text: "\"…I should have liked to see the scrum.\"" },
        { say: "freddie", text: "\"I'd have liked to see the *rota*!\"" },
        { text: "They look at each other with the deep, wary respect of two veterans of the same war who fought it in completely different ways." },
        NOTE("teobalt", "Eldest of six. Drew up his first rota at ten, in wax crayon."),
        NOTE("freddie", "Grew up seven to one bathroom, with no rota, only a scrum."),
        WITNESS(["rowan", "freddie"], "teobalt_5"),
        WITNESS(["rowan", "teobalt"], "freddie_x_seven_one_bathroom"),
        AFF("teobalt", 1, "Mentioned the rota"),
        AFF("freddie", 1, "Mentioned the rota"),
        { flag: "tf_bathroom" }
      ] },
      { text: "Say nothing. Let them talk.", steps: [
        { text: "You find something very interesting to look at in the sand. It is a shell. Above it, the conversation goes on without you, which is the point." },
        { flag: "tf_quiet_beach" }
      ] }
    ] },
    { say: "freddie", text: "\"Teobalt. Are you good at sums?\"" },
    { say: "teobalt", text: "\"I am very good at sums.\"" },
    { say: "freddie", text: "\"Then you can do my crab! He needs numbers, I've only got the drawing! Some time! I have to go and eat everything!\"" },
    { text: "She puts the starfish back in the water, very gently, and is off up the beach at a run, shouting good morning to a bungalow." },
    { say: "teobalt", text: "\"Some time,\" he says, when she has gone. \"She said 'some time'.\"" },
    { text: "He looks down at the clipboard. You can tell from his face that there is no column for some time." },
    NOTE("freddie", "Has asked Teobalt to do the numbers for her crab card, 'some time'."),
    WITNESS(["rowan", "teobalt"], "freddie_x_crab_card"),
    NOTE("teobalt", "Says he is very good at sums."),
    { flag: "tf_sums" },
    { jump: "end" },

    { label: "towel" },
    { show: "freddie" },
    { text: "A minute later Freddie wades out of the shallows, shoves the goggles up, and finds the towel on the step. She reads the slip of paper under the pebble, and then reads it to you, at volume four." },
    { say: "freddie", text: "\"'Towel, spare. In six-forty. Out approximately six fifty-one. Current moderate. T.F.'\"" },
    { say: "freddie", text: "\"*Approximately!* Who leaves a TOWEL? With my TIMES on it?\"" },
    { choice: [
      { text: "\"Teobalt. He was here.\"", steps: [
        { say: "rowan", text: "\"Teobalt. He was here.\"" },
        { when: (s)=>!s.flags["bf_tf_dance"], say: "freddie", text: "\"*Teobalt?* At *this* hour?\" She shades her eyes. A long red figure is going away up the beach in a very straight line. \"He timed me and then he *ran away*?\"" },
        { when: (s)=>!!s.flags["bf_tf_dance"], say: "freddie", text: "\"*Teobalt?* At *this* hour?\" She shades her eyes. A long red figure is going away up the beach in a very straight line. \"He danced with me in front of the whole BEACH, and now he *runs away*?\"" },
        { say: "rowan", text: "\"He walked. Quite fast. In a straight line.\"" },
        { text: "Freddie laughs, all of it at once, at a volume that would go at the top of anybody's scale." },
        { flag: "tf_freddie_knows_towel" },
        TELL("freddie", "teobalt_x_warm_towel"),
        FEEL("freddie", "teobalt", 1, "Left her a warm towel with her times")
      ] },
      { text: "\"No idea.\"", hint: "Keep his secret", steps: [
        { say: "rowan", text: "\"No idea.\"" },
        { say: "freddie", text: "\"A secret towel. I've got a *secret towel*.\" She sounds as if it were the best thing that has happened on the island." }
      ] }
    ] },
    { text: "She wraps it round her shoulders, and stops." },
    { say: "freddie", text: "\"It's *warm*. How's it warm?\"" },
    NOTE("freddie", "Found a warm towel and her swim times left for her on a step, and kept the note."),
    { text: "She folds the slip of paper very small and tucks it into the rubber cover of her notebook, between a crab in a hat and something labeled SOMETHING (BIG)." },
    LEARN("freddie_x_notebook"),
    { label: "end" },
    NOTE("freddie", "Swims out to the buoy and back before breakfast, at twenty to seven."),
    LEARN("freddie_x_morning_swim"),
    { set: { tf_stage: 3 } },
    TFDAY,
    { time: 20 }
  ]
});

scene("tf_choice", {
  background: "bonfire_pit",
  steps: [
    { text: "The bonfire at the east end of the cove has burned down to the good part: low, orange and loud with other people. Somebody has a guitar. Somebody else has marshmallows and no sense of proportion." },
    { text: "Teobalt is sitting at the end of a log, a little outside the firelight, with the clipboard on his knees. He is not writing. He is looking across the fire." },
    { show: "freddie" },
    { text: "On the far side Freddie is telling a ring of people about a fish, with both arms." },
    { say: "nathan", text: "\"Rowan. ROWAN. The clipboard guy is looking at Freddie like she's a *sunset*.\"" },
    WITNESS(["rowan", "baylee"], "teobalt_x_fond_of_freddie"),
    TELL("nathan", "teobalt_x_fond_of_freddie"),
    NOTE("nathan", "Has noticed how Teobalt looks at Freddie."),
    { say: "baylee", text: "\"Leave him be.\"" },
    { text: "You sit down on the log beside him. He moves the clipboard an inch to make room, which is as near to a welcome as the clipboard gets." },
    { when: (s)=>!!s.flags["tf_sums"], say: "teobalt", text: (s)=>{ const n = Math.max(1, Math.min(4, s.day - (s.vars.tf_day || s.day - 3))); return "\"She asked me to do the numbers for her crab. 'Some time.' " + (n === 1 ? "It has been a day." : "It has been " + ["", "", "two", "three", "four"][n] + " days.") + " I do not know when some time is, and I find I cannot ask.\""; } },
    { when: (s)=>!!s.flags["tf_left_towel"], say: "teobalt", text: "\"She has used the towel every morning since. I have watched from the boardwalk. I have not gone down to the water to ask for it back.\"" },
    { when: (s)=>!!s.flags["tf_left_towel"], ...NOTE("freddie", "Has used the towel Teobalt left her every morning since.") },
    { say: "teobalt", text: "\"I have identified the color, by the way. Of the column.\"" },
    { text: "He tilts the clipboard to the fire. In this light the gold ink is the exact gold of her jacket." },
    { say: "teobalt", text: "\"It took me a week to notice. I chose it without noticing. I did not know I could do anything without noticing.\"" },
    NOTE("teobalt", "Chose gold ink for his column on Freddie without noticing it is the gold of her jacket."),
    { when: (s)=>!!s.flags["bf_tf_dance"], say: "teobalt", text: "\"We danced on Friday. I had put it down for one chorus. It lasted three.\" He squares the clipboard on his knee. \"One dance is an event. It is not an arrangement.\"" },
    { say: "teobalt", text: "\"There are two difficulties. One: she swims alone. She told me the water was the one place that was all hers, right to the edges.\"" },
    LEARN("teobalt_habit"),
    { say: "teobalt", text: "\"A person with one thing that is entirely hers should not have somebody standing on the beach every morning with a stopwatch, wanting.\"" },
    NOTE("teobalt", "Worries that Freddie's swims are the one thing that is entirely hers, and does not want to intrude."),
    LEARN("freddie_x_sea_her_own"),
    { say: "rowan", text: "\"And two?\"" },
    { say: "teobalt", text: "\"Two: I do not swim. That is, I swim adequately in a pool with lanes.\" He looks out at the black water past the firelight. \"The sea has no lanes.\"" },
    LEARN("teobalt_x_pool_lanes"),
    { choice: [
      { text: "\"Ask her to teach you. Lanes and all. You time her, she times you.\"", hint: "Bring them together", steps: [
        { say: "rowan", text: "\"Ask her to teach you. Lanes and all. You time her, she times you.\"" },
        { say: "rowan", text: "\"Then nobody's only standing on the beach wanting. You're both in the water.\"" },
        { text: "The pen leaves his ear. It does not go anywhere. He simply holds it, as if it had become heavy." },
        { say: "teobalt", text: "\"…A standing arrangement. A fixed hour. Both parties in the water.\" Very quietly. \"That is a very good design, Rowan.\"" },
        { text: "He stands up. He sits down. He stands up again." },
        { say: "teobalt", text: "\"Would you come with me as far as the fire? Not further. Only as far as the fire.\"" },
        { choice: [
          { text: "Walk round the fire with him.", steps: [
            { text: "You walk round the fire with him, at his left, at a reasonable pace. It is eleven paces. He counts them under his breath, and at the end of them you stop and he does not." }
          ] },
          { text: "\"You can do this bit on your own.\"", steps: [
            { say: "rowan", text: "\"You can do this bit on your own.\"" },
            { say: "teobalt", text: "\"Yes.\" He squares the clipboard. \"Yes, I expect that is the point.\"" },
            { text: "He goes round the fire alone, in a dead straight line, which means stepping over somebody's guitar." }
          ] }
        ] },
        { when: (s)=>!!s.flags["met_marit"], show: "marit" },
        { when: (s)=>!!s.flags["met_marit"], text: "Somewhere behind you, low and urgent, Marit has started a commentary." },
        { when: (s)=>!s.flags["met_marit"], show: "marit" },
        { when: (s)=>!s.flags["met_marit"], text: "Somewhere behind you, low and urgent, a girl with orange bows in her hair has started a commentary." },
        { say: "marit", alias: "Girl with orange bows", text: "\"…and he's *UP* — he's down — he's up *again* — Fullington approaches the fire, and the crowd holds its **BREATH** —\"" },
        { text: "Three people turn round and hush her. She hushes herself, louder than any of them, and is quiet." },
        { say: "freddie", text: "\"TEOBALT!\"" },
        { say: "teobalt", text: "\"Miss — \" He stops. Starts again. \"Freddie. I have a proposal. It is logistical.\"" },
        { say: "freddie", text: "\"*Ooh*.\"" },
        { say: "teobalt", text: "\"You swim at six-forty. I cannot swim in the sea, because it has no lanes. If you would teach me, I would time you. Daily. I have not drafted a schedule.\" A pause. \"I thought you might like to.\"" },
        { text: "Every person at the fire has gone quiet, including the guitar. Freddie looks at him for a long moment, marshmallow stick forgotten, its marshmallow quietly catching fire." },
        WITNESS(["nathan", "baylee", "marit", "freddie"], "teobalt_x_fond_of_freddie", "teobalt_x_pool_lanes"),
        { say: "freddie", text: "\"You want to swim. With me. In the *sea*. Every *day*.\"" },
        { say: "teobalt", text: "\"If it is convenient.\"" },
        { say: "freddie", text: "\"I'll make you LANES! I've got a rope and nine floats and a buoy I stole off a brother — I'll do you *lanes*, Teobalt!\"" },
        { text: "She takes the clipboard out of his hands, takes the fat pencil out of her hair, and writes on it, big. Then she holds it up for the whole fire to read." },
        { text: "06:40. FREDDIE + TEOBALT. EVERY DAY. NO END DATE. Underneath it, in about six lines, she has drawn a crab holding a clipboard." },
        { text: "Teobalt reads it twice. Then he takes the clipboard back and, very carefully, ticks it." },
        FEEL("freddie", "teobalt", 2, "Asked her to teach him to swim, every day"),
        FEEL("teobalt", "freddie", 2, "Said yes to lanes and no end date"),
        AFF("teobalt", 2, "Gave me a design"),
        AFF("freddie", 1, "Sent him over"),
        NOTE("freddie", "Is going to teach Teobalt to swim in the sea, in lanes she makes from rope and floats."),
        WITNESS(["rowan", "nathan", "baylee", "marit"], "freddie_x_teaching_teobalt"),
        NOTE("teobalt", "Has a standing appointment with Freddie: 06:40, every day, no end date."),
        { flag: "tf_appointment" },
        { flag: "tf_together" }
      ] },
      { text: "\"Wait here.\" Go round the fire to Freddie.", hint: "Pass on a word", steps: [
        { say: "rowan", text: "\"Wait here.\"" },
        { text: "You go round the fire. Freddie sees you coming and waves a marshmallow at you like a torch." },
        { say: "freddie", text: "\"ROWAN! Did you know there's a shrimp that snaps its claw so hard the water *boils*? For a second? It's true!\"" },
        NOTE("freddie", "Says there is a shrimp that snaps its claw so hard the water boils."),
        LEARN("freddie_x_sea_facts"),
        { say: "rowan", text: "\"Freddie. Can I tell you something about Teobalt?\"" },
        { say: "freddie", text: "\"Is he all right? He's been sitting out there with his clipboard all night like a little lighthouse.\"" },
        { say: "rowan", text: "\"He'd like to swim with you. He can't swim in the sea, it hasn't got lanes. And he's been keeping a column about you. In gold.\"" },
        TELL("freddie", "teobalt_x_pool_lanes", "teobalt_x_gold_column"),
        TELL("freddie", "teobalt_x_fond_of_freddie"),
        { text: "For the first time since you met her, Freddie has nothing to say at volume four. What she has to say comes out at about volume one." },
        { say: "freddie", text: "\"In *gold*?\"" },
        { say: "freddie", text: "\"Nobody ever waited on the beach for me. Not at home. That was the whole point of the sea, you know. Nobody had to.\"" },
        { say: "freddie", text: "\"…I think I'd quite like somebody to, though. For a change.\"" },
        NOTE("freddie", "Nobody ever waited on the beach for her at home; she would quite like somebody to."),
        LEARN("freddie_x_nobody_waited"),
        { text: "She hands you the marshmallow stick, and walks straight round the fire to the end of the log, and holds her hand out for the clipboard." },
        { text: "He gives it to her at once, without a word. You have never seen him hand the clipboard to anybody without a word. She writes on it with the fat pencil from her hair, and hands it back." },
        FEEL("freddie", "teobalt", 2, "Learned he keeps a gold column about her"),
        { text: "Teobalt reads it. The pen falls from behind his ear into the sand, and he does not pick it up." },
        { text: "Later, when she has gone off to tell somebody about the shrimp, he shows you. 06:40 TOMORROW. LANES. BRING THE WATCH. — F." },
        NOTE("teobalt", "Is meeting Freddie at 06:40 to swim in lanes; she wrote it on his clipboard."),
        { say: "teobalt", text: "\"She has written in my format.\" He has the voice of a man who has been shown a new color. \"Thank you, Rowan.\"" },
        FEEL("teobalt", "freddie", 2, "She wrote in his format: lanes, tomorrow"),
        AFF("freddie", 2, "Told me straight"),
        AFF("teobalt", 1, "Spoke for me"),
        { flag: "tf_told_her" },
        { flag: "tf_together" }
      ] },
      { text: "\"That's yours to decide, Teobalt. Not mine.\"", hint: "Step back", steps: [
        { say: "rowan", text: "\"That's yours to decide, Teobalt. Not mine.\"" },
        { say: "teobalt", text: "\"Yes.\" He seems relieved, and also not. \"It is. Thank you for not deciding it for me. Most people would have, by now.\"" },
        { text: "He turns to a page at the back of the clipboard, headed UNFORESEEN, and writes one line. He does not show you. You can see, though, that it is in gold." },
        NOTE("teobalt", "Wrote one line about Freddie on his UNFORESEEN page, in gold, and did not show it."),
        { text: "Across the fire Freddie looks up, catches him looking, and waves her marshmallow stick. He raises one hand, very correctly. Neither of them moves." },
        { think: "Not tonight, then. But the line's in gold." },
        AFF("teobalt", 1, "Left it to me"),
        { flag: "tf_open" }
      ] }
    ] },
    NOTE("teobalt", "Cannot swim in the sea. He swims in pools, because pools have lanes."),
    { set: { tf_stage: 4 } },
    TFDAY,
    { time: 30 }
  ]
});

scene("tf_coda", {
  background: "commons_shore",   // Steg hinter der Reihe, an der Wasserlinie
  steps: [
    { when: (s)=>!!s.flags["tf_together"], jump: "pair" },

    { show: "freddie", for: 3 },
    { text: "Twenty to seven on the boardwalk behind the bungalow row. The cove is gray and glassy, and out at the buoy a red head is going round in a long, unhurried crawl." },
    { when: (s)=>TF(s) === 0 && !!s.flags["met_teobalt"], text: "At the waterline, on a folding stool, sits Teobalt Fullington of Rare Hall, in a long red coat buttoned to the collar, holding a stopwatch. He is a long way from Rare Hall." },
    { when: (s)=>TF(s) === 0 && !!s.flags["met_teobalt"] && !!s.flags["met_freddie"] && !!s.flags["bf_tf_dance"], think: "That's Freddie out there. They danced at the mixer. He wrote it on the rota first." },
    { when: (s)=>TF(s) === 0 && !!s.flags["met_teobalt"] && !!s.flags["met_freddie"] && !s.flags["bf_tf_dance"], think: "That's Freddie out there. I didn't know those two knew each other." },
    { when: (s)=>TF(s) === 0 && !s.flags["met_teobalt"], text: "At the waterline, on a folding stool, sits a boy with dark-blue hair in neat spikes, in a long red coat buttoned to the collar, holding a stopwatch and a clipboard." },
    Object.assign(LEARN("teobalt_x_clipboard"), { when: (s)=>TF(s) === 0 && !s.flags["met_teobalt"] }),
    { when: (s)=>TF(s) > 0 && !(TF(s) >= 4 && s.flags["tf_left_towel"]), text: "At the waterline, on a folding stool, sits a long red coat buttoned to the collar, holding a stopwatch. From the look of the sand round the stool, it has been sitting there a good many mornings." },
    { when: (s)=>TF(s) >= 4 && !!s.flags["tf_left_towel"], text: "At the waterline, on a folding stool, sits a long red coat buttoned to the collar, holding a stopwatch. It has come down off the boardwalk at last." },
    { when: (s)=>!!s.flags["met_teobalt"], say: "teobalt", text: "\"Rowan. Good morning. Please look at this. I need a second reader; I do not trust the first.\"" },
    { when: (s)=>!s.flags["met_teobalt"], say: "teobalt", alias: "Boy with a clipboard", text: "\"Good morning. Forgive me; you will do. I need a second reader, and I do not trust the first. Teobalt Fullington, Rare Hall.\"" },
    { when: (s)=>!s.flags["met_teobalt"], say: "rowan", text: "\"Rowan Vance. Bungalow seven.\"" },
    Object.assign(TELL("teobalt", "rowan_x_bungalow7"), { when: (s)=>!s.flags["met_teobalt"] }),
    { when: (s)=>!s.flags["met_teobalt"], ...NOTE("teobalt", "Lives in Rare Hall.") },
    Object.assign(LEARN("teobalt_x_dorm"), { when: (s)=>!s.flags["met_teobalt"] }),
    MET("teobalt", "Teobalt Fullington"),
    { text: "He holds out the clipboard. Across the top of the page, over his four neat inks, somebody has written in a fat, soft pencil, in capitals:" },
    // ab Stufe 3 weiß Rowan (tf_beach), dass Freddie ihn erst seit Kurzem sieht: dann keine Zahl
    { text: (s)=>"TEOBALT. YOU HAVE BEEN THERE " + (TF(s) >= 3 ? "EVERY MORNING THIS WEEK" : "NINE MORNINGS") + ". I COUNTED. IF YOU ARE GOING TO TIME ME YOU CAN JOLLY WELL GET IN. 06:40 TOMORROW. I WILL DO YOU LANES. — F." },
    { say: "teobalt", text: "\"She has written in my format.\" He says it with something close to awe. \"She counted the mornings.\"" },
    FEEL("teobalt", "freddie", 2, "She counted his mornings and told him to get in"),
    NOTE("freddie", "Counted the mornings Teobalt sat on the beach timing her, and told him to get in."),
    LEARN("freddie_x_teaching_teobalt"),
    FEEL("freddie", "teobalt", 2, "He sat on the beach every morning timing her"),
    { choice: [
      { text: "\"Are you going to get in?\"", steps: [
        { say: "rowan", text: "\"Are you going to get in?\"" },
        // ab Stufe 4 (tf_choice am Feuer) kennt Rowan seine Haltung zum Meer schon
        { when: (s)=>TF(s) < 4, say: "teobalt", text: "\"I swim adequately in a pool with lanes. The sea has no lanes.\" A pause. \"She says she will do me lanes. I find that I believe her.\"" },
        { when: (s)=>TF(s) >= 4, say: "teobalt", text: "\"You know my position on the sea.\" A pause. \"She says she will do me lanes. I find that I believe her.\"" }
      ] },
      { text: "\"'Lanes'?\"", steps: [
        { say: "rowan", text: "\"'Lanes'?\"" },
        { when: (s)=>TF(s) >= 4, say: "teobalt", text: "\"The very same. I gave her my objection to the sea in full, on the other morning. Three points.\" He looks at the pencil. \"She appears to have taken it as a commission.\"" },
        { when: (s)=>TF(s) < 4, say: "teobalt", text: (s)=>"\"I swim adequately in a pool with lanes. I told her so, on the " + (TF(s) >= 3 ? "other" : "fourth") + " morning. The sea has none.\" A pause. \"She appears to have taken it as a commission.\"" }
      ] }
    ] },
    { text: "He turns the page. On the back, in the middle, in gold, there is one word: YES. Underneath it, smaller, in brackets: (BRING SPARE WATCH.)" },
    LEARN("teobalt_x_pool_lanes", "teobalt_x_gold_column"),
    { show: "freddie" },
    { text: "Out at the buoy the red head comes up, sees the coat, and an arm goes up out of the water like a signal." },
    { when: (s)=>!!s.flags["met_freddie"], say: "freddie", text: "\"TEOBALT! TOMORROW! DON'T YOU DARE FORGET!\"" },
    { when: (s)=>!s.flags["met_freddie"], say: "freddie", alias: "Girl in the water", text: "\"TEOBALT! TOMORROW! DON'T YOU DARE FORGET!\"" },
    { say: "teobalt", text: "\"I have it in writing!\"" },
    { when: (s)=>!s.flags["met_freddie"], show: "freddie" },
    { when: (s)=>!s.flags["met_freddie"], text: "The red head swims in to the shallows, stands up, shoves a pair of diving goggles up into her hair and beams at you both." },
    { when: (s)=>!s.flags["met_freddie"], say: "freddie", alias: "Girl in diving goggles", text: "\"Hello! You're his second reader! I'm Freddie — Winifred Camara, but anything but Winifred. Tell him I mean it!\"" },
    { when: (s)=>!s.flags["met_freddie"], ...NOTE("freddie", "Goes by Freddie; she does not care for Winifred.") },
    Object.assign(LEARN("freddie_x_winifred"), { when: (s)=>!s.flags["met_freddie"] }),
    { when: (s)=>!s.flags["met_freddie"], text: "She is gone again before you can tell him anything, feet last, like a duck." },
    MET("freddie", "Freddie Camara"),
    { text: "It carries right across the cove. He does not seem to mind who hears it." },
    { when: (s)=>TF(s) === 0, think: "Somebody put that together without any help from me. Good." },
    { when: (s)=>TF(s) > 0, think: "They got there. Slowly, and without me. That might be the best way." },
    REL("teobalt", "freddie"),
    NOTE("teobalt", "Freddie has offered to teach him to swim in the sea. He has said yes, in gold."),
    LEARN("teobalt_x_fond_of_freddie"),
    { flag: "tf_slow_way" },
    { flag: "tf_together" },
    { jump: "out" },

    { label: "pair" },
    { text: "Twenty to seven, and somebody has laid a rope of floats across the cove in a line so straight that it can only have been measured. There are two lanes. One of them is occupied." },
    { text: "Teobalt is in the water in a white swimming cap, doing a slow, upright, careful breaststroke, like a man reading a long document he intends to sign." },
    { show: "freddie" },
    { text: "Freddie is wading alongside him, waist-deep, with his stopwatch held up out of the splash." },
    LEARN("freddie_x_teaching_teobalt"),
    { say: "freddie", text: "\"FIFTY-ONE SECONDS! That's a PERSONAL BEST! It's your *only* best, but it COUNTS!\"" },
    { say: "teobalt", text: "\"It counts,\" Teobalt agrees, out of breath, and touches the rope at the end of the lane as if signing for it." },
    { when: (s)=>!!s.flags["met_marit"], show: "marit" },
    { when: (s)=>!!s.flags["met_marit"], text: "On the boardwalk above the cove Marit is sitting on the rail with a mug, collar turned up against the early wind, and an audience of two gulls, broadcasting." },
    { when: (s)=>!s.flags["met_marit"], show: "marit" },
    { when: (s)=>!s.flags["met_marit"], text: "On the boardwalk above the cove a girl with flame-orange hair in two orange bows is sitting on the rail with a mug, broadcasting to two gulls." },
    { say: "marit", alias: "Girl with orange bows", text: "\"— and Fullington takes the final meter with the form of a man *filing a form in triplicate* — the rope — he *touches* the rope — and the Commons goes **WILD!**\"" },
    LEARN("marit_x_commentates_lessons"),
    { text: "The Commons, at twenty to seven, is you and a heron. She raises her mug to you, and says nothing more for the rest of the morning, which may be a record." },
    { when: (s)=>!!s.flags["met_marit"], ...NOTE("marit", "Comes down to the Commons cove at dawn to commentate Teobalt's swimming lessons.") },
    { text: "Then they swap. He comes up the beach and sits on the bottom step of bungalow 4 in the long red coat, over his swimming things, buttoned to the collar. She goes out for the buoy." },
    { say: "teobalt", text: "\"Rowan. Good morning. We are on version six of the lanes. She annotated version five.\" A small pause, full of pride. \"In pencil. Underwater.\"" },
    { text: "The gold column on his clipboard has a heading now. It says FREDDIE. Under it are her times, and under her times are her facts, numbered." },
    { text: "14. STARFISH: STOMACH OUTSIDE BODY (EFFICIENT AFTER ALL). 15. SNAPPING SHRIMP: LOUDEST ANIMAL IN THE SEA (DISPUTED)." },
    { say: "rowan", text: "\"Disputed by whom?\"" },
    { say: "teobalt", text: "\"By her. She maintains that the loudest animal in the sea is herself.\" He checks the stopwatch. \"I have not yet found evidence against it.\"" },
    NOTE("freddie", "Claims that the loudest animal in the sea is herself."),
    LEARN("freddie_x_loudest_animal"),
    NOTE("teobalt", "Keeps a numbered list of Freddie's sea facts under her swim times."),
    LEARN("teobalt_x_gold_column"),
    { choice: [
      { text: "\"You look happy, Teobalt.\"", steps: [
        { say: "rowan", text: "\"You look happy, Teobalt.\"" },
        { say: "teobalt", text: "\"Do I?\" He considers it seriously, as he considers everything. \"Then it is working. I wanted things to work.\"" },
        LEARN("teobalt_want")
      ] },
      { text: "Sit on the step and watch the buoy with him.", steps: [
        { text: "You sit on the step. He moves the clipboard an inch to make room. Neither of you says anything, and out at the buoy a red head goes round, and round again." }
      ] }
    ] },
    { say: "freddie", text: "\"TIME?\"" },
    { say: "teobalt", text: "\"ELEVEN MINUTES AND TWO SECONDS!\"" },
    { text: "He has no idea how loud he is. It goes right across the cove, and somewhere along the bungalow row a shutter opens to see what the matter is." },
    { think: "Two people who found the one thing you can't put in a column, and put it in a column anyway." },
    NOTE("teobalt", "Freddie is teaching him to swim in the sea, every morning at 06:40. He times her swims."),
    { label: "out" },
    { set: { tf_stage: 5 } },
    { flag: "tf_coda_done" },
    TFDAY,
    { time: 15 }
  ]
});

// 6. tf_race – Teobalt als schlechter Verlierer, Stufe 1 (Bibel teobalt.secret „WORST TRAIT“): Freddie schlägt ihn im Wettschwimmen
//    zwischen den Bahnen, er bestreitet das Ergebnis (Seil, Strömung, Licht), sie bestreitet seinen Einspruch auf Lautstärke vier;
//    eine Stunde später entschuldigt er sich in vier Punkten auf der Treppe von Bungalow 4, und sie macht daraus eine Regel:
//    Wer verliert, sagt zuerst „well swum“ und streitet erst nach dem Frühstück. Bedingung: tf_coda_done && !tf_race_done &&
//    day > tf_day + 1 (STORY.days.tfMorning, frühes Wecken). Setzt: tf_race_done, vars.tf_race_day. Die Stufen 2–4 sind in
//    05-helpers.js (VORGEMERKTE SZENEN) vorgemerkt; Duell-Zeilen nach Niederlagen lesen tf_race_done (49-card-gifts.js).
scene("tf_race", {
  background: "commons_shore",
  steps: [
    { text: "Twenty to seven. The rope of floats across the cove has a second rope beside it now, and at the shallow end a laminated card on a stick: LANES, VERSION 7. RACE CONDITIONS APPLY." },
    { show: "freddie" },
    { text: "Teobalt and Freddie stand waist-deep at the start, one in a white swimming cap, one with diving goggles pushed up into her hair. Between them, on a post, the stopwatch sits in a jam jar where it can see them both." },
    { say: "freddie", text: "\"ROWAN! You're the JUDGE! One length, rope to rope, first hand on the far float wins! He's been practicing for DAYS! I've been practicing since I was FOUR!\"" },
    { say: "teobalt", text: "\"I have read the conditions. I drafted the conditions.\" He moves the cap a millimeter. \"We go on three. I shall say three.\"" },
    { text: "He says three. Freddie goes in like something let off a leash. Teobalt goes in like a man lowering himself into a decision." },
    { text: "It isn't close. It isn't anywhere near close. Freddie touches the far float, turns, treads water and has a good fifteen seconds of shouting encouragement before a white cap arrives at the rope, very upright and very determined." },
    { say: "freddie", text: "\"FACT: I WON! FACT: that's your best time EVER! FACT: that was BRILLIANT!\"" },
    { say: "teobalt", text: "\"It doesn't count.\" He has one hand on the float and is breathing hard. \"The rope in my lane was slack. Four centimeters; I could feel it. And there's a current on the east side. I was on the east side. You gave me the east side.\"" },
    { say: "freddie", text: "\"YOU picked the east side! You said it had BETTER LIGHT!\"" },
    { say: "teobalt", text: "\"Then the light was a factor I failed to weigh, which makes the conditions defective, which makes the result —\"" },
    { say: "freddie", text: "\"THE RESULT IS I WON, TEOBALT FULLINGTON, AND THE SEA DOESN'T DO APPEALS!\"" },
    { text: "Two gulls leave. Along the row a shutter opens. It is, you would guess, about volume four." },
    { say: "teobalt", text: "\"I am going to get dressed.\" Every word buttoned to the collar. \"Good morning, Rowan.\"" },
    { text: "He wades out, picks up the long red coat, puts it on over his wet things and walks up the beach in it, dripping, without once looking back. Freddie stays out by the float, treading water, watching him go." },
    { say: "freddie", text: "\"He does that.\" Not loud, for once. \"My brothers did that. Mom always said, give it an hour.\" A sniff. \"FACT: I'm giving it an hour. Not one minute more.\"" },
    LEARN("teobalt_9", "freddie_x_five_brothers"),
    { choice: [
      { text: "Go after him.", steps: [
        { say: "rowan", text: "\"Teobalt —\"" },
        { say: "teobalt", text: "He doesn't stop walking. \"Not now, Rowan. I am being unreasonable, and I should like to finish.\"" },
        { text: "It is, you think, the most honest thing you have heard anybody say on this island." }
      ] },
      { text: "\"How fast was he, actually?\"", steps: [
        { say: "rowan", text: "\"How fast was he, actually?\"" },
        { say: "freddie", text: "\"Forty-seven seconds for a length!\" Then, fairly: \"That's not good. It's good for HIM. It's four seconds better than his first one, and he KNOWS it, and he's still cross.\"" }
      ] },
      { text: "\"Was the rope slack?\"", steps: [
        { say: "rowan", text: "\"Was the rope slack?\"" },
        { say: "freddie", text: "\"He measured it LAST NIGHT! With a RULER! He wrote it on a CARD!\" She points at the laminated card on its stick. \"It's on the card, Rowan.\"" }
      ] }
    ] },
    { time: 45 },
    { text: "Twenty-five to eight. On your way past to breakfast, Teobalt is sitting on the bottom step of bungalow 4, dressed properly, hair still wet, and Freddie is a step above him, eating a pear." },
    { say: "teobalt", text: "\"Item one: the rope was not slack. I measured it again. Item two: there is no current on the east side. Item three: the light was excellent.\" He looks at his shoes. \"Item four: I was a poor sport and a worse loser, and I'm sorry, in all four items. You swam beautifully.\"" },
    { say: "freddie", text: "\"ACCEPTED!\" Through the pear. \"NEW RULE. Whoever loses says 'well swum' FIRST. Then you can argue all you like. After breakfast.\"" },
    { say: "teobalt", text: "\"After breakfast.\" He writes it down, in gold. \"That's a reasonable procedure.\"" },
    { think: "He knew. The whole way up the beach, he knew. He just couldn't stop walking." },
    LEARN("teobalt_10", "teobalt_11", "freddie_x_well_swum"),
    NOTE("teobalt", "Lost a race to Freddie in the cove and disputed it (slack rope, a current, the light). An hour later he apologized in four numbered items on the steps of bungalow 4."),
    NOTE("freddie", "After beating Teobalt in a race, she made a rule: whoever loses says 'well swum' first, and argues after breakfast."),
    FEEL("freddie", "teobalt", 1, "He came back and apologized in four numbered items"),
    { flag: "tf_race_done" },
    { run: (s)=>{ s.vars.tf_race_day = s.day; } },
    { time: 10 }
  ]
});

})(defineWorld,defineScene);</script>
