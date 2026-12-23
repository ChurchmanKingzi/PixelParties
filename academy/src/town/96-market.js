<script>/* 96-market.js */
// WOCHENMARKT AUF DEM MARKET SQUARE, Runde 7, Agent „Markt“: Merrick Sloane (Marktschreier, rote Bude) und Farida Haddad (Gewürze,
// türkise Bude). Grundlage (Cast, Personen-Fenster, Sprites, Wohnsitze, Besuchsplätze STORY.markt.VISIT/HOST): 96-lanes.js.
//
// Merrick (mittwochs und samstags, an den Fährtagen, 8–14 Uhr; abends Stammgast im Ash and Ante):
//   · Bulk-Kisten: 25 Karten für 25 Smug Coins (STORY.reward.bulk, Tabelle BULK: 95 % Common, 3 % Uncommon, 2 % Rare). Er hat
//     anfangs drei Kisten am Markttag (s.vars.mk_cap). Kauft Rowan ihn leer (mk_soldout), bringt er zum nächsten Markttag eine
//     mehr mit, „für seinen besten Kunden“ (mk_more), höchstens zehn. Stand des Tages: mk_day, mk_left; gekaufte Kisten: mk_boxes.
//   · Kiste mit Krimskrams: zwei Geschenkwaren je Markttag aus GOODS (PPSPR.gifts) und die Werkstoffe Brass Scrap (12 SC) und
//     Silver Wire (20 SC) für Vigos Schmiedestücke (96-lanes.js).
//   · Alles erst nach town_shops_open (T.SHOPS_OPEN; vorher SHUT-Thema).
// Farida (Di–Sa 9–17 Uhr): weiß das Lieblingsessen einer Person (FOODS), wenn die Person bei ihr Kundin ist (Kundenliste mit
//   Einkaufstagen; die Kundschaft steht zu ihren Zeiten sichtbar am Stand, VISIT) oder wenn Rowan ihr genug erzählen kann
//   (mindestens FACTS_NEED gelernte Fakten über die Person, STORY.facts). Verraten = LEARN("gw_<geschenk>_<id>") (Personen-Fenster
//   „Gifts they would like“, trinkets-ui.js) und Flag fd_rev_<id>; danach verkauft sie dieses Essen (Essen auch vor town_shops_open).
//   Schenken: eigene Option in der Gesprächshülle der Person (STORY.talkExtra), einmal am Tag wie Trinkets (gift_day_<id>), s.giftLog
//   „love“, +3 Zuneigung. Erweitern: einen Eintrag in FOODS (Geschenk-Id aus sprites-gifts-*.js mit „for“ = Person).
// Flags: fd_rev_<id>, t8_<thema>. Gegenstände: Brass Scrap, Silver Wire, Geschenkwaren und Essen aus PPSPR.gifts (Namen unten).
(function (world, scene) {
const T = STORY.town8, R = STORY.reward, MK = STORY.markt || {}, FD = STORY.food || {};
const { F, NF, ME, O, UP, DOWN, TOPIC, TALK, GIFT, CARDS, DUEL, SMALL, BUY, HAS, GET, TAKE, AFFD, DOW, MON, TUE, WED, THU, FRI, SAT, SUN,
  H, AND, OR, NOT, WDAYS, D2, SHOPS_OPEN, SHUT, SC, WEAR, WEAR_HAS, ROTA } = T;
const say = (id) => (text, o) => Object.assign({ say: id, text }, o || {});
const N = (text, o) => Object.assign({ text }, o || {});
const V = (s, k) => ((s && s.vars) || {})[k];
const AFF_ = (id, n) => (s) => AFFD(s, id) >= n;
const WEEK = MK.WEEK || ((s) => Math.floor((((s && s.day) || 1) - 1) / 7));
const HOST = MK.HOST, VISIT = MK.VISIT, present = MK.present || (() => false);
const MKT = "w_market";

// ── Plätze ──
const MARKET_DAY = AND(WDAYS(WED, SAT), H("08:00", "14:00"));
const STALL = AND(WDAYS(TUE, WED, THU, FRI, SAT), H("09:00", "17:00"));
if (HOST) {
  HOST("merrick", MKT, ["market", 44, 32], MARKET_DAY);                     // rote Bude (red_stall)
  HOST("farida", MKT, ["market", 46, 36], STALL);                           // türkise Bude (teal_stall)
}
const AT_STALL = (s) => present("merrick", s, "market");

// ── Duelldeck, Spielstärke ──
const CG = STORY.cardGift || {}, DP = STORY.duelPrize || {};
if (CG.addDeck) CG.addDeck("merrick", { h: ["Willy, the Valiant Leprechaun", "Garius, the Great Reformer", "Codumbus, the Clueless Voyager"], a: ["Alchemy", "Fighting", "Leadership", "Summoning Magic", "Wealth", "Creativity", "Luck", "Pillage"],
  m: ["Aggressive Town Guard", "Amazing Finding", "Assault Eagle", "Attack", "Barkeeper", "Beer", "Bird", "Capture Net", "Cavalry", "Cheering Rabbit", "Cute Cheese", "Divine Gift of Balance", "Doomed Pirate", "Glass of Marbles", "Golden Ankh", "Guardian Beast Hou", "Guardian Beast Ji", "Guardian Beast Ma", "Guardian Beast Yang", "Guardian Beast Zhu", "Hell Fox", "I Found You!", "Inconspicuous Lawn Gnome", "Lamenting Knight", "Magic Cobalt", "Mimic", "Mystery Box", "Pinaxolotl", "Pocket Catapult", "Pyroblast", "Quick Attack", "Scavenging Crane", "Slippery Pengu", "Slippery Snobbit", "Slippery Spikeblock", "Steam Dwarf Exterminator", "Steam Dwarf Miner", "Teal Fishing Rod", "The Oracle of Heaven", "Treasure Chest", "Wheels"],
  p: ["Bottled Flame", "Experimental Potion", "Fire Bomb", "Healing Potion", "Liquid Luck", "Magic Lamp", "Monster in a Bottle", "Potion of Greed", "Sword in a Bottle"], k: ["Inconspicuous Lawn Gnome", "Amazing Finding", "Garius, the Great Reformer", "Leadership"] });
if (DP.skill) DP.skill.merrick = 3;
if (DP.backType) DP.backType.merrick = "friendly";
if (DP.scene) for (const id of ["merrick", "farida"]) DP.scene(id);          // Tischpreis-Szenen dprize_<id> (49-card-gifts.js)

// ═══════════ Merrick Sloane, die rote Bude ═══════════
const Mk = say("merrick");
const BOX = 25, CAP0 = 3, CAPMAX = 10;
// Markttag einrichten: einmal je Tag; nach einem Ausverkauf eine Kiste mehr (höchstens zehn)
const mkDay = (s) => {
  if (V(s, "mk_day") === s.day) return;
  const cap0 = V(s, "mk_cap") || CAP0, up = !!V(s, "mk_soldout") && cap0 < CAPMAX, cap = up ? cap0 + 1 : cap0;
  Object.assign(s.vars, { mk_cap: cap, mk_left: cap, mk_day: s.day, mk_soldout: 0, mk_more: up ? 1 : 0 });
};
const left = (s) => V(s, "mk_day") === s.day ? (V(s, "mk_left") || 0) : (V(s, "mk_cap") || CAP0) + (V(s, "mk_soldout") && (V(s, "mk_cap") || CAP0) < CAPMAX ? 1 : 0);
const sold = (n) => ({ run: (s) => { mkDay(s); s.vars.mk_left = Math.max(0, (V(s, "mk_left") || 0) - n); s.vars.mk_boxes = (V(s, "mk_boxes") || 0) + n; s.vars.mk_bought = s.day;
  if (!s.vars.mk_left) { s.vars.mk_soldout = 1; s.vars.mk_buyouts = (V(s, "mk_buyouts") || 0) + 1; } } });
const ALLS = [2, 3, 4, 5, 6, 7, 8, 9, 10];
// Geschenkwaren aus der Kiste (PPSPR.gifts; Namen fest, die Sprites laden erst nach den Szenen): [Name, Preis]
const GOODS = [["Paperback Western", 9], ["Detective Paperback", 9], ["Odd Padlock", 12], ["Broken Wind-Up Robot", 14], ["Dead Gadget", 11], ["Playing Cards", 8], ["Travel Chess Set", 18]];
const goodsToday = (s) => { const k = WEEK(s) * 2 + (DOW(s) === SAT ? 1 : 0); return [GOODS[k % GOODS.length], GOODS[(k + 3) % GOODS.length]]; };
const MATS = [["Brass Scrap", 12], ["Silver Wire", 20]];
const ODD_LINE = ["\"Odds and ends, my friend! A box of mysteries that isn't a box of cards!\"", "\"Something for everyone, and nothing for anyone in particular!\""];

// Kiste mit Verkleidungen aus einer Theaterauflösung (Kleidung, clothes.js; Spielgestalter 7.12.2026): je Markttag fünf Stücke
const DRESS_IDS = ["wizard_hat", "crown", "halo", "viking_helmet", "tricorne", "propeller_cap", "chef_hat", "fake_mustache", "eye_patch",
  "heart_shades", "flower_lei", "bag_jetpack", "bag_dragon_wings", "bag_angel_wings",
  "jester_hat", "nightcap", "clown_nose", "bag_cape", "shoes_gold",
  "pants_pajama", "pants_harlequin", "pants_galaxy", "shoes_clogs", "shoes_bunny"];
const DRS = ROTA(DRESS_IDS, 6, 4, (s) => WEEK(s) * 2 + (DOW(s) === SAT ? 1 : 0));
TALK("merrick", {
  meet: [
    N("Under a red awning on the Market Square, a barrel-chested man in a red waistcoat stands behind a stack of sealed cardboard boxes. He has a brass speaking trumpet on a cord round his neck, and he is not using it, and you can still hear him from the far side of the square."),
    Mk("\"Twenty-five coins, twenty-five cards, and not one of us knows which! Roll up, roll up! Off the morning ferry, sealed at the source!\"", { alias: "Man with a speaking trumpet" }),
    Mk("\"Merrick Sloane! Market crier, box merchant, honest man. In that order on a good day.\" He tips his flat cap. \"First time at the red stall? First box is the same price as every box, my friend. That's the honesty.\""),
    LEARN("merrick_1"), MET("merrick", "Merrick Sloane")],
  hello: [
    { w: (s) => AT_STALL(s) && V(s, "mk_day") !== s.day && !!V(s, "mk_soldout") && (V(s, "mk_cap") || CAP0) < CAPMAX, n: "Merrick spots you across the square and lifts the trumpet for the first time all morning.",
      t: "\"HERE he is! My best customer! I brought one more box, my friend. Just for you. Don't tell the others.\"" },
    { w: (s) => AT_STALL(s), n: "Merrick has a box under each arm and a third balanced on his cap.", t: "\"My friend! Sealed at the source! Twenty-five cards, twenty-five coins!\"" },
    { w: (s) => !AT_STALL(s), n: "Merrick has his boots off under the corner table of the Ash and Ante and a mug of hot apple in both hands. He is still talking at market volume.", t: "\"My friend! Off duty! Ask me anything except the price of a box. The price of a box is twenty-five.\"" }],
  head: [{ when: AT_STALL, run: (s) => mkDay(s) }],
  topics: [
    TOPIC("mk_box", "Look at the boxes.", [
      Mk((s) => { const n = left(s); return n ? "\"" + (n === 1 ? "Last box, my friend! The LAST box!" : WORDS(n).charAt(0).toUpperCase() + WORDS(n).slice(1) + " boxes left!") + " Twenty-five cards, mostly Commons, now and then something that makes you sit down. Twenty-five coins.\"" : "\"Sold out! Every box! The red stall is EMPTY!\" He looks delighted about it."; }),
      { choice: [
        BUY("Buy one box. (25 Smug Coins)", BOX, [sold(1), R.bulk(BOX, "BULK"), Mk("\"Sold to the young gentleman with the honest face!\"")], { when: (s) => left(s) > 0 && (s.coins || 0) >= BOX, time: 2 }),
        ...ALLS.map(n => BUY("Buy every box on the table. (" + n * BOX + " Smug Coins)", n * BOX, [sold(n), R.bulk(n * BOX, "BULK"),
          Mk("\"ALL of them?\" He takes his cap off and holds it over his heart. \"My friend. My dear friend. Next market day there's one more on this table, and it's got your name on it. Not literally. I don't look inside.\""),
          LEARN("merrick_4"), UP("merrick", "Bought him out")], { when: (s) => left(s) === n && (s.coins || 0) >= n * BOX, time: 3 })),
        O("\"What's actually in them?\"", [Mk("\"Cards!\" A pause. \"Which cards? My friend, if I knew that, I'd be a different kind of merchant. I don't look inside. Looking is for buyers.\""), LEARN("merrick_3", "merrick_dislike_2"), DOWN("merrick", "Asked what was inside")]),
        O("Pick up a box and shake it.", [Mk("\"Don't shake it!\" He lunges across the table. \"You'll wake them up! And it doesn't help, everybody tries it, they all sound like cardboard.\""), LEARN("merrick_dislike_3")]),
        O("\"Just looking.\"", [Mk("\"Looking is free, my friend! It's the not-buying that costs you. Costs you a box!\"")])] }],
      { repeat: true, noEcho: true, hint: "Shop", time: 1, when: (s) => SHOPS_OPEN(s) && AT_STALL(s) }),
    TOPIC("mk_open", "Open your box right here at the stall.", [
      N("You tear the tape and tip the box out on the corner of his table. Merrick leans over it with both hands flat on the boards, like a man watching a horse race."),
      Mk("\"That's it! That's it, my friend! Nobody ever opens them here. They take them home like a secret.\" He claps once, loud enough to start a gull. \"That one! Is that a good one? I don't know which ones are good. I just love watching.\""),
      LEARN("merrick_like_1", "merrick_want"), UP("merrick", "Opened the box at his stall")],
      { noEcho: true, when: (s) => V(s, "mk_bought") === s.day && AT_STALL(s) }),
    TOPIC("mk_odds", "Rummage in his crate of odds and ends.", [
      Mk((s) => ODD_LINE[s.day % ODD_LINE.length]),
      N((s) => "Under the boxes is a crate of house-clearance oddments. Today, on top: " + goodsToday(s).map(g => g[0].toLowerCase()).join(" and ") + ". At the bottom, a tangle of brass fittings and a coil of fine silver wire."),
      { choice: [
        ...GOODS.map(([n, p]) => BUY(n + ". (" + p + " Smug Coins)", p, [GET(n), Mk("\"A fine choice! Somebody somewhere will be very glad of that, and it might be you!\"")],
          { when: (s) => (s.coins || 0) >= p && goodsToday(s).some(g => g[0] === n) })),
        ...MATS.map(([n, p]) => BUY(n + ". (" + p + " Smug Coins)", p, [GET(n), Mk(n === "Silver Wire" ? "\"Real silver, my friend! Not tin! Vigo checks, and Vigo has never once sent it back!\"" : "\"Brass! Doorknobs, hinges, half a candlestick! Vigo buys it by the bucket.\"")],
          { when: (s) => (s.coins || 0) >= p })),
        O("\"Nothing today.\"", [Mk("\"Nothing today! Something next time! The crate is bottomless, my friend, it just looks like it has a bottom.\"")])] }],
      { repeat: true, noEcho: true, hint: "Shop", time: 2, when: (s) => SHOPS_OPEN(s) && AT_STALL(s) }),
    TOPIC("mk_dress", "Look in the crate marked THEATER.", [
      Mk("\"The Old Pier Players closed down! Forty years of costumes, my friend, and a man has to put them somewhere. Every market day I dig out a few more. Try anything on! Mirror's the shop window!\""),
      { choice: [
        WEAR("A blue wizard hat with gold stars. (16 Smug Coins)", 16, "wizard_hat", "Wizard hat", [Mk("\"From a school play! The wizard forgot his lines and made up a spell. Best night they ever had!\"")], DRS("wizard_hat")),
        WEAR("A gold pantomime crown. (24 Smug Coins)", 24, "crown", "Gold crown", [Mk("\"Long live the king! Of the stall! Of this exact square foot!\"")], DRS("crown")),
        WEAR("A tinsel halo on a hidden wire. (20 Smug Coins)", 20, "halo", "Halo", [Mk("\"From a nativity play. You look innocent, my friend. Suspiciously innocent.\"")], DRS("halo")),
        WEAR("A horned Viking helmet. (22 Smug Coins)", 22, "viking_helmet", "Viking helmet", [Mk("\"Tin! Light as a pie dish! Real Vikings had no horns, my friend, which is why nobody remembers them.\"")], DRS("viking_helmet")),
        WEAR("A black pirate tricorne with gold trim. (18 Smug Coins)", 18, "tricorne", "Tricorne", [Mk("\"Arr! That's free with the hat. Every arr is free.\"")], DRS("tricorne")),
        WEAR("A rainbow propeller cap. (11 Smug Coins)", 11, "propeller_cap", "Propeller cap", [Mk("\"Hold it up to the wind! There! Spinning! Now you're an aviator, my friend!\"")], DRS("propeller_cap")),
        WEAR("A tall white chef's hat. (12 Smug Coins)", 12, "chef_hat", "Chef's hat", [Mk("\"From a pantomime about soup. Don't ask. It was three hours long.\"")], DRS("chef_hat")),
        WEAR("A stick-on handlebar mustache. (6 Smug Coins)", 6, "fake_mustache", "Fake mustache", [Mk("\"Distinguished! Disguised! Both at once! The glue lasts a week, my friend, don't sneeze.\"")], DRS("fake_mustache")),
        WEAR("A black eye patch. (7 Smug Coins)", 7, "eye_patch", "Eye patch", [Mk("\"Right eye! Always the right! The left is for spotting bargains.\"")], DRS("eye_patch")),
        WEAR("Heart-shaped red sunglasses. (9 Smug Coins)", 9, "heart_shades", "Heart shades", [Mk("\"Everything's lovely through those! Even me! Especially me!\"")], DRS("heart_shades")),
        WEAR("A garland of paper flowers. (8 Smug Coins)", 8, "flower_lei", "Flower garland", [Mk("\"For luck, or summer, whichever comes first!\"")], DRS("flower_lei")),
        WEAR("A silver jetpack with painted flames. (30 Smug Coins)", 30, "bag_jetpack", "Jetpack", [Mk("\"From a play about the moon! It doesn't fly. I tried. Off the stall. Once.\"")], DRS("bag_jetpack")),
        WEAR("A little pack with leathery dragon wings. (26 Smug Coins)", 26, "bag_dragon_wings", "Dragon-wing pack", [Mk("\"The dragon in their last show! Only the wings survived. The rest of the dragon was two people, and they went home.\"")], DRS("bag_dragon_wings")),
        WEAR("A pair of white feather wings. (24 Smug Coins)", 24, "bag_angel_wings", "Angel wings", [Mk("\"From the same nativity play as the halo! Wear both, my friend, and nobody will ever suspect you of anything!\"")], DRS("bag_angel_wings")),
        WEAR("A red and green jester's cap with bells. (14 Smug Coins)", 14, "jester_hat", "Jester's cap", [Mk("\"The Players' fool! Best part in every play, my friend. He gets all the jokes AND all the truth!\"")], DRS("jester_hat")),
        WEAR("A striped nightcap with a bobble. (8 Smug Coins)", 8, "nightcap", "Nightcap", [Mk("\"From a play where everybody fell asleep! On stage, I mean. Mostly on stage.\"")], DRS("nightcap")),
        WEAR("A red foam clown nose. (3 Smug Coins)", 3, "clown_nose", "Clown nose", [Mk("\"Squeeze it! Go on!\" It squeaks. He laughs so hard he has to hold the stall. \"Every time, my friend. Every single time.\"")], DRS("clown_nose")),
        WEAR("A purple velvet cape with gold clasps. (28 Smug Coins)", 28, "bag_cape", "Purple cape", [Mk("\"The king's cape! The crown's in here somewhere too. Wear them together and the whole market will bow. Or stare. Staring is a kind of bowing.\"")], DRS("bag_cape")),
        WEAR("Painted golden shoes. (15 Smug Coins)", 15, "shoes_gold", "Golden shoes", [Mk("\"The pantomime king's! They squeak, my friend! Royalty squeaks! It's how you know it's coming!\"")], DRS("shoes_gold")),
        WEAR("Striped pajama bottoms. (8 Smug Coins)", 8, "pants_pajama", "Pajama bottoms", [Mk("\"From the sleepwalker's scene! Three hundred nights on stage and never once woke up!\"")], DRS("pants_pajama")),
        WEAR("Red-and-black harlequin trousers. (14 Smug Coins)", 14, "pants_harlequin", "Harlequin trousers", [Mk("\"Diamonds! Every one a different direction! Nobody can tell which way you're going, my friend!\"")], DRS("pants_harlequin")),
        WEAR("Starry galaxy trousers. (18 Smug Coins)", 18, "pants_galaxy", "Galaxy trousers", [Mk("\"The night sky! From the astronomer in the second act! He fell off the telescope every single show!\"")], DRS("pants_galaxy")),
        WEAR("Painted wooden clogs. (11 Smug Coins)", 11, "shoes_clogs", "Wooden clogs", [Mk("\"Clack, clack! They tell everyone you've arrived! Very useful if nobody was looking!\"")], DRS("shoes_clogs")),
        WEAR("Fluffy white bunny slippers. (9 Smug Coins)", 9, "shoes_bunny", "Bunny slippers", [Mk("\"From the pantomime rabbit! Both feet! The ears are a little tired, like the actor!\"")], DRS("shoes_bunny")),
        O("\"Nothing today.\"", [Mk("\"Nothing today! Next market day, more! The Players had a LOT of plays, my friend!\"")])] }],
      { repeat: true, noEcho: true, hint: "Shop", time: 2, when: (s) => SHOPS_OPEN(s) && AT_STALL(s) && DRESS_IDS.some(id => !WEAR_HAS(s, id)) }),
    SHUT("mk_shut", "Ask to buy a box.", [
      Mk("\"Can't, my friend! Can't! The Academy pays me to shout, not to sell, until the big rally is done. So I shout.\" He shouts something about the weather, for practice. \"After the rally! Boxes, crates, wonders! Twenty-five coins!\"")]),
    TOPIC("mk_where", "\"Where do the boxes come from?\"", [
      Mk("\"House clearances on the mainland! Somebody's uncle collected cards for twenty-five years, the family wants the room back, and I buy the lot by the pallet. Sealed! Unsorted! Unseen!\""),
      Mk("\"They come over on the morning ferry. Wednesday and Saturday. That's why it's a ferry day, my friend. The ferry brings the mystery.\""),
      LEARN("merrick_2")]),
    TOPIC("mk_junk", "\"Isn't it mostly junk, though?\"", [
      Mk("\"Junk.\" For a moment he is completely, shockingly quiet. Then the volume comes back. \"Junk is a word for a card you haven't found a deck for yet, my friend. Every card is somebody's favorite.\""),
      LEARN("merrick_dislike_1"), DOWN("merrick", "Called his boxes junk")]),
    TOPIC("mk_flask", "\"What's in the flask?\"", [
      Mk("\"Cardamom coffee! Farida fills it at nine. Keeps the voice going till two.\" He takes a pull and points across the square at the teal awning. \"Twenty years she's done it. Twenty years she's told me when I'm lying about the boxes. I never lie about the boxes.\""),
      LEARN("merrick_5", "merrick_like_4", "farida_5"), REL("merrick", "farida")]),
    TOPIC("mk_ox", "\"You and Ox from the fish auction get along?\"", [
      Mk("\"Ox thinks one loud man on the waterfront is enough.\" He grins. \"I agree with him. That's why I moved up the hill.\""),
      REL("merrick", "tomasz")]),
    TOPIC("mk_deck", "\"Do you play your own boxes?\"", [
      Mk("\"Every month! I keep the best box for myself and build whatever comes out of it. This month: Unsorted! Five odd Guardian Beasts, a sliding penguin, two Steam Dwarves and a great deal of hope!\""),
      Mk("\"I talk through every turn. People say it's distracting. It's not distracting, my friend, it's commentary.\""),
      DECK("merrick"), LEARN("merrick_deck")]),
    TOPIC("mk_secret", "\"Have you ever looked inside a box? Even once?\"", [
      N("Merrick looks left and right across the square, leans in, and for the first time since you met him, whispers."),
      Mk("\"Once. Twenty years ago. A lot from a big house in the north. I peeked. There was a first-print rare in it, my friend. Worth a house.\""),
      Mk("\"And a boy was standing there with a month of saved coins for one box. So I sold it to him. At the box price. Taped it back up and sold it.\" He opens the ledger at the back. There's a newspaper clipping folded there: a young mainland champion holding a trophy. \"He has no idea. He never will. Don't you tell him.\""),
      N("The whisper ends. \"TWENTY-FIVE COINS!\" he bellows at a passing gull, and the gull leaves."),
      LEARN("merrick_secret"), AFF("merrick", 2, "Heard about the box he looked in"), NOTE("merrick", "Looked inside a box once, found a priceless rare and sold it at the box price to a boy who became a mainland champion.")],
      { when: AFF_("merrick", 6), noEcho: true }),
  ],
  chat: [
    "\"Twenty-five coins, twenty-five cards, and not one of us knows which!\"",
    "\"I don't look inside, my friend. Looking is for buyers.\"",
    { t: "\"Clear sky on a ferry day! That's twenty boxes of sunshine.\"", learn: LEARN("merrick_like_2") },
    { t: "\"Haggle! Go on! Offer me twenty. I'll say no, but with a grin.\"", learn: LEARN("merrick_like_3") },
    { t: "\"My nightmare? Wet ferry day. Empty square. And halfway through 'twenty-five' my voice just... goes.\" He takes a pull at the flask, quickly.", learn: LEARN("merrick_fear") },
    "\"Sold to the young gentleman with the honest face!\""],
  bye: "\"See you next ferry, Merrick.\""
});
GIFT("merrick", { love: { pencil: [4, ["\"A pencil! A NEW pencil!\" He sharpens it with a pocketknife on the spot and writes your name in the ledger. \"Best customer. In pencil. Which means I can never rub it out, because I'll never want to.\""], LEARN("merrick_like_3")],
  token: [2, ["\"A token! An arcade token! Mystery currency! I'll sell it in a box one day and somebody will be very confused.\""]] } });
CARDS("merrick", { tiers: { low: ["\"For me? My friend! It goes in next month's deck!\""], mid: ["\"Now THAT is a card I'd put on the top of a box. If I looked. Which I don't.\""], high: ["\"My friend, that's worth more than the whole stall!\""], top: ["\"I can't sell this.\" For once, quietly. \"I'm keeping this one. In the ledger. At the back.\""] },
  key: { "Inconspicuous Lawn Gnome": "\"The Lawn Gnome, my friend! Level zero, level three, whatever you need it to be!\"", "Amazing Finding": "\"Amazing Finding! Dig in the box, keep all the treasure, shuffle back the socks!\"", "Leadership": "\"Leadership! Back in the box, out comes fresh, never sold the same card twice, my friend!\"" },
  hero: { "Garius, the Great Reformer": "\"Garius! Trade in your old Creature, take one off the shelf, same level or lower, no questions asked!\"", "Willy, the Valiant Leprechaun": "\"Willy the Leprechaun! First turn's a jackpot, my friend: five cards or thirty Gold, your choice!\"" } });
DUEL("merrick", { need: 1, yes: "\"A game! At the stall! Between customers! I'll talk you through it!\"", no: "\"Not now, my friend, the ferry's in! Boxes to sell!\"",
  win: "\"Sold! To the young gentleman who beat me fair and square!\"", lose: "\"And the box wins again! Commentary: magnificent.\"" });
SMALL("merrick", { card: ["\"Fell out of a box! I didn't look! It just fell!\""], coins: ["\"Your change, my friend! You overpaid last week. I keep a ledger.\""], thing: ["\"Odds and ends! For my best customer!\""] });

// ═══════════ Farida Haddad, die türkise Bude ═══════════
const Fa = say("farida");
const FACTS_NEED = 4;
// FOODS[id] = { g: Geschenk-Id, name, price, cust: [Wochentag, von, bis, Platz x] | null, tell: Faridas Satz beim Verraten,
//   love: Satz der Person beim Schenken, dsc: kurze Beschreibung der Kundschaft }
const FOODS = {
  rafa: { g: "g3_chilies", name: "Fresh Chilies", price: 6, cust: [SAT, "10:00", "11:00", 47],
    tell: "\"The boy with the burnt fingers? Saturday, ten o'clock, fresh chilies, the hottest I have. He bites one in front of me to prove something. I don't know what. Fresh, my dear. Never dried.\"",
    love: "\"Fresh! Not dried, fresh!\" Rafa bites the end off one raw and goes red to the ears. \"Perfect. Painful. Perfect.\"" },
  zeynep: { g: "g3_pot_coffee", name: "Pot-Boiled Coffee", price: 7, cust: [SAT, "11:00", "12:00", 47],
    tell: "\"Zeynep. Saturday after the boy with the chilies. Coffee ground as fine as flour, for boiling in the pot the old way. She checks my scale. I let her.\"",
    love: "\"Boiled in the pot. The old way.\" Zeynep tips the cup to look at the grounds. \"Correct. Entirely correct. Thank you, Rowan.\"" },
  noor: { g: "g1_dates_almonds", name: "Dates and Almonds", price: 12, cust: [WED, "16:00", "17:00", 47],
    tell: "\"Noor. Wednesday afternoons, dates and almonds, the good Medjool, never the dry ones. She arranges them in the box herself, like a grandmother. She does it beautifully.\"",
    love: "\"Dates and almonds.\" Noor holds the box very carefully. \"My grandmother puts these out for every guest. You're a guest now. Permanently.\"" },
  priya: { g: "g1_masala_chai", name: "Masala Chai", price: 6, cust: [THU, "16:30", "17:30", 46],
    tell: "\"Priya. Thursday, half past four, chai spice: cardamom, clove, a little black pepper. She says the cafeteria tea is a crime. She is right.\"",
    love: "\"Chai. Real chai, with the cardamom crushed.\" Priya wraps both hands round the cup and closes her eyes. \"Okay. I can survive this island.\"" },
  odalys: { g: "g2_plantains", name: "Ripe Plantains", price: 8, cust: [TUE, "09:00", "10:00", 46],
    tell: "\"Mama Odalys. Tuesday, first thing. She buys my cumin and argues about my plantains: too green, always too green. Ripe, my dear. Black spots. That's what she really wants.\"",
    love: "\"Maduros!\" Mama Odalys weighs the bunch in one hand like a judge. \"Perfect. Black spots. Tonight everybody eats, and you sit on my right.\"" },
  rana: { g: "g1_cardamom_coffee", name: "Cardamom Coffee", price: 6, cust: null,
    tell: "\"From what you tell me? Cardamom coffee. Strong, black, the pods crushed in. Somebody who drinks that is homesick in the mornings and won't say so.\"",
    love: "\"Cardamom!\" Rana breathes it in before she drinks it. \"That's home, at six in the morning. How did you know?\"" },
  felix: { g: "g2_suya_spice", name: "Suya Spice", price: 7, cust: null,
    tell: "\"That one? Suya spice. Peanut, chili, ginger, in a newspaper cone. Somebody who grills on a Sunday and makes everybody wait.\"",
    love: "\"Suya spice! Proper yaji!\" Felix sniffs the cone and laughs out loud. \"Somebody's getting grilled tonight. Not you. Meat. Thank you!\"" },
  imara: { g: "g3_ginger_tea", name: "Ginger Tea", price: 6, cust: null,
    tell: "\"Ginger tea. The strong one, the root, not the dust. For a person who holds everything together and needs something hot to hold in return.\"",
    love: "\"Ginger tea.\" Imara turns the box over to read the label, then smiles slowly. \"The strong kind. For when the world's too much. Thank you.\"" },
  shirin: { g: "g3_cherry_jam", name: "Sour-Cherry Jam", price: 9, cust: null,
    tell: "\"Sour-cherry jam. Tart, dark, a little cloth on the lid. Somebody who misses a kitchen with an aunt in it.\"",
    love: "\"Sour-cherry jam.\" Shirin unscrews the lid and just smells it. \"That's my aunt's kitchen. In a jar. Rowan, honestly...\"" },
  thandi: { g: "g3_rooibos_tin", name: "Rooibos Tin", price: 8, cust: null,
    tell: "\"Rooibos, my dear. Red bush. In a red tin. Somebody who reads detective novels and drinks her tea while it's still too hot.\"",
    love: "\"Rooibos!\" Thandi holds the red tin up like a trophy. \"Proper rooibos. Do you know how long I've been drinking whatever the cafeteria calls tea?\"" },
};
STORY.markt.FOODS = FOODS;
const factsAbout = (s, id) => { const Fs = STORY.facts || {}, r = (s && s.know && s.know.r) || {}; let n = 0; for (const k in r) if (Fs[k] && Fs[k][0] === id && k.indexOf("gw_") !== 0) n++; return n; };
const metP = (id) => (s) => !!(s.flags || {})["met_" + id];
const revealed = (id) => (s) => !!(s.flags || {})["fd_rev_" + id];
const canTell = (id) => (s) => !!FOODS[id].cust || factsAbout(s, id) >= FACTS_NEED;
const REVEAL = (id) => [LEARN("gw_" + FOODS[id].g + "_" + id, "farida_2"), { flag: "fd_rev_" + id },
  NOTE(id, "Farida says the way to [[" + id + "|their]] heart is " + FOODS[id].name.toLowerCase() + ".")];
const DAYN = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
// Kundschaft am Stand (sichtbar zu ihren Einkaufszeiten)
if (VISIT) for (const [id, f] of Object.entries(FOODS)) if (f.cust) VISIT(id, MKT, ["market", f.cust[3], 36], AND(WDAYS(f.cust[0]), H(f.cust[1], f.cust[2])));
const shopping = (s) => Object.keys(FOODS).find(id => FOODS[id].cust && present(id, s, "market")) || null;

TALK("farida", {
  meet: [
    N("Under a teal awning, sacks of spice stand open in rows: rust, ochre, green, black. A small woman with silver-streaked hair under a teal scarf is weighing something on a brass scale, bangles ringing every time the pan dips."),
    Fa("\"Don't sniff every jar, my dear. Tell me what you cook, and I tell you what you need.\"", { alias: "Spice seller in a teal scarf" }),
    Fa("\"Farida Haddad. This is my stall, twenty years. Tell me what people order, and I tell you who they are.\" She looks you up and down. \"You. Toast. Mostly toast.\""),
    LEARN("farida_1"), MET("farida", "Farida Haddad")],
  hello: [
    { w: (s) => !!shopping(s) && metP(shopping(s))(s), n: (s) => "Farida is weighing out " + FOODS[shopping(s)].name.toLowerCase() + " for [[" + shopping(s) + "|a customer]], talking the whole time.", t: "\"One moment, my dear. Regulars first. Always regulars first.\"" },
    { w: (s) => !!shopping(s), n: "Farida is serving a customer you don't know yet, bangles ringing.", t: "\"One moment, my dear.\"" },
    { n: "Farida looks up from the scale and smiles with her eyes.", t: "\"My dear. Who did you eat with today? Tell me everything.\"" }],
  head: Object.keys(FOODS).filter(id => FOODS[id].cust).map(id => Object.assign({}, { when: (s) => present(id, s, "market") && metP(id)(s) && !revealed(id)(s),
    run: (s) => { const k = "gw_" + FOODS[id].g + "_" + id; s.know = s.know || { r: {}, n: {} }; s.know.r = s.know.r || {}; if (s.know.r[k] == null) s.know.r[k] = s.day; s.flags["fd_rev_" + id] = true;
      s.notes = s.notes || {}; const a = (s.notes[id] = s.notes[id] || []), t = "Buys " + FOODS[id].name.toLowerCase() + " from Farida at the market on " + DAYN[FOODS[id].cust[0]] + "s."; if (a.indexOf(t) < 0) a.push(t); } })),
  topics: [
    TOPIC("fd_regulars", "\"Who are your regulars?\"", [
      Fa("\"My regulars.\" She counts on her fingers, bangles ringing. \"Tuesday, first thing, Mama Odalys. Wednesday afternoon, Noor. Thursday, half past four, Priya. Saturday, ten, the boy with the burnt fingers, Rafa. Eleven, Zeynep, who checks my scale.\""),
      Fa("\"I remember what every one of them buys. And what they really want, which is not always the same thing.\""),
      LEARN("farida_1")], { repeat: false }),
    TOPIC("fd_tell", "Tell her about someone you know.", [
      Fa("\"Tell me. What do they talk about, what do they hate, what do they do with their hands. I tell you what they eat.\""),
      { choice: [
        ...Object.keys(FOODS).map(id => ({ text: "\"Let me tell you about [[" + id + "|someone]].\"", when: (s) => metP(id)(s) && !revealed(id)(s), steps: [
          ME("\"Let me tell you about [[" + id + "|someone]].\""),
          { when: (s) => !!FOODS[id].cust, text: "Before you've got three words out, Farida is nodding." },
          { when: (s) => !FOODS[id].cust && factsAbout(s, id) >= FACTS_NEED, text: "You tell her what you know: the habits, the hates, the way [[" + id + "|they]] hold a cup. Farida listens with her eyes half closed, the way other people listen to music." },
          { when: canTell(id), say: "farida", text: FOODS[id].tell },
          ...REVEAL(id).map(st => Object.assign({}, st, { when: canTell(id) })),
          { when: (s) => !canTell(id)(s), say: "farida", text: (s) => factsAbout(s, id) ? "\"That's a start, my dear. A start is not a recipe. Come back when you know more about [[" + id + "|them]]: what they love, what they can't stand, what they do when nobody's watching.\""
            : "\"You've met [[" + id + "|them]], and that is all you've got? Get to know them. Then come back, and I'll tell you what to bring.\"" }] })),
        { text: "\"Never mind.\"", steps: [ME("\"Never mind.\""), Fa("\"Whenever you're ready. Everybody eats something.\"")] }] }],
      { repeat: true, noEcho: true, hint: "Gift", time: 5, when: (s) => Object.keys(FOODS).some(id => metP(id)(s) && !revealed(id)(s)) }),
    TOPIC("fd_buy", "Buy something for someone.", [
      Fa("\"For whom, my dear? Tell me, and I wrap it properly. Food is a gift only when it's wrapped.\""),
      { choice: [
        ...Object.keys(FOODS).map(id => { const f = FOODS[id];
          return BUY(f.name + " for [[" + id + "|someone]]. (" + f.price + " Smug Coins)", f.price, [GET(f.name), Fa("\"Wrapped. Give it with both hands. It matters.\"")], { when: (s) => revealed(id)(s) && (s.coins || 0) >= f.price }); }),
        O("\"Nothing today.\"", [Fa("\"Nothing today. Tomorrow you'll be hungry. Everybody comes back.\"")])] }],
      { repeat: true, noEcho: true, hint: "Shop", time: 2, when: (s) => Object.keys(FOODS).some(id => revealed(id)(s)) }),
    TOPIC("fd_ground", "\"Do you have any ground cinnamon?\"", [
      Fa("\"Ground?\" The bangles stop. \"Pre-ground? In my house? Never.\" She holds up a stick of cinnamon like a conductor's baton. \"You grind it when you need it. Before that, it sleeps. Ground, it dies in a week.\""),
      LEARN("farida_3", "farida_dislike_1"), DOWN("farida", "Asked for pre-ground spice")]),
    TOPIC("fd_sniff", "Go along the table smelling every jar.", [
      N("You lift the lid of the first jar. Then the second. Then the third. Somewhere around the seventh, you feel Farida's eyes on the back of your neck."),
      Fa("\"Seven jars, my dear. And in your hand, how many coins? Nose shoppers. They sniff, they sigh, they buy nothing. Like a cat in a fish shop.\""),
      LEARN("farida_dislike_2"), DOWN("farida", "Smelled everything, bought nothing")], { noEcho: true }),
    TOPIC("fd_exotic", "\"It all smells so exotic.\"", [
      Fa("\"Exotic.\" She sets the scoop down. \"It's cumin, my dear. Half the world has it in the cupboard. My mother had it in the cupboard. It's only exotic to people with very small cupboards.\""),
      LEARN("farida_dislike_3"), DOWN("farida", "Called her spices exotic")]),
    TOPIC("fd_sunday", "\"What do you do on Sundays?\"", [
      Fa("\"Sundays, tawla with Dr. Aydın. On his counter, between the cough drops. I am three hundred and six games ahead. He says two hundred and ninety. He is wrong.\""),
      Fa("\"I keep the score on the inside of my cupboard door. In pen.\""),
      LEARN("farida_4", "farida_like_4"), REL("farida", "yusuf")]),
    TOPIC("fd_flask", "\"Is that Merrick's flask on your scale?\"", [
      Fa("\"Cardamom coffee, at nine. Twenty years. Otherwise his voice goes at eleven and then the whole square has to listen to him whisper. Nobody wants that.\""),
      Fa("\"He also lies about the boxes. Only a little. I tell him every time. He likes it.\""),
      LEARN("farida_5", "merrick_5"), REL("farida", "merrick")]),
    TOPIC("fd_missing", "\"Do you notice when somebody doesn't come?\"", [
      Fa("\"Always.\" She doesn't even pause. \"Old Tamsin stopped coming for her saffron in March. I took it up to her door. She had been ill and did not want to say. People don't say. You have to notice.\""),
      Fa("\"You noticed I'd notice. That's a good thing in a person, my dear.\""),
      LEARN("farida_like_2"), UP("farida", "Asked about the regulars who don't come")], { when: AFF_("farida", 2) }),
    TOPIC("fd_mint", "Bring her a sprig of mint from the herb seller across the square.", [
      { coins: -2 },
      Fa("\"Fresh mint!\" She crushes a leaf between her fingers and holds it under her nose with her eyes closed. \"Ah. Now that's a morning.\""),
      LEARN("farida_like_3"), UP("farida", "Brought her fresh mint")], { noEcho: true, when: (s) => (s.coins || 0) >= 2 }),
    TOPIC("fd_secret", "\"You never taste anything before you sell it.\"", [
      N("Farida's hands stop on the scale. She takes a jar of cumin, lifts the lid and smells it, slowly, before she answers."),
      Fa("\"Eight years ago, a fever. When it went, it took the taste with it. Salt, sugar, nothing. It never came back.\""),
      Fa("\"I mix by smell. By memory. And by watching faces, my dear. When I tell you what somebody loves, I'm not tasting it. I'm reading it off them.\" She puts the lid back on. \"Nobody knows. My customers would never trust me again.\""),
      LEARN("farida_secret", "farida_fear"), AFF("farida", 2, "Kept her secret"), NOTE("farida", "Lost her sense of taste to a fever eight years ago. She mixes by smell and by watching faces.")],
      { when: AFF_("farida", 6), noEcho: true }),
  ],
  chat: [
    "\"Tell me what they order, and I tell you who they are.\"",
    "\"Pre-ground? In my house? Never.\"",
    "\"Taste is memory, my dear. Everything else is salt.\"",
    { t: "\"My dream, my dear? Every person on this island, and the one taste that makes them close their eyes.\"", learn: LEARN("farida_want") },
    "\"Who did you eat with today? Tell me everything.\""],
  bye: "\"Thank you, Farida.\""
});
GIFT("farida", { love: { flower: [4, ["\"A pressed flower.\" She holds it to her nose, eyes closed, for a long moment. \"Still there. A little. Thank you, my dear. You don't know what that means.\""], LEARN("farida_like_3")] } });
DUEL("farida", { never: true, no: "\"Cards? No, my dear. Tawla. Sundays, with Dr. Aydın, for the right to gloat. Cards I leave to Merrick, and look what it did to his voice.\"" });
SMALL("farida", { coins: ["\"Your change. You walked off without it. I remember everything, my dear.\""], thing: ["\"Something from under the counter. For you. Don't argue.\""] });

// ── Lieblingsessen schenken (Option in der Gesprächshülle der Person; ein Geschenk am Tag wie bei Trinkets) ──
STORY.talkExtra = STORY.talkExtra || [];
STORY.talkExtra.push((id) => {
  const f = FOODS[id]; if (!f) return [];
  const low = f.name.toLowerCase();
  return [{ text: "Give [[" + id + "|them]] the " + low + ".", hint: "Gift",
    when: (s) => !!(s.flags || {})["met_" + id] && ((s.items || {})[f.name] || 0) > 0 && (s.vars || {})["gift_day_" + id] !== s.day && !(s.flags || {})["follow_" + id],
    steps: [
      N("You hold out the " + low + ", wrapped the way Farida wrapped it."),
      { run: (s) => { s.items[f.name] = Math.max(0, (s.items[f.name] || 0) - 1); if (!s.items[f.name]) delete s.items[f.name];
        s.vars["gift_day_" + id] = s.day; s.vars.gifts_given = (s.vars.gifts_given || 0) + 1; s.flags["gift_" + id + "_" + f.g] = true;
        (s.giftLog = s.giftLog || []).push([f.g, id, s.day, "love"]); if (s.giftLog.length > 60) s.giftLog.shift(); } },
      { say: id, text: f.love },
      AFF(id, 3, "Loved the " + low + " you gave"), NOTE(id, "Lit up at the " + low + " you gave."),
      Object.assign(AFF(id, 1, "Ginger biscuits: a warmer thank-you"), { when: (s) => !!FD.snackOn && FD.snackOn(s, "ginger") }),
      { when: (s) => !!FD.snackOn && FD.snackOn(s, "ginger"), run: (s) => { s.snack.spent = true; } },
      { time: 3 }] }];
});
})(defineWorld, defineScene);
</script>
