<script>/* 93-talk-g7.js */
// GESPRÄCHSSTUFEN, Gruppe 7 (Personal und Stadt): Mama Odalys, Ms. Kirishima (hana), Coach Delgado (rox), Nurse Moreau (camille),
// Prof. Ashdown, Prof. Santángel, Dr. Blum, Prof. Helical, Ms. Laurent (vivienne), Mr. Grieve (silas), Ms. Vasquez (selene),
// Dex, Mika, Josie, Madame Oru.
// Rahmen: 06-talk.js (Stufen, STORY.talkAt) und 99-talk-route.js (Szenenwahl, Plätze). Je Figur talk_<id>_<stufe> für die Stufen, in
// denen sie auf der Karte steht (91-ambient.js PLAN oder die Plätze unten). Eine Stufen-Szene ersetzt amb_<id> an JEDEM Platz der
// Figur; darum fragen die Szenen, wo nötig, die Karte ab (ON(/…/), CMAP.A.id) oder den Tag.
// Erneutes Ansprechen derselben Stufe: Flag talk_<id>_<stufe>_seen, danach an Tag 1 eine kurze andere Zeile, ab Tag 2 reihum eine Zeile
// aus CHAT[id] (Smalltalk, Tipps zum nächsten Termin, wo jemand ist; ENDR). Ab Tag 2 sind die Gespräche vor allem situativ (Lage, Tipps,
// Smalltalk; siehe 93-talk-g6.js und den Kopf der Szenen unten); persönliche Inhalte dürfen weiter vorkommen (im Hauptteil oder als eigene
// Antwortoption), bevorzugt aus vorhandenen, noch offenen Fakten der Master-Liste (python3 tools/knowledge_report.py --open --char <id>),
// statt neue Fakten zu erfinden. Nurse Moreau hat eine eigene evening1-Szene. Unbekannte Figur (met_<id> fehlt):
// kurze Vorstellung mit MET (MEET unten). Madame Oru ohne _seen-Sperre: ihre Lesung bleibt wählbar, bis sie einmal gelesen hat.
// tod: Mama Odalys und Nurse Moreau haben eigene Zeilen (sie hören das Feuer bzw. sehen die Gesichter); für alle anderen leitet
// talk_<id>_tod auf die Szene der Stufe nach Datum weiter (99-talk-route.js fiele in der tod-Stufe sonst auf week2 zurück).
// Neue Flags: talk_<id>_<stufe>_seen; talk_odalys_helped/_pans/_grill/_cooler/_asked/_limes, talk_hana_circle/_watched/_wrong,
// talk_rox_promise/_came/_drill/_weekend, talk_camille_asked/_lavender/_sunscreen, talk_ashdown_tea/_field,
// talk_santangel_ledger/_review, talk_blum_glasses/_bg/_dice/_lunch, talk_selene_feet, talk_helical_how/_lamp, talk_vivienne_advice/_sat,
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
const END = (k, again) => [{ flag: k + "_seen" }, { jump: "out" }, { label: "again" }, ...again, { label: "out" }, { talk: true, time: 5 }];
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
    { text: "A young woman in a white nurse's uniform and cap looks up from a chart, a pink clip losing its fight with her hair." },
    { say: "camille", alias: "Nurse in a white cap", text: "\"Hello. You're not bleeding, so you're either lost or curious. I'm Nurse Moreau. Sit anywhere that isn't a bed.\"" },
    MET("camille", "Nurse Moreau")],
  ashdown: [
    { text: "A woman in a sun-faded field vest with too many pockets, a pencil stuck through the knot of her auburn hair." },
    { say: "ashdown", alias: "Woman in a field vest", text: "\"Imogen Ashdown, Lore and History of the Game. You're the late admission. Welcome to Caldera Key; please don't climb anything.\"" },
    { flag: "ashdown_first_name" },
    LEARN("ashdown_1"),
    TELL("ashdown", "rowan_x_wildcard"),
    MET("ashdown", "Prof. Ashdown")],
  santangel: [
    { text: "A man in a black turtleneck, gray at the temples, stands with his hands folded in front of him, turning a gold ring, as if the island were a position he had already solved." },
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
    { text: "An old man in a slate-blue oilskin coat, gray-bearded, a heavy ring of keys at his belt, is looking at the sky. He finishes doing that before he looks at you." },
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
    MET("mika", "Mika Tanabe")],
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


// ── Situationsmodus ab Tag 2 (Erklärung und Termine: 93-talk-g6.js, STORY.g67) ──
// Tag 1 (post_placement, evening1): Reaktion auf die Placements, Ausblick auf Tag 2 (Board 07:45 Quad, Orientation 09:00 Lecture Hall),
// Neues darf noch vorkommen. Ab Tag 2 vor allem Lage, Smalltalk, der nächste Termin (TIPSTEP, Bereich "c" Campus bzw. "t" Stadt), wo
// jemand ist (SEENL); persönliche Enthüllungen bleiben erlaubt (LEARN im Hauptteil oder als Option „Ask about …“), lieber aus offenen
// Fakten der Master-Liste als neu erfunden. Wiederholte Besuche ab Tag 2: ENDR → eine Zeile aus der Stufe und CHAT[id], reihum (ROT);
// eine Zeile darf learn: LEARN(…) tragen (ROT in 93-talk-g6.js).
const G67 = STORY.g67;
const { TIP, TIPSTEP, ROT, SEENL, up: UP, q: Q } = G67;
const RANKW = (s) => { const n = s && s.vars && s.vars.ladder; return !n ? "the bottom block" : n === 100 ? "a hundred" : n > 100 ? "a hundred and " + WORDS(n - 100) : WORDS(n); };
const SKYCLEAR = (s) => { try { return !STORY.weather || STORY.weather.is(s, "clear"); } catch (e) { return true; } };
const SKYWET = (s) => { try { return !!STORY.weather && STORY.weather.wet(s); } catch (e) { return false; } };
const FAIRON = (s) => s.day === 3 && s.minutes < 1020;                  // die Messe läuft noch (bis 17:00); die Stufe club_fair beginnt mit ihr
const RANKED = (s) => !!(s.vars && s.vars.ladder) && s.day >= 2;
const CHAT = {
  odalys: [
    "\"Six o'clock. Not five past.\"",
    TIP("c", (x) => Q(x.t) + " She points the spoon at you. " + Q(x.p || "And you eat before. I am not asking.")),
    SEENL(["nathan", "baylee"], (x) => Q(x.n + "? " + x.He + " is " + x.at + ". I know where all my chicks are.")),
    "\"Breakfast is from six. There is no such thing as too early for rice.\"",
    { when: (s) => s.minutes >= 1170, t: "\"The kitchen is open till half past ten. After that I am a woman in slippers, and the woman in slippers is closed.\"" },
    { when: SKYCLEAR, t: "\"Hot today. Drink water, not only coffee. Coffee is not water. I don't care what Nathan says.\"" },
    { when: SKYWET, t: "\"Shoes off at the door! It is raining, and my floor is not a beach.\"" },
    { when: (s) => s.day >= 4, t: "\"Everybody in a club now. In my kitchen there is also a club. It meets at six.\"" },
  ],
  hana: [
    "\"Was there something precise, Mr. Vance?\"",
    TIP("c", (x) => Q(x.t) + " She says it exactly once. " + Q(x.p || "I will not repeat it.")),
    "\"Results are stamped by the duty clerk, or they did not happen. Call your result before you pack up.\"",
    { when: (s) => s.day >= 3, t: "\"Card text beats rule text. 'Cannot' beats 'can'. You may write that down again.\"" },
    { when: (s) => s.day >= 2, t: "\"The Judge Circle meets on Monday evenings, Seminar Room 2B. I sit at the back. It is the best seat in the room.\"" },
  ],
  rox: [
    "\"Rookie. Legs.\"",
    TIP("c", (x) => Q(x.t) + " She clicks the stopwatch. " + Q(x.p || "Be early. Early is warm.")),
    "\"Battle Team trains in the arena weekdays, three till six. The stands are open. Sit low. You see more.\"",
    "\"Water. Then more water. It's an island, not an excuse.\"",
    { when: RANKED, t: (s) => "\"" + UP(RANKW(s)) + " on the board. Climbing's a leg exercise, rookie. One step, then the next.\"" },
    "\"Gym's open from seven. Nobody makes you come. Coming is better.\"",
    SEENL(["sunny", "inya"], (x) => Q("Looking for " + x.n + "? " + x.He + "'s " + x.at + ".")),
  ],
  camille: [
    "\"Water and sleep. I prescribe them to everyone.\"",
    TIP("c", (x) => Q(x.t) + " She writes it on a sticky note for you. " + Q(x.p || "Eat first. Then go.")),
    "\"When did you last eat? Don't answer that. Just eat something.\"",
    { when: SKYWET, t: "\"You're dripping on my floor. There's a towel on the hook. Hair first.\"" },
    "\"Gently with the cards. Your thumbs are not as young as they think.\"",
    { when: (s) => s.minutes >= 1260, t: "\"It's late. The ward is quiet. Go and be quiet somewhere softer.\"" },
  ],
  ashdown: [
    "\"Stay on the paths, Mr. Vance.\"",
    TIP("c", (x) => Q(x.t) + " Briskly. " + Q(x.p || "Two pencils.")),
    "\"The weather comes over the rim in the afternoons. Look north before you set off anywhere.\"",
    "\"The reading list is still on my door. For the brave.\"",
    { when: (s) => s.day >= 3, t: "\"Read the flavor text, by all means. Then read it again, and ask who wrote it and why.\"" },
  ],
  santangel: [
    "\"Seven forty-five, Vance. Every morning.\"",
    TIP("c", (x) => Q(x.t) + (x.p ? " He does not repeat it. " + Q(x.p) : "")),
    "\"Within twenty places, Vance. Choose the one you are least sure of.\"",
    { when: RANKED, t: (s) => "\"" + UP(RANKW(s)) + ". A number is a question the board asks you every morning.\"" },
    "\"The ledger. In pencil.\"",
    "\"I do not choose the Battle Team. The captain does, from what she sees. Be seen, Vance.\"",
  ],
  blum: [
    "\"Ah, hello again. Have you seen my... no. Never mind. They'll turn up.\"",
    TIP("c", (x) => Q(x.t) + " He checks a pocket, then another. \"I wrote it down somewhere. I also remember it, which is more reliable.\""),
    "\"Seven cards in your opening hand, and the one you want is never as likely as it feels. Or as unlikely. Feelings are terrible at fractions.\"",
    "\"Lunch in the Mess is the best data on the island. Everyone complains in a statistically useful way.\"",
    { when: SKYWET, t: "\"Rain! I left my umbrella somewhere dry. Statistically, that's where umbrellas are.\"" },
    "\"Backgammon, if you're ever bored. I'm never bored. Only occasionally lost.\"",
  ],
  helical: [
    "\"Mind the cable, please. It is older than you, and less forgiving.\"",
    TIP("c", (x) => Q(x.t) + " He apologizes, for no reason. \"Forgive me. Schedules are machines too.\""),
    "\"Did anything flicker for you? No? You would tell me.\" He looks faintly disappointed. \"Thank you.\"",
    "\"You may book a Dome for ranked games, or play on the Terraces. The Terraces have no holograms and no flicker. Some people prefer that.\"",
    { when: (s) => !SKYCLEAR(s), t: "\"It's damp today. The lenses fog at the edges. They are not sulking. Well. A little.\"" },
  ],
  vivienne: [
    { t: "\"Darling.\" Two fingers raised, as if to a camera.", n: true },
    TIP("c", (x) => Q(x.t) + " She lowers the sunglasses an inch. " + Q(x.p || "Be seen there, darling. Not looking for the camera.")),
    { when: (s) => s.day < 9, t: "\"The Top Deck comes back on air on Tuesday next week. Everybody pretends not to care, and everybody watches.\"" },
    { when: (s) => s.day >= 9, t: "\"The Top Deck goes out Tuesdays and Fridays, darling. Watch it once, and you'll see who the cameras like.\"" },
    { when: (s) => RANKED(s) && s.vars.ladder > 100, t: (s) => "\"" + UP(RANKW(s)) + "? The bottom of a board is a wonderful place to start a story.\"" },
    { when: (s) => RANKED(s) && s.vars.ladder <= 100, t: (s) => "\"" + UP(RANKW(s)) + "? You've been climbing, darling. Any day now somebody will want to know what you eat for breakfast. Have an answer ready.\"" },
    "\"Never look at the camera. Look at the table.\"",
    { when: (s) => s.minutes < 1020, t: "\"Light this flat is murder for a close-up. Stand in the shade, darling, and let it come to you.\"" },
  ],
  silas: [
    "\"Mm.\"",
    // Der Wettermann hat immer recht: eine Zeile je Himmel
    { when: SKYCLEAR, t: "\"Weather's holding.\"" },
    { when: SKYWET, t: "\"I said it'd come.\" The water runs off his collar. He hasn't noticed, or he has." },
    { when: (s) => !SKYCLEAR(s) && !SKYWET(s), t: "\"Sky's not made up its mind. I'll not make it up for it.\"" },
    TIP("c", (x) => Q(x.t) + " He looks at the sky, not at you. " + Q(x.p || "Wear something on your head.")),
    "\"Paint marks on the trunks every hundred paces on the jungle trail. Count them.\"",
    "\"Stay off the rocks at the point after dark. They're slick, and they don't care who you are.\"",
  ],
  selene: [
    "\"Shoulders down. There.\"",
    TIP("c", (x) => Q(x.t) + " Mm. \"And afterward, warm water.\""),
    "\"The spa is open from two until ten. At two you can still hear the water.\"",
    "\"Everyone is playing ranked with their jaw clenched. I can hear it from here.\"",
    { when: SKYCLEAR, t: "\"Hot day. Cold water first, then warm. Not the other way around.\"" },
    { when: SKYWET, t: "\"Listen. Rain on the roof, warm water under it. People pay for that on the mainland.\"" },
    "\"Mm. You came back. I notice the ones who come back.\"",
  ],
  dex: [
    { t: "\"Kid.\" Dex nods at you over his glasses.", n: true },
    TIP("t", (x) => Q(x.t) + " He pushes his glasses up. " + Q(x.p || "Bring coins, not excuses.")),
    "\"Bulk's at the back. A coin a card. Best deal on the island.\"",
    "\"Shop's open nine till eight, half past nine on Fridays, shut on Mondays.\"",
    "\"Sleeves. Have you got sleeves? Sleeve the thing.\"",
    { when: (s) => s.day >= 6, t: "\"Old Grieve at the light pulled the Founder off the north shore, forty-odd years back. Half dead, they say.\" He pushes his glasses up. \"Ask either of them and you'll get two different stories. I've heard both. I sell neither.\"" },
    { when: SKYWET, t: "\"Wipe your hands before you touch a binder. No, properly. Wet thumb, dead card.\"" },
  ],
  mika: [
    "\"Mm. Still morning.\"",
    TIP("t", (x) => Q(x.t) + " A slow yawn. \"I'll be the one on the stool.\""),
    "\"Gossip's currency. I give fair change.\"",
    "\"Mondays I walk up the hill for the Circle. Up. On foot. On purpose. Don't tell anybody.\"",
    "\"Say hello before you ask a price. That's the whole secret.\"",
    { when: (s) => s.day >= 14, t: "\"Free gossip, since you say hello first: Josie at the Mulligan used to wear a black collar. Up the hill, years back.\" A slow look. \"Don't bring it up. That part's free too.\"" },
    { when: AND(ON(/^town_north__2$/), SKYCLEAR), t: "\"Hot in here. Dex won't open the back door. 'Sea air warps foils.' He's right. I'm still hot.\"" },
  ],
  josie: [
    "\"Same again?\"",
    TIP("t", (x) => Q(x.t) + " She wipes the bar. " + Q(x.p || "Don't miss the last cart.")),
    "\"Ginger beer's still ginger beer.\"",
    "\"Not Tuesday. Tuesday the Mulligan rests.\"",
    "\"Boats came in heavy today. The whole harbor smells of money and squid.\"",
    { when: (s) => s.day >= 22, t: "\"Boats coming in late say there's a lantern on the jungle trail some nights. The keeper, walking his rounds.\" She wipes the same ring off the bar twice. \"Let him walk.\"" },
    { when: (s) => DOW(s) === SAT && s.minutes < 1290, t: "\"One eye on the clock, if you're riding up. The carter doesn't count heads.\"" },
    { when: (s) => DOW(s) === SAT && s.minutes >= 1290, t: "\"Cart's gone, uphill kid. It's a long hill. Want a glass of water before you start?\"" },
  ],
  oru: [
    "\"The skewers have gone up by a coin. For that I did not need the cards.\"",
    "\"The awning leaks on the left side. Stand on the right. That is not a reading. That is an awning.\"",
    "\"Sit, or do not sit. Both are answers.\"",
    "\"The yard fills again in two Saturdays. The future is punctual, if nothing else.\"",
  ],
};
const ENDR = (id, k, again) => END(k, ROT(id, (again || []).concat(CHAT[id] || [])));
const TPL = {
  odalys: (x) => Q(x.t) + " She points the spoon at you. " + Q(x.p || "And you eat before. I am not asking."),
  hana: (x) => Q(x.t) + " She says it exactly once. " + Q(x.p || "I will not repeat it."),
  rox: (x) => Q(x.t) + " She clicks the stopwatch. " + Q(x.p || "Be early. Early is warm."),
  camille: (x) => Q(x.t) + " She writes it on a sticky note for you. " + Q(x.p || "Eat first. Then go."),
  ashdown: (x) => Q(x.t) + " Briskly. " + Q(x.p || "Two pencils."),
  santangel: (x) => Q(x.t) + (x.p ? " He does not repeat it. " + Q(x.p) : ""),
  blum: (x) => Q(x.t) + " He checks a pocket, then another. \"I wrote it down somewhere. I also remember it, which is more reliable.\"",
  helical: (x) => Q(x.t) + " He apologizes, for no reason. \"Forgive me. Schedules are machines too.\"",
  vivienne: (x) => Q(x.t) + " She lowers the sunglasses an inch. " + Q(x.p || "Be seen there, darling."),
  silas: (x) => Q(x.t) + " He looks at the sky, not at you. " + Q(x.p || "Wear something on your head."),
  selene: (x) => Q(x.t) + " Mm. \"And afterward, warm water.\"",
  dex: (x) => Q(x.t) + " He pushes his glasses up. " + Q(x.p || "Bring coins, not excuses."),
  mika: (x) => Q(x.t) + " A slow yawn. \"I'll be the one on the stool.\"",
  josie: (x) => Q(x.t) + " She wipes the bar. " + Q(x.p || "Don't miss the last cart."),
};
const PLW = (s) => PLACEMENT(s).wins;

// ═══════════ Mama Odalys ═══════════
scene("talk_odalys_post_placement", {
  steps: [
    ...HEAD("odalys", "talk_odalys_post_placement", MEET.odalys),
    { text: "Mama's kitchen smells of garlic, onions and something slow in a pot the size of a bathtub. Mama Odalys has a mountain of plantains in front of her and a knife in her hand." },
    { say: "odalys", text: (s) => WON(s) ? "\"There you are. Don't tell me the numbers; I don't understand the numbers. Your face says you won more than you lost. Good.\"" : "\"There you are. Don't tell me the numbers; I don't understand the numbers. Your face says it was a long afternoon. Sit.\"" },
    TELL("odalys", "rowan_x_placement_record"),
    { say: "odalys", text: (s) => PLW(s) === 3 ? "\"All three! The whole row will know by supper. I will make you a plate first, before they eat you alive.\"" : PLW(s) === 0 ? "\"Nobody wins on the first day except the cook. Tomorrow is another pot.\"" : "\"Half the row came back happy and half came back hungry. Hungry I can fix.\"" },
    { say: "odalys", text: "\"Supper is at six, here, at my table. Breakfast from six in the morning. And tomorrow you eat first, then the board on the Quad at a quarter to eight, then your Orientation at nine in the big Lecture Hall. In that order.\"" },
    LEARN("odalys_x_kitchen_rules"),
    { choice: [
      { text: "Pick up a knife and help with the plantains.", when: NF("talk_odalys_helped"), steps: [
        { text: "She watches you take the first one, says nothing, and slides the bowl a little closer to you. That is apparently a compliment." },
        { say: "odalys", text: "\"Diagonal. Thick. Like coins. Good. Now you are useful, and useful people eat first.\"" },
        AFF("odalys", 2, "Helped with supper without being asked"), { flag: "talk_odalys_helped" }, { time: 20 }, LEARN("odalys_like_1"),
        { text: "The radio sings about a heart that cannot forget. She sings with it, half a beat ahead, and looks at you until you hum the chorus." },
        LEARN("odalys_4")] },
      { text: "\"So this is the Commons kitchen facilities?\"", steps: [ME("\"So this is the Commons kitchen facilities?\""),
        { say: "odalys", text: "\"Facilities.\" The knife stops for the first time. \"Facilities is a toilet with a sign on the door, mijo. This is a kitchen. My kitchen.\"" },
        LEARN("odalys_dislike_6"), AFF("odalys", -1, "Called my kitchen 'facilities'")] },
      { text: "\"What's for supper?\"", steps: [ME("\"What's for supper?\""), { say: "odalys", text: "\"Supper is at six. What it is, is my business. You will like it.\"" },
        { say: "odalys", text: "\"There is rice. There is always rice. The rest is a surprise, and the surprise is also rice, a little.\"" }] },
      { text: "\"Will you be at the Orientation tomorrow?\"", steps: [ME("\"Will you be at the Orientation tomorrow?\""),
        { say: "odalys", text: "\"They make me. I leave a pot on the stove, so I have a reason to go back.\"" },
        { say: "odalys", text: "\"Then they walk you round the island by dorm, from the fountain at eleven. The Commons walk is the longest. Wear shoes, not those.\"" }] },
      { text: "\"I'll get out from under your feet.\"", steps: [{ say: "odalys", text: "\"Six o'clock. Not five past. The rice does not wait, mijo, and neither do I.\"" }, LEARN("odalys_habit")] }] },
    { text: "She goes back to the plantains. The knife does not slow down once." },
    ...END("talk_odalys_post_placement", [{ say: "odalys", text: "\"Six o'clock. I said it once. At six I will say it with a bell.\"" }])
  ]
});

