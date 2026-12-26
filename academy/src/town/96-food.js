<script>/* 96-food.js */
// ESSEN AUF DER INSEL (Runde 7, Spielgestalter 6.12.2026): Bäckerei De Wit's (Bram), Eisdiele am Strandpavillon (Xavi Montes),
// Windmühle und Mehl (Ansel Pruitt), Tuttle-Hof (Hattie Tuttle), Backen, Essensgeschenke und die Räucherei (Ox).
// Laufzeitteil (Essen aus der Tasche, Haken in Tagesende/Wege/Zuneigung): snacks.js. Gegenstände: sprites-items.js.
//
// SNACKS (Bram; „wie die Drinks, aber ohne Überschneidung“): nur der ERSTE Snack des Tages wirkt, Schlaf beendet die Wirkung
// (s.snack = { id, day, at, spent }, s.snackDay). Wirkungen hängen an echten Abläufen:
//   ginger   Ginger Biscuits     erstes Geschenk des Tages (Trinket, Karte, Essen) +1 Zuneigung extra       (give_/cgift_/fgive_)
//   coconut  Coconut Rolls       versteckte Münzfunde auf der Karte heute je +2 SC                         (find_* mit Münzen)
//   bacon    Bacon Roll          nächster gewonnener Tischpreis heute +4 SC (Bacon Roll = Geschenk g2_bacon_roll für Dex)  (dprize_*)
//   currant  Currant Bun         ein verlorenes Duell mit Einsatz heute: 3 SC weniger zahlen               (dprize_*)
//   stroop   Stroopwafel         Ox zahlt heute +2 SC je Fisch, roh oder geräuchert                        (ox_sell, fd_smoke)
//   pretzel  Early Bird Pretzel  das nächste Card Bread heute enthält eine zweite Karte                    (snacks.js eat)
//            (gratis für den ersten Kunden vor 06:00; Rowan wacht sonst um 7 auf: Wecker auf 05:30 über Brams Thema bram_early)
//   Card Bread ist kein Snack-Buff: beim Essen eine Karte (STORY.reward Tabelle BREAD), drei Stück am Tag bei Bram.
// EIS (Xavi; nur EIN Eis pro Tag, s.iceDay; s.ice = { ings, name, mint, grp } bis zum Schlaf): drei Zutaten, Wirkungen addieren sich.
//   Grundzutaten vanilla, chocolate, strawberry, mint, lemon; freigeschaltet durch einmaliges Bringen (Flag fd_ing_<k>):
//   honey (ein Glas „… Honey“, z. B. aus Honey Hollow), fig (Wild Figs vom Feigenbaum in der Well Court), salt (Flaky Sea Salt
//   aus den Saltings), cream (Farm Cream von Hattie). Alle vier gebracht = „Flavor of the Week“ (Karte, Tabelle QUEST).
//   Stempelkarte: jedes Eis ein Stempel (vars.fd_stamps), acht Stempel = eine Karte (Tabelle JOB).
//   Vorgemerkt: die Eisdiele als Date-Ort (Dating-Elemente kommen später; Xavi hat dafür den Tisch unter dem blauen Sonnenschirm).
// MEHL („Bag of Flour“, Geschenk fd_flour): bei Ansel nach der Reparatur (Flag mill_fixed, Job „Mühlenteil holen“ von Agent Brett)
//   an windigen Tagen (FD.windy: Wetterplan 6–18 Uhr, Sturm = Flügel festgebunden), sonst beim Krämer (market__0, Stelle, erst nach
//   town_shops_open). Backen: bei Bram ab 9 Uhr oder in Mama's Kitchen (commons__0, Stelle am Herd außerhalb der Kochzeiten):
//   Homemade Loaf (Mehl), Honey Cake (Mehl + Honig), Fig Rolls (Mehl + Wild Figs). Essensgeschenke: Option „Give [them] something
//   to eat.“ (STORY.talkExtra) mit eigenen Lieblingslisten (FG), einmal am Tag wie Trinkets (gift_day_<id>), s.giftLog.
// RÄUCHEREI (Ox, nachmittags in fishers_row__4): rohen Fisch abgeben (2 SC je Fisch), am nächsten Tag abholen; Kippers (common),
//   Smoked Fillet (uncommon), Smoked Delicacy (rare); Legendäres räuchert Ox nicht. s.smoke = [{ name, n, ready }].
//   Angeln gibt es noch nicht: Fische kommen bis dahin nur aus anderen Quellen in S.items (kind "fish").
// ZEIT: Eis-Zutaten verschieben das Tagesende (vanilla +10, honey/fig/cream je +5 Minuten) über window.ppLateSources (_tail.html);
//   Mint macht die ersten acht Randübergänge zeitlos (je eine Minute weniger, also 0) (window.ppWalkMinutes). Müdigkeit ist nur vorgemerkt (_tail.html).
// FIGUREN: xavi (terraces__29), ansel (fields__3), hattie (fields__1); Bibel cast.CAST/decks.DECKS, Sprites tools/town-sprites-essen.js.
(function (world, scene) {
const T = STORY.town8;
const { F, NF, O, UP, DOWN, TOPIC, TALK, GIFT, CARDS, DUEL, SMALL, BUY, HAS, GET, TAKE, AFFD, DOW, H, AND, OR, NOT, WDAYS, MON, WED, FRI, SUN, SHOPS_OPEN, PUT, SC } = T;
const say = (id) => (text, o) => Object.assign({ say: id, text }, o || {});
const N = (text, o) => Object.assign({ text }, o || {});
const AFF_ = (id, n) => (s) => AFFD(s, id) >= n;
const HASH = (str) => { let h = 7; for (let i = 0; i < str.length; i++) h = (Math.imul(h, 31) + str.charCodeAt(i)) >>> 0; return h; };
const V = (s) => s.vars || (s.vars = {});
const items = (s) => s.items || (s.items = {});
const has = (s, name, n) => ((s.items || {})[name] || 0) >= (n || 1);
const take = (s, name, n) => { const it = items(s); it[name] = Math.max(0, (it[name] || 0) - (n || 1)); if (!it[name]) delete it[name]; };
const give = (s, name, n) => { const it = items(s); it[name] = (it[name] || 0) + (n || 1); };
const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
const FD = STORY.food = STORY.food || {};

// ═══════════ Figuren: Besetzung, Personen-Fenster, Wohnsitze ═══════════
world({ cast: {
  xavi: { name: "Xavi", portrait: "xavi", sprite: "xavi", color: "#6cc0ff" },
  ansel: { name: "Ansel", portrait: "ansel", sprite: "ansel", color: "#c98b5a" },
  hattie: { name: "Hattie", portrait: "hattie", sprite: "hattie", color: "#7ee081" },
} });
if (typeof DATA !== "undefined") {
  DATA.px = DATA.px || []; for (const id of ["xavi", "ansel", "hattie"]) if (DATA.px.indexOf(id) < 0) DATA.px.push(id);
  const P = (name, first, deck, heroes) => ({ name, first, romance: false, deck: { name: deck, heroes, key: [] }, bonds: [] });
  DATA.people = DATA.people || {};
  Object.assign(DATA.people, {
    xavi: DATA.people.xavi || P("Xavi Montes", "Xavi", "Brain Freeze", ["Gon, the Frostbringer", "Broghan, the Frozen Guardian of the North", "Fiedel, the Mercenary Mage"]),
    ansel: DATA.people.ansel || P("Ansel Pruitt", "Ansel", "Millstone", ["Güldefaber, the King of Dwarfs", "Layn, Defender of Deri", "Diamond, the Keeper of Peace"]),
    hattie: DATA.people.hattie || P("Hattie Tuttle", "Hattie", "Crow Patrol", ["Maya, the Nature Fairy", "Barker, the Monster Tamer", "Bubbles, the Bouncy Bunny"]) });
  DATA.alias = DATA.alias || {};
  Object.assign(DATA.alias, { xavi: DATA.alias.xavi || "Man in a striped paper hat", ansel: DATA.alias.ansel || "Floury old man", hattie: DATA.alias.hattie || "Woman in a straw hat" });
}
if (STORY.homes && STORY.homes.add) {
  STORY.homes.add("xavi", "terraces__29", "Xavi's house on the Terraces");
  STORY.homes.add("ansel", "fields__3", "The miller's cottage");
  STORY.homes.add("hattie", "fields__1", "Tuttle's farmhouse");
}
// Decks (Bibel decks.DECKS; Deckdateien public/campaign/decks/academy_<id>.txt), Spielstärke, Rückzieh-Typ
const CG = STORY.cardGift || {}, DP = STORY.duelPrize || {};
const DECKS = {
  xavi: { h: ["Gon, the Frostbringer", "Broghan, the Frozen Guardian of the North", "Fiedel, the Mercenary Mage"], a: ["Magic Arts", "Resistance", "Toughness", "Decay Magic", "Destruction Magic", "Summoning Magic"],
    m: ["Icebolt", "Frost Breaker", "Instant Cryo Stasis", "Icy Grave", "Iceage", "Cold Coffin", "Ice Sculpture Garden", "Slippery Ice", "Icy Slime", "Slippery Snowman", "Cold-Hearted Yuki-Onna", "Snow Cannon", "Heart of Ice", "Blade of the Frostbringer", "Juice", "Treasure Chest", "Golden Ankh", "Strong Shield"],
    p: ["Elixir of Cold", "Elixir of Quickness", "Petrifying Potion"], k: ["Gon, the Frostbringer", "Ice Sculpture Garden", "Icebolt", "Icy Slime"] },
  ansel: { h: ["Güldefaber, the King of Dwarfs", "Layn, Defender of Deri", "Diamond, the Keeper of Peace"], a: ["Toughness", "Wealth", "Leadership", "Fighting", "Summoning Magic", "Support Magic"],
    m: ["Heavy Hit", "Attack", "Quick Attack", "Steam Dwarf Miner", "Steam Dwarf Engineer", "Steam Dwarf Brewer", "Stoneskin", "Wheels", "Future Tech Gear", "Future Tech Weathercock", "Earth-Shattering Hammer, Relic of Deri", "Strong Shield", "Cloud Pillow", "Treasure Chest", "Golden Ankh"],
    p: ["Elixir of Strength", "Healing Potion", "Elixir of Quickness"], k: ["Güldefaber, the King of Dwarfs", "Stoneskin", "Future Tech Weathercock", "Earth-Shattering Hammer, Relic of Deri"] },
  hattie: { h: ["Maya, the Nature Fairy", "Barker, the Monster Tamer", "Bubbles, the Bouncy Bunny"], a: ["Friendship", "Summoning Magic", "Training", "Toughness", "Trapping", "Destruction Magic"],
    m: ["Bird", "Cute Bird", "Scavenging Crane", "Assault Eagle", "Man-Eater Birds", "Crying Seagulls", "Sacred Cattle", "Hammer Horse", "Inconspicuous Lawn Gnome", "Cute Bunny", "Booby Trap", "Field Standard", "Capture Net", "Golden Apple", "Juice", "Treasure Chest", "Golden Ankh", "Warhorse"],
    p: ["Healing Potion", "Elixir of Recovery", "Elixir of Strength"], k: ["Inconspicuous Lawn Gnome", "Bird", "Sacred Cattle", "Field Standard"] },
};
if (CG.addDeck) for (const [id, d] of Object.entries(DECKS)) CG.addDeck(id, d);
if (DP.skill) Object.assign(DP.skill, { xavi: 4, ansel: 5, hattie: 3 });
if (DP.backType) Object.assign(DP.backType, { xavi: "friendly", ansel: "proud", hattie: "keen" });
if (DP.scene) for (const id of Object.keys(DECKS)) DP.scene(id);   // dprize_<id> (49-card-gifts.js legt sie nur für die Besetzung beim Laden an)

// ═══════════ Gruppen (für die Eis-Zutaten: „die erste Person dieser Gruppe, die dir heute wohlgesinnt wird“) ═══════════
const KIDS = new Set(["georgie", "branden", "nell", "leo", "luz"]);
const STAFF = new Set(["ashdown", "blum", "camille", "chuck", "hana", "helical", "odalys", "vicar", "rox", "santangel", "silas", "vivienne"]);
const STUDENTS = new Set(("anni ashton baraka baylee bex brant cas cati dmitri dom eberhart ed eloise felix fiona freya gani gideon hedda imara inya jessica " +
  "junho kenji keoni leona lilia livvie lucas magnus maisie marit mikoto nathan noor octavia ophelia pilar pippa priya rafa rana sammy saoirse sebastian shirin " +
  "sunny tariq tavita teobalt thandi tobias tomi trixie victoria viktor willas wren zeynep").split(" "));
const VISITORS = new Set(["rowan", "isolde", "marrow", "rex"]);
const groupOf = (id) => KIDS.has(id) ? "kid" : STAFF.has(id) ? "staff" : STUDENTS.has(id) ? "student" : VISITORS.has(id) ? null : ((STORY.world.cast || {})[id] ? "town" : null);

// ═══════════ Snacks ═══════════
const SNACK = { "Ginger Biscuits": "ginger", "Coconut Rolls": "coconut", "Bacon Roll": "bacon", "Currant Bun": "currant", "Stroopwafel": "stroop", "Early Bird Pretzel": "pretzel" };
const SNACK_SAY = {
  ginger: "Snappy, hot with ginger, and gone in four bites. You feel like being generous with somebody today.",
  coconut: "Soft, sweet and shedding coconut everywhere. Your eyes keep going to the ground, as if something might be lying there.",
  bacon: "Salt, fat, mustard, warm bread. You feel ready to win something, and to be paid properly for it.",
  currant: "Sticky and comforting, like a hand on your shoulder. Whatever you lose today, it won't sting quite as much.",
  stroop: "The caramel stretches between your teeth. For some reason you are thinking about fish prices.",
  pretzel: "Hot, glossy, salty. You were first today. The next Card Bread feels like it owes you something.",
};
const snackOn = (s, id) => !!(s && s.snack && s.snack.id === id && !s.snack.spent);
const iceOn = (s, k) => !!(s && s.ice && Array.isArray(s.ice.ings) && s.ice.ings.indexOf(k) >= 0);

// ═══════════ Eis: Zutaten ═══════════
const ING = {
  vanilla: { name: "Vanilla", base: true, tag: "a little later to bed", fx: "ten more minutes awake tonight" },
  chocolate: { name: "Dark Chocolate", base: true, tag: "+1 coin per duel prize", fx: "one extra Smug Coin for every table prize you win today" },
  strawberry: { name: "Strawberry", base: true, tag: "classmates", fx: "the first classmate who warms to you today warms a little more" },
  mint: { name: "Mint", base: true, tag: "quicker walks", fx: "your first eight crossings from one area to the next take no time at all" },
  lemon: { name: "Lemon", base: true, tag: "cheaper flour and smoking", fx: "flour and Ox's smoking fee cost one Smug Coin less today" },
  honey: { name: "Honey", tag: "townsfolk, a bit later", fx: "five more minutes awake, and the first townsperson who warms to you today warms a little more" },
  fig: { name: "Wild Fig", tag: "staff, a bit later", fx: "five more minutes awake, and the first teacher or staff member who warms to you today warms a little more" },
  salt: { name: "Sea Salt", tag: "+1 coin per fish", fx: "Ox pays one extra Smug Coin per fish today" },
  cream: { name: "Farm Cream", tag: "kids, a bit later", fx: "five more minutes awake, and the first kid who warms to you today warms a little more" },
};
const INGS = Object.keys(ING), SPECIAL = ["honey", "fig", "salt", "cream"];
const LATE = { vanilla: 10, honey: 5, fig: 5, cream: 5 };
const GROUP_ING = { student: "strawberry", town: "honey", staff: "fig", kid: "cream" };
const unlocked = (s, k) => !!ING[k] && (ING[k].base || !!(s.flags || {})["fd_ing_" + k]);
const FLAVORS = ["Harbor Fog", "Sunburn Sunday", "Lighthouse Swirl", "Gull Thief", "Low Tide Ripple", "Caldera Crumble", "Ferry Day Fudge", "Midnight Draft",
  "Wildcard Whip", "Tidepool Twist", "Smug Coin Sundae", "Mulligan Mash", "Top Deck Delight", "Bonfire Brittle", "Second Chance Chip", "Heat Wave Ripple"];
const daily = (s) => {   // Sorte des Tages: Name und drei Zutaten, fest je Tag (aus allem, was Rowan schon freigeschaltet hat)
  const pool = INGS.filter(k => unlocked(s, k)), h = HASH("ice|" + s.day), out = [];
  let x = h; while (out.length < 3 && pool.length) { const k = pool[x % pool.length]; if (out.indexOf(k) < 0) out.push(k); x = Math.floor(x / 7) + 13 * (out.length + 1); }
  return { name: FLAVORS[h % FLAVORS.length], ings: out };
};
const ingList = (ks) => { const n = ks.map(k => ING[k].name.toLowerCase()); return n.length > 1 ? n.slice(0, -1).join(", ") + " and " + n[n.length - 1] : (n[0] || ""); };
const iceToday = (s) => s.iceDay === s.day;
const eatIce = (s, ks, name) => { s.ice = { ings: ks.slice(0, 3), name, at: s.minutes, mint: 0, grp: {} }; s.iceDay = s.day; V(s).fd_stamps = (V(s).fd_stamps || 0) + 1; V(s).fd_ices = (V(s).fd_ices || 0) + 1; };
const iceFx = (s) => (s.ice ? "For the rest of the day: " + s.ice.ings.map(k => ING[k].fx).join("; ") + "." : "");

// ═══════════ Wind (Mühle) ═══════════
const windy = (s) => {
  let plan = null; try { if (STORY.weather && STORY.weather.plan) plan = STORY.weather.plan(s.day); } catch (e) { plan = null; }
  if (Array.isArray(plan) && plan.length >= 19) {
    const d = plan.slice(6, 19);
    if (d.indexOf("storm") >= 0) return false;                                 // Sturm: die Flügel bleiben festgebunden
    if (d.filter(t => t === "fog").length >= 4) return false;                  // Nebel liegt still: Flaute
    if (d.filter(t => t === "cloudy" || t === "rain").length >= 3) return true;  // wechselhaft: Wind
  }
  return HASH("wind|" + s.day + "|" + (V(s).wx_seed || 0)) % 3 === 0;          // klare Tage: jeder dritte ungefähr
};
const stormy = (s) => { try { const p = STORY.weather && STORY.weather.plan ? STORY.weather.plan(s.day) : null; return Array.isArray(p) && p.slice(6, 19).indexOf("storm") >= 0; } catch (e) { return false; } };
const dry = (s) => { try { return !(STORY.weather && STORY.weather.wet && STORY.weather.wet(s)); } catch (e) { return true; } };

// ═══════════ Mehl, Backen, Essensgeschenke ═══════════
const FLOUR = "Bag of Flour";
const honeyItem = (s) => Object.keys(s.items || {}).find(k => /Honey$/.test(k) && s.items[k] > 0) || null;
const canBake = (s) => has(s, FLOUR);
// Essensgeschenke: Name → [Geschenk-Id (PPSPR.gifts), Lieblingsfiguren] (spiegelt „for“ in sprites-items.js; g2_bacon_roll: sprites-gifts-2.js)
const FG = {
  "Bag of Flour": ["fd_flour", ["odalys", "rafa", "marisol", "jessica", "thandi", "mika"]],
  "Homemade Loaf": ["fd_loaf", ["tamsin", "baraka", "livvie", "odalys", "bram"]],
  "Honey Cake": ["fd_honeycake", ["baylee", "hattie"]],
  "Fig Rolls": ["fd_figrolls", ["ansel", "imogen"]],
  "Kippers": ["fd_kippers", ["tamsin", "hob", "rafa"]],
  "Smoked Fillet": ["fd_fillet", ["marisol", "fergus", "hob"]],
  "Smoked Delicacy": ["fd_delicacy", ["augustin", "laszlo", "ines"]],
  "Bacon Roll": ["g2_bacon_roll", ["dex"]],
};
const SMOKED = ["Kippers", "Smoked Fillet", "Smoked Delicacy"];
const FG_HATE = { hedda: SMOKED, trixie: SMOKED };
const FG_LOVE_LINE = {
  "Bag of Flour": "\"Real flour! Proper flour. Oh, you have no idea what I can do with this.\"",
  "Homemade Loaf": "\"You baked this? Yourself?\" A long, appreciative sniff. \"It's crooked. It's perfect.\"",
  "Honey Cake": "\"Honey cake!\" Sticky fingers already. \"Don't watch me eat it. Actually, watch. It's a compliment.\"",
  "Fig Rolls": "\"Fig rolls.\" A slow, real smile. \"Now that is a thing a person can have with tea.\"",
  "Kippers": "\"Kippers! From Ox's shed, I can smell it. Breakfast is sorted for a week.\"",
  "Smoked Fillet": "\"Smoked fillet. Oak, a bit of beech... Ox did this one properly. Thank you.\"",
  "Smoked Delicacy": "\"In a box. With a ribbon.\" It is opened very carefully. \"You shouldn't have. I'm very glad you did.\"",
  "Bacon Roll": "\"A bacon roll. Before ten. You absolute legend.\"",
};
const FG_SPECIAL = {
  odalys: { "Bag of Flour": "\"Mill flour! Mijo, where did you find this?\" She weighs the sack in her arms like a baby. \"Sunday, tortillas. You are invited. Bring an appetite.\"",
    "Homemade Loaf": "\"You baked in my kitchen and you cleaned up after?\" She cuts the end off and eats it standing. \"Good. Very good. Next time, more salt.\"" },
  tamsin: { "Homemade Loaf": "\"Bread on the bench.\" The old woman turns it over in her hands. \"Not Bram's. Yours. Huh.\" Admiral the gull leans in. \"Not for you.\"",
    "Kippers": "\"Kippers. Proper ones. Ox's shed.\" She tucks them into her coat. \"My Arthur smoked his own. Better than these. Don't tell Ox.\"" },
  bram: { "Homemade Loaf": "Bram turns the loaf over, taps the bottom, listens. A long pause. \"Hollow. Good.\" From Bram, it is a speech." },
  hob: { "Kippers": "\"Kippers!\" Hob holds them up to his good eye and then to Nelson. \"Nelson approves. Nelson always approves of kippers.\"" },
  dex: { "Bacon Roll": "\"A bacon roll. Before the shop opens.\" Dex looks at you as if you had brought him a first-print Hero. \"You understand me. Nobody understands me.\"" },
  ansel: { "Fig Rolls": "\"Fig rolls.\" He checks the clock. \"Ten to four. Sit. You'll have one with me, and we won't talk.\"" },
  hattie: { "Honey Cake": "\"HONEY CAKE.\" She points at a crow on the fence. \"Don't even THINK about it, Pecksniff.\"" },
  baylee: { "Honey Cake": "\"Honey cake?\" A grin that takes up the whole porch. \"Dude. I would fix a hundred chairs for this.\"" },
};
const NO_GIFT = new Set(["rowan", "marrow", "lilia"]);
const fgHave = (s) => Object.keys(FG).some(n => has(s, n));
const canFoodGift = (s, id) => !!s && !NO_GIFT.has(id) && !!(STORY.world.cast || {})[id] && !!(s.flags || {})["met_" + id] && !(s.flags || {})["follow_" + id]
  && (s.vars || {})["gift_day_" + id] !== s.day && fgHave(s);
function fgReact(id, name) {
  const [gid, love] = FG[name], hate = (FG_HATE[id] || []).indexOf(name) >= 0, lv = love.indexOf(id) >= 0, low = name.toLowerCase();
  const kind = lv ? "love" : hate ? "hate" : "ok";
  const line = (FG_SPECIAL[id] || {})[name] || (lv ? FG_LOVE_LINE[name] : hate ? "\"Oh. " + cap(low) + ".\" It is held a little away from the body. \"That's... kind. Thanks.\"" : "\"" + cap(low) + "? For me? That's nice of you. Thanks, Rowan.\"");
  const steps = [N("You take the " + low + " out of your bag and hold " + (/s$/.test(name) ? "them" : "it") + " out."),
    { run: (s) => { take(s, name); V(s)["gift_day_" + id] = s.day; V(s).gifts_given = (V(s).gifts_given || 0) + 1; s.flags["gift_" + id + "_" + gid] = true;
      (s.giftLog = s.giftLog || []).push([gid, id, s.day, kind]); if (s.giftLog.length > 60) s.giftLog.shift(); } },
    line.charAt(0) === "\"" ? { say: id, text: ADDRFIX(id, line) } : N(line)];   // ADDRFIX: feste Anrede (Jessica, Gideon, Anni, Kirishima; 05-helpers.js)
  if (lv) steps.push(AFF(id, 3, "Loved the " + low + " you gave"), NOTE(id, "Lit up at the " + low + " you gave."));
  else if (hate) steps.push(AFF(id, -1, "Did not care for the " + low), NOTE(id, "Was not taken with the " + low + " you gave."));
  else steps.push(AFF(id, 1, "A little present"));
  steps.push(Object.assign(AFF(id, 1, "Ginger biscuits: a warmer thank-you"), { when: (s) => snackOn(s, "ginger") && kind !== "hate" }),
    { when: (s) => snackOn(s, "ginger"), run: (s) => { s.snack.spent = true; } });
  return steps;
}
function fgiveScene(id) {
  if (NO_GIFT.has(id) || !(STORY.world.cast || {})[id]) return null;
  const nm = "fgive_" + id; if (STORY.scenes[nm]) return nm;
  scene(nm, { steps: [
    { prompt: "What do you give?", choice: Object.keys(FG).map(n => ({ text: "The " + n.toLowerCase() + ".", when: HAS(n), steps: fgReact(id, n) }))
      .concat([{ text: "Never mind.", steps: [N("You leave it in your bag for now.")] }]) }] });
  return nm;
}
STORY.talkExtra = STORY.talkExtra || [];
STORY.talkExtra.push((id) => { const sc = fgiveScene(id); return sc ? [{ text: "Give [[" + id + "|them]] something to eat.", hint: "Gift", when: (s) => canFoodGift(s, id), steps: [{ scene: sc }] }] : []; });

// Ginger Biscuits auch bei Trinket- und Kartengeschenken (48-finds.js give_<id>, 49-card-gifts.js cgift_<id>): Vorher-/Nachher-Vergleich
// von gift_day_<id> und cardgift_day_<id>; nur wenn wirklich etwas verschenkt wurde (cgift bricht ohne Wahl mit end ab).
const giftKey = (s, id) => String((s.vars || {})["gift_day_" + id]) + "|" + String((s.vars || {})["cardgift_day_" + id]);
const gingerWrap = (nm, id) => {
  const sc = nm && STORY.scenes[nm]; if (!sc || sc.__fd || !Array.isArray(sc.steps)) return;
  const gave = (s) => giftKey(s, id) !== V(s)._fd_g0 && snackOn(s, "ginger");
  sc.steps.unshift({ run: (s) => { V(s)._fd_g0 = giftKey(s, id); } });
  sc.steps.push(Object.assign(AFF(id, 1, "Ginger biscuits: a warmer thank-you"), { when: gave }), { when: gave, run: (s) => { s.snack.spent = true; } }, { run: (s) => { delete V(s)._fd_g0; } });
  sc.__fd = true;
};
const wrapGive = (o, k, pre) => {
  if (!o || typeof o[k] !== "function" || o[k].__fd) return; const f = o[k];
  o[k] = function (id) { const nm = f.apply(this, arguments); try { gingerWrap(nm, id); } catch (e) {} return nm; }; o[k].__fd = true;
  for (const nm of Object.keys(STORY.scenes)) if (nm.indexOf(pre) === 0) gingerWrap(nm, nm.slice(pre.length));
};
wrapGive(STORY.finds, "giveScene", "give_"); wrapGive(STORY.cardGift, "giveScene", "cgift_");

// Coconut Rolls: Münzfunde (48-finds.js find_<id> mit Münzen) heute +2 SC
for (const [nm, sc] of Object.entries(STORY.scenes)) {
  if (nm.indexOf("find_") !== 0 || !sc || !Array.isArray(sc.steps) || sc.__fd) continue;
  if (!sc.steps.some(st => st && typeof st.coins === "number" && st.coins > 0)) continue;
  sc.steps.push({ when: (s) => snackOn(s, "coconut"), coins: 2, text: "A few flakes of coconut fall out of your pocket as you crouch, and right where they land, two more coins are glinting in the dirt." });
  sc.__fd = true;
}

// ═══════════ Räucherei ═══════════
const RAW_PRICE = { common: 4, uncommon: 8, rare: 15, legendary: 40 };
const SMOKE_OF = { common: "Kippers", uncommon: "Smoked Fillet", rare: "Smoked Delicacy" };
const SMOKE_PRICE = { "Kippers": 9, "Smoked Fillet": 17, "Smoked Delicacy": 32 };
const FISH = () => { const it = (typeof window !== "undefined" && window.PPSPR && window.PPSPR.items) || {}; const o = {};
  for (const v of Object.values(it)) if (v && (v.kind === "fish" || v.cat === "fish") && v.name) o[v.name] = v.rarity || "common"; return o; };
const rawHeld = (s) => { const f = FISH(); return Object.keys(s.items || {}).filter(k => f[k] && s.items[k] > 0); };
const smokable = (s) => { const f = FISH(); return rawHeld(s).filter(k => SMOKE_OF[f[k]]); };
const smokeFee = (s) => Math.max(1, 2 - (iceOn(s, "lemon") ? 1 : 0));
const smokeN = (s) => smokable(s).reduce((a, k) => a + s.items[k], 0);
const readyBatches = (s) => (s.smoke || []).filter(b => b.ready <= s.day);
const smokedHeld = (s) => SMOKED.filter(n => has(s, n));
const fishBonus = (s) => (snackOn(s, "stroop") ? 2 : 0) + (iceOn(s, "salt") ? 1 : 0);
const AFTERNOON = (s) => s.minutes >= 720;

// ═══════════ Duelle: Tischpreis (49-card-gifts.js dprize_<id>) ═══════════
function duel(s, id, mode) {
  const v = V(s), msg = [];
  if (mode === "win") {
    if (snackOn(s, "bacon")) { s.coins = (s.coins || 0) + 4; s.snack.spent = true; msg.push("You are still full of bacon roll and grinning about it; [[" + id + "|your opponent]] rolls their eyes and rounds the prize up by four Smug Coins."); }
    if (iceOn(s, "chocolate")) { s.coins = (s.coins || 0) + 1; msg.push("One more coin turns up stuck to a smear of dark chocolate on your sleeve. Somehow that counts."); }
  } else if (mode === "lose" && v.dp_stake) {
    if (snackOn(s, "currant")) { const r = Math.min(3, v.dp_stake); s.coins = (s.coins || 0) + r; s.snack.spent = true; msg.push("You look so sorry for yourself, currant bun and all, that [[" + id + "|your opponent]] hands " + WORDS(r) + " of the coins back."); }
  }
  if (msg.length) v._sn_msg = msg.join(" "); else delete v._sn_msg;
}

// ═══════════ Card Bread ═══════════
const breadLeft = (s) => 3 - (V(s).fd_bread_d === s.day ? (V(s).fd_bread_n || 0) : 0);
function breadCards(s) {
  const R = STORY.reward; if (!R) return [];
  const n = snackOn(s, "pretzel") ? 2 : 1, p = R.pool(), out = [];
  if (n === 2) s.snack.spent = true;
  for (let i = 0; i < n; i++) out.push([p[Math.floor(Math.random() * p.length)], 1, R.roll("BREAD")]);
  return out;
}

// ═══════════ Öffentliche Schnittstelle (snacks.js, 94-town-a.js Bram, 94-town-c.js Ox, 49-card-gifts.js) ═══════════
Object.assign(FD, {
  SNACK, SNACK_SAY, ING, INGS, FG, SMOKED, groupOf, snackOn, iceOn, windy, canBake, breadLeft, breadCards, fishBonus, duel, daily,
  isSnack: (name) => !!SNACK[name] || name === "Card Bread",
  late: (s) => { if (!s || !s.ice) return 0; let m = 0; for (const k of s.ice.ings || []) m += LATE[k] || 0; return m; },
  walk: (s, m0) => { if (!iceOn(s, "mint") || (s.ice.mint || 0) >= 8) return m0; s.ice.mint = (s.ice.mint || 0) + 1; return Math.max(0, m0 - 1); },
  affBonus: (s, id) => {
    const g = groupOf(id), k = g && GROUP_ING[g]; if (!k || !iceOn(s, k)) return null;
    const grp = s.ice.grp = s.ice.grp || {}; if (grp[g]) return null; grp[g] = s.day;
    return { n: 1, why: ING[k].name + " ice cream" };
  },
  smokeTopic: (s) => !!(s.flags || {}).t8_ox_smokehouse && ((AFTERNOON(s) && smokeN(s) > 0) || readyBatches(s).length > 0 || smokedHeld(s).length > 0),
  note: (s) => {
    const out = [];
    if (s.snack && !s.snack.spent) out.push("Active snack: " + (Object.keys(SNACK).find(n => SNACK[n] === s.snack.id) || s.snack.id) + ". It wears off when you sleep.");
    else if (s.snackDay === s.day) out.push("You have had your snack for today. Anything else is just hunger.");
    if (s.ice) out.push("Ice cream today: " + (s.ice.name ? s.ice.name + ", " : "") + ingList(s.ice.ings) + ".");
    return out.join(" ");
  },
});

// ═══════════ Szenen: Bäckerei (Bram) ═══════════
{ const B = say("bram");
const odd = (s) => s.day % 2 === 1;
const before = (m) => (s) => s.minutes < m;
const COINS_ = (n) => (s) => (s.coins || 0) >= n;
const sold = (s, k) => V(s)[k] === s.day;
scene("fd_bakery", { steps: [
  B((s) => s.minutes >= 540
    ? (breadLeft(s) > 0 ? "\"Not much. " + cap(WORDS(breadLeft(s))) + " card bread. Some " + (odd(s) ? "ginger" : "coconut") + ". Broken ones.\"" : "\"Not much. Some " + (odd(s) ? "ginger" : "coconut") + ". Broken ones. Come at five.\"")
    : "\"Card bread. " + (odd(s) ? "Ginger" : "Coconut") + ". Currant buns. Stroopwafels." + (!sold(s, "fd_bacon_d") && s.minutes < 450 ? " One bacon roll, for whoever is first." : "") + "\""),
  { choice: [
    O("Card Bread. (4 Smug Coins)", [{ coins: -4 }, GET("Card Bread"), { run: (s) => { const v = V(s); if (v.fd_bread_d !== s.day) { v.fd_bread_d = s.day; v.fd_bread_n = 0; } v.fd_bread_n++; } },
      { when: NF("fd_bread_told"), say: "bram", text: "\"There's a card in it. Wax paper. Don't bite hard.\" A pause. \"Mostly the cheap ones. Sometimes not.\"" },
      { when: F("fd_bread_told"), say: "bram", text: "\"Card bread. Don't bite hard.\"" },
      { flag: "fd_bread_told" }, LEARN("bram_x_card_bread")], { when: (s) => COINS_(4)(s) && breadLeft(s) > 0, hint: "Shop" }),
    O("Ginger biscuits. (3 Smug Coins)", [{ coins: -3 }, GET("Ginger Biscuits"), B("\"Ginger. Today.\"")], { when: (s) => odd(s) && COINS_(3)(s) }),
    O("A bag of coconut rolls. (3 Smug Coins)", [{ coins: -3 }, GET("Coconut Rolls"), B("\"Coconut. Good choice.\"")], { when: (s) => !odd(s) && COINS_(3)(s) }),
    O("The bacon roll. (4 Smug Coins)", [{ coins: -4 }, GET("Bacon Roll"), { run: (s) => { V(s).fd_bacon_d = s.day; } }, B("\"First. Good.\"")], { when: (s) => COINS_(4)(s) && s.minutes < 450 && !sold(s, "fd_bacon_d") }),
    O("A currant bun. (3 Smug Coins)", [{ coins: -3 }, GET("Currant Bun"), B("\"For a bad day. Or before one.\"")], { when: (s) => COINS_(3)(s) && before(540)(s) }),
    O("A stroopwafel. (2 Smug Coins)", [{ coins: -2 }, GET("Stroopwafel"), B("\"My grandmother's iron.\" He does not elaborate.")], { when: (s) => COINS_(2)(s) && before(540)(s) }),
    O("\"Have you got anything gluten-free?\"", [N("A long, flat pause. Somewhere inside, the oven ticks."), B("\"No.\""), LEARN("bram_dislike_1"), DOWN("bram", "Asked for gluten-free")], { when: NF("t8_bram_gf"), flag: "t8_bram_gf" }),
    O("\"Just saying hello.\"", [B("\"Hello.\"")])] },
  { when: (s) => !(s.flags || {}).fd_snack_told && Object.keys(SNACK).some(n => has(s, n)), text: "(Snacks from the bakery do something small for you, but only the first one you eat each day. Eat them from your Bag in Pockets.)" },
  { when: (s) => Object.keys(SNACK).some(n => has(s, n)), flag: "fd_snack_told" },
] });
// Frühaufsteher-Brezel: wer vor 06:00 als Erster durch die Tür kommt. Rowan wacht sonst um 7 auf; den Wecker auf halb sechs stellt
// das Thema „bram_early“ (vars.fd_alarm = Tag des Weckens, Haken in der Szene „sleep“ unten). An etwa jedem dritten Tag war jemand schneller.
const firstIn = (s) => s.minutes < 360 && HASH("pretzel|" + s.day) % 3 !== 0;
scene("fd_pretzel", { steps: [
  { when: firstIn, text: "Bram looks at the door, at you, at the clock over the oven. Then he takes a pretzel off the rack with the tongs, still too hot to hold, and puts it in a paper bag." },
  { when: firstIn, say: "bram", text: "\"First one in. Every day the first one gets the pretzel.\" A nod. \"Today, you.\"" },
  Object.assign(GET("Early Bird Pretzel"), { when: firstIn }),
  Object.assign(UP("bram", "First one through the door"), { when: (s) => firstIn(s) && !(s.flags || {}).fd_pretzel_once }),
  { when: firstIn, flag: "fd_pretzel_once" },
  { when: (s) => !firstIn(s), say: "bram", text: (s) => "\"No.\" He nods at the empty hook by the door. \"" + ["Hedda. Five-thirty. Again.", "Ox's boy, on the way to the boats.", "Elowen. For her lodger.", "Cati. She runs."][HASH("who|" + s.day) % 4] + "\" A pause. \"Tomorrow. Earlier.\"" },
  { run: (s) => { V(s).fd_pretzel_d = s.day; } },
  LEARN("bram_x_pretzel"),
] });
}

// Wecker (bram_early): Rowan wacht am gewählten Morgen um 05:30 auf statt um 7 (Schritt direkt nach dem Wecken in 45-days.js „sleep“)
try {
  const sl = STORY.scenes.sleep, st = sl && sl.steps;
  const i = Array.isArray(st) ? st.findIndex(x => x && typeof x.run === "function" && /tfMorning/.test(String(x.run))) : -1;
  if (i >= 0 && !sl.__fdAlarm) {
    st.splice(i + 1, 0, { when: (s) => (s.vars || {}).fd_alarm === s.day, run: (s) => { s.minutes = 330; s.vars.fd_alarm_woke = s.day; delete s.vars.fd_alarm; } });
    const j = st.findIndex((x, k) => k > i && x && x.fx === "fadein");
    if (j >= 0) st.splice(j + 1, 0, { when: (s) => (s.vars || {}).fd_alarm_woke === s.day && s.minutes === 330, think: "The alarm. Half past five, still dark, and the whole row asleep. Somewhere in the Old Lanes an oven is already hot." });
    sl.__fdAlarm = true;
  }
} catch (e) {}

// ═══════════ Szenen: Backen (Bram ab 9 Uhr, Mama's Kitchen) ═══════════
const BAKE_CHOICES = (who) => [
  O("A plain loaf.", [{ run: (s) => { take(s, FLOUR); } }, { time: 50 }, N("You weigh, knead, wait, knead again, and wait some more. The loaf comes out of the oven a little lopsided and smelling like a reason to get up in the morning."), GET("Homemade Loaf"), { run: (s) => { V(s).fd_baked = (V(s).fd_baked || 0) + 1; } }], { when: HAS(FLOUR) }),
  O("A honey cake.", [{ run: (s) => { take(s, FLOUR); const h = honeyItem(s); if (h) take(s, h); } }, { time: 60 }, N("The honey goes in warm and the whole " + (who === "bram" ? "bakery" : "kitchen") + " smells like a summer field. The cake comes out dark gold and sticky on every side."), GET("Honey Cake"), { run: (s) => { V(s).fd_baked = (V(s).fd_baked || 0) + 1; } }], { when: (s) => has(s, FLOUR) && !!honeyItem(s) }),
  O("Fig rolls.", [{ run: (s) => { take(s, FLOUR); take(s, "Wild Figs"); } }, { time: 60 }, N("You stew the figs down to a dark jam, roll it into short pastry and cut the logs fat. Two break. You eat those. The rest are yours."), GET("Fig Rolls"), { run: (s) => { V(s).fd_baked = (V(s).fd_baked || 0) + 1; } }], { when: (s) => has(s, FLOUR) && has(s, "Wild Figs") }),
  O("\"Not right now.\"", [], {})];
scene("fd_bake_bram", { steps: [
  { run: (s) => { V(s)._fd_b0 = V(s).fd_baked || 0; } },
  { when: NF("fd_bake_bram_once"), say: "bram", text: "\"Shelves are empty. Oven's still hot.\" He looks at your sack of flour, then at you. \"Your flour. My oven. No charge.\"" },
  { when: F("fd_bake_bram_once"), say: "bram", text: "\"Oven's hot.\"" },
  { prompt: "What do you bake?", choice: BAKE_CHOICES("bram") },
  { when: (s) => (V(s).fd_baked || 0) > (V(s)._fd_b0 || 0), text: "Bram taps the bottom of what you made and listens. \"Hm. Good.\"" },
  Object.assign(UP("bram", "Baked in his oven, and quietly"), { when: (s) => !(s.flags || {}).fd_bake_bram_once && (V(s).fd_baked || 0) > (V(s)._fd_b0 || 0) }),
  { when: (s) => !(s.flags || {}).fd_bake_bram_once && (V(s).fd_baked || 0) > (V(s)._fd_b0 || 0), say: "bram", text: "\"Old Tamsin likes a loaf. Mama Odalys, at your school, likes mill flour. Marisol too. For noodles.\"" },
  Object.assign(LEARN("bram_x_oven", "gw_fd_loaf_tamsin", "gw_fd_flour_odalys", "gw_fd_flour_marisol"), { when: (s) => !(s.flags || {}).fd_bake_bram_once && (V(s).fd_baked || 0) > (V(s)._fd_b0 || 0) }),
  { when: (s) => (V(s).fd_baked || 0) > (V(s)._fd_b0 || 0), run: (s) => { s.flags.fd_bake_bram_once = true; } },
] });
scene("fd_bake_commons", { steps: [
  { run: (s) => { V(s)._fd_b0 = V(s).fd_baked || 0; } },
  { when: NF("fd_bake_commons_once"), text: "A card is pinned over the big oven in Mama Odalys's handwriting: STUDENTS MAY BAKE OUTSIDE COOKING HOURS. CLEAN UP OR I WILL FIND YOU. — O." },
  { when: F("fd_bake_commons_once"), text: "The big oven ticks as it heats. The card over it still says CLEAN UP OR I WILL FIND YOU." },
  { prompt: "What do you bake?", choice: BAKE_CHOICES("commons") },
  { when: (s) => (V(s).fd_baked || 0) > (V(s)._fd_b0 || 0), text: "You wipe down the counter, wash the bowl, put the flour back exactly where it was. Somewhere, you feel, Mama Odalys nods." },
  { when: (s) => (V(s).fd_baked || 0) > (V(s)._fd_b0 || 0), flag: "fd_bake_commons_once" },
  LEARN("odalys_x_kitchen"),
] });

// ═══════════ Szenen: Räucherei (Ox) ═══════════
{ const X = say("tomasz");
scene("fd_smoke_intro", { steps: [
  X("\"The shed at the end of Fishers' Row? MINE. Afternoons. Oak chips, a little beech, twenty hours of smoke.\" He kisses his fingers. \"Fish goes in cheap. Comes out EXPENSIVE.\""),
  X("\"The boats bring it, I smoke it. One night! Tomorrow it costs double, and they buy it back from me, the same men, and say THANK you. Everybody wins. Except the fish.\""),
  X("\"Herring, mackerel, the little ones: kippers. The good ones: fillet. The rare ones: in a box, with a ribbon, for the mayor.\" He leans in. \"Hob loves kippers. Old Tamsin too. Marisol buys fillet for her broth. Never tell Hedda what's in the shed.\""),
  LEARN("tomasz_x_smokehouse", "gw_fd_kippers_hob", "gw_fd_kippers_tamsin", "gw_fd_fillet_marisol"),
] });
scene("fd_smoke", { steps: [
  X((s) => readyBatches(s).length ? "\"YOURS! Out of the smoke this morning. Look at the color. Look at it.\"" : "\"Smoke's going. What have you got?\""),
  { prompt: "At the smokehouse", choice: [
    O("Collect the smoked fish.", [{ run: (s) => { const keep = []; for (const b of s.smoke || []) { if (b.ready <= s.day) give(s, b.name, b.n); else keep.push(b); } s.smoke = keep; } },
      N("Ox wraps everything in waxed paper and string, very fast, very neatly, like a man who has done it ten thousand times.")], { when: (s) => readyBatches(s).length > 0 }),
    O("Hand over your raw fish for the smoker.", [
      { run: (s) => { const f = FISH(), fee = smokeFee(s), batch = {}; let n = 0;
        for (const k of smokable(s)) { const c = s.items[k], nm = SMOKE_OF[f[k]]; batch[nm] = (batch[nm] || 0) + c; n += c; delete s.items[k]; }
        s.coins = Math.max(0, (s.coins || 0) - n * fee); s.smoke = s.smoke || [];
        for (const [nm, c] of Object.entries(batch)) s.smoke.push({ name: nm, n: c, ready: s.day + 1 });
        V(s)._fd_sm = n; V(s)._fd_fee = n * fee; V(s).fd_smoked = (V(s).fd_smoked || 0) + n; } },
      X((s) => "\"" + cap(WORDS(V(s)._fd_sm || 0)) + " fish, " + WORDS(V(s)._fd_fee || 0) + " coins for the smoke. Tomorrow. Not before. Smoke does not hurry for anybody.\""),
      { when: (s) => iceOn(s, "lemon"), text: "He knocks a coin off per fish when he smells the lemon ice cream on you. \"Lemon. My mother's favorite. Fine. FINE.\"" },
      { when: (s) => rawHeld(s).length > 0, say: "tomasz", text: "He pushes the last one back across the trestle. \"THAT one I don't smoke. That one goes on a wall.\"" }],
      { when: (s) => AFTERNOON(s) && smokeN(s) > 0 && (s.coins || 0) >= smokeN(s) * smokeFee(s) }),
    O("Sell the smoked fish to Ox.", [
      { run: (s) => { const b = fishBonus(s); let sum = 0, n = 0; for (const k of smokedHeld(s)) { sum += (SMOKE_PRICE[k] + b) * s.items[k]; n += s.items[k]; delete s.items[k]; }
        s.coins = (s.coins || 0) + sum; V(s).t8_ox_last = sum; V(s).fd_smoke_sold = (V(s).fd_smoke_sold || 0) + n; } },
      X((s) => "\"Smoked! SOLD! To me! " + cap(WORDS(V(s).t8_ox_last || 0)) + " coins, and I'm robbing myself.\"")], { when: (s) => smokedHeld(s).length > 0 }),
    O("\"Just looking.\"", [X("\"Looking is free. Smelling is free. Smoke gets in your coat for free too.\"")])] },
  { run: (s) => { delete V(s)._fd_sm; delete V(s)._fd_fee; } },
] });
}

// ═══════════ Krämer am Markt (market__0): Mehl ═══════════
scene("fd_grocer", { steps: [
  { when: (s) => !SHOPS_OPEN(s), text: "Sacks of flour, rice and lentils lean against the counter. A card is tucked into the top one: NOT FOR SALE TILL THE ACADEMY'S RALLY IS DONE. THE ACADEMY IS PAYING US TO BE PATIENT. — MGMT." },
  { when: (s) => !SHOPS_OPEN(s), end: true },
  { text: "Sacks of flour, rice and lentils lean against the counter. The grocer is in the back, arguing with a delivery note. A tin with a slot in the lid says FLOUR 4 · HONEST PEOPLE ONLY." },
  { when: (s) => iceOn(s, "lemon"), text: "Someone has added underneath, in pencil: 3 IF YOU SMELL OF LEMONS. You decide that counts." },
  { prompt: "The flour sacks", choice: [
    O("Put the coins in the tin and take a bag of flour.", [{ coins: -4 }, GET(FLOUR), { run: (s) => { V(s).fd_groc_d = s.day; V(s).fd_groc_n = (V(s).fd_groc_d === s.day ? (V(s).fd_groc_n || 0) : 0) + 1; } },
      N("Mainland flour, a little gray, a little dusty. It will do.")], { when: (s) => !iceOn(s, "lemon") && (s.coins || 0) >= 4 }),
    O("Put three coins in the tin and take a bag of flour.", [{ coins: -3 }, GET(FLOUR), { run: (s) => { V(s).fd_groc_d = s.day; } }, N("Mainland flour, a little gray. The lemon was worth it.")], { when: (s) => iceOn(s, "lemon") && (s.coins || 0) >= 3 }),
    O("Leave it.", [])] },
] });

// ═══════════ Stellen auf der Karte ═══════════
scene("fd_figs", { steps: [
  { text: "The fig tree leans over the old well as if it wants to look in. The low branches are heavy with small purple figs; a few have split, and the wasps have found those first." },
  { when: (s) => V(s).fd_fig_d === s.day, text: "You have already picked the ripe ones within reach today. The rest need another day of sun." },
  { when: (s) => V(s).fd_fig_d === s.day, end: true },
  { choice: [
    O("Pick a handful.", [GET("Wild Figs", 2), { run: (s) => { V(s).fd_fig_d = s.day; } }, N("Warm from the sun and sticky. Two go in your bag. A third does not make it that far.")]),
    O("Leave them for the wasps.", [])] },
] });
scene("fd_salt", { steps: [
  { text: "At the edge of the salt marsh the mud has dried into shallow pans, and where the seawater has gone, it has left a white crust as thin as paper, crackling in the wind." },
  { when: (s) => V(s).fd_salt_d === s.day, text: "You have scraped the best of it already today. The tide will bring more." },
  { when: (s) => V(s).fd_salt_d === s.day, end: true },
  { choice: [
    O("Scrape some flakes into a twist of paper.", [GET("Flaky Sea Salt"), { run: (s) => { V(s).fd_salt_d = s.day; } }, N("The flakes are so light they nearly blow off your palm. You fold them up carefully.")]),
    O("Leave it.", [])] },
] });
if (typeof window !== "undefined") {
  window.ppSpotProviders = window.ppSpotProviders || [];
  window.ppSpotProviders.push(() => {
    const s = (typeof S !== "undefined") ? S : null; if (!s || s.day < 2) return [];
    const out = [], m = s.minutes;
    if (m >= 360 && m < 1260) out.push({ id: "fd:figs", label: "The fig tree over the well", map: "old_lanes", tx: 27, ty: 37, lid: "w_well_court", action: { id: "fd_figs", scene: "fd_figs" } });
    if (m >= 360 && m < 1200) out.push({ id: "fd:salt", label: "Salt crust on the mud", map: "saltings", tx: 21, ty: 33, lid: "w_bird_hide", action: { id: "fd_salt", scene: "fd_salt" } });
    if (DOW(s) !== 6 && m >= 480 && m < 1080) out.push({ id: "fd:grocer", label: "The flour sacks", map: "market__0", tx: 9, ty: 10, lid: "w_market", action: { id: "fd_grocer", scene: "fd_grocer" } });
    if (canBake(s) && ((m >= 540 && m < 1050) || (m >= 1200 && m < 1350))) out.push({ id: "fd:oven", label: "The blackened range", map: "commons__0", tx: 23, ty: 4, lid: "commons_kitchen", action: { id: "fd_bake_commons", scene: "fd_bake_commons" } });
    return out;
  });
}

// ═══════════ Plätze der neuen Figuren (Reise: w_terrace_view, w_windmill) ═══════════
const D2 = (s) => s.day >= 2;
PUT("xavi", "w_terrace_view", ["terraces", 44, 42], AND(D2, NOT(WDAYS(MON)), H("11:00", "19:00"), dry));                  // vor dem Strandpavillon
PUT("ansel", "w_windmill", ["fields__0", 6, 5], AND(NOT(WDAYS(SUN)), H("07:00", "18:00")));                                // in der Mühle
PUT("ansel", "w_windmill", ["fields", 51, 21], AND(WDAYS(SUN), H("10:00", "16:00")));                                      // sonntags vor der Mühlentür
const SCARECROW = AND(WDAYS(MON, WED, FRI), H("10:00", "13:00"));
PUT("hattie", "w_windmill", ["fields", 23, 20], AND(NOT(WDAYS(SUN)), H("06:00", "10:00")));                                // Hof, Melken und Eier
PUT("hattie", "w_windmill", ["fields", 16, 43], SCARECROW);                                                                 // am Maisfeld bei den Vogelscheuchen
PUT("hattie", "w_windmill", ["fields__1", 9, 11], AND(D2, H("10:00", "17:00"), NOT(SCARECROW)));                          // im Farmhaus

// ═══════════ Xavi Montes, Eisdiele am Strandpavillon ═══════════
{ const X = say("xavi");
const ICE_ = (s) => !iceToday(s);
const mixArr = (s) => { const m = V(s)._mix; return m === "x" ? null : (m ? String(m).split(",").filter(Boolean) : []); };
const mixLen = (s) => { const a = mixArr(s); return a ? a.length : -1; };
const round = (r) => ({ when: (s) => mixLen(s) === r, prompt: ["First scoop?", "Second scoop?", "Third scoop?"][r], choice: INGS.map(k => ({
    text: ING[k].name + " (" + ING[k].tag + ").", when: (s) => unlocked(s, k) && (mixArr(s) || []).indexOf(k) < 0,
    steps: [{ run: (s) => { V(s)._mix = (mixArr(s) || []).concat([k]).join(","); } }] }))
  .concat([{ text: "\"Actually, never mind.\"", steps: [{ run: (s) => { V(s)._mix = "x"; } }] }]) });
const bringTopic = (k, label, itemOf, cards, line) => TOPIC("xavi_bring_" + k, label, [
  { run: (s) => { const n = itemOf(s); if (n) take(s, n); s.flags["fd_ing_" + k] = true; } },
  X(line), N((s) => "Xavi chalks " + ING[k].name.toUpperCase() + " onto the bottom of his board, underlines it twice, and pushes a free cone across the counter at you." + (iceToday(s) ? " \"For later. No, eat it now. It's melting. The house rule is for the cones you PAY for.\"" : "")),
  STORY.reward.card(cards, { table: "JOB", from: "xavi" }),
  AFF("xavi", 2, "Brought him " + ING[k].name.toLowerCase() + " for the board"), LEARN("xavi_5"),
  { when: (s) => SPECIAL.every(x => (s.flags || {})["fd_ing_" + x]) && !(s.flags || {}).fd_ice_all, flag: "fd_ice_all" },
  { when: (s) => SPECIAL.every(x => (s.flags || {})["fd_ing_" + x]) && !(s.flags || {}).fd_ice_all_done, say: "xavi", text: "\"Honey, figs, salt, cream. All four. You know what that means? Flavor of the Week. Named after YOU. Nobody will order it. It will be magnificent.\"" },
  Object.assign(STORY.reward.card(["Ice Sculpture Garden", "Iceage", "Heart of Ice"], { table: "QUEST", from: "xavi" }), { when: (s) => !!(s.flags || {}).fd_ice_all && !(s.flags || {}).fd_ice_all_done }),
  { when: (s) => !!(s.flags || {}).fd_ice_all && !(s.flags || {}).fd_ice_all_done, run: (s) => { s.flags.fd_ice_all_done = true; } }],
  { noEcho: true, when: (s) => !!itemOf(s) && !(s.flags || {})["fd_ing_" + k] });
TALK("xavi", {
  meet: [
    N("Under the striped awning of the beach pavilion a lanky man in a red-and-white paper hat is chalking a board with tremendous concentration. A scoop sticks out of his apron pocket like a pen."),
    X("\"Flavor of the day! Nobody will order it. That's how you know it's art.\"", { alias: "Man in a striped paper hat" }),
    X("\"Xavi. Xavi Montes. Ice cream, three scoops, three ingredients, one a day. Every ingredient does a little something for you. The board tells you what.\""),
    LEARN("xavi_1", "xavi_2"), MET("xavi", "Xavi Montes")],
  hello: [
    { w: (s) => iceToday(s), n: "Xavi waves the scoop at you like a conductor.", t: "\"Back again! You've had yours today. House rule. Tomorrow I'll have something terrible and wonderful for you.\"" },
    { w: AFF_("xavi", 4), n: "Xavi is leaning on the freezer, reading the board as if it were poetry.", t: "\"My favorite customer! Today's flavor is a masterpiece. Of course it is. They all are.\"" },
    { n: "The freezer hums. The board says something new in fresh chalk.", t: "\"Hello, hello! Hot enough for you? It's never hot enough for me.\"" }],
  topics: [
    TOPIC("xavi_today", "\"What's the flavor of the day?\"", [
      X((s) => { const d = daily(s); return "\"Today: " + d.name.toUpperCase() + ". " + cap(ingList(d.ings)) + ". Four Smug Coins.\""; }),
      N((s) => { const d = daily(s); return "The board, in Xavi's chalk: " + d.ings.map(k => ING[k].name + ": " + ING[k].fx).join(". ") + "."; }),
      { choice: [
        O("\"I'll have it.\"", [{ coins: -4 }, { run: (s) => { const d = daily(s); eatIce(s, d.ings, d.name); V(s).fd_daily_n = (V(s).fd_daily_n || 0) + 1; } },
          { when: (s) => V(s).fd_daily_n === 1, say: "xavi", text: "Xavi stares at you. Then he takes off his paper hat and holds it to his chest. \"Someone. Ordered. The flavor of the day.\" He scoops as if his life depends on it." },
          Object.assign(AFF("xavi", 2, "Ordered the flavor of the day"), { when: (s) => V(s).fd_daily_n === 1 }), { when: (s) => V(s).fd_daily_n === 1, run: (s) => { const k = KNOW_(s); if (k.r.xavi_x_flavor == null) k.r.xavi_x_flavor = s.day; } },
          { when: (s) => V(s).fd_daily_n > 1, say: "xavi", text: "\"AGAIN. You understand. Nobody understands, and you understand.\"" },
          N((s) => iceFx(s)), { time: 10 }], { when: (s) => ICE_(s) && (s.coins || 0) >= 4 }),
        O("\"Just looking.\"", [X("\"Looking is free. Tasting is four coins. Regretting it is priceless.\"")])] }],
      { repeat: true, hint: "Shop", noEcho: false, time: 2, when: ICE_ }),
    TOPIC("xavi_mix", "\"Can I mix my own?\"", [
      { run: (s) => { V(s)._mix = ""; } },
      X("\"Mix your own! Six coins, three different scoops. Choose with your heart. Your heart has terrible taste, but choose with it anyway.\""),
      round(0), round(1), round(2),
      { when: (s) => mixLen(s) === 3, coins: -6 },
      { when: (s) => mixLen(s) === 3, run: (s) => { eatIce(s, mixArr(s), "Rowan's Own"); } },
      { when: (s) => mixLen(s) === 3, say: "xavi", text: (s) => "\"" + cap(ingList(s.ice.ings)) + ".\" He stacks the scoops with great ceremony. \"Bold. I respect bold. Eat it before it respects you back.\"" },
      { when: (s) => mixLen(s) === 3, text: (s) => iceFx(s) },
      { when: (s) => mixLen(s) === 3, time: 10 },
      { when: (s) => mixLen(s) < 0, say: "xavi", text: "\"No? Fine. The ice cream will wait. Ice cream is very patient. Until two in the afternoon.\"" },
      { run: (s) => { delete V(s)._mix; } }],
      { repeat: true, hint: "Shop", noEcho: false, time: 2, when: (s) => ICE_(s) && (s.coins || 0) >= 6 }),
    TOPIC("xavi_one", "\"Why only one a day?\"", [
      X("\"House rule. The first one, you taste. The second one, you just eat. I don't sell ice cream for eating. I sell it for tasting.\""),
      X("\"Also, every scoop does a little something. Two ice creams, everything goes wrong. Trust me. I was young once.\""), LEARN("xavi_3")]),
    TOPIC("xavi_where", "\"Where do your ingredients come from?\"", [
      X("\"Vanilla, chocolate, strawberry, mint, lemon: the boat brings them. Boring. Reliable. The cream comes from Hattie Tuttle's cows, up on the fields. Tuesdays and Fridays, and she judges every flavor like a judge at a hanging.\""),
      X("\"But what I WANT...\" He leans over the freezer. \"Honey from Honey Hollow. Wild figs from the tree over the well in the Old Lanes. Flaky salt off the mud in the saltings.\""),
      X("\"And a jug of Hattie's cream just for me, not for the stand. Bring me any of it, and it goes on the board.\""),
      LEARN("xavi_4", "xavi_5", "xavi_like_2")]),
    bringTopic("honey", "Give him the jar of honey.", honeyItem, ["Golden Apple", "Tea", "Grand Feast"], "\"HONEY.\" He holds the jar up to the sun. \"Look at that. Gold. Edible gold. It goes on the board today.\""),
    bringTopic("fig", "Give him the wild figs from the Well Court.", (s) => has(s, "Wild Figs") ? "Wild Figs" : null, ["Tree of Golden Apples", "Golden Apple", "Juice"], "\"Figs from the well tree!\" He splits one with his thumbs and closes his eyes. \"Honey and jam and a little bit of church. Perfect.\""),
    bringTopic("salt", "Give him the twist of sea salt from the saltings.", (s) => has(s, "Flaky Sea Salt") ? "Flaky Sea Salt" : null, ["Crying Seagulls", "Slippery Ice", "Snow Cannon"], "\"Flaky salt. From the mud.\" He licks a finger, dabs, tastes. \"The sea, but polite. Salt on ice cream, my friend. Trust me.\""),
    bringTopic("cream", "Give him the jug of Hattie's farm cream.", (s) => has(s, "Farm Cream") ? "Farm Cream" : null, ["Sacred Cattle", "Juice", "Icy Slime"], "\"Hattie's cream! For ME? Not for the stand?\" He hugs the jug. \"I'm putting it on the board anyway. I'm weak.\""),
    TOPIC("xavi_stamps", "Show him your stamp card. It's full.", [
      X("\"Eight stamps! You know what eight stamps means?\" He rummages in the freezer and comes up with a card in a little plastic sleeve, cold to the touch."),
      STORY.reward.card(["Icebolt", "Icy Slime", "Snow Cannon", "Ice Sculpture Garden", "Juice", "Heart of Ice"], { table: "JOB", from: "xavi" }),
      X("\"Kept on ice. Like everything good. New card for you, new stamp card too.\""),
      { run: (s) => { V(s).fd_stamps = Math.max(0, (V(s).fd_stamps || 0) - 8); } }, UP("xavi", "A full stamp card")],
      { repeat: true, noEcho: true, hint: "Card", when: (s) => (V(s).fd_stamps || 0) >= 8 }),
    TOPIC("xavi_stand", "\"Is this your stand?\"", [
      X("\"Mine? No, no. It says Fernández on the board. Old Fernández. I just work here.\""),
      N("He says it a little too quickly, and polishes a scoop that is already clean."),
      LEARN("xavi_like_1", "xavi_dislike_1")], { when: AFF_("xavi", 3) }),
    TOPIC("xavi_secret", "\"Old Fernández never comes, does he?\"", [
      X("\"...No.\" He puts the scoop down. \"He left in my first summer. Left me the stand and a debt the size of the freezer. I paid it off in the third summer.\""),
      X("\"Nobody asked, so I never changed the name. And every flavor I invent goes into a notebook for my grandmother in Valencia. She taught me. I'm going to send it to her.\" A shrug. \"Eight years. Next summer. Probably.\""),
      LEARN("xavi_secret", "xavi_want"), AFF("xavi", 3, "Asked about the stand, and listened"), NOTE("xavi", "The stand has been his for five years; he never changed the old owner's name on the board. Every flavor goes into a notebook for his grandmother.")],
      { noEcho: false, when: (s) => AFFD(s, "xavi") >= 7 && !!(s.flags || {}).t8_xavi_stand }),
    TOPIC("xavi_deck", "\"Do you play, Xavi?\"", [
      X("\"Do I play? I play ICE. Everything frozen, everything waiting, and then...\" He snaps his fingers. \"I melt it when I'm ready. Brain Freeze. That's the deck.\""),
      DECK("xavi"), LEARN("xavi_deck")]),
  ],
  chat: [
    "\"Flavor of the day! Nobody will order it.\"",
    "\"Taste it before you decide you hate it. Then hate it properly.\"",
    "\"Hot day, long queue. That's the dream.\"",
    { t: "\"Brain freeze jokes. Every day. Every single customer. I have heard them all.\"", learn: LEARN("xavi_dislike_2") },
    "\"Wasps. The natural enemy of the ice cream man.\""],
  bye: "\"See you, Xavi.\""
});
GIFT("xavi", { love: {
    shell: [3, ["\"A shell! On the counter it goes. People trust an ice cream stand with a shell on it.\""]],
    seaglass: [3, ["\"Sea glass. Green. Like a mint scoop that's been through something.\" He puts it next to the till. \"Inspiration.\""]] },
  hate: { candle: [0, ["\"A candle. At an ice cream stand.\" He laughs. \"You're brave. I'll keep it for the winter.\""]] } });
CARDS("xavi", {
  tiers: { low: ["\"For me? Cold, crisp, thank you!\""], mid: ["\"Oh, that's a good one. That goes in the freezer box with the good ones.\""],
    high: ["\"No. No, no. That's too much. I'm keeping it. Thank you. NO. Thank you.\""], top: ["He goes very still, then very carefully slides the card into a sleeve. \"I'll name a flavor after this.\""] },
  key: { "Ice Sculpture Garden": "\"Ice Sculpture Garden! My favorite card. It looks like my freezer at closing time.\"", "Icebolt": "\"Icebolt! Two scoops of frozen, one scoop of ouch.\"", "Icy Slime": "\"Icy Slime! He's me. He's me on a slow afternoon.\"" },
  hero: { "Gon, the Frostbringer": "\"Gon! Every freeze one turn longer. Like my freezer when the power's on.\"" },
});
DUEL("xavi", { need: 1, yes: "\"A game? Quick one. The ice cream won't serve itself. Well, it will, but badly.\"", no: "\"Not now, there's a queue! Look at them! They're melting!\"",
  win: "\"Frozen out! Ha! Want a cone? On the house. No. Four coins.\"", lose: "\"You melted me. Okay. Okay. Rematch when it's less hot.\"" });
SMALL("xavi", { card: ["\"Somebody paid with a card. I only take coins. Now I take cards. Here.\""], coins: ["\"Change from the tip jar. You look like you need a cone.\""], thing: ["\"Found it under the freezer. It's not ice cream, so it's yours.\""] });
}

// ═══════════ Ansel Pruitt, Windmühle ═══════════
{ const A = say("ansel");
const FIXED = F("mill_fixed");
const NOOR_DONE = (s) => !!(STORY.quest && STORY.quest.done && STORY.quest.done(s, "noor"));
const STORM5 = (s) => { try { const d = STORY.herd && STORY.herd.since ? STORY.herd.since(s) : -1; return d >= 0 && d < 5; } catch (e) { return false; } };
TALK("ansel", {
  meet: [
    N((s) => (s.flags || {}).mill_fixed ? "Inside the windmill the air is white with flour dust and the floor trembles with the slow turning of the stones. A tall, stooped man in a dusty flat cap is listening to them like music." : "Inside the windmill it is very quiet. Dust hangs in the light from the door, the great stones sit still, and a tall, stooped man in a flat cap is oiling a gear that has nothing to turn."),
    A("\"Mind the sails. They don't mind you.\"", { alias: "Floury old man" }),
    A("\"Ansel. Pruitt. I'm the miller.\" A long pause, while he weighs the next words. \"When there's milling.\""),
    LEARN("ansel_1"), MET("ansel", "Ansel Pruitt")],
  hello: [
    // die fünf Tage nach Baylees Sturmnacht (OPEN O-174; STORY.herd, 71-q-baylee-herd.js): Läden gehalten oder abgerissen
    { w: (s) => STORM5(s) && STORY.herd.done(s, "shutters"), n: "Ansel has his head back, looking up at the cap of the mill, where both shutters sit hooked back as they should.", t: "\"Your knots held.\" A long pause, while he checks them again from down here. \"Still holding.\"" },
    { w: (s) => STORM5(s), n: "Ansel has his head back, looking up at the cap of the mill. One shutter is gone; the other hangs by a single hinge.", t: "\"Shutter's in Hattie's ditch.\" A long pause. \"The wind and I will be having words.\"" },
    { w: (s) => !!(s.flags || {}).mill_fixed && windy(s), n: "The sails are turning. The whole mill hums, and Ansel is dusted white from cap to boots.", t: "\"West wind. Good wind. Mind the stones.\"" },
    { w: (s) => !!(s.flags || {}).mill_fixed && stormy(s), n: "The sails are lashed down tight. The mill creaks in the gusts like a ship.", t: "\"Storm coming. Not a day for milling. Not a day for anything.\"" },
    { w: (s) => !!(s.flags || {}).mill_fixed, n: "The sails stand still in the calm. Ansel is sweeping flour into a neat pile.", t: "\"No wind. No flour. Come back when the trees are talking.\"" },
    { w: (s) => s.minutes >= 960 && s.minutes < 990, n: "Ansel is sitting on a flour sack with a mug of tea and a fig roll, looking at nothing.", t: "\"Four o'clock.\" That seems to be all." },
    // sonntags sitzt er draußen auf der Bank vor der Mühlentür (Tagesplan), nicht drinnen (Spieltest „The Ruling“ 15.12.2026)
    { n: (s) => ((s.day - 1) % 7 + 7) % 7 === 6 ? "Ansel sits on the bench by the mill door, licks a finger and holds it up to the wind, as if he did not quite trust it." : "Ansel licks a finger and holds it up, indoors, as if the mill had its own weather.", t: "\"Afternoon. Or morning. The mill doesn't care which.\"" }],
  topics: [
    TOPIC("ansel_sails", "\"Why are the sails tied off?\"", [
      A("\"Main bearing's cracked. The big iron ring the shaft turns in.\" He points up into the dark of the cap. \"Turn her with that, she'd tear herself to pieces in the first good gale.\""),
      A("\"No bearing, no turning. No turning, no flour. Bram's buying mainland flour.\" The way he says mainland, it is a swear word."),
      LEARN("ansel_1", "ansel_dislike_2")], { when: NOT(FIXED) }),
    TOPIC("ansel_part", "\"Can't somebody make a new bearing?\"", [
      A("\"Somebody can.\" A very long pause. \"The smith. In the Old Lanes.\""),
      A("\"I don't go down there. He doesn't come up here. Twelve years.\" He oils the idle gear again. \"There's a note on the town board. Somebody young with legs and no opinions can fetch it. I'll pay.\""),
      LEARN("ansel_2", "ansel_dislike_1", "vigo_2"), { flag: "fd_ansel_part" }], { when: (s) => !(s.flags || {}).mill_fixed && !!(s.flags || {}).t8_ansel_sails }),
    TOPIC("ansel_final", "\"What happened between you and the smith?\"", [
      A("\"The Harvest Cup. The island final, twelve years back. I was the judge.\" He folds his hands on the broom. \"He played a card. I ruled it didn't do what he said it did. He lost the final on it.\""),
      A("\"A ruling is a ruling. That's the whole point of it.\" He says it like a man who has said it to himself many times, at night."),
      LEARN("ansel_3", "ansel_like_3", "vigo_5")], { when: (s) => !!(s.flags || {}).t8_ansel_part && AFFD(s, "ansel") >= 2 && !V(s).q_noor_delivered && !NOOR_DONE(s) }),
    // nach Noors Quest „The Ruling“ (71-q-noor.js): Ansel weiß, dass er recht hatte und dass Vigo es seit zwölf Jahren wusste
    TOPIC("ansel_final2", "\"What happened between you and the smith?\"", [
      A("\"The Harvest Cup. The island final, twelve years back. I was the judge.\" He leans the broom against the wall. \"He played a card. I ruled it didn't do what he said it did. He lost the final on it.\""),
      A("\"I was right. Wrong reason, but right. He read it in the rulebook three days after. I had it in a letter I never opened.\" A long pause. \"So we both knew where to look. Twelve years.\""),
      LEARN("ansel_3", "ansel_like_3", "vigo_5")], { when: (s) => !(s.flags || {}).t8_ansel_final && AFFD(s, "ansel") >= 2 && NOOR_DONE(s) }),
    TOPIC("ansel_thanks", "\"The mill's turning again.\"", [
      A("\"It is.\" He listens to the stones for a while before he says anything else. \"First sack off the stones. Yours. Don't argue.\""),
      GET(FLOUR, 2),
      A("\"Windy days, I grind. One sack a day for anybody who climbs the hill. Three coins. Bram gets the rest.\""),
      AFF("ansel", 2, "The mill is turning again"), LEARN("ansel_4", "bram_x_mill_flour"), NOTE("ansel", "Gave you the first sack of flour after the mill turned again.")], { noEcho: true, when: FIXED }),
    TOPIC("ansel_flour", "\"Any flour today?\"", [
      A((s) => windy(s) ? "\"West wind. Stones are going. Three coins a sack.\"" : stormy(s) ? "\"In a storm? The sails are tied. No flour today.\"" : "\"No wind, no flour. Come back when the trees are talking.\""),
      { when: (s) => windy(s), choice: [
        O("\"One sack, please.\" (3 Smug Coins)", [{ coins: -3 }, GET(FLOUR), { run: (s) => { V(s).fd_mill_d = s.day; } }, A("\"Fine flour. Not mainland.\"")], { when: (s) => !iceOn(s, "lemon") && (s.coins || 0) >= 3 && V(s).fd_mill_d !== s.day }),
        O("\"One sack, please.\" (2 Smug Coins, he smells the lemon)", [{ coins: -2 }, GET(FLOUR), { run: (s) => { V(s).fd_mill_d = s.day; } }, A("\"Lemon.\" A sniff. \"Hattie's girl used to come up smelling of lemons. Two coins.\"")], { when: (s) => iceOn(s, "lemon") && (s.coins || 0) >= 2 && V(s).fd_mill_d !== s.day }),
        O("\"Not today.\"", [A("\"Wind'll keep.\"")])] },
      { when: (s) => V(s).fd_mill_d === s.day, text: "(One sack a day from the mill: Ansel grinds slowly and won't be hurried.)" }],
      { repeat: true, hint: "Shop", noEcho: false, time: 3, when: (s) => !!(s.flags || {}).mill_fixed && !!(s.flags || {}).t8_ansel_thanks && V(s).fd_mill_d !== s.day }),
    TOPIC("ansel_tea", "\"Is that a fig roll?\"", [
      A("\"Four o'clock. Tea and a fig roll. Every day for forty years.\" He does not offer you one. \"Bring your own, and you can sit.\""),
      LEARN("ansel_5", "ansel_like_2", "gw_fd_figrolls_ansel")], { when: (s) => s.minutes >= 930 && s.minutes < 1020 }),
    TOPIC("ansel_hattie", "\"Do you know the farmer next door?\"", [
      A("\"Hattie.\" Almost a smile. \"She brings my eggs and tells me I'm a stubborn old fool. She's right. Don't tell her.\""),
      LEARN("hattie_3")]),
    TOPIC("ansel_letter", "\"Ansel, what's in the drawer under the clock?\"", [
      N("He looks at you for a long time. Then he goes to the drawer under the kitchen clock, takes out an envelope gone soft and yellow with handling, and puts it on the table between you. The seal is unbroken. The postmark is twelve years old."),
      A("\"The rules committee. On the mainland. I wrote and asked them if I'd ruled it right.\" He does not touch it. \"Never opened it.\""),
      A("\"If I was wrong, I took a title off a good man for nothing. If I was right...\" He shrugs, very slowly. \"Then it changes nothing. He still lost.\""),
      { choice: [
        O("\"Open it. Whatever it says, you'll know.\"", [A("\"Knowing is the trouble.\" He turns the envelope over, once. \"Not today.\" But he leaves it on the table, not in the drawer.")]),
        O("\"Take it down to the smithy. Open it together.\"", [N("Something moves in his face, like a sail catching for a second and letting go."), A("\"Together.\" He says the word as if he has not used it for a long time. \"Hm.\""), UP("ansel", "Thought of the smith too")]),
        O("\"Some things can stay in the drawer.\"", [A("\"Mm.\" He puts it back, very gently. \"Some things.\"")])] },
      LEARN("ansel_secret", "ansel_x_letter", "ansel_want"), AFF("ansel", 3, "Let him show you the letter"),
      NOTE("ansel", "Has kept the rules committee's answer about the island final unopened for twelve years, in the drawer under the kitchen clock.")],
      { noEcho: false, when: (s) => !!(s.flags || {}).mill_fixed && AFFD(s, "ansel") >= 6 && !!(s.flags || {}).t8_ansel_final && !(s.flags || {}).q_noor_letter_open }),
    // nach Noors Quest „The Ruling“ (71-q-noor.js): der Brief ist offen
    TOPIC("ansel_letter_open", "\"Is the committee's letter still under the clock?\"", [
      A("\"Under the clock. Open, now.\" He takes it out and lays it flat on the table, and smooths it once with the side of his hand. \"Right decision, wrong reason. Same as the young judge said. Took them a month.\""),
      A("\"Stahl comes up Wednesdays. We don't talk about it. We play.\" A long pause. \"He's slower than me. Don't tell him.\""),
      LEARN("ansel_x_q_letter_open")], { when: (s) => !!(s.flags || {}).q_noor_letter_open && !!STORY.quest.done(s, "noor") && KNOWS(s, "ansel_x_letter") }),
    TOPIC("ansel_deck", "\"Do you play, Mr. Pruitt?\"", [
      A("\"Slowly.\" He considers. \"Heavy Heroes. Stone on stone. I don't take risks and I don't hurry, and in the end, everything goes through the mill.\""),
      DECK("ansel"), LEARN("ansel_deck")]),
  ],
  chat: [
    "\"Mind the sails.\"",
    "\"No wind, no flour.\"",
    { t: "\"A ruling is a ruling.\"" },
    { t: "\"Don't hurry me. The stones don't hurry.\"", learn: LEARN("ansel_dislike_3") },
    "\"West wind tomorrow, maybe. Maybe not.\""],
  bye: "\"Good day, Mr. Pruitt.\""
});
GIFT("ansel", { love: {
    compass: [3, ["\"A compass.\" He turns it until the needle settles. \"A mill wants to know where the wind comes from. So does a miller.\""]],
    key: [2, ["\"An old key.\" He looks toward the kitchen clock, and the drawer under it, and puts the key in his waistcoat. \"Thank you.\""]] },
  hate: { token: [0, ["\"An arcade token.\" He studies it as if it might be a trick question. \"I'll give it to Hattie's grandson.\""]] } });
CARDS("ansel", {
  tiers: { low: ["\"Hm. Thank you.\""], mid: ["\"That's a sound card. Sound as a millstone.\""], high: ["He holds it a long time. \"That's too good for an old miller.\" He keeps it."], top: ["\"...\" He puts it in his breast pocket, behind the folding rule, and says nothing at all."] },
  key: { "Stoneskin": "\"Stoneskin. Nothing gets through. That's the idea.\"", "Future Tech Weathercock": "\"A weathercock. The only honest thing on a windmill.\"" },
  hero: { "Güldefaber, the King of Dwarfs": "\"Güldefaber. Hattie named her bull after him. He's not flattered. The bull, I mean.\"" },
});
DUEL("ansel", { need: 2, yes: "\"Sit. We'll take our time. I always do.\"", no: "\"Not now. The stones need watching.\"",
  win: "\"Well played. Properly played. No ruling needed.\"", lose: "\"Ground down. It happens. Don't take it hard. I would.\"" });
SMALL("ansel", { card: ["\"Found it in a flour sack. Mainland flour. Typical.\""], coins: ["\"For your legs. Climbing the hill.\""], thing: ["\"Off the gears. Don't know what it is. It's yours.\""] });
}

// ═══════════ Hattie Tuttle, Tuttle's Farm ═══════════
{ const Hh = say("hattie");
TALK("hattie", {
  meet: [
    N("Somebody in a wide straw hat and green rubber boots is standing in the yard with a bucket, glaring at the top of a fence post."),
    Hh("\"PECKSNIFF! I SEE you!\" A crow on the post looks back, unimpressed. \"Don't look him in the eye. He takes it as an invitation.\"", { alias: "Woman in a straw hat" }),
    Hh("\"Hattie Tuttle. This is my farm, those are my cows, and that is my enemy.\" She nods at the crow. \"I fought his father. I fought his grandfather. They're winning.\""),
    LEARN("hattie_1"), MET("hattie", "Hattie Tuttle")],
  hello: [
    { w: (s) => s.minutes < 600, n: "Hattie is carrying two buckets across the yard. The crows on the barn roof watch her every step.", t: "\"Morning! Mind the yard, it's all yard.\"" },
    { w: AFF_("hattie", 4), n: "Hattie waves her hat at you and then at a crow, in that order.", t: "\"Rowan! Come to help or come to gawk? Either way, grab a bucket.\"" },
    { n: "Hattie is mending a scarecrow's jacket with big, angry stitches.", t: "\"Every one I make, they learn. So I make a better one.\"" }],
  topics: [
    TOPIC("hattie_crows", "\"Are the crows really that bad?\"", [
      Hh("\"Bad? They're GENIUSES. Every scarecrow I put up, they study it for a week and then they sit on its hat.\" She points with the needle. \"So every season I dress them better. This one gets a tie.\""),
      Hh("\"There's a note on the town board. I need hands for the new scarecrows. Not the hands I've got. Those are tired.\""),
      LEARN("hattie_1", "hattie_like_1", "hattie_dislike_1")]),
    TOPIC("hattie_cream", "\"Could I buy some of your cream?\"", [
      Hh((s) => (s.flags || {}).fd_cream_once ? "\"Cream before noon, two coins a jug. Go on.\"" : "\"Cream? Who's it for? Xavi? Tell him I said his Tuesday flavor was a CRIME.\" She fills a little jug anyway. \"First one's free. After that, two coins.\""),
      { when: NF("fd_cream_once"), item: "Farm Cream" },
      { when: NF("fd_cream_once"), run: (s) => { s.flags.fd_cream_once = true; V(s).fd_cream_d = s.day; } },
      { when: (s) => (s.flags || {}).fd_cream_once && V(s).fd_cream_d !== s.day, choice: [
        O("\"One jug, please.\" (2 Smug Coins)", [{ coins: -2 }, GET("Farm Cream"), { run: (s) => { V(s).fd_cream_d = s.day; } }, Hh("\"Keep it cool. Don't let Pecksniff see.\"")], { when: COINS(2) }),
        O("\"Maybe tomorrow.\"", [Hh("\"The cows'll still be here.\"")])] },
      LEARN("hattie_5", "hattie_2")], { repeat: true, hint: "Shop", noEcho: false, time: 3, when: (s) => s.minutes < 720 && V(s).fd_cream_d !== s.day }),
    TOPIC("hattie_cows", "\"What are your cows called?\"", [
      Hh("\"That's Fiona, that's Mary, that's Maya, and the big one with the bad attitude is Güldefaber. The bull. My grandson named the lot of them after his Heroes. The bull's not grateful.\""),
      LEARN("hattie_4")]),
    TOPIC("hattie_mill", "\"Ansel says the mill's broken.\"", [
      Hh("\"Ansel says a lot of things, slowly.\" She snorts. \"That bearing's been cracked since spring, and the only man who can make a new one is Vigo Stahl, and Ansel would rather starve than walk down to the Old Lanes.\""),
      Hh("\"Twelve years they haven't spoken. Over a CARD. Men.\" She stabs the scarecrow's jacket. \"Somebody ought to just go and fetch the thing.\""),
      LEARN("hattie_3", "ansel_2")], { when: NOT(F("mill_fixed")) }),
    TOPIC("hattie_honey", "\"What do you like to eat, Hattie?\"", [
      Hh("\"Honey cake. Proper honey cake, the sticky kind. Nobody bakes it for me. That's the tragedy of being the one who bakes.\""),
      LEARN("hattie_like_3", "gw_fd_honeycake_hattie")], { when: AFF_("hattie", 2) }),
    TOPIC("hattie_names", "\"You've named them, haven't you? The crows.\"", [
      N("Hattie goes very still. Then she sighs, takes the egg book out of her apron pocket and opens it at the back. Columns of names, in pencil, in her big round hand. Pecksniff. Mrs. Gummidge. The Bishop. Little Dorrit. Dozens."),
      Hh("\"Hard winters, I put the bacon rind out for them. Before anyone's up.\" She shuts the book. \"Thirty years of war. Best friends I've got. Don't you DARE tell anyone.\""),
      LEARN("hattie_secret", "hattie_x_crow_names"), AFF("hattie", 3, "Guessed about the crows and kept it quiet"), NOTE("hattie", "Has named every crow on the farm; the list is in the back of her egg book.")],
      { noEcho: false, when: (s) => AFFD(s, "hattie") >= 6 && !!(s.flags || {}).t8_hattie_crows }),
    // Der versprochene Strohhut (Auftrag scarecrows, 96-jobs_b.js): „when the straw's ready“ = frühestens drei Tage danach
    TOPIC("hattie_hat", "\"Is the straw ready yet?\"", [
      Hh("\"Is the straw ready, he asks. As if I'd forget.\" She disappears into the barn and comes back with a hat held out in both hands like a cake."),
      N("A wide straw hat, braided tight and even, with a green band the color of her boots."),
      Hh("\"Keeps the sun off and the crows guessing. Now put it on and stand up straight, and if anybody asks, it's a Tuttle.\""),
      ...STORY.reward.give([{ clothes: "hattie_hat", name: "A Tuttle straw hat, braided by Hattie" }]),
      AFF("hattie", 2, "Wore the hat she braided"),
      NOTE("hattie", "Braided you a straw hat from this summer's straw, as promised.")],
      { when: (s) => !!(s.flags || {}).hattie_hat_owed && s.day >= ((s.vars || {}).hattie_hat_day || 0) + 3 }),
    TOPIC("hattie_deck", "\"Do you play, Mrs. Tuttle?\"", [
      Hh("\"Hattie. Do I play! Crows, cows and a garden gnome, and every one of them has a job. Crow Patrol. I cheer for all of them, even the ones that lose.\""),
      DECK("hattie"), LEARN("hattie_deck")]),
  ],
  chat: [
    "\"PECKSNIFF! Off the gate!\"",
    "\"Every scarecrow I make, they learn.\"",
    "\"Cream on Tuesdays and Fridays. Opinions any time.\"",
    { t: "\"Don't wave your arms at them. They think it's a game.\"", learn: LEARN("hattie_dislike_1") },
    "\"Mind the yard. It's all yard.\""],
  bye: "\"Thanks, Hattie.\""
});
GIFT("hattie", { love: {
    feather: [4, ["\"A crow feather.\" She holds it up to the light. \"That's Pecksniff's. He'll want it back.\" She sticks it in her hat band next to the other one. \"He can't have it.\""]],
    ribbon: [3, ["\"A ribbon! For the new scarecrow's tie. Oh, he'll be the smartest thing on the island.\""]] },
  hate: { star: [0, ["\"A glow star? What do I want with a glow star. The crows'd steal it by Tuesday.\" She keeps it anyway."]] } });
CARDS("hattie", {
  tiers: { low: ["\"For me? Well, aren't you nice.\""], mid: ["\"Oh, that's a good one. That's going in the patrol.\""], high: ["\"You're spoiling me. Do it again.\""], top: ["She holds the card against her chest, under the overalls bib. \"That stays with me. Thank you, kid.\""] },
  key: { "Inconspicuous Lawn Gnome": "\"The Lawn Gnome! My scarecrow. The crows can't figure him out.\"", "Bird": "\"A crow. I've named him already.\"", "Sacred Cattle": "\"Cows! Knock one over and you pay. Just like my farm.\"" },
  hero: { "Maya, the Nature Fairy": "\"Maya! One of the cows is a Maya. The nicest cow.\"" },
});
DUEL("hattie", { need: 1, yes: "\"A game! Sit on the hay bale, it's the good one.\"", no: "\"Not now, kid, the cows want me.\"",
  win: "\"Well done, you! The patrol's had a bad day. They'll be back.\"", lose: "\"The Crow Patrol! Undefeated! Well. Today.\"" });
SMALL("hattie", { card: ["\"The crows dropped this. They're always bringing me things. Here.\""], coins: ["\"Egg money. You helped. Don't argue.\""], thing: ["\"From the barn. It's not a crow, it's not a cow, so it's yours.\""] });
}

})(defineWorld, defineScene);
</script>
