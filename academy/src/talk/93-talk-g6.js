<script>/* 93-talk-g6.js */
// GESPRÄCHSSTUFEN, GRUPPE 6 (Rahmen: 06-talk.js, 99-talk-route.js): obere Jahrgänge Baraka, Sebastian, Felix, Gani, Lucas,
// Tariq, Keoni, Tavita, Brant – und Chuck. Rowan kennt keinen von ihnen von Tag 1 (Fähre, Insel): Beim ersten Ansprechen,
// egal in welcher Stufe, stellt sich die Figur vor (INTRO, MET, Notiz); danach folgt der Text der Stufe.
//   Szenen: talk_<id>_<stufe> (TALK unten). Erneutes Ansprechen derselben Stufe: Flag talk_<id>_<stufe>_seen → an Tag 1 eine kurze
//   andere Zeile, ab Tag 2 reihum eine Zeile aus CHAT[id] (Smalltalk, Tipps, wo jemand ist; siehe SITUATIONSMODUS unten).
//   Ab Tag 2 sind die Gespräche vor allem situativ (Lage, Tipps, Smalltalk). Persönliches darf weiter vorkommen (LEARN, eigene
//   Antwortoption „Ask about …“), bevorzugt aus vorhandenen, noch offenen Fakten der Master-Liste
//   (python3 tools/knowledge_report.py --open --char <id>), statt neue Fakten zu erfinden.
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
const FIRE_END = (s) => TODN(s) ? 21.75 : 23;           // Bonfire Mixer bis 23 Uhr; am Truth-or-Dare-Abend (Tag 3) gehört die Pit ab 21:45 Fiona
const MIN = (v, s) => Math.round((typeof v === "function" ? v(s) : v) * 60);
const cap = (t) => String(t).split("-").map(w => w.charAt(0).toUpperCase() + w.slice(1)).join("-");
// Rowans Platz auf der Tafel als Spitzname (Brant): 130 → "One-Thirty", 107 → "One-Oh-Seven"; ohne Rang "Wildcard"
const RANKNAME = (s) => { const n = s && s.vars && s.vars.ladder; if (!n) return "Wildcard"; if (n < 100) return cap(WORDS(n));
  const r = n - 100; return "One-" + (r === 0 ? "Hundred" : r < 10 ? "Oh-" + cap(WORDS(r)) : cap(WORDS(r))); };
const PL = (s) => PLACEMENT(s);
const INSP = (s) => s.day < 14 ? 0 : (s.day === 14 && s.minutes < 760) ? 1 : 2;   // Room inspection Tag 14 (Sonntag), 11:00, Ergebnis 12:40
const RANKWORDS = (s) => { const n = s && s.vars && s.vars.ladder; return !n ? "the bottom block" : n === 100 ? "a hundred" : n > 100 ? "a hundred and " + WORDS(n - 100) : WORDS(n); };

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
  ["gani", "fair", "quad", ["campus_core", 38, 26], ["club_fair"], DAY(3), 14.5, 17],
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
    { text: "A very tall upper-year with a swimmer's shoulders, a red first-aid bag on a strap across his chest and both thumbs hooked in the strap, looks at how you are standing before he looks at your face." },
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
    { text: "A slight second-year in a black jacket zipped to the throat has one gloved hand raised as if calling a cue, a single-ear headset pushed up onto his temple and two rolls of gaffer tape, one black and one glow-yellow, hanging from a belt loop." },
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
    { text: "A lean second-year in a gold jacket with the cuffs rolled stands by the nearest shelf as if he owned it, one hand on his hip and a pair of white cotton gloves dangling from the other. He is grinning, and one eyebrow is already up." },
    { say: "tariq", alias: ALIAS("tariq"), text: "\"New face. You're after a book, a binder, or proof that the archive is haunted.\" He tosses you a pair of gloves. \"Tariq. Gloves on, pencils only. Which one was it?\"" },
    MET("tariq", "Tariq Aziz"),
    NOTE("tariq", "Second-year Game Design, Rare Hall. Work-study archivist in the card archive; knows its shelves better than the staff and makes everyone wear gloves."),
    LEARN("tariq_1", "tariq_2"),
  ],
  keoni: [
    { text: "A wiry upper-year in a backwards teal cap and a gold jacket with the sleeves cut off at the elbow has a canvas tool roll under one arm and eight numbered brass keys on a red cord round his neck. There is sawdust on him somewhere." },
    { say: "keoni", alias: ALIAS("keoni"), text: "\"That plank you just stood on. Did it go 'tock' or 'tunk'?\" He listens to the answer as if it matters. \"Tunk. Okay. Keoni. I'm steward of the row: keys, lock-outs, pink slips.\"" },
    MET("keoni", "Keoni Kahale"),
    NOTE("keoni", "Third-year Game Design from the Old Row. Steward of the first-year bungalow row: spare keys, lock-outs, repair slips, and the knock at eleven."),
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
    { text: "A wiry old man, bald and sun-browned, with bushy white eyebrows and a huge white mustache running into a short beard, is talking to nobody in particular, a mug of coffee in one quick, scarred sailor's hand and the other up in the air mid-story." },
    { say: "chuck", alias: ALIAS("chuck"), text: "\"—and that's why you never trust a bowline tied by a dragon. Oh! Hello. You're new. Everybody's new this week; it's wonderful.\" He beams. \"Chuck. I made the game, mostly by accident.\"" },
    MET("chuck", "Chuck Kaboom"),
    { choice: [
      { text: "\"Pleased to meet you, Mr. Kaboom.\"", steps: [
        { say: "chuck", text: "\"Oh, no. No, no, no.\" He shudders theatrically. \"Mr. Kaboom is a marketing department. Sir is a man who owes money. Chuck.\"" }, LEARN("chuck_dislike_1") ] },
      { text: "\"I'm in the Commons, sadly. I'm hoping to move up to one of the nicer dorms.\"", steps: [
        { say: "chuck", text: "\"Sadly!\" The mustache droops a full centimeter. \"The Commons has the best kitchen and the oldest fire on this island. I'd move down if they let me.\"" },
        { text: "He goes back to his coffee, and for a moment the twinkle has to be fetched from somewhere further off." },
        LEARN("chuck_dislike_5"),
        AFF("chuck", -1, "Wanted to move up from the Commons.") ] },
      { text: "\"Pleased to meet you, Chuck.\"", steps: [
        { say: "chuck", text: "\"There! First try. You'll go far. Farther than my parrot, and he had wings.\"" }, AFF("chuck", 1, "You called him Chuck.") ] } ] },
    NOTE("chuck", "The Founder: Chuck Kaboom, creator of Pixel Parties and honorary lecturer in Card Design. Wants to be called Chuck. Tells stories from the game world as if he'd been there."),
    LEARN("chuck_1"),
  ],
};


// ══ SITUATIONSMODUS AB TAG 2 (Wunsch des Autors) ══
// Tag 1 (post_placement, evening1): die Gespräche dürfen noch Neues erzählen (LEARN), reagieren auf die Placements und sagen, was
// morgen ansteht (Board 07:45 auf dem Quad, Orientation 09:00 im Lecture Hall). Ab Tag 2 stehen Lage, Smalltalk (Wetter, Board,
// Clubs, Battle Team, Karten) und leise Hinweise im Vordergrund: der nächste Termin mit Zeit und Ort (NEXT/TIP) und, wo es passt, wo
// eine Figur gerade steht (SEEN). Persönliche Inhalte (Herkunft, Familie, Vorlieben, Geschichten) dürfen weiter vorkommen, im Hauptteil
// oder als eigene Antwortoption; neue Fakten nur sparsam, lieber offene Fakten der Master-Liste nutzen (Entlastung der Writer, Konsistenz).
// Wiederholte Besuche ab Tag 2: ROT(id, Zeilen) wählt reihum (s.vars["rot_<id>"]) eine der Zeilen, deren when gilt (CHAT[id] je Figur).
//   Eine Zeile darf learn: LEARN(…) tragen (Wissen, das genau diese Zeile verrät; z. B. die Gewohnheit einer Figur).
// STORY.g67 = { EV, NEXT, TIP, TIPSTEP, ROT, SEEN, up } nutzt auch 93-talk-g7.js (lädt danach).
// Termine – nur Wahres: Bibel calendar.EVENTS und RECURRING, 45-days.js, 91-ambient.js. Zeiten und Orte:
//   Tag 2  07:45 Board auf dem Quad (Santángel eröffnet 08:05) · 09:00 Orientation, Lecture Hall (11:00 Führungen ab dem Brunnen,
//          12:30 Mittag, Ende gegen 15:00) · Tag 3 Klassen (Glocke 08:40, Lore & History 09:00 Lecture Hall, Table Practicum 12:30
//          Trial Domes) · Tag 3 14:30–17:00 Club Fair am Brunnen (15:30 Vorführungen, Listen schließen 17:00; höchstens zwei Clubs)
//   Tag 5 Bonfire Mixer an der Commons-Feuerstelle nach dem Abendessen (Firelight Duels nach 20 Uhr, Muschel um 21 Uhr)
//   Tag 6 erster Stadtsamstag: Karren ab dem Haupttor stündlich 09–12 (abmelden in der Lodge), letzter Karren 21:30, Tor 22:00;
//          Night Market ab 18:00 im alten Zollhof · Tag 7 Beach Day, Driftwood Cove (Rettungsschwimmer 14–17, Volleyball 14:30,
//          Surfstunde 15:15) · Tag 8 07:45 erstes Wochenblatt am Board; 19:00 Judge Circle, Seminar Room 2B · Tag 9 18:30/19:00
//          Top-Deck-Premiere, Broadcast Studio · Tag 10 Gegenzeichnen am Clerk-Schalter 14–18 (sonst zehn Plätze Strafe)
//   Tag 11 Movie Night (19:30/20:00, Student Lounge) · Tag 13 Harbor Market Day (08:30–14:00), Field Section (Appell 11:00 Haupttor)
//   Tag 14 Zimmerkontrolle Commons 11:00, Ergebnis 12:40 · Tag 15 Founder's Story Hour 15:00 · Tag 16 Freshman-Cup-Übungsabend
//   (Terraces 18:30–21:15, Anmeldung bis Donnerstag) · Tag 17 Swim Meet · Tag 19/20 Freshman Cup.
//   Wiederkehrend: Night Market jeden zweiten Samstag (Tage wie in 93-talk-g7.js), Saturday Sanctioned (Sa 14 Uhr) und Friday Night
//   Draft (Fr 20 Uhr) im Sleeve & Binder, Judge Circle montags 19 Uhr, Story Hour montags 15 Uhr, Movie Night jeden zweiten Donnerstag.
// Bereiche: "c" Campus (Personal, obere Jahrgänge), "t" Stadt (Dex, Mika, Josie), "a" beide.
const G67 = STORY.g67 = (function () {
  const HM = (t) => { const p = t.split(":"); return (+p[0]) * 60 + (+p[1]); };
  const WDN = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
  const dow = (d) => ((d - 1) % 7 + 7) % 7;
  const up = (t) => String(t).charAt(0).toUpperCase() + String(t).slice(1);
  const MARKET = [6, 20, 34, 48, 62, 76, 90, 104, 111, 125, 139, 153, 167, 181, 195, 209];
  const eve = (r) => r === "today" ? "tonight" : r + " evening";
  const morn = (r) => r === "today" ? "this morning" : r + " morning";
  const aft = (r) => r === "today" ? "this afternoon" : r + " afternoon";
  // r: "today" | "tomorrow" | "on Friday"; n: läuft gerade
  const EV = [
    { id: "board", d: 2, a: "07:45", b: "08:30", k: "c", lid: "quad",
      t: (r, n) => n ? "The board's just put your year up on the Quad. Ranked counts from today: anyone within twenty places of you." : up(morn(r)) + " at a quarter to eight the board on the Quad puts your year up, and Orientation is at nine, in the Lecture Hall.",
      p: (r, n) => n ? "Pick your first game carefully." : "Have breakfast first. The Quad fills up before the eggs are gone." },
    { id: "orient", d: 2, a: "09:00", b: "14:00", k: "c", lid: "lecture_hall",
      t: (r, n) => n ? "Orientation runs till about two: tours by dorm from the fountain at eleven, lunch at half past twelve, then the second half." : "Orientation is " + r + " at nine, in the Lecture Hall: the Chancellor, the staff, the three majors, the ladder and the Charter. Then tours by dorm.",
      p: "Bring a pencil." },
    { id: "classes", d: 3, a: "08:40", b: "13:00", k: "c", lid: "lecture_hall",
      t: (r, n) => n ? "Classes are on: Lore and History in the Lecture Hall this morning, Table Practicum in the Trial Domes at half past twelve." : "Classes start " + r + ": first bell at twenty to nine, Lore and History at nine in the Lecture Hall, Table Practicum at half past twelve in the Trial Domes.",
      p: (r, n) => r === "today" ? "Two pencils." : "Check your timetable the night before." },
    { id: "fair", d: 3, a: "14:30", b: "17:00", k: "c", lid: "quad",
      t: (r, n) => n ? "The Club Fair's on round the fountain on the Quad till five. Demonstrations on the fountain steps at half past three." : "The Club Fair is " + r + " at half past two, round the fountain on the Quad. The sign-up sheets close at five.",
      p: "Two clubs is plenty, if you want your grades to survive." },
    { id: "bonfire", d: 5, a: "19:00", b: "22:00", k: "c", lid: "bonfire_pit",
      t: (r, n) => n ? "The bonfire's going down at the Commons pit. Firelight duels after eight, the talking shell at nine." : "The Commons Bonfire Mixer is " + eve(r) + " after supper, down at the pit on the Commons cove. All dorms welcome.",
      p: (r, n) => n ? "Somebody walks every first-year home." : "Firelight duels after eight. No holograms, just cards and sand." },
    { id: "town", d: 6, a: "09:00", b: "12:00", k: "a", lid: "main_gate",
      t: (r, n) => n ? "The carts to Port Mulligan are leaving the main gate on the hour till twelve. Sign out at the lodge." : "The first town Saturday is " + r + ": carts to Port Mulligan from the main gate, on the hour from nine till twelve. Sign out at the lodge.",
      p: (r, n) => n ? "Back by the last cart, half past nine." : "Last cart back at half past nine; the gate shuts at ten." },
    { id: "lastcart", d: 6, a: "12:00", b: "21:30", k: "a", lid: "main_street",
      t: () => "The Night Market opens on the old customs yard at six. The last cart back up the hill leaves Main Street at half past nine; the gate shuts at ten.",
      p: "" },
    { id: "sanctioned1", d: 6, a: "14:00", b: "17:00", k: "t", lid: "card_shop",
      t: (r, n) => n ? "Saturday Sanctioned is on at the back tables: eight players, single elimination." : "Saturday Sanctioned is " + r + " at two at the Sleeve & Binder: eight players, single elimination.",
      p: "A win there counts as an event win." },
    { id: "beach", d: 7, a: "13:00", b: "17:00", k: "c", lid: "beach_cove",
      t: (r, n) => n ? "Beach Day's on at Driftwood Cove: volleyball, towel tables, a lifeguard on the chair till five." : "Beach Day is " + aft(r) + " at Driftwood Cove, west of the bungalows: a lifeguard from two, volleyball at half past two, a surfing lesson at a quarter past three.",
      p: "Sunscreen. Every two hours." },
    { id: "sheet", d: 8, a: "07:45", b: "09:00", k: "c", lid: "quad",
      t: (r, n) => n ? "The first printed ladder sheet is up by the board on the Quad." : "The first printed ladder sheet goes up " + morn(r) + " at a quarter to eight, by the board on the Quad. A fresh one every Monday.",
      p: "" },
    { id: "circle1", d: 8, a: "19:00", b: "20:45", k: "c", lid: "classroom",
      t: (r, n) => n ? "The Judge Circle is meeting in Seminar Room 2B till a quarter to nine." : "The Judge Circle meets " + eve(r) + " at seven, in Seminar Room 2B. Newcomers welcome.",
      p: "Bring a ruling you got wrong." },
    { id: "topdeck", d: 9, a: "18:30", b: "19:40", k: "c", lid: "broadcast_studio", from: 4,
      t: (r, n) => n ? "The Top Deck's season premiere is on in the broadcast studio. On air at seven." : "The Top Deck's season premiere is " + eve(r) + ", live from the broadcast studio: doors at half past six, on air at seven.",
      p: "There's a studio audience." },
    { id: "movie1", d: 11, a: "19:30", b: "22:00", k: "c", lid: "student_lounge", from: 6,
      t: (r, n) => n ? "Movie Night's on in the Student Lounge till ten." : "Movie Night is " + eve(r) + " in the Student Lounge: seats from half past seven, the film at eight.",
      p: "Bring a cushion." },
    // Strandparty an der Cove (Bibel freya_first_friday, sichtbar ab Tag 9): nur Termin und Ort (Runde 10)
    { id: "cove12", d: 12, a: "20:30", b: "23:00", k: "c", lid: "beach_cove", from: 9,
      t: (r, n) => n ? "There's a beach party on at Driftwood Cove." : "There's a beach party at Driftwood Cove " + eve(r) + ", from half past eight. [[freya|A Commons girl]]'s putting it on.",
      p: "" },
    { id: "harbor", d: 13, a: "08:30", b: "14:00", k: "a", lid: "main_street", from: 8,
      t: (r, n) => n ? "Harbor Market Day is on along Main Street and the quay till two." : "Harbor Market Day is " + r + " on Main Street and the quay, half past eight till two. Carts from the main gate on the hour.",
      p: "Second-hand binders are cheap that day." },
    { id: "inspect", d: 14, a: "11:00", b: "12:40", k: "c", lid: "commons_beach", from: 10,
      t: (r, n) => n ? "Room inspection is going down the Commons row now. Results on the kitchen porch at twenty to one." : "Room inspection on the Commons row is " + r + " at eleven. Results on the kitchen porch at twenty to one.",
      p: "Look under the bed." },
    { id: "story1", d: 15, a: "15:00", b: "16:45", k: "c", lid: "chuck_workshop", from: 10,
      t: (r, n) => n ? "The Founder's Story Hour is on at Chuck's workshop behind the Design Lab." : "The Founder's Story Hour is " + r + " at three, at Chuck's workshop behind the Design Lab: tea, a story, then games against the Founder.",
      p: "Facts not guaranteed." },
    { id: "cupnight", d: 16, a: "18:30", b: "21:15", k: "c", lid: "duel_terraces", from: 8,
      t: (r, n) => n ? "Freshman Cup practice night is on, on the Duel Terraces. Registration's at the registrar's table." : "Freshman Cup practice night is " + eve(r) + " on the Duel Terraces, from half past six. Registration's at the registrar's table and closes on Thursday.",
      p: "First-years only, and it's free." },
    { id: "swim", d: 17, a: "14:30", b: "16:10", k: "c", lid: "pool", from: 10,
      t: (r, n) => n ? "The inter-dorm swim meet is on at the pool. Dorm relays at twenty to four." : "The inter-dorm swim meet is " + aft(r) + " at the pool: warm-up at half past two, dorm relays at twenty to four.",
      p: "They want timekeepers too." },
    { id: "cup", d: 19, a: "08:00", b: "15:00", k: "c", lid: "trial_dome",
      t: (r, n) => n ? "The Freshman Cup is on: Swiss rounds at the Trial Domes, standings at three." : "The Freshman Cup starts " + r + ": roster on the arena doors at eight, check-in at the Trial Domes at nine.",
      p: "First-years are excused from Friday's classes." },
    { id: "finals", d: 20, a: "14:00", b: "17:30", k: "c", lid: "great_arena",
      t: (r, n) => n ? "The Freshman Cup top eight are on the Great Arena stage. The final's at twenty to five." : "The Freshman Cup top eight play " + aft(r) + " on the Great Arena stage: doors at two, the final at twenty to five.",
      p: "" },
  ];
  // wiederkehrende Termine in den nächsten Tagen
  function REC(s) {
    const out = [];
    for (let d = s.day; d <= s.day + 3; d++) {
      const w = dow(d);
      if (MARKET.indexOf(d) >= 0 && d > 6) out.push({ id: "market" + d, d, a: "18:00", b: "23:00", k: "a", lid: "night_market",
        t: (r, n) => n ? "The Night Market's on in the old customs yard tonight." : "The Night Market is " + eve(r) + " on the old customs yard in Port Mulligan, from six.", p: "Mind the last cart back." });
      if (w === 5 && d > 6) out.push({ id: "sanctioned" + d, d, a: "14:00", b: "17:00", k: "t", lid: "card_shop",
        t: (r, n) => n ? "Saturday Sanctioned is on at the back tables." : "Saturday Sanctioned is " + r + " at two at the Sleeve & Binder: eight players, single elimination.", p: "A win there counts as an event win." });
      if (w === 4 && d >= 5) out.push({ id: "draft" + d, d, a: "20:00", b: "23:00", k: "t", lid: "card_shop",
        t: (r, n) => n ? "Friday Night Draft is on at the back tables." : "Friday Night Draft is " + eve(r) + " at eight at the Sleeve & Binder.", p: "The fee's the packs, and so is the prize." });
      if (w === 0 && d >= 15) out.push({ id: "circle" + d, d, a: "19:00", b: "20:45", k: "c", lid: "classroom",
        t: (r, n) => n ? "The Judge Circle is meeting in Seminar Room 2B." : "The Judge Circle meets " + eve(r) + " at seven, in Seminar Room 2B.", p: "Bring a ruling you got wrong." });
      if (w === 0 && d >= 22) out.push({ id: "story" + d, d, a: "15:00", b: "16:45", k: "c", lid: "chuck_workshop",
        t: (r, n) => n ? "The Founder's Story Hour is on at Chuck's workshop." : "The Founder's Story Hour is " + r + " at three, at Chuck's workshop behind the Design Lab.", p: "" });
      if (w === 3 && d >= 25 && (d - 11) % 14 === 0) out.push({ id: "movie" + d, d, a: "19:30", b: "22:00", k: "c", lid: "student_lounge",
        t: (r, n) => n ? "Movie Night's on in the Student Lounge." : "Movie Night is " + eve(r) + " in the Student Lounge, the film at eight.", p: "Bring a cushion." });
    }
    return out;
  }
  // NEXT(s, k, skip): der nächste Termin für Bereich k ("c"/"t") in höchstens drei Tagen; skip = Liste von Termin-Ids, die eine Szene
  // schon selbst nennt. Ein laufender Termin am Ort, an dem Rowan gerade ist, zählt nicht (man steht ja mittendrin).
  function NEXT(s, k, skip) {
    if (!s || !s.day) return null;
    const m = s.minutes || 0;
    const all = EV.concat(REC(s)).filter(e => (e.k === "a" || e.k === k) && s.day >= (e.from || 1) && e.d - s.day <= 3 &&
      (e.d > s.day || (e.d === s.day && m < HM(e.b))) && !(skip && skip.some(x => e.id.indexOf(x) === 0)) &&
      !(e.d === s.day && m >= HM(e.a) && e.lid === s.location));
    all.sort((x, y) => x.d - y.d || HM(x.a) - HM(y.a));
    const e = all[0]; if (!e) return null;
    const dd = e.d - s.day, r = dd === 0 ? "today" : dd === 1 ? "tomorrow" : "on " + WDN[dow(e.d)], now = dd === 0 && m >= HM(e.a);
    return { id: e.id, t: e.t(r, now), p: (typeof e.p === "function" ? e.p(r, now) : e.p) || "", now };
  }
  const q = (t) => "\"" + t + "\"";
  // TIP(id, k, tpl, skip): Zeile für einen Rotations-Pool; TIPSTEP: dasselbe als Schritt einer Szene
  const TIP = (k, tpl, skip) => ({ when: (s) => !!NEXT(s, k, skip), t: (s) => { const x = NEXT(s, k, skip); return x ? tpl(x, s) : ""; } });
  const TIPSTEP = (id, k, tpl, skip) => ({ say: id, when: (s) => !!NEXT(s, k, skip), text: (s) => { const x = NEXT(s, k, skip); return x ? tpl(x, s) : ""; } });
  // Wo steht eine Figur gerade? Nur Figuren, die Rowan kennt, nur echte Plätze der Karte, nicht dort, wo Rowan selbst ist.
  const PRON = { nathan: "he", baylee: "he", inya: "she", noor: "she", sunny: "she", livvie: "she", rana: "she", teobalt: "he", tomi: "he",
    freya: "she", odalys: "she", eloise: "she", pippa: "she", marit: "she", hedda: "she", ed: "he", fiona: "she", georgie: "she", mikoto: "he" };
  const PLACE = { infirmary: "in the infirmary", pool: "at the pool", gym: "in the gym", great_arena: "at the Great Arena", trial_dome: "at the Trial Domes",
    trial_dome_2: "at the Trial Domes", duel_terraces: "on the Duel Terraces", quad: "on the Quad", commons_kitchen: "in Mama's kitchen",
    commons_beach: "on the Commons boardwalk", commons_shore: "down on the Commons beach", bonfire_pit: "down at the bonfire pit", library: "in the library",
    card_archive: "in the card archive", student_lounge: "in the Student Lounge", design_lab: "in the Design Lab", cafeteria: "in the Mess",
    council_room: "in the council chamber", broadcast_studio: "in the broadcast studio", theatre: "at the Little Theater", lecture_hall: "in the Lecture Hall",
    boathouse: "down at the boathouse", beach_cove: "at Driftwood Cove", rare_lobby: "in the Rare Hall lobby", rare_common_room: "in the Rare Hall common room",
    main_gate: "at the main gate", spa: "at the spa", card_shop: "at the Sleeve & Binder", harbor: "down at the harbor", main_street: "on Main Street",
    night_market: "at the Night Market", cafe: "at Café Cantrip", bar: "at the Mulligan", greenhouse: "in the greenhouse", tide_pools: "at the tide pools" };
  const placeOf = (id, s) => {
    try {
      if ((s.flags || {})["follow_" + id]) return null;
      for (const [lid, loc] of Object.entries(STORY.world.locations)) for (const o of loc.objects || []) {
        if (o.sprite !== id) continue;
        const w = o.when, on = w == null ? true : typeof w === "function" ? !!w(s) : (typeof cmpCond === "function" ? !!cmpCond(s, w) : false);
        if (on) return lid;
      }
    } catch (e) {}
    return null;
  };
  const SEEN = (s, ids) => {
    for (const id of ids) {
      if (!(s.flags || {})["met_" + id] || !PRON[id]) continue;
      const lid = placeOf(id, s); if (!lid || lid === s.location || !PLACE[lid]) continue;
      return { id, n: "[[" + id + "|" + id + "]]", he: PRON[id], He: up(PRON[id]), at: PLACE[lid] };
    }
    return null;
  };
  // SEENL(ids, tpl): Pool-Zeile „X ist gerade …“
  const SEENL = (ids, tpl) => ({ when: (s) => !!SEEN(s, ids), t: (s) => { const x = SEEN(s, ids); return x ? tpl(x, s) : ""; } });
  // ROT(id, lines): Zeilen { t: Text oder (s) => Text, when?, n?: Erzähltext statt Rede, learn?: LEARN(…) } reihum; immer mindestens eine ohne when angeben
  const ROT = (id, lines) => {
    const key = "rot_" + id, L = (lines || []).map(l => typeof l === "string" || typeof l === "function" ? { t: l } : l);
    const cur = (s) => { const a = L.filter(l => { try { return !l.when || !!l.when(s); } catch (e) { return false; } }); return a.length ? a[((s.vars || {})[key] || 0) % a.length] : null; };
    const txt = (s) => { const c = cur(s); return !c ? "" : typeof c.t === "function" ? c.t(s) : c.t; };
    return [
      { say: id, when: (s) => { const c = cur(s); return !!c && !c.n; }, text: txt },
      { when: (s) => { const c = cur(s); return !!c && !!c.n; }, text: txt },
      { when: (s) => { const c = cur(s); return !!c && !!c.learn; }, run: (s) => { const c = cur(s); if (c && c.learn) [].concat(c.learn).forEach(x => x.run(s)); } },
      { run: (s) => { s.vars = s.vars || {}; s.vars[key] = (s.vars[key] || 0) + 1; } }
    ];
  };
  return { EV, NEXT, TIP, TIPSTEP, ROT, SEEN, SEENL, up, q, HM };
})();
const { TIP, TIPSTEP, ROT, SEENL, up: UP, q: Q } = G67;
const D2 = (s) => s.day >= 2;
const RANKED = (s) => !!(s.vars && s.vars.ladder) && s.day >= 2;
const NOINV = (s) => !KNOWS(s, "lilia_x_invite_only");       // „kein Stand, nur auf Einladung“ noch von niemandem gehört
const WET = (s) => !!(STORY.weather && STORY.weather.wet && STORY.weather.wet(s)), DRY = (s) => !WET(s);
const DAYTIME = (s) => s.minutes >= 600 && s.minutes < 1080;
// Freshman Cup (55h-freshman-cup.js): gewonnen bzw. unter den letzten acht; Zeilen dazu bis Tag 90
const CUPD = (s) => s.day >= 21 && s.day <= 90, CUPWON = (s) => CUPD(s) && !!s.flags.freshman_cup_won;
const CUP8 = (s) => CUPD(s) && !s.flags.freshman_cup_won && (s.vars || {}).cup_seed > 0 && (s.vars || {}).cup_st >= 11;
const QDONE = (id) => (s) => !!(STORY.quest && STORY.quest.done && STORY.quest.done(s, id));

