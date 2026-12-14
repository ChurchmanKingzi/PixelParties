// Pixel Academy — Kampagne, Tag 1 (Überfahrt und Ankunft auf Caldera Key).
// Stand aus dem Artefakt „Academy Playtest“. Dieser Unterordner wird vom Story-Modus (app-campaign.jsx) NICHT geladen; spielbar ist die Academy als eigener Modus unter public/academy/ (Quelle: academy/, Einstieg app-academy.jsx).
// Beim Übertragen: helpers.story (= { world, scenes }) und helpers.data (Personen, Bezeichnungen; siehe data.json) muss der Lader bereitstellen;
// io.popup({ type: 'aff' | 'met' | 'deck', … }) ist optional (ohne es entfallen nur die Einblendungen).
// Der Runner muss Texte als Funktion erlauben (text: (s) => …, ausgewertet mit dem Spielstand) und beim card-Schritt die Seltenheit (rarity) beachten; s.deck = Rowans aktuelles Deck, s.owned = Sammlung je Seltenheit.
const STORY = helpers.story, DATA = helpers.data;
const { AFF, MET, DECK, NOTE, REL, PHOTO, DECKCOUNT, WORDS, ALPHA, CHAL, CHALLENGE, CHAL_ASK, CHAL_PORCH, CHAL_OPEN, LEARN, TELL, WITNESS, FEEL, KNOWS, HEARD, OPINION, BOND, BONDV, ROWAN_BED, ROWAN_BED_SPOT } = helpers;
// ═══════════════════════════════════════════════════════════════════════════════════════════════════
// FIGUREN-QUEST: INYA — „Under the Bunk“ (QUESTS.md › Inya; Rahmen 70-quests.js; Kiste, Stall, Kräuter, Wildkaninchen und Mamas
// Bettwäsche-Runde: 71-q-inya-hutch.js, STORY.hutch)
// Bauweise wie 71-q-sunny.js: Szenen q_inya_…, Flags/Vars q_inya_…, nur die Schnittstellen STORY.quest / QUEST.* / STORY.hutch /
// STORY.romance / STORY.talkHelp. KEIN Questlog, keine Toasts: Termine nur im Kalender (window.ppDatesExtra), sonst erinnert Inya
// im Gespräch (STORY.talkExtra).
//
// ZEITFENSTER (OPEN O-157; Gegenlesen 11.12.2026): Start an Tag 8–60, nie an Tag 19–24 (Cup und Inyas Woche in der Bucht, 55j:
//   ihre Abende gehören dann der Driftwood Cove) und nie an Tag 27 und 47. Bis Tag 60, weil danach die Abende zu früh dunkel und die
//   Dünen leer sind. Im Inya-Lauf (Inya ist Wirt, auf ihrer Route immer) sperrt der Rahmen den Start ab Tag 26 bis memories_back_inya;
//   ein Start an Tag 25 läuft also in die Visitor-Fassung hinein. (Der Bau hatte Tag 13–24 ganz gesperrt; damit blieb auf Inyas
//   eigener Route außer Tag 8–12 nur Tag 25. Läuft die Quest in die Bucht-Woche hinein, ruht die Fütterung an den Abenden, an denen
//   Inya in der Bucht sitzt: fix() zählt einen Abend nur als verpasst, wenn Inya in der Dämmerung auf der Reihe war.)
// SPERRTAGE: An Tag 19 (Cup), 27 (der Morgen nach der Nacht von Tag 26) und 47 (Zwischenprüfungen) läuft kein Ereignis der Quest, und
//   eine dort ausgefallene Fütterung zählt nicht als verpasst. Frühes Wecken (nur die freiwillige Morgenfütterung) nie an Tag 12
//   (Nathans Morgenansage, 45-days.js DAYNOTE) und nicht an Baylees Weckmorgen (vars.baylee_dawn).
//
// ABLAUF (Stufen über QUEST.stage, intern):
//   1  q_inya_start (abends auf den Stufen von Bungalow 3, wenn Inya laut Tagesplan auf der Reihe ist): Rascheln unter dem Fenster, Inya
//      dreht das Radio lauter; Heu im Haar, drei Kratzer auf dem Handrücken. Spuren als Bits in vars.q_inya_clue (1 Rascheln/Radio,
//      2 Heu, 4 Kratzer, 8 Livvie und Rana: Fenster zu, um fünf auf (q_inya_roomies, abends in Mamas Küche), 16 Grünzeug vom Old
//      Orchard, das sie nicht selbst isst; ihre Karotten bleiben ihre (q_inya_bag, Gesprächsoption bei Inya), 32 die Apfelkiste unter ihrem Bett (Spot in Bungalow 3)).
//      Rowan setzt sie zusammen, angezeigt wird nichts. KNOBELN: Spot „Under bungalow three's window“ (ab vier Spuren oder zwei Tage
//      nach dem Start, nur wenn Inya auf der Reihe ist): Rowan sagt seine Vermutung an; Katze oder Nerven kosten je zehn Minuten, nie
//      die Quest. Richtig („a rabbit“) → Inya ertappt ihn unter dem Fenster. Wer die Kiste selbst findet, wird in der Tür ertappt.
//      Wer nichts tut, den holt Inya am dritten Abend selbst herein (q_inya_caught). Alle drei Wege → q_inya_crate.
//   1→3 q_inya_crate (Kern „kein Tam-Tam“): richtig ist anpacken (die Kiste halten, nach Wasser fragen) → q_inya_rules (sechs Regeln im
//      Steuerrecht-Ton), Stufe 3. Falsch (Belehrung, „cute“, Ehrfurcht, Mama melden) → Stufe 2, ein paar kühle Tage.
//   2  kühl: Wiedergutmachung nur schweigend (q_inya_amends, Spot an ihrer Stufe: Kräuter oder Hattes Heu hinlegen und gehen); am
//      dritten Tag lenkt Inya von selbst ein. q_inya_back → q_inya_rules, Stufe 3.
//   3  Pflege: Rowan hat die Dämmerung (q_inya_dusk, 18:30–20:30 in den Commons), Inya den Morgen (einmal darf Rowan mit: q_inya_dawn).
//      Heu von Hattie (Option bei Hattie in Mulligan Fields, q_inya_hay), Kräuter von der Wiese hinter der Reihe (STORY.hutch,
//      Fundstellen). Ab der zweiten Fütterung zählt nur, was mit Hatties Heu gefüttert wird. Verheilt nach vier guten Fütterungen; jede
//      verpasste (fix(), beim Aufwachen) kostet einen Tag. Gegen das Hängenbleiben: spätestens nach sechs Besuchen oder neun Tagen ist
//      das Bein, was es ist. Jede Fütterung hat ihren eigenen Text (q_inya_dusk1–6). Am Vorabend des ersten Bettwäsche-Tags die
//      Knobelei gegen Mamas Runde (q_inya_rounds; falsche Pläne kosten fünf Minuten), am Morgen danach q_inya_sheets (Kiste in
//      Bungalow 7, Baylee hält dicht). Ist Rowan dann nicht da, tragen Inya und Livvie.
//   3→4 q_inya_leg: das Bein heilt nicht ganz (Bussard), zurück kann er nicht, auf die Fähre will Inya ihn nicht. Gemeinsam zu Mama
//      Odalys (in ihrer Küche laut Tagesplan); Inya fragt, Rowan steht daneben. „I cook for thirty. I count the greens.“ (OPEN O-158)
//      Der alte Kaninchenauslauf hinter der Küche (von vor dem Fuchs), Baylee deckt das Dach.
//      Bein und Stall kommen am Abend, an dem Inya laut Tagesplan Zeit hat (Kalender und Ansage nennen diesen Tag); spätestens zwei
//      (Bein) bzw. drei Tage (Stall) danach abends ohne Rücksicht auf ihren Plan, ab fünf Tagen auch tagsüber (ev_q_inya_leg2/hutch2).
//   4  q_inya_hutch (am Abend danach): Stall fertig, Nathan schlägt Namen vor, Livvie hängt die Rota auf, Rana hat dienstags; Inya nennt
//      ihn zuletzt „Commodore. He hasn't earned Admiral yet.“ Auf den Stufen: „I don't do thank-you notes. I do best of three.“ Ein echtes
//      Duell ohne Einsatz (die ersten beiden Spiele erzählt, eins zu eins), danach auf der Route ein abrupter Kuss und „Rematch
//      tomorrow.“; immer der genähte Hasenanhänger. QUEST.finish (Skill „Hop Wide“ über den Rahmen).
//   danach: Stall auf der Karte (Spot „Commodore's run“, q_inya_stall: wer heute füttert, reihum nach Livvies Rota).
// VISITOR-FASSUNG (Inya ist Wirt, ab Tag 27 bis memories_back_inya; HOSTED unten): Pflege sorgfältig, ohne Kanten (kein „Rude.“, kein
//   Schmollen, keine kühlen Tage), „Rowan“ statt „Vance“; je Szene höchstens EINE Kleinigkeit (tief über der Kiste, Handfläche nach oben /
//   Radio auf Rauschen / wartet, bis Rowan spricht …), niemand kommentiert. Kein Best-of-Three („Not till I'm top fifty. Then it counts.“),
//   sie setzt sich im Schneidersitz an seinen Arm; auf der Route ein Kuss ohne Spiel davor (nie mehr). Stall und Commodore bleiben.
//   Danach (memories_back_inya) erinnert sie sich wie an einen Traum: Option „Do you remember naming Commodore?“.
//
// GELESEN: met_*, <id>_hollowed, memories_back_inya, vars.baylee_dawn, Wissen inya_4, inya_6, inya_x_colonel; STORY.romance.route.
// NEUE FLAGS: q_inya_g_cat, q_inya_g_nerves, q_inya_bag_asked, q_inya_roomies_seen, q_inya_hay, q_inya_rounds_done, q_inya_sheets_alone,
//   q_inya_sheets_told, q_inya_dawn_asked, q_inya_dawn_done, q_inya_v_done, q_inya_dream, q_inya_knocked; Vars q_inya_d0, q_inya_wg, q_inya_clue, q_inya_how,
//   q_inya_cool, q_inya_amend, q_inya_amend_by, q_inya_c0, q_inya_good, q_inya_vis, q_inya_miss, q_inya_newmiss, q_inya_chk,
//   q_inya_dusk_last, q_inya_due, q_inya_sheets_day, q_inya_dawn_day, q_inya_leg_day, q_inya_odd, q_inya_stall_fed; (Modul) hutch.
// NEUE FAKTEN: data/knowledge/k75-q-inya.json.
// ═══════════════════════════════════════════════════════════════════════════════════════════════════
(function(world, scene){
const W = STORY.world, Q = STORY.quest, HU = STORY.hutch;
const ID = "inya";
const F = (k) => (s) => !!(s.flags || {})[k], NF = (k) => (s) => !(s.flags || {})[k];
const AND = (...f) => (s) => f.every(g => g(s)), OR = (...f) => (s) => f.some(g => g(s)), NOT = (f) => (s) => !f(s);
const V = (s, k) => (s.vars || {})[k];
const DOW = (s) => ((s.day - 1) % 7 + 7) % 7;                       // 0 = Montag (Tag 1 ist ein Montag)
const DOWOF = (d) => ((d - 1) % 7 + 7) % 7;
const WDAY = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const AL = (id) => (typeof DATA !== "undefined" && DATA.alias && DATA.alias[id]) || undefined;
const SAY = (id, text, o) => Object.assign({ say: id, alias: AL(id), text }, o || {});
const ME = (t) => ({ say: "rowan", text: t });
const N = (t, o) => Object.assign({ text: t }, o || {});
const OPT = (t, steps, o) => Object.assign({ text: t, steps: (t.charAt(0) === "\"" ? [ME(t)] : []).concat(steps || []) }, o || {});
const IF = (c, st) => Object.assign({}, st, { when: c });
const SET = (k, v) => ({ run: (s) => { s.vars = s.vars || {}; s.vars[k] = typeof v === "function" ? v(s) : v; }, _h: ["set", k] });
const cap = (t) => t ? t.charAt(0).toUpperCase() + t.slice(1) : t;
const IN = (t, o) => SAY("inya", t, o), LV = (t, o) => SAY("livvie", t, o), RA = (t, o) => SAY("rana", t, o), OD = (t, o) => SAY("odalys", t, o),
  BA = (t, o) => SAY("baylee", t, o), NA = (t, o) => SAY("nathan", t, o), HA = (t, o) => SAY("hattie", t, o);
const PLACE = (id, s) => { try { const P = STORY.talkHelp && STORY.talkHelp.place; return P ? P(id, s) : null; } catch (e) { return null; } };
const HERE = (id) => (s) => !!PLACE(id, s) && PLACE(id, s) === s.location;
// Inya „auf der Reihe“: laut Tagesplan auf ihrer Veranda oder im Bungalow (nicht von Hand eingetragen)
const ON_ROW = (id) => (s) => ["commons_beach", "commons_room"].indexOf(PLACE(id, s)) >= 0;
const ODALYS_IN = (s) => PLACE("odalys", s) === "commons_kitchen";
const AT_COMMONS = (s) => ["commons_beach", "commons_room", "commons_kitchen"].indexOf(s.location) >= 0;
// Inya hat Zeit (laut Tagesplan nicht anderswo, z. B. donnerstags ab halb acht beim Ranked in der Lounge)
const INYA_FREE = (s) => { const p = PLACE("inya", s); return !p || ["commons_beach", "commons_room", "commons_kitchen"].indexOf(p) >= 0; };
// Wirt nur bis zur Rückkehr (Rahmen: memories_back_<id>); danach ist die Figur wieder sie selbst
const NOT_HOST = (id) => (s) => { try { return !!(s.flags || {})["memories_back_" + id]
  || !(s.day >= 27 && typeof STORY.visitorHost === "function" && STORY.visitorHost(s) === id); } catch (e) { return true; } };
const UP = (id) => (s) => !(s.flags || {})[id + "_hollowed"] && NOT_HOST(id)(s);
const RUN = (s) => Q.running(s, ID);
const STG = (s) => Q.stage(s, ID);
const AT_STAGE = (...n) => (s) => RUN(s) && n.indexOf(STG(s)) >= 0;
const HOSTED = (s) => Q.hosted(s, ID) && !(s.flags || {}).memories_back_inya;   // Q.hosted kennt die Rückkehr nicht
const ROUTE = (s) => { try { return !!(STORY.romance && STORY.romance.route && STORY.romance.route(s) === "inya"); } catch (e) { return false; } };
const BLOCKED = (d) => d === 19 || d === 27 || d === 47;
// Hat Inya an Tag d um m Uhr laut Tagesplan Zeit (Kalender und Ansagen: z. B. Bucht-Woche nach der Cup-Liste)?
const FREE_ON = (s, d, m) => INYA_FREE(Object.assign({}, s, { day: d, minutes: m }));
// Abend, an dem die Schiene abkommt (ev_q_inya_leg, sonst ev_q_inya_leg2 ab zwei Tagen nach der Ansage, auch wenn Inya anderswo wäre)
const LEG_FROM = (s, d) => { const lim = DUE_DAY(s) + 2; while (d < 400 && (BLOCKED(d) || (d < lim && !FREE_ON(s, d, 18 * 60 + 30)))) d++; return d; };
const START_OK = (s) => s.day >= 8 && s.day <= 60 && !(s.day >= 19 && s.day <= 24) && !BLOCKED(s.day);
const FREE_MORN = (s) => s.day !== 12 && !BLOCKED(s.day) && V(s, "baylee_dawn") !== s.day;
// Spuren (Bits) und Zähler
const CLUES = (s) => { let b = V(s, "q_inya_clue") || 0, n = 0; while (b) { n += b & 1; b >>= 1; } return n; };
const CLUE = (bit) => ({ run: (s) => { s.vars.q_inya_clue = (s.vars.q_inya_clue || 0) | bit; }, _h: ["set", "q_inya_clue"] });
const D0 = (s) => V(s, "q_inya_d0") || 0, C0 = (s) => V(s, "q_inya_c0") || 0;
const GOOD = (s) => V(s, "q_inya_good") || 0, VIS = (s) => V(s, "q_inya_vis") || 0, MISS = (s) => V(s, "q_inya_miss") || 0;
const NEWMISS = (s) => V(s, "q_inya_newmiss") || 0;
const HAY = F("q_inya_hay");
const HERBS = (s) => HU.herbs(s) > 0;
const DUE = (s) => AT_STAGE(3)(s) && (GOOD(s) >= 4 || VIS(s) >= 6 || s.day >= C0(s) + 9);
const DUE_DAY = (s) => V(s, "q_inya_due") || s.day;
// Ansage am Abend, an dem das Bein fällig wird: „Tomorrow …“ oder der Wochentag (Bucht-Woche, Sperrtage)
// „Dusk.“ (heute), „Tomorrow, dusk.“ oder „Saturday, dusk.“ (Gesprächsoption „How's he doing?“ bei fälligem Bein)
const LEG_AT = (s) => { const d = LEG_FROM(s, s.day + (V(s, "q_inya_dusk_last") === s.day || s.minutes >= 21 * 60 + 30 ? 1 : 0)); return d === s.day ? "Dusk." : (d === s.day + 1 ? "Tomorrow, dusk." : WDAY[DOWOF(d)] + ", dusk."); };
const LEG_AT_V = (s) => { const t = LEG_AT(s); return t === "Dusk." ? "At dusk" : (t === "Tomorrow, dusk." ? "Tomorrow at dusk" : "On " + t.replace(", dusk.", "") + " at dusk"); };
const LEG_WHEN = (s) => { const d = LEG_FROM(s, s.day + 1); return d === s.day + 1 ? "Tomorrow" : WDAY[DOWOF(d)]; };
const GUESS_OPEN = (s) => AT_STAGE(1)(s) && s.day > D0(s) && (CLUES(s) >= 4 || s.day >= D0(s) + 2);
// Mamas Runde: Vorabend eines Bettwäsche-Tags, solange die Knobelei noch aussteht
const ROUNDS_EVE = (s) => NF("q_inya_rounds_done")(s) && !!HU.round(s.day + 1) && !BLOCKED(s.day + 1) && !DUE(s);
const SHEETS = (s) => V(s, "q_inya_sheets_day") === s.day;
const SH_MON = (s) => { const r = HU.round(V(s, "q_inya_sheets_day") || s.day + 1); return !!r && r.dir > 0; };

// Normalisieren beim Aufwachen (STORY.earlyWake, vorn eingehängt, damit es jeden Morgen läuft): eine verpasste Dämmerung (gestern,
// kein Sperrtag) kostet einen Tag Heilung; ist das Bein fällig, merkt sich die Quest den Tag (für den späteren, breiteren Termin).
// War Inya an Tag d in der Dämmerung (18:30–20:30) irgendwann frei? Sonst (Bucht-Woche, 55j) zählt der Abend nicht als verpasst.
// Ebenso Tag 23: ab 18:45 tobt der Sturm über der Reihe (umb_storm, 58-arc1-inside.js), alle bailen in Mamas Küche.
const FREE_AT_DUSK = (s, d) => { for (let m = 18 * 60 + 30; m <= 20 * 60 + 30; m += 30) {
  try { if (INYA_FREE(Object.assign({}, s, { day: d, minutes: m }))) return true; } catch (e) { return true; } } return false; };
function fix(s) {
  if (!RUN(s)) return;
  const v = s.vars, y = s.day - 1;
  if (STG(s) === 3 && y > C0(s) && (v.q_inya_chk || 0) < y && v.q_inya_dusk_last !== y && !BLOCKED(y) && y !== 23 && !DUE(s) && FREE_AT_DUSK(s, y)) {
    v.q_inya_miss = (v.q_inya_miss || 0) + 1; v.q_inya_newmiss = (v.q_inya_newmiss || 0) + 1;
  }
  if (STG(s) === 3) v.q_inya_chk = Math.max(v.q_inya_chk || 0, y);
  if (DUE(s) && !v.q_inya_due) v.q_inya_due = s.day;
}

// ═══════════════ Anmelden ═══════════════
Q.def(ID, {
  title: "Under the Bunk",
  start: "q_inya_start",
  window: START_OK,
  cheat: (s) => {
    if (s.day < 8) s.day = 9;
    if (s.day >= 19 && s.day <= 24) s.day = 25;
    if (BLOCKED(s.day)) s.day++;
    s.minutes = 19 * 60 + 10;
    s.flags = s.flags || {}; s.vars = s.vars || {};
    for (const id of ["inya", "livvie", "rana", "odalys", "baylee", "nathan"]) s.flags["met_" + id] = true;
  }
});

// ═══════════════ 1 · Die Stufen von Bungalow 3 (abends) ═══════════════
scene("q_inya_start", {
  background: "commons_beach",
  steps: [
    QUEST.begin(ID), QUEST.stage(ID, 1),
    SET("q_inya_d0", (s) => s.day), SET("q_inya_clue", 1 | 2 | 4), HU.put("bunk"),
    { show: "inya" },
    N("Evening on the row. Inya sits on the top step of bungalow three with her notebook on her knees and the little radio beside her, turned down to a mutter."),
    N("Under the window behind her, something rustles. Straw on wood, a scuffle, then nothing."),
    N("Inya reaches over without looking and turns the radio up. A man with a warm voice reads out the wind in places nobody lives."),
    IN("\"Mainland weather. Sit if you're sitting.\""),
    N("When she bends over the notebook you see the hay. A whole stalk of it, tucked behind one ear like a pencil. There are three thin red scratches across the back of her hand, too, new ones."),
    { choice: [
      OPT("\"You've got hay in your hair.\"", [
        IN("\"Rude.\" She pulls it out and looks at it as if it belongs to somebody else, then drops it through the gap in the step."),
        IN("\"I've never been near a farm in my life. Farms have geese.\"")], { hint: "Point" }),
      OPT("\"What happened to your hand?\"", [
        IN("\"Bramble.\" She turns the hand over so the scratches face her knee. \"Brambles fight dirty.\"")]),
      OPT("Sit on the step below and listen to the forecast.", [
        { show: "inya", for: 3 },
        N("You sit on the step below. Wind southwest, four or five. Sea state moderate. Visibility good. Inya writes something down, crosses it out and writes it again."),
        N("The rustle comes again under the window. The radio goes up another notch."),
        AFF("inya", 1, "Sat through the forecast")])
    ] },
    { think: "That's twice she's turned the radio up. Both times right after the noise." },
    { time: 15 }
  ]
});

// ═══════════════ Spur: Livvie und Rana in Mamas Küche (abends) ═══════════════
scene("q_inya_roomies", {
  background: "commons_kitchen",
  steps: [
    { show: "livvie" }, { show: "rana", when: AND(HERE("rana"), UP("rana")) },
    N("Supper's long over. Mama Odalys is at the sink with the radio on boleros, and at the end of the long table Livvie is cutting the last bread roll into exact halves with a ruler.", { when: AND(HERE("rana"), UP("rana")) }),
    N("Supper's long over. Mama Odalys is at the sink with the radio on boleros, and at the end of the long table Livvie is cutting the last bread roll into exact quarters with a ruler.", { when: NOT(AND(HERE("rana"), UP("rana"))) }),
    LV("\"Quick thing. Has Inya said anything to you? About anything?\""),
    LV("\"She's started keeping the window shut. In this heat. Inya, who sleeps with it wide open so she can hear the row.\""),
    RA("\"And she's up at five.\" Rana doesn't look up from her half of the roll. \"Inya. At five.\"", { when: AND(HERE("rana"), UP("rana")) }),
    LV("\"And she's up at five. Inya. At five. I've got it written down.\"", { when: NOT(AND(HERE("rana"), UP("rana"))) }),
    { choice: [
      OPT("\"Maybe she's training.\"", [
        RA("\"In the dark? With the window shut? Whatever.\"", { when: AND(HERE("rana"), UP("rana")) }),
        LV("\"In the dark? With the window shut?\" She writes something in the margin of her sheet anyway.", { when: NOT(AND(HERE("rana"), UP("rana"))) })]),
      OPT("\"Have you asked her?\"", [
        LV("\"I asked. She said 'no' before I'd finished the question. I've put it down as a no.\"")]),
      OPT("\"I'll find out.\"", [
        LV("\"Don't. She'll know who sent you. Then I'm the one with the window shut.\"")])
    ] },
    N("At the sink, Mama Odalys hums along to the radio and says nothing at all, which isn't like her."),
    CLUE(8), { flag: "q_inya_roomies_seen" },
    { think: "Window shut. Up at five. Hay behind her ear, and a hand full of scratches." },
    { talk: true, time: 3 }
  ]
});

// ═══════════════ Spur: die Papiertüte vom Old Orchard (Gesprächsoption bei Inya) ═══════════════
scene("q_inya_bag", { steps: [
  N("A brown paper bag, folded over twice at the top, the kind the Old Orchard stall puts things in. Not her carrots: green leaves are trying to get out of it."),
  IN("\"Greens. Old Orchard. I go every day after class.\""),
  { choice: [
    OPT("\"Swapped the carrots for salad?\"", [
      IN("\"The carrots are mine.\" She pats the other hoodie pocket, which crunches. \"These aren't.\""),
      IN("\"And nobody should live on carrots. Carrots are sugar. Everybody thinks rabbits live on carrots. Everybody's wrong.\" Flat and final, the voice other people keep for tax law.")]),
    OPT("\"Since when do you eat salad?\"", [
      IN("\"I don't.\" A pause. \"The carrots are still mine, before you ask. These are for later.\"")])
  ] },
  CLUE(16), { flag: "q_inya_bag_asked" },
  { talk: true, time: 2 }
] });

// ═══════════════ Knobeln: unter dem Fenster (Spot, ab vier Spuren) ═══════════════
scene("q_inya_window", {
  background: "commons_beach",
  steps: [
    N("Under the side window of bungalow three the grass is pressed flat, and the window is shut, in this heat. Behind the glass something shifts on wood, and stops."),
    { think: "Hay. A bag of greens every day that she doesn't eat. Up at five. Scratches on her hand. So what is she keeping in there?" },
    SET("q_inya_wg", 0),
    { label: "guess" },
    { choice: [
      OPT("A cat. Half the row feeds the Commons cat.", [
        N("You wait by the window. The Commons cat comes round the stilts, looks at the window, looks at you, and lies down in the shade, bored."),
        { think: "Whatever's in there, the cat isn't interested. And no cat ever ate hay." },
        { flag: "q_inya_g_cat" }, SET("q_inya_wg", (s) => (V(s, "q_inya_wg") || 0) + 1), { time: 10 }], { when: NF("q_inya_g_cat"), hint: "Guess", goto: "guess" }),
      OPT("Nothing. She's just nervous about the Ladder.", [
        N("You sit on the boardwalk and turn it over for a while. It doesn't hold. Nerves don't eat greens, and nerves don't scratch."),
        { flag: "q_inya_g_nerves" }, SET("q_inya_wg", (s) => (V(s, "q_inya_wg") || 0) + 1), { time: 10 }], { when: NF("q_inya_g_nerves"), hint: "Guess", goto: "guess" }),
      OPT("Something small, and hurt. She's nursing it. A rabbit.", [], { hint: "Guess", goto: "caught" }),
      OPT("Leave it. It's her window.", [{ end: true }])
    ] },
    { label: "caught" },
    SET("q_inya_how", "guess"),
    { scene: "q_inya_crate" }
  ]
});

// ═══════════════ Die Kiste selbst finden (Spot in Bungalow 3) ═══════════════
scene("q_inya_crate_look", {
  background: "commons_room",
  steps: [
    N("Half under Inya's bunk, behind the trailing end of the red blanket, sits an apple crate with a towel over it. OLD ORCHARD is stenciled on the side in red."),
    N("Something inside it shifts. Hay rustles. Then it goes very still, the way a thing goes still when it has heard you."),
    CLUE(32),
    { when: ON_ROW("inya"), jump: "caught" },
    { think: "Not my room. Not my crate. I should go before somebody finds me here." },
    { end: true },
    { label: "caught" },
    SET("q_inya_how", "crate"),
    { scene: "q_inya_crate" }
  ]
});

// ═══════════════ Am dritten Abend holt sie ihn herein ═══════════════
scene("q_inya_caught", {
  background: "commons_beach",
  steps: [
    { show: "inya" },
    N("You're halfway along the row when a window in bungalow three bangs open."),
    IN((s) => "\"You've walked past this window nine times since " + WDAY[DOWOF(D0(s))] + ". I counted.\"", { when: NOT(HOSTED) }),
    IN("\"Get in, before Livvie sees.\"", { when: NOT(HOSTED) }),
    IN("\"Rowan. You've been looking at this window for days. Come in. Quietly, please.\"", { when: HOSTED }),
    SET("q_inya_how", "late"),
    { scene: "q_inya_crate" }
  ]
});

// ═══════════════ 1→3 · Die Kiste (Kern: kein Tam-Tam) ═══════════════
// Ein Fehlgriff merkt sich die Szene (Sprünge aus einer Wahl heraus gibt es nicht); nach der Wahl geht es nach „cold“
// Wie lange Rowan unter dem Fenster stand: vier Minuten für die richtige Vermutung, zehn je falscher bei diesem Besuch
const WMIN = (s) => WORDS(4 + 10 * (V(s, "q_inya_wg") || 0));
const COLD = (why, n) => [IF(NOT(HOSTED), AFF("inya", n, why)), IF(NOT(HOSTED), SET("q_inya_bad", 1))];
const TO_COLD = { when: (s) => V(s, "q_inya_bad") === 1, jump: "cold" };
scene("q_inya_crate", {
  background: "commons_beach",
  steps: [
    SET("q_inya_bad", 0),
    { bg: "commons_room", when: (s) => V(s, "q_inya_how") !== "guess" },
    { show: "inya" },
    // wie er ertappt wird
    N("The window opens above your head. Inya leans out on her elbows and looks down at you for a long moment.", { when: (s) => V(s, "q_inya_how") === "guess" }),
    IN((s) => "\"" + cap(WMIN(s)) + " minutes under my window. I timed it. Rude. The door's round the front.\"", { when: (s) => V(s, "q_inya_how") === "guess" && !HOSTED(s) }),
    IN((s) => "\"You've been under my window for " + WMIN(s) + " minutes, Rowan. The door's round the front.\"", { when: (s) => V(s, "q_inya_how") === "guess" && HOSTED(s) }),
    N("Behind you, the door. Inya stands in it with a paper bag of greens in one hand.", { when: (s) => V(s, "q_inya_how") === "crate" }),
    IN("\"That's my room you're in, Vance.\" A pause you could stand a spoon in. \"Don't lift the towel. Kneel down. Slowly.\"", { when: (s) => V(s, "q_inya_how") === "crate" && !HOSTED(s) }),
    IN("\"Rowan. Don't lift the towel. Kneel down with me. Slowly.\"", { when: (s) => V(s, "q_inya_how") === "crate" && HOSTED(s) }),
    N("Inside, she shuts the door behind you and kneels by her bunk without a word.", { when: (s) => V(s, "q_inya_how") === "late" }),
    // die Kiste
    { bg: "commons_room" }, { show: "inya", for: 40 },
    N("She draws the crate out from under the bunk an inch at a time and folds the towel back. Hay, a saucer of water, and in the far corner a rabbit, pressed flat to the boards."),
    N("A wild one. Brown going gray at the tips, a white scut, ears laid back. One hind leg sticks out sideways, splinted between two popsicle sticks and a great deal of tape."),
    IN((s) => "\"Dunes behind the row. " + cap(WORDS(Math.min(12, s.day - D0(s) + 2))) + " evenings ago. A buzzard had him and dropped him. I heard the buzzard. Then I heard him.\""),
    { choice: [
      OPT("Kneel down and hold the crate steady for her.", [
        N("You kneel and take the two ends of the crate. Inya checks the tape round the splint with two fingers, quick and sure, and doesn't say anything for a while."),
        N("When she's finished she breathes out, slowly, the way you breathe out after a long game."),
        AFF("inya", 2, "Held the crate and kept quiet")], { hint: "Help" }),
      OPT("\"That's so cute.\"", [
        IN("\"He's not cute. He's hurt.\""),
        N("She lays the towel back over the crate with great care, and then looks at you with no care at all.", { when: NOT(HOSTED) }),
        IN("\"Out, Vance.\"", { when: NOT(HOSTED) }),
        ...COLD("Called him cute", -1),
        N("She says it quietly, and then moves over so that you can kneel beside her.", { when: HOSTED })]),
      OPT("\"You can't keep a wild animal in a bungalow!\"", [
        IN("\"I can. I am.\""),
        IN("\"Do you know what happens to a rabbit with one leg in the dunes? I do. Out.\"", { when: NOT(HOSTED) }),
        ...COLD("Lectured me about my own rabbit", -2),
        IN("\"Out there he wouldn't last a night. In here he's got a chance. Kneel down, please.\"", { when: HOSTED })])
    ] },
    TO_COLD,
    N("The rabbit's nose goes, very fast. The rest of him doesn't move."),
    { choice: [
      OPT("\"Has he had water?\"", [
        IN("\"Morning and night. In a saucer. Bottles are for hutches, and he's never seen a hutch.\""),
        AFF("inya", 1, "Asked about water first")], { hint: "Practical" }),
      OPT("\"That's a really good thing you're doing, Inya.\"", [
        N("It comes out low and soft, the way people talk in churches."),
        IN("\"Don't do the voice.\"", { when: NOT(HOSTED) }),
        IN("\"Nobody's doing a good thing. There's a rabbit, and there's a crate. Out, Vance. I mean it.\"", { when: NOT(HOSTED) }),
        ...COLD("Did the church voice", -2),
        IN("\"There's a rabbit, and there's a crate. That's all it is.\"", { when: HOSTED })]),
      OPT("\"We should tell Mama Odalys.\"", [
        IN("\"We.\""),
        N("She lets the word sit there between you and the crate.", { when: NOT(HOSTED) }),
        IN("\"There's no 'we' that tells Mama. Out.\"", { when: NOT(HOSTED) }),
        ...COLD("Wanted to tell Mama behind my back", -2),
        IN("\"Not yet. Not until I know what his leg will do.\"", { when: HOSTED })])
    ] },
    TO_COLD,
    IN("\"Nobody knows. Not Livvie, not Rana, not Mama. Now you. That's the list.\"", { when: NOT(HOSTED) }),
    IN("\"Nobody knows but me. And now you, Rowan.\"", { when: HOSTED }),
    LEARN("inya_x_rabbit_crate"),
    { scene: "q_inya_rules" },
    { end: true },
    // falsch: ein paar kühle Tage
    { label: "cold" },
    { bg: "commons_beach" }, { run: (s) => { s.location = "commons_beach"; }, mapTo: ["commons", 22, 22] },
    N("You're back out on the row before you've quite decided to go. Behind you the radio goes up two notches."),
    LEARN("inya_x_rabbit_crate"),
    QUEST.stage(ID, 2), SET("q_inya_cool", (s) => s.day), HU.forage(true),
    NOTE("inya", "Is keeping a hurt wild rabbit in an apple crate under her bunk. You said the wrong thing when she showed you, and she sent you out."),
    { time: 15 }
  ]
});

// ═══════════════ Die sechs Regeln (einmal; aus der Kiste oder nach der Wiedergutmachung) ═══════════════
scene("q_inya_rules", { steps: [
  IN("\"Rules. There are six.\""),
  IN("\"One. Dawn and dusk. They eat at the edges of the day. I do dawn. Dusk is when you're here.\""),
  IN("\"Two. Eighty percent hay. Not straw. Hay. Three. Greens on top, a handful. Dandelion. Plantain, the ribbed one. Not lettuce. Lettuce is water with ambitions.\""),
  IN("\"Four. Water in a saucer, changed twice. Five. Quiet. No lifting. Lift a wild rabbit and sometimes his heart just stops. That's not a figure of speech.\""),
  IN("\"Six. The radio stays on. It covers him. And I can't sleep without it, so it was staying on anyway.\""),
  LEARN("inya_x_rabbit_rules", "inya_4"),
  IN("\"Dusk tomorrow. Here. If you're late, he eats late, and he doesn't know why.\"", { when: NOT(HOSTED) }),
  IN("\"Dusk tomorrow, Rowan. Here. He'll be waiting for you. So will I.\"", { when: HOSTED }),
  QUEST.stage(ID, 3), SET("q_inya_c0", (s) => s.day), SET("q_inya_good", 0), SET("q_inya_vis", 0), SET("q_inya_miss", 0), SET("q_inya_newmiss", 0),
  SET("q_inya_chk", (s) => s.day), HU.forage(true),
  NOTE("inya", "Is keeping a hurt wild rabbit in an apple crate under her bunk. She does the dawn feeding; you do dusk with her. Eighty percent hay, greens on top, no lifting."),
  { time: 20 }
] });

// ═══════════════ 2 · Kühl: schweigend wiedergutmachen (Spot an ihrer Stufe) ═══════════════
scene("q_inya_amends", {
  background: "commons_beach",
  steps: [
    N("The top step of bungalow three. The radio's on inside, low. Nobody comes to the door."),
    { choice: [
      OPT("Leave a handful of greens on the step, and go.", [
        HU.use(1),
        N("You lay them on the top step, leaves all one way, and walk back down the row without knocking. You don't look back. It feels important not to."),
        SET("q_inya_amend", (s) => s.day), SET("q_inya_amend_by", "greens")], { when: HERBS }),
      OPT("Leave the sack of hay on the step, and go.", [
        N("You set the sack down against the door frame where it won't tip, and walk back down the row without knocking. You don't look back. It feels important not to."),
        SET("q_inya_amend", (s) => s.day), SET("q_inya_amend_by", "hay")], { when: AND(HAY, (s) => V(s, "q_inya_amend_by") !== "hay") }),
      OPT("Knock, and explain.", [
        N("You knock. The radio goes quiet, then louder."), { flag: "q_inya_knocked" },
        IN("\"Not now, Vance.\""),
        { time: 5 }], { hint: "Talk" }),
      OPT("Leave it for today.", [])
    ] }
  ]
});
scene("q_inya_back", {
  background: "commons_beach",
  steps: [
    { show: "inya" },
    N("At dusk Inya is sitting on her step with your greens in her lap, sorting them into the good ones and the rest. The good pile is bigger.", { when: (s) => V(s, "q_inya_amend") && V(s, "q_inya_amend_by") === "greens" }),
    N("At dusk Inya is sitting on her step next to a feed sack of hay with MULLIGAN stamped on it, one hand resting on top of it like it's a dog.", { when: (s) => V(s, "q_inya_amend") && V(s, "q_inya_amend_by") === "hay" }),
    IN("\"You didn't knock.\" It isn't a question. \"Good.\"", { when: (s) => !!V(s, "q_inya_amend") && !HOSTED(s) && NF("q_inya_knocked")(s) }),
    IN("\"You knocked. Then you didn't.\" It isn't a question. \"The second one was better.\"", { when: (s) => !!V(s, "q_inya_amend") && !HOSTED(s) && F("q_inya_knocked")(s) }),
    IN("\"You left these for me, Rowan. Come in. He'll want to see you.\"", { when: (s) => !!V(s, "q_inya_amend") && HOSTED(s) }),
    N("At dusk Inya comes down the row and stops in front of you with her hands in her hoodie pocket.", { when: (s) => !V(s, "q_inya_amend") }),
    IN("\"Three days. You walked past three days and you didn't tell anyone. Livvie checked. She's thorough.\"", { when: (s) => !V(s, "q_inya_amend") && !HOSTED(s) }),
    IN("\"Rowan. You haven't told anyone. Thank you. Will you help me with him tonight?\"", { when: (s) => !V(s, "q_inya_amend") && HOSTED(s) }),
    IN("\"Fine. Get in. I need hands.\"", { when: NOT(HOSTED) }),
    { bg: "commons_room" }, { show: "inya", for: 3 },
    N("The crate's on the floor between the beds. The rabbit is sitting up in it now, which he wasn't before."),
    AFF("inya", 1, "Came back without making a speech"),
    { scene: "q_inya_rules" }
  ]
});

// ═══════════════ Heu von Hattie (Option bei Hattie, Mulligan Fields) ═══════════════
scene("q_inya_hay", { steps: [
  HA("\"Hay? For a RABBIT?\""),
  N("She looks at you the way she looks at a crow that's landed on the wrong post."),
  HA("\"I have two barns of hay and not one rabbit on the place. They're all in the hedges, laughing at me. PECKSNIFF. OFF THAT.\""),
  HA("\"Barn's round the back. Fill a feed sack, not your pockets. And bring the sack back. Sacks don't grow on trees.\""),
  N("The barn smells of last summer. You fill a sack until it's fat and tie it off with baler twine, and carry it back past the cows, who watch you every step."),
  { flag: "q_inya_hay" }, LEARN("hattie_x_hay_sack"), AFF("hattie", 1, "Asked nicely for hay"),
  { time: 20 }
] });

// ═══════════════ 3 · Dämmerung: die Fütterungen (je Besuch ein eigener Text) ═══════════════
// Verpasste Dämmerungen: Inya hat allein und spät gefüttert. Jede Zeile nur einmal (nach Anzahl).
const MISSED = [
  IN("\"Yesterday he ate at ten past nine. Out of my hand, because nobody was holding the crate. That's a day. Every one you miss is a day. I'm not cross. I'm counting.\"", { when: (s) => NEWMISS(s) > 0 && MISS(s) === 1 }),
  IN("\"Twice now.\" She doesn't look up from the hay. \"He's fine. He's a day slower. You're not his favorite anymore.\"", { when: (s) => NEWMISS(s) > 0 && MISS(s) === 2 }),
  N("\"Three.\" That's all she says about it. She doesn't say anything else for the whole of the feeding, either.", { when: (s) => NEWMISS(s) > 0 && MISS(s) >= 3 }),
  SET("q_inya_newmiss", 0)
];
// Ohne Hatties Heu ab dem zweiten Besuch: halbe Ration, zählt nicht
const COUNT = { run: (s) => { if (VIS(s) === 1 || F("q_inya_hay")(s)) s.vars.q_inya_good = GOOD(s) + 1; }, _h: ["set", "q_inya_good"] };
const FEED_OPEN = [{ bg: "commons_room" }, { show: "inya", for: 30 }];   // sie ist die ganze Fütterung über im Zimmer
// Visitor: Dank fürs Grünzeug, je Abend anders (reihum nach Besuchen)
const V_GREENS = [
  () => "\"Thank you, Rowan. He likes the ones you bring.\"",
  (s) => "\"" + cap(HU.kind(s)) + ". You picked the young leaves. He can tell, you know.\"",
  () => "\"He waits for yours now, Rowan. He sniffs the hay first, to see if you've been.\"",
  () => "\"Look how he goes for them. You're spoiling him, Rowan, and I don't mind at all.\""
];
const GREENS = (thanks) => OPT("Put your greens on top of the hay.", [HU.use(1), IN(thanks), AFF("inya", 1, "Brought greens from the meadow")], { when: HERBS });

scene("q_inya_dusk1", { steps: [
  ...FEED_OPEN,
  N("Dusk on the row. Inya's already inside with the window shut and the radio murmuring between the beds. The crate is out on the floor, towel folded back."),
  IN("\"Hay first. Then greens. Then water. Then we sit and we don't talk.\""),
  { choice: [
    OPT("Lay the hay in the corner, the way she showed you.", [
      N("You lay it in a loose heap in the corner, away from the saucer. The rabbit watches your hands the whole time and doesn't move a whisker.")]),
    OPT("Offer him the crust from breakfast in your pocket.", [
      IN("\"Bread.\" She takes it off you between finger and thumb, like evidence. \"Bread is glue with a marketing department.\""),
      N("She puts it on the windowsill for the gulls and hands you the hay.")], { hint: "Snack" }),
    GREENS((s) => HU.kind(s) === "plantain" ? "\"Plantain. The ribbed one. Good. And you left the flower spikes, so the bees get theirs. Good again.\""
      : "\"Dandelion. Good. And you left the roots, so it'll grow back. Good again.\"")
  ] },
  N("He eats. He eats the way rabbits do, sideways, chewing faster than seems possible, with the splinted leg held out to one side like he's forgotten it's his."),
  IN("\"That's the last of my hay. I pulled it out of the bottom of a stack at Mulligan Fields. Mrs. Tuttle doesn't know.\"", { when: NF("q_inya_hay") }),
  IN("\"Tomorrow you're asking her. Not me. She shouted at a crow while I was saying hello.\"", { when: NF("q_inya_hay") }),
  IN("\"And that's your hay. Mrs. Tuttle's. He likes it better than mine. Ungrateful.\"", { when: F("q_inya_hay") }),
  COUNT, { time: 20 }
] });

scene("q_inya_dusk2", { steps: [
  ...FEED_OPEN, ...MISSED,
  N("The crate's out before you're through the door. Inya has a saucer of clean water in both hands and carries it across the room like it's full to the brim, which it is."),
  N("There's no hay left from the stack at Mulligan Fields. There's a thin bed of it in the crate and that's all.", { when: NF("q_inya_hay") }),
  IN("\"Half rations. Hay's what heals. Greens are just conversation.\"", { when: NF("q_inya_hay") }),
  N("Your sack of hay from the farm leans against the end of her bunk. She's already pulled the twine off and coiled it.", { when: F("q_inya_hay") }),
  IN("\"Question.\" She doesn't look up. \"What's eighty percent?\""),
  { choice: [
    OPT("\"Hay.\"", [
      N("She nods, once, and writes something in the back of her notebook that might be a tally mark."),
      AFF("inya", 2, "Asked about the rabbit, and remembered")], { hint: "Remember" }),
    OPT("\"Greens?\"", [
      IN("\"Greens are twenty. Write it on your hand.\"")]),
    OPT("\"Love?\"", [
      IN("\"Rude.\" Her ears go red. \"Hay. It's hay.\"")])
  ] },
  N("He takes a dandelion leaf from her fingers, which he wouldn't yesterday, and then remembers himself and backs into the corner with it."),
  IF(HERBS, { scene: "q_inya_greens_1" }),
  COUNT, { time: 20 }
] });

scene("q_inya_dusk3", { steps: [
  ...FEED_OPEN, ...MISSED,
  N("The radio's on the mainland weather again. Inya mouths along with the wind speeds without noticing she's doing it."),
  N("Nathan gave you half a carrot at lunch, the way Nathan gives people things, and it's still in your pocket.", { when: UP("nathan") }),
  N("There's half a carrot in your pocket from lunch. You'd forgotten it was there.", { when: NOT(UP("nathan")) }),
  { choice: [
    OPT("Offer the rabbit the carrot.", [
      IN("\"Carrots are sugar. He hasn't earned sugar.\" Then, flatter: \"I told you that. At the bag.\"", { when: (s) => ((V(s, "q_inya_clue") || 0) & 16) !== 0 }),
      IN("\"Carrots are sugar. Every rabbit in a cartoon would have no teeth.\"", { when: (s) => ((V(s, "q_inya_clue") || 0) & 16) === 0 }),
      N("She eats the carrot herself, in four bites, while looking at you.")], { hint: "Snack" }),
    OPT("Leave the carrot where it is and hold the crate.", [
      N("You hold the crate. He eats with his back to you, which Inya says later is a compliment.")]),
    GREENS((s) => HU.kind(s) === "plantain" ? "\"Plantain. You found the ribbed one.\" She holds a leaf up to the lamp. \"Good. That's a rabbit's medicine cabinet, that.\""
      : "\"Dandelion.\" She holds a leaf up to the lamp. \"Good. Find him the ribbed plantain one of these days. That's a rabbit's medicine cabinet, that.\"")
  ] },
  N("The door opens. Livvie comes in with her bag on one shoulder and stops halfway through taking it off.", { when: UP("livvie") }),
  { show: ["inya", "livvie"], when: UP("livvie") },
  LV("\"Quick thing. Is that a rabbit.\"", { when: UP("livvie") }),
  IN("\"No.\"", { when: UP("livvie") }),
  LV("\"Okay. I'm putting it down as no.\" She takes her bag the rest of the way off. \"I'll be at Mama's. For about an hour. If anyone asks.\"", { when: UP("livvie") }),
  { exit: "livvie", when: UP("livvie") },
  COUNT, { time: 20 }
] });

scene("q_inya_dusk4", { steps: [
  ...FEED_OPEN, ...MISSED,
  N("Tonight he's out of the crate before the hay's down, three careful hops across the floorboards toward Inya's sock, and back."),
  N("The splinted leg comes down once and takes his weight for half a second. Inya stops breathing for exactly that half second."),
  { choice: [
    OPT("\"Does the radio ever go off?\"", [
      IN("\"No.\" She turns it down a notch, then back up. \"I can't sleep without noise. Hotel rooms. There was always somebody's television through the wall.\""),
      IN("\"He stopped kicking the crate the first night it was on. So now it's two of us.\""),
      AFF("inya", 1, "Asked about the radio and listened")]),
    OPT("Say nothing. Watch him.", [
      N("You watch him. He washes his face with both front paws, then stops halfway, as if he's just remembered you're there, and carries on anyway.")])
  ] },
  IF(HERBS, { scene: "q_inya_greens_2" }),
  COUNT, { time: 20 }
] });

scene("q_inya_dusk5", { steps: [
  ...FEED_OPEN, ...MISSED,
  N("Inya has the tape off the splint when you come in, and the leg out between her fingers, very gently."),
  IN("\"It's set. It's set wrong. Or it's set right and it's just like that now.\""),
  N("She puts the splint back on anyway, and the rabbit lets her, which is new."),
  { choice: [
    OPT("\"Tell me about the nine at home.\"", [
      IN("\"Colonel's the big one. He sulks if I'm away more than a week, and he's had a month. The neighbor writes. Colonel ate a whole sleeve of my hoodie.\"", { when: (s) => KNOWS(s, "inya_x_colonel") }),
      IN("\"There are nine. Colonel's the big one. He's fifteen pounds and he thinks he's a dog. The neighbor has a two-page list.\"", { when: (s) => !KNOWS(s, "inya_x_colonel") }),
      LEARN("inya_x_colonel"),
      AFF("inya", 1, "Asked about the rabbits at home")]),
    OPT("Hand her the tape without being asked.", [
      N("You hand her the tape. She tears it with her teeth and doesn't say thank you, which, with Inya, is how you know you did it right.")])
  ] },
  IF(HERBS, { scene: "q_inya_greens_3" }),
  COUNT, { time: 20 }
] });

scene("q_inya_dusk6", { steps: [
  ...FEED_OPEN, ...MISSED,
  N("Tonight Inya doesn't get the crate out straight away. She sits on her bunk with the notebook open at the back, where the losses go, and doesn't write anything."),
  IN("\"Six days and it's the same leg. Same angle. Same everything.\""),
  N("You get the crate out. She lets you. You lay the hay, change the water, sit down on the floor with your back to her bunk, and after a while she sits down next to you."),
  IF(HERBS, { scene: "q_inya_greens_4" }),
  COUNT, { time: 20 }
] });
// Kräuter, wo der Text nur eine Zeile ist (ohne Wahl): eigene kleine Szenen, je Fütterung eine
for (const [n, line] of [[1, (s) => HU.kind(s) === "plantain" ? "\"Good. Dandelion tomorrow, if you see it. He likes a change. He's never said so. I can tell.\""
    : "\"Good. Plantain tomorrow, if you see it. He's bored of dandelion. He's never said so. I can tell.\""],
  [2, "\"He came out for that.\" She doesn't sound surprised. She sounds pleased and is trying not to."],
  [3, "\"He's started eating the stalks as well. That's showing off.\""],
  [4, (s) => "\"" + cap(HU.kind(s)) + ".\" She puts it in for you. \"He likes it from you. Don't let it go to your head.\""]]) {
  scene("q_inya_greens_" + n, { steps: [N("You put your greens on top of the hay."), HU.use(1), IN(line), AFF("inya", 1, "Brought greens from the meadow")] });
}

// Visitor-Fassung der Fütterungen: dieselbe Pflege, keine Kanten, je Besuch eine eigene Kleinigkeit
const VDUSK = [
  [N("Dusk. Inya has the crate out already and kneels so low over it that her cheek is almost on the floorboards, one palm turned up beside the saucer."),
    IN("\"Hay first, Rowan. Then greens. Then water.\""),
    N("He eats sideways, the splinted leg held out like it belongs to somebody else. She watches him the whole time.")],
  [N("The radio between the beds is tuned to static tonight, low, a sound like rain on a far roof. Inya lays the hay in the corner with both hands."),
    IN("\"He ate all of it this morning. Every stalk.\""),
    N("He takes a leaf from her fingers and backs into the corner with it.")],
  [N("Inya is sitting by the crate when you come in, and she doesn't speak until you've said hello, and then she smiles at you as if you'd brought something."),
    IN("\"He tried to stand on it today, Rowan. Only for a moment.\""),
    N("You change the water. She holds the crate, the way you held it for her the first time.")],
  [N("He's out of the crate before the hay's down tonight, three careful hops across the floor and back. Inya watches him with her lips parted, entirely still."),
    IN("\"Look at him. He thinks nobody is watching.\"")],
  [N("Inya has the tape off the splint and the leg between her fingers. She holds it very lightly, for a long time."),
    IN("\"It's set like this. I think it'll stay like this.\""),
    N("She puts the splint back on. He lets her.")],
  [N("Tonight she doesn't get the crate out straight away. She sits on the floor with her back to her bunk, and when you sit down she leans her shoulder against yours."),
    IN("\"Six days, and the same leg. Tomorrow we should decide what to do.\"")]
];
scene("q_inya_vdusk", { steps: [
  ...FEED_OPEN,
  IN("\"You weren't here yesterday. He waited for you. So did I.\"", { when: (s) => NEWMISS(s) > 0 }), SET("q_inya_newmiss", 0),
  ...[0, 1, 2, 3, 4, 5].map(k => ({ when: (s) => Math.min(VIS(s), 6) - 1 === k, scene: "q_inya_vdusk" + (k + 1) })),
  { when: HERBS, choice: [
    OPT("Put your greens on top of the hay.", [HU.use(1), IN((s) => V_GREENS[(Math.max(VIS(s), 1) - 1) % V_GREENS.length](s)), AFF("inya", 1, "Brought greens from the meadow")]),
    OPT("Keep them for tomorrow.", [])
  ] },
  COUNT, { time: 20 }
] });
VDUSK.forEach((st, k) => scene("q_inya_vdusk" + (k + 1), { steps: st }));

// Verteiler: Besuch zählen, die richtige Fütterung spielen, danach Mamas Runde
// Bettwäsche-Morgen verpasst (Rowan war nicht in den Commons): Inya und Livvie haben getragen; erzählt bei der nächsten Fütterung
const SHEETS_MISSED = (s) => { const d = V(s, "q_inya_sheets_day"); return !!d && d <= s.day && !(s.flags || {})["q_inya_sheets_done_" + d]
  && NF("q_inya_sheets_told")(s) && (d < s.day || s.minutes >= 9 * 60 + 10); };
scene("q_inya_dusk", { steps: [
  SET("q_inya_vis", (s) => VIS(s) + 1), SET("q_inya_dusk_last", (s) => s.day),

  { when: HOSTED, scene: "q_inya_vdusk" },
  ...[1, 2, 3, 4, 5, 6].map(k => ({ when: (s) => !HOSTED(s) && Math.min(VIS(s), 6) === k, scene: "q_inya_dusk" + k })),
  // die Woche nach der Cup-Liste (55j): einmal, bei der ersten Fütterung, solange die Leute sich noch verbeugen
  IN("\"People bowed at me on the boardwalk today. Three of them.\" She drops a dandelion leaf in front of him. \"He doesn't bow. That's why he's my favorite.\"",
    { when: (s) => !HOSTED(s) && F("inya_name_out")(s) && s.day <= 26 && NF("q_inya_name_line")(s) }),
  IF((s) => !HOSTED(s) && F("inya_name_out")(s) && s.day <= 26, { flag: "q_inya_name_line" }),
  IN("\"Livvie carried him this morning, for the sheets. She didn't ask what was under the hoodie. She's going to ask.\"", { when: AND(SHEETS_MISSED, UP("livvie"), NOT(HOSTED)) }),
  IN("\"I carried him this morning for the sheets, on my own. Mama never looked.\"", { when: AND(SHEETS_MISSED, OR(NOT(UP("livvie")), HOSTED)) }),
  IF(SHEETS_MISSED, { flag: "q_inya_sheets_alone" }), IF(SHEETS_MISSED, { flag: "q_inya_sheets_told" }),
  // eine Bettwäsche-Nacht nach der Knobelei: nur noch ein Satz, je Wochentag anders
  N("On the kitchen door the chalk says SHEETS again. Inya looks at it, then at you, and holds up eight fingers and then ten: out at ten past eight, back by half past nine.",
    { when: (s) => F("q_inya_rounds_done")(s) && !DUE(s) && !!HU.round(s.day + 1) && HU.round(s.day + 1).dir > 0 && V(s, "q_inya_sheets_day") !== s.day + 1 }),
  N("On the kitchen door the chalk says SHEETS again, backward this time. Inya taps the seven, then the nine on her watch: after twenty to nine, and not before.",
    { when: (s) => F("q_inya_rounds_done")(s) && !DUE(s) && !!HU.round(s.day + 1) && HU.round(s.day + 1).dir < 0 && V(s, "q_inya_sheets_day") !== s.day + 1 }),
  { when: ROUNDS_EVE, scene: "q_inya_rounds" },
  IN((s) => "\"" + LEG_WHEN(s) + " the splint comes off. Then we know what the leg does. Dusk. Be here.\"", { when: (s) => DUE(s) && !V(s, "q_inya_due") && !HOSTED(s) }),
  IN((s) => "\"" + LEG_WHEN(s) + " we take the splint off, Rowan. At dusk. I'd like you to be here.\"", { when: (s) => DUE(s) && !V(s, "q_inya_due") && HOSTED(s) }),
  { run: (s) => { if (DUE(s) && !s.vars.q_inya_due) s.vars.q_inya_due = s.day; } }
] });

// ═══════════════ Mamas Runde (Knobelei, einmal) ═══════════════
const TOMORROW = (s) => HU.round(s.day + 1);
const MON = (s) => !!TOMORROW(s) && TOMORROW(s).dir > 0;
const R_A = "\"Under my bed in seven. First thing, before she starts. Back to three as soon as she's done three.\"";
const R_B = "\"Under my bed in seven, once she's done seven. He stays there till she's finished.\"";
scene("q_inya_rounds", { steps: [
  N("Inya walks you out. Passing Mama's kitchen, she stops you with two fingers on your sleeve and points at the door. In Mama's big round chalk:"),
  N((s) => HU.roundText(s.day + 1)),
  IN("\"Sheets. Tomorrow. She strips every bed on the row and she looks under every single one. She finds socks from three years ago and posts them home.\"", { when: NOT(HOSTED) }),
  IN("\"Sheets, tomorrow. Mama strips every bed on the row, and she looks under every one.\"", { when: HOSTED }),
  IN("\"He can't be under my bunk when she does three. So where's he going, and when?\""),
  { label: "q" },
  { choice: [
    OPT(R_A, [], { when: MON, goto: "ok" }),
    OPT(R_A, [
      IN("\"Thursday she starts at seven. Eight o'clock, under your bed, with Mama and her mop. No.\"", { when: NOT(HOSTED) }),
      IN("\"On Thursday she starts with seven, Rowan. At eight he'd be under your bed with Mama.\"", { when: HOSTED }),
      { time: 5 }], { when: NOT(MON), goto: "q" }),
    OPT(R_B, [], { when: NOT(MON), goto: "ok" }),
    OPT(R_B, [
      IN("\"Seven's last on a Monday. She's in three at twenty past eight, and he's still under my bunk at twenty past eight.\"", { when: NOT(HOSTED) }),
      IN("\"On Monday seven's last. At twenty past eight she's in three, and so is he.\"", { when: HOSTED }),
      { time: 5 }], { when: MON, goto: "q" }),
    OPT("\"The laundry. Nobody looks in the laundry.\"", [
      IN("\"It's sheets day. Every sheet on the row goes to the laundry. She'll be in and out of it all morning.\""),
      { time: 5 }], { goto: "q" }),
    OPT("Read the list again.", [N((s) => HU.roundText(s.day + 1))], { goto: "q" })
  ] },
  { label: "ok" },
  N("Inya looks at the list for a long moment, and then at you."),
  IN("\"Yes. Ten past eight, out the door with him. Back by half past nine. Bring your hoodie. He goes under it.\"", { when: MON }),
  IN("\"Yes. Twenty past eight she's out of seven. He goes at twenty to nine and stays till ten. Bring your hoodie. He goes under it.\"", { when: NOT(MON) }),
  SET("q_inya_sheets_day", (s) => s.day + 1), { flag: "q_inya_rounds_done" },
  LEARN("odalys_x_sheets_round"),
  AFF("inya", 1, "Did the sums with me"),
  { time: 5 }
] });

// ═══════════════ Der Morgen danach: die Kiste wandert nach Bungalow 7 ═══════════════
scene("q_inya_sheets", {
  background: "commons_beach",
  steps: [
    { run: (s) => { s.flags["q_inya_sheets_done_" + s.day] = true; } },
    { show: "inya" },
    N("Ten past eight. Inya comes along the row with your hoodie bundled in her arms like washing. The washing is breathing.", { when: SH_MON }),
    N("Twenty to nine. Down the row, Mama Odalys's cart squeaks out of bungalow six and into five. Inya comes the other way with your hoodie bundled in her arms. The hoodie is breathing.", { when: NOT(SH_MON) }),
    { bg: "commons_room" },
    { show: "inya", for: 20 }, { show: "baylee", when: UP("baylee") },
    N("Baylee is sitting on his bed with a seed catalog. He looks at the hoodie. The hoodie twitches.", { when: UP("baylee") }),
    BA("\"Rabbit.\"", { when: UP("baylee") }),
    IN("\"Yes.\"", { when: UP("baylee") }),
    BA("\"Hm.\"", { when: UP("baylee") }),
    N("He moves his boots out from under your bed without being asked, and goes back to the catalog.", { when: UP("baylee") }),
    N("Bungalow seven is empty. Nathan's socks are on every surface. Inya slides the crate under your bed with her foot and arranges two of the socks in front of it, for cover.", { when: NOT(UP("baylee")) }),
    N("Through the wall you hear Mama on the row, singing, and the cart, and the slap of sheets.", { when: SH_MON }),
    N("Through the wall you hear Mama in six, then five, singing, and the slap of sheets. She gets to three at twenty past nine. You know because Inya says so, under her breath, at twenty past nine.", { when: NOT(SH_MON) }),
    N("At twenty to nine Inya carries him home. At twenty to ten Mama does seven, and finds nothing under your bed but a sock that isn't yours.", { when: SH_MON }),
    N("At ten, when the cart has gone squeaking off to the laundry, Inya carries him home.", { when: NOT(SH_MON) }),
    FEEL("baylee", "inya", 1, "Kept quiet about the rabbit"),
    IF(UP("baylee"), LEARN("baylee_x_kept_rabbit")),
    { time: 40 }
  ]
});

// ═══════════════ Einmal mit in der Morgendämmerung (freiwillig) ═══════════════
scene("q_inya_dawn", {
  background: "commons_beach",
  steps: [
    { show: "inya" },
    N("Half past five, and the row is gray and cold and smells of the sea. Inya is already on her step in two hoodies, with the saucer in her hands."),
    IN("\"You came.\" She says it like a result she's writing down. \"Shoes off. He hates shoes.\"", { when: NOT(HOSTED) }),
    IN("\"You came, Rowan. Take your shoes off, please. He doesn't like shoes.\"", { when: HOSTED }),
    { bg: "commons_room" }, { show: "inya", for: 4 },
    N("Livvie and Rana are two shapes under blankets. The radio is on so low it's just a voice somewhere. You feed him in the half-dark, on your knees, without a word between you."),
    N("Out on the step afterward the sun comes up over the point, and Inya watches it as if she's checking it's done properly."),
    IN("\"Every day. Five o'clock. Now you know why I've been rude before lunch.\"", { when: NOT(HOSTED) }),
    IN("\"Every morning at five. It's my favorite part of the day.\"", { when: HOSTED }),
    { flag: "q_inya_dawn_done" },
    AFF("inya", 1, "Came at five"),
    { time: 30 }
  ]
});

// ═══════════════ 3→4 · Das Bein, und Mama Odalys ═══════════════
scene("q_inya_leg", {
  background: "commons_room",
  steps: [
    { show: "inya", for: 20 },
    N((s) => (s.minutes < 12 * 60 ? "Morning" : s.minutes < 17 * 60 ? "Afternoon" : s.minutes < 20 * 60 + 45 ? "Dusk" : "Late evening") + ", and the crate's on the floor between the beds with the front open. Inya sits back on her heels and waits."),
    N("He comes out on his own. Two hops on the floorboards, three. The bad leg swings out and doesn't push. He sits up, and it stays out to the side like an oar somebody shipped."),
    IN("\"That's it. That's as good as it gets. I've had the tape off twice, and it's set like that. Talons, here and here. A buzzard doesn't let go nicely.\"", { when: NOT(HOSTED) }),
    IN("\"That's as good as it'll get. It's set like that. Talons, here and here.\"", { when: HOSTED }),
    IN("\"He can't go back. Out there he's a slow rabbit, and there's a buzzard over the dunes every evening at six.\"", { when: NOT(HOSTED) }),
    IN("\"He can't go back. Out there he's a slow rabbit, and there's a buzzard over the dunes every evening at six.\"", { when: HOSTED }),
    { choice: [
      OPT("\"Captain Stroud could take him to the mainland. There must be a rescue.\"", [
        IN("\"In a box. On a ferry. To people who'll call him 'the little guy' and put him in a pen with forty others.\""),
        IN("\"No.\"")]),
      OPT("\"Then he needs a where. Mama's got the only kitchen on the row with a yard.\"", [
        N("Inya looks at you for a while."),
        AFF("inya", 1, "Didn't say ferry")], { hint: "Plan" }),
      OPT("\"I'll ask Mama Odalys for you.\"", [
        IN("\"For me.\"", { when: NOT(HOSTED) }),
        IN("\"With me. You stand there. I ask.\""),
        IF(NOT(HOSTED), AFF("inya", -1, "Tried to ask for me"))])
    ] },
    IN("\"I ask. You stand there. If I start saying please, stop me.\"", { when: NOT(HOSTED) }),
    IN("\"I'll ask her. Will you stand with me?\"", { when: HOSTED }),
    { clear: true },
    { goto: "commons_kitchen", travel: 1 },
    { show: ["odalys", "inya"] },
    N((s) => "Mama's kitchen " + (s.minutes < 12 * 60 ? "after breakfast" : s.minutes < 17 * 60 ? "after lunch" : "at the end of supper") + ": the long table wiped, the radio on boleros, the left burner ticking as it cools. Mama Odalys has her back to the door."),
    IN("\"Mama. I've got a rabbit.\""),
    OD("\"I know.\""),
    N("She doesn't turn round."),
    OD("\"I cook for thirty. I count the greens. A week now, the girl with the mint hair takes the parsley off every plate at my table and away in a napkin. You think I don't see a napkin?\""),
    OD("\"And this one\" — the spoon finds you without her looking — \"walks to the Tuttle farm and back for hay, like a donkey. Hattie Tuttle has a mouth on her.\"", { when: F("q_inya_hay") }),
    { choice: [
      OPT("Say nothing. Stand there.", [
        N("You stand there. It's harder than it sounds."),
        AFF("odalys", 1, "Let her ask for herself")], { hint: "Stand" }),
      OPT("\"It was my idea to keep it quiet.\"", [
        OD("\"No, it wasn't.\" Mild as milk. \"Don't lie in my kitchen, mijo. It curdles things.\""),
        AFF("odalys", -1, "Lied to my face, nicely")])
    ] },
    IN("\"He can't go back. It's his leg. Can he stay? Somewhere. I'll do dawn, and dusk, and I'll —\"", { when: NOT(HOSTED) }),
    N("You give her a look. She shuts her mouth on the 'please' so hard you hear her teeth.", { when: NOT(HOSTED) }),
    IN("\"He can't go back, Mama. Can he stay? I'll look after him.\"", { when: HOSTED }),
    N("Mama Odalys looks at Inya a moment longer than she needs to. Then she picks up her spoon.", { when: HOSTED }),
    OD("\"Behind my kitchen there is the old run. From before the fox. We do not talk about the fox.\""),
    OD("\"The roof is bad. Baylee fixes roofs. Tomorrow he fixes this one, and the rabbit moves out from under your bed, mija, and you sleep like a person.\""),
    OD("\"And everybody feeds him. Not you only. Everybody. That's a house rule now. Five! Everybody feeds the rabbit!\""),
    LEARN("odalys_x_counts_greens", "odalys_x_old_run"),
    QUEST.stage(ID, 4), SET("q_inya_leg_day", (s) => s.day),
    NOTE("odalys", "Knew about Inya's rabbit all along: 'I cook for thirty. I count the greens.' Gave him the old run behind her kitchen."),
    { time: 30 }
  ]
});

// ═══════════════ 4 · Der Stall, der Name, best of three ═══════════════
scene("q_inya_hutch", {
  background: "commons_beach",
  steps: [
    HU.put("stall"), HU.forage(false),
    { show: "inya", for: 40 },
    N("Behind Mama's kitchen, under the rock, the old run has a new roof: planks laid tight, a strip of tar along the ridge that you can still smell."),
    { show: "baylee", for: 30, when: UP("baylee") },
    N("Baylee is putting the hammer back through the loop on his belt.", { when: UP("baylee") }),
    BA("\"Roof.\" He looks at it. \"Good roof.\"", { when: UP("baylee") }),
    N("Somebody has fixed the roof while you were out: tight planks, fresh tar. Nobody owns up to it.", { when: NOT(UP("baylee")) }),
    { show: "nathan", for: 30, when: UP("nathan") },
    NA("\"OKAY. Names. I've got a list. Sir Hops-a-Lot. General Carrot. Nathan Junior, no offense to me.\"", { when: UP("nathan") }),
    IN("\"No. Carrots are sugar.\"", { when: AND(UP("nathan"), NOT(HOSTED)) }),
    NA("\"GENERAL SALAD, then. Lord Wobbles. Kevin.\"", { when: UP("nathan") }),
    { show: "livvie", for: 30, when: UP("livvie") },
    LV("\"Quick thing.\" She pins a sheet of squared paper to the post: a rota, seven days, everybody's initials in a column. \"No charge. Write down that there was no charge.\"", { when: UP("livvie") }),
    N((s) => "Your initial is on it, in Saturday's square: " + INIT(s) + ".", { when: UP("livvie") }),
    { show: "rana", for: 30, when: UP("rana") },
    RA("\"Whatever. I've got Tuesdays.\" She's holding the water saucer as if she's been holding it for some time.", { when: UP("rana") }),
    { show: "inya", for: 40 },
    N("Inya sets the crate down inside the run and opens the front. Nobody lifts him. He comes out on his own, sits down in the hay and looks round at all of you."),
    { choice: [
      OPT("Crouch down by the wire and say nothing.", [
        N("You crouch. After a while, so does everybody else, even Nathan, which takes him a while."),
        AFF("inya", 1, "Didn't make a fuss")], { hint: "Quiet" }),
      OPT("\"He looks like he owns the place.\"", [
        IN("\"He does. Mama said.\"")])
    ] },
    IN("\"Commodore.\""),
    NA("\"COMMODORE?\"", { when: UP("nathan") }),
    IN("\"He hasn't earned Admiral yet.\""),
    { choice: [
      OPT("\"Who's the Admiral?\"", [
        IN("\"Admiral Buttons. My first. I was five. He bit everyone except me.\""),
        N("Her hand goes up to the bunny clip in her hair and stays there a moment."),
        IN("\"I bought this the week he died. Don't make a face.\""),
        LEARN("inya_6"), AFF("inya", 1, "Asked about the first rabbit")], { when: (s) => !KNOWS(s, "inya_6") && !HOSTED(s), hint: "Ask" }),
      OPT("\"Commodore it is.\"", [])
    ] },
    N("Mama calls from the kitchen door that there's rice pudding, and that it's for people who wash their hands. The run empties of everybody but you, Inya and Commodore.", { stay: true, when: OR(UP("nathan"), UP("baylee"), UP("livvie"), UP("rana")) }),
    { exit: "nathan", when: UP("nathan") }, { exit: "baylee", when: UP("baylee") }, { exit: "livvie", when: UP("livvie") }, { exit: "rana", when: UP("rana") },
    LEARN("inya_x_commodore", "livvie_x_rabbit_rota"),
    IF(UP("nathan"), LEARN("nathan_x_rabbit_names")),
    IF(UP("baylee"), LEARN("baylee_x_roofed_run")),
    { when: HOSTED, jump: "visitor" },
    // ── best of three (die echte Inya) ──
    N("Later, on the steps of bungalow three, the radio on low, Inya takes her deck box out of her hoodie pocket and puts it on the step between you."),
    IN("\"I don't do thank-you notes.\" She cuts the deck one-handed. \"I do best of three.\""),
    { choice: [
      OPT("\"Deal.\"", []),
      OPT("\"Go easy on me.\"", [
        IN("\"No.\""),
        AFF("inya", -1, "Asked me to go easy")], { hint: "Joke" })
    ] },
    N("The first two go fast. She takes one in eleven turns, you take the other in nine, and she writes both down in the back of the notebook. One each. Game three."),
    { duel: "q_inya_bo3", opponent: "inya", opponentName: "Inya Bell", mustWin: false,
      onWin: [IN("\"Rude.\" She writes it down. Then she writes something under it, smaller, and turns the notebook so you can't see.")],
      onLose: [IN("\"Mine.\" She writes it down. \"Two to one. Don't look like that. You made me count.\"")] },
    { time: 30 },
    AFF("inya", 2, "Gave me a real game, no stakes"),
    N("She shuts the notebook. Then she leans across the step and kisses you, quick and hard, like she's scoring a point.", { when: ROUTE }),
    IN("\"Rematch tomorrow.\" She's already looking at the row. \"Same step. Bring the deck you're ashamed of.\"", { when: ROUTE }),
    N("You don't make anything of it. From the corner of your eye you can see that she likes that.", { when: ROUTE }),
    IN("\"Rematch tomorrow. Same step.\"", { when: NOT(ROUTE) }),
    { jump: "charm" },
    // ── Visitor: kein Best-of-Three ──
    { label: "visitor" },
    N("Later, on the steps of bungalow three, the radio on low inside. You take your deck out, the way you always do with Inya on this step."),
    IN("\"Not till I'm top fifty, Rowan. Then it counts.\""),
    N((s) => "She sits down cross-legged on the step beside you, close, her knee against your arm, and watches the row" + (s.minutes >= 17 * 60 ? " go dark." : ".")),
    N("She turns and kisses you, slowly, and then rests her forehead against your shoulder for a while, and that's all.", { when: ROUTE }),
    { flag: "q_inya_v_done" },
    // ── Andenken ──
    { label: "charm" },
    N("She digs in her hoodie pocket and puts something in your hand: a rabbit no bigger than a thumbnail, sewn from brown felt, with a white scut and a ring for a keychain."),
    N("The stitches are very small and very even."),
    IN("\"For your keys. Don't make a thing of it.\"", { when: NOT(HOSTED) }),
    IN("\"For your keys, Rowan. I made it for you.\"", { when: HOSTED }),
    NOTE("inya", "Named the wild rabbit Commodore (he hasn't earned Admiral yet); he lives in the old run behind Mama's kitchen, and the Commons feeds him by rota. She sewed you a felt bunny charm for your keys."),
    QUEST.finish(ID),
    { time: 15 }
  ]
});

// ═══════════════ Danach: der Stall (Spot), reihum nach Livvies Rota ═══════════════
// Montag Livvie, Dienstag Rana, Mittwoch Baylee, Donnerstag Nathan, Freitag Inya, Samstag Rowan, Sonntag Mama. Wer gefallen oder Wirt
// ist, dessen Tag übernimmt Mama (ohne ein Wort darüber).
const ROTA = ["livvie", "rana", "baylee", "nathan", "inya", "rowan", "odalys"];
const FEEDER = (s) => { const id = ROTA[DOW(s)]; return id === "rowan" || id === "odalys" || UP(id)(s) ? id : "odalys"; };
const ROTA_TXT = {
  livvie: "The rota on the post has today's square ticked in Livvie's neat pencil, with the time beside it to the minute.",
  rana: "Today's square on the rota is ticked in black felt-tip, pressed hard. Commodore's water saucer is very full.",
  baylee: "Today's square is ticked in big careful capitals. Somebody has also mended the latch on the run door without mentioning it.",
  nathan: "Today's square on the rota has a tick, three exclamation marks and a drawing of what is probably Commodore.",
  inya: "Today's square has a tick and, under it, small: 4 hops. Inya counts.",
  odalys: "Today's square is ticked with a wooden-spoon smudge. There's a heel of lettuce in the hay that Inya will have words about."
};
scene("q_inya_stall", {
  background: "commons_beach",
  steps: [
    N("Commodore's run, behind Mama's kitchen. He's sitting in the doorway of his box with his bad leg out to one side, watching the row as if he's been put in charge of it.",
      { when: (s) => ((s.day + (V(s, "q_inya_stall_fed") || 0)) % 2) === 0 }),
    N("Commodore's run, behind Mama's kitchen. He's flat out in the hay with his ears down, the way rabbits lie when they are sure nothing is coming.",
      { when: (s) => ((s.day + (V(s, "q_inya_stall_fed") || 0)) % 2) === 1 }),
    N((s) => ROTA_TXT[FEEDER(s)] || ROTA_TXT.odalys, { when: (s) => FEEDER(s) !== "rowan" }),
    N((s) => "Today's square on the rota says " + INIT(s) + ". It's your day.", { when: (s) => FEEDER(s) === "rowan" && V(s, "q_inya_stall_fed") !== s.day }),
    N((s) => "Today's square on the rota says " + INIT(s) + ", ticked in your own hand. He's had his hay.", { when: (s) => FEEDER(s) === "rowan" && V(s, "q_inya_stall_fed") === s.day }),
    { choice: [
      OPT("Feed him: hay first, then greens, then the saucer.", [
        N("Hay first. A handful of greens on top. Fresh water in the saucer. He waits until you've stepped back before he comes out, and then he eats sideways, very fast."),
        SET("q_inya_stall_fed", (s) => s.day)], { when: (s) => FEEDER(s) === "rowan" && V(s, "q_inya_stall_fed") !== s.day }),
      OPT("Leave him to it.", [])
    ], when: (s) => FEEDER(s) === "rowan" && V(s, "q_inya_stall_fed") !== s.day },
    { talk: true, time: 3 }
  ]
});

// ═══════════════ Ereignisse ═══════════════
STORY.earlyWake = STORY.earlyWake || [];
// vorn eingehängt: fix() soll jeden Morgen laufen, auch wenn ein anderes Modul die Weckzeit bestimmt (die erste Antwort gewinnt)
STORY.earlyWake.unshift((s) => {
  try {
    fix(s);
    if (AT_STAGE(3)(s) && V(s, "q_inya_dawn_day") === s.day && NF("q_inya_dawn_done")(s) && FREE_MORN(s)) return 330;
  } catch (e) {}
  return null;
});
const OK_DAY = (s) => !BLOCKED(s.day);
W.events = W.events || [];
W.events.push(
  // Einstieg: abends auf den Stufen von Bungalow 3, wenn Inya laut Tagesplan auf der Reihe ist
  { id: "ev_q_inya_start", scene: "q_inya_start", at: "commons_beach", from: "19:00", to: "21:30",
    when: (s) => START_OK(s) && HERE("inya")(s) && Q.ready(s, ID) },
  { id: "ev_q_inya_roomies", scene: "q_inya_roomies", at: "commons_kitchen", from: "20:00", to: "21:15",
    when: (s) => AT_STAGE(1)(s) && OK_DAY(s) && s.day > D0(s) && NF("q_inya_roomies_seen")(s) && HERE("livvie")(s) && UP("livvie")(s) },
  { id: "ev_q_inya_caught", scene: "q_inya_caught", at: "commons_beach", from: "18:30", to: "21:30",
    when: (s) => AT_STAGE(1)(s) && OK_DAY(s) && s.day >= D0(s) + 3 && ON_ROW("inya")(s) },
  { id: "ev_q_inya_back", scene: "q_inya_back", once: false, at: "commons_beach", from: "18:30", to: "21:30",
    when: (s) => AT_STAGE(2)(s) && OK_DAY(s) && ON_ROW("inya")(s)
      && ((V(s, "q_inya_amend") && s.day > V(s, "q_inya_amend")) || s.day >= (V(s, "q_inya_cool") || 0) + 3 || HOSTED(s)) },
  { id: "ev_q_inya_dusk", scene: "q_inya_dusk", once: false, from: "18:30", to: "20:30",
    when: (s) => INYA_FREE(s) && AT_STAGE(3)(s) && OK_DAY(s) && AT_COMMONS(s) && s.day > C0(s) && V(s, "q_inya_dusk_last") !== s.day && !DUE(s) },
  { id: "ev_q_inya_sheets", scene: "q_inya_sheets", once: false, from: "08:00", to: "09:10",
    when: (s) => AT_STAGE(3, 4)(s) && SHEETS(s) && NF("q_inya_sheets_done_" + s.day)(s) && AT_COMMONS(s)
      && (SH_MON(s) ? s.minutes < 8 * 60 + 15 : s.minutes >= 8 * 60 + 35) },
  { id: "ev_q_inya_dawn", scene: "q_inya_dawn", once: false, from: "05:30", to: "06:30",
    when: (s) => AT_STAGE(3)(s) && V(s, "q_inya_dawn_day") === s.day && NF("q_inya_dawn_done")(s) && AT_COMMONS(s) },
  { id: "ev_q_inya_leg", scene: "q_inya_leg", once: false, from: "18:30", to: "21:30",
    when: (s) => INYA_FREE(s) && DUE(s) && OK_DAY(s) && AT_COMMONS(s) && ODALYS_IN(s) && V(s, "q_inya_dusk_last") !== s.day },
  // spätestens zwei Tage danach: wann immer Rowan am Abend in den Commons ist (auch spät, auch wenn Inya laut Plan anderswo wäre);
  // kommt er nie abends heim (Tagesende 23:30 legt ihn nach Hause, morgens ist er dort), ab fünf Tagen auch tagsüber, damit nichts hängt
  { id: "ev_q_inya_leg2", scene: "q_inya_leg", once: false, from: "08:00", to: "23:00",
    when: (s) => DUE(s) && OK_DAY(s) && AT_COMMONS(s) && ODALYS_IN(s) && s.day >= DUE_DAY(s) + 2 && (s.minutes >= 17 * 60 || s.day >= DUE_DAY(s) + 5) },
  { id: "ev_q_inya_hutch", scene: "q_inya_hutch", once: false, from: "18:00", to: "21:30",
    when: (s) => INYA_FREE(s) && AT_STAGE(4)(s) && OK_DAY(s) && AT_COMMONS(s) && s.day > (V(s, "q_inya_leg_day") || 0) },
  // ab drei Tagen nach dem Bein abends auch ohne Inyas Plan, ab fünf Tagen auch tagsüber (wie ev_q_inya_leg2)
  { id: "ev_q_inya_hutch2", scene: "q_inya_hutch", once: false, from: "08:00", to: "23:00",
    when: (s) => AT_STAGE(4)(s) && OK_DAY(s) && AT_COMMONS(s) && s.day >= (V(s, "q_inya_leg_day") || 0) + 3 && (s.minutes >= 17 * 60 || s.day >= (V(s, "q_inya_leg_day") || 0) + 5) }
);

// ═══════════════ Spots: unter dem Fenster, die Kiste, die Stufe, der Stall ═══════════════
if (typeof window !== "undefined") (window.ppSpotProviders = window.ppSpotProviders || []).push(() => {
  const s = (typeof S !== "undefined" && S) || null; if (!s) return [];
  const out = [], m = s.minutes || 0;
  if (GUESS_OPEN(s) && ON_ROW("inya")(s) && m >= 7 * 60 && m < 22 * 60 && !BLOCKED(s.day))
    out.push({ id: "commons_beach:q_inya_window", label: "Under bungalow three's window", map: "commons", tx: 23, ty: 21, lid: "commons_beach",
      action: { id: "q_inya_window", scene: "q_inya_window" } });
  if (AT_STAGE(1)(s) && HU.at(s) === "bunk" && !BLOCKED(s.day))
    out.push({ id: "commons_room:q_inya_crate", label: "An apple crate under the bunk", map: HU.CRATE.map, tx: HU.CRATE.tx, ty: HU.CRATE.ty, lid: "commons_room",
      action: { id: "q_inya_crate_look", scene: "q_inya_crate_look" } });
  if (AT_STAGE(2)(s) && !HOSTED(s) && s.day > (V(s, "q_inya_cool") || 0) && !V(s, "q_inya_amend") && m >= 7 * 60 && m < 22 * 60 + 30 && (HERBS(s) || HAY(s)))
    out.push({ id: "commons_beach:q_inya_amends", label: "Bungalow three's step", map: "commons", tx: 22, ty: 21, lid: "commons_beach",
      action: { id: "q_inya_amends", scene: "q_inya_amends" } });
  if (HU.at(s) === "stall" && Q.done(s, ID))
    out.push({ id: "commons_beach:q_inya_stall", label: "Commodore's run", map: HU.STALL.map, tx: HU.STALL.tx, ty: HU.STALL.ty, lid: "commons_beach",
      action: { id: "q_inya_stall", scene: "q_inya_stall" } });
  return out;
});

// ═══════════════ Gesprächsoptionen (99-talk-route.js, STORY.talkExtra) ═══════════════
STORY.talkExtra = STORY.talkExtra || [];
const OPTS = {};
const HOW_LINES = [
  "\"He's eating. That's all I'll say before he's done it four days running.\"",
  "\"One good dusk. He sat up today. Don't tell him I said so.\"",
  "\"Two good ones. He let me check the splint without kicking. That's new.\"",
  "\"Three. One more like that, and the splint comes off and we see what the leg does.\""
];
OPTS.inya = [
  { text: "\"What's in the paper bag?\"", when: AND(AT_STAGE(1), NF("q_inya_bag_asked")),
    steps: [ME("\"What's in the paper bag?\""), { scene: "q_inya_bag" }] },
  { text: "\"About the crate…\"", when: AND(AT_STAGE(2), NOT(HOSTED)),
    steps: [ME("\"About the crate…\""),
      IN("\"Not now, Vance.\" She turns a page in the notebook she isn't reading.", { when: (s) => s.day % 2 === 0 }),
      IN("\"Not now, Vance.\" She looks at the row instead of at you.", { when: (s) => s.day % 2 === 1 }),
      { talk: true, time: 1 }] },
  { text: "\"How's he doing?\"", when: AND(AT_STAGE(3), DUE),
    steps: [ME("\"How's he doing?\""),
      IN((s) => "\"Done healing. Whatever it is now, it is.\" A short look. \"" + LEG_AT(s) + " The splint comes off. Be there.\"", { when: NOT(HOSTED) }),
      IN((s) => "\"He's as well as he'll get, Rowan. " + LEG_AT_V(s) + " the splint comes off. Will you be there?\"", { when: HOSTED }),
      { talk: true, time: 2 }] },
  { text: "\"How's he doing?\"", when: AND(AT_STAGE(3), NOT(DUE)),
    steps: [ME("\"How's he doing?\""),
      IN((s) => HOSTED(s) ? "\"He's eating well, Rowan. He's a little braver every day.\"" : HOW_LINES[Math.min(GOOD(s), 3)]),
      IN("\"Dusk. Bungalow three. You know.\"", { when: (s) => V(s, "q_inya_dusk_last") !== s.day && s.minutes < 20 * 60 + 30 }),
      IN("\"No hay, no healing. The farm, Vance. Mulligan Fields.\"", { when: (s) => NF("q_inya_hay")(s) && VIS(s) >= 1 && !HOSTED(s) }),
      IN("\"We need hay from the farm, Rowan.\"", { when: (s) => NF("q_inya_hay")(s) && VIS(s) >= 1 && HOSTED(s) }),
      { talk: true, time: 2 }] },
  { text: "\"Wake me at five. I'll do a dawn with you.\"", when: AND(AT_STAGE(3), NOT(DUE), NF("q_inya_dawn_done"), (s) => !((V(s, "q_inya_dawn_day") || 0) >= s.day)),
    steps: [ME("\"Wake me at five. I'll do a dawn with you.\""),
      IN("\"Half past. Five's mine.\" A pause. \"Tomorrow. Knock once. Twice wakes Livvie, and Livvie writes it down.\"", { when: NOT(HOSTED) }),
      IN("\"Half past five, tomorrow. I'd like that.\"", { when: HOSTED }),
      { flag: "q_inya_dawn_asked" },
      SET("q_inya_dawn_day", (s) => { let d = s.day + 1; while (d === 12 || BLOCKED(d)) d++; return d; }),
      { talk: true, time: 2 }] },
  { text: "\"Tomorrow, then? The run?\"", when: AT_STAGE(4),
    steps: [ME("\"Tomorrow, then? The run?\""),
      IN("\"Dusk. Behind Mama's. Baylee says it's a two-hour roof. He's said it three times, so it's a four-hour roof.\"", { when: (s) => UP("baylee")(s) && !HOSTED(s) }),
      IN("\"Dusk. Behind Mama's. Somebody's doing the roof. Nobody will say who.\"", { when: (s) => !UP("baylee")(s) && !HOSTED(s) }),
      IN("\"At dusk, behind Mama's kitchen. The roof will be finished.\"", { when: HOSTED }),
      { talk: true, time: 2 }] },
  // die echte Inya ist zurück und hat die Quest als Visitor erlebt
  { text: "\"Do you remember naming Commodore?\"", when: AND(F("memories_back_inya"), F("q_inya_v_done"), NF("q_inya_dream")),
    steps: [ME("\"Do you remember naming Commodore?\""),
      IN("\"…I remember the hay. I remember the radio not working, and that's wrong, because it always works.\""),
      IN("\"I'd have called him Commodore anyway.\" A short look. \"And I'd have made you play me. I didn't, did I. Best of three. You're owed.\""),
      { flag: "q_inya_dream" }, AFF("inya", 1, "Asked what I remembered"),
      { talk: true, time: 3 }] }
];
OPTS.hattie = [
  { text: "\"Could I have some hay? It's for a rabbit.\"", when: AND(AT_STAGE(2, 3), NF("q_inya_hay")),
    steps: [ME("\"Could I have some hay? It's for a rabbit.\""), { scene: "q_inya_hay" }] }
];
STORY.talkExtra.push((id) => OPTS[id] || null);

// ═══════════════ Kalender (nur feste Termine, die Rowan kennt) ═══════════════
const DX = (window.ppDatesExtra = window.ppDatesExtra || []);
const NEXT_DUSK = (s) => { if (!AT_STAGE(3)(s) || DUE(s)) return null; let d = s.day + ((V(s, "q_inya_dusk_last") === s.day || s.minutes >= 20 * 60 + 30) ? 1 : 0);
  if (d <= C0(s)) d = C0(s) + 1; while (d < 400 && (BLOCKED(d) || !FREE_ON(s, d, 18 * 60 + 30))) d++; return d; };
// das Bein: am nächsten Abend nach der Ansage (ev_q_inya_leg), solange es noch aussteht
const LEG_DAY = (s) => { if (!AT_STAGE(3)(s) || !DUE(s)) return null; return LEG_FROM(s, s.day + ((V(s, "q_inya_dusk_last") === s.day || s.minutes >= 21 * 60 + 30) ? 1 : 0)); };
// der Stall: ev_q_inya_hutch am Abend, wenn Inya Zeit hat; ab drei Tagen nach dem Bein ev_q_inya_hutch2 ohne Rücksicht auf ihren Plan
const RUN_DAY = (s) => { if (!AT_STAGE(4)(s)) return null; const leg = V(s, "q_inya_leg_day") || 0; let d = Math.max(s.day + (s.minutes >= 21 * 60 + 30 ? 1 : 0), leg + 1);
  while (d < 400 && (BLOCKED(d) || (d < leg + 3 && !FREE_ON(s, d, 18 * 60)))) d++; return d; };
DX.push(
  { day: NEXT_DUSK, at: "18:30", short: "Dusk feeding", title: "Bungalow three: the dusk feeding, with Inya", place: "commons_beach", known: (s) => !!NEXT_DUSK(s) },
  { day: (s) => (AT_STAGE(3, 4)(s) && (V(s, "q_inya_sheets_day") || 0) >= s.day) ? V(s, "q_inya_sheets_day") : null,
    at: (s) => SH_MON(s) ? "08:10" : "08:40", short: "Sheets day", title: "Mama's sheets round: the crate goes under your bed in bungalow seven", place: "commons_beach",
    known: (s) => AT_STAGE(3, 4)(s) && (V(s, "q_inya_sheets_day") || 0) >= s.day },
  { day: (s) => (AT_STAGE(3)(s) && NF("q_inya_dawn_done")(s) && (V(s, "q_inya_dawn_day") || 0) >= s.day) ? V(s, "q_inya_dawn_day") : null,
    at: "05:30", short: "Dawn feeding", title: "Bungalow three: the dawn feeding, with Inya", place: "commons_beach",
    known: (s) => AT_STAGE(3)(s) && NF("q_inya_dawn_done")(s) && (V(s, "q_inya_dawn_day") || 0) >= s.day },
  { day: LEG_DAY, at: "18:30", short: "The splint", title: "Bungalow three: the splint comes off, with Inya", place: "commons_beach", known: (s) => !!LEG_DAY(s) },
  { day: RUN_DAY, at: "18:00", short: "The run", title: "Behind Mama's kitchen: the rabbit moves into the old run",
    place: "commons_beach", known: AT_STAGE(4) }
);
})(defineWorld, defineScene);
