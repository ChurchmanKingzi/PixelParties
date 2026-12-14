<script>/* 46c-weekday.js */
// ════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
// DER WOCHENTAG (GESCHLOSSENES MODUL, Spielgestalter 14.12.2026). Regel und Begründung: academy/writing/WEEKDAYS.md.
// Story-Dateien müssen diese Datei NICHT lesen; sie tragen ihre Szenen über die Schnittstelle STORY.weekday ein.
//
// Der Tag (Montag bis Freitag, ab Tag 3) ist ein fester Ablauf aus Szenen:
//   07:00 Aufwachen (wake_up → wake_<tag>)  →  07:10 Frühstück bei Mama (Pflicht)  →  07:45–08:55 freie Stunde (Kerngebiet, bis zu zwei
//   Duelle, Duelle ab 08:30 abgelehnt, Zeitdeckel 08:55)  →  08:55 Abholen (ohne Wahl in Woche 1)  →  09:00 Unterricht 1  →  Mittagessen in
//   the Mess (Platzwahl)  →  12:30 Unterricht 2  →  Absetzen am Unterrichtsort  →  freier Nachmittag (Campus bis Spectral Point).
//   Ab Woche 2 (Tag 8) darf Rowan jede Einheit schwänzen (mayCut; jede Einheit fragt neu).
//
// SCHNITTSTELLE  STORY.weekday
//   day(n, spec)   trägt einen Tag ein. spec = { subjects: ["Lore & History", "Table Practicum"],
//                    wake, breakfast, pickup, c1, lunch, c2, end }       (Szenen-Ids; end = Szene, die Rowan am Unterrichtsort absetzt)
//                  Der Tag bekommt eigene Ereignisse (wd_bf_n, wd_a_n = Abholen + Unterricht 1, wd_b_n = Mittag + Unterricht 2 + Ende) und die
//                  Flags wd<n>_bf, wd<n>_pick, wd<n>_c1, wd<n>_lunch, wd<n>_c2, wd<n>_end. Tage ohne Eintrag laufen unverändert.
//   plan(s)        der Eintrag des heutigen Tages oder null (nur Werktage ab Tag 3).
//   T              Zeitgerüst in Minuten (wake, bf, free, last, pickup, c1, lunch, c2, end).
//   phase(s)       "bf" | "free" | "school" | "after" | null: wo im Ablauf steht der Tag?
//   noDuel(s)      lehnt jede Figur Duelle gerade ab? (49-card-gifts.js DW_VERDICT fragt das; von 08:30 bis Unterrichtsende)
//   mayCut(s)      darf Rowan Einheiten schwänzen? (ab Tag 8)
//   townOpen       Liste von Funktionen s → true: Stadt und Wege dorthin trotz Wochentag offen (Sonderereignisse tragen sich hier ein)
//   CORE, CAMPUS   die begehbaren Karten (freie Stunde / Nachmittag); freeHourOpen: Funktionen s → mapId-Liste (Erweiterungen)
//   who(s)         wer holt heute ab? (Nathan; am Date-Tag die Partnerin) — nur für Texte, die es wissen müssen
// Haken in _tail.html: window.ppZoneWeekday (Gebiet), window.ppTimeClamp (Zeitdeckel 08:55); engine: Szeneneintrag endAt.
// ════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
(function (world, scene) {
const W = STORY.world;
const HM = (t) => { const p = t.split(":"); return (+p[0]) * 60 + (+p[1]); };
const DOW = (s) => ((s.day - 1) % 7 + 7) % 7;        // 0 = Montag
const F = (k) => (s) => !!(s.flags || {})[k];
const NF = (k) => (s) => !(s.flags || {})[k];
const V = (s) => s.vars || (s.vars = {});
const T = { wake: HM("07:00"), bf: HM("07:10"), free: HM("07:45"), last: HM("08:30"), pickup: HM("08:55"), c1: HM("09:00"), lunch: HM("11:00"), c2: HM("12:30"), end: HM("14:00") };
const DAYS = {};
const plan = (s) => (s && s.day >= 3 && DOW(s) <= 4 && DAYS[s.day]) || null;
const mayCut = (s) => !!s && s.day >= 8;
const flag = (s, k) => !!(s.flags || {})["wd" + s.day + "_" + k];

// Wo im Ablauf steht der Tag? bf (bis das Frühstück gespielt ist) → free (freie Stunde bis 08:55) → school (Abholen bis Absetzen) → after
function phase(s) {
  const p = plan(s); if (!p) return null;
  if (!flag(s, "bf")) return "bf";
  if (!flag(s, "pick") && s.minutes < T.pickup) return "free";
  if (!flag(s, "end")) return "school";
  return "after";
}
const noDuel = (s) => { const p = plan(s); if (!p) return false; const ph = phase(s); return (ph === "free" && s.minutes >= T.last) || ph === "school" || ph === "bf"; };

// ── Gebiete ──
// Freie Stunde: Commons, South Walk (dazwischen), Quad, Rare Hall am Haupttor, Great Arena. Nachmittag: der ganze Campus bis Spectral Point.
const CORE = ["commons", "south_walk", "campus_core", "gate", "campus_west"];
const CAMPUS = ["campus_west", "campus_core", "campus_east", "campus_sw", "commons", "gate", "spectral", "south_walk", "cliff_walk", "headland", "breakwater"];
const baseMap = (id) => String(id || "").replace(/__\d+$/, "");
const townOpen = [(s) => DOW(s) === 4 && s.minutes >= HM("18:00")];   // Friday Night Draft (Sleeve & Binder, Bibel RECURRING)
const freeHourOpen = [];
const open = (s) => townOpen.some((f) => { try { return !!f(s); } catch (e) { return false; } });
if (typeof window !== "undefined") {
  window.ppZoneWeekday = (s) => {
    const p = plan(s); if (!p) return null;
    const ph = phase(s);
    if (ph === "bf") return null;
    if (ph === "free" || ph === "school") {
      const extra = []; for (const f of freeHourOpen) { try { for (const m of f(s) || []) extra.push(m); } catch (e) {} }
      const ok = new Set(CORE.concat(extra));
      return { ok: (m) => ok.has(baseMap(m)), say: ph === "free" ? "Not before class. Nathan will have my head. I'll stay near the Quad." : "Class first." };
    }
    if (open(s)) return null;
    const ok = new Set(CAMPUS);
    return { ok: (m) => ok.has(baseMap(m)), say: "Not on a school day. Town is for the weekend." };
  };
  // Fremde Ereignisse warten, solange der Tag im Frühstücks- oder Unterrichtsabschnitt steht (die Ereignisse des Tages, wd_*, laufen)
  window.ppEventHold = (s, ev) => { const p = plan(s); if (!p) return false; const ph = phase(s); return (ph === "bf" || ph === "school") && !/^wd_/.test(String((ev && ev.id) || "")); };
  // Zeitdeckel: in der freien Stunde kommt keine Zeitaktion über 08:55 hinaus (ein Duell um 08:30 endet um 08:55)
  window.ppTimeClamp = (s, m) => {
    const p = plan(s); if (!p || phase(s) !== "free") return null;
    return s.minutes < T.pickup && s.minutes + m > T.pickup ? T.pickup - s.minutes : null;
  };
}

// ── Schwänz-Abfrage (ab Woche 2; Tage ohne Eintrag nutzen sie nicht) ──
// Texte: Spielgestalter 14.12.2026. Jede Einheit fragt neu.
scene("wd_ask", {
  steps: [
    { think: "…", text: (s) => V(s).wd_ask_text },
    { choice: [
      { text: "Go.", steps: [{ run: (s) => { V(s).wd_go = 1; } }] },
      { text: "Not today.", steps: [{ run: (s) => { V(s).wd_go = 0; } }] }
    ] }
  ]
});
const askSteps = (unit, text) => [
  { when: mayCut, run: (s) => { V(s).wd_ask_text = text(s); V(s).wd_go = 1; } },
  { when: mayCut, scene: "wd_ask" },
  { when: (s) => mayCut(s) && !V(s).wd_go, run: (s) => { s.flags["wd" + s.day + "_cut_" + unit] = true; STORY.weekday.cutTime && STORY.weekday.cutTime(s, unit); } },
  { when: (s) => !!(s.flags || {})["wd" + s.day + "_cut_" + unit], jump: "cut_" + unit }
];
const cutOf = (unit) => (s) => flag(s, "cut_" + unit);

// ── Tage eintragen ──
const WAKE = [];
scene("wake_up", { steps: WAKE });
// Wrapper-Szenen: sie rufen die Szenen des Tages der Reihe nach und setzen die Fortschritts-Flags (Wiedereinstieg nach Neuladen: erledigte Teile werden übersprungen).
function day(n, spec) {
  DAYS[n] = spec;
  const k = (x) => "wd" + n + "_" + x;
  const subj = (i) => (spec.subjects || [])[i] || "Class";
  const IS = (s) => s.day === n;
  scene("wd_bf_" + n, { steps: [{ scene: spec.breakfast }, { flag: k("bf") }] });
  scene("wd_a_" + n, { steps: [
    ...askSteps("1", () => subj(0) + " is about to start. Should I go…?"),
    { when: NF(k("pick")), scene: spec.pickup }, { flag: k("pick") },
    { when: NF(k("c1")), scene: spec.c1 }, { flag: k("c1") },
    { jump: "done" }, { label: "cut_1" }, { flag: k("pick") }, { flag: k("c1") }, { label: "done" }
  ] });
  scene("wd_b_" + n, { steps: [
    ...askSteps("L", () => "Classes are almost over. Should I join the others in the Mess?"),
    { when: NF(k("lunch")), scene: spec.lunch }, { flag: k("lunch") },
    { jump: "c2" }, { label: "cut_L" }, { flag: k("lunch") },
    { label: "c2" },
    ...askSteps("2", () => subj(1) + " is about to start. Should I go…?"),
    { when: NF(k("c2")), scene: spec.c2 }, { flag: k("c2") },
    { jump: "fin" }, { label: "cut_2" }, { flag: k("c2") },
    { label: "fin" },
    { when: NF(k("end")), scene: spec.end }, { flag: k("end") }
  ] });
  // die Ereignisse stehen vor allen anderen (Vorrang um dieselbe Zeit), in dieser Reihenfolge
  W.events.unshift(
    { id: "wd_bf_" + n, scene: "wd_bf_" + n, day: n, from: "07:10", to: "09:00", once: false, when: NF(k("bf")) },
    { id: "wd_a_" + n, scene: "wd_a_" + n, day: n, from: "08:55", to: "23:59", once: false, when: (s) => !flag(s, "c1") },
    { id: "wd_b_" + n, scene: "wd_b_" + n, day: n, from: "10:30", to: "23:59", once: false, when: (s) => flag(s, "c1") && !flag(s, "end") }
  );
  // Aufwach-Dispatcher: wake_up (aus sleep) → die Szene des Tages
  WAKE.push({ when: IS, scene: spec.wake });
}
// ── Wer holt ab? ──
const who = (s) => {
  const r = STORY.romance && STORY.romance.route && STORY.romance.route(s);
  return s.day === 5 && r ? r : "nathan";
};

// ── Übergang aus der Schlafszene: gibt es heute eine Aufwachszene? ──
const wakeScene = (s) => !!plan(s) && !!plan(s).wake;

STORY.weekday = { T, DOW, plan, phase, noDuel, mayCut, day, who, wakeScene, CORE, CAMPUS, townOpen, freeHourOpen, flag, DAYS };

// ── Die Tage der ersten Woche (Tag 2 hat als Orientation-Tag einen eigenen Ablauf: 46-day2-breakfast.js, 50-orientation.js) ──
// Szenen: wake_* in 46d-wake.js · bf_* in 46e-breakfast.js · pick_*, Unterricht und end_* in 46f-classes.js · lunch_* in 46g-lunch.js ·
// umb_rollcall (Lore & History) und umb_design_class (Card Design) sind die schon geschriebenen Stunden aus 56-arc1-closed.js.
day(3, { subjects: ["Lore & History", "Table Practicum"], wake: "wake_3", breakfast: "bf_3", pickup: "pick_3", c1: "umb_rollcall", lunch: "lunch_3", c2: "cp150_d3", end: "end_3" });
day(4, { subjects: ["Tempo & Resource", "Rules & Judging"], wake: "wake_4", breakfast: "bf_4", pickup: "pick_4", c1: "cp101_d4", lunch: "lunch_4", c2: "rj101_d4", end: "end_4" });
day(5, { subjects: ["Card Design Basics", "Table Practicum"], wake: "wake_5", breakfast: "bf_5", pickup: "pick_5", c1: "umb_design_class", lunch: "lunch_5", c2: "cp150_d5", end: "end_5" });

})(defineWorld, defineScene);
</script>