// ── Wiederholte Besuche ab Tag 2: je Figur Smalltalk und Tipps, nach Zustand gewählt, reihum (ROT) ──
const HE = (id) => ({ nathan: 1, baylee: 1, ed: 1, teobalt: 1, tomi: 1, mikoto: 1 })[id] ? "him" : "her";
const CHAT = {
  baraka: [
    "\"Water. Whatever you're doing today, there isn't enough water in it.\"",
    TIP("c", (x) => Q(x.t) + " He hooks his thumbs in the bag strap. " + Q(x.p || "Eat before you go.")),
    SEENL(["sunny", "nathan", "baylee"], (x) => Q(x.n + " is " + x.at + " just now, if you're looking. I keep track of who's where. Occupational.")),
    { when: AT6("baraka", "inf"), t: "\"Quiet desk today. Quiet is my favorite diagnosis.\"" },
    { when: AT6("baraka", "pool"), t: "\"No running on the deck. I'm saying it to you so I don't have to say it to them.\"" },
    { when: AND(DRY, DAYTIME, (s) => WHERE("baraka", s) !== "pool"), t: "\"Hot again. The first-years drink coffee and wonder why they faint. It's the coffee.\"" },
    { when: WET, t: "\"Rain. Nobody faints in the rain. They run in it, on wet stone, in the wrong shoes. I've put the big tape out.\"" },
    { when: RANKED, t: (s) => "\"" + UP(RANKWORDS(s)) + " on the board, is it? Ranks move. Bodies move slower. Don't play six hours straight.\"" },
    { when: (s) => !s.flags.team_pick, t: "\"Half your year sits in the arena stands in the afternoons, watching the Battle Team. Sit up straight while you watch. Your back is listening.\"" },
    { when: (s) => !!s.flags.team_pick, t: "\"Half your year sits in the arena stands in the afternoons, watching you train. Sit up straight while they watch. Your back is listening. So is Coach Delgado.\"" },
  ],
  sebastian: [
    TIP("c", (x) => Q(x.t) + " A single dimple. " + Q(x.p || "I mention it so that nobody can say they weren't told.")),
    "\"The council sits on Mondays and Thursdays at two, in the chamber. Any student may attend. Almost none do, which is how the rest of us get our way.\"",
    "\"A calm day. Nobody has asked me for anything that isn't in the rules.\"",
    { when: RANKED, t: (s) => "\"" + UP(RANKWORDS(s)) + ". A respectable place to start from, and an even better one to leave.\"" },
    { when: (s) => !s.flags.team_pick, t: "\"The Battle Team's practice is closed. The stands are not. Sit in the stands, Wildcard. Being seen to watch is half of being seen.\"" },
    { when: (s) => !!s.flags.team_pick, t: "\"The captain's own pick. The council was delighted to hear of it.\" The dimple. \"Afterward. One prefers to be delighted beforehand, but I'm told she has never in her life filled in a form.\"" },
    { when: (s) => s.day >= 15, t: "\"A first-year told me this morning that I was unfair. I thanked him and gave him the form for it.\" A single dimple. \"He filled it in beautifully. I've kept a copy.\"" },
    { when: (s) => s.day >= 15, t: "\"I asked the president what was on Thursday's agenda. She told me it would be on the agenda.\" He straightens his sash, which was straight. \"She's very efficient.\"" },
    { when: AND((s) => s.day >= 15, WD), t: "\"Two boys in the corridor were about to be very loud. I asked each of them, separately, what the other one would say. They're having tea now.\" For once he looks simply pleased." },
    { when: CUPWON, t: "\"The Freshman Cup. My congratulations.\" Warmly, and he means it for very nearly the whole sentence. \"And in a gray collar. How very fresh.\"" },
    { when: CUP8, t: "\"The last eight. Very creditable.\" A pause, exactly long enough. \"I had allowed for the last sixteen. I've corrected my notes.\"" },
  ],
  felix: [
    { when: (s) => s.minutes >= 900 && s.minutes < 1080, t: "\"The light's gone yellow. It does that at four. Everything looks like an old photograph for twenty minutes.\"" },
    { when: (s) => s.minutes >= 1080, t: "\"Lamplight. Everybody looks like a painting of themselves.\"" },
    TIP("c", (x) => Q(x.t) + " He writes the time on the back of your hand in green before you can stop him. \"There. Now you'll remember.\""),
    { when: (s) => WD(s) && s.minutes >= 900 && s.minutes < 1080, t: "\"The Battle Team's in the arena again. All that red under the lights. Somebody should paint it. Not me. I'd get the reds wrong.\"" },
    "\"Look at the art on your cards sometime, not the numbers. Somebody stayed up all night on every one of them.\"",
    SEENL(["eloise", "pippa"], (x) => Q(x.n + "'s " + x.at + ", if you're looking. Go and look at the color of the light there.")),
    { when: (s) => s.day <= 14, t: "\"Everybody's talking about the ladder board. I keep looking at the lettering. It's beautiful. Nobody else notices.\"" },
    { when: (s) => s.day > 14, t: "\"Nobody looks at the ladder board anymore. They look at one line of it and go. The rest is getting lonely. I've started reading it top to bottom, to be fair to it.\"" },
  ],
  gani: [
    "\"Standing by.\" A beat. \"Sorry. Habit. Hello.\"",
    TIP("c", (x) => Q(x.t) + " Into the headset: \"Copy.\" To you: " + Q(x.p || "Early is on time.")),
    "\"The arena rig runs every weekday afternoon for the Battle Team. Three-story Heroes, and they stopped looking up at them years ago.\"",
    "\"If your table flickers in ranked, it's the lens, not you. Tell Prof. Helical. He likes to know.\"",
    "\"Quiet day on the rig. Quiet is the goal. Loud is somebody else's fault. Usually mine.\"",
    { when: AT6("gani", "arcade"), t: "\"Still not playing.\"" },
    { when: CUPWON, t: "\"Cup final. When you won, the house lights came up two seconds late.\" He checks that nobody's listening. \"They're never late. I thought you might want the two seconds.\"" },
    { when: CUP8, t: "\"When you went out of the Cup, I faded your Heroes slowly. The default just drops them.\" A beat. \"It's one slider. Nobody asked. I thought you should have the slow one.\"" },
  ],
  lucas: [
    "\"No rush. Truly.\"",
    TIP("c", (x) => Q(x.t) + " He says it gently, as if it might be bad news. " + Q(x.p || "No rush, though.")),
    "\"If you play ranked on the Terraces, call the result to [[zeynep|the duty clerk with the stamp]] before you pack up. If it isn't stamped, it didn't happen.\"",
    "\"Most first-years challenge the person right above them. It isn't wrong. It's only what everybody does.\"",
    "\"The Judge Circle's Mondays at seven, Seminar Room 2B. You don't have to judge. You only have to have been wrong once.\"",
    SEENL(["noor", "nathan", "baylee"], (x) => Q(x.n + " is " + x.at + " just now, if you were looking.")),
    { when: CUPWON, t: "\"You won the Cup.\" He smiles all the way up. \"I counted your sixty cards that Friday morning, twice. I didn't think anything special. I'd like to say I did.\"" },
    { when: CUP8, t: "\"Top eight. I'd be very glad of that.\" He means it. \"Write the last game down before it goes. Not the end of it. The turn before the end.\"" },
    { when: AND(DRY, AT6("lucas", "terr")), t: "\"Wind's up on the terraces today. Hold your cards low. The sea has a very big hand.\"" },
  ],
  tariq: [
    "\"Gloves.\"",
    TIP("c", (x) => Q(x.t) + " The eyebrow. \"I keep the calendar as well. Nobody asked. I keep it anyway.\""),
    { when: (s) => s.day <= 14, t: "\"Ranked's barely started and the reading room's full. Everybody wants a list nobody else has.\"" },
    { when: (s) => s.day > 14, t: "\"They've stopped asking me what's good. Now they ask what beats what's good. By my standards that's a scholarly movement.\"" },
    "\"Upper-years' tournament lists are on file, shelf C. Want to know what somebody played last spring? Gloves first.\"",
    SEENL(["teobalt", "noor"], (x) => Q(x.n + " is " + x.at + ", if you need " + HE(x.id) + ". Everybody needs " + HE(x.id) + " eventually.")),
    "\"Somebody asked me today which cards are good. I gave him the catalog. All of it. He hasn't come back.\"",
  ],
  keoni: [
    "\"Lift and push. Not shoulder.\"",
    TIP("c", (x) => Q(x.t) + " He knocks twice on the nearest post. " + Q(x.p || "Spread it down the row.")),
    SEENL(["nathan", "baylee"], (x) => Q("Your roommate? " + x.n + "'s " + x.at + ". I keep an eye on the row. Steward stuff.")),
    "\"Boiler's sighing again. I've written it another slip. In rhyme.\"",
    { when: AND(DRY, DAYTIME), t: "\"Hot one. Keep your shutters half open in the afternoon and the fan does the rest. Mostly.\"" },
    { when: WET, t: "\"Rain. If your ceiling drips, put the blue bucket under it, not one of Mama's pots. Mama counts the pots.\"" },
    "\"Lost something? Crate under B8. One slipper's still waiting for its other slipper.\"",
    { when: (s) => s.minutes >= 1290, t: "\"Eleven o'clock soon, gang. Plywood.\"" },
  ],
  tavita: [
    "\"Have you eaten?\"",
    TIP("c", (x) => Q(x.t) + " He says it like a man reading a list out loud, because he is. " + Q(x.p || "Tell your row.")),
    SEENL(["odalys", "nathan", "baylee"], (x) => Q(x.n + "'s " + x.at + ". I know where everybody is. It's the job.")),
    { when: (s) => s.minutes >= 1260, t: "\"Quiet from ten. Mama's rule, not mine. I'm not saying it twice. I'm saying it to everybody once.\"" },
    "\"Lost property goes in the crate under B8 on the Row, or to the lodge if it's from the Tower. Two places, same rules.\"",
    "\"Nobody climbs the rocks at the cove after dark. That one I say to everybody twice.\"",
    { when: (s) => s.minutes < 1350, t: "\"Mama's kitchen is open till half past ten. If you happen to be passing.\"" },
  ],
  brant: [
    (s) => "\"" + RANKNAME(s) + ". Still here.\"",
    "\"Board's clattering again. Somebody moved. Not you.\" The early laugh. \"Relax. It's a joke.\"",
    "\"Gray collars on the terraces again. It's a free country. It isn't a free table.\"",
    TIP("c", (x) => "\"Big week, isn't it? " + x.t + " Don't be late. People notice who's late.\" He would know."),
    { when: (s) => s.day <= 14 && !s.flags.team_pick && NOINV(s), t: "\"The Battle Team doesn't need a stall at a fair. It doesn't need anything. That's the point of it.\"" },
    { when: (s) => !!s.flags.team_pick, t: "\"Captain's pick. Nice pin.\" His eyes stay on it half a second too long. \"What'd that run you? Relax. Everything runs somebody something.\"" },
    "\"Nice deck box. Where'd you get it?\" He doesn't wait. \"Never mind. I'll find out.\"",
    { when: (s) => s.day >= 15 && !QDONE("nathan")(s), t: "\"I like Fridays. Everybody's got their binder with them on a Friday.\" He looks at your bag, and then, politely, at you." },
    { when: QDONE("nathan"), t: "\"Whisper still carrying that notebook around?\" He says it to the wall, not to you. \"Don't tell him I asked.\"" },
    { when: AND((s) => s.day >= 15, AT6("brant", "terr")), t: "\"That chair's taken.\" There's nobody in it. \"It's always taken. That's what it's for.\"" },
    { when: AND((s) => s.day >= 15, AT6("brant", "lobby"), ON(SUN)), t: "\"What?\" He smells, very faintly, of garlic rice, and he has seen you notice. \"I had dinner. People have dinner.\"" },
    { when: (s) => s.day >= 22, t: "\"I've watched you play. You sit still when you're losing. Most gray collars leak.\" He seems to hear himself, and the rings start tapping. \"Don't get used to it.\"" },
    { when: CUPWON, t: "\"Freshman champion.\" He makes it sound like a ribbon at a dog show. Nobody's there to laugh, so he doesn't either. \"What were you holding, at the end?\"" },
  ],
  chuck: [
    "\"The kettle's thinking about it.\"",
    TIP("c", (x) => Q(x.t) + " He beams. \"I'd go. I'd sit at the back and heckle. Don't do that part.\""),
    "\"Every card on this island is somebody's promise. Some of them even kept it. Ha!\"",
    { when: DRY, t: "\"Fine weather for knots.\"" },
    { when: WET, t: "\"Never tie anything in the rain. A wet rope will tell you whatever you want to hear.\"" },
    { when: (s) => s.day < 15, t: "\"A game? Not yet, not yet. Mondays, later on, when the door's open. You'll know. It'll be open.\"" },
    "\"Mr. Grieve says the wind's backing. Mr. Grieve is always right about wind and always wrong about biscuits.\"",
  ],
};
// Szene einer Stufe: Kennenlernen (falls nötig) → Text der Stufe → Flag; beim zweiten Mal: Tag 1 die again-Schritte, ab Tag 2 eine
// Zeile aus again (Pool-Zeilen dieser Stufe) und CHAT[id], reihum
const DAY1 = ["post_placement", "evening1"];
// Ortsfassung (99-talk-route.js): TALK(id, ep, main, again, lid) legt talk_<id>_<ep>@<lid> an, gleiches Gerüst (Kennenlernen über INTRO,
// eigenes Flag talk_<id>_<ep>@<lid>_seen, Wiedersehen über again + CHAT). Heimatort der Grundfassung: STORY.talkHome.<id>_<ep>.
function TALK(id, ep, main, again, lid) {
  const K = "talk_" + id + "_" + ep + (lid ? "@" + lid : ""), F = K + "_seen";
  const rep = DAY1.indexOf(ep) >= 0 ? again : ROT(id, (again || []).concat(CHAT[id] || []));
  scene(K, { steps: [
    { when: (s) => !s.flags["met_" + id], jump: "meet" },
    { label: "main" },
    // auch nach dem Kennenlernen: _seen ohne Bekanntschaft (week2 ab Tag 15, 99-talk-route.js, O-341) → gleich „again“
    { when: (s) => !!s.flags[F], jump: "again" },
    ...main,
    { flag: F },
    { time: 5 },
    { end: true },
    { label: "meet" },
    ...INTRO[id],
    { jump: "main" },
    { label: "again" },
    ...rep,
    { time: 2 },
    { end: true }
  ] });
}
const SAY = (id, text, when) => Object.assign({ say: id, text }, when ? { when } : {});
const TXT = (text, when) => Object.assign({ text }, when ? { when } : {});
const ME = (text) => ({ say: "rowan", text });
// Was morgen ansteht (Tag 1): Board 07:45, Orientation 09:00 im Lecture Hall (Bibel ladder_s1_opens, orientation)
const NATHAN_W = (s) => PL_WINS(s, "nathan", 3);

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
  SAY("baraka", "\"I had the bench outside the Domes with the bag all afternoon. Nurse Moreau took the nosebleeds. I took the boy who bit his tongue in round three.\" A slow blink. \"He won. He was very pleased with his tongue.\""),
  SAY("baraka", "\"Tomorrow your year goes up on the ladder board, on the Quad at a quarter to eight. Orientation's at nine, in the Lecture Hall. Eat breakfast before either. I have the infirmary desk at midday, and half my customers are first-years who didn't.\""),
  { choice: [
    { text: "\"I'll do a few lengths in the deep end later. I'm a strong swimmer.\"", steps: [
      SAY("baraka", "\"Everybody is a strong swimmer until the cramp.\" He doesn't look away from the lanes. \"Strong swimmers are the ones I watch.\""),
      TXT("He says nothing else. The western stays face down."),
      LEARN("baraka_dislike_5"),
      AFF("baraka", -1, "Talked big about the deep end.") ] },
    { text: "Ask about the book.", steps: [
      SAY("baraka", "He turns it over: a cowboy on a horse, the cover nearly worn white. \"Westerns. Nobody in a western has an exam.\""),
      NOTE("baraka", "Reads paperback westerns, face down beside him while he watches the water."), LEARN("baraka_like_4"),
      { choice: [
        { text: "\"Any good?\"", steps: [
          SAY("baraka", "\"The sheriff is about to make a mistake. I've read it four times. He makes it every time.\" The ghost of a smile. \"That's the comfort.\"") ] },
        { text: "Let him get back to it.", steps: [
          SAY("baraka", "\"Good man.\" He doesn't pick it up. He's still counting the swimmers.") ] } ] } ] },
    { text: "Ask about the pool.", steps: [
      SAY("baraka", "\"Fifty meters, lanes in dorm colors, and no running on the deck.\" Somebody runs. He doesn't raise his voice; he lowers it, and they stop. \"I'm not shouting. I'm disappointed. It's worse.\""),
      NOTE("baraka", "Doesn't shout at the pool; he lowers his voice, and people stop anyway."), LEARN("baraka_3", "baraka_dislike_1"),
      SAY("baraka", "\"Swim if you like. Slow is fine. Stopping in the deep end is the only thing I mind.\""), LEARN("baraka_like_3") ] },
    { text: "\"Long day for you too?\"", steps: [
      SAY("baraka", "\"Long day for the bag. Not for me.\" He pats it. \"Two rolls of tape, one ice pack, and nobody needed the big scissors. That's a good placement day.\""),
      AFF("baraka", 1, "You asked about his day."),
      SAY("baraka", "\"Thank you for asking. People ask the bag. Not the man carrying it.\"") ] } ] },
  TXT("He picks the western up again and finds his page without looking."),
], [SAY("baraka", "\"Still dry? Good. Stay that way till I'm off duty.\""), SAY("baraka", "\"Quarter to eight, the board. Nine, the Lecture Hall. Breakfast first.\"")]);