scene("talk_odalys_day2", {
  steps: [
    ...HEAD("odalys", "talk_odalys_day2", MEET.odalys),
    { text: "The breakfast pans are soaking, the lunch pans are out, and the radio is singing about a heart that cannot forget. Mama Odalys sings with it, half a beat ahead." },
    LEARN("odalys_4"),
    { say: "odalys", text: (s) => s.minutes < 465 ? "\"Eat. Then the board, at a quarter to eight. Eggs first, numbers after.\"" : "\"This morning Nathan came back from the Quad shouting a number at me like it was the lottery. A hundred and something. I said, very good, now eat your eggs.\"" },
    { when: (s) => s.minutes < 540, say: "odalys", text: "\"Orientation at nine, in the Lecture Hall. Go with your row. Nobody gets lost in a row.\"" },
    { when: (s) => s.minutes >= 540 && s.minutes < 660, say: "odalys", text: "\"Everybody is at the Orientation. At eleven they walk you round the island from the fountain, and at half past twelve they feed you. Not like I feed you. But they feed you.\"" },
    { when: (s) => s.minutes >= 660, say: "odalys", text: "\"'Our Mrs. Fuentes,' says the Chancellor, and every year I look round for who that is. Then I remember, and I wave the spoon. And the whole time I have beans on. I'm not a speech. I'm a kitchen.\"" },
    { when: (s) => s.minutes >= 660, ...LEARN("odalys_x_mrs_fuentes", "odalys_3") },
    { choice: [
      { text: "\"What's the Chancellor like?\"", steps: [ME("\"What's the Chancellor like?\""),
        { say: "odalys", text: "\"Eats like a bird and talks like a ship's captain. She sent me a memo once about portion control. I framed it. It's in the bathroom.\"" },
        NOTE("odalys", "Framed a memo from the Chancellor about 'portion control'. It hangs in the bathroom."), LEARN("odalys_dislike_2", "odalys_x_on_chancellor"),
        { choice: [
          { text: "\"In the bathroom?\"", steps: [ME("\"In the bathroom?\""), { say: "odalys", text: "\"Where else? Everybody reads it. Nobody follows it.\"" }] },
          { text: "\"Maybe she has a point about the portions, though.\"", steps: [ME("\"Maybe she has a point about the portions, though.\""), { text: "She puts one more spoonful on the nearest plate, very deliberately, and slides it toward you." }, { say: "odalys", text: "\"Finish that, and then tell me it was too much.\" She waits. You can't. \"So.\"" }, AFF("odalys", -1, "Agreed with the memo")] }] }] },
      { text: "\"Need a hand with the pans?\"", when: NF("talk_odalys_pans"), steps: [
        { text: "She hands you a towel without a word. Twenty minutes later the pans are dry and you know the chorus of three boleros." },
        AFF("odalys", 1, "Dried the pans"), { flag: "talk_odalys_pans" }, { time: 20 }, LEARN("odalys_like_1", "odalys_4")] },
      { text: "\"What's for supper tonight?\"", steps: [ME("\"What's for supper tonight?\""),
        { say: "odalys", text: "\"Six o'clock is what's for supper. Come and see.\"" }] },
      { text: "Leave her to it." }] },
    TIPSTEP("odalys", "c", TPL.odalys, ["board", "orient"]),
    ...ENDR("odalys", "talk_odalys_day2", ["\"Towel or out. Those are still the two choices.\""])
  ]
});

scene("talk_odalys_classes", {
  steps: [
    ...HEAD("odalys", "talk_odalys_classes", MEET.odalys),
    { say: "odalys", text: (s) => s.day === 3 ? "\"First day of classes! I put a banana in the pocket of everybody on this row, and three came back. I know whose. I will be having words. With a plate.\"" : "\"Friday. Classes, then the bonfire tonight. I feed eighteen of you before it and forty people on the beach after. Do not touch the marinade.\"" },
    { say: "odalys", text: "\"Sit. You look like a boy who did his reading. Did you finish your lunch, in that Mess? Don't lie to me. I have ears, and eyes, and also a list.\"" },
    LEARN("odalys_2", "odalys_dislike_4"),
    { choice: [
      { text: "\"All of it.\"", steps: [ME("\"All of it.\""), { say: "odalys", text: "\"Good. You see how easy that was?\"" }] },
      { text: "Say you finished it. (You didn't.)", steps: [ME("\"I finished it.\""),
        { text: "She looks at you for one long second over the rice pot." },
        { say: "odalys", text: "\"Mijo. I have the list.\" A bowl arrives anyway, set down a little harder than it needs to be. \"Lie to the Chancellor. Not to me.\"" },
        LEARN("odalys_dislike_4"), TELL("odalys", "rowan_x_lied_breakfast"), AFF("odalys", -2, "Lied to my face about lunch"), { time: 15 }] },
      { text: "\"I left half.\"", steps: [ME("\"I left half.\""),
        { text: "Before you have finished the sentence there is a bowl of rice and black beans in front of you, a fried egg on top, and a spoon in your hand." },
        { say: "odalys", text: "\"The truth, I like. Half a lunch, I don't. Eat. Then go.\"" },
        LEARN("odalys_dislike_1", "odalys_like_6"),
        AFF("odalys", 1, "Told her the truth about lunch"), { time: 15 }] }] },
    TIPSTEP("odalys", "c", TPL.odalys),
    ...ENDR("odalys", "talk_odalys_classes", ["\"You again. Good. A boy who comes back to the kitchen is a boy who eats.\""])
  ]
});

scene("talk_odalys_club_fair", {
  steps: [
    ...HEAD("odalys", "talk_odalys_club_fair", MEET.odalys),
    { when: FAIRON, say: "odalys", text: "\"The club fair is on, by the fountain, until five, and you are standing in my kitchen! Nathan ran past that window with a pen already in his hand. Go. Sign one thing. One.\"" },
    { when: NOT(FAIRON), say: "odalys", text: "\"The club fair! Nathan signed up for four clubs, and one of them, I am almost sure, does not exist. Baylee came back with a packet of seeds and said nothing. Gardening, I think.\"" },
    { when: NOT(FAIRON), ...LEARN("baylee_x_clubs") },
    { say: "odalys", text: (s) => (FAIRON(s) ? "\"And if you don't find one you like,"
      : s.flags.talk_noor_circle ? "\"And you, the judges' table, Nathan says. You?\" She looks at you hard over the rice pot. \"Good. Tonight you judge the dishes."
      : s.flags.talk_sunny_squad ? "\"And you, the swimming, Nathan says.\" She looks at you hard over the rice pot. \"Good. You eat first, and you wait one hour."
      : "\"And you? No, let me guess.\" She looks at you hard over the rice pot. \"Still deciding. That's fine.") + (FAIRON(s) ? " in" : " In") + " this kitchen there is also a club. It meets at six, and everybody is a member.\"" },
    { choice: [
      { text: "\"What does that club do?\"", steps: [{ say: "odalys", text: "\"It eats. Then it does the dishes. Best club on the island, and I am president for life.\"" }] },
      { text: "Leave her to the pot." }] },
    TIPSTEP("odalys", "c", TPL.odalys),
    ...ENDR("odalys", "talk_odalys_club_fair", ["\"Six o'clock. Club meeting. Bring an appetite.\""])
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
      { text: "Skip the food and go looking for the bottles.", steps: [
        { text: "You get three steps. Then a skewer is put into your hand from behind, firmly, the way a baton is passed." },
        { say: "odalys", text: "\"Eat first.\" Not loud, which is worse. \"In my Commons nobody drinks on an empty stomach while I am alive to see it.\"" },
        LEARN("odalys_dislike_1"), AFF("odalys", -1, "Skipped the food for the bottles")] },
      { text: "Back to the fire." }] },
    { jump: "done" },
    { label: "morning" },
    { text: "The kitchen smells of coffee and woodsmoke. On the dish rack, washed and upside down, sits one sandy sneaker." },
    { say: "odalys", text: "\"Twelve bonfires I have done. Every year, a shoe. Nobody ever comes for the shoe. Whose is it? Don't tell me. I will find out at lunch.\"" },
    LEARN("odalys_5"),
    { say: "odalys", text: "\"And today is town! The carts go from the main gate, on the hour, from nine. Take a sweater for the ride back.\"" },
    { label: "done" },
    ...ENDR("odalys", "talk_odalys_bonfire", [{ t: (s) => s.day === 5 ? "\"More? Take two. One is for whoever you're going to sit next to.\"" : "\"Coffee is on the stove. The shoe stays where it is.\"" }])
  ]
});

scene("talk_odalys_town", {
  steps: [
    ...HEAD("odalys", "talk_odalys_town", MEET.odalys),
    { when: (s) => s.day !== 6, jump: "sunday" },
    { when: (s) => s.minutes < 780, say: "odalys", text: "\"Saturday! Half the row went down to town on the carts this morning, and the other half is still asleep. I can hear Nathan from here. Asleep, he is still loud.\"" },
    { when: (s) => s.minutes < 780, ...LEARN("nathan_2") },
    { when: (s) => s.minutes >= 780 && s.minutes < 1170, say: "odalys", text: "\"Saturday! Half the row is in town, and the other half is on the beach telling me it will go any minute. An empty kitchen. I can hear my own radio.\"" },
    { when: (s) => s.minutes >= 1170, say: "odalys", text: "\"Saturday night. They are all down at the market eating things on sticks, and they will come home hungry. They always come home hungry. So: soup.\"" },
    // Limetten nur, solange er noch einkaufen könnte (nm_soup fragt abends danach); Karrenzeile bis zum letzten Karren
    { when: (s) => s.minutes < 1080, choice: [
      { text: "\"Need anything from town?\"", steps: [ME("\"Need anything from town?\""),
        { say: "odalys", text: "\"Limes. The good ones, from the green stall on the quay. Not from the man with the hat. He is a thief, and his limes are sad.\"" },
        { flag: "talk_odalys_limes" }, NOTE("odalys", "Buys her limes from the green stall on the quay, never from 'the man with the hat'."), LEARN("odalys_x_limes")] },
      { text: "Leave her to it." }] },
    { when: (s) => s.minutes < 1170, say: "odalys", text: "\"And the last cart back is at half past nine. If you are on it, there is soup. If you are not, there is Tavita.\"" },
    { when: (s) => s.minutes >= 1170, say: "odalys", text: "\"It stays on the back of the stove until the whole row is in.\" She counts bowls onto the table, lips moving. \"Nobody in my Commons goes to bed on a stick.\"" },
    { jump: "done" },
    { label: "sunday" },
    { say: "odalys", text: "\"Sunday. Quiet day. Letters home, laundry, and supper at six.\" She counts plates onto the table, and then three more. \"On Sundays I set a few extra places. Don't ask me who for.\"" },
    LEARN("odalys_7"),
    { say: "odalys", text: "\"This afternoon the whole row goes down to the cove for the Beach Day, and comes back hungry. I am ready.\"" },
    { label: "done" },
    ...ENDR("odalys", "talk_odalys_town", [{ t: (s) => s.day !== 6 ? "\"Six o'clock. Wash your hands first.\"" : s.minutes < 1080 && s.flags.talk_odalys_limes ? "\"Limes. Green stall. Not the hat.\"" : "\"Saturday, and you are in my kitchen. I am not complaining. Hold this.\"" }])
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
        { choice: [
          { text: "\"Couldn't you just let him burn once? He'd learn.\"", steps: [ME("\"Couldn't you just let him burn once? He'd learn.\""), { text: "The lid goes onto the cooler, hard." }, { say: "odalys", text: "\"In this kitchen nobody learns by burning. That is what Mama is for.\"" }, AFF("odalys", -1, "Said to let Baylee burn")] },
          { text: "\"Shirt. Baylee. Got it.\"", steps: [ME("\"Shirt. Baylee. Got it.\""), { say: "odalys", text: "\"And sun cream. He will say he doesn't burn. He is lying.\"" }] }] },
        AFF("odalys", 1, "Carried the lemonade down to the cove"), { flag: "talk_odalys_cooler" }, { time: 15 }] },
      { text: "Leave her to it." }] },
    { jump: "done" },
    { label: "evening" },
    { text: "Half the row came back from the cove pink and sandy and went straight to sleep on the porch steps. The other half is in the kitchen, eating everything." },
    { say: "odalys", text: "\"Look at them. Like boiled shrimp, all of them. I put the aloe by the door. Take some before you go, and take some for Baylee, because he will not.\"" },
    LEARN("baylee_x_sunburn"),
    { say: "odalys", text: "\"Tomorrow is Monday. They put a paper up by the board on the Quad, at a quarter to eight. Nathan will read me all of it. Eat breakfast first.\"" },
    { label: "done" },
    ...ENDR("odalys", "talk_odalys_beach", [{ t: (s) => s.minutes >= 1080 ? "\"Aloe. By the door. Go.\"" : "\"Shirt. Baylee. Tell him.\"" }])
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
        { say: "odalys", text: (s) => "\"Me? Tired, happy, and my left burner hates me." + (s.day < 14 || (s.day === 14 && s.minutes < 660) ? " The inspection is coming, and the row is a mess." : "") + " Thank you for asking. Nobody asks the kitchen.\"" },
        LEARN("odalys_x_nobody_asks"),
        AFF("odalys", 1, "Asked how she was"), { flag: "talk_odalys_asked" },
        { choice: [
          { text: "\"The kitchen should get asked more.\"", steps: [ME("\"The kitchen should get asked more.\""), { say: "odalys", text: "\"Then you ask. Every Monday. I will tell you about the burner.\"" }] },
          { text: "\"You should take a day off. Let someone else cook for once.\"", steps: [ME("\"You should take a day off. Let someone else cook for once.\""), { text: "She lays her hand flat on the lid of the big pot, the way you cover a child's ears." }, { say: "odalys", text: "\"He didn't mean it,\" she tells the pot. And to you: \"Other people make sad rice. No.\"" }, AFF("odalys", -1, "Wanted someone else in my kitchen")] }] }] },
      { text: "Leave her to it." }] },
    TIPSTEP("odalys", "c", TPL.odalys, ["harbor"]),
    ...ENDR("odalys", "talk_odalys_week2", ["\"Still here? Then you're helping. Onions. Go.\""])
  ]
});

scene("talk_odalys_tod", {
  steps: [
    ...HEAD("odalys", "talk_odalys_tod", MEET.odalys),
    { when: (s) => s.day !== (s.vars.tod_day || 0), jump: "after" },
    { text: "The kitchen light is still on. Mama Odalys sits at the end of the long table in her slippers, a cup of something in both hands, facing the door." },
    { say: "odalys", text: "\"Quiet from ten means quiet. I did not say asleep. I said quiet. I could hear that fire from here, and half of what was said at it.\"" },
    { jump: "both" },
    { label: "after" },
    { say: "odalys", text: "\"Some of you have red eyes this morning, and not from the smoke. I don't ask. I make eggs.\"" },
    { label: "both" },
    { say: "odalys", text: "\"Whatever was said at that fire, you said it to people who will live next door to you for a whole year. So be kind to them. That's all.\"" },
    TELL("odalys", "rowan_x_at_truth_or_dare"),
    ...ENDR("odalys", "talk_odalys_tod", [{ t: (s) => s.day === (s.vars.tod_day || 0) ? "\"Bed.\"" : "\"Eggs. Then kindness.\"" }])
  ]
});

// ═══════════ Ms. Kirishima ═══════════
scene("talk_hana_day2", {
  steps: [
    ...HEAD("hana", "talk_hana_day2", MEET.hana),
    { text: "Ms. Kirishima's office: a desk, a kettle, attendance sheets squared to the millimeter, and a printout of this morning's board with one line underlined in red." },
    { say: "hana", text: "\"Mr. Vance. The board put your name up at seven forty-five. I registered it yesterday at the table; it is now a matter of record.\"" },
    LEARN("hana_1"),
    { say: "hana", text: "\"Classes begin tomorrow. Lore and History at nine, Table Practicum at half past twelve. Rules and Judging is mine, on Thursday at midday. Bring the full Comprehensive Rules.\"" },
    { choice: [
      { text: "\"Could I ask about judging?\"", when: NF("talk_hana_circle"), steps: [ME("\"Could I ask about judging?\""),
        { text: "Something in her face eases by one degree. It is clearly the question she prefers." },
        { say: "hana", text: "\"The Judge Circle meets on Monday evenings in Seminar Room 2B. Bring a ruling you got wrong. Everyone has one. The honest ones bring two.\"" },
        AFF("hana", 1, "Asked about judging, not about her past"), { flag: "talk_hana_circle" },
        NOTE("hana", "Sits in on the Judge Circle on Monday evenings (Seminar Room 2B). Prefers questions about judging to questions about her past."), LEARN("hana_like_3", "hana_x_sits_in_circle"),
        { choice: [
          { text: "\"I'm not sure I've ever got a ruling wrong, actually.\"", steps: [ME("\"I'm not sure I've ever got a ruling wrong, actually.\""), { say: "hana", text: "\"Then you have not been watching closely enough.\" Precisely, and a degree cooler. \"Bring that.\"" }, AFF("hana", -1, "Thought he had never been wrong")] },
          { text: "\"I'll find one by Monday.\"", steps: [ME("\"I'll find one by Monday.\""), { say: "hana", text: "\"You will not need to look far. Nobody does.\"" }] }] }] },
      { text: "\"Thank you for yesterday.\"", steps: [ME("\"Thank you for yesterday.\""),
        { say: "hana", text: "\"I registered a list and measured a player. That is my job.\" A pause. \"You are welcome.\"" }] },
      { text: "\"Thanks, Hana.\"", steps: [ME("\"Thanks, Hana.\""),
        { say: "hana", text: "\"Ms. Kirishima, Mr. Vance.\" Exactly once, without heat, and with one degree less warmth than before. \"First names are not a reward for a good first day.\"" },
        LEARN("hana_dislike_1"), AFF("hana", -1, "Called me Hana")] },
      { text: "Leave her to her sheets." }] },
    ...ENDR("hana", "talk_hana_day2", ["\"Office hours end at five. Was there something precise?\""])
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
        { say: "hana", text: "\"Yes. Read them. Then play, and when something surprises you, read them again. The surprise is where the learning is.\"" },
        { choice: [
          { text: "\"Sounds like a lot of reading for one card game.\"", steps: [ME("\"Sounds like a lot of reading for one card game.\""), { say: "hana", text: "\"One card game.\" She lets it sit. \"Four hundred pages, Mr. Vance. Every one of them is there because somebody argued.\"" }, AFF("hana", -1, "Called it one card game")] },
          { text: "\"So being surprised is good.\"", steps: [ME("\"So being surprised is good.\""), { say: "hana", text: "\"Being surprised once is good. Twice by the same thing is a habit.\"" }] }] }] },
      { text: "\"Couldn't I learn the summary and argue the rest at the table?\"", steps: [ME("\"Couldn't I learn the summary and argue the rest at the table?\""),
        { say: "hana", text: "\"You could.\" Crisply. \"Then you would be the player I penalize most often, and with the least regret.\"" },
        LEARN("hana_dislike_4"), AFF("hana", -1, "Planned to argue rules in bad faith")] },
      { text: "\"Understood, Ms. Kirishima.\"", steps: [{ say: "hana", text: "\"Good. 'Understood' is a word I can work with.\"" }] }] },
    TIPSTEP("hana", "c", TPL.hana),
    ...ENDR("hana", "talk_hana_classes", ["\"The full text, Mr. Vance. Not the summary.\""])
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
    { say: "hana", text: (s) => s.flags.rj101_clock ? "\"You were in my class today, Mr. Vance. You gave one answer, and it was the right step in the right order. I noticed.\""
      : s.flags.rj101_asked ? "\"You were in my class today, Mr. Vance. You gave me the second step first. It was a good second step. I noticed.\""
      : s.flags.rj101_person ? "\"You were in my class today, Mr. Vance. You began with a person. Begin with the event. You will not do it twice; I noticed that as well.\""
      : "\"You were in my class today, Mr. Vance. You gave one answer, out loud, without being asked twice. I noticed.\"" },   // rj101_*: Antwort in rj101_d4 (46f-classes.js)
    { say: "hana", text: "\"The clubs signed up half your year yesterday. Clubs are good. Do not let them eat your Thursdays. Your Thursdays are mine.\"" },
    { choice: [
      { text: "\"Thursdays are all yours. I'm saving the rest of the week for fun.\"", steps: [ME("\"Thursdays are all yours. I'm saving the rest of the week for fun.\""), { say: "hana", text: "\"Fun.\" She writes nothing down, conspicuously. \"Rules and Judging is fun, Mr. Vance. It is simply the kind that is correct.\"" }, AFF("hana", -1, "Saved the fun for other days")] },
      { text: "\"Thursdays. Noted.\"", steps: [ME("\"Thursdays. Noted.\""), { say: "hana", text: "\"Good. Noted is the beginning of remembered.\"" }] }] },
    { label: "ask" },
    { choice: [
      { text: "\"Should I join the Judge Circle?\"", steps: [ME("\"Should I join the Judge Circle?\""),
        { say: "hana", text: "\"You should do whatever makes you play better. For some people that is judging. For others it is sleep. If it is the first: Monday evenings, Seminar Room 2B.\"" },
        { choice: [
          { text: "\"Sleep sounds very tempting.\"", steps: [ME("\"Sleep sounds very tempting.\""), { say: "hana", text: "\"It is underrated. So are Monday evenings.\"" }] },
          { text: "\"I'd come if you ran it. I'd rather learn from you than from students.\"", steps: [ME("\"I'd come if you ran it. I'd rather learn from you than from students.\""), { say: "hana", text: "\"The students run it, Mr. Vance. That is the point of it.\" A degree cooler. \"I sit at the back.\"" }, AFF("hana", -1, "Wanted me to run the Circle")] }] }] },
      { text: "Leave it there." }] },
    TIPSTEP("hana", "c", TPL.hana, ["fair"]),
    ...ENDR("hana", "talk_hana_club_fair", [{ t: (s) => s.day === 3 ? "\"If you are not signing up, please stand somewhere that is not the line.\"" : "\"Thursdays, Mr. Vance.\"" }])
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
      { text: "\"Who's winning?\"", steps: [ME("\"Who's winning?\""),
        { say: "hana", text: "\"The boy at table three, for two more turns. He has not seen the trigger on his opponent's Hero.\" A pause. \"Do not tell him. That is also different.\"" },
        { choice: [
          { text: "\"Will Mika call it?\"", steps: [ME("\"Will Mika call it?\""), { say: "hana", text: "\"Only once he has missed it. Not before. Nor would I.\"" }] },
          { text: "\"Couldn't you just give him a hint? It's only a Saturday game.\"", steps: [ME("\"Couldn't you just give him a hint? It's only a Saturday game.\""), { say: "hana", text: "\"Only.\" A breath. \"There is no 'only' at a table, Mr. Vance. Not even on Saturdays.\"" }, AFF("hana", -1, "Wanted me to hint to a player")] }] }] },
      { text: "Stand beside her and watch the next game in silence.", when: NF("talk_hana_watched"), steps: [
        { text: "You watch a whole game without a word between you. Once, when a player forgets a trigger, she breathes 'Hold' so quietly only you hear it, a moment before Mika says it aloud." },
        LEARN("hana_habit"),
        AFF("hana", 1, "Watched a game beside her without asking anything"), { flag: "talk_hana_watched" }, { time: 20 }] },
      { text: "Leave her to her day off." }] },
    ...ENDR("hana", "talk_hana_town", ["\"It is still my day off, Mr. Vance.\""])
  ]
});

