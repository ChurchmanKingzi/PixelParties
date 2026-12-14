<script>/* 56a-lore-class.js */
// LORE & HISTORY (LH101), STUNDE 1 (Tag 3, Mittwoch 09:00–10:30): DER RAHMEN. Spielgestalter 14.12.2026.
// Der Namensaufruf (umb_rollcall in 56-arc1-closed.js) bleibt; ab 09:12 ruft er hier `lore1_frame` auf (früher: erzählte Vorlesung in einem Block).
// AUFBAU:
//   lore1_frame   Ashdown erklärt, dass das Modul die Geschichte des Spiels auf DREI Ebenen erzählt: (1) das Spiel selbst, (2) das organisierte
//                 Spiel (Turniere, Pro League, Academy), (3) die Spielwelt Pixel Planet und ihre Helden. Ebene 3 ist laut Ashdown Vorgabe
//                 von Mr. Kaboom, der in seiner Spielwelt fast so lebt wie in der Wirklichkeit; sie trägt sie sachlich und ohne Begeisterung vor
//                 („the accuracy is mine, the enthusiasm is on loan“). Stunde 1 ist nur ein ÜBERBLICK (Spielgestalter 14.12.2026): vier Story-Beads
//                 werden bewusst vage angeschnitten, die in kommenden Stunden einzeln als Cutscenes aus Sicht der Heroes gespielt werden:
//                   1 „The Cuteness Wars high above the clouds“ (Marit: „that is my deck“)
//                   2 „The heist that confronted the greatest thieves in the world with a cruel mage's schemes and traps“ (Tobias: Smash and Grab)
//                   3 „The awakening of something in the deepest parts of the oceans“ (Freddie)
//                   4 „The scientific genius that started the greatest Hero's journey of all“ = die Reise von MONIA (Maisie)
//                 Die Stunde endet mit einem Ausblick („Next week we begin properly“). Vage ist gewollt: keine Geheimnisse (Portal, Umbra,
//                 Hale, Chucks Geburtsname). Kleine Wahl nach Ebene 2 (warum hier / kontrolliert er den Lehrplan / schweigen).
// BLEIBT AUS DER ALTEN VORLESUNG (andere Szenen und Figuren beziehen sich darauf; nicht streichen):
//   der Satz „Flavor text is evidence …“, der König, der mit seinem Deck begraben wurde („Forty cards and a crown“, Fiona),
//   der Krieg um ein Fischereirecht (zwanzig Minuten; Hedda fragt nach dem Fisch und bekommt eine Antwort mit Datum, g1),
//   die alte Karte ganz ohne Bild („Somebody meant to paint it later“, Eloise, g3), Trixies Käfer, die Folie vom Ruinenfeld
//   („The surface mosaics are decorative. Probably.“, 46g-lunch), „The island keeps its own counsel“ und die Flag-Zweige
//   umb_rc_notes (der eine Bleistift; TELL ashdown) und umb_rc_ashdown (sie sieht zweimal zur Rückreihe; ashdown_8).
// FLAGS: lore1_why (fragte nach dem Warum der Insel), lore1_checks (fragte, ob Mr. Kaboom den Lehrplan kontrolliert), lore1_quiet (schwieg),
//   lore1_done (Rahmen gelaufen). WISSEN: chuck_7 (die „Crazy Veteran“-Karte und warum Chuck jede neue Karte selbst prüft).
// ACHTUNG (Spielgestalter 14.12.2026): Chucks Geburtsname (Bell) darf hier nie fallen; er ist Inyas Tarnung. Das Spiel ist höchstens 30 Jahre alt.
(function(world, scene){
const HM = (t) => { const p = String(t).split(":"); return (+p[0]) * 60 + (+(p[1] || 0)); };
const F = (k) => (s) => !!(s.flags || {})[k];
const MT = (id) => (s) => !!(s.flags || {})["met_" + id];
const UN = (id) => (s) => !(s.flags || {})["met_" + id];
const WH = (cond, step) => Object.assign({}, step, { when: cond });
const ME = (t) => ({ say: "rowan", text: t });
const N = (t) => ({ text: t });
const TH = (t) => ({ think: t });
const TO = (m) => ({ run: (s) => { if (s.minutes < m) s.minutes = m; } });
const AL = { ashdown: "Woman in a field vest", hedda: "Girl with a scrubbing brush", nathan: "Spiky-haired boy", marit: "Girl with flame-orange tufts",
  tobias: "Broad boy in a gray hoodie", fiona: "Girl in black lace", freddie: "Girl with goggles on her head", maisie: "Girl in welding goggles" };
const SAY = (id, text, extra) => Object.assign({ say: id, alias: AL[id], text }, extra || {});
const HALL_BG = "lecture_hall";

scene("lore1_frame", {
  background: HALL_BG,
  steps: [
    { flag: "lore1_done" },
    TO(HM("09:12")),
    N("The lights go down for the slides. The first one is a title in white on black, LH101, and under it, smaller: THE GAME · ITS PEOPLE · ITS WORLD."),
    SAY("ashdown", "\"Three levels. Please write that down; it will be on the exam in a form you won't recognize.\" A click, and the title becomes a list. \"One: the game itself. Where it came from, and how a pile of printed cards turned into something people cross oceans for.\""),
    WH(MT("nathan"), N("Next to you Nathan has written THREE and drawn a crab beside it. The crab has a clipboard.")),
    SAY("ashdown", "\"Two: the organized game. Tournaments, the league, the professional scene, and this Academy, which is by now part of the history it teaches. I don't love that, but it is true.\""),
    N("Click. A third line, and she reads it in the voice of someone reading out the terms of a warranty."),
    SAY("ashdown", "\"Three: the world the cards show. Its Heroes, its peoples, its history. This level is on the syllabus at the express request of Mr. Kaboom, who lives in that world almost as thoroughly as he lives in this one.\""),
    SAY("ashdown", "A dry pause. \"I will teach it. I will teach it accurately. The accuracy is mine. The enthusiasm is on loan.\""),
    TH("Three levels. I box the third one without quite knowing why."),
    SAY("ashdown", "\"One rule before we start, because it is the whole method. Flavor text is evidence. Weigh it like evidence. The Founder's tales are evidence too.\" A dry pause. \"Of what the Founder believes.\""),
    WH(MT("trixie"), N("Somewhere in the third row a beetle gets loose from a jam jar. Trixie is moved to an aisle seat, very nicely, for everybody's sake.")),
    TO(HM("09:20")),

    // ── Ebene 1: das Spiel ──
    N("Level one. A slide of a harbor in gray weather: crates, a crane, a long hard coastline. It could be any port. She says it isn't."),
    SAY("ashdown", "\"The legend, in one sentence: a young deckhand, a wreck on this island's north shore, a long stretch alone, and a notebook full of drawings that he brought back with him. We will take that legend apart properly in week two. Today you get the outline.\""),
    N("A slide of the ruins field in the island's interior: tiles under grass, a stone avenue, a broken mosaic of somebody in a broad hat walking somewhere with a staff."),
    SAY("ashdown", "\"The island's old art is said to have inspired the Founder.\" She lets the slide stay up a moment longer than it needs to. \"The surface mosaics are decorative. Probably. That's the published view, and it's the one in the exam.\""),
    WH(F("umb_rc_notes"), N("You write it down word for word, including the 'probably', and put a small box round the 'probably'. Down at the front, as she clicks to the next slide, Professor Ashdown's glance passes over the one moving pencil in a hall full of phones.")),
    WH(F("umb_rc_notes"), TELL("ashdown", "rowan_x_handwritten_notes")),
    SAY("ashdown", "\"Thirty years ago the notebook became a printing: the Kaboom Alpha set, run here on this island, on a press you can still walk round. It is the first iteration of the game and, in every way that matters to collectors, a mistake. We will spend a whole week on it.\""),
    N("The next slide is a card from that very first set, with no art at all: a frame, a name, and nothing where the picture ought to be."),
    SAY("ashdown", "\"Somebody meant to paint it later,\" says Professor Ashdown. \"Or never. History is mostly people meaning to do things later.\""),
    SAY("ashdown", "\"After that, the cards did what everything on this coast does: they traveled. On ships, in pockets, losing their corners. Within a few years there were tables in every harbor that took the ferry, and then there were tournaments, which is where a game turns into a history.\""),
    TO(HM("09:38")),

    // ── Ebene 2: das organisierte Spiel ──
    N("Level two. The slides get busier: trophy photographs, a stadium with a lot of flags, a logo you know from the back of your deck box."),
    SAY("ashdown", "\"The first organized tournament is thirty years ago this spring. The first World Championship followed. A company grew up to print the game and run it: Kaboom Entertainment, and its organized-play division, which you will hear blamed for most things.\""),
    SAY("ashdown", "\"And, in time, the Kaboom Pro League. Saturday evenings, streamed, and I am told the Top Deck fills up whatever I say about it, so I will say nothing.\""),
    N("Click. A photograph of this campus from the harbor side: the clock tower, the arena roof, the volcano standing behind everything with its hat of cloud."),
    SAY("ashdown", "\"And then there is us. The Academy was built by the Founder, on the island where the legend begins, to teach the game properly: to play it, to design it, to talk about it for an audience.\""),
    SAY("ashdown", "\"It has a Charter, houses you have been sorted into, and a Ladder that you are all already fretting about. The Ladder is a matter for Professor Santángel and not for history.\""),
    WH(F("umb_rc_ashdown"), N("Twice during the hour she looks up at the back row. Both times, it is when the boy in the corner is looking down.")),
    WH(F("umb_rc_ashdown"), LEARN("ashdown_8")),
    SAY("ashdown", "\"Tournaments are history too, and the Academy's own tournaments, from the first to the one you will sit in this term, have a week of this module to themselves. A history is mostly people sitting down at tables.\" She takes off her glasses. \"Questions about levels one and two. Briefly.\""),
    { choice: [
      { text: "Raise a hand. \"Why here? Why an Academy on this island?\"", steps: [
        ME("\"Why here? Why build an Academy on this island?\""),
        SAY("ashdown", "\"That's outside the syllabus, Mr. Vance.\" Her eyes go to the high windows, and the volcano behind them, and come back. \"The prospectus says: for the quiet. That is true in the way a closed door is quiet. Sit down, please. Write that down, too.\""),
        { flag: "lore1_why" },
        NOTE("ashdown", "At the first Lore lecture, asked her why the Academy stands on this island. She said it was outside the syllabus and looked at the volcano.") ] },
      { text: "Raise a hand. \"Does Mr. Kaboom check what you teach?\"", steps: [
        ME("\"Does Mr. Kaboom check what you teach?\""),
        SAY("ashdown", "\"He reads the syllabus twice a year, in pencil, in the margins.\" She considers a point above your head. \"Last term he wrote 'more sea' beside the whole of week eight. I have not decided whether to act on it.\""),
        N("The hall laughs, and she lets it, which she does not seem to do often."),
        { flag: "lore1_checks" },
        NOTE("ashdown", "At the first Lore lecture, asked whether Mr. Kaboom checks her syllabus. He reads it twice a year and writes in the margins; last term, 'more sea'.") ] },
      { text: "Keep your hand down and write.", steps: [
        TH("I add a fourth line under the three levels. WHY, and a question mark."),
        { flag: "lore1_quiet" } ] }
    ] },
    TO(HM("09:55")),

    // ── Ebene 3: die Welt (nur ein grober Überblick; die Episoden werden in den nächsten Stunden einzeln gespielt) ──
    N("The slide goes completely dark, and then lights up as a single flat square of color, filling the whole screen."),
    SAY("ashdown", "\"Level three. Pixel Planet.\" She does not turn round to look at it. \"Yes. It is square. In the official lore, Pixel Planet is a square planet, like one gigantic pixel. I did not write the lore. I am required to say that with a straight face, and I have practiced.\""),
    N("Somebody in the Rare Hall rows makes a strangled sound and turns it into a cough."),
    SAY("ashdown", "\"Mr. Kaboom's instruction was that this part be taught as the world's own history. As if, in his words, somebody might check.\" She puts a mild stress on 'check', and moves on."),
    SAY("ashdown", "\"There is a reason for that, and it is a Hero card.\" A click. \"Chuck, the Crazy Veteran. A card of the Founder himself, printed by his marketing department while he was at sea. Nobody asked him.\""),
    SAY("ashdown", "\"He has never entirely forgiven them. Since then every card you will ever play was read by him first, and sent back with notes if it did not fit the world.\" The dry pause. \"I have a long list of his corrections. It is a good list. It is also very long.\""),
    LEARN("chuck_7"),
    TO(HM("10:02")),
    TO(HM("10:08")),
    SAY("ashdown", "\"Now the main road. The notebooks are organized in episodes. Mr. Kaboom supplied the titles. I have kept them, under protest, and I will read them as written. Four of them matter today.\""),

    N("The first title comes up in white letters on the square: \"The Cuteness Wars high above the clouds.\""),
    SAY("ashdown", "\"Episode one. 'Cuteness' is the notebooks' word, not mine. The wars were serious; the sources are insistent about that, and equally insistent about the fluff.\""),
    SAY("marit", "\"CUTENESS WARS!\" A hand shoots up before anybody has finished, and two tall tufts of flame-orange hair rise above a row. \"Above the CLOUDS! Professor, forgive me, but that is my deck. That is my deck's autobiography!\""),
    SAY("ashdown", "\"Miss Solberg, I will hold you to that when we get there. I suspect you will be the only person in the hall who has read ahead.\""),
    SAY("hedda", "\"What did they eat? Up there, above the clouds?\""),
    N("Professor Ashdown, who has not been interrupted by anything but enthusiasm all morning, stops, and looks at Hedda for a moment as at a find."),
    SAY("ashdown", "\"Love and admiration.\" She says it exactly as she said the rest. \"The cute creatures live on being adored. They are as cute as they are in order to win as many adoring fans as they can, and they live on the adoration.\""),
    SAY("ashdown", "\"The Cuteness Wars are that contest, made eternal: who is the cutest, and therefore, in the arithmetic of that world, the most powerful.\" A beat. \"Thank you, Miss Njord. That is the first question this year that I did not have to pretend was good.\""),
    SAY("hedda", "\"Hm.\" She writes it down. \"Nobody has to die for it. That is the most reasonable diet I have ever heard of.\""),
    SAY("marit", "\"Love and admiration! That is not a diet, that is a TUESDAY.\" She turns to the row behind her with both hands out, as if for applause. \"I knew it. I have been taking bows at breakfast for years.\""),

    N("Click. The second title: \"The heist that confronted the greatest thieves in the world with a cruel mage's schemes and traps.\""),
    SAY("ashdown", "\"Episode two. A heist. The greatest thieves in the world, a cruel mage, and a house full of his schemes and traps. I will say only that both sides cheated, and that the sources, privately, root for the thieves.\""),
    SAY("tobias", "\"Greatest thieves in the world, yeah?\" From the back, low, with no hand raised. \"Smash and grab. That's my deck, that is. Never heard it put so grand.\""),
    SAY("ashdown", "\"Mr. Crowe, the thieves had a plan. The plan did not last long. What came after is for another week.\""),
    WH(MT("fiona"), N("Two rows ahead of you the stillest person in the hall has stopped being still. Fiona's pen is down, her chin is up, and the silver coffin at her collar is trembling.")),
    WH(UN("fiona"), N("Two rows ahead of you the stillest person in the hall has stopped being still. A girl in black lace has put her pen down, and her chin is up, and the silver coffin at her collar is trembling.")),
    SAY("fiona", "\"Professor.\" The deep voice is a shade too deep, and cracks at the edge. \"A heist. The greatest thieves in the world, and a cruel mage's traps. Is the Princess of Blackport in that one? She is. Tell me she is.\""),
    SAY("ashdown", "\"She is, Miss Blackwood. I wondered who would ask.\" A fraction of a pause. \"I will say only that she was the one person in that house who profited from every trap.\""),
    SAY("fiona", "\"Profited.\" She says it the way other people say a name. Then, much higher and much faster, in a voice you have never heard from her: \"Oh, that is SO —\" She clears her throat. The deep voice comes back. \"How very instructive.\""),
    SAY("fiona", "\"And the other one. The Vessel.\""),
    SAY("ashdown", "\"That is a question for a later week, Miss Blackwood.\" The way she says 'later' sounds like a promise and a warning at once."),
    WH(F("fiona_blackport"), TH("She told me on the ferry which of the two she chose to be. I don't think anyone ever told her the Princess had a story.")),
    TO(HM("10:16")),

    N("Click. The third: \"The awakening of something in the deepest parts of the oceans.\""),
    SAY("ashdown", "\"Episode three. The awakening of something, in the deepest parts of the oceans. The sources are unusually reticent as to what. I find that restful.\""),
    SAY("freddie", "\"SOMETHING?!\" A pair of goggles shoots up from the back rows. \"What KIND of something?! How deep?! Is it bigger than a whale?\" A pause. \"It's bigger than a whale. Is it? I'll draw it both ways.\""),
    SAY("ashdown", "\"Miss Camara, if I knew, I would be insufferable. Sit down, please, before it wakes up.\""),

    N("Click. The fourth title comes up slower than the others, as if the slide had thought about it: \"The scientific genius that started the greatest Hero's journey of all.\""),
    SAY("ashdown", "\"Episode four. A scientific genius, and what they started: the greatest Hero's journey of all. 'Greatest' is the Founder's word. For once the sources agree with him, which makes me nervous.\""),
    SAY("maisie", "\"A genius, eh?\" Her goggles are up and her hand is up, with a wrench still in it. \"Hold that a sec. What did they build, love? Owt good?\""),
    SAY("ashdown", "\"You will have to wait for that, Miss Voltage. The journey itself is Monia's.\""),
    TH("Monia. I know the name. Everybody who has ever played this game knows the name. I never thought of her as somebody with a history."),
    SAY("ashdown", "\"The coolest girl Pixel Planet ever saw. That is the phrase; it is not mine.\" She sounds like someone handing over a document she hasn't signed. \"The word 'cool' appears eleven times a page in the literature around her. I have counted. It is not a historical term.\""),
    TO(HM("10:24")),

    // ── Ausblick ──
    N("She switches the projector off. The square goes out, and the hall is just a hall again, with windows."),
    SAY("ashdown", "\"That is level three: a map with four marks on it. You have now seen a few rough events and nothing more, and I have told you almost nothing you can use in an exam. That was the intention.\""),
    SAY("ashdown", "\"Next week we begin properly. Not with slides. With the people in them.\" She caps her pencil. \"One last note on method: the island keeps its own counsel. So should a good historian, until she has two sources.\""),
    TO(HM("10:28"))
  ]
});
})(defineWorld, defineScene);
</script>
