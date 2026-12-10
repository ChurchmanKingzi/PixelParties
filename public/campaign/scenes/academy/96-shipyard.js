// Pixel Academy — Kampagne, Tag 1 (Überfahrt und Ankunft auf Caldera Key).
// Stand aus dem Artefakt „Academy Playtest“. Dieser Unterordner wird vom Story-Modus (app-campaign.jsx) NICHT geladen; spielbar ist die Academy als eigener Modus unter public/academy/ (Quelle: academy/, Einstieg app-academy.jsx).
// Beim Übertragen: helpers.story (= { world, scenes }) und helpers.data (Personen, Bezeichnungen; siehe data.json) muss der Lader bereitstellen;
// io.popup({ type: 'aff' | 'met' | 'deck', … }) ist optional (ohne es entfallen nur die Einblendungen).
// Der Runner muss Texte als Funktion erlauben (text: (s) => …, ausgewertet mit dem Spielstand) und beim card-Schritt die Seltenheit (rarity) beachten; s.deck = Rowans aktuelles Deck, s.owned = Sammlung je Seltenheit.
const STORY = helpers.story, DATA = helpers.data;
const { AFF, MET, DECK, NOTE, REL, PHOTO, DECKCOUNT, WORDS, ALPHA, CHAL, CHALLENGE, CHAL_ASK, CHAL_PORCH, CHAL_OPEN, LEARN, TELL, WITNESS, FEEL, KNOWS, HEARD, OPINION, BOND, BONDV, ROWAN_BED, ROWAN_BED_SPOT } = helpers;
// WERFT UND ZOLLHAUS (Runde 7, Agent „Werft“): Dunstan Keel (Bootsbauer, Shipwright's Shop shipyard__5 und die Helling „The Slip“)
// und Kerensa Voss (Zöllnerin, Customs House shipyard__6). Bausteine aus 96-outer.js (STORY.werft, lädt vorher).
// 1. BOOTSBAU (mehrere Wochen): Auf der Helling liegt seit zwölf Jahren ein halb beplankter Rumpf, eine Bestellung der Academy
//    (Chuck Kaboom hat unterschrieben: „von Studentenhand fertigzubauen und von ihr zu benennen“). Dunstan hat nach dem Harbor Cup
//    geschworen, von Ox, Hob, Constance und Ezekiel keinen Nagel zu nehmen, bis einer der Seinen sie an ihrem eigenen Tisch schlägt.
//    Darum holt Rowan (jetzt „einer der Seinen“) das Material selbst, jeweils mit einer Partie oder einer Kartenfrage:
//      Planken (Ezekiel, Ulme aus dem Kirchhof; Duell, jedes Ergebnis) → „Elm Planks“, Flag ws_planks
//      Nieten (Hob; offene Rechnung 20 SC oder Duell) → „Copper Rivets“, ws_rivets
//      Pech (Ox, Räucherei; Duell, verloren: 15 SC oder eine Stunde Holz tragen) → „Pitch Pot“, ws_pitch
//      Segeltuch (Constance; Netz flicken + Regelfrage, fünf Tage Nähen: ws_sail_order, Var ws_sail_day) → „Sailcloth“, ws_sail
//    Arbeit an der Helling (Stelle „Work on the boat“, einmal am Tag, Dunstan an der Helling): acht Sitzungen (Var ws_work: 3 Planken,
//    2 Nieten, 2 Pech + Farbe ws_boat_color, 1 Takelage); die erste Sitzung jedes Abschnitts verbraucht das Material.
//    Danach Taufe: Namenseingabe (fx-Fenster wie der Brief, Var ws_boat_name, Flag ws_named, Var ws_named_day) → am nächsten Morgen
//    07–11 Uhr Stapellauf (ws_launched): die Helling ist danach leer (Rumpf p4_hull wird zur Laufzeit aus der Karte genommen, die
//    Felder frei; das Boot liegt am Werftsteg). Bootsfahrten vom Steg (Stelle „Take your boat out“): zum Spit (Var ws_boat_at),
//    um die Mole (ws_trip_mole), rund um Gull Rock (ws_trip_gull; die Insel hat noch keine Karte → vorgemerkt).
//    Karten: je Material eine (JOB), nach den Planken eine von Dunstan (JOB), Taufe/Stapellauf BIG + Chucks Heldenkarte.
// 2. ZOLLAUKTION (Kerensa, jeden vierten Samstag ab Tag 13, 14–17 Uhr, Stelle „The auction table“): drei verdeckte Lose (nur die
//    Außenseite, das Gewicht und die Angabe), Inhalt: alte Booster, einzelne Karten, Kuriositäten, Nieten. Mitbieter wechseln
//    (Stadtleute und Mitschüler aller Jahrgänge), bieten nach Charakter. Rowan kann einen eigenen Booster einliefern (Gebühr 10 %).
//    Zustand: Var ws_au (Los, Preis, Führender), ws_au_last (Tag der letzten Teilnahme), Flag ws_au_seen.
// Neue Gegenstände: Elm Planks, Copper Rivets, Pitch Pot, Sailcloth (sprites-items.js).
(function (world, scene) {
const W = STORY.world, L = W.locations, T = STORY.town8, WK = STORY.werft;
const { F, NF, ME, O, UP, DOWN, TOPIC, TALK, GIFT, CARDS, DUEL, SMALL, BUY, HAS, GET, TAKE, AFFD, DOW, SAT, SUN, H, AND, OR, NOT, WDAYS, PUT, OUTSIDE } = T;
const { N, say, AFF_, DAYS, WX, VIEW } = WK;
const RW = STORY.reward;
const FL = (s) => s.flags || {}, V = (s) => s.vars || {};
const MOSA = NOT(WDAYS(SUN));

// ═══════════ Figuren ═══════════
WK.reg("dunstan", { name: "Dunstan Keel", first: "Dunstan", alias: "Boatbuilder with a pencil behind his ear", color: "#c98b5a", deck: "Good Wood Takes Time", heroes: ["Layn, Defender of Deri", "Kit, the Shark Researcher", "Visionary Genius Heinz"] });
WK.reg("kerensa", { name: "Kerensa Voss", first: "Kerensa", alias: "Customs officer with a brass scale", color: "#a9b4ff", deck: "All Goods Declared", heroes: ["Arthor, the King of Blackport", "Kerthwack, the Reality Breaker", "Nomu, Wanderer of Worlds"] });
const CG = STORY.cardGift || {}, DP = STORY.duelPrize || {};
const DECKS = {
  dunstan: { h: ["Layn, Defender of Deri", "Kit, the Shark Researcher", "Visionary Genius Heinz"], a: ["Leadership", "Summoning Magic", "Toughness", "Creativity", "Inventing"],
    m: ["3-Headed Giant", "Aggressive Town Guard", "Angler Angel", "Assault Eagle", "Cavalry", "Drill Sergeant", "Field Cannon", "Golden Ankh", "Magic Cobalt", "Mystery Box", "Pocket Catapult", "Pyraga", "Scavenging Crane", "Steam Dwarf Brewer", "Steam Dwarf Diver", "Steam Dwarf Dragon Pilot", "Steam Dwarf Engineer", "Steam Dwarf Exterminator", "Steam Dwarf Miner", "Treasure Chest"],
    p: [], k: ["Steam Dwarf Engineer", "Layn, Defender of Deri", "Steam Dwarf Exterminator", "Mystery Box"] },
  kerensa: { h: ["Arthor, the King of Blackport", "Kerthwack, the Reality Breaker", "Nomu, Wanderer of Worlds"], a: ["Alchemy", "Decay Magic", "Destruction Magic", "Leadership", "Magic Arts", "Mana Mining", "Wealth", "Training"],
    m: ["Accusation", "Burning Finger", "Cold Coffin", "Control Monitors", "Divine Gift of Balance", "Fireball", "Gather Intel", "Golden Ankh", "Icebolt", "Mana Beacon", "Pollution Spewer", "Pyroblast", "Rockfall", "Royal Corgi", "Slow", "Storm Ring", "Sun Beam", "The Great Clock Tower \"Big Gwen\"", "Tool Freezer", "Treasure Chest"],
    p: ["Acid Vial", "Bottled Lightning", "Cloud in a Bottle", "Elixir of Mana", "Fire Bomb", "Healing Potion", "Horn in a Bottle", "Life Serum", "Poison Vial"], k: ["Pyroblast", "Mana Mining", "Arthor, the King of Blackport", "Pollution Spewer"] },
};
if (CG.addDeck) for (const [id, d] of Object.entries(DECKS)) CG.addDeck(id, d);
if (DP.skill) Object.assign(DP.skill, { dunstan: 4, kerensa: 6 });
if (DP.backType) Object.assign(DP.backType, { dunstan: "proud", kerensa: "relieved" });
if (DP.scene) for (const id of Object.keys(DECKS)) DP.scene(id);

// ── Plätze ──
PUT("dunstan", "w_slip", ["shipyard", 13, 40], AND(MOSA, H("08:00", "16:00")));                  // an der Helling
PUT("dunstan", "w_slip", ["shipyard", 13, 40], AND(WDAYS(SUN), H("09:00", "12:00")));             // „Saturday mornings at the slip“ – und sonntags
PUT("dunstan", "w_slip", ["shipyard__5", 9, 8], AND(MOSA, H("16:00", "19:00")));                  // in der Werkstatt
PUT("kerensa", "w_customs", ["shipyard__6", 9, 5], AND(MOSA, H("09:00", "17:00")));               // hinter der Waage

// ═══════════ Bootsbau: Zustand ═══════════
const BN = (s) => V(s).ws_boat_name || "Patience";
const WORK = (s) => V(s).ws_work || 0;
const PHASE = [[0, "Elm Planks", "ws_planks"], [3, "Copper Rivets", "ws_rivets"], [5, "Pitch Pot", "ws_pitch"], [7, "Sailcloth", "ws_sail"]];
const phaseStart = (w) => PHASE.find(p => p[0] === w) || null;
const canWork = (s) => {
  const f = FL(s), w = WORK(s);
  if (!f.ws_boat_on || w >= 8 || V(s).ws_work_day === s.day) return false;
  const p = phaseStart(w); return !p || ((s.items || {})[p[1]] || 0) > 0;
};
const SLIP = (s) => (MOSA(s) && s.minutes >= 480 && s.minutes < 900) || (WDAYS(SUN)(s) && s.minutes >= 540 && s.minutes < 660);
const MISSING = (s) => {
  const f = FL(s), it = s.items || {}, out = [];
  if (!f.ws_planks) out.push("the elm from Ezekiel at the churchyard"); else if (WORK(s) < 1 && !it["Elm Planks"]) out.push("the planks, which you've lost somewhere");
  if (!f.ws_rivets) out.push("copper rivets from Hob's tackle shop");
  if (!f.ws_pitch) out.push("pitch from Ox's kettle at the smokehouse");
  if (!f.ws_sail) out.push(f.ws_sail_order ? "the sail the Kalloways are sewing" : "sailcloth from the Kalloway sisters on the Net Green");
  return out;
};

// ═══════════ Dunstan Keel ═══════════
{ const Du = say("dunstan"), Ch = say("chuck");
TALK("dunstan", {
  meet: [
    N("On the slip at the top of the yard sits a boat that isn't one yet: a keel, a forest of ribs, and planks up to about her knees, gray with weather. Beside her a broad, sunburnt man in a navy jersey and a leather apron is planing a plank that already looks perfectly flat."),
    Du("\"Don't touch her.\" He doesn't look up. \"Ask her. Then touch her.\"", { alias: "Boatbuilder with a pencil behind his ear" }),
    N("He knocks twice on the plank with a knuckle and listens, head on one side, like a doctor. Whatever the plank says, it isn't enough."),
    Du("\"Dunstan Keel. Shipwright.\" A look at your Academy lanyard, up and down, measuring. \"Good wood takes time.\""),
    LEARN("dunstan_1", "dunstan_habit"), MET("dunstan", "Dunstan Keel")],
  hello: [
    { w: F("ws_launched"), n: (s) => "Dunstan is sitting on the empty slip with a mug of tea, looking down at the jetty where the " + BN(s) + " rides at her mooring.", t: "\"She's floating. I check every hour. She keeps on floating.\"" },
    { w: F("ws_boat_on"), n: "Dunstan is sharpening a chisel on a stone, slowly, the way other people pray.", t: "\"Apprentice.\" He has started calling you that. He doesn't seem to notice. \"Measure twice.\"" },
    { n: "Dunstan is planing the same plank as last time. Or a plank exactly like it.", t: "\"She's not late. She's seasoning.\"" }],
  topics: [
    TOPIC("dunstan_boat", "\"What's the boat on the slip?\"", [
      Du("\"An order.\" He sets the plane down. \"Academy order. Twelve years old. Signed by Chuck Kaboom himself, in green ink, on the back of a menu.\""),
      N("He takes a folded paper out of his apron, soft as cloth from handling, and reads it to you without needing to look: ONE BOAT, CLINKER, SIXTEEN FOOT. TO BE FINISHED BY A STUDENT'S HANDS AND NAMED BY THEM. C.K."),
      Du("\"Twelve years. Not one student. They come and look and say 'cool' and go to the beach.\" He folds the paper back up. \"You're a student. You've got hands.\""),
      { choice: [
        O("\"I'll finish her. Show me how.\"", [
          Du("\"Will you.\" He studies you for a long moment, the way he studies planks. Then he knocks, twice, on the gunwale. \"She says all right.\""),
          Du("\"Here's the trouble. I've no planks, no rivets, no pitch and no sail. And I can't fetch 'em.\""),
          Du("\"The elm's with Ezekiel up at the churchyard. Rivets are Hob's. Pitch is Ox's kettle. Sailcloth's the Kalloways' father's old canvas.\" Every name comes out like a splinter."),
          Du("\"Twelve years back, the Harbor Cup, I swore on this slip I'd take not a nail from any of them till one of mine beat 'em at their own table.\""),
          Du("\"You're mine now. Apprentice. Go and play 'em.\" He goes back to the plane. \"Good wood takes time. Bad oaths take longer.\""),
          { flag: "ws_boat_on" }, LEARN("dunstan_3", "dunstan_4"), AFF("dunstan", 2, "Took on the Academy's boat"),
          NOTE("dunstan", "The boat on the slip is an Academy order: finish her by hand and name her. Material: elm (Ezekiel), rivets (Hob), pitch (Ox), sailcloth (Kalloways).")]),
        O("\"Maybe another time.\"", [Du("\"She'll keep. She's kept twelve years.\"")])] }]),
    TOPIC("dunstan_boat_yes", "\"About the boat. I'll do it.\"", [
      Du("\"Will you, now.\" He hands you the order slip to read for yourself. \"Elm from Ezekiel, rivets from Hob, pitch from Ox, sail from the Kalloways. I'll not fetch 'em. Oath. You'll play 'em for me.\""),
      { flag: "ws_boat_on" }, LEARN("dunstan_3", "dunstan_4"), AFF("dunstan", 2, "Took on the Academy's boat"),
      NOTE("dunstan", "The boat on the slip is an Academy order: finish her by hand and name her. Material: elm (Ezekiel), rivets (Hob), pitch (Ox), sailcloth (Kalloways).")],
      { when: (s) => !!FL(s).t8_dunstan_boat && !FL(s).ws_boat_on }),
    TOPIC("dunstan_status", "\"How's she coming along?\"", [
      { text: (s) => { const m = MISSING(s), w = WORK(s);
        if (w >= 8) return "Dunstan runs a hand along the finished gunwale and says nothing at all, which from Dunstan is a speech.";
        return "Dunstan counts it off on his fingers. " + (w ? "\"" + WORDS(w) + " days' work in her. " : "\"Nothing in her yet. ") + (m.length ? "Still wanting: " + m.join(", ") + ".\"" : "Everything's here. Now it's hands and days.\""); } },
      { when: (s) => canWork(s), say: "dunstan", text: "\"Material's here. Get your sleeves up. At the slip, mornings and early afternoons.\"" }],
      { repeat: true, when: (s) => !!FL(s).ws_boat_on && !FL(s).ws_named, time: 1 }),
    TOPIC("dunstan_knock", "\"Why do you knock on the planks?\"", [
      Du("\"To hear if she's ready.\" He knocks. \"Hear that? Dull. Still wet in the heart. When she's dry she rings like a bell.\""),
      Du("\"People laugh. Planks don't. Planks answer.\""),
      { choice: [
        O("\"Can I try?\"", [N("You knock. The plank goes 'tock'. Dunstan nods slowly, as if you'd said something wise in a foreign language."), Du("\"See? She likes you.\""), UP("dunstan", "Knocked on a plank to listen")]),
        O("\"Wood can't talk.\"", [Du("\"No.\" Very patient. \"It can only answer.\"")])] },
      LEARN("dunstan_2")]),
    TOPIC("dunstan_strakes", "\"Do the planks have names?\"", [
      Du("\"Every one.\" He points from the keel up. \"Garboard. Second. Third, which is called Third because she's honest. Broad. Fifth. Sheer.\" He says them like a player names the cards in a deck. \"Get 'em in the wrong order and she'll never forgive you.\""),
      LEARN("dunstan_5"), UP("dunstan", "Asked the names of the strakes")]),
    TOPIC("dunstan_plywood", "\"Couldn't you just use plywood and get it done?\"", [
      N("The plane stops. The yard goes very quiet. Somewhere a gull decides not to say anything."),
      Du("\"Plywood.\" He says it like the name of a man who owes him money. \"Plywood is a sandwich pretending to be a tree.\""),
      LEARN("dunstan_dislike_1"), DOWN("dunstan", "Suggested plywood")]),
    TOPIC("dunstan_cup", "\"What happened at the Harbor Cup?\"", [
      { text: (s) => FL(s).ws_launched ? "Dunstan puts his mug down. For a long time he looks at the empty slip and not at you." : "Dunstan puts the chisel down. For a long time he looks at the half-built boat and not at you." },
      Du("\"Four games in one night. Ox first; he sold me my own Creatures back, one at a time, at auction. Hob told me a story about a shark the whole game, and I listened. Constance didn't say a word, and I lost.\""),
      Du("\"Ezekiel...\" He shakes his head. \"Ezekiel played like he had all the time in the world. He has. They all wait for him up there.\""),
      Du("\"I stood on this slip at two in the morning and swore. Not a nail. And I kept it, and the boat stopped, and I told everybody good wood takes time.\" A grim little smile. \"It's pride. With a pencil behind its ear.\""),
      LEARN("dunstan_secret", "dunstan_fear"), AFF("dunstan", 2, "Heard the truth about the Harbor Cup"),
      NOTE("dunstan", "Lost four games at the Harbor Cup twelve years ago (Ox, Hob, Constance, Ezekiel) and swore off their materials. The boat stopped because of it.")],
      { when: (s) => AFFD(s, "dunstan") >= 5 || !!FL(s).ws_launched, noEcho: false }),
    TOPIC("dunstan_deck", "\"Do you play?\"", [
      Du("\"Steam Dwarves. One at a time. Leadership, Mystery Boxes.\" He shrugs. \"For a long time it looks like a pile of planks. Then it's a ship.\""),
      DECK("dunstan"), LEARN("dunstan_deck")]),
  ],
  chat: [
    "\"Good wood takes time.\"",
    "\"Measure twice. Cut once. Swear three times.\"",
    "\"She's not late. She's seasoning.\"",
    { t: "\"Saturday mornings at the slip. Best hours God makes. Nobody wants anything.\"", learn: LEARN("dunstan_like_2") },
    { t: "\"Don't hurry me. I was hurried once. Got married.\"", learn: LEARN("dunstan_dislike_2") }],
  bye: "\"See you, Dunstan.\""
});
GIFT("dunstan", { love: {
    pencil: [4, ["\"A pencil.\" He sharpens it with a chisel on the spot and tucks it behind his other ear. \"Now I've one for measuring and one for swearing.\""]],
    candle: [3, ["\"Wax.\" He rubs it along the sole of his plane, and it slides like silk. \"Better than any oil. Thank you.\""]] },
  hate: { token: [0, ["\"Plastic?\" He taps it. \"No. Brass. Still.\" He gives it back. \"Arcade. Nothing in an arcade was ever built to last.\""]] } });
CARDS("dunstan", {
  tiers: { low: ["\"Noted.\" He knocks on it. \"Bit thin.\""], mid: ["\"That's a sound card. Seasoned.\""],
    high: ["\"Too good.\" He slides it into his apron, next to the order slip. \"Thank you, apprentice.\""], top: ["He knocks on it twice and listens. \"Rings like a bell.\""] },
  key: { "Steam Dwarf Engineer": "\"An Engineer. Stands a turn, then steps aside for something bigger out of the deck. Like an apprentice.\"", "Mystery Box": "\"A crate from the yard. Does nothing on the slip. Throw it out, though, and there's two cards in the bottom.\"", "Steam Dwarf Dragon Pilot": "\"Figurehead. Every time I throw out a card, she spits a hundred at you. Three times a turn, if the wood's good.\"", "Field Cannon": "\"A cannon. Every ship wants one. She gets hers when the Engineer's ready, not before.\"" },
  hero: { "Layn, Defender of Deri": "\"Layn. Every Dwarf comes on a hundred heavier. Seasoned. Good man.\"", "Visionary Genius Heinz": "\"Heinz. Throws away a plan a day, and the Dwarves eat the shavings.\"" },
});
DUEL("dunstan", { need: 1, yes: "\"Sit. It'll look like a pile of planks for a while.\"", no: "\"Not now. She's drying.\"",
  win: "\"Sunk on the slip.\" He nods. \"Fair. It's the start that's weak.\"", lose: "\"See? A ship.\"" });
SMALL("dunstan", { card: ["\"Found in the shavings. Card, not shaving. Yours.\""], coins: ["\"Apprentice's wage. Don't spend it on plywood.\""], thing: ["\"Off the slip. It was in her bilge. She doesn't want it.\""] });

// ── Material: Themen bei Ezekiel, Hob, Ox und Constance (in ihre Gespräche eingehängt) ──
const ON = (s) => !!FL(s).ws_boat_on;
{ const Ez = say("ezekiel");
WK.topic("ezekiel", TOPIC("ws_ez_elm", "\"Dunstan Keel sent me. Something about elm.\"", [
  Ez("\"Dunstan.\" Ezekiel turns the name over like a stone in a field. \"The storm twelve years back took the old elm by the lychgate. I sawed her myself. Six planks, quarter-sawn, stacked in the lychgate loft with sticks between.\""),
  Ez("\"Every spring I turn them. Every spring he doesn't come. He swore at the Harbor Cup to take nothing from me until one of his beat me at my own table.\" A small, dry smile. \"I have waited twelve years to be beaten. I am a patient man. Everyone up here is.\""),
  { choice: [
    O("\"Then let's play. At your table.\"", [
      { duel: "ws_elm", opponent: "ezekiel", opponentName: "Ezekiel Marsh", mustWin: false,
        onWin: [Ez("\"There.\" He lays his cards down like flowers on a grave. \"Beaten, at my own table. Tell him the oath is kept.\""), { add: { ws_beat: 1 } }, AFF("ezekiel", 1, "Beat me for Dunstan's elm")],
        onLose: [Ez("\"You played it properly.\" He gathers the cards. \"His oath said 'beat'. I shall say you did. The dead do not check, and I won't.\"")] },
      N("He takes a lantern up the ladder into the lychgate loft and hands the planks down one by one, pale and straight, smelling of rain and candle smoke."),
      GET("Elm Planks"), { flag: "ws_planks" },
      Ez("\"For the boat. And this, for the carrying.\""),
      RW.card(["Cottage at the Forest's Edge", "Disgruntled Forest Warden", "Foresta, the Guard", "Trample Sounds in the Forest", "Gravedigger's Shovel"], { table: "JOB", from: "ezekiel" }),
      { time: 30 }]),
    O("\"Another day.\"", [Ez("\"The elm will keep. So will I.\"")])] }], { repeat: true, when: (s) => ON(s) && !FL(s).ws_planks, time: 3 }));
}
{ const Hb = say("hob");
const HOB_GIVE = () => [
  N("He counts copper rivets and their little roves into a twist of brown paper, twice, and adds three for luck."),
  GET("Copper Rivets"), { flag: "ws_rivets" },
  Hb("\"And this. For your trouble. Hand-picked. Nelson picked it.\""),
  RW.card(["Steam Dwarf Engineer", "Excavator Bucket", "Teal Fishing Rod", "Diver Helmet", "Magnetic Glove"], { table: "JOB", from: "hob" }),
  { time: 20 }];
WK.topic("hob", TOPIC("ws_hob_rivets", "\"Dunstan needs copper rivets.\"", [
  Hb("\"Dunstan Keel.\" Hob sucks the cold pipe. \"Twelve years he hasn't bought a rivet off me. Orders 'em from the mainland by post at twice the price, out of pride.\""),
  Hb("\"And he's a tab here. Twenty Smug Coins, from the week before the Cup. Rivets he never paid for, for the boat he never finished.\""),
  { choice: [
    BUY("Pay Dunstan's old tab. (20 Smug Coins)", 20, [Hb("\"Paid! Twelve years! I'll frame the coins.\" He won't. He drops them in the bait tin."), ...HOB_GIVE()]),
    O("\"I'll play you for it. At your own table.\"", [
      { duel: "ws_rivets", opponent: "hob", opponentName: "Hob Penhallow", mustWin: false,
        onWin: [Hb("\"Beat by Dunstan's apprentice! That's going in the story. Bigger every year.\""), { add: { ws_beat: 1 } }],
        onLose: [Hb("\"Hungry spoon.\" Then he waves a hand. \"Ah, take 'em anyway. Tell him the tab's a story now. Forty percent of a story.\"")] }, ...HOB_GIVE()]),
    O("\"Let me think about it.\"", [Hb("\"Rivets don't rust in a paper twist. Neither do tabs.\"")])] }
  ], { repeat: true, when: (s) => ON(s) && !FL(s).ws_rivets, time: 2 }));
}
{ const X = say("tomasz");
const OX_GIVE = () => [
  N("He ladles hot pitch from the kettle into a little iron pot with a lid that doesn't quite fit. It smells of pine forests on fire."),
  GET("Pitch Pot"), { flag: "ws_pitch" },
  X("\"And a card! Commission! You stood near the good pitch!\""),
  RW.card(["Boiling Oil", "Fire Bomb", "Bottled Flame", "Smuggler's Pier", "Strong Ox Headbutt"], { table: "JOB", from: "tomasz" }),
  { time: 20 }];
WK.topic("tomasz", TOPIC("ws_ox_pitch", "\"Dunstan needs pitch for the seams.\"", [
  X("\"PITCH! From MY kettle! For DUNSTAN!\" Ox's laugh rattles the smoking racks. \"Wrong! He doesn't need pitch. He needs to say sorry. But I'll sell it. Everything's for sale.\""),
  X("\"One pot of pine pitch, finest on the island, going once, going twice, going for ONE GAME to the student!\""),
  { choice: [
    O("\"Deal.\"", [
      { duel: "ws_pitch", opponent: "tomasz", opponentName: "Tomasz \"Ox\" Wierzbicki", mustWin: false,
        onWin: [X("\"SOLD! To the student! For the whole game!\" He slaps the table. \"Free! Wrong! Paid in full!\""), { add: { ws_beat: 1 } }, { set: { ws_ox_paid: 1 } }],
        onLose: [X("\"GONE! Ha! Now, the pitch: fifteen Smug Coins, or an hour carrying oak for the smoker. Your choice. Wrong, my choice. Your choice.\"")] },
      { when: (s) => !V(s).ws_ox_paid, choice: [
        BUY("Pay fifteen Smug Coins.", 15, [X("\"SOLD!\"")]),
        O("Carry oak for an hour.", [N("You carry split oak from the yard to the smoker until your arms ring. Ox sings auction patter the whole time, selling each log to the gulls."), { time: 60 }])] }, ...OX_GIVE()]),
    O("\"Not today, Ox.\"", [X("\"Wrong! Today! ...Fine. Tomorrow.\""), ])] }
  ], { repeat: true, when: (s) => ON(s) && !FL(s).ws_pitch && s.minutes >= 720, time: 2 }));
}
{ const Co = say("constance"), Ad = say("ada"), Be = say("bess");
WK.topic("constance", TOPIC("ws_co_sail", "\"Dunstan needs sailcloth for the Academy boat.\"", [
  Ad("\"Dunstan Keel! He's alive, then!\""),
  Co("\"Father's canvas. In the net loft. Forty years.\" Constance doesn't look up from her net. \"He lost to me at the Harbor Cup. I won it. Nobody wrote it down.\""),
  Be("\"She did win it, mind.\""), Ad("\"She did.\""),
  Co("\"Two things. Mend a net with us. Then answer me one question about the game. Then we sew.\""),
  N("They sit you on an upturned crate and give you a net needle. For an hour you knot mesh while the three of them argue about a wedding in 1987 across you, and none of them loses the thread."),
  { time: 60 },
  Co("\"Now. How many Heroes does a player bring to the table?\""),
  { choice: [
    O("\"Three.\"", [Co("\"Three.\" A single nod. To Constance, that is applause."), AFF("constance", 1, "Answered properly")]),
    O("\"One. Like a captain.\"", [Co("\"Three.\" She looks at you over her net. \"A boat needs a crew. So does a deck.\"")]),
    O("\"As many as you can afford.\"", [Co("\"Three.\" Bess snorts. Ada pats your hand. \"That's Ox's answer to everything, dear.\"")])] },
  Co("\"Five days. Three sisters, three seams each.\" She says it the way other people sign contracts. \"Come back on the fifth.\""),
  { flag: "ws_sail_order" }, { run: (s) => { s.vars = s.vars || {}; s.vars.ws_sail_day = s.day; } }], { when: (s) => ON(s) && !FL(s).ws_sail_order, noEcho: false }));
WK.topic("constance", TOPIC("ws_co_sail_done", "\"Is the sail ready?\"", [
  N("The three sisters unfold it on the grass of the Net Green between them: a sail of old cream canvas, bolt-roped all round, every seam even, and no two of them sewn by the same hand."),
  Co("\"Done.\""), Ad("\"Ada did the head.\""), Be("\"Bess did the foot.\""), Co("\"I did the rest.\""),
  GET("Sailcloth"), { flag: "ws_sail" },
  Co("\"Tell him he can come and say thank you himself.\" A beat. \"Tuesday.\""),
  RW.card(["Spider Silk Bridge", "Capture Net", "Crimson Web", "Cloud Pillow", "Tengu Windstorm"], { table: "JOB", from: "constance" }),
  { time: 15 }], { when: (s) => !!FL(s).ws_sail_order && !FL(s).ws_sail && DAYS("ws_sail_day", 5)(s), noEcho: false }));
}

// ── Arbeit an der Helling ──
WK.spot({ id: "ws_work", label: "Work on the boat", map: "shipyard", tx: 11, ty: 39, lid: "w_slip", scene: "ws_work", when: (s) => canWork(s) && SLIP(s) });
const WI = (k) => (s) => WORK(s) === k;
scene("ws_work", { steps: [VIEW,
  // Material des Abschnitts kommt an die Helling
  { when: WI(0), item: "Elm Planks", n: -1 }, { when: WI(3), item: "Copper Rivets", n: -1 }, { when: WI(5), item: "Pitch Pot", n: -1 }, { when: WI(7), item: "Sailcloth", n: -1 },
  // 1: Garboard
  { when: WI(0), text: "Dunstan lays Ezekiel's elm out on trestles and walks round it twice. He knocks. The planks ring like a bell. For the first time since you've known him, he smiles with his whole face." },
  { when: WI(0), say: "dunstan", text: "\"Steam box first. A plank won't bend because you ask. It bends because it's warm and it trusts you.\"" },
  { when: WI(0), text: "You feed the first plank into the long steam box. An hour later it comes out limp as a ribbon, and the two of you bend it round the ribs at the keel and clamp it before it can change its mind. The garboard strake. Her first proper plank in twelve years." },
  { when: WI(0), choice: [
    O("Knock on it and listen.", [N("'Tock.' Dunstan nods slowly."), say("dunstan")("\"She says thank you.\""), AFF("dunstan", 1, "Listened to the garboard")]),
    O("\"One down. How many to go?\"", [say("dunstan")("\"Five a side. Twelve years, and you ask how many to go.\" He almost laughs.")])] },
  // 2: Third und Broad
  { when: WI(1), say: "dunstan", text: "\"Second. Third. Third's called Third because she's honest.\" He hands you the clamps. \"Chuck came down once, you know, the year he signed for her. Sat on that bollard and told me about crossing the Sandlands with Tarleinn. Never asked about the boat at all.\"" },
  { when: WI(1), text: "Steam, bend, clamp, plane. By the end of the morning she has a belly, and your hands smell of wet elm and candle smoke." },
  // 3: Sheer, Planken fertig
  { when: WI(2), text: "The broad strake, the fifth, and finally the sheer, the top plank, the one that gives a boat her line. Dunstan sights along it with one eye closed for a full minute." },
  { when: WI(2), say: "dunstan", text: "\"There. That's a boat. That's not a pile of planks any more.\" He wipes his eyes. \"Sawdust.\"" },
  { when: WI(2), say: "dunstan", text: "\"Apprentice's wage. I'll not have it said I didn't pay.\"" },
  { when: WI(2), cards: () => [[RW.one(["Steam Dwarf Engineer", "Mystery Box", "Cottage at the Forest's Edge", "Disgruntled Forest Warden", "Leadership"]), 1, RW.roll("JOB")]], from: "dunstan" },
  // 4–5: Nieten
  { when: WI(3), text: "Riveting is a two-person job. Dunstan sits inside the hull with a dolly against each copper nail; you sit outside with the hammer. Tap, tap, tap, and the copper spreads over the rove and the planks pull tight." },
  { when: WI(3), say: "dunstan", text: "\"Rhythm. Like a game. You don't hurry a turn; you play it.\" Tap. \"Hob counted three extra in there, didn't he.\" Tap. \"Course he did.\"" },
  { when: WI(4), text: "The last rivet. Dunstan comes out from under the hull on his back, gets up slowly, and walks round her twice, running a thumb over every row of copper heads like a man reading Braille." },
  { when: WI(4), say: "dunstan", text: "\"Tight. Tight as a drum.\" He knocks. She booms. \"Hear that? She's a boat now. She just doesn't know about the water yet.\"" },
  // 6–7: Pech und Farbe
  { when: WI(5), text: "You warm Ox's pitch over a brazier until it runs, and pay it into the seams with a brush the size of your thumb. It smells of pine and smoke and, faintly, of kippers." },
  { when: WI(5), say: "dunstan", text: "\"Ox's kettle. Never washed it in forty years. Best pitch on the island.\" A pause. \"Don't tell him I said so.\"" },
  { when: WI(6), say: "dunstan", text: "\"Paint. She'll want a color. Order slip says nothing about color. Your choice.\"" },
  { when: WI(6), choice: [
    O("Penhallow blue.", [{ set: { ws_boat_color: "blue" } }, say("dunstan")("\"Blue. Like Agnes Penhallow's boats.\" He looks toward the cove path for a moment. \"Good. She'd have liked that.\"")]),
    O("Harbor red.", [{ set: { ws_boat_color: "red" } }, say("dunstan")("\"Red. They'll see her from the lighthouse.\"")]),
    O("Plain white, with a green line.", [{ set: { ws_boat_color: "white" } }, say("dunstan")("\"White and green. Academy colors, near enough. Chuck'll cry.\"")])] },
  { when: WI(6), text: "Two coats, with a long lunch between them sitting on the trestles with your legs swinging. Dunstan eats a bacon roll at exactly ten past twelve and says it is the best part of any day." },
  // 8: Takelage
  { when: WI(7), text: "The mast goes up on a block and tackle, and Dunstan wedges it at the step with a mallet. Then the Kalloways' sail, bent onto the yard, cream canvas on dark spruce, and for a moment the wind finds it and it fills, right there on the slip, as if she couldn't wait." },
  { when: WI(7), say: "dunstan", text: "\"That's her finished.\" He says it very quietly. \"Twelve years.\" Then, gruff: \"Order slip. 'Named by them.' Here.\"" },
  { when: WI(7), text: "He hands you a fine brush and a pot of white paint, and stands back with his arms folded to watch you do the one thing he can't." },
  { when: WI(7), fx: (CUT, S0) => askBoatName() },
  { when: WI(7), text: (s) => "You paint it on her transom in careful letters, the brush shaking only a little: " + BN(s).toUpperCase() + "." },
  { when: WI(7), say: "dunstan", text: (s) => "\"" + BN(s) + ".\" He tries it out. He knocks on the transom, and listens. \"She says that's her name. Launch tomorrow. Morning tide. Seven.\"" },
  { when: WI(7), run: (s) => { s.flags.ws_named = true; s.vars.ws_named_day = s.day; } },
  { run: (s) => { s.vars.ws_work = (s.vars.ws_work || 0) + 1; s.vars.ws_work_day = s.day; } },
  AFF("dunstan", 1, "A day's work on the boat"),
  { time: 150 }] });

// Namenseingabe (wie der Brief am Anfang, _tail.html askName): eigenes Fenster im Overlay, Schreibweise bereinigt, höchstens 16 Zeichen
function askBoatName() {
  if (typeof document === "undefined") return Promise.resolve();
  return new Promise((res) => {
    const o = document.getElementById("overlay"); if (!o) { res(); return; }
    const old = (typeof S !== "undefined" && S && S.vars && S.vars.ws_boat_name) || "";
    o.hidden = false;
    o.innerHTML = '<div><h2>Name your boat</h2><pre>"To be finished by a student\'s hands and named by them." Whatever you paint on her transom, the harbor will call her for the rest of her life.</pre>'
      + '<p><input id="wsBoatIn" maxlength="16" value="' + old.replace(/"/g, "") + '" placeholder="Patience" style="font:inherit;font-size:24px;color:#2b2117;background:#e6d8ae;border:0;border-bottom:3px solid #6b4f1d;padding:2px 6px;width:16ch;outline:none" aria-label="Boat name"></p>'
      + '<p><button id="wsBoatOk">Paint it on</button></p></div>';
    const inp = document.getElementById("wsBoatIn"), ok = document.getElementById("wsBoatOk");
    const go = () => {
      const v = String(inp.value || "").replace(/[<>&"\[\]|]/g, "").replace(/\s+/g, " ").trim().slice(0, 16) || "Patience";
      if (typeof S !== "undefined" && S) { S.vars = S.vars || {}; S.vars.ws_boat_name = v; if (typeof save === "function") save(); }
      o.hidden = true; o.innerHTML = ""; res();
    };
    ok.onclick = (e) => { e.stopPropagation(); go(); };
    inp.addEventListener("keydown", (e) => { e.stopPropagation(); if (e.key === "Enter") go(); });
    setTimeout(() => { try { inp.focus(); inp.select(); } catch (e) {} }, 50);
  });
}

// ── Stapellauf ──
WK.spot({ id: "ws_launch", label: "The launch", map: "shipyard", tx: 11, ty: 39, lid: "w_slip", scene: "ws_launch",
  when: (s) => !!FL(s).ws_named && !FL(s).ws_launched && s.day > (V(s).ws_named_day || 0) && s.minutes >= 420 && s.minutes < 660 });
scene("ws_launch", { steps: [VIEW,
  N((s) => "Half the harbor has come up to the yard. The " + BN(s) + " sits at the top of the slip on greased ways, her sail furled, her new paint shining, and people stand around her in the early sun with their hands in their pockets, pretending they just happened to be passing."),
  N("Ox is there, enormous in his rubber apron. Hob, with his cold pipe. Constance, between her sisters. Ezekiel, in his black coat, at the back. Four people Dunstan has not stood in a yard with for twelve years."),
  { when: F("jw_reconciled"), text: "And Jory Penhallow, beside his brother, the two of them arguing quietly about the tide. Neither of them is winning." },
  N("On the harbor master's tower, Ms. Ashby runs up a string of signal flags. It takes you a moment to read them: a launching. She salutes, once, crisp as a pressed collar."),
  { when: (s) => (s.flags || {}).met_kerensa, say: "kerensa", text: (s) => "\"One boat, clinker, sixteen foot.\" Kerensa writes it in her ledger. \"Declared as: the " + BN(s) + ". Duty: none. Welcome to the register.\"" },
  say("dunstan")("\"I swore on this slip.\" Dunstan's voice is rough. He doesn't look at the four of them. \"Not a nail from you till one of mine beat you at your own table.\""),
  { when: (s) => (V(s).ws_beat || 0) >= 3, say: "dunstan", text: "\"Well. Mine did.\"" },
  { when: (s) => (V(s).ws_beat || 0) < 3, say: "dunstan", text: "\"Mine went and played you, and some of you he beat, and the rest of you gave him the stuff anyway.\" He swallows. \"That's better than beating. I don't know what it's called. It's better.\"" },
  say("tomasz")("\"WRONG!\" Ox roars, and then claps Dunstan on the back so hard the boat rocks. \"It's called a launch. SOLD!\""),
  N("Down the path from the Academy, very late and very fast, comes a wiry old man in a loud shirt with a green pennant on a broom handle. Chuck Kaboom arrives at the slip out of breath and beaming."),
  say("chuck")("\"Twelve years! I signed for her on the back of a menu. Mussels, I think. Or the dessert side. Doesn't matter. Look at her!\""),
  say("chuck")((s) => "\"" + BN(s) + ".\" He reads the transom twice. \"Good name. A name's a promise somebody makes about a thing. Now keep it.\""),
  N("Dunstan knocks the wedges out. For a heartbeat nothing happens. Then she moves, slowly, then not slowly at all, down the greased ways with a rumble you feel in your feet, and meets the water in a long white curl of spray that soaks the front row."),
  N((s) => "She bobs. She rocks. She settles. She floats. The " + BN(s) + " floats, and the whole yard cheers, and Ox tries to auction the moment to the gulls, and Dunstan stands at the bottom of the empty slip with his hands over his face."),
  say("dunstan")("\"Sawdust,\" he says, to nobody. \"It's the sawdust.\""),
  say("chuck")("\"For the student who finished her. From the old fool who ordered her.\" He digs in his shirt pocket and comes out with a card, bent from carrying. \"That's me. Younger. Better hair.\""),
  { card: "Chuck, the Crazy Veteran", rarity: "rare", from: "chuck" },
  say("dunstan")("\"And from me.\" He presses a card into your hand and closes your fingers over it with both of his, rough as planks. \"You're not my apprentice any more. You're a boatbuilder. One boat. That's all it takes.\""),
  RW.card(["Pinta, the Singing Ship", "Race Boat Captain", "Whale Race Boat", "Frog Race Boat", "Crocodile Race Boat", "Snake Race Boat", "Navigation"], { table: "BIG", from: "dunstan" }),
  { flag: "ws_launched" }, { run: (s) => { s.vars.ws_launch_day = s.day; s.vars.ws_boat_at = "yard"; } },
  AFF("dunstan", 4, "Launched the Academy's boat"), AFF("tomasz", 1, "Brought Dunstan back to the harbor"), AFF("hob", 1, "Brought Dunstan back to the harbor"),
  AFF("constance", 1, "Brought Dunstan back to the harbor"), AFF("ezekiel", 1, "Brought Dunstan back to the harbor"),
  NOTE("dunstan", "Launched the Academy's boat with Rowan, twelve years after the order. Made peace with Ox, Hob, Constance and Ezekiel at the slip."),
  { when: F("jw_reconciled"), say: "jory", text: "\"Dunstan.\" Jory, at the edge of the crowd. \"Mom's dinghy's sprung a plank. When you've a minute. Or a season.\"" },
  { when: F("jw_reconciled"), say: "dunstan", text: "\"Agnes's dinghy?\" Dunstan has to sit down on a bollard. \"I built her. Course I will. Good wood takes time.\"" },
  { when: F("jw_reconciled"), set: { ws_hire_note: 2 } },
  N((s) => "Somebody ties the " + BN(s) + " up at the yard jetty. The slip behind you is empty for the first time in twelve years, and it looks wrong, and then it looks right."),
  { time: 90 }] });

// Laufzeit: Nach dem Stapellauf ist die Helling leer (Rumpf aus der Karte, Felder begehbar); das Boot liegt am Werftsteg.
const HULL = { x: 152, y: 624, x0: 5, x1: 13, y0: 36, y1: 38 }, MOOR = [232, 760];
let slipBase = null;
const patchSlip = () => {
  try {
    if (typeof S === "undefined" || !S || typeof CMAP === "undefined" || !CMAP || !CMAP.D || !CMAP.D.maps || !CMAP.addMap) return;
    const f = S.flags || {}, key = f.ws_launched ? "on:" + ((S.vars || {}).ws_boat_at || "yard") : "";
    const cur = CMAP.D.maps.shipyard; if (!cur) return;
    if (!cur.__ws) slipBase = cur;                          // ungepatchte Fassung merken (auch nach einem Neuladen der Weltdaten)
    if (key === (cur.__ws || "") || !slipBase) return;
    if (!key) { CMAP.addMap("shipyard", slipBase); return; }
    const m = slipBase, names = CMAP.D.names || [], hull = names.indexOf("p4_hull"), boat = names.indexOf("boat_teal_sw");
    const m2 = Object.assign({}, m, { __ws: key });
    m2.objs = (m.objs || []).filter(o => !(o[0] === hull && o[1] === HULL.x && o[2] === HULL.y));
    if (boat >= 0 && key === "on:yard") m2.objs = m2.objs.concat([[boat, MOOR[0], MOOR[1]]]);
    const blk = typeof m.block === "string" ? Uint8Array.from(atob(m.block), c => c.charCodeAt(0)) : Uint8Array.from(m.block);
    for (let y = HULL.y0; y <= HULL.y1; y++) for (let x = HULL.x0; x <= HULL.x1; x++) blk[y * m.w + x] = 0;
    m2.block = blk;
    CMAP.addMap("shipyard", m2);
  } catch (e) { console.warn("[werft] Helling", e); }
};
if (typeof window !== "undefined") { window.ppSpotProviders = window.ppSpotProviders || []; window.ppSpotProviders.push(() => { patchSlip(); return []; }); }

// ── Bootsfahrten ──
const SAIL_OK = (s) => !!FL(s).ws_launched && s.minutes >= 420 && s.minutes < 1140 && !WX("storm", "fog")(s);
WK.spot({ id: "ws_trip", label: "Take your boat out", map: "shipyard", tx: 16, ty: 46, lid: "w_slip", scene: "ws_trip", when: (s) => SAIL_OK(s) && V(s).ws_boat_at !== "spit" });
WK.spot({ id: "ws_trip_back", label: "Row back to the shipyard", map: "spit", tx: 9, ty: 38, lid: "w_spit_wreck", scene: "ws_trip_back", when: (s) => !!FL(s).ws_launched && V(s).ws_boat_at === "spit" && s.minutes >= 360 && s.minutes < 1200 && !WX("storm")(s) });
scene("ws_trip", { steps: [VIEW,
  N((s) => "The " + BN(s) + " tugs at her line at the yard jetty, as if she'd been waiting all day. Which she has."),
  { when: (s) => WX("rain")(s), think: "Rain. She doesn't mind. I'll mind a bit." },
  { prompt: "Where to?", choice: [
    O("Across the bay to Sandpiper Spit.", [
      N("You row out past the jetty, raise the Kalloways' sail, and the wind takes her across the bay so easily you laugh out loud. Gulls. Spray. The Spit coming up long and low and shining. You run her up onto the shingle by the old wreck and make her fast to a rib of it."),
      { set: { ws_boat_at: "spit" } }, { run: (s) => { s.location = "w_spit_wreck"; s.visited = s.visited || {}; s.visited.w_spit_wreck = (s.visited.w_spit_wreck || 0) + 1; } },
      { mapTo: ["spit", 10, 38] }, { time: 25 }]),
    O("Out round the breakwater and back.", [
      N("Round the end of the breakwater, where the red buoy turns. Odhran Vail, on his stool, raises his flask to you as you pass. Beyond the mole the sea is bigger and bluer and the boat lifts to it like something breathing."),
      { when: (s) => !FL(s).ws_trip_mole, text: "A pair of gulls follows you all the way round, shouting advice. One of them lands on the bow and rides home like a figurehead." },
      { when: (s) => !FL(s).ws_trip_mole, ...RW.card(["Crying Seagulls", "Bird", "Navigation"], { table: "JOB" }) },
      { flag: "ws_trip_mole" }, { time: 40 }]),
    O("Out to Gull Rock.", [
      N("It's a long pull out to Gull Rock, a white-streaked lump of stone a mile off the point, and the closer you get the louder it is: thousands of birds, wheeling and shrieking and doing their business on every ledge."),
      N("There's nowhere to land. The swell sucks and booms at the foot of the rock, and the only flat place is covered in very offended gulls. You sail round it twice, slowly, the way Edda would want, and turn for home."),
      { when: (s) => !FL(s).ws_trip_gull, think: "One day, with a calmer sea, I'll find a way up. There's something on the top. A cairn? A hut?" },
      { when: (s) => !FL(s).ws_trip_gull, ...RW.card(["Crying Seagulls", "Man-Eater Birds", "Populated Island Turtle", "Tarleinn's Floating Island"], { table: "QUEST" }) },
      { flag: "ws_trip_gull" }, { time: 75 }]),
    O("Not today.", [{ think: "She'll keep." }])] }] });
scene("ws_trip_back", { steps: [VIEW,
  N((s) => "The " + BN(s) + " is where you left her, made fast to the old wreck's rib, rocking gently in the shallows. You push her off, hop in wet to the knees, and sail her home across the bay."),
  { set: { ws_boat_at: "yard" } }, { run: (s) => { s.location = "w_slip"; } },
  { mapTo: ["shipyard", 16, 46] }, { time: 25 }] });
}

// ═══════════ Kerensa Voss, Customs House ═══════════
{ const Ke = say("kerensa");
const AU_DAY = (s) => DOW(s) === SAT && s.day >= 13 && (s.day - 13) % 28 === 0;
const NEXT_AU = (s) => { let d = Math.max(13, s.day); while (!((d - 13) % 28 === 0 && ((d - 1) % 7) === SAT)) d++; return d; };
TALK("kerensa", {
  meet: [
    N("The Customs House is one long cool room with a brass scale at its heart. Behind the scale stands a woman in a navy uniform coat with brass buttons, her dark hair in a bun with a pencil through it. She is weighing a single envelope with total concentration."),
    Ke("\"Thirty-eight grams. Declared as 'nothing much'.\" She writes it on a tag. \"Interesting.\"", { alias: "Customs officer with a brass scale" }),
    Ke("\"Kerensa Voss. Customs.\" She looks you up and down exactly once. \"Everything on this island passes my scale. Including you, eventually.\""),
    LEARN("kerensa_1"), MET("kerensa", "Kerensa Voss")],
  hello: [
    { w: AU_DAY, n: "The long room is set out for the auction: chairs in rows, a table with a green cloth, parcels under a sheet. Kerensa is polishing the brass scale until it shines.", t: "\"Two o'clock. Bring coins. Leave your hopes at the door; they weigh too much.\"" },
    { n: "Kerensa is weighing a parcel. She doesn't look up until the needle settles.", t: "\"Four hundred and twelve grams. Good afternoon.\"" }],
  topics: [
    TOPIC("kerensa_auction", "\"What happens to parcels nobody collects?\"", [
      Ke("\"Unclaimed after ninety days is unclaimed forever. That is the law.\" She lays a hand on a shelf of brown-paper parcels. \"The auction is its mercy. Every fourth Saturday, two o'clock, in this room.\""),
      Ke("\"You bid blind. You see the outside, I tell you the weight and what was declared. People declare all sorts of things. People are rarely accurate.\""),
      { text: (s) => { const d = NEXT_AU(s) - s.day, w = d === 0 ? "today" : d === 1 ? "tomorrow" : d < 7 ? "this Saturday" : d < 14 ? "a week on Saturday" : "in " + WORDS(d) + " days, on a Saturday";
    return "\"The next one is " + w + ".\" She writes it on a tag and hands it to you, as if you were a parcel. \"Don't be late. I start on the minute.\""; } },
      LEARN("kerensa_2"), NOTE("kerensa", "Auctions unclaimed parcels every fourth Saturday at two in the Customs House.")]),
    TOPIC("kerensa_weigh", "\"Would you weigh my bag?\"", [
      N("She does, without a flicker. The needle swings and settles."),
      Ke("\"Two point three kilograms. Declared as?\""),
      { choice: [
        O("\"Personal effects.\"", [Ke("\"Correct.\" She almost smiles. \"You'd be amazed how rare that is.\""), UP("kerensa", "Declared honestly")]),
        O("\"Nothing much.\"", [Ke("\"Two point three kilograms of nothing much.\" She writes it on a tag and ties it to your strap. \"Interesting.\"")])] }]),
    TOPIC("kerensa_ledger", "\"What's that column in your ledger?\"", [
      N("The ledger of unclaimed parcels has the usual columns: date, weight, sender, addressee. And a last one, in her own small hand, headed: WHO IT WAS REALLY FOR."),
      Ke("\"Sometimes you can tell.\" She runs a finger down it. \"A parcel for the lighthouse keeper's late wife, posted by her sister who doesn't know. That one I took to the grave. To the actual grave. Ezekiel helped.\""),
      LEARN("kerensa_4"), UP("kerensa", "Asked about the last column")]),
    TOPIC("kerensa_shake", "\"Can I give one a shake, to guess what's inside?\"", [
      N("Kerensa's hand comes down flat on the parcel before yours gets anywhere near it."),
      Ke("\"No.\" Very quiet. \"People shake parcels. Then the parcels rattle. Then I write 'rattles' in the ledger, and that is a lie I have to live with.\""),
      LEARN("kerensa_dislike_2"), DOWN("kerensa", "Tried to shake a parcel")]),
    TOPIC("kerensa_mainland", "\"Do you ever miss the mainland?\"", [
      Ke("\"I came out from the mainland service fifteen years ago, for a six-month posting.\" She aligns a stack of forms to the edge of the desk. \"I never applied to go back. Nobody asked me to. Those are two different facts.\""),
      LEARN("kerensa_5")]),
    TOPIC("kerensa_deck", "\"Do you play?\"", [
      Ke("\"Everything accounted for. Mana Mining, Alchemy, a tax every turn. The Clock Tower keeps time.\" She pauses. \"I always know your hand size. I can see it in your shoulders.\""),
      DECK("kerensa"), LEARN("kerensa_deck")]),
    TOPIC("kerensa_secret", "\"What's the parcel on the top shelf? It's older than the others.\"", [
      N("Kerensa doesn't look up at it. That is how you know she knows exactly which one you mean."),
      Ke("\"Fifteen years.\" Very even. \"Addressed to me. In my mother's handwriting. Posted the week I left home, after we quarreled about my leaving.\""),
      Ke("\"I have never opened it. I have never put it under the hammer. It weighs one kilogram and eighty grams. Declared as: 'for when you're ready'.\""),
      Ke("\"I am a customs officer. I open other people's things for a living.\" She closes the ledger. \"That is enough honesty for one afternoon.\""),
      LEARN("kerensa_secret", "kerensa_fear"), AFF("kerensa", 2, "Asked about the top shelf, gently"),
      NOTE("kerensa", "An unopened parcel from her mother has sat on the top shelf for fifteen years: 'for when you're ready'.")], { when: AFF_("kerensa", 5), noEcho: true }),
  ],
  chat: [
    "\"Four hundred and twelve grams. Declared as 'a small thing'. Interesting.\"",
    "\"Everything on this island passes my scale. Including you, eventually.\"",
    "\"Unclaimed after ninety days is unclaimed forever. The auction is its mercy.\"",
    { t: "\"Brown paper and string. The finest packaging ever invented. Everything since has been showing off.\"", learn: LEARN("kerensa_like_3") },
    { t: "\"Round numbers are for people who stopped weighing.\"", learn: LEARN("kerensa_dislike_3") }],
  bye: "\"Thank you, Ms. Voss.\""
});
GIFT("kerensa", { love: {
    compass: [4, ["She weighs it first, of course. \"Ninety-four grams. Brass.\" Then she opens it and watches the needle settle. \"True north, declared honestly. Thank you.\""]],
    ribbon: [3, ["\"Ribbon.\" She measures it against her forearm. \"For parcels that deserve better than string. There are a few.\""]] },
  hate: { die: [0, ["She weighs it. \"Four grams.\" A faint frown. \"Six sides, and every one of them claims to be the answer.\""]] } });
CARDS("kerensa", {
  tiers: { low: ["She weighs it. \"One point seven grams. Declared?\" You say 'a gift'. \"Correct.\""], mid: ["\"A good card. Correctly declared.\""],
    high: ["\"This is worth more than you think.\" She puts it in an envelope and labels it. \"Thank you.\""], top: ["She doesn't weigh it. That is the highest compliment she knows."] },
  key: { "Mana Mining": "\"Mining. Every Spell that pollutes clears a level early. Somebody pays for that later. Usually you.\"", "Pyroblast": "\"Pyroblast. One hundred to each target, one token per target. Declared in advance, paid in full.\"", "Pollution Spewer": "\"A Spewer. Every token I clear is collected from you. Eighty, to the gram.\"" },
  hero: { "Arthor, the King of Blackport": "\"Arthor. Each Spell he casts, you surrender a card of your choosing. One card in hand is duty-free. The second is not.\"", "Nomu, Wanderer of Worlds": "\"Nomu. One card drawn, two received, and no limit on what I carry. Wanderers always travel heavy.\"" },
});
DUEL("kerensa", { need: 2, yes: "\"Very well. Declare your deck.\" She means it.", no: "\"Not during office hours.\"",
  win: "\"Undeclared.\" She looks at your board with something like respect. \"Interesting.\"", lose: "\"All accounted for.\"" });
SMALL("kerensa", { card: ["\"Unclaimed. Ninety-one days. It's yours by law; I checked.\""], coins: ["\"A refund. You overpaid a fee last month. You didn't. I'm rounding in your favor.\""], thing: ["\"Found in the sorting. Nobody's. Now yours. I wrote it down.\""] });

// ═══════════ Die Zollauktion ═══════════
// Lose: k Art, out Außenseite, g Gramm, dec Angabe, v wahrer Wert (SC), tags für die Mitbieter, und was drin ist
const LOTS = [
  { k: "pack", out: "a shoebox wrapped in brown paper and re-taped twice. It rattles very softly when she sets it down.", g: 612, dec: "shoes", v: 11, tags: ["box"], n: 1, inside: "a Booster Pack, sealed, its foil gone dull with age. Nobody's shoes." },
  { k: "pack", out: "a padded envelope covered in mainland stamps, addressed to the Academy Card Club, which has not existed for eight years.", g: 204, dec: "printed matter", v: 11, tags: ["paper"], n: 1, inside: "a sealed Booster Pack and a note: FOR THE CLUB. DON'T LET RORY OPEN IT. Nobody knows who Rory is." },
  { k: "pack", out: "a cardboard box labeled CARDS - DUPES in a teenager's felt pen, the corners soft from being sat on.", g: 880, dec: "cards", v: 10, tags: ["box"], bulk: 6, inside: "a heap of loose cards, exactly as declared. Somebody's spares, still smelling faintly of a bedroom." },
  { k: "card", out: "a stiff flat envelope with DO NOT BEND written on it four times, in four different colors of anger.", g: 38, dec: "photograph", v: 14, tags: ["paper"], tbl: "QUEST", inside: "one card between two pieces of card, kept perfectly flat by somebody who cared." },
  { k: "card", out: "a biscuit tin, very light, with a tartan lid. Something slides inside when it tilts.", g: 151, dec: "biscuits", v: 7, tags: ["box", "pretty"], tbl: "JOB", inside: "no biscuits. One card, and the smell of shortbread that once was." },
  { k: "card", out: "a little wooden box with a sliding lid, carved with a ship. It is the nicest thing on the table.", g: 96, dec: "a keepsake", v: 9, tags: ["pretty"], tbl: "JOB", inside: "a card, laid on a bed of dried lavender." },
  { k: "curio", out: "a small box with brass corners and a lock with no key. Heavy for its size.", g: 388, dec: "a small thing", v: 8, tags: ["box", "pretty"], items: ["Piece of Eight", "Brass Button", "Handless Watch"], inside: "a curious little thing, packed in straw." },
  { k: "curio", out: "a cylinder wrapped in sailcloth and tied with tarred string. It smells of the sea.", g: 540, dec: "personal effects", v: 8, tags: ["box"], items: ["Message in a Bottle", "Tiny Lighthouse", "Sea Heart"], inside: "a sailor's keepsake, rolled in an old jersey." },
  { k: "curio", out: "a hatbox with a dent in the lid and a FRAGILE sticker on upside down.", g: 297, dec: "hat", v: 8, tags: ["pretty", "box"], items: ["Monocle", "Snow Globe", "Tin Soldier"], inside: "no hat. Something small, wrapped in tissue paper." },
  { k: "dud", out: "a box in gold paper with a red ribbon, heavy, with a tag that says DON'T OPEN TILL CHRISTMAS.", g: 2211, dec: "gift", v: 0, tags: ["pretty", "box"], inside: "a house brick, wrapped in a tea towel. On the brick, in marker: MERRY CHRISTMAS, GERALD." },
  { k: "dud", out: "a crate stenciled MACHINE PARTS with a picture of a cog.", g: 3940, dec: "machine parts", v: 0, tags: ["box"], inside: "machine parts, exactly as declared: forty-one assorted cogs, none of which fit anything on the island." },
  { k: "dud", out: "a shoebox tied with pink ribbon and covered in felt-pen hearts.", g: 420, dec: "letters", v: 0, tags: ["paper", "pretty"], inside: "letters. Two hundred of them, all to the same person, none of them sent. You read one line and put the lid back on." },
];
// Mitbieter: [Id, Stadt/Schule, Art, Gebot-Zeile, Gewinn-Zeile] – {N} Name, {p} Gebot in Worten
const BIDDERS = [
  ["laszlo", "town", "pretty", "{N} lifts one ringed finger, as if ordering wine. \"{p}.\"", "{N} pays with a flourish and tucks it under his arm without looking at it."],
  ["enzo", "town", "bluff", "{N} doesn't take his sunglasses off. \"{p}.\" Then, to nobody: \"Easy money.\"", "{N} pays in exact change and doesn't smile."],
  ["proprietor", "town", "eye", "{N} polishes his loupe, peers at the parcel, and nods. \"{p}.\"", "{N} pays, and pats the parcel like an old friend."],
  ["tomasz", "town", "gamble", "{N} can't help himself. \"{p}! GOING ONCE...\" Kerensa looks at him. \"Sorry. {p}.\"", "{N} tears it open on the spot, roaring."],
  ["constance", "town", "calc", "{N} raises her knitting needle an inch. \"{p}.\"", "{N} pays and puts it in her basket, under the wool."],
  ["hesper", "town", "paper", "\"{p},\" says {n}, eyes on the handwriting rather than the parcel.", "{N} pays and reads the address label all the way back to her chair."],
  ["gus", "town", "box", "{N} shoots a hand up. \"{p}! What's in it? Doesn't matter! {p}!\"", "{N} whoops."],
  ["juno", "school", "calc", "{N} does a sum on the back of her hand. \"{p}.\"", "{N} pays without a flicker. Fourth-years don't flicker."],
  ["hamish", "school", "gamble", "{N} grins. \"{p}. For the bar. Everything's for the bar.\"", "{N} pays in coins that smell of lime."],
  ["ravi", "school", "cheap", "{N} nudges the bid up. \"{p}, and that's my coffee money.\"", "{N} pays and looks at the parcel as if it owes him a latte."],
  ["keoni", "school", "pretty", "{N} raises a hand lazily. \"{p}. It's got good vibes.\"", "{N} tucks it under his arm, very pleased with the vibes."],
  ["dom", "school", "calc", "{N} adjusts his glasses. \"{p}.\"", "{N} pays and writes something in a little book."],
  ["bex", "school", "paper", "{N} bids without looking up from her notebook. \"{p}. Exclusive.\"", "{N} pays and is already interviewing the parcel."],
  ["wynn", "school", "box", "{N} checks his spreadsheet. \"{p}. Fair rate.\"", "{N} pays and updates the spreadsheet."],
  ["brant", "school", "gamble", "{N} slaps the table. \"{p}!\"", "{N} pumps a fist."],
  ["tomi", "school", "cheap", "{N} squeaks. \"{p}?\" Then, braver: \"{p}!\"", "{N} can't believe it and says so, several times."],
  ["magnus", "school", "bluff", "{N} raises a hand like a king acknowledging a peasant. \"{p}.\"", "{N} pays as if he were doing the room a favor."],
  ["imara", "school", "calc", "{N} tilts her head at the parcel, then at Kerensa. \"{p}.\"", "{N} pays and carries it out like evidence."],
];
const BID = {}; for (const b of BIDDERS) BID[b[0]] = b;
const rng = (seed0) => { let seed = Math.imul(seed0 ^ 0x9E3779B9, 0x85EBCA6B) ^ (seed0 >>> 13); return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
const shuffle = (a, r) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const capOf = (mode, lot, r) => {
  const t = lot.tags || [], v = lot.v, x = r();
  switch (mode) {
    case "eye": return v > 0 ? Math.max(2, Math.round(v * 0.9)) : 1;
    case "pretty": return t.includes("pretty") ? 8 + Math.floor(x * 6) : 2 + Math.floor(x * 3);
    case "paper": return t.includes("paper") ? 8 + Math.floor(x * 6) : 1 + Math.floor(x * 3);
    case "box": return t.includes("box") ? 5 + Math.floor(x * 6) : 2 + Math.floor(x * 3);
    case "gamble": return 3 + Math.floor(x * 9);
    case "cheap": return 2 + Math.floor(x * 4);
    case "bluff": return 5 + Math.floor(x * 5);
    default: return v > 0 ? Math.min(12, Math.round(v * 0.7 + x * 3)) : 2 + Math.floor(x * 2);   // calc
  }
};
const SPELL = (n) => { if (n < 100) return WORDS(n); if (n < 1000) { const h = Math.floor(n / 100), r = n % 100; return WORDS(h) + " hundred" + (r ? " and " + WORDS(r) : ""); }
  const k = Math.floor(n / 1000), r = n % 1000; return WORDS(k) + " thousand" + (r ? (r < 100 ? " and " : " ") + SPELL(r) : ""); };
const CAP1 = (t) => t.charAt(0).toUpperCase() + t.slice(1);
const AU = (s) => (s.vars.ws_au = s.vars.ws_au || {});
const fill = (tpl, s, id, p) => tpl.replace(/\{N\}/g, WK.Nm(s, id)).replace(/\{n\}/g, WK.nm(s, id)).replace(/\{p\}/g, CAP1(WORDS(p)));
const AU_START = (s) => {
  const r = rng(s.day * 7919 + 17), lots = [];
  const pool = shuffle(LOTS.map((l, i) => i), r);
  let duds = 0; for (const i of pool) { if (lots.length >= 3) break; if (LOTS[i].k === "dud" && duds >= 1) continue; if (LOTS[i].k === "dud") duds++; lots.push(i); }
  const town = shuffle(BIDDERS.filter(b => b[1] === "town").map(b => b[0]), r).slice(0, 2), school = shuffle(BIDDERS.filter(b => b[1] === "school").map(b => b[0]), r).slice(0, 2);
  s.vars.ws_au = { d: s.day, lots, i: 0, bid: town.concat(school), p: 0, ld: "", cap: {}, msg: "", res: "", cards: [], cons: false };
  s.vars.ws_au_last = s.day;
};
const AU_WHO = (s) => { const a = AU(s), names = a.bid.map(id => WK.nm(s, id)); return "Around the long table, paddles in their laps: " + names.slice(0, -1).join(", ") + " and " + names[names.length - 1] + "."; };
const AU_LOT = (s) => {
  const a = AU(s), lot = LOTS[a.lots[a.i]], r = rng(s.day * 131 + a.i * 977 + 5);
  a.cap = {}; for (const id of a.bid) a.cap[id] = capOf(BID[id][2], lot, r);
  a.p = 0; a.ld = ""; a.cards = []; a.res = ""; a.res2 = ""; a.bluffed = {};
  const top = a.bid.slice().sort((x, y) => a.cap[y] - a.cap[x])[0];
  let tell = "";
  if (a.bid.indexOf("proprietor") >= 0) tell = lot.v === 0 ? " " + WK.Nm(s, "proprietor") + " glances at it and puts his loupe back in his pocket." : lot.v >= 10 ? " " + WK.Nm(s, "proprietor") + "'s loupe stays in his eye a moment longer than usual." : "";
  if (top && a.cap[top] >= 1) { a.p = 1; a.ld = top; a.msg = fill(BID[top][3], s, top, 1) + tell; } else a.msg = "Nobody moves." + tell;
};
const AU_ANN = (s) => { const a = AU(s), lot = LOTS[a.lots[a.i]]; return "\"Lot " + WORDS(a.i + 1) + ".\" Kerensa sets it on the brass scale and waits for the needle. \"" + CAP1(SPELL(lot.g)) + " grams. Declared as '" + lot.dec + "'.\""; };
const AU_OUT = (s) => { const a = AU(s), lot = LOTS[a.lots[a.i]]; return "It's " + lot.out; };
const AU_STATE = (s) => { const a = AU(s); return a.ld && a.ld !== "rowan" ? "The bid stands at " + WORDS(a.p) + " Smug Coin" + (a.p === 1 ? "" : "s") + ", with " + WK.nm(s, a.ld) + ". You have " + SPELL(s.coins || 0) + "." : "No bid yet. You have " + SPELL(s.coins || 0) + " Smug Coins."; };
const CAN = (n) => (s) => (s.coins || 0) >= AU(s).p + n;
const AU_ROWAN = (n) => (s) => { const a = AU(s); a.p += n; a.ld = "rowan"; };
const AU_REACT = (s) => {
  const a = AU(s), live = a.bid.filter(id => a.cap[id] >= a.p + 1).sort((x, y) => a.cap[y] - a.cap[x]);
  if (!live.length) { a.msg = "Kerensa looks round the room. Nobody moves. \"" + CAP1(WORDS(a.p)) + ", once. " + CAP1(WORDS(a.p)) + ", twice.\" The gavel comes down. \"Sold. To the first-year.\""; return; }
  const id = live[0], bluff = BID[id][2] === "bluff" && !a.bluffed[id];
  const np = Math.min(a.cap[id], a.p + (bluff ? 3 : 1)); if (bluff) a.bluffed[id] = true;
  a.p = np; a.ld = id; a.msg = fill(BID[id][3], s, id, np);
};
const AU_SETTLE = (s) => {
  const a = AU(s), lot = LOTS[a.lots[a.i]];
  a.cards = []; a.res2 = "";
  if (a.ld === "rowan") {
    s.coins = Math.max(0, (s.coins || 0) - a.p);
    let got = "";
    if (lot.k === "pack" && lot.n) { s.items["Booster Pack"] = (s.items["Booster Pack"] || 0) + lot.n; got = " (Booster Pack added to your bag.)"; }
    if (lot.k === "pack" && lot.bulk) { const p = RW.pool(); for (let i = 0; i < lot.bulk; i++) a.cards.push([p[Math.floor(Math.random() * p.length)], 1, RW.roll("BULK")]); }
    if (lot.k === "card") a.cards.push([RW.one(RW.pool()), 1, RW.roll(lot.tbl)]);
    if (lot.k === "curio") { const it = lot.items[Math.floor(Math.random() * lot.items.length)]; s.items[it] = (s.items[it] || 0) + 1; got = " (" + it + " added to your bag.)"; }
    a.res = "You pay Kerensa " + WORDS(a.p) + " Smug Coin" + (a.p === 1 ? "" : "s") + ", and she hands the parcel over with a tag that says SOLD in her small neat hand. You open it right there. Inside: " + lot.inside + got;
    if (lot.k === "dud") a.res2 = "Somebody at the back laughs. Kerensa writes something in her ledger and does not laugh, which is somehow worse.";
    s.vars.ws_au_won = (s.vars.ws_au_won || 0) + 1;
    return;
  }
  // Rowan steigt aus: die anderen bieten unter sich weiter
  const live = a.bid.filter(id => a.cap[id] >= Math.max(1, a.p)).sort((x, y) => a.cap[y] - a.cap[x]);
  if (!live.length) { a.res = "Nobody bids. \"Unsold.\" Kerensa puts it back on the shelf for next month, without comment."; return; }
  const w = live[0], second = live[1] ? a.cap[live[1]] : 0, price = Math.max(a.p, Math.min(a.cap[w], second + 1), 1);
  a.res = (w !== a.ld && a.ld ? fill(BID[w][3], s, w, price) + " " : "") + "\"Sold, for " + WORDS(price) + ".\" " + fill(BID[w][4], s, w, price) + " Inside: " + lot.inside;
  if (lot.v >= 10) a.res2 = "Hm. That one was worth having.";
  else if (lot.v === 0) a.res2 = "Just as well I let it go.";
};
const AU_CONSIGN = (s) => {
  const a = AU(s), r = rng(s.day * 53 + 11), price = 9 + Math.floor(r() * 9), fee = Math.floor(price / 10), w = a.bid[Math.floor(r() * a.bid.length)];
  s.items["Booster Pack"] = Math.max(0, (s.items["Booster Pack"] || 0) - 1); if (!s.items["Booster Pack"]) delete s.items["Booster Pack"];
  s.coins = (s.coins || 0) + price - fee; a.cons = true;
  a.msg = "Kerensa weighs your Booster Pack (\"Twenty-two grams. Declared as 'a Booster Pack'. Refreshing.\") and puts it up first. It goes to " + WK.nm(s, w) + " for " + WORDS(price) + ". The house takes one coin in ten, rounded down in your favor: " + WORDS(price - fee) + " Smug Coins for you.";
};
WK.spot({ id: "ws_auction", label: "The auction table", map: "shipyard__6", tx: 17, ty: 6, lid: "w_customs", scene: "ws_auction",
  when: (s) => AU_DAY(s) && s.minutes >= 840 && s.minutes < 1020 && V(s).ws_au_last !== s.day });
scene("ws_auction", { steps: [
  N("Two o'clock exactly. The long room of the Customs House is full of chairs, the chairs are full of people, and on the green cloth beside the brass scale sit three parcels under a sheet. Kerensa stands behind them with a little wooden gavel."),
  { when: (s) => !FL(s).ws_au_seen, say: "kerensa", text: "\"The rules. You see the outside. I tell you the weight and what was declared. You bid. Nobody shakes, nobody sniffs, nobody asks me what is inside, because I do not know and it would be improper if I did.\"" },
  { run: AU_START },
  { text: AU_WHO },
  N("A few more people stand at the back to watch. An auction on Caldera Key is the best free entertainment there is."),
  { when: (s) => ((s.items || {})["Booster Pack"] || 0) > 0, choice: [
    { text: "Put one of your sealed Booster Packs under the hammer.", steps: [{ run: AU_CONSIGN }, { text: (s) => AU(s).msg }] },
    { text: "Keep your packs. Just bid.", steps: [] }] },
  { label: "lot" },
  { run: AU_LOT },
  { say: "kerensa", text: AU_ANN },
  { text: AU_OUT },
  { text: (s) => AU(s).msg },
  { label: "bid" },
  { text: AU_STATE },
  { choice: [
    { text: "Raise by one.", when: CAN(1), steps: [{ run: AU_ROWAN(1) }], goto: "react" },
    { text: "Raise by three.", when: CAN(3), steps: [{ run: AU_ROWAN(3) }], goto: "react" },
    { text: "Let it go.", steps: [], goto: "sold" }] },
  { label: "react" },
  { run: AU_REACT },
  { text: (s) => AU(s).msg },
  { when: (s) => AU(s).ld !== "rowan", jump: "bid" },
  { label: "sold" },
  { run: AU_SETTLE },
  { text: (s) => AU(s).res },
  { when: (s) => (AU(s).cards || []).length > 0, cards: (s) => AU(s).cards },
  { when: (s) => !!AU(s).res2, think: true, text: (s) => AU(s).res2 },
  { time: 12 },
  { run: (s) => { AU(s).i++; } },
  { when: (s) => AU(s).i < AU(s).lots.length, jump: "lot" },
  Ke("\"That concludes the auction.\" The gavel, once. \"Everything unclaimed has found somebody. That is the point of it.\""),
  { when: (s) => !FL(s).ws_au_seen, say: "kerensa", text: "\"First time. You bid like somebody who reads labels.\" From her, it is unmistakably praise. \"Four weeks. Same time.\"" },
  { when: (s) => !FL(s).ws_au_seen, ...RW.card(["Mystery Box", "Treasure Chest", "Play Money", "Market Crash", "Golden Ankh"], { table: "JOB", from: "kerensa" }) },
  { flag: "ws_au_seen" }, AFF("kerensa", 1, "Came to the auction"),
  { time: 6 }] });
}

// ═══════════ Wohnsitze ═══════════
if (STORY.homes && STORY.homes.add) {
  STORY.homes.add("dunstan", "shipyard__4", "Dunstan's House", { up: "06:00", bed: "22:00", home: [["06:00", "07:45"], ["19:00", "22:00"]],
    eve: ["Dunstan's house is full of half-models of boats on the walls, every one a hull he built. He sits at the table carving a new one from a block of pine, by lamplight, very slowly.",
      "Dunstan is soaking his hands in a basin of hot water with Epsom salts. \"Planing,\" he says, as if that explained his whole life. It does."],
    day: "Dunstan is drinking tea out of a mug the size of a bucket and reading the shipping forecast out loud to nobody.",
    sleep: "Dunstan's house is dark. He'll be at the slip by eight.",
    away: "Nobody answers at Dunstan's house. Days he's at the slip; evenings in the Shipwright's Shop." });
  STORY.homes.add("kerensa", "shipyard__12", "Kerensa's House", { up: "07:00", bed: "22:30", home: [["07:00", "08:45"], ["17:15", "22:30"]],
    eve: ["Kerensa's house is spotless. Everything on the shelves is in brown paper with a label. She sits with a cup of bergamot tea and a ledger, balancing her own accounts to the penny.",
      "Kerensa is wrapping a parcel at the kitchen table with the absorbed pleasure of a pianist: brown paper, string, a perfect knot. It is addressed to nobody. She does it to relax."],
    day: "Kerensa is eating toast cut into precise triangles and reading a customs regulation for pleasure.",
    sleep: "Kerensa's house is dark. The curtains are drawn to exactly the same height.",
    away: "Nobody answers at Kerensa's house. She'll be at the Customs House." });
}
})(defineWorld, defineScene);