scene("talk_hana_week2", {
  steps: [
    ...HEAD("hana", "talk_hana_week2", MEET.hana),
    { when: ON(/^campus_core__2$/), jump: "circle" },
    { when: ON(/^town_north__2$/), jump: "shop" },
    { say: "hana", text: "\"The first weekly sheet is up. I do not read it for the ranks, Mr. Vance. I read it for the penalties. There were fewer than last year.\"" },
    TIPSTEP("hana", "c", TPL.hana, ["sign", "sheet"]),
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
        AFF("hana", 1, "Brought a ruling he got wrong to the Judge Circle"), { flag: "talk_hana_wrong" }, { time: 30 },
        { say: "hana", text: "\"That,\" she says afterward, \"is how it is done. How was it?\"" },
        { choice: [
          { text: "\"Honestly? It wasn't much of a mistake.\"", steps: [ME("\"Honestly? It wasn't much of a mistake.\""), { say: "hana", text: "\"Two whiteboards, Mr. Vance.\" Dry. \"It was exactly enough of a mistake.\"" }, AFF("hana", -1, "Shrugged off his mistake")] },
          { text: "\"Embarrassing. Useful, though.\"", steps: [ME("\"Embarrassing. Useful, though.\""), { say: "hana", text: "\"Both. Always both. Next week, bring two.\"" }] }] }] },
      { text: "\"Participant, I suppose. I'll guess my way through it.\"", steps: [ME("\"Participant, I suppose. I'll guess my way through it.\""),
        { say: "hana", text: "\"Then you are an observer.\" She does not raise her voice. \"Back row. In this room we do not guess, Mr. Vance. We find out.\"" },
        AFF("hana", -1, "Said 'I guess' at the Judge Circle")] },
      { text: "\"Observer.\"", steps: [{ say: "hana", text: "\"Back row. Pencils, not pens.\"" }] }] },
    { jump: "done" },
    { label: "shop" },
    { say: "hana", text: "\"Saturday. I am not here.\" She keeps her eyes on the tables. \"You did not see me.\"" },
    LEARN("hana_x_saturday_watch"),
    { label: "done" },
    ...ENDR("hana", "talk_hana_week2", ["\"Was there a second question, Mr. Vance? Precise, please.\""])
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
    { say: "rox", text: (s) => PLW(s) >= 2 ? "\"Winning on day one is the easy part. Tomorrow the board puts a number on you, and everybody within twenty places wants it.\"" : "\"Losing on day one is cheap. Tomorrow the board puts a number on you, and you start climbing from it. Climbing's a leg exercise.\"" },
    { say: "rox", text: "\"Gym opens at seven tomorrow. Open training. Board on the Quad at a quarter to eight. Orientation at nine, Lecture Hall. It's a long sit. Bring legs that have already run.\"" },
    { choice: [
      { text: "\"I'll be there. Seven.\"", steps: [
        { say: "rox", text: "\"Ha!\" A bark of a laugh. \"Everybody says that on day one. Seven o'clock. I'll know.\"" },
        { say: "rox", text: "\"Shoes you can run in. Water. And eat something before, or I'll be carrying you to Nurse Moreau.\"" },
        { choice: [
          { text: "\"Running shoes? I was going to wear sandals.\"", steps: [ME("\"Running shoes? I was going to wear sandals.\""), { say: "rox", text: "\"On one leg. Now. Go.\" You last four seconds, in shoes. \"That's why, rookie. Shoes. Laces. Double knot.\"" }, AFF("rox", -1, "Planned to train in sandals")] },
          { text: "\"Shoes, water, breakfast. Got it.\"", steps: [ME("\"Shoes, water, breakfast. Got it.\""), { say: "rox", text: "\"Say it again at seven and I'll believe you.\"" }] }] },
        { flag: "talk_rox_promise" }, AFF("rox", 1, "Promised to come to open training")] },
      { text: "\"Do the shakes ever go away?\"", steps: [ME("\"Do the shakes ever go away?\""),
        { text: "She stops lunging. When she answers it is very quietly, the way she says the things that matter." },
        { say: "rox", text: "\"No. You get bigger than they are. That's all anybody ever does.\"" },
        LEARN("rox_like_6"),
        TELL("rox", "rowan_x_owns_nerves"),
        NOTE("rox", "Says shaking hands never go away: 'You get bigger than they are.'"),
        { choice: [
          { text: "\"Bigger than they are. I'll try.\"", steps: [ME("\"Bigger than they are. I'll try.\""), { say: "rox", text: "\"Don't try. Squat.\"" }, { text: "The lunging starts again." }] },
          { text: "\"So you get nervous too? I'd never have guessed.\"", steps: [ME("\"So you get nervous too? I'd never have guessed.\""), { say: "rox", text: "\"Everybody does.\" She starts lunging again, faster. \"Don't make it a headline, rookie.\"" }, AFF("rox", -1, "Made a headline of my nerves")] }] }] },
      { text: "\"Half the first-years today couldn't even shuffle. Embarrassing.\"", steps: [ME("\"Half the first-years today couldn't even shuffle. Embarrassing.\""),
        { say: "rox", text: "\"Ten squats.\" She isn't joking. She counts them out loud, and only then does she say it. \"Every one of them'll be better by Friday than they were today, rookie. Will you? Because that's the only race on this island.\"" },
        LEARN("rox_dislike_2"), AFF("rox", -1, "Mocked the weaker players")] },
      { text: "\"What's the Battle Team?\"", steps: [ME("\"What's the Battle Team?\""),
        { say: "rox", text: "\"The school's team. Official events, the big ones. Lilia Mann's the captain; I'm the coach. Nobody tries out. The captain picks. Climb, and get noticed.\"" },
        LEARN("rox_2")] },
      { text: "Leave her to her lunges." }] },
    { text: "She clicks the stopwatch and goes back to lunging, counting under her breath." },
    ...END("talk_rox_post_placement", [{ say: "rox", text: "\"Seven. Gym. Legs.\"" }])
  ]
});

scene("talk_rox_day2", {
  steps: [
    ...HEAD("rox", "talk_rox_day2", MEET.rox),
    { text: "The gymnasium at its morning best: ropes swinging, the bouldering wall busy, and Coach Delgado in the middle of it with a whistle and a clipboard she never looks at." },
    { when: F("talk_rox_promise"), say: "rox", text: "\"Rookie! You came. I'd have bet against it. Glad I didn't.\"" },
    { when: AND(F("talk_rox_promise"), NF("talk_rox_came")), ...AFF("rox", 1, "Kept his word and came to the gym") },
    { when: F("talk_rox_promise"), flag: "talk_rox_came" },
    { when: NF("talk_rox_promise"), say: "rox", text: "\"Rookie. First day of ranked, and you're in my gym instead of at the board. Good instinct.\"" },
    { say: "rox", text: (s) => s.minutes < 540 ? "\"Orientation's at nine. Two hours in a wooden seat. Worst thing anybody does to a hamstring all year. Go stretch.\"" : "\"Shouldn't you be at Orientation? It runs till about three. Not my whistle, not my problem. Stretch while you're here.\"" },
    { say: "rox", text: "\"Practicum's mine, from tomorrow: half past twelve, Trial Domes. Table manners. You'll shuffle in front of me until I can't hear it.\"" },
    ...ENDR("rox", "talk_rox_day2", ["\"Rookie. Legs.\""])
  ]
});

// Ortsfassung (99-talk-route.js): die Grundfassung oben spielt in der Turnhalle; nachmittags beim Training in der Great Arena
STORY.talkHome.rox_day2 = ["gym"];
scene("talk_rox_day2@great_arena", {
  steps: [
    ...HEAD("rox", "talk_rox_day2@great_arena", MEET.rox),
    { text: "The Great Arena is nearly empty: a handful of Battle Team players on the stage and Coach Delgado at its edge with a stopwatch." },
    { say: "rox", text: "\"Stands are open, rookie, stage isn't. First day of ranked and half your year challenged the person right above them. Smart. The other half challenged somebody they don't like. Less smart. More fun.\"" },
    { say: "rox", text: "\"Tomorrow, half past twelve, Trial Domes. Practicum. Don't be late, and don't be early either. Early people stand around.\"" },
    { choice: [
      { text: "\"Can I come up on the stage for a closer look?\"", steps: [ME("\"Can I come up on the stage for a closer look?\""),
        { say: "rox", text: "\"Stands, rookie.\" She points with the stopwatch, not unkindly. \"The stage is for people who've been invited onto it. Climb, and one day you will be.\"" },
        AFF("rox", -1, "Tried to get onto the stage")] },
      { text: "Take a seat in the stands, where she can see you.", steps: [
        { text: "You climb to the third row and sit where the coach's eye line crosses the stands. She clocks you, and clicks the stopwatch once, as if she'd timed it." },
        { say: "rox", text: "\"Good. Being seen is half of it, rookie. Turning up again tomorrow is the other half.\"" },
        AFF("rox", 2, "Came to watch practice and sat where I could see him")] },
      { text: "\"What are you timing?\"", steps: [ME("\"What are you timing?\""),
        { say: "rox", text: "\"Turns. Watanabe's take four seconds. Flynn's take forty. Both of them win.\" Click. \"Nobody said the stopwatch was fair, rookie. It's just honest.\"" }] }] },
    ...ENDR("rox", "talk_rox_day2@great_arena", ["\"Stands, rookie. Not the stage.\""])
  ]
});

scene("talk_rox_classes", {
  steps: [
    ...HEAD("rox", "talk_rox_classes", MEET.rox),
    { when: ON(/^campus_west__1$/), jump: "dome" },
    { when: ON(/^campus_west__0$/), jump: "arena" },
    { say: "rox", text: (s) => s.day === 3 ? "\"Practicum at twelve-thirty, Trial Domes. Table manners. You'll shuffle in front of me until I can't hear it.\"" : "\"Practicum again at twelve-thirty. Wednesday you shuffled like a man defusing a bomb. Today, shuffle like you own the bomb.\"" },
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
        AFF("rox", 1, "Stayed to drill after Practicum"), { flag: "talk_rox_drill" }, { time: 15 },
        { say: "rox", text: "\"Better. What changed?\"" },
        { choice: [
          { text: "\"Luck, probably.\"", steps: [ME("\"Luck, probably.\""), { say: "rox", text: "\"Hands out.\" You hold them out. They're nearly still. \"Luck didn't do ten reps, rookie. You did. Say thank you to your hands.\"" }, AFF("rox", -1, "Gave the drill away to luck")] },
          { text: "\"I started counting.\"", steps: [ME("\"I started counting.\""), { say: "rox", text: "\"Good. Keep counting. Counting is what hands listen to.\"" }] }] }] },
      { text: "Stop after five shuffles: \"That's enough. I've got it.\"", steps: [ME("\"That's enough. I've got it.\""),
        { say: "rox", text: "\"You've got five.\" Flat as a gym floor. \"Ten is the drill, rookie. Five is a rumor.\"" },
        LEARN("rox_dislike_1"), AFF("rox", -1, "Quit mid-drill")] },
      { text: "Leave." }] },
    { label: "done" },
    TIPSTEP("rox", "c", TPL.rox, ["classes"]),
    ...ENDR("rox", "talk_rox_classes", ["\"Riffle, square, cut, present. In your sleep, rookie.\""])
  ]
});

scene("talk_rox_club_fair", {
  steps: [
    ...HEAD("rox", "talk_rox_club_fair", MEET.rox),
    { say: "rox", text: "\"Looking for the Battle Team's stall? There isn't one. Never has been. The team doesn't recruit off a folding table, rookie.\"" },
    { say: "rox", text: "\"You want to play for this school, climb. Get noticed. Turn up to conditioning. That last part's the only one I control.\"" },
    LEARN("rox_like_2"),
    NOTE("rox", "The Battle Team never has a stall at the Club Fair: 'The team doesn't recruit off a folding table.'"),
    { say: "rox", text: "\"So. Are you climbing, rookie?\"" },
    { choice: [
      { text: "\"Trying to.\"", steps: [ME("\"Trying to.\""), { say: "rox", text: "\"Trying's the job. Do it again tomorrow.\"" }] },
      { text: "\"I'm hoping the captain notices me first. Then I won't need to climb.\"", steps: [ME("\"I'm hoping the captain notices me first. Then I won't need to climb.\""), { say: "rox", text: "\"The captain notices climbers.\" She doesn't blink. \"That's the whole trick, rookie. There's no shortcut on my island.\"" }, AFF("rox", -1, "Looked for a shortcut")] }] },
    { choice: [
      { text: "\"What's conditioning got to do with cards?\"", steps: [ME("\"What's conditioning got to do with cards?\""),
        { say: "rox", text: "\"Everything that happens in hour three of a tournament. Your brain's a muscle with a bad attitude. You feed it, you rest it, you make it run.\"" },
        { choice: [
          { text: "\"Can't I just train the brain part? Puzzles or something?\"", steps: [ME("\"Can't I just train the brain part? Puzzles or something?\""), { say: "rox", text: "\"Arms out. Straight. Hold 'em there.\" The stopwatch clicks. \"Seven times eight?\" By the time you have it your shoulders are on fire. \"That's hour three, rookie. Do your puzzles in there.\"" }, AFF("rox", -1, "Wanted to skip the sweating")] },
          { text: "\"So I should come to conditioning.\"", steps: [ME("\"So I should come to conditioning.\""), { say: "rox", text: "\"You should. That's the part I control.\"" }] }] }] },
      { text: "Leave." }] },
    TIPSTEP("rox", "c", TPL.rox, ["fair"]),
    ...ENDR("rox", "talk_rox_club_fair", ["\"Climb, rookie.\""])
  ]
});

scene("talk_rox_bonfire", {
  steps: [
    ...HEAD("rox", "talk_rox_bonfire", MEET.rox),
    { text: "Saturday, early. The gym is thin: a few upper-years, and three first-years who smell faintly of woodsmoke and regret." },
    { say: "rox", text: "\"Bonfire crowd! I can smell it on you from here. Good. Whatever you did last night, sweat it out.\"" },
    { say: "rox", text: "\"Firelight duels, I heard. Somebody played a whole game by the light of a burning deck chair. That's the kind of nerve I can work with.\"" },
    { say: "rox", text: "\"Town today. Carts from the main gate, on the hour from nine. You can walk Main Street or you can run it. I know which one I'd pick.\"" },
    ...ENDR("rox", "talk_rox_bonfire", ["\"Water. Then rope. Go.\""])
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
      { text: "Kick your shoes off and stretch barefoot on the mats.", steps: [
        { say: "rox", text: "\"Shoes.\" The bark, without the laugh in it. \"Bare feet on my floor are a sprained toe waiting for Monday. Back on, rookie.\"" },
        LEARN("rox_dislike_4"), AFF("rox", -1, "Went barefoot in my gym")] },
      { text: "\"Just passing through.\"", steps: [{ say: "rox", text: "\"Pass through faster, then. Laps are a kind of passing.\"" }] }] },
    TIPSTEP("rox", "c", TPL.rox, ["town"]),
    ...ENDR("rox", "talk_rox_town", ["\"Rope's still there, rookie.\""])
  ]
});

scene("talk_rox_beach", {
  steps: [
    ...HEAD("rox", "talk_rox_beach", MEET.rox),
    { text: "Coach Delgado comes up the cove at a steady run in a T-shirt that says ONE MORE, touches the rope swing's palm and runs back down the sand." },
    { say: "rox", text: "\"Rookie! Cove mile. Sand's the best coach on this island: it never lets you coast.\"" },
    { say: "rox", text: "\"Go enjoy your Beach Day. Volleyball counts as conditioning if you dive. Don't tell anybody I said that.\"" },
    { choice: [
      { text: "Run the next length with her.", steps: [
        { text: "You make it to the palm. She makes it to the palm, back past you and to the palm again, and talks the whole way." },
        { say: "rox", text: "\"Heels down! Breathe out! There you go. That was one. I've got nine more, rookie, and you've got a beach day.\"" },
        AFF("rox", 1, "Ran a length of the cove with me"), { time: 10 }] },
      { text: "\"I'll dive. Promise.\"", steps: [ME("\"I'll dive. Promise.\""),
        { say: "rox", text: "\"I'll be looking at your elbows. Sand on both, or it didn't happen.\"" }] }] },
    ...ENDR("rox", "talk_rox_beach", [{ t: "\"Dive, rookie!\" She's already running.", n: true }])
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
    { say: "rox", text: "\"You present the deck like you mean it now. Next comes doing it with somebody staring at you, which is the whole point of Practicum.\"" },
    { jump: "done" },
    { label: "arena" },
    { say: "rox", text: "\"The first-years show up in the stands now like it's a zoo. Fine. Learn something. Pick one reserve, and don't take your eyes off his hands till six. Then come and tell me what he was holding.\"" },
    LEARN("rox_x_watches_hands"),
    { label: "done" },
    TIPSTEP("rox", "c", TPL.rox),
    ...ENDR("rox", "talk_rox_week2", [{ t: (s) => ON(/^campus_west__0$/)(s) ? "\"So? What was he holding?\"" : "\"Still standing there, rookie? Do it on one leg.\"" }])
  ]
});

// ═══════════ Nurse Moreau ═══════════
scene("talk_camille_post_placement", {
  steps: [
    ...HEAD("camille", "talk_camille_post_placement", MEET.camille),
    { text: "The infirmary smells of antiseptic and barley sugar. Nurse Moreau is restocking the dispensary hatch with the air of someone who has had an afternoon." },
    { say: "camille", text: "\"Placement day. Two nosebleeds, one faint, and a boy who bit his own tongue in round three. Very dramatic. He won, apparently, so he's thrilled.\"" },
    { say: "camille", text: (s) => "\"And you. " + PLACEMENT(s).rec + ", [[baraka|the student first-aider]] says. He tells me everything, in about four words.\" She looks at your hands, not your face. \"Sit a moment. When did you last eat?\"" },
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
        AFF("camille", 1, "Answered honestly when she asked when he last ate"),
        { choice: [
          { text: "\"Is barley sugar a medical thing, or just a nice thing?\"", steps: [ME("\"Is barley sugar a medical thing, or just a nice thing?\""), { say: "camille", text: "\"Both. Mostly the second.\" A tired, kind smile. \"Don't tell the visiting doctor.\"" }] },
          { text: "\"I'm not much of a sweets person, sorry.\"", steps: [ME("\"I'm not much of a sweets person, sorry.\""), { say: "camille", text: "\"Oh.\"" }, { text: "She takes it back and puts it in the jar, a little too neatly." }, { say: "camille", text: "\"Supper, then. Six.\"" }, AFF("camille", -1, "Gave back the barley sugar")] }] }] },
      { text: "\"Is the real doctor in today?\"", steps: [ME("\"Is the real doctor in today?\""),
        { say: "camille", text: "\"The visiting doctor comes on Thursdays.\" Even, and tired. \"The rest of the week, the real one is me.\"" },
        { text: "The barley sugar she was holding out goes back into the jar, not unkindly, as if she had simply forgotten it." },
        AFF("camille", -1, "Asked for the real doctor")] },
      { text: "\"I'm fine.\"", steps: [{ say: "camille", text: "\"That's my line.\" A tired, kind smile. \"Eat at six anyway. Doctor's orders. Well. Nurse's.\"" }, LEARN("camille_dislike_1")] },
      { text: "\"Is it always this busy?\"", steps: [ME("\"Is it always this busy?\""),
        { say: "camille", text: "\"Placement day, the bonfire and Beach Day. The rest of the year it's paper cuts and homesickness.\" She almost smiles. \"I'm open every day from seven till midnight. Come for either.\"" },
        { choice: [
          { text: "\"Paper cuts and homesickness. Sounds like a quiet job, most of the time.\"", steps: [ME("\"Paper cuts and homesickness. Sounds like a quiet job, most of the time.\""), { say: "camille", text: "\"Does it.\"" }, { text: "She sets a jar down a little firmly." }, { say: "camille", text: "\"Come by at midnight on bonfire night and tell me that.\"" }, AFF("camille", -1, "Called my job quiet")] },
          { text: "\"Then I'll come for the paper cuts.\"", steps: [ME("\"Then I'll come for the paper cuts.\""), { say: "camille", text: "\"Come for the other one too, if it happens. That one I'm better at.\"" }] }] }] }] },
    { say: "camille", text: "\"Tomorrow they put you all on the board at a quarter to eight, and Orientation's at nine in the Lecture Hall. They'll have me stand up and say 'infirmary'. Sleep tonight. Breakfast first. That's the whole prescription.\"" },
    ...END("talk_camille_post_placement", [{ say: "camille", text: "\"Supper at six. I'll know if you didn't.\"" }])
  ]
});

scene("talk_camille_evening1", {
  steps: [
    ...HEAD("camille", "talk_camille_evening1", MEET.camille),
    { text: "The infirmary at night: one lamp over the desk, the ward dark behind it, and Nurse Moreau writing up the day in a cardigan over her uniform, the cap on the desk beside her." },
    { say: "camille", text: "\"Evening. You've had supper? Good. Mama Odalys would have told me if you hadn't. She has my number in a way that I find alarming.\"" },
    { say: "camille", text: (s) => PLACEMENT(s).wins >= 2 ? "\"A good first day, I hear. Good days keep people awake as well as bad ones. Lie down anyway.\"" : "\"A long first day, I hear. Long days are over at midnight whether you like them or not. Help them along: lie down.\"" },
    { choice: [
      { text: "\"Anything for nerves before tomorrow?\"", steps: [ME("\"Anything for nerves before tomorrow?\""),
        { say: "camille", text: "\"Sleep. Breakfast. Then walk up to the Quad with your row for the board at a quarter to eight, and on to the Lecture Hall for nine. Nerves hate company.\"" },
        TELL("camille", "rowan_x_owns_nerves"),
        AFF("camille", 1, "Asked her honestly about nerves"),
        { choice: [
          { text: "\"Company. I've got a whole row of it.\"", steps: [ME("\"Company. I've got a whole row of it.\""), { say: "camille", text: "\"Then you're better medicated than most of the island.\"" }] },
          { text: "\"Could you give me something to help me sleep? Just in case?\"", steps: [ME("\"Could you give me something to help me sleep? Just in case?\""), { say: "camille", text: "\"No.\" Kind, and quick. \"I don't hand out sleep in a bottle to first-years the night before a board. Lie down. That's the something.\"" }, AFF("camille", -1, "Asked for pills")] }] }] },
      { text: "\"Nerves? I'll just stay up and play them off.\"", steps: [ME("\"Nerves? I'll just stay up and play them off.\""),
        { say: "camille", text: "\"You'll lie down.\" Gently; it isn't a question. \"Staying up isn't bravery, it's only tiredness with a better story. I've heard that story a great many times.\"" },
        LEARN("camille_dislike_3"), AFF("camille", -1, "Was careless with his own health")] },
      { text: "\"Just saying good night.\"", steps: [
        { say: "camille", text: "\"Good night, then.\" She looks genuinely pleased. \"That's rarer than you'd think, in here.\"" }] },
      { text: "\"Do you ever close?\"", steps: [ME("\"Do you ever close?\""),
        { say: "camille", text: "\"At midnight the door locks and the bell still works. Ring it if you need me. Don't ring it to see if it works.\"" },
        { choice: [
          { text: "\"So you're never really off? That sounds lonely.\"", steps: [ME("\"So you're never really off? That sounds lonely.\""), { say: "camille", text: "\"It's quiet.\" She caps her pen. \"Quiet isn't lonely, Mr. Vance. Mostly.\"" }, AFF("camille", -1, "Called my nights lonely")] },
          { text: "\"Wouldn't dream of it.\"", steps: [ME("\"Wouldn't dream of it.\""), { say: "camille", text: "\"Good. Somebody always does, the first week.\"" }] }] }] }] },
    ...END("talk_camille_evening1", [{ say: "camille", text: "\"Bed, Mr. Vance. The board will still be there at a quarter to eight.\"" }])
  ]
});

scene("talk_camille_day2", {
  steps: [
    ...HEAD("camille", "talk_camille_day2", MEET.camille),
    { say: "camille", text: (s) => s.minutes < 540 ? "\"Orientation at nine. Eat first. Every year somebody goes gray in the second row, and every year it's somebody who told me he never has breakfast.\"" : s.minutes < 660 ? "\"I'm missing my own speech at the Orientation. Somebody sprained a thumb before it started.\"" : "\"I missed my own speech at the Orientation. I'm told the Chancellor announced me to an empty chair. It was one word long. I had been practicing.\"" },
    { say: "camille", text: "\"The sprained thumb? First day of ranked play. Someone slammed a card down to make a point. The point was taken. So was the thumb.\"" },
    TIPSTEP("camille", "c", TPL.camille, ["board", "orient"]),
    ...ENDR("camille", "talk_camille_day2", ["\"Gently with the cards, please. They don't mind, but your thumbs do.\""])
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
        { say: "camille", text: "\"Tired. It's only the first week and I'm tired. Ask me again after the bonfire. Thank you for waiting for the real answer. Most people don't.\"" },
        AFF("camille", 2, "Asked how she was, and waited for the real answer"), { flag: "talk_camille_asked" },
        NOTE("camille", "If you wait for the real answer, she admits she is tired, even in the first week."), LEARN("camille_like_5", "camille_9")] },
      { text: "\"Put down that it's nothing, would you? I don't want Coach reading it.\"", steps: [ME("\"Put down that it's nothing, would you? I don't want Coach reading it.\""),
        { say: "camille", text: "\"I write what I see.\" She does not stop writing. \"Not what you'd like Coach Delgado to read. That's what a chart is for.\"" },
        LEARN("camille_dislike_2"), AFF("camille", -1, "Told me what to write in the chart")] },
      { text: "Leave her to her chart." }] },
    TIPSTEP("camille", "c", TPL.camille),
    ...ENDR("camille", "talk_camille_classes", ["\"Water and sleep. I prescribe them to everyone except myself.\""])
  ]
});