TALK("baraka", "day2", [
  TXT("Baraka has the infirmary desk: a register, a jar of barley sugar, and a paperback western lying face down beside them.", AT6("baraka", "inf")),
  TXT("Baraka stands at the pool's edge with a stopwatch he isn't using, counting a first-year's lengths with his lips.", AT6("baraka", "pool")),
  SAY("baraka", "\"First day on the board. Half the first-years came in this morning with stomach aches that were really the ladder.\" He taps the barley sugar. \"This cures neither. People like it anyway.\"", AT6("baraka", "inf")),
  SAY("baraka", "\"First day on the board. I heard the whole Quad go quiet at a quarter to eight and then very loud. That's the only diagnosis I needed.\"", (s) => WHERE("baraka", s) !== "inf"),
  { choice: [
    { text: "Tell him where it actually hurts: your wrist, from shuffling half the night.", steps: [
      SAY("baraka", "\"Ah. A straight answer.\" He turns your wrist over with long, careful fingers. \"Rest it. You won't. So shuffle overhand for a day, and stop when it clicks.\""),
      LEARN("baraka_like_1"),
      TELL("baraka", "rowan_x_sore_wrist"),
      AFF("baraka", 1, "You told him where it actually hurts.") ] },
    { text: "\"It's nothing. I'll walk it off.\"", steps: [
      SAY("baraka", "\"'Walk it off.'\" He says it like the name of an old enemy. \"Half the ankles I taped this year walked it off first. Sit. Show me.\""),
      LEARN("baraka_dislike_2"),
      AFF("baraka", -1, "You said you'd walk it off.") ] },
    { text: "\"Nowhere. Just looking around.\"", steps: [
      SAY("baraka", "\"That's what they all say. Then they tell me what really happened.\" A slow, unbothered smile. \"I'll be here.\"") ] } ] },
  TIPSTEP("baraka", "c", (x) => Q(x.t) + " He pushes the jar an inch toward you. " + Q(x.p || "Eat before you go."), ["board", "orient"]),
], ["\"Overhand. I'm watching.\""]);

// Ortsfassungen (99-talk-route.js): die Grundfassung oben spielt am Infirmary-Schalter; an jedem anderen Ort des Tages ein eigenes Gespräch
STORY.talkHome.baraka_day2 = ["infirmary"];
TALK("baraka", "day2", [
  TXT("At the pool Baraka stands at the edge of the deep end with a stopwatch he isn't using, counting a first-year's lengths under his breath. The water is busy with first-years who have found the pool before they have found their classrooms."),
  SAY("baraka", "\"First free afternoon. They all come to the water. Half of them can swim.\" A slow blink. \"I watch the other half.\""),
  SAY("baraka", "\"Hours of walking in the sun, then straight into cold water. Then they wonder why their legs cramp.\" He doesn't take his eyes off the lanes. \"Drink first. Swim second.\""),
  { choice: [
    { text: "\"Who are you counting?\"", steps: [
      ME("\"Who are you counting?\""),
      SAY("baraka", "\"The boy in lane three. Slow, but he hasn't stopped once.\" The ghost of a smile. \"Slow is fine. Keep going. That's the whole rule.\""),
      LEARN("baraka_like_3") ] },
    { text: "Jog round the deck to fetch a float for the boy in lane three.", steps: [
      TXT("You are three steps along the wet tiles before you hear it: not a shout. A lowered voice."),
      SAY("baraka", "\"Walk.\" Then, quieter, once you have: \"Kind thought. Wrong feet. The deck has put more people in my infirmary than the water has.\""),
      LEARN("baraka_dislike_1") ] },
    { text: "Stand beside him and count the lengths too, quietly.", steps: [
      TXT("You count. He counts. Neither of you says a number out loud until the boy in lane three touches the wall and hangs there, grinning."),
      SAY("baraka", "\"Twelve.\" A nod, as if you had passed something. \"Good company doesn't talk over the water. You'd do on a night shift.\""),
      LEARN("baraka_like_7"),
      NOTE("baraka", "Stands safety at the pool in the afternoons and counts the slow swimmers' lengths under his breath."),
      AFF("baraka", 2, "Counted the lengths with me, quietly.") ] } ] },
  TIPSTEP("baraka", "c", (x) => Q(x.t) + " He clicks the stopwatch, for no reason. " + Q(x.p || "Eat before you go."), ["board", "orient"]),
], ["\"Walk on the deck. Swim in the water. Not the other way round.\""], "pool");

TALK("baraka", "classes", [
  TXT("Baraka has the infirmary desk and a cup of tea gone cold, the western face down on the register so that it keeps both their places.", AT6("baraka", "inf")),
  TXT("Baraka walks the edge of the deep end with the western in his back pocket, keeping pace with the slowest swimmer in the water.", AT6("baraka", "pool")),
  SAY("baraka", "\"Wednesday is the worst day for the infirmary. Lore in the morning makes people faint from boredom, and Table Practicum at midday makes them faint from nerves.\"", DAY(3)),
  SAY("baraka", "\"End of your first week of lectures. Table Practicum's had two rounds. I taped four thumbs and one ego.\"", DAY(5)),
  { choice: [
    { text: "\"Did you swim, before all this?\"", steps: [
      SAY("baraka", (s) => "\"I was fast once. Four hundred free.\" He looks at the " + (WHERE("baraka", s) === "pool" ? "water" : "cowboy on the paperback") + " and not at you. \"Then my shoulder had other plans.\""),
      NOTE("baraka", "Swam the four hundred meters freestyle for his country's juniors, until his shoulder."), LEARN("baraka_4"),
      { choice: [
        { text: "\"Such a waste. You could have gone all the way.\"", steps: [
          SAY("baraka", "\"Could have.\" He turns the paperback over in his big hands. \"Everybody in the infirmary could have. I don't keep that list either.\""),
          AFF("baraka", -1, "Called my shoulder a waste.") ] },
        { text: "\"Do you still swim at all?\"", steps: [
          SAY("baraka", "\"Mornings, before the pool opens. Slowly.\" The ghost of a smile. \"Nobody's timing me now. That's the best part.\"") ] } ] } ] },
    { text: "\"Busy afternoon?\"", when: AT6("baraka", "pool"), steps: [
      SAY("baraka", "\"One cramp, one lost pair of goggles, and a boy who asked if the deep end is deeper on Fridays.\" He considers it. \"I told him yes. He's been very careful since.\"") ] },
    { text: "\"Whose ego was it? Anyone I know?\"", when: AT6("baraka", "pool"), steps: [
      SAY("baraka", "\"Nobody you'll hear about from me.\" Slow, unbothered, and quite final. \"Tape isn't a results sheet. Nobody wearing it gets read out.\""),
      LEARN("baraka_dislike_4"),
      AFF("baraka", -1, "You asked whose ego I taped.") ] },
    { text: "\"Busy in here?\"", when: (s) => WHERE("baraka", s) !== "pool", steps: [
      SAY("baraka", "\"Two fainters and a paper cut that bled on a rulebook. The owner of the rulebook was more upset than the owner of the finger.\"") ] },
    { text: "\"Who fainted? Anyone I know?\"", when: (s) => WHERE("baraka", s) !== "pool", steps: [
      SAY("baraka", "\"Nobody you'll hear about from me.\" Slow, unbothered, and quite final. \"A ward isn't a results sheet. Nobody in it gets read out.\""),
      LEARN("baraka_dislike_4"),
      AFF("baraka", -1, "You asked who was on the ward.") ] },
    { text: "Leave him to his book.", steps: [
      SAY("baraka", "\"Good man.\" He finds his page again. \"The sheriff's about to make a mistake. I like to be there for it.\"") ] } ] },
  TIPSTEP("baraka", "c", (x) => Q(x.t) + " He looks at how you're standing. " + Q(x.p || "Drink something on the way.")),
], [{ t: "\"Breathe out first. Then whatever it is.\"", learn: LEARN("baraka_habit") }]);

TALK("baraka", "club_fair", [
  TXT("Baraka sits on the corner of the swim squad's table under a hand-lettered sign, SWIM SQUAD · WEDNESDAYS, with one eye on the fountain, as if somebody might fall in it.", AT6("baraka", "fair")),
  SAY("baraka", "\"I'm not recruiting. I'm the reason the swim squad is allowed to exist; they swim under my certificate. And I'm here in case somebody falls in the fountain. The first-year in the lifeguard shirt does the recruiting.\"", AT6("baraka", "fair")),
  SAY("baraka", "\"She out-swims me already. Don't tell her I said so.\"", AT6("baraka", "fair")),
  { when: AT6("baraka", "fair"), ...LEARN("baraka_2", "sunny_1", "sunny_x_outswims_baraka", "sunny_x_swim_squad") },
  SAY("baraka", "\"Half the Commons signed up for swim squad at the fair. Next Wednesday I find out which half can swim.\"", (s) => WHERE("baraka", s) !== "fair"),
  SAY("baraka", "\"My rule's the same as at home on the lake. Slow is fine. Keep going. Stopping in the deep water is the only thing I mind.\"", (s) => WHERE("baraka", s) !== "fair"),
  { when: (s) => WHERE("baraka", s) !== "fair", ...LEARN("baraka_like_3") },
  TIPSTEP("baraka", "c", (x) => Q(x.t) + " He pats the bag. " + Q(x.p || "Bring water."), ["fair"]),
], ["\"Wednesdays. Bring a towel and no showing off in the deep end.\""]);

TALK("baraka", "bonfire", [
  TXT("Baraka sits on the log farthest from the fire with his first-aid bag between his feet, like a man at a wedding who has been asked to hold the coats."),
  SAY("baraka", "\"Somebody always picks up a stick by the wrong end. I'm here for the stick.\" He watches the sparks go up. \"At home a fire like this has fish on it. Tilapia, ugali, and my mother arguing with the man who brought the fish.\""),
  SAY("baraka", "\"She sells fish at the lake market. She has never once lost an argument about change.\" A slow smile. \"Go on. Enjoy it. Sit upwind, drink water between the songs, and if you burn yourself, tell me where it hurts, not how you did it.\""),
  NOTE("baraka", "His mother sells fish at the lake market back home and never loses an argument about change."),
  LEARN("baraka_6", "baraka_like_4", "baraka_like_1"),
  TIPSTEP("baraka", "c", (x) => Q(x.t) + " He moves the bag an inch away from the sparks. " + Q("Sleep first, though."), ["bonfire"]),
], ["\"Stick. Right end. Thank you.\""]);

TALK("baraka", "town", [
  TXT("Baraka stands at the edge of the fish market with his hands in his pockets, watching an auctioneer the way other people watch a final.", AT6("baraka", "quay")),
  SAY("baraka", "\"My mother would take this man apart. Look at him. He lost the argument a minute ago and he doesn't know it yet.\"", AT6("baraka", "quay")),
  { when: AT6("baraka", "quay"), ...LEARN("baraka_6") },
  SAY("baraka", "\"First Saturday in town? Don't buy anything on the quay before eleven. The prices come down when the cats get bored.\"", AT6("baraka", "quay")),
  SAY("baraka", "\"Saturday night. Sunburn, an ankle from the arcade, and a boy who tried a skewer from every stall at the Night Market.\" He does not say which boy. \"Water. For all three.\"", (s) => WHERE("baraka", s) !== "quay"),
  TIPSTEP("baraka", "c", (x) => Q(x.t) + " He counts something off on two fingers. " + Q(x.p || "Hat, and water.")),
], ["\"After eleven. Trust the cats.\""]);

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
      AFF("baraka", 1, "You asked about the water, not the scar."),
      { choice: [
        { text: "\"Green, not blue. Got it.\"", steps: [
          SAY("baraka", "\"Good. Tell the next three people who ask, and I can sit down.\"") ] },
        { text: "\"Go on, race her to the buoy. I bet you've still got it.\"", steps: [
          SAY("baraka", "\"I've got a shoulder that says otherwise.\" Mild, and quite final. He goes back to timing her lengths.") ] } ] } ] },
    { text: "\"Who's winning the volleyball?\"", steps: [
      SAY("baraka", "\"Whoever's had the most water. I'm not joking. Watch the second set.\"") ] } ] },
  TIPSTEP("baraka", "c", (x) => Q(x.t) + " He checks the water, then you. " + Q(x.p || "Sleep tonight. Properly."), ["beach"]),
], ["\"Green, not blue. I'm watching.\""]);

TALK("baraka", "week2", [
  SAY("baraka", "\"The first printed sheet's up by the board. Half the Tower came in today with headaches. I gave them water. Results read out loud give people headaches.\"", (s) => s.day <= 9),
  { when: (s) => s.day <= 9, ...LEARN("baraka_dislike_4") },
  SAY("baraka", "\"The ankles are healing and the egos aren't. That's the usual order.\"", (s) => s.day > 9),
  SAY("baraka", "\"If you're playing ranked every evening now, stand up between games. Walk to the fountain and back. Your back will thank you at the Freshman Cup.\""),
  SAY("baraka", "\"Me? I rank about twentieth. I used to be higher. Sharks keep moving or they sink.\" The slow smile. \"I'm sinking nicely.\""),
  NOTE("baraka", "Ranks about twentieth on the ladder, used to be higher, and says he doesn't mind."),
  LEARN("baraka_7", "baraka_deck"),
  TIPSTEP("baraka", "c", (x) => Q(x.t) + " He looks you over, top to bottom. " + Q(x.p || "Eat before you go.")),
], ["\"Water. Sit down. Tell me what really happened.\""]);

