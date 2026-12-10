// Pixel Academy — Kampagne, Tag 1 (Überfahrt und Ankunft auf Caldera Key).
// Stand aus dem Artefakt „Academy Playtest“. Dieser Unterordner wird vom Story-Modus (app-campaign.jsx) NICHT geladen; spielbar ist die Academy als eigener Modus unter public/academy/ (Quelle: academy/, Einstieg app-academy.jsx).
// Beim Übertragen: helpers.story (= { world, scenes }) und helpers.data (Personen, Bezeichnungen; siehe data.json) muss der Lader bereitstellen;
// io.popup({ type: 'aff' | 'met' | 'deck', … }) ist optional (ohne es entfallen nur die Einblendungen).
// Der Runner muss Texte als Funktion erlauben (text: (s) => …, ausgewertet mit dem Spielstand) und beim card-Schritt die Seltenheit (rarity) beachten; s.deck = Rowans aktuelles Deck, s.owned = Sammlung je Seltenheit.
const STORY = helpers.story, DATA = helpers.data;
const { AFF, MET, DECK, NOTE, REL, PHOTO, DECKCOUNT, WORDS, ALPHA, CHAL, CHALLENGE, CHAL_ASK, CHAL_PORCH, CHAL_OPEN, LEARN, TELL, WITNESS, FEEL, KNOWS, HEARD, OPINION, BOND, BONDV, ROWAN_BED, ROWAN_BED_SPOT } = helpers;
// BATTLE TEAM: ERSTES TRAINING DES SEMESTERS (Tag 2, Dienstag, 15:00, Great Arena innen; Spielgestalter 8.12.2026).
// Die große Vorstellung des Teams, dem Rowan später zwangsläufig beitritt: jedes Mitglied samt Deck einmal im Scheinwerfer, dann das
// traditionelle Schaukampf-Duell des ersten Trainings, Vize-Captain Dom gegen Saoirse (Nummer zwei; die stärkste Spielerin ohne Lilia),
// das Saoirse gewinnt. Ziel: die Saat für viel Screentime am Ende von Akt 1 und in Akt 2 (Saoirse faul und locker, Doms Vorbereitung,
// Willas als Hitzkopf mit Herz, Kenjis Stunden, Priya und der Sitz, den sie Willas abringen will, Lilia als leerer Scheinwerfer).
//   · bt_fetch (Ereignis 14:50–15:15): Kennt Rowan Nathan, Inya, Magnus oder Gideon, holt ihn der mit der höchsten Zuneigung ab
//     (vars.bt_with) und zieht ihn in die Arena. Danach bt_practice. Gideon erinnert an Rowans Antwort an der Arena (or_arena_answered).
//   · bt_enter (Ereignis, Ort great_arena, 14:55–15:20): Wer allein in die Arena kommt, sieht die Szene ohne Begleitung.
//   · Uhr: Beginn 15:00, Ende 15:25, danach steht Rowan oben auf den Rängen (campus_west__0). Bis zur Rallye (Inya holt ab 15:50,
//     97t-rally-teams.js) bleibt Zeit für ein Spiel.
// Bestehende Gesprächszeilen während des Trainings (BTON in 93-talk-g4.js, Dom 93-talk-g5.js, Gani 93-talk-g6.js) passen dazu.
(function (world, scene) {
const W = STORY.world;
const DA = () => (typeof DATA !== "undefined" && DATA.alias) || {};
const N = (text, o) => Object.assign({ text }, o || {});
const SAY = (id) => (text, o) => Object.assign({ say: id, text, alias: DA()[id] }, o || {});
const ME = (text) => ({ say: "rowan", text }), TH = (t) => ({ think: t });
const V = (s) => s.vars || (s.vars = {});
const met = (s, id) => !!((s && s.flags) || {})["met_" + id];
const WITH = (id) => (s) => V(s).bt_with === id;
const ALONE = (s) => !V(s).bt_with;
const AT_ = (m) => ({ run: (s) => { s.minutes = Math.max(s.minutes, m); } });
const HM = (h, m) => h * 60 + (m || 0);

// Sprecher mit fester Bezeichnung, solange Rowan sie nicht kennt (danach zeigt die Textbox den Namen)
const AS = (id, alias) => (text, o) => Object.assign({ say: id, text, alias }, o || {});
const ROX = AS("rox", "Coach with a whistle"), GANI = AS("gani", "Voice on the speakers"), DOM = AS("dom", "Boy in rimless glasses"),
  SAO = AS("saoirse", "Barefoot girl"), KEN = AS("kenji", "Boy with headphones"), PRI = AS("priya", "Archer with a braid"), WIL = AS("willas", "Stocky fourth-year");
const ZEY = AS("zeynep", "Girl with a ledger");

// Wer zieht Rowan mit? Bekannte First-Years in dieser Reihenfolge; bei mehreren der mit der höchsten Zuneigung
const COMP_IDS = ["nathan", "inya", "magnus", "gideon"];
const COMP = (s) => { let best = null, bv = -1e9;
  for (const id of COMP_IDS) { if (!met(s, id)) continue; const a = (V(s)["aff_" + id] || 0); if (a > bv) { bv = a; best = id; } }
  return best; };
// Rowan auf dem Campus (nicht in der Stadt, nicht auf der wilden Insel): nur dort holt ihn jemand ab
const ON_CAMPUS = (s) => { try { const P = STORY.places; let m = P.mapOf(s.location);
  if (!m && typeof CMAP !== "undefined" && CMAP && CMAP.placeOf) m = CMAP.placeOf(s.location); return !m || P.regionOfMap(m) === "academy"; } catch (e) { return true; } };
const TOUR_OVER = (s) => !(s.flags || {}).or_tour_started || !!(s.flags || {}).or_tour_done || !!(s.flags || {}).or_tour_left;
const SEEN = (s) => !!(s.flags || {}).bt_practice_seen;

W.events.push(
  { id: "bt_fetch", scene: "bt_fetch", day: 2, from: "14:50", to: "15:15",
    when: (s) => !SEEN(s) && TOUR_OVER(s) && s.location !== "great_arena" && ON_CAMPUS(s) && !!COMP(s) },
  { id: "bt_enter", scene: "bt_practice", day: 2, at: "great_arena", from: "14:55", to: "15:20", when: (s) => !SEEN(s) && TOUR_OVER(s) }
);

// ═══════════ Abholen ═══════════
scene("bt_fetch", { steps: [
  { run: (s) => { V(s).bt_with = COMP(s); } },
  { when: WITH("nathan"), say: "nathan", text: "\"ROWAN!\" [[nathan|Nathan]] arrives at a run, already talking. \"It's ten to THREE! The BATTLE TEAM! Front row! I asked a second-year where the front row is and she said 'the front', which is TRUE!\"" },
  { when: WITH("nathan"), say: "nathan", text: "He has your sleeve. You are, it turns out, going." },
  { when: WITH("inya"), say: "inya", text: "[[inya|Inya]] plants herself in front of you with her deck box under her arm. \"Battle Team. Three o'clock. I'm watching how the vice-captain sequences. You can come and be quiet next to me.\" It is not a question." },
  { when: WITH("magnus"), say: "magnus", text: "[[magnus|Magnus]] falls into step beside you, tablet first. \"Four minutes ten from the Terraces to the Arena. Practice starts at three. I've left at two forty-nine. You're on the way.\"" },
  { when: WITH("magnus"), say: "magnus", text: "\"The vice-captain logs every game. I want to see what he logs.\"" },
  { when: (s) => WITH("magnus")(s) && s.duels["or_magnus_ranked"] === "won", say: "magnus", text: "\"I've replayed this morning nine times.\" Still to the tablet. \"You win it in seven. I'd like to know what the other two were.\"" },
  { when: (s) => WITH("magnus")(s) && s.duels["or_magnus_ranked"] === "lost", say: "magnus", text: "\"This morning's stamp is still on the board. I checked on the way.\" A small pause. \"Twice.\"" },
  { when: (s) => WITH("magnus")(s) && !!s.flags["or_magnus_later"] && !s.flags["or_magnus_ranked"], say: "magnus", text: "\"'This week' is still open, Vance. The model has noticed.\"" },
  { when: WITH("gideon"), say: "gideon", text: "[[gideon|Gideon]] stops beside you in his white gloves as if by chance. \"Mr. Vance. I'm told the Battle Team plays at three. One ought to see what one is aiming at.\" A small pause. \"You may sit with me. The Tower has the good bench.\"" },
  // Rowan hat an der Arena für Inya geantwortet (or_arena_answered, 51-orientation-tours.js)
  { when: (s) => WITH("gideon")(s) && !!(s.flags || {}).or_arena_answered, say: "gideon", text: "\"Unless you would prefer the upper tier, of course.\" He tugs one glove straight, finger by finger. \"I understand the view is excellent.\"" },
  { when: WITH("gideon"), text: "It is, unmistakably, an invitation. He walks off as if you had already accepted it." },
  { run: (s) => { s.minutes = Math.max(s.minutes, HM(14, 58)); s.location = "great_arena"; } },
  { scene: "bt_practice" }
] });

// ═══════════ Das Training ═══════════
scene("bt_practice", { background: "great_arena", steps: [
  { flag: "bt_practice_seen" },
  AT_(HM(15, 0)),
  { run: (s) => { s.location = "great_arena"; } },
  N("Inside, the Great Arena is far bigger than its drum looked from the lawn. Tiers of seats go up into the dark under the ribbed glass roof, and in the middle of it all, lit like an altar, stands one raised duel stage with two chairs and a table between them."),
  N("The stands are a third full and filling: gray collars in a loud clump down at the front, blue collars along the middle tiers, white collars on the good bench by the players' tunnel. Somebody has brought popcorn. Somebody is already being told off for it."),
  { when: WITH("nathan"), say: "nathan", text: "\"FRONT ROW!\" [[nathan|Nathan]] drops into it like it might be taken away. \"Rowan. ROWAN. That's the actual stage. People have WON things on that.\"" },
  { when: WITH("inya"), say: "inya", text: "[[inya|Inya]] takes the end of the third row, where you can see both players' hands from the side. \"Front row is for people who want to be seen,\" she says. \"Sit.\"" },
  { when: WITH("magnus"), say: "magnus", text: "[[magnus|Magnus]] chooses a seat level with the scoreboard, sets his tablet on his knees and starts a fresh page headed with today's date." },
  { when: WITH("gideon"), say: "gideon", text: "The Tower bench is cushioned. [[gideon|Gideon]] sits on it as if it had been put there for him, and moves his gloves an inch so you can sit, too." },
  { when: ALONE, text: "You find a seat halfway up, between a Rare girl doing homework and two Tower boys arguing about a deck list." },
  N("Up on a rigging platform at the edge of the stage, a slight second-year with a headset has one hand on a lighting desk. At a long table below the stage [[zeynep|Zeynep]], the stamp from the placements, sits very straight behind her black ledger and waits for something to stamp."),
  N("At three exactly the house lights drop. The stands go quiet in a ripple, the gray end last."),

  // ── Rox eröffnet ──
  N("[[rox|Coach Delgado]] walks out onto the stage, whistle and stopwatch, the same as this morning. She doesn't need a microphone and doesn't use one."),
  ROX("\"Afternoon. The Battle Team practices every weekday, three till six. Stands are open. Don't clap during drills.\""),
  ROX("\"First practice of term, the new year gets the show. Once. Enjoy it. Tomorrow it's drills and you'll be bored.\" She looks up at the rigging. \"Villaluz.\""),
  MET("rox", "Coach Delgado"),
  GANI("A voice from the headset speakers, slightly too close to the microphone, then corrected: \"Ladies and gentlemen. First-years. Your Battle Team.\""),
  N("The projector rig hums. Above the stage the air thickens into light: a vast holographic card frame, empty, turning slowly. The gray end of the stands makes a noise like a ferry horn."),

  // ── Priya ──
  GANI("\"First reserve. Second year, Rare Hall. Deck: Pew-Pew! Priya Raman.\""),
  N("A spotlight finds the players' tunnel. Out of it walks a girl with a long black braid and a leather guard on her left wrist, upright, unhurried, a gray-rimmed pin on her red jacket. Over her head the hologram fills in: a hooded archer drawing a bow, Bow Sniper Darge, and a single arrow loosed across the whole width of the hall."),
  N("She stops at her mark, turns to the stands and nods once, exactly. She does not wave. Her eyes go, briefly, to the white bench and then to the far end of the gray rows, where [[rana|Rana]] sits alone with her arms folded and looks anywhere but at her."),
  MET("priya", "Priya Raman"), LEARN("priya_1"),

  // ── Kenji ──
  GANI("\"Starter. Second year, Rare Hall. Deck: Future Tech, version nine. Kenji Watanabe.\""),
  N("[[kenji|A boy with big headphones round his neck]] comes out of the tunnel still finishing a can of something green. He drops it into a bin without looking, high-fives the air where nobody is, and the hologram builds a gunslinger out of chrome parts around him, Future Tech Gunslinger Riffel, piece by clicking piece."),
  KEN("He leans into the nearest microphone. \"Fourteen hours yesterday. Thirteen and a half. I ate, so.\" A scatter of laughter. \"GG in advance.\""),
  MET("kenji", "Kenji Watanabe"), LEARN("kenji_1"),

  // ── Willas ──
  GANI("\"Starter. Fourth year, Spectral, formerly of the Commons. Deck: Suicide Bombers. Willas Tann.\""),
  N("The gray end of the stands comes up out of its seats. [[willas|A stocky fourth-year with red-brown hair]] and his sleeves rolled to the elbow comes out at a jog, jacket tied round his waist, and points straight at the gray rows with both hands, and they roar."),
  N("Over his head a woman in a scorched robe raises both arms, Ida, the Adept of Destruction, and the hologram burns: her own Heroes first, then the frame around them, then the whole card, in a fireball that makes the front row flinch."),
  WIL("\"That's how it goes, lads. Hurts us first. Hurts them worse.\" He grins at the white bench. \"Commons! Sunday dinner at Mama's! I'll be there, I'm always there!\""),
  N("On the stage, [[priya|the archer]] looks at him for exactly as long as it takes to be noticed, and then looks straight ahead again."),
  MET("willas", "Willas Tann"), LEARN("willas_1"),
  { when: WITH("nathan"), say: "nathan", text: "\"He's FROM the COMMONS!\" [[nathan|Nathan]] says, with tears very nearly in his eyes. \"Rowan, he was US!\"" },

  // ── Saoirse (kommt nicht) ──
  GANI("\"Starter. Third year, the Boathouse. Deck: Deepsea Terror. Saoirse Flynn.\""),
  N("The spotlight finds the tunnel. Nobody walks out of it. The hologram above the stage fills with dark water and then, uncertain, with nothing."),
  GANI("A pause. \"…Saoirse Flynn.\""),
  N("Nothing. In the stands people start to giggle. Coach Delgado doesn't look round; she just holds up her stopwatch and starts it."),
  N("Forty seconds later [[saoirse|a girl with salt-stiff copper curls]] comes in, not from the tunnel but down the stairs of the stands, barefoot, sandals hooked on two fingers, a half-eaten apple in her other hand. She steps over the rail, drops onto the stage and lands softly, like a cat getting off a boat."),
  SAO("\"Sorry, Coach. Tide was doing something.\" She waves the apple at the stands. \"Hello, first-years. Lovely to have you. Don't copy me.\""),
  ROX("Coach Delgado stops the watch and looks at it. \"Forty-one seconds, Flynn. And shoes.\""),
  SAO("\"Shoes are a rule, Coach, and I've a sort of an allergy.\" She puts them on the edge of the stage, side by side, very neatly, and does not put them on."),
  N("Up on the rigging the headset sighs, and the hologram finally surfaces: the water opens and something enormous rolls up out of it, all eyes and teeth, Siphem, the Deepsea Demon, and sinks again before you have properly seen it. The whole hall makes a noise as if it had been splashed."),
  MET("saoirse", "Saoirse Flynn"), LEARN("saoirse_2"),

  // ── Dom ──
  GANI("\"Vice-captain. Third year, Spectral. Deck: Endgame Study. Dominic Achterberg.\""),
  N("[[dom|Dom]] walks out of the tunnel precisely on his name, hands behind his back, a slim tablet under one arm. His collar looks ironed; so, somehow, does his face. Over him the hologram lays out a chessboard of light, and a black king in a crown of iron steps onto it, Kasperov, the King of Kings, with pawns falling into line in front of him, square by square."),
  DOM("He stops at the microphone. \"Correction. Sixty-three and a half percent, not sixty-four.\" He looks up at the rigging. \"The win rate you were about to read out. You round up. Objectively, I don't.\""),
  GANI("A long pause from the speakers. \"…Thank you, Dom.\""),
  MET("dom", "Dominic Achterberg"), LEARN("dom_1"),

  // ── Lilia: der leere Scheinwerfer ──
  N("Then the lights change. Every spotlight in the hall swings to the same empty place at the center of the stage and stops there, on nothing."),
  GANI("[[gani|The voice]], quieter: \"Captain. Fourth year. Ladder line one, two years running. Deck: Cool Gang. Lilia Mann.\" A beat. \"Currently abroad.\""),
  N("Nobody walks into the light. Above it the hologram builds a giant in sunglasses, arms folded, Thorad, Strength of Coolness, and lets him stand there over the empty circle, and it is somehow louder than everything that came before."),
  SAO("[[saoirse|Saoirse]], quite loud, into the silence: \"She says hello. She says don't be weird about the spotlight.\" Laughter, relieved."),
  LEARN("saoirse_x_lilia_best_friend"),
  { when: WITH("magnus"), say: "magnus", text: "[[magnus|Magnus]], not looking up from the tablet: \"Line one. Nobody on the island has seen her play live since June. That's an empty data set with a hologram on it.\"" },
  { when: WITH("gideon"), say: "gideon", text: "[[gideon|Gideon]], very quietly, to his own gloves: \"One day they will do that for me.\" Then, catching you looking: \"For the Tower, I meant.\"" },

  // ── Das Schaukampf-Duell ──
  ROX("Coach Delgado clicks the stopwatch. \"Tradition. First practice, the vice-captain plays the number two. Best player we've got in the building, against the best prepared. One game. On the big screen.\""),
  N("A groan from somewhere in the Spectral rows: they know how this goes. A cheer from everyone else, who don't."),
  N("Dom sits down, opens the tablet, and lays out his deck in four exact piles. He has a page of notes. You can see from the third row that it is headed SAOIRSE · LAST 200 and that it has subheadings."),
  N("Saoirse sits down cross-legged on her chair, shuffles one-handed, finishes the apple and sets the core on the corner of the table, where the scorer looks at it as if it were a procedural matter."),
  ZEY("[[zeynep|Zeynep]] lifts her stamp an inch. \"Exhibition. Not ranked, not stamped. Players, ready.\""),
  N("Over the stage, the hologram splits the board in two, and the hall leans forward."),
  N("TURN ONE. Dom plays like a clock: a Pawn of Kings forward, then another, the chessboard of light filling square by square. On her side of the table Saoirse plays Coffee, and drinks some actual coffee, and passes."),
  N("TURN TWO. Knights out, both, on the exact squares his notes predicted. His King castles behind them. Saoirse summons a little Deepsea Primordium, looks at it fondly, and lets it slip back under the hologram's water the moment it is attacked. She draws a card for it. She seems pleased about the card."),
  { when: WITH("inya"), say: "inya", text: "[[inya|Inya]], low and fierce: \"He's two Creatures up. She's doing nothing. Why is she doing NOTHING.\"" },
  { when: WITH("nathan"), say: "nathan", text: "[[nathan|Nathan]], in an agonized whisper that carries to the roof: \"She's LOSING, Rowan, she's losing on PURPOSE, is that ALLOWED?\"" },
  N("TURN THREE. Dom offers a Pawn: a Pawn Sacrifice, laid right in her path, the kind of bait that is a trap two moves later. You can see the trap from the stands. Half the stands can't."),
  N("Saoirse looks at the pawn. Looks at Dom. Doesn't take it. Plays Cute Cheese, finds a Creature in her deck, and puts it in her hand like a note for later."),
  N("Dom writes something down. It is the first thing all game he hasn't predicted."),
  ROX("Coach Delgado, to nobody, not loud: \"She's not losing. She's waiting for the tide.\""),
  N("TURN FOUR. Dom brings out his Queen of Kings: a white figure of light that sweeps across the hologram and takes two of Saoirse's Creatures at once. The Spectral bench applauds and remembers it shouldn't. The scoreboard puts Dom nearly two hundred health ahead."),
  N("Every Creature Saoirse has lost has gone home, to her hand, not to the graveyard. Above her side of the board a counter has been ticking quietly on her Siphem, one for every dive. It says six now. Nobody but the people who have played her has been watching it."),
  { when: (s) => met(s, "georgie"), text: "Two rows down, [[georgie|Georgie]] has stopped breathing. Her lips are moving. She is counting something, and you have the strong impression she has just finished." },
  { when: (s) => !met(s, "georgie"), text: "Two rows down, a very small girl in a Spectral collar has stopped breathing. Her lips are moving. She is counting something, and you have the strong impression she has just finished." },
  N("TURN FIVE. Saoirse yawns. Then she returns two of her Creatures to her hand at once, and the hologram's water goes black."),
  N("Out of it, filling the whole height of the hall under the glass roof, comes the Dark Deepsea God."),
  N("It isn't the size of the thing. It's how quiet the hall goes. Pippa's camera goes off, once, very loud, and somebody at the back says 'oh' in a small voice."),
  DOM("Dom looks at it for a long time. Then he looks at his notes, turns the page, turns it back. \"Forty-one percent,\" he says. \"From here. If I find the Castling.\""),
  SAO("\"You won't, pet.\" Very kind. \"It's at the bottom. I watched you shuffle.\""),
  N("TURN SIX. He doesn't. He plays everything else, perfectly, and it is the most beautiful losing anybody in the stands has ever seen: every exchange slightly in his favor, every piece where it should be, and all of it underwater by the end of her turn."),
  N("Dom lays his Kasperov down flat on the table, the old chess way, a king tipped over. The hologram dims."),
  DOM("\"I was wrong.\" He takes off his glasses and cleans them. \"I dislike it. Note the date.\""),
  SAO("\"Ah, you were winning for ages. Lovely to watch.\" Saoirse stands up, stretches until something cracks, picks up her apple core and her shoes, and wanders off to lie down on the bench by the tunnel. \"Wake me for drills, Coach.\""),
  ROX("\"Flynn.\" A beat. \"Fine.\""),
  N("Up on the rigging the headset says, faintly and to itself, \"Every year.\" The hall goes up like a wave hitting the harbor wall."),
  LEARN("saoirse_4", "dom_5"),
  { when: WITH("magnus"), say: "magnus", text: "[[magnus|Magnus]] has written the same number three times and crossed it out three times. \"He had the better position for five turns out of six.\" He sounds personally offended. \"That's not supposed to be enough to lose.\"" },
  { when: WITH("inya"), say: "inya", text: "[[inya|Inya]] lets out a breath she has apparently been holding since Turn Three. \"Okay.\" Then, much quieter: \"Okay. I want to play her.\"" },
  { when: WITH("nathan"), say: "nathan", text: "[[nathan|Nathan]] is standing on his seat. He doesn't seem to know how he got there. \"THE GOD CAME OUT OF THE WATER, ROWAN.\"" },
  { when: WITH("gideon"), say: "gideon", text: "[[gideon|Gideon]] applauds with his gloves on, which makes no sound at all. \"The Boathouse,\" he says. \"How irritating.\"" },
  AT_(HM(15, 18)),

  // ── An der Bande ──
  N("Then it's practice: Coach Delgado blows the whistle once and the stage becomes four tables and the hologram goes out, and suddenly the Battle Team are just students in red jackets, arguing over deck boxes."),
  N("[[willas|Willas]] comes over to the rail of the stands between games, a towel round his neck, and leans on it right in front of you as if the rail had been put there for him."),
  WIL("\"Commons, yeah? Gray collar.\" He looks at it, not at you. \"Good. Somebody's got to. You lot sit at the front and shout, that's how she knows it's working.\""),
  { choice: [
    { text: "\"How do you beat her? Saoirse.\"", steps: [ME("\"How do you beat her? Saoirse.\""),
      WIL("He laughs, short. \"You don't. Lilia does, sometimes. Achterberg nearly does, once a term, and then he writes it up for a week.\" He rubs his scar. \"Me? I hit her fast and hope she's still asleep. Sometimes she is.\""),
      AFF("willas", 1, "Asked a real question"), NOTE("willas", "Says only Lilia beats Saoirse with any regularity; he tries to hit her fast while she's 'still asleep'.")] },
    { text: "\"Is it true you started in the Commons?\"", steps: [ME("\"Is it true you started in the Commons?\""),
      WIL("\"Bungalow five. Top bunk. Bottom bunk, after the scar.\" He points at his eyebrow. \"Still go to Mama's on Sundays. Nobody cooks like her and nobody's allowed to say otherwise.\""),
      LEARN("willas_1"), AFF("willas", 1, "Asked about the Commons")] },
    { text: "\"The archer looked at you like she wanted your seat.\"", steps: [ME("\"The archer looked at you like she wanted your seat.\""),
      WIL("For a second his face goes hot and hard. \"Yeah, well, she can want.\" Then, ninety seconds of silence too fast: \"Sorry. That came out wrong. She's good. She's better than people think and she's not wrong to want it.\" He scowls at nobody. \"I'm not handing it over because it'd be polite.\""),
      LEARN("priya_3"), AFF("willas", -1, "Brought up Priya")] }
  ] },
  N("Somebody shouts his name from the tables. He pushes off the rail, and is a starter again."),
  { when: (s) => met(s, "rana"), text: "On the way out of the hall you pass [[rana|Rana]] on the far stairs. She is watching the archer's table, and pretending she isn't, very hard." },
  { when: (s) => !met(s, "rana"), text: "On the way up the steps you pass the girl from the far end of the gray rows. She is watching the archer's table, and pretending she isn't, very hard." },
  N("Behind you, at the scorer's table, Dom is sitting with his tablet and his notes, going over the game turn by turn with a pencil. [[saoirse|Saoirse]] is asleep on the bench by the tunnel, one bare foot hanging over the edge. Nobody has the heart to wake her for drills."),
  TH("That's the team. Five people and a hologram of the sixth. Somewhere on the board under the clock tower there's a line with my name on it, a very long way down."),
  TH("One day I'd like to make that hall go quiet like that."),
  AT_(HM(15, 25)),
  { when: WITH("nathan"), say: "nathan", text: "[[nathan|Nathan]], at the top of the stairs, suddenly remembering: \"The RALLY's at four! Town! Is it at four? It's at four!\" He is already running." },
  { when: WITH("inya"), say: "inya", text: "[[inya|Inya]] checks the clock over the tunnel. \"Rally's at four. I'm going to the Terraces to warm up. Don't be late.\" She goes, at speed." },
  { when: WITH("magnus"), say: "magnus", text: "[[magnus|Magnus]] stands. \"Thirty-five minutes to the rally. A ranked game's thirty. I'm going to see if anybody's at the Terraces.\" He leaves at precisely the speed of four minutes ten." },
  { when: WITH("gideon"), say: "gideon", text: "[[gideon|Gideon]] rises, adjusts one glove. \"The town at four, I believe. Do try to be on time, Mr. Vance. It reflects on whoever invited you.\"" },
  { run: (s) => { V(s).bt_with = null; s.location = "great_arena"; } },
  { mapTo: ["campus_west__0", 15, 17] }
] });
})(defineWorld, defineScene);
