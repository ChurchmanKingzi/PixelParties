<script>/* 96-jobs_b.js */
// JOBS AM SCHWARZEN BRETT, Teil 2: Sonderjobs aus der Rückmeldung des Spielgestalters (6.12.2026), Stadt-Jobs und rote Zettel.
// System und Campus-Jobs: 96-jobs.js (STORY.jobs). Diese Datei lädt danach (Unterstrich sortiert nach dem Punkt).
// EINMAL-REGEL (Kopf von 96-jobs.js): Aufträge sind nach dem Erledigen für immer weg. Wöchentlich wieder hängen nur die echten
// Schichten dieser Datei (shift: true, auf dem Zettel „SHIFT · …“): bellows, nets, parcels, draft_floor, pawn_sort. Sie zahlen jedes
// Mal SC, die Karte nur beim ersten Mal (J.PAY; Lohnzeilen über J.PAYLINE). Einmalig: mill_part, scarecrows, nesting, lost_deck,
// enzo_wet; rote Lesezettel (red_cat, red_survey) hängen nur in ihrem Zeitfenster.
//
// GRÜNE ZETTEL (Stadt; hängen am Campus-Brett und am Aushang auf dem Markt):
//   bellows      Orgelbalg treten, während Pfarrer Bray übt. St. Brannoc's (Stelle vor der Kirchentür church_hill 40/23), Mi & Sa
//                17–19 Uhr, 15 SC, wöchentliche SCHICHT. Drei Strophen nach dem Bleigewicht (zu tief → kräftiger, zu hoch → nachlassen, Mitte →
//                Takt halten); Register tragen aufgeklebte Pixel-Parties-Karten. Nach der DRITTEN Schicht: Flag tower_key und Gegenstand
//                „Bell Tower Key“ (Turmblick/Fernrohr baut Agent „Kirche“).
//   nets         Netze flicken mit den Kalloway-Schwestern auf dem Net Green (fishers_row 31/33), Di/Do/Sa 07–09 Uhr (vor dem Kai), 15 SC,
//                wöchentlich; drei Hafengeschichten reihum, Zuneigung +1 für die Schwester, zu der Rowan hält.
//   mill_part    Mühlenteil holen (einmalig, 25 SC). Ansel Pruitt (Müller) und Vigo Stahl (Schmied) reden seit zwölf Jahren kein Wort:
//                Finale des Harvest Cup in der Ash and Ante, Vigo gegen Merrick Sloane, Ansel als Schiedsrichter gab Merrick die abgeworfene
//                Karte zurück (Arthor-Abwurf; Kanon der Bibel, Quest „The Ruling“, 71-q-noor.js). Entfällt, wenn Vigo das Lager nach Noors
//                Quest selbst hinaufträgt (mill_fixed, `up`). Stufe 0: Schmiede (old_lanes 36/29, Mo–Sa 8–18 Uhr) →
//                Gegenstand „Mill Bearing“; Stufe 1: Windmühle (fields 50/21, 7–19 Uhr) → Flag mill_fixed (Agent „Essen“: Mehl).
//                Nachhall: mill_heard_vigo (Vigo erzählte seine Seite), mill_feud_word (Rowan richtete Ansel Vigos Satz wörtlich aus).
//   scarecrows   Vogelscheuchen neu einkleiden für Hattie Tuttle (einmalig, 20 SC). Stufe 0: Hof (fields 22/21); Stufe 1: Stoffreste bei
//                Tinka (Boutique-Tür town_north 46/15, Di–Sa 9–17; „Bundle of Offcuts“ ×2) und ein Frack beim Proprietor (Pfandhaus-
//                Tür town_north 44/29, Di–Sa 10–17; „Moth-Eaten Tailcoat“, geliehen, weil die Läden noch nicht verkaufen), dann drei
//                Scheuchen: fields 14/43, harbor_road 20/15, honey_hollow 50/43 (je ein Kleidungsstück, Stil nach einem Hero);
//                Stufe 2: zurück zu Hattie → Flag hattie_hat_owed (+ vars.hattie_hat_day); den Strohhut (clothes.js: hattie_hat) gibt es
//                ab drei Tage später bei Hattie (Thema hattie_hat in 96-food.js).
//   nesting      Herbstzug auf Sandpiper Spit bei Maud Pengelly (einmalig, 20 SC). Stufe 0: Maud am Netzgestell (spit 55/31, 7–18 Uhr);
//                Stufe 1: vier Pfosten in der richtigen Reihenfolge (Möwenpfahl 10/29 → Steinmann 16/15 → Wrack 22/32 → Gezeitentümpel
//                12/38), jeweils langsam oder schnell (schnell: ein Vogel fliegt auf); falscher Pfosten: Mauds Pfiff. vars job_rope_i,
//                job_rope_err. Stufe 2: zurück zu Maud → Flag spit_bird_told (Fundort eines neuen Vogels, den nicht einmal Hedda kennt;
//                Art, Sprite und Heddas Reaktion: Agent „Werft“). Mauds Satz dazu: STORY.jobs.spitSay (überschreibbar, Text oder
//                Funktion), Notiz: STORY.jobs.spitNote.
//   parcels      Pakete der Post (Clementine, Postamt old_lanes 53/30; Mo–Fr 9–16, Sa 9–12), 18 SC, wöchentlich: drei Pakete an Haustüren
//                von Stadtfiguren (STORY.homes aus 95-homes.js, sonst die Wohnsitze aus PLAN.md), Türstelle eine Kachel unter der Tür.
//   draft_floor  Turnierhelfer beim Friday Night Draft (Juno, Sleeve & Binder), Fr 18–21:30, 25 SC, wöchentlich.
//   pawn_sort    Nachlass-Karten sortieren beim Proprietor (Pfandhaus), Di–Sa 10–16, 20 SC, wöchentlich.
// ROTE ZETTEL:
//   lost_deck    Ab Tag 9: Brandens blaue Deckbox (Fährsteg/Bootshaus/Bank; Fundort je nach Tag der Annahme) → zurück an Catis
//                Fundkiste am Campus Store; 5 SC Finderlohn + Karte. Gegenstand „Blue Deck Box“.
//   enzo_wet     Ab Tag 9: Enzos nasse Karten auseinanderlösen (Hafen, Mi & Fr 19–22:30), 20 SC. Flags enzo_wet_asked, enzo_wet_quiet.
//   red_cat      Bibel Tag 28–34: „Lost: one cat, gray, answers to Mulligan“ (nur lesbar, Flag job_red_cat_read). VORGEMERKT: Die Tiere
//                fliehen aus den Commons (Arc); eine Suche gibt es noch nicht.
//   red_survey   Bibel Tag 62–68: „Field assistants wanted, north slope survey, 40 SC/slot, discretion required“ (Santángel; nur lesbar,
//                Flag job_red_survey_read). VORGEMERKT: Marrows Kraterlager, Arc-Strang.
// Alle Lohnkarten über STORY.jobs.PAY → STORY.reward.card (Tabelle JOB). Figuren dieser Datei (bray, ansel, vigo, hattie, maud) legen
// andere Agenten an; hier sprechen sie nur. Bestehende Stadtfiguren werden NICHT kennengelernt (ihr Kennenlernen bleibt in ihren
// Gesprächen); vor dem Kennenlernen zeigen Rede und Text ihre Beschreibung (alias, [[id|…]]).
(function (world, scene) {
const J = STORY.jobs, W = STORY.world;
const { IN, ON, AND, OR, DOW, hash } = J;
const ALIAS = (id) => (typeof DATA !== "undefined" && DATA.alias && DATA.alias[id]) || undefined;
const N = (text) => ({ text }), SAY = (id, text) => ({ say: id, text, alias: ALIAS(id) }), ME = (text) => ({ say: "rowan", text });
const TH = (t) => ({ think: t });
const F = (k) => (s) => !!(s.flags || {})[k], NF = (k) => (s) => !(s.flags || {})[k];
const HAS = (name, n) => (s) => ((s.items || {})[name] || 0) >= (n || 1);
const V = (s, k) => (s.vars || {})[k] || 0;
const AFF1 = (id, why) => AFF(id, 1, why);
// Platzhalter-Besetzung NUR falls die Figur noch fehlt (Kirche/Essen/Markt/Werft legen bray/ansel/vigo/hattie/maud an;
// deren Eintrag gewinnt: früher geladen → hier übersprungen, später geladen → überschreibt per defineWorld).
for (const [k, nm] of Object.entries({ bray: "Reverend Bray", ansel: "Ansel", vigo: "Vigo", hattie: "Hattie", maud: "Maud" }))
  if (W.cast && !W.cast[k]) W.cast[k] = { name: nm, color: "#a89370" };
const DAY = IN("07:00", "19:00");

// ═══════════════ Orgelbalg (Pfarrer Bray) ═══════════════
J.add({ id: "bellows", color: "green", title: "ORGAN BELLOWS · ST. BRANNOC'S", by: "bray", pay: 15, shift: true,
  place: "St. Brannoc's Church, Church Hill", hours: "Wed & Sat, 5–7 PM",
  slip: "ORGAN BELLOWS · ST. BRANNOC'S · WED & SAT, 5 TO 7, WHILE I PRACTICE · THE BLOWER IS DEAD, LONG LIVE THE BLOWER · STRONG LEGS AND A SENSE OF RHYTHM · 15 SC · REV. L. BRAY. In the corner, a very small organ pipe with a sad face.",
  cards: ["Hymn of Rebirth", "Healing Melody", "Harpyformer Choir", "Prayer", "Storm Piano", "Thunder Trumpet", "Rain Viola", "Classical Harpyformer"],
  site: [{ map: "church_hill", tx: 40, ty: 23, lid: "w_church", label: "Go in and work the organ bellows", when: AND(ON(2, 5), IN("17:00", "19:00")) }],
  scene: "job_bellows",
  status: (s) => "Wednesday or Saturday at five, St. Brannoc's." + (!(s.flags || {}).tower_key ? " Evenings so far: " + J.n(s, "bellows") + "." : "") });
// Drei Strophen; Art der Strophe (0 laut, 1 leise, 2 gleichmäßig) wechselt mit jeder Schicht
const VERSE = [
  ["He pulls Thunder Trumpet and Storm Piano together for the first big chord. The lead weight on its string drops toward the bottom chalk mark.", 0],
  ["A quiet verse now: Healing Melody, alone. The weight rises and starts knocking against the top mark.", 1],
  ["Rain Viola and the Diapason, a steady verse. The weight hangs on the middle mark, swaying a little.", 2],
];
const BEL_OPTS = ["Pump harder: long, deep strokes.", "Ease off and let the bellows settle.", "Keep exactly the rhythm you have."];
const BEL_OK = ["The bellows fills, the weight climbs back to the middle, and the chord comes out of the pipes like a wave hitting the harbor wall.",
  "You ease off. The weight sinks gently to the middle, and the little flute sound floats out over the empty pews, steady as breath.",
  "You keep the rhythm. The weight doesn't move, the verse rolls along, and down at the console the Reverend sings under his breath."];
const BEL_BAD = ["The chord sags halfway through like a tired accordion. From the console comes a small, sad sound that isn't the organ.",
  "The bellows overfills; a safety valve somewhere goes off with a noise like a goose, right in the quiet bit.",
  "The weight wanders. So does the verse. The Reverend plays on bravely, a little faster, then a little slower, to match you."];
const verseSteps = (slot) => VERSE.flatMap(([text, kind]) => { const when = (s) => (J.n(s, "bellows") + slot) % 3 === kind;
  return [{ when, text }, { when, prompt: "The weight:", choice: BEL_OPTS.map((o, i) => ({ text: o, steps: i === kind
    ? [N(BEL_OK[kind]), { add: { job_bel_ok: 1 } }] : [N(BEL_BAD[kind])] })) }]; });
scene("job_bellows", { steps: [
  N("Inside St. Brannoc's the light comes in colored and slow. Up in the organ loft [[bray|a man in a clerical collar]] is sorting sheet music into piles only he understands."),
  { when: NF("met_bray"), say: "bray", text: "\"Ah! The slip! Bray, Lorcan Bray. The Reverend, if you like titles; I don't mind either way. Come and meet the beast.\"" },
  MET("bray", "Rev. Lorcan Bray"),
  { set: { job_bel_ok: 0 } },
  { when: (s) => J.n(s, "bellows") > 0, jump: "play" },
  N("Behind the organ case is a narrow cupboard with a great leather bellows in it, a wooden pedal the size of a door, and a lead weight hanging on a string beside three chalk marks."),
  SAY("bray", "\"The electric blower died at Easter, God rest it. So: you pump, the bellows breathes, the weight tells you how. Bottom mark, I'm starving. Top mark, you'll burst something. Middle mark is heaven.\""),
  N("On the console every stop knob has lost its ivory label. In their place somebody has glued old Pixel Parties cards, trimmed to fit: Storm Piano on the Diapason, Thunder Trumpet on the Trumpet, Rain Viola on the strings, Healing Melody on the little flute."),
  SAY("bray", "\"My predecessor's work. He said a congregation remembers a card better than a Latin name, and he wasn't wrong. The children call the hymns by what's pulled. 'Thunder Trumpet, verse two!' they shout. It's not liturgical. It's lovely.\""),
  { choice: [
    { text: "\"Which card would you put on the last stop?\"", steps: [ME("\"There's one knob without a card. Which would you put on it?\""), SAY("bray", "\"Hymn of Rebirth, if I could find a copy that didn't belong to a child. They guard them like relics.\" He beams. \"Which, I suppose, they are.\""), AFF1("bray", "asked about the stops")] },
    { text: "Roll up your sleeves.", steps: [N("You roll up your sleeves. He likes that; he says the last helper wanted to know if there was a chair.")] }
  ] },
  { label: "play" },
  N("He climbs down to the console. You put your foot on the pedal. The church goes quiet in the way only an empty church can."),
  ...verseSteps(0), ...verseSteps(1), ...verseSteps(2),
  { time: 110 },
  { when: (s) => V(s, "job_bel_ok") >= 3, say: "bray", text: "\"Heaven. Middle mark the whole way. Do you know how rare that is? I've had choirboys who couldn't do it, and they were paid in biscuits.\"" },
  { when: (s) => V(s, "job_bel_ok") >= 3, ...AFF1("bray", "kept the organ in perfect wind") },
  { when: (s) => V(s, "job_bel_ok") === 2, say: "bray", text: "\"One wheeze in three verses! The Lord forgives a wheeze. I do too, mostly.\"" },
  { when: (s) => V(s, "job_bel_ok") <= 1, say: "bray", text: "\"Well! The goose was new. I think we'll keep the goose for Easter.\" He is laughing too hard to be cross. \"Practice. Both of us.\"" },
  { when: (s) => J.n(s, "bellows") >= 2 && !(s.flags || {}).tower_key, jump: "key" },
  { jump: "pay" },
  { label: "key" },
  SAY("bray", "\"Three evenings now you've kept me in wind. Here.\" He ducks into the vestry and comes back with a long iron key. \"The bell tower. Ezekiel rings from the bottom, on a rope; nobody's been up to look the bell in the face for years. But the view still works.\""),
  SAY("bray", "\"Go up when the church is open. Mind the fifty-third step, it's a liar. And please don't ring anything.\""),
  { item: "Bell Tower Key" }, { flag: "tower_key" },
  NOTE("bray", "Gave you the key to the bell tower of St. Brannoc's after three evenings on the organ bellows."),
  AFF1("bray", "earned the tower key"),
  { label: "pay" },
  ...J.PAYLINE("bellows", "bray", "\"Fifteen, from the organ fund, which is a biscuit tin. And from the card box in the vestry, one of the spares the children didn't want. I'm told it's good. I'm told everything is good.\"", "\"Fifteen, from the organ fund, which is a biscuit tin. The spares in the vestry box are the children's now; you've had yours. Same time Saturday?\""),
  ...J.PAY("bellows")
] });

// ═══════════════ Netze flicken (Kalloway-Schwestern) ═══════════════
J.add({ id: "nets", color: "green", title: "NETS TO MEND · THE NET GREEN", by: "constance", pay: 15, shift: true,
  place: "The Net Green, Fishermen's Row", hours: "Tue, Thu & Sat, 7–9 AM",
  slip: "NETS TO MEND · THE NET GREEN, FISHERMEN'S ROW · TUE, THU & SAT, 7 TO 9, BEFORE THE QUAY · NO EXPERIENCE NEEDED, EXPERIENCE PROVIDED · 15 SC · THE KALLOWAYS. Three different hands have corrected the time, and all three corrections say the same thing.",
  cards: ["Capture Net", "Spider Silk Bridge", "Crimson Web", "Baby Spider", "Cute Spider", "Teal Fishing Rod", "Angler Angel", "Crying Seagulls"],
  site: [{ map: "fishers_row", tx: 31, ty: 33, lid: "w_net_green", label: "Sit down with the net menders", when: AND(ON(1, 3, 5), IN("07:00", "09:00")) }],
  scene: "job_nets", status: () => "The Net Green on Fishermen's Row, Tuesday, Thursday or Saturday, 7–9 AM." });
scene("job_nets", { steps: [
  N("The big seine is spread across the Net Green like a gray lawn. Three old women sit at its edge on three folding stools, [[ada|one in a blue headscarf]], [[bess|one in red]], [[constance|one in green]], and a fourth stool is waiting."),
  SAY("bess", "\"Sit. Hold this. No, the other end.\""),
  ...J.VARS("nets", [
    [N("The knot is simple once you've been shown it eleven times. The middle sister's fingers never stop; she knots while she talks, and she talks all the time."),
     SAY("bess", "\"Nets and webs, dear. Same knots. Spiders just don't charge. My deck's all spiders, you know; Spider Silk Bridge is just a net with ambition.\""),
     SAY("ada", "\"Grandmother pulled a whole card table out of the harbor in this very net. With the game still on it. It was a Tuesday.\""),
     SAY("bess", "\"Thursday. It was raining, so Thursday.\""),
     { choice: [
       { text: "\"I'm with Ada. Tuesday.\"", steps: [ME("\"Tuesday. Ada's sure.\""), SAY("ada", "\"Thank you. Finally. Somebody in this family with sense, and it isn't family.\""), AFF1("ada", "took her side")] },
       { text: "\"Rain sounds like Thursday to me.\"", steps: [ME("\"Rain sounds like Thursday.\""), SAY("bess", "\"You see? The child knows weather.\" She ties a knot of triumph."), AFF1("bess", "took her side")] },
       { text: "Look at the eldest sister.", steps: [N("You look at the sister in green. She hasn't looked up once."), SAY("constance", "\"Tuesday. The rain was Wednesday. And the game was a draw, which neither of you mentions.\""), AFF1("constance", "asked her")] }
     ] }],
    [SAY("ada", "\"The gale of the year the harbor wall broke. Whole fleet came in at once, every net on the island torn.\""),
     SAY("bess", "\"And half the Academy came down the hill to haul boats! In their good jackets!\""),
     N("One of the students, it seems, lost his whole deck over the side that night. The sisters netted it back out of the harbor the next morning, card by card, and dried them on this green."),
     SAY("ada", "\"Sixty-one cards.\""), SAY("bess", "\"Sixty.\""),
     SAY("constance", "\"Fifty-nine. He had lost one in a bet the night before.\""),
     { choice: [
       { text: "\"What happened to him?\"", steps: [ME("\"What happened to the student?\""), SAY("constance", "\"He teaches up there now.\" The faintest smile. \"Don't tell him we told you. He still thinks nobody saw him cry.\""), AFF1("constance", "listened to the end")] },
       { text: "\"You dried every card on the grass?\"", steps: [ME("\"You dried every single card on the grass?\""), SAY("bess", "\"Between two nets, weighted with stones. They came out flat as a vicar.\""), AFF1("bess", "liked the story")] }
     ] }],
    [SAY("ada", "\"You know the mayor wanted this green for his tournament? A marquee! Tables! On our green!\""),
     SAY("bess", "\"So the night before, we spread out the wettest nets on the island. Every one. You've never smelled anything like it.\""),
     N("The town's Pixel Parties tournament, it turns out, moved to the Market Square that year and has stayed there ever since. Both younger sisters cackle into their knots."),
     { choice: [
       { text: "Laugh with them.", steps: [N("You laugh. The middle sister pats your knee with a hand like a crab."), AFF1("ada", "laughed at the marquee story")] },
       { text: "\"The poor mayor.\"", steps: [ME("\"The poor mayor.\""), SAY("ada", "\"Poor mayor!\" Outraged. \"He has a chain. Nobody with a chain is poor.\"")] }
     ] },
     SAY("constance", "\"Fact: the marquee is still in the Town Hall cellar. Rolled up. Smelling of fish.\"")]
  ], [
    [SAY("ada", "\"It was a Friday.\""),
     SAY("bess", "\"It was a Wednesday, and you had the wrong shoes on.\""),
     N("You have missed the beginning of this one. Nobody goes back for you, and after an hour of knots it turns out not to matter."),
     SAY("constance", "\"It was a Monday. There was washing out.\"")],
    [N("There's a new tear in the seine you could row a boat through. Nobody says which boat did it. Three pairs of eyebrows go up in the direction of the quay."),
     SAY("bess", "\"I'm not naming names, dear.\""),
     SAY("ada", "\"Ox.\""),
     SAY("bess", "\"I was NOT naming him!\"")],
    [N("For once nobody argues. Four needles go in and out, the gulls keep their distance, and the knots come out of your fingers by themselves."),
     SAY("bess", "\"Peaceful, isn't it?\""),
     SAY("ada", "\"It was.\"")]
  ]),
  { time: 115 },
  N("By nine o'clock your fingers are raw and the seine has no holes in it you could put a fist through."),
  { when: (s) => J.n(s, "nets") === 0, say: "constance", text: "\"Fifteen. And from the bottom of the tackle box, something for your deck.\"" },
  { when: (s) => J.n(s, "nets") === 0, say: "bess", text: "\"It's a spider.\"" }, { when: (s) => J.n(s, "nets") === 0, say: "constance", text: "\"It is not a spider.\"" },
  { when: (s) => J.n(s, "nets") > 0, say: "constance", text: "\"Fifteen. Same again Thursday.\"" },
  { when: (s) => J.n(s, "nets") > 0, say: "bess", text: "\"Bring gloves. Or don't. It builds character.\"" },
  ...J.PAY("nets")
] });

// ═══════════════ Mühlenteil holen (Ansel und Vigo) ═══════════════
J.add({ id: "mill_part", color: "green", title: "PART TO COLLECT · THE WINDMILL", by: "ansel", pay: 25, up: (s) => !(s.flags || {}).mill_fixed,
  place: "The smithy in the Old Lanes, then the windmill in Mulligan Fields", hours: "smithy Mon–Sat 8 AM–6 PM, mill 7 AM–7 PM",
  slip: "PART TO COLLECT · ONE BRONZE BEARING, PAID FOR, FROM THE SMITHY IN THE OLD LANES · CARRY IT TO THE WINDMILL, MULLIGAN FIELDS · HEAVY · 25 SC · A. PRUITT. Underlined twice: DO NOT DISCUSS ME WITH THE SMITH.",
  cards: ["Magic Hammer", "Tengu Windstorm", "Wheels", "Future Tech Gear", "Dark Gear", "Whirlwind Strike", "Hammer Throw"],
  site: [
    { stage: 0, map: "old_lanes", tx: 36, ty: 29, lid: "w_well_court", label: "The smithy: collect the mill part", when: AND((s) => DOW(s) !== 6, IN("08:00", "18:00")), scene: "job_mill_smithy" },
    { stage: 1, map: "fields", tx: 50, ty: 21, lid: "w_windmill", label: "Carry the bearing up to the windmill", when: DAY, scene: "job_mill_deliver" }],
  status: (s) => J.stage(s, "mill_part") === 0 ? "Collect the bearing at the smithy in the Old Lanes (Mon–Sat, 8 AM–6 PM)." : "Carry the bearing to the windmill in Mulligan Fields." });
scene("job_mill_smithy", { steps: [
  N("The smithy door stands open on heat and noise. [[vigo|The smith]], in a leather apron scarred all over, is beating something orange on the anvil and does not stop when you come in."),
  { when: NF("met_vigo"), say: "vigo", text: "\"Stahl. Vigo. If you want a horseshoe, there are no horses on this island. If you want something else, wait.\"" },
  MET("vigo", "Vigo Stahl"),
  N("You hold up the slip. He reads it from across the room, and the hammer comes down once more, harder than it needs to."),
  SAY("vigo", "\"Twelve years. Twelve years he sends paper. Paper, and children, and once a goat with a note on its collar.\""),
  N("From a shelf he lifts a bronze ring the size of a dinner plate, wrapped in oiled cloth, and puts it in your arms. It is heavier than it looks, and it looks heavy."),
  SAY("vigo", "\"Paid for. Best bearing on the island. It'll outlast the mill, and it'll outlast him, and it'll outlast me. That's the only thing in this I'm sorry about.\""),
  { choice: [
    { text: "\"What happened twelve years ago?\"", steps: [ME("\"What happened twelve years ago?\""),
      SAY("vigo", "\"Harvest Cup. The final, at Maeve's, the corner table, half the town watching. Me and Sloane from the market.\" The hammer rests on the anvil. \"My King made him discard. He called the judge.\""),
      SAY("vigo", "\"The judge was Pruitt. He gave Sloane the card back, and the cup with it.\" A long breath through the nose. \"I never once said he was crooked. I said he ruled on a card he had not read to the end.\""),
      { flag: "mill_heard_vigo" }] },
    { text: "Just take the bearing.", steps: [SAY("vigo", "\"Good. Mind the doorframe. The doorframe's older than both of us and twice as stubborn.\"")] }
  ] },
  N("On the inside of the ring, where nobody will ever see it once it's fitted, a tiny mark has been stamped into the bronze: a hammer."),
  { item: "Mill Bearing" }, J.STAGE("mill_part", 1),
  NOTE("vigo", "Made the new bearing for the windmill. Hasn't spoken a word to Ansel Pruitt in twelve years, since a disputed ruling in a Harvest Cup final."),
  { time: 20 }
] });
scene("job_mill_deliver", { steps: [
  N("The windmill's sails are tied off. At the door [[ansel|a man white to the elbows with flour]] is waiting as if he had been waiting all week, which, it turns out, he has."),
  { when: NF("met_ansel"), say: "ansel", text: "\"Pruitt. Ansel. You've got it? Give it here. No. Carefully. Carefully. Thank you.\"" },
  MET("ansel", "Ansel Pruitt"),
  N("He unwraps the oiled cloth the way some people open letters. For a while he doesn't say anything at all."),
  SAY("ansel", "\"It's perfect.\" He sounds almost offended. \"Of course it's perfect.\""),
  N("Up the ladder, in the cap of the mill, the old bearing has worn into an egg. He knocks it out, you hold the new one steady, and together you lower the great oak shaft back into place. Then he unties the sails."),
  N("The wind finds them. With a groan like a ship leaving harbor, the whole mill turns, and somewhere below your feet the millstones begin to talk."),
  { flag: "mill_fixed" }, { item: "Mill Bearing", n: -1 },
  SAY("ansel", "\"Did he say anything?\" He isn't looking at you. \"Stahl.\""),
  { choice: [
    { text: "Tell him exactly what Vigo said.", when: F("mill_heard_vigo"), steps: [
      ME("\"He said it'll outlast the mill, and you, and him. And that that's the only thing in it he's sorry about.\""),
      N("Ansel is quiet for a long time. Flour drifts down through the sunlight between you."),
      SAY("ansel", "\"The Harvest Cup. You'll have heard it was a ruling. It was my ruling. I gave Sloane his card back, and Stahl went home.\" He turns the old bearing over in his hands. \"Whether I was right. You'd think, after twelve years, a man would know.\""),
      { flag: "mill_feud_word" }, AFF1("ansel", "passed on the smith's words")] },
    { text: "\"He said it's the best bearing on the island.\"", steps: [ME("\"He said it's the best bearing on the island.\""), SAY("ansel", "\"It is.\" Grudgingly. \"Don't you dare tell him I said so.\"")] },
    { text: "\"Not a word.\"", steps: [ME("\"Not a word.\""), SAY("ansel", "\"No. He wouldn't.\" Something that is nearly a smile. \"Neither would I.\"")] }
  ] },
  N("Turning the new bearing in the light before it vanished into the shaft, you saw the little hammer stamped inside it. If Ansel saw it too, he doesn't say."),
  SAY("ansel", "\"Twenty-five, as promised. And there's a tin of old cards under the flour sacks that I keep for the children who come up for flour. Take one. Take a good one; they never do.\""),
  NOTE("ansel", "His windmill turns again: you carried the new bearing up from the smithy. He and Vigo Stahl haven't spoken in twelve years."),
  { time: 45 },
  ...J.PAY("mill_part", { from: "ansel" })
] });

// ═══════════════ Vogelscheuchen (Hattie Tuttle) ═══════════════
const CROWS = [
  { k: "a", map: "fields", tx: 14, ty: 43, label: "Dress the scarecrow at the corn field gate", where: "the corn field in Mulligan Fields",
    look: "The scarecrow at the corn field gate is a cross of driftwood wearing what's left of a shirt. Three crows sit on the gate beside it, waiting to see what you'll do." },
  { k: "b", map: "harbor_road", tx: 20, ty: 15, label: "Dress the scarecrow at the corn gate on Gate Hill", where: "the corn by the road on Gate Hill",
    look: "The Gate Hill scarecrow has lost everything but a hat brim and its dignity. A crow is standing on its head, eating something." },
  { k: "c", map: "honey_hollow", tx: 50, ty: 43, label: "Dress the scarecrow in the cabbage patch", where: "the cabbage patch at Honey Hollow",
    look: "The cabbage patch scarecrow is the smallest of the three, a broomstick with a turnip for a head. The bees ignore it. So does everything else." },
];
const STYLE = [
  ["Make it a Guard: a shield of flattened tin and a very stern face.", "guard", "With the tin shield and the stern face it looks like Boris, the Guardian of Blackport, after a very long night."],
  ["Make it a Monster Slayer: a lath sword and a cloak that snaps in the wind.", "slayer", "The cloak snaps, the lath sword points at the sky, and for a moment it looks ready to slay something bigger than a crow."],
  ["Make it a Fairy: rag wings and a crown of corn husks.", "fairy", "The rag wings flutter. With its corn crown it looks less frightening than delighted, which, you decide, is a kind of frightening."],
];
J.add({ id: "scarecrows", color: "green", title: "SCARECROWS WANT DRESSING", by: "hattie", pay: 20,
  place: "The farm in Mulligan Fields; clothes from town; scarecrows in the fields, on Gate Hill and at Honey Hollow", hours: "daylight",
  slip: "SCARECROWS WANT DRESSING · THREE OF THEM · CLOTHES NOT PROVIDED, ASK IN TOWN · THE CROWS ARE WINNING · 20 SC · H. TUTTLE, THE FARM, MULLIGAN FIELDS. Somebody has drawn a crow wearing a crown.",
  cards: ["Field Standard", "Chatty Town Guard", "Hat of Madness", "Inconspicuous Lawn Gnome", "Scavenging Crane", "Man-Eater Birds", "Doomed Town Guard"],
  site: [
    { stage: 0, map: "fields", tx: 22, ty: 21, lid: "w_windmill", label: "Ask at the farm about the scarecrows", when: DAY, scene: "job_crows_brief" },
    { stage: 1, key: "tinka", map: "town_north", tx: 46, ty: 15, lid: "boutique", label: "Ask at Maison Topdeck for fabric offcuts", when: AND(NF("job_crow_rags"), ON(1, 2, 3, 4, 5), IN("09:00", "17:00")), scene: "job_crows_tinka" },
    { stage: 1, key: "coat", map: "town_north", tx: 44, ty: 29, lid: "pawn_shop", label: "Ask at the pawn shop for an old coat", when: AND(NF("job_crow_coat"), ON(1, 2, 3, 4, 5), IN("10:00", "17:00")), scene: "job_crows_coat" },
    ...CROWS.map(c => ({ stage: 1, key: "crow_" + c.k, map: c.map, tx: c.tx, ty: c.ty, label: c.label,
      when: AND(NF("job_crow_" + c.k), OR(HAS("Bundle of Offcuts"), HAS("Moth-Eaten Tailcoat")), IN("07:00", "20:00")), scene: "job_crow_" + c.k })),
    { stage: 2, map: "fields", tx: 22, ty: 21, lid: "w_windmill", label: "Tell Hattie the scarecrows are dressed", when: DAY, scene: "job_crows_done" }],
  status: (s) => { const st = J.stage(s, "scarecrows"), f = s.flags || {};
    if (st === 0) return "Ask at the farm in Mulligan Fields what the scarecrows need.";
    if (st === 2) return "All three are dressed. Tell Hattie at the farm.";
    const left = CROWS.filter(c => !f["job_crow_" + c.k]).map(c => c.where);
    return "Clothes: " + (f.job_crow_rags ? "offcuts from Maison Topdeck ✓" : "ask at Maison Topdeck (Tue–Sat)") + ", " + (f.job_crow_coat ? "a coat from the pawn shop ✓" : "ask at the pawn shop (Tue–Sat)") + ". Still to dress: " + left.join("; ") + "."; } });
scene("job_crows_brief", { steps: [
  N("In the farm yard [[hattie|a woman in a straw hat and rubber boots]] is throwing grain at hens with the air of someone settling an argument."),
  { when: NF("met_hattie"), say: "hattie", text: "\"You'll be the slip. Tuttle. Hattie. Mind the hen; she bites, and she's proud of it.\"" },
  MET("hattie", "Hattie Tuttle"),
  SAY("hattie", "\"Three scarecrows. One by my corn, one by the corn on Gate Hill, and one in the cabbage patch Edda lets me keep at Honey Hollow. The spring gale took their clothes, and the crows have noticed.\""),
  SAY("hattie", "\"I've no clothes to spare; I've worn my own coat since before you were born. Ask in town. The girl with the pins at the boutique keeps offcuts. And the pawn man has coats nobody buys.\""),
  SAY("hattie", "\"And dress them like somebody. The crows round here are cleverer than you'd think. They've seen the cards; half the children on this island play at the field gates. A scarecrow's only a Hero card with straw in it. It doesn't have to fight. It just has to be on the board.\""),
  J.STAGE("scarecrows", 1),
  { time: 15 }
] });
scene("job_crows_tinka", { steps: [
  N("At Maison Topdeck [[tinka|the girl with the safety pins]] is on her knees in a sea of pattern paper, pinning a hem with a mouthful of pins."),
  ME("\"Hattie Tuttle sent me. For the scarecrows. She said you keep offcuts?\""),
  SAY("tinka", "\"Scarecrows!\" Round the pins. She spits them into her palm. \"Finally, a client who doesn't argue about the fit.\""),
  N("She digs a sack out from under the counter and fills it with ends of tweed, a strip of red velvet, half a tartan skirt and a great deal of black lining, and ties it up with a length of tape measure."),
  SAY("tinka", "\"Enough for two of them, if they're not fussy. Make one of them look dangerous, yeah? Safety pins at the shoulders. Crows hate punk.\""),
  { item: "Bundle of Offcuts", n: 2 }, { flag: "job_crow_rags" },
  { time: 15 }
] });
scene("job_crows_coat", { steps: [
  N("In Second Draw Pawn & Loan [[proprietor|the man with the jeweler's loupe]] listens to the whole story without looking up from a pocket watch."),
  SAY("proprietor", "\"A tailcoat. Moth-eaten. Formerly the property of a gentleman who conducted the town band.\" A pause. \"Eleven Smug Coins.\""),
  { when: (s) => !(s.flags || {}).town_shops_open, text: "Then, as if remembering something unpleasant: the shop is not selling to students yet, by arrangement with the Academy." },
  { when: (s) => !!(s.flags || {}).town_shops_open, text: "You tell him Hattie's budget for this is no coins. He looks at the coat. He looks at the moth holes. The loupe closes for a moment." },
  SAY("proprietor", "\"Then it is lent. To the crows.\" He writes it in a ledger, in a column you can't read. \"I will expect it back when they are finished with it.\""),
  { item: "Moth-Eaten Tailcoat" }, { flag: "job_crow_coat" },
  { time: 15 }
] });
for (const c of CROWS) scene("job_crow_" + c.k, { steps: [
  N(c.look),
  { prompt: "What does it wear?", choice: [
    { text: "The fabric offcuts.", when: HAS("Bundle of Offcuts"), steps: [{ item: "Bundle of Offcuts", n: -1 }, N("You knot tweed and velvet round the crosspiece until it has shoulders, and something like a waistcoat.")] },
    { text: "The moth-eaten tailcoat.", when: HAS("Moth-Eaten Tailcoat"), steps: [{ item: "Moth-Eaten Tailcoat", n: -1 }, { set: { ["job_crow_coat_on"]: c.k } }, N("The tailcoat goes on with great ceremony. The scarecrow immediately looks like it is about to conduct a band.")] }
  ] },
  { prompt: "And who is it?", choice: STYLE.map(([text, key, res]) => ({ text, steps: [{ set: { ["job_crow_" + c.k + "_style"]: key } }, N(res)] })) },
  N((s) => ["The crows watch you finish. One of them says something rude, and then all of them leave.",
    "Two of the crows leave at once. The third stays, tips its head at the new face, and gives it some thought. Then it goes to tell the others.",
    "There are no crows to watch you finish. They saw you coming with the clothes, held a short meeting, and left."][Math.min(2, CROWS.filter(x => (s.flags || {})["job_crow_" + x.k]).length)]),
  { flag: "job_crow_" + c.k },
  { run: (s) => { if (CROWS.every(x => (s.flags || {})["job_crow_" + x.k])) J.setStage(s, "scarecrows", 2); } },
  { time: 30 }
] });
scene("job_crows_done", { steps: [
  N("Hattie walked out to see all three before you got back; you can tell, because she has the look of someone who has been laughing in a field."),
  SAY("hattie", "\"Well. The crows have filed a complaint. Good.\""),
  { when: (s) => ["a", "b", "c"].some(k => (s.vars || {})["job_crow_" + k + "_style"] === "fairy"), say: "hattie", text: "\"And a fairy. In my cabbages, or near enough. I'll never hear the end of it from Edda. I love it.\"" },
  { when: (s) => ["a", "b", "c"].filter(k => (s.vars || {})["job_crow_" + k + "_style"] === "guard").length >= 2, say: "hattie", text: "\"Two guards. Very stern. The hens are frightened of them, which is more than the hens ever were of me.\"" },
  { when: (s) => !!(s.vars || {}).job_crow_coat_on, say: "hattie", text: "\"And who put the bandmaster's coat on one? It's all anyone on the road will talk about for a month.\"" },
  SAY("hattie", "\"Twenty coins. And a card; my grandchildren leave them on the kitchen table like crumbs. And you'll have a hat off me.\""),
  ME("\"A hat?\""),
  SAY("hattie", "\"A proper one. Braided from this summer's straw, when the straw's ready, and nobody else on this island will have one like it. You don't argue with a Tuttle about a hat.\""),
  { flag: "hattie_hat_owed" }, { run: (s) => { s.vars.hattie_hat_day = s.day; } },
  NOTE("hattie", "Owes you a hat: a straw one she braids herself, \"when the straw's ready\". Nobody else on the island will have one like it."),
  AFF1("hattie", "dressed her scarecrows"),
  { time: 15 },
  ...J.PAY("scarecrows")
] });
// Hut als Belohnung: Flag hattie_hat_owed; abholen bei Hattie (96-food.js, Thema hattie_hat), Kleidungsstück hattie_hat.

// ═══════════════ Herbstzug auf Sandpiper Spit (Maud Pengelly; Tag 1 = 1. September, darum rastende Zugvögel statt Nester) ═══════════════
J.spitSay = J.spitSay || "\"Something new has stopped here on its way south. Small, quick, and not in any book I own. I've seen it twice, at the very end of the day, out by the wreck. Nobody's written it down. Not even that loud girl from the Academy with the tally book.\"";
J.spitNote = J.spitNote || "Told you where to look for a new bird on Sandpiper Spit: out by the wreck, at the very end of the day. Nobody has logged it, not even Hedda.";
const POSTS = [
  { tx: 10, ty: 29, label: "Rope post: the one with the gull on it", text: "The gull on the first post gives you a look of pure contempt and does not move. You loop the rope round the post beneath its feet." },
  { tx: 16, ty: 15, label: "Rope post: under the cairn", text: "Up under the cairn the wind is stronger. You let the rope out a hand's width at a time, along the line of old stakes, never once stepping inside it." },
  { tx: 22, ty: 32, label: "Rope post: by the wreck", text: "Down by the wreck the sand is printed all over with little three-toed feet. You go round the long way, the way the warden showed you." },
  { tx: 12, ty: 38, label: "Rope post: by the tide pools", text: "The last post stands with its feet in the tide pools. The water is coming in. You pull the rope tight and tie it off just as the first wave runs round the post." },
];
J.add({ id: "nesting", color: "green", title: "AUTUMN PASSAGE · SANDPIPER SPIT", by: "maud", pay: 20,
  place: "Sandpiper Spit", hours: "daylight, 7 AM–6 PM",
  slip: "AUTUMN PASSAGE ON THE SPIT · ROPE TO BE RESTRUNG ROUND THE RESTING GROUND · FOUR POSTS · SLOW HANDS ONLY · NO DOGS, NO RUNNERS, NO KITES · 20 SC · M. PENGELLY, WARDEN. A feather is taped to the corner.",
  cards: ["Bird", "Cute Bird", "Crying Seagulls", "Scavenging Crane", "Monster Nest", "Robird", "Golden Wings", "Spider Silk Bridge"],
  site: [
    { stage: 0, map: "spit", tx: 55, ty: 31, lid: "w_spit_wreck", label: "Find the warden by the net rack", when: IN("07:00", "18:00"), scene: "job_spit_brief" },
    ...POSTS.map((p, k) => ({ stage: 1, key: "post" + k, map: "spit", tx: p.tx, ty: p.ty, label: p.label, when: AND((s) => V(s, "job_rope_i") <= k, IN("07:00", "19:00")), scene: "job_spit_post" + k })),
    { stage: 2, map: "spit", tx: 55, ty: 31, lid: "w_spit_wreck", label: "Report back to the warden", when: IN("07:00", "19:00"), scene: "job_spit_done" }],
  status: (s) => { const st = J.stage(s, "nesting");
    if (st === 0) return "Find the warden on Sandpiper Spit, by the net rack.";
    if (st === 2) return "The rope is up. Report back to the warden.";
    return "Restring the rope: the gull's post, then up to the cairn, down to the wreck, and the tide pools last. Slowly. Posts done: " + V(s, "job_rope_i") + " of 4."; } });
scene("job_spit_brief", { steps: [
  N("By the net rack [[maud|a weathered woman in a waxed hat]] is coiling a rope hung all along its length with old card sleeves, cut open and tied on like little flags. They flash in the sun."),
  { when: NF("met_maud"), say: "maud", text: "\"Pengelly. Maud. Warden, for my sins, and the birds' sins, which are fewer.\"" },
  MET("maud", "Maud Pengelly"),
  SAY("maud", "\"The sleeves? Shop on Main Street gives me the split ones. The shine keeps dogs off and people curious from a distance, and the birds don't mind it at all. Best fence on the island, and it cost me a thank-you.\""),
  N("In her hatband, tucked in like a feather, is a Common card: Bird. Just Bird. It has seen a lot of weather."),
  SAY("maud", "\"Four posts round the resting ground. Start at the one the gull sits on; he's sat there since April and he'll not move for you. Then up to the cairn. Then down to the wreck. The tide pools last, because that's where the water comes in, and you want the rope tight when it does.\""),
  SAY("maud", "\"And slowly. They're in from the north, with half the world still to go. If a bird gets up, it's because you hurried, and that's ten miles it won't have in the wing when it wants them.\""),
  { set: { job_rope_i: 0, job_rope_err: 0 } }, J.STAGE("nesting", 1),
  NOTE("maud", "Warden of Sandpiper Spit. Wants the rope round the resting birds restrung: the gull's post, the cairn, the wreck, the tide pools last. Slowly."),
  { time: 20 }
] });
POSTS.forEach((p, k) => scene("job_spit_post" + k, { steps: [
  { when: (s) => V(s, "job_rope_i") !== k, jump: "wrong" },
  N(p.text),
  { choice: [
    { text: "Pay the rope out slowly, eyes on the sand.", steps: [N("Nothing stirs. Out of the corner of your eye you see a little bird asleep with her bill under her wing, so well hidden you'd have stepped on her if you'd run."), { time: 20 }] },
    { text: "Get it done quickly.", steps: [N("You hurry. Something small and brown bursts up from the sand almost under your boot, crying, and from far off comes a short, sharp whistle."), { add: { job_rope_err: 1 } }, { time: 8 }] }
  ] },
  { add: { job_rope_i: 1 } },
  ...(k === POSTS.length - 1 ? [J.STAGE("nesting", 2), N("The rope closes the circle. All round the resting ground the little sleeve flags turn and flash in the wind.")] : []),
  { jump: "end" },
  { label: "wrong" },
  N("You get as far as lifting the rope toward the post when a whistle comes across the sand, short and sharp. The warden is shaking her head. Wrong post: from here the rope would cut straight across the sleepers."),
  { add: { job_rope_err: 1 } }, { time: 5 },
  { label: "end" }
] }));
scene("job_spit_done", { steps: [
  N("Maud walks the whole rope before she says anything, slowly, the way she told you to."),
  { when: (s) => V(s, "job_rope_err") === 0, say: "maud", text: "\"Not one bird up. Not one.\" She looks at you properly for the first time. \"You've done this before.\"" },
  { when: (s) => V(s, "job_rope_err") === 0, ...AFF1("maud", "didn't flush a single bird") },
  { when: (s) => V(s, "job_rope_err") > 0 && V(s, "job_rope_err") <= 2, say: "maud", text: "\"A bird or two up. They came back down. They usually do, if you go away.\"" },
  { when: (s) => V(s, "job_rope_err") > 2, say: "maud", text: "\"Well. The rope's up, and the birds have had their exercise.\" Dry as sand. \"Next year we'll start with walking.\"" },
  SAY("maud", "\"Twenty. And a card; the shop puts one in with the sleeves, as if I'd ever play. And something better.\""),
  N("She lowers her voice, though there's nobody on the Spit but you, her and several hundred birds."),
  { say: "maud", alias: ALIAS("maud"), text: (s) => typeof J.spitSay === "function" ? J.spitSay(s) : J.spitSay },
  SAY("maud", "\"Go and see it yourself before you tell anybody. Then tell her. She'll pretend she knew.\""),
  { flag: "spit_bird_told" },
  { run: (s) => { s.notes = s.notes || {}; const a = (s.notes.maud = s.notes.maud || []), t = J.spitNote; if (a.indexOf(t) < 0) a.push(t); } },
  { time: 20 },
  ...J.PAY("nesting")
] });

// ═══════════════ Pakete der Post (Clementine) ═══════════════
// Empfänger: Stadtfiguren mit Wohnsitz in den Vierteln (STORY.homes; sonst diese Liste aus PLAN.md). Tür: world.json maps[raum].out.
const TOWN_RE = new RegExp("^(" + ["old_lanes", "market", "fishers_row", "church_hill", "terraces", "shipyard", "harbour"].join("|") + ")__\\d+$");
const HOMES0 = { ines: "old_lanes__2", aurele: "terraces__3", tinka: "old_lanes__50", hesper: "market__4", sal: "market__27", bram: "old_lanes__33",
  yusuf: "market__29", dot: "old_lanes__12", augustin: "market__14", ezekiel: "church_hill__5", ola: "terraces__24", tomasz: "shipyard__13",
  hob: "fishers_row__10", imogen: "shipyard__15", gus: "shipyard__16", greta: "shipyard__2", marisol: "fishers_row__7", dex: "old_lanes__25" };
const NOPARCEL = new Set(["clementine", "rowan", "enzo", "proprietor"]);
const homesNow = () => { const out = Object.assign({}, HOMES0);
  try { if (STORY.homes && STORY.homes.all) for (const h of STORY.homes.all()) if (h && h.id && h.room && TOWN_RE.test(h.room)) out[h.id] = h.room; } catch (e) {}
  for (const k of Object.keys(out)) if (NOPARCEL.has(k) || !TOWN_RE.test(out[k])) delete out[k];
  return out; };
const doorOf = (room) => { try { const m = typeof CMAP !== "undefined" && CMAP && CMAP.D && CMAP.D.maps[room]; return m && m.out ? { map: m.out[0], tx: m.out[1], ty: m.out[2] + 1 } : null; } catch (e) { return null; } };
const fullName = (id) => { const p = (typeof DATA !== "undefined" && DATA.people && DATA.people[id]) || null; return (p && p.name) || ((W.cast || {})[id] || {}).name || id; };
const parcelTo = (s) => String((s.vars || {}).job_parcel_to || "").split(",").filter(Boolean);
const CONTENTS = ["a flat box that rattles like a deck in sleeves", "a padded envelope stamped CARDS · DO NOT BEND, which has been bent",
  "a heavy box from a mainland card shop, taped like a safe", "a cardboard tube with a playmat in it, by the feel",
  "a soft parcel that is very definitely a sweater, with a card-shaped lump inside the sweater"];
const parcelLabel = (id) => "a parcel for " + fullName(id) + ", " + CONTENTS[hash(id) % CONTENTS.length];
J.add({ id: "parcels", color: "green", title: "PARCELS FOR THE LANES", by: "clementine", pay: 18, shift: true, rush: true,
  place: "The Post Office in the Old Lanes, then doors all over town", hours: "Mon–Fri 9 AM–4 PM, Sat 9 AM–noon",
  slip: "PARCELS FOR THE LANES · THREE A WEEK · DOORS, NOT DOORSTEPS, UNLESS NOBODY'S IN · 18 SC · C. ARBUCKLE, POST OFFICE. The handwriting is tiny and perfectly level, as if written with a ruler.",
  cards: ["Birthday Present", "Cool Presents", "Letter of Misinformations", "Wanted Poster", "Treasure Chest"],
  site: [
    { stage: 0, map: "old_lanes", tx: 53, ty: 30, label: "Collect the parcels at the post office", when: OR(AND(ON(0, 1, 2, 3, 4), IN("09:00", "16:00")), AND(ON(5), IN("09:00", "12:00"))), scene: "job_parcels_pick" },
    { stage: 2, map: "old_lanes", tx: 53, ty: 30, label: "Report back at the post office", when: OR(AND(ON(0, 1, 2, 3, 4), IN("09:00", "16:00")), AND(ON(5), IN("09:00", "12:00"))), scene: "job_parcels_done" }],
  sites: (s) => { if (J.stage(s, "parcels") !== 1 || !IN("07:00", "21:00")(s)) return []; const H = homesNow(), done = V(s, "job_parcel_done");
    return parcelTo(s).map((id, i) => { if (done & (1 << i)) return null; const d = H[id] && doorOf(H[id]); return d ? Object.assign(d, { key: "door" + i, label: "Deliver the parcel for " + fullName(id), scene: "job_parcel_" + i }) : null; }).filter(Boolean); },
  status: (s) => { const st = J.stage(s, "parcels");
    if (st === 0) return "Collect three parcels at the post office in the Old Lanes.";
    if (st === 2) return "All delivered. Report back at the post office.";
    const done = V(s, "job_parcel_done"); return "Still to deliver: " + parcelTo(s).filter((id, i) => !(done & (1 << i))).map(fullName).join(", ") + "."; } });
scene("job_parcels_pick", { steps: [
  N("Behind the counter of the post office [[clementine|the tiny postmistress]] is weighing a letter as if it might be lying to her."),
  { run: (s) => { const ids = Object.keys(homesNow()).filter(id => !!doorOf(homesNow()[id])).sort((a, b) => hash(a + ":" + s.day) - hash(b + ":" + s.day));
    s.vars.job_parcel_to = ids.slice(0, 3).join(","); s.vars.job_parcel_done = 0; } },
  SAY("clementine", "\"Three. Names on the labels, doors on the names. If nobody's in, under the mat. Not on top of it. Under.\""),
  { text: (s) => { const to = parcelTo(s); return to.length ? "She stacks them in your arms: " + to.map(parcelLabel).join("; and ") + "." : "She looks at her shelf, then at you. Nothing to go out today after all."; } },
  { when: (s) => parcelTo(s).length > 0, item: "Post Parcels", n: 3 },
  { when: (s) => parcelTo(s).length > 0, run: (s) => { const n = parcelTo(s).length; if (n < 3) s.items["Post Parcels"] = n; J.setStage(s, "parcels", 1); } },
  { when: (s) => parcelTo(s).length === 0, run: (s) => J.drop(s, "parcels") },
  { time: 10 }
] });
[0, 1, 2].forEach((i) => scene("job_parcel_" + i, { steps: [
  { text: (s) => { const id = parcelTo(s)[i]; return id ? "The door of " + fullName(id) + "'s house. You check the label twice: " + parcelLabel(id) + "." : "The door. You check the label twice."; } },
  { text: (s) => { const id = parcelTo(s)[i] || "", h = hash(id + ":" + s.day) % 3;
    return h === 0 ? "Somebody calls \"It's open!\" from deep inside, and then, when you don't come in, \"Leave it on the chair!\" You leave it on the chair."
      : h === 1 ? "You knock. Nobody answers. Under the mat, then; not on top of it. Under." : "The door opens before you've finished knocking, and the parcel is taken off you with both hands and a grin, the way people take parcels that rattle like cards."; } },
  { item: "Post Parcels", n: -1 },
  { run: (s) => { s.vars.job_parcel_done = V(s, "job_parcel_done") | (1 << i); const n = parcelTo(s).length; if (n && parcelTo(s).every((x, k) => s.vars.job_parcel_done & (1 << k))) J.setStage(s, "parcels", 2); } },
  { time: 6 }
] }));
scene("job_parcels_done", { steps: [
  ...J.PAYLINE("parcels", "clementine", "\"All three? Under the mat where nobody answered?\" She looks at you over the scale. \"Good. Eighteen, and this; it came loose from a booster crate and nobody can say whose it was.\"", "\"All three? Under the mat where nobody answered?\" She looks at you over the scale. \"Good. Eighteen. Same time next week, dear.\""),
  { run: (s) => { if (s.items) delete s.items["Post Parcels"]; } },
  { time: 5 },
  ...J.PAY("parcels")
] });

// ═══════════════ Friday Night Draft: Helfer (Juno) ═══════════════
J.add({ id: "draft_floor", color: "green", title: "FRIDAY NIGHT DRAFT · FLOOR HELPER", by: "juno", pay: 25, shift: true,
  place: "The Sleeve & Binder, Main Street", hours: "Fridays, 6–9:30 PM",
  slip: "FRIDAY NIGHT DRAFT · FLOOR HELPER · PACKS OUT, PAIRINGS UP, DECK CHECKS, BROOM · YOU DO NOT PLAY · YOU DO NOT RULE · YOU FETCH ME · 25 SC · J. CASTELLANOS, JUDGE.",
  cards: ["Field Standard", "Guard Duty", "Wanted Poster", "Glimpse of the Future", "Trial of Knowledge", "Detection"],
  site: [{ map: "town_north__2", tx: 6, ty: 5, lid: "card_shop", label: "Report to the judge (draft floor)", when: AND(ON(4), IN("18:00", "21:30")) }],
  scene: "job_draft_floor", status: () => "Friday, 6 PM, at the Sleeve & Binder." });
scene("job_draft_floor", { steps: [
  N("At the back of the Sleeve & Binder [[juno|a woman in a judge's vest]] is laying out boosters in rows so straight they look ironed. A stopwatch hangs round her neck."),
  ...J.PAYLINE("draft_floor", "juno", "\"Rules. You hand out packs. You post the pairings. You do not play, you do not rule, and you do not have opinions about anybody's picks. If something happens, you fetch me. That's the job.\"",
    "\"You know the rules. They haven't changed. Packs are on the left.\""),   // Einweisung nur bei der ersten Schicht
  ...J.VARS("draft_floor", [
    [N("Thirty players, three packs each, the sound of foil tearing like rain. You post pairings, sweep wrappers, and refill the water jug twice."),
     N("In round two a player at table four waves you over, furious: his opponent has a card on the table that, he swears, wasn't in any pack at their pod."),
     { choice: [
       { text: "Fetch the judge.", steps: [N("You fetch the judge. Juno looks at the card, at the pick sheets, at both players, and settles it in ninety seconds without raising her voice."), SAY("juno", "\"You fetched me. That's the job, done right.\" She starts the stopwatch for no reason. \"Most helpers try to be clever.\""), AFF1("juno", "fetched her")] },
       { text: "\"I'm sure it was in the pack. Play on.\"", steps: [ME("\"I'm sure it was in the pack. Play on.\""), N("Juno is behind you before you finish the sentence."), SAY("juno", "\"You don't rule.\" Flat as a table. \"Broom. Now.\"")] }
     ] }],
    [N("A quiet night: two pods, no drama, and a final that goes long enough for Juno to start the stopwatch and stand beside the table without a word until the turn is played."),
     N("Afterward she shows you how to sort the returned pack wrappers by set, for the shop's records, and how to read a pick sheet upside down from across a table."),
     SAY("juno", "\"Judging is ninety percent standing still in the right place. The other ten is being right. You're getting the ninety.\"")]
  ], [
    [N("Packs out, pairings up, wrappers swept. Somebody asks you if his deck is legal, and you have your mouth open before you remember."),
     SAY("juno", "\"I saw that.\" From across the room, without looking up. \"I also saw you close it again. Good.\"")],
    [N("The last match goes to time. The judge stands beside the table like a lamppost, and after a minute you notice that you're standing exactly the same way."),
     SAY("juno", "\"Weight on both feet. You'll last longer.\"")],
    [N("Nobody calls for a judge all evening. She checks the pairings, the wrappers and the stopwatch, and then she checks them again."),
     SAY("juno", "\"A whole Friday without a ruling.\" She clicks the stopwatch off. \"I don't trust it.\"")]
  ]),
  { time: 180 },
  ...J.PAYLINE("draft_floor", "juno", "\"Twenty-five from the shop. And one from the prize support, because there's always one left over and the shop pretends not to notice.\"", "\"Twenty-five from the shop. Prize support goes to players, not helpers. Once was a gift; twice would be a habit.\""),
  ...J.PAY("draft_floor")
] });

// ═══════════════ Nachlass sortieren im Pfandhaus (der Proprietor) ═══════════════
J.add({ id: "pawn_sort", color: "green", title: "CARDS TO SORT · SECOND DRAW", by: "proprietor", pay: 20, shift: true,
  place: "Second Draw Pawn & Loan, Main Street", hours: "Tue–Sat, 10 AM–4 PM",
  slip: "WANTED · A DISCREET PAIR OF HANDS TO SORT ESTATE CARDS BY SET AND CONDITION · 20 SC · INQUIRE WITHIN. Typed, on a card that has been cut from something better.",
  cards: ["Treasure Chest", "Play Money", "Mimic", "Golden Vermin", "Black Marketeer", "Market Crash"],
  site: [{ map: "town_north__3", tx: 8, ty: 6, lid: "pawn_shop", label: "Inquire within (sorting estate cards)", when: AND(ON(1, 2, 3, 4, 5), IN("10:00", "16:00")) }],
  scene: "job_pawn_sort", status: () => "Second Draw Pawn & Loan, Tuesday to Saturday, 10 AM–4 PM." });
scene("job_pawn_sort", { steps: [
  N("[[proprietor|The man with the jeweler's loupe]] sets three shoeboxes on the counter, then a lamp, then a pair of cotton gloves."),
  ...J.PAYLINE("pawn_sort", "proprietor", "\"An estate. Sort them by set, then by condition. Mint, played, loved. 'Loved' is a polite word for ruined.\"",
    "\"Another estate. By set, then by condition. You remember what 'loved' means.\""),   // Einweisung nur bei der ersten Schicht
  ...J.VARS("pawn_sort", [
    [N("The cards smell of somebody's attic. Halfway down the second box there is a folded page among the cards: a letter, a first name on the outside, that was plainly never sent."),
     { choice: [
       { text: "Lay it on the counter, still folded.", steps: [N("You lay it on the counter. He looks at the name on the outside for a long time, without the loupe."), SAY("proprietor", "\"Not for sale.\" He puts it in his waistcoat. \"You could have read it. I would have known, but you could have.\""), AFF1("proprietor", "handed him the letter unread")] },
       { text: "Unfold it and read the first line.", steps: [N("You unfold it. *I should have let you win that one.* He doesn't look up."), SAY("proprietor", "\"Forty Smug Coins a line.\" Quietly, to the pocket watch on the counter. You fold it again. He makes a note in the ledger in a column you can't read.")] }
     ] }],
    [N("The third box isn't an estate. It's a child's collection: a deck box with a name scratched off the lid, and a few dozen Commons sorted by a system nobody else could follow."),
     N("He takes the box from you before you've finished, closes it, and puts it under the counter."),
     { choice: [
       { text: "\"Isn't that one for sale?\"", steps: [ME("\"Isn't that one for sale?\""), SAY("proprietor", "\"Nine hundred Smug Coins.\" Which is to say, no. For once he doesn't look at the price he's just quoted, and you don't ask again."), AFF1("proprietor", "let it go")] },
       { text: "Say nothing, and start on the next box.", steps: [N("You start on the next box. After a while, without looking up, he pushes a cup of tea across the counter toward you.")] }
     ] }]
  ], [
    [N("Three shoeboxes, and all of it loved. You sort for hours to the ticking of other people's watches."),
     SAY("proprietor", "\"Eleven Smug Coins, the lot.\" He puts the last lid back on far more carefully than the price deserves.")],
    [N("Mint, played, played, loved, mint. Once you hesitate, and a gloved finger comes across the counter and moves the card one pile to the left."),
     SAY("proprietor", "\"Three Smug Coins.\" That, it appears, is the difference between played and loved.")],
    [N("Whoever owned these kept them in envelopes, one for every set, all labeled in the same green ink. There's hardly anything left to sort, and neither of you hurries."),
     SAY("proprietor", "\"Nothing to correct.\" It's the first thing he has said in an hour, and there is no number in it.")]
  ]),
  { time: 180 },
  ...J.PAYLINE("pawn_sort", "proprietor", "\"Twenty Smug Coins.\" He counts them out in two neat stacks. \"And a card from the 'loved' pile. It has been loved. It can be loved some more.\"", "\"Twenty Smug Coins.\" He counts them out in two neat stacks. \"The 'loved' pile stays with me this time. It is in no hurry.\""),
  ...J.PAY("pawn_sort")
] });

// ═══════════════ ROT: Brandens verlorene Deckbox ═══════════════
const SEARCH = [
  { tx: 14, ty: 35, label: "Search around the boathouse", text: "Behind the boathouse: an oar, two crabs, a sandwich bag." },
  { tx: 28, ty: 30, label: "Search under the bench by the path", text: "Under the bench by the path: a hair tie, a booster wrapper, sand." },
  { tx: 9, ty: 37, label: "Search the boat pulled up on the shore", text: "In the boat on the shore: a coil of rope and a puddle of rainwater." },
];
const deckAt = (s) => hash("deck:" + (J.takenOn(s, "lost_deck") || 0)) % 3;
J.add({ id: "lost_deck", color: "red", title: "LOST: BLUE DECK BOX", by: "branden", pay: 5, from: 9,
  place: "Around the Ferry Dock and the Boathouse; then the Campus Store", hours: "daylight",
  slip: "LOST!!! BLUE DECK BOX, ALL MY CARDS, ONE OF THEM WAS MY GRANDMA'S · LAST SEEN FERRY DOCK OR BOATHOUSE OR THE BENCH · REWARD: ONE CARD (WITHIN REASON) · B. (SPECTRAL) · PLEASE. The PLEASE is underlined so hard the pencil went through.",
  cards: ["Treasure Chest", "Amazing Finding", "Mimic", "Golden Ladybug", "Expedition"],
  site: [
    ...SEARCH.map((p, k) => ({ stage: 0, key: "search" + k, map: "gate", tx: p.tx, ty: p.ty, label: p.label, when: AND((s) => !(V(s, "job_deck_seen") & (1 << k)), IN("07:00", "20:00")), scene: "job_deck_search" + k })),
    { stage: 1, map: "gate", tx: 53, ty: 17, lid: "campus_store", label: "Hand the deck box in at the Campus Store", when: IN("08:00", "20:00"), scene: "job_deck_return" }],
  status: (s) => J.stage(s, "lost_deck") === 0 ? "Search the Ferry Dock, the Boathouse and the bench by the path." : "Hand the blue deck box in at the Campus Store." });
SEARCH.forEach((p, k) => scene("job_deck_search" + k, { steps: [
  { run: (s) => { s.vars.job_deck_seen = V(s, "job_deck_seen") | (1 << k); } },
  { when: (s) => deckAt(s) !== k, text: p.text + " No deck box." },
  { when: (s) => deckAt(s) === k, text: p.text + " And, wedged where nobody would look unless they were looking, a blue deck box with a sticker of a dragon on the lid." },
  { when: (s) => deckAt(s) === k, text: "You open it, just to be sure. Sixty cards, carefully sleeved, and right at the back, in a sleeve of its own, one very old card with a pencil heart drawn on the back." },
  { when: (s) => deckAt(s) === k, item: "Blue Deck Box" },
  { when: (s) => deckAt(s) === k, run: (s) => J.setStage(s, "lost_deck", 1) },
  { time: 10 }
] }));
scene("job_deck_return", { steps: [
  N("At the Campus Store's mail window [[cati|the girl behind the counter]] sees the blue box in your hands and closes her eyes in relief."),
  SAY("cati", "\"Oh, thank goodness. That's Branden's. He's ten. He was in here at eight this morning asking if anybody had handed it in. And at nine. And at ten.\""),
  SAY("cati", "\"You didn't hear the crying part from me.\""),
  { item: "Blue Deck Box", n: -1 },
  N("She puts it in the lost-and-found drawer with a label in capitals, FOUND, and underlines it twice."),
  SAY("cati", "\"He left this here in case. In an envelope that says REWARD, which he spelled right, I checked. And five from the lost-and-found jar; the jar insists.\""),
  NOTE("cati", "Runs the lost-and-found at the Campus Store. You handed in Branden's blue deck box there."),
  { time: 10 },
  ...J.PAY("lost_deck", { from: "branden" })
] });

// ═══════════════ ROT: Enzos nasse Karten ═══════════════
J.add({ id: "enzo_wet", color: "red", title: "WET CARDS · URGENT", by: "enzo", pay: 20, from: 9,
  place: "Enzo's table on the harbor", hours: "Wed & Fri, 7–10:30 PM",
  slip: "URGENT · BOXES OF CARDS GOT WET · CAREFUL HANDS TO PEEL THEM APART BEFORE THEY WARP · TONIGHT · CASH, NO QUESTIONS (PLEASE, NO QUESTIONS) · E.B., THE HARBOR. The slip has a ring on it from a wet glass.",
  cards: ["Poison Pollen", "Sickly Cheese", "Toxic Trap", "Loot the Leftovers", "Dark Gear", "Wheels", "Invisibility Cloak"],
  site: [{ map: "harbour", tx: 52, ty: 23, lid: "harbor", label: "Help the card dealer with the wet cards", when: AND(ON(2, 4), IN("19:00", "22:30")) }],
  scene: "job_enzo_wet", status: () => "The harbor, Wednesday or Friday evening, by the card dealer's table." });
scene("job_enzo_wet", { steps: [
  N("On the harbor, [[enzo|the card dealer in sunglasses]] has turned his folding table into a hospital: three cardboard boxes, swollen with seawater, and a towel spread out like a field dressing."),
  SAY("enzo", "\"Ah, the slip! Wonderful. Gently, gently. They stick together like lovers; you peel them apart like a divorce. Slowly, and nobody keeps the house.\""),
  N("You peel. Some cards come apart clean. Some take their neighbor's ink with them. The good ones go face up on the towel; the lost ones go in a bucket that Enzo doesn't look at."),
  N("Near the bottom of the second box, under the wet, there is a sticker on the cardboard with an address on it that has been very carefully scratched off."),
  { choice: [
    { text: "\"Where did these come from?\"", steps: [ME("\"Where did these come from?\""), SAY("enzo", "\"From a box, my friend. Which came from a boat. Which came from the sea.\" He smiles warmly and tells you nothing at all. \"Next card, please.\""), { flag: "enzo_wet_asked" }] },
    { text: "Keep peeling.", steps: [N("You keep peeling. After a while Enzo starts humming, and once, at a card you hand him, he lowers his sunglasses to look at it properly."), SAY("enzo", "\"You are a professional. I can always tell a professional. They don't ask.\""), { flag: "enzo_wet_quiet" }, AFF1("enzo", "asked no questions")] }
  ] },
  { time: 120 },
  SAY("enzo", "\"Twenty, as the slip says, cash, as the slip says. And one of the survivors. It dried nicely. Most things do, if you leave them alone.\""),
  ...J.PAY("enzo_wet")
] });

// ═══════════════ ROT, nur lesbar: die Zettel der Bibel (VORGEMERKT für den Arc) ═══════════════
J.add({ id: "red_cat", color: "red", title: "LOST: ONE CAT, GRAY", read: true, from: 28, until: 34, place: "", hours: "",
  slip: "LOST: ONE CAT, GRAY, ANSWERS TO MULLIGAN · LAST SEEN COMMONS BEACH · PLEASE CHECK YOUR SHEDS AND YOUR BOATS. Underneath, in three other hands, three sightings, all on the same night, all heading inland." });
J.add({ id: "red_survey", color: "red", title: "FIELD ASSISTANTS WANTED", read: true, from: 62, until: 68, place: "", hours: "",
  slip: "FIELD ASSISTANTS WANTED · NORTH SLOPE SURVEY · 40 SC PER SLOT · DISCRETION REQUIRED · APPLY IN PERSON · PROF. SANTÁNGEL. No tabs. Just the name, and the word DISCRETION in capitals that are a little too careful." });
})(defineWorld, defineScene);
</script>
