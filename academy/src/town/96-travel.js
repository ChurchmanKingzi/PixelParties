<script>/* 96-travel.js */
// REISEN AUF DER INSEL (Runde 7, Spielgestalter 6.12.2026): „Quick Travel … an eine kleine Quest und einen NPC samt Ort binden“;
// „Das Stempelheft … für alle Orte auf der Insel, dafür wird die Default-Schnellreise rausgenommen … nur draußen, nur außerhalb von
// Cutscenes/wichtigen Ereignissen, und nur, wenn der Karren verfügbar ist.“ Die Inselkarte ist nur noch Ansicht (_tail.html openMap,
// map-panel.js rideRow); gereist wird ausschließlich mit Wilf Ketterings Inselkarren über STORY.travel (diese Datei).
//
// 1. INSELPASS (Petra Nyqvist, Stadtschreiberin im Rathaus, market__19, Mo–Fr 9–17, Sa 9–12; wohnt market__30):
//    Thema „Island Pass“ stellt ihn aus (Flag pass_got, S.pass = { st: { ort: tag }, paid: { region: true }, day, cover }).
//    Danach stempelt Rowan selbst an den Stempel-Häuschen (BOOTH unten; davor stehen und Aktion → kurzer Ablauf mit Ton, Meldung mit
//    Stempelbild). Kein Stempeln mehr beim Betreten. Stempelorte: STAMPS unten, je Seite (Region aus 95-places.js); HÖCHSTENS EIN
//    Häuschen je Außenkarte (8.12.2026, vorher 105 an jedem Ort, viel zu dicht), zusammen 56; abgebaute zählen über MERGED weiter.
//    Volle Seite → bei Petra „Show her your Island Pass“: 20 SC + eine Area-Karte der Region (QUEST); volles Heft: BIG-Belohnung
//    (Tarleinn the Traveler / Tarleinn's Floating Island, 150 SC, Flag pass_full). Passansicht: STORY.travel.openPass() (Knopf
//    auf der Inselkarte) und Reiter „Pass“ in den Pockets (window.PPPocketsExtra, trinkets-ui.js).
//    Folgequest „Dienstweg“ (Petra fährt einmal selbst mit Wilf zum Glass Crater und stempelt ihren eigenen Pass; ihr Geheimnis/
//    Wunsch, Bibel petra_secret/petra_want) ist NUR vorgemerkt, nicht gebaut.
// 2. INSELKARREN (Wilf Kettering, Fuhrmann, Bauernhaus harbor_road__0 am Gate Hill, Pony „Parsnip“):
//    Quest „The Lost Wheel“: der Karren steht mit drei Rädern an der Stelle abandoned_cart (harbor_road 50,31). Flags lw_heard
//    (davon gehört), lw_start (Auftrag), lw_wheel (Rad von Dunstan Keel, Werft), lw_grease (Achsfett von Hob), cart_ok (repariert).
//    Gegenstände: „Wilf's Wheels Card“ (Pfand für Dunstan), „Elm Cart Wheel“, „Tin of Axle Grease“, „Hob's Sealed Move“ (Hobs Zug
//    in der Fernpartie mit Wilf). Hob/Dunstan: Themen werden in ihre Gesprächsszenen talk_hob_day2 / talk_dunstan_day2 eingehängt
//    (injectTopic; Dunstan baut Agent „Werft“ – fehlt seine Szene, gibt es eine Stelle in seiner Werkstatt shipyard__5).
//    Fahrten (STORY.travel.ride): von jedem Ort DRAUSSEN zu jedem gestempelten Häuschen-Ort (einer je Karte) mit mindestens zwei Kartenwechseln Abstand,
//    max(5, 2,5 × Kartenwechsel) Minuten (zu Fuß ≈ 3,5 je Wechsel plus der Weg). Kostenlos: Wilf zahlt die Reparatur mit
//    freier Fahrt zurück; Smug Coins sind knapp (Spielgestalter: mehr Einnahmen, nicht mehr Ausgaben) – Grenze sind Fahrplan,
//    Wetter und Sperren. Karren 07–21 Uhr, nicht bei Gewitter, nicht während der Lieferfahrten (1–2 am Tag, runsOf).
//    Sperren zentral: STORY.travel.blocked(s) → Grund oder null. Erweiterbar: STORY.travel.FLAGS[flag] = "Grund" (gesperrt,
//    solange das Flag gesetzt ist) und STORY.travel.block(key, (s) => Grund|null) (z. B. Schnitzeljagd, Platzierungen, Pflichttour).
// Fahrt-Animation: Pixel-Leinwand über der Bühne (Zelle = Figurenpixel pxScale, 30 Bilder/s, ganzzahlig), Hufe/Räder/Ankunft mit Ton.
(function (world, scene) {
const T = STORY.town8, PL = STORY.places, RW = STORY.reward;
const { F, NF, ME, O, UP, DOWN, TOPIC, TALK, GIFT, CARDS, DUEL, SMALL, HAS, GET, TAKE, AFFD, H, AND, OR, NOT, WDAYS, MON, TUE, WED, THU, FRI, SAT, SUN, PUT } = T;
const say = (id) => (text, o) => Object.assign({ say: id, text }, o || {});
const N = (text, o) => Object.assign({ text }, o || {});
const AFF_ = (id, n) => (s) => AFFD(s, id) >= n;
const MOFR = WDAYS(MON, TUE, WED, THU, FRI);
const dowOf = (day) => ((day - 1) % 7 + 7) % 7;

// ═══════════ Figuren: Cast, Personen-Fenster, Sprites, Decks ═══════════
const cast = { petra: { name: "Petra", portrait: "petra", sprite: "petra", color: "#7e41ba" }, wilf: { name: "Wilf", portrait: "wilf", sprite: "wilf", color: "#a89370" } };
// Dunstan Keel baut Agent „Werft“; bis seine Datei geladen ist, nur ein Platzhalter im Cast (wird von dort überschrieben)
if (!(STORY.world.cast || {}).dunstan) cast.dunstan = { name: "Dunstan", portrait: "dunstan", sprite: "dunstan", color: "#405f8c" };
world({ cast });
if (typeof DATA !== "undefined") {
  DATA.px = DATA.px || []; for (const id of ["petra", "wilf"]) if (DATA.px.indexOf(id) < 0) DATA.px.push(id);
  DATA.people = DATA.people || {};
  if (!DATA.people.petra) DATA.people.petra = { name: "Petra Nyqvist", first: "Petra", romance: false, deck: { name: "Zoning Board", heroes: ["Madame Guillotine, the Great Equalizer", "Feral, the Fortress Breaker", "Nomu, Wanderer of Worlds"], key: [] }, bonds: [] };
  if (!DATA.people.wilf) DATA.people.wilf = { name: "Wilf Kettering", first: "Wilf", romance: false, deck: { name: "Long Haul", heroes: ["Tarleinn the Traveler", "Legendary Explorer Dajan", "Codumbus, the Clueless Voyager"], key: [] }, bonds: [] };
  DATA.alias = DATA.alias || {};
  if (!DATA.alias.petra) DATA.alias.petra = "Clerk with a braid crown";
  if (!DATA.alias.wilf) DATA.alias.wilf = "Old carter in a straw hat";
}
const CG = STORY.cardGift || {}, DP = STORY.duelPrize || {};
const DECKS = {
  petra: { h: ["Madame Guillotine, the Great Equalizer", "Feral, the Fortress Breaker", "Nomu, Wanderer of Worlds"], a: ["Magic Arts", "Destruction Magic", "Training", "Leadership", "Wisdom"],
    m: ["The Great Clock Tower \"Big Gwen\"", "Spatial Crevice", "The Golden Gate", "Tree of Golden Apples", "Deepsea Castle", "Castle of the Light Brigade", "Skulltop Castle", "Bottomless Sand Hole", "Doom Clock", "Rioting Village", "Tearing Mountain", "Treasure Chest", "Golden Ankh", "Letter of Misinformations", "Wanted Poster", "Fireball", "Tea", "Juice"],
    p: ["Elixir of Quickness", "Magnetic Potion"], k: ["The Great Clock Tower \"Big Gwen\"", "Spatial Crevice", "Feral, the Fortress Breaker", "Doom Clock"] },
  wilf: { h: ["Tarleinn the Traveler", "Legendary Explorer Dajan", "Codumbus, the Clueless Voyager"], a: ["Support Magic", "Summoning Magic", "Fighting", "Navigation", "Adventurousness"],
    m: ["Wheels", "Warhorse", "Swellpnir, Mount of Coolness", "Treasure Chest", "Hammer Horse", "Mountain Boars", "Cavalry", "Traveler from the Future", "Expedition", "Tarleinn's Floating Island", "Cottage at the Forest's Edge", "Heal", "Attack", "Quick Attack", "Golden Ankh", "Juice"],
    p: ["Elixir of Quickness", "Healing Potion"], k: ["Wheels", "Hammer Horse", "Cavalry", "Tarleinn the Traveler"] },
};
if (CG.addDeck) for (const [id, d] of Object.entries(DECKS)) CG.addDeck(id, d);
if (DP.skill) Object.assign(DP.skill, { petra: 5, wilf: 4 });
if (DP.backType) Object.assign(DP.backType, { petra: "proud", wilf: "friendly" });
if (DP.scene) for (const id of ["petra", "wilf"]) DP.scene(id);                 // Tischpreis-Szenen dprize_<id> (49-card-gifts.js legt sie nur für den Cast von damals an)
if (STORY.homes) { STORY.homes.add("petra", "market__30", "Petra's house on the Market Square"); STORY.homes.add("wilf", "harbor_road__0", "Wilf's farmhouse below Gate Hill"); }

// ═══════════ Stempelorte (je Seite des Passes) ═══════════
// HÖCHSTENS EIN Häuschen je Außenkarte (Spielgestalter 8.12.2026: „viel zu dicht gestreut“ – zwei Häuschen auf einem Bildschirm;
// die Häuschen sind Schnellreisepunkte, sie sollen über die ganze Insel verstreut sein, nicht gehäuft). Vorher 105 Stempel auf 56
// Karten (campus_core allein neun), jetzt 56: je Karte der zentralste bzw. wichtigste Ort. Neue Außenkarte → ihren Ort hier und in
// BOOTH eintragen; eine Karte, die schon ein Häuschen hat, bekommt KEIN zweites.
const STAMPS = {
  academy: "spectral_lobby great_arena quad " + "theatre" + " pool commons_beach main_gate w_bandstand w_cliff_lookout w_headland_light w_breakwater_end",
  town: "main_street harbor w_toll_bridge w_well_court w_church w_terrace_view w_market w_slip w_net_green",
  coast: "beach_cove lighthouse w_cove_boatshed w_spit_wreck w_gate_hill w_bay_chapel w_bird_hide w_windmill w_point_wreck",
  heights: "umbra_house jungle_trail w_shepherd_shelter w_pine_chapel w_ranger_lodge",
  falls: "waterfall orchard w_stone_bridge w_beekeeper w_planter_house",
  ridge: "radio_tower ruins_field sea_cave w_stacks_view w_pines_lodge w_signal_tower w_survey_camp",
  caldera: "volcano_rim old_print_works w_refuge w_works_gatehouse w_flow_edge w_quarry_pit",
  north: "north_shore crater w_sulfur_pools w_stair_rest",
};
// Abgebaute Häuschen (8.12.2026) → das verbliebene Häuschen derselben Karte. Alte Spielstände: ein Stempel eines abgebauten Häuschens
// zählt für das verbliebene (isStamped/stampDay lesen beide; S.pass.st selbst bleibt unverändert). So bleibt jede Karte, auf der
// Rowan schon gestempelt hat, Ziel des Karrens, und keine Seite verliert Stempel.
const MERGED = {
  spectral_lobby: "cliff_path spectral_terrace", great_arena: "trial_dome duel_terraces",
  quad: "library lecture_hall classroom clock_tower faculty_wing chancellor_office council_room cafeteria",
  theatre: "design_lab broadcast_studio chuck_workshop greenhouse student_lounge", pool: "infirmary spa gym",
  commons_beach: "commons_kitchen bonfire_pit commons_shore", main_gate: "rare_lobby campus_store job_board boathouse ferry_dock",
  main_street: "cafe boutique card_shop pawn_shop", harbor: "fish_market bar arcade inn night_market",
  w_church: "w_graveyard", w_market: "w_townhall", w_slip: "w_customs", w_net_green: "w_smokehouse", beach_cove: "tide_pools",
  umbra_house: "old_observatory", jungle_trail: "rope_bridge", waterfall: "hot_springs", orchard: "campsite", ruins_field: "ruin_gate",
  volcano_rim: "lava_tubes summit_shrine",
};
const ALIAS = {}; for (const [k, list] of Object.entries(MERGED)) ALIAS[k] = list.split(" ");
const REG = {}, BYREG = {}, ALL = [];
for (const [r, list] of Object.entries(STAMPS)) { BYREG[r] = []; for (const id of list.split(" ")) if (STORY.world.locations[id] && !REG[id]) { REG[id] = r; BYREG[r].push(id); ALL.push(id); } }
const RIDS = Object.keys(STAMPS);
const regName = (r) => { const x = PL && PL.region ? PL.region(r) : null; return x ? x.name : r; };
const regShort = (r) => { const x = PL && PL.region ? PL.region(r) : null; return x ? x.short : r; };
const placeName = (id) => ((STORY.world.locations[id] || {}).name) || id;
const passOf = (s) => (s && s.pass && s.pass.st ? s.pass : null);
const initPass = (s) => { if (!s.pass || !s.pass.st) s.pass = { st: {}, paid: {}, day: s.day }; s.pass.paid = s.pass.paid || {}; return s.pass; };
// Tag des Stempels (auch über ein abgebautes Häuschen derselben Karte, MERGED) oder null
const stampDay = (s, id) => { const p = passOf(s); if (!p) return null; if (p.st[id] != null) return p.st[id];
  let d = null; for (const o of ALIAS[id] || []) if (p.st[o] != null && (d == null || p.st[o] < d)) d = p.st[o]; return d; };
const isStamped = (s, id) => stampDay(s, id) != null;
const countIn = (s, r) => BYREG[r].filter(id => isStamped(s, id)).length;
const countAll = (s) => ALL.filter(id => isStamped(s, id)).length;
const pageDone = (s, r) => BYREG[r].length > 0 && countIn(s, r) >= BYREG[r].length;
const paid = (s, r) => !!(passOf(s) && passOf(s).paid[r]);
const due = (r) => (s) => !!passOf(s) && pageDone(s, r) && !paid(s, r);
const allPaid = (s) => RIDS.every(r => paid(s, r));
const fullDue = (s) => !!passOf(s) && allPaid(s) && !F("pass_full")(s);
// Seite, der am wenigsten fehlt (für Petras Auskunft)
const closest = (s) => { let best = null; for (const r of RIDS) { if (pageDone(s, r)) continue; const miss = BYREG[r].length - countIn(s, r); if (!best || miss < best[1]) best = [r, miss]; } return best; };

// ═══════════ Fahrplan des Karrens ═══════════
const hsh = (n) => { let h = Math.imul((n + 0x9e37) >>> 0, 2654435761) >>> 0; h ^= h >>> 15; h = Math.imul(h, 2246822519) >>> 0; h ^= h >>> 13; return h >>> 0; };
// Lieferfahrten: vormittags (Start 9:00–10:20, 60–90 min), außer sonntags auch nachmittags (Start 14:00–15:30)
const runsOf = (day) => { const h = hsh(day * 7 + 3), out = []; const a = 540 + (h % 9) * 10; out.push([a, a + 60 + ((h >>> 5) % 4) * 10]);
  if (dowOf(day) !== 6) { const b = 840 + ((h >>> 9) % 10) * 10; out.push([b, b + 60 + ((h >>> 14) % 4) * 10]); } return out; };
const onRun = (s) => runsOf(s.day).find(([a, b]) => s.minutes >= a && s.minutes < b) || null;
const storm = (s) => { try { return !!(STORY.weather && STORY.weather.is && STORY.weather.is(s, "storm")); } catch (e) { return false; } };
const HOURS = [420, 1260];
const cartFree = (s) => s.minutes >= HOURS[0] && s.minutes < HOURS[1] && !onRun(s) && !storm(s);
const hm = (m) => { m = ((m % 1440) + 1440) % 1440; const h = Math.floor(m / 60), mi = m % 60; return (h < 10 ? "0" : "") + h + ":" + (mi < 10 ? "0" : "") + mi; };

// ═══════════ Wo Petra und Wilf sind ═══════════
PUT("petra", "w_townhall", ["market__19", 3, 11], OR(AND(MOFR, H("09:00", "17:00")), AND(WDAYS(SAT), H("09:00", "12:00"))));   // an der Schreibmaschine
// Wilf: vor der Reparatur am liegengebliebenen Karren (8–19 Uhr), danach dort, wann immer der Karren frei ist; abends im Bauernhaus
PUT("wilf", "w_gate_hill", ["harbor_road", 49, 31], OR(AND(NF("cart_ok"), H("08:00", "19:00")), AND(F("cart_ok"), cartFree)));
PUT("wilf", "w_gate_hill", ["harbor_road__0", 5, 5], OR(AND(NF("cart_ok"), H("19:00", "22:00")), AND(F("cart_ok"), H("21:00", "22:30")), AND(F("cart_ok"), storm, H("07:00", "21:00"))));

// ═══════════ Petra Nyqvist, Town Hall ═══════════
{ const P = say("petra");
const COVER = ["Nicolas, the Hidden Alchemist", "Tarleinn the Traveler", "Treasure Huntress Semi"];
const coverPick = (name, line) => O("\"" + name + ".\"", [{ run: (s) => { initPass(s).cover = name; } }, P(line)]);
const PAGE_CARDS = {
  academy: ["The Great Clock Tower \"Big Gwen\"", "Castle of the Light Brigade", "Board of Kings"],
  town: ["Smuggler's Pier", "Gloomy Village", "Rioting Village"],
  coast: ["Deepsea Castle", "Dark Ocean", "Cottage at the Forest's Edge", "Stinky Stables"],
  heights: ["Skulltop Castle", "Spatial Crevice", "Pangaia, the Dino Domain"],
  falls: ["Tree of Golden Apples", "Crystal Well", "Paraseed Greenhouse"],
  ridge: ["Graveyard of Limited Power", "Pyramid of Schemers", "Ritual Chamber", "Temple of Sacrifice"],
  caldera: ["Tearing Mountain", "The Bonegrinder", "Doom Clock"],
  north: ["The Golden Gate", "Bottomless Sand Hole", "Slippery Ice"],
};
const PAGE_LINE = {
  academy: "\"The Academy page. From the Spectral Tower to the end of the breakwater. Most students never get further than the gate.\"",
  town: "\"Port Mulligan, complete. The lanes, the harbor and the net green. You will smell of fish for a week. That is how I know it is genuine.\"",
  coast: "\"The coast page. The road, the point, the cove and the windmill. I have the windmill from a description. Yours is better.\"",
  heights: "\"Umbra Heights and the jungle. The shepherd's shelter is register number four hundred and twelve. Most people miss it.\"",
  falls: "\"The falls and the orchard. The beekeeper writes to me once a year to correct the spelling of her hollow. I never correct it.\"",
  ridge: "\"Radio Ridge, the ruins, the stacks. Some of these places I have only ever had on paper.\"",
  caldera: "\"The caldera and the old print works. The paper this pass is printed on came from there. It has come home.\"",
  north: "\"The Glass Crater and the north shore.\" She looks at that page a little longer than at the others.",
};
// Auszahlung je Seite: Zeile, 20 SC, Karte der Region, als bezahlt merken (Schritte mit when, damit die Reihenfolge stimmt)
const payPage = (r) => [
  P(PAGE_LINE[r], { when: due(r) }),
  N("She stamps the corner of the page with a small violet seal: COMPLETE.", { when: due(r) }),
  Object.assign(RW.card(PAGE_CARDS[r], { table: "QUEST", from: "petra" }), { when: due(r) }),
  { when: due(r), coins: 20 },
  { when: due(r), run: (s) => { initPass(s).paid[r] = s.day; s.vars.pass_now = (s.vars.pass_now || 0) + 1; } },
];
TALK("petra", {
  meet: [
    N("Behind a typewriter in the corner of the Town Hall sits a tall woman with a silver-blond braid pinned round her head. A brass date stamp hangs from her lanyard, and her right thumb is violet with ink."),
    P("\"Good morning. Forms on the left, complaints on the right, the mayor is at lunch. Which are you?\"", { alias: "Clerk with a braid crown" }),
    ME("\"None of those. I'm new at the Academy.\""),
    P("\"Then you are a fourth thing, and I have a form for that too. Petra Nyqvist, town clerk. I keep the register of every place on this island.\""),
    MET("petra", "Petra Nyqvist"), LEARN("petra_4")],
  hello: [
    { w: (s) => !!passOf(s) && RIDS.some(r => due(r)(s)), n: "Petra looks up from her typewriter, and then at the pass in your pocket, as if she can count stamps through cloth.", t: "\"You have a full page. I can tell by the way you are standing.\"" },
    { w: (s) => s.minutes >= 660 && s.minutes < 780, n: "The typewriter is covered. Petra is eating a sandwich cut into exact quarters, with a form beside it.", t: "\"Lunch is a quarter of an hour. You may have one minute of it.\"" },
    { w: AFF_("petra", 4), n: "Petra finishes the line she is typing before she looks up. Then she smiles, which is rare enough to notice.", t: "\"Rowan. Have you been somewhere I have not?\"" },
    { n: "The Town Hall smells of floor polish and ink. Petra squares a stack of forms that was already square.", t: "\"Yes?\"" }],
  topics: [
    TOPIC("petra_pass", "\"I heard you can get an Island Pass here.\"", [
      P("\"You can. It is free, it is official, and it is the only document on Caldera Key that anyone actually enjoys carrying.\""),
      N("She takes a slim booklet from a drawer. The cover is plain card; the pages are printed on the back of a misprinted card sheet, rows of Treasure Chest cut clean through the middle."),
      P("\"The Old Print Works ruined a whole run of these sheets. I have been folding them into passes for twenty years. Waste not.\""),
      P("\"Every corner of the island has a stamp: one to each quarter of the town and each stretch of road. I cut them myself. Each one sits in a card frame, because on this island everything ends up in a card frame sooner or later.\""),
      P("\"Name and house, please. In ink.\""),
      N("You give her both. She writes them without asking you to spell anything, and then turns the pen around."),
      P("\"The cover gets a Hero. Every pass has one. Which Hero goes on yours?\""),
      { choice: [
        coverPick(COVER[1], "\"Tarleinn. The traveler. That is either very fitting or very ambitious. We shall see which.\""),
        coverPick(COVER[0], "\"Nicolas, the alchemist. A Hero who turns one thing into another. Like a form into a person.\""),
        coverPick(COVER[2], "\"The treasure huntress. Good. A pass is a treasure map, if you fill it in properly.\""),
        O("\"Leave it plain.\"", [{ run: (s) => { initPass(s).cover = ""; } }, P("\"Plain. A man who wants the stamps to speak for him. I approve.\"")])] },
      { run: (s) => { const p = initPass(s); p.day = s.day; p.st.w_market = p.st.w_market || s.day; } },   // erster Stempel: das Häuschen des Platzes (die Karte hat nur eins)
      { flag: "pass_got" },
      N("She opens the pass to the Port Mulligan page, inks the stamp from her lanyard and brings it down. THUNK. The first frame fills with violet: the Market Square, right outside her window."),
      P("\"There. You exist. The other stamps are out there in booths, one to each corner of the island: a little roof, a violet pad, and the stamp on a chain so nobody walks off with it. Find the booth, stamp the frame yourself, and do not smudge it.\""),
      P("\"Fill a page and bring it to me: the council pays for full pages, a card for every one.\""),
      P("\"Fill the whole pass and the council pays considerably more. It has happened once in twenty years. He was a postman.\""),
      P("\"For the far pages you will want Wilf Kettering's cart. When it has four wheels. Last I heard it had three.\""),
      { flag: "lw_heard" }, LEARN("petra_1", "petra_2", "petra_7"),
      NOTE("petra", "Issued your Island Pass. Full pages pay a card at the Town Hall; the whole pass pays more.")], { when: NF("pass_got"), hint: "Island Pass" }),
    TOPIC("petra_show", "Show her your Island Pass.", [
      { run: (s) => { s.vars.pass_now = 0; } },
      N("Petra takes the pass in both hands and turns the pages slowly, checking each stamp against something only she can see."),
      ...RIDS.flatMap(payPage),
      P("\"And that is the last page.\" She closes the pass and holds it for a moment longer than she needs to.", { when: fullDue }),
      { when: fullDue, say: "petra", text: () => "\"" + WORDS(ALL.length).charAt(0).toUpperCase() + WORDS(ALL.length).slice(1) + " booths. The postman took eleven years. The day he finished, the council set this aside for whoever came next.\"" },
      Object.assign(RW.cards([[["Tarleinn the Traveler"], "BIG"], [["Tarleinn's Floating Island"], "BIG"]], { from: "petra" }), { when: fullDue }),
      { when: fullDue, coins: 150 },
      Object.assign(AFF("petra", 3, "Filled the whole Island Pass"), { when: fullDue }),
      { when: fullDue, run: (s) => { s.vars.pass_now = (s.vars.pass_now || 0) + 1; } },
      { when: fullDue, flag: "pass_full" },
      { when: (s) => !(s.vars || {}).pass_now && !F("pass_full")(s), say: "petra", text: (s) => {
        const n = countAll(s), c = closest(s);
        return "\"" + (n === 1 ? "One stamp" : WORDS(n).charAt(0).toUpperCase() + WORDS(n).slice(1) + " stamps") + " out of " + ALL.length + "." + (c ? " The " + regShort(c[0]) + " page is the nearest to full: " + WORDS(c[1]) + " more." : "") + " Come back with a full page.\""; } },
      { when: (s) => !(s.vars || {}).pass_now && F("pass_full")(s), say: "petra", text: "\"Complete. I still like to look at it.\"" }],
      { repeat: true, when: F("pass_got"), hint: "Island Pass", noEcho: true, time: 2 }),
    TOPIC("petra_register", "\"What's the register of places?\"", [
      P("\"Every place on the island has a number. Lanes, ledges, sheds, the bench at the harbor. Four hundred and thirty-one entries. I know them all.\""),
      P("\"Describe one to me. Somewhere you have been. I collect descriptions the way other people collect cards.\""),
      { choice: [
        O("Describe the light on the water from the Commons boardwalk at dusk, carefully.", [P("\"Copper first, then gray, then the lighthouse.\" She writes it down. \"Entry eighty-nine has been waiting for that sentence for years.\""), LEARN("petra_like_3"), UP("petra", "Described a place well")]),
        O("\"It's a beach. Sand, water. You know.\"", [P("\"I do not know. That is rather the point of asking.\" She puts the pen down.")]),
        O("\"Thanks, stamp lady.\"", [N("The typewriter carriage stops halfway across."), P("\"Nyqvist. Ms. Nyqvist. Stamp ladies work at the post office, and Clementine would not thank you either.\""), LEARN("petra_dislike_2"), DOWN("petra", "Called her the stamp lady")])] }]),
    TOPIC("petra_far", "\"How do you know all the far places?\"", [
      P("\"Wilf Kettering. He drives every road on this island and describes them to me over tea, very slowly. The ash fields took three cups.\""),
      P("\"Every year he offers me a seat on the cart. Every year I tell him next year.\" She straightens a form. \"It is a good arrangement.\""),
      LEARN("petra_6")], { when: F("pass_got") }),
    TOPIC("petra_mayor", "\"Do you work for the mayor?\"", [
      P("\"I work for the town. The mayor works for the town as well, in a more visible capacity.\""),
      P("\"He gives very good speeches.\" A pause exactly long enough. \"I write them. He believes he does. Nobody is harmed.\""),
      LEARN("petra_3")], { when: AFF_("petra", 2) }),
    TOPIC("petra_deck", "\"Do you play Pixel Parties?\"", [
      P("\"Every Thursday, for twenty years, the same deck. I call it the Zoning Board. Areas, one after another.\""),
      P("\"An Area is a form for the whole table. Once it is on the board, everybody fills it in, whether they like it or not.\""),
      DECK("petra"), LEARN("petra_5", "petra_deck"),
      { choice: [
        O("\"So you win by paperwork.\"", [P("\"I win by procedure. Paperwork is what procedure leaves behind.\" She almost laughs. Almost."), UP("petra", "Understood the Zoning Board")]),
        O("\"Areas are slow. I'd just hit you before you set up.\"", [P("\"People have tried. Big Gwen stands at the end of every one of their games, ringing.\"")])] }]),
    TOPIC("petra_ink", "Ask about her violet thumb.", [
      P("\"Violet ink. It is the only ink that does not fade in the sea air. Black goes brown in a year. Violet stays violet.\""),
      P("\"And never a pencil. A document in pencil is a suggestion.\""),
      LEARN("petra_like_1", "petra_dislike_1")]),
    TOPIC("petra_secret", "\"Petra, have you been to all these places?\"", [
      N("Petra takes off her half-moon glasses and lets them hang on their cord. For a while there is only the clock in the bell turret, a little late."),
      { say: "petra", text: () => "\"I have checked the stamps of " + WORDS(ALL.length) + " booths in other people's passes. I have seen eleven of the booths.\"" },
      P("\"I have never been further than Gate Hill. I walk up there, I look at the road going on, and I walk back. Roads without an end in sight do something to my stomach.\""),
      P("\"The Glass Crater is register number one. The first entry. I would like to see it once, and stamp my own pass there.\" She puts the glasses back on. \"Next year.\""),
      LEARN("petra_secret", "petra_fear", "petra_want"), AFF("petra", 2, "Asked the real question"),
      NOTE("petra", "Has never been past Gate Hill. Wants to see the Glass Crater once and stamp her own pass there.")], { when: AND(AFF_("petra", 4), (s) => countAll(s) >= 20), noEcho: true })],
  chat: [
    "\"The bell turret rings the hours four minutes late. It has done so since 1911. We consider it tradition.\"",
    { t: "\"A smudged stamp is worse than no stamp. No stamp is honest.\"", learn: LEARN("petra_dislike_3") },
    "\"If you see the mayor, he is in a meeting. If he is not in a meeting, he is about to be.\"",
    "\"Hesper prints the forms; I correct them; Hesper apologizes; I bring cake. It is a system.\"",
    { t: "\"I carved a new stamp last night. Linoleum, a sharp gouge, and a quiet evening. Bliss.\"", learn: LEARN("petra_like_4") },
    "\"Wilf tops up the ink in the stamp booths on his rounds. I send out the ink, and he brings back the weather.\""],
  bye: "\"Thank you, Ms. Nyqvist.\""
});
GIFT("petra", { love: {
    feather: [4, ["\"A quill.\" She tests the tip against her thumb. \"I shall cut it properly and use it for the register. Violet ink, of course.\""]],
    key: [3, ["\"An old key. The Town Hall has a drawer of keys whose locks are long gone. This one may be the first that has a lock somewhere.\"", "She enters it in a small book before she pockets it."]] },
  hate: { pencil: [0, ["\"A pencil.\" She holds it as if it might write something by itself. \"I shall give it to the mayor. He likes things he can rub out.\""]] } });
CARDS("petra", {
  tiers: { low: ["\"Thank you. I shall file it.\" She means it literally."], mid: ["\"A good card. Properly printed, too, which is rarer than you would think.\""],
    high: ["\"This is generous. I shall enter it in the deck, and in my diary.\""], top: ["\"I do not know the correct form for thanking someone for this. I shall have to draft one.\""] },
  key: { "The Great Clock Tower \"Big Gwen\"": "\"Big Gwen. The only honest building in the game. It lets you keep everything for later.\"",
    "Spatial Crevice": "\"Three Areas at once. Three forms in force. My favorite kind of afternoon.\"",
    "Doom Clock": "\"A deadline, printed on a card. I have one on my desk as well.\"" },
  hero: { "Feral, the Fortress Breaker": "\"Feral. The planning office. Every time an Area goes up, something comes down.\"",
    "Madame Guillotine, the Great Equalizer": "\"The great equalizer. Everybody fills in the same form in the end.\"",
    "Nomu, Wanderer of Worlds": "\"Nomu wanders all the worlds.\" A small pause. \"I have always liked to read about him.\"" },
});
DUEL("petra", { need: 3, busy: 30, yes: "\"A game. Very well. After closing, at the long table. I shall read out every Area in full. It is in the rules.\"", no: "\"Not during office hours. The town is paying for my attention.\"",
  win: "\"You played through four Areas without complaining. That is rarer than winning.\"", lose: "\"Big Gwen rings. As always.\" She tidies your discard pile for you." });
SMALL("petra", { card: ["\"This came in a box of misprints from the Print Works. It is printed correctly, which makes it the odd one out.\""], coins: ["\"Your share of a refund. The council overcharged everybody by two coins in 1987. I am still paying it back.\""], thing: ["\"Found property. Unclaimed for ninety days, which makes it yours by law. I checked.\""] });
}

// ═══════════ Wilf Kettering und Parsnip, Gate Hill ═══════════
{ const Wf = say("wilf");
const HOUSE = T.ON(/^harbor_road__0$/), HILL = (s) => !HOUSE(s);   // abends (und bei Sturm) sitzt er in seiner Küche, Karren und Pony sind nicht dabei
const DAYTIME = (s) => s.minutes < 720 ? "Morning" : s.minutes < 1080 ? "Afternoon" : "Evening";
TALK("wilf", {
  meet: [
    { when: AND(HOUSE, NF("cart_ok")), text: "The farmhouse kitchen smells of harness oil and onions. A long old man sits at the table, a battered straw hat on the chair beside him, playing patience by lamplight." },
    { when: AND(HILL, NF("cart_ok")), text: "On the verge at the top of Gate Hill a pony cart leans on three wheels, its load roped under a tarp. A chestnut pony grazes in the ditch with the patience of a monument." },
    { when: AND(HILL, NF("cart_ok")), text: "On the tailboard a long old man in a battered straw hat is playing patience, slowly, with a carrot tucked behind his ear." },
    { when: F("cart_ok"), text: "A pony cart stands on the verge at the top of Gate Hill. On the tailboard a long old man in a straw hat is playing patience." },
    Wf("\"Evening, young'un. Shut the door, you'll let the warm out. Cart's up on the hill, resting. I'm down here, doing the same.\"", { when: HOUSE, alias: "Old carter in a straw hat" }),
    Wf((s) => "\"" + DAYTIME(s) + ", young'un. Don't mind the cart. She's resting. So's Parsnip. So am I.\"", { when: HILL, alias: "Old carter in a straw hat" }),
    Wf("\"Wilf Kettering. I'm the island cart. Well, Parsnip's the cart. I'm the bit that talks.\""),
    MET("wilf", "Wilf Kettering"), LEARN("wilf_1")],
  hello: [
    { w: AND(HOUSE, NF("cart_ok"), HAS("Elm Cart Wheel"), HAS("Tin of Axle Grease")), n: "Wilf looks at what you're carrying, and puts his cards down for once.", t: "\"Well, look at that. Bring it up the hill in the morning, young'un. I'll not do an axle by lamplight.\"" },
    { w: AND(HOUSE, NF("cart_ok")), n: "Wilf has his boots off and his patience laid out on the kitchen table, between the teapot and the onions.", t: (s) => F("lw_start")(s) ? "\"Any luck with that wheel, young'un? No hurry. Hurry's what broke her.\"" : "\"Evening. There's tea in the pot, if you don't mind it stewed.\"" },
    { w: AND(F("lw_start"), NF("cart_ok")), n: "Wilf looks up from his patience. Parsnip does not.", t: "\"Any luck with that wheel, young'un? No hurry. Hurry's what broke her.\"" },
    { w: (s) => F("cart_ok")(s) && storm(s), n: "Rain hammers on the farmhouse roof. Wilf is oiling a harness by the stove; Parsnip's stall door bangs in the wind.", t: "\"Not today, young'un. Parsnip doesn't do thunder, and nor do I.\"" },
    { w: AND(HOUSE, F("cart_ok")), n: "Wilf sits at the kitchen table in his socks, rubbing oil into a strap.", t: "\"Parsnip's abed, and I'm near enough. Cart's out again at seven, young'un.\"" },
    { w: F("cart_ok"), n: "Parsnip lifts her head from the verge. Wilf gathers his patience game into one neat pile.", t: "\"Where to, young'un? Wave from any road and we'll come.\"" },
    { n: "Wilf moves a card from one pile to another, considers it, and moves it back.", t: (s) => "\"" + DAYTIME(s) + ".\"" }],
  topics: [
    TOPIC("wilf_wheel", "\"What happened to the cart?\"", [
      Wf("\"Lost a wheel on the hill. Felt her go, then watched it overtake us. Last I saw, it were rolling into the mill stream like it had summat to do.\""),
      Wf("\"Found it down at the toll bridge in four pieces. A wheel in four pieces is nowt but firewood.\""),
      Wf("\"I can't leave our Parsnip and the load on the verge, and my back won't carry a wheel. So here I sit, playing patience. Right game for it.\"", { when: HILL }),
      Wf("\"Our Parsnip's stood up there by the load, and she'll not leave it. I come down for my supper and go back up in the morning. My back won't carry a wheel. So I play patience.\"", { when: HOUSE }),
      { choice: [
        O("\"I could fetch what you need.\"", [
          Wf("\"Would you, young'un? That's right good of you. Here's the list. A wheel from Dunstan Keel at the shipyard; he made the last one. And axle grease from Hob Penhallow's on the harbor.\""),
          Wf("\"Dunstan'll want paying, and I've nowt to give him while the deliveries are stuck. Take him this.\""),
          N("He takes a card from a waistcoat pocket, worn white at the corners: Wheels."),
          Wf("\"Wheels for a wheel. He'll laugh. Tell him I want it back.\""),
          GET("Wilf's Wheels Card"), { flag: "lw_start" }, { flag: "lw_heard" }, LEARN("wilf_3"),
          NOTE("wilf", "His cart lost a wheel on Gate Hill. He needs a new wheel from Dunstan Keel at the shipyard and axle grease from Hob's shop.")]),
        O("\"Sorry, not today.\"", [Wf("\"Road'll still be here. So will we.\"")])] }], { repeat: true, when: AND(NF("lw_start"), NF("cart_ok")), noEcho: false }),
    TOPIC("wilf_fix", "Give him the wheel and the grease.", [
      TAKE("Elm Cart Wheel"), TAKE("Tin of Axle Grease"),
      Wf("\"Well, look at that. Elm hub, ash rim, oak spokes. That's Dunstan all over, that is. He'll have grumbled the whole while.\""),
      N("Wilf jacks up the axle with a fence post and a stone, greases the arm thick and black, and swings the wheel onto it while you hold the cart steady."),
      { fx: async () => { await TR.repairSfx(); } },
      N("Three knocks of the mallet on the linchpin. Parsnip looks round for the first time, as if she has heard something worth looking at."),
      { when: HAS("Hob's Sealed Move"), text: "You hand him the folded paper from Hob. Wilf breaks the seal of candle wax and reads it at arm's length." },
      Object.assign(Wf("\"'Blackstache attacks.' Two weeks he's been sat on that, the old pirate, waiting on my cart. Right. Tell him Tarleinn takes the long way round.\""), { when: HAS("Hob's Sealed Move") }),
      Object.assign(TAKE("Hob's Sealed Move"), { when: HAS("Hob's Sealed Move") }),
      Wf("\"Now then. There's a seat for you on this cart as long as me and Parsnip are on the road. Nowt to pay. You paid it in walking.\""),
      Wf("\"Rules are simple. Wave from any road, outdoors, and we'll come, seven in the morning till nine at night. Not in a thunderstorm, mind, and not when we're out on the deliveries.\""),
      Wf("\"And I only take folk to places they've been. That's what Petra's pass is for. Saves me getting lost on some other body's account.\""),
      Wf("\"Here. A spare from my pockets. Every cart wants a card for the road.\""),
      RW.card(["Wheels", "Warhorse", "Hammer Horse", "Tharxian Horse", "Expedition", "Tarleinn's Floating Island"], { table: "QUEST", from: "wilf" }),
      { flag: "cart_ok" }, AFF("wilf", 3, "Got the cart rolling again"), LEARN("wilf_5"),
      { when: NF("pass_got"), say: "wilf", text: "\"No pass yet? Petra Nyqvist at the Town Hall, on the Market Square. Ask nicely, young'un, and write in ink.\"" },
      NOTE("wilf", "You got his cart rolling again: free rides from any road to any place stamped in your Island Pass, 07:00 to 21:00, not in a storm, not during his delivery runs.")],
      { when: AND(HILL, HAS("Elm Cart Wheel"), HAS("Tin of Axle Grease"), NF("cart_ok")), noEcho: true, hint: "The Lost Wheel", time: 20 }),
    TOPIC("wilf_parsnip", "\"How old is Parsnip?\"", [
      Wf("\"Twenty-two. She knows every road on this island better than I do. I hold the reins for the look of it.\""),
      Wf("\"What do you reckon, lass? Is the young'un all right?\" He waits. Parsnip flicks one ear. \"She says you'll do.\""),
      LEARN("wilf_habit"),
      { choice: [
        O("Scratch Parsnip behind the ears.", [N("Parsnip leans her whole considerable head into your hand and sighs through her nose."), Wf("\"Now you've done it. She'll expect that every time.\""), UP("wilf", "Made friends with Parsnip")]),
        O("\"Shouldn't she retire? You could get a motor van.\"", [N("Wilf stops shuffling."), Wf("\"A van. On the Harbor Road.\" He looks at Parsnip, then at the long hill. \"Folk keep saying that. Some nights I reckon they're right, and I get no sleep.\""), LEARN("wilf_fear", "wilf_dislike_1"), DOWN("wilf", "Suggested a motor van")])] }], { when: HILL }),
    TOPIC("wilf_pockets", "Ask about the deck boxes in his waistcoat.", [
      Wf("\"Horse cards. Every one they ever printed, nearly. Warhorse, Hammer Horse, the Tharxian one, Cavalry. Swellpnir, if you count a goat, and I do.\""),
      Wf("\"Three short of the full set, I am. When it's done, it goes to our granddaughter.\""),
      LEARN("wilf_want", "wilf_like_2")]),
    TOPIC("wilf_deck", "\"Do you play on the road?\"", [
      Wf("\"On the tailboard, while Parsnip rests and folk wait for their parcels. Long Haul, I call it. Tarleinn and two explorers. A deck that's always got somewhere else to be.\""),
      DECK("wilf"), LEARN("wilf_2", "wilf_deck"),
      Wf("\"You play Tarleinn yourself, don't you, young'un? I can tell. Traveler's hands.\""),
      { choice: [
        O("\"I'd take the scenic route if it wins the game.\"", [Wf("\"Ha! That's the spirit. The scenic route always wins. It just doesn't say when.\""), LEARN("wilf_like_3"), UP("wilf", "Likes the long way round")]),
        O("\"I know a quicker line for your deck, actually.\"", [Wf("\"Do you now.\" He puts the cards away. \"There's always some folk know a shortcut for a man that's in no hurry.\""), LEARN("wilf_dislike_2"), DOWN("wilf", "Offered him a shortcut")])] }]),
    TOPIC("wilf_petra", "\"Petra Nyqvist says you describe the roads for her.\"", [
      Wf("\"Every one. Over tea, slow. She writes it all down in violet. The ash fields took three cups.\""),
      Wf("\"Every year I offer her a seat. Every year she says next year. One of these years I'll stop asking, and then she'll come, just you watch.\""),
      LEARN("wilf_4")], { when: F("pass_got") }),
    TOPIC("wilf_runs", "\"When are you out on deliveries?\"", [
      Wf("\"Morning run, round about half past nine, and an afternoon run after two. Sundays only the morning. Parsnip keeps Sunday.\""),
      Wf("\"Rest of the day we're about. Seven till nine.\"")], { when: F("cart_ok"), repeat: true, time: 1 }),
    TOPIC("wilf_secret", "\"Who taught you to read cards so fast?\"", [
      N("Wilf turns a card over in his big brown fingers for a while before he answers."),
      Wf("\"Nobody. I couldn't read till I were forty. Our granddaughter wanted the cards read out, and I couldn't, and she were too little to know why.\""),
      Wf("\"So I learned. From the text boxes. 'Draw three cards and discard one.' That's my first sentence. She's grown now, over on the mainland. I've told her nowt.\""),
      LEARN("wilf_secret"), AFF("wilf", 2, "He told you how he learned to read"),
      NOTE("wilf", "Learned to read at forty from the text boxes of Pixel Parties cards, for his granddaughter.")], { when: AND(AFF_("wilf", 4), F("cart_ok")), noEcho: true })],
  chat: [
    "\"Long straight road, a full nosebag and somebody to talk to. That's the whole of happiness, young'un.\"",
    { t: "\"Bring Parsnip an apple one day and you'll have a friend for life. She's not proud.\"", learn: LEARN("wilf_like_1") },
    { t: "\"Pothole by the toll bridge has been there since I were a lad. I've given it a name. I won't say what.\"", learn: LEARN("wilf_dislike_3") },
    "\"Parsnip says it'll rain by four. She's right, most days. She's wrong of a Tuesday.\"",
    { w: HILL, t: "\"Sit on the crates if you like. Folk who sit on the crates without moaning are my favorite folk.\"", learn: LEARN("wilf_like_4") }],
  bye: "\"See you on the road, Wilf.\""
});
GIFT("wilf", { love: {
    ribbon: [4, ["\"A ribbon! That's for Parsnip's forelock, that is. She'll be the smartest pony on the island, and she knows it already.\""]],
    flower: [3, ["\"Lovely. Parsnip'll eat it the moment my back's turned, mind. That's a compliment, in pony.\""]] },
  hate: { bottlecap: [0, ["\"A bottle top. That's how punctures start, young'un, and I've had my fill of wheels this year.\"", "He drops it in a pocket anyway, to keep it off the road."]] } });
CARDS("wilf", {
  tiers: { low: ["\"For the collection? Ta, young'un. Every card's a mile on the road.\""], mid: ["\"Oh, that's a good 'un. Into the waistcoat it goes.\""],
    high: ["\"Steady on. That's a proper card. I'll have to drive you somewhere twice.\""], top: ["\"Young'un.\" He takes his hat off. \"I've nowt to say. I'll think of something by Thursday.\""] },
  key: { "Wheels": "\"Wheels! You can never have too many. Ask the cart.\"",
    "Hammer Horse": "\"Hammer Horse. Nothing's ever thrown away on this cart. Not even a bad card.\"",
    "Cavalry": "\"Horses on the board. A deck without horses is a deck that walks.\"",
    "Tharxian Horse": "\"The Tharxian Horse. That's one of my three missing. Young'un, I could hug you.\"" },
  hero: { "Tarleinn the Traveler": "\"Tarleinn. Always somewhere else to be. Same as me.\"",
    "Legendary Explorer Dajan": "\"Dajan. Finds what he needs on the way. Good habit.\"",
    "Codumbus, the Clueless Voyager": "\"Codumbus never knows where he's going and always gets there. I've some sympathy.\"" },
});
DUEL("wilf", { need: 0, yes: "\"A game? Go on, then. You shuffle while I see to the pony. No rush.\"", no: "\"Not now, young'un. Parsnip's got that look.\"",
  win: "\"Took the long way round and still beat me. I like you.\"", lose: "\"Slow and steady. Parsnip's been telling folk that for twenty-two years.\"" });
SMALL("wilf", { card: ["\"Spare from my pockets. It's not a horse, so I can part with it.\""], coins: ["\"Somebody tipped me for a parcel I never delivered. Rightly yours, I reckon.\""], thing: ["\"Found this on the road this morning. Parsnip stopped for it, so it must be something.\""] });
}

// ═══════════ The Lost Wheel: Hob (Achsfett) und Dunstan (Rad) ═══════════
scene("lw_hob", { steps: [
  { say: "hob", text: "\"Owe him? Owe HIM? Wilf Kettering owes ME a move. Two weeks I've been sitting on mine, waiting for his cart.\"" },
  { say: "hob", text: "\"We play by post, see. One move a week, on the cart. Ten years now. Board's in my back room under a tea towel so the cat can't move anything.\"" },
  { text: "He fetches a flat tin from under the counter. AXLE GREASE, says the lid, and under it, in pencil, WILF." },
  GET("Tin of Axle Grease"),
  { say: "hob", text: "\"And take this. My move.\" He folds a paper twice and seals it with a drip of candle wax. \"Don't you read it. Nelson will know.\"" },
  GET("Hob's Sealed Move"), { flag: "lw_grease" }, AFF("hob", 1, "Carried his move to Wilf"), { time: 6 },
] });
scene("lw_dunstan", { steps: [
  { say: "dunstan", text: "\"Wilf's wheel.\" He puts down his plane. \"Knew it. Told him in March there was a crack in the nave. Told him slowly.\"" },
  { text: "You hold out Wilf's Wheels card. Dunstan reads the text box the way other people read a letter." },
  { say: "dunstan", text: "\"'Draw three, discard one.' That's boatbuilding, that is. Three planks, and you keep the one that's honest.\"" },
  { say: "dunstan", text: "\"There's a spare up in the loft. Made it for him two winters back, for when this happened. Elm hub. It's happened.\"" },
  { text: "He comes down the ladder with a cart wheel over his shoulder, pale and new, and rolls it to you across the shavings." },
  TAKE("Wilf's Wheels Card"), GET("Elm Cart Wheel"),
  { say: "dunstan", text: "\"Tell him I'm keeping his card till he pays for the last one. He'll know what I mean.\"" },
  { flag: "lw_wheel" }, { time: 15 },
] });
// Themen in fremde Gesprächsszenen einhängen: vor dem Ausstieg ins Menü, und das Menü erscheint auch, wenn nur dieses Thema offen ist
const injectTopic = (sid, topic) => {
  const sc = STORY.scenes[sid]; if (!sc || !Array.isArray(sc.steps)) return false;
  sc._inj = sc._inj || {}; if (sc._inj[topic.key]) return true;
  const menu = sc.steps.find(st => st && Array.isArray(st.choice) && st.choice.length && st.choice[st.choice.length - 1].goto === "small");
  if (!menu) return false;
  menu.choice.splice(menu.choice.length - 1, 0, topic.opt);
  const gate = sc.steps.find(st => st && st.jump === "small" && typeof st.when === "function");
  if (gate) { const w = gate.when; gate.when = (s) => w(s) && !topic.opt.when(s); }
  sc._inj[topic.key] = true; return true;
};
const HOB_T = { key: "lw_hob", opt: TOPIC("lw_hob", "\"Wilf Kettering says you owe him a tin of axle grease.\"", [{ scene: "lw_hob" }], { when: AND(F("lw_start"), NF("lw_grease"), NF("cart_ok")), hint: "The Lost Wheel" }) };
const DUN_T = { key: "lw_dunstan", opt: TOPIC("lw_dunstan", "\"Wilf Kettering's cart lost a wheel on Gate Hill.\"", [{ scene: "lw_dunstan" }], { when: AND(F("lw_start"), NF("lw_wheel"), NF("cart_ok"), HAS("Wilf's Wheels Card")), hint: "The Lost Wheel" }) };
injectTopic("talk_hob_day2", HOB_T); injectTopic("talk_dunstan_day2", DUN_T);

// ═══════════ Fahrt mit dem Karren (Szene) ═══════════
let rideTo = null;
const pickBy = (s, list) => list[((s.day || 0) * 7 + Math.floor((s.minutes || 0) / 10)) % list.length];
const HOP = ["\"Hop on, young'un. Mind the crates.\"", "\"Up you get. Parsnip's been hoping it'd be you.\"", "\"Right you are. Sit on the sacks, they're softer than they look.\"", "\"Somewhere nice? Parsnip likes somewhere nice.\""];
const ROAD = ["\"Shuffle while we roll, if you like. Road's long enough for one game.\"", "\"See that gate? Petra's got it as number two hundred and six. She's never opened it.\"",
  "\"Parsnip says left. Parsnip's always right about left.\"", "\"Lovely day for it. Any day's a lovely day for it, mind.\"", "\"Hold tight on the hill. She likes to show off on the hill.\""];
scene("cart_ride", { steps: [
  { say: "wilf", text: (s) => pickBy(s, HOP) },
  { fx: async () => { await TR.anim(); } },
  { say: "wilf", text: (s) => pickBy(s, ROAD) },
  { text: () => "Parsnip stops at " + (rideTo ? placeName(rideTo) : "the side of the road") + " without being told. Wilf tips his straw hat, and the cart creaks off on its round." },
] });

// ═══════════ STORY.travel: Sperren, Fahrten, Fenster ═══════════
const G = () => { try { return { S, CMAP, busy, view, near, introHold, CUT }; } catch (e) { return null; } };   // Laufzeit-Globale aus _tail.html
const TR = STORY.travel = STORY.travel || {};
TR.FLAGS = TR.FLAGS || {};          // Flag → Grund: solange das Flag gesetzt ist, fährt der Karren nicht (andere Dateien tragen ein)
TR.rules = TR.rules || [];          // [key, (s) => Grund|null]
TR.block = (key, fn) => { TR.rules = TR.rules.filter(r => r[0] !== key); TR.rules.push([key, fn]); };
// Eingebaute Sperren für wichtige Ereignisse: Pflicht-Tour an Tag 2, Placements, alles bis zum ersten Abendessen
TR.block("tour", (s) => s.day === 2 && F("or_tour_started")(s) && !F("or_tour_done")(s) && !F("or_tour_left")(s) ? "Not in the middle of the orientation tour." : null);
TR.block("placements", (s) => { const ph = (s.vars || {}).pl_phase; return ph && ph !== "done" ? "Not between placement games. They could call you any minute." : null; });
TR.block("day1", (s) => s.day <= 1 ? "Not on your first day." : null);
TR.unlocked = (s) => F("cart_ok")(s);
TR.runsOf = runsOf; TR.free = cartFree;
// Gründe, warum gerade gar nicht gefahren wird (ohne Ziel); s = Spielstand, ui = auch die Lage der Oberfläche prüfen
TR.blocked = (s, ui) => {
  const g = G(); s = s || (g && g.S); if (!s) return "Not now.";
  if (!F("cart_ok")(s)) return F("lw_heard")(s) || F("lw_start")(s) ? "Wilf's cart has lost a wheel. It is standing on the verge at Gate Hill." : "There is no way there but on foot.";
  if (!F("pass_got")(s)) return "Wilf only drives to places in your Island Pass. Petra Nyqvist issues them at the Town Hall.";
  if (ui !== false && g) {
    if (g.busy || g.introHold || (g.CMAP && g.CMAP.cutActive)) return "Not now.";
    if (g.CMAP && g.CMAP.A && g.CMAP.A.inside) return "The cart can't come indoors. Step outside first.";
  }
  for (const [flag, why] of Object.entries(TR.FLAGS)) if ((s.flags || {})[flag]) return why;
  for (const [, fn] of TR.rules) { let why = null; try { why = fn(s); } catch (e) { why = null; } if (why) return why; }
  if (ui !== false) { try { if (typeof hasPending === "function" && hasPending()) return "Not now. Something is about to happen here."; } catch (e) {} }
  if (storm(s)) return "Wilf doesn't drive in a thunderstorm. Parsnip hates thunder.";
  if (s.minutes < HOURS[0] || s.minutes >= HOURS[1]) return "Wilf drives from seven in the morning until nine at night.";
  const run = onRun(s); if (run) return "Wilf is out on his " + (run[0] < 720 ? "morning" : "afternoon") + " delivery run until " + hm(run[1]) + ".";
  return null;
};
// Kartenabstand (Kartenwechsel über die Ränder) zwischen zwei Außenkarten
let ADJ = null;
const baseMap = (m) => String(m || "").replace(/__\d+$/, "");
const adj = () => { if (ADJ) return ADJ; const g = G(); if (!g || !g.CMAP || !g.CMAP.D) return null; ADJ = {};
  for (const [id, m] of Object.entries(g.CMAP.D.maps)) { if (m.inside) continue; ADJ[id] = Object.values(m.exits || {}).map(x => Array.isArray(x) ? x[0] : x).filter(x => typeof x === "string"); }
  for (const [id, list] of Object.entries(ADJ)) for (const x of list) if (ADJ[x] && ADJ[x].indexOf(id) < 0) ADJ[x].push(id);
  return ADJ; };
const hops = (a, b) => { a = baseMap(a); b = baseMap(b); if (a === b) return 0; const A = adj(); if (!A || !A[a]) return 99; const seen = { [a]: 0 }, q = [a];
  while (q.length) { const x = q.shift(); for (const y of A[x] || []) if (seen[y] == null) { seen[y] = seen[x] + 1; if (y === b) return seen[y]; q.push(y); } } return 99; };
const rideMin = (h) => Math.max(5, Math.round(h * 2.5));
const hereMap = () => { const g = G(); try { return g.CMAP.A && !g.CMAP.A.inside ? g.CMAP.A.id : null; } catch (e) { return null; } };
const mapOfPlace = (id) => { const g = G(); try { return g.CMAP.placeOf(id) || null; } catch (e) { return null; } };
TR.check = (id) => {
  const g = G(), s = g && g.S; if (!s) return { ok: false, why: "Not now." };
  const why = TR.blocked(s); if (why) return { ok: false, why };
  if (!REG[id]) return { ok: false, why: "Wilf's cart doesn't go there." };
  if (id === s.location) return { ok: false, why: "You are here." };
  if (!isStamped(s, id)) return { ok: false, why: "Not in your Island Pass yet. Wilf only drives you to places you have stamped." };
  const to = mapOfPlace(id), from = hereMap(); if (!to || !from) return { ok: false, why: "Not from here." };
  try { const zr = typeof zoneRule === "function" ? zoneRule() : null; if (zr && !zr.ok(to)) return { ok: false, why: zr.say }; } catch (e) {}
  const h = hops(from, to); if (h <= 1) return { ok: false, why: "That's close enough to walk." };
  if (h >= 99) return { ok: false, why: "There is no road there from here." };
  return { ok: true, min: rideMin(h), hops: h };
};
// Zeile unter der Ortsbeschreibung der Inselkarte (map-panel.js rideRow): null = keine Zeile
TR.mapRow = (id) => {
  const g = G(), s = g && g.S; if (!s || !(F("lw_heard")(s) || F("lw_start")(s) || F("cart_ok")(s))) return null;
  if (id === s.location) return null;
  const r = TR.check(id); return r.ok ? { ok: true, label: "Ride Wilf's cart · about " + r.min + " min" } : { ok: false, why: r.why };
};
TR.ride = async (id) => {
  const g = G(); if (!g || !g.S) return;
  const r = TR.check(id); if (!r.ok) { try { toast("down", "Wilf's cart", esc(r.why)); sfx("ui_error", .35); } catch (e) {} return; }
  rideTo = id;
  try {
    await conversation(async () => {
      await playScene("cart_ride", true);
      S.walk = null;
      await travel(id, r.min, true);
      mutate(s => { s.vars.cart_rides = (s.vars.cart_rides || 0) + 1; });
      const sc = arriveScene(); if (sc) await playScene(sc, true);
    }, ["wilf"]);
  } catch (e) { console.error("[Reise] Fahrt:", e); }
  rideTo = null;
};

// ═══════════ Töne (mit Tonhöhe; Pfad wie sfx in _tail.html, im Spiel /sounds/) ═══════════
// Im Spiel ersetzt game-bridge.js sfx (Klang über das Spiel, kennt rate/delay); nur ohne Brücke spielt die Seite selbst, dann
// immer vom Wurzelpfad /sounds/ (relativ hieße es /academy/sounds/ → 404).
const viaBridge = () => { try { return typeof sfx === "function" && String(sfx).indexOf("type: 'sfx'") >= 0; } catch (e) { return false; } };
const sndBase = () => "/sounds/";
const snd = (name, vol, rate, delay) => {
  if (viaBridge()) { try { sfx(name, vol == null ? .4 : vol, { rate: rate && rate !== 1 ? rate : 0, delay: delay || 0 }); } catch (e) {} return; }
  try { if (!audioOn || !audioUnlocked) return; } catch (e) { return; }
  const go = () => { try { const a = new Audio(sndBase() + name + ".ogg"); a.volume = Math.max(0, Math.min(1, vol == null ? .4 : vol));
    if (rate && rate !== 1) { a.preservesPitch = false; a.mozPreservesPitch = false; a.webkitPreservesPitch = false; a.playbackRate = rate; }
    const p = a.play(); if (p && p.catch) p.catch(() => {}); } catch (e) {} };
  if (delay) setTimeout(go, delay); else go();
};
const wait = (ms) => new Promise(res => setTimeout(res, ms));
TR.repairSfx = async () => {   // Achse hoch, Fett, Rad drauf, drei Schläge auf den Splint
  snd("discard", .35, .7); await wait(500); snd("draw", .3, .6); await wait(600);
  for (let i = 0; i < 3; i++) { snd("heavy_impact", .28, 1.5 + i * .1); await wait(380); }
  snd("placement", .4, .9);
};

// ═══════════ Pixelbilder (Palette): Stempel, Kartenrahmen, Karren ═══════════
const C = { ink: "#7e41ba", inkL: "#b278ed", paper: "#ebdcc1", paperD: "#ccb799", frame: "#a89370", line: "#12101f", gold: "#fbc86a",
  skyDay: "#7bbeea", skyDusk: "#ca874e", skyNight: "#291f3d", hill: "#29663f", hillN: "#1a4128", grass: "#5b9438", grassN: "#1a4128", road: "#b29466", roadN: "#393123",
  rut: "#886c44", post: "#6e4421", wood: "#9d612f", woodD: "#6e4421", rim: "#27180c", spoke: "#e0c085", pony: "#b06746", ponyD: "#5a341a", blaze: "#ebdcc1",
  harness: "#b5171c", straw: "#e0c085", skin: "#c7855b", hair: "#393123", shirt: "#405f8c", tarp: "#3a5a25", cloud: "#e6e6e6", sun: "#f8ca21", white: "#ffffff" };
const ICON = {
  academy: ["...##...", "..####..", "..#++#..", "..#++#..", ".######.", ".#.##.#.", ".#.##.#.", "########"],
  town: ["...##...", "..#..#..", "...##...", "########", "...##...", "#..##..#", ".#.##.#.", "..####.."],
  coast: ["........", "..##....", ".#..#...", "#....#.#", "......#.", "..##....", ".#..#..#", "#....##."],
  heights: ["...##...", "..####..", "...##...", ".######.", "..####..", "########", "...##...", "...##..."],
  falls: ["...#....", "...##...", "..####..", ".##+###.", ".#+####.", ".######.", "..####..", "...##..."],
  ridge: ["#..##..#", ".#.##.#.", "...##...", "..#..#..", "..#..#..", ".######.", ".#....#.", "#......#"],
  caldera: [".#.#.#..", "..#.#...", "...##...", "..#++#..", ".#++++#.", ".######.", "########", "########"],
  north: ["...##...", "..#++#..", ".#+##+#.", "#+####+#", ".#+##+#.", "..#++#..", "...##...", "........"],
};
const canvasOf = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; c.setAttribute("data-pp-px", "aus"); const g = c.getContext("2d"); g.imageSmoothingEnabled = false; return [c, g]; };
const px = (g, x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w || 1, h || 1); };
const icon = (g, r, ox, oy, on) => { const P = ICON[r] || ICON.town; for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const ch = P[y][x]; if (ch === "#") px(g, ox + x, oy + y, 1, 1, on ? C.ink : C.paperD); else if (ch === "+") px(g, ox + x, oy + y, 1, 1, on ? C.inkL : C.paper); } };
// Kartenrahmen 16 × 20 (Stempel im Pass): gestempelt violett mit Symbol, leer gepunktet
const frameCanvas = (r, on) => { const [c, g] = canvasOf(16, 20); px(g, 0, 0, 16, 20, C.paper);
  if (on) { px(g, 1, 0, 14, 1, C.ink); px(g, 1, 19, 14, 1, C.ink); px(g, 0, 1, 1, 18, C.ink); px(g, 15, 1, 1, 18, C.ink); px(g, 2, 2, 12, 1, C.ink); px(g, 2, 13, 12, 1, C.ink); px(g, 2, 2, 1, 12, C.ink); px(g, 13, 2, 1, 12, C.ink);
    icon(g, r, 4, 4, true); px(g, 3, 15, 10, 1, C.inkL); px(g, 4, 17, 8, 1, C.inkL); }
  else { for (let x = 1; x < 15; x += 2) { px(g, x, 0, 1, 1, C.paperD); px(g, x, 19, 1, 1, C.paperD); } for (let y = 1; y < 19; y += 2) { px(g, 0, y, 1, 1, C.paperD); px(g, 15, y, 1, 1, C.paperD); } icon(g, r, 4, 6, false); }
  return c; };