scene("talk_camille_club_fair", {
  steps: [
    ...HEAD("camille", "talk_camille_club_fair", MEET.camille),
    { say: "camille", text: (s) => FAIRON(s) ? "\"The fair isn't even over, and the outdoor club has sent me a boy already. He wants bandages. 'Just in case.' I like that he plans his injuries.\"" : "\"The outdoor club signed up a boy before its leader had finished the safety talk. He came straight here afterward for bandages. 'Just in case.' I like that he plans his injuries.\"" },
    { say: "camille", text: (s) => FAIRON(s) ? "\"I've sent a table down to the fountain too, you know. Sunscreen, and a sign that says FREE. If you walk past it, take a bottle. Somebody should.\"" : "\"I sent a table down to the fair, you know. Sunscreen, and a sign that said FREE. It came back with every bottle still on it. Next week I'll be treating all of them.\"" },
    TIPSTEP("camille", "c", TPL.camille, ["fair"]),
    ...ENDR("camille", "talk_camille_club_fair", ["\"The sunscreen is still free. Still nobody takes it.\""])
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
    { say: "camille", text: "\"Nobody's badly hurt. That's a good bonfire. I've seen the other kind. And today half of you go into town in the sun without a hat. Take a hat.\"" },
    { label: "done" },
    ...ENDR("camille", "talk_camille_bonfire", [{ t: (s) => s.day === 5 ? "\"Upwind.\"" : "\"Ironic dancing. Truly the most dangerous kind.\"" }])
  ]
});

scene("talk_camille_town", {
  steps: [
    ...HEAD("camille", "talk_camille_town", MEET.camille),
    { when: (s) => s.day !== 6, jump: "sunday" },
    { say: "camille", text: "\"Town Saturday. I'm on call. The visiting doctor only comes over on Thursdays, so this weekend the island has me and a jar of barley sugar.\"" },
    LEARN("camille_1"),
    { choice: [
      { text: "\"Want anything from town?\"", steps: [ME("\"Want anything from town?\""),
        { text: "She hesitates, as if it were rude to want something." },
        { say: "camille", text: "\"...Lavender. Anything lavender. Soap, candy, I don't mind. No, forget I said it. That's not your job. Bring yourself back on the last cart, at half past nine. That's what I want from town.\"" },
        { flag: "talk_camille_lavender" }, NOTE("camille", "Likes lavender, hard candy and quiet. Would never ask anyone to bring her anything."), LEARN("camille_like_6"),
        { choice: [
          { text: "\"Last cart, half past nine. Promise.\"", steps: [ME("\"Last cart, half past nine. Promise.\""), { say: "camille", text: "\"Good. That's the only souvenir I want.\"" }] },
          { text: "\"Lavender? Isn't that what old ladies' drawers smell of?\"", steps: [ME("\"Lavender? Isn't that what old ladies' drawers smell of?\""), { say: "camille", text: "\"Is it.\" A small, wry pause, and her ears go faintly pink. \"Then forget I said it. Truly.\"" }, AFF("camille", -1, "Called lavender an old lady's smell")] }] }] },
      { text: "Leave her to it." }] },
    { jump: "done" },
    { label: "sunday" },
    { say: "camille", text: "\"Sunday. Quiet, mostly. People write letters home, and then they come here, because writing letters home made them feel strange. This afternoon it's Beach Day at the cove. I'll be down there from two with the bag, holding sunscreen out at people like a crossing guard.\"" },
    { label: "done" },
    ...ENDR("camille", "talk_camille_town", [{ t: (s) => s.flags.talk_camille_lavender ? "\"Forget the lavender. Really.\" She does not sound as if she means it." : "\"I'm on call. Which mostly means I'm here.\"" }])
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
      { text: "\"I never burn. I'll skip it.\"", steps: [ME("\"I never burn. I'll skip it.\""),
        { say: "camille", text: "\"Everybody burns.\" A tired, kind patience. \"Some people only burn later, in my infirmary, at two in the morning.\" She holds the bottle out until you take it." },
        AFF("camille", -1, "Was careless with his own health")] },
      { text: "Take some sunscreen and go." }] },
    { label: "done" },
    TIPSTEP("camille", "c", TPL.camille, ["beach"]),
    ...ENDR("camille", "talk_camille_beach", ["\"Every two hours. I have a watch.\""])
  ]
});

scene("talk_camille_week2", {
  steps: [
    ...HEAD("camille", "talk_camille_week2", MEET.camille),
    { say: "camille", text: "\"The novelty has worn off, and the real complaints have started. Headaches. Can't sleep. Stomachaches nobody can explain until you ask about home.\"" },
    { say: "camille", text: "\"If you can't sleep, come and tell me. It isn't weakness. It's information. Ms. Kirishima says that, and she's right.\"" },
    { choice: [
      { text: "\"And you? Are you sleeping?\"", steps: [ME("\"And you? Are you sleeping?\""),
        { say: "camille", text: "\"I slept on Sunday.\" She almost makes it sound like a joke. \"Thank you for asking. Go on, before I take your pulse out of spite.\"" },
        LEARN("camille_9"),
        { when: NF("talk_camille_asked"), ...AFF("camille", 1, "Asked how she was sleeping") }, { flag: "talk_camille_asked" },
        { choice: [
          { text: "\"Information, not weakness. Maybe you should come and tell yourself.\"", steps: [ME("\"Information, not weakness. Maybe you should come and tell yourself.\""), { say: "camille", text: "\"Very good, Mr. Vance.\" The smile doesn't quite arrive. \"Nurses make the worst patients. Ask anyone.\"" }, AFF("camille", -1, "Turned my words back on me")] },
          { text: "\"Sunday's a long time ago.\"", steps: [ME("\"Sunday's a long time ago.\""), { say: "camille", text: "\"It is. Thank you for the arithmetic.\" Wry, not unkind." }] }] }] },
      { text: "Leave her to her chart." }] },
    TIPSTEP("camille", "c", TPL.camille),
    ...ENDR("camille", "talk_camille_week2", ["\"Information, not weakness. Off you go.\""])
  ]
});

scene("talk_camille_tod", {
  steps: [
    ...HEAD("camille", "talk_camille_tod", MEET.camille),
    { when: (s) => s.day !== (s.vars.tod_day || 0), jump: "after" },
    { text: "The infirmary lamp is still lit. Nurse Moreau sits at the desk in a cardigan over her uniform, a mug gone cold beside her chart." },
    { say: "camille", text: "\"A late night on the beach? I could hear it from here. Nobody's hurt, I hope. Nobody's too sad?\"" },
    TELL("camille", "rowan_x_at_truth_or_dare"),
    { say: "camille", text: "\"Water, then bed. Whatever you heard tonight will still be true in the morning, and you'll carry it better after some sleep.\"" },
    { jump: "done" },
    { label: "after" },
    { say: "camille", text: "\"You look like someone who was up very late at a fire, saying true things. I see the faces at breakfast. Drink some water.\"" },
    TELL("camille", "rowan_x_at_truth_or_dare"),
    { say: "camille", text: "\"Secrets are heavy. If one of yours needs putting down somewhere, this room is very good at not repeating things.\"" },
    { label: "done" },
    ...ENDR("camille", "talk_camille_tod", ["\"Water. Bed. In that order.\""])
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
    { say: "ashdown", text: (s) => PLACEMENT(s).wins >= 2 ? "\"I'm told you did well. Good. Then you'll have the energy to listen on Wednesday.\"" : "\"I'm told it was a hard afternoon. Good. Hard afternoons make people curious about how things began.\"" },
    { say: "ashdown", text: "\"Tomorrow is Orientation, at nine in the Lecture Hall. I have four minutes in it, and I intend to spend three on the reading list. Lore and History proper is Wednesday morning at nine. Bring a pencil. We don't photograph sources in my class; we look at them first.\"" },
    LEARN("ashdown_like_2"),
    { choice: [
      { text: "\"What are you looking at up there?\"", steps: [ME("\"What are you looking at up there?\""),
        { say: "ashdown", text: "\"The weather.\" Briskly. \"It comes over the rim in the afternoons. Stay on the paths, Mr. Vance.\"" }, LEARN("ashdown_dislike_5")] },
      { text: "\"What happens at Orientation?\"", steps: [ME("\"What happens at Orientation?\""),
        { say: "ashdown", text: "\"The Chancellor welcomes you and reads you the Charter. Then every member of staff stands up, one after another, like a very slow parade. Then the majors, the ladder, credits, house rules.\"" },
        { say: "ashdown", text: "\"At eleven you're taken round the campus by dorm, from the fountain. Lunch at half past twelve. The second half of the tour after, and you're free at about three.\"" }] },
      { text: "\"If I find anything in the ruins, can I keep it?\"", steps: [ME("\"If I find anything in the ruins, can I keep it?\""),
        { say: "ashdown", text: "\"No.\" Briskly, at once. \"Everything up there belongs to the ground it came out of. Bring a pencil, Mr. Vance, not a pocket.\"" },
        LEARN("ashdown_dislike_1"), AFF("ashdown", -1, "Talked like a souvenir-hunter")] },
      { text: "\"I'll bring a pencil.\"", steps: [{ say: "ashdown", text: "\"Bring two. Somebody always forgets.\"" }] }] },
    ...END("talk_ashdown_post_placement", [{ say: "ashdown", text: "\"Nine tomorrow, the Lecture Hall. Two pencils on Wednesday.\"" }])
  ]
});

scene("talk_ashdown_day2", {
  steps: [
    ...HEAD("ashdown", "talk_ashdown_day2", MEET.ashdown),
    { text: "Prof. Ashdown's office door stands open, a small brass plate on it: PROF. IMOGEN ASHDOWN · LORE & HISTORY. Inside, maps pinned three deep, a tray of potsherds labeled in a tiny hand, and a kettle that has seen fieldwork." },
    { flag: "ashdown_first_name" },
    { say: "ashdown", text: "\"I watched the pencils while I read out the reading list this morning. They stopped at the second title, all but one, and she was drawing a horse. So I've pinned it to the door, for the brave.\"" },
    { say: "ashdown", text: "\"Lore and History is tomorrow at nine, in the Lecture Hall. Two pencils. And the Club Fair is tomorrow afternoon, round the fountain, if you need somewhere to put your energy.\"" },
    { choice: [
      { text: "\"Is there tea going?\"", when: NF("talk_ashdown_tea"), steps: [
        { text: "She pours it black and strong into a dented tin mug and hands it over without asking how you take it. Clearly, you take it like this." },
        { say: "ashdown", text: "\"Fieldwork tea. I have cleaned potsherds with it. You'll get used to it, or you won't, and either way you'll be awake.\"" },
        LEARN("ashdown_like_5"),
        AFF("ashdown", 1, "Accepted her fieldwork tea"), { flag: "talk_ashdown_tea" }, { time: 15 },
        { choice: [
          { text: "\"Have you got any milk? Or sugar, maybe?\"", steps: [ME("\"Have you got any milk? Or sugar, maybe?\""), { say: "ashdown", text: "She considers you over the rim of her own mug, the way she might consider a misdated pot. \"There is no milk within a mile of this office, Mr. Vance. By design.\"" }, AFF("ashdown", -1, "Wanted to water down fieldwork tea")] },
          { text: "\"It's very... awake.\"", steps: [ME("\"It's very... awake.\""), { say: "ashdown", text: "\"That's the word. Fieldwork has no other kind.\"" }] }] }] },
      { text: "Copy down the reading list from the door.", steps: [
        { text: "Eleven titles, two of them out of print, one annotated in pencil: skip chapter four; it's wrong." },
        NOTE("ashdown", "Pinned her reading list to her office door 'for the brave'. Thinks chapter four of one standard text is wrong."), LEARN("ashdown_x_reading_list"),
        { say: "ashdown", text: "\"Planning to read all eleven?\" She hasn't looked up." },
        { choice: [
          { text: "\"I'll start with the ones still in print.\"", steps: [ME("\"I'll start with the ones still in print.\""), { say: "ashdown", text: "\"Sensible. The others are in the archive. Wear gloves.\"" }] },
          { text: "\"Could I just read the useful chapter of each one?\"", steps: [ME("\"Could I just read the useful chapter of each one?\""), { say: "ashdown", text: "\"By all means. Do come and tell me which one it was.\" She turns a page. \"You'll have read all eleven by then, of course. That's how one finds it.\"" }, AFF("ashdown", -1, "Wanted only the useful bits")] }] }] },
      { text: "Leave." }] },
    ...ENDR("ashdown", "talk_ashdown_day2", ["\"The list is on the door, Mr. Vance.\""])
  ]
});

scene("talk_ashdown_classes", {
  steps: [
    ...HEAD("ashdown", "talk_ashdown_classes", MEET.ashdown),
    { when: (s) => s.day !== 3, jump: "fri" },
    // umb_rc_notes: in der ersten Stunde (umb_rollcall) mitgeschrieben; sonst hat sie den fehlenden Bleistift bemerkt
    { when: F("umb_rc_notes"), say: "ashdown", text: "\"You took notes by hand. Do you know how rare that is now? Half the hall photographed my slides, and the other half photographed the half that photographed.\"" },
    { when: F("umb_rc_notes"), ...TELL("ashdown", "rowan_x_handwritten_notes") },
    { when: NF("umb_rc_notes"), say: "ashdown", text: "\"Half the hall photographed my slides, Mr. Vance, and the other half photographed the half that photographed. You did neither. I'd call that refreshing if you had been holding a pencil.\"" },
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
    TIPSTEP("ashdown", "c", TPL.ashdown, ["classes"]),
    ...ENDR("ashdown", "talk_ashdown_classes", ["\"Sources, Mr. Vance. And how far to trust each.\""])
  ]
});

scene("talk_ashdown_club_fair", {
  steps: [
    ...HEAD("ashdown", "talk_ashdown_club_fair", MEET.ashdown),
    { when: FAIRON, say: "ashdown", text: "\"You're missing the fair, Mr. Vance. It's round the fountain until five. Clubs are where people learn to share a room. That's harder than anything on my syllabus.\"" },
    { when: NOT(FAIRON), say: "ashdown", text: "\"Did you join anything at the fair?\"" },
    { when: NOT(FAIRON), choice: [
      { text: "\"I signed a sheet, yes.\"", when: (s) => !!(s.flags.talk_noor_circle || s.flags.talk_sunny_squad), steps: [ME("\"I signed a sheet, yes.\""),
        { say: "ashdown", text: "\"Good. Clubs are where people learn to share a room. That's harder than anything on my syllabus.\"" }] },
      { text: "\"Not yet.\"", when: (s) => !(s.flags.talk_noor_circle || s.flags.talk_sunny_squad), steps: [ME("\"Not yet.\""),
        { say: "ashdown", text: "\"Then go to one meeting and stack the chairs afterward. In my experience that's how one is recruited. By Christmas you'll be treasurer.\"" }] },
      { text: "\"I'm not really a club person.\"", steps: [ME("\"I'm not really a club person.\""),
        { say: "ashdown", text: "\"Nor am I. I have been on eleven digs with other people in the same tent.\" A dry pause. \"One learns.\"" }] }] },
    { say: "ashdown", text: "\"The outdoor club had a potsherd on its table, as a paperweight. I noticed it on my way past. It goes back to the exact place they found it, and I shall be standing next to them when it does.\"" },
    LEARN("ashdown_like_4"),
    TIPSTEP("ashdown", "c", TPL.ashdown, ["fair"]),
    ...ENDR("ashdown", "talk_ashdown_club_fair", ["\"A paperweight, Mr. Vance.\" She still hasn't got over it. \"With the potter's thumbprint on it.\""])
  ]
});

