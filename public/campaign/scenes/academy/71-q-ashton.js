// Pixel Academy — Kampagne, Tag 1 (Überfahrt und Ankunft auf Caldera Key).
// Stand aus dem Artefakt „Academy Playtest“. Dieser Unterordner wird vom Story-Modus (app-campaign.jsx) NICHT geladen; spielbar ist die Academy als eigener Modus unter public/academy/ (Quelle: academy/, Einstieg app-academy.jsx).
// Beim Übertragen: helpers.story (= { world, scenes }) und helpers.data (Personen, Bezeichnungen; siehe data.json) muss der Lader bereitstellen;
// io.popup({ type: 'aff' | 'met' | 'deck', … }) ist optional (ohne es entfallen nur die Einblendungen).
// Der Runner muss Texte als Funktion erlauben (text: (s) => …, ausgewertet mit dem Spielstand) und beim card-Schritt die Seltenheit (rarity) beachten; s.deck = Rowans aktuelles Deck, s.owned = Sammlung je Seltenheit.
const STORY = helpers.story, DATA = helpers.data;
const { AFF, MET, DECK, NOTE, REL, PHOTO, DECKCOUNT, WORDS, ALPHA, CHAL, CHALLENGE, CHAL_ASK, CHAL_PORCH, CHAL_OPEN, LEARN, TELL, WITNESS, FEEL, KNOWS, HEARD, OPINION, BOND, BONDV, ROWAN_BED, ROWAN_BED_SPOT } = helpers;
// ═══════════════════════════════════════════════════════════════════════════════════════════════════
// FIGUREN-QUEST: ASHTON — „A Yellow Rose“ (QUESTS.md › Ashton; Rahmen 70-quests.js; der Pfarrgarten, Topf und Blüte nach Sonne:
// 71-q-ashton-garden.js, STORY.vicarage)
// Bauweise wie 71-q-inya.js: Szenen q_ashton_…, Flags/Vars q_ashton_…, nur die Schnittstellen STORY.quest / QUEST.* / STORY.vicarage /
// STORY.talkHelp / STORY.weather. KEIN Questlog, keine Toasts, kein Kalendereintrag (die Quest hat keinen festen Termin: wann die Rose
// aufgeht, weiß Rowan nicht; wann er sie übergibt, entscheidet er). Erinnert wird im Gespräch (STORY.talkExtra) und durch Nell.
//
// ZEITFENSTER (OPEN O-162): Start an Tag 8–60, nie an Tag 19 (Cup), 27 (der Morgen nach der Nacht an der Tür) und 47
//   (Zwischenprüfungen), an Tag 12 nicht vor zehn (Nathans Morgenansage). Ashton ist weder Wirt noch Opfer eines Wirts (70-quests.js,
//   VICTIMS/COMMON) und nicht romanzierbar (Bibel romance: false): keine Visitor-Fassung, keine Route. Hedda (Opfer im Freya-Lauf)
//   nur über UP(); die Spur ist auch ohne sie lösbar.
// SPERRTAGE: An Tag 19, 27 und 47 läuft kein Ereignis der Quest; an Tag 23 im Theater nur bis halb sieben (Sturm ab 18:45).
//
// ABLAUF (Stufen über QUEST.stage, intern):
//   1  q_ashton_start (vormittags auf der Café-Terrasse an der Main Street, wenn Ashton laut Tagesplan dort sitzt): Ashton entdornt die
//      zwölf Rosen der Woche mit dem kleinen Silbermesser. Inês: „And who gives you one, filho?“ – „Nobody.“ Rot, Weiß, Rosa; Gelb ist
//      für Freunde, und die Maison führt kein Gelb („it bruises on the crossing“). Rowan hat die Idee (nur als Gedanke).
//      KNOBELN: Spuren als Bits in vars.q_ashton_clue, je eine Gesprächsoption: 1 Aurèle (nur Rot vom Festland; einmal, im ersten
//      Frühling, kleine gelbe über einer Mauer, auf dem Weg hinauf zur Orgel), 2 Tinka (falsche Spur: Gräber), 4 Ezekiel (Hundsrosen
//      an der Kirchhofmauer, rosa; „a garden up here once … behind a wall“; die Katze und Nell gehen hinein), 8 Nell (gepresstes
//      gelbes Blütenblatt, „from the moon“, dann „a garden you're not allowed in. Up the top.“), 16 Hedda (alte gelbe Kletterer sind
//      fast dornenlos, wollen eine Südmauer; Absenker statt Steckling; drei Tage echte Sonne). Ab zwei Spuren fragt Rowan Bray, wo es
//      gelbe Rosen gibt, und sagt seine Vermutung an (Kirchhofmauer, Blumenkästen der Main Street: je zehn Minuten; „Your garden.
//      Behind the vicarage.“ richtig). Erlaubnis → Stufe 2.
//   2  q_ashton_garden (Stelle am Tor des Pfarrgartens): drei Rosen, keine blüht. Hundsrose am Tor, Rambler am Bogen (je zehn
//      Minuten), der fast dornenlose Kletterer an der Südmauer (richtig): ein bewurzelter Absenker mit einer Knospe, eingetopft, auf
//      die Mauerkrone gestellt (STORY.vicarage.pot). Stufe 3.
//   3  Zeitsperre: Die Knospe öffnet sich nach drei klaren Tagen, spätestens am sechsten Tag (STORY.vicarage, OPEN O-163). Zustand
//      an der Stelle (q_ashton_pot), bei Bray („How's my rose doing?“) und bei Hedda. Ist sie offen, sucht Nell Rowan in der Stadt
//      (Hafen tagsüber, Main Street abends) und sagt es ihm (q_ashton_nell_news). Abschneiden (q_ashton_cut): Gegenstand „Yellow
//      Rose“ (Geschenk-Sprite g1_yellow_rose), Stufe 4.
//   DUELL (Stufe 1–3, sobald Ashton davon weiß; Daseinsberechtigung: der Name): Fragt Rowan in der Maison (Tinka führt Ashtons
//      Rosenkonto und erzählt ihm alles), weiß Ashton es am nächsten Tag; sonst erfährt er es von Nell, sobald der Topf auf der Mauer
//      steht. Am Café vormittags oder im Little Theater nachmittags: „Who is it for?“ Einsatz: gewinnt Ashton, muss Rowan den Namen
//      sagen („It's for you, you idiot.“; Ashton ist sprachlos, wird rosa, die Übergabe danach ist leiser); gewinnt Rowan, fragt
//      Ashton nie wieder, und es bleibt eine Überraschung. Zweimal „Not today.“ → Ashton lässt es (q_ashton_dare_off), Überraschung.
//      Hat Rowan die Rose schon in der Hand (Stufe 4), gibt es kein Duell mehr.
//   4  q_ashton_rose (im Little Theater, ohne Publikum; mit Leuten im Haus auf den Hinterstufen der Bühnentür): Ashton greift aus
//      Gewohnheit zum Silbermesser, findet keine Dornen („There's nothing to take off.“) und gibt Rowan das Messer (Andenken; Skill
//      „Read the Replays“, Form „Ashton's silver knife“, über QUEST.finish). Ereignis beim Betreten des Theaters oder Gesprächsoption
//      bei Ashton („I've got something for you.“; anderswo schickt er Rowan ins Theater, nachmittags).
//   danach: ein paar Tage die Rose im Knopfloch (Gesprächsoption), der Topf bleibt auf der Mauer (Sprite).
//
// GELESEN: met_*, hedda_hollowed (UP), Wissen der Spuren (Bits), STORY.vicarage.*, STORY.weather.wet.
// NEUE FLAGS: q_ashton_g_yard, q_ashton_g_boxes, q_ashton_p_briar, q_ashton_p_arch, q_ashton_bray_ok, q_ashton_dare_won,
//   q_ashton_told, q_ashton_dare_off, q_ashton_nell_news, q_ashton_buttonhole; Vars q_ashton_d0, q_ashton_clue, q_ashton_rumor,
//   q_ashton_src, q_ashton_dare_no, q_ashton_dare_day, q_ashton_duel_day, q_ashton_alone; (Modul) vg.
// NEUE FAKTEN: data/knowledge/k76-q-ashton.json.
// ═══════════════════════════════════════════════════════════════════════════════════════════════════
(function(world, scene){
const W = STORY.world, Q = STORY.quest, VG = STORY.vicarage;
const ID = "ashton";
const F = (k) => (s) => !!(s.flags || {})[k], NF = (k) => (s) => !(s.flags || {})[k];
const AND = (...f) => (s) => f.every(g => g(s)), OR = (...f) => (s) => f.some(g => g(s)), NOT = (f) => (s) => !f(s);
const V = (s, k) => (s.vars || {})[k];
const AL = (id) => (typeof DATA !== "undefined" && DATA.alias && DATA.alias[id]) || undefined;
const SAY = (id, text, o) => Object.assign({ say: id, alias: AL(id), text }, o || {});
const ME = (t) => ({ say: "rowan", text: t });
const N = (t, o) => Object.assign({ text: t }, o || {});
const OPT = (t, steps, o) => Object.assign({ text: t, steps: (t.charAt(0) === "\"" ? [ME(t)] : []).concat(steps || []) }, o || {});
const IF = (c, st) => Object.assign({}, st, { when: c });
const SET = (k, v) => ({ run: (s) => { s.vars = s.vars || {}; s.vars[k] = typeof v === "function" ? v(s) : v; }, _h: ["set", k] });
const AS = (t, o) => SAY("ashton", t, o), IN = (t, o) => SAY("ines", t, o), AU = (t, o) => SAY("aurele", t, o), TK = (t, o) => SAY("tinka", t, o),
  EZ = (t, o) => SAY("ezekiel", t, o), NE = (t, o) => SAY("nell", t, o), HE = (t, o) => SAY("hedda", t, o), BR = (t, o) => SAY("bray", t, o);
const PLACE = (id, s) => { try { const P = STORY.talkHelp && STORY.talkHelp.place; return P ? P(id, s) : null; } catch (e) { return null; } };
const NOT_HOST = (id) => (s) => { try { return !!(s.flags || {})["memories_back_" + id]
  || !(s.day >= 27 && typeof STORY.visitorHost === "function" && STORY.visitorHost(s) === id); } catch (e) { return true; } };
const UP = (id) => (s) => !(s.flags || {})[id + "_hollowed"] && NOT_HOST(id)(s);
const RUN = (s) => Q.running(s, ID);
const STG = (s) => Q.stage(s, ID);
const AT_STAGE = (...n) => (s) => RUN(s) && n.indexOf(STG(s)) >= 0;
const BLOCKED = (d) => d === 19 || d === 27 || d === 47;
const OK_DAY = (s) => !BLOCKED(s.day) && !(s.day === 12 && s.minutes < 10 * 60);
const START_OK = (s) => s.day >= 8 && s.day <= 60 && OK_DAY(s);
// Ashton sitzt laut Tagesplan auf der Café-Terrasse (vormittags) bzw. ist im Little Theater (nachmittags)
const AT_CAFE = (s) => PLACE("ashton", s) === "cafe" && ["main_street", "cafe"].indexOf(s.location) >= 0;
const AT_THEATRE = (s) => PLACE("ashton", s) === "theatre" && s.location === "theatre";
const STORM = (s) => s.day === 23 && s.minutes >= 18 * 60 + 30;
// Spuren (Bits) und Gerücht
const CLUES = (s) => { let b = V(s, "q_ashton_clue") || 0, n = 0; while (b) { n += b & 1; b >>= 1; } return n; };
const HASCLUE = (bit) => (s) => ((V(s, "q_ashton_clue") || 0) & bit) !== 0;
const CLUE = (bit) => ({ run: (s) => { s.vars.q_ashton_clue = (s.vars.q_ashton_clue || 0) | bit; }, _h: ["set", "q_ashton_clue"] });
const RUMOR = (src) => ({ run: (s) => { if (!s.vars.q_ashton_rumor) { s.vars.q_ashton_rumor = s.day; s.vars.q_ashton_src = src; } }, _h: ["set", "q_ashton_rumor"] });
const SETTLED = OR(F("q_ashton_dare_won"), F("q_ashton_told"), F("q_ashton_dare_off"));
const DARE_DUE = (s) => AT_STAGE(1, 2, 3)(s) && !!V(s, "q_ashton_rumor") && s.day > V(s, "q_ashton_rumor") && !SETTLED(s)
  && V(s, "q_ashton_dare_day") !== s.day && OK_DAY(s);
const HAS_ROSE = (s) => ((s.items || {})["Yellow Rose"] || 0) > 0;
const TOLD = F("q_ashton_told");
// Wer außer Ashton im Theater ist (laut Tagesplan): dann auf die Hinterstufen der Bühnentür
const CROWD = (s) => ["sammy", "felix", "gani", "marit", "cas"].some(id => PLACE(id, s) === "theatre");

// ═══════════════ Anmelden ═══════════════
Q.def(ID, {
  title: "A Yellow Rose",
  start: "q_ashton_start",
  window: START_OK,
  cheat: (s) => {
    if (s.day < 8) s.day = 9;
    if (BLOCKED(s.day)) s.day++;
    s.minutes = 9 * 60 + 40;
    s.flags = s.flags || {}; s.vars = s.vars || {};
    for (const id of ["ashton", "ines", "aurele", "tinka", "ezekiel", "nell", "bray", "hedda"]) s.flags["met_" + id] = true;
  }
});
// Solange die Quest den Garten braucht (ab der Erlaubnis), bietet sie die Stelle am Tor selbst an
VG.claim((s) => AT_STAGE(2, 3, 4)(s));

// ═══════════════ 1 · Die Café-Terrasse (vormittags) ═══════════════
scene("q_ashton_start", {
  background: "main_street",
  steps: [
    QUEST.begin(ID), QUEST.stage(ID, 1), SET("q_ashton_d0", (s) => s.day), SET("q_ashton_clue", 0),
    { show: "ashton" },
    N("Outside Café Cantrip, at the terrace table nearest the door, Ashton has a paper cone of roses across his knees: the week's twelve from the Maison. He's taking the thorns off them one at a time with a small silver knife."),
    N("Three movements to a stem. Thumb, blade, flick. The thorns go into his saucer."),
    LEARN("ashton_2"),
    AS("\"Vance. Sit, if you're sitting. Mind the saucer; it bites.\""),
    { show: "ines" },
    N("Inês comes out with a coffee on a tray, sets it down by his elbow and looks at the cone the way a mother looks at a pile of somebody else's laundry."),
    IN("\"Twelve. Every week twelve, and every week they all go. Somebody, somebody, somebody.\""),
    IN("\"And who gives you one, filho? Hm? In all this time.\""),
    AS("\"Nobody, Inês. That's the beauty of being the one with the knife.\""),
    N("She says something in Portuguese that doesn't sound like agreement and takes the tray back inside."),
    { exit: "ines" },
    { choice: [
      OPT("\"Nobody? Ever?\"", [
        AS("\"Red is for courting. White is for apologies, which I don't make. Pink is for the timid.\" He turns a stem against the light. \"Yellow is for friends, and one can't very well buy oneself one of those. I've checked.\""),
        AS("\"Besides, Aurèle won't stock yellow. He says it bruises on the crossing.\"")]),
      OPT("\"Who are this week's twelve for, then?\"", [
        AS("\"Seven are spoken for, three are speculative, one is for whoever looks as if they need it by the weekend, and one I'll throw at the end of something.\""),
        AS("\"All red. Red is for courting. The Maison doesn't do yellow; Aurèle says it bruises on the crossing. Just as well. Yellow's for friends.\"")]),
      OPT("Sit and watch him work.", [
        N("You sit. Thumb, blade, flick. He does the last stem more slowly than the others, as if he'd rather not run out."),
        AS("\"They never send yellow, you know. Aurèle says it bruises on the crossing. Just as well. Yellow's for friends, and one can't buy oneself those.\""),
        AFF("ashton", 1, "Sat with me while I did the roses")])
    ] },
    N("He wraps the twelfth stem back into the cone, wipes the little knife on a napkin and folds it away inside his jacket. The thorns stay in the saucer."),
    LEARN("ashton_x_never_given_rose"),
    { think: "Twelve a week, to everybody. And nobody's ever given him one." },
    { think: "Yellow. For friends. Not from the Maison, then." },
    { time: 15 }
  ]
});

// ═══════════════ Spuren (Gesprächsoptionen) ═══════════════
// Aurèle: nur Rot vom Festland; einmal kleine gelbe über einer Mauer, auf dem Weg hinauf zur Orgel
scene("q_ashton_aurele", { steps: [
  N("Aurèle doesn't look up from the hat brim he's steaming. The pause goes on long enough that you start to wonder whether he heard you."),
  AU("\"No.\""),
  AU("\"The grower on the mainland sends red. Only red. Yellow bruises on the crossing. It arrives looking like a pear.\""),
  AU("\"Once.\" He sets the iron down on its heel. \"My first spring on the island. Small ones, a great many of them, over the top of a wall. I was walking up the hill to hear the organ, and I was out of breath, and they were my excuse to stop.\""),
  AU("\"I never found the wall again. I never looked.\""),
  TK("\"He's never looked for anything. He waits for it to come in a box.\"", { when: (s) => PLACE("tinka", s) === s.location }),
  CLUE(1), IF((s) => PLACE("tinka", s) === s.location, RUMOR("boutique")), LEARN("aurele_x_no_yellow"),
  { talk: true, time: 3 }
] });
// Tinka: falsche Spur (Gräber); sie führt Ashtons Rosenkonto und erzählt ihm alles
scene("q_ashton_tinka", { steps: [
  TK("\"Yellow roses. For—\" She takes the pins out of her mouth. \"No, go on, don't tell me. I'll know before you do.\""),
  TK("\"Try the churchyard. People are always taking flowers up to graves, aren't they. Somebody's nan's bound to have a yellow one going.\""),
  { choice: [
    OPT("\"That's a bit grim.\"", [TK("\"It's a bit free.\"")]),
    OPT("\"Thanks. I'll look.\"", [TK("\"Don't thank me. Thank somebody's nan.\"")])
  ] },
  N("She puts the pins back in her mouth and goes back to the hat, humming something with a lot of shouting in it."),
  CLUE(2), RUMOR("boutique"),
  { talk: true, time: 2 }
] });
// Ezekiel: Hundsrosen an der Kirchhofmauer; „a garden up here once … behind a wall“
scene("q_ashton_ezekiel", { steps: [
  EZ("\"Roses?\" He leans on his spade. \"On the wall there. By the sailor. He'd have hated them.\""),
  N("Along the churchyard wall a briar arches out over the stones: small leaves, hooked thorns, a scatter of hard orange-red hips."),
  EZ("\"Dog roses. Pink, five petals, and thorns like a cat that's been told no. Nobody plants yellow on a grave. Yellow's for the living. The dead get white, and they like it.\""),
  EZ("\"There was a garden up here once that grew things on purpose. Behind a wall, out of the wind.\" He nods at nothing in particular. \"Nobody goes in it now but the cat. And the Fairweather girl, who thinks I don't see her.\""),
  CLUE(4), LEARN("ezekiel_x_dog_roses"),
  { talk: true, time: 3 }
] });
// Nell: ein gepresstes gelbes Blütenblatt in ihrer Dose
scene("q_ashton_nell", { steps: [
  N("Nell has her tin open on her knees and is sorting it: a button, a bottle cap, a ferry ticket that isn't hers. She sees you looking and doesn't close it."),
  NE("\"Yellow? I've got yellow.\""),
  N("She holds up a pressed petal, thin as paper, gone the color of butter at the edges."),
  NE("\"From the moon.\""),
  { choice: [
    OPT("\"Nell.\"", [NE("\"Fine. From a garden you're not allowed in. Up the top.\"")]),
    OPT("\"The moon doesn't grow roses.\"", [NE("\"Not since I picked them all.\" She grins with the gap in her teeth. \"Fine. A garden you're not allowed in. Up the top.\"")])
  ] },
  NE("\"I never ask. Asking's how they know you were there.\""),
  N("The petal goes back in the tin, under the ferry ticket."),
  CLUE(8), LEARN("nell_x_yellow_petal"),
  { talk: true, time: 2 }
] });
// Hedda: alte gelbe Kletterer, Südmauer, Absenker, drei Tage Sonne
scene("q_ashton_hedda", { steps: [
  HE("\"Roses!\" Loud enough that two people turn round. \"Everybody wants a rose and nobody wants a rose bush. What kind?\""),
  { choice: [
    OPT("\"Yellow. An old one, if there is one.\"", []),
    OPT("\"The kind you give somebody.\"", [HE("\"That's every kind. Narrow it down.\""), ME("\"Yellow.\"")])
  ] },
  HE("\"The old yellow climbers hardly have thorns. They don't need them. They climb; they don't fight. They want a wall that faces south and to be left alone, which, honestly, same.\""),
  HE("\"And don't take a cutting; a cutting takes a year. Find where a long shoot has lain down on the soil and put out roots by itself, and dig up that. With a bud on it and three days of real sun, it opens.\""),
  HE("\"Rain doesn't count. Staring at it doesn't count either. People always think staring counts.\""),
  CLUE(16), LEARN("hedda_x_rose_lore"), AFF("hedda", 1, "Asked me about plants"),
  { talk: true, time: 3 }
] });

// ═══════════════ Knobeln bei Bray: wo? (Gesprächsoption ab zwei Spuren) ═══════════════
const YARD = () => [
      BR("\"Ezekiel's briar? Pink, if it's anything, and it bites. He'd sooner you took a tooth.\""),
      N("He walks you round to the wall anyway, to be sure, and points at it with his glasses. Hips and hooked thorns. Not a yellow thing on it."),
      { flag: "q_ashton_g_yard" }, { time: 10 }];
scene("q_ashton_bray", { steps: [
  BR("\"Yellow roses?\" He takes off his half-moon glasses and polishes them on his cassock, which makes them worse. \"You've the wrong man. Ask me about a Swell to Great coupler.\""),
  BR("\"Where were you thinking of looking?\""),
  { label: "guess" },
  { choice: [
// Tinkas Rat nur, wenn Rowan ihn gehört hat
    OPT("\"The churchyard wall. Tinka said people bring flowers up.\"", YARD(), { when: AND(NF("q_ashton_g_yard"), HASCLUE(2)), hint: "Guess", goto: "guess" }),
    OPT("\"The churchyard wall? People bring flowers up there.\"", YARD(), { when: AND(NF("q_ashton_g_yard"), NOT(HASCLUE(2))), hint: "Guess", goto: "guess" }),
    OPT("\"The window boxes on Main Street.\"", [
      BR("\"The council's geraniums? Red as a fire engine, and they'd want a form filled in.\""),
      N("You walk down the hill to check anyway. Geraniums, red, and a form-shaped silence from the window above. You walk back up."),
      { flag: "q_ashton_g_boxes" }, { time: 10 }], { when: NF("q_ashton_g_boxes"), hint: "Guess", goto: "guess" }),
    OPT("\"Your garden. Behind the vicarage.\"", [], { hint: "Guess", goto: "right" }),
    OPT("\"Never mind. I'll keep looking.\"", [{ talk: true, time: 2 }, { end: true }])
  ] },
  { label: "right" },
  BR("\"The wall with ambitions?\" He laughs, surprised. \"There might be. I couldn't tell you. I know them by their color, and they've not got any.\"", { when: F("vg_bray_asked") }),
  BR("\"My garden? Is it a garden? It's a wall with ambitions. It came with the house, and the roses came with the garden, and I came last, and nobody asked me.\"", { when: NF("vg_bray_asked") }),
  BR("\"There might be yellow in it. I couldn't tell you. Without the flowers I can't tell one rose from another. I know organs.\"", { when: NF("vg_bray_asked") }),
  { choice: [
    OPT("\"Could I take one? A shoot, with its roots.\"", [
      BR("\"Take what you like. Leave the gate as you found it, which is tied up with string and a prayer.\""),
      AFF("bray", 1, "Asked before he went into my garden")]),
    OPT("\"Would you mind if I had a look?\"", [
      BR("\"Look, dig, take. Leave the gate as you found it, which is tied up with string and a prayer.\"")])
  ] },
  BR("\"Is it for a girl? God help you if it's for a girl.\""),
  { choice: [
    OPT("\"It's for a friend.\"", [BR("\"Better. Friends notice.\"")]),
    OPT("\"It's for somebody who gives everyone roses.\"", [BR("\"Ah.\" He puts the glasses back on. \"Then nobody's ever given them one back, I'd bet. That's the way with the givers.\"")])
  ] },
  QUEST.stage(ID, 2), { flag: "q_ashton_bray_ok" }, LEARN("bray_x_vicarage_garden"),
  { talk: true, time: 3 }
] });

// ═══════════════ 2 · Im Pfarrgarten (Stelle am Tor): welche Rose? ═══════════════
scene("q_ashton_garden", { steps: [
  N("You lift the twine off the gatepost. The gate sticks, then gives, and you're in."),
  N("Inside the walls the wind drops away. Nettles, long grass, a path you can only find with your feet. Three roses, all of them green, not a flower open among them."),
  N("By the gate, a briar arching out of the nettles, hooked thorns and hard orange-red hips. In the middle, a rambler that went up an iron arch and kept going. Along the far wall, in the full sun, a climber with long smooth canes and small tight buds."),
  { think: "One of them has to be yellow." },
  { label: "pick" },
  { choice: [
    OPT("Try the briar by the gate.", [
      N("You reach in. The thorns take hold of your sleeve and keep it, and you lose a few minutes and a thread getting it back."),
      { think: "Hips like the ones on the churchyard wall. A dog rose. Ezekiel said pink.", when: HASCLUE(4) },
      { think: "Hooked thorns, hips like little lanterns. Wild, whatever color it is. Not what Aurèle saw over a wall.", when: NOT(HASCLUE(4)) },
      { flag: "q_ashton_p_briar" }, { time: 10 }], { when: NF("q_ashton_p_briar"), hint: "Guess", goto: "pick" }),
    OPT("Try the rambler on the arch.", [
      N("Under the leaves on the arch there's one last flower left over from some earlier month, gone brown, and below it a new bud splitting at the tip. The color in the split is dark red."),
      { think: "Red. Aurèle can have red sent over from the mainland any week he likes." },
      { flag: "q_ashton_p_arch" }, { time: 10 }], { when: NF("q_ashton_p_arch"), hint: "Guess", goto: "pick" }),
    OPT("Try the climber on the far wall.", [], { hint: "Guess", goto: "right" }),
    OPT("Leave it for today.", [{ talk: true, time: 2 }, { end: true }])
  ] },
  { label: "right" },
  N("The canes are smooth under your hand. You run one through your fingers and find two thorns on the whole length of it, each the size of a fingernail clipping."),
  { think: "Hardly a thorn. Hedda said the old yellow ones don't need them.", when: HASCLUE(16) },
  N("At the foot of the wall one long cane has bent down into the bed and stayed there. Where it touches the soil it has rooted, a white beard of roots, and at its tip there's one fat bud, wrapped tight in green."),
  N("There's a stack of clay pots inside the gate, with an old trowel lying on top. You cut the cane free with the trowel's edge, lift the rooted end with a fistful of soil and pot it."),
  N("The sunniest place in the garden is the top of the far wall. You set the pot on the coping there, where nobody walking past on the hill will see it."),
  VG.pot(), QUEST.stage(ID, 3), RUMOR("nell"),
  { think: "Now it needs sun. Three proper days, Hedda said. And me not staring at it.", when: HASCLUE(16) },
  { think: "Now it needs to open. Some day soon, if the sun stays out.", when: NOT(HASCLUE(16)) },
  { time: 20 }
] });

// ═══════════════ 3 · Die Knospe (Stelle am Tor) ═══════════════
const WET = (s) => { try { return !!(STORY.weather && STORY.weather.wet && STORY.weather.wet(s)); } catch (e) { return false; } };
scene("q_ashton_pot", { steps: [
  N("The pot on the wall of the vicarage garden. The bud is still tight and green, a hard little fist at the end of the stem.",
    { when: (s) => VG.bud(s) === 1 && s.day % 2 === 0 }),
  N("You look over the wall at the pot. One bud, tight and green, not a day further on than it looks. Somebody has tipped the dregs of a cup of tea into the soil.",
    { when: (s) => VG.bud(s) === 1 && s.day % 2 === 1 }),
  N("The bud on the wall has fattened. Along one seam the green has split, and there's a line of yellow showing through, the yellow of good butter.",
    { when: (s) => VG.bud(s) === 2 }),
  N("Rain beads on the leaves. The bud has shut itself up tight against it.", { when: WET }),
  { think: "Staring doesn't count. Hedda said.", when: (s) => HASCLUE(16)(s) && s.day % 2 === 0 },
  { talk: true, time: 2 }
] });
scene("q_ashton_cut", { steps: [
  N("On the far wall of the vicarage garden the bud has opened. One rose, not large: a loose cup of yellow petals, deeper at the heart, and when you lean in close it smells faintly of lemon.",
    { when: (s) => VG.potted(s) && !VG.taken(s) }),
  N("In the pot on the wall a second bud has opened where the first one was cut. Yellow, a loose cup, smelling faintly of lemon.",
    { when: (s) => VG.taken(s) }),
  N("Along the wall behind it the old climber has come out too, a hundred small yellow roses all at once, as if it had been waiting for somebody's permission.",
    { when: (s) => VG.openDay(s) === s.day }),
  N("Bray's secateurs hang on a nail inside the gate. You cut the stem long, just below a leaf."),
  N("At the pump by the vicarage door you wet a page of the parish newsletter and wrap the stem in it."),
  { item: "Yellow Rose" }, VG.take(), QUEST.stage(ID, 4),
  { think: "For Ashton. Somewhere without an audience." },
  { time: 10 }
] });

// ═══════════════ Nell bringt die Nachricht (Stadt, sobald die Knospe offen ist) ═══════════════
scene("q_ashton_nell_news", { steps: [
  { show: "nell" },
  N("Something tugs your sleeve. Nell, barefoot, out of breath and very pleased with herself."),
  NE("\"Your rose is out. The yellow one. In the pot on the wall.\""),
  NE("\"I didn't touch it. I looked at it very hard.\""),
  { choice: [
    OPT("\"Thanks, Nell.\"", [NE("\"Thanks is free. A sweet's a sweet.\"")]),
    OPT("\"You were in the vicar's garden again.\"", [NE("\"Prove it.\"")])
  ] },
  N("She's off at a run before you can say anything else, her bare feet slapping on the cobbles."),
  { exit: "nell" },
  { flag: "q_ashton_nell_news" },
  { time: 3 }
] });

// ═══════════════ Das Duell: der Name ═══════════════
scene("q_ashton_dare", { steps: [
  { bg: "main_street", when: (s) => s.location !== "theatre" }, { bg: "theatre", when: (s) => s.location === "theatre" },
  { show: "ashton" },
  N("On the café terrace Ashton hails you over with a folded newspaper, the way other people hail a cab.", { when: (s) => s.location !== "theatre" }),
  N("On the stage of the Little Theater Ashton is lying flat on his back with a rose on his chest, rehearsing a death. He opens one eye when the door bangs.", { when: (s) => s.location === "theatre" }),
  { when: (s) => (V(s, "q_ashton_dare_no") || 0) > 0, jump: "again" },
  AS("\"Vance. Tinka tells me, and Tinka tells me everything, it's included in the account, that you've been going round asking after yellow roses.\"", { when: (s) => V(s, "q_ashton_src") === "boutique" }),
  IF((s) => V(s, "q_ashton_src") === "boutique", LEARN("tinka_x_ashton_account")),
  AS("\"Vance. A small barefoot person sold me a piece of news, for a lemon sherbet. You, in the vicar's garden, on your knees, with a trowel and a rose.\"", { when: (s) => V(s, "q_ashton_src") !== "boutique" }),
  AS("\"Yellow. Somebody on this island is about to be given a yellow rose, and it isn't me who's giving it, which has never happened before.\""),
  AS("\"Charm is the only currency I've ever had, Vance, and on this island I print it in roses. If somebody else has started minting their own, I'd like to see whose face is on the coin.\""),
  AS("\"Who is it for?\""),
  { choice: [
    OPT("\"None of your business.\"", [AS("\"Everything is my business. I simply don't charge for it.\"")]),
    OPT("\"Guess.\"", [AS("\"Jessica. No. Freya. God, no. Gideon?\" He looks at your face. \"Not Gideon. Thank heaven.\"")]),
    OPT("Say nothing.", [AS("\"Oh, very good. The silent type. It won't work on me; I was raised by the silent type.\"")])
  ] },
  { jump: "offer" },
  { label: "again" },
  AS("\"Vance. You know what I'm going to ask.\""),
  { label: "offer" },
  AS("\"So we'll play for it. One game, here, now. I win, you tell me the name. You win, I never ask again, and I find out at the end like everybody else.\""),
  AS("\"I've watched your replays, by the way. All of them. You hold your hand a turn too long. I thought you'd like to know before we start.\"", { when: (s) => !(V(s, "q_ashton_dare_no") || 0) }),
  IF((s) => !(V(s, "q_ashton_dare_no") || 0), LEARN("ashton_4")),
  SET("q_ashton_dare_day", (s) => s.day),
  { choice: [
    OPT("\"Deal.\"", [], { hint: "Duel" }),
    OPT("\"Not today.\"", [
      AS("\"Coward. Delightful. Next time, then.\"", { when: (s) => !(V(s, "q_ashton_dare_no") || 0) }),
      AS("\"Then I shall die of curiosity in public. It will be a marvelous death, and you'll be sorry you missed it.\"", { when: (s) => (V(s, "q_ashton_dare_no") || 0) >= 1 }),
      IF((s) => (V(s, "q_ashton_dare_no") || 0) >= 1, { flag: "q_ashton_dare_off" }),
      SET("q_ashton_dare_no", (s) => (V(s, "q_ashton_dare_no") || 0) + 1),
      { time: 5 }, { end: true }])
  ] },
  { duel: "q_ashton_name", opponent: "ashton", opponentName: "Ashton Beaumont-Lyle", mustWin: false,
    onWin: [
      AS("\"Well.\" He gathers his cards up very slowly. \"Well. I did say.\""),
      AS("\"I shan't ask. I shall be enormously dignified about it. You'll see.\""),
      { flag: "q_ashton_dare_won" }],
    onLose: [
      AS("\"Mine.\" He doesn't gloat, which is somehow worse. \"The name, Vance.\""),
      { choice: [
        OPT("\"It's for you, you idiot.\"", []),
        OPT("\"…It's for you.\"", [])
      ] },
      N("Ashton opens his mouth. Nothing comes out of it. You've never once seen that happen."),
      N("He goes pink, from the collar up."),
      AS("\"It's the sun.\"", { when: (s) => s.location !== "theatre" }),
      AS("\"It's the lights.\"", { when: (s) => s.location === "theatre" }),
      N("He straightens one cuff, then the other, then the first one again."),
      AS("\"Right. I'll… right.\""),
      LEARN("ashton_x_cuffs_nervous"), TELL("ashton", "rowan_x_rose_for_ashton"),
      { flag: "q_ashton_told" }] },
  SET("q_ashton_duel_day", (s) => s.day),
  { time: 30 },
  AFF("ashton", 1, "Played me for it")
] });

// ═══════════════ 4 · Die Übergabe (Little Theater, ohne Publikum) ═══════════════
scene("q_ashton_rose", {
  background: "theatre",
  steps: [
    { show: "ashton" },
    SET("q_ashton_alone", (s) => CROWD(s) ? 0 : 1),
    N("The Little Theater, empty, the house lights half up. Ashton is alone on the stage with the week's last rose, walking through a scene nobody has cast him in.", { when: (s) => V(s, "q_ashton_alone") === 1 }),
    N("The Little Theater isn't empty; somebody's moving about in the wings. Ashton sees the paper in your hand and takes you out through the stage door onto the back steps, where there's nobody but a gull.", { when: (s) => V(s, "q_ashton_alone") !== 1 }),
    { when: TOLD, jump: "told" },
    AS("\"Vance! Is that a rose? You've finally done it. Who's the lucky—\"", { when: NOT(OR(F("q_ashton_dare_won"), F("q_ashton_dare_off"))) }),
    AS("\"Vance! Is that the rose? I've been enormously dignified about it for days, and you've no idea what it's cost me. Who's the lucky—\"", { when: F("q_ashton_dare_won") }),
    AS("\"Vance! Is that the rose? I've been dying of curiosity in public for days, and nobody came. Who's the lucky—\"", { when: AND(F("q_ashton_dare_off"), NF("q_ashton_dare_won")) }),
    N("You hold it out to him."),
    N("He looks at it. He looks at you. The rest of the line doesn't come."),
    AS("\"…Me?\""),
    N("He goes pink, from the collar up."),
    AS("\"It's the lights.\"", { when: (s) => V(s, "q_ashton_alone") === 1 }),
    AS("\"It's the sun.\"", { when: (s) => V(s, "q_ashton_alone") !== 1 && s.minutes < 17 * 60 + 30 }),
    AS("\"It's the sunset. It does this to everybody.\"", { when: (s) => V(s, "q_ashton_alone") !== 1 && s.minutes >= 17 * 60 + 30 }),
    { jump: "knife" },
    { label: "told" },
    N("He sees the wet newspaper in your hand and stops. He doesn't perform anything at all."),
    AS("\"I had a whole speech for this. I've been working on it since you told me. It was very good.\""),
    AS("\"I've lost all of it.\""),
    N("You hold it out to him."),
    { label: "knife" },
    N("He takes it out of the newspaper as if it might go off. Then, out of habit, his hand goes inside his jacket for the little silver knife."),
    N("He turns the stem in his fingers, looking for thorns. Two, small as fingernail clippings. He looks for a while longer."),
    AS("\"There's nothing to take off.\""),
    { choice: [
      OPT("\"It came like that. From the vicar's garden.\"", [
        AS("\"You went into a vicar's garden. For me.\" He looks you up and down for evidence: soil, thorns, a vicar. \"You did.\"")]),
      OPT("\"Somebody ought to give you one.\"", [
        AS("\"Somebody has, apparently.\"")]),
      OPT("Say nothing.", [
        N("You say nothing. For once, neither does Ashton, and it's easier than you'd have thought.")])
    ] },
    AS("\"I throw one every night, you know. On the last line. Whoever it lands by keeps it forever.\" He looks at the one in his hand. \"Nobody's ever thrown one back.\""),
    AS("\"In my family one sends flowers. One doesn't get them. That isn't a complaint. It's an observation.\""),
    N("He holds out the knife, handle first. It's no longer than his finger, silver gone soft with polishing, and very sharp."),
    AS("\"Take it. I shan't need it for this one.\""),
    { choice: [
      OPT("Take the knife.", [N("You take it. It's warm from his pocket.")]),
      OPT("\"I can't take that.\"", [
        AS("\"You can and you will. I've just made a speech, and I don't make them twice.\""),
        N("You take it. It's warm from his pocket.")])
    ] },
    AS("\"Use it on somebody else's roses.\""),
    N("He puts the yellow rose in his buttonhole, looks down at it, and leaves it there."),
    AS("\"Vance.\" Plainly, no flourish at all. \"Thank you.\""),
    { item: "Yellow Rose", n: -1 },
    LEARN("ashton_x_yellow_rose"), TELL("ashton", "rowan_x_gave_ashton_rose"),
    AFF("ashton", 3, "Gave me a yellow rose"),
    NOTE("ashton", "Nobody had ever given him a rose. You gave him a yellow one from the vicarage garden; it had no thorns to take off, so he gave you his little silver knife."),
    QUEST.finish(ID),
    { time: 20 }
  ]
});

// ═══════════════ Ereignisse ═══════════════
W.events = W.events || [];
W.events.push(
  // Einstieg: vormittags an der Café-Terrasse, wenn Ashton laut Tagesplan dort sitzt und Inês im Café ist
  { id: "ev_q_ashton_start", scene: "q_ashton_start", from: "08:00", to: "13:30",
    when: (s) => START_OK(s) && AT_CAFE(s) && PLACE("ines", s) === "cafe" && Q.ready(s, ID) },
  // Das Duell um den Namen: am Tag nach dem Gerücht, vormittags am Café oder nachmittags im Theater (vor Sammys Abendprobe)
  { id: "ev_q_ashton_dare_cafe", scene: "q_ashton_dare", once: false, from: "08:30", to: "13:30",
    when: (s) => DARE_DUE(s) && AT_CAFE(s) },
  { id: "ev_q_ashton_dare_theatre", scene: "q_ashton_dare", once: false, from: "15:00", to: "18:00",
    when: (s) => DARE_DUE(s) && AT_THEATRE(s) && !STORM(s) },
  // Nell sagt Bescheid, sobald die Knospe offen ist (tagsüber am Hafen, abends auf der Main Street)
  { id: "ev_q_ashton_nell_harbor", scene: "q_ashton_nell_news", from: "08:00", to: "17:45",
    when: (s) => AT_STAGE(3)(s) && VG.open(s) && NF("q_ashton_nell_news")(s) && OK_DAY(s) && s.location === "harbor" && PLACE("nell", s) === "harbor" },
  { id: "ev_q_ashton_nell_street", scene: "q_ashton_nell_news", from: "18:00", to: "20:15",
    when: (s) => AT_STAGE(3)(s) && VG.open(s) && NF("q_ashton_nell_news")(s) && OK_DAY(s) && s.location === "main_street" && PLACE("nell", s) === "main_street" },
  // Die Übergabe: Rowan betritt mit der Rose das Theater, Ashton ist da
  { id: "ev_q_ashton_rose", scene: "q_ashton_rose", once: false, from: "15:00", to: "20:45",
    when: (s) => AT_STAGE(4)(s) && HAS_ROSE(s) && AT_THEATRE(s) && OK_DAY(s) && !STORM(s) }
);

// ═══════════════ Verfall (OPEN O-165) ═══════════════
// Die Quest hat keinen festen Termin, sperrt aber alle anderen. Gibt es 14 Tage lang keinen Fortschritt (Stufe oder neue Spur), endet sie
// still ohne Rowan (QUEST.fail, Flag q_ashton_lapsed): Spuren verlaufen, die Knospe verblüht im Topf, eine geschnittene Rose welkt
// (Gegenstand weg). Geprüft beim Aufwachen (STORY.earlyWake, liefert nie eine Weckzeit; vorn eingereiht, damit es jeden Morgen läuft).
const LAPSE_DAYS = 14;
STORY.earlyWake = STORY.earlyWake || [];
STORY.earlyWake.unshift((s) => {
  try {
    if (!RUN(s)) return null;
    const v = s.vars, sig = STG(s) * 1000 + (v.q_ashton_clue || 0);
    if (v.q_ashton_sig !== sig) { v.q_ashton_sig = sig; v.q_ashton_sigday = s.day; return null; }
    if (s.day - (v.q_ashton_sigday || s.day) < LAPSE_DAYS) return null;
    v.q_ashton_lapsed = STG(s); s.flags.q_ashton_lapsed = true;
    if (HAS_ROSE(s)) { s.items["Yellow Rose"] -= 1; if (s.items["Yellow Rose"] <= 0) delete s.items["Yellow Rose"]; }
    QUEST.fail(ID).run(s);
  } catch (e) {}
  return null;
});

// ═══════════════ Stelle am Tor des Pfarrgartens (ab der Erlaubnis; vorher die Standardstelle des Moduls) ═══════════════
if (typeof window !== "undefined") (window.ppSpotProviders = window.ppSpotProviders || []).push(() => {
  const s = (typeof S !== "undefined" && S) || null; if (!s || !AT_STAGE(2, 3, 4)(s)) return [];
  const G = VG.GATE, m = s.minutes || 0;
  let sc = null;
  if (STG(s) === 2) sc = "q_ashton_garden";
  else if (STG(s) === 3) sc = VG.open(s) ? "q_ashton_cut" : "q_ashton_pot";
  else if (STG(s) === 4 && !HAS_ROSE(s)) sc = "q_ashton_cut";            // Rose verloren: eine zweite Knospe ist offen
  else sc = "vg_look";
  if (sc !== "vg_look" && (m < 6 * 60 || m >= 21 * 60)) sc = "vg_look";   // nachts nicht im Garten graben
  return [{ id: "w_church:q_ashton_gate", label: "The vicarage garden", map: G.map, tx: G.tx, ty: G.ty, lid: G.lid, action: { id: sc, scene: sc } }];
});

// ═══════════════ Gesprächsoptionen (99-talk-route.js, STORY.talkExtra) ═══════════════
STORY.talkExtra = STORY.talkExtra || [];
const OPTS = {};
const CURIOUS = [
  "\"Not in the least. Is it Jessica? Blink once if it's Jessica.\"",
  "\"I've narrowed it down to everyone on the island. Tell me it isn't Gideon.\"",
  "\"I'm being enormously dignified about it. Notice.\""
];
const SHY = [
  "\"Don't. I haven't decided what my face does yet.\"",
  "\"I'm not asking when. I'm being extremely patient about it. Notice it.\"",
  "\"Is it— no. Don't tell me anything else. I'd like to be surprised by at least one part of this.\""
];
const WORN = [
  "\"Still in the buttonhole, yes. It's going brown at the edges. So am I; nobody minds.\"",
  "\"I put it in water overnight and take it out again for the day. Clemmie says that's the most romantic thing she's ever heard. She's eleven.\"",
  "\"It's shed a petal. I kept the petal. Don't look at me like that.\""
];
OPTS.ashton = [
  { text: "\"Still curious?\"", when: AND(AT_STAGE(1, 2, 3), F("q_ashton_dare_won")),
    steps: [ME("\"Still curious?\""), AS((s) => CURIOUS[s.day % CURIOUS.length]), { talk: true, time: 1 }] },
  { text: "\"About the rose…\"", when: AND(AT_STAGE(1, 2, 3), TOLD),
    steps: [ME("\"About the rose…\""), AS((s) => SHY[s.day % SHY.length]), { talk: true, time: 1 }] },
  { text: "\"I've got something for you.\"", when: AND(AT_STAGE(4), HAS_ROSE),
    steps: [ME("\"I've got something for you.\""),
      { when: (s) => AT_THEATRE(s) && !STORM(s), scene: "q_ashton_rose" },
      AS("\"Not here, Vance.\" Quietly, for him. \"The theater, after three. Nobody's there but me.\"", { when: (s) => !(AT_THEATRE(s) && !STORM(s)) && TOLD(s) }),
      AS("\"Have you? Not with half the island watching. The Little Theater, after three. Nobody's cast me in anything, so it's very quiet.\"",
        { when: (s) => !(AT_THEATRE(s) && !STORM(s)) && !TOLD(s) }),
      { talk: true, time: 1, when: (s) => !(AT_THEATRE(s) && !STORM(s)) }] },
  { text: "\"Still wearing it?\"", when: (s) => Q.done(s, ID) && NF("q_ashton_buttonhole")(s) && s.day > ((s.quest || {}).done || {})[ID] && s.day <= ((s.quest || {}).done || {})[ID] + 5,
    steps: [ME("\"Still wearing it?\""), AS((s) => WORN[s.day % WORN.length]), { flag: "q_ashton_buttonhole" }, { talk: true, time: 1 }] }
];
OPTS.aurele = [
  { text: "\"Do you ever get yellow roses in?\"", when: AND(AT_STAGE(1), NOT(HASCLUE(1))),
    steps: [ME("\"Do you ever get yellow roses in?\""), { scene: "q_ashton_aurele" }] }
];
OPTS.tinka = [
  { text: "\"Where would I find a yellow rose on this island?\"", when: AND(AT_STAGE(1), NOT(HASCLUE(2))),
    steps: [ME("\"Where would I find a yellow rose on this island?\""), { scene: "q_ashton_tinka" }] }
];
OPTS.ezekiel = [
  { text: "\"Do roses grow anywhere up here?\"", when: AND(AT_STAGE(1), NOT(HASCLUE(4))),
    steps: [ME("\"Do roses grow anywhere up here?\""), { scene: "q_ashton_ezekiel" }] }
];
OPTS.nell = [
  { text: "\"Have you seen a yellow rose anywhere?\"", when: AND(AT_STAGE(1), NOT(HASCLUE(8))),
    steps: [ME("\"Have you seen a yellow rose anywhere?\""), { scene: "q_ashton_nell" }] }
];
OPTS.hedda = [
  { text: "\"What do you know about roses?\"", when: AND(AT_STAGE(1, 2, 3), NOT(HASCLUE(16)), UP("hedda")),
    steps: [ME("\"What do you know about roses?\""), { scene: "q_ashton_hedda" }] },
  { text: "\"My rose still hasn't opened.\"", when: AND(AT_STAGE(3), HASCLUE(16), (s) => !VG.open(s), UP("hedda")),
    steps: [ME("\"My rose still hasn't opened.\""),
      HE((s) => VG.sun(s) >= 2 ? "\"Then it's nearly there. One more proper day. Go and do something else with your face.\"" : "\"Sun. Three proper days of it. Rain doesn't count, and neither does you standing over it.\""),
      { talk: true, time: 1 }] }
];
OPTS.bray = [
  { text: "\"Do you know where I'd find yellow roses up here?\"", when: AND(AT_STAGE(1), (s) => CLUES(s) >= 2),
    steps: [ME("\"Do you know where I'd find yellow roses up here?\""), { scene: "q_ashton_bray" }] },
  { text: "\"About your garden…\"", when: AT_STAGE(2),
    steps: [ME("\"About your garden…\""),
      BR("\"Still there. So's the gate, and the string, and the prayer. Go on in whenever you like; the roses won't mind, and I won't notice.\""),
      { talk: true, time: 1 }] },
  { text: "\"How's my rose doing?\"", when: AT_STAGE(3),
    steps: [ME("\"How's my rose doing?\""),
      BR("\"It's out! Go on, before the cat has opinions about it.\"", { when: (s) => VG.open(s) }),
      BR("\"Sitting on the wall like a choirboy waiting for his solo. I gave it the dregs of my tea; I hope that was allowed.\"", { when: (s) => !VG.open(s) && VG.bud(s) === 1 && s.day % 2 === 0 }),
      BR("\"Still green. I told it it's on in six minutes, which is what I tell the choir, and it's had about the same effect.\"", { when: (s) => !VG.open(s) && VG.bud(s) === 1 && s.day % 2 === 1 }),
      BR("\"There's a bit of color in it now. Yellow, I'd say, if you made me say.\"", { when: (s) => !VG.open(s) && VG.bud(s) === 2 }),
      { talk: true, time: 1 }] }
];
STORY.talkExtra.push((id) => OPTS[id] || null);
})(defineWorld, defineScene);
