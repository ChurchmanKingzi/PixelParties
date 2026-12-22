<script>/* 95-homes.js */
// WOHNSITZE DER STADTFIGUREN (Runde 7, Spielgestalter 6.12.2026: „JEDE Stadtfigur bekommt einen eigenen Wohnsitz“).
// Die Stadtleute wohnen in echten Häusern der neuen Viertel (Old Lanes, Market Square, Fishermen's Row, Terraces, Shipyard,
// Church Hill …), denn über den Läden der Main Street gibt es keine Innenräume. Diese Datei:
//   · Wohnsitz-Tabelle (unten, HOMES) der bestehenden Stadtfiguren laut Plan; neue Figuren tragen sich selbst ein (96-*.js).
//   · Zu Hause anzutreffen: in den Stunden, in denen die Figur wach ist (o.up … o.bed) und KEIN anderer Platz von ihr gilt
//     (Arbeit, Abendrunde, Szene, folgt Rowan), steht sie in ihrem Haus (Innenraum, feste Stelle o.spot oder automatisch
//     gewählt). Nur wenn Rowan sie kennt (MET). Ansprechen: home_<id>_<stufe> = ein Satz zum Zuhause (o.eve abends ab 17 Uhr,
//     o.day tagsüber, je Tag gerade/ungerade abwechselnd), dann der Smalltalk-Teil ihrer Stufen-Szene (Sprungmarke small bzw.
//     again, wie die Abendregel in 99-talk-route.js) und die übliche Hülle (Duell, Karte, Geschenk). Ohne solche Marke: o.plain.
//   · Türen (STORY.ambient.LOCKS): Ein bewohntes Haus ist offen, solange jemand drin ist (eigene Heimplätze oder Plätze anderer
//     Dateien in diesem Raum). Sonst zu, mit einem freundlichen Satz: schläft (o.sleep, zwischen o.bed und o.up), nicht da
//     (o.away) oder fremd (Rowan kennt niemanden, der hier wohnt: nicht an fremde Türen klopfen). o.shut: immer zu (Proprietor,
//     Enzo). o.open: Raum wird hier nicht verwaltet (Gasthaus, Mulligan, Elowens Zimmer: die gehören Läden/anderen Dateien).
//   · Hausnamen: Räume mit Allerweltsnamen („A House“, „Hut“, „Boatshed“, „Farmhouse“) heißen, sobald Rowan einen Bewohner kennt,
//     nach ihm (label, z. B. „Kalloway Cottage“); vorher bleibt der neutrale Name. Laufzeit: Getter auf CMAP.area(raum).name
//     (Banner beim Betreten, Ortsangabe oben) und CMAP.D.maps[raum].name; eingehängt über window.ppSpotProviders und vor jedem
//     Türdurchgang (STORY.ambient.blocked). o.name === false: Figur benennt das Haus nicht.
//   · Wohnhäuser der Stadt ohne Bewohner (Allerweltsname, Viertel in TOWN) sind schlicht verschlossen, solange niemand drin
//     steht (Spielgestalter 8.12.2026: „wenn niemand zuhause ist, nicht betreten können“): offen nur, wenn ein Platz einer
//     anderen Datei in diesem Raum gilt oder die Karte gerade eine Figur dorthin gestellt hat (CMAP.people). Folge: die
//     Hausfunde (house-finds.js) leerer Häuser sind nur erreichbar, solange dort jemand ist. Die Bungalows der Commons
//     (Privaträume, 91-ambient.js) und Häuser mit o.open gehören nicht dazu.
// API:
//   STORY.homes.add(id, raumId, label, o)  Wohnsitz eintragen. o (alles optional): { spot: [x, y], up: "07:00", bed: "22:00"
//     (nach Mitternacht "25:30"), home: [["HH:MM", "HH:MM"], …] (statt up–bed), eve: [satzA, satzB], day: satz, sleep, away,
//     plain: [schritte], lid, name: false, open: true, shut: satz | (s) => satz, nohome: true (nur Eintrag, kein Heimplatz) }
//   STORY.homes.of(id) → Eintrag | null · who(raumId) → [ids] · all() → [Einträge] · name(raumId, s) → angezeigter Name
//   STORY.homes.at(id, s) → true, wenn die Figur gerade zu Hause steht · finish(…) ruft 99-talk-route.js (Plätze anlegen)
// Flags: keine neuen (Hausname hängt an met_<id>). Gegenstände: keine.
(function () {
const H = {}, BY = {}, ORDER = [];
const homes = STORY.homes = STORY.homes || {};
const HM = (t) => { const p = String(t).split(":"); return (+p[0]) * 60 + (+p[1] || 0); };
const GENERIC = /^(A House|Hut|Boatshed|Farmhouse)$/;
// Viertel → Ort der Geschichte (lid) für Heimplätze (Agent „Reise“, 95-places.js); fehlt er, nimmt finish() den Hafen
const DIST = { old_lanes: "w_well_court", fishers_row: "w_net_green", market: "w_market", terraces: "w_terrace_view", shipyard: "w_customs",
  church_hill: "w_church", breakwater: "w_breakwater_end", harbour: "harbor", fields: "w_windmill", harbor_road: "w_gate_hill", saltings: "w_bird_hide",
  cove_path: "w_cove_boatshed", point_road: "w_point_wreck", toll_bridge: "w_toll_bridge", honey_hollow: "w_beekeeper", pine_stair: "w_pine_chapel",
  foothills: "w_ranger_lodge", river_run: "w_stone_bridge", works_road: "w_works_gatehouse", town_north: "main_street" };

homes.add = (id, room, label, o) => {
  if (!id || !room) return null;
  const old = H[id]; if (old && BY[old.room]) BY[old.room] = BY[old.room].filter((x) => x !== id);
  const e = H[id] = Object.assign({ id, room, label: label || "" }, o || {});
  if (ORDER.indexOf(id) < 0) ORDER.push(id);
  (BY[room] = BY[room] || []).push(id);
  if (homes._done) homes._late(e);          // nach finish(): Platz sofort anlegen (sollte nicht nötig sein)
  return e;
};
homes.of = (id) => H[id] || null;
homes.who = (room) => (BY[room] || []).slice();
homes.all = () => ORDER.map((id) => H[id]).filter(Boolean);

// ── Wohnsitz-Tabelle der bestehenden Stadtfiguren (Plan Runde 7). Zeiten nach Arbeit und Persönlichkeit (Bibel) ──
const add = homes.add;
add("ines", "old_lanes__2", "Inês's House", { spot: [11, 7], up: "07:00", bed: "22:00",
  eve: ["Inês's kitchen smells of garlic and burnt sugar. She sits at the table in her slippers, the yellow headscarf hung over a chair, laying out a hand of cards against nobody.",
    "A fado plays low on the radio. Inês waves you in with a dish towel, a glass of port at her elbow and her reading glasses pushed up into her hair."],
  day: "Inês is drinking her own coffee at her own kitchen table for once, standing up, as if sitting down would count as a day off.",
  sleep: "Inês's windows are dark. The café opens at eight, and she is always there by seven.",
  away: "Nobody answers at Inês's house. At this hour she's behind the counter at Café Cantrip." });
add("aurele", "terraces__3", "Aurèle's Terrace House", { spot: [11, 5], up: "08:00", bed: "23:00",
  eve: ["Aurèle's front room is a drift of fabric: bolts of silk on every chair, a dress form wearing half a jacket. He looks up over his half-moon glasses with three pins between his lips.",
    "Aurèle stands at his window with a glass of something pale, watching the lamps come on down the terraces as if he were judging their outfits."],
  day: "Aurèle is ironing a single sleeve with enormous concentration. Every chair in the room is wearing something.",
  sleep: "The shutters of Aurèle's terrace house are closed. Even a tailor's eye needs its rest.",
  away: "Nobody answers at Aurèle's. Maison Topdeck has him until five." });
add("tinka", "old_lanes__50", "Tinka's Attic", { spot: [11, 6], up: "10:00", bed: "24:00",
  eve: ["Up under the roof, Tinka's attic is all slanted ceiling and sewing machine. Half-finished hats sit on every surface like a flock of very strange birds, and a punk record spins on a player held together with tape.",
    "Tinka is cross-legged on her bed, stitching a brim with a safety pin between her teeth. Downstairs, somebody's television argues with itself."],
  day: "Tinka is in a band T-shirt three sizes too big, eating cereal out of a mixing bowl next to a half-finished hat.",
  sleep: "The skylight of Tinka's attic is dark. For once, she's asleep.",
  away: "Nobody answers up at Tinka's attic. She'll be at Maison Topdeck, or somewhere louder." });
add("proprietor", "old_lanes__14", "The Proprietor's House", { nohome: true,
  shut: (s) => MET("proprietor", s) ? "The Proprietor's house. Every shutter closed, as they always are. If he's in there, he isn't receiving."
    : "A house in the south lane with every shutter closed. Somebody keeps them that way on purpose." });
add("hesper", "market__4", "The Quigley House", { spot: [4, 7], up: "07:30", bed: "22:30",
  eve: ["The Quigley house smells of ink and lavender. Hesper sits at the kitchen table proofing tomorrow's notices with a red pencil, a pot of tea going cold at her elbow.",
    "Hesper is folding maps of the island at the kitchen table, crease by careful crease. A second chair is pushed in neatly at the table, with nothing on it."],
  day: "Hesper is writing a letter at the kitchen table in her best hand. She lays a blotter over it when you come in.",
  sleep: "The Quigley house is dark, except for one small lamp upstairs, left on the way people leave a light for someone who might still come home.",
  away: "Nobody answers at the Quigley house. Hesper will be at the shop on Main Street." });
add("sal", "market__27", "Sal's House", { spot: [8, 4], up: "07:30", bed: "22:00",
  eve: ["Sal's parlor is all lace doilies and framed opera programs. Puccini turns on the gramophone, and Sal has a little table set up for cards, in case anyone brave comes by.",
    "Sal sits in a vest and slippers with his strop over the arm of the chair, singing the tenor part along with the radio and getting most of it right."],
  day: "Sal is polishing his good scissors at the kitchen table, one blade at a time, the way other men clean a pistol.",
  sleep: "Sal's windows are dark. A barber needs a steady hand, and a steady hand needs its sleep.",
  away: "Nobody answers at Sal's. He'll be at the table in his shop window, waiting for somebody brave." });
add("bram", "old_lanes__33", "Bram's House", { spot: [6, 7], up: "04:00", bed: "20:00",
  eve: ["Bram's kitchen is spotless and smells, faintly and forever, of yeast. He sits by the stove with his feet in a basin of warm water, eyes half shut. He'll be in bed before the sun is.",
    "Bram is at his table weighing out tomorrow's salt into little paper twists, one per batch, without a word. He nods at the other chair."],
  day: "Bram is asleep in his armchair with his apron still on, floury hands folded on his stomach. He opens one eye.",
  sleep: "Bram's house is dark and silent. The baker goes to bed with the gulls and is up again at four.",
  away: "Nobody answers at Bram's. At this hour he's at the bakery by the well." });
add("yusuf", "market__29", "Dr. Aydın's House", { spot: [10, 5], up: "07:00", bed: "23:00",
  eve: ["Dr. Aydın's sitting room has a backgammon board open on the low table and a barometer on the wall, which he taps, gently, as you come in.",
    "Dr. Aydın is reading a pharmacopoeia by lamplight, a tulip glass of tea beside him. He marks his page with a pressed sprig of chamomile, then sighs at it."],
  day: "Dr. Aydın is eating his lunch at home, precisely, with a napkin tucked into his collar and the barometer in view.",
  sleep: "Dr. Aydın's house is dark. A brass plate by the door says to ring twice in an emergency. This is not an emergency.",
  away: "Nobody answers at Dr. Aydın's. The chemist on Main Street keeps him until six." });
add("clementine", "old_lanes__36", "Clementine's House", { spot: [7, 6], up: "07:00", bed: "21:30",
  eve: ["Clementine's house is as small as her post office and twice as orderly. She sits on a cushion on her chair, sorting a shoebox of stamps by color with tweezers.",
    "Clementine is writing labels for tomorrow's parcels at her kitchen table, very fast and very small. The kettle whistles; she lets it finish the note before she gets up."],
  day: "Clementine is having lunch at her kitchen table: a sandwich cut into exact quarters, the post office keys beside the plate.",
  sleep: "Clementine's windows are dark. The mail doesn't sort itself, and she starts at seven.",
  away: "Nobody answers at Clementine's. She'll be round the corner at the post office, behind the counter." });
add("dot", "old_lanes__12", "Constable Pryor's House", { spot: [8, 6], up: "07:00", bed: "23:00",
  eve: ["Constable Pryor's house is as tidy as a police station. Gladys the bicycle leans in the hall like one of the family. Dot is at the table with a mug of cocoa and the Lost & Found ledger.",
    "Dot has her boots off and her feet up, the radio tuned to the shipping forecast. Her uniform jacket hangs on the door, buttons polished for the morning."],
  day: "Dot is eating a sandwich standing up in her kitchen, helmet on the table, one ear on the street.",
  sleep: "Constable Pryor's house is dark. Gladys is chained to the railing outside, ready for the morning round.",
  away: "Nobody answers at Constable Pryor's. She'll be out on her round, or at the station." });
add("nell", "fishers_row__9", "The Fairweather House", { spot: [8, 5], up: "07:00", bed: "22:15", home: [["07:00", "08:00"], ["20:30", "22:15"]],
  eve: ["Above the net loft the Fairweather house smells of tar and fried bread. Nell's grandmother dozes in her chair with the radio on; Nell sits on the floor, sorting a tin of 'found' things into piles.",
    "Nell is on the windowsill in her big jacket, chin on her knees, watching the harbor lights. Behind her, her grandmother snores gently under a crocheted blanket."],
  day: "Nell is wolfing a bowl of porridge before she's off for the day. Her grandmother calls something from the next room; Nell yells back, \"I KNOW.\"",
  sleep: "The Fairweather house is dark. Nell's grandmother makes sure she's in bed. Most nights.",
  away: "Nell's grandmother answers the door of the Fairweather house just far enough to say that Nell is out, and out means out." });
const RUIZ = { up: "07:00", bed: "20:30", home: [["07:00", "08:00"], ["17:00", "20:30"]],
  day: "The Ruiz twins are eating breakfast at top speed, one shoe on each, while somebody in the kitchen counts out lunch money.",
  sleep: "The Ruiz house is dark, apart from a nightlight shaped like a star in the twins' window.",
  away: "Nobody answers at the Ruiz house. The twins will be out somewhere, finishing each other's sentences." };
add("leo", "fishers_row__1", "The Ruiz House", Object.assign({ spot: [3, 8],
  eve: ["The Ruiz house is loud with supper. Leo and Luz are under the table with their binders, trading in whispers, while above them a grown-up asks who took the last plantain.",
    "Leo is in pajamas with dinosaurs on them, explaining very seriously to his sister which of his monsters could eat which of hers."] }, RUIZ));
add("luz", "fishers_row__1", "The Ruiz House", Object.assign({ spot: [5, 8],
  eve: ["The Ruiz house is loud with supper. Luz and Leo are under the table with their binders, trading in whispers, while above them a grown-up asks who took the last plantain.",
    "Luz is in pajamas covered in glitter stickers, sorting her shiniest cards into a shoebox labeled TREASURE in three colors of marker."] }, RUIZ));
add("augustin", "market__14", "The Mayor's House", { spot: [11, 7], up: "07:30", bed: "23:00",
  eve: ["The Mayor's house is full of framed photographs of the Mayor: shaking hands, cutting ribbons, holding up fish. Augustin sits beneath them in a dressing gown, rehearsing a speech to a potted fern.",
    "Augustin is polishing his chain of office at the dining table with a soft cloth, link by link."],
  day: "Augustin is home for lunch, napkin tucked in, the chain of office laid out on the sideboard where he can see it.",
  sleep: "The Mayor's house is dark, though the porch light stays on all night. In case of photographers, presumably.",
  away: "Nobody answers at the Mayor's house. He'll be at the Town Hall, or wherever there's a ribbon to cut." });
add("ezekiel", "church_hill__5", "The Sexton's Cottage", { spot: [8, 6], up: "06:00", bed: "21:30",
  eve: ["The sexton's cottage is one room and a lantern. Ezekiel sits by the stove mending a bell rope, his lips moving as he counts the strands.",
    "Ezekiel is at his table with a pot of tea and the churchyard ledger, every grave in his small, square hand. His lantern stands lit on the windowsill."],
  day: "Ezekiel is eating bread and cheese at his window, from where he can keep an eye on the bell tower.",
  sleep: "The sexton's cottage is dark. The bell rings at seven, and so does Ezekiel.",
  away: "Nobody answers at the sexton's cottage. Ezekiel will be in the churchyard, or up in the tower." });
add("ola", "terraces__24", "Ola's Room", { spot: [10, 5], up: "10:00", bed: "24:00",
  eve: ["Ola's rented room is a bed, a chair, a guitar and a wall of setlists held up with thumbtacks. She's on the bed retuning, a pencil behind her ear.",
    "Ola sits at the open window with the guitar across her knees, playing something slow to the terraces. A plate of toast waits on the chair, forgotten."],
  day: "Ola is writing chord charts on the windowsill and eating an apple down to nothing.",
  sleep: "Ola's window is dark. Even buskers sleep, eventually.",
  away: "Nobody answers at Ola's room. She'll be playing somewhere in town; follow the guitar." });
add("tomasz", "shipyard__13", "Ox's House", { spot: [9, 4], up: "04:30", bed: "21:00",
  eve: ["Ox's house is big and bare and smells of the sea. He sits at a table built for somebody half his size, eating a whole smoked mackerel and arguing with the radio about the weather.",
    "Ox has his boots by the stove and his enormous hands in a bowl of hot water. On the sideboard, squared off very carefully, lies a stack of sheet music."],
  day: "Ox is pulling his rubber apron on in the doorway with a heel of bread between his teeth.",
  sleep: "Ox's house is dark. The fish auction starts at five, and Ox likes to be the first to disagree with it.",
  away: "Nobody answers at Ox's house. Mornings he's at the fish market; afternoons at the smokehouse on Fishermen's Row." });
add("hob", "fishers_row__10", "The Penhallow House", { spot: [5, 4], up: "06:30", bed: "22:30",
  eve: ["The Penhallow house is crammed with the overflow of the tackle shop: rods in the umbrella stand, a ship in a bottle on every shelf. Hob sits in a creaking armchair with a cold pipe, his glass eye glinting.",
    "Hob is gluing the mast back onto a model schooner with tweezers and enormous patience. \"Lost it in a storm,\" he says. The mast or the eye, he doesn't say."],
  day: "Hob is eating a herring on toast at the window, his pipe parked in the corner of his mouth, unlit.",
  sleep: "The Penhallow house is dark. Hob keeps fisherman's hours, even now.",
  away: "Nobody answers at the Penhallow house. Hob will be at the tackle shop on the harbor." });
const KAL = { up: "07:00", bed: "22:00",
  day: "The Kalloway sisters are at the kitchen table over a pot of tea, all three talking at once and none of them losing the thread.",
  sleep: "Kalloway Cottage is dark. Three pairs of slippers stand on the step, in order of age.",
  away: "Nobody answers at Kalloway Cottage. The sisters will be on the Net Green, mending." };
add("ada", "fishers_row__6", "Kalloway Cottage", Object.assign({ spot: [3, 6],
  eve: ["Kalloway Cottage is all doilies and teapots. Ada pours you a cup before you've said yes, and starts on who is courting whom before you've said anything at all.",
    "Ada is knitting by the window with one eye on the lane, so as not to miss anybody walking past who might be worth talking about."] }, KAL));
add("bess", "fishers_row__6", "Kalloway Cottage", Object.assign({ spot: [6, 4],
  eve: ["Bess sits by the fire with a tangle of string in her lap, tying knots in it for no reason anybody has ever found out. \"Keeps the fingers honest,\" she says.",
    "Bess is setting out three cups for tea with great care: a chipped one, a blue one, and the good one, which goes to Constance."] }, KAL));
add("constance", "fishers_row__6", "Kalloway Cottage", Object.assign({ spot: [9, 6],
  eve: ["Constance has the good armchair and a deck laid out on the tea tray. She doesn't look up until she has finished her turn against herself.",
    "Constance is reading the paper through a magnifying glass and correcting it with a pencil. \"They've spelled the Mayor wrong again. Good for them.\""] }, KAL));
add("imogen", "shipyard__15", "The Harbor Master's House", { spot: [10, 5], up: "05:30", bed: "22:00",
  eve: ["The harbor master's house is as shipshape as a bridge. Imogen sits by the window with her binoculars and a logbook, noting the last boats in.",
    "Imogen is ironing tomorrow's shirt with military creases. A framed photograph lies face down on the mantel. She doesn't turn it over, and neither do you."],
  day: "Imogen is home for lunch, eating standing up at the window with the binoculars in reach.",
  sleep: "The harbor master's house is dark. The flags go up at six, and so does she.",
  away: "Nobody answers at the harbor master's house. She'll be at the Harbormaster's Office, or up the tower with the flags." });
add("fergus", "harbour__3", "The Drowned Anchor Inn", { nohome: true, open: true, name: false });
add("rosalind", "harbour__3", "The Drowned Anchor Inn", { nohome: true, open: true, name: false });
add("gus", "shipyard__16", "Gus's House", { spot: [10, 5], up: "09:00", bed: "24:00", home: [["09:00", "12:00"]],
  eve: ["Gus answers the door in a Hawaiian shirt and one sock, a soldering iron in his hand. The kitchen table is a holo-pod with its insides out.",
    "Gus is asleep on the sofa under a drift of circuit diagrams, an arcade token still in his fist. He wakes with a snort."],
  day: "Gus answers the door in a Hawaiian shirt and one sock, a soldering iron in his hand. The kitchen table is a holo-pod with its insides out.",
  sleep: "Gus's house is dark. He keeps arcade hours: late to bed, late to rise.",
  away: "Nobody answers at Gus's. Coin-Op Cove has him from noon till late." });
add("enzo", "fishers_row__22", "Enzo's Hut", { nohome: true,
  shut: (s) => MET("enzo", s) ? "Enzo's hut. Nobody answers. Nobody ever answers here, and the padlock looks newer than the door."
    : "A hut at the end of the row. Nobody answers, and the padlock looks newer than the door." });
add("laszlo", "terraces__30", "Room at Elowen's Seaview Rooms", { spot: [2, 5], up: "11:00", bed: "24:00", open: true, name: false,
  eve: ["László is knotting his tie in the mirror of his little room, practicing the smile he wears when he loses on purpose.",
    "László counts a small stack of coins on the bedspread twice and gets two different answers. A note is pinned to his door in the landlady's hand: RENT."],
  day: "László's room at the Seaview Rooms is small and smells of cologne. He sits on the bed in shirtsleeves, shuffling one-handed, the waistcoat on its hanger like a second, better man." });
add("tamsin", "breakwater__0", "Old Tamsin's Boatshed", { spot: [9, 5], up: "06:30", bed: "21:00",
  eve: ["Old Tamsin's boatshed is half boat and half home: a hammock, a stove made from an oil drum, nets for curtains. The Admiral glares down from a rafter. Tamsin is toasting bread on a fork.",
    "Tamsin sits in the doorway of the boatshed with her pipe, looking out along the breakwater. \"Sit,\" she says, \"and I'll tell you about the winter the sea froze.\""],
  day: "Old Tamsin's boatshed is half boat and half home: a hammock, a stove made from an oil drum, nets for curtains. The Admiral glares down from a rafter. Tamsin is toasting bread on a fork.",
  sleep: "The boatshed is dark. From inside comes a snore, and from the rafters a warning noise from the Admiral.",
  away: "Old Tamsin's boatshed is padlocked. She'll be on her bench at the harbor, with the Admiral." });
add("greta", "shipyard__2", "The Holm House", { spot: [8, 7], up: "07:00", bed: "23:00",
  eve: ["The Holm house has prints drying on a line across the kitchen and a red bulb burning somewhere below. Greta studies one print through her loupe, frowning at a shadow.",
    "Greta is sorting the Academy's class photographs into boxes, one box to a year. One box has a year written on it and nothing inside."],
  day: "Greta is home for lunch, a fresh print pinned to the kitchen curtain to dry in the light.",
  sleep: "The Holm house is dark, apart from the faint red glow of the darkroom bulb in the cellar window. She never turns it off.",
  away: "Nobody answers at the Holm house. Greta will be at Holm Photographic on the harbor." });
add("marisol", "fishers_row__7", "Marisol's House", { spot: [8, 4], up: "11:00", bed: "25:30", home: [["11:00", "17:30"]],
  eve: ["Marisol is making noodles by hand, slapping the dough on the table in a steady rhythm. \"Tonight's batch,\" she says. \"Tomorrow's, if you keep talking.\"",
    "Marisol's kitchen is a second Noodle Bar: stockpots on every ring, bones roasting, a mountain of spring onions. She hands you a spoon to taste before she says hello."],
  day: "Marisol's kitchen is a second Noodle Bar: stockpots on every ring, bones roasting, a mountain of spring onions. She hands you a spoon to taste before she says hello.",
  sleep: "Marisol's house is dark. The Noodle Bar closes at one, and she sleeps till eleven.",
  away: "Nobody answers at Marisol's. Evenings she's at the Noodle Bar on the harbor." });
add("dex", "old_lanes__25", "Dex's Flat", { spot: [9, 5], up: "08:00", bed: "24:00",
  eve: ["Dex's flat is one room lined with binders, every one labeled. He sits under a lamp with a loupe, grading a stack of cards into near-mint and played, and muttering at the played.",
    "Dex is eating noodles from Marisol's out of the carton, one eye on a muted rerun of an old tournament."],
  day: "Dex is making coffee in a saucepan, his hair flat on one side, a binder open on the counter.",
  sleep: "Dex's flat is dark. Through the letterbox comes the sound of a radio playing to nobody.",
  away: "Nobody answers at Dex's flat. He'll be at the Sleeve & Binder." });
add("mika", "harbour__1", "The Mulligan (upstairs)", { nohome: true, open: true, name: false });
add("josie", "harbour__1", "The Mulligan (upstairs)", { nohome: true, open: true, name: false });
add("abel", "harbour__3", "Room at the Drowned Anchor Inn", { nohome: true, open: true, name: false });
add("oru", "fishers_row__18", "Madame Oru's Hut", { spot: [8, 6], up: "05:00", bed: "23:00", home: [["19:30", "23:00"]],
  eve: ["Madame Oru's hut is dim and close and smells of salt and smoke. Shells hang from the ceiling on threads. She sits very still, as if she had expected you at exactly this minute.",
    "Madame Oru is laying out tiles on a cloth, and gathers them up before you can see the pattern."],
  plain: [{ say: "oru", text: "\"Not tonight. Tonight I am only counting the waves. Come to the market, and ask plainly.\"" }],
  sleep: "Madame Oru's hut is dark and silent. A shell hangs on the latch.",
  away: "Madame Oru's hut is shut. A shell hangs on the latch, which may mean \"out,\" or may mean something else entirely." });
// Ohne eigenen Stadtwohnsitz: Selene (Staff Cottage auf dem Campus); Juno, Ravi, Hamish, Wynn wohnen als Studierende auf dem Campus.

// ── Laufzeit ──
const MET = (id, s) => !!((s && s.flags) || {})["met_" + id];
const clock = (s) => s.minutes;                                     // 0 … 1439
const asleep = (e, m) => { const u = HM(e.up || "06:30"), b = HM(e.bed || "22:00") % 1440; return b < u ? (m >= b && m < u) : (m >= b || m < u); };
const inHome = (e, m) => (e.home || [[e.up || "06:30", e.bed || "22:00"]]).some(([a, b]) => { const x = HM(a), y = HM(b); return y > 1440 ? (m >= x || m < y - 1440) : (m >= x && m < y); });
const ROWS = {}, OTHER = {}, INROOM = {};                           // eigene Heimzeilen je Figur; fremde Zeilen je Figur bzw. je Raum
const roomOf = (e) => e && e.room;
const nameable = (room, raw) => GENERIC.test(String(raw || "")) || (BY[room] || []).some((id) => H[id] && H[id].name === true);
homes.name = (room, s, raw) => {
  for (const id of BY[room] || []) { const e = H[id]; if (e && e.name !== false && e.label && MET(id, s)) return e.label; }
  return raw;
};
// Automatische Stelle (neue Figuren ohne o.spot): wie scratchpad-Werkzeug spots.py — erreichbar von der Tür, mindestens 4 Schritte
// entfernt, Feld darunter frei, nahe der Raummitte; je Mitbewohner eine andere Stelle
const autoSpot = (room, k) => {
  try {
    const a = CMAP.area(room), m = CMAP.D.maps[room]; if (!a || !m || !m.spawn) return null;
    const w = a.w, h = a.h, free = (x, y) => x >= 0 && y >= 0 && x < w && y < h && a.block[y * w + x] !== 1 && a.terr[y * w + x] >= 2;
    const dist = {}, q = [[m.spawn[0], m.spawn[1]]]; dist[m.spawn[0] + "," + m.spawn[1]] = 0;
    while (q.length) { const [x, y] = q.shift(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy, key = nx + "," + ny; if (free(nx, ny) && dist[key] == null) { dist[key] = dist[x + "," + y] + 1; q.push([nx, ny]); } } }
    const cx = w / 2, cy = h * 0.45, cand = [];
    for (const [key, d] of Object.entries(dist)) { const [x, y] = key.split(",").map(Number); if (d < 4 || !free(x, y + 1)) continue;
      const nb = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([dx, dy]) => free(x + dx, y + dy)).length; if (nb < 2) continue;
      cand.push([(x - cx) ** 2 + 1.5 * (y - cy) ** 2, x, y]); }
    cand.sort((p, r) => p[0] - r[0]); const out = [];
    for (const [, x, y] of cand) { if (out.every(([u, v]) => Math.abs(x - u) + Math.abs(y - v) >= 2)) out.push([x, y]); if (out.length > k) break; }
    return out[Math.min(k, out.length - 1)] || null;
  } catch (e) { return null; }
};
const ready = (e, row) => {
  if (row.spot[1] || row.spot[2]) return true;
  if (typeof CMAP === "undefined" || !CMAP || !CMAP.area) return false;
  const p = autoSpot(e.room, (BY[e.room] || []).indexOf(e.id)); if (!p) return false;
  row.spot[1] = p[0]; row.spot[2] = p[1]; return true;
};
const other = (id, s) => (OTHER[id] || []).some((t) => { try { return !!t.when(s); } catch (x) { return false; } });
// Steht die Figur gerade zu Hause? (ohne Rücksicht auf MET: für die Türtexte)
const homeNow = (e, s) => {
  if (!s || !e || e.nohome || e.shut || s.day < 2) return false;
  const T8 = STORY.town8 || {}, epo = STORY.epoch;
  if (epo && epo(s) === "arrival") return false;
  if ((s.flags || {})["follow_" + e.id]) return false;
  if (!inHome(e, clock(s)) || asleep(e, clock(s))) return false;
  if (T8.busy && T8.busy(e.id, s)) return false;
  return !other(e.id, s);
};
homes.at = (id, s) => { const e = H[id], r = ROWS[id]; return !!e && !!r && MET(id, s) && homeNow(e, s) && ready(e, r); };

// Türen bewohnter Häuser
const inRoom = (room, s) => (INROOM[room] || []).some((t) => { try { return !!t.when(s); } catch (x) { return false; } });   // andere Dateien
const placed = (room) => { try { return typeof CMAP !== "undefined" && !!CMAP && (CMAP.people || []).some((p) => p.map === room); } catch (x) { return false; } };
const roomOpen = (room, s) => inRoom(room, s) || placed(room) || (BY[room] || []).some((id) => homes.at(id, s));
const roomText = (room, s) => {
  const ids = BY[room] || [], es = ids.map((id) => H[id]).filter(Boolean), m = clock(s);
  const shut = es.find((e) => e.shut); if (shut) return typeof shut.shut === "function" ? shut.shut(s) : shut.shut;
  const known = es.filter((e) => MET(e.id, s));
  if (!known.length) {
    if (es.some((e) => homeNow(e, s))) return m >= 1080 || m < 300 ? "Lamplight behind the curtains of a house I don't know anybody in. It's no hour to knock on a stranger's door."
      : "Somebody's moving about inside, but I don't know who lives here. I'm not knocking on a stranger's door for nothing.";
    return es.some((e) => asleep(e, m)) ? "The windows are dark. Whoever lives here is asleep." : "Nobody answers. Whoever lives here is out.";
  }
  const sl = known.find((e) => asleep(e, m) && e.sleep); if (sl && known.every((e) => asleep(e, m))) return sl.sleep;
  const aw = known.find((e) => !asleep(e, m) && e.away); if (aw) return aw.away;
  return (sl && sl.sleep) || "Nobody answers.";
};
const managed = (room) => { const es = (BY[room] || []).map((id) => H[id]).filter(Boolean); return es.length && !es.some((e) => e.open); };

// Hausnamen zur Laufzeit (CMAP gibt es erst nach dem Laden der Karte)
let namedFor = null;
const installNames = () => {
  if (typeof CMAP === "undefined" || !CMAP || !CMAP.area || !CMAP.D || namedFor === CMAP) return;
  namedFor = CMAP;
  for (const room of Object.keys(BY)) {
    const m = CMAP.D.maps[room]; if (!m) continue;
    const raw = m.__homeRaw != null ? m.__homeRaw : m.name; if (!nameable(room, raw)) continue;
    const get = () => homes.name(room, typeof S !== "undefined" ? S : null, raw);
    try { m.__homeRaw = raw; Object.defineProperty(m, "name", { configurable: true, enumerable: true, get }); } catch (x) {}
    try { const a = CMAP.area(room); Object.defineProperty(a, "name", { configurable: true, enumerable: true, get }); } catch (x) {}
  }
};
// Unbewohnte Wohnhäuser der Stadt: zu, solange niemand drin ist (Räume erst bekannt, wenn die Karte geladen ist)
const TOWN = /^(old_lanes|market|fishers_row|terraces|shipyard|church_hill|breakwater)__\d+$/;
const EMPTY = (s) => { const m = s ? clock(s) : 720; return m >= 1080 || m < 360 ? "The door is locked and the windows are dark. Nobody's home." : "The door is locked. Nobody's home."; };
let lockedFor = null;
const installLocks = () => {
  const LK = STORY.ambient && STORY.ambient.LOCKS;
  if (!homes._done || !LK || typeof CMAP === "undefined" || !CMAP || !CMAP.D || lockedFor === CMAP) return;
  lockedFor = CMAP;
  for (const room of Object.keys(CMAP.D.maps)) {
    if (!TOWN.test(room) || LK[room]) continue;
    const m = CMAP.D.maps[room], raw = m.__homeRaw != null ? m.__homeRaw : m.name;
    if (!GENERIC.test(String(raw || "")) || (BY[room] || []).some((id) => H[id] && H[id].open)) continue;
    LK[room] = [(s) => inRoom(room, s) || placed(room), EMPTY];
  }
};
homes.TOWN = TOWN;
if (typeof window !== "undefined") { window.ppSpotProviders = window.ppSpotProviders || []; window.ppSpotProviders.push(() => { installNames(); installLocks(); return []; }); }

// ── finish (aus 99-talk-route.js, nach allen 96-*.js): Szenen, Heimplätze, Türen ──
homes.finish = (api) => {
  if (homes._done) return; homes._done = true;
  const W = STORY.world, L = W.locations, SC = STORY.scenes, EP = STORY.epochs || [];
  const wrapOf = (api && api.wrapOf) || ((id, k) => k), talkScene = (api && api.talkScene) || (() => null);
  const all = STORY.talkAt || [];
  for (const t of all) { if (!t || !t.id) continue; (OTHER[t.id] = OTHER[t.id] || []).push(t); if (t.spot && t.spot[0]) (INROOM[t.spot[0]] = INROOM[t.spot[0]] || []).push(t); }
  const line = (e) => (s) => { const m = clock(s), eve = e.eve || [], alt = (s.day % 2) ? 0 : 1;
    return (m < 1020 && m >= 300 && e.day) ? e.day : (eve[alt] || eve[0] || e.day || "[[" + e.id + "|Somebody]] is at home, done with the day."); };
  defineScene("home_unmet", { steps: [{ think: "I don't know whose house this is, and it's no hour to be introducing myself." }] });
  const build = (e) => {
    if (e.nohome || e.shut || ROWS[e.id]) return;
    const id = e.id, scenes = {};
    for (const ep of EP) {
      const k = "talk_" + id + "_" + ep, st = SC[k] && SC[k].steps; if (!st) continue;
      const entry = st.some((x) => x && x.label === "small") ? "small" : st.some((x) => x && x.label === "again") ? "again" : null; if (!entry) continue;
      defineScene("home_" + id + "_" + ep, { steps: [{ text: line(e) }, { jump: entry }, ...st] });
      scenes[ep] = wrapOf(id, "home_" + id + "_" + ep, "talkw_home_" + id + "_" + ep);
    }
    defineScene("home_plain_" + id, { steps: [{ text: line(e) }, ...(e.plain || [{ think: "I'll let [[" + id + "|them]] have the evening." }]), { talk: true, time: 2 }] });
    const pick = (s) => {
      if (!MET(id, s)) return "home_unmet";
      const k = talkScene(id, s), ep = k && k.slice(("talk_" + id + "_").length);
      if (ep && scenes[ep]) return scenes[ep];
      for (let i = EP.indexOf(STORY.baseEpoch ? STORY.baseEpoch(s) : EP[EP.length - 1]); i >= 0; i--) if (scenes[EP[i]] && EP[i] !== "tod") return scenes[EP[i]];
      return "home_plain_" + id;
    };
    const dist = String(e.room).replace(/__\d+$/, ""), lid = (e.lid && L[e.lid]) ? e.lid : (L[DIST[dist]] ? DIST[dist] : (L.harbor ? "harbor" : Object.keys(L)[0]));
    const row = { id, lid, spot: [e.room, (e.spot || [])[0] || 0, (e.spot || [])[1] || 0], tag: "home_" + id, own: true, _home: true, _eve: true,
      when: (s) => MET(id, s) && homeNow(e, s) && ready(e, row) };
    Object.defineProperty(row, "scene", { configurable: true, enumerable: true, get() { const s = typeof S !== "undefined" ? S : null; return s ? pick(s) : "home_plain_" + id; } });
    ROWS[id] = row; all.push(row);
  };
  homes._late = build;
  for (const id of ORDER) build(H[id]);
  // Türen: nur verwaltete Häuser, und nur wenn keine andere Datei den Raum schon regelt
  const LK = STORY.ambient && STORY.ambient.LOCKS;
  if (LK) for (const room of Object.keys(BY)) if (managed(room) && !LK[room]) LK[room] = [(s) => roomOpen(room, s), (s) => roomText(room, s)];
  // vor jedem Türdurchgang die Hausnamen sicher einhängen (falls die Stellen-Liste noch nicht lief)
  const A = STORY.ambient; if (A && A.blocked && !A.blocked.__homes) { const b = A.blocked; A.blocked = function (to, from) { installNames(); installLocks(); return b.apply(this, arguments); }; A.blocked.__homes = true; }
};
})();
</script>
