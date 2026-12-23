<script>/* 71-q-georgie.js */
// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════════
// FIGUREN-QUEST: GEORGIE — „Ember's Wing“ (QUESTS.md › Georgie; Rahmen 70-quests.js). Embers Flügel ist am Ansatz eingerissen: Sie hing
// an Georgies Tasche an genau diesem Flügel, und die schwere, selbstschließende Tür des Spectral Tower war schneller als Georgie.
// Georgie bittet niemanden. Rowan merkt es über drei Spuren und setzt sie zusammen; der Kern ist eine Tür, die er aufhält:
// „Would you like help?“ statt „Give her here“ oder Wegsehen, und sie sagt selbst ja. Dann der Ausflug in die Stadt (Rowan trägt sie
// bei Thandi aus), der Faden von Tinkas Garnwand, die Stichbahn an Tinkas Tisch, und am Donnerstag das Funktelegramm des Vaters an
// Catis Postschalter: Georgie zählt die Wörter (sie kosten Geld, ihr eigenes) und zahlt extra für MY FRIEND FIXED HER STOP.
// Kein Duell. Geschlossenes Modul: Garnwand und Stichbahn STORY.stitch (71-q-georgie-stitch.js). Szenen q_georgie_…, Flags/Vars q_georgie_….
// KEIN Questlog, keine Toasts. Kalender nur für feste Termine (der Ausflug, der Donnerstag); sonst erinnert Georgie im Gespräch.
//
// WANN: Tag 8–75, nicht an BLOCK-Tagen. Start auf der Spectral Terrace 14:00–17:00, Georgie laut Tagesplan dort, trocken. In Pippa-Läufen
//   ist Georgie Opfer: der Rahmen sperrt den Start ab Tag 26 bis memories_back_georgie; eine laufende Quest schützt sie. Georgie ist nie
//   Wirtin; keine Visitor-Fassung für sie. Pippa (Spur 3) kann ab Tag 27 Wirtin sein: dann fehlt ihre Spur (UP), siehe Spuren.
// ABLAUF
//   Start q_georgie_start (Terrasse): Übungspartie mit Georgie (erzählt, kein Duell). Ember sitzt nicht auf der Tischkante, sondern unter
//     Georgies Strickjacke auf dem Stuhl. „She's resting.“ Stufe 1.
//   STUFE 1, Merken. Drei Spuren, je einmal: Jessica (Gesprächsoption; Suite nebenan: Weinen durch die Wand in der Nacht, sie hält es für
//     das Telegramm, Ember am Morgen falsch herum unter dem Arm; nennt Pippa), Pippa (Gesprächsoption ab Tag 12, erste Abzüge erst nach
//     ihrem Dunkelkammer-Donnerstag Tag 11; Abzüge vom Donnerstag, Regel „erst
//     dem Abgebildeten zeigen“, Georgie sagte „Keep it“: auf einem Abzug hängt Embers Flügel schief; nennt Jessica), Georgie selbst an einem
//     späteren Tag (talkMood q_georgie_mood: Ember wieder nicht da, Hand wie ein Deckel auf ihr; q_georgie_seen2). Zwei der drei genügen
//     (Pippa als Wirtin oder Jessica nicht ansprechbar: kein Softlock). Option bei Georgie „About Ember…“ (q_georgie_ask): Vermutungen
//     („your dad's telegram?“ falsch, „Jessica heard you crying“ Fehlgriff −1, „Is it Ember's wing?“), dann die Tür: „Would you like
//     help?“ (warten, sie sagt selbst ja) / „Give her here“ (sie gehorcht sofort und nimmt Ember zurück, −1 einmal) / „She'll be fine“
//     (Wegsehen). Falsch: kein Scheitern, die Option kommt mit neuem Text wieder (q_georgie_revealed).
//     Ja: Georgie plant selbst (Faden muss grün sein; Thandis Kasten hat schwarz und weiß; Tinkas Wand hinter dem Schaufenster; in die
//     Stadt nur mit jemandem über achtzehn im grünen Buch). Termin: nächster Di, Mi oder Fr ohne Sperre, 14:00 in der Lobby (Tinka ist Di–Sa
//     in der Maison; samstags leitet Thandi um drei den Chor, donnerstags ist Georgie Pippas „Uhr“ in der Dunkelkammer; Thandi bleibt für die Viertelstunde unten). Liegen Sperrtage dazwischen,
//     sagt Georgie „Not before.“ (TRIP_SAY). Stufe 2, Kalender.
//   STUFE 2, der Ausflug q_georgie_out (Lobby, 13:45–14:45 am Termintag; Ereignis beim Betreten und Klick auf Georgie): Thandi fragt
//     „Back by when?“ (vier / halb fünf / fünf; „before supper“ ist keine Zeit), trägt aus (Ort, Begleitung R. Vance über INIT, Uhrzeit),
//     Ember unterschreibt mit „E.“. Weg in die Stadt (Georgie zählt Schritte). Maison: Tinka, die Garnwand (STORY.stitch.yarn; die Wahl
//     ändert nur die Reaktion), Tinkas Vorführung, die Stichbahn (STORY.stitch.sew; Zeit nach Neuanfängen, Bewertung clean/good/rough →
//     Zuneigung und Zeilen). Rückweg, Thandi trägt die Minute ein: zu spät → sie nennt die Minuten, Rowan kann es auf sich nehmen.
//     Georgie lädt Rowan zum Donnerstag ein (16:45, Postschalter; donnerstags ist sie bis halb fünf Pippas „Uhr“ in der Dunkelkammer).
//     Stufe 3, Kalender.
//     Verpasst (bis 14:45 nicht in der Lobby): Georgie wartet bis Viertel vor drei, Thandi trägt „not used“ ein; Option „I'm sorry I didn't
//     come.“ (q_georgie_rebook, −1) legt EINEN neuen Termin. Zweites Verpassen: Thandi näht Ember mit Schwarz, QUEST.fail (q_georgie_lapsed).
//   STUFE 3, der Donnerstag q_georgie_wire (Campus Store, 16:30–16:58; Ereignis und Klick auf Georgie am Schalter): Cati gibt das
//     Telegramm (GEORGIE STOP NOTHING ABOUT EMBER LAST WEEK STOP HOW IS SHE STOP PAPA), Georgie zählt (Geld für zehn Wörter, vom Vater
//     in datierten Umschlägen mitgegeben): EMBER WING TORN STOP MENDED GREEN STOP ALL WELL STOP (zehn, ohne Namen), und zahlt mit dem
//     Geld der nächsten Woche fünf Wörter extra: MY FRIEND FIXED HER STOP (fünfzehn). Zeichnung „NOTHING WRONG WITH HER“ (Gegenstand),
//     QUEST.finish (Skill „Hatchling“). Verpasst: ab dem Abend Option „Did your dad's telegram come?“ (q_georgie_late): sie hat ohne
//     Rowan geantwortet, gibt die Zeichnung trotzdem, QUEST.finish. Fragt Rowan eine Woche lang nicht, endet die Quest still als
//     geschafft (q_georgie_owed), die Option bleibt.
// GELD (STYLE, Minderjährige): Zwischen Rowan und Georgie geht kein Geld; den Faden schenkt Tinka, das Telegramm zahlt Georgie selbst.
// TERMINE UND VERFALL: Stufe 1 und 2 verfallen nach 14 Tagen ohne Fortschritt (Spur, Gespräch, Termin) still: QUEST.fail, Flag
//   q_georgie_lapsed (Var q_georgie_fday); ab dem Tag danach einmal die Option „How's Ember?“ (Thandi hat sie mit schwarzem Garn
//   genäht). Stufe 3 verfällt nicht (Ersatz q_georgie_late, nach 7 Tagen stilles Ende q_georgie_owed). Sperrtage über BLOCK.
//   Bettzeit acht im Turm: alles endet vor halb sechs.
// STIMMUNG (talkMood): nur Stufe 1 (q_georgie_mood, drei Fassungen reihum nach Tag und Gesprächszahl): Georgie ist leiser und Ember nicht zu sehen. Ab Stufe 2
//   (sie hat ja gesagt) und nach Ende/Verfall wieder die gewohnte Stufen-Szene.
//
// GELESEN: met_georgie, met_jessica, met_pippa, met_thandi, met_tinka, met_cati, <id>_hollowed, memories_back_<id>; s.giftLog
//   (Sewing Kit, sprites-gifts-1.js); KNOWS georgie_2, georgie_6 (gelernt im Ausflug, damit pippa_darkroom Tag 18 passt), thandi_1.
// NEUE FLAGS: q_georgie_jess, q_georgie_pip, q_georgie_seen2, q_georgie_tele, q_georgie_cried, q_georgie_revealed, q_georgie_grab,
//   q_georgie_away, q_georgie_yes, q_georgie_went, q_georgie_late_back, q_georgie_tmiss, q_georgie_tsorry, q_georgie_with, q_georgie_thumiss,
//   q_georgie_lapsed, q_georgie_lapsed_told, q_georgie_after_told, q_georgie_again_seen, q_georgie_none_seen, q_georgie_owed;
//   Vars q_georgie_d0, q_georgie_tday, q_georgie_back, q_georgie_late, q_georgie_yarn, q_georgie_grade, q_georgie_restart, q_georgie_help,
//   q_georgie_mins, q_georgie_thu, q_georgie_fdone, q_georgie_fday, q_georgie_sig, q_georgie_sigday, q_georgie_yday, q_georgie_wat, q_georgie_mc.
// NEUE FAKTEN: data/knowledge/k83-q-georgie.json. NEUER GEGENSTAND: „Georgie's Dragon Drawing“ (sprites-items.js).
// NEU AUF DER KARTE: Tinkas Garnwand in der Maison Topdeck (71-q-georgie-stitch.js).
// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════════
(function(world, scene){
const W = STORY.world, Q = STORY.quest, ST = STORY.stitch;
const ID = "georgie";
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
const GE = (t, o) => SAY("georgie", t, o);
const TH = (t, o) => SAY("thandi", t, o);
const TI = (t, o) => SAY("tinka", t, o);
const CA = (t, o) => SAY("cati", t, o);
const RUN = (s) => Q.running(s, ID);
const STG = (s) => Q.stage(s, ID);
const AT_STAGE = (...n) => (s) => RUN(s) && n.indexOf(STG(s)) >= 0;
const MIN = (h, m) => h * 60 + (m || 0);
const NOT_HOST = (id) => (s) => { try { return !!(s.flags || {})["memories_back_" + id]
  || !(s.day >= 27 && typeof STORY.visitorHost === "function" && STORY.visitorHost(s) === id); } catch (e) { return true; } };
const UP = (id) => (s) => !(s.flags || {})[id + "_hollowed"] && NOT_HOST(id)(s);
const PLACE = (id, s) => { try { const P = STORY.talkHelp && STORY.talkHelp.place; return P ? P(id, s) : null; } catch (e) { return null; } };
const KN = (k) => (s) => KNOWS(s, k);
const WET = (s) => { try { return !!(STORY.weather && STORY.weather.wet && STORY.weather.wet(s)); } catch (e) { return false; } };
const DRAWING = "Georgie's Dragon Drawing";
const DAYS_ = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const DOW = (d) => ((d - 1) % 7 + 7) % 7;                       // 0 = Montag (Tag 1)
const DAYNAME = (d) => DAYS_[DOW(d)];
const WHEN = (s, d) => d === s.day ? "today" : d === s.day + 1 ? "tomorrow" : DAYNAME(d);
const HM = (m) => { const h = Math.floor(m / 60), mm = m % 60; return String(h).padStart(2, "0") + ":" + String(mm).padStart(2, "0"); };
const NUMW = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen",
  "fifteen", "sixteen", "seventeen", "eighteen", "nineteen", "twenty"];
const WORDN = (n) => n <= 20 ? NUMW[n] : n < 100 ? ["twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"][Math.floor(n / 10) - 2] + (n % 10 ? "-" + NUMW[n % 10] : "") : String(n);
const TIMEW = (m) => { const h = Math.floor(m / 60) % 12 || 12, mm = m % 60; return WORDN(h).charAt(0).toUpperCase() + WORDN(h).slice(1)
  + (mm === 0 ? " o'clock" : mm < 10 ? " oh " + WORDN(mm) : " " + WORDN(mm)); };
// Jessica zählt die Tage seit dem Riss (drei am Starttag), statt einer festen Zahl
const HELD = (s) => { const n = 3 + Math.max(0, s.day - (V(s, "q_georgie_d0") || s.day)); return n <= 6 ? "For " + WORDN(n) + " days" : n <= 8 ? "For a week now" : "For more than a week"; };
const SEWN_KIT = (s) => (s.giftLog || []).some(g => g && g[0] === "g1_sewing_kit" && g[1] === ID);

// ═══════════════ Tage ═══════════════
const BLOCK = new Set([12, 19, 20, 23, 26, 27, 47]);
const NEXT_OK = (d) => { while (BLOCK.has(d)) d++; return d; };
const START_OK = (s) => s.day >= 8 && s.day <= 75 && !BLOCK.has(s.day) && UP(ID)(s);
// Ausflug: Tinka ist Di–Sa in der Maison (94-town-0.js, TUSA), Thandi bleibt um zwei für die Viertelstunde in der Lobby; samstags
// nicht: Thandi leitet um drei den Chor im Little Theater (93-talk-g5.js) und könnte die Rückkehr nicht eintragen; donnerstags nicht:
// ab Tag 11 ist Georgie donnerstags nachmittags Pippas „Uhr“ in der Dunkelkammer (pippa_x_darkroom_georgie). Also Di, Mi, Fr.
const TRIP_DOW = (d) => DOW(d) === 1 || DOW(d) === 2 || DOW(d) === 4;
const TRIP_OK = (d) => TRIP_DOW(d) && !BLOCK.has(d);
// Fällt der nächste mögliche Wochentag (Di, Mi, Fr) auf einen Sperrtag, sagt Georgie, dass es vorher nicht geht
const TRIP_FIRST = (d) => { for (let i = 0; i < 7; i++) if (TRIP_DOW(d + i)) return d + i; return d; };
const NEXT_TRIP = (d) => { for (let i = 0; i < 14; i++) if (TRIP_OK(d + i)) return d + i; return NEXT_OK(d); };
// Donnerstag: Papas Funktelegramm (93-talk-g4.js, 55g-victims-weave2.js), Cati am Schalter bis fünf. Um Viertel vor fünf, nicht früher:
// donnerstags ist Georgie bis halb fünf Pippas „Uhr“ in der Dunkelkammer und geht danach „near the mail window“ (pippa_darkroom, Tag 18).
const NEXT_THU = (d) => { for (let i = 0; i < 7; i++) if (DOW(d + i) === 3 && !BLOCK.has(d + i)) return d + i; return d + 7 - ((DOW(d) - 3 + 7) % 7); };
const TRIP_FROM = MIN(13, 45), TRIP_TO = MIN(14, 45), WIRE_FROM = MIN(16, 30), WIRE_TO = MIN(16, 58);
const TRIP_SAY = (s, d) => (d === s.day + 1 ? "Tomorrow" : DAYNAME(d)) + ". At two. In the Tower lobby."
  + (d > TRIP_FIRST(s.day + 1) ? " Not before. The days before are full; I looked." : "");

// ═══════════════ Anmelden ═══════════════
Q.def(ID, {
  title: "Ember's Wing",
  start: "q_georgie_start",
  window: START_OK,
  cheat: (s) => {
    if (s.day < 8) s.day = 9;
    while (!START_OK(s) && s.day < 75) s.day++;
    s.minutes = MIN(14, 15);
    s.flags = s.flags || {}; s.vars = s.vars || {};
    s.flags.met_georgie = true;
  }
});

// ═══════════════ Spuren ═══════════════
const CLUES = (s) => (F("q_georgie_jess")(s) ? 1 : 0) + (F("q_georgie_pip")(s) ? 1 : 0) + (F("q_georgie_seen2")(s) ? 1 : 0);
const KNOWS_WING = (s) => F("q_georgie_pip")(s) || CLUES(s) >= 2;
const ON1 = AT_STAGE(1);
const TRIP_DAY = (s) => V(s, "q_georgie_tday") || 0;
const TRIP_MISSED = (s) => AT_STAGE(2)(s) && !!TRIP_DAY(s) && (s.day > TRIP_DAY(s) || (s.day === TRIP_DAY(s) && s.minutes > TRIP_TO));
const TRIP_DUE = (s) => AT_STAGE(2)(s) && TRIP_DAY(s) === s.day && s.minutes >= TRIP_FROM && s.minutes <= TRIP_TO && UP(ID)(s);
const THU = (s) => V(s, "q_georgie_thu") || 0;
const WIRE_DUE = (s) => AT_STAGE(3)(s) && THU(s) === s.day && s.minutes >= WIRE_FROM && s.minutes <= WIRE_TO && UP(ID)(s) && NF("q_georgie_thumiss")(s);
const WIRE_MISSED = (s) => AT_STAGE(3)(s) && !!THU(s) && (s.day > THU(s) || (s.day === THU(s) && s.minutes > WIRE_TO));

// ═══════════════ Start (Spectral Terrace, nachmittags) ═══════════════
scene("q_georgie_start", {
  background: "spectral_terrace",
  steps: [
    QUEST.begin(ID), QUEST.stage(ID, 1), SET("q_georgie_d0", (s) => s.day),
    { show: "georgie" },
    N("Georgie has a table to herself on the Spectral Terrace, out of the wind, with both halves of a practice game laid out in front of her: her deck, and a second pile she is playing against, turn by turn, with great seriousness."),
    GE(`"Oh." She looks up, and then down at the second pile. "Would you like to play this side? It's only practice. He was losing anyway."`),
    N("You sit. She deals the other side to you exactly as it was, card for card, and then the hesitation goes out of her like a light being switched off."),
    GE(`"Your turn. You have two Creatures and a bad hand. Don't play the Spell first."`),
    N("Somewhere in turn four you notice what's wrong with the table. Nothing is on the edge of it.", { when: KN("georgie_2") }),
    N("Somewhere in turn four you notice what's wrong with the table. Nothing is on the edge of it. Wherever you've seen her on this island, a green plush dragon has been sitting beside her, facing the room, like a second.", { when: NOT(KN("georgie_2")) }),
    { when: KN("georgie_2"), think: "Ember always sits on the table edge. Every match. Facing whoever Georgie's playing." },
    N("Ember is on the chair beside her, under Georgie's folded cardigan. Only the top of her head shows, and one stitched eye."),
    { choice: [
      OPT(`"Where's Ember today?"`, [
        GE(`"She's resting." Georgie plays a card. "Your Creature's dead."`) ]),
      OPT(`"Is Ember all right?"`, [
        GE(`"Yes." It comes out before you've quite finished asking. Then, slower, to the cards: "She's resting."`) ]),
      OPT("Say nothing. Play your turn.", [
        { show: "georgie" },
        N("You play your turn. Georgie watches the cardigan for a moment, the way she'd watch an opponent's hand, and then she watches your board instead.") ])
    ] },
    { show: "georgie", for: 4 },
    N("She wins in eight turns, the way she always wins, and says \"Sorry\" afterwards, very quietly, as if winning were something she'd spilled."),
    N("When she packs up, she puts the cardigan on with Ember still inside it, buttoned over her, and holds her there with one hand flat, like a lid."),
    { think: "Resting. She said it the way people say 'nothing'." },
    LEARN("georgie_2"),
    N("Then she deals out a new practice game against nobody, counting the cards under her breath, and doesn't look at the chair again."),
    NOTE(ID, "Played a practice hand with her on the Spectral Terrace. Ember wasn't on the table edge, where she always sits; she was under Georgie's cardigan. \"She's resting.\""),
    { exit: "georgie" },
    { time: 20 }
  ]
});

// ═══════════════ Stufe 1: Georgie leiser (STORY.talkMood) ═══════════════
// Fassung reihum (Tag + Zahl der Gespräche), damit wiederholtes Ansprechen nicht dieselbe Zeile bringt
const MOODN = (s) => (s.day + (V(s, "q_georgie_mc") || 0)) % 3;
scene("q_georgie_mood", {
  steps: [
    { show: "georgie" },
    { when: (s) => s.day > (V(s, "q_georgie_d0") || s.day) && NF("q_georgie_seen2")(s), jump: "again" },
    N("Georgie says hello in the voice she uses for libraries. Her cardigan is buttoned all the way up, and there's a dragon-shaped bulge under it.", { when: (s) => MOODN(s) === 0 }),
    N("Georgie looks up, says \"Hello,\" and goes back to looking at her own hands. One of them stays flat on the front of her cardigan the whole time.", { when: (s) => MOODN(s) === 1 }),
    N("\"Hello.\" Georgie has a book open that she isn't reading. Her other arm is folded across the front of her cardigan, holding something there that isn't a book.", { when: (s) => MOODN(s) === 2 }),
    SET("q_georgie_mc", (s) => (V(s, "q_georgie_mc") || 0) + 1),
    { time: 1, talk: true },
    { end: true },
    { label: "again" },
    N("Ember isn't anywhere you can see her again. Georgie has her inside the cardigan, against her chest, one hand on top, and she answers you as if every word cost something."),
    GE(`"She's still resting." Nobody asked.`),
    { think: "Not just one day, then. Something's happened to Ember, and Georgie isn't going to tell anybody. Not because it's a secret. Because she won't ask." },
    { flag: "q_georgie_seen2" },
    { time: 1, talk: true }
  ]
});
STORY.talkMood = STORY.talkMood || [];
STORY.talkMood.push({ id: ID, when: (s) => ON1(s) && UP(ID)(s), scene: "q_georgie_mood" });

// ═══════════════ Stufe 1: Georgie fragen ═══════════════
const SAY_YES = [
  N("You wait. Georgie looks at the table, and then at the cardigan, and you can see her counting something under her breath. Not steps. Something else."),
  N("It goes on long enough that you nearly say something. You don't."),
  GE(`"…Yes," she says. Then, as if somebody might check: "Yes. Please."`),
  { flag: "q_georgie_yes" },
  AFF(ID, 3, "Asked if I wanted help, and waited"),
  LEARN("georgie_x_q_said_yes", "georgie_like_4"),
  { show: "georgie", for: 3 },
  N("She takes Ember out of the cardigan and lays her on the table between you, the way you'd lay down a card you'd been holding back: the wing first, very carefully."),
  N("It's the left wing. The seam where it joins her back has torn open along three fingers' width, and the white stuffing shows. The wing hangs by its last few stitches, folded the wrong way."),
  GE(`"It caught in the Tower door. The big one; it shuts by itself, Thandi says it's for fire. She was on my bag. By her wing, the way she rides." A breath. "I wasn't fast enough."`),
  GE(`"I'm not crying about it." She checks your face. "Not now."`),
  GE(`"She needs sewing. Properly. In green." Very exact, all at once, as if it had been laid out on a table in her head for days. "Thandi has a sewing kit. It has black and white. Ember isn't black and white."`),
  GE(`"You gave me a sewing kit. It's in my drawer. It has red." She says it carefully, so as not to be ungrateful. "Ember isn't red either."`, { when: SEWN_KIT }),
  GE(`"There's a hat shop in the town. Maison Topdeck. There's a whole wall of thread in it, I saw it through the window. Lots of greens."`),
  GE(`"I'm not allowed in the town unless somebody over eighteen signs me out in Thandi's book." She looks at you. "You're over eighteen."`),
  ME(`"I am."`),
  GE((s) => { const d = NEXT_TRIP(s.day + 1); return `"The girl who sews is there Tuesday to Saturday. Not Thursday; on Thursdays I'm Pippa's clock. Not Saturday; Thandi has choir. Thandi's at her desk at two if I ask her the day before." She thinks. "${TRIP_SAY(s, d)}"`; }),
  SET("q_georgie_tday", (s) => NEXT_TRIP(s.day + 1)),
  QUEST.stage(ID, 2),
  SET("q_georgie_yday", (s) => s.day),
  GE(`"I'll ask Thandi tonight, at her desk." She puts Ember back inside the cardigan, more gently than before. "Thank you." She says it to you, and then, after a second, to Ember as well.`),
  LEARN("georgie_x_q_ember_torn"),
  NOTE(ID, "Ember's left wing tore at the seam when it caught in the Spectral Tower's self-closing door. Georgie asked nobody. When you asked if she'd like help, and waited, she said yes. She wants green thread from the wall at Maison Topdeck."),
  { exit: "georgie" }
];
const DOOR = [
  { label: "door" },
  { choice: [
    OPT(`"Would you like help?"`, [...SAY_YES, { time: 10 }, { end: true }]),
    OPT(`"Give her here. I'll fix her."`, [
      { when: NF("q_georgie_grab"), jump: "grab1" },
      N("Georgie's hands close over Ember before you've finished. Not hard. Just closed."),
      GE(`"No. Thank you." Very polite. Very far away.`),
      { talk: true, time: 2 }, { end: true },
      { label: "grab1" },
      N("She hands Ember over at once, the way you'd hand in homework when a teacher holds out a hand. There is no hesitation in it at all, and that's the worst part."),
      N("Then her hands come back across the table and take Ember again, very carefully, wing first."),
      GE(`"No. Sorry." She looks at the table. "Sorry."`),
      { flag: "q_georgie_grab" },
      AFF(ID, -1, "Took Ember without asking"),
      LEARN("georgie_dislike_6"),
      { think: "She gave her to me because I told her to. That isn't the same as yes." },
      { talk: true, time: 2 }, { end: true } ]),
    OPT(`"Ah, she'll be fine. Plushes are tough."`, [
      GE(`"Yes," Georgie says.`),
      N("She buttons the cardigan back up over Ember, one button at a time, all the way to the top."),
      { flag: "q_georgie_away" },
      { think: "I looked away. She saw me do it." },
      { talk: true, time: 2 }, { end: true } ])
  ] }
];
scene("q_georgie_ask", {
  steps: [
    { show: "georgie" },
    { when: F("q_georgie_revealed"), jump: "again" },
    { when: (s) => CLUES(s) === 0 || (!KNOWS_WING(s) && NF("q_georgie_jess")(s)), jump: "none" },
    N("Georgie's hand goes flat on the front of her cardigan when you say Ember's name."),
    { label: "guess" },
    { choice: [
      OPT(`"Is it your dad's telegram? Did it not come?"`, [
        GE(`"It came." She looks at you as if you'd said a wrong rule. "On Thursday. His ship was near a mast."`),
        GE(`"He asked how Ember is." A pause. "I didn't answer that bit."`),
        { flag: "q_georgie_tele" },
        { think: "Not the telegram, then. Something she couldn't write in one." } ], { when: AND(F("q_georgie_jess"), NF("q_georgie_tele")), goto: "guess" }),
      OPT(`"Jessica heard you crying, the other night."`, [
        N("Georgie goes completely still. It's the stillness of a person in a room where something has just been knocked over."),
        GE(`"Jessica's wall is very thin." Quietly. "I'll be quieter."`),
        { flag: "q_georgie_cried" },
        AFF(ID, -1, "Told me Jessica heard me crying"),
        { think: "Wrong door. That one only shuts." },
        { talk: true, time: 2 }, { end: true } ], { when: AND(F("q_georgie_jess"), NF("q_georgie_cried")) }),
      OPT(`"Is it Ember's wing?"`, [
        N("For a moment she doesn't do anything at all. Then she unbuttons the top two buttons of the cardigan, and Ember's head comes out, and one wing, folded down wrong against her side."),
        GE(`"How did you know?"`),
        ME((s) => F("q_georgie_pip")(s) ? `"Pippa's photographs. And you, these last days."` : `"You've been holding her like a lid."`),
        GE(`"Oh." She thinks about it the way she'd think about a misplay she ought to have seen. "That's fair."`),
        { flag: "q_georgie_revealed" } ], { when: KNOWS_WING, goto: "door" }),
      OPT(`"Never mind. Just checking on you."`, [
        GE(`"I'm fine." Then, because she is polite: "Thank you for checking."`),
        { talk: true, time: 1 }, { end: true } ])
    ] },
    ...DOOR,
    { label: "none" },
    GE(`"She's resting," Georgie says, before you've asked anything.`, { when: NF("q_georgie_none_seen") }),
    GE(`"She's still resting." Georgie's hand goes flat on the cardigan, like a lid.`, { when: F("q_georgie_none_seen") }),
    { when: NF("q_georgie_none_seen"), think: "Something's wrong, and I don't know what. Somebody who lives near her might. Somebody who watches her." },
    { when: F("q_georgie_none_seen"), think: "Asking her again won't do it. Somebody else has to have seen something." },
    { flag: "q_georgie_none_seen" },
    { talk: true, time: 1 }, { end: true },
    { label: "again" },
    N("Georgie has Ember on her knee again, the bad wing folded underneath so it doesn't show. She knows why you've come over. She waits to see which door it'll be this time.", { when: NF("q_georgie_again_seen") }),
    N("Ember is on Georgie's knee, bad wing underneath. Georgie doesn't look up, but she stops turning the page.", { when: F("q_georgie_again_seen") }),
    { flag: "q_georgie_again_seen" },
    { jump: "door" }
  ]
});

// ═══════════════ Stufe 2: Ausflug in die Stadt ═══════════════
const LATE_BY = (s) => s.minutes - (V(s, "q_georgie_back") || MIN(17));
const GR = (s) => V(s, "q_georgie_grade") || "rough";
const YARN = (s) => V(s, "q_georgie_yarn") || "bottle";
scene("q_georgie_out", {
  background: "spectral_lobby",
  steps: [
    { flag: "q_georgie_went" },
    { show: "georgie" }, { show: "thandi" },
    N("Georgie is waiting by the desk in the Tower lobby with a cloth bag held in front of her in both arms. Ember is inside it, wrapped in a handkerchief, the bad wing on top."),
    { when: NF("met_thandi"), jump: "meet" },
    N("Thandi is at the desk with the green book open on her arm, the pen already out of its clip and the brass watch on the blotter."),
    { jump: "book" },
    { label: "meet" },
    N("Behind the desk stands a tall girl in a fully buttoned gold jacket with a green ribbon on the lapel. She has a green cloth ledger open on one arm and a fountain pen in the other hand, and a brass pocket watch lies open on the blotter."),
    TH(`"Thandi Mokoena. Junior warden." She doesn't offer a hand; both of hers are busy. "You'll be the one over eighteen."`),
    MET("thandi", "Thandi Mokoena"), LEARN("thandi_1"),
    { label: "book" },
    TH(`"Back by when?"`),
    { choice: [
      OPT(`"Four o'clock."`, [SET("q_georgie_back", MIN(16)), TH(`"Four." She writes it. "That's tight, for the town and back. I'll believe you."`)]),
      OPT(`"Half past four."`, [SET("q_georgie_back", MIN(16, 30)), TH(`"Half past four." She writes it. "Good."`)]),
      OPT(`"Five."`, [SET("q_georgie_back", MIN(17)), TH(`"Five." She writes it. "That leaves her time to wash her hands before supper. She will want to."`)]),
      OPT(`"Before supper."`, [
        TH(`"Supper isn't a time." She waits, pen up, perfectly pleasant.`),
        ME(`"Five."`),
        SET("q_georgie_back", MIN(17)),
        TH(`"Five." She writes it.`) ])
    ] },
    N((s) => `She turns the book so you can see. In a neat small hand: G. SANTA. Maison Topdeck, Port Mulligan. With ${INIT(s)}. VANCE. Out ${HM(s.minutes)}. Back by ${HM(V(s, "q_georgie_back"))}.`),
    TH(`"Sign under it." You do. She looks at the cloth bag. "Is Ember going too?"`),
    GE(`"She's the reason."`),
    TH(`"Then she signs too." She holds out the pen to Georgie, without a smile, and Georgie writes a very small E. under your name.`),
    LEARN("thandi_2", "thandi_x_q_signout"),
    TH(`"Write it down." She says it to herself, and does: Ember. "Go on, then. I'll be here."`),
    { exit: "thandi" },
    { goto: "boutique", travel: 30 },
    { show: "georgie", for: 3 },
    N("Down the hill, past the gate, along the road into the town. Georgie walks on the inside, holding the bag, counting her steps under her breath. She gets to four hundred and something and then stops counting, and looks at the sea instead."),
    { show: "tinka" },
    N("Maison Topdeck has a bell on the door and too many hats. The bell goes, and a girl with spiky bleached hair, safety pins in her collar and dressmaking shears on her belt comes out from behind a rail at speed."),
    { when: NF("met_tinka"), jump: "tmeet" },
    TI(`"You again! And you brought a small person. Hello, small person."`),
    // Geburtstag an Tag 32 (Bibel, Kalender)
    GE((s) => `"I'm ${s.day >= 32 ? "fifteen" : "fourteen"}." Not cross; only exact.`),
    TI((s) => `"${s.day >= 32 ? "Fifteen" : "Fourteen"}! Then hello, medium person."`),
    { jump: "tshow" },
    { label: "tmeet" },
    TI(`"Customers! Hello, I'm Tinka, I sew all the hats. He says no to them first." A nod toward the back, where a very tall, very thin man with a tape measure round his neck inclines his head by one degree. "What can I do for you?"`),
    MET("tinka", "Tinka Horvath"),
    { label: "tshow" },
    { show: "georgie", for: 2 },
    N("Georgie unwraps the handkerchief on the counter without a word and lays Ember out, wing on top."),
    TI(`"Oh, poor beast." All the speed goes out of Tinka at once. She bends down to Ember's level. "Who did this to you? A door?"`),
    GE(`"A door," Georgie says, surprised. "How did you know?"`),
    TI(`"Doors are the worst. They do it to my sleeves every week." She straightens. "You want her sewn green, yes? Not some stupid beige? Good. Come to the wall."`),
    N("Left of the middle rack hangs a square of pegboard full of spools, a row to a color. Tinka runs her finger along the green row like a girl along a piano."),
    TI(`"Fourteen greens. Most of them are a lie. Hold them against her, not against the light. The light is a liar too."`),
    LEARN("tinka_x_q_yarn_wall"),
    ST.clear("yarn"),
    { fx: async (C, S) => ST.yarn(S) },
    { run: (s) => { const r = ST.last(s, "yarn"); s.vars.q_georgie_yarn = (r && r.id) || "bottle"; } },
    { when: (s) => YARN(s) === "bottle", jump: "y_near" },
    { when: (s) => YARN(s) === "mint", jump: "y_mint" },
    { when: (s) => YARN(s) === "olive", jump: "y_olive" },
    { label: "y_dark" },
    GE(`"That's her in the dark." She holds it against the wing anyway, carefully. "She's in the dark a lot. Under covers."`),
    TI(`"It's a good green. It'll look like a shadow where she was hurt. Some people like that."`),
    { jump: "y_done" },
    { label: "y_near" },
    N("Georgie takes the spool out of your hand and holds it right up to the torn seam, and looks for a long time."),
    GE(`"It's nearly her." Then, carefully, as if it were a rule she'd just found: "Nearly is all right. She's been nearly for a long time. She's old."`),
    TI(`"Nobody has her green. Her green is from a factory that closed when you were a baby." Tinka looks at you with new respect. "That's the closest on the island. You have an eye. Annoying."`),
    AFF(ID, 1, "Found the nearest green for Ember"),
    { jump: "y_done" },
    { label: "y_mint" },
    GE(`"That's her when she was new." She says it to Ember. "Before the ferry. Before everything."`),
    TI(`"So she'll have one new bit. Like a new shoe. It wears in."`),
    { jump: "y_done" },
    { label: "y_olive" },
    TI(`"That's khaki pretending to be green. I'd fire it, but it's cheap." She shrugs. "Your dragon, your choice."`),
    GE(`"…It's a bit like a lizard," Georgie says, very politely. "She won't mind. She's not vain."`),
    { label: "y_done" },
    { time: 10 },
    TI(`"Right. Table." She clears a heap of half-finished hats off a work table with one arm. "Who sews?"`),
    GE(`"Me." Instantly. Then, a little less sure: "I sew. But I don't know where the stitches go."`),
    TI(`"So you sew, and your big friend draws where. With chalk. Teamwork." Tinka sits down with a scrap of blue cloth. "I show you once. Once. Then it's your dragon."`),
    LEARN("tinka_x_q_stitch"),
    ST.clear("sew"),
    { fx: async (C, S) => ST.sew(S) },
    { run: (s) => { const r = ST.last(s, "sew"); s.vars.q_georgie_grade = (r && r.grade) || "rough"; s.vars.q_georgie_restart = r ? r.restart : 0; s.vars.q_georgie_help = r ? r.help : 1; s.vars.q_georgie_mins = r ? r.mins : 40; } },
    { when: (s) => !ST.last(s, "sew"), jump: "s_tinka" },
    { when: (s) => GR(s) === "clean", jump: "s_clean" },
    { when: (s) => GR(s) === "good", jump: "s_good" },
    { label: "s_rough" },
    { when: (s) => !V(s, "q_georgie_help"), jump: "s_long" },
    N("Georgie sews the last bit with her tongue between her teeth, Tinka's chalk line in front of her, and pulls the thread through for the last time."),
    GE((s) => `"Tinka did the hard bit." Exact, not sad. "${(V(s, "q_georgie_restart") || 0) >= 3 ? "We started again " + WORDN(V(s, "q_georgie_restart")) + " times. " : ""}That's allowed."`),
    TI(`"Everybody needs a Tinka for the hard bit. Even Tinka."`),
    AFF(ID, 1, "Mended Ember's wing with me"),
    { jump: "s_done" },
    { label: "s_long" },
    N("It takes a long time. Georgie waits each time you rub the chalk out, without a word, needle up, and each time you start again she's ready."),
    GE((s) => `"We started again ${WORDN(V(s, "q_georgie_restart") || 0)} times." Exact, not sad. "Papa says a seam you've redone is a seam you've checked. So this is a very checked seam."`),
    TI(`"The most checked seam on the island. I'm putting it in the window."`),
    AFF(ID, 1, "Mended Ember's wing with me"),
    { jump: "s_done" },
    { label: "s_tinka" },
    N("In the end Tinka takes the chalk and draws the whole path in three quick lines without looking, chewing, and Georgie sews along it, stitch by stitch, with her tongue between her teeth."),
    AFF(ID, 1, "Mended Ember's wing with me"),
    { jump: "s_done" },
    { label: "s_good" },
    N("Georgie sews behind your chalk, stitch after stitch, with her tongue between her teeth. When you go wrong she waits, without a word, for you to unpick it. When you get it right she's already there."),
    GE((s) => `"${(V(s, "q_georgie_restart") || 0) ? "We started again " + WORDN(V(s, "q_georgie_restart")) + " time" + ((V(s, "q_georgie_restart") || 0) === 1 ? "" : "s") + ". " : ""}It's still straight." She runs a finger along the seam, the whole length of it.`),
    AFF(ID, 2, "Mended Ember's wing with me"),
    { jump: "s_done" },
    { label: "s_clean" },
    N("Your chalk goes down, and Georgie's needle goes after it, and neither of you goes back once. Tinka stops pretending to work on a hat and just watches."),
    GE(`"You didn't make it lumpy." It's the highest praise she owns.`),
    TI(`"You two can come and work for me. Unpaid. It's a great honor."`),
    AFF(ID, 2, "Mended Ember's wing with me, cleanly"),
    { label: "s_done" },
    { run: (s) => { const m = V(s, "q_georgie_mins") || 40; s.vars.q_georgie_mins = m; } },
    { time: 30 },
    { when: (s) => (V(s, "q_georgie_mins") || 40) > 35, time: 15 },
    { when: (s) => (V(s, "q_georgie_mins") || 40) > 50, time: 15 },
    N("Georgie ties off the thread in a small hard knot, the way Tinka shows her, and bites it, the way Tinka shows her not to."),
    N("Ember's wing stands up again. The seam is a green line along her back, a little stiff. Georgie turns her round, and round again, and then sits her on the very edge of the work table, facing you."),
    GE(`"There," she says. To Ember, or to you.`),
    GE(`"How much is the thread?" She has a small purse out already, with a coin in it held ready between finger and thumb.`),
    TI(`"Thread for dragons is free. Hats are expensive. Remember that when you're rich."`),
    LEARN("georgie_x_q_green"),
    { goto: "spectral_lobby", travel: 30 },
    { show: "thandi" }, { show: "georgie" },
    N("Back up the hill. Georgie carries Ember outside the bag this time, under one arm, the mended wing on top where anybody could see it."),
    { when: (s) => LATE_BY(s) > 0, jump: "late" },
    N("Thandi looks at the watch and writes."),
    TH((s) => `"${TIMEW(s.minutes)}." She turns the book round so Georgie can see the minute. "In time. Thank you."`),
    { jump: "back" },
    { label: "late" },
    { flag: "q_georgie_late_back" }, SET("q_georgie_late", (s) => LATE_BY(s)),
    N("Thandi looks at the watch, and then at you, and writes."),
    TH((s) => `"${TIMEW(s.minutes)}. That's ${WORDN(LATE_BY(s))} minute${LATE_BY(s) === 1 ? "" : "s"}, Mr. Vance. I've written ${WORDN(LATE_BY(s))}."`),
    N("The crosser she is, the more polite she gets. She is very polite."),
    N("Georgie stares at the book as if somebody had written in it in ink."),
    GE(`"It's in the book now," she whispers.`),
    { choice: [
      OPT(`"That's my fault. I said the time. Put my name next to it."`, [
        N("A pause. Then she writes something small next to the minute."),
        TH(`"Noted. Against you." She looks at Georgie. "Not against her."`),
        N("Georgie lets out a breath she seems to have been holding since the bottom of the hill."),
        AFF(ID, 1, "Took the late minutes on himself") ]),
      OPT(`"Sorry. The sewing took longer."`, [
        TH(`"It does." She closes the book on her finger. "Next time say five and come at half past four. Then everybody's happy."`),
        AFF("thandi", -1, "Brought Georgie back late") ])
    ] },
    { label: "back" },
    N("At the foot of the stairs Georgie stops, and turns round, and holds Ember up so you can see the wing again. As if you might have forgotten."),
    GE((s) => { const d = NEXT_THU(s.day + 1); return `"${KNOWS(s, "georgie_6") ? "On Thursday Papa's telegram comes. Cati has it at her window." : "On Thursdays Papa sends a telegram, if his ship's near a mast. It comes to Cati's window."}" She is talking quite fast for her. "Last time I didn't answer the Ember bit. This time I'm going to answer it at the window, myself. ${d === s.day + 1 ? "Tomorrow" : "On Thursday"}, at a quarter to five."`; }),
    LEARN("georgie_6"),
    GE(`"You could come." To the floor. "If you want."`),
    { choice: [
      OPT(`"I'll be there. A quarter to five."`, [GE(`"A quarter to five," she agrees, as if you'd signed something.`)]),
      OPT(`"I'll try."`, [GE(`"Trying is all right." She thinks about it. "A quarter to five is the time, though."`)])
    ] },
    SET("q_georgie_thu", (s) => NEXT_THU(s.day + 1)),
    QUEST.stage(ID, 3),
    NOTE(ID, "Mended Ember's wing at Maison Topdeck: you chalked the stitch path, she sewed it, in green from Tinka's wall. On Thursday at a quarter to five she's going to answer her father's telegram herself at Cati's window, and asked you to come."),
    NOTE("thandi", "Signed Georgie out to Maison Topdeck with you, Ember included (she signed E.), and wrote the minute you came back."),
    NOTE("tinka", "Showed you and Georgie how to sew Ember's torn wing: every hole once, knot to knot. Gave the thread for free."),
    N("Then she goes up the stairs, not counting, Ember first."),
    { exit: "georgie" },
    { time: 2 }
  ]
});
// verpasster Termin: einmal ein neuer Termin (Georgie hat bis Viertel vor drei gewartet); beim zweiten Mal näht Thandi Ember, mit
// Schwarz, und die Quest endet still (QUEST.fail, wie der Verfall). Nie endlos verschieben.
scene("q_georgie_rebook", {
  steps: [
    { show: "georgie" },
    { when: F("q_georgie_tsorry"), jump: "again" },
    GE(`"I waited until a quarter to three." She says it the way she reports a score. "Then Thandi wrote me back in. Next to it she wrote 'not used'."`),
    AFF(ID, -1, "Didn't come to the lobby"),
    { flag: "q_georgie_tsorry" },
    GE((s) => { const d = NEXT_TRIP(s.day + 1); return `"It's all right. We can do it ${d === s.day + 1 ? "tomorrow" : "on " + DAYNAME(d)}. At two. I'll ask Thandi again."`; }),
    SET("q_georgie_tday", (s) => NEXT_TRIP(s.day + 1)),
    { talk: true, time: 2 }, { end: true },
    { label: "again" },
    GE(`"Thandi wrote 'not used' again." She says it to Ember, not to you. "Two of them, one under the other."`),
    GE(`"She asked if she could sew her. With black, from her kit." A small pause. "I said yes. She asked first."`),
    N("She doesn't say it to hurt. She says it the way she'd read out a result."),
    { think: "Twice I left her standing in the lobby. She asked once, and I wasn't there." },
    { flag: "q_georgie_lapsed" }, SET("q_georgie_tday", null), SET("q_georgie_fday", (s) => s.day),
    QUEST.fail(ID),
    NOTE(ID, "You missed the trip to Maison Topdeck twice. Thandi is sewing Ember's wing with black thread from her kit; she asked Georgie first."),
    { talk: true, time: 2 }
  ]
});

// ═══════════════ Stufe 3: Donnerstag am Postschalter ═══════════════
const DRAW_STEPS = [
  { item: DRAWING },
  SET("q_georgie_fdone", (s) => s.day),
  { run: (s) => { if (RUN(s)) QUEST.finish(ID).run(s); } }
];
const LATE_OPEN = (s) => WIRE_MISSED(s) || (F("q_georgie_owed")(s) && !V(s, "q_georgie_fdone"));
scene("q_georgie_wire", {
  background: "campus_store",
  steps: [
    { show: "georgie" }, { show: "cati" },
    { flag: "q_georgie_with" }, SET("q_georgie_wat", (s) => s.minutes),
    N("Georgie is at the mail window at the back of the Campus Store, early, of course, with Ember sitting on the counter beside the brass scale, facing [[cati|the girl behind it]]. The mended wing stands up straight."),
    CA(`"Wildcard! You're her quarter to five? She told me she had a quarter to five." Cati leans on the counter. "Came up from the mast twenty minutes ago. Fresh."`),
    CA(`"Cati. Campus post. I know who gets what. I never know what's in it."`, { when: NF("met_cati") }),
    MET("cati", "Cati Fagundes"),
    N("She hands Georgie a yellow form, folded once. Georgie unfolds it and reads it, moving her lips, and then holds it so you can read it too."),
    N("GEORGIE STOP NOTHING ABOUT EMBER LAST WEEK STOP HOW IS SHE STOP PAPA"),
    GE(`"He asked last week too," she tells you. "I didn't know what to put. I didn't want to put a lie in a telegram. They're very short. A lie would be most of it."`),
    CA(`"Same reply as always? ALL WELL STOP GEORGIE, four words?" She already has the pencil out.`),
    GE(`"No." Georgie takes the pencil from her, which surprises Cati, and a blank form. "I'm going to write it."`),
    N("She counts her money first. A small envelope with her father's handwriting on it; inside, the exact coins for ten words. She lays them on the counter in a row, and then she writes, counting on her fingers under the counter where she thinks nobody can see."),
    N("EMBER WING TORN STOP MENDED GREEN STOP ALL WELL STOP"),
    { choice: [
      OPT(`"Does STOP count as a word?"`, [
        CA(`"Everything counts. I count it. They count it at the other end. There's a lot of counting in this business."`),
        GE(`"I know. I counted it." Patiently, as if to a younger player. "It's ten. With GEORGIE it's eleven, but Papa knows who it's from."`) ]),
      OPT("Say nothing. Let her count.", [
        N("You stay out of it. She counts it twice and gets ten both times. Her name stays off; her father knows who it's from.") ])
    ] },
    N("Then she stops. She looks at the form, and at Ember, and then, for a second, at you."),
    N("She takes a second envelope out of her pocket. The same handwriting on it, and a date: next week's. She tips the coins out of it onto the counter, and picks up the pencil, and adds one more line."),
    N("MY FRIEND FIXED HER STOP"),
    N("Cati counts. She doesn't tease."),
    CA(`"Fifteen," she says, quiet and practical, and writes it in her book.`),
    GE(`"Fifteen," Georgie agrees. She doesn't look at you while she says it. Her ears have gone pink.`),
    { choice: [
      OPT(`"Georgie. That's next week's money."`, [
        GE(`"Next week I'll put ALL WELL STOP. That's three. There are five left; I've worked it out."`) ]),
      OPT(`"You sewed her. I only held the chalk."`, [
        GE(`"You held the door." She says it as if it were obvious, which, to her, it is.`) ]),
      OPT("Say nothing.", [
        N("You don't say anything. You don't think anything you could have said would be better than what's on the form.") ])
    ] },
    CA(`"Goes up the mast tonight." Cati folds the form into the outgoing box, very straight, the way she does with things that matter. "He'll have it by breakfast, if the ship's near a mast."`),
    N("Georgie takes a folded paper out of the cloth bag and holds it out to you in both hands, the way she lays down a card she's sure of."),
    N("It's a drawing of Ember in green pencil, sitting on a table edge with both wings up, the left one with small careful stitches drawn along it. Underneath, in capitals, pressed so hard you could read them with your thumb: NOTHING WRONG WITH HER."),
    GE(`"It's for you. It's not as good as Pippa's photographs." She considers. "It's more accurate."`),
    ...DRAW_STEPS,
    AFF(ID, 4, "Held the door; came to the window"),
    LEARN("georgie_x_q_friend", "georgie_x_q_drawing", "cati_x_q_wire"),
    NOTE(ID, "Answered her father's telegram herself at Cati's window, counting every word, and paid next week's money for five more: MY FRIEND FIXED HER STOP. She drew Ember for you: NOTHING WRONG WITH HER."),
    NOTE("cati", "Counted Georgie's reply telegram, fifteen words, without a single joke, and put it in the outgoing box very straight."),
    GE((s) => `"I have to do my correspondence work now." She picks Ember up off the counter. ${V(s, "q_georgie_wat") < MIN(16, 40) ? `"Thank you for coming. You were early." She considers. "Early is allowed."` : `"Thank you for coming at a quarter to five."`}`),
    N("She goes out between the shelves with Ember under one arm, mended wing up, where anybody can see it."),
    { exit: "georgie" },
    { time: 20 }
  ]
});
// nicht gekommen: Georgie hat allein geantwortet; die Zeichnung gibt sie trotzdem
scene("q_georgie_late", {
  steps: [
    { show: "georgie" },
    GE(`"It came." She nods, once. "I answered it. Myself, at the window. Cati only held the pencil while I counted."`),
    GE(`"A quarter to five was the time." Not cross; only exact. Then she looks at Ember, sitting on her knee with both wings up. "It's all right. You were in it anyway."`),
    N("She doesn't say how. She takes a folded paper out of her bag and holds it out to you in both hands."),
    N("It's a drawing of Ember in green pencil, sitting on a table edge with both wings up, the left one with small careful stitches drawn along it. Underneath, in capitals, pressed so hard you could read them with your thumb: NOTHING WRONG WITH HER."),
    GE(`"It's for after." She considers. "It's after."`),
    ...DRAW_STEPS,
    AFF(ID, 2, "Helped mend Ember"),
    LEARN("georgie_x_q_drawing"),
    NOTE(ID, "Answered her father's telegram without you on Thursday; you weren't at the window at a quarter to five. She gave you a drawing of Ember anyway: NOTHING WRONG WITH HER."),
    { talk: true, time: 2 }
  ]
});

// ═══════════════ Ereignisse ═══════════════
W.events.push(
  { id: "ev_q_georgie_start", scene: "q_georgie_start", from: "14:00", to: "17:00",
    when: (s) => START_OK(s) && !WET(s) && s.location === "spectral_terrace" && PLACE(ID, s) === "spectral_terrace" && Q.ready(s, ID) },
  { id: "ev_q_georgie_out", scene: "q_georgie_out", from: "13:45", to: "14:45",
    when: (s) => TRIP_DUE(s) && s.location === "spectral_lobby" && NF("q_georgie_went")(s) },
  { id: "ev_q_georgie_wire", scene: "q_georgie_wire", from: "16:30", to: "16:58",
    when: (s) => WIRE_DUE(s) && s.location === "campus_store" && NF("q_georgie_with")(s) }
);

// ═══════════════ Bühnenplätze (STORY.stageAt) ═══════════════
STORY.stageAt = STORY.stageAt || [];
STORY.stageAt.push({ id: ID, lid: "spectral_lobby", spot: ["spectral", 35, 32], tag: "q_georgie_out", own: true, scene: "q_georgie_out",
  when: (s) => { try { return !!s && TRIP_DUE(s) && NF("q_georgie_went")(s); } catch (e) { return false; } } });
STORY.stageAt.push({ id: "thandi", lid: "spectral_lobby", spot: ["spectral", 38, 33], tag: "q_georgie_desk", own: true, scene: "q_georgie_out",
  when: (s) => { try { return !!s && TRIP_DUE(s) && NF("q_georgie_went")(s) && UP("thandi")(s); } catch (e) { return false; } } });
STORY.stageAt.push({ id: ID, lid: "campus_store", spot: ["gate__1", 10, 4], tag: "q_georgie_wire", own: true, scene: "q_georgie_wire",
  when: (s) => { try { return !!s && WIRE_DUE(s) && NF("q_georgie_with")(s); } catch (e) { return false; } } });

// ═══════════════ Morgens: verpasste Termine, Verfall (STORY.earlyWake; liefert nie eine Weckzeit) ═══════════════
const LAPSE_DAYS = 14;
STORY.earlyWake = STORY.earlyWake || [];
STORY.earlyWake.unshift((s) => {
  try {
    if (!RUN(s)) return null;
    const v = s.vars, f = s.flags || {};
    if (STG(s) === 2 && v.q_georgie_tday && s.day > v.q_georgie_tday && !f.q_georgie_went) f.q_georgie_tmiss = true;
    if (STG(s) === 3 && v.q_georgie_thu && s.day > v.q_georgie_thu && !f.q_georgie_with) f.q_georgie_thumiss = true;
    // der Donnerstag verfällt nicht (Ersatz q_georgie_late); fragt Rowan eine Woche lang nicht nach, endet die Quest still als
    // geschafft (Embers Flügel ist ja genäht) und die Zeichnung wartet weiter auf die Frage (q_georgie_owed)
    if (STG(s) >= 3) { if (f.q_georgie_thumiss && v.q_georgie_thu && s.day - v.q_georgie_thu >= 7) { f.q_georgie_owed = true; QUEST.finish(ID).run(s); } return null; }
    const sig = [STG(s), f.q_georgie_jess ? 1 : 0, f.q_georgie_pip ? 1 : 0, f.q_georgie_seen2 ? 1 : 0, f.q_georgie_tele ? 1 : 0, f.q_georgie_cried ? 1 : 0,
      f.q_georgie_revealed ? 1 : 0, f.q_georgie_grab ? 1 : 0, f.q_georgie_away ? 1 : 0, f.q_georgie_again_seen ? 1 : 0, v.q_georgie_tday || "-"].join(":");
    if (v.q_georgie_sig !== sig) { v.q_georgie_sig = sig; v.q_georgie_sigday = s.day; return null; }
    if (STG(s) === 2 && v.q_georgie_tday && s.day <= v.q_georgie_tday) return null;   // ein Termin steht noch aus
    if (s.day - (v.q_georgie_sigday || s.day) < LAPSE_DAYS) return null;
    f.q_georgie_lapsed = true; v.q_georgie_tday = null; v.q_georgie_fday = s.day - 1;
    QUEST.fail(ID).run(s);
  } catch (e) {}
  return null;
});

// ═══════════════ Kalender (nur feste Termine, die Rowan kennt) ═══════════════
const DX = (window.ppDatesExtra = window.ppDatesExtra || []);
DX.push(
  { day: (s) => AT_STAGE(2)(s) && TRIP_DAY(s) ? TRIP_DAY(s) : null, at: "14:00", short: "Georgie: Maison Topdeck",
    title: "Sign Georgie out at the Tower desk and take her and Ember to Tinka's thread wall in Maison Topdeck", place: "spectral_lobby",
    known: (s) => AT_STAGE(2)(s) && !!TRIP_DAY(s) },
  { day: (s) => AT_STAGE(3)(s) && THU(s) ? THU(s) : null, at: "16:45", short: "Georgie: the telegram",
    title: "Georgie answers her father's telegram herself at Cati's mail window (a quarter to five)", place: "campus_store",
    known: (s) => AT_STAGE(3)(s) && !!THU(s) }
);

// ═══════════════ Gesprächsoptionen (99-talk-route.js, STORY.talkExtra) ═══════════════
STORY.talkExtra = STORY.talkExtra || [];
const OPTS = {};
OPTS.georgie = [
  { text: "\"About Ember…\"", when: (s) => ON1(s) && NF("q_georgie_yes")(s),
    steps: [ME("\"About Ember…\""), { scene: "q_georgie_ask" }] },
  { text: "\"When are we going to Tinka's?\"", when: (s) => AT_STAGE(2)(s) && !TRIP_MISSED(s),
    steps: [ME("\"When are we going to Tinka's?\""),
      GE((s) => `"${WHEN(s, TRIP_DAY(s)).charAt(0).toUpperCase() + WHEN(s, TRIP_DAY(s)).slice(1)}. At two. In the Tower lobby." ${V(s, "q_georgie_yday") === s.day && s.minutes < MIN(19) ? `She checks. "I'm asking Thandi tonight. She'll write it down."` : `She checks. "Thandi said yes. She wrote it down."`}`),
      { talk: true, time: 1 }] },
  { text: "\"I'm sorry I didn't come.\"", when: TRIP_MISSED,
    steps: [ME("\"I'm sorry I didn't come.\""), { scene: "q_georgie_rebook" }] },
  { text: "\"Thursday, a quarter to five?\"", when: (s) => AT_STAGE(3)(s) && !WIRE_MISSED(s),
    steps: [ME("\"Thursday, a quarter to five?\""),
      GE((s) => `"${THU(s) === s.day ? "Today" : THU(s) === s.day + 1 ? "Tomorrow" : "Thursday"}. A quarter to five. At the window." She lifts Ember an inch, wing up. "She's coming too."`),
      { talk: true, time: 1 }] },
  { text: "\"Did your dad's telegram come?\"", when: LATE_OPEN,
    steps: [ME("\"Did your dad's telegram come?\""), { scene: "q_georgie_late" }] },
  // erst wenn die Zeichnung übergeben ist (nach „owed“ fragt Rowan zuerst nach dem Telegramm)
  { text: "\"How's Ember?\"", when: (s) => Q.done(s, ID) && !!V(s, "q_georgie_fdone") && s.day > V(s, "q_georgie_fdone") && NF("q_georgie_after_told")(s),
    steps: [ME("\"How's Ember?\""),
      GE(`"She's on the table edge again. Every match." Georgie turns, so you can see: Ember sitting on the very corner of the nearest flat thing, facing the empty chair, mended wing up.`),
      // der Vater telegrafiert nur donnerstags: seine Antwort gibt es erst ab dem nächsten Donnerstag
      GE(`"Papa wrote back. He wrote: GOOD STOP. He paid for one word to say it." She considers. "Two. STOP counts."`, { when: AND(F("q_georgie_with"), (s) => s.day >= (V(s, "q_georgie_fdone") || 0) + 7) }),
      GE(`"Papa will have it by now. He answers on Thursday." She considers. "If the ship's near a mast."`, { when: AND(F("q_georgie_with"), (s) => s.day < (V(s, "q_georgie_fdone") || 0) + 7) }),
      { flag: "q_georgie_after_told" }, { talk: true, time: 1 }] },
  { text: "\"How's Ember?\"", when: AND(F("q_georgie_lapsed"), NF("q_georgie_lapsed_told"), (s) => s.day > (V(s, "q_georgie_fday") || 0)),
    steps: [ME("\"How's Ember?\""),
      GE(`"Thandi sewed her." Georgie shows you: the wing is on again, with a line of black stitches along the seam. "With black. She asked first. I said yes."`, { when: NF("q_georgie_tsorry") }),
      GE(`"Thandi sewed her, at her desk, with the green book open next to her." Georgie shows you: the wing is on again, with a line of black stitches along the seam. "It's very straight. It's black."`, { when: F("q_georgie_tsorry") }),
      N("She says it in her library voice and puts Ember back under her arm, black stitches inward."),
      { flag: "q_georgie_lapsed_told" }, { talk: true, time: 1 }] }
];
OPTS.jessica = [
  { text: "\"Is Georgie all right? She's been very quiet.\"", when: (s) => ON1(s) && NF("q_georgie_jess")(s) && NF("q_georgie_yes")(s) && !!(s.flags || {}).met_jessica && UP("jessica")(s),
    steps: [ME("\"Is Georgie all right? She's been very quiet.\""),
      N("Jessica considers you for a moment, and then the question, and then she touches the swallow at her throat, the way she does before she tells you something true."),
      SAY("jessica", (s) => `"Our suites share a wall, ${JV(s)}. It is a very old wall and not a very thick one. Two nights ago she was crying. Not loudly. One does not cry loudly in the Spectral Tower; it is the sort of building that would tell."`),
      SAY("jessica", `"One does not knock on a child's door at midnight. One leaves the corridor light on, and waits to be asked." A pause. "I have not been asked."`),
      SAY("jessica", (s) => `"In the mornings I do her hair. ${HELD(s)} she has held the dragon the wrong way round, under her arm, as if she were hiding a stain. I assumed the telegram had not come. Her father's. It does not always."`),
      SAY("jessica", `"Ask Pippa. Pippa photographed her all last week on the terrace. Pippa sees things. It is the most tiring thing about her."`),
      { flag: "q_georgie_jess" }, LEARN("jessica_x_q_heard", "jessica_3"),
      NOTE("jessica", "Heard Georgie crying through the wall of their suites and left the corridor light on. Thinks it's her father's telegram. Sent you to Pippa."),
      { talk: true, time: 3 }] }
];
OPTS.pippa = [
  // erst ab Tag 12: Pippas erste Abzüge gibt es frühestens nach ihrem Donnerstag in der Dunkelkammer an Tag 11 (Akte Pippa, „Rollen“)
  { text: "\"Have you noticed anything about Georgie lately?\"", when: (s) => ON1(s) && s.day >= 12 && NF("q_georgie_pip")(s) && NF("q_georgie_yes")(s) && !!(s.flags || {}).met_pippa && UP("pippa")(s),
    steps: [ME("\"Have you noticed anything about Georgie lately?\""),
      SAY("pippa", `"Noticed? I'm her big sister, I notice EVERYTHING. She ate lunch. Yesterday. A whole apple."`),
      N("Then the grin arrives a little late, and goes again. She digs in her satchel and comes out with a paper envelope, the kind the darkroom prints go into on Thursdays."),
      SAY("pippa", `"There's a rule. I show people their pictures first, before anyone else. So I showed her these. She looked at one for ages and said 'Keep it.' Just that. 'Keep it.'"`),
      SAY("pippa", `"I thought she meant it was a nice one." She pulls out a print and turns it toward you. "I look at the light. I didn't look at the dragon."`),
      N("Georgie on the terrace steps, in good afternoon light, deck box in one hand, Ember under her arm. Ember's left wing hangs down from her back at an angle no wing should have, folded the wrong way at the root."),
      SAY("pippa", `"Oh." Very quietly. "Oh, Georgie." And then, at once: "Some sister. Jessica's next door to her. Ask Jessica if she's said anything."`),
      { flag: "q_georgie_pip" }, LEARN("pippa_x_q_print", "pippa_2"),
      NOTE("pippa", "On one of her prints from Thursday, Ember's wing hangs wrong. Georgie had seen it and said 'Keep it.' Pippa hadn't noticed until she showed you."),
      { talk: true, time: 3 }] }
];
STORY.talkExtra.push((id) => OPTS[id] || null);
})(defineWorld, defineScene);
</script>
