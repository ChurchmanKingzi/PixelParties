// Pixel Academy — Kampagne, Tag 1 (Überfahrt und Ankunft auf Caldera Key).
// Stand aus dem Artefakt „Academy Playtest“. Dieser Unterordner wird vom Story-Modus (app-campaign.jsx) NICHT geladen; spielbar ist die Academy als eigener Modus unter public/academy/ (Quelle: academy/, Einstieg app-academy.jsx).
// Beim Übertragen: helpers.story (= { world, scenes }) und helpers.data (Personen, Bezeichnungen; siehe data.json) muss der Lader bereitstellen;
// io.popup({ type: 'aff' | 'met' | 'deck', … }) ist optional (ohne es entfallen nur die Einblendungen).
// Der Runner muss Texte als Funktion erlauben (text: (s) => …, ausgewertet mit dem Spielstand) und beim card-Schritt die Seltenheit (rarity) beachten; s.deck = Rowans aktuelles Deck, s.owned = Sammlung je Seltenheit.
const STORY = helpers.story, DATA = helpers.data;
const { AFF, MET, DECK, NOTE, REL, PHOTO, DECKCOUNT, WORDS, ALPHA, CHAL, CHALLENGE, CHAL_ASK, CHAL_PORCH, CHAL_OPEN, LEARN, TELL, WITNESS, FEEL, KNOWS, HEARD, OPINION, BOND, BONDV, ROWAN_BED, ROWAN_BED_SPOT } = helpers;
// Wer wo steht. Diese Datei läuft als letzte Szenen-Datei: Figuren werden nur gesetzt, wenn es ihre Szene gibt.
//   Fähre: die sechzehn First-Years, die bisher erst auf der Insel auftauchten (alle 38 sind an Bord).
//   Insel, Tag 1 (Mittag bis zum Abendessen): alle First-Years an ihrem Platz; Szene isle_<id>, für die Bungalows 2, 4 und 6 die Gruppen-Szenen row_b2/4/6.
//   Ab Tag 2 (Testfassung): nur die Figuren der Nebenstränge 41–44, zu ihren Zeiten an ihren Plätzen (Abschnitt „Ab Tag 2“ unten).
(function(){
const W = STORY.world, L = W.locations, has = (id) => !!STORY.scenes[id];
// Der Spielername ist frei wählbar: Die Szenen schreiben „Rowan“/„Vance“ als Platzhalter, angezeigt wird der gewählte Name
// (Variablen pn/pl; im Spiel ersetzt cmpPlayerName in app-campaign.jsx, im Playtest sub()).
// Bleiben die Namensfelder im Brief leer, gilt der Standardname def (Roman Carter; Rückfall auch in PN/LN in _tail.html,
// save-ui.js, game-bridge.js, server.js academyNameOf).
W.player = { first: "Rowan", last: "Vance", def: ["Roman", "Carter"], firstVar: "pn", lastVar: "pl" };
// Personen, die das People-Fenster noch nicht kannte
Object.assign(DATA.people, {"eberhart":{"name":"Eberhart von Düsterwald","first":"Eberhart","romance":false,"deck":{"name":"Iron Parade","heroes":["Toras, Master of all Weapons","Boris, the Guardian of Blackport","Alex, Trainer of Heroes"],"key":[]},"bonds":[{"w":"mikoto","label":"roommates","pub":true,"from":1},{"w":"victoria","label":"friends","pub":true,"from":7},{"w":"priya","label":"friends","pub":true,"from":6},{"w":"rox","label":"protégé","pub":true,"from":3},{"w":"noor","label":"friends","pub":true,"from":9},{"w":"baylee","label":"friends","pub":true,"from":12},{"w":"willas","label":"friends","pub":true,"from":1},{"w":"isolde","label":"rivals","pub":true,"from":68},{"w":"teobalt","label":"friends","pub":true,"from":4}]},"eloise":{"name":"Eloise Lafayette","first":"Eloise","romance":false,"deck":{"name":"Vernissage","heroes":["Tushu, the Knowledge Keeper","Atta, Speaker of Desires","Silent Water Mizune"],"key":[]},"bonds":[{"w":"marit","label":"roommates","pub":true,"from":1},{"w":"victoria","label":"friends","pub":true,"from":10},{"w":"felix","label":"crush","pub":true,"from":6},{"w":"wren","label":"protégé","pub":true,"from":9},{"w":"chuck","label":"protégé","pub":false,"from":5},{"w":"livvie","label":"teammates","pub":true,"from":5},{"w":"camille","label":"owes","pub":false,"from":20},{"w":"junho","label":"friends","pub":true,"from":6},{"w":"tariq","label":"friends","pub":true,"from":9}]},"rafa":{"name":"Rafael \"Rafa\" Okonjo","first":"Rafa","romance":false,"deck":{"name":"Secret Recipe","heroes":["Zamorin, the Spice Rajah","Nicolas, the Hidden Alchemist","Kerthwack, the Reality Breaker"],"key":[]},"bonds":[{"w":"cas","label":"roommates","pub":true,"from":1},{"w":"hedda","label":"crush","pub":true,"from":6},{"w":"odalys","label":"protégé","pub":true,"from":1},{"w":"livvie","label":"friends","pub":true,"from":7},{"w":"baylee","label":"friends","pub":true,"from":5},{"w":"camille","label":"friends","pub":true,"from":24},{"w":"willas","label":"rivals","pub":true,"from":12},{"w":"nathan","label":"friends","pub":true,"from":5},{"w":"wren","label":"friends","pub":true,"from":20}]},"cas":{"name":"Caspian \"Cas\" Abernathy","first":"Cas","romance":false,"deck":{"name":"Regatta","heroes":["Madaga, the Forsaken Seafarer","Codumbus, the Clueless Voyager","Champion, the Stormbringer"],"key":[]},"bonds":[{"w":"rafa","label":"roommates","pub":true,"from":1},{"w":"victoria","label":"teammates","pub":true,"from":4},{"w":"marit","label":"crush","pub":true,"from":5},{"w":"bex","label":"mentor","pub":true,"from":14},{"w":"vivienne","label":"protégé","pub":true,"from":4},{"w":"jessica","label":"rivals","pub":true,"from":6},{"w":"abel","label":"friends","pub":true,"from":6},{"w":"pippa","label":"friends","pub":true,"from":5},{"w":"lucas","label":"friends","pub":true,"from":8}]},"junho":{"name":"Park Jun-ho","first":"Jun-ho","romance":false,"deck":{"name":"Patch Notes","heroes":["Garius, the Great Reformer","Kit, the Shark Researcher","Maya, the Nature Fairy"],"key":[["Garius, the Great Reformer","Once per turn trades one of his older Creatures for a different one of the same or a lower level from his deck, which may act at once."],["Kit, the Shark Researcher","Every Ability she gains reveals a Creature from the deck: into his hand, a small hit on two of your targets, or a random card from your hand."],["Maya, the Nature Fairy","Each Creature placed on his side makes one of his targets sturdier."]]},"bonds":[{"w":"teobalt","label":"roommates","pub":true,"from":1},{"w":"maisie","label":"friends","pub":true,"from":8},{"w":"eloise","label":"crush","pub":true,"from":6},{"w":"wren","label":"protégé","pub":true,"from":6},{"w":"octavia","label":"protégé","pub":true,"from":15},{"w":"livvie","label":"rivals","pub":true,"from":5},{"w":"chuck","label":"protégé","pub":true,"from":4},{"w":"ashdown","label":"friends","pub":true,"from":10},{"w":"felix","label":"friends","pub":true,"from":8},{"w":"tariq","label":"protégé","pub":true,"from":6}]},"anni":{"name":"Anneliese \"Anni\" Brandt","first":"Anni","romance":false,"deck":{"name":"Man's Best Friends","heroes":["Ingo, Investor of Evil","Orthos, the Loyal Guard Dog","Alice, the Puppeteer Girl"],"key":[]},"bonds":[{"w":"teobalt","label":"friends","pub":true,"from":10},{"w":"noor","label":"rivals","pub":true,"from":4},{"w":"hana","label":"protégé","pub":true,"from":4},{"w":"mika","label":"teammates","pub":true,"from":13},{"w":"gideon","label":"distrusts","pub":true,"from":5},{"w":"saoirse","label":"enemies","pub":true,"from":9},{"w":"georgie","label":"friends","pub":true,"from":2},{"w":"ashton","label":"distrusts","pub":true,"from":3},{"w":"lucas","label":"protégé","pub":true,"from":4},{"w":"sebastian","label":"distrusts","pub":true,"from":10},{"w":"tavita","label":"protégé","pub":true,"from":14},{"w":"thandi","label":"protégé","pub":true,"from":4}]},"keoni":{"name":"Keoni Kahale","first":"Keoni","romance":false,"deck":{"name":"Lost and Found","heroes":["Darion, the Blood-Crazy Groundskeeper","Cecilia, the Harrowing Crusader","Fern, the Ship Slave"],"key":[]},"bonds":[{"w":"odalys","label":"protégé","pub":true,"from":0},{"w":"tavita","label":"friends","pub":true,"from":0},{"w":"silas","label":"protégé","pub":true,"from":0},{"w":"chuck","label":"protégé","pub":true,"from":0},{"w":"imara","label":"friends","pub":true,"from":0},{"w":"wren","label":"friends","pub":true,"from":0},{"w":"baylee","label":"friends","pub":true,"from":2},{"w":"nathan","label":"friends","pub":true,"from":1},{"w":"maisie","label":"mentor","pub":true,"from":5},{"w":"rana","label":"friends","pub":true,"from":6},{"w":"hedda","label":"friends","pub":true,"from":5},{"w":"teobalt","label":"friends","pub":true,"from":6},{"w":"sebastian","label":"distrusts","pub":true,"from":0},{"w":"cati","label":"crush","pub":true,"from":0},{"w":"shirin","label":"friends","pub":true,"from":0}]},"tavita":{"name":"Tavita \"Tavi\" Leota","first":"Tavita","romance":false,"deck":{"name":"Night Watch","heroes":["Diamond, the Keeper of Peace","Broghan, the Frozen Guardian of the North","Xal, the Animated Armor"],"key":[]},"bonds":[{"w":"sebastian","label":"enemies","pub":true,"from":0},{"w":"imara","label":"friends","pub":true,"from":0},{"w":"pilar","label":"friends","pub":true,"from":0},{"w":"octavia","label":"colleagues","pub":true,"from":0},{"w":"noor","label":"friends","pub":true,"from":14},{"w":"teobalt","label":"mentor","pub":true,"from":13},{"w":"camille","label":"crush","pub":true,"from":0},{"w":"odalys","label":"friends","pub":true,"from":0},{"w":"willas","label":"friends","pub":true,"from":0},{"w":"rox","label":"protégé","pub":true,"from":0},{"w":"anni","label":"mentor","pub":true,"from":14},{"w":"dmitri","label":"friends","pub":true,"from":20},{"w":"silas","label":"friends","pub":true,"from":0},{"w":"keoni","label":"friends","pub":true,"from":0}]}});
// Bezeichnung, solange Rowan den Namen nicht kennt
Object.assign(DATA.alias, {
  viktor: "Man with a compass", eberhart: "Boy with a scar", sammy: "Boy in a long black coat", tobias: "Boy with a broken nose", dmitri: "Boy under a blanket",
  anni: "Girl with a red pen", junho: "Boy with a row of boxes", eloise: "Girl in a red beret", leona: "Girl with a satchel", maisie: "Girl in welding goggles", fiona: "Girl in black lace",
  cas: "Boy with a microphone", rafa: "Boy in a chef's bandana", hedda: "Girl with a petition", freya: "Girl under a book", trixie: "Girl in a striped shirt",
  odalys: "Woman with a wooden spoon", keoni: "Boy with a ring of keys"
});
const ferryOpen = (s) => s.day === 1 && s.minutes < 640;
const isleOpen = (s) => s.day === 1 && s.minutes < 1080 && !!s.flags["unpacked_started"];
function add(lid, id, scene, extra, open) {
  if (!L[lid] || !has(scene)) return;
  const name = (W.cast[id] && W.cast[id].name) || id, alias = DATA.alias[id] || "Somebody", objs = (L[lid].objects = L[lid].objects || []);
  const base = Object.assign({ sprite: id, scene }, extra || {}), key = id + "@" + lid + (extra && extra.tag ? "#" + extra.tag : "");
  objs.push(Object.assign({}, base, { id: key, label: alias, when: (s) => open(s) && !s.flags["met_" + id] && (!extra || !extra.cond || extra.cond(s)) }));
  objs.push(Object.assign({}, base, { id: key + "_m", label: name, when: (s) => open(s) && !!s.flags["met_" + id] && (!extra || !extra.cond || extra.cond(s)) }));
}
// ── Fähre ── (free: das Gespräch findet statt, wo Rowan gerade ist; kein Ortswechsel)
const FERRY = [
  // Bug: Viktor in der Spitze hinter der Ankerwinde, Eberhart bei den Koffern, die drei vom Bankende
  ["ferry_deck", "viktor", { spot: ["ferry", 16, 37] }], ["ferry_deck", "eberhart", { spot: ["ferry", 21, 31] }],
  ["ferry_deck", "sammy", { spot: ["ferry", 22, 33] }], ["ferry_deck", "tobias", { spot: ["ferry", 17, 34] }], ["ferry_deck", "dmitri", { spot: ["ferry", 13, 35] }],
  // Backbord-Gang: Leona am Bug-Ende vor dem Musteraushang, Maisie in der Mitte auf dem Eimer an der Lampe, Fiona am Heck-Ende im Schatten des Rettungsboots
  ["ferry_deck", "leona", { spot: ["ferry", 9, 24], free: true }], ["ferry_deck", "maisie", { spot: ["ferry", 9, 18], free: true }], ["ferry_deck", "fiona", { spot: ["ferry", 10, 13], free: true }],
  // Steuerbord-Gang: Freya auf der Bank an der Deckhauswand, Hedda mit ihrem Brett in der Mitte, Trixie an der Reling
  ["ferry_stern", "freya", { spot: ["ferry", 22, 14], free: true }], ["ferry_stern", "hedda", { spot: ["ferry", 23, 18], free: true }], ["ferry_stern", "trixie", { spot: ["ferry", 23, 22], free: true }],
  ["ferry_lounge", "anni", {}], ["ferry_lounge", "junho", {}], ["ferry_lounge", "eloise", {}],
  // Heck: Cas am Flaggenstock, Rafa an der Kombüsentür neben dem Gepäckkäfig
  ["ferry_stern", "cas", { spot: ["ferry", 17, 6] }], ["ferry_stern", "rafa", { spot: ["ferry", 9, 10] }],
];
for (const [lid, id, extra] of FERRY) add(lid, id, "ferry_" + id, extra, ferryOpen);
// Inya verlässt die Lounge, wenn ihr der Tisch verwehrt blieb oder sie gegen Gideon verlor (der Text lässt sie aufs Vordeck gehen).
const inyaOut = (s) => !!s.flags["ferry_inya_lost"] || !!(s.eventsDone && s.eventsDone["table_default"]);
for (const o of L.ferry_lounge.objects || []) if (o.sprite === "inya") { const w = o.when; o.when = (s) => (w ? w(s) : true) && !inyaOut(s); }
for (const o of (L.ferry_lounge.objects || []).filter(o => o.sprite === "inya").map(o => Object.assign({}, o))) {
  const w = o.when; L.ferry_deck.objects.push(Object.assign(o, { id: o.id + "_deck", spot: ["ferry", 13, 30], free: true, alert: undefined, when: (s) => { const lounge = Object.assign({}, s, { eventsDone: {}, flags: Object.assign({}, s.flags, { ferry_inya_lost: false }) }); return w(lounge) && inyaOut(s); } }));
}
// Die schon gesetzten Figuren der Decks bekommen feste Plätze (bisher drängten sie sich alle um die Tür zur Lounge).
// Brücke: Abel am Rad im Steuerhaus (Raum ferry__1 hinter der Tür auf dem Deckshaus), Rana oben an der Metalltreppe auf der Nock,
//   Teobalt vor der Front des Steuerhauses neben der Tür (Blick über die Reling hinunter auf das Vordeck). Beide Plätze sind „fest“.
if (L.ferry_bridge) L.ferry_bridge.name = "The Wheelhouse";
// Jessica stand auf (14, 8) genau in der einzigen Lücke zwischen Kofferkarren und Luke; jetzt in der Ecke darunter, aus dem Weg.
const STAND = { abel: ["ferry__1", 6, 6], rana: ["ferry", 12, 23, "fest"], teobalt: ["ferry", 15, 23, "fest"],
  ed: ["ferry", 19, 36], georgie: ["ferry", 18, 35], pippa: ["ferry", 20, 35], branden: ["ferry", 14, 33], mikoto: ["ferry", 10, 31],
  freddie: ["ferry", 14, 5], sunny: ["ferry", 19, 5], marit: ["ferry", 11, 5], jessica: ["ferry", 12, 10], ashton: ["ferry", 23, 8], victoria: ["ferry", 21, 10] };
// Lounge (Raum ferry__0, Tür unten, Fensterwand oben): Spieltisch in der Mitte auf dem grünen Teppich, Galley-Theke oben links.
//   Gideon und Inya einander gegenüber am Tisch, Tomi auf der Banklehne daneben, Anni am Bankende neben dem Tisch,
//   Magnus zwei Bänke dahinter, Jun-ho mitten an der Fensterwand, Eloise unter dem linken Fenster, Noor allein unter dem rechten, Livvie am Galley-Ende.
Object.assign(STAND, { gideon: ["ferry__0", 10, 7], inya: ["ferry__0", 11, 9], tomi: ["ferry__0", 12, 7], anni: ["ferry__0", 8, 9],
  magnus: ["ferry__0", 12, 11], junho: ["ferry__0", 10, 4], eloise: ["ferry__0", 6, 4], noor: ["ferry__0", 18, 4], livvie: ["ferry__0", 2, 4] });
for (const lid of ["ferry_deck", "ferry_stern", "ferry_bridge", "ferry_lounge"]) for (const o of L[lid].objects || []) if (STAND[o.sprite] && !o.spot && (lid === "ferry_lounge") === (STAND[o.sprite][0] === "ferry__0")) o.spot = STAND[o.sprite];

// ── Insel, Tag 1 ──
const ROW = "commons_beach";
const ISLE = [
  // Bungalow 2, 4, 6: die Veranden (Gruppen-Szenen)
  [ROW, "hedda", "row_b2", { spot: ["commons", 14, 25] }], [ROW, "freya", "row_b2", { spot: ["commons", 16, 25] }], [ROW, "trixie", "row_b2", { spot: ["commons", 17, 24] }],
  [ROW, "maisie", "row_b4", { spot: ["commons", 28, 25] }], [ROW, "fiona", "row_b4", { spot: ["commons", 30, 25] }], [ROW, "leona", "row_b4", { spot: ["commons", 31, 24] }],
  [ROW, "sammy", "row_b6", { spot: ["commons", 40, 24] }], [ROW, "tobias", "row_b6", { spot: ["commons", 42, 24] }], [ROW, "dmitri", "row_b6", { spot: ["commons", 43, 23] }],
  // Bungalow 3 und 5, der Strand
  [ROW, "inya", "isle_inya", { room: "commons__2" }], [ROW, "livvie", "isle_livvie", { spot: ["commons", 22, 22] }], [ROW, "rana", "isle_rana", { spot: ["commons", 6, 43] }],
  [ROW, "tomi", "isle_tomi", { spot: ["commons", 35, 22] }], [ROW, "ed", "isle_ed", { spot: ["commons", 37, 30] }], [ROW, "viktor", "isle_viktor", { spot: ["commons", 11, 43] }],
  [ROW, "freddie", "isle_freddie", { spot: ["commons", 31, 42] }], [ROW, "sunny", "isle_sunny", { spot: ["commons", 34, 41] }],
  // die Küche
  ["commons_kitchen", "odalys", "isle_odalys", { room: "commons__0" }], ["commons_kitchen", "rafa", "isle_rafa", { room: "commons__0" }],
  // der Quad
  ["quad", "pippa", "isle_pippa", { spot: ["campus_core", 36, 30] }], ["quad", "teobalt", "isle_teobalt", { spot: ["campus_core", 33, 22] }], ["quad", "noor", "isle_noor", { spot: ["campus_core", 35, 13] }],
  ["quad", "junho", "isle_junho", { spot: ["campus_core", 32, 28] }], ["quad", "eloise", "isle_eloise", { spot: ["campus_core", 28, 25] }], ["quad", "cas", "isle_cas", { spot: ["campus_core", 38, 28] }],
  ["quad", "victoria", "isle_victoria", { spot: ["campus_core", 41, 33] }],
  // vor Rare Hall, am Tor
  ["main_gate", "eberhart", "isle_eberhart", { spot: ["gate", 20, 19] }], ["main_gate", "mikoto", "isle_mikoto", { spot: ["gate", 19, 17] }], ["main_gate", "marit", "isle_marit", { spot: ["gate", 24, 18] }],
  // bei den Trial Domes: Spectral wartet auf seine Einstufung
  ["trial_dome", "gideon", "isle_gideon", { spot: ["campus_west", 16, 50] }], ["trial_dome", "magnus", "isle_magnus", { spot: ["campus_west", 13, 47] }], ["trial_dome", "ashton", "isle_ashton", { spot: ["campus_west", 20, 44] }],
  ["trial_dome", "jessica", "isle_jessica", { spot: ["campus_west", 26, 46] }], ["trial_dome", "georgie", "isle_georgie", { spot: ["campus_west", 18, 46] }], ["trial_dome", "anni", "isle_anni", { spot: ["campus_west", 7, 48] }],
  ["trial_dome", "branden", "isle_branden", { spot: ["campus_west", 23, 48] }],
];
for (const [lid, id, scene, extra] of ISLE) add(lid, id, scene, extra, isleOpen);
// Was die Figuren auf den Veranden ersetzen: die Knöpfe „Knock on bungalow 2“ usw.
if (L.commons_beach && L.commons_beach.actions) L.commons_beach.actions = L.commons_beach.actions.filter(a => !(/^b[246]$/.test(a.id) && (L.commons_beach.objects || []).some(o => o.scene === a.scene)));
// ── Ab Tag 2: die Nebenstränge (41–44) ── Testfassung ohne Hauptplot; Tageslauf und Hilfsbedingungen in 45-days.js (STORY.days).
//   Jede Zeile: [Ort, Figur, Szene, Stelle, Tag von, Tag bis, Uhrzeit von, bis (Minuten), Zusatzbedingung]. tag macht die Ids eindeutig.
const DAYS = STORY.days || { tfMorning: () => null, todTonight: () => false };
const TFS = (s) => s.vars["tf_stage"] || 0, TFNEW = (s) => s.day > (s.vars["tf_day"] || 0), SFS = (s) => s.vars["sf_stage"] || 0;
const todLate = (s) => DAYS.todTonight(s) && s.minutes >= 1290;          // am Truth-or-Dare-Abend sitzen alle ab 21:30 am Feuer
const LATER = [
  // Freya: jeden Abend auf der Veranda von Bungalow 2 (41-freya-evenings.js)
  ["fr", ROW, "freya", "freya_evening", { spot: ["commons", 16, 25] }, 2, 999, 1080, 1380, (s) => !todLate(s) && !(s.day === 5 && s.minutes >= 1140 && s.minutes < 1320) && !(STORY.ffAway && STORY.ffAway(s))],   // Tag 5 19–22 Uhr: am Bonfire; Tag 12 ab 20:25 auf ihrer Party (55-first-friday.js)
  // Abendessen in Bungalow 1 (45-days.js; Rahmen für freya_public / freya_open)
  ["sup", "commons_kitchen", "odalys", "commons_supper", { room: "commons__0" }, 2, 999, 1080, 1170, null],
  // Sammy & Fiona (43-sammy-fiona.js): Club-Fair-Ersatz auf dem Quad, Lektion und Ausklang an Bungalow 4, Ladder Board auf dem Quad
  ["sf1", "quad", "fiona", "sf_shadow", { spot: ["campus_core", 31, 31] }, 3, 3, 870, 990, (s) => !SFS(s) && !!s.flags["met_sammy"] && !!s.flags["met_fiona"]],
  ["sf1", "quad", "sammy", "sf_shadow", { spot: ["campus_core", 29, 32] }, 3, 3, 870, 990, (s) => !SFS(s) && !!s.flags["met_sammy"] && !!s.flags["met_fiona"]],
  ["sf2", ROW, "fiona", "sf_lesson", { spot: ["commons", 30, 25] }, 6, 8, 1170, 1260, (s) => SFS(s) === 1],
  ["sf2", ROW, "sammy", "sf_lesson", { spot: ["commons", 28, 25] }, 6, 8, 1170, 1260, (s) => SFS(s) === 1],
  ["sf3", "quad", "fiona", "sf_defend_hook", { spot: ["campus_core", 39, 31] }, 12, 12, 420, 510, (s) => SFS(s) === 2],
  ["sf3", "quad", "sammy", "sf_defend_hook", { spot: ["campus_core", 40, 32] }, 12, 12, 420, 510, (s) => SFS(s) === 2],
  ["sf4", ROW, "fiona", "sf_friends", { spot: ["commons", 30, 25] }, 16, 18, 1260, 1350, (s) => SFS(s) === 3],
  ["sf4", ROW, "sammy", "sf_friends", { spot: ["commons", 29, 26] }, 16, 18, 1260, 1350, (s) => SFS(s) === 3],
  // Truth or Dare (42-truth-or-dare.js): Einladung an der Treppe von Bungalow 7, abends Fiona an der Bonfire Pit.
  //   Fester Abend Tag 3 (STORY.days.TOD_DAY): eingeladen wird morgens 07:00–08:25 (dazu das Ereignis pp_tod_invite) oder nachmittags
  //   16:45–18:00, wenn Fiona vom Quad zurück ist (sf_shadow bis 16:30)
  ["tod1", ROW, "baylee", "tod_invite_hook", { spot: ["commons", 47, 24] }, 3, 3, 420, 505, (s) => !s.flags["tod_invited"]],
  ["tod1", ROW, "fiona", "tod_invite_hook", { spot: ["commons", 45, 25] }, 3, 3, 420, 505, (s) => !s.flags["tod_invited"]],
  ["tod1", ROW, "branden", "tod_invite_hook", { spot: ["commons", 44, 25] }, 3, 3, 420, 505, (s) => !s.flags["tod_invited"]],
  ["tod1b", ROW, "baylee", "tod_invite_hook", { spot: ["commons", 47, 24] }, 3, 3, 1005, 1080, (s) => !s.flags["tod_invited"]],
  ["tod1b", ROW, "fiona", "tod_invite_hook", { spot: ["commons", 45, 25] }, 3, 3, 1005, 1080, (s) => !s.flags["tod_invited"]],
  ["tod1b", ROW, "branden", "tod_invite_hook", { spot: ["commons", 44, 25] }, 3, 3, 1005, 1080, (s) => !s.flags["tod_invited"]],
  ["tod2", "bonfire_pit", "fiona", "tod_night_hook", { spot: ["commons", 46, 33] }, 2, 999, 1305, 1365, (s) => DAYS.todTonight(s) && !s.flags["tod_attended"] && !s.flags["tod_skipped"]],
  // Teobalt & Freddie (44-teobalt-freddie.js)
  ["tf1", ROW, "teobalt", "tf_notice", { spot: ["commons", 29, 27] }, 2, 3, 1140, 1260, (s) => TFS(s) === 0],
  ["tf2", "quad", "teobalt", "tf_advice", { spot: ["campus_core", 33, 24] }, 4, 5, 720, 840, (s) => TFS(s) === 1 && TFNEW(s)],
  ["tf3", ROW, "teobalt", "tf_beach", { spot: ["commons", 30, 41] }, 5, 7, 390, 435, (s) => DAYS.tfMorning(s) === "tf_beach"],
  ["tf4", "bonfire_pit", "teobalt", "tf_choice", { spot: ["commons", 44, 34] }, 7, 9, 1230, 1350, (s) => TFS(s) === 3 && TFNEW(s) && !DAYS.todTonight(s)],
  ["tf5", ROW, "teobalt", "tf_coda", { spot: ["commons", 30, 41] }, 2, 999, 390, 435, (s) => DAYS.tfMorning(s) === "tf_coda"],
  ["tf6", ROW, "teobalt", "tf_race", { spot: ["commons", 30, 41] }, 4, 999, 390, 435, (s) => DAYS.tfMorning(s) === "tf_race"],
  // Zweier-Begegnungen (43c-freetime-duos.js): Maisies Dunkel-Toaster für Fiona (Veranda von Bungalow 4; nicht neben sf_friends),
  //   Ashton und Sammy streiten im Little Theater über die zweite Staffel (nur, wenn Rowan es in Truth or Dare gehört hat)
  ["mf1", ROW, "maisie", "mf_toaster_bench", { spot: ["commons", 28, 25] }, 9, 14, 1260, 1320, (s) => !!s.flags["tod_attended"] && !s.flags["mf_toaster_bench"]],
  ["mf1", ROW, "fiona", "mf_toaster_bench", { spot: ["commons", 30, 25] }, 9, 14, 1260, 1320, (s) => !!s.flags["tod_attended"] && !s.flags["mf_toaster_bench"]],
  ["mf2", ROW, "maisie", "mf_toaster_gift", { spot: ["commons", 28, 25] }, 15, 22, 1260, 1320, (s) => !!s.flags["tod_attended"] && !s.flags["mf_toaster_gift"] && !(SFS(s) === 3 && s.day >= 16 && s.day <= 18)],
  ["mf2", ROW, "fiona", "mf_toaster_gift", { spot: ["commons", 30, 25] }, 15, 22, 1260, 1320, (s) => !!s.flags["tod_attended"] && !s.flags["mf_toaster_gift"] && !(SFS(s) === 3 && s.day >= 16 && s.day <= 18)],
  ["as1", "theatre", "ashton", "as_season", { spot: ["campus_east__4", 12, 6] }, 9, 14, 1080, 1260, (s) => KNOWS(s, "ashton_x_anime") && !s.flags["as_season_done"]],
  ["as1", "theatre", "sammy", "as_season", { spot: ["campus_east__4", 9, 9] }, 9, 14, 1080, 1260, (s) => KNOWS(s, "ashton_x_anime") && !s.flags["as_season_done"]],
  //   Die engste Person der Partnerin (Spielgestalter 9.12.2026; 43c-freetime-duos.js, k68): Fionas Abendessen auf der Veranda von
  //   Bungalow 4 mit Maisie als „staff“ (nur Fiona-Route; Tag 24 Astronomie), Sunny zählt Freddies Tauchgänge in der Commons-Bucht
  //   vor dem Abendessen (Tag 13–19), später Freddies Möwenkarte (Tag 21–26; nicht am Tag eines Schritts der Sunny-Route)
  ["fps", ROW, "maisie", "fiona_porch_supper", { spot: ["commons", 28, 25] }, 18, 23, 1170, 1260, (s) => !!(STORY.romance && STORY.romance.route(s) === "fiona") && !(s.scenesDone || {})["fiona_porch_supper"]],
  ["fps", ROW, "fiona", "fiona_porch_supper", { spot: ["commons", 30, 25] }, 18, 23, 1170, 1260, (s) => !!(STORY.romance && STORY.romance.route(s) === "fiona") && !(s.scenesDone || {})["fiona_porch_supper"]],
  ["sfc", ROW, "sunny", "sunfred_count", { spot: ["commons", 34, 41] }, 13, 19, 1020, 1080, (s) => !!s.flags["met_sunny"] && !(s.scenesDone || {})["sunfred_count"]],
  ["sfc", ROW, "freddie", "sunfred_count", { spot: ["commons", 31, 42] }, 13, 19, 1020, 1080, (s) => !!s.flags["met_sunny"] && !(s.scenesDone || {})["sunfred_count"]],
  ["sfg", ROW, "sunny", "sunfred_gull", { spot: ["commons", 34, 41] }, 21, 26, 1020, 1080, (s) => !!(s.scenesDone || {})["sunfred_count"] && !(s.scenesDone || {})["sunfred_gull"] && (s.vars || {}).sunny_r_day !== s.day],
  ["sfg", ROW, "freddie", "sunfred_gull", { spot: ["commons", 31, 42] }, 21, 26, 1020, 1080, (s) => !!(s.scenesDone || {})["sunfred_count"] && !(s.scenesDone || {})["sunfred_gull"] && (s.vars || {}).sunny_r_day !== s.day],
  //   „Tomorrow at six“: am Tag nach as_season Sammys Auftritt durch die Tür (as_entrance)
  ["as2", "theatre", "ashton", "as_entrance", { spot: ["campus_east__4", 12, 6] }, 10, 15, 1080, 1170, (s) => (s.vars || {}).as_season_day === s.day - 1 && !s.flags["as_entrance_done"]],
  ["as2", "theatre", "sammy", "as_entrance", { spot: ["campus_east__4", 9, 9] }, 10, 15, 1080, 1170, (s) => (s.vars || {}).as_season_day === s.day - 1 && !s.flags["as_entrance_done"]],
];
for (const [tag, lid, id, scene, extra, d0, d1, m0, m1, cond] of LATER)
  add(lid, id, scene, Object.assign({ tag, cond: cond || undefined }, extra), (s) => s.day >= d0 && s.day <= d1 && s.minutes >= m0 && s.minutes < m1);
// ══ Placement-Nachmittag (Tag 1) ══ Abschnitt des Placement-Nachmittags; Szenen in 47-placement-afternoon.js, Etappen (s.vars.pl_phase)
//   und PL_*-Helfer (samt Paarungstabelle PL_TABLE) in 05-helpers.js. Nur diesen Abschnitt für den Nachmittag in den Domes ändern.
//   1) Um 13:30 werden ALLE 38 First-Years aufgerufen: Ihre Inselfiguren (ISLE, außer Mama Odalys) verschwinden vom Aufruf (Ereignis
//      placement_call) bis placement_done (die Wartenden vor den Domes für den Rest von Tag 1; danach gelten die Gesprächsplätze der Gruppen).
//   2) Wer in den Pausen (pl_phase p1/p2/p3) und danach (done, bis 18:00) in Dome 1 (campus_west__1), Dome 2 (campus_west__2) und auf dem
//      Vorplatz (campus_west) steht, liefert 47-placement-afternoon.js als STORY.plPeople: Paare an den Tischen der laufenden Runde (Plätze
//      links x-1 und rechts x+2 der Tische aus window.CalderaIsland.DOME_TABLES), nach Spielende an ihren Danach-Plätzen, dazu Zeynep,
//      Ms. Kirishima und Coach Delgado. Prof. Santángel und die Floor Judges nur im Text.
if (has("pl_zeynep")) {
  const PL_CALLED = (s) => s.day === 1 && !!(s.eventsDone && s.eventsDone["placement_call"]);
  const PL_ON = (s) => PL_CALLED(s) && !s.flags["placement_done"];
  // Die Wartenden vor den Domes (trial_dome) gibt es nur bis zum Aufruf: in ihren isle_*-Szenen keine placement_done-Zweige schreiben.
  for (const [lid, id, scene] of ISLE) {
    if (id === "odalys" || !L[lid]) continue;
    for (const o of L[lid].objects || []) if (o.sprite === id && o.scene === scene) {
      const w = o.when; o.when = lid === "trial_dome" ? (s) => w(s) && !PL_CALLED(s) : (s) => w(s) && !PL_ON(s);
    }
  }
  for (const [tag, id, scene, spot, open, alert] of (STORY.plPeople || []))
    add("trial_dome", id, scene, Object.assign({ tag, spot }, alert ? { alert } : {}), open);
}
if (L.commons_kitchen && L.commons_kitchen.actions && has("isle_odalys")) L.commons_kitchen.actions = L.commons_kitchen.actions.filter(a => a.id !== "lunch" && a.id !== "mama");
})();
