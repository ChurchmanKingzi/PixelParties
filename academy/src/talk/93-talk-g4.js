<script>/* 93-talk-g4.js */
// GESPRÄCHSSTUFEN, GRUPPE 4 (Spectral Tower und drei Höhersemester): georgie, jessica, anni, ashton, gideon, magnus, branden,
//   zeynep, willas, bex. Rahmen: 06-talk.js (Stufen) und 99-talk-route.js (Plätze, Szenenwahl).
// Szenen talk_<id>_<stufe>; beim zweiten Ansprechen derselben Stufe (Flag talk_<id>_<stufe>_seen) einmal eine kurze andere Zeile (again,
//   Flag talk_<id>_<stufe>_a1), ab Tag 2 danach reihum Smalltalk und Tipps (SMALL[id], Situationsmodus: siehe unten vor TALK).
//   Kennt Rowan die Figur noch nicht (met_<id> fehlt), spielt vorher eine Kennenlern-Zeile mit MET.
//   Tower-Placements (fest, passend zu 47-placement-afternoon.js und den Bonds der Bibel; Schweizer System über alle Wohnheime, Tabelle
//   im Kopf von 47 bzw. PL_TABLE in 05-helpers.js): Georgie 3–0 (Runde 1 Magnus, 2 Gideon, 3 Branden), vorläufig 107; Branden 2–1 (111); Gideon 2–1 (115); Jessica 2–1 (117, schlug Ashton in Runde 1); Magnus 2–1
//   (121, verlor Runde 1 gegen Georgie); Anni 1–2 (129); Ashton 1–2 (133). Rowans Rang aus PLACEMENT(s) (108–143) fällt nie darauf.
//   Erstes Wochenblatt (Tag 8, Kalender ladder_week_1): Georgie 64, Branden 89, Jessica +9, Ashton +11 (122), Anni +4.
//   Ashton und Sunny (Bibel: „exes“, Tag 2–6): Tag 2 lädt er sie zum Essen ein, Tag 6 beendet sie es beim Schwimmen.
// Truth or Dare: Ashton und Jessica sind im Kreis (eigene talk_*_tod). Für alle anderen spielt talk_<id>_tod einmal eine Zeile
//   über den Abend aus ihrer Sicht (Georgie, Anni, Gideon, Branden, Bex) und danach die Szene der „echten“ Stufe (ohne tod);
//   Magnus, Zeynep und Willas haben keine tod-Szene (99-talk-route.js nimmt dann die Stufe des Tages, STORY.baseEpoch).
// Plätze (STORY.talkAt): Die Bedingungen prüfen die echte Stufe (REAL, ohne tod), damit die Figur am Tag nach Truth or Dare an
//   ihrem Platz bleibt. Erstsemester verschwinden am Truth-or-Dare-Abend ab 21:30 (wie in 91-ambient.js); Branden steht nie
//   gleichzeitig an der Treppe von Bungalow 7 (90-people.js, tod1). Ab Tag 2 gilt sonst der Tagesplan aus 91-ambient.js;
//   die Zeilen hier ergänzen Lücken (Georgie mittags in der Bibliothek, abends auf der Tower-Terrasse; Branden mittags auf dem
//   Quad, bis sieben vor dem Tower; Jessica und Georgie morgens vor dem Tower; Anni mittags in der Bibliothek; Willas sonntags in Mamas Küche; Zeynep
//   samstags beim Tavla am Hafen, montags am Blatt) und die Ereignisse (Board Tag 2/8, Club Fair, Bonfire Mixer, Stadtsamstag,
//   Night Market, Beach Day).
// Neue Flags: talk_<id>_<stufe>_seen, talk_<id>_<stufe>_a1, bex_crew_signed; Variablen sm_<id>, sm_<id>_i (Smalltalk-Reihum).
(function(world,scene){
const EPS = STORY.epochs || [];
const REAL = (s) => STORY.baseEpoch ? STORY.baseEpoch(s) : STORY.epoch(Object.assign({}, s, { flags: Object.assign({}, s.flags, { tod_attended: false }) }));
const PL = (s) => PLACEMENT(s);
const NUMW = ["nothing", "one", "two", "three"];
const RECW = (s) => { const w = PL(s).wins || 0; return NUMW[w] + " and " + NUMW[3 - w]; };
const RANK = (s) => PL(s).rank || 144;
const RANKW = (s) => "a hundred and " + WORDS(RANK(s) - 100);
const W = (n) => (s) => (PL(s).wins || 0) === n;
// Placements der anderen (PL_GAME/PL_WINS aus 05-helpers.js): Gegner in Runde r, gewonnen?, Bilanz
const OPP = (s, id, r) => { const g = PL_GAME(s, id, r); return g ? g.opp : null; };
const WON = (s, id, r) => { const g = PL_GAME(s, id, r); return !!(g && g.won); };
const LOSS = (s, id) => { for (let r = 1; r <= 3; r++) { const g = PL_GAME(s, id, r); if (g && g.won === false) return { opp: g.opp, r }; } return null; };
const SUR = { nathan: "Whisper", baylee: "Halvorsen", ed: "Venture", inya: "Bell", rana: "Marika", freya: "Nordlicht", fiona: "Blackwood", tobias: "Crowe",
  livvie: "Thana", hedda: "Njord", trixie: "Hollis", leona: "Helical", dmitri: "Volkov", maisie: "Voltage", viktor: "Hale", tomi: "Reyes", sammy: "Counts",
  eberhart: "von Düsterwald", mikoto: "Yamaguchi", teobalt: "Fullington", junho: "Park", cas: "Abernathy", rafa: "Okonjo", marit: "Solberg", eloise: "Lafayette",
  noor: "Al-Sayed", sunny: "Aldane", pippa: "Lund", victoria: "Capulet", georgie: "Santa", jessica: "Montclair", anni: "Brandt", ashton: "Beaumont-Lyle",
  gideon: "Pryce", magnus: "Prospero", freddie: "Camara", branden: "Sunflower" };
const GIRLS = new Set(["inya", "rana", "freya", "fiona", "livvie", "hedda", "trixie", "leona", "maisie", "marit", "eloise", "noor", "sunny", "pippa",
  "victoria", "georgie", "jessica", "anni", "freddie"]);
// förmliche Anrede (Jessica, Anni, Gideon): „Miss Santa“, „Mr. Pryce“; Branden ist zehn: „Master Sunflower“; Rowan: „you“
const MR = (id) => id === "rowan" ? "you" : id === "branden" ? "Master Sunflower" : (GIRLS.has(id) ? "Miss " : "Mr. ") + (SUR[id] || CAP(id));
const FN = (id) => id === "rowan" ? "you" : ({ junho: "Jun-ho" }[id] || CAP(id));
const MET_ = (id) => (s) => !!s.flags["met_" + id];
const F = (k) => (s) => !!s.flags[k];
const NF = (k) => (s) => !s.flags[k];
const NOTEHAS = (id, re) => (s) => !!(s.notes && s.notes[id] && s.notes[id].some((t) => re.test(t)));
const IF = (c, st) => Object.assign({}, st, { when: c });
const NOT_ = (f) => (s) => !f(s);
const L = (id) => (text, o) => Object.assign({ say: id, text }, o || {});
const GE = L("georgie"), JE = L("jessica"), AN = L("anni"), AS = L("ashton"), GI = L("gideon"), MA = L("magnus"), BR = L("branden"),
  ZE = L("zeynep"), WI = L("willas"), BE = L("bex");
const ME = (t) => ({ say: "rowan", text: t });
// Erzählzeilen nennen die Figur erst beim Namen, wenn Rowan sie kennt (sonst eine Beschreibung)
const DESC = { georgie: "a small girl with a dark-purple feather in her hair", jessica: "a girl with golden curls and a small gold coronet",
  anni: "a girl with a tight auburn bun and a red pen", ashton: "a tall boy with a rose in his lapel", gideon: "a boy in white gloves",
  magnus: "a broad blond boy with a tablet", branden: "a flame-haired kid", zeynep: "a girl with a ledger and a brass stamp",
  willas: "a red-haired fourth-year with rolled sleeves", bex: "a girl in a cat-eared headset" };
const NAMES = [["Jessica Montclair", "jessica"], ["Gideon Pryce", "gideon"], ["Branden Sunflower", "branden"], ["Bex Calloway", "bex"], ["Willas Tann", "willas"],
  ["Georgie", "georgie"], ["Jessica", "jessica"], ["Anni", "anni"], ["Ashton", "ashton"], ["Gideon", "gideon"], ["Magnus", "magnus"], ["Branden", "branden"],
  ["Zeynep", "zeynep"], ["Willas", "willas"], ["Bex", "bex"], ["Ember", "ember"]];
const UNNAME = (t, s) => { let out = t;
  for (const [nm, id] of NAMES) {
    const known = id === "ember" ? !!s.flags["met_georgie"] : !!s.flags["met_" + id];
    if (known || out.indexOf(nm) < 0) continue;
    const d = id === "ember" ? "a green plush dragon" : DESC[id];
    out = out.replace(new RegExp(nm, "g"), (m, i) => (i === 0 || /[.!?…]\s$/.test(out.slice(Math.max(0, i - 2), i))) ? d.charAt(0).toUpperCase() + d.slice(1) : d);
  }
  return out; };
const N = (t) => ({ text: (s) => UNNAME(t, s) });
const OPT = (t, steps, o) => Object.assign({ text: t, steps: (t.charAt(0) === "\"" ? [ME(t)] : []).concat(steps || []) }, o || {});
const FULL = { georgie: "Georgie Santa", jessica: "Jessica Montclair", anni: "Anneliese Brandt", ashton: "Ashton Beaumont-Lyle",
  gideon: "Gideon Pryce", magnus: "Magnus Prospero", branden: "Branden Sunflower", zeynep: "Zeynep", willas: "Willas Tann", bex: "Bex Calloway" };
const AL = { georgie: "Girl with the dark-purple feather", jessica: "Girl with the caskets", anni: "Girl with a red pen", ashton: "Boy with a rose",
  gideon: "Boy in white gloves", magnus: "Boy with a tablet", branden: "Flame-haired kid", zeynep: "Girl with a stamp",
  willas: "Red-haired boy with rolled sleeves", bex: "Girl with a cat-eared headset" };
// Kennenlernen, falls Rowan die Figur noch nicht kennt (danach geht es mit dem Hauptteil weiter)
const MEET = {
  georgie: [GE(`"Oh — you're Rowan Vance. They read you out on the Quad." She goes pink to the ears. "I'm Georgie. Georgie Santa. This is Ember." A worn green plush dragon is held up, by way of proof.`, { alias: AL.georgie })],
  jessica: [JE(`"Mr. Vance. You were read out on the Quad, and one does listen. Jessica Montclair. Spectral Tower, Auxiliary track."`, { alias: AL.jessica })],
  anni: [AN(`"Mr. Vance. I heard the roll." A very small, very correct nod. "Brandt, Anneliese. Auxiliary, judging track, Spectral Tower. Anni, if it must be shortened."`, { alias: AL.anni })],
  ashton: [AS(`"Vance! The Wildcard. Ashton Beaumont-Lyle. You'll know the name. If you don't, nobody does."`, { alias: AL.ashton })],
  gideon: [GI(`"Mr. Vance." White gloves, folded. "Gideon Pryce. Spectral Tower. We were on the same ferry. I remember everyone on it."`, { alias: AL.gideon }), LEARN("gideon_4")],
  magnus: [MA(`"Vance. Magnus Prospero. Prospero_GG: one row beneath you on the online ladder for two years." A swipe at the tablet. "Forty-one losses to you, on file. You never typed a word to me, so I don't expect the name to mean anything."`, { alias: AL.magnus }), LEARN("magnus_1", "magnus_8"), TELL("magnus", "rowan_x_online_handle")],
  branden: [BR(`"You're the Wildcard! Branden Sunflower. National champion. Ten and under. Two years running. You can write it down, but I won't wait."`, { alias: AL.branden }), LEARN("branden_1")],
  zeynep: [ZE(`"Vance. Zeynep Arslan. I stamp things."`, { alias: AL.zeynep }), LEARN("zeynep_1")],
  willas: [WI(`"You're the Wildcard. You look lost. Everybody looks lost the first week." A beat. "Willas. Fourth year. Sorry, that came out wrong. You don't look lost. You look fine."`, { alias: AL.willas }),
    NOTE("willas", "Fourth year. Insults first, apologizes a moment later."), LEARN("willas_3")],   // Gepäck (willas_2) erst, wenn Rowan ihn tragen sieht (post_placement)
  bex: [BE(`"BREAKING: Wildcard boy speaks. Chat, he's taller than his avatar. Bex Calloway, The Top Deck. Say something for the stream, Storm."`, { alias: AL.bex }),
    NOTE("bex", "Second year. Runs the campus stream 'The Top Deck' and turns everything into a headline."), LEARN("bex_1", "bex_habit")]
};
// ── SITUATIONSMODUS ab Tag 2 (Wunsch des Autors) ──
// Ab Tag 2 sind die Gespräche vor allem situativ: Man tauscht sich über die Lage aus (Board, Ladder, Kurse, Clubs, Battle Team, Ereignisse,
// wer wo ist) und bekommt dezente Tipps. Persönliche Inhalte (Herkunft, Familie, Vorlieben, Geschichten) dürfen weiter vorkommen, im
// Hauptteil oder als eigene Antwortoption; bevorzugt aus vorhandenen, noch offenen Fakten der Master-Liste
// (python3 tools/knowledge_report.py --open --char <id>), statt neue Fakten zu erfinden (die alle konsistent zu halten wären).
// Battle Team: nimmt nur auf Einladung auf; Ausnahme sind die Open Tryouts (Bibel battle_team_tryouts, Tag 33, ein Reserveplatz, Top 8
//   aus Ladder Snapshot I an Tag 31 gesetzt; öffentlich ab Tag 12 = visibleFrom): die Mitglieder konnten sich nicht auf eine Person
//   einigen, darum entscheidet ein Wettkampf, wer „würdig“ ist. Bis Tag 11 reden alle von „no tryouts“; ab Tag 12 bis zum Sign-in
//   (TRYON) erklärt Willas die Ausnahme im Smalltalk, Ashton reicht sie weiter (in 93-talk-g5.js: Dom und Priya); Fakt
//   lilia_x_tryouts_exception in data/knowledge/k32.json. Helfer TRYON, TRYWHEN (wann, vom heutigen Tag aus), SNAPDONE (Snapshot vorbei).
// Orientation (Tag 2, 9 Uhr): Rückblicke darauf erst ab 10 Uhr (ORDONE).
// Wiederholte Besuche: erst die again-Zeile der Stufe, danach reihum Smalltalk (SMALL[id]: Einträge { when, steps }, nach Zustand gewählt;
// Zähler s.vars.sm_<id>). Gemeinsame Helfer (auch für 93-talk-g5.js über STORY.g45):
//   EVNEXT(s)   nächster öffentlicher Termin (Bibel calendar.EVENTS, public) in den nächsten zwei Tagen: { txt, when, det } oder null
//   BTNEXT(s)   Training des Battle Teams (Große Arena, werktags 15–18 Uhr ab Tag 2, Tribüne offen; 91-ambient.js LOCKS): Satz
//   WHERE(s, id) wo eine Figur gerade wirklich steht (STORY.talkAt bzw. STORY.ambient.at): „in the library“ … oder null
const DAY1EP = { arrival: 1, post_placement: 1, evening1: 1 };
const ORDONE = (s) => s.day > 2 || s.minutes >= 600;   // Orientation hat begonnen (Tag 2, 9 Uhr): Rückblick erlaubt
const TRYK = (s) => s.day >= 12 && s.day <= 33;         // Open Tryouts bekannt (Bibel visibleFrom 12) und noch nicht vorbei
// Open Tryouts (Tag 33, Freitag): wann, aus Sicht des heutigen Tages; Snapshot (Tag 31, Mittwoch 18 Uhr) schon vorbei?
const TRYWHEN = (s) => { const d = 33 - s.day; return d <= 0 ? "today" : d === 1 ? "tomorrow" : d < 7 ? "this Friday" : d === 7 ? "a week from today"
  : d < 14 ? "a week from Friday" : d === 14 ? "two weeks from today" : d < 21 ? "two weeks from Friday" : "three weeks from today"; };
const SNAPDONE = (s) => s.day > 31 || (s.day === 31 && s.minutes >= 1095);
const TRYON = (s) => TRYK(s) && (s.day < 33 || s.minutes < 840);   // bis zum Sign-in um 14 Uhr an Tag 33
const SMALL = {};
const DOWN = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const DOWI = (d) => ((d - 1) % 7 + 7) % 7;
const EVTS = [
  { d: 2, from: 465, to: 466, txt: "the board on the Quad", det: "the first-years go up at a quarter to eight" },
  { d: 2, from: 540, to: 900, txt: "orientation in the Lecture Hall", det: "nine o'clock, and the tours go from the fountain at eleven" },
  { d: 3, from: 520, to: 780, txt: "the first classes", det: "first bell at twenty to nine" },
  { d: 3, from: 870, to: 1020, txt: "the Club Fair on the Quad", det: "stalls from half past two, and the sheets close at five" },
  { d: 5, from: 1080, to: 1320, txt: "the Bonfire Mixer down at the Commons cove", det: "the fire goes up at a quarter to seven" },
  { d: 6, from: 540, to: 720, txt: "the first town Saturday", det: "carts from the main gate on the hour, nine till noon" },
  { d: 6, from: 1080, to: 1290, txt: "the Night Market in the old customs yard", det: "lanterns at six, last cart back at half past nine" },
  { d: 7, from: 840, to: 1020, txt: "Beach Day at Driftwood Cove", det: "volleyball at half past two" },
  { d: 8, from: 465, to: 466, txt: "the first printed ladder sheet at the board", det: "a quarter to eight" },
  { d: 8, from: 1140, to: 1245, txt: "the first Judge Circle in Seminar Room 2B", det: "seven o'clock; bring a ruling you got wrong" },
  { d: 9, from: 1110, to: 1180, txt: "the Top Deck premiere at the Broadcast Studio", det: "doors at half past six" },
  // Ankündigungen (Runde 10): Movie Night (Bibel movie_night_1, sichtbar ab Tag 6) und die Strandparty an der Cove (freya_first_friday, ab Tag 9);
  // EVNEXT nennt sie höchstens zwei Tage vorher, also innerhalb der Sichtbarkeit. Nur Termin und Ort.
  { d: 11, from: 1170, to: 1320, txt: "Movie Night in the Student Lounge", det: "seats from half past seven, the film at eight" },
  { d: 12, from: 1230, to: 1380, txt: "the beach party at Driftwood Cove", det: "from half past eight" },
  { d: 15, from: 900, to: 1005, txt: "the first Founder's Story Hour in Chuck's workshop", det: "three o'clock" },
  { d: 16, from: 1110, to: 1275, txt: "Freshman Cup practice night on the Terraces", det: "half past six, and the registration table is there" },
  { d: 19, from: 480, to: 900, txt: "the Freshman Cup", det: "the roster goes up on the arena doors at eight" },
  { d: 20, from: 840, to: 1050, txt: "the Freshman Cup top eight in the Great Arena", det: "doors at two" },
];
const EVNEXT = (s) => {
  for (const e of EVTS) {
    if (e.d < s.day || e.d > s.day + 2 || (e.d === s.day && s.minutes >= e.to)) continue;
    const when = e.d === s.day ? (s.minutes >= e.from ? "right now" : e.from >= 1080 ? "tonight" : "today")
      : e.d === s.day + 1 ? (e.from >= 1080 ? "tomorrow night" : "tomorrow") : "on " + DOWN[DOWI(e.d)];
    return { txt: e.txt, when, det: e.det, d: e.d };
  }
  return null;
};
const CAP = (t) => t.charAt(0).toUpperCase() + t.slice(1);
const BTON = (s) => s.day >= 2 && DOWI(s.day) <= 4 && s.minutes >= 900 && s.minutes < 1080;
const BTNEXT = (s, we) => {   // we: Sprecher gehört zum Team („We're on now“)
  if (BTON(s)) return we ? "We're on right now, till six" : "They're in there right now, till six";
  const w = DOWI(s.day);
  if (s.day >= 2 && w <= 4 && s.minutes < 900) return "Next one's this afternoon at three";
  if (w <= 3 || s.day === 1) return "Next one's tomorrow at three";
  return "Next one's Monday at three";
};
const LOCW = { library: "in the library", duel_terraces: "on the Duel Terraces", card_shop: "at the Sleeve & Binder", spectral_terrace: "up on the Tower terrace",
  spectral_lobby: "outside the Tower", quad: "on the Quad", great_arena: "in the Great Arena", student_lounge: "in the Student Lounge", gym: "in the gym",
  pool: "at the pool", cafeteria: "in the Mess", boutique: "in Maison Topdeck", main_street: "on Main Street", cafe: "in Café Cantrip", theatre: "at the Little Theater",
  spa: "at the spa", main_gate: "by the main gate", harbor: "down at the harbor", bar: "at The Mulligan", broadcast_studio: "at the Broadcast Studio",
  council_room: "in the council chamber", job_board: "at the job board", rare_lobby: "in the Rare Hall lobby", boathouse: "at the boathouse",
  beach_cove: "at Driftwood Cove", design_lab: "in the Design Lab", commons_kitchen: "in Mama's kitchen", arcade: "at Coin-Op Cove", campus_store: "at the Campus Store",
  ferry_dock: "down at the pier", bonfire_pit: "at the bonfire pit", night_market: "at the Night Market", infirmary: "at the infirmary", lighthouse: "up at the lighthouse",
  tide_pools: "at the tide pools", classroom: "in Seminar Room 2B", greenhouse: "in the greenhouse", commons_beach: "on the Commons boardwalk", commons_room: "on the Commons row",
  commons_laundry: "in the Commons laundry", commons_shore: "down on the Commons shore", chuck_workshop: "at Chuck's workshop", fish_market: "at the fish market" };
const WHERE = (s, id) => { try {
  let lid = null;
  for (const t of STORY.talkAt || []) if (t.id === id && t.when && t.when(s)) { lid = t.lid; break; }
  if (!lid && STORY.ambient && STORY.ambient.PLAN && STORY.ambient.active) { const r = STORY.ambient.PLAN.find((r) => r[0] === id && STORY.ambient.active(r, s)); if (r) lid = r[2]; }
  if (!lid) return null;
  const L0 = STORY.world && STORY.world.locations && STORY.world.locations[lid];
  return LOCW[lid] || (L0 && L0.name ? "at " + L0.name : null);
} catch (e) { return null; } };
// Reihum-Auswahl der Smalltalk-Zeilen; wrap wandelt die Schritte eines Eintrags (g5: Zeichenketten → Zeilen der Figur)
const SMALLRUN = (id, wrap, pool) => {
  const P = pool || SMALL[id] || [], v = "sm_" + id, out = [];
  out.push({ run: (s) => { s.vars = s.vars || {}; const ok = []; P.forEach((e, i) => { try { if (!e.when || e.when(s)) ok.push(i); } catch (x) {} });
    const c = s.vars[v] || 0; s.vars[v] = c + 1; s.vars[v + "_i"] = ok.length ? ok[c % ok.length] : -1; } });
  P.forEach((e, i) => out.push({ when: (s) => !!s.vars && s.vars[v + "_i"] === i, jump: "sm" + i }));
  out.push({ talk: true, time: 1 }, { end: true });
  P.forEach((e, i) => out.push({ label: "sm" + i }, ...wrap(e.steps), { talk: true, time: 1 }, { end: true }));
  return out;
};
const SM = (when, ...steps) => ({ when, steps });
// Einmaliger Smalltalk-Eintrag (OPEN O-052/O-053/O-055): Merker-Flag k, sobald er gespielt ist; Nachklänge auf Geschenke und Fährenszenen
const ONCE = (k, when, ...steps) => SM((s) => !s.flags[k] && (!when || !!when(s)), { flag: k }, ...steps);
// Die Kapitänin (55e-captains-choice.js, Bibel lilia.presence): Woche 1–3 fort (Turnier, dann Eröffnungstour), zurück am Sonntag, Tag 21, mit dem späten Launch;
// danach am Wochenende (ab Fr 18 Uhr) auf dem Festland, bis Tag 117 und außer am Wochenende um Tag 69. CAPBACK: wann sie von der Tour zurück ist.
const CAPWE = (s) => DOWI(s.day) >= 5 || (DOWI(s.day) === 4 && s.minutes >= 1080);
const CAPTOUR = (s) => s.day >= 2 && s.day <= 21 && CAPWE(s), CAPLAND = (s) => s.day >= 22 && s.day <= 117 && !(s.day >= 68 && s.day <= 70) && CAPWE(s);
const CAPBACK = (s) => s.day === 21 ? "tonight" : s.day === 20 ? "tomorrow night" : s.day >= 15 ? "Sunday night" : "the third Sunday of term";
STORY.g45 = { CAPTOUR, CAPLAND, CAPBACK, EVNEXT, BTNEXT, BTON, WHERE, SMALLRUN, CAP, DOWN, DOWI, ORDONE, TRYON, TRYWHEN, SNAPDONE };
// Beach Day (Tag 7): Die Stufe „beach“ gilt ab 13:00, der Strandtag beginnt um 14:00, Nathans Sprung auf die Spielmatte ist um 15:04 (JUMP).
// Wer davon erzählt, spielt an Tag 7 vor der Minute „from“ noch seine Stadt-Fassung (o.pre: Schritte vor allem anderen, auch vor „again“).
const JUMP = 904, TOWNTILL = (id, from) => [{ when: (s) => !(s.day === 7 && s.minutes < from), jump: "b0" }, { scene: "talk_" + id + "_town" }, { end: true }, { label: "b0" }];
const COVE_ = (to) => (s) => s.day === 7 && s.minutes >= 840 && s.minutes < to;
// Szene einer Stufe: Hauptteil (einmal je Stufe), danach nur noch again
function TALK(id, ep, o) {
  const key = "talk_" + id + "_" + ep, seen = key + "_seen";
  // einleitende Erzählzeilen (ohne Sprecher) kommen vor dem Kennenlernen
  let k = 0; while (k < o.main.length && o.main[k].text && !o.main[k].say && !o.main[k].jump && !o.main[k].choice) k++;
  const st = [...(o.pre || []), { when: (s) => !!s.flags[seen] && !!s.flags["met_" + id], jump: "again" }, ...o.main.slice(0, k), { when: (s) => !s.flags["met_" + id], jump: "meet" }];
  // _seen ohne Bekanntschaft (week2 ab Tag 15, 99-talk-route.js, O-341): nach dem Kennenlernen gleich „again“
  st.push({ label: "main" }, { when: F(seen), jump: "again" }, ...o.main.slice(k), { flag: seen }, { talk: true, time: o.time || 4 }, { end: true });
  st.push({ label: "meet" }, ...(o.meet || MEET[id]), MET(id, FULL[id]), { jump: "main" });
  st.push({ label: "again" });
  // ab Tag 2: beim ersten Wiedersehen die Zeile der Stufe (again), danach reihum Smalltalk und Tipps (SMALL[id], unten je Figur)
  if (!DAY1EP[ep] && SMALL[id] && SMALL[id].length) st.push({ when: F(key + "_a1"), jump: "small" }, ...o.again, { flag: key + "_a1" }, { talk: true, time: 1 }, { end: true }, { label: "small" }, ...SMALLRUN(id, (t) => t));
  else st.push(...o.again, { talk: true, time: 1 });
  scene(key, { steps: st });
}
// Truth-or-Dare-Stufe für Figuren, die nicht im Kreis saßen: einmal eine Zeile über den Abend (once), sonst die echte Stufe
function TODPASS(id, once) {
  const key = "talk_" + id + "_tod", seen = key + "_seen", st = [];
  if (once) st.push({ when: (s) => !s.flags[seen] && !!s.flags["met_" + id], jump: "once" });
  const eps = EPS.filter((e) => e !== "arrival" && e !== "tod");
  eps.forEach((e) => st.push({ when: (s) => REAL(s) === e, jump: "r_" + e }));
  st.push({ end: true });
  eps.forEach((e) => { const k = "talk_" + id + "_" + e; if (STORY.scenes[k]) st.push({ label: "r_" + e }, { scene: k }, { end: true }); else st.push({ label: "r_" + e }, { end: true }); });
  if (once) st.push({ label: "once" }, ...once, { flag: seen }, { talk: true, time: 2 });
  scene(key, { steps: st });
}

// ══════════════════════ GEORGIE ══════════════════════
// Smalltalk ab Tag 2 (reihum, nach Zustand): Termine, wo Jessica ist, Battle Team, Board, Astronomie
// PRE_: Einladung auf die Tribüne, nur solange Rowan nicht selbst im Team ist (team_pick, bt_induction in 55e-captains-choice.js)
const PRE_ = (s) => s.day >= 2 && !s.flags.team_pick, TP_ = (s) => !!s.flags.team_pick;
const NOBT_ = (s) => PRE_(s) && !s.flags.bt_practice_seen;   // Rowan hat noch kein Training gesehen (51c-bt-practice.js): danach entfällt der Hinweis
const D2_ = (s) => s.day >= 2, EVN_ = (s) => !!EVNEXT(s), AT_ = (id) => (s) => !!s.flags["met_" + id] && !!WHERE(s, id);
SMALL.georgie = [
  // Georgies Ei (31-deck-a.js; an Gideon verspielt: 46-isle-challenge.js)
  ONCE("georgie_egg_asked", (s) => D2_(s) && !!s.flags.georgie_gave_egg && !s.flags.gideon_has_georgie_egg && OWNS(s, "Shimmering Dragonegg", "common"),
    GE(`"Is the egg still in your box?" Very quickly, as if it didn't matter: "Eggs like the dark. It's all right if it's at the bottom."`)),
  ONCE("georgie_egg_gideon", (s) => D2_(s) && !!s.flags.gideon_has_georgie_egg && MET_("gideon")(s),
    GE(`"Gideon has my egg now. He showed me. He keeps it in a sleeve of its own, and he won't play it." A small pause. "It's all right. Cards get lost. That's why I have the box."`),
    GE(`She folds her hands round Ember. "I don't know if the sleeve is nice or sad. I think it might be both."`), AFF("georgie", -2, "Lost my egg")),
  SM(EVN_, GE((s) => { const e = EVNEXT(s); return `"There's ` + e.txt + ` ` + e.when + `." She checks a small square of paper. "` + CAP(e.det) + `. I wrote it down so I wouldn't have to ask anybody."`; })),
  SM(AT_("jessica"), GE((s) => `"If you're looking for Jessica, she's ` + WHERE(s, "jessica") + `." A pause. "She always tells me where she'll be. In case."`)),
  SM(NOBT_, GE(`"Branden says anyone can sit in the stands when the Battle Team trains." She thinks about it. "I might go. At the very top, where nobody looks."`)),
  SM((s) => s.minutes >= 1080, GE(`"It gets cold after six." She tucks Ember a little further under her arm. "She doesn't mind. She's a fire type."`)),
  SM((s) => s.day < 8, GE(`"People keep challenging me. Mostly upper-years." Very quietly. "They're very nice about it until the end."`)),
  SM((s) => s.day >= 8, GE(`"Gideon says I'm climbing like damp." She considers it with great seriousness. "I don't think it's a compliment. I've decided it is one anyway."`)),
  SM((s) => s.day >= 3 && KNOWS(s, "georgie_x_astronomy"), GE(`"Astronomy Club is on clear Wednesday nights. Thandi has written it in the green book in pencil, in case of clouds."`)),
  SM(null, GE(`"I looked for your line on the board this morning." A small, guilty pause. "I always look for people I know first. It's easier than looking for mine."`))
];
TALK("georgie", "evening1", {
  main: [
    N("In a corner of the Spectral terrace, under the first lamp to come on, Georgie sits on the step of a white cabana with a workbook on her knees and Ember propped beside her like a tutor."),
    // Rückbezug, wenn sie Rowan das Fernlernheft schon gezeigt hat (chat_georgie, amb_georgie: georgie_4)
    IF((s) => !KNOWS(s, "georgie_4"), GE(`"Hello." She closes the workbook on her pencil to keep the page. "It's correspondence. School by post. I'm behind in languages. Everybody else in the world is ahead in languages."`)),
    IF((s) => KNOWS(s, "georgie_4"), GE(`"Hello." She closes the workbook on her pencil to keep the page. "The verbs again. I'm still behind." A small sigh. "It's only been one day, so I suppose that's fair."`)),
    NOTE("georgie", "Does her ordinary school lessons by correspondence in the evenings, and is behind in languages."),
    LEARN("georgie_4", "georgie_2"),
    N("Tucked into the workbook as a bookmark is a small white card. You can read the number upside down: 107."),
    GE(`"Ms. Kirishima gave it to me. It's only provisional." She touches the corner of it, very lightly. "Magnus, then Gideon, then Branden. I said sorry three times. Thandi has written it down. Not the wins. The sorries."`),
    LEARN("georgie_x_placement", "georgie_habit"),
    GE((s) => W(3)(s) ? `"You won all three as well. I heard Ms. Kirishima read it." A small, worried look. "So tomorrow, when the board clatters, they'll look at you too. I'm sorry. It isn't very nice."`
      : W(2)(s) ? `"Two and one is a good number." She says it as if she had checked. "It's the number people don't stare at. I'd have liked two and one, a little bit."`
      : W(1)(s) ? `"One and two." She thinks about it carefully. "Branden says the first day doesn't count. He says that about every day he loses. But it's true this time. A little."`
      : `"I'm sorry about the three." Very quietly. "Mine went like that once, when I was eleven. It gets smaller. It doesn't feel as if it will, and then it does."`),
    { choice: [
      OPT(`"Want some help with it?"`, [
        GE(`"Would you?" Very quickly; then, more carefully: "Only if you're not busy. It's the past tense. It keeps happening to me."`),
        LEARN("georgie_like_2"),
        N("Ten minutes of irregular verbs. She gets four right, then six, and writes each one out twice in a small, determined hand."),
        GE(`"'I won. I have won. I had won.'" She frowns at the last one. "That one sounds like something went wrong afterwards."`),
        AFF("georgie", 1, "Helped with her homework"),
        { choice: [
        OPT("\"Here, I'll fill the last few in for you. Quicker.\"", [GE("\"It has to be my handwriting. They check.\" She draws the workbook back onto her own knees, very politely. \"Thank you, though.\""), AFF("georgie", -1, "Offered to do her homework for her")]),
        OPT("\"It means it was finished before something else happened.\"", [GE("\"Before something else.\" She writes it in the margin, small. \"That's better. Then it's only grammar.\"")])] }]),
      OPT(`"What was it like, playing Gideon?"`, [
        GE(`"He kept his gloves on the whole game. Even for shuffling." She seems to find this admirable. "When it was over he said 'well played' as if he were reading out a ruling."`),
        GE(`"I said sorry. He said 'please don't'. So I said sorry for that." A small, unhappy pause. "I don't think it helped."`),
        N("Ember, propped against the cabana, has no comment either.")], { when: MET_("gideon") }),
      OPT(`"Three wins today. Feeling proud yet?"`, [
        GE(`"Ms. Kirishima said proud is for after." She considers the dark windows. "It's quite after now. Maybe a little bit."`),
        N("She holds Ember up so she can see the chandelier through the glass, as if she had earned it too."),
        GE(`"Don't tell Branden. He'd want a turn being proud, and he's had a long day."`)]),
      OPT("Pick Ember up and quiz her on the verbs.", [
        N("You lift Ember off the step by her middle. Georgie's hands are out before you have finished, quick and careful at once."),
        GE(`"Please — ask first." She takes Ember back and smooths her crest down, the way you would straighten somebody's collar. "She doesn't know you yet. She's only polite to people she knows."`),
        LEARN("georgie_dislike_6"),
        AFF("georgie", -1, "Picked up Ember without asking")]),
      OPT("Leave her to her verbs.", [N("She has opened the workbook again before you reach the stairs. Her lips move very slightly over every word.")])
    ] },
    N("Somewhere inside the Tower a door closes, softly, at the end of a long corridor. Georgie glances at it, then back at her page, and turns Ember a little so that she can see the sea.")
  ],
  again: [GE(`"I've done nine verbs." A pause. "Ember's done none. She's a dragon."`)]
});

TALK("georgie", "day2", {
  main: [
    N("Georgie has Ember tucked under one arm and the other hand pressed flat to her collar, as if the morning might blow her away."),
    GE(`"It clattered." In a whisper. "At quarter to eight. Mine was the first flap of all of us, right at the top, and the whole Quad turned round to look at it."`),
    LEARN("georgie_x_stared_at"),
    GE((s) => `"A hundred and seven. It's only provisional." ` + (PL(s).wins === 3 ? `A small, shy glance. "You were the next one. I was glad it was you next."` : `A small, shy glance. "Yours came later. I heard it. It's a nice noise when it's somebody you know."`)),
    { choice: [
      OPT(`"Next time I'll stand in front of you, so nobody looks."`, [
        GE(`"…Would you?" She thinks about it seriously. "You're quite tall. That would work."`),
        AFF("georgie", 1, "Offered to stand in front of her"),
        NOTE("georgie", "Hates being stared at; when the ladder board clattered her name first, the whole Quad turned round.")]),
      OPT(`"Get used to it. You're the island's mascot now."`, [
        GE(`"…I don't want to be a mascot." She tucks Ember a little further under her arm. "Mascots don't play. They only get held up at the side."`),
        AFF("georgie", -1, "Called me a mascot")]),
      OPT(`"You earned the clatter."`, [
        GE(`"Everybody says that like it's nice." Barely audible. "It's nice for the board."`),
        { choice: [
        OPT("\"Then I'll clap for you. Quietly.\"", [GE("\"Quietly is all right.\" She thinks about it. \"Quietly is nice, actually.\"")]),
        OPT("\"Wave at them next time. Give them something to cheer.\"", [GE("\"…I don't think I'd like that.\" She tucks Ember a little further under her arm and looks at the floor until the idea goes away."), AFF("georgie", -1, "Wanted her to play to the crowd"), LEARN("georgie_dislike_2")])] }])
    ] },
    IF((s) => s.day === 2 && s.minutes < 540, GE(`"Orientation is at nine, in the Lecture Hall." She checks the clock on the Quad, then checks it again. "Jessica says we're to sit in the middle. It's where people ask you the fewest questions."`))
  ],
  again: [GE(`"It clattered again for a second-year. I didn't look. I was very glad it wasn't me."`)]
});

// Ortsfassungen (99-talk-route.js): die Grundfassung oben spielt auf dem Quad (nach der Tafel); an jedem anderen Ort des Tages ein eigenes Gespräch
STORY.talkHome.georgie_day2 = ["quad"];
TALK("georgie", "day2@spectral_lobby", {
  main: [
    N("Outside the great glass doors of the Spectral Tower, Georgie stands on the top step with Ember under one arm, looking down the hill toward the Quad as if it might come up and fetch her."),
    GE(`"Hello." Very quietly. "The board goes at a quarter to eight. I've been ready since half past six." She glances at the doors behind her. "Jessica says we leave at twenty past. She's timed the walk."`),
    GE(`"Mine will be the first one. Of all the first-years." She holds Ember a little tighter. "Ms. Kirishima said so yesterday. So everybody will be looking at the same place at the same time, and it'll be me."`),
    { choice: [
      OPT(`"Does Ember come to the board too?"`, [
        GE(`"She has to. She was there for all three games." A small, serious nod. "She's never seen her own number before. Well. Mine. It's sort of hers."`)]),
      OPT(`"First of all of them? Brilliant. You should stand right at the front."`, [
        GE(`"…At the front." She says it the way other people say 'in the sea'. "I'd rather stand somewhere with a tree in front of it."`),
        AFF("georgie", -1, "Wanted me at the front of the crowd")]),
      OPT(`"Walk down with us. Nobody stares at a whole group."`, [
        GE(`"…That's true. People only stare at one person." She considers you, then the hill. "Yes, please. At twenty past. Jessica will want you to be on time; she says it's the kind thing."`),
        AFF("georgie", 1, "Offered to walk down with me"),
        NOTE("georgie", "Was ready for the board at half past six on Tuesday morning, and dreaded being the first flap of all the first-years.")])
    ] }
  ],
  again: [GE(`"Seventeen minutes past." She has checked. "Three more. Then we go."`)]
});
TALK("georgie", "day2@library", {
  main: [
    N("In a quiet corner of the library, Georgie has a table to herself, a workbook, and Ember sitting up on the chair opposite like somebody waiting to be served."),
    GE(`"Sebastian gave us a little while before the next part." In a whisper, because it is a library. "Everybody else went to look at the Arena again. I came here. It doesn't clatter."`),
    GE(`"The librarian asked whether Ember needed a chair. I said she could share mine. The librarian said 'nonsense' and brought Ember a chair of her own." She looks at the chair with enormous respect. "I'm going to come here a lot."`),
    { choice: [
      OPT("Take a book off the shelf and sit down to read, quietly.", [
        N("You take the nearest book and sit. For a while there is only the sound of her pencil and the turning of your pages."),
        GE(`"…You can stay." Barely audible, without looking up. "You're good at libraries."`),
        AFF("georgie", 2, "Read quietly with me"),
        NOTE("georgie", "Spent her free time on orientation day in the library, where it doesn't clatter. The librarian gave Ember her own chair.")]),
      OPT(`"Want to come and find the others? It's a bit lonely in here."`, [
        GE(`"It isn't lonely. It's quiet." She looks at the chair, not at you. "They're different. Everybody thinks they're the same."`),
        AFF("georgie", -1, "Thought I was lonely")]),
      OPT(`"What are you working on?"`, [
        GE(`"Verbs. The ones that change in the middle." She turns the workbook so you can see a column of crossed-out words. "They don't warn you. They just change."`)])
    ] }
  ],
  again: [GE(`"Ember's on the chair still." A pause. "She doesn't read. She looks at the shelves. It's nearly the same."`)]
});
TALK("georgie", "day2@spectral_terrace", {
  main: [
    N("On the Spectral terrace, Georgie sits on the step of a white cabana with her shoes side by side beside her and Ember beside the shoes, watching the light move on the pool."),
    GE(`"Two people challenged me this morning, before orientation. A third-year and a second-year." She says it very carefully, as if reading it off a card. "Nothing moved on the board either time. I said sorry both times. One of them said 'don't'. The other one said 'it's fine', which is worse."`),
    IF((s) => s.minutes < 1140, GE(`"Thandi says I may sit out here till supper if I keep my cardigan on." She is wearing it, buttoned to the top.`)),
    IF((s) => s.minutes >= 1140, GE(`"Supper was soup. Aldous poured my water as if it were very important water." She seems to have liked that.`)),
    { choice: [
      OPT(`"Two challengers already? You'll have a queue by Friday."`, [
        GE(`"…A queue." She looks at the pool as if it might be one. "I hadn't thought about a queue."`),
        N("She draws her shoes a little closer to the step."),
        AFF("georgie", -1, "Talked about a queue of challengers")]),
      OPT(`"Next time, try saying 'good game' instead."`, [
        GE(`"'Good game.'" She tries it under her breath, the way she tries verbs. "That's not sorry. But it's nearly." A small nod. "I'll practice on Ember."`),
        AFF("georgie", 1, "Gave me something to say instead"),
        NOTE("georgie", "Was challenged twice on the first ranked morning, won both, and said sorry both times.")]),
      OPT(`"Were they close games?"`, [
        GE(`"The second one was." Very small; then, honestly: "He had a Spell I didn't know about. I liked that part best."`)])
    ] }
  ],
  again: [GE(`"I've done two pages." A pause. "Ember has done the pool. She likes looking at it."`)]
});

TALK("georgie", "classes", {
  main: [
    GE(`"Coach Delgado asked a question in Table Practicum, in front of everybody, and I knew it." A small, unhappy pause. "I didn't put my hand up. It's very high, up there, a hand."`),
    GE(`"I eat lunch in the library. The Mess is too loud; it's like a stadium where nobody's playing." She checks quickly whether that was rude. "The librarian lets Ember have a chair."`),
    LEARN("georgie_3", "georgie_dislike_2"),
    NOTE("georgie", "Eats lunch in the library because the Mess is too loud. The librarian lets Ember have a chair."),
    IF((s) => s.day === 3 && s.minutes < 870, GE(`"The Club Fair is this afternoon, on the Quad. Half past two." It is written on the back of her hand, very small. "Thandi says I may go if I stay where she can see the fountain."`)),
    IF((s) => s.day === 5 && s.minutes < 1140, GE(`"Your Commons has a bonfire tonight. Branden's allowed till half past eight." A careful pause. "I'm doing my verbs. It's fine. I'd only have said sorry to the fire."`)),
    { choice: [
      OPT(`"Just shout it out next time. Nobody bites."`, [
        GE(`"It isn't biting." Very quietly, more to Ember than to you. "It's everybody turning round at once."`),
        AFF("georgie", -1, "Told me to just shout it out")]),
      OPT(`"Next time, put your hand up halfway. Halfway counts."`, [
        GE(`"Halfway." She tries it, a few inches above her knee. "…That's not a rule." Then, very quietly: "I might."`),
        AFF("georgie", 1, "Gave her a halfway")]),
      OPT(`"What was the question?"`, [
        GE(`"Whether you may respond to a response. You may. It resolves last in, first out." It comes out crisp and exact, without a single um.`),
        N("She blinks, as if she had heard somebody else say it.")])
    ] }
  ],
  again: [GE(`"Pixel Planet is square. The whole planet." She has drawn it in the margin, with a very small dragon on it. "I put Ember in a corner. You can see both ways from a corner."`)]
});

TALK("georgie", "club_fair", {
  main: [
    IF((s) => s.day === 3 && s.minutes >= 870 && s.minutes < 1020, N("At the Astronomy Club's stall — a folding table, a cardboard telescope and a star chart held down with stones — Georgie stands at the very end, where the crowd is thinnest.")),
    GE(`"They meet on Wednesday nights at the old observatory. On clear nights." She looks at the sign-up sheet. "Thandi says she has to sign me out. She said she'd come too. She's never seen a comet either."`),
    GE(`"Somebody from the swim squad tried to sign me up for swimming. I said I'd think about it." A pause. "I'm still thinking about it. I'll be thinking about it for a long time."`),
    { choice: [
      OPT(`"Sign up. Comets don't come by twice."`, [
        N("She writes G. SANTA in small capitals at the very bottom of the sheet; then, after a moment, she draws a tiny dragon beside it."),
        LEARN("georgie_x_astronomy"),
        GE(`"So they know it's me."`),
        AFF("georgie", 1, "Talked her into the comets"),
        NOTE("georgie", "Signed up for the Astronomy Club. Thandi will sign her out for it, and come too.")]),
      OPT(`"Did anyone try to recruit you for cards?"`, [
        GE(`"Four clubs. I said I already play cards." A pause. "One of them laughed. I don't think I said anything funny."`)]),
      OPT(`"Astronomy's a bit quiet, isn't it? Pick something with people in it."`, [
        GE(`"…Quiet is why." She does not look up from the sheet. "Everything else has people in it already."`),
        AFF("georgie", -1, "Wanted me somewhere loud")])
    ] }
  ],
  again: [GE(`"There's a comet in the spring. The sign said so. I'll be fifteen."`)]
});

TALK("georgie", "bonfire", {
  main: [
    GE(`"I saw the fire from the terrace. At a quarter to seven it was only smoke, and then it was a little orange dot." She holds her finger and thumb apart. "Like a Flaming Dragonegg, before it hatches."`),
    { choice: [
      OPT("Tell her about the bonfire.", [
        N("You tell her what you know of it: the driftwood, the sparks going up into the dark, somebody's marshmallow catching and somebody else cheering it."),
        GE(`"…Thank you." She holds Ember a little tighter. "Now I was nearly there."`),
        AFF("georgie", 1, "Brought the bonfire up the hill for her")]),
      OPT(`"You could've just come down. It's not far."`, [
        GE(`"It's far back up." Not cross; only exact. "After dark, on your own. Nobody thinks about the way back. Only the way there."`),
        AFF("georgie", -1, "Didn't think about the way back")]),
      OPT(`"You didn't miss much."`, [
        GE(`"You can say if I did." She turns Ember round so that both of them are looking at you. "People always say that to me. I'd rather know."`),
        LEARN("georgie_x_tell_me"),
        NOTE("georgie", "Would rather be told what she missed than be told she missed nothing."),
        GE(`"Branden says it was the best fire ever made. He says that about every fire. So now I don't know which of you to believe."`)])
    ] }
  ],
  again: [GE(`"Branden went. He's ten." Very carefully, without any expression at all. "He told me about the marshmallows four times."`)]
});

TALK("georgie", "town", {
  main: [
    { when: (s) => s.day !== 6, jump: "sun" },
    IF((s) => s.minutes >= 630 && s.minutes < 810, N("Georgie has a corner table in Café Cantrip, a mug of hot chocolate bigger than both her hands, and Ember sitting up against the sugar bowl.")),
    GE(`"Jessica brought me on the cart. She's in the dress shop." She checks the clock over the counter. "She said twenty minutes. That was an hour and forty minutes ago. Jessica says a lady is never in a hurry."`),
    LEARN("jessica_x_town_with_georgie"),   // nicht jessica_8: die Großmutter-Geschichte erst „once she is Close“ (Bibel)
    GE(`"Thandi wrote it in the book: 'Café, with J. Montclair.'" Quietly delighted. "I've never been in the book with somebody before."`),
    { choice: [
      OPT(`"Look at you, the famous one. Sign my napkin?"`, [
        N("You push a paper napkin across the table. Two people at the next table look round to see why."),
        GE(`"Please don't." Barely audible, and already pink. "Now they're looking."`),
        AFF("georgie", -1, "Made people look")], { when: (s) => s.day === 6 }),
      OPT(`"Have you been to the card shop yet?"`, [
        GE(`"The Sleeve & Binder. Yes." Her eyes go bright. "They have sleeves with dragons on. Green ones. I bought two packets with my own money, and one is for Ember, even though she can't play."`),
        LEARN("georgie_like_7"),
        NOTE("georgie", "Bought green dragon sleeves at the Sleeve & Binder; one packet is for Ember."),
        { choice: [
        OPT("\"Your own money? Look at you, all grown up.\"", [GE("\"I've had my own money for ages.\" A small, careful pause. \"It's prize money. It goes in the post office, mostly.\""), AFF("georgie", -1, "Talked to her like a little kid"), LEARN("georgie_dislike_1")]),
        OPT("\"Can I see the dragon ones?\"", [GE("She shows you, holding the packet by the very edges so the plastic doesn't crease. \"It's the right green. I checked it against Ember.\"")])] }]),
      OPT(`"Want some company until she's back?"`, [
        N("You sit. For a while she says nothing, and neither do you; it is one of the more comfortable silences of the week."),
        GE(`"…That was nice. You didn't ask me anything about being good."`),
        LEARN("georgie_like_1"),
        AFF("georgie", 2, "Just sat with her"),
        { choice: [
        OPT("Just nod.", [N("She nods back. The silence picks up where it left off.")]),
        OPT("\"Well, you don't need me to tell you you're brilliant.\"", [GE("\"…Oh.\" The comfortable silence goes, quite gently, and doesn't come back."), AFF("georgie", -1, "Talked about being good after all")])] }])
    ] },
    { jump: "done" },
    { label: "sun" },
    GE(`"Yesterday Jessica took me to town. She tried on fourteen hats and bought none of them, and then she bought one for me." She touches the brim of a straw sun hat, far too big.`),
    LEARN("jessica_x_town_with_georgie"),
    GE(`"It's for the beach. I'm going this afternoon, with Pippa." A small, serious nod. "I've packed Ember a towel."`),
    LEARN("georgie_x_beach_with_pippa"),
    { label: "done" }
  ],
  again: [GE(`"It's my second hot chocolate." A careful sip. "I think that's allowed."`, { when: (s) => s.day === 6 }), GE(`"The hat has a ribbon. I didn't know it had a ribbon until this morning."`, { when: (s) => s.day !== 6 })]
});

TALK("georgie", "beach", {
  pre: TOWNTILL("georgie", 840),
  main: [
    IF(COVE_(1050), N("Under a sun hat that is far too big for her, Georgie sits cross-legged at a towel table weighted with shells, Ember in the shade of a bucket. An upper-year opposite her is losing, cheerfully, for the third time.")),
    GE(`"Pippa says it's allowed to win at the beach, because it isn't a tournament." She considers this. "So I'm allowed."`),
    LEARN("georgie_x_beach_with_pippa"),
    IF(COVE_(1050), GE(`"That was a fourth-year. He laughed when I won. It was a nice laugh." Then, much smaller: "Sorry." Not to you; to the fourth-year's back, already halfway to the water.`)),
    IF(NOT_(COVE_(1050)), GE(`"I beat a fourth-year at the towel table. He laughed when I won. It was a nice laugh." Smaller: "I said sorry to his back. He was already halfway to the water."`)),
    LEARN("georgie_habit"),
    { choice: [
      OPT(`"Walk me through that last turn."`, [
        GE(`"Oh. Yes." The hesitation goes right out of her. "He had two Heroes up and one answer in hand. I made him spend the answer on the egg, so the dragon was free. Then it was over."`),
        GE(`"Nobody asks how. They only ask how old I am."`),
        LEARN("georgie_like_5", "georgie_dislike_1"),
        AFF("georgie", 2, "Asked her to explain a line of play")]),
      OPT(`"Your nose is going pink."`, [
        GE(`"Pippa put the cream on. Ember's fine; she had the shade." She pulls the hat down a little further, solemn. "Dragons don't burn. It's a known fact."`),
        { choice: [
        OPT("\"I'll take your word for it.\"", [GE("\"You should. I've read about it.\"")]),
        OPT("\"Want me to ask the next one to go easy on you? You look tired.\"", [GE("\"Please don't.\" Quick and very quiet. \"Then they'd all know I was tired.\""), AFF("georgie", -1, "Offered to ask her opponents to go easy")])] }]),
      OPT(`"Go easy on them, small fry."`, [
        GE(`"I'm fourteen." Not cross; exact. "Small fry is for fish." She turns away from you, sitting a little straighter than before.`),
        AFF("georgie", -1, "Called me small fry")])
    ] }
  ],
  again: [
    GE(`"Another one wants a game." She looks almost happy about it. "A lifeguard. She says I'm not allowed to beat her in her own cove."`, { when: COVE_(1050) }),
    GE(`"There's sand in Ember." She says it the way other people report weather. "Pippa says that's how you know it was a good day."`, { when: NOT_(COVE_(1050)) })
  ]
});

TALK("georgie", "week2", {
  main: [
    GE(`"It's printed now. A whole sheet. Zeynep gave me one." She has it folded into a very small square. "I'm sixty-four."`),
    LEARN("georgie_x_week1"),
    GE(`"I said sorry to a fourth-year and a third-year and two second-years." A pause. "Branden says I'm doing it on purpose. I don't know how you'd do it on purpose."`),
    LEARN("georgie_habit"),
    { choice: [
      OPT(`"Will you send the sheet home?"`, [
        IF(BONDV("georgie", 2), GE(`"To my dad. He's an engineer on the long ferries up north. He sends a telegram on Thursdays, if the ship's near a mast." She smooths the little square on her knee. "I count the days."`)),
        IF(BONDV("georgie", 2), NOTE("georgie", "Her father is an engineer on the long northern ferry routes. He sends a telegram on Thursdays; she counts the days.")),
        Object.assign(LEARN("georgie_6"), { when: BONDV("georgie", 2) }),
        IF(BONDV("georgie", 2), AFF("georgie", 1, "Asked about home")),
        IF((s) => !BONDV("georgie", 2)(s), GE(`"Maybe." She folds it smaller still. "Somebody might like it."`)),
        { choice: [
        OPT("\"Send one to the island paper too. They'd put you on the front page.\"", [GE("\"I'd rather they didn't.\" Small and quick. \"Then people I don't know would have it.\""), AFF("georgie", -1, "Wanted her in the newspaper"), LEARN("georgie_dislike_3")]),
        OPT("\"He'll like it.\"", [GE("\"…Maybe.\" But she tucks it into her sleeve, where it will be safe.")])] }]),
      OPT(`"Branden's at eighty-nine. He's catching up."`, [
        GE(`"Is he? Oh, good." She means it entirely. "He likes my dragons. He told me so, sort of. He called them 'the enemy', but he said it about the dragons, so."`),
        N("She folds the sheet one size smaller, pleased for him.")], { when: MET_("branden") }),
      OPT(`"Enjoy it. The day you lose one, they'll stop being so nice."`, [
        N("It is meant as a joke. She goes very still, the folded sheet halfway into her sleeve."),
        GE(`"…Will they?" Then, much smaller: "I think about that. I didn't know other people thought about it too."`),
        AFF("georgie", -1, "Joked that people would stop being nice")]),
      OPT(`"Sixty-four. Does the board still clatter for you?"`, [
        GE(`"Every time. I've stopped looking up." Then, with a flash of something small and fierce: "I haven't stopped listening."`),
        AFF("georgie", 1, "Talked to her normally about it")])
    ] }
  ],
  again: [GE(`"Sixty-four." She says it the way other people say a phone number they are trying to keep. "Maybe sixty-three on Thursday."`)]
});

TODPASS("georgie", [
  GE(`"Fiona sent me a letter. To say I couldn't come to her fire, very nicely. It had a wax seal." She has, clearly, kept it. "I've never been not-invited so nicely before."`),
  NOTE("georgie", "Kept the wax-sealed letter in which Fiona told her, kindly, that she could not come to Truth or Dare."), LEARN("georgie_x_fiona_letter"), FEEL("georgie", "fiona", 1, "Not-invited her very nicely, by sealed letter")
]);

// ══════════════════════ JESSICA ══════════════════════
// ANREDE (Spielgestalter 9.12.2026): Jessica sagt KONSTANT „Mr. Vance“, das ist ihre Erziehung. Erst wenn Rowan sie bittet, ihn beim
//   Vornamen zu nennen (talk_jessica_name, unten: ab Tag 10 und Stufe Friend), sagt sie „Rowan“ (Flag jessica_calls_rowan, Helfer JV
//   in 05-helpers.js). Die Stufen bis beach laufen nur in Woche 1 und bleiben bei „Mr. Vance“; week2, SMALL und alles, was danach noch
//   laufen kann, nehmen JV(s).
SMALL.jessica = [
  SM(EVN_, JE((s) => { const e = EVNEXT(s); return `"` + CAP(e.txt) + `, ` + e.when + `, ` + JV(s) + `: ` + e.det + `." She produces a small engraved card on which it is already written. "I like to know things before they happen. It saves arriving surprised."`; })),
  SM(AT_("georgie"), JE((s) => `"Georgie is ` + WHERE(s, "georgie") + `. I know because I asked her where she would be, and she told me, and then she was." A small, satisfied nod.`)),
  SM(null, JE((s) => `"Ranked play is very like a dinner party, ` + JV(s) + `. Everybody wishes to be seated slightly higher than they deserve, and nobody may say so."`)),
  SM(F("jessica_calls_rowan"), JE(`"Rowan. Good. I have been saving a remark about Mr. Prospero's graph, and it is no use to me unheard."`)),
  SM(NOBT_, JE(`"The Tower talks of nothing but the Battle Team, and nobody on the first-year floor is on it." A delicate shrug. "One may simply walk in and watch them, I'm told. I should feel I was reading somebody's letters."`)),
  SM(AT_("ashton"), JE((s) => `"Mr. Beaumont-Lyle is ` + WHERE(s, "ashton") + `. I mention it purely so that you may choose your route."`)),
  SM((s) => s.minutes >= 1020, JE(`"It is going to be a beautiful evening. I have decided so, and I am rarely contradicted by evenings."`))
];
TALK("jessica", "evening1", {
  main: [
    N("Jessica Montclair sits on a cabana chair at the edge of the terrace in an evening dress the color of claret, reading a fourteen-year-old's grammar exercises with a gold pencil and the gravity of a magistrate."),
    JE(`"Mr. Vance. Good evening. I am checking Georgie's past tenses. She makes the same mistake every time, beautifully, and I have not the heart to tell her it is the same one."`),
    LEARN("jessica_3"),
    JE((s) => { const l = LOSS(s, "jessica"), r2 = PL_GAME(s, "jessica", 2);
      let t = `"Two and one, since you are too polite to ask. I beat Mr. Beaumont-Lyle in the first round. He bowed to me afterwards, very low, as though the result had been his idea."`;
      if (r2 && r2.opp === "rowan" && r2.won) t += ` A glance, perfectly level. "And then I beat you. I have mentioned it to nobody, and I shall go on not mentioning it."`;
      if (!l) return t;
      if (l.opp === "rowan") return t + ` A small pause. "And then I lost to you, which I had half expected, and which you did very civilly."`;
      if (l.opp === "branden") return t + ` A small pause. "Then I lost to Master Sunflower, who is ten, and who told me so twice during the game, in case it helped him."`;
      if (l.opp === "freya") return t + ` A small pause. "Then Miss Nordlicht, in the last round. She laughed the whole game through. It was not unkind. It was simply very loud."`;
      if (l.opp === "maisie") return t + ` A small pause. "Then Miss Voltage, in the last round, who said 'sorry, love' each time she took something from me, and took everything."`;
      return t + ` A small pause. "And then I lost to ` + MR(l.opp) + `, quite fairly."`; }),
    JE(`"Respectable." The word is perfectly pleasant, and quite cold at the edges. "It is what I was sent here to be. I am considering whether to be anything else."`),
    LEARN("jessica_x_placement", "jessica_x_respectable"),
    JE(`"Supper in the Tower is served at seven by a man named Aldous, who pours your water as if it were a confession." A slight lift of the brows. "And yours? I hear the Commons eat at one table, with shouting."`),
    { choice: [
      OPT(`"Seven o'clock and a man who pours your water. Must be nice."`, [
        JE(`"It is very nice." The temperature drops by perhaps a degree. "People generally say it in that tone just before they ask me to pay for something, Mr. Vance. I had hoped you would be the exception."`),
        LEARN("jessica_dislike_3"),
        AFF("jessica", -1, "Said 'must be nice'")]),
      OPT(`"Come down one evening and see for yourself."`, [
        // Die Regel (Tag, Uhrzeit, Plan) kennt Rowan schon von der Fähre (chat_jessica, isle_jessica: jessica_like_1)
        IF((s) => !KNOWS(s, "jessica_like_1"), JE(`"An invitation." She considers it the way she would consider a brooch. "Name a day and a time, Mr. Vance, and I shall consider it properly. Casual offers I only ever forget."`)),
        IF((s) => KNOWS(s, "jessica_like_1"), JE(`"An invitation." She considers it the way she would consider a brooch. "You know my terms, Mr. Vance. When you have a day and a time, bring them, and I shall consider it properly."`)),
        AFF("jessica", 1, "Very nearly invited me properly"),
        NOTE("jessica", "Likes to be invited properly: a day, a time, a plan."), LEARN("jessica_like_1")]),
      OPT(`"That's a lovely brooch."`, [
        JE(`"This is Clémence." She touches the little enamel bird at her collar. "She has been to the opera nineteen times and fallen asleep at every one. Thank you for asking after her."`),
        AFF("jessica", 1, "Noticed Clémence"),
        NOTE("jessica", "Every piece of her jewelry has a name. The enamel bird brooch is Clémence, who sleeps through operas."), LEARN("jessica_6"),
        { choice: [
        OPT("\"Does Clémence have a favorite opera?\"", [JE("\"The one with the shipwreck. She sleeps through the storm and wakes for the duet.\" Gravely. \"Exactly my taste.\"")]),
        OPT("\"It must have cost a fortune.\"", [JE("\"It was a gift.\" A small pause, perfectly polite, in which something is quietly repriced. \"One does not ask what gifts cost. One asks who gave them.\""), AFF("jessica", -1, "Asked what her brooch had cost"), LEARN("jessica_dislike_3")])] }]),
      OPT(`"What do you make of Georgie's three?"`, [
        JE(`"I make of it that she apologized three times and meant it every time." She lays the gold pencil across the workbook. "By Friday the Tower will try to make a mascot of her. Somebody ought to stand in the way."`),
        ME(`"And that's you."`),
        JE(`"I had rather hoped you would say 'one of us', Mr. Vance." She lets it stand for a moment, like a chair she has pulled out for somebody. "But yes. Until then, me."`),
        AFF("jessica", 1, "Asked about Georgie, not about me")], { when: MET_("georgie") }),
      // Ashtons Wetteinsatz (ashton_owed_word, O-035), falls nicht schon auf dem Rasen eingelöst
      OPT(`"Ashton asked me to tell you he played beautifully. In those words."`, [
        JE(`"Did he say 'beautifully'? Of course he did." The gold pencil goes down. "He plays beautifully until somebody is watching, Mr. Vance. Then he plays to be watched."`),
        JE(`"You have paid his bet. You may tell him I received it."`),
        LEARN("jessica_x_ashton_watched"),
        AFF("jessica", 1, "Paid a debt to the letter")], { when: (s) => !!s.flags.ashton_owed_word && !KNOWS(s, "jessica_x_ashton_watched") })
    ] },
    JE(`"Good night, Mr. Vance. Mind the terrace steps on your way down. They are marble, and they know it."`)
  ],
  again: [JE(`"Thirty-one mistakes, Mr. Vance. All the same one. I have drawn her a little chart."`)]
});

TALK("jessica", "day2", {
  main: [
    JE(`"A hundred and seventeen." She says the number as if it were somebody else's address. "In the middle, which is precisely where nobody looks. I find I don't mind it as much as I was raised to."`),
    JE(`"Georgie's flap went first this morning. The whole Quad turned to look, and she stepped behind me." A small, private smile. "I have never before been chosen as the thing to hide behind. I was honored."`),
    LEARN("georgie_x_hides_behind_jessica", "georgie_x_stared_at"),
    { choice: [
      OPT(`"Anything from orientation worth keeping?"`, [
        JE(`"Ms. Laurent. She said composure on camera is a profession, not a temperament." She writes nothing down; she simply looks as if she has. "I had always been told it was a duty."`),
        NOTE("jessica", "Took Ms. Laurent's line to heart: composure on camera is a profession."), LEARN("jessica_x_composure"),
        JE(`"And Professor Santángel said the ladder forgives everything except not playing. I believed him. He did not look like a forgiving man."`)], { when: ORDONE }),
      OPT(`"You made a good wall."`, [
        JE(`"How lovely." It is, unmistakably, the amused one of its meanings. "No one has ever called me a wall. I shall have it engraved."`),
        LEARN("jessica_habit"),
        AFF("jessica", 1, "Called me a good wall")]),
      OPT(`"She can't hide behind you forever, you know."`, [
        JE(`"No. Only until she chooses not to." Pleasantly, and one degree cooler. "That choice is hers, Mr. Vance. Not yours, and not the Quad's."`),
        AFF("jessica", -1, "Presumed to know best about Georgie")], { when: MET_("georgie") })
    ] }
  ],
  again: [JE(`"Mr. Vance. You will forgive me; I am writing a letter, and the lady it is for reads every word for tone."`)]
});

// Ortsfassungen: die Grundfassung oben spielt auf dem Quad (50-orientation.js stellt Jessica 07:40–08:52 dorthin und spielt talk_jessica_day2)
STORY.talkHome.jessica_day2 = ["quad"];
TALK("jessica", "day2@spectral_lobby", {
  main: [
    N("At the foot of the Spectral Tower's great glass doors, Jessica Montclair stands in a gray morning coat with her gloves in one hand, waiting with the composure of somebody who has been up since before anyone else."),
    JE(`"Mr. Vance. Good morning. Georgie and I leave at twenty past. I have timed the walk to the Quad: twelve minutes, or nine if one is anxious." A glance at a small gold watch. "We shall be early. I was raised to be early to anything at which one might be looked at."`),
    JE(`"Hers is to be the first name of all of ours. She has been told. She took the news like a summons."`),
    { choice: [
      OPT(`"I'll walk down with you both."`, [
        JE(`"How kind." It is, unmistakably, the warm one of its meanings. "Then we are a delegation. Georgie will find three of us less alarming than two and a watch."`),
        AFF("jessica", 1, "Offered to walk down with us"),
        NOTE("jessica", "Timed the walk from the Tower to the board before the first clatter: twelve minutes, or nine if one is anxious.")]),
      OPT(`"How do you feel about your own line?"`, [
        JE(`"A hundred and seventeen, provisionally." As though it were a train time. "I have been sent to a great many places to be respectable, Mr. Vance. Today I shall be respectable on a board. It is only a new wall to hang on."`)]),
      OPT(`"Want me to run ahead and save you a good spot?"`, [
        JE(`"Please don't." She is still smiling. It has simply stopped being for you. "If somebody saves us a spot, Georgie will know that somebody expected us to need one. One arrives, Mr. Vance. One does not reserve."`),
        AFF("jessica", -1, "Offered to save us a spot")])
    ] }
  ],
  again: [JE(`"Nineteen minutes past. Georgie has checked on Ember twice. Ember has been under her arm the whole time."`)]
});
TALK("jessica", "day2@boutique", {
  main: [
    N("In Maison Topdeck, Jessica sits very upright on a little gilt chair by the fitting mirror, watching Madame pin the hem of a dress that is not hers with the attention other people give to a final."),
    JE(`"Mr. Vance. Our tour has paused for an hour, and most of the Tower has gone to lie down." She does not look away from the pins. "I came here. One so seldom sees somebody be very good at a small thing."`),
    JE(`"Madame has not dropped a pin in forty minutes. I have been counting. Mr. Prospero would want the figure."`),
    { choice: [
      OPT(`"You should try something on. It'd look great on you."`, [
        JE(`"I am sure it would." Perfectly pleasant, perfectly closed. "Everything here is made to look great on somebody, Mr. Vance. I am not here to be the somebody today."`),
        AFF("jessica", -1, "Wanted me to try something on")]),
      OPT("Take the other gilt chair and watch the pins with her.", [
        N("You sit. Madame glances at you over her pins, decides you are acceptable, and goes on."),
        JE(`"…There." Very softly. "Do you see? She turns the pin before it goes in. Every time. Nobody would notice if she didn't."`),
        AFF("jessica", 2, "Sat and watched the pins with me"),
        NOTE("jessica", "Spends free hours on a gilt chair in Maison Topdeck, watching Madame pin hems. She buys nothing; that is the arrangement.")]),
      OPT(`"Are you buying anything?"`, [
        JE(`"Nothing at all." Serenely. "That is the arrangement. Madame lets me sit, and I do not pretend that I am about to spend money. We are both very honest about it."`)])
    ] }
  ],
  again: [JE(`"Thirty-two pins. Not one dropped." She says it as if reporting a victory of her own.`)]
});
TALK("jessica", "day2@cafeteria", {
  main: [
    N("In the Mess, at the very end of a long table, Jessica sits with a cup of tea she has not touched and her gloves folded beside it, watching the room like somebody in a good box at the opera."),
    JE(`"Mr. Vance. I was told the Mess at dinner is the loudest room on the island. I came to hear it at full strength." Somewhere a tray goes over. "It does not disappoint."`),
    IF((s) => s.minutes < 1140, JE(`"Supper in the Tower is at seven. Until then I am an audience."`)),
    IF((s) => s.minutes >= 1140, JE(`"Supper in the Tower began at seven. I sent my apologies to Aldous." A faint, private astonishment. "I have never sent apologies for anything before. It was surprisingly easy."`)),
    { choice: [
      OPT(`"Which table's the best show?"`, [
        JE(`"The Commons, naturally. They pass the bread by throwing it, and nobody has yet been hit." A slight lift of the brows. "That is not luck, Mr. Vance. That is rehearsal."`)]),
      OPT(`"Tea and nothing else? Let me get you a plate."`, [
        JE(`"That is kind." The parasol turns once, slowly. "I shall eat at my own table when I have finished watching this one, Mr. Vance. One does not take a plate in somebody else's theater."`),
        AFF("jessica", -1, "Fetched me a plate I hadn't asked for")]),
      OPT(`"Come and sit at the gray table for ten minutes."`, [
        JE(`"An invitation, with a duration." She considers it the way she would consider a brooch. "Ten minutes. I shall hold my tea and say nothing, and they will forget that I am there. It is my favorite way to be anywhere."`),
        AFF("jessica", 1, "Invited me to the gray table"),
        NOTE("jessica", "Came down to the Mess on orientation evening to hear it at full strength, and sat at the gray table for ten minutes.")])
    ] }
  ],
  again: [JE(`"A bread roll has crossed the room twice. Nobody has dropped it." Admiring, despite herself.`)]
});

TALK("jessica", "classes", {
  main: [
    JE(`"Casting and Media. Ms. Laurent sat Miss Solberg and me side by side at the commentary desk, which I suspect was an experiment."`),
    JE(`"Miss Solberg announced the register. With feeling. I laughed in public, and I have not done that since I was nine."`),
    NOTE("jessica", "Shares the commentary desk with Marit Solberg, who makes her laugh in public."),
    LEARN("jessica_x_desk_with_marit"),
    FEEL("jessica", "marit", 1, "Made her laugh in public at the commentary desk"),
    { choice: [
      OPT(`"What does a commentator actually need?"`, [
        JE(`"To say the thing that happened, and then be quiet." A glance toward the nearest loudspeaker. "Our second-year with the 'unbelievable' has not yet mastered the second part."`),
        LEARN("jessica_like_4"),
        AFF("jessica", 1, "Asked my opinion on something serious")]),
      OPT(`"Marit does most of the talking anyway, doesn't she?"`, [
        JE(`"She does a great deal of it." She lets you hear the full stop. "I do the part people remember afterwards. You will have to listen to find out which part that is."`),
        AFF("jessica", -1, "Assumed I was the quiet half")], { when: MET_("marit") }),
      OPT(`"I'd watch the two of you."`, [
        JE(`"You would watch Miss Solberg. Everybody does." Not unkind; accurate. "I should like to be the one people notice they had been listening to."`), LEARN("jessica_x_be_listened_to"),
        JE(`"Ms. Laurent says that is the point of a desk: one voice to watch and one to trust. She has not yet told us which of us is which."`)])
    ] }
  ],
  again: [JE(`"Ms. Laurent says my vowels are 'expensive'. I am to make them cheaper by Friday."`)]
});

TALK("jessica", "club_fair", {
  main: [
    IF((s) => s.day === 3 && s.minutes >= 870 && s.minutes < 1020, N("Jessica stands at the edge of the Top Deck's stall, where a cat-eared headset is being waved at passers-by like a net.")),
    JE(`"Miss Calloway has offered me a segment. 'Five minutes of you being posh about the ladder' was the proposal. I declined." The faintest smile. "She is treating my refusal as an opening offer."`),
    LEARN("bex_x_wants_jessica"),
    { choice: [
      OPT(`"'Posh about the ladder'? She's not wrong."`, [
        JE(`"How candid." She lets the silence sit exactly long enough for you to hear it. "Miss Calloway, at least, put it as a proposal."`),
        AFF("jessica", -1, "Agreed that I am posh")]),
      OPT(`"Take it. You'd be good."`, [
        JE(`"I should be very good." Simply. "That is the difficulty. One should never be very good at a thing one was only doing to be polite."`),
        AFF("jessica", 1, "Took me seriously")]),
      OPT(`"Make her ask properly."`, [
        JE(`"Mr. Vance." Something warms at once. "You have been listening. A time, a place and a reason. If she comes with all three, I shall say yes."`),
        LEARN("jessica_like_1"),
        AFF("jessica", 1, "Remembered how I like to be asked")])
    ] }
  ],
  again: [JE(`"She has come back twice, with a time and a place. The reason still needs work."`)]
});

TALK("jessica", "bonfire", {
  main: [
    { when: (s) => s.day !== 5, jump: "after" },
    IF((s) => s.minutes >= 1140 && s.minutes < 1320, N("Jessica has been given a folding chair at the very edge of the firelight, somebody's idea of a throne. She holds a toasting stick at arm's length, as if it might be introduced to her.")),
    JE(`"I have never held a skewer, Mr. Vance. I have been handed a great many things on sticks, at receptions. Never one that I was expected to cook."`),
    JE(`"The talking shell goes round at nine. Whoever holds it may say one true thing." She regards the dark water. "I am deciding whether I am the kind of person who holds it."`),
    { choice: [
      OPT(`"Hold it. I'll listen."`, [
        JE(`"…You will, too. I can tell." She turns the stick a little toward the fire. "Very well. If the shell comes my way, I shall not pass it on."`),
        AFF("jessica", 1, "Said he would listen"),
        NOTE("jessica", "At the Bonfire Mixer she decided to hold the talking shell, if it came her way.")]),
      OPT("Show her how to toast it.", [
        N("You turn her wrist an inch toward the embers. The marshmallow goes gold, then brown, and does not catch."),
        JE(`"Oh." Real surprise. "It is quite good. I shall not tell my mother."`),
        AFF("jessica", 1, "Taught me the marshmallow")]),
      OPT("Take the stick out of her hand and do it for her.", [
        N("You take the toasting stick from her fingers before she has quite decided to give it to you."),
        JE(`"Mr. Vance." Quite gently, and quite cool. "I had not yet asked." She lets you finish the marshmallow, and does not eat it.`),
        LEARN("jessica_dislike_1"),
        AFF("jessica", -1, "Took it out of my hands")], { when: (s) => s.day === 5 })
    ] },
    { jump: "done" },
    { label: "after" },
    JE(`"I went down to the cove last night for the bonfire. I have sand in a shoe and smoke in my hair, and Georgie says I smell like a campsite."`),
    JE(`"I held the talking shell, in the end, for nearly a minute." A small pause. "I said that I like being asked. Nobody laughed. I had prepared for somebody to laugh."`),
    LEARN("jessica_x_held_shell"),
    { label: "done" }
  ],
  again: [JE(`"The fire, Mr. Vance, is quite unrepentant. Like the loudspeaker."`)]
});

TALK("jessica", "town", {
  main: [
    { when: (s) => s.day === 6 && s.minutes >= 1110, jump: "market" },
    { when: (s) => s.day !== 6, jump: "sun" },
    JE((s) => s.minutes < 840 ? `"Georgie is in the café with a hot chocolate and a book. I am in here with a decision." Through the boutique window a hat on a stand looks back at her. "I have tried on fourteen. I shall buy none of them, and then one for her."`
      : `"This morning Georgie had the café, a hot chocolate and a book. I had Maison Topdeck and a decision." A small pause. "I tried on fourteen hats. I bought none of them, and then one for her."`),
    LEARN("jessica_x_town_with_georgie"),
    JE(`"Tonight I have planned the Night Market. Lanterns at six, the last cart at half past nine. I have it written on a card." She shows you the card. It is engraved.`),
    LEARN("jessica_2"),
    { jump: "done" },
    { label: "market" },
    IF((s) => s.minutes >= 1110 && s.minutes < 1290, N("Lanterns hang in strings over the old customs yard. Jessica stands beneath them with a small card in her gloved hand: a timetable, in her own writing.")),
    JE(`"I planned this one. Lanterns at six, skewers at seven, Madame Oru's tent at eight, the last cart at half past nine." She consults the card. "Everything has gone to plan except the skewers, which went to Mr. Beaumont-Lyle."`),
    NOTE("jessica", "Plans outings with the care other people give to deck lists: the times written on a card."),
    LEARN("jessica_2"),
    { choice: [
      OPT(`"Room in the plan for one more?"`, [
        JE(`"Next time, ask by Thursday." But she tilts the card so that you can read it. "Tonight you may have the fortune tent. I was not going to go in. I dislike being told things by strangers."`),
        LEARN("jessica_like_1"),
        AFF("jessica", 1, "Asked to join the plan")]),
      OPT(`"Let me pay for something tonight. My treat."`, [
        JE(`"That is kind." She is already opening her own purse. "I would rather each of us paid for our own lanterns, Mr. Vance. It keeps an evening simple."`),
        LEARN("jessica_dislike_7"),
        AFF("jessica", -1, "Offered to pay")]),
      OPT(`"Who's Madame Oru?"`, [
        JE(`"She reads your own deck back to you, for five SC." A pause. "I'm told she is never wrong and never clear. I know several people like that, and none of them charge."`)])
    ] },
    { jump: "done" },
    { label: "sun" },
    JE(`"Yesterday I tried on fourteen hats and bought one, for Georgie. She wore it to bed. Thandi had to be told that it was permitted."`),
    LEARN("jessica_x_town_with_georgie"),
    { label: "done" }
  ],
  again: [JE(`"The plan, Mr. Vance, is holding."`)]
});

TALK("jessica", "beach", {
  main: [
    JE(`"The cove is having its beach day. I sent my regards by Georgie, in a very large hat."`),
    JE(`"Sand gets into the clasp of a bracelet and stays for a fortnight. I have lost an afternoon to sand before." A small shrug of one shoulder. "I am told I should lose one again sometime. On purpose."`),
    { choice: [
      OPT(`"It's only sand. Don't be so precious."`, [
        JE(`"Precious." She tries the word as if it were a stone in her shoe. "I shall add it to the list of things I have been called by people who have never lost a bracelet."`),
        AFF("jessica", -1, "Called me precious")]),
      OPT(`"Next time I'll come and fetch you. With a time and a place."`, [
        JE(`"And a towel." Dry. "And a chair. Then we shall see."`),
        AFF("jessica", 1, "Offered to fetch me properly")]),
      OPT(`"Georgie's winning down there."`, [
        JE(`"Of course she is." Fondly, entirely without surprise. "Did anyone put cream on her nose?"`),
        N("You tell her Pippa did."),
        TELL("jessica", "georgie_x_beach_with_pippa"),
        JE(`"Good. Then I may stop thinking about it." She will not.`)])
    ] }
  ],
  again: [JE(`"Good afternoon, Mr. Vance. You have sand on your shoe. I mention it only so that you know I noticed."`)]
});

TALK("jessica", "week2", {
  main: [
    JE(`"The printed sheet." She has a copy folded into her book like a pressed flower. "I have moved nine places this week and told nobody. You are the first, which I suppose makes it news."`),
    LEARN("jessica_x_week1_rise"),
    JE((s) => `"I lose gracefully, ` + JV(s) + `. I was trained to. It turns out that I do not lose very often, and nobody trained me for that at all."`),
    NOTE("jessica", "Loses gracefully, and far less often than her rank suggests."),
    LEARN("jessica_5"),
    IF(MET_("georgie"), JE(`"Georgie is sixty-four. She has folded her copy into a square the size of a stamp and keeps it in her sleeve. I am not to mention it to her, so I am mentioning it to you."`)),
    { choice: [
      OPT(`"Nine places. You should celebrate."`, [
        JE(`"With what, a parade?" Amused. "I shall have a cup of tea at precisely the correct temperature. It is the most dissolute thing I know how to do."`)]),
      OPT(`"Why tell nobody?"`, [
        JE(`"Because it is nobody's business but the ladder's, and the ladder is very discreet." A pause. "And because if I am going to be watched, I should like it to be for something I chose."`),
        JE(`"Besides, Mr. Prospero will have told everyone by lunch. He has a graph."`),
        AFF("jessica", 1, "Asked why"),
        NOTE("jessica", "Would rather be watched for something she chose than for what she was sent here to be."), LEARN("jessica_x_respectable"),
        { choice: [
        OPT("\"If you ever need anything up there, say so. Even just money for the tea.\"", [JE("\"Tea, I can afford.\" Courteous, and quite final. \"Do keep your coins somewhere I cannot see them.\""), AFF("jessica", -1, "Offered her money"), LEARN("jessica_dislike_7")]),
        OPT("\"Then I'll keep it to myself too.\"", [JE("\"Then we shall be the only two people on this island who can keep a secret.\" A glance. \"Do try not to look smug about it.\"")])] }]),
      OPT(`"Must be hard, being watched all the time up there."`, [
        JE((s) => `"Is it?" Pleasantly, and a little cooler. "Pity keeps less well than tea, ` + JV(s) + `. Please don't trouble yourself to bring me any."`),
        LEARN("jessica_dislike_4"),
        AFF("jessica", -1, "Pitied me")])
    ] }
  ],
  again: [JE((s) => `"` + JV(s) + `. Still nine places. I have checked twice, which is once more than is dignified."`)]
});

// Jessica war im Kreis: der Abend aus ihrer Sicht
TALK("jessica", "tod", {
  main: [
    { when: F("tod_ashton_betrayed"), jump: "ash" },
    { when: F("tod_jessica_sand"), jump: "sand" },
    { when: F("tod_pried_jessica"), jump: "pried" },
    { when: F("tod_asked_jessica"), jump: "asked" },
    JE(`"Agathe has gone back in her casket. She enjoyed the funeral." A glance at you. "Fiona's fire, I mean. It was very nearly one."`),
    { jump: "home" },
    { label: "ash" },
    JE(`"That was unkind of you, Mr. Vance, and of the evening." Quite level. "He has not mentioned it once since. That is how I know."`),
    { jump: "home" },
    { label: "sand" },
    JE(`"I still have sand in my shoes from the fire, Mr. Vance. I have decided to keep it."`),
    JE(`"Silk recovers, I am told. I had not known that I did."`),
    { jump: "home" },
    { label: "pried" },
    JE(`"Mr. Vance." A courtesy, exactly measured. "I enjoyed the fire. I enjoyed some of the questions." Nothing else; it is enough.`),
    { jump: "home" },
    { label: "asked" },
    JE(`"I read the financial pages this morning, as I told you I would have. They were a day late and very dull. I kept thinking about the wax seal."`),
    { label: "home" },
    JE(`"We came up the hill at twenty to one. Miss Brandt was at the top of the Tower stairs with her book open. She wrote something down, very small."`), LEARN("jessica_x_late_from_tod", "anni_1")
  ],
  again: [JE(`"Agathe sends her regards, Mr. Vance. She has asked to go to the next one."`)]
});

// Der Vorname (talk_jessica_name): Rowan bittet sie, ihn beim Vornamen zu nennen. Option in ihrer Gesprächshülle (STORY.talkExtra,
//   99-talk-route.js), frühestens an Tag 10 und erst ab Stufe Friend (Zuneigung über 50; bis Tag 21 sind in Akt 1 höchstens 66
//   erreichbar, ohne Geschenke deutlich weniger: die Bitte ist der Lohn für viel Nähe, kein Pflichtschritt). Sie gibt nach, und für sie
//   ist das ein Zugeständnis. Setzt jessica_calls_rowan (danach „Rowan“, JV in 05-helpers.js) und s.vars.jessica_named (Tag der Bitte).
//   Rückgriff auf die Fähre nur, wenn sie dort nach dem Nachnamen gefragt hat (chat_jessica_offered, 35-stern-a.js).
const JNAME_ASK = "\"Jessica. Please, call me Rowan.\"";
const JNAME_OK = (s) => s.day >= 10 && BONDV("jessica", 2)(s) && !s.flags["jessica_calls_rowan"];
scene("talk_jessica_name", { steps: [
  N("She does not answer at once. She turns the ring on her smallest finger a full circle, and back again, and only then looks at you."),
  JE(`"Mr. Vance." She lets it stand between you for a moment, so that you can see what it looks like. "You call me Jessica, and I have let you. I noticed that I let you."`),
  JE(`"It is not a coldness. I should like you to understand that first. It is a railing. One puts it up so that nobody falls, and then one forgets that it is there."`),
  JE(`"In my family one does not use a first name. One gives it, seldom, and one does not ask for it back."`),
  { choice: [
    OPT(`"Then I'm asking you to give it."`, [
      JE(`"Yes. You are." A long pause, for her. "Plainly, and without a joke to stand behind. That is the correct way to ask for a thing. I had not expected you to know it."`),
      AFF("jessica", 1, "Asked plainly")]),
    OPT(`"Take your time. I'm not in a hurry."`, [
      JE(`"No. You never are, with me." Something at the corner of her mouth gives way. "You let me set the pace. You have done it from the beginning, and I have been keeping count."`),
      NOTE("jessica", "Likes to set the pace herself, and notices who lets her."), LEARN("jessica_like_6"),
      AFF("jessica", 2, "Let me set the pace")]),
    OPT(`"Everyone else calls me Rowan."`, [
      JE(`"Everyone else." She hands the word back to you between two fingers. "I have never once done a thing because everyone else did it, Mr. Vance. My mother has been trying for nineteen years."`),
      N("The silence goes on long enough to become an answer of its own. In the end she seems to accept it as one."),
      AFF("jessica", -1, "Said everyone else does")])
  ] },
  IF(F("chat_jessica_offered"), JE(`"On the ferry I said that it was a name for your friends." A small pause. "I find I have run out of ways to pretend I meant somebody else."`)),
  N("She looks away for a moment, at nothing in particular. When she looks back, she has decided."),
  JE(`"…Rowan." Carefully, the way one sets down something that was not cheap. "There. It is said, and it stays said. I do not take back what I have given. It is the one extravagance I allow myself."`),
  N("Her hand has gone, without her noticing, to the brooch at her collar. She takes it away again."),
  JE(`"You will have to be patient with me a little longer. For a week or so I shall very likely begin with 'Mr.' and have to correct myself. Please do not help."`),
  { flag: "jessica_calls_rowan" },
  { run: (s) => { s.vars = s.vars || {}; s.vars["jessica_named"] = s.day; } },
  NOTE("jessica", "Calls you Rowan now. She does not use first names; she gives them, seldom. She gave you yours when you asked."),
  LEARN("jessica_x_first_names"),
  JE(`"Now go on with your day, Rowan, before I say it a third time and become sentimental. One is never sentimental in public."`),
  { time: 6 }
] });
STORY.talkExtra = STORY.talkExtra || [];
STORY.talkExtra.push((id) => id !== "jessica" ? null : [{ text: JNAME_ASK, when: JNAME_OK, steps: [ME(JNAME_ASK), { scene: "talk_jessica_name" }] }]);
// Einmal danach, an einem späteren Tag, beim ersten Wiedersehen: „Mr. —“, dann „Rowan“ (vorn in talk_jessica_week2 und nach der Marke
//   small, damit auch eve_jessica_week2 aus 99-talk-route.js es spielt). Danach s.vars.jessica_named = -1.
const JSLIP = (s) => !!s.flags["jessica_calls_rowan"] && ((s.vars || {})["jessica_named"] || 0) > 0 && s.day > s.vars["jessica_named"];
{
  const st = STORY.scenes["talk_jessica_week2"].steps, at = st.findIndex((x) => x && x.label === "small");
  if (at >= 0) st.splice(at + 1, 0, { when: JSLIP, jump: "jslip" });
  st.unshift({ when: JSLIP, jump: "jslip" });
  st.push({ label: "jslip" },
    JE(`"Mr. —" She stops, and begins again with great dignity. "Rowan." A small breath, aimed entirely at herself. "You did not help. Thank you for that."`),
    { run: (s) => { s.vars["jessica_named"] = -1; } }, { time: 1 }, { end: true });
}

// ══════════════════════ ANNI ══════════════════════
SMALL.anni = [
  SM(EVN_, AN((s) => { const e = EVNEXT(s); return `"` + CAP(e.txt) + `, ` + e.when + `. ` + CAP(e.det) + `." It is underlined in her book. "I am telling you so that somebody in the Commons has it correctly."`; })),
  SM((s) => s.day >= 3, AN(`"The Judge Circle meets on Mondays at seven, Seminar Room 2B. Bring a ruling you got wrong." A pause. "Everyone has one. The ones who say they have not usually have two."`)),
  SM((s) => s.minutes >= 1080, AN(`"Lights-out on the first-year floor is half past ten. It has been observed twice this week. I am treating that as a trend."`)),
  SM((s) => s.day < 8, AN(`"Twenty places either way. I have drawn both lines in my book." The pen clicks. "I have not yet stepped over either of them. Nobody has asked me to."`)),
  SM((s) => s.day >= 8, AN(`"Four places up on the printed sheet. I have underlined it once." A pause. "Twice would be vanity."`)),
  SM(AT_("georgie"), AN((s) => `"Miss Santa is ` + WHERE(s, "georgie") + `, if you were looking for her. She usually is, at this hour."`)),
  // Rückwirkend zur Quest „Under Sixteen“ (71-q-branden-ding.js): Annis Werktagsrunde durch die Rare Hall
  SM((s) => s.day >= 8 && (s.day - 1) % 7 < 5, AN(`"On weekdays at five I read the noticeboards in the Rare Hall. All of them, in order." The pen clicks. "Somebody pins a notice upside down at least once a week. It is never the same somebody."`), LEARN("anni_x_noticeboard_round")),
  SM(NOBT_, AN(`"Spectators at Battle Team practice may not use flash. It is on the notice by the Arena doors." Precisely. "I have read the notice. I appear to be the first."`))
];
TALK("anni", "post_placement", {
  main: [
    N("In the reference section of the library, Anni has a rule booklet open beside an older copy of the same booklet, and is comparing them line by line with the tip of her red pen."),
    LEARN("anni_4"),
    AN(`"One and two." Before you can ask. "My dogs performed adequately. I did not. I hesitated over a ruling I knew, in my own game, which is not an infraction but ought to be."`),
    LEARN("anni_x_placement"),
    AN((s) => { const g2 = PL_GAME(s, "anni", 2), g3 = PL_GAME(s, "anni", 3);
      let t = `"Round one, Miss Bell. She played faster than I could think, which I had not known was a style.`;
      if (g2 && g2.opp === "rowan") t += g2.won ? ` Round two, you. I won. I should like it noted that I did not enjoy it as much as I expected to.` : ` Round two, you. You will remember it better than I do; I was busy losing.`;
      else if (g2) t += ` Round two, ` + MR(g2.opp) + (g2.won ? `. I won.` : `, who was kind about it, which was worse.`);
      if (g3) t += g3.won ? ` Round three I won, against ` + MR(g3.opp) + `. It was the only game in which I did not hesitate.` : ` Round three I lost, to ` + MR(g3.opp) + `. I have the turn written down.`;
      return t + `"`; }),
    AN(`"This edition has moved a paragraph. Four-two used to be four-three. Nobody announced it. Somebody always ought to announce it."`),
    NOTE("anni", "Files her rule booklets by edition, and knows what changed in each."),
    { choice: [
      OPT(`"Did you get to ask Ms. Kirishima anything?"`, [
        AN(`"Afterwards. She was not busy." The flush starts at the collar. "I asked whether a penalty is a punishment. She said: 'A penalty is information.' Four words. I have been thinking about them for an hour."`),
        LEARN("anni_x_penalty_is_information"),
        AFF("anni", 1, "Remembered my question"),
        NOTE("anni", "Asked Ms. Kirishima whether a penalty is a punishment. The answer: 'A penalty is information.'")],
        { when: (s) => !!(s.scenesDone && s.scenesDone["isle_anni"]) }),   // Rowan hat sie auf der Insel Ms. Kirishima beobachten sehen
      OPT(`"You know every edition by heart? That's a bit robotic."`, [
        AN(`"I am not a robot." The flush arrives at once. "A robot would not mind being called one."`),
        N("She puts the older booklet away, spine inward, rather harder than it needs."),
        LEARN("anni_dislike_2"),
        AFF("anni", -1, "Called me a robot")]),
      OPT(`"One and two isn't bad for a judge."`, [
        AN(`"It is not bad for a judge. It is not good for a player. Today I am both." She closes the older booklet. "Tomorrow I intend to be mainly a judge."`),
        AN(`"There is a Judge Circle. Mondays, I am told. I have not yet found out where." A small, decided nod. "I shall have found out by Monday."`)]),
      OPT(`"Which ruling did you hesitate over?"`, [
        AN(`"Whether a response may target a card that is already leaving play." She says it in one breath, like a thing she has been holding. "It may. It fizzles. I knew that. I looked at Miss Bell, and I asked myself, instead of the rule."`),
        AN(`"Do not ask the opponent with your face. That is the lesson." She writes it in the margin, in red. "I shall not need to be told twice."`),
        AFF("anni", 1, "Asked about the ruling, not the score")])
    ] },
    AN(`"The library closes at ten. I intend to be gone by six." She opens the older booklet again. "Supper in the Tower is at seven."`)
  ],
  again: [AN(`"Paragraph four-two. Formerly four-three." She does not look up. "I am telling you so that somebody knows."`)]
});

TALK("anni", "evening1", {
  main: [
    N("Anni stands at the Tower's great glass doors with her heels together, a sheet of paper in one hand and a roll of tape in the other, waiting for the doors to finish being in the way."),
    AN(`"Lights-out on the first-year floor: half past ten." She tapes the sheet to the inside of the glass, exactly level. "It was not posted. Now it is posted. I walk the corridor at ten."`),
    LEARN("anni_1"),
    AN(`"Supper was at seven. I had eaten earlier." Quickly, the way a person says a thing she has said before.`),
    LEARN("anni_10"),
    { choice: [
      OPT(`"Eaten earlier? You should still have something."`, [
        AN(`"I said I had eaten." The flush, and then nothing at all. She smooths the tape flat with her thumb, twice. "Good night, Mr. Vance."`),
        AFF("anni", -1, "Commented on my supper")]),
      OPT(`"Need a hand with the tape?"`, [
        N("You hold the corner. She smooths the tape down along all four edges, twice."),
        AN(`"Thank you." A pause. "Four people on this floor have already asked me whether I am a prefect. I am not. Nobody asked me to be. That is not the same as nobody needing one."`),
        AFF("anni", 1, "Held the corner"),
        NOTE("anni", "Has appointed herself monitor of the Spectral first-year floor, and walks the corridor at ten each night.")]),
      OPT(`"Half past ten? On the first night?"`, [
        AN(`"Especially on the first night." Crisp. "On the first night people decide what kind of floor it is going to be. Somebody has to decide it on purpose."`)]),
      OPT(`"How is the Tower's first night going?"`, [
        AN(`"Eight residents on the first-year floor." She does not need to look anything up. "Mr. Beaumont-Lyle is on the terrace with a flower and the sea. Mr. Pryce is at the terrace bar with a glass of water he has not touched in forty minutes."`),
        AN(`"Mr. Prospero has gone down to the Quad to look at an empty board. Master Sunflower was timing pebbles on the front steps until the junior warden collected him." A precise pause. "Miss Santa is doing her verbs. Miss Montclair is correcting them."`),
        AN(`"Miss Camara has signed out to 'the sea'." The pen clicks once. "The sea is not a room. I have written it down as she gave it."`),
        AN(`"And I am taping a sheet to a door. That is everyone." The flush, faintly. "I did not set out to know it. One simply notices, on a corridor."`),
        { choice: [
        OPT("\"And who notices you?\"", [AN("\"Nobody needs to.\" A pause, as if her own sentence had surprised her. \"That is the advantage of the clipboard.\"")]),
        OPT("\"Remind me never to end up on your list.\"", [AN("\"There is no list.\" The flush, briefly. \"There is a sheet on a door. Lists are for people who tell on other people.\""), AFF("anni", -1, "Joked about being on her list"), LEARN("anni_dislike_2")])] }])
    ] },
    AN(`"Tomorrow at a quarter to eight they put us on the board. In the order we finished." She checks the tape one more time. "I shall be standing exactly where I can see my own line and nobody can see me reading it."`)
  ],
  again: [AN(`"The sheet is still level. I checked."`)]
});

TALK("anni", "day2", {
  main: [
    AN(`"A hundred and twenty-nine. Provisional." She has written it at the top of a fresh page. "Challenges within twenty places. I have drawn a line at a hundred and nine and another at the bottom. I shall stay within the lines."`),
    IF(ORDONE, AN(`"At orientation the Charter was read aloud. I followed in my own copy." A beat. "There is a misprint on page nine. I have informed the council, in writing."`)),
    Object.assign(LEARN("anni_x_charter_misprint"), { when: ORDONE }),
    IF((s) => !ORDONE(s), AN(`"Orientation is at nine, in the Lecture Hall. The Charter is read aloud first." She pats a small bound copy in her blazer pocket. "I have brought my own, to follow along."`)),
    { choice: [
      OPT(`"What's the misprint?"`, [
        AN(`"'Shall' for 'may'." She watches to see whether you understand how serious that is. You do your best. "It turns a permission into a duty. Somebody could be penalized for not doing a thing they were only allowed to do."`),
        AFF("anni", 1, "Took the misprint seriously"),
        { choice: [
        OPT("\"Honestly, nobody's getting penalized over one word.\"", [AN("\"Not yet.\" The pen clicks. \"That is usually how it is said, just before somebody is.\""), AFF("anni", -1, "Waved the misprint away")]),
        OPT("\"Did the council write back?\"", [AN("\"Not yet. They have until Friday under section four.\" She has, of course, checked.")])] }], { when: (s) => ORDONE(s) && !s.flags.or_saw_misprint }),
      // Rowan hat Seite neun im Saal selbst gelesen (or_saw_misprint, 50-orientation.js)
      OPT(`"'Shall' for 'may'. I read it too."`, [
        AN(`"You noticed." The flush starts at the collar and she lets it. "Nobody notices. I had allowed for nobody."`),
        AN(`"The council has until Friday under section four." A small, decided nod. "I shall tell them I was not the only reader. It reads better."`),
        AFF("anni", 1, "Read page nine himself")], { when: (s) => ORDONE(s) && !!s.flags.or_saw_misprint }),
      OPT(`"Does anyone read page nine?"`, [
        AN(`"Now two of us do." Not quite a joke. Very nearly.`),
        { choice: [
        OPT("\"Lend me yours. I'll read page ten.\"", [AN("She hands you the little copy as if it were a borrowed glove. \"Return it with the corners flat, please.\"")]),
        OPT("Fold the corner of page nine down for her, so she can find it again.", [N("You crease the corner neatly. She looks at it for a moment."), AN("\"…That is a dog-ear now.\" She smooths it with her thumb, twice, which does not help. \"It will always be one.\""), AFF("anni", -1, "Dog-eared her copy of the Charter"), LEARN("anni_dislike_3")])] }], { when: ORDONE }),
      OPT(`"You brought your own copy?"`, [
        AN(`"Somebody ought to check that what is read aloud is what is written down." The pen clicks once. "It usually is. I should like to know for certain."`)], { when: (s) => !ORDONE(s) })
    ] }
  ],
  again: [AN(`"The council has acknowledged receipt." She seems more pleased by this than by her rank.`, { when: ORDONE }), AN(`"Nine o'clock. I intend to be seated by a quarter to."`, { when: (s) => !ORDONE(s) })]
});

// Ortsfassungen: die Grundfassung oben spielt auf dem Quad (50-orientation.js stellt Anni 07:40–08:52 dorthin und spielt talk_anni_day2)
STORY.talkHome.anni_day2 = ["quad"];
TALK("anni", "day2@spectral_lobby", {
  main: [
    N("Outside the Spectral Tower, Anni stands beside the great glass doors with a pocket watch open in her palm, checking the sheet taped to the inside of the glass for the second time this morning."),
    AN(`"Miss Santa and Miss Montclair are ready. Miss Camara left at six with a towel. Four residents are still upstairs." She does not look up from the watch. "The board does not wait for breakfast, and breakfast does not wait for the board. Somebody has to choose for them."`),
    AN(`"At twenty-five to eight I shall knock once on each of their doors, and then I shall walk to the Quad without them." The watch clicks shut. "Once is a reminder. Twice is nagging. I have decided that, and written it down."`),
    { choice: [
      OPT(`"Just knock twice. Nobody's going to mind."`, [
        AN(`"Then I should be the person who knocks twice." Crisp; the flush arrives at once. "People decide very early which person that is, Mr. Vance. I should like it not to be me."`),
        AFF("anni", -1, "Told me to knock twice")]),
      OPT(`"Who decided once was a reminder?"`, [
        AN(`"I did. Then I wrote it down, which is how most rules begin." She considers this. "It is not a good argument. It is an accurate one."`)]),
      OPT(`"Walk down with me afterwards. You can keep the time."`, [
        AN(`"I keep it anyway." The flush starts at her collar. "…But I should prefer to walk with somebody who arrives where he says. Yes. At twenty-five to."`),
        AFF("anni", 1, "Offered to walk down with me"),
        NOTE("anni", "Knocks once, never twice, on the doors of late Tower first-years. Twice would be nagging.")])
    ] }
  ],
  again: [AN(`"Two of four have come down. The other two have been knocked for. Once."`)]
});
TALK("anni", "day2@library", {
  main: [
    N("In the reference section of the library, Anni has two copies of the Charter open side by side, her own small bound one and the library's heavy reference edition, and is reading one against the other with the tip of her red pen."),
    AN(`"Page nine. Article three." Before you can ask. "I wished to know whether the misprint is in the Charter or only in the copies. If it is in the Charter, it is not a misprint. It is the law."`),
    AN(`"It is only in the copies." She breathes out, very slightly. "The reference edition says 'may'. Somebody printed a great many little ones with 'shall', and nobody announced it."`),
    { choice: [
      OPT("Hold the heavy reference copy flat for her.", [
        N("You hold the big book open at the page while she copies the line from it, word for word, into the margin of her own."),
        AN(`"Thank you." Quietly. "One should never quote from memory when the source is within reach. Even one's own memory. Especially that."`),
        AFF("anni", 1, "Held the reference copy open"),
        NOTE("anni", "Checked her copy of the Charter against the library's reference edition: the 'shall' misprint is only in the printed copies.")]),
      OPT(`"So what happens now?"`, [
        AN(`"I add one line to my letter to the council: 'Original unaffected.'" The pen clicks once. "It makes the letter shorter and the problem smaller. Both are improvements."`)]),
      OPT(`"Why not just fix the little copies yourself? You've got the pen."`, [
        AN(`"Correcting a document that is not mine is not a correction. It is vandalism with good intentions." The flush, at once. "I should like to be asked first, Mr. Vance. By somebody with the authority."`),
        AFF("anni", -1, "Suggested I correct the copies myself")])
    ] }
  ],
  again: [AN(`"'May.'" With deep satisfaction. "In the original. I have it in pencil, with the shelf mark."`)]
});
TALK("anni", "day2@spa", {
  main: [
    N("In the quiet room of the Campus Spa, Anni sits very upright on a cedar bench in a white robe, her bun undisturbed and her eyes closed with great correctness, a small sand timer running on the bench beside her."),
    AN(`"Mr. Vance." She does not open her eyes. "Residents of the Tower may use the spa without charge. Not to use it would be wasting a provision. So I am using it, for one turn of the glass."`),
    AN(`"The sign says 'silence, please'. Three people have spoken since I sat down." She opens one eye. "Four, now. I am including you. I am not including myself, because I am replying, which is permitted."`),
    { choice: [
      OPT(`"How long is one turn of the glass?"`, [
        AN(`"Twenty minutes. I turn it once." She closes the eye again. "Turning it twice would be indulgent."`)]),
      OPT("Sit at the other end of the bench and say nothing at all.", [
        N("You sit. The sand runs. For a while nobody breaks the sign."),
        AN(`"…That was correct," she says at last, very quietly. "Most people cannot manage a whole minute."`),
        AFF("anni", 1, "Kept the sign with me"),
        NOTE("anni", "Uses the spa for exactly one turn of a twenty-minute sand glass, and keeps the 'silence, please' sign for everyone.")]),
      OPT(`"You're relaxing with a timer? That's very you."`, [
        AN(`"It is." Both eyes open, and the flush with them. "Relaxing without a timer is only lying down, Mr. Vance. Anybody can do that."`),
        AFF("anni", -1, "Teased me about the timer")])
    ] }
  ],
  again: [AN(`"Seven minutes remaining." Eyes closed. "Please whisper your goodbye."`)]
});

TALK("anni", "classes", {
  main: [
    AN(`"Lore and History. 'Flavor text is evidence. Weigh it like evidence.' Two people stayed behind to ask Professor Ashdown on what scale. Miss Al-Sayed and I."`),
    AN(`"She asks what a rule is for. I ask where it is written. We have agreed to check each other's calls." The red pen clicks once. "It is going to be a very long year. I am looking forward to it."`),
    NOTE("anni", "Rivals with Noor, the other judge of the year: they check each other's calls."),
    LEARN("anni_x_noor_calls"),
    REL("anni", "noor"),
    { choice: [
      OPT(`"Which of you won?"`, [
        AN(`"Nobody 'won'. It was a question, not a duel." The flush, faintly. "…Professor Ashdown said mine was more precise and hers more useful. I am still deciding which I would rather have been told."`),
        AFF("anni", 1, "Asked how it went")]),
      OPT(`"Are you blushing?"`, [
        AN(`"It is warm." The flush climbs to her hairline regardless. "Remarking on the color of a person's face is not a ruling, Mr. Vance. It is only rude."`),
        AFF("anni", -1, "Teased me about blushing")]),
      OPT(`"Sounds like you've found a friend."`, [
        AN(`"A colleague." Instantly. Then, after a moment, as if checking the paragraph: "It is possible to have both."`)])
    ] }
  ],
  again: [AN(`"The first organized tournament. 'Thirty years ago this spring,' said the slide. It did not give the month. I have found the month." She seems to have been waiting to say it to someone.`)]
});

TALK("anni", "club_fair", {
  main: [
    IF((s) => s.day === 3 && s.minutes >= 870 && s.minutes < 1020, N("The Judge Circle's stall is the tidiest on the Quad: one table, one sign, one sign-up sheet in a plastic sleeve. Anni has signed it first, on the top line, and now guards it from rain that is not falling.")),
    AN(`"Mondays, seven o'clock, Seminar Room 2B. 'Bring a ruling you got wrong.'" She reads the sign aloud like a summons. "I have several candidates. That is itself a finding."`),
    LEARN("anni_x_judge_circle"),
    { choice: [
      // setzt voraus, dass Rowan Anni an Bord beim Zählen erlebt hat
      OPT(`"If I ever get a penalty, I'll just smile at you."`, [
        AN(`"Then you will receive the penalty and a note about the smile." The pen clicks once. "Charm is not a defense, Mr. Vance. It is usually the evidence."`),
        LEARN("anni_dislike_1"),
        AFF("anni", -1, "Tried charm on me")]),   OPT(`"Bring the one from the ferry."`, [
        AN(`"Which one from the —" She stops. The flush climbs from the collar to the ears. "…I miscounted the collars. By one. It was you, without a jacket. I had not decided whether you counted."`),
        AFF("anni", 1, "Remembered the ferry"),
        NOTE("anni", "Miscounted the collars on the ferry by one: you, without a jacket."), LEARN("anni_x_collar_count"), TELL("anni", "rowan_x_no_jacket")],
        { when: (s) => !!(s.scenesDone && s.scenesDone["ferry_anni"]) }),   OPT(`"Joining anything else?"`, [
        AN(`"No." Then, more precisely: "The theater has asked for a prompter. Someone who knows every line and says nothing until it is needed." She looks at the theater stall, and then very firmly away. "I am considering it."`), LEARN("anni_x_prompter"),
        { choice: [
        OPT("\"Prompter? You should be on stage. That blush would steal the show.\"", [AN("\"I would prefer it did not steal anything.\" Very correct; the color takes some time to go down. \"The prompter sits in the dark. That is the point of the prompter.\""), AFF("anni", -1, "Teased her about blushing"), LEARN("anni_dislike_5")]),
        OPT("\"You'd be a perfect prompter.\"", [AN("\"I would be an adequate one.\" The flush, just at the ears. \"Adequate is plenty, backstage.\"")])] }])
    ] }
  ],
  again: [AN(`"Fourteen names on the sheet. Two are illegible. I have written the legible version underneath, in pencil, in case."`)]
});

TALK("anni", "bonfire", {
  main: [
    AN(`"Eight residents of this tower signed out to the cove for the bonfire." She has a page for it. "Six were back by half past ten. I have the other two names."`),
    LEARN("anni_x_keeps_count"),
    AN(`"I am not reporting them. I am telling you." She closes the book. "There is a difference, and I should like somebody on this island to know it."`),
    LEARN("anni_2"),
    { choice: [
      OPT(`"Who were the two?"`, [
        AN(`"That is precisely the kind of question that turns a list into gossip." Calmly. "Ask me something else."`)]),
      OPT(`"Why not report them?"`, [
        AN(`"Because they were seeing a first-year from the Commons home first, and that is not in any paragraph." The pen clicks once. "It ought to be. As an exception."`),
        LEARN("anni_2"),
        AFF("anni", 1, "Asked why, not who"),
        NOTE("anni", "Some people she only tells, and does not write up.")]),
      OPT(`"Careful. People will start calling you a snitch."`, [
        AN(`"People already do." Very evenly. "I had hoped you would not be one of them."`),
        LEARN("anni_dislike_2"),
        AFF("anni", -2, "Used the word snitch")])
    ] }
  ],
  again: [AN(`"Two names. Still not reported. Still telling."`)]
});

TALK("anni", "town", {
  main: [
    { when: (s) => !(s.day === 6 && s.minutes >= 1140), jump: "day" },
    IF((s) => s.minutes >= 1140 && s.minutes < 1290, N("At the edge of the Night Market, where the lanterns give out, Anni stands with her book under her arm and watches the clock on the old customs house.")),
    AN(`"The last cart is at half past nine. Seven residents of the Tower are still in this yard. I am not here to collect them." A pause. "I am here in case they need collecting."`),
    LEARN("anni_x_keeps_count"),
    { choice: [
      OPT("Offer her a skewer from the next stall.", [
        AN(`"I ate earlier. Thank you." A shade too quickly. She looks at the lanterns instead.`), LEARN("anni_10")]),
      OPT(`"Seven still here? Go on, round them up."`, [
        AN(`"I am not a sheepdog, Mr. Vance." Crisp. "I said I am here in case. In case is a different job."`),
        AFF("anni", -1, "Called me a sheepdog")]),
      OPT("Just stand with her and watch the lanterns.", [
        N("You stand with her at the edge of the light. Neither of you says anything about anything. After a while her shoulders come down from where she keeps them."),
        AN(`"…They're paper. I thought they would be glass." She sounds almost pleased to have been wrong.`),
        AFF("anni", 1, "Stayed and watched the lanterns"),
        NOTE("anni", "At the Night Market she watched the lanterns with you instead of the clock, for a little while.")])
    ] },
    { jump: "done" },
    { label: "day" },
    AN(`"The cart register. Somebody has to keep it on a Saturday." She shows you a column of times. "Three people have signed out to 'town' and one to 'elsewhere'. Elsewhere is not a destination."`),
    LEARN("anni_x_cart_register"),
    AN(`"I have asked him to amend it. He has amended it to 'elsewhere, town'." A long breath through the nose. "It is progress."`),
    { label: "done" }
  ],
  again: [AN(`"The last cart is at half past nine. I shall be on it at twenty-six minutes past."`, { when: (s) => s.day === 6 && s.minutes >= 1080 }), AN(`"'Elsewhere, town.'" She has not forgiven it.`, { when: (s) => !(s.day === 6 && s.minutes >= 1080) })]
});

TALK("anni", "beach", {
  main: [
    AN(`"Beach day." She says it as if it were a weather warning. "Sunburn is not an infraction. It ought, at least, to be a caution."`),
    AN(`"Miss Santa signed out for it with Miss Lund, two towels and a hat. I inspected the hat. It was adequate."`),
    LEARN("georgie_x_beach_with_pippa", "anni_6"),
    { choice: [
      OPT(`"Do you ever take a day off?"`, [
        AN(`"Sunday is a day off." She looks down at the open register. "This is what I do on it." The flush, very faint. "It is restful, to know where everyone is."`),
        AN(`"Mr. Beaumont-Lyle has gone to the cove under a parasol. Mr. Pryce has not left the terrace. I believe that makes me the only one of us doing nothing."`),
        AFF("anni", 1, "Asked about her Sunday"),
        NOTE("anni", "Finds it restful to know where everyone is."), LEARN("anni_x_keeps_count")]),
      OPT(`"You could come down to the cove."`, [
        AN(`"I could." A pause with a paragraph number in it. "I won't. But I have noted that I could."`)])
    ] }
  ],
  again: [AN(`"Two towels, one hat, one Miss Santa. All accounted for."`)]
});

TALK("anni", "week2", {
  main: [
    AN(`"The first sheet is printed. I have moved four places. Up." She shows you the line, very neatly underscored.`),
    LEARN("anni_x_week1_rise"),
    IF((s) => s.day === 8 && s.minutes < 1140, AN(`"The Judge Circle meets for the first time tonight, at seven. I am bringing a ruling I got wrong. I have chosen the most embarrassing one. It seemed only fair."`)),
    Object.assign(LEARN("anni_x_judge_circle"), { when: (s) => s.day === 8 && s.minutes < 1140 }),
    IF((s) => !(s.day === 8 && s.minutes < 1140), AN(`"The Judge Circle met on Monday. Miss Al-Sayed chaired. Ms. Kirishima sat at the back and said nothing for an hour and three-quarters, which I am told is a compliment."`)),
    Object.assign(LEARN("anni_x_judge_circle"), { when: (s) => !(s.day === 8 && s.minutes < 1140) }),
    { choice: [
      OPT(`"Four places. Well played."`, [
        AN(`"Well judged. I played adequately." Then, after a moment, perfectly seriously: "Thank you."`),
        AFF("anni", 1, "Said well played")]),
      OPT(`"Do you ever get one wrong?"`, [
        AN(`"Yes." At once. "That is what the Circle is for. A judge who has never been wrong is only a judge who has never been checked."`),
        NOTE("anni", "'A judge who has never been wrong is only a judge who has never been checked.'"), LEARN("anni_x_never_checked")]),
      OPT(`"Four places? Georgie went up forty-three."`, [
        AN(`"Miss Santa is not my standard." Crisp, and a shade too quick. "I am. Four is four more than last week."`),
        AFF("anni", -1, "Measured me against Miss Santa")], { when: MET_("georgie") })
    ] }
  ],
  again: [AN(`"Four places up. I have mentioned it to nobody but you, the ledger and Ms. Kirishima. The ledger did not react."`)]
});

TODPASS("anni", [
  AN(`"Two residents of the Tower came up the hill at twenty to one." She has it on a page. "Mr. Beaumont-Lyle and Miss Montclair. Their shoes were full of sand."`),
  LEARN("jessica_x_late_from_tod"),
  AN(`"It is in the book." A pause. "I wrote it smaller than usual."`)
]);

// ══════════════════════ ASHTON ══════════════════════
SMALL.ashton = [
  // Trinkgeld auf der Fähre (35-stern-a.js)
  ONCE("ashton_tip_echo", (s) => D2_(s) && !!s.flags.ashton_gave_coins, AS(`"Did you buy the good sleeves, Vance? I did say I'd be checking." He glances at your deck box. "I am checking. Don't mind me."`)),
  ONCE("ashton_tip_echo", (s) => D2_(s) && !!s.flags.ashton_tip_refused, AS(`"You handed me my own money back on the ferry." Still faintly surprised by it. "I've been deciding whether it was an insult. I've decided it was manners. Nobody warned me."`)),
  SM(EVN_, AS((s) => { const e = EVNEXT(s); return `"` + CAP(e.txt) + `, ` + e.when + `, Vance. ` + CAP(e.det) + `." He flourishes the rose. "I intend to arrive exactly late enough to be noticed."`; })),
  SM((s) => s.day >= 3 && KNOWS(s, "ashton_x_clubs"), AS(`"Rehearsals at the Little Theater, every afternoon from three. I'm the villain. They've asked me to stop enjoying the second act so visibly."`)),
  SM((s) => KNOWS(s, "ashton_x_asked_sunny") && (s.day >= 3 && s.day < 6 || (s.day === 6 && s.minutes < 555)), AS((s) => `"The lifeguard and I are having dinner. ` + (s.day === 6 ? "Tonight" : "On Saturday") + `. She said 'sure', Vance." He turns the rose a quarter turn. "I've been analyzing the 'sure' ever since."`)),   // ab Tag 3: Sunny sagt in der Rallye zu (97t, Tag 2)
  SM((s) => KNOWS(s, "ashton_x_sunny_ended"), AS(`"Single, Vance, and devastatingly well dressed about it. Somebody has to set an example."`)),
  // Aufbau der späten Sunny-Route (42c-sunny-route.js): der Ex bemerkt es zuerst
  SM((s) => s.day >= 13 && KNOWS(s, "ashton_x_sunny_ended") && BOND(s, "sunny") >= 2 && !(STORY.romance && STORY.romance.route(s)),
    AS(`"A word from a retired champion, Vance. The lifeguard says your name now. I was 'mate', for five days running." He adjusts a cuff. "I mention it purely as a historian."`)),
  // Sunny-Route nach dem Date (42c-sunny-route.js): der Ex über das Zählen
  SM((s) => KNOWS(s, "ashton_x_sunny_ended") && !!(STORY.romance && STORY.romance.route(s) === "sunny") && ((s.vars || {}).sunny_step || 0) >= 1,
    AS(`"Congratulations, Vance. I hear you're being counted." He considers the rose. "In five days I was never once counted. I was, on occasion, waved at."`)),
  SM((s) => s.day >= 3, AS(`"I challenged a third-year yesterday purely because of his tie. Lost. Kept my dignity." A sigh. "He kept the tie."`)),
  SM((s) => s.day >= 2 && s.day < 12, AS(`"Everybody wants to be on the Battle Team. I'd look marvelous in the jacket." He considers the rose. "Sadly the captain isn't taking applications, only noticing people."`)),
  SM(TRYON, AS((s) => `"The Battle Team's holding open tryouts after all, Vance. ` + CAP(TRYWHEN(s)) + `. The team couldn't agree on whom to invite, so now the table decides who's worthy." He considers the rose. "I've decided I'm worthy. The table has yet to be informed."`),
    LEARN("lilia_x_tryouts_exception")),
  SM(AT_("jessica"), AS((s) => `"Miss Montclair is ` + WHERE(s, "jessica") + `. If you're going that way, tell her I said something charming. Make it up. She'll know, but she'll enjoy it."`))
];
TALK("ashton", "evening1", {
  main: [
    N("On the Spectral terrace the pool is lit from below, a long slab of green light above a two-hundred-foot drop. Ashton stands at its edge with a rose and nobody to give it to, and seems, for once, not to be looking."),
    AS(`"Vance! Come and look at the sea. It's been doing that all evening and nobody's applauded."`),
    LEARN("ashton_1"),
    AS(`"One and two, since everybody's asking with their eyebrows. Miss Montclair took me apart in the first round like a letter she'd been waiting all summer to open."`),
    AS(`"Then Prospero beat me with his tablet tucked under one arm, which I consider unsporting. And then I beat a boy called Hale, who told me about an unsolved murder between turns." He considers the rose. "I won out of pure nerves. I've no idea how the murder ends."`),
    LEARN("ashton_x_placement"),
    AS((s) => W(3)(s) ? `"And you went three and nothing, I'm told. In front of everybody. How vulgar of you, Vance. I'm green."`
      : W(2)(s) ? `"You went two and one. Very sound. Very solid. Like a good pair of shoes."` : W(1)(s) ? `"You went one and two, like me. We're the matching set, Vance. I'll have us monogrammed."`
      : `"And you went nothing and three." The drawl softens, very slightly. "On the first day. In front of the whole island. That takes a sort of nerve, you know. Most of us only lose in private."`),
    AS(`"Supper upstairs was seven courses, and not one of them had a story in it." He turns the rose. "Yours had shouting, I hear. It sounded like the good sort."`),
    { choice: [
      OPT(`"Did you say your eleven words?"`, [
        AS(`"Not yet." The drawl thins. "She was at the next table all evening, and the next table is a very long way, Vance. Further than the Commons."`),
        AFF("ashton", 1, "Asked, and kept it between us")], { when: NOTEHAS("ashton", /eleven words/) }),
      OPT(`"One and two. Still in love with the dull game?"`, [
        AS(`"Desperately." A real grin. "I looked at the cards the whole time. I hardly recognized myself. I shall have to do it again to make sure it wasn't a fluke."`)]),
      OPT(`"Who's the one to watch, then?"`, [
        AS(`"The child, obviously. Fourteen and three and nothing, and she says sorry to you as if you'd dropped something." He sighs, enchanted. "Pryce is furious about it, very quietly. He folded his napkin four times at supper. I've known the fellow a day, and I like him better already."`),
        AS((s) => W(3)(s) || W(2)(s) ? `"And you, Vance. Don't look modest; it's wasted on me."` : `"And you, Vance, though not for the reasons you'd like. Everybody watches a Wildcard. They're waiting to see which way he falls."`),
        AFF("ashton", 1, "Asked for my gossip")]),
      OPT(`"Seven courses and no story? Poor little rich boy."`, [
        AS(`"Oh, very good. Sharpen it a little and you can sell it to the Commons." The drawl holds; the rose, for a moment, stops turning. "Most people wait for the second day before they say that one."`),
        AFF("ashton", -1, "Called me a poor little rich boy")]),
      // Gruß von der Fähre (jessica_got_hello, O-034) und eingelöster Wetteinsatz (ashton_owed_word, O-035), falls nicht schon auf dem Rasen
      OPT(`"I gave Jessica your hello on the ferry. She said to tell you nothing."`, [
        AS(`"Nothing?" The rose stops turning. "Then she heard it. Nothing is what she says when she has heard something."`),
        LEARN("ashton_x_nothing_heard"),
        AFF("ashton", 1, "Brought back her nothing")], { when: (s) => !!s.flags.jessica_got_hello && !KNOWS(s, "ashton_x_nothing_heard") }),
      OPT(`"I told her you played beautifully. She says she received it."`, [
        AS(`"Received it." He tries the words like a wine. "Not 'liked'. Not 'believed'. Received." A small bow to the sea. "I'll take it. It's more than I sent."`),
        LEARN("ashton_x_received"),
        AFF("ashton", 1, "Paid the bet in full")], { when: (s) => KNOWS(s, "jessica_x_ashton_watched") && !KNOWS(s, "ashton_x_received") }),
      OPT("Leave him to the sea.", [N("He raises the rose to you, like a glass. The sea goes on, unapplauded.")])
    ] },
    AS(`"Go on, Vance. A quarter to eight tomorrow they hang us all on the wall. I intend to be beautifully surprised by my own number."`)
  ],
  again: [AS(`"The sea's still at it, Vance. Somebody really ought to say something."`)]
});

TALK("ashton", "day2", {
  main: [
    AS(`"A hundred and thirty-three. That isn't a rank, Vance, it's an address." He seems delighted. "Somewhere in the hills, with a very good pub."`),
    AS(`"There's a lifeguard at the pool, from Rare Hall, who laughed at my rose. Laughed! Out loud, in the water." He looks genuinely moved. "I've asked her to dinner. She said she'd think about it while she did forty lengths."`),
    NOTE("ashton", "On his second day he asked the Rare Hall lifeguard to dinner; she laughed at his rose."),
    LEARN("ashton_x_asked_sunny"),
    { choice: [
      OPT(`"Asking the lifeguard out on day two? Bit slimy, Ashton."`, [
        AS(`"Slimy." Lightly; he has clearly heard it before. "It's a word people save up for me. I'd hoped you might be original."`),
        N("He turns back to the water. The rose stays down."),
        AFF("ashton", -2, "Called me slimy to my face")]),
      OPT(`"Forty lengths is a long time to think."`, [
        AS(`"She thinks very fast. That's the alarming part."`),
        { choice: [
        OPT("\"Maybe she'll say yes.\"", [AS("\"Maybe.\" He turns the rose once. \"I find I'd like her to. That's new.\"")]),
        OPT("\"Just tell her who your family is. That usually works, right?\"", [AS("\"Usually.\" He smiles, and nothing behind it moves. \"That's rather the trouble with it.\""), AFF("ashton", -1, "Told him to lead with the family name")])] }]),
      OPT(`"Do you ever not have a rose?"`, [
        AS(`"Once, for an afternoon. I felt like an actor who's forgotten his only prop." A beat. "I spoke very plainly that afternoon. It was dreadful."`),
        AFF("ashton", 1, "Teased me properly")])
    ] }
  ],
  again: [AS(`"Still an address, Vance. I've had worse ones."`)]
});

// Ortsfassungen: die Grundfassung oben spielt morgens in Café Cantrip
STORY.talkHome.ashton_day2 = ["cafe"];
// Ort-Id "theatre" getrennt geschrieben: tools/us_spelling.py hält "day2@theatre" für Fließtext (IDLIKE kennt kein "@") und machte "theater" daraus
TALK("ashton", "day2@" + "theatre", {
  main: [
    N("On the empty stage of the Little Theater, under one working light, Ashton is dying, slowly and with real feeling, in a play nobody has cast him in, a rose clasped to his chest."),
    AS(`"Vance! You've come in at the worst possible moment. I'm about to be magnificent." He props himself up on one elbow. "Our tour came through this afternoon. Everybody else left. I couldn't see why I should."`),
    AS(`"A boy with a clipboard says they'll want actors after the Club Fair. I told him I'm available for anything with a duel, a letter or a death." A pause. "Ideally all three. I'm very efficient."`),
    { choice: [
      OPT(`"What's the rose for, in this one?"`, [
        AS(`"The rose is for the audience. One throws it on the last line, it lands at somebody's feet, and they keep it forever." He considers the empty seats. "Today I shall keep it myself. Rehearsal."`)]),
      OPT("Sit down in the front row and applaud the death.", [
        N("You take a seat in the front row. He dies again, for you, at greater length, and you clap in all the right places."),
        AS(`"An audience!" Up on one elbow, genuinely delighted. "One person who actually watches is worth a full house checking its watch. Thank you, Vance."`),
        AFF("ashton", 2, "Applauded my death scene"),
        NOTE("ashton", "Spent the afternoon after the orientation tour dying on the empty stage of the Little Theater, for an audience of nobody.")]),
      OPT(`"Shouldn't you be over at the Arena? Everybody's watching the Battle Team."`, [
        AS(`"Everybody is." He lies back down on the boards. "Which is exactly why I'm not, darling. Nobody was ever noticed for sitting in the stands."`),
        AFF("ashton", -1, "Sent me off to sit in the stands")])
    ] }
  ],
  again: [AS(`"Act five, Vance. I die better every time. It's alarming how much practice it takes."`)]
});

TALK("ashton", "classes", {
  main: [
    AS(`"Lore and History. Thirty years of it, and what is it, Vance? Old replays with the commentary missing. Well, I've watched the replays." A modest bow. "Yours included. Twice."`),
    AS(`"Your opener against Prospero_GG last spring. You held the storm for three turns and he never saw it coming." He lowers his voice. "Don't tell Magnus I've watched it. He'd want my notes."`),
    NOTE("ashton", "Has watched replays of almost everyone in the year, and remembers their openers."),
    LEARN("ashton_4", "magnus_1"),
    TELL("ashton", "rowan_x_online_handle"),
    IF((s) => s.day === 3, AS(`"Practicum, meanwhile: Coach Delgado timed my turns. I was the slowest player in the room and won every game, and she wrote one word on her clipboard." He savors it. "'Theatrical.'"`)),
    IF((s) => s.day !== 3, AS(`"Card Design with the Founder this morning. He told a story about a dragon he says he once owed money to. I believed every word, and I'm told that's the correct way to take notes."`)),
    { choice: [
      OPT(`"I've watched some of yours, too."`, [
        AS(`"Have you!" Enchanted, and for a second entirely unguarded. "Then you know about the Pollution turn. Nobody ever mentions the Pollution turn."`),
        LEARN("ashton_like_2"),
        AFF("ashton", 2, "Had watched my replays")]),
      OPT(`"That's a little creepy, Ashton."`, [
        AS(`"It's research, darling. Creepy is remembering the openers of people you haven't played yet." A pause. "…I do that too. Never mind."`)]),
      OPT(`"Has anyone challenged you yet?"`, [
        AS(`"Three people. All from below, all very earnest. I beat two of them and the third one was Sunny's roommate, so I lost on purpose." He considers. "No. I lost. I'm told I have to say that properly now that there's a board."`)])
    ] }
  ],
  again: [AS(`"Turn three, Vance. I'm still thinking about turn three."`)]
});

TALK("ashton", "club_fair", {
  main: [
    IF((s) => s.day === 3 && s.minutes >= 870 && s.minutes < 1020, N("At the theater stall Ashton has been handed a script, and holds it the way he holds roses: for effect, with the thorns already off.")),
    AS(`"I've joined the Little Theater. Purely for the lighting. Everybody looks better under a gel." He fans himself with the script. "And they're short of a lead who doesn't mind being upstaged."`),
    LEARN("ashton_x_clubs"),
    AS((s) => s.day === 3 && s.minutes >= 870 && s.minutes < 1020 ? `"Somebody at this stall says I'm 'structurally a villain'. I've decided to take it as a compliment to my cheekbones."` : `"Somebody at the theater stall said I'm 'structurally a villain'. I've decided to take it as a compliment to my cheekbones."`),
    { choice: [
      OPT(`"What's the play?"`, [
        AS(`"Something with a duel at the end, a letter nobody reads in time, and a man who says the wrong thing beautifully." A small, crooked pause. "I'm told I won't need much rehearsal."`),
        { choice: [
        OPT("\"The man who says the wrong thing beautifully. That sounds like a lead.\"", [AS("\"Doesn't it?\" Pleased. \"I shall audition with my own lines. Nobody will notice.\"")]),
        OPT("\"Skip the theater. Come out on the cliff trails with me instead. Fresh air, a bit of mud.\"", [AS("\"Mud.\" He says it the way one names a disease. \"I'd rather die of a letter indoors, thank you.\""), AFF("ashton", -1, "Tried to take him hiking"), LEARN("ashton_dislike_5")])] }]),
      OPT(`"They've got you right, though. Typecasting."`, [
        AS(`"Typecasting is when they're right, darling." A little too quickly. "Do try to be wrong about me now and then. As a favor."`),
        AFF("ashton", -1, "Said the villain part suits me")]),
      OPT(`"You'll make a wonderful villain."`, [
        AS(`"I'd make a wonderful anything with a cape. Villains simply get the better exits."`)])
    ] }
  ],
  again: [AS(`"Rehearsals are at three, every afternoon. I intend to be late to every one, in costume."`)]
});

TALK("ashton", "bonfire", {
  main: [
    { when: (s) => s.day !== 5, jump: "after" },
    IF((s) => s.minutes >= 1140 && s.minutes < 1320, N("Ashton has come to the Commons bonfire in a cream jacket, which is a decision, and stands well back from the sparks with a rose behind his ear, handing out compliments like canapés.")),
    AS(`"Vance! I've been introduced to a marshmallow. It went badly for both of us." He gestures at the fire. "Somebody's grandmother's recipe on a stick, and I mean that as the highest praise."`),
    AS(`"The talking shell goes round at nine. Whoever holds it says one true thing." He considers his rose. "I've been passed it at parties like this before. I said something charming every time. I wonder whether that counts."`),
    { choice: [
      OPT("Turn back to the fire while he is still talking.", [
        N("You look away to the fire halfway through his sentence. Behind you the drawl stops; after a moment it starts again, a little louder, at somebody else."),
        AFF("ashton", -1, "Walked off mid-line")]),
      OPT(`"Say something true this time."`, [
        AS(`"Dangerous advice, Vance." But he takes the rose from behind his ear and turns it over, as if looking for the thorns he removed. "…All right. If it comes round. Don't watch."`),
        AFF("ashton", 1, "Dared me to be honest"),
        NOTE("ashton", "At the Bonfire Mixer he meant to say one true thing with the talking shell.")]),
      OPT(`"Where's your lifeguard?"`, [
        AS(`"Over there, being cheerful at somebody else." He watches for a second too long. "We're having a very modern week."`)])
    ] },
    { jump: "done" },
    { label: "after" },
    AS(`"Last night I wore cream to a bonfire, Vance. I should like that remembered as courage."`),
    AS(`"I held the shell. I said I've never once been the one who was left." He smiles, very brightly. "Everybody laughed. It's a gift."`),
    LEARN("ashton_x_shell_truth", "ashton_7"),
    { label: "done" }
  ],
  again: [AS(`"The jacket survived. I'm less sure about me."`)]
});

TALK("ashton", "town", {
  main: [
    { when: (s) => s.day !== 6, jump: "sun" },
    AS(`"I was single by a quarter past nine this morning, Vance. Mid-length. She was doing butterfly, which I thought unnecessary." A gallant sigh. "She laughed. We parted as equals."`),
    NOTE("ashton", "Sunny Aldane ended it with him on Saturday morning, mid-swim, with a laugh. He says they 'parted as equals'."),
    LEARN("ashton_x_sunny_ended"),
    REL("ashton", "sunny"),
    AS(`"So naturally I've come to town for roses. The boutique keeps a standing order for me. I de-thorn them myself, with this." A little silver knife, very sharp, very clean.`),
    LEARN("ashton_1", "ashton_2"),
    { choice: [
      OPT(`"You just tipped her more than the roses cost."`, [
        AS(`"Did I?" He looks at his own hand as if it belonged to an uncle. "Money I didn't earn behaves very strangely in my pockets, Vance. It keeps trying to leave."`),
        AFF("ashton", 1, "Teased me with wit"),
        NOTE("ashton", "Tips absurdly, with money he did not have to earn."), LEARN("ashton_5")]),
      OPT(`"Going to the Night Market tonight?"`, [
        AS(`"Lanterns at six. I intend to be seen buying skewers for people who didn't ask for them." A beat. "Miss Montclair has a timetable on a card. I've asked to be put on it somewhere between the skewers and the fortune tent."`),
        AFF("ashton", 1, "Asked about my evening")]),
      OPT(`"Are you actually all right?"`, [
        AS(`"Vance." The drawl stops. "…Yes. Mostly. Five days is a very good length for a play." Then the smile comes back on like a light. "Matinees only."`),
        AFF("ashton", 1, "Asked properly")]),
      OPT(`"Must be nice, tipping like that."`, [
        AS(`"It is, rather." Pleasantly. "Would you like the change? People usually do, after the speech."`),
        AFF("ashton", -1, "Sneered at the tip")])
    ] },
    { jump: "done" },
    { label: "sun" },
    AS(`"Sunday. I've written to my sister. Clemmie's eleven, and she wants to know whether there are pirates here." A small, real smile. "I've told her there's one, and he's me."`),
    NOTE("ashton", "Writes to his little sister Clemmie every day, by hand."),
    LEARN("ashton_6"),
    AS(`"Meanwhile the whole Commons is packing towels." He watches a girl go past with three of them. "Beach Day at the cove this afternoon. Volleyball at half past two, I'm told, and a rope swing for the reckless."`),
    AS(`"I shall attend fully clothed. Somebody has to represent the indoors."`),
    { label: "done" }
  ],
  again: [AS(`"Seven roses to go, Vance. The week is young."`, { when: (s) => s.day === 6 }), AS(`"Half past two, Vance. I'll be the one in shoes."`, { when: (s) => s.day !== 6 })]
});

TALK("ashton", "beach", {
  main: [
    { when: (s) => !(s.day === 7 && s.minutes >= 840 && s.minutes < 1020), jump: "off" },
    IF((s) => s.day === 7 && s.minutes >= 840 && s.minutes < 1020, N("Ashton has colonized a deck chair at the dry end of the cove, fully dressed, under a parasol he did not bring, at a careful distance from the sand.")),
    AS(`"I'm here for the volleyball, Vance. Somebody has to lose to Saoirse with dignity, and nobody else has the shoes for it."`),
    LEARN("ashton_dislike_5"),
    AS(`"The lifeguard waved at me. I waved back. We are tremendously civilized." He watches the water. "It's very irritating."`),
    { choice: [
      OPT(`"Take your shoes off. Just once."`, [
        AS(`"And walk in it?" Genuine horror; then consideration. "…To the waterline and back. If anybody photographs it, I shall deny it in court."`),
        AFF("ashton", 1, "Got me barefoot"),
        NOTE("ashton", "Walked to the waterline barefoot on Beach Day, under protest."),
        { choice: [
        OPT("\"I'll hold them for you.\"", [AS("\"Guard them with your life. They're older than the lifeguard.\"")]),
        OPT("Watch the volleyball while he's talking.", [N("A long rally; you follow it all the way to the sand."), AS("\"…I see I've lost my audience to a ball.\" Lightly; the joke comes a little too quickly."), AFF("ashton", -1, "Watched the volleyball while he talked"), LEARN("ashton_dislike_1")])] }]),
      OPT(`"Mind if I take the other chair?"`, [
        AS(`"It's a free chair. That's what's so unnerving about the Commons, Vance. All the chairs are free." He pats it anyway.`),
        AFF("ashton", 1, "Sat with me"),
        { choice: [
        OPT("\"Don't you ever get tired of performing?\"", [AS("\"Performing.\" He holds the word up to the light. \"Darling, this is my resting face.\""), N("He goes back to watching the water, and does not say anything clever for a while."), AFF("ashton", -1, "Called him a performance")]),
        OPT("\"So. The lifeguard.\"", [AS("\"The lifeguard.\" He watches the water. \"She waved. I've decided not to read anything into it. I've read everything into it.\""), { choice: [
        OPT("\"With your money, you could just buy her a boat.\"", [AS("\"…I could.\" Pleasantly. \"Then she'd be waving at the boat.\""), AFF("ashton", -1, "Thought his money could do the asking")]),
        OPT("\"She'd be lucky to have you.\"", [AS("\"Would she?\" Quietly, and for once without the rose. \"I'd like to see the evidence.\"")])] }])] }])
    ] },
    { jump: "done" },
    { label: "off" },
    AS((s) => s.minutes < 840 ? `"Beach day, Vance. I'm going down for the volleyball. Somebody has to lose to Saoirse with dignity, and nobody else has the shoes for it."`
      : `"I went down for the volleyball, Vance. Somebody had to lose to Saoirse with dignity, and nobody else had the shoes for it." He inspects a cuff. "Not a grain of sand. They'll be talking about these shoes in the Tower."`),
    LEARN("ashton_dislike_5"),
    { label: "done" }
  ],
  again: [AS(`"Still dry, Vance. Ask the shoes."`)]
});

TALK("ashton", "week2", {
  main: [
    AS(`"The first sheet's up. I've climbed eleven places by looking at the cards instead of my opponents." He looks genuinely aggrieved. "It works. I'm furious."`),
    LEARN("ashton_x_week1_rise"),
    IF((s) => s.day === 8, AS(`"Bex has me on her 'ones to watch' for tomorrow's show. I suspect it's a list of people she'd like to watch fall over."`)),
    IF((s) => s.day > 8, AS(`"Bex put me on 'ones to watch' on the stream. Then she added 'for comedy'. I've sent her a rose."`)),
    { choice: [
      OPT(`"Eleven places. What did that cost your family?"`, [
        AS(`"…Ha." It arrives a second late. "Nothing, as it happens. That one was free." He looks at the sheet as if somebody might take it back. "Odd feeling. I'd rather not have it explained."`),
        AFF("ashton", -2, "Gave my family the credit")]),
      OPT(`"Eleven places is real, Ashton."`, [
        AS(`"It is, isn't it?" Quietly. Then, recovering: "Don't tell anyone. I've a reputation for not trying, and it's taken years."`),
        AFF("ashton", 1, "Said it was real"),
        NOTE("ashton", "Is climbing the ladder by actually trying, and would rather nobody knew."), LEARN("ashton_x_secretly_trying")]),
      OPT(`"Did Jessica notice?"`, [
        AS(`"Miss Montclair notices everything and mentions nothing. It's her most devastating quality." A pause. "…She said 'well played'. Two words. I've been living on them since breakfast."`), LEARN("ashton_x_jessica_well_played"), FEEL("ashton", "jessica", 1, "She told him 'well played'")])
    ] }
  ],
  again: [AS(`"Still climbing, Vance. Don't look; it makes me self-conscious."`)]
});

// Ashton war im Kreis
TALK("ashton", "tod", {
  main: [
    { when: F("tod_ashton_betrayed"), jump: "cold" },
    { when: F("tod_named_ashton"), jump: "named" },
    { when: F("tod_dared_ashton"), jump: "dared" },
    { when: F("tod_asked_ashton"), jump: "asked" },
    AS(`"The Princess or the Vessel. I asked, and Miss Blackwood answered something else entirely, beautifully." He twirls the rose. "I shall ask again in spring."`),
    { jump: "home" },
    { label: "named" },
    AS(`"Vance. I've decided you picked me because of the fire. I was very near the fire." He was not. "I'm always very near the fire."`),
    { jump: "home" },
    { label: "dared" },
    AS(`"Last night I had to speak plainly, in public, without a single adjective. I'm told it's very good for a person." A delicate shudder. "I've had a lie-down."`),
    { jump: "home" },
    { label: "asked" },
    AS(`"You asked me a true thing at the fire, and I answered it. I've been checking ever since to see whether anything's fallen off."`),
    { label: "home" },
    AS(`"Miss Brandt was waiting at the top of the Tower stairs at twenty to one with her book open. She wrote me down in very small letters." He considers it. "I think it was a kindness."`),
    LEARN("jessica_x_late_from_tod"),
    { jump: "fin" },
    { label: "cold" },
    AS(`"Vance." Perfectly polite, and nothing else at all. "You have a remarkable memory. I wish, today, you had a worse one."`),
    { label: "fin" }
  ],
  again: [AS(`"Vance."`, { when: F("tod_ashton_betrayed") }), AS(`"I'm still recovering from honesty, Vance. It's a slow business."`, { when: NF("tod_ashton_betrayed") })]
});

// ══════════════════════ GIDEON ══════════════════════
const G_BALLOT = (s) => s.day > 12 || (s.day === 12 && s.minutes >= 480);   // Ergebnis der Vertreterwahl hängt (Fr Tag 12, acht Uhr)
SMALL.gideon = [
  SM(EVN_, GI((s) => { const e = EVNEXT(s); return `"` + CAP(e.txt) + `, ` + e.when + `. ` + CAP(e.det) + `." He does not consult the notebook. "I mention it because the cove is usually late."`; })),
  SM((s) => s.day >= 3 && s.day <= 10 && KNOWS(s, "gideon_x_runs_for_rep"), GI(`"The ballot for first-year representative is in the second week. Thirty-eight voters; nine certainties." A thin smile. "You are not one of the nine, Mr. Vance. Yet."`)),
  SM((s) => s.day === 11 && s.minutes < 960 && KNOWS(s, "gideon_x_runs_for_rep"), GI(`"The ballot box is in the council chamber until four, Mr. Vance. One cross, in the box, not near the box." A pause. "Miss Sterling's phrase. I have been unable to improve on it."`)),
  SM((s) => G_BALLOT(s) && s.day <= 19, GI(`"Mr. Fullington has a box file now, and the key to an empty cupboard." The thin smile. "I am told it is the best-organized empty cupboard on the island."`), LEARN("gideon_3")),
  ONCE("gideon_owed_asked", (s) => s.day >= 3 && !!s.flags.gideon_owed_answer,
    GI(`"You owe me an honest answer, Mr. Vance. From the isle." He takes out the small black notebook and opens it at a page already written on. "I chose the question that evening."`),
    GI(`"On the row, in the Commons: whom would you trust with a key?"`),
    { choice: [
      OPT(`"Baylee."`, [GI(`"Mr. Halvorsen." He writes it down. "Yes. That is what I had. It is useful to be right about the obvious ones."`), { flag: "gideon_owed_paid" }]),
      OPT(`"Nobody, yet. Including you."`, [GI(`"Honest." For a moment he looks at you with something very close to respect. "And correct. Paid in full, Mr. Vance."`), { flag: "gideon_owed_paid" }, AFF("gideon", 1, "Paid the debt honestly")]),
      OPT(`"I'd rather not say."`, [GI(`"Then the debt stands." He closes the notebook without writing anything. "I'm patient. It is my best quality, and nobody likes it."`)])
    ] }),
  ONCE("gideon_owed_paid_seen", (s) => !!s.flags.gideon_owed_paid, GI(`"The page with your answer on it is the only one I have not had to correct, Mr. Vance." He touches the notebook in his pocket. "I mention it."`)),
  SM(D2_, GI(`"Results stamp at the registrar's table, or they never happened. I have watched four first-years forget, and lose a win to vanity."`)),
  SM((s) => PRE_(s) && (s.day > 2 || s.minutes >= 1080), GI(`"I have sat through one of the Battle Team's practices." He folds his gloves. "One learns a great deal from watching whom the coach does not shout at."`)),
  SM(AT_("magnus"), GI((s) => `"If you want Mr. Prospero, he's ` + WHERE(s, "magnus") + `. He'll want to tell you a number. Let him; it's quicker."`)),
  SM((s) => s.minutes >= 1080, GI(`"The terrace lamps come on at six. I count the people who look up when they do." A pause. "It is never more than three."`))
];
TALK("gideon", "post_placement", {
  main: [
    N("Gideon Pryce stands at the foot of the great board on the Quad with his gloved hands folded, reading the hundred and six upper-year names as if checking them against a list of his own."),
    GI(`"Two and one, Mr. Vance. Tomorrow at a quarter to eight they put us up there, in a block at the bottom, in the order we finished. I like to know where the edges of a thing are before I stand in it."`),
    LEARN("gideon_x_placement"),
    GI(`"Miss Thana in the first round; she plays every card as though it had cost her money, which I respect. Mr. Yamaguchi in the third, very neatly. And in between, Miss Santa." He pauses on the name. "Fourteen turns."`),
    GI((s) => `"You finished ` + RECW(s) + `. I have it written down." A glance at his inside pocket, where a small black notebook makes a square. "I write everything down. It saves asking twice."`),
    NOTE("gideon", "Keeps a small black notebook in his inside pocket and writes in it after conversations."),
    LEARN("gideon_8"),
    TELL("gideon", "rowan_x_placement_record"),
    IF(F("gideon_has_georgie_egg"), GI(`"Miss Santa's egg is in my deck box, by the way. In a sleeve of its own. I have not played it." A pause he seems not to have intended. "I find that I can't."`)),
    IF(F("gideon_has_georgie_egg"), NOTE("gideon", "Keeps Georgie's egg, won from you, in a sleeve of its own, and will not play it.")),
    Object.assign(LEARN("gideon_x_georgie_egg"), { when: F("gideon_has_georgie_egg") }),
    { choice: [
      OPT(`"Anything you'd like to know about the Commons?"`, [
        GI(`"Only where everyone sleeps, and who goes out after dark, and with whom." Lightly, the way one asks after the weather. "I take an interest."`),
        ME(`"Ask them yourself."`),
        GI(`"How resourceful." The thin smile does not reach his eyes. "I shall."`),
        NOTE("gideon", "Asks a great many questions about other students, and remembers every answer."), LEARN("gideon_4", "gideon_habit")]),
      OPT(`"Georgie beat you. Does that sting?"`, [
        GI(`"Being beaten by better play is instructive." Soft, clipped, exact. "Being apologized to is not. I am still deciding what it is."`), LEARN("gideon_like_4", "gideon_dislike_3")]),
      OPT(`"Who surprised you today?"`, [
        GI((s) => PL(s).rana === "won" ? `"Nobody surprised me." He looks up at the board. "Miss Marika lost to you in the first round, and from her face as she left the dome she will not forgive herself for it. That will make her dangerous by Friday. Write it down; I already have."`
          : `"Miss Marika." Without hesitation. "She beat the Wildcard in the first round and looked, afterwards, as though she had been caught stealing. I should like to know what she thinks she took."`),
        GI(`"And the cove sat at one table and shouted at each other between rounds." A faint distaste. "Loudly. Fondly. I didn't care for it. I did write it down."`)]),
      OPT(`"Two and one, three and nothing. Who cares? It's day one."`, [
        GI(`"I care. That is generally sufficient." He does not raise his voice; he lowers it. "Carelessness is delightful, I'm told. For the careless."`),
        LEARN("gideon_dislike_2"),
        AFF("gideon", -1, "Was careless about it")])
    ] },
    GI(`"Good afternoon, Mr. Vance. Supper is at six for the cove, I'm told, and at seven for the rest of us. One of those is the correct hour."`)
  ],
  again: [GI(`"A quarter to eight, Mr. Vance. One should be there to see who looks surprised."`)]
});

TALK("gideon", "evening1", {
  main: [
    N("On the Spectral terrace the pool glows green from below. Gideon sits at the marble bar with a glass of water he has not touched, his notebook closed beside it, angled so that he can see the whole terrace and the stairs."),
    N("By the terrace door stands a wooden lectern with a leather book on it and a pen on a brass chain. His eyes go to it once as you come past, and back to you."),
    GI(`"Mr. Vance. Residents and their guests." He lets the word settle. "You are not a guest. Somebody let you up. I should be interested to know who."`),
    { choice: [
      OPT(`"Nobody. The door was open."`, [
        GI(`"How resourceful of the door." He writes one word in the notebook and closes it again.`), LEARN("gideon_8")]),
      OPT(`"How do you like the Tower?"`, [
        GI(`"It's very well run. Everybody here is being evaluated by somebody." He turns the water glass a quarter turn. "I simply prefer to know by whom."`), LEARN("gideon_x_knows_evaluator")]),
      OPT("Flip his notebook open, just to see.", [
        N("You reach for it. A gloved finger is on the cover before yours, without any hurry at all."),
        GI(`"Over the shoulder." Very softly. "How very forward of you, Mr. Vance. I shall write that down too. Elsewhere."`),
        LEARN("gideon_dislike_4"),
        TELL("gideon", "rowan_x_reached_notebook"),
        AFF("gideon", -2, "Reached for my notebook")]),
      OPT(`"What goes in the notebook tonight?"`, [
        GI(`"Results. Rooms. Who sat beside whom at supper." He does not open it. "Tonight's page is short. The Tower ate in silence. The cove, I'm told, ate in a choir."`),
        GI(`"Miss Santa went up at eight with a workbook. Mr. Beaumont-Lyle has been courting the sea for an hour, and the sea has not answered." A beat. "Nobody has yet asked me how I did today. I find I'm grateful."`),
        AFF("gideon", 1, "Didn't ask about my record")])
    ] },
    GI((s) => `"Tomorrow, the board. ` + (RANK(s) < 115 ? `You will hang above me, Mr. Vance, for a while. I shall enjoy watching you discover how little that means."` : `You will hang below me, Mr. Vance. I won't mention it. The board will do that for me, every morning at a quarter to eight."`)),
    GI(`"Good night. Mind the cove at low tide."`)
  ],
  again: [GI(`"Good night, Mr. Vance. Mind the cove at low tide."`)]
});

TALK("gideon", "day2", {
  main: [
    // Den Satz über das Darüber/Darunter hat er am Vorabend schon gesagt (talk_gideon_evening1): dann der Rückbezug
    GI((s) => `"A hundred and fifteen, Mr. Vance." ` + (s.flags["talk_gideon_evening1_seen"]
      ? (RANK(s) < 115 ? `A courteous smile. "You are above me, as forecast. I am enjoying the discovery so far."` : `A courteous smile. "You are below me, as forecast. I said I would not mention it, and now I have. The board will do the rest."`)
      : (RANK(s) < 115 ? `A courteous smile. "You are above me, for now. I shall enjoy watching you discover how little that means."` : `A courteous smile. "You are below me, for now. I won't mention it again. You'll do that for me."`))),
    IF(ORDONE, GI(`"The Charter was read aloud this morning, all of it. People yawned at the parts that matter." He folds his gloves. "I watched who yawned."`)),
    IF((s) => !ORDONE(s), GI(`"Orientation at nine. The Charter is read aloud first, all of it." He folds his gloves. "I intend to watch who yawns."`)),
    { choice: [
      OPT(`"Watching who yawns? Get a hobby, Gideon."`, [
        GI(`"This is the hobby." Softly, with a small mark in the notebook that you are fairly sure is about you. "Some of us pay attention, Mr. Vance. It makes us very poor company, and very seldom wrong."`),
        AFF("gideon", -1, "Mocked how I pay attention")]),
      OPT(`"So who yawned?"`, [
        GI(`"Most of the cove. Half of Rare Hall. Nobody on the Council, and none of the judges." The thin smile. "Which tells you where the power on this island sits."`)], { when: ORDONE }),
      OPT(`"Do you ever just enjoy things?"`, [
        GI(`"I enjoy being right." A pause. "It happens often enough to count as a hobby."`), LEARN("gideon_x_enjoys_being_right"),
        IF(ORDONE, GI(`"And the board. It clattered twice this morning for Miss Santa's challengers. Both times downward."`))])
    ] }
  ],
  again: [GI(`"Mr. Vance." The notebook stays in his pocket. You feel it there anyway.`)]
});

// Ortsfassungen: die Grundfassung oben spielt auf dem Quad (50-orientation.js stellt Gideon 07:40–08:52 dorthin und spielt talk_gideon_day2)
STORY.talkHome.gideon_day2 = ["quad"];
TALK("gideon", "day2@duel_terraces", {
  main: [
    N("On the Duel Terraces, Gideon Pryce stands at the rail of the upper tier with his gloved hands folded on it, looking down at the tables below the way a man might look into an aquarium."),
    GI(`"Mr. Vance. Ranked has been open since eight, and I am not playing." Courteous. "I am watching who plays whom. By Friday the first-years will have sorted themselves into those who challenge upward and those who challenge the person beside them."`),
    GI(`"The second kind are the more interesting. They are not trying to climb. They are trying to settle something."`),
    { choice: [
      OPT(`"Which kind are you?"`, [
        GI(`"The kind that waits until the others are tired." The thin smile. "It isn't a third kind, Mr. Vance. It is simply the first kind with better timing."`)]),
      OPT(`"Come down and play someone. It's more fun than watching."`, [
        GI(`"Fun." He considers the word as one considers a stain on a tablecloth. "I shall play when it is useful, Mr. Vance. Fun is what other people have while I am taking notes."`),
        AFF("gideon", -1, "Recommended fun to me")]),
      OPT("Lean on the rail beside him and watch without saying anything.", [
        N("You lean on the rail. Below, a Rare Hall girl wins on the last turn and throws her result slip in the air; her opponent catches it and runs it off toward the domes to be stamped."),
        GI(`"Thank you for not commenting." Quietly, without looking round. "Most people stand beside me in order to talk. You stand beside me in order to look. I noticed."`),
        AFF("gideon", 1, "Watched without commenting"),
        NOTE("gideon", "Spent the first ranked day watching from the rail of the upper Terraces instead of playing: who challenges upward, and who challenges sideways.")])
    ] }
  ],
  again: [GI(`"Two more upward, one sideways." He does not open the notebook. "The sideways one was personal."`)]
});
TALK("gideon", "day2@card_shop", {
  main: [
    N("In the Sleeve & Binder, Gideon stands at the sleeve wall in his white gloves, taking down one packet at a time, holding it to the light, and hanging it back exactly where it was."),
    GI(`"Mr. Vance. White sleeves. Matte. One hundred." He holds up a packet. "They sell seven kinds of white here. Five of them are cream that has been lied about."`),
    GI(`"The Pro League standings are pinned behind the counter." A glance, nothing more. "I look at them every time I come in. One should know where the ceiling is, even while one is still on the stairs."`),
    { choice: [
      OPT("Hold a packet up to the window beside his, to compare.", [
        N("You hold one up to the light. He looks at yours, then at his own, and takes yours from you, very carefully, by the edges."),
        GI(`"…That one." A pause, as if he is surprised to be saying it. "You have a good eye for a lie, Mr. Vance. I shall remember that."`),
        AFF("gideon", 1, "Found the true white"),
        NOTE("gideon", "Plays in white matte sleeves, because every mark shows.")]),
      OPT(`"Why white?"`, [
        GI(`"Because every mark shows." He returns a packet to its hook, precisely. "If somebody has touched my cards, Mr. Vance, I should like to be able to see where."`)]),
      OPT(`"Want me to ask at the counter? They'll know which is which."`, [
        GI(`"Please don't." Softly. "If one asks, they bring what they would like to sell. If one looks, one finds what they forgot they had."`),
        AFF("gideon", -1, "Offered to ask the counter for me")])
    ] }
  ],
  again: [GI(`"Ninety-nine sleeves in a packet of a hundred. I counted. I have written to the manufacturer."`)]
});
TALK("gideon", "day2@spectral_terrace", {
  main: [
    N("At the end of the marble bar on the Spectral terrace, Gideon sits with a glass of water he has not touched, writing in his black notebook in a small, upright hand and covering each line with his glove as he finishes it."),
    N("Once he gets up, turns back a page of the leather book on the lectern by the terrace door, reads the last lines there, and sits down again without having written anything."),
    GI(`"Mr. Vance. The first ranked day, entered." He closes the notebook. "Nearly forty results, two disputes, one tear. The tear was in Rare Hall. I shan't say whose."`),
    GI(`"The Tower climbed, on the whole. Rare Hall held. The cove gave away a little and made a great deal of noise about it." A thin smile. "Each house plays exactly as it eats."`),
    { choice: [
      OPT(`"And you? How did your day go?"`, [
        GI(`"I had hoped you would not ask that." Mildly. "It suggests the day was about me. I had gone to some trouble to arrange that it was not."`),
        AFF("gideon", -1, "Asked about my day")]),
      OPT(`"What did you see today that nobody else did?"`, [
        GI(`"…That is a good question." He seems faintly annoyed that it is. "Miss Santa won twice this morning and spent the rest of the day on this terrace with her shoes off. Nobody came up the stairs to ask her how she was. I did not either." A pause. "I wrote it down."`),
        AFF("gideon", 1, "Asked what I had seen")]),
      OPT(`"How does the Commons eat?"`, [
        GI(`"Together, loudly, and with their elbows." He turns the glass a quarter turn. "It is not a criticism, Mr. Vance. It is a forecast."`)])
    ] }
  ],
  again: [GI(`"Good night, Mr. Vance. The stairs are marble. They do not forgive."`)]
});

TALK("gideon", "classes", {
  main: [
    GI(`"Lore and History. Professor Ashdown lectures beautifully and answers questions as if they were attempts to pick her pocket." Approvingly. "I've asked her three. I learned more from the deflections."`),
    GI(`"The boy in the long black coat sat three rows behind me and spent the whole lecture watching the back of somebody's head." A thin smile. "Like a hearse following another hearse."`),
    { choice: [
      OPT(`"Whose head?"`, [
        GI(`"I didn't look." Rather quickly. "I don't need to look at a thing to know where it is."`)]),
      OPT(`"Leave Sammy alone."`, [
        GI(`"Loud loyalty. How very cove." But he says nothing more about the coat.`), LEARN("gideon_dislike_5"),
        AFF("gideon", -1, "Loud loyalty")])
    ] }
  ],
  again: [GI(`"Professor Ashdown has moved my seat to the front. A compliment, or a precaution. I intend to find out which."`)]
});

TALK("gideon", "club_fair", {
  main: [
    IF((s) => s.day === 3 && s.minutes >= 870 && s.minutes < 1020, N("Gideon stands by the Student Council's table at the edge of the fair, reading a notice pinned to its front with the care of a man reading a contract he has already decided to sign.")),
    GI(`"'First-Year Representative. Nominations open. Ballot in the second week.'" Without inflection. "One seat on the Council for thirty-eight people. Better it is held by somebody who keeps notes."`),
    NOTE("gideon", "Means to stand for first-year representative on the Student Council."),
    LEARN("gideon_x_runs_for_rep"),
    GI(`"I have no use for clubs. A club is a list of people who want to be seen wanting the same thing." A brief glance at the stalls. "Useful, as lists go."`),
    LEARN("gideon_x_no_clubs"),
    { choice: [
      OPT(`"You might get my vote. Maybe."`, [
        GI(`"'Maybe' is the most honest word anyone has said to me today." He inclines his head. "I shall campaign for it."`),
        AFF("gideon", 1, "Was honest with me")]),
      OPT(`"That sounds lonely, Gideon."`, [
        GI(`"Pity." He says it the way one names a card across a table. "Keep it for those who need it, Mr. Vance. I am not yet one of them."`),
        LEARN("gideon_dislike_6"),
        AFF("gideon", -2, "Pitied me")]),
      OPT(`"Who's running against you?"`, [
        GI(`"Nobody, yet. There is a boy from Rare Hall with a clipboard who hasn't realized he's going to." The thin smile. "He will."`)])
    ] }
  ],
  again: [GI(`"Nominations close on Friday, Mr. Vance. I have the forms in triplicate. The ballot is in the second week."`)]
});

TALK("gideon", "bonfire", {
  main: [
    IF((s) => !(s.day === 6 || s.minutes >= 1245), GI(`"I'm told the cove is holding a bonfire. From the terrace it looks like a dropped cigarette." He says "cove" like the name of a minor ailment. "I do not set foot in the cove of my own accord. I don't intend to start for marshmallows."`)),
    IF((s) => s.day === 6 || s.minutes >= 1245, GI(`"The cove held a bonfire. I passed through it." He says "cove" like the name of a minor ailment. "I do not set foot in the cove of my own accord. A girl with rabbits asked, in front of everybody, whether anybody dared. That is not the same as being invited, but it will do."`)),
    IF((s) => s.day === 6 || s.minutes >= 1245, LEARN("gideon_x_beat_inya_plank")),
    NOTE("gideon", "Calls the Commons 'the cove', and never goes there of his own accord."),
    LEARN("gideon_2"),
    GI(`"Who was there?" Lightly. "Only so that I know."`),
    LEARN("gideon_4"),
    { choice: [
      OPT("Tell him: half the island.", [
        GI(`"Half the island is a number, not an answer." He writes it down anyway.`),
        { choice: [
        OPT("Name a few: the swim squad, the theater lot, Willas at the grill.", [GI("\"Mr. Tann at the grill.\" He underlines it. \"Of course he was.\"")]),
        OPT("Lean over to see what he's writing.", [N("He closes the notebook, not quickly, with one gloved finger keeping the page."), GI("\"It is a list, not a newspaper.\""), AFF("gideon", -1, "Read over his shoulder"), LEARN("gideon_dislike_4")])] }]),
      OPT(`"Come and see for yourself next Friday."`, [
        GI(`"How resourceful." Something almost like amusement. "Perhaps I'll send Mr. Beaumont-Lyle. He reports back in adjectives."`),
        { choice: [
        OPT("\"Come on, everybody would be really glad to see you. Honestly, everybody.\"", [GI("\"Everybody.\" He repeats it as if it cost him something. \"You needn't say it so warmly. I believe it less with every degree.\""), AFF("gideon", -1, "Was loudly glad of him"), LEARN("gideon_dislike_5")]),
        OPT("\"Fair enough.\"", [N("He nods, as if a very small contract had been signed.")])] }])
    ] }
  ],
  again: [GI(`"The cove has gone quiet again. I prefer it quiet. One hears more."`)]
});

// Das Saturday Sanctioned im Sleeve & Binder (Dex: 14 Uhr, acht Spieler): Viertelfinale 14, Halbfinale 15, Finale vorbei ab 17 Uhr (SANC_END).
// Magnus (talk_magnus_town), Gideon hier und in der Ladenfassung nutzen dieselben Grenzen. gideon_town ohne Ort: Terrassen (Sa 11–14, So 11–13) und Tower-Terrasse (Sa ab 18).
const SANC_END = 1020, SANC_ON = (s) => s.day === 6 && s.minutes < SANC_END;
STORY.talkHome.gideon_town = ["duel_terraces"];
TALK("gideon", "town", {
  main: [
    IF((s) => s.day === 6 && s.minutes < 840, GI(`"The town empties the hill on a Saturday, Mr. Vance. One can hear oneself count." He looks out over the empty tables. "I shall go down at two, for the Saturday Sanctioned. I am not entered. One learns more from a stool than from a chair."`)),
    IF((s) => !SANC_ON(s) && !s.flags["talk_gideon_town@card_shop_seen"], GI((s) => `"I watched the Saturday Sanctioned ` + (s.day === 6 ? "this afternoon" : "yesterday") + `, from a stool. Mr. Prospero lost the final to an old man from the harbor, with a deck in a tobacco tin." The thin smile. "He had looked him up three times and found nothing. I find that very satisfying."`)),
    IF((s) => !SANC_ON(s) && !!s.flags["talk_gideon_town@card_shop_seen"], GI(`"Mr. Vance. Again. People will begin to say we are acquainted." The thin smile. "Mr. Prospero lost his final, and has not spoken to anyone since. I am told that even the tablet is being ignored."`)),
    IF(NOT_(SANC_ON), LEARN("magnus_x_saturday_sanctioned")),
    { choice: [
      OPT(`"Why not enter it yourself?"`, [
        GI(`"Because then eight people would be watching me, and I should have to watch one." He straightens a cuff that is already straight. "It is a poor rate of exchange, Mr. Vance."`)]),
      OPT("Greet him properly, and ask him nothing.", [
        N("You greet him properly, with his title and his surname. He inclines his head by exactly the right amount, and waits for the question, and it doesn't come."),
        GI(`"Good manners." He says it as if he had found a coin in an old coat. "One forgets they are still being made."`),
        LEARN("gideon_like_3"),
        AFF("gideon", 1, "Had good manners")]),
      OPT(`"Did you say anything to Magnus?"`, [
        GI(`"I congratulated the old man. It seemed the better use of a sentence." A pause. "Mr. Prospero was counting. One does not interrupt a man who is counting."`)], { when: (s) => !SANC_ON(s) && MET_("magnus")(s) }),
      OPT(`"All by yourself up here on a town day? Poor you."`, [
        GI(`"I am not by myself. I am unaccompanied." Softly. "The first is a misfortune, Mr. Vance. The second is an arrangement."`),
        AFF("gideon", -1, "Felt sorry for him"), LEARN("gideon_dislike_6")])
    ] }
  ],
  again: [
    GI(`"I go down at two. One should arrive just after the nervous ones."`, { when: (s) => s.day === 6 && s.minutes < 840 }),
    GI(`"Mr. Prospero has already written down why he lost. He has got as far as page three."`, { when: (s) => !(s.day === 6 && s.minutes < 840) })
  ]
});
TALK("gideon", "town@card_shop", {
  main: [
    N("At the back of the Sleeve & Binder, Gideon watches the Saturday Sanctioned from a stool, gloves on, a sleeved deck untouched at his elbow."),
    IF((s) => s.minutes < 900, GI(`"Eight players, single elimination. This is the quarterfinal. Mr. Prospero is in it, and talks to his tablet between games. I believe it finds him encouraging."`)),
    IF((s) => s.minutes >= 900 && s.minutes < SANC_END, GI(`"Eight players, single elimination. Mr. Prospero is in the semifinal, and talks to his tablet between games. I believe it finds him encouraging."`)),
    IF((s) => s.minutes < SANC_END, GI(`"There is an old man from the harbor in the other half of the draw, with a deck in a tobacco tin. Mr. Prospero has looked him up three times and found nothing." The thin smile. "I find that very satisfying."`)),
    IF((s) => s.minutes >= SANC_END, GI(`"Eight players, single elimination, and Mr. Prospero lost the final. To an old man from the harbor, with a deck in a tobacco tin. He had looked him up three times and found nothing." The thin smile. "I find that very satisfying."`)),
    IF((s) => s.minutes >= SANC_END, LEARN("magnus_x_saturday_sanctioned")),
    N("On the wall behind him hang row upon row of card sleeves, each pack with the same small print along its foot: PRYCE & HALLAM."),
    LEARN("gideon_6"),
    { choice: [
      OPT(`"Pryce. Any relation?"`, [
        GI(`"My family's firm. Twenty years of sleeves and deck boxes." Stiff, careful, very correct. "Half this school uses my surname without knowing it. I find that suits me."`),
        NOTE("gideon", "His family's firm, Pryce & Hallam, makes licensed sleeves and deck boxes."), LEARN("gideon_6")]),
      OPT("Say nothing about the small print.", [
        GI(`"You read the wall and said nothing." He looks at you properly, perhaps for the first time. "Discretion. How unexpected."`),
        LEARN("gideon_like_6"),
        AFF("gideon", 1, "Was discreet")]),
      OPT(`"Who wins it?"`, [
        GI(`"The man with the tin. Mr. Prospero will lose the final by a card he cannot name, and spend a week naming it." He does not lower his voice. "I'd put money on it, if money interested me today."`),
        { choice: [
        OPT("\"I'll take that bet. Small stakes.\"", [GI("\"A sleeve, then.\" The faintest edge of a smile. \"You'll lose it to me eventually either way.\"")]),
        OPT("\"Pryce & Hallam's everywhere in here. Business must be going well.\"", [GI("\"I wouldn't know.\" Very correct, and suddenly very busy with his gloves. \"I'm not in sleeves.\""), AFF("gideon", -1, "Asked how the family business was doing"), LEARN("gideon_dislike_1")])] }], { when: (s) => s.minutes < SANC_END })
    ] }
  ],
  again: [
    GI(`"He has stopped talking to the tablet. I take that as a sign."`, { when: (s) => s.minutes < SANC_END }),
    GI(`"Mr. Prospero lost the final. He has already written down why."`, { when: (s) => s.minutes >= SANC_END })
  ]
});

TALK("gideon", "beach", {
  main: [
    GI((s) => `"Beach day." The faintest wrinkle of distaste. "` + (s.minutes < 840 ? "I'm told there will be volleyball, and a towel table at which Miss Santa is expected to beat upper-years." : "I'm told there is volleyball, and that Miss Santa is beating upper-years at a towel table.") + ` I'll read about both."`),
    GI(`"The Tower empties on a Sunday afternoon. Mr. Prospero is following it on the stream's chat, from the lobby. Mr. Beaumont-Lyle has gone down with a parasol. I have stayed with the view."`),
    GI(`"Sundays are for letters. I write one every week."`),
    { choice: [
      OPT(`"Who do you write to?"`, [
        GI(`"My father." The voice stiffens into something very careful and very correct. "He is well. He likes to know how I'm placed. I tell him precisely."`),
        AFF("gideon", 1, "Asked kindly"),
        NOTE("gideon", "Writes to his father every Sunday with his rank, and speaks of him stiffly, carefully."), LEARN("gideon_7")]),
      OPT(`"Who wins the volleyball?"`, [
        GI(`"The swim squad, I imagine. They play as if the sand owed them money." He turns a page he is not reading. "The cove will lose cheerfully. It is the cove's great talent."`),
        { choice: [
        OPT("\"You look a bit lonely up here, writing letters on a Sunday.\"", [GI("\"Lonely.\" He tries the word and hands it back unopened. \"I am writing to my father. That is the opposite of lonely, by definition.\""), AFF("gideon", -1, "Felt sorry for him"), LEARN("gideon_dislike_6")]),
        OPT("\"You sound almost fond of it.\"", [GI("\"Of the cove? No.\" A pause, exactly one page long. \"Of its losing, perhaps.\"")])] }]),
      OPT(`"You should see the cove sometime."`, [
        GI(`"I have seen it. By night, from the edge of the light." A courteous smile. "That is the correct distance for most things."`)])
    ] }
  ],
  again: [GI(`"Mr. Vance. You have sand in your cuffs. I'm told it's a Sunday tradition."`)]
});

TALK("gideon", "week2", {
  main: [
    GI(`"The printed sheet, Mr. Vance." He has three copies: one to keep, one to mark, one to send. "Miss Santa is in the sixties and climbing like damp. Mr. Prospero has charted everyone. I have merely remembered them."`),
    LEARN("georgie_x_week1", "gideon_5"),
    IF(NOT_(G_BALLOT), GI(`"Nominations for representative have closed. Two names: mine, and the boy with the clipboard." The thin smile. "I did tell you he would realize."`)),
    Object.assign(LEARN("gideon_x_runs_for_rep"), { when: NOT_(G_BALLOT) }),
    IF(G_BALLOT, GI(`"Mr. Fullington won the ballot. Twenty-four to thirteen." He says it the way one reads out a timetable. "I congratulated him. I did it well. I had practiced."`)),
    Object.assign(LEARN("gideon_3"), { when: G_BALLOT }),
    { choice: [
      OPT(`"So how's the sleeve business doing these days?"`, [
        GI(`"Thriving." At once, and far too smoothly. "One does not ask that of a person, Mr. Vance. One asks his shareholders."`),
        N("He writes nothing down. Somehow that is worse."),
        LEARN("gideon_dislike_1"),
        TELL("gideon", "rowan_x_asked_pryce_business"),
        AFF("gideon", -2, "Asked about the family business")], { when: (s) => KNOWS(s, "gideon_6") }),
      OPT(`"Good luck."`, [
        GI(`"Luck is for people who haven't counted." But he inclines his head. "Thank you."`),
        AFF("gideon", 1, "Wished me luck plainly")], { when: NOT_(G_BALLOT) }),
      OPT(`"Why do you want it so badly?"`, [
        GI(`"Because the person who holds the file is never the one in it." Quietly, before he can stop it. Then, smoothly: "And the Council has very good stationery."`), LEARN("gideon_want")], { when: NOT_(G_BALLOT) }),
      OPT(`"You'd have been good at it."`, [
        GI(`"I would have been very good at it." Without vanity: a measurement. "He will be better. That is the irritating part."`),
        AFF("gideon", 1, "Said I'd have been good at it")], { when: G_BALLOT }),
      OPT(`"Why did you want it so badly?"`, [
        GI(`"Because the person who holds the file is never the one in it." Quietly, before he can stop it. Then, smoothly: "And the Council has very good stationery. Had."`), LEARN("gideon_want")], { when: G_BALLOT })
    ] }
  ],
  again: [IF(NOT_(G_BALLOT), GI(`"I have drafted my acceptance, Mr. Vance, and my concession. The concession is better written."`)),
    IF(G_BALLOT, GI(`"The concession went very well, Mr. Vance. I'm told somebody wept. I believe it was Mr. Fullington."`))]
});

TODPASS("gideon", [
  GI(`"I'm told the cove had a fire last night, with a bottle in it, and that Miss Blackwood presided." He says her name to the far wall, and does not once look toward the Commons. "I hope it was suitably dreadful."`)
]);

// ══════════════════════ MAGNUS ══════════════════════
SMALL.magnus = [
  // Nightfall Open, Spiel drei (34-lounge-b.js)
  ONCE("magnus_recalled_echo", (s) => D2_(s) && !!s.flags.magnus_recalled, MA(`"The Nightfall Open. Game three." He doesn't look up from the tablet. "I'd had it on file for a year. I'd stopped expecting anyone else to remember it." A swipe. "Turn four. Yes."`)),
  SM(EVN_, MA((s) => { const e = EVNEXT(s); return `"` + CAP(e.txt) + `, ` + e.when + `. ` + CAP(e.det) + `." He doesn't look up. "I've estimated attendance. I'm usually within four people."`; })),
  SM(D2_, MA(`"First-years have won forty-four percent of ranked games against upper-years since the board opened." A swipe. "Santa's skewing it. Without her it's thirty-eight."`)),
  SM(D2_, MA((s) => `"You're ` + RANK(s) + `. I check every morning at seven forty-five." A beat. "Not only yours. Mostly yours."`)),
  SM(D2_, MA(`"Friday Night Draft at the Sleeve & Binder, and a Sanctioned on Saturdays." He frowns. "Neither counts for the ladder. I go anyway. It's data."`)),
  SM((s) => s.day >= 3, MA(`"I watched Battle Team practice once. Kenji played eleven games in three hours, and lost two." He sounds shaken. "I'm still processing it."`)),
  SM(AT_("georgie"), MA((s) => `"Santa's ` + WHERE(s, "georgie") + `. I know because I want a rematch, and she keeps being somewhere else."`)),
  // Wochendeck (09-magnus-decks.js): er wechselt wirklich, und er sagt es jedem, ungefragt
  SM(D2_, MA((s) => { const d = MG_DECK(s); return `"This week: ` + d.name + `. ` + (d.starter ? `A Starter Deck, ` : `A Structure Deck, `) + `straight out of the box." He turns the tablet: ` + d.heroes.length + ` Heroes, a win rate. "` + d.wr + ` percent across the public ladders. ` + d.why + `"`; }), LEARN("magnus_2")),
  SM((s) => MG_FRESH(s) && s.day >= 2, MA((s) => `"New deck since this morning. ` + MG_DECK(s).name + `." Flat, already bored of the question nobody has asked. "No, I didn't get attached to the last one. Nobody should get attached to a list."`), LEARN("magnus_2", "magnus_7")),
  SM((s) => ((s.vars || {}).mg_drop || 0) > 0 && s.day >= 2, MA(`"You beat my last deck, so I dropped it." Precisely. "That isn't sulking. It's the protocol. A list that loses to you once has a hole in it, and I don't play lists with holes."`), LEARN("magnus_2"))
];
TALK("magnus", "post_placement", {
  main: [
    N("Magnus paces a short line in front of the Spectral Tower, tablet in the crook of his arm, swiping at something on it with his thumb as if trying to rub it out."),
    MA(`"Two and one. Lost round one to Santa in fourteen turns. I have the turn I lost it on: turn six." A swipe. "I'd have lost it on turn six against anyone. She simply noticed."`),
    LEARN("magnus_x_placement", "magnus_like_2"),
    MA((s) => `"Round two, Beaumont-Lyle. He talked for the entire game. I logged it: four hundred and twelve words, thirty-one of them about his jacket. Round three, ` + FN(OPP(s, "magnus", 3) || "dmitri") + `. Within the model." He sounds faintly disappointed in both of them.`),
    { when: (s) => RANK(s) > 121, jump: "above" },
    MA((s) => `"Provisionally a hundred and twenty-one. You're ` + RANKW(s) + `. Above me. As usual." He makes a note. "'As usual' is a pattern. Patterns break."`),
    TELL("magnus", "rowan_x_placement_record"),
    { jump: "ch" },
    { label: "above" },
    MA((s) => `"Provisionally a hundred and twenty-one. You're ` + RANKW(s) + `." He looks at the two numbers for a long moment. "Above you. First time in two years." A pause. "Nobody was watching. It doesn't count yet."`),
    TELL("magnus", "rowan_x_placement_record"),
    NOTE("magnus", "After the placements he was ranked above you for the first time in two years: 'Nobody was watching. It doesn't count yet.'"),
    LEARN("magnus_want"),
    { label: "ch" },
    { choice: [
      OPT(`"Ask her for a rematch. Nicely."`, [
        MA(`"I intend to. And I'll tell her exactly where she got lucky." He frowns at the tablet. "…She didn't get lucky. I'll tell her anyway. It's polite."`),
        AFF("magnus", 1, "Told me to ask nicely")]),
      OPT(`"So, forty-two losses to me now?"`, [
        MA(`"Forty-one. We didn't play today." Very precise. "I'd have noticed if we had."`), LEARN("magnus_8"),
        { choice: [
        OPT("\"Fair. Forty-one.\"", [MA("\"Forty-one.\" He seems to have waited a long time for somebody to get it right.")]),
        OPT("\"Relax. It's only a ladder.\"", [MA("\"Only.\" He writes the word down, as if keeping it for evidence. \"It's the only one there is.\""), AFF("magnus", -1, "Said it was only a ladder"), LEARN("magnus_dislike_2")])] }]),
      OPT(`"Who's the best first-year you've seen today?"`, [
        MA(`"Santa. Then a gap. Then everyone else." He turns the tablet toward you: thirty-eight dots, one of them a long way off on its own. "I'd say the gap was three turns wide. I'll know by Friday."`),
        MA((s) => W(3)(s) ? `"You're the nearest dot. Don't let that go to your head; dots move."` : `"You're in the cluster. Two years of data say you won't stay there." He seems to resent having said it.`),
        AFF("magnus", 1, "Asked for the data")]),
      OPT(`"Cheer up, Maggie."`, [
        MA(`"Magnus." Instantly. "Two syllables. I've checked; nobody has ever been too tired for both."`),
        LEARN("magnus_dislike_4"),
        AFF("magnus", -2, "Called me Maggie")])
    ] },
    MA(`"A quarter to eight tomorrow, the board. I'll be there at seven forty. I want to hear the first flap."`)
  ],
  again: [MA(`"Turn six. I've watched it seventeen times. It's still turn six."`)]
});

TALK("magnus", "evening1", {
  main: [
    N("Under the great board on the Quad, Magnus stands with his head tipped back, looking at the empty rows at the bottom where the first year will go tomorrow."),
    MA(`"A quarter to eight. The whole block clatters through: a hundred and forty-four flaps." He does not look away. "Online a rank only blinks. Here it makes a noise. I want to be the reason it makes the noise."`),
    LEARN("magnus_x_make_noise"),
    MA((s) => `"Santa goes first. A hundred and seven. Then the three-and-nothings, then the rest of us in order." He counts down the empty rows with one finger. ` + (W(3)(s) ? `"You'll be the second flap, Vance. I'll be listening."` : `"Yours is ` + RANKW(s) + `. I've already worked out which row. Fourth from the left."`)),
    { choice: [
      OPT(`"Then let's both be loud."`, [
        MA(`"…That's the first thing you've ever said to me that sounded like a challenge, Vance. In two years." He sounds almost offended by how much he minds. "I accept."`),
        AFF("magnus", 1, "Took me on")]),
      OPT(`"Honestly? I don't much care where I end up."`, [
        MA(`He looks at you as if you were a chart with the axes missing. "That's the worst thing anybody's said to me today." A swipe at the tablet. "Santa apologized to me three times. That was better."`),
        LEARN("magnus_dislike_1"),
        AFF("magnus", -1, "Said he doesn't care")]),
      OPT(`"Go to bed, Magnus."`, [
        MA(`"In a minute." He checks the tablet. "The flaps reset at midnight. I want to hear what that sounds like."`)]),
      OPT(`"What happens once we're up there?"`, [
        MA(`"Ranked counts from tomorrow. Twenty places either way. Win and you swap with them." He says it as if reciting a favorite poem. "Every result stamped by the registrar, or it didn't happen."`),
        MA((s) => Math.abs(((s.vars || {}).ladder || 121) - 121) <= 20 ? `"Twenty places. You and I are in range." A pause, quite deliberate. "I'm only mentioning it."` : `"Twenty places. You and I aren't, quite." A pause, quite deliberate. "Yet. I'm only mentioning it."`)])
    ] },
    N("Behind you, the Commons is still singing something, very badly, from the far side of the hill. Magnus tilts his head at it as though logging the key.")
  ],
  again: [MA(`"Still blank. It won't be for long."`)]
});

TALK("magnus", "day2", {
  main: [
    MA(`"It clattered at seven forty-five and six seconds. Santa first. Then the three-and-nothings. Then the rest of us." He already has a graph. "I recorded it. Audio. For the archive."`),
    LEARN("magnus_like_2"),
    IF(F("magnus_ranked_owed"), MA(`"And you still owe me a ranked game, Vance. From the ferry. Now there's a ladder to put it on."`)),
    IF(F("magnus_ranked_owed"), NOTE("magnus", "You owe him a ranked ladder game from the ferry. From Day 2 the ladder counts.")),
    MA(`"Ranked counts from today. Twenty places either way. We're in range." A quick glance at your line. "We'll be in range all term, if I have anything to do with it."`),
    { choice: [
      OPT(`"It's only a ladder, Magnus."`, [
        MA(`"Don't." Sharp. Then, with a tight, careful politeness: "Sorry. Please don't say that one. It's the thing everybody says to me."`),
        LEARN("magnus_dislike_2"),
        AFF("magnus", -1, "Said it's only a ladder")]),
      OPT(`"When, then?"`, [
        MA(`"When I've modeled it." He taps the tablet. "Soon. I'm nearly at the part where you surprise me."`),
        AFF("magnus", 1, "Asked when")])
    ] }
  ],
  again: [MA(`"Seven forty-five and six seconds. I'll be there tomorrow to see whether it's punctual."`)]
});

// Ortsfassungen: die Grundfassung oben spielt auf dem Quad (am Board)
STORY.talkHome.magnus_day2 = ["quad"];
TALK("magnus", "day2@spectral_lobby", {
  main: [
    N("Outside the Spectral Tower, Magnus paces a short, exact line in front of the glass doors, tablet in the crook of his arm, swiping at a graph as if that might make it move faster."),
    MA(`"Vance. Sebastian's given us an hour, so I'm updating." He doesn't look up. "Ranked has been open since eight. The first year has moved, on average, zero point four places."`),
    IF(F("or_magnus_ranked"), MA((s) => Array.isArray((s.vars || {}).or_swap) ? `"Two of those rows were ours. This morning. I've listened to the recording six times." A pause. "It's still the best noise I've ever heard."`
      : `"Ours went in before nine. Stamped. Nothing moved." He frowns at the graph. "Nothing moving is also a result. I've logged it in gray."`)),
    IF(NF("or_magnus_ranked"), MA(`"We haven't played yet. Ranked, I mean." A swipe. "I'm not asking why. I'm noting it."`)),
    { choice: [
      OPT(`"Who's moved the most?"`, [
        MA(`"A second-year from the Commons. Nine places in two games." He sounds personally affronted. "Nobody saw it coming. I'll see the next one coming."`)]),
      OPT(`"Show me the graph."`, [
        N("He turns the tablet toward you: thirty-eight thin lines, most of them flat, a few of them twitching."),
        MA(`"Nobody ever asks to see the graph. They ask what it says." Something very like pleasure. "The graph IS what it says."`),
        AFF("magnus", 1, "Asked to see the graph"),
        NOTE("magnus", "Logs the whole first year's movement on the ladder as a graph, from the first ranked morning on.")]),
      OPT(`"Bit early for graphs, isn't it? It's been a few hours."`, [
        MA(`"A few hours is a few hundred minutes." Very precise. "If you wait until it's interesting before you start counting, you've missed the start. The start is the only part you can't model afterward."`),
        AFF("magnus", -1, "Said it was too early to count")])
    ] }
  ],
  again: [MA(`"Zero point four. If it reaches zero point five by tonight, I'll be insufferable."`)]
});
TALK("magnus", "day2@duel_terraces", {
  main: [
    N("On the Duel Terraces, Magnus has a table on the middle tier, a finished game in front of him and a stopwatch running beside the tablet, which he stops as you come up."),
    MA(`"Vance. Four minutes and ten seconds." He writes it down. "From this table to the scorer's table in the Arena, at a walk. In the afternoon results get stamped there. Every game I win costs me four minutes ten."`),
    IF(BTON, MA(`"The Battle Team's practicing in there, so I get to watch them for nine seconds each way." A pause. "That's the good part."`)),
    MA(`"Three games since lunch. Two wins." Flatly. "The loss was a first-year from the Commons. The older one, with the compass round his neck. He had a cactus face-down, and when I froze his Hero it came up, took the Freeze and handed it to one of his own mummies, which wasn't doing anything anyway."`),
    MA(`"I've looked it up. It isn't even good. It was just new to me."`),
    { choice: [
      OPT(`"You lost to a card that isn't even good? Ouch."`, [
        MA(`"Yes." The tight, careful politeness. "That's the part I was trying not to say to myself. Now I don't have to. You've said it."`),
        AFF("magnus", -1, "Said ouch about my loss")]),
      OPT(`"New to you today. Not tomorrow."`, [
        MA(`"…Exactly." He looks at you as if you had solved a small equation. "That's what I keep telling the tablet. The tablet agrees. It's nicer from a person."`),
        AFF("magnus", 1, "Said it won't be new tomorrow"),
        NOTE("magnus", "Times the walk from the Terraces to the Arena scorer's table: four minutes ten. Every afternoon win costs him that.")]),
      OPT(`"Which Creature was it?"`, [
        MA(`"I'm not saying it out loud. If I say it, it becomes a thing that beat me." He writes something down. "In here it's an entry. Entries don't beat anyone."`)])
    ] }
  ],
  again: [MA(`"Four minutes nine. I've found a shortcut behind the domes."`)]
});
TALK("magnus", "day2@card_shop", {
  main: [
    N("In the Sleeve & Binder, Magnus stands at the counter with three unopened boosters in a row and the tablet propped against the till, writing numbers beside them before he has opened any of them."),
    MA(`"Vance. Expected value." He taps the first packet. "I write down what I expect, then I open it, then I write down what I got. Over a season, the difference is me being wrong. I want that number."`),
    MA(`"The man behind the counter says nobody's ever done it that way before." A pause. "He said it as if that were a bad thing."`),
    { choice: [
      OPT(`"How wrong have you been so far?"`, [
        MA(`"Six percent, over seventeen packets, on the mainland." He doesn't need to look. "Not enough data. That's why I'm buying three more. It isn't because I want them." A pause. "It's partly because I want them."`)]),
      OPT(`"Just rip them open! That's the fun part."`, [
        MA(`"The fun part is afterward, when the numbers are in." Pained. "Ripping is how people lose the wrappers. The wrappers have the print run on them."`),
        AFF("magnus", -1, "Wanted me to just rip them open")]),
      OPT("Write down your own guess for the first packet and let him open it.", [
        N("You write a guess on the back of a receipt. He opens the packet with one thumbnail, slowly, and reads the cards out one by one."),
        MA(`"You were closer than me." Outraged and delighted in equal parts. "Sample size of one. Do it again on Friday. I need to know whether it's a pattern."`),
        AFF("magnus", 2, "Guessed a packet against me"),
        NOTE("magnus", "Logs every booster he opens, what he expected against what he got. He wants the number for 'me being wrong'.")])
    ] }
  ],
  again: [MA(`"Packet two: within one card of expected." Satisfied. "Packet three, I'm keeping sealed. For the sample."`)]
});

TALK("magnus", "classes", {
  main: [
    MA(`"Table Practicum. Win rate of first-years against the practice decks: forty-nine point two percent. Mine is sixty-one point five." He frowns. "Santa's is a hundred. Sample size of four, but still."`),
    LEARN("magnus_like_2"),
    MA(`"Coach Delgado asked me to stop tapping during a game. I wasn't tapping; I was logging." A pause. "I log more quietly now."`),
    { choice: [
      OPT(`"Do you have a favorite card?"`, [
        N("He looks at you as if you had asked for his blood type in a language he does not speak."),
        MA(`"…A favorite?" A long pause. "I have a card with the highest win rate. Is that what you mean?"`),
        NOTE("magnus", "Has never had a favorite card, and looked blank when asked."), LEARN("magnus_7")]),
      OPT(`"Who's top of the practice table?"`, [
        MA(`"Santa. Then me. Then a gap, then everybody." He turns the tablet: a bar chart with one bar much taller than the rest. "Coach Delgado looked at this over my shoulder and said 'put it away'. She didn't say it was wrong."`)]),
      OPT(`"What's my win rate?"`, [
        MA(`"Insufficient sample." Instantly. Then, unable to help himself: "Fifty-eight point three, extrapolated. Don't let it go to your head. It's mostly the storm."`)]),
      OPT(`"Can you do card tricks?"`, [
        MA(`"No." Much too fast. "I can count, which is legal, and shuffle, which is necessary." He looks at the tablet and not at you. "Ask somebody else for tricks."`),
        AFF("magnus", -1, "Asked for card tricks")], { when: (s) => !KNOWS(s, "magnus_6") })
    ] }
  ],
  again: [MA(`"Forty-nine point two. Everybody's average. Nobody wants to be."`)]
});

TALK("magnus", "club_fair", {
  main: [
    IF((s) => s.day === 3 && s.minutes >= 870 && s.minutes < 1020, N("Between the Chess Club and the Swim Squad there is a gap in the row of folding tables, just wide enough for one more. Magnus is standing in it with his tablet, looking at the grass as if a sign-up sheet might grow out of it.")),
    MA(`"The Battle Team hasn't got a table. Every club on this island has a table. I've walked the whole Quad twice."`),
    MA(`"The vice-captain has a number for everyone. Everyone. It's a spreadsheet." He frowns at nothing in particular, as if the spreadsheet might be hiding somewhere nearby. "I don't want a team place yet. I want to see the column I'm in."`),
    MA(`"There's no sheet because the captain picks. No tryouts. One person decides." He sounds genuinely pained. "It isn't even a ranked system. It's a hat."`),
    LEARN("lilia_x_no_tryouts"),
    { choice: [
      OPT(`"Maybe the captain's watching the ladder."`, [
        MA(`"Rank one is always watching the ladder. She's on it." He brightens a little. "Then the ladder is the tryout. Good. I can chart a ladder."`),
        AFF("magnus", 1, "Gave me something to chart")]),
      OPT(`"No tryouts. So you're out of luck, then."`, [
        MA(`"Thank you. Yes." The tight, careful politeness. "I'd computed that. It's still nice to hear it out loud."`),
        AFF("magnus", -1, "Wrote me off")]),
      OPT(`"Sign up for something else."`, [
        MA(`"I've signed up for the Astronomy Club. Orbits are a ladder that goes round." He appears to mean it.`), LEARN("magnus_x_astronomy")])
    ] }
  ],
  again: [MA(`"Still no sheet. I checked under the trophy."`)]
});

TALK("magnus", "bonfire", {
  main: [
    MA(`"Friday Night Draft at the Sleeve & Binder. Eight boosters, three rounds, expected value six percent lower than on the mainland." He is slightly hoarse. "I went two and one. Somebody had a fire at the Commons, I'm told. I was drafting."`),
    LEARN("magnus_x_friday_draft"),
    { choice: [
      OPT(`"You could've come to the bonfire."`, [
        MA(`"And done what? There's no ladder at a bonfire." A beat. "…Is there? Somebody said firelight duels."`),
        N("You tell him they don't count."),
        MA(`"Then I was right to draft." He looks less certain than he sounds.`)]),
      OPT(`"Two and one. Same as the placements."`, [
        MA(`"Pattern." Satisfied. "I'm a two-and-one player, consistently. Now I need to be a three-and-nothing player inconsistently, and then consistently."`),
        { choice: [
        OPT("\"Or stop tracking it for a week. See how that feels.\"", [MA("\"Like not knowing.\" He looks at you as if you had suggested he take up smoking. \"I know how that feels. I've no wish to repeat it.\""), AFF("magnus", -1, "Told him to stop keeping track"), LEARN("magnus_dislike_1")]),
        OPT("\"That's a plan.\"", [MA("\"It's a curve.\" He seems pleased that you might know the difference.")])] }])
    ] }
  ],
  again: [MA(`"Six percent. I've written to the distributor."`)]
});

TALK("magnus", "town", {
  main: [
    { when: SANC_ON, jump: "early" },
    MA(`"Lost the final." Very carefully polite. "To a net-mender from the harbor with a deck older than me. He played a card I have never seen in any database." A pause. "I'm going to find it. It'll take me a week."`),
    NOTE("magnus", "Lost the Saturday Sanctioned final to an old harbor man with a deck he could not chart."),
    LEARN("magnus_x_saturday_sanctioned", "magnus_dislike_6"),
    { jump: "ch" },
    { label: "early" },
    IF((s) => s.minutes >= 720 && s.minutes < 840, N("At a table in the back of the Sleeve & Binder, Magnus is dealing himself opening hands with his tablet face down beside him, which, for Magnus, is a sign of extreme seriousness.")),
    IF((s) => s.minutes >= 840, N("At a table in the back of the Sleeve & Binder, Magnus sits over a game with his tablet face down beside him, which, for Magnus, is a sign of extreme seriousness.")),
    IF((s) => s.minutes < 840, MA(`"Saturday Sanctioned. Eight players, single elimination, a real event win if I take it." He does not look up. "Quarterfinal at two. Semifinal at three. Don't talk to me after a quarter to two."`)),
    IF((s) => s.minutes >= 840 && s.minutes < 900, MA(`"Saturday Sanctioned. Eight players, single elimination, a real event win if I take it." He does not look up. "This is the quarterfinal. Semifinal at three. You may stand there. You may not breathe on the table."`)),
    IF((s) => s.minutes >= 900, MA(`"Saturday Sanctioned. Eight players, single elimination, a real event win if I take it." He does not look up. "This is the semifinal. The quarterfinal took me six turns. The model said six point four."`)),
    { label: "ch" },
    { choice: [
      OPT(`"Prospero. Like the magician?"`, [
        MA(`"My father." Flat. "Magnifico. Marc, really, but nobody's called him that since the posters. Saws people in half twice nightly. I was the one in the box until I was fourteen." He picks up the tablet again. "That's the last card trick you'll hear about from me."`),
        NOTE("magnus", "His father is the stage magician 'Magnifico' (Marc Prospero); Magnus was his assistant until he was fourteen."), LEARN("magnus_6", "magnus_dislike_5"),
        { choice: [
        OPT("\"Then tell me about the quarterfinal.\"", [MA("\"Gladly.\" The tablet lights up. \"Two second-years. Both play too many dragons.\"")]),
        OPT("Cheer him up with the one card trick you know.", [N("You fan a few cards from your own deck, palm one, and produce it from behind the sugar bowl."), MA("\"Don't.\" Flat. \"It was under your thumb. It's always under the thumb.\""), AFF("magnus", -1, "Showed him a card trick"), LEARN("magnus_dislike_5")])] }]),
      OPT(`"Who else is in it?"`, [
        MA(`"Two second-years from Rare Hall, a woman who runs the bait shop, Pryce on a stool not playing, and an old man with a deck in a tobacco tin." A swipe. "I have data on everyone except the old man. I find that unacceptable."`)], { when: SANC_ON }),
      OPT(`"Good luck, Magnus."`, [
        MA(`"Luck is variance." But he nods, once, without checking anything. "Thank you."`),
        AFF("magnus", 1, "Wished me luck")], { when: SANC_ON })
    ] }
  ],
  again: [
    MA(`"Not now, Vance. I'm counting." He is. His lips are moving.`, { when: SANC_ON }),
    MA(`"One card, Vance. It cost me the final, and it isn't in any database. The harbor man says it's 'from before'. Before what, he won't tell me."`, { when: NOT_(SANC_ON) }),
    IF(NOT_(SANC_ON), LEARN("magnus_x_saturday_sanctioned"))
  ]
});

TALK("magnus", "beach", {
  pre: TOWNTILL("magnus", JUMP + 1),
  main: [
    MA(`"Beach day at the cove. I was invited. I computed a sixty percent chance of somebody cannonballing onto a playmat." He checks something. "It happened at three-oh-four. I've had a report."`),
    LEARN("magnus_like_2"),
    { choice: [
      OPT(`"Come next time. It's not a ranked game."`, [
        MA(`"That's exactly the problem." But he considers it. "…If Santa's there. She owes me a rematch. Sand would be a fair variable for both of us."`),
        AFF("magnus", 1, "Invited me")]),
      OPT(`"Who sent you a report?"`, [
        MA(`"Nobody sent it. I follow the Top Deck's chat. It's eighty percent noise and twenty percent the only accurate information on this island."`),
        { choice: [
        OPT("\"Bring your lucky deck next time. The one you always play.\"", [MA("\"I don't have a lucky deck. I have a current deck.\" Precisely. \"Luck is a word for not having checked.\""), AFF("magnus", -1, "Talked about lucky decks"), LEARN("magnus_dislike_3")]),
        OPT("\"What does it say about the volleyball?\"", [
          IF((s) => !!s.flags.beach_vb_won, MA("\"Commons, fifteen to eleven. You're in the chat.\" He scrolls. \"Twice. Once spelled right.\"")),
          IF((s) => !s.flags.beach_vb_won && !!s.flags.vb_played, MA("\"That you lost. One message says 'robbed', the next says 'not even slightly'.\" He frowns. \"I'd need the footage.\"")),
          IF((s) => !s.flags.beach_vb_won && !s.flags.vb_played, MA("\"Commons lost. 'Bell wants the net arrested.'\" He frowns. \"That isn't a statistic. Somebody typed it anyway.\""))])] }])
    ] }
  ],
  again: [MA(`"Three-oh-four. The playmat survived. The report didn't say whose it was."`)]
});

TALK("magnus", "week2", {
  main: [
    MA(`"I've charted everybody, Vance. A hundred and forty-four lines on one graph, the first-years in their own color." He turns the tablet: a tangle of lines, one of them traced over twice in red.`),
    MA(`"Santa's in the sixties. Pryce is climbing by never attacking first, which shouldn't work and does. Beaumont-Lyle has started trying, which I had no model for." A pause. "And you're the red one."`),
    NOTE("magnus", "Has charted all 144 ladder lines on one graph. Yours is the one in red."),
    LEARN("magnus_3", "gideon_5", "ashton_x_secretly_trying"),
    { choice: [
      OPT(`"All hundred and forty-four? That's a bit obsessive, Magnus."`, [
        MA(`"It's complete." Tight. "Obsessive is what people call complete when it's their line in it."`),
        AFF("magnus", -1, "Called my graph obsessive")]),
      OPT(`"Why is mine red?"`, [
        MA(`"Because it's the one I'm going to be above." Fast, flat, certain. Then, with the careful politeness he keeps for losses: "Eventually. I'd like you to be watching."`),
        LEARN("magnus_want"),
        AFF("magnus", 1, "Asked about the red line")]),
      OPT(`"Show me yours."`, [
        N("He hesitates, then taps: a line that climbs in small, precise steps, and never once goes down."),
        MA(`"Seven ranked wins this week, all within the model." He does not sound happy. "It's very boring, being right."`), LEARN("magnus_x_week1")]),
      OPT(`"What are you playing this week?"`, [
        MA((s) => `"` + MG_DECK(s).name + `." No hesitation. "` + MG_DECK(s).why + `"`),
        MA(`"Every week or two, a different box. Only decks nobody else on campus plays, so nobody has seen them across a table." A swipe. "Players tune their decks. I tune the matchups."`),
        { choice: [
          OPT(`"Don't you ever keep one?"`, [MA(`"Keeping a deck is how you start having a favorite card." A beat, and the blank look again. "I don't have one of those."`), LEARN("magnus_7")]),
          OPT(`"So if I beat this one?"`, [MA(`"Then it goes back in the box the next morning, and you get a new problem." Almost a smile. "That's not a threat, Vance. It's a schedule."`), AFF("magnus", 1, "Wanted to know the rules of his rotation")])
        ] },
        LEARN("magnus_2")])
    ] }
  ],
  again: [MA(`"The red line moved, Vance. I saw it at seven forty-five."`)]
});


// ══════════════════════ BRANDEN ══════════════════════
SMALL.branden = [
  // Booster aus dem Ärmel (32-deck-b.js)
  ONCE("branden_boost_echo", (s) => D2_(s) && !!s.flags.branden_gave_booster, BR(`"Did you open my booster? Was there a fire one?" Narrowly. "If there was a fire one, it's still mine. That's the rule. It's MY rule."`)),
  ONCE("branden_boost_echo", (s) => D2_(s) && !!s.flags.branden_gift_refused, BR(`"I've still got the booster. Up my sleeve." He pats it. "I haven't opened it. It's a champion's booster. You don't open those. You HAVE them."`)),
  SM(EVN_, BR((s) => { const e = EVNEXT(s); return `"Do you KNOW what's ` + e.when + `? ` + CAP(e.txt) + `! ` + CAP(e.det) + `!" At full volume. "I'm going. Unless it's after seven. Then I'm going in my HEAD."`; })),
  SM(AT_("georgie"), BR((s) => `"Georgie's ` + WHERE(s, "georgie") + `." Quickly. "I'm not following her. I just KNOW."`)),
  SM(NOBT_, BR(`"The Battle Team trains in the big arena with the BANNERS. The stands are just OPEN. Anybody can go in!" Up on his toes. "I'm going to be on it when I'm eleven."`)),
  SM((s) => s.day >= 3 && KNOWS(s, "branden_x_outdoor_club"), BR(`"The Outdoor Club STILL hasn't said if you can toast a marshmallow on the volcano." Darkly. "That means yes. If it meant no they'd say."`)),
  SM((s) => s.minutes < 720, BR(`"New rule: no talking to me before breakfast. It's MY rule. I made it this morning." A beat. "You can talk to me. It's a rule with exceptions."`)),
  SM(D2_, BR(`"I challenged a FOURTH-YEAR. He said 'aren't you a bit small?' and then he LOST." Glowing. "Small is a STRATEGY."`)),
  // Rückwirkend zur Quest „Under Sixteen“ (71-q-branden.js): Küchenwecker, Zugzettel
  SM((s) => s.day >= 8, BR(`"I've got FOUR kitchen timers. A hen, a tomato, a rocket and an egg." Proudly. "I time EVERYTHING. Breakfast. Teeth. Thandi. Thandi's the hardest."`), LEARN("branden_x_timers")),
  SM((s) => s.day >= 8, BR(`"I write down the turn I win on. Every game. In capitals." He shows you a sleeve full of folded paper. "If it goes DOWN, that's improving. If it goes up, that's a bad day."`), LEARN("branden_x_turn_notes")),
  // nach der Quest „Under Sixteen“, wenn Rowan ihn am Feuer seinen Trainingspartner nannte (q_branden_partner, 71-q-branden.js)
  SM((s) => !!(s.flags || {}).q_branden_partner, BR(`"PARTNER." He tries the word out at an ordinary volume and seems to like it there. "I started a new sheet. GAME FOUR is EMPTY. Just so you KNOW."`))
];
TALK("branden", "evening1", {
  main: [
    N("On the steps outside the Spectral Tower, Branden Sunflower is timing how long a pebble takes to bounce from the top step to the bottom, with a stopwatch, while being told by nobody to stop."),
    BR(`"Thandi says ten-year-olds are INDOORS after seven." He drops another pebble. "That's not a rule. …It's a rule. It's HER rule."`),
    LEARN("branden_like_2", "branden_habit"),
    BR(`"Two and one. Did you hear? Two and ONE. For somebody ancient that'd be amazing." He considers the pebble. "Tomorrow, when the board clatters, I'm going to be the loudest flap."`),
    LEARN("branden_x_placement"),
    BR((s) => `"First game, a girl in goggles and overalls who called me LOVE. I burned her whole board by turn six." A second pebble. "Second game, ` + (OPP(s, "branden", 2) === "fiona" ? `the girl in the black dress who talks like a book. She said I was 'a small furious sun'. I'm keeping that.` : `Jessica. She said 'well done, Master Sunflower' like a teacher. I liked it a bit. Don't tell her.`) + `"`),
    BR(`"Third game, Georgie." The stopwatch stops. "She said SORRY."`),
    { choice: [
      OPT("Time the next pebble for him.", [
        N("You count. He drops. \"One point four seconds,\" you announce, which may even be true."),
        BR(`"ONE POINT FOUR! That's a step RECORD!" Then, seriously: "Do it again. Records need witnesses."`),
        AFF("branden", 1, "Timed the pebble")]),
      OPT(`"She's said sorry ten times now?"`, [
        BR(`"TEN." Sudden, total despair. "And this one COUNTED. Next year they ALL count." Then he goes very small and very quick: "Don't write that down."`), LEARN("branden_4", "branden_5", "georgie_habit")],
        { when: (s) => !!s.flags["branden_nemesis"] || KNOWS(s, "branden_4") }),
      OPT(`"Burned her board by turn six? Show me."`, [
        N("He shows you, with three pebbles and the stopwatch for a deck, at tremendous speed. It is, in fact, a very good turn six."),
        BR(`"See? And then she said 'love' again, but SADDER." Enormously satisfied. "That's how you know."`),
        AFF("branden", 1, "Asked to see the play")]),
      // setzt voraus, dass Rowan von den neun Freundschaftsspielen weiß
      OPT(`"Turn six? Sounds like she drew badly."`, [
        BR(`"It was NOT luck." Up on his toes at once. "It was a PLAN. I've had it since the ferry." Then, smaller: "You weren't even there."`),
        LEARN("branden_dislike_1"),
        AFF("branden", -1, "Said it was luck")])
    ] },
    N("Inside, behind the glass, a tall girl with a green book under her arm looks at her watch and then, meaningfully, at the steps."),
    BR(`"…That's Thandi. It's seven. I KNOW it's seven." He pockets the pebbles with enormous dignity. "Tomorrow. Quarter to eight. Listen for the loud one."`)
  ],
  again: [BR(`"One point three! New record! You missed it!"`)]
});

TALK("branden", "day2", {
  main: [
    BR(`"A hundred and ELEVEN!" At full volume. "She's a hundred and seven. FOUR places. That's NOTHING. That's one good week."`),
    BR(`"And it COUNTS now. Ranked. I can challenge her and it's not a friendly." He thinks about this with his whole face. "…She'll say yes. She always says yes. That's the WORST part."`),
    LEARN("branden_want"),
    { choice: [
      OPT(`"Prepare first. Don't just throw yourself at her."`, [
        BR(`"I've prepared NINE TIMES." A beat. "…Ten. I'll prepare ten. Ten's a round number."`),
        AFF("branden", 1, "Took the rivalry seriously")]),
      OPT(`"Honestly? She's going to beat you anyway."`, [
        N("He goes small all at once, the way a balloon does."),
        BR(`"…I know that. You don't have to SAY it." Very quick: "Anyway I've got a new opening. It's secret. You're not getting it now."`),
        AFF("branden", -1, "Said she'd beat me anyway")], { when: MET_("georgie") }),
      OPT(`"Does she even know you're her rival?"`, [
        BR(`"Course she does. Everybody does." A suspicious pause. "…She told Mikoto I like her dragons." He looks betrayed by the universe. "I DO like her dragons. That's not the POINT, Rowan."`),
        NOTE("branden", "Georgie thinks he likes her dragons. He does. That is not the point."), LEARN("branden_x_likes_georgies_dragons")])
    ] }
  ],
  again: [BR(`"Four places. I measured it on the board with my hand. It's one hand."`)]
});

// Ortsfassungen: die Grundfassung oben spielt auf dem Quad (50-orientation.js stellt Branden 07:40–08:52 dorthin und spielt talk_branden_day2)
STORY.talkHome.branden_day2 = ["quad"];
TALK("branden", "day2@student_lounge", {
  main: [
    N("In the Student Lounge, Branden has taken the big armchair, a bag of marshmallows on one arm and a burn deck fanned across the other, and is glaring at the clock over the door as if it were losing to him."),
    IF((s) => s.minutes < 900, BR(`"The Battle Team starts at THREE. In the Great Arena. With the BANNERS." At full volume. "I'm going at three exactly. Not before. Before is desperate."`)),
    IF((s) => s.minutes >= 900, BR(`"I went to the arena. Coach Delgado said the stands are for SITTING." Darkly. "I sat for SIX MINUTES. That's my sitting record. Then I came back here to recover."`)),
    BR(`"And nobody's challenged me. Ranked's been open since EIGHT." He eats a marshmallow, darkly. "They're scared. That's fine. Scared counts as a win. It doesn't go on the board, but it counts."`),
    { choice: [
      OPT(`"How many marshmallows is that?"`, [
        BR(`"Fourteen. It's a strategy too." He considers the bag. "Thandi says none after six. So I'm front-loading."`)]),
      OPT(`"Want me to find you somebody to challenge?"`, [
        BR(`"I don't need FINDING people." Up on his toes at once. "I can find people. I'm waiting for them to find ME. That's different. That's strategy."`),
        N("Then, smaller and very quick: \"Don't tell anyone I've been waiting.\""),
        AFF("branden", -1, "Tried to find me an opponent")]),
      OPT(`"I'll play you. Friendly, though."`, [
        BR(`"FRIENDLY." As if you had offered him decaf. Then, already shuffling: "Okay. Okay okay. Friendlies are practice. Practice is how you get scary."`),
        N("He beats you on turn five, explains how at tremendous speed, and makes you play again so that he can do it on turn four."),
        AFF("branden", 1, "Played me a friendly"),
        NOTE("branden", "Spent the first ranked afternoon in the Student Lounge waiting for somebody to challenge him. Nobody did; he calls that scared.")])
    ] }
  ],
  again: [BR(`"Fifteen marshmallows. Still no challengers. Still scared."`)]
});
TALK("branden", "day2@spectral_lobby", {
  main: [
    N("On the steps outside the Spectral Tower, Branden sits on the very top step with a stopwatch in both hands, watching the minutes go as if he could stop them by staring."),
    BR(`"Indoors at seven. Thandi's rule." He doesn't look up. "But the clock tower's two minutes FAST. Magnus said. So when it says seven, it isn't seven. It's two to."`),
    BR(`"I'm going to tell Thandi. She's going to say no." A pause. "I'm going to tell her anyway. Then I'll have TOLD her."`),
    { choice: [
      OPT(`"Rules are rules, Branden. Seven is seven."`, [
        BR(`"I KNOW seven is seven." Very fast. "That's not the POINT. The point is the clock's wrong and nobody FIXES it."`),
        N("He goes back to glaring at the stopwatch, a little smaller than before."),
        AFF("branden", -1, "Took the clock's side")]),
      OPT(`"Then use the two minutes well. What's the plan?"`, [
        BR(`"ONE more pebble." Instantly. "A really good one. A record one. With a WITNESS."`),
        N("You witness. It bounces three times and goes off the side of the steps. He declares it a record anyway, for distance."),
        AFF("branden", 1, "Helped me spend my two minutes")]),
      OPT(`"How was the first ranked day?"`, [
        BR(`"Nobody challenged me ALL DAY." Hugely offended. "So tomorrow I'm challenging everybody in range. In alphabetical order. Starting with A, so it's fair."`)])
    ] }
  ],
  again: [BR(`"One minute fifty-eight." He means until seven. "By the CORRECT time."`)]
});

TALK("branden", "classes", {
  main: [
    BR(`"Classes are just sitting still with extra steps." He is sitting on the back of a bench, which is a compromise. "I timed Professor Ashdown. Forty-one minutes without blinking. She gave me a detention for timing. I said that's not a rule. She said it is now."`),
    LEARN("branden_dislike_6", "branden_x_detention", "branden_like_2"),
    BR(`"Practicum was good, though. I burned a third-year's whole board on turn five. He said 'oh no' like a grandad."`),
    { choice: [
      OPT(`"Maybe you're just a bit much, indoors."`, [
        BR(`"Don't write that down." Small and very quick; then, at full volume, to the sky: "Practicum's OUTDOORS in spirit."`),
        AFF("branden", -1, "Said I'm too much indoors")]),
      OPT(`"Turn five? Show me."`, [
        N("He shows you, with two salt shakers and a pencil, at tremendous speed. It is genuinely clever."),
        BR(`"See? SEE? Nobody ever asks to see."`),
        AFF("branden", 2, "Asked to see the play")]),
      OPT(`"Professor Ashdown has a rule for everything."`, [
        BR(`"So I'm making up my own back. Rule one: no detentions on Fridays." Proudly. "That's a rule. It's MY rule."`), LEARN("branden_habit")])
    ] }
  ],
  again: [BR(`"Detention's in the library. I'm allowed to bring a deck. Technically that's not a detention, it's a holiday."`)]
});

TALK("branden", "club_fair", {
  main: [
    IF((s) => s.day === 3 && s.minutes >= 870 && s.minutes < 1020, N("At the Outdoor Club's stall Branden has climbed onto an upturned crate to be level with the map of the island, and is jabbing at the volcano.")),
    BR(`"Do they go UP it? The caldera? Can you toast a marshmallow on it?" To the stall, to you, to the world. "Nobody will SAY."`),
    LEARN("branden_3"),
    IF(F("branden_marshmallow_pact"), BR(`"And you promised. The marshmallow thing, on the ferry. I've got it written down. Well, remembered, which is better."`)),
    { choice: [
      OPT(`"Sign up and find out."`, [
        BR(`"I signed up THREE times." He shows you: SUNFLOWER, B. at the top, the middle and the bottom of the sheet. "So they can't lose me."`),
        LEARN("branden_x_outdoor_club"),
        AFF("branden", 1, "Told me to find out")]),
      OPT(`"You'd need a grown-up with you."`, [
        BR(`"Everybody's grown-up. That's the whole island." His face falls all at once; then, quickly: "You're ancient. You'd count."`),
        NOTE("branden", "Wants somebody to find things out with him: can you toast a marshmallow on the volcano?"), LEARN("branden_like_6"),
        AFF("branden", -1, "Said I'd need a grown-up")])
    ] }
  ],
  again: [BR(`"The volcano's only asleep. That's what the man said. ASLEEP. Like Dmitri."`)]
});

TALK("branden", "bonfire", {
  main: [
    { when: (s) => s.day !== 5, jump: "after" },
    IF((s) => s.minutes >= 1140 && s.minutes < 1230, N("At the bonfire Branden has a stick in each hand and a marshmallow on each stick, and holds both in the flames with the concentration of somebody defusing something.")),
    BR(`"Mama Odalys said three. I've had three. These are a DIFFERENT three." He blows one out. It is black right through. "Perfect. That's the best kind."`),
    LEARN("branden_like_4"),
    BR(`"Thandi's coming for me at half past eight. She's got the book." Wistfully. "The duels start at quarter past. That's NOT FAIR. That's fifteen minutes of duels."`),
    { choice: [
      OPT(`"Fifteen minutes is enough for one game."`, [
        BR(`"…Firelight duels don't count." He thinks. "Unless I WIN. Then they count a bit."`),
        AFF("branden", 1, "Found me a game")]),
      OPT(`"Not now, Branden. Later."`, [
        BR(`"That's what EVERYBODY says." He stomps off three whole steps, then comes back, because the fire is here. "Later's after half past eight. Later doesn't EXIST."`),
        AFF("branden", -1, "Said 'not now'")], { when: (s) => s.day === 5 && s.minutes < 1230 }),
      OPT(`"Save me a marshmallow."`, [
        N("He hands you the black one, with ceremony."),
        BR(`"That's the champion's one. Don't tell anybody I gave it to you."`),
        AFF("branden", 1, "Accepted the champion's marshmallow")])
    ] },
    { jump: "done" },
    { label: "after" },
    BR(`"I had SEVEN marshmallows last night and Thandi only counted three." Enormously pleased. "The other four were technically a different bonfire."`),
    LEARN("branden_like_4"),
    { label: "done" }
  ],
  again: [BR(`"My fingers smell of fire. It's the best smell. Georgie says it smells like her deck."`)]
});

TALK("branden", "town", {
  main: [
    { when: (s) => s.day !== 6, jump: "sun" },
    IF((s) => s.minutes >= 600 && s.minutes < 930, N("In Coin-Op Cove, Branden stands on the footrest of a fighting-game cabinet to reach the buttons, against a fisherman roughly six times his age.")),
    BR(`"Thandi signed me out till five. I'm with Jessica. Jessica's in the dress shop, and Georgie's in the café, and I'm in the café too, technically. The café is in this town."`),
    BR(`"I bought sleeves with FLAMES on. Real flames. Well, drawings. But angry ones."`),
    LEARN("branden_like_1"),
    { choice: [
      OPT(`"You're being a bit annoying, Branden."`, [
        BR(`"I'm not ANNOYING. I'm ENTHUSIASTIC." A pause. "Thandi says." Quieter: "…She says it's different."`),
        LEARN("branden_dislike_2"),
        AFF("branden", -1, "Called me annoying")]),
      OPT(`"What's the best prank you've ever pulled?"`, [
        BR(`"Every shoe in my school gym. On the roof. Everybody went home in socks together." Fondly. "Nobody was cross for a whole hour. Then they were VERY cross."`),
        NOTE("branden", "Once put every shoe in his school gym on the roof, 'because then everybody went home in socks together'."), LEARN("branden_2")]),
      OPT(`"Has Jessica come out of the dress shop yet?"`, [
        BR(`"NO." With enormous feeling. "She said twenty minutes. That was AGES ago. Georgie's on her second hot chocolate. I'm on my third fisherman."`),
        BR(`"If you see her, tell her I'm in the café. Technically."`)]),
      OPT("Take the second controller.", [
        N("You take the other side. He beats the fisherman, then you, then the fisherman again, and narrates all of it."),
        BR(`"Again! Best of THIRTEEN! I've decided it's best of thirteen!"`),
        LEARN("branden_habit"),
        AFF("branden", 1, "Played along")])
    ] },
    { jump: "done" },
    { label: "sun" },
    BR(`"Yesterday I beat a fisherman seven times and he gave me a cockle. It's in my pocket." Deeply satisfied. "It's starting to smell."`),
    BR(`"Beach Day this afternoon. I'm building a VOLCANO. A big one. With lava." He considers. "Sea water lava. It's allowed."`),
    { label: "done" }
  ],
  again: [BR(`"The fisherman says I'm a menace. That's a compliment at the harbor. I asked."`)]
});

TALK("branden", "beach", {
  main: [
    IF((s) => s.day === 7 && s.minutes >= 840 && s.minutes < 1050, N("Branden is building a volcano out of wet sand at the waterline: a very large one, with a moat, a crater and a ditch for the lava that the sea keeps filling in.")),
    BR(`"Georgie's over THERE beating a FOURTH-YEAR." He does not look. He is very carefully not looking. "She said sorry to him. To a FOURTH-YEAR. And he LAUGHED."`),
    LEARN("branden_dislike_4"),
    { choice: [
      OPT("Help him dig the lava ditch.", [
        N("You dig. The sea fills it. You dig again. On the third try the ditch holds, just, and he leaps up with both fists in the air."),
        BR(`"ERUPTION!" Then, a little shy: "You stayed. Most people say 'that's nice' and go."`),
        AFF("branden", 2, "Stayed and dug"),
        NOTE("branden", "Builds sand volcanoes, and loves it when somebody stays to find things out with him."), LEARN("branden_like_6"),
        { choice: [
        OPT("\"Again? Bigger this time?\"", [BR("\"BIGGER.\" He is already digging.")]),
        OPT("\"Want to sit in the shade for a bit? Catch your breath?\"", [BR("\"Sit?\" As if you had suggested a nap. \"The tide doesn't sit.\""), AFF("branden", -1, "Suggested he sit still for a bit"), LEARN("branden_dislike_6")])] }]),
      OPT(`"Play her again. One day it'll count."`, [
        BR(`"Next year they ALL count." Small and quick. "Every single one." Then, louder: "Which is GOOD. Because then I'll win one that counts."`), LEARN("branden_5"),
        { choice: [
        OPT("\"Even if it's a lucky one, a win's a win.\"", [BR("\"It won't be LUCK.\" Very red, very quick. \"It'll be ME.\""), AFF("branden", -1, "Said his win might be luck"), LEARN("branden_dislike_1")]),
        OPT("\"I'll be there to watch.\"", [BR("\"In the FRONT.\" He points the spade at you. \"Not at the back being polite.\"")])] }]),
      OPT(`"Bit small for the volleyball, aren't you?"`, [
        BR(`"I'm not SMALL. I'm EARLY." He digs harder. "Anyway, volleyball's for people who can't dig."`),
        AFF("branden", -1, "Said I'm too small")])
    ] }
  ],
  again: [BR(`"The sea ate the volcano. That's allowed. Volcanoes and seas are natural enemies. It's a rule."`)]
});

TALK("branden", "week2", {
  main: [
    BR(`"EIGHTY-NINE!" From the far side of the Quad, and then at your elbow. "I passed THIRTY ancient people! THIRTY! On the PRINTED sheet!"`),
    LEARN("branden_x_week1"),
    BR(`"She's sixty-four." The volume drops by half. "She's still twenty-five in front. I did the sum. It's not even a hard sum."`),
    { choice: [
      OPT(`"Twenty-five is one good month."`, [
        BR(`"…One good month." He tries it out like a new rule. "That's a good number. I'm writing it on my hand."`),
        AFF("branden", 1, "Gave me a number")]),
      OPT(`"Georgie probably just got lucky."`, [
        BR(`"It's NOT luck." Fiercely, at once. "Don't say that about her. She's GOOD. That's the whole PROBLEM." He kicks the gravel. "Only I'm allowed to say she's annoying."`),
        AFF("branden", -1, "Said Georgie got lucky")], { when: MET_("georgie") }),
      OPT(`"Do you even like her?"`, [
        BR(`"She's my NEMESIS." A pause. "…That's not the point, Rowan." He kicks at the gravel. "She lent me a sleeve. A dragon one. I'm keeping it so she has to ask for it back."`), LEARN("branden_x_dragon_sleeve")])
    ] }
  ],
  again: [BR(`"Eighty-nine! Still eighty-nine! Tomorrow eighty-eight!"`)]
});

TODPASS("branden", [
  BR(`"Baylee played me cards till half past nine and then walked me up the hill. He walks REALLY slowly. On PURPOSE." Indignant. "I won FOUR. He says two. He counts slowly too."`),
  LEARN("baylee_x_walked_branden"),
  BR(`"I wasn't even allowed at the fire." Small, quick. "It's because I'm small. It's ALWAYS because I'm small."`), LEARN("branden_dislike_5")
]);

// ══════════════════════ ZEYNEP ══════════════════════
SMALL.zeynep = [
  SM(D2_, ZE(`"Reminder: a game is not ranked until it is signed and stamped. The domes at midday, the Arena in the afternoon, the Terraces in the evening." A pause. "That is not a joke. People think it is a joke."`)),
  SM(EVN_, ZE((s) => { const e = EVNEXT(s); return `"For the record: ` + e.txt + `, ` + e.when + `. ` + CAP(e.det) + `."`; })),
  SM(D2_, ZE((s) => { const r = RANK(s); return `"Your line is ` + r + `. You may challenge from ` + Math.max(1, r - 20) + ` to ` + Math.min(144, r + 20) + `." She does not look it up. "Below is safer. Above is faster. Both are allowed."`; })),
  SM(D2_, ZE(`"The scorer's table in the Arena is mine while the team trains. You may watch from the stands." A beat. "You may not sit at my table."`)),
  SM((s) => s.minutes < 600, ZE(`"Coffee first, then the ledger. In that order." She does not look up. "Please do not ask me a rules question before nine."`)),
  SM((s) => s.day >= 8, ZE(`"The board runs every morning at a quarter to eight. The printed sheet only on Mondays." She taps the ledger. "The sheet is a photograph. The board is the weather."`))
];
TALK("zeynep", "evening1", {
  main: [
    N("On the Duel Terraces the lamps have come on in a long, uneven row. Zeynep sits on the top step with the black ledger open across her knees and her glasses on, which means she is writing."),
    ZE(`"Vance. Thirty-eight lines today, every one checked three times. That is one hundred and fourteen checks." She turns a page. "I am on one hundred and twelve."`),
    LEARN("zeynep_1", "zeynep_3"),
    ZE((s) => `"Your line: ` + PL(s).rec + `, provisional ` + RANK(s) + `. Fourteen-year-old at the top, a hundred and seven. A boy from the Commons who signed on the wrong line twice." A pause before anything she is unsure of. "Not you. For the record."`),
    { choice: [
      OPT("Turn the ledger round to check your line yourself.", [
        N("You turn the ledger toward you. Her hand comes down flat on the page before it has gone a quarter turn."),
        ZE(`"No." A pause. "Ask. Then I say no more politely."`),
        LEARN("zeynep_dislike_6"),
        AFF("zeynep", -2, "Opened the ledger without asking")]),
      OPT(`"Did you check mine?"`, [
        ZE(`"Four times." A pause. "For the record, that is not a compliment. It was a long day."`),
        AFF("zeynep", 1, "Asked about the ledger, not the rank"),
        NOTE("zeynep", "Entered your placement line in the ledger herself, and checked it four times."), LEARN("zeynep_10", "zeynep_habit")]),
      OPT(`"Need a hand?"`, [
        ZE(`"No." Immediately. Then, because it was too quick: "Thank you. Nobody touches the ledger. Not because of you. Because of the ledger."`), LEARN("zeynep_dislike_6")]),
      OPT(`"What happens tomorrow?"`, [
        ZE(`"At a quarter to eight the board runs through all one hundred and forty-four names. Then ranked play opens." She counts it off on the ledger's brass corner. "You may challenge anyone within twenty places. Win, and you trade places."`),
        ZE(`"It is not real until it is signed at my table and stamped. Winner signs first, loser below. The domes at midday, the Arena in the afternoon, here in the evening." A beat. "People will try to tell me about games they did not get stamped. I will not listen."`),
        NOTE("zeynep", "Ranked results only count once signed at her table and stamped: winner first, loser below.")])
    ] },
    ZE(`"Go to bed, Vance. I am going to finish my checks, and then I run."`)
  ],
  again: [ZE(`"One hundred and fourteen. Done." She takes off her glasses. "Now I run."`)]
});

// Hat Rowan am Vorabend schon gehört, wer wo unterschreibt (evening1, Option „What happens tomorrow?“, Notiz)? Sonst erklärt sie es an Tag 2
const NOT_SIGNED = (s) => !NOTEHAS("zeynep", /winner first, loser below/)(s);
TALK("zeynep", "day2", {
  main: [
    IF((s) => s.day === 2 && s.minutes >= 450 && s.minutes < 540, N("Zeynep stands under the board with the ledger flat against her side and the stamp on its reel, watching the flaps settle as if they might yet try something.")),
    ZE(`"Seven forty-five, all one hundred and forty-four. No flap stuck. I was ready for one to stick." She sounds faintly disappointed.`),
    IF(NOT_SIGNED, ZE(`"From today it counts. Ranked games are signed at my table: the domes at midday, the Arena in the afternoon, the Terraces in the evening. Winner signs first."`)),
    IF((s) => !NOT_SIGNED(s), ZE(`"From today it counts. You know where to find me: the domes at midday, the Arena in the afternoon, the Terraces in the evening." A pause. "You also know who signs first. I mention it anyway. Somebody will forget by noon."`)),
    IF(NOT_SIGNED, NOTE("zeynep", "Every ranked result is signed at her table: the domes at midday, the Arena in the afternoon, the Terraces in the evening.")),
    LEARN("zeynep_1"),
    { choice: [
      OPT(`"Which line does the loser sign?"`, [
        ZE(`"The other one." Deadpan; it is, you realize, a joke. "Below. People always try the top. It is not a metaphor. It is a ledger."`),
        AFF("zeynep", 1, "Asked precisely")], { when: NOT_SIGNED }),
      OPT(`"Can't you just stamp it without the signatures?"`, [
        ZE(`"No." She waits. "'Can't you just' is the most expensive sentence on this island. Please do not say it to me before nine."`),
        LEARN("zeynep_dislike_1"),
        AFF("zeynep", -1, "Said 'can't you just'")])
    ] }
  ],
  again: [ZE(`"Result, please." A beat. "Oh. You are not reporting one. Then: good morning."`)]
});

// Ortsfassungen: die Grundfassung oben spielt am Board auf dem Quad
STORY.talkHome.zeynep_day2 = ["quad"];
TALK("zeynep", "day2@harbor", {
  main: [
    N("On the harbor wall, early, Zeynep sits beside three old fishermen and their tavla board with a small cup of black coffee in both hands, the ledger shut on her knees and the stamp in her pocket."),
    ZE(`"Vance. Coffee." She lifts the cup an inch, as if that were a full answer. "At a quarter past seven I walk up to the board. Until then I am not the registrar. I am a person watching dice."`),
    ZE(`"The one in the blue cap has lost four games this morning and blamed the dice every time." A small, exact nod at him. "The dice are luck. What he does afterward is his own fault. I have told him. He says the same about me."`),
    { choice: [
      OPT(`"Quick question about challenges, while I've got you —"`, [
        ZE(`"No." Not unkind; immediate. She holds the coffee cup up between you like a small dark sign. "After nine. Write it down. I will answer it properly then, which is better for both of us."`),
        AFF("zeynep", -1, "Asked a rules question before nine")]),
      OPT(`"Do you play?"`, [
        ZE(`"When they let me." A pause. "They let me when they want to lose quickly and go home."`)]),
      OPT("Sit on the wall and watch the dice with her, without a word about the board.", [
        N("You sit. The dice rattle in the cup, then on the board. Nobody mentions anything that is going to happen at a quarter to eight."),
        ZE(`"Good." Very quietly, to the coffee. "Everybody who finds me today will ask me about the board. You did not. I will remember that you did not."`),
        AFF("zeynep", 1, "Did not ask about the board"),
        NOTE("zeynep", "Drinks her coffee on the harbor wall beside the tavla players before the board, and is not the registrar until a quarter past seven.")])
    ] }
  ],
  again: [ZE(`"Blue cap has lost five." A pause. "The dice remain innocent."`)]
});
TALK("zeynep", "day2@duel_terraces", {
  main: [
    N("At the foot of the terrace steps, under the first lamps, Zeynep sits at a folding table with the black ledger, the stamp and a queue of three, all of them holding result slips."),
    ZE(`"Vance. The domes at midday, the Arena in the afternoon, here in the evening. Today I have been all three places." She stamps a slip, perfectly straight. "My feet have opinions. The ledger does not."`),
    ZE(`"Somebody has already tried to sign on the top line after losing." A pause before anything she is unsure of. "I think he believed it would be lucky. It is not lucky. It is wrong."`),
    { choice: [
      OPT("Wait at the back of the queue until she is free, without interrupting.", [
        N("You stand at the back of the queue with nothing to stamp. She works through the slips in front of you, and then looks up at you, last."),
        ZE(`"You waited." A pause. "You do not have a result. You waited anyway." The smallest nod. "That is correct behavior at a queue. It is rare."`),
        AFF("zeynep", 1, "Waited in my queue properly"),
        NOTE("zeynep", "Notices who waits their turn in her queue, even with nothing to stamp.")]),
      OPT(`"Want me to keep the queue in order for you?"`, [
        ZE(`"No." Immediately. Then, because it was too quick: "Thank you. The queue keeps itself. If somebody keeps it for me, people start talking to me through him."`),
        AFF("zeynep", -1, "Offered to manage my queue")]),
      OPT(`"How many results today, all together?"`, [
        ZE(`"Thirty-eight so far. Two on the wrong line, one of them twice." A beat. "I will not say who. Discretion is most of it."`)])
    ] }
  ],
  again: [ZE(`"Result, please." She looks up. "Ah. Still none. Then: good evening."`)]
});
TALK("zeynep", "day2@great_arena", {
  main: [
    N("At the scorer's table on the floor of the Great Arena, Zeynep keeps the practice sheet clipped into the same black ledger as the ladder, writing in the same very straight hand while the Battle Team plays around her."),
    ZE(`"Vance. Stay on that side of the table." She does not look up. "Ranked results may be signed here until six. The team's games do not count. I write them down anyway. Somebody will read them."`),
    ZE(`"The captain's chair is empty. People come in, look at the chair, and then look at me, as if I had misplaced her." A pause. "She is not in the ledger today. That is all I know, and all I say."`),
    { choice: [
      OPT(`"Mind if I sit at your table? Best view in the house."`, [
        ZE(`"Yes." A pause. "I mind. You may watch from the stands." Not unkind; immovable. "Nobody sits at my table. Not because of you. Because of the table."`),
        AFF("zeynep", -1, "Wanted to sit at my table")]),
      OPT(`"Do you ever get to watch the games, or only write them down?"`, [
        ZE(`"Writing is watching. Slower." She turns a page. "Willas has lost two today by playing faster after a mistake. I have not told him. It is not my job." A pause. "You may tell him. It would be better from somebody who is not the ledger."`),
        AFF("zeynep", 1, "Asked whether I watch"),
        NOTE("zeynep", "Keeps the Battle Team's practice sheet in the ladder ledger, and sees more of the games than she says.")]),
      OPT(`"Who reads the practice sheets?"`, [
        ZE(`"Somebody who asks for them on Fridays." Her mouth shuts on the rest. "That is already more than I usually say."`)])
    ] }
  ],
  again: [ZE(`"Practice, game nine. Kenji." She writes it down. "Of course."`)]
});

TALK("zeynep", "classes", {
  main: [
    ZE(`"First week of classes. The domes are full of first-years trying the ladder before lunch." She looks tired in a very exact way. "Fifty-seven results yesterday. Two people signed on the wrong line. One of them twice."`),
    ZE(`"Ms. Kirishima returns my rulings unmarked. That is the highest mark she gives." A pause. "I am telling you because nobody else asked what she gives."`),
    LEARN("zeynep_x_unmarked_rulings"),
    ZE(`"Afternoons I am at the scorer's table in the Arena. Ranked results can be signed there until six. Evenings, the Terraces."`),
    { choice: [
      OPT(`"How does a ruling come back unmarked?"`, [
        ZE(`"You answer the question that was asked, then the one that should have been." She seems to like being asked how rather than whether. "Then you stop. Stopping is most of it."`),
        AFF("zeynep", 1, "Asked how a ruling works"),
        NOTE("zeynep", "Answers the rules question asked, then the one that should have been, and then stops."), LEARN("zeynep_like_3")]),
      OPT(`"Can I sign a result in the Arena without disturbing practice?"`, [
        ZE(`"Walk along the bottom of the stands, not across the floor. Coach Delgado shouts at people who cross the floor." A pause before anything she is unsure of. "She shouts at people who walk along the stands, too. But less."`),
        AFF("zeynep", 1, "Asked precisely")]),
      OPT(`"Unmarked? I'd just guess and move on."`, [
        ZE(`"Then you would be wrong half the time, in ink." She does not look up. "A guess is not a ruling. It is a coin with a face on it."`),
        AFF("zeynep", -1, "Would rather guess")]),
      OPT(`"Who signed twice on the wrong line?"`, [
        ZE(`"Discretion is also most of it." Her mouth shuts on a remark.`)])
    ] }
  ],
  again: [ZE(`"Forty-four today. Nobody on the wrong line. I am suspicious."`)]
});

TALK("zeynep", "club_fair", {
  main: [
    IF((s) => s.day === 3 && s.minutes >= 870 && s.minutes < 1020, N("Beside the Judge Circle's stall, not quite part of it, Zeynep stands with the ledger under her arm, answering rules questions for anybody who stops, one at a time, in order.")),
    ZE(`"I am not a club. I am a table." She nods at the stall. "The Circle meets on Mondays at seven. I go when the ledger lets me. It rarely lets me."`),
    IF(MET_("anni"), ZE(`"Your floor monitor from the Tower signed first. In red ink." A pause. "Red is for corrections. Somebody should explain the difference to her. I may."`)),
    Object.assign(LEARN("anni_x_judge_circle", "anni_2"), { when: MET_("anni") }),
    { choice: [
      OPT(`"Best rules answers on the Quad, everybody! Right here!"`, [
        N("Three people in the little line turn to look. Zeynep goes formal at once and looks at the ledger."),
        ZE(`"Thank you." To the page. "Please do not do that again with people waiting."`),
        AFF("zeynep", -1, "Complimented me in front of the queue")], { when: (s) => s.day === 3 && s.minutes >= 870 && s.minutes < 1020 }),
      OPT(`"Can I ask you a rules question?"`, [
        ZE(`"Ask it precisely." You try. She listens all the way to the end, which almost nobody does. "Yes. It resolves." A beat. "You don't have to like it. I don't like it either."`),
        LEARN("zeynep_like_1"),
        AFF("zeynep", 1, "Asked a real question")]),
      OPT(`"Do you ever do anything for fun?"`, [
        ZE(`"Tavla. Running. Coffee." She counts them on the ledger's brass corner. "In that order. On Saturdays, at the harbor. Loudly."`),
        NOTE("zeynep", "Plays tavla with the net-menders at the harbor on Saturdays, loudly, for fish."), LEARN("zeynep_4", "zeynep_like_4")]),
      OPT(`"Where's the Battle Team's stall?"`, [
        ZE(`"There is none. People have asked me nineteen times." She does not sound surprised by any of them. "They are in the Arena, practicing. That is why there is no stall."`),
        ZE(`"Watching is free. Asking the coach for a place is not advised."`)])
    ] }
  ],
  again: [ZE(`"Next, please." Then, seeing it is you: "Ah. You are not next. You are Vance."`)]
});

TALK("zeynep", "bonfire", {
  main: [
    IF((s) => s.day === 5, ZE(`"Firelight duels do not count. I was asked seven times tonight to come down to the Commons and stamp them. I said no seven times." A pause. "It is not personal. It is firelight."`)),
    IF((s) => s.day !== 5, ZE(`"The firelight duels at the Commons last night: forty-one games, I am told, and no results. A very peaceful night for the ledger."`)),
    { choice: [
      OPT(`"You could come and watch. Not stamp."`, [
        ZE(`"Watch." She tries the word, a little doubtfully. "…I would want to stamp them. That is the problem with watching."`),
        AFF("zeynep", 1, "Invited me without the ledger"),
        { choice: [
        OPT("\"Can't you just switch off for one evening?\"", [ZE("\"'Just.'\" She writes nothing down, which is somehow worse. \"That is the word people use for the parts they have not done.\""), AFF("zeynep", -1, "Asked if she could just switch off"), LEARN("zeynep_dislike_1")]),
        OPT("\"Bring the stamp. Just keep it in your pocket.\"", [ZE("\"A stamp in the pocket.\" She considers it. \"Like carrying an umbrella so that it will not rain.\""), { choice: [
        OPT("\"Willas runs the grill. You could judge the sausages.\"", [ZE("\"Undercooked, overcooked, or within tolerance.\" Almost a smile. \"I would need a thermometer.\""), { choice: [
        OPT("Turn the ledger round to see what she's noting down.", [N("She turns it back, gently and completely, before you have read a line."), ZE("\"Ask first. It is the only rule I am allowed to make myself.\""), AFF("zeynep", -1, "Turned her ledger round without asking"), LEARN("zeynep_dislike_6")]),
        OPT("\"I'll find you a thermometer.\"", [ZE("\"Then I will find a Friday.\" She writes it in the margin, in pencil.")])] }]),
        OPT("\"Go on, guess how many games we'll get through next week.\"", [ZE("\"I do not guess.\" Not unkind; simply true. \"I count. Afterwards.\""), AFF("zeynep", -1, "Asked her to guess"), LEARN("zeynep_dislike_3")])] }])] }]),
      OPT("Leave her to the ledger.", [N("She has already turned the page.")])
    ] }
  ],
  again: [ZE(`"No results. It's wonderful. Don't tell anyone."`)]
});

TALK("zeynep", "town", {
  main: [
    { when: (s) => !(s.day === 6 && s.minutes >= 750 && s.minutes < 1020), jump: "after" },
    N("On an upturned crate at the harbor, Zeynep slams a stone down onto a tavla board opposite an old net-mender and shouts something at him in her own language that makes the whole quay laugh."),
    ZE(`"Vance!" Loud, quick, a different person entirely. "This man has cheated four times since noon, openly, and I respect him enormously. We play for fish."`),
    LEARN("zeynep_4", "zeynep_like_6"),
    ZE(`"Sit. Watch the dice. The dice are luck. What you do after is your own fault."`),
    { choice: [
      OPT(`"Teach me."`, [
        N("She teaches you, fast and loud and with her hands, and the net-mender corrects her twice and is wrong both times."),
        ZE(`"You learn quickly. Do not tell him. He will want to play you for fish."`),
        AFF("zeynep", 2, "Wanted to learn tavla")]),
      OPT(`"Can they hurry up and roll? I want to see a proper game."`, [
        ZE(`"The dice do not hurry." Without looking round. "Neither do the men. Neither do I. Sit, or walk, but do not hurry them."`),
        AFF("zeynep", -1, "Hurried the dice")]),
      OPT(`"Who's winning?"`, [
        ZE(`"He is. He is also cheating." With enormous satisfaction. "That is how I know it is a good game."`)])
    ] },
    { jump: "done" },
    { label: "after" },
    ZE(`"No results on a Saturday afternoon. Saturday I play tavla at the harbor, for fish." A rare, small smile. "This week I won two. One was very small. It still counts. I wrote it down."`),
    LEARN("zeynep_4"),
    { label: "done" }
  ],
  again: [ZE(`"Two fish. The small one is in the ledger, in pencil. It is not a ranked fish."`)]
});

TALK("zeynep", "beach", {
  main: [
    ZE(`"Sunday. No ranked results." She has the ledger anyway. "The ledger rests. I check last week's pages. It is nearly the same as resting."`),
    LEARN("zeynep_3"),
    ZE(`"I hear the cove has volleyball, and that the fourteen-year-old is beating the volleyball team at cards in between." The faintest approval. "Nothing at a towel table goes in the ledger. I asked."`),
    { choice: [
      OPT(`"You asked?"`, [
        ZE(`"Somebody had to." Gravely. "Now it is settled. For the record."`),
        AFF("zeynep", 1, "Laughed at the right thing"),
        { choice: [
        OPT("\"Between us, some of the table's rulings are a bit harsh, aren't they?\"", [ZE("\"Then argue with the rule.\" Gravely. \"The table only reads it out.\""), AFF("zeynep", -1, "Grumbled about the table instead of the rule"), LEARN("zeynep_dislike_4")]),
        OPT("\"For the record, then: well done.\"", [ZE("\"Noted.\" The stamp hovers; she seems to think about it, and puts it down without using it."), { choice: [
        OPT("\"I'll let you get back to it.\"", [N("She nods. The pen goes back to the margin.")]),
        OPT("\"What would it have stamped?\"", [ZE("\"'Seen.'\" She turns the stamp so you can read the rubber. \"It is the only one I am allowed to use on a Sunday.\"")]),
        OPT("\"Honestly, you're the best judge on the island. Everyone says so.\"", [N("Two students waiting with scoresheets look up."), ZE("\"Please.\" Very quietly. \"There are people behind you, and now they have heard it.\""), AFF("zeynep", -1, "Praised her in front of the queue"), LEARN("zeynep_dislike_5")])] }])] }]),
      OPT("Leave her to her pages.", [N("\"Page forty,\" she says, to nobody, and turns it.")])
    ] }
  ],
  again: [ZE(`"Page forty. Still correct."`)]
});

TALK("zeynep", "week2", {
  main: [
    IF((s) => s.minutes >= 450 && s.minutes < 525 && ((s.day - 1) % 7) === 0, N("Zeynep is pinning the printed sheet to the frame of the board, one pin per corner, and handing out copies to the first-years in the order they reach her.")),
    ZE(`"The weekly sheet. Every line from the ledger, printed." She hands you a copy. "I proofread it for an hour. I found nothing. I did not enjoy finding nothing; I enjoyed looking."`),
    N("Your line is on page three. She does not say where on page three. You suspect she knows exactly."),
    { choice: [
      OPT(`"Your handwriting's nicer on my line in the ledger."`, [
        ZE(`"It is the same handwriting." Too fast. She looks at the ledger. "…I had a good pen that day. For the record."`),
        AFF("zeynep", 1, "Noticed the handwriting"),
        NOTE("zeynep", "Your line in the ledger is in her best handwriting. She says she had a good pen that day."), LEARN("zeynep_10")]),
      OPT(`"Who climbed the most?"`, [
        ZE(`"The fourteen-year-old. A hundred and seven to sixty-four, and every result signed 'G. Santa' in very small capitals." A pause. "The ten-year-old jumped twenty-two. He signs in capitals that are not small at all."`),
        ZE(`"And a boy from the Tower with a tablet has never once signed on the wrong line." The faintest approval. "For the record."`)]),
      OPT(`"An hour to find nothing? Couldn't you just skim it?"`, [
        ZE(`"'Couldn't you just.'" She folds her own copy, very exactly. "A cousin of the other one. I do not like it either. An hour of finding nothing is the hour that makes nothing true."`),
        LEARN("zeynep_dislike_1"),
        AFF("zeynep", -1, "Said 'couldn't you just'")]),
      OPT(`"Thanks. See you at the table."`, [
        ZE(`"Winner signs first." The smallest nod. "Try to be the one."`)])
    ] }
  ],
  again: [ZE(`"Page three. Unchanged since seven forty-five. I checked."`)]
});


// ══════════════════════ WILLAS ══════════════════════
SMALL.willas = [
  // Rowan schon im Team (team_pick): er sitzt bei den Tryouts auf der anderen Seite des Tisches
  SM((s) => TRYON(s) && TP_(s), WI((s) => `"Open tryouts, ` + TRYWHEN(s) + `. One reserve seat, and you'll be on our side of the table." He rubs the back of his neck. "Be decent to them. Half of them'll be sick in the corridor first. I was."`),
    WI(`"And if somebody in that queue looks at your pin like it's stolen, let 'em. They did it to me for a year." A wince. "That was meant to be cheering."`),
    LEARN("lilia_x_tryouts_exception")),
  SM((s) => TRYON(s) && !TP_(s), WI((s) => `"Heard? Open tryouts, ` + TRYWHEN(s) + `, Great Arena. One reserve seat." He rubs the back of his neck. "Yeah, I know. 'No tryouts, she picks.' I've said it a hundred times myself. Normally it's true."`),
    WI(`"This year we couldn't agree on one name for the last seat. Argued for a week. So it goes to the table, and whoever's worthy gets it." A wince. "'Worthy' is Dom's word. I'd have said 'whoever's still standing'."`),
    LEARN("lilia_x_tryouts_exception"),
    NOTE("lilia", "Battle Team Open Tryouts, Day 33 (Friday), Great Arena: one reserve seat. An exception to invitation-only: the team could not agree on one name, so the table decides who is worthy.")),
  SM((s) => TRYON(s) && !TP_(s), WI((s) => SNAPDONE(s) ? `"Snapshot's done. Top eight off the team got their seeds; everybody else can still walk in and sign at two." He counts eight off on his fingers and runs out of hands. "Seeds don't play your cards for you."`
      : `"The ladder snapshot's the Wednesday before, six o'clock. Top eight who aren't on the team get seeded into the tryouts." He holds up eight fingers, checks them, and nods. "Everybody else can still walk in and sign at two on the day. Seeds don't play your cards for you."`),
    LEARN("lilia_x_tryouts_exception")),
  SM(PRE_, WI((s) => `"Practice: weekdays, three to six, Great Arena. ` + BTNEXT(s, true) + `." He jerks a thumb at the big doors. "Stands are open. Flash off, mouth shut. You'll learn more than in class."`)),
  SM(TP_, WI((s) => `"Three o'clock, weekdays. ` + BTNEXT(s, true) + `." He cracks his knuckles. "You're on the floor now, not in the stands. Captain notices who's early. She notices who isn't, louder."`)),
  SM(EVN_, WI((s) => { const e = EVNEXT(s); return `"Heard about ` + e.txt + `? ` + CAP(e.when) + `. ` + CAP(e.det) + `." A shrug. "I'll be there. Somebody always needs a thing carried."`; })),
  SM((s) => s.minutes >= 1020 && DOWI(s.day) !== 1, WI(`"Mulligan's open from six. First-years get ginger beer, and Josie pours it like it's whiskey, so nobody can tell." A beat. "That's a kindness. Don't ruin it."`)),
  SM(D2_, WI(`"Play up the window, not down it. You learn nothing beating people you can already beat." He looks pleased with himself. "That sounded wise. It's Dom's. Don't tell him."`)),
  SM(CAPTOUR, WI((s) => `"Captain's still away. Tournament first, then the league tour. Back ` + CAPBACK(s) + `, on the late launch." He looks out toward the water. "The island's quieter when she's off it. You'd not think one person could make that much quiet."`)),
  SM(CAPLAND, WI(`"Captain's on the mainland, playing the pros. Back Sunday night." He looks out toward the water. "The island's quieter when she's off it. You'd not think one person could make that much quiet."`)),
  SM(null, WI(`"Wind's got salt in it today." He sniffs, approving. "Good. Keeps the hands awake."`)),
  // 55f-saoirse-fan.js: Saoirse schwärmt beim Frühstück von Rowan; Willas grummelt, Entschuldigung hinterher
  SM((s) => !!s.flags.saoirse_fan && s.day > ((s.vars || {}).sfan_day || 99), WI(`"Flynn's been on about you at breakfast again. Your line. Every morning, your line." He glares at the sea, not at you. "I've heard more about your line than about my own birthday."`),
    WI(`"…Sorry." A beat, a good deal quieter. "Not your fault she's like that. Probably was a good line."`))
];
TALK("willas", "post_placement", {
  main: [
    N("At the main gate Willas Tann has a first-year's trunk on one shoulder and another under his arm, and is arguing with neither of them."),
    LEARN("willas_2"),
    IF(W(3), WI(`"Three and nothing? Don't get a big head, there's no room for one on the hill." Ninety seconds later, over his shoulder: "Sorry. That was good. That was really good."`)),
    Object.assign(LEARN("willas_3"), { when: W(3) }),
    IF(W(2), WI(`"Two and one. Fine. Middle of the pack, fat and happy." He winces. "That came out wrong. It's a good start. Most of us started worse."`)),
    Object.assign(LEARN("willas_3"), { when: W(2) }),
    IF(W(1), WI(`"One and two? Rubbish." The trunk goes down, and so does his voice. "Sorry. Sorry. That came out wrong. I went one and two, first year. Look at me now. I'm carrying luggage."`)),
    Object.assign(LEARN("willas_x_first_year", "willas_3"), { when: W(1) }),
    IF(W(0), WI(`"Nothing and three." He sets the trunk down very carefully. "Right. Listen. Nobody remembers placements by spring. I've checked. I asked everyone. Nobody."`)),
    TELL("willas", "rowan_x_placement_record"),
    WI(`"Heard the Tower kid went three and nothing. Fourteen." He shakes his head at the trunk. "When I was fourteen I couldn't shuffle without dropping half the deck in the soup."`),
    { choice: [
      OPT(`"Need a hand?"`, [
        WI(`"Do I look like I need a —" He stops. "Yeah. Go on. Take that end. Not that end, you absolute teaspoon."`),
        LEARN("willas_habit"),
        N("You carry it up the hill together. At the top he apologizes for the teaspoon."),
        AFF("willas", 1, "Grabbed the other end")]),
      OPT(`"Actually, you'd do better with that one on the other shoulder."`, [
        WI(`"Actually." The vowels go broad as a barn. "Say actually at me again and I'll put YOU on the other shoulder, you smug little —" He stops. Ninety seconds and a dozen steps later: "Sorry. You might be right. Don't say actually, though."`),
        LEARN("willas_dislike_2"),
        AFF("willas", -1, "Said 'actually'")]),
      OPT(`"Why do you carry everyone's trunks?"`, [
        WI(`"Punishment detail." Instantly. "From first year. It never ended. Very sad story." He is, quite obviously, lying.`),
        NOTE("willas", "Carries first-years' trunks on arrival day every year, and calls it a punishment detail."), LEARN("willas_2")]),
      OPT(`"Can first-years watch the Battle Team?"`, [
        WI(`"From tomorrow. Weekdays, three to six, the Great Arena." He shifts the trunk to the other shoulder. "Stands are open while we train. Sit where you like, keep your flash off, and don't shout advice at Coach. She'll make you run the stairs."`),
        WI(`"Half the first year comes the first week. By the third week it's six of you and a dog." A grin, then the wince. "That's not an insult. The dog's very loyal."`),
        NOTE("willas", "Battle Team practice: Great Arena, weekdays 3–6 PM, from Day 2. The stands are open while they train; anyone may watch.")])
    ] },
    WI(`"Supper's at six for you lot. Mama Odalys. Don't be late, and eat what she gives you, all of it. That's not advice. That's survival."`)
  ],
  again: [WI(`"Last one. Then tea. Then I'm a person again."`)]
});

TALK("willas", "evening1", {
  main: [
    N("Outside The Mulligan the harbor smells of fried fish and rope. Willas sits on an upturned crate by the door with a mug of tea the size of a flowerpot, and his jacket tied round his waist."),
    WI(`"First night. You should be asleep, you absolute —" He stops. "Sorry. You should be asleep. Big day tomorrow. The board."`),
    WI(`"The Mulligan's not open to first-years till Wednesday. Josie lets me sit out here. If anyone asks, I'm on tea. I'm always on tea in season." He taps the mug. "Coach knows. The captain knows. The captain knows everything about two days before it happens."`),
    { choice: [
      // Weiß Rowan schon, wer die Kapitänin ist (Saoirse, Coach Delgado …), fragt er nach ihr statt nach dem Namen
      OPT(`"So is Lilia seeing anyone?"`, [
        WI(`"Don't." Flat, and nothing broad about it. "Not funny. Not about her." He drinks his tea. Ninety seconds pass, and no apology follows them.`),
        AFF("willas", -2, "Joked about the captain")], { when: (s) => KNOWS(s, "lilia_x_captain") }),
      OPT(`"Tea with too much sugar?"`, [
        WI(`"Four. Don't look at me like that, it's medicinal." He pushes the sugar bowl over without being asked. "Have one. You've had a day."`),
        LEARN("willas_like_3"),
        AFF("willas", 1, "Took the sugar")]),
      OPT(`"What was your first night like?"`, [
        WI(`"Commons. Bungalow five. Bunk bed." He touches the scar through his eyebrow. "Fell out of it at two in the morning. Mama Odalys stitched it in her kitchen and gave me a biscuit."`),
        NOTE("willas", "Started in the Commons, bungalow five. The scar through his eyebrow is from a bunk bed on his first night."), LEARN("willas_1", "willas_x_eyebrow_scar")]),
      OPT(`"Who's the captain?"`, [
        WI(`"Lilia Mann. Number one on the ladder, two years running. Captain." He says it the way other people say a hymn. "You'll see her name forty times a day. Her face, maybe twice a term."`),
        WI(`"Don't go looking for her. Everybody does, the first week. She's not hiding. She's just always somewhere else, doing something harder than you."`),
        LEARN("lilia_x_captain", "lilia_x_number_one"),
        NOTE("lilia", "Captain of the Battle Team and number one on the ladder two years running. 'You'll see her name forty times a day.'")], { when: (s) => !KNOWS(s, "lilia_x_captain") }),
      OPT(`"What's the captain like?"`, [
        WI(`"Lilia?" He says the name the way other people say a hymn. "You'll see it forty times a day. Her face, maybe twice a term."`),
        WI(`"Don't go looking for her. Everybody does, the first week. She's not hiding. She's just always somewhere else, doing something harder than you."`),
        WI(`"When you do see her, she'll smile at you. Everybody gets the smile." He turns the mug a quarter. "It's a very good smile. Don't take it personally either way."`),
        NOTE("lilia", "Captain of the Battle Team. 'You'll see her name forty times a day. Her face, maybe twice a term.' Willas: everybody gets the smile; don't take it personally either way."), LEARN("lilia_10")], { when: (s) => KNOWS(s, "lilia_x_captain") })
    ] },
    WI(`"Right. Bed. Board's at a quarter to eight, and the Quad fills up before breakfast." He lifts the mug at you. "Go on. That's not an insult. It's advice."`)
  ],
  again: [WI(`"Go to bed, Wildcard. That's not an insult. It's advice."`)]
});

TALK("willas", "day2", {
  main: [
    WI(`"Saw your name go up. Clattered like a trash-can lid." Pleased; then appalled. "That's a compliment. Lids are loud. Loud's good."`),
    IF(ORDONE, WI(`"Orientation. They made us stand at the back in team jackets, so the first-years have someone to be scared of." He snorts. "I've never been less scary. A girl asked me where the toilets were."`)),
    IF((s) => !ORDONE(s), WI(`"Orientation's at nine. They make us stand at the back in team jackets, so the first-years have someone to be scared of." He snorts. "I've never been less scary in my life."`)),
    { choice: [
      OPT(`"Were you scared, your first day?"`, [
        WI(`"Terrified." No hesitation at all. "Loud's mostly the same thing as scared. Just facing the other way."`),
        LEARN("willas_x_loud_is_scared"),
        AFF("willas", 1, "Asked a real question"),
        { choice: [
        OPT("\"Thanks. Really. That means a lot. Honestly, thank you.\"", [WI("\"Yeah, all right.\" He rubs the back of his neck, already looking for somewhere else to be. \"It was one sentence.\""), AFF("willas", -1, "Thanked him too much"), LEARN("willas_dislike_6")]),
        OPT("\"That helps, actually.\"", [WI("\"Good. Pass it on to someone smaller.\" He means it.")])] }]),
      OPT(`"When can I see the team play?"`, [
        WI(`"Today. Every weekday, three to six, the Great Arena. Stands are open while we train." He jerks a thumb west.`),
        WI((s) => `"` + (s.minutes < 900 ? `First session of the term's this afternoon. Coach'll have us on the stairs first, so come late if you don't like watching people suffer.` : s.minutes < 1080 ? `We're on now; I'm only out because Coach sent me for tape. Go on in. Sit high, keep your flash off.` : `You've missed today's. Tomorrow at three. Sit high, keep your flash off.`) + `"`),
        // Die Regel für die Tribüne hat er an Tag 1 schon gesagt (post_placement, Notiz „Battle Team practice …“)
        IF((s) => !NOTEHAS("willas", /^Battle Team practice/)(s), WI(`"And don't shout advice at Coach. She'll make you run the stairs with us."`)),
        IF(NOTEHAS("willas", /^Battle Team practice/), WI(`"Same rule as yesterday: no advice for Coach. I mean it. The stairs are worse than they look."`)),
        NOTE("willas", "Battle Team practice: Great Arena, weekdays 3–6 PM. The stands are open while they train."),
        AFF("willas", 1, "Wanted to see the team")]),
      OPT(`"So where are the toilets?"`, [
        WI(`"Behind the clock tower. Don't use the left one. Nobody knows why. Tradition."`)], { when: ORDONE })
    ] }
  ],
  again: [WI(`"Trash-can lid. Compliment. I stand by it."`)]
});

// Ortsfassungen: die Grundfassung oben spielt mittags in der Mess
STORY.talkHome.willas_day2 = ["cafeteria"];
TALK("willas", "day2@great_arena", {
  main: [
    N("On the floor of the Great Arena the Battle Team's practice tables stand in a ring, and Willas comes over to the rail of the lowest row of the stands with a towel round his neck and a card still in his hand, breathing like a man who has already been sent up the stairs twice."),
    WI(`"Wildcard. Thirty seconds. Coach says the rail's not part of the floor, so technically I'm off it." He mops his face. "First practice of the term. She had us on the stairs before we'd sat down."`),
    WI(`"Don't look at the chair." He doesn't look at it either. At the end of the team bench one seat stands empty. "Everybody looks at the chair. Captain's off the island this week. The chair doesn't know that."`),
    { choice: [
      OPT(`"Want me to fetch you some water? You look wrecked."`, [
        WI(`"Wrecked." The vowels go broad. "I'm not wrecked, I'm warm. There's a —" He stops, and goes back to his table without finishing.`),
        N("A game later, from the floor, without looking up: \"Sorry. I am wrecked. Don't fetch anything. Coach'd think I'd sent you.\""),
        AFF("willas", -1, "Said I looked wrecked")]),
      OPT(`"Go on, get back down there. I'll cheer."`, [
        WI(`"Don't cheer. Coach'll have you on the stairs." But he grins, properly, before the wince. "…Yeah, all right. Cheer a bit. Quietly. For me, not Kenji. Kenji doesn't need it."`),
        AFF("willas", 1, "Wanted to cheer for me"),
        NOTE("willas", "At the first practice of the term he came over to the rail of the stands for thirty seconds between games, towel round his neck.")]),
      OPT(`"Who's winning down there?"`, [
        WI(`"Kenji. Kenji's always winning. It's like watching a clock." He flips the card in his hand. "Me, I'm two and two. That's not modesty. That's the sheet."`)])
    ] }
  ],
  again: [WI(`"Two and three now." From the floor, not looking up. "Don't write that down."`)]
});
TALK("willas", "day2@main_gate", {
  main: [
    N("Under the arch of the main gate, Willas leans on the stone with his jacket tied round his waist and a flask of tea in one hand, watching the evening road as if it might do something interesting."),
    WI(`"Mulligan's shut Tuesdays. Can't sit in my room after practice, it's too quiet. So I stand here and watch the road." He nods at it. "Good road. Nothing on it."`),
    WI(`"First practice of the term." He flexes one hand; something cracks. "Coach ran us on the stairs till even Kenji sat down. And the first-years in the stands clapped. For the stairs." He sounds shaken. "Never had that before."`),
    { choice: [
      OPT(`"Why the gate, of all places?"`, [
        WI(`"First thing I ever saw of this place. Through this arch, with a trunk." He looks up at the stone. "It's the only spot on the island where I still feel new. That's useful. Keeps you honest."`)]),
      OPT("Take the flask he offers and drink, face and all.", [
        N("You drink. It is extraordinary: there is more sugar in it than tea, and there is a great deal of tea. You make the face."),
        WI(`"There it is. The face." Pleased. "Everybody makes the face. The ones who drink it anyway, I like."`),
        AFF("willas", 1, "Drank my tea anyway"),
        NOTE("willas", "On Tuesdays, when The Mulligan is shut, he stands under the main gate after practice with a flask of very sweet tea and watches the road.")]),
      OPT(`"Come into town with me instead. Something must be open."`, [
        WI(`"Town on a Tuesday." A snort. "Two cafés with their chairs on the tables and a cat." Then, too late, the wince: "Sorry. It was a nice offer. I just like the road."`),
        AFF("willas", -1, "Tried to drag me into town on a Tuesday")])
    ] }
  ],
  again: [WI(`"Road's still empty. Good road."`)]
});

TALK("willas", "classes", {
  main: [
    WI(`"Conditioning before dawn, every day. Coach runs us up the gym stairs till Kenji goes a funny color." He stretches; something cracks. "Then breakfast. Then class. Then the Arena. Then I'm a puddle."`),
    WI(`"What've they got you on, Practicum? Don't let anybody tell you the practice decks are easy. They are easy. Don't let anybody tell you that either."`),
    { choice: [
      OPT(`"Can I watch the team train sometime?"`, [
        WI(`"Course you can. Weekdays, three to six." A pause, and something kinder. "Sit up top on the west side. You can see every table from there, and Coach can't see you yawn."`),
        WI(`"Watching's allowed. Joining's not a thing you ask for. Nobody signs up. She picks." He shrugs. "Come and watch anyway. That's how you learn what she's looking at."`),
        AFF("willas", 1, "Wanted to watch the team"),
        NOTE("willas", "Watching Battle Team practice is open to everyone: weekdays 3–6 PM, Great Arena. 'Sit up top on the west side.'")], { when: NOBT_ }),
      OPT(`"Who's the hardest on the team to play?"`, [
        WI(`"Flynn. You think she's asleep, and then you've lost." He rubs the scar through his eyebrow. "After her, Kenji, because he's already played your deck a thousand times."`),
        WI(`"After Kenji, me, because I lose my temper and play faster." A wince. "That last bit's not advice. Forget I said it."`)]),
      OPT(`"Before dawn? Every single day?"`, [
        WI(`"Every day." Then, quieter, as if it slipped out: "And a bit after midnight. Don't ask."`), LEARN("willas_7")])
    ] }
  ],
  again: [WI(`"Puddle. Talk to me tomorrow."`)]
});

TALK("willas", "club_fair", {
  main: [
    IF((s) => s.day === 3 && s.minutes >= 870 && s.minutes < 1020, N("Willas stands at the edge of the Quad with his arms folded and a Battle Team pin on his red jacket, which makes him, as far as the first-years can tell, the Battle Team's stall. They keep coming up to ask him where the queue is.")),
    WI((s) => (s.day === 3 && s.minutes >= 870 && s.minutes < 1020 ? `"There's no table. ` : `"There was no table at the fair. `) + `There's no sheet. There's no tryouts. It's invite-only. She picks." He says it for the hundredth time today, not unkindly. "Every red jacket on this island wants in. Can't blame them. I wanted in."`),
    LEARN("lilia_x_invite_only"),
    LEARN("lilia_x_no_tryouts"),
    WI(`"And your Tower lad with the tablet's asked me for Dom's spreadsheet three times. I haven't GOT Dom's spreadsheet. Nobody's got Dom's spreadsheet. I'm not sure Dom's got it."`),
    { choice: [
      OPT(`"Could you put in a word for me with the captain?"`, [
        WI(`"No." Then, ninety seconds late and much quieter: "Sorry. No, though. Nobody manages her and nobody manages me. Get good where she can see it. That's the only word there is."`),
        AFF("willas", -1, "Wanted me to handle the captain for him")]),
      OPT(`"So how does anyone get picked?"`, [
        WI(`"Make a noise she can hear from the mainland." He looks at the empty chair beside him, once. "She'll hear it. She always does."`),
        AFF("willas", 1, "Asked straight"),
        NOTE("lilia", "There are no tryouts for the Battle Team: the captain picks. 'Make a noise she can hear from the mainland.'")]),
      OPT(`"Is the captain here?"`, [
        WI((s) => (s.day === 3 && s.minutes >= 870 && s.minutes < 1020 ? `"Not here. She doesn't do fairs."` : `"Not here. She doesn't do crowds."`) + ` Fast, proud, and a little lonely. "Somewhere with a deck and no people, probably. Weekends she's on the mainland, playing the pros. You'll see her name before you see her."`), LEARN("lilia_9")])
    ] }
  ],
  again: [WI(`"Still no sheet. Still a nice table."`)]
});

TALK("willas", "bonfire", {
  main: [
    { when: (s) => s.day !== 5, jump: "after" },
    IF((s) => s.minutes >= 1140 && s.minutes < 1320, N("Willas has been put in charge of the grill, half an oil drum on bricks, and defends it from Commons first-years with a pair of tongs.")),
    WI(`"Mama trusts me with the grill. One year. Nobody else gets the grill." He flips something. "Firelight duels at quarter past eight, if you want one. They don't count. Never count. Best games of the year."`),
    LEARN("willas_x_bonfire_grill"),
    { choice: [
      OPT(`"Play me. Firelight rules."`, [
        WI(`"After the shell." He points the tongs at you. "I'll go easy on you. That's a lie. I can't go easy. I've tried."`),
        AFF("willas", 1, "Asked for a game")]),
      OPT(`"You're good at this."`, [
        WI(`"At sausages?" Startled, then oddly pleased. "Dad fixes buses. I fix sausages. Family trade."`),
        NOTE("willas", "His father is a bus mechanic; Willas can fix nearly anything, sausages included."), LEARN("willas_5"),
        { choice: [
        OPT("\"Respect to the trade.\"", [WI("\"Cheers.\" He turns a sausage with real ceremony.")]),
        OPT("\"Actually, you're only supposed to turn them once.\"", [WI("\"Actually.\" He looks at the tongs, then at you, then back. \"Mama's grill. Mama's rules.\""), AFF("willas", -1, "Corrected his grilling"), LEARN("willas_dislike_2")])] }])
    ] },
    { jump: "done" },
    { label: "after" },
    WI(`"Burned my thumb on the grill last night. Worth it. Mama called me a good boy in front of a second-year."`),
    LEARN("willas_x_bonfire_grill"),
    { label: "done" }
  ],
  again: [WI(`"Sausage? No? More for the Commons."`)]
});

TALK("willas", "town", {
  main: [
    { when: (s) => s.day !== 6, jump: "sun" },
    { when: (s) => !(s.minutes >= 660 && s.minutes < 960), jump: "eve6" },
    IF((s) => s.minutes >= 660 && s.minutes < 960, N("Down at the harbor, Willas carries crates of something clinking from a cart to the back door of The Mulligan, two at a time, for no money at all.")),
    WI(`"Saturday. Captain's abroad, winning a tournament. After that it's the league: off every Friday at dusk, back Sunday night. And I'm here, lifting things." He stacks another crate. "Everybody's where they're good."`),
    LEARN("lilia_9"),
    { choice: [
      OPT(`"You're good at more than lifting."`, [
        N("He stops. Puts the crate down."),
        WI(`"…Yeah, well." Gruff, clumsy, and twice as sincere. "Say that in a team meeting sometime. Loud."`),
        AFF("willas", 2, "Said I'm good at more than lifting")]),
      OPT(`"Isn't hauling crates a bit beneath a Battle Team player?"`, [
        WI(`"Beneath?" Broad, and getting broader. "Nothing's beneath anything, you —" He sets the crate down. "…Sorry. Fair question, asked a daft way. Somebody's got to lift them."`),
        AFF("willas", -1, "Was smug about the crates")]),
      OPT("Pick up a crate.", [
        N("You pick up a crate. It is much heavier than his looked."),
        WI(`"Lift with your legs, you absolute coat hanger. Sorry. Legs. Like that."`),
        LEARN("willas_habit"),
        AFF("willas", 1, "Picked up a crate")])
    ] },
    { jump: "done" },
    { label: "eve6" },
    WI(`"Saturday. Captain's abroad, winning a tournament. After that it's the league: off every Friday at dusk, back Sunday night. I spent the day lifting Josie's crates." He flexes one hand. "Everybody's where they're good."`),
    LEARN("lilia_9"),
    { jump: "done" },
    { label: "sun" },
    WI(`"Josie paid me in fries for yesterday's crates. Best wage I've had all year."`),
    { label: "done" }
  ],
  again: [WI(`"Last crate. Then tea. You know the drill."`)]
});

// Open Tryouts (Bibel battle_team_tryouts, Tag 33; ladder_snapshot_1, Tag 31): Willas sagt ausdrücklich, dass die Ladder am Snapshot
// entscheidet, wer gesetzt wird, und warum die Tryouts erst drei Wochen nach der Ankündigung (Tag 12) sind. Einmal (talk_willas_tryouts):
// im Hauptteil von week2 oder, wenn der schon gesehen ist, beim nächsten Wiedersehen vor dem Smalltalk (siehe unten nach TALK week2).
const WI_TRY = [
  WI((s) => `"You'll have heard: open tryouts, ` + TRYWHEN(s) + `, Great Arena. One reserve seat." He lowers his voice, not much. "And here's the bit nobody reads. `
    + (SNAPDONE(s) ? `The ladder's already had its say. Snapshot on Wednesday, six o'clock: the top eight on it who aren't on the team got seeded in.` : `The ladder decides who gets in. Ladder snapshot, the Wednesday before, six o'clock: the top eight on it who aren't on the team get seeded in.`)
    + ` That's it. That's the invitation."`),
  WI((s) => (33 - s.day > 3 ? `"That's why it's so far off.` : `"That's why it took three weeks.`) + ` We couldn't agree on a name for the last seat, so first the ladder has to run and show us who's even worth arguing about." A shrug. "Everybody else can still sign in at two on the day and take their chances. But a seed's how you get looked at."`),
  LEARN("lilia_x_tryouts_exception"),
  NOTE("lilia", "Battle Team Open Tryouts, Day 33: the top 8 non-team players at Ladder Snapshot I (Day 31, 18:00) are seeded. That is why the tryouts come so late: the ladder has to run first."),
  { flag: "talk_willas_tryouts" }
].map((x) => Object.assign({}, x, { when: x.when || (() => true) }));
const WI_KIT = (s) => (s.day - 1) % 7 === 6 && s.minutes >= 900 && s.minutes < 1080;   // sonntags 15–18 Uhr in Mamas Küche (Platzplan)
TALK("willas", "beach", {
  main: [
    IF((s) => (s.day - 1) % 7 === 6 && s.minutes >= 900 && s.minutes < 1080, N("In Mama Odalys's kitchen, Willas sits on the end of the bench peeling a mountain of plantains with a knife too small for his hands, and does not look like a fourth-year at all.")),
    // Bungalow fünf hat er Rowan am ersten Abend erzählt (evening1, willas_x_eyebrow_scar): dann nur der Rückbezug
    IF((s) => !KNOWS(s, "willas_x_eyebrow_scar"), WI((s) => (WI_KIT(s) ? `"Sundays I come home." He nods at the stove. "Started here.` : `"Sundays I go home to the Commons. Started there.`) + ` Bungalow five. Mama needs hands, I've got two, and she still makes me peel. Nobody's ever been promoted off peeling."`)),
    IF((s) => KNOWS(s, "willas_x_eyebrow_scar"), WI((s) => (WI_KIT(s) ? `"Sundays I come home." He nods at the stove. "` : `"Sundays I go home to the Commons. `) + `Three years since that bunk bed, and Mama still makes me peel. Nobody's ever been promoted off peeling."`)),
    NOTE("willas", "Started in the Commons, and comes back to Mama Odalys's kitchen most Sundays."),
    LEARN("willas_1"),
    IF((s) => s.day === 7 && s.minutes < JUMP, WI(`"Cove'll be mad today. Beach day. Volleyball, a rope swing, somebody landing on a playmat from a height." A grin. "Every year. There's always a somebody."`)),
    IF((s) => !(s.day === 7 && s.minutes < JUMP), WI(`"Heard the cove's mad today. Beach day. Volleyball, a rope swing, Nathan Whisper landing on a playmat from a height." A grin. "Every year. There's always a Nathan."`)),
    { choice: [
      OPT("Take a knife and help peel.", [
        N("You take the second knife. He shows you the trick with the thumb without being asked, and then pretends he didn't."),
        AFF("willas", 1, "Helped peel")], { when: WI_KIT }),
      OPT(`"Does the captain ever come down to Mama's?"`, [
        WI(`"Once. Ate three plates and said it was the best food on the island." He looks at the plantain. "Mama's never forgiven her for only coming once."`)])
    ] }
  ],
  again: [WI(`"Peel. Don't talk. She can hear us."`)]
});

TALK("willas", "week2", {
  main: [
    // Seine eigene Bilanz im ersten Jahr kennt Rowan evtl. schon (post_placement bei eins zu zwei: willas_x_first_year)
    IF((s) => !KNOWS(s, "willas_x_first_year"), WI(`"Sheet's up. Read it, don't marry it." He wraps both hands round a paper cup of tea. "My first sheet I was a hundred and thirty-something. Look at me now. Fourth year, Battle Team, carrying everybody's luggage."`)),
    IF((s) => KNOWS(s, "willas_x_first_year"), WI(`"Sheet's up. Read it, don't marry it." He wraps both hands round a paper cup of tea. "Mine said a hundred and thirty-something, first year. I told you. Look at me now. Still carrying everybody's luggage."`)),
    LEARN("willas_x_first_year"),
    WI(`"There's a thread every Monday about who the weakest starter is. It's me. It's always me." A shrug, too hard. "Let 'em. I read them first. Nothing they say is worse than what I've already read."`),
    LEARN("willas_4"),
    IF((s) => !TP_(s), WI(`"Coach has the team on doubles all week. Stands are open, like always." He blows on the tea. "Bring a cushion. The benches are concrete and so's Coach."`)),
    IF(TP_, WI(`"Coach has us on doubles all week." He blows on the tea. "Us. You as well. Eat a proper breakfast, or you'll meet it again on the stairs."`)),
    ...WI_TRY.map((x) => IF((s) => TRYON(s) && !TP_(s) && x.when(s), x)),
    { choice: [
      OPT(`"Anything I should be doing this week?"`, [
        WI((s) => `"Play people. Up the window, not down it. ` + `And get every result stamped. If Zeynep didn't stamp it, it didn't happen, and I don't care how good the game was."`),
        AFF("willas", 1, "Asked straight")]),
      OPT(`"Then don't read them."`, [
        WI(`"Can't help it. It's like a scab." Then, grudgingly: "…Thanks. That's a nice thing to say. Don't say it again, I'll go soft."`)]),
      OPT(`"You're on that team for a reason."`, [
        WI(`"Yeah? Name one." You do. He goes red to the ears.`),
        WI(`"…Right. Well. Don't spread it about."`),
        AFF("willas", 1, "Named a reason")]),
      OPT(`"Is it true, though? That you're the weakest starter?"`, [
        WI(`"Cheers. Ta. Very helpful." The vowels go flat as slate. He drinks the tea too fast.`),
        N(`Ninety seconds later, almost to himself: "Sorry. Fair question. It's just the one I always get."`),
        AFF("willas", -2, "Asked if the thread was right")])
    ] }
  ],
  again: [WI(`"Sheet, tea, Arena. Monday's a good day. Don't tell anyone."`)]
});
// Tryouts beim nächsten Wiedersehen, falls der Hauptteil von week2 vor Tag 12 lief (einmal, vor der again-Zeile bzw. dem Smalltalk)
{ const sc = STORY.scenes["talk_willas_week2"]; if (sc && Array.isArray(sc.steps)) {
  const i = sc.steps.findIndex((x) => x && x.label === "again");
  sc.steps.splice(i + 1, 0, { when: (s) => TRYON(s) && !TP_(s) && !s.flags["talk_willas_tryouts"], jump: "tryouts" });
  sc.steps.push({ end: true }, { label: "tryouts" }, ...WI_TRY, { talk: true, time: 2 });
} }


// ══════════════════════ BEX ══════════════════════
// Wetter (weather.js; Schnee und Hagel sind übernatürlich): nur mit Schutz, falls STORY.weather fehlt oder den Typ (noch) nicht kennt.
// Bex' Anime-Referenzen (Bibel bex_10/bex_11, Fakten bex_x_anime_refs, bex_x_chat_gets_it, bex_x_snow_day in data/knowledge/k61.json)
const BX_WX = (t) => (s) => typeof STORY.weather === "object" && STORY.weather.is(s, t);
// Anime-Referenzen mit Reaktion der Anwesenden (src/08-anime.js): ...BXR(serie, zeile, opt) — wer die Serie kennt und dabei ist, reagiert
// (Bibel cast.CAST.<id>.anime), sonst zuckt Bex die Achseln; kennt Rowan sie, darf er sie auffangen. Fakten k62.json.
const BXR = (key, line, opt) => STORY.bexRef(key, line, opt);
SMALL.bex = [
  SM(D2_, BE((s) => `"The Top Deck goes out Tuesdays and Fridays, half past six, live from the studio." ` + (s.day < 9 ? `"Season premiere's on the ninth. Doors at six-thirty, on air at seven. Be an audience."` : `"Studio audience welcome. Clap when the light goes red."`))),
  SM(EVN_, BE((s) => { const e = EVNEXT(s); return `"BREAKING: ` + e.txt + `, ` + e.when + `. ` + CAP(e.det) + `." Off-mic: "That one's free, Storm."`; })),
  SM(AT_("ashton"), BE((s) => `"Beaumont-Lyle sighting: ` + WHERE(s, "ashton") + `." She taps a cat ear. "Chat tracks him like a weather system."`)),
  SM(D2_, BE(`"Chat's favorite question: where's the captain? Answer: not here." A grin. "If you want the team, go sit in the Arena like everybody else. If you want her, so does everybody else."`)),
  SM(D2_, BE(`"Fun fact. Lilia Mann has done two hundred and six post-match interviews, and she has smiled the same smile in every one. I checked. Frame by frame." She pops her gum. "Name, thanks, team, a compliment for the other girl, a word for the fans. Never a result. Never a bad day. Perfect, every time."`),
    BE(`A beat, and something in her face goes off-air. "I've got stills of her eyes from a few of those. I don't run them." The grin comes back on. "Nothing's off the record, babe. Except, apparently, that."`),
    NOTE("lilia", "Bex: two hundred and six post-match interviews, the same smile in every one. She has stills of Lilia's eyes from some of them and has never aired them."), LEARN("lilia_10", "lilia_13")),
  SM(null, BE(`"I've got nine rumors and two facts this morning. The facts are boring. I'm running the rumors past Pilar for legal."`)),
  SM(D2_, BE(`"Chat's got a poll running about you, Storm." She holds up a hand. "Don't ask what it's about. …Fine. It's about your hair."`)),
  SM(D2_, BE(`"Ms. Laurent asked who my broadcasting influences are. I said the Medicine Seller from Mononoke: turns up, says almost nothing, and everybody tells him everything." A shrug. "Not the Ghibli one. Nobody ever knows the other one. I got a reading list."`), LEARN("bex_x_anime_refs")),
  SM(D2_, ...BXR("dennou_coil", `"The holo-tables in the Arena glitched again. Little black smudge in the corner of the feed, eating the picture." She narrows her eyes. "Dennou Coil, episode one. If a kid in big glasses turns up hunting it, let her through."`)),
  // neuere Serien (Rückmeldung des Spielgestalters: „ziemlich alt“), je über BXR, damit Anwesende reagieren können
  SM(D2_, ...BXR("hxh", `"This ladder's a Hunter Exam." She pops her gum. "Half the field's here for a license, a quarter for revenge, and one of them's a clown you should never turn your back on."`)),
  SM(D2_, ...BXR("spy_family", `"Working theory for the show: everybody on this island has a secret identity and is pretending the others don't." She taps a cat ear. "Very Spy x Family. I'm the one who reads minds. Heh."`)),
  SM(D2_, ...BXR("dr_stone", `"Somebody in the Commons is building a projector out of a car headlamp on her porch." Delighted. "Ten billion percent. That girl's going to rebuild civilization by Friday."`)),
  SM(D2_, ...BXR("chainsaw_man", `"Breakfast was jam on toast." She sighs, happily wrecked. "Denji would've cried. Honestly, so would I. Simple dreams, Storm."`)),
  SM(D2_, ...BXR("digimon_tamers", `"I swiped a card through the holo-reader at the Sleeve & Binder and yelled 'Card slash!'" Not remotely sorry. "The dark Digimon season. The good one."`)),
  SM(D2_, ...BXR("angel_beats", `"The Mess did mapo tofu again. Hot enough to make an Angel cry." A streaming-eyed, happy sniff. "Angel Beats did warn me. I had two bowls."`)),
  SM(D2_, ...BXR("fate_zero", `"Chat asked for my favorite anime again. Answer never changes: Fate/Zero." Instantly, fondly. "Seven mages, seven legends, one cup, and the best character is a tired man with a rifle."`, { learn: ["bex_like_10"] })),
  SM(D2_, ...BXR("parasyte", `"My right hand's been typing on its own all morning." She flexes it, suspicious. "I've seen Parasyte. If it starts talking, its name is Migi and it's smarter than me."`)),
  SM(D2_, ...BXR("fmab", `"The Commons binder runs on equivalent exchange." She claps and slaps a palm on the nearest flat surface. "To gain something, something of equal value must be lost. Brotherhood, not the first one. Fight me."`)),
  SM((s) => s.day >= 5 && s.day <= 7, ...BXR("higurashi", `"Lanterns, smiling stallholders, everybody far too friendly." She narrows her eyes at the town. "Very Higurashi. If tomorrow's June again, I'm running."`)),
  SM((s) => s.day >= 8, ...BXR("hyouka", `"Somebody leaves one wrapped sugar cube on the studio desk. Every morning. Nobody's admitted it." Eyes enormous. "I'm curious! It's a Hyouka case. Somebody be Oreki and solve it with the least possible effort."`)),
  // Wetter: Schnee (ihr Deck heißt „Snow Day“) und Hagel
  SM(BX_WX("snow"), ...BXR("digimon_adventure", `"Snow. On a volcano. Out of nowhere." She turns to you slowly, deadly serious. "Oh no. I've seen this before. Next we all get swept up into the Digital World." A beat. "Dibs on the bird."`, { learn: ["bex_x_snow_day"] })),
  SM(BX_WX("snow"), BE(`"If the ferry's late tonight because of snow, somebody's going to sit in the waiting room at the pier till midnight with a lunch going cold." A happy, wrecked sigh. "I've seen 5 Centimeters per Second. I'm not okay. I'm also thrilled."`), LEARN("bex_x_anime_refs", "bex_x_snow_day")),
  SM(BX_WX("hail"), BE(`"Hail. Proper hail, the size of dice." She ducks under the nearest awning, delighted. "All hail— no. Too easy. Chat would never forgive me." A pause. "…All hail Lelouch."`), LEARN("bex_x_anime_refs"))
];
TALK("bex", "post_placement", {
  main: [
    N("Outside the Broadcast Studio, Bex Calloway talks into her cat-eared headset while walking a tight circle, the way some people pace and some people orbit."),
    IF(W(3), BE(`"BREAKING: Wildcard goes three for three. Chat says his power level's over nine thousand, and he's not even pretending to be humble about it."`)),
    Object.assign(LEARN("bex_habit"), { when: W(3) }),
    IF(W(2), BE(`"BREAKING: Wildcard goes two and one. Solid. Boring. Chat hates solid." To you, off the side of her mouth: "I love it."`)),
    IF(W(1), BE(`"BREAKING: Wildcard one and two. Chat's saying 'overrated'." Off the side of her mouth: "Chat says that about everyone on day one, Storm. It's a reflex."`)),
    IF(W(0), BE(`"Off-mic." She taps the headset; the little light goes dark. "Nothing and three. Chat doesn't need that today. Tomorrow, maybe. Today, no."`)),
    TELL("bex", "rowan_x_placement_record"),
    BE((s) => `"Rest of the wire, since you're here: Pryce two and one, gloves on throughout. Beaumont-Lyle one and two and somehow still the best-dressed loser on the island. ` + (PL(s).rana === "won" ? `Marika lost round one to you and has been replaying it on the steps for an hour.` : `Marika beat you in round one and won't talk to anybody about it, which chat is reading as smug and I'm reading as scared.`) + `"`),
    { choice: [
      OPT(`"Off the record: my hands shook."`, [
        BE(`"Off the record means off." The light stays dark. "I keep bargains. That one's yours. Bring me something better sometime and we're square."`),
        TELL("bex", "rowan_x_hands_shake"),
        LEARN("bex_6"),
        AFF("bex", 1, "Trusted me off the record"),
        NOTE("bex", "Keeps her bargains: off the record means off.")]),
      OPT(`"Give chat a quote: 'Ask me again in spring.'"`, [
        BE(`"Ooh. Ominous." She types it with one thumb. "Chat's losing its mind. Good quote, Storm."`),
        AFF("bex", 1, "Gave me a quote")]),
      OPT(`"No comment."`, [
        BE(`"Ooh. 'No comment.' With the eyebrow and everything." Flat. "Don't do the eyebrow, Storm. Ministers do the eyebrow, and nobody likes ministers."`),
        LEARN("bex_dislike_1"),
        AFF("bex", -1, "Said 'no comment' smugly")]),
      OPT(`"Who's the story of the day?"`, [
        BE(`"The fourteen-year-old who went three and nothing and apologized to everybody she beat." Flat. "And I'm not running it. So the story's whoever comes second."`),
        BE(`"Which means it's you, a bit, Storm. Sorry. Somebody's got to be the headline, and you came with a nickname."`)])
    ] },
    BE(`"Studio's open Tuesdays and Fridays, half past six. Season premiere's a week tomorrow. Come and be an audience. Audiences are the best people."`),
    LEARN("bex_x_premiere")
  ],
  again: [BE(`"Clock's ticking, Storm. Nobody's got a reputation yet. By Friday everybody will."`)]
});

TALK("bex", "evening1", {
  main: [
    N("On the steps of the Broadcast Studio, Bex sits with a laptop on her knees, her headset round her neck and a slice of cold pizza beside her, cutting today together: the ferry coming in, the Quad, the domes."),
    BE(`"Arrival-day package. Thirty-eight faces, three minutes, no reputations." She scrubs back and forth. "That's the fun bit. Next week they'll all have nicknames. Some of them will even be mine."`),
    LEARN("bex_2"),
    ...BXR("clannad", `"Thirty-eight strangers off a boat, and one of them stopped dead at the bottom of the hill and just stood there, looking up at the domes." Fond. "Somebody should've gone and asked her if she likes this school. That's how Clannad starts."`),
    BE(`"The kid from the Tower, three and nothing? Not going on air." Flat, final, not for discussion. "She's fourteen. She gets to be a person first. I've got rules too, Storm. I just don't print them."`),
    NOTE("bex", "Will not put Georgie on air: 'She's fourteen. She gets to be a person first.'"),
    LEARN("bex_x_protects_georgie"),
    { choice: [
      OPT(`"Georgie's the real story, though. You should run it."`, [
        BE(`"No." The broadcast voice goes out like a light. "She's fourteen. Ask me that again and you're off my contacts, Storm, and I like you."`),
        TELL("bex", "rowan_x_wanted_georgie_on_air"),
        AFF("bex", -2, "Wanted Georgie on air")], { when: MET_("georgie") }),
      OPT(`"You look tired."`, [
        N("She blinks. Off-mic and tired, she is slower, and wryer."),
        BE(`"…Yeah. Thanks for noticing. Nobody notices the one holding the camera." A half-smile. "Sit. Don't touch the red button."`),
        LEARN("bex_like_6"),
        AFF("bex", 2, "Said I look tired")]),
      OPT(`"Who gets the worst nickname?"`, [
        BE(`"Whoever asks for a good one." A grin. "Never ask. Fatal."`)]),
      OPT(`"Show me the package."`, [
        N("She turns the laptop. The ferry comes in under gray sky; the Quad fills; the domes go quiet; somebody in a cat-eared headset films her own feet by mistake for a second and a half."),
        BE(`"That bit stays. Proof I was there." She scrubs on. "And that's you, at the rail, looking like a boy who's about to find out." A pause. "Good face. Not running it. Not yet."`),
        AFF("bex", 1, "Wanted to see the work")])
    ] },
    BE(`"Go eat something, Storm. Mama's got a pot on, and you've got a board in the morning."`)
  ],
  again: [BE(`"Three minutes and fourteen seconds, Storm. The fourteen seconds are Nathan."`)]
});

TALK("bex", "day2", {
  main: [
    BE(`"Clatter day! I had the board on three mics. The first-years go clack-clack-clack, and then one long ugly rattle at the bottom, like a shopping cart down a staircase."`),
    // Termin der Premiere schon gehört (post_placement, Ms. Laurent: bex_x_premiere): Rückbezug statt Ankündigung
    IF((s) => !KNOWS(s, "bex_x_premiere"), BE(`"The Top Deck goes out Tuesdays and Fridays, but the season premiere's next Tuesday. Tonight's a rehearsal for an audience of one: me." She clicks her pen. "Tough crowd."`)),
    IF((s) => KNOWS(s, "bex_x_premiere"), BE(`"Premiere's still next Tuesday, before you ask. Tonight's a rehearsal for an audience of one: me." She clicks her pen. "Tough crowd."`)),
    LEARN("bex_x_premiere"),
    ...BXR("aot", `"And all of you this morning, staring up at that board like it was the wall, waiting to see what came over the top." She salutes, fist to chest. "Very Attack on Titan. Dedicate your hearts."`),
    { choice: [
      OPT(`"Can I come to the premiere?"`, [
        BE(`"Doors at six-thirty, on air at seven. Studio audience." Her eyes narrow. "If you come, I might pull you on for thirty seconds. Live. Nerves of steel?"`),
        N("You say something noncommittal."),
        BE(`"That's a yes. Chat'll love it."`),
        NOTE("bex", "The Top Deck's season premiere is on Day 9: doors at 18:30, on air at 19:00. She may pull you on air.")]),
      OPT(`"Who's on your ones to watch?"`, [
        BE(`"Can't tell you. It's the show." A beat. "Gideon Pryce. Ashton Beaumont-Lyle. And somebody with an online handle and a storm deck." She winks. "Joke. Mostly."`)]),
      OPT(`"Isn't it all just gossip with a microphone?"`, [
        BE(`"Gossip is what you lot do at breakfast." Bright and hard. "I've got a mic, a schedule, three sources a story and a very tired editor, who is me."`),
        LEARN("bex_dislike_2"),
        AFF("bex", -1, "Called it gossip")])
    ] }
  ],
  again: [BE(`"Rehearsal went great. My audience of one gave it a standing ovation. I was standing anyway."`)]
});

// Heimatort der Grundfassung: Broadcast Studio (abends in der Rare-Hall-Lobby gilt die Abendregel aus 99-talk-route.js, keine Ortsfassung nötig)
STORY.talkHome.bex_day2 = ["broadcast_studio"];

TALK("bex", "classes", {
  main: [
    BE(`"Ms. Laurent made me read the weather today. I made it sound like a scandal. 'Light winds from the west — and they're not alone.'"`),
    IF(BX_WX("rain"), BE(`"And now it's raining, which wasn't in my script." She squints at the window. "Proper Totoro weather. If anything big and gray turns up at the cart stop, I'm lending it my umbrella and getting on the cat bus."`)),
    IF(BX_WX("storm"), BE(`"And now there's thunder, which wasn't in my script." She points her pen at the black cloud piled over the point. "That's a Dragon's Nest, Storm. There's a floating castle in there. …No? Castle in the Sky? Chat would've gotten that."`)),
    IF(BX_WX("fog"), BE(`"And now there's fog, which wasn't in my script." She peers into the white. "This is how every episode of Mushishi starts. Any minute a man with one green eye walks out of it and explains that it's alive."`)),
    Object.assign(LEARN("bex_x_anime_refs"), { when: (s) => BX_WX("rain")(s) || BX_WX("storm")(s) || BX_WX("fog")(s) }),
    BE(`"Casting's the only class where shouting is the homework." She taps a cat ear. "First-years keep asking if I'll commentate their ranked games. Babe, I commentate everything. That's the whole problem."`),
    ...BXR("bocchi", `"Half the first-years froze the second the red light came on. One girl tried to hide under the desk." Delighted and kind. "Full Bocchi. If she'd found a mango box, I'd still be filming."`),
    { choice: [
      OPT(`"Do me a commentary, then."`, [
        BE(`"And here's the Wildcard, tall, worried, hands in pockets because they're shaking — he looks at the commentator — he's going to ask her something — he does!" A grin. "Free sample."`),
        TELL("bex", "rowan_x_hands_shake"),
        AFF("bex", 1, "Asked for a sample"),
        { choice: [
        OPT("\"And what does he ask?\"", [BE("\"Cliffhanger. Tune in Tuesday.\" She taps the cat ear. \"Always leave them wanting.\"")]),
        OPT("\"No comment.\"", [BE("\"Ugh.\" Genuinely pained. \"Never say that to me. It gives me hives.\""), AFF("bex", -1, "Said no comment"), LEARN("bex_dislike_1")])] }]),
      OPT(`"What happens when you're off-mic?"`, [
        BE(`"Off-mic I'm boring." A shrug, a little too quick. "Nobody wants that segment."`),
        NOTE("bex", "Has never broadcast a single thing about herself."), LEARN("bex_8"),
        { choice: [
        OPT("\"Off-mic you're still the best gossip on the island, though.\"", [BE("\"Gossip.\" She tries the word on like a sweater that doesn't fit. \"I'm a journalist. Gossip doesn't have a lighting rig.\""), AFF("bex", -1, "Called her a gossip"), LEARN("bex_dislike_2")]),
        OPT("\"I'd watch it.\"", [BE("\"You'd be the only one.\" Quick; then, after a beat, quieter: \"…Noted, though.\"")])] }]),
      OPT(`"Commentary's just shouting. Real cards happen in the silence."`, [
        BE(`"Ooh. Deep." She mimes writing it on her palm. "'The silence.' I'll have it printed on a mug and sell it to people who own a lot of black sweaters."`),
        AFF("bex", -1, "Was dull and thought it was deep")]),
      OPT(`"What's going on the premiere?"`, [
        BE(`"Ladder predictions, ones to watch, a rules quiz, and whatever stupid thing happens between now and Tuesday." She counts on her fingers. "Something always does. I leave a slot for it."`),
        BE(`"Doors at half past six, on air at seven. Studio audience. Bring a face."`)])
    ] }
  ],
  again: [BE(`"'Light winds from the west, and they're not alone.' Laurent gave me a B. She was laughing."`)]
});

TALK("bex", "club_fair", {
  main: [
    IF((s) => s.day === 3 && s.minutes >= 870 && s.minutes < 1020, N("The Top Deck's stall is a card table, a hand-painted banner and three monitors running last year's best moments on a loop. Bex stands on a chair with a megaphone she does not need.")),
    BE(`"Crew shifts! Camera, cables, running for coffee! Glamour, babe, pure glamour!" She hops down. "Storm! Come to sign up? No. You're talent, not crew. I can tell by the shoes."`),
    IF(MET_("jessica"), BE(`"Your Miss Montclair turned me down for a segment. Politely. Like a duchess returning a gift." Delighted. "I'm going to get her. I've never wanted a booking so much."`)),
    Object.assign(LEARN("bex_x_wants_jessica"), { when: MET_("jessica") }),
    ...BXR("tatami_galaxy", `"Look at them all, picking the club that decides their whole rose-colored campus life." A happy sigh. "It's The Tatami Galaxy out here. Pick wrong and you get to do the year again."`),
    { choice: [
      OPT(`"Sign me up anyway."`, [
        BE(`"For what, cables?" She considers you. "…Fine. Crew shifts start at the premiere. Bring tape. Everyone forgets tape."`),
        { flag: "bex_crew_signed" },
        AFF("bex", 1, "Signed up for crew"),
        NOTE("bex", "Signed you up for crew shifts on the Top Deck, from the premiere on."), TELL("bex", "rowan_x_top_deck_crew")]),
      OPT(`"What's the best thing you've ever streamed?"`, [
        BE(`"Two weeks on the summer circuit with a boy in a cravat." Instantly. "I dumped him live on air. Highest-rated segment of the year. He sent me a rose afterwards. A rose, Storm. Full Tuxedo Mask. I kept waiting for it to stick in the doorframe."`),
        NOTE("bex", "Dated Ashton Beaumont-Lyle for two weeks on the summer circuit, and ended it live on air."),
        LEARN("bex_4"),
        REL("ashton", "bex")]),
      // Umineko mit Knox' zehn Regeln: während der Club Fair steht Leona (Bibel leona_like_2, leona_2) auf dem Quad und kann reagieren
      OPT(`"Which stall's the strangest?"`, [
        BE(`"The mystery-book society. Two members, one table, and a hand-lettered poster of Knox's Ten Commandments for a fair detective story." She reads it off, delighted. "Rule two: no supernatural agencies."`),
        ...BXR("umineko", `"Umineko spent eight arcs arguing with that one. A witch on an island in a storm, swearing it was magic, and a boy swearing it was a trick." She does a grand, sweeping point. "Say it in red, or it didn't happen."`)]),
      OPT(`"Which stall's winning?"`, [
        BE(`"Judge Circle for tidiness, theater for noise, swim squad for abs." She ticks them off. "And the Battle Team, who haven't got a stall, for most questions asked. Every red jacket on the Quad has asked me where they are."`),
        BE(`"Chat calls the swim squad the Free! stall, by the way. I keep not explaining. Chat knows."`),
        BE(`"Answer's the same every time: in the Great Arena, being better than you. Go and look at them looking at you."`),
        { choice: [
        OPT("\"I might.\"", [BE("\"Do. Wave at the camera. It's always on.\"")]),
        OPT("\"Careful, or the office will call you in for a word about the abs segment.\"", [BE("\"Let them try.\" A flicker, quickly covered. \"I've had words. They don't improve with practice.\""), AFF("bex", -1, "Joked about the office having a word"), LEARN("bex_dislike_5")])] }])
    ] }
  ],
  again: [BE(`"Fourteen crew sign-ups! Nine of them want to be talent. Classic."`)]
});

TALK("bex", "bonfire", {
  main: [
    IF((s) => s.day === 5, BE(`"Covered the bonfire from the cliff with a long lens. Very moody. Very 'the first-years discover fire'." She scrubs through footage. "Spill. Who did something stupid?"`)),
    IF((s) => s.day !== 5, BE(`"Last night's bonfire is trending in a chat of a hundred and forty people, thirty-eight of whom were there." She yawns. "Peak Commons. Spill anyway. Who did something stupid?"`)),
    ...BXR("dungeon_meshi", `"Somebody grilled a crab from the tide pools on a stick, on the beach, in the dark." Reverent. "Very Delicious in Dungeon. Senshi would've made a sauce out of the seaweed."`),
    { choice: [
      OPT("Give her something harmless.", [
        N("You give her the marshmallow that caught fire and the second-year who shrieked about it."),
        BE(`"A flaming marshmallow. Very Calcifer." She types it anyway. "Weak, but sourced. I'll take it."`),
        AFF("bex", 1, "Brought me something sourced")]),
      OPT(`"Nothing's news tonight."`, [
        BE(`"Ooh. Loyalty to sources." Approvingly. "That's a good look on you, Storm. Annoying. But good."`),
        LEARN("bex_like_8"),
        AFF("bex", 1, "Kept faith with his sources")]),
      OPT("Feed her something juicy. Make it up.", [
        N("You invent something about a second-year and a borrowed rowboat. She starts typing; then she stops, and looks at you over the top of the laptop."),
        BE(`"Is that true?" You leave it a beat too long. "Right." The cat ears tilt. "Don't do that to me, Storm. I put my face on what you tell me."`),
        TELL("bex", "rowan_x_fed_bex_fake"),
        AFF("bex", -2, "Fed me something made up")])
    ] }
  ],
  again: [BE(`"Long lens, moody, done. The fire looks great. Nobody's face does. Perfect."`)]
});

TALK("bex", "town", {
  main: [
    { when: (s) => s.day !== 6, jump: "sun" },
    BE(`"Market day! I come for the gossip and stay for the fried dough." She drops her voice by one notch, which is a lot for her. "BREAKING, off the record: Beaumont-Lyle, single by a quarter past nine. Mid-length. The lifeguard laughed."`),
    LEARN("ashton_x_sunny_ended", "bex_3"),
    BE(`"I'm not running it. Too easy. And he'd enjoy it."`),
    ...BXR("frieren", `"Tonight, though: every stall at the Night Market has one completely useless thing I want." Dreamy. "Frieren would understand. She'd walk across a continent for the spell that makes a field of flowers."`),
    { choice: [
      OPT(`"Ashton and the lifeguard, though. You'll have it up by tonight."`, [
        BE(`"I literally just said I'm not." Flat. "Listen to the end of the sentence, Storm. It's where I keep the good bits."`),
        AFF("bex", -1, "Didn't listen")], { when: MET_("ashton") }),
      OPT(`"Going to the Night Market tonight?"`, [
        BE(`"Lanterns at six. I'll be at the fortune tent, asking Madame Oru to read my rivals' decks instead of mine." A grin. "She won't. I ask every time."`),
        { choice: [
        OPT("\"Maybe she won't read your deck because your fate's in your own hands.\"", [BE("\"Babe.\" She pats your arm, kindly, the way you would pat a fortune cookie. \"That one's free. Don't give it away to anyone else.\""), AFF("bex", -1, "Got philosophical at her"), LEARN("bex_dislike_7")]),
        OPT("\"What does she read for you instead?\"", [BE("\"My palm. Says I'll travel.\" A snort. \"I live on an island. Bold call.\" Then, darkly: \"Unless she means a bathhouse for spirits. Then I'm not eating anything on the way in. Pigs, Storm. Pigs.\""), LEARN("bex_x_anime_refs")])] }]),
      OPT(`"Do you ever stop working?"`, [
        BE(`"Gossip is what other people do. I'm infrastructure." Then, unexpectedly, off-mic: "…No. Not really. It's fine. Infrastructure doesn't get tired."`),
        AFF("bex", 1, "Asked about me")])
    ] },
    { jump: "done" },
    { label: "sun" },
    BE(`"Night Market last night. Madame Oru wouldn't read my rivals' decks. She read mine." A pause, very unlike her. "I'm not telling you what she said. I'm not telling ANYONE what she said."`),
    LEARN("bex_x_oru_reading"),
    { label: "done" }
  ],
  again: [BE(`"Fried dough number three, Storm. Don't put that in the show."`)]
});

TALK("bex", "beach", {
  pre: TOWNTILL("bex", 840),
  main: [
    IF(COVE_(1020), N("Bex has set up a tripod at the top of the cove and is filming everything below it with the expression of somebody watching a nature documentary she is personally producing.")),
    IF(COVE_(JUMP), BE(`"Pippa's shooting stills, I'm shooting chaos. Nathan's taking a run-up at the water, and there's a towel table right where he comes down. I've got two angles on it." Pure joy. "The premiere's opening with whatever happens next. Sorry, Nathan."`)),
    IF(NOT_(COVE_(JUMP)), BE(`"Pippa shot stills, I shot chaos. Nathan cannonballed onto somebody's playmat. I've got it from two angles." Pure joy. "The premiere's opening with that. Sorry, Nathan."`)),
    IF(NOT_(COVE_(JUMP)), LEARN("nathan_x_cannonball")),
    ...BXR("haikyuu", (s) => COVE_(870)(s) ? `"Commons against everybody at volleyball, half past two. Somebody small is going to jump far too high." She checks the tripod. "I've waited three seasons of Haikyu for this. If anybody shouts 'the view from the top', I want it on tape."`
      : `"And I've got the Commons against everybody at volleyball. Somebody small, jumping far too high." She pats the camera. "Very Haikyu. Nobody shouted 'the view from the top'. I'm dubbing it in."`),
    BE((s) => `"Not the kid at the towel table, though." ` + (COVE_(1020)(s) ? `The lens swings carefully away from a very large sun hat.` : `For once she isn't grinning.`) + ` "She's off-limits. Everyone in chat knows. Anyone who forgets gets reminded."`),
    LEARN("bex_x_protects_georgie"),
    { choice: [
      OPT(`"Want a hand with the tripod?"`, [
        BE(`"Hold that leg. It wobbles. I built this rig myself out of three dead ones." Proud, quick. "Everything in the studio's second-hand. Including me, on a Monday."`),
        BE((s) => `"Premiere's Tuesday, Storm. ` + (COVE_(JUMP)(s) ? `Whatever he lands on is my opening shot."` : `That cannonball is my opening shot."`)),
        AFF("bex", 1, "Held the tripod"),
        NOTE("bex", "Built the Top Deck's whole rig herself, from second-hand gear."), LEARN("bex_5")]),
      OPT(`"You're careful with Georgie."`, [
        BE(`"Rule one." Flat. "Some things aren't content, Storm."`),
        LEARN("bex_x_protects_georgie"),
        AFF("bex", 1, "Noticed rule one"),
        { choice: [
        OPT("\"Good rule.\"", [BE("\"Only one I've never broken.\" She goes back to her camera.")]),
        OPT("\"Shame, though. Chat would love her.\"", [BE("\"Chat would love her right up until she lost.\" Flat; the grin is gone for a moment. \"That's the bit chat loves best.\""), AFF("bex", -1, "Wanted Georgie on the stream"), LEARN("bex_dislike_3")])] }])
    ] }
  ],
  again: [
    BE(`"He's measuring his run-up in towels, Storm. Shh. I'm rolling."`, { when: COVE_(JUMP) }),
    BE(`"Two angles of Nathan on that playmat. A masterpiece."`, { when: NOT_(COVE_(JUMP)) }),
    IF(NOT_(COVE_(JUMP)), LEARN("nathan_x_cannonball"))
  ]
});

TALK("bex", "week2", {
  main: [
    IF((s) => s.day === 8, BE(`"Premiere tomorrow! Ladder predictions, ones to watch, rules quiz. I've written thirteen jokes and two of them are legal."`)),
    IF((s) => s.day > 8, BE(`"The premiere went out! Ratings were great. I'm told I said 'Storm' twenty-two times." Not remotely sorry. "It's stuck, babe. You're Storm now."`)),
    IF((s) => s.day === 8, BE(`"Chat's already calling you Storm, by the way. I may have started that."`)),
    // Wetter (übernatürlich): Schnee elektrisiert sie (Deck „Snow Day“), Hagel nicht weniger
    ...BXR("black_clover", `"Also, it's snowing. On a volcano." She holds out a palm and watches a flake sit there and not melt. "My deck has waited its whole life for this, Storm. Snow Day just surpassed its limits. Right here, right now."`, { when: BX_WX("snow"), learn: ["bex_x_snow_day"] }),
    IF(BX_WX("hail"), BE(`"Also, it's hailing. Out of a clear sky, on a tropical island." She ducks under the nearest awning and does not sound sorry. "Somebody prayed at the wrong shrine. I've seen Weathering With You. I know how this goes."`)),
    Object.assign(LEARN("bex_x_anime_refs"), { when: BX_WX("hail") }),
    NOTE("bex", "Gave you your nickname: 'Storm'. It stuck."),
    LEARN("rowan_x_storm", "bex_2"),
    TELL("bex", "rowan_x_storm"),
    { choice: [
      OPT(`"Storm's fine. I like it."`, [
        BE(`"Good, because it's done. My nicknames are like tattoos: permanent, and nobody asked."`),
        AFF("bex", 1, "Took the nickname well")]),
      OPT(`"Can I pick my own nickname?"`, [
        ...BXR("naruto", `"Nobody picks their own. That's the rule. You're not Naruto; you don't get to shout your own title at the whole village till it sticks."`),
        BE(`"Storm's good, though. You're welcome."`)]),
      OPT(`"Honestly, Storm's a bit of a stupid nickname."`, [
        BE(`"Wow. Okay." A beat. "It's on four hundred screens, but okay." She types something and deletes it. "You can't un-ring a bell, Storm. You can only sound sulky about it."`),
        AFF("bex", -1, "Called the nickname stupid")])
    ] }
  ],
  again: [BE(`"Storm! Stay interesting!"`)]
});

TODPASS("bex", [
  BE(`"Whatever happened at Fiona's fire last night, I wasn't there and it isn't news." She taps the headset; the light is dark. "I keep a list of things that aren't news. It's longer than you'd think."`), LEARN("bex_x_not_news")
]);

// ══════════════════════ PLÄTZE ══════════════════════
// Zeitfenster in Stunden (dezimal); Bedingungen nach der echten Stufe (REAL) bzw. Tag und Wochentag (Tag 1 = Montag).
const H = (a, b) => (s) => s.minutes >= a * 60 && s.minutes < b * 60;
const EP = (...e) => (s) => e.indexOf(REAL(s)) >= 0;
const DAY = (...d) => (s) => d.indexOf(s.day) >= 0;
const FROM = (d) => (s) => s.day >= d;
const DOW = (...w) => (s) => w.indexOf(((s.day - 1) % 7 + 7) % 7) >= 0;   // 0 = Montag … 5 = Samstag, 6 = Sonntag
const NOT = (f) => (s) => !f(s);
const ALL = (...f) => (s) => f.every((g) => g(s));
const FIRSTY = new Set(["georgie", "jessica", "anni", "ashton", "gideon", "magnus", "branden"]);
const TODLATE = (s) => !!(STORY.days && STORY.days.todTonight && STORY.days.todTonight(s)) && s.minutes >= 1290;
const BR_TOD1 = (s) => s.day >= 5 && s.day <= 7 && s.minutes >= 960 && s.minutes < 1050 && !s.flags["tod_invited"];   // 90-people.js, tod1
let seq = 0;
const SPOT = (id, lid, spot, ...cond) => {
  const c = ALL(...cond), tag = "g4_" + (seq++);
  STORY.talkAt.push({ id, lid, spot, tag, when: (s) => { try {
    if (FIRSTY.has(id) && TODLATE(s)) return false;
    if (id === "branden" && BR_TOD1(s)) return false;
    return !!c(s); } catch (e) { return false; } } });
};
const BOARD2 = DAY(2), BOARD8 = DAY(8), FAIR = ALL(DAY(3), H(14.5, 17));
const Q = "campus_core";
// Das Atrium (spectral__0) ist für Rowan immer zu (91-ambient.js, LOCKS); alle Tower-Plätze stehen draußen: vor dem Eingang oder auf der Terrasse.
// Georgie: abends auf der Terrasse (zählt laut Thandi nicht als „draußen“), morgens mit Jessica vor dem Eingang, mittags in der Bibliothek
SPOT("georgie", "spectral_terrace", ["spectral", 19, 43], EP("evening1"), H(18, 19.5));   // Thandi: „in bed by eight“
SPOT("georgie", "spectral_lobby", ["spectral", 35, 32], FROM(2), H(7, 8), (s) => !((s.day === 2 || s.day === 8) && s.minutes >= 450));
SPOT("georgie", "quad", [Q, 44, 33], DAY(2, 8), H(7.5, 9));
SPOT("georgie", "library", ["campus_core__0", 27, 12], FROM(2), H(11.5, 14), NOT(DAY(6)));
SPOT("georgie", "spectral_terrace", ["spectral", 22, 44], FROM(2), H(18, 19.5));
SPOT("georgie", "quad", [Q, 21, 28], FAIR);
SPOT("georgie", "cafe", ["town_north__0", 2, 11], DAY(6), H(10.5, 13.5));
SPOT("georgie", "beach_cove", ["tide", 45, 31], DAY(7), H(14, 17.5));
// Jessica
SPOT("jessica", "spectral_terrace", ["spectral", 21, 40], EP("evening1"), H(18, 21.5));
SPOT("jessica", "spectral_lobby", ["spectral", 34, 32], FROM(2), (s) => H(7, 8)(s) && !(s.day === 2 && s.minutes >= 450));   // Tag 2 ab 07:30 an der Tafel (50-orientation.js)
SPOT("jessica", "quad", [Q, 43, 25], FAIR);
SPOT("jessica", "bonfire_pit", ["commons", 43, 32], DAY(5), H(19, 22));
SPOT("jessica", "night_market", ["harbour", 38, 17], DAY(6), H(18.5, 21.5));
SPOT("jessica", "main_street", ["town_north", 42, 17], FROM(7), DOW(6), H(11, 14));   // sonntags (im Tagesplan stand sie dort auf Bex' Kachel)
// Anni
SPOT("anni", "library", ["campus_core__0", 11, 12], EP("post_placement"));
SPOT("anni", "spectral_lobby", ["spectral", 39, 31], EP("evening1"), H(18, 22));
SPOT("anni", "library", ["campus_core__0", 11, 12], FROM(2), H(12, 14), NOT(DAY(6, 7)));   // mittags (Lücke im Tagesplan): Regelhefte nach Ausgabe
SPOT("anni", "quad", [Q, 23, 33], FAIR);
SPOT("anni", "night_market", ["harbour", 30, 17], DAY(6), H(19, 21.5));
// Ashton
SPOT("ashton", "spectral_terrace", ["spectral", 26, 40], EP("evening1"), H(18, 23));
SPOT("ashton", "quad", [Q, 27, 35], FAIR);
SPOT("ashton", "bonfire_pit", ["commons", 48, 32], DAY(5), H(19, 22));
SPOT("ashton", "main_street", ["town_north", 44, 16], DAY(6), H(13, 17));
SPOT("ashton", "beach_cove", ["tide", 52, 28], DAY(7), H(14, 17));
// Gideon
SPOT("gideon", "quad", [Q, 42, 31], EP("post_placement"));
SPOT("gideon", "spectral_terrace", ["spectral", 33, 42], EP("evening1"), H(18, 22.5));
SPOT("gideon", "quad", [Q, 21, 37], FAIR);
// Magnus
SPOT("magnus", "spectral_lobby", ["spectral", 31, 27], EP("post_placement"));
SPOT("magnus", "quad", [Q, 44, 32], EP("evening1"), H(18, 22));
SPOT("magnus", "quad", [Q, 45, 32], DAY(2, 8), H(7.5, 9));
SPOT("magnus", "quad", [Q, 45, 28], FAIR);
SPOT("magnus", "card_shop", ["town_north__2", 7, 13], DAY(6), H(12, 17.5));
// Branden (ab sieben muss er drinnen sein; am Bonfire-Abend bis halb neun, dann holt ihn Thandi)
SPOT("branden", "spectral_lobby", ["spectral", 36, 35], EP("evening1"), H(18, 19));
SPOT("branden", "spectral_lobby", ["spectral", 36, 35], FROM(2), H(18, 19));
SPOT("branden", "quad", [Q, 46, 29], FROM(2), H(11, 14), NOT(DAY(6)));
SPOT("branden", "quad", [Q, 47, 33], FAIR);
SPOT("branden", "bonfire_pit", ["commons", 44, 36], DAY(5), H(19, 20.5));
SPOT("branden", "arcade", ["harbour__2", 6, 10], DAY(6), H(12, 15.5));
SPOT("branden", "beach_cove", ["tide", 50, 32], DAY(7), H(14, 17.5));
// Zeynep (Tag 1 bis ~17:45 im Dome, 90-people.js)
SPOT("zeynep", "duel_terraces", ["campus_west", 54, 46], EP("evening1"), H(18, 22));
SPOT("zeynep", "quad", [Q, 42, 32], DAY(2), H(7.5, 9));
SPOT("zeynep", "quad", [Q, 42, 32], FROM(8), DOW(0), H(7.5, 8.75));
SPOT("zeynep", "quad", [Q, 24, 31], FAIR);
SPOT("zeynep", "harbor", ["harbour", 38, 36], FROM(6), DOW(5), H(12.5, 17));
// Willas (Tag 1 bis 18:00 am Tor, 91-ambient.js)
SPOT("willas", "bar", ["harbour", 49, 16], EP("evening1"), H(18, 23));
SPOT("willas", "quad", [Q, 46, 27], FAIR);
SPOT("willas", "bonfire_pit", ["commons", 49, 34], DAY(5), H(19, 22));
SPOT("willas", "harbor", ["harbour", 24, 19], DAY(6), H(11, 16));
SPOT("willas", "commons_kitchen", ["commons__0", 7, 5], FROM(7), DOW(6), H(15, 18));
// Bex (Tag 1 bis 18:00 vor dem Studio, 91-ambient.js)
SPOT("bex", "broadcast_studio", ["campus_east", 34, 17], EP("evening1"), H(18, 23));
SPOT("bex", "quad", [Q, 41, 25], FAIR);
SPOT("bex", "beach_cove", ["tide", 40, 29], DAY(7), H(14, 17));
})(defineWorld,defineScene);
</script>
