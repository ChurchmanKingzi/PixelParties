// Pixel Academy — Kampagne, Tag 1 (Überfahrt und Ankunft auf Caldera Key).
// Stand aus dem Artefakt „Academy Playtest“. Dieser Unterordner wird vom Story-Modus (app-campaign.jsx) NICHT geladen; spielbar ist die Academy als eigener Modus unter public/academy/ (Quelle: academy/, Einstieg app-academy.jsx).
// Beim Übertragen: helpers.story (= { world, scenes }) und helpers.data (Personen, Bezeichnungen; siehe data.json) muss der Lader bereitstellen;
// io.popup({ type: 'aff' | 'met' | 'deck', … }) ist optional (ohne es entfallen nur die Einblendungen).
// Der Runner muss Texte als Funktion erlauben (text: (s) => …, ausgewertet mit dem Spielstand) und beim card-Schritt die Seltenheit (rarity) beachten; s.deck = Rowans aktuelles Deck, s.owned = Sammlung je Seltenheit.
const STORY = helpers.story, DATA = helpers.data;
const { AFF, MET, DECK, NOTE, REL, PHOTO, DECKCOUNT, WORDS, ALPHA, CHAL, CHALLENGE, CHAL_ASK, CHAL_PORCH, CHAL_OPEN, LEARN, TELL, WITNESS, FEEL, KNOWS, HEARD, OPINION, BOND, BONDV, ROWAN_BED, ROWAN_BED_SPOT } = helpers;
// TAG 2, DER MORGEN BIS ZUR TAFEL (Spielgestalter 7.12.2026): Frühstück ist Pflicht, eine richtige Szene wie das Abendessen an Tag 1,
// danach gehen die Commons GEMEINSAM zum Quad — als Überblendung direkt in or_board (kein freies Laufen vor der Tafel).
//   07:00 day2_morning (45-days.js, hier ersetzt): Aufwachen, Nathan, Mamas Glocke → sofort in Bungalow 1.
//   07:05–07:28 day2_breakfast: alle Commons außer Viktor (vor Sonnenaufgang unterwegs, Teller unter dem Geschirrtuch) und Freddie (Tower);
//         Dmitri kommt zu spät, Rana geht allein voraus. Danach Überblendung auf den Quad und sofort or_board (50-orientation.js).
//   Alt (Spielstände vor dem 7.12.): Gang als Follower-Reihe, Flags follow_<id> + d2_walk, Szenen d2walk_<id>; bleibt nur, damit solche
//         Stände weiterlaufen (or_board / or_season lösen die Reihe auf).
// Die Rede Santángels ist Pflicht: wer um 08:05 nicht auf dem Quad steht, wird geholt (or_season_pull).
(function (world, scene) {
const W = STORY.world;
const N = (text, o) => Object.assign({ text }, o || {});
const SAY = (id, text, o) => Object.assign({ say: id, text }, o || {});
const ME = (text) => ({ say: "rowan", text });
const HM = (t) => { const p = t.split(":"); return (+p[0]) * 60 + (+p[1]); };
const AT = (t) => ({ run: (s) => { if (s.minutes < HM(t)) s.minutes = HM(t); } });
const MT = (id) => (s) => !!s.flags["met_" + id];

// Wer mitgeht (Rana geht allein voraus, Dmitri „im Tempo seines Kaffees“, Viktor ist unterwegs)
const GROUP = ["nathan", "baylee", "freya", "hedda", "trixie", "inya", "livvie", "maisie", "fiona", "leona", "ed", "tomi", "sammy", "tobias"];
STORY.day2Walk = {
  group: GROUP,
  on: (s) => !!(s && s.flags && s.flags.d2_walk),
  // Gruppe auflösen (beim Eintreffen auf dem Quad, bei der Rede, am Tagesende)
  end: (s) => { if (!s || !s.flags || !s.flags.d2_walk) return; s.flags.d2_walk = false; for (const id of GROUP) s.flags["follow_" + id] = false; }
};
DATA.followers = DATA.followers || {};
for (const id of GROUP) if (!DATA.followers[id]) DATA.followers[id] = "d2walk_" + id;

// ── Aufwachen ──
scene("day2_morning", {
  steps: [
    { flag: "pp_day2_note" },
    N("Morning on Caldera Key. Gulls, surf, and the ceiling fan ticking on every fourth turn. Nathan's bed is a landslide of blanket; Baylee's is already made."),
    LEARN("baylee_1"),
    SAY("nathan", "\"Rowan!\" From somewhere under the blanket. \"Quarter to eight they put us on the ladder board, all of us! It counts from today! Go and find me on it, I can't look!\""),
    LEARN("nathan_x_cant_look"),
    SAY("nathan", "\"And then Orientation! Nine o'clock, the Lecture Hall! Then the tours from the fountain at eleven! Mama said!\""),
    N("Then, from the end of the row, a bell: once, brassy, with twelve years of authority behind it. Every door on the boardwalk answers at the same time."),
    SAY("odalys", "\"BREAKFAST! Nobody skips it!\""),
    SAY("nathan", "\"House rule!\" He is out of the blanket and out of the door with one shoe on, and comes back for the other one."),
    { goto: "commons_kitchen", travel: 2 },
    { scene: "day2_breakfast" }
  ]
});

// ── Das Frühstück ──
const AT_TABLE = ["rowan", "odalys", "nathan", "baylee", "freya", "hedda", "trixie", "inya", "livvie", "rana", "maisie", "fiona", "leona", "ed", "tomi", "sammy", "tobias"];
scene("day2_breakfast", {
  background: "commons_kitchen",
  steps: [
    { flag: "d2_breakfast_done" },
    { music: "friends" },
    AT("07:05"),
    N("Bungalow one smells of coffee, fried plantain and eggs scrambled in a pan the size of a car tire. The long table is already half full, and half of that half is not yet awake."),
    SAY("odalys", "\"Sit! Eat! Today they put your names on a board, and nobody goes up on a board hungry!\""),
    N("Plates arrive whether you asked for them or not: plantain, black beans, eggs, a wedge of bread still warm enough to hurt."),
    SAY("hedda", "\"Are these eggs from a farm or from a factory?\""),
    SAY("odalys", "\"From a chicken, Hedda. Eat.\""),
    SAY("hedda", "\"That's not an answer.\" She eats them. She eats all of them, with the face of somebody filing a complaint."),
    SAY("trixie", "\"There's HONEY! Is it island honey? Whose bees? Do they have names?\""),
    SAY("odalys", "\"Old bees. They don't do names.\""),
    SAY("trixie", "\"Everybody does names!\""),
    SAY("ed", "\"Ma'am. Hypothetically. If a person's line on that board was real low. What's the worst that happens?\""),
    SAY("odalys", "\"He climbs.\""),
    N("Ed writes it down. He underlines it twice."),
    N("Across the table Inya has built a small wall of toast around her plate. Her knee is going under the table like a sewing machine."),
    SAY("inya", "\"I'm not nervous. Rabbits don't get nervous. They get ready.\""),
    N("Livvie has an empty plate in front of her and says she has already eaten. Mama puts two eggs on it without a word. Five minutes later the plate is empty again, and nobody saw it happen."),
    LEARN("livvie_7"),
    SAY("maisie", "\"Right. Who's nicked my spanner? It was by the jam.\""),
    SAY("tomi", "\"Friend price to get it back.\""),
    SAY("maisie", "\"Tomi.\""),
    SAY("tomi", "He slides it across the table. \"Found it. Under the jam. Free of charge, this once. Don't spread it around.\""),
    // Das Gerücht, auf das Nathan sich bei der Tour beruft (51-orientation-tours.js, or_umbra: „Tomi said at breakfast…“)
    N("Then Tomi leans across the jam toward Nathan and drops his voice to a level only half the table can hear."),
    SAY("tomi", "\"That old house up on the ridge, behind the library. Shut for years, and now there's scaffolding all over it. People say a whole class went up there one night and never came down.\" He spreads his empty hands. \"That's the first half. Second half's a coin.\""),
    SAY("nathan", "\"A WHOLE CLASS?\" He pays. From his face afterwards, nobody is any the wiser, Nathan included."),
    SAY("odalys", "\"Tomi. Not at my table.\""),
    SAY("tomi", "\"Book's shut, Mama.\""),
    N("Fiona takes her coffee black and holds the cup in both hands, like a candle at a vigil."),
    SAY("fiona", "\"Today something ends.\" A pause. \"Breakfast, mostly.\""),
    N("Leona is reading a paperback propped against the sugar bowl. Sammy leans over her shoulder, very slowly, so that it looks deliberate."),
    SAY("sammy", "\"I've read that one. I know who did it.\""),
    SAY("leona", "\"So do I. Page forty.\" She turns a page. \"The author doesn't, yet.\""),
    N("Tobias eats everything on his plate in order, left to right, and then the crust Freya leaves on hers, without asking. Nobody remarks on it."),
    LEARN("tobias_x_counts_meals"),
    SAY("freya", "\"Breakfast in daylight.\" She tips her face toward the window and the white morning in it. \"Where I come from, that's a holiday.\""),
    N("Rana sits at the far end of the bench with a folded sheet of notes beside her plate, and talks to it rather than to anyone else."),
    SAY("rana", "\"The board's at seven forty-five.\" She folds the sheet once more. \"Some of us want to see it before it sees us.\""),
    // Viktor ist schon draußen (g2: er schwänzt später auch die Orientation)
    // Zwei Plätze bleiben leer: Viktor (zugedeckter Teller) und Dmitri (Becher, er kommt noch)
    N("Two places at the table stay empty. Mama has covered one of them with a plate, a tea towel and a fork laid on top, like a lid. On the other there is only a mug, turned upside down."),
    SAY("odalys", "\"Viktor Hale. Out before the sun, again. Up a mountain, I suppose.\""),
    SAY("nathan", "\"He said there's a path past the waterfall!\""),
    SAY("odalys", "\"There is a path past everything. He still eats.\""),
    SAY("odalys", "She taps the upturned mug. \"And this one is Dmitri. He is coming. Dmitri is always coming.\""),
    // Dmitri kommt zu spät
    AT("07:20"),
    N("At twenty past seven the door opens, and Dmitri comes in sideways, still in his long black coat, eyes very nearly closed."),
    SAY("dmitri", "\"I've come to investigate the rumor.\""),
    N("Mama turns his mug over and fills it without looking up. He drinks half of it standing."),
    SAY("dmitri", "\"Confirmed. It's bright, and everyone's loud.\""),
    WITNESS(AT_TABLE.concat(["dmitri"]), "dmitri_x_no_mornings"),
    N("A mug slides along the table and stops at your elbow, handle turned your way. Baylee doesn't look up from his eggs."),
    LEARN("baylee_x_leaves_coffee"),
    SAY("nathan", "\"Rowan. Rowan.\" He has stopped eating, which is how you know. \"What if I'm last. What if I'm a hundred and forty-FOUR.\""),
    { choice: [
      { text: "\"Then the only way is up.\"", steps: [
        ME("\"Then the only way is up.\""),
        SAY("nathan", "\"…Only up.\" He sits up straight. \"ONLY UP! Somebody write that on something!\""),
        N("Ed already has."),
        AFF("nathan", 1, "Cheered him up before the board") ] },
      { text: "\"Eat your eggs. The board can wait ten minutes.\"", steps: [
        ME("\"Eat your eggs. The board can wait ten minutes.\""),
        SAY("odalys", "\"THANK you.\" She points the spoon at you, which seems to be a compliment. \"This one listens.\""),
        N("Nathan eats his eggs. He eats them very fast, but he eats them."),
        AFF("odalys", 1, "Backed up the house rule") ] },
      { text: "Say nothing. Drink the coffee.", steps: [
        N("You drink the coffee. It is strong enough to stand a spoon in. Beside you, Baylee drinks his, at exactly the same speed."),
        SAY("baylee", "\"Good coffee.\""),
        SAY("nathan", "\"That's not an ANSWER, Baylee!\""),
        SAY("baylee", "\"Yup.\""),
        AFF("baylee", 1, "Shared a quiet coffee") ] }
    ] },
    AT("07:26"),
    N("The spoon comes down on a pan. The table goes quiet without being told."),
    SAY("odalys", "\"Now. Up the hill, all of you, together, as one house! Nobody wanders off, and nobody looks at that board alone.\""),
    LEARN("odalys_x_house_rules"),
    N("Rana is already out of the door, well ahead of everyone, as though she merely happens to be going the same way."),
    SAY("dmitri", "\"I'll follow at the speed of coffee.\""),
    AT("07:28"),
    // Der Gang zum Quad ist eine Überblendung (Spielgestalter 7.12.2026): kein freies Laufen mehr vor der Tafel, sonst spräche man
    // Leute an, die ihren Rang „heute Morgen“ schon gesehen haben wollen. Die Gruppe geht gemeinsam; oben spielt sofort or_board.
    N("The Commons go up the South Walk together, past the workshops, in one loose, noisy knot. Nathan talks the whole way. Baylee says \"yup\" twice. Far ahead, Rana is a dot; far behind, Dmitri is another."),
    { goto: "quad", travel: 3 },
    { scene: "or_board" }
  ]
});

// ── Unterwegs: wer mitgeht, hat einen Satz ──
const WALK = {
  nathan: "\"Don't let me look first. Promise. No. Look first. No. Promise.\"",
  baylee: "He tips the straw hat back an inch. \"Lead on.\"",
  freya: "\"I like this. A whole house walking somewhere together. At home we did that for the first sunrise of the year.\"",
  hedda: "\"For the record, the line was not voted on.\" She stays in it anyway.",
  trixie: "\"Bees fly to the flowers in a line! We're bees! Bzzz!\"",
  inya: "\"If you walked faster we'd get there first. Just saying. First is good.\"",
  livvie: "\"Thana's near the end of any list. That's forty minutes I could be working.\" She asks the boy in front whether he wants his bag carried. He does not. She asks the next one.",
  maisie: "\"Mind the puddle, love. No, the other one.\"",
  fiona: "\"Everyone walking toward a long list of names.\" She looks up at the clock tower. \"Like a churchyard, only louder.\"",
  leona: "She is still reading as she walks, one finger in the book, and doesn't miss a step. \"A hundred and forty-four suspects. Knox would have something to say about that.\"",
  ed: "\"Is THAT the forbidden part?\" He points at a hedge. \"No? What about that?\"",
  tomi: "\"Anybody who wants to bet on their own line, I'm taking odds. Friend odds.\"",
  sammy: "\"I'm walking at the back.\" A pause. \"Mysteriously.\"",
  tobias: "\"Three hundred and twelve steps.\" He doesn't explain what from."
};
for (const [id, t] of Object.entries(WALK)) scene("d2walk_" + id, { steps: [SAY(id, t), { time: 1 }] });

// ── Die Rede ist Pflicht: um 08:05 nicht auf dem Quad → Nathan holt Rowan ──
W.events.push({ id: "or_season_pull", scene: "or_season_pull", day: 2, from: "08:05", to: "08:20",
  when: (s) => s.location !== "quad" && !s.flags.or_season_seen });
scene("or_season_pull", {
  steps: [
    { run: (s) => { STORY.day2Walk.end(s); s.flags.or_season_late = true; } },
    N("The clock tower strikes five past eight, faintly, from up the hill."),
    { when: MT("nathan"), say: "nathan", text: "\"ROWAN!\" From a long way off, and getting closer. Nathan arrives at a run, takes you by the sleeve and does not let go. \"It's STARTING! The professor! Everyone's there! Mama said nobody gets lost!\"" },
    { when: (s) => !s.flags.met_nathan, text: "Everybody you can see is walking the same way, fast: up to the Quad." },
    { goto: "quad", travel: 3 },
    { scene: "or_season" }
  ]
});
})(defineWorld, defineScene);
