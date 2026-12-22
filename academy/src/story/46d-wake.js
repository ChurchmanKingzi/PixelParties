<script>/* 46d-wake.js */
// SCHLAFEN UND AUFWACHEN (Spielgestalter 14.12.2026, Regel: academy/writing/WEEKDAYS.md Abschnitt 2).
// Der Übergang von der Nacht in den Morgen ist eine ruhige Phase, kein Schnitt:
//   night_rest   das Nachtstück auf schwarzem Schirm (statt der drei „You sleep.“-Zeilen): Schlaf, ein Traumsplitter, ein halbes Aufwachen,
//                je nach Morgen anders. Aufgerufen aus der Szene „sleep“ (45-days.js) nach der Überblendung zu Schwarz, vor haunt_light.
//   wake_<tag>   das Aufwachen als kleine Szene (Werktage mit Eintrag in STORY.weekday, ab Tag 3): innerer Monolog zu gestern und heute,
//                Nathan und/oder Baylee, Rowan macht sich fertig. Endet in der Küche von Bungalow 1 (endAt), Frühstück ab 07:10 (46e).
//                Wecker, Post, Wetter und die Spuknacht-Folge (haunt_morning) laufen hier mit; wer früher geweckt wird (< 07:00, Sunny-Route,
//                Teobalt am Strand), bleibt im Zimmer und hat bis zum Frühstück Zeit.
// Wochenenden und Tage ohne Eintrag laufen unverändert über den alten Pfad in „sleep“.
(function (world, scene) {
const N = (text, o) => Object.assign({ text }, o || {});
const SAY = (id, text, o) => Object.assign({ say: id, text }, o || {});
const ME = (text) => ({ say: "rowan", text });
const TH = (text, o) => Object.assign({ think: text }, o || {});
const F = (k) => (s) => !!(s.flags || {})[k];
const NF = (k) => (s) => !(s.flags || {})[k];
const V = (s) => s.vars || (s.vars = {});
const WD = (s) => (V(s).sleep_wake || s.day);          // der Tag, auf den die Nacht zuläuft (in night_rest ist s.day noch der alte)
const EARLY = (s) => s.minutes < 420;
const HM = (t) => { const p = t.split(":"); return (+p[0]) * 60 + (+p[1]); };
const KITCHEN = (s) => (EARLY(s) ? "@stay" : "commons_kitchen");

// ══════════════ DAS NACHTSTÜCK ══════════════
// Ein Traumsplitter je Morgen (Akt 1: leicht, komisch, nie unheimlich). Wer ihn schon kennt, bekommt ihn nicht ein zweites Mal.
const DREAMS = {
  3: "You are on the Quad, and the ladder board has your name on it in letters a yard high. Then it is a ferry rail, and then a ceiling fan, ticking, on every fourth turn.",
  4: "A table with no edges. Cards you can't turn over, because each time you reach, the other side is up. Somewhere behind you, Nathan keeps score, out loud, in the wrong language.",
  5: "Everybody is dancing, and you have been told the steps and cannot remember who told you. Chalk footprints lead off across the sand. They are all yours. They all go different ways.",
  6: "Smoke on your sleeve, the sound of a guitar with three chords in it, and, very far away, a bell that rings once and thinks better of it."
};
// Ab Tag 7: der Reihe nach, damit sich in Akt 1 kaum einer wiederholt
const DREAM_FALLBACK = [
  "Mama Odalys is judging a match with the spoon. You have lost, she says, but you have eaten, so it counts as a draw.",
  "A tournament on the ferry. Every time you shuffle, the whole boat leans, and forty people say \"oooh\" and slide politely to the left.",
  "You are at the top of the ladder. It is an actual ladder. There is nothing up there but a gull, and it would like to see your paperwork.",
  "Somebody has put your deck through the wash at Aunt Dee's. It comes out one size smaller, neatly folded, and smelling of lemons.",
  "A rabbit in full armor asks you the way to the station. You don't know it. You give directions anyway, and worry about them for the rest of the dream.",
  "The board over the till in the Mess says CHEF'S GAMBLE: YOU. There is a very long line.",
  "Nathan has brothers, and in the dream they are all Nathan.",
  "The clock tower counts to twelve, loses its place, and starts again. Nobody minds. Everybody gets an extra hour, and spends it on toast.",
  "An exam in which every question is the same card, and every answer is why. You do rather well.",
  "A long white corridor of lockers, every one of them a card shop. You are very late for something, and cheerfully so.",
  "The sea, the sea, and somewhere in it a laundromat with the dryers going. Aunt Dee waves with a folded towel.",
  "You are holding a hand of cards you cannot read, and everyone at the table is being very patient with you."
];
const dream = (s) => DREAMS[WD(s)] || DREAM_FALLBACK[Math.max(0, WD(s) - 7) % DREAM_FALLBACK.length];
// Schlafsätze: sechs Fassungen der Reihe nach (vars.night_n zählt die Nächte seit der zweiten)
const NI = (i) => (s) => !!s.flags["pp_day2_note"] && ((V(s).night_n || 0) % 6) === i;

scene("night_rest", {
  steps: [
    // Die erste Nacht (Tag 1 auf 2) behält ihren Wortlaut (Glocke, Kettensäge); die übrigen Nächte stehen unten
    { when: (s) => !s.flags["pp_day2_note"], text: "You sleep. Somewhere on the island a bell rings. Somewhere on the row, a chainsaw, friendly, goes on." },
    { when: NI(0), show: "nathan" },
    { when: NI(0), text: "You sleep. Across the room Nathan snores, a friendly chainsaw at a great distance." },
    Object.assign(LEARN("nathan_2"), { when: NI(0) }),
    { when: NI(1), text: "You sleep. All night long the surf breathes under the stilts." },
    { when: NI(2), text: "You sleep. Once, somewhere on the row, a door bangs; then there is nothing but the sea." },
    { when: NI(3), text: "You sleep. Outside, the palms go on shuffling until morning, and never deal." },
    { when: NI(4), text: "You sleep. At some point Baylee says something reassuring to a cow, and whatever the cow answers, it settles him." },
    { when: NI(5), text: "You sleep. A gecko chirps under the eaves, thinks it over, and chirps again." },
    // der Traumsplitter, nur ab der zweiten Nacht und nur einmal je Morgen
    { when: (s) => !!s.flags["pp_day2_note"], text: (s) => "…" + dream(s) },
    // auf der Spuknacht (Tag 2 auf 3) entfällt es: haunt_light weckt um 02:50 mit dem Kichern (60-hookup-haunting.js)
    { when: (s) => !!s.flags["pp_day2_note"] && !(STORY.haunting && STORY.haunting.due(s)), text: (s) => ["Somewhere before dawn the dark goes thin. A floorboard, a breath, a gull trying out one note. Then the dark is thick again, and you let it be.",
      "Around four a boat goes out, very slowly, with one lamp. You hear it before you know you're awake, and you're gone again before it is.",
      "Once you wake because it is quiet. Then the fan ticks, and that was all it wanted."][(V(s).night_n || 0) % 3] },
    { when: (s) => !!s.flags["pp_day2_note"], run: (s) => { V(s).night_n = (V(s).night_n || 0) + 1; } }
  ]
});

// ══════════════ DAS AUFWACHEN ══════════════
// Gemeinsame Enden: Post, Wetter, Folge der Spuknacht (60-hookup-haunting.js)
const AFTER = () => [
  { when: (s) => !!(STORY.haunting && STORY.haunting.morning(s)), scene: "haunt_morning" },
  { run: (s) => { if (STORY.post && STORY.post.roll) STORY.post.roll(s); } },
  { when: (s) => !!(s.post && s.post.note), text: (s) => s.post.note },
  { when: (s) => typeof STORY.weather === "object" && !!STORY.weather.wake(s), text: (s) => STORY.weather.wake(s) },
  { when: (s) => !EARLY(s), run: (s) => { if (s.minutes < HM("07:10")) s.minutes = HM("07:10"); } }
];
// Früh geweckt (Sunny-Route, Teobalt am Strand: Uhr steht vor 07:00)
const EARLYBIT = { when: EARLY, text: "Awake before seven, for no reason you can name. Through the shutters the cove is gray and glassy, and very nearly empty." };

scene("wake_3", {
  background: "commons_room",
  endAt: KITCHEN,
  steps: [
    { flag: "wd3_woke" },
    N("The fan ticks on every fourth turn. For a second you don't know whose ceiling this is. Then you do, which is the new part."),
    EARLYBIT,
    TH("Day three. Yesterday was a tour and a table and a lot of people with their eyes on a board. Today there is a class, an actual one, with a desk in it."),
    { when: (s) => !EARLY(s), show: "nathan" },
    { when: (s) => !EARLY(s), say: "nathan", text: "\"Rowan! CLASSES! First bell's at twenty to nine, and Lore and History in the Lecture Hall at nine sharp! I've been up since six! I've been dressed since five past six!\"" },
    { when: (s) => !EARLY(s), text: "He is, indeed, dressed. Collar squared, laces double-knotted, and a pencil behind each ear in case one of them fails him." },
    N("Somebody has pushed a flyer under the door in the night: CLUB FAIR — THE QUAD — THIS AFTERNOON, HALF PAST TWO TILL HALF PAST FOUR · DEMONSTRATIONS ON THE FOUNTAIN STEPS AT HALF PAST THREE. Nathan has circled it twice."),
    { when: (s) => !EARLY(s), choice: [
      { text: "\"Is there coffee in this plan?\"", hint: "Dry", steps: [
        ME("\"Is there coffee in this plan?\""),
        SAY("nathan", "\"Mama's got coffee! Mama's got EVERYTHING! Breakfast is the best part of the plan, it's on page one!\"")
      ] },
      { text: "\"What if I walk into the wrong room?\"", hint: "Honest", steps: [
        ME("\"What if I walk into the wrong room?\""),
        SAY("nathan", "\"Then we're in the wrong room together. And I walk in with you, so that's two of us, and nobody can say it's a mistake if there's two.\""),
        AFF("nathan", 1, "Wrong room together")
      ] },
      { text: "Pull the blanket back over your head.", hint: "Mild", steps: [
        N("You pull the blanket back over your head. It lasts about four seconds."),
        SAY("nathan", "\"Nope! No no no. Up! A person doesn't spend his first class day in a burrito!\" The burrito is unrolled in one pull.")
      ] }
    ] },
    // Baylee: die Tage-3-Zeile aus der alten Morgenfolge (Truth-or-Dare-Tag)
    { when: (s) => !s.flags["tod_invited"] && !EARLY(s), say: "baylee", text: "\"Porch chair's broke.\" From the doorway, already dressed. \"Fixing it. Out front.\"" },
    Object.assign(LEARN("baylee_2"), { when: (s) => !s.flags["tod_invited"] && !EARLY(s) }),
    { when: (s) => !EARLY(s), text: "Shoes, jacket, a splash of water that finds your collar more than your face. Out in the corridor Mama Odalys's bell goes once, brass and absolute. Nathan is already through the door." },
    ...AFTER()
  ]
});

scene("wake_4", {
  background: "commons_room",
  endAt: KITCHEN,
  steps: [
    { flag: "wd4_woke" },
    N("Gray light through the teal shutters, then gold. The room smells of sun-warm wood and somebody's sock, probably Nathan's, probably on purpose."),
    EARLYBIT,
    TH("Truth or Dare is behind me, and I'm still working out what I told whom. Fiona's card is on the sill, black edge to the window. It keeps its own counsel."),
    { when: (s) => !EARLY(s), show: "nathan" },
    { when: (s) => !EARLY(s), text: "Across the room Nathan lies flat on his back with both arms out, like a starfish that has won something. One eye opens. It finds you, and is instantly, fully awake." },
    { when: (s) => !EARLY(s), say: "nathan", text: "\"Thursday,\" he says, to the ceiling, as to a jury. \"Tempo and Resource. Then Rules and Judging. Prof. Santángel calls people up by their rank. By their ladder rank, Rowan. Out loud.\"" },
    { when: (s) => !EARLY(s), choice: [
      { text: "\"Then we're going to be called up early.\"", hint: "Dry", steps: [
        ME("\"Then we're going to be called up early.\""),
        SAY("nathan", "\"EARLY! Yes! That's the spirit! No it isn't, it's an awful spirit, I'm going to be sick.\" He is out of the blanket and into his shirt in one movement, which does not look like a man about to be sick.")
      ] },
      { text: "\"Whatever he asks, we say the number and sit down.\"", hint: "Calm", steps: [
        ME("\"Whatever he asks, we say the number and sit down.\""),
        SAY("nathan", "\"The number and sit down.\" He says it twice more under his breath, like a spell. \"Rowan. That's the best advice I have had all week and it's only Thursday.\""),
        AFF("nathan", 1, "Gave him something to say")
      ] },
      { text: "Say nothing. Hand him his other shoe.", hint: "Quiet", steps: [
        N("You hand him his other shoe. He looks at it, and at you, and puts it on without a word, which for Nathan is a speech.")
      ] }
    ] },
    { when: (s) => !EARLY(s), text: "Baylee's bed is made, tight as a drum. Outside, a mug is put down on the boardwalk rail, once, firmly, which is how Baylee says good morning." },
    { when: (s) => !EARLY(s), text: "You are still tying a shoe when Mama Odalys's bell goes. Nathan has already left, come back for you, and left again." },
    ...AFTER()
  ]
});

scene("wake_5", {
  background: "commons_room",
  endAt: KITCHEN,
  steps: [
    { flag: "wd5_woke" },
    N("The room is bright already, and the fan has stopped ticking, which feels like a bad sign."),
    EARLYBIT,
    TH("Friday. The Bonfire Mixer, which is a dance with a different name, and the cove tonight. And before it, two classes. I'd like to get through the two classes first."),
    { when: (s) => !EARLY(s), show: "nathan" },
    { when: (s) => !EARLY(s), say: "nathan", text: "\"BONFIRE TONIGHT! Down at the cove, our cove! Wood at six, they light it at quarter to seven, and every dorm comes down! Every dorm, Rowan!\"" },
    { when: (s) => !EARLY(s) && !(STORY.romance && STORY.romance.route && STORY.romance.route(s)), say: "nathan", text: "\"And you've got a date, haven't you. No. Have you? You've got the face of a man who might have a date.\" He studies you. \"I can't tell. It's driving me up the wall.\"" },
    { when: (s) => !EARLY(s) && !!(STORY.romance && STORY.romance.route && STORY.romance.route(s)), say: "nathan", text: "\"And you've got somebody to go with. You've got a face on, and I know the face, it's the face of a man with somebody to go with.\" He claps a hand to his chest. \"I'm not jealous. I'm in training.\"" },
    { when: (s) => !EARLY(s), choice: [
      { text: "\"The face is just sleep.\"", hint: "Dry", steps: [
        ME("\"The face is just sleep.\""),
        SAY("nathan", "\"That's what a man with a date WOULD say.\" He points a toothbrush at you. \"I'll be watching.\"")
      ] },
      { text: "\"Ask me at lunch.\"", hint: "Tease", steps: [
        ME("\"Ask me at lunch.\""),
        SAY("nathan", "\"Lunch! A deal! I will bring pen and paper!\" He actually goes looking for a pen."),
        AFF("nathan", 1, "Teased him with a deal")
      ] },
      { text: "\"Mixers are for people with better shoes.\"", hint: "Self-deprecating", steps: [
        ME("\"Mixers are for people with better shoes.\""),
        SAY("nathan", "\"Everyone's got the same shoes, we're all in the same shoes, Mama bought them in bulk!\" It is the kindest thing anyone has said about the footwear of the Commons.")
      ] }
    ] },
    { when: (s) => !EARLY(s), text: "Baylee comes in from the doorway with two mugs, puts one on your trunk and does not say what it is for. It is hot, it is black, and it is just what you needed." },
    Object.assign(LEARN("baylee_x_leaves_coffee"), { when: (s) => !EARLY(s) }),
    { when: (s) => !EARLY(s), text: "This morning it is Baylee who gets to the door first, without appearing to hurry. Nathan has gone back for his other shoe, twice. Mama's bell finds the three of you on the boardwalk with one mug between you." },
    ...AFTER()
  ]
});

// Einstieg aus „sleep“ (45-days.js): wake_up wählt die Szene des Tages (46c-weekday.js trägt die Tage ein)
STORY.wake = { dream };

})(defineWorld, defineScene);
</script>
