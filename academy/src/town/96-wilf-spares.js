<script>/* 96-wilf-spares.js */
// ═══════════════ GESCHLOSSENES MODUL: „The Spares Box“ (Wilfs großer Auftrag; Lohn: Jahreskarte für den Inselkarren) ═══════════════
// Spielgestalter 22.12.2026: „Später kann man bei ihm eine Mission annehmen, um ihm einen Gefallen zu tun (z. B. Ersatzteile für ihn zu
// besorgen, aber NICHT den Karren zu reparieren, der ja immer funktionieren soll), was dauerhaft diese Kosten entfernt, quasi eine
// Jahreskarte als Lohn. Die Quest muss natürlich entsprechend groß sein, um das wert zu sein.“
// REGEL: Der Karren (96-travel.js) fährt vor, während und nach der Quest ganz normal. Es geht nur um die leere Kiste unter dem Kutschbock.
// START: ab Tag 12 (die ganze Insel ist offen) und FROM_RIDES Fahrten; Wilf deutet es auf einer Fahrt an (wsp_hint, cart_ride), dann
//   Thema am Karren auf dem Gate Hill (06–21 Uhr). FÜNF TEILE, Reihenfolge frei (nur die Blattfedern brauchen das Fett):
//   wheel   Dunstan (Werft): er braucht Esche (High Meadow, Stelle) und Eiche (Wrack auf der Point Road, Stelle); richtiges Holz klingt
//           (Klopfprobe); bringt Rowan beides, ist das Rad am nächsten Tag fertig.
//   grease  Hob (Hafen): Wilfs versiegelter Zug der Fernpartie; Hob braucht Bienenwachs (Finnian, Honey Hollow oder nachts am Karren);
//           während es schmilzt, eine Partie gegen Hob (Ausgang egal); Hobs Gegenzug für Wilf.
//   iron    Vigo (Schmiede, Mo–Sa 8–18): „I make a thing once“ – das richtige Argument finden (die andere Seite des Karrens), drei Bar
//           Iron (bei ihm 8 SC je Stück), eine Stunde am Blasebalg.
//   springs Wagen der alten Druckerei (print_works, Stelle), Bolzen festgerostet: ohne Hobs Fett geht nichts.
//   lamps   Kerensa (Zollhaus, Mo–Sa 9–17): Paket ohne Etikett; wer das Gewicht kennt, bekommt es (Rechenrätsel: Wilfs altes Paar mit Öl
//           5000 g, 300 g Öl je Lampe, Kiste 900 g → 5300 g); eine Angabe am Tag.
//   Abgabe bei Wilf am Karren: Flag cart_ticket (alle Fahrten frei, auch für Begleiter), Karte (QUEST), Zuneigung.
// SCHNITTSTELLE: STORY.travel.spares = { on(s), missing(s) → ["…"], done(s), hintDue(s), note(s) → Zeile fürs Karrenfenster }.
// FLAGS (nur hier geschrieben): wsp_hint (96-travel.js, cart_ride), wsp_on, wsp_wood, wsp_ash, wsp_oak, wsp_wheel, wsp_hob, wsp_wax,
//   wsp_grease, wsp_left, wsp_iron, wsp_springs, wsp_ask, wsp_oil, wsp_lamps, wsp_done, cart_ticket. VARS: wsp_wheel_day, wsp_scale_day.
(function (world, scene) {
const T = STORY.town8, TR = STORY.travel, WK = STORY.werft, RW = STORY.reward;
if (!T || !TR || !WK) return;
const { F, NF, ME, O, UP, DOWN, TOPIC, HAS, GET, TAKE, AND, OR, NOT, ON } = T;
const say = (id) => (text, o) => Object.assign({ say: id, text }, o || {});
const N = (text, o) => Object.assign({ text }, o || {});
const V = (s, k) => (s.vars || {})[k] || 0;
const FROM_DAY = 12, FROM_RIDES = 5;
const ONQ = AND(F("wsp_on"), NF("wsp_done"));
const HILL = NOT(ON(/^harbor_road__0$/));
const READY = (s) => F("pass_got")(s) && (s.day || 1) >= FROM_DAY && V(s, "cart_rides") >= FROM_RIDES && !F("wsp_on")(s) && !F("cart_ticket")(s);
const PARTS = [["wsp_wheel", "a wheel", "Elm Cart Wheel"], ["wsp_grease", "the grease", "Tin of Axle Grease"], ["wsp_iron", "the tire and linchpins", "Iron Tire and Linchpins"],
  ["wsp_springs", "the springs", "Pair of Leaf Springs"], ["wsp_lamps", "the lamps", "Pair of Carriage Lamps"]];
const missing = (s) => PARTS.filter(([f]) => !F(f)(s)).map(p => p[1]);
const list = (a) => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1];
TR.spares = {
  on: ONQ, missing, done: F("wsp_done"),
  hintDue: (s) => READY(s) && !F("wsp_hint")(s),
  note: (s) => ONQ(s) ? (missing(s).length ? "The spares box still wants " + list(missing(s)) + "." : "The spares box is ready to fill: Wilf is on Gate Hill by day.")
    : READY(s) && F("wsp_hint")(s) ? "Wilf has a favor to ask you: on Gate Hill, by day." : "",
};
const topic = (id, key, text, steps, o) => { if (!TR.injectTopic("talk_" + id + "_day2", { key, opt: TOPIC(key, text, steps, Object.assign({ hint: "The Spares Box" }, o)) })) console.warn("[spares] keine Gesprächsszene für", id); };

// ═══════════ Wilf: Auftrag, Stand, Lampen, Abgabe ═══════════
{ const Wf = say("wilf");
topic("wilf", "wsp_start", "\"Is there anything I could do for you, Wilf?\"", [
  N("Wilf thinks about it for the length of a whole card game. Then he climbs down, lifts the lid of the box under the driver's seat and steps aside so you can see. SPARES, it says on the lid. Inside are a dead spider and a very old raisin."),
  Wf("\"Nowt wrong with the cart, mind. Twelve years and she's never missed a day. That's what bothers me. Nowt lasts forever, and there's not one part of her I could change if it went.\""),
  Wf("\"One bad pothole and the whole island walks. Edda's honey, Mama Odalys's flour, you lot. I'd want one of everything in that box before the autumn gales.\""),
  N("He takes a list out of his waistcoat. It is written in large, careful capitals, each one drawn as if it might be marked."),
  Wf("\"A wheel, from Dunstan Keel. A tin of the good grease, from Hob. A tire and two linchpins, from Vigo at the smithy, and he'll tell you no.\""),
  Wf("\"A pair of springs. There's a wagon rotting behind the Old Print Works has the same ones as mine. And two lamps, for young Finnian. They're sat in Customs with no label on.\""),
  Wf("\"I pass all their doors, but I've folk on the cart, and there's not one of them's a five-minute job. It wants somebody with legs and patience.\" He looks at your legs. \"It's a lot to ask. So I'll not ask it for nowt.\""),
  Wf("\"Fill that box and you'll never pay on this cart again. Nor anybody sat next to you. A season ticket. I've never written one before.\""),
  { choice: [
    O("\"Give me the list.\"", [
      Wf("\"Good lad.\" He gives you the list, and a folded paper sealed with candle wax. \"And that's for Hob. It's my move. We've a game on, by post. Ten years, now. Don't you read it.\""),
      GET("Wilf's Parts List"), GET("Wilf's Sealed Move"), { flag: "wsp_on" }, { flag: "wsp_hint" }, AFF("wilf", 1, "Took on the spares box"),
      NOTE("wilf", "Wants one of everything in the cart's empty spares box: a wheel (Dunstan Keel), axle grease (Hob), a tire and linchpins (Vigo), springs (the wagon behind the Old Print Works) and lamps (Customs). The pay is a season ticket: free rides for you and anybody with you.")]),
    O("\"That is a lot. Let me think about it.\"", [Wf("\"You do that. Box has been empty twelve years. It'll not get any emptier.\"")])] }],
  { repeat: true, when: AND(HILL, READY), noEcho: false, hint: undefined });
topic("wilf", "wsp_status", "\"What's still missing from the box?\"", [
  Wf((s) => { const m = missing(s); return "\"" + list(m).charAt(0).toUpperCase() + list(m).slice(1) + ".\" He counts it off on the reins. \"" + (m.length === 1 ? "One more and I'll have to find my good pencil." : m.length < 4 ? "You're getting there. Parsnip's impressed. That's her impressed face." : "No rush, young'un. Cart's going nowhere. Well. You know what I mean.") + "\""; })],
  { repeat: true, noEcho: false, time: 1, when: AND(HILL, ONQ, (s) => missing(s).length > 0) });
topic("wilf", "wsp_oil", "\"Kerensa wants to know what your lamps weigh.\"", [
  Wf("\"Does she? Course she does.\" He pushes his hat back. \"I had the old pair on her scale once, when I first came over. 'Five thousand grams exactly,' she says. Both together. I never forgot it, she looked that happy.\""),
  Wf("\"They'd oil in, mind, full to the neck. Three hundred grams of oil apiece. New 'uns'll be the same lamps, only dry. They'd not post 'em with oil in.\""),
  Wf("\"I'd do the sum for you, but Parsnip's better at sums, and she's eating.\""),
  { flag: "wsp_oil" }, NOTE("wilf", "His old pair of lamps weighed 5,000 grams on Kerensa's scale, full of oil: 300 grams of oil in each. The new pair was posted dry.")],
  { when: AND(ONQ, F("wsp_ask"), NF("wsp_lamps")) });
topic("wilf", "wsp_end", "\"That's everything on the list.\"", [
  { bg: "@view" },
  N("You lay it all out along the tailboard: the wheel, the tin, the iron, the springs, the lamps. Wilf takes off his hat. He picks up each thing, turns it over and puts it down again, and doesn't say a word until he gets to the end."),
  Wf("\"Elm hub. That's Dunstan. And he's done the spokes by hand, the daft beggar, when nobody'd ever look.\""),
  Wf("\"And that's a Stahl linchpin. Told you he'd make another, did he? He told me once was his lot.\" You explain about the other side of the cart. Wilf laughs until Parsnip turns round to see what's wrong with him."),
  { when: HAS("Hob's Sealed Move"), text: "You give him Hob's answer. He breaks the wax and reads it at arm's length, his lips moving a little." },
  { when: HAS("Hob's Sealed Move"), say: "wilf", text: "\"'Blackstache is not beat, he is resting.'\" He folds it up very small and puts it in the pocket nearest his heart. \"He's beat. Ten years. Don't tell him I said. I don't know what we'd do with our Thursdays.\"" },
  Object.assign(TAKE("Hob's Sealed Move"), { when: HAS("Hob's Sealed Move") }),
  ...PARTS.map(p => TAKE(p[2])), Object.assign(TAKE("Wilf's Parts List"), { when: HAS("Wilf's Parts List") }),
  { fx: async () => { try { await TR.repairSfx(); } catch (e) {} } },
  N("The two of you pack the box. It takes three tries, because the wheel has opinions and ends up strapped underneath. When the lid finally shuts, it shuts with a good, full, heavy sound, and Wilf opens it and shuts it again just to hear it twice."),
  N("Then he finds his good pencil. He writes the ticket on the tailboard, slowly, saying each word under his breath before he puts it down. He does not ask you how to spell anything."),
  { when: F("t8_wilf_secret"), say: "wilf", text: "\"Forty years old before I could've done that,\" he says to the pencil. \"And here I am, writing tickets.\"" },
  N("SEASON TICKET. ROWAN VANCE AND WHOEVER SITS NEXT TO HIM. ANY ROAD, ANY WEATHER. W. KETTERING. Under it he has left a space. He holds the card down by Parsnip's front hoof, and she steps on it, politely, as if she had been practicing."),
  Wf("\"There. Signed by the management. When the year's up, I'll write you another the same, and the year after that. Finnian's been told. Drone's been told and all, but he'll not have listened.\""),
  GET("Season Ticket"), { flag: "cart_ticket" }, { flag: "wsp_done" },
  Wf("\"And have this, for the road. It's a horse. I've two of it, or I'd never.\""),
  RW.card(["Wheels", "Warhorse", "Hammer Horse", "Tharxian Horse", "Cavalry", "Tarleinn's Floating Island"], { table: "QUEST", from: "wilf" }),
  AFF("wilf", 4, "Filled the spares box"),
  { choice: [
    O("\"First stop, everywhere.\"", [Wf("\"Everywhere it is. We'll take the long way round.\""), UP("wilf", "Wants to see all of it")]),
    O("\"You didn't have to do that, Wilf.\"", [Wf("\"No,\" says Wilf, comfortably. \"Nor did you.\"")])] },
  NOTE("wilf", "You filled his spares box, all five parts. He wrote you a season ticket in his own hand: the cart is free for you and whoever sits next to you, day and night.")],
  { when: AND(HILL, ONQ, (s) => !missing(s).length), time: 30 });
}

// ═══════════ Das Rad: Dunstan Keel, Esche und Eiche ═══════════
{ const Du = say("dunstan");
topic("dunstan", "wsp_wood", "\"Wilf Kettering wants a spare wheel for the cart.\"", [
  Du("\"Spare.\" He lays the plane down. \"Nothing wrong with the ones he's got. I made 'em.\" It takes him a while to get past that. \"...Spare's sensible.\""),
  Du("\"Elm for the hub, I've got. I want ash for the rim and oak for the spokes, and I'll not use bought.\" He draws both on a shaving, with arrows."),
  Du("\"There's an ash come down on the High Meadow, below the shepherd's shelter. And the old trawler on the Point Road, she was oak-framed. Thirty winters in salt. You'll not find harder.\""),
  Du("\"Don't bring me pretty. Knock on it. Twice. Dull's wet. Rattle's rotten. If she rings, she's ready.\""),
  { flag: "wsp_wood" }, NOTE("dunstan", "Needs ash (the fallen tree below the shelter on the High Meadow) and oak (the wreck on the Point Road) for Wilf's spare wheel. Knock twice: good wood rings.")],
  { when: AND(ONQ, NF("wsp_wood")) });
topic("dunstan", "wsp_wood2", "Give him the ash and the oak.", [
  TAKE("Length of Ash"), TAKE("Oak Rib"),
  N("Dunstan knocks on the ash. He knocks on the oak. He stands there with his head on one side for so long that a gull lands on the slip to see what is going on."),
  Du("\"Hm.\" He knocks on the oak again, for pleasure. \"You listened.\""),
  { run: (s) => { s.vars.wsp_wheel_day = s.day; } }, AFF("dunstan", 1, "Brought wood that rings"),
  Du("\"Tomorrow. Not tonight. You can't hurry a rim round a hub. They have to get used to each other.\"")],
  { noEcho: true, when: AND(ONQ, HAS("Length of Ash"), HAS("Oak Rib"), NF("wsp_wheel")) });
topic("dunstan", "wsp_wheel", "\"Is the wheel ready?\"", [
  N("He rolls it out to you across the shavings, pale and new, and it runs so true that it crosses the whole floor and leans itself against your hand."),
  Du("\"Twelve spokes. Every one off that trawler. She'll be going round the island again. She'd like that.\" He coughs. \"Boats like that sort of thing.\""),
  GET("Elm Cart Wheel"), { flag: "wsp_wheel" },
  Du("\"Tell him to keep it out of the sun. And tell him the ones he's got are fine.\"")],
  { when: AND(ONQ, NF("wsp_wheel"), (s) => V(s, "wsp_wheel_day") > 0 && s.day > V(s, "wsp_wheel_day")) });
// Klopfprobe: drei Stücke, eines klingt; falsch geklopft kostet nur den Schlag, nicht den Fund
const KNOCK = (id, item, flag, intro, bad1, bad2, good, end) => scene(id, { steps: [
  { bg: "@view" }, N(intro), { label: "pick" },
  { prompt: "Knock twice on which one?", choice: [
    { text: bad1[0], steps: [N(bad1[1])], goto: "pick" },
    { text: good[0], steps: [N(good[1])], goto: "got" },
    { text: bad2[0], steps: [N(bad2[1])], goto: "pick" }] },
  { label: "got" }, N(end), GET(item), { flag }, { time: 20 }] });
KNOCK("wsp_ash", "Length of Ash", "wsp_ash", "An ash tree has come down in the long grass, and the sheep have been using it as a bench. Three of its limbs are long enough for a wheel rim.",
  ["The green one, still in leaf.", "Tup, tup. Like knocking on a wet sack. Dull's wet."],
  ["The thick one with the shelf mushrooms.", "Something inside it rattles, and then something inside it moves. You put it down quite quickly."],
  ["The gray one, bare and split at the end.", "Tock, tock. It rings, high and clean, right down to the far end. A sheep looks up."],
  "You saw it to length and tie it across your shoulders. The sheep move back in along the trunk before you have even reached the path.");
KNOCK("wsp_oak", "Oak Rib", "wsp_oak", "The trawler lies against the causeway with her bow in the air and her ribs showing. Three of them have worked loose over the winters, and a gull is sitting on the middle one.",
  ["The painted one, high on the bow.", "Tup, tup. The paint has kept the sea in. It weeps a little where you knocked."],
  ["The one lying in the weed.", "It rattles like a drawer of spoons. Shipworm. You can see daylight through it."],
  ["The black one, under the gull.", "The gull leaves, with remarks. Tock, tock. It rings like a bell with a cold, and your knuckles sting."],
  "It comes free on the fourth pull. It is as long as your arm and as heavy as a suitcase, and thirty years of salt have turned it as hard as iron.");
WK.spot({ id: "wsp_ash", label: "The fallen ash", map: "high_meadow", tx: 22, ty: 25, lid: "w_shepherd_shelter", scene: "wsp_ash", when: AND(ONQ, F("wsp_wood"), NF("wsp_ash")) });
WK.spot({ id: "wsp_oak", label: "The ribs of the wreck", map: "point_road", tx: 28, ty: 21, lid: "w_point_wreck", scene: "wsp_oak", when: AND(ONQ, F("wsp_wood"), NF("wsp_oak")) });
}

// ═══════════ Das Fett: Hob Penhallow, Finnians Wachs ═══════════
{ const Hb = say("hob"), Fi = say("finnian");
topic("hob", "wsp_hob", "\"Wilf wants a tin of the good grease. And he sent you this.\"", [
  TAKE("Wilf's Sealed Move"),
  N("Hob breaks the wax with his thumb and reads. He reads it again. Then he takes the cold pipe out of his mouth, which you have never seen him do."),
  Hb("\"'Tarleinn takes the long way round.' He WHAT?\" He counts something on his fingers, runs out, and starts over. \"That's me beat. That's me beat in four.\""),
  Hb("\"Ten years I've been winning that game. One move a week, on the cart. He's been walking round me the whole time.\" A long pause. \"Four moves, mind. That's four weeks. Could be six, the post being what it is.\""),
  Hb("\"Grease. Right.\" He pulls himself together. \"Tallow I've got, blacklead I've got. What makes it the GOOD grease is beeswax, a proper block, and I'm out. The lad at Honey Hollow does the jars. Ask him. Don't ask the bees.\""),
  { flag: "wsp_hob" }, NOTE("hob", "Losing his ten-year postal game against Wilf. Needs a block of beeswax from Finnian at Honey Hollow for the good axle grease.")],
  { when: AND(ONQ, NF("wsp_hob")) });
topic("finnian", "wsp_wax", "\"Could I have a block of beeswax? It's for Wilf's spares box.\"", [
  Fi("\"For the cart? That's half my cart! Take two!\" He thinks. \"Take one. Aunt Edda counts them.\""),
  N("He brings out a block the size of a brick, wrapped in brown paper. On the paper he has drawn a pony with a jar of honey on its head."),
  Fi("\"She'll want to know who it's for, so I'll say it's for Drone. She'll say he doesn't deserve it. And that's the whole conversation done, and nobody's cross.\""),
  GET("Block of Beeswax"), { flag: "wsp_wax" }, AFF("finnian", 1, "Looks after our cart")],
  { when: AND(ONQ, F("wsp_hob"), NF("wsp_wax")) });
topic("hob", "wsp_grease", "Give him the beeswax.", [
  TAKE("Block of Beeswax"),
  N("Hob sniffs the block, shaves it into a pot with a fishing knife and puts the pot on the little stove at the back of the shop. It begins to smell of summer and old boats."),
  Hb("\"Half an hour. Can't rush it, or it sulks.\" He wipes the counter with his sleeve and sets a deck box on it. \"Sit. I'm about to lose to a man who talks to his horse. I need the practice.\""),
  { duel: "wsp_hob_duel", opponent: "hob", opponentName: "Hob Penhallow", mustWin: false,
    onWin: [Hb("\"Beat.\" He looks at the board, and then out of the window, up toward Gate Hill. \"Well. That's twice in one day. Nelson never saw it coming, and he never blinks.\"")],
    onLose: [Hb("\"HA! Still got it!\" He slaps the counter so hard that the grease jumps in its pot. \"You tell Wilf that. Tell him the pirate's still got it.\"")] },
  N("He pours the grease into a flat tin, waits for it to set and writes WILF on the lid. Then he writes something else on a scrap of paper, crosses it out, writes it again, and seals it with a drip of the leftover wax."),
  GET("Tin of Axle Grease"), GET("Hob's Sealed Move"), { flag: "wsp_grease" }, AFF("hob", 2, "Kept him company while he was losing"),
  Hb("\"My answer. Don't you read it. And if he smiles when he does, I don't want to know.\"")],
  { noEcho: true, when: AND(ONQ, HAS("Block of Beeswax"), NF("wsp_grease"), (s) => T.DOW(s) !== T.SUN), time: 30 });
}

// ═══════════ Das Eisen: Vigo Stahl ═══════════
{ const Vg = say("vigo"), FORGE = NOT(ON(/^old_lanes__15$/));
topic("vigo", "wsp_left", "\"Could you make a tire and two linchpins for Wilf's cart?\"", [
  { when: NF("wsp_asked"), say: "vigo", text: "\"Hm. No.\" He does not look up. \"I made them. Twelve years ago. They are on the cart. I make a thing once.\"" },
  { when: F("wsp_asked"), say: "vigo", text: "\"Hm. Wilf's iron. I have said no. You are still standing there, so perhaps you have thought of something.\"" },
  { flag: "wsp_asked" },
  { choice: [
    O("\"He'd pay you double.\"", [Vg("\"Twice is a factory. Twice the money is a factory with a nicer roof.\" The hammer comes down. \"No.\"")]),
    O("\"Couldn't you just copy the old one?\"", [N("He sets the hammer down so gently that it is worse than if he had dropped it."), Vg("\"Just,\" says Vigo. \"No.\""), LEARN("vigo_dislike_2")]),
    O("\"Which side of the cart did you make the last one for?\"", [
      N("The hammer stays in the air."),
      Vg("\"The left.\" He puts it down. He takes off his spectacles, cleans them, and puts them back on. \"On the left side the pin goes in from the front. On the right it must go in from behind, or the road shakes it out.\""),
      Vg("\"Hm.\" It is a much longer 'hm' than usual. \"I have never made a right one.\""),
      Vg("\"Three bars of iron. And you work the bellows. I have two hands, and it wants three.\""),
      { flag: "wsp_left" }, UP("vigo", "Asked which side"), NOTE("vigo", "Will make the iron for Wilf's spare wheel after all, because it is for the other side of the cart. Wants three bars of iron and somebody on the bellows.")]),
    O("\"Never mind.\"", [Vg("\"Hm.\"")])] }],
  { repeat: true, noEcho: false, when: AND(ONQ, FORGE, NF("wsp_left")) });
topic("vigo", "wsp_iron", "Give him three bars of iron and take the bellows.", [
  TAKE("Bar Iron", 3),
  N("For an hour you are nothing but a pair of arms. Up, down, up, down. The fire goes from red to orange to a yellow you can feel in your teeth, and Vigo says 'more' and 'less' and once, after a long time, 'good'."),
  N("He bends the tire round the horn of the anvil as if it were rope. The two pins he makes last. He holds one up to the light, turns it over, and files the letter R into the head, no bigger than a grain of rice."),
  Vg("\"For right. So nobody puts it in the wrong way.\" His face doesn't move at all. \"I would not want to be tired of this joke.\""),
  N("It takes you a moment. Tire. Vigo has already gone back to his hook."),
  GET("Iron Tire and Linchpins"), { flag: "wsp_iron" }, AFF("vigo", 2, "Worked the bellows for an hour"), LEARN("vigo_habit"), { time: 60 }],
  { noEcho: true, when: AND(ONQ, FORGE, F("wsp_left"), NF("wsp_iron"), HAS("Bar Iron", 3)) });
}

// ═══════════ Die Federn: der Wagen hinter der alten Druckerei ═══════════
scene("wsp_wagon", { steps: [
  { bg: "@view" },
  { when: NF("wsp_wagon_seen"), text: "Behind the crates the creeper has a shape: a delivery wagon, up to its axles in ferns, with KABOOM PRINTING still just readable on the side. Both leaf springs are there, black with rust, and underneath the rust they are sound." },
  { flag: "wsp_wagon_seen" },
  { when: NOT(HAS("Tin of Axle Grease")), text: "The bolts don't even pretend to move. Decades of jungle have welded them shut. You'd need grease for this, the good kind, and Hob's is the only good kind on the island." },
  { when: NOT(HAS("Tin of Axle Grease")), time: 5 },
  { when: NOT(HAS("Tin of Axle Grease")), end: true },
  N("You work a thumb of Hob's grease into every bolt and sit down on the step of the wagon to wait. The jungle ticks. Somewhere in the works a pane of glass finally falls out of its frame."),
  N("Then you put your whole weight on the wrench. Nothing. Nothing. A crack like a gunshot, three parrots leave, and the first bolt turns as sweetly as if it had been put in this morning. There are seven more."),
  N("Under the seat you find a sheet of cards, never cut, gone soft with damp. The driver must have been keeping it for somebody. You leave it where it is, take the springs, and thank the wagon, feeling only a little foolish."),
  GET("Pair of Leaf Springs"), { flag: "wsp_springs" }, { time: 45 },
] });
WK.spot({ id: "wsp_wagon", label: "Something under the creeper", map: "print_works", tx: 44, ty: 28, lid: "old_print_works", scene: "wsp_wagon", when: AND(ONQ, NF("wsp_springs")) });

// ═══════════ Die Lampen: Kerensa Voss, Zollhaus ═══════════
{ const Ke = say("kerensa"), WRONG = (g) => O("\"" + g + " grams.\"", [
    N("Kerensa writes it on a tag, looks from the tag to the scale, and tears the tag neatly in half."),
    Ke("\"No. One declaration a day. Rule eleven. Come back tomorrow, and come back certain.\""), { run: (s) => { s.vars.wsp_scale_day = s.day; } }]);
topic("kerensa", "wsp_ask", "\"Is there a parcel here for Wilf Kettering?\"", [
  Ke("\"No.\" She reaches under the counter and sets a wooden crate on it. \"There is a parcel here for nobody. The label came off at sea. I am told it is lamps. I am told so by Mr. Kettering, twice a week.\""),
  Ke("\"I cannot hand a parcel to a name that is not on it. But there is rule eleven. If a claimant can declare the exact weight, the claimant knows the parcel.\""),
  Ke("\"I have weighed it. I will not tell you what it says.\" She turns the ledger away from you by one careful inch. \"What I will tell you is what the crate weighs, because I weigh every crate. Empty, that size: nine hundred grams.\""),
  { flag: "wsp_ask" }, NOTE("kerensa", "Has Wilf's lamps in a crate with no label. She hands it over to whoever can declare the exact weight. The empty crate weighs 900 grams. Wilf might know about the lamps.")],
  { when: AND(ONQ, NF("wsp_ask")) });
topic("kerensa", "wsp_lamps", "\"I'd like to declare the weight of that crate.\"", [
  N("Kerensa puts the crate on the brass scale, stands so that you can't see the needle, and uncaps her pen. You have never seen her look so nearly excited."),
  Ke("\"Two lamps and one crate. Declared as?\""),
  { choice: [
    WRONG("5,900"),
    WRONG("5,000"),
    O("\"5,300 grams.\"", [
      N("The pen stops. Very slowly, Kerensa steps aside. The needle stands at five thousand three hundred, as still as a painting."),
      Ke("\"Five thousand less six hundred of oil. Plus nine hundred.\" She says it like the last line of a poem. \"Exactly.\""),
      Ke("\"In fifteen years nobody has ever used rule eleven.\" She ties a new label on the crate, writes W. KETTERING on it and, after a moment's thought, underlines it. \"Correctly declared.\""),
      GET("Pair of Carriage Lamps"), { flag: "wsp_lamps" }, AFF("kerensa", 2, "Declared the exact weight")]),
    WRONG("4,400"),
    O("\"I need to check something first.\"", [Ke("\"That is the most sensible sentence anyone has said in this room today.\"")])] }],
  { repeat: true, noEcho: false, when: AND(ONQ, F("wsp_ask"), NF("wsp_lamps"), (s) => V(s, "wsp_scale_day") !== s.day), time: 5 });
}
})(defineWorld, defineScene);
</script>
