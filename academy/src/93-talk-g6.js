<script>/* 93-talk-g6.js */
// GESPRÄCHSSTUFEN, GRUPPE 6 (Rahmen: 06-talk.js, 99-talk-route.js): obere Jahrgänge Baraka, Sebastian, Felix, Gani, Lucas,
// Tariq, Keoni, Tavita, Brant – und Chuck. Rowan kennt keinen von ihnen von Tag 1 (Fähre, Insel): Beim ersten Ansprechen,
// egal in welcher Stufe, stellt sich die Figur vor (INTRO, MET, Notiz); danach folgt der Text der Stufe.
//   Szenen: talk_<id>_<stufe> (TALK unten). Erneutes Ansprechen derselben Stufe: Flag talk_<id>_<stufe>_seen → eine kurze andere Zeile.
//   Stufe „tod“ (Tag nach Fionas Truth or Dare): talk_<id>_tod verzweigt auf die Szene der eigentlichen Stufe (EP0), weil
//   99-talk-route.js in „tod“ sonst auf week2 zurückfiele (auch an Tag 6/7). Keoni und Tavita haben dort zuerst eine eigene Zeile
//   über die lange Nacht an der Bonfire Pit (Flags talk_keoni_tod_seen, talk_tavita_tod_seen; Tavita: tavita_tod_warned).
// Plätze: SCHED unten → STORY.talkAt. Eine Zeile: [Figur, Ort-Kürzel (für Texte je Platz), lid, [Karte, x, y], Stufen, Tage, von, bis].
//   Stufen werden mit EP0 geprüft (Stufe ohne „tod“), Zeiten in Stunden (bis darf eine Funktion sein: Bonfire endet am Truth-or-Dare-Abend
//   um 21:45, sonst 23:00). Eine Figur steht zu jeder Zeit an höchstens EINEM Platz (keine Überschneidungen; Prüfung im Bericht).
// Chuck: KEIN Duell vor der Founder's Story Hour (Tag 15); in week2 lädt er dazu ein (Flag chuck_story_hour_told).
// Weitere Flags: felix_dream_told, keoni_box_offer, tavita_tod_warned. Keine Geheimnisse (Bibel SECRET) und nichts nach Tag ~15.
(function(world, scene){
const W = STORY.world, L = W.locations;
const EP0 = (s) => STORY.epoch(Object.assign({}, s, { flags: Object.assign({}, s.flags || {}, { tod_attended: false }) }));
const TODN = (s) => !!(STORY.days && STORY.days.todTonight && STORY.days.todTonight(s));
const DOW = (s) => ((s.day - 1) % 7 + 7) % 7, MON = 0, THU = 3, SAT = 5, SUN = 6;
const DAY = (...d) => (s) => d.indexOf(s.day) >= 0;
const WD = (s) => DOW(s) <= 4, WE = (s) => DOW(s) >= 5, ON = (...d) => (s) => d.indexOf(DOW(s)) >= 0, NOT = (...d) => (s) => d.indexOf(DOW(s)) < 0;
const AND = (...f) => (s) => f.every(g => g(s));
const FIRE_END = (s) => TODN(s) ? 21.75 : 23;           // Bonfire Mixer: Glut gegen 22 Uhr; am Truth-or-Dare-Abend gehört die Pit ab 21:45 Fiona
const MIN = (v, s) => Math.round((typeof v === "function" ? v(s) : v) * 60);
const cap = (t) => String(t).split("-").map(w => w.charAt(0).toUpperCase() + w.slice(1)).join("-");
// Rowans Platz auf der Tafel als Spitzname (Brant): 130 → "One-Thirty", 107 → "One-Oh-Seven"; ohne Rang "Wildcard"
const RANKNAME = (s) => { const n = s && s.vars && s.vars.ladder; if (!n) return "Wildcard"; if (n < 100) return cap(WORDS(n));
  const r = n - 100; return "One-" + (r === 0 ? "Hundred" : r < 10 ? "Oh-" + cap(WORDS(r)) : cap(WORDS(r))); };
const PL = (s) => PLACEMENT(s);
const INSP = (s) => s.day < 14 ? 0 : (s.day === 14 && s.minutes < 760) ? 1 : 2;   // Room inspection Tag 14 (Sonntag), 11:00, Ergebnis 12:40
const RANKWORDS = (s) => { const n = s && s.vars && s.vars.ladder; return !n ? "the bottom block" : n >= 100 ? "a hundred and " + WORDS(n - 100) : WORDS(n); };

// ── Plätze ──
const SCHED = [
  // Baraka: Krankenstation mittags und abends, Becken nachmittags; Club Fair beim Schwimmteam; Bonfire mit Verbandstasche; Beach Day
  ["baraka", "pool", "pool", ["campus_sw__1", 17, 8], ["post_placement"], null, 16.5, 18],
  ["baraka", "inf", "infirmary", ["campus_sw__0", 15, 5], ["day2", "week2"], null, 11, 14],
  ["baraka", "pool", "pool", ["campus_sw__1", 17, 8], ["day2", "week2"], null, 14, 18],
  ["baraka", "inf", "infirmary", ["campus_sw__0", 15, 5], ["day2", "club_fair", "week2"], null, 18, 22],
  ["baraka", "inf", "infirmary", ["campus_sw__0", 15, 5], ["classes"], DAY(3), 11, 14.5],
  ["baraka", "pool", "pool", ["campus_sw__1", 17, 8], ["classes"], DAY(5), 14, 18],
  ["baraka", "fair", "quad", ["campus_core", 41, 36], ["club_fair"], DAY(3), 14.5, 17],
  ["baraka", "pool", "pool", ["campus_sw__1", 17, 8], ["club_fair"], DAY(4), 14, 18],
  ["baraka", "fire", "bonfire_pit", ["commons", 41, 33], ["bonfire"], DAY(5), 19, FIRE_END],
  ["baraka", "quay", "harbor", ["harbour", 11, 23], ["town"], DAY(6), 10, 13],
  ["baraka", "inf", "infirmary", ["campus_sw__0", 15, 5], ["town"], DAY(6), 18, 22],
  ["baraka", "cove", "beach_cove", ["tide", 52, 36], ["beach"], DAY(7), 13.5, 17.5],
  // Sebastian: Permits-Schalter mittags, Sitzungen Mo/Do; am Board; Club Fair (Charters); Maison Topdeck am Stadtsamstag
  ["sebastian", "desk", "council_room", ["campus_core__6", 12, 4], ["day2", "classes", "club_fair", "week2"], WD, 12, 13.5],
  ["sebastian", "board", "quad", ["campus_core", 44, 27], ["day2"], null, 15, 18],
  ["sebastian", "fair", "quad", ["campus_core", 44, 27], ["club_fair"], DAY(3), 14.5, 17],
  ["sebastian", "session", "council_room", ["campus_core__6", 12, 4], ["club_fair", "week2"], ON(MON, THU), 14, 17],
  ["sebastian", "shop", "boutique", ["town_north__1", 13, 5], ["town"], DAY(6), 10, 14],
  // Felix: Lounge nachmittags, Wandbild im Rare-Gemeinschaftsraum abends; Design Lab / Theaterkulisse; Club Fair; Bonfire; Night Market; Beach Day
  ["felix", "lounge", "student_lounge", ["campus_east__5", 14, 4], ["day2", "club_fair", "week2"], AND(WD, (s) => s.day !== 3), 14, 18],
  ["felix", "mural", "rare_common_room", ["gate__0", 5, 4], ["day2", "club_fair", "week2"], null, 18, 22],
  ["felix", "lab", "design_lab", ["campus_east__0", 4, 6], ["classes"], DAY(3, 5), 8, 11],
  ["felix", "stage", "theatre", ["campus_east__4", 14, 5], ["classes"], DAY(5), 15, 19],
  ["felix", "fair", "quad", ["campus_core", 25, 30], ["club_fair"], DAY(3), 14.5, 17],
  ["felix", "fire", "bonfire_pit", ["commons", 48, 36], ["bonfire"], DAY(5), 19.5, FIRE_END],
  ["felix", "market", "night_market", ["harbour", 44, 12], ["town"], DAY(6), 18, 22.5],
  ["felix", "cove", "beach_cove", ["tide", 57, 30], ["beach"], DAY(7), 14, 17.5],
  // Gani: Morgenprüfung der Trial Domes, Arena-Rig beim Battle-Team-Training, Theaterbühne abends; Club Fair; Arcade am Wochenende
  ["gani", "domes", "trial_dome", ["campus_west__1", 12, 9], ["day2", "classes", "club_fair", "week2"], WD, 7.5, 9],
  ["gani", "arena", "great_arena", ["campus_west__0", 26, 7], ["day2", "classes", "club_fair", "week2"], AND(WD, (s) => s.day !== 3), 15, 18],
  ["gani", "booth", "theatre", ["campus_east__4", 21, 15], ["day2", "club_fair", "week2"], WD, 18, 21],
  ["gani", "fair", "quad", ["campus_core", 37, 27], ["club_fair"], DAY(3), 14.5, 17],
  ["gani", "arcade", "arcade", ["harbour__2", 19, 7], ["town", "week2"], AND(WE, (s) => s.day !== 7), 13, 18],
  // Lucas: Practice Tables auf den Terraces; Mittagsschlange in der Mess; Club Fair (Judge Circle); Bonfire-Duelle; Samstags im Sleeve & Binder
  ["lucas", "terr", "duel_terraces", ["campus_west", 57, 43], ["post_placement"], null, 16.5, 18],
  ["lucas", "terr", "duel_terraces", ["campus_west", 57, 43], ["day2", "classes", "club_fair", "week2"], AND(WD, (s) => s.day !== 3), 14, 18],
  ["lucas", "mess", "cafeteria", ["campus_core__7", 11, 14], ["classes"], DAY(3, 5), 11.5, 14],
  ["lucas", "fair", "quad", ["campus_core", 28, 37], ["club_fair"], DAY(3), 14.5, 17],
  ["lucas", "fire", "bonfire_pit", ["commons", 44, 37], ["bonfire"], DAY(5), 20, FIRE_END],
  ["lucas", "shop", "card_shop", ["town_north__2", 2, 5], ["town"], DAY(6), 10, 17],
  ["lucas", "shop", "card_shop", ["town_north__2", 2, 5], ["town"], DAY(7), 10, 13],
  ["lucas", "shop", "card_shop", ["town_north__2", 2, 5], ["week2"], ON(SAT), 10, 17],
  ["lucas", "circle", "classroom", ["campus_core__2", 13, 7], ["week2"], ON(MON), 19, 21],
  // Tariq: das Kartenarchiv in der Bibliothek; Night Market (alte Drucke)
  ["tariq", "arch", "card_archive", ["campus_core__0", 11, 9], ["day2", "classes", "club_fair", "week2"], WD, 14, 18],
  ["tariq", "arch", "card_archive", ["campus_core__0", 11, 9], ["classes"], DAY(3), 11, 14],
  ["tariq", "arch", "card_archive", ["campus_core__0", 11, 9], ["week2"], WE, 11, 15],
  ["tariq", "market", "night_market", ["harbour", 27, 15], ["town"], DAY(6), 18, 22],
  // Keoni: die Reihe nachmittags und abends, Design Lab vormittags, samstags vor Chucks Werkstatt; Club Fair; Bonfire-Grill; Beach Day
  ["keoni", "row", "commons_beach", ["commons", 50, 23], ["post_placement"], null, 16.5, 18],
  ["keoni", "row", "commons_beach", ["commons", 53, 24], ["evening1"], null, 20, 23.5],
  ["keoni", "lab", "design_lab", ["campus_east__0", 18, 4], ["day2", "classes", "club_fair", "week2"], WD, 8, 11],
  ["keoni", "row", "commons_beach", ["commons", 57, 24], ["day2", "classes", "club_fair", "week2"], (s) => !(s.day === 3 && s.minutes < 1080) && !(s.day > 7 && DOW(s) === SAT && s.minutes < 840), 14, 22.5],
  ["keoni", "fair", "quad", ["campus_core", 29, 27], ["club_fair"], DAY(3), 14.5, 17],
  ["keoni", "fire", "bonfire_pit", ["commons", 53, 33], ["bonfire"], DAY(5), 19, FIRE_END],
  ["keoni", "row", "commons_beach", ["commons", 57, 24], ["bonfire"], DAY(5), FIRE_END, 23.5],
  ["keoni", "row", "commons_beach", ["commons", 57, 24], ["bonfire"], DAY(6), 7, 10],
  ["keoni", "shop", "chuck_workshop", ["campus_east", 51, 14], ["town"], DAY(6), 10, 16],
  ["keoni", "shop", "chuck_workshop", ["campus_east", 51, 14], ["week2"], ON(SAT), 10, 14],
  ["keoni", "row", "commons_beach", ["commons", 57, 24], ["town"], DAY(6), 18, 22.5],
  ["keoni", "row", "commons_beach", ["commons", 57, 24], ["town"], DAY(7), 8, 13],
  ["keoni", "cove", "beach_cove", ["tide", 44, 31], ["beach"], DAY(7), 13, 18],
  ["keoni", "row", "commons_beach", ["commons", 57, 24], ["beach"], DAY(7), 19, 22.5],
  // Tavita: Laternenrunde, Gym im Morgengrauen, Sitzungen Mo/Do, Mamas Tisch am Sonntag; Club Fair, Bonfire, Night Market, Beach Day
  ["tavita", "row", "commons_beach", ["commons", 33, 27], ["evening1"], null, 21, 23.5],
  ["tavita", "gym", "gym", ["campus_sw__3", 12, 3], ["day2", "classes", "club_fair", "week2"], NOT(SUN), 7, 9],
  ["tavita", "rounds", "quad", ["campus_core", 30, 21], ["day2", "club_fair", "week2"], null, 20, 23.5],
  ["tavita", "fair", "quad", ["campus_core", 46, 33], ["club_fair"], DAY(3), 14.5, 17],
  ["tavita", "session", "council_room", ["campus_core__6", 16, 10], ["club_fair", "week2"], ON(MON, THU), 14, 17],
  ["tavita", "fire", "bonfire_pit", ["commons", 50, 31], ["bonfire"], DAY(5), 19, FIRE_END],
  ["tavita", "market", "night_market", ["harbour", 36, 17], ["town"], DAY(6), 18, 21.5],
  ["tavita", "kitchen", "commons_kitchen", ["commons__0", 8, 12], ["town", "week2"], ON(SUN), 8, 12.5],
  ["tavita", "cove", "beach_cove", ["tide", 47, 38], ["beach"], DAY(7), 14, 17.5],
  // Brant: am Board, mittags sein Tisch auf den Terraces, abends im Durchgang der Rare-Hall-Lobby; Club Fair; Main Street
  ["brant", "board", "quad", ["campus_core", 43, 40], ["day2"], null, 7.5, 9.5],
  ["brant", "terr", "duel_terraces", ["campus_west", 62, 44], ["day2", "classes", "club_fair", "week2"], WD, 11.5, 14],
  ["brant", "lobby", "rare_lobby", ["gate__0", 9, 11], ["day2", "club_fair", "week2"], null, 18, 22],
  ["brant", "fair", "quad", ["campus_core", 43, 40], ["club_fair"], DAY(3), 14.5, 17],
  ["brant", "street", "main_street", ["town_north", 27, 31], ["town"], DAY(6), 11, 17],
  // Chuck: vor der verriegelten Werkstatt, auf der Slipanlage am Boathouse, im Morgengrauen auf dem Quad, Knoten am Hafen
  ["chuck", "door", "chuck_workshop", ["campus_east", 55, 15], ["day2", "club_fair", "week2"], AND(WD, (s) => s.day !== 3), 15, 18.5],
  ["chuck", "fair", "quad", ["campus_core", 31, 38], ["club_fair"], DAY(3), 15, 17],
  ["chuck", "slip", "boathouse", ["gate", 16, 37], ["classes"], DAY(5), 15, 18.5],
  ["chuck", "dawn", "quad", ["campus_core", 24, 37], ["bonfire"], DAY(6), 6.5, 9.75],
  ["chuck", "quay", "harbor", ["harbour", 46, 33], ["town", "week2"], (s) => s.day === 6 || (s.day > 7 && WE(s)), 10, 14],
];
const rowOn = (r, s) => !!s && r[4].indexOf(EP0(s)) >= 0 && (!r[5] || r[5](s)) && s.minutes >= MIN(r[6], s) && s.minutes < MIN(r[7], s);
// WHERE(id, s): Kürzel des Platzes, an dem die Figur gerade steht (für Zeilen je Ort); AT6(id, k) als Bedingung
const WHERE = (id, s) => { for (const r of SCHED) if (r[0] === id && rowOn(r, s)) return r[1]; return null; };
const AT6 = (id, ...k) => (s) => k.indexOf(WHERE(id, s)) >= 0;
STORY.talkG6 = { SCHED, WHERE, rowOn, EP0 };
SCHED.forEach((r, i) => STORY.talkAt.push({ id: r[0], lid: r[2], spot: r[3], tag: "g6_" + r[1] + i, when: (s) => rowOn(r, s) }));

// ── Namen für das People-Fenster und Bezeichnungen vor dem Kennenlernen ──
if (typeof DATA !== "undefined") {
  const P = (name, first, deck, heroes) => ({ name, first, romance: false, deck: { name: deck, heroes, key: [] }, bonds: [] });
  const add = {
    baraka: P("Baraka Otieno", "Baraka", "Deep End", ["Rakah, the Loan Shark", "Kit, the Shark Researcher", "Serket, Dread of the Desert"]),
    sebastian: P("Sebastian Thorne", "Sebastian", "Realpolitik", ["Von Pixmarck, the Iron Chancellor", "George, the Mad Tyrant King", "Nero Zira, the Mastermind"]),
    felix: P("Felix Okoro", "Felix", "Dream Journal", ["Beato, the Butterfly Witch", "Hulijing, the Foxdemon", "Nomu, Wanderer of Worlds"]),
    gani: P("Gani Villaluz", "Gani", "Standing Ovation", ["Cute Starlet Megu", "Hulijing, the Foxdemon", "Silent Water Mizune"]),
    lucas: P("Lucas Brennan", "Lucas", "Bamboo Warrior", ["Cute Nerd Magenta", "Xiong, the Bamboo Guardian", "Nicolas, the Hidden Alchemist"]),
    tariq: P("Tariq Aziz", "Tariq", "Grand Rebellion!", ["Johanna, Crusader of Light", "Champion, the Stormbringer", "Cute Nerd Magenta"]),
    brant: P("Brant Kessler", "Brant", "Pyre", ["Rakah, the Loan Shark", "Serket, Dread of the Desert", "Calamitusk, the Chaorc War Chief"]),
    chuck: P("Chuck Kaboom", "Chuck", "Cute Biseria", ["Barker, the Monster Tamer", "Cute Princess Mary", "Kazena, the Storming Rebel"]),
  };
  if (DATA.people) for (const [k, v] of Object.entries(add)) if (!DATA.people[k]) DATA.people[k] = v;
  Object.assign(DATA.alias = DATA.alias || {}, Object.assign({
    baraka: "Tall boy with a first-aid bag", sebastian: "Boy with a council sash", felix: "Boy with paint on his jaw", gani: "Boy with a headset",
    lucas: "Very tall boy in a cardigan", tariq: "Boy with archive gloves", keoni: "Boy with a ring of keys", tavita: "Huge boy with a lantern badge",
    brant: "Boy with a gold chain", chuck: "Old man with a coffee mug"
  }, DATA.alias));
}
const ALIAS = (id) => (typeof DATA !== "undefined" && DATA.alias && DATA.alias[id]) || "Somebody";

// ── Kennenlernen (einmal, in welcher Stufe auch immer) ──
const INTRO = {
  baraka: [
    { text: "A very tall upper-year with a swimmer's shoulders, a red first-aid bag slung across his back and two rolls of white tape on a carabiner at his belt, looks at how you are standing before he looks at your face." },
    { say: "baraka", alias: ALIAS("baraka"), text: "\"You stand on the outside of your left foot. Old ankle, or new shoes?\" A slow blink. \"Baraka. Fourth year. I'm the one they call when somebody falls over.\"" },
    MET("baraka", "Baraka Otieno"),
    NOTE("baraka", "Fourth-year, Spectral Tower. The student first-aider: the infirmary desk at midday and in the evening, safety at the pool in the afternoon."),
    LEARN("baraka_1"),
  ],
  sebastian: [
    { text: "A tall Spectral upper-year in a fully buttoned red jacket stands very still, hands loosely clasped, a royal-blue council sash across his chest with a silver star pinned to it. He tilts his head a few degrees, as if granting an audience." },
    { say: "sebastian", alias: ALIAS("sebastian"), text: "\"You're the Wildcard. I read your file with real interest, then the bungalow list, and thought: there's a man with room to rise.\" A single dimple. \"Sebastian Thorne. Vice-president. Permits, passes, penalties.\"" },
    TELL("sebastian", "rowan_x_wildcard", "rowan_x_bungalow7"),
    MET("sebastian", "Sebastian Thorne"),
    NOTE("sebastian", "Third-year, Spectral Tower. Vice-president of the student council; chairs the permits and sanctions desk. Every charter, pass and ladder penalty needs his stamp."),
    LEARN("sebastian_1"),
  ],
  felix: [
    { text: "A second-year in a gold jacket over a blue jumper, locs held back by an orange headband, is drawing with a streak of improbable green along his jaw. He looks at you a beat longer than is usual, as though coloring you in." },
    { say: "felix", alias: ALIAS("felix"), text: "\"Hold still. No, you can move, I've got the shape of you now.\" A slow smile. \"Felix. Second year, Rare Hall. I draw things.\"" },
    MET("felix", "Felix Okoro"),
    NOTE("felix", "Second-year Game Design, Rare Hall; a card illustrator, usually covered in paint. Draws people's dreams for them, free, if they tell him honestly."),
    LEARN("felix_1"),
  ],
  gani: [
    { text: "A slight second-year in a black jacket zipped to the throat stands half turned away, a single-ear headset pushed up onto his temple and two rolls of gaffer tape, one black and one glow-yellow, hanging from a belt loop." },
    { say: "gani", alias: ALIAS("gani"), text: "\"Eyep!\" He has jumped about an inch. \"Sorry. You came up on my blind side. Gani. Stage manager. If anything lights up on this island, it's my fault.\"" },
    MET("gani", "Gani Villaluz"),
    NOTE("gani", "Second-year Auxiliary, hologram-tech track, Rare Hall. Stage manager and projection chief: the Great Arena's rig, the Little Theater, every festival stage."),
    LEARN("gani_1"),
  ],
  lucas: [
    { text: "A very tall third-year in a knitted cardigan under his black jacket folds himself down until his face is level with yours. There are plasters on three of his fingers, and a referee's whistle on a cord he doesn't seem to use." },
    { say: "lucas", alias: ALIAS("lucas"), text: "\"Sorry. I'm used to talking to tables.\" A soft, careful voice. \"Lucas. I judge the practice tables, and I wipe the felt afterward, which is the part nobody wants.\"" },
    MET("lucas", "Lucas Brennan"),
    NOTE("lucas", "Third-year Auxiliary, Rare Hall; trainee head floor judge. Runs the first-years' practice tables and crouches to table height before he gives a ruling."),
    LEARN("lucas_1", "lucas_2", "lucas_5"),
  ],
  tariq: [
    { text: "A lean second-year in a gold jacket with the cuffs rolled leans on the nearest shelf as if he owned it. White cotton gloves stick out of one pocket and a fountain pen out of the other. One eyebrow is already up." },
    { say: "tariq", alias: ALIAS("tariq"), text: "\"New face. You're after a book, a binder, or proof that the archive is haunted.\" He tosses you a pair of gloves. \"Tariq. Gloves on, pencils only. Which one was it?\"" },
    MET("tariq", "Tariq Aziz"),
    NOTE("tariq", "Second-year Game Design, Rare Hall. Work-study archivist in the card archive; knows its shelves better than the staff and makes everyone wear gloves."),
    LEARN("tariq_1", "tariq_2"),
  ],
  keoni: [
    { text: "A wiry upper-year in a backwards teal cap and a gold jacket with the sleeves cut off at the elbow has a canvas tool roll under one arm and eight numbered brass keys on a red cord round his neck. There is sawdust on him somewhere." },
    { say: "keoni", alias: ALIAS("keoni"), text: "\"That plank you just stood on. Did it go 'tock' or 'tunk'?\" He listens to the answer as if it matters. \"Tunk. Okay. Keoni. I'm steward of the row: keys, lock-outs, pink slips.\"" },
    MET("keoni", "Keoni Kahale"),
    NOTE("keoni", "Third-year Game Design from the Old Row. Steward of the first-year bungalow row: spare keys, lock-outs, repair slips, and the knock for quiet at eleven."),
    LEARN("keoni_1"),
  ],
  tavita: [
    { text: "An enormous upper-year in a red jacket that strains at the shoulders, a royal-blue council sash across his chest and a small brass lantern badge on it, comes over in rubber sandals. A tattooed band circles his right forearm." },
    { say: "tavita", alias: ALIAS("tavita"), text: "\"Hello, hello.\" A wide, slow smile and a voice like a deep drum. \"Tavita. Tavi's fine. Head proctor. Have you eaten?\"" },
    MET("tavita", "Tavita Leota"),
    NOTE("tavita", "Fourth-year, the Commons (Old Row). The council's head proctor: room inspections, noise, lost property, order at events. Gives everybody one warning before a slip."),
    LEARN("tavita_1", "tavita_2", "tavita_x_have_you_eaten"),
  ],
  brant: [
    { text: "A big second-year with a shaved head and a gold chain over his red jacket leans in the way, so that you would have to ask to get past. The rings on three of his fingers tap against a very new deck box." },
    { say: "brant", alias: ALIAS("brant"), text: (s) => "\"Well, look at that. " + RANKNAME(s) + ".\" He laughs a beat early, waiting for you to join in. \"That's you. Your number. Brant, Rare Hall. I like knowing the numbers.\"" },
    TELL("brant", "rowan_x_placement_record"),
    MET("brant", "Brant Kessler"),
    NOTE("brant", "Second-year, Rare Hall, red jacket. Calls younger students by their ladder rank and leans in doorways so that people have to ask to get past."),
    LEARN("brant_2"),
  ],
  chuck: [
    { text: "A wiry old man with wild white hair, a huge white mustache and round orange-tinted glasses is talking to nobody in particular, a mug of coffee in one quick, scarred sailor's hand." },
    { say: "chuck", alias: ALIAS("chuck"), text: "\"—and that's why you never trust a bowline tied by a dragon. Oh! Hello. You're new. Everybody's new this week; it's wonderful.\" He beams. \"Chuck. I made the game, mostly by accident.\"" },
    MET("chuck", "Chuck Kaboom"),
    { choice: [
      { text: "\"Pleased to meet you, Mr. Kaboom.\"", steps: [
        { say: "chuck", text: "\"Oh, no. No, no, no.\" He shudders theatrically. \"Mr. Kaboom is a marketing department. Sir is a man who owes money. Chuck.\"" }, LEARN("chuck_dislike_1") ] },
      { text: "\"Pleased to meet you, Chuck.\"", steps: [
        { say: "chuck", text: "\"There! First try. You'll go far. Farther than my parrot, and he had wings.\"" }, AFF("chuck", 1, "You called him Chuck.") ] } ] },
    NOTE("chuck", "The Founder: Chuck Kaboom, creator of Pixel Parties and honorary lecturer in Card Design. Wants to be called Chuck. Tells stories from the game world as if he'd been there."),
    LEARN("chuck_1"),
  ],
};

// Szene einer Stufe: Kennenlernen (falls nötig) → Text der Stufe → Flag; beim zweiten Mal nur again
function TALK(id, ep, main, again) {
  const F = "talk_" + id + "_" + ep + "_seen";
  scene("talk_" + id + "_" + ep, { steps: [
    { when: (s) => !s.flags["met_" + id], jump: "meet" },
    { when: (s) => !!s.flags[F], jump: "again" },
    { label: "main" },
    ...main,
    { flag: F },
    { time: 5 },
    { end: true },
    { label: "meet" },
    ...INTRO[id],
    { jump: "main" },
    { label: "again" },
    ...again,
    { time: 2 },
    { end: true }
  ] });
}
const SAY = (id, text, when) => Object.assign({ say: id, text }, when ? { when } : {});
const TXT = (text, when) => Object.assign({ text }, when ? { when } : {});

// ══ BARAKA ══
TALK("baraka", "post_placement", [
  TXT("At the deep end of the pool the first-aider sits on the high lifeguard chair with a paperback western face down on his knee, watching three swimmers and not the book."),
  LEARN("baraka_5"),
  SAY("baraka", "\"Placements done? I can see it in the shoulders. Everybody walks out of the Domes like that, win or lose.\""),
  SAY("baraka", (s) => ["\"None from three. That's not a verdict, it's a starting line. Nobody stays where the first day puts them, not up and not down.\"",
    "\"One from three. I came out of my own placements with one. I swam faster than I played, back then.\"",
    "\"Two from three. A good first day. The board will move you anyway, a little, whatever you do.\"",
    "\"Three from three. Hm. Then tomorrow everybody wants a piece of you. Eat something first.\""][PL(s).wins] || "\"Done is done. Eat something.\""),
  TELL("baraka", "rowan_x_placement_record"),
  { choice: [
    { text: "Ask about the book.", steps: [
      SAY("baraka", "He turns it over: a cowboy on a horse, the cover nearly worn white. \"Westerns. Nobody in a western has an exam.\""),
      AFF("baraka", 1, "You asked about the western."), NOTE("baraka", "Reads paperback westerns, face down beside him while he watches the water."), LEARN("baraka_like_4") ] },
    { text: "Ask about the pool.", steps: [
      SAY("baraka", "\"Fifty meters, lanes in dorm colors, and no running on the deck.\" Somebody runs. He doesn't raise his voice; he lowers it, and they stop. \"I'm not shouting. I'm disappointed. It's worse.\""),
      NOTE("baraka", "Never runs and never shouts at the pool, and people stop anyway."), LEARN("baraka_3", "baraka_dislike_1") ] } ] }
], [SAY("baraka", "\"Still dry? Good. Stay that way till I'm off duty.\"")]);

TALK("baraka", "day2", [
  TXT("Baraka has the infirmary desk: a register, a jar of barley sugar, and a paperback western lying face down beside them.", AT6("baraka", "inf")),
  { when: AT6("baraka", "inf"), ...LEARN("baraka_5") },
  TXT("Baraka stands at the pool's edge with a stopwatch he isn't using, counting a first-year's lengths with his lips.", AT6("baraka", "pool")),
  SAY("baraka", "\"First day on the board. Half the first-years came in this morning with stomach aches that were really the ladder.\" He taps the barley sugar. \"This cures neither. People like it anyway.\"", AT6("baraka", "inf")),
  SAY("baraka", "\"First day on the board. I heard the whole Quad go quiet at quarter to eight and then very loud. That's the only diagnosis I needed.\"", (s) => WHERE("baraka", s) !== "inf"),
  { choice: [
    { text: "Tell him where it actually hurts: your wrist, from shuffling half the night.", steps: [
      SAY("baraka", "\"Ah. A straight answer.\" He turns your wrist over with long, careful fingers. \"Rest it. You won't. So shuffle overhand for a day, and stop when it clicks.\""),
      LEARN("baraka_like_1"),
      TELL("baraka", "rowan_x_sore_wrist"),
      AFF("baraka", 1, "You told him where it actually hurts.") ] },
    { text: "\"Nowhere. Just looking around.\"", steps: [
      SAY("baraka", "\"That's what they all say. Then they tell me what really happened.\" A slow, unbothered smile. \"I'll be here.\"") ] } ] }
], [SAY("baraka", "\"Overhand. I'm watching.\"")]);

TALK("baraka", "classes", [
  SAY("baraka", "\"Wednesday is the worst day for the infirmary. Lore in the morning makes people faint from boredom, and Table Practicum at midday makes them faint from nerves.\"", DAY(3)),
  SAY("baraka", "\"End of your first week of lectures. Coach Delgado's had her first Conditioning class; I taped four ankles and one ego.\"", DAY(5)),
  { choice: [
    { text: "\"Did you swim, before all this?\"", steps: [
      SAY("baraka", "\"I was fast once. Four hundred free.\" He looks at the water and not at you. \"Then my shoulder had other plans.\""),
      NOTE("baraka", "Swam the four hundred meters freestyle for his country's juniors, until his shoulder."), LEARN("baraka_4") ] },
    { text: "Leave him to his book.", steps: [
      SAY("baraka", "\"Good man.\" He finds his page again. \"The sheriff's about to make a mistake. I like to be there for it.\"") ] } ] }
], [SAY("baraka", "\"Breathe out first. Then whatever it is.\""), LEARN("baraka_habit")]);

TALK("baraka", "club_fair", [
  TXT("Baraka sits on the corner of the swim squad's table under a hand-lettered sign, SWIM SQUAD · WEDNESDAYS, with one eye on the fountain, as if somebody might fall in it.", AT6("baraka", "fair")),
  SAY("baraka", "\"I'm not recruiting. I'm the reason the swim squad is allowed to exist; they swim under my certificate. The first-year in the lifeguard shirt does the recruiting.\"", AT6("baraka", "fair")),
  SAY("baraka", "\"She out-swims me already. Don't tell her I said so.\"", AT6("baraka", "fair")),
  { when: AT6("baraka", "fair"), ...LEARN("baraka_2", "sunny_1", "sunny_x_outswims_baraka", "sunny_x_swim_squad") },
  SAY("baraka", "\"Half the Commons signed up for swim squad at the fair. Next Wednesday I find out which half can swim.\"", (s) => WHERE("baraka", s) !== "fair"),
  SAY("baraka", "\"My rule's the same as at home on the lake. Slow is fine. Keep going. Stopping in the deep water is the only thing I mind.\"", (s) => WHERE("baraka", s) !== "fair"),
  { when: (s) => WHERE("baraka", s) !== "fair", ...LEARN("baraka_like_3") },
], [SAY("baraka", "\"Wednesdays. Bring a towel and no showing off in the deep end.\"")]);

TALK("baraka", "bonfire", [
  TXT("Baraka sits on the log farthest from the fire with his first-aid bag between his feet, like a man at a wedding who has been asked to hold the coats."),
  SAY("baraka", "\"Somebody always picks up a stick by the wrong end. I'm here for the stick.\" He watches the sparks go up. \"At home a fire like this has fish on it. Tilapia, ugali, and my mother arguing with the man who brought the fish.\""),
  SAY("baraka", "\"She sells fish at the lake market. She has never once lost an argument about change.\" A slow smile. \"Go on. Enjoy it. If you burn yourself, tell me where it hurts, not how you did it.\""),
  NOTE("baraka", "His mother sells fish at the lake market back home and never loses an argument about change."),
  LEARN("baraka_6", "baraka_like_4", "baraka_like_1"),
], [SAY("baraka", "\"Stick. Right end. Thank you.\"")]);

TALK("baraka", "town", [
  TXT("Baraka stands at the edge of the fish market with his hands in his pockets, watching an auctioneer the way other people watch a final.", AT6("baraka", "quay")),
  SAY("baraka", "\"My mother would take this man apart. Look at him. He lost the argument a minute ago and he doesn't know it yet.\"", AT6("baraka", "quay")),
  { when: AT6("baraka", "quay"), ...LEARN("baraka_6") },
  SAY("baraka", "\"First Saturday in town? Don't buy anything on the quay before eleven. The prices come down when the cats get bored.\"", AT6("baraka", "quay")),
  SAY("baraka", "\"Saturday night. Sunburn, an ankle from the arcade, and a boy who tried a skewer from every stall at the Night Market.\" He does not say which boy. \"Water. For all three.\"", (s) => WHERE("baraka", s) !== "quay"),
], [SAY("baraka", "\"After eleven. Trust the cats.\"")]);

TALK("baraka", "beach", [
  TXT("Baraka stands at the waterline in a red cap with a whistle he hasn't used, the sea around his ankles. A pale surgical scar runs over his right shoulder."),
  SAY("baraka", "\"The first-year's in the chair today. I'm here because her certificate is mine. She's better in the water than I am now. I time her lengths and say nothing.\""),
  LEARN("baraka_2", "sunny_x_beach_lifeguard"),
  { choice: [
    { text: "Ask about the scar.", steps: [
      SAY("baraka", "\"Rebuilt. Then rebuilt again.\" A slow blink, and something closes, politely. \"It's a shoulder. Not a story.\""),
      LEARN("baraka_4", "baraka_dislike_7"),
      AFF("baraka", -1, "You asked about the shoulder.") ] },
    { text: "Ask where the deep water starts.", steps: [
      SAY("baraka", "\"Thirty strokes out it goes from green to blue. Stay where it's green until you've seen her swim the blue.\" His shoulders come down an inch. \"Good question. Most people don't ask.\""),
      AFF("baraka", 1, "You asked about the water, not the scar.") ] } ] }
], [SAY("baraka", "\"Green, not blue. I'm watching.\"")]);

TALK("baraka", "week2", [
  SAY("baraka", "\"The first printed sheet's up by the board. Half the Tower came in today with headaches. I gave them water. Results read out loud give people headaches.\"", (s) => s.day <= 9),
  { when: (s) => s.day <= 9, ...LEARN("baraka_dislike_4") },
  SAY("baraka", "\"Second week. The ankles are healing and the egos aren't. That's the usual order.\"", (s) => s.day > 9),
  SAY("baraka", "\"Me? I rank about twentieth. I used to be higher. Sharks keep moving or they sink.\" The slow smile. \"I'm sinking nicely.\""),
  NOTE("baraka", "Ranks about twentieth on the ladder, used to be higher, and says he doesn't mind."),
  LEARN("baraka_7", "baraka_deck"),
], [SAY("baraka", "\"Water. Sit down. Tell me what really happened.\"")]);

// ══ SEBASTIAN ══
TALK("sebastian", "day2", [
  TXT("Sebastian has the permits desk in the council chamber: a ledger, a tray of forms in three colors, and a slim brass stamp case that he keeps closed under one hand.", AT6("sebastian", "desk")),
  { when: AT6("sebastian", "desk"), ...LEARN("sebastian_4") },
  TXT("Sebastian stands at the edge of the Quad watching the ladder board, hands clasped, like a man watching a tide he has the timetable for.", AT6("sebastian", "board")),
  SAY("sebastian", "\"The board has been kind to some of your neighbors and unkind to others. It isn't personal. Order isn't unkind. It only looks that way from underneath.\""),
  { choice: [
    { text: "\"And if I wanted something stamped?\"", steps: [
      SAY("sebastian", "\"Then you'd come to the desk at noon with the right form and the right collar on it, and I'd be delighted.\" He smiles evenly. \"Mostly the form.\""), LEARN("sebastian_3") ] },
    { text: "\"Underneath is where I live.\"", steps: [
      SAY("sebastian", "\"For now.\" He says it warmly. You are three paths away before you notice that it wasn't a compliment."),
      NOTE("sebastian", "Agrees with you first and refuses you second; you notice which it was halfway down the corridor."), LEARN("sebastian_x_warm_refusal") ] } ] }
], [SAY("sebastian", "\"Noon, the right form. I'll be here.\"")]);

TALK("sebastian", "classes", [
  SAY("sebastian", "\"Your first lectures. I hope Lore and History didn't put you to sleep. It put me to sleep in my first year, and I sat in the front row so that nobody would notice.\"", DAY(3)),
  SAY("sebastian", "\"Friday. Your first week of lectures done, and a bonfire at the Commons tonight. The council permitted it, naturally. I signed it myself.\"", DAY(5)),
  { when: DAY(5), ...LEARN("sebastian_1") },
  { choice: [
    { text: "Ask for a pass into town before Saturday.", steps: [
      SAY("sebastian", "\"Not this term.\" He lets it sit, then smiles. \"Off-campus passes start with the first town Saturday, like everyone's. I'd hate for you to have a head start the Tower didn't.\""),
      NOTE("sebastian", "Never says no. Says 'not this term'."), LEARN("sebastian_2") ] },
    { text: "Ask what the council actually does.", steps: [
      SAY("sebastian", "\"The president keeps the island running.\" A pause, exactly long enough. \"I keep it calm.\""),
      AFF("sebastian", 1, "You asked for his view before deciding anything."), LEARN("sebastian_like_2") ] } ] }
], [SAY("sebastian", "\"Still here? Calm suits you.\"")]);

TALK("sebastian", "club_fair", [
  TXT("At a folding table by the fountain Sebastian is countersigning club charters with his own brass stamp, one after another. Nobody else is allowed to touch it.", AT6("sebastian", "fair")),
  { when: AT6("sebastian", "fair"), ...LEARN("sebastian_4", "sebastian_dislike_7") },
  SAY("sebastian", "\"Seventeen charters, one unauthorized stall with three causes, and a megaphone.\" Not a ripple in his voice. \"Let's keep this calm. The megaphone is the only part I object to, and Pilar is moving it.\"", AT6("sebastian", "fair")),
  { when: AT6("sebastian", "fair"), ...LEARN("sebastian_habit", "sebastian_dislike_2", "pilar_dislike_4") },
  SAY("sebastian", "\"Join two clubs, not five. People who join five sign nothing properly.\"", AT6("sebastian", "fair")),
  TXT("Sebastian is tidying the forms on the permits desk into three exact stacks, as if they had been rude to him.", (s) => WHERE("sebastian", s) !== "fair"),
  SAY("sebastian", "\"The fair went beautifully. Every charter stamped by five o'clock.\" He straightens a stack that was already straight. \"Thursdays the head proctor reads the inspection list aloud in session. With feeling. He's very popular.\"", (s) => WHERE("sebastian", s) !== "fair"),
  { when: (s) => WHERE("sebastian", s) !== "fair", ...LEARN("tavita_x_reads_list_aloud", "sebastian_x_resents_list") },
], [SAY("sebastian", "\"Two clubs. Not five.\"")]);

TALK("sebastian", "town", [
  TXT("In Maison Topdeck's long gilt mirror Sebastian is considering a linen jacket with the seriousness other people give an exam."),
  SAY("sebastian", "\"The Wildcard in town. Have you been to the Sleeve & Binder yet? Go early, before the side event fills the back tables.\""),
  SAY("sebastian", "\"Well-cut clothes are a kind of courtesy. People decide how to speak to you before you've opened your mouth.\" He glances, kindly, at your gray collar. \"Not that yours isn't... serviceable.\""),
  LEARN("sebastian_like_5"),
  { choice: [
    { text: "\"Was that a dig?\"", steps: [
      SAY("sebastian", "\"It was advice. Digs are for people who want something.\" He turns back to the mirror. \"I want very little from you. Yet.\"") ] },
    { text: "\"The jacket suits you.\"", steps: [
      SAY("sebastian", "\"It does, doesn't it.\" He is pleased and doesn't hide it, which is somehow the most honest thing you've seen him do."),
      AFF("sebastian", 1, "You said the jacket suited him.") ] } ] }
], [SAY("sebastian", "\"The linen. I've decided. Thank you for your patience.\"")]);

TALK("sebastian", "week2", [
  TXT("Sebastian sits at the permits desk with the first printed ladder sheet folded square beside the stamp case.", AT6("sebastian", "desk")),
  TXT("The Thursday session has broken for tea, and Sebastian is the only person in the chamber who looks as if he enjoyed it.", AT6("sebastian", "session")),
  SAY("sebastian", "\"Monday is my favorite day. Everybody comes to the desk to complain about their rank, and I get to explain the rules, which is the next best thing to making them.\"", (s) => s.day < 10),
  SAY("sebastian", (s) => "\"Your decklist wants your own signature at the clerk's desk by the Evening bell " + (s.day === 9 ? "tomorrow" : s.day === 8 ? "on Wednesday" : "today") + ". Unsigned lists cost ten ranks, and I'd hate to stamp that one.\"", (s) => s.day <= 10),
  SAY("sebastian", "\"I stamped eleven penalties for unsigned lists on Wednesday night. Every one of them was correct.\" A single dimple. \"That's the comfort of rules. They're never unkind on purpose.\"", (s) => s.day > 10),
], [SAY("sebastian", "\"Right form, right desk, noon. You're learning.\"")]);

// ══ FELIX ══
TALK("felix", "day2", [
  TXT("Felix has a corner of the Student Lounge by the window, sketchbook on his knee, pencils fanned along the sill in an order nobody else could follow.", AT6("felix", "lounge")),
  TXT("Felix is up a stepladder in front of the Rare common-room mural, touching up a sea serpent's eye by lamplight.", AT6("felix", "mural")),
  { when: AT6("felix", "mural"), ...LEARN("felix_2") },
  SAY("felix", "\"The board went up this morning, didn't it. Everybody came through here the same color afterward. A sort of tired green.\""),
  SAY("felix", "\"I draw dreams, if people tell me them. Not what they meant. What color the floor was.\""),
  LEARN("felix_1", "felix_habit"),
  { choice: [
    { text: "Tell him one, honestly: the ferry, and a deck you couldn't shuffle.", steps: [
      SAY("felix", "\"Good. Small and true.\" He draws for a minute without looking down once. \"And the deck. What color was the back of it?\""),
      LEARN("felix_like_1"),
      TELL("felix", "rowan_x_dream_ferry"),
      { flag: "felix_dream_told" }, AFF("felix", 1, "You told him a dream honestly.") ] },
    { text: "Make one up to impress him.", steps: [
      SAY("felix", "He listens all the way through, then closes the sketchbook, gently. \"That's a good story. It isn't a dream.\" No offense in it at all, which is worse."),
      LEARN("felix_dislike_5"),
      AFF("felix", -1, "He could tell you made the dream up.") ] },
    { text: "\"I don't remember my dreams.\"", steps: [
      SAY("felix", "\"Nobody does, the first week. The island's too loud. Come back when it's gone quiet.\"") ] } ] }
], [SAY("felix", "\"Still the same green. It'll wear off by Friday.\"")]);

TALK("felix", "classes", [
  TXT("In the Design Lab Felix is inking a card frame with a brush the width of an eyelash, while a girl in pajamas sleeps upright at the next desk.", AT6("felix", "lab")),
  SAY("felix", "\"Wren. My designer. She hasn't slept since Sunday. I'm the only one she listens to about it, and only after midnight.\"", AT6("felix", "lab")),
  { when: AT6("felix", "lab"), ...LEARN("felix_5", "wren_1") },
  TXT("Felix is on his knees on a backdrop the size of a sail, painting a volcano the color of a bruise. The paint is wet. It will be wet for days.", AT6("felix", "stage")),
  SAY("felix", "\"The theater club wanted 'dramatic'. I gave them a sunset nobody's ever seen. Gani will light it so it looks deliberate.\"", AT6("felix", "stage")),
  { when: AT6("felix", "stage"), ...LEARN("felix_2", "gani_1") },
  SAY("felix", "\"Lectures, yes. I sit at the back and draw the professor. It's the only way I remember what they said.\""),
  LEARN("felix_x_draws_lectures"),
], [SAY("felix", "\"Don't stand on the wet bit. That's everywhere. Sorry.\"")]);

TALK("felix", "club_fair", [
  { when: AT6("felix", "fair"), show: "eloise" },
  TXT("Felix sits on a bench near the fountain, drawing the fair instead of joining it: stalls, banners, a girl in a red beret painting the theater club's banner instead of signing up for anything.", AT6("felix", "fair")),
  SAY("felix", "\"Look at her. She paints what the banner is doing, not what it says.\" He doesn't take his eyes off the girl in the beret. \"I'd like to see her sketchbook one day. Not today. Today she's busy.\"", AT6("felix", "fair")),
  { when: AT6("felix", "fair"), ...LEARN("felix_x_admires_eloise", "eloise_8", "eloise_x_theater_banner") },
  SAY("felix", "\"Did you join anything? I joined nothing, again. Every year the theater club asks me, and every year I paint their banner instead.\"", (s) => WHERE("felix", s) !== "fair"),
  { when: (s) => WHERE("felix", s) !== "fair", ...LEARN("felix_2") },
  SAY("felix", "\"Teobalt came up and asked which club I'd recommend, by number of meetings per term. I drew him as a heron. He seemed to accept it.\"", (s) => WHERE("felix", s) !== "fair"),
  { when: (s) => WHERE("felix", s) !== "fair", ...LEARN("felix_x_teobalt_heron") },
], [SAY("felix", "\"Stand there. No, there. The light's better on your left side.\"")]);

TALK("felix", "bonfire", [
  TXT("Felix sits on a log at the very edge of the firelight, drawing faces as the fire changes them: orange, then black, then orange again."),
  SAY("felix", "\"Firelight is the only honest lamp. It doesn't flatter anybody, and it never stays still long enough to lie.\""),
  { choice: [
    { text: "Sit down and watch him draw, quietly.", steps: [
      TXT("You sit. He draws. Neither of you says a word for a long time, and it is the most comfortable silence you have had on the island."),
      LEARN("felix_like_2"),
      AFF("felix", 1, "You watched him work, quietly.") ] },
    { text: "Ask what all the faces mean.", steps: [
      SAY("felix", "\"Mean?\" He winces as if you'd stepped on a brush. \"They don't mean. They're orange.\""),
      LEARN("felix_dislike_2"),
      AFF("felix", -1, "You asked what it meant.") ] } ] }
], [SAY("felix", "\"Orange. Then black. Then orange.\"")]);

TALK("felix", "town", [
  TXT("At the far end of the Night Market, beside a fortune teller's table hung with shawls, Felix has a pitch of his own: a stool, a lantern, and a line of sketches pegged on a string."),
  SAY("felix", "\"Your first Night Market. Look at it. Every lantern a different temperature.\" He pegs up a skewer seller in mid-shout. \"Saturdays I sell sketches here. Madame Oru lets me share her light.\""),
  SAY("felix", "\"She says I draw the things she can't say. I say she says the things I can't draw. We get along.\""),
  NOTE("felix", "Sells sketches at the Night Market on Saturdays, beside the fortune teller's table."),
  LEARN("felix_4", "oru_like_5"),
], [SAY("felix", "\"Have a skewer from the third stall. The second one's pretty but it lies.\""), LEARN("felix_like_5")]);

TALK("felix", "beach", [
  TXT("Felix sits on a bleached driftwood trunk with his trousers rolled, drawing the volleyball game in fast loops of blue pencil."),
  SAY("felix", "\"Look at the water. Glass-green, then a blue that's nearly black, in about thirty strokes. I've worn down two pencils trying to find the line.\""),
  SAY("felix", "\"Teobalt came down earlier and told me the exact depth where it changes. I'm still deciding whether that ruined it or helped.\""),
], [SAY("felix", "\"Third pencil. I'll find it.\"")]);

TALK("felix", "week2", [
  SAY("felix", "\"A week. You've gone a different color since the ferry. Less gray. More... I'll find the word. It'll be a paint, not a word.\""),
  SAY("felix", "\"Jun-ho sent my sketch for his card back with eleven numbered corrections. I drew every correction as a little creature in the margin. He's asked for more corrections.\""),
  LEARN("felix_x_junho_card", "junho_5"),
  SAY("felix", "He turns the sketchbook round: a laundromat in pencil, every dryer a different color, and a deck in the middle that won't sit still. \"Your dream. It's yours now. I'll do it again if I need it.\"", (s) => !!s.flags["felix_dream_told"]),
], [SAY("felix", "\"Hold still. No. You can move. Habit.\"")]);

// ══ GANI ══
TALK("gani", "day2", [
  TXT("Gani is flat on his back under a holo-table in the first Trial Dome with a torch between his teeth, counting projector lenses under his breath.", AT6("gani", "domes")),
  TXT("High on the rigging platform at the arena's edge, Gani is running a cue sheet into his headset while heroes three stories tall flicker on and off over the practice table.", AT6("gani", "arena")),
  TXT("In the Little Theater's booth Gani sits in the dark with the dimmer board glowing in front of him like a small city.", AT6("gani", "booth")),
  SAY("gani", "\"Yesterday's placements: four domes live at once and not one table dropped. Nobody noticed.\" He sounds deeply satisfied. \"Best show is the one where nobody knows I exist.\""),
  LEARN("gani_want"),
  { choice: [
    { text: "Whistle, softly, to see what he does.", steps: [
      SAY("gani", "He goes white. \"Out. No. Stop.\" Then, quieter, once you have: \"Not on a stage. Never on a stage. Sailors rigged the first theaters, and a whistle was the signal to drop a sandbag.\""),
      AFF("gani", -1, "You whistled on his stage."), NOTE("gani", "Will not let anyone whistle on a stage, and can explain why."), LEARN("gani_2", "gani_dislike_1") ] },
    { text: "\"How does it actually work?\"", steps: [
      SAY("gani", "\"Ask me that again and I'll love you forever.\" He tilts a lens a hair. \"Flat and flickering is what a hologram is. My job is making you forget it.\""),
      AFF("gani", 1, "You asked how it works."), LEARN("gani_like_7") ] } ] }
], [SAY("gani", "\"Standing by. Not for you. Generally.\""), LEARN("gani_habit")]);

TALK("gani", "classes", [
  TXT("Gani is going down the row of tables in the first Trial Dome with a soft cloth, polishing every lens twice.", AT6("gani", "domes")),
  SAY("gani", "\"First real classes. Table Practicum's in here at midday, so every lens gets polished twice. If yours flickers, it's sulking, not broken.\"", AT6("gani", "domes")),
  SAY("gani", "\"Projector four is sulking. It gets like that when weather's coming.\" He writes it down in a pocket notebook full of lamp-hours. \"Nobody believes me till it rains.\"", (s) => WHERE("gani", s) !== "domes"),
  NOTE("gani", "Knows each of the arena's projectors by its fault and logs every flicker in a pocket notebook."),
  LEARN("gani_3"),
], [SAY("gani", "\"Fourteen, fifteen, sixteen. Don't make me lose count.\"")]);

TALK("gani", "club_fair", [
  TXT("On the fountain steps Gani is taping cables down in neat glow-yellow crosses for the demonstrations, headset on, counting.", AT6("gani", "fair")),
  SAY("gani", "\"Demonstrations at half past three. Four hundred people, one portable table, and an extension cord I don't trust.\" Into the headset: \"Standing by.\" To you: \"Don't trip on my crosses. They're there so nobody trips.\"", AT6("gani", "fair")),
  { when: AT6("gani", "fair"), ...LEARN("gani_habit") },
  SAY("gani", "\"The fair went fine. The extension cord held.\" He pats a coil of it on his shoulder. \"I've thanked it. You laugh. It held.\"", (s) => WHERE("gani", s) !== "fair"),
], [SAY("gani", "\"Mind the crosses.\"")]);

TALK("gani", "town", [
  TXT("At the back of Coin-Op Cove the dance machine plays a tinny jingle to nobody. Its high-score table reads ???. Gani stands beside it with his hands in his pockets, very casually not playing."),
  SAY("gani", "\"Arcade, Saturday. I'm not playing. I'm watching.\" He does not look at the top score. \"Nobody can prove anything.\""),
  LEARN("gani_5"),
  { choice: [
    { text: "\"That's your score, isn't it?\"", steps: [
      SAY("gani", "\"Can't prove it.\" One side of his mouth smiles. \"Don't try.\""),
      NOTE("gani", "Holds an anonymous high score on the dance machine at Coin-Op Cove. Probably.") ] },
    { text: "Leave it unproven.", steps: [
      SAY("gani", "\"Good. You'd make a decent crew hand. Crew never asks whose name is on anything.\""),
      AFF("gani", 1, "You left his high score unproven.") ] } ] }
], [SAY("gani", "\"Still not playing.\"")]);

TALK("gani", "week2", [
  SAY("gani", (s) => s.day < 9 ? "\"First week down. The arena rig didn't drop a cue all week, and Tuesday the Top Deck comes back on air from my feeds. So of course now it will.\"" : "\"Second week. The Top Deck's back on air, off my feeds, and they haven't dropped once.\" He knocks on the nearest wooden thing. \"Yet.\""),
  SAY("gani", "\"My gran sends prayer cards for my lamps. I've told her they're LEDs. She prays anyway.\" A shrug. \"They haven't blown. I'm not asking questions.\""),
  LEARN("gani_6"),
], [SAY("gani", "\"Standing by on lights. Standing by on sound. Standing by on you not touching that.\"")]);

// ══ LUCAS ══
TALK("lucas", "post_placement", [
  TXT("Lucas is moving between the practice tables on the Duel Terraces, wiping each felt with a cloth, crouching to do it."),
  SAY("lucas", (s) => "\"I wiped your table in Dome 2 after the first round.\" He says it as if apologizing. " + (PL(s).rana === "won" ? "\"You won it cleanly. She took it well, too. Better than most people take a win.\"" : "\"You lost it without arguing a single ruling. That's rarer than winning, honestly.\"")),
  SAY("lucas", (s) => "\"" + cap(PL(s).words || "three rounds") + ". That's " + RANKWORDS(s) + " on your card, until the board runs tomorrow morning. Then it's real, and then it moves.\""),
  TELL("lucas", "rowan_x_placement_record"),
  { choice: [
    { text: "\"Was I any good?\"", steps: [
      SAY("lucas", "\"You were careful.\" He thinks about it properly before he goes on. \"Careful is good. Good comes later, if careful stays.\""),
      AFF("lucas", 1, "You asked him for an honest answer and listened.") ] },
    { text: "\"Do you ever blow that whistle?\"", steps: [
      SAY("lucas", "\"Not in three years.\" He looks at it as if surprised to find it there. \"If I blew it, somebody would have to be in trouble.\""),
      NOTE("lucas", "Carries a referee's whistle on a cord and hasn't blown it in three years."), LEARN("lucas_3") ] } ] }
], [SAY("lucas", "\"No rush. The tables will still be here tomorrow.\""), LEARN("lucas_habit")]);

TALK("lucas", "day2", [
  TXT("On the Duel Terraces Lucas goes from table to table under the striped awnings, crouching at each one, never once raising his voice above the clicking dice."),
  SAY("lucas", "\"First day of ranked. Everybody challenges everybody, and half of it is people finding out what 'response' means.\" He straightens slowly, all the way up. \"It's a long term.\""),
  SAY("lucas", "\"If somebody out here tells you a rule you don't recognize, call me. That's a warning, not a penalty. A warning only means somebody noticed. It'll be me. I'm on your side.\""),
  LEARN("lucas_1"),
], [SAY("lucas", "\"Call me if it gets loud. It won't, mostly.\"")]);

TALK("lucas", "classes", [
  TXT("In the lunch queue at the Mess Lucas is holding an empty tray and looking at the hot counter as if it were a ruling he can't make.", AT6("lucas", "mess")),
  SAY("lucas", "\"What are you having?\" Entirely sincere, and slightly desperate. \"I'll have what you're having. Or... no. I'll wait.\"", AT6("lucas", "mess")),
  { when: AT6("lucas", "mess"), ...LEARN("lucas_7") },
  { when: AT6("lucas", "mess"), choice: [
    { text: "\"What would you like?\" And wait for the answer.", steps: [
      TXT("He opens his mouth and closes it again. The queue shuffles forward. You wait."),
      SAY("lucas", "\"The soup,\" he says at last, as if confessing. \"I think I'd like the soup.\" He looks faintly astonished, and takes it."),
      AFF("lucas", 1, "You asked what he wanted and waited for the answer."),
      NOTE("lucas", "Can settle anybody's argument, and can't order his own lunch without asking what everyone else is having."), LEARN("lucas_like_2", "lucas_9") ] },
    { text: "\"Whatever you want.\"", steps: [
      SAY("lucas", "\"That's...\" He smiles, very gently. \"That's what everybody says.\" He takes what the person in front had."),
      LEARN("lucas_dislike_6"),
      AFF("lucas", -1, "You said 'whatever you want'.") ] } ] },
  SAY("lucas", "\"Friday afternoons the tables get louder. Bonfire tonight, so everybody's playing faster than they think. I just slow them down a little.\"", (s) => WHERE("lucas", s) !== "mess"),
], [SAY("lucas", "\"No rush. Truly.\"")]);

TALK("lucas", "club_fair", [
  TXT("Lucas is folded onto a camp stool at the Judge Circle's table, very tall and very still, beside a first-year laying out rulebooks in perfectly straight lines.", AT6("lucas", "fair")),
  SAY("lucas", "\"Judge Circle. Mondays at seven, Seminar Room 2B. Bring a ruling you got wrong.\" He lowers his voice. \"We get six sign-ups a year and keep four. The four are the best people on the island.\"", AT6("lucas", "fair")),
  { when: AT6("lucas", "fair"), ...LEARN("lucas_x_judge_circle") },
  SAY("lucas", "\"Did you sign up for the Circle? You don't have to. It's only arguing, nicely, about corner cases. Mondays at seven.\"", (s) => WHERE("lucas", s) !== "fair"),
  { when: (s) => WHERE("lucas", s) !== "fair", ...LEARN("lucas_x_judge_circle") },
], [SAY("lucas", "\"Mondays at seven. A ruling you got wrong. Everyone has one.\"")]);

TALK("lucas", "bonfire", [
  TXT("Lucas sits cross-legged beside a driftwood plank laid across two logs, the table for the firelight duels. He manages to crouch even sitting down."),
  SAY("lucas", "\"No holograms down here. Just cards and sand. It's how I learned.\" A die rolls off the plank and he catches it without looking. \"Eldest of seven. You learn to catch things.\""),
  SAY("lucas", "\"Play somebody, if you like. I'll judge. I won't give a single penalty tonight. It's a bonfire.\""),
  NOTE("lucas", "Eldest of seven, from a village in the flat bog country; that's where he learned to referee."),
  LEARN("lucas_6"),
], [SAY("lucas", "\"Warnings only tonight. Even for the sand.\"")]);

TALK("lucas", "town", [
  TXT("At the back of the Sleeve & Binder, among eight scarred tournament tables, Lucas is floor-judging a Saturday side event with a clipboard held very gently, as if it might bruise."),
  SAY("lucas", "\"Saturdays I judge here. Mika and I have done the shop for two years. She naps between rounds; I worry between rounds. It evens out.\""),
  LEARN("lucas_x_judges_shop", "mika_4", "mika_1"),
  SAY("lucas", "\"Your first look at single prices?\" He winces on your behalf. \"Bulk is a credit a card. Some very good decks have come out of that box.\""),
], [SAY("lucas", "\"Round three's starting. Bulk box. I mean it.\"")]);

TALK("lucas", "week2", [
  SAY("lucas", "\"First Judge Circle of the year. Somebody brought a ruling I got wrong last spring. I thanked them. I meant it.\"", AT6("lucas", "circle")),
  { when: AT6("lucas", "circle"), ...LEARN("lucas_like_1", "lucas_x_judge_circle") },
  SAY("lucas", "\"Second week. I've given nine warnings and no penalties.\" A soft smile. \"Ms. Kirishima says a penalty is the truth. I keep trying to tell the truth with a warning.\""),
  LEARN("hana_x_penalty_is_truth"),
  SAY("lucas", "\"My deck? It came in a box, and I never changed a card.\" He looks at his hands. \"I'd have to decide which.\""),
  NOTE("lucas", "Plays a structure deck exactly as it came out of the box."),
  LEARN("lucas_4"),
], [SAY("lucas", "\"No rush. Sit down whenever you like.\"")]);

// ══ TARIQ ══
TALK("tariq", "day2", [
  TXT("Behind the archive rail Tariq is writing in the reading-room register in a small slanting ledger hand. Fountain pen. Not a single blot."),
  LEARN("tariq_7"),
  SAY("tariq", "\"First day of ranked, and nineteen first-years have asked me for the same old tournament binder. Somebody told them there's a secret list in it.\" He looks delighted. \"There isn't. I'm letting them look.\""),
  { choice: [
    { text: "\"Why let them look?\"", steps: [
      SAY("tariq", "\"Because watching what people look for tells you what they want.\" The eyebrow. \"So. What are you looking for?\""),
      AFF("tariq", 1, "You asked the more interesting question.") ] },
    { text: "\"Is there really no list?\"", steps: [
      SAY("tariq", "\"Shelf C-14, binder seven. Look for yourself. Gloves.\" He watches you not move. \"Good instinct, or no curiosity? I'll decide by Friday.\""), LEARN("tariq_habit") ] } ] }
], [SAY("tariq", "\"Gloves. I'm not saying it a third time. I am, though.\"")]);

TALK("tariq", "classes", [
  SAY("tariq", "\"Lectures have started, so now everybody needs a reference. They come in asking for 'that card with the bird'. There are four hundred and twelve cards with birds.\""),
  { choice: [
    { text: "\"Only four hundred and twelve? I'd have thought the archivist would have the exact number.\"", steps: [
      SAY("tariq", "\"That is the exact number.\" A pause. \"Four hundred and thirteen. Somebody donated a binder on Tuesday.\" He grins. \"Fine. You get a point.\""),
      AFF("tariq", 1, "You teased him back."), NOTE("tariq", "Teases everybody, and likes being teased back with equal wit."), LEARN("tariq_4", "tariq_like_4") ] },
    { text: "Just ask for the bird card.", steps: [
      SAY("tariq", "\"Shelf B-3, binder eleven, page four. The one with the heron. It's always the heron.\""), LEARN("tariq_habit") ] } ] }
], [SAY("tariq", "\"Still the heron? It's always the heron.\"")]);

TALK("tariq", "club_fair", [
  SAY("tariq", "\"You're missing the Club Fair. I can hear the megaphone from in here.\" He doesn't look up from the register. \"The archive doesn't have a stall. The archive has me.\"", DAY(3)),
  SAY("tariq", "\"Somebody returned a binder after the fair with a photo club flyer in it as a bookmark. I've filed the flyer.\" A beat. \"Separately.\"", DAY(4)),
  SAY("tariq", "\"Somebody moved this ledger two inches to the left last night. I'm not angry.\" He puts it back exactly. \"I'm fascinated.\""),
  NOTE("tariq", "Notices when anything in the archive has been moved, borrowed or put back wrong."),
  LEARN("tariq_3"),
], [SAY("tariq", "\"Two inches. Left. I'll find out.\"")]);

TALK("tariq", "town", [
  TXT("At a Night Market stall of old foreign-language printings Tariq is going through a shoebox of cards with his gloves on, while the stallholder watches him with deep suspicion."),
  SAY("tariq", "\"Look. A misprint: the text box belongs to a different card.\" He holds it up to the lantern. \"Three credits. The man has no idea what he's got. I'm going to tell him, which is the stupidest thing I'll do all week.\""),
  TXT("He tells him. The stallholder doubles the price on the spot. Tariq pays it, looking entirely satisfied."),
  LEARN("tariq_x_honest_dealer"),
], [SAY("tariq", "\"Worth it. Don't tell anyone I'm honest. It's bad for business.\"")]);

TALK("tariq", "week2", [
  SAY("tariq", "\"The first printed sheet's up, so four people have asked for last year's sheets to see where they'd have been.\" He shakes his head. \"Production records are more honest. Nobody pretends to improve.\""),
  { choice: [
    { text: "\"Can I see something old?\"", steps: [
      SAY("tariq", "\"Gloves.\" He waits until you've put them on, both of them, properly. Then he sets a sleeved tournament proof in front of you and doesn't let go of the sleeve."),
      LEARN("tariq_dislike_1"),
      AFF("tariq", 1, "You put the gloves on properly.") ] },
    { text: "Leave him to his register.", steps: [
      SAY("tariq", "\"Off you go. Put the chair back where it was. I'll know.\""), LEARN("tariq_3") ] } ] }
], [SAY("tariq", "\"Chair. Where it was. Thank you.\"")]);

// ══ KEONI ══
TALK("keoni", "post_placement", [
  TXT("Keoni is on his knees on the boardwalk outside bungalow 7, fitting a new plank where the old one had gone soft, his tongue between his teeth."),
  SAY("keoni", (s) => "\"Placements done? Whole row came back walking different. Some taller, some shorter.\" He looks up. " + (PL(s).wins >= 2 ? "\"You're taller. Nice.\"" : "\"You're about the same. That's fine. Same means you're still here tomorrow.\"")),
  TELL("keoni", "rowan_x_placement_record"),
  SAY("keoni", "\"Your door sticks in the wet. Lift and push, don't shoulder it. Your loud roommate already shouldered it.\" A sigh. \"Twice.\""),
  { choice: [
    { text: "Hold the plank for him.", steps: [
      TXT("You hold. He drives three screws home with a screwdriver that was clearly meant for something else, and it works anyway."),
      SAY("keoni", "\"Help carrying, no questions. That's the good stuff.\""), AFF("keoni", 1, "You held the plank without being asked."), LEARN("keoni_like_2") ] },
    { text: "\"Do you live on the row?\"", steps: [
      SAY("keoni", "\"Old Row, past the rocks. Bungalow nine. Upper-years who like the food.\" He taps the plank. \"Tunk. Good.\""), LEARN("keoni_x_bungalow_nine") ] } ] }
], [SAY("keoni", "\"Lift and push. Not shoulder.\"")]);

TALK("keoni", "evening1", [
  TXT("Keoni sits on the boardwalk under the one lamp that works, writing a pink repair slip on his knee.", (s) => s.minutes < 1365),
  SAY("keoni", "\"Slip thirty-one for the boiler. Thirty-one. I've started writing them in rhyme.\" He chews the pencil. \"'Dear workshop, the boiler, it sighs like a whale.' Nothing rhymes with whale that's nice.\"", (s) => s.minutes < 1365),
  SAY("keoni", "\"Eleven o'clock, gang.\" He knocks twice on the nearest post. \"I'm not saying quiet. I'm saying the walls are plywood.\"", (s) => s.minutes >= 1365),
  { when: (s) => s.minutes >= 1365, ...LEARN("keoni_4") },
  SAY("keoni", "\"Locked out, you knock. After two in the morning, knock like you mean it. I sleep like a canoe.\""),
  NOTE("keoni", "Has filed thirty-one repair slips for the Commons boiler, and writes the newer ones in rhyme."),
  LEARN("keoni_3", "keoni_x_rhyme_slips"),
], [SAY("keoni", "\"Plywood. Remember the plywood.\"")]);

TALK("keoni", "day2", [
  TXT("In the Design Lab Keoni is gluing a tiny hinged box out of card and balsa: a deck box with a lid that closes with a whisper.", AT6("keoni", "lab")),
  SAY("keoni", "\"Everybody wants to make the card. Nobody asks where it lives.\" He closes the lid. Whisper. \"I design the boxes.\"", AT6("keoni", "lab")),
  { when: AT6("keoni", "lab"), ...LEARN("keoni_5") },
  TXT("Keoni is crouched under bungalow 8 with a torch, sorting a crate of odds and ends into piles.", AT6("keoni", "row")),
  SAY("keoni", "\"Lost property. One slipper, six deck boxes, somebody's retainer. And that's just since yesterday.\"", AT6("keoni", "row")),
  SAY("keoni", "\"Board went up this morning, right? Whole row went quiet at quarter to eight. Then your roommate found his name and the quiet was over.\""),
  NOTE("keoni", "Keeps the row's lost-property crate under bungalow 8 and remembers everything in it."),
  LEARN("keoni_2"),
], [SAY("keoni", "\"Lose something? Crate under B8. Probably.\"")]);

TALK("keoni", "classes", [
  SAY("keoni", "\"Third year, so I'm meant to be finishing cards. I'm making a box for them instead.\" A lopsided grin. \"It's a box. It counts.\"", AT6("keoni", "lab")),
  { when: AT6("keoni", "lab"), ...LEARN("keoni_5", "keoni_9") },
  SAY("keoni", "\"Your roommate brought me the broken porch chair with the missing screw in his other hand.\" He holds the screw up like a jewel. \"Nobody does that. I could cry.\"", (s) => WHERE("keoni", s) !== "lab"),
  SAY("keoni", "\"My pops builds canoes, back home. A thing's not finished till it's been in the water and back. A chair's not finished till somebody heavy sits in it.\""),
  LEARN("keoni_6"),
], [SAY("keoni", "\"Can fix. Not today, not with this. But can fix.\""), LEARN("keoni_habit")]);

TALK("keoni", "club_fair", [
  TXT("Keoni is working his way round the Club Fair stalls with a mallet, knocking each trestle leg once and listening.", AT6("keoni", "fair")),
  SAY("keoni", "\"I built half these stalls. If one falls over, I want to know it was the other half.\"", AT6("keoni", "fair")),
  SAY("keoni", "\"Half the row came back from the fair with flyers. That's three asks for a noticeboard on the porches.\" He's already measuring a post with his thumb. \"Can do.\"", AT6("keoni", "row")),
  SAY("keoni", "\"Boxes this morning. A lid that won't stay shut. I talked to it.\" Perfectly serious. \"It's thinking it over.\"", AT6("keoni", "lab")),
], [SAY("keoni", "\"Tock. Good. Next.\"")]);

TALK("keoni", "bonfire", [
  TXT("At the grill on the lee side of the bonfire Keoni turns skewers with his fingers and a pair of pliers, a pan of rice-and-spam squares balanced on a log beside him.", AT6("keoni", "fire")),
  SAY("keoni", "\"Spam musubi. A breakfast, a lunch and an apology.\" He hands you two. \"I owe Mama a few, for borrowing her second-best pan.\"", AT6("keoni", "fire")),
  { when: AT6("keoni", "fire"), ...LEARN("keoni_7") },
  SAY("keoni", "\"Pops would have the whole row out in a canoe by now. Me, I stay where it's sand.\"", AT6("keoni", "fire")),
  { when: AT6("keoni", "fire"), ...LEARN("keoni_dislike_7") },
  SAY("keoni", "\"Morning after a bonfire. Everybody's got sand somewhere they didn't put it. I've swept three porches and found one shoe.\"", (s) => WHERE("keoni", s) !== "fire"),
], [SAY("keoni", "\"Last one's yours. Don't tell Mama.\"")]);

TALK("keoni", "town", [
  TXT("Keoni sits on an upturned crate outside the half-door of the boat shed behind the Design Lab, sanding a little wooden tray. The door is bolted. Something inside is ticking.", AT6("keoni", "shop")),
  SAY("keoni", "\"Saturdays I work out of Chuck's shop. He likes my boxes better than most people's cards and says so in front of the class.\" A wince. \"Embarrassing for the class.\"", AT6("keoni", "shop")),
  { when: AT6("keoni", "shop"), ...LEARN("keoni_x_chuck_workshop") },
  SAY("keoni", "\"Town day! Did you find the Sleeve & Binder? Don't pay for a deck box in there. Bring me a cigar tin and I'll make you one.\"", (s) => WHERE("keoni", s) !== "shop"),
  { when: (s) => WHERE("keoni", s) !== "shop", ...LEARN("keoni_5") },
  { choice: [
    { text: "\"You'd really make me a box?\"", steps: [
      SAY("keoni", "\"Bring me the tin.\" He grins. \"Things used till they wear out. That's the good stuff.\""),
      LEARN("keoni_like_6"),
      { flag: "keoni_box_offer" }, NOTE("keoni", "Offered to make you a deck box out of an old tin, if you bring him one."), AFF("keoni", 1, "You took him up on the box.") ] },
    { text: "Leave him to it.", steps: [
      SAY("keoni", "\"Later, then.\" Back to the sanding.") ] } ] }
], [SAY("keoni", "\"Tin. Any tin. Not a sardine one.\"")]);

TALK("keoni", "beach", [
  TXT("Keoni sits on a driftwood trunk well back from the water, building a table for the towel duels out of an old door and two crates.", AT6("keoni", "cove")),
  SAY("keoni", "\"Commons invited everybody, so somebody had to make tables.\" He looks out to where the water turns dark blue. \"I'm not a deep-water guy. Funny, for a canoe builder's kid.\"", AT6("keoni", "cove")),
  { when: AT6("keoni", "cove"), ...LEARN("keoni_6", "keoni_dislike_7") },
  SAY("keoni", "\"Beach day done. Half the row's red as a fire truck. I've put the aloe on Mama's porch. Tell your roommate. The quiet one.\"", (s) => WHERE("keoni", s) !== "cove"),
], [SAY("keoni", "\"Mind the cards. Somebody's got to.\"")]);

TALK("keoni", "week2", [
  SAY("keoni", "\"Week two. Thirty-two slips for the boiler now. Thirty-two. I'm doing them as a ballad.\""),
  LEARN("keoni_3", "keoni_x_rhyme_slips"),
  SAY("keoni", (s) => INSP(s) === 0 ? "\"Room inspection Sunday. The big guy with the lantern and Mama with the spoon. Tidy under the bed. Tavi looks under beds.\"" : INSP(s) === 1 ? "\"Inspection's today, eleven o'clock. Under the bed. I'm serious. Tavi looks under beds.\"" : "\"Inspection's done. Nobody's bunk fell down while I was watching. That's my whole report.\""),
  { when: (s) => INSP(s) < 2, ...LEARN("tavita_1") },
], [SAY("keoni", "\"Eleven o'clock, gang. Plywood.\"")]);

// ══ TAVITA ══
TALK("tavita", "evening1", [
  TXT("A brass storm lantern comes along the boardwalk, swinging low. Behind it walks Tavita, trimming the wick with his thumb as he goes."),
  SAY("tavita", "\"First night. Everybody's too excited to sleep and too tired to know it.\" He lifts the lantern to look at your face, not unkindly. \"You did your placements. Good. Then you've earned a bed. Go and use it.\""),
  SAY("tavita", "\"Same list for the Tower as for the Row. If I'm not looking under a white collar's bed, I'm not looking under yours.\""),
  LEARN("tavita_3", "tavita_dislike_2"),
  NOTE("tavita", "Carries a brass storm lantern on evening rounds and trims the wick himself."),
  LEARN("tavita_6"),
], [SAY("tavita", "\"Bed. I'll still be here in the morning.\"")]);

TALK("tavita", "day2", [
  TXT("In the gym at dawn Tavita is pushing a sled stacked with weights across the floor, slowly, like a man moving a house.", AT6("tavita", "gym")),
  SAY("tavita", "\"Conditioning. I played prop for my province's under-eighteens. The body doesn't forget it wants to be pushed.\"", AT6("tavita", "gym")),
  { when: AT6("tavita", "gym"), ...LEARN("tavita_5") },
  TXT("Tavita walks the gravel paths of the Quad with his storm lantern, saying good night to every bench, occupied or not.", AT6("tavita", "rounds")),
  { when: AT6("tavita", "rounds"), ...LEARN("tavita_6") },
  SAY("tavita", "\"Your name's on the board now. That's a big day. Mind it doesn't eat you.\" He considers you. \"Have you eaten?\""),
  LEARN("tavita_x_have_you_eaten"),
  { choice: [
    { text: "\"Not yet.\"", steps: [
      SAY("tavita", "\"Then that's the first thing. Mama's. Then the board.\" He says it the way other people give directions."),
      AFF("tavita", 1, "You told him the truth about dinner.") ] },
    { text: "\"Yes.\" (You haven't.)", steps: [
      TXT("He goes very quiet. It is somehow much worse than shouting."),
      LEARN("tavita_dislike_1"),
      SAY("tavita", "\"All right.\" Gently. \"Mama's is open till half past ten. If you happen to be passing.\""),
      AFF("tavita", -1, "You lied to him about something small.") ] } ] }
], [SAY("tavita", "\"Eaten? Good. Bed by eleven.\"")]);

TALK("tavita", "classes", [
  SAY("tavita", "\"First week of lectures. Yesterday I carried a second-year to the infirmary because he wouldn't wake up. He was just tired.\" A slow smile. \"Nurse Moreau told me to sit down. She's the only one who tells me to sit down.\""),
  LEARN("tavita_x_moreau_sit"),
  SAY("tavita", "\"A slip is cheaper than a stretcher. I learned that the dear way.\""),
  LEARN("tavita_x_dear_way"),
], [SAY("tavita", "\"Morning. Eat breakfast. It's free and it's there.\"")]);

TALK("tavita", "club_fair", [
  TXT("Tavita stands at the edge of the Club Fair with his arms folded, nearly the size of a stall himself, watching a megaphone go past in a first-year's hand.", AT6("tavita", "fair")),
  SAY("tavita", "\"Doors and floors are mine. The shouting is Pilar's.\" The megaphone squawks. \"That stall with three causes. First one's free.\"", AT6("tavita", "fair")),
  { when: AT6("tavita", "fair"), ...LEARN("tavita_habit", "tavita_2") },
  SAY("tavita", "\"Thursday session. I read the inspection list out loud. The vice-president hates that.\" He shrugs, enormous. \"Same list for the Tower as for the Row, read the same way, out loud.\"", AT6("tavita", "session")),
  { when: AT6("tavita", "session"), ...LEARN("tavita_x_reads_list_aloud", "sebastian_x_resents_list", "tavita_3") },
  SAY("tavita", "\"Club Fair's done, everybody signed up for something, and nobody fell in the fountain.\" He raises the lantern. \"Good day. Bed by eleven.\"", AT6("tavita", "rounds")),
  SAY("tavita", "\"Morning after the fair. Nobody fell in the fountain. Somebody tried.\" He sets the sled down. \"Have you eaten?\"", AT6("tavita", "gym")),
  { when: AT6("tavita", "gym"), ...LEARN("tavita_x_have_you_eaten") },
], [SAY("tavita", "\"Same list. Out loud.\"")]);

TALK("tavita", "bonfire", [
  TXT("Tavita sits on the biggest log by the fire with his lantern unlit beside him and a plate balanced on his knee: second helpings, with the third already in view."),
  SAY("tavita", "\"Doors and fire are mine tonight. Nobody climbs the rocks, nobody drinks on them, and everybody walks a first-year home.\" He looks at you. \"You're a first-year. Somebody walks you home.\""),
  LEARN("tavita_dislike_4", "tavita_like_4", "tavita_like_3"),
  { choice: [
    { text: "\"Then I'll walk somebody else home too.\"", steps: [
      SAY("tavita", "\"Good man.\" A slow nod, as if a slip had been torn up somewhere. \"That's the rule I like best.\""),
      AFF("tavita", 1, "You offered to walk a first-year home.") ] },
    { text: "\"I can walk myself.\"", steps: [
      SAY("tavita", "\"Everybody can. That isn't the rule.\" He goes back to his plate.") ] } ] }
], [SAY("tavita", "\"Rocks: no. Water: Sunny's. Home: together.\""), LEARN("sunny_1")]);

TALK("tavita", "town", [
  TXT("Tavita stands at the gate of the old customs yard with his storm lantern lit, though the lanterns overhead make it pointless. He says good evening to everybody who comes in.", AT6("tavita", "market")),
  SAY("tavita", "\"Last cart back is half past nine. The gate shuts at ten. I'll be on the last cart, counting heads.\"", AT6("tavita", "market")),
  TXT("Tavita has the end of Mama's long table and a plate of rice in front of him the size of a hubcap.", AT6("tavita", "kitchen")),
  SAY("tavita", "\"Four years at this table. I turned Rare Hall down twice. People think it's a statement.\" He lifts his spoon. \"It's the rice.\"", AT6("tavita", "kitchen")),
  { when: AT6("tavita", "kitchen"), ...LEARN("tavita_4") },
], [SAY("tavita", "\"Half past nine. Last cart. Count yourself.\"")]);

TALK("tavita", "beach", [
  TXT("Tavita stands knee-deep in the shallows with his sash off for once, throwing a rugby ball to a row of first-years who drop it one after another."),
  SAY("tavita", "\"Catch with the hands, not the face.\" Another one drops it. \"Beach day. The rocks are mine: nobody up there with a drink. The water's Sunny's.\""),
  LEARN("tavita_dislike_4", "tavita_5", "sunny_1", "sunny_x_beach_lifeguard"),
  SAY("tavita", "He lobs the ball to you, gently, from very far away. \"Your turn. Hands.\""),
], [SAY("tavita", "\"Hands. Good. Better than the last one.\"")]);

TALK("tavita", "week2", [
  TXT("Tavita is at the end of Mama's table, Sunday plate in front of him, reading the week's lost-property list.", AT6("tavita", "kitchen")),
  SAY("tavita", (s) => INSP(s) === 0 ? "\"Inspection's on Sunday. I look under every bed on the Row and every bed in the Tower. Same list.\"" : INSP(s) === 1 ? "\"Inspection at eleven. Every bed on the Row, every bed in the Tower. Same list.\" He finishes his rice. \"Go and look under yours.\"" : "\"Inspection's done for the term. Everybody still in their own bed by morning. That's all I want.\""),
  LEARN("tavita_3"),
  SAY("tavita", "\"Second week's when people stop being new and start being late.\" He taps the slip pad in his breast pocket. \"First one's free. Remember that it was free.\"", (s) => s.day >= 8),
  { when: (s) => s.day >= 8, ...LEARN("tavita_habit", "tavita_2") },
], [SAY("tavita", "\"Have you eaten? Then go on.\"")]);

// ══ BRANT ══
TALK("brant", "day2", [
  TXT("Brant leans on the edge of the ladder board's railing as if it belonged to him, watching the first-years look for their names.", AT6("brant", "board")),
  TXT("Brant has a table to himself under the terrace awnings, feet up on the second chair.", AT6("brant", "terr")),
  TXT("Brant leans in the passage up to the Rare common room, so that anybody going up has to ask.", AT6("brant", "lobby")),
  SAY("brant", (s) => "\"Nice binder, " + RANKNAME(s) + ". Be a shame if it had a page missing.\" He waits a beat. \"Relax. It's a joke.\""),
  LEARN("brant_habit", "brant_1"),
  { choice: [
    { text: "\"Hilarious.\" Walk on.", steps: [
      SAY("brant", "\"Gray collars. No sense of humor.\" He lets you go, but somehow it is you who has to step round him.") ] },
    { text: "Laugh along.", steps: [
      SAY("brant", "He grins, pleased, and claps your shoulder a little too hard. \"See? You get it. You'll do fine here.\""),
      AFF("brant", 1, "You laughed at his joke.") ] },
    { text: "\"Touch my binder and find out.\"", steps: [
      TXT("For half a second something goes flat behind his grin. Then the grin comes back."),
      SAY("brant", "\"Easy. Easy. It's a joke.\" But he remembers your face. You can watch him do it."),
      TELL("brant", "rowan_x_defied_brant"),
      AFF("brant", -1, "You stood up to him.") ] } ] }
], [SAY("brant", (s) => "\"" + RANKNAME(s) + ". Still here.\"")]);

TALK("brant", "classes", [
  TXT("Brant has his table on the terraces at lunch, shuffling a deck box of cards that look too good for it."),
  SAY("brant", "\"I'll play anybody for anything. I don't lose to gray collars.\" He looks at you as if pricing something. \"Not today, though. Today I'm eating.\""),
  LEARN("brant_7", "brant_dislike_6"),
], [SAY("brant", "\"Eating. Go away.\"")]);

TALK("brant", "club_fair", [
  SAY("brant", "\"Clubs.\" He watches the fair as if it were a zoo. \"Knitting for losers. The only club that matters is the Battle Team, and they haven't got a stall, have they? They don't need one.\"", AT6("brant", "fair")),
  SAY("brant", "He looks over his shoulder first. \"Tann's a mascot. The Captain's dog. Somebody should say it.\" Having said it, quietly, he looks over his shoulder again."),
  LEARN("brant_dislike_1", "brant_3"),
], [SAY("brant", "\"What? Nobody heard that.\"")]);

TALK("brant", "town", [
  TXT("Brant leans against the window of the Sleeve & Binder, blocking half of it, a deck box so new the hinge still squeaks."),
  SAY("brant", (s) => "\"First time in town, " + RANKNAME(s) + "? Singles in there cost more than your bungalow. Tell you what. You need a card, you come to me. Call it a loan.\" The early laugh. \"Call it tuition.\""),
  LEARN("brant_1"),
  { choice: [
    { text: "\"No thanks.\"", steps: [
      SAY("brant", "\"Your loss.\" He shrugs, already looking past you at the next gray collar.") ] },
    { text: "\"And what's the interest on a loan from you?\"", steps: [
      SAY("brant", "\"Smart.\" The grin stays. His eyes don't. \"Too smart. Smart gets noticed.\""),
      NOTE("brant", "Offers first-years 'loans' of cards. Calls it tuition."), AFF("brant", -1, "You saw through his loan.") ] } ] }
], [SAY("brant", "\"Offer stands. Tuition.\"")]);

TALK("brant", "week2", [
  SAY("brant", (s) => "\"First sheet's out. You moved, " + RANKNAME(s) + ". Up, down, I don't care.\" He taps the chain at his throat. \"I just like knowing the numbers.\""),
  SAY("brant", "\"Trading's legal. Ask anybody. Ask the vice-president.\" Behind him, at the next table, a first-year is holding a binder with a gap in it."),
  LEARN("brant_1"),
], [SAY("brant", "\"Numbers. I like numbers.\"")]);

// ══ CHUCK ══ (kein Duell vor Tag 15)
TALK("chuck", "day2", [
  TXT("Outside the bolted half-door of the boat shed behind the Design Lab, Chuck sits on a lobster pot in his sandals, sorting a shoebox of old sketches into three piles that follow no rule anybody else could name."),
  SAY("chuck", "\"Orientation! Did they tell you about me? Founder, honorary lecturer, gloriously unreliable.\" He points the mug at you. \"The last one is the only true bit.\""),
  SAY("chuck", "\"A card isn't a picture of a thing. It's a promise somebody made about a thing. Write that down. No, don't. You'll lose it. Remember it. Better.\""),
  LEARN("chuck_x_card_is_promise"),
], [SAY("chuck", "\"Still here? Good. The kettle's thinking about it.\"")]);

TALK("chuck", "classes", [
  TXT("On the boathouse slipway Chuck is redoing every knot on a row of kayaks, one after another, muttering about whoever tied them."),
  SAY("chuck", "\"Who taught this island to tie a cleat hitch? Whoever it was, I hope they're happy, wherever they've drifted to.\" He finishes one with a snap. \"Lectures, yes. I give the odd one on Thursdays, when I remember it's Thursday.\""),
  SAY("chuck", "\"Balanced? Nothing alive is balanced. I want it fair. Different word. That one you can write down.\""),
  LEARN("chuck_x_fair_not_balanced"),
  NOTE("chuck", "Was a deckhand before he was a designer, and reties every knot he sees tied wrong."),
  LEARN("chuck_2", "chuck_like_5"),
], [SAY("chuck", "\"Over, under, through. Again. No, the other over.\"")]);

TALK("chuck", "club_fair", [
  TXT("Chuck drifts through the Club Fair with his mug, signing up for everything: the astronomy club, the gardening club, a first-year's petition, twice, in two different inks.", AT6("chuck", "fair")),
  SAY("chuck", "\"When Tarleinn and I crossed the Sandlands—no, stay, this is relevant—we had one canteen and a deck of forty. Guess which one we rationed.\""),
  { think: "Tarleinn. My online handle. He can't possibly know that. He's just telling a story." },
  LEARN("chuck_x_tarleinn"),
  SAY("chuck", "He waits, delighted, for an answer you don't have. \"Exactly! Clubs are just like that.\" And he is off before you can ask how.", AT6("chuck", "fair")),
  SAY("chuck", "\"Did you join a club? I joined seven. I'll go to none of them and they'll all forgive me, which is the great privilege of being old and on a plaque.\"", (s) => WHERE("chuck", s) !== "fair"),
], [SAY("chuck", "\"The canteen, obviously. You can't drink a deck. We tried.\"")]);

TALK("chuck", "bonfire", [
  TXT("The Quad is gray and empty except for Chuck, walking the gravel paths in a long rumpled tweed coat, talking quietly to nobody in particular. He stops when he sees you."),
  SAY("chuck", "\"Early bird. Or a late one. I heard the Commons singing last night all the way up at the workshop. Terrible. Wonderful. Somebody had a voice like a foghorn.\""),
  SAY("chuck", "\"I don't sleep much. Old men and lighthouses.\" The voice drops, short, and comes straight back up. \"Go and get breakfast before the Tower eats it all.\""),
  NOTE("chuck", "Sleeps badly and walks the campus before dawn, talking to nobody in particular."),
  LEARN("chuck_6"),
], [SAY("chuck", "\"Breakfast. Go. I'm only talking to the fountain.\"")]);

TALK("chuck", "town", [
  TXT("On the harbor quay Chuck is down on one knee retying a fishing boat's mooring line, while the fisherman who tied it stands over him, arguing and losing."),
  LEARN("chuck_2"),
  SAY("chuck", "\"Hands don't forget.\" He tugs the line tight. \"First Saturday in town! Have you had the fried squid from the cart by the steps? No? Good. Don't. Have the bread.\""),
  SAY("chuck", "\"People will tell you where I get my ideas. Don't believe any of them. Don't ask an old man where he gets his ideas, either. He might tell you, and then where would we both be?\""),
], [SAY("chuck", "\"The bread. Trust an old sailor about bread.\"")]);

TALK("chuck", "week2", [
  SAY("chuck", "\"A week! You've survived a week. I never survived my first week anywhere. I just kept turning up.\""),
  SAY("chuck", (s) => "\"" + (s.day === 8 ? "A week from today" : "Monday") + ", three o'clock, my door is open. Tea, a story, and anybody who wants a game against the Founder can have one. Bring a silly ante.\" He winks. \"I play terribly and cheat worse.\"", (s) => s.day < 15),
  { when: (s) => s.day < 15, ...LEARN("chuck_x_story_hour", "chuck_like_6") },
  SAY("chuck", "\"Mondays at three. You know where the kettle is. It's shaped like a dragon, so you can't miss it.\"", (s) => s.day >= 15),
  { when: (s) => s.day >= 15, ...LEARN("chuck_x_story_hour") },
  { when: (s) => s.day < 15, choice: [
    { text: "\"Could we play now?\"", steps: [
      SAY("chuck", "\"Now? No, no. Now I'm busy being mysterious.\" He pats the bolted door. \"Monday. I'll still be mysterious, but with tea.\""),
      { flag: "chuck_story_hour_told" }, NOTE("chuck", "Opens his workshop on Mondays at three, from the fifteenth: tea, a story, and games against the Founder for a silly ante.") ] },
    { text: "\"What counts as a silly ante?\"", steps: [
      SAY("chuck", "\"A button. A promise to sing. A biscuit, broken exactly in half.\" Deeply serious. \"Never money. Money makes people play like accountants.\""),
      LEARN("chuck_dislike_2"),
      { flag: "chuck_story_hour_told" }, NOTE("chuck", "Opens his workshop on Mondays at three, from the fifteenth: tea, a story, and games against the Founder for a silly ante."),
      AFF("chuck", 1, "You asked about the ante, not the stakes.") ] } ] },
], [SAY("chuck", "\"Monday. Three. A silly ante. Tell your friends.\"")]);

// ══ Stufe „tod“ (Tag nach Truth or Dare): eigene Zeile für Keoni und Tavita, sonst die Szene der eigentlichen Stufe ══
const TODSAY = {
  keoni: [
    SAY("keoni", "\"Somebody was down at the pit last night till way past eleven.\" He doesn't ask who. \"I knocked on the post. The post lost.\""),
    SAY("keoni", "\"Next time, sit at the far end, by the rocks. Sound carries off the water. I'm not writing anybody up.\" A wince. \"Tavi might.\""),
    LEARN("keoni_4"),
  ],
  tavita: [
    SAY("tavita", "\"Bonfire pit. Gone midnight. Last night.\" He doesn't ask whether you were there. He waits."),
    { choice: [
      { text: "Own up plainly: you were there.", steps: [
        SAY("tavita", "\"Thank you for not making me ask twice.\" He holds up one finger. \"First one's free. Second one's a slip. Third one, you and me have a cup of tea with Mama, and nobody enjoys that.\""),
        LEARN("tavita_habit", "tavita_2", "tavita_like_1"),
        TELL("tavita", "rowan_x_at_truth_or_dare"),
        AFF("tavita", 1, "You told him the truth plainly."), { flag: "tavita_tod_warned" } ] },
      { text: "\"I don't know what you mean.\"", steps: [
        TXT("He goes very quiet, and stays quiet for long enough that you hear the sea."),
        LEARN("tavita_dislike_1"),
        SAY("tavita", "\"All right.\" Gently. \"Then this is the free one, for somebody. Whoever it was.\""),
        AFF("tavita", -1, "You lied to him."), { flag: "tavita_tod_warned" } ] } ] },
  ],
};
const G6 = ["baraka", "sebastian", "felix", "gani", "lucas", "tariq", "keoni", "tavita", "brant", "chuck"];
const BASE = ["post_placement", "evening1", "day2", "classes", "club_fair", "bonfire", "town", "beach", "week2"];
const SC = STORY.scenes || {};
const has = (k) => !!(SC[k] || (typeof STORY.scenes === "object" && STORY.scenes[k]));
for (const id of G6) {
  const own = TODSAY[id], F = "talk_" + id + "_tod_seen", steps = [];
  if (own) steps.push({ when: (s) => !!s.flags["met_" + id] && !s.flags[F], jump: "own" });
  BASE.forEach((e, i) => {
    let k = null; for (let j = i; j >= 0 && !k; j--) if (has("talk_" + id + "_" + BASE[j])) k = "talk_" + id + "_" + BASE[j];
    if (k) steps.push({ when: (s) => EP0(s) === e, scene: k });
  });
  steps.push({ end: true });
  if (own) steps.push({ label: "own" }, ...own, { flag: F }, { time: 5 }, { end: true });
  scene("talk_" + id + "_tod", { steps });
}
})(defineWorld, defineScene);
</script>
