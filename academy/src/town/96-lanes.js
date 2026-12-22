<script>/* 96-lanes.js */
// ALTSTADT (Old Lanes), Runde 7, Agent „Markt“: Maeve Tolland und ihre Kneipe „The Ash and Ante“ (old_lanes__15), Vigo Stahl und
// seine Schmiede (old_lanes__16) mit den Schmiedestücken für eine Person (STORY.crafted) und Mabon, der Kater mit seiner Runde.
// Lädt vor 96-market.js und legt die gemeinsame Grundlage für alle fünf neuen Figuren an (Cast, Personen-Fenster, Sprites, Wohnsitze,
// Besuchsplätze VISIT); Merrick und Farida selbst (Wochenmarkt, Lieblingsessen) stehen in 96-market.js.
//
// Kneipe (Di–So 17–24 Uhr, montags zu):
//   · Stammtisch (Stelle „The regulars' table“): je Abend ein Strich auf Maeves Tafel (s.vars.mv_nights, mv_last); nach fünf Abenden
//     der eigene Krughaken (Flag mv_hook) und eine Karte (QUEST). Danach: der eigene Krug, einmal am Abend.
//   · Donnerstag Singleton Night: jede Karte nur einmal, Abilities ausgenommen (Prüfung von Rowans Deck hier, singleBad). Gegner: der
//     erste anwesende Stammgast in Wochen-Reihenfolge (Dex, Tinka, Ola, Vigo) mit einem Singleton-Deck (academy_single_<id>.txt).
//   · Sonntag Swap Night: Rowan spielt das Deck der Figur (deckOverride, Listen unten), die Figur Rowans Deck (step.swap →
//     game-bridge.js schickt opponentDeck, server.js spielt es statt academy_<id>.txt). Gegner reihum Maeve, Vigo, Merrick.
//   · Beide Nächte: fünf Smug Coins in den Topf, der Sieger nimmt zehn; Sieg = Karte (JOB). Ein Hausspiel je Abend (s.vars.mv_played).
// Schmiede (Mo–Sa 8–18 Uhr): Bar Iron (8 SC, nach town_shops_open). Schmiedestücke (STORY.crafted): je Person einmal, für immer.
//   Rowan erfährt den Wunsch nur im persönlichen Gespräch bei hoher Zuneigung (Option in der Gesprächshülle, STORY.talkExtra) →
//   Flag cr_wish_<id>; Auftrag bei Vigo mit Werkstoffen und Münzen → s.vars.cr_day_<id> (fertig zwei Tage später, immer nur ein
//   Auftrag zugleich) → Abholen (Flag cr_got_<id>, Gegenstand) → Schenken mit eigener Szene → Flag bond_<id>, feste Stufe
//   „Best Friends“ bzw. bei Romanzen „Something More“ (STORY.bondStage, Personen-Fenster _tail.html stageOf) und eine Karte (BIG).
//   Fertig: pippa (Romanze), baylee, sal, ines. Gerüst ohne Texte (ready: false): anni, zeynep, maeve, nathan, fiona, hob.
//   Werkstoffe (sprites-markt.js): Bar Iron (Vigo), Brass Scrap und Silver Wire (Merricks Kiste, 96-market.js), Black Sand (Stelle am
//   kleinen Strand des Headland, einmal am Tag, sobald Rowan vigo_4 kennt; s.vars.sand_day).
// Mabon: sechs Türschwellen am Tag (07–19 Uhr, je zwei Stunden; bei Regen bleibt er drinnen), 19:00–20:30 am Back Lane. Wer ihm an einem Tag an allen sechs der
//   Reihe nach folgt (s.vars.mb_day, mb_step), dem zeigt er abends den Hinterhof (Flag mb_yard, Karte QUEST). Keine Worte.
// Flags: mv_hook, t8_<thema>, cr_wish_<id>, cr_got_<id>, bond_<id>, mb_yard, met_mabon. Gegenstände: Bar Iron, Black Sand,
//   Brass Lens Cap, Forged Cowbell, Barber's Shears, Silver Cup Handle.
(function (world, scene) {
const T = STORY.town8, R = STORY.reward, EPO = STORY.epoch;
const { F, NF, ME, O, UP, DOWN, TOPIC, TALK, GIFT, CARDS, DUEL, SMALL, BUY, HAS, GET, TAKE, AFFD, DOW, MON, TUE, WED, THU, FRI, SAT, SUN,
  H, AND, OR, NOT, WDAYS, D2, SHOPS_OPEN, SHUT, SC, busy } = T;
const say = (id) => (text, o) => Object.assign({ say: id, text }, o || {});
const N = (text, o) => Object.assign({ text }, o || {});
const V = (s, k) => ((s && s.vars) || {})[k];
const WEEK = (s) => Math.floor((((s && s.day) || 1) - 1) / 7);
const AFFT = (s, id) => { const b = (DATA.startAff || {}); return (b[id] != null ? b[id] : b["default"] != null ? b["default"] : 8) + AFFD(s, id); };
const AFF_ = (id, n) => (s) => AFFD(s, id) >= n;
const MK = STORY.markt = STORY.markt || {};
const IDS = ["merrick", "farida", "maeve", "vigo", "mabon"];

// ═══════════ Grundlage für alle fünf (auch 96-market.js) ═══════════
Object.assign(STORY.world.cast, {
  merrick: { name: "Merrick", portrait: "merrick", sprite: "merrick", color: "#fe7476" },
  farida: { name: "Farida", portrait: "farida", sprite: "farida", color: "#07aec5" },
  maeve: { name: "Maeve", portrait: "maeve", sprite: "maeve", color: "#ff7d00" },
  vigo: { name: "Vigo", portrait: "vigo", sprite: "vigo", color: "#a8a8a8" },
  mabon: { name: "Mabon", portrait: "mabon", sprite: "mabon", color: "#7f7f7f" } });
if (typeof DATA !== "undefined") {
  DATA.px = DATA.px || [];
  for (const id of IDS) if (DATA.px.indexOf(id) < 0) DATA.px.push(id);
  const P = (name, first, deck, heroes, bonds) => ({ name, first, romance: false, deck: deck ? { name: deck, heroes, key: [] } : null,
    bonds: (bonds || []).map(([w, label]) => ({ w, label, pub: true, from: 2 })) });
  DATA.people = DATA.people || {};
  const add = {
    merrick: P("Merrick Sloane", "Merrick", "Unsorted", ["Willy, the Valiant Leprechaun", "Garius, the Great Reformer", "Codumbus, the Clueless Voyager"], [["farida", "friends"], ["tomasz", "rivals"]]),
    farida: P("Farida Haddad", "Farida", null, null, [["merrick", "friends"], ["yusuf", "friends"], ["marisol", "friends"]]),
    maeve: P("Maeve Tolland", "Maeve", "Wet Floor", ["Stellan, the Calm Cat", "Maya, the Nature Fairy", "Silent Water Mizune"], [["vigo", "friends"], ["dex", "friends"], ["tinka", "friends"]]),
    vigo: P("Vigo Stahl", "Vigo", "Hammer and Tongs", ["Arthor, the King of Blackport", "Toras, Master of all Weapons", "Great Detective Doq"], [["maeve", "friends"]]),
    mabon: P("Mabon", "Mabon", null),
  };
  for (const [k, v] of Object.entries(add)) if (!DATA.people[k]) DATA.people[k] = v;
  DATA.alias = DATA.alias || {};
  const al = { merrick: "Man with a speaking trumpet", farida: "Spice seller in a teal scarf", maeve: "Landlady with a copper braid",
    vigo: "Bald smith with a gray beard", mabon: "A gray tabby cat" };
  for (const [k, v] of Object.entries(al)) if (!DATA.alias[k]) DATA.alias[k] = v;
}

// Wohnsitze (95-homes.js); Mabon hat sechs Türschwellen und keinen
if (STORY.homes && STORY.homes.add) {
  const A = STORY.homes.add;
  A("merrick", "market__8", "Merrick's House", { spot: [5, 5], up: "06:00", bed: "22:30",
    eve: ["Merrick's front room is a canyon of unopened crates. He sits on one with his boots off, writing tomorrow's prices in the ledger and humming the patter under his breath.",
      "Merrick has his flask, his ledger and his trumpet on the table in a neat row, like a man laying out his tools. \"Come in, my friend! Mind the crates. Every one a mystery.\""],
    day: "Merrick is levering the lid off nothing at all: he is sorting crates by weight, never by contents. \"I don't look inside. Looking is for buyers.\"",
    sleep: "Merrick's house is dark. Somewhere behind the crates, a man who shouts for a living is snoring at the same volume.",
    away: "Nobody answers at Merrick's. On ferry days he's at the red stall; otherwise he could be anywhere a crate can be carried." });
  A("farida", "market__31", "The Yellow House", { spot: [6, 4], up: "06:30", bed: "22:00",
    eve: ["Farida's kitchen smells of six things at once. She is grinding something in a stone mortar without looking at it, reading glasses on, a newspaper open to the shipping times.",
      "Bunches of herbs hang from every beam of Farida's kitchen. She waves you to the table with the pestle. \"Sit, my dear. Tell me who you ate with today.\""],
    day: "Farida is at her kitchen table with a tawla board, playing both sides and accusing one of them of cheating.",
    sleep: "The yellow house is shut, herbs dark against the windows. Farida's day starts before the ferry's does.",
    away: "Nobody answers at the yellow house. Farida will be under the teal awning on the square." });
  A("maeve", "old_lanes__31", "Maeve's House", { spot: [5, 11], up: "10:00", bed: "24:00",
    eve: ["Maeve's kitchen is spotless and almost empty: a table, a chair, a slate with yesterday's scores still on it. She is drinking tea out of a tankard.",
      "Maeve sits with her boots on the table, rolling three dice over and over in one hand. \"Day off. I am counting nothing. Ask me how that's going.\""],
    day: "Maeve is chalking next week's house rules on a fresh slate at her kitchen table, rubbing out every third word.",
    sleep: "Maeve's windows are dark. A landlady sleeps when the last regular has gone, and not a minute before.",
    away: "Nobody answers at Maeve's. At this hour she'll be at the Ash and Ante, or on the sea wall if it's a Monday." });
  A("vigo", "old_lanes__35", "The House with the Iron Gate", { spot: [5, 5], up: "06:00", bed: "22:30",
    eve: ["Vigo sits in the one armchair of his front room, spectacles on his nose, filing something small with enormous care. \"Hm. Evening. Shut the gate. It sticks. I made it. It sticks on purpose.\"",
      "Vigo's front room is all iron: candlesticks, a fire screen, hooks on every wall with nothing on them. He is asleep upright in the armchair, and wakes the instant the gate clicks."],
    day: "Vigo is at his kitchen table with a cup of black coffee and a rulebook open in front of him, reading one page very slowly.",
    sleep: "The house behind the iron gate is dark. The gate itself is locked with a lock he made.",
    away: "Nobody answers at the house with the iron gate. You can hear a hammer next door: Vigo is at the forge." });
}

// Besuchsplätze anderer Figuren (Stammgäste, Kundschaft am Gewürzstand): wie T.PUT, aber nie, solange dieselbe Figur auf einem
// anderen Platz aus STORY.talkAt steht (Heimplätze ausgenommen: die weichen selbst). Schutz gegen Rekursion: inEl.
let inEl = false;
const elsewhere = (id, s, self) => {
  if (inEl) return false; inEl = true;
  try {
    return (STORY.talkAt || []).some(t => { if (!t || t === self || t.id !== id || t._home || t._mk || typeof t.when !== "function") return false;
      try { return !!t.when(s); } catch (e) { return false; } });
  } finally { inEl = false; }
};
const ROWS = {};
const VISIT = (id, lid, spot, cond) => { const row = { id, lid, spot, tag: "_mk_" + STORY.talkAt.length, _mk: true };
  row.when = (s) => EPO(s) !== "arrival" && D2(s) && !!cond(s) && !busy(id, s) && !elsewhere(id, s, row);
  STORY.talkAt.push(row); (ROWS[id] = ROWS[id] || []).push(row); return row; };
const HOST = (id, lid, spot, cond) => { const row = { id, lid, spot, tag: "_mk_" + STORY.talkAt.length };
  row.when = (s) => EPO(s) !== "arrival" && D2(s) && !!cond(s) && !busy(id, s);
  STORY.talkAt.push(row); (ROWS[id] = ROWS[id] || []).push(row); return row; };
const present = (id, s, map) => (ROWS[id] || []).some(r => (!map || r.spot[0] === map) && (() => { try { return !!r.when(s); } catch (e) { return false; } })());
Object.assign(MK, { VISIT, HOST, present, elsewhere, AFFT, WEEK });

// ── Öffnungszeiten ──
const TAVERN = AND(WDAYS(TUE, WED, THU, FRI, SAT, SUN), H("17:00", "24:00"));
const SMITHY = AND(WDAYS(MON, TUE, WED, THU, FRI, SAT), H("08:00", "18:00"));
if (STORY.ambient && STORY.ambient.LOCKS) {
  STORY.ambient.LOCKS.old_lanes__15 = [TAVERN, (s) => DOW(s) === MON
    ? "A slate hangs on the door of the Ash and Ante: CLOSED MONDAYS. GO AND LOOK AT THE SEA."
    : "The Ash and Ante opens at five. Through the window, the chairs are still up on the tables."];
  STORY.ambient.LOCKS.old_lanes__16 = [SMITHY, (s) => DOW(s) === SUN
    ? "The smithy door is barred. Sunday. Even the forge gets a day off."
    : "The smithy door is barred and the forge is banked. Vigo keeps hours like he keeps measurements: exactly."];
}

// ── Plätze ──
const TAV = "w_well_court";
HOST("maeve", TAV, ["old_lanes__15", 15, 4], TAVERN);                                            // hinter dem Tresen
HOST("maeve", TAV, ["old_lanes", 50, 19], AND(WDAYS(MON), H("10:00", "17:00")));               // montags auf der Seemauer
HOST("vigo", TAV, ["old_lanes__16", 9, 6], SMITHY);                                              // am Amboss
VISIT("vigo", TAV, ["old_lanes__15", 11, 10], AND(WDAYS(TUE, WED, THU, FRI, SAT, SUN), H("18:30", "22:00")));  // Stammtisch, rechts am runden Tisch (auf 9/11 verdeckte ihn der Hocker; Spieltest 15.12.2026)
VISIT("merrick", TAV, ["old_lanes__15", 10, 9], AND(WDAYS(WED, SAT, SUN), H("19:00", "22:00")));
VISIT("dex", TAV, ["old_lanes__15", 8, 10], AND(WDAYS(THU), H("19:00", "22:30")));            // Singleton Night (auf 7/10 stand er auf einem Hocker; O-280)
VISIT("tinka", TAV, ["old_lanes__15", 10, 10], AND(WDAYS(THU), H("19:00", "22:30")));
VISIT("ola", TAV, ["old_lanes__15", 7, 11], AND(WDAYS(THU, SUN), H("19:30", "22:30")));    // links neben den Hockern vor dem runden Tisch (8/11 war ein Hocker, ab Reihe 12 schiebt die Engine sie als Türnähe weg; O-280)

// ── Duelldecks (Herausfordern, Karten schenken): public/campaign/decks/academy_<id>.txt ──
const CG = STORY.cardGift || {}, DP = STORY.duelPrize || {};
if (CG.addDeck) {
  CG.addDeck("maeve", { h: ["Stellan, the Calm Cat", "Maya, the Nature Fairy", "Silent Water Mizune"], a: ["Leadership", "Magic Arts", "Summoning Magic", "Support Magic", "Friendship"],
    m: ["Assault Eagle", "Barkeeper", "Flooding", "Guard Change", "Haste", "Juice", "Royal Corgi", "Slippery Ice", "Slippery Narw", "Slippery Pengu", "Slippery Polar", "Slippery Skates", "Slippery Snobbit", "Slippery Snowman", "Slippery Spikeblock", "Slippery Whoolmoth", "Teal Fishing Rod", "Treasure Chest", "Waitress"],
    p: [], k: ["Slippery Pengu", "Guard Change", "Slippery Spikeblock", "Leadership"] });
  CG.addDeck("vigo", { h: ["Arthor, the King of Blackport", "Toras, Master of all Weapons", "Great Detective Doq"], a: ["Decay Magic", "Fighting", "Toughness", "Premonition", "Wealth"],
    m: ["Club of Gobbo", "Controlled Attack", "Cool Cheese", "Cool Repair", "Critical Strike", "Disarm", "Draw", "Earth-Shattering Hammer, Relic of Deri", "Hammer Throw", "Heavy Hit", "Loot the Princess", "Magnetic Glove", "Metal Harpyformer", "Muscle Training", "Quick Attack", "Sacred Hammer of the Volcano", "Shield of Death", "Shield of Life", "Strong Ox Headbutt", "Strong Shield", "The Master's Sword", "The Sun Sword", "Thieving Strike", "Wanted Poster"],
    p: [], k: ["Sacred Hammer of the Volcano", "Earth-Shattering Hammer, Relic of Deri", "Thieving Strike", "Controlled Attack"] });
}
if (DP.skill) Object.assign(DP.skill, { maeve: 5, vigo: 6 });
if (DP.backType) Object.assign(DP.backType, { maeve: "keen", vigo: "proud" });
if (DP.scene) for (const id of ["maeve", "vigo"]) DP.scene(id);              // Tischpreis-Szenen dprize_<id> (49-card-gifts.js legt sie nur für den Cast von damals an)

// Swap Night: die Decks der Gastgeber im Format von S.deck (Rowan spielt sie; Abilities zählen zum Hauptdeck)
const SWAP = {
  maeve: { name: "Wet Floor", heroes: ["Stellan, the Calm Cat", "Maya, the Nature Fairy", "Silent Water Mizune"],
    main: {"Assault Eagle": 2, "Barkeeper": 2, "Flooding": 3, "Guard Change": 4, "Haste": 2, "Juice": 2, "Leadership": 3, "Magic Arts": 2, "Royal Corgi": 1, "Slippery Ice": 2, "Slippery Narw": 3, "Slippery Pengu": 3, "Slippery Polar": 3, "Slippery Skates": 2, "Slippery Snobbit": 3, "Slippery Snowman": 2, "Slippery Spikeblock": 4, "Slippery Whoolmoth": 2, "Summoning Magic": 7, "Support Magic": 1, "Teal Fishing Rod": 2, "Treasure Chest": 3, "Waitress": 2},
    potions: {} },
  vigo: { name: "Hammer and Tongs", heroes: ["Arthor, the King of Blackport", "Toras, Master of all Weapons", "Great Detective Doq"],
    main: {"Club of Gobbo": 2, "Controlled Attack": 2, "Cool Cheese": 3, "Cool Repair": 1, "Critical Strike": 1, "Decay Magic": 2, "Disarm": 1, "Draw": 2, "Earth-Shattering Hammer, Relic of Deri": 2, "Fighting": 6, "Hammer Throw": 4, "Heavy Hit": 2, "Loot the Princess": 2, "Magnetic Glove": 2, "Metal Harpyformer": 3, "Muscle Training": 4, "Quick Attack": 3, "Sacred Hammer of the Volcano": 3, "Shield of Death": 1, "Shield of Life": 2, "Strong Ox Headbutt": 2, "Strong Shield": 1, "The Master's Sword": 1, "The Sun Sword": 1, "Thieving Strike": 4, "Toughness": 2, "Wanted Poster": 1},
    potions: {} },
  merrick: { name: "Unsorted", heroes: ["Willy, the Valiant Leprechaun", "Garius, the Great Reformer", "Codumbus, the Clueless Voyager"],
    main: {"Aggressive Town Guard": 1, "Alchemy": 2, "Amazing Finding": 2, "Assault Eagle": 1, "Attack": 2, "Barkeeper": 1, "Beer": 1, "Bird": 2, "Capture Net": 1, "Cavalry": 1, "Cheering Rabbit": 1, "Cute Cheese": 1, "Divine Gift of Balance": 1, "Doomed Pirate": 1, "Fighting": 2, "Glass of Marbles": 1, "Golden Ankh": 1, "Guardian Beast Hou": 1, "Guardian Beast Ji": 1, "Guardian Beast Ma": 1, "Guardian Beast Yang": 1, "Guardian Beast Zhu": 1, "Hell Fox": 1, "I Found You!": 1, "Inconspicuous Lawn Gnome": 1, "Lamenting Knight": 1, "Leadership": 3, "Magic Cobalt": 1, "Mimic": 1, "Mystery Box": 1, "Pinaxolotl": 1, "Pocket Catapult": 1, "Pyroblast": 1, "Quick Attack": 1, "Scavenging Crane": 1, "Slippery Pengu": 1, "Slippery Snobbit": 1, "Slippery Spikeblock": 1, "Steam Dwarf Exterminator": 1, "Steam Dwarf Miner": 1, "Summoning Magic": 6, "Teal Fishing Rod": 1, "The Oracle of Heaven": 1, "Treasure Chest": 3, "Wealth": 1, "Wheels": 1},
    potions: {"Bottled Flame": 1, "Experimental Potion": 1, "Fire Bomb": 1, "Healing Potion": 1, "Liquid Luck": 1, "Magic Lamp": 1, "Monster in a Bottle": 1, "Potion of Greed": 1, "Sword in a Bottle": 1} },
};
MK.SWAP = SWAP;

// Karten als Belohnung (Namen geprüft gegen src/cards.json)
const CARDS_TAVERN = ["Beer", "Barkeeper", "Waitress", "Grand Feast", "Juice"];
const CARDS_SINGLE = ["Lone Survivor", "Quest of the Chosen One", "Graveyard of Limited Power", "Treasure Chest"];
const CARDS_SWAP = ["Compulsory Body Swap", "Reverse Prism", "Clone", "Perfect Disguise", "Spontaneous Reappearance"];
const CARDS_FORGE = ["Magic Hammer", "Hammer Throw", "Sacred Hammer of the Volcano", "Modnir, Hammer of Coolness", "Swagdri, Forger of Coolness"];
const CARDS_CAT = ["Cute Cat", "Mean Cute Cat", "Grinning Cat", "Cats of the Pharaoh"];
MK.CARDS = { CARDS_TAVERN, CARDS_SINGLE, CARDS_SWAP, CARDS_FORGE, CARDS_CAT };

// ═══════════ Maeve Tolland, The Ash and Ante ═══════════
const Mv = say("maeve"), Vg = say("vigo");
const INSIDE = (s) => { try { return typeof CMAP !== "undefined" && !!CMAP && !!CMAP.A && CMAP.A.id === "old_lanes__15"; } catch (e) { return DOW(s) !== MON; } };
const NAME = (id) => "[[" + id + "|" + ((DATA.alias && DATA.alias[id]) || "Somebody") + "]]";
const REGS = ["vigo", "merrick", "dex", "tinka", "ola"];
const atTable = (s) => REGS.filter(id => present(id, s, "old_lanes__15"));
const list = (a) => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1];

// Singleton-Prüfung: keine Karte außer Abilities mehr als einmal (Hauptdeck und Potion Deck zusammen); unbekannte Namen zählen nicht
const singleBad = (s) => {
  const C = typeof window !== "undefined" && window.PPCards, d = (s && s.deck) || {}, k = {};
  for (const part of [d.main || {}, d.potions || {}]) for (const [n, c] of Object.entries(part)) k[n] = (k[n] || 0) + (+c || 0);
  return Object.keys(k).filter(n => { if (k[n] <= 1) return false; const c = C && C.card ? C.card(n) : null; return !!c && c.t !== "Ability"; }).sort();
};
MK.singleBad = singleBad;
const SINGLE = ["dex", "tinka", "ola", "vigo"];
const singleOpp = (s) => { const w = WEEK(s); for (let i = 0; i < SINGLE.length; i++) { const id = SINGLE[(w + i) % SINGLE.length]; if (present(id, s, "old_lanes__15")) return id; } return null; };
const SWAPS = ["maeve", "vigo", "merrick"];
const swapOpp = (s) => { const id = SWAPS[WEEK(s) % SWAPS.length]; return id === "maeve" || present(id, s, "old_lanes__15") ? id : "maeve"; };
const HOUSE_OK = (s) => V(s, "mv_played") !== s.day;
const SINGLE_NIGHT = AND(WDAYS(THU), H("19:00", "22:30")), SWAP_NIGHT = AND(WDAYS(SUN), H("19:00", "22:30"));

TALK("maeve", {
  meet: [
    N("The Ash and Ante is low and loud and smells of woodsmoke and spilled cider. Every table has a game on it. Behind the bar, a tall woman with a copper braid is writing on a slate with a stub of chalk, counting under her breath."),
    Mv("\"Fourteen, fifteen, sixteen. New face. Seventeen.\" She chalks a mark. \"You're seventeen. Sit anywhere that isn't the corner table. The corner table is regulars.\"", { alias: "Landlady with a copper braid" }),
    Mv("\"Maeve Tolland. This is my house, and these are my rules.\" She taps the slate. \"Read them. Everybody reads them. Nobody remembers them.\""),
    LEARN("maeve_1"), MET("maeve", "Maeve Tolland")],
  hello: [
    { w: (s) => DOW(s) === MON, n: "Maeve sits on the sea wall with her boots dangling over the water, doing absolutely nothing with great concentration.", t: "\"Monday. I am off. If you want a drink, the sea is right there.\"" },
    { w: F("mv_hook"), n: "Maeve points the chalk at the wall of hooks, then at you.", t: "\"Regular. Your tankard's where you left it. Sit.\"" },
    { w: SINGLE_NIGHT, n: "Maeve taps the slate twice. Under THURSDAY it says, in capitals: ONE OF EACH.", t: "\"Singleton Night. Every card once, Abilities excepted. Read the slate.\"" },
    { w: SWAP_NIGHT, n: "On the slate, under SUNDAY: YOURS IS MINE.", t: "\"Swap Night. You play theirs, they play yours. Nobody gets to love their own deck on a Sunday.\"" },
    { n: "Maeve doesn't look up from the slate.", t: "\"Evening. Sit. Drink. Lose with dignity.\"" }],
  topics: [
    TOPIC("mv_slate", "\"What's on the slate tonight?\"", [
      Mv((s) => DOW(s) === THU ? "\"Thursday. Singleton Night. One copy of every card in your deck, no more. Abilities you can stack, I'm not a monster. Five coins in the pot, winner takes ten.\""
        : DOW(s) === SUN ? "\"Sunday. Swap Night. You hand your deck across the table, you play theirs. Five in the pot, winner takes ten. You learn more about a deck from losing with it than from winning.\""
        : "\"Nothing tonight but the regulars and the usual rules. Thursdays it's Singleton Night. Sundays it's Swap Night. Mondays I'm shut.\""),
      LEARN("maeve_2", "maeve_3", "maeve_5")], { repeat: true }),
    TOPIC("mv_single", "Sign up for Singleton Night.", [{ scene: "mv_single" }], { repeat: true, noEcho: true, hint: "Duel", time: 0,
      when: (s) => SINGLE_NIGHT(s) && HOUSE_OK(s) && INSIDE(s) }),
    TOPIC("mv_swap", "Sign up for Swap Night.", [{ scene: "mv_swap" }], { repeat: true, noEcho: true, hint: "Duel", time: 0,
      when: (s) => SWAP_NIGHT(s) && HOUSE_OK(s) && INSIDE(s) }),
    TOPIC("mv_drink", "Order something.", [
      Mv("\"Hot spiced apple, three coins. Stew, nine, and it's Vigo's recipe, so don't tell him it's good, he'll get ideas. Nothing stronger for First-Years. House rule.\""),
      { choice: [
        BUY("A mug of hot spiced apple. (3 Smug Coins)", 3, [N("It comes in a stoneware mug too hot to hold by the body. It tastes of cloves and woodsmoke."), Mv("\"Drink it slow. It's not a race. Thursdays are a race.\"")], { time: 15 }),
        BUY("A bowl of stew. (9 Smug Coins)", 9, [N("Lamb and barley, black pepper, a heel of bread on top like a lid. At the corner table somebody says \"Gin!\" and somebody else says \"That's not even this game.\""),
          Mv("\"Good? Good. Vigo eats it every night and says 'hm'. That's a five-star review from Vigo.\""), LEARN("vigo_like_3")], { time: 30 }),
        O("\"Just looking.\"", [Mv("\"Looking's free. Sitting's free. Being in the way is not free.\"")])] }], { repeat: true, noEcho: true, hint: "Shop", time: 2,
      when: (s) => DOW(s) !== MON }),
    TOPIC("mv_tankard", "Take your tankard down from its hook.", [
      N("Your tankard hangs on its own hook between Vigo's and a hook with a red ribbon on it. Maeve fills it without being asked."),
      Mv("\"On the house. Regulars' first one always is. The second one you pay for like everybody else.\""), { run: (s) => { s.vars.mv_tank = s.day; } }],
      { repeat: true, noEcho: true, time: 15, when: (s) => !!(s.flags || {}).mv_hook && V(s, "mv_tank") !== s.day && DOW(s) !== MON }),
    TOPIC("mv_name", "\"Why 'the Ash and Ante'?\"", [
      Mv("\"Ash, because when the caldera coughs, it comes down on the Old Lanes first and we sweep it off the step. Ante, because nothing worth playing is played for nothing.\""),
      Mv("\"My grandmother named it. She ran a card table in the back room when the front room was a fish shop. The fish shop lost.\""),
      LEARN("maeve_4"),
      { choice: [
        O("\"So it's the other pub.\"", [Mv("\"The other pub.\" The chalk stops. \"The Drowned Anchor is a very nice inn with a dining room. This is a house. Say 'the other pub' again and you can drink there.\""), LEARN("maeve_dislike_3"), DOWN("maeve", "Called it 'the other pub'")]),
        O("\"It's a good name. It sounds like a place where things get settled.\"", [Mv("\"They do. Over cards, mostly. Sometimes over who gets the last of the stew.\""), UP("maeve", "Liked the name")])] }]),
    TOPIC("mv_hooks", "\"Whose are all the tankards on the wall?\"", [
      N("Forty iron hooks along the beam behind the bar, each one a little different: a twist, a leaf, a tiny anchor. About half have a tankard on them."),
      Mv("\"Regulars'. Five evenings at the corner table and you get a hook. Vigo makes them. Nobody gets a hook for free, and nobody gets one twice.\""),
      Mv("\"The empty ones are for people who moved away.\" She doesn't look at them. \"I keep them. People come back.\""),
      LEARN("maeve_1", "vigo_3", "maeve_like_1", "maeve_fear")]),
    TOPIC("mv_rules", "\"Technically, the slate doesn't say Potions count as cards.\"", [
      Mv("\"Technically.\" She sets the chalk down very gently. \"Technically, you're sitting in my chair.\""),
      Mv("\"Here's how house rules work. I write them. You read them. If there's a hole in one, you tell me after the game and I fix the slate. You don't climb through it during.\""),
      LEARN("maeve_dislike_1"), DOWN("maeve", "Argued a house rule")], { noEcho: false }),
    TOPIC("mv_dice", "Ask about the rattle in her apron pocket.", [
      N("Maeve pulls out a fistful of dice: six-sided, twenty-sided, one shaped like a little barrel, a twelve-sider worn nearly round."),
      Mv("\"I roll for who deals. I roll for who buys. Once I rolled for who got to marry my cousin. Both of them lost.\""),
      { choice: [
        O("\"Roll me for the next round.\"", [N("She rolls the twelve-sider down the bar. It stops against your hand on a twelve."), Mv("\"Well. The house buys.\" She almost smiles. \"Don't get used to it.\""), UP("maeve", "Rolled her dice")]),
        O("\"That seems like a lot of dice.\"", [Mv("\"It is exactly the right number of dice. I counted.\"")])] },
      LEARN("maeve_like_3")], { noEcho: true }),
    TOPIC("mv_deck", "\"Do you play, or just keep score?\"", [
      Mv("\"Both. Wet Floor. Slippery Creatures and Leadership. Nothing stays where you put it. Like a pub floor at closing time.\""),
      Mv("\"I play it fast and I laugh when it backfires. It backfires a lot. That's the fun.\""),
      DECK("maeve"), LEARN("maeve_deck")]),
    TOPIC("mv_secret", "\"Whose deck is that behind the bar? The one with the rubber band.\"", [
      N("Maeve follows your eyes to the shelf under the till: an old deck, soft at the corners, held together with a red rubber band gone stiff with age."),
      Mv("\"My father's.\" She taps the slate twice and doesn't write anything. \"Twenty years he played that deck. Same deck. Every night, at that corner table.\""),
      Mv("\"The winter he died I couldn't watch anybody play their own deck the way he played his. So I made the nights where nobody does. Singleton. Swap. Nobody gets to sit there loving their own cards.\""),
      Mv("\"I've never played it.\" A pause. \"One day. When I can get through a game without needing a minute in the back.\""),
      LEARN("maeve_secret", "maeve_want"), AFF("maeve", 2, "Asked about her father's deck"), NOTE("maeve", "The house-rule nights began the winter her father died. His deck is behind the bar; she has never played it.")],
      { when: AFF_("maeve", 6), noEcho: true }),
  ],
  chat: [
    "\"House rules. Read the slate.\"",
    "\"Five nights at the table and you get a hook. Nobody gets a hook for free.\"",
    { t: "\"Somebody brought a wet umbrella in.\" She points the chalk at it like a weapon. \"Out. Umbrellas live outside. Like dogs and rules lawyers.\"", learn: LEARN("maeve_dislike_2") },
    "\"Vigo told me a joke this morning. About a horseshoe. I'm still waiting for it to get funny.\"",
    "\"That picture behind the bar? Island final, twelve years back. Took it myself. People look at it. Nobody asks.\"",
    "\"Sit. Drink. Lose with dignity.\""],
  bye: "\"Night, Maeve.\""
});
GIFT("maeve", { love: { die: [4, ["\"A die.\" She rolls it once down the bar and catches it before it falls off the end. \"Fair. Properly fair. It goes in the pocket.\"", "It rattles in her apron with the others, a new voice in the choir."], LEARN("maeve_like_3")],
  candle: [2, ["\"A candle stub. For the slate on power-cut nights. You'd be amazed how many power-cut nights we have.\""]] },
  hate: { feather: [0, ["\"A feather.\" She holds it at arm's length. \"Gulls. Gulls in my pub. No. I'll put it in the stove.\""]] } });
CARDS("maeve", { tiers: { low: ["\"Hm. Goes on the slate under 'gifts'. Short list.\""], mid: ["\"Now that's a card. Thank you. I'll find it a deck.\""], high: ["\"That's too good for a pub. I'm keeping it anyway.\""], top: ["\"Nobody gives that away.\" She chalks your name on the slate and draws a box round it. \"There. Permanent.\""] },
  key: { "Slippery Pengu": "\"Pengu. Start of my turn it slides one seat over and takes a friend along. House rule: you pick where the friend lands.\"", "Guard Change": "\"Guard Change. Everybody up, everybody move. Every slide counts. One, two, three.\"", "Slippery Spikeblock": "\"Spikeblock. Every time it slides, eighty to whoever's sitting across. Goes on the slate.\"", "Leadership": "\"Leadership. Shuffle back, draw fresh. The house always reshuffles.\"" },
  hero: { "Cooldin, King of Coolness": "\"Cooldin. My father's favorite. Don't tell anybody I said that.\"", "Stellan, the Calm Cat": "\"Stellan. The pub cat. Poke him and up to three little ones come out from behind the bar.\"", "Silent Water Mizune": "\"Mizune. Tosses a Surprise and draws for it. Nothing goes to waste in my house.\"" },
  extra: ["Cooldin, King of Coolness"] });
DUEL("maeve", { need: 2, yes: "\"One game. My table, my rules. Loser wipes it down.\"", no: "\"Bar's three deep. Thursday. Come on a Thursday.\"",
  win: "\"Well played.\" She chalks it on the slate under your name. \"Don't make a habit of it.\"", lose: "\"Wet floor! I did put up a sign.\"" });
SMALL("maeve", { card: ["\"Somebody left this on the corner table. Finders.\""], coins: ["\"Your change from last time. You forgot it. I don't forget.\""], thing: ["\"Lost property. Nobody's claimed it in a month. It's yours now. House rule.\""] });

// ── Der Stammtisch ──
const tableLine = (s) => {
  const a = atTable(s).map(NAME);
  return a.length ? "The corner table, worn smooth by forty years of elbows. " + list(a) + (a.length === 1 ? " shifts" : " shift") + " up to make room, and somebody deals you in without asking."
    : "The corner table is empty for once. You sit anyway. Maeve brings a mug over and plays you at patience from behind the bar, calling out your cards.";
};
scene("mv_table", { steps: [
  { when: (s) => V(s, "mv_last") === s.day, jump: "again" },
  { run: (s) => { s.vars.mv_last = s.day; s.vars.mv_nights = (V(s, "mv_nights") || 0) + 1; } },
  N(tableLine),
  { when: (s) => V(s, "mv_nights") === 1 && !(s.flags || {}).mv_hook, say: "maeve", text: "\"Corner table. Bold.\" Maeve chalks a short stroke on the slate under a blank space. \"One. Five of those and we'll talk about a hook.\"" },
  { when: (s) => V(s, "mv_nights") > 1 && V(s, "mv_nights") < 5 && !(s.flags || {}).mv_hook, say: "maeve", text: (s) => "\"" + WORDS(V(s, "mv_nights")).charAt(0).toUpperCase() + WORDS(V(s, "mv_nights")).slice(1) + ".\" Another stroke on the slate. \"Keep it up.\"" },
  { when: (s) => V(s, "mv_nights") >= 5 && !(s.flags || {}).mv_hook, jump: "hook" },
  { when: (s) => !!(s.flags || {}).mv_hook, text: "Your tankard is down off its hook before you have sat down. Nobody says anything about it, which is how you know it counts." },
  N("Three hands later the table is arguing happily about a ruling from 1998, and you have lost two games and won one."),
  LEARN("maeve_1"), { time: 60 }, { end: true },
  { label: "hook" },
  N("Maeve chalks the fifth stroke, draws a line through all five, and bangs on the bar with the flat of her hand. The room goes quiet in stages."),
  Mv("\"Five nights. Vigo.\""),
  N("Vigo comes over from the stove with something wrapped in an oily rag. Inside is an iron hook, still bright from the file, with a little twist in it like a card being shuffled."),
  Vg("\"Hm. Made it Tuesday. Had a feeling.\" He screws it into the beam himself, between his own and one with a red ribbon. \"One hook. One person. I do not make them twice.\""),
  N("Maeve hangs a stoneware tankard on it. Somebody at the corner table starts a slow clap, and the whole room joins in, mostly to annoy her."),
  Mv("\"Regular.\" She hands you a card from the shelf under the till. \"Hook money. Every regular gets one. It's tradition. I started it just now.\""),
  R.card(CARDS_TAVERN, { table: "QUEST", from: "maeve" }),
  { flag: "mv_hook" }, LEARN("maeve_1", "vigo_3"), AFF("maeve", 2, "Earned a hook at the Ash and Ante"), AFF("vigo", 1, "Got one of his hooks"),
  NOTE("maeve", "Gave you your own tankard hook after five nights at the regulars' table."),
  { time: 60 }, { end: true },
  { label: "again" },
  N("You've already had your evening at the corner table. Maeve's chalk hovers over the slate, then moves on. \"One stroke a night. House rule.\""),
  { time: 5 }
] });

// ── Singleton Night (donnerstags) ──
const sayIn = (id, t) => ({ when: (s) => V(s, "mv_opp") === id, say: id, text: t });
const SINGLE_HI = { dex: "\"One of each! My whole Steam Dwarf Mines, thinned out like a library with one copy of every book. I love it. I hate it. Deal!\"",
  tinka: "\"Singleton's my night. I've got one of everything and none of it matches. That's not a deck, that's an outfit.\"",
  ola: "\"Setlist, no repeats. You don't play the same song twice in one set, Rowan. It's just manners.\"",
  vigo: "\"Hm. One of each. Each piece made once.\" He cracks his knuckles, slowly. \"I like this night.\"" };
const SINGLE_WIN = { dex: "\"Beaten by a library! Well played. Next Thursday I'm bringing the good books.\"", tinka: "\"Ugh. Fine. Your outfit was better. Take your coins.\"",
  ola: "\"Encore! No, wait, no repeats. Well played.\"", vigo: "\"Hm.\" A long pause. \"Good game. Honest game.\"" };
const SINGLE_LOSE = { dex: "\"Ha! One of each, and the one was enough!\"", tinka: "\"Got you. Safety pins, loose. They get everywhere.\"",
  ola: "\"And that's the set. Thank you, you've been lovely.\"", vigo: "\"Hm. The anvil does not move. Again next Thursday.\"" };
scene("mv_single", { steps: [
  { run: (s) => { s.vars.mv_opp = singleOpp(s) || ""; } },
  { when: (s) => !V(s, "mv_opp"), jump: "empty" },
  Mv("\"Singleton. Let's see your deck, then.\" She fans it out across the bar, faster than you can follow, and counts."),
  { label: "check" },
  { when: (s) => singleBad(s).length > 0, say: "maeve", text: (s) => { const b = singleBad(s); return "\"Two of " + list(b.slice(0, 3)) + (b.length > 3 ? ", and " + WORDS(b.length - 3) + " more doubled up" : "") + ". One of each. Abilities you can stack. Nothing else.\""; } },
  { when: (s) => singleBad(s).length > 0, choice: [
    { text: "Rework your deck at the end of the bar.", steps: [{ deckEdit: true }], goto: "check" },
    { text: "\"Maybe next Thursday.\"", steps: [ME("\"Maybe next Thursday.\""), Mv("\"Next Thursday. The slate will still say the same thing.\"")], goto: "out" }] },
  { when: (s) => (s.coins || 0) < 5, say: "maeve", text: "\"Clean deck. Now five coins in the pot. No coins, no ante. That's the name of the house.\"" },
  { when: (s) => (s.coins || 0) < 5, jump: "out" },
  Mv("\"Clean. One of each.\" She taps the slate twice. \"Five in the pot.\""),
  { coins: -5 }, { run: (s) => { s.vars.mv_played = s.day; } },
  N((s) => "Maeve points the chalk across the room at " + NAME(V(s, "mv_opp")) + ". \"You. Singleton. This one.\""),
  ...SINGLE.map(id => sayIn(id, SINGLE_HI[id])),
  ...SINGLE.map(id => ({ when: (s) => V(s, "mv_opp") === id, duel: "mv_single_" + id, opponent: id, deckId: "single_" + id,
    onWin: [say(id)(SINGLE_WIN[id]), { coins: 10 }, Mv("\"Ten to the winner.\" A stroke on the slate under your name. \"And something from the shelf.\""),
      R.card(CARDS_SINGLE, { table: "JOB", from: "maeve" }), { run: (s) => { s.vars.mv_wins = (V(s, "mv_wins") || 0) + 1; } }, UP("maeve", "Won on Singleton Night")],
    onLose: [say(id)(SINGLE_LOSE[id]), Mv("\"Pot goes across. Lose with dignity. You did. Mostly.\"")] })),
  { time: 40 }, { jump: "out" },
  { label: "empty" },
  Mv("\"Nobody to play.\" She looks at the empty corner table and taps the slate. \"Thursday and nobody to play. Come back in an hour, they straggle in.\""),
  { label: "out" }
] });

// ── Swap Night (sonntags) ──
const SWAP_HI = { maeve: "\"You get Wet Floor. I get whatever you've built.\" She slides her deck across the bar and pulls yours toward her like a cat with a mouse. \"Let's see what you love.\"",
  vigo: "\"Hm. Hammer and Tongs. Handle it properly. Swords are not toys.\" He takes your deck in both hands, like something warm out of the forge.",
  merrick: "\"Swap Night! You get my Unsorted, I get your sorted! Twenty-five cards of pure hope, my friend, plus thirty-five more!\"" };
const SWAP_WIN = { maeve: "\"Beaten by my own floor.\" She laughs. \"Well. Now you know where it's slippery.\"", vigo: "\"Hm. You used the hammers well. Better than me, Tuesday.\"",
  merrick: "\"Sold! To the young gentleman who won with my own box!\"" };
const SWAP_LOSE = { maeve: "\"Your deck's better than you play it. That's a compliment. Mostly.\"", vigo: "\"Hm. Your deck is good. It needs a firmer hand.\" He hands it back very carefully.",
  merrick: "\"Your deck won! Which is to say I won! Which is to say we both did, my friend, in a way!\"" };
scene("mv_swap", { steps: [
  { run: (s) => { s.vars.mv_opp = swapOpp(s); } },
  { when: (s) => (s.coins || 0) < 5, say: "maeve", text: "\"Swap Night. Five coins in the pot first. No ante, no Ash and Ante.\"" },
  { when: (s) => (s.coins || 0) < 5, jump: "out" },
  Mv("\"Swap Night. Five in the pot.\" She taps the slate twice. \"You play theirs. They play yours. And your deck had better be legal, because somebody else has to suffer it.\""),
  { coins: -5 }, { run: (s) => { s.vars.mv_played = s.day; } },
  ...SWAPS.map(id => sayIn(id, SWAP_HI[id])),
  ...SWAPS.map(id => ({ when: (s) => V(s, "mv_opp") === id, duel: "mv_swap_" + id, opponent: id, deckId: id, deckOverride: SWAP[id], swap: true,
    onWin: [say(id)(SWAP_WIN[id]), { coins: 10 }, Mv("\"Ten to the winner. And one off the shelf, for playing somebody else's cards like you meant it.\""),
      R.card(CARDS_SWAP, { table: "JOB", from: "maeve" }), { run: (s) => { s.vars.mv_wins = (V(s, "mv_wins") || 0) + 1; } }, UP("maeve", "Won on Swap Night")],
    onLose: [say(id)(SWAP_LOSE[id]), Mv("\"Pot goes across. Take your deck back. Look at it different now, don't you?\"")] })),
  { time: 40 },
  { label: "out" }
] });

// Stelle: der Stammtisch (in der Kneipe, solange offen)
if (typeof window !== "undefined") {
  window.ppSpotProviders = window.ppSpotProviders || [];
  window.ppSpotProviders.push(() => {
    const s = typeof S !== "undefined" ? S : null; if (!s || s.day < 2 || EPO(s) === "arrival") return [];
    const out = [];
    if (TAVERN(s)) out.push({ id: "ash_ante:table", label: "The regulars' table", map: "old_lanes__15", tx: 8, ty: 9, lid: L_(TAV), action: { id: "mv_table", scene: "mv_table" } });
    if (s.day >= 2 && KNOWS(s, "vigo_4") && V(s, "sand_day") !== s.day && H("06:00", "20:00")(s))
      out.push({ id: "headland:black_sand", label: "A seam of black sand", map: "headland", tx: 39, ty: 38, lid: L_("w_headland_light"), action: { id: "black_sand", scene: "vg_sand_dig" } });
    return out;
  });
}
function L_(lid) { return STORY.world.locations[lid] ? lid : undefined; }
scene("vg_sand_dig", { steps: [
  N("Under the rocks on the south side of the Headland there is a scoop of beach no wider than a room, and the sand in it is black: fine as flour, warm on top, cold an inch down."),
  N("You fill a cloth bag the way Vigo showed you, packing it down with the heel of your hand until it holds its shape."),
  { run: (s) => { s.vars.sand_day = s.day; } }, GET("Black Sand"), { time: 20 }
] });

// ═══════════ Vigo Stahl, die Schmiede ═══════════
// Schmiedestücke: je Person einmal. need = Werkstoffe, coins = Preis, at = ab welcher Zuneigung (Gesamtwert) und Tag der Wunsch fällt
const WISHES = {
  pippa: { ready: true, romance: true, item: "Brass Lens Cap", need: { "Brass Scrap": 3, "Silver Wire": 1, "Black Sand": 2 }, coins: 150,
    open: (s) => AFFT(s, "pippa") >= 36 && s.day >= 6, ask: "\"If you could have anything back. One thing. What would it be?\"",
    wish: "a brass lens cap for her grandfather Henning's camera, like the one she lost in Ambermouth harbor at fourteen",
    cards: ["Cute Camera", "Love Shot", "Heart-Shaped Bow, the Final Proof of Cuteness"], bg: "lighthouse" },
  baylee: { ready: true, item: "Forged Cowbell", need: { "Brass Scrap": 4, "Bar Iron": 2, "Black Sand": 3 }, coins: 120,
    open: (s) => AFFT(s, "baylee") >= 36 && s.day >= 6, ask: "\"What do you miss most from the farm? Not who. What.\"",
    wish: "a bell like Clover's, the lead cow's bell that was sold with the herd",
    cards: ["Loyal Shepherd", "Friendship", "Bonded Companion Humby"], bg: "commons_shore" },
  sal: { ready: true, item: "Barber's Shears", need: { "Bar Iron": 4, "Silver Wire": 1 }, coins: 160,
    open: (s) => AFFT(s, "sal") >= 24, ask: "\"Sal, those shears sound like they're chewing. Is that on purpose?\"",
    wish: "a pair of shears that close like his father's did in the shop in Naples",
    cards: ["Cloak of Edge", "Divine Gift of Edge", "Friendship"], bg: "main_street" },
  ines: { ready: true, item: "Silver Cup Handle", need: { "Silver Wire": 3, "Brass Scrap": 1 }, coins: 100,
    open: (s) => !!(s.flags || {}).t8_ines_secret && AFFT(s, "ines") >= 22, ask: "\"Why does that little cup behind the machine face the wall?\"",
    wish: "a new handle for the runner-up cup from her last final, so it can face the room again",
    cards: ["Overflowing Chalice", "Declare the Winner", "Friendship"], bg: "cafe" },
  // Gerüst (noch ohne Szenen, ready: false): Idee und Stufe stehen fest, Texte und Bedingungen fehlen
  anni: { ready: false, romance: false, romanceLater: true, item: "", wish: "(Idee) ein Ersatz für etwas, das sie vom Festland vermisst; Bibel anni.wants prüfen" },
  zeynep: { ready: false, romance: false, romanceLater: true, item: "", wish: "(Idee) ein Messing-Lineal für ihr Kassenbuch, ‚in a ledger nothing is erasable‘" },
  maeve: { ready: false, item: "", wish: "(Idee) ein Kästchen mit Schloss für das Deck ihres Vaters (maeve_secret), damit es nicht mehr im Gummiband hinter dem Tresen liegt" },
  nathan: { ready: false, item: "", wish: "(Idee) nach seinem Strang; Bibel nathan prüfen" },
  fiona: { ready: false, item: "", wish: "(Idee) nach ihrem Strang; Bibel fiona prüfen" },
  hob: { ready: false, item: "", wish: "(Idee) ein neuer Haken für seine Angel aus dem Rumpf seines alten Bootes" },
};
const NEEDTXT = (w) => Object.entries(w.need).map(([n, k]) => WORDS(k) + " " + (k === 1 ? n : n === "Black Sand" ? "bags of Black Sand" : n === "Bar Iron" ? "bars of Bar Iron" : n === "Silver Wire" ? "coils of Silver Wire" : n)).join(", ");
const canPay = (id) => (s) => { const w = WISHES[id], it = s.items || {}; return (s.coins || 0) >= w.coins && Object.entries(w.need).every(([n, k]) => (it[n] || 0) >= k); };
const ordered = (s, id) => V(s, "cr_day_" + id) != null;
const busyOrder = (s) => Object.keys(WISHES).some(id => ordered(s, id) && !(s.flags || {})["cr_got_" + id]);
const readyOrder = (s) => Object.keys(WISHES).find(id => ordered(s, id) && !(s.flags || {})["cr_got_" + id] && s.day >= V(s, "cr_day_" + id) + 2) || null;
const CR = STORY.crafted = {
  WISHES, canPay, ordered,
  stage: (id, s) => { const f = (s && s.flags) || {}; return f["bond_" + id] ? "given" : f["cr_got_" + id] ? "got" : ordered(s, id) ? "ordered" : f["cr_wish_" + id] ? "wish" : null; },
  html: (id, s) => {
    const w = WISHES[id]; if (!w || !w.ready) return "";
    const st = CR.stage(id, s); if (!st) return "";
    const e = (x) => String(x).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;" }[c]));
    const it = s.items || {};
    let h = '<div class="hh">A PIECE FROM THE FORGE</div><div><b>' + e(w.item) + '</b>: ' + e(w.wish) + '.</div>';
    if (st === "wish") h += '<div class="note">Vigo Stahl can make it, once. He needs ' + Object.entries(w.need).map(([n, k]) => e(n) + ' ×' + k + ' (you have ' + (it[n] || 0) + ')').join(', ') + ' and ' + w.coins + ' Smug Coins.</div>';
    if (st === "ordered") { const d = V(s, "cr_day_" + id) + 2; h += '<div class="note">At the forge. Vigo said it would be ready on Day ' + d + (s.day >= d ? ': it is ready now.' : '.') + '</div>'; }
    if (st === "got") h += '<div class="note">In your pocket, wrapped in an oily rag. Give it in person.</div>';
    if (st === "given") h += '<div class="note">Given on Day ' + (V(s, "cr_gave_" + id) || "?") + '. ' + e(STORY.bondStage(id, s)) + '.</div>';
    return h;
  },
};
STORY.bondStage = (id, s) => { if (!s || !(s.flags || {})["bond_" + id]) return null; const w = WISHES[id]; return w && w.romance && DATA.people[id] && DATA.people[id].romance ? "Something More" : "Best Friends"; };

// Noors Urteil (71-q-noor.js): vorgelesen (ab da kein alter Groll mehr) bzw. Quest zu Ende (Vigo geht mittwochs hinauf)
const NOOR_TOLD = (s) => !!V(s, "q_noor_delivered") || NOOR_DONE(s);
const NOOR_DONE = (s) => !!(STORY.quest && STORY.quest.done && STORY.quest.done(s, "noor"));
TALK("vigo", {
  meet: [
    N("The smithy is dark and hot and smells of coal. A bald man as big as a doorway stands at the anvil with a gray beard tucked into a scorched leather apron, turning a glowing hook with a pair of tongs. He does not look up until the hook has gone from orange to gray."),
    Vg("\"Hm.\" He sets the tongs down. \"You are letting the heat out. Come in or go out. In is better.\"", { alias: "Bald smith with a gray beard" }),
    Vg("\"Vigo. Stahl. I make hooks, hinges, gates. Sometimes a thing for one person, once.\" He wipes his hand on the apron and offers it; it is like shaking hands with a warm brick."),
    LEARN("vigo_1"), MET("vigo", "Vigo Stahl")],
  hello: [
    { w: (s) => present("vigo", s, "old_lanes__15"), n: "Vigo sits at the corner table of the Ash and Ante with a bowl of stew and his spectacles pushed up on his head.", t: "\"Hm. Evening. Sit. The stew is acceptable.\"" },
    { w: (s) => !!readyOrder(s), n: "Vigo looks up from the anvil and nods at a shape wrapped in an oily rag on the shelf.", t: "\"Hm. It is done. It is good. I do not say that often.\"" },
    { n: "Vigo is drawing out a bar of iron, every blow in the same place.", t: "\"Hm. Morning. Mind the sparks. They are not personal.\"" }],
  topics: [
    TOPIC("vg_make", "\"What do you make here?\"", [
      Vg("\"Hooks. Hinges. Gates. Latches. The things nobody looks at until they break.\""),
      Vg("\"And sometimes, a thing for one person. Once.\" He holds up one thick finger. \"I make a thing once. Twice is a factory.\""),
      { choice: [
        O("\"How do you make a hook like the ones in the Ash and Ante?\"", [Vg("\"Hm. Heat. Draw it thin. Twist while it is yellow, not white. White, it tears.\" He shows you with the tongs, slowly. \"People never ask how. They ask how much.\""), LEARN("vigo_like_2", "vigo_3"), UP("vigo", "Asked how it's made")]),
        O("\"Do you take orders?\"", [Vg("\"For hinges, yes. For the other thing, no. The other thing, a person has to want. You cannot order wanting.\"")])] },
      LEARN("vigo_1")]),
    TOPIC("vg_iron", "Buy bar iron.", [
      Vg("\"Bar Iron. Eight coins a bar. Good iron. Good iron does not lie.\""),
      { choice: [
        BUY("One bar. (8 Smug Coins)", 8, [GET("Bar Iron"), Vg("\"Hm. Carry it by the middle.\"")]),
        BUY("Two bars. (16 Smug Coins)", 16, [GET("Bar Iron", 2), Vg("\"Two. Use your legs.\"")]),
        O("\"Not today.\"", [Vg("\"Hm. The iron will wait. It is good at that.\"")])] }], { repeat: true, noEcho: true, hint: "Shop", time: 2, when: (s) => SHOPS_OPEN(s) && SMITHY(s) && !present("vigo", s, "old_lanes__15") }),
    SHUT("vg_shut", "Ask whether he sells anything.", [
      Vg("\"Hm. The Academy pays the shops to keep the First-Years happy, not to sell to them. Until the rally is over, I do not sell.\" He goes back to the anvil. \"I can show you how a hook is made. That is free.\"")]),
    TOPIC("vg_sand", "\"What's the black sand in the trough for?\"", [
      Vg("\"For casting. Brass goes in sand. This sand is from the caldera, washed down to a little beach on the south side of the Headland. It holds a shape like nothing else.\""),
      Vg("\"If you ever want me to cast something, bring me the sand yourself. A bag a day, packed hard. I am too old for the rocks.\""),
      LEARN("vigo_4")]),
    TOPIC("vg_mill", "\"Do you ever go up to the windmill?\"", [
      N("The hammer stops halfway through a blow. The room is suddenly very quiet."),
      Vg("\"No.\""),
      N("You wait. He does not elaborate. Eventually the hammer comes down again, harder than before."),
      LEARN("vigo_2", "vigo_dislike_3"), DOWN("vigo", "Mentioned the windmill")], { when: NOT(NOOR_TOLD) }),
    // nach Noors Quest „The Ruling“ (71-q-noor.js): Vigo und Ansel spielen mittwochs
    TOPIC("vg_mill2", "\"Do you ever go up to the windmill?\"", [
      N("The hammer does not stop. It lands exactly where the last blow landed."),
      Vg("\"Wednesdays.\" He turns the iron over. \"Twelve years I thought that hill was steep. Hm. It is a hill.\"")],
      { when: NOOR_DONE }),
    TOPIC("vg_final", "\"Did you ever play seriously?\"", [
      Vg("\"Hm. The island final. Twelve years ago. Toras, every weapon I owned. I lost it on a ruling.\""),
      Vg("\"A ruling about the King. Whether my Spell made him owe me a card. The judge said no. I said yes. I went home.\""),
      LEARN("vigo_5")]),
    TOPIC("vg_just", "\"Could you just fix a bent hook for me?\"", [
      Vg("\"Just.\" He sets the hammer down. \"There is no 'just' in a forge. There is heat, and time, and getting it right. 'Just' is how things break twice.\""),
      LEARN("vigo_dislike_2"), DOWN("vigo", "Said 'just'")], { noEcho: false }),
    TOPIC("vg_deck", "\"Do you still play?\"", [
      Vg("\"Hammer and Tongs. Toras, and every weapon on the table. Slow. Heavy. Precise.\" He considers. \"Like me. Except the deck has a pun in it. I will not tell you which card.\""),
      DECK("vigo"), LEARN("vigo_deck", "vigo_habit")]),
    TOPIC("vg_hand", "Notice his right hand shaking on the tongs.", [
      N("It is small: a tremor in the right hand as he lifts the tongs, gone again the moment the iron touches the anvil."),
      Vg("\"Hm. Mornings.\" He flexes the hand. \"It goes when the iron is hot. One day it will not go.\""),
      Vg("\"Before then I want to make one more thing I am proud of.\""),
      LEARN("vigo_fear", "vigo_want"), NOTE("vigo", "His right hand shakes in the mornings. He wants to make one more thing he is proud of.")],
      { noEcho: true, when: (s) => AFFD(s, "vigo") >= 4 && s.minutes < 720 && !present("vigo", s, "old_lanes__15") }),
    TOPIC("vg_secret", "\"Was the ruling in the final really wrong?\"", [
      N("Vigo takes his spectacles off and cleans them on his apron, for much longer than they need."),
      Vg("\"No.\" Very quietly. \"Ansel was right. It is in the rulebook, page forty. I found it three days later.\""),
      Vg("\"Twelve years I have not said it. Every year I wait, the hill to the windmill gets steeper.\" He puts the spectacles back on. \"Do not tell Maeve. She would make me walk up it tonight.\""),
      LEARN("vigo_secret"), AFF("vigo", 2, "Heard the truth about the final"), NOTE("vigo", "The ruling that cost him the island final was right. He has never told the miller, Ansel.")],
      { when: AND(AFF_("vigo", 6), NOT(NOOR_TOLD)), noEcho: true }),
    TOPIC("vg_secret2", "\"Was the ruling in the final really wrong?\"", [
      Vg("\"No. Ansel was right. Page forty.\" He says it the way he says the price of a bar. \"I knew for twelve years. It was heavier before I said it.\""),
      LEARN("vigo_secret"), NOTE("vigo", "The ruling that cost him the island final was right. He knew for twelve years, and has told Ansel so.")],
      { when: AND(AFF_("vigo", 6), NOOR_DONE, (s) => !KNOWS(s, "vigo_secret")) }),
    // Schmiedestücke
    TOPIC("vg_order", "\"I need something made. For one person.\"", [
      Vg("\"Hm.\" He puts down the hammer and looks at you properly. \"Who for. And what.\""),
      { choice: [
        ...Object.keys(WISHES).filter(id => WISHES[id].ready).map(id => { const w = WISHES[id];
          return { text: "\"For [[" + id + "|someone]]. " + w.item + ".\"", when: (s) => !!(s.flags || {})["cr_wish_" + id] && !ordered(s, id), steps: [
            ME("\"For [[" + id + "|someone]]. " + w.item + ".\""),
            Vg("\"Hm. " + w.item + ".\" He draws it on the wall with chalk, measures something in the air with two fingers. \"I need " + NEEDTXT(w) + ". And " + WORDS(w.coins) + " coins for the time.\""),
            { choice: [
              { text: "Hand over the materials and " + WORDS(w.coins) + " Smug Coins.", when: canPay(id), steps: [
                { coins: -w.coins }, ...Object.entries(w.need).map(([n, k]) => TAKE(n, k)),
                { run: (s) => { s.vars["cr_day_" + id] = s.day; } },
                Vg("\"Hm. Day after tomorrow. Not before. Good work does not hurry.\""),
                NOTE(id, "Vigo is making " + (/s$/.test(w.item) ? "a pair of " : "a ") + w.item.toLowerCase() + " for [[" + id + "|them]].")] },
              { text: "\"I'll come back when I have everything.\"", steps: [ME("\"I'll come back when I have everything.\""),
                Vg("\"Hm. Bar iron from me. Brass and silver wire, Merrick has a crate on ferry days. Sand, the Headland.\" He rubs out nothing on the wall. \"I will remember the drawing.\""), LEARN("vigo_4")] }] }] }; }),
        { text: "\"Never mind.\"", steps: [ME("\"Never mind.\""), Vg("\"Hm. When you know, you will know.\"")] }] }],
      { repeat: true, noEcho: true, hint: "Forge", time: 5, when: (s) => !busyOrder(s) && Object.keys(WISHES).some(id => WISHES[id].ready && (s.flags || {})["cr_wish_" + id] && !ordered(s, id)) && !present("vigo", s, "old_lanes__15") }),
    TOPIC("vg_wait", "\"Is it ready yet?\"", [
      Vg("\"Hm. Day after tomorrow means day after tomorrow. Iron has no opinion about your hurry.\"")],
      { repeat: true, time: 1, when: (s) => busyOrder(s) && !readyOrder(s) }),
    TOPIC("vg_pick", "Collect the finished piece.", [
      N("Vigo unwraps the oily rag on the shelf. He does not say anything; he does not need to. He turns it once in the light so you can see it properly, then wraps it again."),
      ...Object.keys(WISHES).filter(id => WISHES[id].ready).map(id => ({ when: (s) => readyOrder(s) === id, run: (s) => { s.flags["cr_got_" + id] = true; s.items[WISHES[id].item] = (s.items[WISHES[id].item] || 0) + 1; } })),
      Vg("\"One piece. One person. I will not make it again.\" He presses it into your hands. \"Give it in person. Not in a box. A thing like that, you hand over.\""),
      { run: (s) => { s.vars.cr_made = (V(s, "cr_made") || 0) + 1; } },
      AFF("vigo", 1, "Let him make something"), R.card(CARDS_FORGE, { table: "JOB", from: "vigo" })],
      { repeat: true, noEcho: true, hint: "Forge", time: 5, when: (s) => !!readyOrder(s) && !present("vigo", s, "old_lanes__15") }),
  ],
  chat: [
    "\"Hm. I make a thing once. Twice is a factory.\"",
    "\"Good iron does not lie. People do.\"",
    "\"Bring me the material. I bring the time.\"",
    { t: "\"Somebody tried to sell me tin as silver this morning.\" He raps his knuckles on the anvil. \"Tin. As silver. In my forge.\"", learn: LEARN("vigo_dislike_1") },
    "\"A horse walks into a smithy. I shoe him. He does not laugh either.\" His face does not move at all."],
  bye: "\"See you, Vigo.\""
});
GIFT("vigo", { love: { key: [4, ["\"Hm. An old iron key.\" He turns it to the light, squints at the bit. \"Hand-cut. Somebody made this once. Nobody makes them like this now. I will keep it on the wall.\""], LEARN("vigo_like_1")],
  pebble: [3, ["\"Lava rock. From the caldera.\" He weighs it on his palm, nods slowly. \"Honest stone. Thank you.\""]] },
  hate: { bottlecap: [-1, ["\"Hm.\" He looks at the bottle cap for a long time. \"Tin. Pretending.\" He puts it on the anvil and does not touch it again."], LEARN("vigo_dislike_1")] } });
CARDS("vigo", { tiers: { low: ["\"Hm. A card. Thank you.\""], mid: ["\"Hm. Good card. Well made.\""], high: ["\"Hm.\" A long pause. \"That is a very good card.\""], top: ["\"Hm.\" He puts it in his apron pocket, over his heart, and says nothing at all for a minute. \"I will not forget this.\""] },
  key: { "Sacred Hammer of the Volcano": "\"A hammer from a volcano. Hm. That is a forge's dream.\"", "Earth-Shattering Hammer, Relic of Deri": "\"Hm. The Relic of Deri. Old work. You can feel where the smith was patient.\"", "Thieving Strike": "\"Hm. A strike that takes something back with it. Like tongs.\"", "Controlled Attack": "\"Hm. Control. Most people swing. The good ones hold the iron still first.\"", "The Master's Sword": "\"Hm. The Master's Sword. Every smith wants to make one.\"", "Shield of Life": "\"Hm. A shield that mends. I could not make that. I tried.\"" },
  hero: { "Toras, Master of all Weapons": "\"Toras! Hm. A man who carries everything. Good shoulders.\"", "Arthor, the King of Blackport": "\"Hm. The King. He does not swing. He decides where the swinging goes.\"", "Great Detective Doq": "\"Hm. The detective. He looks at your hand before he hits. I look at the grain before I strike. Same thing.\"" } });
DUEL("vigo", { need: 3, yes: "\"Hm. One game. Then I go back to the anvil.\"", no: "\"Hm. Iron is hot. Later.\"", win: "\"Hm. Well struck.\"", lose: "\"Hm. The anvil does not move.\"" });
SMALL("vigo", { card: ["\"Hm. This was in a crate of scrap. It is not scrap.\""], coins: ["\"Hm. You swept the floor last time. That is worth something.\""], thing: ["\"Hm. Found it in the coal. For you.\""] });

// ── Wünsche (Gesprächshülle der Person) und Schenken mit eigener Szene ──
const WISH_SC = {
  pippa: [
    N("Pippa's hand goes to the camera around her neck before she has even thought about it. A sock is pulled over the lens: a yellow one, with a hole in the heel."),
    { say: "pippa", text: "\"Honestly? A lens cap.\" She laughs at herself. \"Not a big wish, I know. Opa Henning had a brass one for this camera. It had an H scratched on the rim with a nail. He said it was so the camera would know whose it was.\"" },
    { say: "pippa", text: "\"I dropped it off the harbor wall in Ambermouth when I was fourteen. I watched it go down. I didn't tell anybody. I've used socks ever since.\"" },
    { say: "pippa", text: "\"Stupid, right? You can buy a plastic one for two Bucks. I don't want a plastic one.\"" },
    ME("\"It's not stupid.\""), { say: "pippa", text: "\"No?\" She looks at you over the camera, the way she looks at things she means to remember. \"No. Okay. It isn't.\"" }],
  baylee: [
    N("Baylee takes a long time to answer. He looks at his hands, which are folded on his knee like two sleeping animals."),
    { say: "baylee", text: "\"The bell. Clover's bell.\" He clears his throat. \"She was the lead cow. Wore a bell, so the others knew where to go. Dad sold it with her. Course he did. It was hers.\"" },
    { say: "baylee", text: "\"Mornings, you'd hear it come over the field before you saw any of them. Like the day saying hello.\" He smiles, small. \"Gulls don't wear bells. I checked.\"" },
    ME("\"I'll remember that.\""), { say: "baylee", text: "\"You don't have to.\" A pause. \"Thanks, though.\"" }],
  sal: [
    N("Sal holds the shears up to the window and works them twice. They make a sound like a dog with a bone."),
    { say: "sal", text: "\"On purpose? No. These are shop shears. Mainland. They chew.\" He sniffs. \"My father's pair, in the shop in Naples, closed like a door in a church. Click. Finished. No argument.\"" },
    { say: "sal", text: "\"They went into the ground with him. I asked for that. My mother said I was a fool. I was. I'd do it again.\"" },
    { say: "sal", text: "\"Nobody makes a pair like that any more. I've been looking since my father's pair went.\" He puts the shop shears down, a little harder than needed." }],
  ines: [
    N("Inês follows your eyes to the shelf behind the espresso machine: a small silver cup, tarnished, turned so that only its back shows. One side has a handle. The other side has a stub."),
    { say: "ines", text: "\"That is the cup from the final. Runner-up. LISBOA on the front, which is why it faces the wall.\" She dries a saucer that is already dry." },
    { say: "ines", text: "\"The night after, I threw it. The handle stayed on the floor and I left it there. You know why I lost. You are the only one who does.\"" },
    { say: "ines", text: "\"If it had two handles again, maybe I could turn it around. Maybe.\" She puts the saucer down. \"Drink your coffee, filho. It is getting cold, and cold coffee is a sin.\"" }],
};
for (const [id, steps] of Object.entries(WISH_SC)) {
  const w = WISHES[id];
  scene("cr_wish_" + id, { steps: [...steps, { flag: "cr_wish_" + id }, LEARN(id + "_want"),
    NOTE(id, "Would love " + w.wish + ". Vigo Stahl in the Old Lanes makes things like that, once."), { time: 5 }] });
}
const PIPPA_SHOT = (s) => ["pippa_photographed", "tod_pippa_photo", "date_pippa_photo", "mn_pippa_shot_by_rowan"].some(k => !!(s.flags || {})[k]);   // Rowan hat sie schon fotografiert
const GIVE_SC = {
  pippa: [
    N("You find Pippa at the lighthouse at the end of the afternoon, when the light goes gold and long and she can't help herself. She is photographing a gull that refuses to cooperate."),
    ME("\"Pippa. Hold out your hand.\""),
    N("She does, puzzled. You put the oily rag in it. She unfolds it, and goes completely still."),
    { say: "pippa", text: "\"That's...\" Brass, cast in black sand and filed by hand, with a felt lining, and on the rim, scratched with a nail, a small crooked H." },
    N("She pulls the yellow sock off the lens and fits the cap on. It goes on with a click so soft and so exact that you both laugh at the same time."),
    { say: "pippa", text: "\"How did you... Who made... Rowan, it's got the H.\" Her voice goes. \"It's got the H.\"" },
    N("For a while she just holds the camera against her chest with both hands. Then she takes the cap off again, very carefully, and holds the camera out to you."),
    { when: (s) => !PIPPA_SHOT(s), say: "pippa", text: "\"Take one of me. Please. I never... There aren't any. Of me.\"" },
    { when: (s) => PIPPA_SHOT(s), say: "pippa", text: "\"Take one of me. Please. I know, there's one already. But I want one with the cap in it. So I remember which day it was.\"" },
    N("Through the viewfinder she is gold and freckled and a little blurry at the edges, laughing at something she won't say. You press the shutter. The camera makes the sound of a door closing on exactly the right moment."),
    { say: "pippa", text: "\"I'll develop that one myself.\" She takes the camera back and does not let go of your hand straight away. \"Nobody else gets to see it first.\"" },
    { flag: "pippa_photographed" }],
  baylee: [
    N("Early morning on the shore below the Commons, the sea flat and pink. Baylee is sitting on an upturned boat with a bag of bread crusts, and every gull on the beach knows it."),
    ME("\"Baylee. Here.\""),
    N("He unwraps the rag in his enormous hands. A cowbell, hand-forged, dark iron with a brass clapper, on a strap of new leather. He doesn't say anything at all."),
    N("He lifts it and shakes it once. The note is deep and slightly flat and it goes out over the water like the day saying hello."),
    N("Every gull on the beach lifts its head and looks at him."),
    { say: "baylee", text: "\"Huh.\" His eyes are wet, and he is grinning so hard it must hurt. \"Huh. They know. They know where to go.\"" },
    { say: "baylee", text: "\"Rowan, I...\" He gives up on the sentence and hugs you instead, carefully, the way you'd hold something you were afraid of breaking. It still lifts you clean off the sand." },
    { say: "baylee", text: "\"Best thing anybody ever gave me. Don't tell my mom. Okay, tell my mom.\"" }],
  sal: [
    N("Sal's barbershop, after closing. He is sweeping up and pretending he isn't watching the game in the window."),
    ME("\"Sal. For you. From the forge.\""),
    N("He unwraps the shears and stops sweeping. He holds them to the light, tests the edge with his thumb, works them once."),
    N("Click. Like a door in a church. Finished. No argument."),
    { say: "sal", text: "\"Madonna.\" He sits down in his own barber's chair, which you've never seen him do. \"Who did this? Vigo? Vigo Stahl did this?\"" },
    { say: "sal", text: "\"Sit.\" He points at the chair, then realizes he's in it, gets up and points again. \"Sit! On the house. Forever. Don't argue, I'm holding scissors.\"" },
    N("He cuts your hair in total silence, only the shears talking. When he's done he hands you the mirror and his eyes are wet under the mustache."),
    { say: "sal", text: "\"My father would have liked you. He liked people who didn't argue with the man holding scissors.\"" }],
  ines: [
    N("Café Cantrip after closing, chairs up on the tables, the machine ticking as it cools. Inês is counting the till and losing count."),
    ME("\"Inês. For the cup.\""),
    N("She unwraps it: a handle of drawn silver over a brass core, curved to match the other one exactly, with two small rivets. She lifts the little cup down from the shelf and holds the new handle against the stub. It fits."),
    { say: "ines", text: "\"Vigo.\" Not a question. \"That old bear. He never speaks to anyone, and he made this.\"" },
    N("She sets the cup on the shelf, both handles on, and after a long moment turns it around. LISBOA faces the room."),
    { say: "ines", text: "\"There.\" She takes her glasses off and wipes them. \"Twenty-seven years. It took a boy from the ferry.\"" },
    { say: "ines", text: "\"Sit. I am making you a coffee, and I am drawing something better than a sword in it, and you will drink it while it is hot.\"" }],
};
for (const [id, steps] of Object.entries(GIVE_SC)) {
  const w = WISHES[id];
  scene("cr_give_" + id, { steps: [{ bg: w.bg }, ...steps,
    TAKE(w.item), { flag: "bond_" + id }, { run: (s) => { s.vars["cr_gave_" + id] = s.day; } },
    AFF(id, 8, "Gave " + (id === "ines" ? "her" : id === "pippa" ? "her" : "him") + " the " + w.item.toLowerCase()),
    NOTE(id, w.romance ? "Something more than friends since the day you gave " + (id === "pippa" ? "her" : "them") + " the " + w.item.toLowerCase() + "." : "Best friends since the day you gave " + (id === "ines" ? "her" : "him") + " the " + w.item.toLowerCase() + "."),
    R.card(w.cards, { table: "BIG", from: id }),
    N((s) => "[[" + id + "|They]] and you: " + STORY.bondStage(id, s) + "."),
    { time: 30 }] });
}
STORY.talkExtra = STORY.talkExtra || [];
STORY.talkExtra.push((id) => {
  const w = WISHES[id]; if (!w || !w.ready || !WISH_SC[id]) return [];
  return [
    { text: w.ask, hint: "Wish", when: (s) => !(s.flags || {})["cr_wish_" + id] && w.open(s), steps: [ME(w.ask), { scene: "cr_wish_" + id }] },
    { text: "Give [[" + id + "|them]] the " + w.item.toLowerCase() + ".", hint: "Forged", when: (s) => !!(s.flags || {})["cr_got_" + id] && !(s.flags || {})["bond_" + id] && ((s.items || {})[w.item] || 0) > 0,
      steps: [{ scene: "cr_give_" + id }] }];
});

// ═══════════ Mabon ═══════════
// Runde: [Haus, Kachel, von, bis, Wer füttert ihn und wie nennen sie ihn]
const ROUND = [
  ["Clementine's step", [57, 29], "07:00", "09:00", "Clementine leaves a saucer of milk on her step and calls him Postie. He drinks exactly half."],
  ["Dex's step", [39, 18], "09:00", "11:00", "On Dex's step there is a cushion with cat hair on it and a bowl marked SIR FLUFFINGTON. He ignores the bowl and sits on the cushion."],
  ["Bram's step", [25, 29], "11:00", "13:00", "Bram's back door is propped open. A crust with butter on it appears on the step, and a floury voice from inside says, \"There's my Biscuit.\""],
  ["Inês's step", [12, 16], "13:00", "15:00", "Inês's step has a sardine on it, laid on a folded napkin. Somebody here calls him Gato with great dignity."],
  ["The Proprietor's step", [8, 41], "15:00", "17:00", "The Proprietor's step has nothing on it. The door opens an inch, a hand puts down a sliver of smoked fish, and the door closes. \"Inventory,\" says a voice."],
  ["Constable Pryor's step", [44, 30], "17:00", "19:00", "Constable Pryor's step has a bowl of water and a handwritten notice: THIS CAT IS OFFICIALLY SERGEANT. He drinks, inspects the notice, and moves on."],
];
const mbStep = (s) => V(s, "mb_day") === s.day ? (V(s, "mb_step") || 0) : 0;
ROUND.forEach(([where, [x, y], a, b, txt], i) => {
  STORY.talkAt.push({ id: "mabon", lid: TAV, spot: ["old_lanes", x, y], tag: "_mk_mabon_" + i, own: true, scene: "mabon_" + i,
    when: (s) => EPO(s) !== "arrival" && D2(s) && H(a, b)(s) && !(STORY.weather && STORY.weather.wet && STORY.weather.wet(s)) });
  scene("mabon_" + i, { steps: [
    { when: NF("met_mabon"), text: "A big gray tabby with a torn left ear sits on the doorstep in a square of sun, as if he had an appointment here. His red collar has a brass tag on it: MABON." },
    Object.assign(MET("mabon", "Mabon"), { when: NF("met_mabon") }),
    N(txt),
    { when: (s) => mbStep(s) === i, run: (s) => { s.vars.mb_day = s.day; s.vars.mb_step = i + 1; } },
    { when: (s) => mbStep(s) === i + 1 && i < 5, text: "He finishes, washes one paw, and gets up. You keep a respectful distance. He seems to approve: he looks back once, the way a guide checks the group is still there." },
    { when: (s) => mbStep(s) === i + 1 && i === 5, text: "He looks at you for a long moment. Six doorsteps, in order, and you were at every one. Then he sets off toward the narrow lane behind the houses, not hurrying. Not yet, his tail says. This evening." },
    { when: (s) => mbStep(s) < i, text: (s) => mbStep(s) === 0 ? "He gives you a slow blink and does not move. You get the feeling you have arrived in the middle of something, and that it started this morning." : "He looks straight through you. You have missed a doorstep somewhere, and he knows it." },
    { when: (s) => mbStep(s) > i + 1, text: "He is already done here, and so are you." },
    LEARN("mabon_1", "mabon_2"), { time: 5 }] });
});
STORY.talkAt.push({ id: "mabon", lid: TAV, spot: ["old_lanes", 44, 17], tag: "_mk_mabon_yard", own: true, scene: "mabon_yard",
  when: (s) => EPO(s) !== "arrival" && D2(s) && H("19:00", "20:30")(s) });
scene("mabon_yard", { steps: [
  Object.assign(MET("mabon", "Mabon"), { when: NF("met_mabon") }),
  { when: F("mb_yard"), jump: "known" },
  { when: (s) => mbStep(s) >= 6, jump: "lead" },
  N("At the end of the back lane the gray tabby slips through a gap under a gate, much too small for you, and is gone. Somewhere behind it, the sea is breathing."),
  N("You have the feeling you'd have been welcome, if you'd kept him company all day."),
  LEARN("mabon_3"), { time: 5 }, { end: true },
  { label: "lead" },
  N("Mabon is waiting at the end of the back lane, sitting very upright, as if he has been waiting for some time and is prepared to overlook it."),
  N("He walks past the gate with the gap under it, to a second gate you had never noticed: a plank door in the wall, with a latch you can lift with one finger. He sits beside it and looks at you. Then at the latch. Then at you."),
  N("Behind it is a yard no bigger than a room, paved with old flagstones gone green, with a fig tree growing out of one corner and the sea wall at the far end. The last of the sun lies across it like a blanket."),
  N("On a nail in the fig tree hang five collars: blue with a bell, green, a tartan one, a sparkly pink one, and a black one with a little sheriff's star. Every one has a different name stitched on it. POSTIE. BISCUIT. GATO. SIR FLUFFINGTON. SERGEANT."),
  N("Mabon lies down in the warmest flagstone, belly up, entirely unconcerned. Six households, six names, five collars on a nail. Only the brass tag that says MABON ever stays on."),
  N("Wedged in the roots of the fig, where a cat might keep things, is a card in a sleeve gone soft with rain. Mabon watches you pick it up and closes his eyes, which you decide means yes."),
  R.card(CARDS_CAT, { table: "QUEST", from: "mabon" }),
  { flag: "mb_yard" }, LEARN("mabon_3", "mabon_secret", "mabon_like_3"),
  NOTE("mabon", "Six households in the Old Lanes each think he's their cat. He showed you the yard where he keeps their collars."),
  { time: 20 }, { end: true },
  { label: "known" },
  N("Mabon trots ahead of you to the plank door and waits while you lift the latch. In the yard, he picks the warmest flagstone and you take the step under the fig tree. Neither of you says anything. It is very pleasant."),
  { time: 20 }
] });
})(defineWorld, defineScene);
</script>
