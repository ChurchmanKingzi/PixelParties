// Pixel Academy — Kampagne, Tag 1 (Überfahrt und Ankunft auf Caldera Key).
// Stand aus dem Artefakt „Academy Playtest“. Dieser Unterordner wird vom Story-Modus (app-campaign.jsx) NICHT geladen; spielbar ist die Academy als eigener Modus unter public/academy/ (Quelle: academy/, Einstieg app-academy.jsx).
// Beim Übertragen: helpers.story (= { world, scenes }) und helpers.data (Personen, Bezeichnungen; siehe data.json) muss der Lader bereitstellen;
// io.popup({ type: 'aff' | 'met' | 'deck', … }) ist optional (ohne es entfallen nur die Einblendungen).
// Der Runner muss Texte als Funktion erlauben (text: (s) => …, ausgewertet mit dem Spielstand) und beim card-Schritt die Seltenheit (rarity) beachten; s.deck = Rowans aktuelles Deck, s.owned = Sammlung je Seltenheit.
const STORY = helpers.story, DATA = helpers.data;
const { AFF, MET, DECK, NOTE, REL, PHOTO, DECKCOUNT, WORDS, ALPHA, CHAL, CHALLENGE, CHAL_ASK, CHAL_PORCH, CHAL_OPEN, LEARN, TELL, WITNESS, FEEL, KNOWS, HEARD, OPINION, BOND, BONDV, ROWAN_BED, ROWAN_BED_SPOT } = helpers;
// KIRCHE UND SCHULE AUF CHURCH HILL (Runde 7, Spielgestalter 6.12.2026; PLAN.md Punkte 10 und 16):
//   Figuren: Pfarrer Lorcan Bray (bray; St. Brannoc's, church_hill__8; wohnt im Pfarrhaus church_hill__11) und die Lehrerin Dorrit Ames
//   (dorrit; Schulhaus church_hill__9; wohnt church_hill__16). Personen-Fenster, Sprites (tools/town-sprites-kirche.js), Decks
//   (academy_bray.txt „Evensong“, academy_dorrit.txt „Lesson Plan“), Gespräche (TALK), Geschenke, Kartengeschenke, Herausfordern.
//   Plätze: Bray Mo–Sa 08–12 und 13:30–18 am Altar, So 08–13 (Gottesdienst), Di/Fr/So 19–22 an der Orgel; Dorrit Mo–Fr 08–15 im
//   Schulhaus, Di/Do bis 17 Uhr (Kartenclub).
//
//   1. DER KARTENKASTEN (statt der Grabstein-Abriebe): Stelle „The card box“ an der Kirchentür (church_hill__8). Rowan legt übrige
//      Kopien hinein (Auswahlfenster, io.fx "cardbox"; nur Kopien, die sein aktives Deck nicht braucht; höchstens 6 je Tag). Liegt die
//      Karte in einem Deck der Kinder (Leo, Luz, Nell; aus den Commons Georgie und Branden) und ist sie mindestens Uncommon, spielt das
//      Kind ab jetzt diese Kopie (STORY.cardGift.upgrade → S.npcDeckUp, der Server setzt sie im Duell ein); sonst wandert sie in die
//      Kastenspiele der Kinder (So 11–12:30 spielen Leo, Luz und Nell am Kasten, Szene cb_kids). Nach 4/10/20/35 gespendeten Kopien
//      bringt Bray alte Drucke vom Dachboden der Sakristei (Karten, die Seeleute vor großen Fahrten in den Klingelbeutel gelegt haben):
//      QUEST, QUEST, BIG, BIG. Brays Geheimnis (Zuneigung 6, 20 Spenden): die Suche nach der Karte seines Großvaters (Homecoming).
//      Zustand: vars.cb_n (Kopien), cb_day/cb_today, cb_up_<kind>, cb_box (letzte Kastenkarten), cb_res (letzte Spende). Flags: cb_r1–cb_r4.
//   2. DER GLOCKENTURM: Tür an der Turmecke (church_hill, tower_foot). Nur mit dem Schlüssel (Flag tower_key oder Gegenstand „Bell Tower
//      Key“; den gibt Agent „Brett“ nach den Orgelbalg-Jobs). Oben: das beste Fernrohr der Stadt (Szene bt_top, mit den Durchreisenden
//      des Tages aus 96-travelers.js). Die Glocke schlägt hörbar die Stunden, zu denen Ezekiel läutet (Bibel ezekiel_1: um sieben, um
//      zwölf, um sechs; „In between, the dead keep their own hours“): pull_note tief umgefärbt (rate 0.42), je Stunde ein Schlag,
//      nur auf den Stadtkarten und nicht während eines Duells. Flags: bt_climbed, bt_card.
//   3. NACHHILFE (Kartenclub, Dorrit): Di/Do 15–17 Uhr im Schulhaus, nach dem Gespräch do_club (Flag tut_on). Die Kinder lernen das
//      vereinfachte Skill-Test-Format (18 Handkarten, frei setzen, Recycler, Ready; bei Dorrit offen auf dem Tisch). Je Sitzung (Stelle
//      „Help at the card club“, einmal am Tag, 2 Stunden): Rowan setzt sich zu einem Kind (Lektion mit guter/schlechter Antwort →
//      vars.tut_lv_<kind> 0–5; vars.tut_sat = dieses Kind), dann eine Runde Skill Test 1 GEGEN 1 gegen genau dieses Kind (Spielgestalter
//      7.12.2026: mehr als zwei Spieler funktionieren in der Academy von der Bedienung her nicht; die anderen beiden schauen zu). Die
//      Runde läuft über io.fx "skilltest:club": im Spiel spielt Rowan sie echt über die Brücke io.skillTest (game-bridge.js →
//      public/app-academy.jsx → server.js start_campaign_skilltest): eine Partie im Modus „Skill Test“ gegen EINEN CPU-Sitz mit dem
//      Namen des Kindes (schwächste Bot-Stufe, ohne Wertung); zurück kommt Rowans Platz (vars.st_place 1 = gewonnen, 2 = verloren;
//      st_real 1, st_style "open"), st_kid ist immer das Gegenüber. Ohne Brücke (Seite allein geöffnet) oder bei Abbruch der Runde
//      entscheidet eine Auswahl (Spielweise) das Ergebnis (vars.st_place).
//      Helfer aus dem Jahrgang: Pippa dienstags, Willas donnerstags (nur wenn schon kennengelernt). Bibel: Pippa hat drei jüngere Brüder
//      und vermisst es, gebraucht zu werden (pippa_6); Willas mag „Commons food and Commons kids“ und „Being asked to teach something
//      practical“. Jede gemeinsame Sitzung +1 Zuneigung, nach 3 und 6 gemeinsamen Sitzungen eine eigene kleine Szene.
//      Lohn je Sitzung 6 SC, die Schulkarte (JOB) nur bei der ersten Sitzung (Einmal-Regel, 96-jobs.js); nach 4 und 8 Sitzungen 15 SC + Karte (QUEST); nach 12 Sitzungen das Halbjahres-
//      turnier der Kinder, 30 SC + Karte (BIG). Die Kinder werden besser: Stufe 2 und 4 → bessere Kopie einer Schlüsselkarte im Deck.
//      Zustand: vars.tut_n, tut_day, tut_sat, tut_lv_<kind>, tut_h_<helfer>, st_place, st_real, st_style, st_kid. Flags: tut_on, tut_m4, tut_m8, tut_term.
// Gegenstände: keine neuen (liest „Bell Tower Key“ aus 96-jobs.js).
(function (world, scene) {
const W = STORY.world, L = W.locations, EPO = STORY.epoch;
const T = STORY.town8;
const { F, NF, ME, O, UP, DOWN, TOPIC, TALK, GIFT, CARDS, DUEL, SMALL, HAS, AFFD, DOW, MON, TUE, WED, THU, FRI, SAT, SUN, H, AND, OR, NOT, WDAYS, PUT, HM, OUTSIDE } = T;
const say = (id) => (text, o) => Object.assign({ say: id, text }, o || {});
const N = (text, o) => Object.assign({ text }, o || {});
const B = say("bray"), D = say("dorrit");
const V = (s, k) => (s.vars || {})[k] || 0;
const R = STORY.reward;

// ── Registrierung ──
if (!W.cast.bray) W.cast.bray = { name: "Reverend Bray", portrait: "bray", sprite: "bray", color: "#d2d2db" };
if (!W.cast.dorrit) W.cast.dorrit = { name: "Ms. Ames", portrait: "dorrit", sprite: "dorrit", color: "#75f091" };
const HEROES = {
  bray: ["Nao, the Barrier Priestess", "Saint Nicolas", "Johanna, Crusader of Light"],
  dorrit: ["Jenny, the Class Fairy", "Junshi, the Tactical Genius", "Cute Nerd Magenta"] };
if (typeof DATA !== "undefined") {
  DATA.px = DATA.px || []; for (const id of ["bray", "dorrit"]) if (DATA.px.indexOf(id) < 0) DATA.px.push(id);
  DATA.people = DATA.people || {};
  if (!DATA.people.bray) DATA.people.bray = { name: "Rev. Lorcan Bray", first: "Reverend Bray", romance: false, deck: { name: "Evensong", heroes: HEROES.bray, key: [] }, bonds: [] };
  if (!DATA.people.dorrit) DATA.people.dorrit = { name: "Dorrit Ames", first: "Ms. Ames", romance: false, deck: { name: "Lesson Plan", heroes: HEROES.dorrit, key: [] }, bonds: [] };
  DATA.alias = DATA.alias || {};
  if (!DATA.alias.bray) DATA.alias.bray = "Vicar in bicycle clips";
  if (!DATA.alias.dorrit) DATA.alias.dorrit = "Teacher with a red pencil";
}
const CG = STORY.cardGift || {}, DP = STORY.duelPrize || {};
const DECKS = {
  bray: { h: HEROES.bray, a: ["Divinity", "Fighting", "Friendship", "Magic Arts", "Summoning Magic", "Support Magic"],
    m: ["Barrier of Faith", "Blessing of the Sun", "Classical Harpyformer", "Cloud Pillow", "Divine Gift of The Light", "Future Tech Organnon", "Golden Ankh", "Guardian Angel",
      "Harpyformer Choir", "Heal", "Healing Melody", "Hymn of Rebirth", "Old Couple", "Pillar of Light", "Prayer", "Priest of Luna", "Priest of Tempeste", "Storm Piano", "Tea",
      "Treasure Chest", "Wise Village Elder"],
    k: ["Hymn of Rebirth", "Harpyformer Choir", "Future Tech Organnon", "Prayer"] },
  dorrit: { h: HEROES.dorrit, a: ["Friendship", "Leadership", "Learning", "Magic Arts", "Summoning Magic", "Wisdom"],
    m: ["Albrecht, the Nerd", "Brainstorming", "Celia, the Class Clown", "Crum, the Class Pet", "Detection", "Ellie, the Class President", "Glimpse of the Future", "Golden Ankh",
      "Iterative Testing", "Lesson in the Arts", "Nerdy Cheese", "Reflection", "Rosie, the School Idol", "Secret Spell Book", "Shield of Wisdom", "Tea", "Test Dummy",
      "Tobi, the Average Student", "Treasure Chest", "Trial of Knowledge"],
    k: ["Lesson in the Arts", "Crum, the Class Pet", "Tobi, the Average Student", "Junshi, the Tactical Genius"] },
};
if (CG.addDeck) for (const [id, d] of Object.entries(DECKS)) CG.addDeck(id, d);
if (DP.skill) Object.assign(DP.skill, { bray: 4, dorrit: 5 });
if (DP.backType) Object.assign(DP.backType, { bray: "friendly", dorrit: "proud" });
if (DP.scene) for (const id of ["bray", "dorrit"]) DP.scene(id);                 // Tischpreis-Szenen dprize_<id> (wie 96-travel.js)
if (STORY.homes) { STORY.homes.add("bray", "church_hill__11", "The Vicarage"); STORY.homes.add("dorrit", "church_hill__16", "Dorrit's house below the schoolhouse"); }

// ── Plätze ──
const MOSA = WDAYS(MON, TUE, WED, THU, FRI, SAT), MOFR = WDAYS(MON, TUE, WED, THU, FRI), CLUBDAY = WDAYS(TUE, THU);
PUT("bray", "w_church", ["church_hill__8", 10, 5], OR(AND(MOSA, OR(H("08:00", "12:00"), H("13:30", "18:00"))), AND(WDAYS(SUN), H("08:00", "13:00"))));
PUT("bray", "w_church", ["church_hill__8", 18, 6], AND(WDAYS(TUE, FRI, SUN), H("19:00", "22:00")));                 // Orgel
PUT("dorrit", "w_church", ["church_hill__9", 9, 4], OR(AND(MOFR, H("08:00", "15:00")), AND(CLUBDAY, H("15:00", "17:00"))));
const OPEN = (s) => s.day >= 2 && EPO(s) !== "arrival";
const CLUB = (s) => OPEN(s) && CLUBDAY(s) && H("15:00", "17:00")(s);
const KIDS_SUN = (s) => OPEN(s) && WDAYS(SUN)(s) && H("11:00", "12:30")(s);
{ const objs = (L.w_church.objects = L.w_church.objects || []);
  const KID = { leo: [3, 7, 6, 14], luz: [6, 7, 8, 14], nell: [11, 9, 12, 14] };
  for (const [id, p] of Object.entries(KID)) {
    objs.push({ id: "tut_kid_" + id, sprite: id, scene: "tut_kid_" + id, free: true, spot: ["church_hill__9", p[0], p[1]], when: CLUB, label: (W.cast[id] || {}).name || id });
    objs.push({ id: "cb_kid_" + id, sprite: id, scene: "cb_kids", free: true, spot: ["church_hill__8", p[2], p[3]], when: KIDS_SUN, label: (W.cast[id] || {}).name || id });
  }
}

// ── Stellen auf der Karte: Kartenkasten, Turmtür, Kartenclub ──
if (typeof window !== "undefined") {
  window.ppSpotProviders = window.ppSpotProviders || [];
  window.ppSpotProviders.push(() => {
    const s = (typeof S !== "undefined") ? S : null; if (!s || !OPEN(s)) return [];
    const out = [];
    if (s.minutes >= HM("07:00") && s.minutes < HM("21:00"))
      out.push({ id: "w_church:cardbox", label: "The card box", map: "church_hill__8", tx: 7, ty: 16, lid: "w_church", action: { id: "cardbox", scene: "cb_box" } });
    if (s.minutes >= HM("08:00") && s.minutes < HM("20:00"))
      out.push({ id: "w_church:tower", label: "The bell tower door", map: "church_hill", tx: 35, ty: 22, lid: "w_church", action: { id: "tower", scene: "bt_door" } });
    if (s.flags.tut_on && CLUB(s) && s.minutes < HM("16:45") && V(s, "tut_day") !== s.day)
      out.push({ id: "w_church:club", label: "Help at the card club", map: "church_hill__9", tx: 12, ty: 7, lid: "w_church", action: { id: "club", scene: "tut_session" } });
    return out;
  });
}

// ═══════════ 1. Der Kartenkasten ═══════════
const BOX_MAX = 6;
const BOX_KIDS = ["leo", "luz", "nell", "georgie", "branden"];
const RANK = ["common", "uncommon", "rare", "prismatic", "super", "storm", "spectral", "stained", "umbra"];
const LABEL = CG.LABEL || {};
const NAME = (id) => (W.cast[id] && W.cast[id].name) || id;
// Spendbar: Kopien, die das aktive Deck nicht braucht (wie 49-card-gifts.js CG_SPARE), je Seltenheit
const boxable = (s) => {
  const b = (!s.owned || !s.deck) && CG.build ? CG.build(s) : null, owned = s.owned || (b && b.owned) || {}, deck = s.deck || (b && b.deck) || {};
  const used = (n) => ((deck.main || {})[n] || 0) + ((deck.potions || {})[n] || 0) + ((deck.heroes || []).indexOf(n) >= 0 ? 1 : 0);
  const out = [];
  for (const [n, rs] of Object.entries(owned)) {
    let spare = Object.values(rs || {}).reduce((a, k) => a + (k > 0 ? k : 0), 0) - used(n); if (spare < 1) continue;
    // die niedrigsten Kopien bleiben im Deck? Nein: das Deck wählt selbst; spendbar ist jede Seltenheit, höchstens „spare“ Kopien insgesamt
    for (const r of RANK) { const k = (rs || {})[r] || 0; if (k > 0) out.push({ n, r, k: Math.min(k, spare), spare }); }
  }
  return out.sort((a, b2) => a.n.localeCompare(b2.n) || RANK.indexOf(a.r) - RANK.indexOf(b2.r));
};
const today = (s) => V(s, "cb_day") === s.day ? V(s, "cb_today") : 0;
// Spende verbuchen: Kopie aus der Sammlung nehmen; passt sie in ein Kinderdeck (ab Uncommon), spielt das Kind sie ab jetzt
function donate(s, pick) {
  if (!s.owned || !s.deck) { const b = CG.build ? CG.build(s) : null; if (b) { if (!s.owned) s.owned = b.owned; if (!s.deck) s.deck = b.deck; } }
  const res = { n: 0, up: [], box: [] }, ok = {};
  for (const x of boxable(s)) ok[x.n + "|" + x.r] = x.k;
  const spareLeft = {}; for (const x of boxable(s)) spareLeft[x.n] = x.spare;
  for (const [n, r] of pick || []) {
    if (!(ok[n + "|" + r] > 0) || !(spareLeft[n] > 0) || today(s) + res.n >= BOX_MAX) continue;
    ok[n + "|" + r]--; spareLeft[n]--;
    const o = s.owned[n] = s.owned[n] || {}; o[r] = Math.max(0, (o[r] || 0) - 1); if (!o[r]) delete o[r]; if (!Object.keys(o).length) delete s.owned[n];
    if (s.collection && s.collection[n]) { s.collection[n] = Math.max(0, s.collection[n] - 1); if (!s.collection[n]) delete s.collection[n]; }
    res.n++;
    const kids = r !== "common" && CG.names ? BOX_KIDS.filter(k => CG.names(k).indexOf(n) >= 0) : [];
    if (kids.length && CG.upgrade) {
      const kid = kids.sort((a, b) => V(s, "cb_up_" + a) - V(s, "cb_up_" + b))[0];
      CG.upgrade(s, kid, n, r); s.vars["cb_up_" + kid] = V(s, "cb_up_" + kid) + 1; res.up.push([kid, n, r]);
      s.notes = s.notes || {}; const a = (s.notes[kid] = s.notes[kid] || []), t = "Plays the " + (LABEL[r] || r) + " " + n + " you left in the church card box.";
      if (a.indexOf(t) < 0) a.push(t);
    } else { res.box.push(n); const bx = (s.vars.cb_box = Array.isArray(s.vars.cb_box) ? s.vars.cb_box : []); bx.push(n); if (bx.length > 12) bx.shift(); }
  }
  s.vars.cb_n = V(s, "cb_n") + res.n;
  if (V(s, "cb_day") !== s.day) { s.vars.cb_day = s.day; s.vars.cb_today = 0; }
  s.vars.cb_today = V(s, "cb_today") + res.n;
  s.vars.cb_res = res; delete s.vars.cb_pick;
}
const RES = (s) => (s.vars || {}).cb_res || { n: 0, up: [], box: [] };
const KID_LINE = {
  leo: "Leo will build a whole turn around that. Probably the wrong turn. Gloriously.", luz: "That's going straight into Luz's deck. She'll sleeve it in glitter.",
  nell: "Nell plays that one. She'll say she found it. Let her.", georgie: "Georgie from your Commons comes down on Sundays. That's one of hers.",
  branden: "Young Branden from the Commons plays that. He'll pretend he doesn't need it and use it every game." };
// Alte Drucke vom Dachboden der Sakristei: Glückskarten der Seeleute
const ATTIC = ["Navigation", "Shipwrecked", "Crying Seagulls", "Angler Angel", "Smuggler's Pier", "Race Boat Captain", "Whale Race Boat", "Doomed Pirate", "Stowaway",
  "Diver Helmet", "Deepsea Treasure", "Teal Fishing Rod", "Expedition", "Barrel Home", "Prayer", "Guardian Angel", "Golden Ankh"];

scene("cb_box", { steps: [
  { when: (s) => !s.flags.cb_seen, text: "By the church door stands a wooden box the size of a small coffin, painted green, its lid worn pale where hands have lifted it. Hand-lettered on the front: LEAVE WHAT YOU CAN SPARE · TAKE WHAT YOU NEED." },
  { when: (s) => !s.flags.cb_seen, text: "Inside, under a layer of rubber bands, there are cards: soft-cornered Commons, a few in sleeves, one with a crayon heart on the back." },
  { when: (s) => !s.flags.cb_seen, flag: "cb_seen" },
  { when: (s) => today(s) >= BOX_MAX, text: "The box is full to the lid for today. A note in pencil, in Reverend Bray's hand: \"Lovely. Let the children dig before you fill it again.\"" },
  { when: (s) => today(s) >= BOX_MAX, end: true },
  { when: (s) => !!s.flags.cb_seen && V(s, "cb_n") > 0, text: (s) => "The green box by the door. " + (V(s, "cb_n") >= 20 ? "The crayon notes stuck inside the lid have started to overlap." : "There's a crayon note stuck inside the lid now, with your name spelled three different ways.") },
  { fx: "cardbox" },
  { when: (s) => !((s.vars || {}).cb_pick || []).length, text: "You close the lid again." },
  { when: (s) => !((s.vars || {}).cb_pick || []).length, end: true },
  { run: (s) => donate(s, s.vars.cb_pick) },
  { text: (s) => { const r = RES(s); return r.n === 1 ? "You lay the card on top of the pile, face up, so whoever opens the box next sees it first." : "You lay the " + WORDS(r.n) + " cards on top of the pile, face up, fanned out so whoever opens the box next sees all of them at once."; } },
  { when: (s) => RES(s).up.length > 0, text: (s) => "Some of them won't stay in the box long: " + RES(s).up.map(([k, n, r]) => "the " + (LABEL[r] || r) + " " + n + " is exactly what " + NAME(k) + " plays").join("; ") + "." },
  { when: (s) => RES(s).up.length > 0 && !!s.flags.met_bray, say: "bray", text: (s) => "\"" + KID_LINE[RES(s).up[0][0]] + "\" From the organ loft, without turning round. \"I hear the lid. I always hear the lid.\"" },
  { when: (s) => RES(s).up.length === 0 && !!s.flags.met_bray && V(s, "cb_rx") !== s.day, say: "bray", text: "\"Thank you!\" From somewhere up by the altar, a voice with a soft Dublin lilt. \"The box doesn't keep score, and neither do I. But I did hear that.\"" },
  { when: (s) => !!s.flags.met_bray && V(s, "cb_rx") !== s.day, run: (s, io) => { s.vars.cb_rx = s.day; s.vars.aff_bray = V(s, "aff_bray") + 1; if (io && io.popup) io.popup({ type: "aff", id: "bray", n: 1, why: "Filled the card box" }); } },
  // Alte Drucke vom Dachboden (je Schwelle einmal; höchstens einer je Besuch)
  { when: (s) => V(s, "cb_n") >= 4 && !s.flags.cb_r1, jump: "r1" },
  { when: (s) => V(s, "cb_n") >= 10 && !s.flags.cb_r2, jump: "r2" },
  { when: (s) => V(s, "cb_n") >= 20 && !s.flags.cb_r3, jump: "r3" },
  { when: (s) => V(s, "cb_n") >= 35 && !s.flags.cb_r4, jump: "r4" },
  { jump: "done" },
  { label: "r1" },
  { show: "bray" },
  B("\"Here, while you're at it.\" Reverend Bray comes down the aisle with a shoebox under one arm, blowing dust off the lid. \"The sacristy attic. A hundred years of cards that sailors left in the collection plate before a long voyage. For luck, you understand.\""),
  B("\"The children can't use these, they're too old and too strange. But somebody who fills the box ought to have one. Go on. Take the one that looks back at you.\""),
  R.card(ATTIC, { table: "QUEST", from: "bray" }), { flag: "cb_r1" }, LEARN("bray_4"), MET("bray", "Rev. Lorcan Bray"),
  NOTE("bray", "Gives you old cards from the sacristy attic when you keep the card box by the church door filled."),
  { jump: "done" },
  { label: "r2" },
  { show: "bray" },
  B("\"Another one from the attic.\" He turns it over in his gloved fingers before he gives it up. \"Dated on the back, 1931, in a hand like a wave. Whoever he was, he came home. I asked the memorial.\""),
  R.card(ATTIC, { table: "QUEST", from: "bray" }), { flag: "cb_r2" },
  { jump: "done" },
  { label: "r3" },
  { show: "bray" },
  B("\"Twenty cards in that box from you. Twenty.\" He looks over his half-moon glasses at the box, then at you. \"Do you know what Leo said on Sunday? He said the box was magic. I didn't correct him. I'm a vicar; it's not my job to talk people out of things.\""),
  B("\"This one was in a tin, up under the eaves, wrapped in oilcloth. Somebody meant it to last. Take it.\""),
  R.card(ATTIC, { table: "BIG", from: "bray" }), { flag: "cb_r3" },
  { jump: "done" },
  { label: "r4" },
  { show: "bray" },
  B("\"I've stopped counting.\" He has not stopped counting. \"Thirty-five. The attic's nearly empty of the good ones, and I find I don't mind at all.\""),
  R.card(ATTIC, { table: "BIG", from: "bray" }), { flag: "cb_r4" },
  { label: "done" },
  { time: 5 },
] });

// Sonntags nach dem Gottesdienst: die Kinder am Kasten
scene("cb_kids", { steps: [
  { show: "leo" }, { show: "luz" }, { show: "nell" },
  N("Leo, Luz and Nell are sitting cross-legged on the cold tiles round the card box, three hands of cards spread face up between them, playing something that is mostly the Skill Test and partly an argument."),
  { when: (s) => ((s.vars || {}).cb_box || []).length > 0, say: "luz", text: (s) => { const b = s.vars.cb_box; return "\"Somebody left a " + b[b.length - 1] + "! It's mine, I saw it first, I SAW it.\""; } },
  { when: (s) => !((s.vars || {}).cb_box || []).length, say: "luz", text: "\"Somebody should put better cards in. Shinier ones. Hint, hint.\"" },
  { say: "leo", text: "\"Rule check! Can a Creature eat another Creature if it's bigger? It's bigger. Look how much bigger it is.\"" },
  { say: "nell", text: "\"It can't. I read the card. Unlike some people.\"" },
  { when: (s) => V(s, "cb_n") >= 6, say: "nell", text: "\"You're the one who fills the box.\" Not a question. She looks at you a moment longer than is comfortable. \"Okay. You can play next round.\"" },
  { when: (s) => V(s, "cb_n") >= 6, run: (s, io) => { if (V(s, "cb_kids_aff") === s.day) return; s.vars.cb_kids_aff = s.day; for (const k of ["leo", "luz", "nell"]) s.vars["aff_" + k] = V(s, "aff_" + k) + 1; if (io && io.popup) io.popup({ type: "aff", id: "nell", n: 1, why: "Fills the card box" }); } },
  { when: (s) => V(s, "cb_n") < 6, text: "Nobody asks you to play. You are, after all, a grown-up, and grown-ups at the card box are usually there to say it is time for lunch." },
  { time: 15 },
] });

// Auswahlfenster für den Kasten (Szenenschritt { fx: "cardbox" }); Pixel-UI wie cardgift-ui.js: harte Ringe, nur Oberflächen-Variablen
function cardboxPick() {
  return new Promise((res) => {
    let CDB = {}, sel = [], q = "";
    const o = $("overlay"); o.hidden = false;
    try { sfx("ui_prompt_open", .35); } catch (e) {}
    const click = () => { try { sfx("ui_click", .4); } catch (e) {} };
    const list = boxable(S), room = BOX_MAX - today(S);
    const taken = (n, r) => sel.filter(x => x[0] === n && x[1] === r).length, takenN = (n) => sel.filter(x => x[0] === n).length;
    const close = (ok) => { o.hidden = true; o.innerHTML = ""; mutate(s => { s.vars.cb_pick = ok ? sel.slice() : []; }); res(); };
    const draw = () => {
      o.innerHTML = '<div><h2>The card box</h2><div class="note">Spare copies your deck does not use. Cards a child on the island plays (Uncommon or better) go straight into that child\'s deck. Room in the box today: ' + room + '.</div>'
        + '<p><input id="cbxQ" placeholder="Search…" value="' + esc(q) + '" style="width:100%"></p><div class="cbx-grid" id="cbxG"></div>'
        + '<div class="note" id="cbxS"></div><div class="cbx-bar"><button id="cbxGo"' + (sel.length ? "" : " disabled") + '>' + (sel.length ? "Put " + sel.length + " in the box" : "Pick cards") + '</button><button id="cbxNo">Not today</button></div></div>';
      const G = $("cbxG"), ql = q.toLowerCase();
      const shown = list.filter(x => !ql || x.n.toLowerCase().indexOf(ql) >= 0).slice(0, 120);
      if (!shown.length) G.outerHTML = '<div class="note">' + (list.length ? "Nothing matches." : "Every card you own is in your deck right now.") + '</div>';
      for (const x of shown) {
        const b = document.createElement("button"), t = taken(x.n, x.r);
        b.className = "ppc-card ppc-r-" + x.r + (t ? " on" : "");
        const kid = x.r !== "common" && CG.names ? BOX_KIDS.find(k => CG.names(k).indexOf(x.n) >= 0) : null;
        b.innerHTML = esc(x.n) + "<br><small>" + esc(LABEL[x.r] || x.r) + " · ×" + x.k + (t ? " · in: " + t : "") + (kid ? " · " + esc(NAME(kid)) : "") + "</small>";
        b.onclick = (e) => { e.stopPropagation(); click();
          if (t < x.k && takenN(x.n) < x.spare && sel.length < room) sel.push([x.n, x.r]); else { const i = sel.findIndex(y => y[0] === x.n && y[1] === x.r); if (i >= 0) sel.splice(i, 1); }
          draw(); };
        G && G.append(b);
      }
      $("cbxS").textContent = sel.length ? "In the box: " + sel.map(x => x[0] + " (" + (LABEL[x[1]] || x[1]) + ")").join(", ") : "";
      const qi = $("cbxQ"); qi.oninput = () => { q = qi.value; const p = qi.selectionStart; draw(); const n = $("cbxQ"); n.focus(); try { n.setSelectionRange(p, p); } catch (e) {} };
      $("cbxGo").onclick = (e) => { e.stopPropagation(); if (!sel.length) return; click(); close(true); };
      $("cbxNo").onclick = (e) => { e.stopPropagation(); click(); close(false); };
    };
    draw();
  });
}

// ═══════════ 2. Der Glockenturm ═══════════
const HAS_KEY = (s) => !!s.flags.tower_key || ((s.items || {})["Bell Tower Key"] || 0) > 0;
scene("bt_door", { steps: [
  { when: (s) => !HAS_KEY(s), text: "A low oak door at the foot of the bell tower, iron-studded, with a keyhole you could post a letter through. It is locked. Of course it is locked." },
  { when: (s) => !HAS_KEY(s) && !!s.flags.met_bray, think: "Reverend Bray keeps the tower key in the vestry. He lends it to people who have pumped the organ for him. The bellows job is on the Job Board." },
  { when: (s) => !HAS_KEY(s) && !s.flags.met_bray, think: "Whoever has the key to this is probably inside the church." },
  { when: (s) => !HAS_KEY(s), end: true },
  { scene: "bt_top" },
] });
const VIEW = [
  ["harbor", "The harbor and the breakwater.", ["Straight down the hill, the harbor is a bowl of painted boats. You can count the bollards on the quay, and the fish boxes, and the gulls on the fish boxes. A ketch is anchored off the breakwater, bright as a toy, with washing strung between the masts."]],
  ["street", "Main Street and the market square.", ["Main Street runs away from you between the sherbet-colored roofs, every awning the size of a stamp. Somebody is sweeping in front of the café. From up here the market square is a clock face, and the bandstand is the pin."]],
  ["campus", "The Academy, up the coast.", ["Turn the glass north and the Academy jumps into the lens: the white domes, the Quad like a green handkerchief, a tiny figure running late across it. You can see the Commons bungalows on their stilts, and, if you squint, the washing line behind yours."]],
  ["coast", "The coast roads and the beaches.", null],
  ["mountain", "The mountain.", ["The mountain fills the lens with gray and green, and above the tree line a pale smudge that is either cloud or steam. The signal ridge stands out against it like a fishbone. Somewhere up there the stair goes on without you."]],
];
scene("bt_top", { steps: [
  { when: (s) => !s.flags.bt_climbed, text: "The key turns with a sound like a knuckle cracking. Behind the door, a stone stair winds up into the dark, so narrow your shoulders brush both walls. Eighty-one steps. You count them, because there is nothing else to do." },
  { when: (s) => !!s.flags.bt_climbed, text: "Eighty-one steps again. Your legs know the count now, even if they don't approve of it." },
  N("At the top, the bell hangs in its frame like a held breath: green bronze, taller than you, its rope running down through a hole in the boards to where Ezekiel rings it. Through the louvers the whole town lies open, and beyond it the bay, and beyond the bay the sea."),
  { when: (s) => !s.flags.bt_climbed, text: "On a ledge by the east louver, someone has bolted down an old brass spotting glass, the kind the coastguard used to have. Its eyepiece is polished bright by eyes." },
  { when: (s) => !s.flags.bt_climbed, flag: "bt_climbed" },
  { time: 10 },
  { label: "look" },
  { prompt: "Where do you point the glass?", choice: [
    ...VIEW.map(([k, text, lines]) => ({ text, steps: lines ? [...lines.map(l => N(l)), { time: 3 }] : [
      N("You follow the coast road out past Gate Hill and down to Ferry Bay, then along the other way to the headland, bench by bench, picnic table by picnic table."),
      { text: (s) => { const t = STORY.travelers; return t && t.sightings ? "Strangers today: " + t.sightings(s) + "." : "Nobody new on the benches today."; } },
      { when: (s) => !s.flags.bt_coast_tip, think: "Visitors who stop on the island like a game. The ones on the benches always seem to be waiting for an opponent." },
      { when: (s) => !s.flags.bt_coast_tip, flag: "bt_coast_tip" },
      { time: 3 }], goto: "look" })),
    { text: "Give the bell a careful tap with one knuckle.", when: (s) => V(s, "bt_tap") !== s.day, steps: [
      { run: (s) => { s.vars.bt_tap = s.day; try { sfx("pull_note", .3, { rate: .42 }); } catch (e) {} } },
      N("The bell answers with a note so low you feel it in your teeth before you hear it. It goes on humming long after you have taken your hand away. Somewhere below, a door opens, and closes again, as if somebody decided not to come up and ask."),
      { time: 2 }], goto: "look" },
    { text: "Head back down.", steps: [] },
  ] },
  { when: (s) => !s.flags.bt_card, text: "On the way down, where the stair turns, a card is wedged into a crack in the mortar at eye height, its corner bleached white by eighty summers. You work it loose. Someone left it up here for luck, a long time ago, and the luck seems to be yours now." },
  Object.assign({ when: (s) => !s.flags.bt_card }, R.card(["Glimpse of the Future", "Shooting Star", "Crying Seagulls", "Aurora Borealis", "Pillar of Light"], { table: "QUEST" })),
  { when: (s) => !s.flags.bt_card, flag: "bt_card" },
  { time: 5 },
] });

// Die Glocke: um sieben, zwölf und achtzehn Uhr so viele Schläge wie die Stunde (Ezekiel läutet; Bibel ezekiel_1), hörbar in der Stadt
const BELL_AT = [[HM("07:00"), 7], [HM("12:00"), 12], [HM("18:00"), 6]];
const BELL_MAPS = /^(church_hill|town_north|market|old_lanes|terraces|harbo[u]r|fishers_row|shipyard|toll_bridge)(__\d+)?$/;
let bellLast = null;
const bellTick = () => {
  try {
    if (typeof S === "undefined" || !S || typeof CMAP === "undefined" || !CMAP || !CMAP.A) { bellLast = null; return; }
    const now = S.day * 1440 + S.minutes, last = bellLast; bellLast = now;
    if (last == null || now <= last || now - last > 90 || window.ppDuelOn || !BELL_MAPS.test(CMAP.A.id) || S.day < 2) return;
    for (const [m, n] of BELL_AT) {
      const at = Math.floor(now / 1440) * 1440 + m, at2 = at - 1440;
      if ((last < at && now >= at) || (last < at2 && now >= at2)) {
        const near = /^church_hill/.test(CMAP.A.id), vol = near ? (CMAP.A.inside ? .32 : .42) : .24;
        for (let i = 0; i < n; i++) setTimeout(() => { try { if (!window.ppDuelOn) sfx("pull_note", vol, { rate: .42 }); } catch (e) {} }, i * 1400);
        break;
      }
    }
  } catch (e) {}
};
if (typeof window !== "undefined" && window.setInterval) window.setInterval(bellTick, 1000);

// ═══════════ 3. Nachhilfe: der Kartenclub ═══════════
const KIDS = ["leo", "luz", "nell"];
const LV = (s, k) => Math.min(5, V(s, "tut_lv_" + k));
const HELPER = (s) => DOW(s) === TUE && !!s.flags.met_pippa ? "pippa" : DOW(s) === THU && !!s.flags.met_willas ? "willas" : null;
const SCHOOL = ["Lesson in the Arts", "Tobi, the Average Student", "Crum, the Class Pet", "Rosie, the School Idol", "Ellie, the Class President", "Celia, the Class Clown",
  "Albrecht, the Nerd", "Brainstorming", "Iterative Testing", "Test Dummy", "Nerdy Cheese", "Secret Spell Book", "Trial of Knowledge", "Learning"];
// Stufe 2 und 4: das Kind bekommt vom Club eine bessere Kopie einer Schlüsselkarte (sichtbar im Duell gegen das Kind)
const KID_UP = { leo: [["Embodiment of Aeterna", "rare"], ["Gigantisaur King Trex", "prismatic"]], luz: [["Shiny Slime", "rare"], ["Golden Apple", "prismatic"]],
  nell: [["Loot the Princess", "rare"], ["Key, the Cursed Thief", "prismatic"]] };
const LESSON = {
  leo: [
    { w: (s) => LV(s, "leo") < 3, steps: [
      N("Leo has eighteen cards in his hand and is trying to put all of his biggest monsters on the board at once. Two of them are on top of each other. One is on the floor."),
      { say: "leo", text: "\"Biggest ones in front. That's tactics. That's what tactics is.\"" },
      { choice: [
        O("\"Which of them could stand behind the others and still hit?\"", [{ say: "leo", text: "\"...The cannon?\" A long pause. \"The cannon goes at the back. OH. The cannon goes at the BACK.\"" }, { run: (s) => { s.vars.tut_good = "leo"; } }, AFF("leo", 1, "Showed him the cannon goes at the back")]),
        O("\"Here. This one there, that one there, and that one back in your hand.\"", [{ say: "dorrit", text: "\"And why?\" Ms. Ames, from behind you. Leo looks at you. You look at Leo. Neither of you knows." }])] }] },
    { steps: [
      N("Leo has learned to place properly and now recycles everything he doesn't like on sight, feeding card after card into the Recycler for the gold."),
      { say: "leo", text: "\"Gold, gold, gold. I'm rich. I'm the richest. What do I spend it on?\"" },
      { choice: [
        O("\"Count it with him, then ask what the gold is actually for.\"", [{ say: "leo", text: "\"Twenty-four. For... the next round.\" He looks at the Recycler with new respect. \"So I only feed it the bad ones.\"" }, { run: (s) => { s.vars.tut_good = "leo"; } }, AFF("leo", 1, "Taught him to count before he recycles")]),
        O("Let him keep going. It's working, sort of.", [N("It is not working. He recycles his only Hero.")])] }] }],
  luz: [
    { w: (s) => LV(s, "luz") < 3, steps: [
      N("Luz has built her whole board out of the shiniest cards in her hand, in a neat rainbow. It is very beautiful. Half of it does nothing at all."),
      { say: "luz", text: "\"Don't touch the rainbow.\"" },
      { choice: [
        O("\"It's beautiful. What does this gold one actually do?\"", [{ say: "luz", text: "\"It... gives... oh.\" She reads it twice, then moves it next to the apple. \"They go together. They match AND they go together.\"" }, { run: (s) => { s.vars.tut_good = "luz"; } }, AFF("luz", 1, "Asked what the shiny card does")]),
        O("\"Shiny cards are a trap, Luz. Swap them for the boring ones.\"", [{ say: "luz", text: "\"No.\" She puts her arms around the rainbow. \"You're boring.\"" }, AFF("luz", -1, "Called her shiny cards a trap")])] }] },
    { steps: [
      N("Luz's board is still shiny, but now it is shiny on purpose. She is explaining it to Leo, who is not listening, very fast."),
      { choice: [
        O("Sit down and ask her to explain it to you instead.", [{ say: "luz", text: "\"Okay so. This one makes that one better, and that one makes everything shiny, and THEN.\" It takes four minutes. It is completely right." }, { run: (s) => { s.vars.tut_good = "luz"; } }, AFF("luz", 1, "Let her explain her board")]),
        O("Fix the two cards she's got in the wrong order.", [{ say: "luz", text: "\"I KNOW. I was GOING to.\"" }])] }] }],
  nell: [
    { w: (s) => LV(s, "nell") < 3, steps: [
      N("Nell's board is clean and quick and good, and there is a card under her knee that is not on the table."),
      { say: "dorrit", text: "\"Hands where I can see them, cards where everyone can see them.\" Ms. Ames does not look up from Leo." },
      { choice: [
        O("Quietly: \"Play the one under your knee. Face up. Let's see if it's even good.\"", [N("She stares at you. Then she slaps it on the table. You both look at it. It's terrible."), { say: "nell", text: "\"...It looked better under my knee.\" She laughs, properly, for the first time all afternoon." }, { run: (s) => { s.vars.tut_good = "nell"; } }, AFF("nell", 1, "Didn't tell on her")]),
        O("\"Ms. Ames? Nell's got a card under her knee.\"", [{ say: "nell", text: "\"Snitch.\" She hands it over without looking at you, and doesn't look at you for the rest of the afternoon." }, AFF("nell", -1, "Told on her")])] }] },
    { steps: [
      N("Nell builds her board in two minutes flat, wins her side of the table, and starts edging toward the door."),
      { choice: [
        O("\"Before you go: show Leo how you did that.\"", [{ say: "nell", text: "\"Ugh. Fine.\" She shows him. She is a much better teacher than she wants anyone to know." }, { run: (s) => { s.vars.tut_good = "nell"; } }, AFF("nell", 1, "Asked her to teach Leo")]),
        O("Let her go. She's earned it.", [N("The door bangs. Ms. Ames writes something in the register and says nothing, which is worse.")])] }] }],
};
const lessonSteps = (k) => { const out = [{ run: (s) => { s.vars.tut_sat = k; } }]; LESSON[k].forEach((v, i) => { const w = v.w || ((s) => LV(s, k) >= 3); out.push({ when: w, jump: "l_" + k + "_" + i }); });
  out.push({ jump: "l_" + k + "_end" });
  LESSON[k].forEach((v, i) => { out.push({ label: "l_" + k + "_" + i }, ...v.steps, { jump: "l_" + k + "_end" }); });
  out.push({ label: "l_" + k + "_end" }); return out; };

scene("tut_session", { steps: [
  { run: (s) => { s.vars.tut_day = s.day; s.vars.tut_good = ""; s.vars.st_style = ""; s.vars.tut_sat = ""; } },
  { show: "dorrit" }, { show: "leo" }, { show: "luz" }, { show: "nell" },
  { when: (s) => V(s, "tut_n") === 0, text: "The schoolhouse smells of chalk and orange peel. Eight little desks have been pushed together into one long table, and three children sit at it with their hands face up in front of them, as if for inspection." },
  { when: (s) => V(s, "tut_n") > 0, text: (s) => ["The long table again, the chalk smell, the three of them with their cards face up.", "Leo is already arguing. Luz is already sorting. Nell is already nearly at the door.", "Somebody has drawn a Recycler on the blackboard, with teeth."][V(s, "tut_n") % 3] },
  D("\"Club rules. One: cards face up until you can explain every move. Two: you can lose, you can't sulk. Three: helpers do not play for the children. Helpers ask 'and why?'\""),
  // Helfer aus dem Jahrgang
  { when: (s) => HELPER(s) === "pippa", show: "pippa" },
  { when: (s) => HELPER(s) === "pippa" && V(s, "tut_h_pippa") === 0, text: "Pippa is folded onto a desk far too small for her, camera in her lap, a five-year-old you haven't met asleep against her arm." },
  { when: (s) => HELPER(s) === "pippa" && V(s, "tut_h_pippa") === 0, say: "pippa", text: "\"Saw Ms. Ames's note on the Job Board. HELPERS WANTED, AGES FIVE TO TWELVE. I've got three brothers at home who are five to twelve. Were. They keep growing, it's very rude of them.\"" },
  Object.assign(LEARN("pippa_6"), { when: (s) => HELPER(s) === "pippa" && V(s, "tut_h_pippa") === 0 }),
  { when: (s) => HELPER(s) === "pippa" && V(s, "tut_h_pippa") > 0, say: "pippa", text: (s) => ["\"You came! Good. Leo's been asking. Well. Leo's been shouting, which is how Leo asks.\"", "\"Hang on, don't move.\" Click. \"Sorry. You were explaining something with both hands. I've got four of those now.\"", "\"Nell let me sit next to her today. I'm trying very hard not to make it weird.\""][V(s, "tut_h_pippa") % 3] },
  { when: (s) => HELPER(s) === "willas", show: "willas" },
  { when: (s) => HELPER(s) === "willas" && V(s, "tut_h_willas") === 0, text: "Willas Tann is in the doorway with a crate of chalk on one shoulder that nobody asked him to carry. He puts it down very gently, for Willas." },
  { when: (s) => HELPER(s) === "willas" && V(s, "tut_h_willas") === 0, say: "willas", text: "\"Odalys said the school wanted hands. I've got two. Right. Which one of you lot shuffles like a cement mixer? Don't all put your hands up.\"" },
  Object.assign(LEARN("willas_like_5", "willas_like_6"), { when: (s) => HELPER(s) === "willas" && V(s, "tut_h_willas") === 0 }),
  { when: (s) => HELPER(s) === "willas" && V(s, "tut_h_willas") > 0, say: "willas", text: (s) => ["\"Thursday. Good. I've been teaching Leo to bridge a deck. He's taken the roof off twice.\"", "\"You're late. No, you're not. I'm early. I'm always early for this one, don't tell anyone.\"", "\"Nell beat me Tuesday. I wasn't even here Tuesday. She came and found me on campus to do it.\""][V(s, "tut_h_willas") % 3] },
  // Zu welchem Kind setzt sich Rowan?
  { prompt: "Who do you sit with today? Whoever it is plays you at the end.", choice: [
    { text: "Sit with Leo.", steps: lessonSteps("leo") },
    { text: "Sit with Luz.", steps: lessonSteps("luz") },
    { text: "Sit with Nell.", steps: lessonSteps("nell") },
  ] },
  { time: 40 },
  // Die Runde Skill Test (echt über die Brücke, sonst Auswahl der Spielweise)
  D((s) => "\"Right. Round. Eighteen cards each, build your board, feed the Recycler what you don't want, then 'Ready'. One against one: our helper against " + NAME(s.vars.tut_sat || "leo") + ". The other two watch, and every time somebody plays a card, the watchers ask 'and why?'\""),
  { fx: "skilltest:club" },
  { when: (s) => !V(s, "st_real"), prompt: "How do you play your own board?", choice: [
    { text: "Face up, explaining every move out loud, the way Ms. Ames wants.", steps: [{ run: (s) => { s.vars.st_style = "open"; } }] },
    { text: "Play to win and say nothing.", steps: [{ run: (s) => { s.vars.st_style = "win"; } }] },
    { text: "Quietly make a mess of it, so one of them wins.", steps: [{ run: (s) => { s.vars.st_style = "throw"; } }] },
  ] },
  { when: (s) => !V(s, "st_real"), run: (s) => {
    // 1 gegen 1: das Kind, bei dem Rowan saß; je weiter es ist (Stufe, heute gut gelernt), desto eher gewinnt es eine offene Partie
    const k = s.vars.tut_sat || KIDS[0], pow = LV(s, k) + (s.vars.tut_good === k ? 1 : 0), st = s.vars.st_style;
    s.vars.st_place = st === "win" ? 1 : st === "throw" ? 2 : pow >= 3 ? 2 : 1;
    s.vars.st_kid = k;
  } },
  { when: (s) => V(s, "st_place") === 1, text: (s) => s.vars.st_style === "win" ? "Your board eats " + NAME(s.vars.st_kid) + "'s piece by piece. It isn't close. Nobody learns anything, except that you are good at this." : "You win, but slowly, out loud, every move turned face up and explained, and by the end " + NAME(s.vars.st_kid) + " is calling out your moves before you make them." },
  { when: (s) => V(s, "st_place") > 1 && s.vars.st_style !== "throw", text: (s) => NAME(s.vars.st_kid) + " beats you, properly, with a board you can see every reason for. The two watchers are torn between cheering and asking 'and why?', and do both." },
  { when: (s) => s.vars.st_style === "throw", text: (s) => "You leave your Heroes open and your Recycler hungry. " + NAME(s.vars.st_kid) + " wins. " + NAME(s.vars.st_kid) + " is ecstatic." },
  { when: (s) => s.vars.st_style === "throw" && s.vars.st_kid !== "nell", say: "nell", text: (s) => "\"You let " + (s.vars.st_kid === "leo" ? "him" : "her") + " win.\" Flat. \"That's cheating, backwards.\"" },
  { when: (s) => s.vars.st_style === "throw" && s.vars.st_kid === "nell", say: "luz", text: "\"You let her win! That's not fair! That's not fair on HER!\"" },
  { when: (s) => s.vars.st_style === "throw", say: "dorrit", text: "\"Adults who let children win are teaching them that winning is a present. It isn't. It's a skill.\" She does not raise her voice. She doesn't have to." },
  { when: (s) => s.vars.st_style === "throw", run: (s, io) => { s.vars.aff_dorrit = V(s, "aff_dorrit") - 1; if (io && io.popup) io.popup({ type: "aff", id: "dorrit", n: -1, why: "Let a child win" }); } },
  Object.assign(LEARN("dorrit_dislike_2"), { when: (s) => s.vars.st_style === "throw" }),
  { when: (s) => s.vars.st_style === "win", say: "dorrit", text: "\"Ten out of ten for the board. Three for the teaching. They can't learn from a board they can't see.\"" },
  { when: (s) => s.vars.st_style === "open" && !s.flags.tut_open_aff, say: "dorrit", text: "\"Eight out of ten.\" From Ms. Ames, that is a medal. \"The two is for the drawing on the blackboard. I know it was you.\"" },
  { when: (s) => s.vars.st_style === "open" && !s.flags.tut_open_aff, run: (s, io) => { s.flags.tut_open_aff = true; s.vars.aff_dorrit = V(s, "aff_dorrit") + 2; if (io && io.popup) io.popup({ type: "aff", id: "dorrit", n: 2, why: "Played face up and explained every move" }); } },
  Object.assign(LEARN("dorrit_6", "dorrit_3"), { when: (s) => s.vars.st_style === "open" }),
  // Fortschritt der Kinder: wer heute gut gelernt hat, steigt eine Stufe; bei Stufe 2 und 4 eine bessere Kopie fürs Deck
  { run: (s) => {
    s.vars.tut_n = V(s, "tut_n") + 1; s.vars.tut_upmsg = "";
    const k = s.vars.tut_good || (s.vars.st_style === "open" ? KIDS.slice().sort((a, b) => LV(s, a) - LV(s, b))[0] : "");
    if (k && LV(s, k) < 5) {
      s.vars["tut_lv_" + k] = LV(s, k) + 1; const lv = LV(s, k), up = lv === 2 ? KID_UP[k][0] : lv === 4 ? KID_UP[k][1] : null;
      if (up && CG.upgrade) { CG.upgrade(s, k, up[0], up[1]); s.vars.tut_upmsg = k + "|" + up[0] + "|" + up[1];
        s.notes = s.notes || {}; const a = (s.notes[k] = s.notes[k] || []), t = "Won a " + (LABEL[up[1]] || up[1]) + " " + up[0] + " at Ms. Ames's card club and plays it now."; if (a.indexOf(t) < 0) a.push(t); }
    }
  } },
  { when: (s) => !!s.vars.tut_upmsg, text: (s) => { const [k, n, r] = s.vars.tut_upmsg.split("|"); return "At the end, Ms. Ames takes a card out of the club tin and puts it in front of " + NAME(k) + " without ceremony: a " + (LABEL[r] || r) + " " + n + ". \"For learning something this week. Not for winning.\" " + NAME(k) + " sleeves it so fast the sleeve tears."; } },
  // Die Helfer: Zuneigung je gemeinsamer Sitzung, eigene Szenen nach 3 und 6 Sitzungen
  { when: (s) => !!HELPER(s), run: (s, io) => { const h = HELPER(s); s.vars["tut_h_" + h] = V(s, "tut_h_" + h) + 1; s.vars["aff_" + h] = V(s, "aff_" + h) + 1; if (io && io.popup) io.popup({ type: "aff", id: h, n: 1, why: "Helped at the card club together" }); } },
  { when: (s) => HELPER(s) === "pippa" && V(s, "tut_h_pippa") === 3 && !s.flags.tut_pippa3, jump: "pippa3" },
  { when: (s) => HELPER(s) === "pippa" && V(s, "tut_h_pippa") === 6 && !s.flags.tut_pippa6, jump: "pippa6" },
  { when: (s) => HELPER(s) === "willas" && V(s, "tut_h_willas") === 3 && !s.flags.tut_willas3, jump: "willas3" },
  { when: (s) => HELPER(s) === "willas" && V(s, "tut_h_willas") === 6 && !s.flags.tut_willas6, jump: "willas6" },
  { jump: "pay" },
  { label: "pippa3" },
  N("While the children pack up, Pippa lines the three of them up against the blackboard for a photograph. Leo pulls a face. Luz poses. Nell tries to leave the frame and Pippa, without looking, catches her by the hood."),
  { say: "pippa", text: "\"Hold still. One. Two. Leo, your FACE. Okay. Got it.\"" },
  { choice: [
    O("Hold out your hand for the camera. \"Now you. With them.\"", [N("She looks at the camera in your hand as if you'd picked up a baby by one leg. Then she sits down in the middle of the three of them, very straight, and doesn't know what to do with her hands."),
      { say: "pippa", text: "\"Nobody ever... okay. Okay. Press it all the way down. Don't, don't look at me like that, just press it.\"" }, AFF("pippa", 2, "Took her picture with the children"), LEARN("pippa_like_2", "pippa_3")]),
    O("\"Get one of me teaching. For my mom.\"", [{ say: "pippa", text: "\"Ha. Yes. Point at the blackboard and look wise. No, wiser.\"" }])] },
  { flag: "tut_pippa3" }, { jump: "pay" },
  { label: "pippa6" },
  N("Pippa hands you a print, still smelling faintly of fixer. It's you, at the long table, leaning toward Nell. Nell is explaining something. You look like you're listening with your whole body."),
  { say: "pippa", text: "\"You lean in when they're right. Did you know? Not when they're wrong. When they're right.\" She shrugs, too casually. \"I notice things. It's a whole problem.\"" },
  AFF("pippa", 2, "Kept the photograph she took"), LEARN("pippa_5"), { flag: "tut_pippa6" }, { jump: "pay" },
  { label: "willas3" },
  N("Willas has Leo by the wrists, gently, showing him how to bridge a deck. The cards go up in an arch and come down in a perfect stack. Leo looks at Willas the way people look at fireworks."),
  { say: "willas", text: "\"See? Not hard. Thumbs, then let go. Again.\" He catches you watching and goes red to the ears. \"What.\"" },
  { choice: [
    O("Say nothing. Put a mug of tea with too much sugar next to his elbow.", [N("He drinks half of it in one go and doesn't say thank you, which, from Willas, is a thank-you."), AFF("willas", 2, "Brought him tea at the club"), LEARN("willas_like_6")]),
    O("\"You're brilliant with them, Willas. Honestly. Thank you. Really, thank you.\"", [{ say: "willas", text: "\"Alright, ALRIGHT. Pack it in.\" He is suddenly very busy with the chalk crate." }, LEARN("willas_dislike_6")])] },
  { flag: "tut_willas3" }, { jump: "pay" },
  { label: "willas6" },
  N("It is raining when the club ends, the hard sideways rain the island does in the afternoons. Nell looks at the door, then at the rain, then pulls her jacket over her head."),
  { say: "willas", text: "\"Oi. Fairweather. Where d'you live? Right. Come on.\" He takes off his jacket, hands it to her without looking, and walks her the whole way down the hill in his shirtsleeves." },
  N("He comes back twenty minutes later, soaked to the skin, and tells nobody, and you don't either."),
  AFF("willas", 2, "Saw him walk Nell home in the rain"), LEARN("willas_8", "willas_3"), { flag: "tut_willas6" }, { jump: "pay" },
  // Lohn: jede Sitzung SC und eine Schulkarte; nach 4 und 8 Sitzungen mehr; nach 12 das Halbjahresturnier
  { label: "pay" },
  D((s) => V(s, "tut_n") === 1 ? "\"The club has a helper's fund. It is a biscuit tin. Here.\" Coins, and a card from the club's prize box, and two spares from the swap pile. \"Same time next week. You'll come.\" It is not a question." : ["\"Same time next week. Two from the swap pile; the children insist.\"", "\"Six out of ten for the drawing. Ten for turning up. Two from the swap pile.\"", "\"Good afternoon. They talk about you at lunch. Mostly kindly. Take two from the swap pile.\""][V(s, "tut_n") % 3]),
  { coins: 6 },
  // Einmal-Regel (96-jobs.js): der Kartenclub ist eine wiederkehrende Schicht; die Schulkarte gibt es nur bei der ersten Sitzung
  // (die Meilensteine 4/8/12 bringen weiterhin ihre eigene Karte).
  Object.assign({ when: (s) => V(s, "tut_n") === 1 }, R.card(SCHOOL, { table: "JOB", from: "dorrit" })),
  // Schicht-Zugabe wie am Brett (96-jobs.js J.PAY): jede Sitzung zwei Commons, nie dieselben
  Object.assign(R.distinct(2, "shift_commons", "common"), { from: "dorrit" }),
  { when: (s) => V(s, "tut_n") === 4 && !s.flags.tut_m4, say: "dorrit", text: "\"Four weeks. Leo has stopped putting his cannon in front. That's your doing.\" She hands you a card from her own deck box. \"I don't give these out. I'm giving this one out.\"" },
  { when: (s) => V(s, "tut_n") === 4 && !s.flags.tut_m4, coins: 15 },
  Object.assign({ when: (s) => V(s, "tut_n") === 4 && !s.flags.tut_m4 }, R.card(SCHOOL, { table: "QUEST", from: "dorrit" })),
  { when: (s) => V(s, "tut_n") === 4, flag: "tut_m4" },
  { when: (s) => V(s, "tut_n") === 8 && !s.flags.tut_m8, say: "dorrit", text: "\"Eight. Luz explained the Recycler to the vicar on Sunday. He understood it. That's two miracles.\"" },
  { when: (s) => V(s, "tut_n") === 8 && !s.flags.tut_m8, coins: 15 },
  Object.assign({ when: (s) => V(s, "tut_n") === 8 && !s.flags.tut_m8 }, R.card(SCHOOL, { table: "QUEST", from: "dorrit" })),
  { when: (s) => V(s, "tut_n") === 8, flag: "tut_m8" },
  { when: (s) => V(s, "tut_n") >= 12 && !s.flags.tut_term, jump: "term" },
  { time: 75 },
  { end: true },
  { label: "term" },
  N("At the end of the twelfth afternoon Ms. Ames claps once. The children go silent at once, which is the most frightening thing you have seen on the island."),
  D("\"End of term. The Church Hill Junior Skill Test. One against one, everybody plays everybody, no helpers.\" She looks at you over her glasses. \"Helpers watch. That's the hardest part.\""),
  N((s) => { const top = KIDS.slice().sort((a, b) => LV(s, b) - LV(s, a))[0]; return "You watch. Leo builds his board like a fortress and doesn't recycle a single good card. Luz's rainbow is still a rainbow, and it is lethal. Nell plays face up, every card, and explains her moves to nobody in a mutter. " + NAME(top) + " wins the last game, by a hair, and the other two are furious in exactly the right way."; }),
  D("\"Ten out of ten.\" She has never said it before. Everyone in the room knows. \"For all of you. Even the helper.\""),
  D("\"I want to send one child from this island to the Academy, one day, on a scholarship. I used to think it was a silly thing to want.\" She tucks the red pencil behind her ear. \"I don't, this afternoon.\""),
  LEARN("dorrit_want"), AFF("dorrit", 3, "Saw the children through a whole term"),
  { coins: 30 },
  R.card(SCHOOL, { table: "BIG", from: "dorrit" }),
  NOTE("dorrit", "Ran the Church Hill Junior Skill Test at the end of your first term helping at her card club."),
  { flag: "tut_term" },
  { time: 75 },
] });

// Die Kinder während des Clubs (Ansprechen ohne Sitzung)
const KIDLINE = {
  leo: ["\"Did you know the cannon goes at the BACK? Nobody told me. For YEARS.\"", "\"I'm going to beat Ms. Ames. Not today. But I'm going to.\""],
  luz: ["\"My rainbow has a plan now. Don't tell Leo.\"", "\"Ms. Ames gave me seven out of ten. The three is for the glitter. I think the glitter is worth more.\""],
  nell: ["\"I'm not staying. I'm just sitting here for a bit.\"", "\"Face up is stupid.\" A pause. \"It's less stupid than I thought.\""] };
for (const k of KIDS) scene("tut_kid_" + k, { steps: [
  { say: k, text: (s) => KIDLINE[k][LV(s, k) >= 3 ? 1 : 0] },
  { when: (s) => !s.flags.tut_on, say: "dorrit", text: "\"Club's on. Helpers welcome, gawkers less so. Come and see me if you want to help.\"" },
  { time: 2 },
] });

// Hook für den Kartenkasten und die Skill-Test-Runde: io.fx("cardbox") und io.fx("skilltest:club")
if (typeof window !== "undefined" && window.addEventListener) window.addEventListener("load", () => {
  try {
    if (typeof io === "undefined" || !io) return;
    const fx0 = io.fx;
    io.fx = async (name, ms) => {
      if (name === "cardbox") return cardboxPick();
      if (typeof name === "string" && name.indexOf("skilltest:") === 0) {
        if (typeof io.skillTest === "function") {
          // 1 gegen 1: Rowan gegen das Kind, bei dem er saß (tut_sat); st_kid ist immer dieses Kind (gewonnen oder verloren)
          const kid = KIDS.indexOf(S.vars.tut_sat) >= 0 ? S.vars.tut_sat : KIDS[0];
          let r = null; try { r = await io.skillTest({ id: name.slice(10), seats: [{ id: kid, name: NAME(kid) }], avatar: kid, simplified: true, ranked: false }); } catch (e) { r = null; }
          mutate(s => { if (r && r.placement) { s.vars.st_real = 1; s.vars.st_place = r.placement; s.vars.st_style = "open"; s.vars.st_kid = kid; } else s.vars.st_real = 0; });
        } else mutate(s => { s.vars.st_real = 0; });
        return;
      }
      return fx0 ? fx0(name, ms) : undefined;
    };
  } catch (e) { console.warn("[96-church] fx hook", e); }
});

// ═══════════ Pfarrer Lorcan Bray ═══════════
TALK("bray", {
  meet: [
    N("In the cool of St. Brannoc's, a tall, stooped man in a black cassock gone green at the seams is dusting the pews with a feather duster, humming. He wears fingerless gloves, half-moon glasses on a cord, and, for no reason anyone could give, bicycle clips."),
    B("\"Welcome, welcome. You're not here for the six-minute sermon, I can tell. Nobody comes for the sermon. They come for the organ, or the box, or to get out of the rain.\"", { alias: "Vicar in bicycle clips" }),
    B("\"Lorcan Bray. I'm the vicar here, God help them. Preach short, play long, that's the arrangement.\""),
    LEARN("bray_1"), MET("bray", "Rev. Lorcan Bray")],
  hello: [
    { w: (s) => DOW(s) === SUN && s.minutes < HM("10:30"), n: "The church is half full and smells of wet coats. Reverend Bray checks his wristwatch at the lectern, says one more sentence, and stops dead.", t: "\"Six minutes. Nobody was ever saved in the seventh.\"" },
    { w: (s) => s.minutes >= HM("19:00"), n: "The organ is going full tilt as you come in, something enormous and complicated. It stops mid-phrase when he sees you.", t: "\"Ah, company! The voluntary can wait. It's been waiting since Bach.\"" },
    { w: F("t8_bray_secret"), n: "Reverend Bray lifts one gloved hand from the pew he's dusting, a small salute.", t: "\"My attic companion. The memorial's looking well this week, isn't it? I've been past it twice.\"" },
    { n: "Reverend Bray is up a stepladder by the altar, changing a light bulb with his tongue between his teeth.", t: "\"Hold the ladder, would you? Not for safety. For company.\"" }],
  topics: [
    TOPIC("bray_box", "\"What's the green box by the door?\"", [
      B("\"The card box. Anyone may leave spare cards in it, and the children of the parish may take what they need. Leo, Luz, Nell, and the two little ones from your Academy who come down on Sundays.\""),
      B("\"Leave what you can spare, take what you need. The box doesn't keep score, and neither do I.\" He considers this. \"I keep a little score.\""),
      LEARN("bray_2"),
      { choice: [
        O("\"I've got spares. I'll fill it.\"", [B("\"Will you, now.\" He looks genuinely moved, then covers it with a joke. \"Careful. I've been known to reward that sort of thing with very old cardboard.\""), UP("bray", "Offered to fill the card box"), LEARN("bray_like_3")]),
        O("\"Spare cards are worth money, though.\"", [B("\"So they are. And a hoarded card is worth exactly nothing until somebody plays it.\" Mild as milk. \"I'll leave that with you.\""), DOWN("bray", "Talked about hoarding spare cards"), LEARN("bray_dislike_3")])] },
      NOTE("bray", "Keeps a card box by the church door: leave spare cards, and the island's children take what they need.")]),
    TOPIC("bray_organ", "\"You play the organ?\"", [
      B("\"I was a cathedral organist in Dublin for twenty years before I was ever a priest. The Lord moved me sideways. He does that. He has a sense of humor, mostly at my expense.\""),
      LEARN("bray_5"),
      { choice: [
        O("\"Play me something loud.\"", [N("He climbs into the organ loft without a word, pulls out every stop he has, and plays a Bach toccata at a volume that makes the hymn books jump in the racks. The windows hum. It is glorious."), B("\"There. Now you've been to church.\""), UP("bray", "Asked for something loud"), LEARN("bray_like_2"), { time: 10 }]),
        O("\"Can I try? Just pull a couple of the knobs?\"", [B("\"The stops? Ah.\" A small, polite flinch, like a man watching someone pick up his reading glasses by the lenses. \"Better not. They're older than both of us put together, and twice as temperamental.\""), DOWN("bray", "Wanted to play with the organ stops"), LEARN("bray_dislike_2")])] }]),
    TOPIC("bray_bellows", "\"The organ sounds a bit... wheezy.\"", [
      B("\"Wheezy. You're very kind. It sounds like a goat with a bad chest. The bellows leak, and the electric blower died in 1987, God rest it.\""),
      B("\"So I put a notice on the Academy Job Board: a few coins to pump the bellows while I practice. Students come down, pump, complain, and go away with very strong arms.\""),
      LEARN("bray_3", "bray_fear"),
      NOTE("bray", "Pays students from the Job Board to pump the leaky organ bellows while he practices.")]),
    TOPIC("bray_tower", "\"Can I go up the bell tower?\"", [
      B("\"The tower key lives in the vestry, and I lend it to the people who pump my bellows. It's not a rule. It's a bribe.\""),
      { when: HAS_KEY, say: "bray", text: "\"And you've got it already. Well done. Eighty-one steps. Mind the fifty-third, it's a liar.\"" },
      { when: (s) => !HAS_KEY(s), say: "bray", text: "\"Find the bellows slip on the Job Board. Pump for me, and the best view on the island is yours.\"" },
      LEARN("bray_7")]),
    TOPIC("bray_bell", "\"Who rings the bell?\"", [
      B("\"Ezekiel. At seven, at noon, at six. Never anybody else. I suggested a fourth time, in 2014, and he didn't speak to me for a month.\""),
      B("\"Every Sunday after the service he tells me the bell is flat, and every Sunday I tell him it's the town that's sharp. Eleven years. I'd be lost without it.\""),
      LEARN("bray_6", "ezekiel_1")]),
    TOPIC("bray_sermon", "\"Do you really only preach for six minutes?\"", [
      B("\"Six, exactly. The sermon's the overture. The organ is the opera.\""),
      { choice: [
        O("\"Six minutes is perfect. I'll come on Sunday.\"", [B("\"Bring a wet coat. A full church on a wet Sunday is the finest smell in Christendom.\""), UP("bray", "Promised to come on Sunday"), LEARN("bray_like_1")]),
        O("\"Thanks, Father.\" You say it the way people say it to someone's grandad.", [B("\"Lorcan's grand. Reverend, if you must.\" Light, but he means it. \"'Father' in that voice means 'old man', and I'm saving that one for when I'm old.\""), DOWN("bray", "Called him Father, like an old man"), LEARN("bray_dislike_4")])] }]),
    TOPIC("bray_attic", "\"Where do the old cards from the attic come from?\"", [
      B("\"Sailors. For a hundred years, men going out on a long voyage left a card in the collection plate. For luck. The ones who came home took theirs back, mostly.\""),
      B("\"The ones that are still up there...\" He polishes his glasses on his cassock for rather a long time. \"Well. They're still up there.\""),
      LEARN("bray_4")], { when: (s) => !!s.flags.cb_r1 }),
    TOPIC("bray_secret", "\"Is there a card up there you've been looking for?\"", [
      N("He doesn't answer at once. He takes off his glasses, folds them, puts them in his cassock pocket, and takes them out again."),
      B("\"My grandfather. Fintan Bray. He sailed from this harbor in 1952 and never came back. His name's on the memorial, third from the bottom.\""),
      B("\"He left a card in the plate the morning he went. It's up there somewhere, and I've been vicar here for eleven years, and I've never been able to make myself look.\" A small, crooked smile. \"Will you hold the torch?\""),
      { choice: [
        O("\"Yes. Now, if you like.\"", [
          N("The sacristy attic is a long slope of dust and roof beams, full of tea chests. You hold the torch. He reads the dates on the backs of the cards out loud, one by one, in a voice that gets quieter as the years get closer."),
          N("It is in the last tea chest, in an envelope that says only BRAY, 1952. He opens it on his knee. The card inside is a Homecoming."),
          B("\"Ah, Grandad.\" Very softly. Then, because he cannot help himself: \"You might have picked something with a better track record.\""),
          N("He sits there for a long time. Then he hums, the last bar of something, and puts the envelope inside his cassock, over his heart."),
          B("\"There was another one in the envelope. His mate's, I'd guess; they went out together. It ought to go to whoever held the torch.\""),
          { card: "Triumphant Return", rarity: "prismatic", from: "bray" },
          LEARN("bray_secret", "bray_x_homecoming"), AFF("bray", 4, "Found his grandfather's card with him"), { flag: "t8_bray_secret" },
          NOTE("bray", "His grandfather Fintan sailed in 1952 and never came back. You found the card he left in the collection plate together: a Homecoming."),
          { time: 40 }]),
        O("\"Another day. When you're ready.\"", [B("\"When I'm ready.\" He laughs, not unkindly. \"That's what I've been saying since 2013. But thank you.\"")])] }],
      { when: (s) => AFFD(s, "bray") >= 6 && V(s, "cb_n") >= 20 && !!s.flags.cb_r1, repeat: false }),
    TOPIC("bray_dorrit", "\"Do you know the teacher next door?\"", [
      B("\"Dorrit? She runs the school, I run the box. Between us we know every child on this hill and most of their excuses.\""),
      B("\"She hums through my sermons, which is only fair, because I hum through her staff meetings. The staff is her. The meeting is mostly me.\""),
      { when: (s) => !s.flags.met_dorrit, say: "bray", text: "\"Pop in, if you've an hour on a Tuesday or Thursday afternoon. She's always short of helpers at her card club, and she'll tell you so in the first eleven seconds.\"" }]),
    TOPIC("bray_deck", "\"Do you play, Reverend?\"", [
      B("\"Evensong. Priests, Harpyformers, a Choir, and a great deal of Support Magic. My Heroes stand up far longer than they've any right to. Like my parishioners.\""),
      B("\"And one joke card. A mechanical organ I found in the attic. Future Tech Organnon. I call it Brother Organnon. Don't tell the Bishop.\""),
      DECK("bray"), LEARN("bray_deck")]),
  ],
  chat: [
    "\"Six minutes. Nobody was ever saved in the seventh.\"",
    "\"The sermon's the overture. The organ is the opera.\"",
    { t: "\"Leave what you can spare, take what you need. The box doesn't keep score, and neither do I.\"", learn: LEARN("bray_2") },
    "\"If you hear the organ at midnight, it's me. If you hear it at three in the morning, it's also me, and please don't tell anyone.\"",
    "\"Ginger biscuits from De Wit's are the closest thing to a sacrament this island has. Don't quote me.\"",
    { t: "\"Bach, loudly. That's my whole theology, really.\"", learn: LEARN("bray_like_2") }],
  bye: "\"I'll let you get back to it, Reverend.\""
});
GIFT("bray", { love: {
    candle: [5, ["\"Beeswax?\" He sniffs it like a wine. \"Beeswax. You've been talking to somebody.\"", "He puts it on the altar there and then, and lights it."]],
    feather: [2, ["\"For dusting the organ pipes. Do you know, that's exactly the right size.\""]] },
  hate: { die: [0, ["\"A die.\" He turns it over. \"Games of chance. I'm a card man, myself. A card at least lets you think you had a say.\""]] } });
CARDS("bray", {
  tiers: { low: ["\"Thank you. It'll sing in the back row with the rest of them.\""], mid: ["\"A lovely copy. It'll get a solo.\""],
    high: ["\"Now that's an anthem.\" He holds it up to the window like stained glass."], top: ["\"I don't know what to say. That's twice in my life. The other was my ordination.\""] },
  key: { "Hymn of Rebirth": "\"Hymn of Rebirth! Just when you think the service is over, it starts again.\"", "Harpyformer Choir": "\"The Choir. Every Harpyformer sings louder with the Choir behind it. Like a congregation that's had its tea.\"",
    "Prayer": "\"Prayer. Keeps a Hero standing one hit longer. It does the same for vicars.\"", "Future Tech Organnon": "\"Brother Organnon! Two of him. The Bishop will never forgive me.\"" },
  hero: { "Saint Nicolas": "\"Saint Nicolas. He brings presents. So do you, apparently.\"" },
});
DUEL("bray", { need: 2, yes: "\"A game? Grand. I'll play it like a hymn: slow, and in time.\"", no: "\"Not now, I've a funeral to plan. A happy one. Ninety-seven, she was.\"",
  win: "\"Beaten fair! Wonderful. Don't tell the children, they'll want to try.\"", lose: "\"And the choir comes in, and the Heroes get back up. They always get back up, in my deck.\"" });
SMALL("bray", { card: ["\"This was at the bottom of the box. The children turned it down. Their loss.\""], coins: ["\"From the poor box. You qualify, I've seen your deck.\""], thing: ["\"Found up in the attic. It's been waiting for someone. Apparently you.\""] });

// ═══════════ Dorrit Ames ═══════════
TALK("dorrit", {
  meet: [
    N("In the schoolhouse, a small, quick woman with cropped auburn hair and a red pencil behind one ear is marking a stack of exercise books at a speed that looks like a card trick. A whistle hangs on a lanyard round her neck; there's chalk on both cuffs of her green cardigan."),
    D("\"Hands where I can see them, cards where everyone can see them.\" She looks at you over her reading glasses. \"Oh. You're a grown-up. Sorry. Habit.\"", { alias: "Teacher with a red pencil" }),
    D("\"Dorrit Ames. I teach all eleven children of Port Mulligan, in this room, at the same time. Ages five to twelve. And why are you here?\""),
    LEARN("dorrit_1"), MET("dorrit", "Dorrit Ames")],
  hello: [
    { w: (s) => CLUB(s), n: "The long table is covered in face-up cards and three children are shouting at each other about the Recycler. Ms. Ames referees with her whistle and one eyebrow.", t: "\"Helper! Excellent. You've got Nell. Don't let her leave.\"" },
    { w: F("t8_dorrit_secret"), n: "Ms. Ames gives you a nod, the nod of a woman who has told you a thing she doesn't tell people.", t: "\"Seven out of ten for punctuality. The three is for the sleeves. You know why.\"" },
    { n: "Ms. Ames is writing on the blackboard with one hand and eating a lemon drop with the other.", t: "\"Afternoon. You've got chalk on you already, and you've only just come in. Impressive.\"" }],
  topics: [
    TOPIC("dorrit_club", "\"I heard you run a card club?\"", [
      D("\"Tuesdays and Thursdays, three till five. Not puzzles, not trading. The Skill Test: eighteen random cards, build a board, feed the Recycler what you don't need, then 'Ready'. Every game different. No deck to hide behind.\""),
      D("\"And they play with their hands face up on the table until they can explain every single move. You'd be amazed how fast a child learns to think when everybody can see them thinking.\""),
      LEARN("dorrit_2", "dorrit_6"),
      { choice: [
        O("\"Do you need help? I'd like to.\"", [D("\"Yes. I need helpers who turn up when they say they will. Can you be that?\" She doesn't wait for an answer. \"Tuesday or Thursday, three o'clock. Don't play for them. Ask 'and why?'\""),
          { flag: "tut_on" }, UP("dorrit", "Offered to help at the card club"), LEARN("dorrit_like_5"),
          NOTE("dorrit", "Runs a Skill Test card club for the island's children on Tuesday and Thursday afternoons, 3 to 5, in the schoolhouse. You've said you'll help.")]),
        O("\"Maybe another week.\"", [D("\"Maybe is a word I mark in red.\" But she smiles.")])] }]),
    TOPIC("dorrit_helpon", "\"About the card club. Count me in after all.\"", [
      D("\"Good. Tuesday or Thursday, three o'clock. Don't play for them. Ask 'and why?'\""), { flag: "tut_on" },
      NOTE("dorrit", "Runs a Skill Test card club for the island's children on Tuesday and Thursday afternoons, 3 to 5, in the schoolhouse. You've said you'll help.")],
      { when: (s) => !!s.flags.t8_dorrit_club && !s.flags.tut_on }),
    TOPIC("dorrit_kids", "\"Tell me about your pupils.\"", [
      D("\"Leo is brilliant at monsters and hopeless at waiting his turn. Luz picks every card for the shine and then, annoyingly, wins with them. And Nell.\" She taps the register. \"Nell's attendance is what I call creative.\""),
      LEARN("dorrit_4"),
      { choice: [
        O("\"Nell's clever. She just needs a reason to stay in the chair.\"", [D("\"Yes.\" Sharp, pleased. \"Yes. That's it exactly. And why do you think the club's on the afternoons she likes least?\""), UP("dorrit", "Saw what Nell needs"), LEARN("dorrit_like_1")]),
        O("\"Some kids just aren't school kids, I suppose.\"", [D("\"No.\" The red pencil comes out from behind her ear. \"There is no such thing as 'not a numbers kid', or 'not a school kid'. There are children nobody's bothered to explain things to properly. I'd mark that answer a four.\""), DOWN("dorrit", "Said some kids just aren't school kids"), LEARN("dorrit_dislike_1")])] }]),
    TOPIC("dorrit_marks", "\"Do you really mark everything out of ten?\"", [
      D("\"Sermons, weather, other people's decks. The vicar's sermon on Sunday was a seven. The weather today's a five. Your boots are a six.\""),
      LEARN("dorrit_3", "dorrit_habit"),
      { choice: [
        O("\"What would you give this island?\"", [D("\"Nine.\" No hesitation. \"The one is for the ferry timetable.\""), UP("dorrit", "Asked her to mark the island")]),
        O("\"Can you mark me?\"", [D("\"Not yet. I never mark before I've seen the homework.\"")])] }]),
    TOPIC("dorrit_came", "\"How did you end up teaching here?\"", [
      D("\"Supply teacher from the mainland, one year only. That was nine years ago.\" She counts on her fingers, unnecessarily. \"Nine. I keep meaning to go back for my other coat.\""),
      LEARN("dorrit_5")]),
    TOPIC("dorrit_fear", "\"Is the school safe? Eleven kids isn't many.\"", [
      D("\"No, it isn't many.\" She straightens the exercise books, which are already straight. \"Every spring somebody on the mainland does a sum and suggests ferrying them across every morning. Fifty minutes each way, five-year-olds, in February.\""),
      D("\"So every spring I make sure this school is the best one they've got. That's why the club. That's why everything.\""),
      LEARN("dorrit_fear")], { when: (s) => AFFD(s, "dorrit") >= 3 }),
    TOPIC("dorrit_secret", "\"Why face up? Really?\"", [
      N("She takes off her reading glasses, which you've never seen her do, and folds them."),
      D("\"At sixteen I was disqualified from a junior final. For marking my sleeves. A dot of pencil on the corners of the good cards, so I'd know when I'd drawn one.\""),
      D("\"I'd have won anyway. That's the stupid part. I was the best player in the room and I didn't trust it.\" The red pencil turns in her fingers. \"I haven't played a ranked game since. And every child in my club plays face up, so none of them ever has to wonder whether they could have won honestly.\""),
      LEARN("dorrit_secret"), AFF("dorrit", 3, "Asked her the real reason"), { flag: "t8_dorrit_secret" },
      NOTE("dorrit", "Was disqualified at sixteen for marking her sleeves. It's why every child in her club plays face up.")],
      { when: (s) => AFFD(s, "dorrit") >= 5 && V(s, "tut_n") >= 4 }),
    TOPIC("dorrit_deck", "\"Do you still play, Ms. Ames?\"", [
      D("\"Lesson Plan. Class Creatures and Magic Arts. Lesson in the Arts four times, Crum the class pet, and four Tobis, because four average students add up.\""),
      D("\"I explain every move out loud while I play. Adults find it insulting. I still win.\""),
      DECK("dorrit"), LEARN("dorrit_deck")]),
  ],
  chat: [
    "\"Seven out of ten. The three is for the shouting.\"",
    "\"You don't teach a child a game. You teach them to lose one, and then the game teaches itself.\"",
    { t: "\"Lemon drops are the only reason I've survived nine years. Don't tell the children; they'll want a cut.\"", learn: LEARN("dorrit_like_4") },
    { t: "\"Phones at the table get confiscated. Even yours. Especially yours.\"", learn: LEARN("dorrit_dislike_3") },
    "\"And why?\""],
  bye: "\"I'll leave you to your marking, Ms. Ames.\""
});
GIFT("dorrit", { love: {
    pencil: [5, ["\"A pencil.\" She tests the point on her thumb. \"A GOOD pencil. You've been watching me.\"", "It goes behind the other ear at once. She now has two. It suits her."]],
    star: [2, ["\"A gold star.\" She looks at it, then at you. \"I shall award this to somebody who has earned it. Possibly Nell, which will confuse her enormously.\""]] },
  hate: { die: [0, ["\"Dice.\" A tight little smile. \"I teach a game that's about thinking, and you bring me luck in a cube. Two out of ten. The two is for the thought.\""]] } });
CARDS("dorrit", {
  tiers: { low: ["\"Thank you. Neat, clean, sleeved. Seven out of ten.\""], mid: ["\"A lovely copy. Nine. The one is for not warning me first.\""],
    high: ["\"Ten.\" She says it very quietly, as if it might be overheard and quoted."], top: ["\"I don't have a mark for this. I'll have to invent one.\""] },
  key: { "Lesson in the Arts": "\"Lesson in the Arts. Cheap, repeatable, and it teaches. My favorite kind of card.\"", "Crum, the Class Pet": "\"Crum! The class pet. Always somehow still alive at the end. Like me in June.\"",
    "Tobi, the Average Student": "\"Tobi. Average on his own. Four of him add up. That's a lesson, by the way, not a card.\"" },
  hero: { "Jenny, the Class Fairy": "\"Jenny. The class fairy. I always wanted one. I got Leo.\"" },
});
DUEL("dorrit", { need: 2, yes: "\"A game. Fine. I'll explain every move as I make it. You'll find that annoying. Good.\"", no: "\"Not now. Marking. Twenty-two essays on 'My Favorite Fish'. Eleven are about Leo's goldfish.\"",
  win: "\"Well played. I'd give that a nine. The one is for gloating, which you were about to do.\"", lose: "\"And that's why you count your Abilities before you attack. Write that down.\"" });
SMALL("dorrit", { card: ["\"Confiscated. Leo was trading it for a biscuit. It's yours now; you can't be bribed with biscuits. Probably.\""], coins: ["\"Helper's fund. It's a biscuit tin. Don't argue.\""], thing: ["\"Lost property. Nobody has claimed it in a month. That makes it a prize.\""] });

})(defineWorld, defineScene);
