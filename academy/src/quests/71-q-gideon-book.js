<script>/* 71-q-gideon-book.js */
// ═══════════════════════════════════════════════════════════════════════════════════════════════════
// GESCHLOSSENES MODUL: Das Terrassenbuch der Spectral-Terrasse und zwei Kleinigkeiten an der Wand der Welt (Quest „The File“,
// 71-q-gideon.js; QUESTS.md › Gideon, [NEU]). Spielgestalter 10.12.2026 („Neue Dinge gibt es rückwirkend“): Das Buch lag schon immer dort.
// Story-Dateien müssen diese Datei NICHT lesen; sie benutzen nur die Schnittstelle unten.
//
// DAS TERRASSENBUCH (Kanon ab hier): ein in dunkles Leder gebundenes Gästebuch auf einem hölzernen Pult gleich rechts neben der
//   Glastür des Towers („the terrace door“: dort, wo die Bewohner auf die Terrasse treten), ein Stift an einer Messingkette. Es setzt die Regel
//   „Residents and their guests“ um (91-ambient.js, talk_gideon_evening1): Bewohner ab sechzehn tragen ihre Gäste ein, mit Uhrzeit, und
//   zeichnen ab; Gäste nach 18:00. Spalten: Tag, Zeit, Bewohner, Gast, Gast hinaus. Georgie (vierzehn) darf niemanden eintragen.
//   Gideon hat bis zur Quest NIE jemanden eingetragen (sein Name steht auf keiner Seite in der Gästespalte); Anni auch nicht.
//   Laufzeit-Sprite in Kartenpixeln (Pult mit Buch, Tag-, Dämmer- und Nachtfassung), Klickstelle „The terrace book“
//   (Karte spectral, Ort spectral_terrace). Klick: Szene terracebook_read: die letzten Einträge (feste Bewohner-Gast-Paare, reihum nach
//   Tag), weiter vorn Rowans eigene Einträge, wenn ihn jemand mitgenommen hat (Jessicas Tee an Tag 4, jessica_tea gespielt), und
//   was andere Dateien mit sign() eingetragen haben (Gideons Eintrag aus der Quest).
// CATIS POSTHEFT: Messingwaage und kleines Heft auf dem Postschalter im Campus Store (gate__1, auf dem Tresen i_mail). Nur Sprite, kein
//   Klick; die Zeile, in der Cati wiegt und die Gramm ins Heft schreibt, steht schon in 96-mail.js.
// ZEYNEPS LEDGER: der Klapptisch oben an den Stufen der Duel Terraces (campus_west, links von Zeyneps Platz 54/46) mit dem schwarzen
//   Ledger, Stempel und Thermosflasche. Nur zu sehen, solange Zeynep dort Dienst hat (STORY.talkHelp.place); nur Sprite, kein Klick.
//
// SCHNITTSTELLE (STORY.terracebook)
//   sign(id, guestText, by, at) Schritt: einen Eintrag ins Buch setzen (id: eindeutig, z. B. "gideon_rowan"); merkt sich Tag und Uhrzeit
//                         (at: Minuten oder (s) => Minuten, Zeit des Hereinkommens; ohne at die jetzige). Ohne guestText: Rowan als Gast
//                         (Initiale über INIT/LNAME). Einträge bleiben für immer.
//   signed(s, id)         Tag des Eintrags oder 0                 entry(s, id)   { day, at, by, guest, out } oder null
//   out(id)               Schritt: „Gast hinaus“ mit der jetzigen Uhrzeit nachtragen
//   lines(s)              die sichtbaren Zeilen als Text (für Prüfungen und andere Rätsel: wer wann oben war)
//   read(s)               hat Rowan das Buch schon gelesen?
//   after(step)           einen Schritt an das Ende von terracebook_read hängen (bei Ladezeit, z. B. eine Quest-Karte; mit when)
// SPIELSTAND (nur hier geschrieben): s.vars.tbook = { <id>: { day, at, by, guest, out } }; Flag tbook_read.
// WISSEN: data/knowledge/k84-q-gideon.json (gideon_x_q_never_signed, tbook_x_rule).
// ═══════════════════════════════════════════════════════════════════════════════════════════════════
(function (world, scene) {
const cur = (s) => s || (typeof S !== "undefined" ? S : null);
const hasDOM = typeof document !== "undefined" && typeof window !== "undefined";
const peek = (s) => ((s && s.vars) || {}).tbook || {};
const TB = (s) => { s.vars = s.vars || {}; return s.vars.tbook || (s.vars.tbook = {}); };
const DAYS_ = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const DOW = (d) => ((d - 1) % 7 + 7) % 7;
const HM = (m) => { const h = Math.floor(m / 60) % 24, mm = Math.round(m % 60); return String(h).padStart(2, "0") + ":" + String(mm).padStart(2, "0"); };
const me = (s) => { try { return INIT(s) + ". " + LNAME(s); } catch (e) { return "Vance"; } };
const hsh = (a, b) => { let h = (a * 374761393 + b * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return (h ^ (h >>> 16)) >>> 0; };

// ═══════════════ Die Einträge ═══════════════
// Feste Paare (Bewohner, Gast): unverfänglich, keine Romanzen; Octavia trägt Ratsleute ein, Willas seine Kapitänsrunde
const PAIRS = [
  ["J. Montclair", "V. Capulet"], ["A. Beaumont-Lyle", "M. Solberg"], ["W. Camara", "S. Aldane"],
  ["O. Sterling", "Student Council (three)"], ["W. Tann", "B. Team, second years (four)"], ["M. Prospero", "D. Volkov"],
  ["J. Montclair", "E. Lafayette"], ["W. Camara", "N. Al-Sayed"]
];
const recent = (s) => {
  const out = [];
  for (let back = 3; back >= 0; back--) {
    const d = s.day - back; if (d < 2) continue;
    const n = 1 + (hsh(d, 7) % 2);
    for (let i = 0; i < n; i++) {
      const p = PAIRS[hsh(d, 11 + i) % PAIRS.length], tin = 18 * 60 + 40 + (hsh(d, 21 + i) % 9) * 10, tout = Math.min(22 * 60 + 50, tin + 60 + (hsh(d, 31 + i) % 7) * 15);
      if (d === s.day && s.minutes < tin) continue;
      out.push({ day: d, at: tin, by: p[0], guest: p[1], out: d === s.day && s.minutes < tout ? null : tout });
    }
  }
  return out;
};
const DAYW = (s, d) => d === s.day ? "Tonight" : d === s.day - 1 ? "Last night" : DAYS_[DOW(d)];
const fmt = (s, e) => DAYW(s, e.day) + ", " + HM(e.at) + ": " + e.by + ". Guest: " + e.guest + "." + (e.out ? " Out " + HM(e.out) + "." : "");
function lines(s) {
  s = cur(s); if (!s) return [];
  const own = [];
  const sc = s.scenesDone || {};
  if (sc.jessica_tea && s.day > 4) own.push("Thursday of the first week, 15:50: J. Montclair. Guest: " + me(s) + ". (In ink, very upright.)");
  const v = peek(s), extra = Object.keys(v).map(k => v[k]).filter(Boolean).sort((a, b) => a.day - b.day || a.at - b.at);
  const rec = recent(s).concat(extra.filter(e => s.day - e.day <= 3)).sort((a, b) => a.day - b.day || a.at - b.at);
  const back = (e) => DAYS_[DOW(e.day)] + " (" + (s.day - e.day) + " days back), " + HM(e.at) + ": " + e.by + ". Guest: " + e.guest + "." + (e.out ? " Out " + HM(e.out) + "." : "");
  return { recent: rec.map(e => fmt(s, e)), own: own.concat(extra.filter(e => s.day - e.day > 3).map(back)) };
}

STORY.terracebook = {
  sign: (id, guest, by, at) => ({ run: (s) => { const b = TB(s); if (b[id]) return; const t = typeof at === "function" ? at(s) : at;
    b[id] = { day: s.day, at: typeof t === "number" && t <= s.minutes ? t : s.minutes, by: by || "?", guest: guest || me(s), out: null }; }, _h: ["tbook_sign", id] }),
  out: (id) => ({ run: (s) => { const e = TB(s)[id]; if (e && !e.out) e.out = s.minutes; }, _h: ["tbook_out", id] }),
  signed: (s, id) => { const e = peek(cur(s))[id]; return e ? e.day : 0; },
  entry: (s, id) => { const e = peek(cur(s))[id]; return e ? Object.assign({}, e) : null; },
  lines: (s) => { const L = lines(s); return L && L.recent ? L.recent.concat(L.own) : []; },
  read: (s) => !!(((cur(s) || {}).flags) || {}).tbook_read,
  after: (step) => { if (step) STEPS.push(step); }
};

// ═══════════════ Das Buch lesen (Klick auf das Pult) ═══════════════
const N = (t, o) => Object.assign({ text: t }, o || {});
const NOSIGN = (s) => !Object.keys(peek(s)).some(k => (peek(s)[k] || {}).by === "G. Pryce");
const STEPS = [
  N("Just outside the glass doors of the Tower, where the residents come out onto the terrace, stands a wooden lectern with a book on it: dark leather, the corners rubbed pale, a pen on a brass chain so that nobody can walk off with it."),
  { when: (s) => !((s.flags || {}).tbook_read), text: "Inside the cover, in typed capitals: RESIDENTS AND THEIR GUESTS. RESIDENTS OVER SIXTEEN SIGN FOR GUESTS AFTER SIX. TIME IN, TIME OUT, INITIALS." },
  N("The last entries, in five or six different hands:"),
  N((s) => { const L = lines(s); return L && L.recent && L.recent.length ? L.recent.join(" ") : "Nothing since the weekend. A cold week for guests."; }),
  N((s) => "Further back, between other people's guests, your own name: " + lines(s).own.join(" "), { when: (s) => { const L = lines(s); return !!(L && L.own && L.own.length); } }),
  { when: (s) => !((s.flags || {}).tbook_read) && NOSIGN(s), think: "Every resident on the Tower's list has signed for somebody at some point. Except two: Anni, who signs nobody in on principle, and Gideon, who doesn't appear in the guest column once." },
  Object.assign(LEARN("gideon_x_q_never_signed"), { when: NOSIGN }),
  { flag: "tbook_read" },
  LEARN("tbook_x_rule")
];
scene("terracebook_read", { background: "spectral_terrace", endAt: "@stay", steps: STEPS });   // Klick am Pult: Rowan bleibt am Pult

// ═══════════════ Auf der Karte (nur im Browser) ═══════════════
if (!hasDOM) return;
const PLACE = (id, s) => { try { const P = STORY.talkHelp && STORY.talkHelp.place; return P ? P(id, s) : null; } catch (e) { return null; } };
const mk = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; c.setAttribute("data-pp-px", "aus"); return c; };
const FILL = (c, P) => { const g = c.getContext("2d"); return (x, y, w, h, k) => { g.fillStyle = P[k]; g.fillRect(x, y, w, h); }; };

// Pult mit Buch (12 × 22): Pfosten, Fußbrett, schräge Platte, aufgeschlagenes Buch, Stift an der Kette
const LW = 14, LH = 22;
const L_DAY = { k: "#12101f", w: "#6e4421", W: "#9d612f", d: "#3a2412", p: "#fff8e8", P: "#ebdcc1", b: "#6a1c14", B: "#8f0000", i: "#59606e", c: "#c79e05" };
const L_DUSK = { k: "#08060c", w: "#4a2a10", W: "#6e4421", d: "#27180c", p: "#e2d8cb", P: "#c5b7a0", b: "#520a0c", B: "#6a1c14", i: "#3e3e51", c: "#8b5b04" };
const L_NIGHT = { k: "#08060c", w: "#27180c", W: "#3a2412", d: "#1f0f04", p: "#7e7d9b", P: "#3e3e51", b: "#2a0404", B: "#3a0000", i: "#282834", c: "#393123" };
function paintLectern(c, P) {
  const f = FILL(c, P);
  c.getContext("2d").clearRect(0, 0, LW, LH);
  f(5, 9, 4, 11, "k"); f(6, 9, 2, 11, "w"); f(6, 9, 1, 11, "W");          // Pfosten
  f(2, 19, 10, 3, "k"); f(3, 20, 8, 1, "w"); f(3, 19, 8, 1, "W");         // Fuß
  f(0, 4, 14, 6, "k"); f(1, 5, 12, 4, "d"); f(1, 5, 12, 1, "w");          // schräge Platte
  f(1, 1, 12, 5, "k"); f(1, 4, 12, 2, "b"); f(1, 5, 12, 1, "B");          // Buchdeckel (Leder)
  f(2, 1, 5, 4, "p"); f(7, 1, 5, 4, "P"); f(6, 1, 2, 4, "P");             // Seiten, Falz
  f(3, 2, 3, 1, "i"); f(8, 2, 3, 1, "i"); f(3, 3, 2, 1, "i"); f(8, 3, 2, 1, "i");   // Zeilen
  f(12, 6, 1, 1, "c"); f(12, 7, 1, 2, "c"); f(11, 9, 1, 1, "c");          // Kette
  f(10, 0, 1, 2, "i"); f(10, 0, 1, 1, "k");                               // Stift
}
// Catis Waage und Heft (16 × 10): Messingwaage mit Schale und Skala, daneben ein kleines Heft mit Bleistift
const CW = 16, CH = 10;
const C_DAY = { k: "#12101f", y: "#c79e05", Y: "#f8ca21", o: "#8b5b04", w: "#fff8e8", n: "#2d4362", N: "#405f8c", r: "#c0141c", i: "#323232" };
function paintScale(c, P) {
  const f = FILL(c, P);
  c.getContext("2d").clearRect(0, 0, CW, CH);
  f(0, 2, 9, 2, "k"); f(1, 2, 7, 1, "Y"); f(1, 3, 7, 1, "y");             // Schale
  f(3, 4, 3, 1, "k"); f(4, 4, 1, 1, "o");                                 // Hals
  f(1, 5, 7, 5, "k"); f(2, 6, 5, 3, "w"); f(2, 9, 5, 1, "o");             // Gehäuse mit Skala
  f(4, 6, 1, 2, "r"); f(3, 6, 1, 1, "i"); f(5, 6, 1, 1, "i");             // Zeiger
  f(10, 4, 6, 6, "k"); f(11, 5, 4, 4, "n"); f(11, 5, 4, 1, "N"); f(12, 7, 2, 1, "w");   // Heft
  f(13, 3, 1, 3, "y"); f(13, 3, 1, 1, "i");                               // Bleistift
}
// Zeyneps Klapptisch (22 × 16): Tischplatte auf X-Beinen, schwarzes Ledger offen, Stempel, Thermosflasche
const ZW = 22, ZH = 16;
const Z_DAY = { k: "#12101f", t: "#59606e", T: "#808898", l: "#141414", p: "#fff8e8", P: "#e2d8cb", r: "#c0141c", s: "#323232", m: "#2f539d", M: "#4e77ca" };
const Z_DUSK = { k: "#08060c", t: "#3e3e51", T: "#59606e", l: "#08060c", p: "#c5b7a0", P: "#9aa3b6", r: "#5b0102", s: "#1a1a2e", m: "#223962", M: "#2d4362" };
const Z_NIGHT = { k: "#08060c", t: "#282834", T: "#3e3e51", l: "#08060c", p: "#7e7d9b", P: "#3e3e51", r: "#2a0404", s: "#141414", m: "#14285a", M: "#223962" };
function paintTable(c, P, on) {
  const f = FILL(c, P);
  c.getContext("2d").clearRect(0, 0, ZW, ZH);
  if (!on) return;
  f(0, 7, 22, 3, "k"); f(1, 8, 20, 1, "T");                                // Platte
  for (let i = 0; i < 6; i++) { f(3 + i, 10 + i, 1, 1, "k"); f(8 - i, 10 + i, 1, 1, "k"); f(14 + i, 10 + i, 1, 1, "k"); f(19 - i, 10 + i, 1, 1, "k"); }   // X-Beine
  f(3, 4, 10, 4, "k"); f(4, 4, 4, 3, "p"); f(8, 4, 4, 3, "P"); f(3, 7, 10, 1, "l");    // Ledger offen, schwarzer Einband
  f(5, 5, 2, 1, "s"); f(9, 5, 2, 1, "s");                                 // Zeilen
  f(14, 5, 3, 2, "k"); f(15, 4, 1, 1, "k"); f(14, 7, 3, 1, "r");          // Stempel
  f(18, 1, 3, 7, "k"); f(19, 2, 1, 5, "M"); f(19, 1, 1, 1, "m");          // Thermos
}

const cv = {};
let sigZ = "-", MAP_BOOK = "spectral";
// Pult: rechts neben der Glastür des Towers (Kachel 41/30, Fuß unten in der Kachel), zwischen Türrahmen und Blumenkübel
const BOOK = { map: "spectral", tx: 41, ty: 30 };
// Postschalter: auf dem Tresen i_mail (Fuß 184/64, 82 × 46) rechts neben der Schaltermitte; Fuß knapp vor dem Tresen, damit es darüber liegt
const POST = { map: "gate__1", px: 197, foot: 66, lift: 35 };
// Klapptisch: rechts neben Zeyneps Platz (campus_west 54/46); links steht seit Kartenrunde 8 der Hocker des großen Duelltischs
const ZTAB = { map: "campus_west", px: 55 * 16 + 11, foot: 46 * 16 + 14 };
const redraw = () => {
  if (!cv.zDay) return;
  const s = cur(null); let on = false;
  try { on = !!s && PLACE("zeynep", s) === "duel_terraces"; } catch (e) { on = false; }
  const k = on ? "1" : "0"; if (k === sigZ) return; sigZ = k;
  paintTable(cv.zDay, Z_DAY, on); paintTable(cv.zDusk, Z_DUSK, on); paintTable(cv.zNight, Z_NIGHT, on);
  for (const c of [cv.zDay, cv.zDusk, cv.zNight]) c.ppVer = (c.ppVer || 0) + 1;
};
(window.ppWorldPatches = window.ppWorldPatches || []).push((D) => {
  if (!D || !D.maps || !D.names || !D.ometa || D.__terraceBook) return D;
  D.__terraceBook = true;
  const add = (name, meta, pm) => { const i = D.names.length; D.names.push(name); D.ometa.push(meta);
    if (D.ometaP && pm) for (const p of [0, 1, 3, 4]) if (D.ometaP[p] && pm[p]) D.ometaP[p][i] = pm[p];
    return i; };
  // Pult (außen: Tag, Dämmerung, Nacht)
  const SP = D.maps[BOOK.map];
  if (SP && Array.isArray(SP.objs) && !SP.inside) {
    cv.lDay = mk(LW, LH); cv.lDusk = mk(LW, LH); cv.lNight = mk(LW, LH);
    paintLectern(cv.lDay, L_DAY); paintLectern(cv.lDusk, L_DUSK); paintLectern(cv.lNight, L_NIGHT);
    const meta = (c) => [0, 0, LW, LH, 0, 0, 0, 0, LW >> 1, null, null, c];
    const i = add("terrace_book", meta(cv.lDay), { 0: meta(cv.lDay), 1: meta(cv.lDay), 3: meta(cv.lDusk), 4: meta(cv.lNight) });
    SP.objs.push([i, BOOK.tx * 16 + 8, BOOK.ty * 16 + 14]);
  }
  // Waage und Heft (Raum: nur Tagesfassung, engine.js lookOf)
  const GS = D.maps[POST.map];
  if (GS && Array.isArray(GS.objs)) {
    const H2 = CH + POST.lift;
    cv.post = mk(CW, H2);
    const tmp = mk(CW, CH); paintScale(tmp, C_DAY); cv.post.getContext("2d").drawImage(tmp, 0, 0);
    const i = add("cati_post_book", [0, 0, CW, H2, 0, 0, 0, 0, CW >> 1, null, null, cv.post], null);
    GS.objs.push([i, POST.px, POST.foot]);
  }
  // Zeyneps Klapptisch (außen)
  const CWm = D.maps[ZTAB.map];
  if (CWm && Array.isArray(CWm.objs) && !CWm.inside) {
    cv.zDay = mk(ZW, ZH); cv.zDusk = mk(ZW, ZH); cv.zNight = mk(ZW, ZH); sigZ = "-"; redraw();
    const meta = (c) => [0, 0, ZW, ZH, 0, 0, 0, 0, ZW >> 1, null, null, c];
    const i = add("zeynep_ledger_table", meta(cv.zDay), { 0: meta(cv.zDay), 1: meta(cv.zDay), 3: meta(cv.zDusk), 4: meta(cv.zNight) });
    CWm.objs.push([i, ZTAB.px, ZTAB.foot]);
  }
  return D;
});
setInterval(() => { try { redraw(); } catch (e) {} }, 1000);
(window.ppSpotProviders = window.ppSpotProviders || []).push(() => {
  const s = cur(null); if (!s) return [];
  return [{ id: "spectral_terrace:terrace_book", label: "The terrace book", map: MAP_BOOK, tx: BOOK.tx, ty: BOOK.ty, lid: "spectral_terrace",
    action: { id: "terrace_book", scene: "terracebook_read" } }];
});
})(defineWorld, defineScene);
</script>