// Stempel 16 × 16 für die Meldung (Toast: 64 px = ×4)
const stampCanvas = (r) => { const [c, g] = canvasOf(16, 16); px(g, 2, 1, 12, 14, C.paper); px(g, 3, 1, 10, 1, C.ink); px(g, 3, 14, 10, 1, C.ink); px(g, 2, 2, 1, 12, C.ink); px(g, 13, 2, 1, 12, C.ink); icon(g, r, 4, 4, true); return c; };

// ═══════════ Stempel-Häuschen: selbst stempeln (Spielgestalter 6.12.2026) ═══════════
// „Die Orte, die Stempel geben, sollten optisch zu identifizieren sein (z. B. kleine Booths, bei denen man sich selbst bedienen kann),
// und man bekommt den Stempel durch Interaktion damit.“ Kein Stempeln beim Betreten mehr. An jedem Stempelort steht ein Häuschen:
// Pult mit Satteldach in der Farbe der Region (ROOF), Aushang mit violettem Stempelbild, violettes Stempelkissen, Stempel an der Kette.
// Davor stehen und Aktion (Leertaste / Klick auf die Stelle) → TR.booth(id): mit Pass und ungestempelt beim allerersten Stempel ein
// kurzer Ablauf über der Karte (TR.stampAnim: Rowans Hand drückt den Stempel aufs Kissen und in den Pass; Ton bei jedem Schritt),
// danach nur Ton und Meldung mit Stempelbild; ohne Pass
// bzw. schon gestempelt ein Satz in der Kartentextbox (CMAP.say). Alte Spielstände: S.pass.st bleibt, wie es ist.
// Technik: window.ppWorldPatches (_tail.html, vor CalderaMap.create) trägt die Sprites (eigene Leinwand in ometa[11], Nachtfassung in
// ometaP[4]) und je Ort ein Objekt samt gesperrter Fußzelle in die Weltdaten ein – so bleibt das Häuschen auch in Karten, die andere
// Dateien zur Laufzeit neu setzen (Werft: leere Helling). Die Stelle davor liefert window.ppSpotProviders; ihr Karo (über dem Dach)
// blinkt von weitem nur, solange der Ort mit Pass noch ungestempelt ist, sonst erst aus der Nähe.
// BOOTH: Ort → [Karte, Zelle x, Zelle y] der Fußzelle. Häuschen stehen NUR auf Außenkarten (Vorgabe des Spielgestalters, nie in
// Innenräumen): Orte mit eigenem Raum haben ihres draußen neben der Haustür, Orte im Freien am Ortspunkt. Jede Zelle per Skript geprüft: begehbar, nicht
// auf/vor Türen, nicht auf Stellen oder Figurenplätzen anderer Dateien, Zelle davor frei und erreichbar, zerschneidet keinen Weg.
// Pixelgenau nachgeprüft (8.12.2026, Kollision der Engine): w_church stand auf dem einreihigen Weg vor der Kirche und schnitt ihn
// durch; jetzt am Fuß der Kirchentreppe.
// Neuer Stempelort → hier eine Zelle eintragen (ohne Eintrag gibt es kein Häuschen und damit keinen Stempel).
const BOOTH = {
  spectral_lobby: ["spectral", 35, 30], great_arena: ["campus_west", 37, 40], quad: ["campus_core", 29, 29], theatre: ["campus_east", 33, 36],
  pool: ["campus_sw", 41, 11], commons_beach: ["commons", 51, 26], main_gate: ["gate", 37, 14], w_bandstand: ["south_walk", 28, 20],
  w_cliff_lookout: ["cliff_walk", 20, 8], w_headland_light: ["headland", 31, 18], w_breakwater_end: ["breakwater", 37, 27],
  main_street: ["town_north", 34, 26], harbor: ["harbour", 40, 33], w_toll_bridge: ["toll_bridge", 44, 19], w_well_court: ["old_lanes", 24, 35],
  w_church: ["church_hill", 42, 26], w_terrace_view: ["terraces", 60, 16], w_market: ["market", 36, 25], w_slip: ["shipyard", 15, 39],
  w_net_green: ["fishers_row", 25, 35], beach_cove: ["tide", 45, 29], lighthouse: ["lighthouse", 40, 23], w_cove_boatshed: ["cove_path", 18, 37],
  w_spit_wreck: ["spit", 25, 33], w_gate_hill: ["harbor_road", 31, 23], w_bay_chapel: ["ferry_bay", 24, 22], w_bird_hide: ["saltings", 52, 37],
  w_windmill: ["fields", 52, 20], w_point_wreck: ["point_road", 24, 23], umbra_house: ["umbra", 18, 21], jungle_trail: ["jungle", 18, 35],
  w_shepherd_shelter: ["high_meadow", 21, 22], w_pine_chapel: ["pine_stair", 26, 26], w_ranger_lodge: ["foothills", 16, 18],
  waterfall: ["falls", 32, 22], orchard: ["orchard", 9, 12], w_stone_bridge: ["river_run", 23, 20], w_beekeeper: ["honey_hollow", 24, 21],
  w_planter_house: ["plantation", 26, 39], radio_tower: ["radio", 37, 23], ruins_field: ["ruins", 36, 40], sea_cave: ["sea_cave", 27, 22],
  w_stacks_view: ["gull_stacks", 22, 23], w_pines_lodge: ["pine_cliffs", 24, 33], w_signal_tower: ["signal_ridge", 27, 32],
  w_survey_camp: ["far_gorge", 14, 20], volcano_rim: ["caldera", 38, 35], old_print_works: ["print_works", 37, 20], w_refuge: ["ash_fields", 28, 21],
  w_works_gatehouse: ["works_road", 48, 25], w_flow_edge: ["black_flow", 28, 23], w_quarry_pit: ["quarry", 37, 26],
  north_shore: ["north_shore", 37, 23], crater: ["crater", 37, 33], w_sulfur_pools: ["fumaroles", 21, 24], w_stair_rest: ["storm_stair", 28, 21],
};
// Häuschen 16 × 35 Kartenpixel (eine Zelle breit, ragt 19 px in die Zelle dahinter; Wimpel links, damit Dach und Wimpel auch über
// Rowans Kopf sichtbar bleiben, wenn er davor steht): R/r/Q Dach (Farbe der Region), w/W/d Holz, p Aushang, v/V Tinte (Wimpel,
// Kissen), L/l Pult, c/C Kette und Wimpelstange, n Griff, g Messingschild
const BOOTH_ART = [
  "....k...........", "kkkkC...........", "kVvvC...........", "kvvvC...........", "kkkkC...........", "....C...........", "....C...........",
  "....C..kk.......", "....C.krRk......", "....CkrRRRk.....", "....krRppRRk....", "...krRpvvpRRk...", "..krRRpvvpRQRk..", ".krRQRRppRRRQRk.",
  "kQQQQQQQQQQQQQQk", ".kkkkkkkkkkkkkk.", ".kwddddddddddwk.", ".kwWWWWWWWWWWwk.", ".kwWkkkkkkWWcwk.", ".kwWkppppkWWCwk.", ".kwWkpvVpkWWcwk.",
  ".kwWkpvvpkWWCwk.", ".kwWkppppkWWcwk.", ".kwWkkkkkkWWCwk.", ".kwWWWWWWWWWcwk.", "kkkkkkkkkkkkCkkk", "kLLLLLLLLLLLcLLk", "kLkkkkkLLLLnnLLk",
  "kLkvVvkLLLkWWkLk", "kLkkkkkLLLkvvkLk", "kllllllllllllllk", "kWwwwwwwwwwwwwWk", "kWwwwwkggkwwwwWk", "kWwwwwwwwwwwwwWk", "kkkkkkkkkkkkkkkk"];
