<script>/* 94-town-d.js */
// STADTFIGUREN, Abend und Spiel: Fergus und Rosalind (The Drowned Anchor), Gus und Wynn (Coin-Op Cove), Enzo (Nachtmarkt),
// Hamish und László (The Mulligan). Rahmen: 94-town-0.js (STORY.town8).
// Aufgaben (Flags t8_*):
//   Fergus/Rosalind: Abendessen (18 SC); Aushilfe als Kellner einmal je Woche (12 SC, zwei Stunden); Zimmer 7 (Geheimnisse beider).
//   Gus und Hob: Lötzinn („Solder Wire“, 94-town-c.js) → Karte; der Eck-Automat: liest nur S.arcade.cornerOn und das Flag
//     arcade_corner_solved (arcade.js), ändert nichts daran.
//   Enzo: einzelne Karten aus dem Binder (je einmal); Nells Ware (t8_nell_sweets, 94-town-b.js) → zurück ins Fundbüro (Dot dankt).
//   Hamish: Hausgetränke freitags und samstags (Wirkungen in drinks.js); Geheimnis (Zuneigung 5): Lucky Seven stammt von Madame Oru.
//   László: spielt um Münzen (Wette über DUEL.bet); nach Marisols Geheimnis gibt er Rowan seine alten Hüllen für sie (94-town-c.js).
(function (world, scene) {
const T = STORY.town8;
const { F, NF, ME, O, UP, DOWN, TOPIC, TALK, GIFT, CARDS, DUEL, SMALL, BUY, HAS, GET, TAKE, AFFD, DOW, FRI, SAT, AND } = T;
const say = (id) => (text, o) => Object.assign({ say: id, text }, o || {});
const N = (text, o) => Object.assign({ text }, o || {});
const AFF_ = (id, n) => (s) => AFFD(s, id) >= n;
const WEEK = (s) => Math.floor(((s.day || 1) - 1) / 7);

// ═══════════ Fergus Mallory, The Drowned Anchor ═══════════
{ const Fg = say("fergus"), Ro = say("rosalind");
TALK("fergus", {
  meet: [
    N("The dining room of the Drowned Anchor is low and warm and smells of stew. A round man with a red beard and an apron sweeps past with four plates on two arms and stops dead in front of you."),
    Fg("\"Sit, sit! Supper's on, and the stew's been waiting for you all day.\"", { alias: "Innkeeper with a red beard" }),
    Fg("\"Fergus Mallory! This is my inn. Well. Rosalind's inn. I'm the part that talks.\" From the back, a dry voice: \"It's always leaned. It's character.\" He laughs before he's even said the joke. \"Mind the stair, it leans.\""),
    LEARN("fergus_1", "fergus_2"), MET("fergus", "Fergus Mallory")],
  hello: [
    { w: F("t8_waiter_once"), n: "Fergus throws a dish towel over his shoulder and points both thumbs at you.", t: "\"My best waiter! Don't tell the others. There aren't any others. Sit!\"" },
    { n: "Fergus raises a jug of cider at you across the room.", t: "\"To you! You didn't ask. I toast anyway. Sit, sit!\"" }],
  topics: [
    TOPIC("fer_supper", "Have supper.", [
      Fg("\"Stew, bread, pudding, and a story. Eighteen Smug Coins, and the story's free. The story's always free. Rosalind says I should charge for it.\""),
      { choice: [
        BUY("Sit down to supper. (18 Smug Coins)", 18, [
          N("A bowl of fish stew the size of a hat, a heel of bread, and a sponge pudding drowning in custard. Fergus pulls up a chair and tells you about a sea captain who was afraid of eels. He laughs at the end before he gets there."),
          Fg("\"Good? It's good. It's always good. A full dining room is the best sound on the island.\""),
          LEARN("fergus_like_3", "fergus_like_2"), UP("fergus", "Stayed for supper")], { time: 45 }),
        O("\"Just looking in.\"", [Fg("\"Looking in! An empty chair's a sad thing, you know. Next time.\""), LEARN("fergus_dislike_2")])] }], { repeat: true, noEcho: true, hint: "Shop", time: 2 }),
    TOPIC("fer_wifi", "\"Is there Wi-Fi in here?\"", [
      N("The whole dining room goes quiet. Somewhere, a spoon drops."),
      Fg("\"Wi-Fi.\" He looks wounded, like a big red dog. \"There's people in here. There's stories. There's stew!\""),
      Ro("\"No,\" says Rosalind, from the back, without looking up from her ledger."),
      LEARN("fergus_dislike_1", "rosalind_dislike_1"), DOWN("fergus", "Asked for the Wi-Fi"), DOWN("rosalind", "Asked for the Wi-Fi")], { when: F("met_rosalind") }),
    TOPIC("fer_deck", "\"Do you play cards?\"", [
      Fg("\"After pudding! Barkeepers, beer and feasts. A friendly pub deck. Loser buys the next round of cocoa.\""),
      DECK("fergus"), LEARN("fergus_3", "fergus_deck")]),
    TOPIC("fer_guests", "\"Who stays at the inn?\"", [
      Fg("\"Parents! Sponsors! Scouts with clipboards who pretend they aren't scouts! The ones who stay for a second night, those are my favorites. You can tell a lot about a person by whether they stay for pudding.\""),
      LEARN("rosalind_3", "fergus_like_1")]),
    TOPIC("fer_secret", "\"Why is Room 7 always booked?\"", [
      N("Fergus looks round for Rosalind. She's in the cellar. He leans in, which for Fergus means lowering his voice to the volume of most people's normal speech."),
      Fg("\"Thirty years. Every year an envelope comes, cash, by post, Room 7, the whole season. Nobody ever comes. I air it out every Sunday. I make the bed.\""),
      Fg("\"Rosalind opens the envelope. I don't ask. Some years I think about knocking on that door at night, in case. I never do.\" He laughs, but not at the end of anything. \"Here's to whoever it is.\""),
      LEARN("fergus_x_room7"), AFF("fergus", 2, "Let him tell it"),
      NOTE("fergus", "Room 7 has been booked by post, in cash, every year for thirty years. Nobody ever comes. He makes the bed every Sunday.")], { when: AFF_("fergus", 4), noEcho: true }),
  ],
  chat: [
    "\"Mind the stair, it leans.\"",
    "\"Sit, sit! The stew's been waiting for you all day.\"",
    { t: "\"Cold stew is a crime. I've reported myself twice.\"", learn: LEARN("fergus_dislike_3") },
    "\"To you!\" He raises a glass. \"You didn't ask. You never have to ask.\"",
    "\"A game after pudding? Go on. Loser buys the cocoa.\""],
  bye: "\"Night, Fergus.\""
});
TALK("rosalind", {
  meet: [
    N("Behind the inn's counter, under the board of room keys, a tall, narrow woman with horn-rimmed glasses is writing in a ledger. A ring of keys hangs at her waist."),
    Ro("\"Supper is eighteen Smug Coins. Pudding is included. Complaints are not.\"", { alias: "Woman with a ledger" }),
    Ro("\"Rosalind Mallory. I keep the books, the keys, and the guests' secrets. Fergus keeps the stories. Somebody has to keep the numbers right.\""),
    LEARN("rosalind_1"), MET("rosalind", "Rosalind Mallory")],
  hello: [
    { w: F("t8_waiter_once"), n: "Rosalind slides your wages envelope halfway across the counter, then stops it with one finger.", t: "\"Correct change. Counted twice. Good evening.\"" },
    { n: "Rosalind looks at you over her glasses, then back at the ledger.", t: "\"Good evening. Room, supper, or work?\"" }],
  topics: [
    TOPIC("ros_work", "\"Do you ever need a waiter?\"", [
      Ro("\"Now and then. Two hours, twelve Smug Coins, plates to tables, nothing dropped, no stories. Fergus does the stories.\""),
      { choice: [
        O("\"I'll do a shift tonight.\"", [
          N("Two hours of plates. Fergus calls every guest 'my friend'. A scout with a clipboard tips you in bottle caps. A sponsor asks what deck you play and doesn't listen. You don't drop anything."),
          Ro("\"Nothing dropped. Correct change at every table.\" She counts out your wages, twice. \"Twelve. Next week, if you like.\""),
          { coins: 12 },
          // Einmal-Regel (96-jobs.js): Kellnern ist eine echte Schicht, wöchentlich; die Karte gibt es nur beim ersten Mal.
          { when: NF("t8_waiter_once"), say: "rosalind", text: "\"And this. A guest paid for his pudding with it in 1998 and never came back for his change.\"" },
          { when: NF("t8_waiter_once"), cards: () => [[STORY.reward.one(["Waitress", "Barkeeper", "Grand Feast", "Beer", "Tea", "Juice"]), 1, STORY.reward.roll("JOB")]], from: "rosalind" },
          // Schicht-Zugabe wie am Brett (96-jobs.js J.PAY): jedes Mal zwei Commons, nie dieselben (STORY.reward lädt erst später: träge)
          N("From the tips saucer Fergus empties at the end of every night, two cards somebody left with the coins. \"House rule. Cards go to the waiter.\""),
          { cards: (s) => STORY.reward.distinct(2, "shift_commons", "common").cards(s), from: "rosalind" },
          { run: (s) => { s.vars.t8_waiter_week = WEEK(s); } }, { flag: "t8_waiter_once" },
          LEARN("fergus_4", "rosalind_2", "rosalind_like_2"), AFF("rosalind", 1, "Worked a shift"), AFF("fergus", 1, "Worked a shift")], { time: 120, when: (s) => s.minutes <= 1200 }),
        O("\"Maybe another week.\"", [Ro("\"The plates will wait. Fergus won't.\"")])] }], { repeat: true, noEcho: true, hint: "Shift", time: 2, when: (s) => (s.vars || {}).t8_waiter_week !== WEEK(s) }),
    TOPIC("ros_stair", "\"Your stair really does lean.\"", [
      Ro("\"It's always leaned. It's character.\" She corrects a figure in the ledger. \"Fergus says it's 'a bit wonky'. It is fourteen degrees. I measured.\""),
      LEARN("rosalind_habit")]),
    TOPIC("ros_room7", "\"Is Room 7 free?\"", [
      Ro("\"Room 7 is booked.\" She doesn't look up."),
      { choice: [
        O("\"It's always booked, though. Who's in it?\"", [Ro("\"Room 7 is booked.\" Exactly the same words, exactly the same voice. The pen doesn't stop."), LEARN("rosalind_4", "rosalind_dislike_3"), DOWN("rosalind", "Pried about Room 7")]),
        O("\"Okay. Never mind.\"", [Ro("\"Thank you.\" She means it."), LEARN("rosalind_4")])] }]),
    TOPIC("ros_quiet", "\"Do you ever get a quiet evening?\"", [
      Ro("\"After ten. Fergus goes up, the guests go up, and I do the books with the window open. You can hear the boats.\""),
      Ro("\"Guests who stay, correct change, quiet after ten. That's all a person needs.\""),
      LEARN("rosalind_like_1", "rosalind_like_3")]),
    TOPIC("ros_bill", "\"Does anybody ever skip out on the bill?\"", [
      Ro("\"Once.\" She turns back eleven years of ledger without searching. \"Here. A mainland scout. Left at dawn with two suppers unpaid.\" She taps the line. \"I wrote to his employer. He paid twice.\""),
      LEARN("rosalind_dislike_2")]),
    TOPIC("ros_secret", "\"Mrs. Mallory, what comes in the Room 7 envelope?\"", [
      N("She closes the ledger. She has never closed the ledger while you were here."),
      Ro("\"Cash, for the season. A note: 'Room 7, as always.' The same handwriting for thirty years.\""),
      Ro("\"And something else.\" She looks at the kitchen door, where Fergus is singing to the stew. \"Every year, something else. I have never told Fergus what. I'm not going to tell you.\""),
      Ro("\"Not yet.\" She opens the ledger again. \"Good evening.\""),
      LEARN("rosalind_x_something_else"), AFF("rosalind", 2, "Trusted with half a secret"),
      NOTE("rosalind", "Opens the Room 7 envelope every year. Besides the cash there is always something else. She has never told Fergus what.")], { when: AFF_("rosalind", 6), noEcho: true }),
  ],
  chat: [
    "\"Room 7 is booked.\"",
    "\"It's always leaned. It's character.\"",
    "\"Supper is eighteen Smug Coins. Pudding is included. Complaints are not.\"",
    { t: "\"Correct change. Rarer than you'd think. Thank you.\"", learn: LEARN("rosalind_like_2") },
    "\"He'll tell you it was a storm. It was a drizzle.\""],
  bye: "\"Good evening, Mrs. Mallory.\""
});
GIFT("fergus", { love: { shell: [3, ["\"A shell! I'll put it on the mantel with the others. Every shell's a story. This one's yours.\"", "He raises his glass to it."]], die: [4, ["\"A die! For the after-pudding game! Rosalind, look, a die!\" From the back: \"I see it.\""]] },
  hate: { star: [0, ["\"A glow star! Ha! For... the ceiling?\" He looks at the beams. \"Rosalind won't have it. She'll say it's not character.\""]] } });
GIFT("rosalind", { love: { pencil: [4, ["\"A pencil.\" She tests the point on the corner of the ledger. \"Good lead. Thank you.\" It joins three others in a perfectly straight row."]], key: [3, ["\"A key.\" She checks it against every hook on the board, out of habit. \"Not ours. Good. I'll keep it.\""]] },
  hate: { bottlecap: [0, ["\"A bottle cap.\" She files it in the bin. \"Thank you.\""]] } });
CARDS("fergus", { tiers: { low: ["\"For me? To you!\" He raises a glass."], mid: ["\"Now that's a pudding of a card!\""], high: ["\"You'll have supper free tonight. Don't tell Rosalind.\" From the back: \"I heard.\""], top: ["He puts the card up on the shelf behind the bar, between the good whiskey and his wedding picture, and moves the whiskey along to make room. \"To you. Just to you.\""] },
  key: { "Barkeeper": "\"A Barkeeper! That's me! Well, that's Hamish. That's all of us.\"", "Grand Feast": "\"A Grand Feast! That's Saturday at the Anchor!\"" },
  hero: { "Fairy Queen Crestina, the Creation Fairy": "\"Crestina! Makes something out of nothing. Like Rosalind with the books.\"" } });
DUEL("fergus", { need: 1, yes: "\"After pudding! Sit! Loser buys the cocoa.\"", no: "\"Supper rush! Four plates, two arms! Later!\"",
  win: "\"Ha! You've beaten me! To you! You're buying the cocoa anyway, it's tradition.\"", lose: "\"The feast always wins! To me! Cocoa's on you.\"" });
DUEL("rosalind", { never: true, no: "\"A woman who keeps the books and the guests' secrets shouldn't sit down at a table where people bluff. Good evening.\"", yes: "\"No.\"", win: "\"Well.\"", lose: "\"Well.\"" });
SMALL("fergus", { card: ["\"A guest left it under the pudding plate. Finders keepers!\""], coins: ["\"Tip jar's overflowing! Have some! Don't tell Rosalind!\""], thing: ["\"Found it in the cellar! Story's free. Thing's free. Everything's free tonight!\""] });
SMALL("rosalind", { card: ["\"Left behind in Room 3. Unclaimed for a month. The rules say it's lost property. I say it's yours.\""], coins: ["\"You were undercharged last time. I'm correcting it in your favor.\""], thing: ["\"From the lost-property drawer. Thirty days. It's yours.\""] });
}

// ═══════════ Gus Pallino, Coin-Op Cove ═══════════
{ const Gu = say("gus");
const ARC = (s) => s.arcade || {};
TALK("gus", {
  meet: [
    N("Coin-Op Cove hums and blinks. Behind the counter a man in a Hawaiian shirt with welding goggles pushed up on his forehead is elbow-deep in an open cabinet. His forearms are covered in pixel tattoos."),
    Gu("\"Every cabinet's a puzzle I built myself. Solve it and she pays. Don't solve it and she also pays. Me.\"", { alias: "Arcade owner in welding goggles" }),
    Gu("\"Gus Pallino. Beta tester, first generation, before anyone knew what a combo was. Now I rescue old holo-pods and teach them new tricks. Don't kick her. She remembers.\""),
    LEARN("gus_1", "gus_2"), MET("gus", "Gus Pallino")],
  hello: [
    { w: (s) => !!(s.flags || {}).arcade_corner_solved, n: "Gus sees you and salutes with a soldering iron.", t: "\"The kid who counted to five! She's still blinking. She's been blinking since you did it.\"" },
    { w: (s) => !!ARC(s).cornerOn, n: "The corner cabinet is lit. Gus keeps glancing at it, like a man checking on a baby.", t: "\"She's on. She's ON. Go easy on her.\"" },
    { n: "Gus is muttering lovingly to a circuit board.", t: "\"Easy, girl. Easy. Oh! Customer. Hi! Don't kick anything.\"" }],
  topics: [
    TOPIC("gus_beta", "\"You were a beta tester? For the actual first Pixel Parties?\"", [
      Gu("\"Day one, kid. We played on paper prototypes with stickers on. Half the cards didn't have numbers yet. Chuck kept changing them while we played.\""),
      Gu("\"Chuck and me, we're the same animal. Tinkerers. He breaks rules, I break cabinets, we both fix 'em better.\""),
      LEARN("gus_5", "gus_like_1"),
      { choice: [
        O("\"What was the first card you ever played?\"", [Gu("\"Fireball. Obviously. Everyone's first card is Fireball.\" He beams. \"A connoisseur's question!\""), LEARN("gus_like_3"), UP("gus", "Asked a connoisseur's question")]),
        O("\"The new cards are way better though.\"", [Gu("\"New cards.\" He winces. \"Three paragraphs of text and a footnote. My first-edition cards say 'deal damage'. Then they deal damage.\""), LEARN("gus_dislike_3"), DOWN("gus", "Praised the new cards")])] }]),
    TOPIC("gus_claw", "\"Is the claw machine rigged?\"", [
      N("Gus puts down the soldering iron. Behind the prize counter, a student in taped glasses gasps."),
      Gu("\"RIGGED.\" He covers the claw's glass with both hands, as if to stop it hearing. \"She's not rigged. She's DISCERNING.\""),
      LEARN("gus_dislike_2", "wynn_dislike_1"), DOWN("gus", "Called the claw rigged"), DOWN("wynn", "Called the claw rigged")], { noEcho: true }),
    TOPIC("gus_deck", "\"What do you play?\"", [
      Gu("\"Day One. First-edition cards only. Burn and Attacks. No combo, no engine, no three-paragraph nonsense. I point and things explode.\""),
      DECK("gus"), LEARN("gus_4", "gus_deck")]),
    TOPIC("gus_ed", "\"Do you know Ed from the Academy?\"", [
      Gu("\"ED.\" Pure joy. \"Ed tried to fix a cabinet with chewing gum and a bobby pin, and it WORKED. Kid's a menace. Kid's a natural.\""),
      LEARN("gus_like_2")], { when: F("met_ed") }),
    TOPIC("gus_solder", "\"You look stuck. Can I help?\"", [
      Gu("\"Out of solder. Middle of a rewire, and she's half-open, and I'm out.\" He looks at you hopefully. \"Hob down the quay has the good stuff. The old kind, sixty-forty. If you're going that way.\""),
      { flag: "t8_gus_solder" }, NOTE("gus", "Ran out of solder in the middle of a rewire. Hob at the tackle shop sells it.")], { when: (s) => !s.flags.t8_gus_solder }),
    TOPIC("gus_solder_done", "Hand him the reel of solder wire.", [
      TAKE("Solder Wire"),
      Gu("\"Sixty-forty! You BEAUTY.\" Five minutes later, the half-open cabinet sings a little arpeggio and lights up from the bottom."),
      Gu("\"She says thank you. I say thank you. Here, take this. First edition. They printed it before they knew what it did.\""),
      { card: "Critical Strike", rarity: "uncommon", from: "gus" }, AFF("gus", 3, "Brought him solder"), AFF("hob", 1, "Bought solder for Gus")], { when: HAS("Solder Wire"), noEcho: true }),
    TOPIC("gus_corner", "Ask about the dark cabinet in the corner.", [
      Gu("\"Her?\" He doesn't look at it. \"She's off. She stays off until you've cleared everything else in here. Then we'll talk.\""),
      LEARN("gus_3")], { when: (s) => !ARC(s).cornerOn, noEcho: true }),
    TOPIC("gus_secret", "\"Who built the corner cabinet, Gus?\"", [
      N("He puts the screwdriver down. He takes the goggles off his forehead. You get the feeling this is the most serious he ever is."),
      Gu("\"Somebody you've heard of. Somebody everybody's heard of now. She worked my counter, one summer, before she was anybody. Built that puzzle the last week.\""),
      Gu("\"It's the last one. Of the whole series she started. Nobody's ever solved it. Not in my cove, not anywhere.\" He puts the goggles back on. \"Clear the rest and I'll plug her in. That's all I'm saying.\""),
      LEARN("gus_x_famous_builder"), AFF("gus", 1, "Asked about the corner one"),
      NOTE("gus", "The switched-off corner cabinet holds the last puzzle of a series by someone now famous. Nobody has ever solved it.")], { when: (s) => AFFD(s, "gus") >= 5 && !ARC(s).cornerOn, noEcho: true }),
    TOPIC("gus_solved", "\"I did it. The corner cabinet.\"", [
      Gu("\"I KNOW.\" He comes round the counter and shakes your hand with both of his, oily. \"Twelve years she's been dark. Twelve years! Wait till I tell... no. I won't tell her. She'll know. She always knows.\""),
      AFF("gus", 4, "Solved the corner cabinet"), LEARN("gus_x_corner_solved")], { when: (s) => !!(s.flags || {}).arcade_corner_solved, noEcho: true }),
  ],
  chat: [
    "\"Don't kick her. She remembers.\"",
    "\"First edition, kid. Before anyone knew what a combo was.\"",
    "\"Every cabinet's a puzzle I built myself.\"",
    { t: "\"People who kick machines. There's a special place for them. It's outside.\"", learn: LEARN("gus_dislike_1") },
    "\"She's running hot today. She likes it when you watch.\""],
  bye: "\"See you, Gus.\""
});
GIFT("gus", { love: { token: [5, ["\"A TOKEN. A real one. Old mint!\" He holds it up under the light. \"This is from the first cove. Before mine. Where did you... never mind. Never mind!\"", "It goes in a little velvet box under the counter."]], key: [3, ["\"A key! Cabinet key. Not mine. Somebody's. I'll find the cabinet.\""]] },
  hate: { flower: [0, ["\"A flower!\" He looks at the cabinets. \"Pollen. In the fans.\" He puts it outside the door, very carefully, like evicting a guest."]] } });
CARDS("gus", { tiers: { low: ["\"New card? Hm. Does it fit in two lines?\""], mid: ["\"Okay, that's a good one. Even the new ones are sometimes good. Don't tell anyone I said.\""], high: ["\"Kid. KID. That's a keeper.\""], top: ["\"That goes in the glass case. Next to my first Fireball. You've got no idea.\""] },
  key: { "Hand of Death": "\"Hand of Death! First printing! I was THERE when they named it.\"", "Storm Ring": "\"Storm Ring. Ooh. She's spicy.\"" },
  hero: { "Chuck, the Crazy Veteran": "\"Chuck! On a CARD! He hates it. I love it. I've got four.\"", "Bomb Berserker Bartas": "\"Bartas! Point and explode. My man.\"" } });
DUEL("gus", { need: 2, yes: "\"A duel! Old school! Point and explode, kid!\"", no: "\"Can't, she's half-open. Next time!\"", win: "\"Beaten! By a modern deck! I'll allow it. Once.\"", lose: "\"BOOM. Day one, kid. Day one.\"" });
SMALL("gus", { card: ["\"Found it inside a cabinet. Old card. They're always in the cabinets.\""], coins: ["\"Refund! She ate your coin last week. She's sorry.\""], thing: ["\"Spare part. Not a part of anything anymore. Yours.\""] });
}

// ═══════════ Wynn Achterberg, Prize Counter ═══════════
{ const Wy = say("wynn");
TALK("wynn", {
  meet: [
    N("At the prize counter of Coin-Op Cove a short, round-faced student in taped glasses and a claw-machine hoodie is arranging plush toys by some system only he understands."),
    Wy("\"It's not luck. It's grip strength on a timer. The timer is luck.\"", { alias: "Student at the prize counter" }),
    Wy("\"Wynn. Second year, Commons. I work the prize counter. Plush for trinkets, fair rates. I have a spreadsheet.\""),
    LEARN("wynn_1", "wynn_3"), MET("wynn", "Wynn Achterberg")],
  hello: [
    { w: F("t8_wynn_secret"), n: "Wynn gives you the nod of a co-conspirator.", t: "\"Hi. We don't talk about the thing. Want a tip about the timer? That's the official reason you're here.\"" },
    { n: "Wynn looks up from a laptop full of numbers.", t: "\"Hi! I have data. Do you want data?\"" }],
  topics: [
    TOPIC("wynn_tip", "\"Any tips for the claw?\"", [
      Wy("\"Okay. Center the claw over the label, not the head. Drop on the second beep, not the first. The timer gives you eleven seconds. Use nine.\""),
      Wy("\"None of that changes the odds. But it makes you FEEL like it does, and that's sixty percent of the claw.\""),
      LEARN("wynn_2", "wynn_habit"),
      { choice: [
        O("\"So it's rigged, basically.\"", [Wy("\"Don't call it rigged.\" He actually puts his hand over the machine. \"She can hear you.\""), LEARN("wynn_dislike_1"), DOWN("wynn", "Called the claw rigged")]),
        O("\"Can I see your spreadsheet?\"", [Wy("\"You... want to see the spreadsheet?\" He turns the laptop round with shaking reverence. \"Nobody wants to see the spreadsheet.\""), LEARN("wynn_like_3"), UP("wynn", "Asked to see the spreadsheet")])] }]),
    TOPIC("wynn_inya", "\"Do you know Inya?\"", [
      Wy("\"Inya.\" He pushes his glasses up. \"My arcade rival. She beat my high score on Gutter Run by eleven points. Eleven. I have it in a spreadsheet. I've made a graph.\""),
      Wy("\"She's brilliant. I'm going to beat her. Those are both true.\""),
      LEARN("wynn_4", "wynn_like_1")], { when: AND(F("met_inya"), (s) => KNOWS(s, "inya_x_arcade")) }),   // erst, wenn Rowan weiß, dass Inya in der Arcade spielt
    TOPIC("wynn_tomi", "\"Tomi said you two have a business going.\"", [
      Wy("\"Tomi! My business partner. We're working on a, um. Venture. It involves plush. That's all I can say under the agreement.\""),
      LEARN("wynn_like_2")], { when: AND(F("met_tomi"), (s) => KNOWS(s, "tomi_x_wynn_venture")) }),   // erst, wenn Tomi es erzählt hat (amb_tomi, Arcade)
    TOPIC("wynn_deck", "\"What do you play?\"", [
      Wy("\"Prize Counter. Plush, dolls and dummies. It looks harmless. It's statistically optimized to look harmless.\""),
      DECK("wynn"), LEARN("wynn_deck")]),
    TOPIC("wynn_secret", "\"How come you always win a plush right when the arcade's busy?\"", [
      N("Wynn freezes. A plush rabbit, halfway to its shelf, hangs in the air."),
      Wy("\"I... practice?\" A long pause. He lowers his voice. \"Okay. Gus pays me. A bit. To win one now and then, when people are watching. If nobody ever wins, nobody plays. If somebody wins, everybody thinks they're next.\""),
      Wy("\"The odds are the same! I just... win at them. Visibly. It's marketing. Please don't tell Inya, she'll put it in a graph.\""),
      LEARN("wynn_x_paid_wins"), { flag: "t8_wynn_secret" }, AFF("wynn", 2, "Kept the plush secret"),
      NOTE("wynn", "Gus pays him to win the odd plush in front of people so the claw stays popular.")], { when: AFF_("wynn", 4), noEcho: true }),
  ],
  chat: [
    "\"It's not luck. It's grip strength on a timer.\"",
    "\"Don't call it rigged. She can hear you.\"",
    { t: "\"Sticky buttons. Somebody had a soda. I know who. I have data.\"", learn: LEARN("wynn_dislike_2") },
    { t: "\"Lost a bear to the gap yesterday. Right between the glass and the chute. I'm still not over it.\"", learn: LEARN("wynn_dislike_3") },
    "\"Eleven seconds. Use nine.\""],
  bye: "\"See you, Wynn.\""
});
GIFT("wynn", { love: { token: [4, ["\"A token! For the claw! For SCIENCE!\" He logs it in the spreadsheet before he puts it away."]], die: [3, ["\"A die! Six-sided, fair. Probably. I'll roll it a thousand times to be sure.\" He is serious."]] },
  hate: { flower: [0, ["\"A flower.\" He looks at it as if it might be a variable. \"I don't know how to... thank you? Thank you.\""]] } });
CARDS("wynn", { tiers: { low: ["\"Thank you! Logged.\""], mid: ["\"Oh, that's a good one. Statistically.\""], high: ["\"That's... that's a lot of value. I'm updating my model of you.\""], top: ["\"I don't have a column for this.\" He makes one."] },
  key: { "Test Dummy": "\"A Test Dummy! For TESTING!\"", "Mean Cute Cat": "\"Mean Cute Cat. Looks harmless. Isn't. Like the claw.\"" },
  hero: { "Visionary Genius Heinz": "\"Heinz! An inventor! A man of data!\"", "Cute Annoyance Mini": "\"Mini! Looks like a plush. Is a weapon.\"" } });
DUEL("wynn", { need: 1, yes: "\"A duel! Sure! I'll log it.\"", no: "\"Can't leave the counter. Somebody might win something.\"", win: "\"Logged. Huh. You were nine seconds faster than average per turn.\"", lose: "\"Grip strength on a timer!\"" });
SMALL("wynn", { card: ["\"Spare from the prize stock. Don't tell Gus. Actually he knows. He knows everything.\""], coins: ["\"Refund! She ate your token. It's in my spreadsheet.\""], thing: ["\"A plush. Well. A very small plush. It fell in the gap.\""] });
}

// ═══════════ Enzo Bassi, Kartenhändler ═══════════
{ const En = say("enzo");
// Binder: je Karte einmal; drei wechselnde Seiten je Tag (Preis nach Seltenheit)
const BINDER = [["Poison Pollen", "uncommon", 30], ["Toxic Trap", "uncommon", 30], ["Magnetic Glove", "uncommon", 30], ["Loot the Leftovers", "uncommon", 30],
  ["Sickly Cheese", "uncommon", 30], ["Intrude", "uncommon", 30], ["Invisibility Cloak", "rare", 75], ["Dark Gear", "rare", 75], ["The Yeeting", "rare", 75]];
const PAGE = (s) => { const free = BINDER.filter(b => !(s.flags || {})["t8_enzo_" + b[0]]); const out = [];
  for (let k = 0; k < 3 && out.length < free.length; k++) { const b = free[(s.day * 2 + k * 4) % free.length]; if (out.indexOf(b) < 0) out.push(b); } return out; };
const SELL = BINDER.map(b => ({ text: b[0] + ", " + b[1] + ". (" + b[2] + " Smug Coins)", when: (s) => PAGE(s).indexOf(b) >= 0 && (s.coins || 0) >= b[2], steps: [
  { coins: -b[2] }, { card: b[0], rarity: b[1] }, { flag: "t8_enzo_" + b[0] },
  En("\"Pleasure, my friend. Where's it from? From my table. Before that, history.\"")] }));
TALK("enzo", {
  meet: [
    N("At a folding table hung with toploaders, a man in a leather jacket and sunglasses, at night, is flicking through a binder with one finger. Gold teeth glint on the left side when he smiles, which is constantly."),
    En("\"Seventy-five percent, my friend. I pay more because I pay no rent.\"", { alias: "Card dealer in sunglasses" }),
    En("\"Enzo. Enzo Bassi, from Genoa, via everywhere. Singles, every rarity. Counterfeit sleeves, as a joke. Mostly.\""),
    LEARN("enzo_1", "enzo_2", "enzo_3"), MET("enzo", "Enzo Bassi")],
  hello: [
    { w: F("t8_enzo_returned"), n: "Enzo's smile arrives a fraction late, but it arrives.", t: "\"My conscience. Walking around on two legs. Buying anything today?\"" },
    { n: "Enzo lowers his sunglasses an inch to look at you.", t: "\"My friend. You have the face of a buyer.\"" }],
  topics: [
    TOPIC("enzo_binder", "Look through his binder.", [
      En("\"Three pages tonight. Tomorrow, three different pages. The binder moves, like the tide.\""),
      { choice: [...SELL, O("\"Just looking.\"", [En("\"Of course. Of course.\" The binder closes, gently, on your page. \"The cards are shy, my friend. They only open for a buyer.\"")])] }], { repeat: true, noEcho: true, hint: "Shop", time: 4 }),
    TOPIC("enzo_haggle", "\"Knock a coin off?\"", [
      En("\"A COIN?\" He clutches his heart. \"My friend, I haggle in tens. A coin is not a haggle. A coin is an insult with small change.\""),
      LEARN("enzo_dislike_3"), DOWN("enzo", "Haggled over a coin")]),
    TOPIC("enzo_from", "\"Where do your cards come from?\"", [
      En("\"Where's it from? From my table. Before that, history.\" The sunglasses come down an inch. \"Next question, my friend.\""),
      LEARN("enzo_dislike_2")]),
    TOPIC("enzo_mika", "\"Mika at the Sleeve & Binder says your prices are robbery.\"", [
      En("\"Mika!\" Delight. \"She knows her prices. She knows MY prices. Respect. One day I buy her store. One day she buys my table. We'll see.\""),
      LEARN("enzo_4", "enzo_like_2")], { when: F("met_mika") }),
    TOPIC("enzo_dot", "\"Constable Pryor's coming down the market.\"", [
      N("Enzo's binder closes. His sunglasses go back up. For about four seconds he is a man selling nothing at an empty table."),
      En("\"Constable. Lovely evening.\" When she's passed: \"That woman has a bicycle and a grudge. Both squeak.\""),
      LEARN("enzo_dislike_1")], { noEcho: true }),
    TOPIC("enzo_deck", "\"What do you play?\"", [
      En("\"Poison, stuns, a little theft. Fast, cheap, with a smile. Like business.\""),
      DECK("enzo"), LEARN("enzo_deck")]),
    TOPIC("enzo_secret", "\"Some of your stock comes from a barefoot kid with very big pockets.\"", [
      N("Enzo takes off his sunglasses entirely. Without them, he looks tired, and a good deal older."),
      En("\"She brings me shiny cards. I give her coins. Fair coins. More than seventy-five.\" A pause. \"She's saving for something. I don't ask.\""),
      En("\"So. You've got me. What do you want, my friend?\""),
      LEARN("enzo_x_buys_from_nell"),
      { choice: [
        O("\"Put everything she brought you in a box and leave it at the police station. No name.\"", [
          En("\"The whole box? To the CONSTABLE?\" He looks at you for a long time. Then he laughs, short. \"You're a hard man. Fine. Tomorrow. No name.\""),
          En("\"And I keep buying from the kid. Things that are hers. Shells. Sea glass. She still gets her coins.\""),
          { flag: "t8_enzo_returned" }, AFF("enzo", -1, "Made him return the cards"), AFF("dot", 2, "A box of stolen cards turned up at the station"),
          NOTE("enzo", "Bought cards from Nell. You made him leave them at the police station; he still buys shells and sea glass from her.")]),
        O("\"Nothing. Just stop buying cards from a twelve-year-old.\"", [En("\"...Fair.\" He puts the sunglasses back on. \"I'll buy her shells. Shells are honest.\""), AFF("enzo", 1, "Let him off with a warning")])] }], { when: (s) => !!s.flags.t8_nell_sweets, noEcho: true }),
  ],
  chat: [
    "\"Seventy-five percent, my friend.\"",
    "\"Counterfeit sleeves. A joke. Mostly.\"",
    { t: "\"Cash. Quick. A deal that's done before the gull lands. That's beauty.\"", learn: LEARN("enzo_like_1") },
    { t: "\"A quick deal is a happy deal.\"", learn: LEARN("enzo_like_3") },
    "\"Where's it from? From my table.\""],
  bye: "\"Ciao, Enzo.\""
});
GIFT("enzo", { love: { bottlecap: [3, ["\"A bottle cap with a star.\" He holds it up and lowers the sunglasses. \"Mint condition. I could sell this.\" He doesn't. He pockets it."]], key: [4, ["\"A key. To what? Doesn't matter. Keys are always worth something to somebody.\""]] },
  hate: { pencil: [0, ["\"A pencil.\" He looks at it as if it's a receipt. \"I don't write things down, my friend. That's the whole system.\""]] } });
CARDS("enzo", { tiers: { low: ["\"For me? Seventy-five percent of nothing is nothing. Thank you.\""], mid: ["\"A good card. I could sell this.\" A pause. \"I won't. Grazie.\""], high: ["\"My friend, you're bad at business. I like you.\""], top: ["\"...No price.\" The sunglasses come off. \"Grazie.\""] },
  key: { "Invisibility Cloak": "\"Invisibility Cloak. Every dealer's favorite.\"", "Poison Pollen": "\"Poison Pollen. A little at a time. Like interest.\"" },
  hero: { "Fiona, the Princess of Blackport": "\"Fiona! A princess. Expensive taste. I approve.\"", "Medea, the Swamp Witch": "\"Medea. Dirty and clever. My kind of witch.\"" } });
DUEL("enzo", { need: 2, yes: "\"Business is slow. A game, then. Fast and cheap.\"", no: "\"Customers, my friend. Money waits for no one.\"", win: "\"Ha! You got me. That's going to cost me. In pride.\"", lose: "\"Fast, cheap, with a smile. Like business.\"" });
SMALL("enzo", { card: ["\"From the bargain box. Don't tell anyone I have a bargain box.\""], coins: ["\"Your change, my friend. I round up. Rarely.\""], thing: ["\"Here. History. Don't ask.\""] });
}

// ═══════════ Hamish Rourke, The Mulligan ═══════════
{ const Hm = say("hamish");
const MENU = [["The Mulligan", 8, "\"Ginger, lime, a wee bit of patience. That's a Mulligan. Throw it back and try again.\""],
  ["Top Deck", 8, "\"Strawberry float. Whatever's on top is the best part. Like your deck, next game.\""],
  ["First Round", 10, "\"Sunrise soda with a wee flag on it. Whoever drinks it sits down first. Twice, mind; then it's just juice.\""],
  ["Chaser", 8, "\"Cherry cola, one big cube. For folk who like to see what the other side does before they move. Good for two games.\""],
  ["Poker Face", 6, "\"Sour lemonade. Finish it without wincing and nothing else can rattle you.\""],
  ["Double or Nothing", 10, "\"Cold brew under sweet cream. Two straws. Half of it's a bet you already lost.\""],
  ["Last Call", 12, "\"Blue cream soda. Drink it slow. It's the last thing I sell before the shutters, and it knows it.\""],
  ["Wild Card", 10, "\"Purple punch. Tastes different to everybody. Does something different to everybody. I'm not telling.\""],
  ["Lucky Seven", 40, "\"Lucky Seven.\" He doesn't flourish. He just makes it, very carefully, and nobody at the bar says a word."]];
TALK("hamish", {
  meet: [
    N("Behind the bar of The Mulligan a young man with red curls, suspenders and a bow tie is spinning a cocktail shaker in each hand, freckled forearms flashing."),
    Hm("\"Ginger, lime, a wee bit of patience. That's a Mulligan.\" Flourish. \"Throw it back and try again.\"", { alias: "Barman with two shakers" }),
    Hm("\"Hamish. Spectral, fourth year. Weekends I mix the magic. Alcohol-free, before you ask. This is a temple of mocktails.\""),
    LEARN("hamish_1", "hamish_2"), MET("hamish", "Hamish Rourke")],
  hello: [
    { w: F("t8_hamish_secret"), n: "Hamish slides a coaster in front of you and taps it twice.", t: "\"For the keeper of secrets. What'll it be?\"" },
    { n: "Hamish catches a shaker behind his back without looking.", t: "\"Evening! What'll it be? Don't say 'something real'.\"" }],
  topics: [
    TOPIC("ham_menu", "Order a drink.", [
      Hm("\"House specials. Every one does a wee something. Only the first one in a day works, mind. After that it's just a lovely drink.\""),
      { choice: [...MENU.map(([n, p, line]) => BUY(n + ". (" + p + " Smug Coins)", p, [GET(n), Hm(line)], { when: (s) => (s.coins || 0) >= p && (n !== "Lucky Seven" || AFFD(s, "hamish") >= 3) })),
        O("\"Make it a real one.\"", [Hm("\"No.\" The shaker stops dead. \"I will not make it 'real'. This is a temple of mocktails. Real is what you are after one of these.\""), LEARN("hamish_dislike_1"), DOWN("hamish", "Asked for a 'real' drink")]),
        O("\"Just watching you work.\"", [Hm("\"Free show. Tips welcome. Applause compulsory.\"")])] }], { repeat: true, noEcho: true, hint: "Shop", time: 3 }),
    TOPIC("ham_josie", "\"Does Josie mind you inventing drinks?\"", [
      Hm("\"Josie lets me 'experiment'. Fires me once a month. Affectionately. Rehires me the next morning with a coffee.\""),
      Hm("\"She's like an aunt. The kind who'd fight a shark for you and then tell you off for being near the shark.\""),
      LEARN("hamish_3", "hamish_like_1")]),
    TOPIC("ham_darts", "\"Do you play darts?\"", [
      Hm("\"With Kenji, after closing. Loser washes the shakers. I wash the shakers a lot.\""),
      LEARN("hamish_4", "hamish_like_2", "hamish_like_3"),
      { choice: [
        O("\"Give me a throw.\"", [N("You throw. It hits the board, which at The Mulligan counts as a triumph."), Hm("\"On the board! Kenji would weep. Here, that one's on the house.\""), UP("hamish", "Threw a dart with him")]),
        O("\"Not my game.\"", [Hm("\"Fair. More shakers for me to wash.\"")])] }]),
    TOPIC("ham_ginger", "\"Can I just get a ginger beer?\"", [
      Hm("\"A ginger beer.\" He reaches into the cooler and frowns. \"Warm. Somebody unplugged it. WARM ginger beer. That's the end of civilization, that is.\""),
      LEARN("hamish_dislike_2")]),
    TOPIC("ham_deck", "\"Do you play cards?\"", [
      Hm("\"Gates to Hell! Potions and a demon gate, mixed like drinks. A splash of this, a dash of that, and something terrible comes through the door.\""),
      DECK("hamish"), LEARN("hamish_deck")]),
    TOPIC("ham_secret", "\"How does the Lucky Seven actually work?\"", [
      N("For once, no flourish. Hamish wipes the same patch of bar three times."),
      Hm("\"I don't know.\" Very quietly. \"Honest to God, I don't. I didn't invent it. Madame Oru gave me the recipe on a card, upside down. Said 'seven of these and no more, in any week'.\""),
      Hm("\"I've tried it with every variation. Without her card, it's just lime soda. With it...\" He shrugs, the shaker hanging in one hand. \"Don't tell Josie. She thinks I'm a genius. I'm a lad with a recipe.\""),
      LEARN("hamish_x_oru_recipe"), { flag: "t8_hamish_secret" }, AFF("hamish", 2, "Kept the Lucky Seven quiet"),
      NOTE("hamish", "Got the Lucky Seven recipe from Madame Oru and has no idea why it works.")], { when: AFF_("hamish", 5), noEcho: true }),
  ],
  chat: [
    "\"Throw it back and try again.\"",
    "\"No, I will not make it 'real'.\"",
    { t: "\"Spilled ice. On the floor. Where people walk. In the dark.\" He shudders.", learn: LEARN("hamish_dislike_3") },
    "\"Darts after closing? Loser washes the shakers.\"",
    "\"Every drink's a magic trick. The trick is you feel better.\""],
  bye: "\"Cheers, Hamish.\""
});
GIFT("hamish", { love: { feather: [3, ["\"A feather! For a dart flight! I'll make a lucky one. Kenji will claim it's cheating.\""]], star: [4, ["\"A glow star! For the back bar! Under the blacklight it'll look like a galaxy.\"", "It's on the mirror within a minute."]] },
  hate: { pebble: [0, ["\"A rock.\" He drops it in a glass, considers it. \"Lava on the rocks. No. No, that's terrible.\" He laughs anyway."]] } });
CARDS("hamish", { tiers: { low: ["\"For me? Cheers!\" Flourish."], mid: ["\"Ooh, a good one. Goes in the shaker.\""], high: ["\"That's top shelf, that is. Top shelf!\""], top: ["\"I'm naming a drink after you. It'll be green. Everyone's will be green.\""] },
  key: { "Demon's Gate": "\"Demon's Gate! Shaken, not stirred.\"", "Phoenix Tackle": "\"Phoenix Tackle! Hot and fizzy. Like ginger beer done right.\"" },
  hero: { "Nicolas, the Hidden Alchemist": "\"Nicolas! An alchemist! The original barman.\"" } });
DUEL("hamish", { need: 2, yes: "\"After the rush. Or during. I can deal with one hand.\"", no: "\"Bar's three deep! Later!\"", win: "\"You've beaten me! Shaker's on you. Washing it, I mean.\"", lose: "\"Mixed, shaken, served!\" Flourish." });
SMALL("hamish", { card: ["\"Somebody paid their tab in cards. This one's yours.\""], coins: ["\"Tips were good! Tips trickle!\""], thing: ["\"A wee something. Don't drink it. It's not a drink.\""] });
}

// ═══════════ László Vrba, die Ecke der Mulligan ═══════════
{ const Lz = say("laszlo");
TALK("laszlo", {
  meet: [
    N("At the corner table of The Mulligan sits a narrow man in a waistcoat with a watch chain, hair slick with pomade, a ring on four fingers. A deck runs back and forth between his fingers without him looking at it."),
    Lz("\"A friendly game. For something small. Something that makes it interesting.\"", { alias: "Man in a waistcoat" }),
    Lz("\"László. Vrba. I sit here. Josie lets me. Josie lets very few people sit near me, so you must be someone she likes.\""),
    LEARN("laszlo_1", "laszlo_3"), MET("laszlo", "László Vrba")],
  hello: [
    { w: F("t8_marisol_sleeves"), n: "László's deck stops between his fingers when he sees you.", t: "\"The messenger. Did she laugh? She laughed. Don't tell me.\"" },
    { n: "The deck flows from one of László's hands to the other.", t: "\"My friend. Sit. Something small. Something interesting.\"" }],
  topics: [
    TOPIC("las_double", "\"What do you play for?\"", [
      Lz("\"Coins. Small ones. And when somebody says 'make that double', I almost always say yes.\" He smiles. \"Double? You read my mind. I love it when people read my mind.\""),
      LEARN("laszlo_2", "laszlo_like_3"),
      { choice: [
        O("\"I'd quit while I was ahead, personally.\"", [Lz("\"Quit.\" The deck pauses. \"People who stop in time. They have such boring stories.\""), LEARN("laszlo_dislike_1"), DOWN("laszlo", "Said he'd stop in time")]),
        O("\"Luck's just a coin flip, though.\"", [Lz("\"Luck, my friend, is just patience that dresses better.\""), LEARN("laszlo_like_1")])] }]),
    TOPIC("las_count", "Count the cards in your head as he deals, out loud.", [
      Lz("\"Ah.\" The rings click on the table. \"Counting. Out loud. At my table.\""),
      Lz("\"Do it in your head, like a gentleman. Out loud is how a friendly game stops being friendly.\""),
      LEARN("laszlo_dislike_2"), DOWN("laszlo", "Counted cards out loud")], { noEcho: true }),
    TOPIC("las_coffee", "Bring him a coffee from the bar.", [
      { coins: -2 },
      Lz("\"Josie's coffee.\" He wraps both ringed hands round it. \"The only honest thing on this harbor. Thank you, my friend.\""),
      LEARN("laszlo_4", "laszlo_like_2"), UP("laszlo", "Brought him Josie's coffee")], { when: (s) => (s.coins || 0) >= 2, noEcho: true }),
    TOPIC("las_deck", "\"What's in the deck?\"", [
      Lz("\"Butterflies. A leprechaun. Big draws and the next card. The next card is always the one that matters, my friend. Always.\""),
      DECK("laszlo"), LEARN("laszlo_deck")]),
    TOPIC("las_marisol", "\"Marisol at the Noodle Bar says hello.\"", [
      N("The deck stops."),
      Lz("\"She does not.\" A thin smile. \"Marisol says many things about me. 'Hello' is not one of them.\" He starts shuffling again, a little too fast."),
      LEARN("laszlo_dislike_3")], { when: F("met_marisol") }),
    TOPIC("las_first", "\"Marisol still plays your first deck, you know.\"", [
      N("László sets the deck down on the table. You have never seen his hands empty before. They look smaller."),
      Lz("\"Still?\" Very quietly. \"Twenty-eight years. I doubled one time too many, and she took it, and I walked home with nothing in my pockets but sleeves.\""),
      Lz("\"I never asked for it back. If I asked, she'd give it. That would be worse.\"" ),
      N("He reaches into his waistcoat and brings out a small bundle of old card sleeves, gone yellow, held with a rubber band. L.V. in faded ink on the top one."),
      Lz("\"She says I owe her the sleeves. She's right. Take them. Don't say they're from me.\" A beat. \"She'll know.\""),
      GET("László's Old Sleeves"), AFF("laszlo", 2, "Told him about the deck"), LEARN("laszlo_x_first_deck"),
      NOTE("laszlo", "Lost his first deck to Marisol twenty-eight years ago and never asked for it back. Gave you his old sleeves for her.")], { when: F("t8_marisol_secret"), noEcho: true }),
    TOPIC("las_secret", "\"Why does Josie only let some students near you?\"", [
      Lz("\"Ah.\" The ringed fingers drum. \"Because I owe her money, my friend. A great deal. More than I can count, and I count very well.\""),
      Lz("\"She lets me play it off, at her table, on her terms. Students she likes, for small stakes. If I win, she takes the winnings. If I lose, I still owe. It's protection, for you. And punishment, for me.\""),
      Lz("\"She's very fair, Josie. That's the worst thing about her.\""),
      LEARN("laszlo_x_owes_josie"), AFF("laszlo", 1, "Asked him straight"),
      NOTE("laszlo", "Owes Josie a great deal of money and plays at her corner table to work it off, on her terms.")], { when: AFF_("laszlo", 5), noEcho: true }),
  ],
  chat: [
    "\"A friendly game. For something small.\"",
    "\"Double? You read my mind.\"",
    "\"Luck, my friend, is just patience that dresses better.\"",
    "\"Every loss is interesting. Every win is just a win.\"",
    { t: "\"Marisol laughs like a foghorn. You can hear it from here. Listen.\" You can't. He can.", learn: LEARN("laszlo_dislike_3") }],
  bye: "\"Another time, László.\""
});
GIFT("laszlo", { love: { die: [4, ["\"A die!\" It rolls across his knuckles and back. \"Weighted? No. Pity. Thank you, my friend.\""], LEARN("laszlo_like_1")], key: [3, ["\"A key. To a door I'll never open.\" He hangs it on his watch chain. \"Those are the best kind.\""]] },
  hate: { candle: [0, ["\"A candle.\" He holds it away from the cards. \"Fire and a deck at the same table, my friend? That's not a risk. That's just stupid.\""]] } });
CARDS("laszlo", { tiers: { low: ["\"For me? Something small. I love something small.\""], mid: ["\"Something interesting. Thank you, my friend.\""], high: ["\"Double!\" He laughs. \"You've doubled my deck.\""], top: ["\"...Interesting.\" For once, he means only that."] },
  key: { "Controlled Attack": "\"Controlled Attack. The only kind I've ever been bad at.\"", "Cardinal Beast Qinglong": "\"Qinglong! The next card, my friend. Always the next card.\"" },
  hero: { "Willy, the Valiant Leprechaun": "\"Willy! A leprechaun. My spiritual brother.\"", "Beato, the Butterfly Witch": "\"Beato. Beautiful, quick, and gone. Like a winning streak.\"" } });
DUEL("laszlo", { need: 1, busy: 5, yes: "\"Something small. Something interesting. Sit.\"", no: "\"Not tonight. Josie's watching. Josie's always watching.\"",
  win: "\"Interesting!\" He pays without a flicker. \"Every loss is interesting. Again?\"", lose: "\"The next card, my friend. Always the next card.\"",
  bet: { prize: { coins: 15 }, stake: { coins: 15 }, take: "\"Fifteen on it.\"", plain: "\"Just the table stakes.\"", leave: "\"Actually, not tonight.\"",
    yes: ["\"Fifteen. Something small. Something interesting.\""], plainYes: ["\"Table stakes. How very careful.\" He shuffles anyway."], no: ["\"Another time, my friend. I'll be here. I'm always here.\""] } });
SMALL("laszlo", { card: ["\"I won this off someone who stopped in time. It deserves better. Here.\""], coins: ["\"Winnings. Josie doesn't know about these. Something small.\""], thing: ["\"A little something. Interesting, isn't it?\""] });
}

})(defineWorld, defineScene);
</script>
