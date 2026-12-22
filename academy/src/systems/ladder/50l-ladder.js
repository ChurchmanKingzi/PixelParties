<script>/* 50l-ladder.js */
// ══════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
// LADDER-MODUL (geschlossen). Story-Autoren müssen diese Datei NICHT lesen. Schnittstelle für Story-Dateien:
//   STORY.ladder.rank(s, id)  Zeile einer Figur (oder "rowan")      STORY.ladder.my(s)          Rowans Zeile
//   STORY.ladder.line(s, id)  Tafelname „SURNAME, I.“                STORY.ladder.booked(s, id, won, climbed)  ein in der Geschichte
//   STORY.ladder.board(s)     { slot: {Zeile: id}, Wn }                 gespieltes Ranked-Duell für die Schranken verbuchen (ohne Tausch)
//   STORY.ladder.rankOn(s, id, d)  Zeile einer Figur am Morgen von Tag d (nach dem Morgenlauf; nur Tausche vor Tag d)
//   STORY.ladder.form         Liste von Funktionen für Form-Schwankungen im NPC-Lauf (siehe FORM unten); Story-Dateien pushen hinein
// Dateien: 50l-ladder-lines.js (eigene Zeilen jeder Figur), 50l-ladder.js (alles andere), 99z-ladder-event.js (das Ereignis, ganz
// hinten in der Liste). Eingehängt außerdem: _head.html (Duell → grow), _tail.html (STORY.afterMutate), 96-trade.js und 49-card-gifts.js
// (grow), 50-orientation.js (Startordnung der First-Years über STORY.orBoard.base, Magnus' Tausch an Tag 2 über booked).
// ══════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
//
// TAFEL: 144 Zeilen. 107–144 die First-Years in Placement-Ordnung (50-orientation.js), die benannten Oberstufen-Schüler auf festen
//   Startzeilen (UPPER), die übrigen Zeilen gehören Schülern ohne Namen. Danach alle Platztausche (vars.lad_sw, in Spielreihenfolge,
//   je [Zeile, Zeile, Tag, Sieger, Verlierer]; Namenlose als "").
//
// RANKED SELBST FORDERN (Spielgestalter 8.12.2026): Option „Challenge <Name> to a ranked game.“ in jeder Gesprächshülle (STORY.talkExtra),
//   ab Tag 2 nach Santángels Eröffnung, für Bekannte mit Deck innerhalb von ±20 Zeilen. Die Option erscheint NUR auf dem Campus-Gelände
//   (ON_CAMPUS), nur in der Ranked-Zeit 15–22 Uhr (nicht an Cup-Tagen) und nur, wenn ein Schiedsrichter am Stempeltisch der Terraces
//   steht (REF): Dienstplan aus Zeynep und Vertretungen (Upperclassmen, 50l-ladder-refs.js), siehe SCHIEDSRICHTER unten; Ms. Kirishima
//   nur auf Bitte. Die Ranked-Szene spielt mit dem Schiedsrichter der Schicht (vars.lr_ref, eigene Zeilen je Schiedsrichter). Gespielt auf den Terraces, Zeynep stempelt,
//   mit Tischpreis (DP_ASK). Gewinnt die untere Zeile, tauschen beide.
// SCHRANKEN („Registrar's notes“, am Aushang und beim ersten Ranked-Spiel erklärt), damit niemand in einer Woche in die Top Ten stürmt:
//   gestempelt nur 15–22 Uhr · ein Ranked-Spiel je Tag · dieselben zwei Namen einmal in 7 Tagen · ein Aufstieg je Ladder-Woche (die
//   genommene Zeile gilt bis zum Montagsblatt nur zum Verteidigen) · Zeilen 1–20 dürfen ohne 3 gestempelte Siege ablehnen, 1–8 ohne 5 ·
//   Zeynep spielt nicht ranked · nicht während des Cups (Tag 19/20).
//
// GEHEIME STÄRKE (STR, nirgends angezeigt): wie stark eine Figur sein SOLL; Gewinnchance A³ / (A³ + B³). Wächst mit Rowan: jedes Duell
//   gegen ihn ×1,04, jeder Kartentausch und jede geschenkte Karte ×1,02 (vars.lsx_<id>). Namenlose Zeilen: aus den Nachbarn (ANON).
// NPC-RANKED: Beim Morgenlauf der Tafel (07:45) zählen die Spiele des Vortags. Je Figur und Tag 5 % + 20 % × Ehrgeiz (COMP), jemanden in
//   Reichweite zu fordern (meist nach oben, meist nah), dazu 4 %, von einer namenlosen Zeile darunter gefordert zu werden. Nie Rowan,
//   Lilia, Zeynep; nicht an Cup-Tagen. Ausgewertet in STORY.afterMutate (vars.lad_sim). Die Tafel zeigt die Bewegungen der Nacht.
// HERAUSFORDERUNGEN AN ROWAN (Ereignis lad_call): ab Tag 3 in der freien Zeit (15:10–21:00) auf dem Campus, wenn ein Schiedsrichter da ist, wenn Rowan heute noch nicht
//   ranked gespielt hat und in den nächsten 75 Minuten kein anderes Ereignis ansteht. Vor allem ehrgeizige Figuren UNTER Rowan, sehr
//   ehrgeizige selten auch von oben. Tageschance bis 35 %.
// FORM (Schnittstelle für Story-Dateien, Spielgestalter 9.12.2026): STORY.ladder.form.push((s, id, d, r) => null | { str, lose, win }).
//   Gefragt wird beim Morgenlauf für jede Figur und jeden simulierten Tag d (r: fester Zufallswert 0–1 aus lad_seed, Figur und Tag; die
//   Funktion liest Flags/Vars zum Zeitpunkt des Laufs, das Ergebnis steht danach fest in lad_sw). str: Faktor auf die geheime Stärke der
//   Figur für alle Spiele des Tages (mehrere Einträge multiplizieren sich). lose: n → vor dem übrigen Lauf fordert sie die Zeile n tiefer
//   und verliert sicher (sie fällt um n); win: n → sie fordert die Zeile n höher und gewinnt sicher. Belegte Ziele werden übersprungen
//   (Rowan, Lilia, Zeynep, wer heute schon gespielt hat, dieselben zwei Namen innerhalb von 7 Tagen, außerhalb 2–144); dann versucht
//   lose n+1, n+2, win n−1 … 1; sonst fällt das Spiel aus. Nie an Cup-Tagen, nie mit Rowan. Die Tafel zeigt die Spiele wie jedes andere.
//   Eingetragen: Inyas Tief nach der Cup-Liste (55j-cup-week.js).
// ZUFALL: Jeder Spielstand würfelt einmal einen eigenen Startwert (vars.lad_seed). Daraus folgen je Tag Uhrzeit, Ob und Wer der
//   Herausforderung sowie die NPC-Spiele: in jedem Spiel anders und ohne Wochenmuster, aber fest je Tag (Neuladen würfelt nicht neu).
//
// VARS: ladder (Rowans Zeile), lad_sw, lad_l0, lad_day, lad_n, lad_w, lad_up, lad_vs_<id>, lad_sim, lad_seed, lad_call, lad_c, lr_ref, lr_opp,
//   lad_kiri, lad_kiri_until, lad_kiri_last, lad_kiri_ask (Kirishima auf Bitte),
//   lad_cd_<id>, lsx_<id>. FLAGS: lad_rules, lad_played_<id>.
(function (world, scene) {
const OB = () => STORY.orBoard || {};
const LL = (id) => (STORY.ladderLines || {})[id] || {};
const V = (s) => s.vars || (s.vars = {});
const HM = (t) => { const p = t.split(":"); return (+p[0]) * 60 + (+p[1]); };
const N = (text, o) => Object.assign({ text }, o || {});
const ME = (text) => ({ say: "rowan", text });
const WEEK = (d) => Math.floor((d - 1) / 7);               // Tag 1 ist ein Montag
const DOW = (s) => (s.day - 1) % 7;
const RW = (n) => n > 100 ? "a hundred and " + WORDS(n - 100) : n === 100 ? "a hundred" : WORDS(n);

// ═════════════════════ DIE TAFEL ═════════════════════
// Startzeilen der benannten Oberstufe (Zeile 1 Lilia, 2 Saoirse, das Battle Team oben, dann nach Spielstärke mit Lücken)
const UPPER = { lilia: 1, saoirse: 2, dom: 3, kenji: 4, priya: 5, sebastian: 6, octavia: 7, willas: 8, baraka: 10, ophelia: 13, zeynep: 16,
  tariq: 20, wren: 24, lucas: 28, imara: 33, shirin: 38, tavita: 43, thandi: 48, keoni: 54, brant: 60, cati: 66, bex: 72, gani: 78,
  pilar: 84, felix: 92 };
const SUR_UP = { lilia: "Mann", saoirse: "Flynn", dom: "Achterberg", kenji: "Watanabe", priya: "Raman", sebastian: "Thorne", octavia: "Sterling",
  willas: "Tann", baraka: "Otieno", ophelia: "Capulet", zeynep: "Arslan", tariq: "Aziz", wren: "Ishikawa", lucas: "Brennan", imara: "Adeyemi",
  shirin: "Daneshvar", tavita: "Leota", thandi: "Mokoena", keoni: "Kahale", brant: "Kessler", cati: "Fagundes", bex: "Calloway", gani: "Villaluz",
  pilar: "Estévez", felix: "Okoro" };
const SWAPS = (s, slot, before) => { for (const p of ((s.vars || {}).lad_sw || [])) { if (before != null && !(p[2] < before)) continue; const a = slot[p[0]], b = slot[p[1]];
  if (b) slot[p[0]] = b; else delete slot[p[0]]; if (a) slot[p[1]] = a; else delete slot[p[1]]; } };
let CACHE = null;
function board(s) {
  const v = (s && s.vars) || {}, d = (s && s.duels) || {};
  const key = [(v.lad_sw || []).length, String(v.or_swap), v.ladder, v.lad_l0, d.placement_rana, d.placement_r2, d.placement_r3, v.placement_r2, v.placement_r3].join("|");
  if (!CACHE || CACHE.s !== s || CACHE.key !== key) {
    const base = OB().base ? OB().base(s) : null, slot = base ? base.slot : {};
    for (const [id, r] of Object.entries(UPPER)) if (!slot[r]) slot[r] = id;
    if (!base) { const start = Array.isArray(v.or_swap) ? v.or_swap[0] : null; slot[(v.lad_sw || []).length ? (v.lad_l0 || start || v.ladder || 143) : (v.ladder || 143)] = "rowan"; }
    SWAPS(s, slot);
    CACHE = { s, key, slot, Wn: base ? base.Wn : {} };
  }
  return { slot: Object.assign({}, CACHE.slot), Wn: CACHE.Wn };
}
// Zeile am Morgen von Tag d: wie board, aber nur die Tausche vor Tag d (Rowans eigene Spiele von Tag d zählen nicht mit)
function rankOn(s, id, d) {
  try {
    const v = (s && s.vars) || {}, base = OB().base ? OB().base(s) : null, slot = base ? base.slot : {};
    for (const [k, r] of Object.entries(UPPER)) if (!slot[r]) slot[r] = k;
    if (!base) { const start = Array.isArray(v.or_swap) ? v.or_swap[0] : null; slot[(v.lad_sw || []).length ? (v.lad_l0 || start || v.ladder || 143) : (v.ladder || 143)] = "rowan"; }
    SWAPS(s, slot, d);
    for (const r in slot) if (slot[r] === id) return +r;
  } catch (e) {}
  return null;
}
const rank = (s, id) => { const b = board(s).slot; for (const r in b) if (b[r] === id) return +r; return id === "rowan" ? (V(s).ladder || null) : null; };
const LINE = (s, id) => { try { return rank(s, id) || null; } catch (e) { return null; } };
const MY = (s) => LINE(s, "rowan") || V(s).ladder || 143;
const lineName = (s, id) => OB().line ? OB().line(s, id) : id;
// Ein Ranked-Ergebnis verbuchen (Schranken, Ledger); der Tausch selbst steht in lad_sw bzw. für Tag 2 in or_swap
function booked(s, id, won, climbed) {
  const v = V(s); v.lad_day = s.day; v["lad_vs_" + id] = s.day; v.lad_n = (v.lad_n || 0) + 1;
  if (won) v.lad_w = (v.lad_w || 0) + 1; if (climbed) v.lad_up = s.day; (s.flags || (s.flags = {}))["lad_played_" + id] = true;
}

// ═════════════════════ ZUFALL JE SPIELSTAND ═════════════════════
const HASH = (str) => { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
const RNG = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const SEED = (s) => { const v = V(s); if (!v.lad_seed) v.lad_seed = 1 + Math.floor(Math.random() * 2147483646); return v.lad_seed; };
const DICE = (s, tag) => HASH(SEED(s) + "|" + tag + "|" + s.day);

// ═════════════════════ GEHEIME STÄRKE ═════════════════════
const STR = {
  lilia: 1000000, saoirse: 800, dom: 520, kenji: 480, priya: 400, sebastian: 380, octavia: 360, willas: 330, baraka: 320, ophelia: 300,
  zeynep: 290, tariq: 260, wren: 240, lucas: 225, imara: 210, shirin: 195, tavita: 180, thandi: 170, keoni: 155, brant: 145, cati: 135,
  bex: 125, gani: 115, pilar: 108, felix: 95,
  georgie: 200, branden: 150, magnus: 140, fiona: 135, gideon: 130, inya: 120, rana: 115, eberhart: 110, junho: 90, noor: 85, ashton: 85,
  dmitri: 85, freya: 80, tobias: 80, livvie: 80, teobalt: 75, mikoto: 75, sammy: 70, tomi: 70, viktor: 65, jessica: 55, hedda: 55,
  pippa: 50, sunny: 50, leona: 50, maisie: 50, trixie: 50, rafa: 50, cas: 50, nathan: 45, ed: 45, anni: 45, baylee: 35, eloise: 35,
  freddie: 60, victoria: 25, marit: 15
};
// Marit ist DIE schwächste Spielerin (Spielgestalter 9.12.2026). Victoria will gar nicht „gut“ spielen, ist aber mit ihrer geduldigen
// Art gegen ungeduldige Spieler fast unschlagbar (Rallye-Ende: schlägt Sunny, 97t-rally-teams.js). EDGE gilt nur in dieser Paarung.
const IMPATIENT = new Set(["sunny", "ashton", "nathan", "ed", "viktor", "trixie", "magnus"]);
const EDGE = (id, opp) => (id === "victoria" && IMPATIENT.has(opp)) ? 8 : 1;
// Ehrgeiz (0–1): wie oft jemand ranked fordert; ab 0,6 fordert er Rowan auch von oben
const COMP = { inya: .95, magnus: .9, priya: .85, gideon: .8, rana: .8, dom: .7, willas: .7, eberhart: .7, octavia: .6, fiona: .6,
  tariq: .6, brant: .6, kenji: .6, nathan: .55, jessica: .5, ashton: .5, branden: .5, junho: .5, sebastian: .4, dmitri: .4, imara: .4,
  victoria: .05, marit: .3, georgie: .25, saoirse: .1, felix: .05, tomi: .05 };
const COMP_OF = (id) => COMP[id] != null ? COMP[id] : .3;
const GROW = { duel: 1.04, trade: 1.02, gift: 1.02 };
const STRENGTH = (s, id) => (STR[id] || 60) * (V(s)["lsx_" + id] || 1);
function grow(s, id, kind) {
  if (!s || !STR[id] || !GROW[kind]) return;
  const v = V(s); v["lsx_" + id] = Math.round((v["lsx_" + id] || 1) * GROW[kind] * 10000) / 10000;
}
let ANCH = null;
function ANON(line) {
  if (!ANCH) { ANCH = Object.keys(UPPER).filter(id => id !== "lilia" && STR[id]).map(id => [UPPER[id], STR[id]]).sort((a, b) => a[0] - b[0]); ANCH.push([106, 75]); }
  if (line > 106) return 70;
  if (line <= ANCH[0][0]) return ANCH[0][1];
  for (let i = 1; i < ANCH.length; i++) { const [l1, v1] = ANCH[i - 1], [l2, v2] = ANCH[i];
    if (line <= l2) return Math.round(v1 * Math.pow(v2 / v1, (line - l1) / (l2 - l1))); }
  return 70;
}
const WINP = (a, b) => Math.pow(a, 3) / (Math.pow(a, 3) + Math.pow(b, 3));

// ═════════════════════ NPC-RANKED (Morgenlauf) ═════════════════════
const NO_SIM = new Set(["rowan", "lilia", "zeynep", "tomi"]);   // Tomi spielt außer beim Friday Night Draft keine Duelle
const FORMS = [];
// Form einer Figur an Tag d (FORM oben): { str, lose, win } aus allen eingetragenen Funktionen
function formOf(s, id, d) {
  let str = 1, lose = 0, win = 0;
  if (!FORMS.length) return { str, lose, win };
  const r = (HASH(SEED(s) + "|form|" + id + "|" + d) % 100000) / 100000;
  for (const f of FORMS) { let x = null; try { x = f(s, id, d, r); } catch (e) { x = null; } if (!x) continue;
    if (x.str > 0) str *= x.str; if (!lose && x.lose > 0) lose = Math.floor(x.lose); if (!win && x.win > 0) win = Math.floor(x.win); }
  return { str, lose: win ? 0 : lose, win };
}
// dieselben zwei Namen in den 7 Tagen vor Tag d schon gegeneinander (gestempelt oder im Lauf)?
const MET7 = (s, a, b, d) => !!a && !!b && ((s.vars || {}).lad_sw || []).some(p => p.length >= 5 && d - p[2] < 7 && p[2] <= d && ((p[3] === a && p[4] === b) || (p[3] === b && p[4] === a)));
function simDay(s, d, slot) {
  if (d === 19 || d === 20) return [];
  const rnd = RNG(HASH(SEED(s) + "|sim|" + d)), out = [], played = new Set();
  const lineOf = {}; for (const [r, id] of Object.entries(slot)) lineOf[id] = +r;
  const ids = Object.keys(STR).filter(id => !NO_SIM.has(id) && lineOf[id]).sort();
  const FX = {};
  const swap = (hi, lo) => { const idHi = slot[hi] || "", idLo = slot[lo] || "";
    if (idLo) slot[hi] = idLo; else delete slot[hi]; if (idHi) slot[lo] = idHi; else delete slot[lo];
    if (idLo) lineOf[idLo] = hi; if (idHi) lineOf[idHi] = lo;
    out.push([lo, hi, d, idLo, idHi]); };
  const play = (hi, lo) => {
    const idHi = slot[hi] || "", idLo = slot[lo] || "";
    const sHi = (idHi ? STRENGTH(s, idHi) * (FX[idHi] || 1) : ANON(hi)) * EDGE(idHi, idLo), sLo = (idLo ? STRENGTH(s, idLo) * (FX[idLo] || 1) : ANON(lo)) * EDGE(idLo, idHi);
    if (idHi) played.add(idHi); if (idLo) played.add(idLo);
    if (rnd() < WINP(sLo, sHi)) swap(hi, lo);
  };
  // Form (STORY.ladder.form): Stärkefaktoren, dann die erzwungenen Spiele vor dem übrigen Lauf (eigener Zufall, der Lauf bleibt gleich)
  for (const id of ids) {
    const fm = formOf(s, id, d); if (fm.str !== 1) FX[id] = fm.str;
    if (played.has(id) || (!fm.lose && !fm.win)) continue;
    const L = lineOf[id], tries = fm.lose ? [fm.lose, fm.lose + 1, fm.lose + 2] : Array.from({ length: fm.win }, (_, k) => fm.win - k);
    for (const n of tries) {
      const T = fm.lose ? L + n : L - n, o = slot[T];
      if (T < 2 || T > 144 || NO_SIM.has(o) || (o && played.has(o)) || MET7(s, id, o, d)) continue;
      played.add(id); if (o) played.add(o);
      if (fm.lose) swap(L, T); else swap(T, L);
      break;
    }
  }
  for (const id of ids) {
    if (played.has(id)) continue;
    const L = lineOf[id], r = rnd();
    if (r < .05 + .2 * COMP_OF(id)) {
      const up = rnd() < .75;
      for (let k = 0; k < 4; k++) {
        const off = 1 + Math.floor(Math.pow(rnd(), 1.6) * 20), T = up ? L - off : L + off, o = slot[T];
        if (T < 2 || T > 144 || NO_SIM.has(o) || (o && played.has(o))) continue;
        play(Math.min(L, T), Math.max(L, T)); break;
      }
    } else if (r > .96) {
      for (let k = 0; k < 4; k++) { const T = L + 1 + Math.floor(Math.pow(rnd(), 1.6) * 20); if (T > 144 || slot[T]) continue; play(L, T); break; }
    }
  }
  return out;
}
function ensure(s) {
  if (!s || !s.vars || s.day < 3) return;
  const v = s.vars, last = v.lad_sim || 1; if (last >= s.day - 1) return;
  if (!v.ladder && !(s.flags || {}).placement_done) return;
  for (let d = Math.max(2, last + 1, s.day - 60); d <= s.day - 1; d++) {
    const out = simDay(s, d, board(s).slot);
    if (out.length) { if (!(v.lad_sw || []).length) v.lad_l0 = MY(s); v.lad_sw = (v.lad_sw || []).concat(out); }
    v.lad_sim = d;
  }
}
STORY.afterMutate = STORY.afterMutate || [];
STORY.afterMutate.push(ensure);
function moves(s) {
  const f = s.flags || {}, known = (id) => !!id && !!f["met_" + id], ln = (id) => lineName(s, id);
  const L = ((s.vars || {}).lad_sw || []).filter(p => p[2] === s.day - 1 && p.length >= 5 && (known(p[3]) || known(p[4])));
  return L.slice(0, 6).map(([lo, hi, , w, l]) => w && l ? (known(w) ? ln(w) : "A name you don't know") + " took line " + hi + " from " + (known(l) ? ln(l) : "somebody you don't know")
    : w ? ln(w) + " climbed to line " + hi : ln(l) + " dropped to line " + lo);
}

// ═════════════════════ RANKED: REGELN ═════════════════════
const OPEN = (s) => s.day > 2 || (s.day === 2 && s.minutes >= HM("08:05"));
const HAS = (id) => { const D = STORY.duelTalk || {}; return D.hasDeck ? D.hasDeck(id) : false; };
const SPOKEN = { inya: "Inya Bell", junho: "Park Jun-ho", freddie: "Freddie Camara" };
const FORMAL = (id) => SPOKEN[id] || String(((STORY.world.cast || {})[id] || {}).name || id).replace(/\s*\(.*?\)/g, "").replace(/\s*"[^"]*"/g, "").replace(/\s+/g, " ").trim();
const NEED = (line) => line <= 8 ? 5 : line <= 20 ? 3 : 0;
// Campus-Gelände: alle Orte der Region „academy“ plus Campus-Räume ohne eigene Karte; Fähre, Stadt, Küste, Wildnis zählen nicht.
const CAMPUS_X = new Set(["rare_room", "spectral_suite", "trial_dome_2"]);
const ON_CAMPUS = (s) => { try { const id = s.location; if (CAMPUS_X.has(id)) return true; const P = STORY.places; let m = P.mapOf(id);
  if (!m && typeof CMAP !== "undefined" && CMAP && CMAP.placeOf) m = CMAP.placeOf(id); return !!m && P.regionOfMap(m) === "academy"; } catch (e) { return false; } };
const RANKED_TIME = (s) => s.minutes >= HM("15:00") && s.minutes < HM("22:00") && s.day !== 19 && s.day !== 20;
// ═════════════════════ SCHIEDSRICHTER (Rotation) ═════════════════════
// Dienstplan je Tag aus dem Startwert des Spielstands (unberechenbar, aber fest je Tag), zwei Schichten: 15–18 und 18–22 Uhr.
// Abends meist Zeynep (72 %), sonst eine Vertretung; nachmittags an 85 % der Tage eine Vertretung (wenn eine frei ist), sonst niemand. Vertretungen aus
// STORY.ladderRefs (50l-ladder-refs.js, Gewicht w), nur wer laut Bevölkerungsplan die ganze Schicht über nirgends sonst steht.
// Ms. Kirishima nur auf Bitte (Gesprächsoption bei ihr, selten ja, eine Stunde). Wer Dienst hat, steht am Stempeltisch der Terraces
// (Zeilen des Bevölkerungsplans und Kartenfiguren in 99z-ladder-event.js; Zeyneps eigene Abendzeile weicht an ihren freien Abenden).
const RL = () => STORY.ladderRefs || {};
const SHIFTS = { pm: [HM("15:00"), HM("18:00")], eve: [HM("18:00"), HM("22:00")] };
const SHIFT = (s) => s.minutes >= SHIFTS.pm[0] && s.minutes < SHIFTS.pm[1] ? "pm" : s.minutes >= SHIFTS.eve[0] && s.minutes < SHIFTS.eve[1] ? "eve" : null;
let rotaBusy = false, probing = null; const rotaMemo = {};
// frei für die ganze Schicht: keine andere Zeile des Bevölkerungsplans aktiv und der Platz am Stempeltisch selbst gültig
// (keine Szene, die die Figur anderswo zeigt; Feierabend gilt im Dienst nicht, darum probing)
function freeFor(s, id, sh) {
  const A = STORY.ambient; if ((s.flags || {})["follow_" + id]) return false; if (!A || !A.PLAN || !A.active) return true;
  const [a, b] = SHIFTS[sh], probe = [id, "ref", "duel_terraces", ["campus_west", 54, 46], () => true, "00:00", "23:59"];
  probing = id;
  try {
    for (let t = a; t < b; t += 30) { const s2 = Object.assign({}, s, { minutes: t });
      for (const r of A.PLAN) if (r[0] === id && r[1] !== "ref" && A.active(r, s2)) return false;
      if (!A.active(probe, s2)) return false; }
    return true;
  } finally { probing = null; }
}
function rota(s) {
  if (!s || s.day < 2) return { pm: null, eve: null };
  const key = SEED(s) + "|" + s.day; if (rotaMemo[key]) return rotaMemo[key];
  if (rotaBusy) return { pm: null, eve: "zeynep" };
  rotaBusy = true;
  try {
    const pool = Object.keys(RL()).filter(id => (RL()[id].w || 0) > 0);
    const pickFor = (sh, not) => { const C = pool.filter(id => id !== not && freeFor(s, id, sh)); if (!C.length) return null;
      const sum = C.reduce((a, id) => a + RL()[id].w, 0); let x = (DICE(s, "ref" + sh + "p") % 10000) / 10000 * sum;
      for (const id of C) { if ((x -= RL()[id].w) < 0) return id; } return C[C.length - 1]; };
    const pm = (DICE(s, "refpm") % 100) < 85 ? pickFor("pm", null) : null;
    const eve = (DICE(s, "refeve") % 100) < 72 ? "zeynep" : pickFor("eve", pm);
    return (rotaMemo[key] = { pm, eve });
  } finally { rotaBusy = false; }
}
function onDuty(s, id) {
  if (probing) return probing === id;
  if (!s || rotaBusy || !RANKED_TIME(s)) return false;
  if (id === "hana") { const v = V(s); return v.lad_kiri === s.day && s.minutes < (v.lad_kiri_until || 0); }
  const sh = SHIFT(s); return !!sh && rota(s)[sh] === id;
}
const zeynepOff = (s) => !!s && s.day >= 2 && !rotaBusy && rota(s).eve !== "zeynep";
const REF = (s) => { const A = STORY.ambient; if (!A || !A.at || !RANKED_TIME(s)) return null;
  if (onDuty(s, "hana") && A.at("hana", s) === "ref") return "hana";
  if (A.at("zeynep", s) === "terraces") return "zeynep";
  for (const id of Object.keys(RL())) if (id !== "zeynep" && id !== "hana" && onDuty(s, id) && A.at(id, s) === "ref") return id;
  return null; };
const REF_TILL = (s) => { const r = REF(s); if (!r) return "";
  return r === "hana" ? "[[hana|The woman with the wrist brace]] has the stamp for the hour." : "[[" + r + "|" + (RL()[r].alias || "The referee") + "]] has the stamp till " + (SHIFT(s) === "pm" ? "six" : "ten") + "."; };
function CAN(s, id) {
  if (!s || id === "rowan" || !OPEN(s) || !HAS(id)) return false;
  if (!RANKED_TIME(s) || !ON_CAMPUS(s) || !REF(s)) return false;
  const f = s.flags || {}; if (!f["met_" + id] || f["follow_" + id]) return false;
  const o = LINE(s, id); if (!o) return false;
  return Math.abs(o - MY(s)) <= 20;
}
// Aufstieg höchstens alle drei Tage (Spielgestalter 14.12.2026; vorher einmal je Woche). Weiter: ein Ranked-Spiel je Tag (lad_day),
// derselbe Gegner höchstens einmal in sieben Tagen (lad_vs_<id>).
const CLIMB_DAYS = 3;
const CLIMB_WAIT = (s) => { const v = V(s); return v.lad_up != null && s.day - v.lad_up < CLIMB_DAYS; };
function VERDICT(s, id) {
  const v = V(s), m = s.minutes, o = LINE(s, id), me = MY(s);
  if (id === "zeynep" || id === REF(s)) return "stamp";
  if ((s.day === 19 || s.day === 20) && m >= 510 && m < 1050) return "cup";
  if (m < HM("15:00")) return "early";
  if (m >= HM("22:00") || m < HM("07:00")) return "late";
  if (v.lad_day === s.day) return "today";
  if (v["lad_vs_" + id] != null && s.day - v["lad_vs_" + id] < 7) return "same";
  if (o < me && CLIMB_WAIT(s)) return "week";
  if (o < me && (v.lad_w || 0) < NEED(o)) return "ledger";
  return "yes";
}
// Regel-Absagen (für alle gleich; die Figur sagt sie, eigene Fassungen in 50l-ladder-lines.js unter rules)
const RULE = {
  stamp: "\"I hold the stamp, Vance. Somebody holding the stamp doesn't play for lines.\" Zeynep doesn't look up from the ledger. \"Practice games, any time. Not that.\"",
  cup: "\"Not during the Cup. Nobody stamps anything till it's over.\"",
  early: "\"Zeynep stamps from three. Find me after three and we'll play it.\"",
  late: "\"The registrar's shut. Ask me tomorrow, after three.\"",
  today: "\"You've had your stamped game today. One a day, Zeynep won't take a second. Tomorrow.\"",
  same: (s, id) => "\"We played for lines on day " + V(s)["lad_vs_" + id] + ". A week between the same two names: it's in Zeynep's notes. Day " + (V(s)["lad_vs_" + id] + 7) + ", then.\"",
  week: (s) => "\"You took a line on day " + V(s).lad_up + ". Three days before you climb from it again, that's the note.\" A shrug. \"Defend it till then. Ask me on day " + (V(s).lad_up + 3) + ".\"",
  ledger: "\"Up here we can turn down anybody without a page in the ledger. I'm turning you down.\" Not unkindly. \"Come back with more stamped wins.\""
};
const YES_GEN = [
  "\"In range, said aloud. That's that, then.\" A nod at the hill. \"Terraces.\"",
  "\"Ranked?\" A look at you, a longer one at the board. \"Fine. Bring the good deck.\"",
  "\"Nobody loses a line for saying yes.\" A shrug. \"Let's go and get it stamped.\""
];
const own = (id, k) => { const L = LL(id); return k === "stamp" ? (L.stamp || null) : (L[k] || (L.rules || {})[k] || null); };

// ═════════════════════ RANKED: SZENEN ═════════════════════
const RTX = (s, k) => { const r = RL()[V(s).lr_ref] || RL().zeynep || {}; return r[k] || ""; };
const RNAME = (r) => String(((STORY.world.cast || {})[r] || {}).name || r);
const RALIAS = (r) => (RL()[r] || {}).alias || (typeof DATA !== "undefined" && DATA.alias && DATA.alias[r]) || "Referee";
const LAND = "The Duel Terraces step down the hillside under the striped awnings. ";   // nur vor dem ersten gestempelten Spiel
// Ankunft am Tisch, Kennenlernen, Eröffnung und Regeln, je Schiedsrichter eine kleine Szene (aus der Ranked-Szene aufgerufen)
for (const r of Object.keys(RL())) {
  const R = RL()[r], say = (text, o) => Object.assign({ say: r, alias: RALIAS(r), text }, o || {});
  const steps = [
    { show: r }, N((s) => (V(s).lad_n ? "" : LAND) + R.table),
    say(R.meet, { when: (s) => !(s.flags || {})["met_" + r] }), Object.assign(MET(r, RNAME(r)), { when: (s) => !(s.flags || {})["met_" + r] }),
    say((s) => { const o = V(s).lr_opp; return o ? R.open(lineName(s, "rowan"), lineName(s, o), MY(s), LINE(s, o)).replace(/\.\.(?!\.)/g, ".") : R.duty; }),
    ...(R.rules ? R.rules.map(x => say(x, { when: (s) => !s.flags.lad_rules }))
      : [N("[[" + r + "|" + RALIAS(r) + "]] reads you the registrar's notes off the inside cover of the ledger, word for word: one stamped game a day per player; the same two names once a week; a line taken is defended at once but climbed from only three days later; and the top twenty may turn down anybody short of three stamped wins, the top eight anybody short of five.", { when: (s) => !s.flags.lad_rules })]),
    say(R.known, { when: (s) => !!s.flags.lad_rules })
  ];
  scene("ladref_open_" + r, { steps });
  // am Stempeltisch angesprochen (im Dienst)
  scene("ladref_talk_" + r, { steps: [
    say(R.meet, { when: (s) => !(s.flags || {})["met_" + r] }), Object.assign(MET(r, RNAME(r)), { when: (s) => !(s.flags || {})["met_" + r] }),
    say(R.duty), { time: 2 } ] });
}

// ── NACH DEM SPIEL (Spielgestalter 14.12.2026: „Nach einem Ranked Game, wenn man auf den Terraces landet, sollte der Gegner auch dort
//    sein. Je nach Fall sollte er dann weggehen (dahin, wo er sein sollte), bleiben oder eine kurze Interaktion beginnen.“) ──
// Nach dem Spiel (Uhr schon +30) stehen beide auf der Karte vor den Terraces (Zwischenszene, POST_R/POST_O). Der Fall (vars.lr_post):
//   · "go":   Der Bevölkerungsplan (91-ambient.js) hat die Figur jetzt anderswo, oder es ist nach 21:15 → Abschiedszeile (92-farewell.js,
//             mit Ziel, wenn bekannt), danach geht sie beim Szenenende (cutLeave) sichtbar zur Tür bzw. zum Kartenrand ihres Platzes.
//   · "here": Ihr Platz ist ohnehin auf den Terraces → sie geht dorthin.
//   · "stay": nichts vor → sie bleibt bis zu 40 Minuten (höchstens bis 21:45) bei den Terraces stehen (Kartenobjekt ladpost_<id>,
//             verdrängt ihre übrigen Plätze; Ansprechen: eine Zeile zum Spiel, danach ihr gewohntes amb_<id>).
//   · "talk": wie "stay", aber sie spricht Rowan gleich an: eine kurze Wahl (Zuneigung je nach Art, STORY.duelPrize.backType).
// VARS: lr_post, lad_post (Figur), lad_post_d, lad_post_to, lad_post_w (1 = Rowan hat gewonnen).
const POST_R = [56, 46], POST_O = [58, 46];
const POST_KIND = (id) => { const t = (STORY.duelPrize && STORY.duelPrize.backType) || {}; return t[id] || "friendly"; };
// Wo die Figur jetzt stünde: erst ein sichtbares Kartenobjekt einer Szene (Gesprächsplätze, Ereignisse), dann der Bevölkerungsplan
const SEEN = (o, s) => { try { return typeof o.when === "function" ? !!o.when(s) : (o.when == null || (typeof cmpCond === "function" && cmpCond(s, o.when))); } catch (e) { return false; } };
const planLid = (s, id) => {
  for (const [lid, l] of Object.entries(STORY.world.locations)) for (const o of (l.objects || [])) {
    if (o._amb || o.sprite !== id || String(o.id || "").indexOf("ladpost_") === 0) continue;
    if (SEEN(o, s)) return lid; }
  const A = STORY.ambient; if (!A || !A.PLAN) return null;
  for (const r of A.PLAN) if (r[0] === id && A.active(r, s)) return r[2]; return null; };
const postCase = (s, id) => { const lid = planLid(s, id);
  if (lid === "duel_terraces") return "here";
  if (lid || s.minutes >= HM("21:15")) return "go";
  return DICE(s, "post" + id) % 2 ? "talk" : "stay"; };
// Allgemeine Zeilen; eigene je Figur in 50l-ladder-lines.js unter post { won, lost, again, good, gloat, next }. Die Zeilen in *_LINE nur, wenn
// das Spiel die Zeilen auf der Tafel getauscht hat (vars.lad_post_mv: 1 Rowan ist aufgestiegen, -1 er hat seine verloren).
const POST_WON = [   // Rowan hat gewonnen (die Figur spricht)
  "\"Still going over that last turn.\" A rueful look back at the steps. \"Good game.\"",
  "\"You played that cleaner than I did.\" A shrug. \"Annoying. Good game.\""];
const POST_WON_LINE = ["\"I'll have that line back, you know.\" Said without heat. \"Not today. But I will.\""];
const POST_LOST = [  // Rowan hat verloren
  "\"Good game. You made me work for it.\"",
  "\"You nearly had me in the middle there.\" A grin. \"Nearly.\""];
const POST_LOST_LINE = ["\"You'll want that line back. I'd want it back.\""];
const POST_AGAIN = [
  "\"Still here. Still thinking about that game.\"",
  "\"I'm watching the next lot.\" A nod at the tables. \"Somebody's about to blunder. I can feel it.\""];
const POST_GOOD = [
  "\"It was, wasn't it.\" A quick, real smile. \"Again sometime.\"",
  "\"Yeah. It was.\" Something in the shoulders comes down an inch.",
  "\"I'd play that one again tomorrow.\""];
const post = (id, k) => (LL(id).post || {})[k] || null;
const postLine = (s, id) => { const w = V(s).lad_post_w === 1, mv = V(s).lad_post_mv || 0, own1 = post(id, w ? "won" : "lost"); if (own1) return own1;
  const L = w ? POST_WON.concat(mv === 1 ? POST_WON_LINE : []) : POST_LOST.concat(mv === -1 ? POST_LOST_LINE : []); return L[DICE(s, "pl" + id) % L.length]; };
const goLine = (s, id) => { const F = STORY.farewell; let t = null;
  try { if (F && F.line) t = F.line(id, s, { lid: planLid(s, id) }); } catch (e) {}
  return t || "\"Right. I'm off.\" A nod back at the Terraces. \"Good game.\""; };
const KEEN = (id) => POST_KIND(id) === "proud" || POST_KIND(id) === "keen";
function AFTER_GAME(id) {
  const sp = () => (typeof spriteOf === "function" ? spriteOf(id) : id);
  const won = (s) => V(s).lad_post_w === 1;
  const isK = (k) => (s) => V(s).lr_post === k && s.location === "duel_terraces";
  return [
    { run: (s) => { const v = V(s);
      v.lr_post = postCase(s, id);
      if (v.lr_post === "stay" || v.lr_post === "talk") { v.lad_post = id; v.lad_post_d = s.day; v.lad_post_to = Math.min(s.minutes + 40, HM("21:45")); }
      else delete v.lad_post; } },
    { when: (s) => s.location === "duel_terraces", fx: async (CUT) => {
      if (!CUT || typeof CMAP === "undefined" || !CMAP) return;
      await CUT.start({ map: "campus_west", at: POST_R, face: 1, actors: [{ id: sp(), at: POST_O, face: -1 }] }); } },
    { when: isK("go"), say: id, text: (s) => goLine(s, id) },
    { when: isK("talk"), say: id, text: (s) => postLine(s, id) },
    { when: isK("talk"), run: (s) => { V(s).lad_post_seen = id + "|" + s.day; } },   // danach angesprochen: POST_AGAIN, nicht dieselbe Zeile
    { when: isK("talk"), choice: [
      { text: "\"Good game.\"", steps: [AFF(id, 1, "You were a good sport after a ranked game"), { say: id, text: post(id, "good") || ((s) => POST_GOOD[DICE(s, "pg" + id) % POST_GOOD.length]) }] },
      { text: "\"I had it the whole time.\"", when: won, steps: [{ when: () => KEEN(id), say: id, text: post(id, "gloat") || "\"Of course you did.\" A dry look. \"Enjoy it while it lasts.\"" },
        Object.assign(AFF(id, -1, "You gloated after a ranked game"), { when: () => !KEEN(id) }), { when: () => !KEEN(id), say: id, text: post(id, "gloat") || "\"Right.\" A little flatter than before. \"Well done, I suppose.\"" }] },
      { text: "\"Next time it's mine.\"", when: (s) => !won(s), steps: [Object.assign(AFF(id, 1, "You took a ranked loss like a rival"), { when: () => KEEN(id) }),
        { when: () => KEEN(id), say: id, text: post(id, "next") || "\"Good. I'd be bored otherwise.\"" }, { when: () => !KEEN(id), say: id, text: post(id, "next") || "\"Ha. We'll see.\"" }] },
      { text: "Just nod and keep walking.", steps: [] } ] },
    { when: isK("talk"), talk: true, time: 1 }
  ];
}
function playScene(id) {
  const play = "ladr_play_" + id; if (STORY.scenes[play]) return play;
  const K = "lr_" + id;
  const swap = (won) => ({ run: (s) => {
    const v = V(s), me = MY(s), o = LINE(s, id);
    v["duelw_day_" + id] = s.day; v["duelw_n_" + id] = (v["duelw_n_" + id] || 0) + 1; if (won) v["duelw_w_" + id] = (v["duelw_w_" + id] || 0) + 1;
    v.lr_moved = 0;
    const moved = !!o && ((won && me > o) || (!won && me < o));
    if (moved) {
      if (!(v.lad_sw || []).length) v.lad_l0 = me;
      v.lad_sw = (v.lad_sw || []).concat([[me, o, s.day, won ? "rowan" : id, won ? id : "rowan"]]); v.ladder = o; v.lr_moved = won ? 1 : -1;
    }
    v.lad_post_mv = v.lr_moved;
    booked(s, id, won, moved && won);
  } });
  // Ab Tag 3 steht eine zweite Tafel auf dem Vorplatz der Terraces (99y-ladder-terraces.js)
  const where = (s) => s.day >= 3 ? "behind you on the forecourt" : "far up the hill, faint,";
  const result = [
    { when: (s) => V(s).lr_moved === 1, text: (s) => RTX(s, "stamp") + " The board clatters, " + where(s) + " two rows only. You are line " + RW(MY(s)) + " now." },
    { when: (s) => V(s).lr_moved === -1, text: (s) => "The stamp comes down, and " + where(s) + " the board clatters, two rows only: theirs and yours. You are line " + RW(MY(s)) + " now." },
    { when: (s) => !V(s).lr_moved && V(s).lr_won === 1, text: (s) => RTX(s, "stamp") + " Nothing moves on the board: you were above them, and you still are. A line defended." },
    { when: (s) => !V(s).lr_moved && V(s).lr_won !== 1, text: (s) => RTX(s, "stamp") + " Nothing moves on the board: they were above you already, and they've defended it." },
    { run: (s) => { delete V(s).lr_moved; delete V(s).lr_won; delete V(s).lr_opp; } }
  ];
  const after = (k) => own(id, k) ? [{ say: id, text: own(id, k) }] : [];
  const ps = [
    // Schiedsrichter der Schicht festhalten (gilt für das ganze Spiel), dann auf die Terraces (vom Dome-Gelände drei Minuten, sonst zehn)
    { run: (s) => { const v = V(s); v.lr_ref = REF(s) || v.lr_ref || "zeynep"; v.lr_opp = id; } },
    { when: (s) => s.location !== "duel_terraces", run: (s) => { s.minutes += PL_HERE(s) ? 3 : 10; } },
    { when: (s) => s.location !== "duel_terraces", goto: "duel_terraces" },
    ...Object.keys(RL()).map(r => ({ when: (s) => V(s).lr_ref === r, scene: "ladref_open_" + r })),
    { flag: "lad_rules" },
    ...DP_ASK(id, K, [], Object.assign({}, ((STORY.duelTalk && STORY.duelTalk.lines[id]) || {}).stakes || {}, { ranked: true })),   // Ablehnen = nur ohne Nebeneinsatz (49-card-gifts.js, RANKED)
    { when: (s) => V(s).dp_back === 1, jump: "back" },
    { duel: K, opponent: id, opponentName: FORMAL(id), mustWin: false,
      onWin: [N((s) => { const nm = "[[" + id + "|Your opponent]]", E = [
          "The last card goes down. " + nm + " looks at the board state for a moment longer than anybody needs to, then signs second, under your name.",
          "The last Hero across the table is gone. You sign first. The ledger goes round, and " + nm + " signs on the line under yours.",
          "It ends a turn sooner than you expected. " + nm + " waits while you sign, then takes the pen out of your hand and does the same."];
          return E[DICE(s, "end" + id) % E.length]; }),
        { run: (s) => { V(s).lr_won = 1; V(s).lad_post_w = 1; } }, swap(true), ...result, ...after("lost"), ...DP_PAY(id, true), NOTE(id, "Lost a stamped ranked game to you on the Terraces.")],
      onLose: [N((s) => "You sign second, under [[" + id + "|your opponent]]'s name. " + RTX(s, "blot")),
        { run: (s) => { V(s).lr_won = 0; V(s).lad_post_w = 0; } }, swap(false), ...result, ...after("won"), ...DP_PAY(id, false), NOTE(id, "Beat you in a stamped ranked game on the Terraces.")] },
    { time: 30 },
    ...AFTER_GAME(id),
    { end: true },
    { label: "back" }, { run: (s) => { delete V(s).dp_back; } },
    N((s) => RTX(s, "back")), { talk: true, time: 2 }, { end: true }
  ];
  const dstep = ps.find(x => x && x.duel);
  Object.defineProperty(dstep, "duel", { configurable: true, enumerable: true, get() { const st = (typeof S !== "undefined" && S) || null; return K + "_" + ((st && st.day) || 0); } });
  scene(play, { steps: ps });
  return play;
}
// Rowan fordert (ladr_<id>)
function rankedScene(id) {
  if (!HAS(id) || !(STORY.world.cast || {})[id]) return null;
  const name = "ladr_" + id; if (STORY.scenes[name]) return name;
  const codes = ["stamp", "cup", "early", "late", "today", "same", "week", "ledger"], play = playScene(id);
  const steps = [
    ME(() => "\"" + FORMAL(id) + ".\" You say it aloud, the way the rules want it. \"I'm challenging you. Ranked.\""),
    { run: (s) => { V(s).lr_v = VERDICT(s, id); } },
    ...codes.map(k => ({ when: (s) => V(s).lr_v === k, jump: k })),
    { run: (s) => { delete V(s).lr_v; } },
    { say: id, stay: true, text: own(id, "yes") || ((s) => YES_GEN[DICE(s, "yes" + id) % YES_GEN.length]) },   // „sets off for the Terraces“: geht mit Rowan, kein Abgang
    { scene: play },
    { end: true }
  ];
  for (const k of codes) {
    const t = (k === "stamp" ? own(id, k) || (RL()[id] && RL()[id].duty) : own(id, k)) || RULE[k];
    steps.push({ label: k }, { run: (s) => { delete V(s).lr_v; } }, { say: id, text: typeof t === "function" ? (s) => t(s, id) : t });
    if (k === "ledger") steps.push(N((s) => "You have " + WORDS(V(s).lad_w || 0) + " stamped " + ((V(s).lad_w || 0) === 1 ? "win" : "wins") + ". Line " + LINE(s, id) + " can ask for " + WORDS(NEED(LINE(s, id))) + "."));
    steps.push({ talk: true, time: 2 }, { end: true });
  }
  scene(name, { steps });
  return name;
}
STORY.talkExtra = STORY.talkExtra || [];
// Ms. Kirishima auf Bitte: nur wenn gerade niemand den Stempel hat; selten ja (22 %, höchstens einmal in sieben Tagen), eine Stunde
const KIRI_CAN = (s) => !!s && OPEN(s) && RANKED_TIME(s) && ON_CAMPUS(s) && !REF(s) && V(s).lad_day !== s.day && V(s).lad_kiri_ask !== s.day;
{
  const K = STORY.ladderKiri || {};
  scene("lad_kiri", { steps: [
    ME(K.ask),
    { run: (s) => { const v = V(s); v.lad_kiri_ask = s.day; v.lr_k = (v.lad_kiri_last == null || s.day - v.lad_kiri_last >= 7) && (DICE(s, "kiri") % 100) < 22 ? 1 : 0; } },
    { when: (s) => V(s).lr_k !== 1, jump: "no" },
    ...(K.yes || []).map((x, i, a) => ({ when: (s) => DICE(s, "kiriy") % a.length === i, say: "hana", text: x })),
    { run: (s) => { const v = V(s); v.lad_kiri = s.day; v.lad_kiri_until = s.minutes + 60; v.lad_kiri_last = s.day; delete v.lr_k; } },
    N("She takes the rulebook and goes, toward the Terraces, without checking whether you follow."), { exit: "hana" },
    { time: 2 }, { end: true },
    { label: "no" },
    ...(K.no || []).map((x, i, a) => ({ when: (s) => DICE(s, "kirin") % a.length === i, say: "hana", text: x })),
    { run: (s) => { delete V(s).lr_k; } }, { talk: true, time: 2 }, { end: true }
  ] });
  STORY.talkExtra.push((id) => id === "hana" ? [{ text: "Ask Ms. Kirishima to referee a ranked game.", hint: "Ranked", when: KIRI_CAN, steps: [{ scene: "lad_kiri" }] }] : []);
}
// Hinweis unter der Option (Spielgestalter 14.12.2026): ob ein Sieg Rowan aufsteigen ließe und auf welche Zeile.
const CLIMB_HINT = (s, id) => { const o = LINE(s, id), me = MY(s); if (!o) return "Ranked";
  if (o > me) return "Ranked · you defend line " + me;
  if (CLIMB_WAIT(s)) return "Ranked · no climbing before day " + (V(s).lad_up + CLIMB_DAYS);
  if ((V(s).lad_w || 0) < NEED(o)) return "Ranked · line " + o + " can ask for " + NEED(o) + " stamped wins first";
  return "Ranked · a win climbs you to line " + o; };
STORY.talkExtra.push((id) => { const sc = rankedScene(id); return sc ? [{ text: "Challenge [[" + id + "|them]] to a ranked game.", hint: (s) => CLIMB_HINT(s, id), when: (s) => CAN(s, id), steps: [{ scene: sc }] }] : []; });

// ═════════════════════ HERAUSFORDERUNGEN AN ROWAN ═════════════════════
function callers(s) {
  const v = V(s), f = s.flags || {}, me = MY(s), out = [];
  const climbed = CLIMB_WAIT(s), rf = REF(s);
  for (const id of Object.keys(STR)) {
    if (NO_SIM.has(id) || id === rf || !f["met_" + id] || f["follow_" + id] || !HAS(id)) continue;
    const o = LINE(s, id); if (!o || Math.abs(o - me) > 20) continue;
    if (v["lad_vs_" + id] != null && s.day - v["lad_vs_" + id] < 7) continue;
    if (v["lad_cd_" + id] === s.day) continue;
    const c = COMP_OF(id), w = o > me ? .2 + c : (c >= .6 && !climbed ? .25 * c : 0);
    if (w > 0) out.push([id, w]);
  }
  return out;
}
function soon(s) {                                          // steht in den nächsten 75 Minuten ein anderes Ereignis an?
  for (const ev of (STORY.world.events || [])) {
    if (!ev || ev.id === "lad_call" || ev.at || ev.from == null) continue;
    if (ev.once !== false && s.eventsDone && s.eventsDone[ev.id || ev.scene]) continue;
    if (ev.day != null && ev.day !== s.day) continue;
    if (typeof ev.when === "function") { let ok = false; try { ok = !!ev.when(s); } catch (e) { ok = true; } if (!ok) continue; }   // nur, was jetzt auch fällig werden kann
    const t = HM(ev.from); if (t > s.minutes && t <= s.minutes + 75) return true;
  }
  return false;
}
function due(s) {
  const v = V(s);
  if (!s || s.day < 3 || s.day === 19 || s.day === 20 || v.lad_call === s.day || v.lad_day === s.day) return false;
  const at = HM("15:10") + (DICE(s, "at") % 346);           // bis 20:55; ob dann ein Schiedsrichter Dienst hat, entscheidet REF
  // nur in den 40 Minuten nach der gewürfelten Uhrzeit: wer dann nicht greifbar ist (Szene, außerhalb, anderes Ereignis steht an),
  // verpasst sie für heute; sonst stauten sich die Herausforderungen hinter festen Ereignissen und würden wieder berechenbar
  if (s.minutes < at || s.minutes >= at + 40 || s.minutes >= HM("21:00") || !ON_CAMPUS(s) || !REF(s)) return false;
  const C = callers(s); if (!C.length) return false;
  const sum = C.reduce((a, c) => a + c[1], 0), chance = Math.min(.35, .1 * sum);
  if ((DICE(s, "roll") % 1000) / 1000 >= chance) return false;
  return !soon(s);
}
function pick(s) {
  const C = callers(s); if (!C.length) return null;
  const sum = C.reduce((a, c) => a + c[1], 0); let x = (DICE(s, "pick") % 10000) / 10000 * sum;
  for (const [id, w] of C) { if ((x -= w) < 0) return id; } return C[C.length - 1][0];
}
const CALL_IDS = Object.keys(STR).filter(id => !NO_SIM.has(id));
for (const id of CALL_IDS) {
  if (!rankedScene(id)) continue;
  const play = playScene(id), L = LL(id);
  scene("ladc_" + id, { steps: [
    { say: id, text: L.call || ((s) => "\"" + FORMAL(id) + " challenges Rowan Vance. Ranked.\" Said aloud, by name, to your face, the way the rules want it.") },
    N((s) => { const me = MY(s), o = LINE(s, id); return "Line " + o + " challenging line " + me + ": " + (o > me ? WORDS(o - me) + " below you" : WORDS(me - o) + " above you") + ", inside twenty. " + REF_TILL(s); }),
    { choice: [
      { text: "\"Accepted. Terraces.\"", hint: "Ranked", steps: [ME("\"Accepted. Terraces.\""), { scene: play }] },
      { text: "\"Not today.\"", steps: [ME("\"Not today.\""),
        { run: (s) => { V(s)["lad_cd_" + id] = s.day; } },
        { say: id, text: L.declined || (COMP_OF(id) >= .6 ? "\"Your call. It'll keep. I won't, for long.\"" : "\"Another day, then.\"") },
        ...(COMP_OF(id) >= .6 ? [AFF(id, -1, "Turned down their ranked challenge")] : []),
        { time: 2 }] }
    ] }
  ] });
}
scene("lad_call", { steps: [
  { run: (s) => { const v = V(s); v.lad_call = s.day; v.lad_c = pick(s) || ""; } },
  ...CALL_IDS.filter(id => STORY.scenes["ladc_" + id]).map(id => ({ when: (s) => V(s).lad_c === id, scene: "ladc_" + id })),
  { run: (s) => { delete V(s).lad_c; } }
] });

// ═════════════════════ DIE TAFEL LESEN ═════════════════════
const INRANGE = (s) => { const b = board(s).slot, me = MY(s), out = [];
  for (const [r, id] of Object.entries(b)) { const n = +r; if (id === "rowan" || Math.abs(n - me) > 20) continue; out.push([n, id]); }
  return out.sort((a, c) => a[0] - c[0]); };
// Die Tafel als Bild (Spielgestalter 14.12.2026: „statt einer Text-Liste ein Bild des Leaderboards … mit allen bekannten Namen sichtbar
// und anderen Einträgen als unkenntlich. Man sollte auf einen Blick das ganze Leaderboard überblicken können“). Alle 144 Zeilen in sechs
// Spalten; lesbar sind Rowan und alle, deren Namen er kennt (met_/S.named), alle anderen nur als Balken. Rowans Zeile in Gold, die
// Reichweite (±20 Zeilen) gerahmt. Klick oder Taste schließt. Nur DOM mit Palettenfarben (CSS-Variablen), harte Rahmen, keine Animation.
const hash = (t) => { let h = 7; for (let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) >>> 0; return h; };   // feste Balkenlänge je Zeile
const KNOWN = (s, id) => id === "rowan" || !!(s.flags || {})["met_" + id] || !!(s.named && s.named[id]);
function showBoard(s) {
  return new Promise((res) => {
    const o = typeof document !== "undefined" && document.getElementById("overlay"); if (!o) { res(); return; }
    const b = board(s).slot, me = MY(s), esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
    const cell = (n) => { const id = b[n], mine = id === "rowan", near = Math.abs(n - me) <= 20 && !mine, k = id && KNOWN(s, id);
      const w = 38 + (hash("lb" + n) % 46);
      return '<div class="lbr' + (mine ? " me" : near ? " near" : "") + '"><span class="lbn">' + n + '</span>' +
        (k ? '<span class="lbt">' + esc(lineName(s, id)) + '</span>' : '<span class="lbx" style="width:' + w + '%"></span>') + "</div>"; };
    let cols = ""; for (let c = 0; c < 6; c++) { let rows = ""; for (let r = 1; r <= 24; r++) rows += cell(c * 24 + r); cols += '<div class="lbc">' + rows + "</div>"; }
    o.innerHTML = '<style>#overlay>div.lbw{max-width:none;width:min(1240px,96vw);max-height:none;padding:10px 12px;background:var(--bg);border:0;box-shadow:0 0 0 3px var(--text),0 0 0 6px #000}' +
      '.lbh{display:flex;justify-content:space-between;font-family:var(--title);color:var(--text);font-size:18px;margin:0 2px 8px}.lbh i{font-style:normal;color:var(--dim);font-size:14px}' +
      '.lbg{display:grid;grid-template-columns:repeat(6,1fr);gap:6px}.lbc{display:grid;gap:2px}' +
      '.lbr{display:flex;align-items:center;gap:6px;height:clamp(14px,2.6vh,22px);padding:0 4px;background:#000;box-shadow:0 0 0 1px var(--panel2);font-family:var(--title);font-size:clamp(10px,1.9vh,14px);color:var(--text);white-space:nowrap;overflow:hidden}' +
      '.lbr.near{box-shadow:0 0 0 1px var(--edge)}.lbr.me{box-shadow:0 0 0 2px var(--gold)}.lbr.me .lbt,.lbr.me .lbn{color:var(--gold)}' +
      '.lbn{color:var(--dim);min-width:2.2em;text-align:right}.lbt{overflow:hidden;text-overflow:clip}.lbx{display:block;height:40%;background:var(--panel2)}</style>' +
      '<div class="lbw"><div class="lbh"><span>THE LADDER · 144 LINES</span><i>gold: you · framed: within twenty lines · click to close</i></div><div class="lbg">' + cols + "</div></div>";
    o.hidden = false; try { if (typeof sfx === "function") sfx("ui_prompt_open", 0.4); } catch (e) {}
    const close = (e) => { if (e && e.type === "keydown" && !/^( |Enter|Escape)$/.test(e.key)) return; removeEventListener("pointerdown", close, true); removeEventListener("keydown", close, true);
      if (e) { e.preventDefault(); e.stopPropagation(); } o.hidden = true; o.innerHTML = ""; res(); };
    setTimeout(() => { addEventListener("pointerdown", close, true); addEventListener("keydown", close, true); }, 250);
  });
}
const BOARD_FX = { fx: async (CUT, st) => { try { await showBoard(st || (typeof S !== "undefined" ? S : null)); } catch (e) { console.warn(e); } } };
const RANGE_STEPS = [
  BOARD_FX,
  N((s) => { const v = V(s), n = v.lad_n || 0, w = v.lad_w || 0;
    const parts = [n ? "Stamped ranked games: " + n + ", " + w + " won." : "No stamped ranked games yet."];
    if (v.lad_day === s.day) parts.push("You've had today's.");
    if (CLIMB_WAIT(s)) parts.push("You climbed on day " + v.lad_up + "; the next climb waits for day " + (v.lad_up + 3) + ".");
    return parts.join(" "); }),
  N((s) => { if (s.day === 19 || s.day === 20) return "A card pinned to the corner: NO STAMPS DURING THE CUP.";
    const r = rota(s), nm = (id) => id ? lineName(s, id) : "nobody";
    return "On a card pinned to the corner, today's stamp rota, in pencil: three to six, " + nm(r.pm) + "; six to ten, " + nm(r.eve) + "."; }),
  { when: (s) => !s.flags.lad_rules, text: "Pinned under the notice, a second sheet in a square, careful hand: REGISTRAR'S NOTES. Results stamped from three to ten, at the registrar's table on the Terraces, by the registrar or by whoever holds the stamp that shift (see the rota card): no stamp, no ranked game. One stamped game per player per day. The same two names once in seven days. A line taken may be defended at once, but not climbed from for three days." },
  { when: (s) => !s.flags.lad_rules, text: "Lines one to twenty may decline a challenger with fewer than three stamped wins; lines one to eight, fewer than five. Z. ARSLAN, REGISTRAR." },
  { flag: "lad_rules" }
];
scene("lad_range", { steps: RANGE_STEPS });
scene("lad_board", {
  background: "quad",
  steps: [
    N("The ladder board: a hundred and forty-four rows of black flaps in a white frame. Line one, MANN, L., and under it the gap, one row deep."),
    ...RANGE_STEPS.slice(0, 1),
    N((s) => { const me = MY(s); return "Yours: " + me + " " + lineName(s, "rowan") + " Within twenty lines: " + Math.max(1, me - 20) + " to " + Math.min(144, me + 20) + "."; }),
    { when: (s) => moves(s).length > 0, text: (s) => "Since yesterday's run: " + moves(s).join(" · ") + "." },
    ...RANGE_STEPS.slice(1),
    { time: 2 }
  ]
});
// Hintergrund: die Tafel, vor der Rowan steht (Uhrturm oder Vorplatz der Terraces, 99y-ladder-terraces.js)
Object.defineProperty(STORY.scenes.lad_board, "background", { configurable: true, enumerable: true, get() { const st = (typeof S !== "undefined" && S) || null;
  return st && st.location === "duel_terraces" ? "duel_terraces" : "quad"; } });
if (STORY.scenes.or_board_read) {                           // die Tafel an Tag 2 (50-orientation.js) zeigt am Ende die Reichweite
  const st = STORY.scenes.or_board_read.steps, i = st.findIndex(x => x && x.time != null && Object.keys(x).length === 1);
  st.splice(i < 0 ? st.length : i, 0, { scene: "lad_range" });
}
if (typeof window !== "undefined") {                       // Stelle am Uhrturm ab Tag 3 (an Tag 2 or_board_read)
  window.ppSpotProviders = window.ppSpotProviders || [];
  window.ppSpotProviders.push(() => {
    const st = (typeof S !== "undefined") ? S : null;
    if (!st || st.day < 3) return [];
    return [{ id: "quad:lad_board", label: "The ladder board", map: "campus_core", tx: 27, ty: 25, lid: "quad", action: { id: "lad_board", scene: "lad_board" } }];
  });
}

STORY.ladder = { board, rank, rankOn, line: lineName, my: MY, booked, grow, surname: (id) => SUR_UP[id] || null, form: FORMS,
  // intern (Tests): Regeln, Zufall, Simulation
  can: CAN, verdict: VERDICT, referee: REF, onCampus: ON_CAMPUS, onDuty, rota, zeynepOff, need: NEED, ensure, moves, due, pick, callers, sim: simDay, anon: ANON, upper: UPPER, _str: STRENGTH, _dice: DICE };
// Nach dem Spiel bei den Terraces stehen bleiben (NACH DEM SPIEL, "stay"/"talk"): ein Kartenobjekt je Figur, solange lad_post sie nennt.
{
  const Lc = STORY.world.locations;
  if (Lc.duel_terraces) {
    const objs = (Lc.duel_terraces.objects = Lc.duel_terraces.objects || []);
    for (const id of Object.keys(STORY.world.cast || {})) {
      if (!HAS(id)) continue;
      const nm = "ladpost_" + id, seen = "lad_post_seen";
      scene(nm, { steps: [
        { when: (s) => V(s)[seen] !== id + "|" + s.day, say: id, text: (s) => postLine(s, id) },
        { when: (s) => V(s)[seen] === id + "|" + s.day, say: id, text: post(id, "again") || ((s) => POST_AGAIN[DICE(s, "pa" + id) % POST_AGAIN.length]) },
        { run: (s) => { V(s)[seen] = id + "|" + s.day; } },
        { talk: true, time: 1 } ] });
      const on = (s) => { const v = V(s); return v.lad_post === id && v.lad_post_d === s.day && s.minutes < (v.lad_post_to || 0); };
      const name = (STORY.world.cast[id] && STORY.world.cast[id].name) || id;
      const alias = (typeof DATA !== "undefined" && DATA.alias && DATA.alias[id]) || "Somebody";
      const base = { sprite: id, scene: nm, spot: ["campus_west", POST_O[0], POST_O[1]], free: true };
      objs.push(Object.assign({}, base, { id: nm, label: alias, when: (s) => on(s) && !s.flags["met_" + id] }));
      objs.push(Object.assign({}, base, { id: nm + "_m", label: name, when: (s) => on(s) && !!s.flags["met_" + id] }));
    }
  }
}
})(defineWorld, defineScene);
</script>