const BOOTH_COL = { k: "#12101f", w: "#9d612f", W: "#6e4421", d: "#27180c", p: "#ebdcc1", v: "#7e41ba", V: "#b278ed", L: "#e0c085", l: "#b29466",
  c: "#7e7d9b", C: "#59606e", n: "#b06746", g: "#fbc86a" };
const ROOF = { academy: ["#405f8c", "#89abdc", "#2d4362"], town: ["#b5171c", "#e94e53", "#6a1c14"], coast: ["#07aec5", "#7ce9dc", "#1788bd"],
  heights: ["#3a5a25", "#5b9438", "#18300a"], falls: ["#3b9159", "#5bbd7e", "#1a4128"], ridge: ["#59606e", "#9aa3b6", "#3e3e51"],
  caldera: ["#cf5f00", "#f29a3e", "#7d3911"], north: ["#77c8ee", "#e5f5fa", "#2d4362"] };
// Nacht (Phase 4): Farbe für Farbe wie die Nachtblätter der Karte (objects_p4.png gegen objects.png gemessen), auf die Palette gerastet
const NIGHT = { "#12101f": "#170b28", "#9d612f": "#3e3e51", "#6e4421": "#282834", "#27180c": "#12101f", "#ebdcc1": "#7e7d9b", "#7e41ba": "#47117e",
  "#b278ed": "#50008c", "#e0c085": "#686868", "#b29466": "#535353", "#7e7d9b": "#2b457e", "#59606e": "#223962", "#b06746": "#3e3e51", "#fbc86a": "#686868",
  "#405f8c": "#14285a", "#89abdc": "#2f539d", "#2d4362": "#14285a", "#b5171c": "#19062d", "#e94e53": "#291f3d", "#6a1c14": "#1a1a2e",
  "#07aec5": "#405f8c", "#7ce9dc": "#1788bd", "#1788bd": "#2f539d", "#3a5a25": "#323232", "#5b9438": "#29663f", "#18300a": "#222222",
  "#3b9159": "#1a4128", "#5bbd7e": "#29663f", "#1a4128": "#282834", "#9aa3b6": "#2b457e", "#3e3e51": "#14285a", "#cf5f00": "#5a3c14",
  "#f29a3e": "#6b4a2a", "#7d3911": "#323232", "#77c8ee": "#2f539d", "#e5f5fa": "#405f8c" };
