<script>/* 96-outer.js */
// AUSSENKÜSTE (Runde 7, Agent „Werft“): neue Figuren an Cove Path, Sandpiper Spit, Saltings, Honey Hollow und auf der Mole, dazu die
// gemeinsamen Bausteine für 96-shipyard.js (STORY.werft; diese Datei lädt vorher). Bibel: cast.CAST.<id> (pa-data.json), Decks
// decks.DECKS.<id> (public/campaign/decks/academy_<id>.txt), Sprites tools/town-sprites-werft.js.
//   Jory Penhallow (Hobs jüngerer Bruder, Blue Boatshed): „Boat hire. No boats.“ Schlüssel zum Bootsschuppen, Versöhnung mit Hob.
//   Maud Pengelly (Vogelwartin, flüstert immer): Spit am Morgen, Vogelhütte am Nachmittag; der neue Vogel des Spit.
//   Edda Vossberg (Imkerin) und ihr Neffe Finnian Roe (heimlich allergisch): Bienenkönigin für Trixies Gewächshaus-Stock.
//   Odhran Vail (Angler auf der Mole, nie einen Fisch): Glückshaken (Trinket lucky_hook, sprites-trinkets.js; noch nicht erhältlich).
//   Wohnsitze (STORY.homes) dieser Figuren und der neun Inselfiguren, die bisher nur in der Bibel stehen (Senna, Morwenna, Ilse,
//   Halvard, Greer, Runa, Cormac, Linnea, Barnaby: Eintrag ohne Heimplatz, Haus bleibt offen; Szenen fehlen noch).
// ABLÄUFE (Flags):
//   Schlüssel: jw_key_hunt (Jory fragt) → Hob gibt den Hinweis (jw_hob_hint, Thema in Hobs Gespräch eingehängt) → Brunnen am Cove
//     Path (Stelle „The old well“): Gegenstand „Boat Bay Key“ + Agnes' Pinta-Karte mit ihrer Schrift auf der Rückseite (jw_key) →
//     Jory liest sie (jw_jory_read) → Hob kommt abends hinauf (jw_hob_coming) → Szene im Bootsschuppen (jw_reconciled).
//     Belohnung: „Reunion“ von Hob + eine Karte von Jory (QUEST). Bootsverleih mit Agnes' Booten → vorgemerkt (Dunstan müsste sie
//     richten: Var ws_hire_note).
//   Vogel: spit_bird_told (setzt Mauds Brett-Job, Agent „Brett“; Rückfall: Maud erzählt es selbst ab Tag 14 und Zuneigung 3) →
//     Stelle an den Gezeitentümpeln des Spit (Dämmerung, kein Regen/Sturm/Nebel; der erste Versuch zeigt nur Strandläufer) →
//     PPDex.mark("bird", "spoonbill_sandpiper"), ws_spoonbill_seen, Karte (QUEST) → Hedda reagiert in ihrer nächsten
//     Gesprächsszene (eingehängt in talk_hedda_*, ws_hedda_spoonbill; Zuneigung, eigene Zeilen).
//   Königin: Trixie erzählt vom Schwarm (eingehängt in talk_trixie_*, ws_trixie_swarm) → Edda leiht die Königin (Gegenstand
//     „Queen Cage“, ws_queen_out) → Gewächshaus-Stelle (ws_queen_lent, Var ws_queen_day) → frühestens sieben Tage später
//     zurückholen (ws_queen_back, PPDex.mark("bug", "bee_queen", { g: true })) → Edda (ws_queen_home, QUEST-Karte).
//   Finnian: Geheimnis ab Zuneigung 4 (ws_finn_secret, Var ws_finn_day) → frühestens am nächsten Tag „Are you ready to tell Edda?“
//   (ws_finn_told) → Eddas Antwort (ws_edda_knew).
//   Odhran: Geheimnis ab Zuneigung 5 (ws_odhran_bait); Quest „The First Fish“ (falsches Köderrezept, Glückshaken) vorgemerkt.
// Neue Gegenstände: Boat Bay Key, Queen Cage (sprites-items.js); Trinket Lucky Hook (sprites-trinkets.js); Käfer bee_queen
//   (sprites-bugs.js, story: true); Vogel spoonbill_sandpiper (sprites-birds.js, find "maud").
(function (world, scene) {
const W = STORY.world, L = W.locations, T = STORY.town8;
const { F, NF, ME, O, UP, DOWN, TOPIC, TALK, GIFT, CARDS, DUEL, SMALL, HAS, GET, TAKE, AFFD, DOW, SUN, SAT, WED, H, AND, OR, NOT, WDAYS, PUT, OUTSIDE } = T;
const say = (id) => (text, o) => Object.assign({ say: id, text }, o || {});
const N = (text, o) => Object.assign({ text }, o || {});
const AFF_ = (id, n) => (s) => AFFD(s, id) >= n;
const RW = STORY.reward;
const DAYS = (k, n) => (s) => (s.day || 0) >= (((s.vars || {})[k] || 0) + n);
const WX = (...t) => (s) => { try { return !!(STORY.weather && STORY.weather.is && STORY.weather.is(s, ...t)); } catch (e) { return false; } };
// Regnet es (laut Wetterplan) innerhalb der nächsten n Minuten?
const RAINBY = (s, n) => { try { for (let m = 60; m <= n + 59; m += 60) if (["rain", "storm", "hail", "snow"].includes(STORY.weather.at(s.day, s.minutes + Math.min(m, n)))) return true; } catch (e) {} return false; };
const WET = (s) => { try { return !!(STORY.weather && STORY.weather.wet && STORY.weather.wet(s)); } catch (e) { return false; } };
const VIEW = { bg: "@view", when: OUTSIDE };

// ═══════════ Gemeinsame Bausteine (auch für 96-shipyard.js) ═══════════
const WK = STORY.werft = STORY.werft || {};
// Figur anmelden: Personen-Fenster, Bezeichnung vor dem Kennenlernen, Pixel-Sprite, Sprecher (W.cast, an Ort und Stelle ergänzt)
WK.reg = (id, o) => {
  if (typeof DATA !== "undefined") {
    DATA.px = DATA.px || []; if (DATA.px.indexOf(id) < 0) DATA.px.push(id);
    DATA.people = DATA.people || {}; if (!DATA.people[id]) DATA.people[id] = { name: o.name, first: o.first, romance: false, deck: o.deck ? { name: o.deck, heroes: o.heroes, key: [] } : null, bonds: [] };
    DATA.alias = DATA.alias || {}; if (!DATA.alias[id]) DATA.alias[id] = o.alias;
  }
  W.cast = W.cast || {}; if (!W.cast[id]) W.cast[id] = { name: o.first, portrait: id, sprite: id, color: o.color };
};
// Thema in das Gespräch einer bestehenden Stadtfigur einhängen (talk_<id>_day2 aus T.TALK): vor „Bye“ in die Themenauswahl, und
// das Menü bleibt offen, solange das Thema gilt (TALK prüft sonst nur die eigenen Themen)
WK.topic = (id, top) => {
  const sc = STORY.scenes["talk_" + id + "_day2"]; if (!sc || !Array.isArray(sc.steps)) { console.warn("[werft] keine Gesprächsszene für", id); return; }
  const st = sc.steps, ch = st.find(x => x && Array.isArray(x.choice) && x.choice.some(o => o && o.goto === "small"));
  if (!ch) { console.warn("[werft] kein Themenmenü bei", id); return; }
  ch.choice.splice(ch.choice.length - 1, 0, top);
  const i = st.findIndex(x => x && x.label === "menu"), g = st[i + 1];
  if (g && g.jump === "small" && typeof g.when === "function") { const old = g.when; g.when = (s) => old(s) && !(top.when ? !!top.when(s) : true); }
};
// Eine Szene in die Gesprächsszenen einer Figur (talk_<id>_<stufe>, 93-talk-g*.js) einhängen: gleich nach der Ansicht und nach der
// Wiederholungsmarke „again“; die Bedingung sorgt dafür, dass sie nur einmal läuft
const CAP = (t) => t.charAt(0).toUpperCase() + t.slice(1);
WK.inject = (id, when, sceneId) => {
  const st0 = { when, scene: sceneId };
  for (const [k, sc] of Object.entries(STORY.scenes)) {
    if (k.indexOf("talk_" + id + "_") !== 0 || !sc || !Array.isArray(sc.steps) || sc._werft && sc._werft[sceneId]) continue;
    const st = sc.steps, a = st.findIndex(x => x && x.label === "again");
    if (a >= 0) st.splice(a + 1, 0, st0);
    st.splice(st[0] && st[0].bg !== undefined ? 1 : 0, 0, st0);
    sc._werft = Object.assign(sc._werft || {}, { [sceneId]: true });
  }
};
// Stellen auf der Karte (blinkendes Karo): { id, label, map, tx, ty, lid, scene, when(s) }
WK.spots = WK.spots || [];
WK.spot = (sp) => WK.spots.push(sp);
if (typeof window !== "undefined" && !WK._prov) {
  WK._prov = true;
  window.ppSpotProviders = window.ppSpotProviders || [];
  window.ppSpotProviders.push(() => {
    if (typeof S === "undefined" || !S) return [];
    const out = [];
    for (const p of WK.spots) { try { if (p.when(S)) out.push({ id: "werft_" + p.id, label: p.label, map: p.map, tx: p.tx, ty: p.ty, lid: p.lid, action: { id: "werft_" + p.id, scene: p.scene } }); } catch (e) {} }
    return out;
  });
}
// Name im Erzähltext: Vorname, wenn Rowan die Figur kennt, sonst die Bezeichnung (wie 93-talk-g3.js NM_)
WK.nm = (s, id) => {
  if ((s.flags || {})["met_" + id]) return ((W.cast[id] && W.cast[id].name) || id).replace(/^The /, "the ");
  const al = typeof DATA !== "undefined" && DATA.alias && DATA.alias[id];
  return al ? "the " + al.charAt(0).toLowerCase() + al.slice(1) : "somebody";
};
WK.Nm = (s, id) => { const t = WK.nm(s, id); return t.charAt(0).toUpperCase() + t.slice(1); };
WK.mark = (kind, id, extra) => ({ run: () => { try { if (typeof window !== "undefined" && window.PPDex) window.PPDex.mark(kind, id, extra); } catch (e) {} } });
Object.assign(WK, { N, say, AFF_, DAYS, WX, WET, VIEW });

// ═══════════ Figuren ═══════════
WK.reg("jory", { name: "Jory Penhallow", first: "Jory", alias: "Old man by a BOAT HIRE sign", color: "#6cc0ff", deck: "Locked Shed", heroes: ["Von Pixmarck, the Iron Chancellor", "Boris, the Guardian of Blackport", "Stellan, the Calm Cat"] });
WK.reg("maud", { name: "Maud Pengelly", first: "Maud", alias: "Whispering woman with binoculars", color: "#7ee081" });
WK.reg("edda", { name: "Edda Vossberg", first: "Edda", alias: "Beekeeper in a veiled hat", color: "#ffe14d", deck: "Royal Jelly", heroes: ["Barker, the Monster Tamer", "Ingo, Investor of Evil", "Bubbles, the Bouncy Bunny"] });
WK.reg("finnian", { name: "Finnian Roe", first: "Finnian", alias: "Red-haired lad in leather gloves", color: "#f2a65a", deck: "Good Boys", heroes: ["Alice, the Puppeteer Girl", "Barker, the Monster Tamer", "Nero Zira, the Mastermind"] });
WK.reg("odhran", { name: "Odhran Vail", first: "Odhran", alias: "Old angler on the breakwater", color: "#8fe3d6", deck: "The Long Wait", heroes: ["Teppes, the Deepsea Vampire", "Maya, the Nature Fairy", "Kit, the Shark Researcher"] });

// Duelldecks (Karten schenken, Herausfordern) und Spielstärke (Bibel duel.skill); Maud spielt nicht
const CG = STORY.cardGift || {}, DP = STORY.duelPrize || {};
const DECKS = {
  jory: { h: ["Von Pixmarck, the Iron Chancellor", "Boris, the Guardian of Blackport", "Stellan, the Calm Cat"], a: ["Diplomacy", "Leadership", "Support Magic", "Toughness", "Wealth", "Fighting"],
    m: ["Anti-Magnetic Armor", "Brilliant Idea", "Doomed Town Guard", "Front Soldier", "Haste", "Inconspicuous Lawn Gnome", "Informant", "Mimic", "Pinaxolotl", "Shield of Death", "Shield of Life", "Shroomasaur", "Spearman", "Spider Silk Bridge", "Spiky Armor", "Stoneskin", "Strong Shield", "Summoning Circle", "The Great Wall of Deri", "Treasure Chest", "Weapon Collecting Wight"],
    p: [], k: ["Von Pixmarck, the Iron Chancellor", "Boris, the Guardian of Blackport", "Stellan, the Calm Cat", "Spearman"] },
  edda: { h: ["Barker, the Monster Tamer", "Ingo, Investor of Evil", "Bubbles, the Bouncy Bunny"], a: ["Summoning Magic", "Toughness", "Friendship", "Training", "Wealth"],
    m: ["Bomblebee", "Book of Doom", "Cute Cheese", "Divine Gift of the Guardian", "Drill Sergeant", "Hive's Crown", "Lamenting Knight", "Magnetic Glove", "Moonlight Butterfly", "Psychic Scout", "Sparkfly Architect", "Sparkfly Attendant", "Sparkfly Queen", "Sparkfly Worker", "Summoning Circle", "Time Bomblebee", "Wheels", "Wise Village Elder"],
    p: [], k: ["Sparkfly Queen", "Hive's Crown", "Bubbles, the Bouncy Bunny", "Barker, the Monster Tamer"] },
  finnian: { h: ["Alice, the Puppeteer Girl", "Barker, the Monster Tamer", "Nero Zira, the Mastermind"], a: ["Fighting", "Summoning Magic", "Destruction Magic", "Inventing", "Training"],
    m: ["Attack", "Cute Cheese", "Divine Gift of the Guardian", "Drill Sergeant", "Enhanced Guard Dog", "Heavy Hit", "Loyal Beagle", "Loyal Bone Dog", "Loyal Hountriever", "Loyal Labradoodle", "Loyal Pinpom", "Loyal Rottweiler", "Loyal Shepherd", "Loyal Terrier", "Summoning Circle", "Treasure Chest", "Wheels"],
    p: [], k: ["Loyal Pinpom", "Barker, the Monster Tamer", "Nero Zira, the Mastermind", "Alice, the Puppeteer Girl"] },
  odhran: { h: ["Teppes, the Deepsea Vampire", "Maya, the Nature Fairy", "Kit, the Shark Researcher"], a: ["Summoning Magic", "Toughness", "Creativity", "Friendship", "Necromancy"],
    m: ["Angler Angel", "Cute Cheese", "Dark Deepsea God", "Deepsea Bats", "Deepsea Encounter", "Deepsea Jack O' Lantern", "Deepsea Mummy", "Deepsea Primordium", "Deepsea Reaper", "Deepsea Siren", "Deepsea Stein", "Deepsea Werewolf", "Deepsea Witch", "Deepsea Zombie", "Divine Gift of the Guardian", "Infected Squirrel", "Lamenting Knight", "Summoning Circle", "Teal Fishing Rod", "Treasure Chest"],
    p: [], k: ["Dark Deepsea God", "Deepsea Siren", "Deepsea Stein", "Lamenting Knight"] },
};
WK.DECKS = DECKS;
if (CG.addDeck) for (const [id, d] of Object.entries(DECKS)) CG.addDeck(id, d);
if (DP.skill) Object.assign(DP.skill, { jory: 3, edda: 5, finnian: 3, odhran: 2 });
if (DP.backType) Object.assign(DP.backType, { jory: "proud", edda: "friendly", finnian: "keen", odhran: "friendly" });
if (DP.scene) for (const id of Object.keys(DECKS)) DP.scene(id);              // Tischpreis-Szenen dprize_<id> (49-card-gifts.js legt sie nur für den Cast von damals an)

// ── Plätze (Bibel schedule) ──
const DAWN = H("05:30", "10:00");
PUT("jory", "w_cove_boatshed", ["cove_path", 22, 38], AND(NOT(WDAYS(SUN)), H("08:00", "17:00")));          // neben dem Schild BOAT HIRE
PUT("jory", "w_graveyard", ["church_hill", 21, 17], AND(WDAYS(SUN), H("10:00", "11:30")));                     // sonntags bei Agnes' Stein
PUT("jory", "w_cove_boatshed", ["cove_path", 22, 38], AND(WDAYS(SUN), H("13:00", "17:00")));
PUT("maud", "w_spit_wreck", ["spit", 11, 29], AND(DAWN, NOT(WX("storm"))));                                   // am Möwenpfahl des Spit
PUT("maud", "w_bird_hide", ["saltings__0", 8, 6], H("14:00", "18:30"));                                       // in der Vogelhütte
PUT("edda", "w_beekeeper", ["honey_hollow", 44, 21], AND(NOT(WET), OR(H("07:00", "12:00"), H("14:00", "18:00"))));   // bei den Stöcken
PUT("edda", "w_beekeeper", ["honey_hollow__0", 8, 5], AND(WET, H("08:00", "18:00")));                          // Regen: Bienen und Edda daheim
PUT("finnian", "w_beekeeper", ["honey_hollow__0", 5, 5], H("09:00", "13:00"));                                 // Gläser, Etiketten, Bücher
PUT("finnian", "w_beekeeper", ["honey_hollow", 28, 24], AND(NOT(WET), H("14:00", "17:00")));                   // am Brunnen, weit weg von den Stöcken
PUT("finnian", "w_gate_hill", ["harbor_road", 49, 31], H("21:00", "24:00"));                                    // Nachtfahrer des Inselkarrens (96-travel.js), wartet auf dem Gate Hill
PUT("odhran", "w_breakwater_end", ["breakwater", 44, 28], AND(H("05:30", "11:30"), NOT(WX("storm"))));         // am Ende der Mole

// ═══════════ Jory Penhallow, Blue Boatshed ═══════════
{ const Jo = say("jory"), Hb = say("hob");
TALK("jory", {
  meet: [
    N("Beside a blue shed above the cove stands a hand-painted sign: BOAT HIRE. Under it, on an upturned crate, sits an old man with a white mustache, a red wool cap and a ledger open on his knee. He looks like Hob Penhallow, if somebody had taken all the stories out."),
    Jo("\"Boat hire. Two coins an hour.\" A pause, exactly long enough. \"No boats.\"", { alias: "Old man by a BOAT HIRE sign" }),
    Jo("\"Jory. Penhallow.\" He writes something in the ledger. It might be you. \"Before you ask: yes. The other one. No, I don't.\""),
    LEARN("jory_2", "jory_1"), MET("jory", "Jory Penhallow")],
  hello: [
    { w: F("jw_reconciled"), n: "Jory is on his crate with the ledger, and for once the shed door behind him stands open.", t: "\"Ah. The one with the key. Sit, if you like. Hob says you're to be given tea. I'm considering it.\"" },
    { w: (s) => DOW(s) === SUN, n: "Jory has his good jacket on, which means he has been up the hill to the churchyard.", t: "\"Sunday. I go and tell her the tides. Somebody should.\"" },
    { n: "Jory turns a page of the ledger without looking up.", t: "\"Two boats past the cove this morning. Neither of them stopped. Can't blame them.\"" }],
  topics: [
    TOPIC("jory_hire", "\"Why a boat hire sign, if there are no boats?\"", [
      Jo("\"There are boats.\" He nods at the shed behind him, at the back of it, where a pair of double doors face the water. A padlock the size of a fist hangs on a chain gone orange with rust. \"In there. Two. My mother's.\""),
      Jo("\"Locked since the wake. Nineteen years.\" He pats his jacket, at the place where a key would hang on a hook, and finds nothing there, again."),
      LEARN("jory_2", "jory_habit"), { flag: "t8_jory_bay_seen" }]),
    TOPIC("jory_ledger", "\"What do you write in the ledger?\"", [
      Jo("\"Every boat that passes the cove. Name, if she has one. Time. Weather. What she's carrying, if I can see.\""),
      N("He tips the book so you can see the first page. The hand there is different, big and looping, a boy's hand: 3 June. MOM'S GIG. 6 MACKEREL. RAIN. HOB P. AGED 12."),
      Jo("\"Hob started it. I kept it.\" He turns the page back before you can read more. \"Hob tells the stories. I keep the receipts.\""),
      { choice: [
        O("\"Every boat for fifty years? That's a whole history of the island.\"", [Jo("\"It is.\" Something in his face eases by a degree. \"Nobody's ever called it that. They call it a ledger.\""), LEARN("jory_5", "jory_like_2"), UP("jory", "Called the ledger a history")]),
        O("\"Doesn't it get boring?\"", [Jo("\"Yes.\" He writes down a gull. \"That's not the point of it.\""), LEARN("jory_5")])] }]),
    TOPIC("jory_hob", "\"You're Hob's brother, aren't you?\"", [
      Jo("\"I'm Jory.\" Very level. \"Hob's the one who's my brother. Seven years older and forty percent made up.\""),
      Jo("\"We don't talk. He walks round by the harbor wall, I walk round by the chapel. It's a small island. We manage.\""),
      { choice: [
        O("\"What happened between you two?\"", [Jo("\"A game of cards.\" He looks out at the water for a long time. \"That's all you get today.\""), LEARN("jory_1")]),
        O("\"He talks about the sea like it owes him money. You're nothing like him.\"", [Jo("\"Good.\" But he looks, for a second, as if somebody had pressed on a bruise. \"...Good.\""), LEARN("jory_dislike_3"), DOWN("jory", "Compared me to Hob")])] }]),
    TOPIC("jory_mother", "\"Tell me about your mother.\"", [
      Jo("\"Agnes Penhallow. Kept the lamp on the old pier, forty years, till the council put in an electric one. Built like a bollard. Laughed like one falling over.\""),
      Jo("\"Played cards like a pirate. Cheated at Snap. Never at the real game. At the real game she just won.\""),
      Jo("\"Her stone's up at St. Brannoc's. Ezekiel keeps it tidy. Tells me when Hob's been. As if I'd asked.\""),
      LEARN("jory_4"), UP("jory", "Asked about my mother"), NOTE("jory", "His mother, Agnes Penhallow, kept the lamp on the old pier. Her two boats are padlocked in his boat bay.")], { when: F("t8_jory_hire") }),
    TOPIC("jory_key", "\"Where's the key to the boat bay?\"", [
      Jo("\"Hid it.\" He says it the way other people say 'lost it'. \"The night of the wake. Didn't want anybody in there. Didn't want me in there.\""),
      Jo("\"Can't remember where.\" Another pause. \"That's a lie. I remember where I put it. I don't remember where I put that.\""),
      Jo("\"Somewhere a Penhallow would put a thing. Hob would know. Hob always knew where I hid things. Found every biscuit I ever had.\""),
      { choice: [
        O("\"Do you want me to find it?\"", [Jo("\"...I'd not stop you.\" From Jory, it is practically a written invitation."), { flag: "jw_key_hunt" }, NOTE("jory", "Hid the key to the boat bay the night of his mother's wake. Says Hob would know where.")]),
        O("\"Maybe some things should stay locked.\"", [Jo("\"Maybe.\" He doesn't sound as if he believes it. \"Come back if you change your mind. I'll not have moved.\"")])] }],
      { when: (s) => !!(s.flags || {}).t8_jory_hire && AFFD(s, "jory") >= 2 && !(s.flags || {}).jw_key_hunt, noEcho: false }),
    TOPIC("jory_hunt_again", "\"About the key. I'll look for it.\"", [
      Jo("\"Suit yourself.\" He turns a page. \"Ask the old pirate. He'll know. He'll pretend he doesn't.\""), { flag: "jw_key_hunt" }],
      { when: (s) => !!(s.flags || {}).t8_jory_key && !(s.flags || {}).jw_key_hunt }),
    TOPIC("jory_card", "Show him what was in the tin.", [
      N("You hold out the card from the well: Pinta, the Singing Ship, with its corners gone soft. Jory doesn't take it. He knows exactly what it is."),
      Jo("\"That's the card that beat me.\" Very quiet. \"Out of his deck. On the last turn. In front of her coffin.\" He swallows. \"I threw it in the tin with the key. I'd not touch it.\""),
      ME("\"Turn it over.\""),
      N("He does, because you are holding it out and will not stop. On the back, in big looping pencil, in a hand you have never seen and he clearly has:"),
      N("FOR MY JORY, WHO NEVER CHECKS HIS BROTHER'S DECK. I PUT IT IN THIS MORNING. HA! LOVE, MOM."),
      N("Jory reads it twice. Then a third time, with his finger under the words, like a child. The gulls go on shouting. He doesn't."),
      Jo("\"Nineteen years.\" It comes out cracked. \"I called him a cheat over her coffin. And it was her. It was HER. Laughing.\" He puts a hand over his eyes. \"Course it was. Course it was her.\""),
      Jo("\"Go and tell him.\" He doesn't look up. \"He'll not come for me. He might come for you. Tell him... tell him the boats are still in there.\""),
      LEARN("jory_secret"), { flag: "jw_jory_read" }, AFF("jory", 3, "Brought me my mother's joke"),
      NOTE("jory", "Lost the wake game to 'Pinta, the Singing Ship' from Hob's deck and thought Hob palmed it. Their mother slipped it in as a joke.")],
      { when: (s) => !!(s.flags || {}).jw_key && !(s.flags || {}).jw_jory_read, noEcho: true }),
    TOPIC("jory_deck", "\"Do you play?\"", [
      Jo("\"Walls. Guards and shields in front of every Hero. Nothing gets in.\" He closes the ledger. \"I never attack first. You'd be surprised how many people take that personally.\""),
      DECK("jory"), LEARN("jory_deck")]),
    TOPIC("jory_hire_later", "\"Will you hire out your mother's boats now?\"", [
      Jo("\"The gig's sound. The dinghy's sprung a plank. Dunstan built them both.\" He considers. \"I'll have to ask him. He'll say good wood takes time. He'll be right.\""),
      Jo("\"Give it a season. Then the sign stops lying.\""),
      { set: { ws_hire_note: 1 } }], { when: F("jw_reconciled") }),
  ],
  chat: [
    "\"Boat hire. Two coins an hour. No boats.\"",
    "\"Hob tells the stories. I keep the receipts.\"",
    "\"Wind's backing west. Write that down. I already have.\"",
    { t: "\"Saffron bun from De Wit's, if you're passing. Don't tell the baker it's for me. He'll put an extra one in and I'll have to be grateful.\"", learn: LEARN("jory_like_3") },
    { w: F("jw_reconciled"), t: "\"Forty percent, he says. Forty percent of Hob is about right. The other sixty I'm getting used to again.\"" }],
  bye: "\"See you, Jory.\""
});
GIFT("jory", { love: {
    key: [4, ["He turns the old key over twice, looking for his own initials scratched on the bow. They aren't there. \"Not mine. Good. I'll keep it anyway. A key ought to have somebody.\""]],
    pencil: [3, ["\"A pencil.\" He sharpens it on the spot with a penknife. \"Ledger's had a ballpoint in it since spring. Felt like a lie.\""]] },
  hate: { feather: [0, ["\"Gull feather.\" He holds it like a summons. \"Hob ties flies with these. Give it him.\""]] } });
CARDS("jory", {
  tiers: { low: ["\"Noted.\" He writes it down. \"In the ledger. Under 'received'.\""], mid: ["\"That's a sound card. Sound as a good keel.\""],
    high: ["\"...That's too good for an old man on a crate.\" He puts it away very carefully all the same."], top: ["He looks at it for a long time. \"Mother would have liked you. She'd have cheated you at Snap, but she'd have liked you.\""] },
  key: { "Von Pixmarck, the Iron Chancellor": "\"The Chancellor. Never lifts a hand. Sends the bill at the end of the day.\" A pause. \"My sort of man.\"", "Spearman": "\"Spearman. Stands at the door. Something of yours stirs, and he's had it.\"", "Shield of Death": "\"Hits back when you hit me. I'll not start it. I never start it.\"" },
  hero: { "Boris, the Guardian of Blackport": "\"Boris. Nothing leaves his side of the table. Not a card. Not a boat.\"", "Stellan, the Calm Cat": "\"Stellan. Sits still. Knock him and three more come out of the shed.\"" },
});
DUEL("jory", { need: 1, yes: "\"Sit, then. I'll not attack first. Don't take it personally.\"", no: "\"Not now. I've three boats to write down.\"",
  win: "\"Beaten fair.\" He writes it in the ledger. \"Fair's the word that matters.\"", lose: "\"Nothing got in. Nothing ever does. That's the trouble with it.\"" });
SMALL("jory", { card: ["\"Found it in the ledger, pressing a gull feather. Card, not feather. Yours.\""], coins: ["\"Boat hire refund. You never had a boat. Fair's fair.\""], thing: ["\"Washed up by the cove. I wrote it down. You can have it now.\""] });

// ── Hob: zwei Themen in sein Gespräch eingehängt (94-town-c.js bleibt unverändert) ──
WK.topic("hob", TOPIC("jw_hob_key", "\"Jory says you'd know where he hid the key to the boat bay.\"", [
  N("Hob takes the cold pipe out of his mouth. For a moment he doesn't say anything at all, which in Hob is like a ship running aground."),
  Hb("\"Jory.\" Like a word in a foreign language he used to speak. \"He's talking about me, is he.\""),
  Hb("\"He hid things down the old well by the cove path. Six years old. Biscuits in the bucket, bucket down the well, rope round the windlass. Thought nobody knew.\" A short laugh with no story in it. \"I knew. I put a biscuit back in, sometimes. Extra.\""),
  Hb("\"Rope'll be rotten now. Mind you don't go in after it.\" He puts the pipe back. \"Not that I care.\""),
  { choice: [
    O("\"You put biscuits back in. You care.\"", [Hb("\"Forty percent,\" Hob says gruffly, and turns away to a lantern that doesn't need mending."), UP("hob", "Saw through me about Jory")]),
    O("\"Thanks, Hob.\"", [Hb("\"Hmph.\"")])] },
  { flag: "jw_hob_hint" }, LEARN("jory_1")], { when: (s) => !!(s.flags || {}).jw_key_hunt && !(s.flags || {}).jw_hob_hint, noEcho: false }));
WK.topic("hob", TOPIC("jw_hob_come", "\"Jory found something. He wants you to come up to the boatshed.\"", [
  Hb("\"Does he.\" Hob doesn't look up from the lantern."),
  ME("\"The card from the wake. Pinta. Your mother wrote on the back of it.\""),
  N("You tell him what it says. Hob's hands stop. The lantern hangs from them, unlit, swinging a little."),
  Hb("\"'Never checks his brother's deck.'\" His voice has gone somewhere very far off. \"That morning she made me shuffle for her. Said her hands were bad. Her hands were never bad a day in her life.\""),
  Hb("\"Nineteen years he's thought I...\" He stops. Clears his throat. Nelson glitters, very blue. \"I'll come up. After the shop. Six-ish. Tell him nothing. I'll tell him myself.\""),
  { flag: "jw_hob_coming" }, AFF("hob", 2, "Brought word from Jory")], { when: (s) => !!(s.flags || {}).jw_jory_read && !(s.flags || {}).jw_hob_coming, noEcho: false }));

// ── Schlüsselsuche am Cove Path (Stellen) ──
const HUNT = (s) => !!(s.flags || {}).jw_key_hunt && !(s.flags || {}).jw_key;
WK.spot({ id: "jw_well", label: "The old well", map: "cove_path", tx: 13, ty: 15, lid: "w_cove_boatshed", scene: "jw_well", when: HUNT });
WK.spot({ id: "jw_fire", label: "The old fire ring", map: "cove_path", tx: 50, ty: 44, lid: "w_cove_boatshed", scene: "jw_fire", when: (s) => HUNT(s) && !(s.flags || {}).jw_fire });
WK.spot({ id: "jw_rack", label: "The drying rack", map: "cove_path", tx: 44, ty: 40, lid: "w_cove_boatshed", scene: "jw_rack", when: (s) => HUNT(s) && !(s.flags || {}).jw_rack });
scene("jw_fire", { steps: [VIEW,
  N("A ring of blackened stones on the sand. Penhallows might hide a thing here, if they wanted it found by the next tide."),
  N("You turn over every stone. Under the last one: a little drop of green sea glass, frosted soft. No key."),
  { item: "Sea Glass", n: 1 }, { flag: "jw_fire" },
  { when: (s) => !(s.flags || {}).jw_hob_hint, think: "Not here. Jory said Hob would know. Maybe I should stop turning over stones and ask him." },
  { when: (s) => !!(s.flags || {}).jw_hob_hint, think: "Not here. Somewhere a six-year-old would think was clever." }, { time: 15 }] });
scene("jw_rack", { steps: [VIEW,
  N("An old drying rack for nets, its poles gray and split. Something hangs from the top bar: a cork float, carved with a J. Hollow?"),
  N("It isn't hollow. It's a float. Somebody carved a J on it a long time ago and then nothing else happened to it for fifty years."),
  { flag: "jw_rack" }, { think: "Hob would know. Hob always knew where Jory hid things." }, { time: 10 }] });
scene("jw_well", { steps: [VIEW,
  N("An old stone well with a wooden windlass, half lost in the grass. The handle is stiff with salt. Far down, something pale catches the light."),
  { when: (s) => !(s.flags || {}).jw_hob_hint, think: "There's a rope down there, rotten through, and something at the end of it. Could be a bucket. Could be fifty years of nothing. I'd want a reason before I go hauling." },
  { when: (s) => !(s.flags || {}).jw_hob_hint, time: 5 },
  { when: (s) => !(s.flags || {}).jw_hob_hint, end: true },
  N("Biscuits in the bucket, bucket down the well. You lean on the windlass. It shrieks, gives, and turns. The rope holds for exactly as long as it takes, and then parts with a sigh just as the bucket clears the lip. You grab it."),
  N("Inside, under a nest of dead leaves and one very old biscuit, is a toffee tin wrapped in oilcloth. Inside the tin: an iron key on a blue tag, and a single Pixel Parties card, its corners gone soft."),
  N("Pinta, the Singing Ship. A Hero card, a laughing galleon with a choir on the deck. On the back, in big looping pencil, somebody has written something. It isn't yours to read first."),
  { item: "Boat Bay Key", n: 1 }, { flag: "jw_key" }, AFF("hob", 1, "Found Jory's tin"),
  { think: "Jory ought to see this before anybody." }, { time: 20 }] });

// ── Versöhnung im Bootsschuppen (Stelle im Raum, abends, wenn Hob kommt) ──
WK.spot({ id: "jw_bay", label: "The padlocked bay door", map: "cove_path__0", tx: 11, ty: 4, lid: "w_cove_boatshed", scene: "jw_bay",
  when: (s) => !!(s.flags || {}).jw_hob_coming && !(s.flags || {}).jw_reconciled && s.minutes >= 1050 && s.minutes < 1260 });
scene("jw_bay", { steps: [
  N("The back wall of Jory's shed is mostly a pair of tall doors onto the water, chained and padlocked. Jory sits on a sawhorse in front of them with his hands on his knees. He has put on his good jacket."),
  Jo("\"He'll not come.\""),
  N("The latch at the front rattles. Hob has to duck under the lintel. He stops just inside, pipe in hand, as if he'd come in out of a storm and wasn't sure it was over."),
  Hb("\"Jory.\""), Jo("\"Hob.\""),
  N("For a while that is all either of them says. A gull walks across the roof. Nineteen years walk across it with it."),
  Hb("\"I didn't palm it.\""),
  Jo("\"I know. I know that now.\" Jory holds out the card. Hob takes it, reads the back, and laughs, a huge cracked bark of a laugh, and then he isn't laughing, and then he is again."),
  Hb("\"'HA!' She wrote HA. Course she did. She shuffled my deck with her bad hands that weren't bad.\""),
  Jo("\"I called you a cheat over her coffin.\""),
  Hb("\"You did. Loud, too. Ezekiel had to sit down.\" Hob wipes his good eye with the heel of his hand. \"Forty percent of that was fair. I did take the last biscuit at the wake.\""),
  N("Jory makes a sound that might be a laugh, nineteen years out of practice. Then he looks at you, and at the padlock."),
  Jo("\"Go on, then. You found it.\""),
  N("The key goes in stiff and turns sweet. The chain falls in a heap. Together the brothers haul the doors open, and the evening comes in off the water onto two boats under dust sheets: a gig and a little dinghy, both painted the same blue as the shed."),
  Hb("\"There she is. There's Mom's gig.\" Hob puts a hand on the gunwale like a man greeting a horse."),
  Jo("\"Dinghy's sprung a plank. Dunstan'll have to see her.\" A pause. \"Dunstan built them both. He'll cry. He'll say it's the sawdust.\""),
  TAKE("Boat Bay Key"),
  Hb("\"Here.\" Hob digs in his oilskin and comes out with a card, warm from his pocket. \"Been carrying it since you came asking about the well. For when we got this far. Reunion. Daft, eh? I'm a daft old man.\""),
  RW.card(["Reunion"], { table: "QUEST", from: "hob" }),
  Jo("\"And from me.\" Jory's card is wrapped in a page torn from the ledger. On the page: today's date, the weather, and YOU (ROWAN) OPENED THE BAY. \"Receipt.\""),
  RW.card(["Pinta, the Singing Ship", "The Master's Key", "Old Couple", "Reunion"], { table: "QUEST", from: "jory" }),
  { flag: "jw_reconciled" }, AFF("jory", 3, "Opened the bay and brought my brother"), AFF("hob", 3, "Brought me home to Jory"),
  LEARN("jory_secret"), NOTE("hob", "Made peace with his brother Jory after nineteen years, at the open boat bay."),
  NOTE("jory", "Opened the boat bay with Hob. Agnes's gig is sound; the dinghy needs Dunstan."),
  N("When you leave, the two of them are sitting on the gig's gunwale with the doors open, arguing about whether the tide was in or out at the wake. Neither of them is winning. Both of them seem to like it."),
  { time: 60 }] });
}

// ═══════════ Maud Pengelly, Vogelwartin ═══════════
{ const Mu = say("maud"), Hd = say("hedda");
const TOLD = (s) => !!(s.flags || {}).spit_bird_told;
TALK("maud", {
  meet: [
    N("A small woman in a khaki coat sits so still by the gull post that you nearly walk into her. A sun hat, binoculars, a pencil behind each ear. She doesn't look round."),
    Mu("\"Don't mind me,\" she whispers. \"Don't mind them either. Just walk slowly.\"", { alias: "Whispering woman with binoculars" }),
    N("Twenty yards off, a line of little gray waders runs along the edge of the waves like clockwork toys and doesn't mind either of you at all."),
    Mu("\"Maud Pengelly. I keep the bird count.\" Still a whisper. \"Seventeen sanderlings. And you, which makes eighteen of us.\""),
    LEARN("maud_1", "maud_3"), MET("maud", "Maud Pengelly")],
  hello: [
    { w: F("ws_maud_seen"), n: "Maud lowers her binoculars when she sees you, and for the first time ever her eyes are smiling before her mouth.", t: "\"Our friend,\" she whispers. \"Stand on this side. The light's better, and they've stopped minding you.\"" },
    { w: (s) => s.minutes >= 840, n: "Maud is in the hide with her notebook on her knee and a thermos lid of tea going cold beside her.", t: "\"Come in. Close the flap. Slowly. Good. There's a heron asleep on one leg. Don't wake him; he's had a day.\"" },
    { n: "Maud has her binoculars up. She raises one finger without lowering them: wait.", t: "\"...Turnstone. Good morning,\" she whispers, to you or the bird." }],
  topics: [
    TOPIC("maud_count", "\"How long have you kept the bird count?\"", [
      Mu("\"Thirty-four years. Every species, every morning, in pencil.\" She shows you a notebook so soft it bends like cloth. \"Pencil works in the rain. Ink lies.\""),
      { when: F("met_hedda"), say: "maud", text: "\"The girl from the Academy. Hedda. Her tally's better than mine.\" A whisper, but a fierce one. \"I've never said that about anybody. Don't tell her. She'd be unbearable. She'd be right.\"" },
      LEARN("maud_3", "maud_5"), UP("maud", "Asked about the count")]),
    TOPIC("maud_rope", "\"What's the rope across the shingle for?\"", [
      Mu("\"In spring it's the nesting ground. Eggs right on the stones. In autumn it's where the travelers sleep. Either way, you can't see them until you've stepped on them.\""),
      Mu("\"Every spring I put the rope back, and every autumn. Post by post. Same order. Thirty-four years. The posts have names.\" A pause. \"I won't tell you the names. You'd laugh. Everyone laughs at the third post.\""),
      { choice: [
        O("\"I won't laugh. What's the third post called?\"", [Mu("\"...Gerald.\" You don't laugh. It is very nearly the hardest thing you have ever done. Maud watches you not laughing, and nods, satisfied."), UP("maud", "Didn't laugh at Gerald")]),
        O("\"I'll walk round it. Promise.\"", [Mu("\"Good. That's all anybody needs to do. It's amazing how few do it.\"")])] },
      LEARN("maud_2")]),
    TOPIC("maud_hide", "\"Do you ever get bored, sitting here?\"", [
      Mu("\"I once sat eleven days in this hide for a bird that never came.\" She smiles to herself. \"Best eleven days of my life.\""),
      Mu("\"You don't wait for the bird. You wait so you're there. Different thing.\""),
      LEARN("maud_4")]),
    TOPIC("maud_loud", "\"WHAT ARE YOU LOOKING AT?\"", [
      N("Every bird within fifty yards leaves at once, with a sound like a sheet being shaken out. Maud doesn't move. She looks at the empty water for a long time."),
      Mu("\"Nothing,\" she whispers. \"Now.\""),
      LEARN("maud_dislike_1"), DOWN("maud", "Shouted at the birds")]),
    TOPIC("maud_spit", "\"Is there anything on the Spit nobody else has seen?\"", [
      N("Maud lowers her binoculars very slowly and looks at you, properly, for the first time."),
      Mu("\"...Two springs ago. First light, falling tide, by the pools on the seaward side.\" Barely a breath. \"A little red sandpiper with a bill like a spoon. Five thousand miles from where it ought to be.\""),
      Mu("\"I never told anybody. They'd not believe me. Or worse, they would, and they'd come with dogs and drones and loud voices.\""),
      Mu("\"If you go, go alone. Sit. Don't walk on the wet sand. And if you see it, it's ours. Yours and mine. Not the island's.\""),
      { flag: "spit_bird_told" }, LEARN("maud_secret"), AFF("maud", 2, "Trusted with the Spit's secret"),
      NOTE("maud", "Saw a spoon-billed sandpiper on the Spit two springs ago and told nobody. Tide pools, first light, falling tide.")],
      { when: (s) => !TOLD(s) && s.day >= 14 && AFFD(s, "maud") >= 3, noEcho: false }),
    TOPIC("maud_seen", "\"I saw it. The spoon-billed sandpiper.\"", [
      Mu("\"I know.\" A whisper so warm you can hear it smiling. \"I saw your footprints. Eleven of them, all on the dry sand. Then they stopped and sat down.\""),
      Mu("\"Thirty-four years, and now there's two of us.\" She writes something in the soft notebook, carefully, and doesn't show you. \"You'll tell Hedda you saw a bird. Not where. She'll understand. She's better than both of us.\""),
      AFF("maud", 2, "Kept the Spit's secret"), { flag: "ws_maud_seen" }], { when: (s) => !!(s.flags || {}).ws_spoonbill_seen && !(s.flags || {}).ws_maud_seen, noEcho: false }),
  ],
  chat: [
    { t: "\"Low tide at dawn. That's the whole secret. Everything else is patience.\"", learn: LEARN("maud_like_1") },
    "\"The birds were here first. We're the visitors with notebooks.\"",
    "\"Mind the rope. Mind the stones. Mind the ones you can't see.\"",
    { t: "\"Dogs off the lead on the Spit. I don't hate dogs. I hate what they're for, in May.\"", learn: LEARN("maud_dislike_2") },
    "\"Oatcakes. Always oatcakes in a hide. They don't rustle.\""],
  bye: "\"I'll walk slowly.\""
});
GIFT("maud", { love: {
    pencil: [4, ["\"A pencil stub.\" She tucks it behind her ear, beside the other two. \"Pencil works in the rain. Now I have three. That's practically a fortune.\""]],
    feather: [3, ["\"Herring gull, second winter.\" She doesn't even look twice. \"Thank you. I'll put it in the count. It counts.\""]] },
  hate: { token: [0, ["\"From the arcade.\" She holds it the way you'd hold a beetle on its back. \"It beeps, doesn't it. Things from there always beep.\""]] } });
CARDS("maud", {
  tiers: { low: ["\"A card. With a bird on it?\" She checks. \"No. Lovely anyway.\""], mid: ["\"I don't play. But this is a pretty thing. Thank you.\""],
    high: ["\"Too good for a woman who doesn't play.\" She keeps it anyway, in the notebook, flat as a pressed flower."], top: ["She looks at it a long while. \"I'll give it to Hedda one day, when she's old and I'm older.\""] },
});
SMALL("maud", { card: ["\"Somebody left it in the hide. A card, between the boards. Birds don't play.\""], coins: ["\"For Wilf's cart, going back. Put it toward it. And don't let him sing.\""], thing: ["\"Found on the tide line. It isn't a bird. You have it.\""] });
// Ortsfassung (T.placeTalk, 94-town-b.js): die Grundfassung spielt morgens am Möwenpfahl des Spit; nachmittags in der Vogelhütte ein eigenes Gespräch
STORY.talkHome.maud_day2 = ["w_spit_wreck"];
if (T.placeTalk) T.placeTalk("maud", "w_bird_hide", {
  intro: [N("In the hide on the saltings Maud sits on the bench with her notebook on her knee and a thermos lid of tea going cold beside her. Through the long slot in the boards the marsh is all silver channels and gray light.")],
  main: [
    Mu("\"Come in. Close the flap. Slowly. Good,\" she whispers. \"Afternoons the tide's off the saltings and the waders come in to feed. Mornings are the Spit. Afternoons are this.\""),
    N("She makes a tiny tick in the notebook without looking down."),
    Mu("\"Redshank, twelve.\" Still a whisper. \"Sit, if you like. The bench creaks at the left end. The birds know that creak. They don't mind it. They'd mind a new one.\""),
    { choice: [
      O("Lift the flap a little higher, so she can see better.", [
        N("Light floods the hide. Out on the mud forty heads come up at once, and the nearest redshank goes off along the channel, scolding."),
        Mu("\"...They can see us now,\" she whispers, not angry, only sorry. \"The slot's narrow on purpose. We see them; they don't see us. That's the whole hide.\""),
        N("She lowers the flap again, an inch at a time."),
        DOWN("maud", "Opened the flap of the hide")]),
      O("Sit down at the left end of the bench, very slowly, and say nothing.", [
        N("The bench creaks, exactly as promised. Out on the mud nothing so much as lifts its head."),
        N("After a long while she tilts the notebook toward you so you can see the page: dates, numbers, tiny drawings of beaks, all in pencil."),
        Mu("\"Good,\" she whispers. \"You sit like somebody who has done it before. Or who means to.\""),
        LEARN("maud_5"), AFF("maud", 2, "Sat still in the hide")]),
      O("Whisper: \"What are you counting today?\"", [
        ME("\"What are you counting today?\""),
        Mu("\"Everything that lands,\" she whispers. \"Redshank, dunlin, two curlew, and one heron who doesn't count, because he's asleep.\" A pause. \"He counts. I'm being unkind.\"")])] }],
  hello: [
    { w: F("ws_maud_seen"), n: "Maud shuffles along the bench to make room as you duck into the hide, without taking her eyes off the water.", t: "\"There you are,\" she whispers. \"Sit. The heron's back.\"" },
    { n: "Maud has her binoculars up. She raises one finger without lowering them: wait. Then a tick in the notebook.", t: "\"...Dunlin. Hello,\" she whispers, to you or to the bird." }]
});

// ── Der neue Vogel: Gezeitentümpel des Spit in der Morgendämmerung ──
const DAWNWX = (s) => s.minutes >= 330 && s.minutes < 480 && !WX("rain", "storm", "fog")(s);
const SPOON = (s) => TOLD(s) && !(s.flags || {}).ws_spoonbill_seen;
WK.spot({ id: "ws_pools", label: "Sit by the tide pools", map: "spit", tx: 12, ty: 38, lid: "w_spit_wreck", scene: "ws_pools", when: (s) => SPOON(s) && DAWNWX(s) });
scene("ws_pools", { steps: [VIEW,
  N("The pools on the seaward side of the Spit, first light, the tide falling away and leaving the sand shining. You find a dry rock, sit, and make yourself as small and boring as a rock."),
  { when: (s) => !!((s.vars || {}).ws_pool_tries), jump: "seen" },
  N("Dunlins come, a whole gray handful, and run about your feet as if you were furniture. A turnstone flips a pebble. A gull eats something you'd rather not know about. No red. No spoon."),
  { think: "Maud waited eleven days once. I can come back tomorrow." },
  { add: { ws_pool_tries: 1 } }, { time: 45 }, { end: true },
  { label: "seen" },
  N("The dunlins come, as they did before. Then, among them, one that isn't. Smaller. Brick red on the head and breast, like it has been rusting gently. It turns, and you see the bill: black, and at the very tip, flattened out into a tiny spoon."),
  N("It sweeps the spoon through the shallow water, side to side, like somebody looking for a lost earring. It walks to within a yard of your boot. It looks at you with one dark eye. It does not care about you at all, and that is the best thing that has ever happened to you."),
  N("Then a wave comes in too far, and the whole flock lifts and wheels and goes, and you can't tell any more which one it was."),
  WK.mark("bird", "spoonbill_sandpiper"), { flag: "ws_spoonbill_seen" },
  { think: "Spoon-billed Sandpiper. In the count. In MY count. Hedda is going to explode." },
  RW.card(["Bird", "Cute Bird", "Swift Eagle Warrior", "Robird", "Angelfeather Arrow"], { table: "QUEST" }),
  { time: 60 }] });

// ── Heddas Reaktion (eingehängt in talk_hedda_*) ──
scene("werft_hedda_bird", { steps: [
  ME("\"Hedda. I saw a bird. A sandpiper, brick red, with a bill like a little spoon.\""),
  Hd("\"No you didn't.\" Instantly. \"Spoon-billed sandpipers are critically endangered and breed in Chukotka. CHUKOTKA. That's the other side of the WORLD.\""),
  N("You describe it: the sweep of the bill through the water, the red, the dunlins. Hedda's face goes through disbelief, fury and something that looks almost like grief, very fast."),
  Hd("\"...That's a spoon-billed sandpiper.\" Very small. \"You saw a spoon-billed sandpiper. And I've been out LOOKING, every week, since I got here.\""),
  { choice: [
    { text: "\"I promised the person who told me I wouldn't say where.\"", steps: [
      ME("\"I promised the person who told me I wouldn't say where.\""),
      Hd("\"Good.\" She says it through her teeth. \"That's exactly right. That's what you DO. I hate that it's right.\""),
      N("She takes out her tally book, finds a new page, and writes at the top, in capitals: SPOON-BILLED SANDPIPER. Then, smaller: seen by Rowan. Confirmed by me, because I believe him. Then she underlines it twice."),
      Hd("\"That's the first bird in this book I didn't see myself. Don't let it go to your head. It's a very good bird.\""),
      AFF("hedda", 3, "Saw a spoon-billed sandpiper and kept the secret")] },
    { text: "\"Maud told me where. On the Spit, the seaward side, at first light.\"", steps: [
      ME("\"Maud told me where. On the Spit, the seaward side, at first light.\""),
      Hd("\"MAUD told you?\" Hedda goes white, then red. \"Maud Pengelly told you a secret, and you're telling me.\" She shuts her tally book with a snap. \"Don't. Don't do that. Not with her.\""),
      Hd("\"...But thank you for telling me you saw it. That part I'm glad of.\""),
      AFF("hedda", 1, "Told me about the spoon-billed sandpiper"), AFF("maud", -2, "Told Hedda where the bird was")] }] },
  { flag: "ws_hedda_spoonbill" }, { time: 4 }] });
WK.inject("hedda", (s) => !!(s.flags || {}).met_hedda && !!(s.flags || {}).ws_spoonbill_seen && !(s.flags || {}).ws_hedda_spoonbill, "werft_hedda_bird");
}

// ═══════════ Edda Vossberg und Finnian Roe, Honey Hollow ═══════════
{ const Ed = say("edda"), Fi = say("finnian"), Tx = say("trixie");
const STORM5 = (s) => { try { const d = STORY.herd && STORY.herd.since ? STORY.herd.since(s) : -1; return d >= 0 && d < 5; } catch (e) { return false; } };
TALK("edda", {
  meet: [
    N("Behind the thatched farmhouse, rows of straw hives hum on the slope. A tall woman in a white smock and a veiled hat stands among them, perfectly still, humming one low note."),
    N("You say hello. She doesn't look round. The hum goes on."),
    { choice: [
      O("Walk round the hives. Slowly. Twice.", [N("You go round once, slow as a funeral, then again. A bee lands on your sleeve, considers you, and leaves. When you come back to the gate, the woman has lifted her veil."), UP("edda", "Walked twice round without being told")]),
      O("\"Excuse me! Are you the beekeeper?\"", [N("A ripple goes through the nearest hive. The woman raises one gloved hand, palm out: wait. Then she points at the path round the hives, and draws a circle in the air. Twice."), N("You take the hint and walk round. Twice. Slowly. When you come back, she has lifted her veil.")])] },
    Ed("\"Good. Now we talk.\"", { alias: "Beekeeper in a veiled hat" }),
    Ed("\"Edda Vossberg. These are mine.\" A long pause, as if she were asking them. \"Well. I am theirs. It depends who you ask.\""),
    LEARN("edda_1"), MET("edda", "Edda Vossberg")],
  hello: [
    { w: WET, n: "Rain drums on the thatch. Edda sits at her kitchen table with her hands round a cup, entirely content.", t: "\"Bees do not fly in rain. Neither do I. Sit.\"" },
    // die fünf Tage nach Baylees Sturmnacht (OPEN O-174; STORY.herd, 71-q-baylee-herd.js): Hüte gehalten oder zwei verloren
    { w: (s) => STORM5(s) && STORY.herd.done(s, "hives"), n: "Edda is walking slowly along the row of hives, touching each straw hat as she passes. The stones are still on them, two on each.", t: "\"They have kept the stones. I have told them it was you.\" A pause. \"They do not care. I do.\"" },
    { w: (s) => STORM5(s), n: "Edda is bent over Bomblebee and Pyroblast, the two hives that lost their hats in the storm, humming her one note. She finishes it before she looks up.", t: "\"Still angry.\" She holds up a swollen thumb. \"They will forgive the wind before they forgive me.\"" },
    { w: F("ws_queen_home"), n: "Edda lifts her veil for you without waiting for the two circuits.", t: "\"The one who carries queens. Come. They know you now.\"" },
    { n: "Edda is bent over a hive with the lid off, humming her one note. She finishes the note before she looks up.", t: "\"Good. Slowly. You remember.\"" }],
  topics: [
    TOPIC("edda_names", "\"Do the hives have names?\"", [
      Ed("\"Each one is named for a card I once lost to.\" She points along the row. \"Pyroblast. Booby Trap. Bomblebee. That one is Hand of Death. It is the gentlest hive I have.\""),
      Ed("\"You should name things after what beat you. Then you visit them every morning, and they make honey.\""),
      LEARN("edda_5"), UP("edda", "Asked about the hive names")]),
    TOPIC("edda_weather", "\"Is it going to rain?\"", [
      // ihre Vorhersage stimmt immer: sie liest den Wetterplan (STORY.weather.at)
      { when: (s) => RAINBY(s, 90) && s.minutes < 1140, say: "edda", text: "\"Listen.\" You listen. The hum is a little lower than before, a little closer. \"They are coming home early. In an hour, rain. Imogen's flags will go up in fifty minutes. She is always ten minutes behind my bees.\"" },
      { when: (s) => RAINBY(s, 90) && s.minutes >= 1140, say: "edda", text: "\"Yes.\" She lays one hand flat on the nearest hive. \"They are packed in tight at the door and nobody is fanning. In an hour. Walk quickly.\"" },
      { when: (s) => !RAINBY(s, 90) && RAINBY(s, 360), say: "edda", text: "\"Not yet.\" She watches the hive door for a minute by her own counting. \"They are still going out, but not far. Rain, but later. Take a hat.\"" },
      { when: (s) => !RAINBY(s, 360), say: "edda", text: "\"No.\" She doesn't look at the sky at all. \"They go out light and come home heavy, and nobody is in a hurry. Six hours, dry. After that, ask me again.\"" },
      LEARN("edda_4")], { repeat: true, time: 4, when: (s) => !WET(s) }),
    TOPIC("edda_sell", "\"Do you sell queens?\"", [
      Ed("\"No.\" Very plainly. \"A queen is not owned. She is lent, and she comes home. I have lent queens to farms across the island. Every one came home.\""),
      LEARN("edda_2")]),
    TOPIC("edda_finnian", "\"Is the young man in the house your apprentice?\"", [
      Ed("\"Finnian. My sister's boy. Second summer.\" She looks toward the house for a while. \"He does the jars and the labels and the accounts. He is very good at the jars.\""),
      Ed("\"He has not lifted a frame. I have not asked him to.\" That is all. It sounds like more."),
      LEARN("edda_3")]),
    TOPIC("edda_swat", "\"Don't they sting you? I'd just swat them.\"", [
      N("Edda looks at you the way a hive looks at a wasp."),
      Ed("\"Then they would sting you. And they would be right.\" She turns back to the frame. The conversation is over for a little while."),
      LEARN("edda_dislike_3"), DOWN("edda", "Talked about swatting")]),
    TOPIC("edda_queen", "\"Trixie at the Academy lost her queen to a swarm. Could you lend her one?\"", [
      Ed("\"Trixie Hollis. She writes me letters about wasps. Good letters.\" A slow nod. \"A swarm, and no queen cells left. The ones who stayed will dwindle. Yes. They need a queen.\""),
      N("She goes to the third hive, lifts a frame heavy with bees, and with two fingers, without hurry, picks one bee out of the crowd. Longer than the others, golden, and unhurried. She slips her into a little wooden cage with a candy plug in one end."),
      Ed("\"From Bomblebee. My best. Finnian!\""),
      N("Finnian appears at the house door, wiping his hands on a cloth, and stops there, a good ten yards off."),
      Fi("\"Ah, Aunt Edda, I'd love to, I would, only the ledger's open and the jars won't label themselves, and the gloves, you know, I've the gloves...\""),
      N("Edda looks at him for exactly one second longer than she needs to. Then she turns to you and holds out the cage."),
      Ed("\"Then you carry her. Gently. Keep her out of the sun. The candy is her lunch; the colony eats through it in three days and by then they love her.\""),
      Ed("\"A queen is not owned. She is lent, and she comes home. Bring her back when Trixie's bees have raised their own.\""),
      GET("Queen Cage"), { flag: "ws_queen_out" }, AFF("edda", 1, "Asked for a queen for a friend")],
      { when: (s) => !!(s.flags || {}).ws_trixie_swarm && !(s.flags || {}).ws_queen_out, noEcho: false }),
    TOPIC("edda_queen_home", "\"Your queen. Home again.\"", [
      TAKE("Queen Cage"),
      N("Edda takes the cage and holds it up to her ear, as if the queen might have news. Perhaps she does."),
      { say: "edda", text: (s) => { const d = Math.max(7, s.day - ((s.vars || {}).ws_queen_day || s.day)); return "\"" + CAP(WORDS(d)) + " days in a greenhouse with a girl who sings to her.\" Something that is almost a smile. \"She is fatter. Good.\""; } },
      N("She lets the queen walk back into Bomblebee, and the hive takes her in with a sound like a sigh."),
      Ed("\"Every queen comes home. You made sure. For that, this.\" She presses a card into your hand, sticky at one corner. \"And a jar. Lime-blossom. Do not give it to Finnian. He says he loves honey. On toast. A long way from where it was made.\""),
      RW.card(["Hive's Crown", "Sparkfly Queen", "Time Bomblebee", "Poison Pollen"], { table: "QUEST", from: "edda" }),
      { flag: "ws_queen_home" }, AFF("edda", 3, "Brought my queen home"), AFF("trixie", 1, "Took Edda's queen home properly")],
      { when: (s) => !!(s.flags || {}).ws_queen_back && ((s.items || {})["Queen Cage"] || 0) > 0 && !(s.flags || {}).ws_queen_home, noEcho: false }),
    TOPIC("edda_told", "\"Finnian has something to tell you. He asked me to come with him.\"", [
      N("Finnian comes out of the house and stands in front of his aunt with his gloved hands clenched. He tells her. It takes a long time and a lot of 'ah, well' and one pen, taken out of his sweater pocket and held up like evidence."),
      Ed("\"I know.\""),
      Fi("\"You... what?\""),
      Ed("\"Since your first week. The pen in your pocket. Dr. Aydın's label. I can read, Finnian.\" She takes his gloved hand, very simply. \"Why do you think you have never lifted a frame?\""),
      Fi("\"I thought you thought I was useless with them.\""),
      Ed("\"I thought you would tell me when you were ready. You were not ready. Now you are.\" She looks at the house, the jars, the neat labels, the sketchbook on the windowsill. \"You do not have to keep bees to belong in this house. You draw them better than anybody keeps them.\""),
      N("Finnian laughs, too early, the way he always does. Then he stops laughing and cries a bit instead, and Edda lets him, and hums her one note, very quietly, to nobody in particular."),
      { flag: "ws_edda_knew" }, LEARN("edda_secret", "finnian_secret"), AFF("edda", 3, "Brought Finnian to me"), AFF("finnian", 3, "Stood beside me while I told her"),
      RW.card(["Lovely Teddy", "Loyal Pinpom", "Reunion", "Sparkfly Worker"], { table: "QUEST", from: "edda" }),
      NOTE("edda", "Knew about Finnian's bee-sting allergy since his first week and kept him from the hives without telling him.")],
      { when: (s) => !!(s.flags || {}).ws_finn_told && !(s.flags || {}).ws_edda_knew, noEcho: true }),
    TOPIC("edda_deck", "\"Do you play?\"", [
      Ed("\"Royal Jelly. Workers first. Then a queen. Then a crown.\" She puts the lid back on the hive. \"After the crown, you lose. Before the crown, you might not. Most people are too slow to learn the difference.\""),
      DECK("edda"), LEARN("edda_deck")]),
  ],
  chat: [
    "\"Walk round. Slowly. Twice. Then we talk.\"",
    "\"A queen is not owned. She is lent, and she comes home.\"",
    "\"Listen to them. They are lower today. Something is coming. Weather, or a wasp, or the vicar.\"",
    { t: "\"Rain on the roof is the best sound in the world. Everyone is home.\"", learn: LEARN("edda_like_1") },
    { t: "\"Perfume.\" She sniffs, displeased. \"Not you. Somebody on the path this morning. The bees talked about it for an hour.\"", learn: LEARN("edda_dislike_2") }],
  bye: "\"I'll go slowly.\""
});
GIFT("edda", { love: {
    candle: [4, ["\"Candle stubs.\" She weighs them in her palm. \"Wax goes back to wax. Thank you. The bees will say thank you too, in about a year.\""]],
    flower: [3, ["\"Pressed.\" She holds it up to the light. \"The bees would have liked it better fresh. I like it like this.\""]] },
  hate: { bottlecap: [0, ["\"Tin.\" She hands it back. \"It smells of soda. They will follow you home.\""]] } });
CARDS("edda", {
  tiers: { low: ["\"Thank you. Slowly. I will look at it later.\""], mid: ["\"A good card. Like a good frame: full.\""],
    high: ["\"This is too much.\" A long pause. \"I will keep it. I will name a hive after it, if it ever beats me.\""], top: ["She hums her one note at it. It sounds like approval."] },
  key: { "Sparkfly Queen": "\"A queen. Thank you. She will be lent, of course. And every turn, you will bring her something.\"", "Hive's Crown": "\"The crown. One bee gives herself up, and the queen comes. After that, the hive is hard to stop.\"", "Sparkfly Worker": "\"A worker. She carries things home. Your things, mostly.\"" },
  hero: { "Bubbles, the Bouncy Bunny": "\"Bubbles. She takes the stings meant for the hive. Somebody has to.\"", "Barker, the Monster Tamer": "\"Barker. The first bee is out before the game begins. Bees do not wait to be asked.\"", "Ingo, Investor of Evil": "\"Ingo. Every bee that lands, he pays. A hive should pay for itself.\"" }
});
DUEL("edda", { need: 1, yes: "\"Sit. We play slowly here. The bees are listening.\"", no: "\"Not now. They are restless. Another day.\"",
  win: "\"Before the crown.\" She nods. \"You understood the difference. Good.\"", lose: "\"After the crown. Now you know.\"" });
SMALL("edda", { card: ["\"This was in the honey money. People pay in strange things. Take it.\""], coins: ["\"For carrying. Everything here is carried by somebody.\""], thing: ["\"From the hollow. The bees did not want it. Perhaps you do.\""] });

const CART = T.ON(/^harbor_road$/), NOCART = (s) => !CART(s);   // nachts am Inselkarren (96-travel.js) statt in Honey Hollow
TALK("finnian", {
  meet: [
    { when: CART, scene: "cart_finn_meet" },
    { when: CART, jump: "menu" },
    N("In the farmhouse kitchen a lanky young man with a cloud of red curls is writing labels at the table: LIME-BLOSSOM, in beautiful lettering, over and over. He is wearing thick leather gloves, indoors, to write."),
    Fi("\"Ah, hello! Customer? Visitor? Lost? Two of three, I'd say.\" A laugh that arrives before the joke is finished.", { alias: "Red-haired lad in leather gloves" }),
    Fi("\"Finnian. Roe. Edda's nephew, sent out from the mainland to learn the trade. I do the jars. I'm brilliant at the jars.\""),
    LEARN("finnian_1", "finnian_3"), MET("finnian", "Finnian Roe")],
  hello: [
    { w: AND(CART, F("ws_edda_knew")), n: "Finnian is sitting on the box of the cart with no gloves on, drawing the gray pony by the light of the lamp. The pony is asleep, which helps.", t: "\"Night cart's open! Hold still a second. Not you, Drone, you're perfect.\"" },
    { w: CART, n: "Finnian is stacking honey crates under the lamp on the back of Wilf's cart. A gray pony dozes in the shafts.", t: "\"Night cart's open! Where to? Or did you come for the conversation? Drone's no use at all.\"" },
    { w: F("ws_edda_knew"), n: "Finnian is at the window with his sketchbook and, for the first time since you've known him, no gloves on.", t: "\"Look at that! Hands! I'd forgotten I had them. Aunt Edda says I'm to draw the new queen. From in here.\"" },
    { n: "Finnian looks up from a stack of jars.", t: "\"Ah, they're grand, the bees. Grand. Lovely from here.\"" }],
  topics: [
    TOPIC("finn_gloves", "\"Why the gloves indoors?\"", [
      Fi("\"Ah, sticky business, honey. Gets everywhere. On the gloves, off the gloves, in the ledger.\" He waves one, and doesn't take it off."),
      LEARN("finnian_2")]),
    TOPIC("finn_draw", "\"Is that a sketchbook?\"", [
      N("He hesitates, then turns it round. Page after page of bees: on flowers, on frames, a queen in close-up with every hair on her back. All of them drawn from photographs. You can tell by the borders."),
      { choice: [
        O("\"These are beautiful. You should be drawing cards.\"", [Fi("\"Ah, go on.\" He's gone red to the ears. \"...Do you think? Card art? Me?\" He looks at the page as if it might agree."), LEARN("finnian_4", "finnian_like_2"), UP("finnian", "Said I should draw cards")]),
        O("\"Why not draw them from life? They're right outside.\"", [Fi("\"Ah, they move about, you know. Hard to get a likeness.\" He closes the book quite quickly."), LEARN("finnian_4")])] }]),
    TOPIC("finn_frame", "\"Want to come and help me lift a frame?\"", [
      N("Finnian takes half a step back, though you haven't moved."),
      Fi("\"Ah, I would, I would, only there's the ledger, and the gloves are only for jars, and I've a thing.\" He laughs. Nothing was funny."),
      LEARN("finnian_dislike_2"), DOWN("finnian", "Pushed me toward the hives")], { when: NOCART }),
    TOPIC("finn_cart", "\"Why do you drive at night?\"", [
      Fi("\"The honey. You load a crate in daylight, and half the hollow's round your ears wanting it back. After dark they're all at home.\" His hand goes to his sweater pocket and stays there. \"So nobody has to, ah. Wave them off.\""),
      Fi("\"And it's quiet. The inn, the café, the school, and home by midnight. I get to see the whole island with nothing flying in it.\""),
      N("He says it lightly, and checks the sky anyway.")], { when: F("cart_night_met") }),
    TOPIC("finn_secret", "\"What's the pen in your sweater pocket?\"", [
      N("Finnian's hand goes to the pocket before he can stop it. For a while he doesn't answer. Then he takes it out and puts it on the table between you: an injector pen with Dr. Aydın's label on it."),
      Fi("\"I'm allergic.\" Very quiet. No laugh at all. \"To bees. Badly. One sting and I'd need that, and then the doctor, and then the ferry home.\""),
      Fi("\"She took me in when nobody else would. Mom couldn't. Dad wouldn't. Aunt Edda said 'send him', just that, two words. I'll not let her down by being the nephew who can't go near the bees.\""),
      { choice: [
        O("\"You should tell her. I'll come with you, if you want.\"", [Fi("\"...Would you?\" He turns the pen over and over. \"Not today. Soon. When I've the words. Would you really come?\""), ME("\"Really.\""), AFF("finnian", 2, "Offered to come with me")]),
        O("\"Your secret's safe with me.\"", [Fi("\"Thanks.\" He puts the pen back. \"Thanks. That's... yeah.\""), AFF("finnian", 1, "Kept my secret")])] },
      { flag: "ws_finn_secret" }, { run: (s) => { s.vars.ws_finn_day = s.day; } }, LEARN("finnian_secret", "finnian_5"),
      NOTE("finnian", "Badly allergic to bee stings; carries a pen from Dr. Aydın's. Hasn't told his aunt.")], { when: AFF_("finnian", 4), noEcho: true }),
    TOPIC("finn_tell_now", "\"Are you ready to tell Edda?\"", [
      Fi("\"...I am. I think I am. Will you come out with me? She'll be at the hives. I'll stand on the path.\""), { flag: "ws_finn_told" }],
      { when: (s) => NOCART(s) && !!(s.flags || {}).ws_finn_secret && !(s.flags || {}).ws_finn_told && s.day > ((s.vars || {}).ws_finn_day || 0) }),
    TOPIC("finn_deck", "\"Do you play?\"", [
      Fi("\"Dogs! Good boys, the lot of them. Loyal and slow and, and this is the important bit, no wings.\" He grins. \"I talk to them while I play. They listen better than the bees.\""),
      DECK("finnian"), LEARN("finnian_deck")]),
  ],
  chat: [
    "\"Aunt Edda says I've the patience of a queen. I think she means I lie about a lot.\"",
    "\"Honey? Love it. On toast. A long way from where it was made.\"",
    { t: "\"Cold mornings are the best. No bees. Just me and the jars and a bit of mist.\"", learn: LEARN("finnian_like_3") },
    { t: "\"Wasps as well, before you ask. Not a fan. I'm not a fan of anything with a back end like that.\"", learn: LEARN("finnian_dislike_3") }],
  bye: "\"See you, Finnian.\""
});
GIFT("finnian", { love: {
    pencil: [4, ["\"A pencil! A proper one!\" He tries it on the corner of a label. \"Oh, that's soft. That's lovely. I'll draw you something with it. Not a bee.\""]],
    pin: [3, ["\"A rabbit in a party hat!\" He pins it straight onto his sweater. \"No wings. Perfect.\""]] },
  hate: { feather: [0, ["\"Ah, a feather.\" He holds it at arm's length. \"Flying things. I'll, ah... I'll give it to Aunt Edda for the smoker.\""]] } });
CARDS("finnian", {
  tiers: { low: ["\"For me? Ah, you're very good.\""], mid: ["\"That's a good card, that is. Look at the art on it!\""],
    high: ["\"I'll copy it into the sketchbook. Every line. Then I'll play it. Then I'll copy it again.\""], top: ["\"...I don't know what to say. I'll draw you. I'll draw you as a Hero.\""] },
  key: { "Loyal Pinpom": "\"A Pinpom! Look at his little face! He never comes on his own, either. Always brings a pal.\"", "Loyal Hountriever": "\"A Hountriever! Every time a friend turns up, he fetches me a card. Good lad.\"", "Loyal Shepherd": "\"A Shepherd! One of the pack goes down, and she's away to the deck for another. No dog left behind.\"" },
  hero: { "Barker, the Monster Tamer": "\"Barker! He has a dog out before I've even sat down. I'll draw him tonight, so I will.\"", "Nero Zira, the Mastermind": "\"Nero Zira. Every dog that sits down, he gets that bit stronger. Thirty a dog. I counted.\"" }
});
DUEL("finnian", { need: 1, yes: "\"Go on, then! Dogs out!\"", no: "\"Ah, not now, the labels...\"",
  win: "\"Ah, you beat the good boys! They don't mind. They're very forgiving.\"", lose: "\"Good boys! GOOD boys!\"" });
SMALL("finnian", { card: ["\"Spare from the stall. Somebody paid for a jar with it. Fair trade, I said.\""], coins: ["\"Honey money. Shh. She'd say I'm undercharging. I am.\""], thing: ["\"Found it in the jar shed. Nothing with wings, I checked.\""] });

// ── Trixie: Schwarm (eingehängt in talk_trixie_*), Königin im Gewächshaus, Rückgabe ──
scene("werft_trixie_swarm", { steps: [
  Tx("\"Silas's hive swarmed on Tuesday.\" She says it the way you'd say somebody had moved to the mainland. \"Half of them went off over the wall with the old queen. They're in the chimney of the boathouse now, being very pleased with themselves.\""),
  Tx("\"The half that stayed should make their own queen. Only the queen cells all went wrong. There aren't any left.\" She looks at her hands. \"They'll dwindle. Bees without a queen just... get quieter. Every day a bit quieter.\""),
  Tx("\"Nobody sells queens. I asked. I wrote to the lady in Honey Hollow, but she doesn't answer letters. She answers people who walk round her hives.\""),
  { flag: "ws_trixie_swarm" }, { time: 2 }] });
WK.inject("trixie", (s) => s.day >= 8 && !!(s.flags || {}).met_trixie && !(s.flags || {}).ws_trixie_swarm, "werft_trixie_swarm");
const GH = (s) => s.minutes >= 840 && s.minutes < 1140;
WK.spot({ id: "ws_hive_in", label: "Trixie's hive", map: "campus_east__3", tx: 19, ty: 9, lid: "greenhouse", scene: "ws_hive_in",
  when: (s) => GH(s) && ((s.items || {})["Queen Cage"] || 0) > 0 && !(s.flags || {}).ws_queen_lent });
WK.spot({ id: "ws_hive_out", label: "Trixie's hive", map: "campus_east__3", tx: 19, ty: 9, lid: "greenhouse", scene: "ws_hive_out",
  when: (s) => GH(s) && !!(s.flags || {}).ws_queen_lent && !(s.flags || {}).ws_queen_back && DAYS("ws_queen_day", 7)(s) });
scene("ws_hive_in", { steps: [
  N("Trixie is kneeling by the hive in the corner of the greenhouse, her ear against the side of it. When she sees the cage in your hand, she sits up so fast her hat falls off."),
  Tx("\"Is that... is that a QUEEN? From Mrs. Vossberg? You walked round her hives?\" She takes the cage in both hands like a baby bird. \"Oh, look at you. Look at your long legs. You're ever so grand.\""),
  N("She lifts the lid, slides the cage between two frames with the candy end down, and closes the hive again, slowly, humming something that is very nearly Edda's note."),
  Tx("\"They'll eat through the candy in three days. By then they'll think she's always been here. That's how it works. It's a bit like starting at the Academy, really.\""),
  Tx("\"She's lent, I know. When they've raised their own, you'll take her home. I'll call her Lenora. Lenora the Lent. It's dignified.\""),
  TAKE("Queen Cage"), { flag: "ws_queen_lent" }, { run: (s) => { s.vars = s.vars || {}; s.vars.ws_queen_day = s.day; } },
  AFF("trixie", 2, "Brought a queen for the hive"),
  Tx("\"Here. This was in my Bee box. Not the hive, the card box. It's a bee card. It's only right.\""),
  RW.card(["Sparkfly Queen", "Hive's Crown", "Bomblebee", "Bomblebee Cluster", "Cybug BEE"], { table: "JOB", from: "trixie" }),
  { time: 20 }] });
scene("ws_hive_out", { steps: [
  N("The hive in the corner of the greenhouse is loud again, a busy, cheerful roar. Trixie is sitting next to it with her knees drawn up, listening like it's the radio."),
  Tx("\"They've done it. They raised their own. A new princess, hatched on Sunday, and she's already ever so bossy.\" A pause. \"So Lenora's going home.\""),
  N("She finds the old queen on a frame without even looking, coaxes her back into the cage with one finger and a lot of whispering, and closes the plug with a fresh bit of candy."),
  Tx("\"Tell Mrs. Vossberg thank you. Tell her Lenora was perfect. Tell her she's fatter, she'll like that.\" She gives the cage one last look. \"Goodbye, Your Majesty. You were only lent. I knew that.\""),
  GET("Queen Cage"), { flag: "ws_queen_back" }, WK.mark("bug", "bee_queen", { g: true }),
  { think: "A honeybee queen, in my book. Lent, carried, given back. Twice." },
  AFF("trixie", 1, "Took Lenora home"), { time: 15 }] });
}

// ═══════════ Odhran Vail, Angler auf der Mole ═══════════
{ const Od = say("odhran");
TALK("odhran", {
  meet: [
    N("At the very end of the breakwater, where the red buoy turns, an old man in a green waxed jacket and a fly-hooked hat sits on a folding stool with a rod, a flask, a tin of bait and the look of somebody who has been happy here for a very long time."),
    Od("\"Morning! Pull up a bollard. Tea? There's always tea.\"", { alias: "Old angler on the breakwater" }),
    Od("\"Odhran Vail. Forty-one years on this breakwater.\" He pours you a cup without waiting for an answer. \"Not one fish. They know me, you see. They're being polite.\""),
    LEARN("odhran_1"), MET("odhran", "Odhran Vail")],
  hello: [
    { w: (s) => s.minutes < 420, n: "Odhran is setting up his stool in the half-dark, humming.", t: "\"First light on the breakwater. Nothing like it. Nothing at all. Not even a fish.\"" },
    { n: "Odhran waves you over with the flask.", t: "\"There you are! The fish are running late again. Tea?\"" }],
  topics: [
    TOPIC("odhran_hook", "\"Is that a special hook?\"", [
      N("He holds it up between finger and thumb: a brass hook, worn smooth and pale by a lifetime of fingers."),
      Od("\"Lucky hook, this. Never lost a fish.\" His eyes crinkle. \"Never had one to lose. That's the luck of it, you see. Nothing to lose.\""),
      LEARN("odhran_2")]),
    TOPIC("odhran_gulls", "\"The gulls seem to like you.\"", [
      Od("\"Ah, they do. I feed them the bait the fish turn their noses up at. Which is all of it.\" He tosses a scrap; a gull takes it out of the air. \"Somebody ought to enjoy it.\""),
      LEARN("odhran_5"), UP("odhran", "Noticed the gulls")]),
    TOPIC("odhran_tea", "\"I'd love a cup of tea.\"", [
      Od("\"Now there's a sentence.\" He pours with ceremony. It comes out nearly black, and smells very slightly of bait. \"Fish can wait. They do.\""),
      LEARN("odhran_like_1"), UP("odhran", "Had a cup of tea with me"), { time: 15 }]),
    TOPIC("odhran_gadget", "\"Have you tried a fish finder? They're cheap now.\"", [
      Od("\"A fish finder.\" He considers it with great courtesy. \"And what would I do with a fish, once it was found? No, no. Let them keep their privacy.\""),
      N("He goes quiet after that, and checks a bait that nothing has touched."),
      LEARN("odhran_dislike_2", "odhran_habit"), DOWN("odhran", "Talked about fish finders")]),
    TOPIC("odhran_bait", "\"What's in the bait?\"", [
      Od("\"Ah. Now.\" He takes the lid off the tin and looks into it for a long while, as if into a well."),
      Od("\"My Brigid's recipe. Wrote it down for me the year we married. Bread, cheese, a bit of the fish paste, a pinch of the curry powder.\" He smiles. \"She wrote it wrong. On purpose. A joke. She'd have told me, I suppose, if she'd thought I'd still be at it forty years on.\""),
      Od("\"I've known thirty years. Every fisherman in the harbor knows. None of them has the heart to tell me, and I've not the heart to tell them I know.\""),
      Od("\"It's the last thing I've got in her handwriting, you see. If I fixed it, I'd have to throw the card away.\""),
      LEARN("odhran_secret", "odhran_4"), { flag: "ws_odhran_bait" }, AFF("odhran", 2, "Listened about Brigid's recipe"),
      NOTE("odhran", "Uses his late wife Brigid's bait recipe, written wrong on purpose as a joke. Keeps it because it's in her handwriting.")], { when: AFF_("odhran", 5) }),
    TOPIC("odhran_deck", "\"Do you play?\"", [
      Od("\"Do I play! Deepsea. Summon something. Wait. Summon something else. Wait. Tea.\" He beams. \"Two hours, a game takes, if you do it right. Nobody does it right anymore.\""),
      DECK("odhran"), LEARN("odhran_deck", "odhran_like_2")]),
  ],
  chat: [
    "\"Forty-one years on this breakwater. Not one fish. They know me, you see. They're being polite.\"",
    "\"Tea? There's always tea. The fish can wait. They do.\"",
    "\"Lucky hook, this. Never lost a fish. Never had one to lose.\"",
    { t: "\"Don't count the turns. Life's too long for counting.\"", learn: LEARN("odhran_dislike_3") },
    "\"Ginger snaps. Dip them in the tea. Brigid's rule. She was right about everything but the bait.\""],
  bye: "\"Tight lines, Odhran.\""
});
GIFT("odhran", { love: {
    compass: [4, ["\"A compass!\" He sets it on his knee and watches the needle settle. \"Now I'll always know which way the fish are not.\""]],
    shell: [3, ["\"A shell. From the sea.\" He tucks it in the bait tin. \"Maybe they'll come and look for it.\""]] },
  hate: { token: [0, ["\"An arcade token.\" He turns it over, puzzled but kind. \"Does it do anything? It looks like it wants to do something.\""]] } });
CARDS("odhran", {
  tiers: { low: ["\"A card! Lovely. I'll summon it slowly.\""], mid: ["\"That's a fine card. That's a two-hour card, that is.\""],
    high: ["\"Ah, you shouldn't have. You should. Thank you.\""], top: ["\"...Brigid would have liked you. She liked anybody who gave things away.\""] },
  key: { "Dark Deepsea God": "\"The thing at the bottom! Two of mine have to wait a good long while and go home first, and then up he comes. I've been waiting for him forty-one years.\"", "Deepsea Siren": "\"A Siren. Whatever you do to her, you do to the thing she's looking at. She's very patient about it.\"", "Deepsea Stein": "\"Stein. Picks the old cards up off the floor and puts them back in the deck. Nothing's ever really gone, you see.\"" },
  hero: { "Teppes, the Deepsea Vampire": "\"Teppes. Every time one of mine comes home, he reads another page. Lovely, that.\"", "Maya, the Nature Fairy": "\"Maya. Every Creature that turns up, a little more life for somebody. That's the way to do it. Slowly.\"", "Kit, the Shark Researcher": "\"Kit! Studies the big fish. Every Ability you give Kit, up comes a Creature. Lovely.\"" }
});
DUEL("odhran", { need: 1, yes: "\"A game! Sit. Tea first, then the game, then tea again.\"", no: "\"Ah, not now, the tide's turning. Not that it matters.\"",
  win: "\"Beaten, and the tea still warm. Grand. Grand.\"", lose: "\"Well now. Something came up from the deep after all.\"" });
SMALL("odhran", { card: ["\"Caught this on the hook once. Only thing I ever caught. Yours now.\""], coins: ["\"For a bun. Tell the baker Odhran sent you. He'll laugh. He always laughs.\""], thing: ["\"The tide brought it in for me. I'm passing it on.\""] });
}

// ═══════════ Wohnsitze (STORY.homes, 95-homes.js) ═══════════
if (STORY.homes && STORY.homes.add) {
  const HA = STORY.homes.add;
  HA("jory", "cove_path__0", "Jory's Boatshed", { up: "06:00", bed: "22:00", name: false,
    eve: ["Jory sits under a lamp in the front of the shed with the ledger open, copying the day's boats out of pencil into ink. Nets hang from the rafters like gray weather.",
      "Jory is eating a saffron bun at the bench, crumbs on the ledger, the padlocked doors at the back of the shed at his shoulder like a third person in the room."],
    day: "Jory is oiling an oar that no boat of his has used in nineteen years, slowly, as if it might be wanted.",
    sleep: "The Blue Boatshed is dark. A lamp is left burning at the cove-side window, the way their mother left one on the old pier.",
    away: "Nobody answers at the Blue Boatshed. Jory will be by his sign, writing down boats." });
  HA("maud", "saltings__1", "Maud's Cottage", { up: "04:30", bed: "21:00", home: [["11:00", "13:30"], ["19:00", "21:00"]],
    eve: ["Maud's cottage is very quiet. She sits at the window with a lamp turned low, copying the day's count from the soft notebook into a big one. She whispers the numbers as she writes them.",
      "Maud is drying her binoculars on a tea towel, one lens at a time, as tenderly as a mother drying a child's ears."],
    day: "Maud is having oatcakes and tea at the kitchen table. She whispers you good afternoon. There is no bird for a mile.",
    sleep: "Maud's cottage is dark. She'll be up at half past four for the tide.",
    away: "Nobody answers at Maud's cottage. Mornings she's on the Spit, afternoons in the bird hide." });
  HA("edda", "honey_hollow__0", "The Beekeeper's House", { up: "05:30", bed: "21:30", name: false,
    eve: ["Edda sits at the kitchen table straining honey through muslin into a bowl, very slowly. The whole house smells of lime blossom and wax.",
      "Edda is mending a veil by lamplight, humming one note to herself, or perhaps to the hives through the wall."],
    day: "Edda is eating bread and honey standing up, her veiled hat pushed back, listening to the hives through the open window.",
    sleep: "The Beekeeper's House is dark. Bees sleep early. So does Edda.",
    away: "Nobody answers at the Beekeeper's House. Edda will be at the hives." });
  HA("finnian", "honey_hollow__0", "The Beekeeper's House", { up: "07:00", bed: "23:00", name: false,
    eve: ["Finnian is at the window with his sketchbook, drawing a bee from a photograph propped against the jam jar. He covers the page when you come in, then uncovers it.",
      "Finnian is labeling jars at the kitchen table, gloves on, singing a song about a sailor under his breath."],
    day: "Finnian is eating toast with honey on it, a long way from where it was made.",
    sleep: "The Beekeeper's House is dark.",
    away: "Nobody answers at the Beekeeper's House." });
  HA("odhran", "toll_bridge__1", "Odhran's House", { up: "05:00", bed: "21:30", home: [["12:00", "21:30"]],
    eve: ["Odhran's house is full of fishing rods and has no fish in it whatsoever. He is in an armchair with a pot of tea and a card game laid out against himself on a tray. He has been on the same turn for twenty minutes.",
      "Odhran is mixing tomorrow's bait at the kitchen table from a card in a woman's handwriting, propped against the teapot. He doesn't look at the card. He knows it by heart."],
    day: "Odhran is asleep in his armchair with his hat over his face and a cup of tea going cold on the arm. He wakes up enough to say \"Tea?\"",
    sleep: "Odhran's house is dark. First light on the breakwater comes early.",
    away: "Nobody answers at Odhran's. Mornings he's at the end of the breakwater." });
  // Inselfiguren, die bisher nur in der Bibel stehen (Plan Runde 7): Wohnsitz vermerkt, noch kein Heimplatz und keine Szenen;
  // open: Raum bleibt offen, nur wo andere Dateien ihn nutzen (Ranger's Lodge, Gatehouse); die Wohnhäuser und Hütten sind zu,
  // solange niemand drin ist (95-homes.js, Spielgestalter 8.12.2026)
  const NOTEONLY = [["senna", "point_road__0", "Senna's House"], ["morwenna", "toll_bridge__2", "Morwenna's House"], ["ilse", "terraces__5", "Ilse's House"],
    ["halvard", "terraces__17", "Halvard's House"], ["greer", "pine_stair__1", "Greer's Hut"], ["runa", "church_hill__17", "Dr. Albrecht's House"],
    ["cormac", "foothills__0", "The Ranger's Lodge"], ["linnea", "river_run__0", "Linnea's Hut"], ["barnaby", "works_road__0", "The Gatehouse"]];
  const USED = { cormac: 1, barnaby: 1 };
  for (const [id, room, label] of NOTEONLY) HA(id, room, label, { nohome: true, open: !!USED[id], name: false });
}
})(defineWorld, defineScene);
</script>