scene("talk_ashdown_week2", {
  steps: [
    ...HEAD("ashdown", "talk_ashdown_week2", MEET.ashdown),
    { when: ON(/^gate$/), jump: "gate" },
    { say: "ashdown", text: "\"My reading list has been taken off the door twice by people who meant to bring it back. I've pinned up a third. I'm an optimist about paper.\"" },
    { when: (s) => s.day >= 13, jump: "done" },
    { say: "ashdown", text: "\"On Saturday there's a field section: a walk to the old ruins field, beyond the rope bridge. Roll call at the main gate at eleven. Sign up here. Boots and water. It counts as study.\"" },
    LEARN("ashdown_x_field_section", "ashdown_1"),
    { choice: [
      { text: "\"Put me down for it.\"", when: NF("talk_ashdown_field"), steps: [
        { say: "ashdown", text: "\"Done. Boots, water, a hat. And you stay with the group, Mr. Vance. Everyone does.\"" },
        { flag: "talk_ashdown_field" }, NOTE("ashdown", "Leads an optional field section to the ruins field on Saturday, Day 13. Roll call at the main gate, 11:00.")] },
      { text: "\"Any chance we could wander off and explore on our own?\"", steps: [ME("\"Any chance we could wander off and explore on our own?\""),
        { say: "ashdown", text: "\"None.\" The briskness goes out of it entirely, which is more alarming than anything she could have added. \"Roll call at eleven, roll call at four, and everyone in between stays where I can count them.\"" },
        AFF("ashdown", -1, "Wanted to wander off at the ruins")] },
      { text: "\"I'll think about it.\"" }] },
    { jump: "done" },
    { label: "gate" },
    { text: "At the main gate Prof. Ashdown has a clipboard, a canvas satchel of trowels she clearly has no intention of letting anyone use, and a hat with a chin strap." },
    { say: "ashdown", text: "\"Roll call at eleven. Boots? Good. Water? Good. The rule today is simple: we look, we draw, we take nothing and we move nothing. And we stay on the path.\"" },
    LEARN("ashdown_like_4", "ashdown_dislike_5", "ashdown_x_field_section"),
    { label: "done" },
    ...ENDR("ashdown", "talk_ashdown_week2", ["\"Stay on the paths, Mr. Vance.\""])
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
    { say: "santangel", text: "\"At five past eight I open the season from those steps. From that moment ranked play counts: anyone within twenty places of you, in a Trial Dome or on the Terraces. Orientation follows at nine. Do not be late to either.\"" },
    { choice: [
      { text: "\"Was it adequate?\"", steps: [ME("\"Was it adequate?\""),
        { say: "santangel", text: "\"Do not ask for the word, Vance. Earn it where I can see you.\" He turns back to the board." }, LEARN("santangel_2")] },
      { text: "\"Who should I challenge first?\"", steps: [ME("\"Who should I challenge first?\""),
        { say: "santangel", text: "\"Whoever you are least sure of, within twenty places. If you win, you learn little. If you lose, you learn exactly what you need.\"" },
        { say: "santangel", text: "\"And keep a ledger. Every game, every turn, in pencil. Memory flatters. Paper does not.\"" },
        LEARN("santangel_x_ledger"),
        { choice: [
          { text: "\"I've got a pretty good memory, actually.\"", steps: [ME("\"I've got a pretty good memory, actually.\""), { say: "santangel", text: "\"Everyone does.\" He does not turn from the board. \"That is precisely the problem.\"" }, AFF("santangel", -1, "Trusted his memory over paper")] },
          { text: "\"Pencil. Every turn.\"", steps: [ME("\"Pencil. Every turn.\""), { say: "santangel", text: "\"Every turn. Especially the dull ones.\"" }] }] }] },
      { text: "\"Ms. Kirishima said something like that too.\"", when: F("met_hana"), steps: [ME("\"Ms. Kirishima said something like that too.\""),
        { say: "santangel", text: "\"Did she.\" Smoothly, and several degrees colder. \"Then you have heard it twice and understood it once. Good evening, Mr. Vance.\"" },
        LEARN("santangel_dislike_5"), AFF("santangel", -1, "Compared me to Kirishima")] },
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
    { text: "The Quad is full before breakfast is over. Prof. Santángel stands by the main steps with no notes, watching the board finish its clatter." },
    { say: "santangel", text: (s) => s.minutes < 485 ? "\"In a few minutes I shall tell a hundred and forty-four people that the ladder does not lie. It does, occasionally. It lies less than they do.\"" : "\"I have just told a hundred and forty-four people that the ladder does not lie. It does, occasionally. It lies less than they do.\"" },
    { say: "santangel", text: "\"Orientation is at nine, in the Lecture Hall. The ladder will still be here at three.\"" },
    TIPSTEP("santangel", "c", TPL.santangel, ["board", "orient"]),
    ...ENDR("santangel", "talk_santangel_day2", ["\"The ledger, Vance.\""])
  ]
});

// Ortsfassungen (99-talk-route.js): die Grundfassung oben spielt morgens vor dem Board auf dem Quad; nachmittags im Büro (Faculty Wing),
// abends auf den Duel Terraces
STORY.talkHome.santangel_day2 = ["quad"];
scene("talk_santangel_day2@faculty_wing", {
  steps: [
    ...HEAD("santangel", "talk_santangel_day2@faculty_wing", MEET.santangel),
    { text: "Prof. Santángel's office: a chessboard with no pieces, a single espresso cup, and a whiteboard on which someone has written TEMPO and then, much smaller, nothing else." },
    LEARN("santangel_like_6"),
    { when: (s) => !KNOWS(s, "santangel_x_ledger"), say: "santangel", text: "\"Tempo and Resource is Thursday. Begin a ledger today: every game, every turn, what you spent and what you got. You will hate it. Then you will be better.\"" },
    { when: (s) => KNOWS(s, "santangel_x_ledger"), say: "santangel", text: "\"Tempo and Resource is Thursday. You have begun the ledger I mentioned, I assume. Every game, every turn, what you spent and what you got. You will hate it. Then you will be better.\"" },
    { choice: [
      { text: "\"I've started it.\"", when: (s) => KNOWS(s, "santangel_x_ledger"), steps: [ME("\"I've started it.\""),
        { say: "santangel", text: "\"Then you already hate it.\" Something that is not quite approval. \"Bring it on Thursday. In pencil.\"" }, { flag: "talk_santangel_ledger" }] },
      { text: "\"Why a ledger?\"", when: (s) => !KNOWS(s, "santangel_x_ledger"), steps: [ME("\"Why a ledger?\""),
        { say: "santangel", text: "\"Because memory flatters. Paper does not.\"" },
        NOTE("santangel", "Wants every Competitive Play student to keep a ledger of every turn: 'Memory flatters. Paper does not.'"), LEARN("santangel_x_ledger"),
        { choice: [
          { text: "\"Then I'll start one today.\"", steps: [ME("\"Then I'll start one today.\""), { say: "santangel", text: "\"Good. Today is the only day ledgers are ever started.\"" }, { flag: "talk_santangel_ledger" }] },
          { text: "\"Sounds a lot like homework.\"", steps: [ME("\"Sounds a lot like homework.\""), { say: "santangel", text: "\"It is homework.\" Mildly. \"So is breathing, if one wishes to continue.\"" }, AFF("santangel", -1, "Called the ledger homework")] }] }] },
      { text: "\"I'll play it safe until I know more.\"", steps: [ME("\"I'll play it safe until I know more.\""),
        { say: "santangel", text: "\"Safe.\" He tries the word and finds it wanting. \"Caution dressed as wisdom is still caution, Mr. Vance. It merely owns a better coat.\"" },
        LEARN("santangel_dislike_2"), AFF("santangel", -1, "Dressed caution up as wisdom")] },
      { text: "Leave." }] },
    TIPSTEP("santangel", "c", TPL.santangel, ["board", "orient"]),
    ...ENDR("santangel", "talk_santangel_day2@faculty_wing", ["\"Thursday, Vance. In pencil.\""])
  ]
});
scene("talk_santangel_day2@duel_terraces", {
  steps: [
    ...HEAD("santangel", "talk_santangel_day2@duel_terraces", MEET.santangel),
    { text: "On the Duel Terraces the first ranked games of the season are being played under striped awnings. Prof. Santángel walks the steps slowly, stopping at no table for longer than a turn." },
    { say: "santangel", text: "\"Everyone challenged upward today. Admirable, and predictable. Tomorrow someone will challenge downward to protect a rank. They will be correct, and nobody will admire it.\"" },
    { choice: [
      { text: "\"Challenging downward sounds a bit cowardly, though.\"", steps: [ME("\"Challenging downward sounds a bit cowardly, though.\""), { say: "santangel", text: "\"Does it.\" He stops at the next table, not looking at you. \"Correct things often do, Vance. That is why so few people do them.\"" }, AFF("santangel", -1, "Called a correct play cowardly")] },
      { text: "Stop beside him at the next table and watch a full turn without a word.", steps: [
        { text: "You stop where he stops. A first-year at the table spends a long turn on one card and then plays a different one. Neither of you says anything until it is over." },
        { say: "santangel", text: "\"He saw it.\" Quietly. \"And then he looked away from it. You know the feeling, I think.\" He walks on. \"Good. Most people would have pointed.\"" },
        AFF("santangel", 1, "Watched a turn with me in silence")] },
      { text: "\"Would you admire it?\"", steps: [ME("\"Would you admire it?\""), { say: "santangel", text: "\"I would write it down.\" A pause. \"From me, that is admiration.\"" }] }] },
    TIPSTEP("santangel", "c", TPL.santangel, ["board", "orient"]),
    ...ENDR("santangel", "talk_santangel_day2@duel_terraces", ["\"Watch the turn, Vance. Not the player.\""])
  ]
});

scene("talk_santangel_classes", {
  steps: [
    ...HEAD("santangel", "talk_santangel_classes", MEET.santangel),
    { say: "santangel", text: (s) => s.day === 3 ? "\"Your first classes: Lore and Practicum. Ashdown will teach you where the cards came from and Delgado how to hold them. I teach what to do with them. Thursday.\"" : "\"Yesterday I asked for ledgers kept in pencil. Ink is for people who think they will not be wrong.\"" },
    // Rowans Frage auf dem Quad an Tag 2 (or_asked_santangel, 50-orientation.js)
    { when: F("or_asked_santangel"), say: "santangel", text: (s) => "\"Said, or played.\" He quotes you as if he had written it down. \"Nobody had asked me that before. It has bothered me since " + (s.day === 3 ? "yesterday" : "Tuesday") + ".\" For a moment he sounds almost young. \"Good.\"" },
    // an Tag 2 im Büro schon zugesagt (talk_santangel_ledger): er kommt selbst darauf zurück
    { when: F("talk_santangel_ledger"), say: "santangel", text: (s) => s.day === 3 ? "\"Your ledger.\" He holds out a hand, reads half a page of it standing up, and gives it back. \"It is still in pencil. Good.\"" : "\"Yours was one of the pencil ones, Vance. You had corrected turn four.\" A pause. \"That is what the pencil is for. Good.\"" },
    { when: F("talk_santangel_ledger"), ...TELL("santangel", "rowan_x_keeps_ledger") },
    { when: F("talk_santangel_ledger"), ...AFF("santangel", 1, "Started keeping a ledger") },
    { when: NF("talk_santangel_ledger"), choice: [
      { text: "\"I've started my ledger.\"", when: NF("talk_santangel_ledger"), steps: [
        { say: "santangel", text: "\"Show me in a month. If it is still being kept in a month, it will be the most valuable thing you own.\"" },
        TELL("santangel", "rowan_x_keeps_ledger"),
        AFF("santangel", 1, "Started keeping a ledger"), { flag: "talk_santangel_ledger" }] },
      { text: "\"Not yet.\"", when: NF("talk_santangel_ledger"), steps: [{ say: "santangel", text: "\"Then every game since Tuesday has been played twice for nothing. Begin tonight.\"" }] },
      { text: "Leave it there." }] },
    TIPSTEP("santangel", "c", TPL.santangel, ["classes"]),
    ...ENDR("santangel", "talk_santangel_classes", ["\"In pencil, Vance.\""])
  ]
});

scene("talk_santangel_club_fair", {
  steps: [
    ...HEAD("santangel", "talk_santangel_club_fair", MEET.santangel),
    { say: "santangel", text: (s) => s.day === 3 ? "\"The fair. Clubs are where talent goes to be comfortable. I recommend at least one. Comfort is useful in small doses, like caffeine.\"" : "\"Today you sat through your first hour of Tempo and Resource. I call on students by ladder rank, bottom up. You were first. Consider what it would take to be last.\"" },
    { when: (s) => s.day !== 3, ...LEARN("santangel_x_calls_by_rank") },
    { when: (s) => s.day === 3, choice: [
      { text: "\"Which club would you join?\"", steps: [ME("\"Which club would you join?\""), { say: "santangel", text: "\"None. I said I recommend it, Vance. I did not say I take my own advice.\"" }] },
      { text: "\"Caffeine in small doses? I'm on my fourth coffee today.\"", steps: [ME("\"Caffeine in small doses? I'm on my fourth coffee today.\""), { say: "santangel", text: "\"Four.\" He looks at the espresso cup in his hand, then at you. \"Then you are not comfortable, Vance. You are merely loud on the inside.\"" }, AFF("santangel", -1, "Bragged about four coffees")] }] },
    { when: (s) => s.day !== 3, choice: [
      { text: "\"Maybe you could call on people at random. Wouldn't that be fairer?\"", steps: [ME("\"Maybe you could call on people at random. Wouldn't that be fairer?\""), { say: "santangel", text: "\"Fairer.\" He considers the word as if it had been left on his desk without a name. \"The ladder is the fairest thing on this island, Vance. I merely read from it.\"" }, AFF("santangel", -1, "Suggested calling at random")] },
      { text: "\"A better rank, I suppose.\"", steps: [ME("\"A better rank, I suppose.\""), { say: "santangel", text: "\"A better rank. Or a better question. The second is quicker.\"" }] }] },
    { choice: [
      { text: "\"What makes a question good, in your class?\"", steps: [ME("\"What makes a question good, in your class?\""),
        { say: "santangel", text: "\"Being new.\" Something in his face wakes up, briefly. \"Bring me one, Vance, and I will forgive a great deal.\"" },
        NOTE("santangel", "Values a genuinely new question above almost anything."), LEARN("santangel_like_1"),
        { choice: [
          { text: "\"Like how many cards a deck should have?\"", steps: [ME("\"Like how many cards a deck should have?\""), { say: "santangel", text: "\"Sixty.\" Without a pause. \"That question was new before I was born, Vance.\"" }, AFF("santangel", -1, "Brought me an old question")] },
          { text: "\"I'll try to bring one.\"", steps: [ME("\"I'll try to bring one.\""), { say: "santangel", text: "\"Try. Most people bring the same question in a new hat.\"" }] }] }] },
      { text: "Leave it there." }] },
    TIPSTEP("santangel", "c", TPL.santangel, ["fair"]),
    ...ENDR("santangel", "talk_santangel_club_fair", ["\"A new question, Vance. Not a louder one.\""])
  ]
});

scene("talk_santangel_week2", {
  steps: [
    ...HEAD("santangel", "talk_santangel_week2", MEET.santangel),
    { say: "santangel", text: "\"The first printed sheet is up. Paper is slower than the board and more honest: someone has to stand in front of it and read.\"" },
    { say: "santangel", text: "\"You have played ranked for a week. Review your losses. Not the wins. The wins only tell you what you already know.\"" },
    LEARN("santangel_like_3"),
    { choice: [
      { text: "\"I always wait one more turn before I commit. It's saved me loads of games.\"", steps: [ME("\"I always wait one more turn before I commit. It's saved me loads of games.\""),
        { text: "A small pause, the kind most people would not notice." },
        { say: "santangel", text: "\"Has it.\" He walks on. Over his shoulder: \"Review the losses, Vance. Especially the ones where you waited.\"" },
        AFF("santangel", -1, "Talked about waiting a turn")] },
      { text: "\"I went through my losses last night.\"", when: NF("talk_santangel_review"), steps: [
        { say: "santangel", text: "\"Unprompted?\" A pause. \"...Adequate.\"" },
        LEARN("santangel_habit"),
        TELL("santangel", "rowan_x_replays_losses"),
        { text: "He walks on. It takes you a moment to understand that you have just been given the highest mark he has." },
        AFF("santangel", 2, "Reviewed his losses unprompted"), { flag: "talk_santangel_review" }] },
      { text: "\"I'll start tonight.\"", steps: [{ say: "santangel", text: "\"'Tonight' is the right answer, Vance. 'I'll start' is not.\"" },
        { choice: [
          { text: "\"Then I've started.\"", steps: [ME("\"Then I've started.\""), { say: "santangel", text: "\"Better.\" Almost a smile. \"Show me on Thursday.\"" }] },
          { text: "\"Do I have to review all of them? Some were just bad luck.\"", steps: [ME("\"Do I have to review all of them? Some were just bad luck.\""), { say: "santangel", text: "\"Luck.\" He lets the word sit until it looks foolish. \"Luck is what we call the turn we did not write down, Vance.\"" }, AFF("santangel", -1, "Blamed his losses on luck")] }] }] }] },
    TIPSTEP("santangel", "c", TPL.santangel, ["sheet"]),
    ...ENDR("santangel", "talk_santangel_week2", ["\"Losses, Vance. Not wins.\""])
  ]
});

// ═══════════ Dr. Blum ═══════════
scene("talk_blum_day2", {
  steps: [
    ...HEAD("blum", "talk_blum_day2", MEET.blum),
    { text: "At the end of a long table in the Mess, Dr. Blum eats soup with great concentration beside an open notebook covered in little trees of fractions." },
    { say: "blum", text: "\"Orientation! Very efficient. I lost my notes after the second slide and gave a much better talk. Where was I? Doesn't matter. Next Tuesday is mine: Probability and Game Theory.\"" },
    LEARN("blum_habit"),
    { choice: [
      { text: "\"Your glasses are on your head, Dr. Blum.\"", when: NF("talk_blum_glasses"), steps: [
        { text: "He reaches up, finds them, and looks at them with enormous affection, as if they had come home on their own." },
        { say: "blum", text: "\"So they are. Thank you. You'd be amazed how few people tell me. I think they find it charming. It is not charming. It is Tuesday.\"" },
        LEARN("blum_like_4"),
        AFF("blum", 1, "Kindly pointed out where his glasses were"), { flag: "talk_blum_glasses" },
        { choice: [
          { text: "\"It is a bit charming, though.\"", steps: [ME("\"It is a bit charming, though.\""), { say: "blum", text: "\"Is it.\"" }, { text: "He puts the glasses on, then takes them off again and looks at them as if they had let him down." }, AFF("blum", -1, "Found my forgetting charming")] },
          { text: "\"Tuesday. Noted.\"", steps: [ME("\"Tuesday. Noted.\""), { say: "blum", text: "\"Write it down. I won't.\"" }] }] }] },
      { text: "\"What will we cover first?\"", steps: [ME("\"What will we cover first?\""),
        { say: "blum", text: "\"The opening hand. Seven cards from a deck, and what you can expect to see. By hand, by table, and then by feel, which is the only one that helps at a real table.\"" },
        { choice: [
          { text: "\"By feel? I thought it was all numbers.\"", steps: [ME("\"By feel? I thought it was all numbers.\""), { say: "blum", text: "\"It is. The feel is the numbers, after enough of them.\" He beams. \"That's next Tuesday's joke. You've had it early.\"" }] },
          { text: "\"I'll probably skip the theory and just go with my gut.\"", steps: [ME("\"I'll probably skip the theory and just go with my gut.\""), { say: "blum", text: "\"Oh, wonderful, a control group! I haven't had one since spring.\" He writes your name beside one of the little trees. \"They count, you guess, and at the midterm we compare. It has never once been close.\"" }, { text: "He gives the page a small, sorry pat, and loses his place in the notebook." }, AFF("blum", -1, "Preferred his gut to my course")] }] }] },
      { text: "Leave him to it." }] },
    TIPSTEP("blum", "c", TPL.blum, ["orient"]),
    ...ENDR("blum", "talk_blum_day2", [])
  ]
});

// Ortsfassung (99-talk-route.js): die Grundfassung oben spielt mittags in der Mess; nachmittags in seiner Sprechstunde im Faculty Wing
STORY.talkHome.blum_day2 = ["cafeteria"];
scene("talk_blum_day2@faculty_wing", {
  steps: [
    ...HEAD("blum", "talk_blum_day2@faculty_wing", MEET.blum),
    { text: "Dr. Blum's office door is propped open with a backgammon board. Inside, chalk dust lies on everything like a light snow." },
    LEARN("blum_like_3"),
    { say: "blum", text: "\"Office hours! Nobody comes on the first day. I put the probability of a visitor at about one in nine, and here you are.\" He beams. \"I'll have to revise upward. I love revising upward.\"" },
    { say: "blum", text: "\"I lost my Orientation notes this morning, somewhere after the second slide. I've been looking for them ever since, in a pleasantly unsystematic way.\"" },
    { choice: [
      { text: "Help him look for the notes.", steps: [
        { text: "You try the obvious places, then the unobvious ones. The notes are in the lid of the backgammon board holding the door open, folded around the doubling cube." },
        { say: "blum", text: "\"Ah! Of course. I was keeping the cube's place.\" He unfolds them with enormous affection. \"Thank you. You have a very systematic way of being unsystematic. That's rarer than you'd think.\"" },
        AFF("blum", 2, "Found my Orientation notes"), { time: 10 }] },
      { text: "\"What's on the blackboard?\"", steps: [ME("\"What's on the blackboard?\""),
        { say: "blum", text: "\"Today's lunch queue, as a tree of fractions. I gave the soup until the second tour group.\" He squints at it. \"It lasted until the first. I'm delighted. It's such a specific way to be wrong.\"" }] },
      { text: "\"You should get a filing cabinet. Then nothing would go missing.\"", steps: [ME("\"You should get a filing cabinet. Then nothing would go missing.\""),
        { say: "blum", text: "\"I have three.\" He gestures at the corner, gently. \"Well. I had three. I'm fairly sure of the first one.\"" },
        AFF("blum", -1, "Recommended a filing cabinet")] }] },
    TIPSTEP("blum", "c", TPL.blum, ["orient"]),
    ...ENDR("blum", "talk_blum_day2@faculty_wing", ["\"Office hours, two till five. The door is always open. It's held open by a board, so it has to be.\""])
  ]
});

// Verabredung zum Backgammon (talk_blum_bg, Club Fair): einmal mittags in the Mess eingelöst, ab Tag 5
const BLUM_LUNCH = [
  { when: NOT(AND(ON(/^campus_core__7$/), F("talk_blum_bg"), NF("talk_blum_lunch"))), jump: "nolunch" },
  { text: "Dr. Blum has cleared a space between two soup bowls for the backgammon board, and it is open and waiting. He sees you, lights up, looks down at it, and dims a little." },
  { say: "blum", text: "\"You came! And I brought the board. I want that noted.\" He pats one pocket, then three more. \"I seem to have left the pieces at home. I had been so careful to remember the board.\"" },
  { flag: "talk_blum_lunch" },
  { choice: [
    { text: "Tip out the cookie tin. \"Oatmeal against ginger?\"", steps: [
      { text: "He has dice, of course; he always has dice. You play oatmeal, he plays ginger, and he explains the opening while the corners come off your back row." },
      { say: "blum", text: "\"Never leave one alone out here. Somebody will come along and —\" He looks at his hand. It is holding half of your oatmeal. \"Ah. Well. That's exactly what I mean.\"" },
      { text: "Nobody can say who won. There is one piece left on the board at the end, and you split it." },
      { say: "blum", text: "\"The best game I've had in weeks. The pieces should always be at some risk.\"" },
      LEARN("blum_like_3"), AFF("blum", 1, "Played backgammon with cookies"), { time: 25 }] },
    { text: "\"Another day, then. With pieces.\"", steps: [ME("\"Another day, then. With pieces.\""),
      { say: "blum", text: "\"With pieces! I'll write it down.\" He writes it on his cuff, very clearly, and then puts the cuff in his soup." }] }] },
  { end: true },
  { label: "nolunch" },
];
scene("talk_blum_classes", {
  steps: [
    ...BLUM_LUNCH,
    ...HEAD("blum", "talk_blum_classes", MEET.blum),
    { say: "blum", text: (s) => s.day === 3 ? "\"First classes! I always eat lunch where I can hear students complaining about them. It's the best feedback there is, and it's free.\"" : "\"Friday! The end of the first week of anything is a wonderful sample. Small, noisy, and full of people who think it's representative.\"" },
    { say: "blum", text: "\"Luck, you see, is only the part of the math you haven't met yet. Next Tuesday I'll introduce you to a little more of it.\"" },
    NOTE("blum", "Says luck is 'only the part of the math you haven't met yet'."),
    LEARN("blum_x_luck_is_math"),
    { choice: [
      { text: "\"Do you play, Dr. Blum?\"", steps: [ME("\"Do you play, Dr. Blum?\""),
        { say: "blum", text: (s) => "\"Cards? A little, badly, happily. Backgammon, a lot, well, happily. Dice are honest. They don't pretend to remember anything.\" He beams. " + (s.day === 5 ? "\"And tonight I play the odds that you'll all be at the bonfire. Very high. Very pleasing.\"" : "\"Today I play the odds that you'll all be at the bonfire on Friday. Very high. Very pleasing.\"") }, LEARN("blum_like_3")] },
      { text: "\"Luck's just luck. I'm certain of that much.\"", steps: [ME("\"Luck's just luck. I'm certain of that much.\""),
        { say: "blum", text: "\"Certain!\" He looks at you with real, gentle sorrow, as at a student who has dropped his only pencil. \"Oh, dear. Certainty is the one thing I can't help anybody with.\"" },
        LEARN("blum_dislike_3"), AFF("blum", -1, "Was certain")] },
      { text: "Leave him to it." }] },
    TIPSTEP("blum", "c", TPL.blum),
    ...ENDR("blum", "talk_blum_classes", [{ t: "\"Cookie?\" He offers a tin. It is empty. He looks into it with mild surprise.", n: true }])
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
    { choice: [
      { text: "\"Want me to stand here with you? It doubles the odds.\"", steps: [ME("\"Want me to stand here with you? It doubles the odds.\""), { say: "blum", text: "\"Doubles!\" He shifts over to make room. \"Approximately. Don't check my working.\"" }] },
      { text: "\"Honestly, I don't think anyone plays backgammon anymore.\"", steps: [ME("\"Honestly, I don't think anyone plays backgammon anymore.\""), { say: "blum", text: "\"Oh.\"" }, { text: "He looks at the board under his arm as if somebody had said something unkind to it." }, { say: "blum", text: "\"Well. Somebody must. Statistically.\"" }, AFF("blum", -1, "Said nobody plays anymore")] }] },
    { label: "ask" },
    { choice: [
      { text: "\"Teach me backgammon sometime?\"", when: NF("talk_blum_bg"), steps: [ME("\"Teach me backgammon sometime?\""),
        { say: "blum", text: "\"Sometime! My favorite time. It's when everything good happens.\" He beams. \"Find me at lunch in the Mess. I'll bring the board. I'll try to bring the board.\"" },
        AFF("blum", 1, "Asked him to teach backgammon"), { flag: "talk_blum_bg" },
        { choice: [
          { text: "\"Couldn't we play on a phone? Saves you carrying the board.\"", steps: [ME("\"Couldn't we play on a phone? Saves you carrying the board.\""), { say: "blum", text: "\"I tried that! It kept asking whether I was still there.\" He holds the board a little closer. \"And it never once rolled a piece under the radiator. You learn nothing from a thing like that.\"" }, AFF("blum", -1, "Suggested a phone instead")] },
          { text: "\"I'll bring a spare, just in case.\"", steps: [ME("\"I'll bring a spare, just in case.\""), { say: "blum", text: "\"Splendid! Redundancy. The only true safety in an uncertain world.\"" }] }] }] },
      { text: "\"I'll be running on energy drinks till the exams, probably.\"", steps: [ME("\"I'll be running on energy drinks till the exams, probably.\""),
        { say: "blum", text: "\"Oh, no, no, no.\" Genuinely distressed, and searching his pockets as if one of them might contain a sandwich. \"Those are a loan against Thursday, and Thursday always collects.\"" },
        LEARN("blum_dislike_6"), AFF("blum", -1, "Planned to live on energy drinks")] },
      { text: "Leave him to it." }] },
    TIPSTEP("blum", "c", TPL.blum, ["fair"]),
    ...ENDR("blum", "talk_blum_club_fair", ["\"Still not zero. That's the beautiful part.\""])
  ]
});

scene("talk_blum_town", {
  steps: [
    ...HEAD("blum", "talk_blum_town", MEET.blum),
    { text: "In a corner of Café Cantrip, Dr. Blum sits with a coffee, a croissant and a notebook, attending to none of the three." },
    { say: "blum", text: "\"Saturday! A croissant with an expected value of exactly one croissant. Very restful. Everything else this week had a variance.\"" },
    { say: "blum", text: "\"Are you going to the Night Market tonight? It opens at six on the old customs yard. I'm told there's a fortune-teller. I'd love to ask her about her error bars.\"" },
    ...ENDR("blum", "talk_blum_town", ["\"Still one croissant. Remarkably stable.\""])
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
        { choice: [
          { text: "\"You let me get close on purpose, didn't you?\"", steps: [ME("\"You let me get close on purpose, didn't you?\""), { say: "blum", text: "\"On purpose?\" He looks genuinely hurt on behalf of the dice. \"I never let anybody do anything. I'm far too busy losing my place.\"" }, AFF("blum", -1, "Thought I threw the game")] },
          { text: "\"Again?\"", steps: [ME("\"Again?\""), { say: "blum", text: "\"Again! The best word in probability.\"" }] }] },
        AFF("blum", 1, "Played backgammon with him on the beach"), { flag: "talk_blum_dice" }, { time: 30 }] },
      { text: "\"I'd only lose. I'm just unlucky with dice.\"", steps: [ME("\"I'd only lose. I'm just unlucky with dice.\""),
        { say: "blum", text: "\"But how many throws is that? Have you written them down?\" You haven't. A sigh, fond and tired. \"Nobody is unlucky with dice. They are only unpracticed, and in a hurry.\"" },
        { text: "He picks up the dice for the other side again and plays on alone, a little faster than before." },
        AFF("blum", -1, "Called it bad luck")] },
      { text: "\"Maybe later.\"" }] },
    ...ENDR("blum", "talk_blum_beach", ["\"Later is also a fine time. Most of probability is about later.\""])
  ]
});

scene("talk_blum_week2", {
  steps: [
    ...BLUM_LUNCH,
    ...HEAD("blum", "talk_blum_week2", MEET.blum),
    { say: "blum", text: (s) => s.day < 9 ? "\"Tomorrow, Probability! Bring a deck. Not to play: to count. We'll deal a thousand opening hands, and you'll be bored, and then suddenly you won't be.\"" : (s.day === 9 && s.minutes < 690) ? "\"Probability at eleven-thirty! Bring a deck. Not to play: to count. You'll be bored, and then suddenly you won't be.\"" : "\"You got the third problem wrong in the most interesting way. You were right about the wrong thing. That's halfway to being right about the right thing.\"" },
    { when: (s) => !(s.day < 9 || (s.day === 9 && s.minutes < 690)), ...LEARN("blum_like_1") },
    { when: F("talk_blum_glasses"), say: "blum", text: "\"And look.\" He taps the glasses on his nose. \"I found them myself this morning. On my head. Progress.\"" },
    TIPSTEP("blum", "c", TPL.blum),
    ...ENDR("blum", "talk_blum_week2", ["\"Where was I? Doesn't matter. This is better.\""])
  ]
});