// ══ SEBASTIAN ══
TALK("sebastian", "day2", [
  TXT("Sebastian has the permits desk in the council chamber: a ledger, a tray of forms in three colors, and a slim brass stamp case that he keeps closed under one hand.", AT6("sebastian", "desk")),
  { when: AT6("sebastian", "desk"), ...LEARN("sebastian_4") },
  TXT("Sebastian stands at the edge of the Quad watching the ladder board, hands clasped, like a man watching a tide he has the timetable for.", AT6("sebastian", "board")),
  SAY("sebastian", "\"The board has been kind to some of your neighbors and unkind to others. It isn't personal. Order isn't unkind. It only looks that way from underneath.\""),
  SAY("sebastian", "\"Classes begin tomorrow: the first bell at twenty to nine, Lore and History at nine in the Lecture Hall, Table Practicum at half past twelve in the Domes. And Wednesday afternoon the Club Fair, round the fountain. I stamp the charters.\""),
  { choice: [
    { text: "\"And if I wanted something stamped?\"", steps: [
      SAY("sebastian", "\"Then you'd come to the desk at noon with the right form and the right collar on it, and I'd be delighted.\" He smiles evenly. \"Mostly the form.\""), LEARN("sebastian_3") ] },
    { text: "\"Bit of a snob about the board, aren't you?\"", steps: [
      SAY("sebastian", "\"Traditional,\" he says warmly, as if agreeing with you. \"'Snob' is what people call 'traditional' when they're standing underneath it.\" The smile does not move at all."),
      LEARN("sebastian_dislike_5"),
      AFF("sebastian", -1, "You called him a snob.") ] },
    { text: "\"Underneath is where I live.\"", steps: [
      SAY("sebastian", "\"For now.\" He says it warmly. You are three paths away before you notice that it wasn't a compliment."),
      NOTE("sebastian", "Agrees with you first and refuses you second; you notice which it was halfway down the corridor."), LEARN("sebastian_x_warm_refusal") ] } ] },
], ["\"Noon, the right form, at the permits desk. I'll be delighted.\""]);

// Ortsfassungen (99-talk-route.js): die Grundfassung oben spielt am Permits-Schalter im Council Room; am Board ein eigenes Gespräch
STORY.talkHome.sebastian_day2 = ["council_room"];
TALK("sebastian", "day2", [
  TXT("Sebastian stands at the edge of the Quad watching the ladder board, hands clasped behind him, the council sash catching the afternoon light. He has the composed air of a man who has just walked the Tower's first-years round the campus and lost none of them."),
  SAY("sebastian", "\"Four hours showing the Tower its own buildings. Every door, by invitation.\" A single dimple. \"Afterward I come back to the board. It's restful. Everything on it is in order.\""),
  SAY("sebastian", (s) => "\"" + UP(RANKWORDS(s)) + ", in your case.\" He doesn't look at the board to check. \"I read it once this morning. I don't need to read it twice.\"", RANKED),
  { choice: [
    { text: "\"How was the Tower's tour?\"", steps: [
      ME("\"How was the Tower's tour?\""),
      SAY("sebastian", "\"Orderly. Nobody lost, nobody late. One boy asked where the gray collars eat.\" A pause, exactly long enough. \"I told him: elsewhere.\"") ] },
    { text: "\"You're the council president, aren't you?\"", steps: [
      ME("\"You're the council president, aren't you?\""),
      SAY("sebastian", "\"Vice-president.\" Warmly, at once, as if correcting a typo for you. The smile does not move at all. \"A common mistake. Nobody makes it twice.\"") ] },
    { text: "\"If you were me, who would you challenge first?\"", steps: [
      ME("\"If you were me, who would you challenge first?\""),
      SAY("sebastian", "He considers you properly, perhaps for the first time. \"Nobody asks before. They ask after, when it's gone wrong and they want it stamped.\""),
      SAY("sebastian", "He turns to the board. \"Somebody just above you who has never lost in public. The first loss teaches them more than it teaches you, and they remember who was polite about it.\""),
      LEARN("sebastian_like_2"),
      NOTE("sebastian", "Likes to be asked for advice before a decision, not after. Advised challenging someone just above you who has never lost in public."),
      AFF("sebastian", 2, "Asked my advice before deciding.") ] } ] },
], ["\"The board doesn't change when you look at it twice. I find that a comfort.\""], "quad");

TALK("sebastian", "classes", [
  SAY("sebastian", "\"Your first lectures. I hope Lore and History didn't put you to sleep. It put me to sleep in my first year, and I sat in the front row so that nobody would notice.\"", DAY(3)),
  SAY("sebastian", "\"Friday. Your first week of lectures done, and a bonfire at the Commons tonight. The council permitted it, naturally. I signed it myself.\"", DAY(5)),
  { when: DAY(5), ...LEARN("sebastian_1") },
  SAY("sebastian", "\"The Club Fair is this afternoon at half past two, round the fountain. Seventeen charters, and I stamp every one. Join two clubs, not five.\"", AND(DAY(3), (s) => s.minutes < 870)),
  { choice: [
    { text: "Ask for a pass into town before Saturday.", steps: [
      SAY("sebastian", "\"Not this term.\" He lets it sit, then smiles. \"Off-campus passes start with the first town Saturday, like everyone's. I'd hate for you to have a head start the Tower didn't. The carts leave the main gate on the hour from nine.\""),
      NOTE("sebastian", "Never says no. Says 'not this term'."), LEARN("sebastian_2") ] },
    { text: "\"Couldn't you just slip me a pass? Nobody would know.\"", steps: [
      SAY("sebastian", "\"I would know.\" Warmly; he agrees with you first. \"And you're quite right that nobody else would. That is precisely what the line is for.\""),
      LEARN("sebastian_dislike_4"),
      AFF("sebastian", -1, "You asked for a shortcut from below the line.") ] },
    { text: "Ask what the council actually does.", steps: [
      SAY("sebastian", "\"The president keeps the island running.\" A pause, exactly long enough. \"I keep it calm. We sit on Mondays and Thursdays at two, in the chamber. Any student may come and watch.\""),
      AFF("sebastian", 1, "You asked for his view before deciding anything."), LEARN("sebastian_like_2"),
      { choice: [
        { text: "\"Mondays and Thursdays. I might come and watch.\"", steps: [
          SAY("sebastian", "\"Do. Sit at the back. The front row is for people who want to be seen watching.\"") ] },
        { text: "\"You must be next in line for president, then.\"", steps: [
          SAY("sebastian", "\"Must I.\" The dimple doesn't come. \"The president is very good at being president. I am very good at what I do.\""),
          LEARN("sebastian_dislike_3"),
          AFF("sebastian", -1, "Called me next in line.") ] } ] } ] } ] },
  TIPSTEP("sebastian", "c", (x) => Q(x.t) + " A single dimple. " + Q(x.p || "I mention it so that nobody can say they weren't told."), ["fair", "bonfire"]),
], ["\"Still here? Calm suits you.\""]);

TALK("sebastian", "club_fair", [
  TXT("At a folding table by the fountain Sebastian is countersigning club charters with his own brass stamp, one after another. Nobody else is allowed to touch it.", AT6("sebastian", "fair")),
  { when: AT6("sebastian", "fair"), ...LEARN("sebastian_4", "sebastian_dislike_7") },
  SAY("sebastian", "\"Seventeen charters, one unauthorized stall with three causes, and a megaphone.\" Not a ripple in his voice. \"Let's keep this calm. The megaphone is the only part I object to, and Pilar is moving it.\"", AT6("sebastian", "fair")),
  { when: AT6("sebastian", "fair"), ...LEARN("sebastian_habit", "sebastian_dislike_2", "pilar_dislike_4") },
  SAY("sebastian", "\"Join two clubs, not five. People who join five sign nothing properly. The sheets close at five.\"", AT6("sebastian", "fair")),
  TXT("Sebastian is tidying the forms on the permits desk into three exact stacks, as if they had been rude to him.", (s) => WHERE("sebastian", s) !== "fair"),
  SAY("sebastian", "\"The fair went beautifully. Every charter stamped by five o'clock.\" He straightens a stack that was already straight. \"On Thursdays the head proctor reads the inspection list aloud in session. With feeling. He's very popular.\" The dimple doesn't come. \"Do come.\"", (s) => WHERE("sebastian", s) !== "fair"),
  { when: (s) => WHERE("sebastian", s) !== "fair", ...LEARN("tavita_x_reads_list_aloud", "sebastian_x_resents_list") },
  TIPSTEP("sebastian", "c", (x) => Q(x.t) + " A single dimple. " + Q(x.p || "Do try to be on time."), ["fair"]),
], ["\"Two clubs. Not five.\""]);

TALK("sebastian", "town", [
  TXT("In Maison Topdeck's long gilt mirror Sebastian is considering a linen jacket with the seriousness other people give an exam."),
  SAY("sebastian", "\"The Wildcard in town. Have you been to the Sleeve & Binder yet? Go early, before the Saturday event fills the back tables at two.\""),
  SAY("sebastian", "\"Well-cut clothes are a kind of courtesy. People decide how to speak to you before you've opened your mouth.\" He glances, kindly, at your gray collar. \"Not that yours isn't... serviceable.\""),
  LEARN("sebastian_like_5"),
  SAY("sebastian", "\"And the last cart back leaves Main Street at half past nine. The gate shuts at ten. I'd hate to stamp a late return on your first Saturday.\""),
  { choice: [
    { text: "\"Was that a dig?\"", steps: [
      SAY("sebastian", "\"It was advice. Digs are for people who want something.\" He turns back to the mirror. \"I want very little from you. Yet.\""),
      { choice: [
        { text: "\"Yet. I'll take that as a compliment.\"", steps: [
          SAY("sebastian", "\"Do. I hand out very few.\"") ] },
        { text: "\"You'd have made a good diplomat.\"", steps: [
          SAY("sebastian", "\"Would have.\" He adjusts a cuff. \"I rather thought I was one.\"") ] } ] } ] },
    { text: "\"The jacket suits you.\"", steps: [
      SAY("sebastian", "\"It does, doesn't it.\" He is pleased and doesn't hide it, which is somehow the most honest thing you've seen him do."),
      AFF("sebastian", 1, "You said the jacket suited him."),
      { choice: [
        { text: "\"You should've worn it to the bonfire. A bit of mud never hurt linen.\"", steps: [
          SAY("sebastian", "\"Mud.\" He looks at the jacket, then at you, as if you had suggested setting light to it. \"Linen is for town. The bonfire got the old blue one.\""),
          AFF("sebastian", -1, "Wanted my linen near a bonfire.") ] },
        { text: "\"Are you getting it?\"", steps: [
          SAY("sebastian", "\"I've been getting it for twenty minutes. Decisions are like jackets. You try them on first.\"") ] } ] } ] },
    { text: "\"I'll leave you to the mirror.\"", steps: [
      SAY("sebastian", "\"Kind of you. Mirrors are the only advisers who never ask for anything.\"") ] } ] },
  TIPSTEP("sebastian", "c", (x) => Q(x.t) + " A single dimple. " + Q(x.p || "Do be on time."), ["town", "lastcart"]),
], ["\"The linen. I've decided. Thank you for your patience.\""]);

TALK("sebastian", "week2", [
  TXT("Sebastian sits at the permits desk with the first printed ladder sheet folded square beside the stamp case.", AT6("sebastian", "desk")),
  TXT("The Thursday session has broken for tea, and Sebastian is the only person in the chamber who looks as if he enjoyed it.", AT6("sebastian", "session")),
  SAY("sebastian", "\"Monday is my favorite day. Everybody comes to the desk to complain about their rank, and I get to explain the rules, which is the next best thing to making them.\"", (s) => s.day < 10),
  SAY("sebastian", "\"The first week of term is manners. The second is paperwork.\" He squares the edge of a form with one finger. \"I prefer the second. It's more honest.\"", (s) => s.day >= 10),
  { choice: [
    { text: "\"Does anybody ever win a complaint?\"", steps: [
      SAY("sebastian", "\"Everyone who has the rule on his side.\" Warmly. \"Very few of them read it first. You'd be surprised how often I have to tell a man he was right, and is now too late.\"") ] },
    { text: "\"Before I file anything in here: what would you want me to know?\"", steps: [
      SAY("sebastian", "He puts the pen down, which you suspect is rare. \"That a gray collar's form gets read twice. I'm not apologizing for it. I'm telling you to write it so that it survives being read twice.\""),
      LEARN("sebastian_like_2"),
      NOTE("sebastian", "Told you a gray collar's form gets read twice, and to write yours so that it survives it."),
      AFF("sebastian", 1, "Asked me before filing, not after.") ] },
    { text: "\"I don't need anything. I just came in.\"", steps: [
      SAY("sebastian", "\"You just came in.\" He looks at the tray of forms, as if there might be one for that. There isn't. \"Then... sit down, I suppose. Nobody ever does.\""),
      TXT("You sit. For a minute he seems to have no idea what to do with his hands. Then he goes back to stamping, a little more quietly than before.") ] } ] },
  TIPSTEP("sebastian", "c", (x) => Q(x.t) + " A single dimple. " + Q(x.p || "I mention it so that nobody can say they weren't told."), ["sign"]),
], ["\"Right form, right desk, noon. You're learning.\""]);

// ══ FELIX ══
TALK("felix", "day2", [
  TXT("Felix has a corner of the Student Lounge by the window, sketchbook on his knee, pencils fanned along the sill in an order nobody else could follow.", AT6("felix", "lounge")),
  TXT("Felix is up a stepladder in front of the Rare common-room mural, touching up a sea serpent's eye by lamplight.", AT6("felix", "mural")),
  { when: AT6("felix", "mural"), ...LEARN("felix_2") },
  SAY("felix", "\"The board went up this morning, didn't it. Everybody I've seen since has been the same color. A sort of tired green.\""),
  SAY("felix", "\"Orientation was all strip lights, I hear. Every first-year who came past this afternoon had the same squint.\"", (s) => s.minutes >= 900),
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
], ["\"Still the same green. It'll wear off by Friday.\""]);

// Ortsfassungen (99-talk-route.js): die Grundfassung oben spielt in der Student Lounge; abends am Wandbild ein eigenes Gespräch
STORY.talkHome.felix_day2 = ["student_lounge"];
TALK("felix", "day2", [
  TXT("In the Rare common room Felix is up a stepladder in front of the big mural, touching up a sea serpent's eye by lamplight with a brush no wider than a matchstick."),
  LEARN("felix_2"),
  SAY("felix", "\"Don't mind me. The serpent's been looking slightly to the left for a year, and tonight it started to bother me.\""),
  SAY("felix", "\"First night the room's full. Everybody sits under it and nobody looks up.\" He dabs. \"That's fine. It's looking at them.\""),
  { choice: [
    { text: "\"What color is the eye?\"", steps: [
      ME("\"What color is the eye?\""),
      SAY("felix", "\"Tonight? Bottle green with a bit of lamp in it.\" He holds the brush up to the light. \"Tomorrow it'll be a different green. The paint doesn't change. The room does.\"") ] },
    { text: "\"What does the serpent mean?\"", steps: [
      ME("\"What does the serpent mean?\""),
      SAY("felix", "\"Mean?\" He thinks about it honestly, brush in the air. \"It means it's green. And hungry. And late for something.\" A small sigh. \"Ask me the color next time. I'm better at colors.\""),
      LEARN("felix_dislike_2"),
      AFF("felix", -1, "Asked what the serpent means.") ] },
    { text: "Sit on the arm of a sofa and watch him work, without talking.", steps: [
      TXT("You watch. He works. After a while he starts humming, very quietly, which you suspect he doesn't know he does."),
      SAY("felix", "\"That's nice. People usually talk. You just watched.\" He climbs down a step. \"Look. Now it's looking at you.\" It is."),
      LEARN("felix_like_2"),
      NOTE("felix", "Painted the serpent mural in the Rare common room; likes being watched while he works, as long as nobody talks."),
      AFF("felix", 2, "Watched me paint without talking.") ] } ] },
], ["\"It's still looking to the left. I give up. No, I don't.\""], "rare_common_room");

TALK("felix", "classes", [
  TXT("In the Design Lab Felix is inking a card frame with a brush the width of an eyelash, while a girl in pajamas sleeps upright at the next desk, over a cutting mat.", AT6("felix", "lab")),
  SAY("felix", "\"Wren. My designer. She hasn't slept since Sunday. I'm the only one she listens to about it, and only after midnight.\" He lowers his voice. \"First week of classes. The Lab smells of ink and panic. It's my favorite smell.\"", AT6("felix", "lab")),
  { when: AT6("felix", "lab"), ...LEARN("felix_5", "wren_1") },
  TXT("Felix is on his knees on a backdrop the size of a sail, painting a volcano in a red he mixed himself and will not name. The paint is wet. It will be wet for days.", AT6("felix", "stage")),
  SAY("felix", "\"The theater club wanted 'dramatic'. I gave them a sunset nobody's ever seen. Gani will light it so it looks deliberate.\"", AT6("felix", "stage")),
  { when: AT6("felix", "stage"), ...LEARN("felix_2", "gani_1") },
  SAY("felix", "\"Lectures, yes. I sit at the back and draw the professor. It's the only way I remember what they said. Prof. Ashdown has the best profile for it. You can draw a whole argument in her eyebrows.\""),
  LEARN("felix_x_draws_lectures"),
  SAY("felix", "\"There's a Club Fair this afternoon, round the fountain, from half past two. I'll be on a bench, drawing it instead of joining it.\"", AND(DAY(3), (s) => s.minutes < 870)),
], ["\"Don't stand on the wet bit. That's everywhere. Sorry.\""]);

TALK("felix", "club_fair", [
  { when: AT6("felix", "fair"), show: "eloise" },
  TXT("Felix sits on a bench near the fountain, drawing the fair instead of joining it: stalls, banners, a girl in a red beret painting the theater club's banner instead of signing up for anything.", AT6("felix", "fair")),
  SAY("felix", "\"Look at her. She paints what the banner is doing, not what it says.\" He doesn't take his eyes off the girl in the beret. \"I'd like to see her sketchbook one day. Not today. Today she's busy.\"", AT6("felix", "fair")),
  { when: AT6("felix", "fair"), ...LEARN("felix_x_admires_eloise", "eloise_8", "eloise_x_theater_banner") },
  SAY("felix", "\"Did you join anything? I joined nothing, again. Every year the theater club asks me, and every year I paint their banner instead. Half the Lounge came back from the fair with their flyers. The prettiest ones. I'm not saying why.\"", (s) => WHERE("felix", s) !== "fair"),
  { when: (s) => WHERE("felix", s) !== "fair", ...LEARN("felix_2") },
  SAY("felix", "\"Teobalt came up at the fair and asked which club I'd recommend, by number of meetings per term. I drew him as a heron. He seemed to accept it.\"", (s) => WHERE("felix", s) !== "fair"),
  { when: (s) => WHERE("felix", s) !== "fair", ...LEARN("felix_x_teobalt_heron") },
], ["\"Stand there. No, there. The light's better on your left side.\""]);

TALK("felix", "bonfire", [
  TXT("Felix sits on a log at the very edge of the firelight, drawing faces as the fire changes them: orange, then black, then orange again."),
  SAY("felix", "\"Firelight is the only honest lamp. It doesn't flatter anybody, and it never stays still long enough to lie.\""),
  { choice: [
    { text: "Ask what all the faces mean.", steps: [
      SAY("felix", "\"Mean?\" He winces as if you'd stepped on a brush. \"They don't mean. They're orange.\""),
      LEARN("felix_dislike_2"),
      AFF("felix", -1, "You asked what it meant.") ] },
    { text: "Sit down and watch him draw, quietly.", steps: [
      TXT("You sit. He draws. Neither of you says a word for a long time, and it is the most comfortable silence you have had on the island."),
      LEARN("felix_like_2"),
      AFF("felix", 1, "You watched him work, quietly.") ] } ] }
], ["\"Orange. Then black. Then orange.\""]);

TALK("felix", "town", [
  TXT("At the far end of the Night Market, beside a fortune teller's table hung with shawls, Felix has a pitch of his own: a stool, a lantern, and a line of sketches pegged on a string."),
  SAY("felix", "\"Your first Night Market. Look at it. Every lantern a different temperature.\" He pegs up a skewer seller in mid-shout. \"Market Saturdays I sell sketches here. Madame Oru lets me share her light.\""),
  SAY("felix", "\"She says I draw the things she can't say. I say she says the things I can't draw. We get along.\""),
  NOTE("felix", "Sells sketches at the Night Market on Saturdays, beside the fortune teller's table."),
  LEARN("felix_4", "oru_like_5"),
  SAY("felix", "\"Have a skewer from the third stall. The second one's pretty, but it lies.\""),
  LEARN("felix_like_5"),
  SAY("felix", "\"Mind the time, though. The last cart up the hill goes at half past nine, and the driver doesn't wait for artists. I've checked.\"", (s) => s.minutes < 1290),
], ["\"Third stall. Trust me.\""]);

TALK("felix", "beach", [
  TXT("Felix sits on a bleached driftwood trunk with his trousers rolled, drawing the volleyball game in fast loops of blue pencil."),
  SAY("felix", "\"Look at the water. Glass-green, then a blue that's nearly black, in about thirty strokes. I've worn down two pencils trying to find the line.\""),
  SAY("felix", "\"Teobalt came down earlier and told me the exact depth where it changes. I'm still deciding whether that ruined it or helped.\""),
], ["\"Third pencil. I'll find it.\""]);

