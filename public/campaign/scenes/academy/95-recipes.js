// Pixel Academy — Kampagne, Tag 1 (Überfahrt und Ankunft auf Caldera Key).
// Stand aus dem Artefakt „Academy Playtest“. Dieser Unterordner wird vom Story-Modus (app-campaign.jsx) NICHT geladen; spielbar ist die Academy als eigener Modus unter public/academy/ (Quelle: academy/, Einstieg app-academy.jsx).
// Beim Übertragen: helpers.story (= { world, scenes }) und helpers.data (Personen, Bezeichnungen; siehe data.json) muss der Lader bereitstellen;
// io.popup({ type: 'aff' | 'met' | 'deck', … }) ist optional (ohne es entfallen nur die Einblendungen).
// Der Runner muss Texte als Funktion erlauben (text: (s) => …, ausgewertet mit dem Spielstand) und beim card-Schritt die Seltenheit (rarity) beachten; s.deck = Rowans aktuelles Deck, s.owned = Sammlung je Seltenheit.
const STORY = helpers.story, DATA = helpers.data;
const { AFF, MET, DECK, NOTE, REL, PHOTO, DECKCOUNT, WORDS, ALPHA, CHAL, CHALLENGE, CHAL_ASK, CHAL_PORCH, CHAL_OPEN, LEARN, TELL, WITNESS, FEEL, KNOWS, HEARD, OPINION, BOND, BONDV, ROWAN_BED, ROWAN_BED_SPOT } = helpers;
// REZEPTE FÜR RAFA (Runde 7, Agent „Post“): Rezepte sind Sammelobjekte. Rowan bekommt sie von zu Hause (Tante Dee, Briefe und
// Pakete, 96-mail.js), von Cati und von Leuten in der Stadt und im Wohnheim (Gesprächsoption „Ask for a recipe“, sobald Rafa ihm von
// seinem Rezeptheft erzählt hat). Jedes NEUE Rezept, das Rowan zu Rafa bringt, bringt immer mindestens eine Karte (Essen/Gewürze,
// Tabelle QUEST), Zuneigung bei Rafa, jedes dritte zusätzlich einen Booster Pack und die Meilensteine 5/10/15/20 eine seltene
// Gewürzkarte (Tabelle BIG). Drei Rezepte haben eine eigene kleine Szene bei Rafa (Dees Fischpastete, Catis Napfschnecken,
// Heddas Topf). Die Liste steht in Pockets › Recipes (Reiter über window.PPPocketsExtra, trinkets-ui.js).
// Dateiname 95-…, nicht 96-…: damit das Register schon steht, wenn 96-mail.js und andere 96-Dateien beim Laden Rezepte eintragen.
//
// API (für andere Agenten):
//   STORY.recipes.add(id, { name, from: Figur-ID | "dee" | "home" | Ortsname, where: "wie Rowan es bekam", note: "ein Satz zum
//     Gericht", rafa: "Rafas Satz beim Übergeben (mit Anführungszeichen)", cards: [Kartennamen] (optional, sonst FOOD), special:
//     nur die drei Sonderszenen dieser Datei (rc_sp_fish_pie, rc_sp_limpets, rc_sp_hedda); andere Rezepte nehmen rafa + learn })
//   STORY.recipes.give(id) → Schritt: Rowan bekommt das Rezept (Einblendung „New recipe“); STORY.recipes.has(s, id), given(s, id),
//   fresh(s) (Liste der neuen, noch nicht übergebenen Rezepte). Dateien, die VOR dieser laden: (STORY.recipesQ = STORY.recipesQ || [])
//   .push([id, spec]) — wird hier nachgetragen.
// ZUSTAND: s.recipes = { id: Tag erhalten }, s.recipesGiven = { id: Tag an Rafa }. FLAGS: rc_known (Rafa hat vom Rezeptheft erzählt),
//   rc_ask_<figur> (Figur nach dem Rezept gefragt). VARS: rc_n (an Rafa übergeben), rc_cur (laufendes Rezept beim Übergeben).
(function (world, scene) {
const ALIAS = (id) => (typeof DATA !== "undefined" && DATA.alias && DATA.alias[id]) || undefined;
const SAY = (id, text) => ({ say: id, text, alias: ALIAS(id) }), ME = (text) => ({ say: "rowan", text }), N = (text) => ({ text });
const AFFNOW = (s, id) => { const A = (typeof DATA !== "undefined" && DATA && DATA.startAff) || {}; return (A[id] != null ? A[id] : A["default"] != null ? A["default"] : 8) + ((s.vars || {})["aff_" + id] || 0); };

const R = STORY.recipes = STORY.recipes || {};
const LIST = R.list = R.list || {};
R.add = (id, o) => { LIST[id] = Object.assign({ id, name: id, from: "", where: "", note: "" }, LIST[id] || {}, o || {}); return LIST[id]; };
R.has = (s, id) => !!(s && s.recipes && s.recipes[id] != null);
R.given = (s, id) => !!(s && s.recipesGiven && s.recipesGiven[id] != null);
R.fresh = (s) => Object.keys((s && s.recipes) || {}).filter(id => LIST[id] && !R.given(s, id) && !LIST[id].own);
R.count = (s) => Object.keys((s && s.recipes) || {}).filter(id => LIST[id]).length;
const toastNew = (id) => { try { if (typeof toast === "function" && LIST[id]) toast("", "New recipe", LIST[id].name); if (typeof sfx === "function") sfx("ping", .45); } catch (e) {} };
R.take = (s, id) => { if (!LIST[id] || R.has(s, id)) return false; s.recipes = s.recipes || {}; s.recipes[id] = s.day || 1; toastNew(id); return true; };
R.give = (id) => ({ run: (s) => { R.take(s, id); } });

// Karten zum Übergeben (alle in cards.json geprüft)
const FOOD = ["Grand Feast", "Coffee", "Tea", "Juice", "Beer", "Cute Cheese", "Holy Cheese", "Nerdy Cheese", "Cool Cheese", "Angry Cheese",
  "Golden Bananas", "Festive Werz", "Barkeeper", "Waitress", "Chaorc Pyre Grill Master", "Steam Dwarf Brewer", "Boiling Oil", "Secret Red Spice", "Secret Green Spice"];
const SPICE = ["Secret Red Spice", "Secret Blue Spice", "Secret Green Spice", "Secret Golden Spice", "Secret Spice Jar", "Zamorin, the Spice Rajah"];
R.FOOD = FOOD; R.SPICE = SPICE;

// ── Das Register: was diese Runde schon eine Quelle hat ──
// Zu Hause (Tante Dee, über Briefe und Pakete in 96-mail.js)
R.add("dee_fish_pie", { name: "Aunt Dee's Fish Pie", from: "dee", where: "In a letter from Aunt Dee.", note: "Smoked fish, mashed potato on top, and a fork pattern you are not allowed to skip.",
  special: "rc_sp_fish_pie", cards: ["Grand Feast", "Teal Fishing Rod", "Secret Golden Spice"] });
R.add("dee_lentil_soup", { name: "Rainy-Day Lentil Soup", from: "dee", where: "In a letter from Aunt Dee.", note: "One pot, one onion, one bag of red lentils, and the dryers going in the next room.",
  rafa: "\"Red lentils, cumin, lemon at the end. Your aunt knows the lemon. Most people forget the lemon.\"" });
R.add("dee_oat_biscuits", { name: "Laundromat Oat Biscuits", from: "dee", where: "In a parcel from home.", note: "Baked on Sundays for the customers who wait for the big machine.",
  rafa: "\"Golden syrup. Of course golden syrup. Your whole town runs on golden syrup, I can tell from here.\"" });
R.add("dee_cinnamon_sweets", { name: "Cinnamon Sweets", from: "dee", where: "In a parcel from home.", note: "The ones from the bottom of your duffel. It turns out she makes them herself.",
  rafa: "\"Boiled sugar to the crack, then cinnamon oil, then you burn your fingers. That's in every aunt's book. Thank you.\"" });
R.add("dee_eggy_bread", { name: "Eggy Bread for One", from: "dee", where: "In a letter from Aunt Dee.", note: "Stale bread, one egg, a pinch of sugar. For nights when nobody is cooking.",
  rafa: "\"This is a recipe for being alone in a kitchen at midnight.\" He folds it carefully. \"I'm keeping it. And you're not doing that here.\"" });
// Rafa selbst (eigene, zählt nicht zum Übergeben)
R.add("rafa_red_sauce", { name: "Rafa's Red Sauce", from: "rafa", own: true, where: "Rafa wrote it out for you himself, after you asked.", note: "It takes the paint off a boat. Use less pepper than he says." });
// Cati (Gesprächsoption bei Cati)
R.add("cati_limpets", { name: "Halyard Grilled Limpets", from: "cati", where: "Cati told it to you at the mail window.", note: "Limpets off the rock, garlic butter, a hot iron plate, and nothing else until the shells pop.",
  special: "rc_sp_limpets", cards: ["Teal Fishing Rod", "Pinaxolotl", "Secret Green Spice"] });
// Stadt und Wohnheim (Gesprächsoption „Ask for a recipe“, ab rc_known)
const ASK = {
  bram: { rid: "bram_ginger", name: "Bram's Ginger Biscuits", note: "Crisp at five in the morning, gone by nine.", min: 2,
    ask: "\"Would you write down your ginger biscuits for a friend who cooks?\"",
    lines: [SAY("bram", "\"Mm.\" He wipes his hands on his apron and thinks about it for a long time. Then he writes four lines on a paper bag, in pencil, without a single word wasted."),
      SAY("bram", "\"Tell your friend: the dough rests overnight. In silence.\"")],
    rafa: "\"Black treacle and fresh ginger, both. And the dough rests overnight. I knew he was a serious man.\"" },
  marisol: { rid: "marisol_noodles", name: "Marisol's Chili Oil Noodles", note: "The bowl the Noodle Bar serves after midnight to whoever looks broke.", min: 2,
    ask: "\"Would you give me the recipe for the chili oil noodles? It's for a cook.\"",
    lines: [SAY("marisol", "\"For Odalys's dishwasher? The serious boy with the peeler?\" She points the ladle at you. \"Fine. For him. The oil is three days of work. Write it down, I won't say it twice.\"")],
    rafa: "\"Star anise in the oil. Three days.\" He holds the card like it might spill. \"She gave you this? She gives nobody this.\"", cards: ["Secret Red Spice", "Boiling Oil", "Chaorc Pyre Grill Master"] },
  fergus: { rid: "fergus_chowder", name: "Drowned Anchor Chowder", note: "Smoked haddock, potatoes and enough cream to float a dinghy.", min: 2,
    ask: "\"Could I have the recipe for your chowder? A friend at the Academy cooks.\"",
    lines: [SAY("fergus", "\"A cook at the Academy! Sit down, sit down, this needs telling properly.\" It takes him a quarter of an hour and two stories that have nothing to do with chowder. Rosalind writes it out for you in the end, in four lines.")],
    rafa: "\"Haddock, smoked. Leeks, not onions. Good man.\" He reads it again. \"Who wrote it? It's very short.\"", cards: ["Grand Feast", "Barkeeper", "Waitress"] },
  ines: { rid: "ines_tarts", name: "Café Cantrip Custard Tarts", note: "Burnt on top, on purpose, and gone before the first ferry.", min: 2,
    ask: "\"Would you tell me how you make the custard tarts? It's for a cook on campus.\"",
    lines: [SAY("ines", "\"The tarts.\" She lowers her reading glasses. \"Thirty years I don't give out the tarts. But you asked properly, and you explained your deck at my counter.\""),
      SAY("ines", "\"The oven is as hot as it goes. Hotter. Tell him to be brave with the oven.\"")],
    rafa: "\"Hot oven, hotter than sense.\" He laughs once. \"I like her already. I've never met her and I like her.\"", cards: ["Coffee", "Tea", "Golden Bananas"] },
  tomasz: { rid: "ox_herring", name: "Ox's Pickled Herring", note: "Vinegar, onion, allspice, and an argument about which herring.", min: 2,
    ask: "\"What's your pickled herring recipe, Ox? A friend wants to know.\"",
    lines: [SAY("tomasz", "\"Herring! You want to know herring!\" The bell goes down. \"Everybody does it wrong. Everybody. Write this. No, don't write it the way you're writing it. Give me that.\""),
      N("He writes the recipe himself, in huge letters, and argues with it twice while he writes.")],
    rafa: "\"Allspice, bay, mustard seed.\" He nods slowly. \"He's right about the herring. Don't tell him I said so.\"", cards: ["Teal Fishing Rod", "Angler Angel", "Pinaxolotl"] },
  ada: { rid: "kalloway_shortbread", name: "Kalloway Shortbread", note: "Three sisters' shortbread, cut into fingers on the quay with a net needle.", min: 2,
    ask: "\"Would you share your shortbread recipe? It's for a friend who cooks.\"",
    lines: [SAY("ada", "\"Our grandmother's. Which means our grandmother's grandmother's.\" She calls the recipe over her shoulder to her sisters, and the three of them argue for a minute about the sugar."),
      SAY("ada", "\"One, two, four. Sugar, butter, flour. And a pinch of salt the others forget.\"")],
    rafa: "\"One, two, four.\" He smiles all the way to his ears. \"That's not a recipe, that's a song. Those are the best ones.\"" },
  yusuf: { rid: "yusuf_tea", name: "Barometer Tea", note: "Linden, mint and a little chamomile, which Nurse Moreau says is too much and he says is not enough.", min: 2,
    ask: "\"What's in the tea you drink when the barometer falls?\"",
    lines: [SAY("yusuf", "\"A precise question. Good.\" He writes on a prescription pad in a tiny, even hand: three herbs, a temperature and a time in minutes and seconds."),
      SAY("yusuf", "\"The chamomile is correct as written. Whatever Nurse Moreau tells you.\"")],
    rafa: "\"Six minutes forty.\" He looks up. \"Did he write SECONDS? I love this man.\"", cards: ["Tea", "Healing Potion", "Elixir of Recovery"] },
  sal: { rid: "sal_biscuits", name: "Sal's Almond Biscuits", note: "Twice-baked, hard as a cue ball, for dipping in coffee while you lose to him.", min: 2,
    ask: "\"Could I have the recipe for the almond biscuits by the board?\"",
    lines: [SAY("sal", "\"My mother's.\" He finishes a move first. \"I give it to you because you sat down at my table. Everybody wants the biscuits. Not everybody sits down.\""),
      N("He writes it on the back of a price list, between Hot Towel and Beard Trim.")],
    rafa: "\"Twice-baked. Bitter almond. You don't eat these, you negotiate with them.\" He tucks it into the notebook. \"Perfect.\"", cards: ["Coffee", "Cute Cheese", "Festive Werz"] },
  baylee: { rid: "baylee_honey_cake", name: "Orchard Honey Cake", note: "A farm cake for a cold morning at half past four.", min: 3,
    ask: "\"Your honey cake. Would you write it down for Rafa?\"",
    lines: [SAY("baylee", "\"Mm.\" A long pause. He writes it on the back of an envelope in slow, careful capitals, every quantity in cups."),
      SAY("baylee", "\"Mom's.\" Another pause. \"Tell him: don't open the oven.\"")],
    rafa: "\"Baylee wrote this? Baylee wrote words?\" He reads it twice. \"All in cups. A farm kitchen. Don't open the oven. Understood.\"", cards: ["Grand Feast", "Golden Bananas", "Juice"] },
  hedda: { rid: "hedda_pot", name: "Hedda's Honest Pot", note: "A vegetable stew with every single thing in it written on the label.", min: 3, special: "rc_sp_hedda",
    ask: "\"Would you give me the recipe for your vegetable pot? For Rafa.\"",
    lines: [SAY("hedda", "\"For RAFA?\" She lowers the megaphone. \"The fish boy. Who called my petition 'a lot of words about a sausage'.\""),
      SAY("hedda", "\"Fine. But he cooks it exactly. Nothing from an animal. Not the stock, not the butter, not a sneaky anchovy. I will ask what's in the pot.\""),
      N("She writes it on the back of a petition, with a list of ingredients that is longer than the method, and underlines NO FISH SAUCE twice.")],
    cards: ["Elven Forager", "Elven Druid", "Secret Green Spice"] },
  noor: { rid: "noor_mint_tea", name: "Mint Tea and Dates", note: "Green tea, a fistful of fresh mint, sugar poured from a height, and dates on the side.", min: 3,
    ask: "\"Would you write down how you make your mint tea? For Rafa.\"",
    lines: [SAY("noor", "\"It is not a recipe, it is a procedure.\" She writes it as one: numbered steps, the height of the pour in centimeters, and a note that the first glass is always thrown away."),
      SAY("noor", "\"He is to follow it exactly. Tell him I will check.\"")],
    rafa: "\"Numbered. Step four: pour from a height. Step five: pour back.\" He looks delighted. \"She'll check, won't she.\"", cards: ["Tea", "Wise Village Elder", "Secret Golden Spice"] },
  odalys: { rid: "odalys_plantain", name: "Mama's Fried Plantain", note: "Plantain so ripe it is nearly black, a little salt, a hot pan, and somebody else's.", min: 4,
    ask: "\"Mama, would you write down your fried plantain? It's for Rafa.\"",
    lines: [SAY("odalys", "\"For my dishwasher.\" The spoon stops. \"He hasn't asked me himself, has he. No. He would rather wash for a year.\""),
      SAY("odalys", "\"You tell him: black. The skin goes black, then it's ready. And salt after, not before. And he eats it from my pan, not his.\"")],
    rafa: "\"Mama's?\" He goes very quiet, then very busy with the notebook. \"Black skin. Salt after. From her pan.\" He doesn't look up for a moment. \"That's my favorite, you know. You knew.\"",
    learn: "rafa_x_plantain", cards: ["Secret Golden Spice", "Golden Bananas", "Grand Feast"] },
};
for (const [id, a] of Object.entries(ASK)) R.add(a.rid, { name: a.name, from: id, where: "You asked for it.", note: a.note, rafa: a.rafa, cards: a.cards, special: a.special, learn: a.learn });
R.ASK = ASK;
// Nachtrag aus Dateien, die vor dieser laden
for (const [id, spec] of (STORY.recipesQ || [])) R.add(id, spec);
STORY.recipesQ = { push: ([id, spec]) => R.add(id, spec) };

// ── Rafa: vom Rezeptheft erfahren ──
scene("rc_intro", { steps: [
  ME("\"You keep a notebook. What's in it?\""),
  SAY("rafa", "\"Recipes.\" He pats his back pocket, where a fat notebook has swollen to the shape of his hip. \"Everybody's. My aunt's, my grandmother's, the ferry cook's, a man on the jetty who fried fish in a hubcap.\""),
  SAY("rafa", "\"A recipe is the only honest thing a person writes about themselves. What they eat when nobody's watching. How much salt.\""),
  SAY("rafa", "\"If you ever get one, a real one, somebody's aunt's, somebody's grandmother's, bring it to me. I pay in cards. I have far too many cards.\""),
  { flag: "rc_known" },
  { prompt: "", choice: [
    { text: "\"Then can I have one of yours?\"", steps: [
      ME("\"Then can I have one of yours?\""),
      SAY("rafa", "\"You're asking ME for a recipe?\" For a moment he looks as if you have handed him a medal. \"Nobody asks the cook. They just eat.\""),
      N("He tears a page out of the back of the notebook and writes fast, licking the pencil: a red sauce, with a warning at the bottom underlined three times."),
      SAY("rafa", "\"Less pepper than it says. I wrote it for me.\""),
      R.give("rafa_red_sauce"), LEARN("rafa_like_2", "rafa_x_red_sauce"), AFF("rafa", 2, "Asked him for his recipe") ] },
    { text: "\"I'll keep my eyes open.\"", steps: [ME("\"I'll keep my eyes open.\""), SAY("rafa", "\"Keep your mouth open too. Recipes come out of people while they're eating.\""), LEARN("rafa_like_2")] }
  ] },
  { time: 5 }
] });

// ── Rafa: neue Rezepte übergeben (alle neuen auf einmal, jedes mit Belohnung) ──
const curR = (s) => LIST[(s.vars || {}).rc_cur] || null;
const SPECIALS = ["rc_sp_fish_pie", "rc_sp_limpets", "rc_sp_hedda"];
scene("rc_rafa", { steps: [
  { flag: "rc_known" },
  ME("\"I've got something for your notebook.\""),
  SAY("rafa", "\"Show me.\" He wipes his hands twice before he takes anything, like a man about to handle a rare card."),
  { label: "next" },
  { run: (s) => { const f = R.fresh(s); s.vars.rc_cur = f.length ? f[0] : ""; } },
  { when: (s) => !s.vars.rc_cur, jump: "done" },
  { text: (s) => { const r = curR(s); return "You hand over " + (r ? r.name : "the recipe") + ". " + (r && r.note ? r.note : ""); } },
  { when: (s) => !(curR(s) && SPECIALS.indexOf(curR(s).special) >= 0), say: "rafa", text: (s) => { const r = curR(s); return (r && r.rafa) || "\"Somebody's real kitchen.\" He reads it twice, lips moving, and copies it into the notebook in his small square hand. \"Thank you. This goes in.\""; } },
  { when: (s) => !!(curR(s) && curR(s).special === "rc_sp_fish_pie"), scene: "rc_sp_fish_pie" },
  { when: (s) => !!(curR(s) && curR(s).special === "rc_sp_limpets"), scene: "rc_sp_limpets" },
  { when: (s) => !!(curR(s) && curR(s).special === "rc_sp_hedda"), scene: "rc_sp_hedda" },
  { when: (s) => !!(curR(s) && curR(s).learn), run: (s) => { const k = curR(s).learn; s.know = s.know || { r: {}, n: {} }; s.know.r = s.know.r || {}; if (s.know.r[k] == null) s.know.r[k] = s.day; } },
  // Belohnung: immer eine Karte; Zuneigung; jedes dritte Rezept ein Pack; Meilensteine eine seltene Gewürzkarte
  { run: (s) => { const id = s.vars.rc_cur; s.recipesGiven = s.recipesGiven || {}; s.recipesGiven[id] = s.day; s.vars.rc_n = (s.vars.rc_n || 0) + 1; } },
  { cards: (s) => { const r = curR(s), L = (r && r.cards && r.cards.length) ? r.cards : FOOD; return [[STORY.reward.one(L), 1, STORY.reward.roll("QUEST")]]; }, from: "rafa" },
  { when: (s) => s.vars.rc_n === 1, say: "rafa", text: "\"First one. Here.\" He pushes a card across the counter without looking at it. \"I told you. I pay in cards.\"" },
  { when: (s) => s.vars.rc_n === 1, ...AFF("rafa", 2, "Brought him his first recipe") },
  { when: (s) => s.vars.rc_n > 1, ...AFF("rafa", 1, "A new recipe for his notebook") },
  { when: (s) => s.vars.rc_n % 3 === 0, say: "rafa", text: "\"That's three more. Here, a whole pack. Somebody's always paying me in packs for feeding them.\"" },
  { when: (s) => s.vars.rc_n % 3 === 0, item: "Booster Pack" },
  { when: (s) => s.vars.rc_n % 5 === 0 && s.vars.rc_n <= 20, say: "rafa", text: (s) => "\"" + WORDS(s.vars.rc_n).replace(/^./, (c) => c.toUpperCase()) + " recipes.\" He goes to his deck box and takes out a card he has clearly been saving. \"From the spice deck. It's yours. Don't argue.\"" },
  { when: (s) => s.vars.rc_n % 5 === 0 && s.vars.rc_n <= 20, cards: () => [[STORY.reward.one(SPICE), 1, STORY.reward.roll("BIG")]], from: "rafa" },
  { when: (s) => s.vars.rc_n % 5 === 0 && s.vars.rc_n <= 20, ...NOTE("rafa", "He keeps a notebook of everybody's recipes, and you have brought him a good few of them.") },
  { jump: "next" },
  { label: "done" },
  { run: (s) => { delete s.vars.rc_cur; } },
  SAY("rafa", "\"You eaten? No. Sit. I'm testing one of these on you.\""),
  LEARN("rafa_like_2"),
  { time: 10 }
] });

// ── Sonderszenen ──
scene("rc_sp_fish_pie", { steps: [
  SAY("rafa", "\"'Enough milk. A big spoon of butter. Fork lines on the top, Rowan, or it isn't a pie.'\" He looks up. \"She wrote your name in the recipe.\""),
  N("He reads it twice. The second time he doesn't read it aloud; he just runs his thumb down the side of the card, where her handwriting slopes uphill."),
  SAY("rafa", "\"You miss her.\" It isn't a question. \"My aunt says: you cook what your aunt cooked, and you eat it standing up, and then you're all right for a week.\""),
  { prompt: "", choice: [
    { text: "\"Will you show me how to make it?\"", steps: [ME("\"Will you show me how to make it?\""),
      SAY("rafa", "\"Tonight. Commons kitchen, after Mama's supper. You do the fork lines. That part's yours.\""),
      N("That night the Commons kitchen smells, for half an hour, exactly like a flat above a laundromat. You eat it standing up. It is very nearly right."),
      AFF("rafa", 2, "Cooked your aunt's fish pie with you"), LEARN("rafa_x_homesick"), NOTE("rafa", "He cooked Aunt Dee's fish pie with you and let you do the fork lines.")] },
    { text: "\"It's fine. Just put it in the book.\"", steps: [ME("\"It's fine. Just put it in the book.\""),
      SAY("rafa", "\"It's in the book.\" He copies it slowly. \"And when you're ready to eat it, you tell me.\""), LEARN("rafa_x_homesick")] }
  ] }
] });
scene("rc_sp_limpets", { steps: [
  SAY("rafa", "\"Limpets. Off the rock, garlic butter, iron plate.\" He squints. \"Who gave you this? This is an island recipe. A real one, a small-island one.\""),
  ME("\"Cati. From the mail window.\""),
  SAY("rafa", "\"The post girl? She doesn't give anybody anything. She carries other people's things up a hill.\" He thinks about that. \"Sunday. She's at the harbor on Sundays. I'll bring the iron plate down and do them for her. Her own recipe, cooked for her. You come.\""),
  N("That Sunday, on the harbor wall, Rafa grills limpets on a borrowed iron plate. Cati eats six without a word, then says they're wrong, then eats six more."),
  SAY("cati", "\"Too much garlic. Exactly like home.\""),
  AFF("rafa", 1, "Brought him an island recipe"), AFF("cati", 2, "Rafa grilled her island's limpets"), LEARN("cati_like_4"),
  NOTE("cati", "Rafa grilled her Halyard limpets for her on the harbor wall. Too much garlic, she said. Exactly like home.")
] });
scene("rc_sp_hedda", { steps: [
  N("Rafa reads the first line, NO FISH SAUCE, underlined twice, and goes completely still."),
  SAY("rafa", "\"This is Hedda's.\" He turns it over. It is written on the back of a petition. \"Hedda wrote me a recipe.\""),
  SAY("rafa", "\"She called my jollof 'acceptable'. On a leaflet. In print.\" He presses the card flat on the counter with both hands. \"I'm going to cook this so exactly she has to find a new word.\""),
  { prompt: "", choice: [
    { text: "\"She said she'll ask what's in the pot.\"", steps: [ME("\"She said she'll ask what's in the pot.\""),
      SAY("rafa", "\"Then I'll tell her. Everything. In order.\" A pause. \"Does she like coriander? Don't answer. I'll find out properly.\"")] },
    { text: "\"You like her.\"", steps: [ME("\"You like her.\""),
      SAY("rafa", "\"I like her standards.\" He goes a shade darker and becomes very interested in a cupboard. \"Pass me the onions. All of them.\"")] }
  ] },
  AFF("rafa", 1, "Brought him Hedda's recipe"), LEARN("rafa_x_hedda_word"), FEEL("rafa", "hedda", 2, "Cooked her own recipe exactly as written"),
  NOTE("rafa", "Hedda wrote him a recipe on the back of a petition. He means to cook it so exactly she has to find a new word.")
] });

// ── Nach Rezepten fragen (Stadt, Wohnheim) ──
for (const [id, a] of Object.entries(ASK)) {
  scene("rc_ask_" + id, { steps: [
    ME(a.ask), ...a.lines,
    { flag: "rc_ask_" + id }, R.give(a.rid), AFF(id, 1, "Asked for the recipe"),
    { think: "Rafa is going to lose his mind." },
    { time: 5 }
  ] });
}
// ── Cati: Napfschnecken ──
scene("rc_ask_cati", { steps: [
  ME("\"How do you cook limpets? Properly. The Halyard way.\""),
  SAY("cati", "\"The Halyard way.\" She looks at you over the scale for a long moment, the way she looks at a parcel that rattles. \"Who told you about limpets?\""),
  SAY("cati", "\"Fine. You knock them off the rock at low tide, one clean hit, or they hold on forever. Iron plate, as hot as the stove goes. Garlic butter in each shell. When they pop, they're done. When they smoke, you've lost.\""),
  SAY("cati", "\"And you eat them standing on the quay with the wind in your face, or it doesn't count.\""),
  N("She writes it on the back of a customs slip and stamps it, out of habit."),
  { flag: "rc_ask_cati" }, R.give("cati_limpets"), AFF("cati", 1, "Asked about the Halyard Isles"), LEARN("cati_like_4", "cati_like_8"),
  { time: 5 }
] });

// Gesprächsoptionen (99-talk-route.js, STORY.talkExtra)
STORY.talkExtra = STORY.talkExtra || [];
STORY.talkExtra.push((id) => {
  const out = [];
  if (id === "rafa") {
    out.push({ text: "\"You keep a notebook. What's in it?\"", hint: "Recipe", when: (s) => !s.flags.rc_known && (s.day || 1) >= 2 && !R.fresh(s).length, steps: [{ scene: "rc_intro" }] });
    out.push({ text: "\"I've got a recipe for you.\"", hint: "Recipe", when: (s) => R.fresh(s).length > 0, steps: [{ scene: "rc_rafa" }] });
  }
  if (id === "cati") out.push({ text: "\"How do you cook limpets? The Halyard way.\"", hint: "Recipe",
    when: (s) => !!s.flags.rc_known && !s.flags.rc_ask_cati && !R.has(s, "cati_limpets") && (KNOWS(s, "cati_like_4") || KNOWS(s, "cati_5") || AFFNOW(s, "cati") >= 16), steps: [{ scene: "rc_ask_cati" }] });
  const a = ASK[id];
  if (a) out.push({ text: "Ask for a recipe.", hint: "Recipe", when: (s) => !!s.flags.rc_known && !s.flags["rc_ask_" + id] && !R.has(s, a.rid) && ((s.vars || {})["aff_" + id] || 0) >= a.min,
    steps: [{ scene: "rc_ask_" + id }] });
  return out;
});

// Pockets › Recipes (Reiter über window.PPPocketsExtra, siehe trinkets-ui.js)
if (typeof window !== "undefined") {
  const W8 = window.PPPocketsExtra = window.PPPocketsExtra || [];
  const nameOf = (id) => { try { return id === "dee" ? "Aunt Dee" : id === "home" ? "home" : (typeof castName === "function" ? castName(id) : id); } catch (e) { return id; } };
  W8.push({ id: "recipes", label: "Recipes", count: () => (typeof S !== "undefined" && S ? R.count(S) : 0), html: () => {
    const s = S, own = Object.keys(s.recipes || {}).filter(id => LIST[id]), e = (t) => (typeof esc === "function" ? esc(t) : String(t));
    let h = '<div class="pk-area"><span class="a">· Recipes collected</span><span class="c">' + own.length + ' / ' + Object.keys(LIST).length + '</span></div>';
    if (!s.flags.rc_known) h += '<div class="note">Rafa in the Commons kitchen keeps a notebook of everybody\'s recipes. Ask him about it.</div>';
    else h += '<div class="note">Bring new recipes to Rafa (fish market mornings, the harbor at noon, the Commons kitchen in the afternoon). He pays in cards. Ask people you get on with for theirs.</div>';
    if (!own.length) return h + '<div class="note">No recipes yet.</div>';
    for (const id of own.sort((a, b) => (s.recipes[a] || 0) - (s.recipes[b] || 0))) {
      const r = LIST[id], g = R.given(s, id);
      h += '<div class="pk-row"><span>' + e(r.name) + '<span class="note"> — ' + e(r.note || '') + ' From ' + e(nameOf(r.from)) + '. ' + (r.own ? 'Rafa\'s own.' : g ? 'In Rafa\'s notebook.' : 'Not shown to Rafa yet.') + '</span></span></div>';
    }
    return h;
  } });
}
})(defineWorld, defineScene);