const boothCanvas = (r, night) => {
  const [c, g] = canvasOf(16, BOOTH_ART.length), R = ROOF[r] || ROOF.town, col = Object.assign({}, BOOTH_COL, { R: R[0], r: R[1], Q: R[2] });
  BOOTH_ART.forEach((row, y) => { for (let x = 0; x < 16; x++) { const h = col[row[x]]; if (h) px(g, x, y, 1, 1, night ? (NIGHT[h] || h) : h); } });
  return c;
};
const blk = { dec: (v) => typeof v === "string" ? Uint8Array.from(atob(v), (ch) => ch.charCodeAt(0)) : Uint8Array.from(v),
  enc: (a) => { let t = ""; for (let i = 0; i < a.length; i++) t += String.fromCharCode(a[i]); return btoa(t); } };
// Weltdaten ergänzen (einmal, vor dem Start der Engine): Sprites stampbooth_<Region>, Objekte, gesperrte Fußzellen
TR.patchWorld = (D) => {
  if (!D || !D.maps || !D.names || !D.ometa || D.__booths) return D; D.__booths = true;
  const idx = {};
  for (const r of RIDS) {
    idx[r] = D.names.length; D.names.push("stampbooth_" + r); D.ometa.push([0, 0, 16, BOOTH_ART.length, 1, 1, 0, 0, 8, null, null, boothCanvas(r, false)]);
    if (D.ometaP && D.ometaP[4]) D.ometaP[4][idx[r]] = [0, 0, 16, BOOTH_ART.length, 1, 1, 0, 0, 8, null, null, boothCanvas(r, true)];
  }
  for (const [id, [mid, tx, ty]] of Object.entries(BOOTH)) {
    const m = D.maps[mid], r = REG[id]; if (!m || !r || !Array.isArray(m.objs)) continue;
    m.objs.push([idx[r], tx * 16 + 8, ty * 16 + 16]);
    const B = blk.dec(m.block); B[ty * m.w + tx] = 1; m.block = typeof m.block === "string" ? blk.enc(B) : B;
  }
  return D;
};
TR.booths = BOOTH;

