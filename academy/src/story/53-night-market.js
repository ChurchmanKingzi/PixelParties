<script>/* 53-night-market.js */
// NIGHT MARKET IN PORT MULLIGAN, Tag 6 (Samstag), und die Karren des ersten Stadtsamstags (Bibel: calendar.EVENTS night_market_first,
// first_town_trip; plot.TIMELINE t_town). Ort: night_market auf der Hafenkarte (harbour, alter Zollhof um 33/14; 00-world.js, world.json).
// Port Mulligan liegt östlich des Haupttors (Karte gate → harbour, zu Fuß eine halbe Stunde); Main Street nördlich des Hafens.
// GELD: Die Bibel rechnet in „cr“ (= SC); im Spiel sind das Smug Coins (s.coins). Madame Oru nimmt 5 (Bibel gm: 5 SC; ihre
//   Lesung ORU_READ in 93-talk-g7.js kostet 5 Smug Coins). Kleine Käufe 1–5, Wetten um 10 (Maßstab des Autors).
// KARREN (Bibel): hin ab Haupttor stündlich 09:00–12:00, dazu der Marktkarren um 18:00 (Sunny nimmt „den Sechs-Uhr-Wagen“);
//   zurück ab Main Street zur halben Stunde, der letzte um 21:30; das Tor schließt um 22:00. Stellen (ppSpotProviders):
//   „Shuttle cart to Port Mulligan“ am Tor (gate 38/12), „Cart back to the Academy“ in der Main Street (town_north 37/24).
//   Zu Fuß geht es auch (Kartenrand); dann zählt nur die Uhr.
// BEATS (Ereignisse am Ort night_market bzw. in der Stadt):
//   nm_lanterns  ab 18:00: Laternen, Spieße (Livvies Stand), Drucke in fremden Schriften (KEINE echten Sprachnamen), Mika.
//   nm_band      ab 19:15: Blaskapelle (vier Spieler, drei Melodien), Ringwerfen: Inya gewinnt den Plüschhasen, Tomi macht Buch.
//   nm_far_end   ab 20:00: Madame Oru am hinteren Ende. Ed kommt strahlend heraus, Marit still, Cas traut sich nicht. Setzt Rowan
//                sich, spielt talk_oru_town (93-talk-g7.js: drei Karten, „room of three … keep the bed and lose the sleeper“,
//                keine Erklärung, keine Wiederholung); danach klingt es wie Jahrmarktsgerede (Tomi: „that's a floor plan“).
//   nm_last_cart 21:10–21:30 in der Stadt: der letzte Karren ab Main Street. Mitfahren (nm_cart_home) oder bleiben.
//   nm_missed    ab 21:31 in der Stadt, ohne Karren: Fußweg über die Hafenstraße, Tor zu, Tavita mit der Laterne am
//                Pförtchen: keine Ausgangssperre (Spielgestalter 6.12.2026), seine eine freie Warnung gilt dem Heimweg allein im Dunkeln (tavita_habit „First one’s free“); keine Suppe mehr.
//                Mit Island Pass alternativ der Nachtkarren (Finnian Roe, 96-travel.js; 10 SC): ohne Fußweg keine Warnung.
//   nm_soup      nach dem Karren, 21:45–22:30 in Mamas Küche: „If you are on it, there is soup“ (talk_odalys_town).
// Figuren: die Gesprächsdateien setzen den Markt (18:00–21:30). Hier nur: Teobalt mit dem Buch am Tor (21:40–22:00, nach dem
//   Karren; wer zu Fuß vor zehn ankommt, bekommt „You came back on foot“) und Tavita am Tor (nach nm_missed; Ankunft frühestens
//   22:04, darum hat Tavita dann Teobalts Buch und hakt Rowan selbst ab).
// Flags: nm_lanterns_done, nm_band_done, nm_far_done, nm_cart_home, nm_cart_left (verpasst), nm_missed_done, nm_soup_done,
//   nm_skewer, nm_printing, nm_bet_inya, nm_rings, nm_sat_oru (zu Oru gegangen), nm_shore_path, nm_gate_warned (Tavitas freie Warnung).
(function(world, scene){
const W = STORY.world, L = W.locations;
const HM = (h, m) => h * 60 + (m || 0);
const D6 = (s) => s.day === 6;
const F = (k) => (s) => !!(s.flags || {})[k], NF = (k) => (s) => !(s.flags || {})[k];
const MT = (id) => (s) => !!(s.flags || {})["met_" + id];
const CAP1 = (x) => x.charAt(0).toUpperCase() + x.slice(1);
const AND = (...f) => (s) => f.every(g => g(s));
const ME = (text) => ({ say: "rowan", text });
const NOT = (f) => (s) => !f(s);
const ROUTE = (id) => (s) => !!(STORY.romance && STORY.romance.route(s) === id);   // Partnerin seit dem Mixer (42b-romance-route.js)
const TOWN = ["night_market", "main_street", "harbor", "bar", "arcade", "cafe", "card_shop", "fish_market", "pawn_shop", "boutique", "inn"];
const IN_TOWN = (s) => TOWN.indexOf(s.location) >= 0;
const AL = { livvie: "Girl in a big apron", mika: "Young woman with teal hair", tomi: "Boy with a ledger", inya: "Small girl with a rabbit", marit: "Girl with a lantern", fiona: "Girl in black lace",
  cas: "Boy with a microphone", ed: "Boy in a battered hat", pippa: "Girl lying on the cobbles", trixie: "Girl looking up", nathan: "Nathan", teobalt: "Boy with a clipboard",
  tavita: "Huge boy with a lantern badge", odalys: "Woman with a wooden spoon", sammy: "Boy in a long black coat" };
// Fahrpreis des Inselkarrens (96-travel.js; mit Jahreskarte nichts)
const NIGHTFARE = (s) => { try { return STORY.travel.fare(s); } catch (e) { return 10; } };
const SAY = (id, text, o) => Object.assign({ say: id, alias: AL[id], text }, o || {});
const clk = (m) => { const h = Math.floor(m / 60) % 24, mm = m % 60, H = h % 12 || 12; return H + (mm ? ":" + (mm < 10 ? "0" : "") + mm : " o'clock"); };

STORY.factText = STORY.factText || {};
STORY.factText.rowan_x_missed_cart = (s) => (s.flags || {}).nm_shore_path
  ? "He missed the last cart back from Port Mulligan on the first town Saturday and came home along the shore path in the dark; Tavita let him in at the small door after ten and spent his one free warning on the walk home alone in the dark."
  : null;

// ══ Hinfahrt: der Karren am Haupttor ══
scene("nm_cart_out", {
  steps: [
    { when: (s) => s.minutes % 60 > 0, text: (s) => "The next cart goes at " + clk(Math.ceil(s.minutes / 60) * 60) + ". You wait by the gate with the others, watching the harbor road for dust." },
    { run: (s) => { if (s.minutes % 60 > 0) s.minutes = Math.ceil(s.minutes / 60) * 60; } },
    { when: (s) => s.minutes < HM(12, 1), text: "The cart is a flatbed with two benches and a canvas roof, pulled by a tractor that has seen things. A porter with a bad knee holds the sign-out book; beside him, holding it with him, is Teobalt." },
    { when: (s) => s.minutes < HM(12, 1), say: "teobalt", alias: AL.teobalt, text: "\"Hand, please.\" He writes on the back of it before you can ask why: LAST CART 9:30. \"Main Street, half past nine. After that it's half an hour on foot. Eleven hands so far. You're the twelfth.\"" },
    { when: (s) => s.minutes < HM(12, 1), ...LEARN("teobalt_x_sign_out_book") },
    { when: (s) => s.minutes >= HM(12, 1), text: "The six o'clock cart is the market cart: two benches, a canvas roof, a tractor that has seen things, and the porter with the sign-out book, who reads the times aloud to everybody. LAST CART NINE-THIRTY." },
    { flag: "nm_town_day6" },
    { text: "The road drops away from the gate in long bends, the town roofs coming up to meet you, pastel and crooked, and the harbor beyond them like a dropped plate." },
    { time: 20 },
    { goto: "main_street", travel: 0 }
  ]
});

// ══ Rückfahrt zur halben Stunde (die frühen Karren; der letzte ist nm_last_cart) ══
scene("nm_cart_back", {
  steps: [
    { when: (s) => s.minutes > HM(20, 30), jump: "last" },   // der nächste wäre der letzte (21:30)
    { when: (s) => s.minutes % 60 !== 30, text: (s) => { const t = s.minutes % 60 < 30 ? Math.floor(s.minutes / 60) * 60 + 30 : Math.floor(s.minutes / 60) * 60 + 90; return "The next cart back goes at " + clk(t) + ". You sit on the church steps until it comes, rattling, down Main Street."; } },
    { run: (s) => { const m = s.minutes % 60; if (m < 30) s.minutes = s.minutes - m + 30; else if (m > 30) s.minutes = s.minutes - m + 90; } },
    { text: "Up the hill, the town shrinking behind you into a scatter of roofs and gulls." },
    { time: 20 },
    { goto: "main_gate", travel: 0 },
    { text: "The porter at the gate ticks your name without looking up." },
    { end: true },
    { label: "last" },
    { scene: "nm_last_cart" }
  ]
});

// ══ Beat 1: Laternen (ab 18:00) ══
scene("nm_lanterns", {
  background: "night_market",
  steps: [
    { flag: "nm_lanterns_done" }, { flag: "nm_town_day6" },
    { when: (s) => s.minutes < HM(18, 30), text: "Six o'clock on the old customs yard, and the lanterns are going up. A woman with a long hooked pole walks the strings one by one, and wherever she has been, the yard goes from gray to gold." },
    { when: (s) => s.minutes >= HM(18, 30), text: "The lanterns on the old customs yard have been up since six: two hundred of them on strings between the old bonded sheds, no two the same yellow, and under them the whole of Port Mulligan seems to have come out to eat." },
    { text: "Awnings, smoke from a dozen grills, skewers, shaved ice, counterfeit sleeves, lucky dice, things that might be antiques. Somewhere at the far end, a brass band is arguing with itself about which tune to start with." },
    { text: "One whole stall is cards in other people's alphabets: a script all hooks and little roofs, one that looks like knitting, one that runs in columns down the card like rain. Same art, same numbers, and not a word you can read." },
    { when: MT("mika"), text: "Mika is going through the box at the end with a skewer in one hand, as if she were reading a menu." },
    { when: NF("met_mika"), text: "A young woman with short teal hair and an apron full of enamel pins is going through the box at the end with a skewer in one hand, as if she were reading a menu." },
    SAY("mika", "\"Same cards as the shop. Worse prices, better smells.\" A sleepy look at you, then at the box. \"The language doesn't play. The card plays.\""),
    LEARN("mika_2"),
    { text: "Across the way, at a skewer stall in an apron two sizes too big, Livvie is working the grill with the face of someone counting every one." },
    WITNESS(["rowan"], "livvie_x_market_shift"),
    { choice: [
      { text: "Buy a skewer from Livvie. (2 Smug Coins)", when: (s) => (s.coins || 0) >= 2, steps: [
        { coins: -2, text: "Two Smug Coins. She hands you the skewer, then, after a very small pause, a better one off the back of the grill, and takes the first one back." },
        SAY("livvie", "\"There. Now I've sold one.\" Flat. \"The burnt ones are mine. That's the deal.\""),
        { flag: "nm_skewer" }, AFF("livvie", 1, "Bought a skewer at my stall")] },
      { text: "Buy a Fire Bomb printed in the knitting script. (6 Smug Coins)", when: (s) => (s.coins || 0) >= 6, steps: [
        { coins: -6, text: "The old man at the stall takes six Smug Coins, holds the card up to a lantern to show you the foil stamp is real, and slides it into a paper sleeve." },
        { card: "Fire Bomb", rarity: "uncommon" },
        SAY("tomi", "\"Good buy.\" [[tomi|A boy with a ledger]] has appeared at your elbow the way prices do. \"Same card. Nobody at a table can read it, so nobody at a table can argue with it.\""),
        { flag: "nm_printing" }, NOTE("tomi", "Says a foreign printing plays the same as any other, and that nobody at a table can argue with a card they can't read."),
        AFF("tomi", 1, "Bought sensibly")] },
      { text: "Ask Mika what's worth buying here.", steps: [ME("\"What's worth buying here?\""),
        SAY("mika", "\"The skewers.\" She yawns. \"The cards in the box with the blue cloth are real. The ones under the red cloth are also real, but somebody's uncle has drawn on them.\""),
        AFF("mika", 1, "Asked before buying")] },
      { text: "Just walk the stalls.", steps: [
        { text: "You walk the length of the yard and back. A fried dough shaped like the island; a man selling dice he swears are lucky; a cat asleep on a stack of somebody's grandmother's playing cards. Nothing you need, and all of it interesting." }] }
    ] },
    { time: 15 }
  ]
});

// ══ Beat 2: Blaskapelle und Ringwerfen (ab 19:15) ══
scene("nm_band", {
  background: "night_market",
  steps: [
    { flag: "nm_band_done" },
    { text: "The brass band has settled the argument: four players, three tunes, and they intend to get through all three as often as possible. Under the lanterns Pippa is lying flat on her back on the cobbles with the camera pointed straight up, and people step politely over her." },
    { text: "At the ring-toss stall a small crowd has gathered round [[inya|a small girl with mint-green hair]] who is throwing wooden rings at a field of bottles with the expression of someone settling a debt. [[tomi|The boy with the ledger]] is taking bets on her." },
    SAY("tomi", "\"Inya at evens to take the rabbit. The rabbit is the big prize. Nobody's had the rabbit tonight.\""),
    { choice: [
      { text: "Put ten Smug Coins on Inya.", when: (s) => (s.coins || 0) >= 10, steps: [
        { coins: -10, text: "You give Tomi ten Smug Coins. He writes your name very small." },
        { text: "Three rings. The first rattles off. The second goes down over a bottle neck as if it had been told to. The third follows it like a sheep." },
        { coins: 20, text: "Tomi pays out twenty Smug Coins, sighing as if it were his own money, which it partly is." },
        SAY("inya", "\"Rabbit.\" She is holding a plush rabbit nearly as big as her head under one arm like a prisoner. \"I'm not keeping it.\""),
        { text: "She is plainly keeping it." },
        WITNESS(["rowan", "tomi"], "inya_x_plush_rabbit"),
        { flag: "nm_bet_inya" }, AFF("inya", 1, "Backed me at the ring toss")] },
      { text: "Have a go yourself. (3 Smug Coins for three rings)", when: (s) => (s.coins || 0) >= 3, steps: [
        { coins: -3, text: "Three Smug Coins, three rings. The first goes into the dark. The second hits a bottle and leaves. The third lands on the stallholder's foot." },
        SAY("inya", "\"You're throwing with your shoulder. It's the wrist.\" She takes three rings, does not pay for them, and wins the rabbit with the last of them, as if to illustrate a point."),
        SAY("tomi", "\"And the book pays out on Bell.\" Not to you. You had nothing on it."),
        WITNESS(["rowan", "tomi"], "inya_x_plush_rabbit"),
        { flag: "nm_rings" }, AFF("inya", 1, "Took my advice on the rings")] },
      { text: "Lie down on the cobbles next to Pippa.", steps: [
        { text: "You lie down beside her. From underneath, the lanterns are a ceiling of paper moons, swaying a little, and the band sounds further away." },
        { when: NOT(ROUTE("pippa")), ...SAY("pippa", "\"Oh!\" She doesn't lower the camera. \"Hello. Don't move. You're in the corner of this one.\"") },
        { when: ROUTE("pippa"), ...SAY("pippa", "\"I knew that was you. You lie down very carefully.\" She doesn't lower the camera, but she comes across the cobbles sideways until her shoulder is against yours. \"Don't move. You're in the corner of this one. I want you in the corner of this one.\"") },
        PHOTO("nm_pippa_cobbles", "The Night Market's lanterns from below, with the edge of Rowan's shoulder in one corner", { who: ["rowan"] }),
        AFF("pippa", 1, "Lay down on the cobbles with me")] },
      { text: "Watch.", steps: [
        { text: "Inya wins the rabbit with her last ring, and refuses to look pleased about it. Tomi pays out with a sigh, as if it were his own money, which it partly is." },
        WITNESS(["rowan", "tomi"], "inya_x_plush_rabbit")] }
    ] },
    // Partnerin (STORY.romance), am Abend nach dem Mixer
    { when: ROUTE("inya"), text: "When the crowd has thinned, Inya comes straight across the yard with a plush rabbit nearly as big as her head and pushes it into your arms, ears first." },
    { when: ROUTE("inya"), ...SAY("inya", "\"Hold him. I need both hands. I'm winning Livvie a teapot.\" She looks at the two of you, the rabbit and you, for slightly too long. \"That's not a present. That's custody. I want him back at the cart.\"") },
    { when: ROUTE("inya"), ...LEARN("inya_x_plush_rabbit") },
    { when: ROUTE("fiona"), show: "fiona" },
    { when: ROUTE("fiona"), text: "Under two hundred lanterns there is one black parasol. It comes through the crowd at a walk, and the crowd makes room for it, and it stops when you are in its shade." },
    { when: ROUTE("fiona"), ...SAY("fiona", "\"Rowan Vance. Hold this.\" A paper bag, with a candle in it. \"The man guaranteed it for nine hours. I told him that nothing is. We parted on excellent terms.\"") },
    { when: ROUTE("fiona"), choice: [
      { text: "Offer her your arm.", steps: [
        { text: "You offer her your arm. She inspects the angle of it, finds it correct, and takes it. You do one entire round of the yard like that, at the pace of a very small procession, and nobody dares to sell you anything." },
        AFF("fiona", 1, "Offered his arm, correctly") ] },
      { text: "\"Too many lanterns for you?\"", steps: [
        ME("\"Too many lanterns for you?\""),
        SAY("fiona", "\"Considerably.\" The parasol tips back a little, and all that yellow light comes in under it. \"I find they improve you. I shall bear it for one round of the yard.\"") ] }
    ] },
    { when: ROUTE("fiona"), text: "At the skewer stall a voice shouts \"FI! Cart's filling up, love!\" Fiona closes her eyes for a moment. Then she takes back the candle, and presses your fingers once through the paper before she goes." },
    { when: ROUTE("fiona"), exit: "fiona" },
    { time: 20 }
  ]
});

// ══ Beat 3: Das hintere Ende, Madame Oru (ab 20:00) ══
scene("nm_far_end", {
  background: "night_market",
  steps: [
    { flag: "nm_far_done" },
    { text: "The lanterns thin out toward the far end of the yard. Past the last grill there is a violet awning stitched with small stars, and a short queue of people who have gone quiet without meaning to." },
    { text: "[[ed|A boy in a cowboy hat]] comes out first, beaming, and tells everybody within twenty feet." },
    SAY("ed", "\"'You'll go further than you should!' That's what she said! Best fortune EVER!\""),
    WITNESS(["rowan", "marit", "cas", "tomi"], "ed_x_fortune"),
    { text: "Then [[marit|a girl with a lantern]] comes out, and for nearly ten seconds says nothing at all. Then she buys a second lantern from the next stall, holds it up, and is Marit again." },
    SAY("marit", "\"*Tragically* vague.\" Delighted. \"She was magnificent. I want her at my funeral.\""),
    { when: ROUTE("marit"), text: "She looks round, finds you in the crowd, and hangs the second lantern over your fingers by its wire." },
    { when: ROUTE("marit"), ...SAY("marit", "\"The lead has to carry a *light!* It's in every play ever written!\" Then she stops, and it's only her. \"I'd bought it before I'd thought about it. I just wanted there to be two.\"") },
    WITNESS(["rowan", "ed", "cas", "tomi"], "marit_x_deck_reading"),
    SAY("cas", "\"I'm not going in.\" [[cas|The boy with the microphone]], very quietly, off air. \"What if she says something I can't describe?\""),
    WITNESS(["rowan", "marit"], "cas_x_afraid_of_reading"),
    { choice: [
      { text: "Sit down at Madame Oru's table.", steps: [
        { flag: "nm_sat_oru" },
        { scene: "talk_oru_town" },
        { when: F("oru_read_d6"), text: "You come out under the lanterns with three cards in your hand that feel exactly as they did before. The band is on its first tune again." },
        { when: F("oru_read_d6"), say: "tomi", alias: AL.tomi, text: "\"A room of three?\" Tomi, who has heard, because Tomi hears everything. \"Wildcard, everybody on the row sleeps in a room of three. That's not a prophecy. That's a floor plan.\"" },
        { when: F("oru_read_d6"), say: "marit", alias: AL.marit, text: "\"Don't LISTEN to him. It's *ominous!*\" Then, ordinary: \"It's a bit ominous. Everything's a bit ominous after dark.\"" },
        { when: F("oru_read_d6"), text: "Somebody laughs, and you laugh too. It is carnival talk, the kind you hear at every stall tonight. You put it in your pocket with the cards and forget, more or less, where you put it." },
        { when: F("oru_read_d6"), ...TELL("tomi", "rowan_x_bungalow7") }] },
      { text: "Not tonight.", steps: [
        { text: "You leave the queue to the people who want it. Behind you the violet awning stirs, and nobody comes out for a while." }] }
    ] },
    { time: 10 }
  ]
});

// ══ Beat 4: Der letzte Karren (21:10–21:30, Main Street) ══
scene("nm_last_cart", {
  background: "main_street",
  steps: [
    { when: F("nm_cart_home"), end: true },
    { when: (s) => s.location !== "main_street", goto: "main_street", travel: 4 },
    { text: "Up the hill the church clock is working itself up to the half hour. All over the market people look at the backs of their hands." },
    { text: "At the bottom of Main Street the last cart is waiting under a lamp: two benches, a canvas roof, the tractor ticking. The porter stands at the tailboard with a copy of the sign-out page, reading names aloud in the voice of a man who has done this every Saturday for thirty years." },
    { choice: [
      { text: "Get on the last cart.", steps: [
        { run: (s) => { if (s.minutes < HM(21, 30)) s.minutes = HM(21, 30); } },
        { text: "Nearly half past nine. Nathan is asleep against Ed's shoulder with a paper bag of fried dough in his lap. Trixie sits with her head tipped right back, watching the moths go round the cart lamp. Inya has the rabbit on her knee and is not discussing it." },
        { text: "At twenty-nine minutes past, Livvie comes round the corner at a run, apron rolled under her arm, and swings up onto the tailboard as the tractor moves." },
        SAY("livvie", "\"Thirty minutes. Four streets.\" Breathless, and quite pleased. \"I said I'd timed it.\""),
        SAY("tomi", "\"Forty-one out, forty-one back.\" Tomi, counting heads against his ledger. \"Assuming Nathan counts as one. He's arguable.\""),
        { text: "The road climbs out of the lanterns into the dark. Behind you the market shrinks to a smudge of gold on the water, and the band, very faint, starts its first tune again." },
        { time: 20 },
        { goto: "main_gate", travel: 0 },
        { text: "The gate is lit, both towers, the colored glass of the arch burning. Teobalt is waiting under it with the book open and a pen ready, ticking names as people climb down." },
        SAY("teobalt", (s) => "\"Vance. Back.\" A tick. \"" + (s.minutes < HM(22) ? CAP1(WORDS(HM(22) - s.minutes)) + " minutes before the gate. That's a good margin. Don't spend it." : "Just.") + "\""),
        LEARN("teobalt_x_sign_out_book"),
        { flag: "nm_cart_home" }, { flag: "nm_last_cart_done" }] },
      { text: "Let it go. One more lap of the lanterns.", steps: [
        { text: "You watch it go: the tailboard, the lamp, somebody's hand waving. Then you turn back toward the lanterns. There is, after all, a whole road home, and it is only a road." },
        { flag: "nm_cart_left" }, { flag: "nm_last_cart_done" },
        { run: (s) => { if (s.minutes < HM(21, 32)) s.minutes = HM(21, 32); } },
        { time: 10 }] }
    ] }
  ]
});

// ══ Folge: den letzten Karren verpasst ══
scene("nm_missed", {
  background: "night_market",   // die Stände werden abgebaut (Ereignis überall in der Stadt)
  steps: [
    { flag: "nm_missed_done" },
    { text: "The stalls are coming down. Awnings fold, grills hiss under buckets, the lanterns go out string by string. The last cart is long gone; the hill road goes up into the dark without you." },
    { choice: [
      { text: "Walk the harbor road.", steps: [
        { text: "Half an hour of road, the volcano a black shape against the stars on your left the whole way, watching. A van passes once and does not stop. Your feet know exactly how far it is by the end." },
        { time: 35 }] },
      { text: "Take the shore path. It looks shorter.", steps: [
        { text: "It is shorter on paper. In the dark it is rocks, then wet sand, then rocks again, and once a wave you did not see comes all the way up to your knees. You arrive with one shoe full of the sea." },
        { flag: "nm_shore_path" }, { time: 30 }] },
      { text: "Wave for Wilf's night cart. (10 Smug Coins)", when: (s) => !!s.flags.pass_got && (s.coins || 0) >= NIGHTFARE(s), steps: [
        { run: (s) => { s.coins = Math.max(0, (s.coins || 0) - NIGHTFARE(s)); } }], goto: "nightcart" }
    ] },
    { goto: "main_gate", travel: 0 },
    { when: (s) => s.minutes < HM(22, 0), run: (s) => { s.minutes = HM(22, 4); } },
    { text: "The gate is shut. Both towers are dark; the colored glass in the arch is only black glass. Behind the bars a brass storm lantern comes swinging down the avenue, carried by somebody very large." },
    { show: "tavita" },
    { when: NF("met_tavita"), text: "[[tavita|A huge boy with a lantern badge]] lifts the lantern to look at you, unhurried, and unlocks the small door in the big one." },
    { when: MT("tavita"), text: "Tavita lifts the lantern to look at you, unhurried, and unlocks the small door in the big one." },
    SAY("tavita", "\"Have you eaten?\" He waits for a real answer. Then: \"Last cart is half past nine. You walked it. In the dark. On your own.\""),
    LEARN("tavita_x_have_you_eaten"),
    // Teobalt steht nur bis 22:00 mit dem Buch am Tor (nm_fig_teobalt); wer den Karren verpasst hat, kommt danach: das Buch hat Tavita
    { text: "Under his other arm is a clipboard that is plainly somebody else's, open at today's page of the sign-out book." },
    SAY("tavita", "\"Teobalt waited at the gate till ten. Then he gave me his book.\" He ticks something on the page, slowly. \"He counts. I'm the one who minds.\""),
    { when: F("nm_shore_path"), say: "tavita", text: "He looks down at your shoe. \"The shore path. At night. On your own.\" Very gently, which is worse. \"Don't.\"" },
    { when: NF("met_tavita"), say: "tavita", alias: AL.tavita, text: "\"Tavita. Head proctor. Big gate shuts at ten, the small door is mine.\" He does not take out a pad. \"No slip for coming home late. You are grown. But that road alone at night? First one's free.\"" },
    { when: MT("tavita"), say: "tavita", text: "\"No slip for coming home late. You are grown.\" He does not take out a pad. \"That road alone at night, though. First one's free. I remember who has had theirs.\"" },
    MET("tavita", "Tavita Leota"),
    LEARN("tavita_habit", "tavita_2"),
    TELL("tavita", "rowan_x_missed_cart"),
    { choice: [
      { text: "\"Thanks. It won't happen again.\"", steps: [ME("\"Thanks. It won't happen again.\""),
        SAY("tavita", "\"Good.\" He means it as an instruction rather than a compliment. \"Bed. Mama's kitchen is dark; she waited.\""),
        AFF("tavita", 1, "Took the warning as a warning"), LEARN("tavita_like_2")] },
      { text: "\"Could you make an exception and not count this one?\"", steps: [ME("\"Could you make an exception and not count this one?\""),
        { text: "The lantern does not move. Neither does he, for a long moment." },
        SAY("tavita", "\"This is the exception.\" Quietly. \"There is only ever one.\""),
        LEARN("tavita_dislike_5"), AFF("tavita", -1, "Asked for an exception")] }
    ] },
    { flag: "nm_gate_warned" }, LEARN("rowan_x_missed_cart"),
    NOTE("tavita", "Let you in at the small door after you missed the last cart from the Night Market and walked home alone in the dark: no slip for the hour, but your one free warning for the road. He remembers who has had theirs."),
    { time: 5 },
    { end: true },
    // Nachtkarren (96-travel.js: Finnian Roe fährt 21–24 Uhr): kein Fußweg, darum auch keine Warnung für den Weg
    { label: "nightcart" },
    { when: NF("cart_night_met"), scene: "cart_finn_meet" },
    { when: F("cart_night_met"), say: "finnian", text: "\"Up you come! Mind the jars. Half the town's just gone up the hill on a tractor, and you waited for the good cart.\"" },
    { fx: async () => { try { await STORY.travel.anim(); } catch (e) {} } },
    { time: 20 },
    { goto: "main_gate", travel: 0 },
    { when: (s) => s.minutes < HM(22, 0), run: (s) => { s.minutes = HM(22, 4); } },
    { text: "The gate is shut, both towers dark. Drone stops in front of it as if somebody had moved it there to annoy him. Behind the bars a brass storm lantern comes swinging down the avenue, carried by somebody very large." },
    { show: "tavita" },
    { when: NF("met_tavita"), text: "[[tavita|A huge boy with a lantern badge]] lifts the lantern, looks at the cart, looks at you, and unlocks the small door in the big one." },
    { when: MT("tavita"), text: "Tavita lifts the lantern, looks at the cart, looks at you, and unlocks the small door in the big one." },
    SAY("tavita", "\"Have you eaten?\" He waits for a real answer. Then he nods to Finnian. \"You took the cart. Good. Nobody should walk that road alone at night.\""),
    LEARN("tavita_x_have_you_eaten"),
    { when: NF("met_tavita"), say: "tavita", alias: AL.tavita, text: "\"Tavita. Head proctor. Big gate shuts at ten, the small door is mine. No slip for coming home late. You are grown.\"" },
    MET("tavita", "Tavita Leota"),
    { text: "Finnian passes a jar of honey through the bars without being asked. Tavita puts it in his coat without being surprised." },
    SAY("tavita", "\"Bed.\" He holds the door until you are through it. \"Mama's kitchen is dark. She waited.\""),
    { time: 5 }
  ]
});

// ══ Suppe nach dem Karren (Mamas Küche) ══
scene("nm_soup", {
  background: "commons_kitchen",
  steps: [
    { flag: "nm_soup_done" },
    { text: "The kitchen light is still on. On the range, at the back, a pot with a lid on it and a ladle across the lid, the way you leave a pot for people who are coming." },
    SAY("odalys", "\"The cart! Good. Sit.\" Two bowls are already out; she fills one and pushes it across the long table. \"I said. If you are on it, there is soup.\""),
    { text: "Fish, lime, something green and sharp. Across the table Nathan is asleep with his spoon still in his hand." },
    SAY("odalys", "\"Now. What did you buy? Show me. I will tell you how much you were robbed.\""),
    { when: F("nm_printing"), text: "You show her the card in the knitting script. She holds it at arm's length, then up to the light, then gives it back." },
    { when: F("nm_printing"), say: "odalys", text: "\"Six? For a card you cannot read?\" A pause. \"Good. That is cheap for a secret.\"" },
    // talk_odalys_limes: Er hat morgens gefragt, ob sie etwas braucht (talk_odalys_town, 93-talk-g7.js); Limetten gibt es nicht zu kaufen
    { when: AND(F("nm_printing"), F("talk_odalys_limes")), say: "odalys", text: "\"And my limes?\" She looks at your empty hands and lifts the ladle before you can speak. \"I know. The lanterns. Next Saturday.\"" },
    { when: AND(NF("nm_printing"), F("talk_odalys_limes")), say: "odalys", text: "\"Nothing? And my limes?\" She looks at your empty hands and lifts the ladle before you can speak. \"I know. The lanterns. Everybody forgets a lime for a lantern. Next Saturday.\"" },
    { when: AND(NF("nm_printing"), NF("talk_odalys_limes")), say: "odalys", text: "\"Nothing? A sensible boy.\" She sounds very slightly disappointed. \"Next time bring me back a lime from the green stall. Not from the man with the hat.\"" },
    LEARN("odalys_x_limes"), AFF("odalys", 1, "Came back on the cart"),
    { time: 15 }
  ]
});

// ══ Am Markt umhergehen (Stelle) ══
scene("nm_wander", {
  background: "night_market",
  steps: [
    { flag: "nm_town_day6" },
    { when: (s) => s.minutes < HM(19, 30), text: "You wander the stalls. Smoke, sugar, hot oil; somebody's grandmother selling string; the band warming up behind the sheds." },
    { when: (s) => s.minutes >= HM(19, 30) && s.minutes < HM(21, 0), text: "You walk the yard end to end. The band starts its first tune for the third time. Every lantern has its own small cloud of moths, and under one of them Trixie is standing very still with her face turned up." },
    { when: (s) => s.minutes >= HM(21, 0), text: "The crowd is thinning. Stallholders count coins into tins; the grills are down to embers. Up the hill the church clock is getting ready to strike." },
    { time: 15 }
  ]
});

// ── Ereignisse ──
W.events.push(
  { id: "nm_lanterns", scene: "nm_lanterns", day: 6, at: "night_market", from: "18:00", to: "21:10", when: NF("nm_lanterns_done") },
  { id: "nm_band", scene: "nm_band", day: 6, at: "night_market", from: "19:15", to: "20:30", when: AND(F("nm_lanterns_done"), NF("nm_band_done")) },
  { id: "nm_far_end", scene: "nm_far_end", day: 6, at: "night_market", from: "20:00", to: "21:10", when: AND(F("nm_lanterns_done"), NF("nm_far_done")) },
  { id: "nm_last_cart", scene: "nm_last_cart", day: 6, from: "21:10", to: "21:31", when: (s) => IN_TOWN(s) && !s.flags.nm_last_cart_done },
  { id: "nm_missed", scene: "nm_missed", day: 6, from: "21:31", when: (s) => IN_TOWN(s) && !s.flags.nm_cart_home && !s.flags.nm_missed_done },
  { id: "nm_soup", scene: "nm_soup", day: 6, at: "commons_kitchen", from: "21:45", to: "22:30", when: (s) => !!s.flags.nm_cart_home && !s.flags.nm_soup_done }
);

// ── Figuren am Tor: Teobalt mit dem Buch (nach dem letzten Karren), Tavita (nach nm_missed) ──
const ALIAS = (id) => (typeof DATA !== "undefined" && DATA.alias && DATA.alias[id]) || AL[id] || "Somebody";
function put(lid, map, id, spot, sc, open) {
  if (!L[lid]) return;
  const objs = (L[lid].objects = L[lid].objects || []), name = (W.cast[id] && W.cast[id].name) || id, key = "nm_" + id + "@" + lid + "#" + objs.length;
  objs.push({ id: key, sprite: id, scene: sc, spot: [map, spot[0], spot[1]], free: true, label: ALIAS(id), when: (s) => !!open(s) && !(s.flags || {})["met_" + id] });
  objs.push({ id: key + "_m", sprite: id, scene: sc, spot: [map, spot[0], spot[1]], free: true, label: name, when: (s) => !!open(s) && !!(s.flags || {})["met_" + id] });
}
scene("nm_fig_teobalt", { steps: [
  { say: "teobalt", alias: AL.teobalt, text: (s) => (!s.flags.nm_cart_home && !s.flags.nm_town_day6 && !s.flags.nm_lanterns_done) ? "\"Forty-one out.\" He checks the page. \"You weren't one of them. Then you're already home, and I don't need to count you.\"" : s.flags.nm_cart_home ? "\"Forty-one out. Forty-one back.\" He looks down the road. \"I'll wait till ten anyway. It says ten on the notice.\"" : "\"You came back on foot.\" He writes it down. \"I'm only counting. Tavita's the one who minds.\"" },
  { time: 2 }] });
scene("nm_fig_tavita", { steps: [
  { say: "tavita", alias: AL.tavita, text: "\"Bed.\" Not unkindly. The lantern swings on toward the Quad. \"Everyone on my list in their own bed by morning. You are on my list.\"" },
  LEARN("tavita_want"), { time: 2 }] });
put("main_gate", "gate", "teobalt", [33, 13], "nm_fig_teobalt", (s) => s.day === 6 && s.minutes >= HM(21, 40) && s.minutes < HM(22, 0));
put("main_gate", "gate", "tavita", [36, 12], "nm_fig_tavita", (s) => s.day === 6 && !!s.flags.nm_missed_done && s.minutes >= HM(22) && s.minutes < HM(22, 40));

// ── Stellen: Karren am Tor und in der Main Street, Umhergehen auf dem Markt ──
if (typeof window !== "undefined") {
  window.ppSpotProviders = window.ppSpotProviders || [];
  window.ppSpotProviders.push(() => {
    const st = (typeof S !== "undefined") ? S : null, out = [];
    if (!st || st.day !== 6) return out;
    const m = st.minutes;
    if ((m >= HM(8, 30) && m <= HM(12)) || (m >= HM(17, 30) && m <= HM(18)))
      out.push({ id: "main_gate:nm_cart_out", label: "Shuttle cart to Port Mulligan", map: "gate", tx: 38, ty: 12, lid: "main_gate", action: { id: "nm_cart_out", scene: "nm_cart_out" } });
    if (m >= HM(12, 15) && m < HM(21, 31) && !st.flags.nm_last_cart_done)
      out.push({ id: "main_street:nm_cart_back", label: m >= HM(21) ? "The last cart back" : "Cart back to the Academy", map: "town_north", tx: 37, ty: 24, lid: "main_street", action: { id: "nm_cart_back", scene: "nm_cart_back" } });
    if (m >= HM(18) && m < HM(22, 30))
      out.push({ id: "night_market:nm_wander", label: "Wander the stalls", map: "harbour", tx: 33, ty: 15, lid: "night_market", action: { id: "nm_wander", scene: "nm_wander" } });
    return out;
  });
}
})(defineWorld, defineScene);
</script>
