// Pixel Academy — Kampagne, Tag 1 (Überfahrt und Ankunft auf Caldera Key).
// Stand aus dem Artefakt „Academy Playtest“. Dieser Unterordner wird vom Story-Modus (app-campaign.jsx) NICHT geladen; spielbar ist die Academy als eigener Modus unter public/academy/ (Quelle: academy/, Einstieg app-academy.jsx).
// Beim Übertragen: helpers.story (= { world, scenes }) und helpers.data (Personen, Bezeichnungen; siehe data.json) muss der Lader bereitstellen;
// io.popup({ type: 'aff' | 'met' | 'deck', … }) ist optional (ohne es entfallen nur die Einblendungen).
// Der Runner muss Texte als Funktion erlauben (text: (s) => …, ausgewertet mit dem Spielstand) und beim card-Schritt die Seltenheit (rarity) beachten; s.deck = Rowans aktuelles Deck, s.owned = Sammlung je Seltenheit.
const STORY = helpers.story, DATA = helpers.data;
const { AFF, MET, DECK, NOTE, REL, PHOTO, DECKCOUNT, WORDS, ALPHA, CHAL, CHALLENGE, CHAL_ASK, CHAL_PORCH, CHAL_OPEN, LEARN, TELL, WITNESS, FEEL, KNOWS, HEARD, OPINION, BOND, BONDV, ROWAN_BED, ROWAN_BED_SPOT } = helpers;
// SEAVIEW ROOMS AUF DEN TERRACES (Runde 7, Spielgestalter 6.12.2026; PLAN.md Punkt 16):
//   Figur: Elowen Trask (elowen; Wirtin der Seaview Rooms, terraces__30; spielt nicht, Bibel „nodeck“). László wohnt im Hinterzimmer
//   (95-homes.js) und ist mit der Miete im Rückstand. Elowen steht 05:00–22:30 am Tresen (terraces__30, 10/11).
//   1. ÜBERNACHTEN: Thema „A room for tonight?“ ab 12 Uhr, 10 Smug Coins (keine Ausgangssperre; Gastgewerbe, darum auch vor
//      town_shops_open). Gebucht: vars.sv_night = Tag der Nacht. Dann gilt:
//      · Stelle „Go to bed“ oben im Zimmer (14/5) ab 21:00 bzw. nach Mitternacht → Szene sv_bed → seaview_sleep.
//      · Um 23:30 (W.dayEnd) schläft Rowan in der Stadt hier statt in Bungalow 7: W.dayEnd.scene/location sind Getter
//        (seaview_sleep / w_terrace_view), solange gebucht ist und Rowan auf einem Ort der Stadt steht (TOWN).
//      · Nach Mitternacht noch wach: Ereignis sv_late_sleep (vor pp_late_sleep, gleiche Länger-wach-Regel wie _tail.html).
//      seaview_sleep: vor Mitternacht eingeschlafen → nächster Tag; Aufwachen um 05:00 (nach 01:00 eingeschlafen: 06:30), oben im
//      Zimmer (mapTo terraces__30 14/5). vars.sv_woke = Tag. pp_late_sleep (45-days.js) greift an diesem Morgen nicht (sonst würde
//      Rowan um 05:00 gleich wieder ins Bett geschickt).
//   2. FRÜH IN DER STADT: De Wit's Bakery öffnet um fünf (Brezel für den Ersten, 96-food.js fd_pretzel), Stelle „Watch the boats go
//      out“ am Hafen 05:00–06:30 (Szene sv_dawn; einmal je Morgen; beim ersten Mal eine Karte, JOB).
//   3. FRÜHSTÜCK 07–09 am Tisch (4/12) am Morgen nach der Nacht: Szene sv_breakfast → trav_breakfast (96-travelers.js: der erste
//      Reisende des Tages, Gepäck-Vorstellung, Geschichte, Duell um eine Karte, Gästebuch-Karte für Rowan).
//   4. DAS GÄSTEBUCH: Stelle am Tresen (13/12), listet die Frühstücksgäste (vars.sv_book). Bei 8 Gästen: Thema „The last page“
//      (Elowens Wunsch und Angst; Karte BIG). Geheimnis (Zuneigung 4): Stelle „Go to bed“ → „You can't sleep“ → Elowen spielt nach
//      Mitternacht das Gästebuch gegen sich selbst (Karte QUEST), dann schlafen.
//   Romanze: keine (Elowen 61, romance false). Zustand: vars.sv_night, sv_woke, sv_n, sv_bf_day, sv_dawn_d, sv_book.
//   Flags: sv_bed_made, sv_dawn_seen, t8_elowen_* (Themen), t8_elowen_secret, t8_elowen_lastpage.
// Gegenstände: keine.
(function (world, scene) {
const W = STORY.world, L = W.locations, EPO = STORY.epoch;
const T = STORY.town8;
const { F, NF, ME, O, UP, DOWN, TOPIC, TALK, GIFT, SMALL, BUY, AFFD, DOW, SUN, H, PUT, HM, OUTSIDE } = T;
const say = (id) => (text, o) => Object.assign({ say: id, text }, o || {});
const N = (text, o) => Object.assign({ text }, o || {});
const E = say("elowen");
const V = (s, k) => (s.vars || {})[k] || 0;
const R = STORY.reward;

// ── Registrierung ──
if (!W.cast.elowen) W.cast.elowen = { name: "Mrs. Trask", portrait: "elowen", sprite: "elowen", color: "#b38ed7" };
if (typeof DATA !== "undefined") {
  DATA.px = DATA.px || []; if (DATA.px.indexOf("elowen") < 0) DATA.px.push("elowen");
  DATA.people = DATA.people || {};
  if (!DATA.people.elowen) DATA.people.elowen = { name: "Elowen Trask", first: "Mrs. Trask", romance: false, bonds: [] };
  DATA.alias = DATA.alias || {};
  if (!DATA.alias.elowen) DATA.alias.elowen = "Landlady with pencils in her hair";
}
if (STORY.homes) STORY.homes.add("elowen", "terraces__30", "Seaview Rooms", { nohome: true, open: true });
PUT("elowen", "w_terrace_view", ["terraces__30", 10, 11], H("05:00", "22:30"));

// ── Buchung und Nacht ──
const PRICE = 10;
// Orte der Stadt (wie STAMPS.town in 96-travel.js): nur von hier aus geht Rowan um 23:30 in die Seaview Rooms
const TOWN = new Set("cafe boutique card_shop pawn_shop main_street fish_market bar arcade inn harbor night_market w_toll_bridge w_well_court w_graveyard w_church w_terrace_view w_market w_townhall w_slip w_customs w_net_green w_smokehouse".split(" "));
const BOOKED = (s) => { const n = (s.vars || {}).sv_night; return n != null && (n === s.day ? s.minutes >= 720 : (n === s.day - 1 && s.minutes < 330)); };
const WOKE = (s) => V(s, "sv_woke") === s.day && s.minutes < 720;
const OPEN = (s) => s.day >= 2 && EPO(s) !== "arrival";
// Länger wach (Kaffee usw.): wie die Regel für pp_late_sleep in _tail.html
const lateOk = (s) => { try { return typeof cmpTime === "function" && typeof lateMinutes === "function" && s.minutes < cmpTime(W.dayEnd.at, 1439) + lateMinutes(s) - 1440; } catch (e) { return false; } };
{ const de = W.dayEnd || (W.dayEnd = { at: "23:30", wake: "07:00", scene: "sleep", location: "commons_room" });
  const base = { scene: de.scene, location: de.location };
  const here = () => { try { return typeof S !== "undefined" && !!S && BOOKED(S) && TOWN.has(S.location); } catch (e) { return false; } };
  const woke = () => { try { return typeof S !== "undefined" && !!S && V(S, "sv_woke") === S.day && S.minutes <= 400 && !(S.vars || {}).sv_night; } catch (e) { return false; } };
  Object.defineProperty(de, "scene", { enumerable: true, configurable: true, get: () => here() ? "seaview_sleep" : base.scene, set: (v) => { base.scene = v; } });
  Object.defineProperty(de, "location", { enumerable: true, configurable: true, get: () => (here() || woke()) ? "w_terrace_view" : base.location, set: (v) => { base.location = v; } });
}
W.events = W.events || [];
W.events.unshift({ id: "sv_late_sleep", scene: "seaview_sleep", once: false,
  when: (s) => s.day >= 2 && s.minutes < 330 && BOOKED(s) && TOWN.has(s.location) && !lateOk(s) });
// Der Morgen nach den Seaview Rooms beginnt um 05:00: pp_late_sleep (45-days.js) darf Rowan dann nicht wieder ins Bett schicken
{ const late = W.events.find(e => e && e.id === "pp_late_sleep");
  if (late && typeof late.when === "function" && !late.__sv) { const w0 = late.when; late.when = (s) => w0(s) && V(s, "sv_woke") !== s.day && !(BOOKED(s) && TOWN.has(s.location)); late.__sv = true; } }

// ── Stellen: Bett, Frühstück, Gästebuch (terraces__30), Morgen am Hafen ──
if (typeof window !== "undefined") {
  window.ppSpotProviders = window.ppSpotProviders || [];
  window.ppSpotProviders.push(() => {
    const s = (typeof S !== "undefined") ? S : null; if (!s || !OPEN(s)) return [];
    const out = [];
    if (BOOKED(s) && (s.minutes >= HM("21:00") || s.minutes < 300))
      out.push({ id: "w_terrace_view:sv_bed", label: "Go to bed", map: "terraces__30", tx: 14, ty: 5, lid: "w_terrace_view", action: { id: "sv_bed", scene: "sv_bed" } });
    if (V(s, "sv_woke") === s.day && s.minutes >= HM("07:00") && s.minutes < HM("09:00") && V(s, "sv_bf_day") !== s.day)
      out.push({ id: "w_terrace_view:sv_breakfast", label: "Breakfast", map: "terraces__30", tx: 4, ty: 12, lid: "w_terrace_view", action: { id: "sv_breakfast", scene: "sv_breakfast" } });
    if (s.flags.met_elowen && s.minutes >= HM("05:00") && s.minutes < HM("22:30"))
      out.push({ id: "w_terrace_view:sv_book", label: "The guestbook", map: "terraces__30", tx: 13, ty: 12, lid: "w_terrace_view", action: { id: "sv_book", scene: "sv_guestbook" } });
    if (s.minutes >= HM("05:00") && s.minutes < HM("06:30") && V(s, "sv_dawn_d") !== s.day)
      out.push({ id: "harbor:sv_dawn", label: "Watch the boats go out", map: "harbour", tx: 37, ty: 38, lid: "harbor", action: { id: "sv_dawn", scene: "sv_dawn" } });
    return out;
  });
}

// ── Schlafen ──
const SECRET_OK = (s) => AFFD(s, "elowen") >= 4 && !s.flags.t8_elowen_secret && !!s.flags.met_elowen;
scene("sv_bed", { steps: [
  N("Room Four is under the roof: a brass bed, a washstand, a window full of dark bay, and a card on the pillow in careful pencil: QUIET FROM TEN. BREAKFAST SEVEN TILL NINE."),
  { choice: [
    { text: "Go to sleep.", steps: [{ scene: "seaview_sleep" }] },
    { text: "You can't sleep. Go down for a glass of water.", when: SECRET_OK, steps: [{ scene: "sv_secret" }] },
    { text: "Not yet.", steps: [] },
  ] },
] });

scene("seaview_sleep", {
  background: "w_terrace_view",
  steps: [
    { fx: "fadeout", ms: 700 },
    { when: (s) => V(s, "sv_n") % 3 === 0, text: "You sleep under the roof of the Seaview Rooms. The sheets smell of lavender and the sea talks to itself all night at the bottom of the terraces." },
    { when: (s) => V(s, "sv_n") % 3 === 1, text: "You sleep. Once, far below, a boat engine coughs and catches; once a gull walks the length of the gutter, deliberately, like a landlord." },
    { when: (s) => V(s, "sv_n") % 3 === 2, text: "You sleep. Somewhere in the house a clock ticks with the patience of a thing that has outlived a husband." },
    // vor Mitternacht eingeschlafen: nächster Tag; danach derselbe Kalendertag. Früh wach: die Stadt gehört um fünf den Bäckern und Fischern
    { run: (s) => { const lateNight = s.minutes < 720 && s.minutes >= 60; if (s.minutes >= 720) s.day += 1; s.minutes = lateNight ? 390 : 300;
        s.vars.sv_woke = s.day; delete s.vars.sv_night; s.vars.sv_n = V(s, "sv_n") + 1; } },
    { goto: "w_terrace_view", travel: 0 },
    { mapTo: ["terraces__30", 14, 5] },
    { fx: "fadein", ms: 700 },
    { when: (s) => s.minutes < 330, text: "You wake in the dark before five, for no reason except the house. Downstairs a kettle is already on. On the windowsill the bay is going from black to gray." },
    { when: (s) => s.minutes >= 330, text: "You wake late for a Seaview guest: half past six, and the house has been up for an hour. Toast, lavender, and a radio murmuring the shipping forecast downstairs." },
    { when: NF("sv_tea_told"), text: "From the kitchen comes the clink of one cup on one saucer. Mrs. Trask takes her tea at five, strong enough to stand a spoon in, and she takes it alone." },
    Object.assign(LEARN("elowen_like_3"), { when: NF("sv_tea_told") }),
    { when: NF("sv_tea_told"), flag: "sv_tea_told" },
    // Post von zu Hause und Wetter wie in sleep (45-days.js)
    { run: (s) => { if (STORY.post && STORY.post.roll) STORY.post.roll(s); } },
    { when: (s) => !!(s.post && s.post.note), text: (s) => s.post.note },
    { when: (s) => typeof STORY.weather === "object" && !!STORY.weather.wake(s), text: (s) => STORY.weather.wake(s) },
    { choice: [
      { text: "Make the bed before you go down.", steps: [
        { when: NF("sv_bed_made"), text: "Hospital corners. It takes three tries. When you go down, Mrs. Trask looks up the stairs, then at you, and writes something in her ledger." },
        Object.assign(UP("elowen", "Made the bed in Room Four"), { when: NF("sv_bed_made") }),
        Object.assign(LEARN("elowen_like_1"), { when: NF("sv_bed_made") }),
        { when: F("sv_bed_made"), text: "You make the bed. You're getting good at the corners." },
        { flag: "sv_bed_made" }] },
      { text: "Leave it. Somebody else will do it.", steps: [] },
    ] },
    { text: "(Up early in town: De Wit's Bakery on Well Court opens at five, and the first customer through the door gets the pretzel. The boats leave the harbor before six. Breakfast at the Seaview is seven till nine.)" },
  ] });

// Elowens Geheimnis: nach Mitternacht spielt sie das Gästebuch gegen sich selbst
scene("sv_secret", { steps: [
  N("You lie awake. Long after the house has gone quiet, a light is still on under the kitchen door. You pad down the stairs, minding the seventh."),
  N("Mrs. Trask sits at the kitchen table in her dressing gown, pencils still in her hair. The guestbook lies open in front of her, and on either side of it, two hands of cards: one she lifts from the left-hand pages, one from the right."),
  N("She plays them against each other. Carefully, properly, the way you would play a stranger. When the game is done she licks her pencil and adds a mark to two long columns on the endpapers."),
  { show: "elowen" },
  E("\"Thirty years of travelers.\" She doesn't look up. \"Left against right. Every card a guest left me, and I play them all, eventually. Somebody ought to.\""),
  E("\"The book is winning.\" She taps the columns. \"It's been winning since 1998. I'm not sure who that makes me.\""),
  { choice: [
    O("\"Can I watch one?\"", [N("She deals. You watch a woman from 1994 who left a Shipwrecked lose, slowly and honorably, to a man from 2011 who left nothing but a Tea and a very good joke in the margin."),
      E("\"He was a dentist.\" A small, dry smile. \"He never knew he'd beaten her. I'll write and tell him.\""), UP("elowen", "Watched her play the guestbook")]),
    O("\"Why don't you ever play a guest?\"", [E("\"Because they leave.\" She turns a card over. \"The book doesn't. Mind your feet on the way up, the seventh stair has opinions.\"")])] },
  E("\"Here.\" She takes a card from the right-hand pages and holds it out. \"This one's lost for eleven years running. It'll do better with somebody who plays in daylight.\""),
  R.card(["Refreshing Night", "Moonlight Butterfly", "Perilous Journey", "Traveler from the Future", "Codumbus, the Clueless Voyager"], { table: "QUEST", from: "elowen" }),
  LEARN("elowen_secret"), AFF("elowen", 3, "Sat up with her and the guestbook"), { flag: "t8_elowen_secret" },
  NOTE("elowen", "After midnight she plays the guestbook against itself and keeps score on the endpapers. The book has been winning since 1998."),
  { exit: "elowen" },
  { scene: "seaview_sleep" },
] });

// ── Frühstück ──
scene("sv_breakfast", { steps: [
  { run: (s) => { s.vars.sv_bf_day = s.day; } },
  N("The breakfast room has four tables and a view of the whole bay. Mrs. Trask puts down a rack of toast, butter in a dish shaped like a shell, and tea strong enough to argue with."),
  { when: NF("sv_bf_told"), say: "elowen", text: "\"Bram's bread. Comes at half past five, every morning, on the step. We don't speak. It suits us both.\"" },
  Object.assign(LEARN("elowen_4"), { when: NF("sv_bf_told") }),
  { when: NF("sv_bf_told"), flag: "sv_bf_told" },
  { time: 20 },
  { scene: "trav_breakfast" },
] });

// ── Das Gästebuch ──
const book = (s) => Array.isArray((s.vars || {}).sv_book) ? s.vars.sv_book : [];
const TVN = (id) => { const t = STORY.travelers && STORY.travelers.byId && STORY.travelers.byId[id]; return t ? t.name + " (" + t.from + ")" : id; };
scene("sv_guestbook", { steps: [
  N("The guestbook lies open on the desk: a fat ledger bound in green cloth, gone soft at the corners. Thirty years of names in thirty years of handwriting, and between the pages, cards, one for nearly every name."),
  { when: (s) => !book(s).length, text: "None of the recent names mean anything to you yet. Somebody from Lyon in 1991 has drawn a very small, very good lighthouse." },
  { when: (s) => book(s).length > 0, text: (s) => "Your breakfast companions, in their own hands: " + book(s).map(TVN).join("; ") + "." },
  { when: (s) => book(s).length > 0 && book(s).length < 8, text: (s) => "The last page has " + WORDS(8 - book(s).length) + " line" + (8 - book(s).length === 1 ? "" : "s") + " left on it." },
  { when: NF("sv_book_read"), flag: "sv_book_read" },
  Object.assign(LEARN("elowen_2"), { when: F("met_elowen") }),
  { time: 3 },
] });

// ═══════════ Elowen Trask ═══════════
const bagLine = (s) => {
  const id = STORY.travelers && STORY.travelers.guest ? STORY.travelers.guest(s) : null, t = id && STORY.travelers.byId[id];
  return t ? "\"Room Two came in last night with " + t.bag + ". Interesting. Room Three has a hatbox and no hat. Room Four is empty, if you're asking.\""
    : "\"Room Two's empty. Room Three came with two hatboxes and no hat. That's all I'll say.\"";
};
TALK("elowen", {
  meet: [
    N("The Seaview Rooms smell of lavender and toast. Behind a little desk under the stairs, a tall, spare woman is writing in a ledger. Her gray hair is pinned up with two pencils; a third is behind her ear, and a fourth is in her hand."),
    E("\"Wipe your feet.\" She waits until you do. \"Thank you. Most people don't, and then they want a room.\"", { alias: "Landlady with pencils in her hair" }),
    E("\"Elowen Trask. Seaview Rooms. Four rooms, breakfast seven till nine, quiet from ten. After nine it's lunch, and I don't do lunch.\""),
    MET("elowen", "Elowen Trask")],
  hello: [
    { w: (s) => BOOKED(s), n: "Mrs. Trask doesn't look up from her ledger. She nods at the key hook: Room Four's key is gone, because it's yours.", t: "\"You're in. Mind the seventh stair.\"" },
    { w: (s) => WOKE(s) && s.minutes < HM("07:00"), n: "Mrs. Trask is at the desk already, a cup of tea at her elbow strong enough to stand a spoon in.", t: "\"Breakfast's at seven. Not before. The kettle is for me.\"" },
    { w: (s) => s.minutes >= HM("21:00"), n: "Mrs. Trask is doing the day's sums by the light of one lamp, pencil moving, lips not.", t: "\"Quiet from ten. That includes the floorboards, so walk on the edges.\"" },
    { n: "Mrs. Trask looks at your shoes first, then at you.", t: "\"Good. You wiped them.\"" }],
  topics: [
    TOPIC("elowen_room", "\"Have you got a room for tonight?\"", [
      { when: (s) => s.minutes < 720, say: "elowen", text: "\"Check-in's at twelve. Come back then and there'll be a room, unless somebody with better luggage gets here first.\"" },
      { when: (s) => s.minutes >= 720 && BOOKED(s), say: "elowen", text: "\"You've got one. Room Four. I don't forget a guest, and I'm not about to start with one who wipes their feet.\"" },
      { when: (s) => s.minutes >= 720 && !BOOKED(s), say: "elowen", text: "\"Room Four. Under the roof, best view in the house, worst stairs. Ten Smug Coins with breakfast. It's been ten since 2009.\"" },
      { when: (s) => s.minutes >= 720 && !BOOKED(s), choice: [
        BUY("\"I'll take it.\" (10 Smug Coins)", PRICE, [
          { run: (s) => { s.vars.sv_night = s.day; } },
          N("She takes the coins without counting them, writes a line in the ledger, and hangs a heavy brass key on a hook by the door. A paper tag on it reads 4."),
          E("\"Quiet from ten. Breakfast seven till nine. If you're up at five, the kettle's mine and the bakery's Bram's.\""),
          { when: NF("sv_price_told"), say: "elowen", text: "\"And no, I haven't put the price up. My husband set it. I've not had the heart to argue with him since.\"" },
          Object.assign(LEARN("elowen_6"), { when: NF("sv_price_told") }),
          { when: NF("sv_price_told"), flag: "sv_price_told" }]),
        O("\"Is there Wi-Fi?\"", [E("\"There's a window.\" A pause just long enough to be a verdict. \"It looks at the sea. People used to find that sufficient.\""), DOWN("elowen", "Asked about the Wi-Fi first"), LEARN("elowen_dislike_2")],
          { when: NF("sv_wifi"), flag: "sv_wifi" }),
        O("\"Not tonight, thanks.\"", [E("\"Suit yourself. The view will still be here.\"")])] },
      ],
      { repeat: true, time: 2, when: (s) => s.minutes < 1350 }),
    TOPIC("elowen_luggage", "\"Who's staying with you at the moment?\"", [
      E(bagLine),
      E("\"I don't ask names before breakfast. Names lie. A suitcase tells you everything: how far, how long, who packed it, and whether they meant to come back.\""),
      { choice: [
        O("\"What does mine say?\"", [N("She looks at your bag for a long, uncomfortable moment."), E("\"Packed by somebody who loves you. Unpacked by somebody in a hurry.\" She goes back to her ledger. \"You'll learn.\""), UP("elowen", "Let her read the luggage")]),
        O("\"Do you get many wheeled suitcases?\"", [E("\"On my stairs?\" Her pencil stops. \"Once. It went down a great deal faster than it came up. So did he.\""), LEARN("elowen_dislike_1")])] },
      LEARN("elowen_1", "elowen_habit"),
      NOTE("elowen", "Remembers every guest by their luggage, never by their face.")]),
    TOPIC("elowen_book", "\"What's the green book on the desk?\"", [
      E("\"The guestbook. Thirty years of it. Travelers who play leave one card in it when they check out. Not for me. For the next one.\""),
      E("\"Some write in it, too. Some send postcards years later, to say they got home. Those go in the back.\" She touches the cover with two fingers, as if it might be warm. \"Those are the best ones.\""),
      LEARN("elowen_2", "elowen_like_4"),
      NOTE("elowen", "Keeps a guestbook of thirty years: every traveler who plays leaves a card in it.")]),
    TOPIC("elowen_laszlo", "\"Who's in the back room?\"", [
      E("\"Mr. Vrba. László. He's been in the back room since the spring. He plays the parlor piano on Sundays, and he has never once complained about breakfast.\""),
      LEARN("elowen_3"),
      { choice: [
        O("\"Is he paying you?\"", [E("\"Mr. Vrba's rent is a matter between Mr. Vrba and his conscience.\" She closes the ledger with a soft, final sound. \"Both are behind. And neither is your business.\""), DOWN("elowen", "Asked about László's rent"), LEARN("elowen_dislike_4")]),
        O("\"He seems lonely.\"", [E("\"He seems a great many things. Most of them on purpose.\" Then, more quietly: \"He tunes the piano for me. Nobody asked him to. I don't charge him for the tea.\""), UP("elowen", "Was kind about László")])] },
      NOTE("elowen", "László lodges in her back room and is behind on the rent. She keeps the room for him anyway.")], { when: F("met_laszlo") }),
    TOPIC("elowen_breakfast", "\"Do you do breakfast?\"", [
      E("\"Seven till nine, for people staying. I cook it myself, with Bram's bread. Toast, eggs, tea. If you want avocado there's a café on Main Street that'll do it to you.\""),
      LEARN("elowen_4")], { when: NF("sv_bf_told") }),
    TOPIC("elowen_sea", "\"Have you always lived by the sea?\"", [
      E("\"Twenty years a stewardess on the mainland ferries. Night crossings, mostly. Drunks, brides, and one bishop who was both.\""),
      N("While she talks she takes a paper napkin from the stack and folds it, without looking, into a swan. She puts it on the desk in front of you."),
      E("\"I can still do that in a force eight. The ferry taught me two things: fold the napkins, and never ask a passenger why they're crossing.\""),
      LEARN("elowen_5"), UP("elowen", "Asked about the ferries")]),
    TOPIC("elowen_lastpage", "\"The guestbook's nearly full.\"", [
      N("Mrs. Trask turns to the back of the guestbook. The last page is filled, every line, in eight different hands, and three of them you had breakfast with."),
      E("\"That's the last page.\" She looks at it for a long time. \"I always said, when the book was full, I'd sell up. The stairs are getting longer. The rooms aren't.\""),
      E("\"There's a man from the mainland who wants the house for holiday flats. He'd throw the book in a skip. He told me so, smiling, as if it were a kindness.\""),
      { choice: [
        O("\"Then start a second book.\"", [E("\"A second book.\" She says it as if testing a stair. \"Thirty more years. I'd be ninety-one.\" A pause. \"My mother was ninety-four. Stubborn woman.\""), UP("elowen", "Told her to start a second book")]),
        O("\"Give the book to someone who'd keep it.\"", [E("\"I've thought about that.\" She looks at you over her glasses, and doesn't say anything else.")])] },
      E("\"The first card ever left in it is on the first page. I'm not giving you that one. But this was the last card on the last page, and the last page is yours as much as anybody's.\""),
      R.card(["Traveler from the Future", "Perilous Journey", "Pinta, the Singing Ship", "Tarleinn the Traveler"], { table: "BIG", from: "elowen" }),
      LEARN("elowen_want", "elowen_fear"), AFF("elowen", 2, "Filled the last page of the guestbook"),
      NOTE("elowen", "Meant to sell the Seaview once the guestbook was full. Fears a buyer who would throw the book away.")],
      { when: (s) => book(s).length >= 8, time: 10 }),
  ],
  chat: [
    "\"Room three came with two hatboxes and no hat. That's all I'll say.\"",
    "\"Breakfast is seven till nine. After nine it's lunch, and I don't do lunch.\"",
    { t: "\"Check-out is ten. Not five past. Five past is a second night, and I charge for it.\"", learn: LEARN("elowen_dislike_3") },
    { t: "\"Wipe your feet. Thank you. You'd be amazed.\"", learn: LEARN("elowen_like_5") },
    "\"Quiet from ten. The house is old, and it needs its sleep.\""],
  bye: "\"I'll let you get back to your ledger.\""
});
GIFT("elowen", { love: {
    compass: [4, ["\"Brass, and dented, and still finds north.\" She turns it in her long fingers. \"Somebody carried this a long way and looked after it. I can tell.\""], LEARN("elowen_like_2")],
    key: [3, ["\"An old trunk key, unless I'm wrong, and I'm not. There's a trunk in the attic that's never had one.\" She hangs it on the board, next to Room Four."]] },
  hate: { token: [0, ["\"An arcade token.\" She puts it in the charity tin without comment, which is a comment."]] } });
SMALL("elowen", { card: ["\"Somebody left it in Room Two and didn't come back for it. Rules are rules: lost property goes to the most deserving guest.\""],
  coins: ["\"Your change from last time. I said I'd keep it for you. I keep everything.\""], thing: ["\"Found under a bed. I don't ask whose. Here.\""] });

// ── Früh am Hafen: die Boote fahren hinaus ──
const DAWN = [
  "The harbor at five is all engines and lamplight. One by one the painted boats cough awake, slip their ropes and nose out between the breakwater lights, each with a gull riding the wheelhouse roof like a figurehead.",
  "Mist on the water. Somebody on the quay throws a rope, somebody on a boat catches it without looking, and the whole fleet goes out in a line, like ducks, into a sea the color of pewter.",
  "The sun isn't up yet but the sky has decided to be. The last boat out is the smallest; an old man at the tiller lifts two fingers to you as he passes, as if you'd been coming here for years."];
scene("sv_dawn", { steps: [
  { bg: "@view", when: OUTSIDE },
  { run: (s) => { s.vars.sv_dawn_d = s.day; } },
  { text: (s) => DAWN[s.day % DAWN.length] },
  { text: "At the fish market the iron shutters go up with a bang. The first crates come off the night boats on crushed ice, and the cats arrive from nowhere, all at once, like a committee." },
  { when: NF("sv_dawn_seen"), text: "A fisherman coiling rope on the quay sees you watching. He fishes in his oilskin pocket and flips you a card, damp at one corner." },
  { when: NF("sv_dawn_seen"), text: "\"For luck,\" he says. \"First one up's always lucky. Ask Bram.\"" },
  Object.assign({ when: NF("sv_dawn_seen") }, R.card(["Teal Fishing Rod", "Crying Seagulls", "Frog Race Boat", "Pinta, the Singing Ship", "Race Boat Captain"], { table: "JOB" })),
  { when: NF("sv_dawn_seen"), flag: "sv_dawn_seen" },
  { time: 20 },
] });

})(defineWorld, defineScene);
