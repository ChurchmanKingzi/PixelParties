<script>/* 71-q-gideon.js */
// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════════
// FIGUREN-QUEST: GIDEON — „The File“ (QUESTS.md › Gideon; Rahmen 70-quests.js). Ein Mann, dem Gideons Familie Geld schuldet, will von ihm
// zu jedem auffälligen Erstjahr ein Papier über Hebel: was jemand braucht, was er fürchtet, wen er liebt. Rowans Seite ist leer, und
// sie ist am Sonntag fällig. Die Quest nennt den Mann NIE beim Namen („a man I owe“); vor Tag 61 ruft er sonntags um sieben an, ab Tag 61
// ist er auf der Insel und will das Papier sonntags um sieben in der Hand (sechster Stock des Towers, nur angedeutet). Das bereitet
// gideon_e2 („By whom“) vor, ohne es vorwegzunehmen. Kein Duell. Geschlossene Module: die Akte STORY.gfile (71-q-gideon-file.js) und
// das Terrassenbuch STORY.terracebook (71-q-gideon-book.js). Szenen q_gideon_…, Flags/Vars q_gideon_…. KEIN Questlog, keine Toasts.
//
// WANN: Start Tag 28–56 (Akt 2: die Quest legt Gideons Auftraggeber offen; Akt 1 erlaubt nur den Schatten), nicht an BLOCK-Tagen. Start morgens
//   in Bungalow 7 (07:00–08:40), Nathan zu Hause; ist Nathan ausgehöhlt, sagt es Baylee auf der Veranda. In Inya-Läufen ist Gideon
//   Opfer: der Rahmen sperrt den Start ab Tag 26 bis memories_back_gideon; eine laufende Quest schützt ihn. Gideon ist nie Wirt.
// ABLAUF
//   Start q_gideon_start: Nathan, laut, beim ersten Frühstück auf der Koje: „Glove guy asked me if you snore! And if you get letters!
//     I said yes to both, was that wrong?“ (Spur 1, q_gideon_nathan). Stufe 1.
//   STUFE 1, Merken. Spur Anni (Option „Has Gideon been anywhere he doesn't usually go?“): ihr Buch, Mr. Pryce zweimal nach neun aus
//     dem Tower, Sand an den Schuhen, die Commons sind „out of pattern“ (q_gideon_anni). Spur Tomi (Option „Has anybody been buying
//     anything about me?“): „Now I'm selling you that I sold it. Same price.“ Drei Coins oder ein Gefallen (q_gideon_tomi,
//     q_gideon_tomi_favor). Zwei Spuren genügen (Nathan zählt); fehlen Anni und Tomi beide, genügt Nathan ab dem Tag danach.
//     Stellen: Option bei Gideon „You've been asking about me.“ nur abends (18:00–22:30) auf der Spectral-Terrasse (sonst „We need to
//     talk.“ → „The terrace, any evening.“). q_gideon_confront: Die Terrasse ist abends nie leer. Vor Zeugen leugnet er makellos
//     (q_gideon_denied, Var q_gideon_deny = Tag; nächster Versuch erst am nächsten Abend). „A word, Gideon. Not here.“: ans Ende der
//     Balustrade hinter den Cabanas; Geständnis, die vier Wege, „A file that's entirely true and entirely useless.“, sechs Überschriften, vier Regeln, sechs Quellen,
//     Karteikarten (STORY.gfile.start), er trägt Rowan ins Terrassenbuch ein (erster Gast, den er je eingetragen hat). Fällig: der erste
//     Sonntag mindestens drei Tage später (DUE_FROM; sonst der nächste, und er sagt es). Stufe 2, Kalender.
//   STUFE 2, Material und Entwürfe. Option „What would you tell a stranger about me?“ bei Nathan, Baylee, Anni, Georgie, Pippa (ab
//     Friendly; trägt sie der Visitor, seine Fassung ohne Schwelle, O-233; darunter „I don't know you that well yet“, an dem Tag nicht noch einmal), Magnus, Cati, Zeynep (öffentliche Bücher,
//     ohne Schwelle). Jede Antwort ist eine Karteikarte (STORY.gfile.give). Das Terrassenbuch gibt „Mr. Pryce“ (Friends), sobald Rowan es
//     liest. Entwurf: abends 18:00–21:45 (O-233) im Lesesaal der Library (Gideon am Tisch, STORY.stageAt), einer je Abend, am Tag vor dem Sonntag
//     zuletzt: q_gideon_draft öffnet die Akte (Pixel-Oberfläche), Gideon nennt genau einen Einwand; ein sauberer Entwurf beendet die
//     Abende (q_gideon_clean). Hat Rowan „Mr. Pryce“ unter Friends gelegt: „You'd put me in it.“ — „You're the one person he can't get
//     any more out of.“ (q_gideon_pryce_said, einmal).
//     Leona (q_gideon_leona, Library 18:00–21:20, an einem Abend NACH dem ersten Entwurf, wenn sie dort sitzt): „You and Mr. Pryce were in
//     here till ten, writing about you. Idle interest.“ Schweigen (q_gideon_leona_kept), andeuten (Flag leona_files_lead) oder Gideon
//     nennen (Flag leona_knows_gideon). Genannt: beim nächsten Treffen merkt Gideon es („You've told someone something about me. I can see
//     it on them.“), nimmt die Akte zurück und schickt am Sonntag den besten bisherigen Entwurf (q_gideon_cold, Var q_gideon_cold_day; Zuneigung −3).
//   ENDE q_gideon_end (Sonntag, Spectral-Terrasse, 19:20–22:45; Ereignis beim Betreten und Klick auf Gideon): er hat um sieben die beste
//     Fassung geschickt (STORY.gfile.send). Sauber: „He said: ‚Dull boy.‘“; sonst nennt er, was drin geblieben ist (Hebel, Name, leere
//     Überschrift, Ungeprüftes). Dann zieht er den linken Handschuh aus, wischt die Handfläche an der Hose ab (gideon_x_sweats) und
//     gibt Rowan zum ersten Mal die Hand: „For once, both copies are the same.“ Den Handschuh gibt er ihm: „I'll know where it is.“
//     QUEST.finish (Skill „Adjourned“), Gegenstand „Gideon's Left Glove“. Kalt (Leona genannt): Handschuh wortlos, kein Händedruck,
//     QUEST.finish, Zuneigung −2. Ohne jeden Entwurf: „I sent what I had. It was all true.“ QUEST.fail (q_gideon_lapsed), seine
//     eigene, wahre Akte geht hinaus (STORY.gfile.send("own")).
//     Nicht da am Sonntagabend: ab dann Option „How did Sunday go?“ (q_gideon_after, gleiche Fassungen ohne Terrasse). Fragt Rowan
//     sieben Tage nicht, endet die Quest still als geschafft (q_gideon_owed); der Handschuh wartet weiter auf die Frage.
// FOLGEN (für marrow_e1, marrow_e2, marrow_e3, leona_e2, gideon_e2; im Code noch nicht gebaut, QUESTS.md › Gideon „Gebaut“):
//   STORY.gfile.quote(s) (harmloser Eintrag, den der Mann ab Tag 61 zitiert), .lever(s) (rent | money_home | phone | stage_fright | pride
//   | aunt_phone), .exposed(s) (Figur, die er ansprechen wird); Flags leona_files_lead, leona_knows_gideon, q_gideon_leona_kept,
//   q_gideon_cold, q_gideon_clean, q_gideon_lapsed.
// TERMINE UND VERFALL: Stufe 1 verfällt nach 14 Tagen ohne Fortschritt still (QUEST.fail, q_gideon_lapsed; er schickt seine eigene
//   Akte), ebenso, wenn kein Fälligkeitssonntag bis Tag 63 mehr ginge (Stellen nur bis Tag 60). Stufe 2 verfällt nicht: der Sonntag
//   kommt; ohne Entwurf siehe oben. Sperrtage über BLOCK; kein Fälligkeitssonntag 35 (Ashtons Party), Sonntag 63 erst nach dem Empfang
//   (ab 21:20); ab Tag 67 Ausgangssperre (O-231). Nach jedem stillen Ende mit seiner eigenen Akte lässt er Rowan durch Nathan (sonst
//   Baylee) ausrichten: „it went out on Sunday“ (q_gideon_sunday, erster Morgen in Bungalow 7 nach jenem Sonntag; O-234).
// STIMMUNG (talkMood): sieben Tage nach q_gideon_cold grüßt Gideon nur „Mr. Vance.“ (q_gideon_cold_mood); am Tag nach dem Leugnen eine
//   Zeile zu höflich (q_gideon_denied_mood).
// GELESEN: met_*, <id>_hollowed, memories_back_<id>, s.post (home, n, out), KNOWS cati_7, s.duels (Placements, Partien gegen Georgie),
//   Zuneigung (BOND), jessica_tea (Terrassenbuch), dee_sent_40.
// NEUE FLAGS: q_gideon_nathan, q_gideon_anni, q_gideon_tomi, q_gideon_tomi_favor, q_gideon_denied, q_gideon_admit, q_gideon_pryce_said,
//   q_gideon_ask_<id>, q_gideon_leona_done, q_gideon_leona_kept, leona_files_lead, leona_knows_gideon, q_gideon_noticed, q_gideon_cold,
//   q_gideon_clean, q_gideon_ended, q_gideon_lapsed, q_gideon_owed, q_gideon_unsent, q_gideon_book_seen, q_gideon_sunday_said; Vars q_gideon_d0, q_gideon_deny, q_gideon_admit_day,
//   q_gideon_due, q_gideon_dday, q_gideon_no_<id>, q_gideon_cold_day, q_gideon_fday, q_gideon_sig, q_gideon_sigday, q_gideon_cin (Uhrzeit des Hinaufkommens fürs Terrassenbuch), q_gideon_sun (Sonntag, an dem seine eigene Akte hinausging).
// NEUE FAKTEN: data/knowledge/k84-q-gideon.json. NEUER GEGENSTAND: „Gideon's Left Glove“ (sprites-items.js).
// NEU AUF DER KARTE: das Terrassenbuch (Pult), Catis Waage und Heft, Zeyneps Klapptisch mit Ledger (71-q-gideon-book.js).
// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════════
(function(world, scene){
const W = STORY.world, Q = STORY.quest, GF = STORY.gfile, TB = STORY.terracebook;
const ID = "gideon";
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
const GI = (t, o) => SAY("gideon", t, o);
const NA = (t, o) => SAY("nathan", t, o);
const BA = (t, o) => SAY("baylee", t, o);
const AN = (t, o) => SAY("anni", t, o);
const TO = (t, o) => SAY("tomi", t, o);
const LE = (t, o) => SAY("leona", t, o);
const RUN = (s) => Q.running(s, ID);
const STG = (s) => Q.stage(s, ID);
const AT_STAGE = (...n) => (s) => RUN(s) && n.indexOf(STG(s)) >= 0;
const MIN = (h, m) => h * 60 + (m || 0);
const AT_LEAST = (m) => ({ run: (s) => { if (s.minutes < m) s.minutes = m; }, _h: ["at_least", m] });
const NOT_HOST = (id) => (s) => { try { return !!(s.flags || {})["memories_back_" + id]
  || !(s.day >= 27 && typeof STORY.visitorHost === "function" && STORY.visitorHost(s) === id); } catch (e) { return true; } };
const UP = (id) => (s) => !(s.flags || {})[id + "_hollowed"] && NOT_HOST(id)(s);
const PLACE = (id, s) => { try { const P = STORY.talkHelp && STORY.talkHelp.place; return P ? P(id, s) : null; } catch (e) { return null; } };
const MET_ = (id) => (s) => !!(s.flags || {})["met_" + id];
const BONDN = (s, id) => { try { return BOND(s, id); } catch (e) { return 1; } };
const KN = (k) => (s) => KNOWS(s, k);
const GLOVE = "Gideon's Left Glove";
const DAYS_ = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const DOW = (d) => ((d - 1) % 7 + 7) % 7;                       // 0 = Montag (Tag 1), 6 = Sonntag
const DAYNAME = (d) => DAYS_[DOW(d)];
const WHEN = (s, d) => d === s.day ? "Tonight" : d === s.day + 1 ? "Tomorrow" : DAYNAME(d);
// ═══════════════ Tage ═══════════════
const BLOCK = new Set([12, 19, 20, 23, 26, 27, 47]);
// Kein Fälligkeitssonntag: 35 (Ashtons Party auf der Terrasse, nur mit Einladung; Bibel AGENDA 35). Tag 63 (Empfang auf der Terrasse,
// 19:00–21:15, Bibel AGENDA 63) geht, aber das Ende beginnt erst nach dem Empfang (END_FROM_D). Letzter Fälligkeitssonntag 63: ab Tag 67
// gilt die Ausgangssperre (Bibel AGENDA 66/67, „all students in their own dorms from nightfall“), dann gibt es keine Abende im Lesesaal
// und auf der Terrasse mehr (OPEN O-231).
const NO_DUE = new Set([35]);
const LAST_DUE = 63;
const START_OK = (s) => s.day >= 28 && s.day <= 56 && !BLOCK.has(s.day) && UP(ID)(s) && (UP("nathan")(s) || UP("baylee")(s));
// Fälligkeit: der erste Sonntag mindestens drei Tage nach dem Geständnis (zwei Abende für Entwürfe), kein Sperrtag
const DUE_FROM = (d) => { let x = d + 1; while (DOW(x) !== 6) x++; if (x - d < 3) x += 7; while (BLOCK.has(x) || NO_DUE.has(x)) x += 7; return x; };
const FIRST_SUN = (d) => { let x = d + 1; while (DOW(x) !== 6) x++; return x; };
const DUE = (s) => V(s, "q_gideon_due") || 0;
// ab Tag 61 ist der Mann auf der Insel (Bibel: marrow, Gästesuite im sechsten Stock): maßgeblich ist der Fälligkeitssonntag
const MR = (s) => (DUE(s) || DUE_FROM(s.day)) >= 61;
const RECEPTION = 63;                                            // Empfang auf der Terrasse bis 21:15: das Ende danach
const END_FROM_D = (d) => d === RECEPTION ? MIN(21, 20) : MIN(19, 20);
const DRAFT_FROM = MIN(18), DRAFT_TO = MIN(21, 45), END_TO = MIN(22, 45);
const END_FROM = (s) => END_FROM_D(DUE(s) || s.day);
const COLD = F("q_gideon_cold");
const NOTICE = (s) => F("leona_knows_gideon")(s) && NF("q_gideon_noticed")(s);
const SENT_TIME = (s) => AT_STAGE(2, 3)(s) && !!DUE(s) && (s.day > DUE(s) || (s.day === DUE(s) && s.minutes >= END_FROM(s)));
const DRAFT_DAY = (s) => AT_STAGE(2)(s) && !!DUE(s) && s.day > (V(s, "q_gideon_admit_day") || 0) && s.day < DUE(s) && !COLD(s) && !GF.clean(s);
const DRAFT_OPEN = (s) => DRAFT_DAY(s) && s.minutes >= DRAFT_FROM && s.minutes < DRAFT_TO && UP(ID)(s);
const END_DUE = (s) => AT_STAGE(2, 3)(s) && DUE(s) === s.day && s.minutes >= END_FROM(s) && s.minutes <= END_TO && NF("q_gideon_ended")(s);

// ═══════════════ Anmelden ═══════════════
Q.def(ID, {
  title: "The File",
  start: "q_gideon_start",
  window: START_OK,
  cheat: (s) => {
    if (s.day < 28) s.day = 29;
    while (!START_OK(s) && s.day < 56) s.day++;   // Fenster Tag 28–56 (danach nur noch Testlauf ohne Stellen)
    s.minutes = MIN(7, 20);
    s.flags = s.flags || {}; s.vars = s.vars || {};
    s.flags.met_gideon = true;
  }
});

// ═══════════════ Spuren ═══════════════
const ANNI_OK = (s) => MET_("anni")(s) && UP("anni")(s);
const TOMI_OK = (s) => UP("tomi")(s);
const TRACES = (s) => (F("q_gideon_nathan")(s) ? 1 : 0) + (F("q_gideon_anni")(s) ? 1 : 0) + (F("q_gideon_tomi")(s) ? 1 : 0);
const CAN_CONFRONT = (s) => AT_STAGE(1)(s) && (TRACES(s) >= 2 || (!ANNI_OK(s) && !TOMI_OK(s) && s.day > (V(s, "q_gideon_d0") || s.day)))
  && V(s, "q_gideon_deny") !== s.day && DUE_FROM(s.day) <= LAST_DUE;
// nur bis halb zehn: das Gespräch dauert, und Rowan muss vor Annis Runde um zehn wieder draußen sein („Out by ten“, 71-q-gideon-file.js)
const ON_TERRACE_EVE = (s) => s.location === "spectral_terrace" && s.minutes >= MIN(18) && s.minutes < MIN(21, 30);
const ON_TERRACE_LATE = (s) => s.location === "spectral_terrace" && s.minutes >= MIN(21, 30);
const D0 = (s) => V(s, "q_gideon_d0") || s.day;

// ═══════════════ Start (Bungalow 7, morgens) ═══════════════
scene("q_gideon_start", {
  background: "commons_room", endAt: "@stay",   // Nathan im Zimmer oder Baylee auf der Veranda: Rowan bleibt, wo das Ereignis ihn fand
  steps: [
    QUEST.begin(ID), QUEST.stage(ID, 1), SET("q_gideon_d0", (s) => s.day),
    { when: NOT(UP("nathan")), jump: "baylee" },
    { show: "nathan" },
    N("Nathan is sitting up in the top bunk with a plate of toast balanced on his knees, which is against two of Mama's rules and one of physics. First breakfast, he calls it. Second breakfast is at Mama's, and he intends to be on time for that as well."),
    NA(`"Oh! ROWAN! I forgot to tell you!" Crumbs, everywhere. "Glove guy asked me if you snore! And if you get letters! I said yes to both, was that wrong?"`),
    { choice: [
      OPT(`"Gideon asked you that? When?"`, [
        NA(`"Yesterday! At the Terraces! He was really polite about it, which is how I knew it was weird. He said 'Mr. Whisper.' Nobody says Mr. Whisper. My DAD doesn't say Mr. Whisper."`) ]),
      OPT(`"Did he say why?"`, [
        NA(`"No! I asked! He said he takes an interest. In what, I said. 'In everything, Mr. Whisper.' And then he WROTE something down. In front of me!"`) ]),
      OPT(`"Yes to both is fine."`, [
        NA(`"Good! Because it's TRUE. You snore like a kettle that's thinking about it." A beat. "No offense."`) ])
    ] },
    NA(`"Then he asked what the letters smell like. I said soap! Because they DO! Your aunt's letters smell like a whole laundromat."`),
    N("He looks at the toast for a moment, and when he goes on it's at about half his usual volume."),
    NA(`"That's not a normal thing to ask. Is it."`),
    { think: "Gideon doesn't ask anything for nothing. And he wrote it down." },
    LEARN("gideon_x_q_asked_nathan"),
    NOTE(ID, "Asked Nathan whether you snore and whether you get letters, and what the letters smell like. Politely. Then wrote it down."),
    { flag: "q_gideon_nathan" },
    { time: 10 },
    { end: true },
    { label: "baylee" },
    { bg: "commons_beach" },
    { show: "baylee" },
    N("Baylee is on the porch step with his coffee, the way he is every morning, looking at the sea as though it might need him."),
    BA(`"Glove fella came by the steps yesterday."`),
    N("A pause."),
    BA(`"Asked if you get letters."`),
    N("A long pause."),
    BA(`"Said I didn't know." He drinks his coffee. "I know."`),
    { think: "Gideon doesn't ask anything for nothing." },
    LEARN("gideon_x_q_asked_nathan"),
    NOTE(ID, "Asked Baylee whether you get letters. Baylee said he didn't know."),
    { flag: "q_gideon_nathan" },
    { time: 10 }
  ]
});

// ═══════════════ Stellen (Spectral-Terrasse, abends) ═══════════════
const NUMW = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
const DUE_SAY = (s) => { const d = DUE(s), first = FIRST_SUN(s.day);
  const tail = d === RECEPTION ? " There's a reception on the terrace that night, until a quarter past nine. Afterwards, when the elevator has taken them all down, come up." : "";
  if (d === first) return `"This Sunday. That leaves ${NUMW[d - s.day - 1] || "a few"} ${d - s.day === 2 ? "evening" : "evenings"} for drafts.${tail}"`;
  if (NO_DUE.has(first)) return `"Not this Sunday. This Sunday the terrace belongs to Mr. Beaumont-Lyle's birthday, and I shall be at it, being pleasant. I've told him the one after.${tail}"`;
  return `"Not this Sunday; it's too close. I've told him the one after. He allows that once.${tail}"`; };
scene("q_gideon_confront", {
  background: "spectral_terrace", endAt: "spectral_terrace",
  steps: [
    { show: "gideon" },
    SET("q_gideon_cin", (s) => s.minutes),
    // Die Terrasse ist abends nie leer (Tagespläne: ab halb neun kommen die Bewohner herauf); allein heißt: ans Ende der Balustrade
    N((s) => s.minutes < MIN(20, 30)
      ? "Gideon has his end of the marble bar, a glass of water he hasn't touched and his notebook closed beside it, angled so that he can see the whole terrace and the stairs. The evening is only starting: towels on the loungers, somebody's music, a game being set out at the far table."
      : "Gideon has his end of the marble bar, a glass of water he hasn't touched and his notebook closed beside it, angled so that he can see the whole terrace and the stairs. The Tower is up for the evening: every lounger taken, somebody's music, a game at the far table with three people watching it."),
    GI((s) => F("q_gideon_denied")(s) ? `"Mr. Vance. Again." Courteous. "You've the look of a man who has thought of a better question."`
      : `"Mr. Vance." Courteous. "Residents and their guests. You have the look of a man with a question."`),
    { choice: [
      OPT("Say it here, in front of the terrace.", [
        ME((s) => `"You've been asking Nathan about me.${F("q_gideon_tomi")(s) ? " And buying things from Tomi." : ""}${F("q_gideon_anni")(s) ? " And Anni has your hours in her book." : ""}"`),
        GI(`"Mr. Whisper," pleasantly, and just loud enough for the nearest loungers, "will tell anybody anything, at volume, before they've finished asking. I asked him whether the cove sleeps well. He told me about you. I could hardly stop him."`),
        GI(`"And Mr. Reyes sells everything that isn't nailed down, and a few things that are. If I bought anything from him, Mr. Vance, it was a rumor about the price of sleeves."`, { when: F("q_gideon_tomi") }),
        GI(`"And Miss Brandt writes down everybody, Mr. Vance. It's what the book is for. I'd be offended to be left out."`, { when: AND(F("q_gideon_anni"), NF("q_gideon_tomi")) }),
        N("Somebody at the next table laughs. Gideon smiles at you, very kindly, the way one smiles at a player who has just shown his hand."),
        { think: "Flawless. He won't give an inch with anyone listening. Another evening, then, and not in front of the whole Tower." },
        { flag: "q_gideon_denied" }, SET("q_gideon_deny", (s) => s.day),
        NOTE(ID, "Denied everything on the terrace, in front of half the Tower, without a single wrong note."),
        { time: 15 },
        { end: true } ]),
      OPT(`"A word, Gideon. Not here."`, [
        N("He looks at you for exactly as long as it takes to decide something. Then he picks up the glass and the notebook and walks, unhurried, past the cabanas to the far end of the balustrade, where the drop below puts people off and the lamps don't quite reach.") ])
    ] },
    N("The noise of the terrace stays behind the cabanas. Below the balustrade there is nothing for two hundred feet but dark air and the surf. The pool throws its green light this far and no farther."),
    ME((s) => `"You've been asking about me. Nathan${F("q_gideon_tomi")(s) ? ". Tomi" : ""}.${F("q_gideon_anni")(s) ? " And Anni has your hours in her book." : ""}"`),
    N("He doesn't deny it. He doesn't do anything at all for a moment, and then he moves his glass an inch to the left along the stone."),
    GI(`"Stand there, Mr. Vance. Not there; there. The lamp should be behind you, not behind me."`),
    GI(`"There is a man I owe." He says it to the dark beyond the balustrade. "My family owes him, strictly speaking. A great deal. I don't know how much, which is rather the point."`),
    GI((s) => s.day >= 61 ? `"He's on the island now. He likes to see the work. Sundays at seven, he holds out his hand."`
      : MR(s) ? `"He telephones on Sundays at seven. Every Sunday. I tell him things. This Sunday he'll be here himself; he likes to see the work. He'll hold out his hand."`
      : `"He telephones on Sundays at seven. Every Sunday. I tell him things."`),
    GI(`"He wants a paper on every first-year worth noticing. What they need. What they're afraid of. Whom they love." A pause. "You were written in by hand, Mr. Vance. You are the most noticeable person on this island, and your page is empty. It's the only empty page I have."`),
    GI(`"Consider the position." He sets the glass on the balustrade between you, like a card. "If I send nothing, he sends somebody less careful than I am."`),
    GI(`"If I send lies, he finds out. He checks everything against a second source. Then he sends somebody less careful, and he looks at me differently."`),
    GI(`"If I send the truth, you live with whatever he does with it."`),
    N("He takes a black notebook out of his inside pocket, and then a second one, identical, and lays them side by side on the stone. He opens both. The left-hand pages are the same in each. The right-hand pages are not."),
    GI(`"There is a fourth way, and I can't do it alone. A file that's entirely true and entirely useless."`),
    { choice: [
      OPT(`"Why tell me?"`, [
        GI(`"Because you asked alone." The thin smile. "And because I can't do the fourth way without the person it's about. I know what's true about you. I don't know what's useless."`) ]),
      OPT(`"You could have just refused him."`, [
        GI(`"I could." Evenly. "And then I would be the empty page."`) ]),
      OPT(`"All right. Let's write it."`, [
        GI(`"Good." He says it the way other people say thank you.`) ])
    ] },
    GI(`"Six headings. Family, Money, Habits, Game, Friends, Weakness. He likes the same six for everybody; it saves him reading."`),
    GI(`"Four rules. One: an entry under every heading. He sends empty headings back, and then he asks somebody else."`),
    GI(`"Two: nothing he can use. No money trouble he could pay. No fear he could promise to cure. No name he could reach somebody through."`),
    GI(`"Three: everything true, and written down somewhere he already reads. Your admission file; don't ask me how he has it, I didn't. Miss Brandt's corridor book. The ladder board."`),
    GI(`"Miss Arslan's ledger. Miss Fagundes's post book; she weighs every letter. And that." He nods at the lectern by the terrace door. "The terrace book."`),
    GI(`"Four: at most one thing he already has. One looks like honesty. Two, and he counts padding."`),
    N("He slides a packet of white index cards along the stone to you, unlined, the cellophane still on."),
    GI(`"Write down what you'd say about yourself. Then ask people what they'd tell a stranger about you. It's a normal question. Friends ask it."`),
    GF.start(),
    { flag: "q_gideon_admit" }, SET("q_gideon_admit_day", (s) => s.day), SET("q_gideon_due", (s) => DUE_FROM(s.day)),
    GI((s) => DUE_SAY(s)),
    GI(`"The reading room in the Library, any evening from six. Bring the cards. One draft an evening; I read slowly, and so does he. I'll tell you what's wrong with it, one thing at a time."`),
    N((s) => `On your way out he stops at the lectern by the terrace door, takes the pen on its brass chain, and writes a single line in a small upright hand. The last thing on it is the time you came up, to the minute, though you never once saw him look at a clock.`),
    TB.sign("gideon_rowan", null, "G. Pryce", (s) => V(s, "q_gideon_cin")),
    GI(`"Guests are signed for." He hangs the pen up again. "It turns out I had to look up which column. Don't make a habit of it."`),
    QUEST.stage(ID, 2),
    AFF(ID, 2, "Asked me alone, and listened"),
    LEARN("gideon_x_q_man_owed", "gideon_x_q_four_ways", "gideon_x_q_two_notebooks", "gideon_x_q_first_signed"),
    TELL(ID, "rowan_x_q_asked_alone"),
    NOTE(ID, "There is a man his family owes. He wants a paper on you by Sunday. Gideon would rather send one that's entirely true and entirely useless, and needs you to write it."),
    { time: 10 },
    TB.out("gideon_rowan")
  ]
});

// ═══════════════ Stimmung (STORY.talkMood) ═══════════════
scene("q_gideon_denied_mood", {
  steps: [
    { show: "gideon" },
    GI(`"Mr. Vance." A shade more courteous than yesterday, which is the only sign that anything happened at all. "Good day to you."`),
    { time: 1, talk: true }
  ]
});
scene("q_gideon_cold_mood", {
  steps: [
    { show: "gideon" },
    N("Gideon says \"Mr. Vance,\" exactly as he always has, and nothing else. His notebook stays shut. You are aware of it being shut."),
    { time: 1, talk: true }
  ]
});
STORY.talkMood = STORY.talkMood || [];
STORY.talkMood.push(
  { id: ID, when: (s) => COLD(s) && s.day - (V(s, "q_gideon_cold_day") || 0) <= 7 && s.day > (V(s, "q_gideon_cold_day") || 0), scene: "q_gideon_cold_mood" },
  { id: ID, when: (s) => AT_STAGE(1)(s) && V(s, "q_gideon_deny") === s.day - 1, scene: "q_gideon_denied_mood" }
);

// ═══════════════ Stufe 2: das Terrassenbuch gibt die Karte „Mr. Pryce“ ═══════════════
scene("q_gideon_book", {
  steps: [
    N((s) => `At the bottom of the last page with any writing on it, in a small upright hand you know: G. Pryce. Guest: ${INIT(s)}. Vance. The time in, to the minute, and the time out.`),
    { when: NF("q_gideon_book_seen"), think: "That's me. As his guest. True, and written down where anybody with a reason can read it." },
    { flag: "q_gideon_book_seen" },
    GF.give("pryce")
  ]
});
TB.after({ when: (s) => AT_STAGE(2, 3)(s) && !GF.has(s, "pryce") && !!TB.signed(s, "gideon_rowan"), scene: "q_gideon_book" });   // Schritt am Ende von terracebook_read

// ═══════════════ Entwürfe (Library, Lesesaal, abends) ═══════════════
const ASSISTS = (s) => [].concat((GF.last(s) || {}).assist || []);
const ASSIST_SAY = (s, i) => GF.said(s, ASSISTS(s)[i] || "").replace(/^Gideon: /, "");
const DRAFTED_TODAY = (s) => V(s, "q_gideon_dday") === s.day;
const LAST_EVE = (s) => s.day + 1 >= DUE(s);
scene("q_gideon_draft", {
  background: "library", endAt: "library",
  steps: [
    { show: "gideon" },
    { when: NOTICE, jump: "notice" },
    { when: DRAFTED_TODAY, jump: "again" },
    N("Gideon has the reading table under the green lamp, two black notebooks squared to its edge, his gloves folded on top of them. The Library is nearly empty; somewhere behind the stacks a trolley squeaks.", { when: (s) => GF.count(s) === 0 }),
    N("Same table, same lamp, the two notebooks squared to the edge. He takes his gloves off to turn pages and puts them on again when he's finished.", { when: (s) => GF.count(s) > 0 }),
    GI((s) => GF.count(s) === 0 ? `"Show me."` : `"Again, then."`),
    { fx: async (C, S) => GF.open(S) },
    GF.record(),
    { when: (s) => !GF.last(s), jump: "none" },
    SET("q_gideon_dday", (s) => s.day),
    // „Mr. Pryce“ unter Friends, beim ersten Mal
    { when: (s) => GF.lastDraftHas(s, "pryce") && NF("q_gideon_pryce_said")(s), jump: "pryce" },
    { label: "verdict" },
    { when: (s) => !!(GF.last(s) || {}).ok, jump: "clean" },
    N("He reads the draft once, then again, the way he goes over a game afterwards, move by move. Then he puts one gloved finger on one card."),
    GI((s) => GF.objection(s)),
    GI((s) => GF.hint(s), { when: (s) => !!GF.hint(s) }),
    { when: (s) => !!(GF.last(s) || {}).assist, jump: "assist" },
    { label: "close" },
    GI((s) => LAST_EVE(s) ? `"That was the last evening. On Sunday I'll send the best of them."` : `"One thing at a time. Tomorrow evening."`),
    AT_LEAST(MIN(21, 30)),
    { time: 15 },
    { exit: "gideon" },
    { end: true },
    { label: "assist" },
    N((s) => ASSISTS(s).length > 1 ? `He takes ${["", "one", "two", "three", "four", "five"][ASSISTS(s).length]} cards from your packet, writes on each in his small upright hand, and slides them across.` : "He takes a card from your packet, writes on it in his small upright hand, and slides it across."),
    GI((s) => ASSIST_SAY(s, 0)), GI((s) => ASSIST_SAY(s, 1), { when: (s) => ASSISTS(s).length > 1 }), GI((s) => ASSIST_SAY(s, 2), { when: (s) => ASSISTS(s).length > 2 }),
    GI(`"From a source I know he reads. Use it or don't."`),
    { jump: "close" },
    { label: "pryce" },
    N("Under Friends, Gideon stops."),
    GI(`"You'd put me in it."`),
    { choice: [
      OPT(`"You're the one person he can't get any more out of."`, [
        N("He looks at the card for a long moment. Then he takes off his left glove, turns the card a degree straighter with a bare fingertip, and puts the glove back on."),
        AFF(ID, 1, "Put me in my own file") ]),
      OPT(`"It's true. It's written down. You signed it yourself."`, [
        GI(`"So I did." Very dry. "How resourceful."`) ])
    ] },
    { flag: "q_gideon_pryce_said" }, LEARN("gideon_x_q_put_me_in"),
    { jump: "verdict" },
    { label: "clean" },
    N("He reads it three times. Then he opens both black notebooks and copies the six lines into each, one after the other, in the same small upright hand, and turns them round so you can see."),
    N("The left-hand pages are the same. So, for once, are the right."),
    GI(`"True. Every line." He blots it. "And nothing in it."`),
    GI((s) => `"It goes on Sunday. You needn't come to the reading room again." A pause. "${DUE(s) === RECEPTION ? "Afterwards, the terrace, when the reception has gone down." : MR(s) ? "Afterwards, the terrace. I'll come up when he's finished with me." : "Afterwards, the terrace. I'll come out after the call."}"`),
    { flag: "q_gideon_clean" },
    AFF(ID, 2, "Built a useless file with me"),
    LEARN("gideon_x_q_clean"),
    NOTE(ID, "Finished the file with him in the Library reading room: six lines, every one true, nothing in it a man could use. He copied it into both notebooks."),
    AT_LEAST(MIN(21, 30)),
    { time: 15 },
    { exit: "gideon" },
    { end: true },
    { label: "none" },
    GI(`"Not tonight, then." He doesn't seem to mind. "The cards will keep. So will I."`),
    { talk: true, time: 2 },
    { end: true },
    { label: "again" },
    GI(`"One draft an evening, Mr. Vance. I'm still reading this one."`),
    { talk: true, time: 1 },
    { end: true },
    { label: "notice" },
    N((s) => PLACE("leona", s) === "library" ? "Gideon looks up when you come in. Then he looks past you, at the corner table by the archive door, where Leona is reading with her steel watch turned to the inside of her wrist. Then back at you."
      : "Gideon looks up when you come in. The corner table by the archive door is empty now; Leona has gone, and left her chair pushed in very exactly. He looks at the chair, and then back at you."),
    GI(`"You've told someone something about me." Quite quietly. "I can see it on them."`),
    N("He doesn't ask whom. He doesn't ask what. He squares the two notebooks, puts them away in his inside pocket, and stands."),
    GI(`"I'll send what we have. Good evening, Mr. Vance."`),
    { flag: "q_gideon_noticed" }, { flag: "q_gideon_cold" }, SET("q_gideon_cold_day", (s) => s.day),
    AFF(ID, -3, "Told someone about me"),
    LEARN("gideon_x_q_noticed"),
    NOTE(ID, "Saw on Leona that you had told her about him. Took the file back; on Sunday he'll send the best draft you had."),
    { exit: "gideon" },
    { time: 10 }
  ]
});

// ═══════════════ Leona (Library, an einem späteren Abend) ═══════════════
const LEONA_DUE = (s) => AT_STAGE(2)(s) && GF.count(s) >= 1 && NF("q_gideon_leona_done")(s)
  && MET_("leona")(s) && UP("leona")(s) && PLACE("leona", s) === "library" && s.minutes >= MIN(18) && s.minutes <= MIN(21, 20) && !COLD(s);
scene("q_gideon_leona", {
  background: "library", endAt: "library",
  steps: [
    { show: "leona" },
    N("Leona is at the corner table of the reading room, by the archive door, with a detective novel face down and a cup of tea she made herself. She doesn't look up until you're level with her, and then she looks up as if she'd been waiting."),
    LE(`"Tomi sells me things too." Mild. "This week he sold me that Mr. Pryce has been buying. About you, mostly."`),
    LE((s) => `"Rowan. You and Mr. Pryce were in here till ten${GF.count(s) >= 2 ? ", again" : ""}, writing about you." She turns a page of the novel she isn't reading. "Idle interest."`),
    { choice: [
      OPT("Say nothing. Smile, and keep walking.", [
        N("You smile. You don't stop."),
        LE(`"You keep other people's secrets." A small nod, as if a column had come out right. "That's rarer than you'd think."`),
        { flag: "q_gideon_leona_kept" }, AFF("leona", 1, "Kept someone else's secret"),
        LEARN("leona_x_q_reading_room"), TELL("leona", "rowan_x_q_discreet") ]),
      OPT(`"Someone's collecting files on first-years."`, [
        LE(`"Is someone." It isn't a question. She doesn't write anything down; she doesn't need to. "Thank you, Rowan. I'll look where you aren't pointing."`),
        { flag: "leona_files_lead" }, AFF("leona", 1, "Told me about the files"),
        LEARN("leona_x_q_reading_room") ]),
      OPT(`"Gideon's being made to write one. About me."`, [
        LE(`"Thank you, Rowan."`),
        N("She writes nothing down, which is somehow worse. Her eyes go once to the reading table under the green lamp, and stay there a moment longer than they need to."),
        LE(`"Made by whom, I wonder." She doesn't ask you. She goes back to the novel.`),
        { flag: "leona_knows_gideon" }, AFF("leona", 2, "Told me about Gideon"),
        LEARN("leona_x_q_reading_room") ])
    ] },
    { flag: "q_gideon_leona_done" },
    NOTE("leona", "Noticed you and Gideon writing in the reading room in the evenings. 'Idle interest.'"),
    { talk: true, time: 3 }
  ]
});

// ═══════════════ Ende (Sonntag, Spectral-Terrasse) ═══════════════
const RES = (s) => GF.result(s) || {};
const LEFT = (s) => { const r = RES(s); const bits = [];
  if (r.levers && r.levers.length) bits.push({ rent: "Your aunt's laundromat was still in it. He noticed. He always notices money first.",
    money_home: "The money going home was still in it. He'll do the sum.", phone: "The phone was still in it. Expect a parcel, and don't open it.",
    stage_fright: "Your hands were still in it. He asked me, very kindly, whether you'd like to meet a man who helps with nerves.",
    pride: "The ranking was still in it. He asked whether you'd like a sponsor.", aunt_phone: "Your Sunday calls were still in it. He asked for the number." }[r.levers[0]] || "There was a handle left in it.");
  if (r.exposed && r.exposed.length) bits.push("He asked who " + ({ nathan: "Nathan Whisper", georgie: "Georgie Santa", freya: "Freya Nordlicht", tobias: "Tobias Crowe", inya: "Inya Bell", fiona: "Fiona Blackwood", maisie: "Maisie Voltage" }[r.exposed[0]] || "your friend") + " is. I told him what's in the admission file. He'll ask somebody else for the rest.");
  if (r.empty) bits.push("There was an empty heading. He'll ask somebody else to fill it.");
  if (r.unver) bits.push("Some of it was nowhere written down. He'll go and look himself.");
  if (r.pad) bits.push("He said it was padded.");
  return bits.slice(0, 2).join(" "); };
const END_STEPS = (late) => [
  { run: (s) => { if (!GF.sent(s)) GF.send(GF.count(s) ? "draft" : "own").run(s); } },
  { run: (s) => { if (RUN(s) && STG(s) < 3) QUEST.stage(ID, 3).run(s); } },
  { show: "gideon" },
  { when: (s) => GF.count(s) === 0, jump: "none" },
  { when: (s) => COLD(s) || NOTICE(s), jump: "cold" },
  late ? N("Gideon finishes the page he is on, marks it, and closes the book before he looks up. He has clearly been expecting you, and has clearly decided not to say so.")
    : N((s) => DUE(s) === RECEPTION ? "The reception is over. The quartet is packing its cases, the silent attendant is collecting glasses, and the last white jackets are going down in the elevator in fours. Gideon is at the far balustrade with a glass of water he hasn't touched, and the look of a man who has been very polite for two hours to somebody he owes."
      : s.minutes > MIN(19, 40) ? (MR(s) ? "Gideon is at his end of the marble bar with a glass of water he hasn't touched. It's done; you can tell by the way he's sitting, which is very straight." : "Gideon is at his end of the marble bar with a glass of water he hasn't touched. The call is over; you can tell by the way he's sitting, which is very straight.")
      : MR(s) ? "Gideon comes out through the terrace door at twenty past seven with the look of a man who has just been one floor down, in a guest suite, being very polite to somebody he owes."
      : "Gideon comes out through the terrace door at twenty past seven with the look of a man who has just been on the telephone and been very polite for a long time."),
  GI((s) => RES(s).clean ? (MR(s) ? `"Delivered." He sits down. "He read it twice. Then he said: 'Dull boy.'" A pause. "He said it fondly. I've never heard him say anything fondly."`
      : `"Sent." He sits down. "I read it to him. He had me read it twice. Then he said: 'Dull boy.'" A pause. "He said it fondly. I've never heard him say anything fondly."`)
    : `"${MR(s) ? "Delivered" : "Sent"}. The best of the drafts." He sits down. "${LEFT(s)}"`),
  N("Then he takes off his left glove, finger by finger, and wipes his palm on his trousers, twice, quickly, the way you'd wipe down a card table before a game. His hand is damp. He holds it out anyway."),
  GI(`"For once, both copies are the same."`),
  { choice: [
    OPT("Shake his hand.", [
      N("His grip is brief and exact, and damp, and he doesn't apologize for it.") ]),
    OPT(`"Your hand's wet."`, [
      GI(`"Yes." He doesn't take it back. "That's what the gloves are for."`),
      N("You shake it. Brief, exact, damp. He doesn't apologize for it.") ])
  ] },
  N("He looks at the glove in his other hand as if it belonged to somebody else, and holds it out to you."),
  GI(`"Keep it." The thin smile. "I'll know where it is."`),
  { item: GLOVE },
  { when: (s) => RES(s).clean, ...AFF(ID, 3, "Shook my hand") },
  { when: (s) => !RES(s).clean, ...AFF(ID, 1, "Shook my hand") },
  LEARN("gideon_x_sweats", "gideon_x_q_glove"),
  TELL(ID, "rowan_x_q_shook_hand"),
  NOTE(ID, "Took off his left glove after the Sunday call, wiped his palm and shook your hand for the first time: \"For once, both copies are the same.\" Gave you the glove. \"I'll know where it is.\""),
  { flag: "q_gideon_ended" },
  { run: (s) => { if (RUN(s)) QUEST.finish(ID).run(s); } },
  { time: 20 },
  { end: true },
  { label: "cold" },
  N((s) => late || s.minutes > MIN(19, 40) ? "Gideon gets up when he sees you, as if he'd been waiting to be able to leave." : "Gideon comes out through the terrace door at twenty past seven, and sees you, and doesn't stop."),
  GI(`"You've told someone something about me. I can see it on them."`, { when: NOTICE }),
  { flag: "q_gideon_noticed" }, { flag: "q_gideon_cold" },
  N("He takes off his left glove as he passes, folds it once, and puts it into your hand without a word. Then he goes back inside."),
  { exit: "gideon" },
  { think: "He gave me the glove. He didn't give me his hand." },
  { item: GLOVE },
  AFF(ID, -2, "Gave you the glove and nothing else"),
  LEARN("gideon_x_q_glove"),
  NOTE(ID, "Sent the file on Sunday without you. Gave you his left glove without a word, and went inside."),
  { flag: "q_gideon_ended" },
  { run: (s) => { if (RUN(s)) QUEST.finish(ID).run(s); } },
  { time: 5 },
  { end: true },
  { label: "none" },
  GI(`"I sent what I had." Quietly. "It was all true."`),
  N((s) => s.location === "spectral_terrace" ? "He doesn't say anything else. He doesn't need to. He goes back in through the terrace door, and the lamp over the lectern swings a little in the draft behind him."
    : "He doesn't say anything else. He doesn't need to. He inclines his head, exactly as far as manners require, and goes."),
  { exit: "gideon" },
  AFF(ID, -2, "Left me to send the truth"),
  NOTE(ID, "Sent his own file on Sunday, because you never brought him a draft. \"It was all true.\""),
  { flag: "q_gideon_ended" }, { flag: "q_gideon_lapsed" },
  { run: (s) => { if (RUN(s)) QUEST.fail(ID).run(s); } },
  { time: 5 }
];
scene("q_gideon_end", { background: "spectral_terrace", endAt: "spectral_terrace", steps: END_STEPS(false) });
scene("q_gideon_after", { steps: END_STEPS(true) });

// ═══════════════ Sonntag, kurz vor sieben: Gideon in der Lobby (der Anruf; ab Tag 61 der Aufzug zum Mann) ═══════════════
// Spieltest 15.12.2026: Laut Text kommt er um 19:20 „durch die Terrassentür“; bis dahin stand er laut Tagesplan sichtbar auf der Terrasse.
// Jetzt wartet er ab 18:45 vor der Glastür des Towers (Atrium; Telefon, ab Tag 61 bis sieben der Aufzug) und kommt um 19:20 auf die Terrasse;
// am Empfangsabend (Tag 63) ist er beim Empfang.
const PHONE = (s) => AT_STAGE(2, 3)(s) && !!DUE(s) && DUE(s) === s.day && DUE(s) !== RECEPTION && NF("q_gideon_ended")(s) && UP(ID)(s)
  && s.minutes >= MIN(18, 45) && s.minutes < (MR(s) ? MIN(19) : END_FROM(s));
scene("q_gideon_phone", {
  steps: [
    { show: "gideon" },
    N((s) => MR(s) ? "Gideon is standing by the glass doors of the Tower, very straight, with a sheet of paper folded once in his gloved hand. Behind the glass the elevator is coming down for him; he watches the numbers."
      : s.minutes < MIN(19) ? "Gideon is standing by the glass doors of the Tower, a little apart from everybody, with a small black phone in his gloved hand, screen down, as if it might look at him if he turned it over."
      : "Gideon is by the glass doors of the Tower with a small black phone to his ear. He isn't saying anything. He is listening, very straight, the way he sits at a table while the other player thinks."),
    GI(`"Not now, Mr. Vance." Quietly. "Seven o'clock is his. The terrace, afterwards."`, { when: (s) => s.minutes < MIN(19) }),
    N("He lifts one gloved finger, without looking at you: not now. Afterwards.", { when: (s) => s.minutes >= MIN(19) }),
    { talk: true, time: 1 }
  ]
});

// ═══════════════ Ereignisse ═══════════════
W.events.push(
  { id: "ev_q_gideon_start", scene: "q_gideon_start", from: "07:00", to: "08:40",
    when: (s) => START_OK(s) && Q.ready(s, ID) && (UP("nathan")(s) ? (s.location === "commons_room" && PLACE("nathan", s) === "commons_room")
      : (s.location === "commons_beach" && PLACE("baylee", s) === "commons_beach")) },
  { id: "ev_q_gideon_leona", scene: "q_gideon_leona", from: "18:00", to: "21:20",
    when: (s) => LEONA_DUE(s) && s.location === "library" && V(s, "q_gideon_dday") !== s.day },
  { id: "ev_q_gideon_end", scene: "q_gideon_end", from: "19:20", to: "22:45",   // Tag 63: erst ab 21:20 (END_DUE)
    when: (s) => END_DUE(s) && s.location === "spectral_terrace" }
);

// ═══════════════ Bühnenplätze (STORY.stageAt) ═══════════════
STORY.stageAt = STORY.stageAt || [];
STORY.stageAt.push({ id: ID, lid: "library", spot: ["campus_core__0", 10, 11], tag: "q_gideon_draft", own: true, scene: "q_gideon_draft",
  when: (s) => { try { return !!s && (DRAFT_OPEN(s) || (NOTICE(s) && AT_STAGE(2)(s) && DRAFT_DAY(s) && s.minutes >= DRAFT_FROM && s.minutes < DRAFT_TO)); } catch (e) { return false; } } });
STORY.stageAt.push({ id: ID, lid: "spectral_lobby", spot: ["spectral", 33, 31], tag: "q_gideon_phone", own: true, scene: "q_gideon_phone",
  when: (s) => { try { return !!s && PHONE(s); } catch (e) { return false; } } });
STORY.stageAt.push({ id: ID, lid: "spectral_terrace", spot: ["spectral", 31, 43], tag: "q_gideon_end", own: true, scene: "q_gideon_end",
  when: (s) => { try { return !!s && END_DUE(s); } catch (e) { return false; } } });

// ═══════════════ Morgens: Verfall, Sonntag verpasst (STORY.earlyWake; liefert nie eine Weckzeit) ═══════════════
const LAPSE_DAYS = 14;
STORY.earlyWake = STORY.earlyWake || [];
STORY.earlyWake.unshift((s) => {
  try {
    if (!RUN(s)) return null;
    const v = s.vars, f = s.flags || {};
    // Sonntag vorbei: abgeschickt ist abgeschickt; nach sieben Tagen ohne Nachfrage endet die Quest still (der Handschuh wartet)
    if (STG(s) >= 2 && v.q_gideon_due && s.day > v.q_gideon_due) {
      if (!GF.sent(s)) GF.send(GF.count(s) ? "draft" : "own").run(s);
      if (STG(s) < 3) QUEST.stage(ID, 3).run(s);
      if (!GF.count(s)) { f.q_gideon_lapsed = true; f.q_gideon_unsent = true; v.q_gideon_fday = s.day - 1; v.q_gideon_sun = v.q_gideon_due; QUEST.fail(ID).run(s); return null; }
      if (s.day - v.q_gideon_due >= 7) { f.q_gideon_owed = true; QUEST.finish(ID).run(s); }
      return null;
    }
    if (STG(s) !== 1) return null;
    // zu spät zum Stellen (kein Fälligkeitssonntag bis LAST_DUE mehr): still zu Ende wie der Verfall
    if (DUE_FROM(s.day) > LAST_DUE) { f.q_gideon_lapsed = true; v.q_gideon_fday = s.day - 1; v.q_gideon_sun = FIRST_SUN(s.day - 1); GF.send("own").run(s); QUEST.fail(ID).run(s); return null; }
    const sig = [STG(s), f.q_gideon_anni ? 1 : 0, f.q_gideon_tomi ? 1 : 0, f.q_gideon_denied ? 1 : 0, v.q_gideon_deny || "-"].join(":");
    if (v.q_gideon_sig !== sig) { v.q_gideon_sig = sig; v.q_gideon_sigday = s.day; return null; }
    if (s.day - (v.q_gideon_sigday || s.day) < LAPSE_DAYS) return null;
    f.q_gideon_lapsed = true; v.q_gideon_fday = s.day - 1; v.q_gideon_sun = FIRST_SUN(s.day - 1);   // er schickt sie am nächsten Sonntag
    GF.send("own").run(s);
    QUEST.fail(ID).run(s);
  } catch (e) {}
  return null;
});

// ═══════════════ Nach dem stillen Ende: „It went out on Sunday.“ (O-234) ═══════════════
// Endet die Quest still mit Gideons eigener Akte (Stufe 1 verfallen oder zu spät; Stufe 2 ohne Entwurf und Rowan nicht am Sonntag da),
// schließt eine Zeile den Faden: Gideon lässt es Rowan durch Nathan ausrichten (ist Nathan ausgehöhlt, durch Baylee), am ersten Morgen in
// Bungalow 7 nach dem Sonntag, an dem die Akte hinausging (Var q_gideon_sun), höchstens zehn Tage lang. Hat Rowan schon „How did Sunday
// go?“ gefragt (q_gideon_ended), entfällt sie. Flag q_gideon_sunday_said.
const SUN_SAID_DUE = (s) => F("q_gideon_lapsed")(s) && NF("q_gideon_ended")(s) && NF("q_gideon_sunday_said")(s) && !RUN(s) && !!V(s, "q_gideon_sun")
  && s.day > V(s, "q_gideon_sun") && s.day - V(s, "q_gideon_sun") <= 10 && !BLOCK.has(s.day) && (UP("nathan")(s) || UP("baylee")(s));
const SUN_EVE = (s) => s.day === V(s, "q_gideon_sun") + 1;
const SUN_THINK = () => [
  { think: "His own file. All of it true, and all of it about me. I never brought him a draft.", when: F("q_gideon_admit") },
  { think: "Whatever he was writing down about me. It's gone now, to whoever he writes for.", when: NF("q_gideon_admit") }
];
scene("q_gideon_sunday", {
  background: "commons_room", endAt: "@stay",   // wie q_gideon_start: Nathan im Zimmer oder Baylee auf der Veranda
  steps: [
    { flag: "q_gideon_sunday_said" },
    { when: NOT(UP("nathan")), jump: "baylee" },
    { show: "nathan" },
    N("Nathan is halfway into a sock when you sit up, and whatever he has been saving is plainly too big to wait for the other one."),
    NA((s) => `"ROWAN. Glove guy found me ${SUN_EVE(s) ? "last night" : "on Sunday night"}. At the Terraces. He didn't walk up, he sort of APPEARED, like a waiter."`),
    NA(`"He said, 'Mr. Whisper, would you tell Mr. Vance it went out on Sunday.' And I said, what did? And he said, 'He'll know, or he won't. Either way, it's gone.' And then he said THANK YOU. Like I'd passed him the salt!"`),
    N("He gets the sock on, finally, and looks at you over his knee."),
    NA(`"So it went out on Sunday." Quieter. "Do you know what went out?"`),
    ...SUN_THINK(),
    NOTE(ID, "Sent word through Nathan that \"it went out on Sunday.\" He didn't say what, and Nathan didn't know."),
    { time: 5 },
    { end: true },
    { label: "baylee" },
    { bg: "commons_beach" },
    { show: "baylee" },
    N("Baylee is on the porch step with his coffee. He waits until you're beside him."),
    BA((s) => `"Glove fella. ${SUN_EVE(s) ? "Last night" : "Sunday night"}."`),
    N("A pause."),
    BA(`"Said to tell you it went out Sunday."`),
    N("A long pause."),
    BA(`"Didn't say what." He drinks his coffee. "Didn't ask."`),
    ...SUN_THINK(),
    NOTE(ID, "Sent word through Baylee that \"it went out Sunday.\" He didn't say what."),
    { time: 5 }
  ]
});
W.events.push(
  { id: "ev_q_gideon_sunday", scene: "q_gideon_sunday", from: "07:00", to: "08:40",
    when: (s) => SUN_SAID_DUE(s) && (UP("nathan")(s) ? (s.location === "commons_room" && PLACE("nathan", s) === "commons_room")
      : (s.location === "commons_beach" && PLACE("baylee", s) === "commons_beach")) }
);

// ═══════════════ Kalender (nur der feste Termin, den Rowan kennt) ═══════════════
(window.ppDatesExtra = window.ppDatesExtra || []).push(
  { day: (s) => AT_STAGE(2)(s) && DUE(s) ? DUE(s) : null, at: (s) => DUE(s) === RECEPTION ? "21:20" : "19:20", short: "Gideon: Sunday",
    title: "Gideon sends the file at seven. Afterwards, the Spectral terrace", place: "spectral_terrace",
    known: (s) => AT_STAGE(2)(s) && !!DUE(s) }
);

// ═══════════════ Gesprächsoptionen (99-talk-route.js, STORY.talkExtra) ═══════════════
STORY.talkExtra = STORY.talkExtra || [];
const OPTS = {};
const ASK = "\"What would you tell a stranger about me?\"";
const ASKABLE = (id) => (s) => AT_STAGE(2)(s) && !SENT_TIME(s) && !COLD(s) && NF("q_gideon_ask_" + id)(s) && V(s, "q_gideon_no_" + id) !== s.day && UP(id)(s);
// Antwort mit Karte(n) oder, unter Friendly, die Absage (an dem Tag nicht noch einmal)
const ANSWER = (id, gate, no, yes, keys) => [
  ME(ASK),
  { when: (s) => !gate(s), jump: "no_" + id },
  ...yes,
  ...keys.map(k => GF.give(k)),
  { flag: "q_gideon_ask_" + id },
  { talk: true, time: 2 },
  { end: true },
  { label: "no_" + id },
  ...no,
  SET("q_gideon_no_" + id, (s) => s.day),
  { talk: true, time: 1 }
];
const LOST_G = (s) => { const d = s.duels || {}; const ks = Object.keys(d).filter(k => k.indexOf("georgie") >= 0); return ks.some(k => d[k] === "lost") && !ks.some(k => d[k] === "won"); };
const B1 = (id) => (s) => BONDN(s, id) >= 1;
OPTS.nathan = [
  { text: ASK, when: ASKABLE("nathan"), steps: ANSWER("nathan", B1("nathan"),
    [NA(`"I'd tell them you're my roommate! And then I'd sort of run out." He looks genuinely upset about it. "I don't know you that well yet, Rowan. I'm WORKING on it."`)],
    [NA(`"A STRANGER? Easy. One: he snores. The KETTLE, Rowan. I TOLD you about the kettle. And he eats two breakfasts, which, fine, so do I."`),
     NA(`"Two, and put this in big letters: best friend, me. Nathan Whisper. Bungalow seven, top bunk."`),
     N("He thinks. You can see him thinking; it moves his whole face.", { when: (s) => BONDN(s, "nathan") >= 2 }),
     NA(`"Three. He's nice to me when nobody's looking. That's not for the stranger. That's for you."`, { when: (s) => BONDN(s, "nathan") >= 2 })],
    ["snores", "bestfriend"]) }
];
OPTS.baylee = [
  { text: ASK, when: ASKABLE("baylee"), steps: ANSWER("baylee", B1("baylee"),
    [BA(`"Don't know you that well yet."`), N("A pause."), BA(`"Getting there."`)],
    [N("Baylee thinks about it for so long that you start to think he hasn't heard."),
     BA(`"Gets up before six."`), N("A pause."), BA(`"Looks at the sea."`), N("A long pause."), BA(`"That's all a stranger gets."`)],
    ["sea"]) }
];
OPTS.anni = [
  { text: ASK, when: ASKABLE("anni"), steps: ANSWER("anni", B1("anni"),
    [AN(`"I do not know you that well yet, Mr. Vance. I would not describe a person I do not know. I would show a stranger the book, and you are on two lines of it."`)],
    [AN(`"I would tell a stranger nothing." She takes out the book anyway, and finds the page without looking for it. "I would show them this."`),
     AN(`"Mr. Vance: off Spectral Point before my round at ten. Every time. Not once after." She closes it. "It is the only thing about you I have written down. It is also the most useful thing anyone can say about a guest."`)],
    ["round"]) }
];
OPTS.georgie = [
  { text: ASK, when: ASKABLE("georgie"), steps: ANSWER("georgie", B1("georgie"),
    [SAY("georgie", `"I don't know you that well yet." Very precisely. Then, in case it was rude: "I know your deck."`)],
    [SAY("georgie", `"Your turn three is usually wrong."`), N("She considers whether that was rude, and decides it was accurate."),
     SAY("georgie", `"It's in your replays. Everyone's replays are public. I watched forty."`),
     SAY("georgie", `"And you've never beaten me." Very quietly, to Ember. "Zeynep wrote it down each time."`, { when: LOST_G }),
     { when: LOST_G, ...GF.give("never_georgie") }],
    ["turn3"]) }
];
// Pippa bleibt fragbar, auch wenn der Visitor sie trägt (O-233, Spielgestalter „wie empfohlen“): dann in seiner Fassung (Bibel pippa.guest:
// die Kamera bleibt verschlossen, der Witz kommt nie zu spät, er erzählt anderen, Rowan gehöre ihr), ohne Ausweichen unter Friendly;
// der Abzug stammt von vorher.
const P_VIS = NOT(NOT_HOST("pippa"));
const PRINT = (s) => GF.said(s, "photo").replace(/^Pippa: a print/, "A print").split(". \"")[0];
OPTS.pippa = [
  { text: ASK, when: (s) => AT_STAGE(2)(s) && !SENT_TIME(s) && !COLD(s) && NF("q_gideon_ask_pippa")(s) && V(s, "q_gideon_no_pippa") !== s.day
      && NF("pippa_hollowed")(s) && s.day >= 12, steps: ANSWER("pippa", OR(P_VIS, B1("pippa")),
    [SAY("pippa", `"I don't know you that well yet! I've got you a bit soft round the edges." The grin arrives a little late. "Give it a roll or two."`)],
    [SAY("pippa", `"A stranger? I wouldn't TELL them anything. I'd show them one." She's already in the satchel, among the paper envelopes. "Here. The truest one I've got."`, { when: NOT(P_VIS) }),
     N((s) => PRINT(s) + ", caught mid-sentence, neither of you looking at the camera.", { when: NOT(P_VIS) }),
     SAY("pippa", `"There's a rule: I show people their pictures first. So you're the first to see it."`, { when: NOT(P_VIS) }),
     SAY("pippa", `"I'm busy just now. But for you, never." The grin arrives exactly on time. "A stranger? I wouldn't tell them anything. I'd show them one."`, { when: P_VIS }),
     N("The camera hangs at her hip with the cap on the lens. She takes an envelope out of the satchel without looking for it.", { when: P_VIS }),
     N((s) => PRINT(s) + ", caught mid-sentence, neither of you looking at the camera. The date on the back, in her small square hand, is weeks old.", { when: P_VIS }),
     SAY("pippa", `"And then I'd tell them you're mine." She says it the way you'd tell someone the time. "That part's not on the print."`, { when: P_VIS })],
    ["photo"]) }
];
OPTS.magnus = [
  { text: ASK, when: (s) => ASKABLE("magnus")(s) && MET_("magnus")(s), steps: ANSWER("magnus", () => true, [],
    [SAY("magnus", `"A stranger? I'd tell them the numbers. Numbers are the only part a stranger can check." He swipes. He doesn't look up.`),
     SAY("magnus", `"Worst matchup on the ladder: slow control decks. Forty-four point one. Fifteen out of thirty-four." A swipe. "It's on the board, Vance. Anyone can read it. I read it every morning."`)],
    ["worst_rate"]) }
];
OPTS.cati = [
  { text: ASK, when: (s) => ASKABLE("cati")(s) && MET_("cati")(s), steps: ANSWER("cati", () => true, [],
    [SAY("cati", `"A stranger? Wildcard, I'm the post. I'd tell a stranger the grams." She opens the small notebook beside the brass scale and runs a finger down a column.`),
     SAY("cati", (s) => GF.said(s, "grams").replace(/^Cati: /, "").replace(/ It's in my book\."$/, "\"")),
     SAY("cati", `"It's all in my book. Sealed things are none of my business. Weights are."`)],
    ["grams"]) }
];
OPTS.zeynep = [
  { text: ASK, when: (s) => ASKABLE("zeynep")(s) && MET_("zeynep")(s), steps: ANSWER("zeynep", () => true, [],
    [SAY("zeynep", `"Nothing." She doesn't look up from the ledger. "I would show them the ledger. What is stamped happened. What is not, did not."`),
     SAY("zeynep", (s) => `"Placement afternoon: ${["a Resuscitation Potion", "fifteen Smug Coins from the council tin", "one Booster Pack", "two Booster Packs and a prismatic Gathering Storm"][["placement_rana", "placement_r2", "placement_r3"].filter(k => (s.duels || {})[k] === "won").length]}. It is the only payment to you that is written anywhere on this island."`)],
    ["prize"]) }
];
// Stufe 1: Spuren
OPTS.anni.push(
  { text: "\"Has Gideon been anywhere he doesn't usually go?\"", when: (s) => AT_STAGE(1)(s) && NF("q_gideon_anni")(s) && ANNI_OK(s),
    steps: [ME("\"Has Gideon been anywhere he doesn't usually go?\""),
      N("Anni looks at you for a moment as if deciding which paragraph applies. Then she takes a small book out of her jacket, ruled in red, and opens it at a page she doesn't have to look for."),
      AN(`"I am not noting it. I am telling you."`),
      AN((s) => `"${DAYNAME(D0(s) - 3)}: Mr. Pryce out of the Tower at 20:51, in at 21:47. ${DAYNAME(D0(s) - 1)}: out at 20:58, in at 21:52. Both nights there was sand on the stairs after him. Commons sand; it is coarser."`),
      AN(`"He does not go to the Commons. He told the whole terrace so in the first week: only for a debt of honor. It is out of pattern."`),
      AN(`"I keep his hours, Mr. Vance. They are not in any timetable."`),
      N("She closes the book, squares it, and puts it away."),
      { flag: "q_gideon_anni" }, LEARN("anni_x_q_gideon_hours"),
      NOTE("anni", "Keeps Gideon's hours in a red-ruled book. Twice in one week he went out to the Commons after nine and came back with sand on his shoes. \"It is out of pattern.\""),
      { talk: true, time: 3 }] }
);
OPTS.tomi = [
  { text: "\"Has anybody been buying anything about me?\"", when: (s) => AT_STAGE(1)(s) && NF("q_gideon_tomi")(s) && TOMI_OK(s),
    steps: [ME("\"Has anybody been buying anything about me?\""),
      TO(`"Wildcard. Okay. Policy talk." He opens the binder from the back, where the notebook lives. "Glove-boy bought what you get in the post. I sold him the truth; it's policy. What comes in on the boat is public, the boat's public."`),
      TO(`"Now I'm selling you that I sold it. Same price."`),
      TO(`"Three coins. Or a favor, I'm flexible. I write favors down."`),
      { choice: [
        OPT("Pay him three Smug Coins.", [{ coins: -3 }], { when: (s) => (s.coins || 0) >= 3, goto: "told" }),
        OPT(`"Put it down as a favor."`, [{ flag: "q_gideon_tomi_favor" }, TO(`"Favor it is." He writes a line. "I'll know which one when I see it."`)], { goto: "told" }),
        OPT(`"Never mind."`, [TO(`"Offer stands. Prices don't."`), { talk: true, time: 1 }, { end: true }])
      ] },
      { label: "told" },
      TO((s) => `"Two visits. He asked what comes for you: your aunt's letters, every other boat, they smell like soap, I gave him that one free. He asked if money comes. ${F("dee_sent_40")(s) ? "I said once. I don't round." : "I said no. I don't round."}"`),
      TO((s) => `"And this one's on the house, because it isn't about you: you're not my only customer this week." He shuts the binder. "That's all you get for ${F("q_gideon_tomi_favor")(s) ? "a favor" : "three"}."`),
      { flag: "q_gideon_tomi" }, LEARN("tomi_x_q_sold_gideon"),
      NOTE("tomi", "Sold Gideon what you get in the post, then sold you that he'd sold it. Same price."),
      { talk: true, time: 3 }] }
];
OPTS.gideon = [
  { text: "\"You've been asking about me.\"", when: (s) => CAN_CONFRONT(s) && ON_TERRACE_EVE(s),
    steps: [{ scene: "q_gideon_confront" }] },
  { text: "\"We need to talk. About Nathan.\"", when: (s) => CAN_CONFRONT(s) && !ON_TERRACE_EVE(s),
    steps: [ME("\"We need to talk. About Nathan.\""),
      GI(`"Mr. Whisper." Unhurried. "Everybody needs to talk about Mr. Whisper eventually. The terrace, any evening. I'm always there."`, { when: NOT(ON_TERRACE_LATE) }),
      GI(`"Not at this hour. Miss Brandt walks her round at ten, and whoever is still talking goes into her book." He doesn't look at a clock. "Tomorrow, Mr. Vance. Earlier."`, { when: ON_TERRACE_LATE }),
      { talk: true, time: 1 }] },
  { text: "\"About the file…\"", when: (s) => AT_STAGE(2)(s) && !SENT_TIME(s) && !COLD(s),
    steps: [ME("\"About the file…\""),
      GI((s) => GF.clean(s) ? `"It's finished. ${WHEN(s, DUE(s))} at seven it goes. Afterwards, the terrace."`
        : `"${WHEN(s, DUE(s))} at seven. The reading room, any evening from six until then.${GF.count(s) ? "" : " You haven't shown me a draft yet."}"`),
      { choice: [
        OPT(`"Tell me the rules again."`, [
          GI(`"An entry under every heading. Nothing he can pay for, cure, or reach somebody through. Everything true and written down where he already reads. At most one thing he has already."`) ]),
        OPT(`"Where would any of this be written down?"`, [
          GI(`"Your admission file. Miss Brandt's corridor book. The ladder board. Miss Arslan's ledger. Miss Fagundes's post book. The book by the terrace door." He counts them on gloved fingers. "Six. He reads all six."`) ]),
        OPT(`"Never mind."`, [])
      ] },
      { talk: true, time: 1 }] },
  { text: "\"How did Sunday go?\"", when: (s) => AT_STAGE(2, 3)(s) && SENT_TIME(s) && NF("q_gideon_ended")(s) && !END_DUE(s),
    steps: [ME("\"How did Sunday go?\""), { scene: "q_gideon_after" }] },
  { text: "\"How did Sunday go?\"", when: (s) => !RUN(s) && NF("q_gideon_ended")(s) && (F("q_gideon_owed")(s) || (F("q_gideon_unsent")(s) && s.day - DUE(s) < 14)),
    steps: [ME("\"How did Sunday go?\""), { scene: "q_gideon_after" }] }
];
STORY.talkExtra.push((id) => OPTS[id] || null);
})(defineWorld, defineScene);
</script>
