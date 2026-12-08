// Pixel Academy — Kampagne, Tag 1 (Überfahrt und Ankunft auf Caldera Key).
// Stand aus dem Artefakt „Academy Playtest“. Dieser Unterordner wird vom Story-Modus (app-campaign.jsx) NICHT geladen; spielbar ist die Academy als eigener Modus unter public/academy/ (Quelle: academy/, Einstieg app-academy.jsx).
// Beim Übertragen: helpers.story (= { world, scenes }) und helpers.data (Personen, Bezeichnungen; siehe data.json) muss der Lader bereitstellen;
// io.popup({ type: 'aff' | 'met' | 'deck', … }) ist optional (ohne es entfallen nur die Einblendungen).
// Der Runner muss Texte als Funktion erlauben (text: (s) => …, ausgewertet mit dem Spielstand) und beim card-Schritt die Seltenheit (rarity) beachten; s.deck = Rowans aktuelles Deck, s.owned = Sammlung je Seltenheit.
const STORY = helpers.story, DATA = helpers.data;
const { AFF, MET, DECK, NOTE, REL, PHOTO, DECKCOUNT, WORDS, ALPHA, CHAL, CHALLENGE, CHAL_ASK, CHAL_PORCH, CHAL_OPEN, LEARN, TELL, WITNESS, FEEL, KNOWS, HEARD, OPINION } = helpers;
// ARC 1 „KEEP OFF“, BEWEGUNG III „INSIDE“ (Tag 15–23). Planung: scratchpad/arc1_umbra.md, Abschnitt 4, S20–S27.
// Akt-1-Grenzen (plot.ACTS[0].mustNotHint) gelten hier besonders: nichts Kosmisches, nichts fällt vom Himmel, niemandem
// geschieht etwas, die Ruinen bleiben „old ruins“, die Charta bleibt eine Schulgepflogenheit, Hale erscheint nirgends als
// lebendig. Umbra House innen ist ein angehaltener Oktober, kein Spukhaus: alles dort hat eine menschliche Erklärung
// (Viktor sucht, Silas ölt). Host-Regel: Ed, Nathan, Baylee, Sammy, Fiona … nur komisch und auf Augenhöhe.
//
// Szenen (Ereignisse unten, alle einmalig; Plätze der Figuren auf der Karte bleiben unberührt):
//   S20 umb_ruins_ask / umb_ruins_night  Tag 15 (Mo), Fallback Tag 17: Viktor fragt abends in den Commons (Bedingung
//        viktor_trust, umb_rope_held oder umb_covered_viktor). Treffen 22:00 hinter Bungalow 5, Pauspapier am großen
//        Mosaik, gegen vier der zugewachsene Pfad nach Norden, Viktor kehrt um (F5: kein gate_found). Rückweg über den
//        Windbreak-Zeltplatz, der Traum am Feuer (nur mit viktor_journal_seen ganz, sonst nur angedeutet). Zurück 05:40.
//        Zählt als Unternehmung (umb_ruins_night); viktor_trust danach nach der Regel aus 57-arc1-rope.js (STORY.umbra.trustStep).
//   S21 umb_teobalt_list   Tag 12–23, nachmittags im Council Chamber (zu den Öffnungszeiten) oder auf dem Quad.
//   S22 umb_ashdown_after  Tag 17 (Mi) 10:30–11:30 auf dem Quad vor der Lecture Hall (die Halle selbst ist zu), sonst
//        Tag 17–19 in ihrer Sprechstunde (Faculty Wing 14–17). Auslöser umb_tariq_told (S08) oder umb_ashdown_hale (S19).
//   S23 umb_sc_ask / umb_scullery  Einladung Tag 16–20 abends in den Commons (viktor_journal_seen), Nacht Do Tag 18
//        bzw. am Folgetag; einmal neu, wenn Rowan nicht kam. Treffen 22:30 hinter der Sternwarte (oder Aufbruch aus den
//        Commons 22:00–22:30). Ausguck (umb_lookout) oder hinein (umbra_entered): Spülküche, Küchenplan „J. HART“
//        (Mo–Do, der Freitag leer), Gemeinschaftsraum mit Kalender THURSDAY 13, Hakenreihen mit rauchgrauen Kragen,
//        Duellraum mit dem halb gespielten Spiel, oben die verschlossene Tür von Zimmer 9. Nichts wird gefunden oder
//        mitgenommen. Viktor nimmt immer den Bogen über die Sternwarte (keine Tavita-Begegnung). Zurück 01:10.
//   S24 umb_ed_two_ask / umb_ed_two  Ed fragt Tag 16–18 morgens in den Commons; Expedition 15:00 (Sternwarte/Umbra
//        oder Ed holt Rowan 14:30 in den Commons ab). Zaunlücke, drei Wege (Silas, Gürtel, Wasserfall).
//   S25 umb_noor_note      Tag 18 (Do) 19:00–20:30, Bibliothek (Charter Reading Group, Hook h_noor_group).
//        charter_studied wird NICHT gesetzt (K6).
//   S26 umb_gw_invite / umb_gw_viktor / umb_ghost_watch / umb_ghost_inside  Tag 22 (Mo). Nathan lädt nachmittags ein,
//        Viktor (mit umbra_entered oder umb_lookout und viktor_trust) bietet Fassung B an. A: Quad ab 22:15, Licht
//        22:40–22:52, Tavita. B: Rowan hält Wache unter dem Baum (er betritt das Haus NICHT ein zweites Mal, F1),
//        sieht Nathans Pfanne, elf Minuten. Wer A verpasst, hört es am Morgen von Nathan (umb_gw_tell); nach B sagt
//        Tavita am Morgen einen Satz (umb_gw_tavita).
//   S27 umb_storm          Tag 23 (Di) 18:45–21:00 in den Commons (Kalender storm_1): Böe, Mama, Baylee am Laden; mit
//        viktor_journal_seen (und ohne viktor_cut_off) das Tagebuch im Hinterzimmer der Küche.
//   Müdigkeit (K15): BACK setzt vars.umb_tired_day wie 57-arc1-rope.js; dessen Szene umb_tired sagt am Morgen die eine Zeile.
//   umb_tired_am springt nur ein, wenn es umb_tired nicht gibt.
// Nacht nach 00:30: BACK(h, m) setzt die Rückkehrzeit (und den Kalendertag, falls die Szene noch vor Mitternacht steht),
//   danach goto commons_room und scene sleep (sleep zählt nach Mitternacht keinen Tag weiter, 45-days.js).
// Gelesene Flags anderer Szenen (nur Flags): viktor_trust, viktor_journal_seen, viktor_cut_off, umb_rope_held,
//   umb_covered_viktor, umb_tariq_told, umb_ashdown_hale, ashdown_first_name, umb_mulligan_sign, umb_fence_cut_seen,
//   umb_courier_index, umb_owes_secret, or_umbra_seen, vars.or_umbra_pick.
// Gesetzte Flags: umb_ruins_asked/_yes/_no, umb_ruins_night, umb_dream_heard, umb_dream_hinted, umb_ruins_drew,
//   viktor_case_ommery, viktor_trust; umb_teobalt_list; umb_ashdown_after, umb_named_viktor_ashdown; umb_sc_asked/_asked2/
//   _yes/_no/_missed/_done, umbra_entered, umb_lookout, umb_saw_room9_door, umb_hinges_oiled, umb_took, umb_sc_rota_seen,
//   umb_sc_jhart; umb_ed_two_asked/_yes/_no/_done, umb_viktor_asked_ed, umb_ed_steered, umb_ed_belt, umb_ed_silas,
//   umb_ed_ledge; umb_noor_note, umb_noor_year, umb_noor_read; umb_gw_invited, umb_gw_b, umb_gw_b_asked, umb_gw_skip,
//   umb_gw_done, umb_ghost_seen, umb_ghost_was_us, umb_covered_ghost; umb_storm_done, umb_storm_viktor, umb_secret_paid.
// Neue Fakten: data/knowledge/k49.json.
(function(world, scene){
const W = STORY.world;
const HM = (h, m) => h * 60 + (m || 0);
const F = (k) => (s) => !!(s.flags || {})[k], NF = (k) => (s) => !(s.flags || {})[k];
const MT = (id) => F("met_" + id);
const AND = (...f) => (s) => f.every(g => g(s)), OR = (...f) => (s) => f.some(g => g(s));
const V = (s, k) => (s.vars || {})[k];
const COMMONS = ["commons_beach", "commons_room", "commons_kitchen", "commons_laundry", "commons_shore", "bonfire_pit"];
const AT_C = (s) => COMMONS.indexOf(s.location) >= 0;
const AT = (...ids) => (s) => ids.indexOf(s.location) >= 0;
const DOW = (s) => ((s.day - 1) % 7 + 7) % 7;           // 0 = Montag (Tag 1)
const WD = (s) => DOW(s) <= 4;
const CUT = F("viktor_cut_off"), TRUST = F("viktor_trust"), JOURNAL = F("viktor_journal_seen");
// Gemeinsame Regeln aus 57-arc1-rope.js (STORY.umbra), mit Rückfall, falls die Datei fehlt
const UMB = () => (typeof STORY !== "undefined" && STORY.umbra) || {};
const WRIST = (s) => UMB().wrist ? !!UMB().wrist(s) : !s.flags.umb_rope_held;
const IMOGEN = (s) => UMB().imogen ? !!UMB().imogen(s) : !!s.flags.ashdown_first_name;
// viktor_trust nach der Regel aus 57 (zwei Unternehmungen oder eine plus Decken, dazu genug Zuneigung); ohne 57 direkt
const TRUST_STEP = { run: (s) => { const u = UMB(); if (u.trustStep && u.trustStep.run) u.trustStep.run(s); else s.flags.viktor_trust = true; }, _h: ["umb_trust"] };
const AL = { viktor: "Man with a compass", ed: "Boy in a cowboy hat", tomi: "Boy in a yellow bandana", trixie: "Girl with a jam jar",
  teobalt: "Boy with a clipboard", ashdown: "Woman in a field vest", noor: "Girl in a blue hijab", junho: "Boy with index cards",
  silas: "Old man with an oil can", nathan: "Boy with a frying pan", sammy: "Boy in a long black coat", fiona: "Girl in black lace",
  tavita: "Very tall proctor with a lantern", odalys: "Woman with a wooden spoon", baylee: "Very tall boy in a straw hat",
  inya: "Small girl with a saucepan", livvie: "Girl with a saucepan" };
const SAY = (id, text, o) => Object.assign({ say: id, alias: AL[id], text }, o || {});
const ME = (text) => ({ say: "rowan", text });
const W_ = (when, st) => Object.assign({}, st, { when });
// Rückkehr nach Mitternacht: Uhr auf h:m, Kalendertag weiter, falls die Szene noch vor Mitternacht stand; Müdigkeit merken
const BACK = (h, m) => ({ run: (s) => { if (s.minutes >= 720) s.day += 1; s.minutes = HM(h, m); s.vars.umb_tired_day = s.day; } });
// Warten bis h:m (nur am Abend; nie über Mitternacht zurück)
const UNTIL = (h, m) => ({ run: (s) => { if (s.minutes >= 720 && s.minutes < HM(h, m)) s.minutes = HM(h, m); } });

// ══ Müdigkeit am Morgen danach (K15: eine Zeile) ══
scene("umb_tired_am", {
  background: "commons_room",
  steps: [
    { run: (s) => { s.vars.umb_tired_day = 0; } },
    { when: (s) => s.day % 2 === 0, say: "nathan", text: `"You look like a sock." Nathan, from the top of a heap of blanket. "A sock somebody WORE."` },
    { when: (s) => s.day % 2 === 1, text: "Baylee puts a mug of coffee on your trunk without a word. Then, after some thought, a second one beside it." },
    { think: "An hour and a bit of sleep. It feels like less, and it is going to feel like less all day." }
  ]
});

// ══════════════════════════════════════════════════════════════════════════════════════════════
// S20 · Die Ruinen bei Nacht, mit Viktors Traum (Tag 15, Fallback Tag 17)
// ══════════════════════════════════════════════════════════════════════════════════════════════
const RUINS_OK = AND(OR(TRUST, F("umb_rope_held"), F("umb_covered_viktor")), NF("viktor_cut_off"), NF("umb_ruins_night"));
scene("umb_ruins_ask", {
  background: "commons_beach",
  steps: [
    { flag: "umb_ruins_asked" },
    { show: "viktor" },
    { text: "Evening on the row. Viktor is on the steps of bungalow 5 with a coil of rope across his knees and a cardboard tube beside him, the kind architects carry plans in." },
    { text: "He watches you come up the boardwalk the way he watches weather come in off the sea, and lets you get almost past before he speaks." },
    SAY("viktor", `"Tonight. The ruins field." A pause. "I need somebody to hold a lamp who won't talk to it."`),
    W_(WRIST, { text: "He flexes his left wrist, the one he says he fell out of bed on. \"One hand for the pencil. One for the paper. None left for the light.\"" }),
    { label: "ask" },
    { choice: [
      { text: "\"I'll hold the lamp.\"", steps: [
        ME(`"I'll hold the lamp."`),
        SAY("viktor", `"Ten. Behind five." He looks at your shoes. "Boots. A sweater; it's cold up there by three. Nothing that rattles."`),
        SAY("viktor", `"Don't tell Ed."`),
        { flag: "umb_ruins_yes" }, { run: (s) => { s.vars.umb_ruins_day = s.day; } } ] },
      { text: "\"What can you see at night that you can't see by day?\"", when: NF("umb_ruins_q"), steps: [
        { flag: "umb_ruins_q" },
        ME(`"What can you see at night that you can't see by day?"`),
        SAY("viktor", `"Shadows." He holds one hand flat and sideways, like a low sun. "Lamp on the ground, from the side, and every tile stands up out of the grass."`),
        SAY("viktor", `"In daylight they lie down flat and pretend to be gravel."`) ], goto: "ask" },
      { text: "\"Not tonight.\"", steps: [
        ME(`"Not tonight."`),
        { text: "He nods, as if you had told him the tide tables, and goes back to the rope. There is nothing offended in it at all." },
        { flag: "umb_ruins_no" } ] }
    ] },
    { time: 5 }
  ]
});

scene("umb_ruins_night", {
  background: "commons_shore",   // zehn Uhr hinter Bungalow 5
  steps: [
    { flag: "umb_ruins_night" },
    UNTIL(22, 0),
    { text: "Ten o'clock behind bungalow 5. The row has gone to bed in its usual order, Nathan last and loudest. Through the shutter of five comes a snore with a hat over it." },
    { show: "viktor" },
    SAY("viktor", `"Lamp." He hands you a little brass lantern with a shutter on the front and shows you how it works: open, half, slit. "Slit until the bridge."`),
    { text: "Rope over one shoulder, the tube of tracing paper over the other. He steps over the one porch board that creaks without looking down at it, and you follow him into the trees." },
    { bg: "jungle_trail" },
    { time: 35 },
    { text: "The jungle trail at night is a corridor of noise: frogs, a drip somewhere, leaves the size of doors brushing your arms. Viktor walks it as if it were lit, and you walk in his steps." },
    { text: "He doesn't talk on the trail, and he doesn't seem to expect you to. After a while you find you don't want to." },
    LEARN("viktor_like_3"),
    W_(F("umb_rope_held"), { text: "At the rope bridge, the plank in the middle is new: pale wood among the gray ones. You held the rope the night the old one went." }),
    W_(F("umb_rope_held"), SAY("viktor", `"Put it in on Thursday." He tests it with a heel anyway. "The groundsman thinks the groundsman did it."`)),
    W_(NF("umb_rope_held"), { text: "At the rope bridge he goes first, testing each plank with a heel, and waits on the far side with the rope taut until you're over. Underneath, the gorge talks to itself." }),
    { bg: "ruins_field" },
    { time: 40 },
    { text: "North of the gorge the jungle opens all at once, and there's the plateau under a sky so full of stars it looks spilled: knee-high grass, black stones, low walls that don't come up past your shoulder." },
    { text: "The wind goes through the grass with a long dry sound, like somebody riffling a deck that never ends." },
    { text: "Viktor goes straight to the big pavement beyond the third string grid, kneels, and parts the grass with both hands, the way you'd open curtains." },
    SAY("viktor", `"Here. Lamp on the ground. Low. From the side."`),
    { text: "You set it down and open the shutter. The light runs flat across the stone, and the tiles stand up out of the dark, each with a small shadow of its own, like a whole town of very small rooftops." },
    { text: "He unrolls the tracing paper over them, weights the corners with four flat stones he has clearly used before, and begins." },
    { choice: [
      { text: "Hold the lamp steady and say nothing.", steps: [
        { text: "You hold it. He draws. Every few minutes he says \"Left,\" or \"Lower,\" and you move it, and that's the whole conversation for an hour. It's a good hour." },
        LEARN("viktor_like_10"), AFF("viktor", 1, "Held the light without talking") ] },
      { text: "\"Can I draw a corner?\"", steps: [
        ME(`"Can I draw a corner?"`),
        { text: "He looks at you for a moment, then tears a strip off the end of the roll and hands you a pencil stub." },
        SAY("viktor", `"The border. It repeats. You can't go far wrong."`),
        { text: "You go far wrong twice. He looks at your strip for a long time, rubs out one line with his thumb, and hands it back." },
        SAY("viktor", `"Better than Ed."`),
        { flag: "umb_ruins_drew" }, LEARN("viktor_like_10"), AFF("viktor", 1, "Drew beside him") ] },
      { text: "\"What's it a picture of?\"", steps: [
        ME(`"What's it a picture of?"`),
        SAY("viktor", `"Two people at a table. Squares between them." He taps the curls round the edge with the pencil. "Those are the crowd."`),
        SAY("viktor", `"Same as any card table on a Saturday." He goes back to the paper. "People haven't changed much."`) ] }
    ] },
    { time: 120 },
    { text: "Somewhere past one the wind drops. Somewhere past two you stop being able to feel your knees. Viktor rolls up the first sheet, starts a second along its edge, and never once looks at a watch." },
    { time: 75 },
    { text: "At half past three he sits back on his heels and looks from the pavement to the paper and back, and something in his shoulders lets go by about half an inch." },
    SAY("viktor", `"Done." Then, mostly to himself: "Every summer the grass comes back over it. Somebody ought to have it on paper."`),
    { time: 20 },
    { text: "He doesn't go back the way you came. He walks up the avenue instead, two rows of old stumps leading toward the mountain, lamp in hand, and you go behind him. Where the stumps stop, the rock rises black." },
    { text: "He doesn't look at the rock. He looks to the left of it, where the ferns are lower than they ought to be, and pushes them aside with his boot." },
    { text: "Underneath: flat stones, set edge to edge. A path, going on north, under years of green." },
    { text: "He takes ten steps along it. The lamp makes a small room of light around him. Then he stops, stands there for a long moment, and comes back the same ten steps, exactly." },
    SAY("viktor", `"Not without a plan." He shuts the lamp down to a slit. "Not without daylight."`),
    LEARN("viktor_x_turned_back"),
    { choice: [
      { text: "\"We could go a little further.\"", steps: [
        ME(`"We could go a little further."`),
        SAY("viktor", `"The Ommery orchard, seventy-one." Flat as a forecast. "A man went out after dark to check a fence. Told his wife, 'a little further.'"`),
        SAY("viktor", `"Found at dawn in his own well. The bucket was wound up tight." A pause. "We go back."`),
        { flag: "viktor_case_ommery" } ] },
      { text: "\"Where does it go?\"", steps: [
        ME(`"Where does it go?"`),
        SAY("viktor", `"Up." A pause. "I'll know when I've drawn it. By daylight."`) ] },
      { text: "Turn round with him. Don't argue.", steps: [
        { text: "You turn when he turns. He notices; he doesn't say so, but he lets you carry the lamp." },
        AFF("viktor", 1, "Turned back without arguing") ] }
    ] },
    { bg: "campsite" },
    { time: 35 },
    { text: "He doesn't take you back over the bridge. He takes you west along the ridge by a way you'd never have found alone, down into a hollow ringed with pines and a low stone wall: the Windbreak campsite, empty, the tent platforms bare." },
    { text: "There are dry sticks already laid in the fire ring. He lights them with one match. From the lean-to he takes a dented pot and a tin of coffee that he clearly didn't carry up here tonight." },
    { text: "The sea shows black between the trunks to the west. To the east the sky has only just begun to think about being gray. Nobody on the island will be up for an hour." },
    { show: "viktor" },
    { text: "He hands you the first cup and keeps the pot for himself. For a while there is only the fire, which burns the way fires burn, and the pines, which hiss." },
    SAY("viktor", `"I don't sleep in five if I can help it." He says it to the fire. "Ed thinks it's the snoring." A pause. "It isn't the snoring."`),
    W_(NF("viktor_journal_seen"), SAY("viktor", `"Bad dreams. The same one. Only on this island." He turns the cup in his hands. "Another time."`)),
    W_(NF("viktor_journal_seen"), { flag: "umb_dream_hinted" }),
    W_(NF("viktor_journal_seen"), { choice: [
      { text: "\"Another time, then.\"", steps: [ ME(`"Another time, then."`), { text: "He nods, once. It looks like relief." }, AFF("viktor", 1, "Didn't push") ] },
      { text: "Pass him the pot. Say nothing.", steps: [ { text: "You top up his cup and hand it back. He holds it with both hands and looks at the fire, and the silence is an easy one." },
        AFF("viktor", 2, "Said nothing when it mattered") ] }
    ] }),
    W_(JOURNAL, SAY("viktor", `"Every night on this island, the same dream. Never at home. Never on the boat. Only here."`)),
    W_(JOURNAL, SAY("viktor", `"My father's voice. Close. Not loud. Counting." A pause. "Not up. Not down. Just numbers, as if he were reading them off something."`)),
    W_(JOURNAL, SAY("viktor", `"Last night it stopped." He turns the cup round once in his hands. "And it said, 'Vitya, you've got taller.'"`)),
    W_(JOURNAL, SAY("viktor", `"I was twelve when he left." A pause. "I woke up on the trail with my boots on."`)),
    W_(JOURNAL, LEARN("viktor_x_dream_counting")),
    W_(JOURNAL, { flag: "umb_dream_heard" }),
    W_(JOURNAL, { choice: [
      { text: "\"Dreams use the voices we have.\"", steps: [
        ME(`"Dreams use the voices we have."`),
        SAY("viktor", `"Mm. That's what I tell myself." A pause. "It's a good sentence. I'll keep telling it."`),
        AFF("viktor", 1, "Gave him a good sentence") ] },
      { text: "\"What was he counting?\"", steps: [
        ME(`"What was he counting?"`),
        SAY("viktor", `"Numbers." A shrug. "He counted tiles out loud in the field. Every one. It drove my mother mad."`),
        LEARN("viktor_x_father_counted_tiles"), AFF("viktor", 1, "Asked about his father kindly") ] },
      { text: "\"You walked in your sleep?\"", steps: [
        ME(`"You walked in your sleep?"`),
        SAY("viktor", `"Boots on. Laces done." A pause. "I don't do my laces in my sleep at home."`),
        { text: "He drinks his coffee, and that's all he has to say about it." } ] },
      { text: "Pass him the coffee. Say nothing.", steps: [
        { text: "You fill his cup from the pot and give it back. He holds it with both hands and doesn't drink it for a long time." },
        AFF("viktor", 2, "Said nothing when it mattered") ] }
    ] }),
    W_(JOURNAL, { think: "Everybody dreams in a dead man's voice sometimes. You've done it yourself." }),
    W_(NF("viktor_trust"), AFF("viktor", 1, "A second night out with him")),
    TRUST_STEP,
    { time: 30 },
    { text: "At the first gray he kicks earth over the fire, puts the pot back exactly where it was, and pushes the tube of tracings in behind the woodpile in the lean-to, beside something wrapped in oilcloth that he doesn't explain." },
    SAY("viktor", `"Go down by the beach path, not the Quad." A pause. "The big proctor walks the Quad with a lantern."`),
    { bg: "commons_beach" },
    { text: "You get back to the row at twenty to six, as the sea goes from black to pewter. Nobody on the boardwalk sees you come in except a crab, which disapproves." },
    BACK(5, 40),
    { goto: "commons_room", travel: 0 },
    { scene: "sleep" }
  ]
});

// ══════════════════════════════════════════════════════════════════════════════════════════════
// S21 · Teobalts Liste: keine Akte über Umbra House (Tag 12–23, nachmittags)
// ══════════════════════════════════════════════════════════════════════════════════════════════
scene("umb_teobalt_list", {
  background: "@view",
  steps: [
    { flag: "umb_teobalt_list" },
    { show: "teobalt" },
    W_(AT("council_room"), { text: "The council chamber after lunch: a long table, too many chairs, a window onto the Quad. Teobalt sits at the far end with a box file, wearing the face of a man who has been given a box file." }),
    W_(AT("quad"), { text: "On the rim of the fountain, Teobalt is going through a box file, ticking things off with a pencil that is nearly all stub." }),
    SAY("teobalt", (s) => `"Vance. Good. You'll do." He makes room. "I'm a delegate now. ${s.day <= 18 ? "Since Friday" : "Since the Friday before last"}. They give you a box file, and a key to a cupboard with nothing in it."`),
    SAY("teobalt", `"Three things." One finger. "One: the Commons boiler. It's in here as 'adequate'. I have stood in your showers. It is not adequate."`),
    SAY("teobalt", `"Two: the council keeps a file on every building on this campus. Every one. The boathouse has a file. The bicycle shed has a file, and it's thicker than mine."`),
    SAY("teobalt", `"Three." The pencil taps the lid, once, harder. "There is no file for Umbra House."`),
    SAY("teobalt", `"Not a thin one. Not a missing one with a card where it ought to be. Nothing at all. As if it weren't on the campus."`),
    SAY("teobalt", `"But in the grounds budget, there's a line." He turns a sheet so you can read it: RIDGE PROPERTY — LOCKS AND PAINT. "Every year."`),
    SAY("teobalt", `"Nine years of locks and paint, Vance. On a house that nobody may go into."`),
    SAY("teobalt", `"And this year, under it, a new line in different ink. RESTORATION WORKS. No figure. Just: to be met by the Founder, personally." He lets that sit. "The scaffolding has no file either."`),
    LEARN("teobalt_x_no_umbra_file"),
    W_((s) => V(s, "or_umbra_pick") === "rarity", SAY("teobalt", `"You asked the right question on Tuesday, on the tour. Why name a house after the top of the table and then shut it." He writes. "I've been asking it since."`)),
    { text: "He writes it on his list: a separate sheet, folded behind everything else in the box file. The list is long, you can see that much. This isn't near the top of it." },
    LEARN("teobalt_x_unexplained_list"),
    { choice: [
      { text: "\"Who signs that line?\"", steps: [
        ME(`"Who signs that line?"`),
        SAY("teobalt", `"The Chancellor's office." He finds the place with the stub of his pencil. "Initials only."`),
        { text: "He looks pleased, the way he looks when somebody gets one of his jokes about procedure. You've asked the procedural question. That's the right kind." },
        AFF("teobalt", 1, "Asked the useful question") ] },
      { text: "\"Who does the painting?\"", steps: [
        ME(`"Who does the painting?"`),
        SAY("teobalt", `"This year, a crew off the mainland. The eight years before that? Nobody, so far as I can find. I asked our grounds crew. One of them said, and I quote, 'Not my ridge.'"`),
        SAY("teobalt", `"The locks, though." He taps the line. "Somebody is buying oil for the locks."`) ] },
      { text: "\"Leave it, Teobalt.\"", steps: [
        ME(`"Leave it, Teobalt."`),
        SAY("teobalt", `"It's on the list." Mildly. "Things on the list don't leave. That's what makes it a list."`) ] }
    ] },
    { time: 15 }
  ]
});

// ══════════════════════════════════════════════════════════════════════════════════════════════
// S22 · Professor Ashdown nach Lore (Tag 17) bzw. in der Sprechstunde
// ══════════════════════════════════════════════════════════════════════════════════════════════
const LECT = AT("quad");
scene("umb_ashdown_after", {
  background: "@view",
  steps: [
    { flag: "umb_ashdown_after" },
    { show: "ashdown" },
    W_(LECT, { text: "Lore lets out at half past ten in a scrape of benches, and the Lecture Hall empties onto the Quad. You're halfway across the flagstones when a voice behind you says your name without raising itself." }),
    W_(LECT, SAY("ashdown", `"Mr. Vance. A moment."`)),
    W_(LECT, { text: "Professor Ashdown stands on the Lecture Hall steps with a long wooden box of slides under one arm, putting the last few back in order as she talks, so that she never quite has to look at you." }),
    W_(AT("faculty_wing"), { text: "Her office door in the Faculty Wing is open; a card on it says OFFICE HOURS · 2–5. She looks up from a stack of rubbings before you've knocked." }),
    W_(AT("faculty_wing"), SAY("ashdown", `"Mr. Vance. Shut the door." A pause. "No. Leave it open. Sit."`)),
    W_(AT("faculty_wing"), { text: "She goes on sorting rubbings while she talks, so that she never quite has to look at you." }),
    { text: "Her pencil is stuck through her hair. The pale scar across the back of her left hand shows each time she lifts something to the light." },
    LEARN("ashdown_4"),
    W_(F("umb_tariq_told"), SAY("ashdown", `"You asked for a survey report that is in conservation." A slide goes into its slot. "Mr. Tariq is very conscientious. He tells me when anyone asks for anything from that shelf."`)),
    W_(AND(F("umb_ashdown_hale"), NF("umb_tariq_told")), SAY("ashdown", `"You asked me a question at the field section." A pause. "In front of half the section."`)),
    SAY("ashdown", `"Some things are in conservation because they are fragile." She lowers a lid, very gently. "Some because the people are."`),
    SAY("ashdown", `"That is not a threat." She meets your eyes, briefly, for the first time. "It's the most honest sentence I've said this week."`),
    { choice: [
      { text: "\"Was he your friend?\"", when: AND(JOURNAL, IMOGEN), steps: [
        ME(`"Was he your friend?"`),
        { text: "Her left hand closes over the scar, as if to hold it still." },
        SAY("ashdown", `"That's outside the syllabus."`),
        W_(LECT, { text: "She tucks the box under her arm and goes up the steps. At the door she stops, without turning round." }),
        W_(AT("faculty_wing"), { text: "She stands up, goes to the window, and stays there with her back to you." }),
        SAY("ashdown", `"He was my teacher."`),
        W_(LECT, { text: "Then she's gone inside, and the door swings twice behind her and is still." }),
        W_(AT("faculty_wing"), { text: "Then she sits down again and bends over the rubbings, and the conversation is over more plainly than any syllabus could make it." }),
        LEARN("ashdown_x_hale_teacher"), AFF("ashdown", 1, "Asked gently") ], goto: "done" },
      { text: "\"I'll leave it.\"", steps: [
        ME(`"I'll leave it."`),
        SAY("ashdown", `"Thank you."`),
        { text: "She means it. It's in how quickly she says it." },
        AFF("ashdown", 1, "Let it lie") ] },
      { text: "\"What people?\"", steps: [
        ME(`"What people?"`),
        SAY("ashdown", `"Mr. Vance." Almost kindly. "I said a sentence. I didn't say a footnote."`) ] },
      { text: "\"Viktor Hale is in your class.\"", steps: [
        ME(`"Viktor Hale is in your class."`),
        { text: "Everything about her stops at once: hands, slides, breath." },
        SAY("ashdown", `"Yes." Then, carefully, like somebody putting a foot onto ice: "Mr. Hale is in my class."`),
        AFF("ashdown", -1, "Said that name to her"), { flag: "umb_named_viktor_ashdown" },
        W_(LECT, { show: "ed" }),
        W_(LECT, { text: "On the bottom step Ed, waiting for you with his hat in his hand, has heard every word. Ed tells Viktor everything. Usually twice." }),
        W_(AND(LECT, TRUST), AFF("viktor", -2, "Said his name to Professor Ashdown")),
        W_(AND(LECT, NF("viktor_trust")), AFF("viktor", -1, "Said his name to Professor Ashdown")) ] }
    ] },
    W_(LECT, SAY("ashdown", `"Two pencils next Wednesday, Mr. Vance."`)),
    W_(AT("faculty_wing"), SAY("ashdown", `"Office hours are for the reading list. Bring me a question from it next time."`)),
    { label: "done" },
    { time: 10 }
  ]
});

// ══════════════════════════════════════════════════════════════════════════════════════════════
// S23 · Das einzige Betreten: über die Spülküche ins Haus (Tag 16–21, Standard Do Tag 18)
// ══════════════════════════════════════════════════════════════════════════════════════════════
const SC_MISSED = (s) => !!s.flags.umb_sc_missed || (!!s.flags.umb_sc_yes && !s.flags.umb_sc_done && s.day > (V(s, "umb_sc_day") || 99));
const SC_ASK_OK = (s) => JOURNAL(s) && !CUT(s) && !s.flags.umbra_entered && !s.flags.umb_lookout && !s.flags.umb_sc_done && !s.flags.umb_sc_no
  && s.day >= 16 && s.day <= 20 && (!s.flags.umb_sc_asked || (SC_MISSED(s) && !s.flags.umb_sc_asked2));
scene("umb_sc_ask", {
  background: "commons_beach",
  steps: [
    { run: (s) => { if (s.flags.umb_sc_asked) s.flags.umb_sc_asked2 = true; s.flags.umb_sc_asked = true; delete s.flags.umb_sc_yes; delete s.flags.umb_sc_missed;
      s.vars.umb_sc_day = s.day < 18 ? 18 : s.day + 1; } },
    { show: "viktor" },
    { text: "Viktor finds you on the boardwalk as the light goes, and walks beside you for a while, as if you just happened to be going the same way." },
    W_(F("umb_sc_asked2"), SAY("viktor", `"You didn't come." No reproach in it; a fact about terrain. "Once more. Then I stop asking."`)),
    SAY("viktor", (s) => `"${V(s, "umb_sc_day") === s.day + 1 ? "Tomorrow" : "Thursday"}. Half past ten. Behind the observatory." A pause. "Bring nothing that rattles."`),
    { text: "He doesn't say where to. He doesn't need to: past the observatory, the ridge path goes to one place." },
    { label: "ask" },
    { choice: [
      { text: "\"I'll be there.\"", steps: [ ME(`"I'll be there."`), SAY("viktor", `"Good."`), { flag: "umb_sc_yes" } ] },
      { text: "\"Is that wise?\"", when: NF("umb_sc_q"), steps: [
        { flag: "umb_sc_q" }, ME(`"Is that wise?"`),
        SAY("viktor", `"No." A pause. "It's a house. I've been in it more often than the people who own it."`) ], goto: "ask" },
      { text: "\"I can't.\"", steps: [
        ME(`"I can't."`),
        SAY("viktor", `"Then I'll go alone." He says it without weight. "I usually do."`),
        { flag: "umb_sc_no" } ] }
    ] },
    { time: 5 }
  ]
});

// Aufbruch aus den Commons, wenn Rowan um zehn noch auf der Reihe ist
scene("umb_sc_leave", {
  background: "commons_beach",
  steps: [
    { text: "Ten o'clock. If you're going to be behind the observatory by half past, you go now." },
    { choice: [
      { text: "Go.", steps: [ { scene: "umb_scullery" } ] },
      { text: "Stay on the row tonight.", steps: [
        { text: "You stay. Up on the ridge, later, somebody waits on a wall behind the observatory for exactly as long as he said he would, and then goes on without you." },
        { flag: "umb_sc_missed" }, { unflag: "umb_sc_yes" }, AFF("viktor", -1, "Didn't come to the observatory") ] }
    ] }
  ]
});

scene("umb_scullery", {
  background: "@view",   // beginnt dort, wo Rowan ist (Commons); goto old_observatory; das Außenbild (observatory_path) setzt der Schritt darunter
  steps: [
    { flag: "umb_sc_done" },
    W_(AT_C, { text: "You go up through the dark campus by the back paths, past the library's shut windows and up the long observatory steps, and nobody sees you but a cat." }),
    W_(AT_C, { time: 25 }),
    W_(AT_C, { goto: "old_observatory", travel: 0 }),
    { bg: "observatory_path" },
    UNTIL(22, 30),
    { text: "Behind the Old Observatory the path goes on uphill into the pines, past a sign that has been asked to say the same thing so often it has nearly stopped saying it: KEEP OFF." },
    { show: "viktor" },
    { text: "Viktor is sitting on the wall in the dark with his lamp shut. He gets up when he sees you and looks you over once, the way you'd check a knot." },
    SAY("viktor", `"Nothing rattles?"`),
    ME(`"Nothing rattles."`),
    { bg: "umbra_house" },
    { time: 40 },
    { text: "Forty minutes up, the pines give way to jungle, and then, all at once, to a clearing on the ridge, and there it is: three stories of dark stone against the stars, the slate roof ruled straight across the sky, and the scaffolding up its south front like a cage of black sticks." },
    { text: "The crew's things are where they left them at three: a mixer under a tarp, paint tins stacked by the steel fence, a radio on a plank. On the north side, where nobody has put a scaffold yet, the boards on the windows are nailed in neat, level rows." },
    { text: "The walls stand plumb. On the second floor, between two boards, a curtain is still tied back, as if somebody meant to open the window in the morning." },
    { text: "Crickets all over the ridge. An owl somewhere downhill, asking the same question twice. The house sits in the middle of the noise and adds nothing to it, the way stone houses don't." },
    { text: "On the north side of the fence Viktor kneels by a post. A square of chain-link there has been cut and closed again with green garden wire. He untwists it like a man opening a parcel he has opened before." },
    W_(F("umb_fence_cut_seen"), { think: "The mended place in the fence. You found it by daylight and wondered who. Of course it was him." }),
    { text: "He holds the flap for you, follows, and twists the wire shut behind you both. Round the back, under the eaves, one low shutter hangs a finger's width crooked on its hinge." },
    SAY("viktor", `"Scullery." He lifts the shutter; it comes away from the frame without a sound. "Somebody oils this one too." A pause. "Not me."`),
    LEARN("viktor_x_scullery"),
    SAY("viktor", `"In, or watch?" Low. "Both are useful. Watch means under that tree, and you whistle if a lantern comes up the path."`),
    { choice: [
      { text: "\"I'll keep watch.\"", steps: [ ME(`"I'll keep watch."`), { flag: "umb_lookout" } ], goto: "watch" },
      { text: "\"I'm coming in.\"", steps: [ ME(`"I'm coming in."`) ], goto: "inside" }
    ] },

    // ── Ausguck ──
    { label: "watch" },
    { text: "He climbs in over the sill and is gone. For a moment a slit of light moves in the room behind the shutter; then not even that." },
    { text: "You stand under the tree. The noise of the ridge comes back. Far below, the campus is a handful of lit windows, and out past it the lighthouse turns, steady, minding the sea." },
    { text: "Now and then a thin line of light shows between two boards: the ground floor first, then higher, then higher again, moving from window to window like somebody going through a house one room at a time." },
    { think: "Nothing comes up the path. An owl. A moth the size of your palm. Once, a long way off on the Quad, a lantern that stops, and goes on, and is somebody else's business." },
    { time: 25 },
    { text: "He comes back out over the sill with dust on his knees and nothing in his hands. He sets the shutter back as he found it and stands a moment with one palm flat against the wall." },
    SAY("viktor", `"Every room but one."`),
    AFF("viktor", 1, "Kept watch"),
    { jump: "home" },

    // ── Innen ──
    { label: "inside" },
    { bg: "umbra_house" },
    { flag: "umbra_entered" },
    LEARN("rowan_x_inside_umbra"), TELL("viktor", "rowan_x_inside_umbra"),
    { bg: "umbra_scullery" },
    { text: "You go in over a cold stone sill and down into the dark. Viktor opens the lamp to a slit." },
    { text: "A scullery. A stone sink with a rack above it, and in the rack, plates: clean ones, put up to dry nine years ago. A dish towel hangs over the tap, gone stiff as card in the shape of whoever folded it." },
    { text: "The air is cool and still. It smells of dust and old soap and, faintly, under everything, of oranges, from a crate of jars on the shelf labeled MARMALADE in four different hands." },
    SAY("viktor", `"Touch nothing that moves." Low. "Look at anything you like."`),
    { bg: "umbra_kitchen" },
    { text: "Through the kitchen into the house, and within ten steps you understand what whoever boarded it up must have understood too: nothing here is broken. The floors are level. The plaster is whole. The doors hang true." },
    { think: "And the men outside haven't been in. There's scaffolding on every wall and not one bootprint in this dust." },
    { think: "Structural damage. You've lived in buildings with more damage than this. You've lived above one." },
    { text: "It isn't damage. It's a pause. An October nine years gone, held exactly where somebody let go of it." },
    { label: "rooms" },
    { choice: [
      { text: "The kitchen wall.", when: NF("umb_sc_k"), steps: [
        { flag: "umb_sc_k" }, { flag: "umb_sc_rota_seen" },
        { bg: "umbra_kitchen" },
        { text: "On the kitchen wall hangs a rota: seven days across, a dozen chores down. Somebody ruled it out carefully in pencil, and nobody ever filled it in." },
        { text: "Except one row. Washing up: Monday, Tuesday, Wednesday, Thursday, in round, careful handwriting, the kind they teach you young, the same name four times. J. HART." },
        { text: "The Friday square is empty." },
        W_(F("umb_mulligan_sign"), { choice: [
          { text: "\"J. Hart. The sign over the Mulligan says J. Hart.\"", steps: [
            ME(`"J. Hart. The sign over the Mulligan says J. Hart."`),
            { text: "Viktor is still for a long time, the lamp low in his hand." },
            SAY("viktor", `"She pours me doubles." A pause. "She tears up my tab, every time. She's never once said why."`),
            LEARN("josie_x_umbra_first_year"), { flag: "umb_sc_jhart" }, AFF("viktor", 1, "Made the connection, quietly") ] },
          { text: "Keep it to yourself for now.", steps: [
            { think: "J. Hart. You know where you've seen that. You put it away to think about in daylight." } ] }
        ] }),
        W_(NF("umb_mulligan_sign"), { think: "J. Hart. The name means nothing to you. To whoever wrote it four days running, it looks as if it meant a lot." }),
        { time: 4 } ], goto: "rooms" },
      { text: "The common room.", when: NF("umb_sc_c"), steps: [
        { flag: "umb_sc_c" },
        { bg: "umbra_common_room" },
        { text: "Low chairs round a low table. On the table, mugs, six of them, each with a ring of black crust at the bottom where the last of the tea dried and stayed." },
        { text: "A paperback lies face down on the arm of a chair, keeping somebody's place. A cardigan hangs over the back of another. A box of dominoes has its lid off, and one domino stands on its end, as if somebody had just been about to." },
        { text: "By the door hangs a calendar from the chandlery in Port Mulligan: a fishing boat above, OCTOBER below, and a ring drawn in red pen round THURSDAY 13. Nothing written inside the ring. Nothing crossed off after it." },
        { think: "Thursday the thirteenth of October. Nine years ago. The date in the letter." },
        SAY("viktor", `"I know." That's all. He doesn't look at it.`),
        { time: 4 } ], goto: "rooms" },
      { text: "The coat hooks in the hall.", when: NF("umb_sc_h"), steps: [
        { flag: "umb_sc_h" },
        { bg: "umbra_hall" },
        { text: "Rows of coat hooks down both sides of the hall, and on the hooks, jackets: red, gold, black, all three majors, all with the same black collar. Here and there a scarf. Boots under them, toes together." },
        { text: "Your own collar is gray. Theirs are black, every one, the black the rumor promises the new Umbras: nine years of dust on it, and it's still the darkest thing in the hall." },
        { think: "You find you've put a hand up to your own collar without meaning to." },
        { choice: [
          { text: "Take one of the jackets down.", steps: [
            { text: "It comes off the hook lighter than you expect, stiff at the folds. Dust slides off the shoulders in a soft gray sheet." },
            SAY("viktor", `"Put it back." Flat. A pause. "We don't take."`),
            { text: "You hang it back exactly as it was, collar turned the way the collar was turned. He watches until it's done." },
            { flag: "umb_took" }, AFF("viktor", -2, "Took a jacket off its hook") ] },
          { text: "Leave them where they are.", steps: [ { text: "You leave them. They look as if they're waiting for people to come in from a cold evening and take them down." } ] }
        ] },
        { time: 4 } ], goto: "rooms" },
      { text: "The duel room.", when: NF("umb_sc_d"), steps: [
        { flag: "umb_sc_d" },
        { text: "A long room with three stone tables, their playmats gone the color of dust. On the middle table, a game is still going." },
        { text: "Two hands face down at either end. A board laid out between them: Heroes in their rows, a Potion half played, a counter left on six, everything under the same gray fur of years." },
        W_(F("umb_courier_index"), { think: "'House cup: Umbra take the stone table.' The Courier's index. You're standing next to the stone table." }),
        { choice: [
          { text: "Read the board. Who was winning?", steps: [
            { text: "You can't help it; you read it the way you'd read any board. The window seat. Lethal next turn, if they'd seen it. Two turns at most." },
            { think: "They never took it. Whoever it was got up from a won game and didn't come back to finish it." } ] },
          { text: "Don't even lean over it.", steps: [ { text: "You keep your hands in your pockets. Viktor, in the doorway, nods very slightly." } ] }
        ] },
        { time: 4 } ], goto: "rooms" },
      { text: "Go upstairs.", goto: "up" }
    ] },

    { label: "up" },
    { bg: "umbra_stairs" },
    { text: "The main stair goes up in two flights. Viktor steps over the third stair without looking at it." },
    SAY("viktor", `"Third one talks."`),
    { text: "The corridor on the second floor runs the whole length of the house. Numbered doors, one to eight, and every one of them standing open on its own small room." },
    { text: "A made bed. A stripped bed. A postcard of somebody's home harbor tucked into a mirror frame. A sock over the back of a chair. A window with its curtain tied back, the one you saw from outside, and through the boards, stars." },
    { text: "Viktor doesn't go into any of them. He's been. He walks to the end of the corridor and stops, and you stop beside him." },
    { text: "The last door is shut. A brass numeral, 9. Its own lock, a heavy old one. And at head height, on the varnish, a pale patch the size of a hand." },
    { text: "Worn there by a hand. Pressed flat against the wood so many times that the shine has gone." },
    SAY("viktor", `"Every room but that one."`),
    { flag: "umb_saw_room9_door" },
    { label: "door" },
    { choice: [
      { text: "\"Lift it off its hinges.\"", when: NF("umb_sc_hinge"), steps: [
        { flag: "umb_sc_hinge" }, ME(`"Lift it off its hinges."`),
        SAY("viktor", `"Look at them."`),
        { text: "You look. Old brass hinges, clean, dark with fresh oil, not a speck of dust on the pins." },
        SAY("viktor", `"Oiled." A pause. "Somebody counts them."`),
        { flag: "umb_hinges_oiled" } ], goto: "door" },
      { text: "\"Who has the key?\"", when: NF("umb_sc_key"), steps: [
        { flag: "umb_sc_key" }, ME(`"Who has the key?"`),
        SAY("viktor", `"The keeper." Without hesitating. "On an old ring by his door at the light. Tag nine, worn bright. I've seen it through his window."`) ], goto: "door" },
      { text: "Put your hand on the pale patch.", when: NF("umb_sc_palm"), steps: [
        { flag: "umb_sc_palm" },
        { text: "You put your palm where the other hand has been. The wood is cool and smooth as a banister." },
        { think: "Somebody has stood here a great many times, deciding whether to go in." },
        { text: "Viktor watches you do it and says nothing at all." } ], goto: "door" },
      { text: "\"Leave it. For tonight.\"", steps: [ ME(`"Leave it. For tonight."`) ] }
    ] },
    { text: "Viktor stands a moment longer. Then he turns the lamp down to its slit, and you go back the way you came: corridor, stair, over the third step, hall, kitchen, scullery, sill." },
    { bg: "umbra_house" },
    { text: "Outside he sets the shutter back on its hinge and wires the fence shut behind you both, and only then breathes out, as if he'd been holding it since the observatory." },

    // ── Heimweg (Viktor nimmt immer den Bogen über die Sternwarte) ──
    { label: "home" },
    SAY("viktor", `"Down by the observatory, not the Quad." A pause. "The big proctor walks the Quad with a lantern."`),
    { text: "He takes you the long way round: behind the observatory, through the pines, down along the library's back wall. He doesn't say another word until the row, where he stops at the foot of the steps of five." },
    W_(AND(F("umbra_entered"), NF("umb_took")), SAY("viktor", `"You didn't take anything." It isn't a question. "Good."`)),
    W_(F("umb_took"), SAY("viktor", `"Next time." He looks at your hands. "Nothing in them."`)),
    W_(F("umb_lookout"), SAY("viktor", `"Next time you come in."`)),
    { text: "You get back to bungalow 7 at ten past one. Nathan is asleep with one arm hanging off the bed and the other round his pillow, as if it might escape. Baylee doesn't stir." },
    BACK(1, 10),
    { goto: "commons_room", travel: 0 },
    { scene: "sleep" }
  ]
});

// ══════════════════════════════════════════════════════════════════════════════════════════════
// S24 · Eds „Expedition Number Two“ (Tag 16–18, 15:00)
// ══════════════════════════════════════════════════════════════════════════════════════════════
scene("umb_ed_two_ask", {
  background: "commons_beach",
  steps: [
    { flag: "umb_ed_two_asked" },
    { show: "ed" },
    { text: "Ed comes up the steps of bungalow 7 three at a time, hat first." },
    SAY("ed", `"Expedition Number Two! I've DECIDED!" He spreads his hands as if he were unveiling a statue. "Umbra House!"`),
    SAY("ed", `"Daylight. Two of us, or more of us. Totally legal-ish. Three o'clock, behind the observatory. We just LOOK."`),
    { label: "ask" },
    { choice: [
      { text: "\"I'm in.\"", steps: [
        ME(`"I'm in."`),
        SAY("ed", `"YES." He thumps the doorframe, which thumps back. "Tomi's coming. Trixie's coming, she wants beetles."`),
        { flag: "umb_ed_two_yes" }, { run: (s) => { s.vars.umb_ed_two_day = s.day; } }, AFF("ed", 1, "Signed up for Expedition Number Two") ] },
      { text: "\"Ed. It's keep-off.\"", when: NF("umb_ed_two_q"), steps: [
        { flag: "umb_ed_two_q" }, ME(`"Ed. It's keep-off."`),
        SAY("ed", `"Keep off the RIDGE. We'll be on the PATH." He thinks about it. "The path's NEAR the ridge."`) ], goto: "ask" },
      { text: "\"Not today, Ed.\"", steps: [
        ME(`"Not today, Ed."`),
        SAY("ed", `"Another day, then!" Not dented in the least. "I'll tell you about it either way. Twice."`),
        { flag: "umb_ed_two_no" } ] }
    ] },
    W_(AND(F("umb_ed_two_yes"), TRUST, NF("viktor_cut_off")), { show: "viktor" }),
    W_(AND(F("umb_ed_two_yes"), TRUST, NF("viktor_cut_off")), { text: "As Ed thunders off down the boardwalk, Viktor comes past the other way, rope over his shoulder, on his way out to the light. He doesn't stop walking." }),
    W_(AND(F("umb_ed_two_yes"), TRUST, NF("viktor_cut_off")), SAY("viktor", `"The fence on the north side." Low. "Keep him off it."`)),
    W_(AND(F("umb_ed_two_yes"), TRUST, NF("viktor_cut_off")), { flag: "umb_viktor_asked_ed" }),
    { time: 5 }
  ]
});

scene("umb_ed_two", {
  background: "@view",   // beginnt dort, wo Rowan ist (Commons); goto old_observatory; das Außenbild (observatory_path) setzt der Schritt darunter
  steps: [
    { flag: "umb_ed_two_done" },
    W_(AT_C, { show: "ed" }),
    W_(AT_C, { text: "At half past two Ed is at the door, already wearing a coil of rope he has borrowed from nobody knows whom." }),
    W_(AT_C, SAY("ed", `"NOW!"`)),
    W_(AT_C, { time: 25 }),
    W_(AT_C, { goto: "old_observatory", travel: 0 }),
    { bg: "observatory_path" },
    { text: "Behind the Old Observatory, the expedition assembles: Ed, with rope; Tomi, with a notebook and a pencil behind his ear; and Trixie, with a jam jar, in case." },
    W_(F("or_umbra_seen"), SAY("tomi", `"For the record, my friend, I'm here as a neutral party." He licks the pencil. "Book's still open from the tour. First of our lot through that fence: Ed, evens."`)),
    W_(NF("or_umbra_seen"), SAY("tomi", `"For the record, my friend, I'm here as a neutral party." He licks the pencil. "I'm also running a small book. Ed through the fence, evens."`)),
    SAY("ed", `"Only EVENS." Still wounded by it.`),
    { bg: "umbra_house" },
    { time: 35 },
    { text: "By daylight the ridge path is just a path: steep, pine-needled, then jungle, then the clearing." },
    { text: "Umbra House sits in it with its scaffolding and its new steel fence panels and one old rusted notice, looking far less mysterious than it does from the Quad: a building site, with the builders gone home at three." },
    SAY("trixie", `"Oh, hello, darling!" To a beetle the size of her thumb, green as enamel, on a fence post. "Look at you. Look at your little legs."`),
    SAY("ed", `"Is it dangerous?" With real hope. A beat. "The house, I mean. Not the beetle."`),
    { text: "Ed sets off along the fence at a jog, rattling nothing, which for Ed is an act of great restraint. On the north side, by a post, he stops dead." },
    SAY("ed", `"Somebody's been IN." He points at a square of chain-link closed with green garden wire. "Look! Somebody cut it and wired it SHUT again. Neat, too."`),
    LEARN("ed_x_expedition_two"), WITNESS(["tomi", "trixie"], "ed_x_expedition_two"),
    W_(F("umbra_entered"), { think: "You know exactly whose wire that is. You've been through it." }),
    W_(AND(F("umb_viktor_asked_ed"), NF("umbra_entered")), { think: "'The fence on the north side. Keep him off it.'" }),
    SAY("tomi", `"Through is through, my friend." Pencil hovering. "Halfway is a matter for the stewards."`),
    { choice: [
      { text: "\"Probably Mr. Grieve. He looks after the place.\"", steps: [
        ME(`"Probably Mr. Grieve. He looks after the place."`),
        SAY("ed", `"Aw." He deflates like a tent. "Okay. A janitor hole." He gives the wire a respectful little pat and leaves it alone.`),
        SAY("tomi", `"No contest. All bets returned." He writes it down. "Less the handling fee."`),
        { flag: "umb_ed_steered" },
        W_(F("umb_viktor_asked_ed"), AFF("viktor", 1, "Kept Ed off the fence")) ] },
      { text: "\"Let's see where it goes.\"", steps: [
        ME(`"Let's see where it goes."`),
        SAY("ed", `"YES."`),
        { text: "Ed has the wire half untwisted and one leg through the gap before Tomi has finished writing YES." },
        { choice: [
          { text: "Grab his belt.", steps: [
            { text: "You grab Ed by the belt and haul. He comes back out of the fence like a cork out of a bottle, hat first, delighted." },
            SAY("ed", `"Thank you!" Sincerely. "I'd have been in SO much trouble."`),
            SAY("tomi", `"Halfway. Book stands."`),
            { flag: "umb_ed_belt" },
            W_(TRUST, AFF("viktor", -1, "Egged Ed on at the fence")) ] },
          { text: "Let him go.", steps: [
            { text: "Ed gets as far as his other leg. Then a voice comes up the path behind you, low and slow, with an island burr in it." },
            SAY("silas", `"Not that one, lad."`),
            { show: "silas" },
            { text: "[[silas|A gray-bearded old man in an oilskin coat]] stands at the edge of the clearing with an oil can in one hand and a rag in the other, looking not at Ed but at the wire." },
            SAY("ed", `"Thank you!" Sincerely, from inside the fence. "Sorry! Coming OUT!"`),
            SAY("silas", `"Twist it back the way you found it." He waits until Ed has. "Now go down, the lot of you. It's a building site, and it's shut."`),
            { text: "He doesn't move until you've all gone past him. When you look back from the trees, he's oiling the padlock on the gate, slowly, and not looking up at the house at all." },
            { flag: "umb_ed_silas" }, AFF("silas", -1, "Egged a boy through his fence"),
            W_(OR(TRUST, F("umb_rope_held")), AFF("viktor", -2, "Led Ed to the gap in the fence")) ] }
        ] } ] },
      { text: "\"Forget the fence. I know a ledge over a waterfall.\"", when: JOURNAL, steps: [
        ME(`"Forget the fence. I know a ledge over a waterfall."`),
        SAY("ed", `"A LEDGE?" The fence is forgotten on the spot. "Over a WATERFALL?"`),
        { text: "You lead the whole expedition down off the ridge and round to the falls, to the rock shelf above the water where Viktor makes his coffee. Ed is enchanted. Tomi bills the waterfall." },
        { flag: "umb_ed_ledge" }, AFF("ed", 1, "Found him a better expedition"),
        AFF("viktor", -1, "Gave away his ledge"),
        { goto: "waterfall", travel: 0 } ] }
    ] },
    { text: "On the way down Ed tells you the whole expedition back from the beginning, all of it, although you were there." },
    { time: 50 }
  ]
});

// ══════════════════════════════════════════════════════════════════════════════════════════════
// S25 · Noors Fußnote in der Charter Reading Group (Tag 18, Do, 19:00–20:30)
// ══════════════════════════════════════════════════════════════════════════════════════════════
scene("umb_noor_note", {
  background: "library",
  steps: [
    { flag: "umb_noor_note" },
    { run: (s) => { if (s.flags.met_noor) s.flags.umb_noor_metbefore = true; } },
    { text: "Thursday evening in the library. At the long table under the west window a hand-ruled card leans against the lamp: CHARTER READING GROUP. It is nine articles. You have signed it. Have you read it?" },
    { show: "noor" },
    { text: "Two chairs are taken. In one, [[noor|a girl in a blue hijab]] sits with the Academy rulebook squared to the edge of the table. In the other, [[junho|a boy with a box of index cards]] has already filled eleven index cards." },
    W_(NF("met_noor"), SAY("noor", `"Noor Al-Sayed, Rare Hall." She moves the lamp an inch toward the empty chair. "You're the third. Three is a group."`)),
    MET("noor", "Noor Al-Sayed"),
    W_(F("umb_noor_metbefore"), SAY("noor", `"You came." She moves the lamp an inch toward the empty chair. "That makes three. Three is a group."`)),
    SAY("junho", `"Patch one: I'll read more slowly now that there's a third." A small nod. "Welcome."`),
    { text: "Before Article One, though, Noor lays a second book on the table: the same blue booklet of Notes to the Charter every first-year was handed, but older, its cover faded nearly to gray, a library stamp inside." },
    SAY("noor", `"There's a little map at the back of the Notes." She opens the new one first. "Umbra House has a line through it. Every other change in the booklet has a date beside it. That line doesn't."`),
    SAY("noor", `"I asked for the older printings. There are four." She opens the faded one. "In this one the line isn't there yet. But there is a note."`),
    { text: "She turns to Article Four and lays one finger, precisely, under a line of very small type." },
    { text: "Article Four, Note 2. Amended in the Academy's third year: 'Umbra House is a place no student may enter, and to which no student may be called.'" },
    SAY("noor", `"It's the only building named anywhere in these notes." A pause. "Not the Arena, not the lighthouse, not the cliffs. One house."`),
    SAY("noor", `"And 'called'." She taps the word. "In the Charter, to call somebody is to challenge them. Somebody thought a student might be challenged to go up there."`),
    SAY("junho", `"An observation: that's a strange rule to need."`),
    SAY("noor", `"Not really." She closes the old booklet. "Dares. Schools have always had dares. An empty house on a hill is a dare with a roof on."`),
    SAY("noor", `"And this term there's scaffolding on it." Even. "Nobody has amended the note. I asked at the desk."`),
    LEARN("noor_x_article4_note"), WITNESS(["junho"], "noor_x_article4_note"),
    { choice: [
      { text: "\"The third year. That's nine years ago.\"", steps: [
        ME(`"The third year. That's nine years ago."`),
        SAY("noor", `"We're the twelfth intake. Yes." She nods once, the way a judge nods at a good point of order. "The line on the map has no date. The note does."`),
        { flag: "umb_noor_year" }, AFF("noor", 1, "Did the arithmetic") ] },
      { text: "\"Why would anybody call a student up there?\"", steps: [
        ME(`"Why would anybody call a student up there?"`),
        SAY("noor", `"I don't know." She says it the way other people say 'objection'. "I dislike not knowing. That's why I asked for the older printings."`) ] },
      { text: "\"Shall we start on Article One?\"", steps: [
        ME(`"Shall we start on Article One?"`),
        SAY("noor", `"Yes." A small, real pleasure. "Thank you."`),
        { flag: "umb_noor_read" }, AFF("noor", 1, "Came for the reading") ] }
    ] },
    { text: "You read Article One aloud, then Two, all of it, the long way. Noor stops you exactly twice, both times rightly. Jun-ho makes a twelfth index card, then a thirteenth. It turns out to be a good evening." },
    { run: (s) => { s.minutes = Math.max(s.minutes + 20, HM(20, 30)); } },
    { text: "At half past eight the lamps at the far end of the library go off one by one, which is how the library says goodnight." }
  ]
});

// ══════════════════════════════════════════════════════════════════════════════════════════════
// S26 · Ghost Watch (Tag 22, Mo): A auf dem Quad, B als Wache für Viktor
// ══════════════════════════════════════════════════════════════════════════════════════════════
scene("umb_gw_invite", {
  background: "commons_beach",
  steps: [
    { flag: "umb_gw_invited" },
    { show: "nathan" },
    { text: "Nathan comes at you at a run with a frying pan in one hand, which is never a good sign and always an interesting one." },
    SAY("nathan", `"GHOST WATCH. Tonight. The Quad. Ten o'clock. Bring snacks. Bring a pan."`),
    { choice: [
      { text: "\"Why a pan?\"", steps: [ ME(`"Why a pan?"`), SAY("nathan", `"IN CASE."`) ] },
      { text: "\"Ghosts aren't real, Nathan.\"", steps: [ ME(`"Ghosts aren't real, Nathan."`),
        SAY("nathan", `"Then it'll be a really QUIET watch, won't it, and you'll be RIGHT, and you love being right."`) ] },
      { text: "\"I'll be there.\"", steps: [ ME(`"I'll be there."`), SAY("nathan", `"YES. Bring a blanket. Bring two. One for the ghost."`) ] }
    ] },
    SAY("nathan", `"Everybody's coming. Sammy. Trixie. Tomi. Ed. Fiona says she's not coming, so she's coming. People have SEEN it, Rowan. A light. Up at Umbra. At NIGHT."`),
    SAY("nathan", `"Not the builders. The builders go home at THREE. I checked. I asked one. He said 'Go away, kid,' which is what you'd say if you were hiding a GHOST."`),
    { time: 5 }
  ]
});

const GW_B_OK = AND(OR(F("umbra_entered"), F("umb_lookout")), TRUST, NF("viktor_cut_off"));
scene("umb_gw_viktor", {
  background: "commons_beach",
  steps: [
    { flag: "umb_gw_b_asked" },
    { show: "viktor" },
    { text: "Viktor is on the steps of five, rewinding a rope that doesn't need rewinding." },
    SAY("viktor", `"Your roommate's holding a ghost watch." A pause. "Ed told me. Twice."`),
    SAY("viktor", `"I'm going up tonight anyway. Ten." He looks at the rope, not at you. "You could watch them watch me."`),
    { choice: [
      { text: "\"I'll keep watch for you.\"", steps: [ ME(`"I'll keep watch for you."`), SAY("viktor", `"Behind the observatory, then. Half past nine."`), { flag: "umb_gw_b" } ] },
      { text: "\"I'm going with Nathan.\"", steps: [ ME(`"I'm going with Nathan."`), SAY("viktor", `"Then wave." It's very nearly a smile.`) ] },
      { text: "\"Don't go tonight. Half the row will be looking.\"", steps: [
        ME(`"Don't go tonight. Half the row will be looking."`),
        SAY("viktor", `"They'll see a light." He shrugs. "Lights are cheap."`) ] }
    ] },
    { time: 5 }
  ]
});

// Nathan holt Rowan auf der Reihe ab (Fassung A); wer ablehnt, hört es morgen
scene("umb_gw_fetch", {
  background: "commons_room",
  steps: [
    { show: "nathan" },
    SAY("nathan", `"Rowan! It's TIME!" He has the pan, two blankets and a bag of something that crackles. "The ghost won't wait! Probably! I don't know how ghosts work!"`),
    { choice: [
      { text: "\"Coming.\"", steps: [ ME(`"Coming."`), { scene: "umb_ghost_watch" } ] },
      { text: "\"I'm going to bed, Nathan.\"", steps: [ ME(`"I'm going to bed, Nathan."`),
        SAY("nathan", `"You'll MISS it." Sorrowful, from the doorway. "I'll tell you everything. I'll do the voices."`), { flag: "umb_gw_skip" } ] }
    ] }
  ]
});

scene("umb_ghost_watch", {
  background: "quad",
  steps: [
    { flag: "umb_gw_done" },
    W_(AT_C, { time: 15 }),
    W_(AT_C, { goto: "quad", travel: 0 }),
    UNTIL(22, 15),
    { text: "The Quad at a quarter past ten: the fountain talking to itself, the colonnade in shadow, and on the north steps a small, determined audience in blankets, facing the ridge as if the curtain were about to go up." },
    { show: "nathan" },
    { text: "Nathan has the pan. Ed has his hat and a pair of binoculars that turns out to be one binocular. Sammy has his coat. Fiona, who is not coming, has come, and sits a little apart on a folded black rug, as if invited to a different and better event." },
    { text: "Trixie has a thermos and a cardigan with a moth on it, which she introduces. Tomi has his notebook open at a page headed GHOST · EVENS." },
    SAY("nathan", `"Okay. RULES. Nobody screams first. If anybody screams first, it's Trixie, and that's fine, she's allowed."`),
    SAY("trixie", `"I'm allowed."`),
    SAY("ed", `"Viktor wouldn't come. He says ghosts are just weather." A pause. "Then he went out. Probably to look at some weather."`),
    { run: (s) => { if (s.minutes < HM(22, 40)) s.minutes = HM(22, 40); } },
    { text: "Twenty to eleven. Up on the ridge, against the black block of the house and the thin black lattice of its scaffolding, a small light comes on. Not a window: a thin line between two boards, low down, on the side the builders haven't reached." },
    { text: "It goes out. It comes on again one window along. Then the next. Slow. Patient. Moving through the ground floor of Umbra House from window to window." },
    { text: "Trixie makes a small noise, like a kettle being polite about it." },
    SAY("sammy", `"It moves like it's looking for something." In his ordinary voice, too surprised to do the other one.`),
    SAY("fiona", `"Ghosts don't look." Without turning her head. "They wait."`),
    SAY("ed", `"Can we go UP?"`),
    { flag: "umb_ghost_seen" }, LEARN("nathan_x_ghost_watch"),
    { text: "Footsteps on the gravel behind you, heavy and unhurried, and a second, steadier light: a lantern held very high off the ground, because the person holding it is Tavita." },
    { show: "tavita" },
    SAY("tavita", `"No, Ed." He sets down the lantern, unscrews a thermos and pours for everybody without asking who wants any. Cocoa. "Evening, bros."`),
    { text: "He stands with his cup and watches the line of light go from window to window up on the ridge, the way you'd watch a boat come in." },
    SAY("tavita", `"That's not a ghost." A sip. "Ghosts don't need matches."`),
    LEARN("tavita_x_ghost_matches"),
    WITNESS(["nathan", "ed", "sammy", "fiona", "trixie", "tomi"], "tavita_x_ghost_matches", "nathan_x_ghost_watch"),
    SAY("nathan", `"Then WHO—"`),
    { choice: [
      { text: "\"Probably Mr. Grieve, checking the locks.\"", when: OR(F("umbra_entered"), F("umb_lookout"), JOURNAL), steps: [
        ME(`"Probably Mr. Grieve, checking the locks."`),
        SAY("nathan", `"A NIGHT JANITOR." Horrified and delighted at once. "That's WORSE."`),
        { text: "Tavita looks at you for a long, mild moment over the rim of his cup, and says nothing at all." },
        { flag: "umb_covered_ghost" },
        W_(TRUST, AFF("viktor", 1, "Covered for the light (Ed told him, twice)")) ] },
      { text: "Join the theories.", steps: [
        SAY("nathan", `"It's the professor. The one who never came back. He's up there looking for his—" He doesn't know what. "His HOMEWORK."`),
        { choice: [
          { text: "\"He's still marking it. Nine years of essays.\"", steps: [
            ME(`"He's still marking it. Nine years of essays."`),
            { text: "Nathan laughs so hard he has to put the pan down. Sammy writes it down, in case it turns out to be useful later. Fiona, very nearly, smiles." },
            AFF("nathan", 2, "Built a ghost with him") ] },
          { text: "\"Or it's somebody with a flashlight.\"", steps: [
            ME(`"Or it's somebody with a flashlight."`),
            SAY("nathan", `"...With a FLASHLIGHT." He considers it with real respect. "A flashlight GHOST."`),
            AFF("nathan", 1, "Kept it friendly") ] }
        ] } ] },
      { text: "Watch Tavita, not the house.", steps: [
        { text: "Tavita isn't really watching the house either. He takes a little notebook out of his shirt pocket, looks at his watch, and writes down the time. Then he puts the notebook away and pours Sammy a second cup." },
        { think: "He wrote down when. Not what. When." } ] }
    ] },
    { run: (s) => { if (s.minutes < HM(22, 52)) s.minutes = HM(22, 52); } },
    { text: "At eight minutes to eleven the light goes out, and doesn't come back." },
    SAY("nathan", `"Total success." He holds up the pan. "Didn't need it ONCE."`),
    SAY("tavita", `"Bed, bros." He picks up the lantern. "The ridge'll still be there tomorrow. So will I."`),
    { text: "He walks the whole watch back as far as the beach path, lantern swinging, and doesn't look up at the ridge once." },
    { time: 20 },
    { goto: "commons_room", travel: 0 }
  ]
});

scene("umb_ghost_inside", {
  background: "@view",   // beginnt dort, wo Rowan ist (Commons); goto old_observatory; das Außenbild (observatory_path) setzt der Schritt darunter
  steps: [
    { flag: "umb_gw_done" }, { flag: "umb_ghost_was_us" },
    W_(AT_C, { text: "At half past nine Viktor goes past the steps of seven without stopping, and you get up and follow, ten paces behind, the way he likes it." }),
    W_(AT_C, { time: 20 }),
    W_(AT_C, { goto: "old_observatory", travel: 0 }),
    { bg: "observatory_path" },
    UNTIL(21, 50),
    { show: "viktor" },
    { bg: "umbra_house" },
    { time: 40 },
    { text: "Up past the observatory, the pines, the jungle, the clearing; the house exactly as before. Viktor untwists the wire, holds it for you, twists it shut behind you." },
    SAY("viktor", `"Tree, tonight." Low. "Whistle if a lantern comes up the path."`),
    { text: "He goes in over the sill. You take your place under the tree, where you can see the path and, far below, the whole lit campus laid out like a board." },
    { text: "Behind you, faintly, a slit of light starts to move through the ground floor: kitchen, common room, duel room, window after window. He's going through it all again, slowly. Shelf by shelf, by the look of it." },
    { run: (s) => { if (s.minutes < HM(22, 44)) s.minutes = HM(22, 44); } },
    { text: "At a quarter to eleven you notice them. Down on the Quad, on the north steps, a small knot of flashlights. And every so often, between the flashlights, a flash of something round and metal catching the light." },
    { think: "That's Nathan's pan." },
    { text: "You go to the shutter and whisper through it. Inside, the light stops moving." },
    SAY("viktor", `"How many?"`),
    ME(`"Seven. And a pan."`),
    SAY("viktor", `"Your roommate has brought a pan." He sounds, for a moment, very nearly impressed.`),
    { run: (s) => { if (s.minutes < HM(22, 52)) s.minutes = HM(22, 52); } },
    { text: "Then the lamp goes out, and the house is only a house again, dark on a dark ridge." },
    SAY("viktor", `"Twelve minutes." From the dark behind the shutter. "Then they get bored."`),
    { text: "You count. On the Quad the flashlights mill about, bunch together, and at last bob away toward the beach path, led by one very high, very steady lantern." },
    { text: "It's eleven minutes." },
    SAY("viktor", `"Eleven." He climbs out over the sill and dusts his knees. "He's better at being bored than I'd have thought."`),
    LEARN("nathan_x_ghost_watch"), AFF("viktor", 1, "Kept watch on ghost night"),
    { text: "You go down the long way round, behind the observatory and along the library wall. Viktor carries nothing out of the house. He never does." },
    { run: (s) => { if (s.minutes < HM(23, 40)) s.minutes = HM(23, 40); } },
    { goto: "commons_room", travel: 0 },
    { show: "nathan" },
    { text: "Nathan is in bed when you come in, the pan on the floor beside him like a sword." },
    SAY("nathan", `"You MISSED it," he says into his pillow. "There was a GHOST. Tavita brought cocoa."`),
    { scene: "sleep" }
  ]
});

// Am Morgen danach (Tag 23): wer nicht dabei war, hört es von Nathan; nach Fassung B ein Satz von Tavita
scene("umb_gw_tell", {
  background: "commons_room",
  steps: [
    { flag: "umb_gw_told" },
    { show: "nathan" },
    SAY("nathan", `"You MISSED it!" Before you've even got your boots on. "A LIGHT, Rowan. In Umbra. Window to window, like it was LOOKING for something. Sammy said that. It was good."`),
    SAY("nathan", `"And then Tavita came with cocoa and said—" He does the voice, very deep and very slow. "'Ghosts don't need matches.' And then it went OUT."`),
    SAY("nathan", `"Didn't need the pan once. Total success."`),
    LEARN("nathan_x_ghost_watch", "tavita_x_ghost_matches")
  ]
});
scene("umb_gw_tavita", {
  background: "@view",
  steps: [
    { flag: "umb_gw_tavita_done" },
    { show: "tavita" },
    { text: "Tavita passes you on his morning round, a mug of coffee in one enormous hand. He doesn't stop." },
    SAY("tavita", `"Morning." A sip, and he's past. "Somebody's ghost owes me a night's sleep."`),
    { think: "He doesn't look back. He doesn't need to." }
  ]
});

// ══════════════════════════════════════════════════════════════════════════════════════════════
// S27 · Der Sturm (Tag 23, Di, 18:45–21:00; Kalender storm_1)
// ══════════════════════════════════════════════════════════════════════════════════════════════
const STORM_V = AND(JOURNAL, NF("viktor_cut_off"));
scene("umb_storm", {
  background: "commons_beach",   // der Sturm über der Reihe; goto commons_kitchen wechselt in die Küche
  steps: [
    { flag: "umb_storm_done" },
    W_((s) => s.minutes < HM(19, 15), { text: "At a quarter to seven the sky over the cove goes the color of a bruise, every palm on the row leans the same way at once, and the squall arrives: not falling but coming sideways, like something thrown." }),
    W_((s) => s.minutes >= HM(19, 15), { text: "The squall has been at the row for a while by the time you're in it: rain coming sideways off the sea, the boardwalk under an inch of water, every palm leaning the same way." }),
    { goto: "commons_kitchen", travel: 0 },
    { text: "Bungalow 1 becomes the lifeboat. Mama's kitchen fills with the Commons, wet to the knees and laughing, and with buckets, because the roof over the pantry has discovered a talent." },
    { show: "odalys" },
    SAY("odalys", `"Pots under the drips! Not the GOOD pots! Inya, the big one, there, under the lamp!"`),
    { show: "baylee" },
    { text: "Inya and Livvie bail the back step with saucepans in a fast, silent, ruthless rhythm, as if it were ranked. At the window a shutter has torn off its hook, and Baylee is holding it shut against the whole south-west with his bare hands." },
    SAY("nathan", `"AND BAYLEE HOLDS! The wind comes AGAIN, and he HOLDS! Ladies and gentlemen, the farm boy is UNDEFEATED—"`),
    SAY("baylee", `"Nathan." Through his teeth, mildly. "Hammer."`),
    { choice: [
      { text: "Find the hammer.", steps: [
        { text: "You find it in Mama's drawer of things that are not spoons. Baylee nails the hook back in with three blows, one-handed, without letting go of the shutter." },
        SAY("baylee", `"Thanks." A pause, while the shutter takes the next gust and holds. "Good hammer."`),
        AFF("baylee", 1, "Found the hammer") ] },
      { text: "Take a saucepan and bail.", steps: [
        { text: "Inya hands you a saucepan without looking round. You fall into the rhythm: scoop, step, throw, back. It's the best ranked game you've played all week." },
        AFF("inya", 1, "Bailed without being asked") ] },
      { text: "Help Nathan narrate.", steps: [
        ME(`"And the SAUCEPANS are on the board! Al-Sayed would call that a legal play!"`),
        { text: "Nathan turns to you with the face of a man who has found his co-commentator at last. Somebody throws a dishcloth at you both." },
        AFF("nathan", 1, "Co-commentated the storm") ] }
    ] },
    { time: 25 },
    { when: (s) => !STORM_V(s), jump: "calm" },

    // ── Viktor und das Tagebuch ──
    { run: (s) => { if (s.minutes < HM(19, 20)) s.minutes = HM(19, 20); } },
    { text: "The kitchen door bangs open on a wall of rain, and Viktor comes in out of it, soaked to the skin, hair flat to his head, one arm clamped hard across his chest." },
    { show: "viktor" },
    { text: "He doesn't say anything. You've never seen him move fast before, and you've never seen his face do this: nothing at all, very carefully, the way a hand does nothing when it's trying not to shake." },
    { text: "Mama looks at him once, then at you." },
    SAY("odalys", `"Back room, mijo." To both of you. "Nobody's in there but the onions."`),
    { flag: "umb_storm_viktor" },
    { text: "Mama's back room is a pantry with a window the size of a book: sacks, strings of onions, a single bulb. Viktor lays something on a flour sack and unwraps it from oilcloth with fingers that won't quite do what he tells them." },
    { text: "His father's journal. The oilcloth has done its job, nearly. One corner of the book has drunk the rain, and the damp is creeping into the pages in a slow brown tide." },
    SAY("viktor", `"Paper." Very quietly. "Dry paper. Please."`),
    { text: "Without being asked, and without once looking at the book, Mama passes a roll of kitchen paper round the door and goes away again, singing." },
    { text: "You work side by side over the flour sack. A sheet of kitchen paper between every page, pressed flat, never rubbed. He turns, you press. It takes a long time, and neither of you notices how long." },
    { text: "Every few pages he holds one up to the bulb to see whether the ink has run. Then he reads a line of it aloud, under his breath, to hear whether the words have survived." },
    SAY("viktor", `"'Wednesday. Rain all day. The tiles in trench four laid by a careful hand, and one lazy one in the corner. I like the lazy one.'"`),
    { text: "And his voice is different. Not much. The vowels sit further back, rounder, older, and the pauses fall in new places: another man's places." },
    { text: "It's like hearing somebody do an impression of a person they knew very well a very long time ago." },
    { text: "He hears you notice. He goes on anyway, a page, two pages, until the ink has held on every one." },
    LEARN("viktor_x_reads_aloud"),
    { choice: [
      { text: "\"You sound different when you read him.\"", steps: [
        ME(`"You sound different when you read him."`),
        SAY("viktor", `"Mm."`),
        { text: "A long pause. A page turned, pressed, turned." },
        SAY("viktor", `"I learned to talk from a book." He doesn't look up. "When you've only got the one voice to copy, you copy it."`),
        AFF("viktor", 2, "Noticed, and asked gently") ] },
      { text: "\"What about your mother?\"", steps: [
        ME(`"What about your mother?"`),
        SAY("viktor", `"She signed." A page. "She was told to."`),
        SAY("viktor", `"She sends socks." A pause. "Good socks."`),
        LEARN("viktor_x_mother_socks"), AFF("viktor", 1, "Asked about his mother") ] },
      { text: "Make the cocoa. Don't talk.", steps: [
        { text: "You slip out to the stove. Mama already has two mugs waiting, cocoa thick enough to stand a spoon in, and nods at you once, the way she nods at a pan that's doing what it should." },
        { text: "You put one by his elbow. He drinks half of it without noticing, which was the point." },
        AFF("viktor", 1, "Brought cocoa and didn't talk") ] }
    ] },
    // Schuld aus S17 („Then you owe me one.“)
    W_(AND(F("umb_owes_secret"), NF("umb_secret_paid")), SAY("viktor", `"At the falls you said you'd nothing worth trading." He presses a page flat. "You owe me one."`)),
    W_(AND(F("umb_owes_secret"), NF("umb_secret_paid")), { choice: [
      { text: "\"My hands shake at a real table. Every time, until the first card's down.\"", when: (s) => !HEARD(s, "viktor", "rowan_x_hands_shake"), steps: [
        ME(`"My hands shake at a real table. Every time, until the first card's down."`),
        SAY("viktor", `"Good." He means: kept. "Mine shake at doors."`),
        TELL("viktor", "rowan_x_hands_shake"), { flag: "umb_secret_paid" }, AFF("viktor", 2, "Traded a secret") ] },
      { text: "\"Online I'm Best_Tarleinn. Top ten.\"", when: (s) => !HEARD(s, "viktor", "rowan_x_online_handle"), steps: [
        ME(`"Online I'm Best_Tarleinn. Top ten."`),
        SAY("viktor", `"Huh." A pause. "I've lost to you. Twice. In the spring."`),
        TELL("viktor", "rowan_x_online_handle"), { flag: "umb_secret_paid" }, AFF("viktor", 2, "Traded a secret") ] },
      { text: "\"My aunt leaves the light on over her laundromat until I'm home. She says she forgets.\"", when: (s) => !HEARD(s, "viktor", "rowan_1"), steps: [
        ME(`"My aunt leaves the light on over her laundromat until I'm home. She says she forgets."`),
        SAY("viktor", `"She doesn't forget." He turns a page. "Good."`),
        TELL("viktor", "rowan_1"), { flag: "umb_secret_paid" }, AFF("viktor", 2, "Traded a secret") ] },
      { text: "\"Still nothing worth trading.\"", steps: [
        ME(`"Still nothing worth trading."`),
        SAY("viktor", `"Then you still owe me." Not unkind. "I'll keep the tab open."`) ] }
    ] }),
    { run: (s) => { if (s.minutes < HM(20, 55)) s.minutes = HM(20, 55); } },
    { text: "By nine the wind has gone through, grumbling, out over the sea. The last page is pressed. Viktor wraps the book in dry oilcloth from Mama's drawer, which she pretends not to see either, and holds it a moment against his chest." },
    SAY("viktor", `"It held." A pause. "His ink always held."`),
    SAY("viktor", `"Thank you." Then, after a while: "Don't tell Ed I ran."`),
    { text: "Outside, the rain has stopped as suddenly as it came. The cove smells of wet sand and torn leaves, and the boardwalk is draining with a long, contented sigh." },
    { end: true },

    { label: "calm" },
    { run: (s) => { if (s.minutes < HM(20, 55)) s.minutes = HM(20, 55); } },
    { text: "By nine the squall has gone through, grumbling, out over the sea. The boardwalk drains with a long sigh. Mama hands round cocoa to everybody who bailed and everybody who didn't, which is the same everybody." },
    { think: "By morning it'll all be washed clean and bright. Islands are like that, Mama says." }
  ]
});

// ── Ereignisse ──
// Die Müdigkeitszeile hat 57-arc1-rope.js schon (Szene umb_tired, Var umb_tired_day); diese hier springt nur ein, wenn es sie nicht gibt
const MORNING_T = (s) => !(STORY.scenes && STORY.scenes.umb_tired) && (V(s, "umb_tired_day") || 0) === s.day && s.minutes < HM(10) && AT_C(s);
const B_ON = F("umb_gw_b");
W.events.push(
  { id: "umb_tired_am", scene: "umb_tired_am", once: false, when: MORNING_T },
  // S20
  { id: "umb_ruins_ask", scene: "umb_ruins_ask", from: "17:30", to: "21:30",
    when: (s) => (s.day === 15 || s.day === 17) && AT_C(s) && RUINS_OK(s) && !s.flags.umb_ruins_asked },
  { id: "umb_ruins_go", scene: "umb_ruins_night", from: "21:30", to: "23:25",
    when: (s) => AT_C(s) && !!s.flags.umb_ruins_yes && !s.flags.umb_ruins_night && V(s, "umb_ruins_day") === s.day && !CUT(s) },
  // S21
  { id: "umb_teobalt_list", scene: "umb_teobalt_list", from: "12:00", to: "17:30",
    when: (s) => s.day >= 12 && s.day <= 23 && WD(s) && (s.location === "council_room" || (s.location === "quad" && s.minutes >= HM(13)))
      && !!s.flags.met_teobalt && !s.flags.umb_teobalt_list
      && !!(s.flags.or_umbra_seen || s.flags.umb_fence_seen || s.flags.umb_yearbook_seen || JOURNAL(s) || s.flags.umbra_entered || s.flags.umb_lookout) },
  // S22
  { id: "umb_ashdown_after", scene: "umb_ashdown_after", day: 17, at: "quad", from: "10:30", to: "11:30",
    when: (s) => !s.flags.umb_ashdown_after && !!(s.flags.umb_tariq_told || s.flags.umb_ashdown_hale) },
  { id: "umb_ashdown_after_office", scene: "umb_ashdown_after", at: "faculty_wing", from: "14:00", to: "17:00",
    when: (s) => s.day >= 17 && s.day <= 19 && !s.flags.umb_ashdown_after && !!(s.flags.umb_tariq_told || s.flags.umb_ashdown_hale) },
  // S23
  { id: "umb_sc_ask", scene: "umb_sc_ask", once: false, from: "17:30", to: "21:30", when: (s) => AT_C(s) && SC_ASK_OK(s) },
  { id: "umb_sc_leave", scene: "umb_sc_leave", once: false, from: "22:00", to: "22:30",
    when: (s) => AT_C(s) && !!s.flags.umb_sc_yes && !s.flags.umb_sc_done && V(s, "umb_sc_day") === s.day && !CUT(s) },
  { id: "umb_sc_go", scene: "umb_scullery", once: false, from: "22:00", to: "23:20",
    when: (s) => (s.location === "old_observatory" || s.location === "umbra_house") && !!s.flags.umb_sc_yes && !s.flags.umb_sc_done && V(s, "umb_sc_day") === s.day && !CUT(s) },
  // S24
  { id: "umb_ed_two_ask", scene: "umb_ed_two_ask", from: "07:00", to: "09:30",
    when: (s) => s.day >= 16 && s.day <= 18 && AT_C(s) && !!s.flags.met_ed && !s.flags.umb_ed_two_asked },
  { id: "umb_ed_two_fetch", scene: "umb_ed_two", from: "14:30", to: "15:15",
    when: (s) => AT_C(s) && !!s.flags.umb_ed_two_yes && !s.flags.umb_ed_two_done && V(s, "umb_ed_two_day") === s.day },
  { id: "umb_ed_two_go", scene: "umb_ed_two", from: "14:30", to: "16:30",
    when: (s) => (s.location === "old_observatory" || s.location === "umbra_house") && !!s.flags.umb_ed_two_yes && !s.flags.umb_ed_two_done && V(s, "umb_ed_two_day") === s.day },
  // S25
  { id: "umb_noor_note", scene: "umb_noor_note", day: 18, at: "library", from: "19:00", to: "20:30",
    when: (s) => !s.flags.umb_noor_note },
  // S26
  { id: "umb_gw_invite", scene: "umb_gw_invite", day: 22, from: "13:00", to: "19:30",
    when: (s) => (AT_C(s) || s.location === "quad") && !!s.flags.met_nathan && !s.flags.umb_gw_invited },
  { id: "umb_gw_viktor", scene: "umb_gw_viktor", day: 22, from: "15:00", to: "20:30",
    when: (s) => AT_C(s) && GW_B_OK(s) && !s.flags.umb_gw_b_asked },
  { id: "umb_gw_b_fetch", scene: "umb_ghost_inside", day: 22, from: "21:30", to: "22:10",
    when: (s) => AT_C(s) && B_ON(s) && !s.flags.umb_gw_done },
  { id: "umb_gw_b_go", scene: "umb_ghost_inside", day: 22, from: "21:30", to: "22:30",
    when: (s) => (s.location === "old_observatory" || s.location === "umbra_house") && B_ON(s) && !s.flags.umb_gw_done },
  { id: "umb_gw_fetch", scene: "umb_gw_fetch", day: 22, from: "21:50", to: "22:20",
    when: (s) => AT_C(s) && !B_ON(s) && !s.flags.umb_gw_done && !s.flags.umb_gw_skip && !!s.flags.met_nathan },
  { id: "umb_gw_quad", scene: "umb_ghost_watch", day: 22, at: "quad", from: "22:00", to: "22:45",
    when: (s) => !B_ON(s) && !s.flags.umb_gw_done },
  { id: "umb_gw_tell", scene: "umb_gw_tell", day: 23, from: "07:00", to: "11:00",
    when: (s) => AT_C(s) && !s.flags.umb_ghost_seen && !s.flags.umb_ghost_was_us && !!s.flags.met_nathan },
  { id: "umb_gw_tavita", scene: "umb_gw_tavita", day: 23, from: "07:30", to: "12:00",
    when: (s) => (AT_C(s) || s.location === "quad") && !!s.flags.umb_ghost_was_us },
  // S27
  { id: "umb_storm", scene: "umb_storm", day: 23, from: "18:45", to: "21:00", when: (s) => AT_C(s) && !s.flags.umb_storm_done }
);
})(defineWorld, defineScene);
