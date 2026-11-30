// Pixel Academy — Kampagne, Tag 1 (Überfahrt und Ankunft auf Caldera Key).
// Stand aus dem Artefakt „Academy Playtest“. Dieser Unterordner wird vom Story-Modus (app-campaign.jsx) NICHT geladen; spielbar ist die Academy als eigener Modus unter public/academy/ (Quelle: academy/, Einstieg app-academy.jsx).
// Beim Übertragen: helpers.story (= { world, scenes }) und helpers.data (Personen, Bezeichnungen; siehe data.json) muss der Lader bereitstellen;
// io.popup({ type: 'aff' | 'met' | 'deck', … }) ist optional (ohne es entfallen nur die Einblendungen).
// Der Runner muss Texte als Funktion erlauben (text: (s) => …, ausgewertet mit dem Spielstand) und beim card-Schritt die Seltenheit (rarity) beachten; s.deck = Rowans aktuelles Deck, s.owned = Sammlung je Seltenheit.
const STORY = helpers.story, DATA = helpers.data;
const { AFF, MET, DECK, NOTE, REL, PHOTO, DECKCOUNT, WORDS, ALPHA, CHAL, CHALLENGE, CHAL_ASK, CHAL_PORCH, CHAL_OPEN, LEARN, TELL, WITNESS, FEEL, KNOWS, HEARD, OPINION } = helpers;
// ORIENTATION DAY, TEIL 2 (Tag 2, Dienstag, 11:00 bis etwa 15:00): die geführte Campus-Tour der Commons, das Mittagessen in der Mess,
// die zweite Hälfte der Tour, das Ende auf dem Quad mit der Ansage des ersten Battle-Team-Trainings (15:00, Great Arena).
// Bibel: calendar.AGENDA["2"] o_tour1 / o_lunch / o_tour2 (Stationen IN DIESER REIHENFOLGE), calendar.EVENTS „orientation“,
//   places.PLACES (Öffnungszeiten), plot.TIMELINE t_orientation (Umbra House wird vom Quad aus gezeigt: „closed, keep off“).
// Teil 1 (Board, Saal 09:00–10:54, Pause auf dem Quad) gehört Agent A: src/50-orientation.js. Schnittstelle: scratchpad or_contract.md.
//
// TOURLEITUNG (Bibel o_chuck): Commons mit Tavita Leota (Head Proctor), Rare Hall mit Pilar Estévez, Spectral Tower mit Sebastian Thorne.
//   Treffpunkt: der Brunnen auf dem Quad, Punkt elf. Die drei Gruppen stehen ab 10:54 am Brunnen (Übergabe von A).
// STATIONEN DER COMMONS (ST unten; Uhrzeit = Beginn der Erklärung, das Fenster reicht bis zur nächsten Station):
//   11:00 Brunnen (Glocke, Rundblick über den Quad, Umbra House auf dem Nordkamm) · 11:15 Arkade (Job Board, Campus Store, Postschalter)
//   · 11:29 Bibliothek (Tutor Desk, Card Archive nur mit schriftlicher Erlaubnis; auf dem Weg hinaus die Lecture Hall: „nine fire exits“)
//   · 11:45 Great Arena von außen (Aushang zum Training; Viktor stößt hier dazu, er hat den Saal geschwänzt; die Tower-Gruppe kreuzt)
//   · 11:58 Trial Domes (Zeyneps Tisch, Prof. Helical erwischt Maisie am Gitter, vgl. g1 maisie_x_plant_grate) · 12:10 Duel Terraces
//   · 12:30 Mittagessen in der Mess, alle 38 First-Years, Tischwahl · 13:15 Tavita sammelt die Gruppe ein
//   · 13:22 Design Lab (Wren; Chucks Werkstatt dahinter, Halbtür zu) · 13:35 Broadcast Studio (ON AIR, Bex winkt) · 13:48 Gym und Pool
//   (Coach Delgado; Rare Hall am Becken) · 14:02 Krankenstation (Nurse Moreau; der Arzt kommt donnerstags) · 14:15 Gewächshaus
//   · 14:27 Little Theater (Geisterlicht) · 14:37 Rare Hall (Gäste tragen sich ein; der Spectral Tower nur von weitem, „by invitation“)
//   · 14:46 Haupttor (Abmelden in der Pförtnerloge, Port Mulligan, Jungle Trail und Cliff Path: nur bei Tag, nie allein) · 14:58 Quad:
//   letzte Worte, Quiz mit Preis (Booster Pack), Ansage Battle-Team-Training 15:00. Die Glocke schlägt drei.
// ABLAUF FÜR DEN SPIELER: Tavita erklärt jede Station in einem Gespräch (or_s_<schlüssel>). Am Ende „Walk on with the group“: Rowan steht
//   danach auf der Karte an der NÄCHSTEN Station mitten in der Gruppe (mapTo), Tavita hat ein „!“; wer will, spricht erst mit einzelnen
//   aus der Gruppe (kurze Zeilen, je eine Minute), dann mit Tavita: die nächste Erklärung. Die Gruppe wartet höchstens GRACE Minuten.
//   „Hang back here“ (oder zu lange trödeln, oder weggehen): die Gruppe zieht weiter, nach festem Zeitplan (ST[k].t). Wer sie an ihrer
//   aktuellen Station wiederfindet und jemanden aus der Gruppe anspricht, holt sie ein (or_join) und hört deren Station ab Anfang.
//   Mittag: Betreten der Mess (12:26–13:15) spielt or_lunch (Tischwahl), auch ohne Gruppe. Um 13:15 holt Tavita in der Mess ab
//   (Ereignis or_t2), sonst geht die zweite Hälfte ohne Rowan los. Um 15:00 (Ereignis or_three) endet die Tour für alle, die nicht mehr
//   dabei sind. Wer nicht aus dem Saal kam, kann trotzdem zur Tour: Tavita zählt nach (Flags von A: or_hall_done/or_hall_partial).
// ÖFFENTLICHE FLAGS: or_tour_started (Rowan war beim Start oder ist zugestoßen), or_tour1_done (mit der Gruppe bis zur Mess),
//   or_lunch_done (in der Mess gegessen), or_tour2_done (mit der Gruppe bis zum Ende auf dem Quad), or_tour_done (Tour vorbei, egal wie),
//   or_tour_left (hat die Gruppe mindestens einmal verloren), or_tour_rejoined (wieder eingeholt), or_tour_missed (nie dabei),
//   or_s_<schlüssel> (Station gehört), or_quiz_won (Booster Pack gewonnen). Vars: or_lunch_table (nathan|bungalows|b4|rare|tower),
//   ort_st/ort_arr/ort_lead/ort_left_at (intern), ort_bet (Tomis Wette: some|none|paid).
// FIGUREN: Die drei Gruppen stehen als Szenenfiguren hier (ihre Tagesplätze aus 91-ambient.js und den Gesprächsdateien weichen
//   von selbst). Viktor ist erst ab der Great Arena dabei (vorher Leuchtturm, Tagesplan). Personal an den Stationen: Prof. Helical und
//   Zeynep in Dome 1 (Mittag), Coach Delgado vor dem Gym; Imara (Job Board), Cati (Laden), Shirin (Bibliothek), Wren (Lab), Bex (Studio),
//   Nurse Moreau (Krankenstation) und Willas (Mess) stehen dort ohnehin nach Tagesplan. Lilia tritt nicht auf (nur ihr leerer Stuhl).
// Nicht von hier: der Inhalt des Trainings um 15:00 (Arena, Tagesplan 91-ambient.js).
(function(world, scene){
const W = STORY.world, L = W.locations;
const F = (s, k) => !!(s && s.flags && s.flags[k]);
const V = (s, k) => (s && s.vars) ? s.vars[k] : undefined;
// Bezeichnungen, solange Rowan den Namen nicht kennt (wie DATA.alias in 47/90/91; hier fest, weil 90-people.js erst nach dieser Datei läuft)
const AL = { nathan: "Spiky-haired boy", baylee: "Very tall boy in a straw hat", ed: "Boy in a battered hat", inya: "Girl with the bunny clip",
  rana: "Scowling girl", freya: "Girl under a book", fiona: "Girl in black lace", tobias: "Boy with a broken nose", livvie: "Girl with a clipboard",
  hedda: "Girl with a petition", trixie: "Girl in a striped shirt", leona: "Girl with a satchel", dmitri: "Boy under a blanket", maisie: "Girl in welding goggles",
  viktor: "Man with a compass", tomi: "Boy in a yellow bandana", sammy: "Boy in a long black coat", eberhart: "Boy with a scar", mikoto: "Apologetic boy",
  teobalt: "Boy with a clipboard", junho: "Boy with a stylus", cas: "Boy with a microphone", rafa: "Boy in a chef's bandana", marit: "Girl with orange bows",
  eloise: "Girl in a red beret", noor: "Girl with a rulebook", sunny: "Sun-browned girl", pippa: "Girl with a camera", victoria: "Girl with a parasol",
  georgie: "Girl with a plush dragon", jessica: "Girl with the caskets", anni: "Girl with a red pen", ashton: "Boy with a rose", gideon: "Boy in white gloves",
  magnus: "Boy with a tablet", freddie: "Girl with goggles on her head", branden: "Flame-haired kid", tavita: "Huge boy with a lantern badge",
  pilar: "Girl with a red-ribboned ponytail", sebastian: "Boy with a silver star pin", helical: "Gaunt man in a lab coat", zeynep: "Girl with the stamp",
  rox: "Woman with a whistle", shirin: "Girl at the tutor desk", imara: "Girl with a ledger", cati: "Girl with a mail satchel", wren: "Girl in pajamas and a gold jacket",
  bex: "Girl with a cat-eared headset", camille: "Nurse in a white cap", willas: "Red-haired boy with rolled sleeves" };
const T = (id, text, o) => Object.assign({ say: id, text }, AL[id] ? { alias: AL[id] } : {}, o || {});
const N = (text, o) => Object.assign({ text }, o || {});
const TH = (text) => ({ think: text });
const ME = (text) => ({ say: "rowan", text });
const WHEN = (w, step) => Object.assign({}, step, { when: w });

// ── Stationen der Commons (Bibel o_tour1/o_tour2, in dieser Reihenfolge) ──
// k: Schlüssel · lid: Ort der Geschichte · t: Beginn der Erklärung (Minuten) · from: Beginn des Fensters (falls früher) · bg: Kulisse im Gespräch
// spot: Mitte der Gruppe auf der Karte [Karte, x, y] (Tavita steht zwei Kacheln davor, Rowan kommt unten an)
const ST = [
  { k: "fountain", lid: "quad", t: 660, from: 654, bg: "quad", spot: ["campus_core", 35, 32] },
  { k: "arcade", lid: "job_board", t: 675, bg: "@gate__2", spot: ["gate", 55, 21] },
  { k: "library", lid: "library", t: 689, bg: "@campus_core__0", spot: ["campus_core__0", 15, 13] },
  { k: "arena", lid: "great_arena", t: 705, bg: "@campus_west", spot: ["campus_west", 33, 43] },
  { k: "domes", lid: "trial_dome", t: 718, bg: "trial_dome", spot: ["campus_west__1", 8, 9] },
  { k: "terraces", lid: "duel_terraces", t: 730, bg: "@campus_west", spot: ["campus_west", 55, 42] },
  { k: "lunch", lid: "cafeteria", t: 750, from: 746, bg: "@campus_core__7", spot: null },
  { k: "lab", lid: "design_lab", t: 802, from: 795, bg: "@campus_east__0", spot: ["campus_east__0", 12, 8] },
  { k: "studio", lid: "broadcast_studio", t: 815, bg: "@campus_east", spot: ["campus_east", 33, 18] },
  { k: "gym", lid: "gym", t: 828, bg: "@campus_sw", spot: ["campus_sw", 50, 17] },
  { k: "infirmary", lid: "infirmary", t: 842, bg: "@campus_sw__0", spot: ["campus_sw__0", 9, 11] },
  { k: "greenhouse", lid: "greenhouse", t: 855, bg: "@campus_east__3", spot: ["campus_east__3", 10, 9] },
  { k: "theater", lid: "theatre", t: 867, bg: "@campus_east", spot: ["campus_east", 31, 39] },
  { k: "rare", lid: "rare_lobby", t: 877, bg: "@gate", spot: ["gate", 21, 20] },
  { k: "gate", lid: "main_gate", t: 886, bg: "main_gate", spot: ["gate", 35, 13] },
  { k: "end", lid: "quad", t: 898, bg: "quad", spot: ["campus_core", 35, 32] },
];
const IX = {}; ST.forEach((x, i) => { IX[x.k] = i; });
const LUNCH = IX.lunch, END = 900, GRACE = 8, T2 = 795;
const FROM = (k) => ST[k].from != null ? ST[k].from : ST[k].t;
const UNTIL = (k) => k + 1 < ST.length ? FROM(k + 1) : END;
const ABS = (m) => { for (let k = 0; k < ST.length; k++) if (m >= FROM(k) && m < UNTIL(k)) return k; return -1; };
const WITH = (s) => F(s, "or_with");
// Wo die Commons-Gruppe gerade steht (Index in ST, -1 = keine Tour)
const G = (s) => {
  if (!s || s.day !== 2) return -1;
  const m = s.minutes, a = ABS(m), st = V(s, "ort_st");
  if (WITH(s) && st != null) {
    if (st === LUNCH) return m < T2 ? st : a;
    if (m < (V(s, "ort_arr") || 0) + GRACE) return st;
    return a < 0 ? -1 : Math.max(a, st + 1);                     // zu lange getrödelt: die Gruppe ist weiter
  }
  if (a < 0) return -1;
  return Math.max(a, V(s, "ort_lead") || 0);
};
// Lage für Rowan: off | pre (vor elf) | with (bei der Gruppe, sie wartet) | lunch (Mess) | sep (getrennt oder nie dabei)
const STATE = (s) => {
  const g = G(s); if (g < 0) return "off";
  if (!F(s, "or_tour_started") && s.minutes < 660) return "pre";
  if (g === LUNCH) return "lunch";
  if (WITH(s) && g === V(s, "ort_st")) return "with";
  return "sep";
};
const setLoc = (s, lid) => { s.location = lid; s.visited = s.visited || {}; s.visited[lid] = (s.visited[lid] || 0) + 1; if (s.known && s.known.indexOf(lid) < 0) s.known.push(lid); };
const ROWAN_AT = (k) => { const p = ST[k].spot; return p ? [p[0], p[1], p[2] + 2] : null; };
// Beginn einer Erklärung: Uhr, Ort, Kulisse, Zustand
const ARRIVE = (k) => ({ bg: ST[k].bg, run: (s) => { s.minutes = Math.max(s.minutes, ST[k].t); setLoc(s, ST[k].lid);
  s.flags.or_with = true; s.flags.or_tour_started = true; s.flags["or_s_" + ST[k].k] = true; s.vars.ort_st = k; s.vars.ort_arr = s.minutes; } });
// Mit der Gruppe weiter: Gang, dann steht Rowan auf der Karte an der nächsten Station (Mess und Schluss spielen sofort weiter)
const WALK = (k, text) => {
  const n = k + 1, go = { run: (s) => { s.minutes = Math.max(s.minutes + 3, ST[n].t - (ST[n].k === "lunch" ? 0 : 1)); setLoc(s, ST[n].lid);
    s.vars.ort_st = n; s.vars.ort_arr = s.minutes; s.flags.or_with = true; if (ST[n].k === "lunch") s.flags.or_tour1_done = true; } };
  if (ST[n].k === "lunch") return [N(text), go, { scene: "or_lunch" }];
  if (ST[n].k === "end") return [N(text), go, { scene: "or_s_end" }];
  return [N(text), Object.assign(go, { mapTo: ROWAN_AT(n) })];
};
// Zurückbleiben: die Gruppe zieht weiter (ab sofort an der nächsten Station), Rowan bleibt hier
const LEAVE = (k, text) => [N(text), { run: (s) => { s.flags.or_with = false; s.flags.or_tour_left = true; s.vars.ort_left_at = k; s.vars.ort_lead = k + 1; },
  mapTo: ROWAN_AT(k) }];
const HANG = (k, text, label) => ({ text: label || "Hang back here and let the group go on.", steps: LEAVE(k, text) });
const ON = (k, text) => ({ text: "Walk on with the group.", steps: WALK(k, text) });

// ── Wer in den Gruppen ist ──
const COMMONS = ["nathan", "baylee", "ed", "tobias", "inya", "rana", "livvie", "freya", "hedda", "trixie", "maisie", "fiona", "leona", "viktor", "tomi", "sammy", "dmitri"];
const RARE = ["eberhart", "mikoto", "teobalt", "junho", "cas", "rafa", "marit", "eloise", "noor", "sunny", "pippa", "victoria"];
const TOWER = ["georgie", "jessica", "anni", "ashton", "gideon", "magnus", "freddie", "branden"];
const PRESENT = (id, k) => id !== "viktor" || k >= IX.arena;            // Viktor hat den Saal geschwänzt und kommt an der Arena dazu
// Andere Gruppen: eigener Zeitplan [Ort, [Karte, x, y], von, bis]
const RH_ROUTE = [["quad", ["campus_core", 29, 33], 654, 672], ["library", ["campus_core__0", 22, 12], 672, 688], ["council_room", ["campus_core__6", 9, 9], 688, 705],
  ["broadcast_studio", ["campus_east", 37, 18], 705, 720], ["design_lab", ["campus_east__0", 19, 8], 720, 735], ["theatre", ["campus_east", 26, 41], 735, 746],
  ["cafeteria", null, 746, 795], ["trial_dome", ["campus_west", 25, 46], 795, 815], ["duel_terraces", ["campus_west", 57, 44], 815, 830],
  ["pool", ["campus_sw", 41, 15], 830, 850], ["great_arena", ["campus_west", 38, 43], 850, 868], ["main_gate", ["gate", 39, 13], 868, 883],
  ["rare_lobby", ["gate__0", 12, 12], 883, 900]];
const TW_ROUTE = [["quad", ["campus_core", 41, 33], 654, 670], ["chancellor_office", ["campus_core", 57, 35], 670, 688], ["great_arena", ["campus_west", 41, 43], 688, 712],
  ["duel_terraces", ["campus_west", 60, 44], 712, 728], ["trial_dome", ["campus_west", 26, 45], 728, 746], ["cafeteria", null, 746, 795],
  ["library", ["campus_core__0", 23, 6], 795, 815], ["council_room", ["campus_core__6", 12, 8], 815, 835], ["student_lounge", ["campus_east__5", 11, 8], 835, 855],
  ["spectral_terrace", ["spectral", 28, 40], 855, 900]];
// Mittag in der Mess (Karte campus_core__7): Commons an den unteren Tischenden bei der Tür, Rare Hall in der Mitte, Tower am oberen Ende
const SEAT = {
  nathan: [3, 14], baylee: [4, 15], ed: [2, 15], tobias: [3, 16], inya: [7, 14], rana: [8, 15], livvie: [6, 15], freya: [7, 16], hedda: [8, 13], trixie: [6, 13],
  fiona: [16, 14], leona: [17, 15], maisie: [15, 15], viktor: [16, 16], tomi: [17, 13], sammy: [15, 13], dmitri: [18, 16], tavita: [17, 17],
  teobalt: [20, 12], noor: [21, 12], pippa: [19, 13], marit: [20, 14], cas: [21, 14], rafa: [19, 15], eberhart: [21, 11], mikoto: [19, 11], junho: [20, 10],
  eloise: [21, 15], sunny: [19, 14], victoria: [21, 13], pilar: [18, 12],
  georgie: [14, 6], jessica: [15, 6], anni: [16, 6], ashton: [17, 6], gideon: [18, 6], magnus: [19, 6], freddie: [16, 7], branden: [14, 7], sebastian: [20, 6] };
const LUNCH_AT = { nathan: [3, 13], bungalows: [7, 12], b4: [16, 12], rare: [18, 13], tower: [17, 8] };

// ── Figuren auf die Karte ──
const NAME = (id) => (W.cast[id] && W.cast[id].name) || id;
function put(lid, id, key, spot, when, scn, extra) {
  if (!L[lid]) return; const objs = (L[lid].objects = L[lid].objects || []);
  const base = Object.assign({ sprite: id, scene: scn, spot, free: true }, extra || {});
  objs.push(Object.assign({}, base, { id: "ort_" + key, label: AL[id] || "Somebody", when: (s) => when(s) && !F(s, "met_" + id) }));
  objs.push(Object.assign({}, base, { id: "ort_" + key + "_m", label: NAME(id), when: (s) => when(s) && F(s, "met_" + id) }));
}
const OFF = [[0, 0], [1, 0], [-1, 0], [2, 1], [-2, 1], [0, 1], [1, 2], [-1, 2], [2, -1], [-2, -1], [3, 0], [-3, 0], [0, 2], [3, 2], [-3, 2], [1, -1], [-1, -1]];
ST.forEach((x, k) => {
  if (x.k === "lunch") return;
  const [mp, cx, cy] = x.spot;
  put(x.lid, "tavita", "tavita_" + x.k, [mp, cx, cy - 2], (s) => G(s) === k, "or_tavita", { alert: (s) => STATE(s) === "with" || STATE(s) === "pre" });
  COMMONS.forEach((id, i) => { if (!PRESENT(id, k)) return; const o = OFF[i % OFF.length];
    put(x.lid, id, id + "_" + x.k, [mp, cx + o[0], cy + o[1]], (s) => G(s) === k, "or_m_" + id); });
});
// Mess: alle drei Gruppen samt Leitung
for (const id of COMMONS.concat(RARE, TOWER, ["tavita", "pilar", "sebastian"])) {
  const p = SEAT[id]; if (!p) continue;
  const scn = id === "tavita" ? "or_tavita" : COMMONS.indexOf(id) >= 0 ? "or_m_" + id : "or_r_" + id;
  put("cafeteria", id, id + "_lunch", ["campus_core__7", p[0], p[1]], (s) => s.day === 2 && s.minutes >= 746 && s.minutes < T2 && G(s) === LUNCH, scn);
}
// Rare Hall und Tower auf ihren eigenen Wegen
const onRoute = (r) => (s) => s.day === 2 && s.minutes >= r[2] && s.minutes < r[3];
RH_ROUTE.forEach((r, j) => { if (!r[1]) return; const [mp, cx, cy] = r[1];
  put(r[0], "pilar", "pilar_" + j, [mp, cx, cy - 2], onRoute(r), "or_r_pilar");
  RARE.forEach((id, i) => { const o = OFF[i]; put(r[0], id, id + "_rh" + j, [mp, cx + o[0], cy + o[1]], onRoute(r), "or_r_" + id); }); });
TW_ROUTE.forEach((r, j) => { if (!r[1]) return; const [mp, cx, cy] = r[1];
  put(r[0], "sebastian", "sebastian_" + j, [mp, cx, cy - 2], onRoute(r), "or_r_sebastian");
  TOWER.forEach((id, i) => { const o = OFF[i]; put(r[0], id, id + "_tw" + j, [mp, cx + o[0], cy + o[1]], onRoute(r), "or_r_" + id); }); });
// Personal an den Stationen, das sonst nicht dort stünde
put("trial_dome", "helical", "helical_dome", ["campus_west__1", 12, 5], (s) => s.day === 2 && s.minutes >= 700 && s.minutes < 750, "or_x_helical");
put("trial_dome", "zeynep", "zeynep_dome", ["campus_west__1", 3, 9], (s) => s.day === 2 && s.minutes >= 690 && s.minutes < 810, "or_x_zeynep");
put("gym", "rox", "rox_gym", ["campus_sw", 56, 17], (s) => s.day === 2 && s.minutes >= 810 && s.minutes < 870, "or_x_rox");

// Plätze aus den Gesprächsdateien (STORY.talkAt, 93-talk-g*.js laufen NACH dieser Datei): Nicht alle prüfen, ob dieselbe Figur gerade
// als Szenenfigur anderswo steht (g4 SPOT, g6 SCHED). Darum hier eine Hülle um push: Solange eine Figur auf der Tour (oder beim Mittag)
// steht, gilt ihr Gesprächsplatz nicht. Die Hülle ändert nichts an den Plätzen selbst, nur ihr when.
const TOUR_OBJ = {};
for (const l of Object.values(L)) for (const o of l.objects || []) if (/^ort_/.test(String(o.id))) (TOUR_OBJ[o.sprite] = TOUR_OBJ[o.sprite] || []).push(o);
const ON_TOUR = (id, s) => !!s && s.day === 2 && s.minutes >= 650 && s.minutes < 910 && (TOUR_OBJ[id] || []).some(o => { try { return !!o.when(s); } catch (e) { return false; } });
STORY.ontour = ON_TOUR;
const wrapTalk = (t) => { if (!t || typeof t.when !== "function" || t._ort || !TOUR_OBJ[t.id]) return; const w = t.when; t._ort = true; t.when = (s) => !ON_TOUR(t.id, s) && !!w(s); };
STORY.talkAt = STORY.talkAt || [];
STORY.talkAt.forEach(wrapTalk);
{ const arr = STORY.talkAt, push = arr.push; arr.push = function (...items) { items.forEach(wrapTalk); return push.apply(this, items); }; }
// Nach der Tour: Inya geht, wie sie es den ganzen Tag ankündigt (auch g1: „Then the Terraces“), um drei auf die Terraces (bis 16:30;
// ihr Tagesplatz in 91-ambient.js, die Spielhalle, weicht so lange). Gesprächsplatz wie alle anderen (99-talk-route.js: Stufen-Szene, Herausfordern).
STORY.talkAt.push({ id: "inya", lid: "duel_terraces", spot: ["campus_west", 56, 46], tag: "ort_inya_terraces", _ort: true,
  when: (s) => s.day === 2 && s.minutes >= 900 && s.minutes < 990 && !(STORY.days && STORY.days.todTonight && STORY.days.todTonight(s)) });

// ── Ereignisse ──
const NEAR_FOUNTAIN = (s) => s.location === "quad" || s.location === "clock_tower";
W.events.push(
  // elf Uhr am Brunnen (wer auf dem Quad ist); später: Einholen über die Gruppe (or_join)
  { id: "or_start", scene: "or_start", day: 2, from: "11:00", to: "11:12", when: (s) => !F(s, "or_tour_started") && NEAR_FOUNTAIN(s) },
  // Mittag: wer die Mess betritt, isst (auch ohne Gruppe)
  { id: "or_lunch_in", scene: "or_lunch", day: 2, at: "cafeteria", from: "12:26", to: "13:15", when: (s) => !F(s, "or_lunch_done") },
  // 13:15 in der Mess: Tavita sammelt ein
  { id: "or_t2", scene: "or_t2_start", day: 2, at: "cafeteria", from: "13:15", to: "13:22", when: (s) => !F(s, "or_t2_started") },
  // 15:00: die Tour ist vorbei (für alle, die nicht mit der Gruppe am Quad ankamen)
  { id: "or_three", scene: "or_three", day: 2, from: "15:00", to: "18:00", when: (s) => !F(s, "or_tour_done") && STATE(s) !== "with" }
);

// ── Zeilen der Commons-Gruppe auf der Karte (Rowan steht dabei; die Gruppe wartet auf Tavita) ──
// pre: vor elf · t1/t2: erste/zweite Hälfte · lunch: nach dem Essen · <station>: an genau dieser Station (vor Tavitas Erklärung)
// Ein Objekt { n: "…" } ist Erzählung statt Rede.
const LINES = {
  nathan: { pre: `"Eleven! Fountain! Tavita's got a LIST, Rowan, an actual list, with our names on it!"`,
    t1: `"Every building here has a NAME. Back home the buildings are called 'the chippy' and 'the other chippy'."`,
    t2: `"My legs are FINE. My legs are GREAT. How big is this island? Don't tell me."`,
    lunch: `"Second pudding! They had a second pudding, Rowan! For free!"`,
    arena: `"That's it. THE Battle Team plays in there. One day somebody's going to shout my name in there. Possibly me."` },
  baylee: { pre: { n: "[[baylee|The very tall boy in the straw hat]] studies the fountain for some time. \"Bronze,\" he says at last, as if that settled something." },
    t1: { n: "[[baylee|The very tall boy in the straw hat]] walks at the back, matching his stride to the slowest of you without seeming to." },
    t2: `"Long walk." He considers it. "Good one."`, lunch: `"Ate." He seems to feel that is a full account.`,
    greenhouse: { n: "[[baylee|The very tall boy in the straw hat]] has already stopped by the seedling trays, looking at them the way other people look at a fire." },
    gym: { n: "[[baylee|The very tall boy in the straw hat]] keeps well back from the pool rail and does not say why." } },
  ed: { pre: `"Is it true there's a jungle? An actual one? Behind the campus?"`, t1: `"I'm keeping a list of things to climb. It's getting long."`,
    t2: `"Does the gym have a rope? Every good gym has a rope."`, lunch: `"I ate a fish with its face still on. It looked at me. We came to an understanding."`,
    arena: { n: "[[ed|The boy in the battered hat]] is measuring the arena wall with his eyes, one handhold at a time." },
    infirmary: `"I've been in a lot of these. This one's nice. Look, the eye chart's made of card symbols!"` },
  tobias: { pre: `"Eleven." Nothing else follows.`, t1: `"Long way round, this."`, t2: `"Nobody's said where they keep the punch bags."`,
    lunch: `"Free food." A nod. "Best stop on the tour."` },
  inya: { pre: `"Fountain at eleven, tour till three, Terraces at three-oh-one."`, t1: `"They should put the Terraces first. Everything else is furniture."`,
    t2: `"Halfway. Then ranked."`, lunch: `"Ate fast. Food's fuel."`,
    gym: { n: "[[inya|The girl with the bunny clip]] stands well back from the edge of the pool, arms folded, as if the water had said something rude." } },
  rana: { pre: `"What."`, t1: `"I've seen it." She walks on anyway.`, t2: `"Same tour as last year. Same jokes, too."`, lunch: `"Sit where you like." She doesn't look up.` },
  livvie: { pre: `"Tour's free. Lunch is free. Best day of the year so far."`, t1: `"I've written down every opening time. Ask me anything. Later."`,
    t2: `"Thirty-one slips on that job board. I read all of them. Four are worth it."`,
    lunch: `"Thirty-eight free lunches at four credits is a hundred and fifty-two. Somebody's budget took that. Not mine."` },
  freya: { pre: `From behind her book: "Eleven. I know."`, t1: `"I'm walking. Look. Walking."`, t2: `"If there's a bench on this tour, I'm taking it."`,
    lunch: `"That was a perfectly good lunch. I may sleep through the second half of the tour."` },
  hedda: { pre: `"Who decided the statue? Nobody voted on the statue. I'm just asking."`, t1: `"Four buildings so far and not one ramp. Four!"`,
    t2: `"Write it down: this island has one public bench for every forty students. I've counted."`,
    lunch: `"Seating by collar! Unofficial! Which is worse, because you can't petition unofficial!"` },
  trixie: { pre: `"There was a bee on the fountain! It was drinking off Chuck's elbow!"`, t1: `"There are tiny moths in the library. I didn't tell the librarian."`,
    t2: `"No bees yet. Not one. I'm going to ask somebody about that."`, lunch: `"I saved a crumb for a bee I know."` },
  maisie: { pre: `"Morning, love. Well, near enough dinner time."`, t1: `"Every building here hums. Some of them hum right."`,
    t2: `"My feet are humming now, love. That's new. I'll have a look at them later."`, lunch: `"Proper chips. I'll give them that."`,
    domes: { n: "[[maisie|The girl in welding goggles]] has already found a grate in the dome floor and is looking down it with great interest." } },
  fiona: { pre: `"A tour. They will show us where the bodies are not."`, t1: `"The library has a pleasant silence. Like a good front parlor at home."`,
    t2: `"My feet have opinions. I am ignoring them."`, lunch: `"I ate. The fish and I had very little in common."` },
  leona: { pre: `"I've counted the people at the fountain. Fifty-six, and a dog."`, t1: `"Mild morning."`, t2: `"The tour leaves out the old print works. I noticed."`,
    lunch: `"The Mess has four exits. The plan agrees with me. I'm almost disappointed."`,
    library: `"The plan of the Lecture Hall says nine fire exits. I intend to check on the way past."` },
  viktor: { t1: `"Lighthouse." A beat. "The stairs. Two hundred and four."`, t2: `"North wind by evening."`, lunch: `"Fish." He considers it. "Local."` },
  tomi: { pre: `"Book opens down at the arcade, my friend. Bring coins."`, t1: `"Every tour is a market. Look at all these customers."`,
    t2: `"Second half, same book. Nobody bets on Ed any more. No value in it."`, lunch: `"Mess food is free today. Tomorrow it's four credits, and I know a man who knows a man."` },
  sammy: { pre: `"We gather at the fountain," slowly, "like a... flock." Normal speed: "Sorry. That came out wrong."`, t1: `"The arena would be wonderful at midnight."`,
    t2: `"Every building on this island would be wonderful in the dark. I'm making a list."`, lunch: `"I had the soup. I thought it would be more ominous."` },
  dmitri: { pre: `"I am awake." A pause. "Mostly."`, t1: `"Walking is sleeping with steps."`, t2: `"I have walked more today than all of last winter."`,
    lunch: { n: "[[dmitri|The boy under the blanket]] pours you half a cap of tea from a steel thermos. It is strong enough to stand a spoon in." } },
};
const KEYOF = (s) => { const g = G(s); return g < 0 ? null : ST[g].k; };
const LINE = (id, s) => { const L0 = LINES[id] || {}, st = STATE(s), k = KEYOF(s);
  if (st === "pre") return L0.pre || L0.t1; if (st === "lunch") return L0.lunch || L0.t1;
  if (k && L0[k]) return L0[k]; return (G(s) > LUNCH ? L0.t2 : L0.t1) || L0.t1 || L0.t2; };
const LTEXT = (id) => (s) => { const x = LINE(id, s); return typeof x === "object" ? x.n : x; };
const LNARR = (id) => (s) => typeof LINE(id, s) === "object";
for (const id of COMMONS) scene("or_m_" + id, { time: 1, steps: [
  { when: (s) => STATE(s) === "sep", jump: "sep" },
  { when: (s) => STATE(s) === "lunch" && !F(s, "or_lunch_done"), jump: "eat" },
  { when: (s) => LNARR(id)(s), text: LTEXT(id) },
  Object.assign(T(id, LTEXT(id)), { when: (s) => !LNARR(id)(s) }),
  WHEN((s) => id === "dmitri" && STATE(s) === "lunch", LEARN("dmitri_5")),
  WHEN((s) => id === "tomi" && V(s, "ort_bet") && V(s, "ort_bet") !== "paid", { scene: "or_bet_settle" }),
  { end: true },
  { label: "eat" }, { scene: "or_lunch" }, { end: true },
  { label: "sep" }, { scene: "or_join" }
] });

// ── Tavita ──
scene("or_tavita", { steps: [
  { when: (s) => STATE(s) === "sep", jump: "sep" },
  { when: (s) => STATE(s) === "lunch", jump: "lunch" },
  { when: (s) => STATE(s) === "pre", jump: "pre" },
  // die Station einmal festhalten: jede Erklärung schiebt ort_st weiter, sonst liefe die nächste gleich hinterher
  { run: (s) => { s.vars.ort_tk = STATE(s) === "with" ? V(s, "ort_st") : -1; } },
  ...ST.map((x, k) => x.k === "lunch" ? null : { when: (s) => V(s, "ort_tk") === k, scene: "or_s_" + x.k }).filter(Boolean),
  { end: true },
  { label: "pre" },
  T("tavita", `"Eleven sharp, bro. Commons go from here, by the fountain. Five more minutes for the slow ones."`),
  { choice: [
    { text: "Wait by the fountain till eleven.", steps: [{ run: (s) => { s.minutes = Math.max(s.minutes, 660); setLoc(s, "quad"); } }, { scene: "or_start" }] },
    { text: "\"I'll be here.\"", steps: [ME(`"I'll be here."`), T("tavita", `"I know. I'll count you."`)] } ] },
  { end: true },
  { label: "lunch" },
  { when: (s) => !F(s, "or_lunch_done"), scene: "or_lunch" },
  { when: (s) => !F(s, "or_lunch_done"), end: true },
  T("tavita", `"Quarter past one we go. Eat while you can; the second half is longer."`),
  { choice: [
    { text: "Sit with your tray until he stands up.", steps: [{ run: (s) => { s.minutes = Math.max(s.minutes, T2); } }, { scene: "or_t2_start" }] },
    { text: "\"I'll be back by quarter past.\"", steps: [ME(`"I'll be back by quarter past."`), T("tavita", `"Quarter past. Not twenty past. I don't wait at the Mess door."`)] } ] },
  { end: true },
  { label: "sep" }, { scene: "or_join" }
] });

// ── Andere Gruppen und Personal (eine Zeile; Rowan gehört nicht zu ihrer Tour) ──
const OTHER = {
  pilar: [`"Rare Hall, keep UP! Oh, Commons! Hello! Lovely! You're on Tavi's tour; he walks like a wardrobe. Keep up with him!"`,
    `"Second half! On time! Ish!" She checks her clipboard and moves a tick with her thumb.`],
  sebastian: [`"The Tower's first-years," with a small, even smile. "By invitation, as it were. You're on Tavi's walk? Admirable. It's long."`,
    `"Still on the long route? Tavi believes in seeing everything twice. It's a kind of virtue."`],
  eberhart: [`"The Rare tour runs four minutes behind schedule. Pilar calls this 'flexible'."`], mikoto: [`"Sorry, is this the way to the... no. We're going the other way. Sorry."`],
  teobalt: [`"We passed the library at eleven-twelve. You'll be there at about half past. Approximately. I've allowed for your guide's stride."`],
  junho: [`"I'm mapping every power outlet on the campus. Strictly for science."`], cas: [`"And the Rare Hall party rounds the corner, folks, in fine form, with a gray-collar crowd in sight!"`],
  rafa: [`"I found where the Mess keeps its herbs. Don't tell anybody. Basil. A lot of basil."`], marit: [`"THE TOUR!" Then, ordinary: "Sorry. Outdoor voice. It's always outdoors with me."`],
  eloise: [`"The light's better on this side of the island." She writes it on the back of her hand.`], noor: [`"We have walked one point four kilometers. Pilar estimated one. I have told her."`],
  sunny: [`"The pool's on our route! Finally. Everything else is chairs."`], pippa: [`"Don't mind me, I'm documenting. Analog. You'll see it in a week."`],
  victoria: [`"I walk at the back. Nobody has to wait for me there."`], georgie: [`"Hello! Is it all right if I say hello? Hello."`],
  jessica: [`"The Spectral tour has its own route. Obviously."`], anni: [`"Your guide talks slower than ours." The red pen taps once. "I prefer it."`],
  ashton: [`"The Commons tour. How brave of you all."`], gideon: [`"Are you lost, or is this your route? With your lot it's hard to tell."`],
  magnus: [`"The tour's slower than the board. I've checked my rank twice since eleven."`], freddie: [`"Our guide's said 'by invitation' four times so far. I'm counting. I love counting."`],
  branden: [`"Have you seen the arena? Lilia Mann trains in there! Have you SEEN it?"`],
};
for (const [id, a] of Object.entries(OTHER)) scene("or_r_" + id, { time: 1, steps: [
  Object.assign(T(id, (s) => (s.minutes >= T2 && a[1]) ? a[1] : a[0])),
] });
scene("or_x_helical", { time: 1, steps: [T("helical", `"Forgive me, mind the cables. They mind you back." He goes on checking a projector with a small light.`)] });
scene("or_x_zeynep", { time: 1, steps: [T("zeynep", `"Booking? Name, opponent, time. Twenty places either way. I write it in, I stamp it out."`), LEARN("zeynep_1")] });
scene("or_x_rox", { time: 1, steps: [T("rox", `"Gym's open seven till ten. Battle Team's in the arena at three. Stands are open. Don't clap during drills."`), LEARN("rox_x_arena_practice")] });

// ── Start am Brunnen (11:00) ──
const HALL_NONE = (s) => !F(s, "or_hall_done") && !F(s, "or_hall_partial");
const HALL_PART = (s) => F(s, "or_hall_partial");
scene("or_start", { background: "quad", steps: [
  { run: (s) => { s.minutes = Math.max(s.minutes, 660); setLoc(s, "quad"); s.flags.or_tour_started = true; s.flags.or_with = true; s.vars.ort_st = 0; s.vars.ort_arr = s.minutes; } },
  N("Eleven. The clock tower bell rings it out over the Quad, and the fountain keeps throwing its water up through a spray of bronze cards."),
  N("Bronze Chuck Kaboom, mustache and all, flings them over the heads of thirty-eight first-years, three guides, and a gull that has decided to come too."),
  T("pilar", `"Rare Hall! With me! Blue collars, find the red ribbon!" [[pilar|The girl with the red-ribboned ponytail]] holds her clipboard over her head like a flag.`),
  T("sebastian", `"Tower, if you'd follow me." [[sebastian|A tall boy with a silver star pin on his sash]] doesn't raise his voice. He doesn't need to; the white collars are already there.`),
  N("Which leaves the gray collars by the fountain, and the biggest person on the Quad."),
  N("[[tavita|He]] is enormous: a rugby prop's shoulders straining a red jacket, a topknot, a broken nose, a council sash and a brass badge shaped like a little lantern. He holds a list."),
  WHEN((s) => !F(s, "met_tavita"), T("tavita", `"Commons. Tavita Leota, fourth year, the Old Row. Head proctor, which means I count people. So: I'm counting."`)),
  WHEN((s) => F(s, "met_tavita"), T("tavita", `"Commons. Some of you saw me in the hall. Same face, closer. Fourth year, the Old Row, and today I'm your guide, which means I count people. So: I'm counting."`)),
  MET("tavita", "Tavita Leota"), LEARN("tavita_1"),
  T("tavita", `"Whisper." "HERE!" "Halvorsen." A nod under the hat. "Bell." "Here." "Marika." Nothing; he looks up, sees her, ticks it. "Venture." "Present and ready, sir!"`),
  N("He goes down the list, slow and steady, a name for every face: Thana, Nordlicht, Njord, Hollis, Voltage, Blackwood, Reyes, Counts, Crowe, Volkov."),
  T("tavita", `"Vance."`),
  { choice: [
    { text: "\"Here.\"", steps: [ME(`"Here."`), T("tavita", `"Good." A tick.`)] },
    { text: "Raise a hand.", steps: [N("You raise a hand. He looks at it, then at you, and ticks the list as if a hand were as good as a word. For him, apparently, it is.")] } ] },
  T("tavita", `"Hale." Silence. "Hale?" More silence. "Seventeen of eighteen." He writes something small in the margin and does not look worried. "He'll turn up. They always turn up."`),
  WHEN(HALL_NONE, T("tavita", `He looks down at you, then at his list again. "You weren't in the hall this morning. I stand at the back; I'd have seen you." No heat in it at all.`)),
  WHEN((s) => HALL_NONE(s) && !F(s, "or_charter_signed"), T("tavita", `"You missed the Charter, then, and the clipboard. Council desk, noon, any weekday. Somebody will chase you for that signature. Probably me."`)),
  WHEN((s) => HALL_NONE(s) && F(s, "or_charter_signed"), T("tavita", `"Your name's on the Charter, though. So you were somewhere. That'll do me."`)),
  WHEN(HALL_PART, T("tavita", `"You came in late, or went out early. One of those. Doesn't matter now. Now is the tour."`)),
  T("tavita", `"Somebody from Rare Hall has been telling people the Commons get the shortest guide on the island." He ducks, very slightly, under nothing at all. "Let's prove them right."`),
  N("Nobody laughs for a second, and then [[nathan|the spiky-haired boy]] does, very loudly, and then everybody does."),
  LEARN("tavita_x_tour_guide"),
  { scene: "or_s_fountain" }
] });

// ═══════════ Erste Hälfte ═══════════
scene("or_s_fountain", { background: "quad", steps: [
  ARRIVE(IX.fountain),
  T("tavita", `"Look up." He points at the clock tower, white, four blue faces. "That bell runs your day. Morning, Midday, Afternoon, Evening. You'll stop hearing it in a week and still know what time it is."`),
  T("tavita", `"Mr. Grieve sets it. It runs two seconds fast. Nobody has ever asked him to fix it, so it isn't broken."`), LEARN("silas_x_bell_fast"),
  N("He turns the whole group round on the gravel like a slow ship. Each building gets one sentence and a pointed finger."),
  T("tavita", `"Lecture Hall. Classrooms and the seminar rooms, over there. Faculty Wing: office hours two till five on weekdays. Any other time, don't."`),
  T("tavita", `"Chancellor's office. By appointment. You don't want one. Down there, by the Mess, the council chamber: petitions at noon, sessions Monday and Thursday at two. Anybody can come."`),
  T("tavita", `A pause. "Nobody comes."`),
  T("hedda", `"Who decided the statue?" [[hedda|A tiny girl with green hair]] is glaring up at bronze Chuck. "Was there a vote? There should have been a vote."`),
  T("tavita", `"Before my time." Gravely. "Write it down. Somebody should ask."`), N("She writes it down."),
  N("Then he turns all of you north. Over the library roof the ground climbs into pine and then jungle, and on the ridge, small and dark, sits a three-story house with a slate roof."),
  T("tavita", `"Umbra House. Old dorm. Closed." He lets that sit. "Keep off."`),
  T("ed", `"What's wrong with it?" [[ed|The boy in the battered hat]] has gone up on his toes, the way a dog goes up at a door.`),
  T("tavita", `"Structural damage, the notice says. Keep off, I say. There's a fence and a padlock, and Mr. Grieve has the only key. He doesn't like the padlock rattled."`),
  LEARN("tavita_x_umbra", "silas_dislike_6", "ed_4"),
  { choice: [
    { text: "\"What happened up there?\"", steps: [ME(`"What happened up there?"`),
      T("tavita", `"It was shut before I came. Ask around and you'll get nine stories. That's how you know nobody knows." He doesn't look at the ridge again.`), AFF("tavita", 1, "Asked straight")] },
    { text: "\"We could just look from the fence.\" (Back Ed up.)", steps: [ME(`"We could just look from the fence."`),
      T("ed", `"THANK you."`), AFF("ed", 1, "Backed him up"),
      T("tavita", `He looks at you for a long, mild moment. "First one's free, bro." That's all. Somehow it is plenty.`), LEARN("tavita_habit", "tavita_2"),
      AFF("tavita", -1, "Egged Ed on"), { run: (s) => { s.flags.ort_free_used = true; } }] },
    { text: "Say nothing. Watch the house.", steps: [TH("A house that doesn't look broken, with a notice that says it is. Even from here, the walls look perfectly straight."),
      N("Beside you [[leona|a girl with a satchel]] is looking at it too, with the same expression.")] } ] },
  { time: 4 },
  T("tavita", `"Right. Job board and the store, down by the gate. Stay together. If you get lost, stand still; I'm easy to find."`),
  { choice: [
    ON(IX.fountain, "Tavita leads the eighteen of you, give or take Hale, out of the Quad and down the palm avenue toward the gate end of campus. Nobody overtakes him. Nobody could."),
    HANG(IX.fountain, "You stay by the fountain and let the gray collars stream after the lantern badge. In a minute the Quad belongs to the gulls and the bronze Chuck again.")
  ] }
] });

scene("or_s_arcade", { background: "@gate__2", steps: [
  ARRIVE(IX.arcade),
  N("An arcade of white arches runs along the front of the Campus Store. In the end alcove, tiled in blue and white, a cork wall three meters wide bristles with slips of colored paper."),
  T("tavita", `"Job board. Yellow slips are campus jobs, green is town, red means somebody's in trouble. New slips go up Monday mornings, after the stipend."`),
  T("imara", `[[imara|A girl with a ledger]], round glasses, a council sash, looks up from a slip she is initialing. "And pay is counted out at my table. Bring the slip signed, or bring nothing."`),
  LEARN("imara_1"),
  N("[[livvie|The girl with the clipboard]] is already reading the wall in rows, lips moving. She writes her name on three sheets in a row, then on a fourth, smaller."),
  T("tomi", `"She'll be on every sheet by Friday," says [[tomi|the boy in the yellow bandana]], admiringly.`), LEARN("livvie_1"),
  T("tavita", `"Store. Eight till eight, Monday to Saturday, shut Sundays. Sleeves, deck boxes, sunscreen, noodles, boosters at list. No singles. For singles you go to town."`),
  N("A sign in the store window agrees with him: NO SINGLES · TRY TOWN. A rack of postcards shows the island with nobody on it."),
  T("cati", `"Mail window at the back!" [[cati|A girl with a mail satchel]] leans out of a hatch, braids swinging. "Ferry's Wednesdays and Saturdays. I bring the sack up myself. Want it on tomorrow's boat? In my box by tonight."`),
  LEARN("cati_1"),
  T("tomi", `Low, at your elbow: "Book's open. Somebody from our lot goes missing before lunch: evens. Two coins gets you two."`),
  { choice: [
    { text: "\"Two on 'somebody'.\"", when: (s) => (s.coins || 0) >= 2, steps: [ME(`"Two on 'somebody'."`), { coins: -2 }, { set: { ort_bet: "some" } },
      T("tomi", `"A man of the world." The coins vanish. You never see where.`), LEARN("tomi_x_tour_book")] },
    { text: "\"Two on 'nobody'.\"", when: (s) => (s.coins || 0) >= 2, steps: [ME(`"Two on 'nobody'."`), { coins: -2 }, { set: { ort_bet: "none" } },
      T("tomi", `"An optimist. I love optimists. They pay for my shoes."`), N("His eyes flick, very briefly, toward [[ed|the boy in the battered hat]]."), LEARN("tomi_x_tour_book")] },
    { text: "\"I'm not betting on my own year.\"", steps: [ME(`"I'm not betting on my own year."`), T("tomi", `"Very noble. Very poor." He shrugs. "Book stays open."`)] },
    { text: "Read the yellow slips instead.", steps: [N("MAIL SORTING · FERRY DAYS · ASK C. AT THE WINDOW. KITCHEN HAND · THE COMMONS · ASK MAMA. STAGE CREW · ASK G. VILLALUZ. Someone has added: CAT SITTER?? in pencil."),
      NOTE("cati", "Mail sorting on ferry days is a paid job on the board; ask her at the mail window.")] } ] },
  { time: 5 },
  T("tavita", `"Library next. Back up the avenue. Mind the bikes."`),
  { choice: [
    ON(IX.arcade, "Back up the palm avenue to the Quad, and across it to the library steps. Halfway up, a stream of blue collars comes down them the other way, led by a red ribbon."),
    HANG(IX.arcade, "You stay under the arcade, in the shade, and let the gray collars go back up the avenue without you. The job board rustles in the draft.")
  ] }
] });

scene("or_s_library", { background: "@campus_core__0", steps: [
  ARRIVE(IX.library),
  T("pilar", `"Rare Hall, out, out, OUT, thank you! Commons, it's all yours, it's lovely, don't touch the ladders!"`),
  T("teobalt", `[[teobalt|A boy in a long red coat]] counts his group past you on the steps. "Fifty-two up, fifty-two down. Your guide's four minutes behind ours. I've allowed for his stride."`),
  N("Inside, the air is cool and papery. Three galleries of dark shelving stand round a well of light; green lamps on long tables; rolling ladders on brass rails."),
  N("Half the shelves hold books. The other half hold binders: every card ever printed, sleeved nine to a page, cataloged by set."),
  T("tavita", `Very quietly, which for him is still quite loud: "Library. Eight in the morning till ten at night. Longer in exam weeks. Talk like this, or she'll make you."`),
  T("shirin", `"I will." [[shirin|A girl at the tutor desk]], gold glasses pushed up into a mass of curls, doesn't stop writing. "Shirin. Tutor desk, ground floor, middays and afternoons."`),
  MET("shirin", "Shirin Daneshvar"),
  T("shirin", `"Struggling? Come before you fail, not after. After is boring for everybody."`),
  LEARN("shirin_1", "shirin_x_library_hours"),
  T("tavita", `He points up, to the third gallery, where a steel door sits between two shelves. "Card Archive. Staff take people in. You go in with written permission, or you don't go in."`),
  N("[[leona|The girl with the satchel]] looks at the steel door a good while longer than anyone else. So, for a second, does [[inya|the girl with the bunny clip]]; then she looks away as if it had cost her something."),
  T("nathan", `"THIS IS SO MANY C—" [[nathan|The spiky-haired boy]] gets as far as that.`),
  N("Every head in the reading room comes up. [[shirin|Shirin]] puts her pen down."),
  { choice: [
    { text: "Elbow Nathan.", steps: [N("You put an elbow in his ribs. He folds round it like a deckchair."),
      T("nathan", `In a whisper you could hear in the Mess: "Sorry! Sorry. So many cards."`), N("[[shirin|Shirin]] picks her pen up again. A very small nod in your direction."), AFF("shirin", 1, "Kept the library quiet")] },
    { text: "\"Let him. It IS a lot of cards.\"", steps: [ME(`"Let him. It IS a lot of cards."`), T("nathan", `"RIGHT?"`), AFF("nathan", 1, "Agreed with him"),
      N("[[shirin|Shirin]] looks at the two of you over her glasses the way a tide looks at a sandcastle."), AFF("shirin", -1, "Encouraged the noise")] },
    { text: "Ask Shirin, quietly, how anyone gets into the Archive.", steps: [ME(`Quietly: "How does anyone get into the Archive?"`),
      T("shirin", `"Written permission from staff. Supervised. Gloves." She doesn't look up. "And no, I can't get you in. Everybody asks. You were polite about it; that's new."`),
      LEARN("shirin_x_archive_rule"), AFF("shirin", 1, "Asked politely")] } ] },
  N("[[dmitri|The boy under the blanket]] has sunk into a reading chair by the window. His eyes are closed. \"I am reading,\" he says, \"with the inside.\""),
  { time: 5 },
  T("tavita", `"Arena next. Out, left, the long way. Quietly."`),
  { choice: [
    ON(IX.library, "Out into the glare and west past the Lecture Hall. \"Lecture Hall,\" Tavita says. \"You've met. Nine fire exits.\" \"Eleven,\" says a mild voice. It's [[leona|the girl with the satchel]], counting doors. \"The plan says nine,\" says Tavita. \"Then the plan is older than the building.\""),
    HANG(IX.library, "You stay among the shelves. The gray collars file out past the tutor desk, Tavita last, ducking under the door frame out of habit. The silence settles back like dust.")
  ] }
] });

scene("or_s_arena", { background: "@campus_west", steps: [
  ARRIVE(IX.arena),
  LEARN("leona_x_fire_exits"),
  N("The Great Arena fills the sky: a pink bowl of a building, ringed with flags, four thousand seats under a ribbed glass roof. Long banners hang down the front. The doors are chained."),
  N("In the glass case by the doors: BATTLE TEAM PRACTICE · WEEKDAYS 3–6 PM · STANDS OPEN DURING PRACTICE · NO FLASH. Chalked underneath: FIRST PRACTICE OF TERM · TODAY."),
  T("tavita", `"Great Arena. Events, finals, and the Battle Team. Weekdays, three till six, they train; the stands are open. Sit quiet, clap after, not during. First practice of term is today."`),
  LEARN("rox_x_arena_practice"),
  N("[[viktor|A man with a compass]] comes down the west path from the direction of the lighthouse, unhurried, and stops at the back of the group as if he had always been there."),
  T("tavita", `"Hale."`), T("viktor", `"Present."`), T("tavita", `"Since when?"`), T("viktor", `"Since now."`),
  N("Tavita writes something in the margin of his list. Whatever it is, it is short."), LEARN("viktor_x_skipped_hall"),
  N("Round the curve of the arena comes a knot of white collars behind the silver star pin."),
  T("sebastian", `"...the Tower keeps its own box, by invitation, of course. The captain's portrait hangs in the atrium. Also by invitation, I'm afraid." He sees you. "Tavi. Still walking them the long way?"`),
  T("tavita", `"Same walk for everybody, Sebastian." Pleasant. Final.`), LEARN("sebastian_x_by_invitation"),
  N("[[freddie|A girl with goggles pushed up on her head]] holds up four fingers at you, then a fifth, and mouths: by invitation."),
  N("[[gideon|A boy in white gloves]] considers [[inya|the girl with the bunny clip]] the way one considers a stain."),
  T("gideon", `"Gray collars sit in the upper tier, I believe. Nearer the weather."`),
  { choice: [
    { text: "\"Best view of the stage is from the top. Ask anyone who's paid for a ticket.\"", steps: [ME(`"Best view of the stage is from the top. Ask anyone who's ever paid for a ticket."`),
      T("inya", `"Ha." Short, delighted. "He's right, you know."`), AFF("inya", 1, "Stood up for her"), LEARN("inya_like_7"),
      T("gideon", `"How lovely for you both." He doesn't look at you again. That, it turns out, is what he does instead of losing.`), AFF("gideon", -1, "Answered for her")] },
    { text: "Leave it to Inya.", steps: [T("inya", `"Come down to the Terraces after three and say it at a table." Bright, quick, not angry yet. "Or don't. Then I'll know."`), LEARN("inya_x_never_backs_down"),
      T("gideon", `"Ranked counts from today, I'm told. Within twenty places." A small smile. "I'm not within twenty places of you."`)] },
    { text: "Glance at Tobias.", steps: [N("[[tobias|The broad boy with the broken nose]] hasn't moved, but he has somehow become slightly bigger."),
      T("tobias", `Level: "Top tier's where you can see who's lying."`), N("[[gideon|The boy in white gloves]] decides the tour is moving on, and moves with it."), AFF("tobias", 1, "Let him say it")] } ] },
  T("branden", `"Is Lilia Mann in there? Does she practice today? Does she come?" [[branden|The flame-haired kid]] has his face against the glass case.`),
  T("tavita", `"Not this week, little man. She's off the island, playing a tournament."`), T("sebastian", `"Her chair is kept," says Sebastian, and takes his white collars away round the curve.`), LEARN("lilia_x_abroad_orientation"),
  N("And then [[ed|the boy in the battered hat]] is gone. A moment later he is halfway up the outside of the arena wall, on the ledge under the banners, waving."),
  T("ed", `"You can see the SEA from here!"`),
  N("Tavita walks over without hurrying, reaches up, takes him by the belt and lifts him down like a suitcase. \"Thank you!\" Ed says, and means it."), LEARN("ed_x_arena_ledge"),
  WHEN((s) => !!V(s, "ort_bet") && V(s, "ort_bet") !== "paid", { scene: "or_bet_settle" }),
  { time: 4 },
  T("tavita", `"Domes. Then the Terraces. Then food. Hale, walk where I can see you."`),
  { choice: [
    ON(IX.arena, "Along the front of the arena to the four white domes, half sunk in the lawn like golf balls, each with a brass number over the door. Tavita holds Dome 1 open with one hand."),
    HANG(IX.arena, "You stay by the glass case and read the notice again while the gray collars head for the domes. Behind the chained doors, something hums: the arena, breathing.")
  ] }
] });

// Tomis Buch: „jemand aus den Commons geht vor dem Mittag verloren“ (Ed geht immer verloren; Rowan selbst zählt auch)
scene("or_bet_settle", { steps: [
  { when: (s) => V(s, "ort_bet") === "none", jump: "lost" },
  T("tomi", `"Somebody went missing before lunch." Two coins and two more appear in your palm. "Pleasure doing business. Tell your friends."`), { coins: 4 }, { set: { ort_bet: "paid" } }, { end: true },
  { label: "lost" },
  T("tomi", `"Somebody went missing before lunch." He spreads his hands. "Ed. It's always Ed. I'd tell you I'm sorry, but I'd be lying, and I don't lie to customers."`), { set: { ort_bet: "paid" } }
] });

scene("or_s_domes", { background: "trial_dome", steps: [
  ARRIVE(IX.domes),
  N("Inside Dome 1 a single holo-table stands on a round dais under a lattice of projectors, with a judge's chair, a score clock and two rows of benches for witnesses. It smells of ozone and floor polish."),
  T("tavita", `"Trial Domes. Four of them. Ranked games, exams, practicums. You book a dome at the registrar's table; at midday it's here."`),
  T("zeynep", `[[zeynep|The girl with the stamp]] doesn't look up from her black ledger. "Results are signed here and stamped. Or they did not happen."`), LEARN("zeynep_1"),
  N("By the back wall [[helical|a gaunt man in a lab coat]] is checking a projector with a small light. [[maisie|The girl in welding goggles]] is on her knees by a grate in the floor, looking down it."),
  T("maisie", `"There's a whole plant under here, love! Look at it! Cables thick as your arm!"`),
  T("helical", `"Forgive me." Quiet, courteous, tired. "That grate is not on the tour, Miss Voltage." "No, sir." She stays exactly where she is. "There is a plant. It stays under there."`),
  LEARN("maisie_x_plant_grate"), MET("helical", "Prof. Helical"),
  { choice: [
    { text: "Kneel down next to Maisie and look.", steps: [N("Below the grate, in a blue half-dark, cables run like roots between humming cabinets. Something down there ticks, slowly."),
      T("maisie", `"See? It hums. It hums flat, mind." Delighted to have company.`), AFF("maisie", 1, "Looked with her"),
      T("helical", `A sigh. "Magic lanterns with good manners. That's all they are." He says it to the grate, not to you.`), LEARN("helical_2")] },
    { text: "Ask Zeynep how booking works.", steps: [ME(`"How does booking work?"`),
      T("zeynep", `"Name, opponent, time. Twenty places either way on the ladder. I write it in, I stamp it out." A pause. "You asked before you needed to. Good."`), LEARN("zeynep_x_booking"), AFF("zeynep", 1, "Asked properly")] },
    { text: "Ask the professor what's down there.", steps: [ME(`"What's down there, sir?"`),
      T("helical", `"Projectors, cable, cooling, and a great deal of patience, mostly mine." A tired half-smile. "Magic lanterns with good manners. Thank you for asking instead of looking."`), LEARN("helical_2"), AFF("helical", 1, "Asked instead of looking")] } ] },
  N("[[freya|The tall girl with the pale braid]] has sat down on the witness bench and stretched out her legs. \"Comfortable,\" she says, like a verdict."),
  { time: 4 },
  T("tavita", `"Terraces. Then food. I can hear some of you thinking about food."`),
  { choice: [
    ON(IX.domes, "Out past the domes, and the ground drops away: broad stone steps going down the hillside to the sea, every level set with tables under striped awnings."),
    HANG(IX.domes, "You stay in the dome, by the benches, while the gray collars clatter out. [[zeynep|The girl with the stamp]] turns a page. The projectors tick.")
  ] }
] });

scene("or_s_terraces", { background: "@campus_west", steps: [
  ARRIVE(IX.terraces),
  N("The Duel Terraces step down the hill like a paddy field. Small flat holograms flicker on half the tables, no bigger than chess pieces. A chalkboard on each level lists who is waiting for a game."),
  T("tavita", `"Duel Terraces. Open air, always open, busiest in the afternoon. This is where ranked actually gets played. Domes are for show and for exams."`),
  T("tavita", `"Evenings the registrar's table is down at the foot of the steps. Stamped, or it didn't happen. You heard her."`),
  N("[[rana|The scowling girl with the red bows]] walks away from the group to an empty table on the second level and sits down at it, both hands flat on the top. Nobody follows her."),
  T("inya", `"Three o'clock." [[inya|The girl with the bunny clip]] is looking at the chalkboards like a menu. "The minute the tour's done, I'm here."`),
  T("hedda", `"We've got a whole second half first!"`), T("inya", `"I know. I'm being patient. Look at me being patient."`),
  { choice: [
    { text: "Go and sit across from Rana, and say nothing.", steps: [N("You sit. She looks at you. \"Don't,\" she says."), N("You don't. The awning snaps in the wind. After a while her hands come off the table."),
      T("rana", `"These are better before anybody's played on them." Barely audible. Then, normal: "Go away now."`), AFF("rana", 1, "Sat and said nothing"), LEARN("rana_x_unplayed_tables")] },
    { text: "\"I'll find you after three, Inya.\"", steps: [ME(`"I'll find you after three, Inya."`), T("inya", `"Find me? I'll be first in the queue."`), AFF("inya", 1, "Up for it")] },
    { text: "Look at the sea.", steps: [TH("Below the tables, the sea. Above, the white domes. Somewhere in between, a hundred people about to find out where they stand.")] } ] },
  { time: 4 },
  T("tavita", `"Food. The Mess. Half twelve. Walk, don't run; it's free, it'll still be there."`),
  { choice: [
    ON(IX.terraces, "Down the west path to the Quad and across to the Mess. Half the island seems to be going the same way."),
    HANG(IX.terraces, "You stay on the Terraces with the awnings and the gulls. The gray collars go off toward the Mess without you, Tavita's topknot last over the hedge.", "Stay on the Terraces and skip lunch with the group.")
  ] }
] });

// ═══════════ Mittagessen (Mess) ═══════════
const ATE = { run: (s) => { s.flags.or_lunch_done = true; } };
const TABLE = (key, scn) => ({ run: (s) => { s.vars.or_lunch_table = key; } , scene: scn });
scene("or_lunch", { background: "@campus_core__7", steps: [
  { run: (s) => { s.minutes = Math.max(s.minutes, 750); setLoc(s, "cafeteria"); } },
  { when: (s) => WITH(s) && V(s, "ort_st") === LUNCH, jump: "with" },
  N("The Mess is as loud as a railway station. Every first-year on the island is in here, and the three guides, and the serving line steams with rice and fish and something the board calls CHEF'S GAMBLE."),
  { run: (s) => { s.flags.or_with = true; s.vars.ort_st = LUNCH; s.vars.ort_arr = s.minutes; } },
  { jump: "hall" },
  { label: "with" },
  N("The Mess is as loud as a railway station. Tavita steers the gray collars in through the doors and into the end of the serving line like a tugboat bringing in a ferry."),
  { label: "hall" },
  N("A card at the till says ORIENTATION LUNCH · COURTESY OF THE STUDENT COUNCIL. Nobody pays. Several people take two puddings and look over their shoulders."),
  N("Seating is by collar, unofficially: white collars at the raised end, blue in the middle, gray by the doors. Today nobody enforces it. Today you've got a tray and a choice."),
  { prompt: "Where do you sit?", choice: [
    { text: "With [[nathan|the spiky-haired boy]] and [[baylee|the tall boy in the straw hat]], at the end by the doors.", steps: [TABLE("nathan", "or_lt_nathan")] },
    { text: "With bungalows 2 and 3: [[inya|the girl with the bunny clip]], [[livvie|the girl with the clipboard]], [[hedda|the girl with green hair]]…", steps: [TABLE("bungalows", "or_lt_bungalows")] },
    { text: "With [[fiona|the girl in black lace]], [[leona|the girl with the satchel]] and [[maisie|the girl in goggles]]; Tavita's at that end.", steps: [TABLE("b4", "or_lt_b4")] },
    { text: "Take the empty seat at the Rare Hall table.", steps: [TABLE("rare", "or_lt_rare")] },
    { text: "Carry your tray up to the Tower end.", steps: [TABLE("tower", "or_lt_tower")] } ] },
  ATE,
  { time: 6 },
  N("The fish is good. The noise is enormous. Somewhere above it all the clock tower bell rings one, and nobody hears it but you."),
  { when: (s) => s.minutes >= T2, scene: "or_t2_start" },
  { when: (s) => s.minutes >= T2, end: true },
  { choice: [
    { text: "Stay at the table until Tavita stands up.", steps: [{ run: (s) => { s.minutes = Math.max(s.minutes, T2); } }, { scene: "or_t2_start" }] },
    { text: "Finish your tray and stretch your legs until quarter past.", steps: [
      N("You stack your tray and get up. Tavita, at the far end, raises one finger without looking: quarter past. You nod at nobody."),
      { mapTo: ["campus_core__7", 12, 15] }] } ] }
] });

scene("or_lt_nathan", { steps: [
  N("[[nathan|The spiky-haired boy]] makes room on the bench by shoving [[ed|the boy in the battered hat]] one seat along, who shoves [[tobias|the boy with the broken nose]], who doesn't move."),
  T("nathan", `"Rowan! What did you think of Tavita? He's a DOOR! He's a door that talks! I love him!"`),
  { choice: [
    { text: "\"He's a door I'd want on my side.\"", steps: [ME(`"He's a door I'd want on my side."`), T("nathan", `"RIGHT? I'm going to get a slip off him one day, just to say I did."`), AFF("nathan", 1, "Agreed about Tavita")] },
    { text: "\"Keep it down, he's right there.\"", steps: [ME(`"Keep it down, he's right there."`), T("nathan", `"Where?" He turns all the way round. Tavita, three tables off, raises a fork in greeting. "Oh no. OH NO. He heard."`), N("[[baylee|Baylee]] laughs, once, deep, into his water.")] } ] },
  T("ed", `"I climbed the arena. Did you see? The SEA, Rowan."`),
  T("tobias", `"He got lifted down by his belt." Level. "Like luggage."`), T("ed", `"Like VALUABLE luggage."`),
  T("baylee", `[[baylee|The tall boy]] has finished his plate and is looking at yours. "Eating that?"`),
  { choice: [
    { text: "Push the rest of your fish across.", steps: [N("He eats it slowly and thoroughly. \"Thanks,\" he says. It sounds like more than one word."), AFF("baylee", 1, "Shared his lunch")] },
    { text: "\"Get your own.\"", steps: [ME(`"Get your own."`), T("baylee", `A slow nod. "Fair." He gets his own.`)] } ] }
] });

scene("or_lt_bungalows", { steps: [
  N("You squeeze in between [[livvie|the girl with the clipboard]] and [[inya|the girl with the bunny clip]]. Across the table [[freya|the tall girl with the pale braid]] reads with one hand and eats with the other."),
  T("livvie", `"Thirty-eight free lunches at four credits a tray." Flat, to her notebook. "A hundred and fifty-two credits. Somebody's budget took that. Tomorrow it's ours again: four a tray at the Mess, nothing at Mama's."`),
  T("inya", `"Mama's is better anyway."`), T("rana", `[[rana|The scowling girl]], at the end, without looking up: "Mama's is better."`),
  T("hedda", `[[hedda|The tiny girl with green hair]] slaps a sheet on the table between the salt and the water jug. "Petition. End seating by collar in the Mess. Sign."`),
  T("freya", `"It's unofficial," says Freya, turning a page. "You can't end unofficial."`), T("hedda", `"Watch me."`),
  { choice: [
    { text: "Sign it.", steps: [N("You sign. Your name goes under [[trixie|the striped-shirt girl]]'s, which has a small bee drawn beside it."), AFF("hedda", 1, "Signed the petition"),
      T("hedda", `"Thank you. That's eleven. Tomorrow it'll be forty."`), LEARN("hedda_4")] },
    { text: "\"I'm sitting where I like already. Isn't that the point?\"", steps: [ME(`"I'm sitting where I like already. Isn't that the point?"`),
      T("hedda", `She opens her mouth, shuts it, opens it again. "That's a terrible argument and I'll have an answer for it by supper."`), T("freya", `Behind the book, a single low laugh.`), AFF("freya", 1, "Made her laugh")] } ] },
  T("inya", `"After three. Terraces." She points her fork at you, then at [[rana|Rana]]. "Both of you. I'm not saying it twice."`), T("rana", `"You've said it four times."`)
] });

scene("or_lt_b4", { steps: [
  N("At the end of the long table [[maisie|the girl in welding goggles]] is explaining the hologram plant with a chip, a fork and a pea. [[fiona|The pale girl in black lace]] eats very slowly. [[leona|The girl with the satchel]] has a notebook open beside her tray."),
  T("maisie", `"...and this pea's the projector, see, and it's humming flat, I'd swear to it. Professor caught me looking. Nice about it, mind."`),
  T("leona", `"Eleven exits," says Leona, to nobody in particular. "The plan says nine. I've written to nobody about it. I just wanted it written down."`),
  T("fiona", `"I like a building with more ways out than it admits to." Low and slow. "So does everybody at my family's firm."`),
  T("tavita", `From the end of the bench, a voice like a bass drum: "Lunch is on the council today. Tomorrow a tray's four credits to a gray collar. Mama's is free. Four years I've eaten at Mama's. It's why I'm the size I am."`),
  LEARN("tavita_x_lunch_on_council", "tavita_4"),
  { choice: [
    { text: "\"Why did you stay in the Commons four years?\"", steps: [ME(`"Why did you stay in the Commons four years?"`),
      T("tavita", `He thinks about it longer than you expected. "Food." A beat. "And somebody has to be the big brother of the Row." Then he goes back to his fish, as if he had said less than he had.`),
      AFF("tavita", 1, "Asked about him")] },
    { text: "Ask Fiona what her family's firm does.", steps: [ME(`"What does your family's firm do?"`),
      T("fiona", `"We bury people. Beautifully." Her voice slips, for one word, an octave up and ordinary, and she clears her throat. "Blackwood & Daughters. Third generation."`), LEARN("fiona_5", "fiona_x_voice_act"), AFF("fiona", 1, "Asked properly")] },
    { text: "Help Maisie with the pea diagram.", steps: [N("You add a second pea as a backup projector. Maisie looks at you with real respect."), T("maisie", `"Redundancy! A man after my own heart."`), AFF("maisie", 1, "Got the pea")] } ] }
] });

scene("or_lt_rare", { steps: [
  N("The blue collars shift along without being asked. [[teobalt|The boy in the long red coat]] slides a sheet of paper over to your side before you've sat down."),
  T("teobalt", `"Lunch rota. For people who forget lunch." He taps a line. "You're on it. I added you this morning. It seemed likely."`), LEARN("teobalt_x_rotas"), AFF("teobalt", 1, "Sat at his table"),
  T("noor", (s) => `[[noor|A quiet girl in a blue hijab]], very precise: "There is a misprint on page nine of the Charter. I have informed the council in writing. You may wish to know` + (s.flags.or_charter_signed ? `, as a signatory."` : ` before you sign it."`)),
  T("marit", `"NOOR! It's LUNCH!" [[marit|The girl with orange bows]] beams down the table. Ordinary voice: "Sorry. Hi. I'm Marit. I'm loud. You'll get used to it; people do."`), MET("marit", "Marit Solberg"),
  N("Halfway through, [[sunny|the sun-browned girl]] stands up, says \"Right,\" to nobody, and walks the whole length of the Mess up to the Tower end, straight to [[ashton|the boy with the rose]]."),
  N("Whatever she says to him, it's short. He goes pink. She comes back and sits down and eats a potato as if nothing at all has happened."), LEARN("sunny_x_eyes_ashton"),
  T("pippa", `[[pippa|The freckled girl in the yellow bow tie]] has a camera up. "Can I? You, with the rota. It's a good picture. Analog. You'll see it in a week."`),
  { choice: [
    { text: "\"Go on, then.\"", steps: [ME(`"Go on, then."`), N("Click. She winds on with her thumb, delighted."), PHOTO("or_rare_table", "Rowan at the Rare Hall lunch table, Teobalt's rota in front of him", { who: ["rowan", "teobalt", "noor", "marit"] }), AFF("pippa", 1, "Let her take the picture")] },
    { text: "Put a hand up in front of your face.", steps: [N("She takes it anyway, of the hand. \"That one's better,\" she says. \"That one's a story.\""), PHOTO("or_rare_hand", "A hand in front of Rowan's face at the Rare Hall lunch table", { who: ["rowan"] })] } ] }
] });

scene("or_lt_tower", { steps: [
  N("The white collars at the raised end go quiet as you come up the step with your tray. Not rudely. Carefully, the way people go quiet at a museum."),
  T("sebastian", `[[sebastian|The boy with the silver star pin]] smiles, warm and even. "Seating's by collar, unofficially. Today, of course, nobody's enforcing it." He moves his own tray an inch to make room. "Sit."`),
  T("gideon", `"Today," says [[gideon|the boy in white gloves]], to his water glass.`), AFF("gideon", -1, "Sat at the Tower end"),
  T("georgie", `[[georgie|A small girl with a feather in her hair]] looks up from a sandwich. "Is it all right if I keep sitting here? It's loud. I usually eat in the library, but it's orientation."`),
  LEARN("georgie_3", "georgie_x_asks_permission"),
  { choice: [
    { text: "\"You don't need to ask. Sit wherever you like.\"", steps: [ME(`"You don't need to ask. Sit wherever you like."`), T("georgie", `She thinks about it seriously. "Okay." She stays exactly where she was, but differently.`), AFF("georgie", 1, "Told her she needn't ask")] },
    { text: "Ask her what she's eating.", steps: [ME(`"What've you got?"`), T("georgie", `"Cheese and tomato. My favorite part of tournaments is the sandwiches after." She offers you half without being asked, and then looks startled at herself.`), LEARN("georgie_x_after_handshake"), AFF("georgie", 1, "Talked sandwiches")] } ] },
  T("freddie", `[[freddie|The girl with goggles on her head]] leans across. "He said 'by invitation' seven times before lunch. I'm counting. You can help with the second half."`),
  T("sebastian", `"Freddie." Perfectly pleasant. "Eat your lunch."`)
] });

// 13:15: Tavita sammelt die Commons in der Mess ein
scene("or_t2_start", { background: "@campus_core__7", steps: [
  { run: (s) => { s.minutes = Math.max(s.minutes, T2); setLoc(s, "cafeteria"); s.flags.or_t2_started = true; } },
  N("At a quarter past one Tavita stands up, and the bench he was sitting on rises an inch."),
  T("tavita", `"Commons! Trays back. Second half." He counts. He doesn't need the list; he points, and his lips move. "...sixteen, seventeen, eighteen. Good."`),
  WHEN((s) => !F(s, "met_tavita"), N("[[tavita|The huge boy with the lantern badge]] stops at you. \"Vance? Tavita Leota. Head proctor. You're with me for the second half.\"")),
  WHEN((s) => !F(s, "met_tavita"), MET("tavita", "Tavita Leota")),
  WHEN((s) => !F(s, "or_tour_started") && HALL_NONE(s), T("tavita", `"Wasn't in the hall, weren't on the first half." Mild. "There's a second half. You're on it now."`)),
  { run: (s) => { s.flags.or_tour_started = true; s.flags.or_with = true; } },
  ...WALK(LUNCH, "Out of the Mess into the white glare, east across the Quad and into the Workshops: the long north-lit building at the end with the wide windows is the Design Lab.")
] });

// ═══════════ Zweite Hälfte ═══════════
scene("or_s_lab", { background: "@campus_east__0", steps: [
  ARRIVE(IX.lab),
  N("A long loft that smells of fresh ink, cutting mats and instant noodles. Pinboards shingled with card frames at every stage: pencil scribble, gray-box prototype, proof sheet."),
  N("At a bench under the windows [[wren|a girl in a gold jacket and what may be pajamas]] is cutting a card frame with a scalpel. She does not look up."),
  T("tavita", `"Design Lab. Open all day." A glance at the sleeping bag in the corner. "Unofficially, all night."`),
  T("wren", `To the card, not to you: "Mm. All night." A small hum. "Door's always open. People wander in. Some of them stay."`), LEARN("wren_x_prototype_lab"),
  N("The gold jackets drift away from the group as if pulled: [[hedda|Hedda]] to the guillotine, [[trixie|the girl in the striped shirt]] to the wall of tiny drawers, [[viktor|Viktor]] to a proof sheet that looks like a map."),
  T("tavita", `He points at a back door. "Through there, Mr. Kaboom's workshop. When the half-door's open, you can go in. When it's bolted, you can't. Most Monday afternoons he tells stories."`),
  LEARN("chuck_x_story_hour"),
  N("The half-door is bolted. [[inya|The girl with the bunny clip]] looks at it for a long second, then turns away and studies a pinboard with great attention."),
  { choice: [
    { text: "Ask Wren what she's cutting.", steps: [ME(`"What are you cutting?"`), T("wren", `A hum. Then, suddenly intense: "A frame. It's wrong by a hair. I'm finding which hair." She holds it up to the light. "That one."`),
      AFF("wren", 1, "Asked about the work"), MET("wren", "Wren Ishikawa")] },
    { text: "Knock on the bolted half-door, just once.", steps: [N("Knock. Silence. Something inside goes on ticking."),
      WHEN((s) => !F(s, "ort_free_used"), T("tavita", `"Bolted means bolted." Mild as milk. "First one's free, bro."`)),
      WHEN((s) => !F(s, "ort_free_used"), LEARN("tavita_habit", "tavita_2")),
      WHEN((s) => F(s, "ort_free_used"), T("tavita", `"Bolted means bolted." He looks at you a moment longer. "That's two. I remember."`)),
      { run: (s) => { s.flags.ort_free_used = true; } }, AFF("tavita", -1, "Knocked anyway")] },
    { text: "Look at the pinboards.", steps: [N("Hundreds of half-made cards. On one, somebody has drawn a moth in a crown and written COURT? underneath. On another, in tiny capitals: WHY IS THIS FUN. ANSWER BEFORE PRINTING."),
      TH("Every card I've ever played started on a board like this. Somebody's pencil.")] } ] },
  { time: 5 },
  T("tavita", `"Studio. Next door. Don't knock there either."`),
  { choice: [
    ON(IX.lab, "Out into the sun again and along the path to a black-walled building with a red lamp over the door. The lamp is lit."),
    HANG(IX.lab, "You stay in the lab by the pinboards. The gray collars troop out; [[wren|Wren]] keeps cutting. The scalpel makes a sound like somebody turning a page.")
  ] }
] });

scene("or_s_studio", { background: "@campus_east", steps: [
  ARRIVE(IX.studio),
  N("Broadcast Studio: black walls, a red ON AIR lamp over the door, lit. Through the long window, a desk for two casters facing three cameras, and a wall of monitors."),
  N("At the desk [[bex|a girl with a cat-eared headset]] and purple hair sees eighteen gray collars at the glass. She waves with both hands, then holds up a card in marker: HELLO COMMONS."),
  T("tavita", `"Broadcast Studio. Auxiliary classes at midday. When the ON AIR lamp's lit, nobody knocks. Nobody. The Top Deck goes out from here, Tuesdays and Fridays at half six, when the season's running."`),
  LEARN("bex_x_on_air_lamp"),
  T("sammy", `[[sammy|The boy in the long black coat]], to the glass, slowly: "I could stage something in there. In the dark." Then, ordinary: "Sorry. I just mean it would look good."`),
  T("maisie", `"Three monitors off one feed," says [[maisie|Maisie]], with deep satisfaction. "Told you."`),
  { choice: [
    { text: "Wave back.", steps: [N("You wave. Behind the glass she points at you, writes something on a fresh card and holds it up: THE WILDCARD! with two underlines."),
      TH("So much for keeping my head down."), AFF("bex", 1, "Waved back")] },
    { text: "Pull a face at the glass.", steps: [N("You pull the worst face you have. She pulls a worse one instantly, then turns to the camera and says something into the headset that makes the man at the mixing desk put his head in his hands."),
      AFF("bex", 1, "Pulled a face"), T("tavita", `"That was on air," says Tavita, without turning his head.`)] },
    { text: "Keep your hands in your pockets.", steps: [TH("Cameras. Not today.")] } ] },
  { time: 4 },
  T("tavita", `"Gym and pool. South. It's a walk. Hydrate."`),
  { choice: [
    ON(IX.studio, "South, down through the trees to the far end of campus, where a high timber hall stands at one end of a terrace and a fifty-meter pool glitters at the other."),
    HANG(IX.studio, "You stay by the studio window. The ON AIR lamp burns on. The gray collars go off south, Tavita at the back now, herding.")
  ] }
] });

scene("or_s_gym", { background: "@campus_sw", steps: [
  ARRIVE(IX.gym),
  N("The gymnasium is a high timber hall with a bouldering wall whose holds are shaped like coins and card symbols. Out on the terrace, the pool: hard blue water, flags snapping, lane ropes in dorm colors."),
  N("White and gold, blue, gray. The gray rope is on the outside lane, nearest the sea."),
  N("The Rare Hall group is lined up along the pool rail. [[sunny|The sun-browned girl]] is looking at the lifeguard's chair the way some people look at a throne."),
  T("rox", `[[rox|A compact woman with a whistle and a stopwatch]] comes out of the gym doors at a jog. "Commons! Line! Plank! Twenty seconds! Go!"`),
  N("Eighteen gray collars hit the warm concrete. So does Tavita, without being asked. [[tobias|The broad boy]] and [[ed|Ed]] are flat and steady; [[nathan|Nathan]] is talking."),
  T("rox", `"Delgado. Coach. Physical Conditioning, and the Battle Team." She clicks the stopwatch. "Gym's open seven till ten. Open training. Up!"`), MET("rox", "Coach Delgado"),
  T("tavita", `Getting up, not even breathing hard: "Pool: lane swimming mornings, open swim midday to evening, lifeguard on. Gray rope's ours."`),
  WHEN((s) => true, N("[[inya|The girl with the bunny clip]] stays well back from the edge of the pool, arms folded. [[baylee|Baylee]] doesn't go near it at all.")),
  { choice: [
    { text: "Hold the plank properly, to the last second.", steps: [N("Your arms shake. You hold it. She notices; she notices everything."), T("rox", `"Again." Then, almost smiling: "Kidding. Good. Don't get cocky."`), LEARN("rox_habit"), AFF("rox", 1, "Held the plank")] },
    { text: "\"Is the Battle Team training today, Coach?\"", steps: [ME(`"Is the Battle Team training today, Coach?"`),
      T("rox", `"Three o'clock. Arena. First practice of term. Stands are open." She points the stopwatch at you. "Don't clap during drills. I'll know it was you."`), LEARN("rox_x_arena_practice"), AFF("rox", 1, "Asked about the team")] },
    { text: "\"Twenty seconds? I thought there'd be more.\"", steps: [ME(`"Twenty seconds? I thought there'd be more."`),
      T("rox", `"Name?" "Vance." "Vance." She writes it on the back of her hand. "There will be more, Vance. Next week. For you."`), AFF("rox", -1, "Mouthed off")] } ] },
  { time: 4 },
  T("tavita", `"Infirmary. Other end of the path. Nobody's going in today, Venture."`), T("ed", `"Not TODAY."`),
  { choice: [
    ON(IX.gym, "Back along the south path to a whitewashed bungalow with a verandah, at the quiet end of campus where the ground dips toward the Commons cove."),
    HANG(IX.gym, "You hang back by the pool rail. The gray collars go off along the path; the whistle goes back inside. The flags snap on above the water.")
  ] }
] });

scene("or_s_infirmary", { background: "@campus_sw__0", steps: [
  ARRIVE(IX.infirmary),
  N("Inside: six curtained beds, a dispensary hatch, an eye chart made of card symbols, a jar of barley sugar on the desk. The windows are open to the sea, and the curtains breathe."),
  T("camille", `[[camille|A nurse in a white uniform and cap]], a fresh bandage still in her hand, looks at eighteen first-years in her doorway with a tired, kind smile. "Infirmary. I'm Nurse Moreau. I'm here day and night, more or less."`),
  MET("camille", "Nurse Moreau"),
  T("camille", `"A doctor comes over on his own launch on Thursdays. The rest of the week it's me. Water, sunscreen, sleep. You'd be amazed how many of you I'll see for the lack of one of those."`), LEARN("camille_1"),
  T("ed", `"Where do you keep the crutches?"`), T("camille", `"Why?"`), T("ed", `"Planning."`), T("camille", `She looks at him properly for the first time. "We'll see a lot of each other, won't we."`),
  N("[[livvie|The girl with the clipboard]] asks, very quietly, what it costs. \"Nothing,\" says Nurse Moreau. \"It's in the fees.\" Livvie breathes out as if she had been holding it since the ferry."),
  { choice: [
    { text: "Take a barley sugar from the jar.", steps: [N("You take one. Nurse Moreau watches you unwrap it."), T("camille", `"When did you last eat?" "Lunch. Just now." "Good." She doesn't quite believe anyone, on principle.`),
      LEARN("camille_x_barley_sugar", "camille_habit"), AFF("camille", 1, "Took a barley sugar")] },
    { text: "\"What do you see most of?\"", steps: [ME(`"What do you see most of?"`),
      T("camille", `"Sunburn. Then blisters. Then people who forgot to eat." A glance at the boy in the hat. "Then whatever he's planning."`), AFF("camille", 1, "Asked about her work")] },
    { text: "Look at the eye chart.", steps: [N("The top line is a single big flame symbol. The bottom line is so small it might just be a rumor. You get to the fourth line and stop, satisfied.")] } ] },
  { time: 4 },
  T("tavita", `"Greenhouse. Back up toward the Workshops. Last stretch of the long bit."`),
  { choice: [
    ON(IX.infirmary, "Up the path again, north and east, to an iron-and-glass house fogged on the inside, at the far corner of the Workshops."),
    HANG(IX.infirmary, "You stay on the verandah with your barley sugar. The gray collars go back up the path; Nurse Moreau goes back to her bandage.")
  ] }
] });

scene("or_s_greenhouse", { background: "@campus_east__3", steps: [
  ARRIVE(IX.greenhouse),
  N("Steam, orchids, tree ferns. Condensation runs down the glass in slow rivers. A potting bench is littered with labels in a square, careful hand, and a wicker chair sits by the stove with a blanket and an almanac."),
  T("tavita", `"Greenhouse. Open in daylight. Mr. Grieve's. Don't touch his chair."`), N("Nobody touches the chair. Several people look at it as if it might be watching."),
  N("[[baylee|The very tall boy in the straw hat]] has gone still among the seedling trays. He touches the edge of one with a fingertip."),
  T("baylee", `"These want pricking out." It is the longest sentence anybody has heard from him all day.`),
  T("trixie", `"Are there bees? Could there be bees? There should be bees!" [[trixie|The girl in the striped shirt]] is turning on the spot.`),
  T("tavita", `"Ask Mr. Grieve. He'll say no first."`), LEARN("trixie_x_greenhouse_bees"),
  { choice: [
    { text: "Stand by Baylee and ask about the seedlings.", steps: [ME(`"What does pricking out mean?"`),
      T("baylee", `He thinks. "Too many in one tray. They fight. You lift 'em out, one each, so they've room." A pause. "Same with calves."`), AFF("baylee", 1, "Asked about the seedlings"), LEARN("baylee_x_seedlings")] },
    { text: "Help Trixie look for a bee.", steps: [N("You find one together, on the inside of a vent, cross and dusty. Trixie stops dead. \"Good afternoon,\" she tells it, quite seriously."),
      LEARN("trixie_habit"), AFF("trixie", 1, "Found her a bee")] },
    { text: "Wipe a clear patch in the glass and look out.", steps: [TH("Outside, the Workshops in the sun. In here, a whole other weather. You could hide in here for a year.")] } ] },
  { time: 4 },
  T("tavita", `"Theater. Then we go round by Rare Hall and down to the gate. Nearly done."`),
  { choice: [
    ON(IX.greenhouse, "Across the lawn to a small red-brick playhouse with a carved balcony over the door. A board by the steps says REHEARSALS 3–9."),
    HANG(IX.greenhouse, "You stay among the ferns in the warm. The glass door swings shut behind the last gray collar and the steam closes over the gap.")
  ] }
] });

scene("or_s_theater", { background: "@campus_east", steps: [
  ARRIVE(IX.theater),
  T("tavita", `"Little Theater. Rehearsals three till nine. Shows before every festival." He takes a ring of keys off his belt. "Proctor's key. Two minutes. Nobody goes on the stage."`),
  N("Inside: three hundred red velvet seats in the half-dark, a gilded arch chipped at child height, a painted volcano half lowered. And at center stage, a single bare bulb on a stand, burning."),
  T("fiona", `[[fiona|The pale girl in black lace]] lets out a long, pleased breath. "A ghost light. One is always left burning, so the ghosts can see to perform."`),
  N("[[sammy|The boy in the long black coat]] has a second notebook out, the small one, and is writing very fast."), LEARN("fiona_x_ghost_light", "sammy_9"),
  { choice: [
    { text: "Step up onto the stage, just for a second.", steps: [N("One step. The boards give a little under you. The seats go on forever."), T("tavita", `"Off the stage, bro." Not loud. You're off it.`), TH("Worth it."), AFF("tavita", -1, "Got on the stage")] },
    { text: "Ask Fiona why the ghosts need light.", steps: [ME(`"Why do the ghosts need light?"`),
      T("fiona", `"Practically? So nobody falls into the pit in the dark." Her real voice slips through, light and quick. "But I prefer the ghosts. Everybody does, secretly."`), AFF("fiona", 1, "Asked about the ghost light")] },
    { text: "Stand at the back with Sammy and watch the bulb.", steps: [T("sammy", `Very quietly, in his ordinary voice: "One day I'm going to do something in here that people remember." He doesn't look embarrassed for once.`), AFF("sammy", 1, "Stood with him")] } ] },
  { time: 3 },
  T("tavita", `Locking up: "Rare Hall, then the gate, then home. Last leg."`),
  { choice: [
    ON(IX.theater, "Back down past the Commons end of campus to a four-story sandstone block with blue carpet showing through its doors: Rare Hall. The blue collars are just coming back to it."),
    HANG(IX.theater, "You stay on the theater steps while Tavita locks up and walks the gray collars away. The board says REHEARSALS 3–9. Not long now.")
  ] }
] });

scene("or_s_rare", { background: "@gate", steps: [
  ARRIVE(IX.rare),
  T("pilar", `"Commons! Hello again! Welcome to Rare Hall! Our desk is your desk, after you've signed in!" [[pilar|The girl with the red ribbon]] waves her group through the doors like a conductor.`),
  T("tavita", `"Rare Hall. Front desk, mornings to evenings. Guests sign in." A look round. "You're guests."`),
  N("Through the glass: a blue carpet, a wall of brass mailboxes, a trophy shelf, a lift with a hand-written sign on it."),
  N("Tavita turns and points west, over the roofs, past the arena. Far off on the western cliff a white tower stands up out of the trees like a tooth."),
  T("tavita", `"Spectral Tower. By invitation. If nobody's invited you, you're not invited." He says it the way he'd say 'mind the step'.`),
  { learn: "spectral_lobby" },
  { choice: [
    { text: "Ask Pilar about the Club Fair.", steps: [ME(`"Is the Club Fair really tomorrow?"`),
      T("pilar", `"Tomorrow! Half past two, round the fountain! Demonstrations on the steps at half three, sheets close at five! Join one thing!" Two seconds later: "Join two things. Not three."`), AFF("pilar", 1, "Asked about the fair")] },
    { text: "\"Has anybody from the Commons ever been invited?\"", steps: [ME(`"Has anybody from the Commons ever been invited up there?"`),
      T("tavita", `"Once or twice." A pause. "Ask me again when you're a fourth-year." He doesn't sound like he's joking.`)] },
    { text: "Wave at the Tower.", steps: [N("You wave at the Tower. It does not wave back. [[nathan|Nathan]] waves too, harder, to make up for it.")] } ] },
  { time: 3 },
  T("tavita", `"Gate. Two minutes. Then you're free."`),
  { choice: [
    ON(IX.rare, "Down the road to the main gate: two squat towers of black stone holding up a wrought-iron arch shaped like a fanned hand of cards, each card a different color of glass."),
    HANG(IX.rare, "You stay outside Rare Hall and watch the blue collars sign in, one by one. The gray collars go on down toward the gate without you.")
  ] }
] });

scene("or_s_gate", { background: "main_gate", steps: [
  ARRIVE(IX.gate),
  N("On the left tower the Academy Charter is cast in bronze, worn gold at shoulder height where thousands of hands have touched it for luck. Below, the jetty; past it, the harbor road curving off east toward town."),
  T("tavita", `"Main gate. Open from dawn to the end of the evening. Going to town, you sign out at the porter's lodge and sign back in. Port Mulligan's half an hour on foot, along the harbor road."`),
  T("tavita", `"Ferry's down there. Wednesdays and Saturdays, mid-morning. Boathouse is the black one on the shingle; don't take anything out of it you didn't put in."`),
  T("tavita", `"And the wild island." He points north, back past the arena, then west, under the Tower. "Jungle Trail starts behind campus. Cliff Path goes under the Tower. Daylight only. Never alone. Tell somebody before you go."`),
  { learn: "jungle_trail" }, { learn: "cliff_path" }, LEARN("tavita_x_never_alone"),
  T("ed", `"How alone is alone? Is two alone? Two's not alone."`), T("tavita", `"Two's not alone, Venture. Two who tell me first is not alone."`),
  { choice: [
    { text: "Touch the bronze Charter for luck.", steps: [N("Warm metal, smoothed to a shine. You can't read the word under your fingers; too many hands have been there first."), TH("Can't hurt."),
      N("Behind you, one after another, the gray collars do the same. Even [[rana|Rana]]. Especially Rana.")] },
    { text: "Look down at the jetty.", steps: [N("The water under the planks is so clear you can see crabs arguing on the bottom. Yesterday you came up that jetty with everything you own. It looks smaller now.")] },
    { text: "\"Will you be walking the night rounds, too?\"", steps: [ME(`"Do you walk the rounds at night as well?"`),
      T("tavita", `"Lantern and all." He taps the little brass badge. "If you see a light on the Quad after dark, it's me. Come and say hello. Don't come and say hello from a roof."`), LEARN("tavita_6"), AFF("tavita", 1, "Asked about the rounds")] } ] },
  { time: 3 },
  ...WALK(IX.gate, "Up the palm avenue one last time, and into the Quad by the south path. The fountain is still throwing its water up through bronze cards. It feels like a week since eleven.")
] });

// ═══════════ Ende auf dem Quad (14:58 bis 15:00) ═══════════
const Q = (s) => V(s, "ort_quiz") || 0;
const RIGHT = { run: (s) => { s.vars.ort_quiz = (s.vars.ort_quiz || 0) + 1; } };
scene("or_s_end", { background: "quad", steps: [
  ARRIVE(IX.end),
  { set: { ort_quiz: 0 } },
  T("tavita", `"That's the island. Most of it. The bits you need this week." He folds the list into his pocket. "Classes start tomorrow, Morning slot. First bell twenty to nine. Timetable's in your pocket."`),
  T("tavita", `"Three questions before you go. All three right, the council gives you a booster pack. Imara's budget. She made me sign for them."`),
  T("livvie", `[[livvie|The girl with the clipboard]] answers the first three before he has finished asking them. Tavita hands her a pack. She holds it as if it might be taken back.`),
  T("tavita", `"Vance. One: when does the doctor come over?"`),
  { choice: [
    { text: "\"Thursdays, on his own launch.\"", steps: [ME(`"Thursdays. On his own launch."`), RIGHT] },
    { text: "\"With the Wednesday ferry.\"", steps: [ME(`"With the Wednesday ferry."`)] },
    { text: "\"Whenever Ed breaks something.\"", steps: [ME(`"Whenever Ed breaks something."`), T("ed", `"HEY." Then, thoughtfully: "Fair."`)] } ] },
  T("tavita", `"Two: library shuts when?"`),
  { choice: [
    { text: "\"Six.\"", steps: [ME(`"Six."`)] },
    { text: "\"Ten at night.\"", steps: [ME(`"Ten at night."`), RIGHT] },
    { text: "\"Midnight.\"", steps: [ME(`"Midnight."`)] } ] },
  T("tavita", `"Three: you win a ranked game on the Terraces. When does it count?"`),
  { choice: [
    { text: "\"When the board clatters.\"", steps: [ME(`"When the board clatters."`)] },
    { text: "\"When the registrar stamps it. Otherwise it didn't happen.\"", steps: [ME(`"When the registrar stamps it. Otherwise it didn't happen."`), RIGHT] },
    { text: "\"When I tell everybody.\"", steps: [ME(`"When I tell everybody."`), T("nathan", `From the back: "THAT'S what I'd say!"`)] } ] },
  { when: (s) => Q(s) === 3, jump: "won" },
  T("tavita", (s) => Q(s) === 2 ? `"Two out of three." He shrugs, huge. "Close. Close doesn't get a pack." A pause. "Close gets a nod." He nods.` : `"Hm." He looks at you without judgment. "You'll learn it. Everybody learns it, one way or another."`),
  WHEN((s) => Q(s) === 2, AFF("tavita", 1, "Nearly had all three")),
  { jump: "after" },
  { label: "won" },
  T("tavita", `"Three." A slow, wide smile. He hands you a booster pack still in its foil. "Listened, then. Rarer than you'd think."`),
  { item: "Booster Pack" }, { flag: "or_quiz_won" }, AFF("tavita", 1, "All three right"), LEARN("rowan_x_tour_quiz"),
  { label: "after" },
  { run: (s) => { s.minutes = Math.max(s.minutes, END); } },
  N("And then the clock tower bell begins to ring three, two seconds early, and every head on the Quad turns toward it."),
  T("tavita", `"Three o'clock. Which means," and he points west, past the library, toward the pink curve of the arena roof, "the Battle Team's first practice of term. Great Arena. Now."`),
  T("tavita", `"Stands are open. Sit quiet. Clap after, not during. Coach Delgado sees everything. The captain's away at her tournament, so don't wait for her."`),
  LEARN("rox_x_arena_practice", "lilia_x_abroad_orientation"),
  T("nathan", `"THE BATTLE TEAM." [[nathan|Nathan]] grabs your sleeve. "Rowan! Are you going? You're going. Are you going?"`),
  T("inya", `"Three o'clock," says [[inya|Inya]], to nobody, with deep satisfaction. "Terraces."`),
  T("tavita", `"That's me done. Anybody needs me, I'm the big one." He tucks the list away and is, all at once, just a very large student in a red jacket in the sun.`),
  { run: (s) => { s.minutes = Math.max(s.minutes, END); s.flags.or_with = false; s.flags.or_tour2_done = !!s.flags.or_t2_started; s.flags.or_tour_done = true; } },
  TH("Four hours ago I didn't know where anything was. Now I know where everything is, and I've still no idea what any of it's going to mean.")
] });

// ═══════════ Wieder zur Gruppe stoßen ═══════════
scene("or_join", { steps: [
  { run: (s) => { s.vars.ort_jk = G(s); } },
  { when: (s) => !F(s, "or_tour_started") && s.minutes < 668 && V(s, "ort_jk") === 0, jump: "ontime" },
  { when: (s) => !F(s, "or_tour_started"), jump: "late" },
  // Rowan war schon dabei und hat die Gruppe verloren (selbst gegangen oder zu lange getrödelt)
  { run: (s) => { if (WITH(s)) { s.flags.or_tour_left = true; s.vars.ort_left_at = V(s, "ort_st"); } s.vars.ort_rejoins = (V(s, "ort_rejoins") || 0) + 1; s.flags.or_tour_rejoined = true; } },
  N("You catch up with the gray collars. [[tavita|The huge boy with the lantern badge]] sees you over every head at once."),
  { when: (s) => !F(s, "ort_free_used"), jump: "free" },
  T("tavita", (s) => (V(s, "ort_rejoins") || 0) > 1 ? `"Vance. Again." Not angry. Tired, the way a sheepdog is tired. "I'm counting you, bro. I'm always counting you."` : `"Vance." A tick on the list. "That's two. I remember."`),
  AFF("tavita", -1, "Wandered off"), { jump: "go" },
  { label: "free" },
  T("tavita", `"Vance." A tick on the list. "First one's free, bro."`), LEARN("tavita_habit", "tavita_2"), { run: (s) => { s.flags.ort_free_used = true; } },
  { jump: "go" },
  { label: "ontime" }, { scene: "or_start" }, { end: true },
  { label: "late" },
  N("The gray collars are bunched round [[tavita|an enormous boy with a council sash and a brass lantern badge]], who is talking. He sees you at once; it would be hard not to be seen by him."),
  T("tavita", `"You'll be Vance." He finds you on his list without looking for long. "Tavita Leota. Head proctor. Commons tour. You're late." A tick. "Late's fine. Late's on the tour."`),
  MET("tavita", "Tavita Leota"), LEARN("tavita_1", "tavita_x_tour_guide"),
  WHEN(HALL_NONE, T("tavita", `"Wasn't in the hall this morning either." No heat in it. "You'll want somebody to tell you what the Chancellor said. Not me. I stood at the back."`)),
  WHEN((s) => HALL_NONE(s) && !F(s, "or_charter_signed"), T("tavita", `"And your name's not on the Charter. Council desk, noon, any weekday. Somebody will chase you. Probably me."`)),
  { run: (s) => { s.flags.or_tour_started = true; } },
  { label: "go" },
  ...ST.map((x, k) => x.k === "lunch" ? null : { when: (s) => V(s, "ort_jk") === k, scene: "or_s_" + x.k }).filter(Boolean)
] });

// ═══════════ 15:00 für alle, die nicht mit der Gruppe am Quad ankamen ═══════════
const ONCAMPUS = (s) => ["quad", "clock_tower", "library", "lecture_hall", "classroom", "faculty_wing", "chancellor_office", "council_room", "cafeteria",
  "great_arena", "trial_dome", "trial_dome_2", "duel_terraces", "design_lab", "broadcast_studio", "chuck_workshop", "greenhouse", "theatre", "student_lounge",
  "infirmary", "pool", "spa", "gym", "main_gate", "rare_lobby", "rare_common_room", "campus_store", "job_board", "boathouse", "ferry_dock",
  "commons_beach", "commons_room", "commons_kitchen", "commons_laundry", "commons_shore", "bonfire_pit"].indexOf(s.location) >= 0;
scene("or_three", { steps: [
  { run: (s) => { if (!s.flags.or_tour_started) s.flags.or_tour_missed = true; else if (!s.flags.or_tour2_done) s.flags.or_tour_left = true; s.flags.or_with = false; s.flags.or_tour_done = true; } },
  { when: ONCAMPUS, text: "The clock tower bell rings three across the campus, two seconds early. Somewhere a guide is saying 'that's the island'. The tours are over." },
  { when: (s) => !ONCAMPUS(s), think: "Three o'clock. Back on campus the tours will be finishing about now, without me." },
  { when: ONCAMPUS, text: "From every direction red jackets start drifting west, toward the pink curve of the Great Arena roof. Somebody runs. The Battle Team's first practice of term is starting." },
  { when: (s) => ONCAMPUS(s) && F(s, "or_tour_started"), think: "I lost the tour somewhere along the way. The arena, though. That I can find on my own." },
  { when: (s) => ONCAMPUS(s) && !F(s, "or_tour_started"), think: "Everybody else got walked round the island today. Fine. I'll learn it the long way." }
] });

})(defineWorld, defineScene);
