<script>/* 71-q-eberhart.js */
// ═══════════════════════════════════════════════════════════════════════════════════════════════════
// FIGUREN-QUEST: EBERHART — „The Regimen“ (QUESTS.md › Eberhart; Rahmen 70-quests.js; Plan an der Wand: 71-q-eberhart-plan.js,
// STORY.regimen). Eberhart schreibt Rowan einen Sieben-Tage-Plan: sieben Morgen um fünf in der Halle (Gymnasium, campus_sw__3), jeden
// Morgen zehn Minuten Mischen unter seinen Augen und ein Trainings-Duell „mit Gewichten“: Auf seiner Seite gilt foe.extraAction (eine
// Zusatz-Action in jeder Action Phase). WARUM: Man trainiert gegen mehr, als man im Ernstfall hat (QUESTS.md); „In earnest, nobody will
// have the extra Action. Then it will feel light.“ Zum Schluss ein förmlicher Kampf ohne Gewichte mit Verbeugungen; danach bittet er
// um genaue Kritik. Bauweise wie 71-q-dmitri.js / 71-q-baylee.js: Szenen q_eberhart_…, Flags/Vars q_eberhart_…, nur die Schnittstellen
// STORY.quest / QUEST.* / STORY.regimen. KEIN Questlog, keine Toasts: der nächste Morgen steht im Kalender („Eberhart, 5 a.m.“), sonst
// erinnert Eberhart im Gespräch. Eberhart ist weder Wirt noch Opfer eines Wirts (70-quests.js): keine Visitor-Fassung.
//
// DIE HALLE UM FÜNF (OPEN O-191): Die Halle ist sonst 07:00–22:00 offen (91-ambient.js LOCKS); vor sieben gehört sie dem Battle Team
//   (93-talk-g3.js, Woche 2). Für die sieben Morgen hat Eberhart Coach Delgado schriftlich um den Schlüssel von fünf bis sechs gebeten
//   („She gave it to me without looking up.“); um sechs kommt das Battle Team, er gibt den Schlüssel ab und geht zur See (Kanon:
//   eberhart_x_dawn_swim). Rowan steht danach um 06:05 vor der Halle (campus_sw). Das Schloss selbst bleibt unberührt: Hinein kommt
//   Rowan nur mit dem Ankunftsereignis (goto, wie 71-q-baylee.js).
//
// ABLAUF (Stufe 1 die ganze Serie; QUEST.finish nach dem Kampf):
//   Start q_eberhart_start: nachmittags in der Halle (14:00–17:30, Eberhart laut Tagesplan dort), Tag 9–60, nicht an START_BLOCK.
//     Eberhart hat Rowan viermal spielen sehen (Friendly: er kritisiert ungefragt): „In the second hour you play like a man who would
//     like to sit down.“ Er zeigt den Plan (THE REGIMEN · VANCE, R.; das Blatt behält ER und trägt jeden Morgen das Ergebnis ein)
//     und erklärt die Gewichte. Morgen I ist der nächste Tag, der kein Ruhetag ist.
//   Die sieben Morgen (PLAN: die ersten sieben Tage ab P1, die nicht in BLOCK liegen; Ruhetage stehen als REST auf dem Blatt und
//     zählen nicht als verpasst; OPEN O-192):
//      I   STAND        survive 5, er beginnt, Zusatz-Action       (q_eberhart_m1; löst eberhart_shuffle_owed ein)
//      II  FINISH       winBy 8, Zusatz-Action                      (q_eberhart_m2)
//      III OTHER HANDS  Decktausch: Rowan spielt Iron Parade (deckOverride IRON), Eberhart Rowans Deck (swap) mit Zusatz-Action,
//                       survive 4 („Learn the price“: Equipment kostet; Brücke zum Skill „On the Beat“)
//      IV  SECOND       KEIN Duell (O-194, Spielgestalter „wie empfohlen“): er spielt seine Eröffnungen allein mit beiden Actions
//                       auf der leeren Matte vor, Rowan sieht zu; hier liegt „Watch his hands“ (q_eberhart_watch → q_eberhart_watched,
//                       seine zweite Action geht immer auf Toras). Bleistiftwort WATCHED. Fünf Gewichts-Duelle und der Kampf bleiben.
//      V   TEMPO        winBy 7, Zusatz-Action                      (Delgado schrieb ihm in Woche 1 so ein Blatt: eberhart_x_harder_regimen)
//      VI  EVERYTHING   winBy 6, er beginnt, Zusatz-Action („It is meant to be too heavy.“)
//      VII THE BOUT     normales Duell ohne Gewichte, Tisch statt Matte, Verbeugungen (Wahl: zurückverbeugen → eberhart_like_4),
//                       danach „Tell me what I did wrong. Exactly.“ Kritik-Wahl mit Folgen (Var q_eberhart_crit):
//                         exact (nur mit q_eberhart_watched: „Your second Action. It always goes to Toras.“) +3, eberhart_like_2,
//                           eberhart_x_second_turn, Bleistiftzeile auf seinem Blatt an der Wand (STORY.regimen.amend)
//                         deck („Toras carries everything. One freeze…“, MATCHUPS) +2 · vague −1 („That is weather.“) ·
//                         fun −2 („It is not a game to me.“) · none (verbeugen, schweigen; er sagt es selbst) ±0
//                       Dann pinnt er eine Abschrift SEINES Plans mit Rowans Namen neben seinen an die Wand (STORY.regimen.pin;
//                       QUESTS.md „Form“: Andenken und Geste) und gibt Rowan das Wochenblatt mit sieben Bleistiftwörtern
//                       (Gegenstand „Eberhart's Regimen“, sprites-items.js). QUEST.finish (Skill „On the Beat“, server: academy-skills.js).
//   Ergebnisse (met|won|late|lost, Var q_eberhart_r1..3, r5, r6) brechen die Serie NIE: Er schreibt nur STOOD / WON / IN TIME / LATE /
//   FELL (IV: WATCHED).
// ANREDE (O-195, Profil „Anrede für Rowan“): Eberhart sagt „Vance“, bis er einmal und mit Absicht zu „Rowan“ wechselt (Flag
//   eberhart_calls_rowan; danach immer „Rowan“, VN unten): am Ende des Kampfes, wenn Rowan dort Friend ist (BOND ≥ 2); sonst im ersten
//   Gespräch nach Erreichen von Friend (STORY.talkMood → q_eberhart_name; nicht während die Quest läuft, damit der Moment beim Kampf
//   bleibt). „Rowan“ steht wörtlich im Text (die Anzeige ersetzt den gewählten Namen).
//   Die Serie bricht allein ein verpasster Morgen. Zuneigung: +1 je Morgen (einmal je Morgennummer, auch über Neustarts), Ende +3.
//
// FRÜH AUFSTEHEN (wie 71-q-baylee.js, OPEN O-177): STORY.earlyWake (vorn eingereiht) weckt an Morgen-Tagen um 04:30 (270; Rowans eigener
//   Wecker, „the sheet says half past four“). Früher als 05:30 geht nur mit eigener Szene im Schlaf (pp_late_sleep): eingehängt hinter
//   die Tagesüberblendung von sleep (45-days.js) spielt q_eberhart_dawn (Bungalow 7): „Get up.“ (Weg, endet 04:55) oder „Turn it off.“
//   (07:00, normaler Morgen; verpasst). Den Ortswechsel macht erst das Ereignis ev_q_eberhart_arrive (vorn eingereiht, 04:30–05:30, nur in
//   Bungalow 7) NACH sleep; W.dayEnd bleibt unberührt. Brams Wecker (96-food.js, fd_alarm, 05:30) und Baylees Verandastufe
//   (55d-week2-events.js baylee_dawn, 04:30) entfallen an Plan-Morgen (Baylee: „Other plans.“). Klopft an
//   einem Plan-Morgen Sunny (42c-sunny-route.js, 05:45), gewinnt sie: der Morgen wird ein Ruhetag (q_eberhart_rest, OPEN O-196).
//   Eine Nacht anderswo (Freyas Abende überspringen sleep): verpasst.
// VERPASST UND NEUSTART (OPEN O-193): Ein verpasster Morgen setzt die Serie zurück („A MORNING MISSED, THE SHEET BEGINS AGAIN AT I.“,
//   steht auf dem Blatt): Morgen I ist dann der nächste Morgen (am Morgen erkannt: derselbe; im Gespräch erkannt: der folgende), ohne
//   Gespräch. Höchstens zwei Neustarts (drei Blätter: „I do not write a fourth.“); der dritte verpasste Morgen beendet die Quest still
//   (QUEST.fail, q_eberhart_lapsed; „A regimen that has been begun three times is a wish.“). Geprüft beim Aufwachen (STORY.earlyWake)
//   und in der Gesprächsoption. Sicherung: LIMIT (35) Tage nach dem Start endet alles still.
//
// DUELLZIELE (eigene Züge). Gemessen 14.12.2026 CPU gegen CPU (PP_TRAIN; Zug = Zählung des Spiels, beide Seiten; Zielregeln kennt
//   das Training nicht): Iron Parade (academy_eberhart) gegen Gather That Storm! (Rowans Startdeck) ohne Zusatzregel 0 von 16, Partien
//   7–19 Spielzüge; MIT Zusatz-Action in jeder Action Phase (Engine-Regel per Preload auf der Seite mit Toras) 0 von 24, Partien 7–23
//   Spielzüge (Median 11,5, also Rowans Sieg meist um seinen sechsten Zug). In CPU-Hand ist Iron Parade schwach (ein zerbrechlicher
//   Angreifer trägt alles, MATCHUPS); darum steigen die Ziele: Stehen ist leicht (die Pointe ist „You did not stand. You won.“), winBy 8
//   ≈ neun von zehn, 7 ≈ acht von zehn, 6 mit seinem Anzug ≈ die Hälfte. Ein Mensch spielt langsamer als die CPU; „late“ ist ein
//   erzählter Ausgang wie jeder andere. Den Decktausch (III) misst das Training nicht (Gegner nur aus den Beispieldecks): survive 4
//   geschätzt (OPEN O-194).
//
// GELESEN: met_eberhart, eberhart_shuffle_owed, talk_eberhart_shuffled (wird hier gesetzt, wenn Rowan das Mischen einlöst),
//   eberhart_saw_shuffle, <id>_hollowed, memories_back_<id>; Var fd_alarm_woke (nur als Grund im Kommentar); STORY.regimen.*.
// NEUE FLAGS: eberhart_calls_rowan (O-195), q_eberhart_key_told, q_eberhart_watch (Wahl am Morgen IV), q_eberhart_watched (Toras-Muster gesehen), q_eberhart_bowed,
//   q_eberhart_a1..a7 (Zuneigung je Morgennummer vergeben), q_eberhart_miss_told (false = Nachricht ausstehend), q_eberhart_lapsed,
//   q_eberhart_lapsed_told, q_eberhart_after_told; Vars q_eberhart_d0, q_eberhart_p1 (Tag von Morgen I), q_eberhart_k (erledigte Morgen
//   der Serie), q_eberhart_resets, q_eberhart_mday/q_eberhart_mk (verpasster Tag/Morgen), q_eberhart_woke/going/arrived (Tag),
//   q_eberhart_mt (Morgen, der heute läuft), q_eberhart_off (Tag, „Turn it off.“), q_eberhart_r1..3/5/6 (met|won|late|lost),
//   q_eberhart_bout (won|lost), q_eberhart_crit (exact|deck|vague|fun|none), q_eberhart_fday, q_eberhart_lapsed (Morgen),
//   q_eberhart_bay (Tag: Baylees Zusage für halb fünf fiel auf einen Plan-Morgen und verfiel).
// NEUE FAKTEN: data/knowledge/k80-q-eberhart.json.
// ═══════════════════════════════════════════════════════════════════════════════════════════════════
(function(world, scene){
const W = STORY.world, Q = STORY.quest;
const ID = "eberhart";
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
// nie zurück: wenn das Duell länger lief, bleibt die Uhr stehen, wo sie ist
const AT_LEAST = (h, m) => ({ run: (s) => { const t = h * 60 + (m || 0); if (s.minutes < t) s.minutes = t; }, _h: ["time_set"] });
const EB = (t, o) => SAY("eberhart", t, o);
const RUN = (s) => Q.running(s, ID);
const STG = (s) => Q.stage(s, ID);
const MIN = (h, m) => h * 60 + (m || 0);
const DOWOF = (d) => ((d - 1) % 7 + 7) % 7;                                  // 0 = Montag (Tag 1 ist ein Montag)
const DAYNAME = (d) => ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"][DOWOF(d)];
const NOT_HOST = (id) => (s) => { try { return !!(s.flags || {})["memories_back_" + id]
  || !(s.day >= 27 && typeof STORY.visitorHost === "function" && STORY.visitorHost(s) === id); } catch (e) { return true; } };
const UP = (id) => (s) => !(s.flags || {})[id + "_hollowed"] && NOT_HOST(id)(s);
const PLACE = (id, s) => { try { const P = STORY.talkHelp && STORY.talkHelp.place; return P ? P(id, s) : null; } catch (e) { return null; } };
const RG = (k) => (STORY.regimen && STORY.regimen[k]) ? STORY.regimen[k]() : { run: () => {} };   // Modul-Schritt (ohne Modul: nichts)
const ONCE_AFF = (n, k, why) => [Object.assign(AFF(ID, k, why), { when: NF("q_eberhart_a" + n) }), { flag: "q_eberhart_a" + n }];
// Anrede (O-195): „Vance“, bis er zu „Rowan“ gewechselt hat; der Wechsel kommt bei Friend (BOND ≥ 2), einmal
const CALLS = F("eberhart_calls_rowan");
const VN = (s) => CALLS(s) ? "Rowan" : "Vance";
const NAME_DUE = (s) => !CALLS(s) && BOND(s, ID) >= 2;

// ═══════════════ Tage ═══════════════
// Ruhetage (stehen als REST auf dem Blatt, zählen nicht als verpasst): Ladder-Morgen (Nathans Ansage im Schlaf-Morgen), Cup und der
// Morgen danach, Bucht-Sturm, die Nacht an der Tür und der Morgen danach, Zwischenprüfungen
const BLOCK = new Set([12, 19, 20, 23, 26, 27, 47]);
const START_BLOCK = new Set([12, 19, 20, 23, 26, 27, 47]);   // 20: Eberhart steht nachmittags im Viertelfinale des Cups (55h-freshman-cup.js), nicht in der Halle (Spiel-QA)
const START_OK = (s) => s.day >= 9 && s.day <= 60 && !START_BLOCK.has(s.day) && UP(ID)(s);
const MAX_RESETS = 2;
const LIMIT = 35;                                                            // Sicherung: Tage nach dem Start (drei volle Blätter samt Ruhetagen ≈ 30)
// Ruhetage, die erst am Morgen feststehen (Var q_eberhart_rest: Tage): Sunnys Morgen nach dem Date (siehe earlyWake unten, OPEN O-196)
const RESTS = (s) => (s && s.vars && s.vars.q_eberhart_rest) || [];
const REST = (d, s) => BLOCK.has(d) || RESTS(s).indexOf(d) >= 0;
const firstOk = (d, s) => { let x = d; while (REST(x, s) && x < d + 10) x++; return x; };
const PLAN = (p1, s) => { const out = []; if (!p1) return out; for (let d = p1; out.length < 7 && d < p1 + 40; d++) if (!REST(d, s)) out.push(d); return out; };
const P1 = (s) => V(s, "q_eberhart_p1") || 0;
const K = (s) => V(s, "q_eberhart_k") || 0;                                  // erledigte Morgen der laufenden Serie
const MN = (s) => K(s) + 1;                                                  // der nächste Morgen (1–7)
const NEXT = (s) => PLAN(P1(s), s)[K(s)] || 0;                               // sein Tag
const RESETS = (s) => V(s, "q_eberhart_resets") || 0;
const MT = (s) => V(s, "q_eberhart_mt") || 0;                                // der Morgen, der heute läuft (fest ab der Ankunft)
const WOKE = (s) => V(s, "q_eberhart_woke") === s.day;
const GOING = (s) => V(s, "q_eberhart_going") === s.day;
const ARRIVED = (s) => V(s, "q_eberhart_arrived") === s.day;
// verpasst: der Tag des nächsten Morgens ist vorbei, oder es ist heute halb sechs vorbei und Rowan kam nicht
const MISSED_NOW = (s) => RUN(s) && !!NEXT(s) && (NEXT(s) < s.day || (NEXT(s) === s.day && s.minutes >= MIN(5, 30) && !ARRIVED(s)));
const ROMAN = ["", "I", "II", "III", "IV", "V", "VI", "VII"];
const TITLE = ["", "STAND", "FINISH", "OTHER HANDS", "SECOND", "TEMPO", "EVERYTHING", "THE BOUT"];
// aus Sicht von jetzt: „Tomorrow“, „This morning“, „Thursday“
const WHEN = (s, d) => d === s.day ? (s.minutes < MIN(5) ? "This morning" : "Today") : d === s.day + 1 ? "Tomorrow" : DAYNAME(d) + (d - s.day >= 7 ? ", not this one, the next" : "");

// ═══════════════ Verpasst, Neustart, Verfall ═══════════════
const LAPSE = (s) => { s.vars.q_eberhart_lapsed = MN(s); s.flags.q_eberhart_lapsed = true; QUEST.fail(ID).run(s); };
// morning: beim Aufwachen (STORY.earlyWake) – Morgen I ist dann heute; sonst (Gespräch) der nächste Tag
const SYNC = (s, morning) => {
  if (!RUN(s)) return;
  const v = s.vars, n = NEXT(s);
  if (!n) return;
  if (!(morning ? n < s.day : MISSED_NOW(s))) return;
  v.q_eberhart_mday = n; v.q_eberhart_mk = MN(s);
  v.q_eberhart_resets = RESETS(s) + 1;
  s.flags.q_eberhart_miss_told = false;
  if (v.q_eberhart_resets > MAX_RESETS) { LAPSE(s); return; }
  v.q_eberhart_p1 = firstOk(morning ? s.day : s.day + 1, s); v.q_eberhart_k = 0;
  for (let i = 1; i <= 6; i++) delete v["q_eberhart_r" + i];
};

// ═══════════════ Anmelden ═══════════════
Q.def(ID, {
  title: "The Regimen",
  start: "q_eberhart_start",
  window: START_OK,
  cheat: (s) => {
    if (s.day < 9) s.day = 9;
    while (!START_OK(s) && s.day < 70) s.day++;
    s.minutes = MIN(15);
    s.flags = s.flags || {}; s.vars = s.vars || {};
    s.flags.met_eberhart = true;
  }
});

// ═══════════════ Die Decks ═══════════════
// Morgen III: Rowan spielt Eberharts Iron Parade (public/campaign/decks/academy_eberhart.txt) im Format von S.deck
const IRON = { name: "Iron Parade", heroes: ["Toras, Master of all Weapons", "Boris, the Guardian of Blackport", "Alex, Trainer of Heroes"],
  main: { "Attack": 3, "Blade of the Frostbringer": 2, "Breaking Strike": 2, "Club of Gobbo": 3, "Cool Repair": 2, "Critical Strike": 4, "Fighting": 8,
    "Glass Sword": 2, "Golden Ankh": 2, "Heavy Hit": 4, "Muscle Training": 3, "Phalanx Pike": 2, "Quick Attack": 4, "Sacred Hammer of the Volcano": 2,
    "Shield of Death": 2, "The Sun Sword": 2, "Toughness": 2, "Treasure Chest": 3, "Warhorse": 3, "Wealth": 3, "Whirlwind Strike": 2 },
  potions: {} };
const WX = { extraAction: true }, WXF = { extraAction: true, first: true };
// IV hat kein Duell (O-194): er spielt allein vor, Rowan sieht zu
const GOALS = { 1: { survive: 5, foe: WXF }, 2: { winBy: 8, foe: WX }, 3: { survive: 4, foe: WX }, 5: { winBy: 7, foe: WX }, 6: { winBy: 6, foe: WXF } };
const LINES = {
  1: { greeting: "Five turns. Stand under it.", victory: "Down. Stand up.", defeat: "Standing. Good.", heroKilled: "One down. Keep standing." },
  2: { greeting: "By your eighth turn. Do not hurry. Do not wait.", victory: "It ended itself. That happens.", defeat: "Finished. Good.", heroKilled: "Good. Now the next one." },
  3: { greeting: "My weapons. Your cards. Carry them.", victory: "Heavy, is it not?", defeat: "You carried them.", heroKilled: "That one was mine. Yours, today." },
  5: { greeting: "One turn less. Go.", victory: "Tempo. It is the hardest line.", defeat: "Faster. Good.", heroKilled: "Faster than last time." },
  6: { greeting: "Everything at once. Do not be impressed by it.", victory: "Too heavy. As written.", defeat: "Hm. Too light after all.", heroKilled: "Hm." },
  7: { greeting: "No weights. A bout.", victory: "A clean bout.", defeat: "A clean bout. Yours.", heroKilled: "Correct." }
};
// io.lastDuel → met (Ziel erreicht, ohne Sieg) | won (gewonnen) | late (Zeit um, goal_missed) | lost (alles andere)
const RESULT = (n, duel) => ({ run: (s, io) => {
  const d = io && io.lastDuel, ok = !!d && d.duel === duel;
  const r = ok && d.won && d.goalMet !== false ? "won" : ok && d.goalMet ? "met" : ok && !d.error && /goal_missed/.test(String(d.reason || "")) ? "late" : "lost";
  s.vars["q_eberhart_r" + n] = r;
}, _h: ["set", "q_eberhart_r" + n] });
const R_ = (n) => (s) => V(s, "q_eberhart_r" + n) || "";
const IS = (n, ...r) => (s) => r.indexOf(R_(n)(s)) >= 0;
// das Bleistiftwort auf dem Blatt
const MARK = (n) => (s) => { if (!GOALS[n]) return "WATCHED"; const r = R_(n)(s), surv = !!GOALS[n].survive;
  return r === "won" ? (surv ? "WON" : "IN TIME") : r === "met" ? (surv ? "STOOD" : "IN TIME") : r === "late" ? "LATE" : "FELL"; };
const DUEL = (n, o) => Object.assign({ duel: "q_eberhart_m" + n, opponent: ID, opponentName: "Eberhart von Düsterwald", goal: GOALS[n], lines: LINES[n], mustWin: false }, o || {});

// ═══════════════ Bausteine der Morgen ═══════════════
const SHUFFLE_OWED = AND(F("eberhart_shuffle_owed"), NF("talk_eberhart_shuffled"));
// das Ergebnis aufs Blatt, jeden Morgen anders erzählt
const WRITE_T = ["",
  (w) => "He takes a pencil from behind his ear, unfolds your sheet on his knee and writes one word in the column beside I: " + w + ".",
  (w) => "Your sheet comes out of his jacket again. Beside II, in the same capitals: " + w + ".",
  (w) => "He writes it on your sheet before he has even put his own cards away. Beside III: " + w + ".",
  (w) => "Beside IV, in pencil: " + w + ". He blows on it, although pencil doesn't need it.",   // IV: immer WATCHED (kein Duell)
  (w) => "The pencil again, the sheet on his knee. Beside V: " + w + ".",
  (w) => "He writes the sixth word slowly, as if it were heavier than the others. Beside VI: " + w + "."];
const WRITE = (n) => N((s) => WRITE_T[n](MARK(n)(s)));
// Ein Morgen, der wegen Sunny zum Ruhetag wurde (earlyWake unten): beim nächsten Morgen ein Satz, einmal je solchem Tag
const SUNNY_OPEN = (s) => (V(s, "q_eberhart_sunny") || 0) > (V(s, "q_eberhart_sunny_told") || 0);
const RESTED = [
  EB("\"On the last morning the sheet said rest. I wrote it in myself. At six I saw you at the pool, with Miss Aldane.\" That is all he says about it.", { when: SUNNY_OPEN }),
  IF(SUNNY_OPEN, SET("q_eberhart_sunny_told", (s) => V(s, "q_eberhart_sunny")))
];
// Morgen abhaken (vor der Übergabe um sechs; danach zählt MN schon den nächsten)
const ADVANCE = (n) => [
  { run: (s) => { const v = s.vars; v.q_eberhart_last = s.day; v.q_eberhart_k = n; s.flags.q_eberhart_miss_told = true; }, _h: ["set", "q_eberhart_k"] },
  ...ONCE_AFF(n, 1, "Came at five")
];
// am Ende jedes Morgens: Rowan vor der Halle (Außenkarte campus_sw gehört zum Ort „pool“)
const OUTSIDE = [AT_LEAST(6, 5), { goto: "pool", travel: 0 }, { mapTo: ["campus_sw", 59, 16] }];
// was morgen auf dem Blatt steht (Ruhetage dazwischen)
// (jeder Morgen eigene Worte, damit die Woche nicht sieben Mal denselben Satz sagt; Spiel-QA 14.12.2026)
const NEXT_T = {
  1: ["Tomorrow at five.", (w) => w + " at five. Until then the sheet says rest. Rest is not a missed morning."],
  3: ["Tomorrow at five. You will not need a deck. You will watch.", (w) => w + " at five. You will not need a deck; you will watch. Until then, rest. It is on the sheet, so it is training too."],
  4: ["Tomorrow, five o'clock.", (w) => w + ", five o'clock. Until then the sheet says rest."],
  5: ["Five, tomorrow.", (w) => w + " at five. Rest properly until then. The next one is heavy."],
  6: ["Tomorrow, then. At five.", (w) => w + " at five. Until then, rest. One does not train for a bout the day before."]
};
const NEXT_LINE = (n) => EB((s) => { const p = PLAN(P1(s), s), d = p[n], gap = d && d > s.day + 1, t = NEXT_T[n] || NEXT_T[1];
  return "\"" + (gap ? t[1](WHEN(s, d)) : t[0]) + "\""; });

// ═══════════════ Start (die Halle, nachmittags) ═══════════════
scene("q_eberhart_start", {
  background: "gym",
  steps: [
    { show: "eberhart" },
    N("Eberhart is at the weights rack, putting the plates back in order of size. When he sees you, he finishes the row first."),
    EB((s) => "\"" + VN(s) + ". I have watched you play four times now. You did not see me. One is not meant to.\""),
    EB("\"You play well when you are fresh. In the second hour you play like a man who would like to sit down.\""),
    { choice: [
      OPT("\"That's a bit harsh.\"", [EB("\"It is exact. Harsh is something else.\"")]),
      OPT("\"…That's fair.\"", [EB("\"Good. Then we can begin from there.\""), AFF(ID, 1, "Took the criticism")]),
      OPT("Wait for the rest.", [N("You wait for the rest. He seems to approve of that more than of any answer.")])
    ] },
    N((s) => "He takes a folded sheet out of his jacket and opens it along a crease that is perfectly straight. Typed, in capitals: THE REGIMEN · " + LNAME(s).toUpperCase() + ", " + INIT(s) + ". Under it, seven lines numbered I to VII."),
    N("At the top: 05:00, THE GYM. 05:00 TO 05:10, SHUFFLE, WATCHED. 05:10, ONE BOUT, WITH WEIGHTS. 06:00, HAND BACK THE KEY. At the bottom, underlined twice: A MORNING MISSED, THE SHEET BEGINS AGAIN AT I."),
    ME("\"With weights?\""),
    EB("\"One trains against more than one will meet. On my side, an extra Action, every turn. In earnest, nobody will have it. Then it will feel light.\""),
    LEARN("eberhart_x_weights"),
    { choice: [
      OPT("\"An extra Action every turn? That's not fair.\"", [EB("\"It is not meant to be fair. It is meant to be heavy.\"")]),
      OPT("\"You said the gym was the Battle Team's before seven.\"", [
        EB("\"I said it. It was not exact.\" He corrects himself the way he would correct anyone. \"From six it belongs to the Battle Team. From five to six it belongs to nobody. I have asked Coach Delgado for the key, for seven mornings. In writing.\""),
        EB("\"She gave it to me without looking up. I take that as a yes.\""),
        { flag: "q_eberhart_key_told" }], { when: (s) => KNOWS(s, "eberhart_x_harder_regimen") }),
      OPT("\"The gym's shut before seven.\"", [
        EB("\"From six it belongs to the Battle Team. From five to six it belongs to nobody. I have asked Coach Delgado for the key, for seven mornings. In writing.\""),
        EB("\"She gave it to me without looking up. I take that as a yes.\""),
        { flag: "q_eberhart_key_told" }], { when: (s) => !KNOWS(s, "eberhart_x_harder_regimen") }),
      OPT("\"Why are you doing this for me?\"", [
        EB("\"Because you would not do it for yourself.\" He considers that. \"It is not an insult. Nobody does it for himself. Somebody has to write it down first.\""),
        AFF(ID, 1, "Asked why")])
    ] },
    EB("\"The gym is locked until seven, and from six it belongs to the Battle Team. For these mornings I have the key from Coach Delgado, from five until they come. I asked in writing.\"", { when: NF("q_eberhart_key_told") }),
    LEARN("eberhart_x_gym_key"),
    EB("\"Where the school has something on, the sheet says rest. A rest is not a missed morning. I keep the sheet. Every morning I write down what happened.\""),
    EB((s) => { const d = PLAN(firstOk(s.day + 1, s), s)[0]; return "\"" + WHEN(s, d) + ". Five o'clock. Not one minute past.\""; }),
    { choice: [
      OPT("\"Five. I'll be there.\"", [EB("\"Then I will see you at five.\""), { show: "eberhart", for: 2 }, N("He gives the short bow, a nod from the neck, and folds the sheet back along its crease."), AFF(ID, 1, "Said yes to five")]),
      OPT("\"Can I think about it?\"", [EB("\"You can think about it until half past four. After that it is no longer thinking.\"")]),
      OPT("\"Five in the afternoon would be nicer.\"", [EB("\"Everything would be nicer in the afternoon. That is why it is at five in the morning.\"")])
    ] },
    QUEST.begin(ID), QUEST.stage(ID, 1),
    { run: (s) => { const v = s.vars; v.q_eberhart_d0 = s.day; v.q_eberhart_p1 = firstOk(s.day + 1, s); v.q_eberhart_k = 0; v.q_eberhart_resets = 0; }, _h: ["set", "q_eberhart_p1"] },
    NOTE("eberhart", "Wrote you a regimen: seven mornings at five in the gym, ten minutes' shuffling while he watches, then one bout 'with weights' (an extra Action every turn on his side). A morning missed, and the sheet begins again."),
    { time: 10 }
  ]
});

// ═══════════════ Halb fünf in Bungalow 7 ═══════════════
const BAY_TODAY = (s) => V(s, "q_eberhart_bay") === s.day && UP("baylee")(s);
const DAWN_OPEN = [
  "",
  "Half past four. Your alarm goes off under the pillow, where you put it so as not to wake the room. For a moment you can't think why it would.",
  "Half past four. Your body has worked out what the alarm means, and it is against it.",
  "The alarm. Outside the shutters it's black, and the surf is the only thing on the row that sounds awake.",
  "Half past four. You're awake a minute before the alarm, which feels like a betrayal by your own body.",
  "The alarm. Across the room Nathan says something about pudding in his sleep and turns over.",
  "Half past four, the sixth time. You have it down now: alarm off, feet on the floor before you can start arguing.",
  "Half past four, for the last time on the sheet. You're awake before it goes, lying in the dark, waiting for it."
];
const DAWN_WALK = [
  "",
  "You dress in the dark and go up through the campus in the gray: the Commons path, the south walk, nobody about but the gulls.",
  "The south walk is empty and wet with dew. Halfway along, the lamps go out all at once, as if somebody had decided it was day.",
  "You take your deck. He said to bring it. On the Quad the sprinklers come on as you pass, all at once, and you jump a foot.",
  "You go up the south walk at a trot. The windows of the gym are already lit.",
  "Up the south walk again. You know where the puddle is now, and step round it without looking.",
  "The south walk. The gulls have stopped looking surprised to see you.",
  "You button your shirt to the neck, because he said to wear something with buttons, and walk up through the gray for the seventh time."
];
scene("q_eberhart_dawn", {
  background: "commons_room",
  steps: [
    N((s) => DAWN_OPEN[MN(s)] || DAWN_OPEN[1], { when: (s) => !(MN(s) === 1 && RESETS(s) > 0) }),
    N("Half past four, and the alarm under the pillow. This time you know exactly why it's going off, which doesn't help.", { when: (s) => MN(s) === 1 && RESETS(s) > 0 }),
    // Baylee steht ohnehin um halb fünf auf (baylee_1, 55d-week2-events.js baylee_dawn)
    IF((s) => MN(s) === 3 && UP("baylee")(s) && F("met_baylee")(s) && !BAY_TODAY(s), { show: "baylee", for: 1 }),   // nur seine Zeile, nicht der Weg
    N("Across the room Baylee is already sitting on the edge of his bunk, lacing his boots in the dark. He looks at your alarm, then at you, and gives you one nod, as to a colleague.",
      { when: (s) => MN(s) === 3 && UP("baylee")(s) && F("met_baylee")(s) && !BAY_TODAY(s) }),
    // Rowan hatte Baylee für heute früh zugesagt (Verandastufe, 55d-week2-events.js baylee_dawn); der Plan geht vor (earlyWake unten)
    IF(BAY_TODAY, { show: "baylee", for: 1 }),
    N("Across the room Baylee is already up, as he said he'd be, with his boots in one hand and the coffee can of nails in the other. He looks at your alarm, then at you, and works it out.",
      { when: BAY_TODAY }),
    SAY("baylee", "\"Other plans.\" Not a question. A pause. \"Step'll keep.\"", { when: BAY_TODAY }),
    { when: (s) => MN(s) === 1 && RESETS(s) === 1, think: "Morning one. Again." },
    { when: (s) => MN(s) === 1 && RESETS(s) >= 2, think: "Morning one. Again. The third sheet." },
    { when: (s) => MN(s) === 1 && RESETS(s) === 0, think: "The sheet. Five o'clock. Not one minute past." },
    { choice: [
      OPT("Get up.", [SET("q_eberhart_going", (s) => s.day)]),
      OPT("Turn it off.", [
        N("You turn it off. Just for a minute. The minute is very long and very warm, and when you open your eyes again the shutters are full of daylight."),
        SET("q_eberhart_off", (s) => s.day),
        CLOCK(7, 0),
        { end: true }])
    ] },
    N((s) => DAWN_WALK[MN(s)] || DAWN_WALK[1]),
    // Weg bis fünf vor fünf; in die Halle bringt Rowan erst ev_q_eberhart_arrive nach sleep (Kopf: FRÜH AUFSTEHEN)
    CLOCK(4, 55)
  ]
});

// Ankunft an der Halle (Ereignis nach sleep): der Morgen des Tages
scene("q_eberhart_arrive", {
  steps: [
    SET("q_eberhart_arrived", (s) => s.day),
    SET("q_eberhart_mt", (s) => MN(s)),
    { goto: "gym", travel: 0 },
    { mapTo: ["campus_sw__3", 7, 12] },
    CLOCK(5, 0),
    { when: (s) => MT(s) === 1, scene: "q_eberhart_m1" },
    { when: (s) => MT(s) === 2, scene: "q_eberhart_m2" },
    { when: (s) => MT(s) === 3, scene: "q_eberhart_m3" },
    { when: (s) => MT(s) === 4, scene: "q_eberhart_m4" },
    { when: (s) => MT(s) === 5, scene: "q_eberhart_m5" },
    { when: (s) => MT(s) === 6, scene: "q_eberhart_m6" },
    { when: (s) => MT(s) === 7, scene: "q_eberhart_bout" }
  ]
});

// ═══════════════ I · STAND ═══════════════
scene("q_eberhart_m1", {
  background: "gym",
  steps: [
    { show: "eberhart" },
    N("Eberhart is standing at the gym door with a key on a loop of string, his red jacket buttoned. He is looking at the clock over the door, not at you. When the long hand reaches twelve, he unlocks it."),
    EB((s) => "\"" + VN(s) + ". You are on time.\" He holds the door. \"I like that in a partner. It is rarer than talent.\"", { when: (s) => RESETS(s) === 0 }),
    Object.assign(LEARN("eberhart_like_1"), { when: (s) => RESETS(s) === 0 }),
    EB("\"Morning one. Again.\" Nothing else about it. He holds the door.", { when: (s) => RESETS(s) === 1 }),
    EB("\"Morning one. The third sheet.\" He holds the door. \"I do not write a fourth.\"", { when: (s) => RESETS(s) >= 2 }),
    ...RESTED,
    N("Inside he switches on one row of lights, not all of them, and lays a mat square to the floorboards. He sits on one side of it and waits for you to sit on the other."),
    // Mischen: wer es ihm schuldet, löst es hier ein
    EB("\"First, the ten minutes you owe me. With me watching.\"", { when: SHUFFLE_OWED }),
    EB("\"First, ten minutes. Shuffle. I watch.\"", { when: NOT(SHUFFLE_OWED) }),
    N("You shuffle while he watches your hands, not the cards: ten riffles, a cut, ten riffles, over and over. Somewhere in the middle your thumbs stop arguing with each other."),
    EB("\"Better at the end than at the start. That is what the ten minutes are for.\""),
    IF(SHUFFLE_OWED, { flag: "talk_eberhart_shuffled" }),
    LEARN("eberhart_x_shuffle_drill"),
    { time: 10 },
    EB("\"Today, standing. I begin, and I have the extra Action. You stand five turns under it.\""),
    EB("\"Do not try to win. Try to be standing.\""),
    { choice: [
      OPT("\"And if I win anyway?\"", [EB("\"Then the weight was too light. I will write that down too.\"")]),
      OPT("\"Five turns. Fine.\"", [EB("\"Not fine. Heavy. That is the point.\"")]),
      OPT("Square your deck to the edge of the mat.", [N("You square your deck to the edge of the mat. He looks at it, then at you, and the corner of his mouth does something brief.")])
    ] },
    DUEL(1),
    RESULT(1, "q_eberhart_m1"),
    AT_LEAST(5, 50),
    EB("\"You did not stand. You won.\" He looks at the board as if it had been rude to him. \"Then the next one is heavier.\"", { when: IS(1, "won") }),
    EB("\"Standing.\" He says it the way other people say well done. \"The third turn you nearly sat down. You did not. Remember the third turn.\"", { when: IS(1, "met") }),
    EB("\"You fell.\" There's no reproach in it. \"It was too heavy today. That is what weight is for. Next time it is lighter, because you are stronger.\"", { when: IS(1, "lost", "late") }),
    WRITE(1),
    ...ADVANCE(1),
    AT_LEAST(6, 0),
    N("At six the door bangs open on the Battle Team: gym bags, sneakers, silence. Eberhart stands, bows to the empty mat, and puts the key into the first hand that reaches for it."),
    NEXT_LINE(1),
    EB("\"I go to the sea.\""),
    { exit: "eberhart" },
    ...OUTSIDE
  ]
});

// ═══════════════ II · FINISH ═══════════════
scene("q_eberhart_m2", {
  background: "gym",
  steps: [
    { show: "eberhart" },
    N("The lights are already on. Eberhart has laid the mat and is sitting beside it with his watch on the floorboards in front of him, face up."),
    EB("\"Early.\" He puts the watch away. \"I note it.\""),
    ...RESTED,
    N("Ten minutes' shuffling, watched. Today he corrects you only once, by touching the back of his own wrist."),
    { time: 10 },
    EB("\"The first morning, standing. Today, finishing. The same weight on my side. You end it by your eighth turn, or it ends itself.\""),
    EB("\"Under weight most people hurry. Hurrying is only falling forwards.\""),
    { choice: [
      OPT("Look at the clock over the door, then back at the mat.", [N("Ten past five. Eight turns isn't much. He sees you count, and says nothing, which from him is encouragement.")]),
      OPT("\"What if I'm not done by the eighth?\"", [EB("\"Then I write LATE. Late is not lost. It is only late.\"")]),
      OPT("\"Finishing I can do.\"", [EB("\"We will see what you can do. That is why there is a sheet.\"")])
    ] },
    DUEL(2),
    RESULT(2, "q_eberhart_m2"),
    AT_LEAST(5, 50),
    EB("\"In time.\" He doesn't make anything of it. \"You did not hurry. You only did not wait.\"", { when: IS(2, "won", "met") }),
    EB("\"Late.\" He considers the board. \"You had it a turn earlier and looked at it instead. Next time, do not admire it.\"", { when: IS(2, "late") }),
    EB("\"You fell. Under weight one hurries. You hurried.\" A pause. \"It is normal. It is also what we are training out.\"", { when: IS(2, "lost") }),
    WRITE(2),
    ...ADVANCE(2),
    AT_LEAST(6, 0),
    N("At six the Battle Team are at the door again. One of them looks at you, then at Eberhart, then at you, and very carefully says nothing about it."),
    EB("\"Tomorrow, bring your deck. You will not play it.\"", { when: (s) => PLAN(P1(s), s)[2] === s.day + 1 }),
    EB((s) => "\"" + WHEN(s, PLAN(P1(s), s)[2]) + ", bring your deck. You will not play it. Until then the sheet says rest.\"", { when: (s) => PLAN(P1(s), s)[2] > s.day + 1 }),
    { exit: "eberhart" },
    ...OUTSIDE
  ]
});

// ═══════════════ III · OTHER HANDS (Decktausch) ═══════════════
scene("q_eberhart_m3", {
  background: "gym",
  steps: [
    { show: "eberhart" },
    N("On the mat lies one deck, his: Iron Parade, squared to the edge. Beside it is an empty space exactly the size of yours."),
    ...RESTED,
    EB("\"Ten minutes. With my deck today.\""),
    N("His cards are stiffer than yours and heavier somehow, all those swords. You shuffle them while he watches, and the sleeves don't slide the way yours do."),
    { time: 10 },
    EB("\"Today you carry my weapons, and I carry yours.\" He holds out his hand for your deck. \"With the extra Action on my side, as always.\""),
    EB("\"One does not know a weapon until one has felt how heavy it is. And what it costs.\""),
    { choice: [
      OPT("Hand him your deck.", [N("You hand it over. He holds it the way people hold somebody else's baby: correctly, and slightly away from himself.")]),
      OPT("\"You'll be gentle with it?\"", [EB("\"No. That is the exercise.\"")]),
      OPT("\"Why do I get the weapons?\"", [EB("\"Because you play as if Equipment were a luxury. It is not a luxury. It is a price. Learn the price.\""), AFF(ID, 1, "Asked why the weapons")])
    ] },
    EB("\"Four turns. Stand in my boots for four turns.\""),
    DUEL(3, { deckOverride: IRON, swap: true }),
    RESULT(3, "q_eberhart_m3"),
    AT_LEAST(5, 50),
    EB("\"With my deck.\" Something in his face moves and is put back. \"Then my deck is better than I play it. I will think about that in the sea.\"", { when: IS(3, "won") }),
    EB("\"Standing, in my boots.\" He takes Iron Parade back and squares it. \"Now you know how much a sword weighs before it is on the board. Most people only learn it afterwards.\"", { when: IS(3, "met") }),
    EB((s) => "\"You fell, with my weapons, against your own cards.\" A pause. \"Your cards are good, " + VN(s) + ". Better than you play them. That is not an insult. It is the whole reason for the sheet.\"", { when: IS(3, "lost", "late") }),
    N("He gives your deck back with both hands, squared to the last card."),
    WRITE(3),
    ...ADVANCE(3),
    NEXT_LINE(3),
    { show: "eberhart", for: 2 },   // Abgangszeile: er steht noch in der Tür
    AT_LEAST(6, 0),
    N("At six the key goes to the Battle Team. Eberhart stops in the door and looks back at the mat, as if to check it is still square, and then goes down to the sea."),
    { exit: "eberhart" },
    ...OUTSIDE
  ]
});

// ═══════════════ IV · SECOND (kein Duell, O-194) ═══════════════
// Er spielt seine Eröffnungen allein mit beiden Actions auf der leeren Matte; Rowan sieht zu. Hier liegt „Watch his hands“: wer auf seine
// Hände sieht, erkennt, dass die zweite Action immer auf Toras geht (q_eberhart_watched → genaue Kritik nach dem Kampf).
const WATCH_NEW = AND(F("q_eberhart_watch"), NF("q_eberhart_watched"));
scene("q_eberhart_m4", {
  background: "gym",
  steps: [
    { show: "eberhart" },
    N("Eberhart is doing slow press-ups on his knuckles beside the mat when you come in. He counts them under his breath in German and stops on an even number."),
    EB((s) => "\"" + VN(s) + ".\" He gets up. \"Ten minutes.\""),
    ...RESTED,
    N("You shuffle. He doesn't correct you at all today, which is somehow worse."),
    { time: 10 },
    EB("\"Today there is no bout. Today I play, and you watch.\""),
    EB("\"My openings. Five turns, with both Actions, the way you have met them. Nobody across the mat. You will see the weight from the side, when it is not falling on you.\""),
    N("He lays out Iron Parade on his side of the mat and leaves yours empty: three Heroes in a row, his hand fanned face up so you can read every card in it."),
    { choice: [
      OPT("Watch his hands, not the cards.", [N("You don't look at the cards. You look at his hands, and wait to see where they go."), { flag: "q_eberhart_watch" }],
        { when: NF("q_eberhart_watched") }),
      OPT("Watch his hands again.", [N("You know what you saw on the mat before. You watch his hands to see if it holds."), { flag: "q_eberhart_watch" }],
        { when: F("q_eberhart_watched") }),
      OPT("Watch the board.", [N("You watch the board: what goes down, in what order, and what it is waiting for.")]),
      OPT("\"Talk me through it?\"", [EB("\"No. If I talk, you listen. Today I want you to look.\"")])
    ] },
    N("He plays it out turn by turn against nobody: draw, the first Action, a pause no longer than a breath, the second. Weapons go onto Heroes. Attacks go into the empty air where yours would stand. He says nothing at all."),
    N("Every turn the same: his first Action goes where the board needs it. The second goes to Toras, as if it were a rule.", { when: WATCH_NEW }),
    { when: WATCH_NEW, think: "Every second Action on Toras. Every single turn." },
    IF(WATCH_NEW, LEARN("eberhart_x_second_action")),
    N("It holds. Five turns, and every second Action goes to Toras.", { when: AND(F("q_eberhart_watch"), F("q_eberhart_watched")) }),
    N("By the fifth turn Toras, Master of all Weapons, is carrying most of the board, and the other two Heroes are standing beside him with almost nothing.", { when: NF("q_eberhart_watch") }),
    IF(F("q_eberhart_watch"), { flag: "q_eberhart_watched" }),
    AT_LEAST(5, 50),
    EB("\"That is what you have been standing under. Now you have seen it from the side.\""),
    N("He gathers his cards and squares them, and only then takes out your sheet."),
    WRITE(4),
    ...ADVANCE(4),
    AT_LEAST(6, 0),
    N("At six he hands the key over and stands for a moment in the open door, breathing in the morning as if it were on the regimen too."),
    NEXT_LINE(4),
    EB("\"Bring your deck. And be faster.\""),
    { exit: "eberhart" },
    ...OUTSIDE
  ]
});

// ═══════════════ V · TEMPO ═══════════════
scene("q_eberhart_m5", {
  background: "gym",
  steps: [
    { show: "eberhart" },
    N("The gym smells of floor polish and the sea. Eberhart is at the heavy bag, and he stops in the middle of a combination when he sees you. The bag swings on for a while without him."),
    EB("\"Five. Good.\""),
    ...RESTED,
    { choice: [
      OPT("\"Can I ask you something first?\"", [EB("\"After. Before, one asks nothing. One shuffles.\""), N("You shuffle. He watches.")]),
      OPT("Start shuffling before he says to.", [N("You sit and start shuffling before he says a word. He looks at the clock, then at your hands, and doesn't say it at all."), LEARN("eberhart_like_5"), AFF(ID, 1, "Began without being told")]),
      OPT("\"Ten minutes. I know.\"", [EB("\"Then do them.\""), N("You do them. He watches.")])
    ] },
    { time: 10 },
    EB("\"The same weight, and one turn less. Finish by your seventh.\""),
    EB("\"Under weight, the fast way and the honest way are the same way. Find it.\""),
    DUEL(5),
    RESULT(5, "q_eberhart_m5"),
    AT_LEAST(5, 50),
    EB("\"In time. You did not look at me today. You looked at the board. That is the whole of tempo.\"", { when: IS(5, "won", "met") }),
    EB("\"Late, by a little. A little is a turn. Under weight, a turn is everything.\"", { when: IS(5, "late") }),
    EB("\"Fell. Tempo is the hardest line on the sheet. I fell on it every morning for a week.\"", { when: IS(5, "lost") }),
    WRITE(5),
    EB("\"Coach Delgado wrote me a sheet like this one, before I wrote you yours. I had not asked for it.\" He folds the pencil away. \"I was angry for one day. Then I did it.\""),
    LEARN("eberhart_x_harder_regimen"),
    { choice: [
      OPT("\"Is that why you wrote me one?\"", [EB("\"Somebody has to write it down first. I said so.\""), N("He did say so. You didn't think he meant himself.")]),
      OPT("\"Were you angry?\"", [EB("\"For one day. I have said.\" A pause. \"It was a long day.\"")]),
      OPT("Say nothing.", [N("You say nothing. He seems to find that the right answer.")])
    ] },
    ...ADVANCE(5),
    AT_LEAST(6, 0),
    N("At six the Battle Team come in, and he gives them the key and the mat in the same movement."),
    NEXT_LINE(5),
    EB("\"Everything at once, then.\""),
    { exit: "eberhart" },
    ...OUTSIDE
  ]
});

// ═══════════════ VI · EVERYTHING ═══════════════
scene("q_eberhart_m6", {
  background: "gym",
  steps: [
    { show: "eberhart" },
    N("Eberhart is waiting at the door with the key already in the lock. When the clock says five he opens it and bows you in, a little more deeply than a door needs."),
    ...RESTED,
    N("You shuffle. Ten riffles, a cut, ten riffles. You don't think about your thumbs once."),
    { time: 10 },
    EB("\"The last morning with weights. I begin, I have the extra Action, and you finish by your sixth turn.\""),
    EB("\"It is meant to be too heavy. If you finish in time, I have written the sheet badly.\""),
    { choice: [
      OPT("\"Then why do it?\"", [EB("\"So that the bout is light.\"")]),
      OPT("\"Write it badly, then.\"", [EB("\"I will try. You will have to help me.\"")]),
      OPT("Roll your shoulders and sit down.", [N("You roll your shoulders and sit. He watches you do it and very nearly approves out loud.")])
    ] },
    DUEL(6),
    RESULT(6, "q_eberhart_m6"),
    AT_LEAST(5, 50),
    EB("\"In time.\" A long pause. \"Then I wrote the sheet badly.\" He does not sound sorry.", { when: IS(6, "won", "met") }),
    EB("\"Late. Everybody is late on this one. It is written to be late on.\"", { when: IS(6, "late") }),
    EB("\"Fell.\" He nods, as if that were the right answer. \"Good. Now you know what everything at once feels like. Next time you will know what nothing feels like.\"", { when: IS(6, "lost") }),
    WRITE(6),
    ...ADVANCE(6),
    EB("\"Next time there are no weights. Next time is a bout.\" A pause. \"Wear something with buttons.\""),
    NEXT_LINE(6),
    { show: "eberhart", for: 2 },
    AT_LEAST(6, 0),
    N("At six the key goes to the Battle Team, and Eberhart goes down to the sea without looking back."),
    { exit: "eberhart" },
    ...OUTSIDE
  ]
});

// ═══════════════ VII · THE BOUT ═══════════════
const CRIT = (k) => SET("q_eberhart_crit", k);
scene("q_eberhart_bout", {
  background: "gym",
  steps: [
    { show: "eberhart" },
    N("All the lights are on. The mat is gone; in its place stand a table and two chairs, squared to each other like seconds at a duel. Eberhart wears the red jacket buttoned to the neck, and the gold medal on his shirt."),
    EB((s) => "\"" + VN(s) + ". No weights today. In earnest, one has only what one has.\""),
    ...RESTED,
    N("He stands behind his chair and bows. Not the short nod you know: a real bow, from the waist, held for a breath."),
    { choice: [
      OPT("Bow back.", [N("You bow back, from the waist, and hold it for a breath too. When you straighten up he is already straight, looking at you as if something has been confirmed."),
        LEARN("eberhart_like_4"), AFF(ID, 1, "Returned the bow"), { flag: "q_eberhart_bowed" }]),
      OPT("Hold out your hand.", [N("He takes it, correctly, one shake. Then he bows anyway, a little shorter, as if to make up the difference.")]),
      OPT("\"Do I have to?\"", [EB("\"No. Nobody has to. That is what makes it a bow.\"")])
    ] },
    N("You each shuffle the other's deck and hand it back across the table, squared. Then you both sit down."),
    { duel: "q_eberhart_bout", opponent: ID, opponentName: "Eberhart von Düsterwald", lines: LINES[7], mustWin: false },
    SET("q_eberhart_bout", (s) => ((s.duels || {}).q_eberhart_bout === "won" ? "won" : "lost")),
    AT_LEAST(5, 45),
    N("When it's over he sits very still, looking at the board. Then he stands and bows, as deeply as before.", { when: (s) => V(s, "q_eberhart_bout") === "won" }),
    N("When it's over he leaves his cards where they lie. He stands and bows, as deeply as before, to you and not to the board.", { when: (s) => V(s, "q_eberhart_bout") !== "won" }),
    EB("\"A clean bout. Thank you.\""),
    EB("\"Now.\" He sits down again and lays both hands flat on the table. \"Tell me what I did wrong. Exactly. Not kindly. Exactly.\""),
    LEARN("eberhart_x_asked_criticism"),
    { choice: [
      OPT("\"Your second Action. It always goes on Toras.\"", [
        N("For a moment he doesn't move at all."),
        EB("\"Always?\""),
        ME("\"Every turn I watched. The first goes where the board needs it. The second goes on Toras, like a rule.\""),
        EB("\"Coach Delgado calls my second turn honest and slow. She has never said why.\" Very quietly: \"You have.\""),
        LEARN("eberhart_like_2", "eberhart_x_second_turn"), CRIT("exact"), RG("amend"),
        AFF(ID, 3, "Exact criticism")], { when: F("q_eberhart_watched") }),
      OPT("\"Toras carries everything. One freeze and you're done.\"", [
        EB("\"Yes.\" He doesn't argue. \"I know it. It is still good to hear it from the other side of the table.\""),
        LEARN("eberhart_like_2"), CRIT("deck"),
        AFF(ID, 2, "Named the weak point")]),
      OPT("\"Honestly? You were great.\"", [
        EB("\"That is not criticism. That is weather.\""),
        N("He waits, in case there is more. There isn't."),
        CRIT("vague"),
        AFF(ID, -1, "Was vague when I asked")]),
      OPT("\"Loosen up. Have a bit of fun with it.\"", [
        EB("\"It is not a game to me.\" Then, more carefully: \"This is not an insult to those for whom it is.\""),
        LEARN("eberhart_x_not_a_game"), CRIT("fun"),
        AFF(ID, -2, "Told me to have fun")]),
      OPT("Bow, and say nothing.", [
        N("You bow and say nothing. He waits. Then he nods, slowly, as if that were also an answer."),
        EB("\"Then I will say it myself. My second turn. It is always my second turn.\""),
        LEARN("eberhart_x_second_turn"), CRIT("none")])
    ] },
    N("He takes a second sheet out of his jacket and opens it along its perfect crease. It's his own regimen, typed, the same lines as the one on the wall: the steps at half past four, the sea at six, the gate, sleep. Only the head is different."),
    N((s) => LNAME(s).toUpperCase() + ", " + INIT(s) + ". · REGIMEN. And at the bottom, very small: COPIED: E. v. D."),
    EB("\"One does not finish a regimen. One continues it.\""),
    N("He crosses the gym to the wall where his own sheet hangs and pins the copy beside it, a drawing pin in each corner, and steps back to check that the two are level."),
    RG("pin"),
    { show: "eberhart", for: 8 },   // bleibt bis zur Übergabe um sechs (er hat danach keine Rede mehr)
    EB("\"You are not obliged to do any of it. It is there so that the wall knows.\""),
    { choice: [
      OPT("\"Thank you, Eberhart.\"", [N("He gives the short bow. It replaces whatever he was going to say.")]),
      OPT("\"Half past four? Really?\"", [EB("\"It says half past four. It does not say you.\"")]),
      OPT("Look at the two sheets side by side.", [N("You look at them side by side: the same lines, the same pins, level to the millimeter. From the door they would look like a pair of shoes.")])
    ] },
    N("Then he takes out the sheet from the first afternoon, your sheet, and writes the last word in the column beside VII: BOUT. Seven words in pencil, one for every morning. He holds it out to you with both hands."),
    { item: "Eberhart's Regimen" },
    LEARN("eberhart_x_copy_pinned"),
    NOTE("eberhart", "Seven mornings at five in the gym, with weights; then a formal bout with bows, and he asked for exact criticism. He pinned a copy of his own regimen with your name on it beside his on the gym wall, and gave you your sheet."),
    AFF(ID, 3, "Seven mornings"),
    SET("q_eberhart_fday", (s) => s.day),
    { run: (s) => { const v = s.vars; v.q_eberhart_last = s.day; v.q_eberhart_k = 7; s.flags.q_eberhart_miss_told = true; }, _h: ["set", "q_eberhart_k"] },
    ...ONCE_AFF(7, 1, "Came at five"),
    // O-195: ist Rowan jetzt Friend, wechselt er hier zu „Rowan“, einmal und mit Absicht (sonst im ersten Gespräch danach, q_eberhart_name)
    { when: NAME_DUE, jump: "name" },
    { jump: "named" },
    { label: "name" },
    N("You have the sheet in your hand before he lets go of it. He looks at the name typed across the top, and then at you."),
    EB("\"Rowan.\" A pause long enough to show that it was chosen. \"I have decided that it is shorter.\""),
    N("Then he goes on as if he had always said it."),
    { flag: "eberhart_calls_rowan" },
    { label: "named" },
    QUEST.finish(ID),
    AT_LEAST(6, 0),
    N("At six the Battle Team find the table still standing. Eberhart carries it back to the wall himself, gives them the key, and goes down to the sea."),
    { exit: "eberhart" },
    ...OUTSIDE
  ]
});

// ═══════════════ sleep (45-days.js): halb fünf ═══════════════
STORY.earlyWake = STORY.earlyWake || [];
STORY.earlyWake.unshift((s) => {
  try {
    if (!RUN(s)) return null;
    const v = s.vars;
    if (s.day - (v.q_eberhart_d0 || s.day) > LIMIT) { LAPSE(s); return null; }   // Sicherung
    SYNC(s, true);
    if (RUN(s) && NEXT(s) === s.day) {
      // Sunny klopft an diesem Morgen (42c-sunny-route.js, Morgen nach dem Date, 05:45; erkannt an der Bedingung ihres Ereignisses
      // pp_sunny_dawn): Sie gewinnt, der Plan-Morgen wird ein Ruhetag und zählt nicht als verpasst (OPEN O-196).
      if (SUNNY_DAWN(s)) { v.q_eberhart_rest = RESTS(s).concat([s.day]); v.q_eberhart_sunny = s.day; return null; }
      // Baylee wollte Rowan heute um halb fünf für die Verandastufe wecken (55d-week2-events.js baylee_dawn, Zusage am Abend davor über
      // 93-talk-g2.js fw_bay_dawn): Der Plan geht vor. Die Zusage verfällt, bevor ihr Haken in sleep sie liest (er läuft nach earlyWake);
      // sonst spielte baylee_dawn nach „Turn it off.“ um sieben und stellte die Uhr zurück. Baylee fragt bis Tag 13 wieder.
      if (v.baylee_dawn === s.day && !s.flags.baylee_dawn_done) { delete v.baylee_dawn; v.q_eberhart_bay = s.day; }
      // Brams Wecker um halb sechs (96-food.js, vars.fd_alarm) braucht es nicht mehr, wenn Rowans eigener um halb fünf klingelt
      if (v.fd_alarm === s.day) delete v.fd_alarm;
      v.q_eberhart_woke = s.day; return 270;
    }
  } catch (e) {}
  return null;
});
const SUNNY_DAWN = (s) => { try { const e = (W.events || []).find(x => x && x.id === "pp_sunny_dawn"); return !!(e && typeof e.when === "function" && e.when(s)); } catch (e) { return false; } };
// KEINE Müdigkeit am Abend danach (anders als 71-q-dmitri.js, window.ppLateSources): Ein früheres Tagesende schnitte Abende der
// Haupthandlung ab (z. B. Tag 22 Ghost Watch 22:00–22:45, Scullery bis 23:20, 58-arc1-inside.js); Vorschlag in OPEN O-193.
// nach der Tagesüberblendung statt der Morgenzeilen die Szene um halb fünf (wie 71-q-baylee.js)
(function () {
  const sl = STORY.scenes && STORY.scenes.sleep, st = sl && sl.steps; if (!Array.isArray(st) || sl._qeberhart) return; sl._qeberhart = true;
  const DUE = (s) => WOKE(s) && s.minutes < 330;
  const j = st.findIndex(x => x && x.fx === "daybreak");
  const k = st.findIndex(x => x && typeof x.run === "function" && /STORY\.post/.test(String(x.run)));
  if (j < 0 || k < 0 || k < j) return;
  // wer aufsteht, hört weder den Post-Zettel unter der Tür noch den Wettersatz des Zimmers; „Turn it off.“ geht in den gewohnten Morgen
  st.splice(k + 1, 0, { when: (s) => WOKE(s) && GOING(s), end: true });
  // nach „Turn it off.“ (Uhr 07:00, „the shutters are full of daylight“) passt Teobalts „Awake before seven, for no reason you can name“ nicht
  const aw = st.find(x => x && typeof x.text === "string" && /^Awake before seven/.test(x.text));
  if (aw && typeof aw.when === "function") { const w = aw.when; aw.when = (s) => w(s) && V(s, "q_eberhart_off") !== s.day; }
  st.splice(k, 0, { label: "qeberhart_after" });
  st.splice(j + 1, 0, { when: DUE, scene: "q_eberhart_dawn" }, { when: (s) => WOKE(s) && GOING(s), jump: "qeberhart_after" });
})();

// ═══════════════ Ereignisse ═══════════════
W.events = W.events || [];
// Nach sleep (Rowan steht wieder in Bungalow 7, 04:55): in die Halle. Vorn eingereiht, damit nichts anderes dazwischenkommt (pp_late_sleep).
W.events.unshift({ id: "ev_q_eberhart_arrive", scene: "q_eberhart_arrive", once: false, from: "04:30", to: "05:30",
  when: (s) => RUN(s) && GOING(s) && !ARRIVED(s) && NEXT(s) === s.day && s.location === "commons_room" });
W.events.push(
  // Einstieg: nachmittags in der Halle, wenn Eberhart laut Tagesplan dort ist
  { id: "ev_q_eberhart_start", scene: "q_eberhart_start", from: "14:00", to: "17:30",
    when: (s) => START_OK(s) && s.location === "gym" && PLACE(ID, s) === "gym" && Q.ready(s, ID) }
);

// ═══════════════ Gesprächsoptionen (99-talk-route.js, STORY.talkExtra) ═══════════════
STORY.talkExtra = STORY.talkExtra || [];
const MISS_OPEN = (s) => MISSED_NOW(s) || (RUN(s) && (s.flags || {}).q_eberhart_miss_told === false);
const OPTS = {};
OPTS.eberhart = [
  // Erinnerung an den nächsten Morgen
  { text: "\"Five o'clock?\"", when: (s) => RUN(s) && !MISS_OPEN(s) && NEXT(s) >= s.day && !(NEXT(s) === s.day && ARRIVED(s)),
    steps: [ME("\"Five o'clock?\""),
      EB((s) => "\"" + WHEN(s, NEXT(s)) + ". Morning " + WORDS(MN(s)) + ": " + TITLE[MN(s)].toLowerCase() + ".\""),
      EB("\"Until then the sheet says rest. Rest is not a missed morning.\"", { when: (s) => NEXT(s) > s.day + 1 }),
      EB("\"Bring your deck. You will not play it.\"", { when: (s) => MN(s) === 3 }),
      EB("\"You will not need a deck. You will watch.\"", { when: (s) => MN(s) === 4 }),
      EB("\"Wear something with buttons.\"", { when: (s) => MN(s) === 7 }),
      { talk: true, time: 1 }] },
  // nach einem verpassten Morgen (erkennt und verbucht ihn selbst, wenn es noch niemand getan hat)
  { text: "\"About the morning I missed…\"", when: MISS_OPEN,
    steps: [ME("\"About the morning I missed…\""),
      { run: (s) => SYNC(s, false), _h: ["set", "q_eberhart_resets"] },
      EB((s) => "\"" + WHEN(s, NEXT(s)) + " at five, morning one. A new sheet.\" No reproach in it. \"I do not ask why. Why is not on the sheet.\"", { when: (s) => RUN(s) && RESETS(s) <= 1 }),
      EB((s) => "\"Again at one. " + WHEN(s, NEXT(s)) + " at five.\" He folds a fresh sheet along its crease. \"This is the third. I do not write a fourth.\"", { when: (s) => RUN(s) && RESETS(s) >= 2 }),
      EB("\"Then the regimen is finished.\" He folds the sheet once more than it needs and puts it away. \"Not completed. Finished. It is not a reproach. Most people do not begin once.\"", { when: F("q_eberhart_lapsed") }),
      IF(F("q_eberhart_lapsed"), AFF(ID, -1, "Missed the third sheet")),
      IF(F("q_eberhart_lapsed"), { flag: "q_eberhart_lapsed_told" }),
      { flag: "q_eberhart_miss_told" }, { talk: true, time: 1 }] },
  // still beendet (beim Aufwachen erkannt)
  { text: "\"About the regimen…\"", when: AND(F("q_eberhart_lapsed"), NF("q_eberhart_lapsed_told")),
    steps: [ME("\"About the regimen…\""),
      EB("\"The sheet is in my drawer. A regimen that has been begun three times is a different thing. It is a wish.\""),
      EB("\"It is not a reproach. Most people do not begin once.\""),
      AFF(ID, -1, "Missed the third sheet"),
      { flag: "q_eberhart_lapsed_told" }, { flag: "q_eberhart_miss_told" }, { talk: true, time: 1 }] },
  // danach, einmal
  { text: "\"About the wall in the gym…\"", when: (s) => Q.done(s, ID) && s.day > (V(s, "q_eberhart_fday") || 0) && NF("q_eberhart_after_told")(s),
    steps: [ME("\"About the wall in the gym…\""),
      EB("\"It is still there. Both sheets.\" He seems to think that answers the question, and then adds to it. \"Somebody from the Battle Team asked me who Vance was.\""),
      EB("\"I said: the second sheet.\" A pause, while he checks it. \"He seemed to understand.\""),
      LEARN("eberhart_x_training_partner"),
      { flag: "q_eberhart_after_told" }, { talk: true, time: 1 }] }
];
STORY.talkExtra.push((id) => OPTS[id] || null);

// ═══════════════ „Rowan“ (O-195): der Wechsel im ersten Gespräch nach Erreichen von Friend ═══════════════
// Nur, wenn er nicht schon am Ende des Kampfes kam: nie, solange die Quest läuft (der Moment gehört dann ans Ende des Kampfes).
// Spielt als Stimmungs-Weiche (99-talk-route.js) statt seiner Stufen-Szene; das Menü danach bleibt.
scene("q_eberhart_name", {
  steps: [
    { show: "eberhart" },
    N("Eberhart looks up when you come over, and for a moment he says nothing at all, as if he were checking a line on a sheet before he reads it out."),
    EB("\"Rowan.\" A pause long enough to show that it was chosen. \"I have decided that it is shorter.\""),
    { choice: [
      OPT("Nod, as if nothing had happened.", [N("You nod. He nods back, to exactly the same depth, and the matter is closed.")]),
      OPT("\"Took you long enough.\"", [EB("\"It took as long as it took. I do not decide things twice.\"")]),
      OPT("\"Then I'll keep calling you Eberhart.\"", [EB("\"Good. That is short enough as it is.\"")])
    ] },
    { flag: "eberhart_calls_rowan" },
    { talk: true, time: 1 }
  ]
});
STORY.talkMood = STORY.talkMood || [];
STORY.talkMood.push({ id: ID, when: (s) => NAME_DUE(s) && !RUN(s) && !!(s.flags || {}).met_eberhart && UP(ID)(s), scene: "q_eberhart_name" });

// ═══════════════ Kalender (der nächste Morgen) ═══════════════
(window.ppDatesExtra = window.ppDatesExtra || []).push({
  day: (s) => { if (!RUN(s) || MISS_OPEN(s)) return null; const d = NEXT(s); return d && d >= s.day ? d : null; },
  at: "05:00", short: "Eberhart, 5 a.m.",
  title: "A morning on Eberhart's regimen: the gym at five o'clock sharp. A morning missed, the sheet begins again.",
  place: "gym", known: (s) => RUN(s) && !MISS_OPEN(s) });
})(defineWorld, defineScene);
</script>
