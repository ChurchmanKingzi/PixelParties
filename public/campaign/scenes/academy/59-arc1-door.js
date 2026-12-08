// Pixel Academy — Kampagne, Tag 1 (Überfahrt und Ankunft auf Caldera Key).
// Stand aus dem Artefakt „Academy Playtest“. Dieser Unterordner wird vom Story-Modus (app-campaign.jsx) NICHT geladen; spielbar ist die Academy als eigener Modus unter public/academy/ (Quelle: academy/, Einstieg app-academy.jsx).
// Beim Übertragen: helpers.story (= { world, scenes }) und helpers.data (Personen, Bezeichnungen; siehe data.json) muss der Lader bereitstellen;
// io.popup({ type: 'aff' | 'met' | 'deck', … }) ist optional (ohne es entfallen nur die Einblendungen).
// Der Runner muss Texte als Funktion erlauben (text: (s) => …, ausgewertet mit dem Spielstand) und beim card-Schritt die Seltenheit (rarity) beachten; s.deck = Rowans aktuelles Deck, s.owned = Sammlung je Seltenheit.
const STORY = helpers.story, DATA = helpers.data;
const { AFF, MET, DECK, NOTE, REL, PHOTO, DECKCOUNT, WORDS, ALPHA, CHAL, CHALLENGE, CHAL_ASK, CHAL_PORCH, CHAL_OPEN, LEARN, TELL, WITNESS, FEEL, KNOWS, HEARD, OPINION } = helpers;
// ARC 1 „KEEP OFF“, BEWEGUNG IV „THE DOOR“ (Tag 24–26) und Nebenszenen. Planung: scratchpad/arc1_umbra.md, Abschnitt 4
// (S28–S35), Abschnitt 5 (Viktor), 7 (Fakten/Flags), 8/9 (K1–K20, F1–F6). Akt-1-Grenzen: nichts Kosmisches, nichts fällt vom
// Himmel, niemandem geschieht etwas; das Licht in Zimmer 9 ist Mr. Grieve. Host-Regel: Ed bleibt komisch und auf Augenhöhe.
//
// SZENEN
//   umb_stargazing   S28 · Tag 24 (Mi) 22:00–23:20, Old Observatory (Bibel calendar stargazing). Vorher gab es KEINE Szene für die
//                    Sternwarte; diese hier ist sie. Einstieg: Stelle „Stargazing Night“ vor der Kuppel (Karte umbra, 21:40–23:15)
//                    oder eine der Figuren davor (Pippa, Noor, Georgie, Dmitri, Viktor auf dem Laufgang). 22:40 geht im
//                    Fenster am Hausende von Umbra House ein ruhiges Licht an, 23:20 aus. Viktor steht neben Rowan.
//                    Ankündigung: Dmitri am Morgen von Tag 24 (umb_star_tip) und der Kalender (calendar-ui.js, umb_star_heard).
//   umb_plate        S29 · Tag 25 (Do), wo Pippa gerade steht (Quad 11–14, Main Street 14–18, Rare-Hall-Lobby 18–22):
//                    der entwickelte Abzug. Auch ohne Sternwarte (Ersatz).
//   umb_door         S30 · HÖHEPUNKT · Tag 25 (Do) 22:30 bis 00:47, Kammweg → Umbra House → Schwelle von Zimmer 9. Einstieg: Viktor
//                    hinter der Sternwarte (Figur und Stelle 22:00–22:45), wenn Rowan mitkommen kann (JOIN unten). Danach Rückkehr
//                    um Viertel vor eins (s.day springt über Mitternacht mit {time}), goto commons_room, sleep (nach Mitternacht
//                    ohne Tagesverlust). Am Morgen umb_after_door (Müdigkeit, eine Zeile) bzw. ohne Rowan umb_viktor_sunday.
//   umb_viktor_sunday  Standardfassung von S30 im Off: Viktor ging allein; mit viktor_trust erzählt er es Rowan am Morgen von Tag 26.
//   umb_last_evening S31 · Tag 26 (Fr) 18:00–22:30, commons_beach (Stufen von Bungalow 5). Nur ein Tupfer, kein Omen.
//   umb_dmitri       S32 · Tag 6–26, 22:30–23:29, Veranda von Bungalow 6 (Stelle „The lit porch of bungalow 6“). Log mit Uhrzeiten,
//                    ohne Namen; je Nacht ein, zwei Einträge, die Rowan noch nicht gehört hat. AFF dmitri +1 in den ersten drei Nächten.
//   umb_boat         S34 · ab Tag 15, Bootshaus (Stelle „The dinghy on its trolley“): UMBRA II. Viktor flickt abends dort Netze.
//   umb_islet        S33 · ab Tag 20, nach umb_boat: Saoirse rudert nach Gull Rock (bei Tag). Akt-1-Fassung der Hütte: vier
//                    neun Initialenpaare (darunter „D.O.“ und „A.H.“) und zwei Striche (K8). Mit viktor_trust kann Viktor mitkommen.
//   umb_hearing      S35 · erster Morgen nach umb_caught (08:30–12:00), Chancellor's Office. Danach umb_hearing_after am Abend.
//
// FLAGS (gesetzt): umb_star_heard, umb_star_done, umb_star_late, umb_lamp_seen, umb_door_pact, umb_door_declined,
//   umb_suggested_silas, umb_said_leave, umb_told_tavita (dann viktor_cut_off), umb_star_eye_<noor|dmitri|pippa|viktor>,
//   umb_plate_done, umb_plate_print, umb_pippa_quiet, umb_pippa_lied,
//   umb_door_night (Rowan war dabei), umb_door_done, umb_knocked, umb_bar, umb_spoke_for_viktor, umb_lied_silas (Akt 2: kein
//   Schlüssel 9 von Silas), umb_gave_key_demand, umb_jacket_promised, umb_sunday (Termin Tag 28, Leuchtturm, nach 09:30),
//   umb_tired (Tag 26), umb_last_done, umb_dmitri_n (Var: Nächte), umb_boat_seen, umb_boat_viktor, umb_islet_initials, islet_seen,
//   umb_islet_viktor, umb_hearing_done, umb_warned, viktor_warned (vorgezogen, nur Fail-Ast), viktor_cut_off.
// FLAGS (gelesen, aus anderen Szenen des Arcs): viktor_trust, viktor_journal_seen, umbra_entered, umb_lookout, umb_saw_room9_door,
//   umb_hinges_oiled, umb_took, umb_fence_seen, umb_ghost_seen, umb_ghost_was_us, umb_lied_silas, umb_reached_ring, umb_rope_held,
//   umb_ruins_night, umb_caught (Var umb_caught_day/umb_caught_with optional), or_umbra_seen, or_viktor_ridgepath.
//   Wissen anderer Fragmente (S14/S17) liest RK() nur als Zusatz (fehlt der Fakt, fällt die Variante weg): silas_x_key_nine,
//   silas_x_oils_umbra_locks.
// Neue Fakten: data/knowledge/k50.json.
(function(world, scene){
const W = STORY.world, L = W.locations;
const HM = (h, m) => h * 60 + (m || 0);
const F = (k) => (s) => !!(s.flags || {})[k], NF = (k) => (s) => !(s.flags || {})[k];
const MT = (id) => (s) => !!(s.flags || {})["met_" + id];
const UN = (id) => (s) => !(s.flags || {})["met_" + id];
const AND = (...f) => (s) => f.every(g => g(s));
const OR = (...f) => (s) => f.some(g => g(s));
const NOT = (f) => (s) => !f(s);
const WH = (cond, step) => Object.assign({}, step, { when: cond });
const ME = (t) => ({ say: "rowan", text: t });
const TO = (m) => ({ run: (s) => { if (s.minutes < m) s.minutes = m; } });
// Wissen aus Fragmenten anderer Szenen (nur als Zusatzbedingung; ohne den Fakt fällt die Variante weg)
const RK = (key) => (s) => !!(s.know && s.know.r && s.know.r[key] != null);
const ALIAS = { viktor: "Man with a compass", pippa: "Girl with a camera", noor: "Girl with a rulebook", georgie: "Girl with a plush dragon",
  dmitri: "Boy under a blanket", silas: "Old man with a ring of keys", tavita: "Huge boy with a lantern badge", ed: "Boy in a battered hat",
  tomi: "Boy in a yellow bandana", saoirse: "Barefoot girl with copper curls", vicar: "Woman in a navy suit" };
const SAY = (id, text, extra) => Object.assign({ say: id, text }, ALIAS[id] ? { alias: ALIAS[id] } : {}, extra || {});
const DOW = (s) => ((s.day - 1) % 7 + 7) % 7;   // 0 = Montag
const COMMONS = ["commons_beach", "commons_room", "commons_kitchen", "commons_laundry", "commons_shore", "bonfire_pit"];
const INC = (s) => COMMONS.indexOf(s.location) >= 0;

// ── Viktor-Stand ──
const CUT = F("viktor_cut_off");
const TRUST = (s) => !!s.flags.viktor_trust && !s.flags.viktor_cut_off;
const NOTRUST = (s) => !TRUST(s) && !s.flags.viktor_cut_off;
// Rowan kann an Tag 25 mit zur Tür: Vertrauen, einmal drin gewesen, das Licht gesehen, nicht verpfiffen, nicht abgewiesen
const JOIN = (s) => TRUST(s) && !!s.flags.umbra_entered && !!s.flags.umb_lamp_seen && !s.flags.umb_told_tavita && !s.flags.umb_door_declined;
// Was Rowan über Mr. Grieve und Zimmer 9 weiß
const KEY9 = (s) => RK("silas_x_key_nine")(s);
const S14 = (s) => RK("silas_x_oils_umbra_locks")(s) || !!s.flags.umb_lied_silas || !!s.flags.umb_reached_ring;
// Was im Off geschah: Viktor ging in der Nacht von Tag 25 allein zur Tür (Standardfassung)

STORY.umbDoor = { JOIN, TRUST };

// ── Rowans Faktentexte, je nach Verlauf ──
STORY.factText = STORY.factText || {};
STORY.factText.rowan_x_room9_threshold = (s) => (s.flags || {}).umb_door_night
  ? "He stood at the threshold of room 9 in Umbra House with Viktor while Mr. Grieve sat inside, and looked, and took nothing." + ((s.flags || {}).umb_knocked ? " Viktor knocked first." : "") : null;

// ══════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
// S28 · STERNWARTE (Tag 24)
// ══════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
// Hinweis am Morgen: Dmitri kommt vom Strand (er schläft erst bei Tag), erwähnt die Sternwarte
scene("umb_star_tip", {
  background: "commons_beach",
  steps: [
    { flag: "umb_star_heard" },
    { show: "dmitri" },
    { text: "On the boardwalk [[dmitri|a boy in a gray beanie, under a blanket,]] is going home to bed as everybody else is coming out of it. He stops beside you with his thermos, as if he has been carrying a sentence all night and would like to put it down." },
    SAY("dmitri", "\"Clear tonight. All night.\" A slow look at the sky, which agrees with him. \"The astronomy club opens the observatory at ten. I joined the club for the hours.\""),
    SAY("dmitri", "\"Bring a jacket. The hill is honest about the cold.\" He goes up the steps of bungalow 6. \"Good night,\" he says, at a quarter past seven in the morning, and means it."),
    LEARN("dmitri_x_night_person")
  ]
});

scene("umb_stargazing", {
  background: "observatory_path",
  steps: [
    { run: (s) => { s.flags.umb_star_done = true; s.flags.umb_star_heard = true; if (s.minutes >= HM(22, 38)) s.flags.umb_star_late = true; } },
    { goto: "old_observatory", travel: 0 },
    { when: (s) => s.minutes < HM(22), text: "You are early. The dome sits dark on its hill with the pines leaning round it, and somebody inside is swearing gently at a padlock. At ten exactly the iron door gives." },
    TO(HM(22)),
    { when: NF("umb_star_late"), text: "The path comes up through wind-bent pines to a little copper-green dome. The slit in it stands open, a long blade of stars, and under it the brass refractor points at the sky like an old man pointing out a bird." },
    { when: F("umb_star_late"), text: "By the time you reach the top of the pine path the club night has been going for most of an hour. The slit in the copper dome stands open, a blade of stars, and the brass refractor inside has a short queue." },
    { text: "Two third-years from the club take turns at the eyepiece and argue in whispers about a double star. There is cocoa in a flask, passed from hand to hand, and nobody is in a hurry." },
    { bg: "observatory_path" },
    { show: "pippa" },
    { when: MT("pippa"), text: "Out on the iron catwalk that runs round the dome, Pippa has her camera on a tripod, aimed north over the dark ridge, and is guarding it with her whole body." },
    { when: UN("pippa"), text: "Out on the iron catwalk that runs round the dome, [[pippa|a freckled girl with a yellow bow tie]] has an old camera on a tripod, aimed north over the dark ridge, and is guarding it with her whole body." },
    WH(NF("umb_star_late"), SAY("pippa", "\"Star trails. Forty minutes, one plate, over the north ridge.\" She points at the tripod without letting go of it. \"If anyone breathes on the lens I will end them. Nicely. But I will.\"")),
    WH(F("umb_star_late"), SAY("pippa", "\"Shh. I mean, hi. I mean: the shutter's open. Forty minutes, over the ridge.\" A glare at the tripod, then at you. \"If anyone breathes on the lens I will end them.\"")),
    LEARN("pippa_x_long_exposure"),
    { show: ["noor", "georgie"] },
    { text: "Inside, by the eyepiece, [[georgie|a small girl with a plush dragon under one arm]] is counting stars under her breath, and [[noor|a girl with a rulebook]] is correcting her." },
    SAY("georgie", "\"Four hundred and six. Four hundred and seven —\""),
    SAY("noor", "\"That one is a planet.\" Exactly. A pause. \"You may keep it. It's a very good planet.\""),
    { text: "Georgie laughs first, and then Noor, behind her hand, as if a laugh were something you were supposed to file." },
    { show: "dmitri" },
    { when: MT("dmitri"), text: "Dmitri sits on an upturned crate by the door with the club's observing log on his knee, a blanket round him and the thermos between his boots. At night he looks like somebody who has just woken up properly." },
    { when: UN("dmitri"), text: "By the door, on an upturned crate, [[dmitri|a long boy in a gray beanie]] has the club's observing log on his knee and a blanket round him. At night he looks like somebody who has just woken up properly." },
    { show: "viktor" },
    { when: MT("viktor"), text: "And on the far side of the catwalk, where the rail looks north, stands Viktor, with his back to the sky. He isn't looking at the stars. He is looking at the ridge." },
    { when: UN("viktor"), text: "And on the far side of the catwalk, where the rail looks north, stands [[viktor|a man with a compass at his belt]], with his back to the sky. He isn't looking at the stars. He is looking at the ridge." },
    { when: TRUST, text: "He sees you and gives you one nod, the size of a bearing." },
    { when: CUT, text: "He sees you. He goes on looking at the ridge." },
    // Wer neben Rowan am Okular steht (Bibel: „whoever Rowan stands next to at the eyepiece will remember it with him“)
    { when: NF("umb_star_late"), choice: [
      { text: "Take your turn at the eyepiece with Noor and Georgie.", steps: [
        { text: "Noor lets you have the eyepiece and stands at your shoulder to tell you what you are looking at, which turns out to be a great deal: a smudge that is a whole other galaxy, and a white pin that is two stars pretending to be one." },
        SAY("noor", "\"To be precise, the light you are seeing left before the Academy was built.\" A pause. \"Before anything on this island was built.\" Another. \"It is not in the Charter. I checked.\""),
        SAY("georgie", "\"Can I tell Rowan about the one that's green? Please? It's my favorite. It doesn't count, it's a satellite, but it's my favorite.\""),
        { text: "It is a satellite. It goes over very slowly, and the three of you watch it all the way across the slit, because it seems rude not to." },
        { flag: "umb_star_eye_noor" }, AFF("noor", 1, "Shared the eyepiece"), AFF("georgie", 1, "Watched her satellite all the way across"), { time: 15 }] },
      { text: "Sit on the step by Dmitri and the observing log.", steps: [
        SAY("dmitri", "\"The log.\" He tilts the book so you can see it. \"Kept in many hands for sixty years. Look.\" Ink, pencil, ballpoint, one entry in crayon. \"Everybody writes the time. Nobody writes their name. I approve of them.\""),
        SAY("dmitri", "\"Twenty-two oh six: Saturn, clean. Twenty-two eleven: Noor says it is not Saturn.\" He writes it down. \"Twenty-two twelve: it is Saturn.\""),
        { text: "He pours you a cap of tea from the thermos. It is strong enough to stand a spoon in, and very welcome." },
        { flag: "umb_star_eye_dmitri" }, AFF("dmitri", 1, "Sat with him over the log"), LEARN("dmitri_9"), { time: 15 }] },
      { text: "Keep Pippa company by the tripod, at a respectful distance.", steps: [
        SAY("pippa", "\"You're standing exactly where I would have put you.\" Very quietly, as if the camera could hear. \"Downwind. You're a natural.\""),
        SAY("pippa", "\"Forty minutes is long enough to see the sky turn. The stars go round the pole like they're on a record.\" A pause. \"Grandad said the trick isn't the camera. It's not touching it.\""),
        { text: "So the two of you don't touch it, together, for a while, and it is surprisingly good company." },
        { flag: "umb_star_eye_pippa" }, AFF("pippa", 1, "Kept still beside her camera"), { time: 15 }] },
      { text: "Go round the catwalk and stand at the rail by Viktor.", steps: [
        { when: TRUST, text: "You lean on the cold rail beside him. He moves the cocoa flask an inch towards you without looking, which with Viktor is a whole conversation." },
        { when: NOTRUST, text: "You lean on the cold rail a little way along from him. He doesn't move away, which with Viktor is a sort of welcome." },
        { when: CUT, text: "You lean on the cold rail a little way along from him. He lets the distance stay exactly as it is." },
        WH(NOT(CUT), SAY("viktor", "\"North ridge.\" Flat. \"Three hundred and ten meters. The path goes up past here. Past here, it's keep-off.\"")),
        { flag: "umb_star_eye_viktor" }, { time: 15 }] }
    ] },
    // ── 22:40: das Licht ──
    { when: AND(NF("umb_star_late"), NF("umb_star_eye_viktor")), text: "A little before twenty to eleven you go out onto the catwalk to give the next person your turn, and end up at the north rail, next to Viktor, because that is where the cold air is." },
    { when: AND(NF("umb_star_late"), F("umb_star_eye_viktor")), text: "You stay at the rail. The cocoa goes cold in the cap of the flask. A little before twenty to eleven Viktor stops answering anything at all." },
    { when: NF("umb_star_late"), ...TO(HM(22, 40)) },
    { when: NF("umb_star_late"), text: "Below you the pines go down to the campus and its few late windows. Beyond them, on the ridge, Umbra House is a block of deeper dark against the jungle, its scaffolding a fine black lattice up one side." },
    { when: NF("umb_star_late"), text: "And in that block of dark, a window comes on." },
    { when: F("umb_star_late"), text: "You go round the catwalk to the north rail, where Viktor stands. And there, on the ridge, in the block of dark that is Umbra House, a window is lit." },
    { text: "It does not wander. It does not flicker. It is a small, steady, yellow light, high up at the end of the house, under the eaves." },
    { when: F("umb_fence_seen"), text: "You know that window. From the fence you saw a curtain up there, still tied back, nine years after anybody tied it." },
    { when: AND(F("umb_saw_room9_door"), NF("umb_fence_seen")), text: "You have stood in the corridor under that roof: the open doors, the pale patch on the paint, the one door at the end with its own lock." },
    { when: AND(F("umb_saw_room9_door"), F("umb_fence_seen")), text: "And you have stood in the corridor under that roof: the open doors, the pale patch on the paint, the one door at the end with its own lock." },
    { when: AND(F("umb_ghost_seen"), NF("umb_ghost_was_us")), text: "On Monday the whole Quad watched a light wander from window to window down there. This one doesn't go anywhere. It sits." },
    { when: F("umb_ghost_was_us"), text: "On Monday the light in that house was yours and Viktor's, and half the Commons stood on the Quad with a pan. Tonight Viktor is standing three feet from you." },
    { when: AND(NF("umb_fence_seen"), NF("umb_saw_room9_door"), NF("umb_ghost_seen"), NF("umb_ghost_was_us"), F("or_umbra_seen")), text: "The house with the scaffolding. The one Tavita pointed at from the fountain on the first day: shut nine years, building site, keep off." },
    LEARN("rowan_x_saw_room9_light"),
    // Viktor
    { when: TRUST, text: "Viktor's hands close on the rail. You hear it before you see it: the iron gives a small, cold creak." },
    WH(TRUST, SAY("viktor", "\"That's not me.\" A pause, long enough to take a bearing on. \"I'm here.\"")),
    WH(TRUST, LEARN("viktor_x_not_him")),
    { when: NOTRUST, text: "Viktor goes very still. He says nothing at all. The only thing you notice is that he has stopped blinking." },
    { when: CUT, text: "Viktor goes very still. He doesn't say anything to you; you are not, any longer, somebody he says things to." },
    { when: AND(TRUST, KEY9), think: "A ring of old keys, and one of them worn bright. I don't say it. He's already thinking it." },
    { when: AND(TRUST, F("umb_hinges_oiled")), think: "Oiled hinges. Somebody counts them." },
    { text: "Behind you, by the door, Dmitri has looked up from the log. He looks at the ridge for exactly as long as it takes to read a clock, and writes something down." },
    SAY("dmitri", "\"Twenty-two forty.\" Quietly, to nobody. \"A window.\""),
    LEARN("dmitri_x_star_log"),
    { text: "Inside, Georgie is still counting and Noor is still correcting her, and Pippa is guarding her shutter with her eyes shut. The stars go on being stars. The night is clear and very beautiful, and nothing in it moves except that you are both holding your breath." },
    { label: "talk" },
    { when: CUT, jump: "watch" },
    { when: NOTRUST, jump: "notrust" },
    { choice: [
      { text: "\"Tomorrow night. I'm coming.\"", steps: [ME("\"Tomorrow night. I'm coming.\""),
        { when: F("umbra_entered"), say: "viktor", text: "\"Movie night's at eight.\" He doesn't look away from the window. \"We go after. Half past ten. Behind here.\"" },
        { when: F("umbra_entered"), say: "viktor", text: "\"Bring nothing that rattles.\"" },
        WH(F("umbra_entered"), { flag: "umb_door_pact" }),
        WH(F("umbra_entered"), AFF("viktor", 1, "Didn't ask, said 'I'm coming'")),
        { when: AND(NF("umbra_entered"), F("umb_lookout")), say: "viktor", text: "\"You've kept watch at a shutter.\" Not unkindly. \"That isn't the same as the stairs in the dark. Not for this. Not your first time.\"" },
        { when: AND(NF("umbra_entered"), NF("umb_lookout")), say: "viktor", text: "\"You've never been inside.\" Not unkindly. \"The first time isn't going to be this.\"" },
        WH(NF("umbra_entered"), { flag: "umb_door_declined" }),
        WH(NF("umbra_entered"), SAY("viktor", "\"I'll tell you what's behind it.\" A pause. \"If anything is.\""))] },
      { text: "\"Ask Mr. Grieve. In daylight.\"", steps: [ME("\"Ask Mr. Grieve. In daylight.\""),
        SAY("viktor", "\"He'd say no.\" The light sits there, steady. \"He'd say it in daylight.\""),
        { text: "He doesn't say he won't go. He doesn't say anything else at all." },
        { flag: "umb_suggested_silas" }] },
      { text: "\"Tell Tavita.\"", steps: [ME("\"We should tell Tavita.\""),
        SAY("viktor", "\"Then don't come.\" Flat as a weather report. He turns, for the first time tonight, and looks right at you."),
        { choice: [
          { text: "\"Forget I said it.\"", steps: [ME("\"Forget I said it.\""),
            SAY("viktor", "\"Mm.\" He turns back to the ridge. It takes a while before he leans on the rail again."),
            AFF("viktor", -1, "Said 'tell Tavita'")] },
          { text: "Go down and tell Tavita.", steps: [
            { text: "You say nothing more to Viktor. You go down the pine path with your hands in your pockets, and on the Quad, as everyone always says, there is a lantern." },
            { show: "tavita" },
            { text: "[[tavita|The huge boy with the lantern badge]] is doing his round with a thermos and a book. He listens to the whole thing without interrupting: the window, the ridge, tomorrow night." },
            SAY("tavita", "\"Thank you for telling me, bro.\" Quietly, and he means it, which somehow makes it worse. \"It's Mr. Grieve's lock. I'll tell Mr. Grieve. Go to bed.\""),
            AFF("tavita", 1, "Told him straight"),
            { flag: "umb_told_tavita" }, { flag: "viktor_cut_off" },
            NOTE("viktor", "You told Tavita about Umbra House. He hasn't looked at you since."),
            { run: (s) => { s.flags.umb_lamp_seen = true; } },
            { time: 20 }, { goto: "quad", travel: 0 }] }
        ] }] },
      { text: "\"Leave it, Viktor.\"", steps: [ME("\"Leave it, Viktor.\""),
        SAY("viktor", "\"Nine years I've left it.\""),
        { text: "That is all. He doesn't say it angrily. He says it the way you would read out a distance from a map." },
        { flag: "umb_said_leave" }] },
      { text: "Say nothing. Stand next to him until it goes out.", steps: [
        { text: "You stand next to him. Neither of you says anything, and the not-saying is a thing the two of you are doing together." },
        AFF("viktor", 1, "Stood with him and didn't talk")] }
    ] },
    { when: F("umb_told_tavita"), jump: "home_tavita" },
    { jump: "out" },
    { label: "notrust" },
    { choice: [
      { text: "\"You all right?\"", steps: [ME("\"You all right?\""),
        SAY("viktor", "\"Mm.\""),
        { text: "It is the whole answer. He doesn't look away from the ridge to give it." }] },
      { text: "Tell Pippa there's a light in her picture.", steps: [ME("\"Pippa. There's a light on the ridge. In your picture.\""),
        SAY("pippa", "\"Don't move, don't move, don't — \" She doesn't touch the camera. \"A light? Ooh. That'll be a line on the plate. A little short line.\" Delighted. \"Thank you. I'll look for it.\""),
        LEARN("pippa_x_star_plate"),
        { text: "Viktor turns his head and looks at you, once. It is not a friendly look or an unfriendly one. It is the look of somebody writing down a time." }] },
      { text: "Just watch the window.", steps: [
        { think: "A light, in a house that's been shut for nine years. Somebody up there has matches, and patience." }] }
    ] },
    { jump: "out" },
    { label: "watch" },
    { text: "You watch the window. Viktor watches it too, a long way along the rail from you." },
    // ── 23:20: aus ──
    { label: "out" },
    TO(HM(23, 20)),
    { text: "At twenty past eleven the window goes out. Not slowly, the way a lamp dies, but all at once, the way a hand turns down a wick." },
    { text: "On the tripod the shutter closes with a small, satisfied click." },
    SAY("pippa", "\"Forty minutes. Nobody breathed.\" To the whole catwalk, as if announcing a birth. \"I'll be in the darkroom at six. Nobody touch me till then.\""),
    PHOTO("umb_star_trails", "Star trails over the north ridge, with a short unbroken line of lamplight in Umbra House's end window", { who: [] }),
    { run: (s) => { s.flags.umb_lamp_seen = true; } },
    { text: "Inside, the club is putting the cap on the refractor. Pippa folds the tripod, takes Georgie by the dragon and steers her down the Tower path; Noor goes with them, explaining the difference between a satellite and a wish." },
    { when: OR(F("umb_door_pact"), F("umb_door_declined")), bg: "commons_beach", text: "Viktor walks down the pine path with you as far as the row. He doesn't say anything. At the steps of bungalow 5 he stops." },
    { when: F("umb_door_pact"), say: "viktor", text: "\"Half past ten.\"" },
    { when: F("umb_door_declined"), say: "viktor", text: "\"I'll tell you.\" A pause. \"Sunday, maybe. Whenever.\"" },
    { when: OR(F("umb_suggested_silas"), F("umb_said_leave")), text: "When you look round for Viktor, he has already gone, and not down the pine path." },
    { when: AND(TRUST, NF("umb_door_pact"), NF("umb_door_declined"), NF("umb_suggested_silas"), NF("umb_said_leave")), text: "Viktor goes down the pine path ahead of you and doesn't wait, but at the bottom, where the path meets the row, he lifts one hand without turning round." },
    { when: OR(NOTRUST, CUT), text: "When you look round for Viktor, he has already gone." },
    { time: 25 },
    { goto: "commons_room", travel: 0 },
    { text: "Bungalow 7 is dark. You lie with your jacket still on for a while, looking at the ceiling fan, and the stars are still turning behind your eyes like a record." },
    { end: true },
    { label: "home_tavita" },
    { goto: "commons_room", travel: 0 },
    { text: "Bungalow 7 is dark. You lie with your jacket still on, and for a long time you don't sleep." },
    { think: "It was the right thing. It was the right thing, and he isn't ever going to forgive me for it." }
  ]
});

// Figuren vor der Kuppel: wer angesprochen wird, startet die Szene (oder sagt danach noch etwas)
scene("umb_star_fig", {
  steps: [
    { when: F("umb_star_done"), jump: "after" },
    { scene: "umb_stargazing" },
    { end: true },
    { label: "after" },
    { text: "The club night is winding down. The cocoa is gone, and somebody is putting the cap back on the refractor." },
    { time: 5 }
  ]
});

// ══════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
// S29 · DIE PLATTE (Tag 25)
// ══════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
scene("umb_plate", {
  steps: [
    { flag: "umb_plate_done" },
    { show: "pippa" },
    { when: AND(F("umb_lamp_seen"), MT("pippa")), text: "Pippa comes at you with a stiff paper sleeve held in both hands like a cake. Her fingers smell of fixer and she has not, by the look of her, been to bed." },
    { when: AND(F("umb_lamp_seen"), UN("pippa")), text: "The girl with the camera from the observatory comes at you with a stiff paper sleeve held in both hands like a cake. Her fingers smell of fixer and she has not, by the look of her, been to bed." },
    { when: NF("umb_lamp_seen"), text: "[[pippa|A freckled girl with a camera round her neck]] is showing a print to anybody who will stand still, and you have stood still." },
    WH(F("umb_lamp_seen"), SAY("pippa", "\"You were THERE. You have to see it. Darkroom at six, dry by eleven. Look.\"")),
    WH(NF("umb_lamp_seen"), SAY("pippa", "\"Stargazing night. Last night, the old observatory. Forty minutes, one plate. Look. No, properly. Hold it by the edges.\"")),
    { text: "The print is black and silver. The stars have turned in the forty minutes into long, curved, shining scratches, all going round the same point, like the grooves of a record. Under them the north ridge is a black line." },
    { text: "And on the ridge, in the black block of a house, there is one more mark: a tiny, unbroken bright stroke, exactly where a window would be, at the very end of the house." },
    SAY("pippa", "\"A light that didn't move for forty minutes.\" She taps it with a fingernail, not quite touching. \"Somebody sat very still in there.\""),
    LEARN("pippa_x_star_plate"),
    { run: (s) => { const p = (s.photos || []).find(x => x.id === "umb_star_trails"); if (p) p.developed = true; } },
    { when: NF("umb_lamp_seen"), run: (s) => { s.photos = s.photos || []; if (!s.photos.some(p => p.id === "umb_star_trails")) s.photos.push({ id: "umb_star_trails", subject: "Star trails over the north ridge, with a short unbroken line of lamplight in Umbra House's end window", who: [], off: true, day: 24, minutes: HM(22, 40), place: "old_observatory", developed: true }); } },
    { label: "ask" },
    { set: { umb_plate_more: 0 } },
    { choice: [
      { text: "\"Which building is that?\"", when: AND(NF("umb_lamp_seen"), (s) => !s.vars.umb_plate_q1), steps: [ME("\"Which building is that?\""),
        { set: { umb_plate_q1: 1 } },
        SAY("pippa", "\"Umbra. The one with the scaffolding. Builders by day, keep off, all that.\" She holds it up to the light. \"Isn't that GORGEOUS? A house nobody's allowed in, and somebody's reading in bed.\""),
        LEARN("rowan_x_saw_plate"), { set: { umb_plate_more: 1 } }] },
      { text: "\"Can I have a print?\"", when: (s) => !s.flags.umb_plate_print && !s.vars.umb_plate_q2, steps: [ME("\"Can I have a print?\""),
        { set: { umb_plate_q2: 1 } },
        SAY("pippa", "\"Two coins. For you, one.\" A grin. \"Overheads. Fixer doesn't grow on trees.\""),
        { choice: [
          { text: "Pay her the coin.", when: (s) => (s.coins || 0) >= 1, steps: [
            { coins: -1 }, { item: "Star-trail print" }, { flag: "umb_plate_print" },
            { text: "She slides a second print out of the sleeve, already dry, as if she had known. On the back, in pencil: NORTH RIDGE · 40 MIN · DAY 24 · P.L." },
            AFF("pippa", 1, "Bought a print")] },
          { text: "\"I'm broke. Another time.\"", when: (s) => (s.coins || 0) < 1, steps: [ME("\"I'm broke. Another time.\""),
            SAY("pippa", "\"Oh, take it. You can owe me a face. I'll collect.\""),
            { item: "Star-trail print" }, { flag: "umb_plate_print" }] },
          { text: "\"Maybe later.\"", steps: [ME("\"Maybe later.\"")] }
        ] },
        { set: { umb_plate_more: 1 } }] },
      { text: "\"Don't show it around.\"", when: (s) => !s.flags.umb_pippa_quiet && !s.flags.umb_pippa_lied, steps: [ME("\"Don't show it around. The house, I mean.\""),
        SAY("pippa", "\"Why?\" Not suspicious. Interested, which with Pippa is more dangerous."),
        { choice: [
          { text: "\"It's a friend's business.\"", steps: [ME("\"It's a friend's business. Not mine to tell.\""),
            SAY("pippa", "\"Ah.\" She looks at you the way she looks at people through the viewfinder, then slides the print back into the sleeve. \"Okay. It stays in the box. For now.\""),
            { flag: "umb_pippa_quiet" }, NOTE("pippa", "Promised to keep the star-trail plate with the lit window to herself, for now.")] },
          { text: "\"It's a smudge. Nobody'll care.\"", steps: [ME("\"It's a smudge. Nobody'll care.\""),
            SAY("pippa", "\"It's not a smudge.\" Quite cool. \"I know my smudges. I've got a drawer of them.\" She puts the print away herself."),
            { flag: "umb_pippa_lied" }, AFF("pippa", -1, "Called her plate a smudge")] }
        ] },
        { set: { umb_plate_more: 1 } }] },
      { text: "\"It's beautiful, Pippa.\"", steps: [ME("\"It's beautiful, Pippa.\""),
        SAY("pippa", "\"I know.\" Then, flustered at having said it: \"I mean the sky is. I just stood there.\" She goes pink to the bow tie. \"Okay. Bye. I'm going to show it to Georgie again.\"")] }
    ] },
    { when: (s) => s.vars.umb_plate_more === 1, jump: "ask" },
    { time: 10 }
  ]
});

// ══════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
// S30 · DIE TÜR (Tag 25, 22:30 bis 00:47) · HÖHEPUNKT
// ══════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
scene("umb_door", {
  background: "observatory_path",
  steps: [
    { run: (s) => { s.flags.umb_door_night = true; s.flags.umb_door_done = true; } },
    { goto: "old_observatory", travel: 0 },
    TO(HM(22, 30)),
    // 1. Hinauf
    { show: "viktor" },
    { text: "Behind the observatory the pines stop and the dark starts. Viktor is sitting on the old survey stone with his rucksack between his boots, exactly where the path goes on being keep-off." },
    WH(F("umb_door_pact"), SAY("viktor", "\"You came.\" As if checking a figure against a map. \"Good.\"")),
    WH(AND(NF("umb_door_pact"), F("umb_suggested_silas")), SAY("viktor", "\"You said daylight.\"")),
    WH(AND(NF("umb_door_pact"), F("umb_suggested_silas")), ME("\"I did.\"")),
    WH(AND(NF("umb_door_pact"), F("umb_suggested_silas")), SAY("viktor", "\"It isn't.\" He stands up. That is apparently the end of the argument.")),
    WH(AND(NF("umb_door_pact"), NF("umb_suggested_silas"), F("umb_said_leave")), SAY("viktor", "\"You said leave it.\"")),
    WH(AND(NF("umb_door_pact"), NF("umb_suggested_silas"), F("umb_said_leave")), SAY("viktor", "\"Mm.\" He looks at you a while longer. \"So did I. For nine years.\" He stands up.")),
    WH(AND(NF("umb_door_pact"), NF("umb_suggested_silas"), NF("umb_said_leave")), SAY("viktor", "\"You worked it out.\" Not a question. He makes room on the stone, then thinks better of it and stands.")),
    { text: "He opens the rucksack an inch to show you: a torch with tape over half the glass, a coil of rope, and a short iron bar with a flattened end." },
    SAY("viktor", "\"From the boathouse.\" He closes the flap. \"If it's locked, it comes off.\""),
    { time: 20 },
    { bg: "umbra_house" },
    { goto: "umbra_house", travel: 0 },
    { text: "The ridge path, the jungle closing over it, the scaffold ticking in the night wind, the fence. Viktor unwinds the garden wire at the cut place like a man opening a parcel he has opened before, and winds it up again behind you." },
    { bg: "umbra_scullery" },
    { text: "Round the back, the scullery shutter; over the sill; the kitchen, where nine years of dust have kept everything exactly where somebody left it on a Thursday." },
    { bg: "umbra_hall" },
    { when: F("umb_took"), text: "In the hall, the coats on their hooks. You know which hook is empty. You don't look at it, and Viktor doesn't look at you not looking." },
    { when: NF("umb_took"), text: "In the hall, the coats on their hooks, the black collars darker than the dark. Your own gray collar feels very thin." },
    { bg: "umbra_stairs" },
    { text: "Then the stairs, with Viktor's torch on the treads, the half with no tape on it pointed at the floor." },
    { time: 10 },
    // 2. Der Flur
    { text: "The upper corridor. All the doors stand open, the way they did the first time, every room left mid-sentence." },
    { text: "All but the last. And under the last door there is a strip of light on the boards." },
    { text: "Warm, yellow, lamplight. It doesn't move." },
    { text: "Viktor stops so suddenly you nearly walk into him. He switches off the torch. In the dark the strip under the door is the brightest thing in the house." },
    { text: "He goes up to the door and lays his flat hand on the pale, worn patch in the paint at head height, where a great many hands have been before his." },
    SAY("viktor", "\"Somebody's done this for years.\" Barely a breath."),
    // 3. Wahl A
    { choice: [
      { text: "Put your hand on his shoulder.", steps: [
        { text: "You put your hand on his shoulder. He doesn't turn round. Under your palm you feel him breathe in, once, all the way, and let it go." },
        AFF("viktor", 1, "Hand on the shoulder at the door")] },
      { text: "\"Knock.\"", steps: [ME("\"Knock.\" It comes out as a whisper."),
        { text: "Viktor stares at you in the dark. Then, slowly, he lifts his hand and knocks: twice, politely, the way you would knock on a teacher's door to hand in something late." },
        { flag: "umb_knocked" }] },
      { text: "\"Use the bar. Now.\"", steps: [ME("\"Use the bar. Now, before we lose our nerve.\""),
        { text: "Viktor has the iron out of the rucksack before you have finished the sentence. He sets the flat end to the gap by the lock." },
        { text: "From the other side of the door, close and calm, an old man's voice:" },
        SAY("silas", "\"Don't you mark that door.\""),
        { flag: "umb_bar" }, AFF("silas", -1, "Put a bar to the door")] }
    ] },
    // 4. Die Tür geht auf
    { text: "A key turns in the lock. From the inside." },
    { text: "The door opens." },
    { show: "silas" },
    { when: MT("silas"), text: "Mr. Grieve is sitting on a made-up camp bed under the eaves, his storm lantern turned low on the desk, his cap held in both hands between his knees. He does not get up." },
    { when: UN("silas"), text: "[[silas|An old man with a gray beard and an oilskin coat]] is sitting on a made-up camp bed under the eaves, a storm lantern turned low on the desk, his cap held in both hands between his knees. He does not get up." },
    SAY("silas", "\"Not my business,\" he says. \"But it's my lock.\""),
    LEARN("silas_x_sits_in_room9"),
    { when: F("umb_knocked"), say: "silas", text: "\"You knocked.\" A long look at Viktor's hand, still raised. \"That counts.\"" },
    { when: F("umb_bar"), say: "silas", text: "\"Put that down, lad. It's the boathouse's, and they'll want it back with no paint on it.\"" },
    { when: F("umb_bar"), text: "Viktor lowers the bar. He doesn't seem to know he is doing it." },
    // 5. Der Gang
    { text: "Mr. Grieve looks at Viktor for a long time: the boots, the jacket, the compass on the belt. The way you look at the sky before weather." },
    SAY("silas", "\"You've his walk. I knew it on the quay.\""),
    SAY("viktor", "\"Whose walk.\""),
    SAY("silas", "\"Your father's.\" Low and slow, like evidence. \"He tipped his hat to this house every morning, going down to his work. Made the lads laugh. He did it anyway.\""),
    LEARN("silas_x_knew_hale"),
    WITNESS(["viktor"], "silas_x_knew_hale", "silas_x_sits_in_room9"),
    { when: F("umb_lied_silas"), text: "Then his eyes come round to you, and stay a beat too long." },
    { when: F("umb_lied_silas"), say: "silas", text: "\"And you told me once you'd not been out with him.\" No heat in it at all. \"I remember what I'm told. It's a habit.\"" },
    { when: AND(F("umb_reached_ring"), NF("umb_lied_silas")), say: "silas", text: "\"And you're the one reached for my ring at the fence.\" A small nod, as if filing it. \"Well. You're here now.\"" },
    { when: AND(S14, NF("umb_lied_silas"), NF("umb_reached_ring")), say: "silas", text: "\"And you polished my lens and didn't use your sleeve.\" To you, briefly. \"Hm.\"" },
    { when: F("umb_ghost_was_us"), say: "silas", text: "\"Monday last you had a lamp lit downstairs while half the Commons stood on the Quad with a frying pan.\" Something that might be a smile goes into the beard and doesn't come out. \"I was on the stair. I counted them.\"" },
    // 6. Der Blick
    { text: "He gets up then, slowly, the bad knee first, and stands aside from the doorway." },
    SAY("silas", "\"Look, then. From the door.\" A pause that is not unfriendly. \"Nothing goes out of this room.\""),
    { bg: "umbra_room9" },
    { text: "A narrow study under the eaves, gray with nine years of dust. Shelves bowed under site reports and bound rubbings. One wall covered in maps of the island, stuck with pins and thread, too far off in the lamplight to read." },
    { text: "A field desk under the window, and on it two lamps: Mr. Grieve's storm lantern, lit; and beside it an old brass oil lamp, cold, its wick gone dry and brown. A pipe. A mug with a ring dried into it." },
    { text: "And over the desk, at eye level, pinned to the plaster: a child's drawing in crayon. A man in a big hat, with a shovel taller than he is, standing on a brown line that is the ground." },
    { text: "In the corner, in capitals that slope downhill and get bigger as they go: VIKTOR." },
    // 7. Viktor
    { text: "Viktor doesn't go in. He stands with the toes of his boots exactly on the line of the threshold, as if it were the edge of something." },
    SAY("viktor", "\"I drew that.\" Very quietly. A pause. \"I was nine. I sent it in a letter.\""),
    LEARN("viktor_x_drawing_room9"),
    WITNESS(["silas"], "viktor_x_drawing_room9"),
    SAY("silas", "\"He pinned it the day it came.\" Mr. Grieve is looking at the drawing, not at either of you. \"Showed it to the whole house. Said the hat was wrong. Said he'd buy one like it.\""),
    LEARN("rowan_x_room9_threshold"),
    // 8. Wahl B (Rowan spricht)
    { choice: [
      { text: "Say nothing. Stand beside him.", steps: [
        { text: "You stand beside him at the edge of the threshold, close enough that your shoulders almost touch, and you don't say anything at all." },
        { text: "Mr. Grieve looks at you once, briefly, the way he looks at the sky to see if it will hold." },
        AFF("viktor", 2, "Stood beside him at the door"), AFF("silas", 1, "Knows when to hold his tongue")] },
      { text: "\"Mr. Grieve, he has a right to be in here.\"", steps: [ME("\"Mr. Grieve, he has a right to be in here.\""),
        SAY("silas", "\"Aye.\" Not arguing. \"And I've a right to be asked.\""),
        { when: F("umb_lied_silas"), say: "silas", text: "\"By folk who don't say 'no' to me when they mean 'once'.\" He lets that sit. \"But he didn't lie to me. You did.\"" },
        { flag: "umb_spoke_for_viktor" }, AFF("silas", 1, "Spoke up for the boy"), AFF("viktor", 1, "Spoke up for him")] },
      { text: "\"We were only looking around.\"", steps: [ME("\"We were only looking around. We didn't come for this room.\""),
        SAY("silas", "\"Were you.\""),
        { text: "That is all he says. He doesn't need to say more. Beside you Viktor's jaw goes tight; you came for this room, and all three of you know it." },
        { flag: "umb_lied_silas" }, { flag: "umb_door_lie" }, AFF("silas", -2, "Lied to him, at that door")] },
      { text: "\"Give him the key.\"", steps: [ME("\"Give him the key, Mr. Grieve. It's his father's room.\""),
        SAY("silas", "\"No.\""),
        { text: "That's all. He doesn't explain it or soften it. It sits in the room like the second lamp." },
        { flag: "umb_gave_key_demand" }, AFF("silas", -1, "Told him to hand over the key")] },
      { text: "\"There's a jacket missing from the hall. I took it. I'll bring it back.\"", when: F("umb_took"), steps: [
        ME("\"There's a jacket missing from the hall. Third row. I took it. I'll bring it back.\""),
        { text: "Mr. Grieve looks at you a long while. Viktor looks at the floor." },
        SAY("silas", "\"Sunday.\" Just that. Then: \"That was well done. It's harder to say than to do.\""),
        { flag: "umb_jacket_promised" }, AFF("silas", 2, "Owned up to the jacket")] }
    ] },
    // 9. Viktors Ausbruch (nur nach der Lüge oder „Give him the key.“)
    { when: AND(NF("umb_door_lie"), NF("umb_gave_key_demand")), jump: "sunday" },
    SAY("viktor", "\"Nine years.\" Not loud. Much worse than loud. \"You've had the key nine years.\""),
    SAY("silas", "\"I have.\" He doesn't look away. \"I've kept it nine years for somebody to ask me for it. In daylight, with a reason.\" A pause. \"Not through the scullery.\""),
    { text: "For a long moment nobody moves. The lantern hisses very faintly. Viktor's hands open and close at his sides, and then, slowly, stay open." },
    // 10. Die Verabredung
    { label: "sunday" },
    { text: "Mr. Grieve stands up properly and puts his cap on, settling it with both hands, as if the next thing to be said needs a cap for it." },
    SAY("silas", "\"Sunday. After I've wound the clock.\" He looks from one of you to the other. \"Come to the light, the both of you.\""),
    SAY("silas", "\"Ask me then.\" A long pause, not unfriendly. \"Ask me straight.\""),
    { flag: "umb_sunday" },
    LEARN("silas_x_sunday"),
    WITNESS(["viktor"], "silas_x_sunday"),
    NOTE("silas", "Sat in room 9 of Umbra House with the lamp low. Asked you and Viktor to the lighthouse on Sunday, after he winds the clock: 'Ask me then. Ask me straight.'"),
    NOTE("viktor", "A drawing he made at nine hangs over the desk in room 9."),
    { when: F("umb_suggested_silas"), say: "silas", text: "\"And somebody told you to come and ask me in daylight, didn't they.\" To Viktor, but with a glance your way. \"Your friend had the right of it.\"" },
    { when: F("umb_suggested_silas"), text: "Viktor doesn't ask how he knows. You don't either. On this island the keeper seems to hear things the way the lighthouse sees ships." },
    { when: F("umb_lied_silas"), say: "silas", text: "\"You too.\" To you, plainly. \"Bring the truth this time. It's lighter to carry.\"" },
    // 11. Hinaus durch die Vordertür
    { text: "He turns the lantern up a notch and turns the brass lamp not at all. He locks room 9 behind him with a key from an old iron ring, and the ring goes into his coat." },
    { when: KEY9, text: "Nine, worn bright. You see it go past, in the lamplight, and you don't say anything." },
    { bg: "umbra_house" },
    { text: "He doesn't take you back to the scullery. He takes you down the main stair, past the coats, past the duel still waiting on its stone table, to the front door, and unlocks it." },
    SAY("silas", "\"Front door.\" He holds it open. \"You came in like thieves. You can go out like guests.\""),
    { text: "Outside the night smells of pine and the sea. He locks the door again behind the three of you, and the padlock on the gate after that, and it doesn't rattle in his hands." },
    SAY("silas", "\"Go down by the observatory. The big lad's on the Quad with his lantern.\" He turns away along the fence, the other way, towards the trail. \"Sunday.\""),
    { time: 50 },
    // 12. Abstieg
    { bg: "old_observatory" },
    { goto: "old_observatory", travel: 0 },
    { text: "Viktor doesn't say anything all the way down the ridge path. Not at the fence, not in the jungle, not where the pines start. At the observatory he stops, by the survey stone, and looks back up the dark." },
    SAY("viktor", "\"He knew on the quay.\" A pause. \"Everyone on this island knew but me.\""),
    LEARN("viktor_x_everyone_knew"),
    { choice: [
      { text: "\"Now you know he'll talk.\"", steps: [ME("\"Now you know he'll talk.\""),
        SAY("viktor", "\"Sunday.\" He says it like the name of a place on a map he has finally found."),
        AFF("viktor", 1, "Pointed him at Sunday")] },
      { text: "\"Are you all right?\"", steps: [ME("\"Are you all right?\""),
        SAY("viktor", "\"No.\" A long pause. \"Yes.\" Another. \"Mm.\""),
        AFF("viktor", 1, "Asked if he was all right")] },
      { text: "Walk him to the steps of five.", steps: [
        { bg: "commons_beach" },
        { text: "You walk with him down to the row without saying anything. At bungalow 5 the porch light is off. Through the screen door you can see Ed asleep on his back with his hat on." },
        { show: "ed" },
        { text: "Viktor goes in without a sound and sets a second bottle of water down by Ed's bed, the way he does every night, and comes back out to the step." },
        SAY("viktor", "\"Night.\" And then, as you turn to go: \"Thanks.\""),
        AFF("viktor", 1, "Walked him home")] }
    ] },
    { time: 17 },
    { goto: "commons_room", travel: 0 },
    { bg: "commons_beach" },
    { text: "You get back to the row at a quarter to one. On the porch of bungalow 6 a light is still on, and a blanket with a man in it lifts one hand an inch off a thermos as you go past." },
    { bg: "commons_room" },
    { text: "In bungalow 7 you lie down in your clothes. Somewhere above you, in the dark, a crayon man in a big hat is holding a shovel taller than he is." },
    { scene: "sleep" }
  ]
});

// Standardfassung: Viktor ging allein; mit Vertrauen sagt er es Rowan am Morgen von Tag 26 in zwei Sätzen
scene("umb_viktor_sunday", {
  steps: [
    { show: "viktor" },
    { text: "On the boardwalk Viktor falls into step beside you, which he never does. He smells of pine and old dust, and his boots are wet to the ankle." },
    { when: F("umb_told_tavita"), jump: "cut" },
    SAY("viktor", "\"The keeper was in there.\" Flat, to the sea. \"He wants us Sunday.\""),
    { text: "That is the whole report. He doesn't say what was behind the door. Then, after a long time, as if adding a figure he had left off a map:" },
    SAY("viktor", "\"There's a drawing of mine on his wall.\" He walks on before you can say anything."),
    { flag: "umb_sunday" },
    LEARN("silas_x_sunday", "silas_x_sits_in_room9"),
    NOTE("silas", "Was sitting in room 9 of Umbra House when Viktor went to the door. Wants him, and you, at the lighthouse on Sunday."),
    { end: true },
    { label: "cut" },
    { text: "He walks past you on the boardwalk, close enough to touch, and doesn't look at you. It is very thorough, the way he doesn't look." }
  ]
});

// Am Morgen nach der Tür: eine Zeile Müdigkeit
scene("umb_after_door", {
  background: "commons_room",   // Baylees Becher auf dem Koffer, Bungalow 7
  steps: [
    { flag: "umb_tired" },
    { when: (s) => s.day % 2 === 0, show: "baylee" },
    { when: (s) => s.day % 2 === 0, text: "Baylee has left a mug of coffee on your trunk again. This morning it is a very large mug. He looks at you over his own, and says nothing about the time you came in, in a way that says he knows it to the minute." },
    { when: (s) => s.day % 2 === 1, show: "nathan" },
    { when: (s) => s.day % 2 === 1, say: "nathan", text: "\"Rowan. You look like a sock.\" Concerned. \"A sock somebody slept in.\"" }
  ]
});

// ══════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
// S31 · DER LETZTE ABEND (Tag 26) · nur ein Tupfer, kein Omen
// ══════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
scene("umb_last_evening", {
  background: "commons_beach",
  steps: [
    { flag: "umb_last_done" },
    { show: ["viktor", "ed"] },
    { when: (s) => s.minutes < HM(18, 20) || s.minutes >= HM(21, 40), text: "On the steps of bungalow 5 there is a card table made of an upturned crate, and round it, for once, all three of its residents: Ed in his hat, Tomi with his ledger, and Viktor, playing." },
    { when: (s) => s.minutes >= HM(18, 20) && s.minutes < HM(21, 40), text: "On the steps of bungalow 5 there is a card table made of an upturned crate. Tomi has gone to the Friday draft in town; Ed and Viktor are playing without him, and Ed is losing with enormous dignity." },
    { when: (s) => s.minutes < HM(18, 20) || s.minutes >= HM(21, 40), text: "Viktor loses a hand to Tomi, cheerfully, and pays up in jerky. Tomi enters it in the ledger as if it were a currency." },
    { when: (s) => s.minutes >= HM(18, 20) && s.minutes < HM(21, 40), say: "ed", text: "\"I'm letting him win. It's a strategy. It's called the long game.\" He loses again. \"It's a VERY long game.\"" },
    { when: AND(F("umb_sunday"), NOT(CUT)), text: "Viktor looks up when you come along the boardwalk." },
    WH(AND(F("umb_sunday"), NOT(CUT)), SAY("viktor", "\"Sunday.\"")),
    // Standardfassung: Viktor war allein an der Tür; wer Vertrauen hat und ihn heute früh verpasst hat, hört es jetzt
    { when: AND(NF("umb_sunday"), NF("umb_door_night"), TRUST), text: "Viktor looks up when you come along the boardwalk. He puts his cards face down on the crate and comes to the rail, which he never does." },
    WH(AND(NF("umb_sunday"), NF("umb_door_night"), TRUST), SAY("viktor", "\"The keeper was in there. Last night.\" Low, so Ed won't hear. \"He wants us Sunday.\"")),
    WH(AND(NF("umb_sunday"), NF("umb_door_night"), TRUST), LEARN("silas_x_sunday", "silas_x_sits_in_room9")),
    { when: AND(NF("umb_sunday"), NF("umb_door_night"), TRUST), flag: "umb_sunday" },
    { when: AND(NF("umb_sunday"), NOT(CUT)), text: "Viktor looks up when you come along the boardwalk, and nods once, and goes back to his cards." },
    { when: CUT, text: "Viktor doesn't look up when you come along the boardwalk. His cards are very interesting." },
    { choice: [
      { text: "Challenge Viktor to a casual game on the crate.", when: NOT(CUT), steps: [
        { scene: "duelw_viktor" },
        AFF("viktor", 1, "A game on the steps, the last Friday")] },
      { text: "Sit on the step and watch for a while.", steps: [
        { text: "You sit on the step with your back against the rail. The sea is quiet, the bulbs along the boardwalk are on, and down the row somebody is laughing at a story you only hear the end of. It is an entirely ordinary Friday, and very good." },
        { time: 30 }] },
      { text: "Say goodnight and move on.", steps: [
        { text: "You say goodnight. Ed says it back three times, once for each of them." }] }
    ] }
  ]
});

// ══════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
// S32 · DMITRIS LOG (Tag 6–26, nachts auf der Veranda von Bungalow 6)
// ══════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
// Einträge: [Bit, ab Tag (gilt am Abend dieses Tages), Bedingung, Zeile]. Nur Uhrzeiten, keine Namen; „five“ und „seven“ sind Bungalows.
const DM_LOG = [
  [1, 9, (s) => !s.flags.umb_rope_held, "\"Twenty-one oh four: five, rope, out.\" He turns a page. \"Oh-four-twelve: five, back. Dust on him like flour.\""],
  [1, 9, (s) => !!s.flags.umb_rope_held, "\"Twenty-one oh four: five and seven, rope, out.\" He does not look at you. \"After midnight: seven, back, alone. I was pouring; I missed the minute.\" A sigh. \"Oh-four-twelve: five, back. Dust like flour.\""],
  [2, 11, () => true, "\"Oh-one-fifty-five: a lantern on the jungle trail.\" A sip. \"Going slowly. Coming back at dawn. It does this some nights.\""],
  [4, 16, (s) => !!s.flags.umb_ruins_night, "\"Just before dawn: five and seven, back together. Woodsmoke on both of them.\" Drily: \"Seven yawned on the step for one minute and forty seconds.\""],
  [8, 19, (s) => !!s.flags.umbra_entered, "\"Just after one: five and seven, back from the north. Quiet as cats.\" A pause. \"Five is quiet as a cat. Seven is quiet as a person thinking about cats.\""],
  [16, 25, (s) => !!s.flags.umb_lamp_seen, "\"Wednesday, at the observatory: twenty-two forty, a window on the ridge. Twenty-three twenty, the window out.\" He closes the book on his thumb. \"Forty minutes. The same as Pippa's plate. I like it when things agree.\""],
  [32, 26, (s) => !s.flags.umb_door_night, "\"Last night. Oh-oh-forty-seven: five, back by the front path.\" He turns the cup in his hands. \"With the keeper. The keeper had his lantern.\""],
  [32, 26, (s) => !!s.flags.umb_door_night, "\"Last night. Oh-oh-forty-seven: five and seven, back by the front path.\" A look, finally, over the rim of the cup. \"Not over the fence. By the path. I wrote it down twice, to be sure.\""],
];
const DM_DUE = (s) => DM_LOG.filter(e => s.day >= e[1] && e[2](s) && !(((s.vars || {}).umb_dmitri_heard || 0) & e[0]));
scene("umb_dmitri", {
  background: "commons_beach",
  steps: [
    { run: (s) => { s.vars.umb_dmitri_day = s.day; s.vars.umb_dmitri_n = (s.vars.umb_dmitri_n || 0) + 1; } },
    { show: "dmitri" },
    { when: (s) => s.vars.umb_dmitri_n === 1 && UN("dmitri")(s), text: "One porch on the row is still lit: bungalow 6. [[dmitri|A man in a gray beanie, under a blanket,]] sits there with a thermos and a notebook. When he sees you he lifts the second cup an inch off the boards. An offer, no more." },
    { when: (s) => s.vars.umb_dmitri_n === 1 && MT("dmitri")(s), text: "One porch on the row is still lit: bungalow 6. Dmitri sits there under his blanket with a thermos and a notebook. When he sees you he lifts the second cup an inch off the boards. An offer, no more." },
    { when: (s) => s.vars.umb_dmitri_n > 1, text: "The porch light of bungalow 6. Dmitri has poured the second cup before you reach the step." },
    { text: "You sit. The tea is black, sweet and nearly solid. For a while the two of you watch the dark like people watching a match." },
    { when: (s) => s.vars.umb_dmitri_n === 1, say: "dmitri", text: "\"I write down what the row does after the lights go out.\" He taps the notebook. \"Only the times. No names. A name is gossip. A time is a fact.\"" },
    LEARN("dmitri_9"),
    { when: (s) => DM_DUE(s).length === 0, jump: "quiet" },
    { when: (s) => DM_DUE(s).length > 0, say: "dmitri", text: (s) => DM_DUE(s)[0][3] },
    { run: (s) => { const e = DM_DUE(s)[0]; if (e) s.vars.umb_dmitri_heard = (s.vars.umb_dmitri_heard || 0) | e[0]; } },
    { when: (s) => DM_DUE(s).length > 0, say: "dmitri", text: (s) => DM_DUE(s)[0][3] },
    { run: (s) => { const e = DM_DUE(s)[0]; if (e) s.vars.umb_dmitri_heard = (s.vars.umb_dmitri_heard || 0) | e[0]; } },
    LEARN("dmitri_x_log_five"),
    { choice: [
      { text: "\"Who's five?\"", steps: [ME("\"Who's five?\""),
        SAY("dmitri", "\"A bungalow.\" Mild. \"Bungalows don't mind being written down.\"")] },
      { text: "\"Do you write me down too?\"", steps: [ME("\"Do you write me down too?\""),
        SAY("dmitri", "\"Seven.\" He shows you a column. \"You are a very boring seven. It is restful.\"")] },
      { text: "Drink the tea and say nothing.", steps: [
        { text: "You drink the tea and say nothing. Dmitri seems to think this is the best thing anybody has done on his porch all week." }] }
    ] },
    { jump: "end" },
    { label: "quiet" },
    SAY("dmitri", "\"Nothing tonight yet.\" He looks along the dark row with great satisfaction. \"Twenty-three oh-something: seven, on my porch, drinking my tea. I'll write it down later.\""),
    { label: "end" },
    { when: (s) => s.vars.umb_dmitri_n <= 3, ...AFF("dmitri", 1, "Took the second cup") },
    { time: 20 }
  ]
});

// ══════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
// S34 · UMBRA II (Bootshaus, ab Tag 15) und S33 · GULL ROCK (ab Tag 20)
// ══════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
const SAO_HERE = (s) => { const a = STORY.ambient; return !!(a && a.at && a.at("saoirse", s) === "boat"); };
const VIK_NETS = (s) => s.minutes >= HM(18) && s.minutes < HM(20) && !s.flags.viktor_cut_off;
scene("umb_boat", {
  background: "boathouse",
  steps: [
    { when: F("umb_boat_seen"), jump: "again" },
    { flag: "umb_boat_seen" },
    { text: "On a trolley at the top of the slipway sits a small sailing dinghy, freshly sanded on one side and not on the other. Somebody has painted over the name on the transom, not very hard. Under the new white the old black letters show through:" },
    { text: "UMBRA II." },
    { when: SAO_HERE, show: "saoirse" },
    { when: SAO_HERE, text: "[[saoirse|A barefoot girl with salt-stiff copper curls]] is lying in the bottom of it with her feet on the gunwale and a sanding block on her stomach." },
    WH(SAO_HERE, SAY("saoirse", "\"She's mine, before you ask. Bought her off the keeper for a crate of beer.\" She doesn't open her eyes. \"Best crate I ever spent.\"")),
    { when: VIK_NETS, show: "viktor" },
    { when: VIK_NETS, text: "On a bench by the doors, with a heap of net across his knees, Viktor is mending a hole with a wooden needle, for no reason that anybody has ever given. He looks up at the dinghy when you do." },
    { when: VIK_NETS, text: "He gets up and goes over to the transom, and stands there. He doesn't say anything. He puts two fingers on the letters under the paint, the U and the M, as if checking that they are really there." },
    WH(VIK_NETS, { flag: "umb_boat_viktor" }),
    { choice: [
      { text: "\"Umbra had a boat?\"", steps: [ME("\"Umbra had a boat?\""),
        { when: SAO_HERE, say: "saoirse", text: "\"Everything here had a boat once.\" She opens one eye. \"I don't know what it means, pet. I just know she goes about like a dream if you sit still in her.\"" },
        { when: NOT(SAO_HERE), text: "Nobody answers. The boathouse creaks round you, sandy and warm, and the dinghy sits there with two names on her." },
        LEARN("saoirse_x_umbra_dinghy")] },
      { text: "Leave Viktor to it.", when: VIK_NETS, steps: [
        { text: "You go and look very hard at a kayak instead. After a while Viktor goes back to his bench and his net." },
        { when: TRUST, text: "On your way out he says, to the net, \"Thanks.\"" },
        { when: TRUST, ...AFF("viktor", 1, "Left him alone with the name") },
        LEARN("saoirse_x_umbra_dinghy")] },
      { text: "Run a hand along the sanded side.", steps: [
        { text: "The new wood is smooth as skin. The old side is rough with nine years of salt. She is a nice little boat, whoever she belonged to." },
        LEARN("saoirse_x_umbra_dinghy")] }
    ] },
    { time: 10 },
    { end: true },
    { label: "again" },
    { text: "UMBRA II sits on her trolley at the top of the slipway, half white and half not." },
    { when: AND(SAO_HERE, (s) => s.day >= 20, NF("islet_seen"), (s) => s.minutes < HM(15)), choice: [
      { text: "Ask Saoirse to take you out to Gull Rock.", steps: [ME("\"Would you take me out to Gull Rock?\""), { scene: "umb_islet" }] },
      { text: "Just look at the boat.", steps: [{ text: "You look at the boat. The boat, in her way, looks back." }] }
    ] },
    { time: 5 }
  ]
});

scene("umb_islet", {
  background: "boathouse",   // Aufbruch an der Slipanlage; goto islet wechselt nach Gull Rock
  steps: [
    { show: "saoirse" },
    SAY("saoirse", "\"Gull Rock.\" She is already swinging her legs over the side. \"There's nothing out there but seals and a hut, and the seals have better manners. Grab the bow.\""),
    { when: AND(TRUST, NF("umb_islet_asked_v")), choice: [
      { text: "\"Can Viktor come? He'd want to see the boat go.\"", steps: [ME("\"Can Viktor come?\""), { flag: "umb_islet_asked_v" },
        SAY("saoirse", "\"The quiet one with the compass?\" A slow, lazy grin. \"He can row. I'm not rowing a man who owns a compass.\""),
        { text: "Viktor, fetched from wherever Viktor goes, turns up at the slipway with wet boots and no questions. He takes the oars without being asked and rows as if he had been born doing it." },
        { flag: "umb_islet_viktor" }] },
      { text: "\"Just us.\"", steps: [ME("\"Just us.\""), { flag: "umb_islet_asked_v" }] }
    ] },
    { goto: "islet", travel: 0 },
    { text: "A quarter of a mile of water so clear the boat seems to hang in the air over its own shadow. Then a hump of rock and salt grass, one wind-bent tree, a beach of crushed white shell." },
    { text: "Seals haul out on the seaward ledges and regard you with enormous, polite eyes. From here the whole island looks small and whole: the tower, the roofs, the mountain with its cap of cloud." },
    { run: (s) => { s.flags.islet_seen = true; } },
    { text: "Up from the shell beach stands a hut of old stone with no roof to speak of. Inside: a bed frame with no bed in it, most of the plaster gone, a square of sky for a ceiling." },
    { text: "Low on the wall by the bed, where somebody lying down could reach it, there are letters scratched into the plaster with something sharp. Nine pairs of initials, in nine different hands, in a neat block, the way a team signs something before a match." },
    { text: "Most are worn soft by nine years of salt air. Two you can still read clearly: D.O., and at the top, in a bigger, steadier hand, A.H. Beside the block, two straight strokes, the way you count days." },
    { flag: "umb_islet_initials" },
    LEARN("rowan_x_gull_rock_initials"),
    { when: F("umb_islet_viktor"), show: "viktor" },
    { when: F("umb_islet_viktor"), text: "Viktor crouches by the wall for a long time. He doesn't touch the letters. He counts them with his eyes, the way he counts paces." },
    { when: F("umb_islet_viktor"), text: "His eyes stop at the top of the block, at the A.H., and stay there." },
    WH(F("umb_islet_viktor"), SAY("viktor", "\"Two days' wait.\" A pause. \"Nine of them.\" Another. \"He signed first. He would.\"")),
    WH(F("umb_islet_viktor"), LEARN("viktor_x_counted_initials")),
    { when: F("umb_islet_viktor"), text: "He stands up, and goes out, and sits on the shell beach with the seals for a while. Saoirse doesn't ask him anything, which is why he came." },
    { when: AND(F("umb_islet_viktor"), F("umb_yearbook_seen")), think: "Nine initials on a wall: the eight from the yearbook, and the man at the top of the staff page. Two strokes, for two days of weather. Then whatever came after." },
    { when: NF("umb_islet_viktor"), choice: [
      { text: "\"Who's D.O.?\"", steps: [ME("\"Saoirse. Who's D.O.?\""),
        SAY("saoirse", "\"No idea. Some lot who got stuck out here waiting on weather.\" She lies back on the warm rock. \"The seals know. They're not saying.\"")] },
      { text: "Count the strokes again.", steps: [{ think: "Two. Two days. Nine people sat out here waiting for something, and wanted to remember exactly how long." }] }
    ] },
    { text: "It is, of all the places on the map, the one that feels safest: sun on stone, the seals, nobody wanting anything. You stay till the tide turns." },
    AFF("saoirse", 1, "Came out to Gull Rock"),
    { time: 180 },
    { goto: "boathouse", travel: 0 },
    { text: "The dinghy grounds on the slipway with a long, soft hiss. Saoirse hops out barefoot into the shallows and pulls her up, UMBRA II and all." }
  ]
});

// ══════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
// S35 · DIE ANHÖRUNG (Folgetag nach umb_caught)
// ══════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
// War Viktor in jener Nacht mit draußen? (Var umb_caught_with: "alone" | "viktor"; sonst aus den Nachtgängen geschlossen)
const WITH_V = (s) => { const w = (s.vars || {}).umb_caught_with; if (w) return w === "viktor";
  return !!(s.flags.umbra_entered || s.flags.umb_lookout || s.flags.umb_rope_held || s.flags.umb_ruins_night); };
scene("umb_hearing", {
  steps: [   // ohne Szenenbild: der Bote findet Rowan dort, wo er gerade ist; goto bringt ins Büro
    { flag: "umb_hearing_done" },
    { text: "A council runner with a sash finds you before you have got anywhere. \"The Chancellor's office,\" she says. \"Now, please.\" She doesn't say please as if it were a question." },
    { goto: "chancellor_office", travel: 0 },
    { show: "vicar" },
    { text: "A tall room at the top of the main building, dark wood and navy leather, one wall of windows over the Quad. The desk is bare except for a blotter, a brass ship's clock and a single card in a block of clear resin." },
    { text: "The Chancellor's chair is turned a little to one side, so that she faces the Quad and not the north windows. She doesn't look up until you have sat down. The chair is lower than hers." },
    LEARN("vicar_7"),
    SAY("vicar", "\"Sit down, Mr. Vance. You are in trouble.\" A pause, measured. \"That is commoner in this room than I would like.\""),
    SAY("vicar", "\"The proctor's book says you were on the north ridge after dark. You told him so yourself, which I note.\" She closes the book. \"Umbra House is under works and closed to students. That is the whole of the position.\""),
    LEARN("vicar_dislike_3"),
    SAY("vicar", "\"Who was with you?\""),
    { choice: [
      { text: "\"Nobody.\"", steps: [ME("\"Nobody.\""),
        { when: WITH_V, text: "She looks at you over the reading glasses for exactly as long as it takes you to understand that she knows. She writes something on the blotter, and doesn't ask again." },
        { when: NOT(WITH_V), text: "She looks at you over the reading glasses for a long moment, and seems, on the whole, to believe you." },
        SAY("vicar", "\"A formal warning, then. It goes on your file. A second one is a different conversation, in a less comfortable chair.\""),
        { flag: "umb_warned" },
        WH(WITH_V, { flag: "umb_hearing_nobody" }),
        WH(WITH_V, AFF("vicar", -1, "Lied to her about the ridge"))] },
      { text: "\"Viktor Hale.\"", when: WITH_V, steps: [ME("\"Viktor Hale.\""),
        { text: "Her face does not change. Not one line of it. But her pen stops on the blotter." },
        SAY("vicar", "\"Mr. —\" She stops. She doesn't finish the name. She puts the pen down, very precisely, parallel to the edge of the blotter."),
        SAY("vicar", "\"You may go.\""),
        { flag: "viktor_warned" }, { flag: "viktor_cut_off" }, { flag: "umb_hearing_named" },
        NOTE("viktor", "You gave his name to the Chancellor. He knows.")] },
      { text: "\"I'd rather not say.\"", steps: [ME("\"I'd rather not say.\""),
        SAY("vicar", "\"Noted.\" She writes, briefly. \"Honesty about your silence is still honesty, Mr. Vance. It earns you a warning, and not a worse one.\""),
        { flag: "umb_warned" }] }
    ] },
    { when: NF("umb_hearing_named"), text: "She does not stand up when you do. As you reach the door she speaks again, to the window rather than to you." },
    WH(NF("umb_hearing_named"), SAY("vicar", "\"Keep off the ridge. There is scaffolding up; it is unsafe.\" A pause, very slightly too long. \"That is the position.\"")),
    { text: "It is only on the stairs, going down, that you notice: in the whole of that conversation she never once said the name. Not when she asked. Not when she could have." },
    LEARN("vicar_x_wont_say_hale"),
    NOTE("vicar", "Will not say the name Hale aloud."),
    { when: F("umb_warned"), ...NOTE("vicar", "Gave you a formal warning over the north ridge.") },
    { time: 30 },
    { goto: "quad", travel: 0 }
  ]
});

// Abends danach in den Commons: Viktor hat es erfahren (Ed erzählt alles zweimal)
scene("umb_hearing_after", {
  steps: [
    { flag: "umb_hearing_after_done" },
    { show: "viktor" },
    { when: F("umb_hearing_nobody"), text: "By supper Ed has told the whole row that you were called up to the Chancellor, twice, the second time in order. Viktor sits down opposite you at Mama's table for the first time ever, and sets a mug down in front of you." },
    WH(F("umb_hearing_nobody"), SAY("viktor", "\"Didn't give me up.\" Not a question. He drinks his own tea and looks at the wall, and that is the end of it.")),
    WH(F("umb_hearing_nobody"), AFF("viktor", 2, "Didn't give me up")),
    { when: F("umb_hearing_named"), text: "By supper the row knows two things: that you were called up to the Chancellor, and that Viktor was called up after you. He comes in, takes a plate, and sits at the far end of Mama's table, where he can look at the door and not at you." }
  ]
});

// ══════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
// EREIGNISSE, FIGUREN, STELLEN
// ══════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
const HEAR_OK = (s) => s.day >= 2 && !!s.flags.umb_caught && !s.flags.umb_hearing_done && (s.vars.umb_caught_day == null || s.day > s.vars.umb_caught_day);
const PIPPA_LID = { quad: "quad", town: "main_street", lobby: "rare_lobby" };
W.events.push(
  { id: "umb_star_tip", scene: "umb_star_tip", day: 24, from: "07:00", to: "10:00", when: (s) => s.location === "commons_beach" && !s.flags.umb_star_heard },
  { id: "umb_plate", scene: "umb_plate", day: 25, from: "11:00", to: "22:00",
    when: (s) => { const a = STORY.ambient, k = a && a.at && a.at("pippa", s); return !s.flags.umb_plate_done && !!k && PIPPA_LID[k] === s.location; } },
  { id: "umb_after_door", scene: "umb_after_door", day: 26, from: "06:30", to: "11:00", when: (s) => !!s.flags.umb_door_night && INC(s) },
  { id: "umb_viktor_sunday", scene: "umb_viktor_sunday", day: 26, from: "07:00", to: "12:00",
    when: (s) => s.location === "commons_beach" && !s.flags.umb_door_night && (TRUST(s) || !!s.flags.umb_told_tavita) },
  { id: "umb_last_evening", scene: "umb_last_evening", day: 26, from: "18:00", to: "22:30", when: (s) => s.location === "commons_beach" && !s.flags.umb_last_done },
  { id: "umb_hearing", scene: "umb_hearing", from: "08:30", to: "12:00", once: false, when: HEAR_OK },
  { id: "umb_hearing_after", scene: "umb_hearing_after", from: "17:30", to: "22:00", once: false,
    when: (s) => !!s.flags.umb_hearing_done && !s.flags.umb_hearing_after_done && (!!s.flags.umb_hearing_nobody || !!s.flags.umb_hearing_named) && s.location === "commons_kitchen" }
);
// Ohne Vertrauen und ohne Tür: der Abend von Tag 26 nennt umb_sunday nicht; die Standardfassung bleibt im Off (Dmitris Log).

// Figuren vor der Sternwarte (Tag 24, 21:50 bis zum Ende der Szene) und Viktor hinter ihr (Tag 25, 22:00–22:45)
const STAR_OPEN = (s) => s.day === 24 && s.minutes >= HM(21, 50) && s.minutes < HM(23, 20) && !s.flags.umb_star_done;
const DOOR_OPEN = (s) => s.day === 25 && s.minutes >= HM(22) && s.minutes < HM(22, 45) && JOIN(s) && !s.flags.umb_door_done;
const PUT = (lid, id, sc, spot, open, tag) => {
  if (!L[lid]) return;
  const objs = (L[lid].objects = L[lid].objects || []);
  const mk = (suffix, metNeeded) => {
    const o = { id: "umb_" + tag + "_" + id + suffix, sprite: id, scene: sc, spot, free: true, when: (s) => open(s) && (!!s.flags["met_" + id] === metNeeded) };
    Object.defineProperty(o, "label", { enumerable: true, configurable: true, get() {
      return metNeeded ? ((W.cast[id] && W.cast[id].name) || id) : ((typeof DATA !== "undefined" && DATA.alias && DATA.alias[id]) || ALIAS[id] || "Somebody"); } });
    return o;
  };
  objs.push(mk("", false), mk("_m", true));
};
PUT("old_observatory", "pippa", "umb_star_fig", ["umbra", 52, 22], STAR_OPEN, "star");
PUT("old_observatory", "noor", "umb_star_fig", ["umbra", 50, 22], STAR_OPEN, "star");
PUT("old_observatory", "georgie", "umb_star_fig", ["umbra", 49, 23], STAR_OPEN, "star");
PUT("old_observatory", "dmitri", "umb_star_fig", ["umbra", 54, 22], STAR_OPEN, "star");
PUT("old_observatory", "viktor", "umb_star_fig", ["umbra", 57, 19], (s) => STAR_OPEN(s) && s.minutes >= HM(22), "star");
PUT("old_observatory", "viktor", "umb_door", ["umbra", 57, 20], DOOR_OPEN, "door");

// Stellen auf der Karte
if (typeof window !== "undefined") {
  window.ppSpotProviders = window.ppSpotProviders || [];
  window.ppSpotProviders.push(() => {
    const st = (typeof S !== "undefined") ? S : null; if (!st) return [];
    const out = [];
    if (st.day === 24 && st.minutes >= HM(21, 40) && st.minutes < HM(23, 15) && !st.flags.umb_star_done)
      out.push({ id: "old_observatory:umb_star", label: "Stargazing Night", map: "umbra", tx: 47, ty: 20, lid: "old_observatory", action: { id: "umb_star", scene: "umb_stargazing" } });
    if (DOOR_OPEN(st))
      out.push({ id: "old_observatory:umb_door", label: "Behind the observatory", map: "umbra", tx: 58, ty: 21, lid: "old_observatory", action: { id: "umb_door", scene: "umb_door" } });
    if (st.day >= 6 && st.day <= 26 && st.minutes >= HM(22, 30) && st.minutes < HM(23, 30) && (st.vars.umb_dmitri_day || 0) !== st.day)
      out.push({ id: "commons_beach:umb_dmitri", label: "The lit porch of bungalow 6", map: "commons", tx: 42, ty: 24, lid: "commons_beach", action: { id: "umb_dmitri", scene: "umb_dmitri" } });
    if (st.day >= 15 && st.minutes >= HM(8) && st.minutes < HM(20))
      out.push({ id: "boathouse:umb_boat", label: "The dinghy on its trolley", map: "gate__3", tx: 10, ty: 8, lid: "boathouse", action: { id: "umb_boat", scene: "umb_boat" } });
    return out;
  });
}
})(defineWorld, defineScene);
