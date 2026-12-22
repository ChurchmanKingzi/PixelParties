<script>/* 71-q-dmitri.js */
// ═══════════════════════════════════════════════════════════════════════════════════════════════════
// FIGUREN-QUEST: DMITRI — „The Card at Three O'Clock“ (QUESTS.md › Dmitri; Rahmen 70-quests.js; Mond: moon.js, STORY.moon; Wetter:
// weather.js). Dmitris Stapel fehlt „the last one“, die Karte mit 3:00 in der Ecke. Rowan testet sie mit ihm um drei Uhr nachts auf
// der Veranda von Bungalow 6 (neben Rowans 7), in drei Nächten unter drei Himmeln: ohne Mond, bei halbem, bei vollem Mond.
// Bauweise wie 71-q-branden.js: Szenen q_dmitri_…, Flags/Vars q_dmitri_…, nur die Schnittstellen STORY.quest / QUEST.* / STORY.moon.
// KEIN Questlog, keine Toasts: die Nacht steht im Kalender („Dmitri, 3 a.m.“, ohne Mond), sonst erinnert Dmitri im Gespräch.
// DER MOND WIRD NICHT ANGEZEIGT (Spielgestalter 10.12.2026, moon.js; ersetzt das [NEU] „sichtbare Mondphase“ des Eintrags, OPEN O-184):
//   nur Dmitri und die Erzählung nennen ihn. Der Kalendereintrag um 03:00 macht die Nacht nebenbei klar (weather.js, trockene Fenster).
//
// ZEITFENSTER (OPEN O-185): Start abends in der Student Lounge (19:00–23:00, Dmitri laut Tagesplan dort, 91-ambient.js), nur wenn ein
//   ganzer Plan geht: dunkle Nacht (Mondlicht ≤ 3 %) in 1–9 Tagen, danach die nächste Halbmondnacht (erstes Viertel), danach die
//   nächste Vollmondnacht (Vollmond oder die abnehmende Nacht danach, Licht ≥ 97 %), keine davon an einem gesperrten Abend (BLOCK:
//   ToD, First Friday, Cup, Bucht-Sturm, Sternennacht bis zur Nacht an der Tür, Zwischenprüfungen, Night of Masks, Gale Warning,
//   Abschlusswoche; bzw. der Abend davor, weil Rowan am Tag danach müde ist). Praktisch: Start Tag 39–46 (Nächte 48, 55, 62); im
//   ersten Mondumlauf sind alle Halbmondnächte gesperrt, ab Tag 67 gilt die Ausgangssperre (README): keine Nacht nach Tag 66 (LAST_EVE). Ein „Nacht“-Tag ist der ABEND, mit dem
//   die Nacht beginnt (wie moon.js: die Nacht bis 05:00 gehört zum Vortag); die Uhr zeigt um drei den Tag danach.
//   Dmitri ist weder Wirt noch Opfer eines Wirts (70-quests.js): keine Visitor-Fassung. Akt 2 läuft im Hintergrund; was die Bibel über
//   Besuch auf seiner Veranda sagt (dmitri_secret), berührt die Quest bewusst nicht (OPEN O-186).
//
// DIE NÄCHTE (in sleep eingehängt nach dem Licht-aus, vor dem Schlafsatz „You sleep. …“; unten „sleep“):
//   Rowan schläft wie immer in Bungalow 7 ein. Ist es eine Quest-Nacht und ist Rowan wach (erstes Getränk des Tages Coffee oder Last
//   Call, drinks.js; festgehalten beim Einschlafen, Var q_dmitri_cup) oder klopft Dmitri (zweiter Versuch derselben Phase), spielt
//   q_dmitri_night um Viertel vor drei: hinüber auf die Veranda von 6 (oder liegen bleiben = verpasst). Dmitri klopft beim ersten Mal
//   NICHT („A man asleep has earned it“): ohne Getränk verschläft Rowan die Nacht. Nach dem Duell zurück ins Bett (gegen vier), der
//   Morgen kommt wie gewohnt um sieben; am Tag danach ist Rowan müde: Tagesende eine Stunde früher (window.ppLateSources −60, _tail.html;
//   Kaffee hebt es wieder auf; nicht an BLOCK-Tagen; OPEN O-187).
//   1  q_dmitri_dark (Neumond): Fassung 1, „AT THREE O'CLOCK, DEFEAT ONE THING THAT IS TIRED. NO ANSWER.“, gespielt mit drei Midnight
//      Assault als Stellvertreter (Deck academy_dmitri_dark). Frage: zu stark? Durchhalte-Duell gegen Dmitri, der sich als Prüfer den ersten Zug
//      und jede Zusatz-Action gibt: goal { survive: SURVIVE_N, foe: { extraAction: true, first: true } } (OPEN O-188). Gehalten (oder gewonnen) → „only
//      loud“, gefallen → „a door“. Danach Stufe 2.
//   2  q_dmitri_half (erstes Viertel, der halbe Mond ist um drei schon untergegangen): Fassung 2 (einmal je Partie), Rowan spielt
//      Dmitris Deck mit zwei Midnight Assault (deckOverride HALF_DECK) gegen sein normales Sleepless, goal { winBy: WINBY_X } („a clock
//      has twelve hours“). Frage: zu langsam? Danach Dmitris Einsicht: um drei schlägt niemand zu, um drei wartet man und schläft
//      vielleicht ein. Fassung 3: „AT THREE O'CLOCK THE WATCHER SLEEPS.“ und eine leere Zeile. Stufe 3.
//   3  q_dmitri_full (Vollmond): normales Duell, Rowans eigenes Deck (Skill und Getränk gelten) gegen Fassung 3 (drei Refreshing Night,
//      academy_dmitri_full). Danach schläft Dmitri mitten im Satz ein. Wahl:
//        Wache halten (q_dmitri_watched): Rowan schreibt in Dmitris Log nur Uhrzeiten, Baylee geht um halb fünf zum Hof, die Dämmerung;
//          Morgen 06:40 q_dmitri_dawn (STORY.earlyWake): „Three hours and ten minutes …“, die letzte Zeile „WHEN IT WAKES, DRAW A
//          CARD.“, die Thermoskanne. Danach bis Mittag schlafen (11:30) oder weitermachen (Tagesende zwei Stunden früher).
//        Ihn wecken (q_dmitri_woke): zwanzig Minuten; er „träumt“ die Zeile, gibt die Kanne gleich. Zurück ins Bett.
//        Decke drüber, ins Bett (q_dmitri_blanket): morgens um sieben stehen Kanne und Karte auf der Stufe von 7 (q_dmitri_step, Stufe 4).
//      Jeder Zweig endet mit QUEST.finish (Skill „Waking Hour“: wer aufwacht, bringt eine Karte mit) und dem Andenken: Gegenstand
//      „Dmitri's Thermos“ (sprites-items.js, Pockets › Bag). Danach trägt Dmitri eine neue Kanne vom Nachtmarkt, absichtlich gleich
//      verbeult („It looked like a stranger.“, Option „How's the last one?“), damit alle Thermoskannen-Zeilen anderswo gültig bleiben (O-189).
// VERFALL UND NACHHOLEN (OPEN O-187): Verpasste Nacht (verschlafen, liegen geblieben, anderswo geschlafen) → einmal die nächste passende
//   Nacht derselben Phase (1–3 Tage später; für die dunkle Nacht reicht dabei eine junge Sichel bis 10 %, die um drei längst
//   untergegangen ist: RE_COND), dann klopft Dmitri einmal (leise, „I am breaking my rules for you“). Auch die verpasst:
//   Dmitri testet die Phase allein (r = alone), es geht mit der nächsten weiter. Zwei Phasen allein oder der Vollmond allein: die Quest
//   endet still (QUEST.fail, q_dmitri_lapsed; „The moon does not wait“), der nächste Vollmond wäre einen Monat später. Sicherung: 30 Tage.
//
// GELESEN: met_dmitri, met_baylee, talk_dmitri_playtest, <id>_hollowed, memories_back_<id>, Wissen dmitri_x_one_card; Var sleep_wake
//   (45-days.js), S.drink (drinks.js); STORY.moon.*.
// NEUE FLAGS: q_dmitri_told, q_dmitri_watched, q_dmitri_tea (Wache: den Rest Tee getrunken), q_dmitri_woke, q_dmitri_blanket, q_dmitri_noon, q_dmitri_miss_told (false = Nachricht
//   ausstehend), q_dmitri_lapsed, q_dmitri_lapsed_told, q_dmitri_after_told; Vars q_dmitri_d0, q_dmitri_n1..3 (Abende der Nächte),
//   q_dmitri_knocks (so oft hat er schon geklopft), q_dmitri_try, q_dmitri_r1..3 (met|won|late|lost|alone), q_dmitri_alone, q_dmitri_seen, q_dmitri_tonight, q_dmitri_go (hinübergegangen), q_dmitri_cup,
//   q_dmitri_mday/q_dmitri_mkind (Morgen danach: vigil|step|missed|tired), q_dmitri_mst (Phase des verschlafenen Morgens), q_dmitri_miss (retry|alone), q_dmitri_tday/q_dmitri_tmin
//   (Müdigkeit), q_dmitri_fday (Ende), q_dmitri_lapsed.
// NEUE FAKTEN: data/knowledge/k79-q-dmitri.json.
// ═══════════════════════════════════════════════════════════════════════════════════════════════════
(function(world, scene){
const W = STORY.world, Q = STORY.quest;
const ID = "dmitri";
const F = (k) => (s) => !!(s.flags || {})[k], NF = (k) => (s) => !(s.flags || {})[k];
const AND = (...f) => (s) => f.every(g => g(s)), OR = (...f) => (s) => f.some(g => g(s)), NOT = (f) => (s) => !f(s);
const V = (s, k) => (s.vars || {})[k];
const AL = (id) => (typeof DATA !== "undefined" && DATA.alias && DATA.alias[id]) || undefined;
const SAY = (id, text, o) => { const st = Object.assign({ say: id, text }, o || {});
  if (!("alias" in st)) Object.defineProperty(st, "alias", { enumerable: true, configurable: true, get: () => AL(id) }); return st; };
const ME = (t) => ({ say: "rowan", text: t });
const N = (t, o) => Object.assign({ text: t }, o || {});
const OPT = (t, steps, o) => Object.assign({ text: t, steps: (t.charAt(0) === "\"" ? [ME(t)] : []).concat(steps || []) }, o || {});
const IF = (c, st) => Object.assign({}, st, { when: c });
const SET = (k, v) => ({ run: (s) => { s.vars = s.vars || {}; s.vars[k] = typeof v === "function" ? v(s) : v; }, _h: ["set", k] });
const CLOCK = (h, m) => ({ run: (s) => { s.minutes = h * 60 + (m || 0); }, _h: ["time_set"] });
const DM = (t, o) => SAY("dmitri", t, o);
const RUN = (s) => Q.running(s, ID);
const STG = (s) => Q.stage(s, ID);
const AT_STAGE = (...n) => (s) => RUN(s) && n.indexOf(STG(s)) >= 0;
const MIN = (h, m) => h * 60 + (m || 0);
const DOWOF = (d) => ((d - 1) % 7 + 7) % 7;                                  // 0 = Montag (Tag 1 ist ein Montag)
const DAYNAME = (d) => ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"][DOWOF(d)];
const NOT_HOST = (id) => (s) => { try { return !!(s.flags || {})["memories_back_" + id]
  || !(s.day >= 27 && typeof STORY.visitorHost === "function" && STORY.visitorHost(s) === id); } catch (e) { return true; } };
const UP = (id) => (s) => !(s.flags || {})[id + "_hollowed"] && NOT_HOST(id)(s);
const ML = (id) => (s) => !!(s.flags || {})["met_" + id];
const PLACE = (id, s) => { try { const P = STORY.talkHelp && STORY.talkHelp.place; return P ? P(id, s) : null; } catch (e) { return null; } };
// Rowan heißt in Dmitris Log „seven“; als Anrede erst ab Friend (Profil)
const SEVEN = (s) => typeof BONDV === "function" && BONDV(ID, 2)(s);

// ═══════════════ Mond und Nächte ═══════════════
// moon.js läuft nach dieser Datei: nur in Funktionen abfragen
const MO = () => (typeof STORY !== "undefined" && STORY.moon) || null;
const DARK = (d) => { const m = MO(); return !!m && m.light(d) <= 0.03; };
const HALF = (d) => { const m = MO(); return !!m && m.phase(d) === "first_quarter"; };
const FULL = (d) => { const m = MO(); return !!m && (m.isFull(d) || (m.light(d) >= 0.97 && !m.waxing(d))); };
const COND = { 1: DARK, 2: HALF, 3: FULL };
// Nachholnacht: um drei ist auch eine junge Sichel (≤ 10 %) längst untergegangen, „no moon, or none worth the name“
const DARK_RE = (d) => { const m = MO(); return !!m && m.light(d) <= 0.10 && (m.waxing(d) || m.isNew(d)); };
const RE_COND = { 1: DARK_RE, 2: HALF, 3: FULL };
// Abende ohne Quest-Nacht: an diesen Abenden oder am Tag danach ist schon etwas Großes (Liste im Kopf)
const BLOCK = new Set([2, 3, 11, 12, 18, 19, 22, 23, 24, 25, 26, 27, 46, 47, 53, 54, 60, 102, 103, 104, 105]);
const START_BLOCK = new Set([12, 19, 23, 26, 27, 47]);
const LAST_EVE = 66;                                                         // Ausgangssperre ab Tag 67 (README, feste Fakten)
const OK_EVE = (d) => d >= 8 && d <= LAST_EVE && !BLOCK.has(d);
const FIND = (cond, from, to) => { for (let d = from; d <= to; d++) if (OK_EVE(d) && cond(d)) return d; return null; };
const PLAN = (day) => { const n1 = FIND(DARK, day + 1, day + 9); if (!n1) return null;
  const n2 = FIND(HALF, n1 + 1, n1 + 12); if (!n2) return null; const n3 = FIND(FULL, n2 + 1, n2 + 12); return n3 ? [n1, n2, n3] : null; };
const START_OK = (s) => !START_BLOCK.has(s.day) && UP(ID)(s) && !!PLAN(s.day);
const NN = (s) => V(s, "q_dmitri_n" + STG(s)) || 0;                      // Abend der nächsten Nacht (Stufe 1–3)
const GO = (s) => V(s, "q_dmitri_go") === 1;
const KNOCK = (s) => (V(s, "q_dmitri_try") || 0) >= 1;
const KNOCKED = (s) => (V(s, "q_dmitri_knocks") || 0) >= 1;   // er hat in einer früheren Nacht schon geklopft
const CUP = (id) => (s) => V(s, "q_dmitri_cup") === id;
const AWAKE = (s) => !!V(s, "q_dmitri_cup");
const TONIGHT = (s) => Math.min(3, Math.max(1, Number(V(s, "q_dmitri_tonight")) || 1));   // Stufe der laufenden Nacht
// „Saturday night“ (Abend der Nacht) aus Sicht von heute
const WHEN = (s, n) => { const today = s.minutes < 330 ? s.day - 1 : s.day;
  if (n === today) return "Tonight"; if (n === today + 1) return "Tomorrow night";
  return DAYNAME(n) + " night" + (n - today >= 7 ? ", not this one, the next" : ""); };
const WHEN_N = (s) => WHEN(s, NN(s));
// Ergebnis der Nacht n
const R_ = (n) => (s) => V(s, "q_dmitri_r" + n) || "";
const IS = (n, ...r) => (s) => r.indexOf(R_(n)(s)) >= 0;
// io.lastDuel → met (Ziel erreicht, ohne Sieg) | won (gewonnen) | late (Zeit um, goal_missed) | lost (alles andere)
const RESULT = (n, duel) => ({ run: (s, io) => {
  const d = io && io.lastDuel, ok = !!d && d.duel === duel;
  const r = ok && d.won && d.goalMet !== false ? "won" : ok && d.goalMet ? "met" : ok && !d.error && /goal_missed/.test(String(d.reason || "")) ? "late" : "lost";
  s.vars["q_dmitri_r" + n] = r;
}, _h: ["set", "q_dmitri_r" + n] });
const TIRED = (min) => ({ run: (s) => { s.vars.q_dmitri_tday = s.day; s.vars.q_dmitri_tmin = min; }, _h: ["set", "q_dmitri_tday"] });
const MORNING = (kind) => ({ run: (s) => { s.vars.q_dmitri_mday = s.day; s.vars.q_dmitri_mkind = kind; }, _h: ["set", "q_dmitri_mday"] });
const IS_MORNING = (kind) => (s) => RUN(s) || Q.done(s, ID) ? V(s, "q_dmitri_mday") === s.day && V(s, "q_dmitri_mkind") === kind : false;

// Ziele (eigene Züge). Gemessen 14.12.2026 CPU gegen CPU (PP_TRAIN; Zug = Zählung des Spiels, beide Seiten; Zielregeln kennt das Training nicht):
//   Fassung 1 (academy_dmitri_dark) gegen Gather That Storm! (Rowans Startdeck): 0 von 6, Partien 6–14 Züge; Sleepless selbst ebenso
//     0 von 24 (6–17 Züge). In CPU-Hand ist Dmitris Deck schwach: ohne Zusatzregel wäre das Durchhalten geschenkt, darum die
//     Zusatz-Action (foe.extraAction) und der Anzug (foe.first). Gegenlesen 14.12.2026: Fassung 1 MIT Zusatz-Action in jeder Action
//     Phase (Engine-Regel per Preload auf Dmitris Seite) gegen Gather That Storm!: wieder 0 von 16, Partien 7–17 Spielzüge (Median 9).
//     Das Durchhalten ist also leicht; meist gewinnt Rowan vor dem siebten Zug („won“ ist erzählt). SURVIVE_N = 6 bleibt (OPEN O-188).
//   Fassung 2 als Spiegel (academy_dmitri_dark gegen Sleepless, 24 Partien): 13:11, Siege bis Spielzug 24 (≈ 12. eigener Zug) 5 von 24,
//     Median der Partien ~27 Spielzüge, sieben endeten durch leeres Deck. Ein Mensch spielt das Deck zielstrebiger als die CPU; „too
//     slow“ ist ein erzählter Ausgang wie jeder andere. WINBY_X = 12 („a clock has twelve hours“).
const SURVIVE_N = 6, WINBY_X = 12;
const ORDN = (n) => ["zeroth", "first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth", "ninth", "tenth"][n] || String(n);

// ═══════════════ Anmelden ═══════════════
Q.def(ID, {
  title: "The Card at Three O'Clock",
  start: "q_dmitri_start",
  window: START_OK,
  cheat: (s) => {
    if (s.day < 39) s.day = 39;
    while (!START_OK(s) && s.day < 80) s.day++;
    s.minutes = MIN(20);
    s.flags = s.flags || {}; s.vars = s.vars || {};
    s.flags.met_dmitri = true;
  }
});

// ═══════════════ Die Decks ═══════════════
// Fassung 2 in Rowans Hand: Dmitris Sleepless (public/campaign/decks/academy_dmitri.txt) mit zwei Midnight Assault für zwei Heavy Hit.
// Format wie S.deck (Abilities im Hauptdeck). Fassung 1 und 3 spielt Dmitri: academy/data/decks/dmitri_dark.txt, dmitri_full.txt.
const HALF_DECK = { name: "Sleepless, Half Moon", heroes: ["Tsu'Ki, the Lunatic Princess", "Shu'Chaku, the Blood Moon Projection", "Fern, the Ship Slave"],
  main: { "Adventurousness": 3, "Cool Repair": 3, "Fighting": 3, "Golden Ankh": 2, "Heal": 3, "Heavy Hit": 1, "Lunar Eclipse": 3,
    "Lunatic Cycle - Crescent Moon": 3, "Lunatic Cycle - Full Moon": 3, "Lunatic Cycle - Gibbous Moon": 3, "Lunatic Cycle - Half Moon": 3,
    "Lunatic Cycle - New Moon": 4, "Lunatic Golem": 3, "Lunatic Hawk": 3, "Magic Arts": 2, "Midnight Assault": 2, "Play Money": 3,
    "Quick Attack": 3, "Support Magic": 2, "Treasure Chest": 4, "Wealth": 4 },
  potions: {} };
const LINES = {
  dark: { greeting: "Three o'clock, and two Actions a turn on my side. Stand until your " + ORDN(SURVIVE_N + 1) + " turn, Rowan. That is the whole test.",
    victory: "Tired, and then gone. It is a door. I will write that down.", defeat: "You are still standing. Then it is only a card. Good.",
    heroKilled: "One of mine is asleep. Fair." },
  half: { greeting: "Your hands, my card. Twelve turns: one clock. Close it before the clock runs out.",
    victory: "Mine won without it. That is information too.", defeat: "It closes. It does the thing.",
    heroKilled: "There. That is what it is for." },
  full: { greeting: "No rules of mine tonight. Full moon. Play me the way you really play.",
    victory: "The moon was up. It usually helps.", defeat: "Good. It lost properly. A card should be able to lose properly.",
    heroKilled: "Asleep. It wakes up later. That is the point of it." }
};

// ═══════════════ Start (Student Lounge, abends) ═══════════════
scene("q_dmitri_start", {
  background: "student_lounge",
  steps: [
    QUEST.begin(ID), QUEST.stage(ID, 1),
    { run: (s) => { const p = PLAN(s.day) || [s.day + 1, s.day + 8, s.day + 15]; const v = s.vars;
      v.q_dmitri_d0 = s.day; v.q_dmitri_n1 = p[0]; v.q_dmitri_n2 = p[1]; v.q_dmitri_n3 = p[2]; v.q_dmitri_try = 0; v.q_dmitri_alone = 0; },
      _h: ["set", "q_dmitri_n1"] },
    { show: "dmitri" },
    N("Dmitri has the good chair by the lounge window, the blanket over his knees and his brick of index cards in his lap. Tonight the rubber band is round his wrist instead. He is dealing the cards out onto the blanket one at a time, face up, like a man laying out a game of patience."),
    N("Every card has a minute penciled in its corner. All but one. In that one's corner there is only 3:00, and the title has been written and crossed out so many times that the middle of the card has gone soft."),
    DM("\"The last one.\" He doesn't look up. \"You have seen it. It is still wrong.\"", { when: (s) => KNOWS(s, "dmitri_x_one_card") }),
    DM("\"The last one.\" He doesn't look up. \"Every week I make it again, and every week it is wrong, and I throw it away.\"", { when: (s) => !KNOWS(s, "dmitri_x_one_card") }),
    LEARN("dmitri_x_one_card"),
    DM("\"It is meant for three o'clock. It is the card that happens at three. And I have only ever tested it against myself, who is a poor opponent. He always knows what I am going to do.\""),
    DM("\"Some weeks ago you said you could be awake at three.\" His thumb finds the 3:00 in the corner. \"I wrote it down. I write everything down.\"", { when: F("talk_dmitri_playtest") }),
    DM("\"I need somebody who is awake at three and will tell me the truth.\" His thumb finds the 3:00 in the corner. \"That is a short list. On this island it is one name long, and it is mine.\"", { when: NF("talk_dmitri_playtest") }),
    { choice: [
      OPT("\"Three in the morning? Really?\"", [DM("\"It is the only time it is for. A card about three o'clock, tested at teatime, would lie to me.\"")]),
      OPT("\"What does it do?\"", [DM("\"Tonight, nothing. On the night, something.\" He turns it face down. \"Ask me then. It may have changed its mind.\"")]),
      OPT("\"Count me in.\"", [N("He looks at you for a while, as if checking the offer for a catch. Then he puts the card back on top of the brick and the rubber band round all of it, which seems to be his way of shaking hands."),
        AFF("dmitri", 1, "Said yes to three o'clock")])
    ] },
    DM("\"Three nights. Not in a row; I am not a monster.\" He taps the brick three times. \"One with no moon. One with half. One with all of it.\""),
    DM("\"My deck counts the moon: new, half, full. So does every card I put in it. A card tested under one sky only learns one sky.\""),
    LEARN("dmitri_like_6"),
    { choice: [
      OPT("\"You know the moon's calendar by heart?\"", [DM("\"I know where it is at three o'clock. At three o'clock it is usually the only other one up.\"")]),
      OPT("\"Fair enough.\"", [DM("\"It is more than fair. It is astronomy.\"")])
    ] },
    DM((s) => "\"" + WHEN(s, V(s, "q_dmitri_n1")) + ". There is no moon then, or none worth the name. Three o'clock, on my porch.\""),
    DM("\"I do not knock on shutters. A man who is asleep has earned it.\" He holds up one finger. \"So be awake. A coffee that day, from Café Cantrip: before anything else you drink. After the first cup the body stops listening. Or the Mulligan's Last Call, if you trust a drink with that name.\""),
    { choice: [
      OPT("\"And if I fall asleep anyway?\"", [DM("\"Then you sleep, and I play both sides, and both of me lose. It has happened before.\"")]),
      OPT("\"I'll be awake.\"", [DM("\"Good. Then the second cup is not a waste of tea.\""), AFF("dmitri", 1, "Promised to be awake at three")])
    ] },
    NOTE("dmitri", "Has one card he can never get right, 'the last one', with 3:00 in its corner. You are to test it with him at three in the morning on his porch, three nights: no moon, half a moon, full moon. He won't knock: drink a coffee that day."),
    { flag: "q_dmitri_told" },
    { talk: true, time: 3 }
  ]
});

// ═══════════════ Die Nacht (aus sleep, siehe unten) ═══════════════
// Uhr auf 02:45 des Aufwach-Tags (vars.sleep_wake); wer die Nacht beginnt, merkt sich Stufe und Abend (danach weiß sleep, was war)
scene("q_dmitri_night", {
  background: "commons_room",
  steps: [
    { run: (s) => { const v = s.vars; v.q_dmitri_seen = NN(s); v.q_dmitri_tonight = STG(s); v.q_dmitri_go = 0; s.day = v.sleep_wake || s.day; s.minutes = MIN(2, 45); }, _h: ["time_set"] },
    { fx: "fadein", ms: 600 },
    // wach: Kaffee oder Last Call (drinks.js), beim Einschlafen festgehalten
    // jede Nacht eigener Text (Stufe der Nacht: q_dmitri_tonight)
    N((s) => ["", "The coffee from Café Cantrip is still doing what it was bought for. You lie on your back with your eyes open and listen to the fan count its turns.",
      "The coffee has kept its word. You lie in the dark and listen to the surf take a breath under the stilts, let it go, and take another.",
      "The coffee is still awake, even if the rest of you isn't sure. The room is silver at the edges tonight; something outside is very bright."][TONIGHT(s)], { when: CUP("coffee") }),
    N((s) => ["", "The Last Call from the Mulligan is still doing its quiet work. You aren't tired, exactly. You are only lying very still with your eyes open.",
      "Whatever the Mulligan puts in a Last Call, it is still in you. You lie very still and listen to the surf take a breath under the stilts, and let it go.",
      "The Last Call is still doing its quiet work. The room is silver at the edges tonight; something outside is very bright."][TONIGHT(s)], { when: CUP("last_call") }),
    N((s) => ["", "At a quarter to three a small lamp comes on next door. Through the gap in the shutters it lays one thin gold line across the floor.",
      "At a quarter to three the lamp next door comes on. Its gold line crosses the floor and stops, very precisely, at the foot of your bed.",
      "At a quarter to three the lamp comes on next door, though tonight it hardly needs to. The moon has already laid the stripes of the shutters across the floor, and the gold line lies down among them."][TONIGHT(s)], { when: AWAKE }),
    // Zugesagt hat er das Klopfen nur im Gespräch über die verpasste Nacht (q_dmitri_miss_told, OPTS unten)
    N("A moment later, very softly, one knock on the shutter. He said he would. Once.", { when: AND(AWAKE, KNOCK, F("q_dmitri_miss_told")) }),
    N("A moment later, very softly, two knocks on the shutter. He said he wouldn't. He has decided you are owed one.", { when: AND(AWAKE, KNOCK, NF("q_dmitri_miss_told")) }),
    // geweckt: zweiter Versuch derselben Phase
    // jede Klopfnacht ihr eigener Text (Phase der Nacht)
    N((s) => ["", "Two knocks on the shutter, very soft. Then a third, softer still, as if apologizing for the first two.",
      "Three knocks on the shutter, evenly spaced, like somebody who has been practicing on the doorframe.",
      "Knocks on the shutter, very soft. The room is so bright with moonlight that you can see the shadow of a hand on the slats."][TONIGHT(s)], { when: NOT(AWAKE) }),
    N((s) => ["", "You surface slowly. Outside, somebody is standing in the dark with a lamp held low so that it won't shine in.",
      "You surface slowly. Outside, the lamp is held low again, turned carefully away from the window.",
      "You surface slowly. Outside, somebody is standing in the full moon with a lamp he doesn't need."][TONIGHT(s)], { when: NOT(AWAKE) }),
    // was er sagt, richtet sich danach, ob er schon einmal geklopft hat (vars.q_dmitri_knocks) und was er zugesagt hatte
    DM((s) => "\"Rowan.\" Barely louder than the surf. " + (TONIGHT(s) === 3
        ? (KNOCKED(s) ? "\"Full moon. For this one I would have knocked anyway.\"" : "\"Full moon. I would not knock for anything less.\"")
      : KNOCKED(s) ? "\"It is me again, breaking the same rule. It gets easier every time, which worries me.\""
      : F("q_dmitri_miss_told")(s) ? "\"I said I would knock once. That was three times. I am breaking my rules for you.\""
      : "\"I said I do not knock. That was three times. I am breaking my rules for you.\""), { when: NOT(AWAKE) }),
    { when: KNOCK, ...SET("q_dmitri_knocks", (s) => (V(s, "q_dmitri_knocks") || 0) + 1) },
    { choice: [
      OPT("Get up and go next door.", [
        N((s) => ["", "You find yesterday's shirt by feel and ease the door so it doesn't stick. It sticks anyway, and then gives.",
          "You find your shoes by feel and carry them. This time you lift the door of seven on its hinges, and it opens without a sound.",
          "You don't need to feel for anything tonight; the room is light enough to read by. The door sticks, gives, and lets you out into the silver."][TONIGHT(s)]),
        SET("q_dmitri_go", 1)]),
      OPT("Stay in bed.", [
        N("You stay where you are. After a while the gold line on the floor goes out, and then comes back on, smaller, as if somebody next door has turned the lamp away from your window."),
        SET("q_dmitri_go", 0)], { when: AWAKE }),
      OPT("Pull the pillow over your head.", [
        N("You pull the pillow over your head. There are no more knocks. The lamp goes away along the boards, slowly, as if it has all the time in the world, which at three in the morning it has."),
        SET("q_dmitri_go", 0)], { when: NOT(AWAKE) })
    ] },
    { when: (s) => GO(s) && V(s, "q_dmitri_tonight") === 1, scene: "q_dmitri_dark" },
    { when: (s) => GO(s) && V(s, "q_dmitri_tonight") === 2, scene: "q_dmitri_half" },
    { when: (s) => GO(s) && V(s, "q_dmitri_tonight") === 3, scene: "q_dmitri_full" },
    { fx: "fadeout", ms: 700 }
  ]
});

// Gemeinsamer Anfang auf der Veranda
const PORCH = [
  { bg: "commons_beach" },
  { sfx: "footstep" },
  { show: "dmitri" },
  N((s) => ["", "Dmitri sits under the little lamp over the step with the blanket round his shoulders and a deck in his lap, cut and squared. The second cup is already poured. It is the lid of the thermos.",
    "Dmitri is in his chair under the little lamp, the deck already squared on the step beside him. He fills the lid of the thermos and hands it over without looking up. The tea is black and sweet and very nearly solid.",
    "Dmitri doesn't need the little lamp tonight, but it is on anyway, out of habit. The blanket is round his shoulders, the deck is on the step, and the lid of the thermos is poured and waiting."][TONIGHT(s)], { when: AWAKE }),
  N("Dmitri goes back to his chair under the little lamp and pulls the blanket round his shoulders. He unscrews the lid of the thermos, fills it, and holds it out without a word. The tea is black and sweet, and halfway down it you are awake.", { when: NOT(AWAKE) })
];
const BACK_TO_BED = (t) => [
  { bg: "commons_room" },
  { sfx: "footstep" },
  N(t),
  TIRED(-60)
];

// ═══════════════ 1 · Kein Mond (Fassung 1) ═══════════════
scene("q_dmitri_dark", {
  background: "commons_beach",
  steps: [
    ...PORCH,
    N("The row is black from end to end. There is no moon at all tonight. The stars have the sky to themselves and have come right down to the sea to use it."),
    DM("\"This is the darkest the night gets.\" He doesn't sound sorry about it. \"The card is for the darkest part of it.\""),
    N("He lays the index card on the step between you. In the corner, 3:00. Under the crossed-out titles, in small careful capitals: AT THREE O'CLOCK, DEFEAT ONE THING THAT IS TIRED. NO ANSWER."),
    DM("\"Tired is any Creature, or a Hero with a hundred and fifty left, or less. And your side does not get to answer.\""),
    N("He fans out the deck: three copies of Midnight Assault, each with a slip of paper in its sleeve that says 3:00."),
    DM("\"It is not printed, so it is played by a stand-in. The stand-in is close enough to lie with.\""),
    LEARN("dmitri_x_three_oclock_card"),
    DM((s) => "\"Tonight's question is whether it is too strong. So I give my side every advantage: the first turn, and two Actions, every turn. If you are still standing when your " + ORDN(SURVIVE_N + 1) + " turn begins, it is not broken.\" He squares the deck. \"Only loud.\""),
    { choice: [
      OPT("\"Two Actions a turn? That's cheating.\"", [DM("\"It is testing. Cheating is when one of us does not know.\"")]),
      OPT("\"And if I'm not standing?\"", [DM("\"Then it is a door that slams, and I throw it away, and it is next week again.\"")]),
      OPT("Shuffle up.", [N("You shuffle up. The cards are cold from the night air and the boards are colder.")])
    ] },
    { duel: "q_dmitri_dark", opponent: "dmitri", opponentName: "Dmitri Volkov", deckId: "dmitri_dark",
      goal: { survive: SURVIVE_N, foe: { extraAction: true, first: true } }, lines: LINES.dark, mustWin: false },
    RESULT(1, "q_dmitri_dark"),
    CLOCK(3, 40),
    // ── gestanden ──
    DM("\"Still standing.\" He turns the card over and writes on the back, small. \"Then it can be answered by standing up. That makes it a card. A loud one.\"", { when: IS(1, "met") }),
    DM("\"You did not only stand. You won.\" He looks at the card with mild betrayal. \"With two Actions a turn against you. Then it is not even loud.\"", { when: IS(1, "won") }),
    // ── gefallen ──
    DM("\"Tired, and then gone.\" He writes on the back, small. \"It is a door. You cannot play against a door. You can only stand in front of it until it shuts.\"", { when: IS(1, "lost", "late") }),
    { when: IS(1, "lost", "late"), choice: [
      OPT("\"It was the two Actions, not the card.\"", [DM("\"Partly.\" He is too honest to take the way out. \"But I watched where it landed. It landed where you had nothing left to stand on.\""), AFF("dmitri", 1, "Defended the card")]),
      OPT("\"It's too strong.\"", [DM("\"Yes.\" Relieved, almost. \"Say it again in daylight and I will believe you twice.\"")])
    ] },
    DM("\"It wants to be held, not thrown.\" He puts the slips back in their sleeves, one by one. \"Next time, half a moon, and the other question. Whether it is too slow in somebody else's hands. In yours.\""),
    QUEST.stage(ID, 2), SET("q_dmitri_try", 0),
    DM((s) => "\"" + WHEN(s, V(s, "q_dmitri_n2")) + ". By three the half moon has gone down. Coffee again.\""),
    NOTE("dmitri", "Played the first version of his three o'clock card against you with no moon in the sky. Next: half a moon, and you play it yourself."),
    AFF("dmitri", 2, "Came out at three"),
    ...BACK_TO_BED("You go back across the boards to seven and lie down in your clothes. Next door the gold line of the lamp stays on. It's nearly four, and he is writing.")
  ]
});

// ═══════════════ 2 · Halber Mond (Fassung 2) ═══════════════
scene("q_dmitri_half", {
  background: "commons_beach",
  steps: [
    ...PORCH,
    DM("\"There was half a moon tonight. It went down behind the headland just after midnight. I watched it go; somebody should.\""),
    DM("\"Last time I tested it alone. Both of me lost, which proves nothing about the card and a great deal about me.\"", { when: IS(1, "alone") }),
    N("The card on the step has a new title, crossed out, and new words under it in the same careful capitals: ONCE PER GAME, AT THREE O'CLOCK: DEFEAT ONE THING THAT IS TIRED."),
    DM("\"Once per game now. And two copies in the deck, not three.\" He pushes the deck across the step to you. \"Tonight it is yours. You play my deck with the card in it. I play my deck without.\""),
    DM("\"The question is whether my deck is too slow to ever make the card matter. Twelve turns.\" He holds up both hands, counts ten fingers, looks for the other two, and gives up. \"A clock has twelve hours on it. The card should not need more than one clock.\""),
    { choice: [
      OPT("\"Your deck doesn't do anything for four turns.\"", [DM("\"Yes. It waits. Then it does everything.\" A tilt of the head. \"Tonight we find out if everything comes before twelve.\"")]),
      OPT("\"What if I'm bad with it?\"", [DM("\"Then I learn that a stranger cannot hold it. That is worth knowing too. Most people who play it will be strangers.\"")]),
      OPT("Cut the deck.", [N("You cut the deck. His cards are worn soft at the corners, the way his stand-in slips are worn soft in the middle.")])
    ] },
    { duel: "q_dmitri_half", opponent: "dmitri", opponentName: "Dmitri Volkov", deckOverride: HALF_DECK,
      goal: { winBy: WINBY_X }, lines: LINES.half, mustWin: false },
    RESULT(2, "q_dmitri_half"),
    CLOCK(3, 45),
    // ── geschlossen ──
    DM("\"It does the thing.\" He takes the card back and turns it over, as if the back might have changed too. \"Even in somebody else's hands, it closes a game.\"", { when: IS(2, "won", "met") }),
    // ── zu langsam ──
    DM("\"Twelve, and my side still has its Heroes.\" He doesn't sound disappointed. He sounds like a man reading a thermometer. \"It waits for three o'clock, and three o'clock comes too late.\"", { when: IS(2, "late") }),
    // ── verloren ──
    DM("\"Mine won.\" He looks at his own deck as if it had spoken out of turn. \"Mine does not even have the card in it.\"", { when: IS(2, "lost") }),
    N("He doesn't write anything this time. He sits with the card on his knee and his thumb on the lid of the thermos, and looks along the row at the dark bungalows, one after the other, as if counting them in."),
    DM("\"I have been writing a card about three o'clock as if three o'clock were a time for hitting people.\" Quietly. \"It is not. Nobody hits anybody at three. At three you are the only one awake, and you are waiting. And if you are lucky, you fall asleep.\""),
    { choice: [
      OPT("\"So make it about that.\"", [DM("\"Yes.\" He is already writing. \"Yes. That.\""), AFF("dmitri", 1, "Said to write the real three o'clock")]),
      OPT("\"Are you lucky? Ever?\"", [DM("\"Not often.\" He doesn't elaborate. He starts to write instead.")]),
      OPT("Say nothing.", [N("You say nothing. After a while he starts to write, as if the quiet had been the answer.")])
    ] },
    N("He crosses out everything on the card except the 3:00. Under it he writes: AT THREE O'CLOCK THE WATCHER SLEEPS. Under that he rules a line, and leaves it empty."),
    DM("\"And something should happen when it wakes.\" He taps the empty line with the pencil. \"I do not know what. That is the line I cannot write.\""),
    LEARN("dmitri_x_watcher_sleeps"),
    QUEST.stage(ID, 3), SET("q_dmitri_try", 0),
    DM((s) => "\"" + WHEN(s, V(s, "q_dmitri_n3")) + ". Full moon. Up all night, the whole sky lit.\" Almost fondly: \"The only one who keeps my hours.\""),
    NOTE("dmitri", "Under half a moon you played his three o'clock card yourself. Now he has turned it round: 'At three o'clock the watcher sleeps.' One line is still empty. Next: the full moon."),
    AFF("dmitri", 2, "Came out at three again"),
    ...BACK_TO_BED("You go back to seven. The lamp next door stays on for a long time, and then, for the first time you can remember, it goes out before the sky gets light.")
  ]
});

// ═══════════════ 3 · Vollmond (Fassung 3) und der Schlaf ═══════════════
scene("q_dmitri_full", {
  background: "commons_beach",
  steps: [
    ...PORCH,
    N("Tonight the row has a second lamp. The full moon stands over the cove, so bright that every bungalow throws its own shadow on the sand, and the sea has a white road laid across it all the way to the reef."),
    DM("\"Last time I tested it alone.\" He says it to the moon. \"So did the moon.\"", { when: IS(2, "alone") }),
    N("The card on the step reads: AT THREE O'CLOCK THE WATCHER SLEEPS. Under that, smaller: HEAL ONE OF YOUR HEROES. IT SLEEPS A TURN. The line below is still empty."),
    DM("\"Its stand-in is Refreshing Night. Heal a Hero, and it is Stunned for a turn.\" He holds up a finger. \"Not Stunned. Asleep. The game does not know the difference. I do.\""),
    DM("\"Tonight, no rules of mine. Your own deck, the way you really play it, against the card the way it really is.\""),
    { choice: [
      OPT("\"Deal.\"", []),
      OPT("\"You look tired.\"", [DM("\"I do not get tired.\" Mildly. \"I get later.\"")]),
      OPT("\"Good moon for it.\"", [DM("\"It is the best one.\" He doesn't look up from shuffling. \"It came out for this. I asked.\"")])
    ] },
    { duel: "q_dmitri_full", opponent: "dmitri", opponentName: "Dmitri Volkov", deckId: "dmitri_full", lines: LINES.full, mustWin: false },
    RESULT(3, "q_dmitri_full"),
    CLOCK(3, 25),
    DM("\"You won.\" He gathers in his Heroes, the one that slept last. \"It lost properly. A card should be able to lose properly, or it is not a card, it is a wish.\"", { when: IS(3, "won") }),
    DM("\"I won.\" He sounds faintly surprised. \"It woke up at the right moment. Every time.\"", { when: IS(3, "lost") }),
    N("He takes the card on his knee and holds the pencil over the empty line. The moon has moved a little to the west. The surf breathes under the stilts. You wait."),
    DM("\"When it wakes,\" he says, slowly, \"it—\""),
    N("He doesn't finish. His head goes back against the post of the porch. The pencil rolls along the boards and stops against your foot."),
    N("Dmitri Volkov is asleep."),
    CLOCK(3, 30),
    { choice: [
      OPT("Keep watch.", [{ flag: "q_dmitri_watched" }], { hint: "Kind" }),
      OPT("Wake him.", [{ flag: "q_dmitri_woke" }]),
      OPT("Pull the blanket up over him and go to bed.", [{ flag: "q_dmitri_blanket" }])
    ] },
    { when: F("q_dmitri_woke"), jump: "woke" },
    { when: F("q_dmitri_blanket"), jump: "blanket" },
    // ── Wache ── (Dmitri schläft stumm im Stuhl: sichtbar bis zum Morgen)
    { show: "dmitri", for: 14 },
    N("You take the notebook off his knee before it can slide, and the pencil from beside your foot. The last page is half full: times down the left side, a word or two after each. No names."),
    N("You write: 03:30. SIX, ASLEEP."),
    // Die Wache erzählt einen klaren Morgen bis nach dem Aufwachen um 06:40 (weather.js: gebucht wie natürliches Wetter)
    { run: (s) => { try { if (STORY.weather && STORY.weather.book) STORY.weather.book(s, s.day, 3, 9, "clear"); } catch (e) {} }, _h: ["set", "wx_book"] },
    CLOCK(4, 0),
    N("Four o'clock. The tide turns; you can hear it change its mind under the stilts. The moon has gone over to the west, and every shadow on the row has moved one place along."),
    N("You write: 04:00. TIDE."),
    IF(AND(ML("baylee"), UP("baylee")), CLOCK(4, 30)),
    IF(AND(ML("baylee"), UP("baylee")), { show: "baylee", for: 2 }),
    N("At half past four the door of seven opens and Baylee comes out with his boots in his hand, the way he does every morning. He looks at the porch: at Dmitri asleep in his chair, at you with the notebook. He doesn't ask. He nods once, sits on the bottom step to put his boots on, and goes off along the boardwalk toward bungalow 1, where Mama's kitchen light has just come on.", { when: AND(ML("baylee"), UP("baylee")) }),
    N("You write: 04:30. SEVEN, OUT. You leave out the nod.", { when: AND(ML("baylee"), UP("baylee")) }),
    { exit: "baylee" },
    CLOCK(5, 10),
    N("Somewhere after five the night gets heavy. Your eyes close on their own, once, and open again with a jolt, and the notebook has slid halfway off your knee.", { when: NOT(AWAKE) }),
    N("Somewhere after five the coffee runs out. Your eyes close on their own, once, and open again with a jolt, and the notebook has slid halfway off your knee.", { when: CUP("coffee") }),
    N("Somewhere after five the Last Call runs out of whatever it had. Your eyes close on their own, once, and open again with a jolt, and the notebook has slid halfway off your knee.", { when: CUP("last_call") }),
    { choice: [
      OPT("Pour the last of the tea.", [N("You unscrew the lid and pour the last of the tea out of his thermos. It's cold now, and stronger than ever, and it does its work."), { flag: "q_dmitri_tea" }]),
      OPT("Get up and walk to the end of the porch and back.", [N("You walk to the end of the porch and back, very quietly, four times. The boards don't creak. They know whose porch this is.")])
    ] },
    CLOCK(5, 52),
    N("Away to the east the sky goes from black to blue to the gray of a pigeon's wing. Over the headland the moon gets small and pale and lets itself down into the sea. The first gull says something rude about all of it."),
    N("You write: 05:52. MORNING."),
    N("Dmitri sleeps through all of it, his mouth a little open and one hand still on the lid of the thermos."),
    MORNING("vigil"),
    { jump: "end" },
    // ── geweckt ──
    { label: "woke" },
    N("You put a hand on his shoulder. He wakes at once, the way people do who never sleep deeply, and looks at the moon first and then at you."),
    DM("\"How long?\""),
    { choice: [
      OPT("\"Twenty minutes.\"", [DM("\"Twenty minutes.\" He takes the notebook back and writes it down: a time, and then, after some thought, a second time. \"With a witness. Nobody will believe it.\"")]),
      OPT("\"Long enough to dream something.\"", [DM("\"Yes.\" He sounds surprised. \"Yes, I think I did.\"")])
    ] },
    N("He looks down at the card on his knee. Then he picks up the pencil and writes on the empty line without stopping: WHEN IT WAKES, DRAW A CARD."),
    DM("\"I dreamed it.\" He holds the card out at arm's length. \"Somebody who wakes up should bring something back with them. Otherwise, what was the sleep for?\""),
    LEARN("dmitri_x_last_line"),
    N("He unscrews the lid of the thermos, finds it empty, and screws it on again. Then he holds the whole thing out to you."),
    DM("\"Take it. Walk home with something in your hands.\" When you hesitate: \"The next time somebody falls asleep on a porch, somebody else should have the tea. I have the lounge kettle and a bad character. I will survive.\""),
    { show: "dmitri", for: 3 },
    { choice: [
      OPT("\"Thank you.\"", [N("You take it. There's a dent in the side exactly where your thumb wants to go.")]),
      OPT("\"I'll bring it back full.\"", [DM("\"Do that.\" Almost a smile. \"Then it will be your thermos, with my tea in it. That is the best kind.\""), N("You take it. It's a good deal lighter than it looks.")])
    ] },
    { item: "Dmitri's Thermos" },
    LEARN("dmitri_x_gave_thermos"),
    NOTE("dmitri", "On the full-moon night he fell asleep on his porch after your game. You woke him after twenty minutes; he had dreamed the last line of his card: 'When it wakes, draw a card.' He gave you his thermos."),
    AFF("dmitri", 3, "Woke me after twenty minutes"),
    SET("q_dmitri_fday", (s) => s.day),
    QUEST.finish(ID),
    ...BACK_TO_BED("You carry the thermos the twenty steps back to seven. Behind you the lamp stays on, and the pencil goes on scratching for a while, and then stops."),
    { jump: "end" },
    // ── Decke, ins Bett ──
    { label: "blanket" },
    { show: "dmitri", for: 2 },
    N("You pull his blanket up from his shoulders to his chin. He doesn't stir. You turn the little lamp over the step away from his face, which seems like the least you can do, and go back to seven."),
    QUEST.stage(ID, 4),
    MORNING("step"),
    ...BACK_TO_BED("You lie down in your clothes. Through the shutters the porch of six is a dark square with a blanket in it, and a moon over it, keeping watch for a change."),
    { label: "end" }
  ]
});

// ═══════════════ Morgen: nach der Wache (06:40, STORY.earlyWake) ═══════════════
scene("q_dmitri_dawn", {
  background: "commons_beach",
  steps: [
    { show: "dmitri" },
    { run: (s) => { if (s.minutes < MIN(6, 40)) s.minutes = MIN(6, 40); }, _h: ["time_set"] },   // nie vor der Weckzeit (z. B. Wecker aus 96-food.js)
    N("At twenty to seven Dmitri opens one eye. Then, after some thought, the other."),
    N("He looks at the sea, which is full of light. He looks at you, with his notebook on your knee. Then he looks at the sky for a long time, as if it might be a trick."),
    DM("\"Three hours and ten minutes.\" He says it to the sky. \"I counted when I woke up. It is the longest since I was sixteen. Do not tell anyone; they will want to try it too.\""),
    LEARN("dmitri_8", "dmitri_x_slept_while_watched"),
    DM("\"And that.\" He points at the morning with his chin. \"So it is not a rumor.\""),
    N("He holds out a hand for the notebook and reads your page, all of it, twice. Only times. No names."),
    DM((s) => SEVEN(s) ? "\"Seven kept the rule.\" He closes the book on his thumb. \"Seven is a very boring seven. It is the most restful thing on this row.\"" : "\"You kept the rule.\" He closes the book on his thumb. \"Nobody keeps the rule the first time. Not even me.\""),
    N("Then he finds the card, still on the step where it fell, and picks up the pencil, and writes on the empty line without stopping: WHEN IT WAKES, DRAW A CARD."),
    DM("\"Somebody who wakes up should bring something back with them.\" He holds the card out at arm's length, in the daylight, where everything of his looks like homework. This doesn't. \"Otherwise, what was the sleep for?\""),
    LEARN("dmitri_x_last_line"),
    { choice: [
      OPT("\"It does the thing.\"", [DM("\"It does the thing.\" He doesn't argue. He puts it on top of the brick, under the rubber band. \"The last one. It is not going in the bin this week.\"")]),
      OPT("\"What's it called?\"", [DM("\"It does not need a name. It has a time.\" He taps the 3:00. \"Names are for things that might be forgotten.\"")])
    ] },
    N("He lifts the thermos, shakes it, and finds it empty.", { when: F("q_dmitri_tea") }),
    DM("\"You drank all of it.\" Approving. \"Good. That is what it is for.\" He screws the lid back on and holds the whole thing out to you.", { when: F("q_dmitri_tea") }),
    N("He lifts the thermos and shakes it. Something cold sloshes at the bottom.", { when: NF("q_dmitri_tea") }),
    DM("\"You left me the last of it.\" He drinks it in one swallow and makes a face. \"Good manners. Bad tea.\" He screws the lid back on and holds the whole thing out to you.", { when: NF("q_dmitri_tea") }),
    DM("\"Keep it. The next time somebody falls asleep on a porch, somebody else should have the tea.\" When you hesitate: \"I have the lounge kettle and a bad character. I will survive.\""),
    { choice: [
      OPT("\"Thank you.\"", [N("You take it. There's a dent in the side exactly where your thumb wants to go.")]),
      OPT("\"I'll bring it back full.\"", [DM("\"Do that. Then it will be your thermos with my tea in it. That is the best kind.\""), N("You take it. It's dented on one side, and a good deal lighter than it looks.")])
    ] },
    { item: "Dmitri's Thermos" },
    LEARN("dmitri_x_gave_thermos"),
    NOTE("dmitri", "On the full-moon night he fell asleep on his porch after your game, and you kept watch until morning. Three hours and ten minutes, his longest since he was sixteen. He wrote the last line of his card, 'When it wakes, draw a card', and gave you his thermos."),
    AFF("dmitri", 4, "Kept watch while I slept"),
    SET("q_dmitri_fday", (s) => s.day),
    QUEST.finish(ID),
    DM("\"I am going to sit here and look at it.\" He pulls the blanket back round himself and settles into the chair, facing the morning. \"It is my first. I want to see how it ends.\""),
    { choice: [
      OPT("Go to bed and sleep till noon.", [
        { exit: "dmitri" },
        N("You go back to seven and lie down in your clothes with the thermos beside your pillow. You sleep the way stones sleep."),
        { flag: "q_dmitri_noon" },
        { goto: "commons_room", travel: 0 },
        CLOCK(11, 30),
        N("When you wake, it's half past eleven and the room is full of white noon light. Your head is clear. The morning, apparently, happened without you.")]),
      OPT("Go on into the day.", [
        N("You stretch until something in your back cracks, and go on into the day. It is going to be a long one. You can already feel the night sitting on your shoulders, waiting for this evening."),
        TIRED(-120)])
    ] }
  ]
});

// ═══════════════ Morgen: die Kanne auf der Stufe (07:00) ═══════════════
scene("q_dmitri_step", {
  background: "commons_beach",
  steps: [
    N("When you open the door of seven, there's a thermos on the step. Dented steel, the lid screwed on tight, still warm. Under it, folded once, an index card."),
    N("On the front, in small careful capitals: AT THREE O'CLOCK THE WATCHER SLEEPS. And on the line that was empty: WHEN IT WAKES, DRAW A CARD."),
    N("On the back: 03:30 TO 06:20. THANK YOU FOR THE BLANKET. KEEP THE THERMOS: SOMEBODY ELSE SHOULD HAVE THE TEA NEXT TIME. —6"),
    LEARN("dmitri_x_last_line", "dmitri_x_gave_thermos"),
    N("The porch of six is empty, the little lamp switched off, the chair pushed in under the window. Somebody next door, for once, has gone to bed."),
    { choice: [
      OPT("Pick up the thermos.", [N("You pick it up. It's lighter than it looks, and there's tea in it, black and sweet, exactly one cup.")]),
      OPT("Read the card again.", [N("You read it again. Two hours and fifty minutes. He counted."), N("You pick up the thermos. There's tea in it, exactly one cup.")])
    ] },
    { item: "Dmitri's Thermos" },
    NOTE("dmitri", "On the full-moon night he fell asleep on his porch after your game; you put his blanket over him and went to bed. In the morning his thermos stood on your step, with the last line of his card: 'When it wakes, draw a card.'"),
    AFF("dmitri", 2, "Put the blanket over me"),
    SET("q_dmitri_fday", (s) => s.day),
    QUEST.finish(ID)
  ]
});

// ═══════════════ sleep (45-days.js): die Nacht, der Morgen ═══════════════
// 1. Beim Einschlafen festhalten, ob Rowan Kaffee oder Last Call im Blut hat. sleep löscht S.drink in seinem ersten Schritt (drinks.js,
//    läuft nach dieser Datei und reiht sich vorn ein); darum erst nach dem Laden aller Skripte ganz vorn einreihen.
const CAPTURE = { run: (s) => { if (!RUN(s)) return; const d = s.drink && !s.drink.spent ? s.drink.id : "";
  s.vars.q_dmitri_cup = d === "coffee" || d === "last_call" ? d : ""; } };
const hookCapture = () => { const sl = STORY.scenes && STORY.scenes.sleep; if (!sl || !Array.isArray(sl.steps) || sl._qdmitriCup) return;
  sl._qdmitriCup = true; sl.steps.unshift(CAPTURE); };
if (typeof window !== "undefined" && typeof window.addEventListener === "function") {
  if (typeof document !== "undefined" && document.readyState === "complete") hookCapture(); else window.addEventListener("load", hookCapture);
}
// 2. Die Nacht nach dem Licht-aus (vor „You sleep.“, Wache: ohne Schlafsatz); 3. die Morgen nach der Tagesüberblendung; 4. Müdigkeit und verpasste Nacht nach „dawn“
const EVE = (s) => (V(s, "sleep_wake") || s.day) - 1;
const DUE = (s) => AT_STAGE(1, 2, 3)(s) && (s.minutes >= 720 || s.minutes < MIN(2, 45)) && EVE(s) === NN(s) && V(s, "q_dmitri_seen") !== NN(s) && (AWAKE(s) || KNOCK(s));
(function () {
  const sl = STORY.scenes && STORY.scenes.sleep, st = sl && sl.steps; if (!Array.isArray(st) || sl._qdmitri) return; sl._qdmitri = true;
  // Die Nacht gleich nach dem Licht-aus (fadeout nach bedtime), VOR „You sleep. …“: wach liegen kommt vor dem Schlaf, nach der Rückkehr
  // ins Bett folgt der gewohnte Schlafsatz. Nach der Wache (bis zum Morgen auf der Veranda) fällt der Schlafsatz weg.
  const h = st.findIndex(x => x && x.scene === "haunt_light");
  const f = st.findIndex((x, i) => i > st.findIndex(y => y && y.label === "night") && x && x.fx === "fadeout");
  if (h < 0 || f < 0 || f > h) return;
  st.splice(h + 1, 0, { label: "q_dmitri_slept" });
  st.splice(f + 1, 0, { when: DUE, scene: "q_dmitri_night" }, { when: (s) => IS_MORNING("vigil")(s) && s.minutes >= MIN(5) && s.minutes < MIN(7), jump: "q_dmitri_slept" });
  const j = st.findIndex(x => x && x.fx === "daybreak");
  if (j < 0) return;
  st.splice(j + 1, 0,
    { when: IS_MORNING("vigil"), scene: "q_dmitri_dawn" }, { when: IS_MORNING("vigil"), jump: "dawn" },
    { when: IS_MORNING("step"), scene: "q_dmitri_step" }, { when: IS_MORNING("step"), jump: "dawn" });
  const k = st.findIndex(x => x && x.label === "dawn");
  if (k < 0) return;
  st.splice(k + 1, 0,
    { when: (s) => V(s, "q_dmitri_tday") === s.day && V(s, "q_dmitri_mkind") !== "vigil" && !F("q_dmitri_noon")(s) && V(s, "q_dmitri_fday") !== s.day,
      text: (s) => TONIGHT(s) === 2 ? "You get up slowly. Some of the night is still behind your eyes: a lamp, a card, a man counting dark bungalows."
        : "You get up with three hours missing from the night and the taste of black tea still at the back of your throat." },
    { when: (s) => V(s, "q_dmitri_tday") === s.day && V(s, "q_dmitri_fday") === s.day && F("q_dmitri_woke")(s),
      text: "Morning comes too soon. On the trunk by your bunk stands a dented steel thermos. So that part happened." },
    // jede verschlafene Phase ihr eigener Morgen (q_dmitri_mst: Phase der verpassten Nacht)
    { when: IS_MORNING("missed"),
      text: (s) => ["", "Through the gap in the shutters, the porch lamp of six is still burning, pale against the morning. On the rail stands a second cup, upside down.",
        "Next door the chair on the porch of six is empty, but the little lamp over the step is still on in the daylight. A second cup stands on the rail, upside down, as it was put there at three.",
        "The porch of six is bright with morning and nobody is in it. The little lamp is still on. On the rail, a second cup, upside down."][Math.min(3, Math.max(1, Number(V(s, "q_dmitri_mst")) || 1))] });
})();

// Morgens (STORY.earlyWake; gibt nur am Morgen nach der Wache eine Weckzeit vor, 06:40; vorn eingereiht, damit es jeden Morgen läuft)
const LAPSE = (s) => { s.vars.q_dmitri_lapsed = STG(s); s.flags.q_dmitri_lapsed = true; QUEST.fail(ID).run(s); };
STORY.earlyWake = STORY.earlyWake || [];
STORY.earlyWake.unshift((s) => {
  try {
    const v = s.vars;
    if (RUN(s)) {
      const st = STG(s), n = NN(s);
      // die Nacht ist vorbei und die Stufe nicht weiter: verpasst (verschlafen, liegen geblieben, anderswo geschlafen)
      const vigil = v.q_dmitri_mkind === "vigil" && v.q_dmitri_mday === s.day;   // Wache bis zum Morgen: die Quest endet gleich in q_dmitri_dawn
      if (st >= 1 && st <= 3 && n && s.day >= n + 1 && !vigil) {
        const slept = v.q_dmitri_seen !== n;                                   // die Szene lief nicht: Rowan schlief durch
        v.q_dmitri_try = (v.q_dmitri_try || 0) + 1;
        const re = v.q_dmitri_try === 1 ? FIND(RE_COND[st], Math.max(n + 1, s.day), n + 3) : null;
        if (re) { v["q_dmitri_n" + st] = re; v.q_dmitri_miss = "retry"; }
        else {
          v["q_dmitri_r" + st] = "alone"; v.q_dmitri_alone = (v.q_dmitri_alone || 0) + 1;
          if (st === 3 || v.q_dmitri_alone >= 2) { LAPSE(s); return null; }
          QUEST.stage(ID, st + 1).run(s); v.q_dmitri_try = 0; v.q_dmitri_miss = "alone";
        }
        s.flags.q_dmitri_miss_told = false;
        if (slept && s.day === n + 1) { v.q_dmitri_mday = s.day; v.q_dmitri_mkind = "missed"; v.q_dmitri_mst = st; }
      }
      // Sicherung
      if (RUN(s) && s.day - (v.q_dmitri_d0 || s.day) > 30) { LAPSE(s); return null; }
    }
    if (v.q_dmitri_mkind === "vigil" && v.q_dmitri_mday === s.day) return MIN(6, 40);
  } catch (e) {}
  return null;
});
// Müde am Tag nach einer Nacht (_tail.html, window.ppLateSources: negative Minuten = früher ins Bett)
(window.ppLateSources = window.ppLateSources || []).push((s) => {
  const v = (s && s.vars) || {}; return v.q_dmitri_tday === s.day && !BLOCK.has(s.day) ? (Number(v.q_dmitri_tmin) || 0) : 0; });

// ═══════════════ Ereignisse ═══════════════
W.events = W.events || [];
W.events.push(
  // Einstieg: abends in der Student Lounge, wenn Dmitri laut Tagesplan dort ist (der gute Sessel)
  { id: "ev_q_dmitri_start", scene: "q_dmitri_start", from: "19:00", to: "23:00",
    when: (s) => START_OK(s) && s.location === "student_lounge" && PLACE(ID, s) === "student_lounge" && Q.ready(s, ID) }
);

// ═══════════════ Gesprächsoptionen (99-talk-route.js, STORY.talkExtra) ═══════════════
STORY.talkExtra = STORY.talkExtra || [];
const DAYTIME = (s) => s.minutes >= MIN(6) && s.minutes < MIN(18);
const UPCOMING = (s) => AT_STAGE(1, 2, 3)(s) && NN(s) >= (s.minutes < 330 ? s.day - 1 : s.day) && (s.flags || {}).q_dmitri_miss_told !== false;
const OPTS = {};
OPTS.dmitri = [
  // Erinnerung an die nächste Nacht
  { text: "\"About three o'clock…\"", when: UPCOMING,
    steps: [ME("\"About three o'clock…\""),
      DM((s) => "\"" + WHEN_N(s) + ". Three.\" One eye. \"" + (KNOCK(s) ? "I will knock. Once." : "Coffee.") + "\"", { when: DAYTIME }),
      DM((s) => "\"" + WHEN_N(s) + ", at three, on my porch. " + ["", "No moon.", "Half a moon, gone down by then.", "Full moon."][STG(s)] + "\" He turns the brick of cards over in his lap. \""
        + (KNOCK(s) ? "This time I will knock. Once, quietly. Do not make me do it three times.\"" : "Coffee that day, before anything else. I do not knock.\""), { when: NOT(DAYTIME) }),
      { talk: true, time: 1 }] },
  // nach einer verpassten Nacht
  { text: "\"About the other night…\"", when: (s) => RUN(s) && (s.flags || {}).q_dmitri_miss_told === false,
    steps: [ME("\"About the other night…\""),
      DM((s) => ["", "\"Your shutter was dark at three.\" No reproach in it, only the time. \"I knocked on nothing. I said I would not.\"",
        "\"Three o'clock came and your window stayed dark.\" He says it the way he would read out a time. \"I sat with two cups. I drank both. That was a mistake.\"",
        "\"Full moon, and your shutter dark.\" Only the facts. \"It was a very good moon. I will describe it to you some time.\""][Math.min(3, Math.max(1, STG(s)))], { when: (s) => V(s, "q_dmitri_miss") === "retry" && V(s, "q_dmitri_seen") !== V(s, "q_dmitri_n" + STG(s)) && !V(s, "q_dmitri_cup") }),
      DM("\"You stayed in. That is allowed. Three o'clock is not compulsory, it only feels that way.\"", { when: (s) => V(s, "q_dmitri_miss") === "retry" && !!V(s, "q_dmitri_cup") }),
      DM((s) => "\"" + WHEN_N(s) + " it is still nearly the same sky. This time I will knock. Once.\"", { when: (s) => V(s, "q_dmitri_miss") === "retry" }),
      DM("\"I played both sides.\" He doesn't look upset. \"It proved nothing. The sky has moved on, so we move on with it.\"", { when: (s) => V(s, "q_dmitri_miss") === "alone" }),
      DM((s) => "\"" + WHEN_N(s) + ". Three o'clock. Coffee.\"", { when: (s) => V(s, "q_dmitri_miss") === "alone" }),
      { flag: "q_dmitri_miss_told" }, { talk: true, time: 1 }] },
  // still beendet
  { text: "\"About the card…\"", when: AND(F("q_dmitri_lapsed"), NF("q_dmitri_lapsed_told")),
    steps: [ME("\"About the card…\""),
      DM("\"It is in the bin again.\" Mildly. \"The moon does not wait, and it turns out I do not either. That is not a reproach. Nights belong to the people who are awake in them.\""),
      AFF("dmitri", -1, "Missed the moon nights"),
      { flag: "q_dmitri_lapsed_told" }, { talk: true, time: 1 }] },
  // danach, einmal
  { text: "\"How's the last one?\"", when: (s) => Q.done(s, ID) && s.day > (V(s, "q_dmitri_fday") || 0) && NF("q_dmitri_after_told")(s),
    steps: [ME("\"How's the last one?\""),
      DM("\"On top of the brick.\" He taps it through the blanket. \"It has not been thrown away all week. That is a record.\""),
      N("At his elbow stands a thermos you don't know: steel, from the night market by the look of it, with one fresh dent in the side."),
      DM("\"I dropped it on purpose.\" He sees you looking. \"It looked like a stranger.\""),
      { flag: "q_dmitri_after_told" }, { talk: true, time: 1 }] }
];
STORY.talkExtra.push((id) => OPTS[id] || null);

// ═══════════════ Kalender (die Nacht, die Rowan kennt; ohne Mond) ═══════════════
const DX = (window.ppDatesExtra = window.ppDatesExtra || []);
const CAL = (knock) => ({ day: (s) => AT_STAGE(1, 2, 3)(s) && KNOCK(s) === knock && NN(s) + 1 >= s.day ? NN(s) + 1 : null, at: "03:00", short: "Dmitri, 3 a.m.",
  title: "Three in the morning on Dmitri's porch, Bungalow 6." + (knock ? " He'll knock once." : " He won't knock: coffee the day before, the first thing you drink."),
  place: "commons_beach", known: (s) => AT_STAGE(1, 2, 3)(s) && F("q_dmitri_told")(s) && (s.flags || {}).q_dmitri_miss_told !== false });
DX.push(CAL(false), CAL(true));
})(defineWorld, defineScene);
</script>
