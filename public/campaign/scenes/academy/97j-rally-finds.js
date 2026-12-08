// Pixel Academy — Kampagne, Tag 1 (Überfahrt und Ankunft auf Caldera Key).
// Stand aus dem Artefakt „Academy Playtest“. Dieser Unterordner wird vom Story-Modus (app-campaign.jsx) NICHT geladen; spielbar ist die Academy als eigener Modus unter public/academy/ (Quelle: academy/, Einstieg app-academy.jsx).
// Beim Übertragen: helpers.story (= { world, scenes }) und helpers.data (Personen, Bezeichnungen; siehe data.json) muss der Lader bereitstellen;
// io.popup({ type: 'aff' | 'met' | 'deck', … }) ist optional (ohne es entfallen nur die Einblendungen).
// Der Runner muss Texte als Funktion erlauben (text: (s) => …, ausgewertet mit dem Spielstand) und beim card-Schritt die Seltenheit (rarity) beachten; s.deck = Rowans aktuelles Deck, s.owned = Sammlung je Seltenheit.
const STORY = helpers.story, DATA = helpers.data;
// TOWN RALLY: Münz-Fundstellen und Stadtleute, die Rowan während der Rallye einen Rally Token zustecken. Kern: 97-rally.js.
//   · FUNDE (RL.find): 24 Stellen, je 1 Token, nur während der Rallye und je einmal (97-rally.js RL.pickUp). Main Street (town_north) 3,
//     Hafen (harbour) 8, Mulligan Point (lighthouse) 3, Market Square 3, Werft 3, Fishermen's Row 2, Old Lanes 2. Plätze wie in 48-finds.js gewählt: begehbare, von den
//     Türen erreichbare Kacheln (CMAP.hitIn, größte Zusammenhangskomponente), mindestens 3 Kacheln (Manhattan) von jedem NPC-Platz,
//     2 von Türen, 3 von anderen Stellen (auch den Funden aus 48-finds.js). Geprüft mit einem Werkzeug im Scratchpad.
//   · ZUSTECKEN (TIPS): Sal (Barbier, Main Street), Dr. Aydın (Apotheke, Main Street), Hesper (Schreibwaren, Main Street) und Imogen
//     Ashby (Hafenturm) stehen während der Rallye an ihren gewohnten Plätzen (RL.npc, nur bis sie ihre Münze gegeben haben) und geben
//     in einer kleinen Szene je 1 Token: einfach so, für eine Gefälligkeit (Barometer ablesen, Flaggenleine halten) oder fürs Höflichsein.
//     Danach gilt wieder ihr normaler Tagesplan.
//   · Summe: 24 (Funde) + 4 (Leute) = 28 Tokens; mit den Stationsbelohnungen bis zur Auktion (drei Murmeln, je 2–3) etwa 15–25 erreichbar.
// ZUSTAND: s.rally.found[<id>] (Kern), RL.sst(s, "tips") = { sal|yusuf|hesper|imogen: 1 }.
(function (world, scene) {
const RL = STORY.rally;
if (!RL || !RL.find) return;
const MET_ = (s, id) => !!(s.flags || {})["met_" + id];
const MEET = (id, full) => ({ run: (s) => { s.names = s.names || {}; if (!s.names[id]) s.names[id] = full; s.flags["met_" + id] = true; } });
const AL = (id) => (typeof DATA !== "undefined" && DATA.alias && DATA.alias[id]) || undefined;

// ═══════════ Funde ═══════════
const F = (id, map, tx, ty, label, text) => RL.find({ id, map, tx, ty, n: 1, label, text });
// Main Street
F("ms_tree", "town_north", 8, 7, "Something in the roots", "In the roots of the big tree behind the blue cottage, pushed into the moss like an acorn: a brass Rally Token with the town crest. Somebody on the committee climbs trees.");
F("ms_sand", "town_north", 58, 30, "Something glints", "Where the gardens behind Main Street run out into sand, under the lip of an upturned crate: a Rally Token, and a pencil note that says NOT HERE. It is here.");
F("ms_pond", "town_north", 7, 40, "Something by the pond", "On a flat stone at the edge of the lily pond behind the pink house, where only a frog or a first-year would look: a Rally Token. The frog has not claimed it.");
// Hafen
F("hb_pier", "harbour", 35, 49, "Something on the last plank", "At the very end of the long pier, tacked to the last plank with a bent nail: a Rally Token. The committee wanted somebody to walk all the way out here, and somebody did.");
F("hb_cottage", "harbour", 5, 6, "Something in a flowerpot", "Under the window of the little yellow cottage in the trees, in a flowerpot with nothing growing in it: a Rally Token, planted with great care.");
// hb_beach lag auf 16/44, das nicht (mehr) begehbar ist: jetzt am erreichbaren Sandstreifen neben dem Handtuch
F("hb_beach", "harbour", 21, 41, "Something in the sand", "Half buried in the sand of the little beach below the harbor, between a rock and a striped towel, like a shell: a Rally Token.");
// Spielgestalter 8.12.2026: mehr Funde, auch mitten auf den Wegen (vorher nur Ränder; im Hafen fand man bis sechs Uhr keinen).
// Plätze wie oben geprüft (Lauf-Raster aus CMAP.hitIn, Abstände zu Figuren, Türen, Stellen, Nells Verstecken), je an einem
// sichtbaren Gegenstand; Lage per Screenshot kontrolliert.
F("hb_stall", "harbour", 21, 10, "Something under the stall", "Under the counter of the red-striped stall, taped there like a secret: a Rally Token. The stallholder looks very hard at a lemon.");
F("hb_yellow", "harbour", 45, 14, "Something under the stall", "Under the yellow-striped stall, in a jam jar of loose string: a Rally Token. You leave the string.");
F("hb_palm", "harbour", 19, 24, "Something under the palm", "In the grass at the foot of the palm by the fish market, half under a fallen frond: a Rally Token.");
F("hb_nets", "harbour", 21, 30, "Something in the nets", "Caught in the mesh of the net rack, like the one fish that didn't get away: a Rally Token.");
F("hb_barrel", "harbour", 49, 33, "Something on a barrel", "Set down exactly in the middle of a barrel lid on the quay, in a ring of rust: a Rally Token.");
F("mk_barrel", "market", 11, 18, "Something behind a barrel", "Between a barrel and the wall, where the cobbles dip: a Rally Token, and a very surprised beetle.");
F("mk_crates", "market", 42, 28, "Something in the crates", "In the gap between two stacked crates by the stalls: a Rally Token with a price sticker on it. FIVE SMUG COINS. Somebody thinks they're funny.");
F("mk_bike", "market", 57, 34, "Something in a bike basket", "In the basket of the bicycle parked by the café, under a paper bag of crumbs: a Rally Token.");
F("sy_barrel", "shipyard", 10, 10, "Something on a barrel", "Inside a coil of tarred rope on a barrel by the warehouses: a Rally Token. Your fingers smell of tar for an hour.");
F("sy_drums", "shipyard", 47, 13, "Something by the drums", "Between the oil drums in the customs yard, on the one dry flagstone: a Rally Token. Kerensa would want it declared.");
F("sy_crates", "shipyard", 35, 36, "Something in the crates", "Behind the crates stacked by the shed on the quay, balanced on a nail: a Rally Token.");
F("fr_barrel", "fishers_row", 19, 9, "Something in a rain barrel", "Floating on the water in a rain barrel between the cottages, in a matchbox boat with a paper sail: a Rally Token.");
F("fr_crates", "fishers_row", 58, 27, "Something in the fish crates", "Among the empty fish crates, in the only one that doesn't smell: a Rally Token.");
F("ol_barrel", "old_lanes", 38, 38, "Something on a barrel", "On top of a barrel in the lane, weighed down with a cobblestone: a Rally Token.");
F("ol_cart", "old_lanes", 42, 14, "Something in a handcart", "In the bed of a wooden handcart, under a sack that turns out to be empty: a Rally Token.");
// Mulligan Point
F("mp_cliff", "lighthouse", 9, 8, "Something in the rock", "On the cliff top at the north end of Mulligan Point, wedged in a crack in the rock where the wind can't take it: a Rally Token. Your hair will never be the same.");
F("mp_cove", "lighthouse", 61, 8, "Something under the palm", "In the little sandy cove on the far side of the Point, under the only palm tree, pressed into the sand with a thumb: a Rally Token.");
F("mp_pool", "lighthouse", 57, 45, "Something in a rock pool", "Among the black rocks on the south shore of the Point, at the bottom of a dry rock pool: a Rally Token. The tide hasn't found it yet. You have.");

// ═══════════ Zustecken ═══════════
const TIPS = (s) => RL.sst(s, "tips");
const TIP = (id) => ({ run: (s) => { TIPS(s)[id] = 1; } });
const NOT_TIPPED = (id) => (s) => RL.on(s) && !TIPS(s)[id];
RL.npc("sal", "main_street", ["town_north", 53, 38], "rl_tip_sal", NOT_TIPPED("sal"), { tag: "tip" });
RL.npc("yusuf", "main_street", ["town_north", 12, 14], "rl_tip_yusuf", NOT_TIPPED("yusuf"), { tag: "tip" });
RL.npc("hesper", "main_street", ["town_north", 20, 45], "rl_tip_hesper", NOT_TIPPED("hesper"), { tag: "tip" });
RL.npc("imogen", "harbor", ["harbour", 44, 38], "rl_tip_imogen", NOT_TIPPED("imogen"), { tag: "tip" });

// Sal: einfach so, aus seiner eigenen Rallye
scene("rl_tip_sal", { steps: [
  { when: (s) => !RL.on(s) || TIPS(s).sal, end: true },
  { text: "At the open-air duel table outside the barbershop, a short bald man with a magnificent white mustache is conducting the radio with a comb. He sees your team sheet and stops mid-aria." },
  { when: (s) => !MET_(s, "sal"), say: "sal", text: "\"Salvatore Benedetti! Sal! Barber, philosopher, and in nineteen eighty-one, winner of this rally!\"", alias: AL("sal") },
  { when: (s) => !MET_(s, "sal"), ...MEET("sal", "Salvatore \"Sal\" Benedetti") },
  { when: (s) => MET_(s, "sal"), say: "sal", text: "\"The RALLY! In nineteen eighty-one I won this rally! With a broken shoe and a team of idiots!\"" },
  { say: "ashton", text: "\"We're only two idiots, Mr. Benedetti. Victoria declined.\"" },
  { say: "sal", text: "\"Ha!\" He digs in his waistcoat pocket and comes out with a brass coin, worn smooth. \"I kept one. Forty-five years in my drawer. It wants to run again. Take it, take it, before I am sentimental.\"" },
  TIP("sal"), RL.TOKENS(1, "From Sal: forty-five years in a drawer."),
  { say: "sal", text: "\"Now RUN! A rally is won with the feet and lost with the mouth. Mine, I lost with the mouth many times. Never the rally.\"" },
] });

// Dr. Aydın: Gefälligkeit, das Barometer ablesen
scene("rl_tip_yusuf", { steps: [
  { when: (s) => !RL.on(s) || TIPS(s).yusuf, end: true },
  { text: "Outside Mulligan Chemist, Dr. Aydın stands in his white coat and bow tie, holding a card and a pencil, squinting at the barometer in the window. His reading glasses are pushed up on his forehead, where they cannot help him." },
  { when: (s) => !MET_(s, "yusuf"), say: "yusuf", text: "\"Aydın. Pharmacist.\" He does not look away from the barometer. \"You. Young. Your eyes are new. Read me the needle, precisely.\"", alias: AL("yusuf") },
  { when: (s) => !MET_(s, "yusuf"), ...MEET("yusuf", "Dr. Yusuf Aydın") },
  { when: (s) => MET_(s, "yusuf"), say: "yusuf", text: "\"Ah. Young eyes. Read me the needle, precisely. My own eyes are somewhere above my eyebrows.\"" },
  { text: "Behind the glass, the brass needle stands just past 1016, between the words FAIR and CHANGE, a hair closer to FAIR. Since this morning, someone has moved the little marker needle back to 1013." },
  { choice: [
    { text: "\"1016. Fair, and rising.\"", steps: [{ say: "yusuf", text: "\"Fair and rising.\" He writes it on the card exactly as you said it. \"Precisely. Thank you.\"" }] },
    { text: "\"About 1013?\"", steps: [{ say: "yusuf", text: "\"That is the marker. That is this morning. You read me the past. It is a common mistake. 1016, rising.\" He writes it down himself, with dignity." }] },
    { text: "\"It says 'Change'.\"", steps: [{ say: "yusuf", text: "\"It says FAIR, nearly. 'Change' is what people read when they want something to happen.\" He writes 1016. \"Still. You looked.\"" }] }] },
  { say: "yusuf", text: "\"For the reading.\" From his waistcoat pocket, a brass rally coin. \"The committee left me one to give a team that was useful. You were useful, approximately.\"" },
  TIP("yusuf"), RL.TOKENS(1, "From Dr. Aydın, for a reading."),
  { say: "victoria", text: "\"He wrote it down to the decimal. I like him.\"" },
] });

// Hesper: fürs Höflichsein
scene("rl_tip_hesper", { steps: [
  { when: (s) => !RL.on(s) || TIPS(s).hesper, end: true },
  { text: "Outside QUIGLEY & DAUGHTER, STATIONERS, a round, soft-spoken woman with ink on three fingers is pinning up a fresh notice: TOWN RALLY · RESULTS AT THE MARKET SQUARE. She has spelled everything right and is checking it again anyway." },
  { when: (s) => !MET_(s, "hesper"), say: "hesper", text: "\"Oh! Sorry. Hesper Quigley. I printed your team sheets. Sorry. Are they all right? The ink was fresh.\"", alias: AL("hesper") },
  { when: (s) => !MET_(s, "hesper"), ...MEET("hesper", "Hesper Quigley") },
  { when: (s) => MET_(s, "hesper"), say: "hesper", text: "\"Oh! A team! Sorry. I printed your sheets. Are they all right? The ink was fresh.\"" },
  { choice: [
    { text: "\"They're perfect. Thank you for printing them.\"", steps: [{ say: "hesper", text: "\"Oh.\" She goes pink to the ears. \"Nobody says thank you for printing. Nobody even sees printing.\"" }] },
    { text: "Show her the corner where the ink has smudged.", steps: [{ say: "hesper", text: "\"Oh no. Oh, sorry.\" She fixes it with a fine nib from her apron, three strokes, perfect. \"There. Sorry. Thank you for telling me. Nobody tells me.\"" }] }] },
  { say: "hesper", text: "\"The committee gave me one of the brass ones for the first polite team.\" She presses it into your hand. \"Most teams just run past. Sorry. I mean, good luck.\"" },
  TIP("hesper"), RL.TOKENS(1, "From Hesper, for manners."),
  { say: "ashton", text: "\"Politeness rewarded in cash. I've always said it was an investment.\"" },
] });

// Imogen Ashby: Gefälligkeit am Flaggenmast des Hafenturms
scene("rl_tip_imogen", { steps: [
  { when: (s) => !RL.on(s) || TIPS(s).imogen, end: true },
  { text: "At the foot of the harbor tower, an upright woman with short gray hair and a navy jacket is clipping a new signal flag onto the halyard. The wind keeps trying to take the line out of her hands." },
  { when: (s) => !MET_(s, "imogen"), say: "imogen", text: "\"Ashby. Harbor master. You. Hold this line. Don't let go, don't pull, don't think about it.\"", alias: AL("imogen") },
  { when: (s) => !MET_(s, "imogen"), ...MEET("imogen", "Imogen Ashby") },
  { when: (s) => MET_(s, "imogen"), say: "imogen", text: "\"You. Hold this line. Don't let go, don't pull, don't think about it.\"" },
  { text: "You hold the line. The wind leans on it like a large dog. Ms. Ashby clips the flag on, checks it, runs it up, and it snaps out over the harbor: blue and yellow, very official." },
  { say: "imogen", text: "\"Rally flag. Up till the last team's in.\" She makes a note on her clipboard: time, wind, your name. \"Wages.\" A brass rally coin, exactly one." },
  TIP("imogen"), RL.TOKENS(1, "From Ms. Ashby. Wages."),
  { say: "victoria", text: "\"She wrote down the time to the minute. Nobody else on this island does that.\"" },
  { say: "imogen", text: "\"Everybody should.\"" },
] });
})(defineWorld, defineScene);