// Stempeln: Pass ändern (sofort beim Aufsetzen, damit ein Abbruch nichts verliert), Meldung mit Stempelbild, volle Seite / volles Heft
const stampNow = (id) => {
  const g = G(); if (!g || !g.S || isStamped(g.S, id)) return;
  mutate(s => { initPass(s).st[id] = s.day; });
  const r = REG[id], n = countIn(g.S, r), tot = BYREG[r].length;
  try { const el = toast("stamp", "Stamped: " + esc(placeName(id)), esc(regName(r) + " · " + n + " / " + tot)); if (el) el.insertBefore(stampCanvas(r), el.firstChild); } catch (e) {}
  if (n >= tot && !paid(g.S, r)) setTimeout(() => { try { sfx("ping", .5); toast("up", "Page complete: " + esc(regShort(r)), "Show your Island Pass to Petra at the Town Hall."); } catch (e) {} }, 1200);
  if (countAll(g.S) >= ALL.length) setTimeout(() => { try { sfx("victory"); toast("up", "Island Pass complete", "Every place on Caldera Key. Petra will want to see this."); } catch (e) {} }, 2600);
};
// Aktion am Häuschen
let stamping = false;
TR.booth = (id) => {
  const g = G(); if (!g || !g.S || g.busy || stamping || !REG[id]) return;
  const s = g.S, title = "Stamp booth · " + placeName(id);
  const line = (t) => { try { g.CMAP.say(title, t, true); } catch (e) {} };
  if (!F("pass_got")(s)) return line("A card on the booth reads ISLAND PASS HOLDERS. You need a pass first: Petra Nyqvist issues them at the Town Hall on the Market Square.");
  if (isStamped(s, id)) return line("The " + placeName(id) + " frame in your pass is already violet. One stamp per place. Petra would notice a second.");
  // Der Ablauf über der Karte nur beim allerersten Stempel (Spielgestalter 6.12.2026: „bei 105 Stempeln wird die sonst sehr schnell
  // sehr ätzend“); danach nur das Aufsetzen als Ton und die Meldung mit dem Stempelbild.
  if (countAll(s) > 0) { snd("draw", .2, .8); snd("heavy_impact", .24, 1.6, 120); snd("ui_click", .28, .7, 180); stampNow(id); try { refresh(); } catch (e) {} return; }
  stamping = true;
  TR.stampAnim(id).catch((e) => { console.error("[Reise] Stempel:", e); stampNow(id); }).then(() => { stamping = false; try { refresh(); } catch (e) {} });
};
// Ablauf über der Karte (nur der erste Stempel): 128 × 60 Zellen, Zelle = Kartenpixel (wie die Heroes auf der Karte), 30 Bilder/s,
// ganze Pixel. Rowans Hand (Ärmel von oben) nimmt den Stempel an der Kette, drückt ihn aufs Kissen, dann über dem leeren Rahmen in
// den Pass. Licht von links oben: Tischplatte mit Dielen, Maserung und Bayer-Randabdunklung; Blechdose mit Kanten-Glanz und Filz im
// Raster; Pass mit Ledereinband, Seitenschnitt und gerasterter Falz-Schattierung; Stempel mit gedrechseltem Knauf, Messingring und
// Gummi (trocken grau, nach dem Kissen violett); Hand mit Licht-, Schatten- und Knöchelpixeln; Schlagschatten des Stempels, der beim
// Absenken kleiner und dichter wird; Delle im Filz, Staubstoß beim Aufsetzen, nasse Tinte glänzt nach und trocknet stufenweise.
// Hintergrund wird einmal in eine Leinwand gebacken (Farbe je Zelle gemerkt, damit Schatten die richtige dunklere Stufe finden).
// Töne: Abnehmen (draw), Kissen (ui_click tief + discard), Hinüberführen (shuffle leise), Aufsetzen (heavy_impact), Heben (draw),
// Schließen (placement).
const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
const dith = (x, y, lv) => BAYER[y & 3][x & 3] < lv;
const SA = { ink: "#12101f", deskL: "#f7e0b5", desk: "#e0c085", deskD: "#b29466", deskDD: "#886c44", grain: "#ccb799",
  tinL: "#a5b0c0", tin: "#7e7d9b", tinD: "#59606e", tinDD: "#3e3e51", feltL: "#b278ed", felt: "#7e41ba", feltD: "#58238c", feltDD: "#47117e",
  paperL: "#fff8e8", paper: "#ebdcc1", paperD: "#ccb799", paperDD: "#a89370", coverL: "#b5171c", cover: "#6a1c14", coverD: "#3a0000", stitch: "#fbc86a",
  knobL: "#ca874e", knob: "#b06746", knobD: "#7d3911", woodL: "#ca874e", wood: "#9d612f", woodD: "#6e4421", brassL: "#fbc86a", brass: "#d1a148", brassD: "#8b5b04",
  rubber: "#3e3e51", rubberL: "#59606e", skinL: "#f4ae64", skin: "#c7855b", skinD: "#8e503a", skinDD: "#68332a",
  slvL: "#4e77ca", slv: "#405f8c", slvD: "#2d4362", cuffD: "#ccb799", chainL: "#a5b0c0", chainD: "#59606e" };
