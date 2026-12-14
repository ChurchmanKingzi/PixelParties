// Pixel Academy — Kampagne, Tag 1 (Überfahrt und Ankunft auf Caldera Key).
// Stand aus dem Artefakt „Academy Playtest“. Dieser Unterordner wird vom Story-Modus (app-campaign.jsx) NICHT geladen; spielbar ist die Academy als eigener Modus unter public/academy/ (Quelle: academy/, Einstieg app-academy.jsx).
// Beim Übertragen: helpers.story (= { world, scenes }) und helpers.data (Personen, Bezeichnungen; siehe data.json) muss der Lader bereitstellen;
// io.popup({ type: 'aff' | 'met' | 'deck', … }) ist optional (ohne es entfallen nur die Einblendungen).
// Der Runner muss Texte als Funktion erlauben (text: (s) => …, ausgewertet mit dem Spielstand) und beim card-Schritt die Seltenheit (rarity) beachten; s.deck = Rowans aktuelles Deck, s.owned = Sammlung je Seltenheit.
const STORY = helpers.story, DATA = helpers.data;
const { AFF, MET, DECK, NOTE, REL, PHOTO, DECKCOUNT, WORDS, ALPHA, CHAL, CHALLENGE, CHAL_ASK, CHAL_PORCH, CHAL_OPEN, LEARN, TELL, WITNESS, FEEL, KNOWS, HEARD, OPINION, BOND, BONDV, ROWAN_BED, ROWAN_BED_SPOT } = helpers;
// ═══════════════════════════════════════════════════════════════════════════════════════════════════
// FIGUREN-QUEST: MIKOTO — „Name a Set“ (QUESTS.md › Mikoto; Rahmen 70-quests.js; Name und Spalte: 71-q-mikoto-set.js, STORY.setname)
// Bauweise wie 71-q-nathan.js: Szenen q_mikoto_…, Flags/Vars q_mikoto_…, nur die Schnittstellen STORY.quest / QUEST.* / STORY.setname.
// KEIN Questlog, keine Toasts: Termine nur im Kalender (window.ppDatesExtra), sonst erinnert Mikoto im Gespräch (STORY.talkExtra).
//
// ZEITFENSTER: Start an Tag 8–70 (window); der Einstieg braucht einen Werktag (Mikoto vormittags im Design Lab), also spätestens Tag 68.
//   Kaboom braucht den Namen bis Tag 80: Der Vortrag liegt zehn Tage nach dem Start, höchstens an Tag 79, auf einen Werktag
//   vorgezogen (vars.q_mikoto_pitch). Release des Sets an Tag 85 (cards-ui.js RELEASE.community). Mikoto ist weder Wirt noch Opfer
//   (70-quests.js VICTIMS, Bibel plot.HOSTS): keine Visitor-Fassung nötig. Die Gefragten dürfen nicht der Wirt des Laufs sein (NOT_HOST).
//
// ABLAUF (Stufen über QUEST.stage, intern):
//   1  q_mikoto_start (Design Lab, Werktag 11:00–12:15, Mikoto und Wren da): Wren bringt Chucks Zettel („The boy with the names. Ten days.
//      Don't make it sound like a cereal.“), Mikoto lacht und entschuldigt sich, bittet Rowan „only for the first bit“ und legt die vierte
//      Spalte an: NAMES OTHER PEOPLE GAVE ME, zehn Zeilen. Woche 1 als Entscheidungsraum: Rowan fragt für ihn (Gesprächsoption bei der
//      Figur, ausdrücklich 15 Minuten), dreizehn Leute möglich, zehn Zeilen: Marit, Magnus, Noor, Trixie, Nathan, Eberhart, Livvie, Wren,
//      Hedda, Junho, Georgie, Baylee, Dex. Jede nennt eine Karte aus ihrem Deck, die aus der Community kommt (ohne es zu wissen), und einen
//      Namen oder eine Regel; +1 Zuneigung bei der Figur. Bei Mikoto: „I've got answers for you.“ (q_mikoto_bring: in die Spalte), sonst
//      „How's the column?“ (q_mikoto_check: Stand, zwei Vorschläge, wo wer steht; ab fünf Zeilen: „enough“).
//   2  q_mikoto_column (Spalte voll, Rowan sagt „enough“, oder ab Tag Start+6 von selbst an Mikotos Orten): Mikotos Entdeckung, alle spielen
//      die Karten schon (auch er: Skeleton Necromancer; Loyal Bone Dog mit mikoto_gave_dog). Er kennt den Namen und sagt ihn nicht. Woche 2:
//      Proben in 2B (q_mikoto_rehearse über „Run it again?“, einmal am Tag); er lacht jedes Mal woanders. Hilfen: Regeln der Lage (Noor
//      oder Ms. Kirishima, Option dort → q_mikoto_rules), Atmen auf vier (Camille → q_mikoto_breath), das Stift-Klopfen (nur mit
//      mikoto_x_faceblind und gehaltenem Versprechen, q_mikoto_why), „Calm down“ (falscher Weg: sitzen bleiben +1, gehen −2).
//   3  q_mikoto_pitch (Design Lab, Tag vars.q_mikoto_pitch, 09:30–11:15, Kalender 10:30): Chuck, Wren, Ms. Kirishima, ab Tag 61 Marrow.
//      Erster Satz, Lachen, Stille; Marrow geht („Another meeting.“). Rowan bleibt sitzen (mit Stift: klopft) oder steht auf und setzt sich
//      wieder (−2). Name „All on One Table“, Chuck: „Good name. I'll tell everyone I thought of it.“ – „That's allowed.“ STORY.setname.name().
//      Andenken auf dem Gang: Seite aus der netten Liste, THINGS THAT WENT RIGHT TODAY („Nobody left.“ durchgestrichen, „One person left.
//      Rowan stayed.“; ohne Marrow nur „Nobody left.“), Spitzname Row-Row (mikoto_rowrow; ohne ihn fragt Mikoto noch einmal, „Just Rowan“ → q_mikoto_just_rowan). QUEST.finish:
//      Skill „Rehearsed“.
//      KEINE SACKGASSE: Verpasst Rowan den Vortrag, erzählt Mikoto es danach (q_mikoto_pitch_missed, −2, ohne Liste); der Name kommt trotzdem.
//   Danach: Tag 85 in der Sleeve & Binder (q_mikoto_release, nur mit Namen): Dex an der Tafel, Junho erkennt seine Karte, Livvie verkauft
//      Einzelkarten mit neuem Rand, „Set name: M. Yamaguchi“, Mikoto hält ein Pack mit beiden Händen und gibt Rowan eins. Echos als
//      Gesprächsoption bei Trixie, Nathan, Magnus, Eberhart; bei Mikoto ab der Mittwochsfähre (Tag 87) Isoldes Postkarte (mit met_isolde).
//   Chucks Aushang im Design Lab (q_mikoto_poster; Sprite und Stelle im Modul) ist immer lesbar, mit oder ohne Quest.
// GELESEN: mikoto_rowrow, mikoto_sandwich, mikoto_gave_dog, met_*, Wissen mikoto_x_faceblind.
// NEUE FLAGS: q_mikoto_rules, q_mikoto_rules_noor, q_mikoto_rules_hana, q_mikoto_breath, q_mikoto_secret_kept, q_mikoto_pen,
//   q_mikoto_h_rules, q_mikoto_h_breath, q_mikoto_said_calm, q_mikoto_calm_stayed, q_mikoto_calm_left, q_mikoto_stayed, q_mikoto_rose,
//   q_mikoto_missed, q_mikoto_roll_paid, q_mikoto_just_rowan, q_mikoto_echo_<id>, q_mikoto_postcard; Vars q_mikoto_pitch, q_mikoto_d0, q_mikoto_reh,
//   q_mikoto_reh_day; (Modul) community_name, setname.
// NEUE FAKTEN: data/knowledge/k73-q-mikoto.json.
// ═══════════════════════════════════════════════════════════════════════════════════════════════════
(function(world, scene){
const W = STORY.world, SN = STORY.setname, Q = STORY.quest;
const ID = "mikoto";
const F = (k) => (s) => !!(s.flags || {})[k], NF = (k) => (s) => !(s.flags || {})[k];
const AND = (...f) => (s) => f.every(g => g(s)), OR = (...f) => (s) => f.some(g => g(s)), NOT = (f) => (s) => !f(s);
const V = (s, k) => (s.vars || {})[k];
const MT = (id) => (s) => !!(s.flags || {})["met_" + id];
const DOW = (s) => ((s.day - 1) % 7 + 7) % 7;                       // 0 = Montag (Tag 1 ist ein Montag)
const DOWOF = (d) => ((d - 1) % 7 + 7) % 7;
const WK = (d) => Math.floor((d - 1) / 7);
const WDAY = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const AL = (id) => (typeof DATA !== "undefined" && DATA.alias && DATA.alias[id]) || undefined;
const SAY = (id, text, o) => Object.assign({ say: id, alias: AL(id), text }, o || {});
const ME = (t) => ({ say: "rowan", text: t });
const N = (t, o) => Object.assign({ text: t }, o || {});
const OPT = (t, steps, o) => Object.assign({ text: t, steps: (t.charAt(0) === "\"" ? [ME(t)] : []).concat(steps || []) }, o || {});
const IF = (c, st) => Object.assign({}, st, { when: c });
const SET = (k, v) => ({ run: (s) => { s.vars = s.vars || {}; s.vars[k] = typeof v === "function" ? v(s) : v; }, _h: ["set", k] });
const cap = (t) => t ? t.charAt(0).toUpperCase() + t.slice(1) : t;
const HM = (h, m) => h * 60 + (m || 0);
// Zustand der Quest
const RUN = (s) => Q.running(s, ID);
const STG = (s) => Q.stage(s, ID);
const AT_STAGE = (...n) => (s) => RUN(s) && n.indexOf(STG(s)) >= 0;
const FRIEND = (s) => BOND(s, ID) >= 2;
const PITCH = (s) => V(s, "q_mikoto_pitch") || 999;
const MARROW = (s) => PITCH(s) > 61;                                   // „nach Tag 61“ (QUESTS.md): Marrow landet an Tag 61 erst um 11:20 (Kalender board_visit)
const NAMED = (s) => !!SN.named(s);
const LABEL = (s) => SN.label(s);
const NOT_HOST = (id) => (s) => { try { return !(s.day >= 27 && typeof STORY.visitorHost === "function" && STORY.visitorHost(s) === id); } catch (e) { return true; } };
const FACEBLIND = (s) => KNOWS(s, "mikoto_x_faceblind");
// Tage, an denen vormittags nichts im Design Lab geht (Bibel calendar: Freshman Cup Tag 19, Zwischenprüfungen Tag 47; CLASS_RULE.off)
const NO_LAB = [19, 47];
// Vortrag: zehn Tage nach dem Start, höchstens Tag 79 (Kaboom braucht den Namen bis Tag 80), Wochenende und NO_LAB vorgezogen
const PITCH_DAY = (s) => { let t = Math.min(s.day + 10, 79); while (DOWOF(t) >= 5 || NO_LAB.indexOf(t) >= 0) t--; return t; };
const WHEN = (s, d) => d === s.day ? "today" : d === s.day + 1 ? "tomorrow" : WK(d) === WK(s.day) ? "on " + WDAY[DOWOF(d)]
  : WK(d) === WK(s.day) + 1 ? "next " + WDAY[DOWOF(d)] : "the " + WDAY[DOWOF(d)] + " after next";
// Steht die Figur gerade hier? (Tagesplan der Karte, 06-talk.js STORY.talkHelp.place; werktags Mikoto: Design Lab 11–14, Tor 14–18, Quad 18–21)
const HERE = (id) => (s) => { try { const P = STORY.talkHelp && STORY.talkHelp.place; return !!P && P(id, s) === s.location; } catch (e) { return false; } };
const MIKOTO_HERE = HERE(ID);
// Gefallene (Akt 2, Bibel-Flags <id>_hollowed) fragt Rowan nicht und sprechen ihn nicht an; der Wirt des Laufs auch nicht (NOT_HOST)
const UP = (id) => (s) => !(s.flags || {})[id + "_hollowed"] && NOT_HOST(id)(s);
// Die Sleeve & Binder ist montags zu (93-talk-g7.js, 91-ambient.js); das Set erscheint an einem Montag (Tag 85). Dex hat es also erst am
// nächsten Öffnungstag im Regal: Release-Szene und Kalender an diesem Tag (Tag 86).
const SHOP_DAY = (() => { let d = SN.RELEASE; while (DOWOF(d) === 0) d++; return d; })();
const PUBLIC = ["design_lab", "main_gate", "quad", "classroom", "rare_common_room", "student_lounge", "card_shop", "cafeteria", "library"];

// ═══════════════ Anmelden ═══════════════
Q.def(ID, {
  title: "Name a Set",
  start: "q_mikoto_start",
  window: (s) => s.day >= 8 && s.day <= 70,
  cheat: (s) => {
    if (s.day < 8 || s.day > 68) s.day = 64;
    while (DOWOF(s.day) >= 5) s.day++;
    s.minutes = 11 * 60 + 10;
    s.flags = s.flags || {};
    for (const id of ["mikoto", "wren", "chuck", "hana", "noor", "camille", "marit", "magnus", "trixie", "nathan", "eberhart", "livvie", "hedda",
      "junho", "georgie", "baylee", "dex"]) s.flags["met_" + id] = true;
  }
});

// ═══════════════ Die dreizehn, die Rowan fragen kann (Woche 1) ═══════════════
// Je Figur: eine Karte aus ihrem Deck, die zum Community-Set gehört (MBS/MBS1, public/campaign/decks/academy_<id>.txt), die Antwort in
// ihrer Stimme, Mikotos Reaktion beim Eintragen (q_mikoto_bring) und sein Hinweis, wo sie steht (q_mikoto_check).
const ASK = {
  marit: { card: "Harpyformer Choir", fact: "marit_x_set_choir", steps: [
    SAY("marit", "\"A NAME! For a whole set! Rowan Vance, you have brought me a *casting call*.\""),
    SAY("marit", "\"Harpyformer Choir. Three harpies, one song, and if they're your first summon of the turn they cost you nothing. A *chorus*. Nobody in it is the lead.\""),
    SAY("marit", "\"And the set shall be called **BEHOLD: EVERYONE.**\" Then, quick and ordinary: \"The colon's optional. I won't be precious about the colon.\"") ],
    react: "\"Behold: Everyone.\" He copies it in capitals, colon and all. \"I'm going to need a bigger column. Sorry. I'm not. I love it.\"",
    hint: "\"Marit's at the gate in the mornings. She'll say it very loudly. Bring me the loud version.\"" },
  magnus: { card: "Sacred Hammer of the Volcano", fact: "magnus_x_set_hammer", steps: [
    SAY("magnus", "\"Set names.\" He says it to the tablet. \"I have a sheet. Three words or fewer sell nine point two percent better in the first month. A thing beats a feeling.\""),
    SAY("magnus", "\"Card. Sacred Hammer of the Volcano. Thirty Attack, and on a Burned target it adds the whole Attack again. It's a rate, Vance.\""),
    SAY("magnus", "\"Tell Yamaguchi: name a thing. A noun people can stand next to.\" A swipe. \"And tell him not to call me Maggie in front of Kaboom.\"") ],
    react: "\"A noun people can stand next to.\" He underlines it twice. \"Maggie has a sheet for everything and I have a list for everything. We should never share a desk.\"",
    hint: "\"Maggie's on the Terraces in the afternoons. He'll have a number. He always has a number.\"" },
  noor: { card: "Doom Clock", fact: "noor_x_set_rules", steps: [
    N("Noor closes her book over the pencil before she answers."),
    SAY("noor", "\"A set name. Then there are rules. Three words at most, and no colon. A colon is a name that could not decide.\""),
    SAY("noor", "\"My card is Doom Clock. Everyone at the table agrees on the time, whether they like it or not. I find that restful.\""),
    SAY("noor", "\"I shall not suggest a name. It is his to give. Tell him the rules are there if he wants them, and not otherwise.\"") ],
    react: "\"Three words, no colon.\" He writes it across the top of the column, outside the lines, like a heading. \"Somebody gave me rules. Oh, that's nice.\"",
    hint: "\"Noor's in the library in the afternoons. She'll have a rule. Please ask her for the rule.\"" },
  trixie: { card: "Golden Ankh", fact: "trixie_x_set_hive", steps: [
    SAY("trixie", "\"For Mikoto? Is he doing it? Is he actually?\" A small hop. \"Golden Ankh! It brings your Hero back, just for the turn. Like a bee coming home last thing.\""),
    SAY("trixie", "\"And it has to be an insect name. Hive! Everybody brings one thing back and it all goes in together. That's what a hive IS.\""),
    SAY("trixie", "\"Tell him I said he'll be lovely. No. Tell him I said it ever so seriously.\"") ],
    react: "\"Hive.\" He's giggling, the good kind, the kind he only does with her. \"Bee-chan. Of course it's Bee-chan.\"",
    hint: "\"Bee-chan's in the greenhouse after lunch. She'll say a bug. I want the bug.\"" },
  nathan: { card: "Harpyformer Choir", fact: "nathan_x_set_choir", steps: [
    SAY("nathan", "\"A SET? Mikoto's naming a SET? That's huge. That's like naming a COUNTRY.\""),
    SAY("nathan", "\"Harpyformer Choir. I've got four. They're from the very first set, the one in the BOX. Everybody knows that.\""),
    SAY("nathan", "\"Name: CARDS TWO.\" He counts it on his fingers. \"Short! Everybody'll remember it! Tell him it's from me. Tell him it's FREE.\"") ],
    react: "\"Cards Two.\" He writes it in capitals, because it was given in capitals. \"Nathan's Choir is in the set. He thinks it's from the first box. I'm not telling him yet.\"",
    hint: "\"Nathan will tell you even if you don't ask. You could just stand near him.\"" },
  eberhart: { card: "Shield of Death", fact: "eberhart_x_set_shield", steps: [
    N("Eberhart hears the whole question through without moving, and answers exactly it."),
    SAY("eberhart", "\"Shield of Death; and tell Yamaguchi that the name should be true, and short enough to say before one sits down.\"") ],
    react: "\"Ebi said a whole sentence. With a semicolon.\" He copies the semicolon too. \"Short enough to say before one sits down. He's thought about that. He always has.\"",
    hint: "\"Ebi's in the gym until five. Ask him one question. He'll answer exactly that one.\"" },
  livvie: { card: "Potion of Greed", fact: "livvie_x_set_greed", steps: [
    SAY("livvie", "\"Potion of Greed. Two Potions off the top, and it costs you your Action Phase, which people forget, which is why it's cheap.\""),
    SAY("livvie", "\"About four SC a copy at Dex's. I've seen it go for six.\" A small sideways look. \"Name? Easy to say at a counter. People buy 'all'. Put 'all' in it.\"") ],
    react: "\"People buy 'all'.\" He writes ALL and draws a small box round it. \"Livvie gave me a price. Nobody's ever given me a price before. I think it's good.\"",
    hint: "\"Livvie's at the job board first thing. She'll tell you what it costs. I'd like to know what it costs.\"" },
  wren: { card: "Create Illusion", fact: "wren_x_set_question", steps: [
    N("Wren hums at the card in front of her for a while before she looks up."),
    SAY("wren", "\"Favorite? Create Illusion. You get a Creature for a turn, and then you give it back, and your opponent draws for it. It's honest about being borrowed.\""),
    SAY("wren", "\"The name.\" She pushes her glasses up with an inky knuckle. \"Who opens it? Picture them. Where are they sitting? Name it for where they're sitting.\""),
    SAY("wren", "\"Tell him that's a question, not an answer. He's better at answers than he thinks.\"") ],
    react: "\"Where are they sitting.\" He writes it in the column, and then once more inside the cover, where the important things go. \"That's Wren. One question, and then she goes back to work.\"",
    hint: "\"Wren's always in the lab. Always. Ask her something exact; she likes exact.\"" },
  hedda: { card: "Elven Druid", fact: "hedda_x_set_druid", steps: [
    SAY("hedda", "\"A name for the community set? Good. FINALLY. People made those cards for nothing, and a company's printing them.\""),
    SAY("hedda", "\"Elven Druid. She fetches the other Elves out of the deck, one a turn.\" The volume drops away. \"Nobody gets left in the box. I like that about her.\""),
    SAY("hedda", "\"Name it after the people, Vance. Not the product.\" She writes it on the clipboard, tears the strip off and gives it to you. \"For the record.\"") ],
    react: "\"After the people, not the product.\" He holds Hedda's strip by the very edge. \"She wrote it herself. It's got a reference number. I'm keeping it forever.\"",
    hint: "\"Hedda's wherever it's loudest. She'll have an opinion. She has all of them.\"" },
  junho: { card: "Inconspicuous Lawn Gnome", fact: "junho_x_set_gnome", steps: [
    SAY("junho", "\"Inconspicuous Lawn Gnome.\" No hesitation. \"It changes its level while you hold it, zero to three. A very small card that fits every gap.\""),
    SAY("junho", "\"A set name is a specification. It should say what is in the box and nothing else. If it promises something, the box should deliver it.\""),
    SAY("junho", "\"Tell Mikoto the specification is: everyone's.\" He considers it once more. \"Yes. Everyone's.\"") ],
    react: "\"The specification is: everyone's.\" He writes it as a definition, with a little equals sign. \"Jun-ho talks like a rulebook I'd like to own.\"",
    hint: "\"Jun-ho's at the gate after lunch, most days. He answers the question you asked, so ask a good one.\"" },
  georgie: { card: "Shimmering Dragonegg", fact: "georgie_x_set_egg", steps: [
    N("Georgie looks at her shoes, then at the question, and the question wins."),
    SAY("georgie", "\"Shimmering Dragonegg. With no Creatures in play it comes in free. If it's defeated on your turn, eight Gold. It's what you play when you have nothing.\""),
    SAY("georgie", "\"Then you have something.\" The hesitation comes back. \"I don't know names. Ember would want one with a fire in it. She's a fire type.\"") ],
    react: "\"What you play when you have nothing. Then you have something.\" He's quiet for a moment. \"I'm going to think about that one in bed.\"",
    hint: "\"Georgie's in the library at lunch. She's very quiet until it's about a rule. Then she's the clearest person in the room.\"" },
  baylee: { card: "Gigantisaur Triceras", fact: "baylee_x_set_herd", steps: [
    N("Baylee takes the question and looks at it for a while, the way he looks at weather."),
    SAY("baylee", "\"Triceras.\" A pause. \"Gigantisaur. Three horns. Frill's wrong on the art.\" Another pause. \"Good animal, though.\""),
    SAY("baylee", "\"Name.\" A long pause. \"Herd.\"") ],
    react: "\"Herd.\" He looks at it a long time. \"One word. It took him ages and it's one word and it's right. Everybody together, so nobody gets picked off.\"",
    hint: "\"Baylee's in the greenhouse in the mornings. Ask, and then wait. Wait longer than you think.\"" },
  dex: { card: "Steam Dwarf Miner", fact: "dex_x_set_kitchen", steps: [
    SAY("dex", "\"Depends who's asking.\" He pushes his glasses up and looks at you over them. \"For the Yamaguchi kid? Fine.\""),
    SAY("dex", "\"Steam Dwarf Miner. Throw cards away and it gets bigger, and a big Miner draws you cards. Nothing goes to waste. My kind of card.\""),
    SAY("dex", "\"Half that glass case started on somebody's kitchen table. Tell the kid that. Then he can call it what he likes.\"") ],
    react: "\"Kitchen table.\" He circles one word very lightly, as if it might notice. \"Dex said that? He sold me a sleeve once and said 'there you go'. That was all.\"",
    hint: "\"Dex is at the Sleeve and Binder all day, except Mondays. Say it's you asking. Not me. You.\"" }
};
const ASK_IDS = Object.keys(ASK);
const WHY_ASK = { marit: "Played along with the set name", magnus: "Asked for the sheet", noor: "Asked for the rules", trixie: "Asked about her card for Mikoto",
  nathan: "Asked for his name for the set", eberhart: "Asked one exact question", livvie: "Asked her the price of it", wren: "Brought her a good question",
  hedda: "Asked who the set is for", junho: "Asked for the specification", georgie: "Asked about her card", baylee: "Waited for the answer", dex: "Asked for the kid" };
for (const id of ASK_IDS) scene("q_mikoto_a_" + id, { steps: [
  { show: id },
  N("You explain: Chuck's community set, a name by Mikoto, and two questions. Their favorite card, and what they'd call a set that thanks everybody."),
  ...ASK[id].steps,
  SN.ask(id), LEARN(ASK[id].fact), AFF(id, 1, WHY_ASK[id]),
  { time: 15 }
] });
// Erste Karten in der Spalte, für Mikotos Entdeckung (höchstens drei verschiedene)
const CARDS_OF = (s) => { const out = []; for (const id of SN.col(s)) { const c = ASK[id] && ASK[id].card; if (c && out.indexOf(c) < 0) out.push(c); } return out.slice(0, 3); };
const AND_LIST = (a) => a.length <= 1 ? (a[0] || "") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1];
// Hat Rowan zu wenig gebracht (unter drei Zeilen), fragt Mikoto selbst: die zwei, bei denen er sich traut (Bibel-Bindungen)
const SELF_NICK = { trixie: "Bee-chan", eberhart: "Ebi", nathan: "Nate-kun" };
const SELF_IDS = (s) => Object.keys(SELF_NICK).filter(id => !SN.inCol(s, id) && UP(id)(s)).slice(0, 2);
const SELF_LINE = () => SAY("mikoto", (s) => { const ids = SELF_IDS(s), n = ids.map(id => SELF_NICK[id]);
  return "\"I asked " + n[0] + " myself." + (n[1] ? " And " + n[1] + "." : "") + " I laughed at " + (n.length > 1 ? "both of them" : ids[0] === "trixie" ? "her" : "him")
    + ". " + (n.length > 1 ? "They" : ids[0] === "trixie" ? "She" : "He") + " stayed.\""; },
  { when: (s) => SN.count(s) < 3 && SELF_IDS(s).length > 0 });
const SELF = () => IF((s) => SN.count(s) < 3, { run: (s) => { const ids = SELF_IDS(s); if (ids.length) SN.self(...ids).run(s); }, _h: ["setname_self_pick"] });

// ═══════════════ 1 · Chucks Zettel (Design Lab, Vormittag) ═══════════════
scene("q_mikoto_start", {
  background: "design_lab",
  steps: [
    QUEST.begin(ID), QUEST.stage(ID, 1),
    SET("q_mikoto_d0", (s) => s.day), SET("q_mikoto_pitch", PITCH_DAY),
    { show: ["mikoto", "wren"] },
    N("Late morning in the Design Lab. The light boxes are on under the glass roof, and Mikoto is at the end of a long table with a prototype nobody has named yet."),
    N("Wren comes down the room with a scrap of paper held out by one corner, as if the pencil on it were still wet. She puts it on his table, face up."),
    SAY("wren", "\"From Chuck.\" She looks at the prototype, not at him. \"He said, take it to the boy with the names. That's you. I checked. Half the working titles on the pinboards are in your hand.\""),
    LEARN("mikoto_10"),
    N("You can read it upside down. Chuck's capitals, pressed through the paper: THE BOY WITH THE NAMES. TEN DAYS. DON'T MAKE IT SOUND LIKE A CEREAL."),
    SAY("wren", (s) => "\"The community set. The sheet by the window: 'Community Pack'. He hates it. He wants a real name before it goes to print, and he wants to hear it in here, " + WHEN(s, PITCH(s)) + ".\""),
    SAY("wren", "\"Three sentences and a name. That's what he likes.\" A small hum. \"What do you call a thing that belongs to everybody? No, don't tell me. That's the job.\""),
    N("She goes back up the room to her own table. The note stays where she put it."), { exit: "wren" },
    N("Mikoto reads it. Then he reads it again. Then the laugh comes out of him, high and bright, and he claps both hands over his mouth and it comes out round the sides."),
    SAY("mikoto", "\"Sorry! Sorry. It isn't funny. I'm not laughing at Chuck, I'd never. I'm laughing at… I don't know. Sorry. Sorry.\""),
    N("He apologizes for nearly two minutes: to you, to the note, to Wren's back, to the prototype. You let him."),
    SAY("mikoto", "\"Name a set. A whole one.\" He holds the note in both hands, the way he holds his deck box. \"That's on a list. Not the bad list. The one at the back.\""),
    SAY("mikoto", "\"Rowan. Would you… could you be there? Only for the first bit.\"", { when: NF("mikoto_rowrow") }),
    SAY("mikoto", "\"Row-Row. Would you… could you be there? Only for the first bit.\"", { when: F("mikoto_rowrow") }),
    { think: "The first bit. He means all ten days." },
    { choice: [
      OPT("\"All of it, Mikoto. Not just the first bit.\"", [
        SAY("mikoto", "\"All of it.\" He writes something at the very back of the notebook and doesn't show you. \"That's a big bit. Thank you.\""),
        AFF(ID, 2, "Said all of it, not just the first bit") ]),
      OPT("\"Sure. The first bit.\"", [
        SAY("mikoto", "\"Good. Good. The first bit's probably the longest bit. It might be most of the bits.\"") ]),
      OPT("\"Why me?\"", [
        SAY("mikoto", "\"Because when I laughed just now, you didn't go anywhere.\" Plainly, no giggle at all. \"Most people go somewhere.\""),
        AFF(ID, 1, "Didn't go anywhere when he laughed") ])
    ] },
    N("He turns the notebook round for you. Three columns down every page: people, cards, and a third, NAMES NOBODY HAS USED YET, which runs on for three whole pages."),
    LEARN("mikoto_11"),
    SAY("mikoto", "\"I've got names. Hundreds. I can't pick one. If I pick one it's mine, and then I have to stand up and say it while everybody looks at it being mine.\""),
    SAY("mikoto", "\"And it's everybody's cards. I'd want to ask everybody first. Which card they love. What they'd call it. But I'd laugh at them, and then they'd go.\""),
    { choice: [
      OPT("\"Then I'll ask them for you.\"", [
        SAY("mikoto", "\"You'd… oh.\" He takes his glasses off, cleans them on his sleeve, and puts them back on, which doesn't seem to help. \"Oh. Yes. Please.\""),
        AFF(ID, 1, "Offered to ask for him") ]),
      OPT("\"Ask them yourself. They won't go.\"", [
        SAY("mikoto", "\"They do. It's all right, it's just what happens.\" A pause. \"Would you ask? Only a few? I'll do all the writing.\"") ])
    ] },
    N("He turns to a clean page and rules a fourth column down the right-hand side, very straight, without a ruler. At the top: NAMES OTHER PEOPLE GAVE ME. Ten numbered lines underneath."),
    SAY("mikoto", "\"Ten. That's where the page turns. That's not a rule. It is to me.\""),
    SAY("mikoto", "\"Which card they love that came from the community, and what they'd call a set that says thank you to everybody. Anybody you like. Then bring them to me.\""),
    LEARN("mikoto_x_names_the_set"),
    NOTE(ID, "Chuck asked him, through Wren, to name the community set ('Community Pack' is only the working title) within ten days. He ruled a fourth column for it: NAMES OTHER PEOPLE GAVE ME. Rowan asks people for him."),
    { time: 20 }
  ]
});

// ═══════════════ Bei Mikoto: Antworten bringen / „How's the column?“ ═══════════════
const REACT_SHOWN = (id) => (s) => SN.brought(s).slice(0, 3).indexOf(id) >= 0;
scene("q_mikoto_bring", { steps: [
  { show: "mikoto" },
  SN.bring(),
  N("You give him the answers one at a time. He writes each into the fourth column before he'll hear the next."),
  ...ASK_IDS.map(id => IF(REACT_SHOWN(id), SAY("mikoto", ASK[id].react))),
  ...ASK_IDS.map(id => IF((s) => SN.brought(s).indexOf(id) >= 0, TELL(ID, ASK[id].fact))),
  N("He writes the rest without saying anything, which for Mikoto is a kind of shouting.", { when: (s) => SN.brought(s).length > 3 }),
  SAY("mikoto", (s) => { const n = SN.count(s); return n >= SN.MAX ? "\"Ten. That's the column. That's the whole column.\""
    : "\"" + cap(WORDS(n)) + ". " + cap(WORDS(SN.MAX - n)) + " more before the page turns.\" He looks at the empty lines as if they might fill in by themselves."; }),
  { time: 10 },
  { when: (s) => SN.count(s) >= SN.MAX && AT_STAGE(1)(s), scene: "q_mikoto_column" }
] });
const HINTS = (s) => ASK_IDS.filter(id => !SN.asked(s, id) && MT(id)(s) && UP(id)(s));
scene("q_mikoto_check", { steps: [
  { show: "mikoto" },
  SAY("mikoto", (s) => { const n = SN.count(s); return n === 0 ? "\"Nothing yet! That's all right. The column's very clean. I keep looking at it.\""
    : "\"" + cap(WORDS(n)) + " in the column. I've read them back to myself. Not out loud. I don't like things read out loud.\""; }),
  SAY("mikoto", (s) => { const h = HINTS(s); if (!h.length) return "\"I can't think of anybody else. I thought of everybody. I thought of Mrs. Pemberton. She'd only say 'bread'.\"";
    return ASK[h[(s.day + Math.floor(s.minutes / 30)) % h.length]].hint; }),
  SAY("mikoto", (s) => { const d = PITCH(s); return "\"And the pitch is " + WHEN(s, d) + ". Half past ten. I've drawn a box round it. Two boxes.\""; }),
  { when: (s) => SN.count(s) < 5, end: true },
  { choice: [
    OPT("\"I think that's enough, Mikoto. Look what you've got.\"", [{ scene: "q_mikoto_column" }]),
    OPT("\"A few more first.\"", [SAY("mikoto", "\"A few more. Yes. More is safer. Nearly always.\"")])
  ] },
  { time: 5 }
] });

// ═══════════════ 2 · Die Spalte (Mikotos Entdeckung) ═══════════════
scene("q_mikoto_column", {
  background: "@view",
  steps: [
    { show: "mikoto" },
    { when: (s) => !AT_STAGE(1)(s), end: true },
    SN.bring(),
    N("Mikoto has the notebook open on his knees at the fourth column. He isn't reading it. He's looking from the second column, the cards one, to the fourth and back."),
    SELF_LINE(), SELF(),
    SAY("mikoto", "\"Rowan. Look at the cards they picked.\"", { when: NF("mikoto_rowrow") }),
    SAY("mikoto", "\"Row-Row. Look at the cards they picked.\"", { when: F("mikoto_rowrow") }),
    SAY("mikoto", (s) => { const c = CARDS_OF(s); return c.length ? "\"" + AND_LIST(c) + ". They're in it. All of them. They're in the set.\"" : "\"Golden Ankh. Shield of Death. They're in it. They're in the set.\""; }),
    SAY("mikoto", "\"Nobody knew. They just play them. Chuck isn't printing anything nobody's seen. He's printing what everybody's already holding.\""),
    SAY("mikoto", "\"And mine.\" He opens the deck box. On top is his Skeleton Necromancer, soft at the corners. \"He's in it. I've had him since I was twelve. Somebody made him. On purpose. For people.\""),
    SAY("mikoto", "\"And the Bone Dog I gave you. He's in it too. Has he been good?\"", { when: F("mikoto_gave_dog") }),
    LEARN("mikoto_x_everyone_plays_it"),
    { choice: [
      OPT("\"So you know what it's called.\"", [
        SAY("mikoto", "\"I think so.\" He shuts the notebook on his finger. \"I'm not saying it. If I say it now, then I've said it, and then I have to say it again in front of people. That's twice.\"") ]),
      OPT("\"Which one are you going to pick?\"", [
        SAY("mikoto", "\"None of them.\" He looks at the column, line by line. \"All of them, a bit. I'm not saying it yet. Saying it is the hard part.\"") ])
    ] },
    SAY("mikoto", "\"Three sentences and a name. I've written them. I laugh in them. Not on purpose. It's never in the same place.\""),
    SAY("mikoto", "\"Would you listen? In 2B, when it's empty. If I laugh in the wrong place, you'll know where the wrong place is. Then two of us know.\""),
    { choice: [
      OPT("\"Whenever you want. Just ask.\"", [
        SAY("mikoto", "\"I'll ask. I'll ask every day. Sorry. Not every day. Most days.\""), AFF(ID, 1, "Said he'd listen whenever") ]),
      OPT("\"Second row. I'll be there.\"", [
        SAY("mikoto", "\"Second row.\" He writes it down. \"That's a seat. I like knowing which seat.\""), AFF(ID, 1, "Said which seat") ])
    ] },
    QUEST.stage(ID, 2),
    NOTE(ID, "Worked out from the answers Rowan brought that nearly everyone already plays cards from the community set without knowing it, his own Skeleton Necromancer too. He knows the name and won't say it until the pitch."),
    { time: 15 }
  ]
});

// ═══════════════ Was er wirklich mit den Spitznamen meint (Bibel mikoto_e2, nur hier gebaut; OPEN O-144) ═══════════════
scene("q_mikoto_why", { steps: [
  { show: "mikoto" },
  N("He looks at you for a long moment, the way he looks at a card he hasn't decided about. Then he looks a little to the side of you, which he does a lot."),
  SAY("mikoto", "\"I don't see faces properly. I see them. They don't stay. You could be anybody with your hair, until you talk.\""),
  SAY("mikoto", "\"So I know people by their voices. And how they walk, and their shoes. And a name I made is a peg. I hang all of it on the peg, and then I can find you.\""),
  SAY("mikoto", "\"Please don't tell anyone. They'll test me. People always want to test it.\""),
  { choice: [
    OPT("\"I won't. And I'll say my name when I walk up.\"", [
      SAY("mikoto", "\"You'd do that?\" No laugh at all. \"Nobody's ever… thank you. You don't have to every time. Only when there's a lot of people.\""),
      { flag: "q_mikoto_secret_kept" }, AFF(ID, 3, "Kept the face thing to myself") ]),
    OPT("\"Not even Trixie knows?\"", [
      SAY("mikoto", "\"Bee-chan knows something. She doesn't ask. That's why she's Bee-chan.\" A pause. \"You won't tell? Not even her?\""),
      { choice: [
        OPT("\"Not even her.\"", [{ flag: "q_mikoto_secret_kept" }, AFF(ID, 2, "Promised not to tell, not even Trixie")]),
        OPT("\"She'd be kind about it.\"", [SAY("mikoto", "\"I know. That's why I can't stand it.\" He tries to smile. \"Please.\"")])
      ] } ])
  ] },
  LEARN("mikoto_x_faceblind"),
  NOTE(ID, "Told Rowan why the nicknames: he doesn't see faces properly, and a name he made is the peg he hangs a person's voice, walk and shoes on. Nobody else knows."),
  { time: 10 }
] });

// ═══════════════ Hilfen in Woche 2 (Gesprächsoptionen bei Noor, Ms. Kirishima, Camille) ═══════════════
scene("q_mikoto_h_noor", { steps: [
  { show: "noor" },
  N("Noor marks her place before she looks up."),
  SAY("noor", "\"A pitch has an order. He would like to know it. That is reasonable; most people would, if they thought to ask.\""),
  SAY("noor", "\"I shall write it down. Where everyone sits. Who speaks first, and for how long. What happens when he has finished, which is the part nobody tells you.\""),
  N("She writes it in full sentences, no abbreviations, numbered, and signs the bottom of the page. Then she gives it to you, not to him."),
  SAY("noor", "\"You will hand it to him. If I hand it to him, he will thank me for some minutes.\""),
  { flag: "q_mikoto_rules" }, { flag: "q_mikoto_rules_noor" }, AFF("noor", 1, "Asked her to write down the order of the pitch"),
  LEARN("noor_x_pitch_order"),
  { time: 15 }
] });
scene("q_mikoto_h_hana", { steps: [
  { show: "hana" },
  SAY("hana", "\"Yamaguchi.\" She adjusts the brace on her wrist. \"He is the one who asks what happens if the judge is tired. I have started answering him first.\""),
  SAY("hana", "\"I am sitting in on it. Tell him this. He stands at the near end of the table; Mr. Kaboom sits facing him; he speaks first, uninterrupted; then questions, which I take first.\""),
  SAY("hana", "\"And nobody is tired. Tell him that part exactly.\""),
  { flag: "q_mikoto_rules" }, { flag: "q_mikoto_rules_hana" }, AFF("hana", 1, "Asked how the pitch would run, for Mikoto"),
  LEARN("hana_x_pitch_order"),
  { time: 10 }
] });
scene("q_mikoto_h_camille", { steps: [
  { show: "camille" },
  SAY("camille", "\"A pitch. Poor lamb.\" She's rolling bandages while she talks and doesn't stop. \"Four in, hold for four, four out. He knows it. I taught him in his second week.\""),
  SAY("camille", "\"He forgets it at exactly the moment it would help. That's not him, that's everybody. Count it with him, out loud, the first time. After that he can hear you count without you.\""),
  SAY("camille", "\"And make sure he's had breakfast. He'll say he has. He'll mean a cookie.\""),
  { flag: "q_mikoto_breath" }, AFF("camille", 1, "Asked for Mikoto's breathing"),
  LEARN("camille_x_count_four"),
  { time: 10 }
] });

// ═══════════════ Proben in 2B (Woche 2) ═══════════════
const REH = (s) => V(s, "q_mikoto_reh") || 0;
scene("q_mikoto_rehearse", {
  background: "classroom",
  steps: [
    { show: "mikoto" },
    SET("q_mikoto_reh", (s) => REH(s) + 1), SET("q_mikoto_reh_day", (s) => s.day),
    N("Seminar Room 2B, empty for once: forty chairs, a whiteboard nobody has wiped, and the smell of somebody's orange. He puts you in the second row and goes to stand at the front.", { when: (s) => REH(s) === 1 }),
    N("2B again. He puts you in the second row again, because that's where you sit now.", { when: (s) => REH(s) > 1 }),
    SAY("mikoto", "\"It isn't new. That's the first…\"", { when: (s) => REH(s) === 1 }),
    N("The laugh arrives before the end of the first sentence, high and bright, and takes the rest of it with it.", { when: (s) => REH(s) === 1 }),
    SAY("mikoto", (s) => { const n = SN.count(s); return "\"It isn't new. That's the first thing. Everybody in this building has already played it.\" Clean. \"" + (n >= 2 ? cap(WORDS(n)) + " people told…" : "People told me…") + "\""; }, { when: (s) => REH(s) === 2 }),
    N((s) => { const n = SN.count(s); return "This time it comes in the middle of the second sentence, on '" + (n >= 2 ? WORDS(n) : "people") + "', as if " + (n >= 2 ? "the number" : "the word") + " were funny."; }, { when: (s) => REH(s) === 2 }),
    SAY("mikoto", "\"…so it shouldn't sound like a shop. It should sound like where you play it. And it's called…\"", { when: (s) => REH(s) >= 3 }),
    N("Three sentences, clean, and then there it is, at the door of the last word, the one place where it would cost the most.", { when: (s) => REH(s) >= 3 }),
    SAY("mikoto", "\"Sorry. Sorry. It's never in the same place. If it were in the same place, I could put a chair in front of it.\""),
    { choice: [
      OPT("\"Here's how it'll go. Exactly.\"", [
        N("You give him Noor's page: where everyone sits, who speaks first and for how long, and what happens after. Full sentences, numbered, signed.", { when: F("q_mikoto_rules_noor") }),
        N("You tell him what Ms. Kirishima told you, in her order: where he stands, who sits facing him, that he speaks first, and that she takes the questions.", { when: NF("q_mikoto_rules_noor") }),
        SAY("mikoto", "\"Me, then Chuck, then questions.\" He reads it back to himself three times, lips moving. \"And nobody's tired. It says nobody's tired. Oh, that's nice.\""),
        N("He runs it again. The laugh still comes, but smaller, and he finds his own way back into the sentence."),
        { flag: "q_mikoto_h_rules" }, AFF(ID, 1, "Told him how it would go") ],
        { when: AND(F("q_mikoto_rules"), NF("q_mikoto_h_rules")) }),
      OPT("Count four with him, out loud.", [
        N("\"In, two, three, four.\" You count it the way Camille said, out loud, the first time. He knows it. You can watch him remember that he knows it."),
        SAY("mikoto", "\"Hold, two, three, four.\" Very small. \"Out. She taught me that weeks ago. I forget it exactly when I need it. That's the joke. It isn't a good one.\""),
        N("On the next run the laugh comes, and he lets it go past him, and breathes, and goes on."),
        { flag: "q_mikoto_h_breath" }, AFF(ID, 1, "Counted four with me") ],
        { when: AND(F("q_mikoto_breath"), NF("q_mikoto_h_breath")) }),
      OPT("\"Second row. I'll be the one tapping the pen.\"", [
        N("You tap your pen on the desk. Twice. Then four times."),
        SAY("mikoto", "\"Oh.\" He turns his head toward the sound, not toward your face, and holds it there. \"I don't have to find you. I just have to hear you. That's a rule I can keep.\""),
        N("He runs it once more with his eyes half shut. When the laugh comes you tap, and he follows the tapping out of it, hand over hand."),
        { flag: "q_mikoto_pen" }, LEARN("mikoto_x_pen_signal"), AFF(ID, 2, "Gave me something to listen for") ],
        { when: AND(FACEBLIND, F("q_mikoto_secret_kept"), NF("q_mikoto_pen")) }),
      OPT("\"Mikoto. Calm down.\"", [
        N("Wrong two words. You watch them land. The laugh comes back twice as big and doesn't stop, and somewhere in the middle it turns into something wetter. He takes his glasses off."),
        { flag: "q_mikoto_said_calm" },
        { choice: [
          OPT("Stay in your chair until it's over.", [
            N("You stay. You don't say anything else. It takes a long time, and then it's over, the way weather is."),
            SAY("mikoto", "\"You're still there.\" He puts his glasses back on. \"People go, usually. About now.\""),
            { flag: "q_mikoto_calm_stayed" }, AFF(ID, 1, "Stayed until it was over") ]),
          OPT("\"I'll give you a minute.\"", [
            N("You step out into the corridor. Through the door, after a while, it stops."),
            SAY("mikoto", "\"You went.\" Not cross. He says it the way he'd write it down. \"It's all right. It's what happens.\""),
            { flag: "q_mikoto_calm_left" }, AFF(ID, -2, "Left when I couldn't stop") ])
        ] } ]),
      OPT("\"Again. From the top.\"", [
        N("He runs it again from the top. The laugh moves, the way it always moves, and he chases it, and the sentences get a little smoother anyway.") ])
    ] },
    SAY("mikoto", (s) => { const d = PITCH(s); return d === s.day + 1 ? "\"Tomorrow. Half past ten. Thank you for the second row.\"" : "\"Same time? No. Sorry. You have things. Whenever. I'll be here. Not here here. You know.\""; }),
    { time: 30 }
  ]
});

// ═══════════════ 3 · Der Vortrag (Design Lab, Tag vars.q_mikoto_pitch) ═══════════════
const STAYED = F("q_mikoto_stayed");
scene("q_mikoto_pitch", {
  background: "design_lab",
  steps: [
    { run: (s) => { if (s.minutes < HM(10, 30)) s.minutes = HM(10, 30); } },
    { show: ["wren", "chuck", "mikoto"] },   // höchstens drei auf der Bühne: Ms. Kirishima tritt mit ihrer Zeile dazu, Marrow verdrängt Wren
    SN.bring(),
    SELF(),
    N("Wren has cleared one of the long tables under the glass roof and set chairs along one side of it, and a single chair on the other, by itself."),
    N("Chuck is in a floral shirt, which means it's an occasion, with a mug in his fist. Ms. Kirishima sits at the end with a pen and a blank card, upright as a judge."),
    N("Mikoto stands beside the single chair with his deck box in both hands and doesn't sit in it. You take the second row: the stools behind the table, where Wren put one for you."),
    { show: "marrow", when: MARROW },
    IF(MARROW, N("In the middle chair sits a man in a gray suit, silver-brown hair, one plain ring. When Chuck says his name his voice drops by half: Lucian Marrow, from the board. Sitting in.")),
    IF(AND(MARROW, NOT(MT("marrow"))), MET("marrow", "Lucian Marrow")),
    SAY("marrow", "\"Don't mind me.\" So soft that everybody leans in to hear it. \"Go on, Mikoto. In your own time.\"", { when: MARROW }),
    N("You uncap the pen. He'll hear it.", { when: F("q_mikoto_pen") }),
    SAY("mikoto", "\"It isn't new.\" A breath. \"That's the first thing. Everybody in this building has already played it, they just…\""),
    N("Then the laugh. High and bright and in exactly the wrong place, and it doesn't stop."),
    N("The lab goes very quiet. Wren stops humming. Ms. Kirishima lays her pen down flat on the card."),
    IF(MARROW, N("A chair scrapes. Mr. Marrow is on his feet, buttoning his jacket. \"Forgive me. Another meeting.\" He touches Chuck's shoulder on the way past, and the door closes behind him on its slow arm.")),
    { exit: "marrow", when: MARROW },
    IF(MARROW, N("Mikoto heard it. You can watch him hear it: the scrape, the steps, the door. The thing at the top of every list he has ever made.")),
    { choice: [
      OPT("Stay in your seat.", [
        N("You stay where you are. You don't look at the door.", { when: NF("q_mikoto_pen") }),
        N("You stay where you are and tap the pen on the edge of the stool. Twice. Then four times.", { when: F("q_mikoto_pen") }),
        { flag: "q_mikoto_stayed" }, AFF(ID, 2, "Stayed in my seat") ]),
      OPT("Get up and go after him.", [
        N("You're on your feet and halfway to the door before you know why. Behind you, Mikoto hears a second chair. You stop. You come back and sit down again."),
        { flag: "q_mikoto_rose" }, AFF(ID, -2, "Got up from the second row") ], { when: MARROW }),
      OPT("Get up. Give him some room.", [
        N("You stand, meaning to step back and give him room. The stool scrapes. Mikoto hears it, and his face goes very still. You sit back down."),
        { flag: "q_mikoto_rose" }, AFF(ID, -2, "Got up from the second row") ], { when: NOT(MARROW) })
    ] },
    N("Tap, tap. His head turns toward the sound, not toward you, and stops there.", { when: AND(STAYED, F("q_mikoto_pen")) }),
    N("His lips move. Four. Hold, four. Four.", { when: F("q_mikoto_h_breath") }),
    SAY("mikoto", "\"Sorry. Me, then Chuck, then questions.\" Very fast, to himself. \"It's still me.\"", { when: F("q_mikoto_h_rules") }),
    N("It goes on a long time. Nobody helps, because nobody knows how. Then it stops on its own, the way it does.", { when: AND(NF("q_mikoto_h_breath"), NF("q_mikoto_h_rules"), NOT(AND(STAYED, F("q_mikoto_pen")))) }),
    SAY("mikoto", (s) => { const n = SN.count(s); return "\"" + (n >= 2 ? cap(WORDS(n)) + " people" : "People") + " told me which card they love. Nearly every one of them was already holding it. It's in their decks. It's in mine.\""; }),
    SAY("mikoto", "\"So it shouldn't sound like a shop. It should sound like where you play it.\""),
    SAY("mikoto", "\"All on One Table.\""),
    N("For a second nobody says anything. Then Chuck laughs, the big one that parts his mustache, and it isn't at anybody. It's with."),
    SAY("chuck", "\"Good name.\" He points at Mikoto with the mug. \"I'll tell everyone I thought of it.\""),
    SAY("mikoto", "\"That's allowed.\""),
    SAY("wren", "\"Mm.\" She's already lettering it on the back of a prototype. \"Capitals on all four? 'On' is the one people argue about.\""),
    SAY("hana", "\"Four words. No colon.\" She picks her pen back up. \"It will fit on the spine.\""),
    SN.name(), QUEST.stage(ID, 3),
    LEARN("mikoto_x_set_named", "chuck_x_thought_of_it"), WITNESS(["chuck", "wren", "hana", "mikoto"], "mikoto_x_set_named"),
    IF(MARROW, LEARN("marrow_x_left_pitch")), IF(MARROW, WITNESS(["chuck", "wren", "hana", "mikoto"], "marrow_x_left_pitch")),
    IF(MARROW, FEEL("mikoto", "marrow", -1, "Left after the first sentence of his pitch")),
    { time: 45 },
    { scene: "q_mikoto_list" }
  ]
});
// Andenken: die Seite aus der netten Liste, auf dem Gang danach (QUESTS.md › Form)
scene("q_mikoto_list", {
  background: "@view",
  steps: [
    { exit: ["chuck", "wren", "hana"] },
    { show: "mikoto" },
    N("Afterwards, in the corridor, Mikoto sits down on the floor against the wall, as if his legs have finished before the rest of him. He opens the notebook from the back, the nice end."),
    N("He writes for a long time. Then he tears the page out, which you have never once seen him do, and holds it out to you."),
    N("THINGS THAT WENT RIGHT TODAY. One line underneath: Nobody left.", { when: NOT(MARROW) }),
    N("THINGS THAT WENT RIGHT TODAY. Under it, Nobody left. is crossed out, one neat line. Under that: One person left. Rowan stayed.", { when: AND(MARROW, STAYED) }),
    N("THINGS THAT WENT RIGHT TODAY. Under it, Nobody left. is crossed out, one neat line. Under that: One person left. Rowan came back.", { when: AND(MARROW, NOT(STAYED)) }),
    SAY("mikoto", "\"It's for you. It says Row-Row at the top, look. In ink. That's for keeps.\"", { when: F("mikoto_rowrow") }),
    N("There's a gap at the top of the page, above the first line, where a name would go.", { when: NF("mikoto_rowrow") }),
    SAY("mikoto", "\"I left it. I wanted to ask first.\" He holds the pencil just above the paper. \"Can I put one I made? I've had it ready a long time. Row-Row.\"", { when: NF("mikoto_rowrow") }),
    { when: NF("mikoto_rowrow"), choice: [
      OPT("\"Row-Row. Write it.\"", [
        N("He writes it at the top in ink, and goes over it twice, so it's darker than everything else on the page."),
        SAY("mikoto", "\"For keeps. I'll check it's still there in the mornings.\""),
        { flag: "mikoto_rowrow" }, AFF(ID, 1, "Took the nickname") ]),
      OPT("\"Just Rowan. If that's all right.\"", [
        N("He writes your name at the top, the real one, carefully, the way you write a name you mean to get right."),
        SAY("mikoto", "\"That's all right. That's a good one too. It was yours first.\""),
        { flag: "q_mikoto_just_rowan" } ])
    ] },
    { choice: [
      OPT("\"You said it. The whole thing.\"", [
        SAY("mikoto", "\"I said it.\" He looks at his hands as if they did it. \"Four words. Noor said three. I'm going to have to tell her.\"", { when: (s) => SN.inCol(s, "noor") }),
        SAY("mikoto", "\"I said it.\" He looks at his hands as if they did it. \"Four words. Chuck can count them. He did, I saw his fingers.\"", { when: (s) => !SN.inCol(s, "noor") }) ]),
      OPT("Sit down on the floor next to him.", [
        N("You sit down on the floor next to him. He doesn't say anything. After a while he leans about an inch, which for Mikoto is a great deal."),
        AFF(ID, 1, "Sat on the floor with me") ])
    ] },
    N("Then he digs in his jacket and gives you a cheese roll in a paper bag, slightly squashed.", { when: F("mikoto_sandwich") }),
    SAY("mikoto", "\"From the ferry. You gave me one. I had it on a list. It's paid now.\"", { when: F("mikoto_sandwich") }),
    IF(F("mikoto_sandwich"), { flag: "q_mikoto_roll_paid" }),
    { show: "mikoto" },
    N("He doesn't say what the name means. You can hear it anyway. One table, and people glad he sat down at it."),
    LEARN("mikoto_x_list_for_rowan"),
    NOTE(ID, "Named the community set in the Design Lab: All on One Table. Chuck said yes ('I'll tell everyone I thought of it.' 'That's allowed.'). Afterwards he tore a page from the nice end of his notebook for Rowan: THINGS THAT WENT RIGHT TODAY."),
    IF(MARROW, NOTE("marrow", "Sat in on Mikoto's pitch for the board and left after the first sentence, politely: 'Forgive me. Another meeting.'")),
    QUEST.finish(ID),
    { time: 15 }
  ]
});
// Keine Sackgasse: Rowan war nicht beim Vortrag. Mikoto erzählt; der Name kommt trotzdem (Chuck sagt immer Ja).
scene("q_mikoto_pitch_missed", {
  background: "@view",
  steps: [
    { show: "mikoto" },
    SN.bring(),
    SELF(),
    { flag: "q_mikoto_missed" },
    N("Mikoto finds you. He has the notebook shut, which is how you know before he says a word."),
    SAY("mikoto", "\"I did it. The pitch. I laughed after the first sentence, and then it went quiet, and I said the rest anyway. And then the name.\""),
    SAY("mikoto", "\"The man from the board left. Mr. Marrow. He's got a voice you have to lean in for. He said 'another meeting' and he went. It was exactly the thing. The top of the list.\"", { when: MARROW }),
    SAY("mikoto", "\"I listened for the pen. In the second row. It didn't come.\"", { when: F("q_mikoto_pen") }),
    SAY("mikoto", "\"I kept listening for the door. In case it was you.\"", { when: NF("q_mikoto_pen") }),
    SAY("mikoto", "\"Chuck said yes. 'Good name, I'll tell everyone I thought of it.' And I said that's allowed. All on One Table. That's what it's called now.\""),
    { choice: [
      OPT("\"I'm sorry I wasn't there.\"", [
        SAY("mikoto", "\"You had things.\" He opens the notebook at the front, the bad end, writes something, and crosses it out again. \"It's all right. It's nearly all right.\"") ]),
      OPT("\"That's a good name, Mikoto.\"", [
        SAY("mikoto", "\"It is, isn't it.\" A small, real smile. Then it slips. \"I'd have liked you to hear it the first time. The first time's the one that counts.\"") ])
    ] },
    SN.name(), QUEST.stage(ID, 3),
    LEARN("mikoto_x_set_named"),
    AFF(ID, -2, "Wasn't there for the pitch"),
    NOTE(ID, "Named the community set All on One Table in the Design Lab, without Rowan there. Chuck said yes."),
    QUEST.finish(ID),
    { time: 10 }
  ]
});

// ═══════════════ Tag 85: Release in der Sleeve & Binder ═══════════════
scene("q_mikoto_release", {
  background: "card_shop",
  steps: [
    { show: ["dex", "junho", "mikoto"] },   // höchstens drei auf der Bühne: Livvie und Mikoto treten zu ihren Zeilen (wieder) dazu
    N("The chalkboard behind Dex's counter usually says what's in and what's sold out. Today he has wiped it clean, and he's writing one thing on it, slowly, with the chalk turned to keep the line sharp."),
    N((s) => LABEL(s).toUpperCase() + ". OUT TODAY.", { when: (s) => s.day === SHOP_DAY }),
    N((s) => LABEL(s).toUpperCase() + ". IN STOCK.", { when: (s) => s.day !== SHOP_DAY }),
    SAY("dex", "\"Forty-five a pack. Same as always.\" He doesn't turn round. \"No limit, but I'm watching.\""),
    N("Jun-ho has a pack open on the counter already. He holds one card up, not to anybody in particular."),
    SAY("junho", "\"That's mine. I've played that since September.\" Inconspicuous Lawn Gnome, in a frame you haven't seen before. \"It was mine before it was in a set. It is still mine.\""),
    { show: "livvie", when: UP("livvie") },
    N("Livvie has a tray of singles at the end of the counter, each one in the new border.", { when: UP("livvie") }),
    IF(UP("livvie"), SAY("livvie", "\"Singles, new border. Two each, three for five. Somebody's going to want their own card in the new frame. That's a whole market.\"")),
    N("On the back of every pack, under the bar code, very small: Set name: M. Yamaguchi."),
    { show: "mikoto" },
    N("Mikoto is standing in front of the shelf, holding one pack in both hands, the way he holds his deck."),
    SAY("mikoto", "\"Row-Row. It's on the back.\" Not loud. \"It's very small. That's the right size.\"", { when: F("mikoto_rowrow") }),
    SAY("mikoto", "\"Rowan. It's on the back.\" Not loud. \"It's very small. That's the right size.\"", { when: NF("mikoto_rowrow") }),
    { choice: [
      OPT("\"Are you going to open it?\"", [
        SAY("mikoto", "\"No. Never. This one stays shut. It's going on the windowsill with the skeletons. They'll like it.\"") ]),
      OPT("Stand next to him and say nothing.", [
        N("You stand next to him and look at the shelf. He leans about an inch, which for him is a great deal."), AFF(ID, 1, "Stood with me at the shelf") ])
    ] },
    SAY("mikoto", "\"I bought two. One for the windowsill.\" He holds the other out. \"One for you. You asked everybody. It's partly yours.\""),
    { item: SN.ITEM },
    LEARN("mikoto_x_set_back", "junho_x_since_september"),
    NOTE(ID, "On release day in the Sleeve & Binder he stood at the shelf holding a pack in both hands. On the back, very small: Set name: M. Yamaguchi. He gave Rowan the second one."),
    { time: 20 }
  ]
});

// ═══════════════ Danach: wer ihn darauf anspricht (Gesprächsoptionen) ═══════════════
scene("q_mikoto_e_trixie", { steps: [
  { show: "trixie" },
  SAY("trixie", (s) => "\"I've got three packs of " + LABEL(s) + "! And I've given it a name back. Big Table. Mikoto says that's allowed, because giving a name back is the rule.\""),
  SAY("trixie", "\"Ants do it like that. Everybody brings one thing and it all goes on the same leaf.\" She beams. \"He did it. He actually did it.\""),
  { flag: "q_mikoto_echo_trixie" }, { time: 3 }
] });
scene("q_mikoto_e_nathan", { steps: [
  { show: "nathan" },
  SAY("nathan", "\"MIKOTO NAMED A SET. I told my mama on the phone. She said 'who's Mikoto?' and I said 'THE SKELETON GUY', and she said 'oh, him, good for him'.\""),
  SAY("nathan", "\"And my Choirs are in it.\" Quieter. \"I thought they were from the first box. They're not. Somebody MADE them. For us. That's better, isn't it. That's way better.\""),
  { flag: "q_mikoto_echo_nathan" }, { time: 3 }
] });
scene("q_mikoto_e_magnus", { steps: [
  { show: "magnus" },
  SAY("magnus", (s) => "\"" + LABEL(s) + ".\" To the tablet. \"First-day sales up eleven point six on the last set. Four words, which my sheet says is one too many.\" A swipe. \"The sheet was wrong.\""),
  SAY("magnus", "\"Don't tell Yamaguchi I said that. He'll call me Maggie about it.\""),
  { flag: "q_mikoto_echo_magnus" }, { time: 3 }
] });
scene("q_mikoto_e_eberhart", { steps: [
  { show: "eberhart" },
  SAY("eberhart", "\"Yamaguchi has named a set, and it is the correct name.\""),
  { flag: "q_mikoto_echo_eberhart" }, { time: 2 }
] });
scene("q_mikoto_e_mikoto", { steps: [
  { show: "mikoto" },
  SAY("mikoto", "\"People stop me in corridors. Maggie quoted a number at me. Bee-chan gave it a name back. Ebi said one sentence about it, which for Ebi is a speech.\""),
  N("He takes a postcard out of the notebook. A gray mountain on the front, North Crown Institute in small print. On the back, in a sharp, slanted hand, one word."),
  SAY("mikoto", "\"'Acceptable.' From Isolde. Ebi says it's the best word she has. She must have seen the back of the pack.\" He turns it over twice. \"She knows my name. It's on the back.\""),
  { flag: "q_mikoto_postcard" }, LEARN("isolde_x_postcard_mikoto"),
  { time: 5 }
] });

// ═══════════════ Chucks Aushang im Design Lab (Stelle aus 71-q-mikoto-set.js; immer lesbar, solange er hängt) ═══════════════
scene("q_mikoto_poster", { steps: [
  N("A sheet pinned to the wall between the noticeboards and the window. Chuck's capitals, in pencil pressed hard enough to come through the back."),
  N("COMMUNITY PACK. Then, smaller: (working title. I hate it. C.)", { when: NOT(NAMED) }),
  N((s) => "COMMUNITY PACK has a line through it. Above it, in a different pen and a much neater hand: " + LABEL(s).toUpperCase() + ".", { when: NAMED }),
  N("\"" + SN.BLURB + "\""),
  N("At the bottom: Out the Monday of week thirteen. Name wanted. Not by committee.", { when: (s) => s.day < 85 }),
  N("Across the bottom, in white marker: OUT NOW. SLEEVE & BINDER.", { when: (s) => s.day >= 85 }),
  N("Squeezed in underneath, at an angle: Name by M. Yamaguchi. I'm telling everyone I thought of it. C.", { when: NAMED }),
  LEARN("chuck_x_community_set")
] });

// ═══════════════ Ereignisse ═══════════════
W.events = W.events || [];
const D0 = (s) => V(s, "q_mikoto_d0") || 999;
const MISSED = (s) => RUN(s) && STG(s) <= 2 && (s.day > PITCH(s) || (s.day === PITCH(s) && s.minutes > HM(11, 15)));
W.events.push(
  // Einstieg: werktags im Design Lab, späterer Vormittag (Mikoto ist ab elf dort, Wren immer)
  { id: "ev_q_mikoto_start", scene: "q_mikoto_start", at: "design_lab", from: "11:00", to: "12:15",
    when: (s) => Q.ready(s, ID) && DOW(s) <= 4 && NO_LAB.indexOf(s.day) < 0 && MIKOTO_HERE(s) && HERE("wren")(s) },
  // Spalte: ab dem sechsten Tag nach dem Start kommt Mikoto von selbst darauf, an seinen Orten
  { id: "ev_q_mikoto_column", scene: "q_mikoto_column", once: false, from: "11:00", to: "21:00",
    when: (s) => AT_STAGE(1)(s) && s.day >= D0(s) + 6 && s.day < PITCH(s) && MIKOTO_HERE(s) },
  // Vortrag am gebuchten Tag, halb elf im Design Lab
  { id: "ev_q_mikoto_pitch", scene: "q_mikoto_pitch", once: false, at: "design_lab", from: "09:30", to: "11:15",
    when: (s) => RUN(s) && STG(s) <= 2 && s.day === PITCH(s) },
  // Verpasst: Mikoto erzählt (an öffentlichen Orten auf dem Campus; ab dem zweiten Tag danach überall, damit die Quest nicht hängen bleibt)
  { id: "ev_q_mikoto_missed", scene: "q_mikoto_pitch_missed", once: false, from: "08:00", to: "21:00",
    when: (s) => MISSED(s) && (PUBLIC.indexOf(s.location) >= 0 || s.day >= PITCH(s) + 2) },
  // Release (erster Öffnungstag der Sleeve & Binder ab Tag 85, also Tag 86, oder beim ersten Besuch danach; nie montags): nur mit Namen
  { id: "ev_q_mikoto_release", scene: "q_mikoto_release", at: "card_shop", from: "09:00", to: "19:30",
    when: (s) => s.day >= SHOP_DAY && DOW(s) !== 0 && NAMED(s) && Q.done(s, ID) }
);

// ═══════════════ Gesprächsoptionen (99-talk-route.js, STORY.talkExtra) ═══════════════
STORY.talkExtra = STORY.talkExtra || [];
const ASK_OPT = (id) => ({ text: "\"Two questions, for Mikoto. Have you got a minute?\"", hint: "Ask",
  when: (s) => AT_STAGE(1)(s) && !SN.asked(s, id) && !SN.full(s) && UP(id)(s),
  steps: [ME("\"Two questions, for Mikoto. Have you got a minute?\""), { scene: "q_mikoto_a_" + id }] });
const AFTER = (s) => NAMED(s) && Q.done(s, ID) && s.day >= SN.RELEASE;
const ECHO = (id, text) => ({ text, when: (s) => AFTER(s) && NF("q_mikoto_echo_" + id)(s) && UP(id)(s), steps: [ME(text), { scene: "q_mikoto_e_" + id }] });
const OPTS = {};
for (const id of ASK_IDS) OPTS[id] = [ASK_OPT(id)];
OPTS.mikoto = [
  { text: "\"I've got answers for you.\"", when: (s) => AT_STAGE(1)(s) && SN.pending(s).length > 0, steps: [ME("\"I've got answers for you.\""), { scene: "q_mikoto_bring" }] },
  { text: "\"How's the column?\"", when: (s) => AT_STAGE(1)(s) && SN.pending(s).length === 0, steps: [ME("\"How's the column?\""), { scene: "q_mikoto_check" }] },
  { text: "\"Want to run it? I'll listen.\"", when: (s) => AT_STAGE(2)(s) && V(s, "q_mikoto_reh_day") !== s.day && s.day < PITCH(s),
    steps: [ME("\"Want to run it? I'll listen.\""), { scene: "q_mikoto_rehearse" }] },
  { text: "\"Why the nicknames? Really, I mean.\"", when: (s) => AT_STAGE(1, 2)(s) && FRIEND(s) && !FACEBLIND(s),
    steps: [ME("\"Why the nicknames? Really, I mean.\""), { scene: "q_mikoto_why" }] },
  { text: "\"Anyone said anything about the set?\"", when: (s) => AFTER(s) && s.day >= SN.RELEASE + 2 && MT("isolde")(s) && NF("q_mikoto_postcard")(s),
    steps: [ME("\"Anyone said anything about the set?\""), { scene: "q_mikoto_e_mikoto" }] }
];
OPTS.noor = OPTS.noor.concat([{ text: "\"Noor, could you tell Mikoto exactly how a pitch goes?\"", when: (s) => AT_STAGE(2)(s) && NF("q_mikoto_rules")(s),
  steps: [ME("\"Noor, could you tell Mikoto exactly how a pitch goes?\""), { scene: "q_mikoto_h_noor" }] }]);
OPTS.hana = [{ text: "\"Ms. Kirishima, how will Mikoto's pitch run?\"", when: (s) => AT_STAGE(2)(s) && NF("q_mikoto_rules")(s),
  steps: [ME("\"Ms. Kirishima, how will Mikoto's pitch run?\""), { scene: "q_mikoto_h_hana" }] }];
OPTS.camille = [{ text: "\"Mikoto's got a pitch to give. Any advice?\"", when: (s) => AT_STAGE(2)(s) && NF("q_mikoto_breath")(s),
  steps: [ME("\"Mikoto's got a pitch to give. Any advice?\""), { scene: "q_mikoto_h_camille" }] }];
OPTS.trixie = OPTS.trixie.concat([ECHO("trixie", "\"Seen Mikoto's set?\"")]);
OPTS.nathan = OPTS.nathan.concat([ECHO("nathan", "\"Heard about Mikoto's set?\"")]);
OPTS.magnus = OPTS.magnus.concat([ECHO("magnus", "\"How's Mikoto's set selling?\"")]);
OPTS.eberhart = OPTS.eberhart.concat([ECHO("eberhart", "\"Seen what Mikoto named?\"")]);
STORY.talkExtra.push((id) => OPTS[id] || null);

// ═══════════════ Kalender (nur feste Termine, die Rowan kennt) ═══════════════
const DX = (window.ppDatesExtra = window.ppDatesExtra || []);
DX.push(
  { day: (s) => V(s, "q_mikoto_pitch") || null, at: "10:30", short: "Mikoto's pitch", title: "Design Lab: Mikoto pitches the name of the community set to Chuck", place: "design_lab",
    known: (s) => RUN(s) && STG(s) <= 2 },
  { day: () => SHOP_DAY, at: "09:00", short: "Set release", title: SN.NAME + " goes on sale at the Sleeve & Binder", place: "card_shop",
    known: (s) => NAMED(s) && Q.done(s, ID) && s.day <= SHOP_DAY }
);
})(defineWorld, defineScene);
