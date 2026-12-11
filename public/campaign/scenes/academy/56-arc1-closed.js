// Pixel Academy — Kampagne, Tag 1 (Überfahrt und Ankunft auf Caldera Key).
// Stand aus dem Artefakt „Academy Playtest“. Dieser Unterordner wird vom Story-Modus (app-campaign.jsx) NICHT geladen; spielbar ist die Academy als eigener Modus unter public/academy/ (Quelle: academy/, Einstieg app-academy.jsx).
// Beim Übertragen: helpers.story (= { world, scenes }) und helpers.data (Personen, Bezeichnungen; siehe data.json) muss der Lader bereitstellen;
// io.popup({ type: 'aff' | 'met' | 'deck', … }) ist optional (ohne es entfallen nur die Einblendungen).
// Der Runner muss Texte als Funktion erlauben (text: (s) => …, ausgewertet mit dem Spielstand) und beim card-Schritt die Seltenheit (rarity) beachten; s.deck = Rowans aktuelles Deck, s.owned = Sammlung je Seltenheit.
const STORY = helpers.story, DATA = helpers.data;
const { AFF, MET, DECK, NOTE, REL, PHOTO, DECKCOUNT, WORDS, ALPHA, CHAL, CHALLENGE, CHAL_ASK, CHAL_PORCH, CHAL_OPEN, LEARN, TELL, WITNESS, FEEL, KNOWS, HEARD, OPINION, BOND, BONDV, ROWAN_BED, ROWAN_BED_SPOT } = helpers;
// ARC 1 „KEEP OFF“, BEWEGUNG I „CLOSED“ UND ANFANG VON „ROPE“ (Planung: scratchpad arc1_umbra.md, Abschnitt 4, S04–S11).
// Akt-1-Grenzen gelten: nichts Kosmisches, niemandem geschieht etwas, Umbra House bleibt für die Schule eine Kuriosität.
// KANON v2 (plot.CANON.umbraHouse/umbraRevival, Spielgestalter 8.12.2026: „keine Widersprüche“): Das Haus wird dieses Jahr wiederbelebt.
//   Außen ist seit dem Sommer Baustelle: Gerüst an der Südfront, Bautrupp vom Festland werktags 07:00–15:00 (UMB_WORKMEN), Bauschild,
//   Container, Mischer unter der Plane, Bauzaun aus Stahlgittern um den alten Maschendraht; an der Seite ohne Gerüst sind die Fenster
//   noch vernagelt. INNEN ist nichts angerührt: die Arbeiter dürfen nicht hinein („Inside's Mr. Kaboom's“), Mr. Grieve hat die
//   Schlüssel und sieht abends nach (das Licht). Offiziell: das Haus war wegen „structural damage“ zu; der Unfall von vor neun Jahren
//   (Höhleneinsturz bei einer genehmigten Vermessung in den Lavaröhren, neun Tote: Prof. Hale und acht Umbra-Schüler, keine Leichen)
//   wird nicht laut gesagt. Niemand ist zurückgekommen (früher: „vier kamen zurück“ – gilt nicht mehr). Gerücht in Akt 1: ein Elitehaus
//   mit schwarzen Kragen, für wen, sagt keiner.
// Host-Regel: niemand aus der Bungalow-Reihe wird hervorgehoben oder beschützt; Ed bleibt komisch und auf Augenhöhe.
//
// SO IST ES EINGEHÄNGT (Ereignisse über W.events, Stellen über window.ppSpotProviders, Figuren als Szenen-Objekte; die Tagespläne in
// 91-ambient.js und die Plätze der g-Dateien weichen automatisch, solange hier dieselbe Figur steht):
//   S04 umb_rollcall      Tag 3 (Mi), erste Lore-&-History-Stunde, Lecture Hall 09:00–10:30. Unterricht gibt es sonst noch nicht; diese
//                         Datei liefert dafür die Stunde selbst. Glocke 08:40–09:00 überall (umb_lore_bell: hingehen/schwänzen), danach bis
//                         10:00 umb_lore_late (zu spät: kein Namensaufruf, Ed flüstert es nach). Die Saaltür bleibt laut 91 zu; man kommt
//                         über die Glocke hinein (wie or_bell). Ende 10:31 vor der Tür am Quad. Ersatz für Schwänzer: Eds Zeile in g2 (liest
//                         scenesDone.umb_rollcall).
//   S05 umb_vicar_walk    ab Tag 3, werktags 07:00–07:40 auf dem Quad: der Rundgang der Kanzlerin; einmal wiederholbar (umb_vicar_walk2,
//                         an einem späteren Tag).
//   S06 umb_fence         ab Tag 4, 08:00–18:00, Umbra Heights: Stelle „The gate in the fence“ (umbra 22/30). Begleitung: Ed (mit
//                         talk_ed_buddy: wartet Tag 4/5/7 11–13 selbst am Zaun, umbra 19/31, umb_fence_ed; sonst kommt er nach, wenn er gerade
//                         nirgends auf der Karte steht), Leona (Zuneigung ab 3, nur wenn sie nirgends steht) oder Teobalt (steht
//                         Tag 4–7, 14:00–17:00 selbst unten am Tor, umbra 27/30; Ansprechen spielt umb_fence_teobalt).
//   S07 umb_yearbook      ab Tag 4, Bibliothek (offen 08–22): Stelle „The yearbooks, west window“ (campus_core__0 1/7); im selben Gang der
//                         Caldera Courier; wer ihn auslässt, findet später die Stelle „Bound volumes of the Courier“ (3/14).
//   S08 umb_conservation  ab Tag 4 nachmittags (12–22) mit umb_yearbook_seen: Stelle „The card catalog“ (19/5); Tariq nur, wenn er gerade
//                         an der Archivtür steht (g6: werktags 14–18, Wochenende ab Tag 8 11–15), sonst später über „The Card Archive door“ (8/10).
//   S09 umb_chuck_roof    Tag 5 (Fr), Card Design Basics im Design Lab 09:00–10:30 (Glocke umb_design_bell, umb_design_late wie S04);
//                         die Frage nach Umbra House am Ende der Stunde (nur mit or_umbra_seen bzw. Wissen um das Haus). Ersatz ab Tag 15:
//                         Story Hour (montags 15:00–16:45, Chucks Werkstatt), Stelle „Ask Chuck about Umbra House“ (campus_east__2 12/5).
//   S10 umb_mulligan      Samstag Tag 6 (18:00–18:30, vor dem Night Market) sowie Tag 13 und 20 (18:00–21:30): Viktor an der Bar der
//                         Mulligan (harbour__1 7/4), Josie dahinter (ihr Platz aus g7). Ansprechen spielt umb_mulligan, danach umb_mulligan_again.
//   S11 umb_pawn          ab Tag 6, Di–Sa 10–17 (Öffnungszeiten in 91-ambient.js): Stelle „The counter“ im Pfandhaus (town_north__3 10/5).
//                         Der Pfandleiher hat keine Grafik und nennt keinen Namen (Bibel). Ein Duell um die Karte gibt es in Akt 1 NICHT.
//
// FLAGS (Abschnitt 7.3): umb_rc_ashdown, umb_rc_viktor (S04) · umb_fence_seen, umb_fence_cut_seen, umb_rattled, umb_ed_kept_out (S06) ·
//   umb_yearbook_seen, umb_yearbook_copied, umb_courier_index (S07) · umb_tariq_told (S08, löst S22 aus) · umb_mulligan_sign,
//   umb_josie_question, umb_josie_barred (S10) · umb_ferry_stub (S11).
//   Intern/zusätzlich: umb_lore_attended, umb_lore_late, umb_lore_skip, umb_rc_notes, umb_rollcall_done · umb_vw1, umb_vw2, umb_vw_asked ·
//   umb_fence_roof, umb_fence_walked · umb_yearbook_exact (S17: „You put it back the way you found it.“), umb_yearbook_shirin ·
//   umb_catalog_seen, umb_tariq_last · umb_design_attended, umb_design_late, umb_design_skip, umb_chuck_asked, umb_chuck_pressed,
//   umb_chuck_typo, umb_chuck_forwhom ("For whoever's ready."; noch nirgends gelesen, für Chucks Anwerbung) · umb_mulligan_done, umb_josie_jacket_seen · umb_pawn_seen. Vars: umb_with (Begleitung am Zaun), umb_vw_day,
//   umb_josie_barred_day (der Monat Sperre der Bibel).
// FAKTEN: data/knowledge/k47.json (neu: ashdown_x_hale_pause, viktor_x_watches_ashdown, rowan_x_umbra_fence, teobalt_x_measured_umbra,
//   rowan_x_yearbook_cut, rowan_x_courier_index, tariq_x_conservation, chuck_x_umbra_roof, josie_x_doubles_viktor,
//   pawnbroker_x_four_on_the_boat). Aus der Tour (k46) nur gelernt: teobalt_x_rarity_houses, baylee_x_roof_straight (gelesen).
(function(world, scene){
const W = STORY.world, L = W.locations;
const HM = (t) => { const p = String(t).split(":"); return (+p[0]) * 60 + (+(p[1] || 0)); };
const DOW = (s) => ((s.day - 1) % 7 + 7) % 7, MON = 0, TUE = 1, WED = 2, THU = 3, FRI = 4, SAT = 5;
const F = (k) => (s) => !!(s.flags || {})[k], NF = (k) => (s) => !(s.flags || {})[k];
const MT = (id) => (s) => !!(s.flags || {})["met_" + id], UN = (id) => (s) => !(s.flags || {})["met_" + id];
const AND = (...f) => (s) => f.every(g => g(s)), OR = (...f) => (s) => f.some(g => g(s)), NOT = (f) => (s) => !f(s);
const AF = (s, id) => (s.vars || {})["aff_" + id] || 0;
const DONE = (id) => (s) => !!(s.scenesDone || {})[id];
const WH = (cond, step) => Object.assign({}, step, { when: cond });
const ME = (t) => ({ say: "rowan", text: t });
const N = (t) => ({ text: t });
const TH = (t) => ({ think: t });
const TO = (m) => ({ run: (s) => { if (s.minutes < m) s.minutes = m; } });
const AL = { vicar: "Woman in a navy suit", chuck: "Old man with a sailor's tan", josie: "Woman with red hair", tariq: "Young man with cotton gloves",
  shirin: "Girl at the tutor desk", teobalt: "Boy with a clipboard", ed: "Boy in a battered hat", viktor: "Man with a compass", leona: "Girl with a satchel",
  ashdown: "Woman in a field vest", baylee: "Very tall boy in a straw hat", nathan: "Spiky-haired boy", tomi: "Boy in a yellow bandana", junho: "Boy with a neat fringe",
  freddie: "Girl with goggles on her head", trixie: "Girl with cupped hands", livvie: "Girl with a clipboard", dmitri: "Boy under a blanket", hedda: "Girl with a scrubbing brush",
  noor: "Girl with a rulebook", fiona: "Girl in black lace", inya: "Girl with the bunny clip", teo: "Boy with a clipboard" };
const ALIAS = (id) => (typeof DATA !== "undefined" && DATA.alias && DATA.alias[id]) || AL[id] || "Somebody";
const SAY = (id, text, extra) => Object.assign({ say: id, alias: AL[id], text }, extra || {});
// Wo steht eine Figur gerade auf der Karte (06-talk.js)? null = nirgends sichtbar.
const PLACE = (id, s) => { try { return STORY.talkHelp && STORY.talkHelp.place ? STORY.talkHelp.place(id, s) : null; } catch (e) { return null; } };
const AMB = (id, s) => { try { return STORY.ambient && STORY.ambient.at ? STORY.ambient.at(id, s) : null; } catch (e) { return null; } };
// Rowan weiß, dass es Umbra House gibt und dass es zu ist (Tour, Saal, Gerücht)
const UMB_SEEN = (s) => !!(s.flags || {}).or_umbra_seen || KNOWS(s, "tavita_x_umbra") || KNOWS(s, "vicar_x_umbra_closed");
const SURNAME = (s) => String(((s.vars || {}).pl) || "Carter").trim() || "Carter";
const BEFORE_HALE = (s) => SURNAME(s).localeCompare("Hale", "en", { sensitivity: "base" }) < 0;
const VIK = "[[viktor|the man with the compass]]";

// ═════════════════════ S04 · LORE AND HISTORY, DIE ERSTE STUNDE (Tag 3, Mittwoch) ═════════════════════
const HALL_BG = "lecture_hall";
const IN_HALL = (s) => s.location === "lecture_hall";
const NEAR_HALL = (s) => ["quad", "clock_tower", "library", "lecture_hall", "faculty_wing", "classroom"].indexOf(s.location) >= 0;
// Von irgendwo in den Saal: vom Quad zwei Minuten, sonst acht
const INTO_HALL = (min) => [
  { run: (s) => { s.minutes = Math.max(min || 0, s.minutes + (NEAR_HALL(s) ? 2 : 8)); s.location = "lecture_hall"; } },
  { mapTo: ["campus_core__1", 12, 14] } ];

scene("umb_lore_bell", {
  steps: [
    { when: (s) => s.location === "quad" || s.location === "clock_tower", jump: "quad" },
    TH("A bell from up the hill: twenty to nine. Lore and History, nine o'clock, the Lecture Hall."),
    { jump: "ask" },
    { label: "quad" },
    N("The clock tower rings twenty to nine, and the Quad tips toward the Lecture Hall: first-years with new timetables held out in front of them like maps, upper-years with coffee who know the way and are in no hurry."),
    WH(MT("nathan"), SAY("nathan", "\"Lore! First proper class! I've got three pencils! Baylee's got none, he says he'll remember it!\"")),
    { label: "ask" },
    { choice: [
      { text: "Go up to the Lecture Hall.", steps: [{ flag: "umb_lore_go" }] },
      { text: "Skip it. It's only history.", steps: [TH("Two hours in the dark with somebody else's slides. History will keep. That's the whole point of it."), { flag: "umb_lore_skip" }] }
    ] },
    WH(F("umb_lore_go"), N("Up the path, past the lamp posts, in at the tall doors with the rest of the first year.")),
    ...INTO_HALL(HM("08:55")).map(x => WH(F("umb_lore_go"), x)),
    WH(F("umb_lore_go"), { scene: "umb_rollcall" })
  ]
});
scene("umb_lore_late", {
  steps: [
    TH("Lore and History started at nine. Up on the hill the Lecture Hall doors are shut, with the whole first year behind them."),
    { choice: [
      { text: "Go anyway. Late still counts for something.", steps: [{ flag: "umb_lore_go" }] },
      { text: "Let it go.", steps: [TH("Whoever stays away misses it. Today that's me."), { flag: "umb_lore_skip" }] }
    ] },
    WH(F("umb_lore_go"), N("You go up the hill at a pace that isn't quite running.")),
    ...INTO_HALL(0).map(x => WH(F("umb_lore_go"), x)),
    WH(F("umb_lore_go"), { scene: "umb_rollcall" })
  ]
});

scene("umb_rollcall", {
  background: HALL_BG,
  steps: [
    { flag: "umb_lore_attended" },
    { run: (s) => { s.location = "lecture_hall"; } },
    { when: (s) => s.minutes > HM("09:03"), jump: "late" },
    TO(HM("08:58")),
    N("The Lecture Hall again, but smaller without the staff in a row along the front and the hologram table dark in its pit. The first-years fill the bottom tiers by habit, by collar, more or less. Nobody told them to. Nobody tells anybody here anything twice."),
    WH(MT("nathan"), N("Nathan has saved you a seat with his whole body. Baylee sits on his other side with his hat on his knee and no pencil at all.")),
    N("At one minute to nine Professor Ashdown comes down the side steps: field vest, a register under her arm, a pencil through the knot of her hair and a second behind her ear, for emergencies."),
    SAY("ashdown", "\"Good morning. Lore and History of the Game. I take a register, on paper, every week. You'll find I'm the only one who does. Answer to your surname, please, and don't be witty; somebody always is, and it's never as good as they hope.\""),
    N("She reads it the way you'd read a tide table you've known for years: quick, dry, looking up for every answer. Each face gets a short, level look, as if she were fitting it to its name and filing it."),
    N("\"Abernathy.\" \"Present and accounted for,\" in a radio baritone, and then, hearing himself, a much smaller \"…here.\" \"Al-Sayed.\" \"Present.\" Exactly on the half-second. \"Bell.\" \"Here,\" flat, from the girl with the bunny clip. \"Blackwood.\" \"Present,\" as though it were a vow."),
    WH(BEFORE_HALE, N("\"Vance.\" Your own name, in her voice. \"Here.\" She looks up at you exactly as long as she looked at the others, and not a moment longer, and down again.")),
    N("\"Fullington.\" \"Here.\" Somewhere in the Rare Hall rows a pencil writes down the time."),
    N("\"Hale.\""),
    N("The pencil stops. Not for long. A finger's width above the paper, for one breath, and in the gap you can hear the ventilation, and a gull somewhere out over the Quad."),
    SAY("ashdown", "\"Hale, V.\""),
    N("From the very back row, from a corner seat where nobody was sitting a minute ago:"),
    SAY("viktor", "\"Present.\""),
    N("She doesn't look up. She makes the mark, and reads the next name too fast."),
    SAY("ashdown", "\"Halvorsen.\" A beat. \"Helical —\""),
    SAY("baylee", "\"Here.\" Unhurried, a line too late. Then, because she is already one further on, louder, to the back of her register: \"HERE.\""),
    N("A few people laugh. Professor Ashdown goes back up a line and ticks him, very neatly, and reads on down the alphabet at an ordinary speed."),
    WH(NOT(BEFORE_HALE), N("\"Vance.\" \"Here.\" She looks up at you exactly as long as she looked at the others, and not a moment longer.")),
    { choice: [
      { text: "Watch Professor Ashdown.", steps: [
        TH("She looked up for everybody. Everybody but him. She marked him present without looking up."),
        { flag: "umb_rc_ashdown" }, LEARN("ashdown_x_hale_pause"),
        NOTE("ashdown", "At the first Lore roll call she stopped at the name Hale, didn't look up, and read the next name too fast.") ] },
      { text: "Watch the boy at the back.", steps: [
        N("[[viktor|The boy in the corner seat]] isn't looking at the screen, or at his notebook, or at anybody else. He is looking at her: steadily, without blinking much, the way you'd take a bearing on a landmark before the fog comes in."),
        { flag: "umb_rc_viktor" }, LEARN("viktor_x_watches_ashdown"),
        WH(MT("viktor"), NOTE("viktor", "Came to the first Lore class, sat in the back corner, and watched Professor Ashdown, not the slides.")) ] },
      { text: "Get your pencil out. Take notes.", steps: [
        N("You write the date at the top of a clean page, and LORE & HISTORY, and underline it. Around you thirty-seven phones come up for the first slide."),
        { flag: "umb_rc_notes" }, LEARN("rowan_x_handwritten_notes") ] }
    ] },
    { jump: "lecture" },

    // ── zu spät ──
    { label: "late" },
    { flag: "umb_lore_late" },
    N("You slip in at the back doors. Down at the front Professor Ashdown is at the end of the alphabet with her register, and every head that turns to look at the door turns back at once, as if it had been told."),
    SAY("ashdown", "\"Mr. Vance. You're on my register. You're now also on it with a small dot in pencil.\" Not unkindly. \"The dot means late. Three dots mean we talk. Sit anywhere.\""),
    N("Anywhere is the back row. It is empty except for one other person, in the far corner seat, with a compass on the desk in front of him."),
    WH(MT("viktor"), SAY("viktor", "\"Mm.\" A nod, exactly one. Then back to the front.")),
    { choice: [
      { text: "Watch Professor Ashdown.", steps: [
        N("She lectures to every row in the hall but this one. Twice she looks up at the back, and both times it's when the boy in the corner has bent over his compass."),
        { flag: "umb_rc_ashdown" }, LEARN("ashdown_8") ] },
      { text: "Watch the boy in the corner.", steps: [
        N("He isn't looking at the slides. He's looking at her, the way you'd take a bearing on a landmark."),
        { flag: "umb_rc_viktor" }, LEARN("viktor_x_watches_ashdown") ] },
      { text: "Get your pencil out. Take notes.", steps: [
        N("You find a clean page and start halfway through a sentence about a fishing right."),
        { flag: "umb_rc_notes" }, LEARN("rowan_x_handwritten_notes") ] }
    ] },

    // ── die Stunde ──
    { label: "lecture" },
    TO(HM("09:12")),
    N("The lights go down for the slides. It's a good lecture; you notice that about halfway through, which is how you notice a good lecture."),
    N("A dead king, buried with his deck, whom she makes sound like a man you could have had a drink with. A war that started over a fishing right, which gets twenty minutes, until Hedda puts up her hand and asks about the fish."),
    N("An old card from the very first set, with no art at all: a frame, a name, and nothing where the picture ought to be. \"Somebody meant to paint it later,\" says Professor Ashdown. \"Or never. History is mostly people meaning to do things later.\""),
    SAY("ashdown", "\"Flavor text is evidence. Weigh it like evidence. The Founder's tales are evidence too.\" A dry pause. \"Of what the Founder believes.\""),
    WH(MT("trixie"), N("Somewhere in the third row a beetle gets loose from a jam jar. Trixie is moved to an aisle seat, very nicely, for everybody's sake.")),
    N("Then a slide of the ruins field in the island's interior: tiles under grass, a stone avenue, a broken mosaic of somebody in a broad hat walking somewhere with a staff."),
    SAY("ashdown", "\"The surface mosaics are decorative. Probably.\" She lets the slide stay up a moment longer than it needs to. \"That's the published view, and it's the one in the exam.\""),
    WH(F("umb_rc_notes"), N("You write it down word for word, including the 'probably', and put a small box round the 'probably'. Down at the front, as she clicks to the next slide, Professor Ashdown's glance passes over the one moving pencil in a hall full of phones.")),
    WH(F("umb_rc_notes"), TELL("ashdown", "rowan_x_handwritten_notes")),
    WH(F("umb_rc_ashdown"), N("Twice during the hour she looks up at the back row. Both times, it is when the boy in the corner is looking down.")),
    WH(F("umb_rc_ashdown"), LEARN("ashdown_8")),
    N("She ends on the island itself: \"The island keeps its own counsel. So should a good historian, until she has two sources.\" Two rows in front of you, somebody writes that down twice."),
    TO(HM("10:30")),
    N("The bell. The lights come up. Thirty-eight people discover they have legs."),
    WH(OR(F("umb_rc_viktor"), F("umb_lore_late")), N("The corner seat at the back is empty. You didn't see him go. Nobody did; that seems to be the idea.")),
    WH(AND(NF("umb_rc_viktor"), NF("umb_lore_late")), N("When you look round, the back row is empty. Whoever was in the corner has gone without anybody seeing.")),
    // Zu spät gekommen: Ed hat den Namensaufruf gehört (wie seine Ersatzzeile in g2)
    WH(AND(F("umb_lore_late"), MT("ed"), MT("viktor")), SAY("ed", "On the steps outside, Ed catches your sleeve, delighted. \"You MISSED the register! She said Viktor's name like it was HOT. Like a pan handle! Then she said Baylee's twice.\" He considers. \"No, Baylee said Baylee's twice.\"")),
    WH(AND(F("umb_lore_late"), MT("ed"), MT("viktor")), LEARN("ashdown_x_hale_pause")),
    { flag: "umb_rollcall_done" },
    { goto: "quad" },
    { run: (s) => { s.location = "quad"; s.minutes = Math.max(s.minutes, HM("10:31")); } },
    { mapTo: ["campus_core", 15, 14] }
  ]
});

// ═════════════════════ S05 · DER RUNDGANG DER KANZLERIN (ab Tag 3, werktags 07:00–07:40, Quad) ═════════════════════
const WEEKDAY = (s) => s.day >= 3 && DOW(s) <= FRI;
scene("umb_vicar_walk", {
  background: "quad",
  steps: [
    { flag: "umb_vw1" }, { run: (s) => { s.vars.umb_vw_day = s.day; } },
    N("Seven o'clock, and the Quad belongs to the sprinklers and one other person."),
    N((s) => (s.flags.met_vicar ? "The Chancellor" : "A tall woman in a navy suit") + " walks the colonnade at an unhurried, exact pace, a small black notebook open in one hand."),
    N("At a cracked flagstone she stops, looks at it as if it had said something rude, and writes. A lamp with a dead bulb: she writes. A bench with one slat loose: she presses it with two fingers, and writes."),
    N("At the north end the path turns toward the library, and beyond the library roof the ridge stands up dark against the morning. Umbra House sits on it, sharp and black in the low sun, its south front caged in scaffolding. Even at this hour a radio is going up there, and the first hammer."),
    N("She turns her shoulder to it. Not much. The way you turn from an acquaintance across a street when you have decided, quite calmly, not to say good morning. Then she writes something about the bench."),
    LEARN("vicar_7"),
    WH(MT("vicar"), NOTE("vicar", "Walks the Quad at seven with a notebook, writing down every cracked flagstone. Never looks at Umbra House, or its scaffolding, when she passes it.")),
    { choice: [
      { text: "\"Good morning, Chancellor.\"", steps: [ME("\"Good morning, Chancellor.\""),
        SAY("vicar", "\"Mr. Vance.\" A glance, from the notebook to you and back. \"You're up. Good.\""),
        N("She makes a small mark in the book. It may be the bench. It may be you.") ] },
      { text: "\"What are they doing to Umbra House?\"", when: UMB_SEEN, steps: [ME("\"What are they doing to Umbra House?\""),
        N("She doesn't follow your look up the hill. She doesn't need to; she knows which building, and she knows the hammer."),
        SAY("vicar", "\"Works. The works are the Founder's business. The position is: it is closed to students. That is the whole of the position.\""),
        N("She walks on. The notebook does not come out again until the library steps."),
        { flag: "umb_vw_asked" }, LEARN("vicar_dislike_3"),
        AFF("vicar", -1, "Asked about Umbra House") ] },
      { text: "Say nothing. Just watch her go.", steps: [
        TH("She stopped for a crack the width of a hair. She walked straight past a whole house with men on the roof.") ] }
    ] },
    { time: 5 }
  ]
});
scene("umb_vicar_walk2", {
  background: "quad",
  steps: [
    { flag: "umb_vw2" },
    N("Seven o'clock again, and the Chancellor again, on the same round at the same pace: flagstone, lamp, bench, a drain this time, and the black notebook."),
    N("At the north end she turns her shoulder to the ridge exactly as before, to the same degree, as if it were a step in a drill. Up there the radio is already going."),
    { choice: [
      { text: "\"Good morning, Chancellor.\"", steps: [ME("\"Good morning, Chancellor.\""),
        SAY("vicar", (s) => "\"Mr. Vance. " + (s.day - ((s.vars || {}).umb_vw_day || 0) <= 6 ? "Twice in a week." : "Again.") + "\" Something that might, in better light, be approval. \"Keep it up.\"") ] },
      { text: "\"Has the position on Umbra House moved at all?\"", when: F("umb_vw_asked"), steps: [ME("\"Has the position on Umbra House moved at all?\""),
        SAY("vicar", "\"Positions do not move, Mr. Vance. That is what makes them positions.\" She closes the notebook. \"You asked me that already. I remember who asks me things.\""),
        AFF("vicar", -1, "Asked about Umbra House twice") ] },
      { text: "\"What are they doing to Umbra House?\"", when: AND(UMB_SEEN, NF("umb_vw_asked")), steps: [ME("\"What are they doing to Umbra House?\""),
        SAY("vicar", "\"Works. The works are the Founder's business. The position is: it is closed to students. That is the whole of the position.\""),
        N("She walks on."),
        { flag: "umb_vw_asked" }, LEARN("vicar_dislike_3"), AFF("vicar", -1, "Asked about Umbra House") ] },
      { text: "Watch her pass the north end.", steps: [
        TH("Same place, same turn of the shoulder. You could set a watch by the not-looking.") ] }
    ] },
    { time: 5 }
  ]
});

// ═════════════════════ S06 · AM ZAUN (ab Tag 4, 08:00–18:00, Umbra Heights) ═════════════════════
const FENCE_OPEN = (s) => s.day >= 4 && s.minutes >= HM("08:00") && s.minutes < HM("18:00");
const TEO_HERE = (s) => s.day >= 4 && s.day <= 7 && s.minutes >= HM("14:00") && s.minutes < HM("17:00") && !KNOWS(s, "teobalt_x_measured_umbra");
const WITH = (id) => (s) => (s.vars || {}).umb_with === id;
// Kanon v2: der Bautrupp vom Festland arbeitet werktags 07:00–15:00 außen am Haus (Gerüst, Dach, Fenster); hinein darf er nicht
const UMB_WORKMEN = (s) => DOW(s) <= FRI && s.minutes >= HM("07:00") && s.minutes < HM("15:00");
const FENCE_LEFT = (s) => !F("umb_fence_walked")(s) || !F("umb_rattled")(s) || !F("umb_fence_roof")(s);
scene("umb_fence", {
  background: "umbra_house",
  steps: [
    { run: (s) => { s.location = "umbra_house";
      if ((s.vars || {}).umb_with === "teobalt" || (s.vars || {}).umb_with === "ed") return;
      s.vars.umb_with = (s.flags.talk_ed_buddy && s.flags.met_ed && (!PLACE("ed", s) || PLACE("ed", s) === "umbra_house")) ? "ed"
        : (s.flags.met_leona && AF(s, "leona") >= 3 && !PLACE("leona", s)) ? "leona" : ""; } },
    { when: F("umb_fence_seen"), jump: "again" },
    { flag: "umb_fence_seen" },
    WH(AND(WITH("ed"), F("umb_ed_waiting")), N("Ed is already at the fence when you come out of the pines: both hands on the wire, nose through it, like a boy at an aquarium.")),
    WH(AND(WITH("ed"), F("umb_ed_waiting")), SAY("ed", "\"BUDDY! Daylight! Never alone!\" He doesn't take his nose out of the fence. \"I've been here AGES. I didn't touch anything. I wanted to. I didn't. Look at it. They're FIXING it.\"")),
    WH(AND(WITH("ed"), NF("umb_ed_waiting")), N("You're past the observatory when somebody comes crashing up the ridge path behind you, hat first.")),
    WH(AND(WITH("ed"), NF("umb_ed_waiting")), SAY("ed", "\"BUDDY! Daylight! Never alone! You were going without me!\" Ed bends over his knees, breathing like a bellows. \"I saw you from the steps. I RAN. Is that it? That's it, isn't it? It's got SCAFFOLDING.\"")),
    WH(WITH("leona"), N("On the ridge path, a little ahead of you, [[leona|a girl with a satchel]] has stopped where the pines give out. She looks round, not surprised.")),
    WH(WITH("leona"), SAY("leona", "\"You too.\" A glance at the house. \"A building closed nine years for damage, and now a crew from the mainland to mend it. I wanted to see what they're mending.\" A pause. \"So far, paint.\"")),
    N("Close to, Umbra House is bigger than it looked from the Quad: three stories of black volcanic stone and a slate roof, and all down the south front a cage of scaffolding, poles and planks and green netting, three lifts high."),
    WH(UMB_WORKMEN, N("There are men on it: a radio on the top lift playing something with a lot of accordion, one man on the roof laying slates one at a time, two more passing a window frame up hand to hand. Nobody looks down at the path. Behind the house a white van stands on a rutted service track that goes away north.")),
    WH(NOT(UMB_WORKMEN), N("Nobody is on it now. The radio stands silent on the top lift, the tools are under a tarp, and a cement mixer sleeps with its mouth to the ground. Behind the house a rutted service track goes away north, where the crew's van comes and goes.")),
    N("On the side the scaffolding hasn't reached, every window is still boarded: nailed from the outside, in neat rows, by somebody who took his time."),
    N("The walls are plumb. There isn't a crack in the stucco that you can find, and you look. The roofline runs dead straight from chimney to gable."),
    N("Upstairs, between two boards, there is a gap the width of a hand, and through it, a curtain. It's still tied back, as if somebody meant to come up later and draw it."),
    N("The old chain-link fence still leans all the way round, hung with rusted DANGER · UNSAFE STRUCTURE signs, and wherever it sags somebody has clipped a new steel site panel to it."),
    N("On the corner, a builder's board: RIDGE PROPERTY · RESTORATION WORKS · NO UNAUTHORIZED ENTRY. On the old gate, older than the board, a notice in a plastic sleeve: STRUCTURAL DAMAGE · NO ENTRY · BY ORDER. No date. No signature."),
    TH("Nine years shut for structural damage, and now restoration works. On a house where nothing sags."),
    N("The padlock on the gate chain is old, black iron, the size of a fist. It shines. Not with wear: with oil. There's a clean bead of it in the keyhole."),
    TH("The builders come and go by the track at the back. Somebody else oils this gate, and recently."),
    N("Over the door is the crest you saw from the Quad, the one cut almost flat. From here you can see what it was: a gem, cut with facets, in the same stone as the house. A fourth crest, for a fourth house. Somebody went at it with a chisel, carefully, until it was nearly nothing."),
    WH(KNOWS_("baylee_x_roof_straight"), TH("Baylee was right. Damage sags. Nothing here sags.")),
    LEARN("rowan_x_umbra_fence"),
    { jump: "menu" },
    { label: "again" },
    N("Umbra House, black and straight on its ridge, a little more of it in scaffolding than last time. The padlock on the old gate still shines."),
    WH(UMB_WORKMEN, N("Up on the top lift the radio is playing accordion again.")),
    WH(WITH("ed"), SAY("ed", "\"BUDDY!\" Ed, arriving from the path at a run. \"Daylight! Never alone! Is it still closed? It's still closed.\"")),
    WH(AND(WITH("ed"), NF("umb_fence_rumor")), SAY("ed", "\"Tomi says they're making it a HOUSE again.\" A whisper, for Ed. \"For the best of the BEST. Black collars! Higher than Spectral!\" He thinks. \"Tomi charged me for that. I think it was worth it.\"")),
    WH(AND(WITH("leona"), NF("umb_fence_rumor")), SAY("leona", "\"You don't hire a mainland crew to mend a straight roof.\" She watches the scaffolding as if it might confess. \"You hire them to get a house ready. The question is for whom.\"")),
    WH(AND(NOT(WITH("ed")), NOT(WITH("leona")), NOT(WITH("teobalt")), NF("umb_fence_rumor")), TH("Nobody does up a house nine years empty for nobody. Somebody is going to live here. Nobody has said who.")),
    { flag: "umb_fence_rumor" },
    { label: "menu" },
    { choice: [
      { text: "Call up to the men on the scaffolding.", when: AND(UMB_WORKMEN, NF("umb_fence_called")), steps: [{ flag: "umb_fence_called" },
        ME("\"Excuse me! What are you doing to it?\""),
        N("The radio goes down a notch. A sunburned man in a hard hat leans over the rail of the second lift, a trowel in one hand."),
        N("\"Roof, gutters, windows, paint. Outside.\" He points the trowel at the boarded door. \"Inside's not ours, kid. Inside's Mr. Kaboom's. We don't so much as lean on that door.\""),
        ME("\"Who's it for?\""),
        N("\"Ask the man paying.\" The trowel waves you back down the path. \"And get off the ridge before the old fella with the keys sees you. He counts us in and he counts us out.\""),
        N("The radio goes back up. The accordion carries on as if you'd never been there."),
        TH("Builders who aren't allowed in the house they're building. And a man who counts them.")
        ], goto: "menu" },
      { text: "Walk the fence line.", when: NF("umb_fence_walked"), steps: [{ flag: "umb_fence_walked" }, { time: 10 },
        N("You go round slowly, one hand trailing on the wire. Rusted sign, new steel panel, a bird's nest in the gutter of the north chimney where the scaffolding stops, rusted sign."),
        N("Round the back, where the fence runs down into the long grass, one section has been cut through from top to bottom and wired shut again with green garden wire, twisted tight every hand's width. It's neat. It's the kind of neat that doesn't want to be noticed."),
        { flag: "umb_fence_cut_seen" },
        TH("Not the builders. They have a gate and a van. Somebody comes and goes this way, round the back where nobody's working, and puts it back the way they found it."),
        WH(WITH("ed"), SAY("ed", "Ed has seen it too. His whole face lights up like a lamp. \"Rowan. ROWAN. That's a DOOR. That's a door made of wire. We could just —\" He already has one hand on the first twist.")),
        WH(WITH("ed"), { choice: [
          { text: "Stop him. \"Ed. No.\"", steps: [ME("\"Ed. No.\""),
            SAY("ed", "\"Aww.\" He takes his hand away, slowly, like a man putting back a cake. \"You're right. You're right. Mr. Grieve. The padlock. Building site. Keep off.\" A small, mournful pause. \"You're no fun, buddy.\""),
            AFF("ed", -1, "Wouldn't let me through the fence"), { flag: "umb_ed_kept_out" } ] },
          { text: "Laugh, and shake your head.", steps: [
            N("You laugh, and so does he, and somehow that does it: he takes his hand off the wire on his own."),
            SAY("ed", "\"Not YET.\" He makes a mark in his notebook. It looks a lot like a tick with a question mark beside it. \"Not yet, Umbra House.\"") ] }
        ] }),
        WH(WITH("leona"), SAY("leona", "Leona crouches by the wire without touching it. \"Cut with bolt cutters, mended with garden wire. Two different people, or one person on two different days.\" She stands. \"Knox would call that a clue the reader was meant to see. I'm not sure who the reader is.\"")),
        ] , goto: "menu" },
      { text: "Rattle the padlock.", when: NF("umb_rattled"), steps: [{ flag: "umb_rattled" },
        N("You take the padlock in your fist and give it a shake. The chain answers like a bell: an iron clatter that goes off the front of the house and comes back from the trees, much louder than it has any right to be."),
        WH(UMB_WORKMEN, N("Up on the scaffolding somebody turns the radio off. Four hard hats look down at you over the rail, the way men look at a dog that has got into a garden. Nobody says anything. Then the radio comes back on.")),
        WH(NOT(UMB_WORKMEN), N("Somewhere below in the pines a bird takes off, complaining. Then it's very quiet.")),
        WH(KNOWS_("silas_dislike_6"), TH("Mr. Grieve doesn't like the padlock rattled. Tavita said so. Well. It's rattled.")),
        LEARN("silas_dislike_6"),
        TH("Oiled, and locked, and it doesn't give a hair. Whoever looks after this means it."),
        WH(WITH("ed"), SAY("ed", "Ed, in a whisper that would carry across a stadium: \"Did you HEAR that? That was BRILLIANT. Do it again.\"")),
        WH(WITH("leona"), SAY("leona", "\"Well,\" says Leona, very drily, \"now it knows we're here.\"")),
        ] , goto: "menu" },
      { text: "Stand back and study the roof.", when: NF("umb_fence_roof"), steps: [{ flag: "umb_fence_roof" },
        { when: WITH("teobalt"), scene: "umb_teobalt_roof" },
        WH(NOT(WITH("teobalt")), N("You back off down the path until you can see the whole house at once, and hold a thumb up against the ridge of the roof, one eye shut, the way you've seen surveyors do it in films.")),
        WH(NOT(WITH("teobalt")), TH("Straight. Not nearly straight: straight. Whatever shook this house, it didn't move the roof by the width of my thumb. And they've put up scaffolding to mend it.")),
        WH(WITH("ed"), SAY("ed", "Ed copies you with his own thumb, then with the other thumb, then with both. \"It's either completely fine,\" he reports, \"or I'm doing it wrong.\"")),
        ] , goto: "menu" },
      { text: "Leave it for today.", steps: [
        N("You take one last look at the curtain behind the boards. It's still tied back. Then you start down the ridge path toward the pines, and the radio follows you a long way.") ] }
    ] },
    { set: { umb_with: "" } }, { unflag: "umb_ed_waiting" },
    { time: 10 }
  ]
});
// Ed wartet am Zaun (Tag 4–7, 11:00–13:00, mit talk_ed_buddy, bis Rowan oben war)
scene("umb_fence_ed", {
  background: "umbra_house",
  steps: [
    { run: (s) => { s.location = "umbra_house"; s.vars.umb_with = "ed"; s.flags.umb_ed_waiting = true; } },
    { scene: "umb_fence" }
  ]
});
// Rowan weiß es schon (ohne Abhängigkeit von der Reihenfolge der Bedingungsprüfung)
function KNOWS_(key) { return (s) => KNOWS(s, key); }
// Teobalt am Tor (Tag 4–7 nachmittags): mit ihm den Zaun, oder (Zaun schon gesehen) nur das Dach
scene("umb_teobalt_roof", {
  steps: [
    N("[[teobalt|The boy with the clipboard]] has already stepped back to where the path widens. He holds a pencil up at arm's length against the ridge of the roof, one eye shut, like a painter in a cartoon."),
    SAY("teobalt", "\"It's level.\" He tilts the pencil, sights along it again. \"I've done it three ways. Against the pencil, against the horizon, against the chimney stack.\" He writes. \"Level, level, level.\""),
    LEARN("teobalt_x_measured_umbra"),
    WH(NOT(KNOWS_("teobalt_x_rarity_houses")), SAY("teobalt", "\"Commons. Rare Hall. Spectral Tower.\" Three taps of the pencil on the clipboard. \"Somebody named the houses up the rarity table.\" A fourth tap, harder. \"And then closed the top one, and told everybody the roof was falling in.\" He looks at the scaffolding. \"And now they're mending a roof that's level.\"")),
    WH(NOT(KNOWS_("teobalt_x_rarity_houses")), LEARN("teobalt_x_rarity_houses")),
    WH(KNOWS_("teobalt_x_rarity_houses"), SAY("teobalt", "\"Top of the rarity table, a straight roof, a notice saying it isn't, and a crew from the mainland mending it anyway.\" He underlines something twice. \"It's going on the list.\"")),
    LEARN("teobalt_x_unexplained_list"),
    WH(MT("teobalt"), NOTE("teobalt", "Measured Umbra House's roofline three ways with a pencil at arm's length: level, level, level. Under scaffolding all the same. It's on his list."))
  ]
});
scene("umb_fence_teobalt", {
  background: "umbra_house",
  steps: [
    { run: (s) => { s.location = "umbra_house"; s.vars.umb_with = "teobalt"; } },
    WH(UN("teobalt"), SAY("teobalt", "\"Teobalt Fullington, Rare Hall.\" He doesn't look away from the house. \"You're not on any rota for up here. Neither am I. That's why I came.\"")),
    MET("teobalt", "Teobalt Fullington"),
    WH(AND(MT("teobalt"), NF("umb_fence_seen")), SAY("teobalt", "\"Rowan.\" A small, pleased tick on the clipboard. \"Good. A witness. I've been up here forty minutes and I don't trust a thing I've measured on my own.\"")),
    { when: NF("umb_fence_seen"), scene: "umb_fence" },
    { when: (s) => !!s.flags.umb_fence_seen && !s.flags.umb_fence_roof, run: (s) => { s.flags.umb_fence_roof = true; } },
    { when: NOT(KNOWS_("teobalt_x_measured_umbra")), scene: "umb_teobalt_roof" },
    { set: { umb_with: "" } },
    { time: 10 }
  ]
});

// ═════════════════════ S07 · DAS JAHRBUCH UND DER COURIER (ab Tag 4, Bibliothek) ═════════════════════
const SHIRIN_HERE = (s) => AMB("shirin", s) === "lib" || PLACE("shirin", s) === "library";
scene("umb_yearbook", {
  background: "library",
  steps: [
    { flag: "umb_yearbook_seen" },
    N("By the west window, below the local-history shelf, the yearbooks: eleven volumes in green cloth with the Academy crest in faded gold, one for every year the school has had. A card on the shelf edge says REFERENCE ONLY · DO NOT REMOVE."),
    N("Volume three stands a finger's width further out than the others, as if somebody had pulled it and put it back in a hurry. It's thinner than its neighbors, too."),
    N("You take it down. Clubs, teams, a lot of very bad haircuts. Then the houses, one by one: the Commons on their beach, Rare Hall on its steps, the Tower by its pool. And then a fourth."),
    N("UMBRA HOUSE. Thirty-one faces in rows on the ridge, in front of a three-story house with a slate roof and a door painted some dark color. Every collar is black. Not navy, not dark gray: black, like the inside of a cave."),
    TH("No house on campus wears black. Nine years ago, one did."),
    N("In the front row there are eight holes where eight faces were. They've been cut out with a blade, cleanly, square, one after another along the row, and the names in the caption underneath have been inked over until the paper shines."),
    N("You turn to the staff pages. More holes; one of them on the Umbra House page, at the top, where the housemaster goes. Most of the caption is gone with the photograph. A scrap of it is left at the edge of the cut:"),
    N("—nder Hale, Archaeology, Housemaster"),
    LEARN("rowan_x_yearbook_cut"),
    TH("Hale."),
    WH(MT("viktor"), TH("Viktor Hale, bungalow five, who checks his compass instead of looking at people.")),
    WH(F("umb_rollcall_done"), TH("'Hale, V.' And a pencil that stopped a finger's width above the paper.")),
    WH(F("or_charter_signed"), TH("HALE, V. The one empty line on the Charter clipboard.")),
    WH(F("or_umbra_seen"), TH("'Hale?' at the fountain, and nobody answering.")),
    TH("Could be a common name. Could be."),
    { choice: [
      { text: "Copy the scrap of caption into your notebook.", steps: [
        N("You copy it exactly, dash and all: '—nder Hale, Archaeology, Housemaster'. Then the number of faces, thirty-one, and the number of holes: eight, and one more on the staff page. Nine."),
        { flag: "umb_yearbook_copied" } ] },
      { text: "Take it to the tutor desk. \"Somebody's cut this book.\"", when: SHIRIN_HERE, steps: [
        N("At the tutor desk [[shirin|the girl in charge]] looks at the holes without surprise, the way you'd look at a stain on a ceiling you've lived under for years."),
        SAY("shirin", "\"Okay — so what do we know? It's cut. It's been cut since before I came. It's reference only, and I'm not allowed to mend it.\" She hands it back with both hands, like something that might break. \"Those are three different facts. People always want them to be one.\""),
        { flag: "umb_yearbook_shirin" } ] },
      { text: "Just look a while longer.", steps: [
        N("Thirty-one faces, squinting into a ridge-top sun. Nobody in the photograph looks as if they know what's coming. Nobody in a photograph ever does.") ] }
    ] },
    { choice: [
      { text: "Put it back exactly: a finger's width out of line.", steps: [
        N("You put it back a finger's width out of line, the way you found it."),
        { flag: "umb_yearbook_exact" } ] },
      { text: "Push it in straight with the others.", steps: [
        N("You slide it home, flush with its neighbors. The shelf looks tidier. It also looks like nobody has ever been interested in volume three.") ] }
    ] },
    { time: 15 },
    N("Two bays along, below the window, the Caldera Courier: the school paper, bound by year in brown buckram."),
    { choice: [
      { text: "Find the Courier for the same year.", steps: [{ scene: "umb_courier" }] },
      { text: "Leave it. That's enough for today.", steps: [] }
    ] }
  ]
});
scene("umb_courier", {
  background: "library",
  steps: [
    { flag: "umb_courier_index" },
    N("The volume for the year of the yearbook is easy to find; it's the one that closes badly. Halfway through autumn the issues jump. Four of them are gone, sliced out at the fold with a blade so sharp the stubs look ironed."),
    N("But whoever had the blade forgot the back of the book. The index at the end, typed in small capitals, still lists every headline of the year, including the four that aren't there any more:"),
    N("PROF. HALE TO ADDRESS ASSEMBLY · HOUSE CUP: UMBRA TAKE THE STONE TABLE · UMBRA SURVEY PARTY DELAYED BY WEATHER · NOTICE FROM THE CHANCELLOR'S OFFICE"),
    LEARN("rowan_x_courier_index"),
    TH("A survey party, delayed by weather. Then a notice. Then nothing."),
    N("You run your finger down the rest of the autumn. Fixtures, a play, a lost cat, a new boiler for the Commons. No accident. No memorial issue. Nothing about anybody not coming home."),
    TH("Whoever cut the paper read every page and forgot the last one. Or didn't think anybody would read an index. And whatever happened to that house, the school paper never printed a word of it."),
    { time: 10 }
  ]
});

// ═════════════════════ S08 · „IN CONSERVATION“ (ab Tag 4 nachmittags, Bibliothek und Archivtür) ═════════════════════
const TARIQ_HERE = (s) => PLACE("tariq", s) === "card_archive";
scene("umb_conservation", {
  background: "library",
  steps: [
    { flag: "umb_catalog_seen" },
    N("The card catalog is a wall of little oak drawers with brass handles, each with a label in a hand that changes every few decades. HAB to HAM. You pull it."),
    N("Between HALDANE and HALLORAN, one card, typed, the corners soft with handling:"),
    N("HALE, A. — Surface mosaics of the interior (survey report, 40 pp.) — IN CONSERVATION (Card Archive)."),
    WH(SHIRIN_HERE, SAY("shirin", "From the tutor desk, without looking up from somebody else's probability homework: \"In conservation means ask Tariq. Tariq means ask Professor Ashdown. Ask me what that means and I'll tell you it's above my desk.\"")),
    WH(NOT(SHIRIN_HERE), N("A note pinned under the drawer handle, in a different hand: CONSERVATION ENQUIRIES · CARD ARCHIVE · STUDENT ARCHIVIST.")),
    { when: TARIQ_HERE, scene: "umb_tariq" },
    WH(NOT(TARIQ_HERE), TH("The archive door at the back is shut. A card in the little window: STUDENT ARCHIVIST · WEEKDAY AFTERNOONS. Later, then.")),
    { time: 5 }
  ]
});
scene("umb_tariq", {
  background: "library",
  steps: [
    N("At the steel door of the Card Archive [[tariq|a young man in white cotton gloves]] is turning a ledger page with the very tip of one finger, the way you'd turn something that might wake up."),
    WH(UN("tariq"), SAY("tariq", "\"Tariq. Student archivist. Gloves on, pencils only.\" He looks at your empty hands. \"Or nothing. Nothing is also acceptable.\"")),
    MET("tariq", "Tariq"),
    ME("\"The catalog says A. Hale's survey report is in conservation.\""),
    SAY("tariq", "\"In conservation.\" He says it like a shelf mark. Then he stops turning the page."),
    SAY("tariq", "A pause. \"It's been in conservation for nine years.\" The banter goes out of his face; what's left is very exact. \"That's a long time to conserve forty pages.\""),
    LEARN("tariq_x_conservation"),
    { flag: "umb_tariq_told" },
    { choice: [
      { text: "\"Who asked for it last?\"", steps: [ME("\"Who asked for it last?\""),
        SAY("tariq", "\"Nobody. Ever.\" He hesitates, which you get the feeling he doesn't often do. \"Somebody looked at that card in the catalog the day your ferry came in, though. The drawer was out by a finger.\""),
        SAY("tariq", "\"I notice drawers.\" Lightly again, nearly. \"It's the whole job, really. Noticing drawers.\""),
        LEARN("tariq_3"), { flag: "umb_tariq_last" } ] },
      { text: "\"Thanks. I'll leave it in conservation, then.\"", steps: [ME("\"Thanks. I'll leave it in conservation, then.\""),
        SAY("tariq", "\"Most people do.\" He goes back to the ledger. He doesn't turn the page.") ] }
    ] },
    { time: 5 }
  ]
});

// ═════════════════════ S09 · CARD DESIGN BASICS (Tag 5, Freitag) UND „GOOD HOUSE. BAD ROOF.“ ═════════════════════
const LAB_BG = "design_lab";
const NEAR_LAB = (s) => ["design_lab", "broadcast_studio", "classroom", "chuck_workshop", "greenhouse", "student_lounge"].indexOf(s.location) >= 0;
const INTO_LAB = (min) => [
  { run: (s) => { s.minutes = Math.max(min || 0, s.minutes + (NEAR_LAB(s) ? 2 : 8)); s.location = "design_lab"; } },
  { mapTo: ["campus_east__0", 12, 9] } ];
scene("umb_design_bell", {
  steps: [
    TH("Twenty to nine, Friday. Card Design Basics, the Design Lab, with Mr. Kaboom. Bring scissors, he said."),
    { choice: [
      { text: "Go to the Design Lab.", steps: [{ flag: "umb_design_go" }] },
      { text: "Skip it.", steps: [TH("A whole lesson of drawing frames. I'll draw my own frames."), { flag: "umb_design_skip" }] }
    ] },
    WH(F("umb_design_go"), N("Across the campus to the long, glass-roofed lab, where the light is the best on the island and everything smells of ink and pencil shavings.")),
    ...INTO_LAB(HM("08:55")).map(x => WH(F("umb_design_go"), x)),
    WH(F("umb_design_go"), { scene: "umb_design_class" })
  ]
});
scene("umb_design_late", {
  steps: [
    TH("Card Design started at nine. The Design Lab is across the campus, and Mr. Kaboom, they say, starts late himself."),
    { choice: [
      { text: "Go anyway.", steps: [{ flag: "umb_design_go" }] },
      { text: "Let it go.", steps: [{ flag: "umb_design_skip" }] }
    ] },
    ...INTO_LAB(0).map(x => WH(F("umb_design_go"), x)),
    WH(F("umb_design_go"), { scene: "umb_design_class" })
  ]
});
scene("umb_design_class", {
  background: LAB_BG,
  steps: [
    { flag: "umb_design_attended" },
    { run: (s) => { s.location = "design_lab"; } },
    { when: (s) => s.minutes > HM("09:10"), run: (s) => { s.flags.umb_design_late = true; } },
    TO(HM("09:00")),
    WH(NF("umb_design_late"), N("The Design Lab: long drafting tables under a glass roof, a light-box at every seat, a sleeping bag in the corner that nobody mentions. Thirty-eight first-years and no teacher. At five past nine, still no teacher.")),
    WH(F("umb_design_late"), N("You slip into the Design Lab expecting to be the last, and find you're not. There is no teacher yet either.")),
    N("At ten past, the door bangs, and [[chuck|an old man with a sailor's tan and a field jacket buttoned wrong]] comes in backwards, carrying a box of blank card frames, a mug, and nothing else."),
    SAY("chuck", "\"I had notes.\" He looks at the box, as if the notes might be in it. \"Lovely notes. I've left them on a boat, or a bench, or a beautiful woman I won't name. Never mind.\" He takes a paper napkin out of his cardigan pocket. \"We'll use this.\""),
    N("He teaches the entire lesson from the napkin. It is, everybody agrees afterward, the best class of the week."),
    SAY("chuck", "\"A card isn't a picture of a thing. It's a promise somebody made about a thing. Design is deciding which promises you can keep.\" He holds up a blank frame. \"Twenty minutes. Make me a promise.\""),
    N("Twenty minutes of scratching pencils. [[trixie|A girl with cupped hands]] draws a beetle with a cost of one and a very small sword."),
    N("[[livvie|A girl with a clipboard]] designs hers on the back of a receipt. [[freddie|The girl with goggles on her head]] draws a crab living in somebody else's shell."),
    { choice: [
      { text: "Draw a common that does one small thing very well.", steps: [
        N("A cost of one. A plain little effect. You make the text so tight there's nothing to argue with."),
        SAY("chuck", "Passing behind you, he taps the frame once with the napkin. \"Hm. That one keeps its promise.\" He's gone before you can find out if that's praise.") ] },
      { text: "Draw something enormous and wildly expensive.", steps: [
        N("A cost of ten. Text in a font so small it's a texture. You are very pleased with it."),
        SAY("chuck", "\"Ah.\" Over your shoulder, delighted. \"A promise nobody will ever be in a position to collect on. Very honest. Ten out of ten for ambition, and I'll talk to you about the rest.\"") ] },
      { text: "Watch everybody else instead.", steps: [
        N("You draw a frame and then nothing in it, and watch thirty-seven people make promises."),
        TH("Lore was a card with no art. This is a room full of art with no cards yet.") ] }
    ] },
    N("Then he goes round the room. At the crab he stops: \"Ah, a squatter!\" And [[freddie|the girl with the goggles]] looks as if somebody has finally understood her."),
    N("[[junho|A boy from Rare Hall]] volunteers his card, and Mr. Kaboom redesigns it on the napkin in front of everybody in four strokes. It's better, and the boy says so, stiffly."),
    N("Somewhere in the middle he tells a story about Tarleinn at a waterfall very like the one up the trail, the water so loud they had to argue in hand signals. It's a good story."),
    N("At the back of the lab, without looking up, " + VIK + " draws the falls on the corner of his frame, three hundred meters from where Mr. Kaboom has just put them."),
    TO(HM("10:28")),
    SAY("chuck", "\"Homework: look at a card you love and ask it why. Not me. The card.\" The napkin goes back into the cardigan. \"Off you go. Mind the door, it bites.\""),
    TO(HM("10:30")),
    { choice: [
      { text: "Hang back and ask Mr. Kaboom about Umbra House.", when: AND(UMB_SEEN, NF("umb_chuck_asked")), steps: [{ scene: "umb_chuck_roof" }] },
      { text: "Go with the others.", steps: [N("You go out with the rest into the noon-white glare, with ink on the side of your hand.")] }
    ] },
    { run: (s) => { s.location = "design_lab"; s.minutes = Math.max(s.minutes, HM("10:31")); } },
    { mapTo: ["campus_east__0", 12, 9] }
  ]
});
// Kern der Szene (aus der Stunde und aus der Story Hour)
scene("umb_chuck_roof", {
  steps: [
    { flag: "umb_chuck_asked" },
    WH(F("umb_design_attended"), N("The lab empties. Mr. Kaboom is putting blank frames back in the box one at a time, telling the last of them a story under his breath about a lighthouse that was in the wrong place, or possibly a lighthouse keeper.")),
    ME("\"Mr. Kaboom? What happened to Umbra House?\""),
    N("He keeps talking for half a sentence, out of habit. Then the sentence stops, and when he speaks again his voice has dropped by half, and it's short."),
    SAY("chuck", "\"Good house.\""),
    N("A pause. Much too long for him; you can hear the light-boxes hum."),
    SAY("chuck", "\"Bad roof.\" Then, as if he'd remembered he was paying for it: \"We're seeing to it.\""),
    LEARN("chuck_x_umbra_roof"),
    N("Then he claps his hands together, once, loud, and he's all the way back, big and warm and wandering."),
    SAY("chuck", "\"Now! Who wants to see a card with a typo that cost me forty thousand? Come here. Come here. You'll never misspell anything again.\""),
    { choice: [
      { text: "\"The roof looks fine from the ridge.\"", steps: [ME("\"The roof looks fine from the ridge.\""),
        SAY("chuck", "\"Then the men are doing a good job.\""),
        N("He laughs. It's a big laugh, a good one, and it doesn't get anywhere near his eyes. Then he picks up the box and goes, and the door bites him on the way out, and he doesn't seem to notice."),
        AFF("chuck", -1, "Pushed about Umbra House"), { flag: "umb_chuck_pressed" } ] },
      { text: "\"Who's it for, when it's done?\"", steps: [ME("\"Who's it for, when it's done?\""),
        N("For a moment he looks at you properly: not the twinkle, not the cardigan. The look a man gives a card he hasn't decided about."),
        SAY("chuck", "\"For whoever's ready.\" Then the twinkle comes back on, all at once, like a porch lamp. \"Not you. Not yet. You can't even spell 'opponent'. Nobody can. Come and look.\""),
        { flag: "umb_chuck_forwhom" },
        N("He picks up the box and goes, and the door bites him on the way out, and he doesn't seem to notice.") ] },
      { text: "\"Show me the typo.\"", steps: [ME("\"Show me the typo.\""),
        N("From his cardigan, of all places, a sleeved card: a lovely piece of art, a lovely effect, and, in the middle of the rules text, one letter that turns 'each opponent' into 'each opponet'."),
        SAY("chuck", "\"Forty thousand copies, before anybody read it out loud. 'Opponet.'\" He says it with real love. \"There's a tournament judge somewhere still angry about it. I keep it to stay humble. It hasn't worked.\""),
        AFF("chuck", 1, "Asked to see the typo card"), { flag: "umb_chuck_typo" } ] }
    ] },
    { time: 5 }
  ]
});
// Story Hour (ab Tag 15, montags 15:00–16:45, Chucks Werkstatt): dieselbe Frage
scene("umb_chuck_roof_sh", {
  background: "chuck_workshop",
  steps: [
    N("At the end of Story Hour the workshop empties slowly: tea mugs, crumbs, somebody's forgotten scarf. Mr. Kaboom is winding a ship's clock that has never once told the right time."),
    { scene: "umb_chuck_roof" }
  ]
});

// ═════════════════════ S10 · THE MULLIGAN (Samstag Tag 6, 13, 20) ═════════════════════
const BAR_V = (s) => DOW(s) === SAT && ((s.day === 6 && s.minutes >= HM("18:00") && s.minutes < HM("18:30"))
  || ((s.day === 13 || s.day === 20) && s.minutes >= HM("18:00") && s.minutes < HM("21:30")));
const TRUST = F("viktor_trust");
const BAR_BG = "bar";   // Innenraum der Mulligan
scene("umb_mulligan", {
  background: BAR_BG,
  steps: [
    { flag: "umb_mulligan_done" }, { run: (s) => { s.location = "bar"; } },
    N("The Mulligan on a Saturday evening: dark wood, rope, brass, candle stubs in bottles, a dartboard nobody hits, and a jukebox that has decided on sea shanties for the night."),
    N("Over the door, on the inside, a small painted board you only see once you're in: J. HART · LICENSEE."),
    { flag: "umb_mulligan_sign" },
    N("At the far end of the bar " + VIK + " sits alone with a double coffee, black, and a map folded small beside the saucer. He's been here a while; there's a ring on the map where the first cup stood."),
    WH(MT("josie"), SAY("josie", "\"Ginger beer.\" It's already poured.")),
    WH(UN("josie"), SAY("josie", "\"Josie. It's my bar.\" The woman behind it rolls her sleeves over tattooed forearms and looks at you for exactly one second longer than is comfortable. \"You're from up the hill, so it's ginger beer. I'll call it a mule if it helps.\"")),
    MET("josie", "Josie"),
    N("Viktor finishes, takes the pencil from behind his ear, and signs the slip she slides him in neat, square capitals: V. HALE."),
    N("Josie picks it up and looks at the name the way you'd look at a card somebody has pushed across the table face down. Then she tears the slip in two, and in two again, and drops it in the jar under the till."),
    SAY("josie", "\"On the house, compass.\""),
    SAY("viktor", (s) => s.day === 6 ? "\"You said that on Thursday.\"" : "\"You said that last week.\""),
    SAY("josie", "\"And I'll say it next week.\" She's already wiping the bar where the slip was."),
    N("Behind her, between the bottles, a jacket hangs on a nail: red, the Competitive Play red, old and good. The collar is black."),
    TH("No house you've met wears black. One house did."),
    { flag: "umb_josie_jacket_seen" },
    { choice: [
      { text: "\"Why does he drink free?\"", steps: [ME("\"Why does he drink free?\""),
        SAY("josie", "\"Because I say so, uphill kid.\" She doesn't look at him. \"Next question.\""),
        LEARN("josie_x_doubles_viktor"),
        WH(MT("viktor"), SAY("viktor", "\"Mm.\" Into the coffee. He doesn't look as if he knows the answer either.")) ] },
      { text: "Look at the jacket behind the bottles.", steps: [
        N("You look at it a beat too long. Josie notices. Josie notices everything that happens on her side of the bar."),
        WH(DONE("talk_josie_club_fair"), SAY("josie", "\"Still got that one question, kid?\" She sets down the glass she's drying. \"Careful. You're using it up just thinking about it.\"")),
        WH(NOT(DONE("talk_josie_club_fair")), SAY("josie", "\"You get one question about the ridge, and you've just used it deciding whether to ask.\"")),
        LEARN("josie_dislike_6"),
        { choice: [
          { text: "\"Whose jacket is that?\"", steps: [ME("\"Whose jacket is that?\""),
            SAY("josie", "\"Mine. It was a good jacket.\" She wipes the bar, which doesn't need it. \"The house it went with closed.\" A beat. \"They can paint it all they like.\""),
            { flag: "umb_josie_question" },
            WH(MT("josie"), NOTE("josie", "Keeps a red jacket with a black collar behind the bottles. \"The house it went with closed.\" One question about the ridge; that was it.")),
            N("That's the answer, and that's the end of the answer. She moves off down the bar to somebody who wants a beer.") ] },
          { text: "\"Did you know Professor Hale?\"", when: F("umb_yearbook_seen"), steps: [ME("\"Did you know Professor Hale?\""),
            N("Josie goes completely flat, the way water does before weather."),
            SAY("josie", "\"That's two questions in one, and the answer to both is last orders.\""),
            N("She reaches up and rings the brass bell over the till, hard. It can't be much past nine. A fisherman at the dartboard turns round, confused. Nobody moves. The bell was for you."),
            AFF("josie", -2, "Asked about Hale"), { flag: "umb_josie_barred" }, { run: (s) => { s.vars.umb_josie_barred_day = s.day; } },
            N("At the end of the bar Viktor has turned his head. He looks at you for a long time: a bearing, taken and written down."),
            WH(NOT(TRUST), AFF("viktor", -1, "Asked Josie about my father")),
            WH(TRUST, SAY("viktor", "\"You don't ask her.\" Very quietly. \"Ever.\"")),
            WH(TRUST, AFF("viktor", -2, "Asked Josie about my father")),
            N("He leaves money on the saucer, which Josie won't take, and goes out into the harbor dark without his map. He comes back for the map. He doesn't look at you on the way.") ] },
          { text: "Don't ask.", steps: [
            N("You drink your ginger beer. You look at the dartboard instead."),
            SAY("josie", "A moment. \"Smart kid.\" She refills your glass without being asked, to exactly the line."),
            AFF("josie", 1, "Didn't ask") ] }
        ] } ] },
      { text: "Take your drink down the bar and sit by Viktor.", when: MT("viktor"), steps: [
        N("You sit one stool away from him, which seems right. He moves the map a hand's width, which seems to be a welcome."),
        SAY("viktor", "\"The harbor wall's eleven meters longer than the chart says.\" A pause. \"Nobody's updated the chart. Josie says nobody's updated anything in this town since the last century.\""),
        SAY("josie", "\"I heard that, compass.\"" ),
        SAY("viktor", "\"Mm.\" It is very nearly a smile."),
        AFF("viktor", 1, "Sat with me without talking much") ] }
    ] },
    { time: 20 }
  ]
});
scene("umb_mulligan_again", {
  background: BAR_BG,
  steps: [
    WH(F("umb_josie_barred"), N("Viktor gives you one look over his coffee and goes back to his map. At the till Josie is very busy with a glass.")),
    WH(NF("umb_josie_barred"), N("Viktor, at the end of the bar, with a double coffee and a folded map. He moves the map a hand's width as you come up.")),
    WH(NF("umb_josie_barred"), SAY("viktor", (s) => s.day % 2 ? "\"Low water at four tomorrow.\" A pause. \"In case.\"" : "\"Mm.\" A nod toward the stool. That's the conversation, and it's a perfectly good one.")),
    { time: 5 }
  ]
});

// ═════════════════════ S11 · SECOND DRAW PAWN & LOAN (ab Tag 6, Di–Sa 10–17) ═════════════════════
const PAWN_OPEN = (s) => s.day >= 6 && DOW(s) >= TUE && DOW(s) <= SAT && s.minutes >= HM("10:00") && s.minutes < HM("17:00");
const TOMI_TOWN = (s) => PLACE("tomi", s) === "main_street";
scene("umb_pawn", {
  background: "pawn_shop",
  steps: [
    { run: (s) => { s.location = "pawn_shop"; } },
    { when: F("umb_pawn_seen"), jump: "again" },
    { flag: "umb_pawn_seen" },
    N("Three steps down from the alley, a brass bell over the door, and then a room that is mostly other people's emergencies: guitars, sextants, a diving helmet, wedding rings on a card, and trays of single trading cards in yellowed sleeves."),
    N("Behind a grille and a counter sits a man with a jeweler's loupe screwed into one eye, who has all the time in the world and plainly intends to keep it. He doesn't give his name. Nothing in the shop suggests he has one."),
    N("Behind him, against the wall, stands a locked cabinet with a cloth over it. The door's draft lifts one corner of the cloth as you come in, and lets it fall."),
    N("Long enough. Under the cloth, on a square of old velvet: one card in a brittle toploader, the corners rounded the way only the very oldest prints are rounded. 'Treasure Chest'. And beside it, propped against the glass, a small square of pasteboard: a ferry ticket stub."),
    N("SECOND CHANCE · ACADEMY PIER — MAINLAND · SAT 15 OCT. The year printed under it makes it nine years old."),
    { label: "again" },
    N("\"Not in the trays,\" says the pawnbroker, without looking up from the ring he's examining. \"Twenty-five hundred. Or we can play for it.\" The loupe turns your way. \"I'm a sporting man. Come back when you've got twenty-five hundred you could stand to lose.\""),
    WH(AND(TOMI_TOWN, MT("tomi")), SAY("tomi", "From the doorway, where he has apparently been for some time: \"I know what's under that cloth, my friend.\" A sad little shake of the bandana. \"Not for our budget. Not for anybody's budget. Come away before he charges you for looking.\"")),
    { choice: [
      { text: "\"Whose was it?\"", when: NF("umb_ferry_stub"), steps: [ME("\"Whose was it?\""),
        N("\"A student. Nine years back.\" He sets the ring down. \"Needed the fare in a hurry.\" A pause. \"Half that house did, that week.\""),
        { choice: [
          { text: "\"They?\"", steps: [ME("\"They?\""),
            N("\"The house on the hill. The ones that were left.\" The loupe goes back to the ring. \"Four of 'em on the Saturday boat, and they didn't look back. One had something to sell.\""),
            { flag: "umb_ferry_stub" }, LEARN("pawnbroker_x_four_on_the_boat"),
            WH(F("umb_yearbook_seen"), TH("Nine holes in a yearbook. And two days later, the ones who were left running for the Saturday ferry.")),
            WH(NF("umb_yearbook_seen"), TH("Four students on the Saturday ferry, in a hurry, nine years ago. The ones that were left. Left after what?")),
            WH(F("viktor_journal_seen"), TH("Saturday the fifteenth. Viktor's letter said Thursday, the thirteenth. Two days.")) ] },
          { text: "Leave it there.", steps: [N("He's already back at the ring. As far as he's concerned you've gone.")] }
        ] } ] },
      { text: "Look through the card trays.", steps: [
        N("Bent cards, played cards, cards with somebody's initials on the back in biro. Nothing astonishing today. Most days, you suspect, nothing is.") ] },
      { text: "Leave.", steps: [] }
    ] },
    N("The bell over the door rings behind you. The cloth over the cabinet doesn't move."),
    { time: 10 }
  ]
});

// ═════════════════════ EREIGNISSE ═════════════════════
W.events.push(
  // S04 Lore & History, Tag 3
  { id: "umb_lore_bell", scene: "umb_lore_bell", day: 3, from: "08:40", to: "09:00",
    when: (s) => !IN_HALL(s) && !s.flags.umb_lore_skip && !(s.scenesDone || {}).umb_rollcall },
  { id: "umb_lore_late", scene: "umb_lore_late", day: 3, from: "09:00", to: "10:00",
    when: (s) => !IN_HALL(s) && !s.flags.umb_lore_skip && !(s.scenesDone || {}).umb_rollcall },
  // S05 der Rundgang der Kanzlerin (einmal wiederholbar, an einem späteren Tag)
  { id: "umb_vicar_walk", scene: "umb_vicar_walk", at: "quad", from: "07:00", to: "07:40", when: (s) => WEEKDAY(s) && !s.flags.umb_vw1 },
  { id: "umb_vicar_walk2", scene: "umb_vicar_walk2", at: "quad", from: "07:00", to: "07:40",
    when: (s) => WEEKDAY(s) && !!s.flags.umb_vw1 && !s.flags.umb_vw2 && s.day > ((s.vars || {}).umb_vw_day || 0) },
  // S09 Card Design Basics, Tag 5
  { id: "umb_design_bell", scene: "umb_design_bell", day: 5, from: "08:40", to: "09:00",
    when: (s) => s.location !== "design_lab" && !s.flags.umb_design_skip && !(s.scenesDone || {}).umb_design_class },
  { id: "umb_design_late", scene: "umb_design_late", day: 5, from: "09:00", to: "10:00",
    when: (s) => s.location !== "design_lab" && !s.flags.umb_design_skip && !(s.scenesDone || {}).umb_design_class },
  // in den Lab gegangen, ohne die Glocke (schon dort, als sie läutete)
  { id: "umb_design_in", scene: "umb_design_class", day: 5, at: "design_lab", from: "08:40", to: "10:00",
    when: (s) => !s.flags.umb_design_skip && !(s.scenesDone || {}).umb_design_class }
);

// ═════════════════════ FIGUREN ═════════════════════
function put(lid, id, spot, sc, open, tag) {
  if (!L[lid]) return;
  const objs = (L[lid].objects = L[lid].objects || []), key = "umb_" + tag + "_" + id + "@" + lid;
  const sceneOf = typeof sc === "function" ? sc : () => sc;
  const mk = (suffix, metNeeded) => {
    const o = { id: key + suffix, sprite: id, spot, free: true, when: (s) => !!open(s) && (!!(s.flags || {})["met_" + id] === metNeeded) };
    Object.defineProperty(o, "scene", { enumerable: true, configurable: true, get: () => sceneOf((typeof S !== "undefined") ? S : null) });
    Object.defineProperty(o, "label", { enumerable: true, configurable: true, get: () => metNeeded ? ((W.cast[id] && W.cast[id].name) || id) : ALIAS(id) });
    return o;
  };
  objs.push(mk("", false), mk("_m", true));
}
// S06 Teobalt unten am Tor von Umbra House (Tag 4–7, 14:00–17:00, bis er das Dach vermessen hat)
put("umbra_house", "teobalt", ["umbra", 27, 30], "umb_fence_teobalt", TEO_HERE, "fence");
// S06 Ed am Zaun, wenn er Rowans „buddy“ hat (talk_ed_buddy), bis Rowan oben war (Tag 4, 5, 7, 11:00–13:00; Ed fehlt solange in der Arkade)
put("umbra_house", "ed", ["umbra", 19, 31], "umb_fence_ed", (s) => [4, 5, 7].indexOf(s.day) >= 0 && s.minutes >= HM("11:00") && s.minutes < HM("13:00")
  && !!s.flags.talk_ed_buddy && !s.flags.umb_fence_seen, "fence");
// S10 Viktor an der Bar der Mulligan
put("bar", "viktor", ["harbour__1", 7, 4], (s) => s && s.flags && s.flags.umb_mulligan_done ? "umb_mulligan_again" : "umb_mulligan",
  (s) => BAR_V(s) && !(s.flags.umb_josie_barred && (s.vars || {}).umb_josie_barred_day === s.day), "bar");   // nach „last orders“ ist er für den Abend fort

// ═════════════════════ STELLEN ═════════════════════
const ST = (s, a, b) => s.minutes >= HM(a) && s.minutes < HM(b);
const STORY_HOUR = (s) => s.day >= 15 && DOW(s) === MON && ST(s, "15:00", "16:45");
if (typeof window !== "undefined") {
  window.ppSpotProviders = window.ppSpotProviders || [];
  window.ppSpotProviders.push(() => {
    const st = (typeof S !== "undefined") ? S : null, out = [];
    if (!st || !st.flags || st.day < 4) return out;
    const f = st.flags;
    // S06 Zaun
    if (FENCE_OPEN(st) && (!f.umb_fence_seen || FENCE_LEFT(st)))
      out.push({ id: "umbra_house:umb_fence", label: f.umb_fence_seen ? "The Umbra House fence" : "The gate in the fence", map: "umbra", tx: 22, ty: 30, lid: "umbra_house", action: { id: "umb_fence", scene: "umb_fence" } });
    // S07 Jahrbücher und Courier (Bibliothek 08–22)
    if (ST(st, "08:00", "22:00")) {
      if (!f.umb_yearbook_seen)
        out.push({ id: "library:umb_yearbook", label: "The yearbooks, west window", map: "campus_core__0", tx: 1, ty: 7, lid: "library", action: { id: "umb_yearbook", scene: "umb_yearbook" } });
      if (f.umb_yearbook_seen && !f.umb_courier_index)
        out.push({ id: "library:umb_courier", label: "Bound volumes of the Courier", map: "campus_core__0", tx: 3, ty: 14, lid: "library", action: { id: "umb_courier", scene: "umb_courier" } });
      // S08 Katalog (nachmittags) und Archivtür
      if (f.umb_yearbook_seen && !f.umb_catalog_seen && ST(st, "12:00", "22:00"))
        out.push({ id: "library:umb_catalog", label: "The card catalog", map: "campus_core__0", tx: 19, ty: 5, lid: "library", action: { id: "umb_catalog", scene: "umb_conservation" } });
      if (f.umb_catalog_seen && !f.umb_tariq_told && TARIQ_HERE(st))
        out.push({ id: "library:umb_tariq", label: "The Card Archive door", map: "campus_core__0", tx: 8, ty: 10, lid: "library", action: { id: "umb_tariq", scene: "umb_tariq" } });
    }
    // S09 Ersatz: Story Hour
    if (STORY_HOUR(st) && !f.umb_chuck_asked && UMB_SEEN(st))
      out.push({ id: "chuck_workshop:umb_chuck", label: "Ask Chuck about Umbra House", map: "campus_east__2", tx: 12, ty: 5, lid: "chuck_workshop", action: { id: "umb_chuck", scene: "umb_chuck_roof_sh" } });
    // S11 Pfandhaus
    if (st.day >= 6 && PAWN_OPEN(st))
      out.push({ id: "pawn_shop:umb_pawn", label: f.umb_pawn_seen ? "The cabinet under the cloth" : "The counter", map: "town_north__3", tx: 10, ty: 5, lid: "pawn_shop", action: { id: "umb_pawn", scene: "umb_pawn" } });
    return out;
  });
}
})(defineWorld, defineScene);
