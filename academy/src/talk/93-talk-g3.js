<script>/* 93-talk-g3.js */
// GESPRÄCHSSTUFEN, Gruppe 3 (Rare Hall): Eberhart, Mikoto, Teobalt, Jun-ho, Cas, Rafa, Marit, Eloise, Noor, Sunny, Pippa, Victoria.
// Rahmen: 06-talk.js (Stufen) und 99-talk-route.js (Szenenwahl, Plätze, Hülle mit Fragerunde/Deck/Geschenk/Duell). Hier: Szenen
// talk_<id>_<stufe> für alle Stufen ab post_placement bis week2, dazu tod für Pippa und Marit, und die Plätze (STORY.talkAt).
// Ursprünglich aus einem Entwurf erzeugt (Generator im Arbeitsordner der Gruppe); seit der Überarbeitung (Wunsch des Autors) wird
// diese Datei von Hand gepflegt.
// VERTRAUTHEIT UND WIEDERHOLUNGEN (Autor): An Tag 1 kennen sich die Figuren erst seit dem Morgen (Ausnahmen nur laut Bibel, bonds
//   mit from: 0, z. B. Inya und Georgie). Urteile über Gewohnheiten oder Charakter anderer daher nur als erster Eindruck, Vermutung
//   oder Beobachtung von heute. Was Rowan schon gehört haben kann (KNOWS, Flag, scenesDone, z. B. Fähre, Inselszenen, die Zeilen
//   gleich nach einem Placement-Spiel in 47-placement-afternoon.js: pl2_<id>, pl3_opp, AFTER-Szenen), wird nicht noch einmal
//   erzählt: dann steht eine Rückbezug-Fassung daneben (Fundstellen: data/knowledge/k36.json).
// Weitere Flags (Runde Vertrautheit): pippa_said_fire_film (Pippa hat am Tag 5 schon gesagt, Feuer sei auf Film unmöglich),
//   teobalt_said_organizing (Teobalt hat am Tag 5 vor dem Feuer schon gesagt, warum es Organisation braucht).
//
// ZWEI MODI (Autor):
//   TAG 1 (post_placement, evening1): richtige Gespräche. Reaktion auf die eigenen Placements und Rowans (PLACEMENT, PL_GAME),
//     auf den Tag (Fähre, Hausverteilung, Einzug in die Rare Hall, Begegnungen laut Flags), Mitbewohner; zwei bis drei Antworten mit
//     eigener Fortsetzung. Hier darf Neues herauskommen (LEARN). Herausforderungen baut die Hülle (99), nicht diese Datei.
//   AB TAG 2 (alle späteren Stufen): VOR ALLEM SITUATIV. Die Lage der Stufe, dezente Tipps (nächste Veranstaltung aus
//     calendar.EVENTS mit Zeit und Ort: NEXTE; wo eine Figur gerade ist: AMB = STORY.ambient.at, nur wenn ihr Plan-Platz gerade
//     gilt), Smalltalk (Tageszeit, Karten, Decks anderer nur mit deck_known_<id>, Ladder, Clubs ab Tag 3, Battle Team, Lilia nur
//     erwähnt). Bekanntes nur mit KNOWS/Flag-Bedingung. Persönliche Inhalte (Herkunft, Vorlieben, Geschichten, LEARN/NOTE/FEEL)
//     dürfen weiter vorkommen, im Hauptteil oder als eigene Antwortoption; die vorhandenen Enthüllungen der Szenen bleiben
//     (Wunsch des Autors). Neues bevorzugt aus vorhandenen, noch offenen Fakten der Master-Liste
//     (python3 tools/knowledge_report.py --open --char <id>), statt neue Fakten zu erfinden. Tipps stehen am Anfang oder Ende,
//     ohne dieselbe Auskunft am selben Tag zweimal zu geben. Fundstellen der Gesprächsstufen ab Tag 2: data/knowledge/k31.json.
//   WIEDERHOLTE BESUCHE ab Tag 2 (Sprungmarke "again"): SMALL(id, …) wählt eine Zeile aus dem Vorrat der Figur (POOL, 4–8 Zeilen)
//     plus den Zeilen der Stufe, gefiltert nach Zustand, rotierend über (s.day*7 + Math.floor(s.minutes/90)) % n.
//
// AUFBAU JEDER SZENE: OPEN(id, stufe, [Einleitung]) … Hauptteil … CLOSE(id, stufe, o). OPEN springt bei gesehener Stufe zu "again",
//   zeigt die Einleitung und springt zum Kennenlernen (MEETS[id]), solange met_<id> fehlt. CLOSE setzt talk_<id>_<stufe>_seen,
//   enthält "meet" (mit Beschreibung, wenn o.desc) und "again" (o.again: eigene Schritte statt SMALL; o.lines: Zusatzzeilen für SMALL).
//   Ereignisse, bei denen Rowan nicht sicher dabei war (Bonfire, Night Market, Beach Day), erzählt die Figur oder fragt danach.
//   Zwei Fassungen, wo eine Stufe ein Ereignis und den Morgen danach umfasst: bonfire (Tag 5 am Feuer / Tag 6 früh), town
//   (Tag 6 / Tag 7 vormittags), club_fair (Tag 3 an den Ständen 14:30–17:00 / danach und Tag 4).
//
// PLACEMENTS DER RARE HALL (Tag 1, Schweizer System über ALLE Wohnheime, alle gleichzeitig in beiden Domes; vollständige Tabelle im
//   Kopf von 47-placement-afternoon.js bzw. PL_TABLE in 05-helpers.js; hier nur die Spiele der Rare Hall, jeweils der Erste gewinnt):
//   R1: Eberhart–Jun-ho, Sunny–Rafa, Noor–Marit, Teobalt–Cas, Pippa–Victoria, Eloise–Mikoto
//   R2: Eberhart–Freddie (T), Sunny–Leona (C), Nathan (C)–Pippa, Baylee (C)–Eloise, Teobalt–Noor, Cas–Victoria, Jun-ho–Rafa, Mikoto–Marit
//   R3: Eberhart–Sunny, Jun-ho–Teobalt (Zimmergenossen), Noor–Pippa, Cas–Ed (C), Gideon (T)–Mikoto, Victoria–Eloise, Rafa–Marit
//   Ausnahme: Rowan kann Noor in Runde 2 bekommen (nach Sieg gegen Rana); dann Teobalt–Fiona statt Teobalt–Noor, und verliert Rowan
//   gegen Noor, verliert sie Runde 3 gegen Freya und Pippa gegen Jessica (Texte von Noor, Pippa und Teobalt unten mit PL_GAME).
//   Bilanz: Eberhart 3–0 · Sunny, Teobalt, Jun-ho, Noor, Cas 2–1 · Eloise, Pippa, Mikoto, Victoria, Rafa 1–2 · Marit 0–3
//   (Marit steht damit an Tag 2 auf Platz 144, ganz unten; Rowan mit 0–3 ist 143.)
//
// FLAGS: talk_<id>_<stufe>_seen (je Figur und Stufe) · talk_eberhart_shuffled (Rowan hat ihm sein Mischen gezeigt) ·
//   talk_cas_replay (Cas hat Rowan die gebuchte Wiederholung seines Placement-Spiels kommentiert) · talk_noor_seven (Rowan will
//   Artikel sieben lesen) · talk_noor_circle (in die Liste des Judge Circle eingetragen) · talk_sunny_squad (Swim Squad) ·
//   talk_marit_maybe (Theater-Club, „maybe“) · talk_rafa_club (Rafas inoffizieller Kochclub) · talk_teobalt_bday (Geburtstag Tag 9
//   gewusst bzw. nachgratuliert) · talk_pippa_darkroom (Rowan möchte die Dunkelkammer sehen: Haken für den geplanten Filmabend) ·
//   talk_teobalt_row (Tag 1: Rowan hat Teobalts Liste der Commons-Reihe gehalten; Liste AS FOUND · PERMITTED? · BY WHOM, Fakten aus k25) · talk_eberhart_nine (Tag 5: Eberhart
//   hat zugesagt, um neun für zehn Minuten ans Feuer zu kommen) · talk_eberhart_five (Tag 1: Rowan
//   hat zugesagt, um fünf in die Turnhalle zu kommen; nur Gesprächsstoff) · talk_victoria_card (Tag 1: Victorias Karte für morgen
//   gesehen) · talk_mikoto_list (Tag 1: auf Mikotos „nice list“ gekommen) · nur für Wiedersehens-Zeilen, die auf genau eine Antwort
//   zurückkommen: talk_eberhart_ten (Tag 7: zehn Minuten Strand zugesagt), talk_mikoto_knees (Tag 7: bis zu den Knien im Wasser),
//   talk_teobalt_hand (Tag 6: Uhrzeiten auf der Hand), talk_teobalt_signed (Tag 7: Sonnencreme-Rota unterschrieben), talk_cas_market
//   (Tag 6/7: hat den Markt beschrieben), talk_cas_quiet (Tag 7: sieben Minuten still).
//   Fotos (PHOTO, Ids g3_…): Pippa an der Arena, Board, Club Fair, Bonfire, Night Market; Eloise am Strand.
// TOD: nur Pippa und Marit haben eine tod-Szene; die übrigen zehn spielen am Tag danach die Szene der Tagesstufe (STORY.baseEpoch, 99).
(function(world, scene){
const W = STORY.world, L = W.locations, EP = STORY.epochs, H = STORY.talkHelp;
const OUTSIDE = (s) => typeof CMAP !== "undefined" && !!CMAP && !!CMAP.A && !CMAP.A.inside;
const VIEW = { bg: "@view", when: OUTSIDE };
const F = (k) => (s) => !!(s.flags || {})[k], NF = (k) => (s) => !(s.flags || {})[k];
const NEW = (id) => (s) => !(s.flags || {})["met_" + id], MT = (id) => (s) => !!(s.flags || {})["met_" + id];
const AND = (...f) => (s) => f.every(g => g(s)), OR = (...f) => (s) => f.some(g => g(s)), NOT = (f) => (s) => !f(s);
// Pippa trägt den Visitor (ab Tag 27, bis ihre Erinnerungen zurück sind)
const PIPPA_VIS = (s) => { try { return s.day >= 27 && !(s.flags || {}).memories_back_pippa && typeof STORY.visitorHost === "function" && STORY.visitorHost(s) === "pippa"; } catch (e) { return false; } };
const DAY = (d) => (s) => s.day === d, D3 = DAY(3), D5 = DAY(5), D6 = DAY(6), D7 = DAY(7), D8 = DAY(8);
const BEF = (h) => (s) => s.minutes < h * 60, AFT = (h) => (s) => s.minutes >= h * 60;
// Pippas Golden Hour (pippa_golden_hour, 42-truth-or-dare.js): Termin vorbei, Foto von ihr gemacht
const GH_LATE = (s) => { const d = ((s.vars || {}).tod_day || 3) + 1; return s.day > d || (s.day === d && s.minutes >= 1110); };
const GH_SHOT = (s) => (s.photos || []).some((p) => p.id === "pippa_gh_by_rowan");
// Romance nach dem Mixer (42b-romance-route.js, 52b-mixer-dance.js): Route, abgelehnte Einladung, Kuss nach dem Date (O-049)
const RROUTE = (id) => (s) => !!(STORY.romance && STORY.romance.route(s) === id);
const RDECL = (id) => (s) => !!(s.flags || {})["romance_declined_" + id];
const RKISS = (id) => (s) => !!(s.flags || {})["date_kiss_" + id];
const P = (s) => PLACEMENT(s);
const RW = (s) => PLACEMENT(s).wins >= 2, RL = (s) => PLACEMENT(s).wins < 2;
const W0 = (s) => PLACEMENT(s).wins === 0, W1 = (s) => PLACEMENT(s).wins === 1, W2 = (s) => PLACEMENT(s).wins === 2, W3 = (s) => PLACEMENT(s).wins === 3;
const RANA_W = (s) => PLACEMENT(s).rana === "won", RANA_L = (s) => PLACEMENT(s).rana === "lost";
const OPP = (r) => (s) => r === 2 ? PLACEMENT(s).r2 : PLACEMENT(s).r3;                    // Rowans Gegner in Runde 2/3 (Id)
const VS = (r, id) => (s) => OPP(r)(s) === id;
const KN = (k) => (s) => KNOWS(s, k);
const SC = (id) => (s) => !!(s.scenesDone || {})[id];   // Szene schon gesehen (z. B. eine Inselszene von Tag 1)
const DK = (id) => F("deck_known_" + id);                                                   // Rowan kennt das Deck
const FAIR = (s) => s.day === 3 && s.minutes >= 870 && s.minutes < 1020;        // an den Ständen der Club Fair
const NM = (s) => s.day === 6 && s.minutes >= 1080;                               // Night Market
const BOARD = (s) => s.day === 2 && s.minutes < 535;                              // vor dem Board, vor Orientation
// Bonfire Mixer (52-bonfire.js), Tag 5: Marit ist da (Auftritt 19:20) / Duelle laufen oder sind vorbei (20:15, für Zeilen im Rückblick
// 21:00) / die Muschel ist herum (21:00). Die Flags setzen die Beats selbst, die Uhrzeit gilt, wenn Rowan sie verpasst hat.
const BF_IN = OR(F("bf_crowd_done"), F("date_marit_entrance"), (s) => s.minutes >= 1160);
const BF_CALL = OR(F("bf_duels_done"), AFT(20.25)), BF_DUEL = OR(F("bf_duels_done"), AFT(21)), BF_SHELL = OR(F("bf_shell_done"), AFT(21));
const SUPPED = F("supper_done");                                                  // Rowan hat bei Mama gegessen (Tag 1)
// Name einer Figur, sobald Rowan sie kennt, sonst die Beschreibung (wie [[id|…]], für zusammengesetzte Texte)
const NM_ = (s, id, d) => (s.flags || {})["met_" + id] ? ((W.cast[id] && W.cast[id].name) || id).split(" ")[0] : d;
// Bezeichnungen, solange Rowan den Namen nicht kennt, und die Namen für MET (wie in den übrigen Szenen)
const AL = { eberhart: "Boy with a scar", mikoto: "Apologetic boy", teobalt: "Boy with a clipboard", junho: "Boy with a row of boxes",
  cas: "Boy with a microphone", rafa: "Boy in a chef's bandana", marit: "Girl with orange bows", eloise: "Girl in a red beret",
  noor: "Girl with a rulebook", sunny: "Girl with a towel", pippa: "Girl with a camera", victoria: "Girl with a parasol" };
const FULL = { eberhart: "Eberhart von Düsterwald", mikoto: "Mikoto Yamaguchi", teobalt: "Teobalt Fullington", junho: "Park Jun-ho",
  cas: "Cas Abernathy", rafa: "Rafa Okonjo", marit: "Marit Solberg", eloise: "Eloise Lafayette", noor: "Noor Al-Sayed",
  sunny: "Sunny Aldane", pippa: "Pippa Lund", victoria: "Victoria Capulet" };

// ───────── Situationsmodus: Tageszeit, Wochentag, Veranstaltungen, Plätze ─────────
const DOW = (s) => ((s.day - 1) % 7 + 7) % 7;                                     // 0 = Montag (Tag 1 ist ein Montag)
const MORN = (s) => s.minutes < 690, NOON = (s) => s.minutes >= 690 && s.minutes < 840;
const AFTN = (s) => s.minutes >= 840 && s.minutes < 1080, EVE = (s) => s.minutes >= 1080, LATE = (s) => s.minutes >= 1290 || s.minutes < 330;
const WKD = (s) => s.day >= 2 && DOW(s) <= 4, WKE = (s) => s.day >= 2 && DOW(s) >= 5;
const FROM = (d) => (s) => s.day >= d;
const AMB = (id, k) => (s) => { try { return !!(STORY.ambient && STORY.ambient.at) && STORY.ambient.at(id, s) === k; } catch (e) { return false; } };
const CAP = (t) => t ? t.charAt(0).toUpperCase() + t.slice(1) : t;
const HM = (t) => { const p = t.split(":"); return (+p[0]) * 60 + (+p[1]); };
const HOUR = ["twelve", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven"];
const SAYT = (m) => { const h = Math.floor(m / 60), mm = m % 60; if (mm === 0) return HOUR[h % 12]; if (mm === 30) return "half past " + HOUR[h % 12];
  if (mm === 15) return "a quarter past " + HOUR[h % 12]; if (mm === 45) return "a quarter to " + HOUR[(h + 1) % 12];
  if (mm < 30) return WORDS(mm) + " past " + HOUR[h % 12]; return WORDS(60 - mm) + " to " + HOUR[(h + 1) % 12]; };
// Öffentliche Veranstaltungen (calendar.EVENTS, Tag 2–26; danach keine Hinweise). [Tag, Beginn, was, wo, Figur]: Mit Figur (Geburtstage,
// eigene Veranstaltungen) nur, wenn Rowan sie kennt, und nie aus dem Mund dieser Figur selbst.
const EVX = [
  [2, "09:00", "Orientation", "in the Lecture Hall"], [2, "11:00", "the campus tours by dorm", "from the fountain"],
  [3, "09:00", "the first lectures", "in the Lecture Hall"], [3, "14:30", "the Club Fair", "on the Quad"],
  [5, "18:45", "the Bonfire Mixer", "at the Commons cove"],
  [6, "09:00", "the first cart into town", "from the main gate"], [6, "18:00", "the Night Market", "in Port Mulligan, on the old customs yard"],
  [6, "21:30", "the last cart back from town", "on Main Street"],
  [7, "14:00", "the Beach Day", "at Driftwood Cove"],
  [8, "07:45", "the first printed ladder sheet", "by the board"], [8, "19:00", "the Judge Circle", "in Seminar Room 2B"],
  [9, "16:00", "[[teobalt|a Rare Hall boy]]'s birthday cake", "in the council chamber", "teobalt"], [9, "18:30", "the doors for The Top Deck's season premiere", "at the broadcast studio"],
  [10, "15:00", "[[ed|a Commons boy]]'s expedition to the blowhole", "from the tide pools", "ed"],
  [10, "19:00", "[[trixie|a Commons girl]]'s birthday cake", "in Mama's kitchen", "trixie"],
  [11, "19:30", "Movie Night", "in the student lounge"], [12, "20:30", "[[freya|a Commons girl]]'s beach party", "at Driftwood Cove", "freya"],
  [13, "08:30", "the Harbor Market", "on Main Street"], [13, "11:00", "Professor Ashdown's walk to the ruins", "from the main gate"],
  [14, "11:00", "the room inspection", "on the Commons row"], [15, "15:00", "Chuck's Story Hour", "in his workshop behind the Design Lab"],
  [15, "18:30", "[[eberhart|a Rare Hall boy]]'s birthday", "in the gym, as on any other evening", "eberhart"],
  [16, "18:30", "the Freshman Cup practice night and registration", "on the Terraces"], [17, "14:30", "the inter-dorm swim meet", "at the pool"],
  [18, "19:00", "[[inya|a Commons girl]]'s birthday cake", "in Mama's kitchen", "inya"], [19, "08:00", "the Freshman Cup roster", "on the arena doors"],
  [19, "09:00", "the Freshman Cup check-in", "at the Trial Domes"], [20, "14:00", "the Freshman Cup top eight", "in the Great Arena"],
  [21, "14:00", "[[saoirse|a third-year]]'s birthday surf", "at the boathouse", "saoirse"], [22, "13:05", "[[hedda|a Commons girl]]'s picket", "at the kitchen steps", "hedda"],
  [22, "19:00", "the study group sign-up", "in the Library"], [24, "22:00", "Stargazing Night", "at the old observatory"],
  [25, "19:00", "[[cas|a Rare Hall boy]]'s surprise, so keep it quiet", "in the broadcast studio", "cas"], [26, "18:30", "the Friday Night Draft", "at the Sleeve & Binder"]
];
// Wiederkehrendes (calendar.RECURRING), erst ab Tag 8, wenn die Woche angelaufen ist
const RECX = (d) => { const w = ((d - 1) % 7 + 7) % 7, out = [];
  if (d > 8 && w === 0) out.push([d, "07:45", "the new printed ladder sheet", "by the board"]);
  if (d > 8 && w === 0) out.push([d, "19:00", "the Judge Circle", "in Seminar Room 2B"]);
  if (d > 15 && w === 0) out.push([d, "15:00", "Chuck's Story Hour", "in his workshop behind the Design Lab"]);
  if (d > 9 && (w === 1 || w === 4)) out.push([d, "19:00", "The Top Deck, live", "from the broadcast studio"]);
  if (d > 6 && (d - 6) % 14 === 0) out.push([d, "18:00", "the Night Market", "in Port Mulligan"]);
  return out; };
// nächste Veranstaltung heute (noch nicht begonnen) oder morgen: { what, where, when } oder null; me = die sprechende Figur
const NEXTE = (s, me) => { const f = s.flags || {}, list = [];
  for (const d of [s.day, s.day + 1]) for (const e of EVX.filter(x => x[0] === d).concat(RECX(d))) {
    const t = HM(e[1]); if (d === s.day && t <= s.minutes) continue; if (e[4] && (e[4] === me || !f["met_" + e[4]])) continue;
    list.push({ d, t, what: e[2], where: e[3] }); }
  if (!list.length || s.day > 26) return null;
  list.sort((a, b) => a.d - b.d || a.t - b.t); const e = list[0];
  e.when = (e.d === s.day ? (e.t >= 1080 ? "tonight at " : "today at ") : "tomorrow at ") + SAYT(e.t); return e; };
// Beach Day: Rowan hat dort mit der Figur gesprochen, und sie ist noch da (Wiedersehens-Zeilen der Szenen talk_<id>_beach)
const COVE = (id) => (s) => !!(s.flags || {})["talk_" + id + "_beach_seen"] && !!H.at_ && H.at_(id, "beach_cove")(s);
const HASE = (me) => (s) => !!NEXTE(s, me);
// Zeilen für wiederholte Besuche: Vorrat der Figur + Zusatzzeilen der Stufe; je { w: Bedingung, t: Text oder (s) => Text }
const POOL = {};
const ROT = (s, n) => ((s.day * 7 + Math.floor(s.minutes / 90)) % n + n) % n;
const SMALL = (id, extra) => ({ say: id, text: (s) => { const xs = (extra || []).map(x => typeof x === "string" ? { t: x } : x).concat(POOL[id] || [])
  .filter(x => { try { return !x.w || x.w(s); } catch (e) { return false; } }); if (!xs.length) return "\"Hello again.\"";
  const x = xs[ROT(s, xs.length)]; return typeof x.t === "function" ? x.t(s) : x.t; } });
// Stufe „bonfire“ läuft an Tag 5 (Feuer) und Tag 6 (Rückblick): Wer an Tag 5 mit der Figur sprach, soll an Tag 6 den Rückblick bekommen.
// Einmal an Tag 6 fällt darum das _seen-Flag vom Vortag weg (nur Mikoto und Eberhart; ihre Tag-6-Teile bauen auf dem Gespräch vom Feuer auf).
const D6AGAIN = (id) => ({ when: (s) => s.day === 6 && !(s.flags || {})["talk_" + id + "_bonfire_d6"],
  run: (s) => { const f = s.flags = s.flags || {}; f["talk_" + id + "_bonfire_d6"] = true; delete f["talk_" + id + "_bonfire_seen"]; } });
// Gerüst jeder Szene
// Die Beschreibung beim Kennenlernen (o.desc) erscheint nur, wenn keine Einleitung der Szene gerade gezeigt wurde.
const MEETS = {}, DESC = {}, INTRO = {};
const OPEN = (id, ep, intro) => { INTRO[id + "_" + ep] = intro || []; return [VIEW, { when: (s) => F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s), jump: "again" }, ...(intro || []), { when: NEW(id), jump: "meet" }, { label: "main" },
  // _seen ohne Bekanntschaft (week2 ab Tag 15, 99-talk-route.js, O-341): nach dem Kennenlernen gleich „again“
  { when: F("talk_" + id + "_" + ep + "_seen"), jump: "again" }]; };
const SHOWN = (id, ep) => (s) => (INTRO[id + "_" + ep] || []).some(st => st && st.text && (typeof st.when !== "function" || st.when(s)));
const CLOSE = (id, ep, o) => { o = o || {}; return [{ flag: "talk_" + id + "_" + ep + "_seen" }, { talk: true, time: o.time || 5 }, { end: true },
  { label: "meet" }, ...(o.desc && DESC[id] ? [{ when: NOT(SHOWN(id, ep)), text: DESC[id] }] : []), ...MEETS[id], { jump: "main" },
  { label: "again" }, ...(o.again || [SMALL(id, o.lines)]), { talk: true, time: 2 }]; };
// Tag 1: Wiederholung in derselben Stufe (kein Vorrat, nur die Zeilen der Szene, abwechselnd)
const AGAIN1 = (id, ...lines) => [SMALL1(id, lines)];
const SMALL1 = (id, lines) => ({ say: id, text: (s) => { const xs = lines.map(x => typeof x === "string" ? { t: x } : x).filter(x => !x.w || x.w(s)); const x = xs[Math.floor(s.minutes / 15) % xs.length]; return typeof x.t === "function" ? x.t(s) : x.t; } });

// ───────── Eberhart ─────────
// Anrede: „Vance“, ab seinem Wechsel bei Friend „Rowan“ (Flag eberhart_calls_rowan, 71-q-eberhart.js, OPEN O-195)
const EBN = (s) => ((s && s.flags) || {}).eberhart_calls_rowan ? "Rowan" : "Vance";
MEETS.eberhart = [
  { say: "eberhart", alias: AL.eberhart, text: "\"Vance. The Wildcard, from the roll call.\" A short, exact bow of the head. \"Düsterwald. Eberhart. Rare Hall.\"" },
  LEARN("eberhart_habit"),
  TELL("eberhart", "rowan_x_wildcard"),
  MET("eberhart", FULL.eberhart)
];
DESC.eberhart = "A thickset boy with cropped dark hair and a scar through his left eyebrow, the sleeves of his red jacket shoved up over his arms, is standing at something like parade rest.";
POOL.eberhart = [
  { w: HASE("eberhart"), t: (s) => { const e = NEXTE(s, "eberhart"); return "\"" + CAP(e.what) + ", " + e.when + ", " + e.where + ".\" He says it like a weather report. \"I mention it. What you do with it is yours.\""; } },
  { w: AND(MORN, WKD), t: (s) => "\"Good morning. I have been up since " + (s.day >= 8 ? "half past four" : "five") + ". That is not a reproach, " + EBN(s) + ". It is only the time.\"" },
  { w: AND(AMB("rox", "arena"), (s) => !s.flags.team_pick), t: "\"Coach Delgado has the Battle Team in the Great Arena until six. The stands are open. If one sits correctly, one can hear the cards from there.\"" },
  { w: WKE, t: "\"Mann is off the island again. At weekends she plays for money.\" A small pause. \"Her name stays at the top of the board without her. That is also a kind of discipline.\"" },
  { w: EVE, t: "\"The gate shuts at ten. I will check it. You need not; I mention it so that you know somebody does.\"" },
  { w: DK("mikoto"), t: "\"Yamaguchi's skeletons get up again every time. I have stopped finding it unfair. I have not stopped finding it slow.\"" },
  { w: FROM(3), t: "\"Ten riffles, a cut, ten riffles.\" He does not look up from the deck. \"Ten minutes. You may stand there. Not talking is permitted.\"" },
  // Hedda (Bibel plot.ENTITIES.hookup_haunting, ab Tag 3; OPEN O-046): nur Taten, keine Erklärung
  { w: AND(FROM(3), MT("hedda")), t: "\"I carried Miss Njord's crate to the kitchen. She had not asked. She said so, twice.\" He looks at his hands. \"They did it before I had decided to.\"" },
  { w: AND(FROM(3), MT("hedda"), EVE), t: "\"I check the gate at ten. Then the end of the Commons row.\" A pause. \"It is not on the way. I go anyway. It is not in the regimen.\"" },
  { w: AND(FROM(5), MT("hedda")), t: "\"Miss Njord brought a petition to the Terrace steps. I signed it.\" A pause. \"I have not read it. I will read it. Afterward.\"" },
  { t: (s) => "\"" + EBN(s) + ".\" The short bow. \"Nothing to report. That is a good report.\"" }
];

scene("talk_eberhart_post_placement", {
  steps: [
    ...OPEN("eberhart", "post_placement", [
      { text: (s) => MT("eberhart")(s) ? "On the path outside the gym, whose door still says OPENS TOMORROW, Eberhart is shuffling a deck against his palm: ten riffles, a cut, ten riffles." : "On the path outside the gym, whose door still says OPENS TOMORROW, a thickset boy with a scar through his eyebrow is shuffling a deck against his palm: ten riffles, a cut, ten riffles." }]),
    { when: NF("pla3_eberhart-sunny"), say: "eberhart", text: "\"Three bouts. Three won.\" Not a boast; an entry in a log. \"The third was against Aldane, who plays as if it were a race, and very nearly reached the wall first.\"" },
    { when: F("pla3_eberhart-sunny"), say: "eberhart", text: "\"Three bouts. Three won. You heard Aldane: she wants a rematch.\" A pause. \"She will have one. Properly asked, it is a pleasure to give.\"" },
    LEARN("eberhart_x_placement", "sunny_x_placement"),
    { when: AND(NF("plw1_eberhart-junho"), NF("pl2_eberhart")), say: "eberhart", text: (s) => "\"Before her, Park, who took notes on his own defeat while it happened. Then " + NM_(s, "freddie", "the girl with the goggles").replace("Freddie", "Miss Camara") + ", who hummed. I have never been hummed at across a table. It did not help her. It was not unpleasant.\"" },
    { when: F("pl2_eberhart"), say: "eberhart", text: (s) => "\"Before her, Park" + (F("plw1_eberhart-junho")(s) ? ", whom you watched" : ", who took notes on his own defeat while it happened") + ", and " + NM_(s, "freddie", "the girl with the goggles").replace("Freddie", "Miss Camara") + ". You have heard about the humming.\" A pause. \"I have thought about it since. It is still not unpleasant.\"" },
    { when: AND(F("plw1_eberhart-junho"), NF("pl2_eberhart")), say: "eberhart", text: (s) => "\"You watched the first, with Park. He took notes on his own defeat while it happened. Then " + NM_(s, "freddie", "the girl with the goggles").replace("Freddie", "Miss Camara") + ", who hummed. I have never been hummed at across a table. It was not unpleasant.\"" },
    LEARN("eberhart_x_placement_r1", "eberhart_x_placement_r2"),
    { when: NOT(KN("eberhart_x_chairs_low")), say: "eberhart", text: "\"The chairs in the domes are too low. One sits like a schoolboy, and the shoulders forget what they are for. I told the floor judge. She wrote it down. That is all one can ask of a floor judge.\"" },
    { when: KN("eberhart_x_chairs_low"), say: "eberhart", text: "\"The chairs were as low as I said. I told the floor judge. She wrote it down. That is all one can ask of a floor judge.\"" },
    LEARN("eberhart_x_chairs_low"),
    NOTE("eberhart", "Won all three of his placements. Says the chairs in the domes are too low."),
    { when: W3, say: "eberhart", text: (s) => "\"And you are also " + P(s).rec + ", I am told.\" He looks at you properly for the first time. \"Good. Tomorrow it is worth nothing, and we begin again from it. That is also good.\"" },
    { when: W2, say: "eberhart", text: (s) => "\"" + P(s).rec + ", I am told. One loss in three is the correct amount for a first afternoon. It shows you where the work is without taking the floor away.\"" },
    { when: RL, say: "eberhart", text: (s) => "\"" + P(s).rec + ", I am told. Then you know where the work is. Most people must guess. You need not.\"" },
    { when: RANA_W, say: "eberhart", text: "\"You beat Marika first. She is repeating the year. People who repeat are dangerous; they have already been humiliated once and have nothing left to lose. Remember that you beat her when she had nothing to lose.\"" },
    { when: RANA_L, say: "eberhart", text: "\"Marika, first. She has sat at that table a year longer than you. Now you know what a year is worth. It is worth one game. It is not worth two.\"" },
    LEARN("rana_x_announced_repeating"),
    TELL("eberhart", "rowan_x_placement_record"),
    { say: "eberhart", text: "\"The benches talk. They say your hands shook at the feature table.\" Ten riffles. \"And that the reads did not. That is the better way round. Hands can be trained. Eyes mostly cannot.\"" },
    TELL("eberhart", "rowan_x_hands_shake"),
    { choice: [
      { text: "\"Three and oh! Nice one, Ebby.\"", steps: [{ say: "rowan", text: "\"Three and oh! Nice one, Ebby.\"" },
        { say: "eberhart", text: "\"Eberhart.\" Not loud. Exact. \"Three syllables. They are all in use.\"" },
        { text: "The riffle goes on, ten and a cut, and he does not look up again." },
        LEARN("eberhart_dislike_1"), AFF("eberhart", -1, "Gave him a nickname")] },
      { text: "\"Congratulations. Three and oh.\"", steps: [{ say: "rowan", text: "\"Congratulations. Three and oh.\"" }, { say: "eberhart", text: "\"Thank you.\" The short bow. \"It is one afternoon. I train for the other afternoons.\"" },
        { say: "eberhart", text: "\"The gym opens tomorrow at five. I will be there at five. That is not an invitation. It is information, in case you want it.\"" }, LEARN("eberhart_1"),
        { choice: [
          { text: "\"I'll come. Five.\"", steps: [{ say: "rowan", text: "\"I'll come. Five.\"" }, { say: "eberhart", text: "\"Then I will see you at five.\" He does not sound as if he expects to. \"If you do not come, I will not mention it. If you do, I will not mention that either.\"" }, { flag: "talk_eberhart_five" }, AFF("eberhart", 1, "Said he would come at five")] },
          { text: "\"Five is a terrible hour.\"", steps: [{ say: "rowan", text: "\"Five is a terrible hour.\"" }, { say: "eberhart", text: "\"Yes.\" Something that is nearly a smile. \"That is why it is empty. An empty gym is the best room on any island.\"" }, LEARN("eberhart_x_empty_gym")] }] }] },
      { text: "\"What are you doing out here? The gym's shut.\"", steps: [{ say: "rowan", text: "\"What are you doing out here? The gym's shut.\"" }, { say: "eberhart", text: "\"The gym is shut. The hands are not.\" Ten more riffles. \"Ten minutes, every day. Today the domes nearly took the ten minutes. I did not allow it.\"" }, LEARN("eberhart_x_shuffle_drill"),
        { when: AND(F("eberhart_shuffle_owed"), NF("talk_eberhart_shuffled")), say: "eberhart", text: "\"You also owe ten minutes. On the ferry you said you would show me. I mention it.\"" },
        { when: AND(F("eberhart_shuffle_owed"), NF("talk_eberhart_shuffled")), choice: [
          { text: "Shuffle for him: ten riffles, a cut, ten riffles.", steps: [{ text: "You take out your deck and shuffle while he watches your hands, not the cards. Ten riffles. A cut. Ten more. Your thumbs slip once, on the seventh." }, { say: "eberhart", text: "\"The seventh was afraid. The others were honest.\" He nods once. \"Again tomorrow, with somebody watching. It is always worse with somebody watching. That is why one does it.\"" }, AFF("eberhart", 2, "Kept his word about the shuffle"), { flag: "talk_eberhart_shuffled" }] },
          { text: "\"Tomorrow. My hands have had enough for one day.\"", steps: [{ say: "rowan", text: "\"Tomorrow. My hands have had enough for one day.\"" }, { say: "eberhart", text: "\"That is honest. I accept honest.\" A bow, very slightly shorter. \"Tomorrow, then. I will not remind you. I will only remember.\"" }] }] }] },
      { text: "\"Who's worth watching, now the board opens?\"", steps: [{ say: "rowan", text: "\"Who's worth watching, now the board opens?\"" }, { say: "eberhart", text: "\"Everybody, for one week. Tomorrow people will challenge in the first hour as though the board were a train leaving. I will challenge nobody. I will watch three games a day and write down what I see.\"" }, LEARN("eberhart_x_scouts_first"),
        { say: "eberhart", text: "\"And the top of the board, which one watches by not being able to. Mann has been first for two years. She is never at the table where one could see her. That also is information.\"" }, LEARN("lilia_x_number_one"), AFF("eberhart", 1, "Asked him a question about the game")] },
      { text: "Leave him to the shuffling.", steps: [{ text: "He does not look up as you go. But the next riffle comes out a fraction quieter, as if not to follow you." }] }] },
    ...CLOSE("eberhart", "post_placement", { again: AGAIN1("eberhart", "\"Vance.\" Riffle, cut. \"Still ten minutes. Not eleven.\"", { w: F("talk_eberhart_five"), t: "\"Five o'clock. I have not forgotten that you said it. I will not mention it again.\"" }) })
  ]
});

scene("talk_eberhart_evening1", {
  steps: [
    ...OPEN("eberhart", "evening1", [
      { text: (s) => MT("eberhart")(s) ? "In the dusk Eberhart stands beneath the main gate with one hand flat on the iron, as though taking its pulse." : "In the dusk a thickset boy with a scar through his eyebrow stands beneath the main gate with one hand flat on the iron, as though taking its pulse." }]),
    { say: "eberhart", text: "\"The gate is shut at ten, the porter says. I asked whether anybody checks it. He said, 'Who?'\" A pause. \"So. I do.\"" },
    LEARN("eberhart_x_checks_gate"),
    { say: "eberhart", text: "\"Rare Hall dined under a portrait of the Founder that is not like him. Yamaguchi talked through the soup. I did not mind the soup.\"" },
    { when: SUPPED, say: "eberhart", text: "\"You ate at the Commons. Eighteen at one table and one stove. We had three forks each, and a silence between the courses. I am told that yours had no courses and no silence.\"" },
    { say: "eberhart", text: "\"Yamaguchi is in the room now. He has drawn a line down the middle of it in chalk and believes I have not seen it. I step over it with care.\"" },
    LEARN("eberhart_x_rooms_with_mikoto", "mikoto_x_chalk_line"),
    { when: F("isle_eberhart_done"), say: "eberhart", text: "\"The cat from the steps has found the dining room. It sat under my chair for the whole of the meal.\" Flatly: \"It is not my cat.\"" },
    { choice: [
      { text: "\"Doesn't the line bother you?\"", steps: [{ say: "rowan", text: "\"Doesn't the line bother you?\"" }, { say: "eberhart", text: "\"No. A line is a rule one can see. He is calmer with it. I sleep at a quarter past ten and rise at five; the line does not interfere.\"" },
        { say: "eberhart", text: "\"He has announced, very quietly, that he will sit on the steps tonight until my light is off, so that I shall not see him being awake. I expect I shall hear him come in. I shall not tell him. It would spoil it for him.\"" }, LEARN("eberhart_1", "mikoto_x_waits_lights_out"), AFF("eberhart", 1, "Asked about his roommate"),
        NOTE("eberhart", "Steps carefully over the chalk line Mikoto drew down the middle of Rare Hall 101, and lets him believe he has not noticed.")] },
      { text: "\"Walk the avenue with me? You don't have to talk.\"", steps: [{ say: "rowan", text: "\"Walk the avenue with me? You don't have to talk.\"" }, { say: "eberhart", text: "\"Not talking is permitted?\" He considers this as if it were a clause in a treaty. \"Then yes. One length, there and back. It clears the head.\"" },
        { text: "You walk down to the fountain and back under the first lamps. He says nothing at all, and his step shortens, without comment, to match yours. At the gate he bows." }, { say: "eberhart", text: "\"Thank you. That was a good length.\"" }, LEARN("eberhart_like_3"), AFF("eberhart", 2, "Walked with him without talking")] },
      { text: "\"Do you ever do anything just for fun?\"", steps: [{ say: "rowan", text: "\"Do you ever do anything just for fun?\"" }, { say: "eberhart", text: "\"Yes.\" A long pause. \"Once. I will tell you when I remember what it was.\"" },
        { text: "It takes you a moment to understand that this was a joke. By then he has turned back to the gate, and the corner of his mouth has gone back too." }, LEARN("eberhart_x_dry_humor"), AFF("eberhart", 1, "Gave him room to make a joke")] },
      { text: "\"So it's von Düsterwald? Are you a lord or something?\"", steps: [{ say: "rowan", text: "\"So it's von Düsterwald? Are you a lord or something?\"" },
        { say: "eberhart", text: "\"Düsterwald.\" The word comes out very level. \"The 'von' is on the form. It is not on me.\"" },
        { text: "The short bow, which tonight means that the subject is closed, and then he turns back to the gate." },
        LEARN("eberhart_dislike_5"), AFF("eberhart", -2, "Asked about the 'von'")] },
      { text: "\"Good night, then.\"", steps: [{ say: "rowan", text: "\"Good night, then.\"" }, { say: "eberhart", text: "\"Good night.\" The short bow, the one habit he allows himself. \"Tomorrow they put us on the board at a quarter to eight. Sleep. The board will not be kinder to the tired.\"" }, LEARN("eberhart_habit")] }] },
    ...CLOSE("eberhart", "evening1", { again: AGAIN1("eberhart", "\"It is not yet ten. I am early. That is the correct way to be.\"", { w: (s) => s.minutes >= 1320, t: "\"Ten o'clock. The gate is shut. I have checked it. Good night, Vance.\"" }) })
  ]
});

scene("talk_eberhart_day2", {
  steps: [
    ...OPEN("eberhart", "day2", [
      { when: BOARD, text: (s) => MT("eberhart")(s) ? "Eberhart stands at the back of the crowd before the board with his arms folded, reading it from a distance at which most people would squint." : "A thickset boy with a scar through his eyebrow stands at the back of the crowd before the board with his arms folded, reading it from a distance at which most people would squint." }]),
    { say: "eberhart", text: "\"The board has put me where the afternoon put me. Near the top of the bottom.\" He considers this. \"It is a fair description.\"" },
    { when: NOT(KN("eberhart_x_scouts_first")), say: "eberhart", text: "\"Ranked play counts from today. Twenty places either way. People will challenge in the first hour as though the board were a train leaving.\"" },
    { when: KN("eberhart_x_scouts_first"), say: "eberhart", text: "\"Ranked play counts from today. The train is leaving. I am on the platform.\" He seems entirely comfortable there." },
    { when: NOT(KN("eberhart_x_scouts_first")), say: "eberhart", text: "\"I will challenge nobody today. I will watch three games and write down what I see. Tomorrow I will know whom to ask.\"" },
    { when: KN("eberhart_x_scouts_first"), say: "eberhart", text: "\"I said I would challenge nobody today. I have challenged nobody. I have watched, and written it down. Tomorrow I will know whom to ask.\"" },
    LEARN("eberhart_x_scouts_first"),
    { when: BEF(9), say: "eberhart", text: "\"Orientation is at nine, in the Lecture Hall. It is a seven-minute walk. People will run it in four, and arrive out of breath, and be told the same things.\"" },
    { when: AFT(9), say: "eberhart", text: "\"Orientation. The Charter has nine articles. The Chancellor read all of them, and nobody listened to the one about challenges, which is the one that matters this week.\"" },
    { choice: [
      { text: "Shuffle for him: ten riffles, a cut, ten riffles.", when: AND(F("eberhart_shuffle_owed"), NF("talk_eberhart_shuffled")), steps: [{ text: "You take out your deck and shuffle while he watches your hands, not the cards. Ten riffles. A cut. Ten more. Your thumbs slip once, on the seventh." }, { say: "eberhart", text: "\"The seventh was afraid. The others were honest. Again tomorrow, with somebody watching.\"" }, TELL("eberhart", "rowan_x_hands_shake"), AFF("eberhart", 2, "Kept his word about the shuffle"), { flag: "talk_eberhart_shuffled" }] },
      { text: "\"Want a game, then? Ranked.\"", steps: [{ say: "rowan", text: "\"Want a game, then? Ranked.\"" }, { say: "eberhart", text: "\"Not today.\" Then, because it is the correct thing: \"Ask me again after the first week. Ask properly, and I will say yes.\"" }, LEARN("eberhart_x_ask_properly"), NOTE("eberhart", "Will not play ranked in the first days. Told Rowan to ask him properly after the first week."),
        { say: "eberhart", text: "\"You think that is pride.\" He glances at you, then back at the board. \"It is not. It is the first week.\"" }, { choice: [
          { text: "\"Then I'll ask properly. After the first week.\"", steps: [{ say: "rowan", text: "\"Then I'll ask properly. After the first week.\"" }, { say: "eberhart", text: "\"Good.\" He does not smile. \"Write it down. I will.\"" }] },
          { text: "\"Don't worry, I'll go easy on you when we do.\"", steps: [{ say: "rowan", text: "\"Don't worry, I'll go easy on you when we do.\"" }, { say: "eberhart", text: "\"Easy.\" He sets the word down carefully, like something hot. \"Please do not. If you go easy on me, I will know, and then neither of us has played.\"" }, AFF("eberhart", -1, "Offered to go easy on me")] },
          { text: "\"Fair. I'd want a look at your deck first, too.\"", steps: [{ say: "rowan", text: "\"Fair. I'd want a look at your deck first, too.\"" }, { say: "eberhart", text: "\"Then we are both watching. That is correct.\"" }] }] }] },
      { text: "\"Where am I on it?\"", steps: [{ say: "rowan", text: "\"Where am I on it?\"" }, { say: "eberhart", text: (s) => "\"Where the afternoon put you. " + (W3(s) ? "Next to me, give or take a tiebreak I do not understand and do not dispute." : "Below me, which is a fact, not a judgment.") + " By tonight it will have moved for half the people in this crowd. Not for me. I am watching.\"" },
        { choice: [
          { text: "\"Come and watch the challenges with us! Nathan's doing commentary. It'll be fun.\"", steps: [{ say: "rowan", text: "\"Come and watch the challenges with us! Nathan's doing commentary. It'll be fun.\"" }, { say: "eberhart", text: "\"Fun.\" He says it as though checking the spelling. \"I am watching from here. It is not less fun from here. It is only quieter.\"" }, { text: "He does not move from the back of the crowd, and after a moment you understand that this was the whole answer." }, LEARN("eberhart_dislike_2"), AFF("eberhart", -1, "Pressed me to come along")] },
          { text: "\"Watching's smart. I'd only panic and challenge everyone.\"", steps: [{ say: "rowan", text: "\"Watching's smart. I'd only panic and challenge everyone.\"" }, { say: "eberhart", text: "\"Then challenge one. Panic is cheaper by the piece.\"" }] }] }] },
      { text: "Leave him to the board.", steps: [] }] },
    ...CLOSE("eberhart", "day2", { desc: true, lines: [{ w: BOARD, t: "\"I have watched two challenges already. The third is late. That is also information.\"" }] })
  ]
});

// Ortsfassungen (99-talk-route.js): die Grundfassung oben spielt am Board auf dem Quad; Turnhalle (früh und nachmittags), Tor (zwischen
// den Stationen der Rare-Tour und abends) und Lobby (kurz vor zehn) haben je ein eigenes Gespräch
STORY.talkHome.eberhart_day2 = ["quad"];
scene("talk_eberhart_day2@gym", {
  steps: [
    ...OPEN("eberhart", "day2@gym", [
      { when: MORN, text: (s) => MT("eberhart")(s) ? "The gym has been open since five, and so, by the look of the folded towel on the bench, has Eberhart. He is working the heavy bag in short, exact combinations, as if filling in a form." : "The gym has been open since five, and so, by the look of the folded towel on the bench, has a thickset boy with a scar through his eyebrow. He is working the heavy bag in short, exact combinations, as if filling in a form." },
      { when: NOT(MORN), text: (s) => MT("eberhart")(s) ? "In the gym, Eberhart has folded his jacket square on the bench and is working the heavy bag in short, exact combinations. Every few rounds he stops it with one hand, waits for it to hang still, and begins again." : "In the gym, a thickset boy with a scar through his eyebrow has folded his jacket square on the bench and is working the heavy bag in short, exact combinations. Every few rounds he stops it with one hand, waits for it to hang still, and begins again." }]),
    { when: AND(MORN, F("talk_eberhart_five")), say: "eberhart", text: "\"Vance. It is seven.\" A combination; another. \"I said that I would not mention five o'clock. I am not mentioning it.\" The corner of his mouth goes, very briefly, somewhere else." },
    { when: AND(MORN, NF("talk_eberhart_five")), say: "eberhart", text: "\"Vance. The door was to open at five. The caretaker opened it at six minutes past.\" Thud. \"I have said nothing to him. I have written it down.\"" },
    { when: MORN, say: "eberhart", text: "\"The board goes up at a quarter to eight. I will be there at twenty to, washed. One does not read one's own name in a sweat.\"" },
    { when: NOT(MORN), say: "eberhart", text: "\"Pilar's tour. Corridors, a library in which one may not speak, a chamber with a gavel. Good rooms, all of them.\" Thud. \"But in good rooms the body forgets what it is for. Here it remembers.\"" },
    { choice: [
      { text: "\"Easy. Take a break before you hurt yourself.\"", steps: [{ say: "rowan", text: "\"Easy. Take a break before you hurt yourself.\"" },
        { say: "eberhart", text: "He stops the bag with one hand and looks at you, not unkindly, the way one looks at a draft from a window. \"I will not hurt myself. That is what the hour is for: so that one knows exactly how far.\"" },
        { text: "He begins again, and does not stop again while you are there." },
        AFF("eberhart", -1, "Told me to take a break")] },
      { text: "\"Why here, and not at the tables?\"", steps: [{ say: "rowan", text: "\"Why here, and not at the tables?\"" }, { say: "eberhart", text: "\"At the tables I think. Here I do not think.\" He steadies the bag. \"A man who only thinks becomes tired in the wrong places.\"" }, AFF("eberhart", 1, "Asked why I train")] },
      { text: "Brace the bag for him.", steps: [{ text: "You set your shoulder against the bag. The first combination goes through you like a train through a station. You do not step back." },
        { say: "eberhart", text: "\"You held.\" A pause, the length of one breath. \"Most people step back on the third. Again tomorrow, if you like. I do not ask twice.\"" },
        AFF("eberhart", 2, "Held the bag for me"), NOTE("eberhart", "Trains in the gym from five in the morning and again in the afternoon. Rowan held the heavy bag for him; most people, he says, step back on the third punch.")] }] },
    ...CLOSE("eberhart", "day2@gym", { lines: ["\"Vance.\" Thud. \"The bag and I are nearly finished. The bag does not know it yet.\""] })
  ]
});
scene("talk_eberhart_day2@main_gate", {
  steps: [
    ...OPEN("eberhart", "day2@main_gate", [
      { when: NOT(EVE), text: (s) => MT("eberhart")(s) ? "On the avenue inside the main gate, Eberhart is walking one length, there and back, at an even parade pace, while the Rare Hall tour has a few minutes' grace between two rooms." : "On the avenue inside the main gate, a thickset boy with a scar through his eyebrow is walking one length, there and back, at an even parade pace, while the Rare Hall tour has a few minutes' grace between two rooms." },
      { when: EVE, text: (s) => MT("eberhart")(s) ? "Under the main gate, Eberhart stands with one hand flat on the iron, waiting for ten o'clock with the patience of a sentry." : "Under the main gate, a thickset boy with a scar through his eyebrow stands with one hand flat on the iron, waiting for ten o'clock with the patience of a sentry." }]),
    { when: NOT(EVE), say: "eberhart", text: "\"Pilar gives us a few minutes between rooms. The others sit down. I walk one length of the avenue.\" He does not slow. \"It clears the head. Sitting down only rests it.\"" },
    { when: NOT(EVE), say: "eberhart", text: "\"The library is silent by rule. A girl at the tutor desk enforces it with one finger.\" Something close to admiration. \"I would follow that finger into a war.\"" },
    { when: EVE, say: "eberhart", text: "\"Last night I asked the porter whether anybody checks the gate, and he said, 'Who?'\" A pause. \"Tonight he said, 'You again.' That is progress.\"" },
    { when: EVE, say: "eberhart", text: "\"It is shut at ten. It is not yet ten. Early is the only reliable way to be on time.\"" },
    { when: NOT(EVE), choice: [
      { text: "Fall in beside him for the length back, without talking.", steps: [{ text: "You walk back up the avenue beside him. He says nothing; his step shortens to match yours, and at the gate he turns exactly where he turned before." },
        { say: "eberhart", text: "\"Thank you. A length is better in pairs.\" A glance. \"Do not tell Yamaguchi I said so. He will want to come, and talk.\"" },
        AFF("eberhart", 2, "Walked a length with me between the tour rooms"), NOTE("eberhart", "Walks one length of the avenue, there and back, between the stops of the Rare Hall tour while the others sit down.")] },
      { text: "\"Skip the rest of the tour. Nobody's counting.\"", steps: [{ say: "rowan", text: "\"Skip the rest of the tour. Nobody's counting.\"" }, { say: "eberhart", text: "\"Pilar is counting.\" Flatly. \"Out loud, and twice. I do not skip things that are counted, Vance. I would not skip them if they were not.\"" }, AFF("eberhart", -1, "Suggested I skip the tour")] },
      { text: "\"What's left on your tour?\"", steps: [{ say: "rowan", text: "\"What's left on your tour?\"" }, { say: "eberhart", text: "\"Rooms. More rooms.\" He considers. \"Pilar has the order. I have the avenue. It is a fair division.\"" }, AFF("eberhart", 1, "Asked about the tour")] }] },
    { when: EVE, choice: [
      { text: "\"Did anybody check it before you came?\"", steps: [{ say: "rowan", text: "\"Did anybody check it before you came?\"" }, { say: "eberhart", text: "\"The porter, he says. I asked him how. He said, 'I look at it.'\" He presses the iron once, firmly. \"I also look at it. Then I push.\"" }, AFF("eberhart", 1, "Asked about the gate")] },
      { text: "\"The porter's paid for that, you know. You could get an early night.\"", steps: [{ say: "rowan", text: "\"The porter's paid for that, you know. You could get an early night.\"" }, { say: "eberhart", text: "\"I could.\" A pause. \"And then I would lie awake and wonder whether he looked, or pushed. It is cheaper to push.\"" }, AFF("eberhart", -1, "Told me to leave the gate to the porter")] },
      { text: "\"I'll come back at ten and check it with you.\"", steps: [{ say: "rowan", text: "\"I'll come back at ten and check it with you.\"" }, { say: "eberhart", text: "\"It is a task for one person. Two is a ceremony.\" He considers you for a long moment. \"Once. A ceremony, once, is permitted.\"" },
        AFF("eberhart", 2, "Offered to check the gate with me"), NOTE("eberhart", "Checks every night at ten that the main gate is shut; nobody asked him to. Allowed Rowan to check it with him, once, \"as a ceremony\".")] }] },
    ...CLOSE("eberhart", "day2@main_gate", { lines: [{ w: NOT(EVE), t: "\"One length. There, and back.\" He does not stop walking. \"Vance.\"" }, { w: EVE, t: "\"Not yet ten. I am early. Good night, Vance, if you are going.\"" }] })
  ]
});
scene("talk_eberhart_day2@rare_lobby", {
  steps: [
    ...OPEN("eberhart", "day2@rare_lobby", [
      { text: (s) => MT("eberhart")(s) ? "In the Rare Hall lobby, Eberhart sits on the bottom stair lacing his shoes with the care of a man about to go on parade. The clock above the porter's desk says a quarter to ten. He has plainly not needed to consult it." : "In the Rare Hall lobby, a thickset boy with a scar through his eyebrow sits on the bottom stair lacing his shoes with the care of a man about to go on parade. The clock above the porter's desk says a quarter to ten. He has plainly not needed to consult it." }]),
    { say: "eberhart", text: "\"The gate, at ten. Fifty paces from this stair. A quarter of an hour early is correct; ten minutes is merely punctual.\"" },
    { say: "eberhart", text: "\"Yamaguchi is in this lobby also, somewhere behind me, waiting for my light to be out so that I shall not see him being awake.\" He does not look round. \"Tonight my light will be out late. He has not planned for that. I shall go up quietly.\"" },
    { choice: [
      { text: "\"Why not tell Mikoto you know?\"", steps: [{ say: "rowan", text: "\"Why not tell Mikoto you know?\"" }, { say: "eberhart", text: "\"Because he is happy with the arrangement. One does not correct a happy arrangement.\" The second shoe. \"One steps over it, like a chalk line.\"" }, AFF("eberhart", 1, "Asked about my roommate")] },
      { text: "\"Want company as far as the gate?\"", steps: [{ say: "rowan", text: "\"Want company as far as the gate?\"" }, { say: "eberhart", text: "\"Fifty paces.\" He stands, and gives the short bow. \"Yes. Fifty, and then you go home. The Commons also has a night.\"" },
        AFF("eberhart", 2, "Walked me to the gate at ten"), NOTE("eberhart", "Leaves the Rare Hall lobby at a quarter to ten to check the gate. Accepted Rowan's company for the fifty paces there.")] },
      { text: "\"Night, Ebi. That's what Mikoto calls you, isn't it?\"", when: KN("eberhart_6"), steps: [{ say: "rowan", text: "\"Night, Ebi. That's what Mikoto calls you, isn't it?\"" }, { say: "eberhart", text: "\"Yamaguchi puts a coin in a cup each time he says it.\" Exact, and not loud. \"I would not ask you to buy a cup. Eberhart. Three syllables.\"" }, AFF("eberhart", -1, "Called me Ebi")] }] },
    ...CLOSE("eberhart", "day2@rare_lobby", { lines: ["\"Eleven minutes to ten.\" The second shoe is tied. \"Good night, Vance.\""] })
  ]
});

scene("talk_eberhart_classes", {
  steps: [
    ...OPEN("eberhart", "classes"),
    { when: D3, say: "eberhart", text: "\"Table Practicum. One game, start to finish, and every step of it said aloud. My opponent left out three. I left out none.\" Something very like approval. \"Coach Delgado made us both play it again. That was correct.\"" },
    { when: D5, say: "eberhart", text: "\"Table Practicum again. Delgado had us cut for each other, in pairs, until nobody's hands shook. Mine did not shake. My partner's stopped by the end.\"" },
    // Tempo & Resource (46f-classes.js, cp101_d4) ist erst an Tag 4
    { when: D3, say: "eberhart", text: "\"Tomorrow, Professor Santángel. The upper-years say he calls on people by ladder rank. I have read the chapter.\" A pause. \"Both chapters.\"" },
    { when: NOT(D3), say: "eberhart", text: "\"Professor Santángel calls on people by ladder rank. He called on me fourth. I had read the chapter. He looked disappointed that I had, and pleased.\"" },
    { choice: [
      { text: "\"Bet Mikoto nearly fainted when Santángel called on him.\"", when: AND(MT("mikoto"), NOT(D3)), steps: [{ say: "rowan", text: "\"Bet Mikoto nearly fainted when Santángel called on him.\"" },
        { say: "eberhart", text: "\"He answered correctly.\" Very level. \"Then he apologized to the room for taking its time. That is not a thing to laugh at, Vance.\"" },
        LEARN("eberhart_dislike_4"), AFF("eberhart", -1, "Laughed at Mikoto")] },
      { text: "\"Is there anything here you're bad at?\"", steps: [{ say: "rowan", text: "\"Is there anything here you're bad at?\"" }, { say: "eberhart", text: "\"Lore.\" At once. \"Professor Ashdown asked what the story on a card is for. I said it is for the art department. She wrote something down.\"" }, { say: "eberhart", text: "\"I will read the chapter twice.\"" }, LEARN("eberhart_x_bad_at_lore"), AFF("eberhart", 1, "Asked what he was bad at"), NOTE("eberhart", "Admits he is bad at Lore & History: told Prof. Ashdown that the story on a card \"is for the art department\"."),
        { choice: [
          { text: "\"Ashdown likes a question more than an answer. Ask her one.\"", steps: [{ say: "rowan", text: "\"Ashdown likes a question more than an answer. Ask her one.\"" }, { say: "eberhart", text: "\"A question.\" He considers it seriously. \"I will prepare one.\"" }] },
          { text: "\"You'll pick it up. Some people are just good at everything.\"", steps: [{ say: "rowan", text: "\"You'll pick it up. Some people are just good at everything.\"" }, { say: "eberhart", text: "\"Nobody is good at everything.\" Flat; not unkind. \"Some people are good at being seen to be. It does not last past twenty-five.\"" }, { text: "He says it as if he were quoting somebody, and does not say who." }, AFF("eberhart", -1, "Said I was good at everything")] }] }] },
      { text: "\"Delgado's given you extra work, hasn't she?\"", steps: [{ say: "rowan", text: "\"Delgado's given you extra work, hasn't she?\"" }, { say: "eberhart", text: "\"A harder regimen. I did not ask for it.\" He very nearly smiles. \"I have already done the first day of it.\"" }, LEARN("eberhart_x_harder_regimen")] },
      { text: "\"What's Delgado like?\"", steps: [{ say: "rowan", text: "\"What's Delgado like?\"" }, { say: "eberhart", text: "\"Exact. She watches the hands first and the cards second. In the afternoons she has the Battle Team in the Great Arena, three hours, and on the way out she does not look tired. I respect that more than the Battle Team.\"" },
        { choice: [
          { text: "\"I just shuffle however. As long as it's random, right?\"", steps: [{ say: "rowan", text: "\"I just shuffle however. As long as it's random, right?\"" }, { say: "eberhart", text: "\"Random is the least of it.\" He looks at your hands as though they had said something. \"A deck shuffled carelessly is a deck that has been told it does not matter. It remembers.\"" }, LEARN("eberhart_dislike_3"), AFF("eberhart", -1, "Shuffles however")] },
          { text: "\"Would you try out for the team?\"", steps: [{ say: "rowan", text: "\"Would you try out for the team?\"" }, { say: "eberhart", text: "\"Next year. When I am the right shape for it.\"" }] }] }] },
      { text: "\"What's on after lessons?\"", steps: [{ say: "rowan", text: "\"What's on after lessons?\"" },
        { when: D3, say: "eberhart", text: "\"The Club Fair, on the Quad, from half past two. There will be shouting, and a megaphone, and leaflets. I will take four leaflets so as not to be rude, and then I will go to the gym.\"" },
        { when: D5, say: "eberhart", text: "\"Tonight there is a fire on the Commons beach. All dorms. Duels by firelight, which is bad light for cards.\" A pause. \"It is your beach. You will not need me to tell you where it is.\"" }] },
      { text: "Leave him to it.", steps: [] }] },
    ...CLOSE("eberhart", "classes", { desc: true, lines: [{ w: NOT(D3), t: "\"Santángel called on me fourth again. Fourth is a good number. It gives one time to read the faces of the first three.\"" }, { w: D3, t: "\"Every step, aloud. I have practiced it since, in the gymnasium. A second-year asked who I was talking to.\"" }, { w: KN("eberhart_x_bad_at_lore"), t: "\"The chapter. Twice. I am on the second time.\"" }] })
  ]
});

scene("talk_eberhart_club_fair", {
  steps: [
    ...OPEN("eberhart", "club_fair", [
      { when: FAIR, text: (s) => MT("eberhart")(s) ? "At the edge of the Club Fair Eberhart stands with four leaflets in his hand that he did not ask for, declining a fifth." : "At the edge of the Club Fair a thickset boy with a scar through his eyebrow stands with four leaflets in his hand that he did not ask for, declining a fifth." }]),
    { when: FAIR, say: "eberhart", text: "\"There is no fencing club. I asked. I was offered the outdoor club, the swim squad and the theater. The theater said I had presence.\" Flatly: \"I declined presence.\"" },
    { when: NOT(FAIR), say: "eberhart", text: "\"The fair. There is no fencing club; I asked. I was offered the outdoor club, the swim squad and the theater. The theater said I had presence. I declined presence. Aldane has since offered the swim squad twice more.\"" },
    LEARN("eberhart_x_fences", "eberhart_3"),
    { say: "eberhart", text: "\"Yamaguchi signed six sheets and then crossed out four, because he could not do six well. That was the first sensible thing anybody did at that fair.\"" },
    LEARN("mikoto_x_two_clubs"),
    TELL("eberhart", "mikoto_x_two_clubs"),
    { choice: [
      { text: "\"You could start a fencing club.\"", steps: [{ say: "rowan", text: "\"You could start a fencing club.\"" }, { say: "eberhart", text: "\"Then I would have to recruit.\" He looks toward the Quad: the stalls, the shouting, the megaphone. \"No.\"" }, { say: "eberhart", text: "\"Perhaps in the spring. If somebody asks properly.\"" }, LEARN("eberhart_x_fencing_club_spring"), NOTE("eberhart", "There is no fencing club on the island. He would start one \"perhaps in the spring\", if somebody asked properly.")] },
      { text: "\"Which club would you actually recommend?\"", steps: [{ say: "rowan", text: "\"Which club would you actually recommend?\"" }, { say: "eberhart", text: "\"The swim squad, if you can stand Aldane at six in the morning. The Judge Circle, if you want to know the rules better than the people you play. Miss Al-Sayed's circle meets on Mondays. It will make you slower and better.\"" }] },
      { text: "\"Not joining anything, then?\"", steps: [{ say: "rowan", text: "\"Not joining anything, then?\"" }, { say: "eberhart", text: "\"I have joined the gym. It does not shout.\"" }, { text: "He folds the leaflets once, square, and puts them in his pocket rather than in the bin. It seems to be a courtesy to the people who wrote them." }, AFF("eberhart", 1, "Did not press him to join anything")] },
      { text: "\"Come along to the theater club with me. It'll be fun!\"", steps: [{ say: "rowan", text: "\"Come along to the theater club with me. It'll be fun!\"" },
        { say: "eberhart", text: "\"It will not.\" The short bow, which is also a no. \"You may go. I will hear all about it from Yamaguchi, at length.\"" },
        LEARN("eberhart_dislike_2"), AFF("eberhart", -1, "Pressed him to come along")] }] },
    ...CLOSE("eberhart", "club_fair", { desc: true, lines: ["\"A fifth leaflet. Swim squad. Aldane is persistent.\" He folds it square with the others."] })
  ]
});

scene("talk_eberhart_bonfire", {
  steps: [
    D6AGAIN("eberhart"),
    ...OPEN("eberhart", "bonfire"),
    { when: D5, say: "eberhart", text: "\"There is a fire on the Commons beach. One can hear it from here: singing, and somebody counting badly.\" He does not turn toward it. \"I was invited. I said no. It was a correct no.\"" },
    Object.assign({}, LEARN("eberhart_3"), { when: D5 }),
    { when: D5, choice: [
      { text: "\"Come down for ten minutes. You can stand at the edge and not sing.\"", steps: [{ say: "rowan", text: "\"Come down for ten minutes. You can stand at the edge and not sing.\"" }, { say: "eberhart", text: "\"Ten minutes.\" He checks the gate, then his watch. \"At nine. When it is darker and nobody will make a fuss of it.\"" }, LEARN("eberhart_x_bonfire_nine"), AFF("eberhart", 1, "Invited him without pressing"), { flag: "talk_eberhart_nine" }] },
      { text: "\"Come down and have a drink. Freya's handing bottles round.\"", steps: [{ say: "rowan", text: "\"Come down and have a drink. Freya's handing bottles round.\"" },
        { text: "Something closes in his face, quietly, like a door at the end of a corridor." },
        { say: "eberhart", text: "\"No.\" A pause. \"I do not drink. And I would rather not stand and watch it.\"" },
        LEARN("eberhart_dislike_6"), AFF("eberhart", -1, "Invited him to drink")] },
      { text: "\"Fair enough. Enjoy the quiet.\"", steps: [{ say: "rowan", text: "\"Fair enough. Enjoy the quiet.\"" }, { say: "eberhart", text: "\"Thank you for not saying that it will be fun.\" The short bow. \"It would have been, I expect. That is not the point.\"" }, LEARN("eberhart_dislike_2"),
        { choice: [
          { text: "\"What is the point, then?\"", steps: [{ say: "rowan", text: "\"What is the point, then?\"" }, { say: "eberhart", text: "\"That I chose.\" A pause. \"Most of the evenings at home were chosen for me.\"" }] },
          { text: "\"Your family must be proud of you. All this discipline.\"", steps: [{ say: "rowan", text: "\"Your family must be proud of you. All this discipline.\"" }, { say: "eberhart", text: "\"My family.\" He considers the dark avenue. \"My mother is proud of the photographs. My father is proud on Sundays, before lunch.\"" }, { text: "That is all. He checks the gate again, though nobody has touched it." }, AFF("eberhart", -1, "Brought up my family")] }] }] }] },
    { when: D6, say: "eberhart", text: "\"The fire. Yamaguchi came in at eleven smelling of smoke and told me all of it, about a shell that people pass round. Twice.\" A pause. \"I listened. Both times.\"" },
    Object.assign({}, LEARN("eberhart_x_listened_twice"), { when: D6 }),
    Object.assign({}, TELL("eberhart", "nathan_x_shell_story"), { when: D6 }),
    Object.assign({}, NOTE("eberhart", "Listened to Mikoto's whole account of the Bonfire Mixer, twice, at eleven at night."), { when: D6 }),
    { when: D6, say: "eberhart", text: "\"Today is the town. Carts from the gate on the hour until twelve. Half of Rare Hall will be on them. The gym will be empty.\" It is, unmistakably, anticipation." },
    { when: D6, choice: [
      { text: "\"Were you at the fire in the end?\"", steps: [{ say: "rowan", text: "\"Were you at the fire in the end?\"" }, { when: NF("talk_eberhart_nine"), say: "eberhart", text: "\"No. I listened from the gate.\" He does not elaborate. Then, because it is true: \"The duels by firelight sounded very bad. I enjoyed them.\"" },
        { when: F("talk_eberhart_nine"), say: "eberhart", text: "\"Yes. At nine, for ten minutes, at the edge, as I said. Nobody made a fuss of it.\" A short bow. \"That was correct. The singing was very bad. I enjoyed it.\"" }] },
      { text: "\"Enjoy the empty gym.\"", steps: [{ say: "rowan", text: "\"Enjoy the empty gym.\"" }, { say: "eberhart", text: "\"I will.\" The short bow. \"Enjoy the town. Take a list. One does not go to a town without a list.\"" }] }] },
    ...CLOSE("eberhart", "bonfire", { desc: true })
  ]
});

scene("talk_eberhart_town", {
  steps: [
    ...OPEN("eberhart", "town"),
    { when: D6, say: "eberhart", text: "\"Half of Rare Hall has gone to the town on the carts. The gym is empty. I have had the heavy bag to myself for two hours.\" It is, unmistakably, happiness." },
    { when: D7, say: "eberhart", text: "\"Half of Rare Hall went to the town yesterday, and is asleep. The gym is empty. I have had the heavy bag to myself for two hours.\" It is, unmistakably, happiness." },
    LEARN("eberhart_x_empty_gym"),
    { when: D6, say: "eberhart", text: "\"Fullington has written the hour of the last cart on the back of fourteen hands. I have written it on none. I trust you to read a timetable.\"" },
    { when: D7, say: "eberhart", text: "\"This afternoon Aldane has the beach. There will be volleyball. I have been informed of it twice.\"" },
    { choice: [
      { text: "\"Going into town yourself, some Saturday?\"", steps: [{ say: "rowan", text: "\"Going into town yourself, some Saturday?\"" }, { say: "eberhart", text: "\"Another Saturday. With a list.\" A pause. \"The Night Market is every second Saturday. I am told it is loud. I am told this as though it were a recommendation.\"" }] },
      { text: "\"What would be on the list?\"", steps: [{ say: "rowan", text: "\"What would be on the list?\"" }, { say: "eberhart", text: "\"Shoe polish. Black sleeves. A book.\" A short silence. \"A book I need not name.\"" }, LEARN("eberhart_x_town_list"), NOTE("eberhart", "Wants three things from Port Mulligan: shoe polish, black sleeves, and a book he would not name.")] },
      { text: "\"I'll bring you back something.\"", when: D6, steps: [{ say: "rowan", text: "\"I'll bring you back something.\"" }, { say: "eberhart", text: "\"That is kind and unnecessary.\" He considers it. \"Unnecessary things are sometimes the kind ones. Thank you.\"" }] },
      { text: "\"Who was on the bag before you?\"", steps: [{ say: "rowan", text: "\"Who was on the bag before you?\"" }, { say: "eberhart", text: "\"Raman, the second-year. She trains at dawn and wastes nothing. We exchanged one nod each.\" Approvingly: \"One nod is the correct number.\"" }] }] },
    ...CLOSE("eberhart", "town", { desc: true, lines: ["\"The heavy bag is still free. I am not.\""] })
  ]
});

scene("talk_eberhart_beach", {
  steps: [
    ...OPEN("eberhart", "beach"),
    { say: "eberhart", text: "\"The Beach Day. Aldane came to the door of the gym to tell me that there is a rope swing.\" Flatly: \"There is a rope swing.\"" },
    { say: "eberhart", text: "\"I swam at six this morning, before the volleyball. A kilometer to the buoy and back. The sea is better without the volleyball. She asked me whether I float. I said that it had never come up.\"" },
    LEARN("eberhart_x_dawn_swim"),
    NOTE("eberhart", "Swims a kilometer out to the buoy and back at six in the morning, before anybody else is on the beach."),
    { choice: [
      { text: "\"Have you ever done anything just for fun?\"", when: NOT(KN("eberhart_x_dry_humor")), steps: [{ say: "rowan", text: "\"Have you ever done anything just for fun?\"" }, { say: "eberhart", text: "\"Yes.\" A long pause. \"Once. I will tell you when I remember what it was.\"" }, { text: "It takes you a moment to understand that this was a joke. By then he has gone back to his wraps, and the corner of his mouth has gone back too." }, LEARN("eberhart_x_dry_humor"), AFF("eberhart", 1, "Gave him room to make a joke")] },
      { text: "\"Come and swim with the rest of us for once.\"", steps: [{ say: "rowan", text: "\"Come and swim with the rest of us for once.\"" }, { say: "eberhart", text: "\"I have swum. The rest of you are not swimming. You are standing in the sea, shouting.\"" }, { text: "Then, unexpectedly, he folds his wraps into a square and puts them away. \"Ten minutes. Shouting is permitted. I will not do it.\"" }, AFF("eberhart", 1, "Talked him into ten minutes at the beach"), { flag: "talk_eberhart_ten" }] },
      { text: "\"Sunny came all the way to the gym? She doesn't give up.\"", steps: [{ say: "rowan", text: "\"Sunny came all the way to the gym? She doesn't give up.\"" }, { say: "eberhart", text: "\"No. It is a quality I respect, in her and in the tide.\"" }] }] },
    ...CLOSE("eberhart", "beach", { desc: true, lines: [{ w: F("talk_eberhart_ten"), t: "\"Ten minutes in the sea, with shouting. I have entered them in the regimen. In pencil.\"" }] })
  ]
});

// Eberharts Quest „The Regimen“ begonnen (läuft, bestanden oder verfallen): dann stimmt „Before seven the gym is the Battle Team's“ nicht mehr
const QEB = (s) => { try { const Q = STORY.quest; return !!Q && (Q.running(s, "eberhart") || Q.done(s, "eberhart") || !!(s.flags || {}).q_eberhart_lapsed); } catch (e) { return false; } };
const QER = (s) => { try { return !!STORY.quest && !!STORY.quest.running(s, "eberhart"); } catch (e) { return false; } };   // nur solange sie läuft
scene("talk_eberhart_week2", {
  steps: [
    ...OPEN("eberhart", "week2"),
    { when: D8, say: "eberhart", text: "\"The printed sheet. I have climbed. Not far. Correctly.\" He says it as if reading out a weather report. \"Seven bouts this week. Five won. Two I learned from.\"" },
    { when: (s) => s.day > 8, say: "eberhart", text: "\"The sheet goes up on Mondays at a quarter to eight. Between Mondays I do not look. More than once a week is nerves.\"" },
    { when: (s) => !QEB(s), say: "eberhart", text: "\"Coach Delgado has given me the harder regimen in full. Five in the morning is now half past four. I have thanked her by doing it.\" A pause. \"Not in the gym. Before seven the gym is the Battle Team's, door shut. Mine is the sea and the Terrace steps.\"" },
    // Quest „The Regimen“ (71-q-eberhart.js) begonnen: die Halle um fünf gehört dann Rowans Blatt, ab sechs dem Battle Team
    { when: QEB, say: "eberhart", text: (s) => "\"Coach Delgado has given me the harder regimen in full. Five in the morning is now half past four. I have thanked her by doing it.\" A pause. \"Mine is the sea and the Terrace steps. The gym at five "
      + (STORY.quest.running(s, "eberhart") ? "is only for your sheet, until it is finished." : "was only for your sheet.") + " From six it is the Battle Team's.\"" },
    LEARN("eberhart_x_harder_regimen", "eberhart_1"),
    { when: MT("hedda"), text: "Halfway through, Hedda goes past with a crate of leaflets. Eberhart stops in the middle of a riffle and does not start again until she has gone." },
    Object.assign({}, LEARN("eberhart_x_smitten_hedda"), { when: MT("hedda") }),
    { when: (s) => s.day >= 16 && s.day <= 18, say: "eberhart", text: "\"Freshman Cup registration closes on Thursday, at the registrar's table on the Terraces. First-years only. No fee.\" A pause. \"I have registered. I mention it so that you will not be surprised to see me there.\"" },
    { choice: [
      { text: "\"Then let me ask properly. A ranked game, when the board allows it.\"", steps: [{ say: "rowan", text: "\"Then let me ask properly. A ranked game, when the board allows it.\"" }, { say: "eberhart", text: "\"Now it is asked properly.\" The short bow. \"Yes. On the Terraces, when the twenty places allow it. Bring the ten minutes first.\"" }, LEARN("eberhart_x_ask_properly"), AFF("eberhart", 1, "Asked him properly")] },
      { text: "\"What are you working on?\"", steps: [{ say: "rowan", text: "\"What are you working on?\"" }, { say: "eberhart", text: "\"The second turn. Mine is honest and slow. Delgado says that honesty is not a speed.\" He shuffles once, exactly. \"And yours?\"" }, LEARN("eberhart_x_second_turn"), NOTE("eberhart", "Is working on his second turn, which Coach Delgado calls \"honest and slow\"."), { say: "rowan", text: "\"The hands.\"" }, { say: "eberhart", text: "\"Good. Then we are both working on something one cannot see from the board.\"" }] },
      { text: "\"You stopped shuffling.\"", when: MT("hedda"), steps: [{ say: "rowan", text: "\"You stopped shuffling.\"" }, { say: "eberhart", text: "\"I lost count.\" A pause. \"I do not lose count.\" He begins again from one, and very carefully does not look toward the Commons at all." }] },
      { text: "Leave him to his training.", steps: [] }] },
    ...CLOSE("eberhart", "week2", { desc: true, lines: [{ t: (s) => "\"" + EBN(s) + ".\" The short bow. \"" + (QER(s) ? "The gym is open to you at five." : "The Terrace steps, half past four.") + " You are not obliged.\"" }] })
  ]
});

// ───────── Mikoto ─────────
MEETS.mikoto = [
  { say: "mikoto", alias: AL.mikoto, text: "\"Sorry! Sorry. You're Rowan Vance, they read it out, I wrote it down. Mikoto. Yamaguchi. If I laugh, it's because I'm nervous. It isn't you.\"" },
  LEARN("mikoto_2"),
  MET("mikoto", FULL.mikoto)
];
DESC.mikoto = "A thin boy in round glasses, the sleeves of his gold jacket hanging past his knuckles, nearly walks into you and apologizes before either of you has stopped.";
POOL.mikoto = [
  { w: HASE("mikoto"), t: (s) => { const e = NEXTE(s, "mikoto"); return "\"Oh! Did you know? " + CAP(e.what) + ", " + e.when + ", " + e.where + ". I've written it down twice, in case one of them goes wrong.\""; } },
  { w: AND(AMB("eberhart", "gym"), MT("eberhart")), t: "\"Ebi's in the gym till six, if you're looking for him. Sorry. Eberhart. That's a coin. He hits the bag as if it owes him an apology.\"" },
  { w: AND(AMB("eberhart", "gate"), MT("eberhart")), t: "\"Ebi's walking the avenue. One length, there and back. You can walk next to him; he doesn't mind if you don't talk. I talk. He minds a bit.\"" },
  { w: F("mikoto_rowrow"), t: "\"Row-Row! Sorry. Hi. It's still the best one I've made. I check it every morning, and it's still there.\"" },
  { w: EVE, t: "\"Milk tea weather. It's always milk tea weather after six. I've decided. I'm firm about it.\"" },
  { w: FROM(3), t: "\"Have you looked at the board today? I went up one and down one. That's a shrug. Maggie says a shrug is statistically fine. Sorry. Magnus.\"" },
  { t: "\"Mrs. Pemberton's on the nearest roof again. She watches everything like a referee. I think she's on our side. I hope she is.\"" },
  { t: "\"Hi! Sorry. Hi. I haven't got news, I just saw you and my hand waved. It does that.\"" }
];

scene("talk_mikoto_post_placement", {
  steps: [
    ...OPEN("mikoto", "post_placement", [
      { text: (s) => MT("mikoto")(s) ? "On the steps of Rare Hall Mikoto sits with his notebook open from the back, the nice end. A large gull stands two steps down, watching the notebook as if it might contain bread." : "On the steps of Rare Hall a thin boy in round glasses sits with his notebook open from the back, the nice end. A large gull stands two steps down, watching the notebook as if it might contain bread." }]),
    { when: NF("pla2_mikoto-marit"), say: "mikoto", text: "\"Rowan! I won one! The middle one! Against Marit, and she said *ALAS* so loudly that the floor judge dropped her pen, and then she shook my hand and called me a worthy foe. Nobody's ever called me a foe.\"" },
    { when: F("pla2_mikoto-marit"), say: "mikoto", text: "\"Rowan! You saw me after the middle one, with Marit. She's let go of my shoulders now. She called me a worthy foe on the way out. Nobody's ever called me a foe.\"" },
    LEARN("mikoto_x_placement_r2", "marit_x_placement", "marit_habit"),
    FEEL("mikoto", "marit", 1, "She called him a worthy foe after he beat her"),
    { say: "mikoto", text: "\"I lost the other two. The first to Eloise, who had the time painted on her hand, and the last to Gideon Pryce, who was very polite about it. That made it worse. No, better. I'm not sure.\"" },
    LEARN("mikoto_x_placement", "mikoto_x_placement_r1"),
    { when: KN("mikoto_x_fears_real_table"), say: "mikoto", text: "\"And it was a *real table*. With people round it. The thing at the top of my list. I did it three times, and I didn't laugh once while I was playing. Only in between. In between doesn't count.\"" },
    { when: NOT(KN("mikoto_x_fears_real_table")), say: "mikoto", text: "\"It's funny. I laugh at everything, but I didn't laugh once at the table. Only in between. At the table I know where all the edges are.\"" },
    LEARN("mikoto_x_calm_at_table"),
    { when: W3, say: "mikoto", text: (s) => "\"And you went " + P(s).rec + "! I heard Cas tell the fountain. Unbeaten! That's on the nice list. Your page, I mean. You've got a page.\"" },
    { when: W2, say: "mikoto", text: (s) => "\"And you went " + P(s).rec + "! I heard Cas tell the fountain. That's on the nice list. Your page, I mean. You've got a page.\"" },
    Object.assign({}, LEARN("mikoto_x_nice_list", "cas_x_tells_fountain"), { when: RW }),
    Object.assign({}, TELL("cas", "rowan_x_placement_record"), { when: RW }),
    { when: W1, say: "mikoto", text: "\"And you went one and two! Same as me! That's a club. That's two of us still walking about.\"" },
    { when: W0, say: "mikoto", text: "\"And you had a hard afternoon, I heard. Sorry. Marit had the same, and she says it's 'a tragedy in three acts', which sounds much better than 'lost'. I'd borrow it.\"" },
    Object.assign({}, LEARN("marit_x_placement"), { when: W0 }),
    TELL("mikoto", "rowan_x_placement_record"),
    { when: NOT(KN("mikoto_x_private_line")), say: "mikoto", text: "\"I've moved in, too. Room 101, with Eberhart. My bag is on my side of the room. There's a side. I decided there's a side; it's kinder to him if there is.\"" },
    { when: KN("mikoto_x_private_line"), say: "mikoto", text: "\"I've moved in properly now. Room 101. My bag's on my side of the line. He still doesn't know about the line. I think.\"" },
    LEARN("eberhart_x_rooms_with_mikoto", "mikoto_x_private_line"),
    { choice: [
      { text: "\"Calm down, Mikoto. Breathe.\"", steps: [{ say: "rowan", text: "\"Calm down, Mikoto. Breathe.\"" },
        { say: "mikoto", text: "\"I AM calm!\" A helpless giggle, much too high. \"Sorry. Sorry. This is calm. This is what calm looks like on me. Being told makes it go faster.\"" },
        LEARN("mikoto_dislike_1"), AFF("mikoto", -1, "Told him to calm down")] },
      { text: "\"Whose gull is that?\"", steps: [{ say: "rowan", text: "\"Whose gull is that?\"" },
        { when: KN("mikoto_x_gull_pemberton"), say: "mikoto", text: "\"Mrs. Pemberton! You've met. She came off the ferry with me and now she seems to think we have a contract.\" A helpless giggle. \"I haven't signed anything. I don't think gulls need you to.\"" },
        { when: AND(F("mikoto_sandwich"), NOT(KN("mikoto_x_gull_pemberton"))), say: "mikoto", text: "\"Mine? I think? You saw, on deck. She took my sandwich, and now she seems to think we have a contract.\" A helpless giggle. \"She's Mrs. Pemberton. I decided while she was eating. I'm not good at names, I'm just *firm* about them.\"" },
        { when: AND(NF("mikoto_sandwich"), NOT(KN("mikoto_x_gull_pemberton"))), say: "mikoto", text: "\"Mine? I think? She followed me off the ferry. She took my sandwich on deck and now she seems to think we have a contract.\" A helpless giggle. \"She's Mrs. Pemberton. I decided while she was eating. I'm not good at names, I'm just *firm* about them.\"" },
        { say: "mikoto", text: "\"She sat on the dome roof the whole afternoon. Every time I came out she was there. It's silly, but it helped. Somebody was waiting for me who didn't care how I'd done.\"" },
        LEARN("mikoto_x_gull_pemberton"), AFF("mikoto", 1, "Asked about the gull"), NOTE("mikoto", "The gull that took his sandwich on the ferry has followed him ever since. He calls her Mrs. Pemberton.")] },
      { text: "\"A worthy foe. Marit's right.\"", steps: [{ say: "rowan", text: "\"A worthy foe. Marit's right.\"" }, { say: "mikoto", text: "\"Oh, don't. I'll laugh.\" He laughs. \"There. Sorry. It's on the nice list now, so I'll have to read it every night.\"" },
        { when: NOT(KN("mikoto_x_nice_list")), say: "mikoto", text: "\"The nice list is the back of the notebook. The front is everything that might go wrong. Today the front had nineteen things and only four happened. That's the best day I've had in ages.\"" },
        { when: KN("mikoto_x_nice_list"), say: "mikoto", text: "\"And the front of the book had nineteen things today, and only four happened. That's the best day I've had in ages.\"" },
        LEARN("mikoto_x_nice_list", "mikoto_3", "mikoto_2"), AFF("mikoto", 2, "Called him a worthy foe"), { flag: "talk_mikoto_list" },
        { choice: [
          { text: "\"Nineteen? You should stop writing them down. Then they can't come true.\"", steps: [{ say: "rowan", text: "\"Nineteen? You should stop writing them down. Then they can't come true.\"" }, { say: "mikoto", text: "\"Oh.\" He holds the notebook a little closer. \"No, it's — if they're written down, they're in there and not in here.\" He taps his temple. The giggle comes a beat too late. \"Sorry. It's a system.\"" }, AFF("mikoto", -1, "Told me to stop writing them")] },
          { text: "\"Four out of nineteen. That's a good ratio.\"", steps: [{ say: "rowan", text: "\"Four out of nineteen. That's a good ratio.\"" }, { say: "mikoto", text: "\"It is! I'm going to tell Ebi. He likes ratios. He'll pretend he doesn't.\"" }] }] }] },
      { text: "\"So. Have you thought of a name for me yet?\"", when: AND(F("mikoto_owed_nickname"), NF("mikoto_rowrow")), steps: [{ say: "rowan", text: "\"So. Have you thought of a name for me yet?\"" },
        { say: "mikoto", text: "\"I have!\" Instantly, then horrified. \"I mean, I might have. Between rounds. I was very nervous, and it came out.\" He covers the page with both hands. \"It's 'Row-Row'. You can say no. Most people say no.\"" },
        { choice: [
          { text: "\"Row-Row. I'll take it.\"", steps: [{ say: "rowan", text: "\"Row-Row. I'll take it.\"" }, { say: "mikoto", text: "\"You'll — oh.\" The hand goes to his mouth, too late to stop the smile. \"Oh, it's even better out loud. I'll use it sparingly. Like a good candle.\"" }, { flag: "mikoto_rowrow" }, LEARN("mikoto_habit", "mikoto_1"), AFF("mikoto", 2, "Took the nickname")] },
          { text: "\"Maybe just Rowan.\"", steps: [{ say: "rowan", text: "\"Maybe just Rowan.\"" }, { say: "mikoto", text: "\"Just Rowan. Yes. That's fine. That's a good name, it's yours already.\" He crosses something out very carefully, so that it can still be read. \"I'll keep it. In case.\"" }, LEARN("mikoto_1")] }] }] },
      { text: "\"Did the side of the room go down well?\"", steps: [{ say: "rowan", text: "\"Did the side of the room go down well?\"" }, { say: "mikoto", text: "\"He hasn't said anything. He squared my bag. Not on purpose, I think. His hands just did it on the way past.\"" }, { say: "mikoto", text: "\"He made his bed with corners like a letter. I'm going to try that. I'm going to fail at it, but I'm going to try.\"" }, LEARN("eberhart_x_squares_things"), AFF("mikoto", 1, "Asked about the room"),
        { choice: [
          { text: "\"Hospital corners. I'll show you, if you like.\"", steps: [{ say: "rowan", text: "\"Hospital corners. I'll show you, if you like.\"" }, { say: "mikoto", text: "\"You know them? Of course you do. Tomorrow? Before he sees?\"" }] },
          { text: "\"If it's that tidy in there, you could ask for a different room. You'd have more space.\"", steps: [{ say: "rowan", text: "\"If it's that tidy in there, you could ask for a different room. You'd have more space.\"" }, { say: "mikoto", text: "\"A different —\" The giggle comes out wrong, thin. \"No. No, it's a good room. I'd rather not be the one who — no. It's fine.\"" }, { text: "He squares the corner of his notebook against his knee, exactly the way Eberhart would." }, AFF("mikoto", -1, "Said I could change rooms")] }] }] }] },
    ...CLOSE("mikoto", "post_placement", { again: AGAIN1("mikoto", "\"Mrs. Pemberton's still here. I haven't decided which side of the line she sleeps on.\"", "\"Sorry! Hi. I was reading the nice list again. You're still on it.\"") })
  ]
});

scene("talk_mikoto_evening1", {
  steps: [
    ...OPEN("mikoto", "evening1", [
      { text: (s) => MT("mikoto")(s) ? "Mikoto sits on the bottom step of Rare Hall in the dusk with a mug of milk tea held in both hands, as if it were the last warm thing on the island." : "A thin boy in round glasses sits on the bottom step of Rare Hall in the dusk with a mug of milk tea held in both hands, as if it were the last warm thing on the island." },
      LEARN("mikoto_like_6")]),
    { say: "mikoto", text: "\"Ebi says he goes to bed at a quarter past ten. Exactly a quarter past. He told me at four o'clock, so I could plan. So I'm going to sit out here till half past, so the light's off when I go in and he can't see me being awake.\"" },
    LEARN("mikoto_x_waits_lights_out", "eberhart_x_rooms_with_mikoto", "mikoto_1"),
    { say: "mikoto", text: "\"Sorry. Eberhart. I'm not supposed to say Ebi. It keeps getting out. I've started putting a coin in a cup every time.\" A giggle, then horror. \"It's his cup.\"" },
    LEARN("eberhart_6", "mikoto_x_coin_cup"),
    { say: "mikoto", text: "\"Dinner here has a carpet. And soup in a silver thing with a lid. I talked all through it. Ebi didn't mind the soup.\"" },
    { when: SUPPED, say: "mikoto", text: "\"You ate at Mama's, didn't you? You smell of onions. Nice onions! Sorry. Was it good? I bet it was a lot of elbows.\"" },
    { say: "mikoto", text: "\"Tomorrow they put us on the board at a quarter to eight. I've got a list of what could go wrong. It's mostly me not finding myself. Jun-ho says he's made an index. I'm not going to use it. I want to look.\"" },
    LEARN("mikoto_3"),
    { choice: [
      { text: "\"Does he know about the cup?\"", steps: [{ say: "rowan", text: "\"Does he know about the cup?\"" }, { say: "mikoto", text: "\"No! Yes? He drank from it at dinner and found eleven coins and looked at me for four seconds. Then he put them all back. All eleven.\"" }, { say: "mikoto", text: "He holds the mug very tightly. \"That's a kind thing, isn't it? It's going on the list.\"" }, LEARN("eberhart_x_coins_back"), FEEL("mikoto", "eberhart", 1, "Eberhart quietly put back the eleven coins"), AFF("mikoto", 1, "Listened to the cup story"), NOTE("mikoto", "Puts a coin in a cup every time he calls Eberhart \"Ebi\". Eberhart found eleven and put them all back.")] },
      { text: "\"I'll look for you on the board tomorrow. Two of us looking.\"", steps: [{ say: "rowan", text: "\"I'll look for you on the board tomorrow. Two of us looking.\"" }, { say: "mikoto", text: "\"Would you? Oh. Then I can cross out number one.\" He does, at once, with a ruler. \"I've never crossed one out the night before. That's new. That's going in both ends of the book.\"" }, AFF("mikoto", 2, "Offered to look for him on the board")] },
      { text: "\"Call him Ebi. He'll live.\"", steps: [{ say: "rowan", text: "\"Call him Ebi. He'll live.\"" }, { say: "mikoto", text: "\"He asked me not to. Very politely. That's the worst kind of asking; you can't argue with polite.\" A small, guilty smile. \"I'll try for a whole day. Tomorrow. Probably Thursday.\"" }] },
      { text: "Do his giggle back at him.", steps: [{ text: "You do the giggle back at him, high and helpless. It is a fair impression. That is the trouble with it." },
        { say: "mikoto", text: "\"Oh.\" His own giggle stops dead. \"Is that — is that what it sounds like?\" He holds the mug very tightly. \"Sorry. I'll try not to.\"" },
        LEARN("mikoto_dislike_3"), AFF("mikoto", -2, "Imitated him")] }] },
    ...CLOSE("mikoto", "evening1", { again: AGAIN1("mikoto", { w: (s) => s.minutes < 1335, t: "\"His light's still on. I can see it if I lean. I'm not leaning.\" He leans. \"Still on.\"" }, { w: (s) => s.minutes >= 1335 && s.minutes < 1350, t: "\"It's out! Exactly a quarter past, like he said. I'll go in at the half. Good night, sorry, good night.\"" }, { w: (s) => s.minutes >= 1350, t: "\"The light's off. I'm going in on tiptoe. He'll hear me anyway, I expect. He looks like somebody who hears everything. Good night!\"" }) })
  ]
});

scene("talk_mikoto_day2", {
  steps: [
    ...OPEN("mikoto", "day2", [
      { when: BOARD, text: (s) => MT("mikoto")(s) ? "Mikoto is at the back of the crowd by the board, standing on tiptoe, then apologizing to the person in front of him for standing on tiptoe." : "A thin boy in round glasses is at the back of the crowd by the board, standing on tiptoe, then apologizing to the person in front of him for standing on tiptoe." }]),
    { say: "mikoto", text: "\"I found myself! It took nine minutes. Jun-ho says his index would have made it forty seconds. I said I liked the nine; I was looking at everybody else on the way.\"" },
    { when: BEF(9), say: "mikoto", text: "\"Orientation's at nine. I've been to the Lecture Hall twice already to check it's there. It's there. It's big. There's a hologram table in the pit the size of a boat.\"" },
    { when: AFT(9), say: "mikoto", text: "\"Orientation took the whole morning. Nine pages of notes and one page of worries. Classes start tomorrow, first bell at twenty to nine. I've set two alarms and asked Mrs. Pemberton.\"" },
    Object.assign({}, LEARN("mikoto_3"), { when: AFT(9) }),
    { choice: [
      { text: "\"Want to walk over together?\"", when: BEF(9), steps: [{ say: "rowan", text: "\"Want to walk over together?\"" }, { say: "mikoto", text: "\"Yes! Yes. Please. Sorry, I said yes three times. One of them was for Mrs. Pemberton.\"" }, AFF("mikoto", 2, "Offered to walk to Orientation with him")] },
      { text: "\"Actually, I'll go on ahead. You'll only make us late.\"", when: BEF(9), steps: [{ say: "rowan", text: "\"Actually, I'll go on ahead. You'll only make us late.\"" },
        { say: "mikoto", text: "\"Oh! Yes. No. Of course.\" Very bright and very fast. \"Go! I'll be right behind. A bit behind. Behind.\"" },
        { text: "When you look back from the corner he is still at the board, counting the distance." },
        LEARN("mikoto_dislike_6"), AFF("mikoto", -1, "Left him behind")] },
      { text: "\"Did you find me on it too?\"", steps: [{ say: "rowan", text: "\"Did you find me on it too?\"" }, { say: "mikoto", text: (s) => "\"Of course! I looked for you second. " + (RW(s) ? "You're up above me. Quite a long way. I waved at your name. Somebody saw me do it." : "You're near me! Neighbors! I waved at your name. Somebody saw me do it.") + "\"" }, AFF("mikoto", 1, "Asked if he had looked"),
        { choice: [
          { text: "\"Who saw?\"", steps: [{ say: "rowan", text: "\"Who saw?\"" }, { say: "mikoto", text: "\"A third-year. She waved back! At my name, not at me. I think. It still counts.\"" }] },
          { text: "Do his little wave back at the board.", steps: [{ text: "You do the wave — the small, fluttering one — at your own name." }, { say: "mikoto", text: "\"Is that — is that what it looks like?\" He laughs, high and quick, and puts his hand in his pocket." }, { text: "It stays there for the rest of the conversation." }, LEARN("mikoto_dislike_3"), AFF("mikoto", -1, "Did my wave")] }] }] },
      { text: "\"Nine minutes isn't bad.\"", steps: [{ say: "rowan", text: "\"Nine minutes isn't bad.\"" }, { say: "mikoto", text: "\"It isn't, is it? Ebi found himself in one. He didn't even look pleased. He looked like a man reading a bus timetable.\"" }, AFF("mikoto", 1, "Liked his nine minutes"),
        { choice: [
          { text: "\"Next time I'll find you first. Save you the nine minutes.\"", steps: [{ say: "rowan", text: "\"Next time I'll find you first. Save you the nine minutes.\"" }, { say: "mikoto", text: "\"Oh. Thank you.\" A small pause. \"I liked the nine, though. I was finding everybody else on the way.\"" }, { text: "He smiles anyway. It is a slightly smaller one." }, AFF("mikoto", -1, "Offered to find me first")] },
          { text: "\"Maybe that's what pleased looks like on him.\"", steps: [{ say: "rowan", text: "\"Maybe that's what pleased looks like on him.\"" }, { say: "mikoto", text: "\"Oh! Maybe. I'm going to write that down. Ebi's face, with a key.\"" }] }] }] }] },
    ...CLOSE("mikoto", "day2", { lines: ["\"Sorry! Hi! Still on the board. I checked again.\""] })
  ]
});

// Ortsfassungen (99-talk-route.js): die Grundfassung oben spielt am Board auf dem Quad (abends auch dort); das Design Lab (Werkstätten
// der Rare-Tour), die Stufen am Tor mit Mrs. Pemberton und die Lobby am späten Abend haben je ein eigenes Gespräch
STORY.talkHome.mikoto_day2 = ["quad"];
scene("talk_mikoto_day2@design_lab", {
  steps: [
    ...OPEN("mikoto", "day2@design_lab", [
      { text: (s) => MT("mikoto")(s) ? "In the Design Lab, Mikoto has his nose very nearly against the glass of a humming machine, watching a sheet of card stock feed slowly through it, while the rest of the Rare Hall tour drifts on without him." : "In the Design Lab, a thin boy in round glasses has his nose very nearly against the glass of a humming machine, watching a sheet of card stock feed slowly through it, while the rest of the Rare Hall tour drifts on without him." }]),
    { say: "mikoto", text: "\"It prints proofs! Of cards! A third-year let me watch. They come out warm, like toast. Sorry. I touched one. She said I could. I think.\"" },
    { say: "mikoto", text: "\"Pilar said ten minutes in here. I've used nine on this one table. I'm going to use the tenth on it too. I've decided. I'm firm about it.\"" },
    { choice: [
      { text: "\"Your tour's leaving! Go, go, you'll lose them!\"", steps: [{ say: "rowan", text: "\"Your tour's leaving! Go, go, you'll lose them!\"" },
        { say: "mikoto", text: "\"What? Oh! Sorry! Yes!\" He backs into a stool, apologizes to the stool, and runs." },
        { text: "Through the window you see Pilar's group standing exactly where it was, with him at the back of it, out of breath, looking at the Design Lab door as if it had been taken away from him." },
        AFF("mikoto", -1, "Hurried me away from the machine")] },
      { text: "\"What's the machine actually for?\"", steps: [{ say: "rowan", text: "\"What's the machine actually for?\"" }, { say: "mikoto", text: "\"Proofs. Test cards. You print one, play it, hate it, change a number, print it again.\" Reverently: \"It's a machine for being wrong on purpose. I love it.\"" }, AFF("mikoto", 1, "Asked about the machine")] },
      { text: "\"Did you draw anything today?\"", steps: [{ say: "rowan", text: "\"Did you draw anything today?\"" },
        { say: "mikoto", text: "\"Oh! Yes. No. A bit.\" From his sleeve comes a folded square of paper: a gull, in pencil, very cross, mid-landing. \"It hasn't got a name. Or rules. It's just him, being heavy.\"" },
        { text: "He watches your face while you look at it, and then, apparently satisfied, folds it away again very carefully." },
        AFF("mikoto", 2, "Asked to see my drawing"), NOTE("mikoto", "Draws card ideas in pencil on folded paper. His first one on the island is a cross gull, landing, with no name or rules yet.")] }] },
    ...CLOSE("mikoto", "day2@design_lab", { lines: ["\"Still nine minutes. Sorry. Ten. It's warm, the card. I keep saying that.\""] })
  ]
});
scene("talk_mikoto_day2@main_gate", {
  steps: [
    ...OPEN("mikoto", "day2@main_gate", [
      { text: (s) => MT("mikoto")(s) ? "On the steps of the Rare Hall, just inside the main gate, Mikoto sits hugging his knees. One step below him, a large gull sits in very much the same position." : "On the steps of the Rare Hall, just inside the main gate, a thin boy in round glasses sits hugging his knees. One step below him, a large gull sits in very much the same position." }]),
    { say: "mikoto", text: "\"Mrs. Pemberton! Sorry. That's her. She's been on that step since lunch. Or I have. We're not sure who came first.\"" },
    { say: "mikoto", text: (s) => (MT("eberhart")(s) ? "\"Ebi's in the gym. Sorry. Eberhart. That's a coin." : "\"My roommate's in the gym. He hits a bag in there, on purpose.") + " I'm keeping the steps warm for when he comes back and walks straight past them.\"" },
    { choice: [
      { text: "Sit down on the step beside him.", steps: [{ text: "He shuffles up to make room, then shuffles again in case it wasn't enough. Mrs. Pemberton gives you a long, judicial look, and allows it." },
        { say: "mikoto", text: "\"Oh. That's nice. This is nice.\" A small, quick laugh. \"Sorry. I narrate when I'm happy. Ignore me. Don't ignore me.\"" },
        AFF("mikoto", 2, "Sat on the step with me"), NOTE("mikoto", "Sits on the Rare Hall steps in the afternoons, with Mrs. Pemberton the gull one step below him.")] },
      { text: "\"Want me to shoo her off, so you've got the step to yourself?\"", steps: [{ say: "rowan", text: "\"Want me to shoo her off, so you've got the step to yourself?\"" }, { say: "mikoto", text: "\"Oh! No — sorry — she was here first. Probably. We're not sure.\" He puts a hand out, not quite touching the gull, as if to keep her from hearing." }, AFF("mikoto", -1, "Offered to shoo Mrs. Pemberton")] },
      { text: "\"Is she allowed in the hall?\"", steps: [{ say: "rowan", text: "\"Is she allowed in the hall?\"" }, { say: "mikoto", text: (s) => "\"No! It's in the house rules. She hasn't read them.\" Worried: \"" + (MT("noor")(s) ? "Noor" : "A girl from our hall with a very big rulebook") + " offered to read them to her. Mrs. Pemberton bit the book. Only a little.\"" }, AFF("mikoto", 1, "Asked about Mrs. Pemberton")] }] },
    ...CLOSE("mikoto", "day2@main_gate", { lines: ["\"Still here! Both of us. She's asleep, I think. One eye is doing something.\""] })
  ]
});
scene("talk_mikoto_day2@rare_lobby", {
  steps: [
    ...OPEN("mikoto", "day2@rare_lobby", [
      { text: (s) => MT("mikoto")(s) ? "In the Rare Hall lobby, Mikoto sits on the bottom stair with a mug held in both hands and a second cup on the step beside him, which clinks whenever he shifts." : "In the Rare Hall lobby, a thin boy in round glasses sits on the bottom stair with a mug held in both hands and a second cup on the step beside him, which clinks whenever he shifts." }]),
    { say: "mikoto", text: "\"Every time I call my roommate Ebi, I put a coin in a cup. Sorry. Eberhart.\" Clink. \"That's another one.\"" },
    { say: "mikoto", text: "\"Today: fourteen. Yesterday it was eleven. I'm going the wrong way. Jun-ho says I should graph it. I'm not going to graph it.\"" },
    { choice: [
      { text: "\"What happens to the coins?\"", steps: [{ say: "rowan", text: "\"What happens to the coins?\"" }, { say: "mikoto", text: "\"He gives them back. Every time. He doesn't say anything; he just puts them on my desk in a little stack.\" Bewildered: \"I think it's the same coins going round and round.\"" }, AFF("mikoto", 1, "Asked about the coins")] },
      { text: "\"Fourteen's not many, for a whole day.\"", steps: [{ say: "rowan", text: "\"Fourteen's not many, for a whole day.\"" }, { say: "mikoto", text: "\"Isn't it? It isn't, is it!\" He beams at the cup. \"It's only about one an hour, if you don't count the sleeping. That's practically good manners.\"" },
        AFF("mikoto", 2, "Said fourteen is not many"), NOTE("mikoto", "Puts a coin in a cup every time he calls Eberhart \"Ebi\". Fourteen on the second day; Eberhart quietly gives them back.")] },
      { text: "\"Why not just call him Ebi? He'll get used to it.\"", steps: [{ say: "rowan", text: "\"Why not just call him Ebi? He'll get used to it.\"" }, { say: "mikoto", text: "\"Oh — no. No.\" Quick and bright. \"It's his name. All three syllables. He uses every one.\" He drops a coin in the cup anyway, for having said it again." }, AFF("mikoto", -1, "Told me to just call him Ebi")] }] },
    ...CLOSE("mikoto", "day2@rare_lobby", { lines: ["\"Fifteen. Sorry. I said it in my head, and it counted.\""] })
  ]
});

scene("talk_mikoto_classes", {
  steps: [
    ...OPEN("mikoto", "classes"),
    { when: D3, say: "mikoto", text: "\"Lore and History! Professor Ashdown says every card has a story under it, and we're to trust the stories about as far as we can throw the Founder.\" A giggle. \"I don't think it was a joke. I laughed anyway. She looked at me. I've written down 'the look'.\"" },
    Object.assign({}, LEARN("mikoto_2"), { when: D3 }),
    { when: D5, say: "mikoto", text: "\"Card Design! Chuck — sorry, they say just Chuck, it feels rude — took Jun-ho's first card and redesigned it on a napkin in front of everybody. Jun-ho said 'thank you, that's correct' and didn't speak until lunch.\"" },
    Object.assign({}, LEARN("junho_x_napkin_redesign"), { when: D5 }),
    Object.assign({}, WITNESS(["mikoto"], "junho_x_napkin_redesign"), { when: D5 }),
    { say: "mikoto", text: "\"My skeletons are in the lab drawer. They get up again, you see, when they die. Nothing's ever properly finished. I find that very calming.\"" },
    LEARN("mikoto_deck"),
    { when: D3, say: "mikoto", text: "\"And this afternoon it's the Club Fair, on the Quad, from half past two. There's going to be a megaphone. I'm going to stand next to someone tall.\"" },
    { when: D5, say: "mikoto", text: "\"And tonight's the bonfire! On your beach! All the dorms. There's a shell you hold at nine and say something true. I've been practicing true things all week.\"" },
    { choice: [
      { text: "Read the top of his worry list out loud.", steps: [{ text: "The notebook is open at the front, the worry end. You read the first line aloud before you think about it." },
        { say: "mikoto", text: "\"Don't —\" The notebook shuts so fast it claps. \"Please. Please don't read them out. If you say them out loud they might hear.\" A giggle that tips, for a moment, very near tears. \"Sorry. That's silly. Sorry.\"" },
        LEARN("mikoto_dislike_4"), AFF("mikoto", -2, "Read his list aloud")] },
      { text: "\"Can I see them?\"", steps: [{ say: "rowan", text: "\"Can I see them?\"" }, { say: "mikoto", text: "\"Really? Oh. Oh, okay.\" He opens the notebook to a page of very small skeletons, each one labeled. \"That's Bonesy. That's Professor Bonesy. That's Bonesy's cousin, who's a bit of a disappointment.\"" }, LEARN("mikoto_10"), AFF("mikoto", 2, "Asked to see his skeletons"), NOTE("mikoto", "Draws his own skeleton cards and names every one: Bonesy, Professor Bonesy, Bonesy's disappointing cousin."),
        { choice: [
          { text: "\"Which one's your favorite?\"", steps: [{ say: "rowan", text: "\"Which one's your favorite?\"" }, { say: "mikoto", text: "\"Bonesy's cousin. He's the only one who looks surprised. I relate to him.\"" }] },
          { text: "\"Can I borrow the notebook tonight? I'd love a proper look.\"", steps: [{ say: "rowan", text: "\"Can I borrow the notebook tonight? I'd love a proper look.\"" }, { say: "mikoto", text: "\"The — tonight?\" Both hands close on it. \"The front's the other end. The worry end. It doesn't go out overnight.\" A giggle, too quick. \"Sorry. It's a rule. I made it just now.\"" }, AFF("mikoto", -1, "Asked to borrow the notebook")] }] }] },
      { text: "\"You laughed at a professor?\"", when: D3, steps: [{ say: "rowan", text: "\"You laughed at a professor?\"" }, { say: "mikoto", text: "\"I didn't mean to! It comes out when I'm frightened, and she's very frightening, in a nice way. In a field-vest way.\"" }, LEARN("mikoto_2")] },
      { text: "\"How's Jun-ho now?\"", when: D5, steps: [{ say: "rowan", text: "\"How's Jun-ho now?\"" }, { say: "mikoto", text: "\"He's speaking again! He said 'good afternoon' to me at lunch with a full stop at the end. Teobalt says that's a good sign. Teobalt keeps notes on it.\"" },
        { choice: [
          { text: "\"He'll be fine. He just needs to stop taking everything so seriously.\"", steps: [{ say: "rowan", text: "\"He'll be fine. He just needs to stop taking everything so seriously.\"" }, { say: "mikoto", text: "\"Oh, but —\" He looks at his notebook, then at you. \"I think that's how he holds on to things. Like a list.\" Very quietly: \"I take everything seriously too.\"" }, AFF("mikoto", -1, "Said Jun-ho takes things too seriously")] },
          { text: "\"Good. Tell him I said hello.\"", steps: [{ say: "rowan", text: "\"Good. Tell him I said hello.\"" }, { say: "mikoto", text: "\"With a full stop? I'll do the full stop. He'll like that.\"" }] }] }] },
      { text: "\"Stand next to me at the fair. I'm tall enough.\"", when: D3, steps: [{ say: "rowan", text: "\"Stand next to me at the fair. I'm tall enough.\"" }, { say: "mikoto", text: "\"Are you? You are. Okay. Half past two. Next to you. I'll write it on my hand like Eloise.\"" }, AFF("mikoto", 1, "Offered to stand next to him at the fair")] }] },
    ...CLOSE("mikoto", "classes", { desc: true, lines: ["\"Sorry! I'm late for nothing. I've just got the habit.\"", { w: KN("mikoto_10"), t: "\"Bonesy says hello. Sorry. I say hello. Bonesy can't talk; he's a card.\"" }] })
  ]
});

scene("talk_mikoto_club_fair", {
  steps: [
    ...OPEN("mikoto", "club_fair", [
      { when: FAIR, text: (s) => MT("mikoto")(s) ? "Mikoto stands exactly between the gardening club and the swim squad, clutching a pen, with a sign-up sheet pointing at him from each direction." : "A thin boy in round glasses stands exactly between the gardening club and the swim squad, clutching a pen, with a sign-up sheet pointing at him from each direction." }]),
    { say: "mikoto", text: "\"I signed six sheets. Then I crossed out four, because I can't do six things well. I can barely do one. Ebi said it was the first sensible thing anybody had done all afternoon.\"" },
    LEARN("mikoto_x_two_clubs"),
    { say: "mikoto", text: "\"I kept the Design Guild and the gardening club. The swim squad shouted at me very kindly. Sunny said 'no dramas, come on Wednesday'. I might. I won't. I might.\"" },
    { say: "mikoto", text: (s) => "\"At the gardening table " + ((s.flags || {})["met_trixie"] ? "Trixie" : "there was a girl in a striped shirt who") + " was asking about bees, and she laughed at something I said. On purpose, I think. With me, not at me.\"" },
    { choice: [
      { text: "\"Gardening? You?\"", steps: [{ say: "rowan", text: "\"Gardening? You?\"" }, { say: "mikoto", text: "\"I know. Plants are terrifying. They just sit there, deciding things.\" A giggle. \"But the beds need labels, and somebody has to name all the bee families, and I'm good at names. Everybody says so. Well. Two people.\"" }, LEARN("mikoto_x_two_clubs", "mikoto_10"), NOTE("mikoto", "Kept two clubs from the Club Fair: the Design Guild and, unexpectedly, the gardening club, after somebody there laughed with him about bees."),
        { choice: [
          { text: "\"Bee families need names. You're the right person.\"", steps: [{ say: "rowan", text: "\"Bee families need names. You're the right person.\"" }, { say: "mikoto", text: "\"I am! I've got a list. Of course I've got a list.\"" }] },
          { text: "\"Wait — Trixie was at the gardening table. Is that why?\"", when: F("met_trixie"), steps: [{ say: "rowan", text: "\"Wait — Trixie was at the gardening table. Is that why?\"" }, { say: "mikoto", text: "\"What? No! I —\" He has gone pink to the ears, and the giggle comes out in three pieces. \"It's the bees. It's mostly the bees.\"" }, { text: "He does not quite look at you for the rest of the minute." }, AFF("mikoto", -1, "Teased me about the girl")] },
          { text: "\"Wait — the girl in the striped shirt was at the gardening table. Is that why?\"", when: NF("met_trixie"), steps: [{ say: "rowan", text: "\"Wait — the girl in the striped shirt was at the gardening table. Is that why?\"" }, { say: "mikoto", text: "\"What? No! I —\" He has gone pink to the ears, and the giggle comes out in three pieces. \"It's the bees. It's mostly the bees.\"" }, { text: "He does not quite look at you for the rest of the minute." }, AFF("mikoto", -1, "Teased me about the girl")] }] }] },
      { text: "\"Which stand was the loudest?\"", steps: [{ say: "rowan", text: "\"Which stand was the loudest?\"" }, { say: "mikoto", text: "\"The theater! Marit stood on a suitcase and said *BEHOLD* at everybody. And a girl with a megaphone, until Teobalt took it away. He gave her a receipt. She was so surprised she said thank you.\"" }] },
      { text: "\"Two clubs is a good choice.\"", steps: [{ say: "rowan", text: "\"Two clubs is a good choice.\"" }, { say: "mikoto", text: "\"Is it? Thank you. I'll put 'good choice' on the list, with your name. You've got quite a lot of line on that page now.\"" }, LEARN("mikoto_x_nice_list"), AFF("mikoto", 1, "Said two was a good choice")] }] },
    ...CLOSE("mikoto", "club_fair", { desc: true, lines: ["\"Two sheets. Still two. I keep checking they haven't turned back into six.\""] })
  ]
});

scene("talk_mikoto_bonfire", {
  steps: [
    D6AGAIN("mikoto"),
    ...OPEN("mikoto", "bonfire", [
      { when: D5, text: (s) => MT("mikoto")(s) ? "Mikoto sits on a driftwood log at the edge of the firelight, holding a marshmallow on a stick at the exact distance from the flames that he has read about." : "A thin boy in round glasses sits on a driftwood log at the edge of the firelight, holding a marshmallow on a stick at the exact distance from the flames that he has read about." }]),
    { when: D5, say: "mikoto", text: "\"Everybody's here! All the dorms! Sunny came out of the sea and stood by the fire steaming. Cas is commentating the marshmallows, and mine's in the lead.\"" },
    Object.assign({}, LEARN("cas_1"), { when: D5 }),
    { when: AND(D5, BF_SHELL), say: "mikoto", text: "\"I held the shell! I said a true thing about the ferry. It was a small one. There was a truer one, and I had it all ready, and I passed the shell on instead.\"" },
    { when: AND(D5, NOT(BF_SHELL)), say: "mikoto", text: "\"Firelight duels at a quarter past eight, Teobalt says, and the talking shell at nine. You hold it and say something true. I've got a true thing about the ferry. It's a small one. And a truer one I'm not going to say.\"" },
    { when: D5, choice: [
      { text: "\"Tell me the truer one.\"", steps: [{ say: "rowan", text: "\"Tell me the truer one.\"" }, { when: NOT(BF_SHELL), say: "mikoto", text: "\"Later! After the shell. If I've still got the nerve. I've only got one nerve, and it's being used for the marshmallow.\"" },
        { when: BF_SHELL, say: "mikoto", text: "\"Not tonight! I've only got one nerve, and the ferry used it.\"" }] },
      { text: "\"I'll be listening when it's your turn.\"", when: NOT(BF_SHELL), steps: [{ say: "rowan", text: "\"I'll be listening when it's your turn.\"" }, { say: "mikoto", text: "\"Will you? Then I'll look at you and not at everybody. That's a trick. I read it. I've never had anyone to do it with.\"" }, AFF("mikoto", 1, "Promised to listen")] },
      { text: "Lean in behind him and shout \"BOO!\"", steps: [{ text: "You lean in behind him and shout it. The marshmallow goes into the fire, stick and all." },
        { text: "He makes a small sound, and then a giggle comes out, bright and wrong." },
  { say: "mikoto", text: "\"Sorry! Sorry. That was — I'm fine. I'm fine.\"" },
        { text: "He isn't. His hands take a long time to stop." },
        LEARN("mikoto_dislike_2"), AFF("mikoto", -2, "Made him jump")] },
      { text: "Toast a marshmallow next to him.", steps: [{ text: "You find a stick. He shows you, very seriously, the correct distance. Yours catches fire at once. He laughs, and for once he does not apologize for it." }, AFF("mikoto", 1, "Sat with him at the fire")] }] },
    { when: D6, say: "mikoto", text: "\"The fire! Were you there? I held the shell. I said the ferry thing. Not the truer thing. Nathan's story was forty minutes long and about a goat, and nobody stopped him, and that was the nicest part.\"" },
    { when: D6, say: "mikoto", text: "\"And today's the town! Carts from the gate on the hour till twelve. Jun-ho says there's a shop that sells only sleeves. I've made a list for it. The list has one thing on it. It's sleeves.\"" },
    { when: D6, choice: [
      { text: "\"I was there. Your ferry story was good.\"", when: F("bf_shell_done"), steps: [{ say: "rowan", text: "\"I was there. Your ferry story was good.\"" }, { say: "mikoto", text: "\"You heard it? Oh no. Oh, good. Both.\"" }, AFF("mikoto", 1, "Liked his story at the fire")] },
      { text: "\"I was there. That was a good fire.\"", when: AND(F("bf_attended"), NF("bf_shell_done")), steps: [{ say: "rowan", text: "\"I was there. That was a good fire.\"" }, { say: "mikoto", text: "\"It was the best one! I've only been to one. It's still the best one. They do it every Friday, and I've already decided where I'm sitting.\"" }] },
      { text: "\"I missed it. Was it a good night?\"", when: NF("bf_attended"), steps: [{ say: "rowan", text: "\"I missed it. Was it a good night?\"" }, { say: "mikoto", text: "\"The best! Cas didn't commentate the goat. Rafa fed everybody twice. Marit came down the dune with a lantern like the end of a play. Next Friday there's another one. They do it every Friday. Come to that one!\"" }] },
      { text: "\"What was the truer thing? The one you didn't say.\"", steps: [{ say: "rowan", text: "\"What was the truer thing? The one you didn't say.\"" }, { say: "mikoto", text: "\"I left it out on purpose!\" A giggle, and then, very fast: \"It's that I like it here. That's all. It's so small it sounds like nothing. I've never been able to say it about anywhere.\"" }, LEARN("mikoto_x_likes_it_here"), AFF("mikoto", 2, "Asked, and listened"), NOTE("mikoto", "The true thing he did not say at the bonfire: he likes it here, which he has never been able to say about anywhere.")] }] },
    ...CLOSE("mikoto", "bonfire", { desc: true, lines: [{ w: D5, t: "\"Still the right distance. Still not on fire. Sorry. I'm very proud.\"" }] })
  ]
});

scene("talk_mikoto_town", {
  steps: [
    ...OPEN("mikoto", "town", [
      { when: NM, text: (s) => MT("mikoto")(s) ? "At the Night Market Mikoto holds a paper cone of something sugared and bright, keeping his back very carefully between it and the gull on the roof of the stall." : "At the Night Market a thin boy in round glasses holds a paper cone of something sugared and bright, keeping his back very carefully between it and the gull on the roof of the stall." }]),
    { say: "mikoto", text: "\"Port Mulligan! There's a shop that sells only sleeves. *Only sleeves!* Jun-ho went in and came out very quiet, like after church.\"" },
    { when: OR(NM, D7), say: "mikoto", text: "\"And at the end of the market a woman reads your deck for five SC. I didn't, I'm not brave, but Marit did, and she came out and said it was 'tragically vague', and she was delighted.\"" },
    Object.assign({}, LEARN("marit_x_deck_reading"), { when: OR(NM, D7) }),
    Object.assign({}, TELL("mikoto", "marit_x_deck_reading"), { when: OR(NM, D7) }),
    { when: AND(D6, NOT(NM)), say: "mikoto", text: "\"The Night Market starts at six, when they put the lanterns up. Teobalt wrote on my hand when I have to come home. I've been holding that hand very still.\"" },
    { when: D7, say: "mikoto", text: "\"And this afternoon it's the beach. Sunny's lifeguarding from two. I'm bringing a towel and a book and a second towel in case.\"" },
    { choice: [
      { text: "\"Did the gull come to town with you?\"", steps: [{ say: "rowan", text: "\"Did the gull come to town with you?\"" }, { say: "mikoto", text: "\"On the cart! On the *roof* of the cart! The driver said 'is that yours?' and I said 'it's complicated'.\" He looks amazed at himself. \"I've never said that about anything.\"" }, LEARN("mikoto_x_gull_pemberton")] },
      { text: "\"Have your deck read. I'll stand next to you.\"", when: NM, steps: [{ say: "rowan", text: "\"Have your deck read. I'll stand next to you.\"" }, { say: "mikoto", text: "\"Would you? No. No. Yes?\" A long, wobbling pause. \"...Next time. It's every second Saturday. Put it on the list for next time. That's two of us on it.\"" }, AFF("mikoto", 1, "Offered to stand next to him")] },
      { text: "\"What did you buy?\"", steps: [{ say: "rowan", text: "\"What did you buy?\"" }, { say: "mikoto", text: "\"Sleeves. Obviously. And a postcard of the volcano, for nobody. I'll find somebody. That's how postcards work, isn't it? You buy them first.\"" },
        { choice: [
          { text: "\"Send it to me. I'll write back.\"", steps: [{ say: "rowan", text: "\"Send it to me. I'll write back.\"" }, { say: "mikoto", text: "\"Really? To your room? That's — that's one avenue away. I'll use a stamp anyway.\"" }] },
          { text: "\"Send it home. Your mom would love a volcano.\"", steps: [{ say: "rowan", text: "\"Send it home. Your mom would love a volcano.\"" }, { say: "mikoto", text: "\"Oh. Yes.\" He looks at the volcano for a while. \"She gets the long letters, on Sundays. This one was for somebody who isn't on the schedule.\"" }, { text: "He puts the postcard away, carefully, as if it had been told off." }, AFF("mikoto", -1, "Said to send it home")] }] }] }] },
    ...CLOSE("mikoto", "town", { desc: true, lines: [{ w: NM, t: "\"The cone's empty. Mrs. Pemberton had the last bit. I didn't let her; she took it. That's different.\"" }] })
  ]
});

scene("talk_mikoto_beach", {
  steps: [
    ...OPEN("mikoto", "beach", [
      { text: (s) => MT("mikoto")(s) ? "Mikoto sits under a borrowed umbrella with his trousers rolled to the knee and his bare feet in the sand, which he regards with deep suspicion." : "A thin boy in round glasses sits under a borrowed umbrella with his trousers rolled to the knee and his bare feet in the sand, which he regards with deep suspicion." }]),
    { say: "mikoto", text: "\"Sunny's lifeguarding. She blew the whistle at me for going in up to my ankles. She said it was 'to get me used to the sound'. I'm used to it. I'm very used to it.\"" },
    { say: "mikoto", text: "\"There's volleyball. I'm keeping score. It's the only job where nobody hits you with the ball. They can. They mostly don't.\"" },
    { choice: [
      { text: "\"Come in up to the knees. I'll go first.\"", steps: [{ say: "rowan", text: "\"Come in up to the knees. I'll go first.\"" }, { say: "mikoto", text: "\"Knees. Okay. Knees. If I laugh, it's the cold.\"" }, { text: "It is the cold, mostly. He laughs the whole way in, and does not apologize once." }, { flag: "talk_mikoto_knees" }, AFF("mikoto", 2, "Took him into the sea, up to the knees"),
        { say: "mikoto", text: "\"Knees! I did knees! Write it down. No — I'll write it down.\"" }, { choice: [
          { text: "\"Next time, waist.\"", steps: [{ say: "rowan", text: "\"Next time, waist.\"" }, { say: "mikoto", text: "\"Next time, waist. Next year, maybe shoulders. Let's not rush shoulders.\"" }] },
          { text: "\"See? There was nothing to worry about.\"", steps: [{ say: "rowan", text: "\"See? There was nothing to worry about.\"" }, { say: "mikoto", text: "\"No. There wasn't.\" The giggle, and then something smaller. \"There usually isn't. That's not how it works, though.\"" }, AFF("mikoto", -1, "Said there was nothing to worry about")] }] }] },
      { text: "\"Who's winning?\"", steps: [{ say: "rowan", text: "\"Who's winning?\"" }, { say: "mikoto", text: "\"Your Baylee, by nine. He doesn't cheer. He looks at the sand where the ball landed as if he hopes it's all right.\"" },
        { choice: [
          { text: "\"You should play the next game. I'll keep score for you.\"", steps: [{ say: "rowan", text: "\"You should play the next game. I'll keep score for you.\"" }, { say: "mikoto", text: "\"Play?\" He holds the scorecard flat against his chest. \"I'd — I planned the scoring. The whole afternoon.\" The giggle, thin. \"Maybe next time. With warning.\"" }, LEARN("mikoto_dislike_5"), AFF("mikoto", -1, "Wanted me to play instead")] },
          { text: "\"Want me to take a turn keeping score?\"", steps: [{ say: "rowan", text: "\"Want me to take a turn keeping score?\"" }, { say: "mikoto", text: "\"No! I mean — yes, later. I like it. Nobody hits the scorer.\"" }] }] }] }] },
    ...CLOSE("mikoto", "beach", { desc: true, lines: [{ w: F("talk_mikoto_knees"), t: "\"Knees. I did knees. It's on the list with a star.\"" }] })
  ]
});

scene("talk_mikoto_week2", {
  steps: [
    ...OPEN("mikoto", "week2"),
    { when: F("mikoto_rowrow"), say: "mikoto", text: "\"Row-Row! Sorry. Hi.\"" },
    Object.assign({}, LEARN("mikoto_habit"), { when: F("mikoto_rowrow") }),
    { when: D8, say: "mikoto", text: "\"The printed sheet! I went down three places and then up five, so I'm up two, which Maggie says is 'statistically a shrug'. Sorry. Magnus. He says I'm not to call him Maggie.\"" },
    { when: (s) => s.day > 8, say: "mikoto", text: "\"I've stopped checking the board every hour. Now it's every two hours. Maggie says that's growth. Sorry. Magnus.\"" },
    LEARN("mikoto_1"),
    { say: "mikoto", text: "\"And I've got a timetable now. Ebi made me one. It's the same as his, but with the five o'clock crossed out and 'Mikoto: seven' written in. He didn't say anything. He just left it on the line.\"" },
    LEARN("eberhart_x_timetable_for_mikoto", "mikoto_like_8"),
    FEEL("mikoto", "eberhart", 1, "Eberhart made him his own timetable"),
    NOTE("mikoto", "Eberhart made him a timetable, copied from his own, with the five o'clock crossed out and \"Mikoto: seven\" written in."),
    { when: (s) => s.day > 9 || (s.day === 9 && s.minutes >= 1230), say: "mikoto", text: "\"The Top Deck's on again on Tuesdays and Fridays, at seven. They did a rules quiz on the first one, and I knew six answers out loud in my room. Ebi said 'correct' to four of them, from his side of the line, without looking up.\"" },
    { when: (s) => s.day < 9 || (s.day === 9 && s.minutes < 1230), say: "mikoto", text: (s) => "\"" + (s.day === 9 ? "Tonight" : "Tomorrow") + " the Top Deck comes back! Live, from the studio. Doors at half past six. I'm going to sit at the back and clap at the right moments. I've been practicing the right moments.\"" },
    { choice: [
      { text: "\"That's a kind thing to do.\"", steps: [{ say: "rowan", text: "\"That's a kind thing to do.\"" }, { say: "mikoto", text: "\"I know! I laughed when I saw it, and then I had to sit down for a bit. It's pinned on my side. Square. He'd want it square.\"" }, AFF("mikoto", 1, "Saw the kindness in it too")] },
      { text: "\"Or he just wants you out of the room by five.\"", steps: [{ say: "rowan", text: "\"Or he just wants you out of the room by five.\"" },
        { say: "mikoto", text: "\"Ha! Yes. Probably.\" The giggle comes, bright and wrong. \"That's — yes. That makes sense.\"" },
        { text: "He looks at the timetable for a long time after that, and folds it smaller." },
        AFF("mikoto", -1, "Said Eberhart wants him gone")] },
      { text: "\"How's the room?\"", steps: [{ say: "rowan", text: "\"How's the room?\"" }, { say: "mikoto", text: "\"Quiet! Mostly! He's up at half past four now and I'm up at seven, and in between I lie very still so I don't count as awake.\"" }] },
      { text: "\"Ebi, though?\"", when: KN("mikoto_x_coin_cup"), steps: [{ say: "rowan", text: "\"Ebi, though?\"" }, { say: "mikoto", text: "\"It slipped out! Eleven coins in the cup this week. That's better than last week. Last week was forty-one.\"" }, LEARN("mikoto_x_coin_cup")] },
      { text: "\"Played anyone good this week?\"", steps: [{ say: "rowan", text: "\"Played anyone good this week?\"" }, { say: "mikoto", text: "\"Everybody's good! That's the trouble. My skeletons kept getting up, and so did theirs, and then it was time for supper.\" A giggle. \"I'm counting it as a draw. Nobody else is.\"" }] }] },
    ...CLOSE("mikoto", "week2", { desc: true, lines: ["\"Seven o'clock. It says so on the card. I'm early. That's new.\""] })
  ]
});

// ───────── Teobalt ─────────
MEETS.teobalt = [
  { say: "teobalt", alias: AL.teobalt, text: "\"Mr. Vance. The one name on the passenger list in ink.\" He clicks his pen and stows it behind his ear. \"Teobalt Fullington, Rare Hall. I had you down already. Now I have you down with a face.\"" },
  LEARN("teobalt_x_pen_click"),
  TELL("teobalt", "rowan_x_wildcard"),
  MET("teobalt", FULL.teobalt)
];
DESC.teobalt = "A boy in a long red coat over a gold jacket, a clipboard held level in front of him like a tray, stops exactly one pace short of you.";
POOL.teobalt = [
  { w: HASE("teobalt"), t: (s) => { const e = NEXTE(s, "teobalt"); return "\"Item: " + e.what + ", " + e.when + ", " + e.where + ".\" He taps the clipboard. \"It's on the rota. Everything is on the rota.\""; } },
  { w: AND(FROM(3), (s) => DOW(s) === 0 || DOW(s) === 3, (s) => s.minutes < 1020), t: (s) => "\"Council session this afternoon, two till five, in the chamber. Open to any student. " + (DOW(s) === 3 ? "Thursdays are petitions and rulings." : "Mondays are the agenda.") + " Nobody comes. That's why it's open.\"" },
  { w: AND(AMB("junho", "lounge"), MT("junho")), t: "\"Jun-ho is in the student lounge until ten, rearranging the board games by complexity. He says it's a kindness. The lounge hasn't been consulted.\"" },
  { w: AND(MORN, WKD, FROM(3)), t: "\"Before the bell, I'm in the library. Third table from the window; it gets the light at a quarter past eight. I've timed it. Item: worth knowing.\"" },
  { w: EVE, t: "\"Evening. The Rare common room has a rota for the kettle. It works. I'm told that's unusual. I'm told that in a tone.\"" },
  { w: F("teobalt_teal_noticed"), t: "\"Still teal.\" He points the pen at you, kindly. \"Teal is a column, not a criticism.\"" },
  // Vertreterwahl (Do Tag 11, Ergebnis Fr Tag 12 um acht; 55d-week2-events.js; OPEN O-047)
  { w: (s) => s.day >= 8 && (s.day < 11 || (s.day === 11 && s.minutes < 960)), t: (s) => "\"Item: somebody nominated me for first-year representative. I suspect Pilar. I filled in a second form to say I was surprised.\" A pause. \"The ballot is " + (s.day === 11 ? "today, in the chamber, until four" : "Thursday, in the chamber") + ". I've made a list instead of a speech. It's mostly the boiler.\"" },
  { w: (s) => (s.day > 12 || (s.day === 12 && s.minutes >= 480)) && s.day <= 19, t: "\"Twenty-four to thirteen.\" He says it as if checking it against the sheet. \"I keep wanting to apologize to Gideon. I've drafted it. It's eleven lines, one per vote.\"" },
  { t: "\"Three things. One: hello. Two: nothing has gone wrong in the last hour. Three: I'm suspicious of two.\"" }
];

scene("talk_teobalt_post_placement", {
  steps: [
    ...OPEN("teobalt", "post_placement", [
      { text: (s) => MT("teobalt")(s) ? "Teobalt stands on the sand behind the bungalow row with his clipboard held level, looking along the back porches with the expression of a customs officer who has decided not to open anything." : "A boy in a long red coat stands on the sand behind the bungalow row with his clipboard held level, looking along the back porches with the expression of a customs officer who has decided not to open anything." }]),
    { say: "teobalt", text: "\"Mr. Vance. I'm not here. Officially I'm taking the air. Unofficially I've been taking the air for forty minutes, and the air has been very informative.\"" },
    { text: "He tilts the clipboard toward you. Three ruled columns, headed in capitals: AS FOUND · PERMITTED? · BY WHOM. The first column is full. The other two are almost empty." },
    { say: "teobalt", text: "\"I'm listing the Commons. Everything that goes on down here, and how much of it the rules know about. So far the rules know about very little of it.\"" },
    LEARN("teobalt_x_bungalow_list"),
    { say: "teobalt", text: (s) => "\"Item: bungalow two, posters on the porch rail. " + (MT("hedda")(s) ? "Miss Njord's" : "Somebody's") + ". None of them carries a council stamp. The council stamps posters. Nobody on this row has been near the stamp. Permitted: no. By whom: nobody.\"" },
    { say: "teobalt", text: (s) => "\"Item: bungalow four. " + (MT("maisie")(s) ? "Miss Voltage" : "A girl with a soldering iron") + " has a workbench on her porch, and it runs off an extension cord. I followed the cord. Under two porches, round a palm, into the laundry. Nobody approved it. It's very well insulated.\"" },
    { say: "teobalt", text: (s) => "\"Item: a card binder open on the step of five, doing business" + (MT("tomi")(s) ? ". Mr. Reyes's prices, in pencil" : ", prices in pencil") + ". Item: in three, somebody has hung a bedsheet from the rafters round one bed. That isn't against any rule. I've written it down anyway. In a softer pencil.\"" },
    LEARN("teobalt_x_bungalow_irregulars", "hedda_3", "maisie_1", "tomi_1", "rana_x_sheet_wall"),
    { say: "teobalt", text: "\"I've written all of it down.\" He clicks the pen and puts it behind his ear. \"And I'm not reporting any of it.\"" },
    { when: (s) => (s.duels || {}).isle_teobalt === "won", say: "teobalt", text: "\"One more item. It should have been the first. This morning, on the island.\" He clicks the pen. \"The sun moves seven and a half degrees in thirty minutes. That's what the sun is for. You won the game; I've moved it into the right column. I apologize for the astronomy.\"" },
    { say: "teobalt", text: (s) => { const g = PL_GAME(s, "teobalt", 2), o = g ? g.opp : "noor"; return "\"My placements, since you'll ask: two and one. I beat Cas on the clock and " + (o === "fiona" ? NM_(s, "fiona", "a girl in black lace") + " on patience" : NM_(s, "noor", "a girl with a rulebook") + " on a technicality she pointed out herself") + ". Then I lost the last to my roommate.\""; } },
    { say: "teobalt", text: "\"Which doesn't count, for the record. Our table had a wobble, my side, the whole game. And his clock ran slow.\"" },
    { say: "teobalt", text: "The pen comes out from behind his ear and goes back. \"He has sent me notes on the game already. Numbered. I'm not reading them. I'm not going to.\"" },
    NOTE("teobalt", "Lost his last placement game to Jun-ho and said it didn't count: a wobbly table on his side, a slow clock. Refused to read Jun-ho's numbered notes on it."),
    LEARN("teobalt_x_placement", "teobalt_x_placement_r1", "junho_x_rooms_with_teobalt", "junho_x_placement", "junho_8"),
    { when: AND(RW, (s) => !(s.scenesDone || {}).isle_teobalt || !s.flags.placement_won), say: "teobalt", text: (s) => "\"And you went " + P(s).rec + ". I had you a line lower in my estimate. I've moved you. No, you may not see the estimate.\"" },
    { when: AND(RW, (s) => !!(s.scenesDone || {}).isle_teobalt && !!s.flags.placement_won), say: "teobalt", text: (s) => "\"And you went " + P(s).rec + ". The estimate has moved again. You know the rule about the estimate.\"" },
    { when: RL, say: "teobalt", text: (s) => "\"You went " + P(s).rec + ". Three games are not a line. I've said so to several people today, and I'll say it to you.\"" },
    TELL("teobalt", "rowan_x_placement_record"),
    { choice: [
      { text: "\"A list of everybody's porches? Bit bossy, isn't it?\"", steps: [{ say: "rowan", text: "\"A list of everybody's porches? Bit bossy, isn't it?\"" },
        { say: "teobalt", text: "\"Bossy.\" He writes nothing down, which is how you know it landed. \"Bossy is telling people what to do. I'm writing down what they've already done.\"" },
        { say: "teobalt", text: "A pause, and then the long apology: \"Forgive me. That came out sharper than it was filed. I've had a long day of being called things, and you weren't to know which.\"" },
        LEARN("teobalt_dislike_3"), AFF("teobalt", -2, "Called him bossy")] },
      { text: "\"Why aren't you reporting it?\"", steps: [{ say: "rowan", text: "\"Why aren't you reporting it?\"" }, { say: "teobalt", text: "\"Because a report is a list that somebody else reads. This is a list that I read.\" He looks along the porches. \"Item: none of it is dangerous. Item: all of it is somebody's. Item: the row works. Not by the rules. By Mama.\"" },
        { say: "teobalt", text: "\"One day somebody will make the first official list of the Commons. I'd like the first list to have been made by somebody who likes the place. The cord, I'll mention to Mama. Gently. Cords turn into fires without asking anybody.\"" },
        AFF("teobalt", 1, "Asked why he would not report it"), NOTE("teobalt", "Keeps a list of the Commons row headed AS FOUND · PERMITTED? · BY WHOM: unstamped posters, a workbench on an unapproved extension cord, a binder doing business on a step. He reports none of it.")] },
      { text: "\"Maisie's bench is perfectly safe, you know. She'd tell you so herself.\"", when: AND(MT("maisie"), KN("maisie_x_talks_to_machines")), steps: [{ say: "rowan", text: "\"Maisie's bench is perfectly safe, you know. She'd tell you so herself.\"" }, { say: "teobalt", text: "\"She would. At length, I expect, and correctly.\" He writes something in the second column, small. \"Permitted: by its own maker. It isn't a category. It's becoming one.\"" }, AFF("teobalt", 1, "Stood up for Maisie's bench")] },
      { text: "\"Hedda will want a stamp now, out of spite.\"", when: AND(MT("hedda"), KN("hedda_4")), steps: [{ say: "rowan", text: "\"Hedda will want a stamp now, out of spite.\"" }, { say: "teobalt", text: "\"Then she'll start a petition against the stamp, and I'll sign it, and rule her margins.\" Very nearly a smile. \"Somebody has to keep her margins straight.\"" }] },
      { text: "\"What's on the list for bungalow seven?\"", steps: [{ say: "rowan", text: "\"What's on the list for bungalow seven?\"" }, { say: "teobalt", text: "\"Seven: nothing yet. You arrived three hours ago.\" He consults the page anyway. \"Mr. Whisper has hung a shirt on the porch light. That's a fire risk and a statement. I've only written down the fire risk.\"" },
        { when: MT("baylee"), say: "teobalt", text: "\"Mr. Halvorsen has already mended your step. Nobody asked him. I've moved the step from orange to violet.\"" },
        TELL("teobalt", "rowan_x_bungalow7"), AFF("teobalt", 1, "Asked about his own bungalow")] },
      { text: "\"Need a hand with the list?\"", steps: [{ say: "rowan", text: "\"Need a hand with the list?\"" }, { say: "teobalt", text: "\"Yes.\" At once; it seems to surprise him. \"Hold the clipboard level while I look. That's the job.\"" },
        { text: "You hold it. He walks the length of the back porches, says nothing aloud, and writes very little. At the end he takes the clipboard back and adds one line at the bottom, in a different color." },
        { say: "teobalt", text: "\"You. Teal. It means I've started worrying about you, which is the first step toward not having to.\"" }, LEARN("teobalt_x_teal", "teobalt_x_color_code"), { flag: "talk_teobalt_row" }, AFF("teobalt", 2, "Offered to help with the list")] },
      { text: "Leave him to his columns.", steps: [{ text: "He nods without looking round. Behind you the pen clicks once, and then, after a pause, once more." }] }] },
    ...CLOSE("teobalt", "post_placement", { again: AGAIN1("teobalt", "\"Item four: a hammock between two palms behind bungalow six. Not mine to report. Very well tied.\"", "\"Still not reporting it. Still writing it down. Those are different jobs.\"") })
  ]
});

scene("talk_teobalt_evening1", {
  steps: [
    ...OPEN("teobalt", "evening1", [
      { text: (s) => MT("teobalt")(s) ? "Teobalt is pacing the Quad corner to corner in the last of the light, the clipboard level, the pen behind his ear, lips moving." : "A boy in a long red coat is pacing the Quad corner to corner in the last of the light, a clipboard held level, a pen behind his ear, lips moving." }]),
    { say: "teobalt", text: "\"Rare Hall dined at half past six. I was done by nineteen minutes to seven, and came out to finish the Quad. A hundred and ninety paces corner to corner, both diagonals now.\"" },
    LEARN("teobalt_x_measures"),
    { say: "teobalt", text: "\"The Commons fed eighteen people tonight off one stove. I could hear it from the road. I'm adding the kitchen to my list. Not because it's broken. Because it isn't, and it ought to be on a list that says so.\"" },
    { when: F("stapler_returned"), say: "teobalt", text: "\"My stapler is on my desk. It has a dent now that it didn't have this morning. I've decided I like the dent. It's a record.\"" },
    { when: F("teobalt_tuba_quest"), say: "teobalt", text: "\"The tuba from the luggage cage is in the porter's lodge. Still unclaimed. I've given it a label of its own: PENDING. If you meet anybody with the shoulders of a tuba player, I'd be obliged.\"" },
    { say: "teobalt", text: "\"Tomorrow, three things. One: the board puts us up at a quarter to eight. Two: Orientation at nine, in the Lecture Hall. Three: tours by dorm from the fountain at eleven. The Commons tour has the longest walk and the shortest guide.\"" },
    { choice: [
      { text: "\"You're going to look after the Commons, aren't you?\"", steps: [{ say: "rowan", text: "\"You're going to look after the Commons, aren't you?\"" }, { say: "teobalt", text: "\"Somebody ought to. It isn't my dorm.\" He clicks the pen. \"That's no reason. I checked. I checked twice.\"" }, LEARN("teobalt_x_looks_after_commons"), AFF("teobalt", 1, "Saw what he meant to do"), NOTE("teobalt", "Means to look after the Commons row although it is not his dorm; he \"checked twice\" that this was no reason not to.")] },
      { text: "\"Our game on Thursday still stands?\"", when: F("teobalt_thursday"), steps: [{ say: "rowan", text: "\"Our game on Thursday still stands?\"" }, { say: "teobalt", text: "\"It has its own line. Thursday, after lessons, a bench with the sun behind me.\" A pause. \"I'll have read your placement games by then. That's not unsporting. It's preparation.\"" }, AFF("teobalt", 1, "Remembered the Thursday game")] },
      { text: "\"Which way is the Commons tour going?\"", steps: [{ say: "rowan", text: "\"Which way is the Commons tour going?\"" }, { say: "teobalt", text: "\"Fountain, store, library, round the arena, the domes, the Terraces, lunch, and then the long way back by the gate. You'll walk two kilometers and see nothing you can eat. Take a roll from Mama's.\"" }] },
      { text: "\"Get some sleep, Teobalt.\"", steps: [{ say: "rowan", text: "\"Get some sleep, Teobalt.\"" }, { say: "teobalt", text: "\"At eleven. It's on the rota.\" A pause. \"Thank you. People don't often say it as if they mean it.\"" }, LEARN("teobalt_like_7"), AFF("teobalt", 1, "Told him to rest, and meant it")] },
      { text: "\"About Thursday. I might not make it. We'll see.\"", when: F("teobalt_thursday"), steps: [{ say: "rowan", text: "\"About Thursday. I might not make it. We'll see.\"" },
        { say: "teobalt", text: "\"We'll see.\" He writes it down, and you can see it goes in the wrong color. \"I'll keep the line open. Lines are cheap. Keeping them is the whole point of having them.\"" },
        LEARN("teobalt_dislike_2"), AFF("teobalt", -1, "Wavered on a promise")] }] },
    ...CLOSE("teobalt", "evening1", { again: AGAIN1("teobalt", "\"A hundred and ninety. Still. The Quad is very consistent. I approve of the Quad.\"", "\"Quarter to eight. The board. Bring your eyes and leave your nerves; there's no room on the list for nerves.\"") })
  ]
});

scene("talk_teobalt_day2", {
  steps: [
    ...OPEN("teobalt", "day2", [
      { when: BOARD, text: (s) => MT("teobalt")(s) ? "Teobalt stands a little in front of the board with his clipboard, ticking names as they clatter into place, as if the board might otherwise lose some." : "A boy in a long red coat stands a little in front of the board with his clipboard, ticking names as they clatter into place, as if the board might otherwise lose some." }]),
    { say: "teobalt", text: "\"A hundred and forty-four. I counted them in as they came up. All present.\" A small, private satisfaction. \"The board doesn't need me. It's nice to be sure.\"" },
    LEARN("teobalt_x_measures"),
    // schlechter Verlierer, Teil 2: am Morgen danach peinlich berührt (nur wenn Rowan die Ausreden am Abend gehört hat)
    { when: F("talk_teobalt_post_placement_seen"), say: "teobalt", text: "He doesn't look at you for the next part. \"Item, before the board. Yesterday evening I told you a table had a wobble. I went back at seven and checked it with a coin. It's level. It was level all along.\"" },
    { when: F("talk_teobalt_post_placement_seen"), say: "teobalt", text: "\"Jun-ho played better. I read the notes at half past ten; all fourteen of them are correct. I apologized to him at eleven. He timed the apology.\" A very small pause. \"Nineteen minutes. I'd like that to stay between the two of us and the clipboard.\"" },
    { when: F("talk_teobalt_post_placement_seen"), ...NOTE("teobalt", "The morning after: checked the 'wobbly' table with a coin; it was level all along. Read Jun-ho's fourteen notes and apologized at eleven that night; Jun-ho timed the apology at nineteen minutes. Very sheepish about it.") },
    { when: BEF(9), say: "teobalt", text: (s) => "\"Orientation at nine, then tours by dorm from the fountain at eleven. " + (F("talk_teobalt_evening1_seen")(s) ? "The Commons tour still has the longest walk. " : "The Commons tour has the longest walk and the shortest guide. ") + "I've told the guide. He said, 'Thanks, Fullington.' He knew my name. I'm not sure how I feel about that.\"" },
    { when: AFT(9), say: "teobalt", text: "\"Orientation ran nine minutes over. I timed it. I don't blame the Chancellor. Nine minutes is the length of a good argument.\"" },
    Object.assign({}, LEARN("teobalt_x_measures"), { when: AFT(9) }),
    { when: AFT(12), say: "teobalt", text: "\"Classes tomorrow. First bell at twenty to nine. Check the timetable on the Lecture Hall door; it's been changed twice since breakfast and nobody has said so.\"" },
    // Echo der Tour (Beat N, Nordblick auf Umbra House)
    { when: AND(F("or_umbra_seen"), AFT(12)), say: "teobalt", text: "\"I keep a list of things nobody here has explained.\" He turns the clipboard so you can see how much of the page is already used. \"It's day two. It's a long list.\"" },
    Object.assign({}, LEARN("teobalt_x_unexplained_list"), { when: AND(F("or_umbra_seen"), AFT(12)) }),
    { choice: [
      { text: "\"Any rota for today?\"", steps: [{ say: "rowan", text: "\"Any rota for today?\"" }, { say: "teobalt", text: (s) => "\"Three things. One: Orientation. Two: the tour. Three: lunch, which I've put on the rota for everybody who forgets lunch.\" He glances at you. \"You're on it." + (KNOWS(s, "teobalt_x_teal") ? " Teal." : "") + "\"" }, LEARN("teobalt_habit", "teobalt_x_rotas")] },
      { text: "\"How's the room document?\"", when: F("rel_junho_teobalt"), steps: [{ say: "rowan", text: "\"How's the room document?\"" }, { say: "teobalt", text: "\"Version seven. There's a section now called 'Sounds'. Jun-ho hums when he's sorting; I click my pen. We've agreed that we'll both stop, and neither of us has.\"" }, { say: "teobalt", text: "\"It's holding, though. We had a disagreement about the window at six this morning, and the document won.\"" }, LEARN("junho_3", "junho_x_rooms_with_teobalt", "teobalt_x_pen_click"), NOTE("teobalt", "His room document with Jun-ho is on version seven and has a section called \"Sounds\".")] },
      { text: "\"Who's challenging already?\"", steps: [{ say: "rowan", text: "\"Who's challenging already?\"" }, { say: "teobalt", text: "\"Everybody in the bottom block, at everybody twenty places up. The stamp desk has a queue. I've suggested a numbered ticket. Ms. Kirishima said, 'Noted.' She says 'noted' the way other people close a door.\"" }] }] },
    ...CLOSE("teobalt", "day2", { desc: true, lines: [{ w: AND(DAY(2), AFT(12)), t: "\"Still a hundred and forty-four. I checked at noon. Item: steady.\"" }] })
  ]
});

// Ortsfassungen (99-talk-route.js): die Grundfassung oben spielt am Board auf dem Quad; in der Lobby (Sign-in-Buch, nachmittags und vor
// der Nachtruhe) ein eigenes Gespräch
STORY.talkHome.teobalt_day2 = ["quad"];
scene("talk_teobalt_day2@rare_lobby", {
  steps: [
    ...OPEN("teobalt", "day2@rare_lobby", [
      { when: (s) => s.minutes < 1260, text: (s) => MT("teobalt")(s) ? "In the Rare Hall lobby, Teobalt stands at the porter's desk with his clipboard laid beside the sign-in book, ruling a neat new column down its page with the edge of a card." : "In the Rare Hall lobby, a boy in a long red coat stands at the porter's desk with a clipboard laid beside the sign-in book, ruling a neat new column down its page with the edge of a card." },
      { when: (s) => s.minutes >= 1260, text: (s) => MT("teobalt")(s) ? "In the Rare Hall lobby, with the house going quiet above, Teobalt is checking the sign-in book line by line against his clipboard, as if putting the day to bed." : "In the Rare Hall lobby, with the house going quiet above, a boy in a long red coat is checking the sign-in book line by line against a clipboard, as if putting the day to bed." }]),
    { say: "teobalt", text: "\"Item: the sign-in book. Name, time out, time in. People keep writing 'back soon' in the margin. Nobody is ever back soon.\" He rules the line straight. \"So: a column for it.\"" },
    { say: "teobalt", text: "\"Item two: there's a tuba in the porter's lodge that nobody has claimed since the ferry. It has a label. The label says PENDING.\" A tick. \"Day two. Still pending.\"" },
    { choice: [
      { text: "\"Who owns the tuba, do you think?\"", steps: [{ say: "rowan", text: "\"Who owns the tuba, do you think?\"" }, { say: "teobalt", text: "\"Somebody with shoulders.\" He has clearly given it thought. \"Tuba players stand like doors. I'm watching for doors.\"" }, AFF("teobalt", 1, "Asked about the tuba")] },
      { text: "\"Sign me in. Visitor.\"", steps: [{ say: "rowan", text: "\"Sign me in. Visitor.\"" },
        { text: "He turns the book to face you and holds out the pen, which he has clicked for you in advance. You sign. In the new column, beside your name, he writes: ACTUALLY HERE." },
        { say: "teobalt", text: "\"Item: the first entry in the new column.\" A small, private satisfaction. \"I'd hoped it would be somebody worth the ink.\"" },
        AFF("teobalt", 2, "Signed into my new column"), NOTE("teobalt", "Added a column to the Rare Hall sign-in book for the people who write \"back soon\". Rowan was its first entry: ACTUALLY HERE.")] },
      { text: "\"Why not just let the porter keep the book?\"", steps: [{ say: "rowan", text: "\"Why not just let the porter keep the book?\"" }, { say: "teobalt", text: "\"The porter does keep the book.\" Patiently, and a little stiffly. \"I keep it honest. Those are two different jobs, and only one of them is paid.\"" }, AFF("teobalt", -1, "Suggested I leave the book to the porter")] }] },
    ...CLOSE("teobalt", "day2@rare_lobby", { lines: [{ w: (s) => s.minutes < 1260, t: "\"Item: nobody has written 'back soon' in the last hour. I'm choosing to believe it's the column.\"" }, { w: (s) => s.minutes >= 1260, t: "\"Quiet at ten. Item: it's ten to. Item: good night.\"" }] })
  ]
});

scene("talk_teobalt_classes", {
  steps: [
    ...OPEN("teobalt", "classes"),
    { say: "teobalt", text: (s) => (s.day === 3 ? "\"First lectures." : "\"The first week of lectures.") + " Three things.\" Three fingers. \"One: the Lecture Hall seats two hundred, and the whole Game Design year sat in the first four rows, because Jun-ho sat there first.\"" },
    LEARN("teobalt_habit"),
    { say: "teobalt", text: (s) => (s.day === 3 ? "\"Two: from the first bell to the last person sitting down took nineteen minutes." : "\"Two: Ms. Kirishima reads the roll in exactly ninety seconds.") + (KNOWS(s, "teobalt_x_unexplained_list") ? " Three: the list of things nobody here has explained has a second page.\"" : " Three: I've started a list of what nobody has explained yet. It's longer than the list of what they have.\"") },
    LEARN("teobalt_x_unexplained_list"),
    { when: D3, say: "teobalt", text: "\"And at half past two the Club Fair on the Quad. Stalls round the fountain, demonstrations on the steps at half past three. The council's events secretary has asked me to 'keep an eye'. I have two.\"" },
    { when: D5, say: "teobalt", text: "\"Tonight, the bonfire at the Commons cove. Wood and grill from six, fire at a quarter to seven. Nobody asked me to organize it. That's exactly why it needs organizing.\"" },
    { when: D5, flag: "teobalt_said_organizing" },
    { choice: [
      { text: "\"What's at the top?\"", steps: [{ say: "rowan", text: "\"What's at the top?\"" }, { say: "teobalt", text: "\"Where the student body is told things. There's a council, there's a board, there's a Charter. There isn't a noticeboard that says what changed.\" He taps the pen. \"I don't like it when nobody knows what changed.\"" }, LEARN("teobalt_x_unexplained_list", "teobalt_dislike_4"), AFF("teobalt", 1, "Asked about his list"), NOTE("teobalt", "Keeps a list of everything nobody at the Academy has explained yet. At the top: there is no noticeboard that says what changed.")] },
      { text: "\"How's Game Design treating you?\"", steps: [{ say: "rowan", text: "\"How's Game Design treating you?\"" }, { say: "teobalt", text: "\"Well. We were asked to write rules text for a card that does nothing. Mine was four lines. Jun-ho's was one. His was better. I've stopped minding by a degree.\"" },
        { choice: [
          { text: "\"Four lines isn't wrong. It's thorough.\"", steps: [{ say: "rowan", text: "\"Four lines isn't wrong. It's thorough.\"" }, { say: "teobalt", text: "\"That's what I told myself. Jun-ho told me thorough is four lines of nothing.\" Almost a smile." }] },
          { text: "\"Don't worry about it. Nobody reads rules text anyway.\"", steps: [{ say: "rowan", text: "\"Don't worry about it. Nobody reads rules text anyway.\"" }, { say: "teobalt", text: "\"Somebody always reads it. Usually the person who loses because of it.\"" }, { text: "He writes something down, and you have the feeling it is not about Game Design." }, AFF("teobalt", -1, "Said nobody reads rules text")] }] }] },
      { text: "\"You'll end up on the council.\"", steps: [{ say: "rowan", text: "\"You'll end up on the council.\"" }, { say: "teobalt", text: "\"Don't. People say that like a threat.\" But he writes something down, very small, at the edge of the page." }] }] },
    ...CLOSE("teobalt", "classes", { desc: true, lines: ["\"Item four: why the Lecture Hall clock is two minutes slow. I'm asking nobody. I'm just watching it.\""] })
  ]
});

scene("talk_teobalt_club_fair", {
  steps: [
    ...OPEN("teobalt", "club_fair", [
      { when: FAIR, text: (s) => MT("teobalt")(s) ? "Teobalt stands at the heart of the Club Fair with two clipboards, his own and one stenciled COUNCIL · EVENTS, directing traffic round the fountain." : "A boy in a long red coat stands at the heart of the Club Fair with two clipboards, his own and one stenciled COUNCIL · EVENTS, directing traffic round the fountain." }]),
    { when: FAIR, say: "teobalt", text: "\"The events secretary handed me her clipboard for 'one minute' at half past two.\" He checks his watch. \"She's at the cake stall. I have moved three stalls, settled a border dispute and confiscated a megaphone.\"" },
    { when: NOT(FAIR), say: "teobalt", text: "\"The events secretary handed me her clipboard at the fair for 'one minute'. I gave it back at five with the fair finished, three stalls moved and one megaphone confiscated.\"" },
    LEARN("teobalt_x_ran_club_fair"),
    { say: "teobalt", text: (s) => "\"The megaphone was " + (MT("hedda")(s) ? "Hedda's" : "a girl with a petition's") + (FAIR(s) ? ". She'll have it back at five" : ". She had it back at five") + ", with a receipt. I don't confiscate without a receipt.\"" },
    Object.assign({}, LEARN("hedda_1"), { when: MT("hedda") }),
    { say: "teobalt", text: "\"I haven't joined anything. Everything there needs a rota, and if I join one, the others will know.\"" },
    { when: AND(DAY(4), F("teobalt_thursday")), say: "teobalt", text: "\"And it's Thursday. Our game has its own line. Whenever you're ready, I'll find a bench with the sun behind me.\"" },
    { choice: [
      { text: "\"Join the Judge Circle. Noor would find you a use.\"", when: MT("noor"), steps: [{ say: "rowan", text: "\"Join the Judge Circle. Noor would find you a use.\"" }, { say: "teobalt", text: "\"Miss Al-Sayed doesn't have a rota. She has a Charter.\" A small pause. \"I might. For the minutes. Somebody ought to keep accurate minutes.\"" }, LEARN("teobalt_x_judge_circle_minutes"), NOTE("teobalt", "Is thinking of joining the Judge Circle, \"for the minutes\".")] },
      { text: "\"Which clubs are worth it?\"", steps: [{ say: "rowan", text: "\"Which clubs are worth it?\"" }, { say: "teobalt", text: "\"Two things. The Judge Circle: Mondays at seven, Seminar Room 2B, bring a ruling you got wrong. And the swim squad, Wednesdays at the pool, if you like being shouted at kindly. Everything else needs a rota it hasn't got.\"" },
        { choice: [
          { text: "\"I'll try the Judge Circle. Monday at seven.\"", steps: [{ say: "rowan", text: "\"I'll try the Judge Circle. Monday at seven.\"" }, { say: "teobalt", text: "\"Bring a ruling you got wrong. If you haven't got one yet, it's a good week for it.\"" }] },
          { text: "\"I'll sign up for a few and see which ones stick. It's easy to drop out.\"", steps: [{ say: "rowan", text: "\"I'll sign up for a few and see which ones stick. It's easy to drop out.\"" }, { say: "teobalt", text: "\"Easy for you.\" Not sharp; tired. \"Every name on a sheet is a chair somebody puts out on Monday night. I'd rather you signed one and came.\"" }, LEARN("teobalt_dislike_6"), AFF("teobalt", -1, "Planned to drop out")] }] }] },
      { text: "\"Did you give Pilar her clipboard back in one piece?\"", when: NOT(FAIR), steps: [{ say: "rowan", text: "\"Did you give Pilar her clipboard back in one piece?\"" }, { say: "teobalt", text: "\"Better than one piece. It has tabs now.\" He looks very slightly guilty. \"That was the arrangement, whether she knew it or not.\"" }, AFF("teobalt", 1, "Appreciated the tabs"),
        { choice: [
          { text: "\"That's very you. Does anybody get to keep their own clipboard?\"", steps: [{ say: "rowan", text: "\"That's very you. Does anybody get to keep their own clipboard?\"" }, { say: "teobalt", text: "\"They keep them. With tabs.\" A pause; the pen stops. \"People say 'very you' about me in one particular voice. I've learned it.\"" }, LEARN("teobalt_dislike_3"), AFF("teobalt", -1, "Ribbed me about the clipboard")] },
          { text: "\"Did she thank you?\"", steps: [{ say: "rowan", text: "\"Did she thank you?\"" }, { say: "teobalt", text: "\"She said 'what are these'. I'm counting it.\"" }] }] }] }] },
    ...CLOSE("teobalt", "club_fair", { desc: true, lines: [{ w: NOT(FAIR), t: "\"Megaphone, returned. Receipt, signed. Item: closed.\"" }] })
  ]
});

scene("talk_teobalt_bonfire", {
  steps: [
    ...OPEN("teobalt", "bonfire", [
      { when: D5, text: (s) => MT("teobalt")(s) ? "Teobalt stands by the woodpile with a sheet of paper headed FIRE ROTA, assigning logs." : "A boy in a long red coat stands by the woodpile with a sheet of paper headed FIRE ROTA, assigning logs." }]),
    { when: AND(D5, F("teobalt_said_organizing")), say: "teobalt", text: "\"As I said: nobody asked. So somebody has to.\" He hands a log to a passing second-year without looking up. \"Thank you. Thursday.\"" },
    { when: AND(D5, NF("teobalt_said_organizing")), say: "teobalt", text: "\"The Commons asked nobody to organize this. That's exactly why it needs organizing.\" He hands a log to a passing second-year without looking up. \"Thank you. Thursday.\"" },
    Object.assign({}, LEARN("teobalt_x_rotas"), { when: D5 }),
    { when: D5, say: "teobalt", text: "\"Firelight duels at a quarter past eight, the talking shell at nine, embers about ten. I didn't write the program. I only put it on paper, so it would happen.\"" },
    { when: D5, choice: [
      { text: "\"Sit down. Somebody else can do the wood.\"", steps: [{ say: "rowan", text: "\"Sit down. Somebody else can do the wood.\"" }, { say: "teobalt", text: "\"Sit?\" As if the word were in a foreign alphabet. Then, very carefully, he sits on the end of a log. \"Four minutes. I'll sit four minutes.\"" }, LEARN("teobalt_like_7"), AFF("teobalt", 2, "Told him to sit down, and meant it"),
        { choice: [
          { text: "\"Four? Come on, stay the whole night. The fire can look after itself.\"", steps: [{ say: "rowan", text: "\"Four? Come on, stay the whole night. The fire can look after itself.\"" }, { say: "teobalt", text: "\"Fires don't look after themselves. It's the one thing they're famous for.\"" }, { text: "He is up again before the four minutes are out, brushing the sand off his knees." }, AFF("teobalt", -1, "Said the fire could look after itself")] },
          { text: "\"I'll time it.\"", steps: [{ say: "rowan", text: "\"I'll time it.\"" }, { say: "teobalt", text: "\"Thank you. Don't tell me when it's three.\"" }] }] }] },
      { text: "\"A rota for a bonfire? It's meant to be chaos, Teobalt.\"", steps: [{ say: "rowan", text: "\"A rota for a bonfire? It's meant to be chaos, Teobalt.\"" },
        { say: "teobalt", text: "\"Chaos is what happens when nobody carries the sand bucket.\" Brisk, and not amused. \"I've put you down for the sand bucket.\"" },
        { text: "He writes your name very firmly, and underlines it." },
        LEARN("teobalt_dislike_1"), AFF("teobalt", -1, "Asked for chaos")] },
      { text: "\"What's my job?\"", steps: [{ say: "rowan", text: "\"What's my job?\"" }, { say: "teobalt", text: "\"Marshmallows. Keep them away from Mr. Abernathy. He commentates them and forgets to eat them.\"" }, LEARN("cas_1"),
        { choice: [
          { text: "\"Marshmallow duty. Understood.\"", steps: [{ say: "rowan", text: "\"Marshmallow duty. Understood.\"" }, { say: "teobalt", text: "\"Thank you. One per person, and Mr. Abernathy gets his put in his hand.\"" }] },
          { text: "\"Sure. I'll probably wander off at some point, though.\"", steps: [{ say: "rowan", text: "\"Sure. I'll probably wander off at some point, though.\"" }, { say: "teobalt", text: "\"Then tell me when, and I'll put somebody in behind you.\"" }, { text: "He writes it down, and after your name he draws a small dotted line." }, LEARN("teobalt_dislike_2"), AFF("teobalt", -1, "Said I'd wander off")] }] }] }] },
    { when: AND(D6, NF("bf_light_late")), say: "teobalt", text: "\"The fire went to schedule within four minutes. I had a rota. Nobody read it. That's the Commons for you: somehow on time.\" He sounds personally moved by it." },
    { when: AND(D6, F("bf_light_late")), say: "teobalt", text: "\"The fire was late. I had a rota, nobody read it, and then it turned out that there were people still eating.\" He considers this. \"I've put in a line for next year. It just says STEW.\"" },
    Object.assign({}, LEARN("teobalt_x_bonfire_on_time"), { when: AND(D6, NF("bf_light_late")) }),
    Object.assign({}, NOTE("teobalt", "Was moved that the Commons bonfire ran to schedule \"within four minutes\" although nobody had read his rota."), { when: AND(D6, NF("bf_light_late")) }),
    { when: D6, say: "teobalt", text: "\"Today: carts to Port Mulligan on the hour from nine until twelve. Sign out at the lodge. I'll be at the gate with the book.\"" },
    { when: D6, choice: [
      { text: "\"See you at the gate, then.\"", steps: [{ say: "rowan", text: "\"See you at the gate, then.\"" }, { say: "teobalt", text: "\"With a pen. Bring a hand. I'm writing the times on the back of every first-year hand that will let me.\"" }] },
      { text: "\"Did the shell run over?\"", steps: [{ say: "rowan", text: "\"Did the shell run over?\"" }, { say: "teobalt", text: "\"Somebody held it for forty minutes. I didn't stop him. A schedule is for the people in it, not the other way round.\"" }] }] },
    ...CLOSE("teobalt", "bonfire", { desc: true, lines: [{ w: AND(D5, AFT(22)), t: "\"Embers by ten. As planned. As hoped. The two aren't always the same.\"" }] })
  ]
});

scene("talk_teobalt_town", {
  steps: [
    ...OPEN("teobalt", "town", [
      { when: AND(D6, BEF(12)), text: (s) => MT("teobalt")(s) ? "Beside the lodge at the main gate Teobalt sits on a folding chair with the sign-out book on his knees and a pen behind each ear." : "Beside the lodge at the main gate a boy in a long red coat sits on a folding chair with the sign-out book on his knees and a pen behind each ear." }]),
    { when: AND(D6, BEF(12)), say: "teobalt", text: "\"Shuttle carts to Port Mulligan on the hour, nine to twelve. The porter keeps the book. I keep it with him, because the porter has a bad knee and says he hasn't.\"" },
    Object.assign({}, LEARN("teobalt_x_sign_out_book"), { when: AND(D6, BEF(12)) }),
    { when: D6, say: "teobalt", text: "\"Last cart back at half past nine. The gate shuts at ten. I've written both on the back of every first-year hand that would let me. Eleven hands. Eloise asked for both of hers.\"" },
    Object.assign({}, LEARN("teobalt_x_sign_out_book", "eloise_x_writes_on_hand"), { when: D6 }),
    Object.assign({}, TELL("teobalt", "eloise_x_writes_on_hand"), { when: D6 }),
    { when: AND(D6, AFT(12)), say: "teobalt", text: "\"The Night Market opens at six, when they put the lanterns up, on the old customs yard. Madame Oru's tent is at the far end. People come back from it quiet. I've noted that, without comment.\"" },
    { when: D7, say: "teobalt", text: "\"Yesterday's sign-out book balanced. Forty-one out, forty-one back, three of them carrying lanterns from the Night Market that I didn't ask about. This afternoon, the beach. Lifeguard from two.\"" },
    { choice: [
      { text: "Hold out your hand for the times.", when: D6, steps: [{ text: "He writes 21:30 and 22:00 on the back of your hand in very neat figures, then a third word, smaller: TEAL." }, LEARN("teobalt_x_teal"), { flag: "talk_teobalt_hand" }, { say: "teobalt", text: "\"So you'll know whose list you're on.\"" }, AFF("teobalt", 1, "Let him write the times on his hand")] },
      { text: "\"Are you going into town yourself?\"", steps: [{ say: "rowan", text: "\"Are you going into town yourself?\"" }, { say: "teobalt", text: (s) => "\"For one hour, another Saturday. With a list.\" " + (s.day === 6 ? "He taps the book. \"Today the town comes through this gate twice, and I'd like to be here both times.\"" : "He taps the clipboard. \"Yesterday the town came through the gate twice. I was there both times. I'd have hated to hear about it.\"") },
        { when: NF("stapler_returned"), say: "teobalt", text: "He shows you the list anyway: STAPLES. RED INK. A STAPLER (MINE, IF FOUND)." },
        Object.assign({}, LEARN("teobalt_x_lost_stapler", "teobalt_like_5"), { when: NF("stapler_returned") }),
        Object.assign({}, NOTE("teobalt", "Still looking for his stapler. His town list says: \"A STAPLER (MINE, IF FOUND).\""), { when: NF("stapler_returned") }),
        { when: F("stapler_returned"), say: "teobalt", text: "He shows you the list anyway: STAPLES. RED INK. The third line has been crossed out with a ruler. \"The stapler came back. It still needs staples.\"" },
        Object.assign({}, LEARN("teobalt_like_5"), { when: F("stapler_returned") })] },
      { text: "\"Anything worth seeing in Port Mulligan?\"", steps: [{ say: "rowan", text: "\"Anything worth seeing in Port Mulligan?\"" }, { say: "teobalt", text: "\"The Sleeve & Binder, for cards. The harbor, for the boats, if you're Mr. Abernathy. And a stationer's on Main Street that I've been told about by three separate people, and I'm trying not to think about it.\"" },
        { choice: [
          { text: "\"You should come, honestly. The gate won't run away if you leave it for an hour.\"", steps: [{ say: "rowan", text: "\"You should come, honestly. The gate won't run away if you leave it for an hour.\"" }, { say: "teobalt", text: "\"It won't run away. That's not what gates do.\" He looks at the book. \"It's the hour where something happens and I'm on Main Street buying staples.\"" }, AFF("teobalt", -1, "Said the gate could manage")] },
          { text: "\"I'll bring you back some staples.\"", steps: [{ say: "rowan", text: "\"I'll bring you back some staples.\"" }, { say: "teobalt", text: "\"Twenty-four sixes. Not twenty-six sixes. Thank you.\"" }] }] }] }] },
    ...CLOSE("teobalt", "town", { desc: true, lines: [{ w: AND(D6, F("talk_teobalt_hand")), t: "\"Twenty-one thirty. It's on your hand. I can see it from here.\"" }] })
  ]
});

scene("talk_teobalt_beach", {
  steps: [
    ...OPEN("teobalt", "beach", [
      { text: (s) => MT("teobalt")(s) ? "Teobalt sits at a towel table under the only umbrella on the beach set square to the sun, with a bottle of sun cream and a list in front of him." : "A boy in a long red coat sits at a towel table under the only umbrella on the beach set square to the sun, with a bottle of sun cream and a list in front of him." }]),
    { say: "teobalt", text: "\"Lifeguard on duty from two till five. Miss Aldane is very good. She's counted the swimmers four times in an hour, out loud, and got the same number every time. I nearly applauded.\"" },
    { say: "teobalt", text: "\"I've drawn up a sun-cream rota. Nobody has signed it. Everybody has used the sun cream. That's a success that doesn't look like one.\"" },
    LEARN("teobalt_x_rotas"),
    { say: "teobalt", text: "\"Volleyball at half past two, the surfing lesson at a quarter past three with the third-year from the boathouse. Tomorrow is Monday: the first printed ladder sheet at a quarter to eight. Sleep tonight. Sunburn reads badly.\"" },
    { choice: [
      { text: "Sign the rota.", steps: [{ text: "You write your name in the teal column. He looks at it for slightly too long." }, { say: "teobalt", text: "\"Thank you. You're the first. The first is always the hardest one to get.\"" }, { flag: "talk_teobalt_signed" }, AFF("teobalt", 2, "Signed the sun-cream rota")] },
      { text: "\"Are you going in the water?\"", steps: [{ say: "rowan", text: "\"Are you going in the water?\"" }, { say: "teobalt", text: "\"Later. When it's less... populated.\" His eyes go, very briefly, to the far end of the cove, toward the tide pools. Then back to the list. \"Later.\"" }, LEARN("teobalt_x_avoids_crowded_water")] },
      { text: "\"Who's winning the volleyball?\"", steps: [{ say: "rowan", text: "\"Who's winning the volleyball?\"" }, { say: "teobalt", text: "\"Mr. Halvorsen, by nine, according to Mikoto, whose scorecard has a key. Jun-ho has measured the net and found it four centimeters low on the sea side. He's decided to let it go. I'm very proud of him.\"" }] },
      { text: "\"Nobody's signing it because nobody needs a rota for sun cream.\"", steps: [{ say: "rowan", text: "\"Nobody's signing it because nobody needs a rota for sun cream.\"" },
        { say: "teobalt", text: "\"Everybody used the sun cream.\" Quietly, to the clipboard. \"Nobody has to sign a rota for it to work. I only like to know that somebody saw it.\"" },
        AFF("teobalt", -1, "Scoffed at the rota")] }] },
    ...CLOSE("teobalt", "beach", { desc: true, lines: [{ w: F("talk_teobalt_signed"), t: "\"One signature. Teal. It's a column now.\"" }] })
  ]
});

scene("talk_teobalt_week2", {
  steps: [
    ...OPEN("teobalt", "week2"),
    { when: D8, say: "teobalt", text: "\"The printed sheet goes up on Mondays at a quarter to eight. I was there at twenty to. Three people were already there, and one of them was Jun-ho, holding his index.\"" },
    { when: (s) => s.day > 8, say: "teobalt", text: "\"Mondays, the printed sheet. Tuesdays and Fridays, The Top Deck at seven. Mondays and Thursdays, the council from two. The week has a shape now. I have drawn it. It is a good shape.\"" },
    { when: (s) => s.day <= 14, say: "teobalt", text: "\"Room inspection on the fourteenth. I'm on the panel for the Commons. Tell bungalow seven: corners. It's always the corners.\"" },
    Object.assign({}, LEARN("teobalt_x_inspection_panel"), { when: (s) => s.day <= 14 }),
    Object.assign({}, TELL("teobalt", "rowan_x_bungalow7"), { when: (s) => s.day <= 14 }),
    { when: (s) => s.day >= 10 || (s.day === 9 && s.minutes >= 990), say: "teobalt", text: (s) => "\"The council made me a cake " + (s.day === 9 ? "this afternoon" : "on Tuesday") + ", shaped like a clipboard. I'd scheduled nine minutes for it. It took fourteen.\" A pause. \"I've moved the three minutes to 'things I'll allow'.\"" },
    Object.assign({}, LEARN("teobalt_x_birthday"), { when: (s) => s.day >= 10 || (s.day === 9 && s.minutes >= 990) }),
    { choice: [
      { text: "\"Isn't tomorrow your birthday?\"", when: AND(D8, NF("talk_teobalt_bday"), MT("cas")), steps: [{ say: "rowan", text: "\"Isn't tomorrow your birthday?\"" }, { say: "teobalt", text: "\"Who told you?\" It is not a question. \"...Cas. Cas told you. Cas tells the fountain everything.\"" }, LEARN("teobalt_x_birthday", "cas_x_tells_fountain"), AFF("teobalt", 1, "Knew about his birthday"), { flag: "talk_teobalt_bday" }] },
      { text: "\"Happy birthday, Teobalt. Late.\"", when: AND((s) => s.day >= 10, NF("talk_teobalt_bday")), steps: [{ say: "rowan", text: "\"Happy birthday, Teobalt. Late.\"" }, { say: "teobalt", text: "\"It was on Tuesday —\" He stops. \"Thank you. Late is still on the list. It's on the good part.\"" }, LEARN("teobalt_x_birthday"), AFF("teobalt", 2, "Remembered his birthday"), { flag: "talk_teobalt_bday" }] },
      { text: "\"Happy birthday, Teobalt.\"", when: AND(DAY(9), NF("talk_teobalt_bday")), steps: [{ say: "rowan", text: "\"Happy birthday, Teobalt.\"" }, { when: BEF(16.5), say: "teobalt", text: "\"Thank you.\" He very nearly drops the clipboard. \"There's cake in the council chamber at four. I've scheduled nine minutes for it. I suspect it will take fourteen.\"" },
        { when: AFT(16.5), say: "teobalt", text: "\"Thank you.\" He very nearly drops the clipboard. \"That's the fourth time today. I'd scheduled two. I'm not complaining. I'm keeping count.\"" }, LEARN("teobalt_x_birthday"), AFF("teobalt", 2, "Wished him a happy birthday"), { flag: "talk_teobalt_bday" }] },
      { text: "\"Corners. Got it.\"", when: (s) => s.day <= 14, steps: [{ say: "rowan", text: "\"Corners. Got it.\"" }, { say: "teobalt", text: "\"And under the beds. Mr. Whisper's side especially. I've seen Mr. Whisper's side through a window. I'm sorry I have.\"" }] },
      { text: "\"How's the board treating you?\"", steps: [{ say: "rowan", text: "\"How's the board treating you?\"" }, { say: "teobalt", text: "\"Up a little, correctly. I win on turn fifteen with everything accounted for. People find it boring to play against. I find that a compliment, and they don't mean it as one.\"" },
        { say: "teobalt", text: "\"Down twice, as well.\" A pause with a lot of procedure in it. \"Both of those were — \" He stops himself, visibly. \"Both of those were losses. I'm practicing saying it plainly. It's harder than it looks.\"" },
        LEARN("teobalt_9")] }] },
    ...CLOSE("teobalt", "week2", { desc: true, lines: [{ w: (s) => s.day <= 14, t: "\"Corners.\" He points the pen at you, kindly. \"And under the beds.\"" }] })
  ]
});

// ───────── Jun-ho ─────────
MEETS.junho = [
  { say: "junho", alias: AL.junho, text: "\"Vance, from the roll call. Park Jun-ho. Game Design, Rare Hall.\" He straightens a pen that was straight. \"Patch one: name first, then the rest.\"" },
  LEARN("junho_x_game_design", "junho_4", "junho_habit", "junho_5"),
  MET("junho", FULL.junho)
];
DESC.junho = "A neat boy with a stylus behind his ear and a gold jacket without a single crease is squaring a stack of index cards against his knee.";
POOL.junho = [
  { w: HASE("junho"), t: (s) => { const e = NEXTE(s, "junho"); return "\"An observation: " + e.what + ", " + e.when + ", " + e.where + ". A proposed adjustment: be there five minutes early. People never are.\""; } },
  { w: AND(AMB("teobalt", "lib"), MT("teobalt")), t: "\"Teobalt is in the library. Third table from the window. He says it gets the best light in the building. I checked. He's right, which I find very slightly annoying.\"" },
  { w: AND(AMB("teobalt", "lobby"), MT("teobalt")), t: "\"Teobalt is in the Rare Hall lobby until six, redoing the kettle rota. It worked yesterday. He says that's no reason.\"" },
  { w: AND(FROM(2), (s) => s.minutes >= 465 && s.minutes < 600), t: (s) => "\"The board clattered through at a quarter to eight. Index version " + WORDS(Math.min(9, 2 + s.day)) + ". It found everybody in under forty seconds. Nobody noticed, which is the correct result.\"" },
  { w: EVE, t: "\"The student lounge has twelve board games and three of them are missing pieces. I've made a list of the missing pieces. Somebody has to start somewhere.\"" },
  { w: AND(FROM(3), (s) => s.day <= 14), t: (s) => "\"Feedback on your deck, since you didn't ask: " + (RW(s) ? "it is very fast, and the speed hides two weak turns. Nobody has found them yet." : "it is very fast, and people can see the two weak turns now. Fix one. Not both. One is a patch; two is a new deck.") + "\"" },
  { w: AND(WKE, MORN, FROM(8)), t: "\"The Sleeve & Binder opens at nine. Dex has given me one drawer to sort. He chose it. It's the drawer with the rubber bands in it.\" A pause. \"There are now four kinds of rubber band.\"" },
  { t: "\"Patch report: I now say 'good morning' before the observation. Testing well.\"" }
];

scene("talk_junho_post_placement", {
  steps: [
    ...OPEN("junho", "post_placement", [
      { text: (s) => MT("junho")(s) ? "Jun-ho sits on the edge of the path below the ladder board with his tablet on his knee, the stylus moving in small exact strokes. The board above him still shows only a hundred and six names." : "A neat boy with a stylus behind his ear sits on the edge of the path below the ladder board with his tablet on his knee, the stylus moving in small exact strokes. The board above him still shows only a hundred and six names." }]),
    { say: "junho", text: "\"Two and one. I lost the first to Eberhart, which was expected, beat Rafa, who described his dinner plans throughout, and won the last against Teobalt, which wasn't expected.\"" },
    LEARN("junho_x_placement", "junho_x_placement_r1", "junho_x_placement_r2", "eberhart_x_placement", "teobalt_x_placement"),
    { say: "junho", text: "\"Teobalt shook my hand and said, 'Comment one: that doesn't count, the table wobbles.' It doesn't wobble. I checked it with a level. I've had comments two to nine since, on why the game is void. None of them are correct. I've replied to six, with measurements.\"" },
    { say: "junho", text: "\"He'll apologize tonight. Around eleven. It takes him about an evening.\" He makes a note. \"I intend to time the apology. For feedback.\"" },
    LEARN("teobalt_habit", "junho_8"),
    { say: "junho", text: "\"An observation about the Eberhart game: he bows before he attacks, and the bow is the same length every time. I timed it. It isn't a tell. That's what makes it frightening.\"" },
    LEARN("eberhart_2"),
    { say: "junho", text: (s) => "\"You went " + P(s).rec + ". Tomorrow at a quarter to eight they'll put you up there. I've worked out where.\" He turns the tablet face down. \"I won't tell you. You should get to find it. It's the one thing the board does well.\"" },
    TELL("junho", "rowan_x_placement_record"),
    { when: F("junho_v5"), say: "junho", text: "\"I've printed the plate from the ferry and taped it to the table in the Rare common room, with your queue on it. Nobody has removed it yet. That's the first review that counts.\"" },
    { choice: [
      { text: "\"Do you ever switch off? You're like a robot.\"", steps: [{ say: "rowan", text: "\"Do you ever switch off? You're like a robot.\"" },
        { say: "junho", text: "\"I am not a robot.\" Short and stiff. A pause. \"Robots don't notice when people say that to them.\"" },
        LEARN("junho_dislike_4"), AFF("junho", -2, "Called him a robot")] },
      { text: "\"How's the index?\"", steps: [{ say: "rowan", text: "\"How's the index?\"" }, { say: "junho", text: "\"Version four. Every first-year by surname, with a rank, and a column for how each name is said. I don't know why I added the column. I expect to find out.\"" },
        { say: "junho", text: "\"The board itself is very old. A hundred and forty-four slots, mechanical letters, it clatters. A proposed adjustment: none. You don't patch a thing like that. You build an index next to it and let it stay what it is.\"" },
        LEARN("junho_x_board_index"), AFF("junho", 1, "Asked after the index")] },
      { text: "\"You watch everybody. What did you think of my games?\"", steps: [{ say: "rowan", text: "\"You watch everybody. What did you think of my games?\"" }, { say: "junho", text: "\"May I?\" He seems genuinely moved to be asked. \"One observation. Your deck is very fast, and the speed is doing the work your hands should be doing. When your hands catch up, it will be twice the deck.\"" },
        { say: "junho", text: "\"A proposed adjustment: none to the deck. Shuffle in front of somebody every day. It's boring. It works.\" A pause. \"That was specific. I hope it was also kind. Those are the two things.\"" },
        TELL("junho", "rowan_x_hands_shake"), LEARN("junho_like_2"), AFF("junho", 2, "Asked him for feedback")] },
      { text: "\"You beat your own roommate. How's the room?\"", steps: [{ say: "rowan", text: "\"You beat your own roommate. How's the room?\"" }, { say: "junho", text: "\"Better. We've added a clause.\" He shows you: ROOM DOCUMENT v6 · §9 PLACEMENTS: NOT DISCUSSED AFTER 22:00. \"It was his idea. It's a good idea. We discussed it until ten.\"" },
        { say: "junho", text: "\"The door has a sheet on it now: ROOM — PATCH NOTES. Version one says 'window open until eleven'. Version two says 'window open until a quarter to'. We are converging.\"" },
        LEARN("junho_3", "junho_x_rooms_with_teobalt"), AFF("junho", 1, "Asked about the room"), NOTE("junho", "Beat his roommate Teobalt in the last placement round. Their room document now has a clause: placements are not discussed after ten.")] },
      { text: "Leave him to the board.", steps: [{ text: "He nods without looking up. The stylus has already gone back to work." }] }] },
    ...CLOSE("junho", "post_placement", { again: AGAIN1("junho", "\"Version four point one. Minor fix. Somebody's name has a silent letter.\"", "\"Still a hundred and six names up there. Tomorrow, a hundred and forty-four. I'm ready for the other thirty-eight.\"") })
  ]
});

scene("talk_junho_evening1", {
  steps: [
    ...OPEN("junho", "evening1", [
      { text: (s) => MT("junho")(s) ? "In the dark under the ladder board Jun-ho holds his tablet up beside the empty lower rows, its light making a small cold room around his face." : "In the dark under the ladder board a neat boy with a stylus behind his ear holds his tablet up beside the empty lower rows, its light making a small cold room around his face." }]),
    { say: "junho", text: "\"I'm testing the index in bad light. Most people will read the board at a quarter to eight, half asleep. The index should work for half asleep.\"" },
    LEARN("junho_x_board_index"),
    { say: "junho", text: "\"At dinner Teobalt and I sat opposite each other and discussed nothing, by agreement. It was the best conversation of the day. Mikoto talked for both of us, and the soup.\"" },
    { when: SUPPED, say: "junho", text: "\"I walked past your kitchen window during supper. One long table, one lamp, nobody in rank order. I found that interesting. I haven't decided why.\"" },
    { say: "junho", text: "\"An observation: in the dark the board is very beautiful. A proposed adjustment: none.\" He looks faintly alarmed at himself. \"That's the second time today I've had none. I'm not sure I'm well.\"" },
    LEARN("junho_5"),
    { choice: [
      { text: "\"Then leave it there.\"", steps: [{ say: "rowan", text: "\"Then leave it there.\"" }, { say: "junho", text: "\"Yes.\" He puts the stylus behind his ear. It takes him a while. \"Thank you. That was the right note.\"" }, LEARN("junho_like_4"), AFF("junho", 2, "Told him it was finished"), NOTE("junho", "Looked at the ladder board in the dark and had no adjustment to propose.")] },
      { text: "\"What does half asleep need?\"", steps: [{ say: "rowan", text: "\"What does half asleep need?\"" }, { say: "junho", text: "\"Big letters and no decisions.\" He writes it down. \"That's good. That's a design principle. May I credit you?\"" }, { say: "rowan", text: "\"Sure.\"" }, { say: "junho", text: "\"Credited.\"" }, AFF("junho", 1, "Gave him a design principle")] },
      { text: "\"Why Game Design, and not the table?\"", steps: [{ say: "rowan", text: "\"Why Game Design, and not the table?\"" }, { say: "junho", text: "\"At the table I can only fix my own game. In design I can fix everybody's.\" A pause, while he hears it. \"That sounded arrogant. A proposed adjustment: I would like to make things that other people play better with. That's the same sentence, patched.\"" },
        LEARN("junho_8")] },
      { text: "\"Oh, great. A board review in the dark. Just what I needed.\"", steps: [{ say: "rowan", text: "\"Oh, great. A board review in the dark. Just what I needed.\"" },
        { text: "He looks at you for three full seconds, decoding." },
        { say: "junho", text: "\"That was sarcasm.\" A pause. \"I'd prefer it if you said what you meant. It takes me longer the other way, and in the meantime I get it wrong.\"" },
        LEARN("junho_dislike_3"), AFF("junho", -1, "Used sarcasm on him")] }] },
    ...CLOSE("junho", "evening1", { again: AGAIN1("junho", "\"Still no adjustment. I'm keeping an eye on it.\"", "\"Quarter to eight. Big letters and no decisions. Good night, Rowan.\"") })
  ]
});

scene("talk_junho_day2", {
  steps: [
    ...OPEN("junho", "day2", [
      { when: BOARD, text: (s) => MT("junho")(s) ? "Jun-ho stands beneath the board with his tablet held up beside it, comparing, his lips moving very slightly." : "A neat boy with a stylus behind his ear stands beneath the board with his tablet held up beside it, comparing, his lips moving very slightly." }]),
    { say: "junho", text: "\"A hundred and forty-four. The first year in placement order, from a hundred and seven down. I've timed people finding themselves: two minutes eleven on average. With the index, forty seconds.\"" },
    LEARN("junho_x_board_index"),
    { when: BEF(9), say: "junho", text: "\"I showed it to the girl with the stamp. She said it was 'cute'.\" A pause while he decides what that was. \"I've filed it under feedback, unclassified. Orientation is at nine. I'll be in the front row; it has the best view of the hologram table.\"" },
    { when: AFT(9), say: "junho", text: "\"Orientation explained the ladder in twenty-six minutes. The board explains it in one look, if you already understand it. I've noted the gap. Classes start tomorrow; the timetable is on the Lecture Hall door.\"" },
    { choice: [
      { text: "\"Can I see the index?\"", steps: [{ say: "rowan", text: "\"Can I see the index?\"" }, { text: "He hands you the tablet. Every first-year by surname, with a rank and a column headed SAY IT. The rows are very clean. Your own name takes you four seconds. Beside it he has written it the way the roll call said it, and a second version, smaller, the way you say it." }, LEARN("junho_x_board_index"), { say: "junho", text: "\"Four seconds. That's a good result. The second spelling is yours. I asked people. I didn't ask you; I'm sorry. I asked how you'd said it on the ferry.\"" }, AFF("junho", 1, "Looked at the index properly"), NOTE("junho", "His index to the ladder board has a column for how each name is said. He wrote Rowan's the way Rowan says it.")] },
      { text: "\"It's fine, leave it. Nobody needs an index.\"", steps: [{ say: "rowan", text: "\"It's fine, leave it. Nobody needs an index.\"" },
        { say: "junho", text: "\"'It's fine, leave it.'\" He repeats it the way one reads out an error message. \"That is what people say just before it stops being fine.\"" },
        LEARN("junho_dislike_2"), AFF("junho", -1, "Said it's fine, leave it")] },
      { text: "\"Cute is a compliment, Jun-ho.\"", steps: [{ say: "rowan", text: "\"Cute is a compliment, Jun-ho.\"" }, { say: "junho", text: "\"Is it?\" He considers this seriously. \"Then it's a compliment about the index and not the design. I'll accept half.\"" },
        { choice: [
          { text: "\"Half's a good start.\"", steps: [{ say: "rowan", text: "\"Half's a good start.\"" }, { say: "junho", text: "\"It's fifty percent. I'll log it.\"" }] },
          { text: "\"Honestly, it's perfect already. You can stop working on it.\"", steps: [{ say: "rowan", text: "\"Honestly, it's perfect already. You can stop working on it.\"" }, { say: "junho", text: "\"Perfect.\" He says it as if testing the weight. \"It's version four. Nothing is perfect at version four. If it were, I'd have to stop.\"" }, { text: "He saves the file anyway. Twice." }, AFF("junho", -1, "Said it was perfect already")] }] }] },
      { text: "\"Who's moved already?\"", when: AFT(9), steps: [{ say: "rowan", text: "\"Who's moved already?\"" }, { say: "junho", text: "\"Eleven first-years have challenged. Six won. The board clatters every time a result is stamped. By tonight the bottom block will be in a different order and nobody will remember the first one. I've kept the first one.\"" }] }] },
    ...CLOSE("junho", "day2", { desc: true, lines: ["\"Forty seconds. Thirty-eight, with you. You already knew where to look.\""] })
  ]
});

// Ortsfassungen (99-talk-route.js): die Grundfassung oben spielt unter dem Board auf dem Quad; Sleeve & Binder (in einer Lücke der
// Rare-Tour), das Tor mit den Kartons, die Student Lounge am Abend und die Lobby vor zehn haben je ein eigenes Gespräch
STORY.talkHome.junho_day2 = ["quad"];
scene("talk_junho_day2@card_shop", {
  steps: [
    ...OPEN("junho", "day2@card_shop", [
      { text: (s) => MT("junho")(s) ? "In the Sleeve & Binder, Jun-ho stands at the accessories wall holding two packs of card sleeves side by side at eye level, like a man comparing two contracts." : "In the Sleeve & Binder, a neat boy with a stylus behind his ear stands at the accessories wall holding two packs of card sleeves side by side at eye level, like a man comparing two contracts." }]),
    { say: "junho", text: "\"An observation: the Rare tour has a gap in it. A proposed adjustment: fill it with sleeves.\"" },
    { say: "junho", text: "\"Forty sleeves in each. This brand is a millimeter thicker per stack. Over a whole deck, that's nearly one card of difference in the hand.\" He looks at you to see whether this has landed. \"Nobody else in here finds that alarming.\"" },
    { choice: [
      { text: "\"Just grab whatever's cheapest. Sleeves are sleeves.\"", steps: [{ say: "rowan", text: "\"Just grab whatever's cheapest. Sleeves are sleeves.\"" }, { say: "junho", text: "\"'Sleeves are sleeves.'\" He repeats it the way one reads back a bug report. \"That is what people say just before their deck stops shuffling.\"" }, AFF("junho", -1, "Said sleeves are sleeves")] },
      { text: "Hold one stack level while he measures the other.", steps: [{ text: "You hold the stack flat on your palm. He lays a little steel ruler against both and reads them twice, his lips moving." },
        { say: "junho", text: "\"You hold things level. That's rarer than you'd think.\" He writes something down. \"I've credited you. Column four: assistance.\"" },
        AFF("junho", 2, "Held the stack level for me"), NOTE("junho", "Measures card sleeves by the stack at the Sleeve & Binder; one brand is a millimeter thicker per forty. Rowan held the stack level for him.")] },
      { text: "\"Which ones are you getting?\"", steps: [{ say: "rowan", text: "\"Which ones are you getting?\"" }, { say: "junho", text: "\"Neither, today. Today I'm measuring. Buying is a separate step.\" A pause. \"People combine them. That's how they end up with the thick ones.\"" }, AFF("junho", 1, "Asked about the sleeves")] }] },
    ...CLOSE("junho", "day2@card_shop", { lines: ["\"Still measuring. Version two of the measurement. The first one had my thumb in it.\""] })
  ]
});
scene("talk_junho_day2@main_gate", {
  steps: [
    ...OPEN("junho", "day2@main_gate", [
      { text: (s) => MT("junho")(s) ? "Just inside the main gate, Jun-ho has lined up a row of cardboard boxes along the low wall, exactly a hand's width apart, and is labeling them one by one before he carries them in." : "Just inside the main gate, a neat boy with a stylus behind his ear has lined up a row of cardboard boxes along the low wall, exactly a hand's width apart, and is labeling them one by one before he carries them in." }]),
    { say: "junho", text: "\"The boxes came yesterday. The labels came today. Today they become a system.\"" },
    { say: "junho", text: "\"Box one: sets. Box two: sets, continued. Box three: undecided.\" He pats it. \"It's the heaviest. That's an observation, not a judgment.\"" },
    { choice: [
      { text: "\"What goes in 'undecided'?\"", steps: [{ say: "rowan", text: "\"What goes in 'undecided'?\"" }, { say: "junho", text: "\"Cards I haven't decided about. Some for a week.\" He considers. \"Some for good. It's the most interesting box. I don't open it in public.\"" }, AFF("junho", 1, "Asked about the undecided box")] },
      { text: "Stack the boxes for him so they're out of the way.", steps: [{ text: "You stack the boxes neatly, three high, against the wall. It takes about ten seconds and looks very tidy." },
        { say: "junho", text: "\"That's — a stack.\" He takes them down again, one at a time, and puts them back in a row, a hand's width apart. \"Thank you. It's a row. It was a row.\"" },
        AFF("junho", -1, "Stacked my row")] },
      { text: "Carry a box in for him.", steps: [{ say: "junho", text: "\"Lifting: welcome.\" A pause. \"Box two, please. Box three goes last. It needs to be sure where it's going.\"" },
        { text: "You carry box two across the avenue and up the steps of the Rare Hall, and set it down where he points, which is a very particular square of floor." },
        { say: "junho", text: "\"Thank you. It's in the right place. That's the whole job.\"" },
        AFF("junho", 2, "Carried a box for me"), NOTE("junho", "Labels his card boxes on the wall by the main gate before carrying them into the Rare Hall. The heaviest box is labeled UNDECIDED.")] }] },
    ...CLOSE("junho", "day2@main_gate", { lines: ["\"Box three is still undecided. I find that I respect it.\""] })
  ]
});
scene("talk_junho_day2@student_lounge", {
  steps: [
    ...OPEN("junho", "day2@student_lounge", [
      { text: (s) => MT("junho")(s) ? "In the student lounge, Jun-ho has a board game open on the low table and is counting its pieces into little piles of ten, beside an index card headed MISSING." : "In the student lounge, a neat boy with a stylus behind his ear has a board game open on the low table and is counting its pieces into little piles of ten, beside an index card headed MISSING." }]),
    { say: "junho", text: "\"The lounge has twelve games. I've opened five. An observation: three of them are missing pieces.\"" },
    { say: "junho", text: "\"This one is short one red pawn. A proposed adjustment: a red button.\" He holds one up. \"Nobody has approved the button. I'm waiting for a quorum.\"" },
    { choice: [
      { text: "\"Play one with me, button and all.\"", steps: [{ say: "rowan", text: "\"Play one with me, button and all.\"" },
        { text: "You play a round with the red button standing in for the pawn. It keeps rolling off the board, and on the third time he declares, quite seriously, a house rule: a pawn that leaves the board on its own has gone for a walk, and may come back." },
        { say: "junho", text: "\"A house rule.\" He writes it on the index card. \"I've always wanted one with a reason.\"" },
        AFF("junho", 2, "Played a game with the button"), NOTE("junho", "Counted the pieces of the student lounge's board games on the second evening. Made a house rule with Rowan for a red button standing in for a missing pawn.")] },
      { text: "\"Who's the quorum?\"", steps: [{ say: "rowan", text: "\"Who's the quorum?\"" }, { say: "junho", text: "\"Anybody who'll play it. So far: one. Me.\" Gravely: \"A quorum of one is called a decision. I don't trust those.\"" }, AFF("junho", 1, "Asked about the quorum")] },
      { text: "\"Just throw out the broken ones.\"", steps: [{ say: "rowan", text: "\"Just throw out the broken ones.\"" }, { say: "junho", text: "\"They're not broken. They're incomplete.\" He puts the lid on very gently. \"Most things are, at version one.\"" }, AFF("junho", -1, "Said to throw them out")] }] },
    ...CLOSE("junho", "day2@student_lounge", { lines: ["\"Still one red button. Still no quorum. I'm patient; the game is older than I am.\""] })
  ]
});
scene("talk_junho_day2@rare_lobby", {
  steps: [
    ...OPEN("junho", "day2@rare_lobby", [
      { text: (s) => MT("junho")(s) ? "In the Rare Hall lobby, Jun-ho sits on a bench with his tablet on his knees, copying out tomorrow's timetable in his own format, a column for every bell." : "In the Rare Hall lobby, a neat boy with a stylus behind his ear sits on a bench with his tablet on his knees, copying out tomorrow's timetable in his own format, a column for every bell." }]),
    { say: "junho", text: "\"Sorting makes me hum, and our room has an agreement about humming after nine. So I sort down here.\"" },
    { say: "junho", text: "\"Tomorrow: classes. The timetable on the Lecture Hall door changed twice since breakfast. I've copied it three times. The third copy is the one I believe.\"" },
    { choice: [
      { text: "\"It's nearly ten. Stop planning and relax.\"", steps: [{ say: "rowan", text: "\"It's nearly ten. Stop planning and relax.\"" }, { say: "junho", text: "\"This is relaxing.\" He looks at the tablet, then at you, a little lost. \"This is the planning I do so that tomorrow can be relaxing. It's the same thing at different times.\"" }, AFF("junho", -1, "Told me to stop planning")] },
      { text: "\"Patch report for today?\"", steps: [{ say: "rowan", text: "\"Patch report for today?\"" },
        { say: "junho", text: "\"Patch report.\" He sits up, plainly pleased to be asked. \"The index found everybody. I said good morning before the observation four times. One box is still undecided.\" A pause. \"Proposed adjustment: none. I'm getting used to saying that.\"" },
        AFF("junho", 2, "Asked for my patch report"), NOTE("junho", "Gives a \"patch report\" on his own day if anybody asks for one. Rowan did.")] },
      { text: "\"Which version of the timetable is right?\"", steps: [{ say: "rowan", text: "\"Which version of the timetable is right?\"" }, { say: "junho", text: "\"The third. It agrees with the second about everything except Thursday.\" He taps the column. \"Thursday is in dispute.\"" }, AFF("junho", 1, "Asked about the timetable")] }] },
    ...CLOSE("junho", "day2@rare_lobby", { lines: ["\"Ten minutes to ten. A proposed adjustment: bed. Approved.\""] })
  ]
});

scene("talk_junho_classes", {
  steps: [
    ...OPEN("junho", "classes"),
    { when: D3, say: "junho", text: "\"Lore and History. Professor Ashdown says flavor text is evidence, and we're to weigh it like evidence.\" A small approving nod. \"I've started weighing it. Most of it is light.\"" },
    { when: D5, say: "junho", text: "\"Card Design Basics. Chuck asked for a volunteer card and I gave him mine. He redesigned it on a napkin.\" Shorter, stiffer: \"It's better. The napkin is better. I said, 'Thank you, that's correct,' and didn't speak until lunch.\"" },
    Object.assign({}, LEARN("junho_x_napkin_redesign"), { when: D5 }),
    { when: D3, say: "junho", text: "\"I weighed my own flavor text next. It was two sentences about a storm.\" He squares the cards. \"It is now one sentence. The storm didn't need the second one.\"" },
    { when: D5, say: "junho", text: "\"I've drafted a patch: when something I made is improved in front of people, I say thank you first and think afterward. Version one is going badly.\"" },
    LEARN("junho_4"),
    { when: D3, say: "junho", text: "\"This afternoon the Club Fair. The Design Guild has a table. I've seen their sign-up sheet. I'm trying not to think about it.\"" },
    { when: D5, say: "junho", text: "\"Tonight there's a bonfire on your beach. Teobalt has a rota for the wood. I've been assigned 'presence'. I'm not sure how to do presence.\"" },
    { choice: [
      { text: "\"What did the napkin change?\"", when: D5, steps: [{ say: "rowan", text: "\"What did the napkin change?\"" }, { say: "junho", text: "\"One word. 'May' instead of 'must'.\" He looks at a point somewhere past you. \"Mine was correct and still. With 'may', it moves. I don't yet know how to see that.\"" }, LEARN("junho_x_napkin_redesign"), AFF("junho", 1, "Asked about the napkin"), NOTE("junho", "Chuck redesigned his first card on a napkin by changing one word; it was better, and he does not yet know how to see why.")] },
      { text: "\"Light how?\"", when: D3, steps: [{ say: "rowan", text: "\"Light how?\"" }, { say: "junho", text: "\"A card that says it was forged by a cruel mage, and does one damage. The mage is doing a great deal of work.\"" }] },
      { text: "\"Presence just means staying.\"", when: D5, steps: [{ say: "rowan", text: "\"Presence just means staying.\"" }, { say: "junho", text: "\"Staying.\" He writes it down. \"That's simpler than I'd feared. Thank you. That was specific.\"" }, AFF("junho", 1, "Explained presence")] },
      { text: "\"Thanking people first is a good patch.\"", when: D5, steps: [{ say: "rowan", text: "\"Thanking people first is a good patch.\"" }, { say: "junho", text: "\"Thank you.\" He stops. \"...That was the patch. It worked. It was specific, and it was in time.\"" }, AFF("junho", 1, "Encouraged the patch")] },
      { text: "\"Go and fix the Guild's sheet. You know you want to.\"", when: D3, steps: [{ say: "rowan", text: "\"Go and fix the Guild's sheet. You know you want to.\"" }, { say: "junho", text: "\"I'd have to be asked.\" A pause. \"I could arrange to be asked. That's not the same as fixing it unasked. I've thought about this.\"" }] }] },
    ...CLOSE("junho", "classes", { desc: true, lines: [{ w: D5, t: "\"Patch one point one. Thank you, then a breath, then the rest. Testing well.\"" }, { w: D3, t: "\"Still one sentence. I've weighed it again. It's holding.\"" }] })
  ]
});

scene("talk_junho_club_fair", {
  steps: [
    ...OPEN("junho", "club_fair", [
      { when: FAIR, text: (s) => MT("junho")(s) ? "Jun-ho stands at the Design Guild's table straightening their sign-up sheet, which nobody asked him to do and which is now much better." : "A neat boy with a stylus behind his ear stands at the Design Guild's table straightening their sign-up sheet, which nobody asked him to do and which is now much better." }]),
    { say: "junho", text: "\"I've joined the Design Guild and offered to redo their sign-up sheet. They said yes to the first and 'please, if you like' to the second.\" He looks pleased. \"That's a yes with a qualifier.\"" },
    LEARN("junho_x_design_guild"),
    { say: "junho", text: (s) => "\"The theater club's banner was painted on the spot by " + NM_(s, "eloise", "a girl in a red beret") + ". The Judge Circle has a laminated sign. The swim squad has a whistle. Those are three very different design philosophies.\"" },
    { say: "junho", text: "\"The banner was painted instead of joining anything. I watched. Her letters aren't level.\" A pause. \"It doesn't matter at all. I can't explain why it doesn't.\"" },
    LEARN("eloise_x_theater_banner"),
    TELL("junho", "eloise_x_theater_banner"),
    { choice: [
      { text: "\"You like the way she paints.\"", steps: [{ say: "rowan", text: "\"You like the way she paints.\"" }, { say: "junho", text: "\"I like that it's wrong and works. I'd like to know how.\" Shorter, stiffer: \"That's all. That's the whole observation.\"" }, LEARN("junho_x_eloise_banner"), NOTE("junho", "Watched Eloise paint the theater banner with crooked letters at the Club Fair, and could not explain why it did not matter."),
        { choice: [
          { text: "\"You talk about her banner a lot, for one observation.\"", steps: [{ say: "rowan", text: "\"You talk about her banner a lot, for one observation.\"" }, { say: "junho", text: "\"That isn't —\" A stop, a restart. \"That's a different observation. I didn't make it.\"" }, { text: "His ears have gone a careful, even red, and he does not mention the banner again." }, AFF("junho", -1, "Teased me about the painter")] },
          { text: "\"Ask her, then. She'd probably tell you.\"", steps: [{ say: "rowan", text: "\"Ask her, then. She'd probably tell you.\"" }, { say: "junho", text: "\"She'd probably tell me something. I'd have to decode it.\" He seems almost to look forward to that." }] }] }] },
      { text: "\"Which club would you join, if not design?\"", steps: [{ say: "rowan", text: "\"Which club would you join, if not design?\"" }, { say: "junho", text: "\"I considered the gardening club. The beds are labeled. Somebody else labeled them.\" A long pause. \"It would be strange, to be somewhere that's already finished.\"" }, AFF("junho", 1, "Asked what else he would join")] },
      { text: "\"What does the Design Guild actually do?\"", steps: [{ say: "rowan", text: "\"What does the Design Guild actually do?\"" }, { say: "junho", text: "\"Tuesday evenings in the Design Lab. One card a week, from blank to finished, in front of everybody. Second-years review it. It's terrifying. I've never wanted anything more.\"" },
        { choice: [
          { text: "\"Terrifying's good. It means it matters.\"", steps: [{ say: "rowan", text: "\"Terrifying's good. It means it matters.\"" }, { say: "junho", text: "\"That's... a usable definition. I'll adopt it provisionally.\"" }] },
          { text: "\"Just bring something good enough. Nobody expects a masterpiece in week one.\"", steps: [{ say: "rowan", text: "\"Just bring something good enough. Nobody expects a masterpiece in week one.\"" }, { say: "junho", text: "\"Good enough.\" He looks at the sign-up sheet he redid. \"Other people bring good enough, and then it's good enough.\" Quietly: \"I haven't found that setting.\"" }, AFF("junho", -1, "Said good enough would do")] }] }] }] },
    ...CLOSE("junho", "club_fair", { desc: true, lines: ["\"The Guild's sheet is on version two. Version two has columns.\""] })
  ]
});

scene("talk_junho_bonfire", {
  steps: [
    ...OPEN("junho", "bonfire"),
    { when: D5, say: "junho", text: "\"There's a bonfire on the Commons beach. I went at seven, stood at the edge, counted the logs and came back. Fourteen logs. It seemed well built.\"" },
    { when: D5, say: "junho", text: "\"I'm told that isn't how one goes to a bonfire.\"" },
    { when: AND(D6, NF("bf_light_late")), say: "junho", text: "\"Teobalt says the bonfire went to schedule within four minutes. He was very moved. He made me read the schedule afterward so that I could be moved too.\"" },
    { when: AND(D6, F("bf_light_late")), say: "junho", text: "\"Teobalt says the bonfire was lit late, because of a stew. He made me read the schedule afterward, so that I could see where the stew should have gone.\"" },
    Object.assign({}, LEARN("teobalt_x_bonfire_on_time"), { when: AND(D6, NF("bf_light_late")) }),
    Object.assign({}, TELL("junho", "teobalt_x_bonfire_on_time"), { when: AND(D6, NF("bf_light_late")) }),
    { when: D6, say: "junho", text: "\"I went for a while. I counted the logs. Fourteen. Then I came back. I'm told that isn't how one goes to a bonfire.\"" },
    LEARN("junho_x_counted_logs"),
    // Ab neun steht er samstags selbst im Laden (91-ambient.js); an Tag 2 war er schon einmal am Zubehörregal dort
    { when: AND(D6, (s) => !(H.at_ && H.at_("junho", "card_shop")(s))), say: "junho", text: "\"Today: the town. The Sleeve & Binder opens at nine. I've been in once, for the sleeves. Today I'm going for the singles. They're sorted by color. I'm going to look at them the way other people look at a sunset.\"" },
    { when: AND(D6, (s) => !!H.at_ && H.at_("junho", "card_shop")(s)), say: "junho", text: "\"Today: the singles.\" He lowers his voice; the binders are right there. \"They're sorted by color. I've been looking at them the way other people look at a sunset.\"" },
    { choice: [
      { text: "\"Next time, stay past the logs.\"", steps: [{ say: "rowan", text: "\"Next time, stay past the logs.\"" }, { say: "junho", text: "\"What happens past the logs?\"" }, { say: "rowan", text: "\"People.\"" }, { say: "junho", text: "\"Ah.\" He writes it down. \"Patch: stay past the logs. There's one every Friday, I'm told. Scheduled.\"" }, LEARN("junho_x_counted_logs", "junho_4"), AFF("junho", 1, "Told him to stay past the logs"), NOTE("junho", "Went to the Bonfire Mixer, counted the logs and left. Has a patch scheduled for next time: \"stay past the logs\".")] },
      { text: "\"Counting the logs is one way of going.\"", steps: [{ say: "rowan", text: "\"Counting the logs is one way of going.\"" }, { say: "junho", text: "\"Is it? Teobalt said that too. I think he was being kind. I think you are too. I'll accept both.\"" }] }] },
    ...CLOSE("junho", "bonfire", { desc: true, lines: ["\"Fourteen. I'm fairly sure. One of them may have been a person sitting very still.\""] })
  ]
});

scene("talk_junho_town", {
  steps: [
    ...OPEN("junho", "town"),
    { say: "junho", text: "\"The Sleeve & Binder sorts its singles by color, then by cost, then by nothing. I offered to fix the third part. Dex said the third part is 'the charm'.\"" },
    { say: "junho", text: "\"I've been thinking about it for an hour. It may be the charm. I find that very upsetting.\"" },
    LEARN("junho_5"),
    { say: "junho", text: "\"Mikoto bought sleeves with skeletons on them. He asked three times whether they're legal for tournaments. They are. He's very happy.\"" },
    LEARN("mikoto_x_skeleton_sleeves"),
    TELL("junho", "mikoto_x_skeleton_sleeves"),
    { when: D7, say: "junho", text: "\"This afternoon, the beach. There's a volleyball net. I've been told not to measure it. I've packed the tape measure anyway; you don't leave a tool at home because of a feeling.\"" },
    { choice: [
      { text: "\"Did you buy anything?\"", steps: [{ say: "rowan", text: "\"Did you buy anything?\"" }, { say: "junho", text: "\"Labels. Two hundred.\" He shows you the roll with real tenderness. \"They're the good kind. They come off clean. And one booster, to see how the store folds the wrapper.\"" }, { text: "He shows you the booster; it is unopened." }, { say: "junho", text: "\"I'll open it when I know what I'm testing.\"" }, LEARN("junho_x_unopened_booster", "junho_like_3"), NOTE("junho", "Bought two hundred labels and one booster in town, and will not open the booster until he knows what he is testing.")] },
      { text: "\"Leave the charm alone.\"", steps: [{ say: "rowan", text: "\"Leave the charm alone.\"" }, { say: "junho", text: "\"Yes.\" Then, again: \"Yes. That's the note. That was a good note.\"" }, AFF("junho", 1, "Gave him a good note")] },
      { text: "\"Anything good in the singles?\"", steps: [{ say: "rowan", text: "\"Anything good in the singles?\"" }, { say: "junho", text: "\"One binder at the back, second-hand, that the owner says is 'for later'. I don't know what later means in a card shop. It sounded deliberate. I've written it down.\"" }] }] },
    ...CLOSE("junho", "town", { desc: true, lines: ["\"Color, then cost, then nothing. I've stopped minding. I'm told that's the charm working.\"", { w: KN("junho_x_unopened_booster"), t: "\"The booster is still unopened. I'm close to a hypothesis.\"" }] })
  ]
});

scene("talk_junho_beach", {
  steps: [
    ...OPEN("junho", "beach", [
      { text: (s) => MT("junho")(s) ? "Jun-ho stands by the volleyball net with a tape measure, apparently at nobody's request." : "A neat boy with a stylus behind his ear stands by the volleyball net with a tape measure, apparently at nobody's request." }]),
    { say: "junho", text: "\"The net is four centimeters lower on the sea side. The sand slopes. Nobody noticed, because the game is still fun.\" As if reporting a serious finding: \"That's interesting. The flaw doesn't matter to anybody but me.\"" },
    LEARN("junho_5"),
    { say: "junho", text: "\"Teobalt has a sun-cream rota. I signed it in the wrong column on purpose. It's a joke. I've told him it's a joke. He's laughing on the inside; I can tell from the clipboard.\"" },
    LEARN("junho_x_rota_joke", "teobalt_x_rotas"),
    TELL("teobalt", "junho_x_rota_joke"),
    { choice: [
      { text: "\"Want to play? Four centimeters and all.\"", steps: [{ say: "rowan", text: "\"Want to play? Four centimeters and all.\"" }, { say: "junho", text: "\"Badly?\"" }, { say: "rowan", text: "\"Very badly.\"" }, { say: "junho", text: "\"...Then yes. That's an acceptable specification.\"" }, { text: "He is, in fact, terrible. He loses every point with a small precise nod, as if confirming a hypothesis, and he stays until the end." }, LEARN("junho_x_bad_volleyball"), AFF("junho", 2, "Got him to play, flaw and all")] },
      { text: "\"You made a joke.\"", steps: [{ say: "rowan", text: "\"You made a joke.\"" }, { say: "junho", text: "\"I did. Version one. It landed with one person out of one.\" A very small smile. \"That's a hundred percent. I'm not going to test it again.\"" },
        { choice: [
          { text: "\"See? You're not such a robot after all.\"", steps: [{ say: "rowan", text: "\"See? You're not such a robot after all.\"" }, { say: "junho", text: "\"Not such a —\" The smile goes, neatly, like something filed. \"I know what people call me. It's kind of you to update it.\"" }, { text: "He looks back at the net and measures it again with his eyes." }, LEARN("junho_dislike_4"), AFF("junho", -1, "Said I wasn't such a robot")] },
          { text: "\"A hundred percent. Retire undefeated.\"", steps: [{ say: "rowan", text: "\"A hundred percent. Retire undefeated.\"" }, { say: "junho", text: "\"That's the plan.\" Briefly, the smile again." }] }] }] }] },
    ...CLOSE("junho", "beach", { desc: true, lines: [{ w: COVE("junho"), t: "\"Still four centimeters. I've stopped minding. Mostly.\"" }] })
  ]
});

scene("talk_junho_week2", {
  steps: [
    ...OPEN("junho", "week2"),
    { when: D8, say: "junho", text: "\"The first printed sheet. I stood next to it from twenty to eight with the index. Seventeen people used it. Two said thank you. One asked whether I worked for the board.\"" },
    Object.assign({}, LEARN("junho_x_board_index"), { when: D8 }),
    { when: D8, say: "junho", text: "\"I said no. Then I said, not yet.\" A pause, examining that. \"I don't know why I said 'not yet'. I'll find out.\"" },
    Object.assign({}, LEARN("junho_x_board_ambition"), { when: D8 }),
    { when: (s) => s.day > 8, say: "junho", text: "\"The printed sheet comes out on Mondays. The pencil arrows people draw on it are not standardized. I've drafted a key. I haven't posted it. It's on version three.\"" },
    { say: "junho", text: "\"Patch report: I've changed how I say good morning. The previous version was testing as cold. Teobalt says the new one is warmer by a degree. I'm aiming for three.\"" },
    LEARN("junho_4"),
    { choice: [
      { text: "\"Go on, then. Say it.\"", steps: [{ say: "rowan", text: "\"Go on, then. Say it.\"" }, { say: "junho", text: "\"Good morning, Rowan.\" Carefully, with a full stop at the end." }, { say: "rowan", text: "\"That's at least two degrees.\"" }, { say: "junho", text: "\"Thank you. That was specific and kind. Those are the two things.\"" }, AFF("junho", 2, "Tested his good morning"),
        { choice: [
          { text: "\"Try it on Teobalt next.\"", steps: [{ say: "rowan", text: "\"Try it on Teobalt next.\"" }, { say: "junho", text: "\"He's the control group. He gets the old version, so I can compare.\"" }] },
          { text: "\"Maybe a bit less full stop. People can hear the punctuation.\"", steps: [{ say: "rowan", text: "\"Maybe a bit less full stop. People can hear the punctuation.\"" }, { say: "junho", text: "\"They can hear —\" He stops. \"Noted. I'll remove a degree of punctuation.\"" }, { text: "He does not say good morning to anybody else while you are there." }, AFF("junho", -1, "Said people can hear the punctuation")] }] }] },
      { text: "\"You'd be good at running the board.\"", steps: [{ say: "rowan", text: "\"You'd be good at running the board.\"" }, { say: "junho", text: "\"I'd make it legible. Legible isn't always kind. A board where everybody can find themselves in four seconds is a board where nobody can fail to.\"" }, LEARN("junho_x_legible_unkind"), NOTE("junho", "Is beginning to think a perfectly legible ladder board might be an unkind one."),
        { choice: [
          { text: "\"You sound like my aunt doing her taxes.\"", steps: [{ say: "rowan", text: "\"You sound like my aunt doing her taxes.\"" }, { say: "junho", text: "\"Is that a compliment?\" A pause. \"I don't know your aunt. I can't calibrate it.\"" }, { text: "He writes something down and does not show you what." }, LEARN("junho_dislike_3"), AFF("junho", -1, "Made a joke I couldn't decode")] },
          { text: "\"Then make it legible and kind. Two things.\"", steps: [{ say: "rowan", text: "\"Then make it legible and kind. Two things.\"" }, { say: "junho", text: "\"Two things. You keep giving me two things.\"" }] }] }] },
      { text: "\"Who's climbing, by the sheet?\"", steps: [{ say: "rowan", text: "\"Who's climbing, by the sheet?\"" }, { say: "junho", text: "\"The bottom block, mostly; there's room to climb there. Eberhart, slowly and correctly. The Commons, more than anybody expected. Somebody draws the arrows for the Commons in pencil before eight. They're very well drawn.\"" },
        { choice: [
          { text: "\"Post your key. People would use it.\"", steps: [{ say: "rowan", text: "\"Post your key. People would use it.\"" }, { say: "junho", text: "\"Would they?\" He considers it. \"I'll post it. Small. Bottom corner.\"" }] },
          { text: "\"Send your mom the sheet. She'd be proud of the key.\"", steps: [{ say: "rowan", text: "\"Send your mom the sheet. She'd be proud of the key.\"" }, { say: "junho", text: "\"She'd mark it.\" Flatly. \"In red, on Sunday. She calls on Sundays.\"" }, { text: "He closes the cover of the tablet rather quickly." }, LEARN("junho_dislike_6"), AFF("junho", -1, "Brought up my mother")] }] }] },
      { text: "Leave him to his patches.", steps: [] }] },
    ...CLOSE("junho", "week2", { desc: true, lines: ["\"Good morning.\" A pause. \"Two and a half degrees, I'm told.\""] })
  ]
});

// ───────── Cas ─────────
MEETS.cas = [
  { say: "cas", alias: AL.cas, text: "\"And joining us now, folks, the Wildcard himself.\" An open hand passes you to an invisible colleague. \"Caspian Abernathy. Cas, off air. The microphone isn't plugged into anything; I'll save you asking.\"" },
  LEARN("cas_1", "cas_2"),
  TELL("cas", "rowan_x_wildcard"),
  MET("cas", FULL.cas)
];
DESC.cas = "A boy with a long scarf and a microphone clipped to his lapel turns toward you with one hand already open, like a man about to introduce you to a stadium.";
// Rowans heutige Zeile auf der Leiter (50l-ladder.js); unten ist der Erstjahresblock 107–144
const LINE_OF = (s) => { try { return (STORY.ladder && STORY.ladder.my(s)) || 143; } catch (e) { return 143; } };
POOL.cas = [
  { w: HASE("cas"), t: (s) => { const e = NEXTE(s, "cas"); return "\"Coming up, folks: " + e.what + ", " + e.when + ", " + e.where + ". The box will be there. The box is always there.\""; } },
  { w: AND(AMB("rafa", "kitchen"), MT("rafa")), t: "\"Rafa's down in Mama's kitchen till six. If you walk past, he'll feed you. That's not a warning. It's a forecast.\"" },
  { w: AND(FROM(9), (s) => DOW(s) === 1 || DOW(s) === 4), t: "\"The Top Deck's live tonight, folks, seven o'clock, from the studio. Ladder predictions, ones to watch, a rules quiz. Bex reads the bottom of the board too. Nobody else does.\"" },
  { w: AND(MORN, (s) => DOW(s) === 2 || DOW(s) === 5), t: "\"Ferry day! The Second Chance comes in mid-morning and goes out at midday. Post, parcels, everybody's shopping from the mainland. I'll be on the pier. Somebody has to see her in properly.\"" },
  { w: EVE, t: "\"And out at Mulligan Point the lamp's on, folks. No crowd, no replays, no days off. The longest-running show on the island, and it's never once asked for applause.\"" },
  { w: WKE, t: "\"The board's top line hasn't moved all season, folks. Mann, first, two years running. She's off the island again this weekend, playing for money. The box would give a great deal to call one of those.\"" },
  { w: FROM(3), t: (s) => "\"And " + (LINE_OF(s) > 106 ? "from the bottom of the ladder, a brave move by the Wildcard, climbing a rung at a time." : LINE_OF(s) > 40 ? "from the middle of the ladder, folks, the Wildcard, who started at the bottom and has apparently lost the map." : "near the top of the ladder, folks, the Wildcard. The box would like it known that it called his very first match.") + " The box is keeping an eye. The box keeps two.\"" },
  { t: "\"Back to you in the studio, folks.\" Off air, quietly: \"Hi. It's nice to see you.\"" }
];

scene("talk_cas_post_placement", {
  steps: [
    ...OPEN("cas", "post_placement", [
      { text: (s) => MT("cas")(s) ? "On a bollard at the Academy pier Cas sits with his long scarf over his knees, watching the ferry being made ready to leave. The microphone is clipped back on his lapel." : "On a bollard at the Academy pier a boy with a long scarf sits with his knees drawn up, watching the ferry being made ready to leave. There is a microphone clipped to his lapel." }]),
    { say: "cas", text: "\"And she's making ready to go, folks, the Second Chance, a lovely line coming off the stern —\" He stops. \"Sorry. I've been quiet for three games. It's all coming out at once.\"" },
    LEARN("cas_1"),
    { say: "cas", text: "\"Two and one, no microphone. I lost the first to Teobalt, on time management. He played with a pocket watch open on the felt. Then I beat Victoria, who said 'thank you, that was very thorough', and Ed Venture from the Commons, who watched a bird in the roof the whole time.\"" },
    LEARN("cas_x_placement", "cas_x_placement_r1", "cas_x_placement_r2", "teobalt_x_pocket_watch", "victoria_x_placement"),
    { when: NOT(KN("cas_x_dreads_quiet_duel")), say: "cas", text: "\"The judges took the microphone off me at the door. Exam rules. I played three games in silence and I could hear my own breathing. I'd forgotten I did it.\"" },
    { when: KN("cas_x_dreads_quiet_duel"), say: "cas", text: "\"You know I was dreading the quiet. It was worse than I thought, and then, about turn six of the second game, it was better. I could hear the cards. They're very loud, cards. Nobody tells you.\"" },
    LEARN("cas_x_no_mic_placements"),
    { when: F("isle_cas_booked"), say: "cas", text: "\"And you booked a replay. Right.\" The voice comes on like a lamp. \"Game two. Abernathy at the table, no microphone, and for the first time in his life the only commentary is the sound of his own cards. Folks, it's deafening.\"" },
    { when: F("isle_cas_booked"), say: "cas", text: "\"...And he wins it anyway. Not prettily. Quietly.\" The ordinary voice, careful on the consonants: \"Thank you. It m-matters. That you listened.\"" },
    Object.assign({}, LEARN("cas_7"), { when: F("isle_cas_booked") }),
    Object.assign({}, AFF("cas", 1, "Listened to the replay he had booked"), { when: F("isle_cas_booked") }),
    { when: F("isle_cas_booked"), flag: "talk_cas_replay" },
    { when: W3, say: "cas", text: (s) => "\"And the Wildcard? " + P(s).rec + " on his first real table. Unbeaten, folks. The box has it written down. The box underlined it, which the box never does.\"" },
    { when: W2, say: "cas", text: (s) => "\"And the Wildcard? " + P(s).rec + " on his first real table. The box has it written down. The box is quietly impressed.\"" },
    { when: RL, say: "cas", text: (s) => "\"And the Wildcard? " + P(s).rec + " on his first real table. The box has seen worse debuts. Most of them were its own.\"" },
    { when: RANA_W, say: "cas", text: "\"And the first one, against Rana Marika, from the Commons. She's done this year once already. Beating her on your first table: that's a headline, folks, in a small font.\"" },
    TELL("cas", "rowan_x_placement_record", "rowan_x_first_table"),
    { choice: [
      { text: "Do his voice: \"And the Wildcard is, folks, VERY impressed.\"", steps: [{ say: "rowan", text: "\"And the Wildcard is, folks, VERY impressed.\"" },
        { text: "The smile stays. Everything behind it goes somewhere else." },
        { say: "cas", text: "Off air, carefully: \"Please don't do the voice.\" A breath. \"It's m-mine.\" The catch, half a second on the m. \"About the only thing that is.\"" },
        LEARN("cas_dislike_3"), AFF("cas", -2, "Did an impression of his voice")] },
      { text: "\"Do you love boats, or just this one?\"", steps: [{ say: "rowan", text: "\"Do you love boats, or just this one?\"" }, { when: NOT(KN("cas_x_boats")), say: "cas", text: "\"All of them. A boat is a sentence that knows where it's going.\" He watches the ferry. \"But this one brought us.\"" }, { when: KN("cas_x_boats"), say: "cas", text: "\"All of them. I've told you what a boat is, folks; the box stands by it.\" He watches the ferry. \"But this one brought us.\"" }, { say: "cas", text: "\"I wanted to see it off properly. Somebody should.\"" },
        { say: "cas", text: "\"Wednesdays and Saturdays she comes back. Mid-morning, post and parcels. I've already decided I'll watch every one come in, if the timetable lets me. That's a lot of Wednesdays. I'm looking forward to all of them.\"" },
        LEARN("cas_like_3", "cas_x_saw_ferry_off", "cas_x_boats"), NOTE("cas", "Came down to the pier on the first afternoon to see the ferry off \"properly\", because somebody should.")] },
      { text: "\"Who did you get as a roommate?\"", steps: [{ say: "rowan", text: "\"Who did you get as a roommate?\"" }, { say: "cas", text: "\"Rafa Okonjo. Room 103.\" The hand opens, delighted. \"The man has unpacked a cast-iron pan before his shirts. He doesn't mind noise, folks. He *makes* noise. It sizzles.\"" },
        { say: "cas", text: "Off air, quieter: \"I asked for someone who wouldn't mind me. I think I got someone who won't even notice. That's better, actually. That's much better.\"" },
        LEARN("cas_x_roommate_rafa", "cas_like_4"), AFF("cas", 1, "Asked about his roommate"),
        { say: "cas", text: "Off air, still quieter: \"I'll tell you what I'm hoping, actually. I'm hoping m-maybe —\"" }, { choice: [
          { text: "\"— that he snores in time?\"", steps: [{ say: "rowan", text: "\"— that he snores in time?\"" }, { say: "cas", text: "\"...That's a good one.\" The smile is real, and a little late. \"It wasn't the one I had, though.\"" }, { text: "He does not say what the one he had was." }, LEARN("cas_dislike_2"), AFF("cas", -1, "Finished my sentence")] },
          { text: "Wait for him to finish.", steps: [{ say: "cas", text: "\"— that it's a room where I don't have to be on. All the time.\" He breathes out. \"That's all. That's the whole broadcast.\"" }] }] }] },
      { text: "\"How was playing without the microphone, really?\"", when: NF("isle_cas_booked"), steps: [{ say: "rowan", text: "\"How was playing without the microphone, really?\"" }, { say: "cas", text: "\"Quiet.\" He touches the clip. \"In the third game I said 'and he plays the' out loud, and stopped, and Ed Venture said 'go on, then'. So I finished the sentence. That was nice of him. M-more than nice.\"" },
        LEARN("cas_7"), AFF("cas", 1, "Asked how the quiet was"), NOTE("cas", "Played his placements without the microphone and found he could hear his own breathing.")] },
      { text: "Watch the ferry with him.", steps: [{ text: "You sit on the next bollard. For a while neither of you says anything. Then, very softly, as the gangway comes up, he calls it: the lines coming in, the engine note changing, a gull lifting off the rail. It is the kindest thing you have heard all day." }, AFF("cas", 2, "Watched the ferry go with him")] }] },
    ...CLOSE("cas", "post_placement", { again: AGAIN1("cas", "\"And she's gone round the point. Lovely pictures. Lovely, lovely pictures.\"", "\"The box is resting. The box has had a big day. The box would like a sandwich.\"") })
  ]
});

scene("talk_cas_evening1", {
  steps: [
    ...OPEN("cas", "evening1", [
      { text: (s) => MT("cas")(s) ? "Out on Mulligan Point Cas stands at the foot of the lighthouse with his scarf blowing straight out, one hand open toward the lamp as if introducing it." : "Out on Mulligan Point a boy with a long scarf stands at the foot of the lighthouse, one hand open toward the lamp as if introducing it. There is a microphone clipped to his lapel." }]),
    { say: "cas", text: "\"And right on cue, folks, the lamp at Mulligan Point comes on. One long, two short.\" He lowers the open hand. \"I walked all the way out here to say that sentence. Worth it.\"" },
    LEARN("cas_x_lighthouse_call"),
    { say: "cas", text: "\"Rafa's still down at the Commons. I walked past the kitchen on my way out here and narrated the smell for a quarter of a mile. A man with a dog crossed the street.\"" },
    LEARN("cas_like_4"),
    { when: SUPPED, say: "cas", text: "\"You were in there, weren't you? Mama's table. Tell me one thing about it. Not the food; I'll hear about the food from Rafa until midnight. One other thing.\"" },
    { when: SUPPED, say: "rowan", text: "\"Somebody said grace in a very deep voice.\"" },
    { when: SUPPED, say: "cas", text: "\"Oh, *lovely*. The box is going to think about that all night.\"" },
    { say: "cas", text: "\"Tomorrow they put the first years on the board at a quarter to eight. I'm going to call it. Quietly. Zeynep says if I call it loudly she'll put me on the board upside down.\"" },
    { choice: [
      { text: "\"Call the lamp again. I'll listen.\"", steps: [{ say: "rowan", text: "\"Call the lamp again. I'll listen.\"" }, { say: "cas", text: "\"...Really?\"" }, { text: "He does: three sentences, unhurried, about light going out over the water to look for a boat that isn't there yet. No jokes. The last word catches for half a second, and he lets it." }, { say: "cas", text: "\"That one was mine. Not the box's. Thank you.\"" }, LEARN("cas_7", "cas_like_1"), AFF("cas", 2, "Listened to him without the box"), NOTE("cas", "Walked out to the lighthouse on the first evening to call the lamp coming on: one long, two short."),
        { choice: [
          { text: "\"That was beautiful. You should do that on air, for the whole island.\"", steps: [{ say: "rowan", text: "\"That was beautiful. You should do that on air, for the whole island.\"" }, { say: "cas", text: "\"On air.\" He thinks about it, and you watch him decide not to say something. \"Maybe. That one was for the lamp, though.\"" }, AFF("cas", -1, "Wanted it on air")] },
          { text: "Say nothing. Let it be his.", steps: [{ text: "You only nod. He seems to like that better than anything you could have said." }] }] }] },
      { text: "\"Who calls the real matches here?\"", steps: [{ say: "rowan", text: "\"Who calls the real matches here?\"" }, { say: "cas", text: "\"The Top Deck. The campus stream, live from the studio in the east wing. Bex Calloway runs it: second-year, cat ears, terrifying. It's off air until the ninth.\"" },
        { when: NOT(KN("cas_x_dream_final")), say: "cas", text: "The hand opens toward a future. \"One day, folks, a final in the Great Arena. Lilia Mann at the table, and a first-year from a lock-keeper's cottage on the microphone.\" Off air: \"It's allowed to be a big dream if it's said quietly.\"" },
        { when: KN("cas_x_dream_final"), say: "cas", text: "The hand opens toward a future. \"And one day, folks, you know the rest: a final in the Great Arena, and the lock-keeper's boy on the microphone.\" Off air: \"It's still allowed to be a big dream if it's said quietly.\"" },
        LEARN("bex_1", "cas_x_dream_final", "cas_x_commentary_track", "cas_6"),
        { choice: [
          { text: "\"I'd listen to that final.\"", steps: [{ say: "rowan", text: "\"I'd listen to that final.\"" }, { say: "cas", text: "\"Third row, folks. I'll save the seat now. It's a long way off.\"" }] },
          { text: "\"Does the stammer go away on air? It's barely there now.\"", steps: [{ say: "rowan", text: "\"Does the stammer go away on air? It's barely there now.\"" }, { say: "cas", text: "\"On air it does.\" Very carefully, each word set down. \"Off air it waits. Just b-behind the teeth. It's polite like that.\"" }, { text: "He laughs, and it is mostly the box's laugh." }, AFF("cas", -1, "Asked about the stammer")] }] }] },
      { text: "\"You never switch off, do you?\"", steps: [{ say: "rowan", text: "\"You never switch off, do you?\"" }, { say: "cas", text: "\"...No. People say that.\" The baritone thins a little. \"It isn't a complaint, usually.\" A pause. \"It's usually a complaint.\"" }, LEARN("cas_dislike_5"), AFF("cas", -1, "Told him he never switches off")] }] },
    ...CLOSE("cas", "evening1", { again: AGAIN1("cas", "\"One long, two short. Every eleven seconds. I've counted. I'm going to count a bit more.\"", "\"The lamp's still going, folks. So am I. Only one of us is built for it.\"") })
  ]
});

scene("talk_cas_day2", {
  steps: [
    ...OPEN("cas", "day2"),
    { say: "cas", text: "\"The board, folks! A hundred and forty-four names, clattering into place. I called the whole first-year block as it came up. Zeynep asked me to do it more quietly. I did it in a whisper. She said that was worse.\"" },
    LEARN("cas_1"),
    { when: AFT(9), say: "cas", text: "\"And Orientation: the Lecture Hall, two hundred seats, and every one of them has a felt playmat where the writing desk should be. The box has never felt more at home.\"" },
    { when: BEF(9), say: "cas", text: "\"Orientation at nine, folks, and the tours by dorm at eleven from the fountain. The Rare tour goes past the broadcast studio. I've asked to stop there for one minute. The guide said 'no'. I heard 'maybe'.\"" },
    { choice: [
      { text: "\"Did you find yourself on it?\"", steps: [{ say: "rowan", text: "\"Did you find yourself on it?\"" }, { say: "cas", text: "\"Rare block, upper end. Two and one. A modest debut, a solid platform.\" Off air, quietly: \"My mother rang the porter's desk to ask. I don't know how she knew there was a desk.\"" }, LEARN("cas_x_mother_rang"), AFF("cas", 1, "Asked about his own line"), NOTE("cas", "His mother rang the Rare Hall porter's desk on the second morning to ask where he had placed.")] },
      { text: "Cut in while he's mid-word: \"Yeah, yeah. Where am I?\"", steps: [{ say: "rowan", text: "\"Yeah, yeah. Where am I?\"" },
        { text: "The sentence stops where you cut it, like a tape. A second of dead air he did not choose." },
        { say: "cas", text: "Ordinary, and careful: \"…Sorry. The b-board. Where you are. Right.\" The broadcast voice takes a moment longer than usual to come back." },
        LEARN("cas_dislike_1"), AFF("cas", -1, "Interrupted him mid-word")] },
      { text: "\"Call my line for me.\"", steps: [{ say: "rowan", text: "\"Call my line for me.\"" }, { say: "cas", text: (s) => "\"And there he is, folks, Vance, R., Commons, " + (RW(s) ? "well up the first-year block, and the second-years are already looking down at him with interest." : "down in the first-year block with the whole board above him to climb, which, folks, is the best view on the island.") + "\"" }, AFF("cas", 1, "Let him call his line")] },
      { text: "\"You could commentate the ladder for real.\"", steps: [{ say: "rowan", text: "\"You could commentate the ladder for real.\"" }, { say: "cas", text: "\"The Top Deck does. Live from the studio, Tuesdays and Fridays, back from the ninth. Ladder predictions, ones to watch, a rules quiz.\" The hand opens. \"Studio audience welcome, folks. Bring a cushion; the benches are honest.\"" }, { say: "cas", text: "Off air, a little lower: \"I'd like a slot on it myself, one day. Week three, maybe, if I'm good. If I'm quiet when I'm told.\"" }, LEARN("cas_x_top_deck_hope", "bex_1"), NOTE("cas", "Hopes Bex Calloway will give him a slot on The Top Deck, \"week three, maybe\".")] }] },
    ...CLOSE("cas", "day2", { desc: true, lines: ["\"The board's gone quiet. The box is resting its voice. That's a lie, but a hopeful one.\""] })
  ]
});

// Ortsfassungen (99-talk-route.js): die Grundfassung oben gehört auf den Quad (Board, nachmittags am Rasen); Bootshaus früh, Leuchtturm
// abends und Lobby vor der Nachtruhe haben je ein eigenes Gespräch
STORY.talkHome.cas_day2 = ["quad"];
scene("talk_cas_day2@boathouse", {
  steps: [
    ...OPEN("cas", "day2@boathouse", [
      { text: (s) => MT("cas")(s) ? "In the boathouse, Cas sits on an upturned hull with his scarf wound twice round his neck, reading the names off the bows of the moored boats in a low, rapid murmur, like a man calling a race nobody else can see." : "In the boathouse, a boy with a long scarf and a microphone clipped to his lapel sits on an upturned hull, reading the names off the bows of the moored boats in a low, rapid murmur, like a man calling a race nobody else can see." }]),
    { say: "cas", text: "\"And in berth three, folks, the *Patience*, who has not moved since I arrived and shows no sign of it —\" He breaks off and opens a hand to you. \"Warm-up. Nine boats. The board at a quarter to eight has a hundred and forty-four names. You don't go out cold.\"" },
    { say: "cas", text: (s) => "Off air: \"" + (F("talk_cas_evening1_seen")(s) ? "Zeynep hasn't taken back 'upside down'. I asked." : "Zeynep says if I call the board loudly she'll put me on it upside down.") + " So I'm practicing quietly, on boats. Boats don't file complaints.\"" },
    { choice: [
      { text: "\"Which one's your favorite?\"", steps: [{ say: "rowan", text: "\"Which one's your favorite?\"" }, { say: "cas", text: "\"The little one at the end, with half a name. The *Second W*.\" Off air, quietly: \"Somebody let the paint go. Nobody's called her in years. So I call her first, every time. Somebody should.\"" },
        AFF("cas", 2, "Asked which boat I like best"), NOTE("cas", "Warms up for the day by calling the names of the boats in the boathouse. Always calls the shabby one with half a name first.")] },
      { text: "\"Faster! A real announcer would do all eleven in one breath.\"", steps: [{ say: "rowan", text: "\"Faster! A real announcer would do all eleven in one breath.\"" },
        { say: "cas", text: "\"All eleven, folks, in one, the *Patience*, the *Gull*, the *M-M* —\" The name catches and won't come loose. He stops, breathes, and lets the next boat go by uncalled." },
        { say: "cas", text: "Off air, a little careful: \"...Fast isn't my best. I'll do slow, if that's all right.\"" },
        AFF("cas", -1, "Rushed me")] },
      { text: "\"Call one for me.\"", steps: [{ say: "rowan", text: "\"Call one for me.\"" }, { say: "cas", text: "\"And for the Wildcard, folks, the smallest dinghy in the house, the *Tuesday*, fourteen feet of pure intent —\" He bows to it. \"She'll go out with the tide and nobody will notice. That's the job of a Tuesday.\"" }, AFF("cas", 1, "Let me call a boat for him")] }] },
    ...CLOSE("cas", "day2@boathouse", { lines: ["\"And the *Patience* stays in her berth, folks. Very much in character.\""] })
  ]
});
scene("talk_cas_day2@lighthouse", {
  steps: [
    ...OPEN("cas", "day2@lighthouse", [
      { when: (s) => s.minutes < 1140, text: (s) => MT("cas")(s) ? "Out at Mulligan Point, Cas sits on the low wall below the light with his scarf over his knees, waiting for the lamp like a man waiting for kickoff." : "Out at Mulligan Point, a boy with a long scarf and a microphone on his lapel sits on the low wall below the light, waiting for the lamp like a man waiting for kickoff." },
      { when: (s) => s.minutes >= 1140, text: (s) => MT("cas")(s) ? "Out at Mulligan Point, under the turning lamp, Cas sits on the low wall with his scarf over his knees, counting the flashes under his breath." : "Out at Mulligan Point, under the turning lamp, a boy with a long scarf and a microphone on his lapel sits on the low wall, counting the flashes under his breath." }]),
    { say: "cas", text: "\"And here's the Wildcard, folks, out on the Point for the late edition.\" The open hand. \"Day two, the wrap-up: the board, Orientation, the tours. I've been saving it for the sea. The sea has excellent ratings.\"" },
    { say: "cas", text: "\"The Rare tour went past the broadcast studio at a pace I'd call *brisk*. Two seconds through the door. A camera, a desk, a red light that wasn't on.\" Off air, softer: \"Best two seconds of the day.\"" },
    { choice: [
      { text: "\"You should be on the actual radio. I'll tell the studio people you're good.\"", steps: [{ say: "rowan", text: "\"You should be on the actual radio. I'll tell the studio people you're good.\"" },
        { say: "cas", text: "\"No — please don't.\" Off air, and fast. \"Sorry. That's kind. It's just, if I get in there, I'd like to have knocked on the door myself. Otherwise I'll always wonder who opened it.\"" },
        AFF("cas", -1, "Offered to put in a word for me")] },
      { text: "\"Do the wrap-up. I'll be the audience.\"", steps: [{ say: "rowan", text: "\"Do the wrap-up. I'll be the audience.\"" },
        { text: "He does: the board clattering up at a quarter to eight, eleven words from the steps, a hologram table in the pit, a library where a girl stopped twelve people with one finger. No jokes in the last part. Just the day, said out loud, so that it happened." },
        { say: "cas", text: "Off air: \"Thanks. It counts more when somebody hears it.\"" },
        AFF("cas", 2, "Listened to my wrap-up of the day"), NOTE("cas", "Ends the day at Mulligan Point with a spoken \"wrap-up\" of everything that happened, as if for a broadcast. Says it counts more when somebody hears it.")] },
      { text: "\"How was the rest of the tour?\"", steps: [{ say: "rowan", text: "\"How was the rest of the tour?\"" }, { say: "cas", text: "\"The council chamber has a gavel, folks, and I did not touch it. I *described* it. Pilar asked me to describe it more quietly.\" Gravely: \"A gavel deserves volume.\"" }, AFF("cas", 1, "Asked about my tour")] }] },
    ...CLOSE("cas", "day2@lighthouse", { lines: [{ w: (s) => s.minutes >= 1140, t: "\"One long, two short, folks. Same as yesterday. The box finds that very moving.\"" }, { w: (s) => s.minutes < 1140, t: "\"Lamp's due at seven, folks. It's never once been late. I've only been watching for two nights. Still.\"" }] })
  ]
});
scene("talk_cas_day2@rare_lobby", {
  steps: [
    ...OPEN("cas", "day2@rare_lobby", [
      { text: (s) => MT("cas")(s) ? "In the Rare Hall lobby, Cas stands at the foot of the stairs with one hand cupped round his microphone, as if the house might overhear, murmuring at the clock above the porter's desk." : "In the Rare Hall lobby, a boy with a long scarf stands at the foot of the stairs with one hand cupped round the microphone on his lapel, as if the house might overhear, murmuring at the clock above the porter's desk." }]),
    { say: "cas", text: "\"The late edition, folks, in a whisper. Rare Hall goes quiet at ten, and somebody upstairs has the quiet on a rota.\"" },
    { say: "cas", text: "\"And a disputed result: the lobby clock says one thing, the clock tower says another, and the porter's wristwatch says a third.\" Gravely: \"The box is calling it for the wristwatch. It has an honest face.\"" },
    { choice: [
      { text: "\"Which clock's right?\"", steps: [{ say: "rowan", text: "\"Which clock's right?\"" }, { say: "cas", text: "\"Neither of the big ones, folks. The tower runs two minutes fast, and the lobby's worse; I'm told it's four.\" He nods at the porter. \"Only the wristwatch keeps its own counsel.\"" }, AFF("cas", 1, "Played along with the clocks")] },
      { text: "\"Go on, do a big sign-off. Wake the house!\"", steps: [{ say: "rowan", text: "\"Go on, do a big sign-off. Wake the house!\"" },
        { text: "He glances up the stairs, and the hand stays cupped round the microphone." },
        { say: "cas", text: "Off air, quietly: \"Not after nine-thirty. People are asleep up there who have to beat me tomorrow.\" A beat. \"I'm not *only* loud, you know.\"" },
        AFF("cas", -1, "Wanted me loud in quiet hours")] },
      { text: "\"Good night, Cas. Good broadcast today.\"", steps: [{ say: "rowan", text: "\"Good night, Cas. Good broadcast today.\"" }, { say: "cas", text: "Off air, and caught a little: \"...Thank you. Good night, Rowan.\" Then, very low, to the stairs: \"And the Wildcard signs off, folks. A classy exit.\"" },
        AFF("cas", 2, "Liked my broadcast"), NOTE("cas", "Does a whispered \"late edition\" at the foot of the Rare Hall stairs before quiet hours.")] }] },
    ...CLOSE("cas", "day2@rare_lobby", { lines: ["\"*And that's the late edition.*\" In a whisper. Off air: \"Night, Rowan.\""] })
  ]
});

scene("talk_cas_classes", {
  steps: [
    ...OPEN("cas", "classes"),
    // Voice & Stage Presence liegt am Donnerstag (Tag 4); an Tag 3 hatten alle Lore & History und Table Practicum (46f-classes.js)
    { when: D3, say: "cas", text: "\"Table Practicum, folks! A whole game under the domes, every play announced out loud, by order of Coach Delgado! She asked for it. She has since asked for less of it.\"" },
    { when: D3, say: "cas", text: "\"My opponent wanted to know whether the commentary counted as outside help. Coach Delgado listened to me for a full turn. 'No,' she said. 'It counts as weather.'\"" },
    { when: D5, say: "cas", text: "\"Voice and Stage Presence yesterday, with Ms. Laurent. Exercise one: stand on the stage of the Little Theater for sixty seconds, in silence, while the class looks at you.\"" },
    { when: D5, say: "cas", text: "\"Marit did it like a statue that's been told a secret. Victoria did it as though she'd been waiting all her life to be allowed. I lasted forty-one seconds and then described the curtains.\"" },
    Object.assign({}, LEARN("marit_x_silent_minute", "victoria_x_silent_minute"), { when: D5 }),
    Object.assign({}, TELL("cas", "marit_x_silent_minute", "victoria_x_silent_minute"), { when: D5 }),
    { when: D5, say: "cas", text: "\"This morning I asked for another go. Fifty-three. Then I said 'and the curtain falls', which Ms. Laurent says counts as a relapse.\"" },
    Object.assign({}, LEARN("cas_x_stage_minute"), { when: D5 }),
    { when: D3, say: "cas", text: "\"And at half past two, folks, the Club Fair. The Top Deck has a stall. I've been told to stand at least two meters from it. I'll be standing at exactly two.\"" },
    { when: D5, say: "cas", text: "\"And tonight, the bonfire on the Commons beach. Firelight duels from a quarter past eight. Bad light, good stories. The box will be there with marshmallows and no supervision.\"" },
    { choice: [
      { text: "\"Did you win, in between?\"", when: D3, steps: [{ say: "rowan", text: "\"Did you win, in between?\"" }, { say: "cas", text: "\"I did not!\" And then, off air: \"I called his last play so well that I forgot it was my turn to stop it. He shook my hand and said it had been an honor to be described.\"" }, AFF("cas", 1, "Asked how his game went")] },
      { text: "\"Weather's good. People talk about the weather.\"", when: D3, steps: [{ say: "rowan", text: "\"Weather's good. People talk about the weather.\"" }, { say: "cas", text: "The voice stays off for a moment. \"They do, don't they.\" He tries it out, very quietly. \"'Weather, with Caspian Abernathy.' I'd listen to that.\"" }, AFF("cas", 1, "Was kind about the weather")] },
      { text: "\"Nobody needs commentary on a practice game, Cas.\"", when: D3, steps: [{ say: "rowan", text: "\"Nobody needs commentary on a practice game, Cas.\"" }, { say: "cas", text: "\"No.\" Ordinary, and quick to agree. \"Nobody's ever needed it. That's what makes it hard to know when to stop.\"" }, AFF("cas", -1, "Said nobody needs his commentary")] },
      { text: "\"Standing still for a minute? That's a pretty low bar.\"", when: D5, steps: [{ say: "rowan", text: "\"Standing still for a minute? That's a pretty low bar.\"" },
        { say: "cas", text: "The broadcast voice doesn't come. \"Yes.\" Ordinary. \"It's low because I'm starting from the floor.\"" },
        AFF("cas", -1, "Called his progress a low bar")] },
      { text: "\"That's a good start.\"", when: D5, steps: [{ say: "rowan", text: "\"That's a good start.\"" }, { say: "cas", text: "\"Is it?\" Then, without the voice: \"It is. I'll get to sixty. I'll get there quietly.\"" }, AFF("cas", 2, "Took his seconds seriously")] },
      { text: "\"What did Ms. Laurent say?\"", when: D5, steps: [{ say: "rowan", text: "\"What did Ms. Laurent say?\"" }, { say: "cas", text: "\"'Mr. Abernathy, the curtains did not need you.'\" A rueful grin. \"She's right. They were doing very well on their own.\"" }, LEARN("cas_x_stage_minute"), NOTE("cas", "Cannot yet last Ms. Laurent's silent minute on stage; he ends up describing the curtains.")] }] },
    ...CLOSE("cas", "classes", { desc: true, lines: [{ w: D5, t: "\"Sixty seconds. The box is in training. The box is mostly breathing.\"" }, { w: D3, t: "\"Light traffic on the path, folks, and a gray collar moving in from the left. That one was free.\"" }] })
  ]
});

scene("talk_cas_club_fair", {
  steps: [
    ...OPEN("cas", "club_fair", [
      { when: FAIR, text: (s) => MT("cas")(s) ? "At The Top Deck's stall a second-year in a cat-eared headset is recording interviews, and Cas hovers at her elbow like a man waiting to be picked for a team." : "At The Top Deck's stall a second-year in a cat-eared headset is recording interviews, and a boy with a microphone clipped to his lapel hovers at her elbow like a man waiting to be picked for a team." }]),
    { when: FAIR, say: "cas", text: "\"Bex Calloway, folks, live from the Club Fair. She wants 'a Commons voice'.\" He looks at you, then at your gray collar, then back at you, with dawning professional interest." },
    { when: NOT(FAIR), say: "cas", text: "\"Bex Calloway wants 'a Commons voice' for The Top Deck. She said so at the fair, into her own microphone.\" He looks at your gray collar with professional interest." },
    { say: "cas", text: "\"I put my name on her sheet twice. Once in my writing, once in my best writing. She said once was plenty.\"" },
    LEARN("cas_x_top_deck_hope"),
    { choice: [
      { text: "\"You think I should talk to her?\"", steps: [{ say: "rowan", text: "\"You think I should talk to her?\"" }, { say: "cas", text: "\"I think the Wildcard on a microphone would get the whole island listening. She's at the studio in the east wing most afternoons. Knock twice. She hates one knock.\"" }, { say: "cas", text: "Off air, carefully: \"And I'd like to share a booth with somebody who lets me finish my sentences.\"" }, LEARN("cas_x_wants_rowan_voice", "cas_dislike_2"), AFF("cas", 1, "Took his idea seriously"), NOTE("cas", "Thinks Rowan should be The Top Deck's \"Commons voice\"; would like a booth partner who lets him finish his sentences.")] },
      { text: "\"Which other clubs are worth it?\"", steps: [{ say: "rowan", text: "\"Which other clubs are worth it?\"" }, { say: "cas", text: "\"The swim squad, if you like whistles. The theater, if you like Marit. And sailing at the boathouse, if Saoirse will have you. She says I may come if I don't commentate the knots.\" A pause. \"I commentated the knots.\"" }, LEARN("cas_x_sailing"),
        { choice: [
          { text: "\"You should read the announcements at the fair next year. Teobalt writes them all out.\"", steps: [{ say: "rowan", text: "\"You should read the announcements at the fair next year. Teobalt writes them all out.\"" }, { say: "cas", text: "\"Read Teobalt's —\" The hand closes. \"I'd do it. I'd hate it, folks. A script is somebody else's mouth.\"" }, LEARN("cas_dislike_6"), AFF("cas", -1, "Suggested I read a script")] },
          { text: "\"Sailing without commentary. Could you?\"", steps: [{ say: "rowan", text: "\"Sailing without commentary. Could you?\"" }, { say: "cas", text: "\"No, folks. But I could whisper.\"" }] }] }] }] },
    ...CLOSE("cas", "club_fair", { desc: true, lines: ["\"Once was plenty, she said. I've decided 'plenty' is encouraging.\""] })
  ]
});

scene("talk_cas_bonfire", {
  steps: [
    ...OPEN("cas", "bonfire"),
    { when: D5, say: "cas", text: "\"And here at the Commons fire the marshmallow event is under way, and Yamaguchi has gone out to an early lead. Golden, even, never once in the flame. A masterclass in distance.\"" },
    Object.assign({}, LEARN("cas_1"), { when: D5 }),
    { when: D5, say: "cas", text: "\"Rafa's on the grill and I'm on the commentary. Between us we're a whole broadcast. He hands me the plates, I describe them, and people eat them faster.\"" },
    Object.assign({}, LEARN("cas_like_4"), { when: D5 }),
    { when: D5, choice: [
      { text: "\"Who's in second place?\"", when: NOT(BF_CALL), steps: [{ say: "rowan", text: "\"Who's in second place?\"" }, { say: "cas", text: "\"The Wildcard, folks, simply by standing still. Whisper's last three are ash.\"" }] },
      { text: "\"Call the next firelight duel.\"", when: BF_CALL, steps: [{ say: "rowan", text: "\"Call the next firelight duel.\"" }, { say: "cas", text: "\"With pleasure.\"" }, { text: "He calls it standing, scarf over one shoulder, and three people who weren't watching start to watch. He gets every name right, and when the loser stands up, Cas gives him the last line, warmly." }, AFF("cas", 1, "Gave him a match to call"),
        { choice: [
          { text: "\"Every name right. How?\"", steps: [{ say: "rowan", text: "\"Every name right. How?\"" }, { say: "cas", text: "\"I learn them on the walk down. Names are the first thing, folks. Everything else is weather.\"" }] },
          { text: "\"Let somebody else have a go next. Give your voice a rest.\"", steps: [{ say: "rowan", text: "\"Let somebody else have a go next. Give your voice a rest.\"" }, { say: "cas", text: "\"A rest.\" He laughs, and hands you an imaginary microphone with a little bow." }, { text: "He does not call the next duel. Nobody else does either." }, AFF("cas", -1, "Told me to rest my voice")] }] }] },
      { text: "Steal his marshmallow.", steps: [{ say: "cas", text: "\"And the Wildcard steals the champion's marshmallow! A dark day for the sport! Unforced error from Abernathy, who'll want to see that one again.\"" }] }] },
    { when: D6, say: "cas", text: "\"The fire! Did you hear the talking shell? Nathan held it for forty minutes. I didn't commentate once. Not once. I've never been so proud of myself, or so tired.\"" },
    Object.assign({}, LEARN("cas_x_bonfire_quiet", "nathan_x_shell_story"), { when: D6 }),
    Object.assign({}, NOTE("cas", "Did not commentate Nathan's forty-minute story at the bonfire, not once."), { when: D6 }),
    { when: D6, say: "cas", text: "\"And today, folks, the town. Carts on the hour from the gate until twelve; the Night Market from six, lanterns, skewers, a woman who reads decks. The box has its scarf.\"" },
    { when: D6, choice: [
      { text: "\"Who made the best entrance at the fire?\"", steps: [{ say: "rowan", text: "\"Who made the best entrance at the fire?\"" }, { say: "cas", text: "\"Marit, down the dunes, with a lantern. I described it back to her afterward, in full. She asked for it twice.\" The voice drops a register. \"That was the best part of the night, actually.\"" }, LEARN("marit_x_lantern_entrance", "marit_like_3"), TELL("cas", "marit_x_lantern_entrance"), NOTE("cas", "Described Marit's lantern entrance at the bonfire back to her afterward, twice.")] },
      { text: "\"See you at the market.\"", steps: [{ say: "rowan", text: "\"See you at the market.\"" }, { say: "cas", text: "\"Under the lanterns, folks. Look for the scarf.\"" }] }] },
    ...CLOSE("cas", "bonfire", { desc: true, lines: [{ w: AND(D5, AFT(22)), t: "\"Embers, folks. The fire's down to embers and the box is down to a whisper. A good night.\"" }] })
  ]
});

scene("talk_cas_town", {
  steps: [
    ...OPEN("cas", "town", [
      { when: NM, text: (s) => MT("cas")(s) ? "Under a string of paper lanterns at the Night Market Cas stands with a skewer of something charred in one hand, the other open toward the crowd." : "Under a string of paper lanterns at the Night Market a boy with a microphone clipped to his lapel stands with a skewer of something charred in one hand, the other open toward the crowd." }]),
    { when: AND(D6, NOT(NM)), say: "cas", text: "\"Port Mulligan, folks: a harbor, a church bell, and a shop with cards printed in languages the box can't pronounce. The box pronounced them anyway. The owner was very kind about it.\"" },
    { when: OR(NM, D7), say: "cas", text: "\"Port Mulligan, folks: lanterns, skewers, cards printed in languages the box can't pronounce. And at the far end of the market, a woman reading decks for five SC.\"" },
    { when: OR(NM, D7), say: "cas", text: "\"Marit had hers read. Madame Oru turned three cards and said something about a lamp and too many windows.\" Off air: \"Marit went quiet for nearly ten seconds. Then she bought a lantern.\"" },
    Object.assign({}, LEARN("marit_x_deck_reading"), { when: OR(NM, D7) }),
    Object.assign({}, TELL("cas", "marit_x_deck_reading"), { when: OR(NM, D7) }),
    { when: AND(D6, NOT(NM)), say: "cas", text: "\"And tonight the first Night Market of the year. Lanterns go up at six. Miss the last cart home, folks, and it's a long walk with the volcano watching.\"" },
    { when: D7, say: "cas", text: "\"And this afternoon, Driftwood Cove: volleyball at half past two, a surfing lesson at a quarter past three. No boats. The box has been assured a surfboard counts.\"" },
    { choice: [
      { text: "\"Did you have yours read?\"", when: OR(NM, D7), steps: [{ say: "rowan", text: "\"Did you have yours read?\"" }, { say: "cas", text: "\"No. I'd have talked over her.\" A beat. \"...And I was afraid she'd say something I couldn't describe.\"" }, LEARN("cas_x_afraid_of_reading"), AFF("cas", 1, "Asked, and got the real answer"), NOTE("cas", "Did not have his deck read at the Night Market, afraid the reader would say something he could not describe.")] },
      { text: "\"Will you have your deck read tonight?\"", when: AND(D6, NOT(NM)), steps: [{ say: "rowan", text: "\"Will you have your deck read tonight?\"" }, { say: "cas", text: "\"I'll be standing outside the tent describing it, folks.\" Off air: \"Maybe. If somebody holds the scarf.\"" }] },
      { text: "\"What are you looking forward to?\"", when: AND(D6, NOT(NM)), steps: [{ say: "rowan", text: "\"What are you looking forward to?\"" }, { say: "cas", text: "\"The boats, folks. The harbor, after dark, with a whole market lit up behind it.\" Off air, quickly: \"I haven't asked anybody what it looks like. I'd like to see it before I've described it.\"" }, AFF("cas", 1, "Asked what he was looking forward to")] },
      { text: "\"Will you have your deck read, next market?\"", when: OR(NM, D7), steps: [{ say: "rowan", text: "\"Will you have your deck read, next market?\"" }, { say: "cas", text: "\"Every second Saturday, folks, and I'll be standing outside the tent describing it.\" Off air: \"Maybe. If somebody holds the scarf.\"" }] },
      { text: "\"Describe the market for me.\"", when: OR(NM, D7), steps: [{ flag: "talk_cas_market" }, { say: "rowan", text: "\"Describe the market for me.\"" }, { say: "cas", text: "\"Two hundred lanterns. A brass band with four players and three tunes. A man selling fried dough shaped like the island.\" The hand opens. \"You can eat the volcano, folks. The volcano is the best bit.\"" },
        { say: "cas", text: "\"And at the far end, folks, there's a tent with a —\"" }, { choice: [
          { text: "\"— Madame Oru, I know. Marit told everybody.\"", steps: [{ say: "rowan", text: "\"— Madame Oru, I know. Marit told everybody.\"" }, { say: "cas", text: "\"...Yes.\" A small pause where the rest of the sentence was. \"Yes. That's the one.\"" }, LEARN("cas_dislike_1"), AFF("cas", -1, "Cut me off")] },
          { text: "\"Save me a volcano.\"", steps: [{ say: "rowan", text: "\"Save me a volcano.\"" }, { say: "cas", text: "\"— a tent with a fortune-teller, and a queue that goes all the way back to the band. And yes, folks: the box will save you a volcano.\"" }] }] }] }] },
    ...CLOSE("cas", "town", { desc: true, lines: [{ w: AND(F("talk_cas_market"), OR(NM, D7)), t: "\"The volcano was the best bit. I stand by that call.\"" }] })
  ]
});

scene("talk_cas_beach", {
  steps: [
    ...OPEN("cas", "beach"),
    { say: "cas", text: "\"Live from Driftwood Cove! Sunny Aldane in the high chair, whistle at the ready, and she's blown it, folks, at Nathan Whisper, who has cannonballed onto a second-year's playmat. A clear foul.\"" },
    LEARN("sunny_x_beach_lifeguard", "cas_1"),
    { say: "cas", text: "\"I came for the boats. There aren't any. Saoirse's surfing lesson is the nearest thing. I'm told a surfboard is a boat with commitment issues.\"" },
    LEARN("cas_like_3"),
    { choice: [
      { text: "\"Go and take the surfing lesson.\"", steps: [{ say: "rowan", text: "\"Go and take the surfing lesson.\"" }, { say: "cas", text: "\"Me? On a board?\" He looks out at the break, then at you. \"...If I fall off, you commentate. That's the deal.\"" }, AFF("cas", 1, "Sent him toward the water")] },
      { text: "\"You're allowed a day off, you know.\"", steps: [{ say: "rowan", text: "\"You're allowed a day off, you know.\"" }, { say: "cas", text: "\"From what?\" He stops, and the open hand comes down. \"...Oh. From the voice.\" Quietly: \"Watch the water with me for ten minutes?\"" }, { text: "You watch the water. He manages seven, and they are the best seven minutes of quiet you have had all week." }, { flag: "talk_cas_quiet" }, AFF("cas", 2, "Sat with him in the quiet")] },
      { text: "\"Can you just stop narrating for five minutes?\"", steps: [{ say: "rowan", text: "\"Can you just stop narrating for five minutes?\"" },
        { say: "cas", text: "\"Sure.\"" },
        { text: "He stops. Five minutes is a very long time on a beach. You both feel every one of them, and he does not fill a single second." },
        LEARN("cas_dislike_4"), AFF("cas", -1, "Told him to stop narrating")] }] },
    ...CLOSE("cas", "beach", { desc: true, lines: [{ w: F("talk_cas_quiet"), t: "\"Seven minutes. The box was off for seven whole minutes. Nobody tell the box.\"" }] })
  ]
});

scene("talk_cas_week2", {
  steps: [
    ...OPEN("cas", "week2"),
    { when: D8, say: "cas", text: "\"The first weekly sheet, folks. Abernathy, C., up four. Not a headline, but a lovely piece of filler.\"" },
    { when: (s) => s.day <= 9, say: "cas", text: (s) => "\"And " + (s.day === 9 ? "tonight" : "on the ninth") + " The Top Deck returns: season premiere, live from the studio, doors at half past six. Bex says I may hold a cable.\" The hand opens. \"The cable and I are very excited.\"" },
    { when: (s) => s.day > 9, say: "cas", text: "\"And I held a cable at The Top Deck's premiere. I held it beautifully. Bex said so. Well. Bex said 'fine'. I'm counting it. Tuesdays and Fridays at seven, folks, from now on.\"" },
    Object.assign({}, LEARN("cas_x_top_deck_cable"), { when: (s) => s.day > 9 }),
    { choice: [
      { text: "\"I'll be in the audience.\"", when: (s) => s.day <= 9, steps: [{ say: "rowan", text: "\"I'll be in the audience.\"" }, { say: "cas", text: "\"Then the box will have a familiar face in the third row. That's worth a lot to a box.\"" }, AFF("cas", 1, "Promised to come to the premiere")] },
      { text: "\"How's Rafa?\"", when: MT("rafa"), steps: [{ say: "rowan", text: "\"How's Rafa?\"" }, { say: "cas", text: "\"Frying something at eleven at night on a hotplate we are absolutely not allowed. I describe every dish. He's started plating for the commentary.\"" }, LEARN("cas_x_rooms_with_rafa", "rafa_3", "cas_5"), NOTE("cas", "Rafa fries things at eleven at night on a hotplate they are not allowed; Cas describes every dish, and Rafa has started plating for the commentary."),
        { choice: [
          { text: "\"Save me a plate.\"", steps: [{ say: "rowan", text: "\"Save me a plate.\"" }, { say: "cas", text: "\"Plated and described, folks.\"" }] },
          { text: "\"Doesn't it drive you mad? Somebody frying all night?\"", steps: [{ say: "rowan", text: "\"Doesn't it drive you mad? Somebody frying all night?\"" }, { say: "cas", text: "\"Mad? No.\" Quite firmly, for him. \"It's the best sound in the building. Quiet is the one that gets me.\"" }, AFF("cas", -1, "Called the frying a nuisance")] }] }] },
      { text: "\"Who are the ones to watch?\"", steps: [{ say: "rowan", text: "\"Who are the ones to watch?\"" }, { say: "cas", text: (s) => "\"From the first years, folks? Georgie, top of the block on a tiebreak. Eberhart, climbing correctly. " + (RW(s) ? "And a Wildcard from the Commons who started higher than anyone expected." : "And a Wildcard from the Commons with a lot of board above him and a very fast deck.") + "\"" },
        { choice: [
          { text: "\"You could call the Cup for the stream, if Bex lets you. Scripted, so you don't trip.\"", steps: [{ say: "rowan", text: "\"You could call the Cup for the stream, if Bex lets you. Scripted, so you don't trip.\"" }, { say: "cas", text: "\"B-but I don't need a script.\" The catch, right where it shouldn't be. \"I don't trip on air. That's the whole point of air.\"" }, AFF("cas", -1, "Offered me a script")] },
          { text: "\"A lot of board above me. Thanks, folks.\"", steps: [{ say: "rowan", text: "\"A lot of board above me. Thanks, folks.\"" }, { say: "cas", text: "\"The box calls them as it sees them.\"" }] }] }] },
      { text: "Leave him to his broadcast.", steps: [] }] },
    ...CLOSE("cas", "week2", { desc: true, lines: [{ w: D8, t: "\"Up four, folks. Filler. Lovely filler.\"" }] })
  ]
});

// ───────── Rafa ─────────
MEETS.rafa = [
  { say: "rafa", alias: AL.rafa, text: "\"Vance. The Wildcard.\" He looks you over the way a cook looks into a pot. \"You look like a man who skipped something. Rafael Okonjo. Rafa. You eaten?\"" },
  LEARN("rafa_habit"),
  TELL("rafa", "rowan_x_wildcard"),
  MET("rafa", FULL.rafa)
];
DESC.rafa = "A broad, easy boy in a chef's bandana, an apron knotted over his black jacket, looks up from whatever he is holding as if you were the next thing to be fed.";
POOL.rafa = [
  { w: HASE("rafa"), t: (s) => { const e = NEXTE(s, "rafa"); return "\"" + CAP(e.what) + ", " + e.when + ", " + e.where + ". Eat before. Nobody ever eats before. Then they're all at my elbow, asking.\""; } },
  { w: AND(FROM(2), (s) => s.minutes < 1080), t: "\"Supper's at Mama's from six till seven-thirty. She's doing beans. She's always doing beans. That's not a complaint; that's a religion.\"" },
  { w: AND(AMB("cas", "light"), MT("cas")), t: "\"Cas is out at the lighthouse, calling the lamp. Take him a roll if you're going that way. He forgets. He's describing the sea, and the sea doesn't feed you.\"" },
  { w: AND(MORN, FROM(2)), t: "\"Fish market in Port Mulligan opens at six. By seven the good boats are gone. By eight it's just the gulls and the man who talks about his knee.\"" },
  { w: AND(FROM(8), (s) => DOW(s) === 4), t: "\"Friday. Fire on the Commons beach tonight. I've got the grill if Mama says yes, and Mama says yes if I've washed up. So: I've washed up.\"" },
  { w: FROM(3), t: "\"The board's got me low and comfortable. Everybody who challenges me down there wants a game, not a place. Those are the good ones. They stay for a plate after.\"" },
  { t: "\"You eaten?\" He looks at you properly. \"You have. Good. I can tell. You've got the face of a man who's had beans.\"" },
  { t: "\"Something's on the stove somewhere. There's always something on a stove somewhere. That's how you know you're home.\"" }
];

scene("talk_rafa_post_placement", {
  steps: [
    ...OPEN("rafa", "post_placement", [
      { text: (s) => MT("rafa")(s) ? "Bungalow one is hot and loud. At the long table Rafa has an apron over his black jacket and a hill of peppers in front of him, and Mama Odalys's radio is playing to the onions." : "Bungalow one is hot and loud. At the long table a boy in a chef's bandana has an apron over his black jacket and a hill of peppers in front of him, and Mama Odalys's radio is playing to the onions." }]),
    { say: "rafa", text: "\"One and two. Lost to Sunny, lost to Jun-ho, beat the loud girl with the bows in the last; she died very well. The first two, I was thinking about rice.\" The knife shrugs. \"You can't think about rice and win. I've tried both.\"" },
    LEARN("rafa_x_placement", "rafa_x_placement_r1", "rafa_x_placement_r2", "sunny_x_placement", "junho_x_placement", "marit_x_placement"),
    { say: "rafa", text: "\"Jun-ho told me afterward what I did wrong. Turn by turn. Very kindly. Then he said, 'Your dinner plans were also very interesting.' I've decided I like him. I'm going to feed him till he stops noticing.\"" },
    LEARN("junho_8"),
    { when: RW, say: "rafa", text: (s) => "\"" + P(s).rec + ". I heard. Good. Sit. A winner still eats.\"" },
    { when: RL, say: "rafa", text: (s) => "\"" + P(s).rec + ". I heard. Okay. Sit. Losing on an empty stomach is twice the losing.\"" },
    { when: RANA_L, say: "rafa", text: "\"And Rana first, I heard. She's at the end of this table tonight. She's got the look of somebody who'd rather not be asked anything. So don't look at her too long, and pass her the bread without asking.\"" },
    TELL("rafa", "rowan_x_placement_record"),
    { when: F("rafa_chopped_together"), say: "rafa", text: "\"You chopped onions with me this morning. Mama said they were 'acceptable'. She meant mine. Yours, she said, were 'enthusiastic'.\"" },
    { when: F("rafa_fed_rowan"), say: "rafa", text: "\"And you drank the ginger on the boat. All of it. I was watching. You can't fool a man who's watched people drink his ginger.\"" },
    { say: "rafa", text: "\"Supper's at six for the Commons. I'm not Commons. I'm staying anyway, till she tells me to go. She hasn't. I'm counting that as a job.\"" },
    LEARN("rafa_2"),
    { choice: [
      { text: "\"It's just cooking, Rafa. This is a card school.\"", steps: [{ say: "rowan", text: "\"It's just cooking, Rafa. This is a card school.\"" },
        { text: "He puts the knife down, which he has not done all afternoon." },
        { say: "rafa", text: "\"Just.\" He says it slowly, tasting it, and doesn't like the taste. \"Eighteen people eat tonight because of just cooking.\" Then he picks the knife back up, and that is all." },
        LEARN("rafa_dislike_3"), AFF("rafa", -2, "Said it's just cooking")] },
      { text: "Char peppers with him.", steps: [{ show: "odalys" }, { text: "He shows you how to blacken the skins over the flame and let them sweat in a bowl under a plate. Mama Odalys glances over once and says nothing, which you understand is the highest grade in this room." }, { say: "rafa", text: "\"You hear that silence? That's a pass.\"" }, LEARN("rafa_like_4"), AFF("rafa", 2, "Helped with the peppers")] },
      { text: "\"What's for supper?\"", steps: [{ say: "rowan", text: "\"What's for supper?\"" }, { say: "rafa", text: "\"Black beans, rice, plantain, and something with pork that Mama won't name in front of the petition girl.\" He grins. \"You'll see. Come hungry. That's an instruction.\"" }] },
      { text: "\"Why cook here? You've got a whole dining room in Rare Hall.\"", steps: [{ say: "rowan", text: "\"Why cook here? You've got a whole dining room in Rare Hall.\"" }, { when: NOT(KN("rafa_x_kitchen_holiday")), say: "rafa", text: "\"Rare Hall has a bell and a man who brings the soup. Nobody there needs me.\" He sweeps peppers into the bowl. \"Here, eighteen people and one stove. That's not work. That's a holiday.\"" },
        { when: KN("rafa_x_kitchen_holiday"), say: "rafa", text: "\"Rare Hall has a bell and a man who brings the soup. Nobody there needs me.\" He sweeps peppers into the bowl. \"You know what this is for me. You promised not to tell.\"" },
        { say: "rafa", text: "\"And my roommate is Cas. Room 103. He describes everything I cook, out loud, while I'm cooking it. Down here there's a radio. The radio doesn't need a plate.\"" }, LEARN("rafa_x_kitchen_holiday", "rafa_x_roommate_cas"), AFF("rafa", 1, "Asked why he cooks here")] }] },
    ...CLOSE("rafa", "post_placement", { again: AGAIN1("rafa", "\"Peppers are sweating. So am I. Six o'clock, Vance. Hungry.\"", "\"Taste that.\" A spoon, held out. \"No. Don't tell me. Your face told me.\"") })
  ]
});

scene("talk_rafa_evening1", {
  steps: [
    ...OPEN("rafa", "evening1", [
      { when: SUPPED, text: (s) => MT("rafa")(s) ? "The long table has been wiped down. Rafa stands at the sink with a towel over his shoulder, drying pots with the care of a man handling instruments." : "The long table has been wiped down. A boy in a chef's bandana stands at the sink with a towel over his shoulder, drying pots with the care of a man handling instruments." },
      { when: NOT(SUPPED), text: (s) => MT("rafa")(s) ? "Rafa stands at the stove with a ladle in each hand, while behind him the long table fills up, one gray collar at a time." : "A boy in a chef's bandana stands at the stove with a ladle in each hand, while behind him the long table fills up, one gray collar at a time." }]),
    { when: NOT(SUPPED), say: "rafa", text: "\"Sit. Anywhere. Mama doesn't do places. Mama does plates.\" He doesn't look round. \"After, come and talk to me. Before, eat.\"" },
    { when: NOT(SUPPED), jump: "short" },
    { say: "rafa", text: "\"Eighteen plates came back clean. Eighteen. One came back twice: the clipboard girl from three. Mama slid her another and said nothing. I'm learning when to say nothing.\"" },
    { say: "rafa", text: (s) => "\"And " + (MT("hedda")(s) ? "Hedda" : "the petition girl") + " said, 'Fine. FINE. The rice is good.'\" He holds a pot up to the light, very casually. \"That was my rice.\"" },
    LEARN("rafa_x_commons_rice"),
    // supper_dishes (Pflicht, am Ende von welcome_supper): Mama hat ihm ihre Spüle gegeben
    { say: "rafa", text: "\"And she gave me the sink.\" He tells it to the pot. \"Any night I want it. I said 'every night' out loud, in front of everybody. Like a fool. I'd say it again.\"" },
    { say: "rafa", text: "\"Cas came down after dinner to tell me about the Rare Hall soup. He described it for four minutes. I could tell from the description it needed salt.\"" },
    { choice: [
      { text: "\"How do you make the rice?\"", steps: [{ say: "rowan", text: "\"How do you make it?\"" }, { say: "rafa", text: "\"Toast it first, in the fat, till it smells like bread. Then the water. Then you leave it alone. Most people can't leave it alone.\" He points the towel at you. \"Most people are most people.\"" }, AFF("rafa", 2, "Asked for the recipe"), NOTE("rafa", "Made the rice for the first Commons supper. The secret: toast it in the fat first, then leave it alone.")] },
      { text: "Pick up a towel and dry.", steps: [{ text: "You take the next pot. He watches you dry it, says nothing, and hands you a second one, which you understand is a promotion." }, { say: "rafa", text: "\"Who taught you to dry a pot like that? Somebody who did it for money.\"" }, { say: "rowan", text: "\"My aunt. A laundromat. It's mostly towels.\"" }, { say: "rafa", text: "\"Towels are towels. That's a good aunt.\"" }, TELL("rafa", "rowan_1"), AFF("rafa", 2, "Helped dry the pots")] },
      { text: "\"You eaten?\"", steps: [{ say: "rowan", text: "\"You eaten?\"" }, { say: "rafa", text: "\"...Nobody asks me that.\" He looks honestly startled. \"No. I was going to. I was busy feeding the Commons.\"" }, { text: "He takes a roll out of his apron pocket and eats it in four bites while you watch." }, { say: "rafa", text: "\"There. Happy?\" A pause. \"Me too, actually.\"" }, LEARN("rafa_x_forgets_to_eat"), AFF("rafa", 2, "Asked whether he had eaten")] },
      { text: "\"Go home, Rafa. It's late.\"", steps: [{ say: "rowan", text: "\"Go home, Rafa. It's late.\"" }, { say: "rafa", text: "\"Home is up the hill, with a hatch in the wall.\" He hangs the towel on its nail. \"Five more minutes. Then I go.\"" }] },
      { text: "\"I skipped lunch, so I wolfed it. Didn't really taste it.\"", steps: [{ say: "rowan", text: "\"I skipped lunch, so I wolfed it. Didn't really taste it.\"" },
        { say: "rafa", text: "\"You skipped —\" He stops drying. Firm and brief now, not a drawl in it. \"Don't skip. And next time, taste. Mama put four hours in that pot.\"" },
        LEARN("rafa_dislike_4"), AFF("rafa", -1, "Ate without tasting")] }] },
    { flag: "talk_rafa_evening1_seen" }, { time: 5 }, { end: true },
    { label: "short" },
    { time: 2 },
    { end: true },
    ...CLOSE("rafa", "evening1", { again: AGAIN1("rafa", "\"Last pot. Then the hill. Good night, Vance.\" A look. \"You eaten? You have. I watched.\"", { w: NOT(SUPPED), t: "\"Sit! Eat! Talk after!\"" }) })
  ]
});

scene("talk_rafa_day2", {
  steps: [
    ...OPEN("rafa", "day2"),
    { say: "rafa", text: "\"Orientation was three hours of people telling me where things are. Nobody told me where the kitchen is. I already knew. It was the only thing I knew.\"" },
    { say: "rafa", text: "\"The board put me low. Good. Low is quiet. Nobody challenges you down there but people who want a game, and those are the good ones.\"" },
    { say: "rafa", text: "\"Supper at Mama's from tonight is six till seven-thirty, every night. I'm washing up after. If you come late, come to the back door. The back door always has something.\"" },
    { choice: [
      { text: "\"You eaten?\"", steps: [{ say: "rowan", text: "\"You eaten?\"" }, { when: KN("rafa_x_forgets_to_eat"), say: "rafa", text: "\"Twice. You asked me last night, so this morning I ate first. You're a bad influence, Vance. Keep going.\"" },
        { when: NOT(KN("rafa_x_forgets_to_eat")), say: "rafa", text: "\"...Nobody asks me that.\" He looks honestly startled. \"No. I was going to. I was busy feeding Cas.\"" },
        { when: NOT(KN("rafa_x_forgets_to_eat")), text: "He takes a roll out of his apron pocket and eats it in four bites while you watch." },
        { when: NOT(KN("rafa_x_forgets_to_eat")), say: "rafa", text: "\"There. Happy?\" A pause. \"Me too, actually.\"" },
        Object.assign({}, NOTE("rafa", "Forgets to eat while he feeds everybody else. Nobody asks him whether he has eaten."), { when: NOT(KN("rafa_x_forgets_to_eat")) }),
        LEARN("rafa_x_forgets_to_eat"), AFF("rafa", 1, "Asked whether he had eaten")] },
      { text: "\"What's Mama teaching you?\"", steps: [{ say: "rowan", text: "\"What's Mama teaching you?\"" }, { say: "rafa", text: "\"Today? Nothing. Today I wash. You don't get taught till she's watched you wash. Properly. All the way down to the pans.\" As if describing a sacred order: \"Thursday, she says. Maybe a peeler.\"" }, LEARN("rafa_x_mama_apprentice")] }] },
    ...CLOSE("rafa", "day2", { desc: true, lines: ["\"Roll's gone. Second roll's in the other pocket, for emergencies. You're not an emergency. Yet.\""] })
  ]
});

// Ortsfassungen (99-talk-route.js): die Grundfassung oben (Abendessen bei Mama, Abwasch) gehört in Mamas Küche; Fischmarkt früh, Hafen
// mittags (Limetten für Mama) und die Lobby nach dem Abwasch haben je ein eigenes Gespräch
STORY.talkHome.rafa_day2 = ["commons_kitchen"];
scene("talk_rafa_day2@fish_market", {
  steps: [
    ...OPEN("rafa", "day2@fish_market", [
      { text: (s) => MT("rafa")(s) ? "At the Fish Market in Port Mulligan, Rafa stands at the end of a stall with his bandana knotted tight, peering into the eyes of a row of mackerel as if he were interviewing them." : "At the Fish Market in Port Mulligan, a broad, easy boy in a chef's bandana stands at the end of a stall, peering into the eyes of a row of mackerel as if he were interviewing them." }]),
    { say: "rafa", text: "\"Vance. You're up.\" He doesn't look away from the fish. \"Mama wants six for tonight. Good ones. The good boats are in by seven and gone by eight.\"" },
    { say: "rafa", text: "\"Orientation at nine. I'll be in the back row smelling of mackerel. Nobody sits next to the mackerel boy. I get the whole bench.\"" },
    { choice: [
      { text: "\"Wouldn't frozen be easier? Then you could sleep in.\"", steps: [{ say: "rowan", text: "\"Wouldn't frozen be easier? Then you could sleep in.\"" }, { say: "rafa", text: "\"Frozen.\" He says it the way other people say a swear word in church. Then, kindly enough: \"Vance. We're on an island. The sea's right there. Frozen is for people who can't see the sea.\"" }, AFF("rafa", -1, "Suggested frozen fish")] },
      { text: "\"Teach me how to pick one.\"", steps: [{ say: "rowan", text: "\"Teach me how to pick one.\"" },
        { say: "rafa", text: "\"Eyes first. Clear, not cloudy.\" He takes your hand and presses your thumb gently into the side of a fish. \"Then that. It should come back, like a good cushion. If it stays down, it's tired. You don't feed people tired.\"" },
        AFF("rafa", 2, "Wanted to learn to pick a fish"), NOTE("rafa", "Buys fish for Mama's kitchen at the Port Mulligan market at dawn. Taught Rowan to press a fish: \"It should come back, like a good cushion.\"")] },
      { text: "\"Aren't you going to miss the board?\"", steps: [{ say: "rowan", text: "\"Aren't you going to miss the board?\"" }, { say: "rafa", text: "\"Board goes up at quarter to eight. It'll still be there at nine.\" He holds up a mackerel by the tail. \"This won't.\"" }, AFF("rafa", 1, "Asked about my morning")] }] },
    ...CLOSE("rafa", "day2@fish_market", { lines: ["\"Five. One more. The man with the limes is coming over. Brace yourself for the knee.\""] })
  ]
});
scene("talk_rafa_day2@harbor", {
  steps: [
    ...OPEN("rafa", "day2@harbor", [
      { text: (s) => MT("rafa")(s) ? "On the harbor wall in Port Mulligan, Rafa sits beside an empty crate with his feet dangling, watching a small boat come in under one patched sail." : "On the harbor wall in Port Mulligan, a broad, easy boy in a chef's bandana sits beside an empty crate with his feet dangling, watching a small boat come in under one patched sail." }]),
    { say: "rafa", text: "\"Pilar said the tour does the workshops. I asked if that meant a kitchen. She said no.\" He shrugs. \"Mama needs limes off the noon boat. Pilar said fine, if I'm back for the counting.\"" },
    { say: "rafa", text: "\"The man on that boat sells limes and talks about his knee. You get both. The limes are good. The knee's better than it sounds.\"" },
    { choice: [
      { text: "\"What's wrong with his knee?\"", steps: [{ say: "rowan", text: "\"What's wrong with his knee?\"" }, { say: "rafa", text: "\"Nothing, now. That's the story: forty minutes of how it used to be wrong.\" Fondly: \"I've heard it three times. It gets a better ending every time.\"" }, AFF("rafa", 1, "Asked about the knee")] },
      { text: "Hold the crate steady while he counts the limes.", steps: [{ text: "You hold the crate on the wall while the boat bumps in. Rafa counts limes into it two at a time, and the man with the knee starts his story at the first lime and is still on the first winter by the twentieth." },
        { say: "rafa", text: "\"You stood through the whole first winter.\" He takes the crate, pleased. \"Most people leave at the frost. You'll be invited back.\"" },
        AFF("rafa", 2, "Held the crate through the knee story"), NOTE("rafa", "Fetches limes for Mama off the noon boat in Port Mulligan. The lime man always tells the story of his knee.")] },
      { text: "\"Let me haggle for you. I'm good at it.\"", steps: [{ say: "rowan", text: "\"Let me haggle for you. I'm good at it.\"" }, { say: "rafa", text: "\"No haggling.\" Quick, and not cross. \"He gives Mama a price, Mama gives him a jar of pickle at Christmas. You haggle, the pickle's off. It's a whole system, Vance.\"" }, AFF("rafa", -1, "Offered to haggle")] }] },
    ...CLOSE("rafa", "day2@harbor", { lines: ["\"Twenty limes, one knee. Back for the counting.\""] })
  ]
});
scene("talk_rafa_day2@rare_lobby", {
  steps: [
    ...OPEN("rafa", "day2@rare_lobby", [
      { text: (s) => MT("rafa")(s) ? "In the Rare Hall lobby, Rafa leans on the porter's desk with his sleeves still rolled up from the washing up, having set a napkin-wrapped roll down in front of the night porter like an offering." : "In the Rare Hall lobby, a broad, easy boy in a chef's bandana leans on the porter's desk with his sleeves still rolled up from washing up, having set a napkin-wrapped roll down in front of the night porter like an offering." }]),
    { say: "rafa", text: "\"Washed up for eighteen. Walked back up the avenue. Rare Hall smells of floor polish.\" He nudges the roll a finger's width closer to the porter. \"He's been on since six. Nobody brings the porter anything.\"" },
    { say: "rafa", text: "\"Mama says the beans are different on Wednesdays. I've looked. They're the same beans, with more opinion.\"" },
    { choice: [
      { text: "\"Is there a roll for you?\"", steps: [{ say: "rowan", text: "\"Is there a roll for you?\"" },
        { text: "He blinks. Then, slowly, out of his jacket pocket: a second roll." },
        { say: "rafa", text: "\"Emergency roll.\" He looks at it. \"...You'll sit with me while I eat it? Then it's supper, not an emergency.\"" },
        AFF("rafa", 2, "Asked about my own roll"), NOTE("rafa", "Takes a roll up to the Rare Hall night porter after washing up at Mama's. Ate his own last roll only once Rowan sat with him.")] },
      { text: "\"You should rest. Let somebody else wash up tomorrow.\"", steps: [{ say: "rowan", text: "\"You should rest. Let somebody else wash up tomorrow.\"" }, { say: "rafa", text: "\"Somebody else.\" He thinks about it honestly, the way he'd taste something. \"Mama doesn't let somebody else. She lets me. That's not work, Vance. That's being let.\"" }, AFF("rafa", -1, "Told me to let somebody else wash up")] },
      { text: "\"How did the kitchen go tonight?\"", steps: [{ say: "rowan", text: "\"How did the kitchen go tonight?\"" }, { say: "rafa", text: "\"Somebody broke a plate. Mama said, 'Good. Now we know which one was weak.'\" He grins. \"I'm going to say that about everything for a week.\"" }, AFF("rafa", 1, "Asked about the kitchen")] }] },
    ...CLOSE("rafa", "day2@rare_lobby", { lines: ["\"Roll's delivered. Porter's eating. Day's done.\""] })
  ]
});

scene("talk_rafa_classes", {
  steps: [
    ...OPEN("rafa", "classes"),
    { say: "rafa", text: (s) => "\"Auxiliary does events, and events need food, so I'm on the event-staff track. " + (s.day === 3 ? "This morning, before the bell, was 'floor'. Floor means you carry chairs. I carried forty chairs up for the Club Fair, and nobody" : "Yesterday was 'floor'. Floor means you carry chairs. I carried forty chairs, and nobody") + " fed the people carrying chairs.\"" },
    LEARN("rafa_x_event_staff"),
    { say: "rafa", text: "\"So I fed the people carrying chairs. Banana bread from Mama's tin. Now Ms. Laurent wants to know where the bread came from.\"" },
    { when: D3, say: "rafa", text: "\"This afternoon, the Club Fair. There's no cooking club on the list. I've looked twice. I've got cornbread in the oven anyway. Cornbread doesn't need a list.\"" },
    { when: D5, say: "rafa", text: "\"And tonight, the fire on your beach. Mama's giving me the grill. Corn, plantain, and whatever the boats bring in this morning. Come before the duels; after the duels there's only corn.\"" },
    { choice: [
      { text: "\"Where did the bread come from?\"", steps: [{ say: "rowan", text: "\"Where did the bread come from?\"" }, { say: "rafa", text: "\"From a tin, on a shelf, belonging to a woman who doesn't need to know.\" He taps his nose. \"She'll know. She knows everything. I'll confess on Monday with a slice.\"" }] },
      { text: "\"What would you cook for a whole tournament?\"", steps: [{ say: "rowan", text: "\"What would you cook for a whole tournament?\"" }, { say: "rafa", text: "\"Oh.\" He nearly sits down on nothing. \"Rice and beans for the players: slow food, keeps you level. Fried plantain at the break, for morale. And for the finalists —\" He stops. \"No. That's for when I do it.\"" }, LEARN("rafa_11"), AFF("rafa", 2, "Asked what he would cook"), NOTE("rafa", "Already has a menu for catering a whole tournament. The finalists' dish is a secret \"for when I do it\".")] },
      { text: "\"What's for supper tonight?\"", steps: [{ say: "rowan", text: "\"What's for supper tonight?\"" }, { say: "rafa", text: "\"At Mama's? Beans. Different beans. She says they're different. I trust her. Six o'clock, and don't sit at the end near the door; that's Leona's end. Everybody knows that by now.\"" }] }] },
    ...CLOSE("rafa", "classes", { desc: true, lines: ["\"Forty chairs. My arms are still counting. The bread's gone.\""] })
  ]
});

scene("talk_rafa_club_fair", {
  steps: [
    ...OPEN("rafa", "club_fair", [
      { when: FAIR, text: (s) => MT("rafa")(s) ? "Behind a trestle table at the edge of the Club Fair Rafa is handing out squares of something golden from a tray, and the queue is longer than any club's." : "Behind a trestle table at the edge of the Club Fair a boy in a chef's bandana is handing out squares of something golden from a tray, and the queue is longer than any club's." }]),
    { when: FAIR, say: "rafa", text: "\"There's no cooking club. I asked. So I brought a tray and stood here.\" He hands a square to a boy still signing up for something. \"Now there's a cooking club. It's me.\"" },
    { when: NOT(FAIR), say: "rafa", text: "\"There was no cooking club at the fair. So I brought a tray of cornbread and stood at the edge. By five there was a cooking club. It's me, and a sheet.\"" },
    LEARN("rafa_x_cooking_club"),
    { say: "rafa", text: "\"Pilar from the council came over to tell me I need a charter. I gave her a square. She went away to think about it.\"" },
    { choice: [
      { text: "Take a square.", when: FAIR, steps: [{ text: "It is cornbread, still warm, with something hot hidden in it that arrives a second late." }, { say: "rafa", text: "\"That's the second bite. Everybody comes back for the second bite.\"" }, AFF("rafa", 1, "Came back for the second bite")] },
      { text: "\"Put me on the sheet.\"", steps: [{ say: "rowan", text: "\"Put me on the sheet.\"" }, { say: "rafa", text: "\"Write your name. Underneath, write what you want to eat.\" He watches you write. \"Good. That's the most important sheet on this island.\"" }, LEARN("rafa_x_cooking_club"), AFF("rafa", 1, "Joined his cooking club"), { flag: "talk_rafa_club" }, NOTE("rafa", "Started an unofficial cooking club at the Club Fair with a tray of cornbread. The sign-up sheet asks what you want to eat.")] },
      { text: "\"What else is worth joining?\"", steps: [{ say: "rowan", text: "\"What else is worth joining?\"" }, { say: "rafa", text: "\"Swim squad, if you want an appetite. Outdoor club, if you want a big one. The theater gives you tea at rehearsals, but it's bad tea. I've told them. They said I could join and fix it.\"" }] },
      { text: "Take a bite, find it too hot, and drop the rest in the bin.", when: FAIR, steps: [{ text: "The heat arrives late and all at once. You drop the rest of the square in the bin by the trestle." },
        { text: "He watches it go in. For a second he says nothing at all." },
        { say: "rafa", text: "\"Next time give it back.\" Not angry. Firm and brief. \"Somebody else would have eaten it.\"" },
        LEARN("rafa_dislike_2"), AFF("rafa", -1, "Threw his food away")] }] },
    ...CLOSE("rafa", "club_fair", { desc: true, lines: ["\"Tray's empty. Charter's pending. Club's thriving.\""] })
  ]
});

scene("talk_rafa_bonfire", {
  steps: [
    ...OPEN("rafa", "bonfire", [
      { when: D5, text: (s) => MT("rafa")(s) ? "At the grill by the fire Rafa has his sleeves pushed up and the firelight on his face, feeding people in order of how unhappy they look." : "At the grill by the fire a boy in a chef's bandana has his sleeves pushed up and the firelight on his face, feeding people in order of how unhappy they look." }]),
    Object.assign({}, LEARN("rafa_1"), { when: D5 }),
    { when: D5, say: "rafa", text: "\"Corn, plantain, and fish from this morning's boats. Mama gave me the grill for the night. The *whole* grill.\" He turns a skewer. \"I'm being calm about it. Look how calm I'm being.\"" },
    { when: D5, choice: [
      { text: "\"What's good?\"", steps: [{ say: "rowan", text: "\"What's good?\"" }, { say: "rafa", text: "\"Everything. But for you —\" He picks a skewer without looking. \"Plantain. You've had a week. Plantain is for a week.\"" }, AFF("rafa", 1, "Let him choose"),
        { choice: [
          { text: "\"Just give me whatever's quickest. I'll eat it on the way.\"", steps: [{ say: "rowan", text: "\"Just give me whatever's quickest. I'll eat it on the way.\"" }, { say: "rafa", text: "\"On the way.\" He hands it over anyway. \"Food eaten walking goes straight to your feet, Mama says. Doesn't touch the sides.\"" }, { text: "He is already turning to the next person." }, LEARN("rafa_dislike_4"), AFF("rafa", -1, "Ate on the way")] },
          { text: "Take the plantain and eat it slowly.", steps: [{ say: "rafa", text: "\"See? Slowly. Now you know what a week tastes like.\"" }] }] }] },
      { text: "\"Come on, Rafa, faster. There's a queue.\"", steps: [{ say: "rowan", text: "\"Come on, Rafa, faster. There's a queue.\"" },
        { say: "rafa", text: "\"Fire doesn't hurry.\" He doesn't look up, and he doesn't go any faster. \"Neither do I. Back of the queue, Vance.\"" },
        LEARN("rafa_dislike_6"), AFF("rafa", -1, "Rushed him at the grill")] },
      { text: "\"Give me the tongs for ten minutes. Go and eat.\"", steps: [{ say: "rowan", text: "\"Give me the tongs for ten minutes. Go and eat.\"" }, { say: "rafa", text: "\"...You'd do that?\" He hands you the tongs as if they were a baby. \"Ten minutes. Turn them at the char, not before.\"" }, { text: "He sits on a log and eats for the first time all evening, and does not once take his eyes off the grill." }, LEARN("rafa_x_forgets_to_eat"), AFF("rafa", 2, "Took the tongs so he could eat")] }] },
    { when: D6, say: "rafa", text: "\"The fire? Forty skewers. Thirty-eight came back as sticks. One I gave to the gull that follows Mikoto, because it had been very patient. And one I hid.\"" },
    Object.assign({}, LEARN("mikoto_x_gull_pemberton"), { when: D6 }),
    Object.assign({}, TELL("rafa", "mikoto_x_gull_pemberton"), { when: D6 }),
    { when: D6, say: "rafa", text: "\"Cas commentated every plate, and people ate faster. I think we've invented something.\"" },
    Object.assign({}, LEARN("cas_like_4"), { when: D6 }),
    { when: D6, say: "rafa", text: "\"Today: town. Fish market's done by now, but the fruit man's there till noon. Carts from the gate on the hour. Night Market from six. I've got a list from Mama and a list of my own, and mine is longer.\"" },
    { when: D6, choice: [
      { text: "\"That was a good fire.\"", when: F("bf_attended"), steps: [{ say: "rowan", text: "\"That was a good fire.\"" }, { say: "rafa", text: "\"It was.\" He looks you over. \"You could've eaten one more, though. That's the one I hid. It's in Mama's warmer, behind the beans. Go. Don't tell Cas.\"" }, AFF("rafa", 1, "Liked the fire")] },
      { text: "\"I missed it. Save me a skewer next time.\"", when: NF("bf_attended"), steps: [{ say: "rowan", text: "\"I missed it. Save me a skewer next time.\"" }, { say: "rafa", text: "\"I saved you one this time. That's the one I hid. It's in Mama's warmer, behind the beans. Go. Don't tell Cas.\"" }, AFF("rafa", 1, "Wanted a skewer")] },
      { text: "\"You invented a cooking show.\"", steps: [{ say: "rowan", text: "\"You invented a cooking show.\"" }, { say: "rafa", text: "\"Don't say that in front of him. He'll want a theme tune.\"" }] }] },
    ...CLOSE("rafa", "bonfire", { desc: true, lines: [{ w: D5, t: "\"Grill's hot. Hands are warm. Next!\"" }, { w: D6, t: "\"Grill's cold. Hands are warm. Good morning.\"" }] })
  ]
});

scene("talk_rafa_town", {
  steps: [
    ...OPEN("rafa", "town", [
      { when: NM, text: (s) => MT("rafa")(s) ? "At a spice stall at the Night Market Rafa and an old woman with gold teeth are arguing, with enormous pleasure, about cardamom." : "At a spice stall at the Night Market a boy in a chef's bandana and an old woman with gold teeth are arguing, with enormous pleasure, about cardamom." }]),
    { say: "rafa", text: "\"Port Mulligan's got a fish market at six, a fruit man who talks about his knee, and now this.\" He holds up a twist of paper. \"Black cardamom. Smoked. She had three jars. I have one. That was a negotiation.\"" },
    LEARN("rafa_like_6"),
    { say: "rafa", text: "\"Mama's list is done. This isn't on it. This is for me.\"" },
    { when: D6, say: "rafa", text: "\"Last cart back at half past nine, from Main Street. Teobalt wrote it on my hand, but the hand's been in a lot of things since. I'm going by the church bell.\"" },
    { when: D7, say: "rafa", text: "\"This afternoon, the beach. Swim squad asked for 'snacks'. I'm bringing snacks. Big snacks. Snacks with a plan.\"" },
    { choice: [
      { text: "\"What will you make with it?\"", steps: [{ say: "rowan", text: "\"What will you make with it?\"" }, { say: "rafa", text: "\"Something for my father's weekly call.\" He says it lightly. \"So that when he asks what I'm learning, I can say 'smoke', and he can't argue with smoke.\"" }, { say: "rafa", text: "\"Something slow, on a Sunday, when Mama lets me have the back burner. Come by the kitchen door and smell it. That's free. Eating it costs a story.\"" }, LEARN("rafa_x_cardamom_father", "rafa_dislike_5"), AFF("rafa", 1, "Asked what it was for"), NOTE("rafa", "Bought smoked black cardamom at the Night Market \"for my father's weekly call\".")] },
      { text: "\"Let me buy you something that's not on a list.\"", steps: [{ say: "rowan", text: "\"Let me buy you something that's not on a list.\"" }, { say: "rafa", text: "\"Off the list?\" He is visibly moved. \"A pear. That one.\" A finger moves. \"Not that one. That one's been to a party.\"" }, AFF("rafa", 1, "Bought him something off the list")] },
      { text: "\"Where's good to eat in town?\"", steps: [{ say: "rowan", text: "\"Where's good to eat in town?\"" }, { say: "rafa", text: "\"The stall with the blue awning, by the harbor. Fried fish in paper. Don't let them put the sauce on; ask for it on the side and use half. Trust me. Half is a lot.\"" },
        { choice: [
          { text: "\"Half. Noted.\"", steps: [{ say: "rowan", text: "\"Half. Noted.\"" }, { say: "rafa", text: "\"And eat it sitting down. On the harbor wall, facing the boats.\"" }] },
          { text: "\"I'll probably skip lunch. There's too much to see.\"", steps: [{ say: "rowan", text: "\"I'll probably skip lunch. There's too much to see.\"" }, { say: "rafa", text: "\"Skip —\" He looks genuinely pained. He takes a paper bag out of his basket and puts it in your hand. \"Bread. Cheese. Don't argue.\"" }, { say: "rafa", text: "More quietly: \"People who skip meals always say there's too much to see.\"" }, LEARN("rafa_dislike_1"), AFF("rafa", -1, "Said I'd skip lunch")] }] }] }] },
    ...CLOSE("rafa", "town", { desc: true, lines: [{ w: NM, t: "\"Smoke. That's what she says it tastes of. Smoke and patience.\"" }] })
  ]
});

scene("talk_rafa_beach", {
  steps: [
    ...OPEN("rafa", "beach", [
      { text: (s) => MT("rafa")(s) ? "Rafa has claimed a towel table at the back of the cove and filled it for a crowd that hasn't arrived yet: rice balls, cut mango, a cool box of something pink." : "A boy in a chef's bandana has claimed a towel table at the back of the cove and filled it for a crowd that hasn't arrived yet: rice balls, cut mango, a cool box of something pink." }]),
    { say: "rafa", text: "\"Swim squad asked for 'snacks'. These are snacks.\" They are a feast. \"If I called it lunch, Mama would want to inspect it. Snacks don't get inspected.\"" },
    { say: "rafa", text: "\"Sunny's eaten four rice balls between whistles. Baylee's going red in real time; I've given him mango and the shady end of the table. Somebody has to look after the big ones.\"" },
    { choice: [
      { text: "\"Did you swim?\"", steps: [{ say: "rowan", text: "\"Did you swim?\"" }, { say: "rafa", text: "\"Me? I cook near water. That's my relationship with water. It's a good one. It's respectful.\"" }, LEARN("rafa_x_no_swim"), NOTE("rafa", "Does not swim: \"I cook near water. That's my relationship with water.\""),
        { choice: [
          { text: "\"Come on, just one dip. The food will be fine for five minutes.\"", steps: [{ say: "rowan", text: "\"Come on, just one dip. The food will be fine for five minutes.\"" }, { say: "rafa", text: "\"The food will be fine.\" He doesn't move. \"The food is never fine for five minutes. That's the whole secret, and nobody believes it.\"" }, AFF("rafa", -1, "Wanted me to leave the table")] },
          { text: "\"Respectful is good. The sea respects you back.\"", steps: [{ say: "rowan", text: "\"Respectful is good. The sea respects you back.\"" }, { say: "rafa", text: "\"Exactly. We have an arrangement.\"" }] }] }] },
      { text: "\"What's the pink stuff?\"", steps: [{ say: "rowan", text: "\"What's the pink stuff?\"" }, { say: "rafa", text: "\"Guava, lime, a bit of salt, a lot of ice.\" He pours you a cup. \"The salt is for Sunny. She sweats like a horse and won't admit it.\"" },
        { choice: [
          { text: "Drink it slowly.", steps: [{ text: "He watches you taste it, and nods once, satisfied, as if a delivery had arrived on time." }] },
          { text: "Drink it in one go.", steps: [{ text: "It is gone in three swallows. Rafa watches the empty cup the way some people watch a dropped plate." }, { say: "rafa", text: "\"...Did it taste of anything?\"" }, AFF("rafa", -1, "Drank it in one go")] }] }] },
      { text: "Sit down and eat with him.", steps: [{ text: "You sit. He serves you before himself, which you expected, and then, after a look from you, serves himself, which you did not." }, LEARN("rafa_x_forgets_to_eat"), { say: "rafa", text: "\"There. Two people eating. That's a table.\"" }, AFF("rafa", 2, "Made him sit and eat"),
        { choice: [
          { text: "\"You'd make a great engineer, you know. You think like one.\"", steps: [{ say: "rowan", text: "\"You'd make a great engineer, you know. You think like one.\"" }, { say: "rafa", text: "\"An engineer.\" He sets the spoon down. \"My father says that every week.\"" }, { text: "He smiles, and it does not get all the way up." }, LEARN("rafa_dislike_5"), AFF("rafa", -1, "Said I'd make a good engineer")] },
          { text: "\"Best table on the beach.\"", steps: [{ say: "rowan", text: "\"Best table on the beach.\"" }, { say: "rafa", text: "\"Only table on the beach. Still counts.\"" }] }] }] }] },
    ...CLOSE("rafa", "beach", { desc: true, lines: [{ w: COVE("rafa"), t: "\"Mango's gone. Rice balls are going. The pink stuff is a secret, even from me.\"" }] })
  ]
});

scene("talk_rafa_week2", {
  steps: [
    ...OPEN("rafa", "week2"),
    { when: D8, say: "rafa", text: "\"The printed sheet says I went down two. Good. I played four games this week and lost three of them talking about lunch.\"" },
    { when: (s) => s.day > 8, say: "rafa", text: "\"The board moves, I eat, the board moves again. I've stopped looking on Mondays. Cas reads it out to me anyway, like a weather report, while I'm frying.\"" },
    { say: "rafa", text: "\"Mama gave me a peeler on my first Thursday. My own, with my name scratched in the handle.\" He shows you: RAFA, in her capitals. \"I'm not going to make a thing of it.\"" },
    LEARN("rafa_x_peeler", "rafa_x_mama_apprentice"),
    { when: MT("hedda"), say: "rafa", text: "\"And Hedda left a leaflet on my tray. About fish. I read it to the end. Twice.\" He checks a pot that isn't there. \"She'd written 'acceptable' next to my name. I'm going to get a better word than 'acceptable' out of her if it takes all year.\"" },
    Object.assign({}, LEARN("rafa_x_hedda_word"), { when: MT("hedda") }),
    { when: (s) => s.day >= 9 && s.day <= 13, say: "rafa", text: "\"Market day's coming, Saturday, the big one: all of Main Street and the quay, eight-thirty till two. I'm taking two baskets and no opinions. The opinions I'll buy there.\"" },
    { choice: [
      { text: "\"You're making a thing of it.\"", steps: [{ say: "rowan", text: "\"You're making a thing of it.\"" }, { say: "rafa", text: "\"I'm making the biggest thing of it.\" A big warm laugh. \"Don't tell anybody in Rare Hall. They'll all want peelers.\"" }, AFF("rafa", 1, "Let him make a thing of it")] },
      { text: "\"What would it take, a better word from Hedda?\"", when: MT("hedda"), steps: [{ say: "rowan", text: "\"What would it take, a better word from Hedda?\"" }, { say: "rafa", text: "\"Fish she can't argue with. Caught right, used whole, nothing wasted.\" He has thought about this. \"So: a fisherman, a recipe and nerve. I have one of the three.\"" }, LEARN("rafa_x_hedda_word"), NOTE("rafa", "Wants to earn a better word than \"acceptable\" from Hedda, with fish she cannot argue with.")] },
      { text: "\"What's good at Mama's this week?\"", steps: [{ say: "rowan", text: "\"What's good at Mama's this week?\"" }, { say: "rafa", text: "\"Wednesday's the fish. Friday's whatever's left, which is the best night. Come Friday, before the fire. Bring an appetite and somebody who hasn't eaten.\"" },
        { choice: [
          { text: "\"Friday. I'll bring Nathan. He hasn't eaten since Tuesday.\"", steps: [{ say: "rowan", text: "\"Friday. I'll bring Nathan. He hasn't eaten since Tuesday.\"" }, { say: "rafa", text: "\"Perfect. Somebody hungry is the best compliment.\"" }] },
          { text: "\"Honestly, I'm not fussy. It's all just food to me.\"", steps: [{ say: "rowan", text: "\"Honestly, I'm not fussy. It's all just food to me.\"" }, { say: "rafa", text: "\"Just food.\" He says it the way you would repeat a wrong price. \"Come Friday anyway. I'll change your mind. Mama says that's my job.\"" }, LEARN("rafa_dislike_3"), AFF("rafa", -1, "Said it's all just food")] }] }] }] },
    ...CLOSE("rafa", "week2", { desc: true, lines: ["\"Peeler's in my pocket. It goes everywhere now. You eaten?\""] })
  ]
});

// ───────── Marit ─────────
MEETS.marit = [
  { say: "marit", alias: AL.marit, text: "\"Rowan **VANCE!** The last name on the roll, read out to a *gasp!* I *led* the gasp!\" Two flame-orange tufts of hair quiver. \"Marit Solberg! Commentary track! Theater kid **EXTRAORDINAIRE!**\"" },
  LEARN("marit_x_theater_kid"),
  TELL("marit", "rowan_x_wildcard"),
  MET("marit", FULL.marit)
];
DESC.marit = "A girl with flame-orange hair, orange enamel clips and a black jacket worn like a cape turns toward you as if you had just walked on stage on cue.";
POOL.marit = [
  { w: HASE("marit"), t: (s) => { const e = NEXTE(s, "marit"); return "\"**COMING SOON!** " + CAP(e.what) + "! " + CAP(e.when) + "! " + CAP(e.where) + "! I read the noticeboard so other people don't have to. It's a public service.\""; } },
  { w: AND(FROM(9), (s) => DOW(s) === 1 || DOW(s) === 4, (s) => s.minutes < 1260), t: "\"The Top Deck's live tonight at seven! I'm *reacting* from the second row! If you come, sit where the camera can't see you. It finds me anyway. It's a gift.\"" },
  { w: AND(EVE, (s) => s.minutes < 1150), t: "\"Sunset at seven, *exactly*, like a shop closing! Watch it from your beach. Best seat on the island.\"" },
  { w: AND(MORN, FROM(2)), t: "\"Good *MORNING!* I warm up at the arch of the gate every morning. The arch is the only audience on the island that never misses a cue.\"" },
  { w: AND(WKE, F("lilia_recruited")), t: "\"Lilia Mann is off the island again! And I have *SEEN HER FACE!* I did the reaction. The good one. I'd practiced it for a year and it came out as 'oh, hello'.\"" },
  { w: AND(WKE, NF("lilia_recruited")), t: "\"Lilia Mann is off the island again! *Playing for MONEY!* Fourth year, number one, and I've never once seen her face. I've got a reaction ready for when I do. It's my best one.\"" },
  { w: FROM(8), t: (s) => "\"I check the sheet every Monday for two names: mine, and " + (F("marit_cast_rowan")(s) ? "my brooding stranger's" : "yours") + ". You're doing fine. I'd tell you if you weren't. Loudly.\"" },
  { w: FROM(3), t: "\"Rehearsals at the Little Theater! Bring a *pulse!* The tea is terrible. Rafa says he'll fix it if somebody asks him properly. Nobody knows what 'properly' means.\"" },
  // die Tage nach der Movie Night (Tag 11, 54-movie-night.js)
  { w: AND((s) => s.day === 12 || s.day === 13, F("mn_cushion_rowan")), t: "\"My *ASSASSIN!*\" In a croak. She points at you, then at her own throat. \"Between you and the pirates I've got about nine words left today. I've kept the cushion. It's evidence.\"" },
  { w: AND((s) => s.day === 12 || s.day === 13, F("mn_marit_quiet")), t: "Her voice is mostly gone, and she isn't doing anything about it. \"That was a good dark, last time. In the lounge.\" A small, hoarse pause. \"You can sit there again. I'll plump something.\"" },
  // Erste Probe ohne Route (marit_open_rehearsal, 42c-marit-play.js)
  { w: AND(F("marit_open_reh_done"), F("marit_cast_rowan")), t: "\"The Stranger came to rehearsal! *On his own feet!* Cas still does the thunder for you when you're not there. He says it keeps the part warm.\"" },
  { w: AND(F("marit_open_reh_done"), NF("marit_cast_rowan")), t: "\"My first audience! Back row, clapped at the end, *no notes!* Sammy says you were the better half of the house. He says it like it's bad news.\"" },
  // Romance-Route Marit: ihr Stück mit Rowan (42c-marit-play.js)
  { w: AND((s) => !!(STORY.romance && STORY.romance.route(s) === "marit"), (s) => s.day < 21 || (s.day === 21 && s.minutes < 720), OR(F("marit_reh_done"), (s) => !!(s.vars || {}).marit_reh_skip), NF("marit_matinee_done"), NF("marit_matinee_missed")), t: "\"Sunday the twenty-first! Noon! *The Second Storm Cloud!* Starring the **BROODING STRANGER!** That's you. I keep checking you know.\"" },
  // Ohne Marit-Route: die Matinee (Tag 21) lief ohne Rowan; wer ihre erste Probe kennt, hört, was daraus wurde
  { w: AND((s) => !(STORY.romance && STORY.romance.route(s) === "marit"), (s) => s.day > 21 || (s.day === 21 && s.minutes >= 810), F("marit_open_reh_done"), F("marit_cast_rowan")),
    t: "\"We **OPENED!** On Sunday! *Seven people!*\" She holds up seven fingers, and then her thumbs go in again. \"I didn't call you. Everybody'd just played a Cup. Cas read the Stranger, and there was a cross of tape on the boards with nobody on it. The part's still yours. I don't recast.\"" },
  { w: AND((s) => !(STORY.romance && STORY.romance.route(s) === "marit"), (s) => s.day > 21 || (s.day === 21 && s.minutes >= 810), F("marit_open_reh_done"), NF("marit_cast_rowan")),
    t: "\"We **OPENED!** On Sunday! *Seven people*, and Ms. Laurent in the back row! Cas read the Stranger, off the page, like a very sad weather forecast. You'd have clapped in the right place. There's only one, and they all missed it.\"" },
  { w: F("marit_matinee_done"), t: "\"Ms. Laurent said something nice to me at the matinee, and I've had it framed. Not literally. Nearly literally. It's on my mirror, in lipstick.\"" },
  { t: "\"**ALAS!**\" Ordinary, immediately: \"Nothing's wrong. I just haven't said it for an hour and it builds up.\"" }
];

scene("talk_marit_post_placement", {
  steps: [
    ...OPEN("marit", "post_placement", [
      { text: (s) => MT("marit")(s) ? "Under the arch of the main gate Marit stands with her arms flung wide, declaiming at the stone. The stone, delighted, answers." : "Under the arch of the main gate a girl with flame-orange hair and orange bows stands with her arms flung wide, declaiming at the stone. The stone, delighted, answers." }]),
    { say: "marit", text: "\"Rowan **VANCE!** You find me in *mourning!* **ZERO** wins! **THREE** losses! A *tragedy* in three acts, and I played every one of them to the back row!\"" },
    LEARN("marit_x_placement"),
    { say: "marit", text: "\"Act one: Noor, who ruled on my opening while beating me with it. Act two: Mikoto, who apologized all the way to my Hero. Act three: Rafa, who gave me a biscuit afterward. I died *beautifully* every time.\"" },
    LEARN("marit_x_placement_r1", "marit_x_placement_r2", "noor_x_placement", "mikoto_x_placement", "rafa_x_placement"),
    { say: "marit", text: "\"And the *PHOENIX!* Three games, and she was one turn away in every single one. One turn! Every time! The audience was on the edge of its seat!\" Ordinary: \"The audience was a floor judge. She was very nice about it.\"" },
    LEARN("marit_5"),
    { say: "marit", text: "\"I'm fine, actually,\" she adds, quick and ordinary. \"Three twenty-minute games. Nobody died. I just like saying it.\"" },
    LEARN("marit_x_real_voice"),
    { when: RW, say: "marit", text: (s) => "\"And YOU! " + P(s).rec + "! " + (F("marit_cast_rowan")(s) ? "The BROODING STRANGER" : "The Wildcard") + " triumphs in the domes! I demand it told at supper speed, with pauses!\"" },
    { when: RL, say: "marit", text: (s) => "\"And you went " + P(s).rec + ". Then we are a COMPANY of tragedians!\" Ordinary: \"Sit with me a minute. Losing's nicer in pairs.\"" },
    TELL("marit", "rowan_x_placement_record"),
    { when: F("marit_knows_stagefright"), say: "marit", text: "Ordinary, and quick, before the big voice comes back: \"And the feature table. With everybody on the benches. You did that, with the thing you told me on the boat. Nobody else on this island knows how big that was. I do.\"" },
    { say: "marit", text: "\"And *now!* Rare Hall, room two-oh-one! I share it with a *painter!* Eloise has already put three jars of brushes on my windowsill and lost one of them in my bed. I've cast her as the Tragic Artist. She doesn't know yet.\"" },
    LEARN("marit_x_roommate_eloise", "marit_2"),
    { choice: [
      { text: "\"You're a bit much, you know that?\"", steps: [{ say: "rowan", text: "\"You're a bit much, you know that?\"" },
        { text: "The big voice goes out like a light." },
        { say: "marit", text: "Ordinary, quick and wry: \"I know. I've been told.\" A small smile that doesn't quite reach. \"I'm rehearsing being exactly enough. It's a very long rehearsal.\"" },
        { say: "marit", text: "And then, a beat too late, at full volume again: \"**ANYWAY!**\"" },
        LEARN("marit_dislike_1"), AFF("marit", -2, "Told her she's too much"), { flag: "talk_marit_much" }] },
      { text: "\"Zero and three, and you're still the loudest person on the island.\"", steps: [{ say: "rowan", text: "\"Zero and three, and you're still the loudest person on the island.\"" }, { say: "marit", text: "\"*Thank* you.\" She bows to the arch. The arch bows back. \"That's the only review I wanted.\"" }, AFF("marit", 1, "Gave her the review she wanted")] },
      { text: "\"Does it actually sting?\"", steps: [{ say: "rowan", text: "\"Does it actually sting?\"" }, { say: "marit", text: "\"A bit.\" She looks at the stone. \"Not the losing. The quiet afterward, when they write down the result and nobody says anything.\"" }, LEARN("marit_x_quiet_afterward"), { say: "marit", text: "\"But the *ARCH* applauded!\"" }, AFF("marit", 2, "Asked gently how it really felt"), NOTE("marit", "Lost all three of her placements and did not mind the losing; she minded the quiet afterward, when nobody said anything.")] },
      { text: "Tell her the truth about the feature table.", when: F("marit_knows_stagefright"), steps: [{ say: "rowan", text: "\"My hands shook the whole time. I could hear the benches breathing.\"" }, { say: "marit", text: "\"*Of course* they shook. Hands always shake on an opening night. That's how you know it's an opening night.\"" },
        { say: "marit", text: "\"Mine shake at every one. Every single one. Then the lights come up and I forget I've got hands. Next time, find one face on the benches and play to that. Make it mine, if I'm there.\"" }, TELL("marit", "rowan_x_hands_shake"), AFF("marit", 2, "Told her the truth about the table")] },
      { text: "\"Does Eloise know she's been cast?\"", steps: [{ say: "rowan", text: "\"Does Eloise know she's been cast?\"" }, { say: "marit", text: "\"She knows she's *loved!* That's the first rehearsal! I brought her soup at lunch, because she forgot lunch. She painted the soup. Then she ate it cold. I think that's a yes.\"" }, LEARN("eloise_x_paints_first"), AFF("marit", 1, "Asked about her roommate")] }] },
    ...CLOSE("marit", "post_placement", { again: AGAIN1("marit", "\"**ENCORE!**\" To the arch. The arch obliges. \"It does that every time. I'm in love.\"", "\"Act four: the supper! Rare Hall dines at half past six. I shall enter *late*.\"") })
  ]
});

scene("talk_marit_evening1", {
  steps: [
    ...OPEN("marit", "evening1", [
      { text: (s) => MT("marit")(s) ? "At the edge of the water on the Commons beach, Marit is watching the sun go down as if she had paid for the seat." : "At the edge of the water on the Commons beach, a girl with flame-orange hair and orange bows is watching the sun go down as if she had paid for the seat." }]),
    { when: (s) => s.minutes < 1170, say: "marit", text: "\"*Seven o'clock!* Exactly as the porter promised! Down it goes, like a *CURTAIN!* I came down to see if it really does it all at once. It really does.\"" },
    { when: (s) => s.minutes >= 1170, say: "marit", text: "\"You *missed* it! At seven, like a *CURTAIN!* Whoosh! It really does it all at once. I'm going to need a minute to forgive it.\"" },
    LEARN("marit_x_long_evenings"),
    { say: "marit", text: "\"Rare Hall dines under a portrait of a man with a quill. I spent the whole soup trying to make him look at me. He's a *professional*. I'd come down here for every sunset, if they let me. I've decided.\"" },
    LEARN("marit_x_sunsets"),
    { when: SUPPED, say: "marit", text: "\"You ate at the Commons table, didn't you? Tell me one thing that happened. Something *small*. Small things are the best props.\"" },
    { when: SUPPED, say: "rowan", text: "\"Someone took the pepper mill apart during grace.\"" },
    { when: AND(SUPPED, NOT(KN("marit_6"))), say: "marit", text: "\"**DURING GRACE!**\" She clutches her collar with real joy. \"I'm stealing that. I'll credit you. I credit everybody; I've got a whole notebook of other people's best lines.\"" },
    { when: AND(SUPPED, KN("marit_6")), say: "marit", text: "\"**DURING GRACE!**\" She clutches her collar with real joy. \"That's going in the notebook. With your name on it, next to your other one.\"" },
    Object.assign({}, LEARN("marit_6"), { when: SUPPED }),
    { say: "marit", text: "\"Tomorrow at a quarter to eight they put us all on the board, and I shall be the *very last line*. Number one hundred and forty-four! Everybody will look for the bottom first. It's the best seat in the house.\"" },
    { choice: [
      { text: "\"Every sunset? That's a lot of evenings.\"", steps: [{ say: "rowan", text: "\"Every sunset? That's a lot of evenings.\"" }, { say: "marit", text: (s) => "\"That's the *point!*\" Quick, ordinary: \"" + (SC("isle_marit")(s) ? "Dark at seven, all year. I told you I didn't know what to do with that much evening. Now I do." : "Dark at seven, all year. I don't know what I'm going to do with that much evening. So I'll do this with it.") + "\"" }, AFF("marit", 1, "Understood about the evenings")] },
      { text: "\"Come down for supper some night. Mama won't mind.\"", steps: [{ say: "rowan", text: "\"Come down for supper some night. Mama won't mind.\"" }, { say: "marit", text: "\"Won't she?\" Both hands to her collar. \"A **CAMEO APPEARANCE!** At the Commons table! I'd like that. I'd be very well behaved. For about four minutes.\"" }, LEARN("marit_x_commons_supper"), AFF("marit", 2, "Invited her to the Commons table"), NOTE("marit", "Comes down to the Commons beach for the sunset. Would like to be invited to Mama's table."),
        { choice: [
          { text: "\"Four minutes is plenty. Then you can just be yourself.\"", steps: [{ say: "rowan", text: "\"Four minutes is plenty. Then you can just be yourself.\"" }, { say: "marit", text: "\"Then I'll be *MYSELF!* That's a scary sentence. I like it.\"" }] },
          { text: "\"I'll probably forget to ask her, to be honest. Remind me.\"", steps: [{ say: "rowan", text: "\"I'll probably forget to ask her, to be honest. Remind me.\"" }, { say: "marit", text: "\"Remind —\" The hands come down from her collar. \"Of course. I'll remind you.\" Careful, and a size too small: \"I'm good at reminding people. It's mostly how I get asked to things.\"" }, LEARN("marit_dislike_7"), AFF("marit", -1, "Invited me and forgot it in one breath")] }] }] },
      { text: "Stand next to her and watch the last of the light.", steps: [{ text: "You stand beside her at the edge of the water. She narrates the first ten seconds, the colors, the gulls, the far headland. Then she stops, and lets the rest of it happen without her." }, { say: "marit", text: "Quietly, in the real voice: \"Thank you. It's easier with somebody next to you. The quiet, I mean.\"" }, LEARN("marit_x_cant_stand_quiet"), AFF("marit", 2, "Watched the sunset with her")] },
      { text: "\"It's just the planet turning, Marit.\"", steps: [{ say: "rowan", text: "\"It's just the planet turning, Marit.\"" },
        { say: "marit", text: "\"And a *kiss* is just two faces!\" Big; and then, ordinary: \"Don't do that. Please. Everybody does that to the nice things, and the nice things can't argue back.\"" },
        LEARN("marit_dislike_3"), AFF("marit", -1, "Was cynical about the sunset")] }] },
    ...CLOSE("marit", "evening1", { again: AGAIN1("marit", "\"And the house lights come *UP!*\" The stars, she means. \"Isn't it good? It's free.\"", "\"*EXEUNT,* pursued by an early night! The board's at quarter to eight. Even I have to sleep.\"") })
  ]
});

scene("talk_marit_day2", {
  steps: [
    ...OPEN("marit", "day2", [
      { when: BOARD, text: (s) => MT("marit")(s) ? "Marit stands on the curb of the path by the board, reading the first-year names aloud as they clatter in, to an audience that did not ask for one and is enjoying it anyway." : "A girl with flame-orange hair and orange bows stands on the curb of the path by the board, reading the first-year names aloud as they clatter in, to an audience that did not ask for one and is enjoying it anyway." }]),
    { say: "marit", text: "\"And at a hundred and forty-**FOUR**, ladies and gentlemen, the bottom of the bill, a *star* in the making — It's me. I'm a hundred and forty-four. I'm thrilled. There's nowhere to go but up.\"" },
    LEARN("marit_x_placement"),
    { when: AFT(8.1), say: "marit", text: "\"And Professor Santángel opened the Season from the steps in eleven words. I counted. I've never been so jealous of a man's economy.\"" },
    { when: F("talk_marit_much"), say: "marit", text: "\"I'm doing today at *half*, by the way. On your advice.\" She lasts about four seconds. \"No. It's like singing with a scarf in my mouth. I'm sorry. You'll have to have all of it.\"" },
    { when: BEF(9), say: "marit", text: "\"Orientation at *NINE!* The Lecture Hall! There's a hologram table in the pit! I'm going to sit in the front row and pretend it's a stage. It is a stage. They just don't call it one.\"" },
    { choice: [
      { text: "\"A hundred and forty-four is a long way up.\"", steps: [{ say: "rowan", text: "\"A hundred and forty-four is a long way up.\"" }, { say: "marit", text: "\"It's a **JOURNEY!**\" Then, ordinary: \"Honestly? I'd rather climb from the bottom with everybody watching than start in the middle and have nobody notice.\"" }, LEARN("marit_dislike_4"), AFF("marit", 1, "Took her climb seriously"), NOTE("marit", "Placed last of all the first-years, a hundred and forty-four, and is thrilled: \"nowhere to go but up\".")] },
      { text: "Ignore the performance and look for your own name.", steps: [{ text: "You turn your back on her and run a finger down the board for your own line." },
        { text: "She waits a beat. Then another." },
        { say: "marit", text: "Ordinary, very small: \"…Nobody, then. Fine.\" And then, louder, to the board, as if the board had asked." },
        LEARN("marit_dislike_4"), AFF("marit", -1, "Ignored her")] },
      { text: "Read your own line off the board for her, as grandly as you can.", steps: [{ text: "You find your line and read it out in your biggest voice. She clutches her heart." }, { say: "marit", text: "\"*Projection!* From the *diaphragm!* Rowan Vance, you have been holding out on me!\"" }, AFF("marit", 2, "Played along with her")] }] },
    ...CLOSE("marit", "day2", { desc: true, lines: ["\"And at a hundred and forty-four — Still me. I'll tell you when it changes. You'll hear.\""] })
  ]
});

// Ortsfassungen (99-talk-route.js): die Grundfassung oben spielt am Board auf dem Quad; an jedem anderen Ort des Tages ein eigenes Gespräch
STORY.talkHome.marit_day2 = ["quad"];
scene("talk_marit_day2@main_gate", {
  steps: [
    ...OPEN("marit", "day2@main_gate", [
      { text: (s) => MT("marit")(s) ? "Under the arch of the main gate, early, Marit is running scales at the stone: up, down, a trill, a bow. The arch gives every note back a fraction late." : "Under the arch of the main gate, early, a girl with flame-orange hair and orange bows is running scales at the stone: up, down, a trill, a bow. The arch gives every note back a fraction late." }]),
    { say: "marit", text: "\"Rowan **VANCE!** You've caught me *warming UP!* Nobody is supposed to see the warm-up! It's like seeing the back of the scenery!\"" },
    { say: "marit", text: "\"The board goes up at a quarter to eight. I want my voice ready for it. If I'm going to read out a hundred and forty-four names, I'm not doing it croaky.\"" },
    { choice: [
      { text: "\"Who asked you to read them out?\"", steps: [{ say: "rowan", text: "\"Who asked you to read them out?\"" }, { say: "marit", text: "\"*Nobody!* That's what makes it a GIFT! Somebody has to. Otherwise it's just a lot of people reading quietly at a wall, and that's sad to watch.\"" }] },
      { text: "Do a scale with her.", steps: [{ text: "You try the scale. The arch gives it back a fraction late and slightly flat." }, { say: "marit", text: "\"*BRAVO!*\" Ordinary: \"That was terrible. You'll be wonderful. Same time tomorrow?\"" }, AFF("marit", 2, "Warmed up with her at the gate"), NOTE("marit", "Warms up her voice under the arch of the main gate every morning before anything big.")] },
      { text: "\"There's nobody here, though. Who's it for?\"", steps: [{ say: "rowan", text: "\"There's nobody here, though. Who's it for?\"" }, { say: "marit", text: "The scale stops halfway up. \"For a quarter to eight,\" she says, to the arch rather than to you. \"And for the arch. It's never once asked me that.\"" }, AFF("marit", -1, "Asked who she was singing for")] }] },
    ...CLOSE("marit", "day2@main_gate", { lines: ["\"Mi-mi-mi-**MI!**\" The arch agrees. \"Board at a quarter to eight. Bring ears.\""] })
  ]
});
scene("talk_marit_day2@cafeteria", {
  steps: [
    ...OPEN("marit", "day2@cafeteria", [
      { text: (s) => MT("marit")(s) ? "In the Mess, Marit has a tray, a fork and a table of Rare Hall first-years who did not ask for a review of the morning and are getting one anyway." : "In the Mess, a girl with flame-orange hair and orange bows has a tray, a fork and a table of Rare Hall first-years who did not ask for a review of the morning and are getting one anyway." }]),
    { say: "marit", text: "\"Rowan **VANCE!** Welcome to the *INTERVAL!*\" Ordinary: \"Lunch is the interval. The tour is a play in two acts, and I'm told the second act has a gym in it.\"" },
    { say: "marit", text: "\"Act one: the **LIBRARY!** A girl at the tutor desk silenced me with *one finger*. ONE! I have never been shut up so economically. I'm going to study her.\"" },
    { say: "marit", text: "She prods the pie. \"Pilar ran us like a stage manager. Clipboard over her head, 'we are going to be ON TIME'. I've never felt so directed. I loved it.\"" },
    { choice: [
      { text: "\"How was the council chamber?\"", steps: [{ say: "rowan", text: "\"How was the council chamber?\"" }, { say: "marit", text: "\"*Tiny!* Red roof, a horseshoe of chairs, one gavel! A stage with no audience! Sessions on Mondays and Thursdays. Nobody goes, apparently. I might go just to be the audience.\"" }, AFF("marit", 1, "Asked about her tour")] },
      { text: "\"Zero and three, and you've still got an appetite?\"", steps: [{ say: "rowan", text: "\"Zero and three, and you've still got an appetite?\"" }, { say: "marit", text: "\"Tragedy makes one *HUNGRY!*\" Then the fork goes down. \"It's funny when I say zero and three. I hadn't heard anybody else say it yet.\"" }, AFF("marit", -1, "Threw her zero and three at her")] },
      { text: "\"Come and sit with the Commons for a minute.\"", steps: [{ say: "rowan", text: "\"Come and sit with the Commons for a minute.\"" }, { say: "marit", text: "\"A **CAMEO!** At the gray table!\" She gathers her tray like a bouquet. \"One minute. Pilar counts us before the second act, and she counts *out loud*.\"" }, AFF("marit", 2, "Invited her over at lunch"), NOTE("marit", "Happily crossed the Mess to sit with the Commons for a minute at lunch on the first day of orientation.")] }] },
    ...CLOSE("marit", "day2@cafeteria", { lines: ["\"The *INTERVAL* is nearly over! Pilar will be counting heads any second. I've got four minutes of pie left, and I mean to use them.\""] })
  ]
});
scene("talk_marit_day2@broadcast_studio", {
  steps: [
    ...OPEN("marit", "day2@broadcast_studio", [
      { text: (s) => MT("marit")(s) ? "In the broadcast studio, Marit has found the one chair in front of the dark camera and is sitting in it very straight, as if the red light might come on at any moment." : "In the broadcast studio, a girl with flame-orange hair and orange bows has found the one chair in front of the dark camera and is sitting in it very straight, as if the red light might come on at any moment." }]),
    { say: "marit", text: "\"Rowan **VANCE!** You're standing in the *SHOT!*\" Ordinary: \"There's no shot. It's off. I just like knowing where it would be.\"" },
    { say: "marit", text: "\"They do a live show from in here! Commentary on the big tables! Somebody has to do the *color!* I asked the boy with the microphone if they need anyone. He said 'maybe', which is the most beautiful word in the language.\"" },
    { choice: [
      { text: "\"You'd be good on camera.\"", steps: [{ say: "rowan", text: "\"You'd be good on camera.\"" }, { say: "marit", text: "\"I'd be **INCANDESCENT!**\" Ordinary, after a moment: \"Thank you. People usually say I'd be a lot on camera. That's not the same thing.\"" }, AFF("marit", 2, "Said she would be good on camera")] },
      { text: "Sit in the other chair and pretend to interview her.", steps: [{ say: "rowan", text: "\"Marit Solberg, a hundred and forty-four on the board. How does it feel?\"" }, { say: "marit", text: "\"*Humbling!* And *thrilling!* And I'd like to thank my mother, my dog and the arch of the main gate! That was fun. You've got a good interview face. Very neutral.\"" }, AFF("marit", 1, "Played interviewer for her")] },
      { text: "\"Should you be in here? It looks like somebody's equipment.\"", steps: [{ say: "rowan", text: "\"Should you be in here? It looks like somebody's equipment.\"" }, { say: "marit", text: "She gets up at once and puts the chair back exactly where it was. Ordinary: \"The door was open. I thought that meant yes. It usually doesn't, does it.\"" }, AFF("marit", -1, "Questioned her being in the studio")] }] },
    ...CLOSE("marit", "day2@broadcast_studio", { lines: ["\"*And we're LIVE!*\" To the dark camera. \"We're not. One day.\""] })
  ]
});

scene("talk_marit_classes", {
  steps: [
    ...OPEN("marit", "classes"),
    // Voice & Stage Presence liegt am Donnerstagnachmittag (Tag 4), erzählt wird davon erst an Tag 5; an Tag 3 hatten alle Lore & History und das Practicum
    { when: D3, say: "marit", text: "\"*Say what you play! Out loud! In the order you play it!* Rowan, that isn't a *RULE*, that's a **SCRIPT!** I have been waiting my whole life for a teacher to say that to me!\"" },
    { when: D3, say: "marit", text: "\"I announced eleven cards from the diaphragm. Coach Delgado said, 'The dome has walls, Solberg.'\" Ordinary: \"She didn't say stop. I've gone over it. She definitely didn't say stop.\"" },
    { when: D5, say: "marit", text: "\"And yesterday, Voice and Stage Presence! Sixty seconds on the stage of the Little Theater in *total silence*, with everybody looking! I did it like a statue that had been told a secret. I nearly broke at fifty. The silence in that room has *weight*.\"" },
    Object.assign({}, LEARN("marit_x_silent_minute"), { when: D5 }),
    { when: D3, say: "marit", text: "\"And this afternoon the **CLUB FAIR!** Half past two! The theater has a trunk, and I have a trunk, and I'm going to *stand on it!*\"" },
    { when: D5, say: "marit", text: "\"Casting One! Play-by-play and color! I am color. I am *all* of the color. Ms. Laurent has asked me to leave some for the others.\"" },
    Object.assign({}, LEARN("marit_x_theater_kid"), { when: D5 }),
    { when: D5, say: "marit", text: "\"Cas does play-by-play, and he's so good it's annoying.\" Quick, ordinary: \"He catches on a word, sometimes, when he isn't on. Only for half a second. I wait for him. I'm good at waiting, when it's somebody else.\"" },
    Object.assign({}, LEARN("cas_7", "cas_like_5"), { when: D5 }),
    Object.assign({}, WITNESS(["marit"], "cas_7"), { when: D5 }),
    { when: D5, say: "marit", text: "\"And tonight there's a *FIRE* on your beach! I've been planning my entrance since Wednesday!\"" },
    { choice: [
      { text: "\"Did it help? Did you win?\"", when: D3, steps: [{ say: "rowan", text: "\"Did it help? Did you win?\"" },
        { say: "marit", text: "\"I lost *MAGNIFICENTLY!*\" And then, a little stiffly: \"It's allowed to be good and also lost. People always ask about the second half first.\"" },
        AFF("marit", -1, "Only asked whether she won")] },
      { text: "\"Announce one now. I've got a card here.\"", when: D3, steps: [{ say: "rowan", text: "\"Announce one now. I've got a card here.\"" },
        { text: "She takes the card in both hands, reads it once to herself, and gives it to the whole path at a volume that puts up two gulls." },
        { say: "marit", text: "\"*There.* Now he knows he's been played.\" She hands it back with great care, face up." }, AFF("marit", 1, "Let her announce a card")] },
      { text: "\"What's the hardest part of the silent minute?\"", when: D5, steps: [{ say: "rowan", text: "\"What's the hardest part of the silent minute?\"" }, { say: "marit", text: "\"Not filling it.\" No capitals anywhere. \"Every bone in me wants to fill it. I'm working on it. Don't tell anybody; it ruins the brand.\"" }, LEARN("marit_x_silent_minute"), AFF("marit", 2, "Asked about the silence"), NOTE("marit", "Finds Ms. Laurent's silent minute on stage the hardest exercise: \"Every bone in me wants to fill it.\"")] },
      { text: "\"Save some color for Cas.\"", when: D5, steps: [{ say: "rowan", text: "\"Save some color for Cas.\"" }, { say: "marit", text: "\"He doesn't need color. He has *timing*. I'd trade him, honestly.\"" }] },
      { text: "\"You're a natural.\"", steps: [{ say: "rowan", text: "\"You're a natural.\"" }, { say: "marit", text: "\"I'm a **TRAINED** natural! Years of practice! In front of a *mirror!* And a dog. The dog was a tough crowd.\"" }, AFF("marit", 1, "Called her a natural")] }] },
    ...CLOSE("marit", "classes", { desc: true, lines: [{ w: D5, t: "\"Sixty seconds. I did fifty-eight and a gasp. The gasp was involuntary. It counts as art.\"" }, { w: D3, t: "\"Out loud! In order! I read the lunch menu to Eloise like that. She ordered all of it.\"" }] })
  ]
});

scene("talk_marit_club_fair", {
  steps: [
    ...OPEN("marit", "club_fair", [
      { when: FAIR, text: (s) => MT("marit")(s) ? "The theater club's stall is a costume rail, a trunk and Marit, standing on the trunk, recruiting the entire fair at once." : "The theater club's stall is a costume rail, a trunk and a girl with flame-orange hair and orange bows, standing on the trunk, recruiting the entire fair at once." }]),
    { when: FAIR, say: "marit", text: "\"**AUDITIONS!** Thursday! The Little Theater! Bring a monologue, bring a *pulse!*\" She spots you. \"Rowan Vance! A face for the back row! I'm putting you down as a *maybe*, in very large letters!\"" },
    { when: NOT(FAIR), say: "marit", text: "\"The theater club has sixteen new members, ladies and gentlemen, and *nine* of them are mine! I recruited from a trunk. It's the only way.\"" },
    LEARN("marit_x_theater_recruiter"),
    { when: AND(DAY(4), (s) => s.minutes < 1140), say: "marit", text: "\"And *TONIGHT*, auditions at the Little Theater! Walk-ins welcome! Walk-ins are my favorite. They haven't had time to be frightened.\"" },
    { say: "marit", text: "\"And my roommate painted the banner! THEATER, in letters that lean as if they're running for a bus. She was supposed to join something. She painted for three hours instead. It's the best thing at the fair.\"" },
    LEARN("marit_x_rooms_with_eloise", "eloise_x_theater_banner"),
    TELL("marit", "eloise_x_theater_banner"),
    { choice: [
      { text: "\"Put me down as a maybe.\"", steps: [{ say: "rowan", text: "\"Put me down as a maybe.\"" }, { say: "marit", text: "\"*MAYBE!*\" She writes it enormous. \"A maybe is a yes that hasn't found its *entrance*.\"" }, AFF("marit", 1, "Let her put him down as a maybe"), { flag: "talk_marit_maybe" }] },
      { text: "\"Who are you casting as the villain?\"", steps: [{ say: "rowan", text: "\"Who are you casting as the villain?\"" }, { say: "marit", text: "\"Nobody yet. A villain must be *found*, not cast.\" She narrows her eyes at the fair in general. \"I'll know him when he annoys me.\"" },
        { choice: [
          { text: "\"Does anyone actually come to student plays, though? Besides parents?\"", steps: [{ say: "rowan", text: "\"Does anyone actually come to student plays, though? Besides parents?\"" }, { say: "marit", text: "\"*Parents!*\" Very big. Then the ordinary voice, smaller: \"Mine won't. They don't come to things anymore.\"" }, { text: "She caps the pen, and uncaps it again, and does not write anything." }, AFF("marit", -1, "Asked who comes to student plays")] },
          { text: "\"Gideon's very annoying. Just saying.\"", steps: [{ say: "rowan", text: "\"Gideon's very annoying. Just saying.\"" }, { say: "marit", text: "\"*Noted.*\" She writes it down with relish." }] }] }] }] },
    ...CLOSE("marit", "club_fair", { desc: true, lines: [{ w: F("talk_marit_maybe"), t: "\"The maybe is still in very large letters. They don't fade. I used the good pen.\"" }] })
  ]
});

scene("talk_marit_bonfire", {
  steps: [
    ...OPEN("marit", "bonfire"),
    // vor ihrem Auftritt (19:20, bf_crowd) ist sie noch nicht am Feuer; der Hauptteil bleibt offen
    { when: AND(D5, NOT(BF_IN)), say: "marit", text: "\"Rowan **VANCE!** You haven't seen me! I'm not *ON* yet! Go down to the fire and look at the biggest dune. Twenty past seven. I'm the one with the lantern.\"" },
    { when: AND(D5, NOT(BF_IN)), end: true },
    { when: D5, say: "marit", text: "\"**BEHOLD!** The Commons fire! I made an *entrance* down the dunes with a *lantern!* Did you see? Cas saw. Cas described it back to me *afterward*, in full.\"" },
    Object.assign({}, LEARN("marit_habit", "marit_x_lantern_entrance"), { when: D5 }),
    { when: D5, say: "marit", text: "\"Fires are my favorite thing,\" she says. \"A big room with no walls, and everybody facing the same way.\"" },
    Object.assign({}, LEARN("marit_like_7"), { when: D5 }),
    { when: AND(D5, NOT(BF_SHELL)), say: "marit", text: (s) => (BF_CALL(s) ? "\"The duels are *ON*, and then it's the *SHELL* at nine!\"" : "\"Firelight duels at a quarter past eight, then the *SHELL* at nine!\"") + " Then, at full volume, to the circle: \"WHO HAS THE SHELL?\"" },
    { when: AND(D5, BF_SHELL), say: "marit", text: "\"And the *SHELL!* Rowan, the *SHELL!* You hold it, and nobody's allowed to interrupt! I've waited my whole *LIFE* for a rule like that!\"" },
    { when: D6, say: "marit", text: "\"The *FIRE!* Rowan Vance, last night was a **TRIUMPH!** Forty minutes of Nathan Whisper and a goat, and not one person left!\"" },
    Object.assign({}, LEARN("nathan_x_shell_story"), { when: D6 }),
    { when: D6, say: "marit", text: "\"That's what I want,\" she adds, ordinary. \"A story so bad and so honest that nobody leaves.\"" },
    { when: D6, say: "marit", text: "\"And tonight, the *NIGHT MARKET!* Lanterns from six! A fortune-teller at the end of the yard! Carts on the hour till noon! Teobalt made me repeat it back to him. Twice, with *feeling*.\"" },
    { choice: [
      { text: "\"Cas called your entrance better than you made it.\"", when: D5, steps: [{ say: "rowan", text: "\"Cas called your entrance better than you made it.\"" },
        { say: "marit", text: "\"*Did* he.\" Then, ordinary: \"He did. That's the annoying part.\" A short look. \"You didn't have to say it, though.\"" },
        AFF("marit", -1, "Put her entrance down")] },
      { text: "\"Which bit would you put in a play?\"", when: OR(D6, BF_SHELL), steps: [{ say: "rowan", text: "\"Which bit would you put in a play?\"" }, { say: "marit", text: "\"Easy. When the shell went round, and everybody went *quiet* to listen.\" A small, real pause. \"Not the bad quiet. The other one.\"" }, LEARN("marit_like_7"), NOTE("marit", "Loves bonfires: \"a big room with no walls, and everybody facing the same way\"."),
        { choice: [
          { text: "\"What's the bad quiet?\"", steps: [{ say: "rowan", text: "\"What's the bad quiet?\"" }, { say: "marit", text: (s) => "\"The one after a door shuts.\" A breath. " + (D6(s) ? "\"Not last night. Last night's was the other one.\"" : "\"Not tonight. Tonight's the other one.\"") }] },
          { text: "\"I liked the bit where it was just the fire, and nobody talked for ages.\"", when: F("bf_attended"), steps: [{ say: "rowan", text: "\"I liked the bit where it was just the fire, and nobody talked for ages.\"" }, { say: "marit", text: "\"Did you.\" She hugs her knees. \"I counted, in that bit. Forty seconds.\" Too brightly: \"*FORTY SECONDS OF SILENCE!* A record!\"" }, AFF("marit", -1, "Liked the long silence")] }] }] },
      { text: "\"Twenty minutes on the dune. It showed. In a good way.\"", when: AND(D5, F("bf_praised_marit")), steps: [{ say: "rowan", text: "\"Twenty minutes on the dune. It showed. In a good way.\"" }, { say: "marit", text: "She looks both ways and leans in. \"About the dune. I left something out. I fell over. *Twice*. The second time I had to go back up for the lantern.\"" }] },
      { text: "\"Your entrance was very good.\"", when: AND(D5, NF("bf_praised_marit")), steps: [{ say: "rowan", text: "\"Your entrance was very good.\"" }, { say: "marit", text: "\"It was *magnificent*. I practiced on the dune for twenty minutes. Don't tell. I fell over twice.\"" }, LEARN("marit_x_lantern_entrance"), AFF("marit", 1, "Praised her entrance"),
        { choice: [
          { text: "\"Fell over? Do it again, I want to see!\"", steps: [{ say: "rowan", text: "\"Fell over? Do it again, I want to see!\"" }, { say: "marit", text: "\"Absolutely *not*.\" It comes out big, and a little too fast. \"Rehearsals are private. That's the *whole point* of rehearsals.\"" }, AFF("marit", -1, "Wanted to see me fall")] },
          { text: "\"Twice? I didn't see a thing.\"", steps: [{ say: "rowan", text: "\"Twice? I didn't see a thing.\"" }, { say: "marit", text: "\"*Because I'm a professional!*\"" }] }] }] }] },
    ...CLOSE("marit", "bonfire", { desc: true, lines: [{ w: AND(D5, AFT(22)), t: "\"And the embers go down, and the curtain comes in, *slowly*... Good night, fire.\"" }] })
  ]
});

scene("talk_marit_town", {
  steps: [
    ...OPEN("marit", "town", [
      { when: NM, text: (s) => MT("marit")(s) ? "At the Night Market Marit holds a paper lantern above her head like a torch in a play about a revolution." : "At the Night Market a girl with flame-orange hair and orange bows holds a paper lantern above her head like a torch in a play about a revolution." }]),
    { when: RKISS("marit"), say: "marit", text: "\"Act Three got a *standing ovation!* From me. Sitting down. I keep replaying it at the wrong moments. Like now.\"" },
    { say: "marit", text: "\"Port Mulligan! *Lanterns!* A brass band with *three tunes!* And a fortune-teller at the end of the yard who reads your *deck!*\"" },
    { when: OR(NM, D7), say: "marit", text: "\"Madame Oru turned three of my cards and said I was 'a lamp in a room with too many windows'.\" Ordinary, after a beat: \"I don't know what it means. I bought a lantern about it.\"" },
    Object.assign({}, LEARN("marit_x_deck_reading"), { when: OR(NM, D7) }),
    { when: D7, say: "marit", text: "\"And this afternoon: *THE BEACH!* Volleyball! A rope swing! Sunny in a tall chair! I've packed three outfits for one afternoon. That's restraint.\"" },
    { choice: [
      { text: "\"What do you think it means?\"", when: OR(NM, D7), steps: [{ say: "rowan", text: "\"What do you think it means?\"" }, { say: "marit", text: "\"That I'm very bright and none of it stays in.\" Quite quiet. Then, too brightly: \"Or that I need *CURTAINS!* Ha!\"" }, { text: "She swings the lantern. It does not quite cover the pause." }, LEARN("marit_x_deck_reading"), AFF("marit", 1, "Asked what she thought"), NOTE("marit", "Had her deck read at the Night Market: \"a lamp in a room with too many windows\". Bought a lantern about it.")] },
      { text: "\"Tragically vague.\"", when: OR(NM, D7), steps: [{ say: "rowan", text: "\"Tragically vague.\"" }, { say: "marit", text: "\"**TRAGICALLY VAGUE!** Exactly! I *said* that! You *get* it!\"" }, AFF("marit", 1, "Got the joke")] },
      { text: "\"Will you have it read again?\"", when: OR(NM, D7), steps: [{ say: "rowan", text: "\"Will you have it read again?\"" }, { say: "marit", text: "\"Every second Saturday, she's there. A *SEQUEL!* Not yet. I want to finish being confused by the first one.\"" },
        { choice: [
          { text: "\"Tell me when you've worked it out.\"", steps: [{ say: "rowan", text: "\"Tell me when you've worked it out.\"" }, { say: "marit", text: "\"You'll be the *FIRST!* Second. After my diary.\"" }] },
          { text: "\"It's all made up anyway. She says the same thing to everyone.\"", steps: [{ say: "rowan", text: "\"It's all made up anyway. She says the same thing to everyone.\"" }, { say: "marit", text: "\"Maybe.\" Flat. \"Probably. I still liked being told something.\"" }, LEARN("marit_dislike_3"), AFF("marit", -1, "Said it was all made up")] }] }] },
      { text: "\"Are you going to the Night Market?\"", when: NOT(OR(NM, D7)), steps: [{ say: "rowan", text: "\"Are you going to the Night Market?\"" }, { say: "marit", text: "\"Am I *GOING?* There are lanterns! There is a fortune-teller! There will be *DRAMA!* There'll be fried dough, mostly. I'm going for the dough.\"" },
        { choice: [
          { text: "\"Maybe I'll see you there. If nothing better comes up.\"", steps: [{ say: "rowan", text: "\"Maybe I'll see you there. If nothing better comes up.\"" }, { say: "marit", text: "\"If nothing —\" She folds the rest of the sentence up and puts it away somewhere. \"No, that's fair. I'm a very good nothing-better.\"" }, LEARN("marit_dislike_7"), AFF("marit", -1, "Might come, if nothing better came up")] },
          { text: "\"Save me some dough.\"", steps: [{ say: "rowan", text: "\"Save me some dough.\"" }, { say: "marit", text: "\"I will save you the *finest* dough.\"" }] }] }] }] },
    ...CLOSE("marit", "town", { desc: true, lines: [{ w: OR(NM, D7), t: "\"The lantern is lit. The room has windows. We're managing.\"" }] })
  ]
});

scene("talk_marit_beach", {
  steps: [
    ...OPEN("marit", "beach"),
    { say: "marit", text: "\"Driftwood Cove! A *beach day*, ladies and gentlemen! Sunny in the high chair, Saoirse on a surfboard, and a *volleyball* that has been in the sea more often than I have!\"" },
    LEARN("sunny_x_beach_lifeguard"),
    { say: "marit", text: "\"I have been into the sea *once*, dramatically, and now I am drying in the sun, *dramatically*.\" She lies on a towel in a black swimsuit with the flame clips still in, like an exclamation mark at rest." },
    LEARN("marit_4"),
    { say: "marit", text: "\"Pippa's got about forty frames of me already,\" she says. \"She says I'm the only person on the island who poses correctly. She means constantly.\"" },
    { choice: [
      { text: "Lie down on the next towel and say nothing for a while.", steps: [{ text: "You do. For almost a minute she manages it too. Then, quietly, in the real voice:" }, { say: "marit", text: "\"This is nice. This is the good kind.\"" }, LEARN("marit_x_shared_quiet"), AFF("marit", 2, "Shared a quiet minute"), NOTE("marit", "Can manage nearly a minute of comfortable quiet, if somebody lies on the next towel and does not fill it.")] },
      { text: "\"Do one more dramatic entrance into the sea. I'll watch.\"", steps: [{ say: "rowan", text: "\"Do one more dramatic entrance into the sea. I'll watch.\"" }, { say: "marit", text: "\"*FINALLY!* An *audience!*\"" }, { text: "She runs, shrieks at the cold, and goes under in a way that would earn a curtain call anywhere. She comes up laughing, the clips still in." }, AFF("marit", 1, "Gave her an audience")] },
      { text: "\"Forty frames of you? Pippa must be sick of you by now.\"", steps: [{ say: "rowan", text: "\"Forty frames of you? Pippa must be sick of you by now.\"" },
        { say: "marit", text: "It comes a beat too fast. \"She said she'd never run out of me.\" A small pause. \"I thought it was a compliment. I'm going to go on thinking so.\"" },
        AFF("marit", -1, "Said Pippa must be sick of her")] }] },
    ...CLOSE("marit", "beach", { desc: true, lines: [{ w: COVE("marit"), t: "\"Still drying. Dramatically. It's a long run.\"" }] })
  ]
});

const MARIT_RANK = (s) => { const r = STORY.ladder && STORY.ladder.rank ? STORY.ladder.rank(s, "marit") : null; return r && r > 100 ? r : 144; };
const CAPW = (n) => { const w = WORDS(n); return w.charAt(0).toUpperCase() + w.slice(1); };
scene("talk_marit_week2", {
  steps: [
    ...OPEN("marit", "week2"),
    // Marit ist die schwächste Spielerin (Spielgestalter 9.12.2026): Zahl aus der Ladder statt fest 129
    { when: D8, say: "marit", text: (s) => { const r = MARIT_RANK(s); return r >= 144
      ? "\"The *SHEET!* A hundred and forty-four, *still!* The bottom of the bill holds, ladies and gentlemen! *Loyalty!* *Consistency!*\""
      : "\"The *SHEET!* From a hundred and forty-four to a hundred and *" + WORDS(r - 100) + "!* " + CAPW(144 - r) + " place" + (144 - r === 1 ? "" : "s") + ", ladies and gentlemen! A *rise!* A *narrative!*\""; } },
    { when: (s) => s.day > 8, say: "marit", text: (s) => "\"The sheet! I'm " + (MARIT_RANK(s) < 144 ? "*climbing!* Slowly! Like a vine with ambitions!" : "*holding!* Firmly! Like a barnacle with ambitions!") + " Mostly I lose to people who play faster than I can narrate. I'm working on narrating faster.\"" },
    { when: RROUTE("marit"), say: "marit", text: "\"And my **LEADING MAN!**\" Ordinary: \"Sorry. I keep trying to say it at a normal size. It doesn't fit at a normal size.\"" },
    { when: RDECL("marit"), say: "marit", text: "\"The critics were *divided!* For a whole *week!*\" Ordinary: \"I'm all right. I asked properly, and that's the part I'd do again.\"" },
    { when: (s) => s.day <= 9, say: "marit", text: (s) => "\"And " + (s.day === 9 ? "tonight" : "on the ninth") + ", The Top Deck returns! Bex says I may sit in the audience and 'react'. I have been rehearsing my reactions.\"" },
    { when: (s) => s.day > 9, say: "marit", text: "\"And Bex let me react at The Top Deck's premiere. I reacted so well they put a camera on me. *Twice*. She said I was 'pure Utena shadow-play'. No idea what it means. I've decided it's the highest compliment there is.\"" },
    Object.assign({}, LEARN("marit_x_top_deck_react", "bex_x_anime_refs"), { when: (s) => s.day > 9 }),
    { when: (s) => s.day === 10 || s.day === 11, say: "marit", text: "\"And *MOVIE NIGHT* on the eleventh! The student lounge! An old pirate picture! Seats from half past seven. Bring a cushion. I'm bringing two; one is for gasping into.\"" },
    { choice: [
      { text: "\"Show me a reaction.\"", steps: [{ say: "rowan", text: "\"Show me a reaction.\"" }, { text: "She gasps, clutches her collar, staggers, recovers." }, { say: "marit", text: "\"That one's 'Lilia Mann is still number one'. I've got about thirty. That's the best one.\"" }, AFF("marit", 1, "Asked for a reaction")] },
      { text: "\"Still a hundred and forty-four. You sound pleased.\"", when: AND(D8, (s) => MARIT_RANK(s) >= 144), steps: [{ say: "rowan", text: "\"Still a hundred and forty-four. You sound pleased.\"" }, { say: "marit", text: "\"I'm *DELIGHTED!*\" Then, ordinary: \"I say it big before anybody can say it small. It works about half the time.\" A look. \"You didn't say it small, though.\"" }, AFF("marit", 1, "Didn't say it small")] },
      { text: "\"You climbed. You must be proud.\"", when: AND(D8, (s) => MARIT_RANK(s) < 144), steps: [{ say: "rowan", text: "\"You climbed. You must be proud.\"" }, { say: "marit", text: "\"*Proud?*\" Then, ordinary: \"...Yes. Actually. I lost a lot of games to get here, and I won some I didn't expect.\"" }, AFF("marit", 1, "Was glad for her")] },
      { text: "\"How's the theater club?\"", steps: [{ say: "rowan", text: "\"How's the theater club?\"" }, { say: "marit", text: "\"The *revue* isn't cast for weeks! Except Victoria. She's the Lady in the Tower: one line, no lights. We've rehearsed it forty times. The rest of us were trees yesterday. I was a very loud tree.\"" }] }] },
    ...CLOSE("marit", "week2", { desc: true, lines: [{ w: D8, t: (s) => MARIT_RANK(s) >= 144 ? "\"A hundred and forty-four! I've written it on my mirror. It's a very *stable* number.\"" : "\"A hundred and " + WORDS(MARIT_RANK(s) - 100) + "! I've written it on my mirror. I'll tell you when it changes.\"" }] })
  ]
});

scene("talk_marit_tod", {
  steps: [
    ...OPEN("marit", "tod"),
    { say: "marit", text: "\"Rowan Vance. Last night.\" The ordinary voice, straight away. \"Fiona's game. Did that really happen, or did I write it?\"" },
    { when: F("tod_marit_hushed"), say: "marit", text: "\"A whole minute of silence. Ashton's dare. I want you to know I hated every second of it, and I'm *proud* of every second of it. Those aren't opposites. I checked.\"" },
    Object.assign({}, LEARN("marit_x_tod_silence"), { when: F("tod_marit_hushed") }),
    { when: F("tod_kissed_marit"), say: "marit", text: "\"And you —\" The big voice tries: \"The *BROODING* —\" and gives up. \"No. I'm not doing a bit about it. It was nice. I'm saying it plainly, so it's said.\"" },
    Object.assign({}, LEARN("marit_x_tod_kiss_nice"), { when: F("tod_kissed_marit") }),
    { when: AND(F("tod_named_marit"), NF("tod_kissed_marit")), say: "marit", text: "\"And you said my name. When Fiona asked. In front of the whole *cove*.\" Ordinary: \"I've thought about it all day. I'm not telling you what. That's a cliffhanger.\"" },
    Object.assign({}, LEARN("marit_x_named_at_tod"), { when: AND(F("tod_named_marit"), NF("tod_kissed_marit")) }),
    { when: F("tod_fiona_secret"), say: "marit", text: "\"And Fiona's candle.\" Very quietly. \"Nobody filled that silence. Not even me. That was the best thing anybody on this island did all week.\"" },
    { when: NF("tod_fiona_secret"), say: "marit", text: "\"Fiona promised us darkness, and we got a ghost story with *feelings*. Best night of term, and it's only the first week.\"" },
    { choice: [
      { text: "\"A whole minute of you silent. Best part of the night.\"", when: F("tod_marit_hushed"), steps: [{ say: "rowan", text: "\"A whole minute of you silent. Best part of the night.\"" },
        { say: "marit", text: "Ordinary, and very quiet: \"Oh.\" She looks at her hands. \"Ha. Yes. Everybody thought so.\"" },
        { text: "For once she does not fill the silence after it, and that is worse." },
        AFF("marit", -2, "Joked about her silence")] },
      { text: "\"You were wonderful last night.\"", steps: [{ say: "rowan", text: "\"You were wonderful last night.\"" }, { say: "marit", text: "\"**WONDERFUL!**\" Ordinary: \"Thank you. I was a lot. I was the correct amount for a larger room.\"" }, AFF("marit", 1, "Said she was wonderful")] },
      { text: "\"Are you all right? It got quiet at the end.\"", steps: [{ say: "rowan", text: "\"Are you all right? It got quiet at the end.\"" }, { say: "marit", text: "\"I'm all right.\" The real voice. \"Quiet's easier with people in it.\" She bumps your shoulder. \"Thank you for asking it the gentle way.\"" }, LEARN("marit_x_shared_quiet"), AFF("marit", 2, "Asked gently after the quiet")] }] },
    ...CLOSE("marit", "tod", { desc: true, lines: ["\"**EXEUNT!** I'm still a bit tired from being magnificent. Talk later?\""] })
  ]
});

// ───────── Eloise ─────────
MEETS.eloise = [
  { say: "eloise", alias: AL.eloise, text: "\"Oh. You're the one they read out last. I kept that it was last.\" She shows you the back of her hand, where a name is written in paint. \"Eloise. Lafayette. It's on my hand, with the room.\"" },
  LEARN("eloise_x_writes_on_hand"),
  TELL("eloise", "rowan_x_wildcard"),
  MET("eloise", FULL.eloise)
];
DESC.eloise = "A girl in a wine-red beret, with dried paint in her hair, looks at you as if you were a color she had been trying to mix all day.";
POOL.eloise = [
  { w: (s) => s.day >= 13 && s.day <= 15, t: "\"Chuck has an open door on Mondays from three, behind the Design Lab. Tea and a story. Facts not guaranteed. I'm going for the light in his workshop. It's very brown. Good brown.\"" },
  { w: HASE("eloise"), t: (s) => { const e = NEXTE(s, "eloise"); return "\"Somebody told me something like weather today: " + e.what + ", " + e.when + ", " + e.where + ". I've written it on my hand.\" She shows you. It is mostly a color."; } },
  { w: AND(AMB("victoria", "boutique"), MT("victoria")), t: "\"Victoria's in the boutique on Main Street until five, looking at ribbons. She'll know which one by four. She always knows which blue.\"" },
  { w: AND(AMB("marit", "studio"), MT("marit")), t: "\"Marit's at the studio tonight, reacting. She practiced in our room. The mirror's still recovering.\"" },
  { w: MORN, t: "\"The mornings here are a white that's nearly yellow. By ten it's just yellow. I like to be outside before it decides.\"" },
  { w: AND(EVE, (s) => s.minutes < 1150), t: "\"Seven o'clock soon. I've mixed four blues for the last bit and written NO on the lids of three. I'll be on the Commons beach with the fourth.\"" },
  { w: AND(AFTN, NF("talk_eloise_day2@cafe_seen"), (s) => s.day < 6 && !AMB("eloise", "cafe")(s)), t: "\"There's a café on Main Street with a yellow wall that changes temperature at three. If you're in town, go and look at it. Don't tell it I sent you.\"" },
  { w: FROM(8), t: "\"Mondays, the sheet. I look for my name with my eyes half shut. All the names together make a sort of rain.\" She smiles. \"Mine was in it. I didn't stop to see how far down.\"" },
  { t: "\"Oh. Rowan.\" She tilts her head. \"You're a bit more blue today. That's all right. It suits the hour.\"" }
];

scene("talk_eloise_post_placement", {
  steps: [
    ...OPEN("eloise", "post_placement", [
      { text: (s) => MT("eloise")(s) ? "Out at the tide pools, far past where the path gives up, Eloise kneels on a rock with a sketchbook, painting the inside of a pool. The tide has come in round her rock while she wasn't looking." : "Out at the tide pools, far past where the path gives up, a girl in a red beret kneels on a rock with a sketchbook, painting the inside of a pool. The tide has come in round her rock while she wasn't looking." }]),
    { say: "eloise", text: "\"Oh. Rowan. Like the berry.\" She doesn't look up. \"The pools are green underneath. Not sea green. A green with a secret. I've been trying for an hour.\"" },
    LEARN("eloise_habit"),
    { say: "eloise", text: "\"My games were one, then two. I won the first because it was on my hand and I was there. Then I lost to a very tall boy in a straw hat, who said yup to every color, and to the girl with the parasol, who said my Heroes had very kind faces. They do.\"" },
    LEARN("eloise_x_placement", "eloise_x_placement_r1", "eloise_x_placement_r2", "victoria_x_placement", "mikoto_x_placement", "eloise_x_paints_hand"),
    { when: F("eloise_time_kept"), say: "eloise", text: "\"You came and stood there, this morning, and told me the time. I've been thinking about that all day.\" A faint smile. \"Nobody ever offers to be a clock without scolding. And then nobody ever comes.\"" },
    { when: AND(F("eloise_time_promise"), NF("eloise_time_kept")), say: "eloise", text: "\"You said you'd tell me the time, on the boat. Stand where you were standing, and I'd know.\" A faint smile. \"I've been thinking about that all day. Nobody ever offers to be a clock without scolding.\"" },
    { say: "eloise", text: (s) => "\"They said your games were " + P(s).words + ".\" She turns it over like a pebble. \"That's a shape, not a color. " + (RW(s) ? "It's a tall shape. It leans forward." : "It's a low shape. Low shapes hold the most water.") + "\"" },
    TELL("eloise", "rowan_x_placement_record"),
    { when: NOT(KN("eloise_x_roommate_marit")), say: "eloise", text: "\"My room has a window that opens all the way, and a roommate who is orange. Marit. I was right about orange.\" She dabs. \"I put paint on the wall before the sheets on the bed. She didn't mind. She shouted at a gull instead.\"" },
    { when: AND(KN("eloise_x_roommate_marit"), NOT(SC("isle_eloise"))), say: "eloise", text: "\"My room has a window that opens all the way, and Marit, who is exactly as orange as I said.\" She dabs. \"I put paint on the wall before the sheets on the bed. She didn't mind. She shouted at a gull instead.\"" },
    { when: SC("isle_eloise"), say: "eloise", text: "\"My room has a window that opens all the way.\" She dabs. \"I put paint on the wall before the sheets on the bed. Marit didn't mind. She'd already done her shouting at the gull.\"" },
    LEARN("eloise_x_roommate_marit", "eloise_x_paints_first", "eloise_2"),
    { say: "eloise", text: "\"I wasn't sure where to go after the games. So I walked until the island ran out.\" She looks at the water round her rock, slowly. \"It's run out more than I thought.\"" },
    LEARN("eloise_x_tide_pools"),
    { choice: [
      { text: "\"The tide's coming in. Let me walk you back.\"", steps: [{ say: "rowan", text: "\"The tide's coming in. Let me walk you back.\"" }, { say: "eloise", text: "\"Is it? It is.\" She looks at the water as if it were a color she would have to mix. \"Yes. Walk me. Tell me when to step, as if it were weather.\"" },
        { text: "You call the stones for her one by one, flatly, like a forecast. She steps where you say and not once where you don't, and on the last rock she laughs at nothing, delighted." },
        LEARN("eloise_like_7", "eloise_like_5"), AFF("eloise", 2, "Found her when she had wandered off"), NOTE("eloise", "Wandered out to the tide pools after her placements and did not notice the tide coming in.")] },
      { text: "\"What color is it?\"", steps: [{ say: "rowan", text: "\"What color is it?\"" }, { say: "eloise", text: "\"Green that's thinking about being black. It's very hard. You have to wait until it decides.\" She dabs. \"I'll be here until it decides.\"" }, AFF("eloise", 1, "Asked about the color")] },
      { text: "\"Why paint the pools and not the sea?\"", steps: [{ say: "rowan", text: "\"Why paint the pools and not the sea?\"" }, { say: "eloise", text: "\"The sea's too big. I came here to learn small. A card is a very small door, and I've only ever painted walls.\"" },
        { say: "eloise", text: "\"A pool is a sea that's agreed to be small for a while. It's practice.\" She holds up the page: one pool, green on green, and a crab you only see the second time. \"Do you see him? Good. He's the door.\"" }, LEARN("eloise_x_came_for_small", "eloise_8"), AFF("eloise", 1, "Asked why the pools")] },
      { text: "\"What's it supposed to be?\"", steps: [{ say: "rowan", text: "\"What's it supposed to be?\"" },
        { text: "The brush stops." },
        { say: "eloise", text: "\"It's supposed to be what it is.\" Soft, and for once not drifting at all. \"Everybody asks that. It means they've stopped looking.\"" },
        LEARN("eloise_dislike_1"), AFF("eloise", -2, "Asked what it's supposed to be")] }] },
    ...CLOSE("eloise", "post_placement", { again: AGAIN1("eloise", { t: "\"I'll go in a minute. I've written the time on my wrist, look.\" She shows you: HOME — 6." }, "\"It decided. Black, nearly. I'll keep the nearly.\"") })
  ]
});

scene("talk_eloise_evening1", {
  steps: [
    ...OPEN("eloise", "evening1", [
      { text: (s) => MT("eloise")(s) ? "On the Commons beach in the last of the light Eloise sits on an upturned bucket, painting the sunset in quick wet strokes before it can change its mind." : "On the Commons beach in the last of the light a girl in a red beret sits on an upturned bucket, painting the sunset in quick wet strokes before it can change its mind." }]),
    { say: "eloise", text: "\"Marit says the sun goes down at seven here, all year. Like a shop.\" She paints. \"It doesn't go down. It goes orange, then a red like the inside of a plum, then a blue that isn't anywhere in my box.\"" },
    { say: "eloise", text: "\"The Commons were having supper. Through the window it was all one yellow. Eighteen people, one yellow. I painted the window instead of the sky for a while.\"" },
    { say: "eloise", text: "\"Rare Hall had supper too, I think. I was there. There was soup. Marit says I ate it. I believe her; she was watching.\"" },
    { when: F("eloise_said_lids"), say: "eloise", text: "\"Somebody put the lids back on my jars on the ferry. All of them but one. I found out who: a boy from Rare Hall with a stylus. He said it was a matter of evaporation and walked off. He had stylus ink on his thumb, a good blue. I'd use it.\"" },
    Object.assign({}, LEARN("junho_x_capped_jars"), { when: F("eloise_said_lids") }),
    { say: "eloise", text: "\"Tomorrow there's a board, Marit says, at a quarter to eight. I've written it on my hand twice, in case one of them washes off.\"" },
    { choice: [
      { text: "\"Can I see?\"", steps: [{ say: "rowan", text: "\"Can I see?\"" }, { text: "She turns the pad. Three bands of sky, and the bungalow window one bright square under them, the warmest thing on the page." }, { say: "eloise", text: "\"Tell me what it makes you feel. Not what it's of.\"" }, { say: "rowan", text: "\"Like I'm on the inside of that window.\"" }, { say: "eloise", text: "\"Oh. Good. That's what it's doing, then.\"" }, LEARN("eloise_like_2", "eloise_8"), AFF("eloise", 2, "Said what the painting made him feel")] },
      { text: "\"I'll come and get you for the board tomorrow.\"", steps: [{ say: "rowan", text: "\"I'll come and get you for the board tomorrow.\"" }, { when: NOT(KN("eloise_like_5")), say: "eloise", text: "\"Would you? Don't say it like a bell.\" She thinks. \"Say it like the light coming in. People wake up to that without minding.\"" }, { when: KN("eloise_like_5"), say: "eloise", text: "\"Would you? Not like a bell, then. You know how.\" She thinks. \"Like the light coming in, this time. People wake up to that without minding.\"" }, AFF("eloise", 1, "Offered to fetch her for the board")] },
      { text: "\"You're really away with the fairies, aren't you?\"", steps: [{ say: "rowan", text: "\"You're really away with the fairies, aren't you?\"" },
        { say: "eloise", text: "\"I'm here.\" Quite exact, for her. \"I'm just here more slowly than you are.\"" },
        { text: "She goes back to the sunset, and doesn't come back from it for some time." },
        LEARN("eloise_dislike_3"), AFF("eloise", -1, "Said she's away with the fairies")] },
      { text: "\"Aren't you cold?\"", steps: [{ say: "rowan", text: "\"Aren't you cold?\"" }, { say: "eloise", text: "\"Am I?\" She considers her arms. \"Yes. I'll notice in a minute.\"" }, { text: "You put your jacket round her shoulders. She looks at the red of it against the sky and adds a stripe of the same red to the page, without comment." }, AFF("eloise", 1, "Lent her a jacket")] }] },
    ...CLOSE("eloise", "evening1", { again: AGAIN1("eloise", "\"The blue's gone. It does that. It's always the blue that leaves first.\"", "\"Quarter to eight.\" She shows you her hand. \"Twice. In case.\"") })
  ]
});

scene("talk_eloise_day2", {
  steps: [
    ...OPEN("eloise", "day2"),
    { say: "eloise", text: (s) => s.minutes < 465 ? "\"There's a board here that clatters at a quarter to eight, they say. I want to see everybody look up at once, like birds. I'll paint the looking up.\"" : "\"There was a board this morning that clattered. Everybody looked up at once, like birds. I painted the looking up.\"" },
    { say: "eloise", text: "\"I found my name after Victoria showed me. She knew which line from right across the Quad. She remembers exactly which blue anything was.\"" },
    LEARN("victoria_x_remembers_colors"),
    TELL("eloise", "victoria_x_remembers_colors"),
    { when: AFT(9), say: "eloise", text: "\"Orientation was in a room with strip lights.\" A small shudder. \"Everybody was a little bit green for two hours. I kept my eyes on the window.\"" },
    Object.assign({}, LEARN("eloise_dislike_4"), { when: AFT(9) }),
    { choice: [
      { text: "\"Come on, Eloise. Hurry up, we'll be late.\"", steps: [{ say: "rowan", text: "\"Come on, Eloise. Hurry up, we'll be late.\"" },
        { text: "She looks up, and the color she was holding goes out of her face like a lamp." },
        { say: "eloise", text: "\"…Yes. Sorry.\" She packs up too fast and drops a brush, and doesn't pick it up." },
        LEARN("eloise_dislike_2"), AFF("eloise", -1, "Hurried her")] },
      { text: "\"Did you hear any of it?\"", when: AFT(9), steps: [{ say: "rowan", text: "\"Did you hear any of it?\"" }, { say: "eloise", text: "\"Some. The Charter has nine articles. The ladder is a ladder. There's a Founder who tells stories, and we're not to believe them.\" A faint smile. \"I'll believe them a little.\"" }, LEARN("eloise_dislike_4"), AFF("eloise", 1, "Asked what she had kept"), NOTE("eloise", "Cannot bear strip lighting. Sat through Orientation looking at the window.")] },
      { text: "\"Want me to tell you when the tours start?\"", when: BEF(11), steps: [{ say: "rowan", text: "\"Want me to tell you when the tours start?\"" }, { say: "eloise", text: "\"Would you? Say it like weather.\"" }, { say: "rowan", text: "\"Eleven. At the fountain.\"" }, { text: "She writes it on her hand, FOUNTAIN — 11, in a blue that matches the fountain. \"In case the weather changes.\"" }, LEARN("eloise_like_5", "eloise_x_writes_on_hand"), AFF("eloise", 1, "Told her the time like weather")] },
      { text: "Let her paint.", steps: [] }] },
    ...CLOSE("eloise", "day2", { desc: true, lines: [{ w: AND(DAY(2), BEF(11)), t: "\"Fountain at eleven. It's on my hand. Unless I've washed it, and I haven't, look.\"" }] })
  ]
});

// Ortsfassungen (99-talk-route.js): die Grundfassung oben gehört auf den Quad (sie malt dort am Morgen); Café Cantrip am Nachmittag,
// der Commons-Strand vor Sonnenuntergang und die Lobby am späten Abend haben je ein eigenes Gespräch
STORY.talkHome.eloise_day2 = ["quad"];
scene("talk_eloise_day2@cafe", {
  steps: [
    ...OPEN("eloise", "day2@cafe", [
      { text: (s) => MT("eloise")(s) ? "In Café Cantrip on Main Street, Eloise has a little easel propped on a corner table and is painting the yellow wall opposite, which, as far as you can tell, is doing nothing at all." : "In Café Cantrip on Main Street, a girl in a wine-red beret has a little easel propped on a corner table and is painting the yellow wall opposite, which, as far as you can tell, is doing nothing at all." }]),
    { say: "eloise", text: "\"Pilar's tour had a room with strip lights. I came here to get the green out of my eyes.\" She dabs. \"This wall is the cure. Look at it for a while. Not at me; at it.\"" },
    { when: BEF(15), say: "eloise", text: "\"At three the sun goes round the awning, and the wall turns from a cold yellow to a warm one. I'm painting before. Then I'll paint after. It's the same wall. It isn't.\"" },
    { when: AFT(15), say: "eloise", text: "\"It turned at three. From lemon to butter, in about a minute, and the man at the counter didn't even look up.\" She sounds almost sorry for him. \"I've got before and after now. It's the same wall. It isn't.\"" },
    { choice: [
      { text: "\"It's a bit dark in here. Want me to ask them to put the big lights on?\"", steps: [{ say: "rowan", text: "\"It's a bit dark in here. Want me to ask them to put the big lights on?\"" },
        { say: "eloise", text: "\"Oh — no. Please.\" She puts a hand flat over the wall in her painting, as if to shield it. \"If they put the lights on, it stops being three o'clock. It's just a wall with lights on it.\"" },
        AFF("eloise", -1, "Offered to turn the lights on")] },
      { text: "Sit and watch the wall with her, quietly.", steps: [{ text: "You sit. For a long time nothing happens. Then, so slowly you almost miss it, the yellow on the wall gets warmer, or you do." },
        { say: "eloise", text: "\"There.\" Very quietly, pleased. \"Now you've seen it. Most people never sit still long enough.\"" },
        AFF("eloise", 2, "Watched the wall with me"), NOTE("eloise", "Paints the yellow wall of Café Cantrip on Main Street before and after three o'clock, when the light turns it warm.")] },
      { text: "\"Which one are you keeping, before or after?\"", steps: [{ say: "rowan", text: "\"Which one are you keeping, before or after?\"" }, { say: "eloise", text: "\"Both. Side by side. Then people can argue about which one is the wall, and I can say 'both' and leave.\"" }, AFF("eloise", 1, "Asked about my painting")] }] },
    ...CLOSE("eloise", "day2@cafe", { lines: ["\"It's gone warm again. Or I have. It's hard to tell from in here.\""] })
  ]
});
scene("talk_eloise_day2@commons_shore", {
  steps: [
    ...OPEN("eloise", "day2@commons_shore", [
      { text: (s) => MT("eloise")(s) ? "On the beach behind the Commons row, Eloise has set her easel up early, facing the water, and is mixing a blue on the lid of a jar, frowning at the sky as if it were late." : "On the beach behind the Commons row, a girl in a wine-red beret has set her easel up early, facing the water, and is mixing a blue on the lid of a jar, frowning at the sky as if it were late." }]),
    { say: "eloise", text: "\"I came early to see what it does before it decides. Yesterday I got distracted by a window. Today I'm doing the sky properly.\"" },
    { say: "eloise", text: "\"I asked Victoria which blue it went last, last night. She said, 'Ink, with a drop of plum,' without even looking up.\" She holds up a jar. \"I've brought plum.\"" },
    { choice: [
      { text: "\"Do you come down here every evening now?\"", steps: [{ say: "rowan", text: "\"Do you come down here every evening now?\"" }, { say: "eloise", text: "\"It turns out I do. I didn't decide. My feet did, and I followed them with the jars.\"" }, AFF("eloise", 1, "Asked about my evenings")] },
      { text: "\"Wouldn't a photo be quicker?\"", steps: [{ say: "rowan", text: "\"Wouldn't a photo be quicker?\"" },
        { say: "eloise", text: "\"Quicker.\" She tries the word like a color that won't mix. \"A photo is the sky telling everybody. I want it to tell me.\"" },
        { text: "She goes back to the jar, and is a little further away than before." },
        AFF("eloise", -1, "Said a photo would be quicker")] },
      { text: "\"Can I watch you mix it?\"", steps: [{ say: "rowan", text: "\"Can I watch you mix it?\"" },
        { text: "She tips a little ink into the blue, then a drop of plum, and holds the lid up against the sky so that you can see both at once. It is not quite right. She adds half a drop. Now it is." },
        { say: "eloise", text: "\"You stood very still for that. Thank you. Colors are shy when people fidget.\"" },
        AFF("eloise", 2, "Watched me mix the sky"), NOTE("eloise", "Paints the sunset on the Commons beach. Mixes the last blue from ink and a drop of plum, the way Victoria remembered it.")] }] },
    ...CLOSE("eloise", "day2@commons_shore", { lines: ["\"Not yet. It's still deciding. Stay if you like; it decides faster with company.\""] })
  ]
});
scene("talk_eloise_day2@rare_lobby", {
  steps: [
    ...OPEN("eloise", "day2@rare_lobby", [
      { text: (s) => MT("eloise")(s) ? "In the Rare Hall lobby, under the lamp by the stairs, Eloise is reading the back of her own hand, turning it slowly in the light like a page." : "In the Rare Hall lobby, under the lamp by the stairs, a girl in a wine-red beret is reading the back of her own hand, turning it slowly in the light like a page." }]),
    { say: "eloise", text: "\"I'm reading what I did today. FOUNTAIN, eleven. BOARD. SOUP.\" She tilts the hand. \"The soup is crossed out. That means I ate it. Marit crossed it out; she was watching.\"" },
    { say: "eloise", text: "\"The lamp in here is the yellow of an egg yolk. Marit says it's butter. We've agreed to disagree until breakfast.\"" },
    { choice: [
      { text: "Write tomorrow's first bell on her hand for her.", steps: [{ text: "She holds out her hand, and a brush with almost no paint left on it. You write it small, under SOUP: BELL 8:40." },
        { say: "eloise", text: "\"Twenty to nine.\" She reads it twice. \"You write like weather. Small and certain. Thank you.\"" },
        AFF("eloise", 2, "Wrote tomorrow on my hand"), NOTE("eloise", "Reads the back of her hand at night to see what she did that day. Let Rowan write tomorrow's first bell on it.")] },
      { text: "\"What's the last thing on there?\"", steps: [{ say: "rowan", text: "\"What's the last thing on there?\"" }, { say: "eloise", text: "She shows you. It is not a word; it is a small square of warm gray. \"That's you. I put you in just now, while you were walking over. You were that color, so I didn't need the letters.\"" }, AFF("eloise", 1, "Asked what was on my hand")] },
      { text: "\"You should get a little notebook. Then it wouldn't wash off.\"", steps: [{ say: "rowan", text: "\"You should get a little notebook. Then it wouldn't wash off.\"" }, { say: "eloise", text: "\"But it's meant to wash off.\" Gently, as if you had said something odd about the sea. \"That's how I know the day is over.\"" }, AFF("eloise", -1, "Suggested a notebook")] }] },
    ...CLOSE("eloise", "day2@rare_lobby", { lines: ["\"Egg yolk.\" She points at the lamp. \"Don't tell Marit I said it again.\""] })
  ]
});

scene("talk_eloise_classes", {
  steps: [
    ...OPEN("eloise", "classes"),
    { when: D3, say: "eloise", text: "\"Lore and History. Professor Ashdown showed us a broken mosaic. Somebody in a broad hat, walking, with a staff.\" She has gone quiet. \"The piece with where they were walking to is gone. I can't stop thinking about the missing piece.\"" },
    Object.assign({}, LEARN("eloise_x_mosaic_walker"), { when: D3 }),
    { when: D5, say: "eloise", text: "\"Card Design. Chuck asked what my card wants. I said, to look back at you. He said, 'Good. Now make it cost three.'\" A slow frown. \"I don't know what three costs. In color.\"" },
    Object.assign({}, LEARN("eloise_x_first_card", "eloise_want"), { when: D5 }),
    { when: D5, say: "eloise", text: "\"And Jun-ho tidied my brushes while I was talking. Every one, by size. He didn't ask.\" A pause. \"It was wrong, but it was tidy. I put them back the way they were afterward.\"" },
    Object.assign({}, LEARN("junho_x_tidied_brushes"), { when: D5 }),
    { when: D3, say: "eloise", text: "\"This afternoon there's a fair, Marit says. Half past two. She wants a banner. I've got a sheet and three pots of red.\"" },
    { when: D5, say: "eloise", text: "\"Tonight there's a fire on your beach. I'm going to try to paint it. Fire is the hardest. You can't ask it to stay. I've tried asking; I tried with a candle.\"" },
    { choice: [
      { text: "\"Where do you think they were walking?\"", when: D3, steps: [{ say: "rowan", text: "\"Where do you think they were walking?\"" }, { say: "eloise", text: "\"Toward whoever was looking.\" As if it were obvious. \"That's where everybody on a wall is walking, really. Toward whoever is looking.\"" }, LEARN("eloise_x_mosaic_walker"), AFF("eloise", 1, "Asked about the mosaic"), NOTE("eloise", "Was shaken by a slide in Lore & History: a broken mosaic of somebody in a broad hat, walking, with the destination missing."),
        { choice: [
          { text: "\"Then I'll look longer.\"", steps: [{ say: "rowan", text: "\"Then I'll look longer.\"" }, { say: "eloise", text: "\"Good. It notices.\"" }] },
          { text: "\"So it's just broken?\"", steps: [{ say: "rowan", text: "\"So it's just broken?\"" }, { say: "eloise", text: "\"Yes.\" She looks at you as though you had walked past a window without seeing it. \"Just broken.\"" }, AFF("eloise", -1, "Called it just broken")] }] }] },
      { text: "\"What would three look like?\"", when: D5, steps: [{ say: "rowan", text: "\"What would three look like?\"" }, { say: "eloise", text: "\"A small door. Not too small.\" She holds her hands apart, adjusts, adjusts. \"That. That's three.\"" }, LEARN("eloise_x_first_card"), AFF("eloise", 1, "Asked what three would look like"), NOTE("eloise", "Told Chuck her first card \"wants to look back at you\"; is now trying to find out what three costs, in color.")] },
      { text: "Let her drift.", steps: [] }] },
    ...CLOSE("eloise", "classes", { desc: true, lines: [{ w: D5, t: "\"I'm still on three. Three is a lot of color for a small door.\"" }] })
  ]
});

scene("talk_eloise_club_fair", {
  steps: [
    ...OPEN("eloise", "club_fair", [
      { when: FAIR, text: (s) => MT("eloise")(s) ? "Eloise kneels on the paving beside the theater club's stall over a banner as long as a bench, painting THEATER in letters that lean as if they were running somewhere. She has not joined anything." : "A girl in a red beret kneels on the paving beside the theater club's stall over a banner as long as a bench, painting THEATER in letters that lean as if they were running somewhere." }]),
    { when: FAIR, say: "eloise", text: "\"Marit asked me to join the theater club. I said I'd paint the banner. She said that wasn't joining. I said it was, from the other side.\"" },
    { when: NOT(FAIR), say: "eloise", text: "\"I painted the theater club's banner at the fair instead of joining anything. The letters lean. Marit says it's 'kinetic'. Jun-ho says it's three degrees.\"" },
    LEARN("eloise_x_theater_banner"),
    { say: "eloise", text: "\"There's a photo club and a gardening club and a club that argues about rules. They're all lovely colors. I'd only join one and forget which.\"" },
    LEARN("eloise_3"),
    { choice: [
      { text: "Straighten the banner on the paving for her.", when: FAIR, steps: [{ text: "You take two corners of the banner and square it neatly against the edge of the paving." },
        { say: "eloise", text: "\"Oh — please don't.\" Quick, for her. \"It was where it wanted to be. Now I have to find it again.\"" },
        LEARN("eloise_dislike_5"), AFF("eloise", -1, "Moved her banner")] },
      { text: "\"The letters lean.\"", steps: [{ say: "rowan", text: "\"The letters lean.\"" }, { say: "eloise", text: "\"They're running toward the stage. Letters that stand still don't get to be in plays.\"" }, AFF("eloise", 1, "Noticed the letters")] },
      { text: "\"Join the photo club. Pippa will remind you where you're meant to be.\"", steps: [{ say: "rowan", text: "\"Join the photo club. Pippa will remind you where you're meant to be.\"" }, { say: "eloise", text: "\"She would, wouldn't she? She asks before she takes a photograph, too. I like that in a reminder.\" She writes on her hand: PIPPA — PHOTO? \"There. Now I can't forget, unless I wash.\"" }, LEARN("pippa_x_asks_first", "eloise_x_photo_club_maybe", "eloise_x_writes_on_hand"), NOTE("eloise", "Painted the theater club's banner at the Club Fair instead of joining. Might join Pippa's photo club.")] }] },
    ...CLOSE("eloise", "club_fair", { desc: true, lines: ["\"The paint's dry. The letters are still running. Some of them will get there.\""] })
  ]
});

scene("talk_eloise_bonfire", {
  steps: [
    ...OPEN("eloise", "bonfire", [
      { when: D5, text: (s) => MT("eloise")(s) ? "A little way back from the fire Eloise sits painting it with her fingers, because she forgot her brushes. Her hands are orange to the wrist." : "A little way back from the fire a girl in a red beret sits painting it with her fingers, because she forgot her brushes. Her hands are orange to the wrist." }]),
    Object.assign({}, LEARN("eloise_x_bonfire_paintings"), { when: D5 }),
    { when: D5, say: "eloise", text: "\"Fire is the only thing that's never the same color twice. I've done eleven, and none of them are it.\"" },
    { when: D5, say: "eloise", text: "\"Victoria's over there under her parasol, against the sparks. She told me the middle of the flame is blue, not orange, and told me which blue. I hadn't seen it. I'd been painting round it for an hour.\"" },
    Object.assign({}, LEARN("victoria_x_remembers_colors", "victoria_6"), { when: D5 }),
    { when: D5, choice: [
      { text: "\"Paint one with me in it.\"", steps: [{ say: "rowan", text: "\"Paint one with me in it.\"" }, { say: "eloise", text: "\"Sit there. No — there, where the light does that.\"" }, { text: "She paints you in four strokes, mostly shadow, with one bright line along the jaw." }, LEARN("eloise_7"), { say: "eloise", text: "\"There. That's you, at a fire. You're mostly a warm gray. I like you best in that color.\"" }, AFF("eloise", 2, "Sat for her"), NOTE("eloise", "Painted the Bonfire Mixer eleven times with her fingers, and Rowan once: \"mostly a warm gray\".")] },
      { text: "\"Your hands are orange.\"", steps: [{ say: "rowan", text: "\"Your hands are orange.\"" }, { say: "eloise", text: "\"Are they?\" She looks. \"Oh. Yes. They'll be orange till Tuesday. It's a good color for a Tuesday.\"" },
        { choice: [
          { text: "\"Earth to Eloise. You're miles away.\"", steps: [{ say: "rowan", text: "\"Earth to Eloise. You're miles away.\"" }, { say: "eloise", text: "\"Am I?\" She looks at her orange hands as though they might know. \"People say that. Miles away. I'm always exactly here.\"" }, LEARN("eloise_dislike_3"), AFF("eloise", -1, "Said I was miles away")] },
          { text: "\"What color is a Wednesday?\"", steps: [{ say: "rowan", text: "\"What color is a Wednesday?\"" }, { say: "eloise", text: "\"Blue, with a bit of mud in it. Thursday's better.\"" }] }] }] }] },
    { when: D6, say: "eloise", text: "\"The fire last night. I painted it eleven times with my fingers, and then Marit took me down to the water to wash, and the sea went orange.\" A small, amazed smile. \"Only for a moment. But it did.\"" },
    Object.assign({}, LEARN("eloise_x_bonfire_paintings"), { when: D6 }),
    { when: D6, say: "eloise", text: "\"Today there's a town. Teobalt is writing times on people's hands at the gate. I've kept both of mine clean for him.\"" },
    { when: D6, choice: [
      { text: "\"I'd have liked to see that.\"", steps: [{ say: "rowan", text: "\"I'd have liked to see that.\"" }, { say: "eloise", text: "\"You can't, now. That's the best kind.\" She shows you her hands, still faintly orange at the nails. \"This is all that's left of it. I'm keeping it till Tuesday.\"" }, AFF("eloise", 1, "Wished he had seen it")] },
      { text: "Let her be.", steps: [] }] },
    ...CLOSE("eloise", "bonfire", { desc: true, lines: [{ w: D5, t: "\"Twelve. None of them are it. That's how you know it's fire.\"" }] })
  ]
});

scene("talk_eloise_town", {
  steps: [
    ...OPEN("eloise", "town", [
      { when: NM, text: (s) => MT("eloise")(s) ? "Under the lanterns of the Night Market Eloise stands with her head tipped back, not painting, only looking, a paper bag of something forgotten in one hand." : "Under the lanterns of the Night Market a girl in a red beret stands with her head tipped back, not painting, only looking, a paper bag of something forgotten in one hand." }]),
    { when: NM, say: "eloise", text: "\"There are two hundred lanterns and no two the same yellow. I counted. No — I stopped at thirty and started looking.\"" },
    { when: D7, say: "eloise", text: "\"There were two hundred lanterns at the Night Market last night, and no two the same yellow. I counted to thirty, and then I stopped counting and looked.\"" },
    { when: AND(D6, BEF(15), F("talk_eloise_day2@cafe_seen")), say: "eloise", text: "\"The wall. You know.\" She has a clean page ready, and no lid on anything. \"I'm going to sit with it all afternoon. It's Saturday. It might do a different three o'clock.\"" },
    { when: AND(D6, BEF(15), NF("talk_eloise_day2@cafe_seen")), say: "eloise", text: "\"The café on Main Street has a yellow wall that changes temperature at three. I'm going to sit with it all afternoon. Nobody else will notice. That's all right.\"" },
    { when: AND(D6, AFT(15), BEF(16)), say: "eloise", text: "\"Shh.\" She doesn't look away from the yellow wall. \"It's doing it.\"" },
    { when: AND(OR(D7, AND(D6, AFT(16))), F("talk_eloise_day2@cafe_seen")), say: "eloise", text: "\"I went back to the wall. I sat with it all afternoon.\" She is pleased. \"Saturdays it goes past butter. Toast, nearly. I had to open a jar I was saving.\"" },
    { when: AND(OR(D7, AND(D6, AFT(16))), NF("talk_eloise_day2@cafe_seen")), say: "eloise", text: "\"The café on Main Street has a yellow wall that changes temperature at three. I sat with it all afternoon.\" She is pleased. \"It changed. Nobody else noticed. That's all right. It was mostly for me.\"" },
    Object.assign({}, LEARN("eloise_x_cafe_yellow"), { when: OR(D7, AND(D6, AFT(16))) }),
    { when: D7, say: "eloise", text: "\"This afternoon, the beach. The water there is clear right up to the sand. I want to try to paint a window.\"" },
    { choice: [
      { text: "\"What's in the bag?\"", when: NM, steps: [{ say: "rowan", text: "\"What's in the bag?\"" }, { say: "eloise", text: "\"Oh.\" She looks inside, surprised. \"Pigment! Real pigment. A red made from a beetle, from the stall by the band. I bought it an hour ago and forgot I was somebody who'd bought something.\"" }, LEARN("eloise_x_beetle_red", "eloise_like_6"), NOTE("eloise", "Bought a red pigment made from a beetle at the Night Market, and forgot she had."),
        { choice: [
          { text: "\"A red from a beetle. What will you paint with it?\"", steps: [{ say: "rowan", text: "\"A red from a beetle. What will you paint with it?\"" }, { say: "eloise", text: "\"Something that deserves a beetle.\"" }] },
          { text: "\"Come on, we'd better hurry or we'll miss the band.\"", steps: [{ say: "rowan", text: "\"Come on, we'd better hurry or we'll miss the band.\"" }, { say: "eloise", text: "\"Hurry.\" She closes the bag slowly. \"The band will still be a band in a minute.\"" }, LEARN("eloise_dislike_2"), AFF("eloise", -1, "Hurried me")] }] }] },
      { text: "\"Did you make the last cart?\"", when: D7, steps: [{ say: "rowan", text: "\"Did you make the last cart?\"" }, { say: "eloise", text: "\"Teobalt had written it on both my hands. I made it with four minutes to spare.\" She looks faintly surprised. \"I was looking at the harbor the whole time. The hands remembered for me.\"" }, LEARN("eloise_x_writes_on_hand", "teobalt_x_sign_out_book"), AFF("eloise", 1, "Asked whether she got home"),
        { choice: [
          { text: "\"Good thing Teobalt remembered for you. You'd forget your own head.\"", steps: [{ say: "rowan", text: "\"Good thing Teobalt remembered for you. You'd forget your own head.\"" }, { say: "eloise", text: "\"Probably.\" She smiles, a little vaguely, a little elsewhere. \"Everybody tells me that in the same voice. I've started to hear it before they say it.\"" }, LEARN("eloise_dislike_6"), AFF("eloise", -1, "Said I'd forget my own head")] },
          { text: "\"What did the harbor look like?\"", steps: [{ say: "rowan", text: "\"What did the harbor look like?\"" }, { say: "eloise", text: "\"Like it was waiting for somebody. Not us.\"" }] }] }] },
      { text: "\"The last cart's at half past nine. I'll tell you when.\"", when: AND(D6, BEF(21.5)), steps: [{ say: "rowan", text: "\"The last cart's at half past nine. I'll tell you when.\"" }, { say: "eloise", text: "\"Say it like weather.\"" }, { say: "rowan", text: "\"The weather says half past nine.\"" }, { say: "eloise", text: "\"Then I'll be there. Weather's never wrong about itself.\"" }, LEARN("eloise_like_5"), AFF("eloise", 1, "Offered to keep the time")] },
      { text: "Let her look.", steps: [] }] },
    ...CLOSE("eloise", "town", { desc: true, lines: [{ w: NM, t: "\"Thirty-one. That one's a new yellow. I'll stop counting now. I won't.\"" }] })
  ]
});

scene("talk_eloise_beach", {
  steps: [
    ...OPEN("eloise", "beach", [
      { text: (s) => MT("eloise")(s) ? "At the far end of the cove, in the shade of a rock, Eloise is painting the water at the edge, where it goes from green to nothing." : "At the far end of the cove, in the shade of a rock, a girl in a red beret is painting the water at the edge, where it goes from green to nothing." }]),
    { say: "eloise", text: "\"The water's clear right up to the sand, so it isn't a color there at all. It's a *window*.\" She dabs. \"I've been trying to paint a window for an hour. You can only paint what's behind it.\"" },
    { say: "eloise", text: "\"Pippa took a photograph of me painting. She asked first. She always asks first.\" She seems faintly surprised at how much that matters. \"Do you think it'll be in color?\"" },
    LEARN("pippa_x_asks_first"),
    FEEL("eloise", "pippa", 1, "Pippa asked before photographing her"),
    PHOTO("g3_beach_eloise", "Eloise painting the water's edge at Driftwood Cove (she asked first)", { who: ["eloise"], off: true }),
    { choice: [
      { text: "\"Come into the water. Just the window part.\"", steps: [{ say: "rowan", text: "\"Come into the water. Just the window part.\"" }, { say: "eloise", text: "\"Into the window?\" She takes her shoes off at once. \"Yes. I've wanted to stand in one all day.\"" }, AFF("eloise", 2, "Took her into the water"),
        { text: "She stands up to her ankles in the bright patch of water, perfectly still, looking down." }, { choice: [
          { text: "Splash her, just a little.", steps: [{ text: "A small splash, nothing much. The bright patch breaks into pieces." }, { say: "eloise", text: "\"Oh.\" She watches it try to come back together. \"It was a window.\"" }, AFF("eloise", -1, "Broke the window")] },
          { text: "Stand still with her.", steps: [{ text: "After a while she says, without looking up:" }, { say: "eloise", text: "\"It's warmer than it looks. Most windows are.\"" }] }] }] },
      { text: "\"Black and white, I think. Pippa shoots film.\"", steps: [{ say: "rowan", text: "\"Black and white, I think. Pippa shoots film.\"" }, { say: "eloise", text: "\"Oh.\" A long, thoughtful pause. \"Then I'll be all the grays. That's nice. I like being all the grays.\"" }, TELL("eloise", "pippa_4"), AFF("eloise", 1, "Answered her question"),
        { choice: [
          { text: "\"All the grays suits you.\"", steps: [{ say: "rowan", text: "\"All the grays suits you.\"" }, { say: "eloise", text: "\"Thank you. I'll tell Pippa.\"" }] },
          { text: "\"What's the painting going to be, then? A beach?\"", steps: [{ say: "rowan", text: "\"What's the painting going to be, then? A beach?\"" }, { say: "eloise", text: "\"A beach.\" She considers it, politely. \"No. It's going to be what the beach is doing.\"" }, { text: "She does not explain, and you have the feeling you were meant to know." }, LEARN("eloise_dislike_1"), AFF("eloise", -1, "Asked what it would be")] }] }] }] },
    ...CLOSE("eloise", "beach", { desc: true, lines: [{ w: COVE("eloise"), t: "\"Still a window. I've painted the sand under it instead. That's cheating. It's good cheating.\"" }] })
  ]
});

scene("talk_eloise_week2", {
  steps: [
    ...OPEN("eloise", "week2"),
    { when: D8, say: "eloise", text: "\"There's a sheet with everybody's names on it now, printed. I'm on it. Victoria found me; she says it's a quiet part of the page, and the people either side of me have nice names.\"" },
    { when: (s) => s.day > 8, say: "eloise", text: "\"The sheet changes on Mondays, Marit says. I look at it once and then I look at the light on it instead. The light changes more. It's more interesting.\"" },
    { say: "eloise", text: "\"Felix from upstairs drew what I look like inside my head. Just once, on a napkin, in the Mess.\" She has gone a little pink. \"It was right. Nobody's ever drawn the inside right.\"" },
    LEARN("eloise_x_felix_drawing", "eloise_like_8", "felix_1"),
    { say: "eloise", text: "\"I'm painting him something back. It's taking a long time. It has to be just as right, or I won't give it to him.\"" },
    LEARN("eloise_x_painting_for_felix"),
    { choice: [
      { text: "\"Don't forget to actually give it to him this time.\"", steps: [{ say: "rowan", text: "\"Don't forget to actually give it to him this time.\"" },
        { say: "eloise", text: "\"I won't.\" Very quietly. \"People say 'this time' as if there were a list.\"" },
        LEARN("eloise_dislike_6"), AFF("eloise", -1, "Reminded her in a tone")] },
      { text: "\"What does it look like, so far?\"", steps: [{ say: "rowan", text: "\"What does it look like, so far?\"" }, { say: "eloise", text: "\"Like a room with the lamp still on.\" She looks away. \"That's all I'll say. If I say more, it goes.\"" }, LEARN("eloise_x_painting_for_felix"), AFF("eloise", 1, "Asked about the painting"), NOTE("eloise", "Is painting something for Felix, the second-year who drew \"the inside\" of her. So far it looks \"like a room with the lamp still on\".")] },
      { text: "\"He'll love it.\"", steps: [{ say: "rowan", text: "\"He'll love it.\"" }, { say: "eloise", text: "\"You can't know that.\" Then, softly: \"But thank you for saying it like weather.\"" }, LEARN("eloise_like_5"), AFF("eloise", 1, "Said it like weather")] },
      { text: "\"What else are you painting this week?\"", steps: [{ say: "rowan", text: "\"What else are you painting this week?\"" }, { say: "eloise", text: "\"Mosaics. Broken ones, in watercolor. Professor Ashdown's slide got into me.\" She shows you a page of tiles, each with a different piece missing. \"None of them are finished. That's the point of them.\"" },
        { choice: [
          { text: "\"These would look great as holograms. You could fill in the gaps!\"", steps: [{ say: "rowan", text: "\"These would look great as holograms. You could fill in the gaps!\"" }, { say: "eloise", text: "\"Holograms.\" She closes the sketchbook, gently. \"They flicker. Everything inside them is always a little bit gone.\"" }, LEARN("eloise_dislike_7"), AFF("eloise", -1, "Wanted them as holograms")] },
          { text: "\"Which one's today?\"", steps: [{ say: "rowan", text: "\"Which one's today?\"" }, { text: "She points to one where the walker's hand is missing." }, { say: "eloise", text: "\"That one. It's honest.\"" }] }] }] },
      { text: "\"How's Marit?\"", steps: [{ say: "rowan", text: "\"How's Marit?\"" }, { say: "eloise", text: "\"Orange. Louder on Tuesdays and Fridays; that's the studio. She brings me soup when I forget. I paint the soup. Then I eat it cold. We've agreed that's fine.\"" }] },
      { text: "Let her paint.", steps: [] }] },
    ...CLOSE("eloise", "week2", { desc: true, lines: ["\"The lamp's still on. In the painting, I mean. I'm leaving it on.\""] })
  ]
});

// ───────── Noor ─────────
MEETS.noor = [
  { say: "noor", alias: AL.noor, text: "\"Mr. Vance. The entrant in ink.\" She marks her place in a heavy blue book before she looks up. \"Noor Al-Sayed. We have not been introduced, which is an omission. Now we have.\"" },
  TELL("noor", "rowan_x_wildcard"),
  MET("noor", FULL.noor)
];
DESC.noor = "A girl in a blue hijab pinned with a tiny gold gavel sits very straight with a heavy blue book open on her knee, her pencil marking the place.";
const NOOR_VS = (s) => { const g = PL_GAME(s, "noor", 2); return g && g.opp === "rowan" ? g : null; };
POOL.noor = [
  { w: (s) => s.day >= 15 && DOW(s) !== 0, t: "\"I chair the Judge Circle on Mondays. Last week twelve people argued about a single trigger for an hour and forty minutes. It was a good evening.\"" },
  { w: HASE("noor"), t: (s) => { const e = NEXTE(s, "noor"); return "\"For the record: " + e.what + ", " + e.when + ", " + e.where + ". I mention it once. To be precise, I shall mention it twice if you ask.\""; } },
  { w: AND(FROM(8), (s) => DOW(s) === 0, (s) => s.minutes < 1140), t: "\"Judge Circle tonight, seven o'clock, Seminar Room 2B. Bring a ruling you got wrong. Everybody has one by Monday. That is not a criticism. It is a statistic.\"" },
  { w: AND(AMB("sunny", "pool"), MT("sunny")), t: "\"My roommate is at the pool. She is always at the pool. I have stopped stating it as a location and begun stating it as a condition.\"" },
  // Sunny-Route (42c-sunny-route.js): die Zimmergenossin bemerkt es
  { w: AND(MT("sunny"), (s) => !!(STORY.romance && STORY.romance.route(s) === "sunny") && ((s.vars || {}).sunny_step || 0) >= 1), t: "\"My roommate now reports your whereabouts to me at intervals. I have not asked for them. I have ruled them inadmissible. She reports them anyway.\"" },
  { w: AND(AFTN, WKD, FROM(4)), t: "\"The library from two until six. You may use the third step again. It has been repaired. I have withdrawn the record, and thanked the carpenter in writing.\"" },
  { w: LATE, t: "\"The fountain at this hour is the quietest place on the island. I go there to read the day's rulings back to myself. All of them held. That is a good day.\"" },
  { w: FROM(3), t: "\"Two players asked me today whether they had to follow a card they had both misread. I said yes, and then I said, read it again, to the end. They had been arguing about the first half.\"" },
  { w: WKE, t: "\"The council's Saturday session is closed, the registrar is in town and the library belongs to me and the girl at the tutor desk. We nod. It is the correct amount of conversation.\"" },
  { w: AFT(14), t: "\"Rowan.\" A nod that counts as a ruling. \"Nothing has changed since this morning. I checked.\"" },
  { t: "\"Rowan.\" She lifts one finger, reads to the full stop, and lowers it. \"Now. Good. You have my attention.\"" }
];

scene("talk_noor_post_placement", {
  steps: [
    ...OPEN("noor", "post_placement", [
      { when: BEF(17.5), text: (s) => MT("noor")(s) ? "In the Rare Hall lobby, beneath twelve framed house rules, Noor stands with the Charter open on one arm, reading rule seven against rule eleven." : "In the Rare Hall lobby, beneath twelve framed house rules, a girl in a blue hijab stands with the Charter open on one arm, reading rule seven against rule eleven." },
      { when: AFT(17.5), text: (s) => MT("noor")(s) ? "On the steps of Rare Hall Noor stands with the Charter open on one arm, looking back through the glass at the twelve framed house rules in the lobby, as if they might change while she was out." : "On the steps of Rare Hall a girl in a blue hijab stands with the Charter open on one arm, looking back through the glass at the twelve framed house rules in the lobby, as if they might change while she was out." }]),
    { when: (s) => !(s.scenesDone || {}).isle_noor, say: "noor", text: "\"Mr. Vance. Two of the house rules contradict each other. I have now confirmed it in four lights: the window, the lamp, the window again, and the porter's flashlight.\"" },
    { when: (s) => !!(s.scenesDone || {}).isle_noor, say: "noor", text: "\"Mr. Vance. The two house rules I mentioned do contradict each other. I have now confirmed it in four lights: the window, the lamp, the window again, and the porter's flashlight.\"" },
    LEARN("noor_x_house_rules"),
    { when: (s) => !NOOR_VS(s), say: "noor", text: "\"My placements went two and one. I lost to Teobalt, correctly. I beat Marit and Pippa. Pippa had to give her camera to the registrar for the length of the game, and played as if she were waiting for news from a hospital.\"" },
    { when: (s) => !!NOOR_VS(s) && NOOR_VS(s).won === false, say: "noor", text: "\"My placements went two and one. I lost to you, correctly. I beat Marit and Pippa. Pippa had to give her camera to the registrar for the length of the game, and played as if she were waiting for news from a hospital.\"" },
    { when: (s) => !!NOOR_VS(s) && NOOR_VS(s).won === true, say: "noor", text: "\"My placements went two and one. I beat Marit, and you, and then I lost the last to Freya Nordlicht, who announced her deck before the first card. I respect that more than I can say.\"" },
    LEARN("noor_x_placement", "noor_x_placement_r1", "marit_x_placement"),
    Object.assign({}, LEARN("pippa_x_placement", "pippa_x_without_camera"), { when: (s) => !(NOOR_VS(s) && NOOR_VS(s).won === true) }),
    { when: (s) => !!NOOR_VS(s) && NOOR_VS(s).won === false, say: "noor", text: "\"I announced the turn you would lose on. You did not lose on it. You took the game two turns before my clock could finish, and you did it without a single rules error. I checked afterward. Twice.\"" },
    { when: (s) => !!NOOR_VS(s) && NOOR_VS(s).won === true, say: "noor", text: "\"Our game: I announced the turn you would lose on, and you lost on it. That is not a boast. Your reads were better than mine. Your hands were not. The clock does not care about reads.\"" },
    LEARN("noor_5"),
    { say: "noor", text: (s) => "\"Yours, I am told, went " + P(s).rec + ". To be precise, a placement is provisional. I mention it so that you will remember that, whichever way it went.\"" },
    LEARN("noor_habit"),
    TELL("noor", "rowan_x_placement_record"),
    { say: "noor", text: "\"Ms. Kirishima judged the domes. She read every slip to the end before she stamped it. Even the ones where the result was obvious. Especially those.\"" },
    LEARN("noor_x_kirishima_model"),
    { choice: [
      { text: "\"Which rules contradict?\"", steps: [{ say: "rowan", text: "\"Which rules contradict?\"" }, { say: "noor", text: "\"Seven: residents shall not prop open the courtyard door. Eleven: the courtyard door shall be propped for deliveries.\" She closes the book. \"Deliveries come at all hours. So the door is always propped, and everybody is always in breach.\"" }, AFF("noor", 1, "Asked which rules"), NOTE("noor", "Found that two of Rare Hall's twelve framed house rules contradict each other: seven and eleven, about the courtyard door.")] },
      { text: "\"I haven't read article seven yet.\"", when: F("noor_article_seven_homework"), steps: [{ say: "rowan", text: "\"I haven't read article seven yet.\"" }, { say: "noor", text: "\"You have not been given your copy yet. Tomorrow, at Orientation.\" A pause. \"I appreciate that you remembered the assignment. Most people remember only that there was one.\"" }, AFF("noor", 1, "Remembered the assignment")] },
      { text: "\"What did you think of Ms. Kirishima?\"", steps: [{ say: "rowan", text: "\"What did you think of Ms. Kirishima?\"" }, { say: "noor", text: "\"That she reads to the end of the sentence. I have met very few adults who do.\" A long pause, for Noor. \"I came here to become a judge of that kind. Today I saw one. It is a strange thing, to see what you want walk past with a stamp.\"" },
        { when: NOT(KN("noor_2")), say: "noor", text: "\"I will still play. One cannot judge a game one has never properly lost. But the table is where I learn. The stamp is where I am going.\"" },
        { when: KN("noor_2"), say: "noor", text: "\"I will still play; you know why. But the table is where I learn. The stamp is where I am going.\"" }, LEARN("noor_2", "noor_x_judging_track"), AFF("noor", 2, "Asked what she thought")] },
      { text: "\"That was a good game, ours.\"", when: (s) => !!NOOR_VS(s), steps: [{ say: "rowan", text: "\"That was a good game, ours.\"" }, { say: "noor", text: "\"It was.\" She says it plainly, as a finding. \"You did not once ask me what a card does. You read it. Most people ask, so that someone else is responsible for the answer.\"" }, AFF("noor", 2, "Called their game a good one")] },
      { text: "\"You're basically a walking rulebook, aren't you?\"", steps: [{ say: "rowan", text: "\"You're basically a walking rulebook, aren't you?\"" },
        { say: "noor", text: "\"To be precise —\" She stops herself. \"No. A rulebook does not choose which rule matters. I do. That is the difficult part, and it is the part people leave out.\"" },
        LEARN("noor_dislike_2"), AFF("noor", -1, "Called her a walking rulebook")] }] },
    ...CLOSE("noor", "post_placement", { again: AGAIN1("noor", "\"Seven and eleven. I shall write to the warden. Politely, and with a diagram.\"", "\"Still provisional. Everything is, until a quarter to eight tomorrow.\"") })
  ]
});

scene("talk_noor_evening1", {
  steps: [
    ...OPEN("noor", "evening1", [
      { text: (s) => MT("noor")(s) ? "The Quad is nearly empty. Noor sits on the rim of the fountain under a lamp, reading, her pencil moving one tab at a time." : "The Quad is nearly empty. A girl in a blue hijab sits on the rim of the fountain under a lamp, reading, her pencil moving one tab at a time." }]),
    { when: NOT(KN("noor_x_likes_roommate")), say: "noor", text: "\"Rowan. The fountain is quieter at night. So are people.\" She marks her page. \"I came out because my roommate is unpacking. She unpacks by throwing. I like her already, and I have nowhere to sit.\"" },
    { when: KN("noor_x_likes_roommate"), say: "noor", text: "\"Rowan. The fountain is quieter at night. So are people.\" She marks her page. \"My roommate has unpacked, by the method you have heard about. It is on every surface. I have nowhere to sit.\"" },
    LEARN("noor_x_rooms_with_sunny", "noor_x_likes_roommate"),
    { when: SUPPED, say: "noor", text: "\"You had your first supper at the Commons. My roommate ate with her head out of our window and reported on yours, laugh by laugh. The Charter says every dorm is equal. I am not sure the Charter has heard the Commons.\"" },
    { when: NOT(SUPPED), say: "noor", text: "\"Your row will be at supper soon. My roommate says that hers is a table, and yours is an event. The Charter says every dorm is equal. I am not sure the Charter has heard the Commons.\"" },
    LEARN("noor_1"),
    { say: "noor", text: "\"Tomorrow at nine, Orientation. The Chancellor will quote the Charter. I am prepared to be disappointed, and would prefer not to be. Before that, at a quarter to eight, the board. I shall not watch it. I shall read it afterward, when it has stopped moving.\"" },
    { when: F("flag_noor_played"), say: "noor", text: "\"Our game on the ferry. I have thought about your fourth turn. It was correct and I did not expect it. I have written it down under 'things I did not expect', which is a short list and a valuable one.\"" },
    { choice: [
      { text: "\"Is there a rule against joining the Commons for supper?\"", steps: [{ say: "rowan", text: "\"Is there a rule against joining them for supper?\"" }, { say: "noor", text: "\"There is not.\" A very small smile. \"Which, to be precise, means that it is permitted.\"" }, LEARN("noor_habit", "noor_x_article_four"), AFF("noor", 1, "Asked the right question"), NOTE("noor", "Thinks the Commons' laughter at supper is a better argument for the Charter's promise that every dorm is equal than the Charter itself.")] },
      { text: "\"What are you reading?\"", steps: [{ say: "rowan", text: "\"What are you reading?\"" }, { say: "noor", text: "\"The Charter, for the sixth time. Each time it is shorter. That is not the Charter changing. That is me.\"" }, { say: "noor", text: "\"Here, I am told, anybody at any table may ask for a judge. Not only the important tables. I would like to be called by anybody. It is the only kind of being called that matters.\"" }, LEARN("noor_x_reads_charter", "noor_like_2"), AFF("noor", 1, "Asked what she was reading")] },
      { text: "\"It's only casual play, Noor. Who cares about the rules?\"", steps: [{ say: "rowan", text: "\"It's only casual play, Noor. Who cares about the rules?\"" },
        { say: "noor", text: "\"Somebody always does.\" Quiet and complete. \"Usually the person on the other side of the table. 'Only casual' is what one says after one has already decided to cheat a little.\"" },
        LEARN("noor_dislike_1"), AFF("noor", -1, "Said it's only casual")] },
      { text: "\"Good night, Noor.\"", steps: [{ say: "rowan", text: "\"Good night, Noor.\"" }, { say: "noor", text: "\"Good night. Mind the third step on the library side. It is loose. I have reported it twice: once is a complaint, twice is a record.\"" }, LEARN("noor_x_reports_twice")] }] },
    ...CLOSE("noor", "evening1", { again: AGAIN1("noor", "\"Still reading. Still quiet. Both are the correct state of affairs.\"", { w: (s) => s.minutes >= 1260, t: "\"The roommate has finished throwing. I may go in. Good night, Rowan.\"" }) })
  ]
});

scene("talk_noor_day2", {
  steps: [
    ...OPEN("noor", "day2"),
    { when: AFT(9), say: "noor", text: "\"Orientation. The Chancellor quoted the Charter in her welcome, and quoted it correctly.\" A pause. \"I had prepared to be disappointed. I am adjusting.\"" },
    { when: AND(BEF(9), NF("talk_noor_evening1_seen")), say: "noor", text: "\"Orientation at nine. The Chancellor will quote the Charter. I am prepared to be disappointed, and would prefer not to be.\"" },
    { when: AND(BEF(9), F("talk_noor_evening1_seen")), say: "noor", text: "\"Orientation at nine.\" She has the Charter under her arm already. \"I am still prepared to be disappointed. I slept on it, and it held.\"" },
    { when: F("noor_article_seven_homework"), say: "noor", text: "\"You will have your own copy today. Article seven. Two exceptions. I shall not tell you which. I said I would rather be checked than believed.\"" },
    { say: "noor", text: "\"Ranked play counts from today. I have already been asked for three rulings by people who were not playing each other. I gave them anyway. One of them was right, and he was pleased.\"" },
    LEARN("noor_like_1"),
    { choice: [
      { text: "\"Judges just slow the game down, honestly.\"", steps: [{ say: "rowan", text: "\"Judges just slow the game down, honestly.\"" },
        { text: "She closes the book on her finger." },
        { say: "noor", text: "\"They do. That is the point.\" A pause; she means it. \"Somebody has to be slow, so that everybody else can be fast and fair at once.\"" },
        LEARN("noor_dislike_7"), AFF("noor", -2, "Was contemptuous of judges")] },
      { text: "\"I'll read it tonight.\"", when: AND(F("noor_article_seven_homework"), NF("talk_noor_seven")), steps: [{ say: "rowan", text: "\"I'll read it tonight.\"" }, { say: "noor", text: "\"Then come and tell me tomorrow. Exactly what it says, and not what you think it means. The meaning is the second conversation.\"" }, AFF("noor", 1, "Promised to read article seven"), { flag: "talk_noor_seven" }] },
      { text: "\"Who do you go to when you need a ruling?\"", steps: [{ say: "rowan", text: "\"Who do you go to when you need a ruling?\"" }, { when: NOT(KN("noor_x_kirishima_model")), say: "noor", text: "\"Ms. Kirishima.\" Without hesitation. \"She reads to the end of the sentence. I have met very few adults who do.\"" }, { when: KN("noor_x_kirishima_model"), say: "noor", text: "\"Ms. Kirishima.\" Without hesitation. \"You know why. The end of the sentence.\"" }, LEARN("noor_x_kirishima_model", "noor_2"), AFF("noor", 1, "Asked about her teacher"), NOTE("noor", "Means to become the kind of judge Ms. Kirishima is: \"She reads to the end of the sentence.\"")] },
      { text: "\"What's the most common question today?\"", steps: [{ say: "rowan", text: "\"What's the most common question today?\"" }, { say: "noor", text: "\"Whether one may challenge somebody exactly twenty places up. One may. Twenty is inside twenty. People seem to need to hear it from a person and not from the board.\"" }] }] },
    ...CLOSE("noor", "day2", { desc: true, lines: ["\"You may ask me something else. I have had three rulings and one glass of water, and I am at your disposal until page ninety.\""] })
  ]
});

// Ortsfassungen (99-talk-route.js): die Grundfassung oben gehört in die Bibliothek (Nachmittag); in der Lobby vor zehn ein eigenes Gespräch
STORY.talkHome.noor_day2 = ["library"];
scene("talk_noor_day2@rare_lobby", {
  steps: [
    ...OPEN("noor", "day2@rare_lobby", [
      { text: (s) => MT("noor")(s) ? "In the Rare Hall lobby, Noor stands before the twelve framed house rules with the heavy blue book under her arm, reading them through as though checking a contract for the second time." : "In the Rare Hall lobby, a girl in a blue hijab pinned with a tiny gold gavel stands before the twelve framed house rules with a heavy blue book under her arm, reading them through as though checking a contract for the second time." }]),
    { say: "noor", text: "\"On the first day I read these as a guest. Tonight I am reading them as a resident. The same twelve rules. Not the same reading.\"" },
    { when: KN("noor_x_house_rules"), say: "noor", text: "\"Seven and eleven still contradict. The courtyard door is propped tonight, for a delivery, so all of us are in breach again.\" A pause. \"I am the only one who minds. That is also a kind of duty.\"" },
    { when: NOT(KN("noor_x_house_rules")), say: "noor", text: "\"Two of them contradict each other. I mention it because it is the kind of thing one ought to be told on the first evening, and nobody tells anybody.\"" },
    { say: "noor", text: "\"My roommate is in this lobby also, dripping on the mat. I came down to supervise the mat.\"" },
    { choice: [
      { text: "\"Nobody actually reads those, you know.\"", steps: [{ say: "rowan", text: "\"Nobody actually reads those, you know.\"" }, { say: "noor", text: "\"I know.\" She does not turn from the frame. \"That is why somebody must. A rule nobody has read is a decoration, and decorations do not protect anybody.\"" }, AFF("noor", -1, "Said nobody reads the rules")] },
      { text: "\"Read me your favorite one.\"", steps: [{ say: "rowan", text: "\"Read me your favorite one.\"" },
        { say: "noor", text: "\"The twelfth.\" She does not need to look. \"'Be considerate.' It is not a rule at all. It cannot be enforced. It is a hope, framed with the rules so that it is taken seriously.\" A pause. \"I have left it alone.\"" },
        AFF("noor", 2, "Asked for my favorite rule"), NOTE("noor", "Rereads the twelve house rules in the Rare Hall lobby at night. Her favorite is the twelfth, \"Be considerate\", because it is a hope and not a rule.")] },
      { text: "\"Do the other ones hold up?\"", steps: [{ say: "rowan", text: "\"Do the other ones hold up?\"" }, { say: "noor", text: "\"Most of them. One forbids running on the stairs and does not say whose stairs.\" Very dry: \"I have decided it means all of them. To be precise, I have decided not to test it.\"" }, AFF("noor", 1, "Asked about the house rules")] }] },
    ...CLOSE("noor", "day2@rare_lobby", { lines: ["\"Rowan.\" A nod that counts as a ruling. \"The mat is wetter than when I arrived. I have noted it.\""] })
  ]
});

// Rowans Versprechen von Tag 2 (talk_noor_seven): Wortlaut aus der Bibel (plot.CHARTER, Artikel 7). Welche zwei Ausnahmen Noor darin liest,
// bleibt offen („The meaning is the second conversation“). Kein Mahnen: ohne Versprechen oder nach der Antwort kommt nichts mehr.
const SEVEN = [
  { text: "\"Article seven. I read it.\"", when: AND(F("talk_noor_seven"), NF("noor_seven_read")), steps: [{ say: "rowan", text: "\"Article seven. I read it.\"" },
    { say: "noor", text: "The pencil goes down. \"What does it say? Exactly.\"" },
    { say: "rowan", text: "\"'What was taken without a game is owed. Any who counted it may call the debt, and the debtor may not name the terms.'\"" },
    { say: "noor", text: "\"Word for word.\" She has been following it under her breath. \"You did not tell me what it means. Most people begin with that. The two exceptions are both in there, and that is the second conversation. I look forward to it.\"" },
    AFF("noor", 2, "Kept his word on article seven"), { flag: "noor_seven_read" }] },
  { text: "\"I said I'd read article seven. I haven't.\"", when: AND(F("talk_noor_seven"), NF("noor_seven_read")), steps: [{ say: "rowan", text: "\"I said I'd read article seven. I haven't.\"" },
    { say: "noor", text: "\"Thank you for saying so plainly. Most people tell me what they think it says.\" She makes a very small mark in the margin of nothing in particular. \"It is two sentences. It will still be there.\"" },
    LEARN("noor_like_6"), AFF("noor", 1, "Admitted he had not read it"), { flag: "noor_seven_read" }] }
];
scene("talk_noor_classes", {
  steps: [
    ...OPEN("noor", "classes"),
    // Rules and Judging (46f-classes.js, rj101_d4) ist erst an Tag 4
    { when: D3, say: "noor", text: "\"Rules and Judging is tomorrow. I have read ahead.\" A precise little pause. \"I have read to the end.\"" },
    { when: NOT(D3), say: "noor", text: "\"Rules and Judging, yesterday. 'Stop. Call it. And only then ask what happened.' Ms. Kirishima said it once, and I looked round the room to see who already knew.\" Very slightly: \"Three of us did.\"" },
    { say: "noor", text: "\"My roommate has asked me to referee a dispute between her and the pool timetable. I found for the timetable. She has appealed. There is no court of appeal. She has appealed to it anyway.\"" },
    { when: D3, say: "noor", text: "\"This afternoon, the Club Fair. The Judge Circle has a table. I shall be at it. It is not a popular table. It is a correct one.\"" },
    { when: D5, say: "noor", text: "\"Tonight, the bonfire. My roommate has said that if I do not come she will carry me. I have stated my intentions in advance: one hour.\"" },
    { choice: [
      ...SEVEN,
      { text: "\"Who were the other two who knew?\"", when: NOT(D3), steps: [{ say: "rowan", text: "\"Who were the other two who knew?\"" }, { say: "noor", text: "\"Teobalt, because he had read ahead. And Ms. Kirishima.\" She looks at you, perfectly level. \"I counted the people in the room who knew. She was in the room.\"" }] },
      { text: "\"Sunny appealed to a court that doesn't exist?\"", steps: [{ say: "rowan", text: "\"Sunny appealed to a court that doesn't exist?\"" }, { say: "noor", text: "\"She has written the court a letter, addressed to 'whoever'. I am, apparently, 'whoever'.\" The faintest exhale. \"I have found for the timetable again. On appeal.\"" }, LEARN("noor_x_rooms_with_sunny", "noor_x_sunny_appeals"), NOTE("noor", "Her roommate Sunny appeals Noor's rulings to a court of appeal that does not exist, addressed to \"whoever\".")] },
      { text: "\"So what's the gossip on Sunny and the Tower boy?\"", when: AND(MT("sunny"), OR(KN("sunny_3"), KN("ashton_x_asked_sunny"))), steps: [{ say: "rowan", text: "\"So what's the gossip on Sunny and the Tower boy?\"" },
        { say: "noor", text: "\"I do not know, and if I did I would not say.\" A precise little pause. \"Ask her. She will tell you, at volume, and it will at least be first-hand.\"" },
        LEARN("noor_dislike_6"), AFF("noor", -1, "Fished for gossip")] }] },
    ...CLOSE("noor", "classes", { desc: true, lines: ["\"Card text beats rule text. Cannot beats can. Lunch beats both, my roommate says. She is not entirely wrong.\""] })
  ]
});

scene("talk_noor_club_fair", {
  steps: [
    ...OPEN("noor", "club_fair", [
      { when: FAIR, text: (s) => MT("noor")(s) ? "The Judge Circle's stall is a folding table, a stack of rulings in plastic sleeves and Noor, sitting very straight behind it, unapproached for twenty minutes." : "The Judge Circle's stall is a folding table, a stack of rulings in plastic sleeves and a girl in a blue hijab, sitting very straight behind it, unapproached for twenty minutes." }]),
    { say: "noor", text: "\"The Judge Circle. Mondays, seven o'clock, Seminar Room 2B. Bring a ruling you got wrong.\" She regards the sheet with perfect composure. \"It is not a popular invitation. It is a good one.\"" },
    LEARN("noor_x_judge_circle"),
    { say: "noor", text: "\"The theater club has sixteen names. The swim squad has my roommate, shouting. We have four, and one of them is Teobalt, who said he would think about it and signed while he was thinking.\"" },
    LEARN("teobalt_x_judge_circle_minutes"),
    { choice: [
      ...SEVEN,
      { text: "Sign the sheet.", when: NF("talk_noor_circle"), steps: [{ text: "You write your name. She reads the whole line before she says anything." }, { say: "noor", text: "\"Thank you. Bring a ruling you got wrong. You will have one by Monday. Everybody does.\"" }, AFF("noor", 2, "Joined the Judge Circle"), { flag: "talk_noor_circle" }] },
      { text: "\"What's the ruling you got wrong?\"", steps: [{ say: "rowan", text: "\"What's the ruling you got wrong?\"" }, { say: "noor", text: "\"On the ferry I told a boy he could not shuffle his discard pile. He could; it was a casual game.\" A breath. \"I apologized at the docks. He did not remember. I did.\"" }, LEARN("noor_x_ferry_ruling"), AFF("noor", 1, "Asked about her mistake"), NOTE("noor", "The ruling she got wrong: on the ferry she told a boy he could not shuffle his discard pile in a casual game. She apologized at the docks."),
        { choice: [
          { text: "\"That's why you'd be a good judge.\"", steps: [{ say: "rowan", text: "\"That's why you'd be a good judge.\"" }, { say: "noor", text: "\"That is why I will be a careful one. Good is for other people to say.\"" }] },
          { text: "\"It was only a casual game, though. He didn't mind.\"", steps: [{ say: "rowan", text: "\"It was only a casual game, though. He didn't mind.\"" }, { say: "noor", text: "\"Casual is where people learn what they are allowed to do to each other.\" Not loud. \"I would rather be wrong carefully than right by accident.\"" }, LEARN("noor_dislike_1"), AFF("noor", -1, "Said it was only casual")] }] }] },
      { text: "\"Who else is worth joining?\"", steps: [{ say: "rowan", text: "\"Who else is worth joining?\"" }, { say: "noor", text: "\"The swim squad, Wednesdays, if you can bear my roommate's whistle. The astronomy club, Wednesday nights when it is clear; it is very quiet. Everything else talks a great deal about what it will do.\"" },
        { choice: [
          { text: "\"You know the rules for everything, don't you? Like a walking rulebook.\"", steps: [{ say: "rowan", text: "\"You know the rules for everything, don't you? Like a walking rulebook.\"" }, { say: "noor", text: "\"I know the ones I have read.\" A pause, quite polite. \"People say 'walking rulebook' as though the rulebook had asked to walk.\"" }, LEARN("noor_dislike_2"), AFF("noor", -1, "Called me a walking rulebook")] },
          { text: "\"Quiet sounds good. Which nights?\"", steps: [{ say: "rowan", text: "\"Quiet sounds good. Which nights?\"" }, { say: "noor", text: "\"Wednesdays, when it is clear. Thandi writes it in pencil, in case of clouds.\"" }] }] }] }] },
    ...CLOSE("noor", "club_fair", { desc: true, lines: [{ w: FROM(3), t: "\"Five names, now. I do not say that one of them is yours. I say there are five.\"" }] })
  ]
});

scene("talk_noor_bonfire", {
  steps: [
    ...OPEN("noor", "bonfire", [
      { when: D5, text: (s) => MT("noor")(s) ? "At the very edge of the firelight, where the sand is cool, Noor sits on a folded jacket with her knees drawn up, watching the circle the way she watches a table." : "At the very edge of the firelight, where the sand is cool, a girl in a blue hijab sits on a folded jacket with her knees drawn up, watching the circle the way she watches a table." }]),
    { when: D5, say: "noor", text: "\"I am not here for the singing. I am here because my roommate said that if I did not come she would carry me, and she would.\" A pause. \"I have stated my intentions: one hour. Then the library.\"" },
    Object.assign({}, LEARN("noor_like_4"), { when: D5 }),
    { when: AND(D5, NOT(BF_DUEL)), say: "noor", text: "\"The firelight duels begin at a quarter past eight. They are unofficial. No holograms, no clock, no judge.\" Her hand rests on the blue book. \"I have brought it only in case somebody asks.\"" },
    { when: AND(D5, BF_DUEL), say: "noor", text: "\"The firelight duels are unofficial. No holograms, no clock. I have been asked for nine rulings. I gave seven, and declined two, because the players were enjoying not knowing.\"" },
    Object.assign({}, LEARN("noor_x_declined_rulings"), { when: AND(D5, BF_DUEL) }),
    { when: D5, choice: [
      { text: "Sit down right beside her on the jacket, shoulder to shoulder.", steps: [{ text: "You sit down on the jacket beside her, close enough that your shoulders touch." },
        { text: "She moves, very slightly and without comment, until there is a hand's width of cool sand between you." },
        { say: "noor", text: "\"There is a great deal of beach,\" she says, entirely politely." },
        LEARN("noor_dislike_5"), AFF("noor", -1, "Crowded her")] },
      { text: "\"Why decline the two?\"", when: BF_DUEL, steps: [{ say: "rowan", text: "\"Why decline the two?\"" }, { say: "noor", text: "\"Because a ruling is for when people need one. They did not. They needed to argue, and laugh, and lose a little.\" She watches the fire. \"Knowing when not to rule is also judging.\"" }, LEARN("noor_x_declined_rulings"), AFF("noor", 1, "Asked why"), NOTE("noor", "At the bonfire she declined two rulings because the players \"were enjoying not knowing\".")] },
      { text: "\"One hour, then the library. Want me to remind you?\"", steps: [{ say: "rowan", text: "\"One hour, then the library. Want me to remind you?\"" }, { say: "noor", text: "\"No.\" Then, after a moment: \"Remind me at the second hour.\"" }, AFF("noor", 1, "Offered to keep the time"),
        { choice: [
          { text: "\"Second hour. I'll find you.\"", steps: [{ say: "rowan", text: "\"Second hour. I'll find you.\"" }, { say: "noor", text: "\"Thank you. Find me quietly.\"" }] },
          { text: "\"Did you hear about the bet at the duels? Everyone's talking about it.\"", when: BF_DUEL, steps: [{ say: "rowan", text: "\"Did you hear about the bet at the duels? Everyone's talking about it.\"" }, { say: "noor", text: "\"I heard that people are talking.\" She looks at the fire, not at you. \"That is all I would like to have heard.\"" }, LEARN("noor_dislike_6"), AFF("noor", -1, "Brought me gossip")] }] }] }] },
    { when: D6, say: "noor", text: "\"The fire. I stayed two hours, not one. My roommate has entered it in her table of my moments of rule-bending, as a gold medal.\" Composed: \"I contest the medal. I do not contest the two hours.\"" },
    Object.assign({}, LEARN("noor_x_bonfire_two_hours", "sunny_x_medal_table"), { when: D6 }),
    Object.assign({}, TELL("noor", "sunny_x_medal_table"), { when: D6 }),
    Object.assign({}, NOTE("noor", "Stayed at the Bonfire Mixer for two hours instead of the one she had stated, and contests Sunny's gold medal for it."), { when: D6 }),
    { when: D6, say: "noor", text: "\"Today is the town. I shall not go. The library on a Saturday belongs to whoever stays. Carts from the gate on the hour until twelve, if you are going; last cart back at half past nine.\"" },
    { when: D6, choice: [
      { text: "\"Gold medal seems fair.\"", steps: [{ say: "rowan", text: "\"Gold medal seems fair.\"" }, { say: "noor", text: "\"It is not a recognized category.\" A pause. \"I accept silver.\"" }] },
      { text: "Leave her to the morning.", steps: [] }] },
    ...CLOSE("noor", "bonfire", { desc: true, lines: [{ w: D5, t: "\"Still within my stated intentions. Approximately.\"" }] })
  ]
});

scene("talk_noor_town", {
  steps: [
    ...OPEN("noor", "town"),
    { when: (s) => s.day === 6 && s.minutes < 1320, say: "noor", text: "\"I did not go into town. I went to the library, which on a Saturday belongs entirely to me and the girl at the tutor desk, who also did not go into town.\" Something very like warmth: \"We nodded.\"" },
    Object.assign({}, LEARN("noor_like_7"), { when: (s) => s.day === 6 && s.minutes < 1320 }),
    { when: (s) => s.day === 6 && s.minutes < 1080, say: "noor", text: "\"My roommate has promised to bring me back 'something illegal' from the Night Market. I have asked her to define the term. She said, 'Fried.'\"" },
    { when: (s) => (s.day === 6 && s.minutes >= 1290) || s.day === 7, say: "noor", text: "\"My roommate came back from the Night Market with fried dough shaped like the island and said it was 'to make up for the rule I wasn't breaking'.\" A pause. \"I ate it standing up.\"" },
    { when: D7, say: "noor", text: "\"This afternoon, the Beach Day. Lifeguard from two. I shall walk the waterline and be whistled at. I have accepted this in advance.\"" },
    { choice: [
      { text: "\"A library on a Saturday sounds perfect.\"", steps: [{ say: "rowan", text: "\"A library on a Saturday sounds perfect.\"" }, { say: "noor", text: "\"It is.\" Without irony. \"You may come next Saturday. You may not turn pages loudly.\"" }, LEARN("noor_like_7"), AFF("noor", 1, "Liked the idea of the library"),
        { choice: [
          { text: "\"Can I bring Nathan? He's never been in a library.\"", steps: [{ say: "rowan", text: "\"Can I bring Nathan? He's never been in a library.\"" }, { say: "noor", text: "\"Mr. Whisper.\" A pause. \"You may bring whom you like. It was an invitation for one, but the library is not mine.\"" }, AFF("noor", -1, "Wanted to bring company")] },
          { text: "\"I turn pages very quietly.\"", steps: [{ say: "rowan", text: "\"I turn pages very quietly.\"" }, { say: "noor", text: "\"We will see.\" Almost a smile." }] }] }] },
      { text: "\"What were you reading?\"", steps: [{ say: "rowan", text: "\"What were you reading?\"" }, { say: "noor", text: "\"The minutes of the council, from its first year. One secretary wrote everything in green ink. It is very hard to read and completely accurate.\" With feeling: \"I admire them enormously.\"" }, LEARN("noor_x_green_ink"), NOTE("noor", "Spent the first town Saturday in the library reading old council minutes, and admires a long-gone secretary who wrote everything in green ink."),
        { choice: [
          { text: "\"Green ink. That's dedication.\"", steps: [{ say: "rowan", text: "\"Green ink. That's dedication.\"" }, { say: "noor", text: "\"It is love. The kind that writes things down.\"" }] },
          { text: "\"Council minutes? Do the judges here actually do anything, though?\"", steps: [{ say: "rowan", text: "\"Council minutes? Do the judges here actually do anything, though?\"" }, { say: "noor", text: "\"They do what the minutes record.\" A breath. \"Most people only notice a judge when they lose. That is the job.\"" }, LEARN("noor_dislike_7"), AFF("noor", -1, "Asked what judges do")] }] }] }] },
    ...CLOSE("noor", "town", { desc: true, lines: ["\"Page two hundred and eleven. Green ink. Still accurate.\""] })
  ]
});

scene("talk_noor_beach", {
  steps: [
    ...OPEN("noor", "beach", [
      { text: (s) => MT("noor")(s) ? "Noor walks the length of Driftwood Cove along the waterline with her shoes in one hand and her black jacket folded over the other arm, at exactly the pace of someone who has decided to walk." : "A girl in a blue hijab walks the length of Driftwood Cove along the waterline with her shoes in one hand and her black jacket folded over the other arm, at exactly the pace of someone who has decided to walk." },
      LEARN("noor_like_7")]),
    { say: "noor", text: "\"I have walked the cove four times. My roommate is in the lifeguard's chair and blows her whistle every time I pass, as a greeting. I have asked her not to. She has asked me to define 'greeting'.\"" },
    LEARN("noor_x_rooms_with_sunny", "sunny_x_beach_lifeguard"),
    { say: "noor", text: "\"I like the sea. It has no exceptions. It comes in and it goes out, and the ruling is the same for everybody on the sand.\"" },
    LEARN("noor_x_likes_sea"),
    { say: "noor", text: "\"Tomorrow the first printed sheet goes up at a quarter to eight, and in the evening the first Judge Circle. I have prepared a ruling I got wrong. It is a good one. I am almost proud of it.\"" },
    { choice: [
      { text: "Walk a length with her.", steps: [{ text: "You walk. She says nothing for the whole of the first hundred meters, and it is not an unfriendly nothing. At the rocks she turns." }, { say: "noor", text: "\"Thank you. People usually talk. You walked.\"" }, AFF("noor", 2, "Walked with her")] },
      { text: "\"Sunny's going to blow that whistle all afternoon.\"", steps: [{ say: "rowan", text: "\"Sunny's going to blow that whistle all afternoon.\"" }, { say: "noor", text: "\"Yes.\" A small exhale that in somebody else might be a laugh. \"I have decided to count them. Seven so far. I may keep a table of my own.\"" }, LEARN("noor_x_counts_whistles"), NOTE("noor", "Counts the whistles Sunny blows at her on the beach, and may start \"a table of my own\"."),
        { choice: [
          { text: "\"You could just tell her to stop. You're allowed to, rule-wise.\"", steps: [{ say: "rowan", text: "\"You could just tell her to stop. You're allowed to, rule-wise.\"" }, { say: "noor", text: "\"I am allowed to.\" She watches Sunny for a while. \"Being allowed is the beginning of a decision. Not the end of one.\"" }, AFF("noor", -1, "Said I was allowed to stop her")] },
          { text: "\"Show me the table later.\"", steps: [{ say: "rowan", text: "\"Show me the table later.\"" }, { say: "noor", text: "\"If it is accurate.\"" }] }] }] }] },
    ...CLOSE("noor", "beach", { desc: true, lines: [{ w: COVE("noor"), t: "\"Five lengths. Twelve whistles. The table is growing.\"" }] })
  ]
});

scene("talk_noor_week2", {
  steps: [
    ...OPEN("noor", "week2"),
    { when: D8, say: "noor", text: "\"The printed sheet is up. I read my own line last, for discipline. I also found two typing errors in it and reported both to the registrar, who said 'Thank you, Al-Sayed' in a tone I am choosing to hear as gratitude.\"" },
    { when: (s) => s.day > 8, say: "noor", text: "\"The printed sheet had one error this week. I reported it. The registrar has started saying 'Al-Sayed' before I reach the desk. That is efficiency, of a kind.\"" },
    LEARN("noor_x_reports_twice"),
    { when: D8, say: "noor", text: "\"Tonight is the first Judge Circle. Seven o'clock. I am chairing. Ms. Kirishima will sit at the back and say nothing, which is the most frightening thing an adult can do.\"" },
    { when: (s) => s.day > 8 && s.day < 15, say: "noor", text: "\"I chaired the first Judge Circle on Monday. Twelve people argued about a single trigger for an hour and forty minutes. It was the best evening I have had on this island.\"" },
    LEARN("noor_x_judge_circle"),
    { choice: [
      { text: "\"I'll bring my ruling I got wrong.\"", when: F("talk_noor_circle"), steps: [{ say: "rowan", text: "\"I'll bring my ruling I got wrong.\"" }, { say: "noor", text: "\"Good. Bring it written down. People remember their mistakes more kindly than they made them.\"" }, AFF("noor", 1, "Took the Judge Circle seriously")] },
      { text: "\"Do you ever bend a rule?\"", steps: [{ say: "rowan", text: "\"Do you ever bend a rule?\"" }, { say: "noor", text: "\"No.\" Then, precisely: \"My roommate keeps a table that says otherwise. It has three entries. I contest all three.\"" }, LEARN("sunny_x_medal_table"), AFF("noor", 1, "Asked her honestly")] },
      { text: "\"Any rulings I should know about?\"", steps: [{ say: "rowan", text: "\"Any rulings I should know about?\"" }, { say: "noor", text: "\"One. A card that says 'may' is optional even when it is good for you. Three people this week lost a game insisting otherwise. I found against all three, kindly.\"" }] },
      { text: "Leave her to her reading.", steps: [] }] },
    ...CLOSE("noor", "week2", { desc: true, lines: [{ w: (s) => s.day <= 10, t: "\"The printed sheet goes up on Monday. I shall read it before anyone else does. I shall find something.\"" }] })
  ]
});

// ───────── Sunny ─────────
MEETS.sunny = [
  { say: "sunny", alias: AL.sunny, text: "\"You're the Wildcard! Vance, from the roll call.\" A grin with the whole face. \"Nice shoulders, by the way. That's a compliment, don't make it weird. Sunny Aldane. Lifeguard. Sports scholarship.\"" },
  LEARN("sunny_1"),
  TELL("sunny", "rowan_x_wildcard"),
  MET("sunny", FULL.sunny)
];
DESC.sunny = "A tall, sun-browned girl with a towel round her neck and wet hair scraped back looks you up and down as if deciding which lane to put you in.";
const ASH = (s) => MT("ashton")(s) ? "Ashton" : "the Tower boy with the rose";
POOL.sunny = [
  { w: (s) => s.day >= 14 && s.day < 17, t: "\"Inter-dorm swim meet on the seventeenth! Pool, warm-up two-thirty, relays at twenty to four. Commons need a fourth for the relay. Just saying. Just looking at you. Just saying.\"" },
  { w: HASE("sunny"), t: (s) => { const e = NEXTE(s, "sunny"); return "\"Heads up: " + e.what + ", " + e.when + ", " + e.where + ". Warm up first. Everything's better warmed up. No dramas.\""; } },
  { w: AND(MORN, FROM(2)), t: "\"Two k done before breakfast! Pool was empty. Just me and the line on the bottom. Best conversation I've had all day.\"" },
  { w: AND(FROM(3), (s) => DOW(s) === 2, (s) => s.minutes < 1020), t: "\"Swim squad this afternoon, Wednesday, at the pool! Bring a towel and no dramas. I've got a whistle and I'm not afraid to use it.\"" },
  { w: AND(AMB("noor", "lib"), MT("noor")), t: "\"Noor's in the library till six. If you need a ruling, that's where it lives. Knock on the table, not the book. She hates it when you knock on the book.\"" },
  { w: AND(AMB("rox", "arena"), MT("rox"), (s) => !s.flags.team_pick), t: "\"Coach Delgado's got the Battle Team in the Great Arena till six. Stands are open. I sat in once with my eyes shut and listened. It sounds like a very polite war.\"" },
  { w: AND(EVE, (s) => s.minutes < 1140), t: "\"Six o'clock, five lengths of your cove! Two hundred meters point to point. Come and count. If you lose count, I'm adding two.\"" },
  { w: FROM(3), t: (s) => "\"Saw your line on the board. " + (RW(s) ? "Up there with the quick ones. Don't get comfy; comfy's slow." : "Plenty of board above you. That's not bad news. That's a lane.") + "\"" },
  // Aufbau der späten Route (42c-sunny-route.js): kleine Zeichen, dass sie ihn mag, gestaffelt nach Tag und Stufe
  { w: AND(FROM(10), BONDV("sunny", 2), (s) => !(STORY.romance && STORY.romance.route(s))), t: "\"Rowan! Lane four's yours. I don't save lanes. So.\"" },
  // Die Kreidetafel im Bootshaus (71-q-sunny-board.js), vor Sunnys Quest „Forty Seconds“ (71-q-sunny.js)
  { w: AND(FROM(9), (s) => !((s.quest || {}).started || {}).sunny), t: "\"There's a chalkboard in the boathouse. Lighthouse Rock to the slip, names going back to before goggles. I've read it four times. That's not a plan. That's reading.\"" },
  { w: F("sunny_advice_taken"), t: "\"Did you go first and go hard? Don't answer, I'll see it on the sheet. My way works.\" She looks far too pleased about it." },
  { w: AND(BONDV("sunny", 2), (s) => s.day >= 15 && (s.day < 17 || (s.day === 17 && s.minutes < 900))), t: (s) => "\"Swim meet, " + (s.day === 17 ? "today" : "Wednesday") + "! Come and shout. Shout my name, specifically. The others have people.\"" },
  { w: (s) => !!(STORY.romance && STORY.romance.route(s) === "sunny") && !!(s.flags || {}).sunny_swim_done, t: "\"Rowan! Come here. No, closer. That's the right distance now. I've measured.\"" },
  // Sunny-Route nach dem Date (42c-sunny-route.js, vars.sunny_step): anhänglich, bis sunny_hold die neuen Regeln macht
  { w: (s) => !!(STORY.romance && STORY.romance.route(s) === "sunny") && ((s.vars || {}).sunny_step || 0) >= 1 && (s.vars || {}).sunny_step < 3, t: "\"There you are! I wasn't looking for you. I was looking for you a normal amount. Hi.\"" },
  { w: (s) => !!(STORY.romance && STORY.romance.route(s) === "sunny") && ((s.vars || {}).sunny_step || 0) >= 1 && (s.vars || {}).sunny_step < 3, t: "\"I came past twice. You weren't here either time, so I came a third time, and here you are. See? Method.\"" },
  { w: (s) => !!(STORY.romance && STORY.romance.route(s) === "sunny") && ((s.vars || {}).sunny_step || 0) >= 2, t: "\"How're the ears? Pinch and blow, early and often. Say it back. Good.\"" },
  { w: (s) => !!(STORY.romance && STORY.romance.route(s) === "sunny") && ((s.vars || {}).sunny_step || 0) >= 3, t: "\"Hi! I'm not counting you. I'm just saying hi. The counting happened this morning, separately.\"" },
  // Freddie (Spielgestalter 9.12.2026, Bibel plot.HOSTS.sunny.victims; sunfred_count in 43c-freetime-duos.js; k68)
  { w: (s) => !!(s.scenesDone || {}).sunfred_count, t: "\"Freddie stayed down longer again today. I told her the number, rounded. She's drawing me a graph out of spite. It's got fish on it.\"" },
  { w: (s) => !!(STORY.romance && STORY.romance.route(s) === "sunny") && ((s.vars || {}).sunny_step || 0) >= 2, t: "\"Freddie wants in on every lesson now. I said only if she brings the float. She brought a lilo with a shark on it.\"" },
  { t: "\"Hey, Wildcard!\" A wet high five, whether you wanted one or not. \"Nothing to report. Water's good. That's the report.\"" }
];

scene("talk_sunny_post_placement", {
  steps: [
    ...OPEN("sunny", "post_placement", [
      { text: (s) => MT("sunny")(s) ? "In the shallows behind the bungalow row Sunny stands in the sea up to her knees, red jacket in a heap on the sand, towel round her neck, looking at the water the way other people look at a menu." : "In the shallows behind the bungalow row a tall, sun-browned girl stands in the sea up to her knees, red jacket in a heap on the sand, towel round her neck, looking at the water the way other people look at a menu." }]),
    { when: NF("pla3_eberhart-sunny"), say: "sunny", text: "\"Two and one! Beat Rafa, beat Leona from the Commons, who kept playing my own cards at me, lost to Eberhart in the last. He bowed before *and* after. I bowed back and nearly went over the chair.\"" },
    { when: F("pla3_eberhart-sunny"), say: "sunny", text: "\"Two and one! Beat Rafa, beat Leona from the Commons, who kept playing my own cards at me, and you saw the last one. All that bowing. I've stopped being dizzy.\"" },
    LEARN("sunny_x_placement", "sunny_x_placement_r1", "sunny_x_placement_r2", "rafa_x_placement", "eberhart_x_placement", "eberhart_2"),
    { say: "sunny", text: "\"The chairs in there are too low, by the way. Eberhart says so too. First thing we've agreed on.\"" },
    LEARN("eberhart_x_chairs_low"),
    TELL("sunny", "eberhart_x_chairs_low"),
    { say: "sunny", text: (s) => "\"Twenty minutes on the clock, sitting still, three times. I've never sat still that long without water involved. Soon as they let us out I came straight down here. " + (KNOWS(s, "sunny_x_prefers_sea") ? "Pool's lovely. Sea's better. You know my view.\"" : "Rare Hall's got a fifty-meter pool, but the sea's got *weather*.\"") },
    LEARN("sunny_x_prefers_sea", "sunny_x_sport"),
    { when: RW, say: "sunny", text: (s) => "\"" + P(s).rec + " for you, I heard. Nice. Tomorrow it's ranked and it counts, so enjoy tonight.\"" },
    { when: RL, say: "sunny", text: (s) => "\"" + P(s).rec + ", I heard. Right. Didn't go your way. Feet in the sea, that's the fix. Come on.\"" },
    { when: F("flag_sunny_game"), say: "sunny", text: "\"Still owe me those push-ups from the boat, by the way. Or I owe you. Whoever lost. I've forgotten, so we'll both do ten. Fair's fair.\"" },
    TELL("sunny", "rowan_x_placement_record"),
    { say: "sunny", text: "\"And my roommate's Noor! Noor Al-Sayed, the judge. I unpacked by throwing. She watched the whole thing and then said, 'That's a legal method.' I nearly cried laughing. We're going to be best friends. She doesn't know yet.\"" },
    LEARN("noor_x_roommate_sunny", "noor_x_likes_roommate"),
    { when: F("sunny_invited_swim"), say: "sunny", text: "\"And six o'clock's still on. Here. Don't be late, I'll know.\"" },
    Object.assign({}, LEARN("sunny_x_evening_swim"), { when: F("sunny_invited_swim") }),
    { choice: [
      { text: "Take your shoes off and stand in the water with her.", steps: [{ text: "It is warm as a bath and clear to the ankle bones. Sunny says nothing for nearly a whole minute, which you suspect is a present she gives on purpose." }, { say: "sunny", text: "\"There. Better, yeah? That's the fix for everything. Domes included.\"" }, AFF("sunny", 1, "Stood in the water with her")] },
      { text: "\"Still raging about the fourth turn?\"", when: F("pla3_eberhart-sunny"), steps: [{ say: "rowan", text: "\"Still raging about the fourth turn?\"" }, { say: "sunny", text: "\"*Raging.*\" She grins. \"Afraid! Me! I've told the sea all about it. Rematch. He'll bow, and I'll win.\"" }, LEARN("sunny_x_rematch_eberhart")] },
      { text: "\"Did Eberhart say anything after the game?\"", when: NF("pla3_eberhart-sunny"), steps: [{ say: "rowan", text: "\"Did Eberhart say anything after the game?\"" }, { say: "sunny", text: "\"'Your second turn was honest. The fourth was afraid.'\" She grins. \"Nobody's ever told me I was afraid. I was *raging*. I'm getting him in a rematch. He'll bow, and I'll win.\"" }, LEARN("sunny_x_rematch_eberhart"), NOTE("sunny", "Lost her last placement to Eberhart and wants a rematch; he told her that her fourth turn \"was afraid\".")] },
      { text: "\"How did your hands do at the table?\"", steps: [{ say: "rowan", text: "\"How did your hands do at the table?\"" }, { say: "sunny", text: "\"Shook like a dog out of the sea, first game. So I shook my arms out under the table like an idiot. Properly. Worked a treat.\"" }, { say: "sunny", text: "\"Yours? Don't answer, I can see it. Do the arms. Next time, before you sit down. Nobody looks. And if they look, who cares, you'll be winning.\"" }, TELL("sunny", "rowan_x_hands_shake"), AFF("sunny", 1, "Talked about nerves with her")] },
      { text: "\"Lifeguard, though. So you're the fun one with the whistle.\"", steps: [{ say: "rowan", text: "\"Lifeguard, though. So you're the fun one with the whistle.\"" },
        { say: "sunny", text: "\"The fun one.\" The grin stays, but goes thinner. \"I do the fun bit so people are near me when it stops being fun. That's the actual job, Wildcard.\"" },
        LEARN("sunny_dislike_1"), AFF("sunny", -1, "Called her the fun one")] }] },
    ...CLOSE("sunny", "post_placement", { again: AGAIN1("sunny", "\"Still here. Still wet. Still undefeated by the sea.\"", "\"Arms out! Shake! Like that. Good. Now you look like an idiot too. Team.\"") })
  ]
});

scene("talk_sunny_evening1", {
  steps: [
    ...OPEN("sunny", "evening1", [
      { text: (s) => MT("sunny")(s) ? "In the cove behind the row Sunny is pulling her goggles on, and the sea has gone gold." : "In the cove behind the row a tall girl with a towel round her neck is pulling her goggles on, and the sea has gone gold." }]),
    { say: "sunny", text: "\"Six o'clock! This is where it happens.\" She snaps the strap. \"Five times across and back. Two hundred meters point to point, near enough.\"" },
    LEARN("sunny_x_evening_swim"),
    { when: F("sunny_invited_swim"), say: "sunny", text: "\"You came! Ha! In or out? No dramas either way.\"" },
    Object.assign({}, LEARN("sunny_habit"), { when: F("sunny_invited_swim") }),
    { say: "sunny", text: "\"Rare Hall eats at six-thirty. They say there's a man who brings the soup to your table. I'll be late and wet, so we'll find out what he's made of. You're Commons, aren't you? Mama's ringing for you any minute. Go hungry.\"" },
    { say: "sunny", text: "\"And tomorrow they put us all on the board. Quarter to eight. I'll have done my two k by then and had breakfast and probably a nap. You'll be fine. You'll be on it either way. That's the good bit about a board.\"" },
    { choice: [
      { text: "Swim one length with her.", steps: [{ text: "You swim one length. She swims three in the time it takes you, then circles back and swims the last ten meters beside you, matching your pace exactly." }, { say: "sunny", text: "\"Not bad! Your kick's lazy. I like you anyway. There, said it.\"" }, TELL("sunny", "rowan_x_lazy_kick"), AFF("sunny", 2, "Swam with her"), NOTE("sunny", "Swims five lengths of the Commons cove at six in the evening.")] },
      { text: "\"I'll count for you.\"", steps: [{ say: "rowan", text: "\"I'll count for you.\"" }, { say: "sunny", text: "\"Ha! Yes. Count out loud. If you lose count, I'm adding two.\"" }, { text: "You count out loud. She does five lengths in a straight hard line and comes out barely breathing." }, { say: "sunny", text: "\"Five! You didn't lose count once. Good counter. I'll keep you.\"" }, AFF("sunny", 1, "Counted her lengths"),
        { choice: [
          { text: "\"You'd make a great lifeguard. You're obviously just made for it.\"", steps: [{ say: "rowan", text: "\"You'd make a great lifeguard. You're obviously just made for it.\"" }, { say: "sunny", text: "\"I *am* a lifeguard.\" The grin stays. \"Swimmer first, though. People forget that bit.\"" }, LEARN("sunny_dislike_1"), AFF("sunny", -1, "Said I was made for lifeguarding")] },
          { text: "\"Five's a lot. Was that a warm-down?\"", steps: [{ say: "rowan", text: "\"Five's a lot. Was that a warm-down?\"" }, { say: "sunny", text: "\"That was a hello. Warm-down's tomorrow.\"" }] }] }] },
      { text: "\"Maybe. Or not. I don't know, what do you think? In? Out?\"", steps: [{ say: "rowan", text: "\"Maybe. Or not. I don't know, what do you think? In? Out?\"" },
        { say: "sunny", text: "\"Mate.\" She waits exactly two seconds. \"In or out's a one-word answer. I'll ask you again tomorrow.\"" },
        { text: "Then she is gone under the gold water, and does not look back to see which you chose." },
        LEARN("sunny_dislike_2"), AFF("sunny", -1, "Dithered")] },
      { text: "\"Why the sea and not the pool?\"", steps: [{ say: "rowan", text: "\"Why the sea and not the pool?\"" }, { say: "sunny", text: (s) => (KNOWS(s, "sunny_x_prefers_sea") ? "\"You know about the line on the bottom. Brilliant for training. But you never swim the same length twice out here.\"" : "\"The pool's got a line on the bottom. Brilliant for training. But the sea's got weather. You never swim the same length twice.\"") + " She pulls the goggles down. \"Six in the morning it's the pool. Six at night it's this. That's the deal I've made with the island.\"" }, LEARN("sunny_x_quiet_water", "sunny_2"), AFF("sunny", 1, "Asked about the sea"),
        { choice: [
          { text: "\"Same length twice. I'd like that, actually.\"", steps: [{ say: "rowan", text: "\"Same length twice. I'd like that, actually.\"" }, { say: "sunny", text: "\"Then you're a pool person. No shame. Somebody's got to be.\"" }] },
          { text: "\"Night swim, then? Out past the rocks, just us?\"", steps: [{ say: "rowan", text: "\"Night swim, then? Out past the rocks, just us?\"" }, { say: "sunny", text: "\"Past the rocks at night?\" The grin is gone in one go. \"No. Never past the rocks at night. Not with me, not with anybody.\"" }, { say: "sunny", text: "Softer: \"Ask me again in daylight.\"" }, LEARN("sunny_dislike_4"), AFF("sunny", -1, "Suggested the rocks at night")] }] }] }] },
    ...CLOSE("sunny", "evening1", { again: AGAIN1("sunny", "\"Four. Five. Done! Go on, you're Commons. They're ringing for you.\"", "\"Dripping! Starving! Off up the hill. Night, Wildcard!\"") })
  ]
});

scene("talk_sunny_day2", {
  steps: [
    ...OPEN("sunny", "day2"),
    { say: "sunny", text: "\"Lifeguard, day one of the job, officially! I've blown the whistle thirteen times. Nine at Hedda, who swims in the Commons lane by the drain like she's protesting it. She is protesting it.\"" },
    LEARN("sunny_1"),
    { say: "sunny", text: "\"And the board came up this morning. I'm in the Rare block, upper middle. Coach Delgado walked past and said, 'Engine, no race.' Rude. Correct, but rude.\"" },
    LEARN("sunny_x_engine_no_race"),
    { when: AFT(12), say: "sunny", text: "\"And a Tower boy with a rose asked me to dinner from the side of the pool. I laughed so hard I swallowed half the deep end.\" The grin. \"Said I'd think about it over forty lengths. Thirty-one in, I'm leaning yes.\"" },
    Object.assign({}, LEARN("sunny_3"), { when: AFT(12) }),
    { choice: [
      { text: "\"Race me sometime.\"", steps: [{ say: "rowan", text: "\"Race me sometime.\"" }, { say: "sunny", text: "\"Oh, you're on. Fifty meters. Loser buys breakfast.\" She sticks out a wet hand to shake. \"You'll lose. It'll be great.\"" }, LEARN("sunny_like_8"), AFF("sunny", 1, "Challenged her to a race"),
        { choice: [
          { text: "\"You must have won loads of medals back home.\"", steps: [{ say: "rowan", text: "\"You must have won loads of medals back home.\"" }, { say: "sunny", text: "\"Some.\" The grin, thinner. \"Second's a medal too. People forget that. I don't.\"" }, AFF("sunny", -1, "Asked about my medals")] },
          { text: "Shake the wet hand.", steps: [{ say: "sunny", text: "\"Deal. Breakfast's on you. I'm already hungry.\"" }] }] }] },
      { text: "\"What does she mean, no race?\"", steps: [{ say: "rowan", text: "\"What does she mean, no race?\"" }, { say: "sunny", text: "\"That I swim fast and play fast and don't plan.\" The grin stays, but it thins a little. \"She's not wrong. I want to be quick enough. I don't always know for what.\"" }, LEARN("sunny_x_engine_no_race", "sunny_want"), AFF("sunny", 1, "Asked what the coach meant"), NOTE("sunny", "Coach Delgado says she has \"an engine and no race\". Sunny admits she does not always know what she is being quick for.")] },
      { text: "\"When's the pool open?\"", steps: [{ say: "rowan", text: "\"When's the pool open?\"" }, { say: "sunny", text: "\"Seven till nine-thirty at night, every day, and I'm on the chair most of it. Lanes on the left for fast, right for everybody. Middle for Hedda.\"" },
        { choice: [
          { text: "\"Middle for Hedda. Noted.\"", steps: [{ say: "rowan", text: "\"Middle for Hedda. Noted.\"" }, { say: "sunny", text: "\"She swims like she's handing out leaflets. Steady. I love it.\"" }] },
          { text: "\"On the chair all day? Doesn't it get boring, just watching?\"", steps: [{ say: "rowan", text: "\"On the chair all day? Doesn't it get boring, just watching?\"" }, { say: "sunny", text: "\"Just watching.\" She says it to the water, not to you. \"That's the job. You watch, so nobody has to find out what happens when nobody does.\"" }, AFF("sunny", -1, "Called it just watching")] }] }] }] },
    ...CLOSE("sunny", "day2", { desc: true, lines: [{ w: DAY(2), t: "\"Whistle number twelve. That one was for you. You looked like you were about to dive.\"" }] })
  ]
});

// Ortsfassungen (99-talk-route.js): die Grundfassung oben gehört ans Becken (Rettungsschwimmerstuhl); in der Lobby nach Dienstschluss ein eigenes Gespräch
STORY.talkHome.sunny_day2 = ["pool"];
scene("talk_sunny_day2@rare_lobby", {
  steps: [
    ...OPEN("sunny", "day2@rare_lobby", [
      { text: (s) => MT("sunny")(s) ? "In the Rare Hall lobby, Sunny stands on the doormat in a hoodie, her wet hair dripping steadily onto it, a whistle still round her neck, grinning at nothing in particular." : "In the Rare Hall lobby, a tall, sun-browned girl stands on the doormat in a hoodie, her wet hair dripping steadily onto it, a whistle still round her neck, grinning at nothing in particular." }]),
    { say: "sunny", text: "\"Off the chair! First day on the job, done. Whistle count: twenty-three.\" She holds up more fingers than she has. \"Fourteen of them for Hedda. Hedda says she's going to frame the fourteenth.\"" },
    { say: "sunny", text: "\"My roommate came down to tell me I'm dripping on a mat that's in the house rules. I said the mat can file a complaint. She said it already has. Through her.\"" },
    { choice: [
      { text: "\"Bet you can't wait for a day off from the pool.\"", steps: [{ say: "rowan", text: "\"Bet you can't wait for a day off from the pool.\"" }, { say: "sunny", text: "\"A day off from the *pool*?\" As if you had suggested a day off from breathing. Then, kindly: \"Wildcard. The pool is the day off. Everything else is the job.\"" }, AFF("sunny", -1, "Talked about a day off from the pool")] },
      { text: "\"Don't you ever get cold?\"", steps: [{ say: "rowan", text: "\"Don't you ever get cold?\"" }, { say: "sunny", text: "\"Never. I'm basically a kettle.\" She shakes her head like a dog; a fine spray reaches the framed house rules. \"Oops. Don't tell the mat.\"" }, AFF("sunny", 1, "Asked if I get cold")] },
      { text: "\"Good first day on the job, lifeguard.\"", steps: [{ say: "rowan", text: "\"Good first day on the job, lifeguard.\"" }, { say: "sunny", text: "\"Yeah?\" The grin goes wide, and then, for a second, almost shy. \"Yeah. Nobody drowned. That's the whole job, and it's a good one.\"" },
        AFF("sunny", 2, "Said I did a good first day"), NOTE("sunny", "Counted twenty-three whistles on her first day as lifeguard, fourteen of them for Hedda.")] }] },
    ...CLOSE("sunny", "day2@rare_lobby", { lines: ["\"Whistle twenty-four.\" A soft toot, just for you. \"Night, Wildcard. Swim tomorrow.\""] })
  ]
});

scene("talk_sunny_classes", {
  steps: [
    ...OPEN("sunny", "classes"),
    // Table Practicum: Tag 3 eine ganze schlichte Partie mit Ansage, Tag 5 stille Minute, Mischen und Abheben (46f-classes.js)
    { when: D3, say: "sunny", text: "\"Table Practicum! One whole game, out loud, with Coach Delgado looking at your *hands* the entire time! I was done in six minutes. She said, 'Again. This time, be there when it ends.'\"" },
    { when: NOT(D3), say: "sunny", text: "\"Table Practicum! A whole minute of sitting still, and then the rest of the hour on how to *cut a deck*. Eberhart nearly cried with joy. I nearly cried too, the other way.\"" },
    { when: D3, say: "sunny", text: (s) => "\"" + CAP(ASH(s)) + " is fun, by the way. He's a lot of fun. He's also a lot.\" She laughs. \"Dinner's Saturday. I'm giving it the week.\"" },
    { when: D5, say: "sunny", text: (s) => "\"" + CAP(ASH(s)) + " is still fun. He's started talking about himself in three acts, though. I keep waiting for the interval.\"" },
    LEARN("sunny_3"),
    { when: D3, say: "sunny", text: "\"And tomorrow's Professor Santángel! He calls on people by ladder rank, the upper-years say. I'm going to answer before he's finished the question. That's the whole plan.\"" },
    { when: NOT(D3), say: "sunny", text: "\"And Professor Santángel calls on people by ladder rank. He got to me sixth, and I answered before he'd finished the question.\" A shrug. \"I was right, though. He said, 'Correct, and early.' I'm taking that as a love letter.\"" },
    Object.assign({}, LEARN("sunny_x_correct_early"), { when: NOT(D3) }),
    { when: D3, say: "sunny", text: "\"Club Fair this afternoon! The swim squad's bringing the lifeguard chair up from the pool. I'm going to stand on it. That's not allowed. I asked. Nobody said no fast enough.\"" },
    { when: D5, say: "sunny", text: "\"And tonight there's a fire on your beach! I'm swimming at six and coming straight out of the sea into the party. Steaming. That's the plan.\"" },
    { choice: [
      { text: "\"Correct and early sounds like you.\"", when: NOT(D3), steps: [{ say: "rowan", text: "\"Correct and early sounds like you.\"" }, { say: "sunny", text: "\"Doesn't it? Put it on a T-shirt.\" Then, more honestly: \"I'd like to be correct and on time, just once. You know?\"" }, LEARN("sunny_x_correct_early"), AFF("sunny", 1, "Saw her clearly")] },
      { text: "\"Did you learn anything in Practicum?\"", steps: [{ say: "rowan", text: "\"Did you learn anything in Practicum?\"" }, { say: "sunny", text: "\"Where your hands go. Flat on the table, where people can see them.\" She looks at her own hands, then grins. \"Lifeguards know that already. You keep your hands where the swimmer can see them.\"" }, LEARN("sunny_x_hands_visible"), AFF("sunny", 1, "Asked what she had learned"), NOTE("sunny", "Finds Table Practicum far too slow, but liked the part about keeping your hands where people can see them."),
        { choice: [
          { text: "\"You make it all sound like a game. Do you take anything seriously?\"", steps: [{ say: "rowan", text: "\"You make it all sound like a game. Do you take anything seriously?\"" }, { say: "sunny", text: "\"Loads.\" The grin doesn't move, but something under it does. \"I just don't make a face about it. Doesn't mean it's not there.\"" }, AFF("sunny", -1, "Asked if I take anything seriously")] },
          { text: "\"Hands where people can see them. Good rule.\"", steps: [{ say: "rowan", text: "\"Hands where people can see them. Good rule.\"" }, { say: "sunny", text: "\"Best rule. Works in the water too.\"" }] }] }] }] },
    ...CLOSE("sunny", "classes", { desc: true, lines: ["\"Hands flat. Where you can see them. See?\" She waves both."] })
  ]
});

scene("talk_sunny_club_fair", {
  steps: [
    ...OPEN("sunny", "club_fair", [
      { when: FAIR, text: (s) => MT("sunny")(s) ? "The swim squad's stall is a lifeguard's chair carried up from the pool, with Sunny standing on the seat of it, shouting." : "The swim squad's stall is a lifeguard's chair carried up from the pool, with a tall girl with a towel round her neck standing on the seat of it, shouting." }]),
    { when: FAIR, say: "sunny", text: "\"*SWIM SQUAD!* Early mornings, cold water, big breakfasts! Hey, Wildcard! Nice shoulders, sign here. That's a compliment and a recruitment strategy!\"" },
    { when: NOT(FAIR), say: "sunny", text: "\"Swim squad's got fourteen new names! Twelve because I stood on the chair. Two because they actually wanted to. Those are the ones I'm keeping an eye on.\"" },
    LEARN("sunny_x_swim_squad", "sunny_like_6"),
    { say: "sunny", text: "\"Noor's at the Judge Circle table looking like she's timing the whole fair. I've told everybody who signed for me to go and sign for her too. That's teamwork. That's roommates.\"" },
    LEARN("noor_x_rooms_with_sunny", "noor_x_judge_circle"),
    { choice: [
      { text: "Sign the swim squad's sheet.", when: NF("talk_sunny_squad"), steps: [{ say: "sunny", text: "\"*YES!* Wednesday afternoons, the pool. And six in the morning if you're mad. Bring a towel and no dramas.\" She draws a star next to your name. \"That's for not dithering.\"" }, LEARN("sunny_dislike_2"), AFF("sunny", 2, "Signed up without dithering"), { flag: "talk_sunny_squad" }] },
      { text: "\"I'll come and watch Baylee try to swim. That'll be a laugh.\"", when: OR(KN("baylee_5"), F("baylee_cant_swim")), steps: [{ say: "rowan", text: "\"I'll come and watch Baylee try to swim. That'll be a laugh.\"" },
        { text: "The grin goes off like a light." },
        { say: "sunny", text: "\"No, it won't.\" Short and calm. \"Nobody laughs at anybody in my water. Not once. Not you either.\"" },
        LEARN("sunny_dislike_3"), AFF("sunny", -2, "Wanted to laugh at a beginner")] },
      { text: "\"I can't swim fast enough for a squad.\"", steps: [{ say: "rowan", text: "\"I can't swim fast enough for a squad.\"" }, TELL("sunny", "rowan_x_lazy_kick"), { say: "sunny", text: "\"Mate, that's the point of a squad.\" She jumps down. \"You try something you're bad at, in front of people. That's my favorite kind of person.\"" }, LEARN("sunny_like_4"), AFF("sunny", 1, "Admitted he was slow")] }] },
    ...CLOSE("sunny", "club_fair", { desc: true, lines: ["\"Wednesday, the pool! I'm saying it to everybody. I've said it nineteen times.\""] })
  ]
});

scene("talk_sunny_bonfire", {
  steps: [
    ...OPEN("sunny", "bonfire", [
      { when: D5, text: (s) => MT("sunny")(s) ? "Sunny arrives at the fire straight out of the sea, dripping, towel round her neck, and stands so close to the flames that she steams." : "A tall, sun-browned girl arrives at the fire straight out of the sea, dripping, towel round her neck, and stands so close to the flames that she steams." }]),
    { when: D5, say: "sunny", text: "\"Night swim's done, the fire's lit, there's corn! Best day of the week, and it's only Friday!\"" },
    { when: D5, say: "sunny", text: "\"And Noor's here! Look at her, at the edge, on a jacket, with a face like she's timing us. I said I'd carry her. She came on her own feet. That's a gold medal. That's going on the table.\"" },
    Object.assign({}, LEARN("sunny_x_medal_table"), { when: D5 }),
    { when: D6, say: "sunny", text: "\"Last night! Did you see Noor? Two hours! *TWO!* I've put it on the table with a gold star, and she's lodged an appeal.\" She laughs mid-sentence. \"There's no court of appeal. I've checked. She checked first.\"" },
    Object.assign({}, LEARN("sunny_x_medal_table", "noor_x_bonfire_two_hours", "noor_x_sunny_appeals"), { when: D6 }),
    Object.assign({}, TELL("sunny", "noor_x_bonfire_two_hours"), { when: D6 }),
    { when: D6, say: "sunny", text: "\"Today: the chair till six, then the six o'clock cart to the Night Market. Last one back's nine-thirty. I'll be on it, smelling of chlorine and dough.\"" },
    { choice: [
      { text: "\"What table?\"", steps: [{ say: "rowan", text: "\"What table?\"" }, { say: "sunny", text: "\"My medal table of Noor bending rules. Very rare event. Three entries in five days, and the fire's the big one.\" She lowers her voice, which for Sunny is still loud. \"Don't tell her I'm proud of her. She'll make a ruling about it.\"" }, LEARN("sunny_x_medal_table"), NOTE("sunny", "Keeps a medal table of Noor's rare moments of rule-bending. The bonfire is \"the big one\".")] },
      { text: "\"Sit down before you set your towel on fire.\"", when: D5, steps: [{ say: "rowan", text: "\"Sit down before you set your towel on fire.\"" }, { say: "sunny", text: "\"Ha! It's wet, it's fine. That's literally the job.\" She sits anyway, close, shoulder to shoulder. \"Hi.\"" }, AFF("sunny", 1, "Got her to sit down")] }] },
    ...CLOSE("sunny", "bonfire", { desc: true, lines: [{ w: D5, t: "\"Still steaming. Still happy. Corn?\"" }] })
  ]
});

scene("talk_sunny_town", {
  steps: [
    ...OPEN("sunny", "town", [
      { when: NM, text: (s) => MT("sunny")(s) ? "At the Night Market Sunny is working her way through a piece of fried dough shaped like the island, starting with the volcano." : "At the Night Market a tall girl with a towel round her neck is working her way through a piece of fried dough shaped like the island, starting with the volcano." }]),
    { when: NM, say: "sunny", text: "\"Off shift at six, the six o'clock cart, dough. Best possible order of events.\" She holds it up. \"You can eat the volcano. I'm eating the volcano.\"" },
    { when: NM, say: "sunny", text: "\"Bought one for Noor too. She'll say it isn't regulation. Then she'll eat it standing up, so it doesn't count.\"" },
    { when: OR(D6, D7), say: "sunny", text: (s) => "\"And I ended it with " + ASH(s) + (s.day === 7 ? " yesterday morning" : " this morning") + ". Mid-swim. Five days, all fun, then all foreground.\" A shrug that sends water everywhere. \"No dramas. He took it like a champion. He took it like a man reading his own review.\"" },
    Object.assign({}, LEARN("sunny_3"), { when: OR(D6, D7) }),
    { when: AND(D6, BEF(18)), say: "sunny", text: "\"My shift's till six today and somebody's got to watch the deep end. Then I'm getting the cart down to the Night Market. You going? Go. Eat the volcano.\"" },
    Object.assign({}, LEARN("sunny_1"), { when: AND(D6, BEF(18)) }),
    { when: D7, say: "sunny", text: "\"And this afternoon I'm in the high chair at Driftwood Cove, two till five. Volleyball at two-thirty, surfing at quarter past three. Come and get whistled at.\"" },
    { choice: [
      { text: "\"Race you to the end of the market.\"", when: NM, steps: [{ say: "rowan", text: "\"Race you to the end of the market.\"" }, { say: "sunny", text: "\"In a crowd? With dough?\" She is already gone. \"*GO!*\"" }, { text: "She wins, obviously, by a length and a half, apologizes to nobody, and offers you the last of the volcano." }, LEARN("sunny_like_8"), AFF("sunny", 2, "Raced her"),
        { choice: [
          { text: "\"Careful next time! You nearly knocked over that kid with the balloon.\"", steps: [{ say: "rowan", text: "\"Careful next time! You nearly knocked over that kid with the balloon.\"" }, { say: "sunny", text: "\"I didn't —\" She looks back down the street, quickly, counting heads. \"...No. I didn't. But fair.\"" }, { text: "The grin comes back, a little slower than it went." }, AFF("sunny", -1, "Said I nearly knocked a kid over")] },
          { text: "Take the volcano.", steps: [{ say: "sunny", text: "\"Winner's tax. You'll get used to it.\"" }] }] }] },
      { text: "\"Best place in town?\"", steps: [{ say: "rowan", text: "\"Best place in town?\"" }, { say: "sunny", text: "\"The quay at night. Black and flat and huge. You can hear the sea, but you can't see it.\" The grin. \"Second best: the dough stall. It's close.\"" }, { say: "sunny", text: "Quieter, briefly: \"I like knowing exactly where it is. The sea. Even at night. Can't help it.\"" }, LEARN("sunny_x_knows_where_sea"), NOTE("sunny", "Likes to know exactly where the sea is, even at night: \"Can't help it.\""),
        { choice: [
          { text: "\"Show me the quay later.\"", when: NM, steps: [{ say: "rowan", text: "\"Show me the quay later.\"" }, { say: "sunny", text: "\"After the dough. Everything's after the dough.\"" }] },
          { text: "\"You can relax, you know. The sea's not going anywhere.\"", steps: [{ say: "rowan", text: "\"You can relax, you know. The sea's not going anywhere.\"" }, { say: "sunny", text: "\"No. It's not.\" A small laugh that isn't one. \"That's not the bit I worry about.\"" }, AFF("sunny", -1, "Told me to relax about the sea")] }] }] }] },
    ...CLOSE("sunny", "town", { desc: true, lines: [{ w: NM, t: "\"Volcano: eaten. Island: mostly eaten. The harbor bit was stale.\"" }] })
  ]
});

scene("talk_sunny_beach", {
  steps: [
    ...OPEN("sunny", "beach", [
      { text: (s) => MT("sunny")(s) ? "High in the lifeguard's chair at Driftwood Cove Sunny sits with the whistle in her teeth and her sunglasses pushed up, watching the whole cove at once." : "High in the lifeguard's chair at Driftwood Cove a tall girl with a towel round her neck sits with the whistle in her teeth and her sunglasses pushed up, watching the whole cove at once." }]),
    LEARN("sunny_x_beach_lifeguard"),
    { say: "sunny", text: "\"On duty two till five. Nobody drowns on my watch. Baylee's in up to his shins and holding his breath, bless him. I'm counting it as swimming.\"" },
    LEARN("baylee_5"),
    { say: "sunny", text: "\"Whistle count: fourteen. Six for Nathan, who cannonballed onto a second-year's playmat. Five for Teobalt, on dry land, to keep him honest. Three for you, if you keep looking at the water like that. Noor's don't count. Those are hellos.\"" },
    { choice: [
      { text: "\"Come down for five minutes. I'll watch the water.\"", steps: [{ say: "rowan", text: "\"Come down for five minutes. I'll watch the water.\"" }, { say: "sunny", text: "\"No. Not on shift.\" Short, calm, entirely practical. \"Nobody watches the water but me.\" Then the grin comes back. \"Ask me at five past five. I'll say yes so fast.\"" }, LEARN("sunny_x_never_leaves_post"), AFF("sunny", 1, "Respected her shift"), NOTE("sunny", "Will not leave the lifeguard's chair on shift, not even for five minutes: \"Nobody watches the water but me.\"")] },
      { text: "\"Nobody's drowning, Sunny. You could relax for once.\"", steps: [{ say: "rowan", text: "\"Nobody's drowning, Sunny. You could relax for once.\"" },
        { say: "sunny", text: "\"Nobody's drowning because I'm not relaxing.\" She doesn't look down at you. Her eyes stay on the water, the whole time." },
        AFF("sunny", -1, "Told her to relax on duty")] },
      { text: "\"You look happy up there.\"", steps: [{ say: "rowan", text: "\"You look happy up there.\"" }, { say: "sunny", text: "\"I am! Best seat on the island. I can see everybody.\" A beat. \"If I can see everybody, everybody's fine. That's the whole trick.\"" }, AFF("sunny", 1, "Noticed she was happy")] }] },
    ...CLOSE("sunny", "beach", { desc: true, lines: [{ w: COVE("sunny"), t: "\"Fifteen. That one was a happy one. Still counting.\"" }] })
  ]
});

scene("talk_sunny_week2", {
  steps: [
    ...OPEN("sunny", "week2"),
    // Aufbau der späten Route (42c-sunny-route.js): ab Friend hält sie Abstand, den sie sonst nie hält
    { when: BONDV("sunny", 2), text: "She stops a whole meter short of you, for once, and does not seem to notice she has." },
    { when: D8, say: "sunny", text: "\"Printed sheet's up! Two seconds, found my line, shut it again. I play fast, I lose fast, I win faster. Coach says I've found a race. She didn't say which. I'm taking it.\"" },
    Object.assign({}, LEARN("sunny_x_engine_no_race"), { when: D8 }),
    { when: (s) => s.day > 8, say: "sunny", text: "\"Board's been kind this week. Up a bit, down a bit, up again. Fast games. Coach watched one and said 'better'. One word! From her that's a parade.\"" },
    { when: D8, say: "sunny", text: "\"And tomorrow I start teaching Baylee to swim. Six foot seven and scared of the shallow end. I'm going to be so patient. I've been practicing patience on Noor.\"" },
    { when: (s) => s.day > 8, say: "sunny", text: "\"And Baylee's having lessons! Six foot seven and scared of the shallow end, and today he put his face in. His whole face! I cheered so loud Hedda complained.\"" },
    LEARN("sunny_5", "baylee_5"),
    { choice: [
      { text: "\"Teach me too.\"", steps: [{ say: "rowan", text: "\"Teach me too.\"" }, { say: "sunny", text: "\"Six a.m. Pool. Bring nothing but nerve.\" A wet high five. \"You'll love it. You'll hate it first.\"" }, AFF("sunny", 1, "Asked to learn from her")] },
      { text: "\"You're good with beginners.\"", steps: [{ say: "rowan", text: "\"You're good with beginners.\"" }, { say: "sunny", text: "\"Beginners are the best ones! They're scared and they come anyway.\" The grin. \"That's the bravest thing there is. Everybody else is just showing off.\"" }, LEARN("sunny_5"), AFF("sunny", 1, "Praised her teaching"), NOTE("sunny", "Is teaching Baylee to swim, and thinks beginners who are scared and come anyway are \"the bravest thing there is\".")] },
      { text: "\"How's Noor?\"", steps: [{ say: "rowan", text: "\"How's Noor?\"" }, { say: "sunny", text: "\"Ruling on things! She ruled my alarm clock 'excessive'. I appealed. There's still no court of appeal. I've started writing to it anyway. Dear Whoever.\"" },
        { choice: [
          { text: "\"What did you write?\"", steps: [{ say: "rowan", text: "\"What did you write?\"" }, { say: "sunny", text: "\"'Dear Whoever, six is not excessive. It's morning.' No reply yet.\"" }] },
          { text: "\"Maybe she's right. Six is pretty extreme.\"", steps: [{ say: "rowan", text: "\"Maybe she's right. Six is pretty extreme.\"" }, { say: "sunny", text: "\"Traitor.\" Cheerful, mostly. \"Six is when the water's flat. Nobody ever asks why. They just say early.\"" }, AFF("sunny", -1, "Took Noor's side")] }] }] }] },
    ...CLOSE("sunny", "week2", { desc: true, lines: ["\"Six a.m.! I'll know if you're late!\""] })
  ]
});

// ───────── Pippa ─────────
MEETS.pippa = [
  { say: "pippa", alias: AL.pippa, text: "\"Don't move — okay. Sorry. Got you.\" The camera comes down from one freckled eye. \"You're Vance. Pippa Lund. I'm the photographer; nobody asked me to be. It's film, so you'll see it in a week.\"" },
  LEARN("pippa_habit", "pippa_4"),
  PHOTO("g3_meet_pippa", "Rowan, the moment before he and Pippa spoke for the first time", { who: ["rowan"] }),
  MET("pippa", FULL.pippa)
];
DESC.pippa = "A freckled girl in a yellow bow tie, an old film camera round her neck on a strap mended twice, lowers it just far enough to see you with both eyes.";
POOL.pippa = [
  { w: HASE("pippa"), t: (s) => { const e = NEXTE(s, "pippa"); return "\"Ooh — " + e.what + ", " + e.when + ", " + e.where + ". I'm bringing two rolls. Come and be in the background. You're very good at background. That's a compliment.\""; } },
  { w: AND(AMB("georgie", "quad"), MT("georgie")), t: "\"Georgie's on the Quad, by the fountain, beating somebody very politely. If you go past, don't watch too hard. She stops when people watch.\"" },
  { w: AND(AMB("victoria", "lobby"), MT("victoria")), t: "\"Victoria's in the Rare Hall lobby until two, on the bench by the window. It's on today's card. She likes it when people come by at the time on the card.\"" },
  { w: AND(AFT(16), BEF(18)), t: "\"Golden hour's coming. About six. Everything goes warm and forgiving. Stand anywhere near the west side of anything and you'll look like somebody's memory.\"" },
  { w: NOON, t: "\"Midday light's the worst. Flat, everywhere at once, no shadows to hide in. I take pictures of hands at midday. Hands don't mind.\"" },
  { w: AND(FROM(8), NF("pippa_own_darkroom")), t: "\"The darkroom's booked by second-years most nights. I've got rolls in a shoebox under the bed waiting their turn. They're very patient. I'm not.\"" },
  // eigene Dunkelkammer im alten Zählerraum (pippa_meter_room, 55i-inya-pippa.js)
  { w: F("pippa_own_darkroom"), t: "\"The new room works! Two rolls last night and nobody knocked. The tap only does the brown thing on Mondays now. I think it misses Mr. Grieve.\"" },
  { w: FROM(3), t: (s) => "\"Saw you on the board this morning! Well. Your name. " + (RW(s) ? "It's up in the bit where people stop and point." : "It's in the bit where people are still deciding.") + " That's a better picture than it sounds.\"" },
  { w: NOT(PIPPA_VIS), t: "\"Rowan! Don't — oh, you've moved. Everybody moves when I say it. I should start saying 'carry on'.\"" },
  // Der Visitor in Pippa (Bibel plot.HOSTS.pippa, Punkt 4): „don't move“ nur noch zu Rowan und ernst gemeint; die Kamera bleibt unten (O-351)
  { w: PIPPA_VIS, t: "\"Hang on — don't move.\" She doesn't lift the camera. She just looks, for rather a long time, and you find you haven't moved." }
];

scene("talk_pippa_post_placement", {
  steps: [
    ...OPEN("pippa", "post_placement", [
      { text: (s) => MT("pippa")(s) ? "On a low wall on the path below the Great Arena, just out of sight of the domes, Pippa sits with her camera in her lap, looking back toward the lawn where the Tower first-years are still standing about with their cards." : "On a low wall on the path below the Great Arena, just out of sight of the domes, a freckled girl in a yellow bow tie sits with her camera in her lap, looking back toward the lawn where the Tower first-years are still standing about with their cards." }]),
    { say: "pippa", text: "\"Rowan! It's all right, you can move; the light's gone flat anyway.\" The camera comes down without a click. \"I'm waiting for Georgie. She's still on the lawn with the Tower lot. I said I'd walk her up for supper.\"" },
    LEARN("pippa_2"),
    { say: "pippa", text: "\"One and two, mine. I beat Victoria first, which was awful, because she's my roommate and she said 'well done' as if she meant it. She did mean it. That was the awful part.\"" },
    LEARN("pippa_x_placement_r1", "pippa_x_rooms_with_victoria"),
    { say: "pippa", text: (s) => "\"Then " + NM_(s, "nathan", "a big loud Commons boy") + " beat me. He shouted every card he played. A girl at the next table started a petition about it before he'd finished. He signed it.\"" },
    LEARN("pippa_x_placement_r2", "hedda_x_petition_nathan"),
    { say: "pippa", text: (s) => "\"And I lost the last to " + ((PL_GAME(s, "pippa", 3) || {}).opp === "jessica" ? NM_(s, "jessica", "a Tower girl in green") : NM_(s, "noor", "a girl with a rulebook")) + ". They made me give my camera to the registrar for the whole game.\" A long, tragic breath. \"Twenty minutes. I could see it across the dome. It was being so brave.\"" },
    LEARN("pippa_x_placement", "pippa_x_without_camera"),
    Object.assign({}, LEARN("noor_x_placement"), { when: (s) => (PL_GAME(s, "pippa", 3) || {}).opp !== "jessica" }),
    { when: RW, say: "pippa", text: (s) => "\"And you went " + P(s).rec + "! I didn't see it. I was at my own table, saying goodbye to my camera. I'm still cross. I'd have got your hands.\"" },
    { when: RL, say: "pippa", text: (s) => "\"And you went " + P(s).rec + ". I'm sorry. I didn't see it; I was saying goodbye to my camera.\" Kindly: \"First table with people round it. Nobody's first table is their best. That's what second tables are for.\"" },
    TELL("pippa", "rowan_x_placement_record"),
    { when: AND(F("pippa_owes_portrait"), NF("pippa_photographed"), NF("tod_pippa_photo")), say: "pippa", text: "\"And you still owe me a go. With my camera. I haven't forgotten. I'm only being very patient about it.\"" },
    { choice: [
      { text: "\"How did Georgie do?\"", when: NOT(KN("georgie_x_placement")), steps: [{ say: "rowan", text: "\"How did Georgie do?\"" }, { say: "pippa", text: "\"Three and oh, and she said sorry to every one of them.\" She glows like a parent at a prize-giving. \"She made me promise not to watch. Jessica sent me a note. It just said: '3–0. Sorry, sorry, sorry.'\"" }, LEARN("georgie_x_placement", "georgie_habit", "pippa_2"), AFF("pippa", 1, "Asked about Georgie"), NOTE("pippa", "Waited below the domes to walk Georgie up after her placements. Heard about Georgie's three and oh in a note from Jessica.")] },
      { text: "\"Georgie won all three, didn't she?\"", when: KN("georgie_x_placement"), steps: [{ say: "rowan", text: "\"Georgie won all three, didn't she?\"" }, { say: "pippa", text: "\"Three and oh, and she said sorry to every one of them.\" She glows like a parent at a prize-giving. \"She made me promise not to watch. Jessica sent me a note. It just said: '3–0. Sorry, sorry, sorry.'\"" }, LEARN("georgie_x_placement", "georgie_habit", "pippa_2"), AFF("pippa", 1, "Asked about Georgie"), NOTE("pippa", "Waited below the domes to walk Georgie up after her placements. Heard about Georgie's three and oh in a note from Jessica.")] },
      { text: "\"Take a picture while you wait.\"", steps: [{ say: "rowan", text: "\"Take a picture while you wait.\"" }, { say: "pippa", text: "\"Of what? Oh —\" She swings the camera round, squints, and catches the long shadow of the arena lying across the empty path. \"That. Thank you. I'd been sitting in it.\"" }, PHOTO("g3_arena_shadow", "The Great Arena's long afternoon shadow across an empty path", { who: [] }), AFF("pippa", 1, "Showed her a picture")] },
      { text: "\"What's Rare Hall like?\"", steps: [{ say: "rowan", text: "\"What's Rare Hall like?\"" }, { when: NOT(KN("pippa_x_north_window")), say: "pippa", text: "\"Carpets. A porter who calls you 'miss' like a door closing. And my window faces north!\" She hugs the camera. \"North light is the kindest. Somebody gave me a north window, on purpose or by accident, and I'm deciding it was on purpose.\"" },
        { when: KN("pippa_x_north_window"), say: "pippa", text: "\"Carpets. A porter who calls you 'miss' like a door closing. And you know about my window.\" She hugs the camera. \"I've been back to look at it twice. It's still north.\"" },
        { say: "pippa", text: "\"Victoria's already put her ribbons in a row by color. I've put my film in a row by nothing. We've agreed the middle of the room is neutral ground. Nobody's film goes there, and nobody's ribbons.\"" }, LEARN("pippa_x_north_window", "victoria_9")] },
      { text: "\"Here. Give me the camera. You're in the light now.\"", when: AND(F("pippa_owes_portrait"), NF("pippa_photographed"), NF("tod_pippa_photo")), steps: [{ say: "rowan", text: "\"Here. Give me the camera. You're in the light now.\"" }, { say: "pippa", text: "\"Now? It's flat. The light's flat, I said —\" She hands it over anyway, then doesn't know what to do with her hands. \"Don't — just — the button's on the top. Don't cut my head off.\"" },
        { text: "You frame her on the wall with the arena behind, her hands in her lap, caught between laughing and telling you to stop. The shutter is louder than you expected. She flinches, then grins." },
        { say: "pippa", text: "\"...There. That's one of me on the roll. The first one. I'll find out in a week whether I like it.\" Very quietly: \"Thank you.\"" }, { flag: "pippa_photographed" }, PHOTO("g3_rowan_takes_pippa", "Pippa on a low wall below the Great Arena, photographed by Rowan with her own camera", { who: ["pippa"] }), LEARN("pippa_like_2", "pippa_3"), AFF("pippa", 3, "Took her picture with her own camera")] },
      { text: "\"You're the photo girl, right?\"", steps: [{ say: "rowan", text: "\"You're the photo girl, right?\"" },
        { say: "pippa", text: "\"Pippa.\" Bright, and quick, with the joke already loaded: \"The photo girl's the camera. I'm the one holding it.\"" },
        { text: "The joke lands a beat late, even for her." },
        LEARN("pippa_dislike_4"), AFF("pippa", -1, "Called her the photo girl")] }] },
    ...CLOSE("pippa", "post_placement", { again: AGAIN1("pippa", "\"Still waiting. She'll come out when she's ready. I've known her since this morning, and I'm already good at the waiting part.\"", "\"There she is — no. That's a hat. Still waiting.\"") })
  ]
});

scene("talk_pippa_evening1", {
  steps: [
    ...OPEN("pippa", "evening1", [
      { text: (s) => MT("pippa")(s) ? "On the steps of Rare Hall Pippa sits with a small card on her knee and a pen between her teeth. Beside her, very straight, Victoria watches the card being written as if it were a letter from far away." : "On the steps of Rare Hall a freckled girl with a camera sits with a small card on her knee and a pen between her teeth. Beside her, very straight, Victoria watches the card being written as if it were a letter from far away." }]),
    { say: "pippa", text: "\"Tomorrow's card. 'P. writes tomorrow's tonight': that's the deal.\" She writes, then reads it out. \"Seven: breakfast, I'll come. Seven forty-five: the board. Nine: Orientation, end of a row.\"" },
    LEARN("victoria_5", "pippa_x_rooms_with_victoria"),
    { say: "pippa", text: "\"Victoria asked for 'the end of a row' herself. I wrote it in capitals.\" A sideways look, very fond. \"She chose something. She says it's the first thing on any card she's ever chosen herself.\"" },
    LEARN("victoria_x_chose_end_of_row"),
    TELL("pippa", "victoria_x_chose_end_of_row"),
    { say: "pippa", text: "\"Georgie's tucked up in the Tower. She said supper was a seven. That's high for a Monday. She ate all of it; I checked. Don't tell her I checked.\"" },
    LEARN("pippa_2"),
    { say: "pippa", text: "\"Four rolls today. Four! The ferry, the Quad, the roll call, and the domes from outside. And not one of them developed. A whole day sitting in a bag in the dark, waiting to find out what it was.\"" },
    LEARN("pippa_x_develops_film"),
    { when: SUPPED, say: "pippa", text: "\"You had supper with the Commons. Was it nice? Did somebody say something so funny that nobody could swallow? I'd have loved to see it, and I couldn't have taken it. You don't photograph people eating. That's a rule. I made it, but it's a rule.\"" },
    { choice: [
      { text: "\"What does your card say for tomorrow?\"", steps: [{ say: "rowan", text: "\"What does your card say for tomorrow?\"" }, { say: "pippa", text: "\"I don't do one. I just follow hers.\" She laughs, and then stops. \"...Huh. That's a strange thing to hear myself say.\"" }, LEARN("pippa_x_no_card_of_her_own"), AFF("pippa", 2, "Asked about her own card"), NOTE("pippa", "Writes Victoria's day on a card every night and keeps none for herself: \"I just follow hers.\"")] },
      { text: "\"Can I hear what tomorrow's got?\"", steps: [{ say: "rowan", text: "\"Can I hear what tomorrow's got?\"" }, { say: "pippa", text: "\"Ask her. It's hers.\"" }, { show: "victoria" }, { text: "Victoria inclines her head: you may. You read the card aloud. When you reach END OF A ROW she nods once, as if a bargain had been kept." }, { flag: "talk_victoria_card" }, AFF("pippa", 1, "Asked Victoria rather than about her"), AFF("victoria", 1, "Asked before reading her card")] },
      { text: "\"Any of your friends single? You could introduce me.\"", steps: [{ say: "rowan", text: "\"Any of your friends single? You could introduce me.\"" },
        { say: "pippa", text: "\"Oh!\" Bright, at once. \"Ask them yourself. People can mostly talk.\"" },
        { say: "pippa", text: "Then, a little too lightly, looking at the card instead of you: \"I'm not a door, Rowan. People keep trying to use me as one.\"" },
        LEARN("pippa_dislike_1"), AFF("pippa", -2, "Asked her to introduce a friend")] },
      { text: "\"Which picture today are you hoping for?\"", steps: [{ say: "rowan", text: "\"Which picture today are you hoping for?\"" }, { when: NOT(KN("pippa_x_true_photo")), say: "pippa", text: "\"Every roll, I hope for one. One where somebody looks exactly like themselves. Not posing, not hiding. Just them, for a sixtieth of a second.\"" }, { when: KN("pippa_x_true_photo"), say: "pippa", text: "\"The one I told you about. Somebody looking exactly like themselves, for a sixtieth of a second.\"" }, { say: "pippa", text: "\"Today I think it's Georgie on the ferry rope, holding her box. But I won't know for a week. That's the best and worst thing about film.\"" }, LEARN("pippa_x_true_photo"), AFF("pippa", 1, "Asked about her photographs")] }] },
    ...CLOSE("pippa", "evening1", { again: AGAIN1("pippa", "\"Card's done. Tomorrow's written. Mine, never, as usual.\" Brightly: \"Night, Rowan!\"", "\"Quarter to eight, the board. I'm going to get everybody's faces turning up at once. Like sunflowers. You'll see.\"") })
  ]
});

scene("talk_pippa_day2", {
  steps: [
    ...OPEN("pippa", "day2"),
    { say: "pippa", text: "\"The board! I got the whole clatter in one frame. Everybody's faces turning up at once, like sunflowers.\"" },
    PHOTO("g3_board_faces", "The first-years' faces turning up at the ladder board at 7:45, all at once", { who: [], off: true }),
    { when: AFT(9), say: "pippa", text: "\"And Victoria sat at the end of a row through Orientation, exactly as it said on the card. Nearly two hours. She didn't move once. I moved about four hundred times.\"" },
    Object.assign({}, LEARN("victoria_x_chose_end_of_row"), { when: AFT(9) }),
    { say: "pippa", text: "\"Georgie's on the board at a hundred and seven. The top of the first years! She asked me not to say. I'm not saying. I'm just walking round with my face doing this.\"" },
    LEARN("georgie_x_placement"),
    { choice: [
      { text: "Strike a pose for her camera.", steps: [{ text: "You put a hand on your hip and give the camera your best profile." },
        { text: "The camera stays exactly where it is, round her neck." },
  { say: "pippa", text: "\"Oh, don't.\" She's laughing, but she doesn't lift it. \"Posed is a picture of what you think you look like. I want the other one.\"" },
        LEARN("pippa_dislike_2"), AFF("pippa", -1, "Posed for her")] },
      { text: "Frame her with your hands. \"Hold that face.\"", steps: [{ say: "pippa", text: "\"What? Oh — no —\" She goes scarlet and laughs and covers her face. \"That's not *fair*. You haven't even got a camera. That's the worst kind.\"" }, LEARN("pippa_like_2"), AFF("pippa", 2, "Framed her, for once")] },
      { text: "\"Did you get one of me at the board?\"", steps: [{ say: "rowan", text: "\"Did you get one of me at the board?\"" }, { say: "pippa", text: "\"The back of your head. A very honest back of a head.\" She considers. \"You stood still longer than anybody. You were reading somebody else's line.\"" }, PHOTO("g3_board_rowan", "Rowan at the ladder board, from behind, reading somebody else's line", { who: ["rowan"], off: true }), AFF("pippa", 1, "Asked to be in her pictures")] }] },
    ...CLOSE("pippa", "day2", { desc: true, lines: ["\"Rowan! Don't move — no, it's fine, I've got that one already.\""] })
  ]
});

// Ortsfassungen (99-talk-route.js): die Grundfassung oben gehört auf den Quad (Board-Foto); Main Street am Nachmittag und die Lobby am
// Abend (Victorias Karte für morgen) haben je ein eigenes Gespräch
STORY.talkHome.pippa_day2 = ["quad"];
scene("talk_pippa_day2@main_street", {
  steps: [
    ...OPEN("pippa", "day2@main_street", [
      { text: (s) => MT("pippa")(s) ? "On Main Street, Pippa crouches on the curb across from the shops with her camera up, waiting for something on the far side of the street that hasn't happened yet." : "On Main Street, a freckled girl in a yellow bow tie crouches on the curb across from the shops with an old film camera up, waiting for something on the far side of the street that hasn't happened yet." }]),
    { say: "pippa", text: "\"Shh — no, it's fine, it's not you. It's the baker's door. The light's about to come round that roof and do something to the handle.\"" },
    { when: (s) => s.minutes < 1020, say: "pippa", text: "\"Victoria's in Maison Topdeck, choosing a ribbon. I'm out here, because you don't photograph people choosing. Rule two. I'm up to about nine. I should write them down.\"" },
    { when: (s) => s.minutes >= 1020, say: "pippa", text: "\"Victoria's gone back up the hill with her ribbon. It's yellow. Don't ask me which yellow; I'd get it wrong, and she'd know.\"" },
    { choice: [
      { text: "\"Can I see what you're waiting for?\"", steps: [{ say: "rowan", text: "\"Can I see what you're waiting for?\"" },
        { text: "She hands you the camera, strap and all, and steers your shoulders until the viewfinder holds the baker's door: dark wood, one brass handle. Then the sun comes round the roof, and the handle catches fire." },
        { say: "pippa", text: "\"*That.*\" Quietly. \"You saw it. Now you know why I wait.\"" },
        AFF("pippa", 2, "Looked through my camera"), NOTE("pippa", "Spends the afternoons on Main Street waiting for the light to reach the shop doors. Let Rowan look through her camera.")] },
      { text: "\"Take one of the two of us, quick! With the street behind.\"", steps: [{ say: "rowan", text: "\"Take one of the two of us, quick! With the street behind.\"" }, { say: "pippa", text: "She laughs, but the camera stays down. \"Oh, don't. If I point it at us, we'll both do our camera faces, and then it's a picture of two people pretending.\"" }, AFF("pippa", -1, "Wanted a posed photo")] },
      { text: "\"How many rolls today?\"", steps: [{ say: "rowan", text: "\"How many rolls today?\"" }, { say: "pippa", text: "\"Two and a bit. The bit's for the baker's door.\" She pats the camera. \"Film's dear. You wait for the good one. Most of photography is standing about looking as if you've lost something.\"" }, AFF("pippa", 1, "Asked about my rolls")] }] },
    ...CLOSE("pippa", "day2@main_street", { lines: ["\"Still waiting. It's coming. It's always coming; that's the nice thing about light.\""] })
  ]
});
scene("talk_pippa_day2@rare_lobby", {
  steps: [
    ...OPEN("pippa", "day2@rare_lobby", [
      { text: (s) => MT("pippa")(s) ? "In the Rare Hall lobby, Pippa sits cross-legged on a bench by the stairs with a small card on her knee, writing very slowly in her neatest hand." : "In the Rare Hall lobby, a freckled girl in a yellow bow tie sits cross-legged on a bench by the stairs with a small card on her knee, writing very slowly in her neatest hand." }]),
    { say: "pippa", text: "\"Tomorrow's card, second edition.\" She reads it to you. \"Seven: breakfast. Twenty to eight: first bell —\" She stops. \"Twenty to *nine*. Oh, thank goodness I read it out.\"" },
    { say: "pippa", text: "\"Lessons start tomorrow. She'll want to know which seat. I don't know which seat. I'm going to write 'end of a row' and hope the classrooms have ends.\"" },
    { choice: [
      { text: "\"Put something fun on it. Surprise her.\"", steps: [{ say: "rowan", text: "\"Put something fun on it. Surprise her.\"" },
        { say: "pippa", text: "\"Oh — no.\" The pencil stops. \"She says surprises are for other people. If it's on the card it isn't a surprise, and if it isn't on the card it isn't a nice one.\" She looks down at the card. \"It's hers. I just write it.\"" },
        AFF("pippa", -1, "Wanted to put a surprise on the card")] },
      { text: "\"What else is on it?\"", steps: [{ say: "rowan", text: "\"What else is on it?\"" }, { say: "pippa", text: "\"Lunch at half past twelve, in capitals. Something nice at four, to be decided. And at the bottom, every day, very small: TOMORROW'S CARD, P.\" She smiles. \"So she knows there'll be another one.\"" }, AFF("pippa", 1, "Asked about the card")] },
      { text: "\"Your handwriting's lovely.\"", steps: [{ say: "rowan", text: "\"Your handwriting's lovely.\"" }, { say: "pippa", text: "\"Is it?\" She goes pink right down to the bow tie. \"It's for her. She reads it first thing, before her tea. It has to be kind at seven in the morning.\"" },
        AFF("pippa", 2, "Liked my handwriting"), NOTE("pippa", "Writes Victoria's card for the next day in the evening, in her neatest hand, \"because it has to be kind at seven in the morning\".")] }] },
    ...CLOSE("pippa", "day2@rare_lobby", { lines: ["\"Card's done.\" She blows on the ink. \"Read it back to me? I've stopped being able to see it.\""] })
  ]
});

scene("talk_pippa_classes", {
  steps: [
    ...OPEN("pippa", "classes"),
    { say: "pippa", text: "\"Auxiliary does everything a tournament needs that isn't playing or designing, so I'm on the event-staff track, which means stills. Bex wants me for The Top Deck.\" She hugs the camera. \"Somebody *wants* me for something.\"" },
    LEARN("pippa_x_event_staff_stills"),
    // Voice & Stage Presence liegt am Donnerstag (Tag 4); an Tag 3 hatten alle Lore & History und Table Practicum (46f-classes.js)
    { when: D3, say: "pippa", text: "\"I asked Professor Ashdown if I could take one frame of the class, from the back. She said, 'Of what?' And I didn't have an answer. She said to come back when I did.\" She winds the film on, thinking. \"That's the best question anybody's asked the camera.\"" },
    { when: D3, say: "pippa", text: "\"And Coach Delgado watched my hands for a whole game. *My* hands! I'm always on the other end of that.\"" },
    { when: D5, say: "pippa", text: "\"We had Voice and Stage Presence yesterday. Sixty seconds on a stage, standing still, being looked at. Ms. Laurent asked me to take the camera off. I did fifty seconds without it. It felt like being in the bath in the middle of the Quad.\"" },
    Object.assign({}, LEARN("pippa_x_silent_minute"), { when: D5 }),
    { when: D3, say: "pippa", text: "\"Club Fair this afternoon! The photo club has a stall. I'm not going to be at it. I'm going to be twenty meters away, photographing it.\"" },
    { when: D5, say: "pippa", text: "\"And tonight the bonfire! Fire's impossible on film. I've packed three rolls anyway. Everything good is impossible on film.\"" },
    { when: D5, flag: "pippa_said_fire_film" },
    { choice: [
      { text: "\"So, of what?\"", when: D3, steps: [{ say: "rowan", text: "\"So, of what?\"" }, { say: "pippa", text: "\"Of nobody looking at me.\" It is out before she has checked it. She laughs, very fast. \"No. I can't tell her that. I'll think of a better one. Something about pencils.\"" }, AFF("pippa", 2, "Asked what the picture was of")] },
      { text: "\"What did she say about your hands?\"", when: D3, steps: [{ say: "rowan", text: "\"What did she say about your hands?\"" }, { say: "pippa", text: "\"That they put a card down as if it might wake up.\" She turns them over, a bit pink. \"I think it was nice. She said it like an inventory.\"" }, AFF("pippa", 1, "Asked about her hands")] },
      { text: "\"Fifty's good. Without the camera, fifty's really good.\"", when: D5, steps: [{ say: "rowan", text: "\"Fifty's good. Without the camera, fifty's really good.\"" }, { say: "pippa", text: "\"Is it?\" She looks at you as though you'd done something. \"...Thanks. I'm going to think about that more than I should.\"" }, AFF("pippa", 2, "Said fifty seconds was good")] },
      { text: "\"What did you look at, up there?\"", when: D5, steps: [{ say: "rowan", text: "\"What did you look at, up there?\"" }, { say: "pippa", text: "\"The exit sign. Green. Very reassuring.\" Then: \"And Victoria, in the second row. She doesn't look at you; she looks just next to you. It's the kindest thing.\"" }, LEARN("victoria_x_looks_beside"), NOTE("pippa", "Lasted fifty seconds of the silent minute on stage without her camera: \"like being in the bath in the middle of the Quad\"."),
        { choice: [
          { text: "\"You should've just taken photos of everyone instead. Easier than talking.\"", steps: [{ say: "rowan", text: "\"You should've just taken photos of everyone instead. Easier than talking.\"" }, { say: "pippa", text: "\"Easier.\" She turns the camera strap once round her wrist. \"It is. That's sort of the problem.\"" }, AFF("pippa", -1, "Said photos would be easier")] },
          { text: "\"I'll try that. Just next to people.\"", steps: [{ say: "rowan", text: "\"I'll try that. Just next to people.\"" }, { say: "pippa", text: "\"Do. It feels like being let off.\"" }] }] }] }] },
    ...CLOSE("pippa", "classes", { desc: true, lines: [{ w: D5, t: "\"Fifty seconds. I might try fifty-one. Don't watch. Do watch. I don't know.\"" }, { w: D3, t: "\"'Of what.' I've asked it about six things since. The fountain didn't know either.\"" }] })
  ]
});

scene("talk_pippa_club_fair", {
  steps: [
    ...OPEN("pippa", "club_fair", [
      { when: FAIR, text: (s) => MT("pippa")(s) ? "The photo club's stall is a table and a shoebox of prints from other years. Pippa is not at the stall, because she is twenty meters away photographing it." : "The photo club's stall is a table and a shoebox of prints from other years. A freckled girl with a camera is not at the stall, because she is twenty meters away photographing it." }]),
    { say: "pippa", text: "\"Photo club! It's mostly me and two second-years who argue about lenses. We have a darkroom! It's a cupboard! It's the best cupboard on the island!\"" },
    LEARN("pippa_x_photo_club", "pippa_4"),
    { when: FAIR, say: "pippa", text: "\"I'm getting the whole fair. Marit on her trunk. Eloise's banner with all the letters running. Noor at her table like a lighthouse with nobody to warn.\"" },
    Object.assign({}, TELL("pippa", "eloise_x_theater_banner", "marit_x_theater_recruiter"), { when: FAIR }),
    Object.assign({}, PHOTO("g3_fair_noor", "Noor alone at the Judge Circle table at the Club Fair, 'like a lighthouse with nobody to warn'", { who: ["noor"], off: true }), { when: FAIR }),
    { when: NOT(FAIR), say: "pippa", text: "\"I got the whole fair: Marit on her trunk, Eloise's banner, Noor at her table like a lighthouse with nobody to warn. Roll six. And it isn't even the *end* of the first week.\"" },
    { choice: [
      { text: "\"I'd like to see how a darkroom works, one day.\"", when: NF("talk_pippa_darkroom"), steps: [{ say: "rowan", text: "\"I'd like to see how a darkroom works, one day.\"" }, { say: "pippa", text: "\"Would you? Really?\" Then, quickly, with a joke in front of it: \"It's very dark. That's the main feature. I'll show you, when the first rolls are ready.\"" }, AFF("pippa", 1, "Wanted to see the darkroom"), { flag: "talk_pippa_darkroom" }] },
      { text: "Stand in front of the photo club's stall.", when: FAIR, steps: [{ text: "You stand in front of the stall. She lowers the camera, raises it, lowers it." }, { say: "pippa", text: "\"You're supposed to *pose*.\"" }, { say: "rowan", text: "\"I'm told you hate that.\"" }, { say: "pippa", text: "\"...I do. Stay exactly like that.\"" }, LEARN("pippa_dislike_2"), PHOTO("g3_fair_rowan", "Rowan in front of the photo club's stall, not posing", { who: ["rowan"] }), AFF("pippa", 1, "Did not pose")] },
      { text: "\"Roll six already?\"", when: NOT(FAIR), steps: [{ say: "rowan", text: "\"Roll six already?\"" }, { say: "pippa", text: "\"I know. I know. I'm going to be poor and very well documented.\"" }] }] },
    ...CLOSE("pippa", "club_fair", { desc: true, lines: ["\"Roll six! Somebody stop me. Don't stop me.\""] })
  ]
});

scene("talk_pippa_bonfire", {
  steps: [
    ...OPEN("pippa", "bonfire", [
      { when: D5, text: (s) => MT("pippa")(s) ? "At the edge of the firelight Pippa crouches with the camera up, not taking pictures, waiting for the moment the sparks go up." : "At the edge of the firelight a freckled girl in a yellow bow tie crouches with the camera up, not taking pictures, waiting for the moment the sparks go up." }]),
    { when: AND(D5, NF("pippa_said_fire_film")), say: "pippa", text: "\"Fire's impossible on film. Too bright and too dark, all at once. I'm going to try anyway. Everything good is impossible on film.\"" },
    { when: AND(D5, F("pippa_said_fire_film")), say: "pippa", text: "\"Fire. Too bright and too dark, all at once. I said it was impossible, and I'm trying anyway.\"" },
    { when: D5, say: "pippa", text: "\"Victoria's under her parasol with it open against the sparks, and her sister's two logs behind, pretending to be there by coincidence. I've got four of that. I'm going to get forty.\"" },
    Object.assign({}, LEARN("victoria_8"), { when: D5 }),
    Object.assign({}, PHOTO("g3_fire_victoria", "Victoria under her parasol at the Bonfire Mixer, open against the sparks", { who: ["victoria"], off: true }), { when: D5 }),
    { when: D5, choice: [
      { text: "\"Use the flash. Then you'll actually see something.\"", steps: [{ say: "rowan", text: "\"Use the flash. Then you'll actually see something.\"" },
        { say: "pippa", text: "\"Never at a fire.\" Instantly, and not bright at all. \"Flash kills the fire and blinds the faces. And nobody asked to be lit up.\"" },
        LEARN("pippa_dislike_6"), AFF("pippa", -1, "Told her to use the flash")] },
      { text: "\"Now. The sparks.\"", steps: [{ say: "rowan", text: "\"Now. The sparks.\"" }, { text: "She swings, waits half a breath, and presses: a log collapses at exactly that moment, and the whole fire goes up like a flock of birds." }, { say: "pippa", text: "\"Did you *see* that? You called it. You *called* it!\"" }, PHOTO("g3_fire_sparks", "The bonfire going up in sparks, the moment Rowan called it", { who: [] }), AFF("pippa", 2, "Called the shot")] },
      { text: "\"Put the camera down for a minute and sit.\"", steps: [{ say: "rowan", text: "\"Put the camera down for a minute and sit.\"" }, { say: "pippa", text: "\"...Okay.\" She does. Her hands don't know what to do; she puts them round her knees. \"This is nice. It's strange. It's nice.\"" }, AFF("pippa", 2, "Asked her to sit"),
        { choice: [
          { text: "Sit with her and say nothing.", steps: [{ text: "The fire does the talking. After a while she leans back on her hands, and stays there." }] },
          { text: "\"Can I have a go with the camera while you sit? I'll get one of you.\"", steps: [{ say: "rowan", text: "\"Can I have a go with the camera while you sit? I'll get one of you.\"" }, { say: "pippa", text: "\"Oh —\" Her hand is on the strap before she has decided anything. \"Maybe not tonight. It's the last frames on the roll.\"" }, { text: "It may even be true." }, AFF("pippa", -1, "Asked for the camera")] }] }] }] },
    { when: D6, say: "pippa", text: "\"Last night! I've got the whole fire on film and none of it will come out, and I don't care.\" She is very pleased. \"Twelve frames of Victoria under her parasol with sparks going up past it. If even one of them works...\"" },
    { when: D6, say: "pippa", text: "\"Today, the town! Main Street all afternoon, the Night Market from six. Lanterns! I'm going to lie on the ground and shoot up. People will step over me. That's fine. That's art.\"" },
    { when: D6, choice: [
      { text: "\"Were you in any of them?\"", steps: [{ say: "rowan", text: "\"Were you in any of them?\"" }, { say: "pippa", text: "\"In the pictures? No. I'm never in the pictures.\" Brightly: \"That's the job!\" Then the question catches up with her. \"...Somebody else would have to take one.\"" }, LEARN("pippa_3"), AFF("pippa", 1, "Asked whether she was in them")] },
      { text: "\"One of them will work.\"", steps: [{ say: "rowan", text: "\"One of them will work.\"" }, { say: "pippa", text: "\"You can't know that.\" She hugs the camera. \"But it's a nice thing to say to a camera.\"" }] },
      { text: "\"See you under the lanterns.\"", steps: [{ say: "rowan", text: "\"See you under the lanterns.\"" }, { say: "pippa", text: "\"Look down, not up. I'll be the one on the cobbles.\"" }] }] },
    ...CLOSE("pippa", "bonfire", { desc: true, lines: ["\"Twelve frames. One of them's going to be good. I can feel it in the camera.\""] })
  ]
});

scene("talk_pippa_town", {
  steps: [
    ...OPEN("pippa", "town", [
      { when: NM, text: (s) => MT("pippa")(s) ? "At the Night Market Pippa is photographing the lanterns from underneath, lying flat on the cobbles while people politely step over her." : "At the Night Market a freckled girl with a camera is photographing the lanterns from underneath, lying flat on the cobbles while people politely step over her." }]),
    { when: RKISS("pippa"), say: "pippa", text: "\"The dune.\" Pink, instantly. \"I keep checking it happened, the way you check a roll's been wound on.\" Very fast: \"It's been wound on.\"" },
    { when: NM, say: "pippa", text: "\"The Night Market! Two hundred lanterns and a brass band! I've done a whole roll of lanterns from below. People keep stepping over me. One of them gave me a coin.\"" },
    Object.assign({}, PHOTO("g3_market_lanterns", "The Night Market's lanterns from underneath, shot lying flat on the cobbles", { who: [] }), { when: NM }),
    { when: NM, say: "pippa", text: "\"Marit had her deck read and came out looking as if she'd seen something. Then she bought a lantern and was Marit again. I got the in-between.\" Quietly: \"I'm not showing anybody that one. Not even her.\"" },
    Object.assign({}, LEARN("marit_x_deck_reading"), { when: NM }),
    Object.assign({}, TELL("pippa", "marit_x_deck_reading"), { when: NM }),
    Object.assign({}, PHOTO("g3_market_marit", "Marit coming away from the deck reading at the Night Market, the moment before she was Marit again", { who: ["marit"], off: true }), { when: NM }),
    { when: AND(D6, BEF(18)), say: "pippa", text: "\"Port Mulligan! I've done the whole of Main Street and half the harbor. Tonight's the Night Market. Lanterns at six! I'm going to lie on the ground.\"" },
    { when: D7, say: "pippa", text: "\"The Night Market! I did a whole roll of lanterns lying flat on the cobbles. People stepped over me. One gave me a coin. I've got Marit, too, just after her reading. I'm not showing anybody that one.\"" },
    { when: D7, say: "pippa", text: "\"And this afternoon, the beach. I've got the camera in a sandwich bag and the sandwich in the camera case. I'm ready.\"" },
    Object.assign({}, LEARN("marit_x_deck_reading"), { when: D7 }),
    Object.assign({}, TELL("pippa", "marit_x_deck_reading"), { when: D7 }),
    Object.assign({}, PHOTO("g3_market_lanterns", "The Night Market's lanterns from underneath, shot lying flat on the cobbles", { who: [], off: true }), { when: D7 }),
    Object.assign({}, PHOTO("g3_market_marit", "Marit coming away from the deck reading at the Night Market, the moment before she was Marit again", { who: ["marit"], off: true }), { when: D7 }),
    { choice: [
      { text: "Lie down on the cobbles beside her and look up.", when: NM, steps: [{ text: "From underneath, the lanterns are a ceiling of paper moons. She doesn't take a picture for a while." }, { say: "pippa", text: "\"See? It's better from down here. Everything is.\"" }, AFF("pippa", 2, "Lay down on the cobbles with her")] },
      { text: "\"Who gave you the coin?\"", when: OR(NM, D7), steps: [{ say: "rowan", text: "\"Who gave you the coin?\"" }, { say: "pippa", text: "\"An old man with a dog. He said, 'For the arts.'\" She holds it up. \"I'm keeping it in the camera bag forever. It's my first commission.\"" },
        { choice: [
          { text: "\"Do people pay the photo girl a lot?\"", steps: [{ say: "rowan", text: "\"Do people pay the photo girl a lot?\"" }, { say: "pippa", text: "\"The photo girl.\" She tucks the coin away. \"That's what they call me in the Tower. I was hoping it wouldn't get as far as the Commons.\"" }, LEARN("pippa_dislike_4"), AFF("pippa", -1, "Called me the photo girl")] },
          { text: "\"For the arts. You'll have to frame it.\"", steps: [{ say: "rowan", text: "\"For the arts. You'll have to frame it.\"" }, { say: "pippa", text: "\"In the bag. Forever. I said.\"" }] }] }] },
      { text: "\"Save me a lantern.\"", when: AND(D6, BEF(18)), steps: [{ say: "rowan", text: "\"Save me a lantern.\"" }, { say: "pippa", text: "\"I'll save you a whole roll of them. You'll hate it. Lanterns all look the same in gray. That's what makes it hard.\"" },
        { choice: [
          { text: "\"Hard's good. You like hard.\"", steps: [{ say: "rowan", text: "\"Hard's good. You like hard.\"" }, { say: "pippa", text: "\"I like hard. Don't tell anyone.\"" }] },
          { text: "\"Take one of me with the lanterns! Wait — let me pose.\"", steps: [{ say: "rowan", text: "\"Take one of me with the lanterns! Wait — let me pose.\"" }, { say: "pippa", text: "\"Don't —\" Then, more gently: \"Don't pose. Just stand there and forget I'm here.\"" }, { text: "She lowers the camera without taking the picture." }, LEARN("pippa_dislike_2"), AFF("pippa", -1, "Posed for a picture")] }] }] }] },
    ...CLOSE("pippa", "town", { desc: true, lines: ["\"Roll eight. I'm going to run out of film before I run out of island.\""] })
  ]
});

scene("talk_pippa_beach", {
  steps: [
    ...OPEN("pippa", "beach", [
      { text: (s) => MT("pippa")(s) ? "Under a sun hat at the edge of the volleyball court Pippa sits on a towel with her camera in a plastic bag. At the towel table beside her, under an even bigger hat, Georgie is beating two upper-years at cards." : "Under a sun hat at the edge of the volleyball court a freckled girl in a yellow bow tie sits on a towel with her camera in a plastic bag. At the towel table beside her, under an even bigger hat, a small girl is beating two upper-years at cards." }]),
    { say: "pippa", text: "\"Look at Georgie! Two third-years, and she's said sorry six times.\" She glows. \"I'm not even taking pictures of it. I just want to watch.\"" },
    LEARN("georgie_habit", "pippa_2"),
    { say: "pippa", text: "\"Sunny's in the high chair. Marit's gone into the sea dramatically twice. Victoria's under her parasol with her shoes on, very content. Golden hour's at six. That's when it gets really good.\"" },
    LEARN("pippa_like_7"),
    { choice: [
      { text: "\"Go and sit with Georgie. I'll guard the camera.\"", steps: [{ say: "rowan", text: "\"Go and sit with Georgie. I'll guard the camera.\"" }, { say: "pippa", text: "\"You'd guard it?\" She considers you, the bag, you. \"...Okay. Ten minutes. Don't let a gull near it. They know.\"" }, { show: "georgie" }, { text: "She sits at Georgie's elbow and loses three hands in a row, delighted. When she comes back she checks the camera once, and then not again." }, AFF("pippa", 2, "Guarded her camera")] },
      { text: "\"Georgie says sorry more than she plays. It's a bit sad.\"", when: MT("georgie"), steps: [{ say: "rowan", text: "\"Georgie says sorry more than she plays. It's a bit sad.\"" },
        { say: "pippa", text: "The bright voice goes quite flat. \"She's fourteen, and she's beating third-years.\" A pause. \"Sorry is what she has instead of gloating. I'd let her keep it.\"" },
        LEARN("pippa_dislike_5"), AFF("pippa", -1, "Teased Georgie")] },
      { text: "\"What's so special about golden hour?\"", steps: [{ say: "rowan", text: "\"What's so special about golden hour?\"" }, { say: "pippa", text: "\"Everything goes warm and forgiving. Even Gideon looks relaxed at golden hour.\" A beat. \"Almost.\"" }, LEARN("pippa_like_7"), NOTE("pippa", "Thinks golden hour makes everybody look forgiving: \"Even Gideon looks relaxed at golden hour. Almost.\"")] }] },
    ...CLOSE("pippa", "beach", { desc: true, lines: [{ w: COVE("pippa"), t: "\"Five rolls. The sun's getting lower. Don't go anywhere; you'll be in the light in an hour.\"" }] })
  ]
});

scene("talk_pippa_week2", {
  steps: [
    ...OPEN("pippa", "week2"),
    { when: RROUTE("pippa"), say: "pippa", text: "\"Victoria asked why I've stopped photographing the fountain. I said I'd found a better subject.\" Very fast: \"Don't look so pleased. Okay. Look a bit pleased.\"" },
    { when: RDECL("pippa"), say: "pippa", text: "\"I got a gull on film this week. A cross one. It made me laugh.\" A steady beat. \"We're all right, you and me. I just wanted to say it out loud, so it's on the roll.\"" },
    { when: (s) => s.day <= 11, say: "pippa", text: "\"A whole week! The first rolls are ready to develop.\" She is practically vibrating. \"Except the darkroom's booked solid by second-years till Thursday. *Thursday!* I'll explode.\"" },
    { when: (s) => s.day > 11, say: "pippa", text: "\"The darkroom's mine on Thursdays now, two hours. I do one roll a week. One! At this rate I'll be developing the first week at Christmas.\"" },
    { say: "pippa", text: (s) => (s.day <= 11 ? "\"I've got the rolls in a shoebox under the bed, all labeled." : "\"The rest of the rolls are in a shoebox under the bed, all labeled.") + " Victoria labeled them, actually. In her handwriting they look very important.\"" },
    LEARN("pippa_x_thirteen_rolls", "pippa_x_rooms_with_victoria"),
    { when: D8, say: "pippa", text: "\"And tomorrow's The Top Deck's premiere, and Bex wants stills. Stills! Of the actual show! Doors at half past six, if you want to be in the background.\"" },
    { when: AND(DAY(9), (s) => s.minutes < 1230), say: "pippa", text: "\"And tonight's The Top Deck's premiere, and Bex wants stills. Stills! Of the actual show! Doors at half past six.\"" },
    { when: (s) => s.day > 9 || (s.day === 9 && s.minutes >= 1230), say: "pippa", text: "\"And I shoot stills at The Top Deck now, Tuesdays and Fridays. Bex said 'nice' about one of them. Well, first she said 'very Shinkai', and then 'nice'. I looked it up. It's skies.\" She glows. \"I've been floating ever since.\"" },
    Object.assign({}, LEARN("pippa_x_top_deck_stills", "bex_x_anime_refs"), { when: (s) => s.day > 9 || (s.day === 9 && s.minutes >= 1230) }),
    { choice: [
      { text: "\"Can I see them, when they're developed?\"", steps: [{ say: "rowan", text: "\"Can I see them, when they're developed?\"" }, { say: "pippa", text: "\"You'll see them. You'll hate yourself in every one. That's how you know they're good.\" Quieter: \"...Yes. You can see them. You first, actually.\"" }, AFF("pippa", 2, "Asked to see her photographs")] },
      { text: "\"How many rolls was it?\"", steps: [{ say: "rowan", text: "\"How many rolls was it?\"" }, { say: "pippa", text: (s) => "\"Thirteen, the first week. One was still in the camera.\" She hugs it. " + (s.flags["talk_pippa_club_fair_seen"] ? "\"Poor and very well documented. That's still the plan.\"" : "\"I know. I'm going to be poor and very well documented.\"") }, LEARN("pippa_x_thirteen_rolls"), NOTE("pippa", "Shot thirteen rolls of film in her first week. They wait under her bed for the darkroom, labeled in Victoria's handwriting."),
        { choice: [
          { text: "\"You could go digital. Thirteen rolls would fit on one card.\"", steps: [{ say: "rowan", text: "\"You could go digital. Thirteen rolls would fit on one card.\"" }, { say: "pippa", text: "\"I could.\" Very evenly. \"Then I could delete them. That's the bit I don't want to be able to do.\"" }, AFF("pippa", -1, "Suggested going digital")] },
          { text: "\"Documented's better than rich.\"", steps: [{ say: "rowan", text: "\"Documented's better than rich.\"" }, { say: "pippa", text: "\"That's going on my door.\"" }] }] }] },
      { text: "\"How's Georgie doing?\"", when: MT("georgie"), steps: [{ say: "rowan", text: "\"How's Georgie doing?\"" }, { say: "pippa", text: "\"Winning. Apologizing. Eating, mostly; I check. A very small Tower boy challenged her again, a friendly. She won and said sorry. He made a noise like a kettle.\"" },
        { choice: [
          { text: "\"A kettle. That'll be Branden.\"", when: MT("branden"), steps: [{ say: "rowan", text: "\"A kettle. That'll be Branden.\"" }, { say: "pippa", text: "\"It was! He came back for a rematch at teatime.\"" }] },
          { text: "\"Sounds like Georgie's got everyone wrapped round her little finger.\"", steps: [{ say: "rowan", text: "\"Sounds like Georgie's got everyone wrapped round her little finger.\"" }, { say: "pippa", text: "\"She hasn't. She just says sorry too much.\" A little sharper than you expected. \"People say that about her like it's a trick. It isn't.\"" }, LEARN("pippa_dislike_5"), AFF("pippa", -1, "Talked about Georgie like that")] }] }] },
      { text: "Leave her to her film.", steps: [] }] },
    ...CLOSE("pippa", "week2", { desc: true, lines: [{ w: (s) => s.day <= 11, t: "\"Thursday! Darkroom! Don't let me forget. As if.\"" }] })
  ]
});

scene("talk_pippa_tod", {
  steps: [
    ...OPEN("pippa", "tod"),
    { say: "pippa", text: "\"Last night.\" She is already pink. \"Can we — I'm going to talk about it once and then never again, like a normal person.\"" },
    { when: F("tod_pippa_photo"), say: "pippa", text: "\"You took one of me. With my camera. By the fire.\" Quietly: \"It's on the roll. I keep putting my hand on the camera to check it's still in there. It's still in there.\"" },
    Object.assign({}, LEARN("pippa_like_2"), { when: F("tod_pippa_photo") }),
    { when: F("tod_kissed_pippa"), say: "pippa", text: "\"And the dare. The —\" She covers her face with both hands. \"That happened. I was there. I've decided I was there.\"" },
    Object.assign({}, LEARN("pippa_x_tod_kiss"), { when: F("tod_kissed_pippa") }),
    { when: AND(F("tod_named_pippa"), NF("tod_kissed_pippa")), say: "pippa", text: "\"And you said — when Fiona asked who — you said —\" Into her hands: \"I've been completely normal about it all day. Ask anybody. Don't ask anybody.\"" },
    Object.assign({}, LEARN("pippa_x_named_at_tod"), { when: AND(F("tod_named_pippa"), NF("tod_kissed_pippa")) }),
    // Golden Hour (pippa_golden_hour in 42-truth-or-dare.js, 17:40–18:30): vorher, gemacht, verpasst (O-032)
    { when: AND(F("tod_pippa_golden_hour"), NF("pippa_gh_done"), NOT(GH_LATE)), say: "pippa", text: "\"And golden hour. Six o'clock. You said yes. I've cleaned the lens three times.\"" },
    Object.assign({}, LEARN("pippa_x_golden_hour_date", "pippa_like_7"), { when: AND(F("tod_pippa_golden_hour"), NF("pippa_gh_done"), NOT(GH_LATE)) }),
    { when: GH_SHOT, say: "pippa", text: "\"And golden hour. You kept it. I've got the roll out of the camera already. I couldn't wait. I'm terrible.\"" },
    { when: AND(F("pippa_gh_done"), NOT(GH_SHOT)), say: "pippa", text: "\"And golden hour. I got one of you, and then the light went before my turn.\" Brightly: \"That's fine. That's the usual way round.\"" },
    { when: AND(F("tod_pippa_golden_hour"), NF("pippa_gh_done"), GH_LATE), say: "pippa", text: "\"And golden hour.\" A small shrug. \"The light came at six anyway. I took the rocks. They didn't mind.\"" },
    { when: F("tod_fiona_secret"), say: "pippa", text: "\"And Fiona's candle.\" The brightness goes, gently. \"I didn't take a picture of her afterward. She asked me not to, with her face. Some things you don't put on film.\"" },
    Object.assign({}, LEARN("pippa_x_not_on_film"), { when: F("tod_fiona_secret") }),
    { when: NOT(OR(F("tod_pippa_photo"), F("tod_kissed_pippa"), F("tod_named_pippa"), F("tod_pippa_golden_hour"))), say: "pippa", text: "\"Fiona made me put the camera in a velvet box all night. I kept seeing perfect pictures and having to just... look at them. It was awful. It was lovely.\"" },
    { choice: [
      { text: "\"Last night was good.\"", steps: [{ say: "rowan", text: "\"Last night was good.\"" }, { say: "pippa", text: "\"It was, wasn't it?\" She bumps your shoulder, a fraction harder than she needs to. \"Okay. Done. Normal now.\"" }, AFF("pippa", 1, "Said it was a good night")] },
      { text: "\"You don't have to be normal about it.\"", steps: [{ say: "rowan", text: "\"You don't have to be normal about it.\"" }, { say: "pippa", text: "\"...Oh.\" She lowers her hands. \"Okay. Then I'm going to be a bit abnormal about it for about a week, and you'll have to put up with it.\"" }, AFF("pippa", 2, "Let her not be normal about it")] },
      { text: "\"Last night? Let's not talk about it.\"", steps: [{ say: "rowan", text: "\"Last night? Let's not talk about it.\"" },
        { say: "pippa", text: "\"Oh.\" Pink to the ears. Then the joke arrives, a little late: \"Right. Yes. We'll develop it in the dark, then.\"" },
        AFF("pippa", -1, "Shut down the conversation")] }] },
    ...CLOSE("pippa", "tod", { desc: true, lines: ["\"Completely normal. Fully normal. Don't look at me like that, I'll take your picture.\""] })
  ]
});

// ───────── Victoria ─────────
MEETS.victoria = [
  { say: "victoria", alias: AL.victoria, text: "\"You are Rowan Vance. Your name was read out on the Quad.\" Pale-gold ringlets, a parasol, eyes that rest on the fountain rather than on you. \"I am Victoria Capulet. Mine was read out as well, so we are even.\"" },
  LEARN("victoria_x_looks_beside"),
  MET("victoria", FULL.victoria)
];
DESC.victoria = "A girl in ribbons and ruffles sits very straight under a lace parasol, her hands folded, looking at a point just beside you.";
POOL.victoria = [
  { w: (s) => s.day >= 15 && s.day <= 19, t: "\"The Freshman Cup is on the nineteenth. The Top Deck is to have a second desk for the outer tables, with first-years on the microphone. Ms. Laurent has asked whether I should like to describe the pictures. I have said that I should.\"" },
  { w: HASE("victoria"), t: (s) => { const e = NEXTE(s, "victoria"); return "\"Pippa has written it on tomorrow's card already: " + e.what + ", " + e.when + ", " + e.where + ". I tell you so that you need not be surprised by it. Surprises are for other people.\""; } },
  { w: AND(FROM(2), (s) => DOW(s) !== 6 && s.minutes >= 900 && s.minutes < 960), t: "\"It is nearly four. The fountain changes its mind at the top at four; the wind comes off the hill. I like to be there for it. You may be there also, at a quarter past.\"" },
  { w: AND(AMB("pippa", "town"), MT("pippa")), t: "\"Pippa is in town until six, photographing Main Street. She will come back with three rolls and no lunch. I have put a roll for her in my bag. A bread roll.\" A pause. \"That was a joke. I practice them.\"" },
  { w: AND(AMB("eberhart", "gate"), MT("eberhart"), FROM(7)), t: "\"Mr. Düsterwald is walking the avenue. He does not talk, and he carries things. I find that a very good order to do things in.\"" },
  { w: MORN, t: (s) => "\"Good morning. Today's ribbon is " + ["green", "blue", "yellow", "lilac", "rose", "white", "gray"][DOW(s)] + ". If it were the wrong one, I should know before you did.\"" },
  { w: FROM(8), t: "\"The printed sheet has my name in a very small font. I find that correct. Nobody shouts a name in a small font.\"" },
  { w: EVE, t: "\"Evening. The card for tomorrow is being written. I am waiting for it with my hands folded. That is the correct way to wait for a letter.\"" },
  { t: "\"Good day.\" Her eyes rest just beside you. \"Nothing has changed. I mention it because it pleases me.\"" }
];

scene("talk_victoria_post_placement", {
  steps: [
    ...OPEN("victoria", "post_placement", [
      { text: (s) => MT("victoria")(s) ? "On the bench in the shade at the edge of the Quad Victoria sits very straight under her parasol, her card squared to her knee." : "On the bench in the shade at the edge of the Quad a girl in ribbons and ruffles sits very straight under her parasol, her card squared to her knee." }]),
    { say: "victoria", text: "\"Rowan. The card says BENCH again, if you like. I liked.\"" },
    LEARN("victoria_5", "victoria_2"),
    { say: "victoria", text: "\"I have had three duels. I lost to Pippa, who apologized, and to Mr. Abernathy, who narrated. I won against Miss Lafayette.\" A considered pause. \"She said I described her Heroes beautifully. I had only said what they were.\"" },
    LEARN("victoria_x_placement", "victoria_x_placement_r1", "victoria_x_placement_r2", "pippa_x_placement", "cas_x_placement", "eloise_x_placement"),
    { say: "victoria", text: "\"The domes were loud. The holograms flickered at the edges of every table. I closed my eyes during the other person's turns and opened them for mine. The floor judge asked whether I was well. I said I was being efficient.\"" },
    LEARN("victoria_9"),
    { when: F("pl_watch2a"), say: "victoria", text: "\"You were in the dome when I played Mr. Abernathy. You did not stare. I noticed, and I appreciated it.\"" },
    { when: RW, say: "victoria", text: (s) => "\"" + CAP(P(s).words) + ", I am told. You look as people look after a card has been written out correctly.\"" },
    { when: RL, say: "victoria", text: (s) => "\"" + CAP(P(s).words) + ", I am told. It did not sit properly. I shall not ask. If you sit, I shall not ask more quietly.\"" },
    TELL("victoria", "rowan_x_placement_record"),
    { when: F("victoria_game_after_docks"), say: "victoria", text: "\"On the ferry you offered me a game at a table, after we docked. A lady remembers an offer. I mention it in case you had forgotten; I should not like you to think I had.\"" },
    { say: "victoria", text: "\"This morning I moved into Rare Hall. Room two-oh-three, with Pippa. My sister was in the lobby when I arrived. She did not help me unpack. She stood at the door so that nobody else could come in and help. That was the kindest thing anybody did today.\"" },
    LEARN("victoria_x_rare_hall", "victoria_x_roommate_pippa", "victoria_8"),
    { choice: [
      { text: "\"Did you enjoy any of it?\"", steps: [{ say: "rowan", text: "\"Did you enjoy any of it?\"" }, { say: "victoria", text: "\"Yes. Miss Lafayette's Heroes have very kind faces. Her water card is the blue of a vein at the wrist. I told her so, and she wrote it on her hand.\"" }, LEARN("victoria_like_3", "victoria_x_remembers_colors", "eloise_x_writes_on_hand"), AFF("victoria", 1, "Asked whether she had enjoyed it"), NOTE("victoria", "Won one placement, against Eloise, whose Heroes she \"described beautifully\"; she had only said what they were.")] },
      { text: "Touch her shoulder to say hello.", steps: [{ text: "You touch her shoulder lightly as you come up to the bench." },
        { text: "She goes perfectly still under your hand, the way a hare goes still in a field." },
        { say: "victoria", text: "\"Please ask, first.\" Her voice is quite even. \"A lady does not mind being asked. She minds not being.\"" },
        LEARN("victoria_dislike_1"), AFF("victoria", -2, "Touched her without asking")] },
      { text: "Sit on the left side of the bench and say nothing.", steps: [{ text: "You sit. She does not look at you; she looks at the fountain, which is changing its mind at the top. After a while:" }, { say: "victoria", text: "\"That was correct.\"" }, LEARN("victoria_like_4"), AFF("victoria", 2, "Sat with her without talking")] },
      { text: "\"Which card did you like best today?\"", steps: [{ say: "rowan", text: "\"Which card did you like best today?\"" }, { say: "victoria", text: "\"Mr. Abernathy's boat with the frog on the prow. The frog has been painted by somebody who was fond of it.\" She considers. \"I did not mind losing to the frog. One cannot mind losing to something somebody was fond of.\"" },
        { say: "victoria", text: "\"I play the loveliest card in my hand first. People tell me that is not a plan. It is a plan. It is simply not their plan.\"" }, LEARN("victoria_x_card_art"),
        { choice: [
          { text: "\"It's a nice idea, but you'd win more if you held it back.\"", steps: [{ say: "rowan", text: "\"It's a nice idea, but you'd win more if you held it back.\"" }, { say: "victoria", text: "\"I would win more.\" She agrees, perfectly politely. \"I did not come here to win more. I came to choose.\"" }, AFF("victoria", -1, "Told me to hold it back")] },
          { text: "\"It's a good plan. Lead with the lovely thing.\"", steps: [{ say: "rowan", text: "\"It's a good plan. Lead with the lovely thing.\"" }, { say: "victoria", text: "\"Yes. Thank you. That is exactly it.\"" }] }] }] },
      { text: "\"How's your sister?\"", when: F("victoria_said_sister"), steps: [{ say: "rowan", text: "\"How's your sister?\"" }, { when: NOT(KN("victoria_x_ophelia_protects")), say: "victoria", text: "\"Somewhere near. That is how she is.\" A pause. \"You may say her name, Ophelia, if you need to. She said I should say it if anybody is unkind. You have not been. I tell you so you will know the rule.\"" }, { when: KN("victoria_x_ophelia_protects"), say: "victoria", text: "\"Somewhere near. That is how she is.\" A pause. \"I have still not needed her name. You know the rule. I am telling you that it has held all day.\"" }, LEARN("victoria_x_ophelia_protects"), AFF("victoria", 1, "Asked after her sister")] }] },
    ...CLOSE("victoria", "post_placement", { again: AGAIN1("victoria", "\"It is still the bench. The card was right twice today.\"", "\"The fountain has changed its mind four times since you left. I counted.\"") })
  ]
});

scene("talk_victoria_evening1", {
  steps: [
    ...OPEN("victoria", "evening1", [
      { text: (s) => MT("victoria")(s) ? "On the steps of Rare Hall Victoria sits beside Pippa with her parasol furled across her knees, watching the card for tomorrow being written as if it were a letter from far away." : "On the steps of Rare Hall a girl in ribbons and ruffles sits beside Pippa with her parasol furled across her knees, watching the card for tomorrow being written as if it were a letter from far away." }]),
    { say: "victoria", text: "\"Pippa is writing tomorrow. I am waiting for it.\" Her eyes rest on the card, not on you. \"Seven: breakfast. Seven forty-five: the board. Nine: Orientation. I asked for the end of a row.\"" },
    LEARN("victoria_5", "victoria_x_chose_end_of_row"),
    { say: "victoria", text: "\"It is the first thing on any card that I have chosen. I should like it to be honored, and I believe it will be.\"" },
    LEARN("victoria_want"),
    { say: "victoria", text: "\"Rare Hall dined at half past six. A man brought soup in a silver dish with a lid. I liked the lid. It made a small, exact sound, and then there was soup.\"" },
    { when: SUPPED, say: "victoria", text: "\"You dined with the Commons. One could hear it from the avenue. Eighteen people laughing at once is a great deal of sound.\" A pause. \"It sounded like a kind sort of loud. Not every loud is kind.\"" },
    { when: F("talk_victoria_card"), say: "victoria", text: "\"You read the card aloud this evening, when I nodded. You read END OF A ROW as though it mattered. It did.\"" },
    { choice: [
      { text: "Ask Pippa: \"Is she always like this?\"", steps: [{ say: "rowan", text: "\"Is she always like this?\"" },
        { say: "victoria", text: "\"I am here,\" Victoria says, before Pippa can answer. \"You may ask me.\" A pause. \"I am usually like this. On Thursdays, more so.\"" },
        LEARN("victoria_dislike_5"), AFF("victoria", -2, "Spoke about her as if she weren't there")] },
      { text: "\"The end of a row is a good choice.\"", steps: [{ say: "rowan", text: "\"The end of a row is a good choice.\"" }, { say: "victoria", text: "\"Thank you. It is near a door, and nobody need climb over me.\" She considers. \"The light from the aisle will also fall on one side only. I have chosen well.\"" }, AFF("victoria", 1, "Approved of her choice"), NOTE("victoria", "Chose something for her own card for the first time: \"the end of a row\" at Orientation.")] },
      { text: "\"What would you put on it, if you could have anything?\"", steps: [{ say: "rowan", text: "\"What would you put on it, if you could have anything?\"" }, { text: "A very long silence, in which she is plainly thinking and not ignoring you." }, { say: "victoria", text: "\"Fountain. Four o'clock. Alone, but with somebody arriving at a quarter past.\" She looks at you directly, briefly. \"That is a strange answer. It is the true one.\"" }, LEARN("victoria_x_fountain_four"), AFF("victoria", 2, "Asked what she would like")] },
      { text: "\"Why a card?\"", steps: [{ say: "rowan", text: "\"Why a card?\"" }, { say: "victoria", text: "\"Because a day with no card is a room with no walls. One does not know where to stand.\" She says it without any self-pity at all, as a fact about architecture." }, { say: "victoria", text: "\"Pippa says she writes it because she likes to. I believe her. A lady does not accept a kindness she suspects is a duty.\"" }, LEARN("victoria_fear", "victoria_habit"), AFF("victoria", 1, "Asked about the card gently")] }] },
    ...CLOSE("victoria", "evening1", { again: AGAIN1("victoria", "\"The card is finished. Pippa has written 'P. writes tomorrow's tonight' at the bottom again. That is the best line on it.\"", "\"Seven: breakfast. I have read it four times. It has not changed. Good night.\"") })
  ]
});

scene("talk_victoria_day2", {
  steps: [
    ...OPEN("victoria", "day2"),
    { when: AFT(9), say: "victoria", text: "\"Orientation lasted one hour and fifty-four minutes. I sat at the end of a row, so nobody had to climb over me to get to their seat.\" This, with deep satisfaction. \"Pippa moved four hundred times. I counted forty and then decided to stop.\"" },
    Object.assign({}, LEARN("victoria_x_chose_end_of_row"), { when: AFT(9) }),
    { when: BEF(9), say: "victoria", text: "\"Orientation at nine. The end of a row. It is on the card, and so it will be so.\"" },
    { say: "victoria", text: "\"The board this morning was very loud. It sounds like a great many cards shuffled by somebody who does not care for them.\" A pause. \"Ophelia stood behind me while it clattered. She did not touch my shoulder. She very nearly did.\"" },
    LEARN("victoria_9"),
    { choice: [
      { text: "\"Your sister looks out for you.\"", when: OR(F("victoria_said_sister"), KN("victoria_8")), steps: [{ say: "rowan", text: "\"Your sister looks out for you.\"" }, { say: "victoria", text: "\"Yes. Always somewhere near, and never fussing.\" A careful sentence: \"I followed her here. I should like, one day, to be the one who is somewhere near.\"" }, LEARN("victoria_x_followed_ophelia", "victoria_8"), AFF("victoria", 1, "Asked about her sister"), NOTE("victoria", "Followed her sister Ophelia to the Academy. Would like, one day, \"to be the one who is somewhere near\".")] },
      { text: "\"What did you think of the Charter?\"", when: AFT(9), steps: [{ say: "rowan", text: "\"What did you think of the Charter?\"" }, { say: "victoria", text: "\"It is well made. Nine articles, and none of them hurried.\" She considers. \"Miss Al-Sayed says the seventh has two exceptions. A beautiful thing with two flaws is the best kind.\"" }, AFF("victoria", 1, "Asked her opinion")] },
      { text: "\"Did you find your name on the board?\"", steps: [{ say: "rowan", text: "\"Did you find your name on the board?\"" }, { say: "victoria", text: (s) => { const B = STORY.orBoard, e = B && B.rank(s, "eloise"), v = B && B.rank(s, "victoria");   // Tafel von Tag 2 (50-orientation.js)
          return "\"From across the Quad. And Miss Lafayette's, which is " + (e && v && e > v ? "a little below" : "a little above") + " mine. She was looking for it in the wrong blue.\""; } },
        { choice: [
          { text: "\"Which blue should she have looked in?\"", steps: [{ say: "rowan", text: "\"Which blue should she have looked in?\"" }, { say: "victoria", text: "\"Ink blue. She was looking in sky.\"" }] },
          { text: "\"Let's skip the tour and go down to the beach instead. Nobody will notice.\"", steps: [{ say: "rowan", text: "\"Let's skip the tour and go down to the beach instead. Nobody will notice.\"" }, { say: "victoria", text: "\"The card says the tour.\" She touches the pocket where it is kept. \"I would rather keep to the card today. Perhaps on a day with a different card.\"" }, LEARN("victoria_dislike_4"), AFF("victoria", -1, "Wanted to change the plan")] }] }] },
      { text: "\"Come on, the tours go at eleven. Hurry up.\"", when: BEF(11), steps: [{ say: "rowan", text: "\"Come on, the tours go at eleven. Hurry up.\"" },
        { say: "victoria", text: "\"I will arrive when I arrive.\" She does not stand up any faster. If anything, she stands up slower." },
        LEARN("victoria_dislike_6"), AFF("victoria", -1, "Hurried her")] }] },
    ...CLOSE("victoria", "day2", { desc: true, lines: [{ w: (s) => s.day === 2 && s.minutes < 750, t: (s) => "\"Good day. The card says LUNCH at half past twelve. It is " + SAYT(s.minutes) + ". I am early, which a lady is permitted to be.\"" }] })
  ]
});

// Ortsfassungen (99-talk-route.js): die Grundfassung oben gehört in die Lobby der Rare Hall (ihre Bank am Fenster, mittags und abends);
// das Frühstück in der Mess und die Bänderwahl in Maison Topdeck haben je ein eigenes Gespräch
STORY.talkHome.victoria_day2 = ["rare_lobby"];
scene("talk_victoria_day2@cafeteria", {
  steps: [
    ...OPEN("victoria", "day2@cafeteria", [
      { text: (s) => MT("victoria")(s) ? "In the Mess, nearly empty at this hour, Victoria sits at the very end of a long table with a soft-boiled egg, a rack of toast and her parasol furled against the bench beside her like a second, quieter guest." : "In the Mess, nearly empty at this hour, a girl in ribbons and ruffles sits at the very end of a long table with a soft-boiled egg, a rack of toast and a lace parasol furled against the bench beside her like a second, quieter guest." }]),
    { say: "victoria", text: "\"Good morning. The card says breakfast at seven. It is the only appointment on the island at which nobody else arrives.\" She considers her egg. \"I find that restful.\"" },
    { when: BEF(7.75), say: "victoria", text: "\"At a quarter to eight, the board. I shall go at a quarter to, and not before. It will make its noise whether I am there or not.\"" },
    { when: AFT(7.75), say: "victoria", text: "\"The board has made its noise. One could hear it from here, like a tray of cutlery set down very slowly. I shall look at it after my tea. It will not move.\"" },
    { choice: [
      { text: "\"Mind if I sit at the other end of the table?\"", steps: [{ say: "rowan", text: "\"Mind if I sit at the other end of the table?\"" },
        { say: "victoria", text: "\"The other end.\" She considers it as though it were a gift with a ribbon on it. \"Yes. That is a very good distance. You understand ends.\"" },
        { text: "You eat at the far end of the long table. Neither of you says anything for a while, and it is, unexpectedly, the most comfortable breakfast you have had on the island." },
        AFF("victoria", 2, "Sat at the other end of my table"), NOTE("victoria", "Takes breakfast at seven at the very end of a table in the Mess. Liked Rowan sitting at the other end, in silence.")] },
      { text: "\"Want half my toast? You've barely eaten.\"", steps: [{ say: "rowan", text: "\"Want half my toast? You've barely eaten.\"" }, { say: "victoria", text: "\"I have eaten exactly what I meant to.\" Her eyes rest just beside you, quite steady. \"One egg. Two fingers of toast. It is on no card, but it is mine.\"" }, AFF("victoria", -1, "Fussed over my breakfast")] },
      { text: "\"What does the card say after that?\"", steps: [{ say: "rowan", text: "\"What does the card say after that?\"" }, { say: "victoria", text: "\"Nine: Orientation, the end of a row. Eleven: the tour. Half past twelve: LUNCH, in capitals.\" A pause. \"Pippa writes lunch in capitals so that I shall not forget it. I do not forget it. It is a kindness all the same.\"" }, AFF("victoria", 1, "Asked about the card")] }] },
    ...CLOSE("victoria", "day2@cafeteria", { lines: ["\"Good morning.\" Her eyes rest just beside you. \"The egg was correct.\""] })
  ]
});
scene("talk_victoria_day2@boutique", {
  steps: [
    ...OPEN("victoria", "day2@boutique", [
      { text: (s) => MT("victoria")(s) ? "In Maison Topdeck, Victoria stands at the ribbon counter with her parasol hooked over one wrist and three yellow ribbons laid out in front of her, side by side, like suspects." : "In Maison Topdeck, a girl in ribbons and ruffles stands at the ribbon counter with a lace parasol hooked over one wrist and three yellow ribbons laid out in front of her, side by side, like suspects." }]),
    { say: "victoria", text: "\"Good afternoon. Tomorrow is Wednesday, and Wednesday's ribbon is yellow.\" She touches today's, which is blue, as if to reassure it. \"I have three yellows. None of them is Wednesday's.\"" },
    { say: "victoria", text: "\"This one is a lemon, which is a Friday sort of yellow. This is a butter, which is too comfortable for a first lesson. And this one —\" A long pause. \"I do not yet know what this one is. That is why I am still here.\"" },
    { choice: [
      { text: "\"Why not green? It'd suit you better.\"", steps: [{ say: "rowan", text: "\"Why not green? It'd suit you better.\"" }, { say: "victoria", text: "\"Green is Monday.\" Quite patiently, as to somebody who has put a spoon in the fork drawer. \"It would suit me very well on Monday.\"" }, AFF("victoria", -1, "Suggested Monday's color")] },
      { text: "\"How do you know when it's the right one?\"", steps: [{ say: "rowan", text: "\"How do you know when it's the right one?\"" }, { say: "victoria", text: "\"It stops being a ribbon and starts being a day.\"" }, { text: "She does not explain further, and you have the feeling that this was, for her, a great deal of explanation." }, AFF("victoria", 1, "Asked how I choose")] },
      { text: "Hold the three up to the window light for her.", steps: [{ text: "You carry the three ribbons to the shop window and hold them up against the afternoon. In the real light two of them go flat. The third turns the color of the inside of a lemon peel." },
        { say: "victoria", text: "\"That one.\" At once, and certain. \"Thank you. The counter light is a liar. I should have thought of the window. I am glad that you did.\"" },
        AFF("victoria", 2, "Helped me choose in the window light"), NOTE("victoria", "Keeps a ribbon for each day of the week: Monday green, Tuesday blue, Wednesday yellow. Rowan helped her choose Wednesday's in the window light.")] }] },
    ...CLOSE("victoria", "day2@boutique", { lines: ["\"Still yellow. Still Wednesday. I am nearly certain, which is the uncomfortable part.\""] })
  ]
});

scene("talk_victoria_classes", {
  steps: [
    ...OPEN("victoria", "classes"),
    // Voice & Stage Presence liegt am Donnerstag (Tag 4); an Tag 3 hatten alle Lore & History und Table Practicum (46f-classes.js)
    { when: D3, say: "victoria", text: "\"Professor Ashdown read our names from a sheet of paper and looked at each of us once. Nobody was asked to say anything interesting about herself.\" She seems still to be enjoying it. \"I thought it the most considerate introduction I have had.\"" },
    { when: D3, say: "victoria", text: "\"Coach Delgado watched my hands for the whole of a game. Then she said, 'Nothing to fix.' Pippa has written it on today's card, although it had already happened. I asked her to.\"" },
    { when: D5, say: "victoria", text: "\"Yesterday, in Voice and Stage Presence, we each stood on the stage for sixty seconds in silence while the class watched.\" She seems puzzled that this was meant to be difficult. \"I stood. It was the most restful minute of the day.\"" },
    Object.assign({}, LEARN("victoria_x_silent_minute"), { when: D5 }),
    { when: D5, say: "victoria", text: "\"Mr. Abernathy lasted forty-one seconds and then described the curtains. They were very good curtains. He was right about them.\"" },
    Object.assign({}, LEARN("cas_x_stage_minute"), { when: D5 }),
    Object.assign({}, TELL("victoria", "cas_x_stage_minute"), { when: D5 }),
    { when: D5, say: "victoria", text: "\"Casting One. Ms. Laurent says that my commentary is 'a different program', and has forbidden anybody to laugh at it.\" A pause. \"Nobody had laughed. But I liked being protected in advance.\"" },
    { when: D5, say: "victoria", text: "\"I commentated a practice duel. I described the Heroes' faces and the color of each sky, and Mr. Abernathy did everything else. He translated me, he said. He did it very kindly.\"" },
    Object.assign({}, LEARN("victoria_3", "cas_x_kind_to_victoria"), { when: D5 }),
    { when: D3, say: "victoria", text: "\"This afternoon Pippa has written CLUB FAIR, 2:30 — OPTIONAL. I have not yet decided how I shall opt.\"" },
    { when: D5, say: "victoria", text: "\"Tonight the card says BONFIRE, 7 — STAY AS LONG AS YOU LIKE. I do not know how long that is. I shall find out.\"" },
    { choice: [
      { text: "\"I'm sure your commentary was the best in the class.\"", when: D5, steps: [{ say: "rowan", text: "\"I'm sure your commentary was the best in the class.\"" },
        { say: "victoria", text: "\"You did not hear it.\" Light and exact. \"Please do not tell me kind things you have not checked. I would rather have the true ones, even when they are small.\"" },
        LEARN("victoria_dislike_7"), AFF("victoria", -1, "Told her a kind lie")] },
      { text: "\"Describe a card for me. Any card.\"", steps: [{ say: "rowan", text: "\"Describe a card for me. Any card.\"" }, { say: "victoria", text: "\"Your storm card.\" At once. \"It has a very good sky. The lightning is the wrong blue, but the clouds were painted by somebody who had looked at clouds.\" She folds her hands. \"You may tell the artist, if you meet them.\"" }, LEARN("victoria_7"), AFF("victoria", 1, "Asked her to describe a card")] },
      { text: "\"'A different program' sounds like a compliment.\"", when: D5, steps: [{ say: "rowan", text: "\"'A different program' sounds like a compliment.\"" }, { say: "victoria", text: "\"I have decided that it is one. Ophelia says I may decide such things.\"" }, AFF("victoria", 1, "Called it a compliment")] }] },
    ...CLOSE("victoria", "classes", { desc: true, lines: [{ w: D3, t: "\"'Nothing to fix.' I have read the card four times today. It is unusually good.\"" }, { w: D5, t: "\"Sixty seconds. I could have done sixty minutes. I did not say so; it would have been unkind to Mr. Abernathy.\"" }] })
  ]
});

scene("talk_victoria_club_fair", {
  steps: [
    ...OPEN("victoria", "club_fair", [
      { when: FAIR, text: (s) => MT("victoria")(s) ? "On her bench at the edge of the Quad Victoria sits under her parasol as far from the Club Fair as the Quad allows, watching it as one watches weather out at sea." : "On her bench at the edge of the Quad a girl in ribbons and ruffles sits under her parasol as far from the Club Fair as the Quad allows, watching it as one watches weather out at sea." }]),
    { when: FAIR, say: "victoria", text: "\"A great many people are shouting about clubs. Pippa wrote CLUB FAIR, 2:30 — OPTIONAL on my card. I have opted to observe.\"" },
    { when: NOT(FAIR), say: "victoria", text: "\"There was a Club Fair. I observed it from my bench. Pippa had written OPTIONAL on my card, and I opted.\"" },
    LEARN("victoria_5", "victoria_dislike_3"),
    { say: "victoria", text: "\"The theater club's banner was very good. The letters lean, as people lean when they are hurrying toward something they want. Miss Lafayette painted it. Miss Solberg stood on a trunk below it, which was less good, but more like her.\"" },
    LEARN("eloise_x_theater_banner", "marit_x_theater_recruiter"),
    TELL("victoria", "eloise_x_theater_banner", "marit_x_theater_recruiter"),
    { choice: [
      { text: "\"Is there a club you'd want, if it were quiet?\"", steps: [{ say: "rowan", text: "\"Is there a club you'd want, if it were quiet?\"" }, { say: "victoria", text: "\"A club for sitting by the fountain at four.\" She considers it. \"It would have very few members and no meetings. I should like to be its president.\"" }, LEARN("victoria_x_fountain_club"), AFF("victoria", 1, "Asked what she would want"), NOTE("victoria", "Would found \"a club for sitting by the fountain at four\", with very few members and no meetings.")] },
      { text: "\"Which stall did you like best, from your bench?\"", steps: [{ say: "rowan", text: "\"Which stall did you like best, from your bench?\"" }, { say: "victoria", text: "\"The Judge Circle's. Miss Al-Sayed sat at it for an hour without anybody coming, and did not once look as though she minded. That is very good posture.\"" }] },
      { text: "\"Can I fetch you a leaflet from anywhere?\"", steps: [{ say: "rowan", text: "\"Can I fetch you a leaflet from anywhere?\"" }, { say: "victoria", text: "\"No, thank you. But it was a kind question, and you asked it instead of doing it.\"" }, AFF("victoria", 1, "Asked instead of doing")] }] },
    ...CLOSE("victoria", "club_fair", { desc: true, lines: [{ w: FAIR, t: "\"Still observing. It is very loud weather today.\"" }] })
  ]
});

scene("talk_victoria_bonfire", {
  steps: [
    ...OPEN("victoria", "bonfire", [
      { when: D5, text: (s) => MT("victoria")(s) ? "On a log at the edge of the fire Victoria sits perfectly straight with her parasol open against the sparks. Two logs behind her, an older girl with chopped blond hair is pretending to be there by coincidence." : "On a log at the edge of the fire a girl in ribbons and ruffles sits perfectly straight with her parasol open against the sparks. Two logs behind her, an older girl with chopped blond hair is pretending to be there by coincidence." }]),
    { when: D5, say: "victoria", text: "\"Pippa wrote BONFIRE, 7 — STAY AS LONG AS YOU LIKE. I asked what 'as long as I like' meant. She said I would know.\" A pause. \"I do not know yet. I am finding out.\"" },
    Object.assign({}, LEARN("victoria_5"), { when: D5 }),
    { when: D5, say: "victoria", text: "\"The fire is a beautiful color at the center: the blue of the ribbon I wore last Tuesday. Miss Lafayette agrees. She is painting it with her fingers.\"" },
    Object.assign({}, LEARN("victoria_6", "eloise_x_bonfire_paintings"), { when: D5 }),
    { when: D5, choice: [
      { text: "\"Is the noise all right?\"", steps: [{ say: "rowan", text: "\"Is the noise all right?\"" }, { say: "victoria", text: "\"No. But the fire is worth it.\" She tilts the parasol a fraction. \"Thank you for asking before the noise became worse, and not after.\"" }, LEARN("victoria_dislike_3"), AFF("victoria", 1, "Asked about the noise")] },
      { text: "\"Your sister's two logs back.\"", when: KN("victoria_8"), steps: [{ say: "rowan", text: "\"Your sister's two logs back.\"" }, { say: "victoria", text: "\"Yes. She is being somewhere near.\" She does not turn round. \"She believes I have not seen her. I have let her believe it for eight years. It is a gift. I shall not look. It would spoil it for her.\"" }, LEARN("victoria_x_lets_ophelia_believe", "victoria_8"), AFF("victoria", 1, "Noticed her sister"), NOTE("victoria", "Lets her sister Ophelia believe she has not seen her \"being somewhere near\": \"It is a gift.\"")] },
      { text: "\"Sitting like that, you look like a doll somebody put on a log.\"", steps: [{ say: "rowan", text: "\"Sitting like that, you look like a doll somebody put on a log.\"" },
        { say: "victoria", text: "\"Is that a joke?\" She considers it. \"If it is, I should like you to explain it. And if it is the kind one has to explain, I should rather you had not made it.\"" },
        LEARN("victoria_dislike_2"), AFF("victoria", -1, "Made a joke at her expense")] }] },
    { when: D6, say: "victoria", text: "\"I stayed at the bonfire for one hour and fifty minutes. That was as long as I liked.\" She reports it as if it were the discovery of a small country. \"I did not know it would be a number.\"" },
    Object.assign({}, LEARN("victoria_x_as_long_as_liked"), { when: D6 }),
    { when: D6, say: "victoria", text: "\"Today the card says TOWN, 2 — MAISON TOPDECK. I am to be measured. Pippa has underlined MEASURED twice, so that I shall not be surprised by the tape.\"" },
    { when: D6, choice: [
      { text: "\"One hour fifty is a good number.\"", steps: [{ say: "rowan", text: "\"One hour fifty is a good number.\"" }, { say: "victoria", text: "\"I thought so too. I have asked Pippa to write it down, so that I shall know next time.\"" }, AFF("victoria", 1, "Liked her number")] },
      { text: "Say nothing, and let her keep it.", steps: [] }] },
    ...CLOSE("victoria", "bonfire", { desc: true, lines: [{ w: D5, t: "\"The sparks went up past the parasol. They did not touch it. I found that very courteous of them.\"" }] })
  ]
});

scene("talk_victoria_town", {
  steps: [
    ...OPEN("victoria", "town"),
    // Anprobe um zwei (ab 14:00 steht sie in der Boutique), Night Market ab sechs
    { when: AND(D6, BEF(14)), say: "victoria", text: "\"Maison Topdeck has a cloth the color of a pigeon's neck when it turns. At two Madame will measure me for a coat in it.\" With satisfaction: \"I have asked for it to take a long time.\"" },
    { when: AND(D6, AFT(14)), say: "victoria", text: "\"Maison Topdeck has a cloth the color of a pigeon's neck when it turns. Madame has measured me for a coat in it. It will take eleven weeks.\" With satisfaction: \"I asked for it to take a long time.\"" },
    Object.assign({}, LEARN("victoria_x_pigeon_coat"), { when: D6 }),
    { when: D6, say: "victoria", text: (s) => "\"" + (NM(s) ? "Pippa has gone to lie on the ground under the lanterns at the Night Market." : "Tonight Pippa will lie on the ground under the lanterns at the Night Market.") + " I shall not go. Too many people, and the lanterns would be too many colors at once.\"" },
    Object.assign({}, LEARN("victoria_dislike_3"), { when: D6 }),
    { when: D7, say: "victoria", text: "\"Today is Sunday. Tea with Miss Montclair at four, under the parasol. She is a lady, and speaks to me as one. And the card says BEACH, 1 — SHOES OPTIONAL. I have not yet decided about the shoes.\"" },
    Object.assign({}, LEARN("victoria_x_tea_jessica"), { when: D7 }),
    { choice: [
      { text: "\"Change of plan. Come to the Night Market with me instead.\"", when: D6, steps: [{ say: "rowan", text: "\"Change of plan. Come to the Night Market with me instead.\"" },
        { text: "Her hands tighten on the handle of the parasol." },
        { say: "victoria", text: "\"The card does not say Night Market.\" Quite even, with some effort. \"I am sorry. I cannot change it today. Perhaps you could ask me on a card, some time. In advance.\"" },
        LEARN("victoria_dislike_4"), AFF("victoria", -1, "Changed her plans")] },
      { text: "\"Pigeon's neck. That's a good color.\"", when: D6, steps: [{ say: "rowan", text: "\"Pigeon's neck. That's a good color.\"" }, { say: "victoria", text: "\"It is two colors that have agreed to take turns. Like a well-run household.\"" }, LEARN("victoria_x_pigeon_coat"), AFF("victoria", 1, "Liked the color"), NOTE("victoria", "Is being measured for a coat in a cloth \"the color of a pigeon's neck when it turns\", and asked for it to take a long time.")] },
      { text: "\"Ask Pippa to put one lantern on your card. Just one, from far away.\"", when: D6, steps: [{ say: "rowan", text: "\"Ask Pippa to put one lantern on your card. Just one, from far away.\"" }, { say: "victoria", text: "\"One lantern. From far away.\" She nods slowly. \"That would be a different thing from the Night Market. I might like that.\"" }, AFF("victoria", 1, "Suggested something she could manage")] },
      { text: "\"Shoes on, I'd say.\"", when: D7, steps: [{ say: "rowan", text: "\"Shoes on, I'd say.\"" }, { say: "victoria", text: "\"Then we agree. Sand is for people who enjoy sand.\"" }] }] },
    ...CLOSE("victoria", "town", { desc: true, lines: [{ w: AND(D6, AFT(14)), t: "\"Eleven weeks. I have counted them. Pippa has drawn a very small coat at the end of the last one.\"" }] })
  ]
});

scene("talk_victoria_beach", {
  steps: [
    ...OPEN("victoria", "beach", [
      { text: (s) => MT("victoria")(s) ? "Victoria sits under her parasol on a folding chair at Driftwood Cove, fully dressed, shoes on, ankles crossed, entirely content." : "A girl in ribbons and ruffles sits under her parasol on a folding chair at Driftwood Cove, fully dressed, shoes on, ankles crossed, entirely content." }]),
    { say: "victoria", text: "\"The card says BEACH, 1 — SHOES OPTIONAL. I have kept them on. It is my option.\" A long pause. \"The sea is the color of the inside of a mussel shell. Nobody has painted it correctly yet. Miss Lafayette is trying.\"" },
    LEARN("victoria_5"),
    { say: "victoria", text: "\"Miss Aldane has blown her whistle forty times. Each one makes me blink. But she is keeping everybody alive, so I have decided to forgive the whistle.\"" },
    { choice: [
      { text: "Offer her your arm. \"Walk down to the water? Shoes on.\"", steps: [{ say: "victoria", text: "\"Shoes on.\" She considers the sand, the distance, the offered arm. Then she takes it." }, LEARN("victoria_like_5"), { text: "You walk her to the edge of the wet sand and stop exactly there. She watches the water come up to an inch from her shoes, and go back, and come up again." }, { say: "victoria", text: "\"It knows where to stop. Thank you for knowing too.\"" }, AFF("victoria", 2, "Offered her his arm")] },
      { text: "\"Are you enjoying it?\"", steps: [{ say: "rowan", text: "\"Are you enjoying it?\"" }, { say: "victoria", text: "\"Yes. I did not expect to. I have written 'enjoyed: beach' on the back of the card, in my own hand. Pippa did not suggest it. Nobody did.\"" }, LEARN("victoria_x_writes_on_card"), AFF("victoria", 1, "Asked whether she was enjoying it"), NOTE("victoria", "Wrote \"enjoyed: beach\" on the back of Pippa's card in her own hand. Nobody had suggested it."),
        { choice: [
          { text: "\"You look like you're having the best time of anyone here.\"", steps: [{ say: "rowan", text: "\"You look like you're having the best time of anyone here.\"" }, { say: "victoria", text: "\"I am not.\" Quite plainly. \"The boy who keeps losing the volleyball is. I am having a good time, which is different. Please do not make it bigger to be kind.\"" }, LEARN("victoria_dislike_7"), AFF("victoria", -1, "Made it bigger to be kind")] },
          { text: "\"That's a good thing to write.\"", steps: [{ say: "rowan", text: "\"That's a good thing to write.\"" }, { say: "victoria", text: "\"Yes. I chose it.\"" }] }] }] }] },
    ...CLOSE("victoria", "beach", { desc: true, lines: [{ w: COVE("victoria"), t: "\"The sea is still the inside of a mussel shell. It has not changed its mind. I respect that.\"" }] })
  ]
});

scene("talk_victoria_week2", {
  steps: [
    ...OPEN("victoria", "week2"),
    { say: "victoria", text: "\"The printed sheet has my name in a very small font, in very nearly the same place as last week. Pippa says that is stability. I say it is typography.\"" },
    { say: "victoria", text: "\"Ms. Laurent let me commentate a real practice game with Mr. Abernathy. I said the Hero's cloak was the color of wet slate. Somebody at the back wrote it down.\" A pause. \"I did not know that people wrote down what I said.\"" },
    LEARN("victoria_3"),
    { choice: [
      { text: "\"People should write down what you say.\"", steps: [{ say: "rowan", text: "\"People should write down what you say.\"" }, { say: "victoria", text: "\"Should they?\" She considers it with total seriousness. \"Then I shall try to say things that are worth the ink.\"" }, AFF("victoria", 1, "Took her words seriously")] },
      { text: "\"Is the card still every night?\"", steps: [{ say: "rowan", text: "\"Is the card still every night?\"" }, { say: "victoria", text: "\"Every night. P. writes tomorrow's tonight.\" A pause. \"Now and then I write one line on it myself. Last night it was 'Fountain, four o'clock.' Pippa did not cross it out.\"" }, LEARN("victoria_x_writes_on_card", "victoria_5"), AFF("victoria", 1, "Asked about the card"), NOTE("victoria", "Has begun adding lines of her own to Pippa's card: \"Fountain, four o'clock.\"")] }] },
    ...CLOSE("victoria", "week2", { desc: true, lines: ["\"Good day. The card is in my pocket. Today it has been right about everything.\""] })
  ]
});


// ───────── Plätze (STORY.talkAt) ─────────
// Jede Figur steht zu einer Zeit nur an EINEM Ort: Ein Platz hier gilt nur, solange dieselbe Figur nicht anderswo als Figur einer
// Geschichtsszene steht (Stränge 41–44, Placement-Nachmittag usw.; ambient- und talk-Plätze zählen nicht), sie Rowan nicht folgt
// und, am Truth-or-Dare-Abend ab 21:30, nicht am Feuer sitzt. Ereignis-Plätze (EV) haben Vorrang vor den Lückenfüllern (FILL)
// derselben Figur. Ab Tag 2 weicht der Tagesplan aus 91-ambient.js automatisch, solange hier ein Platz gilt.
let OTH = null;
const others = (id) => { if (!OTH) { OTH = {}; for (const l of Object.values(L)) for (const o of l.objects || [])
  if (o.sprite && !o._amb && !/^talk_/.test(String(o.id || ""))) (OTH[o.sprite] = OTH[o.sprite] || []).push(o); } return OTH[id] || []; };
const shown = (o, s) => { try { return typeof o.when === "function" ? !!o.when(s) : (typeof cmpCond === "function" && o.when != null ? !!cmpCond(s, o.when) : false); } catch (e) { return false; } };
const todLate = (s) => !!(STORY.days && STORY.days.todTonight && STORY.days.todTonight(s)) && (s.minutes >= 1290 || s.minutes < 330);
const FREE = (id) => (s) => !others(id).some(o => shown(o, s)) && !(s.flags || {})["follow_" + id] && !todLate(s);
const at = H.at, hours = H.hours, both = H.both;
const EVW = {};   // Ereignis-Bedingungen je Figur (für den Vorrang vor den Lückenfüllern)
const PUT = (id, lid, spot, when, tag) => STORY.talkAt.push({ id, lid, spot, tag: "g3_" + tag, when: both(when, FREE(id)) });
const EV = (id, lid, spot, when, tag) => { (EVW[id] = EVW[id] || []).push(when); PUT(id, lid, spot, when, tag); };
const FILL = (id, lid, spot, when, tag) => PUT(id, lid, spot, (s) => when(s) && !(EVW[id] || []).some(w => w(s)), tag);
const WEEKDAY = (s) => s.day >= 2 && ((s.day - 1) % 7) <= 4;

// Tag 1 nach den Placements (bis 18:00): die Rare Hall kommt aus Dome 2 und verteilt sich
const PP = at("post_placement");
EV("eberhart", "gym", ["campus_sw", 46, 17], PP, "pp");                       // vor der (noch verschlossenen) Turnhalle, mischt
EV("mikoto", "main_gate", ["gate", 21, 18], PP, "pp");                         // auf den Stufen der Rare Hall, mit der Möwe
EV("marit", "main_gate", ["gate", 36, 9], PP, "pp");                           // unter dem Torbogen (Echo)
EV("noor", "rare_lobby", ["gate__0", 12, 13], both(PP, hours(0, 17.5)), "pp"); // unter den zwölf Hausregeln in der Lobby
EV("noor", "main_gate", ["gate", 15, 19], both(PP, hours(17.5, 18)), "pp2");   // die Lobby schließt um 17:30: vor der Tür
EV("teobalt", "commons_beach", ["commons", 27, 26], PP, "pp");                 // hinter der Bungalow-Reihe, Liste AS FOUND · PERMITTED? · BY WHOM
EV("sunny", "commons_shore", ["commons", 37, 42], PP, "pp");                   // in der Bucht hinter der Reihe
EV("rafa", "commons_kitchen", ["commons__0", 10, 6], PP, "pp");                // in Mamas Küche, Paprika
EV("cas", "ferry_dock", ["gate", 33, 36], PP, "pp");                           // am Anleger der Academy, die Fähre legt ab
EV("eloise", "tide_pools", ["tide", 27, 31], PP, "pp");                        // weit draußen bei den Gezeitentümpeln
EV("junho", "quad", ["campus_core", 27, 26], PP, "pp");                        // unter dem Ladder Board, Register
EV("pippa", "great_arena", ["campus_west", 24, 41], PP, "pp");                 // unterhalb der Arena, wartet auf Georgie (außerhalb des Dome-Vorplatzes)
EV("victoria", "quad", ["campus_core", 33, 35], PP, "pp");                     // ihre Bank im Schatten
// Tag 1 abends (die Commons essen bei Mama; die Rare Hall hat ihren eigenen Speisesaal und ist danach draußen)
const E1 = both(at("evening1"), hours(18, 23));
EV("eberhart", "main_gate", ["gate", 37, 11], E1, "e1");                       // prüft das Tor
EV("mikoto", "main_gate", ["gate", 22, 18], E1, "e1");                         // wartet auf den Stufen, bis bei Eberhart das Licht aus ist
EV("pippa", "main_gate", ["gate", 16, 19], E1, "e1");                          // schreibt Victorias Karte für morgen
EV("victoria", "main_gate", ["gate", 14, 19], E1, "e1");
EV("marit", "commons_shore", ["commons", 51, 35], E1, "e1");                   // Sonnenuntergang am Commons-Strand
EV("cas", "lighthouse", ["lighthouse", 38, 27], E1, "e1");                     // das Leuchtfeuer geht an
EV("rafa", "commons_kitchen", ["commons__0", 12, 7], E1, "e1");                // nach dem Essen beim Abtrocknen
EV("teobalt", "quad", ["campus_core", 24, 32], E1, "e1");                      // schreitet den Quad ab
EV("junho", "quad", ["campus_core", 26, 26], E1, "e1");                        // testet sein Register im schlechten Licht
EV("noor", "quad", ["campus_core", 34, 33], E1, "e1");                         // am Brunnen, liest
EV("eloise", "commons_shore", ["commons", 20, 37], E1, "e1");                  // malt den Sonnenuntergang
EV("sunny", "commons_shore", ["commons", 34, 40], both(E1, hours(18, 19)), "e1"); // sechs Uhr: ihre Bahnen in der Bucht
// Tag 2, 07:30–08:55: das Board klappert die First-Years hoch (Orientation um 9)
const BRD = both(at("day2"), hours(7.5, 8.92));
EV("junho", "quad", ["campus_core", 27, 26], BRD, "brd");
EV("teobalt", "quad", ["campus_core", 29, 27], BRD, "brd");
EV("eberhart", "quad", ["campus_core", 25, 27], BRD, "brd");
EV("marit", "quad", ["campus_core", 31, 27], BRD, "brd");
EV("mikoto", "quad", ["campus_core", 33, 26], BRD, "brd");
// Tag 3, 14:30–17:00: Club Fair, Stände um den Brunnen
const CF = both(at("club_fair"), FAIR);
EV("marit", "quad", ["campus_core", 31, 27], CF, "cf");                        // Theater-Club, auf dem Koffer
EV("eloise", "quad", ["campus_core", 28, 27], CF, "cf");                       // malt das Banner des Theater-Clubs
EV("teobalt", "quad", ["campus_core", 32, 27], CF, "cf");                      // mit Pilars Klemmbrett
EV("mikoto", "quad", ["campus_core", 38, 27], CF, "cf");                       // zwischen Gartenclub und Swim Squad
EV("noor", "quad", ["campus_core", 40, 29], CF, "cf");                         // Judge Circle
EV("sunny", "quad", ["campus_core", 42, 31], CF, "cf");                        // Swim Squad, auf dem Rettungsschwimmerstuhl
EV("cas", "quad", ["campus_core", 46, 29], CF, "cf");                          // am Stand von The Top Deck
EV("pippa", "quad", ["campus_core", 34, 32], CF, "cf");                        // Foto-Club
EV("rafa", "quad", ["campus_core", 38, 33], CF, "cf");                         // Maisbrot vom Blech
EV("junho", "quad", ["campus_core", 24, 30], CF, "cf");                        // Design Guild
EV("victoria", "quad", ["campus_core", 33, 35], CF, "cf");                     // ihre Bank, so weit weg wie möglich
EV("eberhart", "quad", ["campus_core", 23, 34], CF, "cf");                     // am Rand, lehnt Flugblätter ab
// Tag 5, 19:00–22:30: Commons Bonfire Mixer (Fionas Truth or Dare hat seinen eigenen Abend, Tag 3)
const BF = both(at("bonfire"), (s) => s.day === 5 && s.minutes >= 1140 && s.minutes < 1350);
EV("marit", "bonfire_pit", ["commons", 40, 33], both(BF, BF_IN), "bf");         // erst nach ihrem Auftritt (19:20)
EV("cas", "bonfire_pit", ["commons", 39, 35], BF, "bf");
EV("rafa", "bonfire_pit", ["commons", 37, 33], BF, "bf");                      // am Grill
EV("sunny", "bonfire_pit", ["commons", 45, 35], BF, "bf");                     // nass aus dem Meer
EV("pippa", "bonfire_pit", ["commons", 41, 36], BF, "bf");
EV("victoria", "bonfire_pit", ["commons", 36, 35], BF, "bf");                  // Schirm gegen die Funken
EV("mikoto", "bonfire_pit", ["commons", 35, 34], BF, "bf");
EV("teobalt", "bonfire_pit", ["commons", 44, 33], BF, "bf");                   // Feuer-Rota am Holzstapel
EV("eloise", "bonfire_pit", ["commons", 33, 33], BF, "bf");
EV("noor", "bonfire_pit", ["commons", 31, 34], BF, "bf");                      // am Rand des Lichts
// Tag 6: erster Stadtsamstag. Teobalt trägt morgens die Ausfahrten am Tor ein; abends Night Market im alten Zollhof (bis zum letzten Wagen 21:30)
EV("teobalt", "main_gate", ["gate", 33, 13], both(at("town"), (s) => s.day === 6 && s.minutes < 720), "tw");
const NMT = both(at("town"), (s) => NM(s) && s.minutes < 1290);
EV("rafa", "night_market", ["harbour", 24, 16], NMT, "nm");                    // Gewürzstand
EV("marit", "night_market", ["harbour", 30, 15], NMT, "nm");                   // mit Laterne
EV("pippa", "night_market", ["harbour", 34, 15], NMT, "nm");                   // liegt unter den Laternen
EV("cas", "night_market", ["harbour", 42, 15], NMT, "nm");
EV("mikoto", "night_market", ["harbour", 33, 19], NMT, "nm");
EV("eloise", "night_market", ["harbour", 47, 16], NMT, "nm");
EV("sunny", "night_market", ["harbour", 27, 19], NMT, "nm");                   // nach der Schicht mit dem Sechs-Uhr-Wagen
// Tag 7, 13:30–18:00: Beach Day an der Driftwood Cove
const BD = both(at("beach"), (s) => s.day === 7 && s.minutes >= 810 && s.minutes < 1080);
EV("sunny", "beach_cove", ["tide", 47, 33], BD, "bd");                         // Rettungsschwimmerstuhl
EV("pippa", "beach_cove", ["tide", 42, 36], BD, "bd");
EV("marit", "beach_cove", ["tide", 50, 35], BD, "bd");
EV("cas", "beach_cove", ["tide", 54, 36], BD, "bd");
EV("rafa", "beach_cove", ["tide", 43, 38], BD, "bd");                          // Picknick-Tisch
EV("eloise", "beach_cove", ["tide", 56, 34], BD, "bd");
EV("mikoto", "beach_cove", ["tide", 47, 39], BD, "bd");
EV("teobalt", "beach_cove", ["tide", 41, 34], BD, "bd");                       // Sonnencreme-Rota
EV("junho", "beach_cove", ["tide", 52, 39], BD, "bd");                         // am Volleyballnetz
EV("victoria", "beach_cove", ["tide", 53, 38], BD, "bd");
EV("noor", "beach_cove", ["tide", 36, 39], BD, "bd");                          // geht die Wasserlinie ab
// Lücken im Tagesplan (ab Tag 2), wenn kein Ereignis die Figur woanders hinführt
FILL("rafa", "commons_kitchen", ["commons__0", 11, 5], (s) => s.day >= 2 && s.minutes >= 900 && s.minutes < 1080, "kit");   // ersetzt die Zeile aus 91 (dort x 20, außerhalb der Küche)
FILL("mikoto", "main_gate", ["gate", 21, 18], (s) => WEEKDAY(s) && s.minutes >= 840 && s.minutes < 1080, "steps");
FILL("eloise", "commons_shore", ["commons", 20, 37], (s) => s.day >= 2 && s.minutes >= 1020 && s.minutes < 1140, "sunset");
FILL("teobalt", "rare_lobby", ["gate__0", 10, 13], (s) => s.day >= 2 && s.minutes >= 1080 && s.minutes < 1260, "eve");
FILL("eberhart", "gym", ["campus_sw__3", 14, 6], (s) => s.day >= 2 && s.minutes >= 420 && s.minutes < 510, "dawn");

// ── Orts-Prüfung (Runde 10): Szenen, deren Hauptteil nur an einem Ort stimmt (Beach Day an der Cove). Steht die Figur woanders
//    (vorher auf dem Campus, abends Lobby/Quad/Leuchtturm), springt die Szene zum Wiedersehens-Teil (again: Smalltalk-Vorrat);
//    der Hauptteil bleibt für das Treffen an der Cove offen (_seen wird nicht gesetzt). Wer die Figur noch nicht kennt, lernt sie
//    erst kennen (MEETS). STORY.talkHelp.place (06-talk.js) sieht, wo die Figur gerade auf der Karte steht.
const GATE = (key, id, lid) => { const sc = STORY.scenes[key]; if (!sc || !Array.isArray(sc.steps)) return;
  sc.steps.splice(1, 0, { when: (s) => !!H && !!H.at_ && !!H.place(id, s) && !H.at_(id, lid)(s), jump: "gate_off" });
  sc.steps.push({ end: true }, { label: "gate_off" }, { when: NEW(id), jump: "gate_meet" }, { jump: "again" },
    { label: "gate_meet" }, ...(MEETS[id] || []), { jump: "again" }); };
["mikoto", "teobalt", "junho", "cas", "eloise", "sunny", "pippa", "victoria", "rafa"].forEach((id) => GATE("talk_" + id + "_beach", id, "beach_cove"));

})(defineWorld, defineScene);
</script>
