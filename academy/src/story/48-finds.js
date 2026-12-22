<script>/* 48-finds.js */
// FUNDSTÜCKE UND TRINKETS (Wunsch des Autors: „Überall sollten Kleinigkeiten versteckt sein – Karten, Truhen, Boosterpacks,
// Smug Coins, vielleicht kleine Trinkets, die man NPCs geben kann, um Affection zu bekommen.“)
//
// FUNDE (FINDS unten): [id, Gebiet, Karte, x, y, Art, Inhalt, Fundtext, Sichtbarkeit]
//   · Jede Stelle ist eine anklickbare Stelle auf der Karte (window.ppSpotProviders, blinkendes Pixel-Karo wie alle Stellen);
//     Beschriftung zuerst unbestimmt („Something glinting“ …). Ansprechen spielt find_<id>: Fundtext, Belohnung, Flag find_<id>.
//     Danach ist die Stelle weg (einmalig).
//   · Plätze: nur begehbare und von Türen/Ausgängen erreichbare Kacheln (Block-Raster der Karte + Wasser, wie engine.js hitIn),
//     mindestens 3 Kacheln (Manhattan) von jedem NPC-Platz (Welt-Objekte, STORY.talkAt, Placement-Plätze), 2 von Türen, 3 von
//     anderen Stellen. Geprüft mit einem Werkzeug im Scratchpad (Raster aus CMAP.area/hitIn). Bei Kartenänderungen neu prüfen.
//   · Sichtbarkeit: Fähre nur Tag 1 vor 10:40 (danach legt sie an), Insel ab Tag 1, Stadt und Wildnis ab Tag 2 (Tag 1 ist
//     Ankunft und Placements), einzelne später (Club Fair Tag 3 ab 14:30, Night Market Tag 6 ab 18:30, Krater/Ruinen ab Tag 3,
//     Umbra Heights ab Tag 4 nur bei Tag, Radio Ridge und Caldera-Rand ab Tag 5). Trial-Dome-Vorplatz (Placements) bleibt frei.
//     Räume mit Öffnungszeiten (91-ambient.js LOCKS) sind ohnehin nur offen erreichbar; Funde liegen fast nur draußen.
//   · Arten: coins (3–15 SC), card (Karte aus src/cards.json; meist common, selten uncommon/rare), booster ({ item: "Booster Pack" },
//     im Cards-Fenster zu öffnen), chest (kleine Kombi: Münzen + Karte), trinket (s. u.).
// TRINKETS (TRINKETS unten): 15 kleine Dinge, je eines versteckt. Gespeichert wie andere Gegenstände in S.items[<Name>] (Anzahl),
//   damit Einblendungen („Item found“ / „Item handed over“) und Spielstände ohne Änderung funktionieren. Das Fenster „Pockets“
//   (src/trinkets-ui.js, Knopf in der Kopfleiste) zeigt Trinkets mit Pixel-Sprite, übrige Gegenstände, Fundfortschritt, Geschenke.
// VERSCHENKEN: 99-talk-route.js hängt an jede Gesprächsstufen-Hülle talkw_<id>_<stufe> die Option „Give something.“, wenn Rowan
//   ein Trinket dabeihat und der Figur heute noch nichts geschenkt hat (s.vars.gift_day_<id> = Tag). STORY.finds.giveScene(id)
//   legt dafür give_<id> an (Auswahl der Trinkets, Reaktion). Reaktion nach GIFTS (unten):
//     Lieblingsstück  +3…+5 AFF (5 = steht so in der Bibel unter gifts), eigene Zeile in der Stimme der Figur, LEARN des passenden
//                     Bibel-Schlüssels (<id>_like_N) oder eines neuen Fakts aus data/knowledge/k15.json, NOTE im People-Fenster;
//     Abneigung       0 oder −1 (−1 nur, wenn die Bibel die Abneigung kennt; dann LEARN <id>_dislike_N), eigene Zeile;
//     sonst           +1 und eine allgemeine Zeile je Trinket (NEUTRAL). Figuren ohne eigenen Eintrag: LOVE_ANY (allgemeine
//                     Freudenzeile) oder neutral. Kinder (Georgie 14, Branden 10): Zeilen nur freundschaftlich.
//   Gesetzt: Flag gift_<id>_<trinket>, s.vars.gift_day_<id>, s.vars.gifts_given, s.giftLog = [[trinket, id, Tag, "love|hate|ok"], …].
// Für Schreibende: Bedingung „hat Rowan X verschenkt“ → s.flags["gift_saoirse_seaglass"]; „hat Rowan ein Trinket“ → STORY.finds.has(s, "key").
(function(world,scene){

// ── Trinkets: Name (= Schlüssel in S.items), Beschreibung, Sprite (ein Zeichen = ein Pixel; Farben aus data/palette.json) ──
const TRINKETS = {
  shell:     { name: "Spiral Shell", text: "A pale spiral shell, no bigger than a thumbnail, still faintly pink inside.",
    px: ["................", "..........BK....", ".........BFAK...", "........BFSAK...", "......BBFSfFK...", ".....BFSSfAFBK..", "....BFSfAABFSBK.", "...BFSfAFFSFSAK.", "..BFSfABpPBSfAK.", "..BSfABpsPpBSAK.", ".BFfAB0pPPpBfAK.", ".BSfFB0psPpFSFK.", ".BAfSFB00pBSAFK.", "..KFAASFFFFSAK..", "...KKBFFAFFBK...", ".....KKKKKKK...."] },
  seaglass:  { name: "Sea Glass", text: "A drop of green sea glass, frosted soft by years of sand.",
    px: ["................", "................", ".....tttttt.....", "....tnWWnnntt...", "...tWWWnnNTTTt..", "..tWWnHnnnnNdK..", "..tnWWnNnNTTdK..", "..tnnNNnNNNTdK..", "..tNnnNNTTdddK..", "..tNNTNNTTTLdK..", "..tTTNNTTdlLdK..", "..KKddTTdTLdK...", "....KTddddtdK...", ".....KKKKKKK....", "................", "................"] },
  bottlecap: { name: "Bottle Cap", text: "A crimped tin bottle cap, red with a white star, the kind nobody makes anymore.",
    px: ["................", "....r.X.X.X.....", "...rXPXRXRXRK...", "..rPxrxxxxxxXK..", ".rXxXRRHRRRRxXK.", "..PxRRRW1RXRXxK.", ".rXxWWWWW11XRXK.", "..PxRWWW11XRxxK.", ".rXxRRW1Y1XXRXK.", "..PxRW1XXY1XxxK.", ".rXxRYXXXXYXRXK.", "..rXxRXRXXxRxK..", "...KXxXxXxXxK...", "....K.K.K.K.....", "................", "................"] },
  pencil:    { name: "Pencil Stub", text: "Two inches of yellow pencil, chewed at one end, sharpened with a knife at the other.",
    px: ["................", "............gK..", "..........jEgEK.", ".........jEGgGgK", "........jEGgGgK.", ".......jEGgGgK..", "......jEGgGgK...", ".....jEGgGgK....", "....jEGgGgK.....", "...SFEGgGgK.....", "..SFFBGgGK......", "..SFBBbgK.......", ".SFBbbK.........", ".kzbbK..........", "k4KK............", "KK.............."] },
  flower:    { name: "Pressed Orchid", text: "A small island orchid, pressed flat and dried to the color of tea.",
    px: ["......SSS.......", ".......Sb.......", ".......AB.......", ".SBSS..Ab..FBFb.", "..bBAA.Fb.FBBb..", "...bbAppppFbb...", ".....FpSp0b.....", "....FAzprzBB....", "...FFb.zz.BBB...", "..FbBb..Z.BBbb..", "....b...Z..b....", "........NZZ.....", "........Z.......", "........Z.......", "........Z.......", "................"] },
  compass:   { name: "Brass Compass", text: "A pocket compass in a dented brass case. The needle wobbles, thinks about it, and settles.",
    px: ["................", "......E666......", ".....6....6.....", "......6666......", "....66HjEE66....", "...6HH11RAEE6...", "..6HH1WXR1AEG6..", "..6jyWWXR11yGK..", "..6j1WWWK11SGK..", "..6jSW1k31SSGK..", "..6EA11k3SSSGK..", "..KEGA1S3SSGGK..", "...KGGASSSGGK...", "....KKGGGGKKg...", "......KKKK......", "................"] },
  pin:       { name: "Rabbit Pin", text: "An enamel pin of a grinning rabbit in a party hat.",
    px: ["....g......g....", "...gEg..M.gEg...", "...G1G.MEgG1G...", "...G1GMEMEG1G...", "...GPGEMEMGPG...", "...G1GgggggPG...", "..gGWHWWW1W1Gg..", "..GWHWWWW1W11G..", ".gGWWKW1W1K1GGg.", ".GWWpWWPP1WpY1G.", ".GW1WKW1W1K1Y1G.", ".gGW1WKKKK1Y1Gg.", "..gG1W1W1Y1YGg..", "...gGGY1Y1GGg...", ".....gggggg.....", "................"] },
  feather:   { name: "Gull Feather", text: "A long gray-and-white feather from a gull, or something with better manners.",
    px: ["................", "...........W2yH.", ".........HWY3Hk.", ".......HH11YHk..", ".......WWY2Hy...", "......HW2YWy....", ".....W1YYWy.....", "....11YyWy......", "....122Wy.......", "...YY22y........", "...yy2..........", "....2...........", "...2............", "..2.............", ".2..............", "................"] },
  key:       { name: "Old Key", text: "A heavy iron key with no tag, and no lock anywhere in sight.",
    px: ["................", "................", "..Bkkk..........", ".kWY22k.........", "k16KKy3k........", "kYK..k3K........", "k2K..k34kkkkkk6B", "K3ykky4KKKKYy34K", ".K336BK....kK3K.", "..KKKK.....K.kK.", "...........kkKK.", "...........6K.K.", "...........KKKK.", "................", "................", "................"] },
  token:     { name: "Arcade Token", text: "A brass token stamped COIN-OP COVE · GOOD FOR ONE PLAY.",
    px: ["................", ".....666666.....", "...66HEjGjgg6...", "..6EHjHjjEjGgg..", "..6HjHHHjjjgEK..", ".6HjHEjBBBgE6G6.", ".6HHEjBjjjOgEgK.", ".gEHEEBjGgEGGgK.", ".6jjGEBjgEGgGgK.", ".gGjGEgBBBEgGgK.", ".KGgEgEjjjgG6gK.", "..6EgEEEGGO6gK..", "..KgE6O66O6ggK..", "...KKEgEgEgKK...", ".....KKKKKK.....", "................"] },
  ribbon:    { name: "Blue Ribbon", text: "A length of blue silk ribbon, ironed flat by somebody careful and then lost.",
    px: ["................", "................", ".vvv.......vvv..", "vDIDv.....vIUuv.", "vIIDVv...vDWVuK.", "KUUUUUv.vDUVVuK.", ".KUDUVvkuVVVVuv.", "..vDVvuDuvVUVv..", ".vIUuuKuvKVVuuv.", "vIDuuK.Dv.KvuuK.", "KVuuK.DvvV.Kuuv.", ".KKK.Dv..vu.KK..", "....Dv....vu....", "...Uv......vu...", "..Uv........vv..", "................"] },
  die:       { name: "Bone Die", text: "An old six-sided die of yellowed bone, its pips worn shallow by a great deal of luck.",
    px: ["................", "......AAAA......", "....AA111fAA....", "..AS11fZz1S1AS..", ".A111f1ffSfSSSA.", ".FS1f1ffSfSSSBK.", ".FSASf1S1SfSbBz.", ".FSZSSAfSBBZbBK.", ".FSSSASABBBbBbK.", ".AASFSFSBbZbbzK.", ".FSASAAABbBbbbK.", ".KASAZAAbZbbbbK.", "..AKSFSFbbzbzK..", "....KKAAbbKK....", "......KKKK......", "................"] },
  star:      { name: "Glow Star", text: "A glow-in-the-dark star sticker, still on its backing, still faintly green.",
    px: ["................", ".FBFBFBFBFBFBFB.", ".Bf111fSfSfSAAK.", ".F1f1ffLLfSSAAK.", ".B11SfflLASAAAK.", ".F1ffSnLLSFAAAK.", ".BLlLnnLLNNTTTK.", ".FSLLLlnnnNnTAK.", ".BfALnnNnnNTABK.", ".FSSANNLNNTAFFK.", ".BSASNnTNTNFFFK.", ".FASATTNNTTBFFK.", ".BAATTABAFdFBFK.", ".FAFFAFABFFdFBK.", ".KKKKKKKKKKKKK..", "................"] },
  pebble:    { name: "Lava Pebble", text: "A smooth black pebble from the crater, light as a cookie and warm from the sun.",
    px: ["................", "................", "................", "......kkkk......", "...kkk122ykkk...", "..kYYYY2K2yy3k..", ".kYYYY222y2K34k.", ".k2YK222yzyy34K.", ".k222y2yyKy334K.", ".kyyyyKy3y3344K.", ".K3Ky3y3z334K4K.", "..K3334343K44K..", "...K3K4444z4K...", "....KKKKKKKK....", "................", "................"] },
  candle:    { name: "Candle Stub", text: "A stub of black candle in a little tin cup. Somebody burned most of it somewhere quiet.",
    px: ["........j.......", ".......jjJ......", ".......jHo......", "......JJJEo.....", ".......oEo......", "........K.......", "......kk3k......", "......k23K......", "......k44K......", "..444422224444..", "..KY1111YY2y3K32", "...42YYHyyy3K..3", "...42YYHyy33K.y3", "...Kyy333333K33.", "....KKKKKKKK....", "................"] },
};
// Sprite-Farben: Palettenfarben (data/palette.json, nächste Farbe zu den Oberflächen-Variablen bzw. Materialfarben)
const PX_COL = { K: "#08060c", W: "#f1e5fa", H: "#ffffff", S: "#ebdcc1", A: "#e0c085", P: "#f8b4c8", p: "#e58092", N: "#5bbd7e", n: "#b3f9cf",
  d: "#29663f", R: "#fe7476", r: "#710122", E: "#fad54a", O: "#f29a3e", G: "#fbc86a", g: "#d1a148", B: "#9d612f", U: "#4e77ca", u: "#02398c",
  Y: "#a8a8a8", y: "#59606e", k: "#282834",
  "1": "#e6e6e6", "2": "#7f7f7f", "3": "#535353", "4": "#323232", Z: "#3a2412", z: "#5a341a", b: "#6e4421", F: "#c7855b", f: "#f7e0b5", X: "#ef2929", x: "#8b0d0d",
  "0": "#ae264c", o: "#ff7d00", "6": "#aa5300", J: "#ffdd00", j: "#fff196", T: "#167927", t: "#0f2412", L: "#87cc00", l: "#cbff66", "7": "#3a5a25", C: "#07aec5",
  c: "#91e6e6", "8": "#1788bd", I: "#b4dff8", i: "#66a1a1", V: "#3866f0", v: "#14285a", D: "#89abdc", Q: "#702db3", q: "#2e0a51", e: "#b38ed7", "9": "#d6b3f9",
  M: "#c80480", m: "#fc69c6", s: "#f3bad3" };
const TIDS = Object.keys(TRINKETS);
const has = (s, t) => !!(s && s.items && (s.items[TRINKETS[t].name] || 0) > 0);
const hasAny = (s) => TIDS.some(t => has(s, t));

// ── Gebiete (für das Pockets-Fenster) ──
const AREAS = { ferry: "The Second Chance", docks: "Main Gate and Ferry Dock", commons: "The Commons and the Cove", campus: "Campus", town: "Port Mulligan", wild: "The Wild Side" };

// ── Sichtbarkeit ──
const HM = (t) => { const p = t.split(":"); return (+p[0]) * 60 + (+p[1]); };
const FERRY = (s) => s.day === 1 && s.minutes < 640;
const DAY = (d, from, to) => (s) => s.day >= d && (from == null || s.minutes >= HM(from)) && (to == null || s.minutes < HM(to));
const AFTER = (d, t) => (s) => s.day > d || (s.day === d && s.minutes >= HM(t));
const NIGHT = (s) => s.minutes >= HM("19:00") || s.minutes < HM("05:00");

// ── Funde: [id, Gebiet, Karte, x, y, Art, Inhalt, Fundtext, Sichtbarkeit] ──
// Inhalt: coins → Zahl; card → [Name, Seltenheit]; trinket → Trinket-Id; booster → null; chest → { coins, card: [Name, Seltenheit] }
const FINDS = [
  // Die Fähre (Tag 1 bis zur Ankunft um 10:40)
  ["ferry_bench", "ferry", "ferry", 21, 6, "coins", 5, "Wedged between two slats of the deck bench, warm from the sun: a Smug Coin, then another. Somebody's ferry money, once.", FERRY],
  ["ferry_cap", "ferry", "ferry", 12, 27, "trinket", "bottlecap", "Rolling back and forth between the luggage with every swell: a bottle cap. It looks older than the ferry.", FERRY],
  ["ferry_lifeboat", "ferry", "ferry", 10, 16, "card", ["Whale Race Boat", "common"], "Somebody has tucked a card behind the lifeboat's davit, in a sandwich bag, out of the spray. A note inside says FOR WHOEVER NEEDS IT MORE. You decide that's you.", FERRY],
  ["ferry_sofa", "ferry", "ferry__0", 4, 7, "coins", 8, "Down the back of a lounge sofa, among the crumbs and a single sock: eight Smug Coins and a toothpick. You keep the coins.", FERRY],
  ["ferry_chart", "ferry", "ferry__1", 3, 4, "coins", 3, "Under the wheelhouse console, stopped against a rivet: three Smug Coins, stacked, as if someone set them down to steer with both hands.", FERRY],
  // Fähranleger und Haupttor
  ["dock_feather", "docks", "gate", 36, 46, "trinket", "feather", "Caught in a crack at the very end of the pier, lifting in the wind: a long feather.", DAY(1)],
  ["dock_anchor", "docks", "gate", 32, 34, "coins", 10, "In the shadow of the old anchor on the quay, half under a planter: ten Smug Coins in a twist of newspaper. The headline is about the price of fish.", DAY(1)],
  ["dock_boathouse", "docks", "gate", 19, 35, "card", ["Teal Fishing Rod", "common"], "Slipped between two surfboards on the boathouse rack is a card, gone wavy with salt. It has dried out fine. Most things here do.", DAY(1)],
  ["dock_bench", "docks", "gate", 29, 30, "coins", 4, "Under the bench by the dock path, pressed into the sand: four Smug Coins that fell out of somebody's pocket while they waited for the ferry.", DAY(1)],
  ["gate_bikes", "docks", "gate", 48, 21, "coins", 6, "In the spokes of a bike that hasn't moved since last term, somebody has wedged six Smug Coins, like a toll. Nobody has collected. You do.", DAY(1)],
  // Die Commons und Driftwood Cove
  ["commons_shell", "commons", "commons", 25, 41, "trinket", "shell", "Between two rocks at the waterline, the tide has left a spiral shell. Nobody lives in it anymore. You check.", DAY(1)],
  ["commons_star", "commons", "commons", 56, 26, "trinket", "star", "Something glows faintly green on the path by the bungalows: a sticker, dropped by somebody on their way to bed.", (s) => DAY(1)(s) && NIGHT(s)],
  ["commons_log", "commons", "commons", 15, 29, "coins", 7, "Under the old log by the beach path, half in the sand: seven Smug Coins in a sock. Somebody's stash. Somebody's very sandy stash.", DAY(1)],
  ["commons_line", "commons", "commons", 13, 27, "coins", 3, "Under the clothesline, in the grass: three Smug Coins that fell out of a pair of shorts somebody hung up without emptying. The shorts aren't talking.", DAY(1)],
  ["commons_volley", "commons", "commons", 18, 35, "card", ["Muscle Training", "common"], "Taped to the volleyball post in a sun-faded sleeve: a card. A note on the sleeve says TAKE IT, YOU NEED IT. Rude, but fair.", DAY(1)],
  ["commons_chest", "commons", "commons", 60, 13, "chest", { coins: 8, card: ["Treasure Chest", "common"] }, "Behind the kitchen bungalow, under an upturned crate, sits a little tin box with a rusty clasp. It opens with a sigh, and has exactly the card in it you'd expect.", DAY(1)],
  ["commons_dryer", "commons", "commons__7", 12, 10, "coins", 5, "You check the lint trap of the big dryer, because everyone should. Under a gray felt of fluff: five Smug Coins, very clean.", DAY(1)],
  ["tide_glass", "commons", "tide", 22, 24, "trinket", "seaglass", "The tide is out, and the pools are full of small, busy lives. In the shallowest one, something green.", DAY(2, "06:00", "12:00")],
  ["tide_cove", "commons", "tide", 48, 30, "coins", 9, "Beside the cove sign, a little cairn of stones that somebody built and somebody else kicked over. Under the bottom stone: nine Smug Coins. The cove's toll, apparently.", DAY(1)],
  ["tide_driftwood", "commons", "tide", 36, 30, "card", ["Deepsea Siren", "common"], "Among the rocks, a plank of driftwood has washed up with a card stuck to it, face down, sealed in its sleeve. The sea gives things back, sometimes.", DAY(1)],
  // Campus
  ["core_pencil", "campus", "campus_core", 37, 12, "trinket", "pencil", "On the library steps, where students sit to read in the sun, somebody has left a pencil behind. Not much of one.", DAY(1)],
  ["core_pin", "campus", "campus_core", 40, 38, "trinket", "pin", "Dropped off a club fair table and trodden into the grass: an enamel pin. Whatever club it was for, it was having fun.", AFTER(3, "14:30")],
  ["core_fountain", "campus", "campus_core", 37, 22, "coins", 4, "In a crack between two paving stones on the Quad: four Smug Coins. Somebody aimed for the fountain and missed by most of a campus.", DAY(1)],
  ["core_clock", "campus", "campus_core", 24, 22, "card", ["Doom Clock", "common"], "Pinned under the bench at the foot of the clock tower: a card in a scuffed sleeve. Somebody's joke about being late. You're not late. Yet.", DAY(2)],
  ["core_booster", "campus", "campus_core", 57, 45, "booster", null, "Behind the bench by the reeds, in a paper bag next to half a sandwich: a Booster Pack, still sealed. The sandwich you leave for the gulls.", DAY(2)],
  ["east_greenhouse", "campus", "campus_east", 51, 35, "card", ["Paraseed", "common"], "Beside the greenhouse door, somebody has potted a card: upright in the soil, sleeved, watered. It hasn't grown. You rescue it.", DAY(2)],
  ["east_lounge", "campus", "campus_east", 9, 33, "coins", 6, "Under the window of the Student Lounge, six Smug Coins in the flower bed. Somebody tried to pay the vending machine through the glass.", DAY(2)],
  ["sw_pool", "campus", "campus_sw", 40, 12, "card", ["Slippery Pengu", "common"], "In the gutter by the pool fence, dried stiff: a card. Of all the cards to lose by a swimming pool.", DAY(1)],
  ["sw_gym", "campus", "campus_sw", 58, 16, "coins", 8, "Outside the gym, between the wall and a drainpipe: eight Smug Coins rolled up in a sweatband. Coach Delgado would call that a lesson in checking your pockets.", DAY(1)],
  ["west_terrace", "campus", "campus_west", 54, 51, "chest", { coins: 10, card: ["Golden Ladybug", "uncommon"] }, "Taped under the last table of the duel terraces: a flat little cash box. It isn't locked. By the look of it, it never has been.", DAY(2)],
  // Port Mulligan
  ["harbour_token", "town", "harbour", 59, 27, "trinket", "token", "In the gutter outside Coin-Op Cove, where the music leaks out under the door: something brass.", DAY(2)],
  ["harbour_die", "town", "harbour", 52, 16, "trinket", "die", "On the cobbles near The Mulligan's door lies somebody's lucky die. Their luck has run out. Yours, maybe, is just starting.", DAY(2)],
  ["harbour_fish", "town", "harbour", 14, 22, "coins", 5, "Near the Fish Market: a crate lid with five Smug Coins stuck to it by fish scales. You scrape them off. You will smell this later.", DAY(2)],
  ["harbour_net", "town", "harbour", 29, 34, "card", ["Smuggler's Pier", "common"], "Snagged in a drying net by the harbor, glinting like a fish: a card in a sleeve. On the back, in pencil, an arrow and the word HERE.", DAY(2)],
  ["harbour_stall", "town", "harbour", 30, 12, "booster", null, "Behind the night market stalls, among flattened boxes: a Booster Pack that slid off a table and under the tarp. Finders, keepers.", AFTER(6, "18:30")],
  ["town_ribbon", "town", "town_north", 47, 15, "trinket", "ribbon", "Fluttering from a railing on Main Street, caught on the iron: something blue.", DAY(2)],
  ["town_cafe", "town", "town_north", 22, 13, "coins", 6, "On the windowsill outside Café Cantrip, under a saucer nobody took in: six Smug Coins. A tip that never made it inside.", DAY(2)],
  ["town_cardshop", "town", "town_north", 24, 32, "card", ["Cool Presents", "rare"], "In the gutter outside The Sleeve & Binder, a card lies face down in a perfect sleeve. You turn it over. Somebody is having a very bad day.", DAY(2)],
  ["town_pawn", "town", "town_north", 44, 32, "coins", 11, "In a crack of the step below the pawn shop's grille: eleven Smug Coins. Second Draw doesn't lend on coins. Somebody dropped them in protest.", DAY(2)],
  // Die wilde Seite der Insel
  ["orchard_coin", "wild", "orchard", 17, 10, "coins", 7, "At the foot of a dead tree in the orchard, in a ring of mushrooms: seven Smug Coins in a rotten leather purse. The purse stays. The coins don't.", DAY(2)],
  ["orchard_apple", "wild", "orchard", 16, 7, "card", ["Golden Apple", "common"], "In the long grass between the orchard rows, a card has been left like an offering, with a real apple core beside it. Somebody here has a sense of humor.", DAY(2)],
  ["camp_chest", "wild", "orchard", 53, 44, "chest", { coins: 7, card: ["Treasure Hunter's Backpack", "common"] }, "By the campsite's fire log, half buried: a tin box painted with a skull, the kind every camp has. Somebody's treasure hunt. It has waited a long time for you.", DAY(2)],
  ["jungle_flower", "wild", "jungle", 18, 38, "trinket", "flower", "Pressed in the pages of a field guide somebody dropped on the jungle trail: a flower. The book is ruined. The flower isn't.", DAY(2, "07:00", "19:30")],
  ["jungle_bridge", "wild", "jungle", 41, 26, "card", ["Nimble Monkee", "common"], "Near the rope bridge, hanging from a bush by a bit of string, a card twists in the breeze. Either a monkey left it, or a joker did.", DAY(2, "07:00", "19:30")],
  ["falls_coin", "wild", "falls", 29, 20, "coins", 15, "By the trail sign below the falls, on a flat rock where people stop to breathe: fifteen Smug Coins in a soggy envelope marked FOR THE CLIMB BACK.", DAY(2, "07:00", "19:30")],
  ["springs_card", "wild", "falls", 44, 29, "card", ["Healing Melody", "common"], "Tucked under a warm rock near the vents: a card in a steamy sleeve. Somebody brought it to soak with them, and forgot it.", DAY(2)],
  ["light_compass", "wild", "lighthouse", 42, 25, "trinket", "compass", "At the foot of the lighthouse, in the yellow flowers: something round and brass.", DAY(2)],
  ["shore_coin", "wild", "north_shore", 29, 21, "coins", 9, "On the North Shore, wedged under a bleached log: nine Smug Coins and a bottle with no message in it. Somebody's picnic, a long time ago.", DAY(2)],
  ["crater_pebble", "wild", "crater", 33, 40, "trinket", "pebble", "Among the glassy shards of the crater floor lies a pebble that looks like something that came out of a volcano. It did.", DAY(3, "07:00", "19:00")],
  ["ruins_candle", "wild", "ruins", 37, 35, "trinket", "candle", "Against a ruined wall, under an old scorch mark, somebody lit a candle here once and let it burn down. There's a lot of silence around it.", DAY(3)],
  ["umbra_key", "wild", "umbra", 20, 24, "trinket", "key", "In the long grass outside Umbra House lies a key. It doesn't look like it fits anything here. You pocket it before you can wonder.", DAY(4, "08:00", "18:00")],
  ["radio_booster", "wild", "radio", 35, 25, "booster", null, "Wedged at the foot of Radio Ridge, in a weatherproof bag tied with wire: a sealed Booster Pack. Someone hid it here to come back for. They haven't.", DAY(5)],
  ["rim_card", "wild", "caldera", 39, 38, "card", ["Heat Wave", "rare"], "On the warm rocks of the caldera rim: a card in a scorched sleeve, rare finish, the corners just slightly browned. Fitting.", DAY(5)],
];
const LABEL = { coins: "Something glinting", card: "Something tucked away", trinket: "Something small", booster: "Something in foil", chest: "An old box" };
const F = FINDS.map(([id, area, map, x, y, kind, what, text, when]) => ({ id, area, map, x, y, kind, what, text, when }));

// Fundszenen find_<id>: Fundtext, Belohnung, Flag (zuerst, damit nichts doppelt kommt)
for (const f of F) {
  const steps = [{ flag: "find_" + f.id }, { text: f.text }];
  if (f.kind === "coins") steps.push({ coins: f.what });
  else if (f.kind === "card") steps.push({ card: f.what[0], rarity: f.what[1] });
  else if (f.kind === "booster") steps.push({ item: "Booster Pack" }, { text: "You can open it from the Cards window, or save it for a rainy day." });
  else if (f.kind === "chest") { steps.push({ coins: f.what.coins }); if (f.what.card) steps.push({ card: f.what.card[0], rarity: f.what.card[1] }); }
  else if (f.kind === "trinket") { const T = TRINKETS[f.what]; steps.push({ item: T.name }, { text: T.text + " You put it in your pocket." }); }
  scene("find_" + f.id, { steps });
}

// ── Geschenke ──
// GIFTS[id] = { love: { trinket: [AFF, [Zeilen], LEARN?] }, hate: { trinket: [AFF, [Zeilen], LEARN?] } }
// Zeilen in Anführungszeichen spricht die Figur, alle anderen sind Erzähltext.
const GIFTS = {
  // ── First-Years ──
  freya: { love: { bottlecap: [4, ["\"A bottle cap. To the bottle that wore it, then. May it have been a good one.\"", "She drops it into her breast pocket like a medal."], LEARN("freya_like_5")] },
    hate: { candle: [0, ["\"A candle. For a quiet evening in.\" A long, level look. \"Mm. I will give it to Hedda.\""]] } },
  hedda: { love: { feather: [4, ["\"Herring gull. A second-year bird; look at the gray coming in. You didn't pull this out of anything? Good. Then I'll keep it.\""], LEARN("hedda_like_6")] },
    hate: { die: [0, ["\"Is that bone? It's bone. Put it away, Vance. Please.\""]] } },
  trixie: { love: { flower: [4, ["\"Oh, it's an island orchid! It's dead, but it's pressed, so it's sort of still here, isn't it? It's going in my beetle book. Next to the beetles. They'll like it.\""], LEARN("trixie_like_4")] },
    hate: { pin: [0, ["\"A pin. Like, for pinning? Sorry. Collectors pin beetles right through the middle. I know it's a rabbit. I still can't.\""]] } },
  inya: { love: { pin: [5, ["\"A rabbit in a party hat. A RABBIT in a PARTY HAT.\"", "It is on her jacket before you have finished holding it out.", "\"Say it's cute and I'll beat you in four turns. It's cute.\""], LEARN("inya_x_rabbit_things")] },
    hate: { ribbon: [0, ["\"Is this for my hair? Vance. Vance, look at me. Do I look like a ribbon person?\""]] } },
  livvie: { love: { pencil: [4, ["\"Two inches left in it. Most people bin a pencil at four.\"", "She tucks it behind her ear.", "\"I'll get it down to one. Thanks.\""], LEARN("livvie_x_pencil_to_the_end")] },
    hate: { token: [0, ["\"An arcade token. That's money that only works in one building.\"", "She turns it over, does the sum, and pockets it anyway.", "\"And I'm never in that building. Somebody always is, though. Thank you.\""]] } },
  rana: { love: { die: [4, ["She rolls it once on her palm. A five.", "\"Good. Dice don't go easy on anyone. Not once in their whole lives.\""], LEARN("rana_x_trusts_dice")] },
    hate: { pin: [-1, ["\"A pin. I've had enough of people's pins this week. Priya's, mostly. Keep it.\""], LEARN("rana_dislike_3")] } },
  maisie: { love: { bottlecap: [4, ["\"Ooh, crimped tin! They don't make 'em like that now, it's all ring-pulls and plastic. That's going on the switch panel, it's exactly the right size.\""], LEARN("maisie_like_3")],
      key: [3, ["\"An old key! Proper warded one. I can file that into something useful. Not burglary. Probably not burglary.\""]] },
    hate: { ribbon: [0, ["\"Ribbon. Right. Lovely. It'll get caught in the lathe, though, so it's going in a drawer. Sorry, love.\""]] } },
  fiona: { love: { flower: [5, ["\"Properly dead. Pressed, not wilted.\"", "She looks at it for a long time.", "\"People bring me living ones and expect me to be grateful. This one, I'm grateful for.\""], LEARN("fiona_like_8")],
      candle: [4, ["\"A black candle, burned down by somebody else first. That's practically an heirloom. Thank you.\""], LEARN("fiona_like_4")] },
    hate: { star: [0, ["\"It glows.\" She holds it at arm's length. \"It's very cheerful. I'll put it somewhere it can't see me.\""]] } },
  leona: { love: { key: [4, ["\"Warded, hand-filed, no maker's stamp. Old, or made by someone who wanted it to look old.\"", "She smiles, which she does not do often.", "\"A key with no lock. That's the best kind of case.\""], LEARN("leona_like_6")] },
    hate: { token: [0, ["\"GOOD FOR ONE PLAY. Slogans, even on the money.\" She hands it back. \"You keep it. I've had enough company logos to last me.\""]] } },
  viktor: { love: { compass: [4, ["\"Old brass. The needle sticks east, a degree or two.\" He taps the case. \"The island, or a hairpin in there. Either way: useful. Thank you.\""], LEARN("viktor_like_5")] },
    hate: { star: [0, ["\"A sticker.\" He looks at it. You look at him. \"I'll put it on a map. Somewhere nobody goes.\""]] } },
  tomi: { love: { token: [4, ["\"Coin-Op Cove, the old brass kind. Those go for two Smug Coins in the right week.\"", "He pockets it anyway.", "\"Sentimental value. Don't tell anyone I've got any.\""], LEARN("tomi_like_8")] },
    hate: { flower: [0, ["\"A dead flower. Rowan. I cannot sell this. I cannot even swap this. I'll hold on to it for you, as a friend.\""]] } },
  ed: { love: { pebble: [4, ["\"This is from the crater? You went down INTO the crater? Without me?\"", "He is delighted.", "\"I'll forgive you if you tell me how deep. In detail.\""], LEARN("ed_like_3")] },
    hate: { candle: [-1, ["\"A candle. For sitting still with.\" He turns it over, puzzled. \"Rowan. Have you met me?\""], LEARN("ed_dislike_6")] } },
  sammy: { love: { candle: [4, ["\"A black candle. Burned down to exactly the right length for an entrance.\"", "He bows, very slightly.", "\"You understand me better than most, Rowan. Don't let it go to your head.\""], LEARN("sammy_like_5")] },
    hate: { star: [-1, ["\"A glow star.\" His eyes narrow. \"If you say it's cute, or that I look cute holding it, I will leave this conversation through the nearest window.\""], LEARN("sammy_dislike_6")] } },
  tobias: { love: { key: [4, ["\"Warded lock, old iron, some bloke's back door.\" He turns it over twice.", "\"Ain't letting it go till we find the lock. Then it's half yours.\""], LEARN("tobias_like_3")] },
    hate: { ribbon: [-1, ["He holds the silk like it might bite.", "\"Some mug paid good money for a thing that doesn't do anything. Give it to someone who likes that.\""], LEARN("tobias_dislike_1")] } },
  dmitri: { love: { star: [4, ["\"A star. For the ceiling.\" He cups it in his sleeve to see it glow.", "\"The real ones are better. But they're not on my ceiling. Thank you. Really.\""], LEARN("dmitri_like_6")] },
    hate: { token: [0, ["\"Coin-Op Cove. All the lights in there are on at once.\" A slow shake of the head. \"Give it to someone who can stand the noise.\""]] } },
  nathan: { love: { key: [4, ["\"A KEY. That's EVIDENCE.\"", "His notebook is out before you can say anything.", "\"Where'd you find it? Exact spot. What time? Was anybody watching? This goes in the book.\""], LEARN("nathan_like_4")] },
    hate: { flower: [0, ["\"Is it a clue? What's it a clue to?\" A pause. \"It's just a dead flower, isn't it. I'll put it in the book anyway. Under NOT A CLUE.\""]] } },
  baylee: { love: { feather: [4, ["\"Birds are dinosaurs. Did you know that? This is a dinosaur feather.\"", "He holds it very carefully, between two enormous fingers.", "\"Thank you.\""], LEARN("baylee_like_5")] },
    hate: { token: [0, ["\"The arcade's loud. I went in once.\" He hands it back, gently. \"You have it. You'd use it.\""]] } },
  eberhart: { love: { feather: [3, ["\"For the cat.\" A pause. \"It is not my cat. But it will like this. I will tell it the feather is from you.\""], LEARN("eberhart_like_6")] },
    hate: { die: [0, ["He does not take it.", "\"I do not play games of chance. In my family, they did not stay games. Thank you. No.\""]] } },
  mikoto: { love: { die: [4, ["\"Bone. A bone die. For a skeleton deck. That's correct. That's exactly correct!\"", "He giggles, then apologizes for giggling, then giggles again.", "\"It's going in my pencil case. In the corner. That's where it goes now.\""], LEARN("mikoto_x_bone_die")] },
    hate: { star: [0, ["\"It glows. In the dark. When I'm trying to sleep. I'm sorry! It's kind! I'll put it in a drawer. It's in a drawer now, in my head.\""]] } },
  teobalt: { love: { pencil: [4, ["\"A real wooden pencil.\"", "He sharpens it with his own sharpener on the spot, then writes ROWAN: PENCIL on a list.", "\"Logged. Thank you.\""], LEARN("teobalt_like_5")] },
    hate: { die: [-1, ["\"A die. Random numbers.\" He sighs. \"I have enough chaos in my life, Rowan. Two hundred volunteers' worth.\""], LEARN("teobalt_dislike_1")] } },
  junho: { love: { pencil: [4, ["\"Somebody sharpened this with a knife.\"", "He winces, takes out a proper sharpener and gives it a proper point.", "\"There. Now it's finished. Thank you. I mean it.\""], LEARN("junho_like_7")] },
    hate: { bottlecap: [-1, ["\"What's it from? There's nothing on it. No brand, no date.\" He sets it down, moves it, moves it back.", "\"I'd need a label for it, and I don't know what the label would say.\""], LEARN("junho_dislike_5")] } },
  cas: { love: { compass: [4, ["\"And Caspian Abernathy is handed a brass compass, folks, ferry issue, and he is visibly moved.\"", "The microphone voice switches off.", "\"I'll keep it by the m-mic. Thank you.\""], LEARN("cas_like_3")] },
    hate: { token: [0, ["\"Arcade tokens. It's all bleeps in there. Dead air with the lights on.\" A careful smile. \"Thank you, though.\""]] } },
  rafa: { love: { shell: [3, ["\"Oh, that's a good shell. Flat enough to sit.\"", "\"My grandmother kept salt in one like this, by the stove. Now so do I.\""], LEARN("rafa_x_salt_shell")] },
    hate: { feather: [0, ["\"A feather. Lovely. Not near the food, though. Never near the food.\""]] } },
  marit: { love: { ribbon: [4, ["\"Blue silk! A prop! A costume! A banner for a very small army!\"", "She ties it around her wrist with a flourish and takes a bow to nobody in particular."], LEARN("marit_like_3")] },
    hate: { pencil: [0, ["\"A pencil.\" A sad little pause. \"People give me pencils when they want me to write things down instead of saying them. Out loud. Which is my best feature.\""]] } },
  eloise: { love: { seaglass: [4, ["\"It isn't green. Look. It's verdigris going into bottle, with a frost of lead white over it.\"", "She holds it to the light for a long time.", "\"Thank you. I'll paint it before I keep it.\""], LEARN("eloise_like_3")] },
    hate: { star: [0, ["\"It glows the wrong green. Electric. I'm sorry, it's kind of you. I'll keep it in the dark, where it's happy.\""]] } },
  noor: { love: { compass: [3, ["\"An honest compass. It points the same way whoever is holding it.\"", "\"I have an app for the direction of prayer, but this one does not need charging. Thank you, Rowan.\""], LEARN("noor_x_honest_compass")] },
    hate: { candle: [0, ["\"Open flame in a residence. That is against the housing code.\" A small smile. \"I shall keep it unlit. As a reminder.\""]] } },
  sunny: { love: { shell: [4, ["\"A swimmer's shell, that is. Picked up at dawn, I bet.\"", "\"It's going on my goggles strap. Don't laugh.\""], LEARN("sunny_like_6")] },
    hate: { candle: [0, ["\"A candle? What do I do with it, sit still and stare at it? Give it to somebody who sits.\""]] } },
  pippa: { love: { seaglass: [4, ["\"Oh, hold it up. No, higher. Against the sky.\"", "Her camera is already out.", "\"Look at that texture! That's going in a picture, and then it's going on my desk. Thank you!\""], LEARN("pippa_like_7")] },
    hate: { star: [0, ["\"A glow star! It's sweet. It'll ruin every long exposure I take in our room, but it's sweet.\""]] } },
  victoria: { love: { ribbon: [4, ["She checks the sky, then her sleeve, then the ribbon again.", "\"Today is a blue day. That is the correct color. Thank you, Rowan.\""], LEARN("victoria_like_8")] },
    hate: { die: [0, ["\"A die is for chance. I do not like chance. I like knowing.\"", "She returns it, very politely, with both hands."]] } },
  georgie: { love: { star: [5, ["\"Oh. A glow star. I had a whole ceiling of them. At home.\"", "She holds it very carefully.", "\"Ember can sleep under it. Thank you.\""], LEARN("georgie_x_star_ceiling")],
      pebble: [4, ["\"It's like a dragon egg. A real one, from a volcano.\" A pause. \"Can I really keep it?\""], LEARN("georgie_like_7")] },
    hate: { token: [-1, ["\"The arcade's very loud. I went in once and had to wait outside.\" She gives it back. \"You keep it. You'd have more fun.\""], LEARN("georgie_dislike_2")] } },
  // Jessica: „Mr. Vance“, bis Rowan sie um den Vornamen bittet (JV, 05-helpers.js); Zeilen als Funktion, lines() reicht sie durch
  jessica: { love: { flower: [5, ["\"An island orchid. Pressed. By hand.\"", "She lets the silence sit a moment.", (s) => "\"One does not buy this, " + JV(s) + ". One finds it and thinks of someone. Thank you.\""], LEARN("jessica_like_2")] },
    hate: { token: [-1, [(s) => "\"An arcade token.\" A slight cooling. \"Money with a picture on it is still money, " + JV(s) + ". I'd rather you didn't.\""], LEARN("jessica_dislike_7")] } },
  anni: { love: { flower: [4, ["\"Pressed properly. Flat, dry, no brown at the edges.\"", "She opens the book she is carrying and lays it between two pages, very straight.", "\"Thank you. Do not mention the book.\""]] },
    hate: { bottlecap: [-1, ["\"Litter.\" She holds it out at arm's length. \"Where did you find it? I will need the exact bin, so that I can report it.\""], LEARN("anni_dislike_3")] } },
  ashton: { love: { pin: [4, ["\"A lapel pin! A rabbit in a party hat! On a Beaumont-Lyle lapel!\"", "He pins it on at once and admires it in a window.", "\"My mother would be appalled. Thank you, Vance, truly.\""], LEARN("ashton_like_3")] },
    hate: { pebble: [-1, ["\"Is that a rock? From outdoors? With dirt still on it?\" A brave smile. \"How thoughtful. I'll put it somewhere very far from my shoes.\""], LEARN("ashton_dislike_5")] } },
  gideon: { love: { key: [3, ["He weighs it on his palm.", "\"Every key is a question somebody forgot to ask. I'll keep it until I know what the question was.\""], LEARN("gideon_x_keeps_keys")] },
    hate: { bottlecap: [-1, ["\"A bottle cap. Found on the ground, I assume.\" He does not take it. \"How thrifty. No, thank you.\""], LEARN("gideon_dislike_2")] } },
  magnus: { love: { token: [3, ["\"Coin-Op Cove has a cabinet nobody's topped since it opened. I've checked the board.\"", "\"This goes toward that. Thanks.\""], LEARN("magnus_x_arcade_board")] },
    hate: { die: [0, ["\"A die. Pure noise. You can't chart a die, Vance. That's the whole problem with it.\""]] } },
  freddie: { love: { shell: [4, ["\"Ooh, empty AND unbroken. That's the hard kind.\"", "\"It goes in the line on my windowsill, between the big whelk and the little one. Largest to smallest.\""], LEARN("freddie_x_shells")] },
    hate: { key: [0, ["\"A key? Keys sink. I've lost four off the pier already. You hang on to it.\""]] } },
  branden: { love: { pebble: [5, ["\"Is it LAVA? Is it ACTUAL LAVA?\"", "It is lava. He is beside himself.", "\"This is the best thing anybody ever gave me. I'm keeping it forever. Or till I find a bigger one.\""], LEARN("branden_like_1")] },
    hate: { ribbon: [0, ["\"A ribbon? Ew. No. Technically that's for girls' hair. Give it to Georgie. Maybe.\""]] } },
  // ── Staff und obere Jahrgänge ──
  hana: { love: { pencil: [4, ["\"A pencil. Good.\"", "\"I write rulings in pencil. A ruling can be corrected; ink only pretends otherwise. Thank you, Mr. Vance.\""], LEARN("hana_x_rulings_in_pencil")] },
    hate: { token: [0, ["\"That's kind. I don't really go to arcades anymore; someone always recognizes me. Give it to a first-year who'll use it.\""]] } },
  rox: { love: { compass: [3, ["\"Every rookie should know where north is before they know where the scoreboard is.\" A bark of a laugh.", "\"This goes on the gym wall. Thanks, Vance.\""], LEARN("rox_x_north_first")] },
    hate: { candle: [0, ["\"Open flame? In my gym? Not a chance, rookie. I'll take it home. Maybe.\""]] } },
  camille: { love: { flower: [4, ["\"Oh. That's lovely. Quiet, and it doesn't smell of anything at all.\"", "\"It's going on the ward desk. Thank you, Rowan. Have you eaten?\""], LEARN("camille_like_6")] },
    hate: { pebble: [-1, ["\"From the crater? You went down on the vents, in those shoes?\" She sighs. \"Thank you. Sit down a minute. Let me see your hands.\""], LEARN("camille_dislike_3")] } },
  blum: { love: { die: [5, ["\"A bone die! Look at those pips, worn half away. Somebody loved this die.\"", "\"Backgammon, my office, some afternoon. Bring a biscuit. You've earned a game.\""], LEARN("blum_like_3")] },
    hate: { token: [-1, ["\"Ah. Coin-op machines. They take the stakes and keep the odds a secret.\"", "\"Thank you, but I'll pass it on to someone who enjoys being cheated by a machine.\""], LEARN("blum_dislike_2")] } },
  odalys: { love: { shell: [3, ["\"Ay, a pretty one! Look at that pink.\"", "\"It goes on the windowsill with the others. Every Commons kid who ever brought me a shell is up there. Now you too.\""], LEARN("odalys_x_shell_sill")] },
    hate: { feather: [0, ["\"A feather? Not in my kitchen, sweetheart. Feathers go outside. Out, out.\""]] } },
  santangel: { love: { die: [3, ["\"A die.\" He does not look at it.", "\"Throw it. Don't look at it first. That is the only lesson I give first-years for free.\""], LEARN("santangel_x_dice")] },
    hate: { flower: [0, ["\"Pressed. Preserved. Kept safe between pages.\" A thin smile. \"No, thank you. I've seen what keeping things safe does to a player.\""]] } },
  ashdown: { love: { pencil: [4, ["\"A pencil. Good.\"", "\"Field notes go in pencil. It survives the rain, and it doesn't smear when your hand is shaking. Thank you.\""], LEARN("ashdown_like_1")] },
    hate: { pebble: [-1, ["\"Where did you take this from?\"", "\"Put it back where you found it. Exactly where. Nothing taken, nothing moved; that's the rule out there.\""], LEARN("ashdown_dislike_1")] } },
  helical: { love: { compass: [4, ["\"Oh, a nice old movement. The pivot's dry, that's all.\"", "\"A drop of oil and it will outlive us both. I'll see to it tonight. Thank you.\""], LEARN("helical_like_3")] },
    hate: { token: [0, ["\"Coin-operated.\" He sets it down. \"They wanted to put the cards in machines like that, once. Thank you, but I'd rather not have it on my bench.\""]] } },
  vivienne: { love: { ribbon: [4, ["\"Blue silk. Darling, you have taste.\"", "\"I'll tie my cue cards with it. Nobody will ever know which page I cut.\""], LEARN("vivienne_x_ties_cue_cards")] },
    hate: { pebble: [-1, ["\"A rock.\" A beautifully timed pause. \"Darling. You'll have to tell me the story behind it, and it had better be good.\""], LEARN("vivienne_dislike_1")] } },
  silas: { love: { feather: [4, ["\"Herring gull. Molting early. It's been a warm spring.\"", "He looks at you a moment longer than he needs to.", "\"You notice things. Good.\""], LEARN("silas_like_2")] },
    hate: { key: [-1, ["\"Where did you find that.\" It isn't a question.", "\"Up by Umbra House. Not my business, you'd think.\" He takes it. \"Leave that place alone.\""], LEARN("silas_dislike_6")] } },
  willas: { love: { compass: [4, ["\"Needle sticks, does it? Give it here.\"", "Two minutes and a pin later, it points true.", "\"There. Cheers, Vance. That's a proper little thing, that.\""], LEARN("willas_x_fixes_compass")] },
    hate: { ribbon: [-1, ["\"A ribbon. What am I, a prize pig at a fair?\" Ninety seconds later: \"Sorry. Ta. Give it to somebody in a cravat.\""], LEARN("willas_dislike_2")] } },
  bex: { love: { token: [4, ["\"Exclusive: our correspondent is handed a Coin-Op token by a first-year source, quote, just because.\"", "\"Thanks, Rowan. That's going in my headset case.\""], LEARN("bex_x_tokens")] },
    hate: { pebble: [0, ["\"A rock. What's the story? There's no story. Rowan, I can't stream a rock.\""]] } },
  wren: { love: { key: [4, ["\"Oh. This is a mystery.\"", "\"Hand-filed. No maker. Nothing on this island it should open. It's going in the drawer with the misprints.\""], LEARN("wren_like_3")] },
    hate: { token: [-1, ["\"The arcade. All that noise.\" She flinches a little at the thought. \"Thank you. I'm sorry. I'll put it far away from me.\""], LEARN("wren_dislike_6")] } },
  saoirse: { love: { seaglass: [5, ["\"You found this yourself? On the shore?\"", "She turns it once in the sun.", "\"Then it's worth something. Thanks, Rowan. Come out on the water some morning.\""], LEARN("saoirse_like_6")],
      shell: [3, ["\"A good one, empty and whole. It'll live in the boathouse with the others. They all came from somebody.\""]] },
    hate: { ribbon: [0, ["\"A ribbon? For what, my hair? Rowan, I'm on a boat half the day.\""]] } },
  priya: { love: { feather: [5, ["\"A primary. Long, straight vane, barely worn.\"", "\"That'll fletch. I'll cut three from it and the arrow will fly true. Thank you.\""], LEARN("priya_x_fletches")] },
    hate: { token: [-1, ["\"I didn't win this.\" She gives it back. \"I don't take what I haven't won. Thank you anyway.\""], LEARN("priya_dislike_6")] } },
  ophelia: { love: { compass: [4, ["\"Brass, dented, still works.\"", "\"Good. A tool that does its job. Thank you.\""], LEARN("ophelia_like_4")] },
    hate: { ribbon: [-1, ["\"A ribbon.\" Flat. \"No. Give it to Victoria, if it's blue. Tell her it's from you.\""], LEARN("ophelia_dislike_3")] } },
  zeynep: { love: { die: [4, ["\"A die. Bone. Old.\"", "\"The old men at the harbor cheat at tavla with dice like this. Openly. Now I can cheat back. Thank you.\""], LEARN("zeynep_like_4")] },
    hate: { pencil: [0, ["\"A pencil. Erasable.\" A pause, like a ruling. \"In a ledger, nothing is erasable. No, thank you, Rowan.\""]] } },
};
// Figuren ohne eigene Zeilen, die ein Stück trotzdem besonders mögen (Bibel gifts/likes): [Trinket, AFF]
const LOVE_ANY = { mika: ["pin", 5], gani: ["token", 5], pilar: ["star", 4], felix: ["seaglass", 4], selene: ["shell", 4], dom: ["die", 3],
  keoni: ["key", 3], tariq: ["pencil", 3], shirin: ["pencil", 3], josie: ["bottlecap", 3], cati: ["shell", 3], tavita: ["candle", 3] };
const LOVE_LINES = {   // je Figur; Zeilen in Anführungszeichen spricht sie, alle anderen sind Erzähltext
  mika: ["\"A rabbit in a party hat.\" Both eyes open, all the way, which nobody in the shop has seen for a while.", "It goes on at the front, where people will have to look at it before they look at the prices.", "\"Thank you, sweetheart. Now I've got to be nice to you till Friday.\""],
  gani: ["\"Good for one play.\" A little yelp, quickly swallowed. \"Okay. There's a cabinet in there with a jingle I am not going to sing. I'm going to go and stand in front of it. Thank you.\""],
  pilar: ["\"For the clipboard!\" She has already peeled it. Then the sparkle goes off, and what's left is quieter. \"I hand these out all day. Nobody's ever given me one. Thank you, Rowan.\""],
  felix: ["\"What color would you say?\" You say green. He shakes his head slowly and holds it over one eye.", "\"It's the color of a room just after somebody's left it. Thank you, Rowan. I've been needing that one.\""],
  selene: ["She doesn't look at it. She holds it to her ear with her eyes closed, for a good deal longer than people do.", "\"It's warm. You've been carrying it in your hand.\" The low laugh. \"Thank you. For the shell, too.\""],
  dom: ["\"Worn pips. It will not be fair.\" He rolls it six times into his palm and writes down all six. \"I will need a thousand throws to say by how much.\"", "He adjusts his glasses, and for a moment he says nothing at all.", "\"Thank you.\""],
  keoni: ["\"Ho, look at that. Somebody cut this by hand, ya? See the file marks?\" His thumb goes along the teeth.", "\"No lock for it. No problem, brah. Can build the lock.\""],
  tariq: ["\"Do you know that this is the only thing I let people bring into the archive?\" He turns it until he finds the tooth marks. \"And somebody chewed it. I'll never find out who. That's going to bother me for weeks. Thank you.\""],
  shirin: ["\"Is this a pencil? Did somebody sharpen it with a knife? Is it mine now?\" It's already behind her ear, so that's one answered.", "\"Thank you, azizam. I lose four a week. This one I'm going to guard.\""],
  josie: ["\"Where'd you dig that up?\" She runs a thumb around the crimp.", "\"I must have opened ten thousand of these. Then they quit making them, and nobody asked me.\" It goes in her shirt pocket. \"Thanks, kid.\""],
  cati: ["\"Is that for me, and is there postage due?\" She laughs, and then she forgets to finish laughing. She's turning it round and round.", "\"We had these on the doorstep at home. I'd forgotten they were pink inside. Thanks, Rowan.\""],
  tavita: ["\"No open flames in the residences, bro.\" He says it the way he says everything. Then he takes it, very carefully, between two enormous fingers.", "\"So I won't light it. We had one in the window on Sundays, at home. It looked like this in the morning. Thank you.\""],
};
const NEUTRAL = {
  shell: "\"A shell. That's sweet of you. It'll live on my windowsill.\"",
  seaglass: "\"Sea glass! I'll keep it. Everybody should have one piece.\"",
  bottlecap: "\"A bottle cap. You know, I think I'll keep it. Somewhere.\"",
  pencil: "\"A pencil. Well, a pencil's always useful. Thanks.\"",
  flower: "\"Oh, it's pressed. That's nice. I'll put it in a book.\"",
  compass: "\"A compass. In case I get lost? Fair. Thank you.\"",
  pin: "\"A rabbit in a party hat. Thank you. It's very festive.\"",
  feather: "\"A feather. Thanks, Rowan. That's a nice one.\"",
  key: "\"A key to what? You don't know either. I'll hang on to it.\"",
  token: "\"An arcade token. One free game, then. Thanks.\"",
  ribbon: "\"Blue ribbon. That's kind. I'll find a use for it.\"",
  die: "\"An old die. Thank you. I'll roll it for luck.\"",
  star: "\"A glow star! I'll stick it over my bed.\"",
  pebble: "\"Lava rock? It weighs nothing. Huh. Thank you.\"",
  candle: "\"A candle stub. For the next power cut. Thanks.\"",
};
// Eigene Zeilen für Figuren mit festen Stimmregeln (Mundart, keine Kurzformen, wortkarg): zu jedem Stück eine der vier, NEUTRAL_ONLY zuerst
const NEUTRAL_OWN = {
  tobias: ["\"Cheers.\" He weighs it in his palm. \"Two coins, that. Ain't selling it, though.\"", "\"What's this for?\" He waits for the catch. There isn't one. \"Right. Cheers. You never had to.\"", "\"Ain't nobody going to pay for that.\" It goes in his hoodie pocket all the same, and stays there.", "\"You was carrying that about for me?\" He looks at it longer than he needs to. \"Cheers.\""],
  maisie: ["\"Ooh, ta, love! What's it do?\" She turns it over twice, looking. \"Never mind. I'll have it doing something by Friday.\"", "\"Give it here, love.\" She taps it and listens. \"Nowt loose. Sound, that.\"", "\"For me? You daft thing.\" It goes in the front of her overalls, between the screwdriver and the fuse wire. \"Ta.\"", "\"That's going on the shelf over me bench, love. Everything on that shelf's waiting for a job.\""],
  noor: ["\"Thank you. I can think of no use for it whatsoever.\" She looks at it again. \"I find that I do not mind.\"", "\"I accept it.\" A small nod. \"That is the whole of the formality, I believe.\"", "\"You carried this about in order to give it away. I shall remember that longer than the object.\"", "\"It will go on the windowsill, where I can see it from the desk.\" A pause. \"My roommate will ask. I shall tell her.\""],
  victoria: ["\"Thank you.\" She looks at it from above, and then from the side. \"It is best from the side.\"", "\"I did not know that I wanted one.\" She considers it. \"I do not think that I did, before. Thank you.\"", "\"It is smaller than I would have painted it. That is not a complaint. Thank you, Rowan.\"", "\"I shall put it by the window. Things look different there after four.\""],
  anni: ["\"Thank you. I will write down where it came from.\" A pause. \"Only for myself.\"", "\"That is kind. There is no rule about it at all.\" She sounds faintly surprised.", "\"I have a drawer for things without a category. It is the only one I enjoy opening. Thank you.\"", "\"You did not have to do that, Mr. Vance.\" She straightens it on her palm. \"I am glad that you did.\""],
  eberhart: ["\"I thank you.\" He turns it over once. \"One does not often receive a thing without a reason.\"", "\"It will go on the shelf. There is one shelf. It has space.\"", "\"Good.\" He puts it in his breast pocket and buttons the pocket. \"Now I must stand straight, or it will break.\"", "\"You found this and thought of me.\" He examines the idea. \"That is courteous.\""],
  viktor: ["\"Mm.\" He turns it to the light. \"Where'd you find it?\" You tell him. He nods, as if that were the present.", "\"Doesn't weigh much.\" From him, that is praise. It goes in the side pocket of the bag.", "\"Thanks.\" A pause. \"I'll find it in my bag in a month and remember the day.\"", "\"Somebody lost that.\" He closes his hand on it. \"Now it isn't lost.\""],
  leona: ["\"Thank you.\" Mild. \"People don't usually hand me things without a question attached.\"", "\"You found it, so somebody lost it. I'll keep an eye open for who.\"", "\"That's kind.\" She agrees with it, and it's gone into a pocket before you've seen her hand move.", "\"Rule eight. Every clue has to be shown to the reader.\" She holds it up and looks at it. \"It's only a present. How unusual.\""],
  dmitri: ["\"For me.\" He holds it inside his sleeve for a moment, as if it might be cold. \"Thank you.\"", "\"I will look at it around three. That is when I look at things properly.\"", "\"It does not do anything. Excellent. Neither do I, before dark.\"", "\"You kept it for me. Then I will also keep it for me.\""],
  santangel: ["\"What am I supposed to do with this, Vance?\" You don't know. \"Good. At least you don't pretend to.\" He keeps it.", "\"Sentiment.\" He pockets it. \"I said nothing against it.\"", "\"You gave something up without being attacked first. At the table I would call that a weakness.\" A pause. \"This is not the table.\"", "\"Adequate.\" It is the highest mark he gives, and he does not hand the thing back."],
};
const NEUTRAL_ONLY = {
  noor: { pencil: "\"A pencil is never wasted on me. Thank you, Rowan.\"" },
  eberhart: { pin: "\"A rabbit.\" A long look. \"In a hat. I will not wear it. I will not throw it away, either.\"", compass: "\"North.\" He checks it against something in his head. \"Correct. I will use this in the mornings.\"" },
  dmitri: { candle: "\"This I can use. A lamp wakes people. A candle does not.\"" },
  santangel: { pencil: "\"Someone has been thinking with his teeth.\" He puts it with his own. \"I have marked worse papers with worse pencils.\"" },
  tobias: { die: "\"Bone. Some bloke's lucky one.\" He rolls it on his palm. \"Never was, by the look of it. Cheers.\"" },
  maisie: { compass: "\"Needle's sticking, that's all, poor love. I'll have the back off it by teatime.\"" },
  anni: { key: "\"This belongs to a lock.\" She is already thinking about it. \"I shall ask at the porter's lodge. Thank you.\"" },
  viktor: { feather: "\"Gull.\" A pause. \"Wind was west when it lost that.\" He keeps it." },
};
const neutral = (id, t) => (NEUTRAL_ONLY[id] || {})[t] || (NEUTRAL_OWN[id] ? NEUTRAL_OWN[id][TIDS.indexOf(t) % NEUTRAL_OWN[id].length] : NEUTRAL[t]);
const NO_GIFT = new Set(["rowan", "marrow", "lilia"]);
// Abgelehnte Stücke, die Rowan laut Text behält (sie geben es zurück oder nehmen es gar nicht erst): kein Abzug, zählt nicht als verschenkt
const BACK = new Set(["hedda:die", "trixie:pin", "rana:pin", "leona:token", "tobias:ribbon", "dmitri:token", "baylee:token", "eberhart:die", "sunny:candle",
  "victoria:die", "georgie:token", "jessica:token", "gideon:bottlecap", "freddie:key", "branden:ribbon", "hana:token", "santangel:flower", "ashdown:pebble",
  "helical:token", "willas:ribbon", "priya:token", "ophelia:ribbon", "zeynep:pencil"]);
const canGive = (s, id) => !!s && !NO_GIFT.has(id) && hasAny(s) && (s.vars || {})["gift_day_" + id] !== s.day && !(s.flags || {})["follow_" + id];
const lines = (id, arr) => arr.map(l => typeof l === "function" ? { say: id, text: l } : l.charAt(0) === "\"" ? { say: id, text: ADDRFIX(id, l) } : { text: l });
function reaction(id, t) {
  const T = TRINKETS[t], g = GIFTS[id] || {}, love = (g.love || {})[t], hate = (g.hate || {})[t], any = LOVE_ANY[id] && LOVE_ANY[id][0] === t ? LOVE_ANY[id] : null;
  const kind = love || any ? "love" : hate ? "hate" : "ok";
  const back = kind === "hate" && BACK.has(id + ":" + t);
  const steps = [
    { text: "You dig the " + T.name.toLowerCase() + " out of your pocket and hold it out." },
    { run: (s) => { const k = T.name; if (!back) { s.items[k] = Math.max(0, (s.items[k] || 0) - 1); if (!s.items[k]) delete s.items[k]; }
      s.vars["gift_day_" + id] = s.day; if (!back) s.vars.gifts_given = (s.vars.gifts_given || 0) + 1; s.flags["gift_" + id + "_" + t] = true;
      (s.giftLog = s.giftLog || []).push([t, id, s.day, kind]); if (s.giftLog.length > 60) s.giftLog.shift(); } },
  ];
  if (love) { steps.push(...lines(id, love[1]), AFF(id, love[0], "Loved the " + T.name.toLowerCase() + " you gave"), NOTE(id, "Lit up at the " + T.name.toLowerCase() + " you gave.")); if (love[2]) steps.push(love[2]); }
  else if (any) steps.push(...lines(id, LOVE_LINES[id]), AFF(id, any[1], "Loved the " + T.name.toLowerCase() + " you gave"), NOTE(id, "Lit up at the " + T.name.toLowerCase() + " you gave."));
  else if (hate) { steps.push(...lines(id, hate[1])); if (back) steps.push({ text: "The " + T.name.toLowerCase() + " goes back in your pocket." }); if (hate[0]) steps.push(AFF(id, hate[0], "Did not care for the " + T.name.toLowerCase())); steps.push(NOTE(id, "Was not taken with the " + T.name.toLowerCase() + " you gave.")); if (hate[2]) steps.push(hate[2]); }
  else steps.push({ say: id, text: ADDRFIX(id, neutral(id, t)) }, AFF(id, 1, "A little present"));
  return steps;
}
// give_<id>: wird von 99-talk-route.js für jede Figur mit Gesprächsstufen angelegt (Option „Give something.“ in talkw_*)
function giveScene(id) {
  if (NO_GIFT.has(id) || !(STORY.world.cast || {})[id]) return null;
  const name = "give_" + id; if (STORY.scenes[name]) return name;
  scene(name, { steps: [
    { prompt: "What do you give?", choice: TIDS.map(t => ({ text: "The " + TRINKETS[t].name.toLowerCase() + ".", when: (s) => has(s, t), steps: reaction(id, t) }))
      .concat([{ text: "Never mind.", steps: [{ text: "You leave it in your pocket for now." }] }]) }
  ] });
  return name;
}

STORY.finds = { TRINKETS, PX_COL, TIDS, AREAS, FINDS: F, GIFTS, LOVE_ANY, has, hasAny, canGive, giveScene,
  visible: (s, f) => !!s && !(s.flags || {})["find_" + f.id] && !!f.when(s) };

// Stellen auf der Karte
if (typeof window !== "undefined") {
  window.ppSpotProviders = window.ppSpotProviders || [];
  window.ppSpotProviders.push(() => {
    const st = (typeof S !== "undefined") ? S : null; if (!st) return [];
    return F.filter(f => STORY.finds.visible(st, f)).map(f => ({ id: "find:" + f.id, label: LABEL[f.kind], map: f.map, tx: f.x, ty: f.y, hidden: true, action: { id: "find_" + f.id, scene: "find_" + f.id } }));
  });
}
// Fenster „Pockets“ (src/trinkets-ui.js): Solange _tail.html es nicht selbst einbindet, lädt diese Datei es nach dem Aufbau der Seite nach
// (nach allen Oberflächen-Skripten; ein später eingefügtes <script src="trinkets-ui.js"> in _tail.html macht dies wirkungslos).
if (typeof document !== "undefined" && typeof window !== "undefined" && document.addEventListener) {
  const boot = () => { if (window.PPPockets || document.querySelector("script[data-pp-pockets]")) return; const sc = document.createElement("script"); sc.src = "trinkets-ui.js"; sc.setAttribute("data-pp-pockets", "1"); document.body.appendChild(sc); };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else setTimeout(boot, 0);
}

})(defineWorld,defineScene);</script>
