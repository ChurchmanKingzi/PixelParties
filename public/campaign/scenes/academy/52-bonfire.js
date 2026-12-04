// Pixel Academy — Kampagne, Tag 1 (Überfahrt und Ankunft auf Caldera Key).
// Stand aus dem Artefakt „Academy Playtest“. Dieser Unterordner wird vom Story-Modus (app-campaign.jsx) NICHT geladen; spielbar ist die Academy als eigener Modus unter public/academy/ (Quelle: academy/, Einstieg app-academy.jsx).
// Beim Übertragen: helpers.story (= { world, scenes }) und helpers.data (Personen, Bezeichnungen; siehe data.json) muss der Lader bereitstellen;
// io.popup({ type: 'aff' | 'met' | 'deck', … }) ist optional (ohne es entfallen nur die Einblendungen).
// Der Runner muss Texte als Funktion erlauben (text: (s) => …, ausgewertet mit dem Spielstand) und beim card-Schritt die Seltenheit (rarity) beachten; s.deck = Rowans aktuelles Deck, s.owned = Sammlung je Seltenheit.
const STORY = helpers.story, DATA = helpers.data;
const { AFF, MET, DECK, NOTE, REL, PHOTO, DECKCOUNT, WORDS, ALPHA, CHAL, CHALLENGE, CHAL_ASK, CHAL_PORCH, CHAL_OPEN, LEARN, TELL, WITNESS, FEEL, KNOWS, HEARD, OPINION } = helpers;
// COMMONS BONFIRE MIXER, Tag 5 (Freitag) an der Bonfire Pit (Bibel: calendar.EVENTS bonfire_mixer, plot.TIMELINE t_bonfire).
// Geskriptete Beats in Bibel-Reihenfolge; dazwischen läuft Rowan frei herum und redet mit den Leuten am Feuer (Stufe bonfire,
// talk_*_bonfire in 93-talk-g1…g7; deren Plätze ab 19:00 stehen dort). Uhrzeiten nach Bibel und den Gesprächsszenen:
//   18:00 bf_wood    Holz und Grill: Willas trägt Holz und Getränkekisten für alle und beschimpft alle, Teobalts FIRE ROTA,
//                    Hedda inspiziert ihren sauberen Grill, Rafa legt Spieße aus. „Everybody carries one log“ (Mama, Tag 4).
//   18:45 bf_light   Mama Odalys zündet an (kommt dafür aus der Küche, das Abendessen läuft dort bis 19:30), Teobalt: „vier Minuten“.
//   19:20 bf_crowd   Die anderen Wohnheime kommen: Marits Auftritt mit Laterne die Düne herunter, Sunny nass aus dem Meer,
//                    Victoria mit offenem Schirm gegen die Funken, Ophelia zwei Stämme dahinter, Jessica „to see how the other
//                    half lives“, Ashton verteilt Rosen, Freya entdeckt die Getränke.
//   19:50 bf_song    Singen: Freya dirigiert spätestens ab der zweiten Strophe mit einer Flasche, Cas kommentiert die Marshmallows,
//                    Rafa füttert alle, Trixie stellt Florence (eine Motte) vor, Sammy steht geheimnisvoll am Rand des Lichts.
//   20:15 bf_duels   Feuerschein-Duelle ohne Hologramme: Inyas Planke („winner stays“, sechs Siege, dann schlägt Gideon sie, der „nur vorbeikam“;
//                    Tomi spielt nie selbst, er hält nur die Wetten; Fakten inya_x_plank_winner, gideon_x_beat_inya_plank). Rowan spielt an
//                    der zweiten Planke („plank two“) gegen Nathan oder Sunny um einen kleinen Preis, wettet oder sieht zu.
//   21:00 bf_shell   Die Muschel (Mama): Baylees Kalb (Nathan weint), Mikoto, dann Nathans Geschichte (Brüder, Kanu, Ziege, vierzig
//                    Minuten, Cas schweigt). Mit talk_eberhart_nine kommt Eberhart um neun und geht nach elf Minuten.
//   21:40 bf_ghost   Mama nimmt Nathan die Muschel ab; Fionas Geistergeschichte (Glocke, Tür, faires Ende); drei Jungen vergessen zu
//                    atmen (Sammy, Tobias, Gideon Pryce am äußersten Rand, „gerade am Gehen“), Trixie kreischt, Sammy fällt vom Stamm.
//   21:55 bf_round   Die Muschel geht noch einmal herum: Livvie (Danny), Rana gibt weiter, Jessica, Ashton, Freddie, dann Rowan
//                    (echte Wahl: Waschsalonlicht, Handy, weitergeben, Lügengeschichte, Nathans Socken; Plus und Malus).
//   22:10 bf_embers  Glut: der Tower geht in Dreiergruppen den Pfad hinauf (Dmitri: 22:14/22:20), Freya wird heimgebracht.
// Wer fernbleibt, hört das Singen durch die Bretterwand (bf_wall, Bibel: „he hears the row singing through the plank wall“).
// Rowan kann zwischen den Beats gehen; jeder Beat ist ein Ereignis an der Bonfire Pit mit Zeitfenster. Bleibt er sitzen, gehen
// Muschel, Geistergeschichte und zweite Runde direkt ineinander über. Stelle „Sit by the fire“ (ppSpotProviders): Zeit vergeht am
// Feuer, fällige Beats folgen.
//
// TRUTH OR DARE AM SELBEN ABEND (42-truth-or-dare.js): tod_invite setzt vars.tod_day auf den Tag, an dem Rowan nachmittags an
//   Bungalow 7 vorbeikommt (Tag 5–7). Ist es Tag 5, gehört das Feuer Fiona erst NACH dem Mixer: Mama beendet ihn um ca. 22:10
//   (bf_round, Ende), Fionas Gäste bleiben, dann tod_night. Dafür hängt sich diese Datei zur Laufzeit ein, ohne 42/45/90 zu ändern:
//   · Ereignis pp_tod_night (45-days.js) und Fionas Figur tod2 (90-people.js) gelten an Tag 5 erst ab 22:10 (TOD5_FROM).
//   · tod_night: an Tag 5 statt „A quarter to ten …“ ein Übergang vom Mixer (Baylee kommt allein vom Tower-Pfad zurück: Branden
//     hat Thandi um halb neun abgeholt, wie in talk_branden_bonfire), und das Feuer ist die neu angefachte Glut des Mixers.
//   An diesem Abend gibt es keinen eigenen Glut-Beat (bf_embers): die Nacht gehört tod_night.
// Flags: bf_attended (bei irgendeinem Beat gewesen), bf_wood_done … bf_embers_done, bf_log / bf_log2 / bf_no_log, bf_rose,
//   bf_freya_water / bf_freya_encore, bf_duel_nathan / bf_duel_sunny (Ergebnis in s.duels), bf_bet_inya, bf_shell_* (Rowans
//   Muschel: light, phone, pass, lie, nathan), bf_spoiled, bf_watched_gideon, bf_walked_freya, bf_stayed_away, bf_wall_heard.
// Neue Fakten: data/knowledge/k43.json.
(function(world, scene){
const W = STORY.world, L = W.locations;
const HM = (h, m) => h * 60 + (m || 0);
const D5 = (s) => s.day === 5;
const PIT = (s) => s.location === "bonfire_pit";
const F = (k) => (s) => !!(s.flags || {})[k], NF = (k) => (s) => !(s.flags || {})[k];
const MT = (id) => (s) => !!(s.flags || {})["met_" + id];
const AND = (...f) => (s) => f.every(g => g(s));
const ME = (text) => ({ say: "rowan", text });
const W_ = (when, st) => Object.assign({}, st, { when });
const TOD5_FROM = HM(22, 10);
// Fionas Truth or Dare fällt auf heute (Tag 5) und ist noch offen
const TOD5 = (s) => s.day === 5 && !!(s.flags || {}).tod_invited && ((s.vars || {}).tod_day || 0) === 5;
const TODGO = (s) => TOD5(s) && !s.flags.tod_attended && !s.flags.tod_skipped;
// Bezeichnungen für Unbekannte (am Feuer passend)
const AL = { willas: "Red-haired boy with rolled sleeves", teobalt: "Boy with a clipboard", hedda: "Girl with a scrubbing brush", rafa: "Boy in a chef's bandana",
  odalys: "Woman with a wooden spoon", marit: "Girl with a lantern", cas: "Boy with a microphone", sunny: "Girl with a towel", jessica: "Girl in a silk dress",
  ashton: "Boy with a bucket of roses", freya: "Ice-blonde girl with a bottle", inya: "Small girl at the plank", tomi: "Boy with a ledger",
  fiona: "Girl in black lace", livvie: "Girl with a paper plate", rana: "Girl on the far log", trixie: "Girl with cupped hands", sammy: "Boy in a long black coat",
  eberhart: "Boy with a scar", gideon: "Boy in white gloves", dmitri: "Boy under a blanket", tobias: "Boy on the rock", mikoto: "Boy in round glasses",
  freddie: "Dripping girl with goggles", victoria: "Girl with a parasol", ophelia: "Girl with chopped blond hair" };
const SAY = (id, text, o) => Object.assign({ say: id, alias: AL[id], text }, o || {});
// Wer am Feuer ist (für WITNESS); Gideon und Eberhart nur zeitweise, Leona sitzt in der Bibliothek
const CROWD = ["nathan", "baylee", "inya", "livvie", "rana", "tomi", "hedda", "trixie", "freya", "fiona", "sammy", "tobias", "maisie", "ed", "viktor", "dmitri",
  "cas", "rafa", "marit", "sunny", "pippa", "victoria", "mikoto", "teobalt", "eloise", "noor", "freddie", "jessica", "ashton", "odalys", "willas", "ophelia", "saoirse"];
const ALL = ["rowan"].concat(CROWD);
const flagAll = (k) => ({ run: (s) => { s.flags[k] = true; s.flags.bf_attended = true; } });
const due = (k) => AND(D5, NF(k));

// ── Rowans Faktentexte (People-Fenster), je nach Verlauf ──
STORY.factText = STORY.factText || {};
STORY.factText.rowan_x_firelight_duel = (s) => {
  const d = s.duels || {}, who = d.bf_nathan ? "Nathan" : d.bf_sunny ? "Sunny" : null, r = d.bf_nathan || d.bf_sunny;
  return who ? "He played his first firelight duel at the Bonfire Mixer, on plank two against " + who + ", and " + (r === "won" ? "won" : "lost") + "." : null; };
STORY.factText.rowan_x_shell_story = (s) => { const f = s.flags || {};
  return f.bf_shell_light ? "When the talking shell came to him at the Bonfire Mixer, he told the fire that his aunt leaves the laundromat light on until he is home."
    : f.bf_shell_phone ? "When the talking shell came to him at the Bonfire Mixer, he said he learned the game on a cracked phone and had never played in front of people before this week."
    : f.bf_shell_pass ? "When the talking shell came to him at the Bonfire Mixer, he passed it on without a story."
    : f.bf_shell_lie ? "When the talking shell came to him at the Bonfire Mixer, he told a tall story and called it true; Mama took the shell back."
    : f.bf_shell_nathan ? "When the talking shell came to him at the Bonfire Mixer, he told everybody about Nathan's lost socks instead of anything of his own."
    : null; };
STORY.factText.rowan_x_bonfire_log = (s) => (s.flags || {}).bf_log2 ? "He carried two logs and a drinks crate down to the Bonfire Mixer; Willas called him a show-off and then thanked him." : null;

// ══ Beat 1: Holz und Grill (18:00) ══
scene("bf_wood", {
  background: "bonfire_pit",
  steps: [
    flagAll("bf_wood_done"),
    { text: "Six o'clock, and the east end of the cove is a building site. The logs of the ring have been dragged out into a wider circle, and on the black stones in the middle a heap of driftwood is going up, already taller than you and still growing." },
    { show: "willas" },
    { text: "Down the beach path comes [[willas|a red-haired fourth-year with rolled sleeves]], a drinks crate on each shoulder and a sack of charcoal swinging from one wrist, shouting at everybody he passes." },
    SAY("willas", "\"Mind your FEET. You — gray collar — you're stood on my charcoal.\" A beat. \"No, you're fine. Sorry. Stand there. Move.\""),
    LEARN("willas_3"),
    { when: MT("teobalt"), text: "Teobalt stands at the woodpile with a sheet of paper headed FIRE ROTA, handing out logs like hymn books." },
    { when: NF("met_teobalt"), text: "At the woodpile [[teobalt|a boy in a long red coat]] has a sheet of paper headed FIRE ROTA and is handing out logs like hymn books." },
    SAY("teobalt", "\"Thank you. Thursday.\" To a second-year, without looking up. \"Thank you. Also Thursday.\""),
    LEARN("teobalt_x_rotas"),
    { show: "hedda" },
    { text: "At the far grill [[hedda|a small girl with moss-green hair]] is going over the bars with a scrubbing brush, like an inspector who has already found something." },
    SAY("hedda", "\"This one is CLEAN. It stays clean. Corn, peppers, courgettes. If anybody puts a sausage on it, I will know, and I will know WHO.\""),
    LEARN("hedda_x_clean_grill"),
    { text: "[[rafa|A boy in a chef's bandana]] lays out skewers on a board in rows so straight you could file them. Baylee goes past underneath a log the size of a canoe, not visibly hurrying." },
    { show: "nathan" },
    SAY("nathan", "\"ROWAN! Mama says one log each! She says she's COUNTING!\" He points up the row with a log of his own. \"From the KITCHEN WINDOW!\""),
    { choice: [
      { text: "Carry a log down from the stack by the boardwalk.", steps: [
        { text: "You pick one that looks honest and carry it down the sand. Teobalt takes it off you, considers it, and lays it exactly where it was going to go anyway." },
        SAY("teobalt", "\"Vance. One log. On time.\" He ticks something. \"That's rarer than you'd think.\""),
        { flag: "bf_log" }, AFF("teobalt", 1, "Carried his log without being asked"), { time: 15 }] },
      { text: "Take two logs, then go back for one of Willas's crates.", steps: [
        { text: "Two logs, one on each shoulder, then the long walk back for a crate of bottles that clink at every step. When you set it down by the fire, Willas looks at the crate, then at you." },
        SAY("willas", "\"Show-off.\" He wipes his hands on his trousers and goes back up the path. You count to about ninety before he comes down again, with two more crates."),
        SAY("willas", "\"That was good, that. The crate.\" Gruffly, not quite at you. \"Ta.\""),
        LEARN("willas_like_1"),
        { flag: "bf_log" }, { flag: "bf_log2" }, AFF("willas", 2, "Carried a crate for him"), LEARN("rowan_x_bonfire_log"), { time: 25 }] },
      { text: "Sit on the woodpile and watch the others carry.", steps: [
        { text: "The woodpile makes a good seat. You get nearly a minute out of it." },
        SAY("willas", "\"Oi. You absolute TEASPOON. Logs don't walk.\""),
        LEARN("willas_habit"),
        { text: "A log arrives in your lap from somewhere above. Ninety seconds later a sausage arrives after it, by way of apology." },
        { flag: "bf_no_log" }, AFF("willas", -1, "Sat on the woodpile"), { time: 10 }] }
    ] },
    TELL("willas", "rowan_x_commons")
  ]
});

// ══ Beat 2: Das Feuer wird angezündet (18:45) ══
scene("bf_light", {
  background: "bonfire_pit",
  steps: [
    flagAll("bf_light_done"),
    { text: (s) => (s.minutes <= HM(18, 50) ? "A quarter to seven." : "Nearly seven, and late, by Teobalt's face.") + " The sun has gone down behind the headland, and the cove has turned the color of a bruise." },
    { show: "odalys" },
    { text: "Mama Odalys comes down the row in her apron with a box of kitchen matches and a tea towel over one shoulder, as if lighting a fire the size of a bungalow were simply the next thing on a list after the rice." },
    SAY("odalys", "\"Twelve years I light this fire. Twelve years nobody burns down. You know why? Because I light it, and I say who stands where.\""),
    LEARN("odalys_5"),
    { when: F("bf_no_log"), text: "Her eyes go round the ring of faces and stop on you, briefly, the way a finger stops on a page." },
    { when: F("bf_no_log"), say: "odalys", text: "\"Eighteen of you. Seventeen logs.\" She does not say whose. She does not have to." },
    { when: F("bf_no_log"), ...AFF("odalys", -1, "Didn't carry a log") },
    { when: F("bf_log"), say: "odalys", text: "\"Eighteen of you. Eighteen logs.\" A short nod. \"Good. Now nobody owes me anything but dishes.\"" },
    { when: (s) => !s.flags.bf_log && !s.flags.bf_no_log, say: "odalys", text: "\"Everybody carried one log? Good.\" She does not count. She has, you suspect, already counted." },
    { text: "The match goes in at the bottom. For a moment nothing happens. Then the whole heap breathes in at once, and the fire climbs it like something late for an appointment." },
    { when: MT("teobalt"), text: "Teobalt checks his watch, then writes on the rota." },
    { when: NF("met_teobalt"), text: "The boy with the rota checks his watch, then writes on it." },
    { when: (s) => s.minutes <= HM(18, 50), ...SAY("teobalt", "\"Six forty-nine. Four minutes.\" He sounds, of all things, moved. \"Nobody wrote it down for them, and they were four minutes out.\"") },
    { when: (s) => s.minutes <= HM(18, 50), ...WITNESS(["rowan", "willas", "baylee", "hedda", "nathan"], "teobalt_x_bonfire_on_time") },
    { when: (s) => s.minutes > HM(18, 50), ...SAY("teobalt", "\"Late.\" He writes the minute down anyway. \"Mama was feeding the stragglers. You can't put a stew on a rota.\" A pause. \"I've tried.\"") },
    SAY("odalys", "\"Now I go back up and feed the ones who are still at my table. Half past seven I am here with the pot.\" The spoon comes out of the apron string and points at the crates. \"Nobody drinks before they eat. Nobody.\""),
    LEARN("odalys_x_house_rules"),
    { choice: [
      { text: "\"I'll carry the pot down for you at half past.\"", steps: [ME("\"I'll carry the pot down for you at half past.\""),
        SAY("odalys", "\"Mijo. Nobody carries my pot.\" But she pats your cheek on the way past, twice, like checking bread. \"Good boy. Ask again next year.\""),
        AFF("odalys", 1, "Offered to carry the pot"), LEARN("odalys_like_1")] },
      { text: "Stand close and warm your hands.", steps: [
        { text: "The heat comes off it in a wall. Somebody further round starts telling Baylee how to stack wood, and Baylee lets them." }] },
      { text: "Ask Willas what's in the crates.", steps: [ME("\"What's in the crates?\""),
        SAY("willas", "\"Ginger beer, cola, juice for the sensible, and four bottles at the bottom that I didn't put there and I'm not looking at.\" He looks at them. \"Somebody from bungalow two'll find them. They always do.\"")] }
    ] },
    { time: 15 }
  ]
});

// ══ Beat 3: Die anderen Wohnheime kommen (ab 19:20) ══
scene("bf_crowd", {
  background: "bonfire_pit",
  steps: [
    flagAll("bf_crowd_done"),
    { text: "By half past seven the cove has filled up. The Commons came down in ones and twos; the other dorms arrive in parties, as if they had been invited, which they were." },
    { show: "marit" },
    { text: "Down the steepest dune, a paper lantern held high over her head like a torch in a play about a revolution, comes [[marit|a girl with flame-orange hair and a black jacket worn like a cape]]." },
    SAY("marit", "\"**BEHOLD!**\" To the whole beach. \"The COMMONS FIRE! You may all go on!\""),
    SAY("cas", "\"And she's down, folks, she's down,\" murmurs [[cas|a boy with a scarf and an unplugged microphone]], \"a clean descent, a little wobble on the second dune, and the lantern never once in danger. Remarkable.\""),
    WITNESS(["rowan", "cas", "nathan", "inya", "willas"], "marit_x_lantern_entrance"),
    { text: "Out of the dark at the water's edge walks [[sunny|a tall, sun-browned girl]], straight from the sea, towel round her neck, and stands so close to the fire that she steams." },
    { show: "victoria" },
    { text: "[[victoria|A girl in ruffles]] arrives on Pippa's arm, chooses a log with great care, and opens a lace parasol against the sparks. Two logs behind her, [[ophelia|an older girl with chopped blond hair]] sits down as if by coincidence, and does not once look her way." },
    LEARN("victoria_x_parasol", "ophelia_x_two_logs"),
    { show: "jessica" },
    { text: "From the Tower path, in a silk dress that has never met sand and does not intend to start, picks [[jessica|a tall girl with a swallow charm at her throat]]." },
    SAY("jessica", "\"I have come to see how the other half lives.\" She accepts the end of a log, and then a paper plate, with the same small nod. \"I shall stay for one song.\""),
    WITNESS(["rowan", "willas", "hedda", "nathan", "sunny", "marit"], "jessica_x_other_half"),
    { show: "ashton" },
    { text: "A pace behind her, [[ashton|a boy in cream linen]] walks the ring with a bucket of roses: one to Sunny, who laughs out loud; one to Victoria, who puts it through the handle of her parasol; one to Marit, who bows; one to Jessica, who holds it like a pen." },
    LEARN("ashton_1"),
    { show: "freya" },
    { text: "At the crates, [[freya|a long, ice-blonde girl]] has found the four bottles at the bottom. She does not take one. She takes the crate." },
    SAY("willas", "\"OI! That's for EVERYBODY!\""),
    SAY("freya", "\"I am everybody.\" She sits down on the crate. \"Look. I'm the most everybody here.\""),
    SAY("hedda", "\"Water, Freya. One glass for every one of those. I am COUNTING.\""),
    LEARN("freya_1", "hedda_x_minds_freya"),
    { choice: [
      { text: "Hold out a hand when Ashton comes past with the bucket.", steps: [
        SAY("ashton", "\"Vance, they're for the ladies.\" A pause, while he looks at your hand and then at your face. \"…Oh, all right.\""),
        { text: "He snaps the stem short and tucks the rose behind your ear with the air of a man finishing a painting." },
        SAY("ashton", "\"There. Best-dressed man in the Commons.\" Brightly: \"Low bar, but you've cleared it.\""),
        { flag: "bf_rose" }, AFF("ashton", 1, "Asked for a rose, and wore it")] },
      { text: "Tell Marit that was a proper entrance.", steps: [ME("\"That was a proper entrance.\""),
        SAY("marit", "\"WASN'T it?\" Then, ordinary, almost shy: \"I practiced on the dune for twenty minutes. Don't tell.\" And, at once, at full volume: \"CAS! The Wildcard says it was PROPER!\""),
        AFF("marit", 1, "Praised the entrance")] },
      { text: "Ask Jessica how the other half is looking so far.", steps: [ME("\"How's the other half looking so far?\""),
        SAY("jessica", "\"Sandy.\" She considers the fire, the singing that has not yet started, Nathan. \"And very sincere about it. I had not expected the sincerity.\""),
        AFF("jessica", 1, "Asked how she found us")] },
      { text: "Tell Freya the crate is for everybody.", steps: [ME("\"The crate's for everybody, Freya.\""),
        SAY("freya", "\"Then everybody may come and sit on it with me.\" She shifts up exactly one inch. \"There. Everybody.\""),
        { text: "Hedda puts a glass of water into your hand to pass along. You pass it along. Freya drinks it, looking at you over the rim as if you had personally invented water." }] }
    ] },
    { time: 20 }
  ]
});

// ══ Beat 4: Singen (ab 19:50) ══
scene("bf_song", {
  background: "bonfire_pit",
  steps: [
    flagAll("bf_song_done"),
    { text: "Somebody starts a song that nobody knows all the words of. By the second verse Freya is up on a log, conducting the whole cove with a bottle." },
    SAY("freya", "\"Altos! You are ALL altos! Louder, the altos!\""),
    { text: "On the next log Cas has taken up the marshmallows as a sport." },
    SAY("cas", "\"…and Yamaguchi's marshmallow is golden, folks, even, never once in the flame. That is distance. That is discipline. That is a boy who has read about this.\""),
    { text: "Rafa goes round the circle with a tray, feeding people in order of how unhappy they look. He gets to you third, which you decide not to think about. Hedda takes her corn first, before anything, and goes pink when he notices." },
    WITNESS(["rowan", "hedda", "rafa"], "hedda_x_rafa_tray"),
    { text: "Trixie goes from log to log with her hands cupped round something she is introducing to people. And at the exact edge of the firelight, where the sand goes cold, [[sammy|a boy in a long black coat]] stands with his collar up, being mysterious at nobody." },
    { show: "odalys" },
    { text: "Mama Odalys has come down with the pot. She takes the edge of a log by the smallest grill, turns skewers with her bare fingers, and sings along to every song, including the ones she does not know." },
    { choice: [
      { text: "Sing. Loudly, and in no particular key.", steps: [
        { text: "You sing. It is not good. It is, you find, completely fine: the whole cove is singing like that." },
        SAY("odalys", "\"YES! Like that! Now you are Commons!\""),
        LEARN("odalys_like_4"), AFF("odalys", 1, "Sang along")] },
      { text: "Sit beside Freya's log and hand her a glass of water between verses.", steps: [
        { text: "She takes it without stopping the song and conducts the next verse with the water instead of the bottle. Then she looks down at you." },
        SAY("freya", "\"Hedda sent you.\""),
        ME("\"No.\""),
        SAY("freya", "\"Then you're worse.\" But she drinks it all, and when she lifts the bottle again it is to point at you. \"This one! An alto!\""),
        { flag: "bf_freya_water" }, AFF("freya", 1, "Brought water and stayed"), FEEL("hedda", "rowan", 1, "Kept Freya in water"), LEARN("freya_like_7")] },
      { text: "Shout for an encore until Freya does a second song.", steps: [
        ME("\"ENCORE!\""),
        { text: "Freya bows from the log, nearly off it, and launches straight into a very long song from home about a fisherman and a goat, to enormous applause." },
        SAY("hedda", "\"Don't ENCOURAGE her!\""),
        LEARN("freya_x_sings_loud"), { flag: "bf_freya_encore" }, AFF("freya", 1, "Called for an encore"), AFF("hedda", -1, "Egged Freya on")] },
      { text: "Go over and stand with the boy at the edge of the light.", steps: [
        { text: "You go and stand beside him in the cold sand. He stays very still, then whispers out of the side of his mouth, in a perfectly ordinary voice." },
        SAY("sammy", "\"Are you being mysterious too? We could be mysterious together. It's more efficient.\""),
        { text: "You are mysterious together for one whole song. It is, honestly, quite restful." },
        AFF("sammy", 1, "Stood with me at the edge")] }
    ] },
    { time: 20 }
  ]
});

// ══ Beat 5: Feuerschein-Duelle (20:15) ══
scene("bf_duels", {
  background: "bonfire_pit",
  steps: [
    flagAll("bf_duels_done"),
    { text: "A quarter past eight. Teobalt rings a spoon on a pan, and a plank goes down across two logs close to the fire." },
    SAY("teobalt", "\"Firelight duels. No holograms, no clock, no ladder. Winner stays. Losers carry wood.\""),
    { show: "inya" },
    { text: "[[inya|A small, dark-haired girl in a red jacket]] has the near end of the plank before anybody else has moved, her deck already cut." },
    SAY("inya", "\"Winner stays. I'm winner.\" A quick look up. \"Everybody's honest by firelight. You have to read the cards.\""),
    { text: "On an upturned crate nearby sits [[tomi|a boy with a pencil behind his ear and a ledger on his knee]], taking bets in skewers, coins and, in one case, a sock." },
    SAY("tomi", "\"Small bets, Wildcard. Nobody loses more than they brought. Nathan has brought one sock and is in for it.\""),
    LEARN("tomi_5"),
    { text: "Willas drops a second plank across two drinks crates with a bang." },
    SAY("willas", "\"Plank two! For people who'd like to lose to somebody their own size!\""),
    { text: "No holograms, no screen, no judge: only cards tilted to the firelight, close enough for the people behind you to breathe on them. Your first games with a crowd near enough to touch." },
    { choice: [
      { text: "Sit down at plank two opposite Nathan.", hint: "Duel", steps: [
        SAY("nathan", "\"RE-REMATCH-MATCH!\" He has lost twice already tonight, on the big plank, and has decided this means he is due. \"Tomi! Put me down! On ME!\""),
        SAY("tomi", "\"Whisper's at three to one, Wildcard's at evens. If you take him, the pot pays you ten. If he takes you, he gets your skewer.\""),
        SAY("nathan", "\"I don't WANT his skewer. I want GLORY.\""),
        { duel: "bf_nathan", arena: "lagerfeuer", opponent: "nathan", opponentName: "Nathan Whisper", mustWin: false,
          onWin: [
            { text: "Nathan announces his hand twice before he plays it, and you win in the end on a card he told you about three turns early." },
            SAY("nathan", "\"I TOLD you about that one! Why did I tell you about that one?\""),
            { coins: 10, text: "Tomi counts ten Smug Coins out of the pot into your hand without looking at them." },
            SAY("tomi", "\"Clean. The pot thanks you. Nathan does not.\""),
            NOTE("nathan", "Lost to you on plank two at the Bonfire Mixer, his third loss of the night, and blamed himself for announcing his hand."),
            LEARN("rowan_x_firelight_duel")],
          onLose: [
            { text: "He plays every War Counselor the turn he draws it and tells you all about it, and somehow, in the middle of all that telling, he wins." },
            SAY("nathan", "\"I WON! Did everybody see? Tomi, did the BOOK see?\""),
            SAY("tomi", "\"The book saw.\" He writes it down. \"Wildcard, your skewer.\""),
            { text: "You hand Nathan your skewer. He gives it straight back, because he is Nathan, and then eats half of it, because he is also Nathan." },
            NOTE("nathan", "Beat you on plank two at the Bonfire Mixer, and gave your skewer straight back."),
            LEARN("rowan_x_firelight_duel")] },
        { flag: "bf_duel_nathan" }, TELL("nathan", "rowan_x_firelight_duel"), { time: 25 }] },
      { text: "Take plank two against the girl still steaming from the sea.", hint: "Duel", steps: [
        SAY("sunny", "\"Me? Ha! Go on, then!\" She sits astride the plank as if it were a lifeguard's chair. \"Loser does twenty push-ups in the sea. And ten coins a side, if you like a proper game.\""),
        { choice: [
          { text: "\"Ten a side.\"", when: (s) => (s.coins || 0) >= 10, steps: [ME("\"Ten a side.\""), { set: { bf_sunny_bet: 1 } },
            SAY("sunny", "\"THAT'S the spirit!\"")] },
          { text: "\"Just the push-ups.\"", steps: [ME("\"Just the push-ups.\""), { set: { bf_sunny_bet: 0 } },
            SAY("sunny", "\"Coward. I like you anyway.\" She looks at Tomi. \"Put eight in the pot for the winner. I'll owe you.\""),
            SAY("tomi", "\"Everybody owes me. I'll allow it.\"")] }
        ] },
        { duel: "bf_sunny", arena: "lagerfeuer", opponent: "sunny", opponentName: "Sunny Aldane", mustWin: false,
          onWin: [
            { text: "Her creatures shove everything on the board out of position, yours and hers, and in the chaos one of yours gets through." },
            SAY("sunny", "\"HA! Good! Brilliant!\" She is already pulling off her boots. \"Count for me, somebody!\""),
            { text: "She does her twenty push-ups in the shallows, in the dark, while half the fire counts out loud." },
            { when: (s) => s.vars.bf_sunny_bet === 1, coins: 10, text: "Then she comes back dripping and counts ten Smug Coins into your hand, wet." },
            { when: (s) => s.vars.bf_sunny_bet !== 1, coins: 8, text: "Tomi pays you the eight from the pot, and writes 'Aldane' under OWES." },
            NOTE("sunny", "Lost to you on plank two at the Bonfire Mixer and did twenty push-ups in the sea for it, cheerfully."),
            AFF("sunny", 1, "A good game by the fire")],
          onLose: [
            { text: "Her board is chaos, and it is her chaos: every time you set something up, it is somewhere else." },
            SAY("sunny", "\"Twenty! In the sea! Off you go!\""),
            { text: "You do twenty push-ups in the cold shallows in your clothes, with Sunny counting and half the fire helping. It is the most applause you have had all week." },
            { when: (s) => s.vars.bf_sunny_bet === 1, coins: -10, text: "You pay Sunny ten Smug Coins. She makes them disappear into the towel." },
            NOTE("sunny", "Beat you on plank two at the Bonfire Mixer and counted your push-ups in the sea."),
            AFF("sunny", 1, "Did the push-ups without arguing")] },
        { run: (s) => { delete s.vars.bf_sunny_bet; } },
        { flag: "bf_duel_sunny" }, LEARN("rowan_x_firelight_duel"), TELL("sunny", "rowan_x_firelight_duel"), { time: 25 }] },
      { text: "Put ten Smug Coins on Inya to hold the plank until the shell.", when: (s) => (s.coins || 0) >= 10, steps: [
        SAY("tomi", "\"Inya to hold till nine?\" He writes it down. \"Brave. Ten says she does.\""),
        { coins: -10, text: "You give Tomi ten Smug Coins. He makes a small mark in the ledger, under a column with no heading." },
        { text: "Inya wins. Then she wins again. Ed, Maisie, a third-year from Rare Hall, Nathan, Nathan again: six games, each faster than the one before. You start to feel very clever." },
        { text: "Then Inya looks up at the dark beyond the fire and says, loud enough for the whole cove: \"Anybody else? Or is everybody scared of rabbits?\"" },
        { show: "gideon" },
        { text: "[[gideon|a pale boy in white gloves]] steps out of the dark at the edge of the light, sits down at the far end of the plank without taking his gloves off, and cuts." },
        { text: "He takes Inya's gold, then her board, then the game, without hurrying once, while half the cove watches its money go." },
        SAY("gideon", "\"I do not come to the cove of my own accord.\" He stands and brushes sand from one knee. \"You asked. I was just leaving.\""),
        SAY("inya", "\"Then LEAVE.\" Through her teeth. He doesn't; he goes back to the edge of the light and stands there."),
        SAY("tomi", "\"Nobody had a line on the gloves. Nobody.\" He makes a mark in the ledger and looks over at you. \"Your ten's in the pot, Wildcard. Never bet against the dark.\""),
        SAY("inya", "\"…Thanks for backing me, though.\" Grudging, and quick. \"Next time back me against HIM.\""),
        WITNESS(ALL, "inya_x_plank_winner", "gideon_x_beat_inya_plank"),
        { flag: "bf_bet_inya" }, AFF("inya", 1, "Backed me on the plank"), AFF("tomi", 1, "Good business"), { time: 30 }] },
      { text: "Just watch the big plank.", steps: [
        { text: "Inya wins. Then she wins again: Ed, Maisie, a third-year from Rare Hall, Nathan, and Nathan once more, six games, each one faster. Her bunnies come wide and cheap, and every removal spell her opponents spend looks wasted the moment it lands." },
        DECK("inya"),
        { text: "Then Inya calls into the dark beyond the fire whether anybody else dares, and [[gideon|a pale boy in white gloves]] steps out of it, sits down at the far end of the plank with his gloves on, and ends her run in eleven turns." },
        { show: "gideon" },
        SAY("gideon", "\"You asked.\" He stands. \"I was just leaving.\" He goes back to the edge of the light, and does not leave."),
        SAY("inya", "\"RUDE.\" She writes something in the back of a notebook. One line."),
        WITNESS(ALL, "inya_x_plank_winner", "gideon_x_beat_inya_plank"),
        { time: 30 }] }
    ] },
    { when: (s) => !!s.flags.bf_duel_nathan || !!s.flags.bf_duel_sunny, text: "Across the fire, the big plank goes on without you: Inya has won six in a row by the time you look up." },
    { when: (s) => !!s.flags.bf_duel_nathan || !!s.flags.bf_duel_sunny, text: "Then [[gideon|a pale boy in white gloves]] steps out of the dark, sits down at the far end with his gloves on, ends her run, and goes back to the edge of the light, saying he was just leaving." },
    { when: (s) => !!s.flags.bf_duel_nathan || !!s.flags.bf_duel_sunny, ...WITNESS(ALL, "inya_x_plank_winner", "gideon_x_beat_inya_plank") },
    { when: (s) => !!(s.duels || {}).bf_nathan || !!(s.duels || {}).bf_sunny, ...WITNESS(["nathan", "sunny", "tomi", "willas", "cas", "inya", "marit"], "rowan_x_firelight_duel") }
  ]
});

// ══ Beat 6: Die Muschel (21:00) ══
scene("bf_shell", {
  background: "bonfire_pit",
  steps: [
    flagAll("bf_shell_done"),
    { show: "odalys" },
    { text: "Nine o'clock. Mama Odalys stands at the head of the fire with a big shell in both hands, pink inside like the lip of a cup, and the whole cove goes quiet without being asked." },
    SAY("odalys", "\"The shell. Whoever holds it tells one true thing, and nobody interrupts. Nobody. Not if it is long, not if it is sad, not if it is about a goat. When you are finished, you pass it on.\""),
    { when: F("talk_eberhart_nine"), show: "eberhart" },
    { when: F("talk_eberhart_nine"), text: "At the very edge of the light, at nine exactly, [[eberhart|a thickset boy with a scar]] arrives and stands at something like parade rest. He checks his watch once, and does not sing." },
    { text: "The shell goes to Baylee first, because he is nearest. He looks at it for a long time." },
    SAY("baylee", "\"Calf.\" A pause. \"Came out backwards. Snowstorm. Dad and me turned her round.\" A very long pause. \"She's fine. Big now.\""),
    { text: "That is the whole story. Beside him, Nathan is crying like a faucet." },
    WITNESS(ALL, "baylee_x_shell_story"),
    { text: "Then [[mikoto|a thin boy in round glasses]], very fast: a small true thing about the ferry, a giggle, an apology for the giggle. Then the shell reaches Nathan, and Nathan stands up." },
    SAY("nathan", "\"Okay. Okay okay okay. So there are four of us, and one canoe, and a lake —\""),
    { text: "Nathan's story has four brothers in it, one canoe, a lake, a dog that may not have been a dog, and, from about the twentieth minute, a goat. Nobody interrupts. Beside you Cas holds his own jaw shut with one hand." },
    WITNESS(ALL, "cas_x_bonfire_quiet"),
    { when: F("talk_eberhart_nine"), text: "At eleven minutes past nine Eberhart checks his watch again, gives the fire a short bow, and goes back up the path. He had said ten minutes. He has stayed eleven." },
    { when: F("talk_eberhart_nine"), ...WITNESS(["rowan", "odalys", "mikoto"], "eberhart_x_eleven_minutes") },
    { choice: [
      { text: "Stay and hear the whole thing.", steps: [
        { text: "You stay. The canoe goes into the lake; the goat goes into the canoe; at one point the goat is steering. The fire burns down a little and is fed. The stars come out over the headland, one by one, as if they too had been told not to interrupt." },
        { time: 38 },
        AFF("nathan", 1, "Heard my whole shell story"), { flag: "bf_nathan_heard" },
        { scene: "bf_ghost" }] },
      { text: "Heckle him: \"Get to the GOAT, Nathan!\"", steps: [
        ME("\"Get to the GOAT, Nathan!\""),
        { text: "Half the fire laughs. Nathan beams and gets to the goat, and then, because of the laughing, away from the goat again, for some time." },
        SAY("odalys", "\"Nobody. Interrupts.\" Not loud, which is worse."),
        AFF("odalys", -1, "Interrupted the shell"), AFF("nathan", -1, "Heckled my shell story"),
        { time: 38 },
        { scene: "bf_ghost" }] },
      { text: "Slip off to the grill while he talks.", steps: [
        { text: "You ease off your log and go round the back of the circle to the big grill, where Willas is turning sausages with the concentration of a man defusing something." },
        SAY("willas", "\"Sausage?\" He hands you one before you answer. \"Mama gave me the grill. Nobody else gets the grill. Burned my thumb already.\" He shows you. He is very proud of it."),
        WITNESS(["rowan"], "willas_x_bonfire_grill"),
        { text: "From the fire, faintly, the word 'goat'." },
        { time: 20 }] }
    ] }
  ]
});

// ══ Beat 7: Fionas Geistergeschichte (21:40) ══
scene("bf_ghost", {
  background: "bonfire_pit",
  steps: [
    flagAll("bf_ghost_done"),
    { when: F("bf_nathan_heard"), text: "At twenty to ten Fiona stands up, and Mama, who has been waiting for exactly this, takes the shell out of Nathan's hands, mid-goat, as gently as a full cup." },
    { when: NF("bf_nathan_heard"), text: "Twenty to ten. At the head of the fire Mama is taking the shell out of Nathan's hands, mid-goat, as gently as a full cup, because somebody else has stood up." },
    WITNESS(ALL, "nathan_x_shell_story"),
    { show: "fiona" },
    { text: "[[fiona|The girl in black lace]] stands with the fire behind her, so that her face is all shadow and her voice comes out of it, low and slow, a candle on every syllable." },
    SAY("fiona", "\"This is a story from home. It has a bell in it, and a door, and an ending. Every clue is in the first part.\" A pause. \"Listen to the first part.\""),
    { text: "It is about a house at the end of a sea road, and a bell in it that rings by itself once a year, on the night the boats come home one short. One year somebody goes to the door to see who rang it." },
    { text: "Three boys forget to breathe: Sammy, sitting as close to her as he dares; Tobias, on his rock with his back to the dune; and, at the very edge of the light, [[gideon|a pale boy in white gloves]] who has been just about to leave ever since he got up from the plank." },
    { show: "gideon" },
    { choice: [
      { text: "Keep your eyes on Fiona.", steps: [
        { text: "You watch her. She never hurries. When the door in the story opens, the whole cove leans in, and the fire, as if on cue, settles with a crack." }] },
      { text: "Watch the boy at the edge of the light instead.", steps: [
        { text: "He is not looking at Fiona. He is looking very hard at the fire, the way people look at something so as not to look at something else. When the door in the story opens, his gloved hands close." },
        { text: "Then his eyes find yours across the dark, and he is, at once and with great dignity, leaving. He was always leaving." },
        LEARN("gideon_x_edge_of_light"), { flag: "bf_watched_gideon" }, FEEL("gideon", "rowan", -1, "Saw me at the cove")] },
      { text: "Lean over and whisper the ending to Sammy before she gets there.", steps: [
        { text: "You lean over. You have the first half of a guess out before Sammy turns, horrified, and puts his hands over his ears." },
        SAY("fiona", "\"Mr. Vance.\" She has not looked at you; she does not need to. \"Endings are a family matter.\""),
        { flag: "bf_spoiled" }, AFF("fiona", -2, "Tried to spoil my ending"), AFF("sammy", -1, "Nearly spoiled the ending")] }
    ] },
    { text: "At the worst moment, at exactly the worst moment, Trixie shrieks. Everybody jumps. Sammy falls off his log." },
    SAY("fiona", "\"…Thank you, Miss Hollis. Perfectly timed.\" And she finishes it: a fair ending, every clue in the first part, just as she promised. Nobody can quite remember afterward why it was so frightening."),
    WITNESS(ALL, "fiona_x_ghost_story", "trixie_x_shrieked"),
    { when: NF("bf_watched_gideon"), text: "When people look round at the edge of the light, the boy in white gloves has gone." },
    { time: 15 },
    { scene: "bf_round" }
  ]
});

// ══ Beat 8: Die Muschel geht noch einmal herum (21:55), Rowan ist dran ══
scene("bf_round", {
  background: "bonfire_pit",
  steps: [
    flagAll("bf_round_done"),
    { text: "After the ghost, the shell goes round again, faster now, from hand to hand in the dark." },
    SAY("livvie", "\"My brother Danny's nine. He prices his drawings at a credit each.\" [[livvie|The girl with the paper plate]] keeps her eyes on the sand. \"He sold out our whole street.\""),
    { text: "Everybody laughs. She lets them. It is true, though." },
    WITNESS(ALL, "livvie_x_shell_story", "livvie_6"),
    { text: "[[rana|The girl on the far log]] takes the shell, holds it for one second, and passes it on without a word. Nobody says anything. That, apparently, is how she likes it." },
    WITNESS(ALL, "rana_x_passed_shell"),
    SAY("jessica", "\"I like being asked.\" Nearly a minute of holding it before she says it; she had, you can see, prepared for somebody to laugh. Nobody does."),
    WITNESS(ALL, "jessica_x_held_shell"),
    SAY("ashton", "\"I've never once been the one who was left.\" A dazzling smile, and the whole fire laughs, because it sounds like a joke."),
    WITNESS(ALL, "ashton_x_shell_truth"),
    { choice: [
      { text: "Don't laugh.", steps: [
        { text: "You don't. Across the fire Ashton's eyes catch yours for half a second, and the smile goes, very briefly, somewhere else." },
        AFF("ashton", 1, "Didn't laugh at the shell")] },
      { text: "Laugh with everybody.", steps: [
        { text: "You laugh. Ashton bows, as if he had meant it." }] }
    ] },
    { text: "Freddie tells the octopus story again, dripping, and the fire makes everybody kind about it. Trixie tells everybody about Florence. Then the shell comes to you." },
    SAY("odalys", "\"Rowan. Mijo.\" She nods at it. \"Your turn.\""),
    { choice: [
      { text: "Tell them about the light in the laundromat.", steps: [
        ME("\"My aunt Dee runs a laundromat. We live over it.\" The shell is heavier than it looks. \"When I'm out, she leaves the light on downstairs. All night, every night, until I'm home. Costs her a fortune.\""),
        ME("\"It's on now, probably.\""),
        { text: "Nobody says anything, which is the rule, and which is also, it turns out, the right answer. Across the fire Fiona has gone very still. Mama Odalys looks at you for a long moment over the top of the pot." },
        SAY("odalys", "\"Good. Now we know who to write to.\""),
        WITNESS(ALL, "rowan_x_laundromat_light", "rowan_x_aunt_dee"),
        { flag: "bf_shell_light" }, AFF("odalys", 2, "Told the shell about his aunt's light"), FEEL("fiona", "rowan", 1, "The light left on for him")] },
      { text: "Tell them you learned the game on a cracked phone.", steps: [
        ME("\"I learned this game on a phone with a cracked screen, between folding shifts at my aunt's laundromat. Top ten online.\" A pause. \"And until this week I'd never once played on a real table in front of people.\""),
        ME("\"Tonight's the first time anybody's been close enough to breathe on my cards.\""),
        { text: "Somebody laughs, kindly. Inya looks at you as if writing a line in the back of a notebook. On the far log, Rana does not look at you at all, but she stops turning her own deck over in her hands." },
        WITNESS(ALL, "rowan_2", "rowan_3"),
        { flag: "bf_shell_phone" }, FEEL("rana", "rowan", 1, "Said it out loud"), AFF("inya", 1, "Told the truth about his start")] },
      { text: "Pass it on, the way Rana did.", steps: [
        { text: "You hold it a second, the way she did, and pass it on. On the far log Rana's eyes come up, once, and go down again." },
        SAY("odalys", "\"Also an answer.\""),
        { flag: "bf_shell_pass" }, AFF("rana", 1, "Passed the shell, like me")] },
      { text: "Tell them a tall story, and swear it's true.", steps: [
        ME("\"True story: a dryer at my aunt's laundromat once ate a man's wedding suit. Whole. And gave it back on the morning of the wedding, pressed.\""),
        SAY("hedda", "\"That is NOT TRUE.\" From across the fire, instantly, at full megaphone strength without the megaphone."),
        { text: "Mama Odalys holds out her hand. You put the shell in it." },
        SAY("odalys", "\"The shell is for true things, mijo. Lies you can tell at the card table, where they are part of the game.\""),
        WITNESS(ALL, "rowan_x_shell_lie"),
        { flag: "bf_shell_lie" }, AFF("odalys", -2, "Lied to the shell"), AFF("hedda", -1, "Lied to the shell"), LEARN("odalys_dislike_4")] },
      { text: "Tell them about Nathan's socks instead.", steps: [
        ME("\"True thing: Nathan lost four socks on the ferry. Four. On a boat. We have no idea where they went.\""),
        { text: "The fire laughs, a big easy laugh. Nathan laughs too, after a second, a little too loud, and goes red to the ears." },
        SAY("baylee", "\"Not yours to tell.\" Quietly, to the fire."),
        WITNESS(ALL, "nathan_x_loses_socks"),
        { flag: "bf_shell_nathan" }, AFF("nathan", -1, "Told everyone about my socks"), AFF("baylee", -1, "Told Nathan's thing instead of his own")] }
    ] },
    WITNESS(ALL, "rowan_x_shell_story"),
    { time: 15 },
    // Truth-or-Dare-Abend (Tag 5): Mama beendet den Mixer, das Feuer gehört Fiona; tod_night beginnt (mit dem Übergang unten)
    { when: TODGO, flag: "bf_embers_done" },
    { when: TODGO, text: "Just after ten Mama Odalys stands and claps her hands once." },
    { when: TODGO, say: "odalys", text: "\"Tower, Rare Hall: bed, or the path at least, in threes. Commons: dishes, then bed. Miss Blackwood has asked me for the fire after ten. She asked properly. In writing. With a seal.\"" },
    { when: TODGO, text: "The mixer comes apart into lanterns going up the path. A handful of people with black-edged envelopes in their pockets look at one another, and do not go anywhere." },
    { when: TODGO, ...WITNESS(["rowan", "odalys", "fiona"], "rowan_x_shell_story") },
    { when: TODGO, scene: "tod_night_hook" },
    { when: (s) => !s.flags.bf_embers_done, scene: "bf_embers" }
  ]
});

// ══ Beat 9: Glut (gegen 22:10) ══
scene("bf_embers", {
  background: "bonfire_pit",
  steps: [
    flagAll("bf_embers_done"),
    { text: "By ten past ten the fire has fallen in on itself. Nobody puts more wood on. The embers are the good part now, low and orange and loud with other people's quiet." },
    { text: "The Tower goes up the path in threes, because somebody up there has a rule about it. Rare Hall goes in one loud knot. Freya is lying on her back in the sand with the bottle on her chest, conducting the stars." },
    { choice: [
      { text: "Help Hedda and Trixie get Freya home.", steps: [
        { text: "It takes three of you: Hedda at one elbow, counting the glasses out loud, Trixie at the other, and you at the back, steering. Freya sings the whole way up the row, the fisherman and the goat, all the verses." },
        { goto: "commons_beach", travel: 3 },
        { text: "At the steps of bungalow two she stops, turns, and looks at you as if you were several people, all of them nice." },
        SAY("freya", "\"You didn't try anything.\" She sounds astonished. \"That's a good sign in a person. I'll find out who you are and buy you a drink.\""),
        { text: "Trixie puts a glass of water by her bunk and a note beside it with a bee drawn on it. Hedda stands in the doorway with her arms folded until the snoring starts." },
        WITNESS(["rowan", "hedda", "trixie"], "rowan_x_walked_freya", "trixie_x_water_for_freya"),
        LEARN("freya_x_bonfire_singing", "freya_3"),
        { flag: "bf_walked_freya" }, FEEL("hedda", "rowan", 1, "Helped get Freya home"), AFF("trixie", 1, "Helped with Freya"),
        NOTE("freya", "Conducted the singing at the Bonfire Mixer with a bottle. You helped get her home; she didn't know who you were."),
        { time: 15 }] },
      { text: "Help Tobias rake the ash over the embers.", steps: [
        { text: "[[tobias|The boy from the rock]] is raking ash over the edge of the fire with the side of his boot, slowly and thoroughly, though nobody asked him to. You find a stick and do the other side." },
        SAY("tobias", "\"Ta.\" A long pause. \"Proper ending, that story.\""),
        SAY("odalys", "\"Good.\" Mama, passing with the empty pot. \"Somebody raised the both of you.\""),
        AFF("tobias", 1, "Raked the ash with me"), AFF("odalys", 1, "Helped put the fire to bed"), { time: 15 }] },
      { text: "Sit with the boy under the blanket and watch the last of it.", steps: [
        { text: "[[dmitri|A boy wrapped in a blanket, with a thermos]], shifts up to make room. He is the only person on the beach who looks more awake now than at seven." },
        SAY("dmitri", "\"The fire went down at fourteen minutes past ten.\" A sip of tea. \"Everybody will get home. That is the only part that matters.\""),
        { text: "You stay until the Tower lanterns have gone over the top of the path, one, two, three. He says one dry thing every four minutes, and every one of them lands." },
        AFF("dmitri", 1, "Sat with me at the embers"), { time: 20 }] },
      { text: "Go back to bungalow 7.", steps: [
        { goto: "commons_room", travel: 4 },
        { text: "Your clothes smell of smoke. Somewhere down the beach, two people are still singing, badly, in different songs." },
        { time: 5 }] }
    ] }
  ]
});

// ══ Wer fernbleibt: das Singen durch die Bretterwand ══
scene("bf_wall", {
  steps: [
    { flag: "bf_wall_heard" },
    { when: (s) => s.location === "commons_room", text: "Through the plank wall of bungalow 7 comes the sound of the whole row singing down at the cove: a song nobody knows all the words to, and somebody conducting it, badly, very loudly, out of time." },
    { when: (s) => s.location !== "commons_room", text: "From the far end of the cove comes the sound of the whole row singing: a song nobody knows all the words to, and an orange glow on the water, and somebody conducting, badly, very loudly, out of time." },
    { choice: [
      { text: "Go down after all.", steps: [
        { goto: "bonfire_pit", travel: 4 },
        { text: "The heat reaches you before the light does. Nobody asks where you've been. Somebody moves up on a log." },
        { flag: "bf_attended" }] },
      { text: "Stay where you are.", steps: [
        { text: "You stay. The singing goes on for a long time, and when it stops it is somehow louder." },
        { flag: "bf_stayed_away" }, { time: 10 }] }
    ] }
  ]
});

// ══ Am Feuer sitzen (Stelle auf der Karte) ══
scene("bf_sit", {
  background: "bonfire_pit",
  steps: [
    { run: (s) => { s.flags.bf_attended = true; } },
    { when: (s) => s.minutes < HM(18, 45), text: "You find a place on a log nobody has claimed yet. Around you the wood goes up, the grills come out, and Willas shouts at somebody for dropping one." },
    { when: (s) => s.minutes >= HM(18, 45) && s.minutes < HM(20, 15), text: "You sit on a log with the heat on your face. Somebody is singing; somebody is burning a marshmallow on purpose; Rafa's tray comes round again." },
    { when: (s) => s.minutes >= HM(20, 15) && s.minutes < HM(21, 0), text: "You sit and watch the planks. Every time a game ends, the people behind the players groan or cheer as if they had money on it, which most of them have." },
    { when: (s) => s.minutes >= HM(21, 0) && s.minutes < HM(22, 10), text: "You sit with the others and listen. The shell goes from hand to hand, and nobody interrupts." },
    { when: (s) => s.minutes >= HM(22, 10), text: "You sit by the embers. The talking has gone low and private. The sea is louder now than the fire." },
    { time: 15 }
  ]
});

// ── Ereignisse (nur an der Bonfire Pit; die Reihenfolge ist die der Bibel) ──
W.events.push(
  { id: "bf_wood", scene: "bf_wood", day: 5, at: "bonfire_pit", from: "18:00", to: "18:45", when: due("bf_wood_done") },
  { id: "bf_light", scene: "bf_light", day: 5, at: "bonfire_pit", from: "18:45", to: "19:20", when: due("bf_light_done") },
  { id: "bf_crowd", scene: "bf_crowd", day: 5, at: "bonfire_pit", from: "19:20", to: "20:15", when: due("bf_crowd_done") },
  { id: "bf_song", scene: "bf_song", day: 5, at: "bonfire_pit", from: "19:50", to: "20:15", when: AND(due("bf_song_done"), F("bf_crowd_done")) },
  { id: "bf_duels", scene: "bf_duels", day: 5, at: "bonfire_pit", from: "20:15", to: "21:00", when: due("bf_duels_done") },
  { id: "bf_shell", scene: "bf_shell", day: 5, at: "bonfire_pit", from: "21:00", to: "21:40", when: due("bf_shell_done") },
  { id: "bf_ghost", scene: "bf_ghost", day: 5, at: "bonfire_pit", from: "21:40", to: "21:55", when: due("bf_ghost_done") },
  { id: "bf_round", scene: "bf_round", day: 5, at: "bonfire_pit", from: "21:55", to: "22:10", when: due("bf_round_done") },
  { id: "bf_embers", scene: "bf_embers", day: 5, at: "bonfire_pit", from: "22:10", to: "22:45", when: AND(due("bf_embers_done"), (s) => !TODGO(s)) },
  { id: "bf_wall", scene: "bf_wall", day: 5, from: "19:40", to: "22:10",
    when: (s) => !s.flags.bf_attended && !s.flags.bf_wall_heard && ["commons_room", "commons_beach", "commons_kitchen", "commons_laundry", "commons_shore"].indexOf(s.location) >= 0 }
);

// ── Figuren für die Beats, die die Gesprächsdateien nicht schon setzen (ab 19:00 stehen dort alle; Odalys dort 19:30–21:30) ──
const ALIAS = (id) => (typeof DATA !== "undefined" && DATA.alias && DATA.alias[id]) || AL[id] || "Somebody";
function put(id, spot, sc, open) {
  const objs = (L.bonfire_pit.objects = L.bonfire_pit.objects || []), name = (W.cast[id] && W.cast[id].name) || id, key = "bf_" + id + "@bonfire_pit#" + objs.length;
  objs.push({ id: key, sprite: id, scene: sc, spot: ["commons", spot[0], spot[1]], free: true, label: ALIAS(id), when: (s) => !!open(s) && !(s.flags || {})["met_" + id] });
  objs.push({ id: key + "_m", sprite: id, scene: sc, spot: ["commons", spot[0], spot[1]], free: true, label: name, when: (s) => !!open(s) && !!(s.flags || {})["met_" + id] });
}
const WIN = (a, b, extra) => (s) => s.day === 5 && s.minutes >= a && s.minutes < b && (!extra || extra(s));
scene("bf_fig_willas", { steps: [
  { when: NF("met_willas"), say: "willas", alias: AL.willas, text: "\"Willas. Fourth year. Mind the crates.\" A beat. \"Sorry. You're fine. Mind them anyway.\"" },
  MET("willas", "Willas Tann"),
  { say: "willas", text: "\"Four crates, two sacks, one grill and a Commons that thinks wood grows on the beach.\" He looks at the beach. \"…It does, actually. That's not the point.\"" },
  LEARN("willas_like_5"), { time: 2 }] });
scene("bf_fig_baylee", { steps: [
  { say: "baylee", text: "\"Wood.\" He sets down a log the size of a small boat. \"More coming.\"" }, { time: 2 }] });
scene("bf_fig_nathan", { steps: [
  { say: "nathan", text: "\"I've carried THREE logs! Mama said one! I'm in credit! Do you think she does credit?\"" }, { time: 2 }] });
scene("bf_fig_rafa", { steps: [
  { when: NF("met_rafa"), say: "rafa", alias: AL.rafa, text: "\"Rafa. Rare Hall, but don't tell Mama, she thinks I'm hers.\" He does not look up from the skewers." },
  MET("rafa", "Rafa"),
  { say: "rafa", text: "\"Plantain, corn, fish from this morning's boats. Not yet. When the fire's right. Fire doesn't hurry.\"" }, { time: 2 }] });
scene("bf_fig_teobalt", { steps: [
  { when: NF("met_teobalt"), say: "teobalt", alias: AL.teobalt, text: "\"Teobalt Fullington, Rare Hall. You're on the rota. Everybody is on the rota. That's what a rota is.\"" },
  MET("teobalt", "Teobalt Fullington"),
  { say: "teobalt", text: "\"Wood at six, fire at a quarter to seven, firelight duels at a quarter past eight, the shell at nine, embers about ten.\" He taps the sheet. \"I didn't write the program. I only put it on paper, so it would happen.\"" },
  { time: 2 }] });
scene("bf_fig_odalys", { steps: [
  { say: "odalys", text: (s) => s.minutes < HM(22, 10) ? "\"Sit. Eat. Listen. In that order.\"" : "\"Embers. The best part. Go to bed before it is the worst part, mijo.\"" }, { time: 2 }] });
scene("bf_fig_eberhart", { steps: [
  { say: "eberhart", alias: AL.eberhart, text: "\"Ten minutes, I said.\" He checks his watch. \"It is very bad singing. I am enjoying it.\"" }, { time: 2 }] });
scene("bf_fig_gideon", { steps: [
  { when: NF("met_gideon"), say: "gideon", alias: AL.gideon, text: "\"I'm leaving.\" He does not move. \"I was just leaving.\"" },
  { when: MT("gideon"), say: "gideon", text: "\"Mr. Vance. I was passing. I am leaving.\" He does not move. \"I was just leaving.\"" }, { time: 1 }] });
if (L.bonfire_pit) {
  put("willas", [49, 34], "bf_fig_willas", WIN(HM(18), HM(19)));
  put("baylee", [49, 35], "bf_fig_baylee", WIN(HM(18), HM(19)));
  put("nathan", [48, 33], "bf_fig_nathan", WIN(HM(18), HM(19)));
  put("rafa", [37, 33], "bf_fig_rafa", WIN(HM(18), HM(19)));
  put("teobalt", [44, 33], "bf_fig_teobalt", WIN(HM(18), HM(19)));
  put("odalys", [50, 32], "bf_fig_odalys", WIN(HM(21, 30), HM(22, 30), (s) => !TODGO(s)));
  put("eberhart", [57, 31], "bf_fig_eberhart", WIN(HM(21), HM(21, 11), F("talk_eberhart_nine")));
  put("gideon", [55, 32], "bf_fig_gideon", WIN(HM(20, 45), HM(21, 55)));   // nach der Planke am Rand des Lichts, bis die Geistergeschichte vorbei ist
}

// ── Stelle „Sit by the fire“ an der Bonfire Pit (Tag 5, 18:00–23:00) und spätes Einhängen in Truth or Dare ──
let todPatched = false;
const patchTodFigure = () => {   // Fionas Figur tod2 (90-people.js, läuft nach dieser Datei): an Tag 5 erst nach dem Mixer
  if (todPatched || !L.bonfire_pit) return; todPatched = true;
  for (const o of L.bonfire_pit.objects || []) if (o.scene === "tod_night_hook" && typeof o.when === "function" && !o._bf) {
    const w = o.when; o._bf = true; o.when = (s) => !!w(s) && !(s.day === 5 && s.minutes < TOD5_FROM);
  }
};
if (typeof window !== "undefined") {
  window.ppSpotProviders = window.ppSpotProviders || [];
  window.ppSpotProviders.push(() => {
    patchTodFigure();
    const st = (typeof S !== "undefined") ? S : null;
    if (!st || st.day !== 5 || st.minutes < HM(18) || st.minutes >= HM(23)) return [];
    return [{ id: "bonfire_pit:bf_sit", label: "Sit by the fire", map: "commons", tx: 46, ty: 35, lid: "bonfire_pit", action: { id: "bf_sit", scene: "bf_sit" } }];
  });
}
// Ereignis pp_tod_night (45-days.js): an Tag 5 erst ab 22:10, wenn der Mixer zu Ende ist
for (const ev of W.events) if (ev && ev.id === "pp_tod_night" && !ev._bf) {
  const w = ev.when; ev._bf = true; ev.when = (s) => (typeof w === "function" ? !!w(s) : true) && !(s.day === 5 && s.minutes < TOD5_FROM);
}
// tod_night (42-truth-or-dare.js) an Tag 5: Übergang vom Mixer statt „A quarter to ten“; Branden ist seit halb neun im Tower
(function () {
  const sc = STORY.scenes && STORY.scenes.tod_night; if (!sc || !Array.isArray(sc.steps) || sc._bf) return; sc._bf = true;
  const st = sc.steps, at = (pre) => st.findIndex(x => x && typeof x.text === "string" && x.text.indexOf(pre) === 0);
  const NOT5 = (x) => { if (!x || x._bf5) return; const w = x.when; x._bf5 = true; x.when = (s) => (w == null ? true : (typeof w === "function" ? !!w(s) : cmpCondSafe(s, w))) && s.day !== 5; };
  const cmpCondSafe = (s, w) => (typeof cmpCond === "function" ? cmpCond(s, w) : true);
  const i = at("A quarter to ten.");
  if (i > 0) {
    // Baylee und Branden auf der Reihe (show, Erzähltext, Brandens Zeilen) gelten an Tag 5 nicht
    let j = i; while (j < st.length && !(st[j] && st[j].goto === "bonfire_pit")) j++;
    const branden = [];
    for (let k = i - 1; k < j; k++) { const x = st[k]; if (!x) continue;
      if (!(x._h && x._h[0] === "note")) branden.push(x); }   // alles außer den Notizen (Baylee hat ihn ja hinaufgebracht)
    branden.forEach(NOT5);
    const D5x = (s) => s.day === 5;
    st.splice(i, 0,
      { when: D5x, show: "baylee" },
      { when: D5x, text: "Just after ten. The mixer has broken up round you: the Tower lanterns have gone up the path in threes, Rare Hall in one loud knot, and the whole row smells of woodsmoke." },
      { when: D5x, text: "You have been up to bungalow 7 for a jumper; as you come off the porch again, Baylee is coming down the Tower path on his own, hands in his pockets." },
      { when: D5x, say: "baylee", text: "\"Walked the kid up at half eight. Thandi had the book.\" A pause. \"Won four off me first. Says I'm slow.\"" },
      { when: D5x, say: "baylee", text: "\"Have a good one.\" He goes up the steps of bungalow 7, and the door bangs, gently, the way only Baylee can bang a door." }
    );
  }
  const OLD = "The fire in the middle is just getting its courage up.";
  const k = st.findIndex(x => x && typeof x.text === "string" && x.text.indexOf(OLD) >= 0);
  if (k > 0) { const alt = Object.assign({}, st[k], { _bf5: true, when: (s) => s.day === 5,
      text: st[k].text.replace(OLD, "What is left of the mixer's fire has been raked back together and fed fresh driftwood, and it is getting its courage up for the second time tonight.") });
    NOT5(st[k]); st.splice(k + 1, 0, alt); }
})();
})(defineWorld, defineScene);