// eine Stufe dunkler (Schlagschatten, Delle)
const SA_DARK = { "#f7e0b5": "#e0c085", "#e0c085": "#b29466", "#b29466": "#886c44", "#886c44": "#6e4421", "#ccb799": "#a89370", "#a89370": "#886c44",
  "#fff8e8": "#ebdcc1", "#ebdcc1": "#ccb799", "#b278ed": "#7e41ba", "#7e41ba": "#58238c", "#58238c": "#47117e", "#47117e": "#12101f",
  "#a5b0c0": "#7e7d9b", "#7e7d9b": "#59606e", "#59606e": "#3e3e51", "#3e3e51": "#12101f", "#b5171c": "#6a1c14", "#6a1c14": "#3a0000", "#fbc86a": "#d1a148" };
TR.stampAnim = (id) => new Promise((resolve) => {
  const r = REG[id], o = hasDOM && document.getElementById("overlay");
  if (!o) { stampNow(id); return resolve(); }
  ensureCss();
  const CW = 128, CH = 60, FR = 100, HIT = 33;
  let cell = 3; try { const mc = document.querySelector("#mapRoot canvas"); if (mc && mc.width) cell = Math.round(mc.getBoundingClientRect().width / mc.width); } catch (e) {}
  cell = Math.max(2, Math.min(cell || 3, Math.floor((Math.max(innerWidth, 320) - 80) / CW)));
  const nm = placeName(id);
  o.hidden = false;
  o.innerHTML = "<div class=\"ppPass ppStamp\"><h2>" + e_(nm) + "</h2><div id=\"ppStampCv\"></div><p id=\"ppStampTx\">Your first stamp. You take the stamp off its hook, press it into the violet pad and square it over the empty frame for " + e_(nm) + ".</p><p><button id=\"ovok\">Close</button></p></div>";
  const [c, g] = canvasOf(CW, CH);
  c.style.cssText = "display:block;margin:0 auto 8px;image-rendering:pixelated;cursor:pointer;width:" + CW * cell + "px;height:" + CH * cell + "px;box-shadow:0 0 0 3px #12101f,0 0 0 6px #a89370,0 0 0 9px #12101f";
  document.getElementById("ppStampCv").appendChild(c);
  const others = BYREG[r].filter(x => x !== id).slice(0, 2), S0 = G().S;
  const fr = { on: frameCanvas(r, true), off: frameCanvas(r, false) };
  const PAD = [10, 30, 32, 18], BOOK = [58, 3, 68, 54], FOLD = 91, TGT = [100, 18];
  // ── Hintergrund einmal backen: Zellfarben in buf, dann als Leinwand ──
  const buf = new Array(CW * CH).fill(SA.desk);
  const P = (x, y, col) => { if (x >= 0 && y >= 0 && x < CW && y < CH) buf[y * CW + x] = col; };
  const R_ = (x, y, w, h, col) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, col); };
  const at_ = (x, y) => buf[Math.max(0, Math.min(CH - 1, y)) * CW + Math.max(0, Math.min(CW - 1, x))];
  // Tisch: Dielen (Lichtkante oben, Fuge, Schattenzeile), Maserung als Wellenlinien, Astlöcher, Randabdunklung im Raster
  for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) {
    const py = y % 16;
    let col = SA.desk;
    if (py === 0) col = SA.deskDD; else if (py === 1) col = SA.deskD; else if (py === 2) col = SA.deskL;
    else { const w = Math.round(Math.sin((x + (y >> 4) * 23) / 7) * 1.6); if ((py + w) % 5 === 0 && (x * 7 + y * 3) % 11 > 2) col = SA.grain; }
    const ex = Math.min(x, CW - 1 - x), ey = Math.min(y, CH - 1 - y), e = Math.min(ex * 1.0, ey * 1.6);
    if (e < 10 && col !== SA.deskDD && dith(x, y, Math.round((10 - e) * 1.2))) col = SA_DARK[col] || col;
    buf[y * CW + x] = col;
  }
  for (const [kx, ky] of [[44, 8], [24, 52], [116, 58]]) { R_(kx - 1, ky, 4, 1, SA.deskD); R_(kx, ky - 1, 2, 3, SA.deskD); P(kx, ky, SA.deskDD); P(kx + 1, ky, SA.deskDD); }
  // Schlagschatten (Licht von links oben): Dose und Pass werfen nach rechts unten, im Raster
  const castShadow = (x, y, w, h, off) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const X = x + off + i, Y = y + off + j; if (dith(X, Y, 10)) P(X, Y, SA_DARK[at_(X, Y)] || at_(X, Y)); } };
  castShadow(PAD[0], PAD[1], PAD[2], PAD[3], 2); castShadow(BOOK[0], BOOK[1], BOOK[2], BOOK[3], 2);
  // Blechdose: Umriss, Rand mit Glanz links/oben und Schatten rechts/unten, innere Lippe, Filz im Raster mit Glanzfleck links oben
  { const [x, y, w, h] = PAD;
    R_(x, y, w, h, SA.ink); R_(x + 1, y + 1, w - 2, h - 2, SA.tin);
    R_(x + 1, y + 1, w - 2, 1, SA.tinL); R_(x + 1, y + 1, 1, h - 2, SA.tinL); R_(x + 1, y + h - 2, w - 2, 1, SA.tinD); R_(x + w - 2, y + 1, 1, h - 2, SA.tinD);
    P(x + 2, y + 2, SA.paperL); P(x + 3, y + 2, SA.tinL);
    R_(x + 2, y + 2, w - 4, h - 4, SA.tinDD); R_(x + 3, y + 3, w - 6, h - 6, SA.felt);
    for (let j = 0; j < h - 6; j++) for (let i = 0; i < w - 6; i++) { const X = x + 3 + i, Y = y + 3 + j, d = i + j;
      if (j === 0 || i === 0) { if (dith(X, Y, 12)) P(X, Y, SA.feltDD); continue; }
      const tt = (i + j * 1.6) / (w - 6 + (h - 6) * 1.6), hsh = ((X * 73856093) ^ (Y * 19349663)) >>> 0;
      if (tt < .3 && dith(X, Y, Math.round((.3 - tt) * 40))) P(X, Y, SA.feltL);
      else if (tt > .55 && dith(X, Y, Math.round((tt - .55) * 26))) P(X, Y, SA.feltD);
      else if (hsh % 23 === 0) P(X, Y, tt < .5 ? SA.feltD : SA.feltL); } }
  // Pass: Ledereinband mit Glanzkante und Goldsteppung, zwei Seiten, Seitenschnitt unten/rechts, Falz zur Mitte gerastert dunkler
  { const [x, y, w, h] = BOOK;
    R_(x, y, w, h, SA.ink); R_(x + 1, y + 1, w - 2, h - 2, SA.cover); R_(x + 1, y + 1, w - 2, 1, SA.coverL); R_(x + 1, y + 1, 1, h - 2, SA.coverL); R_(x + 1, y + h - 2, w - 2, 1, SA.coverD);
    for (let i = x + 3; i < x + w - 3; i += 2) { P(i, y + 2, SA.stitch); P(i, y + h - 3, SA.brass); }
    R_(x + 3, y + 3, w - 6, h - 6, SA.paper);
    for (let i = 0; i < w - 6; i++) { P(x + 3 + i, y + h - 4, SA.paperDD); if (i % 3) P(x + 3 + i, y + h - 5, SA.paperD); }   // Seitenschnitt
    R_(x + w - 4, y + 3, 1, h - 6, SA.paperD);
    for (let yy = y + 3; yy < y + h - 5; yy++) for (let xx = x + 3; xx < x + w - 4; xx++) {
      const d = Math.abs(xx - (FOLD + .5));
      if (d < 1) P(xx, yy, SA.paperDD); else if (d < 3) P(xx, yy, dith(xx, yy, 12) ? SA.paperD : SA.paper); else if (d < 6 && dith(xx, yy, 6)) P(xx, yy, SA.paperD);
      else if (xx < x + 9 && yy < y + 9 && dith(xx, yy, 9 - Math.max(xx - x - 3, yy - y - 3))) P(xx, yy, SA.paperL);
    }
    R_(63, 7, 20, 1, SA.paperD); R_(63, 9, 12, 1, SA.paperD); R_(96, 7, 24, 1, SA.paperD); R_(96, 9, 14, 1, SA.paperD);
    for (const nx of [64, 120]) { P(nx, 51, SA.paperDD); P(nx + 1, 51, SA.paperDD); } }
  const [bg, bgx] = canvasOf(CW, CH);
  { const im = bgx.createImageData(CW, CH); for (let i = 0; i < buf.length; i++) { const h = buf[i]; im.data[i * 4] = parseInt(h.slice(1, 3), 16); im.data[i * 4 + 1] = parseInt(h.slice(3, 5), 16); im.data[i * 4 + 2] = parseInt(h.slice(5, 7), 16); im.data[i * 4 + 3] = 255; } bgx.putImageData(im, 0, 0);
    others.forEach((x, i) => bgx.drawImage(isStamped(S0, x) ? fr.on : fr.off, 67, 12 + i * 22)); }
  const q = (x, y, w, h, col) => px(g, x, y, w, h, col);
  // Schatten auf den Hintergrund werfen: dunklere Stufe der gebackenen Zelle, im Raster (lv von 16)
  const shade = (x, y, w, h, lv) => { x = Math.round(x); y = Math.round(y); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const X = x + i, Y = y + j; if (X < 0 || Y < 0 || X >= CW || Y >= CH || !dith(X, Y, lv)) continue; const b = at_(X, Y); q(X, Y, 1, 1, SA_DARK[b] || b); } };
  // Stempel bei (sx, sy) = linke obere Ecke des Knaufs − 6; press: eine Zeile flacher; inked: Gummi violett
  const drawStamp = (sx, y0, inked) => {
    // Knauf (gedrechselt): Umriss, Rundung mit Glanz links oben, Schatten rechts unten
    q(sx + 7, y0, 6, 1, SA.ink); q(sx + 6, y0 + 1, 8, 3, SA.ink); q(sx + 7, y0 + 4, 6, 1, SA.ink);
    q(sx + 7, y0 + 1, 6, 3, SA.knob); q(sx + 7, y0 + 1, 3, 1, SA.knobL); q(sx + 7, y0 + 2, 1, 1, SA.knobL); q(sx + 8, y0 + 1, 1, 1, SA.paperL);
    q(sx + 12, y0 + 2, 1, 2, SA.knobD); q(sx + 9, y0 + 3, 4, 1, SA.knobD);
    // Hals
    q(sx + 8, y0 + 5, 4, 5, SA.ink); q(sx + 9, y0 + 5, 2, 5, SA.wood); q(sx + 9, y0 + 5, 1, 5, SA.woodL); q(sx + 8, y0 + 8, 4, 1, SA.ink);
    // Block: Oberseite hell, Front mit Maserung, Messingring, Gummi
    q(sx, y0 + 10, 20, 6, SA.ink);
    q(sx + 1, y0 + 11, 18, 1, SA.woodL); q(sx + 1, y0 + 12, 18, 1, SA.wood);
    for (let i = 2; i < 18; i += 5) q(sx + i, y0 + 12, 2, 1, SA.woodD);
    q(sx + 18, y0 + 11, 1, 2, SA.woodD);
    q(sx + 1, y0 + 13, 18, 1, SA.brass); q(sx + 1, y0 + 13, 5, 1, SA.brassL); q(sx + 15, y0 + 13, 4, 1, SA.brassD);
    q(sx + 1, y0 + 14, 18, 1, inked ? SA.felt : SA.rubber);
    for (let i = 1; i < 19; i++) if (dith(i, y0, inked ? 5 : 4)) q(sx + i, y0 + 14, 1, 1, inked ? SA.feltL : SA.rubberL);
  };
  // Hand von oben um den Knauf: Ärmel mit Falten, Manschette, Faust mit Daumen, Fingerkerben und Knöcheln
  const drawHand = (sx, hy) => {
    if (hy > -2) { q(sx + 5, -2, 10, hy + 1, SA.ink); q(sx + 6, -2, 8, hy, SA.slv); q(sx + 6, -2, 2, hy, SA.slvL); q(sx + 12, -2, 2, hy, SA.slvD);
      for (let y = 0; y < hy - 2; y += 4) { q(sx + 9, y, 2, 1, SA.slvD); q(sx + 8, y + 1, 1, 1, SA.slvD); }
      q(sx + 6, hy - 2, 8, 2, SA.paper); q(sx + 6, hy - 1, 8, 1, SA.cuffD); q(sx + 6, hy - 2, 2, 1, SA.paperL); }
    q(sx + 4, hy, 12, 8, SA.ink); q(sx + 3, hy + 1, 14, 6, SA.ink);
    q(sx + 4, hy + 1, 12, 6, SA.skin); q(sx + 4, hy + 1, 12, 1, SA.skinL); q(sx + 4, hy + 2, 1, 4, SA.skinL);
    q(sx + 4, hy + 6, 12, 1, SA.skinD); q(sx + 15, hy + 2, 1, 5, SA.skinD);
    q(sx + 3, hy + 3, 2, 1, SA.ink); q(sx + 2, hy + 4, 1, 2, SA.ink); q(sx + 3, hy + 6, 2, 1, SA.ink); q(sx + 3, hy + 4, 2, 2, SA.skin); q(sx + 3, hy + 4, 1, 1, SA.skinL);       // Daumen
    for (const fx of [7, 10, 13]) { q(sx + fx, hy + 4, 1, 3, SA.skinDD); q(sx + fx - 1, hy + 3, 1, 1, SA.skinL); }
  };
  // Weg des Stempels: [Bild, x, y] Stützpunkte, dazwischen in ganzen Pixeln
  const PATH = [[0, 16, -22], [6, 16, 25], [10, 16, 25], [16, 16, 2], [28, 98, 2], [HIT, 98, 23], [44, 98, 23], [52, 98, -24], [FR, 98, -24]];
  const at = (f) => { for (let i = 1; i < PATH.length; i++) if (f <= PATH[i][0]) { const a = PATH[i - 1], b = PATH[i], k = (f - a[0]) / Math.max(1, b[0] - a[0]); return [Math.round(a[1] + (b[1] - a[1]) * k), Math.round(a[2] + (b[2] - a[2]) * k)]; } return [98, -24]; };
  // Tropfen nasser Tinte auf dem frischen Stempel (glänzt, trocknet in Stufen)
  const WET = [[3, 4], [9, 3], [12, 8], [5, 10], [10, 12], [2, 15], [13, 15], [7, 6]];
  // Fehlstellen im Abdruck (Gummi nimmt nicht überall Tinte): feste Auswahl der Tintenpixel des gestempelten Rahmens
  const GAPS = []; try { const d = fr.on.getContext("2d").getImageData(0, 0, 16, 20).data;
    for (let y = 0; y < 20; y++) for (let x = 0; x < 16; x++) { const i = (y * 16 + x) * 4; if (d[i] === 0x7e && d[i + 1] === 0x41 && ((((x + 3) * 73856093) ^ ((y + 5) * 19349663)) >>> 0) % 7 === 0) GAPS.push([x, y]); } } catch (e) {}
  const scene = (f, sx, sy, press, shake) => {
    const dx = shake ? (f % 2 ? 1 : -1) : 0, done = f >= 44;
    g.drawImage(bg, 0, 0);
    if (dx) { g.drawImage(bg, BOOK[0] - 2, 0, BOOK[2] + 4, CH, BOOK[0] - 2 + dx, 0, BOOK[2] + 4, CH); }
    // Zielrahmen; nach dem Abheben glänzt die Tinte und trocknet (alle 4 Bilder ein Tropfen weniger)
    g.drawImage(done ? fr.on : fr.off, TGT[0] + dx, TGT[1]);
    if (done) for (const [gx, gy] of GAPS) q(TGT[0] + dx + gx, TGT[1] + gy, 1, 1, SA.paperD);
    if (done) { const n = Math.max(0, WET.length - Math.floor((f - 44) / 4)); for (let i = 0; i < n; i++) q(TGT[0] + dx + WET[i][0], TGT[1] + WET[i][1], 1, 1, SA.feltL); }
    // Delle im Filz nach dem Eindrücken, wird in Stufen flacher
    if (f >= 6 && f < 26) { const lv = f < 10 ? 14 : Math.max(0, 14 - (f - 10)); shade(17, 34, 18, 9, lv); }
    const y0 = sy + (press ? 1 : 0), ground = sx < 50 ? 40 : 39, hgt = Math.max(0, ground - (y0 + 15));
    // Schlagschatten: je höher der Stempel, desto weiter nach rechts unten, kleiner und lichter
    { const off = Math.round(hgt / 4), w = Math.max(8, 20 - Math.round(hgt / 3)); shade(sx + ((20 - w) >> 1) + off, ground - 1 + Math.min(3, off >> 1), w | 0, 2, hgt > 14 ? 6 : hgt > 4 ? 10 : 16); }
    // Kette vom oberen Rand zum Griff: Glieder abwechselnd quer (hell) und hochkant (dunkel)
    const kx = sx + 10, ky = sy, ax = 50, steps = Math.max(1, Math.round(Math.hypot(kx - ax, ky) / 2));
    for (let i = 0; i <= steps; i++) { const X = Math.round(ax + (kx - ax) * i / steps), Y = Math.round(ky * i / steps) - 1; if (i % 2) q(X, Y, 1, 1, SA.chainD); else { q(X, Y, 2, 1, SA.chainL); } }
    drawStamp(sx, y0, f >= 8);
    drawHand(sx, y0 - 2);
    // Staubstoß beim Aufsetzen: Körnchen fliegen in ganzen Pixeln seitlich weg (4 Stufen)
    if (f >= HIT && f < HIT + 6) { const k = f - HIT, yb = y0 + 15;
      for (const sgn of [-1, 1]) { const bx = sgn < 0 ? sx - 1 : sx + 20; q(bx + sgn * k * 2, yb - (k >> 1), 1, 1, SA.paperL); q(bx + sgn * (k * 2 + 2), yb - 1 - (k >> 1), 1, 1, k < 3 ? SA.paperL : SA.paperD); if (k < 3) q(bx + sgn * (k + 1), yb - 2 - k, 1, 1, SA.paper); } }
    if (f >= 6 && f < 9) { for (const [ox, oy] of [[-2, 1], [21, 1], [-3, -1], [22, -1]]) q(sx + ox - (f - 6) * Math.sign(ox), y0 + 14 + oy - (f - 6), 1, 1, SA.feltL); }
  };
  let done = false, hit = false, last = -1; const t0 = performance.now();
  const doHit = () => { if (hit) return; hit = true; stampNow(id);
    const s = G().S, n = countIn(s, r), tot = BYREG[r].length, tx = document.getElementById("ppStampTx");
    if (tx) tx.textContent = "THUNK. " + nm + " is in your pass: " + regName(r) + ", " + n + " / " + tot + ". From now on it's just stamp and go."; };
  const finish = () => { if (done) return; done = true; doHit(); document.removeEventListener("keydown", key, true); snd("placement", .3, 1.1); o.hidden = true; o.innerHTML = ""; resolve(); };
  const key = (e) => { if (e.key === " " || e.key === "Enter" || e.key === "Escape") { e.preventDefault(); e.stopPropagation(); finish(); } };
  document.addEventListener("keydown", key, true);
  c.onclick = (e) => { e.stopPropagation(); finish(); };
  document.getElementById("ovok").onclick = finish;
  snd("draw", .25, .6);
  const frame = () => {
    if (done) return;
    const f = Math.floor((performance.now() - t0) / (1000 / 30));
    if (f >= FR) return finish();
    if (f !== last) {
      for (let k = last + 1; k <= f; k++) {                     // Töne an ihren Bildern (auch wenn ein Bild ausfällt)
        if (k === 6) { snd("ui_click", .32, .5); snd("discard", .16, 1.5, 40); }
        if (k === 16) snd("shuffle", .14, 1.4);
        if (k === HIT) { snd("heavy_impact", .26, 1.6); snd("ui_click", .3, .7, 70); doHit(); }
        if (k === 44) snd("draw", .25, .85);
      }
      last = f;
      const [sx, sy] = at(f);
      scene(f, sx, sy, (f >= 6 && f < 10) || (f >= HIT && f < 44), f >= HIT && f < HIT + 3);
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
});
// Stellen an den Häuschen
const hasDOM = typeof window !== "undefined" && typeof document !== "undefined" && !!window.addEventListener;
if (hasDOM) {
  window.ppWorldPatches = window.ppWorldPatches || []; window.ppWorldPatches.push(TR.patchWorld);
  window.ppSpotProviders = window.ppSpotProviders || [];
  window.ppSpotProviders.push(() => {
    const g = G(), s = g && g.S; if (!s) return [];
    const has = F("pass_got")(s), out = [];
    for (const [id, [map, tx, ty]] of Object.entries(BOOTH)) {
      if (!REG[id]) continue;
      const on = isStamped(s, id), live = has && !on;
      // ty − 0,5: das Karo (engine.js zeichnet es 20 px über der Stelle) steht neben dem Wimpel über dem Dach; erreichbar bleibt die
      // Stelle von vorn (auch aus der Zellmitte), von der Seite und von hinten
      out.push({ id: "stamp:" + id + (live ? "" : on ? ":on" : ":no"), label: live ? "Stamp your Island Pass" : "Stamp booth", map, tx, ty: ty - 0.5, hidden: !live, act: () => TR.booth(id) });
    }
    return out;
  });
}
// Takt: Dunstans Thema einhängen, sobald seine Szene geladen ist (früher stempelte hier der Pass beim Betreten)
const tick = () => { if (!TR._dun && G()) TR._dun = injectTopic("talk_dunstan_day2", DUN_T); };
if (hasDOM && typeof setInterval === "function") setInterval(tick, 700);
// Rückfall, solange Dunstan keine eigene Gesprächsszene hat: eine Stelle in seiner Werkstatt (shipyard__5, an der Hobelbank)
if (hasDOM) {
  window.ppSpotProviders = window.ppSpotProviders || [];
  window.ppSpotProviders.push(() => {
    const g = G(), s = g && g.S; if (!s || STORY.scenes.talk_dunstan_day2) return [];
    if (!DUN_T.opt.when(s)) return [];
    return [{ id: "lw:dunstan", label: "Ask about a cart wheel", map: "shipyard__5", tx: 5, ty: 8, act: () => conversation(async () => { await (typeof playTalk === "function" ? playTalk("lw_dunstan") : playScene("lw_dunstan", true)); }, ["dunstan"]) }];
  });
}

