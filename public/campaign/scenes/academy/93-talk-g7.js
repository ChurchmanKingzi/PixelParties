// Pixel Academy — Kampagne, Tag 1 (Überfahrt und Ankunft auf Caldera Key).
// Stand aus dem Artefakt „Academy Playtest“. Dieser Unterordner wird vom Story-Modus (app-campaign.jsx) NICHT geladen; spielbar ist die Academy als eigener Modus unter public/academy/ (Quelle: academy/, Einstieg app-academy.jsx).
// Beim Übertragen: helpers.story (= { world, scenes }) und helpers.data (Personen, Bezeichnungen; siehe data.json) muss der Lader bereitstellen;
// io.popup({ type: 'aff' | 'met' | 'deck', … }) ist optional (ohne es entfallen nur die Einblendungen).
// Der Runner muss Texte als Funktion erlauben (text: (s) => …, ausgewertet mit dem Spielstand) und beim card-Schritt die Seltenheit (rarity) beachten; s.deck = Rowans aktuelles Deck, s.owned = Sammlung je Seltenheit.
const STORY = helpers.story, DATA = helpers.data;
const { AFF, MET, DECK, NOTE, REL, PHOTO, DECKCOUNT, WORDS, ALPHA, CHAL, CHALLENGE, CHAL_ASK, CHAL_PORCH, CHAL_OPEN, LEARN, TELL, WITNESS, FEEL, KNOWS, HEARD, OPINION } = helpers;
// GESPRÄCHSSTUFEN, Gruppe 7 (Personal und Stadt): Mama Odalys, Ms. Kirishima (hana), Coach Delgado (rox), Nurse Moreau (camille),
// Prof. Ashdown, Prof. Santángel, Dr. Blum, Prof. Helical, Ms. Laurent (vivienne), Mr. Grieve (silas), Ms. Vasquez (selene),
// Dex, Mika, Josie, Madame Oru.
// Rahmen: 06-talk.js (Stufen, STORY.talkAt) und 99-talk-route.js (Szenenwahl, Plätze). Je Figur talk_<id>_<stufe> für die Stufen, in
// denen sie auf der Karte steht (91-ambient.js PLAN oder die Plätze unten). Eine Stufen-Szene ersetzt amb_<id> an JEDEM Platz der
// Figur; darum fragen die Szenen, wo nötig, die Karte ab (ON(/…/), CMAP.A.id) oder den Tag.
// Erneutes Ansprechen derselben Stufe: Flag talk_<id>_<stufe>_seen, danach eine kurze andere Zeile. Unbekannte Figur (met_<id> fehlt):
// kurze Vorstellung mit MET (MEET unten). Madame Oru ohne _seen-Sperre: ihre Lesung bleibt wählbar, bis sie einmal gelesen hat.
// tod: Mama Odalys und Nurse Moreau haben eigene Zeilen (sie hören das Feuer bzw. sehen die Gesichter); für alle anderen leitet
// talk_<id>_tod auf die Szene der Stufe nach Datum weiter (99-talk-route.js fiele in der tod-Stufe sonst auf week2 zurück).
// Neue Flags: talk_<id>_<stufe>_seen; talk_odalys_helped/_pans/_grill/_cooler/_asked/_limes, talk_hana_circle/_watched/_wrong,
// talk_rox_promise/_came/_drill/_weekend, talk_camille_asked/_lavender/_sunscreen, talk_ashdown_tea/_field,
// talk_santangel_ledger/_review, talk_blum_glasses/_bg/_dice, talk_helical_how/_lamp, talk_vivienne_advice/_sat,
// talk_silas_birds/_climb, talk_selene_thanks, talk_dex_advice, talk_mika_snack, talk_josie_barrel/_silence, oru_read_d6
// (Madame Oru hat am Night Market drei von Rowans Karten gelesen: „room of three … keep the bed and lose the sleeper“).
(function (world, scene) {
const W = STORY.world, L = W.locations, EPO = STORY.epoch;

// ── Personen, die das People-Fenster noch nicht kannte, und Bezeichnungen vor dem Kennenlernen ──
if (typeof DATA !== "undefined") {
  const P = (name, first, deck, heroes) => ({ name, first, romance: false, deck: deck ? { name: deck, heroes, key: [] } : null, bonds: [] });
  const add = {
    santangel: P("Prof. Aurelio Santángel", "Santángel", "Tempo Lesson", ["Reiza, the Chief Tormentor", "Zsos'Ssar, the Serpent Warlord", "Locke, the Unseen Saboteur"]),
    blum: P("Dr. Ezra Blum", "Blum", "Expected Value", ["Willy, the Valiant Leprechaun", "Codumbus, the Clueless Voyager", "Zwei, the Lucky Thief"]),
    helical: P("Prof. Cornelius Helical", "Helical", "Bench Prototype", ["Future Tech Gunslinger Riffel", "Visionary Genius Heinz", "Don Quisto, the Gold Seeker"]),
    silas: P("Mr. Silas Grieve", "Grieve", null),
    selene: P("Ms. Selene Vasquez", "Vasquez", null),
    dex: P("Dexter \"Dex\" Quill", "Dex", "Steam Dwarf Mines", ["Cute Nerd Magenta", "Layn, Defender of Deri", "Alice, the Puppeteer Girl"]),
    mika: P("Mika Tanabe", "Mika", "Flying Sparks", ["Enigma, the Seller of Secrets", "Lilly, the Charming Infiltrator", "Alice, the Puppeteer Girl"]),
    josie: P("Josie Hart", "Josie", "House Special", ["Sparrow, the Bumbling Buffoon", "Xiong, the Bamboo Guardian", "Pes'zet, the Plague Bringer"]),
    oru: P("Madame Oru", "Oru", null),
  };
  DATA.people = DATA.people || {};
  for (const [k, v] of Object.entries(add)) if (!DATA.people[k]) DATA.people[k] = v;
  DATA.alias = DATA.alias || {};
  const al = { santangel: "Man in a black turtleneck", blum: "Man with chalk on his sleeves", helical: "Man in a burnt lab coat",
    silas: "Old man with a ring of keys", selene: "Woman with a hibiscus", dex: "Tattooed man in a shop apron", mika: "Young woman with teal hair",
    josie: "Woman with red hair", oru: "Woman in a starred hood", hana: "Woman with a wrist brace" };
  for (const [k, v] of Object.entries(al)) if (!DATA.alias[k]) DATA.alias[k] = v;
}

// ── Plätze ── [Figur, Ort der Geschichte, [Karte, x, y], Bedingung]. Jede Zeile nur nach den eigenen Placements (Stufe nicht arrival) und
// nur, wenn dieselbe Figur nicht gerade als Figur einer anderen Szene steht (90-people.js, 47-placement-afternoon.js, Stränge).
// Die Zeilen einer Figur hier schließen sich zeitlich gegenseitig aus; Zeilen aus 91-ambient.js weichen automatisch.
const DOW = (s) => ((s.day - 1) % 7 + 7) % 7, MON = 0, TUE = 1, WED = 2, THU = 3, FRI = 4, SAT = 5, SUN = 6;
const HM = (t) => { const p = t.split(":"); return (+p[0]) * 60 + (+p[1]); };
const H = (a, b) => (s) => s.minutes >= HM(a) && s.minutes < HM(b);
const AND = (...f) => (s) => f.every(g => g(s)), NOT = (f) => (s) => !f(s);
const DAY = (...d) => (s) => d.indexOf(s.day) >= 0, FROM = (d) => (s) => s.day >= d;
const WDAYS = (...w) => (s) => s.day >= 2 && w.indexOf(DOW(s)) >= 0;
const WD = WDAYS(MON, TUE, WED, THU, FRI);
const D1PD = (s) => s.day === 1 && s.minutes < 1080;                    // Tag 1 nach den eigenen Placements (Stufe post_placement) bis zum Abendessen
const MARKET = [6, 20, 34, 48, 62, 76, 90, 104, 111, 125, 139, 153, 167, 181, 195, 209];   // Night Market (Bibel: jeden zweiten Samstag)
const MKT = (s) => MARKET.indexOf(s.day) >= 0;
let OTH = null;
const busy = (id, s) => {
  if (!OTH) { OTH = {}; for (const l of Object.values(L)) for (const o of l.objects || []) if (o.sprite && !o._amb && !/^talk_/.test(String(o.id))) (OTH[o.sprite] = OTH[o.sprite] || []).push(o); }
  return (OTH[id] || []).some(o => { try { return typeof o.when === "function" ? !!o.when(s) : false; } catch (e) { return false; } });
};
const PUT = (id, lid, spot, cond) => STORY.talkAt.push({ id, lid, spot, tag: "g7_" + STORY.talkAt.length, when: (s) => EPO(s) !== "arrival" && cond(s) && !busy(id, s) });
const SHOP_OPEN = AND(FROM(2), NOT(WDAYS(MON)), (s) => s.minutes >= 540 && s.minutes < (DOW(s) === FRI ? 1290 : 1200));
const MIKA_SHOP = AND(FROM(2), NOT(WDAYS(MON)), (s) => s.minutes >= 720 && s.minutes < (DOW(s) === FRI ? 1290 : 1200), (s) => !(MKT(s) && s.minutes >= 1080));
const FAIR = AND(DAY(3), H("14:30", "16:30"));

// Mama Odalys: Tag 1 nach den Placements in der Küche (ihre Inselszene gilt nur bis dahin); Bonfire Tag 5 am Grill; Harbor Market Tag 13
PUT("odalys", "commons_kitchen", ["commons__0", 12, 5], D1PD);
PUT("odalys", "bonfire_pit", ["commons", 50, 32], AND(DAY(5), H("19:30", "21:30")));
PUT("odalys", "main_street", ["town_north", 32, 27], AND(DAY(13), H("09:00", "12:00")));
// Ms. Kirishima: Club Fair am Quad (Tag 3); samstags nachmittags im Sleeve & Binder (schaut Mika beim Saturday Sanctioned zu)
PUT("hana", "quad", ["campus_core", 20, 28], AND(DAY(3), H("14:30", "17:00")));
PUT("hana", "card_shop", ["town_north__2", 11, 5], AND(FROM(6), WDAYS(SAT), H("14:00", "16:30")));
// Coach Delgado: Tag 1 vor der (noch verschlossenen) Turnhalle; Table Practicum Mi/Fr: danach in Dome 1; Beach Day an der Cove
PUT("rox", "gym", ["campus_sw", 56, 17], D1PD);
PUT("rox", "trial_dome", ["campus_west__1", 10, 9], AND(FROM(3), WDAYS(WED, FRI), H("13:00", "14:30")));
PUT("rox", "beach_cove", ["tide", 42, 24], AND(DAY(7), H("13:30", "15:30")));
// Nurse Moreau: Beach Day mit der Erste-Hilfe-Tasche an der Cove (sonst Krankenstation, 91-ambient.js)
PUT("camille", "beach_cove", ["tide", 54, 25], AND(DAY(7), H("14:00", "17:00")));
// Prof. Ashdown: nach Lore & History (mittwochs) vor dem Hörsaal; Field Section Tag 13: Appell am Haupttor
PUT("ashdown", "lecture_hall", ["campus_core", 18, 14], AND(FROM(3), WDAYS(WED), H("10:30", "11:30")));
PUT("ashdown", "main_gate", ["gate", 33, 12], AND(DAY(13), H("10:30", "11:10")));
// Prof. Santángel: Tag 1 und Tag 2 früh vor dem Ladder Board; Sprechstunde; nach Tempo & Resource (Mo/Do) vor dem Hörsaal; Terrassen
PUT("santangel", "quad", ["campus_core", 43, 31], (s) => D1PD(s) || (s.day === 2 && H("07:45", "08:45")(s)));
PUT("santangel", "faculty_wing", ["campus_core__4", 10, 7], AND(WD, H("14:00", "17:00")));
PUT("santangel", "lecture_hall", ["campus_core", 13, 15], AND(FROM(4), WDAYS(MON, THU), H("10:30", "11:15")));
PUT("santangel", "duel_terraces", ["campus_west", 57, 42], AND(WD, H("18:00", "19:00")));
// Dr. Blum: Mittag in der Mess, Sprechstunde, Club Fair (mit Backgammonbrett), Samstag im Café, Beach Day
PUT("blum", "cafeteria", ["campus_core__7", 12, 11], AND(WD, H("11:30", "13:30")));
PUT("blum", "faculty_wing", ["campus_core__4", 6, 11], AND(WD, H("14:00", "17:00"), NOT(FAIR)));
PUT("blum", "quad", ["campus_core", 22, 35], FAIR);
PUT("blum", "cafe", ["town_north__0", 5, 10], AND(FROM(6), WDAYS(SAT), H("10:00", "12:00")));
PUT("blum", "beach_cove", ["tide", 44, 33], AND(DAY(7), H("14:00", "16:30")));
// Prof. Helical: Tag 1 nach den Placements in Dome 1; werktags nachmittags in Dome 2 an den Tischen
PUT("helical", "trial_dome", ["campus_west__1", 12, 6], D1PD);
PUT("helical", "trial_dome", ["campus_west__2", 13, 6], AND(WD, H("16:00", "19:00")));
// Ms. Laurent: Club Fair (Top Deck); Tag 9 Staffelauftakt der Top Deck im Studio
PUT("vivienne", "quad", ["campus_core", 48, 29], FAIR);
PUT("vivienne", "broadcast_studio", ["campus_east__1", 6, 5], AND(DAY(9), H("18:30", "19:45")));
// Mr. Grieve (neu auf der Karte): morgens Gartenarbeit am Quad (Mo–Sa), sonntags Uhrturm, nachmittags/abends am Leuchtturm
PUT("silas", "lighthouse", ["lighthouse", 40, 21], (s) => (s.day === 1 && H("15:00", "18:00")(s)) || (s.day >= 2 && H("16:00", "20:00")(s)));
PUT("silas", "quad", ["campus_core", 45, 36], AND(FROM(2), NOT(WDAYS(SUN)), H("07:00", "10:00")));
PUT("silas", "clock_tower", ["campus_core", 21, 26], AND(WDAYS(SUN), H("07:30", "09:30")));
// Ms. Vasquez (neu): Tag 1 vor dem Spa (öffnet ab Tag 2), danach im Spa zu dessen Öffnungszeiten
PUT("selene", "spa", ["campus_sw", 57, 35], D1PD);
PUT("selene", "spa", ["campus_sw__2", 10, 9], AND(FROM(2), H("14:00", "22:00")));
// Dex und Mika (neu): Sleeve & Binder (Di–So 9–20, Fr bis 21:30); Mika am Night Market und montags im Judge Circle
PUT("dex", "card_shop", ["town_north", 22, 31], D1PD);
PUT("dex", "card_shop", ["town_north__2", 2, 14], SHOP_OPEN);
PUT("mika", "card_shop", ["town_north__2", 4, 14], MIKA_SHOP);
PUT("mika", "night_market", ["harbour", 37, 17], AND(MKT, H("18:00", "22:00")));
PUT("mika", "classroom", ["campus_core__2", 12, 7], AND(FROM(8), WDAYS(MON), H("19:00", "21:00")));
// Josie (neu): Tag 1 vor der (noch geschlossenen) Mulligan; ab Tag 2 hinter der Bar (nicht dienstags, ab 18 Uhr)
PUT("josie", "bar", ["harbour", 49, 15], D1PD);
PUT("josie", "bar", ["harbour__1", 3, 4], AND(FROM(2), NOT(WDAYS(TUE)), H("18:00", "23:59")));
// Madame Oru: nur an Night-Market-Abenden, am hinteren Ende des Zollhofs
PUT("oru", "night_market", ["harbour", 25, 16], AND(MKT, H("18:00", "23:30")));

// ── Szenen-Bausteine ──
const OUTSIDE = () => { try { return typeof CMAP !== "undefined" && !!CMAP && !!CMAP.A && !CMAP.A.inside; } catch (e) { return false; } };
const VIEW = { bg: "@view", when: OUTSIDE };
const ON = (re) => () => { try { return typeof CMAP !== "undefined" && !!CMAP && !!CMAP.A && re.test(CMAP.A.id); } catch (e) { return false; } };
const F = (k) => (s) => !!s.flags[k], NF = (k) => (s) => !s.flags[k];
const ME = (text) => ({ say: "rowan", text });
const WON = (s) => PLACEMENT(s).wins >= 2;
// Kopf: Kennenlernen (falls nötig), dann bei schon gesehener Stufe zur kurzen Zeile; Ende: Flag setzen, kurze Zeile, Zeit
const HEAD = (id, k, meet) => [VIEW, { when: F("met_" + id), jump: "known" }, ...meet, { label: "known" }, { when: F(k + "_seen"), jump: "again" }];
const END = (k, again) => [{ flag: k + "_seen" }, { jump: "out" }, { label: "again" }, ...again, { label: "out" }, { time: 5 }];
const MEET = {
  odalys: [
    { text: "A broad woman in a flowered apron, a wooden spoon riding in her apron string like a sidearm, looks you up and down." },
    { say: "odalys", alias: "Woman with a wooden spoon", text: "\"Gray collar. You're one of mine. I am Mama Odalys, this is my kitchen, and you are standing in the middle of it.\"" },
    LEARN("odalys_1"),
    TELL("odalys", "rowan_x_commons"),
    MET("odalys", "Mama Odalys")],
  hana: [
    { say: "hana", alias: "Woman with a wrist brace", text: "\"Mr. Vance. Ms. Kirishima, Rules and Judging. We met over a holo-table. You may not remember; you were busy shaking.\"" },
    TELL("hana", "rowan_x_hands_shake"),
    LEARN("hana_x_rules_judging"),
    MET("hana", "Ms. Kirishima")],
  rox: [
    { say: "rox", alias: "Woman with a whistle", text: "\"Wildcard. Delgado. Battle Team and Physical Conditioning. I watched your placements, so don't bother introducing yourself.\"" },
    LEARN("rox_2"),
    TELL("rox", "rowan_x_wildcard", "rowan_x_placement_record"),
    MET("rox", "Coach Delgado")],
  camille: [
    { text: "A young woman in a pale green scrub top looks up from a chart, a pink clip losing its fight with her hair." },
    { say: "camille", alias: "Nurse in green scrubs", text: "\"Hello. You're not bleeding, so you're either lost or curious. I'm Nurse Moreau. Sit anywhere that isn't a bed.\"" },
    MET("camille", "Nurse Moreau")],
  ashdown: [
    { text: "A woman in a sun-faded field vest with too many pockets, a pencil stuck through the knot of her auburn hair." },
    { say: "ashdown", alias: "Woman in a field vest", text: "\"Imogen Ashdown, Lore and History of the Game. You're the late admission. Welcome to Caldera Key; please don't climb anything.\"" },
    LEARN("ashdown_1"),
    TELL("ashdown", "rowan_x_wildcard"),
    MET("ashdown", "Prof. Ashdown")],
  santangel: [
    { text: "A man in a black turtleneck, gray at the temples, stands with his hands behind his back as if the island were a position he had already solved." },
    { say: "santangel", alias: "Man in a black turtleneck", text: "\"Santángel. Head of Competitive Play. You are the Wildcard. Everyone has told me so, as though it were a qualification.\"" },
    TELL("santangel", "rowan_x_wildcard"),
    MET("santangel", "Prof. Santángel")],
  blum: [
    { text: "A rumpled man with chalk on both sleeves is patting his pockets with growing alarm. A pair of glasses sits on top of his head." },
    { say: "blum", alias: "Man with chalk on his sleeves", text: "\"Ah. Hello. Ezra Blum, Probability and Game Theory. You haven't seen my glasses? No. Of course not. Why would you?\"" },
    LEARN("blum_1"),
    MET("blum", "Dr. Blum")],
  helical: [
    { text: "A gaunt man in a lab coat, a scorch mark running up one sleeve, is kneeling under a holo-table with a screwdriver, apologizing to it." },
    { say: "helical", alias: "Man in a burnt lab coat", text: "\"Forgive me, one moment.\" A click; the table hums. \"Thank you. Cornelius Helical, Table Tech. I keep the projectors from embarrassing anyone.\"" },
    LEARN("helical_1", "helical_habit"),
    MET("helical", "Prof. Helical")],
  vivienne: [
    { text: "Honey-blonde waves set as if for a camera, red lipstick, a stage blazer over silk. The voice, when it comes, is one you have heard before." },
    { say: "vivienne", alias: "Woman in a stage blazer", text: "\"Welcome back. Vivienne Laurent. Yes, that one. Casting and Media. And you're the Wildcard; you've no idea how good that sounds in a headline.\"" },
    LEARN("vivienne_1"),
    TELL("vivienne", "rowan_x_wildcard"),
    MET("vivienne", "Ms. Laurent")],
  silas: [
    { text: "An old man in an oilskin coat, gray-bearded, a heavy ring of keys at his belt, is looking at the sky. He finishes doing that before he looks at you." },
    { say: "silas", alias: "Old man with a ring of keys", text: "\"Grieve. Grounds, and the light.\" A pause that isn't unfriendly. \"You'll be the one they brought in late.\"" },
    LEARN("silas_1"),
    TELL("silas", "rowan_x_wildcard"),
    MET("silas", "Mr. Grieve")],
  selene: [
    { text: "A young woman in a white linen wrap, black hair loose to her waist and a hibiscus behind one ear, considers you with dark, amused eyes." },
    { say: "selene", alias: "Woman with a hibiscus", text: "\"Selene Vasquez. I keep the spa. Shoulders like a clenched fist. First-year, Commons, and you sleep on your left side. Am I wrong?\"" },
    LEARN("selene_1", "selene_2"),
    TELL("selene", "rowan_x_commons"),
    MET("selene", "Ms. Vasquez")],
  dex: [
    { text: "A bald, broad man with a dark beard and both arms tattooed with cards from wrist to shoulder pushes heavy glasses up his nose to look at you." },
    { say: "dex", alias: "Tattooed man in a shop apron", text: "\"Dex. My shop. You're from up the hill; you've got the look of a kid about to find out what singles cost.\"" },
    LEARN("dex_1"),
    MET("dex", "Dex")],
  mika: [
    { text: "A young woman with short teal hair and an apron so full of enamel pins it clinks when she yawns gives you a sleepy half-smile." },
    { say: "mika", alias: "Young woman with teal hair", text: "\"Morning. It isn't morning? Huh. Still morning for me. Mika. Sleeve & Binder. I work there, I judge, and I know what everything costs.\"" },
    LEARN("mika_1", "mika_2", "mika_4"),
    MET("mika", "Mika")],
  josie: [
    { text: "A woman with long dark red hair under a red hairband, arms bare and tattooed with card suits and waves, gives you a level look." },
    { say: "josie", alias: "Woman with red hair", text: "\"Josie. I own the Mulligan. You're an uphill kid, so you get ginger beer, and I'll call it a mule if it helps.\"" },
    LEARN("josie_1", "josie_habit"),
    MET("josie", "Josie")],
  oru: [
    { text: "At the far end of the yard, under a violet awning stitched with small stars, a small, upright woman in a hooded robe sits behind a table marked with three bare squares. Her eyes are very gold." },
    { say: "oru", alias: "Woman in a starred hood", text: "\"Sit, or do not sit. Both are answers. I am Madame Oru.\"" },
    MET("oru", "Madame Oru")],
};

// ═══════════ Mama Odalys ═══════════
scene("talk_odalys_post_placement", {
  steps: [
    ...HEAD("odalys", "talk_odalys_post_placement", MEET.odalys),
    { text: "Mama's kitchen smells of garlic, onions and something slow in a pot the size of a bathtub. Mama Odalys has a mountain of plantains in front of her and a knife in her hand." },
    { say: "odalys", text: (s) => WON(s) ? "\"There you are. Don't tell me the numbers; I don't understand the numbers. Your face says you won more than you lost. Good.\"" : "\"There you are. Don't tell me the numbers; I don't understand the numbers. Your face says it was a long afternoon. Sit.\"" },
    TELL("odalys", "rowan_x_placement_record"),
    { choice: [
      { text: "Pick up a knife and help with the plantains.", when: NF("talk_odalys_helped"), steps: [
        { text: "She watches you take the first one, says nothing, and slides the bowl a little closer to you. That is apparently a compliment." },
        { say: "odalys", text: "\"Diagonal. Thick. Like coins. Good. Now you are useful, and useful people eat first.\"" },
        AFF("odalys", 2, "Helped with supper without being asked"), { flag: "talk_odalys_helped" }, { time: 20 }, LEARN("odalys_like_1")] },
      { text: "\"What's for supper?\"", steps: [ME("\"What's for supper?\""), { say: "odalys", text: "\"Supper is at six. What it is, is my business. You will like it.\"" }] },
      { text: "\"I'll get out from under your feet.\"", steps: [{ say: "odalys", text: "\"Six o'clock. Not five past. The rice does not wait, mijo, and neither do I.\"" }, LEARN("odalys_habit", "odalys_x_kitchen_rules")] }] },
    ...END("talk_odalys_post_placement", [{ say: "odalys", text: "\"Six o'clock. I said it once. At six I will say it with a bell.\"" }])
  ]
});

scene("talk_odalys_day2", {
  steps: [
    ...HEAD("odalys", "talk_odalys_day2", MEET.odalys),
    { text: "The breakfast pans are soaking, the lunch pans are out, and the radio is singing about a heart that cannot forget. Mama Odalys sings with it, half a beat ahead." },
    LEARN("odalys_4"),
    { say: "odalys", text: "\"This morning Nathan came back from the Quad shouting a number at me like it was the lottery. A hundred and something. I said, very good, now eat your eggs.\"" },
    { say: "odalys", text: "\"And at your Orientation they made me stand up so the Chancellor could say 'our Mrs. Fuentes'. I waved the spoon. What else? I'm not a speech. I'm a kitchen.\"" },
    LEARN("odalys_x_mrs_fuentes", "odalys_3"),
    { choice: [
      { text: "\"What's the Chancellor like?\"", steps: [ME("\"What's the Chancellor like?\""),
        { say: "odalys", text: "\"Eats like a bird and talks like a ship's captain. She sent me a memo once about portion control. I framed it. It's in the bathroom.\"" },
        NOTE("odalys", "Framed a memo from the Chancellor about 'portion control'. It hangs in the bathroom."), LEARN("odalys_dislike_2", "odalys_x_on_chancellor")] },
      { text: "\"Need a hand with the pans?\"", when: NF("talk_odalys_pans"), steps: [
        { text: "She hands you a towel without a word. Twenty minutes later the pans are dry and you know the chorus of three boleros." },
        AFF("odalys", 1, "Dried the pans"), { flag: "talk_odalys_pans" }, { time: 20 }, LEARN("odalys_like_1", "odalys_4")] },
      { text: "Leave her to it." }] },
    ...END("talk_odalys_day2", [{ say: "odalys", text: "\"Towel or out. Those are still the two choices.\"" }])
  ]
});

scene("talk_odalys_classes", {
  steps: [
    ...HEAD("odalys", "talk_odalys_classes", MEET.odalys),
    { say: "odalys", text: (s) => s.day === 3 ? "\"First day of classes! I packed lunches for the whole row, and three came back with nothing eaten. I know whose. I will be having words. With a plate.\"" : "\"Friday. Classes, then the bonfire tonight. I feed eighteen of you before it and forty people on the beach after. Do not touch the marinade.\"" },
    { say: "odalys", text: "\"Sit. You look like a boy who did his reading. Did you eat breakfast? Don't lie to me. I have ears, and eyes, and also a list.\"" },
    LEARN("odalys_2", "odalys_dislike_4"),
    { choice: [
      { text: "\"I ate.\"", steps: [{ say: "odalys", text: "\"Good. You see how easy that was?\"" }] },
      { text: "\"I... forgot.\"", steps: [
        { text: "Before you have finished the word there is a bowl of rice and black beans in front of you, a fried egg on top, and a spoon in your hand." },
        { say: "odalys", text: "\"The truth, I like. Skipped meals, I don't. Eat.\"" },
        LEARN("odalys_dislike_1", "odalys_like_6"),
        AFF("odalys", 1, "Told her the truth about breakfast"), { time: 15 }] }] },
    ...END("talk_odalys_classes", [{ say: "odalys", text: "\"You again. Good. A boy who comes back to the kitchen is a boy who eats.\"" }])
  ]
});

scene("talk_odalys_club_fair", {
  steps: [
    ...HEAD("odalys", "talk_odalys_club_fair", MEET.odalys),
    { say: "odalys", text: "\"The club fair! Nathan signed up for four clubs, and one of them, I am almost sure, does not exist. Baylee came back with a packet of seeds and said nothing. Gardening, I think.\"" },
    LEARN("baylee_x_clubs"),
    { say: "odalys", text: "\"And you? No, let me guess.\" She looks at you hard over the rice pot. \"Still deciding. That's fine. In this kitchen there is also a club. It meets at six, and everybody is a member.\"" },
    { choice: [
      { text: "\"What does that club do?\"", steps: [{ say: "odalys", text: "\"It eats. Then it does the dishes. Best club on the island, and I am president for life.\"" }] },
      { text: "Leave her to the pot." }] },
    ...END("talk_odalys_club_fair", [{ say: "odalys", text: "\"Six o'clock. Club meeting. Bring an appetite.\"" }])
  ]
});

scene("talk_odalys_bonfire", {
  steps: [
    ...HEAD("odalys", "talk_odalys_bonfire", MEET.odalys),
    { when: (s) => s.day !== 5, jump: "morning" },
    { text: "Mama Odalys has taken over a grill at the edge of the firelight and turns the skewers with her fingers, as if heat were only a rumor." },
    { say: "odalys", text: "\"Eat something before the singing starts. That one from bungalow two already found the bottles. I'm watching her. With a plate.\"" },
    LEARN("freya_3"),
    { choice: [
      { text: "Take a skewer.", steps: [
        { text: "Pork, charred at the edges, with something green and sour on it that wakes up every part of your mouth at once." },
        { say: "odalys", text: "\"You see? Now you can sing.\"" }, { time: 10 }] },
      { text: "\"Can I help with the grill?\"", when: NF("talk_odalys_grill"), steps: [
        { text: "She hands you the tongs as if she were knighting you. For half an hour you turn skewers and hand them out, and people you haven't met learn your name from Mama shouting it." },
        AFF("odalys", 1, "Worked the grill at the bonfire"), { flag: "talk_odalys_grill" }, { time: 30 }] },
      { text: "Back to the fire." }] },
    { jump: "done" },
    { label: "morning" },
    { text: "The kitchen smells of coffee and woodsmoke. On the dish rack, washed and upside down, sits one sandy sneaker." },
    { say: "odalys", text: "\"Twelve bonfires I have done. Every year, a shoe. Nobody ever comes for the shoe. Whose is it? Don't tell me. I will find out at lunch.\"" },
    LEARN("odalys_5"),
    { label: "done" },
    ...END("talk_odalys_bonfire", [{ say: "odalys", text: (s) => s.day === 5 ? "\"More? Take two. One is for whoever you're going to sit next to.\"" : "\"Coffee is on the stove. The shoe stays where it is.\"" }])
  ]
});

scene("talk_odalys_town", {
  steps: [
    ...HEAD("odalys", "talk_odalys_town", MEET.odalys),
    { when: (s) => s.day !== 6, jump: "sunday" },
    { say: "odalys", text: "\"Saturday! Half the row went down to town on the carts this morning, and the other half is still asleep. I can hear Nathan from here. Asleep, he is still loud.\"" },
    LEARN("nathan_2"),
    { choice: [
      { text: "\"Need anything from town?\"", steps: [ME("\"Need anything from town?\""),
        { say: "odalys", text: "\"Limes. The good ones, from the green stall on the quay. Not from the man with the hat. He is a thief, and his limes are sad.\"" },
        { flag: "talk_odalys_limes" }, NOTE("odalys", "Buys her limes from the green stall on the quay, never from 'the man with the hat'."), LEARN("odalys_x_limes")] },
      { text: "Leave her to it." }] },
    { jump: "done" },
    { label: "sunday" },
    { say: "odalys", text: "\"Sunday. Quiet day. Letters home, laundry, and supper at six.\" She counts plates onto the table, and then three more. \"On Sundays I set a few extra places. Don't ask me who for.\"" },
    LEARN("odalys_7"),
    { label: "done" },
    ...END("talk_odalys_town", [{ say: "odalys", text: (s) => s.day === 6 ? "\"Limes. Green stall. Not the hat.\"" : "\"Six o'clock. Wash your hands first.\"" }])
  ]
});

scene("talk_odalys_beach", {
  steps: [
    ...HEAD("odalys", "talk_odalys_beach", MEET.odalys),
    { when: (s) => s.minutes >= 1080, jump: "evening" },
    { text: "The kitchen is almost empty; the whole row has gone down to Driftwood Cove. Mama Odalys is packing a second cooler with lemonade." },
    { say: "odalys", text: "\"I sent the first cooler down with Baylee and he carried it like a baby. Is that boy getting sunburnt? Of course he is. He has the skin of a boiled egg.\"" },
    { choice: [
      { text: "\"I'll carry the second cooler down.\"", when: NF("talk_odalys_cooler"), steps: [
        { text: "It weighs about as much as a small person. She watches you lift it and nods, satisfied, as if you had passed something." },
        { say: "odalys", text: "\"Tell them it's from Mama. And tell Baylee to put on a shirt.\"" },
        AFF("odalys", 1, "Carried the lemonade down to the cove"), { flag: "talk_odalys_cooler" }, { time: 15 }] },
      { text: "Leave her to it." }] },
    { jump: "done" },
    { label: "evening" },
    { text: "Half the row came back from the cove pink and sandy and went straight to sleep on the porch steps. The other half is in the kitchen, eating everything." },
    { say: "odalys", text: "\"Look at them. Like boiled shrimp, all of them. I put the aloe by the door. Take some before you go, and take some for Baylee, because he will not.\"" },
    LEARN("baylee_x_sunburn"),
    { label: "done" },
    ...END("talk_odalys_beach", [{ say: "odalys", text: (s) => s.minutes >= 1080 ? "\"Aloe. By the door. Go.\"" : "\"Shirt. Baylee. Tell him.\"" }])
  ]
});

scene("talk_odalys_week2", {
  steps: [
    ...HEAD("odalys", "talk_odalys_week2", MEET.odalys),
    { when: ON(/^town_north$/), jump: "market" },
    { say: "odalys", text: "\"Second week. The honeymoon is over; now I learn who you all really are. Who leaves the towel on the floor. Who says thank you. Who cries in the laundry and says it's the steam.\"" },
    LEARN("odalys_2"),
    { say: "odalys", text: (s) => s.day === 8 ? "\"Nathan read me the whole paper they put up on the Quad this morning. Every name above his. It took a long time.\"" : "\"The card things I don't understand, and I don't need to. I understand the faces you come home with.\"" },
    { jump: "ask" },
    { label: "market" },
    { show: ["baylee", "rafa"] },
    { text: "Market day on Main Street. Mama Odalys moves down the stalls like a ship of the line, with Baylee and Rafa behind her as porters, each carrying more than seems wise." },
    { say: "odalys", text: "\"Don't stand in front of the peppers, they're mine. Ten minutes more and I have everything for the week. Then you can carry something too.\"" },
    { label: "ask" },
    { choice: [
      { text: "\"How are you, Mama?\"", when: NF("talk_odalys_asked"), steps: [
        { text: "She stops what she is doing. It's the first time you've seen her stop anything." },
        { say: "odalys", text: "\"Me? Tired, happy, and my left burner hates me. Thank you for asking. Nobody asks the kitchen.\"" },
        LEARN("odalys_x_nobody_asks"),
        AFF("odalys", 1, "Asked how she was"), { flag: "talk_odalys_asked" }] },
      { text: "Leave her to it." }] },
    ...END("talk_odalys_week2", [{ say: "odalys", text: "\"Still here? Then you're helping. Onions. Go.\"" }])
  ]
});

scene("talk_odalys_tod", {
  steps: [
    ...HEAD("odalys", "talk_odalys_tod", MEET.odalys),
    { when: (s) => s.day !== (s.vars.tod_day || 0), jump: "after" },
    { text: "The kitchen light is still on. Mama Odalys sits at the end of the long table in her slippers, a cup of something in both hands, facing the door." },
    { say: "odalys", text: "\"Lights out means quiet. I did not say asleep. I said quiet. I could hear that fire from here, and half of what was said at it.\"" },
    { jump: "both" },
    { label: "after" },
    { say: "odalys", text: "\"Some of you have red eyes this morning, and not from the smoke. I don't ask. I make eggs.\"" },
    { label: "both" },
    { say: "odalys", text: "\"Whatever was said at that fire, you said it to people who will live next door to you for a whole year. So be kind to them. That's all.\"" },
    TELL("odalys", "rowan_x_at_truth_or_dare"),
    ...END("talk_odalys_tod", [{ say: "odalys", text: (s) => s.day === (s.vars.tod_day || 0) ? "\"Bed.\"" : "\"Eggs. Then kindness.\"" }])
  ]
});

// ═══════════ Ms. Kirishima ═══════════
scene("talk_hana_day2", {
  steps: [
    ...HEAD("hana", "talk_hana_day2", MEET.hana),
    { text: "Ms. Kirishima's office: a desk, a kettle, attendance sheets squared to the millimeter, and a printout of this morning's board with one line underlined in red." },
    LEARN("hana_1"),
    { say: "hana", text: "\"Mr. Vance. The board accepted your list at seven forty-five. I registered it yesterday at the table; it is now a matter of record.\"" },
    { say: "hana", text: "\"If you wish to change it, the council clerk's desk takes changes in the afternoons. They count from the next morning, not from the moment you have a better idea.\"" },
    { choice: [
      { text: "\"Could I ask about judging?\"", when: NF("talk_hana_circle"), steps: [ME("\"Could I ask about judging?\""),
        { text: "Something in her face eases by one degree. It is clearly the question she prefers." },
        { say: "hana", text: "\"The Judge Circle meets on Monday evenings in Seminar Room 2B. Bring a ruling you got wrong. Everyone has one. The honest ones bring two.\"" },
        AFF("hana", 1, "Asked about judging, not about her past"), { flag: "talk_hana_circle" },
        NOTE("hana", "Sits in on the Judge Circle on Monday evenings (Seminar Room 2B). Prefers questions about judging to questions about her past."), LEARN("hana_like_3", "hana_x_sits_in_circle")] },
      { text: "\"Thank you for yesterday.\"", steps: [ME("\"Thank you for yesterday.\""),
        { say: "hana", text: "\"I registered a list and measured a player. That is my job.\" A pause. \"You are welcome.\"" }] },
      { text: "Leave her to her sheets." }] },
    ...END("talk_hana_day2", [{ say: "hana", text: "\"Office hours end at five. Was there something precise?\"" }])
  ]
});

scene("talk_hana_classes", {
  steps: [
    ...HEAD("hana", "talk_hana_classes", MEET.hana),
    { say: "hana", text: (s) => s.day === 3 ? "\"Your first classes were this morning. Mine is tomorrow at midday. Read the golden rules tonight: card text beats rule text, and 'cannot' beats 'can'.\"" : "\"Yesterday, in class, you wrote 'cannot beats can' and underlined 'can'.\" She does not look up. \"Underline the right word, Mr. Vance. It is the whole rule.\"" },
    { say: "hana", text: "\"Bring the full Comprehensive Rules to every session. Not the summary. People who learn from the summary judge from the summary.\"" },
    LEARN("hana_like_1"),
    { choice: [
      { text: "\"Is there a trick to learning them?\"", steps: [ME("\"Is there a trick to learning them?\""),
        { say: "hana", text: "\"Yes. Read them. Then play, and when something surprises you, read them again. The surprise is where the learning is.\"" }] },
      { text: "\"Understood, Ms. Kirishima.\"", steps: [{ say: "hana", text: "\"Good. 'Understood' is a word I can work with.\"" }] }] },
    ...END("talk_hana_classes", [{ say: "hana", text: "\"The full text, Mr. Vance. Not the summary.\"" }])
  ]
});

scene("talk_hana_club_fair", {
  steps: [
    ...HEAD("hana", "talk_hana_club_fair", MEET.hana),
    { when: (s) => s.day !== 3, jump: "thu" },
    { text: "Ms. Kirishima stands a careful two paces behind the Judge Circle's folding table, clipboard against her chest, like a lifeguard at a pool where nobody is swimming yet." },
    { say: "hana", text: "\"The table is not mine. The Circle is run by students. I am standing here in case of disputes.\" A beat. \"There have been two. Both about the sign-up sheet.\"" },
    { jump: "ask" },
    { label: "thu" },
    { say: "hana", text: "\"You were in my class today, Mr. Vance. You asked one question, and it was precise. I noticed.\"" },
    { say: "hana", text: "\"The clubs signed up half your year yesterday. Clubs are good. Do not let them eat your Thursdays. Your Thursdays are mine.\"" },
    { label: "ask" },
    { choice: [
      { text: "\"Should I join the Judge Circle?\"", steps: [ME("\"Should I join the Judge Circle?\""),
        { say: "hana", text: "\"You should do whatever makes you play better. For some people that is judging. For others it is sleep. If it is the first: Monday evenings, Seminar Room 2B.\"" }] },
      { text: "Leave it there." }] },
    ...END("talk_hana_club_fair", [{ say: "hana", text: (s) => s.day === 3 ? "\"If you are not signing up, please stand somewhere that is not the line.\"" : "\"Thursdays, Mr. Vance.\"" }])
  ]
});

scene("talk_hana_town", {
  steps: [
    ...HEAD("hana", "talk_hana_town", MEET.hana),
    { show: "mika" },
    { text: "At the back of the Sleeve & Binder, eight players hunch over the tournament tables. Ms. Kirishima stands against the wall in a plain gray cardigan, with no clipboard, watching Mika judge." },
    { say: "hana", text: "\"Mr. Vance.\" Out of uniform her sentences come shorter. \"I am not judging. It is my day off. I am watching somebody else judge. That is different.\"" },
    LEARN("hana_x_saturday_watch", "mika_4"),
    { say: "hana", text: "\"She is good. She calls a ruling before the player knows he has made a mistake.\" Almost a smile. \"Do not tell her I said so. She would become unbearable.\"" },
    LEARN("hana_x_rates_mika"),
    { choice: [
      { text: "\"Do you miss playing?\"", steps: [ME("\"Do you miss playing?\""),
        { text: "Her face closes, politely, like a door." },
        { say: "hana", text: "\"I miss nothing, Mr. Vance. Enjoy your Saturday.\"" },
        LEARN("hana_like_3"),
        AFF("hana", -1, "Asked about her playing days")] },
      { text: "Stand beside her and watch the next game in silence.", when: NF("talk_hana_watched"), steps: [
        { text: "You watch a whole game without a word between you. Once, when a player forgets a trigger, she breathes 'Hold' so quietly only you hear it, a moment before Mika says it aloud." },
        LEARN("hana_habit"),
        AFF("hana", 1, "Watched a game beside her without asking anything"), { flag: "talk_hana_watched" }, { time: 20 }] },
      { text: "Leave her to her day off." }] },
    ...END("talk_hana_town", [{ say: "hana", text: "\"It is still my day off, Mr. Vance.\"" }])
  ]
});

scene("talk_hana_week2", {
  steps: [
    ...HEAD("hana", "talk_hana_week2", MEET.hana),
    { when: ON(/^campus_core__2$/), jump: "circle" },
    { when: ON(/^town_north__2$/), jump: "shop" },
    { say: "hana", text: "\"The first weekly sheet is up. I do not read it for the ranks, Mr. Vance. I read it for the penalties. There were fewer than last year.\"" },
    { say: "hana", text: (s) => s.day < 10 ? "\"Your list must be countersigned at the council clerk's desk by Wednesday evening. Sign it. Ten ranks is a great deal to lose to a pen.\"" : s.day === 10 ? "\"Today is the countersigning deadline. If you have not signed your list, go now. Ten ranks is a great deal to lose to a pen.\"" : "\"You signed your list on time, I hope. The ones who did not are now ten ranks wiser.\"" },
    { jump: "done" },
    { label: "circle" },
    { text: "Seminar Room 2B, Monday evening. A dozen students argue a corner case around the pushed-together tables; Ms. Kirishima sits at the back with her hands folded, saying nothing, missing nothing." },
    LEARN("hana_x_sits_in_circle"),
    { say: "hana", text: "\"Observers sit at the back and do not say 'I guess'. Participants bring a ruling they got wrong. Which are you tonight, Mr. Vance?\"" },
    { choice: [
      { text: "\"Participant. I misread a trigger in my placements.\"", when: NF("talk_hana_wrong"), steps: [
        { say: "hana", text: "\"Good. Then you are the most useful person in this room. Sit down and tell them.\"" },
        TELL("hana", "rowan_x_misread_trigger"),
        { text: "You tell them. It takes half an hour, two whiteboards and one very loud disagreement, and at the end everybody, including you, understands the trigger." },
        AFF("hana", 1, "Brought a ruling he got wrong to the Judge Circle"), { flag: "talk_hana_wrong" }, { time: 30 }] },
      { text: "\"Observer.\"", steps: [{ say: "hana", text: "\"Back row. Pencils, not pens.\"" }] }] },
    { jump: "done" },
    { label: "shop" },
    { say: "hana", text: "\"Saturday. I am not here.\" She keeps her eyes on the tables. \"You did not see me.\"" },
    LEARN("hana_x_saturday_watch"),
    { label: "done" },
    ...END("talk_hana_week2", [{ say: "hana", text: "\"Was there a second question, Mr. Vance? Precise, please.\"" }])
  ]
});

// ═══════════ Coach Delgado ═══════════
scene("talk_rox_post_placement", {
  steps: [
    ...HEAD("rox", "talk_rox_post_placement", MEET.rox),
    { text: "Coach Delgado is doing slow lunges along the path outside the locked gymnasium, a stopwatch swinging from her fist." },
    { say: "rox", text: (s) => "\"Rookie. " + PLACEMENT(s).rec + ". I watched. Your reads were good and your hands were bad, and one of those you fix with squats.\"" },
    LEARN("rox_1"),
    TELL("rox", "rowan_x_hands_shake"),
    { say: "rox", text: "\"Gym opens at seven tomorrow. Open training. Nobody makes you come. Coming is better.\"" },
    { choice: [
      { text: "\"I'll be there.\"", steps: [
        { say: "rox", text: "\"Ha!\" A bark of a laugh. \"Everybody says that on day one. Seven o'clock. I'll know.\"" },
        { flag: "talk_rox_promise" }, AFF("rox", 1, "Promised to come to open training")] },
      { text: "\"Do the shakes ever go away?\"", steps: [ME("\"Do the shakes ever go away?\""),
        { text: "She stops lunging. When she answers it is very quietly, the way she says the things that matter." },
        { say: "rox", text: "\"No. You get bigger than they are. That's all anybody ever does.\"" },
        LEARN("rox_like_6"),
        TELL("rox", "rowan_x_hands_shake"),
        TELL("rox", "rowan_x_owns_nerves"),
        NOTE("rox", "Says shaking hands never go away: 'You get bigger than they are.'")] },
      { text: "Leave her to her lunges." }] },
    ...END("talk_rox_post_placement", [{ say: "rox", text: "\"Seven. Gym. Legs.\"" }])
  ]
});

scene("talk_rox_day2", {
  steps: [
    ...HEAD("rox", "talk_rox_day2", MEET.rox),
    { when: ON(/^campus_west__0$/), jump: "arena" },
    { text: "The gymnasium at its morning best: ropes swinging, the bouldering wall busy, and Coach Delgado in the middle of it with a whistle and a clipboard she never looks at." },
    { when: F("talk_rox_promise"), say: "rox", text: "\"Rookie! You came. I'd have bet against it. Glad I didn't.\"" },
    { when: AND(F("talk_rox_promise"), NF("talk_rox_came")), ...AFF("rox", 1, "Kept his word and came to the gym") },
    { when: F("talk_rox_promise"), flag: "talk_rox_came" },
    { when: NF("talk_rox_promise"), say: "rox", text: "\"Rookie. First day of ranked, and you're in my gym instead of at the board. Good instinct.\"" },
    { say: "rox", text: (s) => s.minutes < 540 ? "\"Orientation's at nine. Dr. Vicar will talk forty minutes and I'll talk forty seconds, and you'll remember mine. Go stretch.\"" : "\"Shouldn't you be at Orientation? Not my whistle, not my problem. Stretch while you're here.\"" },
    { jump: "done" },
    { label: "arena" },
    { text: "The Great Arena is nearly empty: a handful of Battle Team players on the stage and Coach Delgado at its edge with a stopwatch." },
    { say: "rox", text: "\"Stands are open, rookie, stage isn't. First day of ranked and half your year challenged the person right above them. Smart. The other half challenged somebody they don't like. Less smart. More fun.\"" },
    { label: "done" },
    ...END("talk_rox_day2", [{ say: "rox", text: "\"Rookie. Legs.\"" }])
  ]
});

scene("talk_rox_classes", {
  steps: [
    ...HEAD("rox", "talk_rox_classes", MEET.rox),
    { when: ON(/^campus_west__1$/), jump: "dome" },
    { when: ON(/^campus_west__0$/), jump: "arena" },
    { say: "rox", text: (s) => s.day === 3 ? "\"Practicum at eleven-thirty, Trial Domes. Table manners. You'll shuffle in front of me until I can't hear it.\"" : "\"Practicum again at eleven-thirty. Wednesday you shuffled like a man defusing a bomb. Today, shuffle like you own the bomb.\"" },
    { jump: "done" },
    { label: "arena" },
    { say: "rox", text: "\"Friday practice. Watch the reserves' hands, rookie. The cards lie. The hands don't.\"" },
    LEARN("rox_x_watches_hands"),
    { jump: "done" },
    { label: "dome" },
    { text: "Trial Dome 1 after Practicum: decks being boxed, sleeves picked off the floor, and Coach Delgado sitting backward on the judge's chair with her arms folded on the backrest." },
    { say: "rox", text: (s) => s.day === 3 ? "\"First Practicum. Half of you cut the deck like it owed you money. Presenting is a courtesy, rookie. Your opponent should never have to reach.\"" : "\"Better. Your hands still shake, but now they shake in the right order. That's progress.\"" },
    { when: (s) => s.day !== 3, ...TELL("rox", "rowan_x_hands_shake") },
    { choice: [
      { text: "\"Can I run the shuffle drill again?\"", when: NF("talk_rox_drill"), steps: [
        { say: "rox", text: "\"Now? Practicum's over.\" She looks at you a moment. \"Again, then. Riffle, square, cut, present. Ten times. I'm counting.\"" },
        LEARN("rox_habit"),
        { text: "Ten times. By the eighth your hands have mostly stopped arguing with you." },
        AFF("rox", 1, "Stayed to drill after Practicum"), { flag: "talk_rox_drill" }, { time: 15 }] },
      { text: "Leave." }] },
    { label: "done" },
    ...END("talk_rox_classes", [{ say: "rox", text: "\"Riffle, square, cut, present. In your sleep, rookie.\"" }])
  ]
});

scene("talk_rox_club_fair", {
  steps: [
    ...HEAD("rox", "talk_rox_club_fair", MEET.rox),
    { say: "rox", text: "\"No, the Battle Team didn't have a stall at the fair. Never has. The team doesn't recruit off a folding table, rookie.\"" },
    { say: "rox", text: "\"You want to play for this school, climb. Get noticed. Turn up to conditioning. That last part's the only one I control.\"" },
    NOTE("rox", "The Battle Team never has a stall at the Club Fair: 'The team doesn't recruit off a folding table.'"),
    LEARN("rox_like_2"),
    { choice: [
      { text: "\"What's conditioning got to do with cards?\"", steps: [ME("\"What's conditioning got to do with cards?\""),
        { say: "rox", text: "\"Everything that happens in hour three of a tournament. Your brain's a muscle with a bad attitude. You feed it, you rest it, you make it run.\"" }] },
      { text: "Leave." }] },
    ...END("talk_rox_club_fair", [{ say: "rox", text: "\"Climb, rookie.\"" }])
  ]
});

scene("talk_rox_bonfire", {
  steps: [
    ...HEAD("rox", "talk_rox_bonfire", MEET.rox),
    { text: "Saturday, early. The gym is thin: a few upper-years, and three first-years who smell faintly of woodsmoke and regret." },
    { say: "rox", text: "\"Bonfire crowd! I can smell it on you from here. Good. Whatever you did last night, sweat it out.\"" },
    { say: "rox", text: "\"Firelight duels, I heard. Somebody played a whole game by the light of a burning deck chair. That's the kind of nerve I can work with.\"" },
    ...END("talk_rox_bonfire", [{ say: "rox", text: "\"Water. Then rope. Go.\"" }])
  ]
});

scene("talk_rox_town", {
  steps: [
    ...HEAD("rox", "talk_rox_town", MEET.rox),
    { say: "rox", text: (s) => s.day === 6 ? "\"Town Saturday, and you're in my gym instead of on a cart to Port Mulligan? Rookie, I'm starting to like you, and I don't like that.\"" : "\"Sunday. I'm here because the gym's open and I've got nowhere better to be. What's your excuse?\"" },
    { when: (s) => s.day !== 6, ...LEARN("rox_x_nowhere_better") },
    { choice: [
      { text: "\"Same as yours.\"", steps: [
        { say: "rox", text: "\"Ha!\" The bark. \"Grab a rope.\"" },
        { when: NF("talk_rox_weekend"), ...AFF("rox", 1, "Turned up to the gym on the weekend") }, { flag: "talk_rox_weekend" }] },
      { text: "\"Just passing through.\"", steps: [{ say: "rox", text: "\"Pass through faster, then. Laps are a kind of passing.\"" }] }] },
    ...END("talk_rox_town", [{ say: "rox", text: "\"Rope's still there, rookie.\"" }])
  ]
});

scene("talk_rox_beach", {
  steps: [
    ...HEAD("rox", "talk_rox_beach", MEET.rox),
    { text: "Coach Delgado comes up the cove at a steady run in a T-shirt that says ONE MORE, touches the rope swing's palm and runs back down the sand." },
    { say: "rox", text: "\"Rookie! Cove mile. Sand's the best coach on this island: it never lets you coast.\"" },
    { say: "rox", text: "\"Go enjoy your Beach Day. Volleyball counts as conditioning if you dive. Don't tell anybody I said that.\"" },
    ...END("talk_rox_beach", [{ text: "\"Dive, rookie!\" She's already running." }])
  ]
});

scene("talk_rox_week2", {
  steps: [
    ...HEAD("rox", "talk_rox_week2", MEET.rox),
    { when: ON(/^campus_west__1$/), jump: "dome" },
    { when: ON(/^campus_west__0$/), jump: "arena" },
    { say: "rox", text: (s) => (s.day < 9 || (s.day === 9 && s.minutes < 630)) ? "\"Tuesday is Physical Conditioning. Baseline tests: resting pulse, grip, posture at a table, and a mile along the cove road. Eat breakfast. Not a big one.\"" : "\"I've got your baseline in a folder now, rookie. Your grip is fine. Your pulse at the table isn't. We'll work on that.\"" },
    { when: (s) => !(s.day < 9 || (s.day === 9 && s.minutes < 630)), ...WITNESS(["rox", "rowan"], "rowan_x_table_pulse") },
    { jump: "done" },
    { label: "dome" },
    { say: "rox", text: "\"Second week of Practicum. You present the deck like you mean it now. Next comes doing it with somebody staring at you, which is the whole point.\"" },
    { jump: "done" },
    { label: "arena" },
    { say: "rox", text: "\"Second week, and the first-years show up in the stands like it's a zoo. Fine. Learn something. Watch hands, not cards.\"" },
    LEARN("rox_x_watches_hands"),
    { label: "done" },
    ...END("talk_rox_week2", [{ say: "rox", text: "\"Hands, rookie. Not cards.\"" }])
  ]
});

// ═══════════ Nurse Moreau ═══════════
scene("talk_camille_post_placement", {
  steps: [
    ...HEAD("camille", "talk_camille_post_placement", MEET.camille),
    { text: "The infirmary smells of antiseptic and barley sugar. Nurse Moreau is restocking the dispensary hatch with the air of someone who has had an afternoon." },
    { say: "camille", text: "\"Placement day. Two nosebleeds, one faint, and a boy who bit his own tongue in round three. Very dramatic. He won, apparently, so he's thrilled.\"" },
    { say: "camille", text: "\"And you. Sit a moment. When did you last eat?\"" },
    LEARN("camille_habit"),
    { choice: [
      { text: "\"Lunch. Mama Odalys didn't give me a choice.\"", when: (s) => !!s.flags["had_lunch"], steps: [
        { say: "camille", text: "\"Good. She never does.\" A barley sugar goes into your palm anyway. \"That's for the afternoon you've had. Supper at the Commons is at six. Eat that too.\"" },
        LEARN("camille_like_4"),
        AFF("camille", 1, "Answered honestly when she asked when he last ate")] },
      { text: "\"Honestly? On the ferry.\"", when: (s) => !s.flags["had_lunch"], steps: [
        { text: "She nods as if you had confirmed a diagnosis and puts a barley sugar in your palm." },
        { say: "camille", text: "\"Thank you for the true answer. Supper at the Commons is at six. Mama Odalys will finish what I started.\"" },
        LEARN("camille_like_4"),
        AFF("camille", 1, "Answered honestly when she asked when he last ate")] },
      { text: "\"I'm fine.\"", steps: [{ say: "camille", text: "\"That's my line.\" A tired, kind smile. \"Eat at six anyway. Doctor's orders. Well. Nurse's.\"" }, LEARN("camille_dislike_1")] }] },
    ...END("talk_camille_post_placement", [{ say: "camille", text: "\"Supper at six. I'll know if you didn't.\"" }])
  ]
});

scene("talk_camille_day2", {
  steps: [
    ...HEAD("camille", "talk_camille_day2", MEET.camille),
    { say: "camille", text: "\"At Orientation they had me stand up, say 'infirmary', and sit down again. That was my whole speech. I've given worse.\"" },
    { say: "camille", text: "\"First day of ranked play, and already a sprained thumb. Someone slammed a card down to make a point. The point was taken. So was the thumb.\"" },
    ...END("talk_camille_day2", [{ say: "camille", text: "\"Gently with the cards, please. They don't mind, but your thumbs do.\"" }])
  ]
});

scene("talk_camille_classes", {
  steps: [
    ...HEAD("camille", "talk_camille_classes", MEET.camille),
    { say: "camille", text: (s) => s.day === 3 ? "\"First morning of classes. A boy fell asleep in Lore and met the desk with his forehead. He's fine. Prof. Ashdown walked him here herself and apologized four times. I think that frightened him more than the desk.\"" : "\"Friday. Classes, then the bonfire. I've put out the burn gel already. I'm not a pessimist; I've just done this before.\"" },
    { say: "camille", text: "\"How are your hands? Coach Delgado says the shaking is a leg problem. I say it's an adrenaline problem. We're both a little right.\"" },
    TELL("camille", "rowan_x_hands_shake"),
    { choice: [
      { text: "\"How are you holding up?\"", when: NF("talk_camille_asked"), steps: [ME("\"How are you holding up?\""),
        { text: "She opens her mouth to say she's fine. You wait. She closes it again." },
        { say: "camille", text: "\"Tired. It's only the first week and I'm tired. Thank you for waiting for the real answer. Most people don't.\"" },
        AFF("camille", 2, "Asked how she was, and waited for the real answer"), { flag: "talk_camille_asked" },
        NOTE("camille", "If you wait for the real answer, she admits she is tired, even in the first week."), LEARN("camille_like_5", "camille_9")] },
      { text: "Leave her to her chart." }] },
    ...END("talk_camille_classes", [{ say: "camille", text: "\"Water and sleep. I prescribe them to everyone except myself.\"" }])
  ]
});

scene("talk_camille_club_fair", {
  steps: [
    ...HEAD("camille", "talk_camille_club_fair", MEET.camille),
    { say: "camille", text: "\"The outdoor club signed up a boy before its leader had finished the safety talk. He came straight here afterward for bandages. 'Just in case.' I like that he plans his injuries.\"" },
    { say: "camille", text: "\"I had a table at the fair too, you know. Sunscreen, and a sign that said FREE. Nobody took any. Next week I'll be treating all of them.\"" },
    ...END("talk_camille_club_fair", [{ say: "camille", text: "\"The sunscreen is still free. Still nobody takes it.\"" }])
  ]
});

scene("talk_camille_bonfire", {
  steps: [
    ...HEAD("camille", "talk_camille_bonfire", MEET.camille),
    { when: (s) => s.day !== 5, jump: "morning" },
    { say: "camille", text: "\"Bonfire night. I keep the kettle on and the door open. Somebody always comes, usually with a marshmallow burn and a story.\"" },
    { say: "camille", text: "\"Go and enjoy it. Sit upwind. And if anyone tries to jump the fire, tell them the nurse said no. Tell them she said it very calmly.\"" },
    { jump: "done" },
    { label: "morning" },
    { say: "camille", text: "\"The morning after. Three small burns, a splinter the size of a pencil, and a sprained ankle from a dance I'm told was ironic.\"" },
    { say: "camille", text: "\"Nobody's badly hurt. That's a good bonfire. I've seen the other kind.\"" },
    { label: "done" },
    ...END("talk_camille_bonfire", [{ say: "camille", text: (s) => s.day === 5 ? "\"Upwind.\"" : "\"Ironic dancing. Truly the most dangerous kind.\"" }])
  ]
});

scene("talk_camille_town", {
  steps: [
    ...HEAD("camille", "talk_camille_town", MEET.camille),
    { when: (s) => s.day !== 6, jump: "sunday" },
    { say: "camille", text: "\"Town Saturday. I'm on call. The visiting doctor only comes on the Thursday ferry, so this weekend the island has me and a jar of barley sugar.\"" },
    LEARN("camille_1"),
    { choice: [
      { text: "\"Want anything from town?\"", steps: [ME("\"Want anything from town?\""),
        { text: "She hesitates, as if it were rude to want something." },
        { say: "camille", text: "\"...Lavender. Anything lavender. Soap, candy, I don't mind. No, forget I said it. That's not your job.\"" },
        { flag: "talk_camille_lavender" }, NOTE("camille", "Likes lavender, hard candy and quiet. Would never ask anyone to bring her anything."), LEARN("camille_like_6")] },
      { text: "Leave her to it." }] },
    { jump: "done" },
    { label: "sunday" },
    { say: "camille", text: "\"Sunday. Quiet, mostly. People write letters home, and then they come here, because writing letters home made them feel strange.\"" },
    { label: "done" },
    ...END("talk_camille_town", [{ say: "camille", text: (s) => s.flags.talk_camille_lavender ? "\"Forget the lavender. Really.\" She does not sound as if she means it." : "\"I'm on call. Which mostly means I'm here.\"" }])
  ]
});

scene("talk_camille_beach", {
  steps: [
    ...HEAD("camille", "talk_camille_beach", MEET.camille),
    { when: ON(/^tide$/), jump: "cove" },
    { say: "camille", text: (s) => s.minutes < 840 ? "\"Beach Day. In a few hours my waiting room will be full of people the color of lobsters. At two I'm going down to the cove with a bag of sunscreen to prevent it. It won't work.\"" : "\"Here they come. Pink, happy and astonished, every one of them, as if the sun had never been mentioned to them before.\"" },
    { jump: "done" },
    { label: "cove" },
    { text: "Nurse Moreau sits on a driftwood log in the shade of the leaning palm with a canvas first-aid bag, holding out a bottle of sunscreen in each hand like a crossing guard." },
    { say: "camille", text: "\"Sunscreen. Every two hours. I'm saying it to everyone. The tall boy in the straw hat is already pink, and he's been here twenty minutes.\"" },
    { choice: [
      { text: "\"I'll take a bottle around to the others.\"", when: NF("talk_camille_sunscreen"), steps: [
        { show: ["baylee", "nathan"] },
        { text: "You make a round of the towels. Nathan argues. Baylee says \"Thanks\" and turns the color of the bottle cap anyway." },
        LEARN("baylee_x_sunburn"),
        { say: "camille", text: "\"Help I don't have to supervise. You have no idea how rare that is.\"" },
        LEARN("camille_like_3"),
        AFF("camille", 1, "Handed out sunscreen at the cove"), { flag: "talk_camille_sunscreen" }, { time: 15 }] },
      { text: "Take some sunscreen and go." }] },
    { label: "done" },
    ...END("talk_camille_beach", [{ say: "camille", text: "\"Every two hours. I have a watch.\"" }])
  ]
});

scene("talk_camille_week2", {
  steps: [
    ...HEAD("camille", "talk_camille_week2", MEET.camille),
    { say: "camille", text: "\"Second week. The novelty wears off and the real complaints start. Headaches. Can't sleep. Stomachaches nobody can explain until you ask about home.\"" },
    { say: "camille", text: "\"If you can't sleep, come and tell me. It isn't weakness. It's information. Ms. Kirishima says that, and she's right.\"" },
    { choice: [
      { text: "\"And you? Are you sleeping?\"", steps: [ME("\"And you? Are you sleeping?\""),
        { say: "camille", text: "\"I slept on Sunday.\" She almost makes it sound like a joke. \"Thank you for asking. Go on, before I take your pulse out of spite.\"" },
        LEARN("camille_9"),
        { when: NF("talk_camille_asked"), ...AFF("camille", 1, "Asked how she was sleeping") }, { flag: "talk_camille_asked" }] },
      { text: "Leave her to her chart." }] },
    ...END("talk_camille_week2", [{ say: "camille", text: "\"Information, not weakness. Off you go.\"" }])
  ]
});

scene("talk_camille_tod", {
  steps: [
    ...HEAD("camille", "talk_camille_tod", MEET.camille),
    { when: (s) => s.day !== (s.vars.tod_day || 0), jump: "after" },
    { text: "The infirmary lamp is still lit. Nurse Moreau sits at the desk in a cardigan over her scrubs, a mug gone cold beside her chart." },
    { say: "camille", text: "\"A late night on the beach? I could hear it from here. Nobody's hurt, I hope. Nobody's too sad?\"" },
    TELL("camille", "rowan_x_at_truth_or_dare"),
    { say: "camille", text: "\"Water, then bed. Whatever you heard tonight will still be true in the morning, and you'll carry it better after some sleep.\"" },
    { jump: "done" },
    { label: "after" },
    { say: "camille", text: "\"You look like someone who was up very late at a fire, saying true things. I see the faces at breakfast. Drink some water.\"" },
    TELL("camille", "rowan_x_at_truth_or_dare"),
    { say: "camille", text: "\"Secrets are heavy. If one of yours needs putting down somewhere, this room is very good at not repeating things.\"" },
    { label: "done" },
    ...END("talk_camille_tod", [{ say: "camille", text: "\"Water. Bed. In that order.\"" }])
  ]
});

// ═══════════ Prof. Ashdown ═══════════
scene("talk_ashdown_post_placement", {
  steps: [
    ...HEAD("ashdown", "talk_ashdown_post_placement", MEET.ashdown),
    { text: "Prof. Ashdown stands at the edge of the path with her hands in two of her many pockets, looking north at the volcano. When she notices you noticing, she looks at her watch instead." },
    LEARN("ashdown_x_watches_volcano"),
    { say: "ashdown", text: "\"Mr. Vance. The placements are over, I gather. I don't follow the ladder, I'm afraid. I follow pottery. It moves more slowly and it's more honest about its age.\"" },
    LEARN("ashdown_x_pottery"),
    { say: "ashdown", text: "\"Lore and History is Wednesday morning. Bring a pencil. We don't photograph sources in my class; we look at them first.\"" },
    LEARN("ashdown_like_2"),
    { choice: [
      { text: "\"What are you looking at up there?\"", steps: [ME("\"What are you looking at up there?\""),
        { say: "ashdown", text: "\"The weather.\" Briskly. \"It comes over the rim in the afternoons. Stay on the paths, Mr. Vance.\"" }, LEARN("ashdown_dislike_5")] },
      { text: "\"I'll bring a pencil.\"", steps: [{ say: "ashdown", text: "\"Bring two. Somebody always forgets.\"" }] }] },
    ...END("talk_ashdown_post_placement", [{ say: "ashdown", text: "\"Two pencils, Wednesday.\"" }])
  ]
});

scene("talk_ashdown_day2", {
  steps: [
    ...HEAD("ashdown", "talk_ashdown_day2", MEET.ashdown),
    { text: "Prof. Ashdown's office door stands open: maps pinned three deep, a tray of potsherds labeled in a tiny hand, and a kettle that has seen fieldwork." },
    LEARN("ashdown_x_pottery"),
    { say: "ashdown", text: "\"I had four minutes at Orientation and spent three of them on the reading list. Nobody wrote it down. I've pinned it to the door, for the brave.\"" },
    { choice: [
      { text: "\"Is there tea going?\"", when: NF("talk_ashdown_tea"), steps: [
        { text: "She pours it black and strong into a dented tin mug and hands it over without asking how you take it. Clearly, you take it like this." },
        { say: "ashdown", text: "\"Fieldwork tea. It's meant to stand a spoon up. You'll get used to it, or you won't, and either way you'll be awake.\"" },
        LEARN("ashdown_like_5"),
        AFF("ashdown", 1, "Accepted her fieldwork tea"), { flag: "talk_ashdown_tea" }, { time: 15 }] },
      { text: "Copy down the reading list from the door.", steps: [
        { text: "Eleven titles, two of them out of print, one annotated in pencil: skip chapter four; it's wrong." },
        NOTE("ashdown", "Pinned her reading list to her office door 'for the brave'. Thinks chapter four of one standard text is wrong."), LEARN("ashdown_x_reading_list")] },
      { text: "Leave." }] },
    ...END("talk_ashdown_day2", [{ say: "ashdown", text: "\"The list is on the door, Mr. Vance.\"" }])
  ]
});

scene("talk_ashdown_classes", {
  steps: [
    ...HEAD("ashdown", "talk_ashdown_classes", MEET.ashdown),
    { when: (s) => s.day !== 3, jump: "fri" },
    { say: "ashdown", text: "\"You took notes by hand. Do you know how rare that is now? Half the hall photographed my slides, and the other half photographed the half that photographed.\"" },
    TELL("ashdown", "rowan_x_handwritten_notes"),
    { say: "ashdown", text: "\"Card text, flavor text, the Founder's tales. Three kinds of source, three kinds of trust. By the midterm you'll need to know which is which.\"" },
    { jump: "ask" },
    { label: "fri" },
    { say: "ashdown", text: "\"I've read the first response papers. Most of you trust the flavor text far too much. It was written by people who wanted a card to sound exciting. That isn't the same as true.\"" },
    { label: "ask" },
    { choice: [
      { text: "\"How far should I trust the Founder's tales?\"", steps: [ME("\"How far should I trust the Founder's tales?\""),
        { say: "ashdown", text: "\"Mr. Kaboom's tales are an excellent primary source.\" A dry pause. \"For what Mr. Kaboom believes.\"" },
        NOTE("ashdown", "On the Founder's tales: 'an excellent primary source. For what Mr. Kaboom believes.'"), LEARN("ashdown_x_on_chuck_tales")] },
      { text: "Leave it there." }] },
    ...END("talk_ashdown_classes", [{ say: "ashdown", text: "\"Sources, Mr. Vance. And how far to trust each.\"" }])
  ]
});

scene("talk_ashdown_club_fair", {
  steps: [
    ...HEAD("ashdown", "talk_ashdown_club_fair", MEET.ashdown),
    { say: "ashdown", text: "\"Did you join anything at the fair? Good. Clubs are where people learn to share a room. That's harder than anything on my syllabus.\"" },
    { say: "ashdown", text: "\"No, there's no archaeology club. I'd have to run it, and I'd spend the whole year telling people not to dig.\"" },
    LEARN("ashdown_like_4"),
    ...END("talk_ashdown_club_fair", [{ say: "ashdown", text: "\"Still no archaeology club, Mr. Vance. Still no digging.\"" }])
  ]
});

scene("talk_ashdown_week2", {
  steps: [
    ...HEAD("ashdown", "talk_ashdown_week2", MEET.ashdown),
    { when: ON(/^gate$/), jump: "gate" },
    { say: "ashdown", text: "\"Second week. My reading list has been taken off the door twice by people who meant to bring it back. I've pinned up a third. I'm an optimist about paper.\"" },
    { when: (s) => s.day >= 13, jump: "done" },
    { say: "ashdown", text: "\"On Saturday there's a field section: a walk to the old ruins field, beyond the rope bridge. Sign up here. Boots and water. It counts as study.\"" },
    LEARN("ashdown_x_field_section", "ashdown_1"),
    { choice: [
      { text: "\"Put me down for it.\"", when: NF("talk_ashdown_field"), steps: [
        { say: "ashdown", text: "\"Done. Boots, water, a hat. And you stay with the group, Mr. Vance. Everyone does.\"" },
        { flag: "talk_ashdown_field" }, NOTE("ashdown", "Leads an optional field section to the ruins field on Saturday, Day 13. Roll call at the main gate, 11:00.")] },
      { text: "\"I'll think about it.\"" }] },
    { jump: "done" },
    { label: "gate" },
    { text: "At the main gate Prof. Ashdown has a clipboard, a canvas satchel of trowels she clearly has no intention of letting anyone use, and a hat with a chin strap." },
    { say: "ashdown", text: "\"Roll call at eleven. Boots? Good. Water? Good. The rule today is simple: we look, we draw, we take nothing and we move nothing. And we stay on the path.\"" },
    LEARN("ashdown_like_4", "ashdown_dislike_5", "ashdown_x_field_section"),
    { label: "done" },
    ...END("talk_ashdown_week2", [{ say: "ashdown", text: "\"Stay on the paths, Mr. Vance.\"" }])
  ]
});

// ═══════════ Prof. Santángel ═══════════
scene("talk_santangel_post_placement", {
  steps: [
    ...HEAD("santangel", "talk_santangel_post_placement", MEET.santangel),
    { text: "Under the colonnade, Prof. Santángel stands before the ladder board with his hands behind his back. The upper years' names fill it; the bottom rows are still blank." },
    { say: "santangel", text: "\"Tomorrow at seven forty-five those rows fill with your year. A hundred and forty-four names, and every one of them believes the number beside it is an opinion.\"" },
    { say: "santangel", text: (s) => WON(s) ? "\"I watched four minutes of your first game. You found the right line and then checked it twice. Once would have been adequate.\"" : "\"I watched four minutes of your first game. You saw the right line, and then you looked away from it. Remember that feeling. It is expensive.\"" },
    LEARN("santangel_habit"),
    TELL("santangel", "rowan_x_placement_record"),
    LEARN("santangel_x_watched_rowan"),
    { choice: [
      { text: "\"Was it adequate?\"", steps: [ME("\"Was it adequate?\""),
        { say: "santangel", text: "\"Do not ask for the word, Vance. Earn it where I can see you.\" He turns back to the board." }, LEARN("santangel_2")] },
      { text: "Say nothing and look at the board with him.", steps: [
        { text: "For a minute neither of you speaks. Then, without looking at you:" },
        { say: "santangel", text: "\"Good. Most people talk.\"" },
        AFF("santangel", 1, "Stood at the board with him in silence")] }] },
    ...END("talk_santangel_post_placement", [{ say: "santangel", text: "\"Seven forty-five, Vance.\"" }])
  ]
});

scene("talk_santangel_day2", {
  steps: [
    ...HEAD("santangel", "talk_santangel_day2", MEET.santangel),
    { when: ON(/^campus_core__4$/), jump: "office" },
    { when: ON(/^campus_west$/), jump: "terraces" },
    { text: "The Quad is full before breakfast is over. Prof. Santángel stands by the main steps with no notes, watching the board finish its clatter." },
    { say: "santangel", text: (s) => s.minutes < 485 ? "\"In a few minutes I shall tell three hundred people that the ladder does not lie. It does, occasionally. It lies less than they do.\"" : "\"I have just told three hundred people that the ladder does not lie. It does, occasionally. It lies less than they do.\"" },
    { jump: "done" },
    { label: "office" },
    { text: "Prof. Santángel's office: a chessboard with no pieces, a single espresso cup, and a whiteboard on which someone has written TEMPO and then, much smaller, nothing else." },
    LEARN("santangel_like_6"),
    { say: "santangel", text: "\"Tempo and Resource is Thursday. Begin a ledger today: every game, every turn, what you spent and what you got. You will hate it. Then you will be better.\"" },
    { choice: [
      { text: "\"Why a ledger?\"", steps: [ME("\"Why a ledger?\""),
        { say: "santangel", text: "\"Because memory flatters. Paper does not.\"" },
        NOTE("santangel", "Wants every Competitive Play student to keep a ledger of every turn: 'Memory flatters. Paper does not.'"), LEARN("santangel_x_ledger")] },
      { text: "Leave." }] },
    { jump: "done" },
    { label: "terraces" },
    { text: "On the Duel Terraces the first ranked games of the season are being played under striped awnings. Prof. Santángel walks the steps slowly, stopping at no table for longer than a turn." },
    { say: "santangel", text: "\"Everyone challenged upward today. Admirable, and predictable. Tomorrow someone will challenge downward to protect a rank. They will be correct, and nobody will admire it.\"" },
    { label: "done" },
    ...END("talk_santangel_day2", [{ say: "santangel", text: "\"The ledger, Vance.\"" }])
  ]
});

scene("talk_santangel_classes", {
  steps: [
    ...HEAD("santangel", "talk_santangel_classes", MEET.santangel),
    { say: "santangel", text: (s) => s.day === 3 ? "\"Your first classes: Lore and Practicum. Ashdown will teach you where the cards came from and Delgado how to hold them. I teach what to do with them. Thursday.\"" : "\"Yesterday I asked for ledgers kept in pencil. Ink is for people who think they will not be wrong.\"" },
    { choice: [
      { text: "\"I've started my ledger.\"", when: NF("talk_santangel_ledger"), steps: [
        { say: "santangel", text: "\"Show me in a month. If it is still being kept in a month, it will be the most valuable thing you own.\"" },
        TELL("santangel", "rowan_x_keeps_ledger"),
        AFF("santangel", 1, "Started keeping a ledger"), { flag: "talk_santangel_ledger" }] },
      { text: "\"Not yet.\"", when: NF("talk_santangel_ledger"), steps: [{ say: "santangel", text: "\"Then every game since Tuesday has been played twice for nothing. Begin tonight.\"" }] },
      { text: "Leave it there." }] },
    ...END("talk_santangel_classes", [{ say: "santangel", text: "\"In pencil, Vance.\"" }])
  ]
});

scene("talk_santangel_club_fair", {
  steps: [
    ...HEAD("santangel", "talk_santangel_club_fair", MEET.santangel),
    { say: "santangel", text: (s) => s.day === 3 ? "\"The fair. Clubs are where talent goes to be comfortable. I recommend at least one. Comfort is useful in small doses, like caffeine.\"" : "\"Today you sat through your first hour of Tempo and Resource. I call on students by ladder rank, top down. You were not called. Consider what it would take to be.\"" },
    { when: (s) => s.day !== 3, ...LEARN("santangel_x_calls_by_rank") },
    { choice: [
      { text: "\"What makes a question good, in your class?\"", steps: [ME("\"What makes a question good, in your class?\""),
        { say: "santangel", text: "\"Being new.\" Something in his face wakes up, briefly. \"Bring me one, Vance, and I will forgive a great deal.\"" },
        NOTE("santangel", "Values a genuinely new question above almost anything."), LEARN("santangel_like_1")] },
      { text: "Leave it there." }] },
    ...END("talk_santangel_club_fair", [{ say: "santangel", text: "\"A new question, Vance. Not a louder one.\"" }])
  ]
});

scene("talk_santangel_week2", {
  steps: [
    ...HEAD("santangel", "talk_santangel_week2", MEET.santangel),
    { say: "santangel", text: "\"The first printed sheet is up. Paper is slower than the board and more honest: someone has to stand in front of it and read.\"" },
    { say: "santangel", text: "\"You have played ranked for a week. Review your losses. Not the wins. The wins only tell you what you already know.\"" },
    LEARN("santangel_like_3"),
    { choice: [
      { text: "\"I went through my losses last night.\"", when: NF("talk_santangel_review"), steps: [
        { say: "santangel", text: "\"Unprompted?\" A pause. \"...Adequate.\"" },
        LEARN("santangel_habit"),
        TELL("santangel", "rowan_x_replays_losses"),
        { text: "He walks on. It takes you a moment to understand that you have just been given the highest mark he has." },
        AFF("santangel", 2, "Reviewed his losses unprompted"), { flag: "talk_santangel_review" }] },
      { text: "\"I'll start tonight.\"", steps: [{ say: "santangel", text: "\"'Tonight' is the right answer, Vance. 'I'll start' is not.\"" }] }] },
    ...END("talk_santangel_week2", [{ say: "santangel", text: "\"Losses, Vance. Not wins.\"" }])
  ]
});

// ═══════════ Dr. Blum ═══════════
scene("talk_blum_day2", {
  steps: [
    ...HEAD("blum", "talk_blum_day2", MEET.blum),
    { when: ON(/^campus_core__7$/), jump: "mess" },
    { text: "Dr. Blum's office door is propped open with a backgammon board. Inside, chalk dust lies on everything like a light snow." },
    LEARN("blum_like_3"),
    { jump: "talk" },
    { label: "mess" },
    { text: "At the end of a long table in the Mess, Dr. Blum eats soup with great concentration beside an open notebook covered in little trees of fractions." },
    { label: "talk" },
    { say: "blum", text: "\"Orientation! Very efficient. I lost my notes after the second slide and gave a much better talk. Where was I? Doesn't matter. Next Tuesday is mine: Probability and Game Theory.\"" },
    LEARN("blum_habit"),
    { choice: [
      { text: "\"Your glasses are on your head, Dr. Blum.\"", when: NF("talk_blum_glasses"), steps: [
        { text: "He reaches up, finds them, and looks at them with enormous affection, as if they had come home on their own." },
        { say: "blum", text: "\"So they are. Thank you. You'd be amazed how few people tell me. I think they find it charming. It is not charming. It is Tuesday.\"" },
        LEARN("blum_like_4"),
        AFF("blum", 1, "Kindly pointed out where his glasses were"), { flag: "talk_blum_glasses" }] },
      { text: "\"What will we cover first?\"", steps: [ME("\"What will we cover first?\""),
        { say: "blum", text: "\"The opening hand. Seven cards from a deck, and what you can expect to see. By hand, by table, and then by feel, which is the only one that helps at a real table.\"" }] },
      { text: "Leave him to it." }] },
    ...END("talk_blum_day2", [{ say: "blum", text: "\"Ah, hello again. Have you seen my... no. Never mind. They'll turn up.\"" }])
  ]
});

scene("talk_blum_classes", {
  steps: [
    ...HEAD("blum", "talk_blum_classes", MEET.blum),
    { say: "blum", text: (s) => s.day === 3 ? "\"First classes! I always eat lunch where I can hear students complaining about them. It's the best feedback there is, and it's free.\"" : "\"Friday! The end of the first week of anything is a wonderful sample. Small, noisy, and full of people who think it's representative.\"" },
    { say: "blum", text: "\"Luck, you see, is only the part of the math you haven't met yet. Next Tuesday I'll introduce you to a little more of it.\"" },
    NOTE("blum", "Says luck is 'only the part of the math you haven't met yet'."),
    LEARN("blum_x_luck_is_math"),
    { choice: [
      { text: "\"Do you play, Dr. Blum?\"", steps: [ME("\"Do you play, Dr. Blum?\""),
        { say: "blum", text: "\"Cards? A little, badly, happily. Backgammon, a lot, well, happily. Dice are honest. They don't pretend to remember anything.\"" }, LEARN("blum_like_3")] },
      { text: "Leave him to it." }] },
    ...END("talk_blum_classes", [{ text: "\"Cookie?\" He offers a tin. It is empty. He looks into it with mild surprise." }])
  ]
});

scene("talk_blum_club_fair", {
  steps: [
    ...HEAD("blum", "talk_blum_club_fair", MEET.blum),
    { when: ON(/^campus_core$/), jump: "quad" },
    { say: "blum", text: "\"Did the fair go well? I stood by the fountain for two hours with a backgammon board and recruited one pigeon. Expected value: slightly under one pigeon. I'm pleased.\"" },
    { jump: "ask" },
    { label: "quad" },
    { text: "Dr. Blum stands near the fountain with a backgammon board under one arm, looking hopefully at every stall in turn." },
    { say: "blum", text: "\"I'm looking for the backgammon club. There isn't one. I'm hoping one forms around me by chance. The odds are poor, but they aren't zero, and I have all afternoon.\"" },
    { label: "ask" },
    { choice: [
      { text: "\"Teach me backgammon sometime?\"", when: NF("talk_blum_bg"), steps: [ME("\"Teach me backgammon sometime?\""),
        { say: "blum", text: "\"Sometime! My favorite time. It's when everything good happens.\" He beams. \"Find me at lunch in the Mess, or by the sea on a Sunday. I'll bring the board. I'll try to bring the board.\"" },
        AFF("blum", 1, "Asked him to teach backgammon"), { flag: "talk_blum_bg" }] },
      { text: "Leave him to it." }] },
    ...END("talk_blum_club_fair", [{ say: "blum", text: "\"Still not zero. That's the beautiful part.\"" }])
  ]
});

scene("talk_blum_town", {
  steps: [
    ...HEAD("blum", "talk_blum_town", MEET.blum),
    { text: "In a corner of Café Cantrip, Dr. Blum sits with a coffee, a croissant and a notebook, attending to none of the three." },
    { say: "blum", text: "\"Saturday! A croissant with an expected value of exactly one croissant. Very restful. Everything else this week had a variance.\"" },
    { say: "blum", text: "\"Are you going to the Night Market tonight? I'm told there's a fortune-teller. I'd love to ask her about her error bars.\"" },
    ...END("talk_blum_town", [{ say: "blum", text: "\"Still one croissant. Remarkably stable.\"" }])
  ]
});

scene("talk_blum_beach", {
  steps: [
    ...HEAD("blum", "talk_blum_beach", MEET.blum),
    { text: "Under a striped umbrella at the top of the beach, Dr. Blum sits on a towel in a sun hat and a cardigan, a backgammon board open in front of him, playing both sides." },
    { say: "blum", text: "\"Beach Day! I'm losing to myself, the only way to be sure of a good opponent. A game? Dice, not cards. Pure luck, everyone says. They're wrong, of course.\"" },
    { choice: [
      { text: "Sit down and play a game.", when: NF("talk_blum_dice"), steps: [
        { text: "He teaches as he plays, losing his thread twice and deciding each time that the new one is better. You lose, narrowly, and come away knowing something about counting you can't quite put into words." },
        LEARN("blum_habit"),
        { say: "blum", text: "\"You see? Not luck. A bet you understood. That's the whole course, really. Don't tell the Registrar.\"" },
        AFF("blum", 1, "Played backgammon with him on the beach"), { flag: "talk_blum_dice" }, { time: 30 }] },
      { text: "\"Maybe later.\"" }] },
    ...END("talk_blum_beach", [{ say: "blum", text: "\"Later is also a fine time. Most of probability is about later.\"" }])
  ]
});

scene("talk_blum_week2", {
  steps: [
    ...HEAD("blum", "talk_blum_week2", MEET.blum),
    { say: "blum", text: (s) => s.day < 9 ? "\"Tomorrow, Probability! Bring a deck. Not to play: to count. We'll deal a thousand opening hands, and you'll be bored, and then suddenly you won't be.\"" : (s.day === 9 && s.minutes < 690) ? "\"Probability at eleven-thirty! Bring a deck. Not to play: to count. You'll be bored, and then suddenly you won't be.\"" : "\"You got the third problem wrong in the most interesting way. You were right about the wrong thing. That's halfway to being right about the right thing.\"" },
    { when: (s) => !(s.day < 9 || (s.day === 9 && s.minutes < 690)), ...LEARN("blum_like_1") },
    { when: F("talk_blum_glasses"), say: "blum", text: "\"And look.\" He taps the glasses on his nose. \"I found them myself this morning. On my head. Progress.\"" },
    ...END("talk_blum_week2", [{ say: "blum", text: "\"Where was I? Doesn't matter. This is better.\"" }])
  ]
});

// ═══════════ Prof. Helical ═══════════
scene("talk_helical_post_placement", {
  steps: [
    ...HEAD("helical", "talk_helical_post_placement", MEET.helical),
    { say: "helical", text: "\"Thirty-eight first-years, three rounds each, four tables, and one emitter in this dome flickered in round two. I do apologize, if it was yours. It was not the player. It was the lens.\"" },
    { say: "helical", text: "\"What you see on that table is a magic lantern with good manners. Please don't expect more of it. I have asked, and it declined.\"" },
    LEARN("helical_2"),
    { choice: [
      { text: "\"How does it actually work?\"", when: NF("talk_helical_how"), steps: [ME("\"How does it actually work?\""),
        { say: "helical", text: "\"Thank you, that's an excellent question. A reader under the felt knows which card is where. A core decides what it looks like. An emitter throws the light. Three parts, three ways to fail.\"" },
        AFF("helical", 1, "Asked how the tables work"), { flag: "talk_helical_how" },
        NOTE("helical", "Explains a holo-table as reader, core and emitter: 'three parts, three ways to fail'."), LEARN("helical_like_1")] },
      { text: "Leave him to the table." }] },
    ...END("talk_helical_post_placement", [{ say: "helical", text: "\"Mind the cable, please. It is older than you, and less forgiving.\"" }])
  ]
});

scene("talk_helical_day2", {
  steps: [
    ...HEAD("helical", "talk_helical_day2", MEET.helical),
    { text: "Trial Dome 2 hums. Prof. Helical sits on the witness bench beside a panel taken off the holo-table, sorting small glass lenses by some quality only he can see." },
    { say: "helical", text: "\"At Orientation I was introduced as 'the man who keeps the lights on'. It's accurate. I'd hoped for 'the man who keeps the lights on, mostly', which is more honest.\"" },
    { say: "helical", text: "\"First day of ranked play: seventy games on the domes. Forgive me if I look tired. It is my usual face.\"" },
    ...END("talk_helical_day2", [{ say: "helical", text: "\"Thank you for stopping. The tables need me rather more than I need sleep.\"" }])
  ]
});

scene("talk_helical_classes", {
  steps: [
    ...HEAD("helical", "talk_helical_classes", MEET.helical),
    { say: "helical", text: "\"Coach Delgado's Practicum was in Dome 1 at midday. Somebody dropped a deck box on the reader. It survived. I thanked it.\"" },
    { say: "helical", text: "\"If a table ever flickers during your game, raise your hand and call a judge. Not because it's dangerous. Because it's mine, and I want to know.\"" },
    NOTE("helical", "Wants to be told whenever a table flickers: 'Because it's mine, and I want to know.'"),
    LEARN("helical_1"),
    ...END("talk_helical_classes", [{ say: "helical", text: "\"If you lift a guard, do put it back. Thank you.\"" }, LEARN("helical_like_2")])
  ]
});

scene("talk_helical_club_fair", {
  steps: [
    ...HEAD("helical", "talk_helical_club_fair", MEET.helical),
    { say: "helical", text: "\"No, there was no stall for table engineering at the fair. Good. It would have flickered, and someone would have photographed it.\"" },
    { say: "helical", text: "\"The theater club asked whether I could make them a ghost for the autumn play. I said I could make a very convincing flat one. They seemed disappointed.\"" },
    { choice: [
      { text: "\"Could you? Make a real one?\"", steps: [ME("\"Could you? Make a real one?\""),
        { text: "Something passes over his face and is put away again, carefully, like a lens back in its case." },
        { say: "helical", text: "\"A flat one. Thank you. Shall we leave it there?\"" }, LEARN("helical_dislike_1")] },
      { text: "Leave him to his lenses." }] },
    ...END("talk_helical_club_fair", [{ say: "helical", text: "\"Forgive me. I'm in the middle of a calibration.\"" }])
  ]
});

scene("talk_helical_week2", {
  steps: [
    ...HEAD("helical", "talk_helical_week2", MEET.helical),
    { say: "helical", text: "\"The table in Dome 3 has developed opinions about blue. Every blue card arrives a moment late. I'm told the players have started calling it 'the slow sea'.\"" },
    { say: "helical", text: "\"I shall fix it tonight. Or tomorrow. The night is longer than it looks from out there.\"" },
    { choice: [
      { text: "\"Can I hold the light for you?\"", when: NF("talk_helical_lamp"), steps: [
        { text: "He looks at you as if nobody has asked that in years. Then he hands you a flashlight and points at a seam under the table, and for twenty minutes you hold the beam very still while he works." },
        { say: "helical", text: "\"Thank you. Truly. That was the steadiest light I've had in a long time.\"" },
        AFF("helical", 1, "Held the light while he worked"), { flag: "talk_helical_lamp" }, { time: 20 }] },
      { text: "Leave him to it." }] },
    ...END("talk_helical_week2", [{ say: "helical", text: "\"Dome 3 sends its regards. It is still late with the blues.\"" }])
  ]
});

// ═══════════ Ms. Laurent ═══════════
scene("talk_vivienne_post_placement", {
  steps: [
    ...HEAD("vivienne", "talk_vivienne_post_placement", MEET.vivienne),
    { text: "Ms. Laurent leans on a bollard at the harbor in sunglasses, watching the fishing boats come in as if they were contestants." },
    { say: "vivienne", text: (s) => "\"Placements done? " + PLACEMENT(s).rec + "? That's a story either way. Winning is a headline, losing is a comeback. The only thing that isn't a story is not turning up.\"" },
    TELL("vivienne", "rowan_x_placement_record"),
    { choice: [
      { text: "\"Do you miss the casting booth?\"", steps: [ME("\"Do you miss the casting booth?\""),
        { text: "For half a second the bright face slips, and a drier, more tired woman looks out of it." },
        { say: "vivienne", text: "\"'She retired at the top.' That's the line. It's a good line, isn't it?\" The smile comes back on like a studio light." },
        NOTE("vivienne", "Asked whether she misses casting, she answers with her own line: 'She retired at the top.'"), LEARN("vivienne_5")] },
      { text: "\"Enjoy the boats, Ms. Laurent.\"", steps: [{ say: "vivienne", text: "\"Always, darling. They have no idea anyone's watching. I find that terribly glamorous.\"" }, LEARN("vivienne_habit")] }] },
    ...END("talk_vivienne_post_placement", [{ text: "\"Darling.\" Two fingers raised from the bollard, as if to a camera." }])
  ]
});

scene("talk_vivienne_day2", {
  steps: [
    ...HEAD("vivienne", "talk_vivienne_day2", MEET.vivienne),
    { text: "The Broadcast Studio at midday: black walls, three cameras, and Ms. Laurent sitting on the casters' desk with her heels off, reading the morning's board on a monitor." },
    { say: "vivienne", text: "\"At Orientation I said 'Welcome back' and thirty people turned around in their seats. I still have it, darling. I'll always have that.\"" },
    LEARN("vivienne_habit"),
    { say: "vivienne", text: "\"A hundred and forty-four names on that board, and the cameras will only ever learn eight. Be one of the eight. Or be the one they can't explain.\"" },
    ...END("talk_vivienne_day2", [{ say: "vivienne", text: "\"Run along, Wildcard. I'm rehearsing being casual.\"" }])
  ]
});

scene("talk_vivienne_classes", {
  steps: [
    ...HEAD("vivienne", "talk_vivienne_classes", MEET.vivienne),
    { text: "Six black-jacketed students at the casters' desk, one red light, and Ms. Laurent pacing in front of them like a cat in front of a fish tank." },
    { say: "vivienne", text: "\"First week, and my class has already learned to say 'he stakes it' instead of 'he plays a card'. Next: silence. The hardest thing on air is saying nothing well.\"" },
    { choice: [
      { text: "\"Any advice for the other side of the camera?\"", steps: [ME("\"Any advice for the other side of the camera?\""),
        { say: "vivienne", text: "\"Never look at the camera, darling. Look at the table. The camera will find you. It always finds the one who isn't looking for it.\"" },
        LEARN("vivienne_like_4"),
        { when: NF("talk_vivienne_advice"), ...AFF("vivienne", 1, "Asked what she actually thinks") }, { flag: "talk_vivienne_advice" }] },
      { text: "Leave the class to it." }] },
    ...END("talk_vivienne_classes", [{ say: "vivienne", text: "\"Look at the table. Not the camera.\"" }])
  ]
});

scene("talk_vivienne_club_fair", {
  steps: [
    ...HEAD("vivienne", "talk_vivienne_club_fair", MEET.vivienne),
    { when: (s) => s.day !== 3, jump: "thu" },
    { text: "Near the Top Deck's stall, Ms. Laurent holds court in sunglasses, signing a flyer for a student who has clearly forgotten what he came to sign up for." },
    { say: "vivienne", text: "\"I'm recruiting crew for the Top Deck: cameras, cables, a floor manager with nerves of steel. Not you, darling. You're talent. Talent doesn't carry cables. It trips over them.\"" },
    LEARN("vivienne_x_top_deck_crew"),
    { jump: "done" },
    { label: "thu" },
    { say: "vivienne", text: "\"The fair was a triumph. Twelve sign-ups for the crew, and two of them can even lift things.\"" },
    { label: "done" },
    ...END("talk_vivienne_club_fair", [{ say: "vivienne", text: "\"Talent. Not cables.\"" }])
  ]
});

scene("talk_vivienne_town", {
  steps: [
    ...HEAD("vivienne", "talk_vivienne_town", MEET.vivienne),
    { text: "On the tiled terrace of Café Cantrip, Ms. Laurent sits behind enormous sunglasses with a coffee and a pastry she is not eating." },
    { say: "vivienne", text: (s) => s.day === 6 ? "\"Town Saturday! The whole hill has come down to look at shops it can't afford. I adore it. It's like the first day of a festival, before anyone's had a bad idea.\"" : "\"Sunday morning. I always take a table where I can see the harbor. Old habit: you watch for the boat that brings the crew.\"" },
    { choice: [
      { text: "\"Mind if I sit?\"", when: NF("talk_vivienne_sat"), steps: [
        { say: "vivienne", text: "\"Darling, I'd be offended if you didn't. Sit where the light's good. That's your left.\"" },
        { text: "For ten minutes she tells you about a final she once cast through a power cut, with all the voices. It is very good. You notice she never once says how it ended for her." },
        AFF("vivienne", 1, "Sat with her at the café"), { flag: "talk_vivienne_sat" }, { time: 15 }] },
      { text: "Leave her to the harbor." }] },
    ...END("talk_vivienne_town", [{ say: "vivienne", text: "\"Same table next weekend. I'm a creature of habit, and the light's good.\"" }])
  ]
});

scene("talk_vivienne_beach", {
  steps: [
    ...HEAD("vivienne", "talk_vivienne_beach", MEET.vivienne),
    { say: "vivienne", text: "\"Beach Day? Darling, I tan in the shade, with a coffee, a mile from the sand. Somebody has to keep the town glamorous while you're all getting sunburnt.\"" },
    { say: "vivienne", text: "\"Bring me back a story. Who fell off the rope swing? Who flirted with the lifeguard? I'll know if you've edited it.\"" },
    ...END("talk_vivienne_beach", [{ say: "vivienne", text: "\"A story. Unedited.\"" }])
  ]
});

scene("talk_vivienne_week2", {
  steps: [
    ...HEAD("vivienne", "talk_vivienne_week2", MEET.vivienne),
    { when: (s) => s.day === 9 && s.minutes >= 1110, jump: "premiere" },
    { say: "vivienne", text: (s) => s.day < 9 ? "\"Tuesday the Top Deck has its season premiere. Studio audience welcome, doors at six-thirty. Bex may pull someone up on air for thirty seconds. Wear something.\"" : "\"My class can finally say nothing on air without panicking, darling. It's the most beautiful silence I've heard in years.\"" },
    { when: (s) => s.day < 9, ...LEARN("bex_1", "bex_x_premiere") },
    { jump: "done" },
    { label: "premiere" },
    { show: "bex" },
    { text: "The ON AIR lamp is lit and the studio is packed for the Top Deck's season premiere. Ms. Laurent stands in the dark behind camera two, mouthing every line half a second before Bex says it." },
    { say: "vivienne", text: "\"Shh. She's good, isn't she? Better than I was at her age. Don't you ever tell her I said that, darling, or I'll have to retire again.\"" },
    LEARN("vivienne_x_rates_bex", "bex_1"),
    { label: "done" },
    ...END("talk_vivienne_week2", [{ text: "\"Darling.\" A finger to her lips, and a wink." }])
  ]
});

// ═══════════ Mr. Grieve ═══════════
scene("talk_silas_post_placement", {
  steps: [
    ...HEAD("silas", "talk_silas_post_placement", MEET.silas),
    { say: "silas", text: "\"Placements done?\" He doesn't wait for the answer; he's watching the sky over the point. \"Wind's backing south. Fair week coming.\"" },
    LEARN("silas_2"),
    { say: "silas", text: "\"Light goes on at dusk. Door stays shut. Visitors climb by my leave, and I don't give it the first week.\"" },
    NOTE("silas", "Keeps the lighthouse at Mulligan Point. Visitors climb only by his leave."),
    LEARN("silas_1"),
    { choice: [
      { text: "\"What birds are those, up high?\"", when: NF("talk_silas_birds"), steps: [ME("\"What birds are those, up high?\""),
        { text: "He looks at you properly for the first time." },
        { say: "silas", text: "\"Frigatebirds. High up, the weather's settled. Low, it isn't.\" A pause. \"You look at the sky. Good. Most don't.\"" },
        LEARN("silas_like_2"),
        AFF("silas", 1, "Noticed the birds"), { flag: "talk_silas_birds" }] },
      { text: "Nod, and leave him to it." }] },
    ...END("talk_silas_post_placement", [{ say: "silas", text: "\"Fair week.\"" }])
  ]
});

scene("talk_silas_day2", {
  steps: [
    ...HEAD("silas", "talk_silas_day2", MEET.silas),
    { when: ON(/^lighthouse$/), jump: "light" },
    { text: "Mr. Grieve is cutting back a hibiscus at the edge of the Quad with shears older than most of the faculty." },
    { say: "silas", text: "\"Board was clattering at quarter to eight. Gulls didn't care for it. Nor did I.\"" },
    { jump: "done" },
    { label: "light" },
    { text: "Mr. Grieve sits on the step of the keeper's cottage, splicing a rope." },
    { say: "silas", text: "\"First day of your game, then. Hm.\" He pulls the splice tight. \"That'll hold. Don't lean on it.\"" },
    { label: "done" },
    ...END("talk_silas_day2", [{ say: "silas", text: "\"Mm.\"" }])
  ]
});

scene("talk_silas_classes", {
  steps: [
    ...HEAD("silas", "talk_silas_classes", MEET.silas),
    { say: "silas", text: (s) => s.day === 3 ? "\"Bell rang for your first class at twenty to nine. I set that bell. It's two seconds fast. Always has been.\"" : "\"Bell's two seconds fast. Has been for thirty years. You'll stop hearing it by the end of term.\"" },
    { say: "silas", text: "\"Nobody's asked me to fix it. So it's not broken.\"" },
    NOTE("silas", "Sets the campus bell. Says it runs two seconds fast, and has for thirty years."),
    LEARN("silas_x_bell_fast"),
    ...END("talk_silas_classes", [{ say: "silas", text: "\"Two seconds.\"" }])
  ]
});

scene("talk_silas_club_fair", {
  steps: [
    ...HEAD("silas", "talk_silas_club_fair", MEET.silas),
    { say: "silas", text: "\"Outdoor club. They'll be wanting the jungle trail.\" He looks north. \"Paint marks on the trunks every hundred paces. Tell them to count. Not my business if they don't.\"" },
    { say: "silas", text: "\"It'll be my business when I'm out there at night with a lamp, looking for them.\"" },
    LEARN("silas_habit"),
    ...END("talk_silas_club_fair", [{ say: "silas", text: "\"Hundred paces. Count.\"" }])
  ]
});

scene("talk_silas_bonfire", {
  steps: [
    ...HEAD("silas", "talk_silas_bonfire", MEET.silas),
    { when: (s) => s.day !== 5, jump: "morning" },
    { say: "silas", text: "\"Fire's lit down at your cove. I can see it from the gallery.\" He looks east, then at you. \"Wind's onshore. Smoke'll go up the row. Tell your warden.\"" },
    { jump: "done" },
    { label: "morning" },
    { say: "silas", text: "\"Somebody burned a deck chair at your fire last night. Commons chair. I'll want the next one back unburned.\"" },
    { label: "done" },
    ...END("talk_silas_bonfire", [{ say: "silas", text: "\"Unburned.\"" }])
  ]
});

scene("talk_silas_town", {
  steps: [
    ...HEAD("silas", "talk_silas_town", MEET.silas),
    { when: ON(/^campus_core$/), jump: "clock" },
    { say: "silas", text: "\"Night market in the customs yard tonight. Mind the quay steps after dark. They're green with weed at the bottom, and they don't care who you are.\"" },
    { jump: "done" },
    { label: "clock" },
    { text: "The stair door of the clock tower stands open. Mr. Grieve comes down slowly, favoring his left knee, a brass winding key as long as your forearm in his hand." },
    { say: "silas", text: "\"Sundays I wind the clock. Eight minutes a face, four faces.\" He locks the door behind him. \"Nobody comes up. Nobody asks. Suits the clock.\"" },
    NOTE("silas", "Winds the clock tower on Sunday mornings. The key stays with him."),
    LEARN("silas_1"),
    { label: "done" },
    ...END("talk_silas_town", [{ say: "silas", text: "\"Mm.\"" }])
  ]
});

scene("talk_silas_beach", {
  steps: [
    ...HEAD("silas", "talk_silas_beach", MEET.silas),
    { say: "silas", text: "\"Your cove was loud today. Good. The island likes a bit of noise on a Sunday.\" He looks at the water. \"Tide turns at five. Tell them that, before the rope swing, next time.\"" },
    ...END("talk_silas_beach", [{ say: "silas", text: "\"Tide turns at five.\"" }])
  ]
});

scene("talk_silas_week2", {
  steps: [
    ...HEAD("silas", "talk_silas_week2", MEET.silas),
    { when: ON(/^lighthouse$/), jump: "light" },
    { when: (s) => DOW(s) === SUN, jump: "clock" },
    { say: "silas", text: "\"Paths are wearing where you all cut across the grass. I'll put stones down. You'll step round them.\"" },
    { jump: "done" },
    { label: "clock" },
    { say: "silas", text: "\"Eight minutes a face.\" The winding key goes back on his belt with the others." },
    { jump: "done" },
    { label: "light" },
    { text: "The light has just been lit; the lens turns slowly overhead, and its beam goes out across the bay and comes back." },
    { say: "silas", text: "\"Lit every night for a hundred and six years. I've done forty of them.\" He says it the way he says the weather: evidence, not a boast." },
    LEARN("silas_x_forty_years_light"),
    { choice: [
      { text: "\"Could I climb up, sometime?\"", steps: [ME("\"Could I climb up, sometime?\""),
        { say: "silas", text: "\"Sometime.\" A long pause, not unfriendly. \"Ask me again. Asking's half of it.\"" },
        LEARN("silas_like_3"),
        { flag: "talk_silas_climb" }] },
      { text: "Watch the beam go round once, then leave." }] },
    { label: "done" },
    ...END("talk_silas_week2", [{ say: "silas", text: "\"Weather's holding.\"" }])
  ]
});

// ═══════════ Ms. Vasquez ═══════════
scene("talk_selene_post_placement", {
  steps: [
    ...HEAD("selene", "talk_selene_post_placement", MEET.selene),
    { text: "Ms. Vasquez is sweeping the cedar deck in front of the spa, barefoot and unhurried, the silver rings on her toes catching the late sun." },
    { say: "selene", text: "\"We open tomorrow, at two. Today the steam is resting. So am I, mostly.\"" },
    { say: "selene", text: "\"You played this afternoon. It's in your hands. Come tomorrow and put it down in warm water. People forget to pick it up again. That's the idea.\"" },
    ...END("talk_selene_post_placement", [{ say: "selene", text: "\"Tomorrow, at two. The water will wait.\"" }])
  ]
});

scene("talk_selene_day2", {
  steps: [
    ...HEAD("selene", "talk_selene_day2", MEET.selene),
    { text: "The spa smells of cedar and something green. Steam drifts over the indoor pool; paper lamps glow along the reed mats. Ms. Vasquez is folding towels as if each one had asked her to." },
    { say: "selene", text: "\"First day open. The third-years come in to soak the board off. Your year comes next week, when the ladder has taught you where your shoulders are.\"" },
    { choice: [
      { text: "\"Do you hear a lot, in here?\"", steps: [ME("\"Do you hear a lot, in here?\""),
        { say: "selene", text: "\"I don't gossip.\" A low laugh. \"I listen. People put their secrets down in warm water and forget them. I just don't pick them up.\"" },
        NOTE("selene", "Keeps the campus spa. 'I don't gossip. I listen.'"), LEARN("selene_3")] },
      { text: "\"Maybe I'll come back for a soak.\"", steps: [{ say: "selene", text: "\"Mm. 'Maybe' is a very nice word. It leaves the door open.\"" }, LEARN("selene_habit")] }] },
    ...END("talk_selene_day2", [{ say: "selene", text: "\"Still here? Then sit. Being still is allowed.\"" }])
  ]
});

scene("talk_selene_classes", {
  steps: [
    ...HEAD("selene", "talk_selene_classes", MEET.selene),
    { say: "selene", text: (s) => s.day === 3 ? "\"First classes. Your neck says you sat in the third row and looked up at a screen for an hour and a half.\"" : "\"Friday. You've had a week of desks. I can see every one of them in the way you stand.\"" },
    { say: "selene", text: "\"Roll your shoulders back. No, slowly. There. Was that so hard?\"" },
    { choice: [
      { text: "\"Thank you, Ms. Vasquez.\"", when: NF("talk_selene_thanks"), steps: [
        { say: "selene", text: "\"Mm. Manners. You're welcome. Come back when the ladder has had a week of you.\"" },
        LEARN("selene_habit"),
        AFF("selene", 1, "Thanked her properly"), { flag: "talk_selene_thanks" }] },
      { text: "Leave, shoulders back.", steps: [{ say: "selene", text: "\"Better already.\"" }] }] },
    ...END("talk_selene_classes", [{ say: "selene", text: "\"Shoulders.\"" }])
  ]
});

scene("talk_selene_club_fair", {
  steps: [
    ...HEAD("selene", "talk_selene_club_fair", MEET.selene),
    { say: "selene", text: "\"Nobody puts up a stall for the spa at a fair. People find the spa. Usually in the second week, when their bodies send them.\"" },
    { say: "selene", text: "\"Did you join a club? Mm. You have the face of someone who signed up for one he didn't mean to.\"" },
    ...END("talk_selene_club_fair", [{ say: "selene", text: "\"The spa finds people. Not the other way around.\"" }])
  ]
});

scene("talk_selene_bonfire", {
  steps: [
    ...HEAD("selene", "talk_selene_bonfire", MEET.selene),
    { say: "selene", text: "\"Bonfire night, and the spa is empty. Perfect. The ones who come in tonight are the ones who don't like crowds. I like the ones who don't like crowds.\"" },
    { say: "selene", text: "\"You smell of woodsmoke already, or of wanting to go. Go. Come back after, if the night goes badly. Warm water forgives most things.\"" },
    ...END("talk_selene_bonfire", [{ say: "selene", text: "\"After. If it goes badly.\"" }])
  ]
});

scene("talk_selene_town", {
  steps: [
    ...HEAD("selene", "talk_selene_town", MEET.selene),
    { say: "selene", text: "\"Saturday. Everyone comes back from town with sore feet from the cobbles and nowhere to put them. Then they find me.\"" },
    { say: "selene", text: "\"If you go to the Night Market and the woman in the violet hood reads for you, don't tell me what she said. Let it soak.\"" },
    LEARN("oru_1"),
    ...END("talk_selene_town", [{ say: "selene", text: "\"Let it soak.\"" }])
  ]
});

scene("talk_selene_beach", {
  steps: [
    ...HEAD("selene", "talk_selene_beach", MEET.selene),
    { say: "selene", text: "\"Everyone's at the cove, so I have the steam to myself until they come back burnt. Then I'll have aloe, and very little sympathy.\"" },
    { say: "selene", text: "\"And you're the only person on this island who isn't sunburnt.\" She lets her eyes rest on you a moment, amused. \"Mm. Restraint. I like restraint.\"" },
    ...END("talk_selene_beach", [{ say: "selene", text: "\"The aloe is on the shelf. The sympathy is not.\"" }])
  ]
});

scene("talk_selene_week2", {
  steps: [
    ...HEAD("selene", "talk_selene_week2", MEET.selene),
    { say: "selene", text: "\"Second week. The regulars begin. A girl from the tower who comes at six and talks to nobody. A boy who soaks his hands after every ranked game and thinks I don't see.\"" },
    { say: "selene", text: (s) => ["day2", "classes", "club_fair", "bonfire", "town", "beach"].some(e => s.flags["talk_selene_" + e + "_seen"]) ? "\"And you, now and then. Don't look surprised. I notice the ones who come back.\"" : "\"You'll come too, sooner or later. Everyone's shoulders bring them here in the end.\"" },
    ...END("talk_selene_week2", [{ say: "selene", text: "\"Shoulders down. There.\"" }])
  ]
});

// ═══════════ Dex ═══════════
scene("talk_dex_post_placement", {
  steps: [
    ...HEAD("dex", "talk_dex_post_placement", MEET.dex),
    { text: "Outside the Sleeve & Binder, Dex is washing the shop window with a squeegee and a scowl, working around a display of single cards in little stands." },
    { say: "dex", text: "\"Shop's shut today. First day of term I give the window a wash and the kids a day to find their beds.\"" },
    { say: "dex", text: "\"You'll need sleeves. Everybody does. Come in tomorrow and I'll sell you the forty cards that go around the one you think you need.\"" },
    LEARN("dex_like_4"),
    ...END("talk_dex_post_placement", [{ say: "dex", text: "\"Tomorrow, kid. Nine sharp.\"" }])
  ]
});

scene("talk_dex_day2", {
  steps: [
    ...HEAD("dex", "talk_dex_day2", MEET.dex),
    { text: "The Sleeve & Binder is deep and narrow: glass counters of singles, a wall of binders, long boxes of bulk at a coin a card, and scarred tournament tables at the back." },
    { say: "dex", text: "\"Ranked opened this morning, so I was out of matte sleeves by noon. Every kid on the hill thinks a new sleeve is a new deck.\"" },
    { say: "dex", text: "\"Condition's everything. Cards, people. Don't sleeve a thing you haven't looked at properly.\"" },
    NOTE("dex", "Owns the Sleeve & Binder in Port Mulligan. 'Condition's everything. Cards, people.'"),
    LEARN("dex_1", "dex_like_2"),
    { choice: [
      { text: "\"What should a first-year buy first?\"", when: NF("talk_dex_advice"), steps: [ME("\"What should a first-year buy first?\""),
        { say: "dex", text: "\"Sleeves. A mat. Nothing else for a week.\" He pushes his glasses up. \"Kids come in wanting the card that wins. You asked the right question. I noticed.\"" },
        LEARN("dex_like_4"),
        AFF("dex", 1, "Asked what to buy, not what wins"), { flag: "talk_dex_advice" }] },
      { text: "Browse the bulk boxes for a while.", steps: [
        { text: "Twenty minutes, two hundred cards, three you'd want and one that makes you laugh out loud. Dex doesn't look up, but he's smiling into his beard." }, { time: 20 }] },
      { text: "Leave." }] },
    ...END("talk_dex_day2", [{ say: "dex", text: "\"Bulk's at the back, kid. Singles are behind glass for a reason.\"" }])
  ]
});

scene("talk_dex_classes", {
  steps: [
    ...HEAD("dex", "talk_dex_classes", MEET.dex),
    { say: "dex", text: "\"First week of classes. Means the mornings are dead and the afternoons are full of kids who just learned a word like 'tempo' and want a card for it.\"" },
    { say: "dex", text: "\"There isn't a card for tempo. There's forty cards, and how you play 'em.\"" },
    ...END("talk_dex_classes", [{ say: "dex", text: "\"Forty cards, kid.\"" }])
  ]
});

scene("talk_dex_club_fair", {
  steps: [
    ...HEAD("dex", "talk_dex_club_fair", MEET.dex),
    { say: "dex", text: "\"Club fair up the hill, I hear. Some kid came in asking if the shop wanted to sponsor his club. I asked which club. He said he hadn't decided yet.\"" },
    { say: "dex", text: "\"Friday Night Draft, eight o'clock. That's the only club I run. The fee's the packs; the prize is the packs.\"" },
    NOTE("dex", "Runs Friday Night Draft at the shop, Fridays at eight."),
    LEARN("dex_x_friday_draft"),
    ...END("talk_dex_club_fair", [{ say: "dex", text: "\"Friday. Eight. Bring coins, not excuses.\"" }])
  ]
});

scene("talk_dex_bonfire", {
  steps: [
    ...HEAD("dex", "talk_dex_bonfire", MEET.dex),
    { when: (s) => s.day !== 5, jump: "morning" },
    { text: "Friday Night Draft: two pods at the back tables, the crack of booster foil, and Dex walking the aisle with a coffee." },
    { say: "dex", text: "\"Half the hill's at your bonfire tonight, so the draft's all townies and stubborn kids. Stubborn's good. Stubborn kids turn into regulars.\"" },
    LEARN("dex_like_1", "dex_x_friday_draft"),
    { jump: "done" },
    { label: "morning" },
    { say: "dex", text: "\"Smells like smoke in here. Every uphill kid who walks in smells like your bonfire.\" He sniffs. \"Somebody burned a deck chair.\"" },
    { label: "done" },
    ...END("talk_dex_bonfire", [{ say: "dex", text: "\"Regulars, kid. That's the whole business.\"" }])
  ]
});

scene("talk_dex_town", {
  steps: [
    ...HEAD("dex", "talk_dex_town", MEET.dex),
    { when: (s) => s.day !== 6, jump: "sunday" },
    { say: "dex", text: "\"Town Saturday. Every uphill kid on the island in my shop, and maybe three of 'em buying.\" He sounds pleased anyway. \"Saturday Sanctioned at two. Eight players, single elimination. Mika judges.\"" },
    LEARN("dex_3", "mika_4"),
    { choice: [
      { text: "\"What's the sanctioned event like?\"", steps: [ME("\"What's the sanctioned event like?\""),
        { say: "dex", text: "\"Small. Honest. A win there counts on paper. Doesn't sound like much. Ask anybody who's got one.\"" }] },
      { text: "Leave him to the rush." }] },
    { jump: "done" },
    { label: "sunday" },
    { say: "dex", text: "\"Sunday morning. Quiet. Best time to look through a binder. Nobody breathing down your neck.\"" },
    { label: "done" },
    ...END("talk_dex_town", [{ say: "dex", text: (s) => s.day === 6 ? "\"Two o'clock. Back tables.\"" : "\"Take your time, kid. That's what Sundays are for.\"" }])
  ]
});

scene("talk_dex_beach", {
  steps: [
    ...HEAD("dex", "talk_dex_beach", MEET.dex),
    { say: "dex", text: "\"Sunday afternoon and the whole hill's at the beach. Good. Means I can finally sort the bulk.\"" },
    { say: "dex", text: "\"You're not at the beach. Huh. Either you're a collector or you're hiding. I don't ask which.\"" },
    ...END("talk_dex_beach", [{ say: "dex", text: "\"Sort the commons by color, if you're staying. Kidding. Mostly.\"" }])
  ]
});

scene("talk_dex_week2", {
  steps: [
    ...HEAD("dex", "talk_dex_week2", MEET.dex),
    { say: "dex", text: "\"Second week. The kids who came in asking for 'the best card' are back, asking for sleeves for a deck that works. That's the week I like.\"" },
    { say: "dex", text: (s) => s.flags.talk_dex_advice ? "\"You. Sleeves, a mat, and you waited. I noticed. You're a regular now. That means I'll be honest with you even when you don't want it.\"" : "\"Need anything? I name a price once. That's not rudeness. It saves us both a conversation.\"" },
    { when: (s) => !!s.flags.talk_dex_advice, ...LEARN("dex_like_1") },
    { when: (s) => !s.flags.talk_dex_advice, ...LEARN("dex_1") },
    ...END("talk_dex_week2", [{ text: "\"Kid.\" Dex nods at you over his glasses." }])
  ]
});

// ═══════════ Mika ═══════════
scene("talk_mika_day2", {
  steps: [
    ...HEAD("mika", "talk_mika_day2", MEET.mika),
    { say: "mika", text: "\"Ranked opened today, so half the hill came down for sleeves, and Dex sold out of matte by noon. He says that every year like it's a surprise. It's not a surprise.\"" },
    { say: "mika", text: "\"I judge too, by the way. Friday drafts, Saturday sanctioned, and the Judge Circle up the hill on Mondays. People forget the girl on the stool has ears.\"" },
    NOTE("mika", "Clerk at the Sleeve & Binder and a part-time judge: Friday drafts, Saturday sanctioned, the Judge Circle on Mondays."),
    LEARN("mika_4", "mika_x_judge_circle", "dex_x_friday_draft"),
    ...END("talk_mika_day2", [{ say: "mika", text: "\"Mm. Still morning.\"" }])
  ]
});

scene("talk_mika_classes", {
  steps: [
    ...HEAD("mika", "talk_mika_classes", MEET.mika),
    { say: "mika", text: "\"Classes started up the hill. You can tell. Kids come in at lunch and ask for cards by what they do, not what they're called. Like somebody just told them it's all a resource.\"" },
    { say: "mika", text: "\"You hold your deck box like there's a hero in it you're worried about. Don't worry. I won't ask which.\"" },
    { choice: [
      { text: "\"Is it that obvious?\"", steps: [ME("\"Is it that obvious?\""),
        { say: "mika", text: "\"Only from the stool.\" A slow, sleepy smile. \"The stool's the best seat in town.\"" }] },
      { text: "Bring her a pastry from the café up the street.", when: NF("talk_mika_snack"), steps: [
        { text: "You come back with a pastry in a paper bag. She looks at it, then at you, then sets it carefully beside the till like a trophy." },
        { say: "mika", text: "\"Okay. You're a regular now. That's how it works. I don't make the rules. I just judge them.\"" },
        LEARN("mika_like_3"),
        AFF("mika", 1, "Brought her a snack on a long shift"), { flag: "talk_mika_snack" }, { time: 10 }] }] },
    ...END("talk_mika_classes", [{ say: "mika", text: "\"Hm? Oh. You.\" She sounds pleased about it." }])
  ]
});

scene("talk_mika_club_fair", {
  steps: [
    ...HEAD("mika", "talk_mika_club_fair", MEET.mika),
    { say: "mika", text: "\"Club fair. The Judge Circle's table had two disputes about its own sign-up sheet. I heard. I hear everything.\"" },
    { say: "mika", text: "\"You should come to the Circle. Mondays. You'd be good at it; you ask why before you ask what.\"" },
    LEARN("mika_x_judge_circle"),
    ...END("talk_mika_club_fair", [{ say: "mika", text: "\"Mondays. Seven.\"" }])
  ]
});

scene("talk_mika_bonfire", {
  steps: [
    ...HEAD("mika", "talk_mika_bonfire", MEET.mika),
    { text: "At the back tables Mika judges Friday Night Draft from a stool, a whistle on a cord around her neck and her eyes half closed." },
    { say: "mika", text: "\"Bonfire night up the hill, and here I am judging eleven people and a dog. The dog's not playing. He's moral support.\"" },
    { say: "mika", text: "\"Dogs don't care if you win. That's the whole reason.\"" },
    LEARN("mika_like_2", "mika_4"),
    ...END("talk_mika_bonfire", [{ say: "mika", text: "\"Shh. Somebody's about to miss a trigger. I can feel it.\"" }])
  ]
});

scene("talk_mika_town", {
  steps: [
    ...HEAD("mika", "talk_mika_town", MEET.mika),
    { when: ON(/^harbour$/), jump: "market" },
    { say: "mika", text: (s) => s.day === 6 ? "\"Saturday Sanctioned at two. Eight players, single elimination, and me with the whistle. A win here counts as an event win, so people sweat. I like it when people sweat.\"" : "\"Sunday. Dex lets me nap on the stool if nobody comes in. You came in. Hm.\"" },
    { when: (s) => s.day !== 6, ...LEARN("mika_like_6") },
    { jump: "done" },
    { label: "market" },
    { text: "Mika wanders the lantern-lit stalls with a skewer in one hand and a paper bag of cards in a script you can't read in the other." },
    { say: "mika", text: "\"Night Market's better than the shop. Same cards, worse prices, better smells.\" She points the skewer down the yard. \"Lady in the violet hood reads your own deck. Never wrong. Never clear.\"" },
    LEARN("oru_1", "oru_2"),
    { label: "done" },
    ...END("talk_mika_town", [{ say: "mika", text: "\"Mm. The good skewers are by the fountain.\"" }])
  ]
});

scene("talk_mika_beach", {
  steps: [
    ...HEAD("mika", "talk_mika_beach", MEET.mika),
    { say: "mika", text: "\"Beach Day? I'm on shift. Also I burn in eleven minutes. I've timed it.\"" },
    { say: "mika", text: "\"If you went, tell me who won the volleyball. Gossip's currency. I give fair change.\"" },
    LEARN("mika_like_4"),
    ...END("talk_mika_beach", [{ say: "mika", text: "\"Fair change. Remember.\"" }])
  ]
});

scene("talk_mika_week2", {
  steps: [
    ...HEAD("mika", "talk_mika_week2", MEET.mika),
    { when: ON(/^campus_core__2$/), jump: "circle" },
    { when: ON(/^harbour$/), jump: "market" },
    { say: "mika", text: "\"Second week. The regulars are forming. You can always tell a regular: they say hello before they ask a price.\"" },
    LEARN("mika_like_1"),
    { say: "mika", text: (s) => s.flags.talk_mika_snack ? "\"You're one. You said hello. Twice, actually. I counted.\"" : "\"You could be one. Say hello first. That's the whole secret.\"" },
    { jump: "done" },
    { label: "market" },
    { say: "mika", text: "\"Market night again. Same lanterns, same skewers, somebody new at the end of the yard pretending they're not scared of the violet hood.\"" },
    { jump: "done" },
    { label: "circle" },
    { text: "Mika sits on the windowsill at the back of Seminar Room 2B, a whistle around her neck, half asleep, until somebody cites a rule wrong and her eyes snap open." },
    { say: "mika", text: "\"I came up the hill for this. Don't make me regret it. Give me a ruling you got wrong, and I'll give you one I got wrong. Fair trade.\"" },
    LEARN("mika_x_judge_circle"),
    { label: "done" },
    ...END("talk_mika_week2", [{ say: "mika", text: "\"Mm. Fair trade.\"" }])
  ]
});

// ═══════════ Josie ═══════════
scene("talk_josie_post_placement", {
  steps: [
    ...HEAD("josie", "talk_josie_post_placement", MEET.josie),
    { text: "Outside the Mulligan, a woman with long dark red hair rolls an empty barrel toward the side door with her boot, a bar pencil stuck through the twist of her hair." },
    { say: "josie", text: "\"We're shut. First day of your term I don't open. Too many kids crying into ginger beer about their placements.\"" },
    { say: "josie", text: "\"Come back another night. Not Tuesday. Tuesday the Mulligan rests.\"" },
    NOTE("josie", "Owns the Mulligan on the harbor. Closed on Tuesdays."),
    LEARN("josie_x_closed_tuesdays"),
    { choice: [
      { text: "\"Need a hand with that barrel?\"", when: NF("talk_josie_barrel"), steps: [
        { text: "Between you, it goes up the step and through the side door. She dusts off her palms. Across one of them runs an old burn scar." },
        LEARN("josie_x_burn_scar"),
        { say: "josie", text: "\"Huh. A kid from the hill who lifts. I'll remember the face.\"" },
        LEARN("josie_like_3"),
        AFF("josie", 1, "Helped with the heavy lifting"), { flag: "talk_josie_barrel" }] },
      { text: "Leave her to it." }] },
    ...END("talk_josie_post_placement", [{ say: "josie", text: "\"Shut, kid. And not Tuesday.\"" }])
  ]
});

scene("talk_josie_classes", {
  steps: [
    ...HEAD("josie", "talk_josie_classes", MEET.josie),
    { text: "The Mulligan, early on a Friday: dark wood, rope and brass, candle stubs in bottles, a dartboard nobody is using yet. Josie is cutting limes behind the bar." },
    { say: "josie", text: "\"First week of classes up there, and you came down here on a Friday evening? Either you're smart or you're lost. Sit. Ginger beer.\"" },
    ...END("talk_josie_classes", [{ say: "josie", text: "\"Ginger beer's still ginger beer.\"" }])
  ]
});

scene("talk_josie_club_fair", {
  steps: [
    ...HEAD("josie", "talk_josie_club_fair", MEET.josie),
    { say: "josie", text: "\"Club fair up the hill. I remember those.\" She polishes a glass that doesn't need it. \"I did three years up there. Left before they could hand me a piece of paper saying I'd been.\"" },
    { say: "josie", text: "\"Don't ask which club I joined. You get one question about the hill, and you just used it deciding whether to ask.\"" },
    NOTE("josie", "Did three years at the Academy and left without a diploma. Doesn't like questions about it."),
    LEARN("josie_2", "josie_dislike_1"),
    ...END("talk_josie_club_fair", [{ say: "josie", text: "\"What'll it be? Ginger beer, ginger beer, or a mule that's ginger beer.\"" }])
  ]
});

scene("talk_josie_bonfire", {
  steps: [
    ...HEAD("josie", "talk_josie_bonfire", MEET.josie),
    { say: "josie", text: "\"Bonfire night up at your cove and my bar's half empty. Good. Half empty's my favorite kind of bar.\"" },
    { say: "josie", text: "\"You're not at the fire. Huh. Can you sit at a bar without needing to be entertained? Let's find out.\"" },
    LEARN("josie_like_1"),
    { choice: [
      { text: "Sit at the bar in silence for a while.", when: NF("talk_josie_silence"), steps: [
        { text: "Ten minutes. The jukebox plays something old. Josie works and doesn't talk, and once she slides a bowl of salted peanuts in front of you without looking." },
        { say: "josie", text: "\"Huh. You passed.\"" },
        AFF("josie", 1, "Sat at the bar without needing to be entertained"), { flag: "talk_josie_silence" }, { time: 15 }] },
      { text: "Leave her to the half-empty bar." }] },
    ...END("talk_josie_bonfire", [{ say: "josie", text: "\"Still half empty. Still my favorite.\"" }])
  ]
});

scene("talk_josie_town", {
  steps: [
    ...HEAD("josie", "talk_josie_town", MEET.josie),
    { say: "josie", text: (s) => MKT(s) ? "\"Night Market's across the yard, so I get the overflow: sailors, townies, and kids from the hill with skewer grease on their decks.\"" : "\"Saturday night. Everyone from the hill thinks they invented coming down to the harbor on a Saturday.\"" },
    { say: "josie", text: "\"The corner table's open if you want a game. Fair warning: nobody's beaten me at it this year.\"" },
    NOTE("josie", "Has a corner table at the Mulligan with a felt top worn through to the wood. Nobody has beaten her at it this year."),
    LEARN("josie_3"),
    ...END("talk_josie_town", [{ say: "josie", text: "\"Corner table's still open.\"" }])
  ]
});

scene("talk_josie_beach", {
  steps: [
    ...HEAD("josie", "talk_josie_beach", MEET.josie),
    { say: "josie", text: "\"Sunday night. It smells like sunscreen in here. Every kid from the hill who comes in is pink and happy and too tired to cause trouble. Best night of the week.\"" },
    ...END("talk_josie_beach", [{ say: "josie", text: "\"Go to bed, kid. The hill's a long walk.\"" }])
  ]
});

scene("talk_josie_week2", {
  steps: [
    ...HEAD("josie", "talk_josie_week2", MEET.josie),
    { say: "josie", text: "\"Second week. Some of you have started coming down regular. I know your orders now. That's dangerous for both of us.\"" },
    { say: "josie", text: (s) => (s.flags.talk_josie_barrel || s.flags.talk_josie_silence) ? "\"Ginger beer, no ice, and you'll sit there without needing me to be funny. I like that order.\"" : "\"What'll it be, uphill kid?\"" },
    ...END("talk_josie_week2", [{ say: "josie", text: "\"Same again?\"" }])
  ]
});

// ═══════════ Madame Oru ═══════════ (keine _seen-Sperre: die Lesung bleibt wählbar, bis sie einmal stattgefunden hat)
const ORU_READ = [
  { say: "oru", text: "\"Three cards. Yours. I do not keep any. It is five coins. The future is cheap. It is the past that costs.\"" },
  LEARN("oru_1"),
  { choice: [
    { text: "Lay three of your cards on the squares. (5 Smug Coins)", when: (s) => (s.coins || 0) >= 5, steps: [
      { coins: -5 },
      { text: "You lay them down. She touches each with one long finger without looking at the faces, as if she could read them through the backs." },
      { say: "oru", text: "\"No. With the other hand. That one lies less.\" You lay them again. She nods." },
      { say: "oru", text: "\"You sleep in a room of three.\" Her voice does not change. \"One of them will keep the bed and lose the sleeper.\"" },
      { text: "She squares your cards and hands them back face down. That is all. When you open your mouth to ask, she has already turned toward the lantern." },
      NOTE("oru", "Read three of your cards at the Night Market: 'You sleep in a room of three. One of them will keep the bed and lose the sleeper.' She would not explain."),
      LEARN("oru_habit"),
      TELL("oru", "rowan_x_bungalow7"),
      { flag: "oru_read_d6" }, { time: 10 }] },
    { text: "\"I haven't got five coins.\"", when: (s) => (s.coins || 0) < 5, steps: [
      { say: "oru", text: "\"Then the future will wait. It is patient. I am also patient. The lantern is less so.\"" }] },
    { text: "\"Maybe another night.\"", steps: [{ say: "oru", text: "\"Another night is also laid. Go.\"" }] }] },
];
scene("talk_oru_town", {
  steps: [
    VIEW, { when: F("met_oru"), jump: "known" }, ...MEET.oru, { label: "known" },
    { when: F("oru_read_d6"), jump: "read" },
    ...ORU_READ,
    { jump: "out" },
    { label: "read" },
    { say: "oru", text: "\"I do not read twice for the same question. You have not changed your question. You have only changed your face.\"" },
    { label: "out" }, { time: 5 }
  ]
});

scene("talk_oru_week2", {
  steps: [
    VIEW, { when: F("met_oru"), jump: "known" }, ...MEET.oru, { label: "known" },
    { when: F("oru_read_d6"), jump: "read" },
    ...ORU_READ,
    { jump: "out" },
    { label: "read" },
    { say: "oru", text: "\"You came back.\" She does not sound surprised. \"People do. It is two weeks, or it is a lifetime. The lanterns look the same.\"" },
    { say: "oru", text: "\"The same question? Then the same answer, and I do not sell the same answer twice.\"" },
    { label: "out" }, { time: 5 }
  ]
});

// ── tod: ohne eigene Zeilen gilt die Szene der Stufe nach Datum (wie ohne Truth or Dare) ──
const BASE = (id, s) => STORY.talkScene ? STORY.talkScene(id, Object.assign({}, s, { flags: Object.assign({}, s.flags, { tod_attended: false }) })) : null;
const OWN = {
  hana: ["day2", "classes", "club_fair", "town", "week2"],
  rox: ["post_placement", "day2", "classes", "club_fair", "bonfire", "town", "beach", "week2"],
  ashdown: ["post_placement", "day2", "classes", "club_fair", "week2"],
  santangel: ["post_placement", "day2", "classes", "club_fair", "week2"],
  blum: ["day2", "classes", "club_fair", "town", "beach", "week2"],
  helical: ["post_placement", "day2", "classes", "club_fair", "week2"],
  vivienne: ["post_placement", "day2", "classes", "club_fair", "town", "beach", "week2"],
  silas: ["post_placement", "day2", "classes", "club_fair", "bonfire", "town", "beach", "week2"],
  selene: ["post_placement", "day2", "classes", "club_fair", "bonfire", "town", "beach", "week2"],
  dex: ["post_placement", "day2", "classes", "club_fair", "bonfire", "town", "beach", "week2"],
  mika: ["day2", "classes", "club_fair", "bonfire", "town", "beach", "week2"],
  josie: ["post_placement", "classes", "club_fair", "bonfire", "town", "beach", "week2"],
  oru: ["town", "week2"],
};
for (const [id, eps] of Object.entries(OWN))
  scene("talk_" + id + "_tod", { steps: eps.map(e => ({ when: (s) => BASE(id, s) === "talk_" + id + "_" + e, scene: "talk_" + id + "_" + e })) });

})(defineWorld, defineScene);