TALK("felix", "week2", [
  SAY("felix", "\"A week. You've gone a different color since the ferry. Less gray. More... I'll find the word. It'll be a paint, not a word.\""),
  SAY("felix", "\"Everybody's walking round with the printed sheet folded in a pocket. Same fold, same pocket. I could draw the whole year as one coat.\""),
  SAY("felix", "\"Jun-ho sent my sketch for his card back with eleven numbered corrections. I drew every correction as a little creature in the margin. He's asked for more corrections.\""),
  LEARN("felix_x_junho_card", "junho_5"),
  SAY("felix", "He turns the sketchbook round: a laundromat in pencil, every dryer a different color, and a deck in the middle that won't sit still. \"Your dream. It's yours now. I'll do it again if I need it.\"", (s) => !!s.flags["felix_dream_told"]),
], ["\"Hold still. No. You can move. Habit.\""]);

// ══ GANI ══
TALK("gani", "day2", [
  TXT("Gani is flat on his back under a holo-table in the first Trial Dome with a torch between his teeth, counting projector lenses under his breath.", AT6("gani", "domes")),
  TXT("High on the rigging platform at the arena's edge, Gani is running a cue sheet into his headset while Heroes three stories tall flicker on and off over the practice table.", AT6("gani", "arena")),
  TXT("In the Little Theater's booth Gani sits in the dark with the dimmer board glowing in front of him like a small city.", AT6("gani", "booth")),
  SAY("gani", "\"Yesterday's placements: two domes, nineteen tables live at once, and not one table dropped. Nobody noticed.\" He sounds deeply satisfied. \"Best show is the one where nobody knows I exist.\""),
  LEARN("gani_want"),
  SAY("gani", "\"Today the domes are open for ranked. Book a table, or play on the Terraces. The Terraces have no holograms, so nobody blames me.\""),
  { choice: [
    { text: "Whistle, softly, to see what he does.", steps: [
      SAY("gani", "He goes white. \"Out. No. Stop.\" Then, quieter, once you have: \"Not on a stage. Never on a stage. Sailors rigged the first theaters, and a whistle was the signal to drop a sandbag.\""),
      AFF("gani", -1, "You whistled on his stage."), NOTE("gani", "Will not let anyone whistle on a stage, and can explain why."), LEARN("gani_2", "gani_dislike_1") ] },
    { text: "\"How does it actually work?\"", steps: [
      SAY("gani", "\"Ask me that again and I'll love you forever.\" He tilts a lens a hair. \"Flat and flickering is what a hologram is. My job is making you forget it.\""),
      AFF("gani", 1, "You asked how it works."), LEARN("gani_like_7") ] } ] }
], [{ t: "\"Standing by. Not for you. Generally.\"", learn: LEARN("gani_habit") }]);

// Ortsfassungen (99-talk-route.js): die Grundfassung oben spielt morgens in den Trial Domes; Arena-Rig und Theater-Kabine je ein eigenes Gespräch
STORY.talkHome.gani_day2 = ["trial_dome"];
TALK("gani", "day2", [
  TXT("Up on the rigging platform at the edge of the Great Arena, Gani has one hand on a lighting desk and the other pressed to his headset. Below him the Battle Team's first practice of the term is underway, and Heroes three stories tall wink in and out over the table."),
  SAY("gani", "\"Standing by. Go.\" A Hero blooms into light. To you, without looking round: \"First practice of the year. They play, I make it enormous, and nobody in the stands remembers there's a rig.\""),
  SAY("gani", "\"You're on my platform, by the way. Nobody's allowed up here.\" A beat. \"You're quiet, so I'll allow it. Stay behind the yellow tape.\""),
  { choice: [
    { text: "Lean over the rail and call down to the stands that the lights look amazing.", steps: [
      TXT("Thirty faces in the stands turn up toward the platform. So does a Hero, briefly, because Gani has flinched."),
      SAY("gani", "\"Thank you,\" he whispers, crouched below the rail. \"Truly. On the headset, next time. Up here nobody's supposed to know there's anybody up here.\""),
      LEARN("gani_like_3") ] },
    { text: "Coil the loose cable at your feet, over and under, the way stage crews do.", steps: [
      TXT("You coil it: over, under, over, under, no twists. He watches the last three loops out of the corner of his eye."),
      SAY("gani", "\"Over-under.\" He sounds almost moved. \"Do you know how many people coil a cable round their elbow? It kinks. It remembers. It never forgives.\""),
      LEARN("gani_like_1"),
      NOTE("gani", "Notices who coils a cable properly, over and under, and remembers them."),
      AFF("gani", 2, "Coiled a cable over-under on my platform.") ] },
    { text: "\"Which one's the captain?\"", steps: [
      ME("\"Which one's the captain?\""),
      SAY("gani", "\"The one the light likes.\" He points with his chin, not taking his hand off the desk. \"I don't do names during a cue. Ask me after six.\"") ] } ] },
  TIPSTEP("gani", "c", (x) => Q(x.t) + " Into the headset: \"Copy.\" To you: " + Q(x.p || "Early is on time."), ["board", "orient"]),
], ["\"Behind the tape. Thank you. Standing by.\""], "great_arena");

TALK("gani", "day2", [
  TXT("In the Little Theater's booth Gani sits in the dark with the dimmer board glowing in front of him like a small city. Down on the bare stage a single work light stands on its pole."),
  SAY("gani", "\"Shh. No, you're fine. Habit.\" He doesn't look up from the faders. \"I'm writing the levels for the first show of term. Every light on that stage, by number. It's the closest thing I have to a diary.\""),
  SAY("gani", "\"Arena all afternoon, booth all evening. The arena's louder. The booth's mine.\""),
  { choice: [
    { text: "\"What's the first show?\"", steps: [
      ME("\"What's the first show?\""),
      SAY("gani", "\"Ask the director. I only know what it looks like.\" A small smile in the glow. \"It looks blue in the second half. Very blue. Don't tell anyone.\"") ] },
    { text: "\"You'll ruin your eyes in here. Shall I find the light switch?\"", steps: [
      ME("\"You'll ruin your eyes in here. Shall I find the light switch?\""),
      SAY("gani", "\"No!\" Very fast, very quiet. \"The house lights are a cue. If they come up now, half the rig thinks the show's over.\" He breathes out. \"It's kind. It's very kind. Don't touch anything on the wall.\"") ] },
    { text: "Sit on the step by the door and keep quiet while he works.", steps: [
      TXT("You sit. The faders go up and down under his fingers. Down on the stage a light warms from nothing to gold and fades again."),
      SAY("gani", "\"Early for nothing and quiet about it. That's the two best things in a theater.\" He nudges one fader. \"Watch the back wall. That's cue nine. Nobody's ever going to notice it.\""),
      LEARN("gani_like_2"),
      NOTE("gani", "In the evenings he writes the Little Theater's light levels in the booth, by number. Likes people who are early and quiet."),
      AFF("gani", 2, "Sat quietly in the booth while I worked.") ] } ] },
], ["\"Cue nine. Watch the back wall.\""], "theatre");

TALK("gani", "classes", [
  TXT("Gani is going down the row of tables in the first Trial Dome with a soft cloth, polishing every lens twice.", AT6("gani", "domes")),
  SAY("gani", "\"First real classes. Table Practicum's in here at half past twelve, so every lens gets polished twice. If yours flickers, it's sulking, not broken.\"", AT6("gani", "domes")),
  SAY("gani", "\"Projector four is sulking. It gets like that in this heat.\" He writes it down in a pocket notebook full of lamp-hours. \"Nobody believes me till it flickers.\"", (s) => WHERE("gani", s) !== "domes"),
  NOTE("gani", "Knows each of the arena's projectors by its fault and logs every flicker in a pocket notebook."),
  LEARN("gani_3"),
], ["\"Fourteen, fifteen, sixteen. Don't make me lose count.\""]);

TALK("gani", "club_fair", [
  TXT("On the fountain steps Gani is taping cables down in neat glow-yellow crosses for the demonstrations, headset on, counting.", AT6("gani", "fair")),
  SAY("gani", "\"Demonstrations at half past three. A hundred and forty people, one portable table, and an extension cord I don't trust.\" Into the headset: \"Standing by.\" To you: \"Don't trip on my crosses. They're there so nobody trips.\"", AT6("gani", "fair")),
  { when: AT6("gani", "fair"), ...LEARN("gani_habit") },
  SAY("gani", "\"The fair went fine. The extension cord held.\" He pats a coil of it on his shoulder. \"I've thanked it. You laugh. It held.\"", (s) => WHERE("gani", s) !== "fair"),
  SAY("gani", (s) => "\"" + (s.day === 5 ? "Tonight's" : "Friday's") + " the bonfire. No rig, no lights, just fire. My night off. Fire never drops a cue.\"", (s) => WHERE("gani", s) !== "fair" && s.day <= 5),
], ["\"Mind the crosses.\""]);

TALK("gani", "town", [
  TXT("At the back of Coin-Op Cove the dance machine plays a tinny jingle to nobody. Its high-score table reads ???. Gani stands beside it with his hands in his pockets, very casually not playing."),
  SAY("gani", "\"Arcade, Saturday. I'm not playing. I'm watching.\" He does not look at the top score. \"Nobody can prove anything.\""),
  LEARN("gani_5"),
  { choice: [
    { text: "\"That's your score, isn't it?\"", steps: [
      SAY("gani", "\"Can't prove it.\" One side of his mouth smiles. \"Don't try.\""),
      NOTE("gani", "Holds an anonymous high score on the dance machine at Coin-Op Cove. Probably."),
      { choice: [
        { text: "\"Your secret's safe.\"", steps: [
          SAY("gani", "\"What secret.\" He almost smiles.") ] },
        { text: "\"Anyone can do these machines once they know the pattern, though.\"", steps: [
          SAY("gani", "\"Anyone.\" He looks at the ??? for a while. \"Sure.\""),
          AFF("gani", -1, "Said anyone could do it.") ] } ] } ] },
    { text: "\"Go on, put your name up properly and take a bow!\"", steps: [
      SAY("gani", "\"No.\" A small yelp of a laugh, and he takes one step back into the dark by the machine. \"Bows are for the people on the stage. I'm the stage.\""),
      LEARN("gani_dislike_3"),
      AFF("gani", -1, "You tried to pull him out for a bow.") ] },
    { text: "Leave it unproven.", steps: [
      SAY("gani", "\"Good. You'd make a decent crew hand. Crew never asks whose name is on anything.\""),
      AFF("gani", 1, "You left his high score unproven."),
      { choice: [
        { text: "\"It's only an arcade score anyway. Hardly matters whose it is.\"", steps: [
          SAY("gani", "\"Hardly.\" He looks at the score anyway, just once, and then at the floor."),
          AFF("gani", -1, "Said it hardly mattered.") ] },
        { text: "\"I'll take that.\"", steps: [
          SAY("gani", "\"Take it quietly. That's the whole job.\"") ] } ] } ] } ] },
  SAY("gani", "The jingle starts over. \"Track four. Hardest one on the machine.\" A pause. \"You dance?\""),
  { choice: [
    { text: "\"Badly. Very badly.\"", steps: [
      SAY("gani", "\"Badly's a start. Nobody starts good.\"") ] },
    { text: "\"Not to this. Who'd even dance to a song this bad?\"", steps: [
      TXT("His foot, which had been tapping, stops."),
      SAY("gani", "\"Nobody.\" Hands back in his pockets. \"Obviously.\""),
      AFF("gani", -1, "Called the song bad.") ] },
    { text: "\"Never tried.\"", steps: [
      SAY("gani", "\"Try it when nobody's here.\" He doesn't say when that is. He clearly knows.") ] } ] }
], ["\"Still not playing.\""]);

TALK("gani", "week2", [
  SAY("gani", (s) => s.day < 9 ? "\"First week down. The arena rig didn't drop a cue all week, and on Tuesday the Top Deck comes back on air from my feeds. So of course now it will.\"" : "\"The Top Deck's back on air, off my feeds, and they haven't dropped once.\" He knocks on the nearest wooden thing. \"Yet.\""),
  SAY("gani", "\"My gran sends prayer cards for my lamps. I've told her they're LEDs. She prays anyway.\" A shrug. \"They haven't blown. I'm not asking questions.\""),
  LEARN("gani_6"),
  SAY("gani", "\"If you want to see the rig do something pretty, sit in the arena stands on a weekday afternoon. The Battle Team doesn't look up. You should.\""),
], ["\"Standing by on lights. Standing by on sound. Standing by on you not touching that.\""]);

// ══ LUCAS ══
TALK("lucas", "post_placement", [
  TXT("Lucas is moving between the practice tables on the Duel Terraces, wiping each felt with a cloth, crouching to do it."),
  SAY("lucas", (s) => "\"I wiped your table in Dome 2 after the first round.\" He says it as if apologizing. " + (PL(s).rana === "won" ? "\"You won it cleanly. She took it well, too. Better than most people take a win.\"" : "\"You lost it without arguing a single ruling. That's rarer than winning, honestly.\"")),
  SAY("lucas", (s) => "\"" + cap(PL(s).words || "three rounds") + ". That's " + RANKWORDS(s) + " on your card, until the board runs tomorrow morning. Then it's real, and then it moves.\""),
  TELL("lucas", "rowan_x_placement_record"),
  SAY("lucas", "\"The board goes up at a quarter to eight, on the Quad. Then Orientation at nine, in the Lecture Hall. After that ranked counts, and these tables are open from two. I'll be here. No rush.\""),
  LEARN("lucas_habit"),
  { choice: [
    { text: "\"Do you ever get to play, or is it always refereeing?\"", steps: [
      SAY("lucas", "\"Oh. I —\" He wipes the same patch of felt twice. \"Next year, probably. There are always a lot of tables.\""),
      TXT("He moves on to the next table a little sooner than he needed to.") ] },
    { text: "\"Was I any good?\"", steps: [
      SAY("lucas", "\"You were careful.\" He thinks about it properly before he goes on. \"Careful is good. Good comes later, if careful stays.\""),
      AFF("lucas", 1, "You asked him for an honest answer and listened."),
      { choice: [
        { text: "\"What should I work on?\"", steps: [
          SAY("lucas", "\"Saying what you're doing, out loud, before you do it. 'Attack with this, targeting that.' It's slower. Judges love slower.\" A small smile. \"So do opponents, secretly.\"") ] },
        { text: "\"Careful. I'll take it.\"", steps: [
          SAY("lucas", "\"Good. Most people want the other word.\"") ] } ] } ] },
    { text: "\"Do you ever blow that whistle?\"", steps: [
      SAY("lucas", "\"Not in three years.\" He looks at it as if surprised to find it there. \"If I blew it, somebody would have to be in trouble.\""),
      NOTE("lucas", "Carries a referee's whistle on a cord and hasn't blown it in three years."), LEARN("lucas_3"),
      SAY("lucas", "\"Does that sound silly? A referee who's never used his whistle.\""),
      { choice: [
        { text: "\"A bit. You should blow it once, just to check it works.\"", steps: [
          SAY("lucas", "\"Maybe.\" He doesn't. He wipes the felt instead, a little harder than before."),
          AFF("lucas", -1, "Agreed it was silly.") ] },
        { text: "\"No. It sounds like nobody's needed it.\"", steps: [
          SAY("lucas", "\"That's what I tell myself.\" He tucks it back under his collar, pleased.") ] } ] } ] },
    { text: "\"How did my roommate do? The loud one.\"", when: (s) => !!s.flags["met_nathan"], steps: [
      SAY("lucas", (s) => "\"Nathan. Yes.\" Very gently. " + ["\"No wins from three. He shook every opponent's hand twice. He'll be all right. People like him already.\"", "\"One from three, and he told every table about the one.\"", "\"Two from three. He told every table about both of them, twice.\"", "\"Three from three. I could hear him from Dome 1. I think the island could.\""][NATHAN_W(s)]) ] } ] },
  TXT("He goes back to the next table, crouches, and wipes the felt in long, even strokes."),
], [SAY("lucas", "\"No rush. The tables will still be here tomorrow.\""), SAY("lucas", "\"Quarter to eight, the board. Then Orientation. Then here, from two, if you want.\"")]);

TALK("lucas", "day2", [
  TXT("On the Duel Terraces Lucas goes from table to table under the striped awnings, crouching at each one, never once raising his voice above the clicking dice."),
  SAY("lucas", "\"First day of ranked. Everybody challenges everybody, and half of it is people finding out what 'response' means.\" He straightens slowly, all the way up. \"It's a long term.\""),
  SAY("lucas", "\"If somebody out here tells you a rule you don't recognize, call me. That's a warning, not a penalty. A warning only means somebody noticed. It'll be me. I'm on your side.\""),
  LEARN("lucas_1"),
  SAY("lucas", "\"And when you've finished, call the result to [[zeynep|the duty clerk with the stamp]] before you pack up. If it isn't stamped, it didn't happen.\""),
], ["\"Call me if it gets loud. It won't, mostly.\""]);

// Heimatort der Grundfassung (99-talk-route.js): die Practice Tables; abends in der Rare-Hall-Lobby spielt die Abendregel (eve_lucas_day2)
STORY.talkHome.lucas_day2 = ["duel_terraces"];

TALK("lucas", "classes", [
  TXT("In the lunch queue at the Mess Lucas is holding an empty tray and looking at the hot counter as if it were a ruling he can't make.", AT6("lucas", "mess")),
  SAY("lucas", "\"What are you having?\" Entirely sincere, and slightly desperate. \"I'll have what you're having. Or... no. I'll wait.\"", AT6("lucas", "mess")),
  { when: AT6("lucas", "mess"), ...LEARN("lucas_7") },
  { when: AT6("lucas", "mess"), choice: [
    { text: "\"Whatever you want.\"", steps: [
      SAY("lucas", "\"That's...\" He smiles, very gently. \"That's what everybody says.\" He takes what the person in front had."),
      LEARN("lucas_dislike_6"),
      AFF("lucas", -1, "You said 'whatever you want'.") ] },
    { text: "\"What would you like?\" And wait for the answer.", steps: [
      TXT("He opens his mouth and closes it again. The queue shuffles forward. You wait."),
      SAY("lucas", "\"The soup,\" he says at last, as if confessing. \"I think I'd like the soup.\" He looks faintly astonished, and takes it."),
      AFF("lucas", 1, "You asked what he wanted and waited for the answer."),
      NOTE("lucas", "Can settle anybody's argument, and can't order his own lunch without asking what everyone else is having."), LEARN("lucas_like_2", "lucas_9") ] } ] },
  SAY("lucas", "\"Friday afternoons the tables get louder. Bonfire tonight, so everybody's playing faster than they think. I just slow them down a little.\"", (s) => s.day === 5 && WHERE("lucas", s) !== "mess"),
  SAY("lucas", "\"The Judge Circle has a table at the Club Fair this afternoon, round the fountain. You don't have to sign anything. Just come and argue, nicely.\"", AND(DAY(3), (s) => s.minutes < 870)),
], ["\"No rush. Truly.\""]);

TALK("lucas", "club_fair", [
  TXT("Lucas is folded onto a camp stool at the Judge Circle's table, very tall and very still, beside a first-year laying out rulebooks in perfectly straight lines.", AT6("lucas", "fair")),
  SAY("lucas", "\"Judge Circle. Mondays at seven, Seminar Room 2B. Bring a ruling you got wrong.\" He lowers his voice. \"We get six sign-ups a year and keep four. The four are the best people on the island.\"", AT6("lucas", "fair")),
  { when: AT6("lucas", "fair"), ...LEARN("lucas_x_judge_circle") },
  SAY("lucas", "\"Did you sign up for the Circle? You don't have to. It's only arguing, nicely, about corner cases. Mondays at seven.\"", (s) => WHERE("lucas", s) !== "fair"),
  { when: (s) => WHERE("lucas", s) !== "fair", ...LEARN("lucas_x_judge_circle") },
], ["\"Mondays at seven. A ruling you got wrong. Everyone has one.\""]);

TALK("lucas", "bonfire", [
  TXT("Lucas sits cross-legged beside a driftwood plank laid across two logs, the table for the firelight duels. He manages to crouch even sitting down."),
  SAY("lucas", "\"No holograms down here. Just cards and sand. It's how I learned.\" A die rolls off the plank and he catches it without looking. \"Eldest of seven. You learn to catch things.\""),
  NOTE("lucas", "Eldest of seven, from a village in the flat bog country; that's where he learned to referee."),
  LEARN("lucas_6"),
  SAY("lucas", "\"The firelight duels start after eight. Anybody can sit down.\""),
  SAY("lucas", "\"Play somebody, if you like. I'll judge. I won't give a single penalty tonight. It's a bonfire.\""),
], ["\"Warnings only tonight. Even for the sand.\""]);