// ═══════════ Fenster: Inselpass und Karren ═══════════
const CSS = ".ppPass{max-width:760px}.ppPass .pp-sub{color:var(--dim);margin:0 0 8px}.ppPass .pp-tabs{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 10px}" +
  ".ppPass .pp-tabs button{padding:4px 8px}.ppPass .pp-tabs button.on{box-shadow:0 0 0 2px #12101f,0 0 0 4px #fbc86a}.ppPass .pp-tabs small{margin-left:6px;color:var(--dim)}" +
  ".ppPass .pp-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:8px;background:#ebdcc1;padding:10px;box-shadow:0 0 0 3px #a89370,0 0 0 6px #12101f}" +
  ".ppPass .pp-cell{display:flex;flex-direction:column;align-items:center;gap:2px;color:#27180c;font-size:15px;line-height:1.05;text-align:center}" +
  ".ppPass .pp-cell canvas{width:48px;height:60px;image-rendering:pixelated}.ppPass .pp-cell .d{color:#7e41ba;font-size:13px}.ppPass .pp-cell.no{color:#886c44}" +
  ".ppPass .pp-foot{margin:10px 0 0}.ppCart .pp-row{display:flex;align-items:center;gap:10px;justify-content:space-between;padding:4px 0;border-bottom:2px solid #282834}" +
  ".ppCart .pp-row .w{color:var(--dim);font-size:15px}.ppCart canvas.pp-ic{width:96px;height:48px;image-rendering:pixelated;float:right;margin:0 0 6px 10px}";