// ═══════════ Prof. Helical ═══════════
scene("talk_helical_post_placement", {
  steps: [
    ...HEAD("helical", "talk_helical_post_placement", MEET.helical),
    { say: "helical", text: "\"Thirty-eight first-years, three rounds each, nineteen tables, and one emitter in this dome flickered in round two. I do apologize, if it was yours. It was not the player. It was the lens.\"" },
    { say: "helical", text: "\"What you see on that table is a magic lantern with good manners. Please don't expect more of it. I have asked, and it declined.\"" },
    LEARN("helical_2"),
    { say: "helical", text: "\"From tomorrow the Domes are open for ranked games, after the board goes up at a quarter to eight. You may book a table here, or play on the Terraces, which have no holograms and therefore no apologies. Orientation is at nine. There is a table in that hall as well. It doesn't care for crowds.\"" },
    { choice: [
      { text: "\"How does it actually work?\"", when: NF("talk_helical_how"), steps: [ME("\"How does it actually work?\""),
        { say: "helical", text: "\"Thank you, that's an excellent question. A reader under the felt knows which card is where. A core decides what it looks like. An emitter throws the light. Three parts, three ways to fail.\"" },
        { flag: "talk_helical_how" },
        NOTE("helical", "Explains a holo-table as reader, core and emitter: 'three parts, three ways to fail'."), LEARN("helical_like_1")] },
      { text: "\"Which table flickered?\"", steps: [ME("\"Which table flickered?\""),
        { say: "helical", text: "\"Table seven. The second emitter from the left has a hairline crack. It has had it for a year. I've told it I'm proud of it.\"" },
        { say: "helical", text: "\"It plays perfectly well. It only blinks when somebody leans on it. I sympathize.\"" }] },
      { text: "Leave him to the table." }] },
    ...END("talk_helical_post_placement", [{ say: "helical", text: "\"Mind the cable, please. It is older than you, and less forgiving.\"" }])
  ]
});

scene("talk_helical_day2", {
  steps: [
    ...HEAD("helical", "talk_helical_day2", MEET.helical),
    { text: "Trial Dome 2 hums. Prof. Helical sits on the witness bench beside a panel taken off the nearest holo-table, sorting small glass lenses by some quality only he can see." },
    { say: "helical", text: "\"The table in the Lecture Hall flickered this morning. Just as I was introduced as the man who keeps the lights on.\" A small, tired bow of the head. \"I went back at lunch. We have talked about timing.\"" },
    { say: "helical", text: "\"First day of ranked play: seventy games on the domes. Forgive me if I look tired. It is my usual face.\"" },
    TIPSTEP("helical", "c", TPL.helical),
    ...ENDR("helical", "talk_helical_day2", ["\"Thank you for stopping. The tables need me rather more than I need sleep.\""])
  ]
});

scene("talk_helical_classes", {
  steps: [
    ...HEAD("helical", "talk_helical_classes", MEET.helical),
    { say: "helical", text: "\"Coach Delgado's Practicum was in Dome 1 at midday. Somebody dropped a deck box on the reader. It survived. I thanked it.\"" },
    { say: "helical", text: "\"If a table ever flickers during your game, raise your hand and call a judge. Not because it's dangerous. Because it's mine, and I want to know.\"" },
    NOTE("helical", "Wants to be told whenever a table flickers: 'Because it's mine, and I want to know.'"),
    LEARN("helical_1"),
    TIPSTEP("helical", "c", TPL.helical, ["classes"]),
    ...ENDR("helical", "talk_helical_classes", [{ t: "\"If you lift a guard, do put it back. Thank you.\"", learn: LEARN("helical_like_2") }])
  ]
});

scene("talk_helical_club_fair", {
  steps: [
    ...HEAD("helical", "talk_helical_club_fair", MEET.helical),
    { say: "helical", text: "\"I walked past the fair as they were putting it up, with my toolbox in my hand, which was a mistake. Three clubs asked me to mend their lamps. One was only upside down.\"" },
    { choice: [
      { text: "\"You should have had a stall yourself. People love the tables.\"", steps: [ME("\"You should have had a stall yourself. People love the tables.\""), { say: "helical", text: "\"They love the tables when the tables work.\" A courteous little bow of the head. \"Forgive me. I've met the other kind of love.\"" }, AFF("helical", -1, "Wanted the tables on show")] },
      { text: "\"And the other two?\"", steps: [ME("\"And the other two?\""), { say: "helical", text: "\"One wanted a fuse. The third was a candle. I told them, with regret, that it was outside my field.\"" }] }] },
    { say: "helical", text: "\"The theater club asked whether I could make them a ghost for the autumn play. I said I could make a very convincing flat one. They seemed disappointed.\"" },
    { choice: [
      { text: "\"Could you? Make a real one?\"", steps: [ME("\"Could you? Make a real one?\""),
        { text: "Something passes over his face and is put away again, carefully, like a lens back in its case." },
        { say: "helical", text: "\"A flat one. Thank you. Shall we leave it there?\"" }, LEARN("helical_dislike_1"), AFF("helical", -1, "Asked me to make one real")] },
      { text: "\"What's wrong with a flat ghost?\"", steps: [ME("\"What's wrong with a flat ghost?\""),
        { say: "helical", text: "\"Nothing at all. Ghosts are mostly flat in the stories, too. Nobody minds until the lights come up.\" He turns a lens over in his fingers. \"Do you like the theater?\"" },
        { choice: [
          { text: "\"Not really. It's all a bit fake, isn't it?\"", steps: [ME("\"Not really. It's all a bit fake, isn't it?\""), { say: "helical", text: "He sets the lens down very carefully. \"Made, I'd have said. Somebody was up all night with it. But I'm biased. Forgive me.\"" }, AFF("helical", -1, "Called made things fake")] },
          { text: "\"I've hardly ever been.\"", steps: [ME("\"I've hardly ever been.\""), { say: "helical", text: "\"Go once. Sit at the side and watch the lights, not the actors. Don't tell the actors.\"" }] }] }]},
      { text: "Leave him to his lenses." }] },
    TIPSTEP("helical", "c", TPL.helical, ["fair"]),
    ...ENDR("helical", "talk_helical_club_fair", ["\"Forgive me. I'm in the middle of a calibration.\""])
  ]
});

scene("talk_helical_week2", {
  steps: [
    ...HEAD("helical", "talk_helical_week2", MEET.helical),
    { say: "helical", text: "\"Table three in Dome 2 has developed opinions about blue. Every blue card arrives a moment late. I'm told the players have started calling it 'the slow sea'.\"" },
    { say: "helical", text: "\"I shall fix it tonight. Or tomorrow. The night is longer than it looks from out there.\"" },
    { choice: [
      { text: "\"Can I hold the light for you?\"", when: NF("talk_helical_lamp"), steps: [
        { text: "He looks at you as if nobody has asked that in years. Then he hands you a flashlight and points at a seam under the table, and for twenty minutes you hold the beam very still while he works." },
        { say: "helical", text: "\"Thank you. Truly. That was the steadiest light I've had in a long time.\"" },
        AFF("helical", 1, "Held the light while he worked"), { flag: "talk_helical_lamp" }, { time: 20 },
        { choice: [
          { text: "\"Any time.\"", steps: [ME("\"Any time.\""), { say: "helical", text: "\"Careful. I'll hold you to that, and I have a great many seams.\"" }] },
          { text: "\"It was only holding a flashlight. You did all the real work.\"", steps: [ME("\"It was only holding a flashlight. You did all the real work.\""), { say: "helical", text: "He wipes his hands slowly on a rag, one finger at a time. \"People usually put it down after five minutes and say they have class. I had been going to thank you twice.\"" }, AFF("helical", -1, "Called it only a flashlight")] }] }] },
      { text: "\"Can't you just jam something in it till tomorrow?\"", steps: [ME("\"Can't you just jam something in it till tomorrow?\""),
        { say: "helical", text: "\"No.\" Courteous, and quite immovable. \"Forgive me. Shortcuts are how a table comes to have opinions about people instead of about blue. And there is a great deal of current in there.\"" },
        LEARN("helical_dislike_5"), AFF("helical", -1, "Suggested a shortcut with the table")] },
      { text: "\"'The slow sea.' That's a good name.\"", steps: [ME("\"'The slow sea.' That's a good name.\""),
        { say: "helical", text: "\"It is lovely. I'm told I ought to be offended. Do you think I ought to be?\"" },
        { choice: [
          { text: "\"No. It sounds almost like a compliment.\"", steps: [ME("\"No. It sounds almost like a compliment.\""), { say: "helical", text: "\"That's what I decided. Thank you.\"" }] },
          { text: "\"Maybe a little. They are laughing at your table.\"", steps: [ME("\"Maybe a little. They are laughing at your table.\""), { say: "helical", text: "\"At the table.\" Quietly. \"Yes. I suppose they are.\"" }, { text: "He looks toward Dome 2 for a long moment." }, AFF("helical", -1, "Agreed they were laughing at it")] }] }]},
      { text: "Leave him to it." }] },
    TIPSTEP("helical", "c", TPL.helical),
    ...ENDR("helical", "talk_helical_week2", ["\"Table three sends its regards. It is still late with the blues.\""])
  ]
});

// ═══════════ Ms. Laurent ═══════════
scene("talk_vivienne_post_placement", {
  steps: [
    ...HEAD("vivienne", "talk_vivienne_post_placement", MEET.vivienne),
    { text: "Ms. Laurent leans on a bollard at the harbor in sunglasses, watching the fishing boats come in as if they were contestants." },
    { say: "vivienne", text: (s) => "\"Placements done? " + PLACEMENT(s).rec + "? That's a story either way. Winning is a headline, losing is a comeback. The only thing that isn't a story is not turning up.\"" },
    TELL("vivienne", "rowan_x_placement_record"),
    { say: "vivienne", text: "\"Tomorrow they hang your whole year on the board at a quarter to eight, and at nine there's Orientation in the Lecture Hall. Sit on the aisle, darling. That's where the light falls.\"" },
    { choice: [
      { text: "\"Do you miss the casting booth?\"", steps: [ME("\"Do you miss the casting booth?\""),
        { text: "For half a second the bright face slips, and a drier, more tired woman looks out of it." },
        { say: "vivienne", text: "\"'She retired at the top.' That's the line. It's a good line, isn't it?\" The smile comes back on like a studio light." },
        NOTE("vivienne", "Asked whether she misses casting, she answers with her own line: 'She retired at the top.'"), LEARN("vivienne_5")] },
      { text: "\"What's The Top Deck?\"", steps: [ME("\"What's The Top Deck?\""),
        { say: "vivienne", text: "\"The campus stream, darling. Bex runs it now, Tuesdays and Fridays, from the broadcast studio. The season premiere is a week tomorrow. Half the island watches, and the other half pretends not to.\"" },
        LEARN("bex_1", "bex_x_premiere"),
        { choice: [
          { text: "\"Do people still watch whole streams? I thought it was all clips now.\"", steps: [ME("\"Do people still watch whole streams? I thought it was all clips now.\""), { say: "vivienne", text: "The smile holds, professionally. \"I once kept nine thousand people in their seats through a forty-minute judge call, darling. Try clipping that.\"" }, AFF("vivienne", -1, "Called the stream old news")] },
          { text: "\"I'll watch the premiere.\"", steps: [ME("\"I'll watch the premiere.\""), { say: "vivienne", text: "\"Everybody says that, darling. Then everybody does.\"" }] }] }] },
      { text: "\"Don't you mind selling your voice to whoever pays?\"", steps: [ME("\"Don't you mind selling your voice to whoever pays?\""),
        { say: "vivienne", text: "\"Darling.\" The bright face stays exactly where it is, which is how you know you have hit something. \"Everybody sells something. I simply sell it in better light.\"" },
        LEARN("vivienne_dislike_4"), AFF("vivienne", -1, "Moralized about my career")] },
      { text: "\"Enjoy the boats, Ms. Laurent.\"", steps: [{ say: "vivienne", text: "\"Always, darling. They have no idea anyone's watching. I find that terribly glamorous.\"" }, LEARN("vivienne_habit")] }] },
    ...END("talk_vivienne_post_placement", [{ text: "\"Darling.\" Two fingers raised from the bollard, as if to a camera." }])
  ]
});

scene("talk_vivienne_day2", {
  steps: [
    ...HEAD("vivienne", "talk_vivienne_day2", MEET.vivienne),
    { text: "The Broadcast Studio at midday: black walls, three cameras, and Ms. Laurent sitting on the casters' desk with her heels off, reading the morning's board on a monitor." },
    { say: "vivienne", text: "\"Two words at Orientation, darling, and I stood in the corridor for ten minutes beforehand, saying them to a fire extinguisher. It has to sound as if it cost nothing.\" She puts a finger to her lips. \"You never heard that.\"" },
    LEARN("vivienne_habit"),
    { say: "vivienne", text: "\"A hundred and forty-four names on that board, and the cameras will only ever learn eight. Be one of the eight. Or be the one they can't explain.\"" },
    TIPSTEP("vivienne", "c", TPL.vivienne, ["orient"]),
    ...ENDR("vivienne", "talk_vivienne_day2", ["\"Run along, Wildcard. I'm rehearsing being casual.\""])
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
        { when: NF("talk_vivienne_advice"), ...AFF("vivienne", 1, "Asked what she actually thinks") }, { flag: "talk_vivienne_advice" },
        { choice: [
          { text: "\"Look at the table. Got it.\"", steps: [ME("\"Look at the table. Got it.\""), { say: "vivienne", text: "\"Say it like that on air and you're hired, darling.\"" }] },
          { text: "\"Really? I always thought you looked straight down the lens.\"", steps: [ME("\"Really? I always thought you looked straight down the lens.\""), { say: "vivienne", text: "\"Did I.\" One eyebrow, above the sunglasses. \"Then I was doing it wrong for years, darling, and nobody had the manners to say.\"" }, AFF("vivienne", -1, "Said I looked down the lens")] }] }] },
      { text: "\"Saying nothing well?\"", steps: [ME("\"Saying nothing well?\""),
        { say: "vivienne", text: "\"Silence, darling. Count to three and let the table talk.\" She turns the full sunglasses on you. \"Go on. Say nothing for me.\"" },
        { choice: [
          { text: "Say nothing, and count to three.", steps: [{ say: "vivienne", text: "\"Three. Lovely. Most people manage one and a half.\"" }] },
          { text: "\"Sorry, I'm terrible at silences. I always end up filling them.\"", steps: [ME("\"Sorry, I'm terrible at silences. I always end up filling them.\""), { say: "vivienne", text: "\"So I hear, darling.\"" }, { text: "Briskly, she turns back to her class." }, AFF("vivienne", -1, "Filled my silence")] }] }]},
      { text: "Leave the class to it." }] },
    TIPSTEP("vivienne", "c", TPL.vivienne),
    ...ENDR("vivienne", "talk_vivienne_classes", ["\"Look at the table. Not the camera.\""])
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
    TIPSTEP("vivienne", "c", TPL.vivienne, ["fair"]),
    ...ENDR("vivienne", "talk_vivienne_club_fair", ["\"Talent. Not cables.\""])
  ]
});

scene("talk_vivienne_town", {
  steps: [
    ...HEAD("vivienne", "talk_vivienne_town", MEET.vivienne),
    { text: "On the tiled terrace of Café Cantrip, Ms. Laurent sits behind enormous sunglasses with a coffee and a pastry she is not eating." },
    { say: "vivienne", text: (s) => s.day === 6 ? "\"Town Saturday! The whole hill has come down to look at shops it can't afford. I adore it. It's like the first day of a festival, before anyone's had a bad idea.\"" : "\"Sunday morning. I always take a table where I can see the harbor. Old habit: you watch for the boat that brings the crew. And the boats never know, darling.\"" },
    { choice: [
      { text: "\"Mind if I sit?\"", when: NF("talk_vivienne_sat"), steps: [
        { say: "vivienne", text: "\"Darling, I'd be offended if you didn't. Sit where the light's good. That's your left.\"" },
        { text: "For ten minutes she tells you about a final she once cast through a power cut, with all the voices. It is very good. You notice she never once says how it ended for her. Then, briskly, which shops on Main Street are worth the window and which are worth the door." },
        AFF("vivienne", 1, "Sat with her at the café"), { flag: "talk_vivienne_sat" }, { time: 15 },
        { say: "vivienne", text: "\"And that, darling, is how you cast in the dark.\"" },
        { choice: [
          { text: "\"You should write a book about all this.\"", steps: [ME("\"You should write a book about all this.\""), { say: "vivienne", text: "She laughs, very lightly, and moves her cup out of the sun. \"Books are what people write once nobody asks them on air anymore, darling.\"" }, AFF("vivienne", -1, "Said I should write a memoir")] },
          { text: "\"Did all the voices hold up?\"", steps: [ME("\"Did all the voices hold up?\""), { say: "vivienne", text: "\"Every one. The engineer cried. Good tears, darling. Mostly.\"" }] }] }] },
      { text: "\"Seen anyone interesting together in town today?\"", steps: [ME("\"Seen anyone interesting together in town today?\""),
        { say: "vivienne", text: "\"Dozens.\" She lowers the sunglasses one inch, and raises them again. \"And not one of them will hear it from me, darling. Neither will you. That's the whole trick of being trusted.\"" },
        LEARN("vivienne_dislike_6"), AFF("vivienne", -1, "Fished for gossip")] },
      { text: "Leave her to her coffee." }] },
    TIPSTEP("vivienne", "c", TPL.vivienne, ["town", "lastcart"]),
    ...ENDR("vivienne", "talk_vivienne_town", ["\"Same table next weekend. I'm a creature of habit, and the light's good.\""])
  ]
});

scene("talk_vivienne_beach", {
  steps: [
    ...HEAD("vivienne", "talk_vivienne_beach", MEET.vivienne),
    { say: "vivienne", text: "\"Beach Day? Darling, I tan in the shade, with a coffee, a mile from the sand. Somebody has to keep the town glamorous while you're all getting sunburnt.\"" },
    { say: "vivienne", text: "\"Bring me back a story. Who fell off the rope swing? Who flirted with the lifeguard? I'll know if you've edited it.\"" },
    TIPSTEP("vivienne", "c", TPL.vivienne, ["beach"]),
    ...ENDR("vivienne", "talk_vivienne_beach", ["\"A story. Unedited.\""])
  ]
});

scene("talk_vivienne_week2", {
  steps: [
    ...HEAD("vivienne", "talk_vivienne_week2", MEET.vivienne),
    { when: (s) => s.day === 9 && s.minutes >= 1110, jump: "premiere" },
    { say: "vivienne", text: (s) => s.day < 9 ? "\"Tuesday the Top Deck has its season premiere. Studio audience welcome, doors at half past six, on air at seven. Bex may pull someone up on air for thirty seconds. Wear something.\"" : "\"My class can finally say nothing on air without panicking, darling. It's the most beautiful silence I've heard in years.\"" },
    { when: (s) => s.day < 9, ...LEARN("bex_1", "bex_x_premiere") },
    { jump: "done" },
    { label: "premiere" },
    { show: "bex" },
    { text: "The ON AIR lamp is lit and the studio is packed for the Top Deck's season premiere. Ms. Laurent stands in the dark behind camera two, mouthing every line half a second before Bex says it." },
    { say: "vivienne", text: "\"Shh. She's good, isn't she? Better than I was at her age. Don't you ever tell her I said that, darling, or I'll have to retire again.\" Her eyes don't leave the desk. \"Watch her hands, not the camera. That's where the show is.\"" },
    LEARN("vivienne_x_rates_bex", "bex_1"),
    { say: "vivienne", text: "\"She opens every show with the same line from some old cartoon. 'Present day. Present time.'\" A sigh. \"I asked her once what it meant, darling. She told me for forty minutes. I've never asked again.\"" },
    LEARN("bex_x_present_day", "bex_x_anime_refs"),
    { label: "done" },
    TIPSTEP("vivienne", "c", TPL.vivienne, ["topdeck"]),
    ...ENDR("vivienne", "talk_vivienne_week2", [{ t: "\"Darling.\" A finger to her lips, and a wink.", n: true }])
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
    { say: "silas", text: "\"Your lot's at the Lecture Hall tomorrow at nine. Orientation. I'll be at the back with the keys. From Wednesday the bell rings for first class at twenty to nine. You'll hear it.\"" },
    { choice: [
      { text: "\"What birds are those, up high?\"", when: NF("talk_silas_birds"), steps: [ME("\"What birds are those, up high?\""),
        { text: "He looks at you properly for the first time." },
        { say: "silas", text: "\"Frigatebirds. High up, the weather's settled. Low, it isn't.\" A pause. \"You look at the sky. Good. Most don't.\"" },
        LEARN("silas_like_2"),
        AFF("silas", 1, "Noticed the birds"), { flag: "talk_silas_birds" }] },
      { text: "\"Could I climb up, sometime?\"", steps: [ME("\"Could I climb up, sometime?\""),
        { say: "silas", text: "\"Not the first week.\" Not unkindly. \"Ask me again. Asking's half of it.\"" },
        LEARN("silas_like_3")] },
      { text: "\"You're the janitor, right?\"", steps: [ME("\"You're the janitor, right?\""),
        { text: "A long pause. It is not unfriendly. It is not anything else, either." },
        { say: "silas", text: "\"Groundskeeper. Janitors have a cupboard. I have the island.\"" },
        LEARN("silas_dislike_5"), AFF("silas", -1, "Called me the janitor")] },
      { text: "Nod, and leave him to it." }] },
    { text: "He goes back to watching the sky, as if you had been a small, passing cloud." },
    ...END("talk_silas_post_placement", [{ say: "silas", text: "\"Fair week.\"" }])
  ]
});

scene("talk_silas_day2", {
  steps: [
    ...HEAD("silas", "talk_silas_day2", MEET.silas),
    { text: "Mr. Grieve is cutting back a hibiscus at the edge of the Quad with shears older than most of the faculty." },
    { say: "silas", text: "\"Board was clattering at a quarter to eight. Gulls didn't care for it. Nor did I.\"" },
    { when: (s) => s.minutes < 540, say: "silas", text: "\"Lecture Hall's that way. Nine o'clock. Doors are open.\"" },
    ...ENDR("silas", "talk_silas_day2", ["\"Mm.\""])
  ]
});

// Ortsfassung (99-talk-route.js): die Grundfassung oben spielt morgens bei der Gartenarbeit auf dem Quad; nachmittags und abends am Leuchtturm
STORY.talkHome.silas_day2 = ["quad"];
scene("talk_silas_day2@lighthouse", {
  steps: [
    ...HEAD("silas", "talk_silas_day2@lighthouse", MEET.silas),
    { text: "Mr. Grieve sits on the step of the keeper's cottage, splicing a rope." },
    { say: "silas", text: "\"First day of your game, then. Hm.\" He pulls the splice tight. \"That'll hold. Don't lean on it.\"" },
    { say: "silas", text: "\"Mooring line. Old one chafed through on the rocks at the point.\" He turns the rope over in his hands. \"Rope goes where it's rubbed. So do most things.\"" },
    { choice: [
      { text: "\"I could pick you up a new rope in town. Save you the work.\"", steps: [ME("\"I could pick you up a new rope in town. Save you the work.\""),
        { say: "silas", text: "\"New rope's stiff.\" He doesn't look up. \"This one knows the knot.\"" },
        AFF("silas", -1, "Offered to buy me a new rope")] },
      { text: "\"How long does a splice like that last?\"", steps: [ME("\"How long does a splice like that last?\""),
        { say: "silas", text: "\"Longer than the rope.\" A pause. \"That's the point of a good one.\"" }] },
      { text: "Hold the standing end for him while he works.", steps: [
        { text: "He hands you the end without a word. You hold it; he works the strands in, one over, one under, and says \"Tighter\" exactly once." },
        { say: "silas", text: "\"Mm. Steady.\" A pause, not unfriendly. \"Steadier than you think you are.\"" },
        AFF("silas", 2, "Held the rope while I spliced it"), { time: 10 }] }] },
    TIPSTEP("silas", "c", TPL.silas, ["board", "orient"]),
    ...ENDR("silas", "talk_silas_day2@lighthouse", ["\"Mm. Don't lean on it.\""])
  ]
});

