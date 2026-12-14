<script>/* 56a-lore-class.js */
// LORE & HISTORY (LH101), STUNDE 1 (Tag 3, Mittwoch 09:00–10:30): DER RAHMEN. Spielgestalter 14.12.2026.
// Der Namensaufruf (umb_rollcall in 56-arc1-closed.js) bleibt; ab 09:12 ruft er hier `lore1_frame` auf (früher: erzählte Vorlesung in einem Block).
// AUFBAU:
//   lore1_frame   Ashdown erklärt, dass das Modul die Geschichte des Spiels auf DREI Ebenen erzählt: (1) das Spiel selbst, (2) das organisierte
//                 Spiel (Turniere, Pro League, Academy), (3) die Spielwelt Pixel Planet und ihre Helden. Ebene 3 ist laut Ashdown Vorgabe
//                 von Mr. Kaboom, der in seiner Spielwelt fast so lebt wie in der Wirklichkeit; sie trägt sie sachlich und ohne Begeisterung vor
//                 („the accuracy is mine, the enthusiasm is on loan“). Vage ist gewollt: keine Geheimnisse (Portal, Umbra, Hale, Chucks
//                 Geburtsname). Kleine Wahl nach Ebene 2 (warum hier / kontrolliert er den Lehrplan / schweigen).
//   lore1_monia   Platzhalter für die Monia-Geschichte (Visual Novel mit animierten Idle-Sprites; schreibt der Spielgestalter selbst, kleinteilig,
//                 OPEN O-193). Bis dahin: eine kurze Brücke bis zur Glocke.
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
const WH = (cond, step) => Object.assign({}, step, { when: cond });
const ME = (t) => ({ say: "rowan", text: t });
const N = (t) => ({ text: t });
const TH = (t) => ({ think: t });
const TO = (m) => ({ run: (s) => { if (s.minutes < m) s.minutes = m; } });
const AL = { ashdown: "Woman in a field vest", hedda: "Girl with a scrubbing brush", nathan: "Spiky-haired boy" };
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

    // ── Ebene 3: die Welt ──
    N("The slide goes completely dark, and then lights up as a single flat square of color, filling the whole screen."),
    SAY("ashdown", "\"Level three. Pixel Planet.\" She does not turn round to look at it. \"Yes. It is square. In the official lore, Pixel Planet is a square planet, like one gigantic pixel. I did not write the lore. I am required to say that with a straight face, and I have practiced.\""),
    N("Somebody in the Rare Hall rows makes a strangled sound and turns it into a cough."),
    SAY("ashdown", "\"Mr. Kaboom's instruction was that this part be taught as the world's own history. As if, in his words, somebody might check.\" She puts a mild stress on 'check', and moves on."),
    N("What follows is the flattest hour of lecturing you have ever sat through, and it is gripping. She never raises her voice. She says 'it is recorded that' and 'the sources are agreed' as if each one cost her a small coin. And the people she describes sit up in the dark, one after another, as if they had been waiting."),
    N("A dead king, buried with his deck, whom she makes sound like a man you could have had a drink with. Forty cards and a crown; the cards, she notes, were in better repair than the king."),
    N("A war that started over a fishing right, which gets twenty minutes, until Hedda puts up her hand."),
    SAY("hedda", "\"Which fish?\""),
    N("Professor Ashdown, who has not been interrupted once all morning, stops, and looks at Hedda for a moment as at a find. Then she answers, properly: a date, a river, and the name of a rather small fish."),
    SAY("ashdown", "\"Thank you, Miss Njord. That is the first question this year that I did not have to pretend was good.\""),
    TO(HM("10:12")),
    SAY("ashdown", "\"There is one more thing about level three, and it is the reason this world is as consistent as it is.\" A click: a Hero card. \"Chuck, the Crazy Veteran. A card of the Founder himself, printed by his marketing department while he was at sea. Nobody asked him.\""),
    SAY("ashdown", "\"He has never entirely forgiven them. Since then every card you will ever play was read by him first, and sent back with notes if it did not fit the world.\" The dry pause again. \"I have a long list of his corrections. It is a good list. It is also very long.\""),
    LEARN("chuck_7"),
    SAY("ashdown", "\"I'll tell you what the sources say. Where they disagree, I will say so. The island keeps its own counsel.\" She looks up at the back row, and then, quite deliberately, doesn't. \"So should a good historian, until she has two sources.\""),
    TO(HM("10:16")),
    N("The square goes dark. In its place a single name, white letters on black, and under it, smaller, two more words: COOL RESCUER."),
    SAY("ashdown", "\"Of all the people of Pixel Planet, the Founder's notebooks come back to one girl again and again. The coolest girl Pixel Planet ever saw. That is the phrase; it is not mine.\" She sounds like someone handing over a document she hasn't signed. \"Her name was Monia.\""),
    SAY("ashdown", "\"The word 'cool' appears eleven times a page in the literature around her. I have counted. It is not a historical term.\" She sets the clicker down, picks it up again. \"Let us begin.\""),
    { scene: "lore1_monia" }
  ]
});

// PLATZHALTER: Hier schreibt der Spielgestalter die Monia-Geschichte (Visual Novel; Porträts = animierte Idle-Sprites von Heroes und
// Creatures; Effekte und Eingaben nur auf Anforderung). Bis dahin eine kurze Brücke, damit die Stunde bis zur Glocke trägt (OPEN O-193).
scene("lore1_monia", {
  background: HALL_BG,
  steps: [
    N("The story of Monia takes the rest of the hour. She tells it the way she told the king and the fish: flat, dated, exact."),
    TH("Somewhere in the second slide I stop looking for the places where she is only reading."),
    { flag: "lore1_monia_started" },
    TO(HM("10:28"))
  ]
});

})(defineWorld, defineScene);
</script>
