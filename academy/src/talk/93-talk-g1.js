<script>/* 93-talk-g1.js */
// GESPRÄCHSSTUFEN, Gruppe 1 (Commons, Bungalows 2–4): Freya, Hedda, Trixie · Inya, Livvie, Rana · Maisie, Fiona, Leona.
// Rahmen: 06-talk.js (Stufen, STORY.talkAt) und 99-talk-route.js (Szenenwahl, Plätze). Je Figur eine Szene talk_<id>_<stufe>
// für post_placement, evening1, day2, classes, club_fair, bonfire, town, beach, week2; tod für die fünf aus Fionas Kreis
// (Fiona, Freya, Hedda, Maisie, Leona). Erneutes Ansprechen derselben Stufe: Flag talk_<id>_<stufe>_seen, danach eine kurze Zeile.
// Für Trixie, Inya, Livvie und Rana (nicht im Kreis) leitet talk_<id>_tod auf die Stufe nach Datum weiter (BASE unten):
//   99-talk-route.js fiele in der tod-Stufe sonst auf week2 zurück, auch am Tag 6 oder 7.
// Was Rowan bei Bonfire, Stadtsamstag, Night Market und Beach Day nicht sicher gesehen hat (Testfassung: keine Ereignisszenen),
// erzählen die Figuren selbst oder fragen danach.
// ZWEI MODI (Wunsch des Autors, Runde 9):
//   · Tag 1 (post_placement, evening1): längere Gespräche mit Inhalt — Placement-Ergebnisse (eigene und Rowans), der Tag
//     (Fähre: scenesDone.ferry_<id>, Hausverteilung, Begegnungen laut Flags), Mitbewohner; hier darf noch Neues über die Figur
//     herauskommen (LEARN). Herausforderungen fügt die Hülle (99-talk-route.js) an, hier keine eigenen.
//   · Ab Tag 2 vor allem situativ: Austausch über die Lage, dezente Tipps (UP unten: was als Nächstes ansteht, nach
//     calendar.EVENTS; wo jemand gerade ist, nach 91-ambient.js PLAN, immer mit „usually“) und Smalltalk (Wetter, Karten,
//     bekannte Decks, Ladder, Clubs, Battle Team). Persönliche Inhalte (Herkunft, Familie, Vorlieben, Geschichten) DÜRFEN weiter
//     vorkommen, im Hauptteil oder als eigene Antwortoption; die vorhandenen stehen dort mit LEARN. Für neue bevorzugt offene
//     Fakten der Master-Liste nehmen (python3 tools/knowledge_report.py --open --char <id>), statt neue zu erfinden. Was eine
//     Zeile voraussetzt, bekommt eine KNOWS/Flag-Bedingung. Wiederholte Besuche: POOL(id, Zeilen) — 4–8 Zeilen je Figur, nach
//     Zustand gefiltert, reihum gewählt (Tag, Uhrzeit, Besuchszähler s.vars.talk_pool_<id>).
// Neue Flags: talk_<id>_<stufe>_seen; trixie_moth_court (Rowan kennt den Plan einer Motten-Familie), livvie_town_rare (Livvie hat
//   ihre Rare in der Stadt verkauft), rana_tutor_known (Rowan weiß von Ranas Nachhilfe am Küchentisch), hedda_gull_count
//   (Rowan hat mit Hedda Möwen gezählt), maisie_bench_held (hat Maisie an der Werkbank geholfen), leona_rule_asked (hat Leona nach
//   einer Knox-Regel gefragt), inya_rematch_promised (Rowan hat Inya ein Rematch zugesagt; eingelöst: inya_steps_game,
//   inya_game_paid, siehe INYA_OWED), leona_asked_in (Rowan hat Leona an Tag 1 in der Library gefragt, wie sie hereingekommen ist). Mitgesetzt (wie auf der Fähre):
//   leona_said_novels, leona_said_knox (Leona hat ihre Krimis bzw. Knox erklärt), chat_inya_3 (Inya hat vom Verlust-Notizbuch erzählt).
// VERTRAUTHEIT UND WIEDERHOLUNGEN (Autor): An Tag 1 kennen sich die Figuren erst seit dem Morgen (Ausnahmen nur laut Bibel, bonds
//   mit from: 0, z. B. Inya und Georgie). Urteile über Gewohnheiten oder Charakter anderer daher nur als erster Eindruck, Vermutung
//   oder Beobachtung von heute. Was Rowan schon gehört haben kann (KNOWS, Flag, scenesDone, z. B. Fähre, Inselszenen, die Zeilen
//   gleich nach einem Placement-Spiel in 47-placement-afternoon.js: pl2_<id>, pl3_opp, AFTER-Szenen), wird nicht noch einmal
//   erzählt: dann steht eine Rückbezug-Fassung daneben (Fundstellen: data/knowledge/k36.json).
// Weitere Flags (Runde Vertrautheit): fiona_said_story_time (Fiona hat am Tag 5 vorab die Zeit ihrer Geistergeschichte genannt).
// Plätze (unten, STORY.talkAt): Tag 1 nach den Placements bis 18:00 und am Abend; ab Tag 2 Ergänzungen zum Tagesplan aus
//   91-ambient.js (Board am Morgen von Tag 2 und Tag 8, Club Fair, Bonfire, Stadtsamstag, Night Market, Beach Day, Abende).
//   Jeder Platz gilt nur, wenn dieselbe Figur nicht gerade anderswo als Figur einer Szene steht (Stränge 41–44, 90-people.js);
//   die Zeilen aus 91-ambient.js weichen ihrerseits automatisch, solange ein Platz hier gilt.
(function (world, scene) {
const W = STORY.world, L = W.locations, EPO = STORY.epoch;
const DAYS = () => STORY.days || { todTonight: () => false };

// ── Plätze ──
const HR = (a, b) => (s) => s.minutes >= a * 60 && s.minutes < b * 60;
const EP = (...e) => (s) => e.indexOf(EPO(s)) >= 0;
const DAY = (...d) => (s) => d.indexOf(s.day) >= 0;
const FROM = (d) => (s) => s.day >= d;
const NOTDAY = (...d) => (s) => d.indexOf(s.day) < 0;
const D1 = (s) => s.day === 1;
const TODLATE = (s) => !!DAYS().todTonight(s) && s.minutes >= 1290;     // am Truth-or-Dare-Abend sitzen ab 21:30 alle am Feuer
let OTH = null;
const busy = (id, s) => {
  if (!OTH) { OTH = {}; for (const l of Object.values(L)) for (const o of l.objects || []) if (o.sprite && !o._amb && !/^talk_/.test(String(o.id))) (OTH[o.sprite] = OTH[o.sprite] || []).push(o); }
  return (OTH[id] || []).some(o => { try { return typeof o.when === "function" ? !!o.when(s) : false; } catch (e) { return false; } });
};
const PUT = (id, lid, spot, ...conds) => STORY.talkAt.push({ id, lid, spot, tag: "g1_" + STORY.talkAt.length, when: (s) => conds.every(c => c(s)) && !TODLATE(s) && !busy(id, s) });
const PP = [EP("post_placement")], EV = [EP("evening1"), HR(18, 23)];
const CORE = (x, y) => ["campus_core", x, y], COM = (x, y) => ["commons", x, y];

// Tag 1, nach den Placements (bis 18:00): zurück an die Reihe, ein paar über den Campus verstreut
PUT("freya", "commons_shore", COM(20, 42), ...PP);                       // bis zu den Knien im Wasser hinter der Reihe
PUT("hedda", "quad", CORE(31, 25), ...PP);                                // Petition gegen die dritte Runde, am Uhrturm-Weg
PUT("trixie", "greenhouse", ["campus_east", 49, 36], ...PP);              // vor dem (heute noch) verschlossenen Gewächshaus
PUT("inya", "commons_beach", COM(22, 24), ...PP);                         // auf den Stufen von Bungalow 3
PUT("livvie", "job_board", ["gate", 56, 30], ...PP);                      // schreibt Zettel durch das Fenster des Job Board ab
PUT("rana", "duel_terraces", ["campus_west", 58, 46], ...PP);             // allein auf den leeren Terrassen
PUT("maisie", "commons_beach", COM(27, 25), ...PP);                       // baut ihre Werkbank auf der Veranda von Bungalow 4
PUT("fiona", "bonfire_pit", COM(43, 33), ...PP);                          // im Palmenschatten an der kalten Feuerstelle
PUT("leona", "library", ["campus_core__0", 22, 12], ...PP);               // Ecke für Ortsgeschichte
// Tag 1, Abend (nach dem Abendessen bis 23:00)
PUT("freya", "commons_beach", COM(16, 25), ...EV);
PUT("hedda", "commons_beach", COM(14, 25), ...EV);
PUT("trixie", "commons_beach", COM(17, 24), ...EV);
PUT("inya", "commons_shore", COM(21, 30), ...EV);
PUT("livvie", "commons_kitchen", COM(12, 23), ...EV);
PUT("rana", "commons_shore", COM(8, 42), ...EV);
PUT("maisie", "commons_laundry", COM(54, 24), ...EV);
PUT("fiona", "commons_beach", COM(30, 25), ...EV);
PUT("leona", "commons_beach", COM(32, 24), ...EV);

// Ab Tag 2: Ergänzungen und Ereignisse (Tag und Uhrzeit, nicht die Stufe: am Tag nach Truth or Dare gilt die Stufe „tod“)
// Tag 2, 07:45–09:00: das Board klappert, die First-Years stehen darauf
PUT("freya", "quad", CORE(37, 32), DAY(2), HR(7.75, 9));
PUT("inya", "quad", CORE(38, 33), DAY(2), HR(7.75, 9));
PUT("rana", "quad", CORE(43, 32), DAY(2), HR(7.75, 9));
PUT("livvie", "quad", CORE(40, 33), DAY(2), HR(7.75, 8.5));
// Tag 8, 07:45–08:40: das erste gedruckte Wochenblatt
PUT("inya", "quad", CORE(38, 33), DAY(8), HR(7.75, 8.67));
PUT("rana", "quad", CORE(43, 32), DAY(8), HR(7.75, 8.67));
PUT("hedda", "quad", CORE(36, 34), DAY(8), HR(8, 8.67));
// Morgens: Hedda zählt Vögel am Strand (ab Tag 2), Freya schwimmt (Tag 3, 5 und ab Tag 8 an Werktagen), Freya verkatert nach dem Bonfire
PUT("hedda", "commons_shore", COM(24, 39), FROM(2), NOTDAY(8), HR(6.5, 8.5));
PUT("freya", "commons_shore", COM(18, 42), (s) => s.day === 3 || s.day === 5 || (s.day >= 8 && ((s.day - 1) % 7) <= 4), HR(6.5, 7.5));
PUT("freya", "commons_beach", COM(15, 26), DAY(6), HR(7, 10));
// Abends an der Reihe (nicht am Bonfire-Abend): Trixie am Bienenhotel, Maisie an ihrer Werkbank, Fiona strickt, Livvie spült bei Mama,
//   Rana gibt am Küchentisch heimlich Nachhilfe (ab Tag 3, nicht am Stadtsamstag)
PUT("trixie", "commons_beach", COM(14, 25), FROM(2), NOTDAY(5, 6), HR(19.5, 21.5));
PUT("maisie", "commons_beach", COM(27, 25), FROM(2), NOTDAY(5), HR(19, 21.5));
PUT("fiona", "commons_beach", COM(31, 24), FROM(2), NOTDAY(5), HR(21, 23));
PUT("livvie", "commons_kitchen", COM(12, 23), FROM(2), NOTDAY(5, 6), HR(20, 21.5));
PUT("rana", "commons_kitchen", ["commons__0", 3, 6], FROM(3), NOTDAY(5, 6), HR(20, 22));
// Tag 3, 14:30–17:00: Club Fair auf dem Quad (Stände um den Brunnen)
const FAIR = [DAY(3), HR(14.5, 17)];
PUT("hedda", "quad", CORE(40, 26), DAY(3), HR(14, 17));                   // ihr nicht genehmigter Stand (dreimal versetzt)
PUT("trixie", "quad", CORE(30, 34), ...FAIR);                             // am Stand des Gartenclubs
PUT("inya", "quad", CORE(41, 30), ...FAIR);
PUT("livvie", "quad", CORE(27, 27), ...FAIR);                             // trägt sich überall ein, wo es Geld gibt
PUT("maisie", "quad", CORE(43, 33), ...FAIR);                             // repariert den Projektor am Stand der Top Deck
PUT("fiona", "quad", CORE(32, 35), ...FAIR);
PUT("leona", "quad", CORE(38, 24), DAY(3), HR(15, 17));
PUT("rana", "quad", CORE(46, 36), DAY(3), HR(15.5, 17));                  // am Rand, wenn auf den Brunnenstufen vorgespielt wird
PUT("freya", "quad", CORE(30, 25), DAY(3), HR(14.5, 16));
// Tag 5 abends: Commons Bonfire Mixer an der Bonfire Pit (Freya sitzt ab 19:30 an der Feuerstelle, ab 22:00 auf ihrer Veranda; 41-freya-evenings.js, STORY.evening in 91-ambient.js)
const FIRE = [DAY(5), HR(19, 22)];
PUT("hedda", "bonfire_pit", COM(49, 33), DAY(5), HR(18, 22));
PUT("trixie", "bonfire_pit", COM(47, 37), ...FIRE);
PUT("inya", "bonfire_pit", COM(45, 31), ...FIRE);
PUT("livvie", "bonfire_pit", COM(50, 36), ...FIRE);
PUT("rana", "bonfire_pit", COM(52, 37), ...FIRE);
PUT("maisie", "bonfire_pit", COM(42, 35), ...FIRE);
PUT("fiona", "bonfire_pit", COM(48, 31), ...FIRE);
// Tag 6: Stadtsamstag in Port Mulligan, abends der Night Market (letzter Wagen 21:30)
PUT("freya", "harbor", ["harbour", 16, 23], DAY(6), HR(10, 13));          // am Fischmarkt, vier Schnitte
PUT("hedda", "harbor", ["harbour", 24, 33], DAY(6), HR(11, 15));          // zählt die Möwen am Kai
PUT("inya", "main_street", ["town_north", 34, 22], DAY(6), HR(10, 13));
PUT("livvie", "card_shop", ["town_north__2", 3, 4], DAY(6), HR(10, 14));  // verkauft ihre eine Rare
PUT("rana", "card_shop", ["town_north__2", 9, 13], DAY(6), HR(15, 18));
PUT("trixie", "main_street", ["town_north", 40, 20], DAY(6), HR(11, 16));
PUT("maisie", "pawn_shop", ["town_north", 43, 30], DAY(6), HR(10, 13));   // vor dem Fenster mit dem Taucherhelm
PUT("fiona", "main_street", ["town_north", 45, 16], DAY(6), HR(11, 15));  // vor den Masken in Maison Topdecks Fenster
PUT("inya", "night_market", ["harbour", 31, 13], DAY(6), HR(18, 21.5));
PUT("livvie", "night_market", ["harbour", 36, 12], DAY(6), HR(18, 21.5)); // eine Schicht an einem Spießstand
PUT("trixie", "night_market", ["harbour", 29, 15], DAY(6), HR(18, 21.5));
// Tag 7 nachmittags: Beach Day an der Driftwood Cove
const BEACH = [DAY(7), HR(14, 17.5)];
PUT("inya", "beach_cove", ["tide", 45, 34], ...BEACH);
PUT("freya", "beach_cove", ["tide", 54, 38], ...BEACH);
PUT("hedda", "beach_cove", ["tide", 40, 35], ...BEACH);
PUT("livvie", "beach_cove", ["tide", 47, 32], ...BEACH);                  // verkauft Kaltes aus Mamas Kühlbox
PUT("fiona", "beach_cove", ["tide", 38, 38], ...BEACH);                   // unter einem schwarzen Schirm
PUT("maisie", "beach_cove", ["tide", 50, 34], ...BEACH);
PUT("trixie", "tide_pools", ["tide", 26, 27], DAY(7), HR(13.5, 17.5));
PUT("rana", "commons_shore", COM(7, 42), DAY(7), HR(14, 18));              // allein an der leeren Reihe


// ───────── Szenen ─────────
const OUTSIDE = (s) => typeof CMAP !== "undefined" && !!CMAP && !!CMAP.A && !CMAP.A.inside;
const VIEW = { bg: "@view", when: OUTSIDE };
const AL = (id) => (typeof DATA !== "undefined" && DATA.alias && DATA.alias[id]) || undefined;
const T = (id, text, o) => Object.assign({ say: id, text, alias: AL(id) }, o || {});
const ME = (text) => ({ say: "rowan", text });
const ALL = (...f) => (s) => f.every(g => g(s));
// Romance nach dem Mixer (42b-romance-route.js, 52b-mixer-dance.js): Route, abgelehnte Einladung, Kuss nach dem Date (O-049)
const RROUTE = (id) => (s) => !!(STORY.romance && STORY.romance.route(s) === id);
const RDECL = (id) => (s) => !!s.flags["romance_declined_" + id];
const RKISS = (id) => (s) => !!s.flags["date_kiss_" + id];
const NEW = (id) => (s) => !s.flags["met_" + id];
const FULL = { freya: "Freya Nordlicht", hedda: "Hedda Njord", trixie: "Trixie Hollis", inya: "Inya Bell", livvie: "Livvie Thana", rana: "Rana",
  maisie: "Maisie Voltage", fiona: "Fiona Blackwood", leona: "Leona" };
const INTRO = {
  freya: "\"Freya Nordlicht. Bungalow two.\" A level look. \"You can stop trying to remember. Now you know.\"",
  hedda: "\"Hedda Njord. Bungalow two. Petitions, birds, the stew. In that order.\"",
  trixie: "\"Hello! Trixie. Bungalow two. The bees one.\"",
  inya: "\"Inya. Bell. Bungalow three.\"",
  livvie: "\"Livvie. Thana. Bungalow three. Sorry. Hello.\"",
  rana: "\"Rana. Bungalow three.\" A pause. \"That's all you get.\"",
  maisie: "\"Ey up. Maisie. Bungalow four, the one with the bench.\"",
  fiona: "\"Fiona Blackwood.\" Low and slow, a candle on every syllable. \"Bungalow four.\"",
  leona: "\"Leona. Bungalow four. We may have met. People often aren't sure.\""
};
const SEEN = (id, e) => "talk_" + id + "_" + e + "_seen";
// Anfang: Ansicht, Wiederholung → „again“, Kennenlernen (wenn Rowan die Figur noch nicht kennt)
// _seen ohne Bekanntschaft (99-talk-route.js setzt es ab Tag 15 für week2, O-341): erst Kennenlernen, dann „again“
const SEENK = (id, e) => (s) => !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id];
const IN = (id, e) => [VIEW, { when: SEENK(id, e), jump: "again" }, T(id, INTRO[id], { when: NEW(id) }), MET(id, FULL[id]), { when: (s) => !!s.flags[SEEN(id, e)], jump: "again" }];
const OUT = (id, e, t) => [{ flag: SEEN(id, e) }, { talk: true, time: t || 5 }, { end: true }, { label: "again" }];
// Ortsfassungen (talk_<id>_<stufe>@<lid>, 99-talk-route.js): wie IN, davor ein Satz, wo die Figur steht und was sie tut
//   (known: Rowan kennt sie, stranger: Beschreibung ohne Namen); danach Kennenlernen wie in IN. Ende wie gewohnt mit OUT, nach „again“ eine Wiedersehenszeile.
const HERE = (id, e, known, stranger) => [VIEW, { when: SEENK(id, e), jump: "again" },
  { text: (s) => { const x = s.flags["met_" + id] ? known : stranger; return typeof x === "function" ? x(s) : x; } },
  T(id, INTRO[id], { when: NEW(id) }), MET(id, FULL[id]), { when: (s) => !!s.flags[SEEN(id, e)], jump: "again" }];
// Placements (Tag 1): gegen wen Rowan gespielt hat und wie es ausging (Runde 1 immer Rana; 2 und 3 nach placement_r2/_r3)
const KEY = (id, s) => id === "rana" ? "placement_rana" : (s.vars || {})["placement_r2"] === id ? "placement_r2" : (s.vars || {})["placement_r3"] === id ? "placement_r3" : null;
const WON = (id) => (s) => { const k = KEY(id, s); return !!k && (s.duels || {})[k] === "won"; };     // Rowan hat gewonnen
const LOST = (id) => (s) => { const k = KEY(id, s); return !!k && (s.duels || {})[k] === "lost"; };   // Rowan hat verloren
const NOPLAY = (id) => (s) => !WON(id)(s) && !LOST(id)(s);
const WINS = (s) => PLACEMENT(s).wins;
const RANK = (s) => { const r = PLACEMENT(s).rank; return r ? "number " + r : "the bottom block"; };
const SUPPED = (s) => !!s.flags["supper_done"];
// Zeitfenster der Ereignisplätze (wie oben bei PUT): dann steht die Figur dort, sonst erzählt sie davon
const AT_FAIR = (s) => s.day === 3 && s.minutes >= 870 && s.minutes < 1020;
const AT_FIRE = (s) => s.day === 5 && s.minutes >= 1140 && s.minutes < 1320;
const TOWNDAY = (s) => s.day === 6 && s.minutes >= 600 && s.minutes < 1080;
const MARKET = (s) => s.day === 6 && s.minutes >= 1080 && s.minutes < 1290;
const AT_COVE = (s) => s.day === 7 && s.minutes >= 840 && s.minutes < 1050;
const DAY6AM = (s) => s.day === 6 && s.minutes < 600;
const MONDAY = (s) => s.day >= 8 && (s.day - 1) % 7 === 0;
// Stufe nach Datum, ohne den Vorrang von Truth or Dare (für die Figuren, die nicht im Kreis saßen)
const BASE = (s) => EPO(Object.assign({}, s, { flags: Object.assign({}, s.flags, { tod_attended: false }) }));
const BYDATE = (id) => ["post_placement", "evening1", "day2", "classes", "club_fair", "bonfire", "town", "beach", "week2"].map(e => ({ when: (s) => BASE(s) === e, scene: "talk_" + id + "_" + e }));

// ── Ab Tag 2: Was als Nächstes ansteht (öffentliche Aushänge aus calendar.EVENTS, Zeiten wie dort) ──
// UP(s) → { k: Schlüssel, t: Satzteil ohne Punkt, klein beginnend } oder null. Jede Zeile gilt von [Tag, Minute] bis [Tag, Minute],
// erst ab ihrem Sichtbarkeitstag (visibleFrom) und, bei Geburtstagen, nur wenn Rowan die Figur kennt. Die erste passende gewinnt.
const WDAY = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const ON_ = (s, d, eve) => d === s.day ? (eve ? "tonight" : "today") : d === s.day + 1 ? (eve ? "tomorrow night" : "tomorrow") : "on " + WDAY[(d - 1) % 7];
const CAP = (t) => t ? t.charAt(0).toUpperCase() + t.slice(1) : t;
const MET_ = (id) => (s) => !!(s.flags || {})["met_" + id];
const UPS = [
  ["board", 2, 0, 2, 465, 1, null, () => "the board does its big clatter at quarter to eight, and all thirty-eight of us go up on it"],
  ["orient", 2, 465, 2, 540, 1, null, () => "orientation is at nine in the Lecture Hall"],
  ["tours", 2, 540, 2, 660, 1, null, () => "the campus tours go from the fountain at eleven, by dorm"],
  ["orient2", 2, 660, 2, 840, 1, null, () => "the second half of orientation runs till about two"],
  ["classes", 2, 840, 3, 520, 1, null, (s) => "first bell is at twenty to nine " + ON_(s, 3) + ", and the first class is at nine"],
  ["fair", 3, 520, 3, 870, 2, null, () => "the Club Fair opens on the Quad at half past two"],
  ["fairnow", 3, 870, 3, 1020, 2, null, () => "the sign-up sheets at the fair close at five"],
  ["bonfire", 3, 1020, 5, 1080, 2, null, (s) => "the Bonfire Mixer at the pit is " + ON_(s, 5, true) + ": wood at six, fire at a quarter to seven"],
  ["shell", 5, 1080, 5, 1260, 2, null, () => "the talking shell goes round the fire at nine"],
  ["carts", 5, 1260, 6, 720, 2, null, (s) => "the carts to Port Mulligan leave the main gate on the hour " + ON_(s, 6) + ", nine till twelve"],
  ["market", 6, 720, 6, 1080, 2, null, () => "the Night Market on the old customs yard starts at six"],
  ["lastcart", 6, 1080, 6, 1290, 2, null, () => "the last cart back to the Academy goes at half past nine"],
  ["beach", 6, 1290, 7, 840, 4, null, (s) => "Beach Day at Driftwood Cove is " + ON_(s, 7) + ": lifeguard from two, volleyball at half past"],
  ["surf", 7, 840, 7, 915, 4, null, () => "the first surfing lesson at the cove is at quarter past three"],
  ["sheet", 7, 915, 8, 465, 2, null, (s) => "the first printed ladder sheet goes up by the board at quarter to eight " + ON_(s, 8)],
  ["judge", 8, 465, 8, 1140, 3, null, () => "the Judge Circle meets in Seminar Room 2B at seven tonight"],
  ["teobalt", 8, 1140, 9, 960, 2, MET_("teobalt"), (s) => "there's cake for Teobalt's birthday in the council chamber at four " + ON_(s, 9)],
  ["premiere", 8, 1140, 9, 1170, 4, null, (s) => "The Top Deck goes back on air at seven " + ON_(s, 9, true) + ", doors at half past six"],
  ["trixie", 10, 1080, 10, 1200, 3, MET_("trixie"), () => "there's cake for Trixie at Mama's at about seven"],
  ["movie", 10, 1080, 11, 1200, 6, null, (s) => "movie night is " + ON_(s, 11, true) + " in the student lounge: seats from half past seven, an old pirate film at eight"],
  ["firstfriday", 11, 1200, 12, 1290, 9, MET_("freya"), (s) => "Freya's party at Driftwood Cove is " + ON_(s, 12, true) + ", from half past eight"],
  ["harbormarket", 11, 1200, 13, 840, 8, null, (s) => "the Harbor Market fills Main Street " + ON_(s, 13) + ", half past eight till two"],
  ["inspection", 13, 840, 14, 660, 10, null, (s) => "room inspection on the row is at eleven " + ON_(s, 14)],
  ["storyhour", 14, 660, 15, 1005, 10, null, (s) => "the Founder's Story Hour is " + ON_(s, 15) + " at three, in Chuck's workshop behind the Design Lab"],
  ["practice", 15, 1005, 16, 1275, 8, null, (s) => "open practice on the Terraces is " + ON_(s, 16, true) + " from half past six, and that's where the Freshman Cup sign-up is"],
  ["swimmeet", 16, 1275, 17, 1000, 10, null, (s) => "the inter-dorm swim meet is at the pool " + ON_(s, 17) + ", warm-up at half past two"],
  ["inya", 17, 1000, 18, 1200, 11, MET_("inya"), (s) => "there's cake for Inya at Mama's " + ON_(s, 18, true) + " at seven"],
  ["cup", 18, 1200, 19, 480, 1, null, () => "the Freshman Cup roster goes up on the arena doors at eight tomorrow"],
  ["cupnow", 19, 480, 20, 1050, 1, null, (s) => s.day === 19 ? "the Freshman Cup standings go up at three, and the top eight play in the Great Arena tomorrow from two" : "the Freshman Cup final is at twenty to five in the Great Arena"]
];
// me (Figur): Die sprechende Figur kündigt ihre eigene Feier nicht in der dritten Person an, sie nennt dann den nächsten Termin (oder keinen).
const UP_OWN = { trixie: "trixie", inya: "inya", freya: "firstfriday" };
const UP = (s, me) => { if (!s || s.day < 2) return null; const now = s.day * 1440 + s.minutes;
  for (const [k, d0, m0, d1, m1, vis, need, f] of UPS) {
    if (me && UP_OWN[me] === k) continue;
    if (now < d0 * 1440 + m0 || now >= d1 * 1440 + m1 || s.day < vis) continue;
    if (need && !need(s)) continue;
    return { k, t: f(s) };
  }
  return null; };
STORY.talkUp = UP;   // auch für 93-talk-g2.js
const UPM = (me) => (s) => !!UP(s, me);   // wie UPK(), ohne die eigene Feier der Figur
const UPK = (...k) => (s) => { const u = UP(s); return !!u && (!k.length || k.indexOf(u.k) >= 0); };
// Tageszeiten, Wochentag (Tag 1 = Montag), Rowans Platz auf der Ladder
const DOW = (s) => ((s.day - 1) % 7 + 7) % 7;
const MORN = (s) => s.minutes < 660, AFTN = (s) => s.minutes >= 660 && s.minutes < 1080, EVEN = (s) => s.minutes >= 1080;
const WEEKDAY = (s) => s.day >= 2 && DOW(s) <= 4;
const LADDER = (s) => (s.vars || {}).ladder || 0;
const DK = (id) => (s) => !!(s.flags || {})["deck_known_" + id];
// Wiederholte Besuche ab Tag 2: Pool aus Zeilen (Text, Funktion oder { when, t }), nach Zustand gefiltert und reihum gewählt
const POOL = (id, lines) => [
  { run: (s) => { s.vars = s.vars || {}; s.vars["talk_pool_" + id] = (s.vars["talk_pool_" + id] || 0) + 1; } },
  T(id, (s) => {
    const a = lines.filter(l => typeof l === "string" || typeof l === "function" || !l.when || l.when(s));
    if (!a.length) return "\"Mm.\"";
    const x = a[(s.day * 7 + Math.floor(s.minutes / 90) + ((s.vars || {})["talk_pool_" + id] || 0)) % a.length];
    const t = (x && typeof x === "object") ? x.t : x;
    return typeof t === "function" ? t(s) : t;
  }),
  { time: 1 }
];


// Die Nacht an Freyas Tür (First Friday, Tag 12; 55-first-friday.js ff_walk/ff_door_fail): Freya, Hedda und Trixie reagieren je einmal
// in den Tagen danach (Tag 13–16), im ersten week2-Gespräch, ob Grundfassung oder Wiedersehen (Sprungmarke „ffr“ statt Hauptteil bzw.
// Zeilenvorrat; der Hauptteil bleibt fürs nächste Treffen offen). Ausgänge: ff_door_hedda (lover-Pfad, komisch, Variable ff_door_how:
// boots/line/charm), ff_door_fail (peinlicher Fehltritt vor der Reihe), ff_kept_rule (Rowan hat ihre Regel gehalten). Flags ff_react_<id>.
const FF_OUT = (s) => !!s.flags["ff_door_hedda"] || !!s.flags["ff_door_fail"] || !!s.flags["ff_kept_rule"];
const FFR = (id) => (s) => s.day >= 13 && s.day <= 16 && FF_OUT(s) && !s.flags["ff_react_" + id];
const FFX = (s) => !!s.flags["ff_door_fail"];
const FFK = (s) => !!s.flags["ff_kept_rule"] && !s.flags["ff_door_hedda"] && !s.flags["ff_door_fail"];
const FFHOW = (v) => (s) => (s.vars || {}).ff_door_how === v;
const FFHOW0 = (s) => !(s.vars || {}).ff_door_how;
const DAWNED = (s) => !!s.flags["ff_dawn_done"];
const NOT_ = (f) => (s) => !f(s);

// ════════ FREYA (Bungalow 2) ════════
const FR_FERRY = (s) => !!(s.scenesDone || {})["ferry_freya"];
const F_COLD = (s) => FFX(s) && !s.flags["ff_mended"];   // nach dem Fehltritt vor ihrer Tür: keine Einladungen, nur Höflichkeit
const P_FREYA = [
  { when: F_COLD, t: "\"Vance.\" A nod, exactly as long as a nod has to be. She goes back to looking at the water." },
  { when: (s) => F_COLD(s) && s.minutes >= 1260, t: "\"It's late.\" She doesn't move over on the step. \"Good night, Vance.\"" },
  { when: UPM("freya"), t: (s) => "\"" + CAP(UP(s, "freya").t) + ". I am telling you so you can't say nobody did.\"" },
  { when: MORN, t: "\"Morning, Vance. The sea is cold for another half hour. After that it's soup.\"" },
  { when: AFTN, t: "\"Hot again. I have stopped mentioning it.\" A pause. \"That was me mentioning it.\"" },
  { when: (s) => AFTN(s) && !F_COLD(s), t: "\"Supper at six, and Mama counts the plates. Don't be the empty one.\"" },
  { when: (s) => EVEN(s) && s.minutes < 1260, t: "\"Eighteen people on this row and one good kettle. Wars have started over less.\"" },
  { when: (s) => s.minutes >= 1260 && !F_COLD(s), t: "\"Late. Go to bed or come and sit. Not both.\"" },
  { when: LADDER, t: (s) => "\"Number " + LADDER(s) + ". Twenty places either way, Vance. Pick somebody slow and play him before lunch.\"" },
  { when: (s) => WEEKDAY(s) && s.minutes >= 840 && s.minutes < 1080 && !s.flags.team_pick, t: "\"The Battle Team trains in the Great Arena after three. The stands are open. Nobody on the floor smiles until six.\"" },
  { when: (s) => !!s.flags["met_hedda"] && s.minutes >= 1110 && s.minutes < 1320, t: "\"Hedda is usually in the laundry at this hour, arguing with the machines. The machines are losing.\"" },
  // Rowan hat es beendet (freya_end, 41-freya-evenings.js): zwischen ihnen ist alles gut
  { when: (s) => !!s.flags["freya_ended"], t: "\"Vance. Still friends, still fine, still far too hot.\" A level look. \"Two out of three. Here, that is a good day.\"" }
];
scene("talk_freya_post_placement", {
  steps: [
    ...IN("freya", "post_placement"),
    { text: "Freya stands knee-deep in the water behind the row, trousers rolled, jacket over one arm, looking at the sea as though it had let her down personally." },
    T("freya", "\"It is warm. Even the sea.\" A level look over her shoulder. \"At home you could not stand in it this long. You would lose the feet.\""),
    LEARN("freya_like_3"),
    { when: WON("freya"), say: "freya", text: "\"You beat me, Vance. Round two.\" She reports it like weather. \"I came here to think about it. It isn't working. The water is too warm to think in.\"" },
    { when: (s) => LOST("freya")(s) && !(s.scenesDone || {})["pl2_freya"], say: "freya", text: "\"I beat you in round two. You shook while you were thinking, and then you stopped thinking.\" A small nod. \"That part was good.\"" },
    { when: (s) => LOST("freya")(s) && !!(s.scenesDone || {})["pl2_freya"], say: "freya", text: "\"Round two was mine. I told you what was good about yours.\" A small nod. \"It is still true out here.\"" },
    Object.assign(TELL("freya", "rowan_x_hands_shake"), { when: LOST("freya") }),
    { when: (s) => NOPLAY("freya")(s) && PL_WINS(s, "freya", 3) === 3, say: "freya", text: "\"Snow, three tables in a row. It is not personal. It is weather.\"" },
    Object.assign(LEARN("freya_x_placement"), { when: (s) => NOPLAY("freya")(s) && PL_WINS(s, "freya", 3) === 3 }),
    { when: (s) => NOPLAY("freya")(s) && PL_WINS(s, "freya", 3) < 3, say: "freya", text: "\"Snow, two tables in a row. The last round I don't talk about. Not sober.\"" },
    Object.assign(LEARN("freya_x_placement"), { when: (s) => NOPLAY("freya")(s) && PL_WINS(s, "freya", 3) < 3 }),
    { when: NOPLAY("freya"), say: "freya", text: (s) => ["\"And you, nothing in three. I heard. It is one afternoon, Vance. The board forgets faster than people think.\"",
      "\"And you took one of three. One is a start. Two is a habit.\"",
      "\"And you took two of three. Good. You will be insufferable by the weekend.\"",
      "\"And you took all three. The row has been saying it all afternoon, mostly Nathan.\""][WINS(s)] },
    TELL("freya", "rowan_x_placement_record"),
    { when: FR_FERRY, say: "freya", text: "\"The boat was cooler. Everything was cooler before eleven this morning.\" She considers the horizon. \"I'm told this is the cool season.\"" },
    T("freya", "\"Bungalow two, they gave me. Hedda, Trixie and me. One of them has a megaphone and the other has bees.\" A pause. \"I have the step. It's the best part.\""),
    LEARN("freya_x_dorm", "hedda_x_dorm", "trixie_x_dorm"),
    { choice: [
      { text: "\"How do you swim in it, if it's that warm?\"", steps: [
        ME("\"How do you swim in it, if it's that warm?\""),
        T("freya", "\"Badly. Like a bath with fish in it.\" She considers the horizon. \"There is always a cold part somewhere. I'll find it.\""),
        T("freya", "\"Tonight there is supper. Eighteen of us at one table, Mama says, and a man from the Tower.\" Something like approval. \"Good. I don't do quiet evenings indoors.\""),
        LEARN("freya_dislike_5") ] },
      { text: "\"Where's home, then?\"", when: (s) => !KNOWS(s, "freya_5"), steps: [
        ME("\"Where's home, then?\""),
        T("freya", "\"Frostmark. A mining town on an island so far north the bears have right of way.\" Flat, and faintly amused. \"There is a rifle by every door. Here they have a lifeguard.\""),
        LEARN("freya_5"),
        NOTE("freya", "Grew up in Frostmark, a mining town far in the north, where there is a rifle by every door because of the bears."),
        { choice: [
          { text: "\"Do you miss it?\"", steps: [
            ME("\"Do you miss it?\""),
            T("freya", "\"I miss the cold.\" A long, comfortable silence. \"The rest stays where it is. That's what the rest is for.\"") ] },
          { text: "\"Bears. Really.\"", steps: [
            ME("\"Bears. Really.\""),
            T("freya", "\"Polar. They don't knock. Neither do I. But I apologize afterwards, which is more than a bear does.\""),
            AFF("freya", 1, "Took the bears seriously") ] }
        ] } ] },
      { text: "\"Ice queen of bungalow two, then.\"", steps: [
        ME("\"Ice queen of bungalow two, then.\""),
        T("freya", "\"No.\" Flat and immediate, and the faint amusement goes out of her face. \"Not that one. I have heard it since school.\" She turns back to the sea. \"Find another word, Vance. Or none.\""),
        LEARN("freya_dislike_7"),
        AFF("freya", -2, "Called her ice queen") ] },
      { text: "\"You'll get sunburned standing like that.\"", steps: [
        ME("\"You'll get sunburned standing like that.\""),
        T("freya", "\"I burn, I peel, I go on.\" The faintest smile. \"It's the family method. It works on most things.\""), LEARN("freya_x_burn_peel") ] },
      { text: "Roll up your trousers and wade in beside her.", steps: [
        { text: "You wade in. It is warm, she is right. She says nothing for a long while, and seems to like that you don't either." },
        T("freya", "\"Better,\" she says at last, though it isn't clear what is."),
        T("freya", "\"Three rounds, Vance. Somebody should drink to that tonight.\" A small, wicked tilt of the head. \"I nominate me.\""),
        AFF("freya", 1, "Kept quiet company") ] }
    ] },
    T("freya", "\"Supper is at six. Go and change your shirt. You played three rounds in it.\""),
    ...OUT("freya", "post_placement"),
    T("freya", "\"Still warm,\" she reports, without turning round.")
  ]
});

scene("talk_freya_evening1", {
  steps: [
    ...IN("freya", "evening1"),
    { when: (s) => !SUPPED(s), jump: "before" },
    { text: "Freya sits on the top step of bungalow two with her tie loosened and a glass of something the color of weak tea." },
    T("freya", "\"Three bowls of Mama's stew. Hedda had four and called it a protest.\""),
    { when: (s) => !!s.flags["row_knows_handle"], say: "freya", text: "\"And you are somebody, it turns out. Tomi dropped his pencil. Inya looked at you as if you owed her a game.\" A slow smile. \"Good first night.\"" },
    { when: (s) => !!s.flags["told_row_laundromat"], say: "freya", text: "\"'I fold sheets.'\" She says it the way she would say a good card. \"That was the best true thing at the table. Mine was only weather.\"" },
    { when: (s) => !s.flags["row_knows_handle"] && !s.flags["told_row_laundromat"], say: "freya", text: "\"'Happy to be here.'\" Level. \"Mama liked it. I believed about half. That's a good half.\"" },
    T("freya", "\"To the first night.\" The glass goes up an inch. \"Somebody has to say it.\""),
    LEARN("freya_like_5"),
    { choice: [
      { text: "\"What's in the glass?\"", steps: [
        ME("\"What's in the glass?\""),
        T("freya", "\"From home. Clear, aniseed, and it tastes of licorice and bad decisions.\" She holds it out. \"One finger. It's a first night.\""),
        LEARN("freya_x_aniseed_spirit"),
        { choice: [
          { text: "Take one finger of it.", steps: [
            { text: "It goes down like a cold match and lands warm. She watches your face with professional interest." },
            T("freya", "\"Good. You didn't cough. Most southerners cough.\""),
            AFF("freya", 1, "Drank to the first night") ] },
          { text: "\"I'll pass, thanks.\"", steps: [
            ME("\"I'll pass, thanks.\""),
            T("freya", "\"More for the first night.\" No offense in it at all. \"Saying no plainly is a good habit. Keep it.\"") ] }
        ] } ] },
      { text: "\"Should you be drinking that on the first night?\"", steps: [
        ME("\"Should you be drinking that on the first night?\""),
        T("freya", "\"Should you be asking?\" Level, and one degree cooler. \"I have a mother, Vance. She lives a long way from here. That is where I like her.\""),
        { text: "She drinks, rather pointedly, and looks at the porches instead of at you." },
        LEARN("freya_dislike_1"),
        AFF("freya", -1, "Moralized about her glass") ] },
      { text: "\"Is it always this loud on the row?\"", steps: [
        ME("\"Is it always this loud on the row?\""),
        T("freya", "\"This is quiet. Give it a week.\" She looks along the lit porches. \"One Friday I'm going to throw a party at the cove, and then you'll know what loud is. Bring a cup.\""),
        LEARN("freya_x_cove_party") ] },
      { text: "\"Good night, Freya.\"", steps: [
        ME("\"Good night, Freya.\""),
        T("freya", "\"Good night, Vance.\" A pause. \"The first night on an island is always too short. Don't waste it on worrying about the board.\"") ] }
    ] },
    T("freya", "\"Go to bed. You look like a man who played three rounds.\""),
    { jump: "out" },
    { label: "before" },
    T("freya", "\"You smell it too. The bell is coming.\" She stands, unhurried. \"Go on. I'll be one bench behind you.\""),
    { label: "out" },
    ...OUT("freya", "evening1", 4),
    T("freya", "\"Bed, Vance.\"")
  ]
});

scene("talk_freya_day2", {
  steps: [
    ...IN("freya", "day2"),
    { text: "Freya is pale and very straight this morning, an ice sculpture somebody has buttoned into a red jacket." },
    { when: (s) => s.minutes < 465, jump: "pre" },
    { when: (s) => s.minutes >= 465, say: "freya", text: "\"I read the board. I'm on it. So are you.\" A glance toward the Quad. \"The name at the top has been there two years, and isn't on this island much. Hedda has a leaflet.\"" },
    { when: (s) => s.minutes >= 465, ...LEARN("lilia_x_number_one") },
    { when: UPK(), say: "freya", text: (s) => "\"" + CAP(UP(s).t) + ".\" She says it the way other people read a thermometer." },
    { choice: [
      { text: "\"How's the head?\"", steps: [
        ME("\"How's the head?\""),
        T("freya", "\"Clear. Mama served nothing stronger than tea, and I only brought one bottle to supper.\" Faintly amused. \"A first night is a rehearsal.\""),
        T("freya", "\"It is always clear in the morning.\" A pause. \"That's the trouble with mornings.\""),
        LEARN("freya_8"),
        NOTE("freya", "Says her head is always clear in the morning, which she calls the trouble with mornings.") ] },
      { text: "\"Twenty places either way. Who are you going after?\"", when: (s) => s.minutes >= 465, steps: [
        ME("\"Twenty places either way. Who are you going after?\""),
        T("freya", "\"A second-year with a tower deck. He plays slowly and he thinks I don't notice. I'll play him before he's had his coffee.\"") ] },
      { text: "\"You look pale. Do you want to sit down?\"", steps: [
        ME("\"You look pale. Do you want to sit down?\""),
        T("freya", "\"I look northern.\" A level look. \"I am not a vase, Vance. Nobody has to carry me to a chair.\""),
        LEARN("freya_dislike_3"),
        AFF("freya", -1, "Treated her as fragile") ] },
      { text: "\"How was orientation?\"", when: (s) => s.minutes >= 600, steps: [
        ME("\"How was orientation?\""),
        T("freya", "\"Long. The Chancellor did the Charter, somebody did the ladder.\" A pause. \"I sat at the back with my eyes closed. It's a skill. Where I'm from, speeches are long and the halls are warm.\""),
        LEARN("freya_x_eyes_closed"),
        T("freya", "\"Hedda sat at the front. Between us we heard all of it.\"") ] },
      { text: "\"See you at orientation.\"", when: (s) => s.minutes < 540, steps: [
        ME("\"See you at orientation.\""),
        T("freya", "\"Back row. Hedda wants the front, so the back will be quiet.\" Level. \"I'll listen to the Chancellor with my eyes closed. It's a skill. Where I'm from, speeches are long and the halls are warm.\""),
        LEARN("freya_x_eyes_closed") ] }
    ] },
    ...OUT("freya", "day2"),
    ...POOL("freya", P_FREYA),
    { end: true },
    { label: "pre" },
    T("freya", "\"The board goes at quarter to eight. I'm going to stand at the back and watch everybody find their own name.\""),
    { time: 2 }
  ]
});

// Ortsfassungen (99-talk-route.js): die Grundfassung oben spielt am Board auf dem Quad; an jedem anderen Ort des Tages ein eigenes Gespräch
STORY.talkHome.freya_day2 = ["quad"];
scene("talk_freya_day2@cafeteria", {
  steps: [
    ...HERE("freya", "day2@cafeteria",
      "At the bungalow end of a long table in the Mess, Freya has pushed her tray aside and is reading, one finger keeping her place, while the noise of the whole island goes on around her like weather.",
      "At the bungalow end of a long table in the Mess, a tall girl with an ice-blonde braid has pushed her tray aside and is reading, one finger keeping her place, while the noise goes on around her like weather."),
    T("freya", "\"Vance. Sit, if you're sitting. I'm on a good chapter, and the fish was better than it needed to be.\""),
    T("freya", "\"Free lunch. Half the table is working out what it cost somebody.\" A level look over the book. \"I prefer not to know what things cost. It spoils the taste.\""),
    { choice: [
      { text: "\"What are you reading?\"", steps: [
        ME("\"What are you reading?\""),
        T("freya", "\"A lighthouse keeper who doesn't speak to anybody for two hundred pages.\" Faintly amused. \"I'm enjoying him very much.\"") ] },
      { text: "\"Come and sit at the noisy end. You look a bit on your own.\"", steps: [
        ME("\"Come and sit at the noisy end. You look a bit on your own.\""),
        T("freya", "\"I am on my own. On purpose.\" Level, not unkind. \"It's the only quiet I'll get between here and the porch.\""),
        AFF("freya", -1, "Thought she looked lonely") ] },
      { text: "Sit across from her and say nothing at all.", steps: [
        { text: "You sit down opposite and eat the rest of your rice in silence. She turns two pages. Somewhere far down the hall a tray goes over." },
        T("freya", "Without looking up: \"You can sit quietly. That's rarer than it should be, Vance.\""),
        AFF("freya", 1, "Sat with her without talking"),
        NOTE("freya", "Reads through lunch in the Mess and likes company that can keep quiet.") ] }
    ] },
    ...OUT("freya", "day2@cafeteria"),
    T("freya", "\"Still the good chapter.\" She doesn't look up. \"Tavita will count us soon. He counts like a drum.\""),
    { time: 1 }
  ]
});
scene("talk_freya_day2@gym", {
  steps: [
    ...HERE("freya", "day2@gym",
      "In the shade of the gym wall Freya has found the one bench on the terrace and is lying full length along it, eyes closed, jacket still buttoned, as if the sun were a rumor she has decided not to believe.",
      "In the shade of the gym wall a tall girl with an ice-blonde braid has found the one bench on the terrace and is lying full length along it, eyes closed, jacket still buttoned."),
    T("freya", "\"I said if there was a bench on this tour I'd take it.\" Her eyes stay shut. \"There was. I have.\""),
    T("freya", "\"Twenty seconds of plank on hot concrete, and the coach timed it as if it mattered.\" A pause. \"Where I'm from, we'd call that lying down.\""),
    { choice: [
      { text: "\"You should drink something. The nurse said water.\"", steps: [
        ME("\"You should drink something. The nurse said water.\""),
        T("freya", "\"The nurse said water, sunscreen, sleep.\" One eye opens. \"I've chosen sleep, Vance. I'm doing them in my own order.\""),
        AFF("freya", -1, "Fussed over her in the heat") ] },
      { text: "Sit on the end of the bench and keep a lookout for Tavita.", steps: [
        { text: "She draws her boots up an inch to make room. That is all the invitation you get, and it seems to be plenty." },
        T("freya", "\"Good. Wake me when he starts counting.\" A faint smile. \"Not when he starts thinking about counting.\""),
        AFF("freya", 1, "Kept watch while she rested"),
        NOTE("freya", "Took the one bench on the orientation tour and slept on it in the shade of the gym.") ] },
      { text: "\"The Battle Team trains at three. Going to watch?\"", steps: [
        ME("\"The Battle Team trains at three. Going to watch?\""),
        T("freya", "\"Maybe. From the top row, where it's cool.\" A pause. \"I like watching people work hard. It takes such a lot out of me.\"") ] }
    ] },
    ...OUT("freya", "day2@gym"),
    T("freya", "\"Still lying down, Vance.\" Eyes closed. \"Greenhouse at twenty to. I heard.\""),
    { time: 1 }
  ]
});
scene("talk_freya_day2@spa", {
  steps: [
    ...HERE("freya", "day2@spa",
      "In the spa Freya is stretched out on the bench by the sauna door in a robe, her hair out of its braid and wet, a tin bucket of cold water standing at her feet.",
      "In the spa a tall, pale girl is stretched out on the bench by the sauna door in a robe, her long blonde hair wet, a tin bucket of cold water standing at her feet."),
    T("freya", "\"Vance.\" One eye opens. \"Three hours of tour. I've earned this, and I'm going to have all of it.\""),
    T("freya", "\"Steam, then the bucket, then steam. It's the only sensible thing anybody has shown me today.\" The eye closes. \"Nobody showed me. I found it.\""),
    { choice: [
      { text: "\"Careful. Hot to cold like that can't be good for you.\"", steps: [
        ME("\"Careful. Hot to cold like that can't be good for you.\""),
        T("freya", "\"It's very good for me.\" Level. \"It's only bad for people who weren't raised on it.\""),
        { text: "She tips the bucket over her own feet, deliberately, and does not so much as blink." },
        AFF("freya", -1, "Worried she'd overdo the cold") ] },
      { text: "\"Isn't the Battle Team training right now?\"", steps: [
        ME("\"Isn't the Battle Team training right now?\""),
        T("freya", "\"It is. In the Arena, in the heat, with a coach who times planks.\" Unbothered. \"Somebody should. It doesn't have to be me today.\"") ] },
      { text: "Wait for her nod, then pour the bucket over her feet.", steps: [
        { text: "She nods. You pour. She breathes out slowly, like a door being shut on a cold night." },
        T("freya", "\"Good. You didn't ask if it was too cold.\" A level look. \"It's never too cold.\""),
        AFF("freya", 2, "Poured the cold bucket for her"),
        NOTE("freya", "Spends the afternoon after the tour at the spa: steam, then a bucket of cold water, then steam.") ] }
    ] },
    ...OUT("freya", "day2@spa"),
    T("freya", "\"Steam, bucket, steam.\" Eyes closed. \"The bucket's free after me, Vance. Nobody else in here is brave enough.\""),
    { time: 1 }
  ]
});

scene("talk_freya_classes", {
  steps: [
    ...IN("freya", "classes"),
    { when: (s) => s.day === 3 && s.minutes < 540, jump: "pre" },
    T("freya", "\"Lore and History. Professor Ashdown read out 'The Cuteness Wars' with a perfectly straight face.\" A small nod. \"I approve of her. I'll go again.\""),
    LEARN("freya_x_approves_ashdown"),
    T("freya", "\"Then Coach Delgado, at the Domes. She watched our hands for an hour. Everybody here watches hands.\" Her eyes drop to yours, briefly. \"Yours too, I think.\""),
    { choice: [
      { text: "\"Club Fair's this afternoon.\"", when: (s) => s.day === 3, steps: [
        ME("\"Club Fair's this afternoon.\""),
        T("freya", "\"Half past two, on the Quad. I'm going for the cold things: the swim squad, and anything with a mountain in it.\""),
        T("freya", "\"Sign-up sheets close at five. Don't be the one who wanders past at ten past.\"") ] },
      { text: "\"Bonfire tonight.\"", when: (s) => s.day === 5, steps: [
        ME("\"Bonfire tonight.\""),
        T("freya", "\"Fire at a quarter to seven. I'll bring something to toast with.\" The faintest gleam. \"And somebody to toast.\"") ] },
      { text: "\"What did Delgado say about yours?\"", steps: [
        ME("\"What did Delgado say about yours?\""),
        T("freya", "\"That I play as if I am cold. I said I was. She wrote it down.\""),
        { choice: [
          { text: "\"Maybe she means you could warm up a bit. Let people in.\"", steps: [
            ME("\"Maybe she means you could warm up a bit. Let people in.\""),
            T("freya", "\"Let people in.\" Level. \"People say that as if I had a door.\""),
            { text: "She looks at the sea for a moment, then back at nothing in particular." },
            AFF("freya", -1, "Told me to warm up") ] },
          { text: "\"Cold isn't a bad way to play.\"", steps: [
            ME("\"Cold isn't a bad way to play.\""),
            T("freya", "\"It is the only way I know.\" A small nod. \"It works on the slow ones.\"") ] }
        ] },
        LEARN("freya_x_plays_cold"),
        NOTE("freya", "Coach Delgado told her she plays as if she were cold. She agreed.") ] },
      { text: "\"Do you swim every day?\"", steps: [
        ME("\"Do you swim every day?\""),
        T("freya", "\"Half past six. The sea is the only cold thing on this island before seven.\" A shrug. \"I go and visit it. Come, if you want. Nobody talks.\""),
        LEARN("freya_x_morning_swim"),
        NOTE("freya", "Swims behind the row at half past six, when the sea is 'the only cold thing on this island'.") ] },
      { text: "\"What did Delgado say about my hands?\"", steps: [
        ME("\"What did Delgado say about my hands?\""),
        T("freya", "\"Nothing to me. She writes it down.\" A shrug. \"Ask her. She answers, if the question is short.\"") ] },
      { text: "\"Any good classes?\"", steps: [
        ME("\"Any good classes?\""),
        T("freya", "\"All of them, so far. I have stayed awake in every one.\" A pause. \"That is the highest mark I give.\"") ] }
    ] },
    ...OUT("freya", "classes"),
    ...POOL("freya", P_FREYA),
    { end: true },
    { label: "pre" },
    T("freya", "\"First bell at twenty to nine. I have my timetable, my pen, and no idea where the Lecture Hall is from here. Walk in front of me and I'll follow.\""),
    { time: 2 }
  ]
});

scene("talk_freya_club_fair", {
  steps: [
    ...IN("freya", "club_fair"),
    { when: AT_FAIR, text: "Freya has a sign-up sheet in each hand and the look of a woman who has found the only two cold things at the fair." },
    T("freya", "\"Swim squad, mornings. And the outdoor club: climbing, hiking, and clay shooting on the north shore.\" Something in her face is almost happy. \"Hedda says the clay has feelings.\""),
    LEARN("freya_x_clubs"),
    T("freya", "\"Hedda had her stall moved twice, and moved it back once. Then she drew round it with chalk. I have seen borders with less paperwork.\""),
    LEARN("hedda_x_fair_stall"),
    { choice: [
      { text: "\"Clay shooting?\"", steps: [
        ME("\"Clay shooting?\""),
        { when: (s) => !KNOWS(s, "freya_5"), say: "freya", text: "\"Where I grew up there's a rifle by every door. For the bears.\" Level. \"Here they give you clay plates and ear muffs. It's very civilized. I'll hate it and go every week.\"" },
        { when: (s) => KNOWS(s, "freya_5"), say: "freya", text: "\"You know about the rifles at home.\" Level. \"Here they give you clay plates and ear muffs instead. It's very civilized. I'll hate it and go every week.\"" },
        LEARN("freya_5"),
        NOTE("freya", "Grew up far north, in a place with a rifle by every door because of the bears.") ] },
      { text: "\"What should I join?\"", steps: [
        ME("\"What should I join?\""),
        T("freya", "\"Something with other people in it.\" Level. \"The Judge Circle if you like rules. The Top Deck if you like being looked at. The astronomy lot if you like the dark.\""),
        T("freya", "\"The Battle Team has no table. The captain picks, they say, and she isn't here to ask.\""),
        LEARN("lilia_x_no_tryouts") ] },
      { text: "\"Did you sign me up for anything?\"", steps: [
        ME("\"Did you sign me up for anything?\""),
        T("freya", "\"No.\" A slow smile, the first of the day. \"I thought about it. I'll tell you which one when I'm drunk.\"") ] },
      { text: "\"Bonfire on Friday?\"", when: (s) => s.day <= 4, steps: [
        ME("\"Bonfire on Friday?\""),
        T("freya", (s) => "\"" + (s.day === 4 ? "Tomorrow" : "Friday") + ". Wood at six, fire at a quarter to seven, and the talking shell at nine. I'll be there before the wood.\"") ] }
    ] },
    ...OUT("freya", "club_fair"),
    ...POOL("freya", P_FREYA)
  ]
});

scene("talk_freya_bonfire", {
  steps: [
    ...IN("freya", "bonfire"),
    // Rowan hat am Mixer ihre Einladung angenommen (52b-mixer-dance.js): Dann war sie den ganzen Abend nüchtern (52-bonfire.js, Glut) → kein Kater
    { when: (s) => s.day >= 6 && !!s.flags["bf_freya_invite"], jump: "clear" },
    { when: DAY6AM, text: "Freya is sitting on the back step of bungalow two in yesterday's shirt, very straight and very pale, a glass of water in both hands. Beside her: a second glass, and a note with a bee drawn on it." },
    { when: DAY6AM, say: "freya", text: "\"Trixie,\" she says, of the note. Then, carefully: \"Was I loud last night?\"" },
    Object.assign(LEARN("trixie_x_water_for_freya"), { when: DAY6AM }),
    { when: (s) => !DAY6AM(s), say: "freya", text: "\"The bonfire.\" She says it the way other people say 'my birthday'. \"Was I loud?\"" },
    { choice: [
      // Rowan hat sie heimgebracht: Er schickt sie zu Hedda (aufgelöst am First Friday, 55-first-friday.js: „Hedda says you're the one …“)
      { text: "\"Somebody walked you home. Ask Hedda who.\"", when: (s) => !!s.flags["bf_walked_freya"], steps: [
        ME("\"Somebody walked you home. Ask Hedda who.\""),
        T("freya", "\"Somebody did. And didn't try anything. That's a good sign in a person.\" She looks at you over the glass for rather a long time. \"Hedda will know. Hedda takes minutes.\""),
        T("freya", "\"I'll ask her when the light is less loud. And then I'll buy him a drink.\""),
        LEARN("freya_like_4", "freya_3"),
        AFF("freya", 1, "Didn't take the credit") ] },
      { text: "\"I wasn't there.\"", when: (s) => !s.flags["bf_attended"], steps: [
        ME("\"I wasn't there.\""),
        T("freya", "\"Then I'll tell you. I conducted the singing. With a bottle. The bottle was not empty at the start.\" A ghost of the wicked grin."),
        LEARN("freya_x_bonfire_singing"),
        T("freya", "\"Somebody walked me home and didn't try anything. That's a good sign in a person. I'll find out who and buy him a drink.\""),
        LEARN("freya_like_4", "freya_3"),
        NOTE("freya", "Conducted the singing at the Bonfire Mixer with a bottle; somebody walked her home and behaved.") ] },
      { text: "\"You were magnificent.\"", steps: [
        ME("\"You were magnificent.\""),
        T("freya", "\"I was, wasn't I.\" Flat, and pleased. \"Don't tell me the details. I like a morning with no details.\" A pause. \"Tell me where the carts go from.\""),
        LEARN("freya_like_6"),
        { choice: [
          { text: "\"From the gate. Oh, and you did the high part of the sea song beautifully.\"", steps: [
            ME("\"From the gate. Oh, and you did the high part of the sea song beautifully.\""),
            T("freya", "\"…I said no details.\" She closes her eyes, briefly. \"Now there is a high part. Thank you.\""),
            AFF("freya", -1, "Gave me the details") ] },
          { text: "\"From the gate. I'll walk you.\"", steps: [
            ME("\"From the gate. I'll walk you.\""),
            T("freya", "\"Walk on my left. The sun is on the right.\"") ] }
        ] },
        AFF("freya", 1, "No talk about last night") ] },
      { text: "\"Very.\"", steps: [
        ME("\"Very.\""),
        T("freya", "\"Good.\" She drinks half the water. \"A bonfire should be loud. Otherwise it's just a fire.\"") ] }
    ] },
    { label: "bfend" },
    { when: UPK("carts", "market"), say: "freya", text: (s) => "\"" + CAP(UP(s).t) + ". I am going for the fish market, and for anything cold.\"" },
    ...OUT("freya", "bonfire"),
    ...POOL("freya", P_FREYA),
    { end: true },
    { label: "clear" },
    { when: DAY6AM, text: "Freya is sitting on the back step of bungalow two with a cup of coffee, very straight and entirely clear-eyed. Beside her stands a glass of water nobody needed, and a note with a bee drawn on it." },
    { when: DAY6AM, say: "freya", text: "\"Trixie,\" she says, of the note. \"She was not told.\" She drinks her coffee. \"I was sober at my own bonfire, Vance. Hedda has written down the date.\"" },
    { when: (s) => !DAY6AM(s), say: "freya", text: "\"The bonfire.\" She says it the way other people say 'my birthday'. \"I was sober for most of it. Hedda has written down the date.\"" },
    { choice: [
      { text: "\"And? How was it?\"", steps: [
        ME("\"And? How was it?\""),
        { when: (s) => !!s.flags["freya_slept"], say: "freya", text: "\"A good night, and coffee in the morning.\" The faintest gleam over the cup. \"I keep my terms.\"" },
        { when: (s) => !s.flags["freya_slept"], say: "freya", text: "\"Informative.\" The faintest gleam over the cup. \"You dance adequately, Vance. I checked it on water.\"" },
        AFF("freya", 1, "Asked, and left it there") ] },
      { text: "\"What did the rest of us look like, sober?\"", steps: [
        ME("\"What did the rest of us look like, sober?\""),
        T("freya", "\"Loud. And very fond of each other.\" She turns the cup a quarter. \"So that is what I look like. I had wondered.\"") ] }
    ] },
    { jump: "bfend" }
  ]
});

scene("talk_freya_town", {
  steps: [
    ...IN("freya", "town"),
    { when: ALL(TOWNDAY, (s) => s.minutes < 780), jump: "fish" },
    { when: MARKET, jump: "market" },
    T("freya", "\"Port Mulligan. A fish market, a card shop, and a harbor wall that's cool if you sit on the shady side.\" Level. \"I approve of the wall.\""),
    T("freya", (s) => "\"I gutted a fish at the market " + (s.day === 6 ? "this morning" : "yesterday") + ", four cuts, and the fishmonger offered me a job.\" Level. \"He said I'm wasted on cards. I told him everybody is.\""),
    LEARN("freya_6"),
    { jump: "talk" },
    { label: "fish" },
    { text: "At the open side of the fish market Freya stands with her sleeves rolled, watching a fishmonger work ice over the morning's catch with the face of a woman watching a sport she understands." },
    T("freya", "\"Ice. A whole cart of it.\" Something like longing. \"I've been standing next to it for twenty minutes. He has stopped asking if I want anything.\""),
    { text: "Then she borrows his knife." },
    T("freya", "\"Four cuts.\" Head, belly, spine, tail. The fishmonger says something admiring and offers her a job. \"He says I'm wasted on cards. I said everybody is.\""),
    LEARN("freya_6"),
    { jump: "talk" },
    { label: "market" },
    { text: "Under the lanterns of the Night Market Freya leans on a post with a paper cup, watching the stalls the way a cat watches a fish tank." },
    T("freya", "\"Lanterns, skewers, a man selling cards in a language nobody reads.\" A level look. \"The last cart is half past nine. I'll be on it, or I'll be famous.\""),
    T("freya", "\"This morning I gutted a fish at the market, four cuts. The fishmonger offered me a job.\" Level. \"He said I'm wasted on cards. I told him everybody is.\""),
    LEARN("freya_6"),
    { label: "talk" },
    { choice: [
      { text: "\"Where did you learn to gut a fish?\"", steps: [
        ME("\"Where did you learn to gut a fish?\""),
        T("freya", "\"Up north everybody learns. You gut what you catch, or you are a guest.\""),
        { choice: [
          { text: "\"Did your dad teach you? Taking you out on the boat?\"", steps: [
            ME("\"Did your dad teach you? Taking you out on the boat?\""),
            T("freya", "\"My mother.\" A beat too long. \"My father did not go out, those winters.\""),
            { text: "She does not say anything else about it, and you get the feeling the door that just opened an inch has closed again." },
            AFF("freya", -1, "Asked about my father") ] },
          { text: "\"Remind me never to annoy you near a knife.\"", steps: [
            ME("\"Remind me never to annoy you near a knife.\""),
            T("freya", "\"Good instinct.\" The faintest gleam. \"Most southerners don't have it.\"") ] }
        ] },
        NOTE("freya", "Can gut a fish in four cuts.") ] },
      { text: "\"Show me.\"", when: (s) => TOWNDAY(s) && s.minutes < 780, steps: [
        ME("\"Show me.\""),
        { text: "She hands you the knife, handle first. You manage it in six cuts and a great deal of sympathy for the fish." },
        T("freya", "\"Six.\" She sounds almost proud. \"Not bad, for a southerner.\""),
        { choice: [
          { text: "\"You nicked your thumb. Here, let me wrap it for you.\"", steps: [
            ME("\"You nicked your thumb. Here, let me wrap it for you.\""),
            T("freya", "\"It's a fish knife. It is supposed to nick.\" She sucks the thumb and puts it away. \"Nobody wraps anything up north.\""),
            LEARN("freya_dislike_3"),
            AFF("freya", -1, "Fussed over a nick") ] },
          { text: "\"Next time, five.\"", steps: [
            ME("\"Next time, five.\""),
            T("freya", "\"Four. Then we talk.\"") ] }
        ] },
        AFF("freya", 1, "Tried it") ] },
      { text: "\"Anything worth buying in town?\"", steps: [
        ME("\"Anything worth buying in town?\""),
        T("freya", "\"Sleeves at the Sleeve and Binder, if Tomi is with you. Without Tomi, you pay what the sign says, like a tourist.\"") ] },
      { text: "\"Beach Day tomorrow.\"", when: (s) => s.day === 6, steps: [
        ME("\"Beach Day tomorrow.\""),
        T("freya", "\"Driftwood Cove, from two. The lifeguard sits on a tall chair and whistles.\" A pause. \"There are rocks past the point. Cold water, if you swim far enough.\"") ] },
      { text: "\"Beach Day this afternoon.\"", when: (s) => s.day === 7, steps: [
        ME("\"Beach Day this afternoon.\""),
        T("freya", "\"From two, at Driftwood Cove. Over the headland, west of the row.\" Level. \"Bring water. The sand gets hot before the sea does.\"") ] }
    ] },
    ...OUT("freya", "town"),
    ...POOL("freya", P_FREYA)
  ]
});

scene("talk_freya_beach", {
  steps: [
    ...IN("freya", "beach"),
    { when: (s) => s.day === 7 && s.minutes < 840, jump: "pre" },
    { when: AT_COVE, text: "Freya comes out of the sea at the far end of the cove, where the water turns dark blue, wringing out her braid. She has plainly swum round the headland and back." },
    { when: AT_COVE, say: "freya", text: "\"There's a cold current past the rocks. Ten strokes of it. It's the best thing on this island.\"" },
    Object.assign(LEARN("freya_x_swims_the_point"), { when: AT_COVE }),
    { when: (s) => !AT_COVE(s), say: "freya", text: "\"Beach Day. I swam round the point at Driftwood Cove. There is a cold current past the rocks, ten strokes of it. The best thing on this island.\"" },
    Object.assign(LEARN("freya_x_swims_the_point"), { when: (s) => !AT_COVE(s) }),
    T("freya", "\"The lifeguard whistled at me twice. She is very loud for somebody sitting down.\""),
    { choice: [
      { text: "\"How's the volleyball going?\"", steps: [
        ME("\"How's the volleyball going?\""),
        { when: (s) => !s.flags.beach_vb_won && !s.flags.beach_vb_lost && s.day === 7 && s.minutes < 900, say: "freya", text: "\"Inya is counting heads at the net and coming up one short.\" A level look at your hands. \"I would go over there before she counts you.\"" },
        { when: (s) => !!(s.flags.beach_vb_won || s.flags.beach_vb_lost) || s.day > 7 || s.minutes >= 900, say: "freya", text: "\"I watched. Inya plays as if somebody owes her money.\" A small, approving pause. \"Somebody probably does.\"" },
        Object.assign(LEARN("inya_x_volleyball"), { when: (s) => !!(s.flags.beach_vb_won || s.flags.beach_vb_lost) || s.day > 7 || s.minutes >= 900 }) ] },
      { text: "\"Round the headland? On your own?\"", steps: [
        ME("\"Round the headland? On your own?\""),
        T("freya", "\"No. The barefoot one from the boathouse was out there before me. She always is, I think.\" Level. \"We didn't talk. It was perfect.\""),
        LEARN("freya_like_3"),
        NOTE("freya", "Swims out past the rocks into the cold current, and likes company that doesn't talk.") ] },
      { text: "\"You shouldn't swim out there on your own. What if you cramp?\"", steps: [
        ME("\"You shouldn't swim out there on your own. What if you cramp?\""),
        T("freya", "\"Then I cramp, and I swear, and I float, and I swim back.\" Cooler than the current. \"I learned in water that stops your heart in four minutes. Save the worry for somebody who asked for it.\""),
        LEARN("freya_dislike_3"),
        AFF("freya", -1, "Worried at her like she was fragile") ] },
      { text: "\"The sand's too hot to stand on.\"", steps: [
        ME("\"The sand's too hot to stand on.\""),
        T("freya", "\"Then don't stand on it.\" Faintly amused. \"I have watched a hundred people hop across that beach. It is a dance, and nobody knows the steps. Walk where it's wet, Vance.\"") ] }
    ] },
    ...OUT("freya", "beach"),
    ...POOL("freya", P_FREYA),
    { end: true },
    { label: "pre" },
    T("freya", "\"Beach Day. Driftwood Cove, from two.\" She has a towel over one shoulder already. \"Everybody goes over the headland at once and the sand is hot. I am going early, for the cold part.\""),
    { time: 2 }
  ]
});

// Folgezeilen zur Nacht an der Tür (FFR oben): neckt nach dem lover-Pfad, kühl nach ff_door_fail, „lighthouse“ nach ff_kept_rule
const FFR_FREYA = [
  { label: "ffr" },
  { when: FFX, jump: "ffr_fail" },
  { when: FFK, jump: "ffr_kept" },
  { when: NOT_(DAWNED), say: "freya", text: "\"Vance.\" The faintest gleam. \"I hear I tried to carry you off and lost to a flashlight.\"" },
  { when: FFHOW("boots"), say: "freya", text: "\"Hedda has the rota on the kettle now. Your name is under 'boots'.\" A level look, entirely pleased. \"I have added a column. It is not for boots.\"" },
  { when: FFHOW("charm"), say: "freya", text: "\"I have read Hedda's minutes. Your charm got a four.\" She considers you. \"From Hedda, a four is very nearly a proposal. Don't let it go to your head.\"" },
  { when: FFHOW("line"), say: "freya", text: "\"Hedda tells me you said I was magnificent. And that I said 'I know'.\" Not remotely embarrassed. \"I stand by it. Even asleep, I am well informed.\"" },
  { when: FFHOW0, say: "freya", text: "\"Hedda has written the whole night up. Four pages. She has drawn the flashlight.\" Level, and delighted. \"It is a very good flashlight.\"" },
  { choice: [
    { text: "\"Same time next Friday?\"", steps: [
      ME("\"Same time next Friday?\""),
      T("freya", "\"Earlier.\" Level, and quite wicked. \"Before Hedda has the batteries in.\""),
      AFF("freya", 1, "Asked for next Friday") ] },
    { text: "\"I'm framing Hedda's rota.\"", steps: [
      ME("\"I'm framing Hedda's rota.\""),
      T("freya", "\"Do. Hang it over your bed, where I can check it.\"") ] }
  ] },
  { jump: "ffr_end" },
  { label: "ffr_fail" },
  { when: NOT_(DAWNED), say: "freya", text: "\"Hedda told me about my door. Trixie told me louder.\" Level, sober, without any heat at all. \"Never the first time when I am drunk, Vance. I have kept that since I was fifteen. I'd like to keep the streak.\"" },
  Object.assign(LEARN("freya_x_the_rule"), { when: NOT_(DAWNED) }),
  { when: NOT_(DAWNED), say: "freya", text: "\"Don't come up my path for a while.\"" },
  { when: (s) => DAWNED(s) && !s.flags["ff_mended"], say: "freya", text: "\"Vance.\" Polite, level, and about two degrees above freezing. \"I said a while. It has not been a while.\"" },
  { when: (s) => DAWNED(s) && !!s.flags["ff_mended"], say: "freya", text: "\"Vance.\" Level, and very slightly warmer than the sea. \"We are starting from the step. I meant it. Don't look so worried; it's a good step.\"" },
  { choice: [
    { text: "\"Understood.\"", steps: [
      ME("\"Understood.\""),
      T("freya", "\"Good.\" A short nod, and that is all.") ] },
    { text: "Leave her be.", steps: [] }
  ] },
  { jump: "ffr_end" },
  { label: "ffr_kept" },
  { when: NOT_(DAWNED), say: "freya", text: "\"Trixie tells me you said 'rule' at my door. Out loud. To me.\" The faintest gleam. \"Sober me promised to be unbearable about it. Here I am.\"" },
  T("freya", "\"You remembered my rule when I didn't. That makes you a lighthouse. Dmitri will have to share. I've told him. He took it badly, for Dmitri.\""),
  { choice: [
    { text: "\"Does the lighthouse get a drink?\"", steps: [
      ME("\"Does the lighthouse get a drink?\""),
      T("freya", "\"Water. Lighthouses run on water.\" A pause. \"And one aquavit on Fridays, at a respectful distance.\""),
      AFF("freya", 1, "Took the lighthouse in good part") ] },
    { text: "\"Dmitri can keep it.\"", steps: [
      ME("\"Dmitri can keep it.\""),
      T("freya", "\"No. He's had it long enough.\" Quite final, and quite pleased.") ] }
  ] },
  { label: "ffr_end" },
  { flag: "ff_react_freya" },
  { time: 3 }
];
scene("talk_freya_week2", {
  steps: [
    ...IN("freya", "week2"),
    { when: FFR("freya"), jump: "ffr" },
    { when: (s) => s.day === 8 && s.minutes < 465, jump: "pre" },
    T("freya", "\"The weekly sheet had a pencil arrow by my name. Going the right way, for once.\""),
    LEARN("freya_x_week1_rise"),
    T("freya", "\"A week, Vance. Hedda has read me the ingredients of nine bottles. I drank them anyway, and let her win the argument.\""),
    LEARN("freya_x_hedda_labels"),
    { when: (s) => (s.vars["freya_nights"] || 0) > 0, say: "freya", text: "\"And you know where my porch is.\" Said quite evenly, and with no details at all." },
    { when: (s) => s.day >= 9 && s.day <= 12, say: "freya", text: (s) => "\"My party at the cove is " + ON_(s, 12, true) + ". After the fire, half past eight; night swim about quarter past nine. Bring a cup.\"" },
    Object.assign(LEARN("freya_x_cove_party"), { when: (s) => s.day >= 9 && s.day <= 12 }),
    { choice: [
      { text: "\"How far did the arrow go?\"", steps: [
        ME("\"How far did the arrow go?\""),
        T("freya", "\"Six places. I played a second-year at eight in the morning.\" The faintest gleam. \"He had not had his coffee. I had not had my sleep. I won.\" A pause. \"Mornings are mine.\""),
        LEARN("freya_8"),
        NOTE("freya", "Plays her sharpest games in the morning.") ] },
      { text: "\"Any rules for week two?\"", steps: [
        ME("\"Any rules for week two?\""),
        T("freya", "\"One. I've had it since I was fifteen.\" She looks at you, sober and amused. \"Ask me before a party some time, while I'm like this. Then you'll know when I'm keeping it.\""),
        LEARN("freya_7") ] },
      { text: "\"Whose porch were you on last night?\"", when: (s) => ((s.vars || {})["freya_nights"] || 0) > 0, steps: [
        ME("\"Whose porch were you on last night?\""),
        T("freya", "\"Mine.\" Level. Then, very evenly: \"And if it was not, Vance, it would still not be a question. I don't do jealous. Not in me, and not in the people on my porch.\""),
        LEARN("freya_dislike_2"),
        AFF("freya", -2, "Asked a jealous question") ] },
      { text: "\"What's coming up?\"", steps: [
        ME("\"What's coming up?\""),
        { when: UPM("freya"), say: "freya", text: (s) => "\"" + CAP(UP(s, "freya").t) + ". After that, ask Hedda. She has it all on a leaflet.\"" },
        { when: (s) => !UP(s, "freya"), say: "freya", text: "\"Classes. Ranked games. Supper at six. The island likes a timetable.\" A pause. \"I am learning to like it back.\"" } ] },
      { text: "\"How's the ladder treating you?\"", steps: [
        ME("\"How's the ladder treating you?\""),
        T("freya", "\"Like snow. Slowly, and then all at once.\" A shrug. \"The second-years are stronger than they look. The Tower ones are weaker than they dress.\"") ] }
    ] },
    ...OUT("freya", "week2"),
    { when: FFR("freya"), jump: "ffr" },
    ...POOL("freya", P_FREYA),
    { end: true },
    { label: "pre" },
    T("freya", "\"The first printed sheet goes up at quarter to eight. I'll be there with a pencil.\""),
    { time: 2 },
    { end: true },
    ...FFR_FREYA
  ]
});

scene("talk_freya_tod", {
  steps: [
    ...IN("freya", "tod"),
    { text: "Freya is upright and very pale, and her braid is wet: she has been in cold water already." },
    T("freya", "\"Fiona's game.\" Level. \"Tobias said 'working' again. I'm keeping a tally now.\""),
    LEARN("freya_x_tobias_tally"),
    { when: (s) => !!s.flags["tod_pried_freya"], say: "freya", text: "\"You pushed, last night. The second question.\" Not unfriendly. \"I don't mind being asked. I mind being dug.\"" },
    Object.assign(LEARN("freya_x_asked_not_dug"), { when: (s) => !!s.flags["tod_pried_freya"] }),
    { when: (s) => !!s.flags["tod_dared_freya"] && !s.flags["tod_pried_freya"], say: "freya", text: "\"Your dare. I did it. I'd do it again, but next time I want a crueler one.\"" },
    { when: (s) => !!s.flags["tod_kissed_freya"], say: "freya", text: "\"And you kissed me in front of Hedda. She has written to somebody about it.\" A slow grin. \"It was a game. No details.\"" },
    { when: (s) => !!s.flags["tod_fiona_secret"], say: "freya", text: "\"Fiona, at the end.\" Quieter. \"That took nerve. Not everybody at that fire could have said it.\"" },
    { choice: [
      { text: "\"Some of those dares went a bit far.\"", steps: [
        ME("\"Some of those dares went a bit far.\""),
        T("freya", "\"Did they.\" A long, cool look. \"Nobody had to play, Vance. That was the point of the game.\" A pause. \"I don't like a sermon. The day after, least of all.\""),
        LEARN("freya_dislike_1"),
        AFF("freya", -1, "Sermon about the dares") ] },
      { text: "\"You named the stars wrong.\"", steps: [
        ME("\"You named the stars wrong.\""),
        T("freya", "\"On purpose. The right names are for people who are going somewhere.\"") ] },
      { text: "\"Good night, though.\"", steps: [
        ME("\"Good night, though.\""),
        T("freya", "\"A full one.\" Something settles in her face. \"Those are the only kind I like.\""),
        LEARN("freya_9"),
        AFF("freya", 1, "A good night, said plainly") ] }
    ] },
    { when: UPK(), say: "freya", text: (s) => "\"" + CAP(UP(s).t) + ". I'll be there, eventually, and upright.\"" },
    ...OUT("freya", "tod"),
    ...POOL("freya", P_FREYA)
  ]
});

// ════════ HEDDA (Bungalow 2) ════════
const HE_BIRDS = (s) => KNOWS(s, "hedda_5");
const P_HEDDA = [
  { when: UPK(), t: (s) => "\"Reminder: " + UP(s).t + ".\" A leaflet is already on its way to your hand. \"It's on the leaflet. Everything is on a leaflet.\"" },
  { when: (s) => HE_BIRDS(s) && MORN(s), t: "\"The gulls are counted. All except the one that won't hold still. I've given him a name. It's a stern name.\"" },
  "\"Twenty places either way, that's the ladder rule. I've read the rule. I've read the APPENDIX. Nobody reads the appendix.\"",
  { when: (s) => s.day >= 9, t: "\"Judge Circle, Mondays at seven. We spent the whole of the last one on whether a Creature that's asleep can be surprised. I spoke for it. It was asleep, so somebody had to.\"" },
  { when: (s) => !!s.flags["met_trixie"] && s.minutes >= 840 && s.minutes < 1140, t: "\"Trixie's usually in the greenhouse in the afternoons. If you can't see her, listen for the humming. Some of it is the bees.\"" },
  { when: AFTN, t: "\"It's hot. The gulls are standing in the shade of the boats. The gulls have more sense than the Tower, and I'm prepared to say so on a banner.\"" },
  { when: (s) => s.minutes >= 1110 && s.minutes < 1320, t: "\"Laundry. The second machine eats socks. I've drafted a motion. It's a sock motion.\"" },
  "\"The Battle Team has no sign-up sheet. A team that picks its own members with no posted criteria? I have QUESTIONS. Nobody will take them.\"",
  // Eberhart (Bibel plot.ENTITIES.hookup_haunting; OPEN O-046): Komödie, Verfahren statt Gefühl, erst wenn Rowan es gesehen hat
  { when: (s) => KNOWS(s, "eberhart_x_smitten_hedda"), t: "\"That boy from Rare Hall with the scar has carried four of my crates this week. Nobody asked him. I've asked him to put it in writing.\" A pause. \"He did. It rhymes.\"" }
];
// Rowan hat Heddas Satz gleich nach Runde 3 schon gehört (pl3_opp, 47-placement-afternoon.js)
const HE_R3SEEN = (s) => (s.vars || {})["placement_r3"] === "hedda" && !!(s.scenesDone || {})["pl3_opp"];
scene("talk_hedda_post_placement", {
  steps: [
    ...IN("hedda", "post_placement"),
    { text: "By the path to the clock tower Hedda has found a lamppost, a roll of tape and a sheet of card: ABOLISH ROUND THREE · IT IS DECIDED BY THEN ANYWAY · 3 SIGNATURES." },
    LEARN("hedda_4"),
    // Verlorene Wette auf der Veranda (chal_hedda, 46-isle-challenge.js: hedda_bet_lost): kein Fragen bis zum Abendessen (O-035)
    { when: (s) => !!s.flags.hedda_bet_lost && !s.flags.hedda_signed, say: "hedda", text: "\"I'm not asking you to sign anything. I said until supper.\" She smooths the tape very hard. \"I'm just standing next to a petition, near you. That's allowed.\"" },
    { when: ALL(WON("hedda"), (s) => KEY("hedda", s) === "placement_r2"), say: "hedda", text: "\"You beat me in round two. I'm not upset. I've drafted a motion.\"" },
    { when: ALL(LOST("hedda"), (s) => KEY("hedda", s) === "placement_r2"), say: "hedda", text: "\"I beat you! Round two! The forest DEFENDED itself!\" Then, quieter: \"Sorry. I'm still a bit loud about it.\"" },
    { when: ALL(WON("hedda"), (s) => KEY("hedda", s) === "placement_r3", (s) => !HE_R3SEEN(s)), say: "hedda", text: "\"The Pre-Winners' Final. You won it. It turns out it was the Not-Winners' Final, which is exactly my point.\"" },
    { when: ALL(LOST("hedda"), (s) => KEY("hedda", s) === "placement_r3", (s) => !HE_R3SEEN(s)), say: "hedda", text: "\"I won the Pre-Winners' Final! Against YOU. It turns out it was the Not-Winners' Final. I'm keeping the name.\"" },
    { when: ALL((s) => KEY("hedda", s) === "placement_r3", HE_R3SEEN), say: "hedda", text: "\"The Pre-Winners' Final is in the minutes now. Under its real name.\" She smooths the tape. \"You were there. You're a witness. That's nearly a signature.\"" },
    { when: (s) => NOPLAY("hedda")(s) && !(s.scenesDone || {})["pl2_hedda"], say: "hedda", text: "\"Nathan Whisper beat me, then Thana beat me and apologized afterwards, in a really reasonable voice.\" Outraged. \"Do you know how hard it is to petition against a reasonable voice?\"" },
    { when: (s) => NOPLAY("hedda")(s) && !!(s.scenesDone || {})["pl2_hedda"], say: "hedda", text: "\"You heard about Thana's reasonable voice.\" Outraged, still. \"I've started a file on it. It's thicker than the petition.\"" },
    Object.assign(LEARN("hedda_x_placement"), { when: NOPLAY("hedda") }),
    { when: NOPLAY("hedda"), say: "hedda", text: (s) => ["\"And you went zero for three. Good. Not GOOD. Evidence. You're exactly who this petition is for.\"",
      "\"And you got one in three. One! Do you know what they'll do with one? They'll put you at the bottom of a list and call it a ranking.\"",
      "\"And you got two of three. Which means you played someone in round three who'd also got two, which means it was DECIDED. See?\"",
      "\"And you got all three, which is very nice for you, and also proves my point, which is nicer for me.\""][WINS(s)] },
    TELL("hedda", "rowan_x_placement_record"),
    { when: (s) => !!s.flags["hedda_signed"], say: "hedda", text: "\"You signed on the boat. You're on page one of the ferry petition. Page one is permanent. I want you to know that.\"" },
    T("hedda", "\"Bungalow two, by the way. Me, Freya, Trixie. Freya has bottles, Trixie has bees, I have the porch rail. For banners. We've divided the porch fairly. I drew a map.\""),
    LEARN("hedda_x_dorm", "freya_x_dorm", "trixie_x_dorm"),
    { choice: [
      { text: "Sign it.", steps: [
        { text: "You sign. She writes a large 4 next to the 3, and underlines it." },
        T("hedda", "\"Four. That's a movement. Three is a coincidence.\""),
        AFF("hedda", 1, "Signed the round-three petition"),
        T("hedda", "\"Now. Why did you sign? Don't say 'because you asked'. I hate that. Say a reason.\""),
        { choice: [
          { text: "\"Round three is just the bottom of the board playing itself.\"", steps: [
            ME("\"Round three is just the bottom of the board playing itself.\""),
            T("hedda", "\"YES.\" Much too loud; a gull on the lamppost leaves. \"Can I quote you? I'm quoting you. Anonymously. With your name.\"") ] },
          { text: "\"Honestly? Because you asked.\"", steps: [
            ME("\"Honestly? Because you asked.\""),
            T("hedda", "\"…That's honest, at least.\" A deeply suspicious look. \"I'll take honest. I'll convert it later.\"") ] }
        ] } ] },
      { text: "\"What's wrong with round three?\"", steps: [
        ME("\"What's wrong with round three?\""),
        T("hedda", "\"By round three you KNOW. The good ones play the good ones, and the rest of us play each other for the bottom of the board.\""),
        T("hedda", "\"I'm not against sorting.\" Chin up. \"I'm against pretending it isn't sorting.\""), LEARN("hedda_x_sorting"),
        { choice: [
          { text: "\"Isn't sorting what a school is for?\"", steps: [
            ME("\"Isn't sorting what a school is for?\""),
            { text: "She stops. She actually stops, tape in one hand, and looks at you as if you had handed her a present." },
            T("hedda", "\"An ARGUMENT. Finally.\" The volume drops a notch. \"Give me a reason and I'll change my mind. Say 'it's just how things are' and I'll start another petition.\""),
            LEARN("hedda_like_4", "hedda_dislike_2"),
            AFF("hedda", 1, "Argued back properly") ] },
          { text: "\"Fair point.\"", steps: [
            ME("\"Fair point.\""),
            T("hedda", "\"It IS a fair point. That's why it's on a lamppost.\"") ] }
        ] } ] },
      { text: "\"It's just how the board works, isn't it?\"", steps: [
        ME("\"It's just how the board works, isn't it?\""),
        { text: "She writes it down on the back of the petition, in capitals: JUST HOW IT WORKS." },
        T("hedda", "\"That is the most dangerous sentence in the language. Everybody who ever lost anything was told it.\" A hard look. \"I keep a list of who says it. You're on page one now. Congratulations.\""),
        LEARN("hedda_dislike_2"),
        AFF("hedda", -1, "Said it's just how things are") ] },
      { text: "\"Does anyone read these?\"", steps: [
        ME("\"Does anyone read these?\""),
        { when: (s) => !KNOWS(s, "hedda_x_keeps_petitions"), say: "hedda", text: "\"Somebody always reads them. That's the point.\" A pause. \"Usually it's me. I keep every one. Somebody has to.\"" },
        { when: (s) => KNOWS(s, "hedda_x_keeps_petitions"), say: "hedda", text: "\"Somebody always reads them. That's the point.\" A pause. \"You know who keeps them.\"" },
        LEARN("hedda_x_keeps_petitions"),
        T("hedda", "\"I've got a folder of the ones nobody signed. It's the thickest folder. It's also the most interesting.\"") ] }
    ] },
    T("hedda", "\"Supper's at six at Mama's. She says nothing in the stew was killed for it. I'll be checking. With a fork.\""),
    ...OUT("hedda", "post_placement"),
    T("hedda", "\"Still short of a movement,\" she says. \"Unless the gull counts.\"")
  ]
});

scene("talk_hedda_evening1", {
  steps: [
    ...IN("hedda", "evening1"),
    { when: (s) => !SUPPED(s), jump: "before" },
    { text: "Hedda kneels on the porch boards of bungalow two, painting a banner by the light from the window: COMMONS LANE, NOT THE DRAIN." },
    LEARN("hedda_3"),
    T("hedda", "\"Fine. The rice was good. I'm on record.\" She dips the brush. \"I said 'mostly' about the stew and Mama laughed at me. She laughed WITH me. I've decided she laughed with me.\""),
    { when: (s) => !!s.flags.hedda_bet_lost && !s.flags.hedda_signed, say: "hedda", text: "\"And it's after supper.\" She does not look up from the brush. \"I said until supper. I keep my word. My word has just run out. Sign it when you've read it.\"" },
    { when: (s) => !!s.flags["told_row_laundromat"], say: "hedda", text: "\"And you fold sheets. That's honest work. I put you down as a reasonable person. In pencil.\"" },
    { when: (s) => !!s.flags["row_knows_handle"], say: "hedda", text: "\"And you're famous, apparently. Tomi dropped his pencil. I've never heard of you, which I think is healthy.\"" },
    { choice: [
      { text: "\"Need a hand with the banner?\"", steps: [
        ME("\"Need a hand with the banner?\""),
        T("hedda", "\"…Really?\" Suspicion, then a brush, handle first. \"The letters. Not the border. The border is MINE.\""),
        { text: "You paint THE DRAIN in careful capitals while she does a border of very angry gulls. It takes twenty minutes. Neither of you minds." },
        { choice: [
          { text: "\"Your gulls look properly furious.\"", steps: [
            ME("\"Your gulls look properly furious.\""),
            T("hedda", "\"Thank you. They've got a lot to be furious about.\"") ] },
          { text: "\"Your gulls are adorable. Little cross faces.\"", steps: [
            ME("\"Your gulls are adorable. Little cross faces.\""),
            T("hedda", "\"They're not ADORABLE.\" The brush stops. \"They're FURIOUS. That's the whole point.\""),
            { text: "She paints the nearest gull an extra eyebrow, slashed down hard, and does not look up for a while." },
            AFF("hedda", -1, "Called the gulls adorable") ] }
        ] },
        LEARN("hedda_like_5"),
        AFF("hedda", 1, "Painted the banner"),
        { time: 15 } ] },
      { text: "\"What's wrong with the drain?\"", steps: [
        ME("\"What's wrong with the drain?\""),
        T("hedda", "\"It runs out under the boardwalk onto the beach. Soap. Onto the BEACH. Where the birds stand.\""),
        { when: (s) => !KNOWS(s, "hedda_5"), say: "hedda", text: "\"I count them in the mornings. Half past six, behind the row. Somebody should know if they go.\"" },
        { when: (s) => KNOWS(s, "hedda_5"), say: "hedda", text: "\"You know I count them. Tomorrow it's half past six, behind the row. The first count on the island.\"" },
        LEARN("hedda_5"),
        NOTE("hedda", "Counts the birds on the beach behind the row every morning at half past six.") ] },
      { text: "\"It's a drain, Hedda.\"", steps: [
        ME("\"It's a drain, Hedda.\""),
        T("hedda", "\"It's a drain onto a BEACH.\" The brush stops. Then, much quieter: \"Everybody says 'it's a drain'. That's how drains win.\""),
        { text: "She goes back to the gulls on the border and paints them a little angrier." },
        LEARN("hedda_dislike_5"),
        AFF("hedda", -1, "Shrugged off the drain") ] },
      { text: "\"Was the stew really 'mostly'?\"", steps: [
        ME("\"Was the stew really 'mostly'?\""),
        T("hedda", "\"There was a stock cube. I found the wrapper. I'm not saying where.\" Grim, then, grudgingly: \"But the beans were cooked like somebody cared about them. That counts. That counts a LOT.\""),
        LEARN("hedda_like_7") ] }
    ] },
    T("hedda", "\"This one's for tomorrow. I start early. The birds start earlier.\""),
    { jump: "out" },
    { label: "before" },
    T("hedda", "\"Supper's at Mama's. There isn't a menu. That's either a very good sign or a cover-up, and I intend to find out which.\""),
    { label: "out" },
    ...OUT("hedda", "evening1", 4),
    T("hedda", "\"Wet paint,\" she warns. \"Wet ethics, too.\"")
  ]
});

scene("talk_hedda_day2", {
  steps: [
    ...IN("hedda", "day2"),
    { when: (s) => s.minutes < 465, jump: "pre" },
    T("hedda", "\"Forty-one gulls on the beach behind the row this morning. I counted at half past six.\" A notebook comes out of the apron. \"Yesterday I didn't count, so I don't know if that's up. I'm starting a baseline.\""),
    LEARN("hedda_5"),
    { say: "hedda", text: (s) => "\"And the board! A hundred and forty-four names, and all of us in the bottom block like silt. You're at " + RANK(s) + ". That's fine. That's a decent sediment.\"" },
    TELL("hedda", "rowan_x_placement_record"),
    { when: UPK(), say: "hedda", text: (s) => "\"And " + UP(s).t + ". Be on time. They notice who's late. I notice who notices.\"" },
    { choice: [
      { text: "\"Can I see the notebook?\"", steps: [
        ME("\"Can I see the notebook?\""),
        { text: "She hands it over as if it were evidence: columns, dates, GULLS, TERNS, THE BROWN ONE." },
        T("hedda", "\"Nobody counts the birds here except me. Nobody.\" The volume drops away. \"Somebody has to know if they go.\""),
        { choice: [
          { text: "\"That's really sweet, Hedda.\"", steps: [
            ME("\"That's really sweet, Hedda.\""),
            T("hedda", "\"It's not SWEET. It's DATA.\""),
            { text: "She takes the notebook back and buttons it into the apron pocket, a little harder than the button needs." },
            LEARN("hedda_dislike_3"),
            AFF("hedda", -1, "Called my counting sweet") ] },
          { text: "\"Forty-one. I'll remember the number.\"", steps: [
            ME("\"Forty-one. I'll remember the number.\""),
            T("hedda", "\"Good. Then there's two of us.\"") ] }
        ] },
        LEARN("hedda_like_6"),
        NOTE("hedda", "Counts the birds on the beach behind the row every morning at half past six.") ] },
      { text: "\"Gulls are just rats with wings, aren't they?\"", steps: [
        ME("\"Gulls are just rats with wings, aren't they?\""),
        { text: "For once she does not raise her voice at all. That is worse." },
        T("hedda", "\"They're not.\" She shuts the notebook. \"They stay with the same one for years, most of them. They come back to the same beach.\" A pause. \"Rats are fine too, by the way. Nobody's ever counted them either.\""),
        AFF("hedda", -1, "Called the gulls rats with wings") ] },
      { text: "\"Who's at the top?\"", steps: [
        ME("\"Who's at the top?\""),
        T("hedda", "\"Lilia Mann. Two years at number one. Never at breakfast, never at the board, and her name's in a bigger font than everybody else's. I've measured.\""),
        LEARN("lilia_x_number_one") ] },
      { text: "\"Where's the petition about the board?\"", steps: [
        ME("\"Where's the petition about the board?\""),
        T("hedda", "\"In draft. You can't petition against arithmetic. I checked.\" A dark look up the Quad. \"I'm petitioning against the font.\""),
        LEARN("hedda_4") ] },
      { text: "\"Who are you going to challenge?\"", steps: [
        ME("\"Who are you going to challenge?\""),
        T("hedda", "\"Somebody who deserves it. I'm making a list. It's alphabetical by how much they deserve it.\"") ] }
    ] },
    ...OUT("hedda", "day2"),
    ...POOL("hedda", P_HEDDA),
    { end: true },
    { label: "pre" },
    T("hedda", "\"The board goes at quarter to eight. A hundred and forty-four names, and they'll put us at the bottom like silt. I've brought a pencil, for corrections.\""),
    { time: 2 }
  ]
});

// Ortsfassungen (99-talk-route.js): die Grundfassung oben spielt am Board auf dem Quad; an jedem anderen Ort des Tages ein eigenes Gespräch
STORY.talkHome.hedda_day2 = ["quad"];
scene("talk_hedda_day2@commons_shore", {
  steps: [
    ...HERE("hedda", "day2@commons_shore",
      "Down on the beach behind the row Hedda stands at the waterline with a notebook in one hand and a pencil in her teeth, counting gulls under her breath.",
      "Down on the beach behind the row a tiny girl with green hair and a crown of wildflowers stands at the waterline with a notebook in one hand and a pencil in her teeth, counting gulls under her breath."),
    T("hedda", "\"Thirty-eight, thirty-nine —\" The pencil comes out of her teeth. \"Don't TALK. Numbers are fragile at this hour.\""),
    T("hedda", "\"Second count. The first one said forty-one. One count is an anecdote. Two counts is the start of a baseline.\""),
    T("hedda", "\"Forty.\" She writes it down and frowns at it. \"One has gone somewhere. I'll find out where.\""),
    { choice: [
      { text: "\"Want me to get them up in the air? They'd be easier to count flying.\"", steps: [
        ME("\"Want me to get them up in the air? They'd be easier to count flying.\""),
        T("hedda", "\"NO.\" Then, much quieter: \"They're resting. Some of them flew all night. You don't wake something up just to count it.\""),
        AFF("hedda", -1, "Offered to scare the gulls up") ] },
      { text: "Take the rocks and count the gulls there for her.", steps: [
        { text: "You take the rocks; she keeps the sand. You get nine. She checks it against her own tally and nods once, as if signing something." },
        T("hedda", "\"Nine. Agreed.\" A sideways look. \"You count properly. Most people only count the ones they like.\""),
        AFF("hedda", 2, "Counted the gulls on the rocks with her"),
        NOTE("hedda", "Counted the gulls twice on her first morning: one count is an anecdote, two is the start of a baseline.") ] },
      { text: "\"What happens if the number goes down?\"", steps: [
        ME("\"What happens if the number goes down?\""),
        T("hedda", "\"Then I find out why.\" The volume drops away entirely. \"And then I make somebody fix it. That's the part I'm good at.\"") ] }
    ] },
    ...OUT("hedda", "day2@commons_shore"),
    T("hedda", "\"Forty. Still forty.\" Without looking up. \"The board's at quarter to eight. Don't make me lose count.\""),
    { time: 1 }
  ]
});
scene("talk_hedda_day2@cafeteria", {
  steps: [
    ...HERE("hedda", "day2@cafeteria",
      "Hedda is working her way down the long tables of the Mess with a clipboard, sheet by sheet, collar by collar, and the blue and white ends of the hall have started to look nervous.",
      "A tiny girl with green hair and a crown of wildflowers is working her way down the long tables of the Mess with a clipboard, collar by collar, and the blue and white ends of the hall have started to look nervous."),
    T("hedda", "\"Seating by collar. Gray by the doors, blue in the middle, white on the RAISED end. A raised end! In a dining hall!\""),
    T("hedda", "\"It's unofficial, Freya says. Unofficial is the worst kind. Nobody wrote it down, so nobody can cross it out.\""),
    T("hedda", "\"I'm going up to the white end next.\" She settles the megaphone strap on her shoulder. \"I won't need this. I'm bringing it.\""),
    { choice: [
      { text: "\"I'll walk up to the white end with you.\"", steps: [
        ME("\"I'll walk up to the white end with you.\""),
        T("hedda", "She looks at you sideways, then nods once. \"Stand slightly behind me and look reasonable. You've got a reasonable face. It's very useful.\""),
        AFF("hedda", 2, "Walked her petition up to the white end"),
        NOTE("hedda", "Took her petition against seating by collar table by table through the Mess at orientation lunch, right up to the white end.") ] },
      { text: "\"How many names do you need?\"", steps: [
        ME("\"How many names do you need?\""),
        T("hedda", "\"There's no number. The council wants 'broad support'.\" A dark look. \"I've asked them to define broad. They've asked me to stop asking.\"") ] },
      { text: "\"Maybe people just like sitting with their friends?\"", steps: [
        ME("\"Maybe people just like sitting with their friends?\""),
        T("hedda", "\"Then they can sit with their friends at ANY table.\" She studies you like a draft amendment. \"That's a good argument. For the other side. Don't make it again near me.\""),
        AFF("hedda", -1, "Argued the other side of her petition") ] }
    ] },
    ...OUT("hedda", "day2@cafeteria"),
    T("hedda", "\"One from the blue middle!\" She waves the clipboard. \"Progress goes a table at a time.\""),
    { time: 1 }
  ]
});
scene("talk_hedda_day2@gym", {
  steps: [
    ...HERE("hedda", "day2@gym",
      "In the shade by the gym Hedda is measuring the terrace steps with a folding rule and writing the numbers on the back of a seed packet.",
      "In the shade by the gym a tiny girl with green hair and a crown of wildflowers is measuring the terrace steps with a folding rule and writing the numbers on the back of a seed packet."),
    T("hedda", "\"Four steps up to the gym. Three to the pool. Two to the infirmary porch. Not one ramp. Not ONE.\""),
    T("hedda", "\"And our lane rope is on the outside, next to the sea. I'm not saying it's a pattern. I'm saying I've started a page called PATTERNS.\""),
    { choice: [
      { text: "\"Who gets the page?\"", steps: [
        ME("\"Who gets the page?\""),
        T("hedda", "\"The Student Council, first. Then whoever's above them.\" A pause. \"There's always somebody above them. It's the only thing I'm sure of so far.\"") ] },
      { text: "\"Do you ever take a day off?\"", steps: [
        ME("\"Do you ever take a day off?\""),
        T("hedda", "\"This IS the day off. Classes start tomorrow.\" She snaps the rule shut. \"A day off is when you do the things nobody pays you for. I thought everybody knew that.\""),
        AFF("hedda", -1, "Suggested she take a day off") ] },
      { text: "Hold the other end of the rule for her.", steps: [
        { text: "You hold it against the next step. She reads it off twice and writes it once, very neatly." },
        T("hedda", "\"Seven inches. A wheelchair can't do seven inches.\" Then, much quieter: \"Thank you. It's quicker with two.\""),
        AFF("hedda", 1, "Held the rule for her"),
        NOTE("hedda", "Measured every step on the south terrace during the orientation tour: not one ramp.") ] }
    ] },
    ...OUT("hedda", "day2@gym"),
    T("hedda", "\"Seven inches!\" To nobody in particular. \"Greenhouse at twenty to. I'm measuring its door as well.\""),
    { time: 1 }
  ]
});
scene("talk_hedda_day2@job_board", {
  steps: [
    ...HERE("hedda", "day2@job_board",
      "At the Job Board Hedda is pinning a petition over the top of her own earlier petition, after first moving somebody's lost-cat notice, very carefully, to the top corner.",
      "At the Job Board a tiny girl with green hair and a crown of wildflowers is pinning a petition over another petition, after first moving somebody's lost-cat notice, very carefully, to the top corner."),
    T("hedda", "\"Somebody took my petition down at lunch. So I've put it back up. Twice the size.\" She steps back to admire it. \"That's how a dialogue works.\""),
    T("hedda", "The volume drops away. \"The cat's still lost, though. Gray tabby, white socks. I'm keeping her on top. Nobody moves the cat.\""),
    { choice: [
      { text: "\"Who took it down?\"", steps: [
        ME("\"Who took it down?\""),
        T("hedda", "\"Unknown. I've got a list of suspects. It's long. Everybody's on it except me and the cat.\"") ] },
      { text: "\"I'll keep an eye out for the cat.\"", steps: [
        ME("\"I'll keep an eye out for the cat.\""),
        T("hedda", "\"Would you?\" Very young, very quick. \"White socks. She'll be somewhere shady. Cats know about heat.\""),
        AFF("hedda", 2, "Promised to look out for the lost cat"),
        NOTE("hedda", "Moves lost-pet notices to the top of the Job Board, above her own petitions.") ] },
      { text: "\"Maybe pin it beside the job slips instead of over them? People need those.\"", steps: [
        ME("\"Maybe pin it beside the job slips instead of over them? People need those.\""),
        { text: "She looks at the slips, then at you, then moves the petition two inches to the left with very bad grace." },
        T("hedda", "\"There. Livelihoods.\" She is clearly not happy about livelihoods. \"Happy?\""),
        AFF("hedda", -1, "Asked her to move her petition off the job slips") ] }
    ] },
    ...OUT("hedda", "day2@job_board"),
    T("hedda", "\"Still up!\" She taps the petition. \"Forty minutes. That's a record. I'm writing it down.\""),
    { time: 1 }
  ]
});
scene("talk_hedda_day2@commons_laundry", {
  steps: [
    ...HERE("hedda", "day2@commons_laundry",
      "In the Commons laundry Hedda stands in front of the second washing machine with her arms folded, as if waiting for it to confess.",
      "In the Commons laundry a tiny girl with green hair and a crown of wildflowers stands in front of the second washing machine with her arms folded, as if waiting for it to confess."),
    T("hedda", "\"It ate a sock. Trixie's. Yellow, with a bee on it.\" She raps on the drum. \"It knows what it did.\""),
    T("hedda", "\"First day of the rota, and three people have already gone out of turn. I'm writing the turns in pen now. Pencil is an invitation.\""),
    { choice: [
      { text: "\"It's only a sock, Hedda.\"", steps: [
        ME("\"It's only a sock, Hedda.\""),
        T("hedda", "\"It's only a sock TODAY. Tomorrow it's a shirt. Then it's a policy.\" Then, a little less loudly: \"And it was Trixie's favorite.\""),
        AFF("hedda", -1, "Said it was only a sock") ] },
      { text: "Get down on the floor and fish behind the drum.", steps: [
        { text: "You lie on the cool tiles and reach into the gap behind the drum. Lint, a coin, and something soft. You pull out a yellow sock with a bee on it." },
        T("hedda", "She holds it up like a verdict. \"EVIDENCE.\" Then, folding it very gently: \"She'll be so pleased.\""),
        AFF("hedda", 2, "Rescued Trixie's sock from the machine"),
        NOTE("hedda", "Waged war on the second washing machine in the Commons laundry over one of Trixie's socks.") ] },
      { text: "\"Have you looked behind the drum?\"", steps: [
        ME("\"Have you looked behind the drum?\""),
        T("hedda", "\"Twice. With a flashlight. There's a gap at the back, and everything that goes in there is gone forever.\" Darkly. \"Like a council budget.\"") ] }
    ] },
    ...OUT("hedda", "day2@commons_laundry"),
    T("hedda", "\"One sock in, one sock out.\" She has chalked it on the machine. \"It's been warned.\""),
    { time: 1 }
  ]
});

scene("talk_hedda_classes", {
  steps: [
    ...IN("hedda", "classes"),
    { when: (s) => s.day === 5 && s.minutes >= 1080, jump: "grill" },
    { when: (s) => s.day === 3 && s.minutes < 540, jump: "pre" },
    { when: (s) => !!s.flags["lore1_done"], ...T("hedda", "\"You heard me ask. In Lore and History. A whole WAR above the clouds, and not one word about the catering.\" Her eyes narrow. \"Somebody had to.\"") },
    { when: (s) => !s.flags["lore1_done"], ...T("hedda", "\"Lore and History. Professor Ashdown told us about wars above the clouds, and not one person asked what anybody ate.\" Her eyes narrow. \"So I asked.\"") },
    { when: (s) => !!s.flags["lore1_done"], ...T("hedda", "\"And she answered it. Properly.\" Grudging. \"I went to her afterwards and asked for a source. She HAD one.\"") },
    { when: (s) => !s.flags["lore1_done"], ...T("hedda", "\"She answered it. Properly.\" Grudging. \"Love and admiration. They live on being adored. Nobody has to die for it.\"") },
    T("hedda", "\"I've put her on my list of reasonable adults. It's a short list. Mama's on it, under protest.\""),
    LEARN("hedda_x_reasonable_adults"),
    { choice: [
      { text: "\"Who else is on the list?\"", steps: [
        ME("\"Who else is on the list?\""),
        T("hedda", "\"The nurse, provisionally. You, if you keep signing things.\""),
        { choice: [
          { text: "\"I'll read the next one properly. Page two as well.\"", steps: [
            ME("\"I'll read the next one properly. Page two as well.\""),
            T("hedda", "\"Page two is the important one. Nobody reads page two.\"") ] },
          { text: "\"I'll sign whatever you bring me. You don't even have to explain.\"", steps: [
            ME("\"I'll sign whatever you bring me. You don't even have to explain.\""),
            T("hedda", "\"Don't.\" Sharp, for once not loud. \"If you sign without reading it, it's worth nothing. Read it. Then sign it, or don't.\""),
            LEARN("hedda_dislike_7"),
            AFF("hedda", -1, "Offered to sign unread") ] }
        ] } ] },
      { text: "\"Did you ask about the food, or for them?\"", steps: [
        ME("\"Did you ask about the food, or for them?\""),
        T("hedda", "\"For them. Obviously.\" A pause, and something nearly like a smile. \"Nobody ever asks what the creatures eat.\""),
        AFF("hedda", 1, "Took her question seriously") ] },
      { text: "\"Ever thought about just having a burger and a quiet life?\"", steps: [
        ME("\"Ever thought about just having a burger and a quiet life?\""),
        T("hedda", "\"Every day somebody suggests it.\" Flat, and not loud. \"As if it were a new idea. As if I'd never heard of burgers.\" She looks away up the path. \"It isn't funny the first time either.\""),
        LEARN("hedda_dislike_4"),
        AFF("hedda", -2, "Joked about her being vegan") ] },
      { text: "\"The Club Fair's this afternoon.\"", when: (s) => s.day === 3, steps: [
        ME("\"The Club Fair's this afternoon.\""),
        T("hedda", "\"Half past two. I've applied for a stall.\" A pause. \"I've applied for a stall in the sense that I've decided where it's going.\"") ] },
      { text: "\"Bonfire tonight.\"", when: (s) => s.day === 5, steps: [
        ME("\"Bonfire tonight.\""),
        T("hedda", "\"Wood at six, fire at a quarter to seven. They're GRILLING. I've been promised one clean grill. Promised. In front of a witness.\""),
        LEARN("hedda_x_clean_grill") ] }
    ] },
    { jump: "end" },
    { label: "grill" },
    { text: "Down at the bonfire pit Hedda is inspecting the grills before the fire is lit, one at a time, with the face of a health inspector at a crime scene." },
    T("hedda", "\"That one's had sausages on it. That one's had sausages on it. THIS one\" — the far one, scrubbed to the bars — \"is clean, and it stays clean. I've been promised.\""),
    LEARN("hedda_x_clean_grill"),
    T("hedda", "\"Fire at a quarter to seven. If you see anybody near this grill with a sausage, shout. I'll bring the megaphone.\""),
    { label: "end" },
    ...OUT("hedda", "classes"),
    ...POOL("hedda", P_HEDDA),
    { end: true },
    { label: "pre" },
    T("hedda", "\"First bell at twenty to nine. I've got my timetable, a spare pen and a list of questions for every teacher.\" She pats her apron. \"Seven questions. Eight if the first one dodges.\""),
    { time: 2 }
  ]
});

scene("talk_hedda_club_fair", {
  steps: [
    ...IN("hedda", "club_fair"),
    { when: AT_FAIR, text: "Hedda's stall has no permit, three causes and a megaphone. It has been moved twice; the chalk outlines of its first two positions are still on the gravel." },
    T("hedda", (s) => AT_FAIR(s) ? "\"SAVE THE GULLS. FAIR LANES. ONE CLEAN GRILL AT THE BONFIRE.\" She points at each sheet in turn. \"Pilar from the council moved me twice. I moved back once. That's a dialogue.\""
      : "\"SAVE THE GULLS. FAIR LANES. ONE CLEAN GRILL AT THE BONFIRE. Three sheets at the fair.\" She counts them off on her fingers. \"Pilar from the council moved me twice. I moved back once. That's a dialogue.\""),
    LEARN("hedda_x_fair_stall"),
    T("hedda", "\"And I joined the gardening club, which is me and Trixie and a man with an oil can, and the Judge Circle, so I know the rules before I break them.\""),
    LEARN("hedda_x_clubs"),
    { choice: [
      { text: "Sign the gull sheet.", when: AT_FAIR, steps: [
        { text: "You sign. She hands you a leaflet, then another one." },
        T("hedda", "\"Solidarity. Give the second one to Nathan. He'll read it out loud, and then everybody's read it.\""),
        AFF("hedda", 1, "Signed at the fair") ] },
      { text: "\"One clean grill?\"", steps: [
        ME("\"One clean grill?\""),
        T("hedda", (s) => "\"" + (s.day === 5 ? "Tonight's" : "Friday's") + " bonfire. They're grilling. I've asked for ONE grill to stay clean. It's a compromise.\" Grim. \"I hate compromises, so you know I mean it.\""),
        LEARN("hedda_x_clean_grill"),
        NOTE("hedda", "Asked for one clean grill at the Bonfire Mixer, as 'a compromise'.") ] },
      { text: "\"Do you ever give it a rest?\"", steps: [
        ME("\"Do you ever give it a rest?\""),
        { when: AT_FAIR, text: "The megaphone goes down onto the table, very carefully, as if it might break." },
        { when: (s) => !AT_FAIR(s), text: "For once she says nothing at all, very carefully, as if something might break." },
        T("hedda", "\"…No.\" She straightens a leaflet that does not need straightening. \"If I give it a rest, the gulls get a rest from being counted, and nobody notices when they go.\" Then, loud again, a beat too late: \"NEXT.\""),
        AFF("hedda", -2, "Told her to give it a rest") ] },
      { text: "\"When does the Judge Circle meet?\"", steps: [
        ME("\"When does the Judge Circle meet?\""),
        T("hedda", "\"Mondays, seven o'clock, Seminar Room 2B. The first one's next week. Bring a ruling you got wrong.\" A pause. \"I'm bringing one somebody ELSE got wrong. That's allowed. I checked.\"") ] }
    ] },
    ...OUT("hedda", "club_fair"),
    ...POOL("hedda", P_HEDDA)
  ]
});

scene("talk_hedda_bonfire", {
  steps: [
    ...IN("hedda", "bonfire"),
    { when: AT_FIRE, text: "Hedda stands guard over the far grill with a pair of tongs she has no intention of handing to anybody." },
    { when: AT_FIRE, say: "hedda", text: "\"Corn, peppers, zucchini. This is the clean grill. It is the most popular grill at this fire, and nobody will admit it.\"" },
    Object.assign(LEARN("hedda_x_clean_grill"), { when: AT_FIRE }),
    { when: (s) => !AT_FIRE(s) && !DAY6AM(s), say: "hedda", text: "\"The bonfire. The clean grill held. Nobody put a sausage on it. I watched it for three hours.\" She considers. \"Tonight was good. I'm allowed to say that.\"" },
    { when: DAY6AM, say: "hedda", text: "\"The clean grill held. Nobody put a sausage on it. I watched it for three hours.\"" },
    { when: DAY6AM, say: "hedda", text: "\"Thirty-eight gulls this morning. Three fewer. They don't like smoke.\" She shuts the notebook. \"Last night was good, though. I'm allowed to say both.\"" },
    Object.assign(LEARN("hedda_5"), { when: DAY6AM }),
    T("hedda", "\"The boy from Rare Hall in the chef's bandana brought me a whole tray. He asked what I eat FIRST.\" She says it like a complaint, and it is not one. \"Nobody asks first.\""),
    LEARN("hedda_x_rafa_tray"),
    FEEL("hedda", "rafa", 1, "Brought her a tray and asked what she eats first"),
    NOTE("hedda", "At the Bonfire Mixer a boy from Rare Hall in a chef's bandana asked her first what she eats. She has not recovered."),
    { choice: [
      { text: "\"Save me some corn.\"", when: AT_FIRE, steps: [
        ME("\"Save me some corn.\""),
        T("hedda", "\"Earn it.\" She points the tongs at the woodpile. \"Carry. Then corn.\""),
        { text: "You carry. She saves you the best one, and pretends it was the nearest." },
        AFF("hedda", 1, "Helped at the fire") ] },
      { text: "Fetch a sausage from the next grill and eat it beside her.", when: AT_FIRE, steps: [
        { text: "You come back from the next grill with a sausage on a stick and stand beside her clean grill to eat it. She looks at the sausage. Then at you." },
        T("hedda", "\"Not. At. My. Grill.\" Each word on its own. \"Go and eat that over THERE. Where I can't hear it.\""),
        LEARN("hedda_dislike_1"),
        TELL("hedda", "rowan_x_eats_meat"),
        AFF("hedda", -2, "Ate a sausage at her clean grill") ] },
      { text: "\"So he's on the list?\"", when: (s) => KNOWS(s, "hedda_x_reasonable_adults"), steps: [
        ME("\"So he's on the list?\""),
        T("hedda", "\"PROVISIONALLY.\" Much too loud. A gull takes off. \"…Provisionally.\"") ] },
      { text: "\"So he's a reasonable person?\"", when: (s) => !KNOWS(s, "hedda_x_reasonable_adults"), steps: [
        ME("\"So he's a reasonable person?\""),
        T("hedda", "\"PROVISIONALLY.\" Much too loud. A gull takes off. \"…Provisionally.\"") ] },
      { text: "\"Are you going to town tomorrow?\"", when: (s) => s.day === 5, steps: [
        ME("\"Are you going to town tomorrow?\""),
        T("hedda", "\"First cart, nine o'clock. Port Mulligan has a quay and a fish market, so I have a clipboard.\""),
        { choice: [
          { text: "\"You and your clipboard. It's kind of cute.\"", steps: [
            ME("\"You and your clipboard. It's kind of cute.\""),
            T("hedda", "\"It is not CUTE.\" A gull lifts off the nearest roof. \"It has questions on it. For the fishmongers. About where the fish COME from.\""),
            AFF("hedda", -1, "Called the clipboard cute") ] },
          { text: "\"What's on the clipboard?\"", steps: [
            ME("\"What's on the clipboard?\""),
            T("hedda", "\"Questions. For the fishmongers. Where the fish come from, and how many came back.\"") ] }
        ] } ] },
      { text: "\"Going to town today?\"", when: (s) => s.day === 6, steps: [
        ME("\"Going to town today?\""),
        T("hedda", "\"Carts on the hour from the main gate, nine till twelve. Sign out at the lodge. I've signed out already. I signed out at seven. They weren't open.\"") ] }
    ] },
    ...OUT("hedda", "bonfire"),
    ...POOL("hedda", P_HEDDA)
  ]
});

scene("talk_hedda_town", {
  steps: [
    ...IN("hedda", "town"),
    { when: (s) => s.day === 6 && s.minutes >= 660 && s.minutes < 900, text: "On the quay at Port Mulligan Hedda stands with her notebook open and her lips moving, turning slowly on the spot like a lighthouse." },
    T("hedda", (s) => s.day === 6 && s.minutes >= 660 && s.minutes < 900 ? "\"Two hundred and twelve gulls on this quay. Two hundred and TWELVE. They're all here, Rowan. They come for the fish heads. Somebody should tell the fish.\"" : "\"Two hundred and twelve gulls on the quay in Port Mulligan. Two hundred and TWELVE. That's where they all went, Rowan. They go for the fish heads.\""),
    LEARN("hedda_5"),
    { choice: [
      { text: "\"Njord. Is that a fishing name?\"", when: (s) => !s.flags["tod_pried_hedda"] && !KNOWS(s, "hedda_7"), steps: [
        ME("\"Njord. Is that a fishing name?\""),
        { text: "The volume goes out of her all at once." },
        T("hedda", "\"…Yes. My family fish. Off the Gannet Isles. Four boats.\" She looks at the gulls, not at you. \"I haven't been home in two years.\""),
        LEARN("hedda_7"),
        T("hedda", "\"Don't. I know. I eat nothing that swims, and I come from people who sell it. I KNOW.\""),
        LEARN("hedda_2"),
        AFF("hedda", 1, "Asked about the name"),
        NOTE("hedda", "Comes from a family of fishermen on the Gannet Isles and has not been home in two years.") ] },
      { text: "\"There's a sign for fishing trips on the quay. Two hours. Want to go?\"", when: (s) => s.day === 6 && s.minutes < 1080, steps: [
        ME("\"There's a sign for fishing trips on the quay. Two hours. Want to go?\""),
        T("hedda", "\"For FUN?\" Every gull on the bollard leaves at once. \"You put a hook through something's face and call it a morning out. No. NO. And don't tell me it's relaxing. It's relaxing for ONE of you.\""),
        LEARN("hedda_dislike_6"),
        AFF("hedda", -2, "Suggested fishing for fun") ] },
      { text: "\"Did you count them twice?\"", steps: [
        ME("\"Did you count them twice?\""),
        T("hedda", "\"Three times. A boy threw chips and I had to start again.\" Darkly. \"There should be a law. There probably is. I'll find it.\"") ] },
      { text: "\"Are you going to the Night Market?\"", when: (s) => s.day === 6 && s.minutes < 1290, steps: [
        ME("\"Are you going to the Night Market?\""),
        T("hedda", "\"For the lanterns. Not the skewers.\" A pause. \"Mostly not the skewers. The last cart back is half past nine, and I'm going to be ON it, unlike some people.\"") ] },
      { text: "\"Beach Day tomorrow.\"", when: (s) => s.day === 6, steps: [
        ME("\"Beach Day tomorrow.\""),
        T("hedda", "\"Driftwood Cove, lifeguard from two. I'm going for the crabs. Somebody has to watch where people put their feet.\"") ] },
      { text: "\"Beach Day this afternoon.\"", when: (s) => s.day === 7, steps: [
        ME("\"Beach Day this afternoon.\""),
        T("hedda", "\"From two. Volleyball at half past. I'm going for the crabs. Somebody has to watch where people put their feet.\"") ] }
    ] },
    ...OUT("hedda", "town"),
    ...POOL("hedda", P_HEDDA)
  ]
});

scene("talk_hedda_beach", {
  steps: [
    ...IN("hedda", "beach"),
    { when: (s) => s.day === 7 && s.minutes < 840, jump: "pre" },
    { when: AT_COVE, text: "Hedda kneels at the edge of the water at Driftwood Cove, very still, her flower crown askew, a small crab in her cupped hands." },
    { when: AT_COVE, say: "hedda", text: "\"It was on its back by the volleyball net. Nathan nearly stepped on it.\" Quietly: \"It's fine. Look. It's fine.\"" },
    { when: (s) => !AT_COVE(s), say: "hedda", text: "\"There was a crab on its back by the volleyball net at the cove. Nathan nearly stepped on it.\" Quietly: \"I put it under a rock. It's fine.\"" },
    { text: "She wipes her eyes on her sleeve, hard, as if they had done it without permission." },
    LEARN("hedda_8"),
    FEEL("hedda", "nathan", -1, "Nearly stepped on a crab at Beach Day"),
    { choice: [
      { text: "Crouch down and help her find a good rock.", when: AT_COVE, steps: [
        { text: "You find one with a hollow underneath, out of the way of feet. She sets the crab down by it. It thinks, then goes in sideways." },
        T("hedda", "\"Good choice,\" she says, thickly. \"That's a good rock.\""),
        AFF("hedda", 2, "Was gentle with the crab") ] },
      { text: "\"Are you all right?\"", steps: [
        ME("\"Are you all right?\""),
        T("hedda", "\"I'm FINE.\" Then, much smaller: \"Things get stepped on. That's all. Somebody should look where they're going.\""),
        { choice: [
          { text: "\"You did the right thing.\"", steps: [
            ME("\"You did the right thing.\""),
            T("hedda", "\"…Yes.\" She sniffs, hard. \"I know.\"") ] },
          { text: "\"Nathan didn't mean it. He just doesn't look where he's going.\"", steps: [
            ME("\"Nathan didn't mean it. He just doesn't look where he's going.\""),
            T("hedda", "\"I know he didn't MEAN it.\" Very quiet. \"Nobody ever means it. That's how it keeps happening.\""),
            AFF("hedda", -1, "Made excuses for Nathan") ] }
        ] } ] },
      { text: "\"It's only a crab, Hedda.\"", steps: [
        ME("\"It's only a crab, Hedda.\""),
        T("hedda", "\"I KNOW it's only a crab.\" Loud, and then not loud at all: \"Everything's only something.\""),
        { text: "She turns her back on you to finish what she was doing." },
        LEARN("hedda_dislike_5"),
        AFF("hedda", -2, "Said it was only a crab") ] },
      { text: "Leave her be.", steps: [
        { text: "You leave her to it. Some things are better done without an audience." } ] },
      { text: "\"The weekly sheet's out tomorrow.\"", steps: [
        ME("\"The weekly sheet's out tomorrow.\""),
        T("hedda", "\"Quarter to eight. First printed one of the season. The climbers get a pencil arrow from whoever gets there first.\" A sniff. \"I'm bringing my own pencil. In case.\""),
        { choice: [
          { text: "\"You care about everything, don't you? Doesn't it wear you out?\"", steps: [
            ME("\"You care about everything, don't you? Doesn't it wear you out?\""),
            T("hedda", "\"Yes.\""),
            { text: "Just that. She looks at the sea for a moment, and the pencil goes still." },
            T("hedda", "\"Somebody has to.\""),
            AFF("hedda", -1, "Asked if it wears me out") ] },
          { text: "\"Pencil arrows. Very official.\"", steps: [
            ME("\"Pencil arrows. Very official.\""),
            T("hedda", "\"It's the closest thing to official this place has. I intend to be the closest thing to a pencil.\"") ] }
        ] } ] }
    ] },
    NOTE("hedda", "Cried over a crab at Beach Day, privately and furiously."),
    ...OUT("hedda", "beach"),
    ...POOL("hedda", P_HEDDA),
    { end: true },
    { label: "pre" },
    T("hedda", "\"Beach Day. Driftwood Cove from two, volleyball at half past.\" She has a bucket. \"For crabs. Not for keeping. For MOVING. Out of the way of volleyball.\""),
    { time: 2 }
  ]
});

// Folgezeilen zur Nacht an der Tür (FFR oben): Protokoll nach dem lover-Pfad, höflich-kühl nach ff_door_fail, Liste nach ff_kept_rule
const FFR_HEDDA = [
  { label: "ffr" },
  { when: FFX, jump: "ffr_fail" },
  { when: FFK, jump: "ffr_kept" },
  { when: FFHOW("charm"), say: "hedda", text: "\"Your attempt is in the notebook. Six minutes past one, doorway, four out of ten.\" She doesn't look up. \"Trixie wanted to give it a seven. Trixie isn't on the panel.\"" },
  { when: FFHOW("boots"), say: "hedda", text: "\"Boots: you. Water: Trixie. Torch: me.\" She taps the notebook. \"The rota held. Things that hold go in the minutes. You're in the minutes.\"" },
  { when: FFHOW("line"), say: "hedda", text: "\"I told her. 'You were magnificent.' Word for word.\" Flat as the minutes. \"She made me say it twice. I am not saying it a third time.\"" },
  { when: FFHOW0, say: "hedda", text: "\"Friday. One door, one flashlight, one Freya asleep standing up.\" She writes it down. \"I've never seen anybody do that. I counted it twice.\"" },
  T("hedda", "\"She's signed the new rota. Not after one, not across my doorway.\" A pause. \"First petition of mine she's ever read before signing.\""),
  { choice: [
    { text: "\"Put me down for boots again.\"", steps: [
      ME("\"Put me down for boots again.\""),
      T("hedda", "\"There's a waiting list.\" A pause, and she writes something down. \"You're at the top of it. Don't tell anybody.\""),
      AFF("hedda", 1, "Volunteered for the rota") ] },
    { text: "\"Do I get a second go at the charm?\"", when: FFHOW("charm"), steps: [
      ME("\"Do I get a second go at the charm?\""),
      T("hedda", "\"Appeals go in writing.\" Not a flicker. \"I'll give it a five if the spelling's good.\"") ] },
    { text: "Leave it in the minutes.", steps: [] }
  ] },
  { jump: "ffr_end" },
  { label: "ffr_fail" },
  T("hedda", "\"Vance.\" Not unfriendly. Not friendly either. \"Thirty-four gulls this morning. None of them tried to follow anybody home.\""),
  { choice: [
    { text: "\"I'm sorry about Friday. It was stupid.\"", steps: [
      ME("\"I'm sorry about Friday. It was stupid.\""),
      T("hedda", "\"It was.\" A tick in the notebook. \"Noted. Stupid is fixable. I've got a form for it.\""),
      AFF("hedda", 1, "Called Friday stupid, without a speech"),
      FEEL("hedda", "rowan", 1, "Called Friday stupid, without a speech") ] },
    { text: "\"She did ask me in, Hedda.\"", steps: [
      ME("\"She did ask me in, Hedda.\""),
      T("hedda", "\"She also told the porch rail she loved it. It's still a porch rail.\" Flat. \"Next question.\""),
      AFF("hedda", -1, "Explained Friday away") ] },
    { text: "Leave her to the gulls.", steps: [] }
  ] },
  { jump: "ffr_end" },
  { label: "ffr_kept" },
  T("hedda", "\"Freya told me at breakfast. Twice. Once for each of us.\" She writes something down, carefully. \"You said 'rule' at the door. I've put you on the list of reasonable adults.\""),
  T("hedda", "\"Provisionally. It's a short list. Mama's on it under protest.\""),
  AFF("hedda", 1, "Kept Freya's rule for her"),
  { label: "ffr_end" },
  { flag: "ff_react_hedda" },
  { time: 3 }
];
scene("talk_hedda_week2", {
  steps: [
    ...IN("hedda", "week2"),
    { when: FFR("hedda"), jump: "ffr" },
    { when: (s) => s.day === 8 && s.minutes < 465, jump: "pre" },
    T("hedda", "\"The sheet's out. I'm up four places and down three. That's a net of one, which is a trend.\""),
    LEARN("hedda_x_week1"),
    T("hedda", "\"Also: the gull count is down four since the bonfire. I wrote to the council. They sent me a form. I filled in the form and wrote on the back of it.\""),
    LEARN("hedda_5"),
    { when: (s) => !!s.flags["freya_open_secret"], say: "hedda", text: "\"And I share a WALL with Freya.\" A look at you of enormous, deliberate neutrality. \"That's all I'm saying. That is the whole statement.\"" },
    Object.assign(TELL("hedda", "rowan_x_slept_with_freya"), { when: (s) => !!s.flags["freya_open_secret"] }),
    { choice: [
      { text: "\"What's the petition this week?\"", steps: [
        ME("\"What's the petition this week?\""),
        T("hedda", "\"Lamps on the boardwalk. They burn all night, and the moths go mad for them. Trixie says so, and Trixie would know.\""), LEARN("hedda_x_moth_lamps") ] },
      { text: "\"What's on this week?\"", steps: [
        ME("\"What's on this week?\""),
        { when: UPK(), say: "hedda", text: (s) => "\"" + CAP(UP(s).t) + ". Then classes, then supper, then classes. I've drawn up a timetable. It has a column for protest.\"" },
        { when: (s) => !UP(s), say: "hedda", text: "\"Classes. Ranked games. Supper at six. And every Monday, a new sheet with somebody's arrow on it.\" Darkly. \"Usually not mine.\"" } ] },
      { text: "Nod along, in the voice for small children: \"That's great, Hedda. Really.\"", steps: [
        ME("\"That's great, Hedda. Really. Keep it up.\""),
        T("hedda", "\"Don't humor me.\" Instantly. \"I can HEAR it. Everybody thinks I can't hear it.\" A sharp look. \"Disagree with me or leave it alone. Don't pat it.\""),
        LEARN("hedda_dislike_7"),
        AFF("hedda", -1, "Humored her") ] },
      { text: "\"A net of one is a trend?\"", steps: [
        ME("\"A net of one is a trend?\""),
        T("hedda", "\"It is if you're the one trending.\"") ] }
    ] },
    ...OUT("hedda", "week2"),
    { when: FFR("hedda"), jump: "ffr" },
    ...POOL("hedda", P_HEDDA),
    { end: true },
    { label: "pre" },
    T("hedda", "\"The sheet goes up at quarter to eight. I'll be there from seven. Somebody has to hold the pencil.\""),
    { time: 2 },
    { end: true },
    ...FFR_HEDDA
  ]
});

scene("talk_hedda_tod", {
  steps: [
    ...IN("hedda", "tod"),
    T("hedda", "\"Ashton Beaumont-Lyle eats KIPPERS. For breakfast. On purpose.\" She has plainly been thinking about it all night. \"We argued till one. He's wrong, but he argues properly. I hate that.\""),
    LEARN("ashton_x_kippers"),
    FEEL("hedda", "ashton", 1, "Argued with her till one in the morning, properly"),
    { choice: [
      { text: "\"Who won?\"", steps: [
        ME("\"Who won?\""),
        T("hedda", "\"Nobody. That's how you know it was a proper argument.\"") ] },
      { text: "\"Sounds like you two secretly get on.\"", steps: [
        ME("\"Sounds like you two secretly get on.\""),
        T("hedda", "\"We do NOT get on. We ARGUE.\" She glares at you over the notebook. \"That's completely different. Write that down.\""),
        AFF("hedda", -1, "Said Ashton and I get on") ] },
      { text: "\"Maybe let him have his kippers? It's only breakfast.\"", steps: [
        ME("\"Maybe let him have his kippers? It's only breakfast.\""),
        T("hedda", "\"Only breakfast.\" Flat. \"Everything is only breakfast to somebody.\""),
        LEARN("hedda_dislike_2"),
        AFF("hedda", -1, "Said it was only breakfast") ] }
    ] },
    { when: (s) => !!s.flags["tod_pried_hedda"], say: "hedda", text: "\"And you asked about home twice.\" No volume at all. \"Don't. Not in front of a fire full of people. Not yet.\"" },
    { when: (s) => !!s.flags["tod_asked_hedda"] && !s.flags["tod_pried_hedda"], say: "hedda", text: "\"You asked me a truth and I told it. I'm better at truths than people think. It's the leaflets. Practice.\"" },
    { when: (s) => !!s.flags["tod_dared_hedda"], say: "hedda", text: "\"And your dare. I did it. I'd do it again.\" She glares, without heat. \"Don't tell anybody I said that.\"" },
    { when: (s) => !!s.flags["tod_fiona_secret"], say: "hedda", text: "\"Fiona, at the end.\" Quiet. \"I've been rude about that candle. I'm stopping.\"" },
    { when: UPK(), say: "hedda", text: (s) => "\"Anyway. " + CAP(UP(s).t) + ". Life goes on. Even after kippers.\"" },
    { choice: [
      { text: "\"You looked like you were having fun last night.\"", steps: [
        ME("\"You looked like you were having fun last night.\""),
        T("hedda", "\"I was.\" Suspicious, then not. \"I'm allowed. It's in the rules. I checked.\"") ] },
      { text: "\"You should relax like that more often. It suits you better than the shouting.\"", steps: [
        ME("\"You should relax like that more often. It suits you better than the shouting.\""),
        T("hedda", "\"The shouting is the part that gets things done.\""),
        { text: "She looks down at her hands for a moment, as if checking they are still the same hands." },
        T("hedda", "\"…But thank you. I think.\""),
        AFF("hedda", -1, "Liked me better quiet") ] }
    ] },
    ...OUT("hedda", "tod"),
    ...POOL("hedda", P_HEDDA)
  ]
});

// ════════ TRIXIE (Bungalow 2) ════════
const P_TRIXIE = [
  { when: UPM("trixie"), t: (s) => "\"Ooh, and " + UP(s, "trixie").t + "! I've written it on my hand.\" She shows you. It is written on a leaf. \"Same thing.\"" },
  { when: (s) => MORN(s) && KNOWS(s, "trixie_2"), t: "\"Good morning! The bee hotel's got a new guest. She checked in at six and she's ever so particular about the end room.\"" },
  { when: (s) => s.minutes >= 780 && s.minutes < 1080 && s.location !== "greenhouse", t: "\"I'm off to the greenhouse in a bit. Afternoons are when the hive's chattiest. You can come, if you're slow about it.\"" },
  { when: AFTN, t: "\"It's so warm the beetles are out in the middle of the day. That's not usual. They look ever so surprised.\"" },
  "\"Are you climbing the ladder? Dad says the trick is not looking down.\" A beat. \"I always look down. There's beetles down there.\"",
  { when: (s) => !!s.flags["met_hedda"] && s.minutes >= 840 && s.minutes < 1080, t: "\"Hedda's usually at the job board in the afternoons, pinning petitions over other petitions. The ones underneath must feel ever so squashed.\"" },
  { when: (s) => s.minutes >= 840 && s.minutes < 1080, t: "\"Supper's at six! I help Mama with the plates if I'm early. She lets me as long as I don't bring anything alive.\"" },
  "\"Somebody on the Terraces was playing spiders. I said hello to every one of them.\" A pause. \"He didn't like that. They did.\"",
  // Ihr Moth „Sir Dusty“ ist bei Brant „on loan“ (Nathans Quest „The Evidence“, 71-q-nathan.js), bis er zurückkommt
  { when: (s) => s.day >= 11 && !s.flags["brant_hollowed"] && !(STORY.casebook && STORY.casebook.isReturned(s) && STORY.casebook.has(s, "moth")), t: "\"Sir Dusty's on loan. He's my best Moth. A boy's looking after him.\" A small pause. \"It's been ever such a long day, for a loan.\"" },
  { when: (s) => !!(STORY.casebook && STORY.casebook.isReturned(s) && STORY.casebook.has(s, "moth")), t: "\"Sir Dusty's home! He's had a bath. Well. A new sleeve. It's the same thing, for a Moth.\"" }
];
// Rowan hat Trixies Satz zum gemeinsamen Spiel schon gleich danach gehört (pl2_trixie nach Runde 2, pl3_opp nach Runde 3)
const TR_SEEN = (s) => { const k = KEY("trixie", s), d = s.scenesDone || {}; return (k === "placement_r2" && !!d.pl2_trixie) || (k === "placement_r3" && !!d.pl3_opp); };
scene("talk_trixie_post_placement", {
  steps: [
    ...IN("trixie", "post_placement"),
    { text: "Trixie has her nose and both palms flat against the greenhouse glass. A tag on the door says OPEN TOMORROW. Inside, under a sheet in the corner, something is humming." },
    T("trixie", "\"There's a hive in there! A real one! They're cross, but only a bit. Like when you've moved house and can't find the kettle.\""),
    { when: (s) => WON("trixie")(s) && !TR_SEEN(s), say: "trixie", text: "\"You beat me! You got the queen. It was ever so neat, I didn't even mind.\"" },
    { when: (s) => LOST("trixie")(s) && !TR_SEEN(s), say: "trixie", text: "\"I blew you up! Sorry! Buzz, buzz, bang.\" A gap-toothed wince. \"Was it all right? You looked a bit pale after.\"" },
    { when: (s) => WON("trixie")(s) && TR_SEEN(s), say: "trixie", text: "\"The queen's forgiven you, by the way. I asked her again after.\"" },
    { when: (s) => LOST("trixie")(s) && TR_SEEN(s), say: "trixie", text: "\"You've got your color back! I was a bit worried, after the bang. Only a bit.\"" },
    { when: NOPLAY("trixie"), say: "trixie", text: "\"I didn't win much. Baylee's dinosaurs sat on my bees. Very politely, but they sat.\" A shrug that goes all the way down to her shoes. \"Dad'll ask, and I'll tell him about the hive instead.\"" },
    Object.assign(LEARN("trixie_x_placement"), { when: NOPLAY("trixie") }),
    { when: NOPLAY("trixie"), say: "trixie", text: (s) => ["\"Somebody said you didn't win any. That's all right! The first day's mostly for finding out where the doors are.\"",
      "\"And you won one! One's lovely. One's a whole bee.\"",
      "\"And you won two! That's ever so good. Nathan told everybody. Twice.\"",
      "\"And you won ALL of them! Nathan's been telling the palm trees.\""][WINS(s)] },
    TELL("trixie", "rowan_x_placement_record"),
    { when: (s) => !!s.flags["trixie_ferry_belinda"], say: "trixie", text: "\"And Belinda's safe! The bee from the boat. She's in a matchbox in my pocket with a bit of clover. She's going in the bee hotel tonight.\"" },
    T("trixie", "\"I'm in bungalow two, with Freya and Hedda. Freya's hardly said a word since we got the key, and Hedda hasn't stopped. It's like living with weather.\""),
    LEARN("trixie_x_dorm", "freya_x_dorm", "hedda_x_dorm"),
    T("trixie", "\"Are you all right, though? Properly? You've got a placement face.\""),
    LEARN("trixie_8"),
    { choice: [
      { text: "\"Honestly? Tired.\"", steps: [
        ME("\"Honestly? Tired.\""),
        T("trixie", "\"Tired's honest. Tired's allowed.\" She pats the grass beside her. \"Sit. It's warm, and the bees are loud enough for both of us.\""),
        LEARN("trixie_like_3"),
        AFF("trixie", 1, "Answered honestly"),
        { text: "You sit. After a while she pulls a fat notebook out of her satchel and opens it on her knees: page after page of drawn insects, a family to each page, every one with a crowned queen at the top." },
        T("trixie", "\"Forty-one families. None of them are in the game yet. I'm going to put them in.\" Quite matter-of-fact. \"This one's moths. They're very polite.\""),
        LEARN("trixie_10"),
        { choice: [
          { text: "\"Tell me about the moths.\"", steps: [
            ME("\"Tell me about the moths.\""),
            T("trixie", "\"They go toward the brightest thing, every time, even when it's a bad idea. So their cards get stronger the more light there is.\" She beams. \"And weaker in the dark. That's fair, isn't it? Everybody's weaker in the dark.\""),
            LEARN("trixie_like_5"),
            AFF("trixie", 1, "Asked about the insect families") ] },
          { text: "\"Forty-one is a lot.\"", steps: [
            ME("\"Forty-one is a lot.\""),
            T("trixie", "\"There's millions of insects. Forty-one is hardly any.\" Quite kindly. \"I'm starting small.\"") ] }
        ] } ] },
      { text: "\"I'm fine.\"", steps: [
        ME("\"I'm fine.\""),
        { text: "She looks at you for a long, kind moment, the way she looked through the glass." },
        T("trixie", "\"That's a through-the-teeth fine. I'll ask again tomorrow.\""), LEARN("trixie_dislike_4"),
        T("trixie", "\"Tell me one true thing about today instead. Just one. Then you can go.\""),
        { choice: [
          { text: "\"The domes were louder than I thought.\"", steps: [
            ME("\"The domes were louder than I thought.\""),
            T("trixie", "\"They were! Like a hive that's been kicked.\" She nods hard. \"There. That's a true thing. That counts.\""),
            AFF("trixie", 1, "Told her a true thing") ] },
          { text: "\"My hands shook at the table.\"", steps: [
            ME("\"My hands shook at the table.\""),
            T("trixie", "\"Mine shake near wasps.\" Very serious. \"Then I keep going and they stop. That's what hands do, I think. They practice being scared so you don't have to.\""),
            TELL("trixie", "rowan_x_hands_shake"),
            AFF("trixie", 2, "Trusted her with it") ] }
        ] } ] },
      { text: "\"Shh. Sorry. I'm too tired for this right now.\"", steps: [
        ME("\"Shh. Sorry. I'm too tired for this right now.\""),
        T("trixie", "\"Oh.\" She goes quiet at once. \"Sorry. I'll be quiet.\""),
        { text: "She is, and turns back to the glass, and somehow that is worse than the talking was." },
        LEARN("trixie_dislike_2"),
        AFF("trixie", -1, "Shushed her") ] },
      { text: "\"How can you tell they're cross?\"", steps: [
        ME("\"How can you tell they're cross?\""),
        T("trixie", "\"The sound! Happy's a hum, like a kettle not quite on. Cross is higher, and it stops and starts. Listen.\""),
        LEARN("trixie_7"),
        { text: "You listen. It does stop and start." },
        NOTE("trixie", "Can tell what a hive is upset about from the sound it makes."),
        T("trixie", "\"Dad taught me. And Grandad taught him. We've had bees on the edge of the moor for four generations.\" She touches the little enamel bee on her collar. \"So I'm not really guessing. I'm remembering.\""),
        LEARN("trixie_5"),
        NOTE("trixie", "Her family have kept bees on the edge of a high moor for four generations.") ] }
    ] },
    T("trixie", "\"Supper's at six! I'm going to sit next to somebody I don't know yet. That's my plan for every day.\""),
    ...OUT("trixie", "post_placement"),
    T("trixie", "\"Still cross,\" she reports, ear to the glass. \"Getting less.\"")
  ]
});

scene("talk_trixie_evening1", {
  steps: [
    ...IN("trixie", "evening1"),
    { when: (s) => !SUPPED(s), jump: "before" },
    { text: "Trixie is up on the porch rail of bungalow two, pinning a small wooden box under the eaves: drilled holes, bundled reeds, a tiny painted door." },
    LEARN("trixie_2"),
    T("trixie", "\"Bee hotel! For the solitary ones. Not everybody wants a hive. Some of them just want a room and to be left alone.\" A wobble on the rail. \"Like Rana, maybe! I don't know her yet. She just looks like somebody who'd like a room with a tiny door.\""),
    T("trixie", "\"And Mama let me keep the beetle. Well. She didn't say I couldn't. That's nearly the same.\""),
    { when: (s) => !!s.flags["told_row_laundromat"], say: "trixie", text: "\"I liked your true thing. Folding sheets is like bees. Lots of small jobs, and then suddenly everything's tidy.\"" },
    { choice: [
      { text: "\"Want me to hold the rail steady?\"", steps: [
        ME("\"Want me to hold the rail steady?\""),
        { text: "You hold the rail. She climbs the porch post as if it were a staircase, reaches the eaves with one hand and the box with the other, and does the last nail standing on one foot." },
        T("trixie", "\"Thank you! I'd have managed. I climb everything. Trees, walls, the shed at home, Dad.\" She drops down, delighted. \"But it's nicer with somebody holding something.\""),
        LEARN("trixie_like_6"),
        AFF("trixie", 1, "Held the rail") ] },
      { text: "\"Who gets the first room?\"", steps: [
        ME("\"Who gets the first room?\""),
        T("trixie", "\"Whoever comes first! You can't book a bee.\" She considers the tiny door. \"Anybody who stays over in bungalow two gets honey on toast, by the way. That's the rota. Bees and people, same rules.\""),
        LEARN("trixie_x_honey_rota") ] },
      { text: "Swat the mosquito on your arm.", steps: [
        { text: "Something is biting your forearm. You slap it flat." },
        { text: "She winces as if it had been her arm." },
        T("trixie", "\"Oh — he was only having his supper.\" Then, kindly, a little too carefully: \"Blow next time. They go. They nearly always go.\""),
        LEARN("trixie_dislike_1"),
        AFF("trixie", -1, "Swatted a mosquito in front of her") ] },
      { text: "\"How's the beetle?\"", steps: [
        ME("\"How's the beetle?\""),
        T("trixie", "\"Asleep in a matchbox with a bit of lettuce. He had a big day as well.\" Softly: \"Everybody had a big day.\"") ] }
    ] },
    T("trixie", "\"Night, bees,\" she says to the eaves. Then, to you: \"Night, Rowan! Sleep with the window open. The sea's ever so nice to fall asleep to.\""),
    { jump: "out" },
    { label: "before" },
    T("trixie", "\"Supper smells like a garden somebody cooked! Come on, come on!\""),
    { label: "out" },
    ...OUT("trixie", "evening1", 4),
    T("trixie", "\"Night, bees,\" she says to the eaves. Then, to you: \"Night, Rowan!\"")
  ]
});

scene("talk_trixie_day2", {
  steps: [
    ...IN("trixie", "day2"),
    { when: (s) => s.minutes < 465, jump: "pre" },
    { say: "trixie", text: "\"The board! I'm on it! Near the bottom, which Dad says is the best place to start, because then the only way is everywhere.\"" },
    T("trixie", "\"And the greenhouse is OPEN. I've got a corner, for the hive. The man with the oil can said they can stay if I don't name the queen after anybody.\" A beat. \"I named her after him anyway. Silas. She's lovely.\""),
    LEARN("trixie_6", "trixie_x_queen_silas"),
    { choice: [
      { text: "\"Can I come and see the hive?\"", steps: [
        ME("\"Can I come and see the hive?\""),
        T("trixie", "\"Yes! Slowly, though. Bees like slow people.\" She studies you. \"You'd be good at it. You've got a slow face. Afternoons are best, they're chattiest after lunch.\""),
        { choice: [
          { text: "\"I'll bring some bug spray, in case they get cross.\"", steps: [
            ME("\"I'll bring some bug spray, in case they get cross.\""),
            T("trixie", "\"No!\" Then, quickly and much smaller: \"No spray. Not near the hive. Not near anything, really.\""),
            { text: "She smooths her sleeve, as if something had landed on it and been brushed off too hard." },
            T("trixie", "\"They only get cross if you do.\""),
            LEARN("trixie_dislike_3"),
            AFF("trixie", -1, "Offered to bring bug spray") ] },
          { text: "\"A slow face. I'll take that.\"", steps: [
            ME("\"A slow face. I'll take that.\""),
            T("trixie", "\"It's a compliment! Bees can't stand quick faces.\"") ] }
        ] },
        LEARN("trixie_like_7"),
        AFF("trixie", 1, "Asked about the hive"),
        NOTE("trixie", "Has a corner of the greenhouse for a real hive, and visits it every day.") ] },
      { text: "\"Do you ever finish a sentence before starting the next one?\"", steps: [
        ME("\"Do you ever finish a sentence before starting the next one?\""),
        T("trixie", "\"I finish LOTS of them. Just not in order.\" A grin, quick and a bit wobbly. Then, smaller: \"At school they called me scatterbrain. I'd rather you didn't. I'm not scattered. I'm just everywhere at once.\""),
        LEARN("trixie_dislike_7"),
        AFF("trixie", -1, "Teased her for being scatterbrained") ] },
      { text: "\"What did they say at orientation?\"", when: (s) => s.minutes >= 600, steps: [
        ME("\"What did they say at orientation?\""),
        { text: "She shows you a page of her sketchbook: a wing, three legs, a very good wasp, and HALL 9 O'CLOCK underlined twice." },
        T("trixie", "\"Lots! It's in here somewhere, between the wasp and the moth. Something about twenty places. And a Charter.\" A thoughtful pause. \"The wasp was on the window. He was listening too.\"") ] },
      { text: "\"Orientation's at nine.\"", when: (s) => s.minutes < 540, steps: [
        ME("\"Orientation's at nine.\""),
        T("trixie", "\"I know! I'm going to sit on my hands so I don't fidget. Hedda says she'll elbow me if I go off.\""),
        { choice: [
          { text: "\"I'll sit on your other side. Two elbows.\"", steps: [
            ME("\"I'll sit on your other side. Two elbows.\""),
            T("trixie", "\"Two elbows! Now I'll have to behave.\" She considers. \"Mostly.\"") ] },
          { text: "\"Good idea. You do go off a bit.\"", steps: [
            ME("\"Good idea. You do go off a bit.\""),
            T("trixie", "\"…Yes. I do.\""),
            { text: "The smile stays, but it does not quite reach where it usually goes." },
            AFF("trixie", -1, "Agreed I go off") ] }
        ] } ] }
    ] },
    { when: (s) => s.minutes >= 900, say: "trixie", text: "\"First real classes tomorrow! First bell's at twenty to nine. I've packed my bag twice already.\"" },
    ...OUT("trixie", "day2"),
    ...POOL("trixie", P_TRIXIE),
    { end: true },
    { label: "pre" },
    T("trixie", "\"The board goes at quarter to eight and we're all going on it! I'm going to look for my name like you look for a ladybird. Slowly, so it doesn't fly off.\""),
    { time: 2 }
  ]
});

// Ortsfassungen (99-talk-route.js): die Grundfassung oben spielt am Board auf dem Quad; an jedem anderen Ort des Tages ein eigenes Gespräch
STORY.talkHome.trixie_day2 = ["quad"];
scene("talk_trixie_day2@infirmary", {
  steps: [
    ...HERE("trixie", "day2@infirmary",
      "By the path to the infirmary Trixie is crouched in the hedge, very still, her nose a hand's width from the wooden bench, talking to something underneath it.",
      "By the path to the infirmary a girl in a striped shirt with honey-blonde bunches is crouched in the hedge, very still, her nose a hand's width from the wooden bench, talking to something underneath it."),
    T("trixie", "\"Shh — not you. Well, you as well. Good morning!\" Then, under the bench: \"Not you, you're still asleep.\""),
    T("trixie", "\"There's a nest under here! Ground bees, the ones that each dig their own burrow. Dozens of tiny front doors in a row, like the bungalows.\""),
    T("trixie", "\"The nurse came out with her tea and said 'Oh, them.' She's known all along!\" Delighted. \"She just steps round them.\""),
    T("trixie", "\"I'll look at the board on my way to the hall. My name won't fly off.\"", { when: (s) => s.minutes >= 465 }),
    { choice: [
      { text: "\"Should we tell somebody? Somebody might sit on them.\"", steps: [
        ME("\"Should we tell somebody? Somebody might sit on them.\""),
        T("trixie", "\"…Oh.\" Her face falls a little, then she rallies. \"If we tell, somebody'll move them. Moving's the worst thing you can do to a burrow bee.\" Quietly: \"Let's not. Please.\""),
        AFF("trixie", -1, "Wanted to report the bees") ] },
      { text: "Crouch down beside her, slowly.", steps: [
        { text: "You fold down into the hedge as slowly as you can. A small brown bee lands on the bench, looks at you both, and walks in at her own front door." },
        T("trixie", "\"She LIKES you,\" Trixie whispers. \"That was a proper look.\""),
        AFF("trixie", 2, "Crouched by the bee burrows with her"),
        NOTE("trixie", "Found a row of ground-bee burrows under the bench by the infirmary path on her first morning.") ] },
      { text: "\"Do they sting?\"", steps: [
        ME("\"Do they sting?\""),
        T("trixie", "\"Hardly ever. The girls can, but they'd rather not. It's a lot of bother for a bee.\" She thinks. \"Like shouting, for people.\"") ] }
    ] },
    ...OUT("trixie", "day2@infirmary"),
    T("trixie", "\"Shh!\" A finger to her lips, then a wave. \"Another one's just gone in. That's eleven front doors with somebody home.\""),
    { time: 1 }
  ]
});
scene("talk_trixie_day2@cafeteria", {
  steps: [
    ...HERE("trixie", "day2@cafeteria",
      "In the Mess Trixie has two puddings in front of her and is eating neither, because a small green beetle has walked onto the rim of the second bowl and she is waiting politely for him to finish.",
      "In the Mess a girl in a striped shirt with honey-blonde bunches has two puddings in front of her and is eating neither, because a small green beetle has walked onto the rim of one bowl."),
    T("trixie", "\"He came in with the salad! I'm not going to rush him. You can't rush a beetle. They just go slower to make a point.\""),
    T("trixie", "\"And no bees yet. A whole morning of tour and not one. And they've put the greenhouse nearly LAST!\" She hugs herself. \"It's all right. You keep the best bit for the end.\""),
    { choice: [
      { text: "\"Which pudding is that?\"", steps: [
        ME("\"Which pudding is that?\""),
        T("trixie", "\"Coconut! And that one's mango. I took two because they're free, and free things taste better.\" Very seriously. \"That's a known fact.\"") ] },
      { text: "Lay a napkin from the bowl to the table as a gangplank.", steps: [
        { text: "You lay a napkin from the rim to the table. The beetle considers it for a long time, then walks down it like a guest leaving a party." },
        T("trixie", "She claps, very quietly. \"A GANGPLANK! Rowan, you're a natural.\""),
        AFF("trixie", 2, "Made a gangplank for her beetle"),
        NOTE("trixie", "Won't start a pudding while a beetle is still on the bowl.") ] },
      { text: "\"Want me to flick him off so you can eat?\"", steps: [
        ME("\"Want me to flick him off so you can eat?\""),
        T("trixie", "\"No! No flicking.\" Then, kindly and carefully: \"He's ever so small, and the floor's ever so far. It'd be like you falling off the clock tower.\""),
        AFF("trixie", -1, "Offered to flick the beetle away") ] }
    ] },
    ...OUT("trixie", "day2@cafeteria"),
    T("trixie", "\"Still here, little one?\" That is to the beetle. To you: \"I'm saving the mango for after the greenhouse.\""),
    { time: 1 }
  ]
});
scene("talk_trixie_day2@gym", {
  steps: [
    ...HERE("trixie", "day2@gym",
      "In the shade of the gym Trixie sits on the low wall with her sketchbook on her knees, drawing a wasp that is sitting, quite still, on the wall beside her.",
      "In the shade of the gym a girl in a striped shirt with honey-blonde bunches sits on the low wall with a sketchbook, drawing a wasp that is sitting, quite still, on the wall beside her."),
    T("trixie", "\"Don't move! He's posing. Wasps never pose. This is the best day of my life.\" A beat. \"So far.\""),
    T("trixie", "\"And the greenhouse is still to COME! Twenty to two. I asked twice.\" She bounces a little without moving her pencil. \"I've been good all day, so they'll let me stay after everybody's gone.\""),
    { choice: [
      { text: "\"Careful. Wasps sting.\"", steps: [
        ME("\"Careful. Wasps sting.\""),
        T("trixie", "She keeps drawing, but her voice goes small and practical. \"Only if you're careful at them. Slow hands. No flapping. He's decided we're fine.\""),
        AFF("trixie", -1, "Warned her off the wasp") ] },
      { text: "\"Can I see the drawing?\"", steps: [
        ME("\"Can I see the drawing?\""),
        { text: "She turns the sketchbook round. It is a very good wasp, with every stripe in place, and a little speech bubble that says HELLO." },
        T("trixie", "\"He didn't say it. But he looked like he might.\""),
        AFF("trixie", 1, "Asked to see her wasp"),
        NOTE("trixie", "Draws insects in her sketchbook wherever she stops; on the tour it was a wasp on the gym wall.") ] },
      { text: "\"Did you hold the plank?\"", steps: [
        ME("\"Did you hold the plank?\""),
        T("trixie", "\"Nearly! Then an ant came past my hand and I had to say hello.\" Cheerfully. \"The coach said 'Hollis.' Just that. I think it's my name now.\"") ] }
    ] },
    ...OUT("trixie", "day2@gym"),
    T("trixie", "\"He's gone! He went toward the greenhouse.\" Overjoyed. \"He's showing us the way!\""),
    { time: 1 }
  ]
});
scene("talk_trixie_day2@greenhouse", {
  steps: [
    ...HERE("trixie", "day2@greenhouse",
      "In the warm green fog of the greenhouse Trixie kneels beside a white wooden hive in the far corner, humming one low note to it.",
      "In the warm green fog of the greenhouse a girl in a striped shirt with honey-blonde bunches kneels beside a white wooden hive in the far corner, humming one low note to it."),
    T("trixie", "\"They're settling in! New house, new flowers, new girl humming at them.\" She doesn't stop humming between sentences. \"That's a big week for a bee.\""),
    T("trixie", "\"Hum with me. Low. They like a low note. It tells them nobody's in a hurry.\""),
    T("trixie", "\"And the jasmine by the door's opened! It waits till after four. I came at four to watch it go.\"", { when: (s) => s.minutes >= 960 }),
    T("trixie", "\"The jasmine by the door opens after four. Stay and watch, if you like. It's ever so slow. It's the best show on the island.\"", { when: (s) => s.minutes < 960 }),
    { choice: [
      { text: "Hum the low note with her.", steps: [
        { text: "You hum. It comes out a bit wobbly. The hum of the hive shifts, very slightly, as if something inside had turned round to listen." },
        { text: "Trixie grins at you, gap-toothed and enormous, and does not stop humming." },
        AFF("trixie", 2, "Hummed to the hive with her"),
        NOTE("trixie", "Hums one low note to her hive in the greenhouse so the bees know nobody's in a hurry.") ] },
      { text: "\"Shouldn't you be wearing a veil or something?\"", steps: [
        ME("\"Shouldn't you be wearing a veil or something?\""),
        T("trixie", "\"I've got one. It's in my bag.\" She doesn't take it out. \"They know my face. A veil would be like going to tea at Gran's in a mask.\" Kindly: \"You can borrow it, if you're worried.\""),
        AFF("trixie", -1, "Worried about her not wearing a veil") ] },
      { text: "\"How many are in there?\"", steps: [
        ME("\"How many are in there?\""),
        T("trixie", "\"About ten thousand. I haven't counted. Hedda offered.\" A giggle. \"I said no. They don't like being counted. Nobody does, really.\"") ] }
    ] },
    ...OUT("trixie", "day2@greenhouse"),
    T("trixie", "\"Still humming!\" She doesn't turn round. \"Don't stop if you start. They notice when you stop.\""),
    { time: 1 }
  ]
});
scene("talk_trixie_day2@commons_beach", {
  steps: [
    ...HERE("trixie", "day2@commons_beach",
      "On the porch of bungalow two Trixie lies flat on her stomach on the boards, chin on her hands, watching the little bee hotel under the eaves.",
      "On the porch of bungalow two a girl in a striped shirt with honey-blonde bunches lies flat on her stomach on the boards, chin on her hands, watching a little bee hotel under the eaves."),
    T("trixie", "\"Somebody's moved in! Room two. Just after supper. She went in carrying a bit of leaf and hasn't come out.\""),
    T("trixie", "\"That's a leafcutter. They line the room first, like putting sheets on.\" A happy sigh. \"She's making her bed. Everybody on the row's making their bed tonight.\""),
    { choice: [
      { text: "Lie down on the boards beside her and watch.", steps: [
        { text: "You lie down. The boards are still warm from the day. After a long minute a small dark head appears in the doorway of room two, looks out at the evening, and goes back in." },
        T("trixie", "\"Did you SEE that?\" she breathes. \"She said goodnight.\""),
        AFF("trixie", 2, "Watched the bee hotel with her"),
        NOTE("trixie", "Lies on the porch of bungalow two in the evenings watching her bee hotel; the first guest was a leafcutter.") ] },
      { text: "\"Classes tomorrow. Ready?\"", steps: [
        ME("\"Classes tomorrow. Ready?\""),
        T("trixie", "\"I've packed my bag three times. A sketchbook, four pencils and a jar.\" A pause. \"The jar's for emergencies.\"") ] },
      { text: "Tap on the little box to see if she'll come out.", steps: [
        { text: "Your finger is halfway to the box when Trixie catches your wrist, very gently." },
        T("trixie", "\"Don't knock! She's got her hands full.\" Then, quickly, to make it all right: \"You weren't to know. It looks like a door. It IS a door. Just not ours.\""),
        AFF("trixie", -1, "Nearly knocked on the bee hotel") ] }
    ] },
    ...OUT("trixie", "day2@commons_beach"),
    T("trixie", "\"Night, room two,\" she says to the eaves. Then, to you: \"Night, Rowan! First bell's at twenty to nine!\""),
    { time: 1 }
  ]
});

scene("talk_trixie_classes", {
  steps: [
    ...IN("trixie", "classes"),
    { when: (s) => s.day === 3 && s.minutes < 540, jump: "pre" },
    { when: (s) => !s.flags["lore1_done"], ...T("trixie", "\"I've been moved to the aisle seat! In Lore and History. Professor Ashdown said it was for everybody's sake. Very nicely.\"") },
    { when: (s) => !!s.flags["lore1_done"], ...T("trixie", "\"The beetle's fine, by the way! The one from Lore and History. He only wanted to see the slides.\" She beams. \"And I like the aisle seat. There's more outside in it.\"") },
    LEARN("trixie_3"),
    // Card Design (56-arc1-closed.js, umb_design_class) findet erst an Tag 5 statt
    { when: (s) => s.day === 3, ...T("trixie", "\"And at the Domes I got told off for talking to the table. I wasn't! There was a moth on it. He was sitting ever so nicely.\"") },
    { when: (s) => s.day !== 3, ...T("trixie", "\"And in Card Design we each got a blank frame and twenty minutes. I drew a beetle. A cost of one and a very small sword.\"") },
    T("trixie", "\"I can't sit still for an hour. My legs want to know what's going on outside.\" Then, quite seriously: \"Rowan. There's only ONE moth in the whole game. One. A squire. He hasn't even got a court.\""),
    LEARN("trixie_11"),
    { choice: [
      { text: "\"Then give him one.\"", steps: [
        ME("\"Then give him one.\""),
        { text: "She stops bouncing altogether and stares at you." },
        T("trixie", "\"That's EXACTLY what I'm doing. A whole court. A queen, a lantern, and a lot of very polite dust.\""),
        LEARN("trixie_x_moth_court"),
        { flag: "trixie_moth_court" },
        AFF("trixie", 2, "Took the moth seriously"),
        NOTE("trixie", "Wants to design a whole court of moths for the game's one lonely Motharch Squire.") ] },
      { text: "\"One moth seems like plenty.\"", steps: [
        ME("\"One moth seems like plenty.\""),
        T("trixie", "\"It's plenty for YOU.\" Not unkindly. \"It isn't plenty for him.\"") ] },
      { text: "\"Club Fair this afternoon?\"", when: (s) => s.day === 3, steps: [
        ME("\"Club Fair this afternoon?\""),
        T("trixie", "\"Half past two on the Quad! There's a gardening club, Hedda says, and I'm going to be in it before anybody else is.\"") ] },
      { text: "\"Bonfire tonight.\"", when: (s) => s.day === 5, steps: [
        ME("\"Bonfire tonight.\""),
        T("trixie", "\"Fire at quarter to seven! Fiona's telling a ghost story later. I'm going to sit right next to her so I don't shriek.\"") ] },
      { text: "\"What did your beetle do?\"", when: (s) => s.day !== 3, steps: [
        ME("\"What did your beetle do?\""),
        T("trixie", "\"Nothing, on his own! But when there's three of him they all get a bit braver.\" She nods. \"That's true of beetles. It's true of most things.\"") ] }
    ] },
    ...OUT("trixie", "classes"),
    ...POOL("trixie", P_TRIXIE),
    { end: true },
    { label: "pre" },
    T("trixie", "\"First day of real lessons! I've got three pencils and a ruler, and a beetle, but the beetle's staying in the bag.\""),
    { time: 2 }
  ]
});

scene("talk_trixie_club_fair", {
  steps: [
    ...IN("trixie", "club_fair"),
    { when: AT_FAIR, text: "The gardening club's stall is a trestle table with a sack of compost on it and Trixie on top of the trestle table, waving." },
    T("trixie", "\"I joined the gardening club! It's me and Hedda and Silas and a bag of compost. Hedda's on three stalls. She's been moved twice.\""),
    LEARN("trixie_x_gardening_club", "hedda_x_fair_stall"),
    T("trixie", "\"And the astronomy club wants me, because I know which moths come out under which moon. I said I'd think about it.\" She beams. \"It's very exciting thinking — oh, hello, you. No, that's not a flower, that's a jacket. Off you go, my lovely.\""),
    LEARN("trixie_habit"),
    { text: "A bee leaves your collar, unhurried." },
    { choice: [
      { text: "\"Did you join anything else?\"", steps: [
        ME("\"Did you join anything else?\""),
        T("trixie", "\"The outdoor club! Climbing! Freya signed as well. She says I'll have to keep up.\" Delighted. \"She doesn't know how fast I am.\""), LEARN("trixie_x_climbing", "freya_x_clubs"),
        { choice: [
          { text: "\"Climbing? Won't you get distracted halfway up by a beetle?\"", steps: [
            ME("\"Climbing? Won't you get distracted halfway up by a beetle?\""),
            T("trixie", "\"I don't get DISTRACTED.\" A beat. \"I get interested. It's different. Everybody thinks it's the same.\""),
            LEARN("trixie_dislike_7"),
            AFF("trixie", -1, "Thought I'd get distracted") ] },
          { text: "\"Keep up with you? Poor Freya.\"", steps: [
            ME("\"Keep up with you? Poor Freya.\""),
            T("trixie", "\"Exactly!\" Delighted. \"Somebody should warn her. Not me, though.\"") ] }
        ] } ] },
      { text: "\"What should I sign?\"", when: AT_FAIR, steps: [
        ME("\"What should I sign?\""),
        T("trixie", "\"Something outdoors! Or the astronomy club, they meet on clear Wednesdays at night. Sheets close at five, so be quick and be slow at the same time.\"") ] },
      { text: "\"What do moths think of astronomy?\"", steps: [
        ME("\"What do moths think of astronomy?\""),
        T("trixie", "\"They don't think, exactly. They sort of… vote. Toward whatever's brightest.\" A pause. \"Same as people at a fair, really.\""),
        { choice: [
          { text: "\"So who's the brightest thing here?\"", steps: [
            ME("\"So who's the brightest thing here?\""),
            T("trixie", "\"The compost.\" Very serious. \"Nobody else has noticed yet.\"") ] },
          { text: "\"So moths are a bit silly, really.\"", steps: [
            ME("\"So moths are a bit silly, really.\""),
            T("trixie", "\"They're not SILLY.\" She looks genuinely hurt on their behalf. \"They're hopeful. It's not the same thing at all.\""),
            AFF("trixie", -1, "Called moths silly") ] }
        ] } ] }
    ] },
    { when: (s) => s.day === 4 || (s.day === 3 && s.minutes >= 1020), say: "trixie", text: (s) => "\"And the bonfire's " + ON_(s, 5, true) + "! Wood at six. I'm going to carry the little sticks.\"" },
    ...OUT("trixie", "club_fair"),
    ...POOL("trixie", P_TRIXIE)
  ]
});

scene("talk_trixie_bonfire", {
  steps: [
    ...IN("trixie", "bonfire"),
    { when: AT_FIRE, jump: "fire" },
    { when: (s) => !s.flags["bf_ghost_done"], ...T("trixie", "\"I shrieked! At the end of Fiona's story, at the bonfire. Right at the exact worst bit.\" She claps her hands over her mouth just remembering it. \"Everybody jumped. Sammy fell off his log.\"") },
    { when: (s) => !!s.flags["bf_ghost_done"], ...T("trixie", "\"You were there! You heard me shriek!\" She claps her hands over her mouth just remembering it. \"I've said sorry to Sammy. And to the log.\"") },
    LEARN("trixie_x_shrieked", "fiona_x_ghost_story"),
    { when: (s) => !s.flags["bf_ghost_done"], ...T("trixie", "\"Fiona said I timed it perfectly. She said it in the deep voice, so I think it's a compliment.\"") },
    { when: (s) => !!s.flags["bf_ghost_done"], ...T("trixie", "\"I asked Fiona after if she really meant it, about the timing. She said she never means anything by accident.\" A happy little shiver. \"So that's a yes!\"") },
    { when: (s) => s.day === 6, say: "trixie", text: "\"Are you going to town? The carts go from the main gate on the hour, nine till twelve. I'm going on the eleven o'clock, there's a shop with honey in it, Hedda says.\"" },
    { jump: "end" },
    { label: "fire" },
    { text: "Trixie is going round the fire with something cupped in her hands, introducing it to people." },
    T("trixie", "\"This is Florence. She's a moth. She came for the light.\" She opens her fingers an inch. \"Don't touch her wings, they're dust. Well. Everything's dust. Fiona said that.\""),
    LEARN("trixie_1", "fiona_habit"),
    T("trixie", (s) => s.minutes < 1300 ? "\"Fiona's telling a ghost story later. I'm sitting right next to her so I don't shriek.\"" : "\"Fiona told her ghost story and I SHRIEKED. Right at the worst bit.\" Hands over her mouth. \"Sammy fell off his log.\""),
    LEARN("fiona_x_ghost_story"),
    { choice: [
      { text: "\"Where's the shell going round?\"", steps: [
        ME("\"Where's the shell going round?\""),
        T("trixie", "\"From Mama, at nine. You hold it and tell one true thing and nobody interrupts.\" Very seriously. \"I'm going to tell them about Florence.\"") ] },
      { text: "\"Moths fly into fires, don't they? Isn't that what they're for?\"", steps: [
        ME("\"Moths fly into fires, don't they? Isn't that what they're for?\""),
        { text: "Her hands close over Florence, gently, all the way." },
        T("trixie", "\"Not this one.\" Very quiet, very practical, the way she talks near a hive. \"I'll take her down to the boardwalk lamps. Lamps don't burn.\""),
        AFF("trixie", -1, "Joked about the moth and the fire") ] },
      { text: "\"Want a marshmallow?\"", steps: [
        ME("\"Want a marshmallow?\""),
        T("trixie", "\"Yes please! Not for Florence. She doesn't eat. Moths like her don't, did you know? They just come for the light and dance.\""),
        AFF("trixie", 1, "Brought a marshmallow") ] }
    ] },
    { label: "end" },
    ...OUT("trixie", "bonfire"),
    ...POOL("trixie", P_TRIXIE)
  ]
});

scene("talk_trixie_town", {
  steps: [
    ...IN("trixie", "town"),
    { when: MARKET, jump: "market" },
    { when: (s) => s.day === 6 && s.minutes < 660, jump: "pre" },
    T("trixie", "\"There's a shop on Main Street that sells honey with the comb still IN. I nearly cried.\" She considers. \"It's not as good as Dad's. Dad's tastes of heather. I'm not saying that to be homesick. I'm saying it because it's TRUE.\""),
    LEARN("trixie_like_4"),
    T("trixie", "\"I bought one jar, for Mama, because she let me keep the beetle.\""),
    { choice: [
      { text: "\"Tell me about your dad's bees.\"", when: (s) => !KNOWS(s, "trixie_5"), steps: [
        ME("\"Tell me about your dad's bees.\""),
        T("trixie", "\"Four generations, on the edge of the moor. Grandad says the bees know when somebody in the family's away. They go quiet for a day.\""),
        LEARN("trixie_5"),
        { text: "She touches the little enamel bee on her collar." },
        T("trixie", "\"So they were quiet on Monday, then. That's all right. They'll be back to normal now.\""),
        { choice: [
          { text: "\"Maybe they're still quiet. Missing you.\"", steps: [
            ME("\"Maybe they're still quiet. Missing you.\""),
            T("trixie", "\"…No.\" Very small. \"No, they'll be back to normal. They always are. Grandad would write if they weren't.\""),
            { text: "She touches the enamel bee on her collar again, and keeps her hand there a moment longer." },
            AFF("trixie", -1, "Said the bees might still be quiet") ] },
          { text: "\"Back to normal. Good.\"", steps: [
            ME("\"Back to normal. Good.\""),
            T("trixie", "\"Good,\" she agrees, and means it.") ] }
        ] },
        NOTE("trixie", "Her family have kept bees on the edge of a high moor for four generations.") ] },
      { text: "\"Do your dad's bees know you're gone?\"", when: (s) => KNOWS(s, "trixie_5"), steps: [
        ME("\"Do your dad's bees know you're gone?\""),
        T("trixie", "\"Grandad says they always know when somebody in the family's away. They go quiet for a day.\""),
        { text: "She touches the little enamel bee on her collar." },
        T("trixie", "\"So they were quiet on Monday, then. That's all right. They'll be back to normal now.\""),
        AFF("trixie", 1, "Asked about home") ] },
      { text: "\"A thank-you?\"", steps: [
        ME("\"A thank-you?\""),
        T("trixie", "\"A thank-you with a bit of bribe in.\" A grin. \"Don't tell her it's a bribe.\"") ] },
      { text: "\"Are you going to the Night Market?\"", when: (s) => s.day === 6 && s.minutes < 1290, steps: [
        ME("\"Are you going to the Night Market?\""),
        T("trixie", "\"Yes! Lanterns from six on the old customs yard. Lanterns mean moths. Moths mean me.\" A pause. \"Last cart's half past nine. Hedda's going to count us.\"") ] },
      { text: "\"Beach Day this afternoon. Coming?\"", when: (s) => s.day === 7, steps: [
        ME("\"Beach Day this afternoon. Coming?\""),
        T("trixie", "\"To the cove, yes! Not the volleyball. The rock pools on the other side. There's a whole city in one, I bet.\"") ] }
    ] },
    { jump: "end" },
    { label: "market" },
    { text: "Under the lanterns of the Night Market Trixie stands very still, face turned up. Every lantern has its own small cloud of moths." },
    T("trixie", "\"Look! They've all come to market as well! That one's a tiger moth. That one's being silly.\""),
    T("trixie", "\"The last cart's half past nine. Don't let me miss it. I won't notice, I'll be looking up.\""),
    { label: "end" },
    ...OUT("trixie", "town"),
    ...POOL("trixie", P_TRIXIE),
    { end: true },
    { label: "pre" },
    T("trixie", "\"Town today! I'm on the eleven o'clock cart. Hedda says there's a shop on Main Street that sells honey with the comb still IN.\""),
    { time: 2 }
  ]
});

const TP_TRIXIE = (s) => s.day === 7 && s.minutes >= 810 && s.minutes < 1050;   // Beach Day: Trixie an den Tide Pools (PUT oben)
scene("talk_trixie_beach", {
  steps: [
    ...IN("trixie", "beach"),
    { when: (s) => s.day === 7 && s.minutes < 810, jump: "pre" },
    { when: (s) => s.day === 7 && s.minutes >= 810 && s.minutes < 1050, text: "Trixie is flat on her stomach on the lava shelf beyond the cove, nose an inch from a tide pool." },
    T("trixie", "\"There's a whole city in a tide pool! A hermit crab in a borrowed shell, arguing with another one about it. And a blue starfish who's ignoring them both.\""),
    LEARN("trixie_x_tide_pools"),
    T("trixie", (s) => TP_TRIXIE(s) ? "\"Everybody went to the volleyball. I'd rather be here.\" A small pause. \"Is that all right? You don't have to say it is.\""
      : "\"Everybody went to the volleyball. I'd rather be at the rock pools.\" A small pause. \"Is that all right? You don't have to say it is.\""),
    { choice: [
      { text: "\"It's all right.\"", steps: [
        ME("\"It's all right.\""),
        { text: "She smiles at you, wide and gap-toothed, as though you had said something much bigger." },
        AFF("trixie", 1, "Said it was all right") ] },
      { text: "\"Bit lonely out here, isn't it, with everyone at the net?\"", when: TP_TRIXIE, steps: [
        ME("\"Bit lonely out here, isn't it, with everyone at the net?\""),
        T("trixie", "\"I'm not on my own. There's a whole city.\" She looks back down into the pool. After a moment, politely: \"But thank you for telling me how it looks.\""),
        AFF("trixie", -1, "Called her lonely") ] },
      { text: "\"Show me the starfish.\"", when: TP_TRIXIE, steps: [
        ME("\"Show me the starfish.\""),
        T("trixie", "\"That one. Don't blink, he does nothing for ages and then he's moved.\" A beat. \"You blinked.\""),
        { choice: [
          { text: "\"I definitely didn't blink.\"", steps: [
            ME("\"I definitely didn't blink.\""),
            T("trixie", "\"You did. Twice. He saw.\"") ] },
          { text: "\"Shall we take him over to show the others at the net?\"", steps: [
            ME("\"Shall we take him over to show the others at the net?\""),
            T("trixie", "\"He LIVES here.\" Gentle, but very firm. \"You don't take somebody out of their house to show people.\""),
            { text: "She settles back on her elbows, a little further from you than before." },
            AFF("trixie", -1, "Wanted to take the starfish") ] }
        ] } ] },
      { text: "\"What does seaweed do all day?\"", steps: [
        ME("\"What does seaweed do all day?\""),
        T("trixie", "\"It WAVES!\" Delighted that somebody has asked. \"All day long! At everybody! And hardly anybody waves back.\" She shows you how, with both arms, very slowly. \"You have to go at its speed.\"") ] }
    ] },
    ...OUT("trixie", "beach"),
    ...POOL("trixie", P_TRIXIE),
    { end: true },
    { label: "pre" },
    T("trixie", "\"Beach Day! Everybody's going to the volleyball at half past two. I'm going to the rock pools instead.\" A hopeful look. \"There's always more in a rock pool than in a ball.\""),
    { time: 2 }
  ]
});

// Folgezeilen zur Nacht an der Tür (FFR oben): sie war jedes Mal mit den Bechern auf dem Steg und hat es gesehen bzw. gehört
const FFR_TRIXIE = [
  { label: "ffr" },
  { when: FFX, jump: "ffr_fail" },
  { when: FFK, jump: "ffr_kept" },
  T("trixie", "\"Rowan! Freya fell asleep in the DOOR! Standing up!\" Enormously pleased about it. \"Herons do that. I didn't know people could.\""),
  { when: FFHOW("charm"), say: "trixie", text: "\"And you tried to charm HEDDA! With a flashlight in your face! She gave you a four. I've asked for a recount.\"" },
  { when: FFHOW("boots"), say: "trixie", text: "\"And Hedda's made a rota for it now. It's on the kettle. You're under 'boots'. I'm under 'water', which I was anyway.\"" },
  { when: FFHOW("line"), say: "trixie", text: "\"And she said 'I know'! In her SLEEP! I've put it in my notebook, on the page for things people say asleep. It's a short page. It's mostly bees.\"" },
  { when: FFHOW0, say: "trixie", text: "\"And Hedda had the flashlight! She keeps it under her pillow, for emergencies. She says you were one. A small one.\"" },
  T("trixie", "\"Are you all right, though? Properly? It was ever such a late night.\""),
  { choice: [
    { text: "\"Properly. It was a good night.\"", steps: [
      ME("\"Properly. It was a good night.\""),
      T("trixie", "\"Good. I thought so. You had a good-night face, going home.\""),
      AFF("trixie", 1, "Answered her properly") ] },
    { text: "\"Did Freya get her honey?\"", steps: [
      ME("\"Did Freya get her honey?\""),
      T("trixie", "\"Two spoons, on toast. She ate it lying down. That's allowed on Saturdays.\""),
      AFF("trixie", 1, "Asked after Freya") ] }
  ] },
  { jump: "ffr_end" },
  { label: "ffr_fail" },
  T("trixie", "\"I was ever so loud on Friday. At the door.\" She scuffs a foot. \"Sorry. Not for what I said. Just for the volume.\""),
  T("trixie", "\"Why did you, though? I'd rather know than wonder.\""),
  { choice: [
    { text: "\"I wasn't thinking. I'm sorry.\"", steps: [
      ME("\"I wasn't thinking. I'm sorry.\""),
      T("trixie", "\"That's a proper answer.\" She nods, satisfied. \"Bees do that too, sometimes. Then they go home and think about it.\""),
      AFF("trixie", 1, "Gave her a proper answer") ] },
    { text: "\"She asked me in.\"", steps: [
      ME("\"She asked me in.\""),
      T("trixie", "\"She asked the moon to dance, on the headland. Twice.\" Not cross; quite certain. \"You can't go by what Freya says after midnight. Everybody knows that.\""),
      AFF("trixie", -1, "Said Freya asked him in") ] }
  ] },
  { jump: "ffr_end" },
  { label: "ffr_kept" },
  T("trixie", "\"I HEARD you! At the door! You said 'You've got a rule', and she laughed so hard she had to hold on to the frame!\""),
  T("trixie", "\"That's my favorite thing anybody's said all term. I've told Mama. And Baylee. And a moth, but the moth was going anyway.\""),
  { choice: [
    { text: "\"Somebody had to remember it.\"", steps: [
      ME("\"Somebody had to remember it.\""),
      T("trixie", "\"That's what Hedda said! Only crosser.\""),
      AFF("trixie", 1, "Kept Freya's rule for her") ] },
    { text: "\"Did you have to tell the moth?\"", steps: [
      ME("\"Did you have to tell the moth?\""),
      T("trixie", "\"Moths should know things too.\" Very seriously. \"They're out at night. It's practically their business.\"") ] }
  ] },
  { label: "ffr_end" },
  { flag: "ff_react_trixie" },
  { time: 3 }
];
scene("talk_trixie_week2", {
  steps: [
    ...IN("trixie", "week2"),
    { when: FFR("trixie"), jump: "ffr" },
    { when: (s) => s.day === 8 && s.minutes < 465, jump: "pre" },
    { say: "trixie", text: "\"The sheet says I went UP! Three places! I played a girl from Rare Hall and my bees went off all at once, like a sneeze.\"" },
    LEARN("trixie_x_week1_rise"),
    { when: (s) => s.day < 10, say: "trixie", text: (s) => "\"And it's my birthday " + (s.day === 9 ? "tomorrow" : "on Wednesday") + "! Cake at Mama's after supper. You'll come, won't you?\"" },
    Object.assign(LEARN("trixie_x_birthday"), { when: (s) => s.day < 10 }),
    { when: (s) => s.day === 10 && s.minutes < 1140, say: "trixie", text: "\"And it's my BIRTHDAY! Today! Cake at Mama's after supper, about seven!\"" },
    { when: (s) => s.day === 10 && s.minutes >= 1140, say: "trixie", text: "\"And it's my BIRTHDAY! Still! Till midnight! Mama made a cake with a bee on it. The bee was almond.\" She holds both hands to her middle. \"I couldn't eat him for ages.\"" },
    Object.assign(LEARN("trixie_x_birthday"), { when: (s) => s.day === 10 }),
    // Kuchen (trixie_cake, 43c-freetime-duos.js): da gewesen, versprochen und nicht gekommen, sonst (O-048)
    //   (versprochen geht nur bis Tag 10 im ersten Gespräch dieser Stufe; die Folge dazu steht unten nach „again“, CAKE_AFTER)
    { when: (s) => s.day > 10 && !!s.flags.trixie_cake_came, say: "trixie", text: "\"And you came to my cake! With the bee on it! Mama says whoever's at your cake is in your year for good. She made that up just now, but it counts.\"" },
    { when: (s) => s.day > 10 && !s.flags.trixie_cake_came, say: "trixie", text: "\"And Mama made me a cake with a bee on it, for my birthday. The bee was almond. I couldn't eat him for ages.\"" },
    { when: (s) => s.day > 10 || (s.day === 10 && s.minutes >= 1140), run: (s) => { s.vars.trixie_cake_told = 1; } },
    Object.assign(LEARN("trixie_x_birthday"), { when: (s) => s.day > 10 }),
    { when: (s) => s.day < 10 || (s.day === 10 && s.minutes < 1140), choice: [
      { text: "\"I'll be there.\"", steps: [
        ME("\"I'll be there.\""),
        T("trixie", "\"Promise? Properly?\" She holds out her little finger, very seriously, and waits until you hook it."),
        { flag: "trixie_cake_promised" },
        AFF("trixie", 1, "Promised to come to the cake") ] },
      { text: "\"I'll try. If nothing better comes up.\"", steps: [
        ME("\"I'll try. If nothing better comes up.\""),
        T("trixie", "\"Oh.\" A brave, gap-toothed smile, a size too big. \"That's all right. There's lots of things better than cake. Probably.\""),
        AFF("trixie", -1, "Might have something better than her cake") ] },
      { text: "\"What do you want for it?\"", steps: [
        ME("\"What do you want for it?\""),
        T("trixie", "\"Nothing!\" A pause. \"A beetle. A nice one. Alive. You don't have to.\" Another pause. \"A green one would be nice.\""), LEARN("trixie_x_wants_beetle") ] }
    ] },
    { when: (s) => s.day > 10 || (s.day === 10 && s.minutes >= 1140), choice: [
      { text: "\"What's on this week?\"", steps: [
        ME("\"What's on this week?\""),
        { when: UPM("trixie"), say: "trixie", text: (s) => "\"" + CAP(UP(s, "trixie").t) + "! And the hive's making comb, which isn't on any poster but should be.\"" },
        { when: (s) => !UP(s, "trixie"), say: "trixie", text: "\"Lessons, ladder, greenhouse. The hive's making comb, which isn't on any poster but should be.\"" } ] },
      { text: "\"How's the ladder going?\"", steps: [
        ME("\"How's the ladder going?\""),
        T("trixie", "\"Up a bit and down a bit, like a bee deciding.\" She nods, satisfied. \"Bees always decide in the end.\"") ] }
    ] },
    ...OUT("trixie", "week2"),
    { when: FFR("trixie"), jump: "ffr" },
    // CAKE_AFTER: erstes Wiedersehen nach dem Geburtstag (Tag 10), wenn das Hauptgespräch schon vorher war (O-048); nur bis eine Woche
    // danach (O-329: an Tag 45 erzählt sie nicht mehr vom Kuchen)
    { when: (s) => s.day > 10 && s.day <= 17 && !s.vars.trixie_cake_told, jump: "cake_after" },
    ...POOL("trixie", P_TRIXIE),
    { end: true },
    { label: "cake_after" },
    { run: (s) => { s.vars.trixie_cake_told = 1; } },
    { when: (s) => !!s.flags.trixie_cake_came, say: "trixie", text: "\"You came to my cake! Mama says whoever's at your cake is in your year for good. She made that up just now, but it counts.\"" },
    { when: (s) => !s.flags.trixie_cake_came && !!s.flags.trixie_cake_promised, say: "trixie", text: "\"Mama made me a cake with a bee on it. The bee was almond.\" A small pause. \"You didn't come. That's all right. I saved you the stinger. It's almond too.\"" },
    { when: (s) => !s.flags.trixie_cake_came && !!s.flags.trixie_cake_promised, ...AFF("trixie", -1, "Promised to come to the cake, and didn't") },
    { when: (s) => !s.flags.trixie_cake_came && !s.flags.trixie_cake_promised, say: "trixie", text: "\"Mama made me a cake with a bee on it, for my birthday. The bee was almond. I couldn't eat him for ages.\"" },
    { time: 2 },
    { end: true },
    { label: "pre" },
    T("trixie", "\"The printed sheet goes up at quarter to eight! I'm going to read it from the bottom up. That's where my name lives.\""),
    { time: 2 },
    { end: true },
    ...FFR_TRIXIE
  ]
});

scene("talk_trixie_tod", {
  steps: [
    ...BYDATE("trixie")
  ]
});

// ════════ INYA (Bungalow 3) ════════
// Notizbuch (Wunsch des Autors): die Frage danach gibt es nur, solange Rowan inya_3 nicht kennt; danach setzt sie chat_inya_3,
// damit die Fragerunde (chat_inya, 33-lounge-a.js) nicht noch einmal fragt, was Inya nach einer Niederlage tut.
const INYA_DIP = (s, k) => { const D = STORY.cupWeek && STORY.cupWeek.inyaDip ? STORY.cupWeek.inyaDip(s) : null; return D ? D[k] : 0; };
// Das an Tag 1 zugesagte Spiel (inya_rematch_promised) gilt als eingelöst, sobald Rowan ab Tag 2 gegen sie gespielt hat: jedes Duell über
// „Challenge …“ und die Szenen, die vars.duelw_day_inya setzen, oder die Partie auf den Stufen (inya_steps_game). Danach mahnt sie nicht
// mehr; einmal hakt sie es ab (inya_game_paid). Dieselbe Abfrage steht in 55j-cup-week.js (PLAY_OPTS).
const INYA_PLAYED = (s) => ((s.vars || {}).duelw_day_inya || 0) >= 2 || !!s.flags["inya_steps_game"];
const INYA_OWED = (s) => !!s.flags["inya_rematch_promised"] && !INYA_PLAYED(s);
const INYA_CROSS = (s) => !!s.flags["inya_rematch_promised"] && INYA_PLAYED(s) && !s.flags["inya_game_paid"];
const INYA_PAID = [
  { when: INYA_CROSS, say: "inya", text: "\"That game you owed me.\" She tilts the notebook: one line, crossed out with a ruler. \"Paid.\"" },
  { when: INYA_CROSS, flag: "inya_game_paid" }
];
const P_INYA = [
  // Rowan im Battle Team (bt_induction, 55e-captains-choice.js)
  { when: (s) => !!s.flags["team_pick"], t: "\"That pin's crooked.\" She has clearly been waiting to say it. \"You're on the Battle Team, and you still live four doors down and owe me a game.\" Chin up. \"I'm not congratulating you. I'm raising the price of beating you.\"" },
  // die Tage nach der Movie Night (Tag 11, 54-movie-night.js)
  { when: (s) => (s.day === 12 || s.day === 13) && !!s.flags["mn_seat_inya"] && !s.flags["mn_inya_teased"], t: "\"Livvie made me tell her the plot, to prove I'd stayed.\" A look, quick, sideways. \"I told her it was mostly bad footwork. I didn't tell her the rest.\"" },
  { when: (s) => (s.day === 12 || s.day === 13) && !!s.flags["mn_attended"] && !s.flags["mn_seat_inya"] && !s.flags["mn_cushion_rowan"], t: "\"One cushion.\" She holds up one finger. \"I've had four people thank me since breakfast. I should have charged.\"" },
  // Commodore im alten Auslauf hinter Mamas Küche (Quest „Under the Bunk“, 71-q-inya.js; nicht der Visitor)
  { when: (s) => !!(STORY.quest && STORY.quest.done(s, "inya")) && !(STORY.quest.hosted(s, "inya") && !(s.flags || {}).memories_back_inya), t: "\"Commodore did six hops this morning. Six. I wrote it down. Don't tell him. He'll get ideas.\"" },
  { when: UPM("inya"), t: (s) => "\"" + CAP(UP(s, "inya").t) + ". Be there. Don't be early. Early is showing off.\"" },
  { when: LADDER, t: (s) => "\"You're at " + LADDER(s) + ". Challenge up, never down. Down is for people who want to feel nice about themselves.\"" },
  { when: (s) => s.minutes >= 840 && s.minutes < 1080, t: "\"I'm usually at the arcade in town in the afternoons. There's a cabinet nobody's beaten.\" A beat. \"Yet.\"" },
  { when: (s) => s.minutes >= 1140, t: "\"Steps of bungalow three after supper. Bring a deck if you want to lose properly.\"" },
  "\"A rabbit's teeth never stop growing.\" In the flat voice other people keep for tax law. \"That isn't relevant. I just thought you should know.\"",
  { when: AFTN, t: "\"It's hot. Rabbits hate heat.\" A pause. \"I'm not a rabbit. I still hate it.\"" },
  // Wildkaninchen in der Dämmerung (71-q-inya-hutch.js, rückwirkend ab Woche 1; Quest „Under the Bunk“)
  { when: (s) => s.day >= 4 && s.day <= 60, t: "\"There are wild ones in the dunes behind the row. Dusk, and first thing. Brown, white scut. Don't go and look at them. There's a buzzard that looks at them enough.\"" },
  { when: (s) => WEEKDAY(s) && s.minutes >= 840 && s.minutes < 1080 && !s.flags.team_pick, t: "\"The Battle Team's in the Great Arena till six. The stands are open. I've been twice.\" A pause. \"Three times.\"" },
  { when: (s) => s.day >= 7 && !!s.flags["met_rana"], t: "\"Rana re-sleeved her Cybugs black. Black on black. She thinks nobody notices.\" A short look. \"I noticed.\"" },
  // Woche nach der Cup-Liste (55j-cup-week.js): ohne die Bucht ein Tief, mit ihr (inya_e2_done / cupwk_late_ok) wieder sie selbst.
  // Die Zahlen stehen so auf der Tafel (Inyas Form im Ladder-Lauf, STORY.cupWeek.inyaDip in 55j): down = Zeilen unter dem 21.,
  // up = Zeilen über ihrem Tiefpunkt seither.
  { when: (s) => s.day >= 21 && s.day <= 26 && !!s.flags["inya_name_out"] && !s.flags["inya_e2_done"] && !s.flags["cupwk_late_ok"] && INYA_DIP(s, "down") >= 1,
    t: (s) => "\"Down " + WORDS(INYA_DIP(s, "down")) + ".\" She doesn't look up from the notebook. \"It's a dip. Dips end.\"" },
  { when: (s) => s.day >= 21 && s.day <= 26 && !!(s.flags["inya_e2_done"] || s.flags["cupwk_late_ok"]) && INYA_DIP(s, "up") >= 1,
    t: (s) => "\"Up " + WORDS(INYA_DIP(s, "up")) + "." + (INYA_DIP(s, "down") <= 0 ? " Back where I was." : " " + CAP(WORDS(INYA_DIP(s, "down"))) + " to go.")
      + " That's not a comeback. It's housekeeping.\"" },
  // Nach der Feuerstelle (inya_just_bell, 55j): inya_equal
  { when: (s) => s.day <= 26 && !!s.flags["inya_equal"],
    t: "\"Rana asked why you get the good carrots.\" She hands you one. \"I said you're the one who didn't let me win anything that week. She said that's a weird reason. It isn't.\"" },
  { when: (s) => s.day >= 20 && s.day <= 26 && !!(s.flags["inya_e2_done"] || s.flags["cupwk_late_ok"]),
    t: "\"Pastries on my step again. From the Tower.\" She eats one. \"I'm keeping the pastry. I'm not keeping the box. Those are different.\"" }
];
scene("talk_inya_post_placement", {
  steps: [
    ...IN("inya", "post_placement"),
    { text: "Inya sits cross-legged on the top step of bungalow three, hoodie sleeves over her knuckles, writing small and fast in the back of a notebook." },
    { when: (s) => !KNOWS(s, "inya_x_placement"), say: "inya", text: "\"Three and oh.\" She does not look up. \"Anni, then Rana, then the last one. The last one was close. I nearly kept the removal for the wrong bunny.\"" },
    { when: (s) => KNOWS(s, "inya_x_placement"), say: "inya", text: "\"Still three and oh. I checked the slips twice.\" She does not look up. \"Anni, then Rana, then the last one. I nearly kept the removal for the wrong bunny.\"" },
    LEARN("inya_x_placement"),
    { when: (s) => !!(s.scenesDone || {})["pl3_inya"], say: "inya", text: "\"I've said what I think of your afternoon. It hasn't changed since the dome.\"" },
    { when: (s) => WINS(s) === 3 && !(s.scenesDone || {})["pl3_inya"], say: "inya", text: "\"Three and oh, you. Rude.\" A short look. \"Accurate. But rude. Same as me, then. Nobody's ahead.\"" },
    { when: (s) => WINS(s) === 2 && !(s.scenesDone || {})["pl3_inya"], say: "inya", text: "\"Two and one, you. One behind me. Good. Then it's worth catching up.\"" },
    { when: (s) => WINS(s) === 1 && !(s.scenesDone || {})["pl3_inya"], say: "inya", text: "\"One and two, you. You'll climb. I'll be watching, so climb properly.\"" },
    { when: (s) => WINS(s) === 0 && !(s.scenesDone || {})["pl3_inya"], say: "inya", text: "\"Zero and three, you.\" A short look. \"Don't let that be the last thing that happened. Tomorrow it counts. Rematch the board.\"" },
    TELL("inya", "rowan_x_placement_record"),
    { when: (s) => !!s.flags["ferry_inya_won"], say: "inya", text: "\"And Gideon carried my rucksack up the pier this morning. In front of everybody.\" Something like joy, quickly folded away. \"Best morning of my life. So far.\"" },
    { when: (s) => !!s.flags["ferry_inya_lost"], say: "inya", text: "\"And I carried Gideon's four cases up the pier this morning. All four. Nobody helped. I didn't let them.\" A pause. \"Next time he carries mine.\"" },
    { when: (s) => !!s.flags["ferry_table_won"], say: "inya", text: "\"And you beat Gideon on the boat. In front of the whole lounge.\" Narrowly. \"That was supposed to be me.\"" },
    T("inya", "\"Bungalow three. Me, Livvie, Rana. Livvie's asked for quiet twice since lunch. Rana's put a sheet up. I want it loud.\" A beat. \"We'll see who wins.\""),
    LEARN("inya_x_dorm", "livvie_x_dorm", "rana_x_dorm"),
    { choice: [
      { text: "\"What goes in the back of the notebook?\"", when: (s) => !KNOWS(s, "inya_3"), steps: [
        ME("\"What goes in the back of the notebook?\""),
        T("inya", "\"Every loss. One line each. What I should have done.\" She tilts it: a column of neat lines going back for pages and pages. \"It's very long. That's how you know it works.\""),
        LEARN("inya_3"),
        { flag: "chat_inya_3" },
        AFF("inya", 1, "Asked about the notebook"),
        NOTE("inya", "Keeps a tally of every loss in the back of a notebook, with one line on what she should have done."),
        T("inya", "\"Today it gets nothing. Three wins. No lines.\" She shuts it. \"That's never happened on a first day. I'm suspicious of it.\"") ] },
      { text: "\"A new line for the notebook today?\"", when: (s) => KNOWS(s, "inya_3"), steps: [
        ME("\"A new line for the notebook today?\""),
        T("inya", "\"No. Wins don't get lines.\" She is drawing a tiny rabbit in the margin instead. \"That's the trouble with wins. You don't learn anything. You just feel good, and then somebody beats you.\"") ] },
      { text: "\"Want a game? You and me.\"", steps: [
        ME("\"Want a game? You and me.\""),
        T("inya", "\"Not today. The ladder counts from tomorrow.\" The amber eyes narrow, pleased. \"Tomorrow I'll take it, and it'll mean something. Don't back out.\""),
        { flag: "inya_rematch_promised" },
        AFF("inya", 1, "Offered her a game"),
        { choice: [
          { text: "\"Three and oh on your first day. You must be used to winning.\"", steps: [
            ME("\"Three and oh on your first day. You must be used to winning.\""),
            T("inya", "\"…Must I.\""),
            { text: "She looks down at the notebook, at the long column of neat lines going back for pages, and closes it." },
            T("inya", "\"Count the lines. Then say it again.\""),
            AFF("inya", -1, "Said I must be used to winning") ] },
          { text: "\"I won't back out.\"", steps: [
            ME("\"I won't back out.\""),
            T("inya", "\"Good. People do. You'd be surprised how many.\"") ] }
        ] } ] },
      { text: "\"I'll go easy on you, if we ever play.\"", steps: [
        ME("\"I'll go easy on you, if we ever play.\""),
        { text: "She looks up for the first time." },
        T("inya", "\"Say that again and I'll never play you.\" Flat as a slip. \"Nobody goes easy on me. If you ever do, I'll know. And then it's over.\""),
        LEARN("inya_dislike_1"),
        AFF("inya", -2, "Offered to go easy on her") ] },
      { text: "\"You're sharing with Rana?\"", steps: [
        ME("\"You're sharing with Rana?\""),
        { when: (s) => !KNOWS(s, "inya_x_rates_rana"), say: "inya", text: "\"I beat her in round two. She's better than her collar. She knows it, and she hates that I know it. I like her already. Don't tell her.\"" },
        { when: (s) => KNOWS(s, "inya_x_rates_rana"), say: "inya", text: "\"I beat her in round two. It was close. I told you what she is. I like her already. Still don't tell her.\"" },
        LEARN("inya_x_rates_rana"),
        T("inya", "\"I asked for the Commons, you know. My entrance rank said Rare Hall. I said no.\""),
        LEARN("inya_1"),
        { choice: [
          { text: "\"Why?\"", steps: [
            ME("\"Why?\""),
            { when: (s) => !KNOWS(s, "inya_x_likes_loud"), say: "inya", text: "\"Rare Hall has carpets. Carpets are quiet.\" Instantly, and in a tone that closes the subject. \"Here you can hear the whole row from your bed. That's better.\"" },
            { when: (s) => KNOWS(s, "inya_x_likes_loud"), say: "inya", text: "\"Carpets.\" Instantly, and in a tone that closes the subject. \"You've heard what I think of quiet.\"" },
            LEARN("inya_x_likes_loud") ] },
          { text: "\"Good call.\"", steps: [
            ME("\"Good call.\""),
            T("inya", "\"I know.\" A short laugh, gone before it's finished. \"Rude of you to agree so fast.\""),
            AFF("inya", 1, "Didn't ask why") ] }
        ] } ] }
    ] },
    T("inya", "\"Supper's at six. I'm sitting where I can see everybody's hands.\""),
    ...OUT("inya", "post_placement"),
    T("inya", "\"Still writing,\" she says. \"Go away. Nicely.\"")
  ]
});

scene("talk_inya_evening1", {
  steps: [
    ...IN("inya", "evening1"),
    { text: "Inya sits in the sand under the back steps of bungalow three. Beside her, a tiny radio murmurs on low." },
    { when: SUPPED, say: "inya", text: "\"Mama got Rana to pass the salt. That's progress. I'm counting it.\"" },
    Object.assign(LEARN("rana_x_salt_for_inya"), { when: SUPPED }),
    { when: ALL(SUPPED, (s) => !!s.flags["supper_with_inya"]), say: "inya", text: "\"And you sat with us. Not to be nice. Good.\" A short look. \"Livvie gave you her plantain. She's held on to everything all day. I offered her a carrot this afternoon and she looked at it like a loan.\"" },
    { when: ALL(SUPPED, (s) => !!s.flags["row_knows_handle"]), say: "inya", text: "\"Best_Tarleinn.\" Flat. \"I've watched your replays. All of them. You'd better not be a fraud on a real table.\"" },
    T("inya", "\"Livvie says the radio can't be on all night. I say it's on low. We're negotiating.\" A beat. \"I'm winning.\""),
    LEARN("inya_4"),
    NOTE("inya", "Can't sleep without a little radio on low; Livvie objects."),
    { choice: [
      { text: "\"Nine rabbits at home? That's a lot of stew.\"", when: SUPPED, steps: [
        ME("\"Nine rabbits at home? That's a lot of stew.\""),
        { text: "Four seconds of silence, exactly. No laugh at the end of them." },
        T("inya", "\"No.\" She turns the radio up one notch, not down. \"People think it's a joke. It's never once been a joke.\""),
        LEARN("inya_dislike_5"),
        AFF("inya", -2, "Joked about rabbit stew") ] },
      { text: "\"Why the radio?\"", steps: [
        ME("\"Why the radio?\""),
        T("inya", "\"Quiet's worse.\" Instantly. \"Quiet means everybody's gone. With the radio you can tell they haven't.\""),
        T("inya", "\"It's mostly the weather from the mainland. Gale warnings for places I'll never go.\" A pause. \"Very calming.\"") ] },
      { text: "\"Rabbits really turn ninety degrees at full speed?\"", when: SUPPED, steps: [
        ME("\"Rabbits really turn ninety degrees at full speed?\""),
        { when: (s) => !KNOWS(s, "inya_x_colonel"), say: "inya", text: "\"Yes. It's called a binky when they do it for fun. I've got nine at home. The biggest is Colonel. Fifteen pounds.\" Tax-law voice. \"He sits on my feet when I study.\"" },
        { when: (s) => !KNOWS(s, "inya_x_colonel"), say: "inya", text: "\"Remember his name. People who ask about rabbits and then forget the answer are worse than people who don't ask.\"" },
        { when: (s) => KNOWS(s, "inya_x_colonel"), say: "inya", text: "\"Yes. It's called a binky when they do it for fun.\" Tax-law voice. \"Not Colonel. Fifteen pounds doesn't binky. It considers it.\"" },
        { when: (s) => KNOWS(s, "inya_x_colonel") && KNOWS(s, "inya_x_rabbit_neighbor"), say: "inya", text: "\"He'll be off his food tonight. Day one of four. Then he forgives me.\" A pause. \"You remembered his name. Good.\"" },
        { when: (s) => KNOWS(s, "inya_x_colonel") && !KNOWS(s, "inya_x_rabbit_neighbor"), say: "inya", text: "\"He'll be sulking at home tonight. Nobody's feet are right.\" A pause. \"You remembered his name. Good.\"" },
        LEARN("inya_x_colonel"),
        AFF("inya", 1, "Asked about the rabbits"),
        LEARN("inya_like_2") ] },
      { text: "\"Tomorrow, then. The ladder.\"", when: (s) => !!s.flags["inya_rematch_promised"], steps: [
        ME("\"Tomorrow, then. The ladder.\""),
        T("inya", "\"The board goes up at quarter to eight. I'm sleeping in my shoes.\" She turns the radio down one notch, as a concession. \"Don't make me wait.\"") ] },
      { text: "\"Good night, Inya.\"", steps: [
        ME("\"Good night, Inya.\""),
        T("inya", "\"Night.\" A pause. \"You played all right today. I'm only saying it once.\"") ] }
    ] },
    ...OUT("inya", "evening1", 4),
    T("inya", "\"Low,\" she says, and turns it down one notch, as a concession.")
  ]
});

scene("talk_inya_day2", {
  steps: [
    ...IN("inya", "day2"),
    { when: ALL((s) => s.day === 2, (s) => s.minutes >= 465 && s.minutes < 540), text: "Inya stands at the foot of the board with her hands in her sleeves, reading it the way other people read a menu they intend to finish." },
    { when: (s) => s.minutes < 465, jump: "pre" },
    { when: (s) => s.minutes >= 465, say: "inya", text: (s) => "\"Bottom block. All of us. In order. You're at " + RANK(s) + ".\" She has clearly checked. \"Close enough for me to challenge. Don't get comfortable.\"" },
    Object.assign(TELL("inya", "rowan_x_placement_record"), { when: (s) => s.minutes >= 465 }),
    { when: (s) => s.minutes >= 465, say: "inya", text: "\"Twenty places either way, that's the rule. I've circled everybody I can reach.\"" },
    Object.assign(LEARN("inya_x_circled_board"), { when: (s) => s.minutes >= 465 }),
    { choice: [
      { text: "\"Am I circled?\"", when: (s) => s.minutes >= 465, steps: [
        ME("\"Am I circled?\""),
        T("inya", "\"Twice.\""),
        AFF("inya", 1, "Asked to be circled") ] },
      { text: "\"Who's at the top?\"", steps: [
        ME("\"Who's at the top?\""),
        T("inya", "\"Lilia Mann. Two years. She plays pro at weekends.\" A flat beat. \"I'm not circling her.\" Another beat. \"Yet.\""), LEARN("lilia_x_number_one", "lilia_x_pro_league") ] },
      { text: "\"What's after orientation?\"", steps: [
        ME("\"What's after orientation?\""),
        T("inya", "\"Tours at eleven, by dorm, from the fountain. Lunch. More talking till two.\" She sounds personally wronged. \"Then the Terraces. Ranked counts from today.\"") ] },
      // Echo der Tour (51-orientation-tours.js, Beat N): Inyas Versprecher über Umbra House; sie lässt es nicht zu (Tag 19 in ihrem Strang)
      { text: "\"Green door?\"", when: (s) => !!s.flags["or_inya_green_door"] && !s.flags["inya_deflected_door"] && s.minutes >= 840, steps: [
        ME("\"Green door?\""),
        T("inya", "\"Brochures lie.\" She is already checking the time. \"Ranked at two-oh-one.\""),
        { flag: "inya_deflected_door" } ] }
    ] },
    { when: INYA_OWED, say: "inya", text: "\"And you said you'd play me. I wrote it down.\"" },
    ...OUT("inya", "day2"),
    ...POOL("inya", P_INYA),
    { end: true },
    { label: "pre" },
    T("inya", "\"Quarter to eight. Then we're on it, and then it counts.\" She is bouncing very slightly on her heels. \"I've been up since six. Rude of the board to be so slow.\""),
    { time: 2 }
  ]
});

// Ortsfassungen (99-talk-route.js): die Grundfassung oben spielt am Board auf dem Quad; an jedem anderen Ort des Tages ein eigenes Gespräch.
// Terraces: in der Tour-Pause kundschaftet sie die Tische aus, nach der Tour (ab 14:00) spielt sie Ranked.
STORY.talkHome.inya_day2 = ["quad"];
const IN_RANKED = (s) => s.minutes >= 840;
scene("talk_inya_day2@duel_terraces", {
  steps: [
    ...HERE("inya", "day2@duel_terraces",
      (s) => IN_RANKED(s) ? "On the Duel Terraces Inya sits cross-legged on the bench of a corner table in the shade, deck in one hand, a notebook open on her knee, waiting for the next opponent." : "Up on the Duel Terraces, away from the tour, Inya is walking the rows of stone tables one by one, touching each with two fingers as if taking its pulse.",
      (s) => IN_RANKED(s) ? "On the Duel Terraces a small girl with mint-green hair and a bunny clip sits cross-legged at a corner table in the shade, deck in one hand, a notebook on her knee." : "Up on the Duel Terraces, away from the tour, a small girl with mint-green hair and a bunny clip is walking the rows of stone tables, touching each with two fingers as if taking its pulse."),
    T("inya", "\"Scouting. Fourteen tables. Six are in the shade at two o'clock.\" A short look. \"I'm having one of the six.\"", { when: (s) => !IN_RANKED(s) }),
    T("inya", "\"Then ranked. Today. Two-oh-one.\"", { when: (s) => !IN_RANKED(s) }),
    T("inya", "\"One win, one loss. The loss was a Tower girl with birds.\" She glares at the empty bench across from her; then a laugh, quick and surprised. \"Rude. She was good.\"", { when: (s) => s.minutes >= 885 }),
    T("inya", "\"Ranked counts from today. I want my first week to look like a staircase.\"", { when: IN_RANKED }),
    { choice: [
      { text: "\"Go easy on the first-years, maybe? It's only the first day.\"", steps: [
        ME("\"Go easy on the first-years, maybe? It's only the first day.\""),
        T("inya", "\"Easy is rude.\" Very flat. \"If you go easy on somebody, you're telling them they can't take it.\" She looks back at the tables. \"I'd want to know.\""),
        AFF("inya", -1, "Asked her to go easy on people") ] },
      { text: "\"Why the shade?\"", steps: [
        ME("\"Why the shade?\""),
        T("inya", "\"Heat makes people play fast. Fast people make mistakes.\" Flat as tax law. \"Rabbits lie in the shade all afternoon. Rabbits are never wrong about heat.\"") ] },
      { text: "\"Save me the seat across from you.\"", steps: [
        ME("\"Save me the seat across from you.\""),
        T("inya", "\"Seats aren't saved. Seats are taken.\" Then, quieter: \"…Fine. The one opposite. Don't be late, or I'll give it away.\""),
        AFF("inya", 1, "Asked for the seat across from her"),
        NOTE("inya", "Picked her table on the Duel Terraces on the first day: one of the six that are in the shade at two o'clock.") ] }
    ] },
    ...OUT("inya", "day2@duel_terraces"),
    T("inya", (s) => IN_RANKED(s) ? "\"Next game.\" She doesn't look up from the notebook. \"Sit or watch, Vance. Don't hover.\"" : "\"Fourteen tables. Six in the shade.\" She doesn't look round. \"Two-oh-one.\""),
    { time: 1 }
  ]
});
scene("talk_inya_day2@cafeteria", {
  steps: [
    ...HERE("inya", "day2@cafeteria",
      "In the Mess Inya sits cross-legged on the bench at the end of the bungalow table, hoodie sleeves pulled over her knuckles, taking the radishes out of everybody's salad and lining them up by size.",
      "In the Mess a small girl with mint-green hair and a bunny clip sits cross-legged on the bench at the end of a table, taking the radishes out of everybody's salad and lining them up by size."),
    T("inya", "\"Nobody eats the radishes. So they're mine. That isn't stealing. That's a market.\""),
    T("inya", "\"Another hour and a half of walking. Then the Terraces.\" She points a radish at you. \"Don't eat too much. Full people lose.\""),
    { choice: [
      { text: "Pick the radishes out of your own salad and add them to her row.", steps: [
        { text: "You add yours to the end of the line. She reorders the whole row so that yours fit in by size, without a word, which seems to be the word." },
        T("inya", "\"Good radishes. Fair trade. I owe you one game.\""),
        AFF("inya", 2, "Gave her my radishes"),
        NOTE("inya", "Collects the radishes nobody eats in the Mess and lines them up by size.") ] },
      { text: "\"You should eat something proper as well, you know.\"", steps: [
        ME("\"You should eat something proper as well, you know.\""),
        T("inya", "\"I did eat. I ate first.\" She pulls her sleeves down over her knuckles again. \"Everybody watches what the small one eats. It's very boring for the small one.\""),
        AFF("inya", -1, "Fussed about what she ate") ] },
      { text: "\"Are you going to eat all of those?\"", steps: [
        ME("\"Are you going to eat all of those?\""),
        T("inya", "\"Some now. Some on the Terraces. Radishes are good for concentrating.\" A pause. \"I made that up. It works anyway.\"") ] }
    ] },
    ...OUT("inya", "day2@cafeteria"),
    T("inya", "\"Eleven radishes.\" A short look. \"Ten. Don't watch me eat.\""),
    { time: 1 }
  ]
});
scene("talk_inya_day2@arcade", {
  steps: [
    ...HERE("inya", "day2@arcade",
      "In the arcade by the harbor Inya stands on a crate in front of an old cabinet with a cracked marquee, both hands on the stick, not blinking.",
      "In the arcade by the harbor a small girl with mint-green hair and a bunny clip stands on a crate in front of an old cabinet with a cracked marquee, both hands on the stick, not blinking."),
    T("inya", "\"Don't talk. Level six.\" A blip, a crash, a sad little tune. She stares at the screen for exactly four seconds."),
    T("inya", "\"Nobody's beaten this machine. The high score is older than me. The initials are A, A, A.\" Flat. \"Somebody lazy did that. Somebody lazy is beating me.\""),
    LEARN("inya_x_arcade"),
    T("inya", "\"Ranked till half past four, then this. A machine doesn't care what number you are.\""),
    { choice: [
      { text: "\"What's on level six?\"", steps: [
        ME("\"What's on level six?\""),
        T("inya", "\"Bats. Bats in a pattern. Except the pattern changes once you've learned it.\" A beat. \"Like a good deck.\"") ] },
      { text: "\"It's probably rigged. Nobody's beaten it for a reason.\"", steps: [
        ME("\"It's probably rigged. Nobody's beaten it for a reason.\""),
        T("inya", "\"It's not rigged. It's hard.\" She grips the stick. \"Rigged is when you can't win. Hard is when you haven't.\" A beat. \"Yet.\""),
        AFF("inya", -1, "Said the machine was rigged") ] },
      { text: "Drop a coin in the slot for her.", steps: [
        { text: "You drop a coin in. She looks at it, then at you, with deep suspicion." },
        T("inya", "\"…Why?\" Then, quickly, before you can answer: \"Doesn't matter. Thanks. Watch level six. There's a gap at the top. I just have to find it before it finds me.\""),
        AFF("inya", 1, "Paid for her next game"),
        NOTE("inya", "Plays the old cabinet in the harbor arcade that nobody has beaten; the high score belongs to somebody called AAA.") ] }
    ] },
    ...OUT("inya", "day2@arcade"),
    T("inya", "\"Level five.\" Eyes on the screen. \"Don't jinx it.\""),
    { time: 1 }
  ]
});
scene("talk_inya_day2@commons_beach", {
  steps: [
    ...HERE("inya", "day2@commons_beach",
      "On the steps of bungalow three Inya sits cross-legged with a deck box on her knee and a paper bag of radishes beside her, shuffling the same thirty cards over and over without looking at them.",
      "On the steps of bungalow three a small girl with mint-green hair and a bunny clip sits cross-legged with a deck box on her knee, shuffling the same thirty cards over and over without looking."),
    T("inya", "\"First day of ranked. I've written it all down.\" She pats the notebook. \"Wins on the left. Losses on the right. The right page is where you learn things.\""),
    T("inya", "\"Rana's off somewhere being alone. Livvie's out earning something. So it's me and the steps.\""),
    { choice: [
      { text: "\"What's on the right page?\"", steps: [
        ME("\"What's on the right page?\""),
        T("inya", "\"Two names. A Tower girl with birds, and a boy with a very slow deck.\" She frowns. \"The slow one's worse. He made me hurry. I don't hurry.\"") ] },
      { text: "Sit a step below her and cut the deck.", steps: [
        { text: "You cut. She deals two hands on the step between you without asking whether you want to play, which is how you find out that you do." },
        T("inya", "\"Rematch rules,\" she says. \"Whoever loses picks the next one.\""),
        AFF("inya", 2, "Played her on the steps"), { flag: "inya_steps_game" },
        NOTE("inya", "Shuffles on the steps of bungalow three after supper and deals in anybody who sits down.") ] },
      { text: "\"Don't you ever stop playing?\"", steps: [
        ME("\"Don't you ever stop playing?\""),
        T("inya", "\"I stopped for lunch.\" Then, flatter: \"People who stop are people who've decided they're as good as they get. I haven't decided.\""),
        AFF("inya", -1, "Asked if she ever stops playing") ] }
    ] },
    ...OUT("inya", "day2@commons_beach"),
    T("inya", "\"Still shuffling.\" Thirty cards, over and over. \"Sit or don't. Don't stand.\""),
    { time: 1 }
  ]
});

scene("talk_inya_classes", {
  steps: [
    ...IN("inya", "classes"),
    { when: (s) => s.day === 3 && s.minutes < 540, jump: "pre" },
    T("inya", "\"Table Practicum. Coach Delgado had us shuffle for ten minutes. Shuffle. As if we're six.\" A pause. \"She said my cut was showing off.\""),
    LEARN("inya_x_showy_cut"),
    T("inya", "\"Then she watched us draw for an hour. She writes everything down.\""),
    T("inya", "\"Lore and History is fine. There's a rabbit in the oldest set, did you know? One. Common.\" In the flat voice: \"I'd have made it rare.\""),
    { choice: [
      { text: "\"Was your cut showing off?\"", steps: [
        ME("\"Was your cut showing off?\""),
        T("inya", "\"Yes.\" Four seconds of sulk, exactly. Then she laughs before it is finished. \"I've stopped. Mostly. It's a very good cut.\""),
        { choice: [
          { text: "\"Show me sometime?\"", steps: [
            ME("\"Show me sometime?\""),
            T("inya", "\"No.\" Pleased. \"Then it wouldn't be mine.\"") ] },
          { text: "\"She's just strict. I bet she says that to everyone with talent.\"", steps: [
            ME("\"She's just strict. I bet she says that to everyone with talent.\""),
            T("inya", "\"She doesn't say it to everyone. She said it to me. And she was right.\""),
            { text: "Flat as a slip." },
            T("inya", "\"Don't make excuses for my cut. It doesn't need them.\""),
            AFF("inya", -1, "Made excuses for me") ] }
        ] } ] },
      { text: "\"Club Fair this afternoon?\"", when: (s) => s.day === 3, steps: [
        ME("\"Club Fair this afternoon?\""),
        T("inya", "\"Two-thirty. Demonstration games on the fountain steps at three-thirty.\" Instantly. \"I'm going for the demonstrations. Clubs second.\""),
        { choice: [
          { text: "\"You'll have them all in awe. Everyone says you're the best first-year here.\"", steps: [
            ME("\"You'll have them all in awe. Everyone says you're the best first-year here.\""),
            T("inya", "\"Everyone says lots of things.\""),
            { text: "She looks away, toward the Domes." },
            T("inya", "\"Say it after the demonstrations. If it's still true then.\""),
            LEARN("inya_dislike_4"),
            AFF("inya", -1, "Said everyone says I'm the best") ] },
          { text: "\"I'll come and watch.\"", steps: [
            ME("\"I'll come and watch.\""),
            T("inya", "\"Stand at the front. I like seeing faces when I win.\"") ] }
        ] } ] },
      { text: "\"Bonfire tonight.\"", when: (s) => s.day === 5, steps: [
        ME("\"Bonfire tonight.\""),
        T("inya", "\"Firelight duels from quarter past eight. A plank across two logs. Winner stays.\" A short look. \"I'm going to stay.\"") ] },
      { text: "\"Played anyone ranked yet?\"", steps: [
        ME("\"Played anyone ranked yet?\""),
        T("inya", (s) => (s.day === 3 ? "\"Four. Won two." : "\"Seven. Won five.") + " Still the same two names in the back of the notebook.\" She doesn't elaborate. \"The slow one won't win the next one.\""),
        { choice: [
          { text: "\"I'd pay to watch the rematch.\"", steps: [
            ME("\"I'd pay to watch the rematch.\""),
            T("inya", "\"Free. Bring snacks. Loud ones.\"") ] },
          { text: "\"Who was it? I could ask around, find out how he plays for you.\"", steps: [
            ME("\"Who was it? I could ask around, find out how he plays for you.\""),
            T("inya", "\"No.\" Instantly. \"I find out myself. That's what the line is for.\""),
            { text: "She taps the notebook in her hoodie pocket, once, like closing a door." },
            AFF("inya", -1, "Offered to scout for me") ] }
        ] } ] }
    ] },
    ...OUT("inya", "classes"),
    ...POOL("inya", P_INYA),
    { end: true },
    { label: "pre" },
    T("inya", "\"First bell's at twenty to nine. I've had breakfast twice. Mama made me.\" A pause. \"Table Practicum's in the Domes. I'm going early to look at the tables.\""),
    { time: 2 }
  ]
});

scene("talk_inya_club_fair", {
  steps: [
    ...IN("inya", "club_fair"),
    T("inya", "\"The swim squad asked me. I said no.\" Much too fast. \"I'm busy. Duel society, and ranked night on the Terraces. That's all my evenings.\""),
    LEARN("inya_x_clubs"),
    { choice: [
      { text: "\"Swimming's not your thing?\"", steps: [
        ME("\"Swimming's not your thing?\""),
        T("inya", "\"Shallow end's fine. Squads do lengths.\" The subject changes so quickly it leaves a draft. \"Did YOU join anything? You should. Clubs are where people decide what you are.\""),
        LEARN("inya_x_dodges_swimming"),
        NOTE("inya", "Turned the swim squad down at once, and changed the subject.") ] },
      { text: "\"Scared of a bit of water, are you?\"", steps: [
        ME("\"Scared of a bit of water, are you?\""),
        T("inya", "\"No.\" Too fast and too flat. \"I can swim. I don't.\" The amber eyes go somewhere else. \"Ask me about the duel society. Ask me about anything with a table in it.\""),
        AFF("inya", -1, "Teased her about the water") ] },
      { text: "\"Duel society. Any good?\"", steps: [
        ME("\"Duel society. Any good?\""),
        T("inya", "\"There's a second-year who plays storm clouds. I beat him twice.\" Satisfied. \"He asked for a rematch. I liked him at once. I'll beat him again on Thursday.\""),
        LEARN("inya_like_1"),
        { choice: [
          { text: "\"Storm clouds? Is that hard to beat?\"", steps: [
            ME("\"Storm clouds? Is that hard to beat?\""),
            T("inya", "\"Not if you count to four.\" She doesn't explain.") ] },
          { text: "\"Storm clouds? I'll play him for you, save you the trouble.\"", steps: [
            ME("\"Storm clouds? I'll play him for you, save you the trouble.\""),
            T("inya", "\"No.\" Flat. \"He asked me. Get your own second-year.\""),
            AFF("inya", -1, "Tried to take my rematch") ] },
          { text: "\"Thursday, then. I'll come and watch.\"", steps: [
            ME("\"Thursday, then. I'll come and watch.\""),
            T("inya", "\"Bring a chair. It won't take long, but you'll want to be comfortable.\"") ] }
        ] } ] },
      { text: "\"When's ranked night?\"", steps: [
        ME("\"When's ranked night?\""),
        T("inya", "\"Thursdays, on the Terraces. Everybody brings a deck and nobody brings an excuse. You should come. Somebody needs to lose to me.\"") ] },
      { text: "\"Bonfire on Friday?\"", when: (s) => s.day <= 4, steps: [
        ME("\"Bonfire on Friday?\""),
        T("inya", "\"Firelight duels from quarter past eight. Winner stays.\" Flat. \"Bring a deck you can read by fire. No holograms on the beach.\"") ] }
    ] },
    ...OUT("inya", "club_fair"),
    ...POOL("inya", P_INYA)
  ]
});

scene("talk_inya_bonfire", {
  steps: [
    ...IN("inya", "bonfire"),
    { when: AT_FIRE, jump: "fire" },
    { when: (s) => !s.flags["bf_duels_done"], ...T("inya", "\"Firelight duels at the bonfire. A plank across two logs. Winner stays.\" Pleased. \"I stayed for six. Then Gideon Pryce came out of the dark in his gloves and beat me, and said he was just leaving.\"") },
    { when: (s) => !!s.flags["bf_duels_done"], ...T("inya", "\"You were at the planks. Six in a row. You saw six.\" The pleasure lasts about a second. \"You saw seven as well. Gideon Pryce, in gloves. He said he was just leaving.\"") },
    LEARN("inya_x_plank_winner", "gideon_x_beat_inya_plank"),
    T("inya", "\"He didn't leave. It's in the back of the notebook. One line: never ask the dark if it dares.\""),
    LEARN("inya_3"),
    { flag: "chat_inya_3" },
    T("inya", "\"Next time I'm playing him first. Before he's had time to open a book.\""),
    { choice: [
      { text: "\"Six is a lot of plank.\"", steps: [
        ME("\"Six is a lot of plank.\""),
        T("inya", "\"Seven, next time. Then eight.\"") ] },
      { text: "\"Six in a row! Was everyone going easy because it was a party?\"", steps: [
        ME("\"Six in a row! Was everyone going easy because it was a party?\""),
        T("inya", "\"Nobody went easy.\" The amber eyes narrow. \"I'd have known. I always know.\""),
        { text: "She takes a card out of her sleeve, looks at it, and puts it back without saying what it was." },
        LEARN("inya_dislike_1"),
        AFF("inya", -1, "Asked if they went easy") ] }
    ] },
    { when: (s) => s.day === 6, say: "inya", text: "\"Carts to town from nine. I'm on the nine o'clock. I have a list.\"" },
    { jump: "end" },
    { label: "fire" },
    { text: "Inya has the near end of a plank laid across two logs. The cards are tilted to the fire to be read, and there is sand in every sleeve." },
    T("inya", "\"Plank's open. Winner stays. I'm winner.\" A quick look up. \"No holograms. You have to read the cards. Everybody's honest by firelight.\""),
    LEARN("inya_x_plank_winner"),
    ...INYA_PAID,
    { when: INYA_OWED, say: "inya", text: "\"You still owe me that game. Not tonight, the plank's for everyone. But I haven't forgotten.\"" },
    { label: "end" },
    ...OUT("inya", "bonfire"),
    ...POOL("inya", P_INYA)
  ]
});

scene("talk_inya_town", {
  steps: [
    ...IN("inya", "town"),
    T("inya", "\"The plank thing.\" She is not looking at you. \"I wrote it in the front of the notebook. With the date. Don't make it weird.\"", { when: RKISS("inya") }),
    { when: MARKET, jump: "market" },
    { when: ALL(TOWNDAY, (s) => s.minutes < 780), text: "Inya stands on Main Street with a shopping list in one hand and a paper bag of radishes in the other." },
    T("inya", "\"Carrots. Radishes. The crunchy peas. Then sleeves. Then I'm done.\" She holds out the bag. \"Radish?\""),
    LEARN("inya_like_3"),
    { choice: [
      { text: "Take one.", steps: [
        { text: "It is very crunchy and extremely peppery. She watches you eat it with professional interest." },
        T("inya", "\"Good. Rabbits would kill for those. Not literally. Mostly.\""),
        AFF("inya", 1, "Shared her radishes") ] },
      { text: "\"No thanks.\"", steps: [
        ME("\"No thanks.\""),
        T("inya", "\"More for me.\" She means it entirely.") ] }
    ] },
    { when: (s) => !s.flags["livvie_town_rare"] && s.day === 6, say: "inya", text: "\"Livvie came down on the same cart as me with one rare in a hard case and nothing else. She's selling it. She won't say for how much.\" A beat. \"So it's a lot.\"" },
    Object.assign(LEARN("livvie_x_sells_rare"), { when: (s) => !s.flags["livvie_town_rare"] && s.day === 6 }),
    { when: (s) => s.day === 7, say: "inya", text: "\"Beach Day this afternoon. Volleyball at two-thirty. Commons against everybody.\" A short look at your hands. \"Bring them.\"" },
    { jump: "end" },
    { label: "market" },
    { text: "Under the lanterns of the Night Market, Inya has a plush rabbit tucked under one arm like a prisoner." },
    T("inya", "\"I won it at the ring toss. Tomi was running a book on me.\" A beat. \"I'm not keeping it.\" She is plainly keeping it."),
    LEARN("inya_x_plush_rabbit", "tomi_2"),
    T("inya", "\"Beach Day tomorrow. Volleyball at half past two. We're one short already. Think about it.\""),
    { label: "end" },
    ...OUT("inya", "town"),
    ...POOL("inya", P_INYA)
  ]
});

// Beach Day, Volleyball (Commons gegen alle, ca. 14:00–15:00): Rowans Verhalten entscheidet. Spielt er mit und deckt die Ecke
// UND legt den Matchball für Inya auf, gewinnen die Commons 15:11 (beach_vb_won); sonst verlieren sie (beach_vb_lost; 13:15 bzw. 9:15,
// oder 11:15 ohne ihn). Trifft er Inya vor 15:00 nicht, ist das Spiel ohne ihn verloren. Abfrage überall: !!s.flags.beach_vb_won.
const VB_ON = (s) => AT_COVE(s) && s.minutes < 900 && !s.flags.beach_vb_won && !s.flags.beach_vb_lost;
const VB_WON = (s) => !!s.flags.beach_vb_won;
const VB_SCORE = (s) => VB_WON(s) ? "Fifteen to eleven" : s.flags.vb_played ? ((s.flags.vb_corner || s.flags.vb_set) ? "Fifteen to thirteen" : "Fifteen to nine") : "Fifteen to eleven";
const VB_COMMONS = ["freya", "hedda", "trixie", "livvie", "rana", "maisie", "fiona", "leona", "ed", "tomi", "viktor", "sammy", "tobias", "dmitri", "baylee", "nathan"];
scene("talk_inya_beach", {
  steps: [
    ...IN("inya", "beach"),
    { when: (s) => s.day === 7 && s.minutes < 840, jump: "pre" },
    { when: VB_ON, jump: "vb" },
    { label: "res" },
    { when: AT_COVE, text: (s) => VB_WON(s) ? "Inya stands knee-deep in the shallows by the volleyball net, soaked, glowing, and visibly ready to fight anybody." : "Inya stands knee-deep in the shallows by the volleyball net, soaked, arms folded, glaring at the net as if it had let her down personally." },
    { when: VB_WON, ...T("inya", "\"Volleyball. The Commons against everybody. Fifteen to eleven.\" Fierce joy. \"Losers carried the winners' drinks. A boy from the Tower in a silk shirt carried mine. Best moment of my life so far.\"") },
    { when: (s) => !VB_WON(s), ...T("inya", (s) => "\"" + VB_SCORE(s) + ". Them.\" She says it to the net, not to you. \"Losers carry the winners' drinks. I carried a lemonade for a boy from the Tower in a silk shirt. I am going to remember his face for the rest of my life.\"") },
    LEARN("inya_x_volleyball"),
    { choice: [
      { text: "\"You're not going in further?\"", when: AT_COVE, steps: [
        ME("\"You're not going in further?\""),
        T("inya", "\"This is where the ball lands.\" Instantly. \"Swimming's for people with nothing to win.\""), LEARN("inya_x_dodges_swimming") ] },
      { text: "\"Good set.\"", when: VB_WON, steps: [
        ME("\"Good set.\""),
        T("inya", "\"It was a great set. Don't say good.\" Then, grudging: \"Thanks.\""),
        AFF("inya", 1, "Praised the set, sort of") ] },
      { text: "\"Next year.\"", when: (s) => !VB_WON(s), steps: [
        ME("\"Next year.\""),
        T("inya", "\"Next year,\" she agrees, like a threat. Then, grudging: \"You're on the team. Don't make me ask twice.\""),
        AFF("inya", 1, "Took the loss with her") ] },
      { text: "\"It's only volleyball.\"", when: (s) => !VB_WON(s), steps: [
        ME("\"It's only volleyball.\""),
        T("inya", "\"Nothing's only.\" She doesn't look away from the net. \"Go and carry somebody's drink, then, if it's only.\""),
        AFF("inya", -1, "Said it was only volleyball") ] },
      { text: "\"First weekly sheet tomorrow.\"", steps: [
        ME("\"First weekly sheet tomorrow.\""),
        T("inya", "\"Quarter to eight. I'm drawing my own arrow. Nobody else draws it straight.\"") ] }
    ] },
    ...OUT("inya", "beach"),
    ...POOL("inya", P_INYA),
    { end: true },
    { label: "pre" },
    T("inya", "\"Beach Day. Volleyball at two-thirty. The Commons against everybody.\" She is already counting on her fingers. \"We're short. Be at the net, east end of the cove. Bring hands.\""),
    { time: 2 },
    { end: true },
    { label: "vb" },
    { text: "Inya is at the volleyball net at the east end of the cove, counting heads on the Commons side with one finger and coming up one short every time." },
    T("inya", "\"Commons against everybody. We're one short. Nathan counts as half, because of the cannonballs.\" The finger stops on you. \"You. You've got hands. Are you in?\""),
    { choice: [
      { text: "\"Not me. I'll watch.\"", steps: [
        ME("\"Not me. I'll watch.\""),
        T("inya", "\"Then watch us win.\" She doesn't look at you again."),
        AFF("inya", -1, "Wouldn't play for the Commons"),
        { flag: "beach_vb_lost" },
        { text: "You watch. The Commons fight for every point a player short and lose fifteen to eleven; between points Nathan cannonballs into the sea, and once into the net." },
        { time: 30 } ] },
      { text: "\"I'm in.\"", steps: [
        ME("\"I'm in.\""),
        { flag: "vb_played" },
        { text: "It is the Commons against whoever else turned up: three Tower kids in sunglasses, two Rare Hall swimmers and a very tall third-year with a whistle she is not entitled to. Mikoto keeps score from a towel. Nathan cannonballs into the sea between every point." },
        { text: "At eight all you notice it: the tall girl puts every spike into the same back corner." },
        { choice: [
          { text: "Drop back and cover her corner.", steps: [
            { flag: "vb_corner" },
            { text: "Three times she hits it there. Three times you are already under it, and the third time Inya shouts something about money." } ] },
          { text: "Stay at the net and try to block her.", steps: [
            { text: "She is a head taller than you. The block is a formality; the ball goes over your fingertips and into the corner, twice." } ] }
        ] },
        { text: "Match point. The sand has gone cold under your feet, and the ball is high over the Commons side, falling toward you." },
        { choice: [
          { text: "Set it up for Inya.", steps: [
            { flag: "vb_set" },
            { text: "You get under it and push it up, soft and high. Inya is already in the air." } ] },
          { text: "Go for it yourself.", steps: [
            { text: "You swing at it. It goes a long way, mostly sideways." } ] }
        ] },
        { when: (s) => !!(s.flags.vb_corner && s.flags.vb_set), flag: "beach_vb_won" },
        { when: (s) => !(s.flags.vb_corner && s.flags.vb_set), flag: "beach_vb_lost" },
        { when: VB_WON, text: "The ball hits the sand on the far side so hard it leaves a crater. Fifteen to eleven. The Commons side of the cove makes a noise you will hear in your sleep." },
        { when: VB_WON, ...WITNESS(["rowan", "inya"].concat(VB_COMMONS), "rowan_x_beach_volleyball") },
        { when: VB_WON, ...AFF("inya", 2, "Won the volleyball with her") },
        { when: (s) => !VB_WON(s), text: (s) => VB_SCORE(s) + ", to everybody else. The tall girl blows her whistle she is not entitled to, and the Commons trudge off to fetch the drinks." },
        { when: (s) => !VB_WON(s), ...WITNESS(["rowan", "inya"].concat(VB_COMMONS), "rowan_x_beach_volleyball") },
        { when: (s) => !VB_WON(s), ...AFF("inya", 1, "Played for the Commons") },
        { time: 45 } ] },
    ] },
    { jump: "res" }
  ]
});

scene("talk_inya_week2", {
  steps: [
    ...IN("inya", "week2"),
    { when: ALL(MONDAY, (s) => s.minutes >= 465 && s.minutes < 520), text: "Inya is at the front of the little crowd by the printed sheet, with a pencil, marking things on it before anybody can stop her." },
    { when: (s) => s.day === 8 && s.minutes < 465, jump: "pre" },
    T("inya", "\"First sheet. I'm up eleven. I drew the arrow myself, so it's straight.\""),
    LEARN("inya_x_week1_rise"),
    T("inya", "\"You're in the front of the notebook now. Not the back. The back is people I'm going to beat.\" A beat. \"You're also in the back. Both. I checked, it's allowed.\"", { when: RROUTE("inya") }),
    T("inya", "\"You said no straight, at the mixer. I'd rather lose to a straight answer.\" She marks something on the sheet. \"Still beating you on the plank, though. That was the deal.\"", { when: RDECL("inya") }),
    { when: (s) => KNOWS(s, "inya_3"), say: "inya", text: "She flips to the back of the notebook. \"Three new lines. All fixed.\"" },
    T("inya", "\"Rabbits can't be sick, did you know? That's not relevant. Tomi asked what I'd do if I lost to you, and I told him that instead.\""),
    LEARN("inya_2"),
    { when: (s) => s.day >= 11 && s.day <= 18, say: "inya", text: (s) => "\"And Mama found out it's my birthday " + ON_(s, 18) + ". I didn't tell her. Somebody's put cake on the calendar.\" Darkly. \"I'm finding out who.\"" },
    ...INYA_PAID,
    { when: INYA_OWED, say: "inya", text: "\"And you still owe me our game. I haven't forgotten. I don't.\"" },
    { choice: [
      { text: "\"What's on this week?\"", steps: [
        ME("\"What's on this week?\""),
        { when: UPM("inya"), say: "inya", text: (s) => "\"" + CAP(UP(s, "inya").t) + ". And ranked every day. That's the bit that counts.\"" },
        { when: (s) => !UP(s, "inya"), say: "inya", text: "\"Ranked. Every day. Thursdays on the Terraces. That's the bit that counts.\"" } ] },
      { text: "\"About our game. Can it wait till next week? I'm busy.\"", when: INYA_OWED, steps: [
        ME("\"About our game. Can it wait till next week? I'm busy.\""),
        T("inya", "\"Next week.\" She writes it down in the notebook, very small. \"That's the second date. I don't keep a third.\""),
        AFF("inya", -1, "Put off the promised game") ] },
      { text: "\"Who've you got circled this week?\"", steps: [
        ME("\"Who've you got circled this week?\""),
        T("inya", "\"A second-year with storm clouds, again. A Tower boy who sleeves his commons in gold. And you.\" Satisfied. \"Always you.\"") ] }
    ] },
    ...OUT("inya", "week2"),
    ...POOL("inya", P_INYA),
    { end: true },
    { label: "pre" },
    T("inya", "\"The sheet goes up at quarter to eight. I've got a pencil. Whoever gets there first draws the arrows, and I'm always first.\""),
    { time: 2 }
  ]
});

// Am Morgen nach Fionas Truth or Dare (42-truth-or-dare.js): Inya über den Abend, je nachdem, was zwischen ihr und Rowan war
//   (Kräftemessen, Kakaoschuld, dunkles Wasser, Kuss, ausgefragt). Vorlauf zu inya_e1 „Loser buys cocoa“ am Bonfire Mixer.
scene("talk_inya_tod", {
  steps: [
    ...IN("inya", "tod"),
    T("inya", "\"Thirty-one breeds. Off a log. In the dark.\" She says it the way other people say a score. \"Marit says she's stealing the delivery. She can't. It's mine.\""),
    { choice: [
      { text: "\"You could've done all fifty-two.\"", steps: [
        ME("\"You could've done all fifty-two.\""),
        T("inya", "\"Obviously.\" Instantly. \"But you stop when you've won. Going on after that's just showing off.\" A pause. \"…I'd have done all fifty-two if anybody had said *recite*.\"") ] },
      { text: "\"Which one's your favorite?\"", steps: [
        ME("\"Which one's your favorite?\""),
        { when: (s) => !KNOWS(s, "inya_x_colonel"), ...T("inya", "\"Flemish Giant. Fifteen pounds and he thinks he's a lap cat.\" She looks at you suspiciously, then decides you meant it. \"Mine's called Colonel. He sits on my feet when I study.\"") },
        { when: (s) => KNOWS(s, "inya_x_colonel"), ...T("inya", "\"Flemish Giant.\" She looks at you suspiciously. \"You know which one. You've met his name.\" She waits.") },
        { when: (s) => KNOWS(s, "inya_x_colonel"), ...ME("\"Colonel.\"") },
        { when: (s) => KNOWS(s, "inya_x_colonel"), ...T("inya", "\"Correct.\" Her chin goes up, as if he had won something.") },
        LEARN("inya_x_colonel"),
        AFF("inya", 1, "Asked about the rabbits") ] }
    ] },
    { when: (s) => !!s.flags["inya_cocoa_owed"], say: "inya", alias: AL("inya"), text: "\"You owe me a cocoa. Large. I haven't forgotten. I don't forget debts.\"" },
    Object.assign(LEARN("inya_x_pays_debts"), { when: (s) => !!s.flags["inya_cocoa_owed"] }),
    { when: (s) => !!s.flags["tod_inya_draw"] && !s.flags["tod_inya_tomorrow"], say: "inya", alias: AL("inya"), text: "\"Two cocoas. Mine first. I already decided I'm buying first, so I win the buying.\"" },
    { when: (s) => !!s.flags["tod_inya_tomorrow"], say: "inya", alias: AL("inya"), text: "\"It's tomorrow.\" She holds up the notebook, open at the front, where one line has today's date. \"I wrote it down. You said tomorrow.\"" },
    { when: (s) => !!s.flags["tod_inya_tomorrow"], choice: [
      { text: "\"I know. Somewhere without eleven people watching?\"", steps: [
        ME("\"I know. Somewhere without eleven people watching?\""),
        T("inya", "\"Obviously.\" Her ears go scarlet, but her chin stays up. \"Not now. I've got a ranked game in ten minutes. I'll find you. Today. Don't go anywhere stupid.\""),
        AFF("inya", 2, "Remembered tomorrow") ] },
      { text: "\"I meant it. I just want to do it properly.\"", steps: [
        ME("\"I meant it. I just want to do it properly.\""),
        T("inya", "\"Properly.\" She tries the word like a new card. \"Fine. Properly. I'll know if you're stalling.\""),
        AFF("inya", 1, "Wants it done properly") ] }
    ] },
    { when: (s) => !!s.flags["tod_inya_sea"], say: "inya", alias: AL("inya"), text: "\"About the water.\" Very quick, eyes on her deck box. \"Rule one still counts. It counts in daylight too.\"" },
    { when: (s) => !!s.flags["tod_inya_sea"], choice: [
      { text: "\"Rule one. Always.\"", steps: [
        ME("\"Rule one. Always.\""),
        T("inya", "\"Good.\" She lets out a breath she would deny. \"You crouched down. You didn't have to crouch down.\""),
        AFF("inya", 2, "Kept the water to himself") ] },
      { text: "\"You did it anyway. That's the part I'll remember.\"", steps: [
        ME("\"You did it anyway. That's the part I'll remember.\""),
        T("inya", "\"Don't be nice about it.\" A pause. \"…I'll cry, and I don't have time.\""),
        LEARN("inya_x_dont_be_nice"),
        AFF("inya", 1, "Remembered I did it") ] }
    ] },
    { when: (s) => !!s.flags["tod_kissed_inya"] && !s.flags["tod_inya_tomorrow"], say: "inya", alias: AL("inya"), text: "\"And the other thing.\" Bright red, entirely businesslike. \"It counted. I checked. I'm not taking questions.\"" },
    { when: (s) => !!s.flags["tod_named_inya"] && !s.flags["tod_kissed_inya"], say: "inya", alias: AL("inya"), text: "\"You said my name. At the fire. In a truth round.\" Narrowly. \"I've been trying to work out the bluff all night. There isn't one. That's very annoying.\"" },
    { when: (s) => !!s.flags["tod_inya_threw"], say: "inya", alias: AL("inya"), text: "\"I played Sammy again this morning. Properly. Seven–nil.\" Grim satisfaction. \"Your dare is avenged. Don't ever do that to me again.\"" },
    Object.assign(AFF("inya", 1, "Let me take the rematch"), { when: (s) => !!s.flags["tod_inya_threw"] }),
    { when: (s) => !!s.flags["tod_pried_inya"], say: "inya", alias: AL("inya"), text: "\"Last night was one truth.\" Flat, not looking at you. \"You asked for two. Don't do that in daylight.\"" },
    { when: (s) => !!s.flags["tod_inya_final"], say: "inya", alias: AL("inya"), text: "\"You said you'd least want me in a final.\" She looks almost shy about it, which on her looks like a glare. \"I wrote that down too. In the front.\"" },
    { when: UPK(), say: "inya", alias: AL("inya"), text: (s) => "\"And " + UP(s).t + ". So stop standing there. Shuffle or go.\"" },
    ...OUT("inya", "tod"),
    ...POOL("inya", P_INYA)
  ]
});

// ════════ LIVVIE (Bungalow 3) ════════
const P_LIVVIE = [
  // Livvies Rota für Commodore (Quest „Under the Bunk“, 71-q-inya.js)
  { when: (s) => !!(STORY.quest && STORY.quest.done(s, "inya")), t: "\"Quick thing. The rota behind Mama's. Somebody swapped Wednesday and Thursday in pencil and didn't initial it.\" A small sideways look. \"I've initialed it for them.\"" },
  { when: UPK(), t: (s) => "\"Quick thing — " + UP(s).t + ".\" Eyes down. \"I'm only telling you because telling's free.\"" },
  { when: (s) => s.minutes >= 420 && s.minutes < 660, t: "\"Job board's open eight till eleven. The good slips go in the first ten minutes. After that it's glass-washing.\"" },
  { when: (s) => s.day < 20, t: "\"A rank's worth nothing on its own. A rank with the Freshman Cup on the end of it is worth four hundred SC. I've done the sums.\"" },
  { when: AFTN, t: "\"It's warm. Warm's free.\" A pause. \"I'm enjoying it while it's free.\"" },
  { when: MET_("tomi"), t: "\"Tomi's binder pays a coin a dozen for commons. That's under. Don't tell him I told you. Do tell him.\"" },
  { when: (s) => s.minutes >= 1200 && s.minutes < 1290, t: "\"I'm on Mama's sink from eight. She pays in leftovers. Best rate on the island.\"" },
  { when: (s) => !!s.flags["met_inya"] && s.minutes >= 840 && s.minutes < 1080, t: "\"Inya's usually at the arcade in town in the afternoons. If you need her, follow the swearing at the cabinet.\"" },
  "\"Somebody sold a prismatic on the Terraces for less than a sleeve costs.\" Very quietly. \"I nearly cried. Professionally.\"",
  "\"Quick thing — anything want carrying, sorting, mending, counting? No? Ask me again tomorrow. The answer's the same and I'm cheaper in the mornings.\"",
  { when: (s) => s.day >= 3, t: "\"Ed and Viktor had a row on the steps about whose turn it was in the hammock. I settled it. A coin each. Ed paid in buttons. I've accepted the buttons.\"" },
  { when: (s) => s.day >= 4 && !!s.flags["met_tomi"], t: "\"Tomi wants me on his Friday book as referee. Neutral party, a coin a dispute.\" Flat. \"I said a coin and a half. He said that was robbery. I said that was the half.\"" }
];
scene("talk_livvie_post_placement", {
  steps: [
    ...IN("livvie", "post_placement"),
    { text: "Livvie stands at the window of the Job Board, nose an inch from the glass, copying the slips pinned up inside onto the back of a receipt." },
    T("livvie", "\"It's shut till tomorrow. The slips aren't. Kitchen shift, card-shop counter, glass-washing in town.\" She writes. \"First one in at eight gets the good ones.\""),
    LEARN("livvie_1"),
    T("livvie", (s) => { const g = PL_GAME(s, "livvie", 2), o = g && g.opp === "trixie" ? "Trixie" : "Hedda";
      const r3 = PL_GAME(s, "livvie", 3), z = r3 && r3.opp === "fiona" ? "Fiona Blackwood, who said 'how fitting', which I'm still pricing" : "Tobias Crowe, who took my best card off the top of my deck and said 'cheers'";
      return "\"One and two. Gideon first. He said 'thank you' as if I'd brought him a coffee. Then " + o + ", and I said sorry after, and that made it worse.\" Flat. \"Then " + z + ".\""; }),
    LEARN("livvie_x_placement"),
    T("livvie", (s) => "\"You came out at " + PLACEMENT(s).rec + ". I've got it in pencil. I've got everybody in pencil.\""),
    TELL("livvie", "rowan_x_placement_record"),
    { when: (s) => !!s.flags["livvie_fed"], say: "livvie", text: "\"And I owe you for the boat. In information.\" She does not look up. \"So: the card shop in town pays two people to sort bulk on Saturdays, and nobody's taken it yet. That's us square.\"" },
    T("livvie", "\"I'm in bungalow three with Inya and Rana. Inya's loud, Rana's not, and I'm the one who'll be blamed for both.\""),
    LEARN("livvie_x_dorm", "inya_x_dorm", "rana_x_dorm"),
    { choice: [
      { text: "\"Anything on there for two?\"", steps: [
        ME("\"Anything on there for two?\""),
        T("livvie", "\"Quick thing — the card shop wants two for bulk sorting on Saturdays. I'll split it fair.\" She is already writing your name, in pencil."),
        LEARN("livvie_habit"),
        AFF("livvie", 1, "Asked to share the work"),
        T("livvie", "\"Fair means I show you the sums. Every time. If somebody won't show you the sums, they're not splitting it, they're keeping it.\""),
        LEARN("livvie_like_7") ] },
      { text: "\"What's it all for?\"", steps: [
        ME("\"What's it all for?\""),
        { when: (s) => !KNOWS(s, "livvie_2"), say: "livvie", text: "\"Next year.\" To the receipt, not to you. \"I'm here on one year. The other three I buy.\"" },
        { when: (s) => KNOWS(s, "livvie_2"), say: "livvie", text: "\"Next year. You know that one.\" To the receipt, not to you. \"It's still the only number that matters.\"" },
        LEARN("livvie_2"),
        NOTE("livvie", "Is here on a one-year scholarship and has to find next year's tuition herself."),
        { choice: [
          { text: "\"That's a lot of shifts.\"", steps: [
            ME("\"That's a lot of shifts.\""),
            T("livvie", "\"Two hundred and eleven, at island rates. Less if the Freshman Cup goes well. It won't. But it's in the column.\"") ] },
          { text: "\"Can I help?\"", steps: [
            ME("\"Can I help?\""),
            T("livvie", "\"You can not tell anybody.\" Quick and quiet. \"That's the help. That's worth more than a shift.\""),
            AFF("livvie", 1, "Offered, didn't push") ] }
        ] } ] },
      { text: "\"You should rest. It's your first day.\"", steps: [
        ME("\"You should rest. It's your first day.\""),
        T("livvie", "\"Rest's a shift nobody pays.\" The pencil is still going. \"People who tell you to rest usually have somebody paying for theirs.\""),
        { text: "There is a small sideways look. This one isn't a joke." },
        LEARN("livvie_dislike_2"),
        AFF("livvie", -1, "Told her to rest") ] },
      { text: "\"Do you ever stop?\"", steps: [
        ME("\"Do you ever stop?\""),
        T("livvie", "\"When it's dark. Then I do the sums.\" She waits a second, to see if it landed."),
        T("livvie", "\"If you've got commons you'll never play, Tomi's binder takes them. A coin a dozen. They're worth a coin for nine. Check his sums.\""),
        LEARN("livvie_3") ] }
    ] },
    T("livvie", "\"Supper's at six. I'm going at quarter to. Early is when they need hands.\""),
    ...OUT("livvie", "post_placement"),
    T("livvie", "\"Still shut,\" she says, still copying.")
  ]
});

scene("talk_livvie_evening1", {
  steps: [
    ...IN("livvie", "evening1"),
    { when: (s) => !SUPPED(s), jump: "before" },
    { text: "Livvie sits on the step of Mama's kitchen with a tea towel over her shoulder and a stack of dry plates beside her." },
    T("livvie", "\"Mama let me dry. Two plates a minute. She pays in leftovers, which is the best rate on the island.\""),
    LEARN("livvie_x_dries_for_mama"),
    { text: "Through the door Mama's voice carries, not quietly: \"Four plates, and still a coat hanger with a clipboard. Next week I want to see cheeks on that one.\"" },
    { text: "Livvie dries a plate. Then she dries the same plate again." },
    T("livvie", "\"Don't make it a thing.\""),
    { when: (s) => !!s.flags["supper_with_inya"], say: "livvie", text: "\"And you got my plantain. Don't read anything into it. It was surplus.\" It was not surplus. \"It was a transaction.\"" },
    { choice: [
      { text: "Pick up a tea towel and help.", steps: [
        { text: "You take the next plate off the rack. For ten minutes there is nothing but the clink of plates and Mama's radio through the door." },
        T("livvie", "\"Four a minute.\" Not quite approving; close. \"Mama will want to pay us both. I'll negotiate.\""),
        AFF("livvie", 1, "Helped dry"),
        { time: 10 } ] },
      { text: "\"Four helpings? Had you not eaten all day?\"", steps: [
        ME("\"Four helpings? Had you not eaten all day?\""),
        T("livvie", "\"I said don't make it a thing.\" Very flat. She dries a plate that is already dry. \"That was a thing.\""),
        AFF("livvie", -1, "Made a thing of the helpings") ] },
      { text: "\"How's bungalow three?\"", steps: [
        ME("\"How's bungalow three?\""),
        T("livvie", "\"Inya wants the radio on. Rana wants silence and no witnesses. I want eight hours.\" She stacks a plate. \"I like quiet. Quiet's free. I'm not going to get any.\""),
        LEARN("livvie_like_8") ] },
      { text: "\"Good night, Livvie.\"", steps: [
        ME("\"Good night, Livvie.\""),
        T("livvie", "\"Night.\" A pause. \"If you've got anything that wants mending, leave it on our step. Thread's cheap. Shirts aren't.\""),
        LEARN("livvie_5") ] }
    ] },
    T("livvie", "\"Job board opens at eight. I'll be there at ten to.\""),
    { jump: "out" },
    { label: "before" },
    T("livvie", "\"Supper's at six. I'm early. Early is when they need hands.\""),
    { label: "out" },
    ...OUT("livvie", "evening1", 4),
    T("livvie", "\"Two a minute,\" she says, not looking up.")
  ]
});

scene("talk_livvie_day2", {
  steps: [
    ...IN("livvie", "day2"),
    { when: (s) => s.minutes < 465, jump: "pre" },
    T("livvie", "\"The board says what my pencil said. To the place.\" Pleased, in a flat way. \"I could do that board's job. I'd want paying.\""),
    LEARN("livvie_x_predicted_board"),
    T("livvie", (s) => (s.minutes < 480 ? "\"Job board opens at eight, and I've read it through the glass." : "\"Job board's open.") + " I'm on the kitchen shift, the card shop, and a thing at the boathouse that might be rope.\""),
    LEARN("livvie_1"),
    { choice: [
      { text: "\"Did you eat?\"", steps: [
        ME("\"Did you eat?\""),
        T("livvie", "\"I've eaten.\" Two words; the pencil does not stop. \"Quick thing — Mama's short of hands at five. Want half of it?\""), LEARN("livvie_7", "livvie_11") ] },
      { text: "\"Save me a slip?\"", steps: [
        ME("\"Save me a slip?\""),
        T("livvie", "\"Fourteen percent.\" A pause just long enough. \"That was a joke. Ten.\""),
        AFF("livvie", 1, "Asked for work") ] },
      { text: "Lean over her shoulder to read the pencil columns.", steps: [
        { text: "You lean in to see how her pencil ranks compare with the board. The receipt folds shut under her hand before you can read a line." },
        T("livvie", "\"That's mine.\" Quiet and quick. \"You see the sums of anything we split. That isn't something we split.\""),
        LEARN("livvie_dislike_5"),
        AFF("livvie", -2, "Read over her shoulder") ] },
      { text: "\"What's on today?\"", steps: [
        ME("\"What's on today?\""),
        { when: UPK(), say: "livvie", text: (s) => "\"" + CAP(UP(s).t) + ".\" Eyes down. \"Then the job board shuts at eleven, so I'll be leaving early.\"" },
        { when: (s) => !UP(s), say: "livvie", text: "\"Orientation, tours, talking. Then ranked, if you've the nerve.\" A sideways look. \"I've the nerve. I haven't the time.\"" } ] }
    ] },
    ...OUT("livvie", "day2"),
    ...POOL("livvie", P_LIVVIE),
    { end: true },
    { label: "pre" },
    T("livvie", "\"The board goes at quarter to eight. I've got it in pencil already.\" She taps the receipt. \"I'll tell you after if I was right. I'll be right.\""),
    { time: 2 }
  ]
});

// Ortsfassungen (99-talk-route.js): die Grundfassung oben spielt am Board auf dem Quad; an jedem anderen Ort des Tages ein eigenes Gespräch
STORY.talkHome.livvie_day2 = ["quad"];
scene("talk_livvie_day2@job_board", {
  steps: [
    ...HERE("livvie", "day2@job_board",
      "At the Job Board Livvie stands closest to the slips, clipboard flat against the glass, copying hours and rates in tiny pencil before anybody else has finished reading the headings.",
      "At the Job Board a thin, pale girl with a clipboard stands closest to the slips, copying hours and rates in tiny pencil before anybody else has finished reading the headings."),
    T("livvie", "\"The good slips go in the first ten minutes after it opens. I like to be minute one. Minute zero, if they'd let me.\""),
    T("livvie", "\"Walking a professor's dog. Five an hour, and the dog's old, so it's slow work.\" A small sideways look. \"Slow work is the best-paid work there is.\""),
    { choice: [
      { text: "\"Do you really need that many jobs? You'll wear yourself out.\"", steps: [
        ME("\"Do you really need that many jobs? You'll wear yourself out.\""),
        T("livvie", "\"I'll be worn out and paid. The other way round is worse. I've tried it.\""),
        AFF("livvie", -1, "Worried she was taking on too much") ] },
      { text: "Plant yourself in the doorway so the crowd reads slower.", steps: [
        { text: "You plant yourself in the doorway. Two Tower boys stop, look at you, and go and read the timetable on the wall instead. Livvie writes faster." },
        T("livvie", "\"Thank you.\" Quick. \"That was worth about six SC. I'll owe you in kind.\""),
        AFF("livvie", 2, "Held the doorway while she copied slips"),
        NOTE("livvie", "Is at the Job Board the minute it opens, copying hours and rates onto her clipboard before anybody else.") ] },
      { text: "\"Anything on there for me?\"", steps: [
        ME("\"Anything on there for me?\""),
        T("livvie", "She runs the pencil down her list without looking up. \"Glass-washing at the Mess. Three an hour.\" A pause. \"I'm only telling you because I'm not taking it.\"") ] }
    ] },
    ...OUT("livvie", "day2@job_board"),
    T("livvie", "\"Minute nine.\" She taps her watch. \"Bell's at ten to. I'll be in my seat at eleven to.\""),
    { time: 1 }
  ]
});
scene("talk_livvie_day2@cafeteria", {
  steps: [
    ...HERE("livvie", "day2@cafeteria",
      "At the bungalow end of the Mess Livvie has her clipboard propped against the water jug and is noting down what the table ate, item by item, in very small figures.",
      "At the gray end of the Mess a thin, pale girl has her clipboard propped against the water jug and is noting down what the table ate, item by item, in very small figures."),
    T("livvie", "\"Fish, rice, pudding. Somebody took three puddings. It wasn't me. I took two. Two is reasonable. Three is a statement.\""),
    T("livvie", "\"The two at the end are arguing about whose the third pudding was. I've offered to settle it. A coin each.\" Eyes down. \"Nobody's paid yet. They're still enjoying the argument.\""),
    LEARN("livvie_12"),
    { choice: [
      { text: "\"Who took three puddings?\"", steps: [
        ME("\"Who took three puddings?\""),
        T("livvie", "\"Can't say. Client confidentiality.\" A pause just long enough. \"Gray collar. Hat. Climbs things.\"") ] },
      { text: "Slide your untouched pudding across to her.", steps: [
        { text: "She looks at the pudding. Then at you. Then she takes it." },
        T("livvie", "\"Thank you.\" She writes something down first. \"That's two and a half. Still reasonable.\""),
        LEARN("livvie_like_2"),
        AFF("livvie", 2, "Gave her my pudding"),
        NOTE("livvie", "Takes what is offered, plainly, and says thank you. Writes it down anyway: not as a debt.") ] },
      { text: "\"You don't have to count everything, you know. It's free today.\"", steps: [
        ME("\"You don't have to count everything, you know. It's free today.\""),
        T("livvie", "\"Free is when somebody else does the counting. I'd rather know.\""),
        { text: "She writes something down and does not show you what." },
        AFF("livvie", -1, "Told her to stop counting") ] }
    ] },
    ...OUT("livvie", "day2@cafeteria"),
    T("livvie", "\"Two puddings. Still reasonable.\""),
    { time: 1 }
  ]
});
scene("talk_livvie_day2@gym", {
  steps: [
    ...HERE("livvie", "day2@gym",
      "In the shade by the gym Livvie sits on the step with her clipboard on her knees, crossing out a line at the top of a page with a single, satisfied stroke.",
      "In the shade by the gym a thin, pale girl sits on the step with a clipboard on her knees, crossing out a line at the top of a page with a single, satisfied stroke."),
    T("livvie", "\"Infirmary. Nothing. It's in the fees.\" She says it the way other people say grace. \"I've had a line on this page since the ferry: DOCTOR — HOW MUCH. I've crossed it out.\""),
    T("livvie", "\"Best thing anybody's said on the whole tour.\" A pause. \"The pool's nice as well. The pool's free.\""),
    { choice: [
      { text: "\"Good. One less thing to carry.\"", steps: [
        ME("\"Good. One less thing to carry.\""),
        T("livvie", "\"One less thing.\" She looks at the crossed-out line a little longer than she needs to. \"Yes. That's what it feels like.\""),
        AFF("livvie", 2, "Understood the crossed-out line"),
        NOTE("livvie", "Crossed DOCTOR — HOW MUCH off her list on the orientation tour: the infirmary is in the fees.") ] },
      { text: "\"Were you really that worried about a doctor?\"", steps: [
        ME("\"Were you really that worried about a doctor?\""),
        T("livvie", "\"No.\" Too quick. Then, flatter: \"I was budgeting. It's different.\""),
        { text: "She turns the page over, so the crossed-out line is underneath." },
        AFF("livvie", -1, "Asked if she'd been worried") ] },
      { text: "\"What else is on the page?\"", steps: [
        ME("\"What else is on the page?\""),
        T("livvie", "\"Laundry, free. Library, free. Sunscreen. Not free. The nurse says it's essential. Essential things are never free. That's how you know.\"") ] }
    ] },
    ...OUT("livvie", "day2@gym"),
    T("livvie", "\"Greenhouse at twenty to. Also free. I asked.\""),
    { time: 1 }
  ]
});
scene("talk_livvie_day2@commons_beach", {
  steps: [
    ...HERE("livvie", "day2@commons_beach",
      "On the steps of bungalow three Livvie has a shoebox of cards open on her knees and is dealing commons into piles on the step, one pile per price, her lips moving.",
      "On the steps of bungalow three a thin, pale girl in a mended cardigan has a shoebox of cards on her knees and is dealing commons into piles on the step, one pile per price."),
    T("livvie", "\"Commons. A hundred and twelve of them.\" Eyes down. \"Most people throw these away. Most people are wrong by about a coin a dozen.\""),
    T("livvie", "\"Supper at six, Mama's sink at eight. Until then, piles.\""),
    { choice: [
      { text: "\"I've got a stack of commons I was going to throw out. Want them?\"", steps: [
        ME("\"I've got a stack of commons I was going to throw out. Want them?\""),
        { text: "She goes very still." },
        T("livvie", "\"You were going to throw them OUT.\" A long breath. \"Yes. I want them. Please never say that sentence near me again.\""),
        AFF("livvie", -1, "Nearly threw away commons") ] },
      { text: "Sit down and sort the Creature pile for her.", steps: [
        { text: "You take the Creatures. She checks your first ten, moves one, and then stops checking, which from her is a medal." },
        T("livvie", "\"You've got an eye. Don't tell anybody. They'll want you to sort theirs for free.\""),
        AFF("livvie", 2, "Sorted her commons with her"),
        NOTE("livvie", "Sorts commons by price on the steps of bungalow three; says most people undervalue them by about a coin a dozen.") ] },
      { text: "\"What's the most a common can be worth?\"", steps: [
        ME("\"What's the most a common can be worth?\""),
        T("livvie", "\"To the right person at the right time, a sleeve. To the wrong person, nothing. My job is finding the right person.\"") ] }
    ] },
    ...OUT("livvie", "day2@commons_beach"),
    T("livvie", "\"Pile four. Don't sit on pile four.\""),
    { time: 1 }
  ]
});
scene("talk_livvie_day2@commons_kitchen", {
  steps: [
    ...HERE("livvie", "day2@commons_kitchen",
      "In Mama's kitchen in bungalow one Livvie stands at the big sink with her sleeves pushed up and her cardigan on the back of the door, washing the supper plates faster than anybody could dry them.",
      "In Mama's kitchen in bungalow one a thin, pale girl stands at the big sink with her sleeves pushed up, washing the supper plates faster than anybody could dry them."),
    T("livvie", "\"Mama pays in leftovers.\" Eyes on the water. \"Tonight it's the end of the stew and half a loaf. That's two lunches.\""),
    T("livvie", "\"Thirty plates, thirty bowls, and one pot the size of a bath.\" A small sideways look. \"The pot's the job. The plates are the interview.\""),
    { choice: [
      { text: "Pick up a towel and start drying.", steps: [
        { text: "You dry. She washes. After ten plates she slows down by about a plate a minute, so that you can keep up, and says nothing about it." },
        T("livvie", "\"You're not getting a cut,\" she says at last. \"You're getting company. It's worth less. It's still worth something.\""),
        AFF("livvie", 2, "Dried the plates with her"),
        NOTE("livvie", "Washes up Mama's supper plates in the Commons kitchen in the evenings, paid in leftovers.") ] },
      { text: "\"How's the stew?\"", steps: [
        ME("\"How's the stew?\""),
        T("livvie", "\"Better tomorrow. Stew always is.\" A pause just long enough. \"So am I. I'm a lot like stew.\"") ] },
      { text: "\"Shouldn't Mama pay you properly? In money, I mean.\"", steps: [
        ME("\"Shouldn't Mama pay you properly? In money, I mean.\""),
        T("livvie", "\"She does pay me properly.\" Quiet and quick. \"Stew is money I don't have to spend.\" She turns back to the sink. \"Don't go asking her for me. Please.\""),
        AFF("livvie", -1, "Wanted Mama to pay her in money") ] }
    ] },
    ...OUT("livvie", "day2@commons_kitchen"),
    T("livvie", "\"Pot next.\" She eyes it. \"It's looking at me. I'm looking back.\""),
    { time: 1 }
  ]
});

scene("talk_livvie_classes", {
  steps: [
    ...IN("livvie", "classes"),
    { when: (s) => s.day === 3 && s.minutes < 540, jump: "pre" },
    // Card Design (56-arc1-closed.js, umb_design_class) findet erst an Tag 5 statt: an Tag 3 nur Practicum und Vorfreude, ohne die Karte
    { when: (s) => s.day === 3, ...T("livvie", "\"Table Practicum. Coach Delgado said my shuffle was 'economical'. I think it was a compliment. I'm booking it as one.\"") },
    { when: (s) => s.day === 3, ...T("livvie", "\"Card Design's on Friday. Bring paper, it says.\" Flat. \"I've got receipts.\"") },
    { when: (s) => s.day === 3, jump: "ask" },
    T("livvie", "\"Card Design. We had to make a card in twenty minutes. I did mine on a receipt.\" She unfolds it: a crystal that slips itself into the other player's hand, and costs them two cards when they play it. \"It looks like a present. It's a bill.\""),
    LEARN("livvie_4"),
    T("livvie", "\"The teacher said the template was wrong and the idea was right. I'll take that rate. Templates are cheap.\""),
    { label: "ask" },
    { choice: [
      { text: "\"That's really good.\"", when: (s) => s.day !== 3, steps: [
        ME("\"That's really good.\""),
        T("livvie", "\"…Is it?\""),
        { text: "She folds the receipt very carefully and puts it in the cardigan pocket over her heart." },
        LEARN("livvie_like_4"),
        AFF("livvie", 2, "Praised her design"),
        NOTE("livvie", "Designs cards on the backs of old receipts, and they are startlingly good.") ] },
      { text: "\"Can I have it?\"", when: (s) => s.day !== 3, steps: [
        ME("\"Can I have it?\""),
        T("livvie", "\"Twelve SC.\" You point out that it is a receipt. \"Ten.\"") ] },
      { text: "\"Club Fair this afternoon.\"", when: (s) => s.day === 3, steps: [
        ME("\"Club Fair this afternoon.\""),
        T("livvie", "\"Half past two. I'm signing anything that pays and one thing that doesn't, so nobody can say I didn't.\"") ] },
      { text: "\"Bonfire tonight.\"", when: (s) => s.day === 5, steps: [
        ME("\"Bonfire tonight.\""),
        T("livvie", "\"Wood at six. Mama's short of hands for the grill. It pays in skewers.\" A pause. \"The burnt ones. Which are the best ones.\"") ] },
      { text: "\"How are the shifts going?\"", steps: [
        ME("\"How are the shifts going?\""),
        T("livvie", "\"Kitchen, card shop, one at the boathouse that was rope after all.\" Quietly pleased. \"Rope pays.\"") ] }
    ] },
    ...OUT("livvie", "classes"),
    ...POOL("livvie", P_LIVVIE),
    { end: true },
    { label: "pre" },
    T("livvie", "\"First bell's twenty to nine. I've done the job board already. It opens at eight; the good slips go by five past.\""),
    { time: 2 }
  ]
});

scene("talk_livvie_club_fair", {
  steps: [
    ...IN("livvie", "club_fair"),
    { when: AT_FAIR, text: "Livvie is going round the fair stall by stall with her clipboard, signing the same neat name on sheet after sheet." },
    T("livvie", "\"Five things. Theater crew, it's paid. Event crew, paid. The Top Deck wants a runner, paid. Gardening club.\" A pause. \"That one isn't paid. Hedda asked.\""),
    LEARN("livvie_x_clubs"),
    FEEL("livvie", "hedda", 1, "Asked her nicely to join, for nothing"),
    T("livvie", "\"And chess. They have free tea.\" Dry. \"Free tea is paid.\""),
    { choice: [
      { text: "\"When do you sleep?\"", steps: [
        ME("\"When do you sleep?\""),
        T("livvie", "\"Thursdays.\" The small sideways look.") ] },
      { text: "\"Five clubs? You'll fall over by Friday.\"", steps: [
        ME("\"Five clubs? You'll fall over by Friday.\""),
        T("livvie", "\"I won't.\" Flat, to the clipboard. \"People have been waiting for me to fall over since I was twelve. I'm still up.\""),
        LEARN("livvie_dislike_6"),
        AFF("livvie", -1, "Said she'd fall over") ] },
      { text: "\"Why gardening, then?\"", steps: [
        ME("\"Why gardening, then?\""),
        T("livvie", "\"Because she asked nicely.\" A shrug that is not quite a shrug. \"Nobody asks me nicely for nothing. I wanted to see what it was like.\""),
        AFF("livvie", 1, "Asked why") ] },
      { text: "\"Anything paid at the bonfire?\"", when: (s) => s.day <= 4, steps: [
        ME("\"Anything paid at the bonfire?\""),
        T("livvie", "\"Mama needs grill hands from six on Friday. Skewers, not coins.\" A pause. \"Skewers are wages you can eat.\"") ] }
    ] },
    ...OUT("livvie", "club_fair"),
    ...POOL("livvie", P_LIVVIE)
  ]
});

// Danny: nach der Muschelrunde am Feuer kennt Rowan den Namen schon (52-bonfire.js, bf_round)
const LV_DANNY = () => [
        T("livvie", (s) => (s.flags["bf_round_done"] ? "\"You remembered his name.\" She looks at you properly for a second. \"He's busy." : "\"Danny. Nine.") + " He draws my cards and posts them to me. They're pinned over my bed.\" A very small pause. \"He charges me postage.\""),
        { choice: [
          { text: "\"He sounds like a good businessman.\"", steps: [
            ME("\"He sounds like a good businessman.\""),
            T("livvie", "\"He's better than me.\" Eyes down, pleased. \"He's nine.\"") ] },
          { text: "\"Send him something back. I'll chip in for the postage.\"", steps: [
            ME("\"Send him something back. I'll chip in for the postage.\""),
            T("livvie", "\"…Would you?\" She does not pretend to think about it. \"Then yes. Thank you. He's never had a parcel. A proper one, with string.\""),
            { text: "She looks at her one paper plate for a while, as if it had said something kind." },
            LEARN("livvie_like_2"),
            AFF("livvie", 2, "Offered to pay my postage"),
            { flag: "livvie_danny_parcel" } ] }
        ] },
        LEARN("livvie_6"),
        NOTE("livvie", "Has a little brother, Danny, nine, who draws her cards and sends them; they are pinned over her bed.")
];
scene("talk_livvie_bonfire", {
  steps: [
    ...IN("livvie", "bonfire"),
    { when: AT_FIRE, text: "Livvie sits on the end of a log with one paper plate she is making last." },
    { when: AT_FIRE, say: "livvie", text: "\"The talking shell's at nine. One true story, Mama says, and nobody interrupts. I'm going to say something dry, so they laugh.\" A beat. \"That's a true story too, in a way.\"" },
    { when: (s) => !AT_FIRE(s) && !!s.flags["bf_round_done"], say: "livvie", text: "\"You heard mine, at the fire. The drawings, a coin each.\" Flat. \"People laughed. I've written and told him. He'll want to know why nobody bought one.\"" },
    { when: (s) => !AT_FIRE(s) && !s.flags["bf_round_done"], say: "livvie", text: "\"At the bonfire I had the talking shell. One true story. I told them about my brother pricing his drawings at a coin each and selling out on our street.\" Flat. \"They laughed. It's true, though.\"" },
    Object.assign(LEARN("livvie_x_shell_story"), { when: (s) => !AT_FIRE(s) }),
    { choice: [
      { text: "\"How's Danny?\"", when: (s) => !!s.flags["bf_round_done"], steps: [ME("\"How's Danny?\""), ...LV_DANNY()] },
      { text: "\"You've got a brother?\"", when: (s) => !s.flags["bf_round_done"], steps: [ME("\"You've got a brother?\""), ...LV_DANNY()] },
      { text: "\"Did you eat anything?\"", steps: [
        ME("\"Did you eat anything?\""),
        T("livvie", "\"Rafa made too much.\" She says it like a fact she is grateful nobody can dispute. \"He always makes too much. It would be rude not to.\""), LEARN("livvie_like_3", "rafa_1") ] },
      { text: "\"Going to town?\"", steps: [
        ME("\"Going to town?\""),
        T("livvie", (s) => "\"" + (s.day === 5 ? "Tomorrow" : "Today") + ". The nine o'clock cart. I've got a hard case with one card in it, and a price in my head. Don't ask me the price.\""),
        LEARN("livvie_x_sells_rare") ] }
    ] },
    ...OUT("livvie", "bonfire"),
    ...POOL("livvie", P_LIVVIE)
  ]
});

scene("talk_livvie_town", {
  steps: [
    ...IN("livvie", "town"),
    { when: MARKET, jump: "market" },
    { when: ALL(TOWNDAY, (s) => s.minutes < 840, (s) => !s.flags["livvie_town_rare"]), jump: "shop" },
    { when: (s) => !!s.flags["livvie_town_rare"], say: "livvie", text: "\"Seventeen. Three over his first price.\" She allows herself one small, flat smile. \"Next year is seventeen coins closer.\"" },
    Object.assign(LEARN("livvie_x_sells_rare"), { when: (s) => !!s.flags["livvie_town_rare"] }),
    { when: (s) => !s.flags["livvie_town_rare"], say: "livvie", text: "\"I sold my one rare at the Sleeve and Binder. Sixteen. It was worth nineteen.\" She does not dwell. \"He knew I'd walk. I nearly did.\"" },
    Object.assign(LEARN("livvie_x_sells_rare"), { when: (s) => !s.flags["livvie_town_rare"] }),
    { when: (s) => s.day === 6 && s.minutes < 1080, say: "livvie", text: "\"I've a shift at the Night Market from six. Skewers. Come and buy one, then I've sold one.\"" },
    { when: (s) => s.day === 7, say: "livvie", text: "\"Beach Day this afternoon. Mama's lent me her cool box. A coin a can. Bring one.\"" },
    { jump: "end" },
    { label: "shop" },
    { text: "At the counter of the Sleeve and Binder, Livvie has a hard case open on the glass. Inside it, one rare. The man behind the counter is allowed to look at it. Not to touch it." },
    LEARN("livvie_x_sells_rare"),
    T("livvie", "\"Fourteen, he says. It's worth nineteen. We're at sixteen, and he knows I'll walk.\""),
    { choice: [
      { text: "Stand next to her and look unimpressed.", steps: [
        { text: "You fold your arms and look at the card the way Aunt Dee looks at a stained shirt. The man looks at you, at her, and sighs." },
        { text: "\"Seventeen,\" he says." },
        T("livvie", "\"Done.\" Very fast, before he can blink. Outside, quietly: \"Thanks. That was a good face.\""),
        { flag: "livvie_town_rare" },
        AFF("livvie", 2, "Backed my price") ] },
      { text: "\"Don't sell it. You'll regret it.\"", steps: [
        ME("\"Don't sell it. You'll regret it.\""),
        { text: "The man behind the counter hears the word 'regret' and brightens like a lamp." },
        { text: "\"Fifteen,\" he says. It takes Livvie four minutes of flat, polite walking toward the door to get him back to sixteen." },
        T("livvie", "Outside, quietly: \"Never say that in front of a counter. He heard 'regret' and took a coin off me.\" A pause. \"I know you meant it nicely. Nicely cost a coin.\""),
        AFF("livvie", -2, "Undercut her price in front of the dealer") ] },
      { text: "\"Isn't that your one good card?\"", steps: [
        ME("\"Isn't that your one good card?\""),
        T("livvie", "\"It's my one good card. That's why it's for sale.\"") ] }
    ] },
    { jump: "end" },
    { label: "market" },
    { text: "At a skewer stall in the Night Market, Livvie works the grill in an apron two sizes too big." },
    T("livvie", "\"Six an hour and all the burnt ones.\""),
    { text: "The woman at the next stall leans over with a skewer that is not burnt at all. \"Eat that, love. You're thinner than the stick.\" Livvie wraps it in a napkin, puts it in her apron pocket for later, and asks the woman whether she needs anybody on Sundays." },
    LEARN("livvie_x_market_shift", "livvie_11"),
    { text: "Tomi drifts up with his ledger under his arm, orders one skewer, and spends four minutes trying to get it for a coin less, purely for the pleasure of it. She does not move a coin. He pays the full price and looks delighted." },
    { say: "tomi", text: "\"Best price on the street. She won't budge for anybody.\" He bites the skewer. \"I'm writing that down as a compliment.\"" },
    T("livvie", "\"Write it down as six an hour.\" To the grill. \"And go and stand somewhere else, you're blocking my paying customers.\""),
    LEARN("livvie_x_tomi_partner"),
    T("livvie", "\"Last cart's half past nine. I finish at nine. That's thirty minutes to walk four streets.\" Flat. \"I've timed it.\""),
    { label: "end" },
    ...OUT("livvie", "town"),
    ...POOL("livvie", P_LIVVIE)
  ]
});

scene("talk_livvie_beach", {
  steps: [
    ...IN("livvie", "beach"),
    { when: (s) => s.day === 7 && s.minutes < 840, jump: "pre" },
    { when: AT_COVE, text: "Livvie sits on Mama's cool box in the shade of the lifeguard chair, selling cold drinks at a coin a can." },
    T("livvie", "\"Mama gets the coins. I get one can in ten.\" A beat. \"I sell those as well.\""),
    LEARN("livvie_x_beach_drinks"),
    { choice: [
      { text: "Buy two. Hand her one.", when: (s) => AT_COVE(s) && (s.coins || 0) >= 2, steps: [
        { coins: -2, text: "You put down two SC and hold out the second can. She looks at it for a long moment." },
        T("livvie", "\"That's a gift.\""),
        ME("\"It's a gift.\""),
        T("livvie", "\"Thank you.\" She opens it. She drinks half of it at once, which tells you more than anything she has said."),
        LEARN("livvie_like_2"),
        AFF("livvie", 1, "Split a drink") ] },
      { text: "Hold out a coin. \"Here. Get yourself one.\"", when: (s) => AT_COVE(s) && (s.coins || 0) >= 1, steps: [
        { coins: -1, text: "You hold out a coin. She takes it at once, and says thank you, and does not buy a can with it: it goes into the tin under the clipboard, with the column." },
        T("livvie", "\"That's next year. A very small bit of it.\" Eyes down. \"Thank you. I mean it.\""),
        LEARN("livvie_like_2"),
        AFF("livvie", 1, "Gave her a coin") ] },
      { text: "\"Did you swim?\"", steps: [
        ME("\"Did you swim?\""),
        T("livvie", "\"I paddled. Paddling's free. Everything at a beach is free except the drinks. That's why I'm on the drinks.\"") ] },
      { text: "\"First weekly sheet tomorrow.\"", steps: [
        ME("\"First weekly sheet tomorrow.\""),
        T("livvie", "\"Quarter to eight. I've got everybody's week in pencil already.\" A pause. \"I'll see how wrong the sheet is.\"") ] }
    ] },
    ...OUT("livvie", "beach"),
    ...POOL("livvie", P_LIVVIE),
    { end: true },
    { label: "pre" },
    T("livvie", "\"Beach Day. I'm on Mama's cool box from two, by the lifeguard chair. A coin a can. It's very hot. That's not a sales pitch. It's a forecast.\""),
    { time: 2 }
  ]
});

scene("talk_livvie_week2", {
  steps: [
    ...IN("livvie", "week2"),
    { when: (s) => s.day === 8 && s.minutes < 465, jump: "pre" },
    T("livvie", "\"Sheet's up. I'm the same place. The same place is fine. The same place doesn't cost anything.\""),
    LEARN("livvie_x_week1_same"),
    T("livvie", "\"New slips every Monday. I've four shifts this week, and a fifth if Tomi stops underpricing me.\""),
    LEARN("livvie_1"),
    { choice: [
      { text: "\"Need a hand with one?\"", steps: [
        ME("\"Need a hand with one?\""),
        T("livvie", "\"Quick thing — Saturday sorting at the card shop. Ten thousand commons into long boxes. The split's fair, I'll show you the sums.\""),
        LEARN("livvie_habit"),
        AFF("livvie", 1, "Offered to share a shift"),
        { choice: [
          { text: "\"Keep my half. I don't really need the money.\"", steps: [
            ME("\"Keep my half. I don't really need the money.\""),
            T("livvie", "\"…You mean it.\" Not a question. The pencil stops over column D." ),
            T("livvie", "\"Then thank you.\" She writes it down, the whole half, in a different column. \"You're still carrying the heavy boxes.\""),
            LEARN("livvie_like_2"),
            AFF("livvie", 2, "Gave her my half of the shift") ] },
          { text: "\"Show me the sums, then.\"", steps: [
            ME("\"Show me the sums, then.\""),
            T("livvie", "\"Page three. Column D.\" A sideways look. \"Don't touch column E.\"") ] }
        ] } ] },
      { text: "\"How's next year coming?\"", when: (s) => KNOWS(s, "livvie_2"), steps: [
        ME("\"How's next year coming?\""),
        // O-249: während der Quest „Two Columns“ (71-q-livvie.js) leiht die Spalte für nächstes Jahr diesem Jahr; danach steht es auf dem Blatt
        { when: (s) => !(STORY.quest && STORY.quest.running(s, "livvie")), say: "livvie", text: "\"Slowly.\" Honest, for once, and quick about it. \"But it's coming. That's more than it was doing last week.\"" },
        { when: (s) => !!(STORY.quest && STORY.quest.running(s, "livvie")) && !(STORY.columns && STORY.columns.result(s)), say: "livvie",
          text: "\"Next year's lending to this year till the boat goes. Ask me after the boat. I'll have it in ink.\"" },
        { when: (s) => !!(STORY.quest && STORY.quest.running(s, "livvie")) && !!(STORY.columns && STORY.columns.result(s)), say: "livvie",
          text: (s) => STORY.columns.taken(s) > 0 ? "\"Lighter than it was.\" She doesn't look at the sheet; she doesn't need to. \"It's in ink now. Ink's better than pencil. You know where you are.\""
            : "\"Not touched.\" She says it the way other people knock on wood. \"It's in ink now. Ink's better than pencil.\"" } ] },
      { text: "\"What's on this week?\"", steps: [
        ME("\"What's on this week?\""),
        { when: UPK(), say: "livvie", text: (s) => "\"" + CAP(UP(s).t) + ". And my shifts, which aren't on any poster.\"" },
        { when: (s) => !UP(s), say: "livvie", text: "\"Shifts. Classes. Shifts. It's a very full poster.\"" } ] }
    ] },
    ...OUT("livvie", "week2"),
    ...POOL("livvie", P_LIVVIE),
    { end: true },
    { label: "pre" },
    T("livvie", "\"Sheet goes up at quarter to eight. I've got the whole week in pencil already. I'll see how wrong it is.\""),
    { time: 2 }
  ]
});

scene("talk_livvie_tod", {
  steps: [
    ...BYDATE("livvie")
  ]
});

// ════════ RANA (Bungalow 3) ════════
// Nachhilfe am Küchentisch (abends ab Tag 3, siehe Plätze): in club_fair, beach und week2 statt des Tagestexts.
// Das ist kein Gespräch, sondern etwas, das Rowan sieht (eine Lage), darum bleibt es auch im Situationsmodus.
const TUTOR = [
  { label: "tutor" },
  { text: "At the far end of Mama's long table Rana has two first-years from the row and a deck spread face up between them. She is moving cards with one finger, fast, talking low." },
  { when: (s) => !s.flags["rana_tutor_known"], say: "rana", text: "\"…and you sequence the Ants first, every time, or the Locust's just a bug.\" She sees you. Her finger stops. \"You didn't see this.\"" },
  { when: (s) => !!s.flags["rana_tutor_known"], say: "rana", text: "\"You again. Sit down or go away. Don't stand there like a coach.\"" },
  { flag: "rana_tutor_known" },
  NOTE("rana", "Tutors Commons first-years in sequencing at Mama's table at night, and tells them to keep quiet about it."),
  LEARN("rana_5"),
  { time: 5 },
  { end: true }
];
const NIGHT = (s) => s.minutes >= 1200 && s.day >= 3;
const INN = (id, e) => [VIEW, { when: NIGHT, jump: "tutor" }, ...IN(id, e).slice(1)];   // abends zuerst die Nachhilfe
const P_RANA = [
  // Rowan im Battle Team (bt_induction): Kenji ist jetzt sein Teamkollege
  { when: (s) => !!s.flags["team_pick"], t: "\"You're on the same bench as Kenji now.\" She looks at the pin, not at you. \"Then make him stop at two in the morning. He doesn't when I say it.\" A pause. \"Good pick. Hers, I mean.\"" },
  // Dienstags füttert Rana Commodore (Quest „Under the Bunk“, 71-q-inya.js)
  { when: (s) => !!(STORY.quest && STORY.quest.done(s, "inya")), t: "\"Tuesday's mine. The rabbit. He doesn't talk, and he doesn't ask for deck advice.\" A pause. \"Best one on the row.\"" },
  { when: UPK(), t: (s) => "\"" + CAP(UP(s).t) + ". Don't make me say it twice.\"" },
  { when: (s) => s.minutes >= 420 && s.minutes < 660, t: "\"Terraces before eleven. Nobody's up there. Best tables on the island are the ones nobody's sitting at.\"" },
  "\"Twenty places up from you there's somebody coasting. Find him. Beat him. Don't tell me about it.\"",
  { when: AFTN, t: "\"Hot.\" A pause. \"That's all you get.\"" },
  { when: (s) => !!s.flags["met_inya"] && s.minutes >= 840 && s.minutes < 1080, t: "\"Bell's at the arcade, probably. Losing to a machine and calling it practice.\"" },
  { when: (s) => s.minutes >= 1290, t: "\"Bungalow Three, the porch, after nine. One lamp, nobody talking. Bring a deck or don't come.\"" },
  "\"Everybody on this island plays the same twelve cards in a different order and calls it a deck.\" A pause. \"Whatever.\"",
  { when: (s) => WEEKDAY(s) && s.minutes >= 840 && s.minutes < 1080 && !s.flags.team_pick, t: "\"Battle Team's in the Arena till six. Don't go and hang over the rail. Everybody does. It's embarrassing.\"" }
];

scene("talk_rana_post_placement", {
  steps: [
    ...IN("rana", "post_placement"),
    { text: "The Duel Terraces are empty: fourteen tables under their covers, the lamps unlit. Rana sits alone on the top step of the highest one, cutting three cards to the top of her deck, over and over." },
    { when: WON("rana"), say: "rana", text: "\"You.\" Not a question. \"Come to look at the one you beat?\"" },
    { when: (s) => !WON("rana")(s), say: "rana", text: "\"You.\" Not a question. \"Come to look at the one who beat you? Same face as earlier.\"" },
    { when: (s) => KNOWS(s, "rana_x_placement"), say: "rana", text: "\"You heard the rest behind the dome.\" Flat. \"It hasn't improved. Provisional. It all moves tomorrow.\"" },
    { when: (s) => WON("rana")(s) && !KNOWS(s, "rana_x_placement"), say: "rana", text: "\"One and two. Bell, then Reyes, who I should've beaten faster.\" Flat. \"Provisional. It all moves tomorrow.\"" },
    Object.assign(LEARN("rana_x_placement"), { when: WON("rana") }),
    { when: (s) => !WON("rana")(s) && !KNOWS(s, "rana_x_placement"), say: "rana", text: "\"Two and one. Bell got me in the middle.\" Flat. \"Provisional. It all moves tomorrow.\"" },
    Object.assign(LEARN("rana_x_placement"), { when: (s) => !WON("rana")(s) }),
    { say: "rana", text: (s) => WON("rana")(s)
      ? ["\"Provisional.\"", "\"And then you lost both of the others. So I lost to a one-and-two. Great.\"", "\"And you finished two and one.\" A pause. \"That's about right.\"", "\"And then you won the other two as well.\" A pause, very short. \"Don't make a speech about it.\""][WINS(s)]
      : ["\"And you didn't win after me either. Don't look at me like that. I only did the first one.\"", "\"You scraped one back after me. Fine.\"", "\"And you won both the others. So I beat a two-and-one.\" A pause. \"That's something.\"", "\"Provisional.\""][WINS(s)] },
    TELL("rana", "rowan_x_placement_record"),
    { when: (s) => !!(s.scenesDone || {})["ferry_rana"], say: "rana", text: "\"Boat this morning, table this afternoon.\" She does not look up. \"You get around.\"" },
    { when: (s) => !KNOWS(s, "rana_x_hung_sheet"), say: "rana", text: "\"Bungalow three. Bell and Thana. One talks, one counts.\" A cut, three cards. \"I've put a sheet up round my bed. It's not a wall. It's a sheet.\"" },
    { when: (s) => KNOWS(s, "rana_x_hung_sheet"), say: "rana", text: "\"Bungalow three. Bell and Thana. One talks, one counts.\" A cut, three cards. \"The sheet's still up. Bell talks through it anyway.\"" },
    LEARN("rana_x_dorm", "inya_x_dorm", "livvie_x_dorm", "rana_x_hung_sheet"),
    { choice: [
      { text: "\"Why up here?\"", steps: [
        ME("\"Why up here?\""),
        T("rana", "\"Why are you?\" A pause, and then, grudging: \"Nobody comes up on the first day. I like the tables before anybody's played on them.\""), LEARN("rana_x_unplayed_tables"),
        { text: "There is a steel flask on the step beside her and a paper twist of salted crackers. She pushes the crackers an inch toward you without looking." },
        T("rana", "\"Coffee's mine. Crackers aren't. I'm up late. Always.\""),
        LEARN("rana_like_5") ] },
      { text: "\"Show me that cut again.\"", steps: [
        ME("\"Show me that cut again.\""),
        { text: "She looks at you a long moment. Then she does it again, slower." },
        { when: (s) => !KNOWS(s, "rana_4"), say: "rana", text: "\"Three to the top. Locust under the Ants. You want the swarm a turn early.\" Fast, exact, almost happy, until she notices. \"It's not that interesting.\"" },
        { when: (s) => KNOWS(s, "rana_4"), say: "rana", text: "\"Same as at the table. You know what it's for.\" Faster this time, exact, almost happy, until she notices. \"It's still not that interesting.\"" },
        LEARN("rana_4"),
        AFF("rana", 2, "Asked about her build"),
        { choice: [
          { text: "\"Play me some time. Not ranked.\"", steps: [
            ME("\"Play me some time. Not ranked.\""),
            T("rana", "\"…Some time.\" She cuts again. \"If I lose, I want the rematch the same night. Not tomorrow. Tomorrow's cheating.\""),
            LEARN("rana_like_7") ] },
          { text: "\"It's interesting.\"", steps: [
            ME("\"It's interesting.\""),
            T("rana", "\"Whatever.\" But she does it a third time, slower still, so you can see."),
            LEARN("rana_habit") ] }
        ] } ] },
      { text: "\"Don't take it so hard. It's only the placements.\"", steps: [
        ME("\"Don't take it so hard. It's only the placements.\""),
        T("rana", "\"Only.\" She cuts the deck. \"Say 'only' to somebody who wasn't here last year.\""),
        LEARN("rana_dislike_1"),
        AFF("rana", -1, "Said it was only the placements") ] },
      { text: "Sit two steps below her and say nothing.", steps: [
        { text: "You sit. The cut goes on: three cards, three cards, three cards. The sea moves under the terraces." },
        T("rana", "\"…Fine,\" she says at last, to the deck. \"You can sit there.\""),
        LEARN("rana_like_8"),
        AFF("rana", 1, "Sat without talking") ] }
    ] },
    T("rana", "\"Supper's at six. Mama counts. Go.\""),
    ...OUT("rana", "post_placement"),
    T("rana", "\"Still here,\" she says. \"Still not a tourist attraction.\"")
  ]
});

scene("talk_rana_evening1", {
  steps: [
    ...IN("rana", "evening1"),
    { text: "Rana sits at the very end of the sand, where the row runs out into rocks and dark." },
    { when: (s) => !!s.flags["supper_with_rana"], say: "rana", text: "\"Nineteen.\" Without turning round. \"You actually counted.\"" },
    { when: ALL(SUPPED, (s) => !s.flags["supper_with_rana"]), say: "rana", text: "\"Mama made me pass the salt to Bell. In front of everyone.\" A pause. \"Don't make it a whole thing.\"" },
    Object.assign(LEARN("rana_x_salt_for_inya"), { when: ALL(SUPPED, (s) => !s.flags["supper_with_rana"]) }),
    { when: (s) => !SUPPED(s), jump: "before" },
    { choice: [
      { text: "\"You knew the Storm deck.\"", when: (s) => !!s.flags["row_knows_handle"], steps: [
        ME("\"You knew the Storm deck.\""),
        T("rana", "\"Everybody on the ladder knows it.\" Then, fast, exact, before she can stop: \"Your turn-four line is greedy. It works because nobody online punishes it. On a table somebody will.\""),
        T("rana", "\"…Not me. Somebody.\" She looks back at the sea."),
        AFF("rana", 1, "Let her talk shop"),
        { choice: [
          { text: "\"I'll work on turn four.\"", steps: [
            ME("\"I'll work on turn four.\""),
            T("rana", "\"Don't work on it. Fix it.\"") ] },
          { text: "\"You should be coaching, honestly. You'd be brilliant at it.\"", steps: [
            ME("\"You should be coaching, honestly. You'd be brilliant at it.\""),
            T("rana", "\"Coaching is for people who've stopped.\""),
            { text: "Very quiet. She picks up a pebble and does not throw it." },
            T("rana", "\"I haven't stopped.\""),
            AFF("rana", -1, "Said I should coach") ] }
        ] } ] },
      { text: "\"You're kind of cute when you're grumpy, you know.\"", steps: [
        ME("\"You're kind of cute when you're grumpy, you know.\""),
        T("rana", "\"Say that again and I'll put you in the sea.\" Flat, and entirely sincere. \"I'm not grumpy. I'm busy.\""),
        LEARN("rana_dislike_5"),
        AFF("rana", -2, "Called her cute when grumpy") ] },
      { text: "\"Is it always this dark at this end?\"", steps: [
        ME("\"Is it always this dark at this end?\""),
        T("rana", "\"That's why I'm at this end.\" A pause. \"Nobody walks this far after supper. Good.\""),
        { choice: [
          { text: "\"Want me to walk you back later? It's pitch black out here.\"", steps: [
            ME("\"Want me to walk you back later? It's pitch black out here.\""),
            T("rana", "\"I can find a bungalow in the dark.\" A pause. \"I've had practice.\""),
            LEARN("rana_dislike_1"),
            AFF("rana", -1, "Offered to walk me back") ] },
          { text: "\"Good for stars, though.\"", steps: [
            ME("\"Good for stars, though.\""),
            T("rana", "\"…It is.\""),
            { text: "She doesn't look up. Then, after a while, she does." } ] }
        ] } ] },
      { text: "\"Good night, Rana.\"", steps: [
        ME("\"Good night, Rana.\""),
        T("rana", "\"Is it?\" A pause. \"…Night.\"") ] }
    ] },
    T("rana", "\"Go to bed. The board goes at quarter to eight and you'll want to see your name before everybody else does.\""),
    { jump: "out" },
    { label: "before" },
    T("rana", "\"I know. Supper. I'm going.\" She does not move. \"Late.\""),
    { label: "out" },
    ...OUT("rana", "evening1", 4),
    T("rana", "\"Go to bed,\" she says. \"Your shift's over.\"")
  ]
});

const RA_BOARD = (s) => s.day === 2 && s.minutes >= 465 && s.minutes < 540;   // Tag 2: Rana vor dem Board (PUT oben)
scene("talk_rana_day2", {
  steps: [
    ...IN("rana", "day2"),
    { when: (s) => s.minutes < 465, jump: "pre" },
    { when: ALL((s) => s.day === 2, (s) => s.minutes >= 465 && s.minutes < 540), text: "Rana stands well back from the crowd at the board, arms folded, reading it from a distance, as if it might bite." },
    T("rana", (s) => (RA_BOARD(s) ? "\"There.\" She does not point. \"" : "\"") + "MARIKA. Repeating. They put it on the board, in case anyone missed it last year.\""),
    LEARN("rana_1"),
    T("rana", (s) => "\"You're at " + RANK(s) + ". Don't stand near me in front of " + (RA_BOARD(s) ? "it" : "the board") + ". People will think we're friends.\""),
    TELL("rana", "rowan_x_placement_record"),
    { choice: [
      { text: "\"Are we?\"", steps: [
        ME("\"Are we?\""),
        T("rana", "\"No.\" Too quick. \"Go and read your own name.\""),
        AFF("rana", 1, "Didn't flinch") ] },
      { text: "\"It'll move. You'll move it.\"", steps: [
        ME("\"It'll move. You'll move it.\""),
        T("rana", "\"Don't.\" Flat as a tabletop. \"I get enough of that from the inside of my own head.\""),
        LEARN("rana_dislike_1"),
        AFF("rana", -1, "Pep talk") ] },
      { text: "Stand next to her anyway.", when: RA_BOARD, steps: [
        { text: "You stand beside her and read the board. She looks at you, then back at it, and does not move away." },
        AFF("rana", 1, "Stood next to her") ] }
    ] },
    { when: UPK(), say: "rana", text: (s) => "\"" + CAP(UP(s).t) + ". Ranked counts from today. That's the only part I listened to.\"" },
    ...OUT("rana", "day2"),
    ...POOL("rana", P_RANA),
    { end: true },
    { label: "pre" },
    T("rana", "\"Board goes at quarter to eight.\" She is not looking at the Quad. \"I know what it'll say. I'm going anyway.\""),
    { time: 2 }
  ]
});

// Ortsfassungen (99-talk-route.js): die Grundfassung oben spielt am Board auf dem Quad; an jedem anderen Ort des Tages ein eigenes Gespräch
STORY.talkHome.rana_day2 = ["quad"];
scene("talk_rana_day2@duel_terraces", {
  steps: [
    ...HERE("rana", "day2@duel_terraces",
      "Alone on the empty Duel Terraces, Rana sits at a corner table with two hands dealt face up, playing both sides against each other, and losing to herself by the look of it.",
      "Alone on the empty Duel Terraces, a scowling girl with two long blonde braids sits at a corner table with two hands dealt face up, playing both sides against each other."),
    T("rana", "\"What.\" A card flips. \"It's seven. Nobody's up here at seven. That's the point of seven.\""),
    T("rana", "\"Left hand's winning. Left hand's always winning. Right hand plays like it's got somewhere to be.\""),
    { choice: [
      { text: "\"Which hand are you?\"", steps: [
        ME("\"Which hand are you?\""),
        T("rana", "\"Both.\" Too quick. Then, almost interested despite herself: \"Right's the deck I've got. Left's the deck I'd build if I had the cards.\" A flat look. \"Whatever.\"") ] },
      { text: "\"Want company on the walk down to the board?\"", steps: [
        ME("\"Want company on the walk down to the board?\""),
        T("rana", "\"No.\" Flat as a tabletop. \"I'll go when it's full. Nobody looks at you when it's full.\""),
        { text: "She flips the next card harder than it needs." },
        AFF("rana", -1, "Offered to walk her to the board") ] },
      { text: "Sit down across from her and take over the right hand.", steps: [
        { text: "She looks at you for a long second. Then she pushes the right hand across without a word. You play three turns. She takes them apart in two, fast and exact, and very nearly smiles." },
        T("rana", "\"Again. Slower.\" A finger on one of your cards. \"You're giving it away on turn two.\""),
        AFF("rana", 2, "Took the right hand at her table"),
        NOTE("rana", "Plays both sides of a game against herself on the empty Duel Terraces early in the morning.") ] }
    ] },
    ...OUT("rana", "day2@duel_terraces"),
    T("rana", "\"Left hand's still winning.\" Not looking up. \"Don't say anything clever.\""),
    { time: 1 }
  ]
});
scene("talk_rana_day2@cafeteria", {
  steps: [
    ...HERE("rana", "day2@cafeteria",
      "At the far end of the bungalow table in the Mess Rana sits sideways on the bench with her back to the room, picking the bones out of her fish with great care and no interest in anything else.",
      "At the far end of a gray table in the Mess a scowling girl with two long blonde braids sits with her back to the room, picking the bones out of her fish with great care."),
    T("rana", "\"Same lunch as last year. Same fish. Same jokes from the guide.\""),
    T("rana", "\"Mama's is better.\" A short look. \"Don't tell her I said so. She'll make a face. A pleased face. It's worse.\""),
    { choice: [
      { text: "Sit down with your back to the room as well.", steps: [
        { text: "You sit the same way, facing the wall. She glances at you, then at the wall." },
        T("rana", "\"Good wall,\" she says at last, very dry. \"Best view in the place.\""),
        AFF("rana", 1, "Sat with my back to the room as well"),
        NOTE("rana", "Sits with her back to the room in the Mess; calls the wall the best view in the place.") ] },
      { text: "\"What was last year like?\"", steps: [
        ME("\"What was last year like?\""),
        T("rana", "\"Over.\""),
        { text: "One word, and every letter of it a wall. She goes back to the fish." },
        AFF("rana", -1, "Asked about last year") ] },
      { text: "\"Coming to the Terraces at three?\"", steps: [
        ME("\"Coming to the Terraces at three?\""),
        T("rana", "\"Bell's been asking me all morning.\" A pause. \"Yes. Somebody has to beat her before she gets ideas.\"") ] }
    ] },
    ...OUT("rana", "day2@cafeteria"),
    T("rana", "\"Still fish.\" Not looking round. \"Still bones.\""),
    { time: 1 }
  ]
});
scene("talk_rana_day2@gym", {
  steps: [
    ...HERE("rana", "day2@gym",
      "In the shade by the gym Rana leans against the wall with her arms folded, a little apart from the other gray collars, watching the pool gate with her eyes half shut.",
      "In the shade by the gym a scowling girl with two long blonde braids leans against the wall with her arms folded, a little apart from the other gray collars."),
    T("rana", "\"Twenty seconds of plank.\" A flat look. \"Last year it was thirty. Everything's easier the second time. That's not a compliment.\""),
    T("rana", "\"Greenhouse next. Hollis is going to cry. Happy crying.\" A pause. \"I'm standing at the back.\""),
    { choice: [
      { text: "\"You'll make the team, you know. You're better than half of them.\"", steps: [
        ME("\"You'll make the team, you know. You're better than half of them.\""),
        T("rana", "\"Don't. You haven't seen half of them.\""),
        { text: "She pushes off the wall and goes to lean somewhere else." },
        AFF("rana", -1, "Pep talk") ] },
      { text: "\"Want to stand at the back together?\"", steps: [
        ME("\"Want to stand at the back together?\""),
        T("rana", "\"…Fine.\" A pause. \"Back left. Near the door. In case.\""),
        AFF("rana", 2, "Offered to stand at the back with her"),
        NOTE("rana", "Stands at the back on the tour, near the door.") ] },
      { text: "\"Watching the Battle Team at three?\"", steps: [
        ME("\"Watching the Battle Team at three?\""),
        T("rana", "\"From the top row. Where nobody sits.\" A short look. \"I want to see how they sequence. Not how they look.\"") ] }
    ] },
    ...OUT("rana", "day2@gym"),
    T("rana", "\"Greenhouse at twenty to.\" Arms still folded. \"Back left.\""),
    { time: 1 }
  ]
});

scene("talk_rana_classes", {
  steps: [
    ...IN("rana", "classes"),
    { when: (s) => s.day === 3 && s.minutes < 540, jump: "pre" },
    T("rana", "\"Table Practicum. Coach Delgado knows me.\" Flat. \"She watched my hands the whole hour. They didn't do anything. They never do in practice.\""),
    { choice: [
      { text: "\"So what's different in a real game?\"", steps: [
        ME("\"So what's different in a real game?\""),
        T("rana", "\"Somebody's watching who matters.\" She bites the side of a nail, then sees you see it. \"Don't.\""), LEARN("rana_x_watched_hands") ] },
      { text: "\"So they only shake when it counts? That's worse, isn't it?\"", steps: [
        ME("\"So they only shake when it counts? That's worse, isn't it?\""),
        T("rana", "\"Yes.\" Flat as a tabletop. \"Thanks. I'd worked that out last year.\""),
        { text: "She looks at the sea until you stop expecting anything else." },
        AFF("rana", -1, "Said the obvious about her hands") ] },
      { text: "\"Did she say anything?\"", steps: [
        ME("\"Did she say anything?\""),
        T("rana", "\"'Same as last year, Marika.'\" A very good impression of a whistle being put away. \"Like it was a compliment. Maybe it was. She's hard to read.\"") ] },
      { text: "\"Club Fair this afternoon.\"", when: (s) => s.day === 3, steps: [
        ME("\"Club Fair this afternoon.\""),
        T("rana", "\"Two-thirty. Demonstrations on the fountain steps at three-thirty.\" A pause. \"I'll watch those. The stalls can have the rest of you.\"") ] },
      { text: "\"Bonfire tonight.\"", when: (s) => s.day === 5, steps: [
        ME("\"Bonfire tonight.\""),
        T("rana", "\"Mama will make me go. Mama makes everybody go.\"") ] }
    ] },
    ...OUT("rana", "classes"),
    ...POOL("rana", P_RANA),
    { end: true },
    { label: "pre" },
    T("rana", "\"First bell's twenty to nine. I've done this before.\" A pause. \"The coffee's worse this year.\""),
    { time: 2 }
  ]
});

scene("talk_rana_club_fair", {
  steps: [
    ...INN("rana", "club_fair"),
    { when: (s) => s.day === 3 && s.minutes >= 930 && s.minutes < 1020, text: "Rana stands at the very edge of the fair, by the colonnade, watching a demonstration game on the fountain steps and biting her thumbnail." },
    Object.assign(LEARN("rana_3"), { when: (s) => s.day === 3 && s.minutes >= 930 && s.minutes < 1020 }),
    T("rana", "\"Clubs.\" Contempt, carefully applied. \"I joined four last year. This year I'm saving time.\""),
    LEARN("rana_x_no_clubs"),
    T("rana", "\"Watch the second-year on the steps. He's about to lose to a Spectral kid in two turns and he doesn't know it.\""),
    { choice: [
      { text: "\"How can you tell?\"", steps: [
        ME("\"How can you tell?\""),
        T("rana", "\"He's holding Gold for a Reaction he hasn't got. He keeps touching the wrong card.\" Fast, exact. \"You can see it from here. You just have to look at the hand, not the board.\" Then she remembers who she's talking to. \"Whatever.\""),
        LEARN("rana_x_reads_hands"),
        AFF("rana", 1, "Asked, as an equal") ] },
      { text: "\"You'd make a good coach, you know. Ever thought about that instead?\"", steps: [
        ME("\"You'd make a good coach, you know. Ever thought about that instead?\""),
        T("rana", "\"Instead.\" She tries the word out and doesn't like the taste. \"No.\" A pause. \"Go and join a club. They've got biscuits.\""),
        AFF("rana", -2, "Suggested coaching instead of playing") ] },
      { text: "\"You don't want to join anything?\"", steps: [
        ME("\"You don't want to join anything?\""),
        T("rana", "\"I want one trophy. Clubs don't have those. They have biscuits.\" A pause. \"I'm not here for biscuits.\""), LEARN("rana_want") ] },
      { text: "\"Bonfire Friday?\"", when: (s) => s.day <= 4, steps: [
        ME("\"Bonfire Friday?\""),
        T("rana", "\"Mama will make me. Firelight duels from quarter past eight. The plank's the only part worth going for.\"") ] }
    ] },
    ...OUT("rana", "club_fair"),
    ...POOL("rana", P_RANA),
    { end: true },
    ...TUTOR
  ]
});

scene("talk_rana_bonfire", {
  steps: [
    ...IN("rana", "bonfire"),
    { when: AT_FIRE, text: "Rana sits on the log furthest from the fire, exactly where the light gives out." },
    { when: AT_FIRE, say: "rana", text: "\"Mama made me come. She said 'eighteen' and looked at me.\" A pause. \"The shell's coming round. I'm passing it. Don't look at me when I do.\"" },
    Object.assign(LEARN("rana_x_passed_shell"), { when: AT_FIRE }),
    { when: (s) => !AT_FIRE(s) && !!s.flags["bf_round_done"], say: "rana", text: "\"You saw. I had the shell for one second and passed it. Nobody said anything.\" A pause. \"Neither did you. That's how I like it.\"" },
    { when: (s) => !AT_FIRE(s) && !s.flags["bf_round_done"], say: "rana", text: "\"The bonfire. I passed the shell. Nobody said anything.\" Flat. \"That's how I like it.\"" },
    Object.assign(LEARN("rana_x_passed_shell"), { when: (s) => !AT_FIRE(s) }),
    { choice: [
      { text: "\"I'll pass it too, if you like.\"", when: AT_FIRE, steps: [
        ME("\"I'll pass it too, if you like.\""),
        T("rana", "\"…Do what you want.\" But she sounds, for a moment, slightly less like the last person on the island."),
        AFF("rana", 1, "Offered to pass with her") ] },
      { text: "\"Come on, say something when it comes round. Everyone else is.\"", when: AT_FIRE, steps: [
        ME("\"Come on, say something when it comes round. Everyone else is.\""),
        T("rana", "\"No.\" She doesn't look at you. \"That's my something.\""),
        AFF("rana", -1, "Pushed her to take the shell") ] },
      { text: "\"What would you have said?\"", when: (s) => !AT_FIRE(s), steps: [
        ME("\"What would you have said?\""),
        T("rana", "\"Nothing true.\" A beat. \"That's why I passed.\"") ] },
      { text: "\"Who won the plank?\"", when: (s) => !AT_FIRE(s), steps: [
        ME("\"Who won the plank?\""),
        T("rana", "\"Bell, for six. Then Pryce, out of nowhere, in his gloves.\" Something almost like approval. \"Cold. Correct.\""),
        LEARN("inya_x_plank_winner", "gideon_x_beat_inya_plank") ] },
      { text: "\"Going to town?\"", when: (s) => !AT_FIRE(s), steps: [
        ME("\"Going to town?\""),
        T("rana", "\"Afternoon cart. The card shop's got tables at the back nobody uses.\" A pause. \"Until I do.\"") ] }
    ] },
    ...OUT("rana", "bonfire"),
    ...POOL("rana", P_RANA)
  ]
});

scene("talk_rana_town", {
  steps: [
    ...IN("rana", "town"),
    { when: (s) => s.day === 6 && s.minutes >= 900 && s.minutes < 1080, text: "At one of the scarred tournament tables at the back of the Sleeve and Binder, Rana sits alone with a new pack of black sleeves and her deck." },
    T("rana", "\"Sleeves. They had nine colors and one of them was right.\""),
    T("rana", "\"Bell gave me a list of things to buy her. I bought half.\" Something almost fond, put away at once. \"She'll complain. She likes complaining to me. It's practice.\""),
    LEARN("rana_x_inya_errands"),
    { choice: [
      { text: "\"Testing anything?\"", when: (s) => KNOWS(s, "rana_4") || DK("rana")(s), steps: [
        ME("\"Testing anything?\""),
        { text: "She looks at you. Then she slides one sleeved card across: a Cybug you don't know, with a note in her handwriting on the sleeve." },
        T("rana", "\"Tell me what's wrong with it.\""),
        LEARN("rana_like_3", "rana_4"),
        ME("\"It costs too much on turn three.\""),
        T("rana", "\"…Yes.\" Annoyed, mostly because it's true. \"Whatever. I'll fix it.\""),
        AFF("rana", 2, "Tested her deck") ] },
      { text: "\"Professor Santángel could help you with the build, you know.\"", when: (s) => !!s.flags["met_santangel"], steps: [
        ME("\"Professor Santángel could help you with the build, you know.\""),
        { text: "Her face shuts like a binder." },
        T("rana", "\"Could he.\" A sleeve snaps open. \"Go and have him help you, then.\""),
        LEARN("rana_dislike_4"),
        AFF("rana", -2, "Brought up Santángel respectfully") ] },
      { text: "\"Did you come to town for sleeves?\"", steps: [
        ME("\"Did you come to town for sleeves?\""),
        T("rana", "\"I came to town to not be on campus.\" She snaps a sleeve open. \"The sleeves were a bonus.\"") ] },
      { text: "\"Beach Day tomorrow?\"", when: (s) => s.day === 6, steps: [
        ME("\"Beach Day tomorrow?\""),
        T("rana", "\"Everybody goes over the headland at two. Then the row's empty. That's my Beach Day.\"") ] }
    ] },
    ...OUT("rana", "town"),
    ...POOL("rana", P_RANA)
  ]
});

scene("talk_rana_beach", {
  steps: [
    ...INN("rana", "beach"),
    { when: (s) => s.day === 7 && s.minutes < 840, jump: "pre" },
    { when: (s) => s.day === 7 && s.minutes >= 840 && s.minutes < 1080, text: "The row is nearly empty: everybody has gone over the headland to the cove. Rana sits on the sand at the far end of it with her knees up, alone, and looks as though she has won something." },
    T("rana", "\"Everyone's at the cove. Good. You can hear the stilts creak when it's quiet.\""),
    T("rana", "\"Bell said she'd lose on purpose if I sat on the sand and watched.\" A pause. \"She wouldn't. She can't. That's the only reason I like her.\""),
    LEARN("rana_dislike_2"),
    { choice: [
      { text: "\"I'll sit here, then.\"", steps: [
        ME("\"I'll sit here, then.\""),
        T("rana", "\"It's a beach. I don't own it.\" She does not tell you to go. From her, that is a welcome mat."),
        AFF("rana", 1, "Stayed in the quiet") ] },
      { text: "\"Don't you ever get lonely, sitting on your own?\"", steps: [
        ME("\"Don't you ever get lonely, sitting on your own?\""),
        T("rana", "\"Don't.\" A pause. \"I'm not lonely. I'm early for nothing.\""),
        LEARN("rana_dislike_1"),
        AFF("rana", -1, "Pitied her") ] },
      { text: "\"You could go and watch.\"", steps: [
        ME("\"You could go and watch.\""),
        T("rana", "\"I could.\" Flat. \"I'm not going to. Go and tell Bell I said that.\"") ] },
      { text: "\"Where's Bell, then?\"", steps: [
        ME("\"Where's Bell, then?\""),
        T("rana", "\"Wherever it's loud.\" A pause. \"Tomorrow that's the board. She's bringing a pencil, for the arrows on the sheet. She'll draw mine crooked on purpose.\""),
        { choice: [
          { text: "\"Draw hers crooked back.\"", steps: [
            ME("\"Draw hers crooked back.\""),
            T("rana", "\"That's the plan.\" Almost a smile. \"Don't tell her.\"") ] },
          { text: "\"You'll climb, though. You've got a whole extra year on everyone.\"", steps: [
            ME("\"You'll climb, though. You've got a whole extra year on everyone.\""),
            T("rana", "\"An extra year. That's one way to say it.\""),
            { text: "She looks back at the empty row, and the creak of the stilts fills the gap where the rest of the sentence would have gone." },
            AFF("rana", -1, "Mentioned my extra year") ] }
        ] } ] }
    ] },
    ...OUT("rana", "beach"),
    ...POOL("rana", P_RANA),
    { end: true },
    { label: "pre" },
    T("rana", "\"Beach Day. Everybody goes over the headland at two.\" She does not sound sorry. \"Then it's quiet on the row.\""),
    { time: 2 },
    { end: true },
    ...TUTOR
  ]
});

scene("talk_rana_week2", {
  steps: [
    ...INN("rana", "week2"),
    { when: (s) => s.day === 8 && s.minutes < 465, jump: "pre" },
    T("rana", "\"Sheet's up. I'm up nine.\" She is not looking at you. \"Nine's nothing. Nine's a start.\""),
    LEARN("rana_x_week1_rise"),
    T("rana", "\"Last year I was up twenty by now. Then I stopped.\" A pause. \"Don't say anything about that.\""),
    LEARN("rana_x_last_year_stall"),
    { choice: [
      { text: "\"Want to test against me? Not ranked.\"", steps: [
        ME("\"Want to test against me? Not ranked.\""),
        T("rana", "\"…Maybe.\" A beat. \"Thursday. Terraces. Don't tell anybody it was your idea, they'll think I asked.\""),
        { choice: [
          { text: "\"Thursday, then. Oh, and try holding the removal till turn five. That'd fix your nine.\"", steps: [
            ME("\"Thursday, then. Oh, and try holding the removal till turn five. That'd fix your nine.\""),
            T("rana", "\"I didn't ask.\" Not loud. \"I know when to hold the removal. I've known for two years.\""),
            LEARN("rana_dislike_6"),
            AFF("rana", -1, "Gave me advice I didn't ask for") ] },
          { text: "\"Thursday. Not my idea.\"", steps: [
            ME("\"Thursday. Not my idea.\""),
            T("rana", "\"Good. Nobody's.\"") ] }
        ] } ] },
      { text: "\"What's on this week?\"", steps: [
        ME("\"What's on this week?\""),
        { when: UPK(), say: "rana", text: (s) => "\"" + CAP(UP(s).t) + ". Ask Hedda. She has a leaflet.\"" },
        { when: (s) => !UP(s), say: "rana", text: "\"Ranked. Supper. Ranked. Ask Hedda for the rest. She has a leaflet.\"" } ] },
      { text: "\"What happened last year?\"", steps: [
        ME("\"What happened last year?\""),
        T("rana", "\"I said don't.\" It is very quiet. \"Ask the board. It remembers better than I want to.\""),
        AFF("rana", -2, "Asked about last year anyway") ] },
      { text: "Say nothing about that.", steps: [
        { text: "You say nothing about that, and read the sheet with her. She looks almost relieved." },
        AFF("rana", 1, "Said nothing about it") ] }
    ] },
    ...OUT("rana", "week2"),
    ...POOL("rana", P_RANA),
    { end: true },
    { label: "pre" },
    T("rana", "\"Sheet goes up at quarter to eight. Bell's already there with a pencil.\" A pause. \"Of course she is.\""),
    { time: 2 },
    { end: true },
    ...TUTOR
  ]
});

scene("talk_rana_tod", {
  steps: [
    ...BYDATE("rana")
  ]
});

// ════════ MAISIE (Bungalow 4) ════════
// Maisie spricht als einzige britisch (Autorennotiz in 05-helpers.js): Schreibweise in ihrer Rede bleibt.
const MA = (text, o) => Object.assign({ say: "maisie", alias: AL("maisie"), text }, o || {});
// Rowan hat Maisies Satz gleich nach Runde 3 schon gehört (pl3_opp, 47-placement-afternoon.js): dann nur ein Rückbezug
const MA_R3SEEN = (s) => (s.vars || {})["placement_r3"] === "maisie" && !!(s.scenesDone || {})["pl3_opp"];
const P_MAISIE = [
  { when: UPK(), t: (s) => "\"Oh, and " + UP(s).t + ", love. I've written it on me hand.\" She shows you. It is written in solder." },
  { when: (s) => s.minutes >= 420 && s.minutes < 660, t: "\"Mornings I'm round the back of the Design Lab, at the Founder's workshop. He lets me sort his drawer of bits. It's a very big drawer.\"" },
  { when: (s) => s.minutes >= 840 && s.minutes < 1080, t: "\"Afternoons I'm usually down by the boats. The boatmen chuck out the best motors. Perfectly good, just sulking.\"" },
  { when: (s) => s.minutes >= 1140 && s.minutes < 1290, t: "\"Bench is open after supper, love. Bring owt that's broken. Or owt that isn't. I'm not fussy.\"" },
  { when: AFTN, t: "\"Hot again. Me solder's going soft in the tin.\" Cheerfully. \"That's not a complaint. That's a fact about solder.\"" },
  "\"Ladder's a machine an' all, love. Put summat in, summat comes out. Mostly what you put in, if you've wired it right.\"",
  { when: (s) => !!s.flags["met_fiona"] && s.minutes >= 1080 && s.minutes < 1260, t: "\"Fiona's usually in the Library after six. Says it's for the quiet. It's for the dark corner by the old atlases.\"" },
  "\"The holo on one of the Dome tables still comes on a tick late. Somebody'll lose a game over it one day.\" A grim little nod. \"Not if I get there first.\"",
  // Fiona, Mitbewohnerin in Bungalow 4 (Spielgestalter 9.12.2026; k68)
  { when: (s) => s.day >= 9 && !!s.flags["met_fiona"], t: "\"Fiona's candle's on the sill again. I've put a tray under it, and a bucket by it. She says the bucket's morbid.\"" },
  { when: (s) => !!s.flags["mf_toaster_gift"], t: "\"Fiona's sleeves are champion, love. Grinder threw a spark right on me elbow this morning. Nowt. Not a mark.\"" },
  { when: RROUTE("fiona"), t: "\"You and Fiona, eh? Don't pull that face, love, I live with her. She hums now. Low, mind. Like a fridge.\"" },
  { when: ALL(RROUTE("fiona"), (s) => s.day >= 17 && s.day <= 23 && !(s.scenesDone || {})["fiona_porch_supper"]), t: "\"She's asked you to supper on our porch? Aye, I'm cooking. Well. I'm carrying. Mama does the cooking bit.\"" },
  { when: (s) => !!(s.scenesDone || {})["fiona_porch_supper"], t: "\"Proper guest, you, love. Ate what you were given and never once looked at the fire blanket.\"" },
  // Nach der Quest „Ordinary Light“ (71-q-maisie.js): der Studiotisch läuft; „Danach“ sonst offen (OPEN O-257). Erst wenn die Quest
  // nicht mehr läuft: nach verpasster Sendung (Stufe 4) erzählt Maisie zuerst auf „How did the show go?“ (Spieltest 15.12.2026)
  { when: (s) => !!s.flags["maisie_table"] && !(STORY.quest && STORY.quest.running(s, "maisie")), t: "\"Studio table's still walking, love. Half bright. Gani checks me limiter every morning like it's a dog that might bite.\"" },
  { when: (s) => !!s.flags["maisie_table"] && !(STORY.quest && STORY.quest.running(s, "maisie")), t: "\"Everybody wants their own Creature walking next. Inya's asked four times. I've said aye four times. I've not said when.\"" },
  { when: (s) => !!s.flags["maisie_table"] && !(STORY.quest && STORY.quest.running(s, "maisie")) && !!(s.vars || {}).maisie_fuse, t: "\"Still got me fuse, love? Good. It's the only part in that tin that ever went to a good home.\"" }
];
scene("talk_maisie_post_placement", {
  steps: [
    ...IN("maisie", "post_placement"),
    { text: "On the porch of bungalow four Maisie has built a workbench out of a door, two crates and an extension cord that runs off along the boardwalk to somewhere nobody has approved." },
    LEARN("maisie_1"),
    MA("\"Projector lamps. The domes chucked out three this afternoon. Perfectly good, just sulking.\" She holds one up to the light. \"Placements were fine. One up, one down.\""),
    LEARN("maisie_x_placement"),
    MA((s) => PL_GAME(s, "maisie", 3) && PL_GAME(s, "maisie", 3).won ? "\"Then the last one up, and all. Robots paid off twice in one day. Unheard of.\"" : "\"Then the last one down. Bill came early, same as me dad's van.\"", { when: (s) => !!PL_GAME(s, "maisie", 3) && PL_GAME(s, "maisie", 3).opp !== "rowan" }),
    MA("\"Then you, last round. You had me fair, love. Me robots ran out of credit and the bill came in all at once.\"", { when: (s) => WON("maisie")(s) && !MA_R3SEEN(s) }),
    MA("\"Then you, last round. I've said me piece about the bill outside the dome, love. It still stands.\"", { when: (s) => WON("maisie")(s) && MA_R3SEEN(s) }),
    Object.assign(LEARN("maisie_4"), { when: WON("maisie") }),
    MA("\"Then you, last round! Sorry, love. For once the bill came due on the other side of the table.\"", { when: (s) => LOST("maisie")(s) && !MA_R3SEEN(s) }),
    MA("\"Then you, last round! I've still not told me dad. I'm saving it for the postcard.\"", { when: (s) => LOST("maisie")(s) && MA_R3SEEN(s) }),
    Object.assign(LEARN("maisie_4"), { when: LOST("maisie") }),
    MA((s) => ["\"And you came out nowt for three, they're saying. Don't fret. First run of owt always smokes a bit.\"",
      "\"One for three, you, they're saying. One's a working prototype, love.\"",
      "\"Two for three, you. That's a machine that mostly works. Best kind.\"",
      "\"And three for three, you! Nathan's been telling the palm trees.\""][WINS(s)], { when: NOPLAY("maisie") }),
    TELL("maisie", "rowan_x_placement_record"),
    MA("\"And the Wildcard off the boat. You looked at me holo like it owed you money. It did, mind. It's a flat old thing.\"", { when: (s) => !!s.flags["maisie_ferry_holo"] }),
    MA("\"I'm in four with Fiona and Leona. Fiona's put lace up already. Leona's unpacked so tidy you'd think nobody lived there.\" A wink. \"And I've got the porch.\""),
    LEARN("maisie_x_dorm", "fiona_x_dorm", "leona_x_dorm"),
    { choice: [
      { text: "\"Need a hand?\"", steps: [
        ME("\"Need a hand?\""),
        MA("\"Hold that a sec.\" She gives you a lamp. \"No — the hot end's the other end. There. Champion.\""),
        LEARN("maisie_habit"),
        { flag: "maisie_bench_held" },
        AFF("maisie", 1, "Held the lamp"),
        MA("\"If you've owt broken, bring it. Best present there is, a broken thing. You know where you are with it.\""),
        LEARN("maisie_like_1") ] },
      { text: "\"Is that extension cord allowed?\"", steps: [
        ME("\"Is that extension cord allowed?\""),
        MA("\"Allowed's a big word, love.\" Cheerfully. \"It's not NOT allowed. Nobody's said owt yet.\""),
        MA("\"Unlike the junction box at Dome Two. Hums flat. I told a man in a lanyard at lunch.\" A shrug. \"He wrote it on his hand and then washed it.\"", { when: (s) => !KNOWS(s, "maisie_x_humming_box") }),
        MA("\"Unlike that junction box at Dome Two. Still humming flat, I'll bet. Nobody's been near it.\" A shrug. \"You heard me say it. That makes two of us who know.\"", { when: (s) => KNOWS(s, "maisie_x_humming_box") }),
        LEARN("maisie_x_humming_box") ] },
      { text: "\"What are you building?\"", steps: [
        ME("\"What are you building?\""),
        MA("\"Today? A bench.\" She pats it. \"After that, a hologram you can shake hands with. Every one on this island's a lantern slide with ambitions.\"", { when: (s) => !KNOWS(s, "maisie_3") }),
        MA("\"Today? A bench.\" She pats it. \"After that, you know what. The one you can shake hands with. I've not gone off it since the boat.\"", { when: (s) => KNOWS(s, "maisie_3") }),
        LEARN("maisie_3", "maisie_want", "maisie_x_holo_flat"),
        NOTE("maisie", "Wants to build a hologram solid enough to shake hands with, and talks about it as a matter of when."),
        { choice: [
          { text: "\"Can that even be done?\"", steps: [
            ME("\"Can that even be done?\""),
            MA("\"Course it can.\" No hesitation at all. \"The question's never if, love. It's when, and what you blow up on the way.\"") ] },
          { text: "\"You can't build that. Nobody can.\"", steps: [
            ME("\"You can't build that. Nobody can.\""),
            MA("\"Can't.\" She says it like a swear word she's not fond of. \"Me dad says 'can't' is just 'haven't yet' with its coat on.\" Brisk, and a shade cooler. \"Pass us that lamp, love.\""),
            LEARN("maisie_dislike_1"),
            AFF("maisie", -1, "Told her she can't") ] },
          { text: "\"I'd shake its hand.\"", steps: [
            ME("\"I'd shake its hand.\""),
            MA("\"You'll be first in the queue, then.\" A grin. \"Second. I'm first. I'm building it.\""),
            AFF("maisie", 1, "Believed in the hologram") ] }
        ] } ] }
    ] },
    MA("\"Supper's at six, love. I'm told there's a pepper mill. I'm told it's temperamental.\""),
    ...OUT("maisie", "post_placement"),
    MA("\"Mind the cord, love.\"")
  ]
});

scene("talk_maisie_evening1", {
  steps: [
    ...IN("maisie", "evening1"),
    { when: (s) => !SUPPED(s), jump: "before" },
    { text: "Maisie is on her back half inside the washing machine in the laundry bungalow, goggles down, talking to it." },
    MA("\"It's been eating socks since before we were born. I'm having words.\" A clank. \"Pepper mill's back together, by the way. Mostly. There's a spare bit.\""),
    LEARN("maisie_2"),
    MA("\"Did you see Fiona say grace? Proper deep. Mama nearly cried. Then I set the pepper mill off and she nearly cried a different way.\""),
    { choice: [
      { text: "\"Hold anything for you?\"", steps: [
        ME("\"Hold anything for you?\""),
        MA("\"Hold that a sec.\" A spanner, warm from her hand. \"And when I say 'now', push the drum. Gently. Like it's a sheep.\""),
        { text: "You push the drum like it's a sheep. Something inside goes clunk, then hums, then hums properly." },
        MA("\"There. Hear that? That's a machine that's been listened to.\" She sits up, delighted. \"Tea after. Strong. Bench-side company's the best kind.\""),
        LEARN("maisie_like_6"),
        { flag: "maisie_bench_held" },
        AFF("maisie", 1, "Helped with the machine") ] },
      { text: "\"How are the roommates?\"", steps: [
        ME("\"How are the roommates?\""),
        MA("\"Grand. Fiona's lit a candle in the window and Leona's read the fire notice twice. Between them we're safe and spooky.\""),
        MA("\"I like them. I reckon Fiona's funnier than she lets on, and Leona's sharper. Ask me again in a week; I've only had 'em since this morning. I'm exactly what I let on.\"") ] },
      { text: "Give the drum a helpful shove while her arm is still inside.", steps: [
        { text: "You reach past her and turn the drum a quarter turn to help." },
        MA("\"WHOA —\" Her arm comes out of the machine like it's been stung. \"Never move a machine when somebody's hand's in it. Never, love. Not a quarter inch.\""),
        { text: "She is white about the mouth for a moment. Then, more gently:" },
        MA("\"Sorry. Shouted. No harm done.\" A breath. \"But never.\""),
        AFF("maisie", -1, "Moved the machine with her arm in it") ] },
      { text: "\"Does it really eat socks?\"", steps: [
        ME("\"Does it really eat socks?\""),
        MA("\"Eleven in the drum. Odd ones, every one.\" Darkly. \"It's been keeping the other halves somewhere. I'll find 'em.\"") ] }
    ] },
    MA("\"Board goes up at quarter to eight, they say. I'll be there to watch the flaps go. Till then, this machine and me have an understanding to finish.\""),
    { jump: "out" },
    { label: "before" },
    MA("\"Supper! I can smell it from here. Hang on, love. Let me just finish this nut.\""),
    { label: "out" },
    ...OUT("maisie", "evening1", 4),
    MA("\"Spare bit,\" she says, and holds it up. \"Every machine's got one.\"")
  ]
});

scene("talk_maisie_day2", {
  steps: [
    ...IN("maisie", "day2"),
    { when: (s) => s.minutes < 660, jump: "early" },
    MA("\"Orientation took us round the Trial Domes. There's a whole plant under the floor, love. The hologram works. Professor Helical caught me looking down the grate.\""),
    LEARN("maisie_x_plant_grate"),
    MA("\"I'm going back. With a reason, next time.\" A grin. \"I'll find one.\""),
    { choice: [
      { text: "\"What's down there?\"", steps: [
        ME("\"What's down there?\""),
        MA("\"Lenses, coolant, cable like spaghetti. It hums, and not like it's meant to.\" Her hands sketch it in the air. \"Like it's got summat to say and nobody's asked.\""), LEARN("maisie_x_plant_hum"),
        { choice: [
          { text: "\"Maybe it just wants listening to.\"", steps: [
            ME("\"Maybe it just wants listening to.\""),
            MA("\"Aye.\" Delighted. \"That's what I said to the grate. Helical looked at me like I'd licked it.\"") ] },
          { text: "\"Want me to keep watch while you get the guard off for a proper look?\"", steps: [
            ME("\"Want me to keep watch while you get the guard off for a proper look?\""),
            MA("\"Guard stays on, love.\" Kind enough, but she stops sketching. \"Somebody screwed it there for a reason. I'd want to know the reason before I took it off.\""),
            LEARN("maisie_dislike_4"),
            AFF("maisie", -1, "Offered to help me get the guard off") ] }
        ] } ] },
      { text: "\"You'll get yourself thrown out, poking about down there.\"", steps: [
        ME("\"You'll get yourself thrown out, poking about down there.\""),
        MA("\"Folk keep telling me that.\" Cheerful enough, but the grin goes a size smaller. \"Nobody's told me WHY not, mind. Till somebody does, it's just a door.\""),
        LEARN("maisie_dislike_2"),
        AFF("maisie", -1, "Told her to stop without a why") ] },
      { text: "\"Did you see the board?\"", steps: [
        ME("\"Did you see the board?\""),
        MA("\"Aye. Me name's in the middle.\" Untroubled. \"Middle's grand. Nobody looks at the middle. You can get on with things.\""),
        { choice: [
          { text: "\"You could borrow proper kit off the top lot. Bet they've got better gear than whatever you brought from home.\"", steps: [
            ME("\"You could borrow proper kit off the top lot. Bet they've got better gear than whatever you brought from home.\""),
            MA("\"Me iron's older than me, love, and it's never once lied to me.\""),
            { text: "She pats her toolroll, the way some people pat a dog that has just been insulted." },
            AFF("maisie", -1, "Talked down my tools") ] },
          { text: "\"Get on with what?\"", steps: [
            ME("\"Get on with what?\""),
            MA("\"Whatever wants fixing.\" A shrug. \"Summat always does.\"") ] }
        ] } ] }
    ] },
    ...OUT("maisie", "day2"),
    ...POOL("maisie", P_MAISIE),
    { end: true },
    { label: "early" },
    MA((s) => s.minutes < 465 ? "\"Board goes at quarter to eight. I'm going to watch the flaps go. Little motors, every one of 'em. Gorgeous.\"" : "\"Did you hear the board go? A hundred and forty-four flaps, little motors, every one of 'em. Gorgeous.\" A dreamy pause. \"Me name's in the middle. I wasn't looking.\""),
    { when: UPK(), ...MA((s) => "\"And " + UP(s).t + ". I'm hoping ours goes past summat with a fuse box.\"") },
    { time: 2 }
  ]
});

// Ortsfassungen (99-talk-route.js): die Grundfassung oben erzählt ab elf von den Trial Domes (Tour-Station 12:14) und spielt darum
// in der Mess (Mittagspause der Tour); an jedem anderen Ort des Tages ein eigenes Gespräch (Quad: Board am Morgen, Brunnen in Pause 1)
STORY.talkHome.maisie_day2 = ["cafeteria"];
scene("talk_maisie_day2@chuck_workshop", {
  steps: [
    ...HERE("maisie", "day2@chuck_workshop",
      "Behind the workshops, outside a bolted half-door, Maisie sits on an upturned crate with her goggles pushed up and half a projector lamp in her lap, listening to something tick inside.",
      "Behind the workshops, outside a bolted half-door, a girl in welding goggles and oily overalls sits on an upturned crate with half a projector lamp in her lap, listening to something tick inside."),
    MA("\"Ey up. Shh a sec, love.\" She tilts her head toward the door. \"Hear that? Summat in there's keeping time. Not a clock. Better than a clock.\""),
    MA("\"Nobody's opened up yet. I've been here since half six. I'm not breaking in, mind. I'm just being nearby. In case.\""),
    MA("\"Board's at quarter to eight. I'll go and watch the flaps after. Can't miss the flaps.\""),
    { choice: [
      { text: "Sit on the step beside her and listen.", steps: [
        { text: "You sit. For a minute neither of you says a word. Inside, something ticks, stops, and starts again a hair faster." },
        MA("Her eyes go wide. \"Did you hear that? It corrected itself.\" Very quietly: \"That's a proper machine, that is.\""),
        AFF("maisie", 2, "Sat and listened to the workshop with her"),
        NOTE("maisie", "Sits outside the bolted workshop behind the Design Lab first thing in the morning, listening to the machines inside.") ] },
      { text: "\"What's wrong with the lamp?\"", steps: [
        ME("\"What's wrong with the lamp?\""),
        MA("\"Nowt much. A cracked lead and a bad attitude.\" She taps it. \"Solder for the lead. Patience for the attitude. Hold that a sec.\""),
        { text: "She hands you the lamp, does something quick with a screwdriver, and takes it back as if it had never left her." } ] },
      { text: "\"Want me to knock? Somebody might be up.\"", steps: [
        ME("\"Want me to knock? Somebody might be up.\""),
        MA("\"Nay, leave it, love.\" Gently, quick. \"Bolted means somebody wants it bolted. You don't knock on a man's workshop at seven. That's like waking a kettle.\""),
        AFF("maisie", -1, "Offered to knock on the bolted door") ] }
    ] },
    ...OUT("maisie", "day2@chuck_workshop"),
    MA("\"Still ticking, love.\" She doesn't look away from the door. \"I'll go and watch the flaps in a minute. Nearly.\""),
    { time: 1 }
  ]
});
const MA_BOARD = (s) => s.minutes < 600;   // Quad: vor der Orientation am Board, sonst in der ersten Tour-Pause am Brunnen
scene("talk_maisie_day2@quad", {
  steps: [
    ...HERE("maisie", "day2@quad",
      (s) => MA_BOARD(s) ? "At the side of the board, away from the crowd reading names, Maisie has her cheek almost against the casing, listening to the flaps as they settle." : "By the fountain on the Quad, while the rest of the tour finds shade, Maisie lies on her back on the warm stone with her head under the lip of the basin, looking up at a pipe.",
      (s) => MA_BOARD(s) ? "At the side of the board, away from the crowd reading names, a girl in welding goggles has her cheek almost against the casing, listening to the flaps as they settle." : "By the fountain on the Quad, while the rest of the tour finds shade, a girl in welding goggles lies on her back with her head under the lip of the basin, looking up at a pipe."),
    MA("\"A hundred and forty-four flaps, love, and every one with its own little motor. You can hear which ones are tired.\"", { when: MA_BOARD }),
    MA("\"Third column down, somebody's R sticks.\" Not really a question: \"Nobody's going to fix that, are they.\"", { when: MA_BOARD }),
    MA("\"Fountain's got a pump in the plinth. Cheap one. Doing its best.\" A fond pat on the stone. \"Somebody's put it on a timer and forgot to tell it about the heat.\"", { when: (s) => !MA_BOARD(s) }),
    MA("\"And that hologram table down in the Lecture Hall pit, love. Somebody's going to have to look at that an' all.\"", { when: (s) => !MA_BOARD(s) }),
    { choice: [
      { text: "\"Shouldn't you leave it alone? It's not yours.\"", steps: [
        ME("\"Shouldn't you leave it alone? It's not yours.\""),
        MA("\"I'm not touching, love. I'm listening.\" Cheerful enough, but she sits back a little. \"Nobody owns listening. Not yet, anyroad.\""),
        AFF("maisie", -1, "Told her to leave it alone") ] },
      { text: "\"Show me what you're listening to.\"", steps: [
        ME("\"Show me what you're listening to.\""),
        { text: "She grabs your sleeve and pulls you down to her level. \"There. Hear it? That little catch in the middle.\" You hear it. You think you hear it." },
        MA("She beams as if you had passed an exam. \"Now you'll never not hear it. Sorry, love.\""),
        AFF("maisie", 2, "Listened to the machine with her"),
        NOTE("maisie", "Listens to machines the way other people listen to music, and can hear which part of one is tired.") ] },
      { text: "\"Could you fix it?\"", steps: [
        ME("\"Could you fix it?\""),
        MA("\"Course I could. Question is whether anybody wants it fixing.\" She thinks about that. \"Folk get used to a thing being a bit wrong. Then they miss it when it's right.\"") ] }
    ] },
    ...OUT("maisie", "day2@quad"),
    MA((s) => MA_BOARD(s) ? "\"Third column, love. Listen for the R.\"" : "\"Still pumping.\" From under the basin. \"Arena at five past. I'll be there. I'll be wet.\""),
    { time: 1 }
  ]
});
scene("talk_maisie_day2@gym", {
  steps: [
    ...HERE("maisie", "day2@gym",
      "In the shade by the gym Maisie has her ear pressed to the white wall of the pool house, eyes shut, as if listening to somebody's heart.",
      "In the shade by the gym a girl in welding goggles has her ear pressed to the white wall of the pool house, eyes shut, as if listening to somebody's heart."),
    MA("\"Pool pump. Big lad. Two of 'em, actually, and one's doing all the work.\" She opens her eyes. \"Story of the world, that.\""),
    MA("\"And the studio, love. Three monitors off one feed. I said so. Didn't I say so?\""),
    MA("\"Nurse Moreau's got a bandage on her own thumb. Bet you it's that drawer in her dispensary. It sticks. I could hear it from the door.\""),
    { choice: [
      { text: "\"Which one's the lazy pump?\"", steps: [
        ME("\"Which one's the lazy pump?\""),
        MA("\"Left one. Hums a semitone flat.\" She hums both, badly, to demonstrate. \"Hear that? That's a pump that's given up on itself.\"") ] },
      { text: "\"Don't you ever switch off?\"", steps: [
        ME("\"Don't you ever switch off?\""),
        MA("\"Me? Nay.\" She laughs, then thinks about it, and scratches at a bit of solder on her thumb. \"Folk ask that like it's a fault, love. You don't ask a fridge if it switches off.\""),
        AFF("maisie", -1, "Asked if she ever switches off") ] },
      { text: "\"You should go back and fix that drawer for the nurse.\"", steps: [
        ME("\"You should go back and fix that drawer for the nurse.\""),
        MA("\"Should I?\" She considers it. \"Aye. Thursday, when the doctor's in. He'll be too busy to say no.\" A grin. \"You're a bad influence, love. I like it.\""),
        AFF("maisie", 1, "Encouraged her to fix the nurse's drawer"),
        NOTE("maisie", "Heard the dispensary drawer in the infirmary sticking from the doorway on the tour, and wants to fix it.") ] }
    ] },
    ...OUT("maisie", "day2@gym"),
    MA("\"Left one's still flat, love.\" Ear to the wall. \"Greenhouse at twenty to. I hope it's got a boiler.\""),
    { time: 1 }
  ]
});
scene("talk_maisie_day2@harbor", {
  steps: [
    ...HERE("maisie", "day2@harbor",
      "Down at the harbor Maisie is waist-deep in the boatyard skip, goggles on, handing things out over the side to nobody in particular: a brass cleat, a coil of copper, half an outboard motor.",
      "Down at the harbor a girl in welding goggles is waist-deep in the boatyard skip, handing things out over the side to nobody in particular: a brass cleat, a coil of copper, half an outboard motor."),
    MA("\"Ey up, love! Hold that a sec.\" A brass cleat lands in your hands. \"Best skip on the island, this. The boatmen chuck out stuff that only wants talking to.\""),
    MA("\"This motor, see. They've binned it 'cause it won't start. It won't start 'cause somebody's put a washer in backwards.\" Pityingly: \"Daft. Not the motor. The somebody.\""),
    { choice: [
      { text: "Help her heave the motor out over the edge.", steps: [
        { text: "It is heavier than it looks, and it looks heavy. Between you, you get it onto the quay with only one bad word, which is hers, aimed cheerfully at the motor." },
        MA("\"Grand. That's a team, that is.\""),
        AFF("maisie", 2, "Helped her rescue a motor from the skip"),
        NOTE("maisie", "Rescues motors from the boatyard skip at the harbor in the afternoons; most of them only want one washer turning round.") ] },
      { text: "\"Is it all right to take things out of a skip? Won't the boatmen mind?\"", steps: [
        ME("\"Is it all right to take things out of a skip? Won't the boatmen mind?\""),
        MA("\"They chucked it, love.\" She lets the lid of the skip down with her elbow, a bit firmly. \"Rubbish is the one thing on this island nobody's charging for. Don't go spoiling it.\""),
        AFF("maisie", -1, "Worried the boatmen would mind") ] },
      { text: "\"What will you do with it?\"", steps: [
        ME("\"What will you do with it?\""),
        MA("\"Get it running. Then decide.\" A shrug. \"Half the fun's finding out what a thing wants to be once it's well again.\"") ] }
    ] },
    ...OUT("maisie", "day2@harbor"),
    MA("\"Washer's round the right way now, love.\" A cough from the motor. \"Nearly. Nearly's a start.\""),
    { time: 1 }
  ]
});
scene("talk_maisie_day2@commons_beach", {
  steps: [
    ...HERE("maisie", "day2@commons_beach",
      "On the porch of bungalow four Maisie's workbench is lit by a lamp she has clearly built herself, and she is bent over it with a soldering iron, humming.",
      "On the porch of bungalow four a girl in welding goggles is bent over a workbench with a soldering iron, humming, by the light of a lamp she has clearly built herself."),
    MA("\"Ey up. Mind the cable, love, it's live.\" A pause. \"Well. It's lively.\""),
    MA("\"First night with the bench set up proper. Classes tomorrow, so I've cleaned me iron.\" A grin. \"Closest I come to ironing a shirt.\""),
    { choice: [
      { text: "\"Isn't it a bit late for soldering? People are trying to sleep.\"", steps: [
        ME("\"Isn't it a bit late for soldering? People are trying to sleep.\""),
        MA("\"Is it?\" She looks round at the row, honestly surprised, and turns the iron down. \"Aye. Sorry, love. When me hands are going I forget there's anybody else.\""),
        { text: "She works on very quietly after that, a little deflated." },
        AFF("maisie", -1, "Said it was too late for soldering") ] },
      { text: "\"What are you building?\"", steps: [
        ME("\"What are you building?\""),
        MA("\"Dunno yet.\" Happily. \"It'll tell me. They always do, about halfway.\"") ] },
      { text: "Hold the lamp closer while she works.", steps: [
        { text: "You hold the lamp. She works faster and starts thinking aloud in half-sentences: this goes here, no, there, that's it. When she sits back there is a small neat joint and a smell of hot metal." },
        MA("\"Third hand,\" she says, delighted. \"Best tool there is.\""),
        AFF("maisie", 2, "Held the lamp at her bench"),
        NOTE("maisie", "Works at her bench on the porch of bungalow four after supper, by a lamp she built herself.") ] }
    ] },
    ...OUT("maisie", "day2@commons_beach"),
    MA("\"Mind the cable, love.\" Without looking up. \"Still lively.\""),
    { time: 1 }
  ]
});

scene("talk_maisie_classes", {
  steps: [
    ...IN("maisie", "classes"),
    { when: (s) => s.day === 3 && s.minutes < 540, jump: "pre" },
    MA("\"Table Practicum! Table Four were lagging, so I asked after it, and Professor Helical let me down into the plant under the domes. Fixed him a relay he'd been ignoring for a month.\" Delighted. \"Now I can touch what I like.\""),
    LEARN("maisie_6"),
    MA("\"I asked him straight out if he were Leona's dad.\" A wince. \"He said no. Leona said no. Same 'no', near enough. So I'm leaving it.\""),
    LEARN("leona_4"),
    FEEL("leona", "maisie", -1, "Asked whether Professor Helical is her father"),
    { choice: [
      { text: "\"Did you ask Leona first?\"", steps: [
        ME("\"Did you ask Leona first?\""),
        MA("\"…No.\" She sets the screwdriver down. \"I'll say sorry. She'll say it's fine. She always says it's fine.\""),
        AFF("maisie", 1, "Fair question") ] },
      { text: "\"Careful with the tools down there, yeah? It's not a scrapyard.\"", steps: [
        ME("\"Careful with the tools down there, yeah? It's not a scrapyard.\""),
        MA("\"Is it not.\" A long, level look over the goggles. \"I've been careful with tools since I could hold a spoon, love. I'll be careful with you an' all, if you like.\""),
        LEARN("maisie_dislike_7"),
        AFF("maisie", -1, "Talked down to her about tools") ] },
      { text: "\"What does the relay do?\"", steps: [
        ME("\"What does the relay do?\""),
        MA("\"Tells the lamp when to blink. It were blinking late, so all the Heroes on Table Four came on a tick after you played them.\" She snaps her fingers. \"Not any more.\""),
        NOTE("maisie", "Earned her way into the hologram plant under the Trial Domes in her first week.") ] },
      { text: "\"Club Fair this afternoon.\"", when: (s) => s.day === 3, steps: [
        ME("\"Club Fair this afternoon.\""),
        MA("\"Half two! The Top Deck's got a stall with a projector, they say. I'll be stood next to it, in case.\"") ] },
      { text: "\"Bonfire tonight.\"", when: (s) => s.day === 5, steps: [
        ME("\"Bonfire tonight.\""),
        MA("\"I'm stringing lights in the palms. Off our circuit. Don't tell Mama.\" A wink. \"Fire's at quarter to seven. Lights at seven, if the cord reaches.\"") ] }
    ] },
    ...OUT("maisie", "classes"),
    ...POOL("maisie", P_MAISIE),
    { end: true },
    { label: "pre" },
    MA("\"First bell at twenty to nine, love. Table Practicum's in the domes after dinner, and the plant that runs the lot is right underneath.\" She rubs her hands together. \"Underneath.\""),
    { time: 2 }
  ]
});

scene("talk_maisie_club_fair", {
  steps: [
    ...IN("maisie", "club_fair"),
    { when: AT_FAIR, text: "At the stall of The Top Deck, the campus stream, a projector has died, and Maisie is elbow-deep in it." },
    MA((s) => AT_FAIR(s) ? "\"Their projector packed up ten minutes into the fair, so I'm Top Deck now, apparently. If I fix it I get a crew badge.\" A clank. \"I'm fixing it.\""
      : "\"The Top Deck's projector packed up ten minutes into the fair, so I was Top Deck for the afternoon, apparently. Fixed it, an' all. Crew badge.\""),
    MA("\"Joined the AV crew and the stage lights an' all. The stage has got a dimmer board older than me mum. I'm in love.\""),
    LEARN("maisie_x_clubs"),
    { choice: [
      { text: "\"Hold anything for you?\"", when: AT_FAIR, steps: [
        ME("\"Hold anything for you?\""),
        MA("\"Hold that a sec.\" A screwdriver, a fuse and a biscuit, in that order. \"Not the biscuit. The biscuit's mine.\""),
        LEARN("maisie_habit"),
        { flag: "maisie_bench_held" },
        AFF("maisie", 1, "Held the screwdriver") ] },
      { text: "\"Is it safe to work on that plugged in?\"", when: AT_FAIR, steps: [
        ME("\"Is it safe to work on that plugged in?\""),
        MA("\"No.\" At once, and approving. \"Good question. That's why it isn't.\" She lifts the loose plug to show you. \"Ta for asking. Most folk don't.\""),
        LEARN("maisie_like_7"),
        AFF("maisie", 1, "Asked if it was safe") ] },
      { text: "Reach in to help with the wire she's working on.", when: AT_FAIR, steps: [
        { text: "You reach into the projector to steady the wire for her." },
        MA("\"Hands OFF the board, love —\" Sharp, and fast. \"Iron's hot. Touch a joint mid-solder and I've got your finger and you've got me joint.\""),
        { text: "She checks the joint, then your finger, in that order." },
        MA("\"Champion. No harm.\" A breath. \"Ask first. Always ask first.\""),
        LEARN("maisie_dislike_5"),
        AFF("maisie", -1, "Touched the bench mid-solder") ] },
      { text: "\"When's The Top Deck on?\"", steps: [
        ME("\"When's The Top Deck on?\""),
        MA("\"Season starts next week, they said. Live from the studio. Studio audience and all.\" Proudly. \"With a projector that works. Thanks to me.\"") ] }
    ] },
    ...OUT("maisie", "club_fair"),
    ...POOL("maisie", P_MAISIE)
  ]
});

scene("talk_maisie_bonfire", {
  steps: [
    ...IN("maisie", "bonfire"),
    { when: AT_FIRE, jump: "fire" },
    MA("\"The fairy lights stayed up all night at the bonfire, love. One went.\" Proud. \"That's ninety-five percent, that. Me dad'd frame it.\""),
    LEARN("maisie_x_fairy_lights"),
    MA("\"Town today, if you're going. Carts from the main gate on the hour till twelve. There's a pawn shop on Main Street, I'm told. I'm told it's got a helmet.\"", { when: (s) => s.day === 6 }),
    { jump: "end" },
    { label: "fire" },
    { text: "Maisie is halfway up a palm trunk with a string of bulbs over her shoulder and the extension cord in her teeth." },
    MA("\"Fairy lights! Off the bungalow four circuit. Don't tell Mama. Don't tell Fiona either, she likes it dark.\""),
    LEARN("maisie_x_fairy_lights", "fiona_like_4"),
    { text: "The bulbs come on all along the leaning palms, warm and yellow. One pops." },
    MA("\"There. Look at that. Lovely.\" A beat. \"…Mostly lovely.\""),
    { choice: [
      { text: "Hold the trunk steady and pass her a spare bulb.", steps: [
        { text: "You lean your whole weight against the palm and hold a bulb up over your head. A small oily hand comes down, takes it, and comes down again with the dead one." },
        MA("\"Ta, love. Quarter turn, and don't breathe.\" The gap in the row blinks, thinks about it, and lights. \"There she is. All of 'em. Nobody'll ever notice, and that's how you know it's done right.\""),
        AFF("maisie", 1, "Held the palm tree still") ] },
      { text: "Keep an eye out for Mama.", steps: [
        { text: "You stand where the path comes down from the row, looking as much as you can like somebody who has never seen an extension cord." },
        { text: "Mama comes past with a tray of buns. She looks at the lights, then at the cord, then at you. She says the lights are very pretty, and that she hopes nobody is up a tree." },
        MA("\"She knows, doesn't she?\" says the top of the palm, when she's gone. \"Aye. She knows.\""),
        AFF("maisie", 1, "Kept lookout for Mama") ] },
      { text: "\"Leave the dead one. It's only one bulb.\"", steps: [
        ME("\"Leave the dead one. It's only one bulb.\""),
        MA("\"Only one.\" She looks along the row, all lit, at the one dark gap. \"That's the one I'll see all night, love.\" She starts climbing again.") ] }
    ] },
    { label: "end" },
    ...OUT("maisie", "bonfire"),
    ...POOL("maisie", P_MAISIE)
  ]
});

scene("talk_maisie_town", {
  steps: [
    ...IN("maisie", "town"),
    { when: ALL(TOWNDAY, (s) => s.minutes < 780), text: "Maisie has her nose against the window of Second Draw Pawn and Loan, where a brass diving helmet sits among the guitars." },
    MA("\"A diving helmet in the pawn shop. Brass. Real glass. He wants sixty for it.\" A sigh. \"I've got eleven and a winch.\""),
    MA("\"Me dad'd have it off him for twenty and a story. He does that. Talks till they give him things.\""),
    LEARN("maisie_x_dad_talker"),
    { choice: [
      { text: "\"Tell me about your dad.\"", steps: [
        ME("\"Tell me about your dad.\""),
        MA("\"Scrapyard, up north. A van that only starts if you swear at it in the right order. He taught me the order.\" She taps her goggles. \"Built me first projector out of a car headlamp when I were eleven.\""),
        LEARN("maisie_5"),
        AFF("maisie", 1, "Asked about her dad"),
        NOTE("maisie", "Grew up in a scrapyard up north, and built her first projector from a car headlamp at eleven.") ] },
      { text: "\"Sixty for an old helmet? It's junk.\"", steps: [
        ME("\"Sixty for an old helmet? It's junk.\""),
        MA("\"Junk's what folk call owt they can't see the inside of.\" A last long look through the glass. \"It's not junk, love. It's waiting.\""),
        AFF("maisie", -1, "Called the helmet junk") ] },
      { text: "\"What would you do with a diving helmet?\"", steps: [
        ME("\"What would you do with a diving helmet?\""),
        MA("\"Wear it, love. Obviously.\" A thoughtful pause. \"Then take it apart.\"") ] },
      { text: "\"Going to the Night Market?\"", when: (s) => s.day === 6 && s.minutes < 1290, steps: [
        ME("\"Going to the Night Market?\""),
        MA("\"Wouldn't miss it. A hundred lanterns and not one of 'em wired. It's like a museum.\" A pause. \"Last cart's half nine. I'll be on it. Probably. Mostly.\"") ] },
      { text: "\"Beach Day this afternoon.\"", when: (s) => s.day === 7, steps: [
        ME("\"Beach Day this afternoon.\""),
        MA("\"From two, at the cove. The lifeguard's got a radio. I've had me eye on it.\"") ] }
    ] },
    ...OUT("maisie", "town"),
    ...POOL("maisie", P_MAISIE)
  ]
});

scene("talk_maisie_beach", {
  steps: [
    ...IN("maisie", "beach"),
    { when: (s) => s.day === 7 && s.minutes < 840, jump: "pre" },
    { when: AT_COVE, text: "On a towel near the lifeguard chair, Maisie has the lifeguard's radio open and its insides laid out in rows, like surgery." },
    MA("\"The lifeguard's radio packed up at Driftwood Cove, so I'm on it. Salt in the contacts. Sea gets in everything.\""),
    LEARN("maisie_2"),
    MA("\"Fiona came, an' all. Under a black umbrella, with sun cream on her sun cream.\" Warmly. \"I'm dead proud of her.\"", { when: MET_("fiona") }),
    Object.assign(LEARN("fiona_dislike_5", "maisie_like_8"), { when: MET_("fiona") }),
    { choice: [
      { text: "\"Will it work again?\"", steps: [
        ME("\"Will it work again?\""),
        MA("\"Course it will. It just wants drying out and talking to.\" A pat. \"Same as most of us after a beach.\"") ] },
      { text: "\"Can't the lifeguard just get a new one?\"", steps: [
        ME("\"Can't the lifeguard just get a new one?\""),
        MA("\"A new one.\" Pained, as if you'd suggested drowning a kitten. \"There's nowt wrong with this one, love. It's just got sand in its feelings.\" She bends back over the contacts, a bit pointedly."),
        AFF("maisie", -1, "Wanted to throw the radio away") ] },
      { text: "\"Aren't you going in?\"", steps: [
        ME("\"Aren't you going in?\""),
        MA("\"With a lid off? Never turn your back on owt with its lid off, love, me dad says.\" She wiggles her bare toes. \"I were in up to me knees before. It's like bathwater. You could do your pots in it.\"") ] }
    ] },
    ...OUT("maisie", "beach"),
    ...POOL("maisie", P_MAISIE),
    { end: true },
    { label: "pre" },
    MA("\"Beach Day! From two, love. I'm bringing a towel, a screwdriver and a bag of sweets. One of 'em will come in handy.\""),
    { time: 2 }
  ]
});

scene("talk_maisie_week2", {
  steps: [
    ...IN("maisie", "week2"),
    { when: (s) => s.day === 8 && s.minutes < 465, jump: "pre" },
    MA("\"Sheet's out. I'm up two and down two. Me dad'd call that holding steady.\""),
    LEARN("maisie_x_week1_steady"),
    MA("\"And the porch bench is legal now. Mama signed a form.\" A pause. \"I wrote the form.\""),
    LEARN("maisie_x_bench_legal"),
    { choice: [
      { text: "\"Built the hologram yet?\"", when: (s) => KNOWS(s, "maisie_3"), steps: [
        ME("\"Built the hologram yet?\""),
        MA("\"Give us a week, love.\" A beat, and an honest grin. \"Give us a year.\""),
        { choice: [
          { text: "\"I'll want the first look.\"", steps: [
            ME("\"I'll want the first look.\""),
            MA("\"You'll get the second. Leona gets the first. She doesn't jump when things go bang.\"") ] },
          { text: "\"Save yourself the bother. They sell sealed projector kits in town. Plug in, done.\"", steps: [
            ME("\"Save yourself the bother. They sell sealed projector kits in town. Plug in, done.\""),
            MA("\"Sealed.\" She turns the word over like a dud fuse. \"If I can't open it I don't own it, love. I'm just renting it off a sticker.\""),
            LEARN("maisie_dislike_3"),
            AFF("maisie", -1, "Suggested a sealed kit") ] }
        ] } ] },
      { text: "\"Need a hand at the bench?\"", when: (s) => !!s.flags["maisie_bench_held"], steps: [
        ME("\"Need a hand at the bench?\""),
        MA("\"Always. You hold things the right way round now. That's rarer than you'd think.\""),
        AFF("maisie", 1, "Came back to help") ] },
      { text: "\"What's on this week?\"", steps: [
        ME("\"What's on this week?\""),
        MA((s) => UP(s) ? "\"" + CAP(UP(s).t) + ". And whatever breaks, love. Summat always breaks.\"" : "\"Whatever breaks, love. Summat always breaks. That's my calendar.\"") ] }
    ] },
    ...OUT("maisie", "week2"),
    ...POOL("maisie", P_MAISIE),
    { end: true },
    { label: "pre" },
    MA("\"Printed sheet goes up at quarter to eight! I'm going to have a look at the paper. Proper press, that.\""),
    { time: 2 }
  ]
});

scene("talk_maisie_tod", {
  steps: [
    ...IN("maisie", "tod"),
    MA("\"Me neck's broke, love. I fell asleep on Leona at Fiona's game.\" A rueful rub. \"She let me. For an hour. I've said sorry four times and she says it's fine every time.\""),
    LEARN("maisie_x_slept_on_leona"),
    FEEL("maisie", "leona", 1, "Let her sleep on her shoulder at Truth or Dare"),
    { choice: [
      { text: "\"Want me to have a word with her? Make sure she's not just being polite?\"", steps: [
        ME("\"Want me to have a word with her? Make sure she's not just being polite?\""),
        MA("\"No, love.\" Gently, and quite firmly. \"That's between me and her. I'd rather she told me than told you.\""),
        AFF("maisie", -1, "Offered to check with Leona behind my back") ] },
      { text: "\"Then it's fine, Maisie.\"", steps: [
        ME("\"Then it's fine, Maisie.\""),
        MA("\"That's what she said.\" A sheepish grin. \"Five times, now.\"") ] }
    ] },
    MA("\"And you asked me a truth and I told it. Don't make it sad, mind.\" She means it kindly.", { when: (s) => !!s.flags["tod_asked_maisie"] }),
    MA("\"Your dare, though.\" A grin. \"Not bad, love. Not bad at all.\"", { when: (s) => !!s.flags["tod_dared_maisie"] }),
    MA("\"And Fiona. At the end.\" Quiet, for her. \"She lights that candle every night and I never once asked her why. I'm a right idiot sometimes.\"", { when: (s) => !!s.flags["tod_fiona_secret"] }),
    { when: UPK(), ...MA((s) => "\"Anyway. " + CAP(UP(s).t) + ". Life goes on, neck or no neck.\"") },
    ...OUT("maisie", "tod"),
    ...POOL("maisie", P_MAISIE)
  ]
});

// ════════ FIONA (Bungalow 4) ════════
const P_FIONA = [
  { when: UPK(), t: (s) => "\"" + CAP(UP(s).t) + ".\" A pause, placed with care. \"I mention it so that nobody can say they were not warned.\"" },
  { when: (s) => s.minutes >= 840 && s.minutes < 1260 && s.location !== "library", t: "\"I am usually in the Library after six, in the corner by the old atlases. It is the only dark corner on this island.\"" },
  { when: AFTN, t: "\"The sun again.\" Low and slow. \"It is very persistent. I admire that in a thing, if not in a sun.\"" },
  { when: (s) => s.minutes >= 1260, t: "\"The candle is lit and the row is quiet. This is the best hour, Rowan Vance. Do not spend it on me.\"" },
  "\"The ladder is only a list of names in order.\" A slow tilt of the head. \"Every churchyard has one.\"",
  "\"I lost a game to a deck that does nothing but return things to the hand.\" A pause. \"It felt like being tidied away.\"",
  { when: MET_("sammy"), t: "\"Mr. Counts is usually ten steps behind me. If you are looking for him, turn round.\"" },
  { when: MORN, t: "\"Good morning.\" As if confirming a rumor. \"I am told they happen every day here.\"" },
  // Maisie, Mitbewohnerin in Bungalow 4 (Spielgestalter 9.12.2026: fester Teil von Fionas Alltag, auf der Route prominent; k68)
  { when: (s) => s.day >= 9 && !!s.flags["met_maisie"], t: "\"Maisie has rewired our kettle so that it sings when it boils. Nobody asked it to sing.\" A pause. \"It sings in a minor key, at least.\"" },
  { when: (s) => !!s.flags["mf_toaster_gift"], t: "\"Maisie wears the sleeves I knitted her to bed.\" A slow blink. \"I asked her why. She said one never knows.\"" },
  { when: RROUTE("fiona"), t: "\"Maisie asks after you every evening, Rowan Vance. As though you were a machine I had brought home on approval.\"" },
  { when: ALL(RROUTE("fiona"), (s) => s.day >= 17 && s.day <= 23 && !(s.scenesDone || {})["fiona_porch_supper"]), t: "\"Supper on our porch, Rowan Vance. Any evening this week, at half past seven.\" A pause. \"Maisie is cooking. I apologize in advance.\"" },
  { when: (s) => !!(s.scenesDone || {})["fiona_porch_supper"], t: "\"Maisie has written you up in her notebook, Rowan Vance. 'Guests: satisfactory.' It is the only entry. She is very proud of it.\"" }
];
// Rowan hat Fionas Satz zum gemeinsamen Spiel schon gleich danach gehört (pl2_fiona, 47-placement-afternoon.js)
const FI_SEEN = (s) => KEY("fiona", s) === "placement_r2" && !!(s.scenesDone || {})["pl2_fiona"];
scene("talk_fiona_post_placement", {
  steps: [
    ...IN("fiona", "post_placement"),
    { text: "In the shade of the palms at the east end of the cove, where the bonfire pit is only a ring of black stones and cold ash, Fiona sits very straight on a log under a parasol of black lace." },
    LEARN("fiona_1"),
    T("fiona", "\"Rowan Vance. You have survived the placements.\" A pause, placed with care. \"Most people do. It is the ones who don't that make the stories.\""),
    LEARN("fiona_habit"),
    { when: (s) => WON("fiona")(s) && !FI_SEEN(s), say: "fiona", text: "\"My demons and I are not speaking, after this afternoon. I have been sitting here deciding whether to forgive them.\"" },
    { when: (s) => WON("fiona")(s) && FI_SEEN(s), say: "fiona", text: "\"I have decided about my demons.\" A pause. \"I forgive them. You, I am still considering.\"" },
    Object.assign(LEARN("fiona_4"), { when: WON("fiona") }),
    { when: (s) => LOST("fiona")(s) && !FI_SEEN(s), say: "fiona", text: "\"I did warn you. Things that are thrown away come back. It is not a threat. It is a deck.\"" },
    { when: (s) => LOST("fiona")(s) && FI_SEEN(s), say: "fiona", text: "\"You have been warned once today about things that come back.\" A slow blink. \"I shan't do it twice. Twice would be a threat.\"" },
    Object.assign(LEARN("fiona_4"), { when: LOST("fiona") }),
    { when: NOPLAY("fiona"), say: "fiona", text: "\"I buried Mr. Counts in the first round. Gently. He thanked me afterwards, which I found rather moving.\"" },
    Object.assign(LEARN("fiona_x_placement", "sammy_x_placement"), { when: NOPLAY("fiona") }),
    { when: NOPLAY("fiona"), say: "fiona", text: (s) => ["\"And you, I hear, went three for nothing.\" Not unkind. \"A clean slate. Undertakers are very fond of those.\"",
      "\"And you, I hear, took one in three. One is enough to be remembered by.\"",
      "\"And you, I hear, took two in three. Respectable. Like a good oak coffin.\"",
      "\"And you, I hear, took all three. Mr. Whisper has been announcing it to the palms.\""][WINS(s)] },
    TELL("fiona", "rowan_x_placement_record"),
    { when: (s) => !!s.flags["fiona_ferry_candle"], say: "fiona", text: "\"You saw me light the candle earlier.\" A slow blink. \"You did not ask about it. That was well done.\"" },
    T("fiona", "\"Bungalow four. Maisie Voltage and Leona Helical, and a window I have already improved with lace.\" A pause. \"Maisie unpacked a soldering iron before her pillow. I expect she will set fire to something before supper, and that Leona will notice first.\""),
    LEARN("fiona_x_dorm", "maisie_x_dorm", "leona_x_dorm"),
    { choice: [
      { text: "\"Why the parasol?\"", steps: [
        ME("\"Why the parasol?\""),
        T("fiona", "\"I burn. It is very undignified. A pale girl in black, peeling like a gull.\""), LEARN("fiona_dislike_5"),
        T("fiona", "\"I have already sent my mother a postcard. 'Arrived. Sunny. Regrettable.'\" The corner of her mouth moves. \"She will frame it.\"", { when: (s) => !KNOWS(s, "fiona_x_postcard_home") }),
        T("fiona", "\"You have heard about the postcard.\" A slow blink. \"I have since sent a second: 'Parasol holding.' She will frame that too.\"", { when: (s) => KNOWS(s, "fiona_x_postcard_home") }),
        LEARN("fiona_x_postcard_home") ] },
      { text: "\"Do you always sit next to ash?\"", steps: [
        ME("\"Do you always sit next to ash?\""),
        T("fiona", "\"Ash is honest. Everything ends up as it, and it doesn't pretend otherwise.\" A slow tilt of the head. \"Also, it is the only shade on this beach.\""),
        AFF("fiona", 1, "Unfazed"),
        { choice: [
          { text: "\"It's also very hard to get out of trousers.\"", steps: [
            ME("\"It's also very hard to get out of trousers.\""),
            { text: "Something happens at the corner of her mouth. It is put away at once, like a letter into a drawer." },
            T("fiona", "\"…That,\" she says, very low, \"is also true.\" A pause. \"Please don't do that again in front of people. I have a reputation.\""),
            LEARN("fiona_like_3"),
            AFF("fiona", 1, "Matched her deadpan") ] },
          { text: "\"Cheerful.\"", steps: [
            ME("\"Cheerful.\""),
            T("fiona", "\"I try.\" Gravely. \"Nobody ever believes me.\"") ] }
        ] } ] },
      { text: "\"Cheer up. Try a smile, it's a lovely day.\"", steps: [
        ME("\"Cheer up. Try a smile, it's a lovely day.\""),
        T("fiona", "\"No.\" A pause, placed with great care. \"I have been asked to smile by uncles, teachers and a man selling ice cream. I did not do it for them either.\""),
        LEARN("fiona_dislike_4"),
        AFF("fiona", -2, "Told her to smile") ] },
      { text: "\"How are your roommates?\"", steps: [
        ME("\"How are your roommates?\""),
        { when: (s) => !KNOWS(s, "fiona_x_shortbread"), say: "fiona", text: "\"I have known them four hours. I brought shortbread, earplugs and a spare candle for each of them, in case.\" Low. \"One should arrive prepared for the living as well as the dead.\"" },
        { when: (s) => KNOWS(s, "fiona_x_shortbread"), say: "fiona", text: "\"I have known them four hours. The shortbread has been accepted. The earplugs have not yet been needed.\" Low. \"It is early. One stays prepared.\"" },
        LEARN("fiona_x_shortbread") ] }
    ] },
    T("fiona", "\"Supper is at six. I shall say grace, if nobody else does. Somebody should thank the beans.\""),
    LEARN("fiona_x_says_grace"),
    ...OUT("fiona", "post_placement"),
    T("fiona", "\"Still here,\" she says. \"Like the ash.\"")
  ]
});

scene("talk_fiona_evening1", {
  steps: [
    ...IN("fiona", "evening1"),
    { text: "Fiona sits on the porch of bungalow four with her hands folded. Behind her, on the sill, a candle burns in a jam jar." },
    LEARN("fiona_3"),
    { when: (s) => !SUPPED(s), jump: "before" },
    T("fiona", "\"I said grace. Somebody had to. Mama approved, and Maisie set the pepper mill alight.\" A pause. \"A small fire. A grace-sized fire.\""),
    { when: (s) => !!s.flags["told_row_laundromat"], say: "fiona", text: "\"'I fold sheets.'\" She considers it like a line of verse. \"A good true thing. My mother folds shrouds. It is much the same skill.\"" },
    Object.assign(LEARN("fiona_5"), { when: (s) => !!s.flags["told_row_laundromat"] }),
    { when: (s) => !!s.flags["row_knows_handle"], say: "fiona", text: "\"And you have a second name, it seems. Best_Tarleinn.\" Low. \"I think I prefer the first. It sounds as though it will be remembered.\"" },
    { choice: [
      { text: "\"A candle in a jar. Are you a witch or something?\"", steps: [
        ME("\"A candle in a jar. Are you a witch or something?\""),
        T("fiona", "\"How original.\" Very low, very level. \"Nobody has ever asked me that.\" A pause. \"Except everybody.\""),
        { text: "Behind her the candle goes on burning, unbothered. She is not unbothered." },
        LEARN("fiona_dislike_6"),
        AFF("fiona", -1, "Made the witch joke") ] },
      { text: "\"Why the candle?\"", steps: [
        ME("\"Why the candle?\""),
        T("fiona", "\"One does not light a candle to be seen lighting it.\" A long, considered pause. \"One lights it because it is going to be dark.\""),
        LEARN("fiona_x_candle_philosophy") ] },
      { text: "\"Grace for the beans?\"", steps: [
        ME("\"Grace for the beans?\""),
        T("fiona", "\"Somebody grew them, somebody picked them, Mama cooked them, and we ate them in four minutes. It seemed rude not to mention it.\"") ] },
      { text: "\"Good night, Fiona.\"", steps: [
        ME("\"Good night, Fiona.\""),
        T("fiona", "\"Sleep well.\" A pause. \"People say that as if it were a small thing. It isn't. It is the whole of the night.\"") ] }
    ] },
    { jump: "out" },
    { label: "before" },
    { when: (s) => !KNOWS(s, "fiona_x_says_grace"), say: "fiona", text: "\"Supper. I shall say grace, if nobody else does. Somebody should thank the beans.\"" },
    { when: (s) => KNOWS(s, "fiona_x_says_grace"), say: "fiona", text: "\"Supper. The grace is ready.\" A slow nod toward the kitchen. \"The beans have no idea what is coming.\"" },
    LEARN("fiona_x_says_grace"),
    { label: "out" },
    ...OUT("fiona", "evening1", 4),
    T("fiona", "\"Good night, Rowan Vance.\" Placed like a candle.")
  ]
});

scene("talk_fiona_day2", {
  steps: [
    ...IN("fiona", "day2"),
    { when: (s) => s.minutes < 465, jump: "pre" },
    T("fiona", "\"The board has put all thirty-eight of us in a block at the bottom, like a family plot.\" A pause. \"I am fond of it already.\""),
    { when: (s) => s.minutes >= 570, say: "fiona", text: "\"And the Chancellor spoke for nine minutes at orientation without once mentioning death. I timed it. It is a kind of skill.\"" },
    { when: (s) => s.minutes < 540, say: "fiona", text: "\"Orientation is at nine. I shall sit near the aisle. One should always sit where one can leave.\"" },
    { choice: [
      { text: "\"What were you hoping she'd say?\"", when: (s) => s.minutes >= 570, steps: [
        ME("\"What were you hoping she'd say?\""),
        T("fiona", "\"Only that it happens. People are kinder about it than you would think, said plainly.\" The faintest movement at the corner of the mouth. \"Nobody ever believes me.\""), LEARN("fiona_habit") ] },
      { text: "\"You timed the Chancellor?\"", when: (s) => s.minutes >= 570, steps: [
        ME("\"You timed the Chancellor?\""),
        T("fiona", "\"I time everyone. Services run long. In my family you learn to keep a watch.\""),
        LEARN("fiona_x_times_speeches"),
        NOTE("fiona", "Times speeches out of habit: 'In my family you learn to keep a watch.'") ] },
      { text: "\"Who are you going to challenge first?\"", steps: [
        ME("\"Who are you going to challenge first?\""),
        T("fiona", "\"Somebody who throws things away carelessly.\" A slow look along the Quad. \"There is always one. They are usually wearing white.\"") ] },
      { text: "Do her voice: \"Like a family plot.\"", steps: [
        ME("\"Like a faaamily plooot.\""),
        { text: "Her face does not move at all." },
        T("fiona", "\"Don't.\" It is her ordinary voice, and it is very cold. \"Everybody does the voice. It is never funny the second time, and it was not funny the first.\""),
        LEARN("fiona_dislike_7"),
        AFF("fiona", -2, "Did her voice") ] },
      { text: "\"Family plot?\"", steps: [
        ME("\"Family plot?\""),
        T("fiona", "\"Everyone together, nobody first, a nice view of the people above.\" Gravely. \"I meant it as a compliment.\"") ] }
    ] },
    ...OUT("fiona", "day2"),
    ...POOL("fiona", P_FIONA),
    { end: true },
    { label: "pre" },
    T("fiona", "\"The board turns over at quarter to eight. I am going to watch. There is something very honest about a list of names that changes.\""),
    { time: 2 }
  ]
});

// Ortsfassungen (99-talk-route.js): die Grundfassung oben spielt auf dem Quad (erste Tour-Pause); an jedem anderen Ort des Tages ein eigenes Gespräch
STORY.talkHome.fiona_day2 = ["quad"];
scene("talk_fiona_day2@cafeteria", {
  steps: [
    ...HERE("fiona", "day2@cafeteria",
      "At the end of the long gray table in the Mess Fiona is eating a single pudding with a teaspoon, very slowly, as though it were the last pudding in the world and she had been asked to see it out.",
      "At the end of the long gray table in the Mess a pale girl in black lace is eating a single pudding with a teaspoon, very slowly, as though it were the last pudding in the world."),
    T("fiona", "\"Coconut.\" A pause. \"I have decided to make it last until we are counted. It is the only thing on this tour I control.\""),
    T("fiona", "\"They seat us by collar here, unofficially. Gray by the doors.\" A slow tilt of the head. \"Nearest the exit. I find that very reassuring.\""),
    { choice: [
      { text: "\"You'll be left behind at that rate. Want me to finish it for you?\"", steps: [
        ME("\"You'll be left behind at that rate. Want me to finish it for you?\""),
        T("fiona", "The teaspoon stops. \"No.\" Low and slow, and for once quite sincere. \"Some things one sees through oneself.\""),
        { text: "She takes the smallest possible spoonful, pointedly." },
        AFF("fiona", -1, "Offered to finish her pudding") ] },
      { text: "Fetch a pudding and a teaspoon and eat yours just as slowly.", steps: [
        { text: "You match her, spoon for spoon. A ridiculous solemnity settles over your end of the table." },
        { text: "Somewhere around the fourth spoonful her composure goes, and the laugh that escapes is an octave higher and entirely ordinary. She clears her throat." },
        T("fiona", "\"…That was beneath us both.\""),
        AFF("fiona", 2, "Made her laugh over pudding"),
        NOTE("fiona", "Ate one pudding as slowly as possible through the lunch break on the tour; laughed, an octave higher, when somebody matched her.") ] },
      { text: "\"Why make it last?\"", steps: [
        ME("\"Why make it last?\""),
        T("fiona", "\"Because afterwards there will be walking. My feet have written to me about it. I have not replied.\"") ] }
    ] },
    ...OUT("fiona", "day2@cafeteria"),
    T("fiona", "\"Still coconut.\" One slow spoonful. \"Still mine.\""),
    { time: 1 }
  ]
});
scene("talk_fiona_day2@gym", {
  steps: [
    ...HERE("fiona", "day2@gym",
      "In the shade by the gym Fiona stands perfectly still under a small black parasol she has produced from somewhere, like a statue somebody has forgotten to put on a monument.",
      "In the shade by the gym a pale girl in black lace stands perfectly still under a small black parasol, like a statue somebody has forgotten to put on a monument."),
    T("fiona", "\"The infirmary was charming. Six beds, curtains that breathe, a nurse who is there day and night.\" A pause. \"I have known guesthouses with less to recommend them.\""),
    T("fiona", "\"And the coach made us lie on hot concrete for twenty seconds. I lay very still.\" Gravely. \"I am good at lying very still. It runs in the family.\""),
    { choice: [
      { text: "Step in under the edge of the parasol with her.", steps: [
        { text: "She tilts it, very slightly, so that it covers you as well. Neither of you mentions it." },
        T("fiona", "\"There,\" she says at last. \"Now we are a procession.\""),
        AFF("fiona", 1, "Shared her parasol"),
        NOTE("fiona", "Carries a small black parasol against the sun on long walks.") ] },
      { text: "\"Did you hold the plank?\"", steps: [
        ME("\"Did you hold the plank?\""),
        T("fiona", "\"For nineteen seconds. The twentieth I spent considering eternity.\" The faintest twitch at the corner of her mouth. \"The coach did not count it.\"") ] },
      { text: "\"Aren't you roasting in all that black?\"", steps: [
        ME("\"Aren't you roasting in all that black?\""),
        T("fiona", "\"Yes.\" Placed like a candle. \"Everybody asks. Nobody asks whether it's worth it.\" A pause. \"It is.\""),
        AFF("fiona", -1, "Asked if she was roasting in black") ] }
    ] },
    ...OUT("fiona", "day2@gym"),
    T("fiona", "\"Still in the shade.\" The parasol does not move. \"The greenhouse is next. Things grow there. I shall try to bear it.\""),
    { time: 1 }
  ]
});
scene("talk_fiona_day2@library", {
  steps: [
    ...HERE("fiona", "day2@library",
      "In the darkest alcove of the Library, by the shelves of old atlases, Fiona sits with a reading lamp turned so low it barely counts, turning the pages of an enormous book of sea charts.",
      "In the darkest alcove of the Library, by the old atlases, a pale girl in black lace sits with a reading lamp turned very low, turning the pages of an enormous book of sea charts."),
    T("fiona", "\"Rowan Vance.\" Low, as if in church. \"Look. The old charts mark the wrecks. Little crosses, all the way round the island.\""),
    T("fiona", "\"Somebody went to a great deal of trouble to write down every one.\" A slow pause. \"I find that very tender.\""),
    { choice: [
      { text: "\"Want me to turn the lamp up? You'll ruin your eyes.\"", steps: [
        ME("\"Want me to turn the lamp up? You'll ruin your eyes.\""),
        T("fiona", "\"Leave it.\" A slow look. \"I came here for the dark. It is the only dark corner on this island. Please don't spend it.\""),
        AFF("fiona", -1, "Offered to turn up her lamp") ] },
      { text: "\"How many are there?\"", steps: [
        ME("\"How many are there?\""),
        T("fiona", "\"Forty-three that I have found. There will be more.\" A slow turn of the page. \"There always are, on the old charts. They stop counting before the sea does.\"") ] },
      { text: "Pull up a chair and help her look for crosses.", steps: [
        { text: "You sit. She slides the lamp an inch toward you, which is clearly a great concession, and your heads bend over the chart together." },
        T("fiona", "\"There,\" she murmurs. \"Off the Point. A small one. Nobody has looked at it in years.\" She seems very pleased that somebody now has."),
        AFF("fiona", 2, "Looked for wrecks on the old charts with her"),
        NOTE("fiona", "Reads the old sea charts in the dark corner of the Library and counts the little crosses that mark the wrecks.") ] }
    ] },
    ...OUT("fiona", "day2@library"),
    T("fiona", "\"Forty-four.\" Without looking up. \"Another one. Just off the old harbor wall.\""),
    { time: 1 }
  ]
});
scene("talk_fiona_day2@commons_beach", {
  steps: [
    ...HERE("fiona", "day2@commons_beach",
      "On the porch of bungalow four, by the light of a single candle in a jar, Fiona sits in a wicker chair knitting something long and black.",
      "On the porch of bungalow four, by the light of a single candle in a jar, a pale girl in black lace sits in a wicker chair knitting something long and black."),
    T("fiona", "\"Good evening, Rowan Vance.\" The needles do not stop. \"You find me at my most domestic. Please tell no one.\""),
    T("fiona", "\"A scarf. For winter.\" A slow pause. \"There isn't one here, I'm told. I am knitting it anyway. One should be prepared for what will probably never come.\""),
    { choice: [
      { text: "\"How long is it going to be?\"", steps: [
        ME("\"How long is it going to be?\""),
        T("fiona", "\"Until I run out of wool or patience. Historically, the wool goes first.\"") ] },
      { text: "\"Black again? You could do something cheerful. Yellow, maybe.\"", steps: [
        ME("\"Black again? You could do something cheerful. Yellow, maybe.\""),
        T("fiona", "The needles pause. \"I could.\" Low and slow. \"And you could wear a hat with a feather in it. We all have things we could do.\""),
        { text: "The needles start again, a little faster." },
        AFF("fiona", -1, "Suggested she knit something cheerful") ] },
      { text: "Hold out your hands for her to wind the next skein.", steps: [
        { text: "You hold your hands apart. She loops the wool over them and winds it into a ball, slow and steady, and the candle makes the whole thing look like a rite." },
        T("fiona", "When it is done, very low: \"Thank you. That is a job for two people, and I usually have one.\""),
        AFF("fiona", 2, "Held the wool for her"),
        NOTE("fiona", "Knits on the porch of bungalow four at night by candlelight: a long black scarf, for a winter the island won't have.") ] }
    ] },
    ...OUT("fiona", "day2@commons_beach"),
    T("fiona", "The needles answer for her: click, click. \"Good night, Rowan Vance. Mind the step. It creaks like a lid.\""),
    { time: 1 }
  ]
});

scene("talk_fiona_classes", {
  steps: [
    ...IN("fiona", "classes"),
    { when: (s) => s.day === 3 && s.minutes < 540, jump: "pre" },
    { when: (s) => !!s.flags["lore1_done"], ...T("fiona", "\"You heard it as well, Rowan Vance. Sid's crew, and the White Eye.\" Very level. \"I know that story very well. One does not expect to meet it before noon.\"") },
    { when: (s) => !s.flags["lore1_done"], ...T("fiona", "\"Lore and History. A heist, Rowan Vance. Sid's crew, a stone called the White Eye, and a cruel mage with a house full of traps.\" Very level. \"I know that story very well.\"") },
    T("fiona", "\"I did not know it would be taught. Out loud, in a room, with a slide.\" She folds her hands. \"I shall be attending the next one in the front row. I would like to hear how they tell it.\""),
    T("fiona", "\"Then Coach Delgado asked me to stop making the room go quiet. I said I would try.\" A pause. \"I did not try.\""),
    // Gewonnene Wette (chal_fiona, 46-isle-challenge.js: fiona_burial_card, Harpyformer Choir) (O-035)
    { when: (s) => !!s.flags.fiona_burial_card, say: "fiona", text: "\"You already know mine, Rowan Vance. The Harpyformer Choir. I have decided it goes face up. It is no use singing face down.\"" },
    { choice: [
      { text: "\"What would you be buried with?\"", steps: [
        ME("\"What would you be buried with?\""),
        T("fiona", "\"My deck, my knitting, and a very good pair of boots, in case it is a long walk.\""),
        LEARN("fiona_7"),
        AFF("fiona", 1, "Unfazed by death talk") ] },
      { text: "\"Can we talk about something less grim than cruel mages?\"", steps: [
        ME("\"Can we talk about something less grim than cruel mages?\""),
        T("fiona", "\"We can.\" A pause. \"Most people prefer to. It all happens anyway, Rowan Vance, whether we talk about the weather instead or not.\""),
        LEARN("fiona_dislike_3"),
        AFF("fiona", -1, "Squeamish about death talk") ] },
      { text: "\"Does the room really go quiet?\"", steps: [
        ME("\"Does the room really go quiet?\""),
        T("fiona", "\"Rooms do. It isn't deliberate.\" A beat. \"Mostly.\"") ] },
      { text: "\"Club Fair this afternoon.\"", when: (s) => s.day === 3, steps: [
        ME("\"Club Fair this afternoon.\""),
        T("fiona", "\"Half past two. I intend to drift.\" A pause. \"People step aside when I drift. It saves a great deal of time at a fair.\"") ] },
      { text: "\"Bonfire tonight.\"", when: (s) => s.day === 5, steps: [
        ME("\"Bonfire tonight.\""),
        T("fiona", "\"I am telling a ghost story at twenty to ten. Sit where you can see the sea.\" A slow look. \"It matters for the last line.\""), { flag: "fiona_said_story_time" } ] }
    ] },
    ...OUT("fiona", "classes"),
    ...POOL("fiona", P_FIONA),
    { end: true },
    { label: "pre" },
    T("fiona", "\"Our first lesson.\" She has a black notebook and a black pen. \"Lore and History. I have high hopes. History is mostly people dying in interesting orders.\""),
    { time: 2 }
  ]
});

scene("talk_fiona_club_fair", {
  steps: [
    ...IN("fiona", "club_fair"),
    { when: AT_FAIR, text: "Fiona drifts between the stalls of the fair in black lace, and the crowd parts round her the way water parts round a rock." },
    T("fiona", "\"I have joined the astronomy club. They meet at the old observatory on clear Wednesdays.\" A pause. \"I have joined it for the dark.\""),
    LEARN("fiona_x_clubs"),
    T("fiona", "\"The knitting circle declined me. They said black is not a color. I have written them a letter.\""),
    LEARN("fiona_x_knitting_circle", "fiona_7"),
    { when: (s) => !!s.flags["met_sammy"], say: "fiona", text: "\"And Mr. Counts has joined everything I joined, about a minute after me. He believes I haven't noticed.\"" },
    Object.assign(LEARN("sammy_x_follows_fiona"), { when: (s) => !!s.flags["met_sammy"] }),
    Object.assign(TELL("fiona", "sammy_x_follows_fiona"), { when: (s) => !!s.flags["met_sammy"] }),
    { choice: [
      { text: "\"Is black a color?\"", steps: [
        ME("\"Is black a color?\""),
        T("fiona", "\"It is all of them, Rowan Vance, at once, and silent about it.\""),
        AFF("fiona", 1, "Deadpan matched") ] },
      { text: "\"The whole black lace thing really suits you, you know.\"", steps: [
        ME("\"The whole black lace thing really suits you, you know.\""),
        T("fiona", "\"Thank you.\" It sounds like a door closing gently. \"People often like the lace.\" A slow blink. \"It is easier than the rest.\""),
        LEARN("fiona_dislike_1"),
        AFF("fiona", -1, "Admired the costume") ] },
      { text: "\"Does Sammy bother you?\"", when: (s) => !!s.flags["met_sammy"], steps: [
        ME("\"Does Sammy bother you?\""),
        T("fiona", "\"He is a well-meaning shadow.\" Considered. \"I don't mind. Shadows are good company. And he stands too straight to be ominous. I've told him.\""), LEARN("fiona_x_sammy_shadow") ] },
      { text: "\"Are you going to the bonfire?\"", when: (s) => s.day <= 4, steps: [
        ME("\"Are you going to the bonfire?\""),
        T("fiona", "\"I am telling a ghost story there. At twenty to ten, after the shell has gone round.\" A pause. \"Come. Bring somebody who frightens easily. It helps the others.\"") ] }
    ] },
    ...OUT("fiona", "club_fair"),
    ...POOL("fiona", P_FIONA)
  ]
});

scene("talk_fiona_bonfire", {
  steps: [
    ...IN("fiona", "bonfire"),
    { when: AT_FIRE, jump: "fire" },
    T("fiona", "\"Did you hear my story at the bonfire? If you did, you know about the bell. If you didn't, I won't tell it in daylight. It doesn't work.\""),
    LEARN("fiona_x_ghost_story"),
    T("fiona", "\"Three boys forgot to breathe. And Trixie shrieked at precisely the right moment.\" A pause. \"I could have kissed her.\""),
    LEARN("trixie_x_shrieked"),
    FEEL("fiona", "trixie", 1, "Shrieked at exactly the right moment of her ghost story"),
    { choice: [
      { text: "\"I heard it.\"", steps: [
        ME("\"I heard it.\""),
        T("fiona", "\"Then you know.\" Pleased, somewhere under the stillness. \"Don't tell anybody the ending. Endings are a family matter.\""),
        AFF("fiona", 1, "Heard the story") ] },
      { text: "\"I heard it. Bit long, honestly.\"", steps: [
        ME("\"I heard it. Bit long, honestly.\""),
        T("fiona", "\"Was it.\" Not a question. \"Ghost stories are meant to be long. That is how the dark gets in.\" A pause. \"I shall cut nothing.\""),
        AFF("fiona", -1, "Called her story long") ] },
      { text: "\"Tell it to me in the dark some time.\"", steps: [
        ME("\"Tell it to me in the dark some time.\""),
        T("fiona", "\"Ask me on a foggy night. I keep it for fog.\""),
        LEARN("fiona_like_4"),
        NOTE("fiona", "Tells ghost stories from home, and keeps her best one for fog.") ] },
      { text: "\"Going into town?\"", steps: [
        ME("\"Going into town?\""),
        T("fiona", "\"On the eleven o'clock cart. Port Mulligan has a churchyard at the top of Main Street, I'm told.\" Gravely. \"One should always pay one's respects to the locals.\"") ] }
    ] },
    { jump: "out" },
    { label: "fire" },
    { text: "Fiona sits on the log nearest the sea, very upright, her face lit from below like a portrait somebody meant to be unsettling." },
    T("fiona", (s) => s.minutes < 1300 ? (s.flags["fiona_said_story_time"] ? "\"Twenty to ten. A proper one, from home, with an ending.\" A slow look. \"You remember where to sit.\"" : "\"I am telling a ghost story at twenty to ten. A proper one, from home, with an ending.\" A slow look. \"Sit where you can see the sea. It matters for the last line.\"") : "\"The story has been told.\" A slow look at the sea. \"If you heard the bell at the end, you know. If you didn't, I won't tell it twice in one night.\""),
    LEARN("fiona_x_ghost_story"),
    { label: "out" },
    ...OUT("fiona", "bonfire"),
    ...POOL("fiona", P_FIONA)
  ]
});

scene("talk_fiona_town", {
  steps: [
    ...IN("fiona", "town"),
    { when: ALL(TOWNDAY, (s) => s.minutes >= 660 && s.minutes < 900), text: "Fiona stands in front of the bow window of Maison Topdeck, very still, looking at one particular mask." },
    T("fiona", "\"Maisie says I laughed in my sleep last night. Twice.\" A pause, placed with care. \"I have told her it was the bell. She does not believe me, and neither do I.\"", { when: RKISS("fiona") }),
    T("fiona", "\"There is a mask in Maison Topdeck's window with no mouth. I looked at it for twenty minutes.\" A pause. \"Eighty SC. It would be worth it, for the effect on Maisie.\""),
    LEARN("fiona_x_mouthless_mask"),
    T("fiona", "\"At the top of Main Street there's a churchyard. The oldest stone says only 'a sailor', and a date.\" Quiet approval. \"I think that is very honest of them.\""),
    { choice: [
      { text: "\"Night Market tonight?\"", when: (s) => s.day === 6 && s.minutes < 1290, steps: [
        ME("\"Night Market tonight?\""),
        T("fiona", "\"Lanterns from six on the old customs yard. There is a woman in a tent who reads decks.\" A pause. \"I shall let her read mine. Professional courtesy.\"") ] },
      { text: "\"Beach Day this afternoon.\"", when: (s) => s.day === 7, steps: [
        ME("\"Beach Day this afternoon.\""),
        T("fiona", "\"I shall attend. Under protest, and under an umbrella.\"") ] },
      { text: "\"Will you buy the mask?\"", steps: [
        ME("\"Will you buy the mask?\""),
        T("fiona", "\"Not this week.\" A slow blink. \"Things one cannot afford are best visited. Like graves.\"") ] }
    ] },
    ...OUT("fiona", "town"),
    ...POOL("fiona", P_FIONA)
  ]
});

scene("talk_fiona_beach", {
  steps: [
    ...IN("fiona", "beach"),
    { when: (s) => s.day === 7 && s.minutes < 840, jump: "pre" },
    { when: AT_COVE, text: "Under a large black umbrella at the back of Driftwood Cove, in two coats of sun cream and a wide hat, Fiona sits upright on a towel as though at a graveside." },
    Object.assign(LEARN("fiona_dislike_5"), { when: AT_COVE }),
    T("fiona", "\"I came to the cove. Under protest.\" A pause. \"I shall say this once: the sea is very beautiful and I want nothing to do with it.\""),
    { when: AT_COVE, jump: "laugh" },
    { choice: [
      { text: "Sit in the shade of the umbrella.", steps: [
        { text: "You sit in the shade. For a while you watch the volleyball, the swimmers, the lifeguard's whistle, the whole bright noisy business of it. She says nothing, and seems to like that you don't either." },
        AFF("fiona", 1, "Shared the shade") ] },
      { text: "\"What would it take to get you into the water?\"", steps: [
        ME("\"What would it take to get you into the water?\""),
        T("fiona", "\"A burial at sea.\" She turns the umbrella by one degree. \"And even then I should want it in writing.\""),
        { choice: [
          { text: "\"In writing?\"", steps: [
            ME("\"In writing?\""),
            T("fiona", "\"With a witness.\" She considers you from under the hat for some time. \"You have an honest handwriting, I expect. I shall bear you in mind.\"") ] },
          { text: "\"Take the hat off for five minutes, go on. A bit of sun'll do you good.\"", steps: [
            ME("\"Take the hat off for five minutes, go on. A bit of sun'll do you good.\""),
            T("fiona", "\"It would do me good for five minutes. Then I would be a boiled ham for five days.\""),
            { text: "She tilts the umbrella a careful inch further between you and the sky." },
            AFF("fiona", -1, "Tried to get me into the sun") ] }
        ] } ] }
    ] },
    { jump: "out" },
    { label: "laugh" },
    { show: "nathan" },
    { when: (s) => KNOWS(s, "fiona_6"), text: "Down at the waterline Nathan takes a running jump at a wave and lands, flat, on somebody's towel. Fiona laughs: high and bright and sweet, the voice you have heard slip before. She clears her throat." },
    { when: (s) => !KNOWS(s, "fiona_6"), text: "Down at the waterline Nathan takes a running jump at a wave and lands, flat, on somebody's towel. Fiona laughs: high and bright and sweet, a full octave above anything you have heard from her. She clears her throat." },
    LEARN("fiona_6"),
    T("fiona", "\"You did not hear that.\""),
    { choice: [
      { text: "\"I heard that.\"", steps: [
        ME("\"I heard that.\""),
        T("fiona", "\"You heard a gull.\" Low and very even. \"A large, unfortunate gull.\""),
        AFF("fiona", -1, "Teased the laugh") ] },
      { text: "Say nothing about it.", steps: [
        { text: "You look at the sea, and say nothing about anything. After a while she relaxes, very slightly, under the umbrella." },
        AFF("fiona", 2, "Didn't tease the laugh") ] },
    ] },
    NOTE("fiona", "Her real laugh is high and bright, a full octave above her voice; she pretends it did not happen."),
    { label: "out" },
    ...OUT("fiona", "beach"),
    ...POOL("fiona", P_FIONA),
    { end: true },
    { label: "pre" },
    T("fiona", "\"Beach Day.\" She is already holding a black umbrella. \"I have been persuaded. Maisie used the word 'together' at me. It is very hard to argue with.\""),
    { time: 2 }
  ]
});

scene("talk_fiona_week2", {
  steps: [
    ...IN("fiona", "week2"),
    { when: (s) => s.day === 8 && s.minutes < 465, jump: "pre" },
    T("fiona", "\"The weekly sheet. I have moved fourteen places, which is the distance from the back pew to the front.\""),
    LEARN("fiona_x_week1_rise"),
    T("fiona", "\"We have an understanding, I think, Rowan Vance.\" Very low, very pleased. \"I do not care for the word 'dating'. It sounds like something one does to a fossil.\"", { when: RROUTE("fiona") }),
    T("fiona", "\"Maisie asked me what an understanding is. I said it is like a fuse box: one does not discuss it, one keeps it in good order.\" A pause. \"She went quite pale with respect.\"", { when: RROUTE("fiona") }),
    T("fiona", "\"I told you an honest no is the best kind.\" A pause. \"I have checked it all week, Rowan Vance. It is still true. It is merely less fun than I had hoped.\"", { when: RDECL("fiona") }),
    T("fiona", "\"And somebody keeps leaving flowers on our porch. Unsigned. From the Tower planters, I think.\" A pause. \"Maisie puts them in a jar. I am going to find out who.\"", { when: (s) => !KNOWS(s, "fiona_x_porch_flowers") }),
    T("fiona", "\"The flowers still come. Unsigned, from the Tower planters.\" A pause. \"Maisie has run out of jars. I have not run out of patience.\"", { when: (s) => KNOWS(s, "fiona_x_porch_flowers") && !KNOWS(s, "tobias_x_knows_flowers") }),
    T("fiona", "\"The flowers still come. Mr. Crowe still passes.\" A pause. \"I have decided to let him.\"", { when: (s) => KNOWS(s, "tobias_x_knows_flowers") }),
    LEARN("fiona_x_porch_flowers"),
    T("fiona", "\"They are alive, which is the trouble. Half the boys in this year seem to think I want things that are alive.\" Plainly more irritated than flattered. \"If one of them had the sense to leave dead ones, I would keep those.\""),
    LEARN("fiona_2", "fiona_like_8"),
    { choice: [
      { text: "\"What happens to the live ones?\"", steps: [
        ME("\"What happens to the live ones?\""),
        T("fiona", "\"Maisie puts them in a jar.\" A slow blink. \"They are dying now, so I have come round to them.\"") ] },
      { text: "\"Who do you think it is?\"", steps: [
        ME("\"Who do you think it is?\""),
        T("fiona", "\"Somebody who owns secateurs and no sense.\" Low. \"It narrows it down less than you would think.\"", { when: (s) => !KNOWS(s, "tobias_x_knows_flowers") }),
        T("fiona", "\"Mr. Crowe passed.\" Low. \"A pass is an answer with its coat on. I am waiting for him to take it off.\"", { when: (s) => KNOWS(s, "tobias_x_knows_flowers") }) ] },
      { text: "\"Maybe they just think you're pretty. Can't blame them.\"", steps: [
        ME("\"Maybe they just think you're pretty. Can't blame them.\""),
        T("fiona", "\"They don't think. They look.\" Low and even. \"Looking is not the same as speaking, Rowan Vance. You would be surprised how few of them know the difference.\""),
        LEARN("fiona_dislike_2"),
        AFF("fiona", -1, "Excused the boys who stare") ] },
      { text: "\"What's on this week?\"", steps: [
        ME("\"What's on this week?\""),
        T("fiona", (s) => UP(s) ? "\"" + CAP(UP(s).t) + ".\" A pause. \"And the astronomy club, if Wednesday is clear.\"" : "\"The astronomy club, if Wednesday is clear. Otherwise, the usual: lessons, games, Mama.\"") ] }
    ] },
    ...OUT("fiona", "week2"),
    ...POOL("fiona", P_FIONA),
    { end: true },
    { label: "pre" },
    T("fiona", "\"The printed sheet goes up at quarter to eight. I like a printed list. It has the dignity of a notice in a newspaper.\""),
    { time: 2 }
  ]
});

scene("talk_fiona_tod", {
  steps: [
    ...IN("fiona", "tod"),
    T("fiona", "\"Rowan Vance.\" Very composed, a shade paler than usual. \"Thank you for coming to my game.\""),
    { choice: [
      { text: "\"Thanks for having me.\"", steps: [
        ME("\"Thanks for having me.\""),
        T("fiona", "\"You were on the list.\" A pause. \"It was a short list. I mean that as a compliment.\"") ] },
      { text: "\"Honestly, midnight and candles and all that had me spooked half the night. Still glad I came.\"", steps: [
        ME("\"Honestly, midnight and candles and all that had me spooked half the night. Still glad I came.\""),
        T("fiona", "\"Spooked.\" She considers the word as if it had been handed to her on a plate. \"Midnight is only the hour the day is buried. I find it rather tender.\""),
        { text: "She smooths her skirt, and does not look at you for a moment." },
        AFF("fiona", -1, "Was spooked by midnight") ] }
    ] },
    { when: (s) => !!s.flags["tod_fiona_secret"], say: "fiona", text: "\"You heard what I said at the end.\" A pause, placed with great care. \"Rule one still holds. It stays at the fire. I find, today, that I don't mind you having it.\"" },
    { when: (s) => !!s.flags["tod_asked_blackport"], say: "fiona", text: "\"And you asked me Ashton's question. Princess, or Vessel.\" Quietly. \"I answered it. I don't think I'll answer it again for a while.\"" },
    { when: (s) => !!s.flags["tod_kissed_fiona"], say: "fiona", text: "\"And there was the dare.\" A silence of perfectly judged length. \"We need not discuss it. We may, if you like. Not before tea.\"" },
    T("fiona", "\"Literature lied to me about midnight. I intend to write and complain.\""),
    { choice: [
      { text: "\"Same time next year?\"", steps: [
        ME("\"Same time next year?\""),
        T("fiona", "\"If we're all alive.\" Then the corners of her mouth give her away. \"I'm told that sounds morbid. I mean it warmly.\""),
        AFF("fiona", 1, "Asked for next year"),
        { choice: [
          { text: "\"Warmly noted.\"", steps: [
            ME("\"Warmly noted.\""),
            T("fiona", "\"Thank you.\" Very gravely. \"I shall put it in the minutes.\"") ] },
          { text: "\"Say it with a smile next time. It'd land better.\"", steps: [
            ME("\"Say it with a smile next time. It'd land better.\""),
            T("fiona", "\"I am told that often.\" Quite even. \"It never lands better. It only lands smaller.\""),
            LEARN("fiona_dislike_4"),
            AFF("fiona", -1, "Told me to smile") ] }
        ] } ] },
      { text: "\"It was a good game.\"", steps: [
        ME("\"It was a good game.\""),
        T("fiona", "\"It was a decent game. It was a good night.\" A pause. \"Those are different things, and I prefer the second.\""),
        { choice: [
          { text: "\"You make a brilliant host, though. Like something out of a gothic novel.\"", steps: [
            ME("\"You make a brilliant host, though. Like something out of a gothic novel.\""),
            T("fiona", "\"The host is a part.\" A small pause. \"I had hoped somebody came for the game.\""),
            AFF("fiona", -1, "Praised the act, not me") ] },
          { text: "\"The second, then.\"", steps: [
            ME("\"The second, then.\""),
            T("fiona", "\"The second.\" Something very nearly settles in her face.") ] }
        ] } ] }
    ] },
    { when: UPK(), say: "fiona", text: (s) => "\"And " + UP(s).t + ". The world, I'm told, goes on.\"" },
    ...OUT("fiona", "tod"),
    ...POOL("fiona", P_FIONA)
  ]
});

// ════════ LEONA (Bungalow 4) ════════
const LE_NOVELS = (s) => !!s.flags["leona_said_novels"] || KNOWS(s, "leona_13");
// Bibel leona_e1 „There was a form“: Rowan grüßt sie ab Tag 2 bis Tag 21 an drei verschiedenen Tagen mit Namen (vars.leona_named,
//   leona_named_day) und greift einmal etwas auf, das sie gesagt hat (leona_echoed: die elf Notausgänge, leona_x_counts_exits; oder
//   die Regel, leona_rule_asked). Dann einmal leona_e1_done; ihre Zeile dazu liest leona_asked_form (Frage auf der Fähre, 38-rows.js) und
//   leona_asked_in (dieselbe Frage nach den Placements, talk_leona_post_placement).
//   Steht in jedem Wiedersehen ab Tag 2 vor der Pool-Zeile (LE_AGAIN statt POOL), höchstens einmal am Tag als Wahl.
const LE_GREET_OK = (s) => s.day >= 2 && s.day <= 21 && !s.flags["leona_e1_done"] && (s.vars || {}).leona_named_day !== s.day;
const LE_NAMED = { run: (s) => { s.vars = s.vars || {}; s.vars.leona_named = (s.vars.leona_named || 0) + 1; s.vars.leona_named_day = s.day; } };
const LE_AGAIN = () => [
  { when: (s) => !LE_GREET_OK(s), jump: "le_pool" },
  { choice: [
    { text: "\"Hello, Leona.\"", steps: [ME("\"Hello, Leona.\""), LE_NAMED, T("leona", "\"Hello.\" A small pause, as if she were writing it down somewhere. \"Rowan.\"")] },
    { text: "\"Hello, Leona. Eleven exits, you said. I counted. You were right.\"", when: (s) => KNOWS(s, "leona_x_counts_exits") && !s.flags["leona_echoed"], steps: [
      ME("\"Hello, Leona. Eleven exits, you said. I counted. You were right.\""), LE_NAMED, { flag: "leona_echoed" },
      T("leona", "\"You counted.\" The mildness moves by a single degree. \"Most people don't remember the number. They remember that I was odd about it.\""),
      AFF("leona", 1, "Remembered what I said") ] },
    { text: "\"Hello, Leona. Is real life still cheating?\"", when: (s) => !!s.flags["leona_rule_asked"] && !s.flags["leona_echoed"], steps: [
      ME("\"Hello, Leona. Is real life still cheating?\""), LE_NAMED, { flag: "leona_echoed" },
      T("leona", "\"Daily.\" Mild, but she looks at you properly for once. \"You remembered which rule. That's rarer than you'd think.\""),
      AFF("leona", 1, "Remembered what I said") ] },
    { text: "Nod to her.", steps: [{ text: "She nods back, exactly as much." }] }
  ] },
  { when: (s) => ((s.vars || {}).leona_named || 0) >= 3 && !!s.flags["leona_echoed"] && !s.flags["leona_e1_done"], jump: "le_e1" },
  { label: "le_pool" },
  ...POOL("leona", P_LEONA),
  { end: true },
  { label: "le_e1" },
  { flag: "leona_e1_done" },
  T("leona", "\"That's the third time you've said my name. People usually stop at one. I wasn't counting.\" A pause. \"I was counting.\""),
  { when: (s) => !!s.flags["leona_asked_in"], say: "leona", text: "\"You asked how I got in, on the first day.\" A pause. \"You haven't asked since. I noticed that as well.\"" },
  { when: (s) => !!s.flags["leona_asked_form"] && !s.flags["leona_asked_in"], say: "leona", text: "\"You asked about the form once, on the ferry.\" A pause. \"You haven't asked since. I noticed that as well.\"" },
  { when: (s) => !s.flags["leona_asked_form"] && !s.flags["leona_asked_in"], say: "leona", text: "\"And you've never asked how I got in.\" A pause. \"I noticed that as well.\"" },
  AFF("leona", 2, "Remembered my name, and what I said"),
  NOTE("leona", "Notices who remembers her name. You did, three times, and something she had said."),
  { time: 1 },
  { end: true }
];
const P_LEONA = [
  { when: (s) => !!s.flags["leona_e1_done"], t: "\"Rowan.\" She says it first this time, before you can. That seems to be the point." },
  { when: UPK(), t: (s) => "\"" + CAP(UP(s).t) + ".\" Mild. \"I thought you'd want to know. People usually do, afterwards.\"" },
  // werktags ab Tag 3 sitzt sie bis 14 Uhr im Unterricht
  { when: (s) => WEEKDAY(s) && s.day >= 5 && s.minutes < 840, t: "\"Fourth row, second from the wall. Professor Santángel has called on me once. He had to look at the sheet first.\" A pause. \"I thought that went well.\"" },
  { when: (s) => !(WEEKDAY(s) && s.day >= 3) && s.minutes >= 480 && s.minutes < 840 && s.location !== "cafe", t: "\"I'm usually at the café in Port Mulligan in the mornings. The window table. You can see who gets off every cart.\"" },
  { when: (s) => WEEKDAY(s) && s.minutes >= 840 && s.minutes < 1080 && s.location !== "lighthouse", t: "\"Afternoons I'm at the lighthouse on Mulligan Point. The keeper's log hangs on a hook by the door. Nobody minds if you read it.\"" },
  { when: (s) => s.minutes >= 1080 && s.minutes < 1320 && s.location !== "library", t: "\"Evenings I'm in the Library, in the local history corner. It's very quiet. Nobody looks there.\"" },
  { when: (s) => s.minutes >= 1080 && s.location === "library", t: "\"Somebody has moved the 1961 harbor survey two books to the left.\" A pause. \"I've left it. I'd like to see whether it moves back.\"" },
  "\"The middle of the ladder is a good place to watch the rest of it from.\" A pause. \"Nobody watches back.\"",
  { when: LE_NOVELS, t: "\"Knox's second rule: no supernatural agencies. This island tests it daily.\"" },
  "\"Somebody left a deck on a table in the Library. I didn't touch it.\" A pause. \"I noted the time.\"",
  { when: AFTN, t: "\"It's warm. I don't mind. I'm told I don't mind most things.\"" }
];
// Rowan hat Leonas Satz gleich nach Runde 3 schon gehört (pl3_opp, 47-placement-afternoon.js)
const LE_R3SEEN = (s) => (s.vars || {})["placement_r3"] === "leona" && !!(s.scenesDone || {})["pl3_opp"];
scene("talk_leona_post_placement", {
  steps: [
    ...IN("leona", "post_placement"),
    { text: "In the far corner of the Library, between the local history shelf and a window nobody has opened in years, Leona sits with a folder of old campus maps and a pencil sharpened to a chisel point." },
    LEARN("leona_5"),
    T("leona", "\"Hello, Rowan. You've found the quietest chair on the island. I've only had it an hour.\""),
    { when: (s) => WON("leona")(s) && !LE_R3SEEN(s), say: "leona", text: "\"You beat me in the last round. You deserved to. I played my average.\"" },
    { when: (s) => WON("leona")(s) && LE_R3SEEN(s), say: "leona", text: "\"I've been over the last round again. You still deserved it. I still played my average.\"" },
    Object.assign(LEARN("leona_6"), { when: WON("leona") }),
    { when: (s) => LOST("leona")(s) && !LE_R3SEEN(s), say: "leona", text: "\"I beat you in the last round. I'm not entirely sure how. You may have been tired.\"" },
    { when: (s) => LOST("leona")(s) && LE_R3SEEN(s), say: "leona", text: "\"I've been over the last round again. I still don't know how I won it. I've stopped suspecting you of being tired. It's a theory without evidence.\"" },
    { when: NOPLAY("leona"), say: "leona", text: "\"One and one, and then the last. I'm an average player. I don't mind saying so.\"" },
    Object.assign(LEARN("leona_x_placement", "leona_6"), { when: NOPLAY("leona") }),
    { when: NOPLAY("leona"), say: "leona", text: (s) => ["\"You went none for three, I heard. That happens to someone every year. It's useful. Nobody watches you afterwards.\"",
      "\"You won one, I heard. One is a very respectable number. Most of the important ones are one.\"",
      "\"You won two, I heard. That puts you just above the middle. A good place to stand.\"",
      "\"You won all three, I heard. People will be looking at you now.\" A pause. \"I'm sorry about that.\""][WINS(s)] },
    TELL("leona", "rowan_x_placement_record"),
    { when: (s) => !!(s.scenesDone || {})["ferry_leona"], say: "leona", text: "\"We spoke on the boat.\" As if checking a timetable. \"I wasn't sure you'd remember. People often don't.\"" },
    T("leona", "\"I'm in bungalow four with Maisie and Fiona. Maisie hums when she works and Fiona doesn't hum at all. It's a good balance.\""),
    LEARN("leona_x_dorm", "maisie_x_dorm", "fiona_x_dorm"),
    T("leona", "\"Every country house in a detective novel has a plan in the front. I like to know where the doors are.\""),
    LEARN("leona_like_2", "leona_like_4"),
    { choice: [
      { text: "\"Which detective novels?\"", when: (s) => !LE_NOVELS(s), steps: [
        ME("\"Which detective novels?\""),
        T("leona", "\"Agatha Christie, mostly. Dorothy L. Sayers when I want to be argued with. S. S. van Dine when I want rules.\" The mildness warms by one degree. \"Do you read them?\""),
        LEARN("leona_13"),
        { flag: "leona_said_novels" } ] },
      { text: "\"Read any good murders lately?\"", when: LE_NOVELS, steps: [
        ME("\"Read any good murders lately?\""),
        T("leona", "\"A Christie, again. The one on the train.\" The mildness warms by one degree. \"I know who did it. I'm checking she was fair on every page. So far she has been.\""),
        AFF("leona", 1, "Remembered the novels") ] },
      { text: "\"What are you looking for in the maps?\"", steps: [
        ME("\"What are you looking for in the maps?\""),
        T("leona", "\"Knox's third rule: not more than one secret room or passage.\" She turns a page. \"It assumes there will be one. I find that very honest. I'm counting.\""),
        { choice: [
          { text: "\"Found one?\"", steps: [
            ME("\"Found one?\""),
            T("leona", "\"Two candidates. Knox allows one. I'm being fair to the island. I'll give it time to explain itself.\""),
            { choice: [
              { text: "\"Ask Professor Helical. If anyone knows where the doors are, it's him.\"", steps: [
                ME("\"Ask Professor Helical. If anyone knows where the doors are, it's him.\""),
                T("leona", "\"People always send me to Professor Helical.\" Mild, after a moment. \"I'd rather find it myself. It's fairer to the island.\""),
                AFF("leona", -1, "Sent me to Professor Helical") ] },
              { text: "\"Tell me when you've picked.\"", steps: [
                ME("\"Tell me when you've picked.\""),
                T("leona", "\"You'll be second to know.\" A page turns. \"The island first.\"") ] }
            ] } ] },
          { text: "\"Who's Knox?\"", when: (s) => !s.flags["leona_said_knox"], steps: [
            ME("\"Who's Knox?\""),
            T("leona", "\"Ronald Knox. He wrote ten rules for a fair detective story.\" Flat and exact. \"The criminal must be mentioned early. No twins unless you've been warned. That sort of thing.\""),
            LEARN("leona_13") ] }
        ] },
        { flag: "leona_said_knox" } ] },
      { text: "\"How did you get in, anyway? Nobody seems to know.\"", steps: [
        ME("\"How did you get in, anyway? Nobody seems to know.\""),
        { text: "The mildness goes flat, like a form being filled in." },
        T("leona", "\"The usual way.\" A page turns. Then a small factual question of her own: \"Do you ask everybody that, or only the quiet ones?\""),
        { flag: "leona_asked_in" },
        LEARN("leona_dislike_1"),
        AFF("leona", -2, "Asked how she got in") ] },
      { text: "\"Don't you mind being in here alone?\"", steps: [
        ME("\"Don't you mind being in here alone?\""),
        T("leona", "\"No. People forget I'm in a room. It's restful for everybody.\""), LEARN("leona_x_people_forget_her"),
        { choice: [
          { text: "\"I didn't forget.\"", steps: [
            ME("\"I didn't forget.\""),
            T("leona", "\"No.\" She looks at you a moment longer than usual. \"Thank you. It's a small thing. People rarely do it.\""),
            AFF("leona", 1, "Noticed her") ] },
          { text: "\"Restful how?\"", steps: [
            ME("\"Restful how?\""),
            T("leona", "\"Nobody performs for you. Do you find people perform for you, Rowan?\"") ] }
        ] } ] }
    ] },
    T("leona", "\"Supper's at six. I'll take the seat by the door. I always do.\""),
    LEARN("leona_x_seat_by_door"),
    ...OUT("leona", "post_placement"),
    T("leona", "\"Still the quietest chair,\" she says, without looking up.")
  ]
});

scene("talk_leona_evening1", {
  steps: [
    ...IN("leona", "evening1"),
    { text: "Leona sits at the very end of the boardwalk past bungalow four, a paperback open on her knee, reading by the light from somebody's window." },
    { when: (s) => !SUPPED(s), jump: "before" },
    { when: (s) => !!s.flags["supper_leona_viktor"], say: "leona", text: "\"Viktor Hale knows the Thornrigg Edge case.\" Mild. \"He said most people only ask about the rope. He's right.\"" },
    Object.assign(LEARN("leona_x_notices_viktor"), { when: (s) => !!s.flags["supper_leona_viktor"] }),
    { when: (s) => !!s.flags["supper_leona_viktor"], say: "leona", text: "\"He came in last, with mud to the knee.\" A page turns. \"Nobody else noticed the mud was dry.\"" },
    { when: (s) => !!s.flags["supper_leona_viktor"], text: "It is the second time she has said something about him tonight. For Leona, that is very nearly a parade." },
    { choice: [
      { text: "\"What are you reading?\"", steps: [
        ME("\"What are you reading?\""),
        T("leona", "\"Sayers. Somebody is dead in a bell tower and everybody has an alibi. Alibis are the most interesting lies, because they're usually half true.\""),
        LEARN("leona_13") ] },
      { text: "\"The twin in Viktor's case. Is that rule really that common?\"", when: (s) => !!s.flags["supper_leona_viktor"], steps: [
        ME("\"The twin in Viktor's case. Is that rule really that common?\""),
        T("leona", "\"It's the rule people break most. Twins are cheap.\" Flat and exact, like a form being filled in. \"A good author warns you. A bad one hopes you weren't counting.\""),
        AFF("leona", 1, "Asked about the rule") ] },
      { text: "\"Are you always this quiet? It's a bit unnerving.\"", steps: [
        ME("\"Are you always this quiet? It's a bit unnerving.\""),
        T("leona", "\"Usually.\" She agrees with it pleasantly, and turns a page, and that is the end of the subject."),
        AFF("leona", -1, "Called her quiet unnerving") ] },
      { text: "\"Want a tea? I'm going past the kitchen.\"", steps: [
        ME("\"Want a tea? I'm going past the kitchen.\""),
        T("leona", "\"Yes, please. Plain. No sugar, no lemon, nothing clever.\" A pause. \"Mama leaves a pot out after supper. It's the best tea on the row because nobody's tried to improve it.\""),
        LEARN("leona_like_9"),
        AFF("leona", 1, "Offered tea") ] }
    ] },
    T("leona", "\"Good night, Rowan. The board goes at quarter to eight. I'll be there at twenty to. Nobody will notice.\""),
    { jump: "out" },
    { label: "before" },
    { when: (s) => !KNOWS(s, "leona_x_seat_by_door"), say: "leona", text: "\"Supper is at six. I'll take the seat by the door. I always do.\" A pause. \"It's the best one for watching who comes in late.\"" },
    { when: (s) => KNOWS(s, "leona_x_seat_by_door"), say: "leona", text: "\"Supper. You know where I'll be.\" A pause. \"By the door. It's the best seat for watching who comes in late.\"" },
    LEARN("leona_x_seat_by_door"),
    { label: "out" },
    ...OUT("leona", "evening1", 4),
    T("leona", "\"Good night, Rowan.\" She turns a page.")
  ]
});

scene("talk_leona_day2", {
  steps: [
    ...IN("leona", "day2"),
    { when: (s) => s.minutes < 465, jump: "pre" },
    T("leona", "\"The board has me about the middle of our block. That's where I expected.\" Mild. \"I find it useful. Nobody watches the middle of anything.\""),
    { when: (s) => s.minutes >= 720, say: "leona", text: "\"The tour said there were nine fire exits in the Lecture Hall building. I counted them. There are eleven. I expect the tour is older than the building.\"" },
    Object.assign(LEARN("leona_x_counts_exits"), { when: (s) => s.minutes >= 720 }),
    { when: (s) => s.minutes < 660, say: "leona", text: "\"The tours go at eleven, by dorm, from the fountain. I like a tour. They tell you what they want you to see. Then you can look at the rest.\"" },
    { choice: [
      { text: "\"Where are the other two exits?\"", when: (s) => s.minutes >= 720, steps: [
        ME("\"Where are the other two exits?\""),
        T("leona", "\"That would spoil it.\" Pleasantly. \"Knox's eighth rule: every clue must be shown to the reader. I've shown you there are two. That's fair.\""),
        LEARN("leona_like_2"),
        { flag: "leona_rule_asked" } ] },
      { text: "\"You count the exits? Is that a hobby?\"", when: (s) => s.minutes >= 720, steps: [
        ME("\"You count the exits? Is that a hobby?\""),
        T("leona", "\"It's a habit. Hobbies are what you tell people about.\"") ] },
      { text: "\"Counting exits? That's a bit paranoid, isn't it?\"", when: (s) => s.minutes >= 720, steps: [
        ME("\"Counting exits? That's a bit paranoid, isn't it?\""),
        T("leona", "\"Probably.\" Mild. She agrees with it, which ends it. \"Most habits are, looked at from outside.\""),
        { text: "She does not tell you where the other two are." },
        AFF("leona", -1, "Called her habit paranoid") ] },
      { text: "\"Who are you going to challenge?\"", steps: [
        ME("\"Who are you going to challenge?\""),
        T("leona", "\"Nobody, today. I'd like to watch for a week first. Have you noticed who plays the same opening every game?\"") ] },
      { text: "\"Did you see who's at the top?\"", steps: [
        ME("\"Did you see who's at the top?\""),
        T("leona", "\"Lilia Mann. Two years. Nobody I asked has seen her this term. That isn't a mystery. It's a timetable.\""),
        LEARN("lilia_x_number_one") ] }
    ] },
    ...OUT("leona", "day2"),
    ...LE_AGAIN(),
    { end: true },
    { label: "pre" },
    T("leona", "\"The board goes at quarter to eight. I'm not really here for the board.\" A pause. \"It's the best time to see who's nervous.\""),
    { time: 2 }
  ]
});

// Ortsfassungen (99-talk-route.js): die Grundfassung oben spielt auf dem Quad (Board, erste Tour-Pause); an jedem anderen Ort des Tages ein eigenes Gespräch
STORY.talkHome.leona_day2 = ["quad"];
scene("talk_leona_day2@cafe", {
  steps: [
    ...HERE("leona", "day2@cafe",
      "At the window table of Café Cantrip Leona has a pot of tea, a paperback with a cracked green spine and a clear view of the cart stop.",
      "At the window table of Café Cantrip a young woman with a canvas satchel has a pot of tea, a paperback with a cracked green spine and a clear view of the cart stop."),
    T("leona", "\"Good morning. The first cart came in at eight. Two Tower students, a delivery of bread, and a man who got off, looked at the sea and got back on.\""),
    T("leona", "\"I've written him down. He's probably nothing. Most people are probably nothing. That's what makes the exceptions easy to see.\""),
    T("leona", "\"The cart back is at twenty past. It gets me to the Hall at ten to nine.\""),
    { choice: [
      { text: "Sit down and watch the cart stop with her for a minute.", steps: [
        { text: "You sit. There is no second cup, so she pours a little tea into her saucer and slides it across without comment. A cart comes in. Three people get off." },
        T("leona", "\"Baker, baker's boy, a student who overslept. Nothing at all. It's my favorite kind of list.\""),
        AFF("leona", 2, "Watched the cart stop with her"),
        NOTE("leona", "Takes the window table at Café Cantrip in the mornings and notes who gets off every cart.") ] },
      { text: "\"You'll miss orientation if you're not careful.\"", steps: [
        ME("\"You'll miss orientation if you're not careful.\""),
        T("leona", "\"I won't. Twenty past. I checked the timetable twice.\" She turns back to the window. \"You're kind to worry. You needn't.\""),
        AFF("leona", -1, "Worried she'd miss orientation") ] },
      { text: "\"Why watch the cart stop?\"", steps: [
        ME("\"Why watch the cart stop?\""),
        T("leona", "\"Everybody who comes to the town comes past it.\" Mild. \"It's the one door that everybody uses. Doors are where things start.\"") ] }
    ] },
    ...OUT("leona", "day2@cafe"),
    T("leona", "\"Twenty past.\" A glance at the wall clock. \"That clock is three minutes slow. I've allowed for it.\""),
    { time: 1 }
  ]
});
scene("talk_leona_day2@cafeteria", {
  steps: [
    ...HERE("leona", "day2@cafeteria",
      "In the Mess Leona sits in the exact middle of the long gray table, notebook open beside her tray, eating steadily and watching the three tours mix the way other people watch weather.",
      "In the Mess a young woman with a canvas satchel sits in the exact middle of the long gray table, notebook open beside her tray, watching the three tours mix the way other people watch weather."),
    T("leona", "\"Three dorms came in through three doors within a minute of each other. Somebody planned that. I'd like to meet her.\""),
    T("leona", "\"Then everybody sat by collar without being told. Nobody planned that.\" A pause. \"That's the more interesting one.\""),
    { choice: [
      { text: "\"Come and sit at the noisy end. You're missing all the fun.\"", steps: [
        ME("\"Come and sit at the noisy end. You're missing all the fun.\""),
        T("leona", "\"I'm not, though. It's very good fun from here. I can see all of it.\""),
        { text: "She stays exactly where she is." },
        AFF("leona", -1, "Tried to move her to the noisy end") ] },
      { text: "\"What do you write in the notebook?\"", steps: [
        ME("\"What do you write in the notebook?\""),
        T("leona", "\"Times, mostly. What time did you come in?\"") ] },
      { text: "\"Did anybody sit somewhere they shouldn't?\"", steps: [
        ME("\"Did anybody sit somewhere they shouldn't?\""),
        T("leona", "\"One.\" Mild, and pleased to be asked. \"A Rare girl walked the whole length of the hall to the Tower end, said something short and came back.\""),
        T("leona", "\"Nobody else moved all lunch. That's why she's worth remembering.\""),
        AFF("leona", 1, "Asked what she'd noticed"),
        NOTE("leona", "Watches who sits where in the Mess, and remembers who moves.") ] }
    ] },
    ...OUT("leona", "day2@cafeteria"),
    T("leona", "\"Tavita has looked at his watch twice. On the third look, we go.\""),
    { time: 1 }
  ]
});
scene("talk_leona_day2@gym", {
  steps: [
    ...HERE("leona", "day2@gym",
      "In the shade by the gym Leona stands a little apart from the group, satchel on her shoulder, looking back along the path toward the infirmary as if putting it away in her memory.",
      "In the shade by the gym a young woman with a canvas satchel stands a little apart from the group, looking back along the path toward the infirmary as if putting it away in her memory."),
    T("leona", "\"The jar on the nurse's desk held forty-one barley sugars when we went in and thirty-two when we came out. Eighteen of us. Nine took one.\""),
    T("leona", "\"I didn't take one.\" A pause. \"Somebody has to be the control.\""),
    { choice: [
      { text: "\"Did I take one?\"", steps: [
        ME("\"Did I take one?\""),
        T("leona", (s) => KNOWS(s, "camille_x_barley_sugar") ? "\"Yes. You unwrapped it straight away. Most people put them in a pocket for later. Later is where barley sugars go to melt.\"" : "\"No. You looked at the eye chart. Most people who don't take one look at something else, so nobody sees them not taking one.\"") ] },
      { text: "\"You should tell the nurse. She'd want to know who's taking them.\"", steps: [
        ME("\"You should tell the nurse. She'd want to know who's taking them.\""),
        T("leona", "\"She knows. That's why there's a jar. But you're right. Somebody should always tell somebody.\""),
        AFF("leona", -1, "Wanted to report the barley sugars") ] },
      { text: "\"You'd make a good detective.\"", steps: [
        ME("\"You'd make a good detective.\""),
        T("leona", "\"Detectives are in books.\" Still mild, but warmer by a single degree. \"In books somebody always tells them that. It's usually chapter two.\" A pause. \"Thank you.\""),
        AFF("leona", 1, "Said she'd make a good detective"),
        NOTE("leona", "Counts small things without seeming to: the barley sugars in the infirmary jar, before and after the tour.") ] }
    ] },
    ...OUT("leona", "day2@gym"),
    T("leona", "\"Thirty-two. I'll count again if we pass that way.\""),
    { time: 1 }
  ]
});
scene("talk_leona_day2@lighthouse", {
  steps: [
    ...HERE("leona", "day2@lighthouse",
      "At the foot of the lighthouse on Mulligan Point Leona is reading the keeper's log where it hangs on its hook by the door, one finger moving down the columns.",
      "At the foot of the lighthouse on Mulligan Point a young woman with a canvas satchel is reading the logbook that hangs on a hook by the door, one finger moving down the columns."),
    T("leona", "\"Good afternoon. The keeper writes down every ship. Time, flag, direction. Years of it, on one hook.\""),
    T("leona", "\"Nobody minds if you read it. Nobody reads it.\" A pause. \"Those are usually the same thing.\""),
    T("leona", "\"Yesterday: the ferry, in at two. A fishing boat, out at four. And a line that just says 'dolphins, nine'. I liked that line.\""),
    { choice: [
      { text: "\"Isn't it a bit dull? Just ships going past.\"", steps: [
        ME("\"Isn't it a bit dull? Just ships going past.\""),
        T("leona", "\"Yes.\" Mild; she agrees with it, which ends it. \"Dull is most of any mystery. People only remember the last chapter.\""),
        { text: "She hangs the log back on its hook, exactly straight." },
        AFF("leona", -1, "Called the keeper's log dull") ] },
      { text: "\"Show me the oldest page.\"", steps: [
        ME("\"Show me the oldest page.\""),
        { text: "She lifts the log off its hook with both hands and turns back, carefully, to a page gone brown at the edges. The handwriting is different, upright and old-fashioned." },
        T("leona", "\"Same columns,\" she says, and for a moment the mildness warms by a degree. \"All those years, and nobody has changed the columns. I find that very satisfying.\""),
        AFF("leona", 2, "Asked to see the oldest page of the log"),
        NOTE("leona", "Reads the keeper's log at the lighthouse on Mulligan Point in the afternoons: every ship, its time, flag and direction.") ] },
      { text: "\"Have you been up the tower?\"", steps: [
        ME("\"Have you been up the tower?\""),
        T("leona", "\"Not yet.\" Mild. A small factual question of her own: \"Do you know how many steps it has?\"") ] }
    ] },
    ...OUT("leona", "day2@lighthouse"),
    T("leona", "\"Dolphins, nine.\" She sounds faintly pleased about it every time."),
    { time: 1 }
  ]
});
scene("talk_leona_day2@library", {
  steps: [
    ...HERE("leona", "day2@library",
      "In the local history corner of the Library Leona sits at a small table with three old almanacs open in front of her, making a neat list with a pencil sharpened to a chisel point.",
      "In the local history corner of the Library a young woman with a canvas satchel sits with three old almanacs open in front of her, making a neat list with a pencil sharpened to a chisel point."),
    T("leona", "\"Good evening. The almanacs give the year every building on campus was finished. Two of them disagree about the clock tower.\""),
    T("leona", "\"Eleven years apart.\" A pause. \"Either somebody built it twice, or somebody made a mistake and somebody else copied it. Copying is usually the answer.\""),
    { choice: [
      { text: "\"Which one's right?\"", steps: [
        ME("\"Which one's right?\""),
        T("leona", "\"The older one, probably.\" Mild. \"Old mistakes get corrected. New ones get copied.\"") ] },
      { text: "Pull up a chair and check the third almanac for her.", steps: [
        { text: "You take the third one. It is dusty and smells of old glue, and the clock tower is on page ninety-one. You read the year out." },
        T("leona", "She writes it beside the other two and looks at it for a long moment. \"That's the tiebreak. Thank you. I'd been putting it off. I like a question better than its answer.\""),
        AFF("leona", 2, "Checked the third almanac for her"),
        NOTE("leona", "Spends evenings in the local history corner of the Library, comparing old almanacs.") ] },
      { text: "\"Does it matter? It's a clock.\"", steps: [
        ME("\"Does it matter? It's a clock.\""),
        T("leona", "\"Probably not.\" She turns the almanac face down."),
        AFF("leona", -1, "Asked if the clock tower's date mattered") ] }
    ] },
    ...OUT("leona", "day2@library"),
    T("leona", "\"Eleven years. I'll find out which. I'm in no hurry.\""),
    { time: 1 }
  ]
});

scene("talk_leona_classes", {
  steps: [
    ...IN("leona", "classes"),
    { when: (s) => s.day === 3 && s.minutes < 540, jump: "pre" },
    // Rules & Judging (46f-classes.js, rj101_d4) ist erst an Tag 4
    { when: (s) => s.day === 3 || (s.day === 4 && s.minutes < 750), ...T("leona", (s) => "\"Ms. Kirishima's class isn't until " + (s.day === 3 ? "tomorrow" : "half past twelve") + ". She's pinned up a practice card with nine ambiguities in it. I found ten, and handed it in.\"") },
    { when: (s) => !(s.day === 3 || (s.day === 4 && s.minutes < 750)), ...T("leona", "\"After Rules and Judging I asked Ms. Kirishima for something to do. She gave me a card with nine ambiguities in it. I found ten.\"") },
    LEARN("leona_10"),
    T("leona", "\"She circled the tenth and wrote 'yes'.\" That is all, but she says it the way other people would describe a medal."),
    T("leona", "\"The tenth was the word 'it'.\" The mildness goes flat and exact. \"It always is. Nobody ever knows what 'it' is.\""),
    { choice: [
      { text: "\"Club Fair this afternoon.\"", when: (s) => s.day === 3, steps: [
        ME("\"Club Fair this afternoon.\""),
        T("leona", "\"Half past two. I've read the list of charters on the noticeboard. Thirty-one clubs. I'll go at three, when everybody's busy.\"") ] },
      { text: "\"Going to the bonfire?\"", when: (s) => s.day === 5, steps: [
        ME("\"Going to the bonfire?\""),
        T("leona", "\"I expect I'll hear it from the bungalow.\" A pause. \"That's a kind of going.\"") ] },
      { text: "\"You should ask Professor Helical for tips. You're related, aren't you?\"", when: (s) => KNOWS(s, "leona_4"), steps: [
        ME("\"You should ask Professor Helical for tips. You're related, aren't you?\""),
        T("leona", "\"No.\" Mild, and much too quick for mild. \"It's a coincidence. He says so as well. Do you share a name with anybody, Rowan?\""),
        LEARN("leona_dislike_7"),
        AFF("leona", -2, "Steered her toward Professor Helical") ] },
      { text: "\"Any classes you like?\"", steps: [
        ME("\"Any classes you like?\""),
        T("leona", "\"Rules and Judging. It's tidy. I like tidy better than fun.\" A pause. \"Fun leaves crumbs. Which one do you sleep in?\""),
        LEARN("leona_like_7") ] }
    ] },
    ...OUT("leona", "classes"),
    ...LE_AGAIN(),
    { end: true },
    { label: "pre" },
    T("leona", "\"First bell is twenty to nine. My watch says quarter to. It's always a little ahead. So am I.\""),
    { time: 2 }
  ]
});

scene("talk_leona_club_fair", {
  steps: [
    ...IN("leona", "club_fair"),
    T("leona", "\"I read the club charters. All thirty-one. Somebody stamps them in the shade and doesn't read them.\""),
    T("leona", "\"There was a Mystery Society. It was dissolved the year before we came, and nobody wrote down why. I find that suspicious, in a way I enjoy. I may start it again.\""),
    LEARN("leona_x_mystery_society"),
    { choice: [
      { text: "\"I'd join a Mystery Society.\"", steps: [
        ME("\"I'd join a Mystery Society.\""),
        T("leona", "\"Would you?\" She looks at you a moment longer than usual. \"It would have to keep Knox's rules. All ten.\" A pause. \"Well. Nine.\""),
        ME("\"Why nine?\""),
        T("leona", "\"The fifth is a prejudice, not a rule. I leave it out.\""),
        LEARN("leona_13"),
        { flag: "leona_rule_asked" },
        AFF("leona", 2, "Offered to join her society"),
        NOTE("leona", "Wants to restart the Academy's dissolved Mystery Society, under Knox's rules: nine out of ten.") ] },
      { text: "\"Why was it dissolved?\"", steps: [
        ME("\"Why was it dissolved?\""),
        T("leona", "\"That is the question, isn't it.\" She writes something small in the margin of the charter list.") ] },
      { text: "\"Did you join anything?\"", steps: [
        ME("\"Did you join anything?\""),
        T("leona", "\"Not yet. I'd like to see which clubs are still meeting in a month.\" Mild. \"That's the real list.\"") ] },
      { text: "\"Going to the bonfire on Friday?\"", when: (s) => s.day <= 4, steps: [
        ME("\"Going to the bonfire on Friday?\""),
        T("leona", "\"I'll hear it from the bungalow. Fiona's telling a story at twenty to ten.\" A pause. \"She's practicing it on us. It's a very fair story.\""),
        LEARN("fiona_x_ghost_story") ] }
    ] },
    ...OUT("leona", "club_fair"),
    ...LE_AGAIN()
  ]
});

scene("talk_leona_bonfire", {
  steps: [
    ...IN("leona", "bonfire"),
    { when: AT_FIRE, say: "leona", text: "\"There's a bonfire on the beach. I could hear the singing from the bungalow. I came here instead. Somebody should keep the books company on a Friday.\"" },
    Object.assign(LEARN("leona_x_skipped_bonfire"), { when: AT_FIRE }),
    { when: (s) => !AT_FIRE(s), say: "leona", text: "\"I didn't go to the bonfire. I could hear the singing from the bungalow, so in a sense I attended.\"" },
    Object.assign(LEARN("leona_x_skipped_bonfire"), { when: (s) => !AT_FIRE(s) }),
    T("leona", "\"Tell me about it, if you went. I prefer accounts to events. You can check an account.\""),
    LEARN("leona_x_accounts"),
    { choice: [
      { text: "\"Fiona told a ghost story.\"", steps: [
        ME("\"Fiona told a ghost story.\""),
        T("leona", "\"I know. She practiced on us for three nights.\" A pause. \"It has a very fair ending. Every clue is in the first page. Knox would approve.\""), LEARN("fiona_x_ghost_story") ] },
      { text: "\"A Library on a bonfire night? That's a bit sad, Leona.\"", steps: [
        ME("\"A Library on a bonfire night? That's a bit sad, Leona.\""),
        T("leona", "\"Is it?\" A small factual question of her own: \"Which part. The Library, or the night?\""),
        { text: "She waits for an answer you do not have, and then goes back to her page." },
        AFF("leona", -1, "Called her evening sad") ] },
      { text: "\"I didn't go either.\"", steps: [
        ME("\"I didn't go either.\""),
        T("leona", "\"Then we're each other's alibi.\" Mild, and quite pleased."),
        AFF("leona", 1, "An alibi") ] },
      { text: "\"Going to town?\"", when: (s) => !AT_FIRE(s), steps: [
        ME("\"Going to town?\""),
        T("leona", "\"On the nine o'clock cart. I want the window table at the café before anyone else does.\"") ] }
    ] },
    ...OUT("leona", "bonfire"),
    ...LE_AGAIN()
  ]
});

scene("talk_leona_town", {
  steps: [
    ...IN("leona", "town"),
    T("leona", "\"Saturday in Port Mulligan. I had the window table at Café Cantrip from nine. It's the best seat in town for watching who gets off the carts.\""),
    LEARN("leona_x_cafe_window"),
    T("leona", "\"Tomi got off with an empty binder. He'll go back with a full one, and nobody will know how. That isn't a mystery. That's Tomi.\""),
    LEARN("tomi_1"),
    { choice: [
      { text: "\"What are you reading?\"", when: LE_NOVELS, steps: [
        ME("\"What are you reading?\""),
        T("leona", "\"Van Dine. The detective is unbearable and the rules are perfect.\" A pause. \"I'd like to meet him once, and then never again.\""), LEARN("leona_13") ] },
      { text: "Pick up her paperback to read the back.", steps: [
        { text: "You pick up her paperback and turn it over." },
        { text: "She takes it back, gently, and squares it exactly where it was." },
        T("leona", "\"I'd rather you asked.\" Mild. \"People pick things up as if they weren't anyone's.\""),
        AFF("leona", -1, "Picked up her book without asking") ] },
      { text: "\"Who else got off the carts?\"", steps: [
        ME("\"Who else got off the carts?\""),
        T("leona", "\"Everyone, eventually.\" Pleasantly. \"Ask me something smaller.\""),
        { choice: [
          { text: "\"Smaller. What are you drinking?\"", steps: [
            ME("\"Smaller. What are you drinking?\""),
            T("leona", "\"Tea. It's the smallest thing on the menu.\" A pause. \"That was a good question.\"") ] },
          { text: "\"You shouldn't sit on your own all morning. Come round the shops with me, it'll do you good.\"", steps: [
            ME("\"You shouldn't sit on your own all morning. Come round the shops with me, it'll do you good.\""),
            T("leona", "\"It's done me good already. That's why I sat here. People think a window table needs rescuing.\""),
            AFF("leona", -1, "Tried to rescue me from my window table") ] }
        ] } ] },
      { text: "\"Beach Day this afternoon.\"", when: (s) => s.day === 7, steps: [
        ME("\"Beach Day this afternoon.\""),
        T("leona", "\"I'll go over the headland for twenty minutes. Long enough to have been there. Short enough to leave before the photographs.\"") ] }
    ] },
    ...OUT("leona", "town"),
    ...LE_AGAIN()
  ]
});

scene("talk_leona_beach", {
  steps: [
    ...IN("leona", "beach"),
    { when: (s) => s.day === 7 && s.minutes < 840, jump: "pre" },
    T("leona", "\"I went over the headland to the cove for twenty minutes. Freya swam round the point. Fiona sat under a black umbrella. I left before anyone took a photograph.\""),
    LEARN("leona_x_avoids_photos", "freya_x_swims_the_point", "fiona_dislike_5"),
    T("leona", "\"The keeper's log at Mulligan Point hangs on a hook by the door. Somebody has written 'all quiet' every night for thirty years. Nobody writes 'all quiet' for thirty years without meaning something else at least once.\""),
    LEARN("leona_like_6"),
    { choice: [
      { text: "\"Which night?\"", steps: [
        ME("\"Which night?\""),
        T("leona", "\"I'm reading it in order.\" A pause. \"It would be unfair to skip to the end.\""),
        { choice: [
          { text: "\"Skip to the end. I won't tell anyone you peeked.\"", steps: [
            ME("\"Skip to the end. I won't tell anyone you peeked.\""),
            T("leona", "\"I'd know.\" Mild, and quite final. \"I'm the one person it matters to.\""),
            AFF("leona", -1, "Told me to skip to the end") ] },
          { text: "\"How far have you got?\"", steps: [
            ME("\"How far have you got?\""),
            T("leona", "\"Nineteen sixty-two. All quiet.\" A pause. \"Suspiciously quiet.\"") ] }
        ] } ] },
      { text: "\"Not a beach person?\"", steps: [
        ME("\"Not a beach person?\""),
        T("leona", "\"I like it best the day after.\" A pause. \"There's sand on the stairs of everybody who went, and none on the stairs of the people who only say so.\"") ] }
    ] },
    ...OUT("leona", "beach"),
    ...LE_AGAIN(),
    { end: true },
    { label: "pre" },
    T("leona", "\"Beach Day. Everybody goes over the headland at two. It's the best afternoon of the year to have the Library to yourself.\""),
    { time: 2 }
  ]
});

scene("talk_leona_week2", {
  steps: [
    ...IN("leona", "week2"),
    { when: (s) => s.day === 8 && s.minutes < 465, jump: "pre" },
    T("leona", "\"The sheet has me two places down. That's consistent.\""),
    LEARN("leona_x_week1_down"),
    { when: (s) => !!s.flags["met_viktor"], say: "leona", text: "\"Viktor told me a case on Sunday. I told him which rule it broke. Then neither of us said anything for an hour. It was a very good hour.\"" },
    Object.assign(LEARN("leona_x_viktor_cases", "leona_like_11"), { when: (s) => !!s.flags["met_viktor"] }),
    Object.assign(FEEL("leona", "viktor", 1, "An hour of agreement over one of his cases"), { when: (s) => !!s.flags["met_viktor"] }),
    // Roger Ackroyd (chal_leona, 46-isle-challenge.js): empfohlen (leona_book) oder geschuldet (leona_book_owed) (O-035)
    { when: (s) => !!s.flags.leona_book_owed, say: "leona", text: "\"The Murder of Roger Ackroyd.\" As if reading it off a form. \"You owe me where you guessed wrong.\"" },
    { when: (s) => !!s.flags.leona_book && !s.flags.leona_book_owed, say: "leona", text: "\"Have you started Roger Ackroyd? Don't tell me where you are. I'll know from your face.\"" },
    { choice: [
      { text: "\"I trusted the wrong person.\"", when: (s) => !!s.flags.leona_book_owed, steps: [
        ME("\"I trusted the wrong person.\""),
        T("leona", "\"Everybody does. That's the book.\" A pause, which on her is warmth. \"Thank you. That's the debt paid. Honestly paid.\""),
        AFF("leona", 1, "Paid the book debt honestly") ] },
      { text: "\"I haven't finished it yet.\"", when: (s) => !!s.flags.leona_book_owed, steps: [
        ME("\"I haven't finished it yet.\""),
        T("leona", "\"Then don't let anybody tell you anything.\" Even. \"Anybody at all. I'll ask again.\"") ] },
      { text: "\"Which rule did it break?\"", when: (s) => !!s.flags["met_viktor"], steps: [
        ME("\"Which rule did it break?\""),
        T("leona", "\"The first. The criminal must be mentioned early. In his case, the culprit came in on the last page.\" A pause. \"Real life cheats. That is why I prefer novels.\""),
        { flag: "leona_rule_asked" },
        AFF("leona", 1, "Asked which rule") ] },
      { text: "\"An hour of silence?\"", when: (s) => !!s.flags["met_viktor"], steps: [
        ME("\"An hour of silence?\""),
        T("leona", "\"Not silence. Agreement. It sounds the same from outside.\"") ] },
      { text: "\"An hour with Viktor, then? Something we should know?\"", when: (s) => !!s.flags["met_viktor"], steps: [
        ME("\"An hour with Viktor, then? Something we should know?\""),
        T("leona", "\"We agreed about a rule.\" Mild, entirely even. \"People make that into something else because they can't bear an hour of nothing.\""),
        AFF("leona", -1, "Teased her about Viktor") ] },
      { text: "\"What's on this week?\"", steps: [
        ME("\"What's on this week?\""),
        T("leona", (s) => UP(s) ? "\"" + CAP(UP(s).t) + ". I keep a list. It's shorter than Hedda's, and more accurate.\"" : "\"Lessons, ranked games, supper. Weeks are mostly the same. That's what makes the odd day interesting.\"") ] },
      { text: "\"Two down. Does that bother you?\"", steps: [
        ME("\"Two down. Does that bother you?\""),
        T("leona", "\"No.\" She considers it fairly. \"I'd like to know which game it was. Then it's just a fact.\"") ] }
    ] },
    ...OUT("leona", "week2"),
    ...LE_AGAIN(),
    { end: true },
    { label: "pre" },
    T("leona", "\"The printed sheet goes up at quarter to eight. Printed is better than painted. You can take it away and check it.\""),
    { time: 2 }
  ]
});

scene("talk_leona_tod", {
  steps: [
    ...IN("leona", "tod"),
    T("leona", "\"Maisie slept on my shoulder for an hour at Fiona's game. My arm is still asleep. I don't mind.\""),
    LEARN("maisie_x_slept_on_leona"),
    FEEL("leona", "maisie", 1, "Slept on her shoulder at Truth or Dare; she didn't mind"),
    { choice: [
      { text: "\"You're a good pillow, then.\"", steps: [
        ME("\"You're a good pillow, then.\""),
        T("leona", "\"So I'm told. Four times. She apologizes very thoroughly.\"") ] },
      { text: "\"You could've just nudged her off, you know. Nobody would've minded.\"", steps: [
        ME("\"You could've just nudged her off, you know. Nobody would've minded.\""),
        T("leona", "\"I would have.\" Mild, quite even. \"That's rather the point of not doing it.\""),
        AFF("leona", -1, "Thought I should have woken Maisie") ] }
    ] },
    { when: (s) => !!s.flags["tod_asked_leona"] && !s.flags["tod_pried_leona"], say: "leona", text: "\"You asked me what I thought. Thank you. People usually ask who I am.\"" },
    Object.assign(LEARN("leona_like_10"), { when: (s) => !!s.flags["tod_asked_leona"] && !s.flags["tod_pried_leona"] }),
    { when: (s) => !!s.flags["tod_pried_leona"], say: "leona", text: "\"You asked twice.\" Quite even. \"I don't hold it against you. I've filed it.\"" },
    { when: (s) => !!s.flags["tod_dared_leona"], say: "leona", text: "\"Your dare was cruel. I enjoyed being bad at it.\"" },
    T("leona", "\"Marit's minute was sixty-one seconds. I didn't tell her.\" A pause. \"It seemed kinder to let it be a minute.\""),
    { choice: [
      { text: "\"Ha! Tell her. She'd love knowing she went over.\"", steps: [
        ME("\"Ha! Tell her. She'd love knowing she went over.\""),
        T("leona", "\"She wouldn't. She'd love knowing it was a minute. That's what I let her keep.\""),
        AFF("leona", -1, "Wanted me to tell Marit") ] },
      { text: "\"That was kind.\"", steps: [
        ME("\"That was kind.\""),
        T("leona", "\"It was accurate to within a second.\" A pause. \"Kindness can have a margin.\"") ] }
    ] },
    { when: UPK(), say: "leona", text: (s) => "\"And " + UP(s).t + ". The day goes on regardless. Days are very fair that way.\"" },
    ...OUT("leona", "tod"),
    ...LE_AGAIN()
  ]
});

})(defineWorld, defineScene);</script>
