<script>/* 94-town-c.js */
// STADTFIGUREN, Hafen: Ox (Fischauktion), Hob (Tackle & Hardware), die Kalloway-Schwestern Ada, Bess und Constance (Kai),
// Ms. Ashby (Hafenmeisterin), Old Tamsin (Bank), Greta (Holm Photographic), Marisol (Noodle Bar). Rahmen: 94-town-0.js.
// Aufgaben (Flags t8_*):
//   Ox: kauft Rowans Fänge (Fische aus PPSPR.items, cat/kind fish; Preis nach Seltenheit); Noten vom Proprietor → sein Geheimnis.
//   Hob: Paket von Clementine („Parcel for Hob“); Lötzinn („Solder Wire“) für Gus (94-town-d.js); Geheimnis ab Zuneigung 5.
//   Kalloways und Greta und Bürgermeister: Adas Geheimnis (t8_ada_secret) → Greta sucht im Archiv ihres Vaters (t8_greta_search, zwei
//     Tage) → zwei Abzüge „Tournament Photograph“: einer für Constance, einer für die Tafel (94-town-b.js, Augustin).
//   Old Tamsin: Brams Brot („Bench Loaf“) → t8_tamsin_loaf (Bram dankt, 94-town-a.js).
//   Marisol und László (94-town-d.js): Geheimnis (Zuneigung 5) → László gibt Rowan die alten Hüllen („László's Old Sleeves“) für sie.
(function (world, scene) {
const T = STORY.town8;
const { F, NF, ME, O, UP, DOWN, TOPIC, TALK, GIFT, CARDS, DUEL, SMALL, BUY, HAS, GET, TAKE, AFFD, DOW, SAT, SUN } = T;
const say = (id) => (text, o) => Object.assign({ say: id, text }, o || {});
const N = (text, o) => Object.assign({ text }, o || {});
const AFF_ = (id, n) => (s) => AFFD(s, id) >= n;

// ═══════════ Tomasz „Ox“ Wierzbicki, Fischauktion (Runde 7: nachmittags in der Räucherei, fishers_row__4) ═══════════
{ const X = say("tomasz");
const PRICE = { common: 4, uncommon: 8, rare: 15, legendary: 40 };
const FISH = () => { const it = (typeof window !== "undefined" && window.PPSPR && window.PPSPR.items) || {}; const o = {};
  for (const v of Object.values(it)) if (v && (v.kind === "fish" || v.cat === "fish") && v.name) o[v.name] = PRICE[v.rarity] || 4; return o; };
const CATCH = (s) => { const f = FISH(); return Object.keys(s.items || {}).filter(k => f[k] && s.items[k] > 0); };
TALK("tomasz", {
  meet: [
    N("Under the fish market roof a huge man in a rubber apron and rubber boots is ringing a hand bell over a trestle of ice. His cap is on the back of his head; his voice is on the back of everyone else's."),
    X("\"FOURTEEN-FOURTEEN-who'll-give-fif- SOLD to the gull!\" The gull does not pay. \"Wrong bird. Again.\"", { alias: "Auctioneer with a bell" }),
    X("\"Ox. Tomasz Wierzbicki, but Ox. Fish auction, five till eleven. You catch it, I buy it. You don't catch it, you're a tourist.\""),
    LEARN("tomasz_1", "tomasz_2"), MET("tomasz", "Tomasz \"Ox\" Wierzbicki")],
  hello: [
    { w: (s) => s.minutes < 420, n: "It is barely past dawn. The ice steams. Ox is already hoarse.", t: "\"EARLY! Good! Early birds get the cod. Late birds get the gulls' leftovers.\"" },
    { w: T.ON(/^fishers_row__4$/), n: "In the smokehouse on Fishermen's Row the air is thick and golden. Ox is hanging split mackerel on the racks with enormous delicacy.", t: "\"Smoke! Smoke is a fish's second chance. Like a rematch.\"" },
    { w: F("t8_ox_secret"), n: "Ox gives you a nod with the bell, very small, as if it might ring by itself.", t: "\"Hah. You. The man who brings paper. Good catch today? Good. Shh.\"" },
    { n: "Ox is bellowing numbers at a crate of mackerel.", t: "\"TWELVE-twelve-twelve- you! Selling or buying? Neither? Then stand in the gulls' way.\"" }],
  topics: [
    TOPIC("ox_sell", "Sell your catch.", [
      { run: (s) => { const f = FISH(), fb = STORY.food && STORY.food.fishBonus ? STORY.food.fishBonus(s) : 0; let sum = 0, n = 0; for (const k of CATCH(s)) { sum += (f[k] + fb) * s.items[k]; n += s.items[k]; delete s.items[k]; }   // fb: Stroopwafel/Salz-Eis (96-food.js)
        s.coins = (s.coins || 0) + sum; s.vars.t8_ox_last = sum; s.vars.t8_ox_fish = ((s.vars || {}).t8_ox_fish || 0) + n; } },
      X((s) => "\"Look at this, look at this, who'll give me- I'LL give me. " + WORDS(s.vars.t8_ox_last || 0).replace(/^./, c => c.toUpperCase()) + " for the lot. SOLD. To me. To you. Money!\""),
      N("He slaps the coins into your palm with a wet hand.")], { repeat: true, noEcho: true, hint: "Sell", time: 4, when: (s) => CATCH(s).length > 0 }),
    // Räucherei (96-food.js): nachmittags in fishers_row__4; rohen Fisch abgeben, am nächsten Tag geräuchert abholen und verkaufen
    TOPIC("ox_smokehouse", "\"What's in the shed that smells like a campfire?\"", [{ scene: "fd_smoke_intro" }], { when: (s) => s.minutes >= 720 }),
    TOPIC("ox_smoke", "Talk about the smoker.", [{ scene: "fd_smoke" }], { repeat: true, noEcho: true, hint: "Smoke", time: 3, when: (s) => !!(STORY.food && STORY.food.smokeTopic && STORY.food.smokeTopic(s)) }),
    TOPIC("ox_sharks", "\"Is it true sharks never sleep?\"", [
      X("\"Wrong. Sharks do not sleep. Sharks SCHEME.\""),
      { choice: [
        O("\"Actually, I read that some sharks rest on the bottom.\"", [X("\"WRONG.\" He is delighted. \"Who told you that, a book? Books never caught a shark. I argue with books all day.\" He means it as a compliment."), LEARN("tomasz_like_3"), UP("tomasz", "Argued with him about sharks")]),
        O("\"Fair enough.\"", [X("\"Fair enough? FAIR ENOUGH? You give up too easy. Fish can smell that.\"")])] }]),
    TOPIC("ox_gulls", "\"Do the gulls bother you?\"", [
      X("\"BOTHER?\" The bell rings by itself in his fist. \"Gulls are thieves with wings. Thieves with bad manners. I sold one a cod once by accident. It never paid. It came back for interest.\""),
      LEARN("tomasz_4", "tomasz_dislike_1")]),
    TOPIC("ox_patter", "\"I can't understand a word of the auction.\"", [
      X("\"Nobody can. Only locals. Fourteen-fourteen-who'll-give means fourteen. SOLD means sold. Everything else is music.\""),
      LEARN("tomasz_3"),
      { choice: [
        O("\"I'm vegetarian, actually, so I'm just watching.\"", [X("\"Vegetarian.\" He looks at you as if you'd said you were a gull. \"At MY stall.\" He turns back to the ice. Loudly."), LEARN("tomasz_dislike_2"), DOWN("tomasz", "Mentioned being vegetarian at the stall")]),
        O("\"Teach me the patter.\"", [X("\"FIVE-five-five-who'll-give- you try.\" You try. \"Terrible. Again tomorrow. Early.\""), LEARN("tomasz_like_1"), UP("tomasz", "Tried the patter")])] }]),
    TOPIC("ox_deck", "\"Do you play cards, Ox?\"", [
      X("\"Big Heroes, fish, headbutts. At auction speed. GOING ONCE, GOING TWICE.\" He slaps the trestle. \"Gone.\""),
      DECK("tomasz"), LEARN("tomasz_deck")]),
    TOPIC("ox_secret", "Hand him the brown-paper parcel of sheet music from the pawn shop.", [
      TAKE("Sheet Music"),
      N("Ox looks at the parcel. He looks over his shoulder, at the gulls, at the auction, at nobody. Then he tears off one corner of the paper, very carefully, and reads the name: Chopin."),
      X("\"Who told you.\" Not a question, and very quiet, for him. \"The sexton. No. The sexton doesn't talk. Then nobody. Then you GUESSED.\""),
      X("\"Nights. In the church. Ezekiel leaves the side door open. My mother played. I play badly. The church doesn't mind.\" He tucks the parcel inside his apron, against his chest. \"The fish market doesn't need to know Ox plays nocturnes.\""),
      LEARN("tomasz_x_plays_piano"), { flag: "t8_ox_secret" }, AFF("tomasz", 4, "Brought him sheet music, wrapped"),
      NOTE("tomasz", "Plays the church piano at night; Ezekiel leaves the side door open. You brought him Chopin, wrapped so nobody saw.")], { when: HAS("Sheet Music"), noEcho: true }),
  ],
  chat: [
    "\"FOURTEEN-FOURTEEN-who'll-give-fif- SOLD!\"",
    "\"Early birds get the cod.\"",
    "\"Wrong. Whatever you were about to say about fish: wrong.\"",
    { t: "\"Late sellers. They bring me yesterday's fish and today's excuses.\"", learn: LEARN("tomasz_dislike_3") },
    "\"Good catch is a good catch. Small catch is a small catch. Both are money.\""],
  bye: "\"See you, Ox.\""
});
GIFT("tomasz", { love: {
    shell: [3, ["\"A shell! Empty.\" He holds it to his ear. \"Hear that? That's the sea saying 'sold'.\""], LEARN("tomasz_like_2")],
    key: [4, ["\"A key.\" He turns it over, gently for such a big hand. \"Old. Like a church key.\" He puts it in his apron pocket and says nothing else, which is the loudest thing he's ever said."]] },
  hate: { feather: [-1, ["\"A FEATHER. From a GULL.\" He holds it like evidence. \"Are you working for them?\""], LEARN("tomasz_dislike_1")] } });
CARDS("tomasz", {
  tiers: { low: ["\"For me? SOLD! To me! For nothing! Best deal today!\""], mid: ["\"Good card. GOOD card. Who'll give me twenty for- no. Mine.\""],
    high: ["\"You're giving me THIS? You're a bad auctioneer. I love you.\""], top: ["\"...Going once.\" Very quiet. \"Going twice.\" A pause. \"Kept.\""] },
  key: { "Strong Ox Headbutt": "\"OX HEADBUTT. It's me. It's a card of me.\"", "Market Crash": "\"Market Crash! Every Saturday at eleven, when the gulls get the leftovers.\"", "Land Sharks": "\"Land Sharks. See? SCHEMING.\"" },
  hero: { "Bill, the Angry Auctioneer": "\"Bill! An auctioneer! Angry! Finally, someone tells the truth about the job.\"" },
});
DUEL("tomasz", { need: 1, yes: "\"A game! Going once! Going twice! SIT!\"", no: "\"Auction's on! Fish don't sell themselves! Actually they do. With me.\"",
  win: "\"SOLD! To the student! For the whole game!\"", lose: "\"GOING ONCE, GOING TWICE, GONE! Ha!\"" });
SMALL("tomasz", { card: ["\"Some fisherman paid in cards. Cards I don't need. You need.\""], coins: ["\"Commission! You stood near the good fish. That counts.\""], thing: ["\"Found in a net. Not a fish. Yours.\""] });
// Ortsfassung (T.placeTalk): die Grundfassung spielt morgens in der Fischauktion; nachmittags in der Räucherei ein eigenes Gespräch
STORY.talkHome.tomasz_day2 = ["fish_market"];
T.placeTalk("tomasz", "w_smokehouse", {
  intro: [N("In the smokehouse on Fishermen's Row the air is thick, golden and warm. Ox is hanging split mackerel on the racks with enormous delicacy for such enormous hands.")],
  main: [
    X("\"Afternoon! Auction's done at eleven. Then whatever didn't sell comes here and gets a better price tomorrow.\" He slaps a rack. \"Smoke is patience you can eat.\""),
    X("\"Oak chips. Not pine. Pine makes a fish taste like a Christmas tree. Who says pine, I throw out.\""),
    { choice: [
      O("\"How long does a mackerel take?\"", [X("\"Overnight. In tonight, out in the morning, gold all the way through.\" He holds one up to the light like a jeweler. \"Fast things are for the auction. Slow things are for here.\"")]),
      O("Toss the gull on the roof a scrap of fish skin. It looks hungry.", [
        N("The gull takes it before it lands. Ox turns round very slowly."),
        X("\"You FED it.\" The voice of a man betrayed. \"Now it knows. Now it tells the others. Tomorrow there are forty.\""),
        LEARN("tomasz_dislike_1"), DOWN("tomasz", "Fed a gull at the smokehouse")]),
      O("\"Pine's fine, surely? Smoke is smoke.\"", [
        X("\"SMOKE IS SMOKE?\" He is overjoyed. \"Come here. Smell this. Now smell THIS.\" Two chips under your nose, one after the other. \"Tell me again smoke is smoke.\""),
        N("You argue. He argues louder. Ten minutes later neither of you has given an inch, and he is grinning like a man who has sold a cod for twice its weight."),
        LEARN("tomasz_like_3"), AFF("tomasz", 2, "Argued with him about smoke")])] }],
  hello: [
    { w: F("t8_ox_secret"), n: "Ox nods at you through the smoke, very small, as if the nod might ring by itself.", t: "\"Hah. You. Shh. Smell that? Oak.\"" },
    { n: "Ox is turning the racks one by one, like the pages of a book.", t: "\"Back again! Oak, not pine. Remember it.\"" }]
});
}

// ═══════════ Hob Penhallow, Tackle & Hardware ═══════════
{ const Hb = say("hob");
TALK("hob", {
  meet: [
    N("In front of Penhallow's Tackle & Hardware an old fisherman with a full white beard and oilskins is mending a lantern, a cold pipe clamped in his teeth. One of his eyes is glass, and very blue, and slightly too large."),
    Hb("\"Caught a shark here once. With a spoon. Hungry spoon.\"", { alias: "Old fisherman with a glass eye" }),
    Hb("\"Hob Penhallow. Rods, nets, lanterns, a metal detector that loves bottle caps. And this is Nelson.\" He taps the glass eye with the pipe stem. \"Nelson's never wrong. Nelson's glass.\""),
    LEARN("hob_1", "hob_3"), MET("hob", "Hob Penhallow")],
  hello: [
    { w: (s) => DOW(s) === SUN, n: "On a Sunday morning, Hob sits on the harbor wall with a line in the water and his eye closed. The glass one stays open.", t: "\"Shh. Nelson's on watch.\"" },
    { w: F("t8_hob_secret"), n: "Hob raises the cold pipe to you, like a salute.", t: "\"Ah, the lad who knows. Nelson says hello. Nelson always says hello.\"" },
    { n: "Hob is untangling a line with infinite slowness.", t: "\"Patience is bait for the sea. And for people. Afternoon.\"" }],
  topics: [
    TOPIC("hob_tale", "\"Tell me a story, then.\"", [
      Hb("\"Kraken. Off Gull Rock. 'Bout as wide as the church. I hit it with an oar and it apologized.\""),
      { choice: [
        O("\"Really? What did it say?\"", [Hb("\"Said 'sorry, Mr. Penhallow'. Polite, krakens. People don't know that.\"" ), N("He's beaming. You have made an old man very happy."), LEARN("hob_4", "hob_like_2"), UP("hob", "Believed his kraken story")]),
        O("\"That's obviously made up.\"", [Hb("\"Forty percent made up.\" Unbothered. \"You pick which forty.\""), LEARN("hob_4")])] }]),
    TOPIC("hob_lesson", "\"Could you teach me to fish?\"", [
      Hb("\"Course. Lesson one: wait. Lesson two: wait more. Lesson three: Nelson says it'll bite at dusk.\""),
      Hb("\"Don't you go buying that plastic bait from the mainland. Fish aren't stupid. They read the label.\""),
      LEARN("hob_2", "hob_dislike_3", "hob_like_1")]),
    TOPIC("hob_hedda", "\"Hedda from the Academy says fishing's cruel to the birds.\"", [
      Hb("\"Hedda.\" He sucks the cold pipe. \"Lovely girl. Wrong about everything. The cormorants and me have an arrangement.\""),
      { choice: [
        O("\"She's got a point about the lines, though.\"", [Hb("\"Hmph.\" He looks at his tangled line for a long time. \"...She's got a point about the lines.\" He doesn't sound happy about it."), LEARN("hob_dislike_1"), DOWN("hob", "Sided with Hedda")]),
        O("\"Maybe the two of you should go out on the water together.\"", [Hb("\"Ha! She'd count every bird and I'd count none and we'd both come home happy.\""), UP("hob", "Suggested a truce with Hedda")])] }], { when: F("met_hedda") }),
    TOPIC("hob_solder", "\"Do you sell solder wire? Gus at the arcade is out.\"", [
      Hb("\"Gus. Always out of solder. Always in the middle of a 'she'.\" He finds a reel under the counter. \"Three Smug Coins. Tell him Nelson says hello.\""),
      { choice: [
        BUY("Buy a reel of solder wire. (3 Smug Coins)", 3, [GET("Solder Wire"), Hb("\"Mind, it's sharp at the end.\"")]),
        O("\"Not right now.\"", [Hb("\"He'll keep. He's soldered worse.\"")])] }], { when: F("t8_gus_solder"), noEcho: true }),
    TOPIC("hob_parcel", "Hand him the parcel from the post office.", [
      TAKE("Parcel for Hob"),
      N("He shakes it beside his ear. It rattles. He unwraps it with a fishing knife, unhurried, and out rolls a small velvet box. Inside, on a cushion: a glass eye. Very blue. Slightly too large."),
      Hb("\"NELSON THE SECOND.\" He holds it up to the light. \"Spare. Ordered him two winters ago. Thought the post had drowned him.\""),
      Hb("\"No return address, eh? Clementine'll have had kittens. Good. Here.\" He presses a lure into your hand. \"For your trouble. Hand-tied. Fish can't resist it. Forty percent of them.\""),
      { coins: 6 }, AFF("hob", 2, "Brought Nelson the Second"), AFF("clementine", 1, "Delivered the parcel to Hob"), { flag: "t8_hob_parcel" }], { when: HAS("Parcel for Hob"), noEcho: true }),
    TOPIC("hob_deck", "\"Do you play?\"", [
      Hb("\"Tall Tales! Sharks, pirates and nets. Mostly a story. Sometimes it wins, and then it's a better story.\""),
      DECK("hob"), LEARN("hob_deck")]),
    TOPIC("hob_secret", "\"How did you really lose the eye?\"", [
      N("Hob takes the cold pipe out of his mouth. It's the first time you've seen him without it."),
      Hb("\"Shark.\" A long pause. \"...Every lad on this island asks. I tell 'em shark. Bigger every year.\""),
      Hb("\"Truth is, I fell off the lighthouse gallery, the winter old Grieve's father had his bad chest and somebody had to clean the lamp. Hit the rail on the way down. Silas found me. Silas never told. Not once, not to anybody.\""),
      Hb("\"So you keep it, too. A man's allowed his shark.\""),
      LEARN("hob_x_lighthouse_fall"), { flag: "t8_hob_secret" }, AFF("hob", 2, "Heard the true story of the eye"),
      NOTE("hob", "Lost his eye falling from the lighthouse gallery, not to a shark. Silas Grieve found him and never told.")], { when: AFF_("hob", 5), noEcho: true }),
  ],
  chat: [
    "\"Had a lobster follow me home once. Knocked and everything. Forty percent true, that.\"",
    "\"Nelson doesn't like the look of that cloud. Nelson's looking the other way, but he doesn't like it.\"",
    "\"Sold a net this morning. Biggest thing I've let get away all week.\"",
    "\"Mermaids knit, you know. Lace, on the bottom of the bay. Nobody believes an old man about lace.\"",
    { t: "\"Tangled line's the devil's knitting.\"", learn: LEARN("hob_dislike_2") },
    { t: "\"A cold pipe. Gave up the tobacco years ago. Kept the pipe. Keeps my mouth busy between stories.\"", learn: LEARN("hob_like_3") }],
  bye: "\"Thanks, Hob.\""
});
GIFT("hob", { love: {
    feather: [4, ["\"Now THAT'S a feather for a fly.\" He's already winding thread round it. \"Hand-tied. Fish can't resist it. Thirty percent of them. Forty.\""]],
    compass: [3, ["\"A compass! Needle's off by two degrees. Same as me. We'll get on.\""]] },
  hate: { flower: [0, ["\"A pressed flower.\" He holds it at arm's length, as he might a jellyfish. \"For... Nelson? Nelson doesn't smell, lad.\""]] } });
CARDS("hob", {
  tiers: { low: ["\"Ha! A card for the old man. Goes in the story.\""], mid: ["\"Now that's a good card. That's a forty-percent-true card.\""],
    high: ["\"That's a hundred percent good card, that is. Hundred percent. Rare for me.\""], top: ["\"...I'll tell people I won it off a kraken. Thank you, lad. Really.\""] },
  key: { "Excavator Bucket": "\"Excavator Bucket! Dug up a treasure once with one of these. Forty percent of a treasure.\"", "Aquanian Orkallion": "\"An Orkallion! Saw one off Gull Rock. Nelson saw it first.\"" },
  hero: { "Monsieur Pete, the Booty Raider": "\"Monsieur Pete! Old pirate. Owes me money. In the story.\"", "Blackstache, Scourge of the Pixel Seas": "\"Blackstache! Look at that beard. Nearly as good as mine.\"" },
});
DUEL("hob", { need: 1, yes: "\"A game! Sit. I'll tell you a story while I lose.\"", no: "\"Not now, lad, the tide's turning.\"",
  win: "\"Ha! Beat by a lad. That's going in the story. Bigger every year.\"", lose: "\"Hungry spoon, lad. Hungry spoon.\"" });
SMALL("hob", { card: ["\"Found in a crab pot. Card, not crab. Yours.\""], coins: ["\"Change from the bait tin. Nelson says you're owed.\""], thing: ["\"Off the beach. Metal detector loved it. I don't.\""] });
}

// ═══════════ Die Kalloway-Schwestern (Runde 7: am Netzgrün in Fishermen's Row; Wohnsitz Kalloway Cottage, fishers_row__6) ═══════════
{ const Ad = say("ada"), Be = say("bess"), Co = say("constance");
const KAL_MEET = (first) => [
  N("On the Net Green in Fishermen's Row three very old women sit side by side on a long bench, nets across their knees, needles flying: blue headscarf, red headscarf, green headscarf. A backgammon board sits on an upturned crate between them."),
  Be("\"Sit. Hold this. No, the other end.\"", { alias: "Old woman in a red headscarf" }),
  Ad("\"Your grandmother? Sat right there. Same bench. Same lie.\"", { alias: "Old woman in a blue headscarf" }),
  Co("\"Leave him be.\"", { alias: "Old woman in a green headscarf" }),
  Ad("\"Ada. Youngest.\""), Be("\"Bess. Middle.\""), Co("\"Constance.\" She does not say eldest. She does not need to."),
  LEARN("ada_1", "bess_1", "constance_1"), MET("ada", "Ada Kalloway"), MET("bess", "Bess Kalloway"), MET("constance", "Constance Kalloway")];
const KAL_HELLO = [
  { w: (s) => DOW(s) === SAT, n: "The Kalloways have Zeynep from the Academy at the backgammon board. A small heap of fish sits beside the crate: the stakes.", t: "\"Saturday. Backgammon for fish. Sit quiet or go away.\"" },
  { w: F("t8_mayor_plaque"), n: "The three sisters look up from their nets at once.", t: "\"There he is. The boy who got it written down.\"" },
  { n: "Three pairs of hands mend three nets without anyone looking at them.", t: "\"Afternoon.\"" }];
const GOSSIP = TOPIC("kal_gossip", "\"Tell me something about the island.\"", [
  Ad("\"The mayor's father gave a speech in nineteen-sixty that lasted until it got dark. It was a Tuesday.\""),
  Be("\"It was raining, so Thursday.\""), Co("\"Tuesday.\""),
  LEARN("ada_2", "ada_habit", "constance_habit", "ada_like_3"),
  { choice: [
    O("\"Was it a good speech?\"", [Ad("\"Ha!\" Bess laughs so hard she drops three stitches. Constance does not laugh, but one corner of her mouth goes."), UP("ada", "Enjoyed the gossip"), UP("bess", "Enjoyed the gossip")]),
    O("\"Ada's the youngest, so she'd remember best.\"", [Ad("\"The YOUNGEST.\" She is seventy-nine. \"I'll have you know I was born exactly as long ago as I needed to be.\""), LEARN("ada_dislike_2"), DOWN("ada", "Called her the youngest")])] }]);
const TEA = TOPIC("kal_tea", "Fetch the three of them a pot of fresh tea from the café.", [
  { coins: -3 },
  N("You come back with a pot from Café Cantrip and three mismatched cups. The needles stop, which you suspect is a great honor."),
  Be("\"Fresh! Not stewed! A boy who knows tea.\""), Ad("\"Inês made it strong. Good.\""), Co("\"Thank you.\""),
  LEARN("ada_like_2", "bess_like_2", "constance_like_2"), AFF("ada", 1, "Brought fresh tea"), AFF("bess", 1, "Brought fresh tea"), AFF("constance", 1, "Brought fresh tea")], { when: (s) => (s.coins || 0) >= 3, noEcho: true, time: 15 });
const MAYOR = TOPIC("kal_mayor", "\"What do you all think of the mayor?\"", [
  Ad("\"That hat.\""), Be("\"That chain.\""), Co("\"That breakwater.\""),
  LEARN("ada_4", "ada_dislike_1", "bess_dislike_1", "constance_dislike_1")]);
const ZEY = TOPIC("kal_zeynep", "\"You know Zeynep from the Academy?\"", [
  Be("\"Zeynep! Best backgammon player on the island under eighty.\""), Ad("\"She takes our fish.\""), Co("\"She earns them.\""),
  LEARN("ada_3", "constance_4", "ada_like_1", "bess_like_1", "constance_like_1")], { when: F("met_zeynep") });

TALK("ada", { meet: KAL_MEET("ada"), hello: KAL_HELLO, topics: [GOSSIP, TEA, MAYOR, ZEY,
  TOPIC("ada_backgammon", "\"Do you play cards too, Ada?\"", [
    Ad("\"Cards!\" She snorts. \"Cards are for people who can't count pips. I play backgammon. Constance plays cards. Bess plays with spiders.\""),
    LEARN("ada_x_backgammon_only")]),
  TOPIC("ada_secret", "\"Ada, you keep looking at Constance like you want to say something.\"", [
    N("Ada waits until Constance has gone to rinse a net at the steps. Then she leans in, needle still moving."),
    Ad("\"She won it. The town's rummy tournament. Sixty-five years ago, long before this game of yours. First woman ever. Beat a boy from up the hill in the final, three games straight.\""),
    Ad("\"And nobody wrote it down. The book in the town hall has a gap that year. They said the ink ran out. The ink didn't run out. They didn't want a fisherman's daughter in the book.\""),
    Ad("\"She says it's the town's problem, not hers.\" Ada's needle stabs the net. \"It's MY problem. I still mind. Somebody ought to have a picture. Old Holm took everybody's picture in those days.\""),
    LEARN("ada_x_constance_win", "constance_x_won_tournament"), { flag: "t8_ada_secret" }, AFF("ada", 2, "Listened about Constance's win"),
    NOTE("ada", "Constance won the town's rummy tournament sixty-five years ago and nobody recorded it. Ada still minds. Old Holm, Greta's father, may have taken a photograph.")], { when: AFF_("ada", 3), noEcho: true }),
  TOPIC("ada_done", "\"The mayor's putting up a plaque for Constance.\"", [
    Ad("\"A PLAQUE?\" The net slides off her knees. \"In the town hall? With her name on it? Spelled right?\""),
    Ad("\"Sixty-five years.\" She dabs her eyes with the corner of her headscarf. \"It was a Tuesday, you know. The final. Constance says Tuesday too. That's the only date we've ever agreed on.\""),
    AFF("ada", 4, "Got Constance's win written down"), LEARN("ada_x_plaque_tuesday")], { when: F("t8_mayor_plaque"), noEcho: true })],
  chat: ["\"It was a Tuesday.\"", "\"Thursday. It was raining, so Thursday.\"", "\"Your grandmother? Sat right there. Same bench. Same lie.\"",
    { t: "\"Wet nets rot. Wet sisters complain. Both are true.\"", learn: LEARN("ada_dislike_3") }], bye: "\"Thank you, ladies.\"" });

TALK("bess", { meet: KAL_MEET("bess"), hello: KAL_HELLO, topics: [GOSSIP, TEA, MAYOR, ZEY,
  TOPIC("bess_spiders", "\"Bess, why spiders?\"", [
    Be("\"Nets and webs, dear. Same knots. Spiders just don't charge.\" She shows you her deck: Box Spider, Cute Spider, Diamond Spider, all in hand-knitted sleeves."),
    Be("\"I knot while I play. Constance says it's cheating. It's not cheating. It's knitting.\""),
    DECK("bess"), LEARN("bess_3", "bess_deck", "bess_habit")]),
  TOPIC("bess_tangle", "Help untangle the big net by the crate.", [
    N("It is a horrible net: knot on knot, a whole winter's worth."),
    { choice: [
      O("Work at one knot patiently until it gives.", [Be("\"Ooh, look at the boy. Patient fingers.\" She nods to Ada. \"He'll do.\""), LEARN("bess_dislike_2"), UP("bess", "Untangled a net patiently")]),
      O("Pull hard to get it done faster.", [Be("\"No, no, NO.\" The knot is now a worse knot. \"Tangled nets, dear. Tangled is forever.\""), LEARN("bess_dislike_2"), DOWN("bess", "Made the tangle worse")])] }], { noEcho: true, time: 15 }),
  TOPIC("bess_rain", "\"Where do you sit when it rains?\"", [
    Be("\"Under the fish market roof. Ox shouts the prices and we shout them back wrong.\""), LEARN("bess_4")]),
  TOPIC("bess_secret", "\"Do you ever play Constance?\"", [
    Be("\"Play her?\" Bess laughs over her knitting, at herself. \"I TAUGHT her. Seventy-odd years ago, under our father's roof, with his deck of ordinary cards. Rummy, in those days; the new game came much later.\""),
    Be("\"And I've never beaten her since. Not once. She was eleven and she beat me the second game and she's never stopped.\" She doesn't sound sorry. \"Best thing I ever did, teaching her. Worst thing for my record.\""),
    LEARN("bess_x_taught_constance"), AFF("bess", 2, "Asked about teaching Constance"),
    NOTE("bess", "Taught Constance to play cards more than seventy years ago and has never beaten her since.")], { when: AFF_("bess", 4), noEcho: true })],
  chat: ["\"It was raining, so Tuesday.\"", "\"Sit. Hold this. No, the other end.\"", "\"Nets and webs, dear. Same knots.\"",
    { t: "\"Don't interrupt, dear. That's my job.\"", learn: LEARN("bess_dislike_3") }], bye: "\"Thank you, ladies.\"" });

TALK("constance", { meet: KAL_MEET("constance"), hello: KAL_HELLO, topics: [GOSSIP, TEA, MAYOR, ZEY,
  TOPIC("con_play", "\"Constance, do you still play?\"", [
    Co("\"Rarely.\" A beat. \"Well.\""),
    Co("\"Kings, swords, and sleeping beauties. An old deck. It wakes up late and ends things.\""),
    DECK("constance"), LEARN("constance_3", "constance_deck"),
    { choice: [
      O("\"I'd love a game, if you'd ever have me.\"", [Co("\"Play your card, child. The tide won't wait and neither will I.\" She moves her net bag off the crate."), LEARN("constance_like_3"), UP("constance", "Asked her for a game")]),
      O("\"I'll go easy on you.\"", [Co("\"No.\" One word. It ends the conversation."), LEARN("constance_dislike_2"), DOWN("constance", "Offered to go easy on her")])] }]),
  TOPIC("con_fuss", "\"Is there anything I could do for you?\"", [
    Co("\"No fuss.\" She mends three more knots. \"Tea, if you're going. Not a fuss about the tea.\""), LEARN("constance_dislike_3")]),
  TOPIC("con_photo", "Give her the old photograph from Greta's archive.", [
    TAKE("Tournament Photograph"),
    N("Constance looks at it for a long time. A young woman with a very straight back and a trophy in one hand. The needles in her lap are completely still."),
    Co("\"I won it. Nobody wrote it down. That is the town's problem, not mine.\" She says it the way she has said it for sixty-five years. Then, quieter: \"...I had forgotten the hat.\""),
    N("Ada is crying. Bess is pretending not to."),
    Co("\"Thank you, child.\" She tucks the photo into her net bag, under the twine, where it won't get wet. \"Tuesday. It was a Tuesday.\""),
    AFF("constance", 5, "Brought her the photograph of her win"), AFF("ada", 2, "Brought Constance her photograph"), LEARN("constance_x_photo_tuesday"),
    NOTE("constance", "You gave her a photograph of her unrecorded tournament win. She keeps it in her net bag.")], { when: HAS("Tournament Photograph"), noEcho: true })],
  chat: ["\"Tuesday.\"", "\"Play your card, child.\"", "\"Leave him be.\"", "\"I won it. Nobody wrote it down.\""], bye: "\"Thank you, ladies.\"" });

GIFT("ada", { love: { die: [4, ["\"A die! Now I can lose at backgammon with my OWN die and blame it.\""]], candle: [3, ["\"A candle for the cottage. The power's been off three times this year. It was a Tuesday every time.\""]] },
  hate: { token: [0, ["\"What's this, a coin? It's not a coin. It's a lie shaped like a coin.\""]] } });
GIFT("bess", { love: { ribbon: [4, ["\"Ooh, ribbon! For the end of the net, so I know which end's which.\" She knows which end's which."]], feather: [3, ["\"A feather. For a fly. For Hob. Hob owes me a fish.\""]] },
  hate: { star: [0, ["\"A glow star. Pretty. Plastic. I'll put it on the crate for the spiders.\""]] } });
GIFT("constance", { love: { key: [4, ["\"A key.\" She turns it once in her fingers. \"Good.\" The key goes into her net bag. That's all, and it's a lot."]], shell: [3, ["\"A shell. Hm. From the north beach.\" She's right."]] },
  hate: { pin: [0, ["\"A party pin.\" She hands it to Ada without comment. Ada puts it on at once."]] } });
CARDS("bess", { tiers: { low: ["\"For my web! Thank you, dear.\""], mid: ["\"Ooh, a good one. I'll knit it a sleeve.\""], high: ["\"Dear, that's too much. That's a whole web of a card.\""], top: ["\"Constance, look! Look what he gave me! I'll beat you NOW.\" Constance: \"No.\""] },
  key: { "Crimson Web": "\"A Crimson Web! Same knot as a herring net. I swear it.\"", "Reverse Trap": "\"Reverse Trap. You think you've got me, and you haven't, dear.\"" },
  hero: { "Alleria, the Queen of Spiders": "\"Alleria! Queen of the knot. My favorite girl.\"" } });
CARDS("constance", { tiers: { low: ["\"Thank you.\""], mid: ["\"A good card. Thank you.\""], high: ["\"That's generous.\" A pause. \"I'll use it well.\""], top: ["\"...Child.\" From her, that's an aria."] },
  key: { "Sleeping Beauty": "\"Sleeping Beauty. She wakes up late and ends things. Like me.\"", "The Spawn Mother": "\"The Spawn Mother. A mother of many. I know a little about that.\"" },
  hero: { "Arthor, the King of Blackport": "\"Arthor. A king who earned it. Good.\"" } });
DUEL("ada", { never: true, no: "\"Cards? I'll play you at backgammon. Cards are for people who can't count pips.\"", yes: "\"No.\"", win: "\"Well.\"", lose: "\"Well.\"" });
DUEL("bess", { need: 1, yes: "\"Sit! Spiders and nets. I'll knit while you think.\"", no: "\"Not now, dear, this net won't mend itself.\"", win: "\"Oh! Well done, dear. Don't tell Constance. She'll want to play you.\"", lose: "\"Same knots, dear. Same knots.\"" });
DUEL("constance", { need: 3, busy: 30, yes: "\"Sit. Play your card, child. The tide won't wait.\"", no: "\"Not today.\" One word would have done; she has given you two.",
  win: "\"Good.\" She considers the board. \"Again, when you're ready.\"", lose: "\"Tuesday.\" Nobody is sure what she means by it. She is." });
SMALL("ada", { card: ["\"Found it under the bench. Somebody's grandson dropped it in nineteen-seventy. Probably.\""], coins: ["\"Fish money. We won it off Zeynep. Don't tell her we spent it on you.\""], thing: ["\"Here. From the net. Things turn up in nets.\""] });
SMALL("bess", { card: ["\"A spare. My web's full, dear.\""], coins: ["\"For the tea. Last time. You were too quick to pay.\""], thing: ["\"Here. I knitted it a little bag.\""] });
SMALL("constance", { card: ["\"You'll want this one.\""], coins: ["\"For the tea.\""], thing: ["\"Here.\""] });
}

// ═══════════ Ms. Imogen Ashby, Hafenmeisterin (Runde 7: früh am Turm, sonst im Harbormaster's Office, shipyard__9) ═══════════
{ const Im = say("imogen");
TALK("imogen", {
  meet: [
    N("At the foot of the harbor tower an upright woman with short gray hair and a navy jacket with brass buttons is checking a clipboard against the tide. Binoculars hang at her chest.", { when: (s) => !T.ON(/^shipyard__9$/)(s) }),
    N("In the Harbormaster's Office by the shipyard an upright woman with short gray hair and a navy jacket with brass buttons is checking a clipboard against the tide tables. Binoculars hang at her chest.", { when: T.ON(/^shipyard__9$/) }),
    Im("\"Wind southwest, force three. Visibility good. That's the weather. That's all the weather there is.\"", { alias: "Harbor master with binoculars" }),
    Im("\"Ashby. Harbor master. Flags go up at six. Read the flags.\""),
    LEARN("imogen_1"), MET("imogen", "Imogen Ashby")],
  hello: [
    { w: (s) => s.minutes < 390, n: "It is just past six. The weather flags are snapping on the tower, freshly raised. Imogen notes the time on her clipboard.", t: "\"On time. Good. Most people aren't.\"" },
    { w: T.ON(/^shipyard__9$/), n: "Imogen stands at the bay window of the Harbormaster's Office with her binoculars, the logbook open on the desk behind her.", t: "\"Come in. Shut the door. The tide tables blow away.\"" },
    { n: "Imogen lowers her binoculars.", t: "\"Calm today. Calm is an order. Don't disobey it.\"" }],
  topics: [
    TOPIC("imo_flags", "\"What do the flags mean?\"", [
      Im("\"Blue over white: fair. Red pennant: small-craft warning. Two red: stay ashore. Black square: I'm not joking.\""),
      Im("\"Ignore the apps. A weather app is a stranger guessing about a place they've never seen.\""),
      LEARN("imogen_2", "imogen_dislike_3"),
      { choice: [
        O("\"I'll check the flags every morning.\"", [Im("\"Good.\" She writes something on the clipboard. You suspect it's your name."), LEARN("imogen_like_1"), UP("imogen", "Promised to read the flags")]),
        O("\"My phone said it'd be sunny all week.\"", [Im("\"Your phone has never been on a boat.\""), DOWN("imogen", "Trusted a weather app")])] }]),
    TOPIC("imo_raise", "Help her raise the morning flags.", [
      N("The halyard is cold and wet. She shows you once: hand over hand, no slack, cleat it like you mean it."),
      Im("\"Six-oh-two. Two minutes late. Acceptable, for a first time.\""),
      AFF("imogen", 2, "Helped raise the flags at six"), LEARN("imogen_x_six_oh_two")], { when: (s) => s.minutes >= 360 && s.minutes < 390, noEcho: true, time: 10 }),
    TOPIC("imo_row", "\"Can I take a rowboat out?\"", [
      Im("\"Life jacket.\""),
      { choice: [
        O("\"Do I really need one? It's calm.\"", [Im("\"Life jackets. Not optional. Not 'later'. Calm is when people drown, because calm is when they don't wear one.\""), LEARN("imogen_dislike_1"), DOWN("imogen", "Questioned the life jacket")]),
        O("\"Of course. Where do I get one?\"", [Im("\"Good answer.\" She almost smiles. \"Later in the season I'll rent boats out to Gull Rock. To people who give that answer.\""), LEARN("imogen_3"), UP("imogen", "Asked for a life jacket")])] }]),
    TOPIC("imo_deck", "\"Do you play cards?\"", [
      Im("\"By the clock. Weather, ice and shields. Every turn on time.\""),
      DECK("imogen"), LEARN("imogen_deck")]),
    TOPIC("imo_stroud", "\"Captain Stroud says hello.\"", [
      N("Her binoculars come up very fast, pointed at absolutely nothing out to sea."),
      Im("\"Captain Stroud tells it differently. Captain Stroud is wrong.\""),
      LEARN("imogen_4", "imogen_like_2")], { when: F("met_abel") }),
    TOPIC("imo_secret", "\"What really happened with you and Captain Stroud?\"", [
      Im("\"We were engaged.\" She keeps the binoculars up. \"Thirty-one years ago. The ferry was leaving. I was on the quay. He came up on the bridge with the megaphone.\""),
      Im("\"He said, in front of the whole harbor, that he was married to the sea and it would be bigamy. Then the ferry left.\""),
      Im("\"He tells it that I left him. Let him.\" She lowers the binoculars. \"Clean horizon today. That's all the weather there is.\""),
      LEARN("imogen_x_megaphone"), AFF("imogen", 2, "Heard her side of it"),
      NOTE("imogen", "Captain Stroud broke off their engagement thirty-one years ago from the ferry bridge, by megaphone. He tells it the other way round.")], { when: AFF_("imogen", 5), noEcho: true }),
  ],
  chat: [
    "\"Flags up at six. Read the flags.\"",
    "\"Life jackets. Not optional. Not 'later'.\"",
    { t: "\"Clean horizon. Best thing you'll see all day.\"", learn: LEARN("imogen_like_3") },
    { t: "\"Late is a choice. So is on time.\"", learn: LEARN("imogen_dislike_2") },
    "\"Storm warning by Thursday. That's an order, not a forecast.\""],
  bye: "\"Thank you, Ms. Ashby.\""
});
GIFT("imogen", { love: { compass: [5, ["\"A compass.\" She checks it against the tower, the horizon, and her own internal north. \"Accurate. Good.\"", "It goes into her breast pocket, the way a medal might."]], seaglass: [3, ["\"Sea glass. The sea sanded it for twenty years. Patience.\""]] },
  hate: { token: [0, ["\"An arcade token.\" She hands it back. \"I don't play games I can't see the weather for.\""]] } });
CARDS("imogen", { tiers: { low: ["\"Thank you. Logged.\""], mid: ["\"A good card. On time, too.\""], high: ["\"Generous. Noted.\""], top: ["\"...That's a fine card.\" She salutes you. Briefly. \"Thank you.\""] },
  key: { "Storm Ring": "\"Storm Ring. Two red flags in a card.\"", "Flooding": "\"Flooding. I've seen the quay go under. Twice. It's not a joke.\"", "Icebolt": "\"Icebolt. Cold and on time. My kind of card.\"" },
  hero: { "Tempeste, the Weather Fairy": "\"A weather fairy. If she gives the weather as an order, I'll allow it.\"" } });
DUEL("imogen", { need: 2, yes: "\"By the clock. Sit. Begin.\"", no: "\"On watch. Later.\"", win: "\"Well played. On time, too.\"", lose: "\"Flags at six. Always.\"" });
SMALL("imogen", { card: ["\"Washed up by the tower. Dried. Yours.\""], coins: ["\"Mooring fee refund. You didn't moor anything. Bureaucracy.\""], thing: ["\"From the lost-at-sea box. Not lost anymore.\""] });
// Ortsfassung (T.placeTalk): die Grundfassung spielt früh am Hafenturm (Flaggen um sechs); im Harbormaster's Office ein eigenes Gespräch
STORY.talkHome.imogen_day2 = ["harbor"];
T.placeTalk("imogen", "w_customs", {
  intro: [N("In the Harbormaster's Office by the shipyard Imogen stands at the bay window with her binoculars, the logbook open on the desk behind her. On the wall a chalkboard says HIGH WATER, with a time beside it in very square figures.")],
  main: [
    Im("\"Come in. Shut the door. The tide tables blow away.\""),
    Im("\"Every boat out of this harbor goes in the book, and every boat back. Time out, time in, who was aboard. The sea doesn't keep records. I do.\""),
    Im("\"Two boats out since dawn. One back, on time. The other is 'nearly back', which is not a time.\""),
    { choice: [
      O("Prop the door open. It's stuffy in here.", [
        N("A breath of sea air comes in, and the wind with it. Three sheets of tide tables lift off the desk and go for a walk round the office."),
        Im("\"Door.\" One word, quite calm. She gathers the sheets back in order without looking at the numbers. \"Most people manage the first order.\""),
        DOWN("imogen", "Propped the office door open")]),
      O("Read the high-water time off the chalkboard and check the wall clock against it.", [
        N("You read the chalked time, then look from the wall clock to your watch. The clock is a minute slow."),
        Im("\"A minute slow.\" She looks at the clock, then at you, with something close to respect. \"It's been a minute slow for days. Nobody noticed. Good eyes.\""),
        N("She sets it right with the end of her pencil."),
        LEARN("imogen_like_1"), AFF("imogen", 2, "Noticed the office clock was slow")]),
      O("\"What happens if a boat doesn't come back on time?\"", [Im("\"Half an hour late, I ring the lifeboat crew. An hour, they go.\" She doesn't look away from the window. \"It has happened. It will happen again. That's why the book.\"")])] }],
  hello: [
    { n: "Imogen is at the bay window again, binoculars up, the logbook open behind her.", t: "\"Door. Thank you. Visibility good.\"" }]
});
}

// ═══════════ Old Tamsin, die Bank am Hafen ═══════════
{ const Tm = say("tamsin");
TALK("tamsin", {
  meet: [
    N("On the harbor bench sits a tiny old woman almost lost inside an enormous oilskin coat. A gull stands on her shoulder like an officer. Faded tattoos run down her hands to the knuckles; she is smoking a pipe that is mostly memory."),
    Tm("\"There's a light in the north at the turn of the year. Ships see it. Ships don't talk about it.\"", { alias: "Old sailor with a gull" }),
    Tm("\"Tamsin. Old Tamsin, they say, like there's a young one somewhere. This is the Admiral.\" The gull looks at you with deep contempt. \"The Admiral says you're all right. The Admiral's been wrong twice.\""),
    LEARN("tamsin_1", "tamsin_2"), MET("tamsin", "Old Tamsin")],
  hello: [
    { w: F("t8_tamsin_loaf"), n: "Tamsin pats the bench beside her. There are crumbs on it, and the Admiral is guarding them.", t: "\"Sit, then. Messenger.\"" },
    { n: "The Admiral shifts on Tamsin's shoulder and glares at you.", t: "\"Mind the Admiral. He's had a morning.\"" }],
  topics: [
    TOPIC("tam_story", "\"Tell me a story.\"", [
      Tm("\"Sixty years ago I sailed with a captain who'd won a ship in a card game. Won the crew too. We all had to call him 'my lord' till he lost it again at the next port.\""),
      Tm("\"True story. Most of mine are. Nobody believes the true ones, so I tell them anyway.\""),
      { choice: [
        O("Sit and listen for as long as she wants to talk.", [N("She talks until the shadow of the bollard has moved a foot. The Admiral falls asleep. So, nearly, do you, but you don't."), Tm("\"You listen. That's rare. The Admiral approves.\""), LEARN("tamsin_like_3"), UP("tamsin", "Listened to her story"), { time: 25 }]),
        O("\"Sorry, I've got to be somewhere. Quick version?\"", [Tm("\"Quick version: there's no quick version.\" She puffs. \"Being hurried is the only thing that kills a story.\""), LEARN("tamsin_dislike_2"), DOWN("tamsin", "Hurried her story")])] }]),
    TOPIC("tam_admiral", "Offer the Admiral one of your chips.", [
      N("The Admiral's eyes go wide and greedy."),
      Tm("\"NO.\" She covers the gull with one tattooed hand. \"Chips? For the Admiral? You'll rot his character. He'll go soft. He'll start begging off the tourists.\""),
      LEARN("tamsin_dislike_3"), DOWN("tamsin", "Tried to feed the Admiral chips")], { noEcho: true }),
    TOPIC("tam_bottles", "\"Do you know about messages in bottles?\"", [
      Tm("\"Know about 'em? I've read half of 'em. Sea brings 'em into the north cove like letters into a box.\""),
      Tm("\"There's one I found, forty year ago, with a map. Never followed it. Wasn't mine to follow.\" She taps her pipe. \"Maybe it's yours.\""),
      LEARN("tamsin_4", "tamsin_3")]),
    TOPIC("tam_breakwater", "\"What do you think of the new breakwater?\"", [
      Tm("\"Breakwater.\" She spits, accurately, into the harbor. \"The sea goes where it likes. You build a wall, it just goes round. Then it's angry and it goes round you.\""),
      LEARN("tamsin_dislike_1")]),
    TOPIC("tam_loaf", "Leave the loaf from De Wit's on the bench beside her.", [
      TAKE("Bench Loaf"),
      N("You put it down at the end of the bench, still wrapped in its cloth. You don't make a speech."),
      Tm("\"Bread on the bench. Every morning.\" She doesn't look at the loaf. \"Don't you dare tell me who.\""),
      Tm("\"...Tell him thank you. Don't tell him I said.\""),
      LEARN("tamsin_like_1"), AFF("tamsin", 3, "Brought the bench loaf"), { flag: "t8_tamsin_loaf" }], { when: HAS("Bench Loaf"), noEcho: true }),
    TOPIC("tam_deck", "\"Do you play cards?\"", [
      Tm("\"Your game?\" The pipe comes out. \"It's younger than my knees, dear. I'm eighty-eight.\""),
      Tm("She holds up her hand; there's a ring on it. \"Best hand I ever played was on a ship's deck sixty years ago, ordinary cards, against a man with a ring on every finger. Won this one off his little finger.\" The pipe goes back in. \"Better stories than any deck, me.\""),
      LEARN("tamsin_x_last_game")]),
    // Die Kreidetafel „Bay Crossing“ im Bootshaus (71-q-sunny-board.js, STORY.crossing): ihr Rekord, 1956, mit siebzehn
    TOPIC("tam_crossing", "\"Is that you on the board in the boathouse? Twenty-three oh-two?\"", [
      Tm("\"Seventeen, and a spring ebb under me.\" She puffs. \"My mother rowed alongside and swore at every stroke. I never touched that boat. Not once. Let them say what they like.\""),
      Tm("\"Four grandchildren on the mainland, and not one of them can swim a width. The Admiral finds it very funny.\"", { when: (s) => !KNOWS(s, "tamsin_x_grandmother") }),
      Tm("\"The Admiral thinks he ought to be on that board. He's never swum a stroke in his life.\"", { when: (s) => KNOWS(s, "tamsin_x_grandmother") }),
      LEARN("tamsin_x_crossing_mother", "tamsin_x_grandmother")], { when: (s) => KNOWS(s, "tamsin_x_crossing_record") }),
    TOPIC("tam_secret", "\"Tamsin, are ALL your stories true?\"", [
      N("She takes the pipe out. The Admiral wakes up. For a second she looks very much younger and very much more dangerous."),
      Tm("\"The light in the north? True. The captain who won a ship? True. The one about the thing under Gull Rock that sings at low tide?\""),
      Tm("\"I'll tell you when you're older.\" She puts the pipe back. \"Older than me.\""),
      LEARN("tamsin_x_all_true_hint"), AFF("tamsin", 2, "Asked the right question"),
      NOTE("tamsin", "Hints that all her wildest stories are true, including the light in the north and something under Gull Rock.")], { when: AFF_("tamsin", 5), noEcho: true }),
  ],
  chat: [
    "\"The Admiral stole a sandwich off the mayor this morning. I didn't see it. I was eating half.\"",
    "\"Slept in worse than this coat. Slept in half of this coat, once. Somebody else had the other half.\"",
    { t: "\"Pipe tobacco. The good stuff, from the mainland. Nobody brings it anymore.\"", learn: LEARN("tamsin_like_2") },
    "\"Sit, if you're sitting. Go, if you're going. Don't hover. The Admiral hates a hoverer.\"",
    "\"Weather's turning. Admiral knows. Admiral's always first.\""],
  bye: "\"Bye, Tamsin. Bye, Admiral.\""
});
GIFT("tamsin", { love: { seaglass: [4, ["\"Sea glass.\" She holds it up to the light. \"Brown. Beer bottle, eighty years tumbling. Probably mine.\"", "The Admiral inspects it and approves."]], compass: [3, ["\"A compass. Points north. Where the light is.\" She winks."]] },
  hate: { star: [0, ["\"A plastic star. The real ones are better and they're free, child.\" The Admiral pecks it, once, and loses interest."]] } });
DUEL("tamsin", { never: true, no: "\"Cards? Me?\" She cackles. \"Never touched your game. It's younger than my knees. I've better stories than any deck.\"", yes: "\"No.\"", win: "\"Well.\"", lose: "\"Well.\"" });
SMALL("tamsin", { card: ["\"From a bottle. Washed up in the north cove. Must be for you.\""], coins: ["\"Old coin. Fell out of the coat. The coat's got a lot of pockets.\""], thing: ["\"The Admiral brought this. He brings me things. You have it.\""] });
}

// ═══════════ Margarethe „Greta“ Holm, Holm Photographic ═══════════
{ const G = say("greta");
const READY = (s) => !!s.flags.t8_greta_search && s.day >= ((s.vars || {}).t8_greta_day || 0) + 2;
TALK("greta", {
  meet: [
    N("In the window of Holm Photographic, a slender woman with a white bob and a black turtleneck is holding a strip of negatives up to the light. A loupe hangs on a cord round her neck. Her fingers are stained brown with fixer."),
    G("\"Not bad. The horizon's crooked. Keep it crooked.\" She's talking about the negative, not you. Probably.", { alias: "Photographer with a loupe" }),
    G("\"Greta Holm. Every wedding and every wreck in this town since my father put the camera down, and every class photo the Academy ever took. I know what you will look like at fifty.\""),
    LEARN("greta_2"), MET("greta", "Margarethe \"Greta\" Holm")],
  hello: [
    { w: READY, n: "Greta holds two prints up to the window, one in each hand, before she says a word.", t: "\"They're ready. Hold them by the edges.\"" },
    { n: "Greta holds a print up to the light before she looks at you.", t: "\"Mm. Good afternoon.\"" }],
  topics: [
    TOPIC("greta_film", "\"Do you develop film?\"", [
      G("\"Two days. Not one. Film does not hurry.\" She taps a sign that says exactly that, in her handwriting."),
      LEARN("greta_1"),
      { choice: [
        O("\"Can't you just print it off my phone?\"", [G("\"Phones.\" She says it the way a doctor says a disease she has seen too often. \"A phone remembers everything and keeps nothing.\""), LEARN("greta_dislike_1", "greta_4"), DOWN("greta", "Asked her to print from a phone")]),
        O("\"Two days is fine. Good things take time.\"", [G("\"Yes.\" A sudden warmth, gone in a second. \"Good things take exactly two days.\""), LEARN("greta_like_1"), UP("greta", "Respected the two days")])] }]),
    TOPIC("greta_flash", "\"Why are there no flashes in the shop?\"", [
      G("\"Flash flattens everything. Shadows are where a face keeps its secrets.\""),
      LEARN("greta_dislike_2", "greta_like_2")]),
    TOPIC("greta_pippa", "\"Pippa from the Academy takes photos too.\"", [
      G("\"Pippa.\" She holds up a print you're not allowed to see. \"My protégée. My rival. She uses too much flash and her horizons are always straight.\""),
      G("\"She will be better than me in five years. I will not tell her for six.\""),
      LEARN("greta_3", "greta_like_3")], { when: F("met_pippa") }),
    TOPIC("greta_deck", "\"Do you play?\"", [
      G("\"Shadows and light. A camera that catches people reacting. You'd be surprised how much a face gives away when it doesn't know it's being looked at.\""),
      DECK("greta"), LEARN("greta_deck")]),
    TOPIC("greta_search", "\"Did your father photograph the town's old rummy tournament? About sixty-five years ago?\"", [
      G("\"My father photographed everything. Weddings, wrecks, tournaments.\" She takes off the loupe. \"Why that one?\""),
      ME("\"Constance Kalloway won it. Nobody wrote it down.\""),
      G("\"...No. No, they wouldn't have.\" She looks at the back room, at a wall of shoeboxes labeled in faded pencil. \"Give me two days. Not one. If he was there, the negative is there. And then I'll print it twice. Once for her. Once for whoever needs reminding.\""),
      { flag: "t8_greta_search" }, { run: (s) => { s.vars.t8_greta_day = s.day; } }, NOTE("greta", "Is searching her father's archive for a photograph of Constance Kalloway's tournament win. Two days.")], { when: F("t8_ada_secret"), noEcho: true }),
    TOPIC("greta_prints", "Collect the prints.", [
      N("Two prints, still smelling of the darkroom. A young woman with a very straight back, a trophy in one hand, the old town hall behind her. On the back, in pencil: the year, and WINNER."),
      G("\"My father wrote that. 'Winner'. He was the only one who did.\" She holds one up to the light. \"Look at her. She knew. She just didn't need anyone else to.\""),
      GET("Tournament Photograph", 2), AFF("greta", 2, "Brought her a reason to open the archive"), LEARN("greta_x_father_wrote_winner"),
      NOTE("greta", "Found her father's photograph of Constance's win, with 'WINNER' on the back. Printed it twice.")], { when: READY, noEcho: true }),
    TOPIC("greta_secret", "\"There's a gap on the archive shelf. Which year is missing?\"", [
      N("Greta holds the empty space up to the light, as if it were a negative. It's the only time you've seen her do that with nothing."),
      G("\"It burned.\" Too quickly. \"There was a fire in the darkroom. One year.\""),
      N("The shelves on either side of the gap aren't scorched. The boxes either side aren't even smoky."),
      G("\"It burned,\" she says again, more gently, as if you are the one who needs to believe it. \"Some pictures are better not printed.\""),
      LEARN("greta_x_burned_quickly"), AFF("greta", 1, "Let her keep her answer"),
      NOTE("greta", "One year is missing from her archive. She says it burned; the shelves around the gap aren't even smoky.")], { when: AFF_("greta", 5), noEcho: true }),
  ],
  chat: [
    "\"Not bad. The horizon's crooked. Keep it crooked.\"",
    "\"A boy brought me forty pictures of his own thumb. I printed the best one.\"",
    "\"Every class photo the Academy ever took. I know what you'll look like at fifty. Better than now.\"",
    { t: "\"Fingerprints on a negative are forever. Wash your hands. Then wash them again.\"", learn: LEARN("greta_dislike_3") },
    "\"Mm.\" She holds your face up to the light, metaphorically. \"Good bones.\""],
  bye: "\"Thanks, Ms. Holm.\""
});
GIFT("greta", { love: { seaglass: [4, ["She holds it up to the window and looks through it at the harbor.", "\"Green light. Old bottle. It makes the whole world look like an early morning.\" She keeps looking. \"Thank you.\""]], feather: [3, ["\"A feather. Look at the light in the barbs.\" She is already finding the angle."]] },
  hate: { star: [0, ["\"Glow in the dark.\" She puts it in a drawer. \"Not in my darkroom, I'm afraid. Light leaks are the only thing I hate more than flash.\""]] } });
CARDS("greta", { tiers: { low: ["\"Thank you. I'll look at it in better light.\""], mid: ["\"Good card. Good composition, too.\""], high: ["\"Generous.\" She holds it up to the light. \"Very generous.\""], top: ["\"...I'd photograph your face right now, if you'd let me. You look pleased with yourself. You should.\""] },
  key: { "Cute Camera": "\"A camera that catches people reacting. The only honest camera.\"", "At the Source of the Light": "\"At the Source of the Light. Every photographer's prayer.\"", "Invisibility": "\"Invisibility. Every photographer's second prayer.\"" },
  hero: { "Locke, the Unseen Saboteur": "\"Locke. Unseen. The best photographers are.\"" } });
DUEL("greta", { need: 2, yes: "\"Sit. In the good light, by the window.\"", no: "\"I'm in the darkroom in five minutes. Another day.\"", win: "\"Well played. I'll remember the face you made.\"", lose: "\"You reacted. I saw.\"" });
SMALL("greta", { card: ["\"A customer paid in cards. I have no use for this one. You do.\""], coins: ["\"You overpaid for prints you didn't buy. I keep a tab of kindnesses.\""], thing: ["\"An offcut from the darkroom. Some things are lovely by accident.\""] });
}

// ═══════════ Marisol Ortega, Noodle Bar ═══════════
{ const M = say("marisol");
const TAB = (s) => (s.vars || {}).t8_marisol_tab || 0;
TALK("marisol", {
  meet: [
    N("Steam rolls out of the Noodle Bar's hatch. Behind it, a woman in a headscarf with a dragon tattooed down one forearm points a ladle at you like a sword."),
    M("\"Sit. Eat. Then talk. That's the order.\"", { alias: "Cook with a ladle" }),
    M("\"Marisol. Odalys feeds you at six. I feed you at eleven. Neither of us tells.\""),
    LEARN("marisol_1"), MET("marisol", "Marisol Ortega")],
  hello: [
    { w: (s) => s.minutes >= 1320 || s.minutes < 120, n: "It's late. The Noodle Bar is the only light on the quay. Marisol is ladling broth for a row of tired faces.", t: "\"After ten, the rumors come out. Sit. Listen. Eat.\"" },
    { w: (s) => TAB(s) > 0, n: "Marisol points the ladle at a chalk slate by the hatch. Your name is on it.", t: "\"No rush. Eat first. Pay when you can.\"" },
    { n: "Marisol is chopping scallions at a speed that should not be legal.", t: "\"You eaten? You haven't eaten. Sit.\"" }],
  topics: [
    TOPIC("mar_bowl", "Order a bowl.", [
      M("\"Pork, beef, or the one Odalys would disapprove of?\""),
      { choice: [
        BUY("A bowl of noodles. (5 Smug Coins)", 5, [N("It is enormous, and too hot, and perfect. Somewhere around the bottom of the bowl you remember you had a whole body."), M("\"Good. Finish it. Then the gossip.\""), { flag: "t8_mar_ate" }], { time: 20 }),
        O("\"Can I put it on a tab?\"", [M("\"For a student? Always.\" She chalks your name on the slate. \"Eat. Pay when you can. I know where you sleep. Odalys tells me.\""), { run: (s) => { s.vars.t8_marisol_tab = TAB(s) + 5; } }, LEARN("marisol_2"), { flag: "t8_mar_ate" }], { when: (s) => (s.coins || 0) < 5 && TAB(s) < 15, time: 20 }),
        O("\"Just looking.\"", [M("\"Looking is how people starve.\" She puts a dumpling in front of you anyway.")])] }], { repeat: true, noEcho: true, hint: "Shop", time: 3 }),
    TOPIC("mar_paytab", "Pay off your tab.", [
      { run: (s) => { const t = TAB(s); s.coins = Math.max(0, (s.coins || 0) - t); s.vars.t8_marisol_tab = 0; } },
      M("\"Paid.\" She wipes your name off the slate with her thumb. \"Most don't come back. You came back. Good.\""),
      AFF("marisol", 1, "Paid off the tab")], { repeat: true, noEcho: true, when: (s) => TAB(s) > 0 && (s.coins || 0) >= TAB(s), time: 2 }),
    TOPIC("mar_leave", "Push the half-finished bowl away.", [
      N("The ladle comes down on the counter, very gently, right next to your hand."),
      M("\"Finish the bowl.\" Not loud. Worse than loud."),
      LEARN("marisol_dislike_1", "marisol_like_3"), DOWN("marisol", "Left food in the bowl")], { when: F("t8_mar_ate"), noEcho: true }),
    TOPIC("mar_odalys", "\"Do you know Mama Odalys?\"", [
      M("\"Twelve years, since the day she lit that stove. She feeds you at six, properly. I feed you at eleven, badly. We do not tell each other's students.\""),
      M("\"Once a month we cook for each other and say it's terrible. It's never terrible.\""),
      LEARN("marisol_3", "marisol_like_1")]),
    TOPIC("mar_rumor", "\"Heard anything interesting tonight?\"", [
      M("\"What I heard? I heard plenty.\" The ladle points down the quay. \"Somebody with a gold tooth was buying cards off a barefoot kid. And Room 7 at the Anchor had its light on, for once. Make of it what you like.\""),
      LEARN("marisol_4", "marisol_x_room7_light")], { when: (s) => s.minutes >= 1320 || s.minutes < 120 }),
    TOPIC("mar_tobias", "\"Tobias from the Commons eats here, right?\"", [
      M("\"Tobias.\" She softens. \"Eats like someone counting meals. I give him the big bowl and charge him for the small one. Don't tell him.\""),
      LEARN("marisol_like_2")], { when: F("met_tobias") }),
    TOPIC("mar_instant", "\"Honestly, I mostly live on instant noodles.\"", [
      N("Marisol puts down the ladle. She takes off her apron. She comes out of the hatch."),
      M("\"Instant noodles.\" She takes your face in one floury hand. \"Child. I am going to feed you until you forget that sentence.\""),
      LEARN("marisol_dislike_3")], { noEcho: true }),
    TOPIC("mar_deck", "\"Do you play cards?\"", [
      M("\"I used to.\" The ladle twirls. \"An old Spell deck. Ruthless. Under a blood-red Area. I still play it, once a month, with Odalys. She hates it.\""),
      M("\"I took a deck off a card shark once. He still owes me the sleeves.\""),
      DECK("marisol"), LEARN("marisol_deck")]),
    TOPIC("mar_secret", "\"Who was the card shark?\"", [
      N("She looks down the quay toward The Mulligan's lit window. Then she laughs: a big, rough, harbor laugh."),
      M("\"You know him. Waistcoat. Rings. Josie's corner table. László.\" She stirs the broth. \"Twenty-eight years ago I was the card shark at this harbor, child. He was a boy with his first deck, very proud, very stupid. He doubled one time too many.\""),
      M("\"I still play it. That deck. His first deck. He's never once asked for it back.\" The ladle points at you. \"And he still owes me the sleeves.\""),
      LEARN("marisol_x_took_laszlos_deck"), { flag: "t8_marisol_secret" }, AFF("marisol", 2, "Heard the harbor story"),
      NOTE("marisol", "Was the harbor card shark twenty-eight years ago and took László's first deck off him. Still plays it. He still owes her the sleeves.")], { when: AFF_("marisol", 5), noEcho: true }),
    TOPIC("mar_sleeves", "Hand her the faded sleeves László gave you.", [
      TAKE("László's Old Sleeves"),
      N("A bundle of old card sleeves, gone yellow, held together with a rubber band that snaps when she touches it. On the top one, in faded ink: L.V."),
      M("\"He SENT them? Twenty-eight years, and he sends a boy.\" She laughs until she has to hold on to the counter. Then she stops, and slides the sleeves one by one over the cards of her deck, very carefully."),
      M("\"They fit. Of course they fit. Tell him...\" The ladle wavers. \"Tell him nothing. He'll know.\""),
      AFF("marisol", 4, "Brought László's sleeves"), LEARN("marisol_x_sleeves_fit"), { flag: "t8_marisol_sleeves" }], { when: HAS("László's Old Sleeves"), noEcho: true }),
  ],
  chat: [
    "\"Odalys feeds you at six. I feed you at eleven. Neither of us tells.\"",
    "\"Finish the bowl. Then the gossip.\"",
    { t: "\"Clean bowl. Good. A clean bowl is a thank-you you don't have to say.\"", learn: LEARN("marisol_like_3") },
    "\"László? At my counter?\" The ladle points down the quay. \"Not while I'm alive.\"",
    "\"You're thin. Everyone up the hill is thin. Odalys tries. I try harder.\""],
  bye: "\"Thanks, Marisol.\""
});
GIFT("marisol", { love: { candle: [3, ["\"A candle. For when the power goes and the broth doesn't.\" She sets it by the stove."]], pebble: [4, ["\"Lava rock.\" She weighs it. \"For the bottom of the pot. Holds the heat.\" It goes straight into the broth. Possibly that's a joke. Possibly not."]] },
  hate: { die: [-1, ["\"Dice.\" Her face shuts like a hatch. \"László's lot play with those. Not at my counter.\""], LEARN("marisol_dislike_2")] } });
CARDS("marisol", { tiers: { low: ["\"For me? Eat first. Then give presents.\""], mid: ["\"Good card. Ruthless. I like it.\""], high: ["\"Child, I can't. I can. Thank you. Have a dumpling.\""], top: ["\"...Your bowl is free for a week.\" It isn't. It's free for two."] },
  key: { "Blood Rock": "\"Blood Rock. The Area of my youth. It's in the deck. It was always in the deck.\"", "Gathering Storm": "\"Gathering Storm. Like a kitchen at eleven.\"" },
  hero: { "Timeless King Zi": "\"King Zi. Old and ruthless and never dies. My kind of king.\"" } });
DUEL("marisol", { need: 4, busy: 30, yes: "\"After the rush. Sit. Eat. Then I take your deck apart.\"", no: "\"Not now. The broth is at the dangerous moment.\"",
  win: "\"Ha! Good.\" She points the ladle. \"Twenty-eight years ago I'd have taken your deck. Today, a dumpling.\"", lose: "\"Ruthless. Then a bowl. That's the order.\"" });
SMALL("marisol", { card: ["\"Left on the counter. By a student who couldn't pay. They paid in this. You have it.\""], coins: ["\"You overpaid. Or someone overpaid for you. Either way.\""], thing: ["\"Here. For later. You'll be hungry.\""] });
}

})(defineWorld, defineScene);
</script>