scene("talk_silas_classes", {
  steps: [
    ...HEAD("silas", "talk_silas_classes", MEET.silas),
    { say: "silas", text: (s) => s.day === 3 ? "\"Bell rang for your first class at twenty to nine. Half of you ran. The other half should have. I set that bell. It's two minutes fast. Always has been.\"" : "\"Bell's two minutes fast. Has been for thirty years. You'll stop hearing it by the end of term.\"" },
    { say: "silas", text: "\"Nobody's asked me to fix it. So it's not broken.\"" },
    NOTE("silas", "Sets the campus bell. Says it runs two minutes fast, and has for thirty years."),
    LEARN("silas_x_bell_fast"),
    TIPSTEP("silas", "c", TPL.silas, ["classes"]),
    ...ENDR("silas", "talk_silas_classes", ["\"Twenty to nine.\""])
  ]
});

scene("talk_silas_club_fair", {
  steps: [
    ...HEAD("silas", "talk_silas_club_fair", MEET.silas),
    { say: "silas", text: "\"Outdoor club. They'll be wanting the jungle trail.\" He looks north. \"Paint marks on the trunks every hundred paces. Tell them to count. Not my business if they don't.\"" },
    { say: "silas", text: "\"It'll be my business when I'm out there at night with a lamp, looking for them.\"" },
    LEARN("silas_habit"),
    TIPSTEP("silas", "c", TPL.silas, ["fair"]),
    ...ENDR("silas", "talk_silas_club_fair", ["\"Hundred paces. Count.\""])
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
    { say: "silas", text: "\"Carts go from the main gate on the hour today. Sign out at the lodge. I count the carts.\"" },
    { label: "done" },
    ...ENDR("silas", "talk_silas_bonfire", ["\"Unburned.\""])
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
    { say: "silas", text: "\"Your cove'll be loud this afternoon. Beach Day. Tide turns at five.\"" },
    { label: "done" },
    ...ENDR("silas", "talk_silas_town", ["\"Mm.\""])
  ]
});

scene("talk_silas_beach", {
  steps: [
    ...HEAD("silas", "talk_silas_beach", MEET.silas),
    { say: "silas", text: "\"Your cove was loud today. Good. The island likes a bit of noise on a Sunday.\" He looks at the water. \"Tide turns at five. Tell them that, before the rope swing, next time.\"" },
    TIPSTEP("silas", "c", TPL.silas, ["beach"]),
    ...ENDR("silas", "talk_silas_beach", ["\"Tide turns at five.\""])
  ]
});

const DAYLIGHT = (s) => s.minutes < 1050;
scene("talk_silas_week2", {
  steps: [
    ...HEAD("silas", "talk_silas_week2", MEET.silas),
    { when: ON(/^lighthouse$/), jump: "light" },
    { when: (s) => DOW(s) === SUN, jump: "clock" },
    { say: "silas", text: "\"Paths are wearing where you all cut across the grass. I'll put stones down. You'll step round them.\"" },
    { jump: "done" },
    { label: "clock" },
    { say: "silas", text: "\"Eight minutes a face.\" The winding key goes back on his belt with the others." },
    { say: "silas", text: "\"Clock's wound. Week's begun.\"" },
    { jump: "done" },
    { label: "light" },
    // Das Licht geht erst zur Dämmerung an (17:30, bgTime in _tail.html); der Platz gilt ab 16:00
    { when: DAYLIGHT, text: "The lens stands still and dark overhead. Mr. Grieve has a bucket and a cloth, and is wiping last night's salt off the low panes, one at a time." },
    { when: (s) => !DAYLIGHT(s), text: "The light is lit; the lens turns slowly overhead, and its beam goes out across the bay and comes back." },
    { say: "silas", text: "\"Lit every night for a hundred and six years. I've done forty of them.\" He says it the way he says the weather: evidence, not a boast." },
    LEARN("silas_x_forty_years_light"),
    { when: (s) => DAYLIGHT(s), say: "silas", text: "\"Goes on at dusk. You'll see the beam from your porch, if you look for it.\"" },
    { when: (s) => !DAYLIGHT(s) && SKYCLEAR(s), say: "silas", text: "\"Clear night. You'll see the beam from your porch, if you look for it.\"" },
    { when: (s) => !DAYLIGHT(s) && !SKYCLEAR(s), say: "silas", text: "\"You'll not see much of it from your porch tonight. It'll be on all the same.\"" },
    { choice: [
      { text: "\"Could I climb up, sometime?\"", steps: [ME("\"Could I climb up, sometime?\""),
        { when: (s) => !KNOWS(s, "silas_like_3"), say: "silas", text: "\"Sometime.\" A long pause, not unfriendly. \"Ask me again.\"" },
        { when: (s) => KNOWS(s, "silas_like_3"), say: "silas", text: "\"You asked the first week. I remember.\" A long pause, not unfriendly. \"Sometime. Keep asking.\"" },
        LEARN("silas_like_3"),
        { flag: "talk_silas_climb" }] },
      { text: "\"I'll walk up the north ridge tonight. Better view.\"", steps: [ME("\"I'll walk up the north ridge tonight. Better view.\""),
        { say: "silas", text: "\"You won't.\" He does not look round; it is said to the sky. \"Nobody's on the north ridge after dark. Porch. The beam comes to you.\"" },
        LEARN("silas_dislike_1"), AFF("silas", -1, "Talked about the north ridge at night")] },
      { text: "Watch him finish the pane, then leave.", when: DAYLIGHT },
      { text: "Watch the beam go round once, then leave.", when: (s) => !DAYLIGHT(s) }] },
    { label: "done" },
    TIPSTEP("silas", "c", TPL.silas),
    ...ENDR("silas", "talk_silas_week2", ["\"You again.\" It isn't a complaint."])
  ]
});

// ═══════════ Ms. Vasquez ═══════════
scene("talk_selene_post_placement", {
  steps: [
    ...HEAD("selene", "talk_selene_post_placement", MEET.selene),
    { text: "Ms. Vasquez is sweeping the cedar deck in front of the spa, barefoot and unhurried, the silver rings on her toes catching the late sun." },
    { say: "selene", text: "\"We open tomorrow, at two. Today the steam is resting. So am I, mostly.\"" },
    { say: "selene", text: (s) => PLACEMENT(s).wins >= 2 ? "\"You played this afternoon, and you won more than you lost. It's in your hands anyway. Winning clenches them too.\"" : "\"You played this afternoon. It's in your hands. Come tomorrow and put it down in warm water. People forget to pick it up again. That's the idea.\"" },
    { say: "selene", text: "\"Tomorrow they'll tell you everything in a lecture hall at nine. Nobody will tell you where to put it down. That's here, from two.\"" },
    { choice: [
      { text: "\"Is it that obvious?\"", steps: [ME("\"Is it that obvious?\""),
        { say: "selene", text: "\"Mm.\" She lets the broom rest. \"Your shoulders are somewhere near your ears. Breathe out. Further. There.\"" },
        LEARN("selene_habit")] },
      { text: "\"How did you know I played?\"", steps: [ME("\"How did you know I played?\""),
        { say: "selene", text: "\"Your right thumb. You've been pressing it into the corner of a deck box all afternoon. It's still white.\"" },
        { choice: [
          { text: "\"Are you some kind of detective?\"", steps: [ME("\"Are you some kind of detective?\""), { say: "selene", text: "\"No.\" Unhurried, and somehow a little cooler. \"Detectives want something. I only look.\"" }, AFF("selene", -1, "Called me a detective")] },
          { text: "\"Huh. It is, too.\"", steps: [ME("\"Huh. It is, too.\""), { say: "selene", text: "\"Mm. Tomorrow at two, the water will fix it.\"" }] }] }] },
      { text: "\"See you tomorrow, then.\"", steps: [{ say: "selene", text: "\"Maybe. 'Maybe' is a very nice word. It leaves the door open.\"" }] }] },
    { text: "She goes back to sweeping, one long, unhurried stroke at a time." },
    ...END("talk_selene_post_placement", [{ say: "selene", text: "\"Tomorrow, at two. The water will wait.\"" }])
  ]
});

scene("talk_selene_day2", {
  steps: [
    ...HEAD("selene", "talk_selene_day2", MEET.selene),
    { text: "The spa smells of cedar and something green. Steam drifts over the indoor pool; paper lamps glow along the reed mats. Ms. Vasquez is folding towels as if each one had asked her to." },
    { say: "selene", text: "\"First day open. The third-years come in to soak the board off. Your year comes next week, when the ladder has taught you where your shoulders are.\"" },
    { when: (s) => s.minutes < 1080, say: "selene", text: "\"Except that one.\" She tips her head at [[freya|the tall girl on the bench by the sauna door]], who hasn't opened her eyes. \"She arrived knowing.\"" },
    { choice: [
      { text: "\"Do you hear a lot, in here?\"", steps: [ME("\"Do you hear a lot, in here?\""),
        { say: "selene", text: "\"I don't gossip.\" A low laugh. \"I listen. People put their secrets down in warm water and forget them. I just don't pick them up.\"" },
        NOTE("selene", "Keeps the campus spa. 'I don't gossip. I listen.'"), LEARN("selene_3"),
        { choice: [
          { text: "\"That sounds restful.\"", steps: [ME("\"That sounds restful.\""), { say: "selene", text: "\"For me. Less so for the secrets.\"" }] },
          { text: "\"You'd make a good therapist, you know.\"", steps: [ME("\"You'd make a good therapist, you know.\""), { say: "selene", text: "\"Therapists take notes.\" Mild, and final. \"I fold towels.\"" }, AFF("selene", -1, "Called me a therapist")] }] }] },
      { text: "\"So who's been in today? Anyone saying anything good?\"", steps: [ME("\"So who's been in today? Anyone saying anything good?\""),
        { say: "selene", text: "\"Mm.\" She folds another towel and lets the pause do the rest. \"Steam keeps secrets, sweetheart. So do I. Ask me again and I'll start keeping yours from me.\"" },
        LEARN("selene_dislike_4"), AFF("selene", -1, "Pumped me for gossip")] },
      { text: "\"Maybe I'll come back for a soak.\"", steps: [{ say: "selene", text: "\"Mm. Come when your shoulders ask you to. They'll know before you do.\"" }, LEARN("selene_habit")] }] },
    TIPSTEP("selene", "c", TPL.selene),
    ...ENDR("selene", "talk_selene_day2", ["\"Still here? Then sit. Being still is allowed.\""])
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
        AFF("selene", 1, "Thanked her properly"), { flag: "talk_selene_thanks" },
        { choice: [
          { text: "\"Honestly, I'm fine. I don't really get stressed.\"", steps: [ME("\"Honestly, I'm fine. I don't really get stressed.\""), { say: "selene", text: "\"Mm.\"" }, { text: "She looks at your shoulders, which have crept back up toward your ears." }, { say: "selene", text: "\"Nobody does, sweetheart.\"" }, AFF("selene", -1, "Brushed off my mat")] },
          { text: "\"I will.\"", steps: [ME("\"I will.\""), { say: "selene", text: "\"Mm. Everybody says that. Some of them even mean it.\"" }] }] }] },
      { text: "\"Could you do it a bit faster? I've got class.\"", steps: [ME("\"Could you do it a bit faster? I've got class.\""),
        { text: "She says nothing. She stands there with her hands folded, quite friendly, until you have stopped looking at the door." },
        { say: "selene", text: "\"There. That was all it needed. Go to class, then. Slowly.\"" },
        LEARN("selene_dislike_5"), AFF("selene", -1, "Hurried me")] },
      { text: "Leave, shoulders back.", steps: [{ say: "selene", text: "\"Better already.\"" }] }] },
    TIPSTEP("selene", "c", TPL.selene),
    ...ENDR("selene", "talk_selene_classes", ["\"Shoulders.\""])
  ]
});

scene("talk_selene_club_fair", {
  steps: [
    ...HEAD("selene", "talk_selene_club_fair", MEET.selene),
    { say: "selene", text: (s) => FAIRON(s) ? "\"The fair's on. I can hear the whistle from here.\" She closes the window, one finger's width at a time. \"After five they'll all come in without their voices.\"" : "\"I've had three club presidents in the warm pool since the fair, and not one of them has a voice left. It's been lovely.\"" },
    { say: "selene", text: "\"And you? Did you put your name on anything?\"" },
    { choice: [
      { text: "\"The Judge Circle.\"", when: F("talk_noor_circle"), steps: [ME("\"The Judge Circle.\""),
        { say: "selene", text: "\"Mm. Judges carry it here.\" She touches the back of her own neck. \"From being right all evening with their heads bent. Look up now and then.\"" }] },
      { text: "\"The swim squad.\"", when: F("talk_sunny_squad"), steps: [ME("\"The swim squad.\""),
        { say: "selene", text: "\"Mm. Cold water at six in the morning. Your shoulders went up when you said it.\" She doesn't laugh, quite. \"Come here afterward. I'll thaw you.\"" }] },
      { text: "\"Not yet. Everybody was shouting.\"", when: AND(NF("talk_noor_circle"), NF("talk_sunny_squad")), steps: [ME("\"Not yet. Everybody was shouting.\""),
        { say: "selene", text: "\"Then you were the only one listening.\" She folds a towel and puts it on the pile. \"It'll still be there when it's quiet. Things that are for you usually are.\"" }] },
      { text: "\"What would you have signed up for?\"", steps: [ME("\"What would you have signed up for?\""),
        { text: "The pause goes on until you think she won't answer." },
        { say: "selene", text: "\"Night swimming. No president, no list. You'd just turn up, and somebody would already be in the water.\" A low laugh. \"You're the first today who asked it that way round.\"" },
        LEARN("selene_like_3", "selene_like_5")] }] },
    TIPSTEP("selene", "c", TPL.selene, ["fair"]),
    ...ENDR("selene", "talk_selene_club_fair", [{ t: (s) => FAIRON(s) ? "\"Window stays shut until five.\"" : "\"Shh. One of the presidents is asleep.\"" }])
  ]
});

scene("talk_selene_bonfire", {
  steps: [
    ...HEAD("selene", "talk_selene_bonfire", MEET.selene),
    { say: "selene", text: "\"Bonfire night, and the spa is empty. Perfect. The ones who come in tonight are the ones who don't like crowds. I like the ones who don't like crowds.\"" },
    { say: "selene", text: "\"You smell of woodsmoke already, or of wanting to go. Go. Come back after, if the night goes badly. Warm water forgives most things.\"" },
    { choice: [
      { text: "\"It's going badly already.\"", when: NF("talk_selene_feet"), steps: [ME("\"It's going badly already.\""),
        { text: "She doesn't ask. She moves a stool to the edge of the warm pool with one bare foot, and looks at your shoes until you take them off." },
        { say: "selene", text: "\"Only the feet. Ten minutes. You don't have to tell me anything.\"" },
        { text: "Ten minutes. The paper lamps hum. Somewhere around the sixth you notice that your jaw has let go, and that she had noticed it a minute before you." },
        { say: "selene", text: "\"There. Now it's only an evening. Go back to it, or don't.\"" },
        LEARN("selene_like_4"),
        AFF("selene", 1, "Sat still for ten minutes"), { flag: "talk_selene_feet" }, { time: 15 }] },
      { text: "\"It's going fine. You could come down too, you know.\"", steps: [ME("\"It's going fine. You could come down too, you know.\""),
        { say: "selene", text: "\"Mm.\" She thinks about it for longer than you expected. \"Someone should be where it's quiet. But I like that you asked.\"" }] },
      { text: "Leave, before you sit down." }] },
    ...ENDR("selene", "talk_selene_bonfire", ["\"After. If it goes badly.\""])
  ]
});

scene("talk_selene_town", {
  steps: [
    ...HEAD("selene", "talk_selene_town", MEET.selene),
    { say: "selene", text: "\"Saturday. Everyone comes back from town with sore feet from the cobbles and nowhere to put them. Then they find me.\"" },
    { say: "selene", text: "\"If you go to the Night Market and the woman in the violet hood reads for you, don't tell me what she said. Let it soak.\"" },
    LEARN("oru_1"),
    ...ENDR("selene", "talk_selene_town", ["\"Let it soak.\""])
  ]
});

// war Rowan am Beach Day selbst an der Cove? (Volleyball, Sonnencreme, Backgammon)
const ATCOVE = (s) => ["vb_played", "beach_vb_won", "beach_vb_lost", "talk_camille_sunscreen", "talk_blum_dice"].some(k => !!s.flags[k]);
scene("talk_selene_beach", {
  steps: [
    ...HEAD("selene", "talk_selene_beach", MEET.selene),
    { when: (s) => s.minutes < 1050, say: "selene", text: "\"Everyone's at the cove, so the steam is ours until they come back burnt. Then I'll have aloe, and very little sympathy.\"" },
    { when: (s) => s.minutes >= 1050, say: "selene", text: "\"They came back burnt, every one of them, walking like people made of paper. I have aloe, and very little sympathy.\"" },
    { when: NOT(ATCOVE), say: "selene", text: "\"And you're the only person on this island who isn't sunburnt.\" She lets her eyes rest on you a moment, amused. \"Mm. Restraint. I like restraint.\"" },
    { when: ATCOVE, say: "selene", text: "\"And you were down there with them.\" Her eyes rest on the back of your neck, amused. \"Turn round. Mm. You missed a stripe. The shape of a hand, exactly.\"" },
    TIPSTEP("selene", "c", TPL.selene, ["beach"]),
    ...ENDR("selene", "talk_selene_beach", ["\"The aloe is on the shelf. The sympathy is not.\""])
  ]
});

scene("talk_selene_week2", {
  steps: [
    ...HEAD("selene", "talk_selene_week2", MEET.selene),
    { say: "selene", text: "\"There's somebody from the Tower who comes at six and talks to nobody. There's somebody who soaks his hands after every ranked game and thinks I don't see.\"" },
    { say: "selene", text: (s) => ["day2", "classes", "club_fair", "bonfire", "town", "beach"].some(e => s.flags["talk_selene_" + e + "_seen"]) ? "\"And you, now and then. Don't look surprised. I notice the ones who come back.\"" : "\"You'll come too, sooner or later. Everyone's shoulders bring them here in the end.\"" },
    TIPSTEP("selene", "c", TPL.selene),
    ...ENDR("selene", "talk_selene_week2", ["\"Shoulders down. There.\""])
  ]
});

// ═══════════ Dex ═══════════
scene("talk_dex_post_placement", {
  steps: [
    ...HEAD("dex", "talk_dex_post_placement", MEET.dex),
    { text: "Outside the Sleeve & Binder, Dex is washing the shop window with a squeegee and a scowl, working around a display of single cards in little stands." },
    { say: "dex", text: "\"Shop's shut today. First day of term I give the window a wash and the kids a day to find their beds.\"" },
    { say: "dex", text: (s) => "\"Placements done, by the look of you. " + (PLACEMENT(s).wins >= 2 ? "Won more than you lost? Good. Now you'll think you need a better card. You don't.\"" : "Rough one? Good. Now you'll think you need a better card. You don't.\"") },
    { say: "dex", text: "\"Open from tomorrow: nine till eight, Fridays till half past nine, shut Mondays. Most of your lot come down on Saturdays, when the carts run from the gate. Saturday Sanctioned at two. Friday Night Draft at eight.\"" },
    { choice: [
      { text: "\"What do I actually need?\"", steps: [ME("\"What do I actually need?\""),
        { say: "dex", text: "\"Sleeves. A mat. That's it, for a week. Come in and I'll sell you the fifty-nine cards that go around the one you think you need.\"" },
        LEARN("dex_like_4"),
        { choice: [
          { text: "\"Can't I just get sleeves online? They're cheaper.\"", steps: [ME("\"Can't I just get sleeves online? They're cheaper.\""), { say: "dex", text: "\"Sure.\" He squeegees one long stripe, very straight. \"And when one splits at two on a Saturday, you can ask online for a spare.\"" }, AFF("dex", -1, "Mentioned buying online")] },
          { text: "\"Sleeves and a mat. Easy.\"", steps: [ME("\"Sleeves and a mat. Easy.\""), { say: "dex", text: "\"Easy's what everybody says before they pick a sleeve color. Takes 'em an hour.\"" }] }] }] },
      { text: "\"How much are singles?\"", steps: [ME("\"How much are singles?\""),
        { say: "dex", text: "\"More than you've got. That's what the glass is for.\" He jerks a thumb at the door. \"Bulk's at the back. A coin a card. Some very good decks came out of that box.\"" }] },
      { text: "\"Which cards'll be worth the most next year? I want to buy low.\"", steps: [ME("\"Which cards'll be worth the most next year? I want to buy low.\""),
        { say: "dex", text: "He looks at you the way he'd look at a bent corner. \"Speculating. Wrong shop, kid. I sell cards to people who play 'em.\"" },
        LEARN("dex_dislike_2"), AFF("dex", -1, "Talked like a speculator")] },
      { text: "\"I'll come by.\"", steps: [{ say: "dex", text: "\"Everybody says that. About half of 'em do. Be the half.\"" }] }] },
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
      { text: "\"What should a first-year buy first?\"", when: (s) => !s.flags.talk_dex_advice && !KNOWS(s, "dex_like_4"), steps: [ME("\"What should a first-year buy first?\""),
        { say: "dex", text: "\"Sleeves. A mat. Nothing else for a week.\" He pushes his glasses up. \"Kids come in wanting the card that wins. You asked the right question. I noticed.\"" },
        LEARN("dex_like_4"),
        AFF("dex", 1, "Asked what to buy, not what wins"), { flag: "talk_dex_advice" }] },
      { text: "\"Sleeves and a mat, you said. Which sleeves?\"", when: (s) => !s.flags.talk_dex_advice && KNOWS(s, "dex_like_4"), steps: [ME("\"Sleeves and a mat, you said. Which sleeves?\""),
        { say: "dex", text: "\"Matte. Plain. The cheap ones, until you know the deck.\" He pushes his glasses up. \"Kids come in wanting the card that wins. You came back for the boring part. I noticed.\"" },
        AFF("dex", 1, "Asked what to buy, not what wins"), { flag: "talk_dex_advice" }] },
      { text: "Browse the bulk boxes for a while.", steps: [
        { text: "Twenty minutes, two hundred cards, three you'd want and one that makes you laugh out loud. Dex doesn't look up, but he's smiling into his beard." }, { time: 20 }] },
      { text: "Flick through the bulk box fast, the way you would a stack of junk mail.", steps: [
        { text: "Something in the box goes 'tk' against your thumbnail." },
        { say: "dex", text: "\"Hey.\" Gravel, from across the shop. \"Condition's everything. Cards, people. Gently, or not at all.\"" },
        LEARN("dex_dislike_4"), AFF("dex", -1, "Bent a corner in the bulk box")] },
      { text: "Leave." }] },
    TIPSTEP("dex", "t", TPL.dex),
    ...ENDR("dex", "talk_dex_day2", ["\"Bulk's at the back, kid. Singles are behind glass for a reason.\""])
  ]
});