TALK("lucas", "town", [
  TXT("At the back of the Sleeve & Binder, among eight scarred tournament tables, Lucas is floor-judging a Saturday side event with a clipboard held very gently, as if it might bruise."),
  SAY("lucas", "\"Saturdays I judge here. Mika and I have done the shop for two years; she has the other half of the room. She naps between rounds; I worry between rounds. It evens out.\""),
  LEARN("lucas_x_judges_shop", "mika_4", "mika_1"),
  SAY("lucas", "\"Your first look at single prices?\" He winces on your behalf. \"The bulk box at the back is a coin a card. Some very good decks have come out of that box.\""),
], ["\"Round three's starting. Bulk box. I mean it.\""]);

TALK("lucas", "week2", [
  SAY("lucas", "\"First Judge Circle of the year. Somebody brought a ruling I got wrong last spring. I thanked them. I meant it.\"", AT6("lucas", "circle")),
  { when: AT6("lucas", "circle"), ...LEARN("lucas_like_1", "lucas_x_judge_circle") },
  SAY("lucas", "\"Nine warnings so far, and no penalties.\" A soft smile. \"Ms. Kirishima says a penalty is the truth. I keep trying to tell the truth with a warning. The tables are calmer than last week, anyway. People have stopped slamming their cards. Mostly.\""),
  LEARN("hana_x_penalty_is_truth"),
  SAY("lucas", "\"My deck? It came in a box, and I never changed a card.\" He looks at his hands. \"I'd have to decide which.\""),
  NOTE("lucas", "Plays a structure deck exactly as it came out of the box."),
  LEARN("lucas_4"),
  SAY("lucas", "\"If you're thinking about the Freshman Cup, the practice night's on the Terraces. Come and play anyone. I'll judge.\"", (s) => s.day >= 13 && s.day <= 16),
], ["\"No rush. Sit down whenever you like.\""]);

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
], ["\"Gloves. I'm not saying it a third time. I am, though.\""]);

// Heimatort der Grundfassung (99-talk-route.js): das Kartenarchiv; abends in der Rare-Hall-Lobby spielt die Abendregel (eve_tariq_day2)
STORY.talkHome.tariq_day2 = ["card_archive"];

TALK("tariq", "classes", [
  SAY("tariq", "\"Lectures have started, so now everybody needs a reference. They come in asking for 'that card with the bird'. There are four hundred and twelve cards with birds.\""),
  { choice: [
    { text: "\"Only four hundred and twelve? I'd have thought the archivist would have the exact number.\"", steps: [
      SAY("tariq", "\"That is the exact number.\" A pause. \"Four hundred and thirteen. Somebody donated a binder on Tuesday.\" He grins. \"Fine. You get a point.\""),
      AFF("tariq", 1, "You teased him back."), NOTE("tariq", "Teases everybody, and likes being teased back with equal wit."), LEARN("tariq_4", "tariq_like_4"),
      { choice: [
        { text: "\"Honestly, you could run this place better than the staff do.\"", steps: [
          SAY("tariq", "\"I could.\" The grin goes thin. \"I don't. Archivists who start running places stop being archivists.\" He goes back to the register.") ] },
        { text: "\"I'll take the point.\"", steps: [
          SAY("tariq", "\"Spend it wisely. They're rare.\"") ] } ] } ] },
    { text: "\"Just fetch me the bird one, would you? That's your job.\"", steps: [
      SAY("tariq", "\"My job.\" Amused, but only with the mouth. \"My job is knowing where it is. Fetching it is a favor, and you've just spent yours.\" He goes back to the register. \"Shelf B-3. Gloves.\""),
      LEARN("tariq_dislike_3"),
      AFF("tariq", -2, "You treated him as the help.") ] },
    { text: "Just ask for the bird card.", steps: [
      SAY("tariq", "\"Shelf B-3, binder eleven, page four. The one with the heron. It's always the heron.\""), LEARN("tariq_habit"),
      { choice: [
        { text: "\"Why the heron, do you think?\"", steps: [
          SAY("tariq", "\"It's on the cover of the starter guide. People think they've remembered it. They've only seen it.\"") ] },
        { text: "\"Must be dull, fetching the same heron all week.\"", steps: [
          SAY("tariq", "\"Dull.\" The eyebrow considers the word and files it somewhere. \"It's a very good heron.\""),
          AFF("tariq", -1, "Called my week dull.") ] } ] } ] } ] }
], ["\"Still the heron? It's always the heron.\""]);

TALK("tariq", "club_fair", [
  SAY("tariq", "\"You're missing the Club Fair. I can hear the megaphone from in here.\" He doesn't look up from the register. \"The archive doesn't have a stall. The archive has me.\"", DAY(3)),
  SAY("tariq", "\"Somebody returned a binder after the fair with a photo club flyer in it as a bookmark. I've filed the flyer.\" A beat. \"Separately.\"", DAY(4)),
  SAY("tariq", "\"Somebody moved this ledger two inches to the left last night. I'm not angry.\" He puts it back exactly. \"I'm fascinated.\""),
  NOTE("tariq", "Notices when anything in the archive has been moved, borrowed or put back wrong."),
  LEARN("tariq_3"),
], ["\"Two inches. Left. I'll find out.\""]);

TALK("tariq", "town", [
  TXT("At a Night Market stall of old foreign-language printings Tariq is going through a shoebox of cards with his gloves on, while the stallholder watches him with deep suspicion."),
  SAY("tariq", "\"Look. A misprint: the text box belongs to a different card.\" He holds it up to the lantern. \"Three SC. The man has no idea what he's got. I'm going to tell him, which is the stupidest thing I'll do all week.\""),
  TXT("He tells him. The stallholder doubles the price on the spot. Tariq pays it, looking entirely satisfied."),
  LEARN("tariq_x_honest_dealer"),
], ["\"Worth it. Don't tell anyone I'm honest. It's bad for business.\""]);

TALK("tariq", "week2", [
  SAY("tariq", "\"The first printed sheet's up, so four people have asked for last year's sheets to see where they'd have been.\" He shakes his head. \"Production records are more honest. Nobody pretends to improve.\""),
  { choice: [
    { text: "\"Can I see something old?\"", steps: [
      SAY("tariq", "\"Gloves.\" He waits until you've put them on, both of them, properly. Then he sets a sleeved tournament proof in front of you and doesn't let go of the sleeve."),
      LEARN("tariq_dislike_1"),
      AFF("tariq", 1, "You put the gloves on properly."),
      { choice: [
        { text: "Study it where it lies.", steps: [
          SAY("tariq", "\"Good.\" He lets go of the sleeve, one finger at a time. \"First print run. The ink's wrong on purpose. Ask me why another day.\"") ] },
        { text: "\"Can I take it over to the window? I can hardly see the print.\"", steps: [
          SAY("tariq", "\"Light fades ink.\" He draws the proof back by its sleeve, very gently. \"It stays where it is.\"") ] } ] } ] },
    { text: "Reach for one of the old sheets before he has found the gloves.", steps: [
      SAY("tariq", "\"Gloves.\" Not loud; the eyebrow does the rest. He slides the sheet out from under your fingers. \"That has outlived three archivists. It doesn't need to meet your thumb.\""),
      LEARN("tariq_dislike_1"),
      AFF("tariq", -1, "You touched old stock bare-handed.") ] },
    { text: "Leave him to his register.", steps: [
      SAY("tariq", "\"Off you go. Put the chair back where it was. I'll know.\""), LEARN("tariq_3") ] } ] }
], ["\"Chair. Where it was. Thank you.\""]);

// ══ KEONI ══
TALK("keoni", "post_placement", [
  TXT("Keoni is on his knees on the boardwalk outside bungalow 7, fitting a new plank where the old one had gone soft, his tongue between his teeth."),
  SAY("keoni", (s) => "\"Placements done? Whole row came back walking different. Some taller, some shorter.\" He looks up. " + (PL(s).wins >= 2 ? "\"You're taller. Nice.\"" : "\"You're about the same. That's fine. Same means you're still here tomorrow.\"")),
  TELL("keoni", "rowan_x_placement_record"),
  SAY("keoni", (s) => "\"Word on the row about your loud roommate: " + ["nothing from three, and he's still waving at people.", "one from three, with sound effects.", "two from three. He told the whole row. Then he told the boardwalk.", "three from three. You could hear it from the rocks."][NATHAN_W(s)] + "\"", (s) => !!s.flags["met_nathan"]),
  SAY("keoni", "\"Your door sticks in the wet. Lift and push, don't shoulder it. Your loud roommate already shouldered it.\" A sigh. \"Twice.\""),
  SAY("keoni", "\"Supper's at six at Mama's, bungalow 1. Tomorrow the board goes up on the Quad at a quarter to eight, Orientation's at nine in the Lecture Hall, and the whole row walks up together. Don't be the one still looking for a sock.\""),
  { choice: [
    { text: "Hold the plank for him.", steps: [
      TXT("You hold. He drives three screws home with a screwdriver that was clearly meant for something else, and it works anyway."),
      SAY("keoni", "\"Help carrying, no questions. That's the good stuff.\""), AFF("keoni", 1, "You held the plank without being asked."), LEARN("keoni_like_2"),
      SAY("keoni", "He stamps on the plank. \"Tunk. Good. That one'll outlive both of us.\"") ] },
    { text: "\"Will that one hold? The old one went soft fast.\"", steps: [
      SAY("keoni", "\"It'll hold.\" He stamps on it, harder than he needs to. Tunk. \"It'll hold.\""),
      TXT("He checks the screws again anyway, one by one, without looking at you.") ] },
    { text: "\"Do you live on the row?\"", steps: [
      SAY("keoni", "\"Old Row, past the rocks. Bungalow nine. Upper-years who like the food.\" He taps the plank. \"Tunk. Good.\""), LEARN("keoni_x_bungalow_nine"),
      SAY("keoni", "\"Locked out, you come and knock. Any time. After two in the morning, knock like you mean it.\"") ] },
    { text: "\"Anything I should know about bungalow 7?\"", steps: [
      SAY("keoni", "\"Fan ticks on every fourth turn. Leave it. It's been ticking since before me.\" He thinks. \"Hot water's first come, first served. Your quiet roommate already asked me what time it comes on.\" A pause. \"Nobody's ever asked me that.\""),
      NOTE("keoni", "Says the fan in bungalow 7 ticks on every fourth turn and should be left alone.") ] } ] },
  TXT("He goes back to the plank and lines up the next screw by eye."),
], [SAY("keoni", "\"Lift and push. Not shoulder.\""), SAY("keoni", "\"Six o'clock, Mama's. Don't make her ring the bell.\"")]);

TALK("keoni", "evening1", [
  TXT("Keoni sits on the boardwalk under the one lamp that works, writing a pink repair slip on his knee.", (s) => s.minutes < 1365),
  SAY("keoni", "\"Slip thirty-one for the boiler. Thirty-one. I've started writing them in rhyme.\" He chews the pencil. \"'Dear workshop, the boiler, it sighs like a whale.' Nothing rhymes with whale that's nice.\"", (s) => s.minutes < 1365),
  SAY("keoni", "\"Eleven o'clock, gang.\" He knocks twice on the nearest post. \"I'm not saying quiet. I'm saying the walls are plywood.\"", (s) => s.minutes >= 1365),
  { when: (s) => s.minutes >= 1365, ...LEARN("keoni_4") },
  { when: (s) => s.minutes >= 1365, choice: [
    { text: "\"Or what, you'll write us up?\"", steps: [
      SAY("keoni", "\"Me? I write slips for boilers.\" Easy, but the grin takes a moment to come back. \"Tavi writes the other kind.\""),
      AFF("keoni", -1, "Asked if I'd write them up.") ] },
    { text: "\"Plywood. Got it. Whispering from now on.\"", steps: [
      SAY("keoni", "\"Whispering's good. Whispering's very good.\"") ] } ] },
  SAY("keoni", "\"Mama fed you? Then you're official. First night on the row is the loudest one. Everybody's too excited to sleep and too tired to know it.\""),
  SAY("keoni", "\"Breakfast at Mama's from six. Board on the Quad at a quarter to eight. Orientation at nine, the Lecture Hall. Walk up with the row; the Commons tour goes from the fountain at eleven, and it's the longest walk on the island.\""),
  NOTE("keoni", "Has filed thirty-one repair slips for the Commons boiler, and writes the newer ones in rhyme."),
  LEARN("keoni_3", "keoni_x_rhyme_slips"),
  { choice: [
    { text: "\"Pale. Nothing rhymes with whale that's nice, but pale's close.\"", when: (s) => s.minutes < 1365, steps: [
      SAY("keoni", "He writes it down. \"'It sighs like a whale and it runs cold and pale.' Ha! That's going in. Slip thirty-one has a co-author now.\""),
      AFF("keoni", 1, "You helped rhyme a repair slip."),
      { choice: [
        { text: "\"Couldn't you just fix the boiler yourself? You're good with tools.\"", steps: [
          SAY("keoni", "\"Workshop's job, not mine.\" He taps the pencil on the slip. \"Steward fixes doors. If I touch that boiler, it's mine forever.\"") ] },
        { text: "\"Credit me on slip thirty-two.\"", steps: [
          SAY("keoni", "\"Deal. Thirty-two's going to be a sonnet.\"") ] } ] } ] },
    { text: "\"Thirty-one slips? Mama should have had it fixed by now.\"", when: (s) => s.minutes < 1365, steps: [
      SAY("keoni", "\"Mama's done everything but sing to it.\" The drawl goes flat for once. \"It's the Academy's boiler and the Academy's workshop. Don't put it on her, gang.\""),
      LEARN("keoni_dislike_6"),
      AFF("keoni", -1, "You blamed Mama for the boiler.") ] },
    { text: "\"What happens if I get locked out?\"", steps: [
      SAY("keoni", "\"You knock. Bungalow nine, past the rocks. After two in the morning, knock like you mean it. I sleep like a canoe.\"", (s) => !KNOWS(s, "keoni_x_bungalow_nine")),
      SAY("keoni", "\"Same as I said: bungalow nine, past the rocks.\" A grin. \"And after two, knock like you mean it. I sleep like a canoe.\"", (s) => KNOWS(s, "keoni_x_bungalow_nine")),
      LEARN("keoni_x_bungalow_nine"),
      { choice: [
        { text: "\"Like a canoe?\"", steps: [
          SAY("keoni", "\"Flat, and hard to tip over.\" Very pleased with it.") ] },
        { text: "\"I'll only knock if it's an emergency. You look like you need the sleep.\"", steps: [
          SAY("keoni", "\"I look fine, gang.\" He rubs his eyes anyway. \"Knock when you need to knock.\"") ] } ] } ] },
    { text: "\"Good night, Keoni.\"", steps: [
      SAY("keoni", "\"Night. Lift and push.\" He's already back on the slip.") ] } ] },
], [SAY("keoni", "\"Plywood. Remember the plywood.\""), SAY("keoni", "\"Quarter to eight, the board. Nine, the Lecture Hall. Sleep.\"")]);

TALK("keoni", "day2", [
  TXT("In the Design Lab Keoni is gluing a tiny hinged box out of card and balsa: a deck box with a lid that closes with a whisper.", AT6("keoni", "lab")),
  SAY("keoni", "\"Everybody wants to make the card. Nobody asks where it lives.\" He closes the lid. Whisper. \"I design the boxes.\"", AT6("keoni", "lab")),
  { when: AT6("keoni", "lab"), ...LEARN("keoni_5") },
  TXT("Keoni is crouched under bungalow 8 with a torch, sorting a crate of odds and ends into piles.", AT6("keoni", "row")),
  SAY("keoni", "\"Lost property. One slipper, six deck boxes, somebody's retainer. And that's just since yesterday.\"", AT6("keoni", "row")),
  { when: AT6("keoni", "row"), ...NOTE("keoni", "Keeps the row's lost-property crate under bungalow 8 and remembers everything in it.") },
  { when: AT6("keoni", "row"), ...LEARN("keoni_2") },
  SAY("keoni", "\"Board went up this morning, right? Whole row went quiet at a quarter to eight. Then your roommate found his name and the quiet was over.\""),
  SAY("keoni", "\"Classes tomorrow. First bell's at twenty to nine. Leave by half past eight; the Lecture Hall's farther than it looks.\"", (s) => s.minutes >= 900),
], [{ t: "\"Lose something? Crate under B8. Probably.\"", learn: LEARN("keoni_2") }]);

// Ortsfassungen (99-talk-route.js): die Grundfassung oben spielt morgens im Design Lab; auf der Reihe ein eigenes Gespräch
STORY.talkHome.keoni_day2 = ["design_lab"];
TALK("keoni", "day2", [
  TXT("On the boardwalk outside bungalow 8 Keoni has the row's lost-property crate pulled out from under the floor and is sorting it into piles: shoes, cards, chargers, mystery."),
  SAY("keoni", "\"First full day on the row, and look. Two room keys, a sock with a name tag, and a binder with nobody's name in it.\" He holds the binder up. \"That one breaks my heart.\""),
  NOTE("keoni", "Keeps the row's lost-property crate under bungalow 8 and remembers everything in it."),
  LEARN("keoni_2"),
  SAY("keoni", "\"The tours walk everybody round the whole island. Everybody drops something on the longest walk there is.\"", (s) => s.minutes < 1080),
  SAY("keoni", "\"Evenings are when people notice. Somebody knocks at nine: have you seen my... Yes. It's in the crate. It's always in the crate.\"", (s) => s.minutes >= 1080),
  { choice: [
    { text: "\"My shutter catches. The left one: it sticks halfway, then it bangs.\"", steps: [
      ME("\"My shutter catches. The left one: it sticks halfway, then it bangs.\""),
      SAY("keoni", "\"Left one, halfway, sticks then bangs.\" He writes it on a pink slip without looking down. \"Perfect. You know how many people just say 'it's broken'? Can fix.\""),
      LEARN("keoni_like_1", "keoni_habit"),
      AFF("keoni", 1, "Told me exactly what broke.") ] },
    { text: "\"Want a hand throwing out the junk?\"", steps: [
      ME("\"Want a hand throwing out the junk?\""),
      SAY("keoni", "\"Junk.\" He says it like a word in a language he doesn't like. \"Nothing in here's junk. It's waiting.\" He puts the binder back on top, very carefully."),
      LEARN("keoni_dislike_2"),
      AFF("keoni", -1, "Called the lost property junk.") ] },
    { text: "Take one end of the crate and help him slide it back under the bungalow.", steps: [
      TXT("You take one end. He takes the other. Neither of you says anything until it's back in its slot under the floor."),
      SAY("keoni", "\"Help carrying, no questions.\" He knocks twice on the post. \"That's the good stuff.\""),
      LEARN("keoni_like_2"),
      AFF("keoni", 2, "Helped carry the crate, no questions.") ] } ] },
  TIPSTEP("keoni", "c", (x) => Q(x.t) + " He knocks twice on the nearest post. " + Q(x.p || "Spread it down the row."), ["board", "orient"]),
], ["\"Crate's back under B8. If it's yours, it's waiting.\""], "commons_beach");

TALK("keoni", "classes", [
  SAY("keoni", "\"Third year, so I'm meant to be finishing cards. I'm making a box for them instead.\" A lopsided grin. \"It's a box. It counts.\"", AT6("keoni", "lab")),
  { when: AT6("keoni", "lab"), ...LEARN("keoni_5", "keoni_9") },
  SAY("keoni", "\"Your roommate brought me the broken porch chair with the missing screw in his other hand.\" He holds the screw up like a jewel. \"Nobody does that. I could cry.\"", (s) => WHERE("keoni", s) !== "lab"),
  SAY("keoni", "\"My pops builds canoes, back home. A thing's not finished till it's been in the water and back. A chair's not finished till somebody heavy sits in it.\""),
  LEARN("keoni_6"),
  SAY("keoni", "\"Bonfire's Friday after supper, down at the pit. I'm on the grill. Bring nothing but a sweater; the wind comes off the water after nine.\"", (s) => s.day < 5 || s.minutes < 1140),
], [{ t: "\"Can fix. Not today, not with this. But can fix.\"", learn: LEARN("keoni_habit") }]);

