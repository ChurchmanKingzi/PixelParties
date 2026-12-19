<script>/* 71-q-teobalt-rota.js */
// ═══════════════════════════════════════════════════════════════════════════════════════════════════
// GESCHLOSSENES MODUL: Teobalts Dienstplan, sein Ordner und das Boilerbuch der Commons (Quest „The Thing That Can't Be Scheduled“,
// 71-q-teobalt.js; QUESTS.md › Teobalt). Story-Dateien müssen diese Datei NICHT lesen; sie benutzen nur die Schnittstelle unten.
//
// DER AUSHANG (rückwirkend immer da, QUESTS.md [NEU]): ein Blatt im Student Council Chamber (links neben dem Fenster) und eines in Mamas
//   Küche (über der Arbeitsplatte), Klickstelle „The duty rota“. Spalten DAY · TIME · WHERE · WHAT · WHO, jede Zeile in der Farbe ihres
//   Postens; Legende: teal (Sorgen, und Leute, die kommen), orange (gewöhnlich), violett (erledigt), grau (unentschieden), gold (ohne Wort:
//   die Zeile ist leer; Freddies Spalte). Teobalts eigene Posten stehen ohne Namen, nur mit einem Strich („—“, teobalt_7). Ab teobalt_e1
//   (oder bf_log) steht Rowan unten als „ON CALL · VANCE“ in teal. Die Quest legt Zeilen dazu (put/tick) und eine Woche mit einem echten
//   Fehler (clash): Freddie zur selben Zeit an zwei Orten. Solange der Fehler nicht gefunden ist, kann man zwei Zeilen anklicken und
//   vergleichen (board(s) → { found }). Nach der Quest: „VANCE: OFF DUTY, PERMANENTLY“ (Nachname über LNAME).
// DIE DREI TAGE (TASKS): Teobalts Liste für seine Abwesenheit, Tag 1–3 (Mi–Fr), mit Uhrzeit, Ort, Klickstelle und dem Namen des
//   Freiwilligen bei halbem Vertrauen (half). hand(mode) verteilt sie (full: alles Rowan; half: die Zeilen mit half an die Freiwilligen).
//   Am zweiten Tag platzt das Rohr in Bungalow 2 (burst): drei Posten kommen dazu (PIPE), und replan(s) ist die Umplan-Tafel (Pixel-
//   Oberfläche, Maus): je Zeile eine Person (Rowan, bis zu zwei Geholte, LEAVE). Regeln in RULES; Überschneidungen blinken rot, „Pin it up“
//   erst ohne Fehler. pin() übernimmt das Ergebnis. Was niemand macht, schreibt Rowan hinten in den Ordner („things I could not fix“).
// DER ORDNER (Gegenstand „Teobalt's Folder“, Pockets › Folder, nur solange Rowan ihn trägt): die Liste mit Haken, Schlüssel, Nummern,
//   Reihenfolge, das Budget (Lesen setzt figures(s): erst dann kann Rowan in der Ratssitzung die Zahlen vortragen) und die letzte Seite.
// DAS BOILERBUCH (Kladde am Nagel neben dem Boiler in Mamas Küche; Sprite rückwirkend immer da, Klickstelle „The boiler“): read(day)
//   ist der Stand des Tages, write(who, value) trägt ein; logLines(s) gibt die letzten Einträge als Text.
// GRAFIK/TON (CLAUDE.md): Leinwand in Palettenfarben, Rasterzelle wie die Karte, mindestens 3 (cellOf, O-296), harte box-shadow-Ringe, 3×5-Pixelschrift, Blinken
//   per Takt. Klänge: Zeile wählen (ui_click), Vergleich ohne Fehler (ui_error), Fehler gefunden (reveal), Zuteilen (placement),
//   Überschneidung (ui_error), Anheften (booster_card_land), Öffnen (shuffle), Schließen (discard).
//
// SCHNITTSTELLE (STORY.rota)
//   ITEM, KEEP              „Teobalt's Folder“, „Teobalt's Duty Roster“
//   put(key, row)           Schritt: Zeile auf den Aushang (row = { day, time, where, what, who, col }; who "-" = Teobalt selbst)
//   tick(key, mark)         Schritt: Zeile markieren ("done" | "half" | "gone" | "struck" | null)          drop(key) Schritt: Zeile weg
//   row(s, key)             die Zeile oder null
//   clash(a, b)             Schritt: Fehlerpaar setzen (Schlüssel zweier Zeilen)       found(s) Tag des Fundes oder 0
//   board(s)                im fx-Schritt: Promise { found: true } | null (Aushang lesen; Vergleichen nur, solange ein Fehler offen ist)
//   record()                Schritt: Ergebnis des Aushangs übernehmen (found = Tag)
//   offDuty()               Schritt: die Schlusszeile „VANCE: OFF DUTY, PERMANENTLY“            isOffDuty(s)
//   TASKS, PIPE, RULES      die Liste der drei Tage, die Rohr-Posten, die Regeln der Umplan-Tafel
//   hand(mode)              Schritt: Liste verteilen ("full" | "half")                    mode(s)
//   who(s, id)              wer den Posten hat ("ROWAN" | Name | "LEAVE")                 mine(s, id) Rowan?
//   state(s, id)            "open" | "done" | "missed" | "left" | "void"                 done(id, by) / miss(id) / leave(id) / skip(id, why) Schritte
//                           ("void": entfällt, z. B. Ventil ohne Bewilligung; zählt nirgends mit; why = Vermerk im Ordner, Vorgabe „not funded“)
//   burst(min)              Schritt: das Rohr ist geplatzt (Minute)                        burstAt(s)
//   help(id)                Schritt: Helfer geholt (silas | baylee | tobias | maisie)      helpers(s)
//   replan(s)               im fx-Schritt: Promise { plan } | null (Umplan-Tafel)          pin() Schritt: übernehmen; pinned(s)
//   figures(s)              hat Rowan die Budgetseite gelesen?                             readFigures() Schritt
//   back(s)                 Zeilen, die Rowan hinten in den Ordner schreibt (Text)        note(text) Schritt: eigene Zeile dazu
//   read(day)               Boilerstand des Tages (Text, z. B. "1.4")                     write(who, value, time?, day?) Schritt; logLines(s, n)
//   open()                  Pockets auf dem Reiter Folder öffnen (nur Oberfläche)
// SPIELSTAND (nur hier geschrieben): s.vars.rota = { rows: { key: row }, clash: [a, b], found, pending, off, mode, plan: { id: who },
//   st: { id: [state, by, day] }, burst, help: [], pinned, figures, notes: [], log: [[day, time, value, who]] }.
// ═══════════════════════════════════════════════════════════════════════════════════════════════════
(function (world, scene) {
const hasDOM = typeof document !== "undefined" && typeof window !== "undefined";
const cur = (s) => s || (typeof S !== "undefined" ? S : null);
const SV = (s) => { s.vars = s.vars || {}; const r = s.vars.rota || (s.vars.rota = {}); r.rows = r.rows || {}; r.plan = r.plan || {}; r.st = r.st || {};
  r.help = r.help || []; r.notes = r.notes || []; r.log = r.log || []; return r; };
const peek = (s) => (((s && s.vars) || {}).rota) || {};
const ITEM = "Teobalt's Folder", KEEP = "Teobalt's Duty Roster";
const surname = (s) => { let n = "VANCE"; try { n = LNAME(s); } catch (e) {}
  n = String(n).normalize ? String(n).normalize("NFD").replace(/[̀-ͯ]/g, "") : String(n);
  n = n.toUpperCase().replace(/[^A-Z0-9 .'\-]/g, ""); return n || "VANCE"; };
const DAYS = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];
const dow = (d) => ((d - 1) % 7 + 7) % 7;
const HM = (t) => { const p = String(t).split(":"); return (+p[0]) * 60 + (+p[1] || 0); };
const FMT = (m) => String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0");
const E1 = (s) => { const f = (s && s.flags) || {}; return !!(f.teobalt_e1_done || f.bf_log); };

// ═══════════════ Farben (Palette) ═══════════════
const C = { K: "#08060c", frame: "#12101f", cork: "#3a2412", corkL: "#4a2a10", paper: "#fff8e8", paperD: "#ebdcc1", ink: "#1a1a2e",
  teal: "#07aec5", orange: "#f87420", violet: "#7e41ba", gray: "#7f7f7f", gold: "#f9ac20", red: "#c0141c", good: "#3b9159",
  sel: "#ff7d00", hov: "#ffdd00", dim: "#535353", line: "#b29466" };
const COLS = { teal: C.teal, orange: C.orange, violet: C.violet, gray: C.gray, gold: C.gold };

// ═══════════════ Der stehende Aushang (jede Woche gleich) ═══════════════
// Teobalts eigene Posten: who "-" (ohne Namen). Teal: Sorgen (der Boiler) und Leute, die kommen.
const STANDING = [
  { day: "MON", time: "07:00", where: "RARE KITCHEN", what: "KETTLE, DESCALE", who: "PARK", col: "orange" },
  { day: "MON", time: "15:30", where: "CHAMBER", what: "MINUTES, TYPED", who: "-", col: "orange" },
  { day: "TUE", time: "06:40", where: "THE BAY", what: "LANE ROPES", who: "CAMARA", col: "gold" },
  { day: "WED", time: "07:30", where: "COMMONS", what: "BOILER, READ", who: "-", col: "teal" },
  { day: "THU", time: "17:30", where: "BUNGALOW 8", what: "MACHINE TWO LIST", who: "NJORD", col: "orange" },
  { day: "FRI", time: "21:30", where: "RARE LOBBY", what: "LATE BOOK", who: "-", col: "orange" },
  { day: "SAT", time: "09:00", where: "COMMONS", what: "REPAIR MORNING", who: "VOLUNTEERS", col: "gray" },
  { day: "SUN", time: "18:00", where: "GYM", what: "THE CLOCK, CHASE", who: "-", col: "violet" }
];
const LEGEND = [["teal", "WORRIES. AND PEOPLE WHO TURN UP"], ["orange", "ORDINARY"], ["violet", "SOLVED"], ["gray", "NOT DECIDED"], ["gold", ""]];

// ═══════════════ Die drei Tage (Mi–Fr) ═══════════════
// d: Tag 1–3; from/to: Fenster; lid + spot: Ort und Klickstelle; half: Freiwilliger bei halbem Vertrauen; only: nur Rowan.
const TASKS = [
  { id: "d1_boiler", d: 1, from: "07:30", to: "08:45", where: "COMMONS", what: "BOILER, READ", lid: "commons_kitchen", spot: ["commons__0", 10, 14],
    text: "Read the Commons boiler and write it in the book. Date, time, reading, initials." },
  { id: "d1_chairs", d: 1, from: "07:45", to: "08:55", where: "MONIA HALL", what: "CHAIRS, TWENTY", lid: "lecture_hall", spot: ["campus_core__1", 12, 9], half: "BRANDT",
    text: "Twenty chairs from the store at the back of Monia Hall into the front rows. Somebody's revision lecture; nobody has told me whose." },
  { id: "d1_crates", d: 1, from: "15:00", to: "16:30", where: "CAMPUS STORE", what: "CRATES VS SLIP", lid: "campus_store", spot: ["gate__1", 12, 6],
    text: "The Wednesday crates at the Campus Store, checked against Ms. Fagundes's slip. Count, don't trust." },
  { id: "d1_mama", d: 1, from: "15:30", to: "18:00", where: "STORE-MAMA", what: "MAMA'S CRATES", lid: "campus_store", spot: ["gate__1", 14, 6], half: "NJORD",
    text: "Two crates for Mama (flour, tins) from the Campus Store to her kitchen before supper." },
  { id: "d1_late", d: 1, from: "21:30", to: "22:30", where: "RARE LOBBY", what: "LATE BOOK", lid: "rare_lobby", spot: ["gate__0", 20, 13], half: "PARK",
    text: "The late book at the Rare Hall counter: who is out, who is back. Initial every line." },
  { id: "d2_boiler", d: 2, from: "07:30", to: "08:45", where: "COMMONS", what: "BOILER, READ", lid: "commons_kitchen", spot: ["commons__0", 10, 14],
    text: "Boiler, as Wednesday." },
  { id: "d2_bread", d: 2, from: "07:45", to: "08:30", where: "MESS-MAMA", what: "BREAD TO MAMA", lid: "cafeteria", spot: ["campus_core__7", 9, 5], half: "NJORD",
    text: "The Thursday bread from the Mess kitchen door down to Mama's. The baker leaves it at half past seven." },
  { id: "d2_ladder", d: 2, from: "15:00", to: "16:00", where: "RARE LOBBY", what: "HOLD THE LADDER", lid: "rare_lobby", spot: ["gate__0", 22, 10],
    text: "Mr. Grieve is reglazing the cracked lobby window in Rare Hall. Somebody holds the ladder. He will say he doesn't need it." },
  { id: "d2_council", d: 2, from: "15:30", to: "16:30", where: "CHAMBER", what: "COUNCIL: SIT", lid: "council_room", spot: ["campus_core__6", 9, 9], only: true,
    text: "Council, Thursday. Item four is the Commons repair budget. My figures are in the budget section. Read them first; Miss Sterling will not wait." },
  { id: "d2_clock", d: 2, from: "16:30", to: "17:30", where: "GYM", what: "CLOCK, BATTERY", lid: "gym", spot: ["campus_sw__3", 7, 4], half: "BRANDT",
    text: "The gym scoreboard clock loses four minutes a day. New battery from the store cupboard; set it by the chapel bell." },
  { id: "d2_laundry", d: 2, from: "17:30", to: "18:30", where: "BUNGALOW 8", what: "MACHINE TWO LIST", lid: "commons_laundry", spot: ["commons__7", 4, 3], half: "NJORD",
    text: "The list for machine two in Bungalow 8. It takes four loads a night if nobody leaves wet socks in it overnight." },
  { id: "d3_boiler", d: 3, from: "07:30", to: "08:45", where: "COMMONS", what: "BOILER, READ", lid: "commons_kitchen", spot: ["commons__0", 10, 14],
    text: "Boiler, as Wednesday." },
  { id: "d3_order", d: 3, from: "07:45", to: "08:55", where: "MAIN GATE", what: "MAMA'S ORDER OUT", lid: "main_gate", spot: ["gate", 35, 12], half: "PARK",
    text: "Mama's order for the week to the town cart at the main gate. The carter does not wait past nine." },
  { id: "d3_valve", d: 3, from: "14:15", to: "15:30", where: "CAMPUS STORE", what: "VALVE, COLLECT", lid: "campus_store", spot: ["gate__1", 12, 6], needs: "funded",
    text: "If the council funds it: the new safety valve for the boiler, ordered in, at the Campus Store. Ms. Fagundes will want a signature." },
  { id: "d3_fit", d: 3, from: "15:30", to: "17:30", where: "COMMONS", what: "VALVE, FIT", lid: "commons_kitchen", spot: ["commons__0", 10, 14], needs: "valve",
    text: "Mr. Grieve fits the valve. Somebody holds the lamp and does not talk to him while he does it." },
  { id: "d3_rota", d: 3, from: "18:00", to: "20:00", where: "COMMONS", what: "NEXT WEEK, PIN UP", lid: "commons_kitchen", spot: ["commons__0", 12, 3],
    text: "Next week's rota, in my folder under R, onto Mama's wall and the chamber board. Same colors." }
];
// Das Rohr (Tag 2, Bungalow 2): drei Posten kommen dazu. FIX hat bei Silas ein anderes Fenster (er kommt erst um zehn).
const PIPE = [
  { id: "p_fix", d: 2, from: "07:45", to: "08:55", silas: ["10:00", "11:00"], where: "BUNGALOW 2", what: "FIX THE PIPE", lid: "commons_beach", spot: null },
  { id: "p_mop", d: 2, from: "07:45", to: "08:30", where: "BUNGALOW 2", what: "MOP OUT", lid: "commons_beach", spot: null },
  { id: "p_bed", d: 2, from: "16:00", to: "17:00", where: "BUNGALOW 8", what: "WET BEDDING, DRY", lid: "commons_laundry", spot: ["commons__7", 6, 3] }
];
const ALL = TASKS.concat(PIPE);
const BY = {}; for (const t of ALL) BY[t.id] = t;
// Wer was kann (Umplan-Tafel). FIX: nur wer Rohre kann; Silas erst ab zehn; den Rat nur Rowan; die Leiter hält nicht der, der oben steht.
const PEOPLE = { rowan: "YOU", silas: "SILAS", baylee: "BAYLEE", tobias: "TOBIAS", maisie: "MAISIE" };
const RULES = {
  p_fix: { ok: ["silas", "baylee", "maisie"], why: "ONLY SOMEBODY WHO KNOWS PIPES" },
  d2_council: { ok: ["rowan"], why: "ONLY YOU CAN SIT FOR HIM" },
  d2_ladder: { no: ["silas"], why: "MR. GRIEVE IS UP THE LADDER" }
};
// Bricht das Rohr erst nach der freien Stunde (nach 08:55), liegen Reparatur und Wischen nach dem Unterricht (14:15)
const LATE = (s) => { const b = burstAt(s); return !!b && b > HM("08:55"); };
const winOf = (t, who, s) => {
  if (s && LATE(s) && (t.id === "p_fix" || t.id === "p_mop")) return t.id === "p_fix" ? ["14:15", "15:15"] : ["14:15", "15:00"];
  return (who === "silas" && t.silas) ? t.silas : [t.from, t.to];
};
const allowed = (id, who, s) => {
  if (who === "LEAVE") return true;
  const r = RULES[id]; if (r && r.ok && r.ok.indexOf(who) < 0) return false; if (r && r.no && r.no.indexOf(who) >= 0) return false;
  if (who === "silas" && HM(winOf(BY[id], who, s)[0]) < HM("10:00")) return false;
  return true;
};
const whyNot = (id, who) => { const r = RULES[id]; if (r && ((r.ok && r.ok.indexOf(who) < 0) || (r.no && r.no.indexOf(who) >= 0))) return r.why;
  if (who === "silas") return "MR. GRIEVE IS NOT FREE BEFORE TEN"; return ""; };
const winText = (s, id, w) => winOf(BY[id], w === "ROWAN" || !w ? "rowan" : String(w).toLowerCase(), cur(s));

// ═══════════════ Zustand ═══════════════
const rowsOf = (s) => peek(cur(s)).rows || {};
const row = (s, k) => rowsOf(s)[k] || null;
const put = (key, r) => ({ run: (s) => { SV(s).rows[key] = Object.assign({ mark: null }, r); }, _h: ["rota_put", key] });
const tick = (key, mark) => ({ run: (s) => { const R = SV(s).rows[key]; if (R) R.mark = mark; }, _h: ["rota_tick", key, mark] });
const drop = (key) => ({ run: (s) => { delete SV(s).rows[key]; }, _h: ["rota_drop", key] });
const clash = (a, b) => ({ run: (s) => { SV(s).clash = [a, b]; }, _h: ["rota_clash", a, b] });
const found = (s) => peek(cur(s)).found || 0;
const record = () => ({ run: (s) => { const r = SV(s), p = r.pending; r.pending = null; if (p && p.found && !r.found) r.found = s.day; }, _h: ["rota_record"] });
const offDuty = () => ({ run: (s) => { SV(s).off = s.day; }, _h: ["rota_off"] });
const mode = (s) => peek(cur(s)).mode || null;
const hand = (m) => ({ run: (s) => { const r = SV(s); r.mode = m; for (const t of TASKS) r.plan[t.id] = (m === "half" && t.half) ? t.half : "ROWAN"; }, _h: ["rota_hand", m] });
const who = (s, id) => peek(cur(s)).plan ? (peek(cur(s)).plan[id] || null) : null;
const mine = (s, id) => who(s, id) === "ROWAN";
const state = (s, id) => { const x = (peek(cur(s)).st || {})[id]; return x ? x[0] : "open"; };
const setSt = (id, st, by) => ({ run: (s) => { SV(s).st[id] = [st, by || null, s.day]; }, _h: ["rota_st", id, st] });
const burst = (m) => ({ run: (s) => { const r = SV(s); if (!r.burst) r.burst = typeof m === "function" ? m(s) : (m || s.minutes); }, _h: ["rota_burst"] });
const burstAt = (s) => peek(cur(s)).burst || 0;
const help = (id) => ({ run: (s) => { const r = SV(s); if (r.help.indexOf(id) < 0 && r.help.length < 2) r.help.push(id); }, _h: ["rota_help", id] });
const helpers = (s) => (peek(cur(s)).help || []).slice();
const figures = (s) => !!peek(cur(s)).figures;
const readFigures = () => ({ run: (s) => { SV(s).figures = s.day; }, _h: ["rota_figures"] });
const note = (t) => ({ run: (s) => { const r = SV(s), x = typeof t === "function" ? t(s) : t; if (x && r.notes.indexOf(x) < 0) r.notes.push(x); }, _h: ["rota_note"] });
// Was Rowan hinten in den Ordner schreibt: jeder liegen gebliebene oder verpasste Posten, dann seine eigenen Zeilen (das Rohr)
// Aufgabe in Rowans Handschrift: klein, Eigennamen groß ("BREAD TO MAMA" → "bread to Mama")
const plain = (w) => String(w).toLowerCase().replace(/\bmama\b/g, "Mama");
const back = (s) => {
  s = cur(s); const r = peek(s), out = [];
  for (const t of ALL) { const st = (r.st || {})[t.id]; if (!st) continue;
    const tm = winOf(t, "rowan", s)[0];
    if (st[0] === "left") out.push(DAYS[dow(dayOf(s, t.d))] + " " + tm + " " + plain(t.what) + ": left. Nobody free.");
    if (st[0] === "missed") out.push(DAYS[dow(dayOf(s, t.d))] + " " + tm + " " + plain(t.what) + ": not done. Mine."); }
  return out.concat(r.notes || []);
};
const dayOf = (s, d) => ((peek(cur(s)).d1) || 0) + d - 1;
const setD1 = (day) => ({ run: (s) => { SV(s).d1 = typeof day === "function" ? day(s) : day; }, _h: ["rota_d1"] });

// ═══════════════ Boilerbuch ═══════════════
// Stand je Tag (bar, eine Nachkommastelle); am Tag des Rohrs fällt die Nadel (read(day, true))
const read = (day, falling) => falling ? "0.6" : (1.1 + ((day * 7) % 5) / 10).toFixed(1);
const write = (whoI, value, time, day) => ({ run: (s) => { const r = SV(s); const v = typeof value === "function" ? value(s) : value;
  const d = typeof day === "function" ? day(s) : (day || s.day), tm = typeof time === "function" ? time(s) : (time || FMT(s.minutes));
  r.log.push([d, tm, v, typeof whoI === "function" ? whoI(s) : whoI]); if (r.log.length > 24) r.log.shift(); }, _h: ["rota_log"] });
const logLines = (s, n) => { s = cur(s); const L = (peek(s).log || []).slice(-(n || 4));
  return L.map(e => "Day " + e[0] + ", " + e[1] + ": " + e[2] + " bar. " + e[3]); };
const logHas = (s, pred) => (peek(cur(s)).log || []).some(pred);

// ═══════════════ Oberfläche ═══════════════
const SND = (typeof location !== "undefined" && location.pathname.indexOf("/academy") >= 0) ? "/sounds/" : "sounds/";
function snd(name, vol, rate) {
  try { if (typeof audioOn !== "undefined" && (!audioOn || !audioUnlocked)) return;
    const a = new Audio(SND + name + ".ogg"); a.volume = Math.max(0, Math.min(1, vol == null ? 0.4 : vol)); a.playbackRate = rate || 1; a.preservesPitch = false;
    const p = a.play(); if (p && p.catch) p.catch(() => {}); } catch (e) {}
}
const esc = (t) => String(t == null ? "" : t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
// 3×5-Pixelschrift wie 71-q-noor-ruling.js
const GL = {
  A: [".#.", "#.#", "###", "#.#", "#.#"], B: ["##.", "#.#", "##.", "#.#", "##."], C: [".##", "#..", "#..", "#..", ".##"], D: ["##.", "#.#", "#.#", "#.#", "##."],
  E: ["###", "#..", "##.", "#..", "###"], F: ["###", "#..", "##.", "#..", "#.."], G: [".##", "#..", "#.#", "#.#", ".##"], H: ["#.#", "#.#", "###", "#.#", "#.#"],
  I: ["###", ".#.", ".#.", ".#.", "###"], J: ["..#", "..#", "..#", "#.#", ".#."], K: ["#.#", "#.#", "##.", "#.#", "#.#"], L: ["#..", "#..", "#..", "#..", "###"],
  M: ["#.#", "###", "###", "#.#", "#.#"], N: ["##.", "#.#", "#.#", "#.#", "#.#"], O: [".#.", "#.#", "#.#", "#.#", ".#."], P: ["##.", "#.#", "##.", "#..", "#.."],
  Q: [".#.", "#.#", "#.#", "##.", ".##"], R: ["##.", "#.#", "##.", "#.#", "#.#"], S: [".##", "#..", ".#.", "..#", "##."], T: ["###", ".#.", ".#.", ".#.", ".#."],
  U: ["#.#", "#.#", "#.#", "#.#", "###"], V: ["#.#", "#.#", "#.#", "#.#", ".#."], W: ["#.#", "#.#", "###", "###", "#.#"], X: ["#.#", "#.#", ".#.", "#.#", "#.#"],
  Y: ["#.#", "#.#", ".#.", ".#.", ".#."], Z: ["###", "..#", ".#.", "#..", "###"],
  "0": ["###", "#.#", "#.#", "#.#", "###"], "1": [".#.", "##.", ".#.", ".#.", "###"], "2": ["##.", "..#", ".#.", "#..", "###"], "3": ["##.", "..#", ".#.", "..#", "##."],
  "4": ["#.#", "#.#", "###", "..#", "..#"], "5": ["###", "#..", "##.", "..#", "##."], "6": [".##", "#..", "###", "#.#", "###"], "7": ["###", "..#", ".#.", ".#.", ".#."],
  "8": ["###", "#.#", "###", "#.#", "###"], "9": ["###", "#.#", "###", "..#", "##."],
  ".": ["...", "...", "...", "...", ".#."], "'": [".#.", ".#.", "...", "...", "..."], "-": ["...", "...", "###", "...", "..."], "?": ["##.", "..#", ".#.", "...", ".#."],
  ",": ["...", "...", "...", ".#.", "#.."], ":": ["...", ".#.", "...", ".#.", "..."], "!": [".#.", ".#.", ".#.", "...", ".#."], " ": ["...", "...", "...", "...", "..."],
  "/": ["..#", "..#", ".#.", "#..", "#.."]
};
const glyph = (ch) => (GL[ch] || GL[" "]).join("");
// Anzeige des gewählten Namens: „Rowan“/„Vance“ stehen wörtlich im Spielstand, sub() (_tail.html) ersetzt sie wie in allen Texten
const SB = (x) => { try { return typeof sub === "function" ? sub(String(x)) : String(x); } catch (e) { return String(x); } };
const textW = (t) => SB(t).length * 4 - 1;
// Rasterzelle (OPEN O-296): wie die Karte, solange das Blatt ganz ins Fenster passt; die 3×5-Schrift bleibt aber bei Zelle 3 (15 px hohe
// Buchstaben), sobald die Breite dafür reicht. Bei 1280×720 und größer ändert das nichts (Zelle 3 bzw. 4); in kleinen Fenstern
// (960×540, Handy quer 844×390), wo vorher Zelle 2 galt (10 px, kaum lesbar), rollt das Fenster dafür ein Stück. Wischen geht auch über
// dem Blatt (touch-action pan-y), gewählt wird per Klick/Tippen (nicht schon beim Aufsetzen des Fingers).
const cellOf = (CW, CH) => {
  let map = 3;
  try { const mc = document.querySelector("#mapRoot canvas"); if (mc && mc.width) map = Math.round(mc.getBoundingClientRect().width / mc.width) || 3; } catch (e) {}
  const W = Math.max(innerWidth, 320), H = Math.max(innerHeight, 300);
  const byW = Math.floor((W - 60) / CW), fit = Math.min(byW, Math.floor((H * 0.9 - 200) / CH));
  return Math.max(2, Math.min(byW, Math.max(Math.min(map, fit), 3)));
};
const mkCanvas = (host, CW, CH, cell) => {
  const c = document.createElement("canvas"); c.width = CW; c.height = CH; const g = c.getContext("2d"); g.imageSmoothingEnabled = false;
  c.style.cssText = "display:block;margin:0 auto;image-rendering:pixelated;cursor:pointer;touch-action:pan-y;width:" + CW * cell + "px;height:" + CH * cell + "px;box-shadow:0 0 0 3px " + C.frame + ",0 0 0 6px " + C.corkL + ",0 0 0 9px " + C.frame;
  c.dataset.ppPx = "aus"; host.appendChild(c);
  const R = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  const T = (x, y, t, col) => { t = SB(t).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase(); for (let i = 0; i < t.length; i++) { const gl = glyph(t[i]); for (let r = 0; r < 5; r++) for (let k = 0; k < 3; k++) if (gl[r * 3 + k] === "#") R(x + i * 4 + k, y + r, 1, 1, col); } };
  const at = (e) => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * CW, (e.clientY - r.top) / r.height * CH]; };
  const scr = (x, y) => { const r = c.getBoundingClientRect(); return [r.left + (x + 0.5) / CW * r.width, r.top + (y + 0.5) / CH * r.height]; };
  return { c, g, R, T, at, scr };
};
// Knopfzeile und Erklärzeile unter dem Blatt: klebt am unteren Rand des Fensters, wenn es rollen muss (kleine Fenster, O-296), damit
// die Zeile zum angetippten Eintrag zu sehen bleibt; harter Rand oben statt Schatten
const FOOT = (k) => '<div style="position:sticky;bottom:0;background:var(--panel);box-shadow:0 -2px 0 0 var(--edge);margin-top:14px;padding:8px 0 0;'
  + 'display:flex;flex-wrap:wrap;align-items:flex-start;gap:6px 12px"><p id="' + k + 'Bar" style="margin:0;white-space:nowrap"></p>'
  + '<p id="' + k + 'Info" style="min-height:2.6em;margin:0;flex:1 1 260px"></p></div>';
const clip = (t, n) => { t = String(t); return t.length > n ? t.slice(0, n) : t; };
// Haken und Strich als Sprites (keine Glyphen)
const TICK = ["....#", "...#.", "#.#..", ".#..."];

// ── Der Aushang ──
// Zeilen: der stehende Aushang dieser Woche, Rowan „on call“ (ab e1), die Zeilen der Quest (nach Wochentag/Uhrzeit), die Schlusszeile.
function boardRows(s) {
  const out = STANDING.map((r, i) => Object.assign({ key: "std" + i }, r));
  const R = rowsOf(s);
  // Eine neue Woche ersetzt die stehenden Zeilen desselben Tages und Postens (Schlüssel mit „wk_“)
  for (const [k, r] of Object.entries(R)) { const i = out.findIndex(o => o.day === r.day && o.what === r.what && /^std/.test(o.key)); if (i >= 0 && /^wk_/.test(k)) out.splice(i, 1); }
  for (const [k, r] of Object.entries(R)) out.push(Object.assign({ key: k }, r));
  out.sort((a, b) => DAYS.indexOf(a.day) - DAYS.indexOf(b.day) || HM(a.time) - HM(b.time));
  if (E1(s)) out.push({ key: "oncall", day: "ANY", time: "", where: "", what: "ON CALL", who: "ROWAN", col: "teal" });
  return out;
}
const nameOf = (s, w) => w === "ROWAN" ? surname(s) : w;
const CW_B = 228, ROW_H = 8, TOP = 26;
const X = { day: 6, time: 22, where: 46, what: 96, who: 168 };
function board(s) {
  if (!hasDOM) return Promise.resolve(null);
  return new Promise((resolve) => {
    s = cur(s);
    const o = document.getElementById("overlay"); if (!o) return resolve(null);
    const rows = boardRows(s), r0 = peek(s), cl = r0.clash || null, finding = !!cl && !r0.found && !!row(s, cl[0]) && !!row(s, cl[1]);
    const off = !!r0.off;
    const CH_B = TOP + rows.length * ROW_H + (off ? 12 : 0) + 6 + LEGEND.length * 7 + 6;
    const cell = cellOf(CW_B, CH_B);
    o.hidden = false;
    o.innerHTML = '<div style="max-width:min(96vw,' + Math.max(640, CW_B * cell + 52) + 'px);margin:0 auto"><h2>The duty rota</h2>'
      + '<p style="margin:0 0 6px">' + (finding ? "Click a line to read it. Click two lines to hold them side by side." : "Click a line to read it.") + '</p>'
      + '<div id="roCv"></div>' + FOOT('ro') + '</div>';
    const K = mkCanvas(document.getElementById("roCv"), CW_B, CH_B, cell), { R, T } = K;
    const info = (t) => { const el = document.getElementById("roInfo"); if (el) el.innerHTML = SB(t); };
    const st = { sel: [], hover: -1, blink: 0, flash: 0, flashCol: null, done: false };
    const rowY = (i) => TOP + i * ROW_H;
    const draw = () => {
      R(0, 0, CW_B, CH_B, C.cork); for (let y = 0; y < CH_B; y += 5) R(0, y, CW_B, 1, C.corkL);
      R(3, 3, CW_B - 6, CH_B - 6, C.paper); R(3, CH_B - 5, CW_B - 6, 2, C.paperD);
      R((CW_B >> 1) - 3, 1, 6, 4, C.red);                                     // Reißzwecke
      T(6, 7, "DUTY ROTA", C.ink); T(CW_B - 6 - textW("T. FULLINGTON"), 7, "T. FULLINGTON", C.dim);
      T(X.day, 17, "DAY", C.dim); T(X.time, 17, "TIME", C.dim); T(X.where, 17, "WHERE", C.dim); T(X.what, 17, "WHAT", C.dim); T(X.who, 17, "WHO", C.dim);
      R(6, 23, CW_B - 12, 1, C.line);
      rows.forEach((r, i) => {
        const y = rowY(i), selI = st.sel.indexOf(i) >= 0, col = COLS[r.col] || C.ink;
        const bad = st.flash > 0 && selI;
        if (selI || st.hover === i) R(4, y - 1, CW_B - 8, ROW_H - 1, bad ? (st.flash % 2 ? st.flashCol : C.paper) : selI ? (st.blink % 2 ? C.hov : C.paperD) : C.paperD);
        R(4, y, 1, 5, col);
        T(X.day, y, r.day, C.ink); T(X.time, y, r.time, C.ink); T(X.where, y, clip(r.where, 12), C.ink); T(X.what, y, clip(r.what, 17), C.ink);
        if (r.who === "-") R(X.who, y + 2, 7, 1, col); else T(X.who, y, clip(nameOf(s, r.who), 13), col);
        if (r.mark === "done") TICK.forEach((ln, yy) => { for (let k = 0; k < 5; k++) if (ln[k] === "#") R(CW_B - 12 + k, y + yy, 1, 1, C.good); });
        if (r.mark === "half") R(CW_B - 12, y + 2, 5, 1, C.gold);
        if (r.mark === "struck" || r.mark === "gone") R(X.where - 2, y + 2, CW_B - X.where - 8, 1, r.mark === "gone" ? C.red : C.ink);
      });
      let y = TOP + rows.length * ROW_H + 2;
      if (off) { const t = surname(s) + ": OFF DUTY, PERMANENTLY"; R(4, y, 1, 5, C.teal); T(X.day, y, clip(t, 54), C.teal); y += 12; }
      R(6, y, CW_B - 12, 1, C.line); y += 4;
      for (const [k, t] of LEGEND) { R(X.day, y, 5, 5, COLS[k]); R(X.day, y + 4, 5, 1, C.K); T(X.day + 8, y, k.toUpperCase() + ":", C.ink); if (t) T(X.day + 8 + textW(k + ": ") + 1, y, t, C.dim); y += 7; }
    };
    const hit = (x, y) => { if (x < 4 || x > CW_B - 4) return -1; const i = Math.floor((y - TOP + 1) / ROW_H); return i >= 0 && i < rows.length ? i : -1; };
    const say = (r) => { if (!r) return info("");
      const w = r.who === "-" ? "nobody's name: a short line in the same color" : r.who === "ROWAN" ? "you" : r.who === "VOLUNTEERS" ? "volunteers, however many come" : r.who.charAt(0) + r.who.slice(1).toLowerCase();
      if (r.key === "oncall") return info("At the bottom, in teal, a line with no day and no time: ON CALL. And your name.");
      info(esc((r.day === "ANY" ? "" : ({ MON: "Monday", TUE: "Tuesday", WED: "Wednesday", THU: "Thursday", FRI: "Friday", SAT: "Saturday", SUN: "Sunday" }[r.day] + ", " + r.time + ". "))
        + r.where.charAt(0) + r.where.slice(1).toLowerCase() + ": " + r.what.toLowerCase() + ". Who: " + w + "."
        + (r.mark === "done" ? " Ticked." : r.mark === "struck" ? " Struck through, neatly." : r.mark === "gone" ? " Struck through in red." : r.mark === "half" ? " A short gold dash beside it." : ""))); };
    const timer = setInterval(() => { if (st.flash > 0) { st.flash--; if (!st.flash) st.sel = []; draw(); return; } if (!st.sel.length) return; st.blink++; draw(); }, 200);
    const end = (r) => { clearInterval(timer); o.hidden = true; o.innerHTML = ""; if (window.__ppRota) window.__ppRota._live = false; if (r) SV(cur(s)).pending = r; resolve(r); };
    const compare = () => {
      const [a, b] = st.sel.map(i => rows[i]);
      if (cl && ((a.key === cl[0] && b.key === cl[1]) || (a.key === cl[1] && b.key === cl[0]))) {
        snd("reveal", 0.4); st.done = true; st.flash = 0;
        const met = !!((s.flags || {}).met_freddie);
        info(met ? "Wednesday, half past four: CAMARA at the bay and CAMARA at the Campus Store. A quarter of an hour apart at a run, and Freddie only ever runs to water."
          : "Wednesday, half past four: CAMARA at the bay and CAMARA at the Campus Store. A quarter of an hour apart at a run. Whoever Camara is, she can't do both.");
        const bar = document.getElementById("roBar"); bar.innerHTML = "";
        const b2 = document.createElement("button"); b2.type = "button"; b2.textContent = met ? "Freddie can't be in two places" : "Nobody can be in two places"; b2.onclick = () => end({ found: true }); bar.appendChild(b2);
        draw(); return;
      }
      const same = a.who === b.who && a.who !== "-" && a.who !== "VOLUNTEERS", sameT = a.day === b.day && a.time === b.time;
      snd("ui_error", 0.25); st.flash = 6; st.flashCol = C.gray;
      info(sameT && !same ? "Same time, different people, different places. That's what a rota is for." : same && !sameT ? "Same person, different times. That's just a busy week." : "Nothing wrong between those two.");
      draw();
    };
    K.c.onclick = (e) => {
      if (st.done || st.flash) return;
      const [x, y] = K.at(e), i = hit(x, y); if (i < 0) return;
      say(rows[i]); snd("ui_click", 0.25);
      if (!finding) { st.sel = [i]; draw(); return; }
      const j = st.sel.indexOf(i); if (j >= 0) st.sel.splice(j, 1); else st.sel.push(i);
      if (st.sel.length === 2) compare(); else draw();
    };
    K.c.onpointermove = (e) => { const [x, y] = K.at(e), i = hit(x, y); if (i !== st.hover) { st.hover = i; draw(); } };
    K.c.onpointerleave = () => { st.hover = -1; draw(); };
    const bar = document.getElementById("roBar");
    const b = document.createElement("button"); b.type = "button"; b.textContent = "Leave the rota"; b.onclick = () => { snd("discard", 0.25, 0.8); end(null); }; bar.appendChild(b);
    snd("shuffle", 0.25, 1.2); draw(); say(null);
    window.__ppRota = { _live: true, rows: () => rows.map(r => r.key), row: (key) => { const i = rows.findIndex(r => r.key === key); return i < 0 ? null : K.scr(CW_B >> 1, rowY(i) + 2); },
      state: () => ({ sel: st.sel.map(i => rows[i].key), done: st.done, finding }) };
  });
}

// ── Die Umplan-Tafel (Tag 2, nach dem Rohr) ──
const PCOL = { rowan: C.teal, silas: C.violet, baylee: C.orange, tobias: C.red, maisie: C.good, LEAVE: C.gray };
function replanRows(s) {
  const now = s.minutes;
  return TASKS.filter(t => t.d === 2).concat(PIPE).map(t => {
    const st = state(s, t.id), w = who(s, t.id);
    let fixed = null;
    if (st === "done") fixed = "DONE"; else if (st === "left") fixed = "LEFT";
    else if (w && w !== "ROWAN" && w !== "LEAVE" && !PEOPLE[String(w).toLowerCase()]) fixed = w === "NJORD" ? "NJORD: OUT" : w;   // Freiwillige; Hedda steht heute im Wasser
    if (!fixed && HM(winOf(t, "rowan", s)[1]) <= now) fixed = "MISSED";
    return { t, fixed };
  }).sort((a, b) => HM(a.t.from) - HM(b.t.from));
}
const CW_R = 236, RH = 11, RTOP = 22;
function replan(s) {
  if (!hasDOM) return Promise.resolve(null);
  return new Promise((resolve) => {
    s = cur(s);
    const o = document.getElementById("overlay"); if (!o) return resolve(null);
    const rows = replanRows(s), people = ["rowan"].concat(helpers(s)), cols = people.concat(["LEAVE"]);
    // Hedda (NJORD) steht heute im Wasser: ihre Posten sind offen
    for (const r of rows) if (r.fixed === "NJORD: OUT") r.fixed = null;
    const plan = {}; for (const r of rows) if (!r.fixed) plan[r.t.id] = (who(s, r.t.id) === "ROWAN" || !who(s, r.t.id) || who(s, r.t.id) === "NJORD") ? "rowan" : String(who(s, r.t.id)).toLowerCase();
    for (const r of rows) if (!r.fixed && !allowed(r.t.id, plan[r.t.id], s)) plan[r.t.id] = "LEAVE";
    const COLW = 30, CX = CW_R - cols.length * COLW - 4;
    const CH_R = RTOP + rows.length * RH + 14;
    const cell = cellOf(CW_R, CH_R);
    o.hidden = false;
    o.innerHTML = '<div style="max-width:min(96vw,' + Math.max(640, CW_R * cell + 52) + 'px);margin:0 auto"><h2>Thursday, again</h2>'
      + '<p style="margin:0 0 6px">One name on each line. Click a square to give somebody the job. Nobody can be in two places at once; LEAVE means it doesn\'t get done.</p>'
      + '<div id="rpCv"></div>' + FOOT('rp') + '</div>';
    const K = mkCanvas(document.getElementById("rpCv"), CW_R, CH_R, cell), { R, T } = K;
    const info = (t) => { const el = document.getElementById("rpInfo"); if (el) el.innerHTML = SB(t); };
    const st = { blink: 0, hover: null };
    const winFor = (id, w) => winOf(BY[id], w, s).map(HM);
    const clashes = () => { const bad = new Set();
      for (const p of people) { const mineR = rows.filter(r => !r.fixed && plan[r.t.id] === p);
        for (let i = 0; i < mineR.length; i++) for (let j = i + 1; j < mineR.length; j++) { const a = winFor(mineR[i].t.id, p), b = winFor(mineR[j].t.id, p);
          if (a[0] < b[1] && b[0] < a[1]) { bad.add(mineR[i].t.id); bad.add(mineR[j].t.id); } } }
      return bad; };
    const draw = () => {
      const bad = clashes();
      R(0, 0, CW_R, CH_R, C.cork); for (let y = 0; y < CH_R; y += 5) R(0, y, CW_R, 1, C.corkL);
      R(3, 3, CW_R - 6, CH_R - 6, C.paper);
      T(6, 7, "THURSDAY", C.ink);
      cols.forEach((p, k) => { const x = CX + k * COLW, lab = p === "LEAVE" ? "LEAVE" : PEOPLE[p]; T(x + ((COLW - textW(lab)) >> 1), 14, lab, PCOL[p] || C.ink); });
      rows.forEach((r, i) => {
        const y = RTOP + i * RH, t = r.t, a = bad.has(t.id);
        if (a) R(4, y - 2, CW_R - 8, RH - 1, st.blink % 2 ? C.red : C.paperD);
        const w = plan[t.id], tm = winOf(t, w || "rowan", s)[0];
        T(6, y, tm, a && st.blink % 2 ? C.paper : C.ink); T(30, y, clip(t.what, 16), a && st.blink % 2 ? C.paper : C.ink);
        if (r.fixed) { T(CX + 2, y, clip(r.fixed, 24), r.fixed === "DONE" ? C.good : r.fixed === "MISSED" || r.fixed === "LEFT" ? C.red : C.dim); return; }
        cols.forEach((p, k) => { const x = CX + k * COLW + 9, ok = allowed(t.id, p, s), on = w === p, hv = st.hover && st.hover[0] === t.id && st.hover[1] === p;
          R(x - 1, y - 2, 12, 9, hv && ok ? C.hov : C.K);
          if (!ok) { R(x, y - 1, 10, 7, C.paper); for (let q = 0; q < 10; q += 2) R(x + q, y + 2, 1, 1, C.dim); return; }
          R(x, y - 1, 10, 7, on ? (PCOL[p] || C.ink) : C.paper);
          if (on) R(x + 3, y + 1, 4, 3, C.paper); });
      });
    };
    const hit = (x, y) => { const i = Math.floor((y - RTOP + 2) / RH); if (i < 0 || i >= rows.length) return null; const k = Math.floor((x - CX) / COLW); if (k < 0 || k >= cols.length) return null;
      const lx = x - (CX + k * COLW + 9); if (lx < -1 || lx > 11) return null; return [rows[i].t.id, cols[k], i]; };
    const pinB = (() => { const b = document.createElement("button"); b.type = "button"; b.textContent = "Pin it up"; return b; })();
    const sync = () => { const n = clashes().size; pinB.disabled = n > 0;
      if (n) info("<b>" + (n >> 1 || 1) + " clash" + (n > 2 ? "es" : "") + ".</b> Somebody is down for two things at once. The red lines."); };
    const timer = setInterval(() => { if (!clashes().size) return; st.blink++; draw(); }, 400);
    const end = (r) => { clearInterval(timer); o.hidden = true; o.innerHTML = ""; if (window.__ppReplan) window.__ppReplan._live = false; if (r) SV(cur(s)).pending = r; resolve(r); };
    K.c.onclick = (e) => {
      const [x, y] = K.at(e), h = hit(x, y); if (!h) return;
      const r = rows[h[2]]; if (r.fixed) { snd("ui_error", 0.2); return; }
      if (!allowed(h[0], h[1], s)) { snd("ui_error", 0.25); info(esc(BY[h[0]].what + ": " + whyNot(h[0], h[1]).toLowerCase() + ".")); return; }
      plan[h[0]] = h[1]; const was = clashes().size; snd(was ? "ui_error" : "placement", was ? 0.2 : 0.3, 1.05);
      const t = BY[h[0]], w = winOf(t, h[1], s);
      info(esc((h[1] === "LEAVE" ? "Nobody" : h[1] === "rowan" ? "You" : PEOPLE[h[1]].charAt(0) + PEOPLE[h[1]].slice(1).toLowerCase()) + ": " + t.what.toLowerCase() + ", " + w[0] + " to " + w[1] + "."));
      draw(); sync();
    };
    K.c.onpointermove = (e) => { const [x, y] = K.at(e), h = hit(x, y); const k = h ? h[0] + h[1] : null; if (k !== (st.hover ? st.hover[0] + st.hover[1] : null)) { st.hover = h; draw(); } };
    K.c.onpointerleave = () => { st.hover = null; draw(); };
    const bar = document.getElementById("rpBar");
    pinB.onclick = () => { if (clashes().size) { snd("ui_error", 0.25); return; } snd("booster_card_land", 0.4); end({ plan: Object.assign({}, plan) }); };
    bar.appendChild(pinB);
    const rb = document.createElement("button"); rb.type = "button"; rb.textContent = "The rules"; rb.style.marginLeft = "6px";
    rb.onclick = () => { snd("ui_click", 0.25); info("Pipe: Mr. Grieve (not before ten), Baylee or Maisie. Council: only you. Ladder: Mr. Grieve is up it, so not him. Lessons: nine till two, nobody free."); };
    bar.appendChild(rb);
    // Abbrechen: die Liste bleibt, wie sie ist (nichts wird angeheftet; Doppelbelegungen bleiben Rowans Problem)
    const cb = document.createElement("button"); cb.type = "button"; cb.textContent = "Leave the list as it is"; cb.style.marginLeft = "6px";
    cb.onclick = () => { snd("discard", 0.25, 0.8); end(null); };
    bar.appendChild(cb);
    snd("shuffle", 0.3, 1.1); draw(); sync(); if (!clashes().size) info("Click a square to move a job. Then pin it up.");
    window.__ppReplan = { _live: true, rows: () => rows.map(r => r.t.id), cols: () => cols.slice(), plan: () => Object.assign({}, plan), clashes: () => Array.from(clashes()),
      cell: (id, p) => { const i = rows.findIndex(r => r.t.id === id), k = cols.indexOf(p); if (i < 0 || k < 0) return null; return K.scr(CX + k * COLW + 14, RTOP + i * RH + 2); },
      pin: () => pinB.click() };
  });
}
const pinned = (s) => !!peek(cur(s)).pinned;
const pin = () => ({ run: (s) => { const r = SV(s), p = r.pending; r.pending = null; if (!p || !p.plan) return; r.pinned = s.minutes;
  for (const [id, w] of Object.entries(p.plan)) r.plan[id] = w === "rowan" ? "ROWAN" : w === "LEAVE" ? "LEAVE" : w.toUpperCase(); }, _h: ["rota_pin"] });

STORY.rota = {
  ITEM, KEEP, TASKS, PIPE, RULES, BY, win: (s, id) => winText(s, id, who(cur(s), id)),
  put, tick, drop, row: (s, k) => row(cur(s), k), clash, found: (s) => found(s), board, record, offDuty, isOffDuty: (s) => !!peek(cur(s)).off,
  hand, mode: (s) => mode(s), who: (s, id) => who(s, id), mine: (s, id) => mine(s, id), state: (s, id) => state(cur(s), id),
  done: (id, by) => setSt(id, "done", by), miss: (id) => setSt(id, "missed"), leave: (id) => setSt(id, "left"), skip: (id, why) => setSt(id, "void", why),
  burst, burstAt: (s) => burstAt(s), help, helpers: (s) => helpers(s), replan, pin, pinned: (s) => pinned(s),
  figures: (s) => figures(cur(s)), readFigures, back: (s) => back(s), note, setD1, dayOf: (s, d) => dayOf(cur(s), d),
  read, write, logLines, logHas: (s, f) => logHas(s, f), surname: (s) => surname(cur(s)),
  open: () => { try { if (window.PPPockets) window.PPPockets.open("tfolder"); } catch (e) {} }
};

if (!hasDOM) return;
// ═══════════════ Pockets › Folder ═══════════════
let css = false;
const ensureCss = () => {
  if (css) return; css = true;
  const st_ = document.createElement("style");
  st_.textContent = ".ppFold{background:#fff8e8;color:#1a1a2e;padding:8px 10px;box-shadow:0 0 0 2px #a89370,0 0 0 4px #12101f;max-width:640px;margin:0 auto;text-align:left}"
    + ".ppFold h3{margin:8px 0 2px;color:#07aec5;letter-spacing:1px}.ppFold .hd{color:#59606e;font-style:italic;margin:0 0 4px}"
    + ".ppFold table{border-collapse:collapse;width:100%}.ppFold td{padding:1px 4px;vertical-align:top}.ppFold .ok{color:#3b9159}.ppFold .no{color:#c0141c}.ppFold .dim{color:#7f7f7f}"
    + ".ppFold .tabs button{margin:0 4px 4px 0}.ppFold .tabs button.on{box-shadow:0 0 0 2px #07aec5}.ppFold .hand{color:#14285a;margin:2px 0 2px 10px}";
  document.head.appendChild(st_);
};
let page = "list";
const PAGES = [["list", "The list"], ["keys", "Keys"], ["numbers", "Numbers"], ["order", "Order of things"], ["budget", "Budget"], ["back", "Last page"]];
const DN = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const html = () => {
  const s = cur(null); if (!s) return ""; ensureCss();
  const r = peek(s), half = r.mode === "half";
  let h = '<div class="ppFold"><p class="hd">A gray ring binder with colored tabs. On the spine, in label tape: IN CASE.' + (half ? ' He has taken out the pages he gave to other people; the rings are half empty.' : '') + '</p><div class="tabs">';
  for (const [k, l] of PAGES) h += '<button type="button" data-tfp="' + k + '"' + (page === k ? ' class="on"' : '') + '>' + l + '</button>';
  h += '</div>';
  if (page === "list") {
    h += '<h3>Wednesday to Friday</h3><table>';
    for (const t of ALL) {
      if (PIPE.indexOf(t) >= 0 && !r.burst) continue;
      const d = r.d1 ? DN[dow(r.d1 + t.d - 1)].slice(0, 3) : "Day " + t.d, w = (r.plan || {})[t.id] || (PIPE.indexOf(t) >= 0 ? "ROWAN" : null), st_ = (r.st || {})[t.id];
      const ww = !w ? "" : w === "ROWAN" ? "you" : w === "LEAVE" ? "nobody" : w.charAt(0) + w.slice(1).toLowerCase();
      const mark = st_ && st_[0] === "void" ? '<span class="no">' + (st_[1] || "not funded") + '</span>' : st_ ? (st_[0] === "done" ? '<span class="ok">done</span>' : '<span class="no">' + (st_[0] === "left" ? "left" : "not done") + '</span>') : '';
      h += '<tr><td>' + d + '</td><td>' + t.from + '</td><td>' + esc(plain(t.what).charAt(0).toUpperCase() + plain(t.what).slice(1)) + (PIPE.indexOf(t) >= 0 ? ' <span class="dim">(in your hand)</span>' : '') + '</td><td>' + esc(ww) + '</td><td>' + mark + '</td></tr>';
    }
    h += '</table><p class="dim">' + esc(TASKS[2].text) + '</p>';
  } else if (page === "keys") {
    h += '<h3>Keys</h3><p>Chamber: Miss Sterling, or Miss Estévez for the minute book. Boiler cupboard: Mama, on the hook behind the flour. Rare Hall store: the porter. Gym scoreboard: Coach Rox, who will say it is not her clock. Campus Store back door: Ms. Fagundes, who will say it is not her door.</p><p class="dim">Mains stopcock for the row: under the kitchen steps at Mama\'s, red wheel. Righty-tighty. In case.</p>';
  } else if (page === "numbers") {
    h += '<h3>Numbers</h3><p>Mr. Grieve (grounds): the lighthouse before ten; after ten, wherever the noise is. Leave word with Mama; he comes for his bread at ten. Ms. Fagundes (post and parcels): the window at the back of the Campus Store, until five. Mama: the kitchen. Miss Camara: the bay. Home: a mountain exchange, two letters and five figures, written out in full and underlined twice.</p>';
  } else if (page === "order") {
    h += '<h3>The order of things</h3><p>1. Anything that is wet, on fire or bleeding. 2. Anything Mama has asked for. 3. Anything with a time on it. 4. Anything with a name on it. 5. The rest, in the order it came in.</p><p class="dim">Under it, in pencil: "If two things are number one, ask Mama which."</p>';
  } else if (page === "budget") {
    h += '<h3>Commons repairs: figures for council</h3><table><tr><td>Boiler safety valve (the old one weeps)</td><td>140 SC</td></tr><tr><td>Roof felt, Bungalows 3 and 5</td><td>230 SC</td></tr><tr><td>Laundry machine two, replacement</td><td>610 SC</td></tr><tr><td>Total asked</td><td>980 SC</td></tr><tr><td>Left in the repair line this term</td><td>420 SC</td></tr></table>'
      + '<p class="dim">Note to self: lead with the valve; it is the cheapest and it is the one that could hurt somebody. The machine is the one people will argue about. Let them. Miss Adeyemi will ask for receipts: quotes in the back pocket.</p>';
  } else if (page === "back") {
    const L = back(s);
    h += '<h3>The last page</h3><p>The last sheet is folded in half and clipped shut. On the outside, in teal: THINGS I COULD NOT FIX. Under the clip, on the outside of the fold, blank lines.</p>';
    if (L.length) { h += '<p class="dim">In your hand:</p>'; for (const x of L) h += '<p class="hand">' + esc(x) + '</p>'; }
  }
  return SB(h + '</div>');
};
(window.PPPocketsExtra = window.PPPocketsExtra || []).push({ id: "tfolder", label: "Folder", after: "bag",
  show: () => { const s = cur(null); return !!s && ((s.items || {})[ITEM] || 0) > 0; },
  count: () => null,
  html, bind: (o, redraw) => {
    o.querySelectorAll("[data-tfp]").forEach(b => b.onclick = () => { page = b.dataset.tfp; snd("ui_click", 0.25);
      if (page === "budget") { try { const s = cur(null); if (s) { const r = SV(s); if (!r.figures) r.figures = s.day; } } catch (e) {} }
      redraw(); });
  } });

// ═══════════════ Auf der Karte: die zwei Aushänge und der Boiler (rückwirkend immer da) ═══════════════
// Wandobjekte wie das Foto der Ash and Ante (71-q-noor.js): Leinwand mit Bild oben, Fußpunkt auf der Wand (Tiefe hinter den Möbeln).
const SHEET = ["kkkkkkkkkkkk", "kpppprrppppk", "kpCCpppppppk", "kpiiiipiiipk", "kpOOppppOppk", "kpiiipiiiipk", "kpQQpppQQppk", "kpiiiiipiipk", "kpCCppppCCpk", "kpiiipiiiipk", "kp22pp2pp2pk", "kpiiiipiiipk", "kpggpppggppk", "kppppppppppk", "kkkkkkkkkkkk"];
const BOILER = ["....kkkkkk......", "...k333333k.....", "..k34444443k.kk.", "..k3kkkkk43k.k3k", "..k3kHHHk43kk33k", "..k3kHkHk43k33k.", "..k3kkkkk43k3k..", "..k34444443kk...", "..k33333333k....", "..k32222223k....", "..kXxXxXxXx3k...", "..k32222223kk...", "..k34444443kpk..", "..k34444443kpk..", "..k34444443kpk..", "..k33333333kkk..", "..k32222223k....", "..k32222223k....", "..k33333333k....", "...kkkkkkkk.....", "...k.k..k.k....."];
const PAL = { k: "#12101f", p: "#fff8e8", r: "#c0141c", C: "#07aec5", O: "#f87420", Q: "#7e41ba", "2": "#7f7f7f", g: "#f9ac20", i: "#1a1a2e",
  "3": "#535353", "4": "#323232", H: "#ffffff", X: "#ae264c", x: "#710122" };
const paintRows = (c, rows) => { const g = c.getContext("2d"); g.clearRect(0, 0, c.width, c.height);
  rows.forEach((ln, y) => { for (let x = 0; x < ln.length; x++) { const k = ln[x]; if (k === "." || !PAL[k]) continue; g.fillStyle = PAL[k]; g.fillRect(x, y, 1, 1); } }); };
// Lage im Spiel geprüft (Spieltest 15.12.2026): Ratsbüro links neben dem Fenster (Stelle 8/3), Mamas Küche = Bungalow 1 (commons__0) über
// der zweiten Arbeitsplatte (Stelle 12/3) und Boiler links neben der Tür (Stelle 10/14). Wer die Karten umbaut, zieht diese Pixel und die
// Klickstellen in 71-q-teobalt.js (K_ROTA, K_BOILER) sowie die Spots in TASKS mit.
const WALL = [
  { key: "rota_chamber", map: "campus_core__6", px: 124, foot: 40, rows: SHEET },
  { key: "rota_kitchen", map: "commons__0", px: 197, foot: 34, rows: SHEET },
  { key: "commons_boiler", map: "commons__0", px: 168, foot: 238, rows: BOILER }
];
(window.ppWorldPatches = window.ppWorldPatches || []).push((D) => {
  if (!D || !D.maps || !D.names || !D.ometa || D.__teobaltRota) return D;
  D.__teobaltRota = true;
  for (const w of WALL) {
    const M = D.maps[w.map]; if (!M || !Array.isArray(M.objs)) continue;
    const W_ = w.rows[0].length, H_ = w.rows.length;
    const c = document.createElement("canvas"); c.width = W_; c.height = H_; c.setAttribute("data-pp-px", "aus"); paintRows(c, w.rows);
    const i = D.names.length; D.names.push(w.key); D.ometa.push([0, 0, W_, H_, 0, 0, 0, 0, W_ >> 1, null, null, c]);
    M.objs.push([i, w.px, w.foot]);
  }
  return D;
});
})(defineWorld, defineScene);
</script>