scene("talk_dex_classes", {
  steps: [
    ...HEAD("dex", "talk_dex_classes", MEET.dex),
    { say: "dex", text: "\"First week of classes. Means the mornings are dead and the afternoons are full of kids who just learned a word like 'tempo' and want a card for it.\"" },
    { say: "dex", text: "\"There isn't a card for tempo. There's sixty cards, and how you play 'em.\"" },
    TIPSTEP("dex", "t", TPL.dex),
    ...ENDR("dex", "talk_dex_classes", ["\"Sixty cards, kid.\""])
  ]
});

scene("talk_dex_club_fair", {
  steps: [
    ...HEAD("dex", "talk_dex_club_fair", MEET.dex),
    { say: "dex", text: "\"Club fair up the hill, I hear. Some kid came in asking if the shop wanted to sponsor his club. I asked which club. He said he hadn't decided yet.\"" },
    { say: "dex", text: "\"Friday Night Draft, eight o'clock. That's the only club I run. The fee's the packs; the prize is the packs.\"" },
    NOTE("dex", "Runs Friday Night Draft at the shop, Fridays at eight."),
    LEARN("dex_x_friday_draft"),
    TIPSTEP("dex", "t", TPL.dex, ["draft"]),
    ...ENDR("dex", "talk_dex_club_fair", ["\"Friday. Eight. Bring coins, not excuses.\""])
  ]
});

scene("talk_dex_bonfire", {
  steps: [
    ...HEAD("dex", "talk_dex_bonfire", MEET.dex),
    { when: (s) => s.day !== 5, jump: "morning" },
    { text: (s) => s.minutes < 1200 ? "Dex is shoving the back tables together for Friday Night Draft and counting booster packs into two piles, his lips moving under the beard." : "Friday Night Draft: two pods at the back tables, the crack of booster foil, and Dex walking the aisle with a coffee." },
    { say: "dex", text: (s) => (s.minutes < 1200 ? "\"Eight o'clock.\" He loses count and starts the pile again. " : "") + "\"Half the hill's at your bonfire tonight, so the draft's all townies and stubborn kids. Stubborn's good. Stubborn kids turn into regulars.\"" },
    LEARN("dex_like_1", "dex_x_friday_draft"),
    { jump: "done" },
    { label: "morning" },
    { say: "dex", text: "\"Smells like smoke in here. Every uphill kid who walks in smells like your bonfire.\" He sniffs. \"Somebody burned a deck chair.\"" },
    { say: "dex", text: "\"First town Saturday. By eleven this place is full. Saturday Sanctioned at two, eight seats.\"" },
    { label: "done" },
    ...ENDR("dex", "talk_dex_bonfire", ["\"Regulars, kid. That's the whole business.\""])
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
        { say: "dex", text: "\"Small. Honest. A win there counts on paper. Doesn't sound like much. Ask anybody who's got one.\"" },
        { choice: [
          { text: "\"Maybe I'll sign up.\"", steps: [ME("\"Maybe I'll sign up.\""), { say: "dex", text: "\"Eight seats. First come. Mika won't hold one for you, so don't ask her.\"" }] },
          { text: "\"Eight players? That's barely a tournament.\"", steps: [ME("\"Eight players? That's barely a tournament.\""), { say: "dex", text: "\"Eight's plenty.\" He squares a stack of sleeves that was already square. \"Eight honest players beats eighty tourists, kid.\"" }, AFF("dex", -1, "Called my event small")] }] }] },
      { text: "Leave him to the rush." }] },
    { jump: "done" },
    { label: "sunday" },
    { say: "dex", text: "\"Sunday morning. Quiet. Best time to look through a binder. Nobody breathing down your neck.\"" },
    { label: "done" },
    TIPSTEP("dex", "t", TPL.dex, ["sanctioned"]),
    ...ENDR("dex", "talk_dex_town", [{ t: (s) => s.day === 6 ? "\"Two o'clock. Back tables.\"" : "\"Take your time, kid. That's what Sundays are for.\"" }])
  ]
});

scene("talk_dex_beach", {
  steps: [
    ...HEAD("dex", "talk_dex_beach", MEET.dex),
    { say: "dex", text: "\"Sunday afternoon and the whole hill's at the beach. Good. Means I can finally sort the bulk.\"" },
    { say: "dex", text: "\"You're not at the beach. Huh. Either you're a collector or you're hiding.\"" },
    { choice: [
      { text: "\"Collector.\"", steps: [ME("\"Collector.\""),
        { say: "dex", text: "\"Then you'll want that box before I've been through it.\" He shoves it across the counter with one elbow. \"Ten minutes. After that it's sorted, and then it's just a box.\"" },
        { text: "Ten minutes. Nothing worth a coin, and two cards you'd forgotten existed. Dex names the year of each one without looking up." }, { time: 10 }] },
      { text: "\"Hiding.\"", steps: [ME("\"Hiding.\""),
        { say: "dex", text: "\"Good place for it.\" He slides an empty tray your way and asks nothing at all. \"Blues in there. Nobody's ever been found behind the blues.\"" }] },
      { text: "\"I thought you didn't ask which.\"", steps: [ME("\"I thought you didn't ask which.\""),
        { say: "dex", text: "\"I didn't.\" He goes on sorting. \"I named two prices and shut up. That's trade, kid.\"" }] }] },
    ...ENDR("dex", "talk_dex_beach", ["\"Sort the commons by color, if you're staying. Kidding. Mostly.\""])
  ]
});

scene("talk_dex_week2", {
  steps: [
    ...HEAD("dex", "talk_dex_week2", MEET.dex),
    { say: "dex", text: "\"The kids who came in asking for 'the best card' are back, asking for sleeves for a deck that works. That's the week I like.\"" },
    { say: "dex", text: (s) => s.flags.talk_dex_advice ? "\"You. Sleeves, a mat, and you waited. I noticed. That gets you the truth from me, even when you don't want it.\"" : "\"Need anything? I name a price once. That's not rudeness. It saves us both a conversation.\"" },
    { when: (s) => !s.flags.talk_dex_advice, ...LEARN("dex_1") },
    TIPSTEP("dex", "t", TPL.dex),
    ...ENDR("dex", "talk_dex_week2", [{ t: "\"Kid.\" Dex nods at you over his glasses.", n: true }])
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
    TIPSTEP("mika", "t", TPL.mika),
    ...ENDR("mika", "talk_mika_day2", ["\"Mm. Still morning.\""])
  ]
});

scene("talk_mika_classes", {
  steps: [
    ...HEAD("mika", "talk_mika_classes", MEET.mika),
    { say: "mika", text: "\"Classes started up the hill. You can tell. Kids come in at lunch and ask for cards by what they do, not what they're called. Like somebody just told them it's all a resource.\"" },
    { say: "mika", text: "\"You hold your deck box like there's a Hero in it you're worried about. Don't worry. I won't ask which.\"" },
    { choice: [
      { text: "\"Is it that obvious?\"", steps: [ME("\"Is it that obvious?\""),
        { say: "mika", text: "\"Only from the stool.\" A slow, sleepy smile. \"The stool's the best seat in town.\"" },
        { choice: [
          { text: "\"Don't you get bored, just sitting there all day?\"", steps: [ME("\"Don't you get bored, just sitting there all day?\""), { say: "mika", text: "\"You've looked at the purple sleeves four times and the price once.\" She blinks, very slowly. \"It only looks like sitting from your side.\"" }, AFF("mika", -1, "Thought I was just sitting")] },
          { text: "\"Can I borrow the stool sometime?\"", steps: [ME("\"Can I borrow the stool sometime?\""), { say: "mika", text: "\"No.\" Sleepy, and delighted. \"Get your own stool. Get your own town.\"" }] }] }] },
      { text: "\"You're good at this. Bit wasted behind a counter, though.\"", steps: [ME("\"You're good at this. Bit wasted behind a counter, though.\""),
        { say: "mika", text: "\"Mm.\" A slow yawn that is not, in fact, a yawn. \"People say that like the counter can't hear them.\"" },
        LEARN("mika_dislike_6"), AFF("mika", -1, "Said I'm wasting my talent")] },
      { text: "Bring her a pastry from the café up the street.", when: NF("talk_mika_snack"), steps: [
        { text: "You come back with a pastry in a paper bag. She looks at it, then at you, then sets it carefully beside the till like a trophy." },
        { say: "mika", text: "\"Okay. You're a regular now. That's how it works. I don't make the rules. I just judge them.\"" },
        LEARN("mika_like_3"),
        AFF("mika", 1, "Brought her a snack on a long shift"), { flag: "talk_mika_snack" }, { time: 10 }] }] },
    TIPSTEP("mika", "t", TPL.mika),
    ...ENDR("mika", "talk_mika_classes", [{ t: "\"Hm? Oh. You.\" She sounds pleased about it.", n: true }])
  ]
});

scene("talk_mika_club_fair", {
  steps: [
    ...HEAD("mika", "talk_mika_club_fair", MEET.mika),
    { say: "mika", text: "\"Club fair. The Judge Circle's table had two disputes about its own sign-up sheet. I heard. I hear everything.\"" },
    { say: "mika", text: "\"You should come to the Circle. Mondays at seven, Seminar Room 2B. You'd be good at it; you ask why before you ask what.\"" },
    LEARN("mika_x_judge_circle"),
    TIPSTEP("mika", "t", TPL.mika),
    ...ENDR("mika", "talk_mika_club_fair", ["\"Mondays. Seven.\""])
  ]
});

scene("talk_mika_bonfire", {
  steps: [
    ...HEAD("mika", "talk_mika_bonfire", MEET.mika),
    { text: (s) => s.minutes < 1200 ? "Mika is setting out chairs for Friday Night Draft, one at a time, and trying each of them for a while before she fetches the next." : "At the back tables Mika judges Friday Night Draft from a stool, a whistle on a cord around her neck and her eyes half closed." },
    { say: "mika", text: (s) => "\"Bonfire night up the hill, and " + (s.minutes < 1200 ? "at eight I'm" : "here I am") + " judging eleven people and a dog. The dog's not playing. He's moral support.\"" },
    { say: "mika", text: "\"Dogs don't care if you win. That's the whole reason.\"" },
    LEARN("mika_like_2", "mika_4"),
    { when: (s) => s.day === 5, say: "mika", text: "\"Tomorrow's the big one, though. First town Saturday. Sanctioned at two, and I've got the whistle.\"" },
    ...ENDR("mika", "talk_mika_bonfire", [{ t: (s) => s.minutes < 1200 ? "\"Eight o'clock. If I'm asleep, blow the whistle. Gently.\"" : "\"Shh. Somebody's about to miss a trigger. I can feel it.\"" }])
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
    ...ENDR("mika", "talk_mika_town", ["\"Mm. The good skewers are by the fountain.\""])
  ]
});

// Volleyball am Beach Day (93-talk-g1.js): noch offen, solange es nicht gespielt ist; Mikas Gegenwert für das Ergebnis
const VBOPEN = (s) => s.minutes < 900 && !s.flags.beach_vb_won && !s.flags.beach_vb_lost;
const MIKA_CHANGE = [
  { say: "mika", text: "\"Fair change.\" She leans over the counter until the pins clink. \"There's one card back here with no price on it. People ask Dex what it'd cost. Then they're out on the sidewalk, and they still don't know.\"" },
  { say: "mika", text: "\"So don't ask. That's worth more than a volleyball score. Keep the difference.\"" },
  LEARN("dex_dislike_6"),
];
scene("talk_mika_beach", {
  steps: [
    ...HEAD("mika", "talk_mika_beach", MEET.mika),
    { say: "mika", text: "\"Beach Day? I'm on shift. Also I burn in eleven minutes. I've timed it.\"" },
    { say: "mika", text: (s) => (VBOPEN(s) ? "\"If you go down there, find out who wins the volleyball." : "\"If you went, tell me who won the volleyball.") + " Gossip's currency. I give fair change.\"" },
    LEARN("mika_like_4"),
    { choice: [
      { text: "\"The Commons. Fifteen to eleven.\"", when: F("beach_vb_won"), steps: [ME("\"The Commons. Fifteen to eleven.\""),
        { say: "mika", text: "\"Huh.\" Both eyes open. \"That's a good one. Nobody's had that since I've been on this stool.\"" }, ...MIKA_CHANGE] },
      { text: "\"Not the Commons.\"", when: AND(F("beach_vb_lost"), NF("beach_vb_won")), steps: [ME("\"Not the Commons.\""),
        { say: "mika", text: "\"Mm. You told that to the floor.\" A slow blink. \"Still counts. Bad news is full price.\"" }, ...MIKA_CHANGE] },
      { text: "\"I'll bring you the score.\"", when: VBOPEN, steps: [ME("\"I'll bring you the score.\""),
        { say: "mika", text: "\"And who cried. The score's only half of it.\"" }] },
      { text: "\"I wasn't there for it.\"", when: AND(NOT(VBOPEN), NF("beach_vb_won"), NF("beach_vb_lost")), steps: [ME("\"I wasn't there for it.\""),
        { say: "mika", text: "\"Then you've got nothing, and I've got a good one, and that's sad for you.\" She pats the counter. \"Come back with something. I'm open till eight.\"" }] },
      { text: "\"I don't trade in gossip.\"", steps: [ME("\"I don't trade in gossip.\""),
        { say: "mika", text: "\"No?\" She yawns. \"Everybody says that with their ears out.\"" }] }] },
    ...ENDR("mika", "talk_mika_beach", ["\"Fair change. Remember.\""])
  ]
});

scene("talk_mika_week2", {
  steps: [
    ...HEAD("mika", "talk_mika_week2", MEET.mika),
    { when: ON(/^campus_core__2$/), jump: "circle" },
    { when: ON(/^harbour$/), jump: "market" },
    { say: "mika", text: "\"The regulars are forming. You can always tell a regular: they say hello before they ask a price.\"" },
    LEARN("mika_like_1"),
    { say: "mika", text: (s) => s.flags.talk_mika_snack ? "\"You're one. You said hello. Twice, actually. I counted.\"" : "\"You could be one. Say hello first. That's the whole secret.\"" },
    TIPSTEP("mika", "t", TPL.mika),
    { jump: "done" },
    { label: "market" },
    { say: "mika", text: "\"Market night again. Same lanterns, same skewers, somebody new at the end of the yard pretending they're not scared of the violet hood.\"" },
    { jump: "done" },
    { label: "circle" },
    { text: "Mika sits on the windowsill at the back of Seminar Room 2B, a whistle around her neck, half asleep, until somebody cites a rule wrong and her eyes snap open." },
    { say: "mika", text: "\"I came up the hill for this. Don't make me regret it. Give me a ruling you got wrong, and I'll give you one I got wrong. Fair trade.\"" },
    LEARN("mika_x_judge_circle"),
    { label: "done" },
    ...ENDR("mika", "talk_mika_week2", ["\"Mm. Fair trade.\""])
  ]
});

// ═══════════ Josie ═══════════
scene("talk_josie_post_placement", {
  steps: [
    ...HEAD("josie", "talk_josie_post_placement", MEET.josie),
    { text: "Outside the Mulligan, Josie rolls an empty barrel toward the side door with her boot, a bar pencil stuck through the twist of her hair." },
    { say: "josie", text: "\"We're shut. First day of your term I don't open. Too many kids crying into ginger beer about their placements.\"" },
    { say: "josie", text: (s) => PLACEMENT(s).wins >= 2 ? "\"You're not crying, though. Won a few, did you? Don't come and celebrate here tonight. Come and celebrate on Saturday, when the carts run.\"" : "\"You look like you've had the afternoon I'm talking about. Go up the hill and eat. Come down on a Saturday, when the carts run.\"" },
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
      { text: "\"What's the Mulligan like, when it's open?\"", steps: [ME("\"What's the Mulligan like, when it's open?\""),
        { say: "josie", text: "\"Dark wood, rope, brass, a dartboard nobody hits. A corner table if you want a game.\" A level look. \"Ginger beer. You've heard the terms.\"" },
        { choice: [
          { text: "\"A mule. Sounds good.\"", steps: [ME("\"A mule. Sounds good.\""), { say: "josie", text: "\"It's ginger beer, kid. But I'll say it with a straight face.\"" }] },
          { text: "\"Rope and brass? Sounds a bit old-fashioned.\"", steps: [ME("\"Rope and brass? Sounds a bit old-fashioned.\""), { say: "josie", text: "\"What's your favorite new place, then?\" The barrel stops rolling. \"And is it still open?\"" }, AFF("josie", -1, "Called my bar old-fashioned")] }] }] },
      { text: "\"You should come up to campus sometime. Watch a game.\"", steps: [ME("\"You should come up to campus sometime. Watch a game.\""),
        { say: "josie", text: "\"I've seen the campus.\" Wry, with the rasp in it. \"Campus can come down the hill, kid. It knows where the bar is.\"" },
        LEARN("josie_dislike_5"), AFF("josie", -1, "Asked me up to campus")] },
      { text: "Leave her to it." }] },
    ...END("talk_josie_post_placement", [{ say: "josie", text: "\"Shut, kid. And not Tuesday.\"" }])
  ]
});

scene("talk_josie_classes", {
  steps: [
    ...HEAD("josie", "talk_josie_classes", MEET.josie),
    { text: "The Mulligan, early on a Friday: dark wood, rope and brass, candle stubs in bottles, a dartboard nobody is using yet. Josie is cutting limes behind the bar." },
    { say: "josie", text: "\"First week of classes up there, and you came down here on a Friday evening? Either you're smart or you're lost. Sit. Ginger beer.\"" },
    TIPSTEP("josie", "t", TPL.josie),
    ...ENDR("josie", "talk_josie_classes", ["\"Ginger beer's still ginger beer.\""])
  ]
});

scene("talk_josie_club_fair", {
  steps: [
    ...HEAD("josie", "talk_josie_club_fair", MEET.josie),
    { say: "josie", text: "\"Club fair up the hill. I remember those.\" She polishes a glass that doesn't need it. \"I did three years up there. Left before they could hand me a piece of paper saying I'd been.\"" },
    { say: "josie", text: "\"Don't ask which club I joined. You get one question about the hill, and you just used it deciding whether to ask.\"" },
    NOTE("josie", "Did three years at the Academy and left without a diploma. Doesn't like questions about it."),
    LEARN("josie_2", "josie_dislike_1"),
    { say: "josie", text: "\"And every year somebody wants to start a club that meets in here. Every year I say no. Second ginger beer?\"" },
    TIPSTEP("josie", "t", TPL.josie),
    ...ENDR("josie", "talk_josie_club_fair", ["\"What'll it be? Ginger beer, ginger beer, or a mule that's ginger beer.\""])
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
        AFF("josie", 1, "Sat at the bar without needing to be entertained"), { flag: "talk_josie_silence" }, { time: 15 },
        { choice: [
          { text: "\"Easy. I was just a bit bored.\"", steps: [ME("\"Easy. I was just a bit bored.\""), { text: "She takes the peanuts back." }, { say: "josie", text: "\"So what'd you stay for, kid?\" She doesn't wait for an answer. \"You didn't pass. You just didn't fail yet.\"" }, AFF("josie", -1, "Said he was only bored")] },
          { text: "\"What did I pass?\"", steps: [ME("\"What did I pass?\""), { say: "josie", text: "\"The quiet. Most uphill kids talk to fill it. You let it be.\"" }] }] }] },
      { text: "\"Lemonade, please, bar lady.\"", steps: [ME("\"Lemonade, please, bar lady.\""),
        { say: "josie", text: "\"Josie.\" She pours it anyway, exactly to the line. \"'Bar lady' is what you call me when you'd like me to forget your face.\"" },
        LEARN("josie_dislike_3"), AFF("josie", -1, "Called me the bar lady")] },
      { text: "Leave her to the half-empty bar." }] },
    TIPSTEP("josie", "t", TPL.josie),
    ...ENDR("josie", "talk_josie_bonfire", ["\"Still half empty. Still my favorite.\""])
  ]
});

scene("talk_josie_town", {
  steps: [
    ...HEAD("josie", "talk_josie_town", MEET.josie),
    { say: "josie", text: (s) => MKT(s) ? "\"Night Market's across the yard, so I get the overflow: sailors, townies, and kids from the hill with skewer grease on their decks.\"" : "\"Saturday night. Everyone from the hill thinks they invented coming down to the harbor on a Saturday.\"" },
    { say: "josie", text: "\"The corner table's open if you want a game. Fair warning: nobody's beaten me at it this year.\"" },
    NOTE("josie", "Has a corner table at the Mulligan with a felt top worn through to the wood. Nobody has beaten her at it this year."),
    LEARN("josie_3"),
    { when: (s) => DOW(s) === SAT && s.minutes < 1290, say: "josie", text: "\"And the last cart up the hill goes at half past nine. I'm not your mother. I'm just telling you.\"" },
    ...ENDR("josie", "talk_josie_town", ["\"Corner table's still open.\""])
  ]
});

scene("talk_josie_beach", {
  steps: [
    ...HEAD("josie", "talk_josie_beach", MEET.josie),
    { say: "josie", text: "\"Sunday night. It smells like sunscreen in here. Every kid from the hill who comes in is pink and happy and too tired to cause trouble. Best night of the week.\"" },
    { choice: [
      { text: "\"You didn't go down there yourself?\"", steps: [ME("\"You didn't go down there yourself?\""),
        { say: "josie", text: "\"Do I look like I own a towel?\"" }] },
      { text: "\"One ginger beer, and then bed.\"", steps: [ME("\"One ginger beer, and then bed.\""),
        { say: "josie", text: "\"Who taught you to order like that?\" She has already opened it. \"Somebody should bottle it.\"" }] }] },
    ...ENDR("josie", "talk_josie_beach", ["\"Go to bed, kid. The hill's a long walk.\""])
  ]
});

scene("talk_josie_week2", {
  steps: [
    ...HEAD("josie", "talk_josie_week2", MEET.josie),
    { say: "josie", text: "\"I know half the hill's orders by now, and what they're not telling each other. That's dangerous for all of us.\"" },
    { say: "josie", text: (s) => (s.flags.talk_josie_barrel || s.flags.talk_josie_silence) ? "\"Ginger beer, no ice, and you'll sit there without needing me to be funny. I like that order.\"" : "\"What'll it be, uphill kid?\"" },
    TIPSTEP("josie", "t", TPL.josie),
    ...ENDR("josie", "talk_josie_week2", ["\"Same again?\""])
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
    { text: "\"Skip the reading. Just tell me what to play.\"", steps: [ME("\"Skip the reading. Just tell me what to play.\""),
      { say: "oru", text: "\"No.\" Dry, and in no hurry at all. \"The move is yours. I only read where it has been. Come back when you want the second thing.\"" },
      LEARN("oru_dislike_1"), AFF("oru", -1, "Asked me to just tell him the move")] },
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
    ...ROT("oru", CHAT.oru),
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
    { say: "oru", text: "\"You came back.\" She does not sound surprised. \"People do. The lanterns look the same.\"" },
    { choice: [
      { text: "\"Do they? I thought one of them was new.\"", steps: [ME("\"Do they? I thought one of them was new.\""), { say: "oru", text: "\"Mm.\" Something like approval. \"You look at lanterns. Most people look at me.\"" }] },
      { text: "\"Is it all a trick, though? Cold reading, or something?\"", steps: [ME("\"Is it all a trick, though? Cold reading, or something?\""), { say: "oru", text: "\"Everything is a trick to the people who need it to be.\" She does not look up. \"Five coins does not buy you my opinion of you.\"" }, AFF("oru", -1, "Called the reading a trick")] }] },
    ...ROT("oru", CHAT.oru),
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
</script>