TALK("keoni", "club_fair", [
  TXT("Keoni is working his way round the Club Fair stalls with a mallet, knocking each trestle leg once and listening.", AT6("keoni", "fair")),
  SAY("keoni", "\"I built half these stalls. If one falls over, I want to know it was the other half.\"", AT6("keoni", "fair")),
  SAY("keoni", "\"Half the row came back from the fair with flyers. That's three asks for a noticeboard on the porches.\" He's already measuring a post with his thumb. \"Can do.\"", AT6("keoni", "row")),
  SAY("keoni", "\"Boxes this morning. A lid that won't stay shut. I talked to it.\" Perfectly serious. \"It's thinking it over.\"", AT6("keoni", "lab")),
  SAY("keoni", "\"Friday's the bonfire, after supper, down at the pit. I'm on the grill. Bring an appetite and a sweater.\"", (s) => !AT6("keoni", "fair")(s)),
], ["\"Tock. Good. Next.\""]);

TALK("keoni", "bonfire", [
  TXT("At the grill on the lee side of the bonfire Keoni turns skewers with his fingers and a pair of pliers, a pan of rice-and-spam squares balanced on a log beside him.", AT6("keoni", "fire")),
  SAY("keoni", "\"Spam musubi. A breakfast, a lunch and an apology.\" He hands you two. \"I owe Mama a few, for borrowing her second-best pan.\"", AT6("keoni", "fire")),
  { when: AT6("keoni", "fire"), ...LEARN("keoni_7") },
  SAY("keoni", "\"Firelight duels start after eight, over by the plank. Lucas is judging. Nobody gets a penalty tonight.\" He looks past the fire at the black water. \"Pops would have the whole row out in a canoe by now. Me, I stay where it's sand.\"", AT6("keoni", "fire")),
  { when: AT6("keoni", "fire"), ...LEARN("keoni_dislike_7") },
  SAY("keoni", "\"Morning after a bonfire. Everybody's got sand somewhere they didn't put it. I've swept three porches and found one shoe.\"", (s) => WHERE("keoni", s) !== "fire"),
  SAY("keoni", "\"Town Saturday today. Carts leave the main gate on the hour from nine. Sign out at the lodge or Tavi finds you.\"", (s) => WHERE("keoni", s) !== "fire" && s.day === 6),
], ["\"Last one's yours. Don't tell Mama.\""]);

TALK("keoni", "town", [
  TXT("Keoni sits on an upturned crate outside the half-door of the boat shed behind the Design Lab, sanding a little wooden tray. The door is bolted. Something inside is ticking.", AT6("keoni", "shop")),
  SAY("keoni", "\"Saturdays I work out of Chuck's shop. He lets me use the good clamps. He likes my boxes better than most people's cards and says so in front of the class.\" A wince. \"Embarrassing for the class.\"", AT6("keoni", "shop")),
  { when: AT6("keoni", "shop"), ...LEARN("keoni_x_chuck_workshop") },
  { when: AT6("keoni", "shop"), choice: [
    { text: "\"What's ticking in there?\"", steps: [
      SAY("keoni", "\"No idea. Chuck says it's a clock. Chuck says a lot of things.\" He grins. \"It hasn't gone off yet.\"") ] },
    { text: "\"Why boxes, though? You could be designing proper cards.\"", steps: [
      SAY("keoni", "\"Proper.\" He blows the sawdust off the tray. \"A box is proper. It just doesn't get a rarity.\""),
      AFF("keoni", -1, "Called cards the proper thing.") ] } ] },
  SAY("keoni", "\"Town day! Did you find the Sleeve & Binder? Don't pay for a deck box in there. Bring me a cigar tin and I'll make you one.\"", (s) => WHERE("keoni", s) !== "shop"),
  { when: (s) => WHERE("keoni", s) !== "shop", ...LEARN("keoni_5") },
  { choice: [
    { text: "\"You'd really make me a box?\"", steps: [
      SAY("keoni", "\"Bring me the tin. Any tin. Not a sardine one.\" He grins. \"Things used till they wear out. That's the good stuff.\""),
      LEARN("keoni_like_6"),
      { flag: "keoni_box_offer" }, NOTE("keoni", "Offered to make you a deck box out of an old tin, if you bring him one."), AFF("keoni", 1, "You took him up on the box."),
      { choice: [
        { text: "\"I'll find you a tin. A good one.\"", steps: [
          SAY("keoni", "\"No such thing as a bad one. Except sardine.\"") ] },
        { text: "\"Could you have it done by Friday? I've got a match on Saturday.\"", steps: [
          SAY("keoni", "\"Friday.\" He looks at the tray in his hands as if it had got heavier. \"Sure, gang. Friday.\""),
          AFF("keoni", -1, "Put a deadline on my box.") ] } ] } ] },
    { text: "\"A box out of an old tin? I'd rather not carry junk around.\"", steps: [
      SAY("keoni", "\"Junk.\" He turns the word over like a stone with something living under it. \"Nothing's junk. It's just waiting for the right job.\" Back to the sanding, a little harder."),
      LEARN("keoni_dislike_2"),
      AFF("keoni", -1, "You called it junk.") ] },
    { text: "Leave him to it.", steps: [
      SAY("keoni", "\"Later, then.\" Back to the sanding.") ] } ] },
  SAY("keoni", "\"Beach Day's tomorrow afternoon at the cove. I'm making towel tables out of an old door. Come and break one in.\"", (s) => s.day === 6),
], ["\"Tin. Any tin. Not a sardine one.\""]);

TALK("keoni", "beach", [
  TXT("Keoni sits on a driftwood trunk well back from the water, building a table for the towel duels out of an old door and two crates.", AT6("keoni", "cove")),
  SAY("keoni", "\"Commons invited everybody, so somebody had to make tables.\" He tests it with his elbow. \"Door's solid. The crates have opinions. Sit on the left.\"", AT6("keoni", "cove")),
  SAY("keoni", "He looks out to where the water turns dark blue. \"I'm not a deep-water guy. Funny, for a canoe builder's kid.\"", AT6("keoni", "cove")),
  { when: AT6("keoni", "cove"), ...LEARN("keoni_6", "keoni_dislike_7") },
  SAY("keoni", "\"Beach day done. Half the row's red as a fire truck. I've put the aloe on Mama's porch. Tell your roommate. The quiet one.\"", (s) => WHERE("keoni", s) !== "cove"),
  SAY("keoni", "\"Tomorrow the first printed sheet goes up by the board, a quarter to eight. The row'll be up early. I'm warning you about the noise, not the sheet.\"", (s) => WHERE("keoni", s) !== "cove"),
], ["\"Mind the cards. Somebody's got to.\""]);

TALK("keoni", "week2", [
  SAY("keoni", "\"Week two. Thirty-two slips for the boiler now. Thirty-two. I'm doing them as a ballad.\""),
  LEARN("keoni_3", "keoni_x_rhyme_slips"),
  SAY("keoni", (s) => INSP(s) === 0 ? "\"Room inspection's on Sunday, eleven o'clock. The big guy with the lantern and Mama with the spoon. Tidy under the bed. Tavi looks under beds.\"" : INSP(s) === 1 ? "\"Inspection's today, eleven o'clock. Under the bed. I'm serious. Tavi looks under beds.\"" : "\"Inspection's done. Nobody's bunk fell down while I was watching. That's my whole report.\""),
  { when: (s) => INSP(s) < 2, ...LEARN("tavita_1") },
], [{ when: (s) => s.minutes >= 1320, t: "\"Eleven o'clock, gang. Plywood.\"" },
  { when: (s) => s.minutes < 1320, t: "\"The ballad's up to nine verses. The boiler's in all of them. It doesn't come out of it well.\"" }]);

// ══ TAVITA ══
TALK("tavita", "evening1", [
  TXT("A brass storm lantern comes along the boardwalk, swinging low. Behind it walks Tavita, trimming the wick with his thumb as he goes."),
  SAY("tavita", "\"First night. Half the row is pretending to sleep, and the other half isn't pretending anything.\" He lifts the lantern to look at your face, not unkindly."),
  SAY("tavita", (s) => "\"" + cap(PL(s).words || "three rounds") + " this afternoon, I heard. " + (PL(s).wins >= 2 ? "Good. Don't let it go to your feet. Feet are where it goes first." : "Good. You turned up and you finished. That's the part I write down.") + "\""),
  TELL("tavita", "rowan_x_placement_record"),
  SAY("tavita", "\"Tomorrow your year goes up on the board, on the Quad at a quarter to eight. Orientation at nine, in the Lecture Hall. They make me stand up there. I'm the one who looks like a door.\""),
  SAY("tavita", "\"Same list for the Tower as for the Row. If I'm not looking under a white collar's bed, I'm not looking under yours.\""),
  LEARN("tavita_3", "tavita_dislike_2"),
  NOTE("tavita", "Carries a brass storm lantern on evening rounds and trims the wick himself."),
  LEARN("tavita_6"),
  { choice: [
    { text: "\"Do you walk the whole row every night?\"", steps: [
      SAY("tavita", "\"The Row, the Quad, the Tower steps, and back. Every night.\" He holds up the lantern. \"I say good night to every bench. Some of them answer. Those ones I walk home.\""),
      ] },
    { text: "\"What happens at Orientation?\"", steps: [
      SAY("tavita", "\"The Chancellor speaks, and the Charter. Then every member of staff stands up and sits down again. Then the majors, the ladder, the house rules. Tours by dorm from the fountain at eleven. Lunch at half past twelve. Free about three.\""),
      SAY("tavita", "\"Sit near the front. Not because it matters. Because the back row falls asleep, and I can see the back row.\"") ] },
    { text: "\"Good night, Tavita.\"", steps: [
      SAY("tavita", "\"Good night. Bed by eleven.\" A wide, slow smile. \"That's not a rule. That's advice. The rule is Mama's: quiet from ten.\"") ] } ] },
  TXT("The lantern swings on down the boardwalk, toward the dark end of the row."),
], [SAY("tavita", "\"Bed. I'll still be around in the morning.\""), SAY("tavita", "\"Quarter to eight, the Quad. Nine, the Lecture Hall. Breakfast before both.\"")]);

TALK("tavita", "day2", [
  TXT("In the gym at dawn Tavita is pushing a sled stacked with weights across the floor, slowly, like a man moving a house.", AT6("tavita", "gym")),
  SAY("tavita", "\"Gym's open from seven. I push the sled; the sled pushes back. It's a fair arrangement.\"", AT6("tavita", "gym")),
  SAY("tavita", "\"Conditioning. I played prop for my province's under-eighteens. The body doesn't forget it wants to be pushed.\"", AT6("tavita", "gym")),
  { when: AT6("tavita", "gym"), ...LEARN("tavita_5") },
  { when: AT6("tavita", "gym"), choice: [
    { text: "\"Can I have a go?\"", steps: [
      SAY("tavita", "\"Try.\" The sled moves an inch. He looks delighted. \"An inch is an inch.\"") ] },
    { text: "\"Bet you miss knocking people over.\"", steps: [
      SAY("tavita", "\"No.\" Slowly. \"I miss the people. The knocking over was the job.\"") ] } ] },
  TXT("Tavita walks the gravel paths of the Quad with his storm lantern, saying good night to every bench, occupied or not.", AT6("tavita", "rounds")),
  { when: AT6("tavita", "rounds"), ...LEARN("tavita_6") },
  SAY("tavita", "\"Your name's on the board now. That's a big day. Mind it doesn't eat you.\" He considers you. \"Have you eaten?\""),
  LEARN("tavita_x_have_you_eaten"),
  { choice: [
    { text: "\"Yes.\" (You haven't.)", steps: [
      TXT("He goes very quiet. It is somehow much worse than shouting."),
      LEARN("tavita_dislike_1"),
      SAY("tavita", "\"All right.\" Gently. \"Mama's still serving. If you happen to be passing.\""),
      AFF("tavita", -1, "You lied to him about something small.") ] },
    { text: "\"Not yet.\"", steps: [
      SAY("tavita", "\"Then that's the first thing. Mama's. Then the board.\" He says it the way other people give directions."),
      AFF("tavita", 1, "You told him the truth about breakfast."),
      { choice: [
        { text: "\"I've got half a cereal bar in my bag. That'll do.\"", steps: [
          SAY("tavita", "\"Half a bar.\" He looks at you for a long, patient moment. \"That isn't breakfast. That's a rumor of breakfast.\"") ] },
        { text: "\"Mama's, then the board.\"", steps: [
          SAY("tavita", "\"Good. Take a second plate. Nobody ever regrets a second plate.\"") ] } ] } ] } ] },
  TIPSTEP("tavita", "c", (x) => Q(x.t) + " He says it like a man reading a list out loud, because he is. " + Q(x.p || "Tell your row."), ["board"]),
], ["\"Eaten? Good. That's the first thing done.\""]);

// Ortsfassungen (99-talk-route.js): die Grundfassung oben spielt morgens im Gym; abends auf der Laternenrunde ein eigenes Gespräch
STORY.talkHome.tavita_day2 = ["gym"];
TALK("tavita", "day2", [
  TXT("A brass storm lantern comes along the gravel paths of the Quad, swinging low. Tavita is on his rounds, saying good night to every bench, occupied or not."),
  LEARN("tavita_6"),
  SAY("tavita", "\"Hello, hello. Long walk today. I counted you at every stop, and I counted you right every time. That's a good day.\"", (s) => !!(s.flags || {}).or_tour_done),
  SAY("tavita", "\"Board in the morning, tour all day, and now everybody's out here looking at the board again in the dark.\" He lifts the lantern toward it. \"It doesn't change at night. I've checked.\""),
  SAY("tavita", "\"Have you eaten? Properly? Mama's is open till half past ten.\"", (s) => s.minutes < 1260),
  SAY("tavita", "\"Quiet from ten on the Row. Mama's rule. Out here the rule is mine: go home before the lantern has to walk you.\"", (s) => s.minutes >= 1260),
  { choice: [
    { text: "\"Why the lantern? The Quad has lamps.\"", steps: [
      ME("\"Why the lantern? The Quad has lamps.\""),
      SAY("tavita", "\"Lamps stay where they're put.\" He trims the wick with his thumb. \"A lantern goes where somebody's sitting in the dark. And people see it coming. That's half the job.\"") ] },
    { text: "\"You should take a night off. Nobody would notice.\"", steps: [
      ME("\"You should take a night off. Nobody would notice.\""),
      SAY("tavita", "\"Somebody would.\" Not unkindly; slowly, like a door closing. \"That's the trouble with a night off. You only find out who afterward.\"") ] },
    { text: "\"Want company for the rest of the round?\"", steps: [
      ME("\"Want company for the rest of the round?\""),
      SAY("tavita", "\"The Quad, the Tower steps, and back.\" He holds the lantern lower, so that it lights your feet as well as his. \"Two people's worth of company, and I only brought one lantern. Good.\""),
      TXT("You walk the long side of the Quad with him. He says good night to four benches and to a first-year asleep on the fifth, whom he wakes very gently and points toward home."),
      LEARN("tavita_like_4"),
      NOTE("tavita", "Walks his lantern round the Quad every night and wakes first-years asleep on the benches to send them home."),
      AFF("tavita", 2, "Walked part of the round with me.") ] } ] },
  TIPSTEP("tavita", "c", (x) => Q(x.t) + " He says it like a man reading a list out loud, because he is. " + Q(x.p || "Tell your row."), ["board", "orient"]),
], ["\"Good night. Bed. The lantern's going the other way.\""], "quad");

TALK("tavita", "classes", [
  SAY("tavita", "\"First week of lectures. Yesterday I carried a second-year to the infirmary because he wouldn't wake up. He was just tired.\" A slow smile. \"Nurse Moreau told me to put him down gently. I did. Then she told me to sit down.\" The smile widens. \"She's the only one who tells me to sit down.\""),
  LEARN("tavita_x_moreau_sit"),
  SAY("tavita", "\"A slip is cheaper than a stretcher. I learned that the dear way.\""),
  LEARN("tavita_x_dear_way"),
  SAY("tavita", "\"If anybody on your row isn't eating, you tell Mama. If anybody isn't sleeping, you tell the nurse. If anybody's on the rocks after dark, you tell me.\""),
  TIPSTEP("tavita", "c", (x) => Q(x.t) + " He nods once, slowly. " + Q(x.p || "Tell your row.")),
], ["\"Morning. Eat breakfast. It's free and it's there.\""]);

TALK("tavita", "club_fair", [
  TXT("Tavita stands at the edge of the Club Fair with his arms folded, nearly the size of a stall himself, watching a megaphone go past in a first-year's hand.", AT6("tavita", "fair")),
  SAY("tavita", "\"Doors and floors are mine. The shouting is Pilar's.\" The megaphone squawks. \"That stall with three causes. First one's free.\"", AT6("tavita", "fair")),
  { when: AT6("tavita", "fair"), ...LEARN("tavita_habit", "tavita_2") },
  SAY("tavita", "\"Thursday session. I read the inspection list out loud. The vice-president hates that.\" He shrugs, enormous. \"Same list for the Tower as for the Row, read the same way, out loud. Any student can come and listen.\"", AT6("tavita", "session")),
  { when: AT6("tavita", "session"), ...LEARN("tavita_x_reads_list_aloud", "sebastian_x_resents_list", "tavita_3") },
  SAY("tavita", "\"Club Fair's done, everybody signed up for something, and nobody fell in the fountain.\" He raises the lantern. \"Good day. Quiet from ten.\"", AT6("tavita", "rounds")),
  SAY("tavita", "\"Morning after the fair. Nobody fell in the fountain. Somebody tried.\" He sets the sled down. \"Have you eaten?\"", AT6("tavita", "gym")),
  { when: AT6("tavita", "gym"), ...LEARN("tavita_x_have_you_eaten") },
  TIPSTEP("tavita", "c", (x) => Q(x.t) + " He nods once, slowly. " + Q(x.p || "Tell your row."), ["fair"]),
], ["\"Same list. Out loud.\""]);

TALK("tavita", "bonfire", [
  TXT("Tavita sits on the biggest log by the fire with his lantern unlit beside him and a plate balanced on his knee: second helpings, with the third already in view."),
  SAY("tavita", "\"Doors and fire are mine tonight. Nobody climbs the rocks, nobody drinks on them, and everybody walks a first-year home.\" He looks at you. \"You're a first-year. Somebody walks you home.\""),
  LEARN("tavita_dislike_4", "tavita_like_4", "tavita_like_3"),
  { choice: [
    { text: "\"Then I'll walk somebody else home too.\"", steps: [
      SAY("tavita", "\"Good man.\" A slow nod, as if a slip had been torn up somewhere. \"That's the rule I like best.\""),
      AFF("tavita", 1, "You offered to walk a first-year home."),
      { choice: [
        { text: "\"Who walks you home?\"", steps: [
          SAY("tavita", "\"The lantern.\" A slow smile. \"And the last first-year. Somebody always stays to the end.\"") ] },
        { text: "\"You never get a night off at these, do you? Always on duty.\"", steps: [
          SAY("tavita", "\"I'm enjoying it.\" He lifts the plate as evidence. \"Third helping. Look.\" But he says it to the fire, not to you.") ] } ] } ] },
    { text: "\"It's a party, Tavita. Let people up on the rocks, just this once.\"", steps: [
      SAY("tavita", "\"No.\" Gentle, and entirely final. \"'Just this once' is the only time anybody ever falls.\" He goes back to his plate, and does not look at you again for a while."),
      LEARN("tavita_dislike_5"),
      AFF("tavita", -1, "You asked him to make an exception, just this once.") ] },
    { text: "\"I can walk myself.\"", steps: [
      SAY("tavita", "\"Everybody can. That isn't the rule.\" He goes back to his plate."),
      { choice: [
        { text: "\"Fine. You're very strict for a man holding three plates.\"", steps: [
          SAY("tavita", "\"Two plates.\" He sets the third down out of sight, gently. \"And strict is the job.\"") ] },
        { text: "\"All right. Somebody walks me home.\"", steps: [
          SAY("tavita", "\"Good. Pick somebody who's had water.\"") ] } ] } ] } ] },
  TIPSTEP("tavita", "c", (x) => Q(x.t) + " He nods once, slowly. " + Q(x.p || "Sleep first."), ["bonfire"]),
], ["\"Rocks: no. Water: [[sunny|the lifeguard]]'s. Home: together.\""]);