const ensureCss = () => { if (document.getElementById("ppPassCss")) return; const st = document.createElement("style"); st.id = "ppPassCss"; st.textContent = CSS; document.head.appendChild(st); };
const e_ = (t) => String(t == null ? "" : t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;" }[c]));
let passTab = null;
const passHtml = () => {
  const g = G(), s = g && g.S; if (!s || !passOf(s)) return "<p class=\"note\">You have no Island Pass yet. Petra Nyqvist issues them at the Town Hall on the Market Square.</p>";
  const p = passOf(s); if (!passTab || !BYREG[passTab]) passTab = (REG[s.location] || "town");
  let h = "<p class=\"pp-sub\">" + countAll(s) + " / " + ALL.length + " stamps · issued on day " + (p.day || 1) + " by P. Nyqvist, Town Hall" + (p.cover ? " · cover: " + e_(p.cover) : "") + "</p>";
  h += "<div class=\"pp-tabs\">" + RIDS.map(r => "<button data-pptab=\"" + r + "\" class=\"" + (r === passTab ? "on" : "") + "\">" + e_(regShort(r)) + "<small>" + countIn(s, r) + "/" + BYREG[r].length + (paid(s, r) ? " ✓" : "") + "</small></button>").join("") + "</div>";
  h += "<div class=\"pp-grid\">" + BYREG[passTab].map(id => { const on = isStamped(s, id), known = on || [id].concat(ALIAS[id] || []).some(x => (s.known || []).indexOf(x) >= 0);
    return "<div class=\"pp-cell" + (on ? "" : " no") + "\"><canvas data-ppst=\"" + (on ? 1 : 0) + "\"></canvas><span>" + (known ? e_(placeName(id)) : "· · ·") + "</span>" + (on ? "<span class=\"d\">Day " + stampDay(s, id) + "</span>" : "") + "</div>"; }).join("") + "</div>";
  const r = passTab, miss = BYREG[r].length - countIn(s, r);
  h += "<p class=\"pp-foot\">" + e_(regName(r)) + ": " + (paid(s, r) ? "page reward collected." : miss ? WORDS(miss) + " more to fill this page." : "page full. Show it to Petra at the Town Hall.") + "</p>";
  return h;
};
const bindPass = (o, redraw) => {
  o.querySelectorAll("canvas[data-ppst]").forEach(cv => { const on = cv.dataset.ppst === "1", src = frameCanvas(passTab, on), g = cv.getContext("2d"); cv.width = 16; cv.height = 20; g.imageSmoothingEnabled = false; g.drawImage(src, 0, 0); });
  o.querySelectorAll("[data-pptab]").forEach(b => b.onclick = () => { if (passTab !== b.dataset.pptab) { passTab = b.dataset.pptab; try { sfx("ui_click", .3); } catch (e) {} } redraw(); });
};
TR.openPass = (back) => {
  const g = G(); if (!g || !g.S) return; ensureCss();
  try { unlockAudio(); sfx("ui_prompt_open", .35); } catch (e) {}
  const o = document.getElementById("overlay"); o.hidden = false;
  const draw = () => { o.innerHTML = "<div class=\"ppPass\"><h2>Island Pass</h2><div id=\"pbody\">" + passHtml() + "</div><p>" + (back ? "<button id=\"ppBack\">◀ Island map</button> " : "") + "<button id=\"ovok\">Close</button></p></div>";
    bindPass(o, draw); document.getElementById("ovok").onclick = () => { o.hidden = true; o.innerHTML = ""; };
    const b = document.getElementById("ppBack"); if (b) b.onclick = () => back(); };
  draw();
};
// Karrenfenster: Lage, Fahrplan, gestempelte Ziele mit Fahrzeit
const cartIcon = () => { const [c, g] = canvasOf(32, 16); drawCart(g, 1, 2, 0, false); return c; };
TR.openCart = (back) => {
  const g = G(); if (!g || !g.S) return; ensureCss();
  try { unlockAudio(); sfx("ui_prompt_open", .35); } catch (e) {}
  const s = g.S, o = document.getElementById("overlay"); o.hidden = false;
  const why = TR.blocked(s), runs = runsOf(s.day).map(([a, b]) => hm(a) + "–" + hm(b)).join(" and ");
  let h = "<div class=\"ppCart ppPass\"><h2>Wilf's cart</h2><div id=\"pbody\"><span id=\"ppCartIc\"></span>";
  h += "<p>" + (why ? e_(why) : "Wilf and Parsnip are about. Pick a place and wave.") + "</p>";
  if (F("cart_ok")(s)) {
    h += "<p class=\"pp-sub\">Free for you. Drives 07:00–21:00, not in a thunderstorm. Delivery runs today: " + runs + ".</p>";
    const rows = []; for (const r of RIDS) for (const id of BYREG[r]) if (isStamped(s, id) && id !== s.location) { const c = TR.check(id); rows.push([r, id, c]); }
    if (!rows.length) h += "<p class=\"note\">No stamped places to ride to yet.</p>";
    let last = null;
    for (const [r, id, c] of rows) { if (r !== last) { h += "<h3>" + e_(regName(r)) + "</h3>"; last = r; }
      h += "<div class=\"pp-row\"><span>" + e_(placeName(id)) + (c.ok ? " <span class=\"w\">about " + c.min + " min</span>" : " <span class=\"w\">" + e_(c.why) + "</span>") + "</span>" + (c.ok ? "<button data-ppride=\"" + id + "\">Ride</button>" : "") + "</div>"; }
  }
  h += "</div><p>" + (back ? "<button id=\"ppBack\">◀ Island map</button> " : "") + "<button id=\"ovok\">Close</button></p></div>";
  o.innerHTML = h;
  const ic = cartIcon(); ic.className = "pp-ic"; document.getElementById("ppCartIc").appendChild(ic);
  const close = () => { o.hidden = true; o.innerHTML = ""; };
  document.getElementById("ovok").onclick = close;
  const b = document.getElementById("ppBack"); if (b) b.onclick = () => back();
  o.querySelectorAll("[data-ppride]").forEach(x => x.onclick = () => { const id = x.dataset.ppride; close(); TR.ride(id); });
};
// Knöpfe im Fenster der Inselkarte (_tail.html openMap)
TR.mapButtons = () => { const g = G(), s = g && g.S; if (!s) return ""; let h = "";
  if (passOf(s)) h += "<button id=\"trPass\">Island Pass</button> ";
  if (F("lw_heard")(s) || F("lw_start")(s) || F("cart_ok")(s)) h += "<button id=\"trCart\">Wilf's cart</button> ";
  return h; };
TR.bindMapButtons = (o, close) => {
  const back = () => { try { openMap(); } catch (e) { close(); } };
  const a = o.querySelector("#trPass"); if (a) a.onclick = () => TR.openPass(back);
  const b = o.querySelector("#trCart"); if (b) b.onclick = () => TR.openCart(back);
};
// Reiter „Pass“ in den Pockets (trinkets-ui.js, Zusatzreiter window.PPPocketsExtra)
if (hasDOM) {
  window.PPPocketsExtra = window.PPPocketsExtra || [];
  window.PPPocketsExtra.push({ id: "pass", label: "Pass", count: () => { const g = G(); return g && g.S && passOf(g.S) ? countAll(g.S) : null; },
    html: () => { ensureCss(); return "<div class=\"ppPass\">" + passHtml() + "</div>"; }, bind: (o, redraw) => bindPass(o, redraw) });
}
TR.stamps = { REG, BYREG, ALL, isStamped, countIn, countAll };

// ═══════════ Fahrt-Animation: Pixel-Leinwand über der Bühne ═══════════
// 128 × 48 Zellen; Zelle = Figurenpixel der Gesprächsbühne (pxScale), ganzzahlig; 30 Bilder/s; Klick oder Taste überspringt.
function drawCart(g, ox, oy, f, big) {
  // Ladefläche mit Plane, Kutschbock mit Wilf (Strohhut) und Rowan, Rad mit Speichen (4 Stellungen), Pony mit Trab (2 Stellungen)
  const bob = big && (f >> 2) % 2 ? 1 : 0, y0 = oy + bob;
  px(g, ox + 1, y0 + 5, 14, 4, C.wood); px(g, ox + 1, y0 + 9, 14, 1, C.woodD); px(g, ox + 2, y0 + 2, 9, 3, C.tarp); px(g, ox + 2, y0 + 2, 9, 1, C.hill);
  px(g, ox + 11, y0 + 1, 1, 2, C.straw); px(g, ox + 10, y0 + 2, 3, 1, C.straw); px(g, ox + 11, y0 + 3, 1, 2, C.skin);       // Wilf
  px(g, ox + 13, y0 + 2, 1, 1, C.hair); px(g, ox + 13, y0 + 3, 1, 2, C.skin);                                               // Rowan
  const wx = ox + 5, wy = oy + 10; px(g, wx - 1, wy - 3, 3, 1, C.rim); px(g, wx - 1, wy + 3, 3, 1, C.rim); px(g, wx - 3, wy - 1, 1, 3, C.rim); px(g, wx + 3, wy - 1, 1, 3, C.rim);
  px(g, wx - 2, wy - 2, 1, 1, C.rim); px(g, wx + 2, wy - 2, 1, 1, C.rim); px(g, wx - 2, wy + 2, 1, 1, C.rim); px(g, wx + 2, wy + 2, 1, 1, C.rim);
  const sp = (f >> 1) % 4; if (sp === 0) { px(g, wx - 2, wy, 5, 1, C.spoke); px(g, wx, wy - 2, 1, 5, C.spoke); } else if (sp === 2) { px(g, wx - 1, wy - 1, 1, 1, C.spoke); px(g, wx + 1, wy + 1, 1, 1, C.spoke); px(g, wx + 1, wy - 1, 1, 1, C.spoke); px(g, wx - 1, wy + 1, 1, 1, C.spoke); px(g, wx - 2, wy, 5, 1, C.spoke); } else { px(g, wx - 1, wy - 1, 1, 1, C.spoke); px(g, wx + 1, wy + 1, 1, 1, C.spoke); px(g, wx + 1, wy - 1, 1, 1, C.spoke); px(g, wx - 1, wy + 1, 1, 1, C.spoke); px(g, wx, wy - 2, 1, 5, C.spoke); }
  px(g, wx, wy, 1, 1, C.woodD);
  // Deichsel und Pony
  px(g, ox + 15, y0 + 7, 3, 1, C.woodD);
  const p = ox + 17, py = oy + 3; px(g, p + 1, py + 3, 9, 4, C.pony); px(g, p + 1, py + 6, 9, 1, C.ponyD); px(g, p + 8, py, 2, 4, C.pony); px(g, p + 9, py - 1, 4, 2, C.pony);
  px(g, p + 12, py, 1, 1, C.blaze); px(g, p + 8, py - 1, 1, 3, C.ponyD); px(g, p, py + 3, 1, 3, C.ponyD); px(g, p + 4, py + 3, 1, 4, C.harness); px(g, p + 10, py - 1, 1, 1, C.line);
  const tr = big ? (f >> 2) % 2 : 0;
  if (tr) { px(g, p + 1, py + 7, 1, 3, C.ponyD); px(g, p + 4, py + 7, 1, 2, C.ponyD); px(g, p + 7, py + 7, 1, 3, C.ponyD); px(g, p + 9, py + 7, 1, 2, C.ponyD); }
  else { px(g, p + 2, py + 7, 1, 2, C.ponyD); px(g, p + 3, py + 7, 1, 3, C.ponyD); px(g, p + 8, py + 7, 1, 2, C.ponyD); px(g, p + 10, py + 7, 1, 3, C.ponyD); }
}
TR.anim = () => new Promise((resolve) => {
  if (!hasDOM) return resolve();
  const CW = 128, CH = 48, FR = 96, stage = document.getElementById("cactors") || document.body, R = stage.getBoundingClientRect();
  let cell = 4; try { cell = pxScale(2); } catch (e) {}
  cell = Math.max(2, Math.min(cell, Math.floor((Math.max(R.width, 260) - 24) / CW), Math.floor((Math.max(R.height, 160) - 24) / CH) || 2));
  const [c, g] = canvasOf(CW, CH);
  c.style.cssText = "position:fixed;z-index:45;image-rendering:pixelated;width:" + CW * cell + "px;height:" + CH * cell + "px;left:" + Math.round(R.left + (R.width - CW * cell) / 2) + "px;top:" + Math.round(R.top + (R.height - CH * cell) / 2) + "px;box-shadow:0 0 0 3px #12101f,0 0 0 6px #fbc86a,0 0 0 9px #12101f;cursor:pointer";
  document.body.appendChild(c);
  const g0 = G(), m = g0 && g0.S ? g0.S.minutes : 720, dusk = m >= 1080, sky = dusk ? C.skyDusk : C.skyDay, hill = dusk ? C.hillN : C.hill, grass = C.grass, road = C.road;
  const HILL = []; for (let x = 0; x < CW * 2; x++) HILL.push(Math.round(4 + 3 * Math.sin(x / 9) + 2 * Math.sin(x / 4.3)));
  let done = false, last = -1; const t0 = performance.now();
  const finish = () => { if (done) return; done = true; c.remove(); document.removeEventListener("keydown", key, true); snd("placement", .45, .9); resolve(); };
  const key = (e) => { if (e.key === " " || e.key === "Enter" || e.key === "Escape") { e.preventDefault(); e.stopPropagation(); finish(); } };
  c.onclick = (e) => { e.stopPropagation(); finish(); }; document.addEventListener("keydown", key, true);
  snd("shuffle", .25, .55); snd("draw", .25, .5, 120);
  const frame = () => {
    if (done) return;
    const f = Math.floor((performance.now() - t0) / (1000 / 30));
    if (f >= FR) return finish();
    if (f !== last) {
      last = f;
      const roll = f < FR - 14 ? f : FR - 14, out = f >= FR - 14 ? (f - (FR - 14)) * 4 : 0;
      px(g, 0, 0, CW, CH, sky);
      if (!dusk) { px(g, 104, 5, 6, 6, C.sun); } else px(g, 100, 14, 8, 4, C.sun);
      const cl = (Math.floor(roll / 6)) % (CW + 30); px(g, 30 - cl + CW, 7, 12, 2, C.cloud); px(g, 33 - cl + CW, 5, 6, 2, C.cloud); px(g, 70 - cl, 9, 10, 2, C.cloud);
      for (let x = 0; x < CW; x++) { const hgt = HILL[(x + Math.floor(roll / 3)) % HILL.length]; px(g, x, 22 - hgt, 1, hgt + 1, hill); }
      px(g, 0, 23, CW, 25, grass); px(g, 0, 33, CW, 9, road); px(g, 0, 33, CW, 1, C.rut); px(g, 0, 41, CW, 1, C.rut);
      for (let x = -(roll * 2) % 12; x < CW; x += 12) px(g, x, 37, 5, 1, C.rut);
      for (let x = -(roll * 2) % 40; x < CW; x += 40) { px(g, x, 25, 2, 7, C.post); px(g, x - 3, 26, 40, 1, C.post); }
      for (let x = -(roll * 2) % 17; x < CW; x += 17) px(g, x, 44, 3, 2, C.hill);
      drawCart(g, 34 + out, 21, f, true);
      if (f < FR - 14 && f % 8 === 0) snd("ui_click", .28, (f >> 3) % 2 ? .55 : .7);
      if (f === FR - 14) snd("draw", .3, .7);
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
});
})(defineWorld, defineScene);
</script>
