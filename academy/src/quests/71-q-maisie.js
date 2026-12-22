<script>/* 71-q-maisie.js */
// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════════
// FIGUREN-QUEST: MAISIE — „Ordinary Light“ (QUESTS.md › Maisie; Rahmen 70-quests.js). Mitten in einer Aufzeichnung von The Top Deck stirbt
// der Studiotisch; die Creatures kippen als flache Scheiben um. Gani gibt Maisie zehn Tage bis zur Live-Sendung: „Fix it. Don't improve
// it. And not projector four.“ Maisie repariert ihn so, dass sich zum ersten Mal auf der Insel eine Creature bewegt: ihr eigener
// Debt-O-Tron Model Scrap Plow. Kanon des gewöhnlichen Lichts: kein Teil macht Licht fest, das Ende ist ein Fast („Not yet.“).
// Kein Fehlschlag. Der Tisch und seine Teile sind das geschlossene Modul STORY.studiotable (71-q-maisie-table.js), Junhos Takt-Prüfung das
// geschlossene Modul STORY.frames (71-q-maisie-frames.js). Szenen q_maisie_…, Flags/Vars q_maisie_…. KEIN Questlog, keine Toasts.
//
// WANN: Start Tag 21–56 an einem Wochenendmorgen (Sa/So 08:30–10:30), Rowan an einem Ort auf dem Campus; Maisie holt ihn mit der
//   Kabeltrommel als Publikum ins Broadcast Studio. Sendung: der erste Dienstag/Freitag 9–13 Tage später (Top Deck live, Tür 18:30; gibt es dort keinen, der nächste bis 17 Tage),
//   höchstens Tag 66 (Ausgangssperre ab 67, O-231); nicht an Tagen mit eigenem Abendprogramm (23 Sturm, 26 the bang, 37 (Probe am
//   Abend von Freyas Feuer 36), 40 incident_1, 44 Nathans Geburtstag, 47 Prüfungen, 54 Night of Masks, 58 Baylees Geburtstag, 61 Board-Delegation);
//   Probenacht am Vorabend nicht in den Nächten 15/17 (Viktors Ruinen), 25 (umb_door), 36, 60 (Sturmwarnung). Möglich: Start 21 → 30,
//   34/35 → 51 (44 wäre Nathans Geburtstag, Kuchen um 19 Uhr: die Sendung rückt auf den nächsten Sendetag nach den Prüfungen, Gani nennt
//   die längere Frist), 41/42 → 51, 55/56 → 65 (Tomis Geburtstag: erst die Sendung, danach sein Abend auf den Stufen von Bungalow 5, den
//   Maisie nennt; Marrow-Fassung; die Probe am Abend 64 liegt nach dem Industry Talk, der gegen 20:30 endet). Spielgestalter 18.12.2026, O-253.
//   Maisie ist nie Wirtin des Visitors (UP/NOT_HOST; Rahmen sperrt).
// ABLAUF
//   Start q_maisie_start (Stufe 1): Kabeltrommel („Hold that a sec“), Studio, der Tisch stirbt, Gani: „Fix it. Don't improve it. And not
//     projector four.“ Bex bucht Rowan gegen Maisie für die Live-Sendung. Tisch tot (STORY.studiotable Zustand 1).
//   Idee q_maisie_idea (am selben Abend 19:00–21:15 an der Werkbank auf der Veranda von Bungalow 4; verpasst: Option „About the studio
//     table…“): Die Creatures stehen still, weil niemand die Bilder dazwischen gezeichnet hat. Sie braucht einen Tisch, der schnell genug
//     umschaltet, Licht, jemanden, der die Bewegung zeichnet; der erste wird ihr Scrap Plow. Teile nur technisch beschrieben (Knobeln).
//     Termin der Probe: Vorabend der Sendung, 22 Uhr, Studio (Kalender). Stufe 2.
//   STUFE 2, die zehn Tage (mehr Wege als Zeit):
//     Teile (STORY.studiotable.take): Motor bei Merrick (Markt Mi/Sa 08–14, Kinoprojektor neben der roten Bude; 30 SC, 20 SC mit
//       „Merrick Sloane, honest man“ auf Sendung), Lötzinn im Campus Store (Stelle am Tresen, 6 SC; oder ihre Solder Reel / Solder
//       Wire aus Rowans Taschen), tote Scanner bei Dex („Depends who's asking.“ — für Maisie umsonst), Prisma bei Silas (nur höflich
//       gefragt, aus der Kiste im Leuchtturm; unhöflich: „I'll not.“, an dem Tag nicht noch einmal). Hinweise: Gani (Motor), Tomi (alles,
//       was fehlt; will die Hälfte von Bex' Honorar, Kanon: sie teilen alles genau), die Sprites selbst.
//     Bewegung: Wren zeichnet die Zwischenbilder (Fragen nach Bildzahl und Gefühl; fertig zwei Tage später), Junho prüft den Takt
//       (Rätsel STORY.frames; erst mit Wrens Blättern). Wren legt heimlich ein neuntes Blatt dazu (der Gruß).
//     Strom: Keoni (Hinweis: das Studio hängt am Kreis der Domes), Helical lässt sie in die Anlage („Make it move. That's plenty for one
//       year.“; wechselt das Thema bei festem Licht).
//   PROBENACHT q_maisie_night (Vorabend der Sendung, ab 21:45; Maisie holt Rowan in den Commons, sonst im Studio): zwei Schritte, die
//     Sicherung fliegt; sie will sie „for one minute“ überbrücken und Projektor vier nehmen. Rowan: Nein mit Grund (Kabeltrommel,
//     Vorhänge, mit maisie_7 die Schutzvorrichtung ihres Vaters) → sie hört auf, baut den Strombegrenzer, halbe Helligkeit, beste
//     Zuneigung; nur „Don't.“ → sie macht es trotzdem; die Lampe halten → ebenso. Durchgebrannt: Brücke glüht, Projektor vier raucht,
//     Ganis Kopfhörer schmilzt am Haken, niemandem passiert etwas; Maisie sitzt lange am Boden, baut den Begrenzer doch; Gani −1 („Don't“)
//     bzw. −2 (Lampe). Verpasst: sie tut es allein (q_maisie_night = "alone"), erzählt es am nächsten Tag. Stufe 3.
//   SENDUNG q_maisie_show (Sendetag 18:10–19:10; Maisie holt Rowan auf dem Campus): Scrap Plow für die Kamera, er läuft (flüssig mit
//     Wren und Junho, ruckelnd nur mit Wren, hölzern ohne; fehlende Teile, fehlende Anlage erzählt); Bex vergisst einen Satz lang zu
//     reden. Duell gegen Maisies eigenes Deck „Overdraft Mk. III“ (academy_maisie: Kent, Kazena, Vena, Debt-O-Trons; Gani sagt „no
//     credit on live telly“, sie bringt es trotzdem), normale Regeln, Skills gelten, mustWin: false. Matchup CPU gegen CPU (PP_TRAIN,
//     horizon 2) gegen Rowans Startdeck „Gather That Storm!“ (Messung 16.12.2026): Maisie 77 von 200, Rowan 61,5 % (Ziel 55–70 %).
//     Bis 16.12.2026 lief hier die Quest-Fassung „Live Wire“ (Steam Dwarfs), weil die CPU nicht ins Minus ging; das ist behoben
//     (Leitplanke cards/effects/_leitplanke-debt-o-tron.js). Während der Partie steht der Plow vom Probelauf am Rand (PLOW_WATCH). Ende: der Plow
//     dreht den Kopf zu Maisie und hebt einen Arm (nur mit Wrens Blättern), Maisies Hand geht durchs Licht: „Not yet.“, dann leiser. Ab
//     Tag 61 steht Marrow hinten, klatscht nicht und fragt nach der Linse. Andenken „Maisie's Fuse“ (Etikett nach der Probenacht),
//     QUEST.finish (Skill „Overdraft“), Flag maisie_table, Zähler maisie_table_stage = 1.
//   Wrens Blätter nie abgeholt (O-268): Wren bringt sie am Sendetag selbst (Flag q_maisie_wren_self, Maisie sagt es einmal); der Plow läuft
//     mit ihrem Lauf, ungeprüft (Haken), und das neunte Blatt wirkt trotzdem.
//   Zu spät (ab 19:10 im Studio): q_maisie_show_late, Rowan sieht von hinten Bex in seinem Stuhl (Flag q_maisie_show_late), sonst wie verpasst.
//   Verpasst: am Morgen danach Stufe 4, Option „How did the show go?“ (q_maisie_after); nach sieben Tagen endet die Quest still
//     (q_maisie_owed), die Sicherung wartet auf die Frage.
// GELESEN: met_*, <id>_hollowed, memories_back_<id>, KNOWS maisie_7/maisie_6/maisie_x_plant_grate, Gegenstände Solder Reel/Solder Wire.
// NEUE FLAGS: q_maisie_idea_seen, q_maisie_merrick_air, q_maisie_silas_ok, q_maisie_wren, q_maisie_frames, q_maisie_junho,
//   q_maisie_junho_asked, q_maisie_keoni, q_maisie_plant, q_maisie_tomi, q_maisie_tomi_yes, q_maisie_gani_hint, q_maisie_limiter,
//   q_maisie_night_alone, q_maisie_alone_told, q_maisie_gani_told, q_maisie_show_seen, q_maisie_show_missed, q_maisie_ended,
//   q_maisie_owed, q_maisie_show_late, q_maisie_prep_told, q_maisie_wren_self, maisie_table; Vars q_maisie_d0, q_maisie_show, q_maisie_night, q_maisie_why, q_maisie_wren_day, q_maisie_feel (prägt den Lauf in der Sendung), q_maisie_silas_no,
//   maisie_fuse, maisie_table_stage.
// NEUE FAKTEN: data/knowledge/k86-q-maisie.json. NEUER GEGENSTAND: „Maisie's Fuse“ (sprites-items.js, Text nach vars.maisie_fuse).
// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════════
(function(world, scene){
const W = STORY.world, Q = STORY.quest, T = STORY.studiotable, FR = STORY.frames;
const ID = "maisie";
const F = (k) => (s) => !!(s.flags || {})[k], NF = (k) => (s) => !(s.flags || {})[k];
const AND = (...f) => (s) => f.every(g => g(s)), OR = (...f) => (s) => f.some(g => g(s)), NOT = (f) => (s) => !f(s);
const V = (s, k) => (s.vars || {})[k];
const AL = (id) => (typeof DATA !== "undefined" && DATA.alias && DATA.alias[id]) || undefined;
const SAY = (id, text, o) => { const st = Object.assign({ say: id, text }, o || {});
  if (!("alias" in st)) Object.defineProperty(st, "alias", { enumerable: true, configurable: true, get: () => AL(id) }); return st; };
const ME = (t) => ({ say: "rowan", text: t });
const N = (t, o) => Object.assign({ text: t }, o || {});
const OPT = (t, steps, o) => Object.assign({ text: t, steps: (t.charAt(0) === "\"" ? [ME(t)] : []).concat(steps || []) }, o || {});
const SET = (k, v) => ({ run: (s) => { s.vars = s.vars || {}; s.vars[k] = typeof v === "function" ? v(s) : v; }, _h: ["set", k] });
const MA = (t, o) => Object.assign({ say: "maisie", text: t }, o || {});
const SI = (t, o) => Object.assign({ say: "silas", text: t }, o || {});
const BX = (t, o) => SAY("bex", t, o);
const GA = (t, o) => SAY("gani", t, o);
const WR = (t, o) => SAY("wren", t, o);
const JU = (t, o) => SAY("junho", t, o);
const HE = (t, o) => SAY("helical", t, o);
const KE = (t, o) => SAY("keoni", t, o);
const DX = (t, o) => SAY("dex", t, o);
const MK = (t, o) => SAY("merrick", t, o);
const TO = (t, o) => SAY("tomi", t, o);
const RUN = (s) => Q.running(s, ID);
const STG = (s) => Q.stage(s, ID);
const AT_STAGE = (...n) => (s) => RUN(s) && n.indexOf(STG(s)) >= 0;
const MIN = (h, m) => h * 60 + (m || 0);
const NOT_HOST = (id) => (s) => { try { return !!(s.flags || {})["memories_back_" + id]
  || !(s.day >= 27 && typeof STORY.visitorHost === "function" && STORY.visitorHost(s) === id); } catch (e) { return true; } };
const UP = (id) => (s) => !(s.flags || {})[id + "_hollowed"] && NOT_HOST(id)(s);
const MET_ = (id) => (s) => !!(s.flags || {})["met_" + id];
const KN = (k) => (s) => KNOWS(s, k);
const HAS = (n) => (s) => ((s.items || {})[n] || 0) > 0;
const FUSE = "Maisie's Fuse";
const DAYS_ = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const DOW = (d) => ((d - 1) % 7 + 7) % 7;                       // 0 = Montag (Tag 1), 1 = Dienstag, 4 = Freitag, 5 = Samstag
const DAYNAME = (d) => DAYS_[DOW(d)];
const cap = (t) => t ? t.charAt(0).toUpperCase() + t.slice(1) : t;
// Steht Rowan in einem Raum (nicht im Freien)? openAir aus _tail.html; ohne Karte (Prüfwerkzeuge) gilt draußen
const INDOORS = (s) => { try { return typeof openAir === "function" && !openAir(s.location); } catch (e) { return false; } };

// ═══════════════ Tage ═══════════════
// Sperrtage für den Start wie in 71-q-livvie.js (Bibel-Kalender) und die Night of Masks; Sendetage und Probenächte siehe Kopf
const BLOCK = new Set([12, 19, 20, 23, 26, 27, 47, 48, 49, 54]);
// 44: Nathans Geburtstag (Kuchen 19:00 in Mamas Küche, alles vor 20 Uhr) verträgt keine Sendung davor; 65 (Tomis Geburtstag) bleibt
// erlaubt, weil sein Abend nach der Sendung weiterläuft (Zählen auf den Stufen von Bungalow 5 ab 19:45, Strand 22:15). OPEN O-253.
const NO_SHOW = new Set([23, 26, 37, 40, 44, 47, 54, 58, 61]);
const NO_REH = new Set([15, 17, 25, 36, 60]);
const LAST_SHOW = 66;
const SHOWDAY = (d) => DOW(d) === 1 || DOW(d) === 4;
const SHOW_OK = (x) => SHOWDAY(x) && !NO_SHOW.has(x) && !NO_REH.has(x - 1) && !BLOCK.has(x) && x <= LAST_SHOW;
// Fällt in die zehn Tage kein Sendetag, rückt die Sendung auf den nächsten (Spielgestalter 18.12.2026, O-253: Start 34/35 → statt 44
// Nathans Geburtstag die Sendung am Dienstag nach den Prüfungen, Tag 51; Gani nennt die längere Frist, LONG)
const SHOW_OF = (d) => { for (let x = d + 9; x <= d + 17; x++) if (SHOW_OK(x)) return x; return 0; };
// Nur für den Entwickler-Start außerhalb des Fensters: der nächste Dienstag/Freitag ab drei Tagen
const SHOW_ANY = (d) => { for (let x = d + 3; x <= d + 9; x++) if (SHOWDAY(x)) return x; return d + 3; };
const WEEKEND = (d) => DOW(d) === 5 || DOW(d) === 6;
const START_WIN = (s) => WEEKEND(s.day) && s.minutes >= MIN(8, 30) && s.minutes < MIN(10, 30);
const START_OK = (s) => s.day >= 21 && s.day <= 56 && WEEKEND(s.day) && !BLOCK.has(s.day) && !!SHOW_OF(s.day) && UP(ID)(s);
const SHOW = (s) => V(s, "q_maisie_show") || 0;
const REH = (s) => SHOW(s) - 1;
const LIVE_WHEN = (s) => { const d = SHOW(s) - s.day; return d <= 6 ? "on " + DAYNAME(SHOW(s)) : "a week on " + DAYNAME(SHOW(s)); };
// Mehr als zwei Wochen bis zur Sendung (nur Start 34/35 → Tag 51, über die Zwischenprüfungen 47–49 hinweg)
const LONG = (s) => SHOW(s) - (V(s, "q_maisie_d0") || s.day) > 13;
// Die zehn Tage: Teile, Bilder, Strom gehen bis zum Nachmittag des Sendetags
const OPEN_ = (s) => AT_STAGE(2, 3)(s) && s.day <= SHOW(s) && !(s.day === SHOW(s) && s.minutes >= MIN(18));
const NIGHT_OPEN = (s) => AT_STAGE(2)(s) && s.day === REH(s);
const SHOW_OPEN = (s) => AT_STAGE(3)(s) && s.day === SHOW(s);
const NIGHT = (s) => V(s, "q_maisie_night") || "";
const TOMI_BDAY = (s) => s.day === 65 && UP("tomi")(s);     // Tomis Geburtstag (Bibel bday_tomi: Tombola 18:30, Zählen 19:45, Strand 22:15)
const BURNT = (s) => ["dont", "held", "alone"].indexOf(NIGHT(s)) >= 0;
const WREN = F("q_maisie_frames"), JUNHO = F("q_maisie_junho"), PLANT = F("q_maisie_plant");
// O-268 (Spielgestalter 18.12.2026): Hat Rowan Wren gefragt, die Blätter aber nie abgeholt, bringt Wren sie am Sendetag selbst zu Maisie.
// Der Plow läuft dann mit Wrens Lauf (ungeprüft, also mit Haken); Rowans Abholung samt dem neunten Blatt bleibt verpasst.
const WREN_SELF = { run: (s) => { s.flags = s.flags || {}; if (s.flags["q_maisie_wren"] && !s.flags["q_maisie_frames"] && UP("wren")(s)) { s.flags["q_maisie_frames"] = true; s.flags["q_maisie_wren_self"] = true; } } };
const HASP = (p) => (s) => T.has(s, p), MISSP = (p) => (s) => !T.has(s, p);
const START_LOCS = new Set(["commons_beach", "commons_room", "commons_kitchen", "chuck_workshop", "design_lab", "quad", "campus_store", "student_lounge",
  "broadcast_studio", "cafeteria", "main_gate", "library", "duel_terraces"]);
const SHOW_LOCS = new Set([...START_LOCS, "great_arena", "gym", "theatre", "trial_dome", "rare_lobby", "spectral_lobby", "commons_shore", "pool"]);
// Probenacht: überall auf dem Campus und in den Commons. Das Studio ist nachts abgeschlossen (91-ambient.js, LOCKS campus_east__1); wer
// dem Kalender folgt und vor der Studiotür steht, behält als Ort den letzten Platz im Freien (followPlace in _tail.html) — auch dort
// holt Maisie ihn ab (Gegenlesen 15.12.2026; vorher nur Commons, Lounge, Lab, Studio: vor der Tür verpasste Rowan die Nacht).
// Spieltest 15.12.2026: dazu die übrigen Campus-Orte, an denen Rowan abends stehen kann (South Walk mit dem Bandstand zwischen Commons und
// Campus, Klippenweg, Spectral Terrace, Bootshaus und Anleger am Tor, Spa, Musikraum, Archiv, Krankensaal); vorher verpasste er dort die Nacht.
const NIGHT_LOCS = new Set([...SHOW_LOCS, "bonfire_pit", "job_board", "library", "infirmary", "clock_tower", "greenhouse", "rare_common_room", "commons_laundry",
  "w_bandstand", "cliff_path", "spectral_terrace", "boathouse", "ferry_dock", "spa", "music_room", "card_archive", "infirmary_ward", "w_cliff_lookout",
  "w_headland_light", "w_breakwater_end"]);

// ═══════════════ Anmelden ═══════════════
Q.def(ID, {
  title: "Ordinary Light",
  start: "q_maisie_start",
  window: START_OK,
  cheat: (s) => {
    if (s.day < 21) s.day = 21;
    while (!START_OK(s) && s.day < 56) s.day++;
    s.minutes = MIN(9);
    s.flags = s.flags || {}; s.flags.met_maisie = true; s.flags.met_bex = true;
  }
});

// ═══════════════ Start: der Studiotisch stirbt (Broadcast Studio) ═══════════════
scene("q_maisie_start", {
  steps: [
    QUEST.begin(ID), QUEST.stage(ID, 1),
    SET("q_maisie_d0", (s) => s.day), SET("q_maisie_show", (s) => SHOW_OF(s.day) || SHOW_ANY(s.day)),
    { show: "maisie" },
    N((s) => s.location === "commons_room" ? "Somebody kicks the door of bungalow seven twice, politely. It's Maisie, with a cable drum on her hip and a roll of gaffer tape round her wrist like a bracelet."
      : "Maisie comes round the corner at a trot, with a cable drum on her hip and a roll of gaffer tape round her wrist like a bracelet."),
    MA(`"Rowan! Champion. Hold that a sec."`),
    N("She hands you the drum. It's heavier than it looks; everything she carries is."),
    MA(`"Bex is taping the weekend game for the Top Deck, and the studio table's been coughing since Thursday. I'm on standby. Standby wants company, or it gets bored and wanders off."`),
    { choice: [
      OPT(`"Lead the way."`, [MA(`"That's the spirit. Mind the cable, love. It's live. Well. It's lively."`)]),
      OPT(`"Coughing how?"`, [MA(`"It's meant to hum. It's not meant to hum like THAT."` ), MA(`"A low note under the proper one. Like a fridge with summat on its mind."`), AFF(ID, 1, "Asked how it works")]),
      OPT(`"Do I get paid for standby?"`, [MA(`"You get to watch. That's better than paid. Ask me dad."`)])
    ] },
    { goto: "broadcast_studio", travel: 5 },
    { show: ["bex", "maisie"] },
    N("The Broadcast Studio smells of warm dust and coffee. Bex sits at the desk in her cat-eared headset. On the studio table in the middle of the room, two Rare Hall second-years are halfway through a game, and their Creatures stand on the glass in flat slices of light."),
    BX(`"And we're back. Chat, if you just joined us, this is the part where somebody makes a mistake on camera and I talk about it for a week."`),
    N("Then the table hums a note lower, and every light on it goes out at once."),
    { sfx: "debuff" },
    T.setPhase(1),
    N("The two Creatures stay up for a breath, flat as playing cards held on their edges. Then they topple over and lie on the glass like dropped coins."),
    BX(`"…Chat, that was not a play."`),
    N("The ON AIR lamp clicks off. One of the second-years says a word you couldn't put on a stream."),
    { show: "gani", for: 3 },
    N((s) => (s.flags || {}).met_gani ? "Gani comes in from the gallery with his headset round his neck, counting something under his breath. He looks at the table the way you'd look at a dog that has bitten somebody."
      : "A young man in black comes in from the gallery with a headset round his neck, counting something under his breath. He looks at the table the way you'd look at a dog that has bitten somebody."),
    MET("gani", "Gani Villaluz"),
    GA(`"Dead. Not resting. Dead."`),
    { show: "maisie", for: 4 },
    N("He turns to Maisie."),
    GA((s) => LONG(s) ? `"We're live the ${DAYNAME(SHOW(s))} after midterms. ${cap(WORDS(SHOW(s) - s.day))} days. Nobody watches anything in midterm week."`
      : `"We're live ${LIVE_WHEN(s)}. Ten days, near enough."`),
    GA(`"Fix it. Don't improve it. And not projector four."`),
    N("He doesn't point. He doesn't have to. At the end of the row of projectors stands a fourth, on its own by the wall, with a yellow note taped flat on top: NOT FOUR. —G."),
    MA(`"Fix it. Don't improve it. Not four." She says it back like a part number. "Aye. Course."`),
    { think: "She's already looking at the table as if it owes her an apology. She's going to improve it." },
    BX(`"If it's fixed by the live, I want a game on it. A whole one. Gani says a table's only fixed when it gets through a whole game under load."`),
    GA(`"Gani does say that."`),
    BX(`"So." She points her pen at you. "Storm. You, against the girl who fixed it. Live. Chat will lose its mind."`),
    { choice: [
      OPT(`"I'm in."`, [BX(`"Love that for us."`)]),
      OPT(`"Against Maisie?"`, [MA(`"Don't look so worried, love. Me robots run on credit. You'll be fine right up until the bill comes."`)]),
      OPT(`"Ask me nicely."`, [BX(`"Pretty please, with the whole of chat on top."`), N("Gani, behind her, rolls his eyes so slowly it's nearly a stage direction.")])
    ] },
    MA(`"Come by the bench tonight, after supper. I'll show you summat."`),
    LEARN("bex_1", "gani_1", "gani_x_not_four", "maisie_x_q_table_died"),
    TELL(ID, "rowan_x_q_maisie_booked"), TELL("bex", "rowan_x_q_maisie_booked"),
    Object.assign(NOTE(ID, "The studio table died on camera. Gani gave her ten days: \"Fix it. Don't improve it. And not projector four.\" She said \"Aye. Course.\""), { when: NOT(LONG) }),
    Object.assign(NOTE(ID, "The studio table died on camera. Gani gave her until after midterms: \"Fix it. Don't improve it. And not projector four.\" She said \"Aye. Course.\""), { when: LONG }),
    NOTE("gani", "Stage manager and projection chief; the studio's projectors are his too. Projector four has his note on it: NOT FOUR. —G."),
    NOTE("bex", "Booked you live on The Top Deck against Maisie, on the studio table, once it's fixed."),
    { time: 30 }
  ]
});

// ═══════════════ Die Idee (Werkbank, Veranda von Bungalow 4) ═══════════════
const IDEA_STEPS = (late) => [
  { show: "maisie" },
  late ? N("Maisie has the studio table's control board across her knees and a soldering iron in its stand beside her. She clears a corner of the bench for you with her elbow.")
    : N("On the porch of bungalow four the workbench has been cleared right down to the wood, which you have never seen before. Laid out on it in a row: the studio table's control board, a coil of wire, three dead projector lamps, and one card, face up."),
  late ? N("On top of the board lies a single card, face up: Debt-O-Tron Model Scrap Plow.") : N("Debt-O-Tron Model Scrap Plow. A gray box of a robot on tracks, with a plow blade, a face and two arms."),
  MA(`"Every Creature on every table on this island stands still, love. Have you noticed? They stand there and flicker, and when one attacks, it slides. Like a cardboard cutout on a string."`),
  MA(`"The big ones over the arena don't count. That's a film, is that. Somebody pressed play. I mean one that walks 'cause you've told it to, in a game."`),
  MA(`"It's not the light. It's the pictures. The table shows every Creature as one picture, because nobody ever drew the ones in between."`),
  { choice: [
    OPT(`"The ones in between?"`, [
      MA(`"A walk's a lot of pictures. Foot up, foot forward, foot down, weight over. Flick through 'em fast and you get a walk. Like the corner of a schoolbook."`),
      MA(`"Island's got the first picture and the last. Nowt in the middle."`),
      AFF(ID, 1, "Asked how it works"), LEARN("maisie_like_4")]),
    OPT(`"So draw them."`, [MA(`"I can draw a spanner, love. I can't draw a walk. I've tried. It came out like a filing cabinet falling downstairs."`)]),
    OPT(`"Gani said fix it. Not improve it."`, [MA(`"And I'm fixing it. Fixing it so it doesn't break the same way twice."` ), N("She doesn't look up. That's the whole answer.")])
  ] },
  MA(`"Three things. A table that switches fast enough. A light bright enough. And somebody who can draw a walk."`),
  N("She taps the card."),
  MA(`"And the first Creature that ever gets up and walks across a table is going to be mine. The Scrap Plow. He's got a face, and arms. You want summat with arms for a first go."`),
  LEARN("maisie_x_q_inbetween", "maisie_x_q_plow_first", "maisie_3"),
  MA(`"For the switching, a projector motor. An old one, the film sort, with a shutter wheel on it. Nobody's made one in forty year."`),
  MA(`"Solder. The good stuff, on the red reel. And eyes for the table: card scanners. Dead's fine, I'll wake 'em. Somebody on this island keeps dead ones, I'd put money on it."`),
  MA(`"And glass. Cut glass, a proper prism, to throw the light where I want it and not where it falls."`),
  MA(`"Then the power. Keoni wired me porch lovely, and it still won't run a studio table. Not for a whole game."`),
  MA(`"The drawing I can't do. The checking I can't do either: one picture out of place and the whole walk limps, and I won't see it. I see wires."`),
  { think: "A motor, solder, scanners, a prism. Somebody who draws. Somebody who checks. Power. And ten days.", when: NOT(LONG) },
  { think: "A motor, solder, scanners, a prism. Somebody who draws. Somebody who checks. Power. And midterms in the middle of it.", when: LONG },
  MA((s) => `"Night before the show I'll want the studio for a proper run. ${DAYNAME(REH(s))}, ten o'clock. You'll come?"`),
  { choice: [
    OPT(`"I'll be there."`, [MA(`"Ta, love."`)]),
    OPT(`"Ten's late."`, [MA(`"Ten's when the studio's empty. Gani goes home at nine and counts the lamps on his way out."`)])
  ] },
  { flag: "q_maisie_idea_seen" },
  { run: (s) => { if (AT_STAGE(1)(s)) QUEST.stage(ID, 2).run(s); } },
  NOTE(ID, "Wants the island's first walking Creature to be her own Scrap Plow. Needs a motor, solder, scanners, a prism, somebody who draws, somebody who checks, and power."),
  { time: late ? 5 : 20, talk: !!late }
];
scene("q_maisie_idea", { background: "commons_beach", endAt: "@stay", steps: IDEA_STEPS(false) });
scene("q_maisie_idea_talk", { steps: IDEA_STEPS(true) });

// ═══════════════ Teile: der Tresen im Campus Store (Lötzinn) ═══════════════
scene("q_maisie_solder", {
  steps: [
    N("Under the glass of the counter, between the batteries and the bootlaces, sits a red reel of solder wire. GOOD STUFF, says a handwritten tag. Six coins."),
    { choice: [
      OPT("Buy it for Maisie.", [{ coins: -6 }, T.take("solder"),
        N("You drop it on her bench on the way past. She'll know what it's for. She'll know what it's for from twenty yards."),
        AFF(ID, 1, "Brought the good solder")], { when: (s) => (s.coins || 0) >= 6 }),
      OPT("Leave it.", [])
    ] },
    { talk: true, time: 2 }
  ]
});

// ═══════════════ Probenacht (Vorabend der Sendung, Studio) ═══════════════
const PARTS_TXT = (s) => {
  const out = [];
  out.push(T.has(s, "motor") ? "Merrick's motor sits where the old one was, its shutter wheel ticking over." : "The old motor is still in, ticking like a tired clock.");
  out.push(T.has(s, "scanners") ? "Dex's scanners are bolted under the glass, three red lights, all lit." : "Under the glass the old card reader blinks, a beat behind.");
  out.push(T.has(s, "prism") ? "The prism from the lighthouse sits in a clamp over the lens." : "Over the lens there is a clamp with nothing in it.");
  return out.join(" ");
};
const STEP_TXT = (s) => WREN(s) && JUNHO(s) ? "Then it takes a step. A real one: the treads roll, the front arm swings, the body dips and comes up again. Then another."
  : WREN(s) ? "Then it takes a step: a good one, then a little hitch, like a skipped record, then a good one again."
  : "Then it moves, in three poses one after another, like a toy being moved by somebody's hand.";
scene("q_maisie_night", {
  steps: [
    { show: "maisie" },
    { when: (s) => s.location !== "broadcast_studio", ...N((s) => s.location === "commons_room" ? "A knock on the door of bungalow seven. Maisie, goggles pushed up, a flashlight in her teeth that she takes out to talk."
      : INDOORS(s) ? "Maisie puts her head round the door, goggles pushed up, a flashlight in her teeth that she takes out to talk."
      : "Maisie finds you in the dark at a trot, goggles pushed up, a flashlight in her teeth that she takes out to talk.") },
    { when: (s) => s.location !== "broadcast_studio", ...MA(`"Rowan. Studio. Bring your hands."`) },
    { when: (s) => s.location !== "broadcast_studio", goto: "broadcast_studio", travel: 8 },
    { show: "maisie" },
    N("The studio at night: the monitors dark, the ON AIR lamp dark, one work light on a stand. The studio table has its side panel off and its insides on show."),
    N(PARTS_TXT),
    { when: PLANT, ...N("A fat gray cable runs from the table to a hatch in the floor and down to the plant under the domes. Helical's padlock hangs open on the hatch.") },
    { when: NOT(PLANT), ...N("The cable runs out under the door to the junction box between the domes, which is not where it's meant to go. She has blown Keoni's fuse on the porch twice this week, she says, cheerfully, so now it's the domes' turn.") },
    { when: AND(WREN, JUNHO), ...N("Above the bench Wren's eight sheets are pinned in a row, in Jun-ho's order, every rivet going the same way.") },
    { when: AND(WREN, NOT(JUNHO)), ...N("Above the bench Wren's eight sheets are pinned in a row, in the order they came out of the folder.") },
    { when: NOT(WREN), ...N("Above the bench, three sheets in Maisie's own hand: the Scrap Plow standing, leaning, standing. The treads are drawn very well. The rest is a spanner with ambitions.") },
    MA(`"Right. First run."`),
    N("She lays the Scrap Plow card on the glass. The table hums. The Plow stands up out of the light, gray and boxy, and its yellow eyes come on."),
    N(STEP_TXT),
    { sfx: "elem_lightning" },
    N("Then a crack like a cap gun from the side panel, and everything goes dark."),
    MA(`"Fuse." In the dark she sounds delighted. "Two steps, love. TWO STEPS."`),
    N("Her flashlight comes on. She has the side panel open before your eyes catch up, and a cartridge fuse between her fingers, black at one end."),
    MA(`"It wants projector four for the full walk, and more than this little lad lets through." She holds up the fuse. "So I bridge it. One minute. One run. Then I put it back like it never happened."`),
    N("She already has a bit of copper wire in her other hand."),
    { choice: [
      OPT(`"No. And here's why."`, [{ choice: [
        OPT(`"That cable drum's still coiled up. Coiled cable cooks."`, [
          N("She looks at the drum. Fifty feet of cable, wound tight, warm when you put your hand on it."),
          MA(`"…Coiled cable cooks." Flat. "It does. I'd have said that to anybody else, and I'd have been right."`),
          SET("q_maisie_why", "drum")]),
        OPT(`"Look at this room. It's all curtains and carpet."`, [
          N("She looks: the blackout drapes, the carpet tiles, the stack of foam behind the desk."),
          MA(`"I've set fire to Fiona's curtains twice. You'd think I'd know a curtain when I saw one."`),
          SET("q_maisie_why", "drapes")]),
        OPT(`"Your dad's press had a guard on it. For a reason."`, [
          N("She doesn't say anything for a long moment. The copper wire turns over once in her fingers."),
          MA(`"He had the guard off once. Just the once. He were late on a job."` ),
          MA(`"…Aye. Fair."`),
          SET("q_maisie_why", "dad"), AFF(ID, 1, "Said the true reason")], { when: KN("maisie_7") })
      ] }]),
      OPT(`"Don't."`, [
        MA(`"Don't what?" She's already twisting the wire. "Don't's not a reason, love. Don't's a noise."`),
        SET("q_maisie_night", "dont")]),
      OPT("Lift the work light so she can see.", [
        N("You lift the work light and hold it where she needs it. She doesn't even look round. It's exactly what she'd have asked for."),
        SET("q_maisie_night", "held")])
    ] },
    { when: (s) => !NIGHT(s), jump: "why" },
    // ── durchgebrannt („Don't“ oder die Lampe gehalten) ──
    N("She twists the copper across the fuse holder, flips the switch on projector four, and lays the card down again."),
    N("The Scrap Plow stands up brighter than anything on this island has ever been, and walks. Three steps. Four."),
    { sfx: "burn" },
    N("Then the copper bridge glows orange. Projector four makes a noise like a kettle, and a gray ribbon of smoke comes out of its vents."),
    N("On the hook by the gallery door, Gani's spare headset slumps, slowly, like a candle."),
    T.soot(),
    N("Maisie hits the mains. Nobody is hurt. Nothing is on fire. There's only the smell, and the dark, and the tick of something cooling."),
    N("She sits down on the floor with her back against the table leg and doesn't say anything for a long time."),
    { when: (s) => NIGHT(s) === "held", think: "I held the light for her. I watched her do it." },
    MA(`"I took the guard off." Very quiet. "That's the one thing. That's the one thing I don't do."`),
    N("After a while she gets up, finds the red reel of solder and a brass box from the drawer under the desk, and starts building."),
    MA(`"A limiter. Lets through what the table needs and not a drop more. Half bright, all the way." She doesn't look up. "Should've been first."`),
    { when: (s) => NIGHT(s) === "dont", ...AFF(ID, -1, "Said don't and nothing else") },
    { when: (s) => NIGHT(s) === "dont", ...AFF("gani", -1, "Was there when projector four burned") },
    { when: (s) => NIGHT(s) === "held", ...AFF("gani", -2, "Held the lamp while she bridged the fuse") },
    LEARN("maisie_x_q_burned", "maisie_x_q_limiter", "maisie_fear"),
    { when: (s) => NIGHT(s) === "dont", ...TELL(ID, "rowan_x_q_maisie_dont") },
    { when: (s) => NIGHT(s) === "held", ...TELL(ID, "rowan_x_q_maisie_lamp") },
    TELL("gani", "rowan_x_q_maisie_night"),
    NOTE(ID, "Bridged the fuse the night before the show. Projector four smoked, Gani's headset melted. She sat on the floor a long time, then built a limiter."),
    NOTE("gani", "Heard about the night projector four burned. You were there."),
    { jump: "home" },
    // ── Nein, mit Grund ──
    { label: "why" },
    SET("q_maisie_night", "why"), { flag: "q_maisie_limiter" },
    N("She puts the copper wire down on the bench, very deliberately, where you can see it."),
    MA(`"Right. Then I build a limiter. A box that lets through what the table needs and not a drop more."` ),
    MA(`"Half bright. All the way." She's already in the drawer under the desk for a brass box. "Hold the torch, love. Steady. That's it."`),
    N("You hold the flashlight. She solders. Somewhere near midnight the Scrap Plow stands up again at half brightness, takes a step, and another, and walks the whole length of the glass and doesn't stop."),
    MA(`"There." Quietly. "There he goes."`),
    AFF(ID, 3, "Told me no, and why"),
    LEARN("maisie_x_q_limiter", "maisie_like_7"),
    TELL(ID, "rowan_x_q_maisie_why"),
    NOTE(ID, "Wanted to bridge the fuse the night before the show. You said no and said why. She built a limiter instead: half bright, all the way."),
    { label: "home" },
    { run: (s) => { if (AT_STAGE(2)(s)) QUEST.stage(ID, 3).run(s); } },
    { time: 120 },
    N("You walk back to the Commons along the dark path, smelling faintly of solder."),
    { goto: "commons_beach", travel: 8 }
  ]
});

// ═══════════════ Die Sendung (Broadcast Studio, live) ═══════════════
// Wie es geht, hat Rowan Wren gesagt (q_maisie_feel); vorher blieb die Wahl ohne Folge (Spieltest 15.12.2026)
const FEEL = (s) => ({ heavy: "body dipping on every step and coming up a beat late, as if it were carrying something",
  pleased: "head bobbing a little too much, like a dog that has found a stick", busy: "front arm swinging, leaning into it as if it had somewhere to be" })[V(s, "q_maisie_feel")]
  || "front arm swinging, body dipping and coming up";
const QUALITY = (s) => WREN(s) && JUNHO(s) ? `Then it walks. Treads rolling, ${FEEL(s)}: a whole step, and another, as smooth as anything that has ever walked anywhere.`
  : WREN(s) ? "Then it walks: a good step, a hitch, a good step, a hitch, like a record with a scratch in it. But it walks."
  : "Then it walks, in three stiff poses one after the other, like a toy moved by somebody's hand. But it walks.";
// Während der Partie: Der Plow vom Probelauf steht neben dem Spielfeld (die Partie selbst zeigt das Spiel; ob Maisie einen Scrap Plow
// ausspielt, weiß die Szene nicht, darum wird das nicht behauptet; Gegenlesen 15.12.2026)
const PLOW_WATCH = "All game the Scrap Plow from the test walk stands at Maisie's end of the glass, off the squares. Whenever she draws, it shifts its weight from one track to the other, and every time it does, Bex forgets to talk.";
const FLAWS = (s) => {
  const out = [];
  if (!T.has(s, "motor")) out.push("The old motor ticks, and the walk is slow, as if it were wading.");
  if (!T.has(s, "scanners")) out.push("It comes up a tick after she lays the card, the way the old table always did.");
  if (!T.has(s, "prism")) out.push("Without a prism the light lies a little flat at the edges.");
  if (!T.has(s, "solder")) out.push("Somewhere in the side panel a bad joint crackles on every step.");
  return out.slice(0, 2).join(" ");
};
const LABEL = { why: "DIDN'T BLOW. SOMEBODY SAID WHY.", dont: "BLEW. HE SAID DON'T.", held: "BLEW. HE HELD THE LAMP.", alone: "BLEW. NOBODY THERE TO SAY." };
const FUSE_GIVE = (late) => [
  late ? N("Then she takes something out of the bib pocket of her overalls and puts it in your hand.") : N("Afterwards, when the studio is empty and Gani has switched everything off twice, Maisie puts something in your hand."),
  N((s) => NIGHT(s) === "why" ? "A cartridge fuse, clean at both ends, soldered into a ring of wire so it hangs on a cord. The tag on it is punched out of label tape from her tin."
    : "A cartridge fuse, black at one end, soldered into a ring of wire so it hangs on a cord. The tag on it is punched out of label tape from her tin."),
  N((s) => LABEL[NIGHT(s)] || LABEL.why),
  MA(`"I've got a tin at home. Every part that ever failed on me, with what it taught me. Me dad started it."`),
  { when: (s) => NIGHT(s) === "why", ...MA(`"That's the one that didn't blow. It's the cheapest lesson in the tin. I want you to have the cheap one."`) },
  { when: (s) => NIGHT(s) === "dont", ...MA(`"That's the one that blew. You said don't. Next time give us the why, love. I listen to a why."`) },
  { when: (s) => NIGHT(s) === "held", ...MA(`"That's the one that blew. You held the lamp, and I held the wire. That's what the label's for. So neither of us forgets."`) },
  { when: (s) => NIGHT(s) === "alone", ...MA(`"That's the one that blew. Nobody there to say owt. I'd rather there had been."`) },
  { item: FUSE },
  SET("maisie_fuse", (s) => NIGHT(s) || "why"),
  LEARN("maisie_8")
];
const ENDING = [
  { flag: "maisie_table" }, SET("maisie_table_stage", (s) => Math.max(1, V(s, "maisie_table_stage") || 0)),
  T.setPhase(2),
  { flag: "q_maisie_ended" },
  { run: (s) => { if (RUN(s)) QUEST.finish(ID).run(s); } }
];
scene("q_maisie_show", {
  steps: [
    { when: (s) => s.location !== "broadcast_studio", show: "maisie" },
    { when: (s) => s.location !== "broadcast_studio", ...MA((s) => s.minutes < MIN(18, 30) ? `"There you are! Bex wants you in the chair by half past, love. On air at seven. She's been saying your name all afternoon like a threat."`
      : `"There you are! Doors are open, love, and we're on at seven!"`) },
    { when: (s) => s.location !== "broadcast_studio", goto: "broadcast_studio", travel: 6 },
    { flag: "q_maisie_show_seen" }, WREN_SELF,
    { show: ["bex", "maisie", "gani"] },
    N("The studio is filling up: benches, cushions, a row of Commons kids on the floor at the front. The studio table sits in the middle of the room with its side panel back on and a brass box screwed to the rim: LIMITER. DO NOT BRIDGE."),
    { when: BURNT, ...N("Projector four stands black at the end of the row. Under Gani's yellow note there's a second one now: STILL NOT FOUR.") },
    GA(`"You owe me a headset." That's to Maisie. To you, after a moment: "You held the light." That's all he says.`, { when: (s) => NIGHT(s) === "held" }),
    GA(`"You owe me a headset." That's to Maisie. To you, after a moment: "You were there." He leaves it at that.`, { when: (s) => NIGHT(s) === "dont" }),
    GA(`"She told me before I asked." To nobody in particular. "That's the only reason she's still on my crew."`, { when: (s) => NIGHT(s) === "alone" }),
    MA(`"You didn't come last night, love. So I did it on me own, and it went bang." Quietly, under the countdown. "I'll tell you after."`,
      { when: (s) => NIGHT(s) === "alone" && NF("q_maisie_alone_told")(s) }),
    N(`Gani looks at the brass box for a long moment, then at Maisie, then at you. "Standing by," he says into the headset, and it sounds like a compliment.`, { when: (s) => NIGHT(s) === "why" }),
    { when: F("q_maisie_wren_self"), ...MA(`"Wren came by at four with her walk in a folder. Said you'd be busy, and she'd rather not wait." She taps the folder. "Nobody's checked the order, mind. We'll see."`) },
    // Sendung um sieben (Bibel, 51-orientation-tours.js): wer früher abgeholt wird, wartet die Einlasszeit mit ab
    N("Bex runs through her cards twice. Gani counts the lamps under his breath, and then the people on the benches, and then the lamps again."),
    { when: (s) => s.minutes < MIN(18, 30), time: 15 }, { when: (s) => s.minutes < MIN(18, 45), time: 15 }, { when: (s) => s.minutes < MIN(18, 55), time: 10 },
    // Gani braucht hier eine eigene Zeile: Wer in der Szene nichts mehr sagt, verlässt die Bühne nach seiner letzten Zeile (_tail.html)
    GA(`"Live in five." One hand up, the fingers folding down one at a time, and the room goes quiet with them.`),
    N("At seven the ON AIR lamp comes on."),
    BX(`"Good evening, Mulligan Island! It's The Top Deck, it's live, and tonight we have a table that died on camera and came back. Chat, I've seen this anime. It ends in tears or a sequel."`),
    BX(`"In the blue corner, the girl who built it: Maisie Voltage. In the other blue corner, because it's a table, babe, they're both blue: the Wildcard. Storm. Rowan Vance."`),
    { when: F("q_maisie_merrick_air"), ...BX(`"Tonight's motor comes to you courtesy of Merrick Sloane, honest man." A beat. "He made me promise to say that."`) },
    MA(`"Before we start. One for the camera."`),
    N("She lays the Scrap Plow on the glass. It stands up out of the table at half brightness, gray and boxy, and its yellow eyes come on."),
    N(QUALITY),
    { when: (s) => !!FLAWS(s), ...N(FLAWS) },
    N("Twice the light dips and comes back. It never had a full night under load.", { when: NOT(PLANT) }),
    N("Bex opens her mouth to say something into the microphone, and for a whole sentence's worth of time nothing comes out."),
    BX(`"BREAKING." A pause. "It walked."`),
    LEARN("maisie_x_q_walked", "bex_x_q_speechless"),
    MA(`"Brought me robots, love. Gani says no credit on live telly." She pats the deck box. "I told him it's not credit, love. It's a loan."`),
    N("Debt-O-Trons, then: small machines that only run while she owes money. The Scrap Plow is in there too, three of him, for luck."),
    N("Then it's cards. Normal rules. A whole game, under load, live."),
    // Maisies eigenes Deck (academy_maisie) mit ihren Duell-Sprüchen aus academy/data/duel-lines.json
    { duel: "q_maisie_show", opponent: "maisie", opponentName: "Maisie Voltage", mustWin: false,
      onWin: [{ show: ["maisie", "bex"], for: 3 }, { flag: "q_maisie_won" },
        N(PLOW_WATCH),
        MA(`"Table held, love. A whole game under load." She's grinning. "Lovely game."`),
        BX(`"The Wildcard takes it! And the table's still standing. Chat, I don't know which of those I'm more excited about."`)],
      onLose: [{ show: ["maisie", "bex"], for: 3 },
        N(PLOW_WATCH),
        MA(`"Me robots paid off! On the telly and all!" She stops herself. "Good game, love. Proper good."`),
        BX(`"Maisie Voltage beats the Wildcard on the table she built. Chat, that's either poetry or a conflict of interest."`)] },
    { time: 40 },
    { show: ["maisie", "bex"] },
    N("Bex is doing the outro to camera, the long one with the ladder results. The Scrap Plow from the test walk is still standing at Maisie's end of the glass, where it stood all game."),
    { when: WREN, ...N("Then it turns its head. Not to the camera: to Maisie. And it lifts one arm, the way you'd lift a hand to somebody across a street.") },
    { when: WREN, ...N("Nobody programmed that. There were eight frames for a step in Wren's folder. There was a ninth, face down.") },
    { when: WREN, think: "Wren drew it a hello, and didn't tell her." },
    { when: NOT(WREN), ...N("It stands still and flickers, the way they all used to, as if it were waiting for somebody to tell it what to do next.") },
    N("Maisie looks at it for a long moment. Then she reaches out and puts her hand into the light, as if to shake its hand."),
    N("Her fingers go straight through. The light lies on the back of her hand like sun through a window."),
    MA(`"Not yet." She laughs.`),
    N("Then she says it again, quieter, the way you'd say a date."),
    MA(`"Not yet."`),
    LEARN("maisie_x_q_not_yet"),
    { when: WREN, ...LEARN("wren_x_q_ninth") },
    // ab Tag 61: Marrow hinten im Studio (Vorbote für maisie_e4, nichts weiter)
    { when: (s) => s.day >= 61, show: "marrow" },
    // Kennt Rowan Marrow schon (Empfang 63, Industry Talk 64 …), heißt er beim Namen, sonst „Man in a gray coat“
    { when: (s) => s.day >= 61 && !(s.flags || {}).met_marrow, ...N("At the back of the studio, by the door, a man in a good gray coat stands with his hands folded. Everybody else is clapping. He isn't.") },
    { when: (s) => s.day >= 61 && !!(s.flags || {}).met_marrow, ...N("At the back of the studio, by the door, Marrow stands in his good gray coat with his hands folded. Everybody else is clapping. He isn't.") },
    { when: (s) => s.day >= 61 && !(s.flags || {}).met_marrow, ...SAY("marrow", `"Maisie. May I call you Maisie?" Soft enough that she has to lean in. "Which lens did you use?"`, { alias: "Man in a gray coat" }) },
    { when: (s) => s.day >= 61 && !!(s.flags || {}).met_marrow, ...SAY("marrow", `"Maisie. May I call you Maisie?" Soft enough that she has to lean in. "Which lens did you use?"`) },
    MA(`"…Just a prism, love. Out of a lighthouse crate."`, { when: AND((s) => s.day >= 61, HASP("prism")) }),
    MA(`"…Just the old one. Nowt special."`, { when: AND((s) => s.day >= 61, MISSP("prism")) }),
    { when: (s) => s.day >= 61, ...N("He smiles as if she has told him something useful, and goes.") },
    { when: (s) => s.day >= 61, exit: "marrow" },
    { when: (s) => s.day >= 61, ...NOTE(ID, "After the show a man in a gray coat asked her which lens she used. He didn't clap.") },
    ...FUSE_GIVE(false),
    N("On the way out she counts Bex's forty coins into two piles on the edge of the desk, twenty and twenty."),
    MA(`"Tomi's," she says of one, as if it were obvious. It is.`),
    // Tag 65 ist Tomis Geburtstag (O-253): sein Abend läuft nach der Sendung weiter, auf den Stufen von Bungalow 5
    { when: TOMI_BDAY, ...MA(`"Birthday money and all. He'll be on the steps of five by now, counting his raffle. Come down after, love."`) },
    { when: F("q_maisie_tomi_yes"), think: "I told him he'd get his half. I didn't need to." },
    AFF(ID, 3, "The Scrap Plow walked"),
    TELL(ID, "rowan_x_q_maisie_show"),
    NOTE(ID, "Her Scrap Plow walked on The Top Deck, live: the first Creature that ever walked across a duel table. She put her hand through it. \"Not yet.\""),
    NOTE("bex", "Lost her words on air for a whole sentence when Maisie's Scrap Plow walked."),
    ...ENDING,
    { time: 15 }
  ]
});

// ═══════════════ Zu spät: Die Sendung läuft schon (Studio, Sendetag 19:10–20:30) ═══════════════
// Spieltest 15.12.2026: Wer nach 19:10 ins Studio kam, fand den Tisch dunkel und keine Sendung, obwohl Maisie am nächsten Tag erzählt, Bex
// habe gegen sie gespielt. Jetzt sieht er von hinten, was er verpasst; das Ende bleibt q_maisie_after am nächsten Tag.
scene("q_maisie_show_late", {
  steps: [
    WREN_SELF,
    { show: ["maisie", "bex"] },
    N("The ON AIR lamp over the door is lit. You come in at the back, behind the benches, and nobody turns round."),
    N("On the studio table the game is already running. Maisie sits on one side of it. In the chair Bex booked for you sits Bex herself, headset and all, holding her cards like a sandwich."),
    N("At Maisie's end of the glass a little Scrap Plow stands at half brightness and shifts its weight from one track to the other."),
    { think: "That was meant to be me. You don't walk on in the middle of a live game." },
    { flag: "q_maisie_show_late" },
    { talk: true, time: 5 }
  ]
});

// ═══════════════ Verpasst: „How did the show go?“ ═══════════════
scene("q_maisie_after", {
  steps: [
    { show: "maisie" },
    MA((s) => F("q_maisie_show_late")(s) ? `"Saw you come in at the back, love. Bex played me herself, in your chair. She's rubbish. It were brilliant."`
      : `"You missed it, love." Not cross. Just a fact about the weather. "Bex played me herself, on the table. She's rubbish. It were brilliant."`),
    { when: AND(F("q_maisie_wren_self"), NF("q_maisie_show_seen")), ...MA(`"Wren brought her walk round herself, on the day. Said you'd be busy." No edge to it. "Nobody'd checked the order, mind."`) },
    MA((s) => WREN(s) && JUNHO(s) ? `"It walked. Smooth as you like. Bex didn't say a word for a whole sentence. Gani says it's the first time in two years."`
      : WREN(s) ? `"It walked. Bit of a hitch in it, like a scratched record. Bex didn't say a word for a whole sentence."`
      : `"It walked. Stiff as a door, mind. Bex didn't say a word for a whole sentence anyway."`),
    { when: WREN, ...MA(`"And at the end, after the game, the little lad turned his head and looked at me. And waved. Nobody told him to. I've asked Wren. She went pink and hummed at me."`) },
    MA(`"I put me hand in the light. Went straight through, like it does." A shrug. "Not yet."`),
    N("She says it again, quieter, to the bench."),
    MA(`"Not yet."`),
    LEARN("maisie_x_q_walked", "maisie_x_q_not_yet"),
    { when: WREN, ...LEARN("wren_x_q_ninth") },
    ...FUSE_GIVE(true),
    AFF(ID, 1, "Asked about the show"),
    NOTE(ID, "Her Scrap Plow walked on The Top Deck while you weren't there. She put her hand through it. \"Not yet.\""),
    ...ENDING,
    { talk: true, time: 5 }
  ]
});

// ═══════════════ Stimmungen: allein durchgebrannt; Gani nach dem Brand ═══════════════
scene("q_maisie_alone_mood", {
  steps: [
    { show: "maisie" },
    MA(`"You didn't come last night." It isn't a complaint. "So I did it on me own. Bridged the fuse. Projector four smoked like a kipper, and Gani's spare cans melted on the hook."`),
    MA(`"Nobody hurt. Nobody there." She turns a fuse over in her fingers, black at one end. "I sat on the floor a while. Then I built a limiter. Half bright, all the way."`),
    MA(`"I'd have liked somebody to tell me no, love. With a reason. I'd have listened."`),
    { flag: "q_maisie_alone_told" },
    LEARN("maisie_x_q_burned", "maisie_x_q_limiter"),
    { time: 1, talk: true }
  ]
});
scene("q_maisie_gani_mood", {
  steps: [
    { show: "gani" },
    GA(`"Projector four." He doesn't say hello. "Thirty years it ran. Two of them under me. I put a note on it in my first week and nobody ever touched it."`),
    GA(`"I've got a headset in a shape now. A sort of S." He counts something under his breath, and stops. "She told me herself. Before I asked. That counts for something. Not much, today."`),
    { flag: "q_maisie_gani_told" },
    LEARN("gani_x_q_headset"),
    { time: 1, talk: true }
  ]
});
// Sendetag vor der Sendung (O-266): Maisie steht von 14 bis 18 Uhr im Studio statt am Hafen (Bühnenplatz unten) und sagt einmal,
// wie es steht; danach ihre gewöhnliche Zeile.
scene("q_maisie_show_prep", {
  steps: [
    { show: "maisie" },
    N("Maisie is flat on her back under the studio table with the side panel off and a flashlight in her teeth. She takes it out to talk."),
    MA(`"Can't stop, love. Gani's had me count the lamps twice and he's still not happy, so it's a normal day."`),
    { when: (s) => NIGHT(s) === "why", ...MA(`"Limiter's on. Half bright, all the way. Gani tapped the box and said nowt, so I'm having that as praise."`) },
    MA(`"Bex wants you in the chair by half six. On air at seven. Bring your deck and your best face, it's the telly."`),
    { when: TOMI_BDAY, ...MA(`"And it's Tomi's birthday. He's raffling on the boardwalk at half six and I'll miss the draw. He says he'll save us the end of it."`) },
    { flag: "q_maisie_prep_told" },
    { time: 1, talk: true }
  ]
});
STORY.talkMood = STORY.talkMood || [];
STORY.talkMood.push(
  { id: ID, when: (s) => AT_STAGE(3)(s) && NIGHT(s) === "alone" && NF("q_maisie_alone_told")(s), scene: "q_maisie_alone_mood" },
  { id: ID, when: (s) => SHOW_OPEN(s) && s.minutes < MIN(18) && NF("q_maisie_show_seen")(s) && NF("q_maisie_prep_told")(s), scene: "q_maisie_show_prep" },
  { id: "gani", when: (s) => BURNT(s) && NF("q_maisie_gani_told")(s) && s.day > REH(s) && UP("gani")(s), scene: "q_maisie_gani_mood" }
);

// ═══════════════ Ereignisse ═══════════════
W.events.push(
  { id: "ev_q_maisie_start", scene: "q_maisie_start", from: "08:30", to: "10:30",
    when: (s) => START_OK(s) && START_WIN(s) && Q.ready(s, ID) && START_LOCS.has(s.location) },
  { id: "ev_q_maisie_idea", scene: "q_maisie_idea", from: "19:00", to: "21:15",
    when: (s) => AT_STAGE(1)(s) && s.location === "commons_beach" && UP(ID)(s) },
  { id: "ev_q_maisie_night", scene: "q_maisie_night", from: "21:45", to: "23:15",
    when: (s) => NIGHT_OPEN(s) && NIGHT_LOCS.has(s.location) && UP(ID)(s) },
  { id: "ev_q_maisie_show", scene: "q_maisie_show", from: "18:10", to: "19:10",
    when: (s) => SHOW_OPEN(s) && NF("q_maisie_show_seen")(s) && SHOW_LOCS.has(s.location) && UP(ID)(s) },
  { id: "ev_q_maisie_show_late", scene: "q_maisie_show_late", from: "19:10", to: "20:30",
    when: (s) => SHOW_OPEN(s) && NF("q_maisie_show_seen")(s) && NF("q_maisie_show_late")(s) && s.location === "broadcast_studio" && UP(ID)(s) }
);

// ═══════════════ Bühnenplätze (STORY.stageAt) ═══════════════
STORY.stageAt = STORY.stageAt || [];
// Sendetag 14:00–18:00: Maisie richtet im Studio ein (statt Hafen laut Tagesplan, O-266); Ansprechen: Stufen-Szene mit Stimmung q_maisie_show_prep
STORY.stageAt.push({ id: ID, lid: "broadcast_studio", spot: ["campus_east__1", 10, 8], tag: "q_maisie_prep",
  when: (s) => { try { return !!s && SHOW_OPEN(s) && NF("q_maisie_show_seen")(s) && s.minutes >= MIN(14) && s.minutes < MIN(18); } catch (e) { return false; } } });
STORY.stageAt.push({ id: ID, lid: "broadcast_studio", spot: ["campus_east__1", 10, 8], tag: "q_maisie_show", own: true, scene: "q_maisie_show",
  when: (s) => { try { return !!s && SHOW_OPEN(s) && NF("q_maisie_show_seen")(s) && s.minutes >= MIN(18) && s.minutes < MIN(19, 10); } catch (e) { return false; } } });
STORY.stageAt.push({ id: "gani", lid: "broadcast_studio", spot: ["campus_east__1", 12, 9], tag: "q_maisie_show", own: true, scene: "q_maisie_show",
  when: (s) => { try { return !!s && SHOW_OPEN(s) && NF("q_maisie_show_seen")(s) && s.minutes >= MIN(18) && s.minutes < MIN(19, 10) && UP("gani")(s); } catch (e) { return false; } } });

// ═══════════════ Morgens: Probe verpasst, Sendung verpasst, Ende still (STORY.earlyWake; liefert nie eine Weckzeit) ═══════════════
STORY.earlyWake = STORY.earlyWake || [];
STORY.earlyWake.unshift((s) => {
  try {
    if (!RUN(s)) return null;
    const v = s.vars = s.vars || {}, f = s.flags = s.flags || {};
    // Idee nie gesehen: am Probentag hat sie sie trotzdem gebaut (die Idee erzählt sie, wenn Rowan fragt)
    if (STG(s) === 1 && s.day >= REH(s)) QUEST.stage(ID, 2).run(s);
    // Probenacht ohne Rowan: sie hat es allein getan
    if (STG(s) === 2 && s.day >= SHOW(s)) { v.q_maisie_night = "alone"; f.q_maisie_night_alone = true; T.soot().run(s); QUEST.stage(ID, 3).run(s); }
    // Sendung verpasst: der Tisch läuft trotzdem; Ende über q_maisie_after
    if (STG(s) === 3 && s.day > SHOW(s)) { WREN_SELF.run(s); f.q_maisie_show_missed = true; T.setPhase(2).run(s); f.maisie_table = true; v.maisie_table_stage = Math.max(1, v.maisie_table_stage || 0);
      QUEST.stage(ID, 4).run(s); }
    // still beendet: die Sicherung wartet auf die Frage
    if (STG(s) === 4 && s.day - SHOW(s) >= 7) { f.q_maisie_owed = true; QUEST.finish(ID).run(s); }
  } catch (e) {}
  return null;
});

// ═══════════════ Kalender (nur feste Termine, die Rowan kennt) ═══════════════
(window.ppDatesExtra = window.ppDatesExtra || []).push(
  { day: (s) => AT_STAGE(1, 2)(s) && F("q_maisie_idea_seen")(s) ? REH(s) : null, at: "22:00", short: "Maisie: test run",
    title: "Maisie's first full run on the studio table. Broadcast Studio, ten o'clock", place: "broadcast_studio", known: F("q_maisie_idea_seen") },
  { day: (s) => AT_STAGE(1, 2, 3)(s) && SHOW(s) ? SHOW(s) : null, at: "18:30", short: "Top Deck: vs. Maisie",
    title: "The Top Deck, live: you against Maisie on the studio table. Broadcast Studio, doors half past six, on air at seven", place: "broadcast_studio", known: (s) => AT_STAGE(1, 2, 3)(s) }
);

// ═══════════════ Stelle: der Tresen im Campus Store (nur während der zehn Tage, solange das Lötzinn fehlt) ═══════════════
if (typeof window !== "undefined") (window.ppSpotProviders = window.ppSpotProviders || []).push(() => {
  const s = typeof S !== "undefined" ? S : null;
  if (!s || !OPEN_(s) || T.has(s, "solder")) return [];
  return [{ id: "campus_store:q_maisie_solder", label: "The counter: solder", map: "gate__1", tx: 4, ty: 6, px: 72, wpx: 40, hpx: 18, lid: "campus_store",
    action: { id: "q_maisie_solder", scene: "q_maisie_solder" } }];
});

// ═══════════════ Gesprächsoptionen (99-talk-route.js, STORY.talkExtra) ═══════════════
STORY.talkExtra = STORY.talkExtra || [];
const OPTS = {};
// ── Maisie: die Idee nachholen, Stand der Dinge, Lötzinn aus der Tasche, die verpasste Sendung ──
const STATUS = (s) => {
  const have = T.PARTS.filter(p => T.has(s, p)), miss = T.missing(s);
  const name = { motor: "the motor", solder: "solder", scanners: "the scanners", prism: "the glass" };
  if (!miss.length) return `"Motor's in, solder's on, the scanners are awake and the glass is in its clamp. I've got every part I asked for, love. That never happens."`;
  if (!have.length) return `"Parts? None yet. I've a list as long as me arm and a table that doesn't work. Motor, solder, scanners, glass."`;
  return `"I've got ${have.map(p => name[p]).join(" and ")}. Still short of ${miss.map(p => name[p]).join(" and ")}."`;
};
OPTS.maisie = [
  { text: "\"About the studio table…\"", when: (s) => AT_STAGE(1)(s) && s.day >= (V(s, "q_maisie_d0") || 0) && UP(ID)(s),
    steps: [ME("\"About the studio table…\""), { scene: "q_maisie_idea_talk" }] },
  { text: "\"How's the table coming?\"", when: (s) => OPEN_(s) && UP(ID)(s),
    steps: [ME("\"How's the table coming?\""),
      MA(STATUS),
      MA((s) => WREN(s) && JUNHO(s) ? `"And Wren's walk is in, and Jun-ho's been through it with a comb. Every rivet goes one way."`
        : WREN(s) ? `"Wren's drawn the walk. I'd want somebody fussy to check it, mind. I can't see a wrong picture; I see wires."`
        : F("q_maisie_wren")(s) ? `"Wren's drawing the walk. She said a day or two. She says that about everything, and then it's a day or two."`
        : `"Still nobody to draw the walk. I've had a go. It looks like a filing cabinet falling downstairs."`),
      MA((s) => PLANT(s) ? `"And Helical's let me into the plant. Under the domes! I could kiss him. I won't. He'd apologise to me."`
        : `"And power. Porch'll not do it. I keep blowing Keoni's fuse and he keeps writing it on a slip."`),
      { talk: true, time: 2 }] },
  { text: "\"Here. Solder.\"", when: (s) => OPEN_(s) && !T.has(s, "solder") && (HAS("Solder Reel")(s) || HAS("Solder Wire")(s)),
    steps: [ME("\"Here. Solder.\""),
      { when: HAS("Solder Reel"), item: "Solder Reel", n: -1 },
      { when: (s) => !HAS("Solder Reel")(s) && HAS("Solder Wire")(s), item: "Solder Wire", n: -1 },
      T.take("solder"),
      MA(`"Oh, you lovely thing." To the solder, not to you. Then to you: "Ta, love."`),
      AFF(ID, 1, "Brought the good solder"),
      { talk: true, time: 1 }] },
  { text: "\"How did the show go?\"", when: (s) => (AT_STAGE(4)(s) || (F("q_maisie_owed")(s) && NF("q_maisie_ended")(s))) && UP(ID)(s),
    steps: [ME("\"How did the show go?\""), { scene: "q_maisie_after" }] }
];
// ── Gani: wo der Motor herkommt ──
OPTS.gani = [
  { text: "\"Where would somebody find an old film projector?\"", when: (s) => OPEN_(s) && F("q_maisie_idea_seen")(s) && MISSP("motor")(s) && NF("q_maisie_gani_hint")(s),
    steps: [ME("\"Where would somebody find an old film projector?\""),
      GA(`"For Maisie." Not a question. "Merrick. Red stall, market days. There was a cine projector in a house clearance off the boat. Two reels on it. I'd have bought it if it were mine to buy."`),
      GA(`"It's going in my table. Tell her it's going in my table, and that's all it's doing."`),
      { flag: "q_maisie_gani_hint" }, LEARN("merrick_x_q_cine"),
      { talk: true, time: 2 }] }
];
// ── Merrick: der Kinoprojektor an der roten Bude ──
const BUY_MOTOR = (n, air) => OPT(`Pay ${WORDS(n)} coins.`, [{ coins: -n }, T.take("motor"), ...(air ? [{ flag: "q_maisie_merrick_air" }] : []),
  MK(air ? `"Sold! And my name on the air, my friend! Merrick Sloane, honest man. Say it slow."` : `"Sold, to the young man with the trustworthy eyebrows!"`),
  N((s) => s.location === "w_market" ? "He has the motor out of the housing in two minutes with a screwdriver from his apron, and wraps it in yesterday's paper. You take it straight round to bungalow four."
    : "\"It's under the tarp at the stall. I'll have it out tonight.\" In the morning it's on Maisie's bench at bungalow four, wrapped in yesterday's paper, with a tag on a string: M. SLOANE, HONEST MAN."),
  AFF(ID, 1, "Brought the motor")], { when: (s) => (s.coins || 0) >= n });
OPTS.merrick = [
  { text: "\"That old cine projector. Does the motor still turn?\"", when: (s) => OPEN_(s) && F("q_maisie_idea_seen")(s) && MISSP("motor")(s),
    steps: [ME("\"That old cine projector. Does the motor still turn?\""),
      MK(`"Turns! Turns, my friend, like the day it was born, which was before either of us!" He spins one of the empty reels to prove it. It goes round with a dry little tick-tick-tick.`),
      MK(`"House clearance, off the boat. I don't look inside things, as you know." Then, in a sudden whisper: "But I looked inside that one. It's lovely in there."`),
      MK(`"Thirty coins. Thirty, and it's yours, and the memories are free."`),
      LEARN("merrick_x_q_cine"),
      { choice: [
        BUY_MOTOR(30, false),
        OPT(`"It's for The Top Deck. Maisie's rebuilding the studio table."`, [
          MK(`"On the STREAM?" He puts a hand on his heart. "Then the price is twenty, and you say my name on the air. Merrick Sloane, honest man."`),
          { choice: [BUY_MOTOR(20, true), OPT(`"Not today."`, [MK(`"It'll wait! It's waited forty years!"`)])] }]),
        OPT(`"Not today."`, [MK(`"It'll wait! It's waited forty years!"`)])
      ] },
      { talk: true, time: 3 }] }
];
// ── Dex: die toten Scanner ──
OPTS.dex = [
  { text: "\"Those dead scanners by the counter. Could Maisie have them?\"", when: (s) => OPEN_(s) && F("q_maisie_idea_seen")(s) && MISSP("scanners")(s) && s.location === "card_shop",
    steps: [ME("\"Those dead scanners by the counter. Could Maisie have them?\""),
      DX(`"Depends who's asking."`),
      { choice: [
        OPT(`"I'm asking."`, [DX(`"Then they're three dead scanners and they're not for sale."` ), N("He goes back to his binder. That seems to be the whole of it.")]),
        OPT(`"Maisie Voltage is asking."`, [
          DX(`"Then take them." He doesn't look up. "Tell her the price is the same as last time. One of them working, by Christmas, on my counter."`),
          N("They're heavier than they look. You carry the three of them up to bungalow four and come back smelling of dust."),
          T.take("scanners"), LEARN("dex_x_q_scanners"), AFF(ID, 1, "Brought the scanners"), AFF("dex", 1, "Asked for somebody else")])
      ] },
      { talk: true, time: 3 }] }
];
// ── Silas: das Ersatzprisma aus der Kiste (nur höflich gefragt) ──
const PRISM_GIVE = [
  N("He goes to the crate by the wall without a word, moves the straw aside with two fingers, and lifts out a block of cut glass in a cloth."),
  SI(`"Spare. Been in that crate since before you were born. The light's got its own and it'll keep them." He puts it in your hands. "Bring it back if she doesn't use it."`),
  T.take("prism"), LEARN("silas_x_q_spare_prism"), AFF("silas", 1, "Asked properly"), AFF(ID, 1, "Brought the prism"),
  N("You take it up to bungalow four wrapped in its cloth, holding it like an egg.")
];
OPTS.silas = [
  { text: "\"Mr. Grieve, could I ask you a favor? For Maisie.\"", when: (s) => OPEN_(s) && F("q_maisie_idea_seen")(s) && MISSP("prism")(s) && NF("q_maisie_silas_ok")(s)
      && V(s, "q_maisie_silas_no") !== s.day && UP("silas")(s),
    steps: [ME("\"Mr. Grieve, could I ask you a favor? For Maisie.\""),
      SI(`"Ask, then."`),
      ME("\"She needs a prism. Cut glass. For the studio table.\""),
      SI((s) => `"What the lass wants with glass is her business, not mine." ${s.location === "lighthouse" ? "A long look out to sea." : "A long look at the sky."} "Not from the lamp. The lamp's not a parts bin."`),
      { flag: "q_maisie_silas_ok" },
      { when: (s) => s.location === "lighthouse", jump: "here" },
      SI(`"There's a spare in a crate at the light. Come up after four. I'm there."`),
      { talk: true, time: 2 }, { end: true },
      { label: "here" },
      ...PRISM_GIVE,
      { talk: true, time: 3 }] },
  { text: "\"You said there was a spare prism at the light.\"", when: (s) => OPEN_(s) && F("q_maisie_silas_ok")(s) && MISSP("prism")(s) && s.location === "lighthouse" && UP("silas")(s),
    steps: [ME("\"You said there was a spare prism at the light.\""), SI(`"I did."`), ...PRISM_GIVE, { talk: true, time: 3 }] },
  { text: "\"Maisie needs a prism out of your lamp.\"", when: (s) => OPEN_(s) && F("q_maisie_idea_seen")(s) && MISSP("prism")(s) && NF("q_maisie_silas_ok")(s)
      && V(s, "q_maisie_silas_no") !== s.day && UP("silas")(s),
    steps: [ME("\"Maisie needs a prism out of your lamp.\""),
      SI(`"I'll not."`),
      N("That's all. He goes back to whatever he was doing as if you'd asked him the time and he'd told you."),
      SET("q_maisie_silas_no", (s) => s.day),
      { talk: true, time: 1 }] }
];
// ── Wren: die Zwischenbilder ──
const WREN_READY = (s) => Math.max(s.day, Math.min(s.day + 2, SHOW(s)));
OPTS.wren = [
  { text: "\"Could you draw a Scrap Plow walking? For Maisie's table.\"", when: (s) => OPEN_(s) && F("q_maisie_idea_seen")(s) && NF("q_maisie_wren")(s) && UP("wren")(s),
    steps: [ME("\"Could you draw a Scrap Plow walking? For Maisie's table.\""),
      N("Wren hums, the way she does before she answers, and doesn't look up from the card she's cutting."),
      WR(`"Walking." She puts the scalpel down. "How many pictures does a step want? Did she say?"`),
      { choice: [
        OPT(`"Enough that it doesn't stutter."`, [WR(`"Eight, then. For a step that wants to be believed."`)]),
        OPT(`"As few as you can get away with."`, [WR(`"Eight. Fewer and it limps. More and nobody notices but me."`)])
      ] },
      WR(`"And how should it feel? Not look. Feel."`),
      { choice: [
        OPT(`"Heavy. Like it's carrying the debt."`, [SET("q_maisie_feel", "heavy"), WR(`"Mm. So the body dips on every step and comes up late. Yes."`)]),
        OPT(`"Pleased with itself."`, [SET("q_maisie_feel", "pleased"), WR(`"So the head bobs. A little too much. Like a dog that's found a stick."`)]),
        OPT(`"Like it's got somewhere to be."`, [SET("q_maisie_feel", "busy"), WR(`"Arm swinging. Leaning in. Yes. That one I can see."`)])
      ] },
      // fertig zwei Tage später, spätestens am Sendetag (Spieltest 15.12.2026: wer am Vortag fragte, bekam die Blätter erst nach der Sendung)
      WR((s) => { const d = WREN_READY(s) - s.day;
        return `"${d >= 2 ? (s.day + 2 === SHOW(s) ? "The day after tomorrow. Just in time." : "The day after tomorrow.") : d === 1 ? "Tomorrow, then. Quickly, which I hate." : "Today, then. Quickly, which I hate."} Leave me the card. Hold this. By the edges."`; }),
      N("She gives you a sheet of tracing paper to hold, by the edges, and forgets you're holding it."),
      { flag: "q_maisie_wren" }, SET("q_maisie_wren_day", (s) => WREN_READY(s)),
      AFF("wren", 1, "Asked how it should feel"), LEARN("wren_x_q_frames"),
      { talk: true, time: 3 }] },
  { text: "\"Are the Scrap Plow pictures done?\"", when: (s) => OPEN_(s) && F("q_maisie_wren")(s) && NF("q_maisie_frames")(s) && s.day >= (V(s, "q_maisie_wren_day") || 99) && UP("wren")(s),
    steps: [ME("\"Are the Scrap Plow pictures done?\""),
      WR(`"Done is a strong word." She hands you a folder anyway. "Eight sheets. One step. Somebody should check the order. I drew them in the order I thought of them, which isn't the same thing."`),
      N("Eight sheets of tracing paper, and under them a ninth, face down. You start to turn it over."),
      WR(`"Not that one." Quite firm, for Wren. "That one's not for the loop. That one's for later."`),
      { flag: "q_maisie_frames" },
      AFF("wren", 1, "Fetched the frames"),
      { talk: true, time: 2 }] }
];
// ── Junho: die Takt-Prüfung (Rätsel, STORY.frames) ──
const CHECK_STEPS = [
  { fx: async (C0, S0) => FR.open(S0) }, FR.settle(),
  { when: (s) => !!FR.solved(s) && NF("q_maisie_junho")(s), ...N("He writes something small on the back of the last sheet, PATCH 1.0, and squares the stack again.") },
  { when: (s) => !!FR.solved(s) && NF("q_maisie_junho")(s), ...JU(`"Tell Maisie the old order was testing as a limp. Suggestion: don't tell Wren it limped."`) },
  { when: (s) => !!FR.solved(s) && NF("q_maisie_junho")(s), ...AFF("junho", 2, "Checked the frames properly") },
  { when: (s) => !!FR.solved(s) && NF("q_maisie_junho")(s), ...LEARN("junho_x_q_timing") },
  { when: (s) => !!FR.solved(s) && NF("q_maisie_junho")(s), ...NOTE("junho", "Checked Wren's eight frames for Maisie's Scrap Plow until every rivet went one way.") },
  { when: (s) => !!FR.solved(s), flag: "q_maisie_junho" },
  { when: (s) => !FR.solved(s), ...JU(`"Still a hitch. Take the folder. Look at the rivets on the tracks, not at the arm. Come back when it reads clean."`) },
  { when: (s) => FR.tries(s) >= 3 && !FR.solved(s), time: 5 },
  { talk: true, time: 5 }
];
OPTS.junho = [
  { text: "\"Could you check an animation for Maisie?\"", when: (s) => OPEN_(s) && F("q_maisie_idea_seen")(s) && NF("q_maisie_frames")(s) && NF("q_maisie_junho_asked")(s) && UP("junho")(s),
    steps: [ME("\"Could you check an animation for Maisie?\""),
      JU(`"Observation: I can't check frames I haven't seen." A pause, while he decides that was unkind. "Suggestion: bring them to me, and I'll go through them sheet by sheet."`),
      { flag: "q_maisie_junho_asked" },
      { talk: true, time: 1 }] },
  { text: "\"Could you check Wren's frames? Something's off.\"", when: (s) => OPEN_(s) && F("q_maisie_frames")(s) && NF("q_maisie_junho")(s) && UP("junho")(s),
    steps: [ME("\"Could you check Wren's frames? Something's off.\""),
      N("Jun-ho clears the table in front of him, squares the eight sheets with both hands, and lays them out in a row. He loads them onto his tablet one by one, and sets them going in a loop."),
      JU(`"It hitches. Find where."`),
      ...CHECK_STEPS] }
];
// ── Keoni: der Hinweis auf den Strom ──
OPTS.keoni = [
  { text: "\"Could Maisie's porch run the studio table?\"", when: (s) => OPEN_(s) && F("q_maisie_idea_seen")(s) && NF("q_maisie_keoni")(s) && NF("q_maisie_plant")(s) && UP("keoni")(s),
    steps: [ME("\"Could Maisie's porch run the studio table?\""),
      KE(`"Can fix." He thinks about it. "No. Can't fix. That porch is a kettle circuit with a workbench on it. I've rewired it twice, and it's still a kettle."`),
      KE(`"The studio's on the domes' line. That's the plant, under the Trial Domes. That's Helical's. You'd want Helical."`),
      { flag: "q_maisie_keoni" }, LEARN("keoni_x_q_power"),
      { talk: true, time: 2 }] }
];
// ── Helical: die Anlage unter den Domes ──
OPTS.helical = [
  { text: "\"Could Maisie test the studio table on the plant under the domes?\"",
    when: (s) => OPEN_(s) && NF("q_maisie_plant")(s) && (F("q_maisie_keoni")(s) || KNOWS(s, "maisie_x_plant_grate") || KNOWS(s, "maisie_6")) && UP("helical")(s),
    steps: [ME("\"Could Maisie test the studio table on the plant under the domes?\""),
      HE(`"Forgive me — Miss Voltage has asked me that herself. Twice." He takes off his glasses and looks at them. "I said no twice. You are the third time."`),
      HE(`"She may have the plant for her trials. Evenings. She will close the hatch behind her, and she will not touch the blue cabinet."`),
      HE(`"And tell her —" He puts the glasses back. "Make it move. That's plenty for one year."`),
      { choice: [
        OPT(`"And after it moves? She wants to shake its hand."`, [
          HE(`"Yes." A pause just long enough to notice. "Has the weather turned, do you think? I thought I felt it turn."`),
          { think: "He changed the subject. He didn't even try to hide it." }]),
        OPT(`"Thank you, Professor."`, [HE(`"Thank you for asking properly. It's rarer than you'd think."`)])
      ] },
      { flag: "q_maisie_plant" }, LEARN("helical_x_q_move", "maisie_6"),
      AFF("helical", 1, "Asked for her"), AFF(ID, 1, "Got me into the plant"),
      NOTE("helical", "Let Maisie into the plant under the domes for her trials. \"Make it move. That's plenty for one year.\""),
      { talk: true, time: 3 }] }
];
// ── Tomi: was fehlt, und die Hälfte ──
const TOMI_HINT = (s) => {
  const out = [];
  if (!T.has(s, "motor")) out.push("Motor: Merrick's had a cine projector by the red stall since the boat before last. Market days.");
  if (!T.has(s, "solder")) out.push("Solder: Campus Store, under the counter glass. Six coins, and they've overpriced it by one.");
  if (!T.has(s, "scanners")) out.push("Scanners: Dex. Three dead ones by his counter that he won't sell. Won't sell to you.");
  if (!T.has(s, "prism")) out.push("Glass: the lighthouse has a crate of spares. Mr. Grieve likes being asked. Asked. Not told.");
  if (!F("q_maisie_wren")(s)) out.push("And the drawing's Wren. Everybody knows that but Wren.");
  return out;
};
OPTS.tomi = [
  { text: "\"What's Maisie still short of?\"", when: (s) => OPEN_(s) && F("q_maisie_idea_seen")(s) && NF("q_maisie_tomi")(s) && TOMI_HINT(s).length > 0 && UP("tomi")(s),
    steps: [ME("\"What's Maisie still short of?\""),
      TO(`"Wildcard. For you, information is friend price." He doesn't open the binder; he doesn't need to. "She tells me everything she's after. We go halves on everything. Since the boat."`),
      TO((s) => `"${TOMI_HINT(s).join(" ")}"`),
      TO(`"And when Bex pays her for the table, I'll want my half. That's not a price. That's tradition."`),
      { choice: [
        OPT(`"You'll get your half."`, [{ flag: "q_maisie_tomi_yes" }, TO(`"It's not your money to promise." He grins. "Write it down anyway."`)]),
        OPT(`"Ask Maisie."`, [TO(`"Already did. She said 'Course.' I just like hearing it twice."`), AFF("tomi", 1, "Didn't promise what wasn't mine")])
      ] },
      { flag: "q_maisie_tomi" },
      { talk: true, time: 3 }] }
];
STORY.talkExtra.push((id) => OPTS[id] || null);
})(defineWorld, defineScene);
</script>