TALK("tavita", "town", [
  TXT("Tavita stands at the gate of the old customs yard with his storm lantern lit, though the lanterns overhead make it pointless. He says good evening to everybody who comes in.", AT6("tavita", "market")),
  SAY("tavita", "\"Last cart back is half past nine. The gate shuts at ten. I'll be on the last cart, counting heads.\"", AT6("tavita", "market")),
  TXT("Tavita has the end of Mama's long table and a plate of rice in front of him the size of a hubcap.", AT6("tavita", "kitchen")),
  SAY("tavita", "\"Four years at this table. I turned Rare Hall down twice. People think it's a statement.\" He lifts his spoon. \"It's the rice.\"", AT6("tavita", "kitchen")),
  { when: AT6("tavita", "kitchen"), ...LEARN("tavita_4") },
  SAY("tavita", "\"Sunday. Quiet day. Letters, laundry, and the beach this afternoon. Beach Day's at the cove from one. The rocks are mine. Nobody up there with a drink.\"", AT6("tavita", "kitchen")),
  TIPSTEP("tavita", "c", (x) => Q(x.t) + " He nods once, slowly. " + Q(x.p || "Count yourself."), ["lastcart", "beach"]),
], ["\"Half past nine. Last cart. Count yourself.\""]);

TALK("tavita", "beach", [
  TXT("Tavita stands knee-deep in the shallows with his sash off for once, throwing a rugby ball to a row of first-years who drop it one after another."),
  SAY("tavita", "\"Catch with the hands, not the face.\" Another one drops it. \"Beach day. The rocks are mine: nobody up there with a drink. The water's [[sunny|the lifeguard]]'s.\""),
  LEARN("tavita_dislike_4", "sunny_x_beach_lifeguard"),
  SAY("tavita", "He lobs the ball to you, gently, from very far away. \"Your turn. Hands.\""),
  TIPSTEP("tavita", "c", (x) => Q(x.t) + " He nods once, slowly. " + Q(x.p || "Tell your row."), ["beach"]),
], ["\"Hands. Good. Better than the last one.\""]);

TALK("tavita", "week2", [
  TXT("Tavita is at the end of Mama's table, Sunday plate in front of him, reading the week's lost-property list.", AT6("tavita", "kitchen")),
  SAY("tavita", (s) => INSP(s) === 0 ? "\"Inspection's on Sunday, eleven o'clock. I look under every bed on the Row and every bed in the Tower. Same list.\"" : INSP(s) === 1 ? "\"Inspection at eleven. Every bed on the Row, every bed in the Tower. Same list.\" He finishes his rice. \"Go and look under yours.\"" : "\"Inspection's done for the term. Everybody still in their own bed by morning. That's all I want.\""),
  LEARN("tavita_3"),
  SAY("tavita", "\"This is when people stop being new and start being late.\" He taps the slip pad in his breast pocket. \"First one's free. Remember that it was free.\"", (s) => s.day >= 8),
  { when: (s) => s.day >= 8, ...LEARN("tavita_habit", "tavita_2") },
  TIPSTEP("tavita", "c", (x) => Q(x.t) + " He nods once, slowly. " + Q(x.p || "Tell your row."), ["inspect"]),
], ["\"Have you eaten? Then go on.\""]);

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
    { text: "\"Touch my binder and find out.\"", steps: [
      TXT("For half a second something goes flat behind his grin. Then the grin comes back."),
      SAY("brant", "\"Easy. Easy. It's a joke.\" But he remembers your face. You can watch him do it."),
      TELL("brant", "rowan_x_defied_brant"),
      AFF("brant", -1, "You stood up to him.") ] },
    { text: "Laugh along.", steps: [
      SAY("brant", "He grins, pleased, and claps your shoulder a little too hard. \"See? You get it. You'll do fine here.\""),
      AFF("brant", 1, "You laughed at his joke.") ] } ] }
], [(s) => "\"" + RANKNAME(s) + ". Still here.\""]);

// Ortsfassungen (99-talk-route.js): die Grundfassung oben spielt morgens am Board; Terraces und Rare-Hall-Lobby je ein eigenes Gespräch
STORY.talkHome.brant_day2 = ["quad"];
TALK("brant", "day2", [
  TXT("Under the terrace awnings Brant has a practice table to himself, feet up on the second chair, a deck box turning over and over in his ringed fingers. Below him the terraces fill with first-years killing time between tour stops."),
  SAY("brant", (s) => "\"" + RANKNAME(s) + ". On tour, are we? They show you the library and the fountain and the chair you'll never sit in.\" He waves at the table. \"This is the only stop that matters.\""),
  SAY("brant", "\"Gray collars come down here at lunch thinking the terraces are free. The tables are free. The good ones aren't.\" The early laugh. \"Relax. It's a joke.\""),
  LEARN("brant_habit"),
  { choice: [
    { text: "\"Is the other chair free?\"", steps: [
      ME("\"Is the other chair free?\""),
      SAY("brant", "\"Everything's free. It's a free country.\" He doesn't move his feet. \"Ask nicely, and I might think about it.\"") ] },
    { text: "\"Are you on the Battle Team? You look like you would be.\"", steps: [
      ME("\"Are you on the Battle Team? You look like you would be.\""),
      TXT("The grin stays exactly where it is. Everything behind it goes somewhere else."),
      SAY("brant", (s) => "\"Not this year.\" He takes his feet off the chair. \"Go and look at your fountain, " + RANKNAME(s) + ".\""),
      AFF("brant", -1, "Asked if I was on the Battle Team.") ] },
    { text: "\"What do you play?\"", steps: [
      ME("\"What do you play?\""),
      SAY("brant", "For half a second he looks almost surprised. Then he taps the deck box. \"Things that burn. Nobody asks.\" He sounds nearly pleased about it. \"Ask me again when you've got a deck worth burning.\""),
      LEARN("brant_like_4"),
      AFF("brant", 1, "Asked about my deck like I was a real player.") ] } ] },
], [(s) => "\"" + RANKNAME(s) + ". Shouldn't you be on a tour?\""], "duel_terraces");

TALK("brant", "day2", [
  TXT("In the Rare Hall lobby Brant leans across the passage that goes up to the common room, one shoulder on each wall, so that anybody going up has to ask."),
  SAY("brant", (s) => "\"Well. " + RANKNAME(s) + ", in blue country.\" He doesn't move. \"Visitors sign the book. There isn't a book.\" The early laugh. \"Relax. It's a joke.\""),
  SAY("brant", "\"Up there's the good sofas and the mural, and a draft table nobody from the Row has ever sat at.\" His rings tap the wall. \"I like knowing who goes up.\""),
  { choice: [
    { text: "\"Nice chain. Is it a family thing?\"", steps: [
      ME("\"Nice chain. Is it a family thing?\""),
      SAY("brant", "His hand closes over it. \"It's a chain.\" The laugh comes, but late this time, and there's nothing in it. \"Go on up, if you're going.\""),
      AFF("brant", -1, "Asked about the chain.") ] },
    { text: "\"Excuse me. Can I get past?\"", steps: [
      ME("\"Excuse me. Can I get past?\""),
      SAY("brant", "He waits exactly one beat longer than he needs to, then turns sideways. \"See? Manners. You'd be surprised how many gray collars just stand there.\""),
      AFF("brant", 1, "Asked to get past, politely.") ] },
    { text: "\"Who are you waiting for?\"", steps: [
      ME("\"Who are you waiting for?\""),
      SAY("brant", "\"Nobody. Everybody. The lobby's where you find out who's somebody.\" He looks past you at the stairs. \"You're not, yet. Don't take it hard.\"") ] } ] },
], [(s) => "\"" + RANKNAME(s) + ". Ask nicely.\""], "rare_lobby");

TALK("brant", "classes", [
  TXT("Brant has his table on the terraces at lunch, shuffling a deck box of cards that look too good for it."),
  SAY("brant", "\"I'll play anybody for anything. I don't lose to gray collars.\" He looks at you as if pricing something. \"Not today, though. Today I'm eating.\""),
  LEARN("brant_7", "brant_dislike_6"),
  { choice: [
    { text: "\"Anybody? For anything?\"", steps: [
      SAY("brant", "\"Anybody.\" He taps the box with a ringed finger. \"You'd be amazed what people put on a table once somebody's laughed at them.\" The early laugh. \"Finish your sandwich, Wildcard. You'll keep.\"") ] },
    { text: "\"Those are nice cards. All yours?\"", steps: [
      TXT("The shuffle doesn't stop, but it slows down."),
      SAY("brant", (s) => "\"They're in my box, " + RANKNAME(s) + ".\" He squares the deck and shuts the lid on it. \"That's what 'yours' means. They'll get to it in Lore.\""),
      NOTE("brant", "Shuts the lid when you ask whether the cards in his box are his."),
      AFF("brant", -1, "Asked whose cards they were.") ] },
    { text: "\"Enjoy your lunch.\"", steps: [
      SAY("brant", "He looks for the joke in it, and doesn't find one. \"Yeah,\" he says. \"Okay.\"") ] } ] },
], ["\"Eating. Go away.\""]);

TALK("brant", "club_fair", [
  SAY("brant", "\"Clubs.\" He watches the fair as if it were a zoo. \"Knitting for losers. The only club that matters is the Battle Team, and they haven't got a stall, have they? They don't need one.\"", AND(AT6("brant", "fair"), NOINV)),
  SAY("brant", "\"Clubs.\" He watches the fair as if it were a zoo. \"Knitting for losers. Look at them. Twenty minutes in a line to write their name on a list nobody's ever going to read.\"", (s) => AT6("brant", "fair")(s) && !NOINV(s)),
  SAY("brant", "\"Fair's over, and everybody's got a flyer and a badge. Badges. Like the board doesn't already say who you are.\"", (s) => !AT6("brant", "fair")(s)),
  SAY("brant", "He looks over his shoulder first. \"Tann's a mascot. The Captain's dog. Somebody should say it.\" Having said it, quietly, he looks over his shoulder again."),
  LEARN("brant_dislike_1", "brant_3"),
], ["\"What? Nobody heard that.\""]);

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
], ["\"Offer stands. Tuition.\""]);

TALK("brant", "week2", [
  TXT("Brant has his usual table on the terraces. At the next one a first-year sits very straight behind an open binder. One pocket on the page is empty.", (s) => WHERE("brant", s) !== "lobby"),
  TXT("Brant has the passage to the Rare common room again, one shoulder on each wall. On the lobby sofa a first-year who has come all the way up from the Row sits very straight with a binder open on his knees. One pocket on the page is empty.", AT6("brant", "lobby")),
  SAY("brant", (s) => "\"First sheet's out. You moved, " + RANKNAME(s) + ". Up, down, I don't care.\" He taps the chain at his throat. \"I just like knowing the numbers.\""),
  SAY("brant", "He sees where you're looking. \"Trading's legal. Ask anybody. Ask the vice-president.\" He doesn't turn round. \"He's just sad because he's bad at it.\""),
  LEARN("brant_1"),
  { choice: [
    { text: "Ask the first-year what used to be in the gap.", steps: [
      TXT("The first-year looks at Brant before he looks at you. \"Nothing,\" he says. \"It was a trade.\""),
      SAY("brant", "\"See? It was a trade.\" He spreads his hands, so that all the rings show. \"Look how happy he is.\""),
      TXT("The boy packs up. On his way past you he says the name of the card, once, very quietly, as if somebody ought to know it. Then he goes."),
      NOTE("brant", "In your second week a first-year sat near him with a gap in his binder. He looked at Brant before he said it was a trade.") ] },
    { text: "\"Whose idea was the trade? His or yours?\"", steps: [
      SAY("brant", "\"His.\" The laugh comes early, and nobody joins in. \"Go on. Ask him. Ask him right here.\""),
      TXT("Behind Brant's shoulder the first-year shakes his head at you, very slightly. Please don't."),
      { choice: [
        { text: "Let it go, for his sake.", steps: [
          TXT("You let it go. The boy breathes out. Brant hears that, too, and files it under winning."),
          SAY("brant", (s) => "\"That's what I thought, " + RANKNAME(s) + ".\"") ] },
        { text: "\"I'm asking you.\"", steps: [
          SAY("brant", "The rings stop. \"You ask a lot of questions for somebody with a binder of his own.\" He says it quite softly. It is the first thing he has said today that isn't a joke."),
          AFF("brant", -1, "Asked me about a trade in front of people.") ] } ] } ] },
    { text: "Sit down next to the first-year and ask to see the rest of the binder.", steps: [
      TXT("He turns the page fast, past the gap. The next one is all Creatures. He has opinions about every one of them, and after the third he forgets to whisper."),
      SAY("brant", "\"Cute. Study group.\" Brant waits for somebody to laugh. Then he finds something to look at on the other side of the room.", AT6("brant", "lobby")),
      SAY("brant", "\"Cute. Study group.\" Brant waits for somebody to laugh. Then he finds something to look at on the other side of the terrace.", (s) => WHERE("brant", s) !== "lobby"),
      TXT("By the bottom of the page the boy has stopped sitting so straight.") ] },
    { text: "\"See you around, Brant.\"", steps: [
      SAY("brant", "\"You will.\" Behind him the binder closes, very quietly.") ] } ] },
], ["\"Numbers. I like numbers.\""]);

// ══ CHUCK ══ (kein Duell vor Tag 15)
TALK("chuck", "day2", [
  TXT("Outside the bolted half-door of the boat shed behind the Design Lab, Chuck sits on a lobster pot in his old field jacket, sorting a shoebox of old sketches into three piles that follow no rule anybody else could name."),
  SAY("chuck", "\"Orientation! Did they tell you about me? Founder, honorary lecturer, gloriously unreliable.\" He points the mug at you. \"The last one is the only true bit.\""),
  SAY("chuck", "\"A card isn't a picture of a thing. It's a promise somebody made about a thing. Write that down. No, don't. You'll lose it. Remember it. Better.\""),
  LEARN("chuck_x_card_is_promise"),
  SAY("chuck", "\"Classes tomorrow! Lore first. Prof. Ashdown will tell you not to believe my stories. She's quite right. Believe them anyway; it's more fun.\""),
], ["\"Still here? Good. The kettle's thinking about it.\""]);

TALK("chuck", "classes", [
  TXT("On the boathouse slipway Chuck is redoing every knot on a row of kayaks, one after another, muttering about whoever tied them."),
  SAY("chuck", "\"Who taught this island to tie a cleat hitch? Whoever it was, I hope they're happy, wherever they've drifted to.\" He finishes one with a snap."),
  SAY("chuck", "\"You were there this morning! Was I good? Don't tell me. I teach Fridays, when I remember it's Friday.\""),
  SAY("chuck", "\"Balanced? Nothing alive is balanced. I want it fair. Different word. That one you can write down.\""),
  LEARN("chuck_x_fair_not_balanced"),
  NOTE("chuck", "Was a deckhand before he was a designer, and reties every knot he sees tied wrong."),
  LEARN("chuck_2", "chuck_like_5"),
  SAY("chuck", "\"Bonfire tonight! The Commons sing. Terribly. Wonderfully. Go and sing.\"", (s) => s.minutes < 1140),
], ["\"Over, under, through. Again. No, the other over.\""]);

TALK("chuck", "club_fair", [
  TXT("Chuck drifts through the Club Fair with his mug, signing up for everything: the astronomy club, the gardening club, a first-year's petition, twice, in two different inks.", AT6("chuck", "fair")),
  SAY("chuck", "\"When Tarleinn and I crossed the Sandlands—no, stay, this is relevant—we had one canteen and a deck of sixty. Guess which one we rationed.\""),
  { think: "Tarleinn. My online handle. He can't possibly know that. He's just telling a story." },
  LEARN("chuck_x_tarleinn"),
  SAY("chuck", "He waits, delighted, for an answer you don't have. \"Exactly! Clubs are just like that.\" And he is off before you can ask how.", AT6("chuck", "fair")),
  SAY("chuck", "\"Did you join a club? I joined seven. I'll go to none of them and they'll all forgive me, which is the great privilege of being old and on a plaque.\"", (s) => WHERE("chuck", s) !== "fair"),
], ["\"The canteen, obviously. You can't drink a deck. We tried.\""]);

TALK("chuck", "bonfire", [
  TXT("The Quad is gray and empty except for Chuck, walking the gravel paths in a rumpled olive field jacket, talking quietly to nobody in particular. He stops when he sees you."),
  SAY("chuck", "\"Early bird. Or a late one. I heard the Commons singing last night all the way up at the workshop. Terrible. Wonderful. Somebody had a voice like a foghorn.\""),
  SAY("chuck", "\"I don't sleep much. Old men and lighthouses.\" The voice drops, short, and comes straight back up. \"Go and get breakfast before the Tower eats it all.\""),
  { choice: [
    { text: "\"Have you tried a cup of warm milk before bed?\"", steps: [
      SAY("chuck", "\"Warm milk!\" The mustache considers it with enormous dignity. \"I've tried everything. The milk and I parted on bad terms.\" A shorter laugh than usual.") ] },
    { text: "\"Lighthouses?\"", steps: [
      SAY("chuck", "\"Up all night, keeping an eye on things nobody else is watching.\" He waves a hand at the dark windows. \"Somebody has to.\"") ] } ] },
  NOTE("chuck", "Sleeps badly and walks the campus before dawn, talking to nobody in particular."),
  LEARN("chuck_6"),
  SAY("chuck", "\"Town Saturday! The carts go from the main gate at nine, and on the hour till twelve. Sign out at the lodge, or the big lad with the lantern comes looking.\""),
  { choice: [
    { text: "\"Nine at the main gate. Got it.\"", steps: [
      SAY("chuck", "\"And sign out! The lad with the lantern is very kind and very large.\"") ] },
    { text: "\"Do you even need to sign out? You built the place.\"", steps: [
      SAY("chuck", "\"Built it? I drew some of it. On napkins.\" The twinkle dims a notch. \"Everybody signs out. Especially the ones on plaques.\"") ] } ] },
], ["\"Breakfast. Go. I'm only talking to the fountain.\""]);

TALK("chuck", "town", [
  TXT("On the harbor quay Chuck is down on one knee retying a fishing boat's mooring line, while the fisherman who tied it stands over him, arguing and losing."),
  SAY("chuck", "\"Hands don't forget.\" He tugs the line tight. \"First Saturday in town! Have you had the fried squid from the cart by the steps? No? Good. Don't. Have the bread.\""),
  { choice: [
    { text: "\"Shouldn't you let him tie it? It's his boat.\"", steps: [
      SAY("chuck", "\"Should I?\" He glances up at the fisherman, who has stopped arguing. \"He thinks so too.\" He finishes the knot anyway, a little slower.") ] },
    { text: "\"Why not the squid?\"", steps: [
      SAY("chuck", "\"Because I've had it.\" Darkly. \"Once. Never twice.\"") ] } ] },
  LEARN("chuck_2"),
  SAY("chuck", "\"People will tell you where I get my ideas. Don't believe any of them. Don't ask an old man where he gets his ideas, either. He might tell you, and then where would we both be?\""),
  { choice: [
    { text: "\"Then I won't ask.\"", steps: [
      SAY("chuck", "\"Good! Ask me about dragons instead. Those I'll answer all day.\"") ] },
    { text: "\"Fair enough. At your age, you've earned a few secrets.\"", steps: [
      SAY("chuck", "\"At my age.\" The mustache twitches. \"I say old man. Other people are supposed to argue.\"") ] } ] },
], ["\"The bread. Trust an old sailor about bread.\""]);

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
    { text: "\"Straight answer, Chuck: who actually owns the card licenses now?\"", steps: [
      SAY("chuck", "\"Ah.\" The beam stays where it is, but the story goes out of it like air out of a sail. \"Licenses. Lawyers. Boards. Ask me about dragons instead. I know more true things about dragons.\""),
      LEARN("chuck_dislike_2"),
      { flag: "chuck_story_hour_told" }, NOTE("chuck", "Opens his workshop on Mondays at three, from the fifteenth: tea, a story, and games against the Founder for a silly ante."),
      AFF("chuck", -1, "You pinned him down about the licenses.") ] },
    { text: "\"What counts as a silly ante?\"", steps: [
      SAY("chuck", "\"A button. A promise to sing. A biscuit, broken exactly in half.\" Deeply serious. \"Never money. Money makes people play like accountants.\""),
      LEARN("chuck_dislike_2"),
      { flag: "chuck_story_hour_told" }, NOTE("chuck", "Opens his workshop on Mondays at three, from the fifteenth: tea, a story, and games against the Founder for a silly ante."),
      AFF("chuck", 1, "You asked about the ante, not the stakes.") ] } ] },
], ["\"Monday. Three. A silly ante. Tell your friends.\""]);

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
  if (own) steps.push({ label: "own" }, ...own, { flag: F }, { talk: true, time: 5 }, { end: true });
  scene("talk_" + id + "_tod", { steps });
}
})(defineWorld, defineScene);
</script>
