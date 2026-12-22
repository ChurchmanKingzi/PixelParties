<script>/* 96-jobs.js */
// JOB-SYSTEM: Schwarzes Brett am Campus (Raum gate__2, „The Job Board“) und Aushang am Markt (Karte market, Stelle town_notices).
// Spielgestalter 6.12.2026: „die allermeisten Mini-Quests im Dorf eignen sich eher als Jobs fürs Schwarze Brett“, und „JEDE Miniquest
// und Aufgabe am Schwarzen Brett soll IMMER auch mindestens eine appropriate Karte einbringen“. Bibel: places.PLACES.job_board (gelb =
// Campus, grün = Stadt, rot = Ärger; „new slips go up Monday mornings“), curriculum.JOBS (die zehn Campus-Jobs).
// Inhalte: diese Datei (die zehn Campus-Jobs der Bibel) und 96-jobs_b.js (Stadt-Jobs, Sonderjobs, rote Zettel). Der Unterstrich im
// Dateinamen ist Absicht: „96-jobs_b.js“ sortiert NACH „96-jobs.js“ („96-jobs-b.js“ käme davor, die Dateien laden alphabetisch).
//
// ABLAUF: Brett lesen (Stelle „The cork wall“ in gate__2, 08–18 Uhr wie die Tür; Stadt: „The town notice board“ am Markt, 06–22 Uhr)
//   → Farbe wählen → Zettel lesen → „Tear off a tab“ (= Job angenommen; steht dann in Pockets › Jobs mit Ort, Zeit, Lohn, Stand)
//   → am Einsatzort erscheint während der Arbeitszeit eine Stelle (blinkendes Karo) → Szene mit Zeitkosten → Lohn: SC + IMMER
//   mindestens eine thematische Karte (STORY.reward.card, 95-rewards.js) + ggf. Zuneigung/Flags.
//   EINMAL-REGEL (Spielgestalter 6.12.2026: „einmal erledigte Stadt-Quests nicht wiederholen … deutlich tieferer Fundus an Quests“):
//   Jeder Auftrag und jede Miniquest ist nach dem Erledigen FÜR IMMER weg (J.posted: !J.isDone). Mehrteilige Aufträge (Stufen über
//   J.STAGE, z. B. Mühlenteil, Vogelscheuchen) bleiben in Rowans Tasche, bis sie abgeschlossen sind, und sind dann ebenfalls weg.
//   AUSNAHME NUR ECHTE BEZAHLTE ARBEITSSCHICHTEN (shift: true; repeat ist gleichbedeutend und wird zu shift): Thekendienst, Gläser
//   spülen, Pakete austragen, Orgelbalg, Netze, Campus-Schichten aus curriculum.JOBS … Sie hängen jeden Montag neu (ein abgerissener
//   Abschnitt gilt sieben Tage), stehen auf dem Zettel und in Pockets sichtbar als „SHIFT · …“ und zahlen jedes Mal SC plus zwei
//   Commons als Zugabe (Spielgestalter 6.12.2026: „nur Commons, und immer verschiedene“ — STORY.reward.distinct über
//   s.vars.shift_commons, keine Karte kommt zweimal, über alle Schichten hinweg). Die thematische Karte und alle give-Extras gibt es
//   NUR bei der ersten Erledigung (J.PAY: J.n(s, id) war 0 vor dem Abschluss). Szenen sagen ihre Lohnzeile über
//   J.PAYLINE(id, sprecher, ersteZeile, spätereZeile), damit ab der zweiten Schicht keine besondere Karte versprochen wird.
//   Schichten (Stand Runde 7): kitchen, card_shop, grounds, bar, spa, lifeguard, stream_crew, playtest, ferry, orderly (diese Datei),
//   bellows, nets, parcels, draft_floor, pawn_sort (96-jobs_b.js). Außerhalb des Bretts: Kellnern bei Rosalind (94-town-d.js, ros_work)
//   und der Kartenclub bei Dorrit (96-church.js, tut_session) folgen derselben Regel (Karte nur beim ersten Mal).
//   Neue Einmal-Aufträge: 96-jobs_b.js (Sonderjobs), 96-jobs_c.js (Stadt, Präfix c_), 96-jobs_d.js (Hafen/Außenkarten, Präfix d_).
//   „First come, first paid“ (Tavita): Zettel mit rush verschwinden ab Donnerstag manchmal (alle Abschnitte weg, deterministisch je Woche).
//   VERFALL (Spielgestalter 7.12.2026: „Jobs sollten 3 Wochen halten und dann verfallen“): Ein Einmal-Zettel hängt LIFE = 21 Tage ab
//   dem Tag, an dem er zum ersten Mal am Brett hing (S.jobs.p, gestempelt beim Kartenaufbau und beim Lesen des Bretts), danach ist er
//   für immer weg. Ein abgerissener Abschnitt gilt ebenfalls 21 Tage ab dem Abreißen; ist der Auftrag schon angefangen (Stufe > 0),
//   verfällt er nicht mehr. Ausgenommen: Schichten (eigene 7-Tage-Regel), rote Lesezettel, readScene/activeIf-Jobs, Jobs mit until
//   oder noExpire: true. Pockets zeigt die Resttage; abgelaufene Abschnitte stehen dort unter „LAPSED“.
//
// API (andere Dateien dürfen Jobs ergänzen; Aufruf beim Laden):
//   STORY.jobs.add({ id, color: "yellow"|"green"|"red", title, slip, by, place, hours, pay, cards: [Kartennamen], table: "JOB", give: [R.give-Einträge],
//     shift (= repeat; nur echte Schichten, siehe EINMAL-REGEL), rush, from, until, need(s), needText, up(s), site: [{ map, tx, ty, lid?, label, when(s), scene, stage? }] | sites(s),
//     scene, board: "campus"|"town"|"both", read (nur lesbar), readScene (eigene Szene statt Zettel), onRead, status(s),
//     activeIf(s), doneIf(s) })
//     · site[i].stage: Stelle nur in dieser Stufe (J.stage); site[i].scene sonst job.scene. sites(s) liefert Stellen zur Laufzeit.
//     · Lädt eine Datei VOR dieser: (STORY.jobsQ = STORY.jobsQ || []).push(spec) — wird hier nachgetragen.
//   Schritte für Szenen: STORY.jobs.PAY(id, o) (Liste: erledigt + SC + Karte + give; o.pay, o.cards, o.table, o.give, o.extra; bei shift Karte
//     und give nur beim ersten Mal, dazu jedes Mal zwei verschiedene Commons), J.PAYLINE(id, sprecher, erste, spätere) (Lohnzeile je nach erster/späterer Schicht), STORY.jobs.STAGE(id, n),
//     STORY.jobs.TAKE(id) (Job ohne Brett geben). Lesen: J.n(s, id) erledigt-Zahl, J.stage(s, id), J.active(s, id), J.isDone(s, id).
//   FERNHANDEL-HAKEN (Agent „Post“): STORY.jobs.board.extra.push((s, where) => [ { id, title, text, color?, steps? | scene?, hint? } ])
//     where = "campus" | "town". Die Angebote erscheinen am Brett in der eigenen Gruppe „Trade offers“ (Zettel in Weiß, wenn keine
//     Farbe angegeben). steps/scene laufen beim Wählen; danach geht es zurück an die Zettelwand.
//   Pockets-Reiter „Jobs“: window.PPJobs.html()/count() (Einhängung in trinkets-ui.js).
//
// ZUSTAND: S.jobs = { t: { id: Tag angenommen }, d: { id: Anzahl erledigt }, w: { id: Woche der letzten Erledigung }, st: { id: Stufe },
//   p: { id: Tag, an dem der Zettel zuerst aushing } } (VERFALL).
// FLAGS: jb_seen (Brett einmal gelesen), job_<id>_read (rote Zettel, nur lesbar), job_umb_card (Karte zum Lampenöl-Zettel, s. unten).
// GEGENSTÄNDE (sprites-items.js): Bell Tower Key, Mill Bearing, Bundle of Offcuts, Moth-Eaten Tailcoat, Post Parcels, Blue Deck Box.
// DER GELBE ZETTEL AUS ARC 1 (57-arc1-rope.js, umb_slip „LAMP OIL & LENS“) hängt hier mit: am Brett als gelber Zettel (spielt
//   umb_slip), in Pockets › Jobs, solange umb_lamp_slip und nicht umb_lamp_done. Weil jeder Brett-Job eine Karte bringt, liegt nach
//   umb_lamp_done eine Karte in Mr. Grieves Münzen (Ereignis job_umb_card); 57-arc1-rope.js bleibt unverändert.
(function (world, scene) {
const W = STORY.world, L = W.locations;
const HM = (t) => { const p = String(t).split(":"); return (+p[0]) * 60 + (+p[1] || 0); };
const DOW = (s) => ((s.day - 1) % 7 + 7) % 7;                         // 0 = Montag (Tag 1 ist ein Montag)
const WK = (s) => Math.floor((s.day - 1) / 7);
const IN = (a, b) => (s) => s.minutes >= HM(a) && s.minutes < HM(b);
const ON = (...d) => (s) => d.indexOf(DOW(s)) >= 0;
const AND = (...f) => (s) => f.every(g => g(s)), OR = (...f) => (s) => f.some(g => g(s));
const ALIAS = (id) => (typeof DATA !== "undefined" && DATA.alias && DATA.alias[id]) || undefined;
const N = (text) => ({ text }), SAY = (id, text) => ({ say: id, text, alias: ALIAS(id) }), ME = (text) => ({ say: "rowan", text });
const F = (k) => (s) => !!(s.flags || {})[k], NF = (k) => (s) => !(s.flags || {})[k];
const hash = (str) => { let h = 7; for (let i = 0; i < str.length; i++) h = (Math.imul(h, 31) + str.charCodeAt(i)) >>> 0; return h; };
const lidOk = (lid) => (lid && L[lid] ? lid : undefined);

const DEF = {}, ORDER = [];
const prev = STORY.jobs || {};
const J = STORY.jobs = Object.assign(prev, { DEF, ORDER, DOW, WK, IN, ON, AND, OR, HM, hash });
J.board = prev.board || {}; J.board.extra = J.board.extra || [];

// ── Zustand ──
const RO = { t: {}, d: {}, w: {}, st: {}, p: {} };
const LIFE = 21;                                                        // VERFALL: drei Wochen
const ro = (s) => (s && s.jobs) || RO;
const rw = (s) => { s.jobs = s.jobs || {}; for (const k of ["t", "d", "w", "st", "p"]) s.jobs[k] = s.jobs[k] || {}; return s.jobs; };
J.n = (s, id) => (ro(s).d || {})[id] || 0;
J.stage = (s, id) => (ro(s).st || {})[id] || 0;
J.takenOn = (s, id) => (ro(s).t || {})[id];
J.active = (s, id) => {
  const j = DEF[id]; if (!j || !s) return false;
  if (j.activeIf) { try { return !!j.activeIf(s); } catch (e) { return false; } }
  const t = J.takenOn(s, id); if (t == null) return false;
  if (j.repeat) return s.day - t < 7;                                  // ein Abschnitt eines Wochen-Zettels gilt sieben Tage
  return !J.lapsed(s, id);
};
// VERFALL
J.LIFE = LIFE;
J.expires = (j) => !!j && !j.repeat && !j.read && !j.readScene && !j.activeIf && !j.until && !j.noExpire;
J.lapsed = (s, id) => { const j = DEF[id], t = J.takenOn(s, id); return J.expires(j) && t != null && !J.stage(s, id) && s.day - t >= LIFE; };
J.tabLeft = (s, id) => { const j = DEF[id], t = J.takenOn(s, id); return J.expires(j) && t != null && !J.stage(s, id) ? LIFE - (s.day - t) : null; };
J.postedOn = (s, id) => (ro(s).p || {})[id];
J.doneWeek = (s, id) => (ro(s).w || {})[id] === WK(s);
J.isDone = (s, id) => { const j = DEF[id]; if (j && j.doneIf) { try { return !!j.doneIf(s); } catch (e) { return false; } } return J.n(s, id) > 0; };
J.take = (s, id) => { const j = rw(s); j.t[id] = s.day; j.st[id] = 0; };
J.setStage = (s, id, n) => { rw(s).st[id] = n; };
J.finish = (s, id) => { const j = rw(s); delete j.t[id]; delete j.st[id]; j.d[id] = (j.d[id] || 0) + 1; j.w[id] = WK(s); };
J.drop = (s, id) => { const j = rw(s); delete j.t[id]; delete j.st[id]; };

// ── Jobs eintragen ──
const BOARD_OF = { yellow: "campus", green: "both", red: "both" };
J.add = (spec) => {
  if (!spec || !spec.id) return null;
  const j = Object.assign({ color: "yellow", pay: 0, cards: [], table: "JOB", from: 2, repeat: false, site: [] }, spec);
  j.shift = j.repeat = !!(j.shift || j.repeat);                         // EINMAL-REGEL: nur Schichten kommen wieder
  j.board = j.board || BOARD_OF[j.color] || "both";
  if (!DEF[j.id]) ORDER.push(j.id);
  DEF[j.id] = j; return j;
};
// Schritte für Szenen
// Schicht: Karte und give nur bei der ersten Erledigung (nach J.finish ist J.n dann 1); Einmal-Aufträge zahlen ohnehin nur einmal.
const FIRSTPAY = (id) => (s) => { const j = DEF[id] || {}; return !j.shift || J.n(s, id) <= 1; };
const SHIFT_COMMONS = 2;                                                // Schicht-Zugabe: jedes Mal zwei Commons, nie dieselben (95-rewards.js distinct)
const gate = (st, f) => Object.assign({}, st, { when: st.when ? (s) => f(s) && !!st.when(s) : f });
J.PAY = (id, o) => { o = o || {}; const j = DEF[id] || {}; const pay = o.pay != null ? o.pay : j.pay; const first = FIRSTPAY(id);
  return [{ run: (s) => J.finish(s, id) }, ...(pay ? [{ coins: pay }] : []),
    gate(STORY.reward.card(o.cards || j.cards, { table: o.table || j.table || "JOB", from: o.from || j.by }), first),
    ...((o.give || j.give) ? STORY.reward.give(o.give || j.give, { from: o.from || j.by }).map(st => gate(st, first)) : []),
    ...(j.shift ? [Object.assign(STORY.reward.distinct(SHIFT_COMMONS, "shift_commons", "common"), { from: o.from || j.by })] : []), ...(o.extra || [])]; };   // give: weitere Belohnungen (95-rewards.js R.give)
// Lohnzeile vor J.PAY: erste Erledigung (mit Karte) oder spätere Schicht (nur SC)
J.PAYLINE = (id, who, first, again) => [
  { when: (s) => J.n(s, id) === 0, say: who, alias: ALIAS(who), text: first },
  { when: (s) => J.n(s, id) > 0, say: who, alias: ALIAS(who), text: again }];
J.STAGE = (id, n) => ({ run: (s) => J.setStage(s, id, n) });
J.TAKE = (id) => ({ run: (s) => J.take(s, id) });

// ── Brett: welche Zettel hängen ──
const okFn = (f, s, d) => { if (!f) return d; try { return !!f(s); } catch (e) { return false; } };
J.posted = (s, j) => {
  if (!s || s.day < 2 || s.day < (j.from || 2) || (j.until && s.day > j.until)) return false;
  if (!okFn(j.up, s, true)) return false;
  if (j.read) return true;
  if (j.readScene) return true;                                          // fremde Szene (umb_slip): up entscheidet allein
  if (J.takenOn(s, j.id) != null && (J.active(s, j.id) || J.lapsed(s, j.id))) return false;   // Abschnitt in der Tasche oder verfallen
  if (j.repeat) return !J.doneWeek(s, j.id) && !(j.limit && J.n(s, j.id) >= j.limit);
  if (J.isDone(s, j.id)) return false;
  if (!J.expires(j)) return true;
  const p = J.postedOn(s, j.id);                                         // VERFALL: erster Aushang wird gestempelt
  if (p == null) { if (s.jobs || s === cur()) rw(s).p[j.id] = s.day; return true; }
  return s.day - p < LIFE;
};
// Verfall stempeln, auch wenn Rowan das Brett nicht liest (einmal je Tag beim Kartenaufbau, siehe Stellen)
let stampDay = -1;
J.stamp = (s) => { if (!s || s.day < 2 || stampDay === s.day) return; stampDay = s.day; try { J.slips(s, "campus"); J.slips(s, "town"); } catch (e) { console.error("[Jobs] Stempeln warf:", e); } };
J.gone = (s, j) => !!j.rush && DOW(s) >= 3 && hash(j.id + ":" + WK(s)) % 3 === 0;
const onBoard = (j, where) => j.board === "both" || j.board === where;
J.slips = (s, where) => ORDER.map(id => DEF[id]).filter(j => onBoard(j, where) && J.posted(s, j));

const COLORS = [
  ["yellow", "The yellow slips", "campus jobs"],
  ["green", "The green slips", "town jobs"],
  ["red", "The red slips", "somebody's in trouble"],
];
const SC = (n) => n + " SC";
const slipLine = (j) => (j.shift ? "SHIFT · " : "") + j.title + (j.pay ? " · " + SC(j.pay) : "");
const SHIFT_NOTE = "Stamped across the top in red: SHIFT · WEEKLY. Paid every time you work it, with a couple of spare common cards thrown in each time. The special card is a one-off, for your first shift.";
const need = (j) => (s) => okFn(j.need, s, true);
// Einen Zettel lesen und abreißen
const readSlip = (j, back) => {
  if (j.readScene) return { text: slipLine(j), hint: j.color.charAt(0).toUpperCase() + j.color.slice(1), steps: [{ scene: j.readScene }], goto: back };
  const take = [
    { run: (s) => J.take(s, j.id) },
    N(j.tabText || "You tear off a tab and put it in your pocket. The slip stays up with one tab fewer."),
    ...(j.onTake || []),
    N("Where: " + j.place + ". When: " + j.hours + "."),
    { time: 1 }
  ];
  return { text: slipLine(j), hint: j.color.charAt(0).toUpperCase() + j.color.slice(1), steps: [
    N(typeof j.slip === "function" ? j.slip : (j.slip || j.title)),
    ...(j.shift ? [N(SHIFT_NOTE)] : []),
    ...(j.read ? [{ flag: "job_" + j.id + "_read" }, ...(j.onRead || [])] : []),
    { when: (s) => !j.read && J.gone(s, j), text: "Every tab has been torn off already. Somebody was up earlier than me." },
    { when: (s) => !j.read && !J.gone(s, j) && !need(j)(s), text: j.needText || "It isn't a job I could do yet." },
    { when: (s) => !j.read && !J.gone(s, j) && need(j)(s), choice: [
      { text: "Tear off a tab.", steps: take },
      { text: "Leave it for somebody else." }
    ] },
    { time: 1 }
  ], goto: back };
};
// Fernhandel und andere Zusätze (STORY.jobs.board.extra)
const extras = (s, where) => { const out = []; for (const f of J.board.extra) { try { out.push(...(f(s, where) || [])); } catch (e) { console.error("[Jobs] board.extra warf:", e); } } return out; };
const extraOpt = (x, back) => ({ text: x.title || "A white card", hint: x.hint || "Trade", steps: [...(x.text ? [N(x.text)] : []), ...(x.steps || []), ...(x.scene ? [{ scene: x.scene }] : [])], goto: back });
const cur = () => (typeof S !== "undefined" && S ? S : null);
// Zettelwand: dynamische Auswahl (wird bei jedem Anzeigen neu gebaut)
const menuStep = (where) => ({ prompt: where === "town" ? "The notice board:" : "The cork wall:", get choice() {
  const s = cur(), opts = [];
  if (s) {
    for (const [c, label, what] of COLORS) {
      const list = J.slips(s, where).filter(j => j.color === c); if (!list.length) continue;
      opts.push({ text: label + " (" + what + "): " + list.length, steps: [
        { label: "g" },
        { prompt: label + ":", get choice() { const s2 = cur(); return (s2 ? J.slips(s2, where).filter(j => j.color === c) : []).map(j => readSlip(j, "g")).concat([{ text: "Back to the board." }]); } }
      ], goto: "menu" });
    }
    const ex = extras(s, where);
    if (ex.length) opts.push({ text: "Trade offers: " + ex.length, steps: [
      { label: "g" },
      { prompt: "Trade offers:", get choice() { const s2 = cur(); return (s2 ? extras(s2, where) : []).map(x => extraOpt(x, "g")).concat([{ text: "Back to the board." }]); } }
    ], goto: "menu" });
  }
  opts.push({ text: "Step back from the board." });
  return opts;
} });
const boardIntro = (where) => (s) => {
  const list = J.slips(s, where), by = { yellow: 0, green: 0, red: 0 }; for (const j of list) by[j.color] = (by[j.color] || 0) + 1;
  const part = [];
  if (by.yellow) part.push(WORDS(by.yellow) + " yellow"); if (by.green) part.push(WORDS(by.green) + " green"); if (by.red) part.push(WORDS(by.red) + " red");
  const fresh = DOW(s) === 0 ? " The pins are still shiny; the slips went up this morning." : "";
  if (where === "town") return (part.length ? "The town notice board by the Town Hall steps: lost cats, a choir rota, and among them " + part.join(", ") + " slip" + (list.length === 1 ? "" : "s") + " with tear-off tabs." : "The town notice board by the Town Hall steps: lost cats, a choir rota, nothing with tabs on it this week.") + fresh;
  return (part.length ? "The cork wall is bristling with paper: " + part.join(", ") + " slip" + (list.length === 1 ? "" : "s") + " with tabs this week, and the official glass cases beside them." : "The cork wall is bare between the glass cases. Whatever was up this week, somebody else has it.") + fresh;
};
scene("jobs_board", { free: true, steps: [
  { text: boardIntro("campus") },
  { when: NF("jb_seen"), text: "Yellow for campus jobs, green for town, red for trouble. A pencil on a string has been chewed by a decade of students doing sums." },
  { flag: "jb_seen" },
  { label: "menu" },
  menuStep("campus"),
  { time: 2 }
] });
scene("jobs_town", { free: true, steps: [
  { text: boardIntro("town") },
  { label: "menu" },
  menuStep("town"),
  { time: 2 }
] });

// ── Stellen auf der Karte: die Bretter und die Einsatzorte angenommener Jobs ──
if (typeof window !== "undefined") {
  window.ppSpotProviders = window.ppSpotProviders || [];
  window.ppSpotProviders.push(() => {
    const s = cur(); if (!s || s.day < 2) return [];
    J.stamp(s);
    const out = [];
    if (IN("08:00", "18:00")(s)) out.push({ id: "job_board:jobs_board", label: "The cork wall: this week's slips", map: "gate__2", tx: 8, ty: 3, lid: "job_board", action: { id: "jobs_board", scene: "jobs_board" } });
    if (IN("06:00", "22:00")(s)) out.push({ id: "market:jobs_town", label: "The town notice board", map: "market", tx: 31, ty: 22, lid: lidOk("w_market"), action: { id: "jobs_town", scene: "jobs_town" } });
    for (const id of ORDER) {
      const j = DEF[id]; if (j.read || j.readScene || !J.active(s, id)) continue;
      let list = j.site || [];
      if (j.sites) { try { list = list.concat(j.sites(s) || []); } catch (e) { console.error("[Jobs] sites warf:", e); } }
      list.forEach((p, i) => {
        if (p.stage != null && p.stage !== J.stage(s, id)) return;
        if (!okFn(p.when, s, true)) return;
        const sc = p.scene || j.scene; if (!sc) return;
        out.push({ id: "job:" + id + ":" + (p.key || i), label: p.label, map: p.map, tx: p.tx, ty: p.ty, lid: lidOk(p.lid), action: { id: "job_" + id + "_" + (p.key || i), scene: sc } });
      });
    }
    return out;
  });
}

// ── Pockets › Jobs (Einhängung in trinkets-ui.js) ──
const esc_ = (x) => String(x == null ? "" : x).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;" }[c]));
const CHIP = { yellow: "#fad54a", green: "#5bbd7e", red: "#fe7476", white: "#f1e5fa" };   // Palettenfarben (PPSPR.COL E, N, R, W)
const chip = (c) => '<span style="display:inline-block;width:10px;height:12px;margin-right:6px;vertical-align:middle;background:' + (CHIP[c] || CHIP.white) + ';box-shadow:0 0 0 2px #08060c"></span>';
const nameOf = (id) => { try { return (typeof shownName === "function" && (S.flags || {})["met_" + id] ? shownName(id) : null) || (DATA.alias && DATA.alias[id]) || (W.cast[id] && W.cast[id].name) || id; } catch (e) { return id; } };
window.PPJobs = {
  list: (s) => ORDER.map(id => DEF[id]).filter(j => !j.read && J.active(s, j.id)),
  count: () => { const s = cur(); return s ? window.PPJobs.list(s).length : 0; },
  html: () => {
    const s = cur(); if (!s) return "";
    const act = window.PPJobs.list(s);
    let h = '<div class="hh">SLIPS IN YOUR POCKET</div>';
    if (!act.length) h += '<div class="note">No job slips on you. The cork wall at the Job Board (by the Campus Store) and the town notice board on Market Square put up new ones every Monday.</div>';
    for (const j of act) {
      let st = ""; try { st = j.status ? j.status(s) : ""; } catch (e) {}
      const t = J.takenOn(s, j.id), left = j.repeat && t != null ? 7 - (s.day - t) : J.tabLeft(s, j.id);
      h += '<div class="pk-det" style="display:block">' + chip(j.color) + '<b>' + (j.shift ? 'SHIFT · ' : '') + esc_(j.title) + '</b>' + (j.pay ? ' <span style="color:var(--gold)">· ' + j.pay + ' SC</span>' : '') +
        '<br>' + esc_(j.place) + ' · ' + esc_(j.hours) + (j.by ? '<br><span class="note">Posted by ' + esc_(nameOf(j.by)) + '</span>' : '') +
        (st ? '<br><i>' + esc_(st) + '</i>' : '') + (left != null ? '<br><span class="note">' + (j.repeat ? 'This week\'s tab: ' : 'Tab good for: ') + (left <= 1 ? 'last day' : left + ' days left') + '</span>' : '') + '</div>';
    }
    const lap = ORDER.map(id => DEF[id]).filter(j => J.lapsed(s, j.id) && !J.isDone(s, j.id));
    if (lap.length) h += '<div class="hh">LAPSED</div><div class="note">Tabs older than three weeks. Whoever posted them found somebody else.</div>' + lap.map(j => '<div class="pk-row">' + chip(j.color) + '<span>' + esc_(j.title) + '</span></div>').join('');
    const done = ORDER.map(id => DEF[id]).filter(j => !j.read && J.n(s, j.id) > 0);
    if (done.length) h += '<div class="hh">DONE SO FAR</div>' + done.map(j => '<div class="pk-row"><span class="n">' + J.n(s, j.id) + '</span>' + chip(j.color) + '<span>' + (j.shift ? 'SHIFT · ' : '') + esc_(j.title) + '</span></div>').join('');
    return h;
  }
};

// ── Der gelbe Zettel aus Arc 1 (57-arc1-rope.js) ──
J.add({ id: "umb_lamp", color: "yellow", title: "LAMP OIL & LENS", by: "silas", pay: 12, place: "Mulligan Point Light", hours: "afternoons, 4–6 PM",
  from: 8, readScene: "umb_slip", up: (s) => s.day >= 8 && !(s.flags || {}).umb_lamp_slip,
  activeIf: (s) => !!(s.flags || {}).umb_lamp_slip && !(s.flags || {}).umb_lamp_done, doneIf: F("umb_lamp_done"),
  status: () => "Show Mr. Grieve the tab at the foot of the lighthouse.",
  cards: ["Arcane Lamp", "Pillar of Light", "Alluring Light", "At the Source of the Light"] });
scene("job_umb_card", { steps: [
  N("Counting out Mr. Grieve's coins, you find they came folded inside something: an old card, soft at the corners, with a smear of paraffin across the back."),
  { think: "He never said. Not his business, I suppose." },
  STORY.reward.card(["Arcane Lamp", "Pillar of Light", "Alluring Light", "At the Source of the Light"], { table: "JOB", from: "silas" }),
  { flag: "job_umb_card" }
] });
W.events.push({ id: "job_umb_card", scene: "job_umb_card", from: "07:00", to: "22:00", when: (s) => !!(s.flags || {}).umb_lamp_done && !(s.flags || {}).job_umb_card });

// ═══════════════ DIE ZEHN CAMPUS-JOBS DER BIBEL (curriculum.JOBS; Lohn und Schichten von dort) ═══════════════
// Schichtzeiten: Morning 06:30–10:00, Midday 11:30–14:00, Afternoon 14:00–18:00, Evening 18:00–22:00, Night 22:00–23:30.
// Jede Schicht kostet zwei bis drei Stunden. Abwechslung über VARS: die Fassungen aus `first` (Vorfälle, Wahlen) kommen je EINMAL der
// Reihe nach, danach laufen die kurzen, ereignislosen aus `later` im Kreis (ohne `later`: `first` im Kreis).
const VARS = (id, first, later) => {
  const out = [], n = first.length, m = (later || []).length, list = first.concat(later || []);
  const at = (k) => k < n || !m ? k % n : n + (k - n) % m;
  list.forEach((steps, i) => { out.push({ when: (s) => at(J.n(s, id)) === i, jump: "v" + i }); });
  list.forEach((steps, i) => { out.push({ label: "v" + i }, ...steps, { jump: "vend" }); });
  out.push({ label: "vend" });
  return out;
};
J.VARS = VARS;
const AFF1 = (id, why) => AFF(id, 1, why);

// 1 · Küche bei Mama Odalys
J.add({ id: "kitchen", color: "yellow", title: "KITCHEN SHIFT AT MAMA'S", by: "odalys", pay: 20, shift: true, rush: true,
  place: "Mama's kitchen, Bungalow 1 on the Commons row", hours: "mornings 6:30–9:30 or evenings 5–8 PM",
  slip: "KITCHEN HANDS WANTED · BREAKFAST OR SUPPER · TURN UP BEFORE THE MEAL, NOT DURING IT · 20 SC AND A PLATE · COMMONS ONLY. Underneath, in another hand: \"she means it about the plate.\"",
  cards: ["Grand Feast", "Tea", "Coffee", "Juice", "Cute Cheese", "Golden Apple", "Festive Werz"],
  site: [{ map: "commons__0", tx: 7, ty: 6, lid: "commons_kitchen", label: "Tie on an apron (kitchen shift)", when: OR(IN("06:30", "09:30"), IN("17:00", "20:00")) }],
  scene: "job_kitchen", status: () => "Turn up at Mama's kitchen before breakfast or supper." });
scene("job_kitchen", { steps: [
  { when: (s) => s.minutes < 720, text: "Mama Odalys throws an apron at you before you are through the door, and a knife after it, handle first." },
  { when: (s) => s.minutes >= 720, text: "Mama Odalys is already singing over three pots at once. She points at an apron on the hook without missing a line." },
  ...VARS("kitchen", [
    [SAY("odalys", "\"Onions. All of them. You cry, you keep chopping; crying is free, my onions are not.\""),
     N("You chop. She sings boleros at the stove and, between verses, tells you about the row as if she were reading it off a menu: who is eating less, who is eating everybody else's, who lost a duel and came back for thirds."),
     SAY("odalys", "\"You want to know a player? Watch the plate. A good loser cleans it. A bad loser pushes the beans around like they did it.\""),
     { choice: [
       { text: "\"What does a good winner do?\"", steps: [ME("\"What does a good winner do?\""), SAY("odalys", "\"Washes up, mijo. Nobody does. That is why I am always in the kitchen.\""), AFF1("odalys", "asked the right question")] },
       { text: "Keep chopping.", steps: [N("You keep chopping. She approves of this more than of anything you could have said.")] }
     ] }],
    [SAY("odalys", "\"Rush hour. You are on plates. Two arepas each, and I will know.\""),
     N("The line comes through like a tide: rows of First-Years in collars of every color, all of them convinced they deserve the crispy ones."),
     N("Near the end two people reach for the last arepa at the same moment, and both look at you as if you were the judge."),
     { choice: [
       { text: "\"Cut for it.\" Fan out your own deck.", steps: [ME("\"Cut for it.\""), N("You fan out your deck. High card wins the arepa. The loser takes it better than you expected, because the whole line was watching."), SAY("odalys", "\"Eh! A card table in my kitchen.\" She does not sound angry. \"Clever. Next time cut faster; the eggs are getting cold.\""), AFF1("odalys", "settled it with a cut")] },
       { text: "Split it down the middle.", steps: [N("You split it with the bread knife. Nobody is happy, which Mama says is how you know it was fair.")] }
     ] }],
    [SAY("odalys", "\"Today you learn sofrito. You will thank me in ten years, from some kitchen far away, when you are lonely.\""),
     N("Garlic, peppers, onion, a slow fire. She talks while she stirs, mostly about her son, a little about the island before the Academy built the road, and once, briefly, about a card she lost in a bet in the year she arrived."),
     SAY("odalys", "\"Grand Feast. My first rare. I bet it on a hand I could not lose, against a fisherman who could not play.\" A pause. \"He could play.\""),
     { choice: [
       { text: "\"Do you still play?\"", steps: [ME("\"Do you still play?\""), SAY("odalys", "\"I play every day. This is the long game, mijo.\" She taps the pot. \"Everybody comes back to the table.\""), AFF1("odalys", "asked about her game")] },
       { text: "Laugh, and keep stirring.", steps: [N("You laugh. She laughs louder, and the pot does not catch.")] }
     ] }]
  ], [
    [N("Potatoes this time. You peel, she sings, and somewhere in the third bolero you notice that you are peeling in time."),
     SAY("odalys", "\"Thinner, mijo. I want the potato. You are giving me the peel and keeping the potato.\"")],
    [N("You set out plates, clear plates, wash plates. The line is very loud, and then, all at once, it is sitting down and chewing."),
     SAY("odalys", "\"Listen.\" She holds up the spoon. \"That. That is the sound I cook for.\"")],
    [N("She leaves you alone with the sofrito, turns her back, and does not look around once. You can tell from her shoulders that she is listening to the pan."),
     SAY("odalys", "\"Now the peppers.\" You already have them in your hand. She sings the next line a little louder.")]
  ]),
  { time: 150 },
  N("By the end of it your hands smell of garlic and your apron has a history. Mama fills a plate for you and stands over you until it is empty."),
  ...J.PAYLINE("kitchen", "odalys", "\"Twenty, like the slip says. And this. Somebody left it on a tray; somebody can come and ask for it.\"", "\"Twenty, like the slip says. And the plate. The plate is the real wages, mijo.\""),
  ...J.PAY("kitchen")
] });

// 2 · Ladenhilfe im Sleeve & Binder (Dex)
J.add({ id: "card_shop", color: "green", title: "COUNTER & BULK SORTING · THE SLEEVE & BINDER", by: "dex", pay: 25, shift: true, rush: true,
  place: "The Sleeve & Binder, Main Street", hours: "Tue–Sun, 2–8 PM",
  slip: "COUNTER & BULK SORTING · 10,000 COMMONS INTO LONG BOXES · PRICE GUN PROVIDED · 25 SC · TUE–SUN AFTERNOONS · ASK DEX. Somebody has drawn a tiny skull next to \"10,000\".",
  need: OR(F("met_dex"), F("met_mika")), needText: "Under the price: MUST HAVE BEEN IN THE SHOP AT LEAST ONCE. I've never been introduced to anyone behind that counter.",
  cards: ["Treasure Chest", "Play Money", "Smug Coin", "Glimpse of the Future", "Wisdom", "Market Crash", "Golden Ladybug"],
  site: [{ map: "town_north__2", tx: 6, ty: 5, lid: "card_shop", label: "Report to the counter (sorting shift)", when: AND((s) => DOW(s) !== 0, IN("14:00", "20:00")) }],
  scene: "job_card_shop", status: () => "Report to Dex at the Sleeve & Binder, any afternoon but Monday." });
scene("job_card_shop", { steps: [
  N("Behind the counter of the Sleeve & Binder, Dex points his chin at a wall of cardboard boxes, each one taped shut and labeled BULK in black marker."),
  MET("dex", "Dex Quill"),
  ...VARS("card_shop", [
    [SAY("dex", "\"Set, then color, then alphabetical. Anything with a gold border goes in the tray by my elbow. Don't price. Don't think. Sort.\""),
     N("Commons go by in thousands. After the first box your fingers know the sets before your eyes do; after the third you could sort them in your sleep, and some of the time you nearly are."),
     N("Box four is wrong. Somebody has already sorted it, beautifully, every card in line, into the wrong set. From the outside nobody would ever know. Putting it right would take an hour."),
     { choice: [
       { text: "Tip it out and start box four again.", steps: [N("You tip it out and start again. It takes the hour. Dex walks past twice and says nothing both times."), SAY("dex", "\"Depends who's asking. But if anybody was asking, I'd say you'll do.\""), AFF1("dex", "re-sorted a box nobody would have checked")] },
       { text: "Show him, and ask if it matters.", steps: [ME("\"This whole box is in the wrong set. Does it matter?\""), SAY("dex", "\"To the box? No.\" He turns one card over. \"To Mika, who sorted it? Also no. To me.\" He writes AGAIN on the lid and hands you the marker. \"So you've got the first word of the job right.\"")] }
     ] }],
    [SAY("dex", "\"Counter today. Mika's in the stockroom, asleep on the good box. Let her. Somebody wants to sell you a binder, you call me. Somebody wants to sell you a story, you call me twice.\""),
     N("The shop runs itself mostly: kids buying single boosters with exact change, a Second-Year asking for sleeves in a color the shop has never stocked, a man in good shoes who looks at every display case and buys nothing."),
     N("Near closing a boy slides a whole binder across the counter and asks how much you'll give him for it, quickly, before he changes his mind."),
     { choice: [
       { text: "Call Dex, twice.", steps: [N("Dex comes out of the back, looks at the boy, looks at the binder, and talks him out of selling it in under a minute."), SAY("dex", "\"Kid's mother will thank me. Kid won't.\" He sounds pleased with you. \"Good call.\""), AFF1("dex", "called him over the binder")] },
       { text: "Tell the boy to sleep on it.", steps: [ME("\"Sleep on it. If you still want to sell it tomorrow, it'll still be here.\""), N("The boy goes, hugging the binder. From the back room, a low grunt that might be approval.")] }
     ] }]
  ], [
    [N("Box after box. Neither of you says the names of the sets out loud anymore. He holds up a finger, you slide him the stack."),
     SAY("dex", "\"Slip says ten thousand.\" He looks at the wall of boxes, which is no smaller. \"I stopped counting. Don't tell the boxes.\"")],
    [N("Counter. Four boosters, one pack of sleeves, and a long talk with a First-Year about which of two identical playmats is the lucky one."),
     SAY("dex", "\"The one he paid for,\" says Dex, when the door has closed.")],
    [N("The price gun jams. You unjam it. It jams. Somewhere in the second box the two of you come to an understanding, you and the price gun."),
     SAY("dex", "\"That thing's older than you are. Say please.\"")]
  ]),
  { time: 180 },
  ...J.PAYLINE("card_shop", "dex", "\"Twenty-five.\" He counts it once. \"And something from the gold tray. Don't tell Mika I let you pick.\"", "\"Twenty-five.\" He counts it once. \"Same time next week, if the boxes haven't eaten you.\""),
  ...J.PAY("card_shop", { from: "dex" })
] });

// 3 · Grounds mit Mr. Grieve (Silas)
J.add({ id: "grounds", color: "yellow", title: "GROUNDS · RAKE, POT, CARRY", by: "silas", pay: 18, shift: true,
  place: "The Greenhouse, East Campus", hours: "mornings and afternoons, 8 AM–5 PM",
  slip: "GROUNDS · RAKE PATHS, POT SEEDLINGS, CARRY THE OIL CAN · 18 SC · ASK AT THE GREENHOUSE · S.G. In square, careful pencil capitals, with a small drawing of a rake that is better than it needs to be.",
  cards: ["Paraseed Greenhouse", "Paraseed", "Jungle Wall", "Gravedigger's Shovel", "Excavator Bucket", "Arcane Lamp"],
  site: [{ map: "campus_east__3", tx: 8, ty: 5, lid: "greenhouse", label: "Find Mr. Grieve (grounds shift)", when: IN("08:00", "17:00") }],
  scene: "job_grounds", status: () => "Find Mr. Grieve at the Greenhouse, mornings or afternoons." });
scene("job_grounds", { steps: [
  N("Mr. Grieve is in the Greenhouse among the seed trays, sleeves rolled, a rake leaning on him as if they were old friends."),
  { when: NF("met_silas"), say: "silas", text: "\"Grieve. Grounds.\" He looks at the tab in your hand. \"You'll be the slip.\"" },
  MET("silas", "Mr. Grieve"),
  { when: (s) => J.n(s, "grounds") === 0, jump: "first" },
  { when: (s) => DOW(s) === 6, jump: "clock" },
  { when: NF("job_silas_labels"), jump: "work" },
  // danach drei ereignislose Fassungen im Wechsel
  { when: (s) => J.n(s, "grounds") % 3 === 0, jump: "leaves" },
  { when: (s) => J.n(s, "grounds") % 3 === 1, jump: "pots" },
  { jump: "fence" },
  { label: "first" },
  SAY("silas", "\"Seedlings want potting. Paths want raking. Neither wants talking to.\""),
  { choice: [
    { text: "Work in silence.", steps: [N("You pot seedlings in silence for an hour. When you look up, he is watching your hands, not your face. He nods once."), AFF1("silas", "worked without chatter"), { flag: "job_silas_quiet" }] },
    { text: "Ask him about the island while you work.", steps: [ME("\"How long have you looked after the grounds?\""), SAY("silas", "\"Long enough.\" A pause that isn't unfriendly. \"Rake the east path. It's quieter.\""), N("You rake the east path alone. It is, in fact, very quiet.")] }
  ] },
  { jump: "end" },
  { label: "clock" },
  { when: F("job_clock_wound"), jump: "clock2" },
  { flag: "job_clock_wound" },
  SAY("silas", "\"Sunday. Clock wants winding.\""),
  N("He takes you up the Clock Tower with a crank the length of your arm. Inside, the works tick like a slow heart; the crank turns seventy-two times, and he counts every one under his breath."),
  N("On the beam above the escapement somebody, long ago, has pinned a playing card with a nail through it: an old Common, faded to the color of tea."),
  SAY("silas", "\"Founder's. For luck. Don't touch it.\" A beat. \"Not my business who put it there.\""),
  { jump: "end" },
  { label: "clock2" },
  SAY("silas", "\"Sunday.\" He already has the crank over his shoulder."),
  N("Seventy-two turns. He leaves the counting to you now, and only moves his lips. The old card on its nail hangs over the pair of you and gives nothing away."),
  { jump: "end" },
  { label: "leaves" },
  N("The east path wants raking. You rake, he follows with the barrow, and neither of you says a thing until it's done."),
  SAY("silas", "\"That'll do her till the wind turns.\""),
  { jump: "end" },
  { label: "pots" },
  N("Clay pots to scrub, stacks of them. One has a thumbprint baked into the rim, a small one. He takes it out of your hands and stands it back on the shelf by itself."),
  SAY("silas", "\"I'll not use that one.\""),
  { jump: "end" },
  { label: "fence" },
  N("You carry the oil can along the fence line. At the post you mended he stops, puts his weight against it, and walks on."),
  SAY("silas", "\"Hm.\" It's as near as he comes to a reference."),
  { jump: "end" },
  { label: "work" },
  { flag: "job_silas_labels" },
  N("The seed trays are labeled with old Commons cut in half and pushed into the soil, the names facing out, so that the parsley grows under Paraseed and the beans under Jungle Wall. Somebody thought this was very funny once."),
  SAY("silas", "\"Students.\" He tests one with his thumb. It doesn't budge. \"Labels last longer than they do.\""),
  N("You carry the oil can along the fence line behind him while he checks every post by hand. He finds a loose one and gives it to you to mend."),
  { label: "end" },
  { time: 150 },
  ...J.PAYLINE("grounds", "silas", "\"Eighteen.\" He counts the coins out of a tobacco tin. Then, from under a seed tray, a card that hasn't been cut in half. \"Spare.\"", "\"Eighteen.\" He counts the coins out of a tobacco tin. \"Same again next week.\""),
  ...J.PAY("grounds")
] });

// 4 · Gläser spülen in The Mulligan (Josie)
J.add({ id: "bar", color: "green", title: "GLASS-WASHING · THE MULLIGAN", by: "josie", pay: 22, shift: true,
  place: "The Mulligan, on the harbor", hours: "evenings 6–10 PM, not Tuesdays",
  slip: "GLASS-WASHING · EVENINGS · BARRELS SOMETIMES · KEEP QUIET · 22 SC · NO STUDENTS WHO WANT TO BE BARTENDERS · J.H.",
  need: F("met_josie"), needText: "Small print: ASK JOSIE FIRST. I've never even said hello to the woman behind that bar.",
  cards: ["Beer", "Barkeeper", "Waitress", "Juice", "Coffee", "Steam Dwarf Brewer"],
  site: [{ map: "harbour__1", tx: 8, ty: 5, lid: "bar", label: "Behind the bar (glass-washing shift)", when: AND((s) => DOW(s) !== 1, IN("18:00", "22:00")) }],
  scene: "job_bar", status: () => "Evenings behind the bar at The Mulligan, not Tuesdays." });
// War Rowan am letzten Freitag beim Friday Night Draft (fnd.js, Flag fnd_played_<Tag>)?
const LASTDRAFT = (s) => { const d = s.day - (((s.day - 5) % 7 + 7) % 7 || 7); return !!(s.flags || {})["fnd_played_" + d]; };
scene("job_bar", { steps: [
  N("Josie lifts the flap in the bar for you without looking up from the glass she's polishing, which is how she says hello."),
  ...J.PAYLINE("bar", "josie", "\"Sink's there. Glasses come to you; you don't go to them. And you don't hear anything.\"",
    "\"Sink.\" She tips her head at it. \"It's been asking for you.\""),   // Einweisung nur bei der ersten Schicht
  ...VARS("bar", [
    [N("Fishermen, off-duty staff, strangers in good shoes. They talk across you as if you were the sink."),
     N("Two men at the end of the bar are settling a bet on last Friday's draft, loudly, over a card one of them swears was played out of turn."),
     { choice: [
       { text: "Keep washing.", steps: [N("You keep washing. Josie slides a clean glass back to you, which is either a test or a compliment."), AFF1("josie", "heard nothing")] },
       { text: "Tell them what the card says.", when: (s) => !LASTDRAFT(s), steps: [ME("\"It's a Reaction. You can play it on anybody's turn. It says so on the card.\""), N("Both men look at you, then at Josie."), SAY("josie", "\"The sink can read.\" Flat. \"The sink doesn't read out loud.\""), N("The argument resumes without you. Josie doesn't mention it again, and doesn't need to.")] },
       { text: "Tell them what you saw at the draft.", when: (s) => LASTDRAFT(s), steps: [ME("\"It was played in turn. I was two tables over.\""), N("Both men look at you, then at Josie."), SAY("josie", "\"The sink was talking.\" Flat. \"The sink doesn't talk.\""), N("The argument resumes without you. Josie doesn't mention it again, and doesn't need to.")] }
     ] }],
    [SAY("josie", "\"Barrel. Cellar. The red one, not the blue one. Do not ask me what's in the blue one.\""),
     N("In the cellar the red barrel is on top of the blue one, of course. By the time you have both of them the right way round, the house drinks on the board upstairs have started to make sense: The Mulligan, Top Deck, Last Call. Somebody here names drinks like a card player."),
     SAY("josie", "\"Took you long enough.\" She's almost smiling. \"Most people come up with the blue one.\"")]
  ], [
    [N("Glasses come, glasses go. The card game at the corner table is in its fifth round, and nobody at it seems to remember what they were playing for."),
     SAY("josie", "\"Pride,\" says Josie, to no one in particular. \"It's always pride by the fifth. Wash.\"")],
    [N("The red barrel again. You know how it wants to be held by now: shoulder under, half a turn, mind the third step."),
     SAY("josie", "\"Quicker.\" She taps it without looking. \"And still not a word about the blue one. Good.\"")],
    [N("A quiet one. Josie polishes the bar from the one end, you wipe it down from the other, and you meet in the middle without having said a word."),
     SAY("josie", "\"Best conversation I've had all week.\"")]
  ]),
  { time: 180 },
  ...J.PAYLINE("bar", "josie", "\"Twenty-two.\" A pause, and a card turned face down on the bar. \"Somebody paid their tab with this. They won't be back for it.\"", "\"Twenty-two.\" She slides it across without looking up. \"You heard nothing. Good.\""),
  ...J.PAY("bar")
] });

// 5 · Handtücher im Campus Spa (Selene)
J.add({ id: "spa", color: "yellow", title: "TOWEL ATTENDANT · CAMPUS SPA", by: "selene", pay: 16, shift: true,
  place: "The Campus Spa, South-West Campus", hours: "afternoons and evenings, 2–9 PM",
  slip: "TOWEL ATTENDANT · FOLD, SCRUB, TOP UP THE CEDAR BUCKETS · 16 SC · AFTERNOONS & EVENINGS · S.V. The slip smells, very faintly, of cedar.",
  cards: ["Cloud Pillow", "Meditation", "Heal", "Regeneration", "Healing Melody", "Barrier of Faith"],
  site: [{ map: "campus_sw__2", tx: 11, ty: 8, lid: "spa", label: "Report to Ms. Vasquez (spa shift)", when: IN("14:00", "21:00") }],
  scene: "job_spa", status: () => "Afternoons or evenings at the Campus Spa." });
scene("job_spa", { steps: [
  N("[[selene|The woman at the spa door]] looks you up and down, slowly, the way she looks at everything."),
  ...J.PAYLINE("spa", "selene", "\"Mm. Towels in pyramids. Exact pyramids. People should feel that someone cared, and not see who.\"",
    "\"Mm. There you are. The pyramids have been leaning.\""),   // Einweisung nur bei der ersten Schicht
  ...VARS("spa", [
    [N("You fold towels into pyramids until your pyramids are exact, scrub the cedar tubs, and top up the buckets. People come and go and forget you are there."),
     N("Two upperclassmen in the hot pool are rebuilding a deck out loud, card by card, and arguing about one slot."),
     SAY("selene", "\"Mm.\" From somewhere behind you. \"She wants the Healing Melody. He wants to win. They will play the Melody, and she will be right.\""),
     { choice: [
       { text: "\"How do you know?\"", steps: [ME("\"How do you know?\""), SAY("selene", "\"I fold towels for a living, cariño. I know who leaves them wet.\""), AFF1("selene", "listened")] },
       { text: "Smile and keep folding.", steps: [N("You keep folding. She hums, low in the throat, and leaves you to it.")] }
     ] }],
    [N("A slow evening. The steam makes everything quiet. [[selene|She]] shows you how to fold a towel into a swan, then into a rabbit, then back into a towel, without a single crease left behind."),
     SAY("selene", "\"Everybody shuffles. The good ones shuffle so you can't tell where they were.\" She smooths the rabbit flat. \"Like this.\"")]
  ], [
    [N("Towels, tubs, cedar buckets. You find that you have stopped measuring the pyramids. Your hands know the angle."),
     SAY("selene", "\"Mm. Now you are folding. Before, you were building.\"")],
    [N("Somebody has left a wet towel on the bench, twisted into what may once have been a swan. [[selene|The woman at the spa door]] considers it for some time."),
     SAY("selene", "\"It drowned,\" she says at last, very softly, and hands it to you for the basket.")],
    [N("The steam is so thick that the guests are only voices. One of them has been explaining the same combo for twenty minutes, to somebody who left after ten."),
     SAY("selene", "\"Let him, cariño.\" Low, beside your ear. \"Every time he tells it, it gets a little more true.\"")]
  ]),
  { time: 150 },
  ...J.PAYLINE("spa", "selene", "\"Sixteen. And a little something for your deck, because you didn't talk to the guests.\"", "\"Sixteen. The towels thank you, cariño. They are the only ones who will.\""),
  ...J.PAY("spa")
] });

// 6 · Rettungsschwimmer-Hilfe im Pool (Sunny)
J.add({ id: "lifeguard", color: "yellow", title: "ASSISTANT LIFEGUARD · THE POOL", by: "sunny", pay: 18, shift: true,
  place: "The Pool, South-West Campus", hours: "weekends 11 AM–6 PM, weekdays at midday",
  slip: "ASSISTANT LIFEGUARD · SECOND UMBRELLA · WHISTLE PROVIDED · 18 SC · WEEKENDS + FREE MIDDAYS · SWIM TEST FIRST!!! · SUNNY. The exclamation marks are hearts.",
  cards: ["Jump in the River", "Flooding", "Divine Gift of Rain", "Aquatic Shield", "Water Golem", "Muscle Training"],
  site: [{ map: "campus_sw__1", tx: 10, ty: 13, lid: "pool", label: "Sit under the second umbrella (lifeguard shift)", when: OR(AND(ON(5, 6), IN("11:00", "18:00")), AND(ON(0, 1, 2, 3, 4), IN("11:30", "14:00"))) }],
  scene: "job_lifeguard", status: () => "The pool: weekends 11–6, or a weekday midday." });
scene("job_lifeguard", { steps: [
  N("[[sunny|The lifeguard]] waves at you from the high chair with both arms, as if you were a ship."),
  { when: NF("job_swim_test"), jump: "test" },
  { jump: "shift" },
  { label: "test" },
  SAY("sunny", "\"Swim test first! Four lengths, no stopping, and you tread water while I tell you a joke. It's a long joke.\""),
  N("You swim four lengths. The joke is very long and involves a duck and a Hero card, and the punch line is so bad you swallow water laughing."),
  SAY("sunny", "\"PASSED. Nobody passes the joke on the first go. You're going to be great at this.\""),
  { flag: "job_swim_test" },
  AFF1("sunny", "passed the swim test"),
  { label: "shift" },
  ...VARS("lifeguard", [
    [N("You sit under the second umbrella with a whistle and watch the shallow end. [[sunny|The lifeguard]]'s friends play a soggy game of cards on the edge of the pool, using the starting blocks as a table."),
     N("One of them leans out too far for a card that has blown into the water."),
     { choice: [
       { text: "Blow the whistle.", steps: [N("You blow the whistle. He sits back down, outraged and dry."), SAY("sunny", "\"YES. Whistle them, I can't, they're my friends.\""), AFF1("sunny", "used the whistle")] },
       { text: "Fish the card out with the pole.", steps: [N("You fish the card out with the hook pole and lay it to dry on the warm tiles. Its owner bows to you from the starting blocks.")] }
     ] }],
    [N("A quiet shift. The pool throws wobbling light up onto the roof. [[sunny|The lifeguard]] talks about everything as if it were sport, including your deck, which she rates by the length of the pool."),
     SAY("sunny", "\"It's a sprinter. Fast off the blocks. You need one card that's a distance swimmer, for when the race goes long.\"")]
  ], [
    [N("The shallow end is full of people who can't agree whose turn it is on the float. You keep the whistle between your teeth the whole time and don't need it once."),
     SAY("sunny", "\"See that? That's PRESENCE. You can't train presence! I mean, you can. It's mostly shoulders.\"")],
    [N("You skim leaves off the water, hang up the rings, and count heads whenever [[sunny|the lifeguard]] yells \"COUNT!\", which she does at random, to keep you sharp."),
     SAY("sunny", "\"Correct! Or you made that up with total confidence, which is also a skill!\"")],
    [N("One single swimmer, doing lengths, for the entire shift. [[sunny|The lifeguard]] does the commentary under her breath."),
     SAY("sunny", "\"And he TURNS. Unbelievable. He was at that end, folks, and now he is going to be at this end.\"")]
  ]),
  { time: 150 },
  ...J.PAYLINE("lifeguard", "sunny", "\"Eighteen, and one from my spares box. It's waterproof! It isn't. Don't test that.\"", "\"Eighteen! Nobody drowned! That's a perfect shift, that's literally the whole job!\""),
  ...J.PAY("lifeguard")
] });

// 7 · Crew bei The Top Deck (Bex)
J.add({ id: "stream_crew", color: "yellow", title: "CREW SHIFT · THE TOP DECK", by: "bex", pay: 25, shift: true, rush: true,
  place: "The Broadcast Studio, East Campus", hours: "Tue & Fri, 6:30–9 PM",
  slip: "CREW!!! THE TOP DECK, LIVE TUE & FRI · CABLES, CAMERA, TAPE LOG · CAN YOU COIL A CABLE? YOU'RE HIRED · 25 SC · BEX. A drawing of a microphone with sunglasses.",
  cards: ["Live Show", "Performance", "Cute Camera", "Thunder Trumpet", "Glimpse of the Future", "Shooting Star"],
  site: [{ map: "campus_east__1", tx: 8, ty: 6, lid: "broadcast_studio", label: "Report to Bex (crew shift)", when: AND(ON(1, 4), IN("18:30", "21:00")) }],
  scene: "job_stream_crew", status: () => "Broadcast nights: Tuesday or Friday, 6:30 PM." });
scene("job_stream_crew", { steps: [
  N("The ON AIR lamp is still dark. [[bex|A girl in a headset]] is everywhere at once, a headset round her neck and a marker behind each ear."),
  ...J.PAYLINE("stream_crew", "bex", "\"FRESH CREW. Can you coil a cable? Over-under, not round your elbow, I will cry. Camera two is yours, it pulls left, love it anyway.\"",
    "\"MY CREW. You know where the cables are. Camera two's in a mood, be nice to it.\""),   // Einweisung nur bei der ersten Schicht
  ...VARS("stream_crew", [
    [N("The show goes out live: the week's Ladder, a segment on the Battle Team's training that is mostly Bex guessing, and a viewer duel played on the desk under a camera that you are holding."),
     N("At the decisive turn the player's hand covers the card. You have one second to choose."),
     { choice: [
       { text: "Pull wide and wait for the card to show.", steps: [N("You pull wide and wait. The hand moves, the card shows, and the chat goes wild on the monitor."), SAY("bex", "\"Did you SEE that framing. Camera two, ladies and gentlemen. Camera two is a genius.\""), AFF1("bex", "caught the shot")] },
       { text: "Push in on the player's face.", steps: [N("You push in on the player's face instead. It turns out to be the better shot: pure terror, then pure relief."), SAY("bex", "\"Okay, art film. I respect it. Do it again and I'll put you on the credits.\"")] }
     ] }],
    [N("Tonight the guest doesn't show, and [[bex|the girl in the headset]] fills twelve minutes of airtime by herself with three anime references, a rumor about a forbidden expansion, and a tape of last year's Freshman Cup that you have to find in a box labeled MISC (DO NOT)."),
     N("You find it. You also log every tape in the box, because nobody else ever has."),
     SAY("bex", "\"You LOGGED them.\" Off-mic, tired, suddenly gentle. \"Nobody logs them. Thank you. Seriously.\""),
     AFF1("bex", "logged the tapes")]
  ], [
    [N("Your tape log has a second page now, in [[bex|the headset girl]]'s handwriting, with small skulls next to the tapes nobody should ever play. The show goes out without a hitch, which makes everybody nervous."),
     SAY("bex", "\"Nothing broke. Nothing BROKE. Don't say it out loud. Oh no. I said it out loud.\"")],
    [N("You hold camera two through the Ladder, the deck talk and nine minutes of viewer mail. The pull to the left is in your wrists by now; you lean against it without thinking."),
     SAY("bex", "\"That is the smoothest that thing has EVER moved. It's never going to let me touch it again.\"")],
    [N("Cables out, cables in. Somewhere between the two there is a live show, which you mostly see as the back of somebody's head."),
     SAY("bex", "\"Was that good?\" She pulls the headset down around her neck, hoarse. \"It felt good. I never know till I've slept.\"")]
  ]),
  { time: 150 },
  ...J.PAYLINE("stream_crew", "bex", "\"Twenty-five, plus a card from the giveaway pile, because we never actually do the giveaway.\"", "\"Twenty-five. Same time next broadcast. Bring your cable hands.\""),
  ...J.PAY("stream_crew")
] });

// 8 · Testspielen im Design Lab (Wren)
J.add({ id: "playtest", color: "yellow", title: "PLAYTESTERS · DESIGN LAB", by: "wren", pay: 12, shift: true,
  place: "The Design Lab, East Campus", hours: "afternoons and evenings, 2–11 PM",
  slip: "PLAYTESTERS WANTED · PLAY UNFINISHED CARDS · SAY WHAT YOU DID, NOT WHAT YOU THINK · 12 SC + PROTOTYPES + NOODLES · W.I. Half of it is a sketch of a card with a question mark where the cost should be.",
  cards: ["Test Dummy", "Brilliant Idea", "Brainstorming", "Experimental Potion", "Masterpiece", "Lesson in the Arts"],
  site: [{ map: "campus_east__0", tx: 12, ty: 7, lid: "design_lab", label: "Sit down at Wren's table (playtest)", when: IN("14:00", "23:00") }],
  scene: "job_playtest", status: () => "The Design Lab, any afternoon or evening." });
scene("job_playtest", { steps: [
  N("[[wren|A woman at the long table]] in the Design Lab is talking to a card. She notices you a full sentence later."),
  ...J.PAYLINE("playtest", "wren", "\"Oh. A tester. Good. Sit. Play this. Don't tell me if you like it. Tell me what you did.\"",
    "\"Oh. You. Good. That chair knows you.\" She pushes a card across. \"Same question.\""),   // Einweisung nur bei der ersten Schicht
  { when: (s) => s.day >= 61 && s.day <= 75, text: "Across the room Livvie is running her own contest table with nobody at it, and looking at your chair as if it were a crime." },
  ...VARS("playtest", [
    [N("The prototype is a Spell that copies the last Spell your opponent played, with the cost written in pencil and crossed out twice. You play it three times in three games."),
     N("The third time, you realize you've been holding it all game, waiting for something worth copying."),
     { choice: [
       { text: "\"I held it all game, waiting.\"", steps: [ME("\"I held it all game. Waiting for something worth copying.\""), N("[[wren|She]] stops breathing for a second. Then she writes for a long time."), SAY("wren", "\"That's the card. That's the whole problem. Thank you.\""), AFF1("wren", "said what he did")] },
       { text: "\"It's a bit slow.\"", steps: [ME("\"It's a bit slow.\""), SAY("wren", "\"Slow how. What did you DO.\" She waits, properly, until you tell her.")] }
     ] }],
    [N("Tonight it's a Creature with two different texts depending on which way up it lands. You play six games and lose five, all to the same opponent: a Second-Year who keeps landing it the right way up."),
     SAY("wren", "\"Is he cheating, or is the card?\" To the card, not to you. \"It's the card.\"")]
  ], [
    [N("This one is an Artifact with no text on it at all. You play it anyway, for an hour, and find that you and your opponent have both been treating it as a very small shield."),
     SAY("wren", "\"So that's what you are.\" She writes it on the card. \"You could have said.\"")],
    [N("Six versions of the same Potion, each one a single number apart from the next. By the fourth game you can't tell which is which, and you say so."),
     SAY("wren", "\"Good. I can't either.\" Five of them go into a drawer, one at a time. \"Sorry,\" she tells the drawer.")],
    [N("It's the copying Spell again, with yet another cost in pencil. This time it's out of your hand by turn two, and you only notice afterward."),
     SAY("wren", "\"What did you do? No. I saw.\" To the card, almost inaudible: \"Look at you. Running.\"")]
  ]),
  { time: 150 },
  { when: (s) => J.n(s, "playtest") === 0, text: "[[wren|The designer]] pays in coins, a cup of noodles from the lab kettle, and one of the cards from her proper deck, not a prototype, because she says testers should be paid in real things." },
  { when: (s) => J.n(s, "playtest") > 0, text: "[[wren|The designer]] pays in coins and a cup of noodles from the lab kettle, and thanks you twice: once to you, once to the card." },
  { item: "Noodle Cup" },
  ...J.PAY("playtest")
] });

// 9 · Fähre entladen (Captain Stroud)
J.add({ id: "ferry", color: "yellow", title: "UNLOADING THE FERRY", by: "abel", pay: 30, shift: true, rush: true,
  place: "The Academy Ferry Dock", hours: "ferry mornings (Wed & Sat), 7–9:30 AM",
  slip: "UNLOADING THE FERRY · WED & SAT MORNINGS · CRATES, SACKS, LUGGAGE, MAIL · HEAVY · 30 SC · CAPT. A. STROUD. In the corner: \"I count heads. Be one of them.\"",
  cards: ["Treasure Chest", "Shipwrecked", "Smuggler's Pier", "Heavy Hit", "Crying Seagulls", "Strong Ox Headbutt"],
  site: [{ map: "gate", tx: 37, ty: 33, lid: "ferry_dock", label: "Report to Captain Stroud (unloading)", when: AND(ON(2, 5), IN("07:00", "09:30")) }],
  scene: "job_ferry", status: () => "Ferry dock, Wednesday or Saturday morning, 7 AM." });
scene("job_ferry", { steps: [
  N("The ferry noses in against the dock with a long groan of fenders. Captain Stroud is on the gangway with a clipboard, giving the weather as a greeting."),
  ...J.PAYLINE("ferry", "abel", "\"Wind's southwest, sea's slight, and you're head number six. Crates to the cart, sacks to the store, luggage to the owners, mail to Cati, and mind the green crates.\"",
    "\"Wind's in the west, sea's behaving, and there's my head number six! Same drill as ever. Mind the green ones.\""),   // Einweisung nur bei der ersten Schicht
  { when: (s) => DOW(s) === 2, text: "Somewhere up the hill a bell rings for first class. Not for you, this morning." },
  ...VARS("ferry", [
    [N("Crates of boosters, sacks of rice, a box of sleeves addressed to the Sleeve & Binder, and one green crate stenciled PRIZE SUPPORT · DO NOT DROP · DO NOT SHAKE · DO NOT ASK."),
     { choice: [
       { text: "Carry the green crate like an egg.", steps: [N("You carry it like an egg, the whole way, and set it down so gently the Captain applauds."), SAY("abel", "\"Now THAT'S a deckhand. Joke number four: what do you call a crate that never drops?\" A pause. \"Employed.\""), AFF1("abel", "carried the green crate")] },
       { text: "Shake it, just a little, to guess.", steps: [N("You give it the smallest shake. It rattles like a thousand cards in sleeves."), SAY("abel", "\"Saw that.\" Cheerfully. \"Didn't see that. Cart, please.\"")] }
     ] }],
    [N("Visiting parents today, with luggage for a month. A father in a blazer wants to know which of the crates contains his daughter's new deck, and whether it is the good one."),
     SAY("abel", "\"They're all the good one, sir!\" Under his breath, to you: \"Joke number two. He'll laugh on the way back.\""),
     N("He does, on the way back.")]
  ], [
    [N("Rice, mail, a crate of lemons, eleven trunks. You fall into step with the deckhands: take, turn, set down."),
     SAY("abel", "\"Joke number one! Why did the crate cross the dock?\" He waits until you have both arms full. \"You carried it.\"")],
    [N("A light load: flour, mail, a stack of flat boxes for the Sleeve & Binder. You finish early and sit on a bollard with your hands steaming."),
     SAY("abel", "\"Crates right, heads right.\" He ticks his clipboard with real contentment. \"That's all I ask of a morning.\"")],
    [N("A heavy load. On the second trip the deckhands ask if you're all right. On the fifth they've stopped asking and just hand you the next one."),
     SAY("abel", "\"Joke number five. What's heavier than a crate of boosters?\" He pats the one in front of you. \"That.\"")]
  ]),
  { time: 150 },
  ...J.PAYLINE("ferry", "abel", "\"Thirty, the best honest money on the island. And a card from the loose-card bucket; the mail always sheds a few, and nobody ever claims them.\"", "\"Thirty, the best honest money on the island. Wednesday or Saturday, head number six. The ferry doesn't wait.\""),
  ...J.PAY("ferry")
] });

// 10 · Freiwillige Hilfe in der Krankenstation (Nurse Moreau), ab Tag 41
J.add({ id: "orderly", color: "yellow", title: "VOLUNTEER ORDERLY · THE INFIRMARY", by: "camille", pay: 15, shift: true, from: 41,
  place: "The Infirmary, South-West Campus", hours: "afternoons, evenings and nights, 2–11:30 PM",
  slip: "VOLUNTEER ORDERLY · SHEETS, TRAYS, SITTING WITH PEOPLE · QUIET AND KIND ONLY · 15 SC · NURSE C. MOREAU. The handwriting is neat and very tired.",
  need: F("met_camille"), needText: "At the bottom: PLEASE INTRODUCE YOURSELF AT THE DESK FIRST. Nurse Moreau doesn't know me yet.",
  cards: ["Heal", "Cure", "Healing Potion", "Elixir of Recovery", "Regeneration", "Guardian Angel"],
  site: [{ map: "campus_sw__0", tx: 14, ty: 6, lid: "infirmary", label: "Report to Nurse Moreau (orderly shift)", when: IN("14:00", "23:30") }],
  scene: "job_orderly", status: () => "The Infirmary, afternoons to late." });
scene("job_orderly", { steps: [
  { when: (s) => J.n(s, "orderly") === 0, text: "Nurse Moreau hands you a stack of clean sheets and explains what she is doing while she does it, as if you were a patient and she wanted you to be calm." },
  { when: (s) => J.n(s, "orderly") > 0, text: "Nurse Moreau has the clean sheets ready for you. She looks at your face first, and only then hands them over." },
  ...J.PAYLINE("orderly", "camille", "\"Sheets, then trays, then you sit with bed four. He won't ask for anything. That's why someone sits with him.\"",
    "\"Sheets, then trays. You know where the kettle is.\""),   // Einweisung nur bei der ersten Schicht
  ...VARS("orderly", [
    [N("Bed four is a Second-Year with a sprained ankle and a binder he can't reach. You hand it to him. He shows you every card in it, one by one, and tells you where he got each of them."),
     { choice: [
       { text: "Listen to every card.", steps: [N("You listen to every card. By the end he is asleep with the binder open on his chest, and you close it so the pages don't bend."), SAY("camille", "\"Kind.\" Exact and quiet. \"That's the job.\""), AFF1("camille", "sat with bed four")] },
       { text: "Offer to play him one-handed.", steps: [N("You play him one-handed on the tray table. He wins, and is so pleased that the nurse lets it go on past lights-out.")] }
     ] }],
    [N("A slow shift: trays, sheets, a kettle. The door to the back ward stays shut, and the nurse's eyes go to it, every so often, and away again."),
     SAY("camille", "\"When did you last sleep properly?\" It turns out she has been taking your pulse for the last half minute. \"Go home after this. That's an order from a nurse.\"")]
  ], [
    [N("Sheets off, sheets on. You've picked up the corner fold she uses, the one that stays. She runs two fingers along it as she passes."),
     SAY("camille", "\"Did you eat before you came?\" She reads the answer off your face. \"There's soup. You'll sit down for it, please.\"")],
    [N("You sit with a First-Year who has a fever and wants the rules of the game read out loud, all of them, from the beginning. You get as far as the turn order."),
     SAY("camille", "\"Asleep,\" she says quietly, from the door. \"Everybody gets as far as the turn order.\"")],
    [N("You fold, you stack, you boil water that nobody turns out to need. The ward smells of soap and clean cotton."),
     SAY("camille", "\"This is how it looks when it goes well.\" She straightens a pillow that was straight. \"It always feels a little like waiting.\"")]
  ]),
  { time: 150 },
  ...J.PAYLINE("orderly", "camille", "\"Fifteen. It pays badly; I'm sorry. And somebody left this on the windowsill when they were discharged. I think they meant it for whoever came next.\"", "\"Fifteen. It pays badly; I'm sorry. Go home and sleep. That's an order from a nurse.\""),
  ...J.PAY("orderly")
] });

// Spätere Dateien, die vor dieser geladen haben: Warteschlange nachtragen
for (const spec of (STORY.jobsQ || [])) J.add(spec);
STORY.jobsQ = { push: (spec) => J.add(spec) };
})(defineWorld, defineScene);
</script>
