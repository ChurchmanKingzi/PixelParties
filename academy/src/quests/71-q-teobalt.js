<script>/* 71-q-teobalt.js */
// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════════
// FIGUREN-QUEST: TEOBALT — „The Thing That Can't Be Scheduled“ (QUESTS.md › Teobalt; Rahmen 70-quests.js). Kein Duell. Teobalt hat
// noch nie jemanden um etwas gebeten; die Quest zeigt in vier Schritten, wie er dahin kommt, Rowan seine Liste zu überlassen, und dann
// die drei Tage, in denen Rowan sie abarbeitet. Geschlossenes Modul: Aushang, Ordner, Boilerbuch, Umplan-Tafel STORY.rota
// (71-q-teobalt-rota.js). Szenen q_teobalt_…, Flags/Vars q_teobalt_…. KEIN Questlog, keine Toasts.
//
// VORAUSSETZUNG: teobalt_e1 (Flag teobalt_e1_done aus rep_leaflets; Ersatz: bf_log, Rowan trug am Feuer Teobalts Holzliste; OPEN O-281).
//   teobalt_e2 ist der Start selbst (Flag teobalt_e2_done): Rowan bringt ungefragt Essen in den Ratssaal und fragt nach zu Hause.
// WANN: Start an einem Werktagabend Tag 15–25, 18:00–20:30 in Mamas Küche (Ereignis oder beim Ansprechen Mamas), nicht 18/19/20/23.
//   (Ein späterer Start ließe keinen Anruftag mehr zu: Tag 30 brächte die neue Woche erst auf Mittwoch 45.)
//   Mama hält einen Teller unter einem Tuch für „the one from up the hill with the clipboard“ und bittet niemanden. Nimmt Rowan ihn nicht
//   mit, frühestens drei Tage später noch einmal; ein zweites Nein schließt die Quest (q_teobalt_closed).
// ABLAUF
//   Stufe 1, Aufbau 1 „Teal bekommt Termine“ (q_teobalt_start): drei Termine mit Uhrzeit auf dem Aushang, je eine kurze Szene: T1 zwanzig
//     Stühle in Monia Hall um 07:50 (pünktlich bis 07:55), T2 der Boiler der Commons vor fünf (vollständig: Datum, Zeit, Stand, Initialen),
//     T3 die Protokolle von der Rare-Hall-Theke bis 17:00 ins Ratsbüro (zu spät bis 20:00). Verdeckt: q_teobalt_r1..r3 (2 pünktlich und
//     vollständig, 1 zu spät oder halb, 0 verpasst, -1 Teobalt hat ihn selbst übernommen). Nach jedem nicht vollen Termin trägt er den
//     nächsten wieder selbst ein, ohne ein Wort. Am Boiler steht nach Rowans Eintrag ein zweiter, zwanzig Minuten später, derselbe Wert
//     (q_teobalt_log2); ansprechen: „I check everyone. I check myself. It isn't personal. It's … it's how I sleep.“
//   Stufe 2, Aufbau 2 „Der Fehler im Plan“: am Morgen nach T3 hängt die neue Woche: Freddie (CAMARA) Mittwoch 16:30 an der Bucht UND im
//     Campus Store. Finden im Aushang (STORY.rota.board, zwei Zeilen vergleichen). Wahl: es ihm sagen (q_teobalt_tell: formaler Grund,
//     eine Stunde später die nummerierte Entschuldigung an Rowans Tür, dann „You found an error in my rota…“), still tauschen (Rowan nimmt
//     die Kisten selbst; danach fragt er, warum Rowan nichts gesagt hat) oder laufen lassen. Ungelöst bis Mittwoch 16:30: gelaufen.
//   Stufe 3, Aufbau 3 „Wer teal ist“: „Why teal?“ abends in Rare Hall (q_teobalt_teal): Teal war seine Schwester, die zweite der sechs,
//     mit sieben an einer Hirnhautentzündung gestorben (Festlegung, OPEN O-282); Orange ist Luc. Die Mutter: „She has a condition. It's
//     managed.“ Mehr (MS, der Tag mit fünfzehn) erst ab Trusted (76), sonst bei der Rückkehr.
//   Stufe 4, Aufbau 4 „Der Ordner“ (q_teobalt_folder, beim Ansprechen): Schlüssel, Nummern, Reihenfolge, Budget; die letzte Seite „things I
//     could not fix“ blättert er schnell um. „In case I'm hit by a bus. Statistically unlikely. I've done the figures.“
//   Stufe 5, der Anruf: Dienstag 30 oder 44 (der erste, der mindestens fünf Tage nach Beginn von Stufe 3 liegt, sonst der erste in einer
//     späteren Woche; Schritte 3/4 nur bis zum Sonntag vor der Anrufwoche, danach übersprungen). Abends (19:00, an Tag 44 nach Nathans Kuchen 19:45) holt Freddie Rowan ins
//     Ratsbüro: Plan auf vierzehn Leute, Octavia will „the essentials“ an den Rat. Rowan bietet an. VOLLES Vertrauen (alle drei Termine
//     pünktlich und vollständig, Fehler gemeldet, teal erklärt): der Ordner wortlos über den Tisch, „I'm not going to call to check. I'd
//     like you to know that's deliberate.“ HALBES: die Hälfte an Rowan, Rest an Anni Brandt, Hedda Njord und Jun-ho; Anrufe Mi/Do 17:00 am
//     Postschalter (Cati holt Rowan), jeder eine kleine Prüfung; am dritten Abend ruft er nicht an. Verpasst: am nächsten Morgen am Steg
//     (halb), nach zwölf liegt der Ordner bei Mama.
//   Stufe 6, die drei Tage (Mi/Do/Fr, STORY.rota.TASKS): Fähre Mittwoch 12:00, Freddie bringt ihn hin und sagt danach leise „He picked you.
//     He's never picked anyone.“ Teobalt ist von Mittwoch 12:00 bis Freitag 20:15 von der Karte (Plätze und Ereignisse ruhen). Donnerstag
//     früh platzt in Bungalow 2 ein Rohr (q_teobalt_pipe): Haupthahn finden, bis zu zwei Helfer holen (Baylee ab 20, Tobias ab 35, Maisie
//     getroffen und ab 25, Silas immer, aber erst ab zehn), umplanen (STORY.rota.replan). Ratssitzung Donnerstag 15:30 (Octavia leitet):
//     mit Teobalts Zahlen (Budgetseite gelesen) Ventil und Dachpappe bewilligt, sonst vertagt. Freitag: Ventil abholen, einbauen (Silas).
//   Rückkehr (q_teobalt_return, Freitag ab 20:15; Kapitän Stroud holt ihn mit einer Extrafahrt, freitags fährt sonst keine Fähre): grau im Gesicht, will den Ordner; „Sit down. Eat.“, Mamas
//     Küche; die Haken, die Rückseite in Rowans Schrift (STORY.rota.back), bei Fehlern erst der formale Grund, dann die Einsicht; „She's
//     stable. It's managed.“ und auf Nachfrage mehr. Andenken „Teobalt's Duty Roster“ („VANCE: OFF DUTY, PERMANENTLY“), QUEST.finish
//     (Skill „On the List“). KEIN harter Fehlschlag in den drei Tagen.
// VERFALL (STORY.earlyWake): kein Anruftag mehr möglich (Stufe 3 nach Tag 42 begonnen) → zwölf Tage später still beendet (QUEST.fail,
//   q_teobalt_lapsed); alle drei Termine verpasst → still beendet. Rückkehr verpasst → zwei Tage später still fertig, das Andenken auf Nachfrage.
// GELESEN: teobalt_e1_done, bf_log, met_*, tf_choice (scenesDone; Anrede Freddie), Zuneigung (DATA.startAff + aff_*), STORY.rota.
// NEUE FLAGS/VARS: q_teobalt_ + d0, no, closed, t1, t2, t3, r1, r2, r3, t3_got, logmin, logday, log_seen, checked, clash, err (tell|swap|ran),
//   told, apol, apol_day, apol_done, swap_done, swap_q, ran_q, s3, teal, ms, s4, folder, call, called, trust (full|half), late, d1, fred,
//   ring1, ring2, burst, stop, fix, funded (valve_felt|valve|none), pipe_paid, valve, fit, lamp, returned, excuse, after, lapsed, hint2, rota_hint.
// NEUE FAKTEN: data/knowledge/k88-q-teobalt.json. NEUE GEGENSTÄNDE: „Teobalt's Folder“, „Teobalt's Duty Roster“ (sprites-items.js).
// NEU AUF DER KARTE: zwei Aushänge (Ratsbüro, Mamas Küche) und der Boiler in Mamas Küche (rückwirkend immer da; 71-q-teobalt-rota.js).
// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════════
(function(world, scene){
const W = STORY.world, Q = STORY.quest, RO = STORY.rota;
const ID = "teobalt";
const F = (k) => (s) => !!(s.flags || {})[k], NF = (k) => (s) => !(s.flags || {})[k];
const AND = (...f) => (s) => f.every(g => g(s)), NOT = (f) => (s) => !f(s);
const V = (s, k) => (s.vars || {})[k];
const AL = (id) => (typeof DATA !== "undefined" && DATA.alias && DATA.alias[id]) || undefined;
const SAY = (id, text, o) => { const st = Object.assign({ say: id, text }, o || {});
  if (!("alias" in st)) Object.defineProperty(st, "alias", { enumerable: true, configurable: true, get: () => AL(id) }); return st; };
const ME = (t) => ({ say: "rowan", text: t });
const N = (t, o) => Object.assign({ text: t }, o || {});
const OPT = (t, steps, o) => Object.assign({ text: t, steps: (t.charAt(0) === "\"" ? [ME(t)] : []).concat(steps || []) }, o || {});
const SET = (k, v) => ({ run: (s) => { s.vars = s.vars || {}; s.vars[k] = typeof v === "function" ? v(s) : v; }, _h: ["set", k] });
const TB = (t, o) => SAY("teobalt", t, o);
const MA = (t, o) => SAY("odalys", t, o);
const FR = (t, o) => SAY("freddie", t, o);
const OC = (t, o) => SAY("octavia", t, o);
const SI = (t, o) => SAY("silas", t, o);
const CA = (t, o) => SAY("cati", t, o);
const IM = (t, o) => SAY("imara", t, o);
const HE = (t, o) => SAY("hedda", t, o);
const BA = (t, o) => SAY("baylee", t, o);
const TO = (t, o) => SAY("tobias", t, o);
const MS = (t, o) => SAY("maisie", t, o);
const RUN = (s) => Q.running(s, ID);
const STG = (s) => Q.stage(s, ID);
const AT_STAGE = (...n) => (s) => RUN(s) && n.indexOf(STG(s)) >= 0;
const MIN = (h, m) => h * 60 + (m || 0);
const NOT_HOST = (id) => (s) => { try { return !!(s.flags || {})["memories_back_" + id]
  || !(s.day >= 27 && typeof STORY.visitorHost === "function" && STORY.visitorHost(s) === id); } catch (e) { return true; } };
const UP = (id) => (s) => !(s.flags || {})[id + "_hollowed"] && NOT_HOST(id)(s);
const DAYS_ = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const DOW = (d) => ((d - 1) % 7 + 7) % 7;                       // 0 = Montag (Tag 1)
const DAYNAME = (d) => DAYS_[DOW(d)];
const WHEN = (s, d) => d === s.day ? "today" : d === s.day + 1 ? "tomorrow" : DAYNAME(d);
const CAP = (t) => t.charAt(0).toUpperCase() + t.slice(1);
const WK = (d) => Math.floor((d - 1) / 7);
const MAP = () => { try { return typeof CMAP !== "undefined" && CMAP && CMAP.A ? CMAP.A.id : null; } catch (e) { return null; } };
const IN_CHAMBER = ["campus_core__6", 9, 10];                       // im Ratsbüro vor dem Tisch (mapTo nach Szenen, die dorthin führen)
const AT_WINDOW = ["gate__1", 12, 7];                               // Campus Store, vor Catis Schalter
const KITCHEN = () => MAP() === "commons__0";                  // Bungalow 1, Mamas Küche (commons__8 ist das verschlossene Steward's House)
const HAS = (name) => (s) => ((s.items || {})[name] || 0) > 0;
const E1 = (s) => { const f = s.flags || {}; return !!(f.teobalt_e1_done || f.bf_log); };
// Zuneigung als Zahl (Startwert der Bibel + aff_<id>; dieselbe Rechnung wie BOND in 05-helpers.js, nur ohne Stufen)
const AFFN = (s, id) => { const A = (typeof DATA !== "undefined" && DATA && DATA.startAff) || {}; return (A[id] != null ? A[id] : A["default"] != null ? A["default"] : 8) + (Number((s && s.vars || {})["aff_" + id]) || 0); };
const MET_FR = (s) => !!(s.flags || {}).met_freddie;
const FN = (s) => ((s.scenesDone || {}).tf_choice ? "Freddie" : "Miss Camara");          // Teobalts Anrede für Freddie (Profil)
const COMMONS = ["commons_beach", "commons_room", "commons_kitchen", "commons_laundry", "commons_shore", "bonfire_pit"];
const IN_COMMONS = (s) => COMMONS.indexOf(s.location) >= 0;
const IN_RARE = (s) => s.location === "rare_lobby" || s.location === "rare_common_room" || s.location === "rare_room";
const ITEM = RO.ITEM, KEEP = RO.KEEP;
const SUR = (s) => RO.surname(s);

// ═══════════════ Tage ═══════════════
// Ohne Termine: 19/20 (Cup), 23 (Sturm), 26/27 (Draft, die Nacht an der Tür), 29 (Versammlung), 33 (Tryouts), 40 (Brant), 47–49
// (Zwischenprüfungen), 52, 54 (Night of Masks), 60/61 (Sturm, Tafel), 66. Start nicht an 18 (Inyas Party in der Küche) und den Sperrtagen.
const NO_TASK = new Set([19, 20, 23, 26, 27, 29, 33, 40, 47, 48, 49, 52, 54, 60, 61, 66]);
const NO_START = new Set([18, 19, 20, 23, 26, 27, 29]);
const WD = (d) => DOW(d) <= 4;
const okWD = (x) => WD(x) && !NO_TASK.has(x);
const okAny = (x) => !NO_TASK.has(x);
const after = (d, pred) => { let x = d + 1; while (x < d + 21 && !pred(x)) x++; return x; };
const CALLS = [30, 44];                                          // Dienstage; Fähre am Mittwoch (Bibel: Second Chance Mi/Sa, 12:00)
const START_DAY_OK = (s) => s.day >= 15 && s.day <= 25 && WD(s.day) && !NO_START.has(s.day);
const EVE = (s) => s.minutes >= MIN(18) && s.minutes < MIN(20, 30);
const START_OK = (s) => START_DAY_OK(s) && E1(s) && UP(ID)(s) && NF("q_teobalt_closed")(s) && (!V(s, "q_teobalt_no") || s.day >= V(s, "q_teobalt_no") + 3);
const T = (s, k) => V(s, "q_teobalt_" + k) || 0;
const R = (s, k) => { const v = V(s, "q_teobalt_r" + k); return v == null ? null : v; };
const D1 = (s) => T(s, "d1"), D2 = (s) => T(s, "d1") + 1, D3 = (s) => T(s, "d1") + 2;
const AWAY = (s) => AT_STAGE(6)(s) && !!D1(s) && (s.day > D1(s) || (s.day === D1(s) && s.minutes >= MIN(12))) && !(s.day >= D3(s) && s.minutes >= MIN(20, 15)) && s.day <= D3(s);
const FULL = (s) => V(s, "q_teobalt_trust") === "full";
const HALF = (s) => V(s, "q_teobalt_trust") === "half";
const TRUST_FULL = (s) => R(s, 1) === 2 && R(s, 2) === 2 && R(s, 3) === 2 && F("q_teobalt_told")(s) && F("q_teobalt_teal")(s);

// ═══════════════ Anmelden ═══════════════
Q.def(ID, {
  title: "The Thing That Can't Be Scheduled",
  start: "q_teobalt_start",
  window: (s) => s.day >= 13 && s.day <= 25 && E1(s) && UP(ID)(s) && NF("q_teobalt_closed")(s),
  cheat: (s) => {
    if (s.day < 15) s.day = 15;
    while (!START_DAY_OK(s) && s.day < 25) s.day++;
    s.minutes = MIN(18, 30);
    s.flags = s.flags || {}; s.vars = s.vars || {};
    for (const id of ["teobalt", "odalys", "freddie", "octavia", "silas", "cati", "baylee", "maisie", "tobias", "hedda"]) s.flags["met_" + id] = true;
    if (!E1(s)) s.flags.teobalt_e1_done = true;
    s.location = "commons_kitchen";
  }
});

// ═══════════════ Aushang, Boiler (Klickstellen; Oberfläche im Modul) ═══════════════
scene("q_teobalt_rota_look", {
  steps: [
    { fx: async (C, S) => RO.board(S) },
    RO.record(),
    { when: (s) => RO.found(s) === s.day && AT_STAGE(2)(s) && !V(s, "q_teobalt_err") && (s.day < T(s, "clash") || (s.day === T(s, "clash") && s.minutes < MIN(16, 30))), jump: "found" },
    { when: (s) => RO.found(s) === s.day && AT_STAGE(2)(s), think: "…", text: (s) => (MET_FR(s) ? "Freddie" : "Camara") + " in two places on Wednesday. Too late to do anything about it now." },
    { end: true },
    { label: "found" },
    { when: MET_FR, think: "Freddie can't be at the bay and at the Campus Store at the same time. She can barely be in one place at a time." },
    { when: NOT(MET_FR), think: "Whoever Camara is, she can't be at the bay and at the Campus Store at the same time." },
    { choice: [
      OPT("Tell Teobalt. It's his rota.", [{ think: "He likes being told. Even things he doesn't like being told. Especially those, probably." }, SET("q_teobalt_err", "tell")]),
      OPT("Fix it quietly: put your own name on the crates.", [
        N((s) => "You find a pencil on a string. CAMARA on the crates gets one neat line through it, and under it, smaller than his hand: " + SUR(s) + "."),
        RO.tick("clash_b", "struck"), RO.put("clash_c", { day: "WED", time: "16:30", where: "CAMPUS STORE", what: "CRATES IN", who: "ROWAN", col: "teal" }),
        SET("q_teobalt_err", "swap"), { think: "Wednesday, half past four. The Campus Store. Done properly, he'll never know it was wrong." }]),
      OPT("Leave it. Not your rota.", [{ think: "Somebody'll notice. Somebody always does." }, SET("q_teobalt_err", "ran")])
    ] },
    { talk: true, time: 2 }
  ]
});
scene("q_teobalt_boiler_look", {
  steps: [
    N("Mama's boiler squats in the corner beside the door like an iron stove that has given up on cooking: a dial with a cracked glass, a pipe going up through the ceiling, a pipe going down through the floor, and a smell of warm dust."),
    N("A school exercise book hangs on a nail beside it, on a loop of string. On the cover, in four colors: COMMONS BOILER. READ DAILY. DATE · TIME · READING · INITIALS. Underneath, smaller: Mains stopcock for the row: under the kitchen steps, red wheel."),
    N((s) => { const L = RO.logLines(s, 3); return L.length ? "The last lines: " + L.join(" ") : "Every line on the open page is in the same small upright hand, and every one of them has initials: T. F."; }),
    { flag: "q_teobalt_cover_read" },
    { talk: true, time: 1 }
  ]
});

// ═══════════════ Start (Mamas Küche, Werktagabend) ═══════════════
scene("q_teobalt_start", {
  background: "commons_kitchen", endAt: (s) => (s.flags || {}).q_teobalt_took ? "council_room" : "@stay",
  steps: [
    { show: "odalys" },
    N("Supper is over at Mama's. Somebody is drying, somebody is pretending to dry, and at the end of the counter sits one plate under a clean cloth with a fork laid across the top of it."),
    MA(`"That one is for the boy from up the hill. The one with the clipboard." She does not say it to you. She says it to the stove. "He fixed my boiler in his head three times this month and his own supper not once. He sits in that council room until the lights go off and he thinks I don't know."`),
    MA(`"I don't ask. If I ask, he says yes, Mama, thank you, Mama, and then he forgets it on a windowsill. Food is not a favor. Food you just bring."`),
    N("She lifts the corner of the cloth: rice, beans, two plantains going dark at the edges, a piece of chicken she has already cut up, as if for a child. She puts the cloth back. She does not look at you once, very deliberately."),
    { choice: [
      OPT("Take the plate up the hill.", [
        { flag: "q_teobalt_took" },
        MA(`"Hm." That is all. She wraps a second cloth round the first, against the wind, and gives you a spoon as well as the fork, because the fork is for him and the spoon is for if he argues.`)
      ], { goto: "up" }),
      OPT("Not tonight.", [
        MA(`"Then it goes in the oven and he eats it cold tomorrow standing up." She shrugs with one shoulder. "Like always."`),
        { when: (s) => !!V(s, "q_teobalt_no"), flag: "q_teobalt_closed" },
        SET("q_teobalt_no", (s) => s.day),
        { talk: true, time: 2 },
        { end: true }
      ])
    ] },
    { label: "up" },
    { goto: "council_room", travel: 10 },
    { exit: "odalys" },
    { show: "teobalt" },
    N("The Student Council Chamber after hours: one lamp on, the long horseshoe of tables empty, and at the far end of it Teobalt with three piles of paper squared to the table edge and a fourth that has started to lean."),
    TB(`"Rowan." He looks at the plate, then at you, then at the plate. "That isn't on any agenda."`),
    ME(`"It's from Mama. She says food isn't a favor."`),
    TB(`"She would." He looks at the clock over the door. "Four minutes. I'll eat for four minutes."`),
    N("He takes eleven. You do not point this out. He eats the way people eat who forgot they were hungry until the first mouthful, fast and then suddenly slowly, and halfway through he puts the fork down to straighten the leaning pile and then picks it up again without having touched the pile."),
    { choice: [
      OPT("\"How's home? You never say.\"", []),
      OPT("\"Who taught you to make lists like that?\"", [TB(`"Nobody. Necessity." He chases a bean round the plate. "Which is a person, at home. You'd like her."`)])
    ] },
    { when: NOT((s) => KNOWS(s, "teobalt_5")), ...TB(`"Home." He says it as if checking the spelling. "Six of us. One bathroom. I ran the calendar from when I was ten: crayons, a color each, a rota for the bathroom in ten-minute blocks. It worked. It still works; my brother Luc runs it now and claims he's improved it."`) },
    // die Kreide-Rota kennt Rowan schon (37-bridge.js, 44-teobalt-freddie.js)
    { when: (s) => KNOWS(s, "teobalt_5"), ...TB(`"Home." He says it as if checking the spelling. "You've heard about the bathroom. What people don't ask is what became of the rota. It's still on the door. It grew into a calendar, a color each. My brother Luc runs it now and claims he's improved it."`) },
    TB(`"Nobody has asked me that since the ferry." He looks at the empty plate as if it might have done it. "Thank you. For the plate, and the question. I'll take the plate back myself; that's a separate item."`),
    { flag: "teobalt_e2_done" }, LEARN("teobalt_5", "teobalt_x_q_crayon_calendar"),
    AFF(ID, 3, "Brought him supper unasked, and asked about home"),
    QUEST.begin(ID), QUEST.stage(ID, 1), SET("q_teobalt_d0", (s) => s.day),
    SET("q_teobalt_t1", (s) => after(s.day, okWD)), SET("q_teobalt_t2", (s) => after(after(s.day, okWD), okAny)), SET("q_teobalt_t3", (s) => after(after(after(s.day, okWD), okAny), okWD)),
    { run: (s) => { const p = (k, r) => RO.put(k, r).run(s), D = (d) => ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"][DOW(d)];
      p("t1", { day: D(T(s, "t1")), time: "07:50", where: "MONIA HALL", what: "CHAIRS, TWENTY", who: "ROWAN", col: "teal" });
      p("t2", { day: D(T(s, "t2")), time: "16:00", where: "COMMONS", what: "BOILER, READ", who: "ROWAN", col: "teal" });
      p("t3", { day: D(T(s, "t3")), time: "16:30", where: "CHAMBER", what: "MINUTES BY FIVE", who: "ROWAN", col: "teal" }); }, _h: ["q_teobalt_rows"] },
    N("Then he pulls the fourth pile toward him, takes a pen from behind his ear, and writes something at the bottom of a sheet in teal. You can read it upside down. It's your name."),
    TB((s) => `"You turn up. I've noticed. People who turn up get times." He turns the sheet round. "${CAP(WHEN(s, T(s, "t1")))}, ten to eight: twenty chairs into the front of Monia Hall."`),
    TB((s) => `"${CAP(WHEN(s, T(s, "t2")))}, before five: the Commons boiler, read and written in the book. ${CAP(WHEN(s, T(s, "t3")))}: the house minutes from my pigeonhole at the Rare Hall counter to this room by five o'clock."`),
    TB(`"It's on the rota. Mama's wall and the board here. If a time doesn't suit, say so before, not after. After is a different conversation."`),
    LEARN("teobalt_x_q_rota_teal"), TELL(ID, "rowan_x_q_turns_up"),
    // Rowan bleibt im Ratsbüro (der Platz „council_room“ liegt an der Außentür auf dem Quad; ohne mapTo stünde Rowan danach draußen)
    { when: F("q_teobalt_took"), mapTo: IN_CHAMBER },
    { time: 30 }
  ]
});

// ═══════════════ Aufbau 1: drei Termine ═══════════════
scene("q_teobalt_t1", {
  background: "lecture_hall", endAt: "@stay",
  steps: [
    N("Monia Hall at this hour is all echo. The chair store at the back is a cupboard with a door that sticks and twenty-six folding chairs inside, leaning on each other like tired people."),
    { when: (s) => s.minutes <= MIN(7, 55), jump: "ok" },
    N((s) => `It's already ${Math.floor(s.minutes / 60) === 8 ? "after eight" : "nearly eight"}. Somebody has started without you: six chairs are out in a crooked row, and the lecturer, in early, is unfolding a seventh himself and looking at the door.`),
    N("You do the other thirteen. The row is straight when you leave it. It's just not the row you were asked for."),
    SET("q_teobalt_r1", 1), RO.tick("t1", "half"),
    { time: 20 }, { end: true },
    { label: "ok" },
    N("Twenty chairs, five rows of four, unfolded with a clack that the whole hall repeats back. You line up the front row along a crack in the floorboards because it's straight and because he would."),
    N("At seven fifty-eight the first lecturer comes in, looks at the chairs, and says nothing, which in Monia Hall is the highest praise there is."),
    SET("q_teobalt_r1", 2), RO.tick("t1", "done"),
    { time: 20 }
  ]
});
scene("q_teobalt_t2", {
  background: "commons_kitchen", endAt: "@stay",
  steps: [
    N("The boiler in the corner of Mama's kitchen ticks to itself. The needle on the cracked dial sits a hair under the line."),
    N((s) => `${RO.read(s.day)}. The exercise book on its nail falls open at today. DATE · TIME · READING · INITIALS, across the top in four colors.`),
    { choice: [
      OPT("Fill in the whole line.", [
        N((s) => `Day ${s.day}. ${String(Math.floor(s.minutes / 60)).padStart(2, "0")}:${String(s.minutes % 60).padStart(2, "0")}. ${RO.read(s.day)} bar. ${INIT(s)}. ${LNAME(s).charAt(0).toUpperCase()}.`),
        RO.write((s) => INIT(s) + ". " + LNAME(s).charAt(0).toUpperCase() + ".", (s) => RO.read(s.day)),
        SET("q_teobalt_r2", (s) => s.minutes < MIN(17) ? 2 : 1), { run: (s) => RO.tick("t2", s.minutes < MIN(17) ? "done" : "half").run(s) }]),
      OPT("Just write the number down.", [
        N((s) => `${RO.read(s.day)}. In the reading column, on its own. It's the number he wanted.`),
        RO.write("", (s) => RO.read(s.day)),
        SET("q_teobalt_r2", 1), RO.tick("t2", "half")])
    ] },
    SET("q_teobalt_logmin", (s) => s.minutes), SET("q_teobalt_logday", (s) => s.day),
    { time: 10 }
  ]
});
scene("q_teobalt_t3_get", {
  background: "rare_lobby", endAt: "@stay",
  steps: [
    N("The porter at the Rare Hall counter has the pigeonholes behind him, a hundred little wooden mouths. FULLINGTON is the tidiest by a distance: one brown envelope, squared to the corner, HOUSE MINUTES · CHAMBER · BY 17:00 on the front in orange."),
    N("\"He said you'd come,\" says the porter, and hands it over as if it might go off."),
    { flag: "q_teobalt_t3_got" },
    { talk: true, time: 3 }
  ]
});
scene("q_teobalt_t3_give", {
  background: "council_room", endAt: "@stay",
  steps: [
    { when: (s) => s.minutes >= MIN(17), jump: "late" },
    N("The chamber is between sittings: chairs pushed in, the minute book open on the secretary's table. You put the envelope on top of it, square to the corner, because the envelope seems to expect it."),
    { show: "teobalt" },
    TB(`"Thank you." He has come in behind you with a box of files. He does not check the envelope. He looks at it, which you're beginning to understand is not the same thing.`),
    TB(`"The new rota goes up tomorrow morning. Mama's wall and the board in here. Look it over when you pass. If anything is wrong, I'd rather know."`),
    SET("q_teobalt_r3", 2), RO.tick("t3", "done"), { exit: "teobalt" },
    { time: 15 }, { end: true },
    { label: "late" },
    N("The chamber is empty and the minute book is closed. The envelope goes on top of it, square to the corner. It is after five. The envelope knows."),
    SET("q_teobalt_r3", 1), RO.tick("t3", "half"),
    { time: 15 }
  ]
});
// Das Boilerbuch: der zweite Eintrag (Ereignis beim nächsten Besuch in Mamas Küche)
scene("q_teobalt_log2", {
  steps: [
    // Teobalt prüft nach: zwanzig Minuten nach Rowans Eintrag, derselbe Wert (ins Buch geschrieben, sobald Rowan es sehen kann)
    RO.write("T. F.", (s) => RO.read(T(s, "logday")), (s) => { const m = T(s, "logmin") + 20; return String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0"); }, (s) => T(s, "logday")),
    N("On your way past the boiler you glance at the book on its nail, out of something that's turning into a habit."),
    N((s) => `Your line is there: ${RO.read(T(s, "logday"))} bar. And under it, twenty minutes later, in a small upright hand: the same reading. ${RO.read(T(s, "logday"))} bar. T. F.`),
    { think: "He checked. He came down the hill and read the same dial twenty minutes after me." },
    { flag: "q_teobalt_log_seen" }, LEARN("teobalt_x_q_checks"),
    { talk: true, time: 1 }
  ]
});
scene("q_teobalt_checked", {
  steps: [
    TB(`"Ah." A pause long enough to rule something out. "Yes. Twenty minutes after you. Same reading."`),
    TB(`"I check everyone. I check myself." He looks at the floor, then makes himself look up again. "It isn't personal. It's … it's how I sleep."`),
    { choice: [
      OPT("\"Then check. I'll keep getting it right.\"", [TB(`"That is the most reassuring thing anyone has said to me this term." He writes nothing down. "I may still check."`), AFF(ID, 1, "Didn't mind being checked")]),
      OPT("\"You could just trust me.\"", [TB(`"I could." He thinks about it with his whole face. "I'm working on it. It's on a list. Not near the top, but it's moved up."`)]),
      OPT("\"How do you sleep when there's nothing to check?\"", [TB(`"Badly. Thank you for asking." The corner of his mouth moves. "There's always something to check. That's the good news."`)])
    ] },
    { flag: "q_teobalt_checked" }, LEARN("teobalt_x_q_how_i_sleep"),
    { talk: true, time: 2 }
  ]
});

// ═══════════════ Aufbau 2: der Fehler ═══════════════
scene("q_teobalt_rota_hint", {
  steps: [
    { show: "teobalt" },
    TB(`"Rowan." A tick, very small. "The new week is up. Mama's wall and the chamber. I'd like to know if your times suit, and if anything's wrong. Especially if anything's wrong."`),
    { flag: "q_teobalt_rota_hint" },
    { talk: true, time: 1 }
  ]
});
scene("q_teobalt_tell", {
  steps: [
    TB(`"Freddie— Miss Camara." He has the rota out of his folder before you've finished. "Wednesday, sixteen thirty. The bay. And— the store."`),
    N("He looks at it for a long moment. Then his voice goes very even."),
    TB(`"She signed up for the crates herself, on the sheet in the Mess. She must have written the time wrong. The rope slot is standing; the crates slot was her entry. Strictly, it's her error, transcribed. I copied what was there."`),
    { choice: [
      OPT("\"Maybe. It's still on your rota.\"", [TB(`"It is still on my rota." Each word put down separately, like crockery. "Noted."`)]),
      OPT("Say nothing.", [N("You say nothing. He hears it anyway.")])
    ] },
    TB(`"Thank you for the information. I'll correct it." He goes, folder level, like a tray, at exactly walking pace.`),
    { exit: "teobalt" },
    { flag: "q_teobalt_told" }, SET("q_teobalt_err", "tell"),
    SET("q_teobalt_apol", (s) => s.minutes + 60), SET("q_teobalt_apol_day", (s) => s.day),
    { talk: true, time: 3 }
  ]
});
// Eine Stunde später an Rowans Tür (Commons); sonst am nächsten Tag beim Ansprechen
scene("q_teobalt_apology", {
  steps: [
    { when: (s) => s.day === T(s, "apol_day") && s.location === "commons_room", text: "A knock on the door of Bungalow 7: three knocks, evenly spaced. When you open it Teobalt is on the step with the rota in one hand and a sheet of lined paper in the other, already numbered." },
    { when: (s) => s.day === T(s, "apol_day") && s.location !== "commons_room", text: (s) => (s.location === "commons_kitchen" ? "The kitchen door opens and Teobalt comes in" : s.location === "commons_laundry" ? "The laundry door opens and Teobalt comes in" : "Teobalt comes along the row") + " at exactly walking pace, the rota in one hand and a sheet of lined paper in the other, already numbered. He stops in front of you the way you'd stop at a door you meant to knock on." },
    { when: (s) => s.day !== T(s, "apol_day"), text: "Teobalt has a sheet of lined paper in his hand that has been folded and unfolded so often that it opens by itself." },
    { show: "teobalt" },
    { when: (s) => s.day !== T(s, "apol_day"), say: "teobalt", text: "\"I came to your door last night. You weren't in. I've had a night to improve it, which I've resisted.\"" },
    TB(`"I owe you an apology. It's in three parts. Please don't stop me; I've numbered them."`),
    TB((s) => `"One: ${FN(s) === "Freddie" ? "Freddie" : "Miss Camara"} did not write the time wrong. I checked the sheet. She wrote it right; I put it in the wrong week. Two: I said 'noted' at you, which is a thing other people say to me when they mean go away. Three—"`),
    N("He looks at the third line on his sheet. It's blank."),
    TB(`"Three is the part I can't number, which is that I'm sorry."`),
    N("He folds the sheet and puts it away, and then, as if it had only just occurred to him and had in fact occurred to him an hour ago:"),
    TB(`"You found an error in my rota. Nobody finds errors in my rota." A breath. "They just don't turn up."`),
    { think: "He's already written the correction in. Teal, for me. Always teal. One of these days I'm going to ask him why." },
    RO.drop("clash_b"), RO.put("clash_b2", { day: "WED", time: "16:30", where: "CAMPUS STORE", what: "CRATES IN", who: "PARK", col: "violet" }),
    { flag: "q_teobalt_apol_done" }, LEARN("teobalt_x_q_error_found"), TELL(ID, "rowan_x_q_told_error"),
    AFF(ID, 3, "Told him about the error in his rota"),
    QUEST.stage(ID, 3), SET("q_teobalt_s3", (s) => s.day),
    { talk: true, time: 4 }
  ]
});
scene("q_teobalt_swap_crates", {
  background: "campus_store", endAt: "@stay",
  steps: [
    N("The Wednesday crates are stacked by the back door of the Campus Store: tins, bulbs, a sack of something that clinks. You carry them in and stack them where the chalk on the floor says to."),
    N("Out of the window, down the slope, very small and very far away, [[freddie|a girl with wet red hair]] is in the bay with an armful of lane rope, exactly where the other line said she would be."),
    { flag: "q_teobalt_swap_done" }, RO.tick("clash_c", "done"),
    { time: 30 }
  ]
});
scene("q_teobalt_swap_q", {
  steps: [
    { show: "teobalt" },
    TB(`"Rowan. The crates on Wednesday." He has the rota in his hand. The line through CAMARA isn't his; it's straighter than his. "You moved Miss Camara off the store."`, { when: (s) => FN(s) !== "Freddie" }),
    TB(`"Rowan. The crates on Wednesday." He has the rota in his hand. The line through CAMARA isn't his; it's straighter than his. "You moved Freddie off the store."`, { when: (s) => FN(s) === "Freddie" }),
    TB(`"I'd put her in two places. You saw it. You fixed it." A pause. "Why didn't you say?"`),
    { choice: [
      OPT("\"I didn't want to make a thing of it.\"", [TB(`"It is a thing. It's a small thing. Small things are the only kind I know how to fix." He looks at the pencil line. "I'd rather have been told."`)]),
      OPT("\"I thought you'd take it badly.\"", [TB(`"I would have." Promptly. "For about an hour. Then I'd have been grateful for a great deal longer. You can't see the second part from the first, I know. I'm aware it's a design flaw."`)]),
      OPT("\"You've got enough to carry.\"", [TB(`"That is— " He stops, and starts again. "That is a kind reason. It's still the wrong one. Next time, say. I mean it."`)])
    ] },
    { think: "He writes my correction over in ink. Teal. It's always teal, and he never says why." },
    { flag: "q_teobalt_swap_q" }, LEARN("teobalt_x_q_error_found"),
    AFF(ID, 1, "Fixed his rota quietly"),
    QUEST.stage(ID, 3), SET("q_teobalt_s3", (s) => s.day),
    { talk: true, time: 2 }
  ]
});
scene("q_teobalt_ran_q", {
  steps: [
    { show: "teobalt" },
    N("Teobalt has a red pen out, which you have never seen before."),
    TB(`"The Wednesday crates stood outside the Campus Store until six. Nobody signed for them." He makes one red mark. "I'd put Miss Camara in two places. She went to the one with water in it. Entirely reasonable."`, { when: (s) => FN(s) !== "Freddie" }),
    TB(`"The Wednesday crates stood outside the Campus Store until six. Nobody signed for them." He makes one red mark. "I'd put Freddie in two places. She went to the one with water in it. Entirely reasonable."`, { when: (s) => FN(s) === "Freddie" }),
    { when: (s) => !!RO.found(s), choice: [
      OPT("\"I saw it on the board. I should have said.\"", [TB(`"Oh." He looks at you for a moment as if you'd moved a chair he was about to sit on. "Then next time, say. I like being told. Even— especially that."`), { flag: "q_teobalt_ran_said" }]),
      OPT("Say nothing.", [])
    ] },
    TB(`"My error. It's in red. Red is for my errors; there aren't many lines in red, which is either good news or bad bookkeeping."`),
    { think: "Teal for me, red for him. I've never asked what teal means." },
    { flag: "q_teobalt_ran_q" },
    QUEST.stage(ID, 3), SET("q_teobalt_s3", (s) => s.day),
    { talk: true, time: 2 }
  ]
});

// ═══════════════ Aufbau 3: wer teal ist ═══════════════
scene("q_teobalt_teal", {
  background: "rare_common_room", endAt: "rare_common_room",
  steps: [
    { show: "teobalt" },
    N("The Rare Hall common room in the evening: the good armchairs taken, the kettle on its third round of the rota that works. Teobalt is at the table by the window with the rota for the Rare kitchen and a ruler. He moves the ruler off the chair beside him without being asked."),
    ME(`"Why teal? You put me in teal on everything. The legend says worries, and people who turn up. Why teal?"`),
    N("He puts the pen down. He puts the ruler on top of the pen, parallel."),
    TB(`"The colors are my brothers and sisters. A private joke; they each got a temperament when I was ten and running the calendar in crayon. Orange is Luc. Luc has a history." A very small smile. "The others would want a say in how I describe them."`),
    TB(`"Teal isn't a temperament." He looks at the window, where there's nothing but the reflection of the room. "Teal was my sister. The second of the six. A year younger than me."`),
    TB(`"She was nine. It was meningitis. She was ill on a Tuesday and she was gone on the Thursday, and in between there wasn't anything on the calendar that was any use at all."`),
    TB(`"She turned up. To everything. She was nine and she'd be standing at the door with her shoes on before anyone had said we were going anywhere." He lines up the ruler again, though it hasn't moved. "So: worries, and people who turn up. It's the same color. Nobody ever notices the teal."`),
    { choice: [
      OPT("\"I noticed.\"", [TB(`"You did." He writes nothing down. The pen stays where it is.`)]),
      OPT("Don't say anything. Sit with him.", [N("You sit. The kettle clicks off across the room and somebody whose turn it is gets up for it. After a while he lets out a breath he seems to have been holding since the ferry.")])
    ] },
    LEARN("teobalt_x_q_teal_sister", "teobalt_x_orange_luc"), TELL(ID, "rowan_x_q_knows_teal"),
    { choice: [
      OPT("\"And your parents?\"", []),
      OPT("\"Thank you for telling me.\"", [TB(`"Thank you for asking. People ask about the colors as if they were a quirk. I suppose they are. My mother says the same about me."`)])
    ] },
    TB(`"My mother has a condition." The same voice he uses for room bookings. "It's managed."`),
    { when: (s) => AFFN(s, ID) < 76, jump: "short" },
    N("And then, because you don't say anything, and because it's evening and the room is warm and he is very tired:"),
    TB(`"Multiple sclerosis. Since before I can remember. Mostly it's a calendar problem, which I'm good at. Rests, appointments, who does the stairs. It goes quiet for a year at a time."`),
    TB(`"When I was fifteen I had everything under control. I'd done the week. I'd done the month. And on a Wednesday morning she couldn't stand up, and nothing on the list was the thing that was happening." He turns the ruler over. "I haven't trusted a plan since. I just make more of them."`),
    LEARN("teobalt_x_mother_ms", "teobalt_x_relapse_fifteen"), { flag: "q_teobalt_ms" },
    { jump: "end" },
    { label: "short" },
    N("He says it with a period at the end, and you hear the door in it. He picks the pen back up."),
    { label: "end" },
    { flag: "q_teobalt_teal" }, AFF(ID, 3, "Asked why teal"),
    NOTE(ID, "Teal was his sister: the second of six, a year younger. She died at nine. He uses her color for worries, and for people who turn up."),
    QUEST.stage(ID, 4), SET("q_teobalt_s4", (s) => s.day + 1),
    { time: 30 }
  ]
});

// ═══════════════ Aufbau 4: der Ordner ═══════════════
scene("q_teobalt_folder", {
  steps: [
    { show: "teobalt" },
    N("Teobalt has a gray ring binder under his arm with colored tabs down the side. On the spine, in label tape: IN CASE."),
    TB(`"Do you have a minute? I need to show this to somebody, and it ought to be somebody teal."`),
    N("He opens it on the nearest flat surface. Keys. Responsibilities. Telephone numbers. The order of things. Everything he does, written so that somebody who isn't him could do it."),
    TB(`"In case I'm hit by a bus." He says it as if reading out a fire drill. "Statistically unlikely. I've done the figures."`),
    { label: "pages" },
    { choice: [
      OPT("Look at the keys.", [N("KEYS. Chamber: Miss Sterling. Boiler cupboard: Mama, on the hook behind the flour. Gym scoreboard: Coach Rox, who will say it is not her clock. Mains stopcock for the row: under the kitchen steps at Mama's, red wheel."), { flag: "q_teobalt_cover_read" }, { flag: "q_teobalt_f_keys" }], { when: NF("q_teobalt_f_keys") }),
      OPT("Look at the order of things.", [N("THE ORDER OF THINGS. 1. Anything that is wet, on fire or bleeding. 2. Anything Mama has asked for. 3. Anything with a time on it. 4. Anything with a name on it. 5. The rest, in the order it came in."), TB(`"Number one has never happened. That's not a reason to leave it off."`), { flag: "q_teobalt_f_order" }], { when: NF("q_teobalt_f_order") }),
      OPT("Look at the budget section.", [N("COMMONS REPAIRS, FIGURES FOR COUNCIL. Boiler safety valve, 140. Roof felt for Bungalows 3 and 5, 230. Laundry machine two, 610. Total 980. Left in the repair line this term: 420."), TB(`"Lead with the valve. It's the cheapest, and it's the one that could hurt somebody. The machine is the one people will argue about. Let them."`), RO.readFigures(), { flag: "q_teobalt_budget" }], { when: NF("q_teobalt_budget") }),
      OPT("\"What's the last page?\"", [], { goto: "back" })
    ] },
    { jump: "pages" },
    { label: "back" },
    N("At the very back there's a sheet folded in half and clipped shut. On the outside, in teal: THINGS I COULD NOT FIX."),
    N("He turns it over before you can read the inside, quickly, the way you turn a card you've misplayed."),
    TB(`"That one isn't part of the handover." A pause. "It's longer than it looks."`),
    LEARN("teobalt_8", "teobalt_x_q_in_case"), { flag: "q_teobalt_folder" },
    TB(`"Thank you for looking. I had to show it to someone. It's no use to anybody if only I know where it is."`),
    AFF(ID, 2, "Looked at the folder with him"),
    QUEST.stage(ID, 5),
    { talk: true, time: 5 }
  ]
});

// ═══════════════ Der Anruf ═══════════════
scene("q_teobalt_fetch", {
  steps: [
    { when: (s) => UP("freddie")(s) && MET_FR(s), jump: "fr" },
    { show: "junho" },
    N("[[junho|Teobalt's roommate]] finds you, which he has never done before. He's out of breath and apologizing for it."),
    SAY("junho", `"Teobalt is in the council chamber. He's been on the telephone in the porter's office and then he went up there. He hasn't written anything in the room document since six. I think you should go."`),
    { jump: "go" },
    { label: "fr" },
    { show: "freddie" },
    FR(`"There you are!" Freddie, at a run, hair still wet. "Teobalt. He's in the council room. He got a CALL." She stops, and her voice drops, which is so unlike her that you're already moving. "He said he was fine. He said it twice. Go on. I'll come after."`),
    { label: "go" },
    { goto: "council_room", travel: 10 },
    { scene: "q_teobalt_call" }
  ]
});
scene("q_teobalt_call", {
  background: "council_room", endAt: "council_room",
  steps: [
    { show: "teobalt" },
    N("The chamber, every lamp on. Teobalt sits where he sat with Mama's plate, and in front of him is a sheet with fourteen names down the side, each with one line beside it, and most of the lines have been crossed out."),
    TB(`"Rowan." He doesn't get up. "My mother's had a relapse. My father can't manage the four younger ones on his own; he's tried for two days and he hasn't told me until tonight, which is— that's the part I'm angry about. The ferry goes tomorrow at twelve. I'll be back Friday."`),
    // Freitags fährt keine Fähre (nur Mi/Sa): Kapitän Stroud macht seinetwegen eine Extrafahrt; aufgelöst in q_teobalt_return
    TB(`"There is no ferry on a Friday. I rang Captain Stroud to confirm that, and he said there would be one on this Friday." He straightens the sheet. "I told him it isn't on the timetable. He said he'd never met a timetable that got seasick, and that he'd fetch me at seven."`),
    { when: (s) => s.day === 44, say: "teobalt", text: "\"Friday's papers I'll sit on Monday. The Academy has agreed, in writing; I asked before I sat down.\" Of course he did." },
    TB(`"I'm distributing my week. Fourteen people, one thing each. Nobody has to do much." He looks at the sheet. "Mr. Whisper is on a camping weekend he's invented. Mr. Abernathy doesn't answer his door. Three of them are the same person, I've just noticed. I've never made a list that doesn't work."`),
    { show: "octavia" },
    N("Octavia Sterling is standing by the window with her coat on, as if she had been about to leave for some time."),
    OC(`"Send the essentials to council, Teobalt. We'll cover them." She means it kindly, in her way. "The rest will keep."`),
    N("Teobalt looks at her. You know what 'council' means when Octavia says it: it means a list with nobody's name on it."),
    TB(`"Thank you, Octavia. I'll consider it."`),
    N("Octavia nods once, buttons her coat to the collar, and leaves the two of you to it."),
    { exit: "octavia" },
    { choice: [
      OPT("\"Give it to me. All of it.\"", []),
      OPT("\"I'll do it. Whatever's on there.\"", [])
    ] },
    N("He looks at you for a long time. Then down at the fourteen names."),
    { when: TRUST_FULL, jump: "full" },
    TB(`"Half." It comes out firmly, the way he says things he's decided in advance. "The half with times on it that are yours anyway."`),
    TB(`"Miss Brandt can do the chairs and the gym clock; Miss Njord can do Mama's things; Jun-ho will do the late book and the order. You take the rest. And the council: you'll sit for me on Thursday."`),
    TB(`"I'll ring. Wednesday and Thursday, five o'clock, the telephone at the post window. Ms. Fagundes has agreed to stay. She'll come and get you."`),
    N("He takes half the pages out of the binder and puts the rest in your hands."),
    TB(`"It isn't that I don't— it's that I'll be on a mountain with a telephone, and I'll need something to do with my hands."`),
    SET("q_teobalt_trust", "half"), RO.hand("half"),
    { jump: "both" },
    { label: "full" },
    N("He takes the gray binder out of his bag, IN CASE on the spine. He doesn't take any pages out of it. He puts it on the table and pushes it across to you with two fingers, slowly, until it's in front of you, and then he takes his hand away."),
    N("He says nothing at all. Then:"),
    TB(`"I'm not going to call to check." He holds your eye while he says it. "I'd like you to know that's deliberate."`),
    SET("q_teobalt_trust", "full"), RO.hand("full"),
    { label: "both" },
    { item: ITEM }, { flag: "q_teobalt_called" },
    SET("q_teobalt_d1", (s) => s.day + 1), RO.setD1((s) => s.day + 1),
    TB(`"The list is the first section. The rest is the rest. The council is Thursday at half past three; read the budget before, not during."`),
    LEARN("teobalt_x_q_called_home", "teobalt_7"), TELL(ID, "rowan_x_q_took_list"),
    NOTE(ID, "His mother has had a relapse. He went home on the Wednesday ferry for three days and left you his list."),
    AFF(ID, 4, "Took his list"),
    QUEST.stage(ID, 6),
    { exit: "teobalt" },
    { mapTo: IN_CHAMBER },
    { time: 30 }
  ]
});
// Verpasst: am nächsten Morgen. Vor elf fängt Teobalt Rowan unterwegs ab (er geht früh zum Steg, wie überall hin); von elf bis zwölf
// holt Freddie Rowan an den Steg; ab zwölf ist das Boot fort, und Mama hat den Ordner (halbes Vertrauen in allen drei Fassungen).
scene("q_teobalt_dawn", {
  steps: [
    { when: (s) => s.minutes >= MIN(12), jump: "mama" },
    { when: (s) => s.minutes >= MIN(11), jump: "dock" },
    { show: "teobalt" },
    // In Bungalow 7 (Ereignis gleich nach dem Aufwachen) klopft er; sonst kommt er Rowan auf dem Weg entgegen
    { when: (s) => s.location === "commons_room", text: "A knock at the door of Bungalow 7, two short raps. Teobalt is on the step with one bag over his shoulder and the gray binder under his arm. The ferry isn't until twelve. He is going down to the dock now anyway, because he goes everywhere early." },
    { when: (s) => s.location !== "commons_room", text: "Teobalt comes up the path toward you with one bag over his shoulder and the gray binder under his arm. The ferry isn't until twelve. He is going down to the dock now anyway, because he goes everywhere early." },
    TB(`"Rowan. Good. I looked for you last night and didn't find you." Very fast, very level. "My mother's had a relapse. I'll be back Friday; Captain Stroud is making a crossing for me that isn't on the timetable. I made a plan for fourteen people last night and it fell over."`),
    TB(`"Half of this is yours, if you'll have it. The other half I've given to Miss Brandt, Miss Njord and Jun-ho."`),
    { choice: [ OPT("\"I'll have it.\"", []) ] },
    TB(`"Wednesday and Thursday I'll ring at five. The post window." He takes half the pages out and gives you the binder. "The council is Thursday at half past three. Read the budget first."`),
    { run: (s) => takeHalf(s), _h: ["q_teobalt_half_dawn"] }, { item: ITEM },
    LEARN("teobalt_x_q_called_home"), AFF(ID, 2, "Took half his list"),
    N("Then he goes down the hill toward the harbor at exactly walking pace, binder-less. At the bend he nearly looks back."),
    { exit: "teobalt" },
    { talk: true, time: 5 }, { end: true },
    { label: "dock" },
    { when: UP("freddie"), show: "freddie" },
    { when: UP("freddie"), say: "freddie", text: "\"ROWAN.\" [[freddie|A red-haired girl]], at a run. \"He's going on the noon boat. His mother. He was looking for you last night. Come on.\"" },
    { when: NOT(UP("freddie")), text: "A note has been pushed under the door of Bungalow 7, in teal: Ferry dock before twelve, if you can. T. F." },
    { goto: "ferry_dock", travel: 10 },
    { show: "teobalt" },
    N("Teobalt is on the dock with one bag, the gray binder under his arm and the ferry's gangplank behind him."),
    TB(`"My mother's had a relapse. I'll be back Friday; Captain Stroud is making a crossing for me that isn't on the timetable." Very fast, very level. "I made a plan for fourteen people last night and it fell over. Half of this is yours, if you'll have it. The other half I've given to Miss Brandt, Miss Njord and Jun-ho."`),
    { choice: [ OPT("\"I'll have it.\"", []) ] },
    TB(`"Wednesday and Thursday I'll ring at five. The post window." He takes half the pages out and gives you the binder. "The council is Thursday at half past three. Read the budget first."`),
    { run: (s) => takeHalf(s), _h: ["q_teobalt_half_dock"] }, { item: ITEM },
    LEARN("teobalt_x_q_called_home"), AFF(ID, 2, "Took half his list"),
    { run: (s) => { if (s.minutes < MIN(12)) s.minutes = MIN(12); }, _h: ["q_teobalt_noon"] },
    N("At twelve the horn goes. He's up the gangplank without looking back, which is how you know he wanted to."),
    { exit: "teobalt" },
    { when: (s) => UP("freddie")(s) && !!(s.flags || {}).met_freddie, jump: "fred" },
    { time: 15 }, { end: true },
    { label: "fred" },
    N("Freddie stands at the end of the dock until the Second Chance is a smudge. She doesn't wave. When she turns round she isn't shouting, and there's nothing in capitals anywhere in her voice."),
    FR(`"He went looking for you first. Before he asked any of the others. He doesn't go looking for people. He puts them on a list."`),
    { flag: "q_teobalt_fred" },
    { time: 15 }, { end: true },
    { label: "mama" },
    N("Somebody on the row shouts that Mama wants you in her kitchen. Now, she said, and she isn't going to say it twice."),
    { goto: "commons_kitchen", travel: 10 },
    { show: "odalys" },
    MA(`"Ay, there you are." Mama, with a gray binder held against her apron like a tray. "The clipboard boy went on the noon boat. His mother. He sat in my kitchen at seven this morning and did not eat and left you this." She puts it in your hands. "Half. The other half he gave to the girl with the megaphone, and the thin one with the glasses who I am going to feed, and his roommate. He said you would know what to do. I said you would know better than him. He did not argue, which is how I knew."`),
    { run: (s) => takeHalf(s), _h: ["q_teobalt_half_mama"] }, { item: ITEM },
    LEARN("teobalt_x_q_called_home"),
    { talk: true, time: 3 }
  ]
});
// Halbes Vertrauen über den verpassten Abend: die Liste läuft ab heute (Mittwoch)
function takeHalf(s) {
  s.vars = s.vars || {}; s.flags = s.flags || {};
  s.vars.q_teobalt_trust = "half"; RO.hand("half").run(s);
  s.flags.q_teobalt_called = true; s.flags.q_teobalt_late = true;
  s.vars.q_teobalt_d1 = s.day; RO.setD1(s.day).run(s);
  QUEST.stage(ID, 6).run(s);
}
scene("q_teobalt_freddie", {
  steps: [
    { show: "freddie" },
    N("Freddie finds you without seeming to look. She has walked him to the ferry; you can tell from the salt on her sleeves and the way she keeps glancing at the water."),
    N("She stands next to you for a while. When she speaks it's in her ordinary voice, the one nobody hears, with nothing in capitals anywhere in it."),
    FR(`"He picked you. He's never picked anyone."`),
    N("Then she goes, not running, for once."),
    { exit: "freddie" },
    { flag: "q_teobalt_fred" }, LEARN("freddie_x_q_he_picked_you"),
    { talk: true, time: 2 }
  ]
});

// ═══════════════ Die drei Tage: Aufgaben (Klickstellen, nur Rowans Zeilen) ═══════════════
const DONE = (id) => RO.done(id, "ROWAN");
scene("q_teobalt_j_d1_boiler", {
  background: "commons_kitchen", endAt: "@stay",
  steps: [
    N((s) => `The boiler, the book, the dial. ${RO.read(s.day)}. You write the whole line, date, time, reading, initials, the way the cover says.`),
    RO.write((s) => INIT(s) + ". " + LNAME(s).charAt(0).toUpperCase() + ".", (s) => RO.read(s.day)), SET("q_teobalt_read1", (s) => RO.read(s.day)),
    N("There's no second line under yours this time. Nobody is coming down the hill in twenty minutes to check.", { when: F("q_teobalt_log_seen") }),
    N("Nobody is going to come and check it. It has your initials on it.", { when: NF("q_teobalt_log_seen") }),
    DONE("d1_boiler"), { time: 10 }
  ]
});
scene("q_teobalt_j_d1_chairs", {
  background: "lecture_hall", endAt: "@stay",
  steps: [
    N("Twenty chairs, five rows of four, along the crack in the floorboards. The cupboard door still sticks. You know how to kick it now."),
    DONE("d1_chairs"), { time: 20 }
  ]
});
scene("q_teobalt_j_d1_crates", {
  background: "campus_store", endAt: "@stay",
  steps: [
    { when: UP("cati"), show: "cati" },
    N("The Wednesday crates are stacked by the back door, and Cati's slip is pinned to the top one: TWELVE CRATES, TINS, BULBS, PAPER, SIGN HERE."),
    N("You count. Eleven. You count again, because he would. Eleven."),
    { choice: [
      OPT("Write \"11, not 12\" on the slip, then sign.", [
        { when: UP("cati"), say: "cati", text: "\"Eleven? Ha! The carter owes me a crate, then, and he owes me a fish already.\" She's delighted. \"Teobalt does that. Writes the real number. Nobody else does.\"" },
        { flag: "q_teobalt_counted" }]),
      OPT("Sign it. It's probably under the others.", [N("You sign. Under the others there's floor."), RO.note("Wed, crates: signed for twelve, there were eleven. My fault; I didn't write it down.")])
    ] },
    DONE("d1_crates"), { time: 30 }
  ]
});
scene("q_teobalt_j_d1_mama", {
  background: "campus_store", endAt: "commons_kitchen",
  steps: [
    N("Mama's two crates are marked with her name in pencil, FUENTES, underlined. Flour in one, tins in the other. The flour one weighs exactly what flour weighs."),
    { goto: "commons_kitchen", travel: 15 },
    { show: "odalys" },
    MA(`"On the table. No, the other table. Good." She doesn't ask where Teobalt is. She looks at the crates, then at you, and puts a plantain fritter in your hand without a word.`),
    DONE("d1_mama"), { time: 10 }
  ]
});
scene("q_teobalt_j_d1_late", {
  background: "rare_lobby", endAt: "@stay",
  steps: [
    N("The late book on the Rare Hall counter is ruled in four colors, of course. OUT · BACK · INITIALS. Two lines without a BACK. At ten to ten both names come in together, arguing about a ruling, and you initial them in."),
    DONE("d1_late"), { time: 30 }
  ]
});
scene("q_teobalt_j_d2_boiler", {
  background: "commons_kitchen", endAt: "@stay",
  steps: [
    { when: (s) => !RO.burstAt(s), jump: "falling" },
    N((s) => `The dial says ${RO.read(s.day)} and steady again now the main is shut. You write it down. In the margin, smaller: pipe, B2, see back page.`),
    RO.write((s) => INIT(s) + ". " + LNAME(s).charAt(0).toUpperCase() + ".", (s) => RO.read(s.day)),
    DONE("d2_boiler"), { time: 10 }, { end: true },
    { label: "falling" },
    N((s) => `The needle isn't where it was yesterday. ${RO.read(s.day, true)}, and while you watch it, it slides a hair lower.`),
    { think: "Falling. Somewhere the water's going where it shouldn't." },
    RO.write((s) => INIT(s) + ". " + LNAME(s).charAt(0).toUpperCase() + ". FALLING", RO.read(1, true)),
    DONE("d2_boiler"), { time: 5 },
    { scene: "q_teobalt_pipe" }
  ]
});
scene("q_teobalt_j_d2_bread", {
  background: "cafeteria", endAt: "commons_kitchen",
  steps: [
    N("The Thursday bread is in two paper sacks by the Mess kitchen door, still warm enough to fog the paper. You carry it down the hill against your chest like something alive."),
    { goto: "commons_kitchen", travel: 15 },
    DONE("d2_bread"), { time: 5 }
  ]
});
scene("q_teobalt_j_d2_ladder", {
  background: "rare_lobby", endAt: "@stay",
  steps: [
    { show: "silas" },
    N("Silas is halfway up a ladder at the cracked lobby window with a pane of glass under one arm and putty on his thumb."),
    SI(`"I've no need of anyone holding it." He doesn't look down. "Hold it, then. Not my business who holds what."`),
    N("You hold it. For forty minutes he says nothing, and then, setting the last bead of putty with his thumb: \"Your man with the clipboard. He wrote me a note about this window in September. Three colors. I kept it.\""),
    LEARN("silas_x_q_kept_note"),
    DONE("d2_ladder"), { time: 40 }
  ]
});
scene("q_teobalt_j_d2_clock", {
  background: "gym", endAt: "@stay",
  steps: [
    N("The gym scoreboard is four minutes slow, exactly as the folder says. A new battery from the cupboard, and you wait by the open door for the chapel bell to set it by."),
    N("Somebody's left a note taped under the scoreboard in teal: THANK YOU. It's dated the first week of term. He's been doing this since he got here."),
    DONE("d2_clock"), { time: 20 }
  ]
});
scene("q_teobalt_j_d2_laundry", {
  background: "commons_laundry", endAt: "@stay",
  steps: [
    N("Machine two in Bungalow 8 has a list taped to its lid: four loads tonight, four names, four times. Somebody has left wet socks in it overnight, as foretold. You fish them out and start the first load at the time on the list."),
    DONE("d2_laundry"), { time: 20 }
  ]
});
scene("q_teobalt_j_p_bed", {
  background: "commons_laundry", endAt: "@stay",
  steps: [
    N("Bungalow 2's bedding, still heavy with pipe water, goes into the dryer in two loads. Somebody's teddy bear goes in with it in a pillowcase. You decide not to know whose."),
    DONE("p_bed"), { time: 30 }
  ]
});
scene("q_teobalt_j_d3_boiler", {
  background: "commons_kitchen", endAt: "@stay",
  steps: [
    N((s) => `${RO.read(s.day)}, steady. You write the line. The last two days are in your hand now, under weeks of his.`),
    RO.write((s) => INIT(s) + ". " + LNAME(s).charAt(0).toUpperCase() + ".", (s) => RO.read(s.day)),
    DONE("d3_boiler"), { time: 10 }
  ]
});
scene("q_teobalt_j_d3_order", {
  background: "main_gate", endAt: "@stay",
  steps: [
    N("Mama's order for the week is two sheets in her big round hand: forty pounds of rice, beans, onions, the good oil, NOT the other oil. The town cart is at the gate and the carter is already looking at his watch."),
    N("He reads it, grunts, and puts it in his breast pocket. \"Tell her not the other oil,\" he says. \"I know,\" you say."),
    DONE("d3_order"), { time: 15 }
  ]
});
scene("q_teobalt_j_d3_valve", {
  background: "campus_store", endAt: "@stay",
  steps: [
    { when: UP("cati"), show: "cati" },
    N("The safety valve comes in a small, heavy box with a docket on it in triplicate. It's brass and it's ugly and it's going to stop something exploding."),
    { when: UP("cati"), say: "cati", text: "\"Sign there, Wildcard. Ha! Look at you. A week ago you were signing for postcards.\"" },
    { flag: "q_teobalt_valve" },
    DONE("d3_valve"), { time: 15 }
  ]
});
scene("q_teobalt_j_d3_fit", {
  background: "commons_kitchen", endAt: "@stay",
  steps: [
    { show: "silas" },
    N("Silas has the boiler's side panel off and his head inside it. You hold the lamp. The folder says not to talk to him while he does it."),
    { choice: [
      OPT("Hold the lamp and say nothing.", [N("Forty minutes. The lamp gets heavy. You don't move it. At the end of it the old valve is on the floor, weeping, and the new one is in, and the needle sits exactly on the line."),
        SI(`"Steady hands." He wipes his own on a rag. "Your man wrote that, too. 'Doesn't talk.' I'll not argue with him."`), { flag: "q_teobalt_lamp" }]),
      OPT("Ask him how it works.", [SI(`"It works by me not being talked to." Not unkindly. He goes back inside the boiler.`), N("It takes an hour. At the end of it the needle sits on the line.")])
    ] },
    { flag: "q_teobalt_fit" },
    DONE("d3_fit"), { time: 45 }
  ]
});
scene("q_teobalt_j_d3_rota", {
  background: "commons_kitchen", endAt: "@stay",
  steps: [
    N("Next week's rota is in the folder under R: two sheets, four colors, his hand. You pin one to Mama's wall over the old one. The chamber gets the other on your way, or will."),
    N("At the bottom, in teal, the line with no day and no time is still there: ON CALL. And your name."),
    DONE("d3_rota"), { time: 20 }
  ]
});

// ═══════════════ Donnerstag: das Rohr ═══════════════
const STOP_WRONG = [
  ["The tap under the sink in Bungalow 2.", "That's the sink tap. It stops the sink. The ceiling keeps going."],
  ["The boiler cupboard at Mama's.", "The boiler has its own valves and none of them are this. Mama watches you look and says nothing, which is worse."]
];
scene("q_teobalt_pipe", {
  steps: [
    { when: UP("hedda"), show: "hedda" },
    { when: UP("hedda"), say: "hedda", text: "\"Rowan!\" Hedda, barefoot, at full rally volume. \"Bungalow two is a LAKE. The pipe in the ceiling's gone. Trixie's holding a saucepan under it, which is not a strategy. Where's Teobalt? Of course he isn't here. Where's his list?\"" },
    { when: NOT(UP("hedda")), text: "Trixie Hollis, barefoot, at a run: Bungalow 2 is under an inch of water, a pipe in the ceiling has gone, and she has been holding a saucepan under it for ten minutes." },
    RO.burst((s) => s.minutes), { flag: "q_teobalt_burst" },
    { goto: "commons_beach", travel: 5 },
    N("Bungalow 2. Water comes through the ceiling in a sheet the width of a door and the floor is a shallow, cheerful lake with somebody's slippers in it. Nobody's list has this on it."),
    { think: "First: wet, on fire or bleeding. It's wet. Turn the water off. Where's the main for the row?" },
    { label: "stop" },
    { choice: [
      OPT("Under Mama's kitchen steps. The red wheel.", [], { goto: "shut",  when: (s) => !!(s.flags || {}).q_teobalt_cover_read || !!(s.flags || {}).q_teobalt_budget || RO.figures(s) }),
      OPT("Run and ask Mama.", [N("Mama is at the stove. She doesn't turn round. \"Under my steps. The red wheel. Twelve years, and every one of you asks me with water running.\""), { time: 10 }, SET("q_teobalt_stop", (s) => (V(s, "q_teobalt_stop") || 0) + 1)], { goto: "shut" }),
      OPT(STOP_WRONG[0][0], [N(STOP_WRONG[0][1]), { flag: "q_teobalt_w0" }, { time: 5 }, SET("q_teobalt_stop", (s) => (V(s, "q_teobalt_stop") || 0) + 1)], { when: NF("q_teobalt_w0") }),
      OPT(STOP_WRONG[1][0], [N(STOP_WRONG[1][1]), { flag: "q_teobalt_w1" }, { time: 5 }, SET("q_teobalt_stop", (s) => (V(s, "q_teobalt_stop") || 0) + 1)], { when: NF("q_teobalt_w1") }),
      OPT("Look in the folder.", [{ flag: "q_teobalt_w2" }, N("KEYS, second page, at the bottom, in teal: Mains stopcock for the row: under the kitchen steps at Mama's, red wheel. Righty-tighty. In case."), { flag: "q_teobalt_cover_read" }, { time: 2 }], { when: NF("q_teobalt_w2") })
    ] },
    { jump: "stop" },
    { label: "shut" },
    N("Under Mama's kitchen steps, behind a bucket and a broom that has lost its argument with time, a red wheel. It's stiff. You put both hands on it and lean."),
    N("Across the row the sheet of water in Bungalow 2 thins to a rope, and to a string, and to drips."),
    { when: (s) => (V(s, "q_teobalt_stop") || 0) > 0, text: "It took longer than it should have. The floor of Bungalow 2 will remember." },
    { when: (s) => (V(s, "q_teobalt_stop") || 0) > 0, run: (s) => RO.note("Thu, pipe in B2: I didn't know where the main was. It's in the folder. It was always in the folder.").run(s) },
    { think: "Now: somebody who can fix a pipe. And then everything else on today's list still wants doing. I can't be in three places. I can fetch two people, maybe." },
    { label: "help" },
    { when: (s) => RO.helpers(s).length >= 2, jump: "plan" },
    { choice: [
      OPT("Fetch Baylee.", [{ scene: "q_teobalt_h_baylee" }], { when: (s) => RO.helpers(s).indexOf("baylee") < 0 && !(s.flags || {}).q_teobalt_h_baylee }),
      OPT("Fetch Tobias.", [{ scene: "q_teobalt_h_tobias" }], { when: (s) => RO.helpers(s).indexOf("tobias") < 0 && !(s.flags || {}).q_teobalt_h_tobias }),
      OPT("Fetch Maisie.", [{ scene: "q_teobalt_h_maisie" }], { when: (s) => RO.helpers(s).indexOf("maisie") < 0 && !(s.flags || {}).q_teobalt_h_maisie && !!(s.flags || {}).met_maisie }),
      OPT("Leave a note for Mr. Grieve.", [{ scene: "q_teobalt_h_silas" }], { when: (s) => RO.helpers(s).indexOf("silas") < 0 && !(s.flags || {}).q_teobalt_h_silas }),
      OPT("That'll have to do.", [], { goto: "plan" })
    ] },
    { jump: "help" },
    { label: "plan" },
    N("You sit on the steps of Bungalow 2 with the folder open on your knees and today's list, and a pencil, and the water still dripping behind you."),
    { fx: async (C, S) => RO.replan(S) },
    RO.pin(),
    { run: (s) => settlePlan(s), _h: ["q_teobalt_settle"] },
    N((s) => planText(s)),
    { when: (s) => V(s, "q_teobalt_mop") === s.day, text: "Then you take Mama's mop and bucket to Bungalow 2 yourself and push the lake out of the door, one doorway's width at a time, until the floor is only a floor again." },
    { when: (s) => V(s, "q_teobalt_mop") === s.day, time: 30 },
    { time: 15 }
  ]
});
const HELP = (id, steps) => scene("q_teobalt_h_" + id, { steps: [{ flag: "q_teobalt_h_" + id }].concat(steps) });
HELP("baylee", [
  { when: (s) => !UP("baylee")(s) || AFFN(s, "baylee") < 20, jump: "no" },
  { show: "baylee" },
  BA(`"A pipe." Baylee's already pulling his boots on. "Pipes went every winter at home. Wrap it. Swear at it." A beat. "I can do both."`),
  RO.help("baylee"), { time: 5 }, { end: true },
  { label: "no" },
  N("Baylee's bunk is empty and made. He's gone early somewhere; nobody knows where."), { time: 5 }
]);
HELP("tobias", [
  { when: (s) => !UP("tobias")(s), jump: "gone" },
  { show: "tobias" },
  { when: (s) => AFFN(s, "tobias") < 35, jump: "no" },
  TO(`"Fixing it ain't my trade, Vance. Mopping, carrying, shifting, I'm your man, ain't I." He's already rolling up his sleeves. "I never said no to a morning's graft in my life."`),
  RO.help("tobias"), { time: 5 }, { end: true },
  { label: "no" },
  TO(`"Ain't my pipe, Vance." He doesn't look up from the step he's sitting on. "You was the one said yes to his list, weren't you."`),
  { time: 5 }, { end: true },
  { label: "gone" },
  N("Tobias isn't about."), { time: 5 }
]);
HELP("maisie", [
  { when: (s) => !UP("maisie")(s) || AFFN(s, "maisie") < 25, jump: "no" },
  { show: "maisie" },
  MS(`"A burst pipe? Oh, love." Maisie's got her tool roll under her arm before you've finished. "Aye, I'll sort it. I were fixing our Dad's pipes before I could reach the sink. Is there owt else wants doing while I'm wet?"`),
  RO.help("maisie"), { time: 5 }, { end: true },
  { label: "no" },
  N("Maisie's workbench is covered with a cloth and her door is shut. She's out."), { time: 5 }
]);
HELP("silas", [
  N("Mr. Grieve is at the lighthouse until ten; the folder says so, and the lighthouse is too far to run to and still be any use here. You write it on a page torn from the back of the boiler book, in capitals: PIPE, BUNGALOW 2, MAIN SHUT, PLEASE. And your name, and the time."),
  { when: UP("odalys"), say: "odalys", text: "Mama takes it without looking at it and puts it under the sugar tin. \"He comes for his bread at ten,\" she says, as if it were a law of nature." },
  RO.help("silas"), { time: 10 }
]);
// Nach dem Anheften: Helfer und Freiwillige erledigen ihre Zeilen, LEAVE wandert hinten in den Ordner; Rowans Zeilen bleiben Klickstellen
const NAMEOF = { SILAS: "Mr. Grieve", BAYLEE: "Baylee", TOBIAS: "Tobias", MAISIE: "Maisie" };
function settlePlan(s) {
  for (const t of RO.TASKS.concat(RO.PIPE)) {
    if (t.d !== 2) continue;
    const w = RO.who(s, t.id), st = RO.state(s, t.id);
    if (st !== "open") continue;
    if (w === "LEAVE") RO.leave(t.id).run(s);
    else if (NAMEOF[w]) RO.done(t.id, w).run(s);
    else if (w === "ROWAN" && !t.spot) { RO.done(t.id, "ROWAN").run(s); s.vars.q_teobalt_mop = s.day; }   // Wischen: gleich jetzt, ohne Klickstelle
  }
  let fix = RO.who(s, "p_fix");
  // Nichts angeheftet: wer zum Rohr geholt wurde und Rohre kann, macht es trotzdem
  if (!RO.pinned(s) && !fix) { const h = RO.helpers(s).find(x => x !== "tobias"); if (h) { fix = h.toUpperCase(); RO.done("p_fix", fix).run(s); } }
  s.vars.q_teobalt_fix = fix || "LEAVE";
  if (fix === "LEAVE" || !fix) RO.note("Thu, B2: no water until somebody could fix the pipe. Hedda and Trixie washed at Mama's.").run(s);
}
function planText(s) {
  const fix = V(s, "q_teobalt_fix"), out = [];
  out.push(fix === "SILAS" ? "Mr. Grieve will be at Bungalow 2 at ten with a length of copper and no opinions." : fix === "BAYLEE" ? "Baylee is already up a chair in Bungalow 2 with a rag and a roll of tape, swearing at the joint in a farm accent." : fix === "MAISIE" ? "Maisie is up a chair in Bungalow 2 with her tool roll open, singing at the pipe." : "Nobody can fix the pipe today. Bungalow 2 stays dry and waterless; Hedda and Trixie will wash at Mama's.");
  if (!RO.pinned(s)) { out.push("You close the folder without moving a single line. The list stays the way he wrote it, and where it says two things at once, you'll find out which one gives."); return out.join(" "); }
  const left = RO.TASKS.concat(RO.PIPE).filter(t => t.d === 2 && RO.state(s, t.id) === "left").length;
  out.push(left ? "The rest is pinned up on the folder's first page in pencil, with your name on most of it and one line, or more, that just says: left." : "The rest is pinned up on the folder's first page in pencil. Every line has a name on it.");
  return out.join(" ");
}

// ═══════════════ Donnerstag: die Ratssitzung ═══════════════
scene("q_teobalt_j_d2_council", {
  background: "council_room", endAt: "council_room",
  steps: [
    { show: ["octavia", "imara", "tavita", "pilar"], for: 3 }, { show: "noor", for: 2, when: UP("noor") },
    N("The Thursday council: the horseshoe full, [[octavia|the president]] at the head of it, [[imara|the treasurer]] with the ledger, [[tavita|the head proctor]] reading out the slip list in a voice built for corridors, [[pilar|a girl with a red ribbon]] taking the minute."),
    { when: UP("noor"), text: "On the public bench, [[noor|a girl in a blue hijab]] sits with a pencil exactly parallel to her notebook, ready to correct the minute afterwards." },
    N("Teobalt's chair has a card on it in teal: FULLINGTON · DELEGATE. You sit on it."),
    OC(`"Mr. Fullington's proxy. Item four, the Commons repair budget. You have three minutes, Rowan."`),
    { when: (s) => !RO.figures(s), jump: "nofig" },
    { choice: [
      OPT("Lead with the valve.", [
        ME(`"The boiler safety valve. One hundred and forty. The old one weeps; it's the cheapest thing on the list and it's the one that could hurt somebody."`),
        IM(`"One forty." She checks it aloud against the quote. "There's a quote. Good. And the felt for three and five, two thirty. That's three seventy of four twenty."`),
        OC(`"And the machine?"`),
        ME(`"Six hundred and ten. More than what's left. I'm asking for it anyway, so it's on the minute."`),
        OC(`"The valve and the felt are funded. The laundry machine is not this term." A beat. "That was well put."`),
        SET("q_teobalt_funded", "valve_felt")]),
      OPT("Lead with the laundry machine.", [
        ME(`"Laundry machine two. Six hundred and ten. Eighteen people, two machines, and one of them eats socks and stops when it feels like it."`),
        N("Twenty minutes of argument about socks. The valve gets mentioned at minute nineteen, by you, quickly."),
        OC(`"The valve is funded. The rest will come back next term."`),
        SET("q_teobalt_funded", "valve")]),
      OPT("Read the whole list, as written.", [
        ME(`"Valve, one forty. Felt, two thirty. Machine two, six ten. Nine eighty asked. Four twenty left in the line."`),
        IM(`"Show me the receipt." She doesn't look up. "The quotes, I mean."`),
        N("Back pocket of the folder, exactly where the note said. She reads them and nods once."),
        OC(`"Valve and felt funded. The machine is not this term."`),
        SET("q_teobalt_funded", "valve_felt")])
    ] },
    { jump: "pipe" },
    { label: "nofig" },
    ME(`"The Commons needs a boiler valve, roof felt, and the laundry machine. It's all in his folder."`),
    OC(`"Figures, Rowan?"`),
    N("They're in the folder, in the budget section, which you have not read. You open it. [[imara|The treasurer]] watches you turn pages."),
    OC(`"Deferred to Monday. Noted." Not unkindly. It's simply what happens to things without numbers.`),
    SET("q_teobalt_funded", "none"),
    RO.note("Thu, council: I hadn't read the budget. Item four deferred to Monday. The valve didn't come."),
    { label: "pipe" },
    { when: (s) => !!RO.burstAt(s), choice: [
      OPT("\"And Bungalow 2 lost a pipe this morning.\"", [
        IM(`"Emergency repairs come out of the same line." She is already writing. "Bring me the receipt for the copper and I'll pay it today. A job done today is owed today."`),
        { flag: "q_teobalt_pipe_paid" }]),
      OPT("Leave the pipe for another day.", [])
    ] },
    N("[[pilar|The girl with the red ribbon]] writes it all in the minute. At the end of the line, in her shorthand, something that might be FULLINGTON (PROXY)."),
    { exit: ["octavia", "imara", "tavita", "pilar", "noor"] },
    DONE("d2_council"),
    { time: 60 }
  ]
});

// ═══════════════ Halbes Vertrauen: die Anrufe (Mi, Do 17:00, Postschalter) ═══════════════
scene("q_teobalt_ring1", {
  endAt: "campus_store",
  steps: [
    { when: UP("cati"), show: "cati" },
    { when: UP("cati"), say: "cati", text: "\"Wildcard! There you are. Telephone, at my window. Mountain on the line, very polite. Ha! Come on.\"" },
    { when: NOT(UP("cati")), text: "The upperclassman on the Campus Store rota comes looking for you, aggrieved at the walk: there's a telephone call for you at the post window. From a mountain." },
    { goto: "campus_store", travel: 10 },
    { when: UP("cati"), text: "Cati hands you the receiver and goes and stands six feet away, very obviously not listening." },
    TB(`"Rowan. It's me. I have three minutes on this card." A line full of wind and somebody small crying in the background. "The boiler this morning. What was the reading?"`),
    { choice: [
      OPT("Read him the number from the book.", [ME((s) => `"${V(s, "q_teobalt_read1") || RO.read(D1(s))} bar."`), TB(`"Thank you." You can hear him write it down on a mountain.`), SET("q_teobalt_ring1", "pass")], { when: (s) => RO.state(s, "d1_boiler") === "done" }),
      OPT("\"About one and a half.\"", [TB(`"One and a half." You can hear the pencil hover. "I'll write a small question mark after it. The boiler won't have one."`), SET("q_teobalt_ring1", "soft")], { when: (s) => RO.state(s, "d1_boiler") === "done" }),
      OPT("\"I didn't get to it this morning.\"", [TB(`"Right." A pause. "Thank you for saying so. Tomorrow, then."`), SET("q_teobalt_ring1", "pass")], { when: (s) => RO.state(s, "d1_boiler") !== "done" }),
      OPT("\"It was fine.\"", [TB(`"Fine." You can hear him not writing it down. "There's a column for the reading, Rowan. It's empty."`), SET("q_teobalt_ring1", "fail")], { when: (s) => RO.state(s, "d1_boiler") !== "done" })
    ] },
    TB(`"Tomorrow, five o'clock. I have to go; my father's trying to cook."`),
    { mapTo: AT_WINDOW },   // drinnen am Postschalter bleiben (der Platz „campus_store“ liegt an der Außentür)
    { time: 10 }
  ]
});
scene("q_teobalt_ring2", {
  endAt: "campus_store",
  steps: [
    { when: UP("cati"), show: "cati" },
    { when: UP("cati"), say: "cati", text: "\"Wildcard! Mountain for you, at my window.\"" },
    { when: NOT(UP("cati")), text: "The store-rota upperclassman again, more aggrieved: telephone, the post window, the mountain." },
    { goto: "campus_store", travel: 10 },
    { when: UP("cati"), say: "cati", text: "Quieter, as she hands it over: \"He sounds tired. Tell him something good.\"" },
    TB(`"Rowan. The council."`),
    N((s) => V(s, "q_teobalt_funded") === "none" ? "You tell him: deferred to Monday. You hadn't read the figures." : V(s, "q_teobalt_funded") === "valve" ? "You tell him: the valve, funded. The rest next term." : V(s, "q_teobalt_funded") ? "You tell him: valve and felt funded, the machine not this term." : "You tell him the council's still to come, or came without you."),
    TB(`"Thank you." Then: "Anything else? Anything at all?"`),
    { when: (s) => !!RO.burstAt(s), choice: [
      OPT("\"A pipe burst in Bungalow 2 this morning. It's handled.\"", [TB(`"A pipe." Very calmly. At his end somebody small asks him something and, for once, doesn't get an answer. "Handled how?"`), N((s) => "You tell him: the main shut under Mama's steps, " + (V(s, "q_teobalt_fix") && V(s, "q_teobalt_fix") !== "LEAVE" ? "who's fixing it, " : "nobody to fix it yet, ") + "what you moved, and what you've left. He doesn't interrupt once."), TB(`"Good." A long breath down the line. "That's— good. That isn't in any of my plans."`), SET("q_teobalt_ring2", "pass")]),
      OPT("\"Nothing to report.\"", [TB(`"Good. Good." He sounds relieved, and you feel the lie sit down somewhere behind your ribs.`), SET("q_teobalt_ring2", "fail")])
    ] },
    { when: (s) => !RO.burstAt(s), text: "There's nothing else. He sounds as if he doesn't believe it, and then as if he wants to." },
    TB(`"Tomorrow evening, then. Captain Stroud still means it; I rang him twice to give him the chance not to. I won't ring you tomorrow. I'll just come."`),
    { mapTo: AT_WINDOW },   // drinnen am Postschalter bleiben (der Platz „campus_store“ liegt an der Außentür)
    { time: 10 }
  ]
});

// ═══════════════ Rückkehr (Freitag ab 20:15) ═══════════════
scene("q_teobalt_return", {
  background: "@view", endAt: "commons_kitchen",
  steps: [
    { show: "teobalt" },
    { when: (s) => s.day === D3(s) && s.minutes < MIN(21), text: "A while ago you heard the horn of the Second Chance, one short blast, on a Friday, when there is no ferry. Now Teobalt comes up from the dock with his bag still on his shoulder and the color gone out of his face, gray as the binder. He has walked straight to wherever you are, as if you were on the way." },
    { when: (s) => s.day === D3(s) && s.minutes >= MIN(21), text: "Teobalt finds you with his bag still on his shoulder and the color gone out of his face, gray as the binder. The Second Chance put him ashore a while ago, him and nobody else; he has been looking for you since, as if you were on the way." },
    { when: (s) => s.day !== D3(s), text: "Teobalt finds you. He's been back since Friday night; he looks as if he hasn't slept since the mountain." },
    TB(`"Rowan. The folder. May I—"`),
    { choice: [
      OPT("\"Sit down. Eat first.\"", []),
      OPT("\"After you've eaten. Mama's.\"", [])
    ] },
    N("He opens his mouth to object, procedurally, and you watch him hear what you said, and mean it, and close it again."),
    TB(`"Yes. All right." Very quietly. "Mama's."`),
    { goto: "commons_kitchen", travel: 10 },
    { show: "odalys" },
    MA(`"Sit." Mama doesn't ask where he's been. A bowl, a spoon, bread torn not cut. "Eat. Then talk. Not the other way."`),
    N("He eats the way he did the first night, fast and then slowly. He doesn't count minutes. Mama stands over him with a dishcloth until the bowl is empty and then fills it again without asking."),
    { exit: "odalys" },
    { run: (s) => settleDay(s, 3), _h: ["q_teobalt_settle3"] },
    N("Then you give him the folder."),
    N((s) => doneText(s)),
    { when: (s) => RO.back(s).length > 0, jump: "back" },
    N("He turns to the last page. The outside of the fold, where the blank lines are, is still blank."),
    TB(`"Nothing." He looks at it for a long time. "There's always something."`),
    ME(`"There was a pipe. It's on the first page. It got done."`),
    { jump: "home" },
    { label: "back" },
    N("He turns to the last page. On the outside of the fold, on the blank lines, in your hand:"),
    N((s) => RO.back(s).join(" ")),
    N("He reads it for a long time. Long enough to read it four times."),
    TB(`"The list was over-full. By design; I knew it was over-full when I wrote it. That's a planning error, which makes it mine, not—" He stops.`),
    TB(`"That's what I say." Slowly. "About me. When it goes wrong, I find the procedural reason it doesn't count. I've just done it for you."`),
    N("He puts his pen down on the folder and doesn't pick it up."),
    TB(`"It counts. You wrote it down. That's the whole point of writing it down."`),
    { flag: "q_teobalt_excuse" },
    { label: "home" },
    ME(`"How's your mother?"`),
    TB(`"She's stable. It's managed."`),
    { choice: [
      OPT("\"And you?\"", []),
      OPT("\"Tell me properly.\"", [])
    ] },
    { when: F("q_teobalt_ms"), jump: "more2" },
    N("A long pause. Mama runs a tap and turns it off again."),
    TB(`"Multiple sclerosis. Since before I can remember. Mostly it's a calendar problem, which I'm good at. And sometimes it isn't, and then nothing I've written down is the thing that's happening."`),
    TB(`"When I was fifteen I had everything under control. And on a Wednesday morning she couldn't stand up. I've made more plans ever since. Better ones. It never once made it a plan that worked on the day."`),
    LEARN("teobalt_x_mother_ms", "teobalt_x_relapse_fifteen"),
    { label: "more2" },
    TB(`"This time she can stand. She was cross with me for coming. My father cooked twice; none of us will speak of it." He breathes out. "Luc's running the calendar. He's added a color. I've decided not to have an opinion."`),
    { when: NOT(HALF), ...TB(`"And I didn't make a plan for here. I gave it to you." He says it as if he's surprised by the sentence. "It's the first time I've come back from anything and not been afraid of what I'd find."`) },
    { when: HALF, ...TB(`"I gave half of it to you, and half to three people I could check." He turns the spoon until it's parallel with the table edge. "I was afraid the whole way across. Of your half, mostly. It was the wrong half to be afraid of. Next time I'd do it the other way round."`) },
    TB(`"Captain Stroud came over for one passenger. I offered to pay for the crossing. I had worked it out." He looks into the bowl. "He said he's been one head short since Wednesday, and he doesn't sleep on it."`),
    { when: HALF, say: "teobalt", text: "\"I'd rung twice already. There's a telephone on the boat.\" He makes a face at himself. \"I didn't use it. That's progress, of a kind.\"" },
    { when: FULL, say: "teobalt", text: "\"I didn't ring. There's a telephone on the boat.\" He makes a face at himself. \"I stood next to it the whole way across.\"" },
    LEARN("teobalt_x_q_didnt_ring"),
    N("He takes a sheet out of the back pocket of the binder: next week's rota, the spare copy, with your name in teal at the foot of it. He tears off the bottom strip, neatly, along a ruler that he doesn't have, and writes on it in teal, and gives it to you."),
    N((s) => `${SUR(s)}: OFF DUTY, PERMANENTLY.`),
    TB(`"You're still on call." The corner of his mouth moves. "That's a different color."`),
    { item: KEEP }, { item: ITEM, n: -1 }, RO.offDuty(),
    { flag: "q_teobalt_returned" }, SET("q_teobalt_rday", (s) => s.day), TELL(ID, "rowan_x_q_off_duty"), LEARN("teobalt_x_q_off_duty"),
    { when: F("q_teobalt_excuse"), ...NOTE(ID, "Came back on Friday evening; Captain Stroud made an extra crossing just for him. His mother is stable. He read your back page, found an excuse for you, and noticed it was the one he uses on himself.") },
    { when: NOT(F("q_teobalt_excuse")), ...NOTE(ID, "Came back on Friday evening; Captain Stroud made an extra crossing just for him. His mother is stable. The back page was still blank. He looked at it for a long time.") },
    AFF(ID, 5, "Ran his list for three days"),
    QUEST.finish(ID),
    { time: 45 }
  ]
});
// Still fertig ohne Rückkehrszene: Andenken auf Nachfrage
scene("q_teobalt_after", {
  steps: [
    ME(`"About the folder…"`),
    TB(`"Yes." He's had it back for days; it's been on his desk, open at the last page, the whole time.`),
    { when: (s) => RO.back(s).length > 0, ...TB(`"I read your page. I've read it a number of times. It counts. You wrote it down."`) },
    { when: (s) => !RO.back(s).length, ...TB(`"Three days, and nothing on the back page. I looked twice. I kept thinking it was stuck to another one."`) },
    N((s) => `He tears the bottom strip off this week's rota and writes on it in teal: ${SUR(s)}: OFF DUTY, PERMANENTLY.`),
    TB(`"She's stable, since you'll ask. It's managed. You can ask me properly some evening. I'll answer properly."`),
    { item: KEEP }, { when: HAS(ITEM), item: ITEM, n: -1 }, RO.offDuty(),
    { flag: "q_teobalt_after" }, LEARN("teobalt_x_q_off_duty"),
    { talk: true, time: 3 }
  ]
});
function settleDay(s, d) {
  for (const t of RO.TASKS.concat(RO.PIPE)) {
    if (t.d !== d || RO.state(s, t.id) !== "open") continue;
    if (t.id.indexOf("p_") === 0 && !RO.burstAt(s)) continue;
    const w = RO.who(s, t.id) || (t.id.indexOf("p_") === 0 ? "ROWAN" : null);
    if (t.needs === "funded" && /none/.test(V(s, "q_teobalt_funded") || "none")) { RO.skip(t.id).run(s); continue; }
    if (t.needs === "valve" && /none/.test(V(s, "q_teobalt_funded") || "none")) { RO.skip(t.id).run(s); continue; }
    if (t.needs === "valve" && !(s.flags || {}).q_teobalt_valve) { RO.skip(t.id, "no valve").run(s); continue; }   // Einbau ohne abgeholtes Ventil: kein „Nobody free“
    if (w === "ROWAN") RO.miss(t.id).run(s); else if (w === "LEAVE") RO.leave(t.id).run(s); else if (w) RO.done(t.id, w).run(s);
  }
}
function doneText(s) {
  const all = RO.TASKS.concat(RO.PIPE).filter(t => (t.id.indexOf("p_") !== 0 || RO.burstAt(s)) && RO.state(s, t.id) !== "void");
  const done = all.filter(t => RO.state(s, t.id) === "done").length;
  return `He goes through the first section line by line. ${done} of ${all.length} ticked, in your hand${HALF(s) ? " and three others'" : ""}. He touches each tick with the end of his pen as if counting heads off a ferry.`;
}

// ═══════════════ Stimmung beim Ansprechen ═══════════════
STORY.talkMood = STORY.talkMood || [];
STORY.talkMood.push(
  { id: "odalys", when: (s) => !!s && START_OK(s) && EVE(s) && KITCHEN() && Q.ready(s, ID), scene: "q_teobalt_start" },
  // Hinweis auf die neue Woche nur, solange der Fehler noch bevorsteht (bis Mittwoch 16:30); danach gleich die Frage nach dem Gelaufenen
  { id: ID, when: (s) => AT_STAGE(2)(s) && NF("q_teobalt_rota_hint")(s) && s.day > T(s, "t3") && (s.day < T(s, "clash") || (s.day === T(s, "clash") && s.minutes < MIN(16, 30))), scene: "q_teobalt_rota_hint" },
  { id: ID, when: (s) => AT_STAGE(2)(s) && F("q_teobalt_told")(s) && NF("q_teobalt_apol_done")(s) && s.day > T(s, "apol_day"), scene: "q_teobalt_apology" },
  { id: ID, when: (s) => AT_STAGE(2)(s) && V(s, "q_teobalt_err") === "swap" && (s.day > T(s, "clash") || (s.day === T(s, "clash") && s.minutes >= MIN(17, 30))), scene: "q_teobalt_swap_q" },
  { id: ID, when: (s) => AT_STAGE(2)(s) && V(s, "q_teobalt_err") === "ran" && s.day > T(s, "clash"), scene: "q_teobalt_ran_q" },
  { id: ID, when: (s) => AT_STAGE(4)(s) && s.day >= T(s, "s4") && (!T(s, "call") || WK(s.day) < WK(T(s, "call"))), scene: "q_teobalt_folder" }
);

// ═══════════════ Gesprächsoptionen ═══════════════
STORY.talkExtra = STORY.talkExtra || [];
const OPTS = {};
const TELL_OPEN = (s) => AT_STAGE(2)(s) && V(s, "q_teobalt_err") === "tell" && NF("q_teobalt_told")(s) && (s.day < T(s, "clash") || (s.day === T(s, "clash") && s.minutes < MIN(16, 30)));
const NEXT_T = (s) => { for (const k of [1, 2, 3]) { if (R(s, k) == null && T(s, "t" + k) >= s.day && RO.row(s, "t" + k) && RO.row(s, "t" + k).who === "ROWAN") return k; } return 0; };
const T_TEXT = { 1: "ten to eight, twenty chairs into Monia Hall", 2: "before five, the Commons boiler, read and written in the book", 3: "the house minutes from my pigeonhole to the chamber by five" };
OPTS.teobalt = [
  { text: "\"About my times on the rota…\"", when: (s) => AT_STAGE(1)(s) && !!NEXT_T(s),
    steps: [ME("\"About my times on the rota…\""), TB((s) => `"${CAP(WHEN(s, T(s, "t" + NEXT_T(s))))}: ${T_TEXT[NEXT_T(s)]}. It's on the board."`), { talk: true, time: 1 }] },
  { text: "\"You checked my boiler reading.\"", when: (s) => F("q_teobalt_log_seen")(s) && NF("q_teobalt_checked")(s) && AT_STAGE(1, 2, 3, 4)(s),
    steps: [ME("\"You checked my boiler reading. Twenty minutes after me.\""), { scene: "q_teobalt_checked" }] },
  { text: "\"Your rota has Freddie in two places on Wednesday.\"", when: (s) => MET_FR(s) && TELL_OPEN(s),
    steps: [ME("\"Your rota has Freddie in two places on Wednesday. Half past four.\""), { scene: "q_teobalt_tell" }] },
  { text: "\"Your rota has Camara in two places on Wednesday.\"", when: (s) => !MET_FR(s) && TELL_OPEN(s),
    steps: [ME("\"Your rota has somebody called Camara in two places on Wednesday. Half past four.\""), { scene: "q_teobalt_tell" }] },
  { text: "\"Why teal?\"", when: (s) => AT_STAGE(3)(s) && (!T(s, "call") || s.day < T(s, "call")),
    steps: [{ when: (s) => IN_RARE(s) && s.minutes >= MIN(18), scene: "q_teobalt_teal" },
      { when: (s) => !(IN_RARE(s) && s.minutes >= MIN(18)), say: "rowan", text: "\"Why teal? Why am I always teal?\"" },
      { when: (s) => !(IN_RARE(s) && s.minutes >= MIN(18)), say: "teobalt", text: "\"Ask me in the evening.\" He doesn't say it lightly. \"In Rare Hall. Not on a path between two things.\"" },
      { when: (s) => !(IN_RARE(s) && s.minutes >= MIN(18)), talk: true, time: 1 }] },
  { text: "\"About the folder…\"", when: (s) => !RUN(s) && Q.done(s, ID) && NF("q_teobalt_returned")(s) && NF("q_teobalt_after")(s), steps: [{ scene: "q_teobalt_after" }] }
];
STORY.talkExtra.push((id) => OPTS[id] || null);

// ═══════════════ Ereignisse ═══════════════
const LOG_DUE = (s) => !!T(s, "logday") && NF("q_teobalt_log_seen")(s) && AT_STAGE(1, 2, 3)(s) && KITCHEN()
  && (s.day > T(s, "logday") || s.minutes >= T(s, "logmin") + 60);
const CALL_FROM = (s) => s.day === 44 ? MIN(19, 45) : MIN(19);
// Rowan auf dem Campus samt Commons (Gebiete wie der Werktag-Nachmittag, 46c-weekday.js CAMPUS), nicht in der Stadt oder draußen
const CAMPUS_ = ["campus_west", "campus_core", "campus_east", "campus_sw", "commons", "gate", "spectral", "south_walk", "cliff_walk", "headland", "breakwater"];
const ON_CAMPUS = (s) => { const m = MAP(); if (!m) return COMMONS.indexOf(s.location) >= 0;
  const C = (STORY.weekday && STORY.weekday.CAMPUS) || CAMPUS_; let id = m, n = 0;
  try { while (CMAP.D.maps[id] && CMAP.D.maps[id].inside && CMAP.D.maps[id].out && n++ < 4) id = CMAP.D.maps[id].out[0]; } catch (e) {}
  return C.indexOf(String(id).replace(/__\d+$/, "")) >= 0; };
W.events.push(
  { id: "ev_q_teobalt_start", scene: "q_teobalt_start", from: "18:00", to: "20:30", when: (s) => START_OK(s) && Q.ready(s, ID) && s.location === "commons_kitchen" && KITCHEN() },
  { id: "ev_q_teobalt_log2", scene: "q_teobalt_log2", when: LOG_DUE },
  { id: "ev_q_teobalt_apology", scene: "q_teobalt_apology", to: "23:00",
    when: (s) => AT_STAGE(2)(s) && F("q_teobalt_told")(s) && NF("q_teobalt_apol_done")(s) && s.day === T(s, "apol_day") && s.minutes >= T(s, "apol") && IN_COMMONS(s) && UP(ID)(s) },
  { id: "ev_q_teobalt_call", scene: "q_teobalt_fetch", to: "23:30",
    when: (s) => AT_STAGE(5)(s) && s.day === T(s, "call") && s.minutes >= CALL_FROM(s) && NF("q_teobalt_called")(s) && ON_CAMPUS(s) },
  { id: "ev_q_teobalt_dawn", scene: "q_teobalt_dawn", from: "07:00", to: "20:00",
    when: (s) => AT_STAGE(5)(s) && !!T(s, "call") && s.day === T(s, "call") + 1 && NF("q_teobalt_called")(s) && ON_CAMPUS(s) },
  { id: "ev_q_teobalt_freddie", scene: "q_teobalt_freddie", from: "13:00", to: "21:00",
    when: (s) => AT_STAGE(6)(s) && s.day === D1(s) && NF("q_teobalt_fred")(s) && UP("freddie")(s) && !!(s.flags || {}).met_freddie },
  // Holen (Freddie/Jun-ho zum Anruf, Cati zum Telefon, Teobalt am Morgen) nur auf dem Campus: Wege von zehn Minuten, wie bei der Rückkehr
  { id: "ev_q_teobalt_ring1", scene: "q_teobalt_ring1", from: "17:00", to: "20:00", when: (s) => AT_STAGE(6)(s) && HALF(s) && s.day === D1(s) && ON_CAMPUS(s) },
  { id: "ev_q_teobalt_ring2", scene: "q_teobalt_ring2", from: "17:00", to: "20:00", when: (s) => AT_STAGE(6)(s) && HALF(s) && s.day === D2(s) && ON_CAMPUS(s) },
  // Ab 07:45: Die Viertelstunde davor gehört dem Boiler (Mamas Küche), damit dessen „Fall“-Fassung (j_d2_boiler → Rohr) erreichbar
  // bleibt. Nur auf dem Campus: Hedda/Trixie holen Rowan nicht in der Stadt ab.
  { id: "ev_q_teobalt_pipe", scene: "q_teobalt_pipe", from: "07:45", to: "20:00", when: (s) => AT_STAGE(6)(s) && s.day === D2(s) && !RO.burstAt(s) && ON_CAMPUS(s) },
  // Nur auf dem Campus: Er kommt vom Steg her und findet Rowan auf dem Weg; in der Stadt (Friday Night Draft) oder draußen
  // wartet die Rückkehr, bis Rowan zurück ist (bis 23:00, sonst die zwei Tage danach).
  { id: "ev_q_teobalt_return", scene: "q_teobalt_return", when: (s) => AT_STAGE(6)(s) && !!D1(s) && ((s.day === D3(s) && s.minutes >= MIN(20, 15) && s.minutes < MIN(23)) || (s.day > D3(s) && s.day <= D3(s) + 2 && s.minutes >= MIN(7, 30) && s.minutes < MIN(22))) && UP(ID)(s) && ON_CAMPUS(s) }
);

// ═══════════════ Kalender ═══════════════
(window.ppDatesExtra = window.ppDatesExtra || []).push(
  { day: (s) => AT_STAGE(1)(s) && R(s, 1) == null && RO.row(s, "t1") && RO.row(s, "t1").who === "ROWAN" ? T(s, "t1") : null, at: "07:50", short: "Rota: chairs",
    title: "Teobalt's rota: twenty chairs into Monia Hall", place: "lecture_hall", known: AT_STAGE(1) },
  { day: (s) => AT_STAGE(1)(s) && R(s, 2) == null && RO.row(s, "t2") && RO.row(s, "t2").who === "ROWAN" ? T(s, "t2") : null, at: "16:00", short: "Rota: boiler",
    title: "Teobalt's rota: read the Commons boiler before five", place: "commons_kitchen", known: AT_STAGE(1) },
  { day: (s) => AT_STAGE(1)(s) && R(s, 3) == null && RO.row(s, "t3") && RO.row(s, "t3").who === "ROWAN" ? T(s, "t3") : null, at: "16:30", short: "Rota: minutes",
    title: "Teobalt's rota: the house minutes to the council chamber by five", place: "council_room", known: AT_STAGE(1) },
  { day: (s) => AT_STAGE(2)(s) && V(s, "q_teobalt_err") === "swap" ? T(s, "clash") : null, at: "16:30", short: "Rota: crates",
    title: "The Wednesday crates at the Campus Store, with your name on in pencil", place: "campus_store", known: AT_STAGE(2) },
  { day: (s) => AT_STAGE(6)(s) ? D1(s) : null, at: "12:00", short: "Teobalt's ferry", title: "Teobalt goes home on the noon ferry", place: "ferry_dock", known: AT_STAGE(6) },
  { day: (s) => AT_STAGE(6)(s) && RO.mine(s, "d2_council") ? D2(s) : null, at: "15:30", short: "Council (for Teobalt)",
    title: "Thursday council: sit for Teobalt. Item four, the Commons repair budget", place: "council_room", known: AT_STAGE(6) },
  { day: (s) => AT_STAGE(6)(s) ? D3(s) : null, at: "20:15", short: "Teobalt back", title: "Teobalt comes back: Captain Stroud is making an extra crossing for him", place: "ferry_dock", known: AT_STAGE(6) }
);

// ═══════════════ Morgens: Termine abrechnen, Stufen weiterschalten, Verfall (STORY.earlyWake; liefert nie eine Weckzeit) ═══════════════
const takeOver = (s, k) => { const r = RO.row(s, "t" + k); if (r && r.who === "ROWAN") { RO.put("t" + k, Object.assign({}, r, { who: "-" })).run(s); s.vars["q_teobalt_r" + k] = -1; } };
STORY.earlyWake = STORY.earlyWake || [];
STORY.earlyWake.unshift((s) => {
  try {
    if (!RUN(s)) return null;
    const v = s.vars = s.vars || {}, f = s.flags = s.flags || {}, st = STG(s);
    if (st === 1) {
      // verpasste Termine; nach einem nicht vollen Termin nimmt Teobalt den nächsten selbst
      for (const k of [1, 2, 3]) if (v["q_teobalt_r" + k] == null && s.day > T(s, "t" + k)) {
        const r = RO.row(s, "t" + k);
        if (r && r.who === "ROWAN") { v["q_teobalt_r" + k] = 0; RO.tick("t" + k, "gone").run(s); }
      }
      for (const k of [1, 2]) { const x = v["q_teobalt_r" + k]; if (x != null && x >= 0 && x < 2 && v["q_teobalt_r" + (k + 1)] == null) takeOver(s, k + 1); }
      if (s.day > T(s, "t3") && v.q_teobalt_r3 != null) {
        if ([1, 2, 3].every(k => (v["q_teobalt_r" + k] || 0) <= 0)) { f.q_teobalt_lapsed = true; QUEST.fail(ID).run(s); return null; }
        // die neue Woche: Freddie zweimal am Mittwoch 16:30
        let c = s.day + 2; while (DOW(c) !== 2) c++;
        v.q_teobalt_clash = c; s.quest.stage[ID] = 2;
        RO.put("clash_a", { day: "WED", time: "16:30", where: "THE BAY", what: "LANE ROPES", who: "CAMARA", col: "gold" }).run(s);
        RO.put("clash_b", { day: "WED", time: "16:30", where: "CAMPUS STORE", what: "CRATES IN", who: "CAMARA", col: "orange" }).run(s);
        RO.put("wk_m2", { day: "WED", time: "16:30", where: "BUNGALOW 8", what: "MACHINE TWO LIST", who: "NJORD", col: "orange" }).run(s);
        RO.clash("clash_a", "clash_b").run(s);
      }
      return null;
    }
    if (st === 2) {
      // ungelöst bis Mittwoch 16:30: gelaufen
      if (s.day > T(s, "clash") && (!v.q_teobalt_err || (v.q_teobalt_err === "tell" && !f.q_teobalt_told))) v.q_teobalt_err = "ran";
      // Fallback: nichts angesprochen nach fünf Tagen über den Mittwoch hinaus
      if (s.day > T(s, "clash") + 5) { s.quest.stage[ID] = 3; v.q_teobalt_s3 = s.day; }
      return null;
    }
    if (st >= 3 && st <= 5 && !v.q_teobalt_callset) {
      v.q_teobalt_callset = 1; const s3 = v.q_teobalt_s3 || s.day;
      // lieber mit Luft für teal und Ordner (fünf Tage); sonst der nächste Dienstag, der noch in einer späteren Woche liegt (Aufbau 3/4 entfallen dann)
      v.q_teobalt_call = CALLS.find(c => c >= s3 + 5) || CALLS.find(c => c >= s3 + 2 && WK(c) > WK(s3)) || 0;
    }
    if (st >= 3 && st <= 5) {
      const call = v.q_teobalt_call;
      if (!call) { if (s.day > (v.q_teobalt_s3 || s.day) + 12) { f.q_teobalt_lapsed = true; QUEST.fail(ID).run(s); } return null; }
      // Teal: bis zum Anruf; nach sieben Tagen ohne Frage weiter. Ordner: nur bis zum Sonntag vor der Anrufwoche.
      if (st === 3 && (s.day > (v.q_teobalt_s3 || s.day) + 7 || WK(s.day) >= WK(call))) { s.quest.stage[ID] = 4; v.q_teobalt_s4 = s.day; }
      if (STG(s) === 4 && (WK(s.day) >= WK(call) || s.day > (v.q_teobalt_s4 || s.day) + 6)) s.quest.stage[ID] = 5;
      // Anruf und Morgen danach verpasst (Ereignis lief nicht): still fertig
      if (STG(s) === 5 && s.day > call + 1 && !f.q_teobalt_called) { f.q_teobalt_lapsed = true; QUEST.fail(ID).run(s); }
      return null;
    }
    if (st === 6) {
      const d1 = D1(s);
      // jeden Morgen: der Vortag wird abgerechnet (Freiwillige und Helfer erledigt, Rowans offene Zeilen verpasst)
      for (let d = 1; d <= 3; d++) if (s.day > d1 + d - 1) settleDay(s, d);
      // Rückkehr verpasst: still fertig (Andenken auf Nachfrage)
      if (s.day > D3(s) + 2) { f.q_teobalt_missed_return = true; if (HAS(ITEM)(s)) s.items[ITEM] = 0; QUEST.finish(ID).run(s); }
    }
  } catch (e) {}
  return null;
});

// ═══════════════ Klickstellen: Aushänge, Boiler, Termine, die drei Tage ═══════════════
const IN_WIN = (s, from, to) => s.minutes >= MIN(+from.slice(0, 2), +from.slice(3)) && s.minutes < MIN(+to.slice(0, 2), +to.slice(3));
const SPOT = (id, label, map, tx, ty, lid, sc, x) => Object.assign({ id: "q_teobalt:" + id, label, map, tx, ty, lid, action: { id: sc, scene: sc } }, x || {});
// Mamas Küche (commons__0): der Aushang hängt über der zweiten Arbeitsplatte (px 197), der Boiler steht links neben der Tür (Zelle 10/14)
const K_ROTA = { px: 197, wpx: 18, hpx: 42 }, K_BOILER = ["commons__0", 10, 14], K_B = { hpx: 26 };
if (typeof window !== "undefined") {
  (window.ppSpotProviders = window.ppSpotProviders || []).push(() => {
    const s = (typeof S !== "undefined") ? S : null; if (!s) return [];
    const out = [SPOT("rota_c", "The duty rota", "campus_core__6", 8, 3, "council_room", "q_teobalt_rota_look"),
      SPOT("rota_k", "The duty rota", "commons__0", 12, 3, "commons_kitchen", "q_teobalt_rota_look", K_ROTA)];
    let boilerTask = false;
    if (AT_STAGE(1)(s)) {
      const mine = (k) => R(s, k) == null && s.day === T(s, "t" + k) && RO.row(s, "t" + k) && RO.row(s, "t" + k).who === "ROWAN";
      if (mine(1) && IN_WIN(s, "07:30", "08:55")) out.push(SPOT("t1", "The chair store", "campus_core__1", 12, 9, "lecture_hall", "q_teobalt_t1"));
      if (mine(2) && IN_WIN(s, "14:00", "19:00")) { boilerTask = true; out.push(SPOT("t2", "The boiler: today's reading", K_BOILER[0], K_BOILER[1], K_BOILER[2], "commons_kitchen", "q_teobalt_t2", K_B)); }
      if (mine(3) && !(s.flags || {}).q_teobalt_t3_got && IN_WIN(s, "08:00", "17:00")) out.push(SPOT("t3a", "Teobalt's pigeonhole", "gate__0", 20, 13, "rare_lobby", "q_teobalt_t3_get"));
      if (mine(3) && (s.flags || {}).q_teobalt_t3_got && IN_WIN(s, "08:00", "20:00")) out.push(SPOT("t3b", "The minute book", "campus_core__6", 10, 9, "council_room", "q_teobalt_t3_give"));
    }
    if (AT_STAGE(2)(s) && V(s, "q_teobalt_err") === "swap" && s.day === T(s, "clash") && !(s.flags || {}).q_teobalt_swap_done && IN_WIN(s, "16:15", "17:30"))
      out.push(SPOT("swap", "The Wednesday crates", "gate__1", 12, 6, "campus_store", "q_teobalt_swap_crates"));
    if (AT_STAGE(6)(s) && D1(s)) {
      for (const t of RO.TASKS.concat(RO.PIPE)) {
        if (!t.spot || s.day !== D1(s) + t.d - 1 || RO.state(s, t.id) !== "open") continue;
        if (t.id.indexOf("p_") === 0 ? (!RO.burstAt(s) || RO.who(s, t.id) !== "ROWAN") : !RO.mine(s, t.id)) continue;
        if (t.needs === "funded" && /none/.test(V(s, "q_teobalt_funded") || "none")) continue;
        if (t.needs === "valve" && !(s.flags || {}).q_teobalt_valve) continue;
        const w = RO.win(s, t.id); if (!IN_WIN(s, w[0], w[1])) continue;
        const isB = t.spot[0] === K_BOILER[0] && t.spot[1] === K_BOILER[1] && t.spot[2] === K_BOILER[2], isR = t.id === "d3_rota";
        if (isB) boilerTask = true;
        if (isR) { const k = out.findIndex(x => x.id === "q_teobalt:rota_k"); if (k >= 0) out.splice(k, 1); }   // das Anheften ersetzt das Lesen am selben Blatt
        out.push(SPOT("j_" + t.id, CAP(t.what.toLowerCase().replace(/\bmama\b/g, "Mama")), t.spot[0], t.spot[1], t.spot[2], t.lid, "q_teobalt_j_" + t.id, isB ? K_B : isR ? K_ROTA : null));
      }
    }
    if (!boilerTask) out.push(SPOT("boiler", "The boiler", K_BOILER[0], K_BOILER[1], K_BOILER[2], "commons_kitchen", "q_teobalt_boiler_look", K_B));
    return out;
  });
}

// ═══════════════ Bühnenplätze (STORY.stageAt) ═══════════════
// Wo eine Quest-Szene eine Figur hinstellt, steht sie danach auch auf der Karte (vor Tagesplan und Abendregel):
// Teobalt am Startabend im Ratsbüro (die Startszene endet dort mit ihm am Tisch), bis 21:00, und am Abend der Rückkehr bei Mama
// (die Rückkehrszene endet dort mit ihm am Tisch), bis 23:00; Silas Donnerstag 15:00–16:00 auf der
// Leiter am Lobbyfenster der Rare Hall (j_d2_ladder) und Freitag im Fenster „Valve, fit“ am Boiler in Mamas Küche (j_d3_fit).
{
  const ON = (f) => (s) => { try { return !!s && !!f(s); } catch (e) { return false; } };
  const JOB = (s, id) => { const t = RO.TASKS.find(x => x.id === id); if (!t || !D1(s) || s.day !== D1(s) + t.d - 1 || RO.state(s, id) !== "open") return false;
    const w = RO.win(s, id); return IN_WIN(s, w[0], w[1]); };
  STORY.stageAt = STORY.stageAt || [];
  STORY.stageAt.push(
    { id: ID, lid: "council_room", spot: ["campus_core__6", 11, 8], tag: "q_teobalt_eve0",
      when: ON((s) => AT_STAGE(1)(s) && (s.flags || {}).q_teobalt_took && s.day === T(s, "d0") && s.minutes < MIN(21)) },
    { id: ID, lid: "commons_kitchen", spot: ["commons__0", 14, 11], tag: "q_teobalt_back",
      when: ON((s) => !!(s.flags || {}).q_teobalt_returned && s.day === T(s, "rday") && s.minutes < MIN(23)) },
    { id: "silas", lid: "rare_lobby", spot: ["gate__0", 21, 11], tag: "q_teobalt_ladder",
      when: ON((s) => AT_STAGE(6)(s) && !!D1(s) && s.day === D2(s) && IN_WIN(s, "15:00", "16:00")) },
    { id: "silas", lid: "commons_kitchen", spot: ["commons__0", 11, 13, "fest"], tag: "q_teobalt_fit",
      when: ON((s) => AT_STAGE(6)(s) && !!(s.flags || {}).q_teobalt_valve && JOB(s, "d3_fit")) }
  );
}

// ═══════════════ Abwesenheit: Teobalt ist von der Karte, seine Ereignisse ruhen ═══════════════
const OWN = /^(ev_)?q_teobalt/;
const hideAway = () => {
  for (const l of Object.values(W.locations || {})) for (const o of (l.objects || [])) {
    if (!o || o._tq || o.sprite !== "teobalt") continue;
    const w = o.when; o._tq = true;
    o.when = (s) => !AWAY(s) && (w == null ? true : typeof w === "function" ? !!w(s) : cmpCond(s, w));
  }
  for (const ev of W.events || []) {
    if (!ev || ev._tq || OWN.test(String(ev.id || ev.scene)) || !/teobalt|^tf_/.test(String(ev.id || "") + " " + String(ev.scene || ""))) continue;
    const w = ev.when; ev._tq = true;
    ev.when = (s) => !AWAY(s) && (w == null ? true : typeof w === "function" ? !!w(s) : cmpCond(s, w));
  }
};
if (typeof window !== "undefined" && window.addEventListener) window.addEventListener("load", () => { try { hideAway(); } catch (e) { console.warn("[Teobalt] away", e); } });
})(defineWorld, defineScene);
</script>
