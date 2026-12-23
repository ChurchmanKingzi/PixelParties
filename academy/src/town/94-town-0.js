<script>/* 94-town-0.js */
// STADTFIGUREN (Port Mulligan), Rahmen: die 34 Bibelfiguren aus der Stadt, die bis jetzt nur in der Bibel standen (Inês, Ravi, Aurèle,
// Tinka, der Proprietor, Hesper, Sal, Bram, Dr. Aydın, Clementine, Constable Pryor, Nell, Leo, Luz, Mayor Pelletier, Ezekiel, Juno, Ola,
// Ox, Hob, die drei Kalloway-Schwestern, Ms. Ashby, Fergus, Rosalind, Gus, Wynn, Enzo, Hamish, László, Old Tamsin, Greta, Marisol).
// Wunsch des Spielgestalters: „Make sure the new town NPCs all have a high level of detail, with their own gifts, secrets, maybe even
// quests etc.“ Diese Datei: Personen-Fenster (DATA.people, Bezeichnungen vor dem Kennenlernen), Pixel-Sprites (DATA.px; die PNGs
// erzeugt tools/town-sprites.js), Plätze und Zeiten (STORY.talkAt, Bibel: Arbeitsorte und Zeiten), Duelldecks für Herausfordern und
// Karten schenken (49-card-gifts.js, addDeck), Spielstärke, Kinder (Leo, Luz, Nell spielen nie um Geld), das abends geöffnete
// Gasthaus (Bibel: „whose dining room serves an evening meal to anyone“) und die Bausteine STORY.town8 für die Gespräche.
// Gespräche: 94-town-a.js und 94-town-b.js (Main Street), 94-town-c.js (Hafen), 94-town-d.js (Gasthaus, Arcade, Nachtmarkt, Bar). Je Figur EINE Szene
// talk_<id>_day2 (gilt nach 99-talk-route.js für alle späteren Stufen): Kennenlernen mit vollem Namen (MET), Begrüßung nach Lage,
// ein Themenmenü (jedes Thema einmal; Lob +1, unbedachte Antworten −1 und LEARN der Abneigung, bloßes Fragen 0), Deck (DECK),
// ein Geheimnis ab Zuneigung (AFFV) bzw. nach einer kleinen Aufgabe, Smalltalk reihum (ROT, 93-talk-g6.js). Neue Flags: t8_<thema>.
// Läden ohne eigenes Fenster: Inês verkauft Coffee, Iced Tea und Pastry (drinks.js wirkt), Hamish die Hausgetränke der Mulligan,
// der Proprietor einzelne Commons (je Karte einmal, 25 SC) und Kuriositäten für die Aufgaben (Gegenstände in S.items).
(function (world, scene) {
const W = STORY.world, L = W.locations, EPO = STORY.epoch;
const T = STORY.town8 = {};
const IDS = ["ines", "ravi", "aurele", "tinka", "proprietor", "hesper", "sal", "bram", "yusuf", "clementine", "dot", "nell", "leo", "luz",
  "augustin", "ezekiel", "juno", "ola", "tomasz", "hob", "ada", "bess", "constance", "imogen", "fergus", "rosalind", "gus", "wynn", "enzo",
  "hamish", "laszlo", "tamsin", "greta", "marisol"];
T.IDS = IDS;

// ── Personen-Fenster, Sprites, Bezeichnungen vor dem Kennenlernen (wie fnd.js UNMET, wo es dort eine gibt) ──
if (typeof DATA !== "undefined") {
  DATA.px = DATA.px || [];
  for (const id of IDS) if (DATA.px.indexOf(id) < 0) DATA.px.push(id);
  const P = (name, first, deck, heroes) => ({ name, first, romance: false, deck: deck ? { name: deck, heroes, key: [] } : null, bonds: [] });
  const add = {
    ines: P("Inês Carvalho", "Inês", "To Attain Divinity", ["Barker, the Monster Tamer", "Archibald, the Archmage", "Kazena, the Storming Rebel"]),
    ravi: P("Ravi Menon", "Ravi", "Morph and Kill!", ["Alice, the Puppeteer Girl", "Waflav, the Metamorphing Monstrosity", "Cooldin, King of Coolness"]),
    aurele: P("Aurèle Fontaine", "Aurèle", null),
    tinka: P("Tinka Horvath", "Tinka", "Safety Pins", ["Tazune, the Angry Hot-Blood", "Mirjam, the Fallen Cute Angel", "Nieht, the Blitz Blade"]),
    proprietor: P("The Proprietor", "The Proprietor", null),
    hesper: P("Hesper Quigley", "Hesper", "Correspondence", ["Thep, the Court Scribe", "Yukana, the Scholar on the Run", "Tushu, the Knowledge Keeper"]),
    sal: P("Salvatore \"Sal\" Benedetti", "Sal", "The Window Table", ["Garius, the Great Reformer", "Tharx, the Never-Losing General", "Teocuilatl, the Embodiment of Gods"]),
    bram: P("Bram de Wit", "Bram", null),
    yusuf: P("Dr. Yusuf Aydın", "Dr. Aydın", "Dispensary", ["Nicolas, the Hidden Alchemist", "Kassaran, Seer of Everything", "Fiedel, the Mercenary Mage"]),
    clementine: P("Clementine Arbuckle", "Clementine", null),
    dot: P("Dorothea \"Dot\" Pryor", "Constable Pryor", "Beat Cop", ["Boris, the Guardian of Blackport", "Vena, the Bounty Huntress", "Sorin, the Warden of Blood Rock"]),
    nell: P("Nell Fairweather", "Nell", "Finders Keepers", ["Zwei, the Lucky Thief", "Key, the Cursed Thief", "Patty, the Ninja of Revenge"]),
    leo: P("Leo Ruiz", "Leo", "Biggest Monsters Ever", ["Peter Röll, the Protagonist", "Gobbo, Chief of Goblin", "Card Game Player Inya"]),
    luz: P("Luz Ruiz", "Luz", "Shiny Things", ["Cute Angel Molinda", "Maho, the Cute Magical Girl", "Thalia, the Fun Fairy"]),
    augustin: P("Augustin Pelletier", "Mayor Pelletier", "Town and Gown", ["Don Quisto, the Gold Seeker", "Layn, Defender of Deri", "Cute Starlet Megu"]),
    ezekiel: P("Ezekiel Marsh", "Ezekiel", "Churchyard", ["Styx, the Gate to the Spirit World", "Rick, the Trigger Happy Undertaker", "Hel, the Bound Specter"]),
    juno: P("Juno Castellanos", "Juno", "Spellbound Chaos", ["Victorica, the Eternal Empress", "Chaos-Diamond, the Cracked Keeper", "Tryse, the Shadow Slayer"]),
    ola: P("Ola Bergsland", "Ola", "Setlist", ["Tempeste Moana, the Rain Singer", "Elana, the Rocky Rebel", "Jenny, the Class Fairy"]),
    tomasz: P("Tomasz \"Ox\" Wierzbicki", "Ox", "Going Once", ["Bill, the Angry Auctioneer", "Rool, the Troll Guard", "Heragas, the Monster Slayer"]),
    hob: P("Hob Penhallow", "Hob", "Tall Tales", ["Kit, the Shark Researcher", "Monsieur Pete, the Booty Raider", "Blackstache, Scourge of the Pixel Seas"]),
    ada: P("Ada Kalloway", "Ada", null),
    bess: P("Bess Kalloway", "Bess", "Network", ["Alleria, the Queen of Spiders", "Sabrina, the Psychic Witch", "Marianne, the Cocky Caretaker"]),
    constance: P("Constance Kalloway", "Constance", "Shadows over Blackport", ["Bill, the Angry Auctioneer", "Arthor, the King of Blackport", "Jenny, the Class Fairy"]),
    imogen: P("Imogen Ashby", "Ms. Ashby", "Flags at Six", ["Tempeste, the Weather Fairy", "Kazena, the Storming Rebel", "Gon, the Frostbringer"]),
    fergus: P("Fergus Mallory", "Fergus", "Last Orders", ["Sparrow, the Bumbling Buffoon", "Xal, the Animated Armor", "Fairy Queen Crestina, the Creation Fairy"]),
    rosalind: P("Rosalind Mallory", "Rosalind", null),
    gus: P("Gus Pallino", "Gus", "Day One", ["Chuck, the Crazy Veteran", "Alex, Trainer of Heroes", "Bomb Berserker Bartas"]),
    wynn: P("Wynn Achterberg", "Wynn", "Prize Counter", ["Cute Annoyance Mini", "Omikron, the Faceless Illusionist", "Visionary Genius Heinz"]),
    enzo: P("Enzo Bassi", "Enzo", "Poison Torture", ["Fiona, the Princess of Blackport", "Reiza, the Chief Tormentor", "Medea, the Swamp Witch"]),
    hamish: P("Hamish Rourke", "Hamish", "Gates to Hell", ["Nicolas, the Hidden Alchemist", "Silent Water Mizune", "Treasure Huntress Semi"]),
    laszlo: P("László Vrba", "László", "Dance of the Butterflies", ["Elana, the Rocky Rebel", "Beato, the Butterfly Witch", "Willy, the Valiant Leprechaun"]),
    tamsin: P("Old Tamsin", "Old Tamsin", null),
    greta: P("Margarethe \"Greta\" Holm", "Greta", "Darkroom", ["Tryse, the Shadow Slayer", "Kohta, the Silent Observer", "Locke, the Unseen Saboteur"]),
    marisol: P("Marisol Ortega", "Marisol", "Bloody King Zi", ["Cooldin, King of Coolness", "Timeless King Zi", "Kazena, the Storming Rebel"]),
  };
  DATA.people = DATA.people || {};
  for (const [k, v] of Object.entries(add)) if (!DATA.people[k]) DATA.people[k] = v;
  DATA.alias = DATA.alias || {};
  const al = {
    ines: "Woman in a yellow headscarf", ravi: "Barista with a gold stud", aurele: "Tall man with a tape measure", tinka: "Girl with safety pins",
    proprietor: "Man with a jeweler's loupe", hesper: "Woman with inky fingers", sal: "Barber with a white mustache", bram: "Floury baker",
    yusuf: "Pharmacist in a bow tie", clementine: "Tiny postmistress", dot: "Police officer with a bicycle", nell: "Barefoot girl in a big jacket",
    leo: "Boy with a bandaged nose", luz: "Girl with glitter stickers", augustin: "Man with a chain of office", ezekiel: "Old man with a lantern",
    juno: "Woman in a judge's vest", ola: "Busker with a guitar", tomasz: "Huge man in a rubber apron", hob: "Old fisherman with a glass eye",
    ada: "Net mender in a blue headscarf", bess: "Net mender in a red headscarf", constance: "Net mender in a green headscarf",
    imogen: "Woman with binoculars", fergus: "Red-bearded innkeeper", rosalind: "Woman with a ring of keys", gus: "Man in a Hawaiian shirt",
    wynn: "Boy behind the prize counter", enzo: "Card dealer in sunglasses", hamish: "Bartender with red curls", laszlo: "Man in a waistcoat",
    tamsin: "Old woman with a gull", greta: "Woman with a loupe on a cord", marisol: "Cook with a ladle" };
  for (const [k, v] of Object.entries(al)) if (!DATA.alias[k]) DATA.alias[k] = v;
}

// ── Zeit ──
const DOW = (s) => ((s.day - 1) % 7 + 7) % 7, MON = 0, TUE = 1, WED = 2, THU = 3, FRI = 4, SAT = 5, SUN = 6;
const HM = (t) => { const p = t.split(":"); return (+p[0]) * 60 + (+p[1]); };
const H = (a, b) => (s) => s.minutes >= HM(a) && s.minutes < HM(b);
const AND = (...f) => (s) => f.every(g => g(s)), OR = (...f) => (s) => f.some(g => g(s)), NOT = (f) => (s) => !f(s);
const WDAYS = (...w) => (s) => s.day >= 2 && w.indexOf(DOW(s)) >= 0;
const D2 = (s) => s.day >= 2;
const MARKET = [6, 20, 34, 48, 62, 76, 90, 104, 111, 125, 139, 153, 167, 181, 195, 209];   // Night Market (wie 93-talk-g7.js)
const MKT = (s) => MARKET.indexOf(s.day) >= 0;
Object.assign(T, { DOW, MON, TUE, WED, THU, FRI, SAT, SUN, HM, H, AND, OR, NOT, WDAYS, D2, MKT });

// ── Plätze ── wie 93-talk-g7.js: nur nach den eigenen Placements und nicht, solange die Figur in einer anderen Szene steht
// Runde 7: Arbeitsorte teils in die neuen Viertel verlegt (Bäckerei und Post in den Old Lanes, Rathaus am Market Square, Kirche
// und Kirchhof auf Church Hill, Netzgrün und Räucherei in Fishermen's Row, Harbormaster's Office an der Werft). Wohnsitze und
// „abends zu Hause“: 95-homes.js (STORY.homes; dort auch die Türen der Wohnhäuser und die Hausnamen).
let OTH = null;
const busy = (id, s) => {
  if (!OTH) { OTH = {}; for (const l of Object.values(L)) for (const o of l.objects || []) if (o.sprite && !o._amb && !/^talk_/.test(String(o.id))) (OTH[o.sprite] = OTH[o.sprite] || []).push(o); }
  return (OTH[id] || []).some(o => { try { return typeof o.when === "function" ? !!o.when(s) : false; } catch (e) { return false; } });
};
const PUT = (id, lid, spot, cond) => STORY.talkAt.push({ id, lid, spot, tag: "t8_" + STORY.talkAt.length, when: (s) => EPO(s) !== "arrival" && D2(s) && cond(s) && !busy(id, s) });
const ALL = () => true, MOSA = NOT(WDAYS(SUN)), MOFR = WDAYS(MON, TUE, WED, THU, FRI), TUSA = WDAYS(TUE, WED, THU, FRI, SAT);
const OPEN_MUL = AND(NOT(WDAYS(TUE)), H("18:00", "23:59"));                 // The Mulligan (wie 91-ambient.js)
const ARC_LATE = (s) => s.minutes < ((DOW(s) === FRI || DOW(s) === SAT) ? 1439 : 1320);

// Main Street (town_north) und Läden
PUT("ines", "cafe", ["town_north__0", 10, 4], H("08:00", "17:00"));                                         // hinter dem Tresen
PUT("ravi", "cafe", ["town_north__0", 14, 4], AND(WDAYS(SAT, SUN), H("09:00", "17:00")));                   // Wochenendhilfe
PUT("ravi", "broadcast_studio", ["campus_east", 30, 16], AND(WDAYS(TUE, FRI), H("19:00", "22:00")));        // „some evenings“ vor dem Studio
PUT("aurele", "boutique", ["town_north__1", 11, 4], AND(TUSA, H("09:00", "17:00")));
PUT("tinka", "boutique", ["town_north__1", 4, 7], AND(TUSA, H("09:00", "17:00")));
PUT("tinka", "arcade", ["harbour__2", 2, 8], AND(WDAYS(FRI), H("18:00", "22:00")));                         // freitags in der Arcade
PUT("proprietor", "pawn_shop", ["town_north__3", 8, 6], AND(TUSA, H("10:00", "17:00")));                    // hinter dem Ladentisch
PUT("hesper", "main_street", ["town_north", 20, 45], AND(MOSA, H("09:00", "17:30")));                       // vor Quigley & Daughter
PUT("sal", "main_street", ["town_north", 53, 38], AND(MOSA, H("09:00", "18:00")));                          // Spieltisch im Fenster der Barbierstube
PUT("bram", "w_well_court", ["old_lanes__17", 4, 5], H("05:00", "12:00"));                                  // hinter dem Tresen der Bäckerei an der Well Court (Runde 7; fresh at five, gone by nine)
PUT("yusuf", "main_street", ["town_north", 12, 14], AND(MOSA, H("08:30", "18:00")));                        // vor Mulligan Chemist, Barometer an der Tür
PUT("clementine", "w_well_court", ["old_lanes__6", 9, 4], OR(AND(MOFR, H("09:00", "16:00")), AND(WDAYS(SAT), H("09:00", "12:00"))));   // Post Office in den Old Lanes (Runde 7)
PUT("dot", "main_street", ["town_north", 48, 45], AND(MOSA, H("08:00", "12:00")));                          // Wache, Lost & Found
PUT("dot", "harbor", ["harbour", 45, 21], AND(MOSA, H("13:00", "17:00")));                                  // Runde am Hafen
PUT("dot", "main_street", ["town_north", 34, 17], AND(D2, H("19:00", "22:00"), NOT(H("15:00", "19:00"))));   // Abendrunde mit Gladys
PUT("augustin", "w_townhall", ["market__19", 12, 4], AND(MOFR, H("09:00", "12:00")));                        // Rathaus am Market Square, neben dem Pult (Runde 7)
PUT("augustin", "main_street", ["town_north", 26, 19], AND(MOSA, H("14:00", "17:00")));                     // „on duty“ auf der Café-Terrasse
PUT("ezekiel", "w_church", ["church_hill__8", 17, 7], OR(H("07:00", "08:00"), H("17:30", "18:30")));          // in der Kirche: Glocke um sieben und sechs (Runde 7)
PUT("ezekiel", "w_graveyard", ["church_hill", 23, 16], H("08:00", "17:30"));                                // im Kirchhof bei den Gräbern
PUT("juno", "card_shop", ["town_north__2", 8, 4], OR(AND(WDAYS(SAT), H("10:00", "17:00")), AND(WDAYS(FRI), H("18:00", "21:30"))));
PUT("ola", "main_street", ["town_north", 36, 16], H("15:00", "19:00"));                                      // busking
PUT("ola", "w_market", ["market", 50, 38], AND(WDAYS(WED, SAT), H("10:00", "13:00")));                      // Musikpavillon am Market Square, an den Markttagen (Runde 7)
PUT("leo", "main_street", ["town_north", 38, 33], AND(WDAYS(SAT, SUN), H("10:00", "17:00")));
PUT("luz", "main_street", ["town_north", 40, 33], AND(WDAYS(SAT, SUN), H("10:00", "17:00")));
// Hafen (harbour) und Häuser am Hafen
PUT("leo", "harbor", ["harbour", 8, 26], AND(MOFR, H("15:00", "18:30")));
PUT("luz", "harbor", ["harbour", 10, 26], AND(MOFR, H("15:00", "18:30")));
PUT("nell", "harbor", ["harbour", 16, 27], AND(NOT(MKT), H("08:00", "18:00")));
PUT("nell", "night_market", ["harbour", 22, 23], AND(MKT, H("17:00", "22:00")));
PUT("nell", "main_street", ["town_north", 51, 24], AND(NOT(MKT), H("18:00", "20:30")));
PUT("tomasz", "fish_market", ["harbour__0", 5, 4], AND(MOSA, H("06:00", "11:00")));
PUT("tomasz", "w_smokehouse", ["fishers_row__4", 8, 4], AND(MOSA, H("12:00", "16:00")));                    // nachmittags in der Räucherei (Runde 7)
PUT("hob", "harbor", ["harbour", 10, 12], AND(MOSA, H("08:00", "18:00")));                                   // vor Penhallow's Tackle & Hardware
PUT("hob", "harbor", ["harbour", 36, 44], AND(WDAYS(SUN), H("06:00", "11:00")));                             // sonntags auf dem Steg
PUT("ada", "w_net_green", ["fishers_row", 29, 31], H("09:00", "16:00"));                                      // am Netzgrün in Fishermen's Row (Runde 7)
PUT("bess", "w_net_green", ["fishers_row", 31, 31], H("09:00", "16:00"));
PUT("constance", "w_net_green", ["fishers_row", 33, 31], H("09:00", "16:00"));
PUT("imogen", "harbor", ["harbour", 44, 38], H("06:00", "08:00"));                                           // am Turm: Flaggen um sechs
PUT("imogen", "w_customs", ["shipyard__9", 8, 4], OR(H("08:00", "12:00"), H("14:00", "17:00")));            // Harbormaster's Office an der Werft (Runde 7)
PUT("tamsin", "harbor", ["harbour", 34, 30], H("07:00", "17:00"));                                           // die Hafenbank
PUT("greta", "harbor", ["harbour", 61, 13], AND(MOSA, H("09:00", "17:00")));                                 // vor Holm Photographic
PUT("marisol", "harbor", ["harbour", 46, 26], H("18:00", "23:59"));                                          // Noodle Bar (18 bis 1 Uhr)
PUT("enzo", "night_market", ["harbour", 41, 13], AND(MKT, H("18:00", "23:30")));
PUT("enzo", "harbor", ["harbour", 52, 22], AND(NOT(MKT), WDAYS(WED, FRI), H("19:00", "22:30")));
// Gasthaus, Bar, Arcade
PUT("fergus", "inn", ["harbour__3", 5, 9], H("18:00", "22:00"));
PUT("rosalind", "inn", ["harbour__3", 9, 4], H("18:00", "22:00"));
PUT("hamish", "bar", ["harbour__1", 10, 4], AND(WDAYS(FRI, SAT), H("18:00", "23:59")));
PUT("laszlo", "bar", ["harbour__1", 16, 8], AND(NOT(WDAYS(TUE)), (s) => s.day !== 26, H("19:00", "23:59"))); // der Ecktisch (Tag 26: Friday Night Draft, 55b-friday-draft.js)
PUT("gus", "arcade", ["harbour__2", 16, 5], AND(H("12:00", "23:59"), ARC_LATE));                            // beim Eckautomaten
PUT("wynn", "arcade", ["harbour__2", 13, 12], AND(TUSA, H("15:00", "21:00")));                              // Preistheke
T.PUT = PUT; T.busy = busy; T.OPEN_MUL = OPEN_MUL;

// ── Gasthaus „The Drowned Anchor“: Speisesaal 18–22 Uhr für alle (Bibel), sonst nur Gäste ──
if (STORY.ambient && STORY.ambient.LOCKS) STORY.ambient.LOCKS.harbour__3 = [AND(D2, H("18:00", "22:00")), (s) => s.day >= 2 && s.minutes < HM("18:00")
  ? "The Drowned Anchor serves supper to anyone from six. Until then it's guests only, and I'm not a guest."
  : "The Drowned Anchor's dining room is shut for the night. Supper's from six to ten."];

// ── Duelldecks (public/campaign/decks/academy_<id>.txt; Start-Fähigkeiten der Helden aus src/cards.json; Schlüsselkarten: die ersten
//    vier Einträge von decks.DECKS.<id>.gist in pa-data.json) ──
const CG = STORY.cardGift || {}, DP = STORY.duelPrize || {};
const DECKS = {
  ines: { h: ["Barker, the Monster Tamer", "Archibald, the Archmage", "Kazena, the Storming Rebel"], a: ["Summoning Magic", "Training", "Adventurousness", "Support Magic"],
    m: ["Chain Lightning", "Compulsory Body Swap", "Dark Gear", "Divine Gift of Sacrifice", "Divinity", "Eraser Beam", "Flame Avalanche", "Forbidden Zone", "Golden Ankh", "Guardian Angel", "Hell Fox", "Idol of Crestina", "Magic Hammer", "Martyry", "Performance", "Prophecy of Tempeste", "Rusty Touch", "Sacrifice to Divinity", "Ska Harpyformer", "Tea", "The Yeeting", "Treasure Chest", "Wisdom"],
    k: ["Sacrifice to Divinity", "Archibald, the Archmage", "Wisdom", "Martyry"] },
  ravi: { h: ["Alice, the Puppeteer Girl", "Waflav, the Metamorphing Monstrosity", "Cooldin, King of Coolness"], a: ["Destruction Magic", "Summoning Magic", "Cannibalism", "Toughness"],
    m: ["Aggressive Town Guard", "Alchemy", "Arcane Lamp", "Cottage at the Forest's Edge", "Deep-Drowned Waflav", "Disgruntled Forest Warden", "Fighting", "Flamebathed Waflav", "Heavy Hit", "Juice", "Leadership", "Performance", "Powder Keg", "Quick Attack", "Ska Harpyformer", "Stormkissed Waflav", "Swampborne Waflav", "Thunderstruck Waflav", "Voice in your Head"],
    p: ["Elixir of Quickness", "Magnetic Potion", "Poison Vial"], k: ["Waflav, the Metamorphing Monstrosity", "Stormkissed Waflav", "Alice, the Puppeteer Girl", "Disgruntled Forest Warden"] },
  tinka: { h: ["Tazune, the Angry Hot-Blood", "Mirjam, the Fallen Cute Angel", "Nieht, the Blitz Blade"], a: ["Adventurousness", "Charme", "Terror", "Training"],
    m: ["Fighting", "Destruction Magic", "Quick Attack", "Attack", "Heavy Hit", "Knife Throw", "Glass Sword", "Spiky Armor", "Burning Finger", "Fire Bolts", "Big Oopsie", "Rocket Fist", "Backstab", "Pusher", "Kai, the Rowdy", "Possessed Blade of Sinister Vengeance", "Thunder Trumpet", "Cheering Rabbit", "Breaking Strike"],
    p: ["Elixir of Strength", "Elixir of Rage", "Bottled Flame"], k: ["Mirjam, the Fallen Cute Angel", "Nieht, the Blitz Blade", "Glass Sword", "Spiky Armor"] },
  hesper: { h: ["Thep, the Court Scribe", "Yukana, the Scholar on the Run", "Tushu, the Knowledge Keeper"], a: ["Learning", "Creativity"],
    m: ["Magic Arts", "Letter of Misinformations", "Heart of Cards", "Wanted Poster", "Secret Spell Book", "Masterpiece", "Rewrite History", "Lesson in the Arts", "Glimpse of the Future", "Detection", "Telekinesis", "Teleport", "Leafagami Snake", "Summoning Magic", "Reflection", "Glass Wall", "Treasure Chest", "Brainstorming", "Pillar of Light", "Create Illusion", "Wisdom", "Aurora Borealis", "Trial of Knowledge", "Time Distortion", "Anti Magic Shield"],
    k: ["Letter of Misinformations", "Heart of Cards", "Wanted Poster", "Glass Wall"] },
  sal: { h: ["Garius, the Great Reformer", "Tharx, the Never-Losing General", "Teocuilatl, the Embodiment of Gods"], a: ["Performance", "Summoning Magic", "Creativity", "Leadership", "Wealth"],
    m: ["3-Headed Giant", "Archer of Teocuilatl", "Cannon Tower", "Cute Cheese", "Deepsea Idol", "Divine Gift of the Guardian", "Ferocious Jaguar Warrior", "Field Cannon", "Foresta, the Guard", "Golden Ankh", "Haressassin", "Harpyformer Choir", "Magnetic Glove", "Mr. Jiggles", "Realmniversal Emperor", "Steam Dwarf Engineer", "Summoning Circle", "Suspicious Monster", "The Egg of God", "The Spawn Mother", "Wheels"],
    p: [], k: ["The Egg of God", "Suspicious Monster", "Field Cannon", "Cute Cheese"] },
  yusuf: { h: ["Nicolas, the Hidden Alchemist", "Kassaran, Seer of Everything", "Fiedel, the Mercenary Mage"], a: ["Premonition", "Magic Arts"],
    m: ["Healing Potion", "Elixir of Recovery", "Life Serum", "Experimental Potion", "Elixir of Cold", "Smoke Vial", "Alchemy", "Support Magic", "Heal", "Cure", "Regeneration", "Meditation", "Barrier of Faith", "Philosopher's Stone", "Alchemic Journal", "Stoneskin", "Decay Magic", "Brilliant Idea", "Golden Ankh", "Treasure Chest", "Healing Melody", "Detection", "Lamenting Knight", "Summoning Magic", "Anti Magic Shield", "Wise Village Elder", "Cloud Pillow", "Beer"],
    p: ["Elixir of Strength", "Elixir of Quickness", "Magnetic Potion"], k: ["Nicolas, the Hidden Alchemist", "Philosopher's Stone", "Experimental Potion", "Anti Magic Shield"] },
  dot: { h: ["Boris, the Guardian of Blackport", "Vena, the Bounty Huntress", "Sorin, the Warden of Blood Rock"], a: ["Wealth", "Trade", "Cannibalism", "Leadership"],
    m: ["Fighting", "Summoning Magic", "Aggressive Town Guard", "Doomed Town Guard", "Enhanced Guard Dog", "Capture Net", "Capture", "Wanted Poster", "Stranglehold", "Heavy Hit", "Attack", "Informant", "Warhorse", "Strong Shield", "Treasure Chest", "Golden Ankh", "Spearman", "Front Soldier", "Cloud Pillow", "Juice", "Quick Attack"],
    k: ["Boris, the Guardian of Blackport", "Enhanced Guard Dog", "Front Soldier", "Capture"] },
  nell: { h: ["Zwei, the Lucky Thief", "Key, the Cursed Thief", "Patty, the Ninja of Revenge"], a: ["Luck", "Adventurousness", "Infiltration", "Stealth"],
    m: ["Fighting", "Thieving", "Thieving Strike", "Loot the Princess", "Mine! Mine! Mine!", "Treasure Theft", "Looting", "Black Marketeer", "Scavenging Crane", "Golden Vermin", "Mimic", "Treasure Chest", "Play Money", "Quick Attack", "Backstab", "Summoning Magic", "Golden Ladybug", "Magic Ruby", "Magic Emerald", "Magic Sapphire", "Blood-Soaked Coin", "Decay Magic", "Support Magic", "Capture Net", "Smug Coin"],
    p: ["Smoke Vial", "Teleportation Powder", "Liquid Luck"], k: ["Key, the Cursed Thief", "Loot the Princess", "Mine! Mine! Mine!", "Mimic"] },
  leo: { h: ["Peter Röll, the Protagonist", "Gobbo, Chief of Goblin", "Card Game Player Inya"], a: ["Terror", "Training", "Pillage", "Creativity", "Friendship"],
    m: ["Gigantisaur King Trex", "Cardinal Beast Qinglong", "3-Headed Giant", "Great Vanguard Demon", "Embodiment of Aeterna", "You are the Chosen One!!!", "Bird", "Spearman", "Front Soldier", "Cavalry", "Hammer Horse", "Bunny Bombs", "Exploding Skull", "Summoning Magic", "Fighting", "Attack", "Rocket Fist", "Ultimate Destroyer Punch", "Treasure Chest", "Strong Ox Headbutt", "Field Cannon", "Cannon Tower", "Gigantisaur Stomp", "Heavy Hit", "Golden Ankh", "Juice", "Cheering Rabbit", "Muscle Training", "Assault Eagle"],
    k: ["Gigantisaur King Trex", "Embodiment of Aeterna", "Field Cannon", "3-Headed Giant"] },
  luz: { h: ["Cute Angel Molinda", "Maho, the Cute Magical Girl", "Thalia, the Fun Fairy"], a: ["Magic Arts", "Adventurousness", "Friendship"],
    m: ["Golden Ladybug", "Golden Vermin", "Golden Apple", "Shiny Slime", "Rainbow's Arrow", "Shooting Star", "Moonlight Butterfly", "Pink Sky", "Cute Wings", "Cute Crown", "Golden Bananas", "Birthday Present", "Balloons", "Love Shot", "Rosie, the School Idol", "Summoning Magic", "Charme", "Support Magic", "Heal", "Treasure Chest", "Cute Phoenix", "Cute Bunny", "Magic Topaz", "Magic Amethyst", "Magic Ruby", "Magic Sapphire", "Juice"],
    k: ["Golden Apple", "Shiny Slime", "Golden Ladybug", "Cute Angel Molinda"] },
  ezekiel: { h: ["Styx, the Gate to the Spirit World", "Rick, the Trigger Happy Undertaker", "Hel, the Bound Specter"], a: ["Occultism", "Magic Arts"],
    m: ["Grave Worm", "Gravedigger", "Mausoleum Worm", "Ankhota, the Burier", "Ghoul Guard", "Lamenting Knight", "Gravedigger Slap", "Gravedigger's Shovel", "Salute to the Fallen", "Howling in the Night", "Icy Grave", "Necromancy", "Summoning Magic", "Decay Magic", "Fighting", "Dead Guardian", "Exorcism", "Gloomy Village", "Graveyard of Limited Power", "Skull Necklace", "Undead Guardian Angel", "Arcane Lamp", "Zombified Assault", "Soul Absorption", "Prayer"],
    k: ["Howling in the Night", "Exorcism", "Gravedigger Slap", "Grave Worm"] },
  juno: { h: ["Victorica, the Eternal Empress", "Chaos-Diamond, the Cracked Keeper", "Tryse, the Shadow Slayer"], a: ["Mana Mining", "Destruction Magic", "Terror", "Stealth"],
    m: ["Aggressive Town Guard", "Beer", "Chain Lightning", "Dangerous Knowledge", "Fighting", "Giga Steroids", "Heavy Hit", "Leadership", "Null Zone", "Performance", "Pollution Piranha", "Quick Attack", "Ska Harpyformer", "Treasure Chest", "Wisdom"],
    p: ["Chaos Magic", "Compulsory Body Swap", "Curse", "Divine Gift of Fire", "Eraser Beam", "Intrude", "Laser Volley", "Magic Hammer", "Mana Beacon", "Market Crash", "Piercer of Heavens", "Pyroblast", "Quest of the Chosen One", "Spontaneous Reappearance", "The White Army"],
    k: ["Chaos-Diamond, the Cracked Keeper", "Null Zone", "Victorica, the Eternal Empress", "Dangerous Knowledge"] },
  ola: { h: ["Tempeste Moana, the Rain Singer", "Elana, the Rocky Rebel", "Jenny, the Class Fairy"], a: ["Singing", "Creativity", "Friendship"],
    m: ["Ballad Harpyformer", "Classical Harpyformer", "Country Harpyformer", "Grunge Harpyformer", "Rap Harpyformer", "Shanty Harpyformer", "Ska Harpyformer", "Metal Harpyformer", "Techno Harpyformer", "Harpyformer Choir", "Healing Melody", "Hymn of Rebirth", "Live Show", "Rain Viola", "Storm Piano", "Thunder Trumpet", "Performance", "Summoning Magic", "Support Magic", "Magic Arts", "Aurora Borealis", "Shooting Star", "Old Couple", "Pink Sky", "Juice", "The Weather Orchestra", "Field Standard", "Treasure Chest"],
    k: ["Tempeste Moana, the Rain Singer", "Rain Viola", "Storm Piano", "Thunder Trumpet"] },
  tomasz: { h: ["Bill, the Angry Auctioneer", "Rool, the Troll Guard", "Heragas, the Monster Slayer"], a: ["Trade", "Pillage", "Hunting"],
    m: ["500 Piranhas in a Monster Suit", "Pinaxolotl", "Angler Angel", "Land Sharks", "Crying Seagulls", "Teal Fishing Rod", "Capture Net", "Market Crash", "Treasure Chest", "Play Money", "Heavy Hit", "Attack", "Strong Ox Headbutt", "Fighting", "Summoning Magic", "Wealth", "Smuggler's Pier", "Golden Ankh", "Hammer Throw", "Beer", "Diplomacy", "Tail Slap"],
    k: ["Rool, the Troll Guard", "Strong Ox Headbutt", "Market Crash", "Land Sharks"] },
  hob: { h: ["Kit, the Shark Researcher", "Monsieur Pete, the Booty Raider", "Blackstache, Scourge of the Pixel Seas"], a: ["Creativity", "Thieving", "Terror"],
    m: ["Greatmaw Shark", "Doomed Pirate", "Stowaway", "Water Golem", "Shipwrecked", "Diver Helmet", "Excavator Bucket", "Teal Fishing Rod", "Amazing Finding", "Expedition", "Knife Throw", "Treasure Chest", "Fighting", "Summoning Magic", "Navigation", "Crying Seagulls", "Aquanian Orkallion", "Angler Angel", "Bird", "Attack", "Heavy Hit", "Golden Ankh", "Beer", "Capture Net"],
    k: ["Monsieur Pete, the Booty Raider", "Blackstache, Scourge of the Pixel Seas", "Excavator Bucket", "Aquanian Orkallion"] },
  bess: { h: ["Alleria, the Queen of Spiders", "Sabrina, the Psychic Witch", "Marianne, the Cocky Caretaker"], a: ["Premonition", "Training"],
    m: ["Baby Spider", "Box Spider", "Cute Spider", "Diamond Spider", "Brain Spider", "Jumper Spider", "Crimson Skull Spider", "Spider Hive", "Spider Dance", "Spider Silk Bridge", "Crimson Web", "Spider Avalanche", "Booby Trap", "Capture Net", "Summoning Magic", "Decay Magic", "Tea", "Trapping", "Toxic Trap", "Treasure Chest", "Golden Ankh", "Reverse Trap", "Gold Trap", "Juice", "Bounce Trap", "Golden Ladybug"],
    k: ["Alleria, the Queen of Spiders", "Sabrina, the Psychic Witch", "Reverse Trap", "Crimson Web"] },
  constance: { h: ["Bill, the Angry Auctioneer", "Arthor, the King of Blackport", "Jenny, the Class Fairy"], a: ["Diplomacy", "Trade", "Decay Magic", "Wealth", "Friendship", "Magic Arts"],
    m: ["Arthor, Inheritor of the Barbarian Sword", "Boomerang", "Divine Gift of Sacrifice", "Fighting", "Forceful Revival", "Golden Ankh", "Graveyard Gathering", "Juice", "Jump in the River", "Legendary Sword of a Barbarian King", "Nerdy Cheese", "Perfect Disguise", "Sleeping Beauty", "Slippery Fridge", "Summoning Circle", "Summoning Magic", "The Spawn Mother", "Treasure Chest", "Trial of Coolness", "Vinepire", "Voice in your Head"],
    k: ["Bill, the Angry Auctioneer", "Arthor, the King of Blackport", "The Spawn Mother", "Sleeping Beauty"] },
  imogen: { h: ["Tempeste, the Weather Fairy", "Kazena, the Storming Rebel", "Gon, the Frostbringer"], a: ["Friendship", "Resistance", "Adventurousness"],
    m: ["Field Standard", "Storm Ring", "The Stormblade", "Cloud Pillow", "Future Tech Weathercock", "The Weather Orchestra", "Icebolt", "Icy Grave", "Iceage", "Frost Breaker", "Flooding", "Divine Gift of Rain", "Magic Arts", "Decay Magic", "Support Magic", "Heal", "Cold-Hearted Yuki-Onna", "Crying Seagulls", "Summoning Magic", "Treasure Chest", "Golden Ankh", "Juice", "Shooting Star", "Strong Shield", "Heart of Ice", "Blade of the Frostbringer", "Instant Cryo Stasis"],
    p: ["Elixir of Cold", "Cloud in a Bottle", "Elixir of Quickness"], k: ["Tempeste, the Weather Fairy", "Storm Ring", "Flooding", "Icebolt"] },
  fergus: { h: ["Sparrow, the Bumbling Buffoon", "Xal, the Animated Armor", "Fairy Queen Crestina, the Creation Fairy"], a: ["Alchemy", "Stealth", "Infiltration", "Training"],
    m: ["Barkeeper", "Beer", "Waitress", "Coffee", "Juice", "Grand Feast", "Festive Werz", "Cheering Rabbit", "Old Couple", "Reunion", "Surprise Party", "Summoning Magic", "Support Magic", "Heal", "Treasure Chest", "Javelin Throw", "Fighting", "Attack", "Golden Ankh", "Tea", "Wise Village Elder", "Inconspicuous Lawn Gnome", "Balloons"],
    p: ["Healing Potion", "Elixir of Recovery", "Potion of Greed"], k: ["Barkeeper", "Grand Feast", "Festive Werz", "Fairy Queen Crestina, the Creation Fairy"] },
  gus: { h: ["Chuck, the Crazy Veteran", "Alex, Trainer of Heroes", "Bomb Berserker Bartas"], a: ["Leadership", "Training"],
    m: ["Destruction Magic", "Fighting", "Burning Finger", "Fireball", "Magic Arrows", "Explosion", "Chain Lightning", "Flame Avalanche", "Booby Trap", "Quick Attack", "Heavy Hit", "Critical Strike", "Treasure Chest", "Magnetic Glove", "Wheels", "Snow Cannon", "Exploding Skull", "Wanted Poster", "Boomerang", "Explosivo's Sword", "Storm Ring", "Strong Shield", "Spiky Armor", "Hand of Death"],
    p: ["Elixir of Strength", "Healing Potion", "Elixir of Quickness"], k: ["Chuck, the Crazy Veteran", "Bomb Berserker Bartas", "Storm Ring", "Hand of Death"] },
  wynn: { h: ["Cute Annoyance Mini", "Omikron, the Faceless Illusionist", "Visionary Genius Heinz"], a: ["Charme", "Creativity", "Inventing"],
    m: ["Lovely Teddy", "Cute Bunny", "Cute Cat", "Cute Dog", "Weird Doll", "Test Dummy", "Empty Armor", "Cute Cheese", "Army of the Cute", "Capture Net", "Cuteness Sensor", "Summoning Magic", "Balloons", "Birthday Present", "Mean Cute Cat", "Cute Familiar", "Pink Sky", "Treasure Chest", "Glass of Marbles", "Magic Arts", "Juice", "Cute Crown", "Golden Ankh", "Cheering Rabbit", "Robird", "Cute Bird"],
    k: ["Test Dummy", "Mean Cute Cat", "Cute Annoyance Mini", "Visionary Genius Heinz"] },
  enzo: { h: ["Fiona, the Princess of Blackport", "Reiza, the Chief Tormentor", "Medea, the Swamp Witch"], a: ["Wealth", "Decay Magic", "Alchemy"],
    m: ["Adventurousness", "Dark Gear", "Divine Gift of Sacrifice", "Fighting", "Hammer Throw", "Intrude", "Invisibility Cloak", "Leadership", "Loot the Leftovers", "Magnetic Glove", "Poison Pollen", "Quick Attack", "Sickly Cheese", "Tea", "The Yeeting", "Toxic Trap", "Wheels"],
    p: ["Elixir of Immortality", "Elixir of Quickness", "Poison Vial", "Resuscitation Potion"], k: ["Reiza, the Chief Tormentor", "Medea, the Swamp Witch", "Fiona, the Princess of Blackport", "Invisibility Cloak"] },
  hamish: { h: ["Nicolas, the Hidden Alchemist", "Silent Water Mizune", "Treasure Huntress Semi"], a: ["Alchemy", "Magic Arts", "Adventurousness"],
    m: ["Acid Vial", "Chain Lightning", "Cute Cheese", "Dark Gear", "Defending the Gate", "Demon's Gate", "Divine Gift of the Guardian", "Elixir of Immortality", "Fire Bomb", "Flame Avalanche", "Juice", "Monster in a Bottle", "Performance", "Phoenix Tackle", "Pressed Skill", "Pure Advantage Camel", "Resuscitation Potion", "Ska Harpyformer", "Summoning Magic", "The Yeeting", "Wheels"],
    p: ["Elixir of Quickness", "Magic Lamp", "Magnetic Potion"], k: ["Demon's Gate", "Nicolas, the Hidden Alchemist", "Phoenix Tackle", "Defending the Gate"] },
  laszlo: { h: ["Elana, the Rocky Rebel", "Beato, the Butterfly Witch", "Willy, the Valiant Leprechaun"], a: ["Creativity", "Magic Arts", "Luck", "Wealth"],
    m: ["Aggressive Town Guard", "Alchemic Journal", "Alchemy", "Anti Magic Shield", "Beato, the Eternal Butterfly", "Booby Trap", "Brilliant Idea", "Burning Finger", "Cardinal Beast Baihu", "Cardinal Beast Qinglong", "Cardinal Beast Xuanwu", "Cardinal Beast Zhuque", "Controlled Attack", "Cute Cheese", "Divine Gift of Creation", "Fireshield", "Graveyard Gathering", "Juice", "Jumpscare", "Magnetic Glove", "Pure Advantage Camel", "Slippery Skates", "Torchure", "Wheels"],
    p: ["Elixir of Quickness", "Magnetic Potion", "Resuscitation Potion"], k: ["Willy, the Valiant Leprechaun", "Beato, the Butterfly Witch", "Cardinal Beast Qinglong", "Controlled Attack"] },
  greta: { h: ["Tryse, the Shadow Slayer", "Kohta, the Silent Observer", "Locke, the Unseen Saboteur"], a: ["Creativity"],
    m: ["Cute Camera", "Pillar of Light", "Alluring Light", "At the Source of the Light", "Reflection", "Glass Wall", "Create Illusion", "Invisibility", "Backstab", "Midnight Assault", "Fighting", "Magic Arts", "Stealth", "Shadowy Slime", "Summoning Magic", "Quick Attack", "Heavy Hit", "Treasure Chest", "Golden Ankh", "Night Mare", "Arcane Eyes", "Truth-Seeing Eye", "Detection", "Juice"],
    p: ["Flashbang", "Smoke Vial", "Elixir of Quickness"], k: ["Locke, the Unseen Saboteur", "Cute Camera", "At the Source of the Light", "Invisibility"] },
  marisol: { h: ["Cooldin, King of Coolness", "Timeless King Zi", "Kazena, the Storming Rebel"], a: ["Alchemy", "Magic Arts", "Trade", "Adventurousness", "Support Magic"],
    m: ["Alchemic Journal", "Blood Rock", "Chain Lightning", "Chaos Magic", "Disruption Ray", "Diver Helmet", "Fireball", "Flame Avalanche", "Gathering Storm", "Giga Steroids", "Leadership", "Magnetic Glove", "Performance", "Play Money", "Pyroblast", "Tea", "Treasure Chest", "Trial of Dominance"],
    p: ["Elixir of Immortality", "Elixir of Quickness", "Magnetic Potion", "Resuscitation Potion"], k: ["Blood Rock", "Diver Helmet", "Timeless King Zi", "Gathering Storm"] },
  augustin: { h: ["Don Quisto, the Gold Seeker", "Layn, Defender of Deri", "Cute Starlet Megu"], a: ["Charme", "Leadership", "Performance", "Summoning Magic", "Inventing", "Singing", "Toughness"],
    m: ["Aggressive Town Guard", "Ancient Guardian Statue", "Attack", "Barkeeper", "Beer", "Blackport Soldier #55", "Chatty Town Guard", "Cheering Rabbit", "Cute Camera", "Doomed Town Guard", "Fans in High Positions", "Field Standard", "Lamenting Knight", "Live Show", "Royal Corgi", "Treasure Chest", "Wise Village Elder"],
    p: [], k: ["Leadership", "Chatty Town Guard", "Cute Camera", "Live Show"] },
};
T.DECKS = DECKS;
if (CG.addDeck) for (const [id, d] of Object.entries(DECKS)) CG.addDeck(id, d);
// Spielstärke (Bibel cast.CAST.<id>.duel.skill), Kinder ohne Geldeinsatz, Malus beim Zurückziehen nach der Ansage
const SKILL = { ines: 7, ravi: 5, tinka: 3, hesper: 2, sal: 7, yusuf: 4, dot: 3, nell: 3, leo: 1, luz: 1, ezekiel: 3, juno: 7, ola: 4, tomasz: 3, hob: 2,
  bess: 3, constance: 6, imogen: 4, fergus: 2, gus: 6, wynn: 4, enzo: 6, hamish: 5, laszlo: 5, greta: 4, marisol: 7, augustin: 2 };
if (DP.skill) Object.assign(DP.skill, SKILL);
if (DP.kids) for (const id of ["leo", "luz", "nell"]) DP.kids.add(id);
if (DP.backType) Object.assign(DP.backType, { leo: "kid", luz: "kid", nell: "kid", sal: "keen", juno: "keen", constance: "proud", marisol: "keen",
  laszlo: "keen", gus: "keen", enzo: "friendly", ines: "keen", tinka: "keen", wynn: "keen", hesper: "relieved", fergus: "friendly", hob: "friendly" });

// ── Bausteine für die Gespräche (94-town-a/b/c.js) ──
const OUTSIDE = () => { try { return typeof CMAP !== "undefined" && !!CMAP && !!CMAP.A && !CMAP.A.inside; } catch (e) { return false; } };
const ON = (re) => () => { try { return typeof CMAP !== "undefined" && !!CMAP && !!CMAP.A && re.test(CMAP.A.id); } catch (e) { return false; } };
const F = (k) => (s) => !!(s.flags || {})[k], NF = (k) => (s) => !(s.flags || {})[k];
const ME = (text) => ({ say: "rowan", text });
const AFFD = (s, id) => (s.vars || {})["aff_" + id] || 0;                     // Zuneigung als Abstand vom Startwert (wie AFFV)
const HAS = (name, n) => (s) => ((s.items || {})[name] || 0) >= (n || 1);
const GET = (name, n) => ({ item: name, n: n || 1 });
const TAKE = (name, n) => ({ item: name, n: -(n || 1) });
const echo = (text) => typeof text === "string" && text.charAt(0) === "\"" ? [ME(text)] : [];
// O(text, steps, o): Antwort in einer inneren Auswahl; Rowans Zeile wird wiederholt, wenn sie in Anführungszeichen steht
const O = (text, steps, o) => Object.assign({ text, steps: [...echo(text), ...(steps || [])] }, o || {});
// Lob (+1) und unbedachte Antwort (−1, LEARN der passenden Abneigung): wie 93-talk-g7.js
const UP = (id, why) => AFF(id, 1, why), DOWN = (id, why) => AFF(id, -1, why);
// TOPIC(key, text, steps, o): Thema im Menü. Einmalig (Flag t8_<key>), außer o.repeat; o.when Bedingung; o.time Minuten (ausdrücklich: kostet voll; ohne Angabe 4 als pauschale Gesprächszeit, talk: true)
const TOPIC = (key, text, steps, o) => { o = o || {}; const flag = "t8_" + key;
  return { text, hint: o.hint, when: (s) => (o.repeat || !(s.flags || {})[flag]) && (!o.when || !!o.when(s)),
    steps: [...(o.noEcho ? [] : echo(text)), ...steps, ...(o.repeat ? [] : [{ flag }]), (o.time != null ? { time: o.time } : { talk: true, time: 4 })], goto: "menu" }; };
// TALK(id, spec): talk_<id>_day2. spec = { meet: [Schritte], hello: [{ w?, n?, t? }] (erste passende: n Erzählung, t Rede),
//   head: [Schritte nach der Begrüßung], topics: [TOPIC …], chat: [ROT-Zeilen], bye: Text der Ausstiegsoption, prompt }
const pick = (arr, s) => (arr || []).find(h => { try { return !h.w || !!h.w(s); } catch (e) { return false; } }) || null;
const val = (x, s) => typeof x === "function" ? x(s) : x;
const TALK = (id, spec) => {
  const ROT = STORY.g67.ROT, topics = spec.topics || [];
  const open = (s) => topics.some(t => { try { return !!t.when(s); } catch (e) { return false; } });
  scene("talk_" + id + "_day2", { steps: [
    { bg: "@view", when: OUTSIDE },
    { when: F("met_" + id), jump: "known" },
    ...(spec.meet || []),
    { jump: "menu" },
    { label: "known" },
    { when: (s) => { const h = pick(spec.hello, s); return !!h && !!h.n; }, text: (s) => val(pick(spec.hello, s).n, s) },
    { when: (s) => { const h = pick(spec.hello, s); return !!h && !!h.t; }, say: id, text: (s) => val(pick(spec.hello, s).t, s) },
    ...(spec.head || []),
    { label: "menu" },
    { when: (s) => !open(s), jump: "small" },
    { prompt: spec.prompt, choice: [...topics, { text: spec.bye || "\"I'll let you get on.\"", goto: "small" }] },
    { label: "small" },
    ...ROT(id, spec.chat || ["\"See you around.\""]),
    { time: 3 }
  ] });
};
// Geschenke (48-finds.js GIFTS: Trinkets), Kartengeschenke (49b-Format), Herausfordern (DWL), kleine Geschenke an Rowan (49d-Format)
const GIFT = (id, o) => { if (STORY.finds && STORY.finds.GIFTS) STORY.finds.GIFTS[id] = o; };
const CARDS = (id, o) => { STORY.cardGift = STORY.cardGift || { lines: {} }; (STORY.cardGift.lines = STORY.cardGift.lines || {})[id] = o; };
const DUEL = (id, o) => { STORY.duelTalk = STORY.duelTalk || { lines: {} }; (STORY.duelTalk.lines = STORY.duelTalk.lines || {})[id] = Object.assign({ town: true }, o); };
const SMALL = (id, o) => { STORY.smallGift = STORY.smallGift || { lines: {} }; (STORY.smallGift.lines = STORY.smallGift.lines || {})[id] = o; };
// Einkauf: BUY(name, preis, steps) als Antwortoption, nur wenn Rowan genug Smug Coins hat
const BUY = (text, price, steps, o) => O(text, [{ coins: -price }, ...(steps || [])], Object.assign({ when: COINS(price) }, o || {}));
// Läden der Stadt (Spielgestalter 6.12.2026): verkaufen erst nach der großen Schnitzeljagd (Flag town_shops_open, setzt die Jagd);
// bis dahin bezahlt die Academy die Ladenleute dafür, die First-Years bei Laune zu halten. Café, Gasthaus, Bar und Garküchen
// bewirten weiter (Essen und Trinken gehört zum Bei-Laune-Halten). SHUT(key, text, steps): das Ersatzthema, solange zu ist.
const SHOPS_OPEN = F("town_shops_open");
// Kleidung kaufen (clothes.js): WEAR(text, preis, id, name, steps) als Antwortoption — nur solange Rowan das Stück nicht hat und genug
// Smug Coins dabei sind. Gibt das Stück über STORY.clothes.give (fehlt clothes.js, wird es in s.vars.clothes_owed vorgemerkt).
const WEAR_HAS = (s, id) => !!(s.clothes && s.clothes.own && s.clothes.own[id] != null) || ((s.vars || {}).clothes_owed || []).indexOf(id) >= 0;
// show(s): zusätzliche Bedingung, z. B. ROTA (Tagesauswahl eines Ladens)
// Mehrzahl-Stücke („They are in your Pockets“), auch für 95-rewards.js
STORY.clothesPlural = (n) => !!n && !/^a pair\b/i.test(n) && /\b(trousers|shoes|boots|leathers|waders|spikes|leggings|plimsolls|sneakers|loafers|sandals|high-tops|glasses|sunglasses|shades|goggles|bottoms|slippers|clogs|stripes|jeans|chinos|shorts|pants|cut-offs|wings|ears|boppers|headphones)\b/i.test(n);
const WEAR = (text, price, id, name, steps, show) => O(text, [{ coins: -price },
  { run: (s) => { const C = STORY.clothes; if (C && C.give) C.give(id, s); else { const L = (s.vars.clothes_owed = s.vars.clothes_owed || []); if (L.indexOf(id) < 0) L.push(id); } } },
  ...(steps || []), { text: "(" + name + (STORY.clothesPlural(name) ? ". They are" : ". It is") + " in your Pockets, under Clothes.)" }], { when: (s) => !WEAR_HAS(s, id) && (s.coins || 0) >= price && (!show || show(s)) });
// Tagesauswahl (Spielgestalter 7.12.2026, viele neue Stücke): von den Stücken in ids, die Rowan noch nicht hat, liegen jeden Tag n
// andere aus (fester Wechsel nach Tag und Laden). ROTA(ids, n, salt, dayOf) → (id) → show(s); dayOf(s) zählt die Tage (Standard s.day).
const ROTA = (ids, n, salt, dayOf) => (id) => (s) => {
  const free = ids.filter(i => !WEAR_HAS(s, i)), k = free.indexOf(id); if (k < 0) return false; if (free.length <= n) return true;
  const d = dayOf ? dayOf(s) : (s.day || 1), start = ((d * 5 + (salt || 0)) % free.length + free.length) % free.length;
  return (k - start + free.length) % free.length < n;
};
const SHUT = (key, text, steps) => TOPIC(key, text, steps, { repeat: true, when: (s) => !SHOPS_OPEN(s), hint: "Shop", noEcho: true, time: 1 });
const SC = (n) => WORDS(n) + " Smug Coin" + (n === 1 ? "" : "s");
Object.assign(T, { OUTSIDE, ON, F, NF, ME, AFFD, HAS, GET, TAKE, O, UP, DOWN, TOPIC, TALK, GIFT, CARDS, DUEL, SMALL, BUY, SC, PUT, SHOPS_OPEN, SHUT, WEAR, WEAR_HAS, ROTA });

})(defineWorld, defineScene);
</script>
