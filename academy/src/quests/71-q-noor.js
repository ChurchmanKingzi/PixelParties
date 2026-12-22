<script>/* 71-q-noor.js */
// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════════
// FIGUREN-QUEST: NOOR — „The Ruling“ (QUESTS.md › Noor; Rahmen 70-quests.js). Kein Duell. Noor richtet zum ersten Mal über einen Fall,
// der Menschen etwas gekostet hat: das Inselfinale vor zwölf Jahren (Harvest Cup, in der Ash and Ante), Vigo Stahl gegen Merrick Sloane,
// Schiedsrichter Ansel Pruitt. Geschlossenes Modul: Akte und nachgestellter Zug STORY.ruling (71-q-noor-ruling.js). Szenen q_noor_…,
// Flags/Vars q_noor_…. KEIN Questlog, keine Toasts.
//
// DIE SPIELSITUATION (Kartentexte geprüft 15.12.2026, data/cards.json und cards/effects/*.js; Einzelheiten im Kopf von 71-q-noor-ruling.js):
//   Dritte Partie. Zu Beginn von Vigos Zug hält Merrick zwei Karten, eine davon das Golden Ankh. (1) Toras greift mit Thieving Strike an,
//   der Schaden landet, Vigo nimmt eine zufällige Karte: nicht das Ankh (die rote Karte auf dem Foto). (2) Arthor wirkt Controlled Attack.
//   Arthor verlangt ein Abwerfen nur, solange der Gegner mehr als eine Karte hält (das Skript prüft beim Auflösen des Spells, ohne
//   Ausnahme für zusätzliche Actions). Merrick hält eine. Vigo sagt trotzdem „Discard.“, Merrick wirft das Ankh ab. Ansel gibt es zurück:
//   Ausgang richtig, Begründung („zusätzliche Action löst den King nicht aus“) falsch. Vigo: Regel richtig, Zahl falsch (er zählte zu Beginn
//   des Zuges). Grundlage des Zurückgebens: eine Karte, die einer nicht zutreffenden Anweisung folgte, geht zurück, wenn seither nichts mit
//   ihr geschah (Annahme, OPEN O-271).
//
// WANN: Start an einem Sonntag (Swap Night, Hausregel-Abend) Tag 14–49, 19:00–21:30 in der Ash and Ante (old_lanes__15); nicht Tag 35
//   (Ashtons Party) und 63 (Empfang). Noor sitzt dann am Fenster (STORY.stageAt; Klick oder Ereignis nach einem anderen Gespräch in der
//   Kneipe). Vorher, sobald der Start bereit ist, sagt Noor einmal beim Ansprechen, dass sie sonntags dort ist (talkMood q_noor_hint).
//   Die Stadt ist werktags zu (WEEKDAYS.md §8): alles in der Stadt geschieht samstags und sonntags; Noor selbst ist jederzeit ansprechbar.
//   Noor ist in Sunny-Läufen Opfer (der Rahmen sperrt den Start ab Tag 26 bis memories_back_noor; eine laufende Quest schützt sie).
// ABLAUF
//   q_noor_start (Stufe 1): Merrick erzählt das Finale, ein Stammgast witzelt über „the ruling“, Vigo legt Münzen hin und geht (an dem
//     Abend steht er in der Schmiede, nicht mehr am Stammtisch). Noor sieht das Foto hinter dem Tresen: „Has anyone ever reviewed it?“
//     Sie richtet nur auf Bitte einer Partei. Wahl: Merrick fragen (er bittet aus Spaß; q_noor_req = merrick), Ansel fragen wollen, oder
//     es lassen. Noor beginnt trotzdem eine Akte (Gegenstand „Noor's Case Notes“, Eintrag cards) und gibt sie Rowan.
//   Stufe 1 → 2: Ansel an der Mühle (Option „Somebody wants to review the island final.“): „A ruling is a ruling.“, seine Begründung,
//     der Umschlag, „Tell me if I was right. Don't open it. Tell me.“ (q_noor_ansel; Eintrag ansel; q_noor_req = ansel, wenn noch keiner).
//   Stufe 2, Beweise (Pockets › Case Notes): Merrick (drei Fassungen, je Tag eine; Markt oder Kneipe), Maeve (Reihenfolge), das Foto
//     (nur in der Kneipe: sie nimmt es von der Wand), Vigo (nur richtig angegangen: über seine Arbeit, den Haken oder das Lager; über
//     das Regelbuch nie, dann an dem Tag nicht mehr), der Courier (Bibliothek, Bände an der Westwand). Nachstellen: Sa/So 19:00–21:30 am
//     Stammtisch (nicht Tag 27), sobald Ansels Aussage und zwei weitere Beweise da sind (Noor sitzt dann dort): q_noor_table mit STORY.ruling.table.
//     Falsche Reihenfolge: Noor fragt, welcher Aussage Rowan damit glaubt, und lässt es noch einmal spielen; ein zweiter Fehler: sie stellt
//     es selbst richtig. Das Urteil ist fertig am Tag danach, ohne Foto oder nach falscher erster Reihenfolge einen Tag später und weniger
//     sicher formuliert (STORY.ruling.sure).
//   Stufe 3 → 4: Noor ansprechen ab dem Fertig-Tag (q_noor_choice): Sie liest es vor und zögert (Vigo verliert ein zweites Mal). Wahl:
//     mit ihr zu Vigo (Samstag, Schmiede, 10:00), zuerst zu Ansel (Sa Mühle / So Mühlentür, dann hinunter zu Vigo), oder sie allein gehen
//     lassen (sie tut es am nächsten Wochenendtag). Nie an MEET_BAD (20, 27, 48, 49, 63); heute nur vor Beginn des Termins. Kalender für den Termin.
//   q_noor_deliver (Stufe 5): bei Vigo: „I know. I've known for twelve years.“ — „Then you have known longer than anyone.“ und Noors
//     Satz „To be precise — he was right, and not for the reason he gave …“. Bei Ansel zuerst: er öffnet den Umschlag (das Komitee schreibt
//     dasselbe samt Anmerkung zu Arthor) und lacht: „Right and wrong at once. That's judging.“; dann hinunter zu Vigo.
//   q_noor_end (Ende, der nächste Sonntag nach der Übergabe, 19:00–22:00, Kneipe): Vigo und Ansel am selben Ende des Stammtischs; ohne
//     reparierte Mühle hat Vigo das Lager dabei und trägt es am nächsten Morgen hinauf (mill_fixed, der Job mill_part entfällt; ein
//     Lager in Rowans Tasche nimmt er an sich). Merrick erzählt es richtig und sieht zu Noor. Maeve hängt einen neuen Haken für Noors
//     Teebecher, von Vigo geschmiedet. Noor gibt Rowan die Abschrift (Gegenstand „Noor's Ruling“) und nimmt ihre Akte zurück.
//     QUEST.finish (Skill „Called Turn“). Allein-Fassung: „You let me be correct on my own. I am good at that. I did not want to be.“
// KEIN FEHLSCHLAG nach Ansels Bitte. Verfall (STORY.earlyWake): Stufe 1 ohne Ansel 21 Tage: hat Merrick gebeten, holt Noor Ansels
//   Gründe selbst und urteilt allein (weniger sicher), sonst endet die Quest still (QUEST.fail, q_noor_lapsed: niemand hat gebeten).
//   Stufe 2 ohne neuen Beweis 21 Tage, Stufe 3 zehn Tage nach dem Fertig-Tag, ein verpasster Termin: Noor geht allein. Verpasstes Ende
//   oder kein Sonntag mehr bis 63 (ab Tag 67 Ausgangssperre): QUEST.finish still, die Abschrift gibt sie auf Nachfrage (q_noor_after).
// GELESEN: mill_fixed, mill_heard_vigo, mv_hook, cr_got_<id>, Job mill_part (STORY.jobs), Gegenstand „Mill Bearing“, met_*, KNOWS.
// NEUE FLAGS: q_noor_req (Var: merrick | ansel), q_noor_ansel, q_noor_vigo_no (Var Tag), q_noor_mk_day (Var), q_noor_hint, q_noor_table_done,
//   q_noor_wrong, q_noor_route (Var: vigo | ansel | alone), q_noor_meet (Var Tag), q_noor_ready (Var Tag), q_noor_delivered (Var Tag),
//   q_noor_end_day (Var), q_noor_ended, q_noor_carry, q_noor_letter_open, q_noor_missed_end, q_noor_stood_up, q_noor_lapsed, q_noor_self,
//   q_noor_left (Var Tag: Vigo ging am Startabend), q_noor_d0, q_noor_sig/q_noor_sigday, q_noor_after_done, q_noor_sit (Var Tag: Noor bleibt am Abend in der Kneipe), q_noor_case_seen, q_noor_from_mill, q_noor_vigo_carried,
//   q_noor_tries0 (Var: Versuche am Tisch vor dem Öffnen der Oberfläche),
//   q_noor_told_end (Var: Noor hat Rowan auf dem Allein-Weg das Ende angesagt).
// NEUE FAKTEN: data/knowledge/k87-q-noor.json. NEUE GEGENSTÄNDE: „Noor's Case Notes“, „Noor's Ruling“ (sprites-items.js).
// NEU AUF DER KARTE: das gerahmte Foto vom Finaltisch an der Wand hinter dem Tresen der Ash and Ante (rückwirkend immer da) und die Klickstelle
//   „The Courier, twelve years back“ in der Bibliothek (nur in der Quest).
// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════════
(function(world, scene){
const W = STORY.world, Q = STORY.quest, RU = STORY.ruling;
const ID = "noor";
const F = (k) => (s) => !!(s.flags || {})[k], NF = (k) => (s) => !(s.flags || {})[k];
const AND = (...f) => (s) => f.every(g => g(s)), NOT = (f) => (s) => !f(s);
const V = (s, k) => (s.vars || {})[k];
const AL = (id) => (typeof DATA !== "undefined" && DATA.alias && DATA.alias[id]) || undefined;
const SAY = (id, text, o) => { const st = Object.assign({ say: id, text }, o || {});
  if (!("alias" in st)) Object.defineProperty(st, "alias", { enumerable: true, configurable: true, get: () => AL(id) }); return st; };
const ME = (t) => ({ say: "rowan", text: t });
const N = (t, o) => Object.assign({ text: t }, o || {});
const OPT = (t, steps, o) => Object.assign({ text: t, steps: (t.charAt(0) === "\"" ? [ME(t)] : []).concat(steps || []) }, o || {});
const SET = (k, v) => ({ run: (s) => { s.vars = s.vars || {}; s.vars[k] = typeof v === "function" ? v(s) : v; }, _h: ["set", k] });
const NO = (t, o) => SAY("noor", t, o);
const VG = (t, o) => SAY("vigo", t, o);
const AN = (t, o) => SAY("ansel", t, o);
const MK = (t, o) => SAY("merrick", t, o);
const MV = (t, o) => SAY("maeve", t, o);
const RUN = (s) => Q.running(s, ID);
const STG = (s) => Q.stage(s, ID);
const AT_STAGE = (...n) => (s) => RUN(s) && n.indexOf(STG(s)) >= 0;
const MIN = (h, m) => h * 60 + (m || 0);
const NOT_HOST = (id) => (s) => { try { return !!(s.flags || {})["memories_back_" + id]
  || !(s.day >= 27 && typeof STORY.visitorHost === "function" && STORY.visitorHost(s) === id); } catch (e) { return true; } };
const UP = (id) => (s) => !(s.flags || {})[id + "_hollowed"] && NOT_HOST(id)(s);
const KN = (k) => (s) => KNOWS(s, k);
const DAYS_ = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const DOW = (d) => ((d - 1) % 7 + 7) % 7;                       // 0 = Montag (Tag 1), 5 = Samstag, 6 = Sonntag
const SAT = 5, SUN = 6;
const DAYNAME = (d) => DAYS_[DOW(d)];
const WHEN = (s, d) => d === s.day ? "today" : d === s.day + 1 ? "tomorrow" : DAYNAME(d);
const INSIDE = () => { try { return typeof CMAP !== "undefined" && !!CMAP && !!CMAP.A && CMAP.A.id === "old_lanes__15"; } catch (e) { return false; } };
const TAV = "w_well_court", MILL = "w_windmill";
const CASE = RU.ITEM, KEEP = "Noor's Ruling", BEARING = "Mill Bearing";
const HAS = (name) => (s) => ((s.items || {})[name] || 0) > 0;
const WEEKEND = (d) => DOW(d) === SAT || DOW(d) === SUN;

// ═══════════════ Tage ═══════════════
// Sonntage ohne Start: 35 (Ashtons Party auf der Tower-Terrasse, Bibel AGENDA 35), 63 (Empfang, AGENDA 63). Ohne Ende nur 63 (Empfang
// bis 21:15, danach bliebe keine Zeit); an 35 endet die Party um neun, das Ende geht bis zehn (END_EVE).
// Letzter Abend in der Stadt: 63 (ab Tag 67 Ausgangssperre, „all students in their own dorms from nightfall“, wie O-231).
const BLOCK = new Set([35, 63]);
const END_BLOCK = new Set([63]);
const LAST_EVE = 63;
const START_DAY_OK = (s) => s.day >= 14 && s.day <= 49 && DOW(s.day) === SUN && !BLOCK.has(s.day);
const EVE = (s) => s.minutes >= MIN(19) && s.minutes < MIN(21, 30);
// Das Ende beginnt bis 22:00 (Vigo und Merrick sitzen bis dahin am Stammtisch): an Tag 35 (Ashtons Party), 42 (Fionas Geburtstag) und
// 56 (Marits Vorstellung) kann Rowan danach noch kommen; Noor bleibt an dem Abend bis halb elf. Nachstellen nie an Tag 27 (der Morgen nach der Nacht an der Tür, wie die Sperrtage der anderen Quests).
const END_EVE = (s) => s.minutes >= MIN(19) && s.minutes < MIN(22);
const NO_TABLE = new Set([27]);
const START_OK = (s) => START_DAY_OK(s) && UP(ID)(s);
// Ende: der erste Sonntag nach der Übergabe, kein Sperrtag, höchstens LAST_EVE; sonst keiner (stilles Ende)
const END_OF = (d) => { let x = d + 1; while (DOW(x) !== SUN) x++; while (END_BLOCK.has(x)) x += 7; return x <= LAST_EVE ? x : 0; };
// Termin der Übergabe: Vigo nur samstags in der Schmiede (10:00–17:30); Ansel samstags in der Mühle (08:00–17:30), sonntags an der
// Mühlentür (10:00–16:00); allein: der nächste Wochenendtag
// Keine Übergabe an: 20 (Cup, Top Eight), 27 (der Morgen nach der Nacht an der Tür, Suche am Nordhang), 48/49 (Zwischenprüfungen
// Sa/So vormittags, Bibel AGENDA), 63 (Scrimmage, Noor stellt die Bretter auf). Heute nur, wenn der Termin noch nicht begonnen hat.
const MEET_BAD = new Set([20, 27, 48, 49, 63]);
const MEET_OF = (route, d, m) => {
  for (let x = d; x < d + 22; x++) {
    const w = DOW(x), today = x === d;
    if (MEET_BAD.has(x)) continue;
    if (route === "vigo") { if (w === SAT && (!today || m < MIN(9, 30))) return x; continue; }
    if (route === "ansel") { if ((w === SAT && (!today || m < MIN(9, 30))) || (w === SUN && (!today || m < MIN(10, 30)))) return x; continue; }
    if (WEEKEND(x)) return x;
  }
  return d + 1;
};
// „Saturday“, „tomorrow“, „the Saturday after next“ (Termin weiter als eine Woche, weil ein Sperrtag dazwischen lag)
const WHEN2 = (s, d) => d - s.day > 7 ? "the " + DAYNAME(d) + " after next" : d - s.day === 7 ? "next " + DAYNAME(d) : WHEN(s, d);
// Zahlen in Noors Rede ausgeschrieben (sie spricht in ganzen Sätzen)
const ONES = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen",
  "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const TENS = ["", "", "twenty", "thirty", "forty", "fifty"];
const WORD = (n) => n < 20 ? ONES[n] : n < 60 ? TENS[Math.floor(n / 10)] + (n % 10 ? "-" + ONES[n % 10] : "") : String(n);
const CAP = (t) => t.charAt(0).toUpperCase() + t.slice(1);
const MEET = (s) => V(s, "q_noor_meet") || 0;
const ROUTE = (s) => V(s, "q_noor_route") || null;
const READY = (s) => V(s, "q_noor_ready") || 0;
const END_DAY = (s) => V(s, "q_noor_end_day") || 0;
const SURE = (s) => RU.sure(s) === 2;

// ═══════════════ Anmelden ═══════════════
Q.def(ID, {
  title: "The Ruling",
  start: "q_noor_start",
  window: (s) => s.day >= 14 && s.day <= 49 && UP(ID)(s),
  cheat: (s) => {
    if (s.day < 14) s.day = 14;
    while (!START_DAY_OK(s) && s.day < 49) s.day++;
    s.minutes = MIN(19, 30);
    s.flags = s.flags || {}; s.vars = s.vars || {};
    for (const id of ["noor", "vigo", "merrick", "maeve", "ansel"]) s.flags["met_" + id] = true;
  }
});

// ═══════════════ Vorher: Noor sagt einmal, wo sie sonntags ist ═══════════════
scene("q_noor_hint", {
  steps: [
    { show: "noor" },
    NO(`"Rowan." She marks her page before she looks up. "Ms. Tolland at the Ash and Ante has asked for a judge on Sunday evenings. Swap Night produces more disputes than the Trial Domes, and better ones."`),
    NO(`"If you are in town on a Sunday, I am the one by the window with the tea. I do not drink anything else there. I mention it so that nobody has to wonder."`),
    { flag: "q_noor_hint" }, LEARN("noor_x_q_sundays"),
    { talk: true, time: 1 }
  ]
});

// ═══════════════ Start (Ash and Ante, Sonntag, Swap Night) ═══════════════
scene("q_noor_start", {
  background: "bar", endAt: "@stay",
  steps: [
    QUEST.begin(ID), QUEST.stage(ID, 1), SET("q_noor_d0", (s) => s.day), SET("q_noor_sit", (s) => s.day),
    { show: "noor" },
    N("Swap Night at the Ash and Ante: every deck in the room is in the wrong hands, and the room is louder for it. Noor sits at the end of the bench by the window with a small pot of tea, the only person here who has not swapped with anybody."),
    N("Twice somebody calls \"Judge!\" from a table, and twice she answers from her seat, one sentence each time, and both players sit back."),
    { show: "merrick" },
    N("At the corner table Merrick is telling a story at market volume, with his boots off and both hands in the air."),
    MK(`"... third game, my friend, the whole island watching, and the big man looks at me over his King and says: DISCARD. And I —"`),
    N("Somebody at the bar, without turning round: \"Mind how you tell it, Merrick. Say it wrong and Ansel'll come down the hill and rule on it.\""),
    N("The corner table laughs."),
    { show: "vigo" },
    N("Vigo doesn't. He sets three coins beside his empty stew bowl, lines them up with one finger, puts his spectacles in his top pocket and goes out. The door takes a long time to close behind him."),
    { exit: "vigo" }, SET("q_noor_left", (s) => s.day),
    N("Noor has turned on the bench. She is not looking at the door. She is looking past Maeve's shoulder, at the wall behind the bar, where a framed photograph hangs between the bottle shelf and the kegs."),
    N("A card table under hard lamps, two men across it, a third man standing beside them with his hand on his chin and his eyes shut."),
    NO(`"Rowan. The man standing. Who is he?"`),
    { show: "maeve" },
    MV(`"Ansel Pruitt." Maeve doesn't look round; she knows which picture. "Miller. He judged the island final, twelve years back, at that table there. Merrick won it. Vigo went home."`),
    NO(`"Has anyone ever reviewed it?"`),
    N("Maeve taps the chalk twice on the slate and writes nothing."),
    MV(`"Reviewed." She says it as if it were a foreign word. "Nobody's asked. Nobody on this island asks. They tell it."`),
    NO(`"Then nobody shall review it." She turns her cup a quarter turn on its saucer. "I do not rule unasked. One of the parties would have to ask me."`),
    LEARN("noor_x_rules_when_asked", "noor_x_q_review_asked", "maeve_x_q_photo_wall"),
    { think: "Three people in that photograph. One of them just walked out, one is telling it with his boots off, and one lives at the top of a hill." },
    { choice: [
      OPT("Ask Merrick whether he'd want it looked at.", [
        ME(`"Merrick. The final. Would you want somebody to look at it properly? Noor's on the judging track."`),
        MK(`"LOOKED AT!" He beams at the whole room. "My friend, I've told that story so often I've forgotten which version's true. Yes! Look at it! If the young judge says I won it, I've won it twice!"`),
        N("He leans across, drops his voice to a whisper that carries to the door, and says it again, to Noor this time: \"Please.\""),
        NO(`"A party has asked." She writes the date in a small notebook. "Mr. Sloane was a party. He is also the one party who cannot lose by it. I shall note that as well."`),
        NO(`"I shall need the judge's reasons, in his own words. Not as Mr. Sloane tells them. And I shall not climb a hill to a man who has not been told that someone is coming."`),
        SET("q_noor_req", "merrick"), LEARN("merrick_x_q_champion"),
        AFF("merrick", 1, "Asked whether the final should be looked at") ]),
      OPT(`"Ansel's the one it was about. I'll ask him."`, [
        NO(`"The judge is not a party. He is the ruling." She considers it. "But it is his ruling. If Mr. Pruitt asks for it to be reviewed, he may. A judge may always ask to be told he was wrong."`),
        NO(`"He would have to ask. You may tell him that someone is willing. You may not tell him what I think. I do not think anything yet."`) ]),
      OPT(`"Leave it. It's twelve years old."`, [
        NO(`"Twelve years is not a reason. It is a length." A small exhale that in somebody else might be a laugh. "But you are right that it is not mine to open."`),
        { think: "She's still looking at the photograph." } ])
    ] },
    N("She takes a fresh notebook out of her bag, folds a sheet out of the back of it, and writes across the top in the neatest hand on the island: THE ISLAND FINAL. Then four short paragraphs, from memory, without hesitating once."),
    NO(`"The cards. Arthor, Thieving Strike, Controlled Attack, the Golden Ankh. Finalists hand in a list, and the lists are printed. Mr. Stahl's had one Attack for Toras in it that night, four times over: the Strike. A file is not a ruling. Anyone may keep a file."`),
    NO(`"You come into town more than I do. If anyone talks about that night, write down who said it and what they said, in their words, not yours. I shall do the rest."`),
    { item: CASE }, RU.add("cards"),
    N("Pockets, Case Notes: a folded sheet with four card texts on it, and a great deal of room underneath.", { when: (s) => !V(s, "q_noor_case_seen") }),
    SET("q_noor_case_seen", 1),
    NO(`"The photograph would help. Ms. Tolland would have to take it down, and she would have to want to. And the Courier will have printed something; the Courier always prints something. The bound volumes are in the Library, along the west wall."`),
    AFF(ID, 1, "Didn't laugh at the joke"),
    NOTE(ID, "Asked whether anyone ever reviewed the island final, and keeps a file on it in case somebody asks her to."),
    NOTE("merrick", "Won the island final twelve years ago, on Ansel Pruitt's ruling. Tells it differently every time."),
    { time: 20 }
  ]
});

// ═══════════════ Stufe 1 → 2: Ansel ═══════════════
scene("q_noor_ansel", {
  steps: [
    { show: "ansel" },
    ME((s) => V(s, "q_noor_req") === "merrick"
      ? `"Mr. Pruitt, Merrick has asked for the island final to be reviewed. Properly. By Noor Al-Sayed; she's on the judging track at the Academy. She wants your reasons, in your words."`
      : `"Mr. Pruitt, somebody's willing to review the island final. Properly. Noor Al-Sayed, on the judging track at the Academy. But only if you ask her."`),
    // nicht noch einmal der Finger im Wind: den hat gerade seine Begrüßung (96-food.js); sonntags sitzt er draußen vor der Mühlentür (Spieltest 15.12.2026)
    N("For a long time Ansel says nothing. He looks west, the way he does before he lets the sails go, as if the answer might come in from there."),
    AN(`"A ruling is a ruling. That's the whole point of it."`),
    N("He brings his eyes down and looks at his hands, which are floury, as always."),
    AN(`"Twelve years nobody's asked what I was thinking. They ask what I decided. Everybody knows what I decided."`),
    AN(`"Third game. Stahl's turn. He did what he does, swung at something; I wasn't watching the something. Then the King, and he says 'Discard,' and Sloane puts down the Ankh like it's a tooth."`),
    AN(`"Start of Sloane's turn, he calls me over, white as flour. I said: the discard's void, the Ankh goes back in his hand, play on. And he played on, and he won."`),
    AN(`"Controlled Attack." He says it carefully, like the name of a man he owes money. "Says on it, plain, it counts as an additional Action. I reckoned an extra Action isn't a proper casting. So the King doesn't wake up for it. So nothing was owed."`),
    AN(`"I wasn't sure. I'm still not." A long pause. "So I wrote to the committee on the mainland."`),
    { when: NOT(KN("ansel_x_letter")), text: (s) => DOW(s.day) === SUN ? "He nods over his shoulder at the cottage: the kitchen, the clock on the kitchen wall, and the drawer under the clock."
      : "He nods toward the kitchen, and the clock on the wall there, and the drawer under the clock." },
    AN((s) => KNOWS(s, "ansel_x_letter") ? `"You've seen it. Still shut."` : `"They wrote back. A month later. It's in that drawer. I never opened it."`),
    LEARN("ansel_x_letter", "ansel_x_q_reason"),
    AN(`"Tell her yes. Tell me if I was right." He looks at you properly for the first time. "Don't open it. Tell me."`),
    { run: (s) => { s.vars = s.vars || {}; if (!s.vars.q_noor_req) s.vars.q_noor_req = "ansel"; } },
    { flag: "q_noor_ansel" }, RU.add("ansel"), QUEST.stage(ID, 2),
    { think: "Ansel's reason is in my notes now, in his words. Noor said she'd test the claim against the card." },
    AFF("ansel", 1, "Asked what I was thinking, not what I decided"),
    NOTE("ansel", "Ruled in the island final that Controlled Attack, as an additional Action, did not set off the King. Never sure of the reason. Asked for a review: \"Tell me if I was right. Don't open it.\""),
    { talk: true, time: 5 }
  ]
});

// ═══════════════ Stufe 2: Aussagen ═══════════════
scene("q_noor_merrick", {
  steps: [
    { show: "merrick" },
    ME(`"Tell me about the final again, Merrick. From the start of Vigo's turn."`),
    { when: (s) => RU.nextMerrick(s) === "merrick_a", jump: "a" },
    { when: (s) => RU.nextMerrick(s) === "merrick_b", jump: "b" },
    { label: "c" },
    N("For once Merrick doesn't start straight away. He looks left and right, leans in, and whispers."),
    MK(`"Between you and me, my friend, I don't know any more. I've told it at the market, I've told it at weddings, I told it at my own mother's wake."`),
    MK(`"Just the Ankh and a prayer. That's all I had when the King came for me. The Ankh and a prayer."`),
    N("The whisper ends, and he winks at you, at full volume."),
    RU.add("merrick_c"),
    { think: "Three counts from one man. Noor will set them all aside, and she'll be polite about it." },
    { jump: "out" },
    { label: "a" },
    MK(`"THREE cards, my friend! Three! The Ankh, a Beer, and something with a dragon on it. And the big man says 'Discard,' and I give him my only hope, just like that."`),
    MK(`"And then Ansel. Ansel, who wouldn't hurry for a fire. 'The discard is void.' VOID! Island champion. On a word I had to look up."`),
    RU.add("merrick_a"), LEARN("merrick_x_q_champion"),
    { jump: "out" },
    { label: "b" },
    MK(`"Two. Definitely two. The Ankh and a Beer, my friend, red sleeves, both of them. I've played in red since I was a boy; it's lucky. It isn't, but it's lucky."`),
    MK(`"One of them went somewhere. I was watching the King. Everybody watches the King. That's what a King is for."`),
    RU.add("merrick_b"),
    { think: "Last time it was three." },
    { label: "out" },
    SET("q_noor_mk_day", (s) => s.day),
    { talk: true, time: 3 }
  ]
});
scene("q_noor_maeve", {
  steps: [
    { show: "maeve" },
    ME(`"Maeve. The night of the final. Who moved first, in Vigo's last turn?"`),
    N("Maeve puts the chalk behind her ear and looks at the corner table as if it were twelve years ago and somebody had spilled something."),
    MV(`"I don't know cards from coasters when I'm pouring. I know who reaches first. You learn that, or you get your arm knocked."`),
    MV(`"The big one swung first. Then the king did his trick." She goes back to the slate. "Then everybody shouted, and Ansel stood there like a heron, and I took a picture, because nobody was going to move for a while."`),
    RU.add("maeve"), LEARN("maeve_x_q_order"),
    { talk: true, time: 2 }
  ]
});
scene("q_noor_photo", {
  steps: [
    { show: "maeve" },
    ME(`"Could I see the photograph behind the bar? Close up?"`),
    N("Maeve looks at you for a long moment, then at the photograph."),
    MV(`"People look at it. Twelve years, people look at it. Nobody's asked to see it."`),
    N("She lifts it off its nail with both hands and lays it face up on the bar between two beer rings, and wipes the glass with her sleeve first."),
    N("Close to, it is sharper than you expected. The corner table under the lamps. Ansel standing, hand on his chin, eyes shut. Merrick halfway out of his chair. And Vigo, nearest the camera, with his cards fanned toward it the way a tired man holds them: five cards in plain gray sleeves, and one in red."),
    MV(`"Took it myself. Ansel thinking. Nobody else on this island ever stood still long enough to be photographed."`),
    { when: (s) => RU.has(s, "merrick_b"), think: "Red. Merrick has played in red since he was a boy. That red card in Vigo's hand came out of Merrick's." },
    { when: (s) => !RU.has(s, "merrick_b"), text: "Maeve taps the red card with her chalk. \"That's one of Merrick's. He's always played in red. Says it's lucky.\"" },
    N("She hangs it back on its nail and straightens it with one finger, twice."),
    RU.add("photo"), LEARN("maeve_x_q_photo"),
    AFF("maeve", 1, "Asked to see the picture, not just looked"),
    { talk: true, time: 3 }
  ]
});
// Vigo: nur richtig angegangen
const VIGO_TALKS = [
  N("Vigo doesn't look at you. For a while he says nothing at all, and then he talks, quietly, to his hands."),
  // Rowan kennt sein Geheimnis schon (vigo_secret, 96-lanes.js, vg_secret): dann trägt er ihm nicht noch einmal nur den Einwand vor
  VG(`"Hm. The final."`, { when: NOT(KN("vigo_secret")) }),
  VG(`"Hm. The final. You know how it ends. I told you." He turns one hand over and looks at the palm. "She wants what I saw. So. What I saw."`, { when: KN("vigo_secret") }),
  VG(`"He had two cards. I counted. I always count, start of the turn, before I touch anything. In the forge you count the tongs before you pick one up."`),
  VG(`"And the King triggers on every Spell. Additional Action or not. The card does not say 'unless.' Ansel said the Spell did not count. The Spell counts."`),
  VG(`"I lost on it. I went home." A long breath through the nose. "That is all I say about it. To you, because you asked about the work first."`, { when: NOT(KN("vigo_secret")) }),
  VG(`"That she can have. Two cards, and the King." A long breath through the nose. "Page forty she finds herself, or she does not find it. You do not help her."`, { when: KN("vigo_secret") }),
  RU.add("vigo"), LEARN("vigo_x_q_count"),
  AFF("vigo", 1, "Asked about the work first"),
  { think: "Two cards at the start of his turn. He counted before he moved anything." },
  { when: KN("vigo_secret"), think: "And the rest I keep. Noor gets there on her own, or it isn't a ruling." }
];
scene("q_noor_vigo_no", {
  steps: [
    { show: "vigo" },
    ME(`"Vigo, Noor Al-Sayed is reviewing the island final. By the rulebook. Would you tell her your side?"`),
    N("Vigo puts the spectacles back in his top pocket, very carefully."),
    VG(`"Hm. No."`),
    N("And that is the end of it, for today. He goes back to what he was doing as if you had already left."),
    SET("q_noor_vigo_no", (s) => s.day),
    { think: "Not the rulebook. Never the rulebook, with him." },
    { talk: true, time: 1 }
  ]
});
scene("q_noor_vigo_hook", {
  steps: [
    { show: "vigo" },
    ME(`"Show me how you put the twist in a hook. The ones at the Ash and Ante."`),
    VG(`"Hm." He looks at you over the spectacles, and something in his shoulders lets go. "Heat. Draw it thin. Twist while it is yellow, not white. White, it tears."`),
    N("He shows you, slowly, with the tongs. The iron goes from yellow to orange to gray. When it is gray he sets it on the anvil and does not pick up the next bar."),
    ...VIGO_TALKS,
    { talk: true, time: 10 }
  ]
});
scene("q_noor_vigo_wall", {
  steps: [
    { show: "vigo" },
    ME(`"Which hook on the wall was the first one you made?"`),
    VG(`"Hm." He points with his spoon without looking. "Third from the left. Maeve's father's. Bad twist. He would not let me make it again. I said I make a thing once. He said good, then it stays bad."`),
    N("He looks at the hook for a while. Then at the corner table, and the photograph behind the bar."),
    ...VIGO_TALKS,
    { talk: true, time: 5 }
  ]
});
scene("q_noor_vigo_bearing", {
  steps: [
    { show: "vigo" },
    ME((s) => (s.flags || {}).mill_fixed ? `"The bearing you made for the mill. It's turning. I wanted you to know."` : `"The bearing for the windmill. The one with the hammer stamped inside it."`),
    VG((s) => (s.flags || {}).mill_fixed ? `"Hm." He stops. "Turning. Good. Good bronze does not care who it turns for."` : `"Hm. You saw the hammer." He looks at you properly. "Nobody sees the hammer. It is on the inside."`),
    ...VIGO_TALKS,
    { talk: true, time: 5 }
  ]
});
// Der Courier (Bibliothek)
scene("q_noor_courier", {
  background: "library", endAt: "@stay",
  steps: [
    N("The bound volumes of the Caldera Courier run along the west wall, one fat spine a year, each a little paler than the next. Twelve years back the paper was mostly fixtures, and the week of the island final has a quarter column on page four:"),
    N("STAHL'S KING STRIPS SLOANE; JUDGE PRUITT RULES FOR THE MARKET MAN. \"A packed Ash and Ante saw Toras, wielded by local smith V. Stahl, open the deciding turn with a crushing Heavy Hit, before Arthor's famous discard was ruled void by veteran judge A. Pruitt.\""),
    { think: "Heavy Hit. There wasn't one on the list Noor copied out. And Heavy Hit takes no cards." },
    { think: "But somebody swung first, and the Courier saw it too." },
    RU.add("courier"), LEARN("rowan_x_q_courier"),
    { time: 15 }
  ]
});

// ═══════════════ Stufe 2: der Zug am Stammtisch ═══════════════
const TABLE_DUE = (s) => AT_STAGE(2)(s) && RU.has(s, "ansel") && RU.count(s) >= 2 && NF("q_noor_table_done")(s) && WEEKEND(s.day) && !NO_TABLE.has(s.day) && EVE(s) && UP(ID)(s);
const SET_READY = SET("q_noor_ready", (s) => s.day + 1 + (SURE(s) ? 0 : 1));
scene("q_noor_table", {
  background: "bar", endAt: "@stay",
  steps: [
    { show: "noor" },
    N("Noor has the end of the window bench to herself and a small table pulled up to it, which on a weekend evening at the Ash and Ante is a feat of some kind. Two decks, rubber-banded, her teapot, and a pencil laid exactly parallel to the table edge."),
    N("Across the room Vigo eats his stew and does not look over once.", { when: (s) => { try { const M = STORY.markt; return !!(M && M.present && M.present("vigo", s, "old_lanes__15")); } catch (e) { return false; } } }),
    NO(`"Rowan. Read me what you have. Who said it, and what they said."`),
    N("You read her the notes. She listens with her eyes shut, like Ansel in the photograph, and does not interrupt once."),
    NO((s) => RU.has(s, "photo") ? `"Good. The photograph is the best witness we have; it does not remember anything, it only shows it."`
      : `"No photograph. Then we have only what people remember, and people remember stories."`),
    NO(`"Now play Mr. Stahl's turn. You, not I. I have already decided what I think, and I do not trust it until somebody else has moved the cards."`),
    { label: "play" },
    SET("q_noor_tries0", (s) => RU.tries(s)),
    { fx: async (C, S) => RU.table(S) },
    RU.record(),
    // nichts abgespielt („Not now“, auch beim zweiten Mal nach einem Fehler): an einem anderen Abend weiter
    { when: (s) => RU.tries(s) === (V(s, "q_noor_tries0") || 0), jump: "none" },
    { when: (s) => RU.right(s), jump: "right" },
    { when: (s) => RU.tries(s) >= 2, jump: "self" },
    N("Merrick's last card goes to Vigo's side of the table. The Ankh is gone."),
    NO(`"Two cards when the King cast. A discard owed, and Mr. Sloane keeps the Ankh and throws the other; then the Strike takes the Ankh, because it is all he has left. Mr. Sloane loses that game, and the island has a different champion."`),
    NO(`"That is not what happened. So one of our witnesses is wrong, or you are. Which statement do you believe, playing it like that?"`),
    { flag: "q_noor_wrong" },
    { choice: [
      OPT(`"Vigo's. He had two cards. He counted."`, [
        NO(`"He counted at the start of his turn. I believe him. Did he have two when the King cast? That is a different question, and he did not answer it."`) ]),
      OPT(`"Maeve's. The big one swung first."`, [
        NO(`"Then play it as she saw it."`) ], { when: (s) => RU.has(s, "maeve") }),
      OPT(`"The photograph. There's a red card in Vigo's hand."`, [
        NO(`"Yes. And where did it come from, and when?" She taps the red sleeve on the table. "Play it again."`) ], { when: (s) => RU.has(s, "photo") }),
      OPT(`"The Courier's. Somebody swung first."`, [
        NO(`"The Courier has the wrong card and the right order. Journalists round. They do not usually round the order." A pause. "Play it again."`) ], { when: (s) => RU.has(s, "courier") }),
      OPT(`"None of them. I guessed."`, [
        NO(`"Then guess less." Not unkindly. "Play it again."`) ])
    ] },
    { jump: "play" },
    { label: "self" },
    N("Noor watches the Ankh go a second time. Then she takes the two moves off the table herself, without comment, and lays the Strike down first."),
    NO((s) => { const w = [];
      if (RU.has(s, "maeve")) w.push("Ms. Tolland saw it");
      if (RU.has(s, "courier")) w.push("the Courier saw it");
      const saw = w.length ? " " + w.join(", and ").replace(/^./, (c) => c.toUpperCase()) + "." : "";
      const why = RU.has(s, "photo") ? " The red card in the photograph cannot have got into Mr. Stahl's hand any other way."
        : " Mr. Stahl counted two at the start of the turn. Something took one before the King cast, and in that turn only the Strike takes cards.";
      return `"Toras first. Then the King.${saw}${why}"`; }),
    N("She plays it through. One card when the King casts. Nothing owed. The Ankh stays where it is."),
    { flag: "q_noor_self" },
    { jump: "after" },
    { label: "right" },
    N("One card in Merrick's hand when the King casts. Nothing owed. The Ankh stays where it is."),
    NO(`"Yes." She says it plainly, as a finding. "One card. Nothing owed."`),
    { label: "after" },
    N("She closes the notebook over the pencil."),
    NO(`"So Mr. Pruitt's decision was correct, and his reason was not. Arthor answers every Spell he casts; the words 'additional Action' do not change that. And Mr. Stahl had the rule right and the count wrong."`),
    NO(`"Everyone in that photograph was a little right. Only one of them lost anything."`),
    { flag: "q_noor_table_done" }, SET_READY, QUEST.stage(ID, 3), SET("q_noor_sit", (s) => s.day),
    NO((s) => SURE(s) ? `"I shall write it tonight. It will be ready tomorrow. Find me."`
      : `"I shall need a day longer than I would like. I am not as sure as I want to be, and I shall say so in the wording. ${DAYNAME(READY(s))}. Find me."`),
    NO(`"And then it has to be read to both of them." She does not look at the corner table. "He loses it a second time, whichever way I say it."`),
    LEARN("noor_x_q_ruling"),
    AFF(ID, 2, "Played it through instead of taking my word"),
    NOTE(ID, "Played Vigo's last turn of the island final through with you at the corner table: one card when the King cast, nothing owed."),
    { time: 45 },
    { end: true },
    { label: "none" },
    NO(`"Another evening, then. I shall be here until half past nine."`),
    { talk: true, time: 2 }
  ]
});

// ═══════════════ Stufe 3 → 4: wem zuerst ═══════════════
scene("q_noor_choice", {
  steps: [
    { show: "noor" },
    N("Noor has it written: two sheets, folded once, the fold pressed with a thumbnail. She doesn't hand it over. She reads it to you, quietly, the whole thing, without looking at the page."),
    N((s) => SURE(s)
      ? "\"Finding: at the start of Mr. Stahl's turn Mr. Sloane held two cards. Toras attacked first with Thieving Strike and took one at random, not the Ankh. Arthor then cast. Mr. Sloane held one card. No discard was owed.\""
      : "\"Finding, on the balance of what could be found: it is more likely than not that Toras attacked first and took one card at random, not the Ankh. Arthor then cast. Mr. Sloane held one card. No discard was owed.\""),
    N("\"A card given up to an instruction that did not apply goes back where it was, if nothing has been done with it since; nothing had.\""),
    N("\"Mr. Pruitt's ruling was correct. His reason was not. Mr. Stahl was right about the King and wrong about the count. The result stands. N. Al-Sayed, Judge.\""),
    NO(`"I should like to read it to both of them, together. That will not happen. They have not been in a room together for twelve years."`),
    NO(`"So one of them hears it first. And Mr. Stahl loses the final a second time, whichever one it is."`),
    N("She turns the folded sheets over, and back."),
    NO(`"I am good at being correct, Rowan. I do not know whether that is the same as being kind. I have never known."`),
    { choice: [
      OPT(`"I'll come with you to Vigo. To the forge."`, [
        SET("q_noor_route", "vigo"), SET("q_noor_meet", (s) => MEET_OF("vigo", s.day, s.minutes)),
        NO((s) => `"Yes." It comes out faster than she meant it to. "Yes. ${CAP(WHEN2(s, MEET(s)))}, at the smithy. Ten o'clock; he does not open on Sundays. He will be working, and he will not want to stop, and I shall not ask him to."`) ]),
      OPT(`"Take it to Ansel first. He asked for it."`, [
        SET("q_noor_route", "ansel"), SET("q_noor_meet", (s) => MEET_OF("ansel", s.day, s.minutes)),
        NO(`"He did ask." She weighs it. "Then he hears it first, and we take it down the hill to Mr. Stahl after, the same day. The mill, then."`) ]),
      OPT(`"It's your ruling. You should do it yourself."`, [
        SET("q_noor_route", "alone"), SET("q_noor_meet", (s) => MEET_OF("alone", s.day, s.minutes)),
        NO(`"Yes." A pause, very slightly too long. "That is what I would have said."`),
        NO((s) => `"I shall go ${WHEN2(s, MEET(s))}. Thank you, Rowan." She puts the sheets in the rulebook, between two pages that she does not need to look for.`) ])
    ] },
    NO((s) => DOW(MEET(s)) === SUN ? `"${CAP(WHEN2(s, MEET(s)))}, then. On Sundays he sits outside the mill door from ten until four. Eleven o'clock."` : `"${CAP(WHEN2(s, MEET(s)))}, then. The mill, ten o'clock."`, { when: (s) => ROUTE(s) === "ansel" }),
    QUEST.stage(ID, 4),
    LEARN("noor_x_q_kind"),
    { talk: true, time: 5 }
  ]
});

// ═══════════════ Übergabe ═══════════════
const DELIVER_VIGO = [
  { show: "noor" }, { show: "vigo", for: 16 },                     // sonntags steht Vigo nicht auf der Karte: Porträt bis zu seinem Abgang
  N((s) => !V(s, "q_noor_from_mill") ? "The smithy door stands open on heat and noise. Vigo is at the anvil, drawing out a bar of iron, every blow in the same place."
    : DOW(s.day) === SUN ? "Down the hill and into the Old Lanes. The smithy door stands half open, Sunday or not, and Vigo is at the anvil, working on something nobody has ordered."
    : "Down the hill and into the Old Lanes. The smithy door stands open on heat and noise, and Vigo is at the anvil, every blow in the same place."),
  NO(`"Mr. Stahl. I have reviewed the island final. I was asked to."`),
  VG(`"Hm." He doesn't stop. "By who."`),
  NO((s) => V(s, "q_noor_req") === "merrick" ? `"By Mr. Sloane, and then by Mr. Pruitt."` : `"By Mr. Pruitt."`),
  N("The hammer stops halfway through a blow. For a moment the only sound is the forge breathing."),
  N("Noor holds out the two folded sheets. Vigo wipes his hands on the apron, twice, takes his spectacles out of his top pocket and reads the whole thing, slowly, with his lips moving very slightly at the card names. Then he lays it on the anvil and puts the tongs on top of it, so it won't blow away."),
  N("He looks up once, over her shoulder, at you. You shake your head: not from me. He nods, very slightly.", { when: AND(KN("vigo_secret"), F("met_vigo")) }),
  VG(`"I know." He says it to the anvil. "I've known for twelve years."`),
  NO(`"Then you have known longer than anyone."`),
  N("Vigo looks at her for a long time, the way he looks at iron to see whether it is ready."),
  NO(`"To be precise —" She stops, and goes on anyway, because it needs saying. "He was right, and not for the reason he gave. And you were right, Mr. Stahl, about everything except the one thing that mattered."`),
  VG(`"Hm." Something that is very nearly a laugh, and isn't. "Page forty. 'An effect that counts cards counts them when it happens.' I read it three days after. I did not go up the hill."`),
  N("His right hand, resting on the anvil, is shaking a little. He looks at it until it stops."),
  VG(`"Sunday. Maeve's." He takes the tongs off the paper and hands it back to Noor. "If he comes down, I sit with him. If he does not come down, I go up."`),
  { when: (s) => !(s.flags || {}).mill_fixed && !HAS(BEARING)(s), text: "His eyes go to the shelf, where something the size of a dinner plate sits wrapped in oiled cloth, and stay there a moment." },
  { when: (s) => !(s.flags || {}).mill_fixed && HAS(BEARING)(s), text: "His eyes go to the empty place on the shelf where the bearing sat, and then to your bag, and stay there a moment." },
  LEARN("vigo_x_q_known", "vigo_secret"),
  NOTE("vigo", "Read Noor's ruling on the island final at the anvil: \"I know. I've known for twelve years.\" Sunday, at Maeve's, he will sit with Ansel."),
  { exit: "vigo" }
];
scene("q_noor_deliver", {
  steps: [
    { when: (s) => ROUTE(s) === "ansel", jump: "ansel" },
    ...DELIVER_VIGO,
    N("Outside, in the lane, Noor walks three steps further than she needs to before she stops."),
    NO(`"Thank you for coming." She says it to the street. "I would have done it alone. I would have done it correctly. I did not want to."`),
    AFF(ID, 3, "Went with me to the smithy"),
    AFF("vigo", 2, "Brought the ruling to the forge"),
    TELL(ID, "rowan_x_q_came_along"),
    { jump: "done" },
    { label: "ansel" },
    { show: "ansel" }, { show: "noor" },
    N((s) => DOW(s.day) === SUN ? "Ansel is on his bench by the mill door with his cap over his eyes, not asleep." : "Inside the mill the stones are still and the dust hangs in the light from the door. Ansel is oiling a gear."),
    NO(`"Mr. Pruitt. You asked. I have reviewed it."`),
    N("She reads it to him, the whole thing, in the same voice. Ansel listens with his head on one side, as if it were weather."),
    N("When she is done he doesn't say anything. He goes into the cottage, and comes back with an envelope gone soft and yellow with handling, and sits down with it on his knee."),
    AN(`"Twelve years I couldn't open this, because I'd be alone with what it said." He turns it over once. "Now I've a second opinion in my hand. Two can't both be wrong the same way."`),
    N("He opens it with his thumb. The paper inside is typed, a single page. He reads it, and then he reads it again, and then he hands it to Noor."),
    N("THE RULES COMMITTEE · RE: YOUR LETTER OF THE 14TH · The discard was not owed: the opponent held one card when the effect applied. The card is returned. The Committee notes that the King's effect applies to every Spell he casts, including one that counts as an additional Action."),
    NO((s) => { const n = Math.max(2, (READY(s) || s.day) - (V(s, "q_noor_d0") || s.day)); return `"The same." She sounds almost disappointed in it. "The same as mine. They took a month. I took ${WORD(n)} days."`; }),
    N("And Ansel laughs. It comes out of him rusty and surprised, like a sail catching for the first time in a season, and he has to put a hand on the doorframe."),
    AN(`"Right and wrong at once." He wipes his eyes with a floury thumb. "That's judging."`),
    AN(`"Go on down to him. Go on. I've had my turn."`),
    { flag: "q_noor_letter_open" }, LEARN("ansel_x_q_letter_open", "ansel_secret"),
    AFF("ansel", 3, "Brought the ruling up the hill first"),
    NOTE("ansel", "Opened the committee's letter after twelve years, with Noor's ruling in his other hand. The same finding. He laughed: \"Right and wrong at once. That's judging.\""),
    { exit: "ansel" },
    SET("q_noor_from_mill", 1),
    N("Noor folds the ruling along its old crease and sets off down the hill without being asked, and you go with her."),
    { goto: TAV, travel: 25 },
    ...DELIVER_VIGO,
    AFF(ID, 2, "Took it to the man who asked, then down the hill"),
    AFF("vigo", 1, "Brought the ruling down the hill"),
    TELL(ID, "rowan_x_q_came_along"),
    { label: "done" },
    SET("q_noor_delivered", (s) => s.day), SET("q_noor_end_day", (s) => END_OF(s.day)), QUEST.stage(ID, 5),
    NO((s) => END_DAY(s) ? `"${CAP(WHEN2(s, END_DAY(s)))}, then. The Ash and Ante, from seven. I should like you to be there, Rowan. I should like a witness."` : `"I should like you to have been there for the rest of it. It will happen without us; things do."`),
    NOTE(ID, "Read her ruling to Vigo herself, with you beside her."),
    { time: 30 }
  ]
});

// ═══════════════ Ende (Ash and Ante, der nächste Sonntag) ═══════════════
const END_DUE = (s) => AT_STAGE(5)(s) && END_DAY(s) === s.day && END_EVE(s) && NF("q_noor_ended")(s);
const MILL_OPEN = (s) => !(s.flags || {}).mill_fixed;
scene("q_noor_end", {
  background: "bar", endAt: "@stay",
  steps: [
    { show: "vigo" }, { show: "ansel" },
    N("Swap Night, and the Ash and Ante is as loud as ever, and then it isn't, in stages, starting at the corner table."),
    N("Vigo Stahl and Ansel Pruitt are sitting at the same end of the regulars' table, for the first time in twelve years. Not talking, particularly. Ansel has a mug of hot apple he isn't drinking. Vigo has his stew."),
    N("Between them there is exactly one card game, and they are both losing it, slowly, and neither of them seems to mind."),
    { when: (s) => MILL_OPEN(s) && HAS(BEARING)(s), jump: "bag" },
    { when: MILL_OPEN, jump: "carry" },
    VG(`"Tomorrow I go up the hill." He says it to his stew. "Nothing to carry. Harder."`),
    AN(`"Fig rolls at four. Not before."`),
    { jump: "story" },
    { label: "bag" },
    VG(`"Hm." He looks at you, and at your bag. "You have my bearing in there."`),
    N("You do. He holds out his hand for it, and you give it to him, and he sets it at his feet in its oiled cloth like a dog he has brought along."),
    { item: BEARING, n: -1 },
    { jump: "carry2" },
    { label: "carry" },
    N("At Vigo's feet, wrapped in oiled cloth, sits a bronze ring the size of a dinner plate."),
    { label: "carry2" },
    VG(`"Tomorrow. Seven o'clock. I carry it up myself." He looks at Ansel. "Nobody young with legs."`),
    AN(`"Mind the sails." Ansel doesn't look up from his cards. "They don't mind you."`),
    { flag: "q_noor_carry" },
    { label: "story" },
    { when: (s) => ROUTE(s) !== "ansel", text: "Ansel takes a soft yellow envelope out of his coat, open now, and lays it on the table in front of Vigo without a word. Vigo reads it with his spectacles on, and nods once, and gives it back." },
    AN(`"Your young judge came up the hill and read hers to me. I opened mine with it in my other hand." He tucks the envelope away. "Right and wrong at once. That's judging."`, { when: (s) => ROUTE(s) !== "ansel" }),
    { show: "merrick" },
    N("Merrick's hands have been lying flat on the table all this time, like two people waiting for a bus. Now he stands up with his mug."),
    MK(`"My friends! The island final! Twelve years ago, at this very table!" The room groans. "Two cards in my hand, the Ankh and a Beer. Toras swings, my friend, and takes the Beer. Then the King, and the big man says 'Discard' —"`),
    N("He stops, and looks across the room at the bench by the window."),
    MK(`"— and I had one card. So I owed nothing. Yes?"`),
    { show: "noor" },
    NO(`"Yes."`),
    MK(`"YES!" He sits down, enormously pleased. "First time I've told it right. Felt strange. Didn't care for it."`),
    { show: "maeve" },
    N("Maeve comes round the end of the bar with a stepladder and a hook. Iron, with a twist in it, and on the end of the twist a tiny flat blade like the head of a gavel. She taps the chalk twice against the ladder, and the room goes quiet the rest of the way."),
    MV(`"One hook. One person. Five nights at the table, or one ruling." She screws it into the beam herself, at the end of the row, by the window. "House rule. I wrote it this afternoon. Read the slate."`),
    N("On the slate, under SUNDAY, in fresh chalk: OR ONE RULING."),
    MV(`"Vigo made it. Don't thank him; he'll get ideas."`),
    VG(`"Hm. I make a thing once."`),
    N("Noor looks at the hook for a long moment. Then she takes her teacup, not the pot, and hangs the cup on it by its handle, exactly level, and the corner table starts a slow clap, mostly to annoy Maeve."),
    { when: (s) => ROUTE(s) === "alone", jump: "alone" },
    { label: "give" },
    N("Later, when the room has forgotten about it, Noor slides two sheets across the table to you: a fair copy of the ruling, in the neatest hand on the island. At the bottom, under her signature, there is one more word, Witness, and a ruled line with nothing on it."),
    N("She turns her pen round and offers it to you, cap off. You sign. She checks it the way she checks a deck list, and blots it."),
    NO(`"Yours. A ruling with nobody to see it read is only an opinion." She holds out her other hand, palm up. "And my notes, please. A file goes back to the person who opened it."`),
    { item: KEEP }, { item: CASE, n: -1 },
    TELL(ID, "rowan_x_q_witness"), LEARN("rowan_x_q_witness", "noor_x_q_hook"),
    { flag: "q_noor_ended" }, { flag: "q_noor_letter_open" }, SET("q_noor_sit", (s) => s.day),
    NOTE(ID, "Has her own hook at the Ash and Ante now, for her teacup: one ruling instead of five nights. Gave you a fair copy of the ruling, with you as witness."),
    NOTE("merrick", "Told the island final right, for the first time, and looked at Noor to check."),
    NOTE("maeve", "Hung a hook for Noor: five nights at the table, or one ruling. House rule."),
    AFF("maeve", 1, "Was there when the hook went up"),
    QUEST.finish(ID),
    { time: 30 },
    { end: true },
    { label: "alone" },
    N("Noor sits back down by the window. She is very still, even for Noor. When the noise has come back up around her, she says it to you, not loudly."),
    NO(`"You let me be correct on my own." She turns the cup on the hook a quarter turn, though there is nothing to straighten. "I am good at that. I did not want to be."`),
    LEARN("noor_x_q_alone"),
    { jump: "give" }
  ]
});
// verpasst (oder kein Sonntag mehr): sie gibt die Abschrift auf Nachfrage
scene("q_noor_after", {
  steps: [
    { show: "noor" },
    ME(`"The ruling. I wasn't there for the end of it."`),
    NO(`"You were not." A finding, not a complaint. "Mr. Stahl and Mr. Pruitt sat at the same end of the table. Mr. Sloane told it right, once, and looked at me to check. Ms. Tolland hung a hook for my teacup. One ruling instead of five nights."`, { when: (s) => !!END_DAY(s) }),
    NO(`"There was no Sunday left for it. The term saw to that." A finding, not a complaint. "Mr. Stahl went up the hill on a weekday, on his own. Ms. Tolland has hung a hook for my teacup, I am told. One ruling instead of five nights."`, { when: (s) => !END_DAY(s) }),
    { when: (s) => !!(s.flags || {}).q_noor_carry, text: "\"Mr. Stahl carried the bearing up to the mill himself the next morning. I am told it turns.\"" },
    N("She takes two folded sheets out of her rulebook: a fair copy of the ruling, and at the bottom, under her signature, the word Witness and a ruled line with nothing on it."),
    NO(`"I ruled that line before I knew you would not be there. I have decided that it still applies. You saw the cards played."`),
    N("She holds out her pen, cap off, until you've signed."),
    NO(`"And my notes, please. A file goes back to the person who opened it."`, { when: HAS(CASE) }),
    { item: KEEP }, { when: HAS(CASE), item: CASE, n: -1 },
    TELL(ID, "rowan_x_q_witness"), LEARN("rowan_x_q_witness", "noor_x_q_hook"),
    { flag: "q_noor_after_done" },
    { talk: true, time: 3 }
  ]
});

// ═══════════════ Stimmung ═══════════════
// Allein (gewählt oder versetzt): beim ersten Ansprechen sagt sie, dass es gelesen ist und wann Vigo und Ansel in der Kneipe sitzen
// (sonst erführe Rowan vom Ende nur aus dem Kalender); danach wechselnde stille Zeilen (Spieltest 15.12.2026).
const EVE_OF = (s, d) => d === s.day ? "this evening" : d === s.day + 1 ? "tomorrow evening" : WHEN2(s, d) + " evening";
scene("q_noor_quiet_mood", {
  steps: [
    { show: "noor" },
    { when: (s) => !V(s, "q_noor_told_end"), jump: "tell" },
    N((s) => ["Noor looks up when you come over, says your name, and looks down again. She has been on the same page for some time.",
      "Noor nods to you. She is underlining something in pencil, very straight, and then rubbing it out again.",
      "Noor says \"Rowan,\" and nods, and goes back to her book a moment sooner than usual. The pencil is not moving."][s.day % 3]),
    { talk: true, time: 1 },
    { end: true },
    { label: "tell" },
    N("Noor says \"Rowan,\" and nods, and goes back to her book a moment sooner than usual. The pencil is not moving."),
    NO((s) => `"You did not come on ${DAYNAME(MEET(s))}. I went in alone. It was correct; I made sure of that."`, { when: F("q_noor_stood_up") }),
    NO((s) => `"I have read it to both of them. Mr. Stahl says that he will sit with Mr. Pruitt at the Ash and Ante, ${EVE_OF(s, END_DAY(s))}. I shall be by the window. You need not come."`),
    SET("q_noor_told_end", 1),
    { talk: true, time: 1 }
  ]
});
STORY.talkMood = STORY.talkMood || [];
STORY.talkMood.push(
  { id: ID, when: (s) => !!s && Q.ready(s, ID) && NF("q_noor_hint")(s) && s.day >= 13 && s.day <= 49 && UP(ID)(s), scene: "q_noor_hint" },
  { id: ID, when: (s) => AT_STAGE(5)(s) && ROUTE(s) === "alone" && (s.day < END_DAY(s) || (s.day === END_DAY(s) && s.minutes < MIN(19))), scene: "q_noor_quiet_mood" }
);

// ═══════════════ Kalender ═══════════════
(window.ppDatesExtra = window.ppDatesExtra || []).push(
  { day: (s) => AT_STAGE(4)(s) && ROUTE(s) !== "alone" && MEET(s) ? MEET(s) : null,
    at: (s) => ROUTE(s) === "ansel" && DOW(MEET(s)) === SUN ? "11:00" : "10:00", short: "Noor: the ruling",
    title: (s) => ROUTE(s) === "ansel" ? "Noor reads her ruling to Ansel at the mill, then to Vigo" : "Noor reads her ruling to Vigo at the smithy",
    place: (s) => ROUTE(s) === "ansel" ? MILL : TAV, known: (s) => AT_STAGE(4)(s) && ROUTE(s) !== "alone" },
  { day: (s) => AT_STAGE(5)(s) && END_DAY(s) ? END_DAY(s) : null, at: "19:00", short: "Ash and Ante: Noor",
    title: (s) => ROUTE(s) === "alone" ? "Swap Night at the Ash and Ante. Vigo and Ansel at one table; Noor by the window" : "Swap Night at the Ash and Ante. Noor asked you to be there",
    place: TAV, known: (s) => AT_STAGE(5)(s) && !!END_DAY(s) && (ROUTE(s) !== "alone" || !!V(s, "q_noor_told_end")) }
);

// ═══════════════ Gesprächsoptionen (99-talk-route.js, STORY.talkExtra) ═══════════════
STORY.talkExtra = STORY.talkExtra || [];
const OPTS = {};
const GATHER = AT_STAGE(1, 2);
const HERE = (id) => (s) => { try { const P = STORY.talkHelp && STORY.talkHelp.place; return P ? P(id, s) : null; } catch (e) { return null; } };
const AT_SMITHY = () => { try { return typeof CMAP !== "undefined" && !!CMAP && !!CMAP.A && CMAP.A.id === "old_lanes__16"; } catch (e) { return false; } };
const VIGO_OK = (s) => GATHER(s) && !RU.has(s, "vigo") && V(s, "q_noor_vigo_no") !== s.day;
const MADE = (s) => Object.keys(s.flags || {}).some(k => /^cr_got_/.test(k));
const BEARING_KNOWN = (s) => !!(s.flags || {}).mill_fixed || !!(s.flags || {}).mill_heard_vigo || HAS(BEARING)(s);
OPTS.ansel = [
  { text: "\"Somebody wants to review the island final.\"", when: (s) => GATHER(s) && NF("q_noor_ansel")(s), steps: [{ scene: "q_noor_ansel" }] }
];
OPTS.merrick = [
  { text: "\"Tell me about the final again, Merrick.\"", when: (s) => GATHER(s) && !!RU.nextMerrick(s) && V(s, "q_noor_mk_day") !== s.day, steps: [{ scene: "q_noor_merrick" }] }
];
OPTS.maeve = [
  { text: "\"The night of the final: who moved first?\"", when: (s) => GATHER(s) && !RU.has(s, "maeve"), steps: [{ scene: "q_noor_maeve" }] },
  { text: "\"Could I see the photograph behind the bar?\"", when: (s) => GATHER(s) && !RU.has(s, "photo") && INSIDE(), steps: [{ scene: "q_noor_photo" }] }
];
OPTS.vigo = [
  { text: "\"Noor Al-Sayed is reviewing the final, by the rulebook.\"", when: VIGO_OK, steps: [{ scene: "q_noor_vigo_no" }] },
  { text: "\"Show me how you put the twist in a hook.\"", when: (s) => VIGO_OK(s) && AT_SMITHY(), steps: [{ scene: "q_noor_vigo_hook" }] },
  { text: "\"Which hook on the wall was the first one you made?\"", when: (s) => VIGO_OK(s) && INSIDE(), steps: [{ scene: "q_noor_vigo_wall" }] },
  { text: "\"About the bearing for the windmill.\"", when: (s) => VIGO_OK(s) && BEARING_KNOWN(s), steps: [{ scene: "q_noor_vigo_bearing" }] }
];
const MISSING = (s) => {
  if (!RU.has(s, "ansel")) return V(s, "q_noor_req") === "merrick"
    ? `"Mr. Sloane has asked. I still need Mr. Pruitt's reasons, in his own words. The mill, in Mulligan Fields; on Sundays he sits outside the door."`
    : `"Nobody has asked me. If Mr. Pruitt asks, I shall take it. He is at the mill most days; on Sundays he sits outside the door."`;
  const miss = [];
  if (!RU.has(s, "vigo")) miss.push("Mr. Stahl, who will not talk about the rulebook and might talk about something else");
  if (!RU.has(s, "maeve")) miss.push("Ms. Tolland, who was behind the bar");
  if (!RU.has(s, "photo")) miss.push("the photograph");
  if (RU.count(s) >= 2) return `"We have enough to play the turn through. A weekend evening, the corner table at the Ash and Ante, from seven. I shall be there until half past nine."${miss.length ? " A pause. \"More would be better. " + miss[0].charAt(0).toUpperCase() + miss[0].slice(1) + ".\"" : ""}`;
  return `"Mr. Pruitt's reasons, yes. Now the others. ${miss.length ? miss.slice(0, 2).map(x => x.charAt(0).toUpperCase() + x.slice(1)).join(". ") + "." : ""} And Mr. Sloane, if you can bear it; I should like to hear what he says when he is not performing."`;
};
OPTS.noor = [
  { text: "\"About the island final…\"", when: (s) => GATHER(s) && UP(ID)(s),
    steps: [ME("\"About the island final…\""), NO((s) => MISSING(s)),
      NO(`"Your notes are in your Pockets. I should like them back at the end."`, { when: (s) => RU.keys(s).length <= 1 }),
      { talk: true, time: 1 }] },
  { text: "\"How's the ruling coming?\"", when: (s) => AT_STAGE(3)(s) && s.day < READY(s),
    steps: [ME("\"How's the ruling coming?\""), NO((s) => `"Slowly, and correctly. ${CAP(WHEN(s, READY(s)))}."`), { talk: true, time: 1 }] },
  { text: "\"Is the ruling written?\"", when: (s) => AT_STAGE(3)(s) && s.day >= READY(s) && UP(ID)(s), steps: [ME("\"Is the ruling written?\""), { scene: "q_noor_choice" }] },
  { text: "\"About reading the ruling…\"", when: (s) => AT_STAGE(4)(s) && ROUTE(s) !== "alone",
    steps: [ME("\"About reading the ruling…\""), NO((s) => ROUTE(s) === "ansel" ? `"${CAP(WHEN2(s, MEET(s)))}, the mill, ${DOW(MEET(s)) === SUN ? "eleven" : "ten"} o'clock. Then down the hill."` : `"${CAP(WHEN2(s, MEET(s)))}, the smithy, ten o'clock. I shall be early. You need not be."`), { talk: true, time: 1 }] },
  { text: "\"About the ruling, and Sunday…\"", when: (s) => !RUN(s) && Q.done(s, ID) && NF("q_noor_ended")(s) && NF("q_noor_after_done")(s), steps: [{ scene: "q_noor_after" }] }
];
STORY.talkExtra.push((id) => OPTS[id] || null);

// ═══════════════ Ereignisse (falls Rowan in der Kneipe schon mit jemand anderem gesprochen hat) ═══════════════
W.events.push(
  { id: "ev_q_noor_start", scene: "q_noor_start", from: "19:00", to: "21:30",
    when: (s) => START_OK(s) && Q.ready(s, ID) && s.location === TAV && INSIDE() },
  { id: "ev_q_noor_end", scene: "q_noor_end", from: "19:00", to: "22:00",
    when: (s) => END_DUE(s) && s.location === TAV && INSIDE() }
);

// ═══════════════ Bühnenplätze (STORY.stageAt) ═══════════════
// Plätze in der Ash and Ante (old_lanes__15): Noor am Fenster (2/6), Ansel am Ende des Stammtischs (10/11, neben Vigo auf 11/10); Schmiede (old_lanes__16)
// Noor an der Tür (7/7), Vigo am Amboss (9/6); Mühle innen (fields__0) Noor neben Ansel (8/6), sonntags an der Mühlentür (fields 53/21).
const MEET_NOW = (s) => AT_STAGE(4)(s) && ROUTE(s) !== "alone" && MEET(s) === s.day && UP(ID)(s);
STORY.stageAt = STORY.stageAt || [];
STORY.stageAt.push(
  { id: ID, lid: TAV, spot: ["old_lanes__15", 2, 6], tag: "q_noor_start", own: true, scene: "q_noor_start",
    when: (s) => { try { return !!s && START_OK(s) && EVE(s) && Q.ready(s, ID); } catch (e) { return false; } } },
  { id: ID, lid: TAV, spot: ["old_lanes__15", 2, 6], tag: "q_noor_table", own: true, scene: "q_noor_table",
    when: (s) => { try { return !!s && TABLE_DUE(s); } catch (e) { return false; } } },
  { id: ID, lid: TAV, spot: ["old_lanes__16", 7, 7], tag: "q_noor_meet_vigo", own: true, scene: "q_noor_deliver",
    when: (s) => { try { return !!s && MEET_NOW(s) && ROUTE(s) === "vigo" && s.minutes >= MIN(9, 30) && s.minutes < MIN(17, 30); } catch (e) { return false; } } },
  { id: ID, lid: MILL, spot: ["fields__0", 8, 6], tag: "q_noor_meet_mill", own: true, scene: "q_noor_deliver",
    when: (s) => { try { return !!s && MEET_NOW(s) && ROUTE(s) === "ansel" && DOW(s.day) === SAT && s.minutes >= MIN(9, 30) && s.minutes < MIN(17, 30); } catch (e) { return false; } } },
  { id: ID, lid: MILL, spot: ["fields", 53, 21], tag: "q_noor_meet_door", own: true, scene: "q_noor_deliver",
    when: (s) => { try { return !!s && MEET_NOW(s) && ROUTE(s) === "ansel" && DOW(s.day) === SUN && s.minutes >= MIN(10, 30) && s.minutes < MIN(16); } catch (e) { return false; } } },
  { id: ID, lid: TAV, spot: ["old_lanes__15", 2, 6], tag: "q_noor_end", own: true, scene: "q_noor_end",
    when: (s) => { try { return !!s && END_DUE(s); } catch (e) { return false; } } },
  // Noor bleibt am Abend einer Kneipenszene (Start, Tisch, Ende) bis halb zehn am Fenster sitzen (gewöhnliches Gespräch)
  { id: ID, lid: TAV, spot: ["old_lanes__15", 2, 6], tag: "q_noor_sit",
    when: (s) => { try { return !!s && V(s, "q_noor_sit") === s.day && s.minutes < (END_DAY(s) === s.day ? MIN(22, 30) : MIN(21, 30)); } catch (e) { return false; } } },
  // Ansel am Abend des Endes am Stammtisch, neben Vigo (11/10) vor dem runden Tisch; 8/10 ist der Tisch selbst, 8–9/11 verdecken die Hocker
  { id: "ansel", lid: TAV, spot: ["old_lanes__15", 10, 11], tag: "q_noor_end_ansel",
    when: (s) => { try { return !!s && AT_STAGE(5)(s) && END_DAY(s) === s.day && s.minutes >= MIN(18, 45) && s.minutes < MIN(22); } catch (e) { return false; } } },
  // Vigo nach dem Witz am Startabend: nicht mehr am Stammtisch, sondern in der Schmiede (sonntags zu; er ist nur „anderswo“)
  { id: "vigo", lid: TAV, spot: ["old_lanes__16", 9, 6], tag: "q_noor_vigo_gone",
    when: (s) => { try { return !!s && V(s, "q_noor_left") === s.day && s.minutes < MIN(22); } catch (e) { return false; } } }
);

// ═══════════════ Morgens: Verfall, Termine, Ende (STORY.earlyWake; liefert nie eine Weckzeit) ═══════════════
const LAPSE = 21;
const ALONE = (s, day) => { const v = s.vars; v.q_noor_route = "alone"; v.q_noor_meet = day; if (!v.q_noor_ready) v.q_noor_ready = day; s.quest.stage[ID] = 4; };
STORY.earlyWake = STORY.earlyWake || [];
STORY.earlyWake.unshift((s) => {
  try {
    if (!RUN(s)) return null;
    const v = s.vars = s.vars || {}, f = s.flags = s.flags || {}, st = STG(s);
    // Vigo trägt das Lager am Morgen nach dem Ende hinauf (unabhängig davon, ob die Quest schon fertig ist: siehe unten)
    // Stufe 5: das Ende verpasst (oder keiner mehr möglich) → still fertig
    if (st === 5) {
      const e = END_DAY(s);
      if (!e || s.day > e) { f.q_noor_missed_end = true; f.q_noor_letter_open = true; if (MILL_OPEN(s)) { f.q_noor_carry = true; CARRY(s); } QUEST.finish(ID).run(s); }
      return null;
    }
    // Stufe 4: Termin verpasst oder allein → Noor geht allein (am Termin); am Morgen danach gilt es als übergeben
    if (st === 4) {
      const m = MEET(s);
      if (m && s.day > m) {
        if (ROUTE(s) !== "alone") { f.q_noor_stood_up = true; v.q_noor_route = "alone"; v["aff_" + ID] = (v["aff_" + ID] || 0) - 1; }
        v.q_noor_delivered = m; v.q_noor_end_day = END_OF(m); s.quest.stage[ID] = 5;
        if (!v.q_noor_end_day) { f.q_noor_missed_end = true; f.q_noor_letter_open = true; if (MILL_OPEN(s)) { f.q_noor_carry = true; CARRY(s); } QUEST.finish(ID).run(s); }
      }
      return null;
    }
    // Stufe 3: zehn Tage nach dem Fertig-Tag nicht abgeholt → allein
    if (st === 3) { if (READY(s) && s.day - READY(s) >= 10) ALONE(s, MEET_OF("alone", s.day, 0)); return null; }
    // Stufe 1/2: Verfall nach LAPSE Tagen ohne Fortschritt
    const sig = [st, RU.keys(s).join(","), v.q_noor_req || "-"].join(":");
    if (v.q_noor_sig !== sig) { v.q_noor_sig = sig; v.q_noor_sigday = s.day; return null; }
    if (s.day - (v.q_noor_sigday || s.day) < LAPSE) return null;
    if (st === 1 && v.q_noor_req !== "merrick") { f.q_noor_lapsed = true; if (HAS(CASE)(s)) s.items[CASE] = 0; QUEST.fail(ID).run(s); return null; }
    f.q_noor_self = true; f.q_noor_table_done = true; ALONE(s, MEET_OF("alone", s.day, 0));
  } catch (e) {}
  return null;
});
// Der Morgen nach dem Ende: Vigo trägt das Lager hinauf (mill_fixed; der Job mill_part entfällt, ein Lager in der Tasche ist schon bei ihm)
function CARRY(s) {
  const f = s.flags = s.flags || {};
  if (f.mill_fixed) return;
  f.mill_fixed = true; f.q_noor_vigo_carried = true;
  try { if (STORY.jobs && STORY.jobs.drop) STORY.jobs.drop(s, "mill_part"); } catch (e) {}
  if ((s.items || {})[BEARING]) s.items[BEARING] = 0;
}
STORY.earlyWake.unshift((s) => {
  try {
    const f = s.flags || {}, v = s.vars || {};
    if (!f.q_noor_carry || f.mill_fixed) return null;
    const e = v.q_noor_end_day || v.q_noor_delivered || 0;
    if (e && s.day <= e) return null;
    CARRY(s);
  } catch (e) {}
  return null;
});

// ═══════════════ In der Bibliothek: die Courier-Bände (nur in der Quest) ═══════════════
if (typeof window !== "undefined") {
  (window.ppSpotProviders = window.ppSpotProviders || []).push(() => {
    const s = (typeof S !== "undefined") ? S : null; if (!s) return [];
    if (!GATHER(s) || RU.has(s, "courier") || s.minutes < MIN(8) || s.minutes >= MIN(22)) return [];
    return [{ id: "library:q_noor_courier", label: "The Courier, twelve years back", map: "campus_core__0", tx: 3, ty: 12, lid: "library",
      action: { id: "q_noor_courier", scene: "q_noor_courier" } }];
  });
}

// ═══════════════ Das Foto vom Finaltisch (Ash and Ante, an der Wand hinter dem Tresen; rückwirkend immer da) ═══════════════
// Wandobjekt (Raum: nur Tagesfassung, engine.js lookOf): Leinwand 14 × (11 + lift), Bild oben, darunter durchsichtig, damit der Fußpunkt
// hinter dem Tresen liegt (Tiefe wie das Flaschenregal i_barshelf). Klickstelle „The photograph behind the bar“.
const hasDOM = typeof document !== "undefined" && typeof window !== "undefined";
scene("q_noor_photo_look", {
  background: "bar", endAt: "@stay",
  steps: [
    N("On the wall behind the bar, in a dark wooden frame, a photograph: the corner table under hard lamps, two men across it, and a third standing beside them with his hand on his chin and his eyes shut. Somewhere in the middle of it, a fleck of red."),
    { when: (s) => !GATHER(s) || RU.has(s, "photo"), text: "The glass has been wiped so often that the corners have gone cloudy and the middle is perfectly clear." },
    { when: (s) => GATHER(s) && !RU.has(s, "photo") && MAEVE_IN(s), choice: [
      OPT("Ask Maeve to take it down.", [{ scene: "q_noor_photo" }]),
      OPT("Leave it on the wall.", [{ think: "Not yet." }])
    ] },
    { talk: true, time: 1 }
  ]
});
const MAEVE_IN = (s) => { try { const M = STORY.markt; return M && M.present ? !!M.present("maeve", s, "old_lanes__15") : true; } catch (e) { return false; } };
if (hasDOM) {
  const PHOTO = { map: "old_lanes__15", px: 251, foot: 31, lift: 0, tx: 15, ty: 2 };   // Stelle eine Zeile unter dem Bild: von 15/3 hinter dem Tresen aus nutzbar
  const PW = 14, PH = 11;
  const PC = { z: "#3a2412", w: "#6e4421", m: "#ebdcc1", k: "#12101f", g: "#535353", s: "#59606e", l: "#fad54a", L: "#fff196", f: "#29663f", F: "#167927", r: "#ef2929", n: "#7f7f7f", a: "#a8a8a8" };
  const ROWS = [
    "......nn......",
    "zzzzzzzzzzzzzz",
    "zwwwwwwwwwwwwz",
    "zwmmmmmmmmmmwz",
    "zwmgggLlLgggmz",
    "zwmgsgLLLsasmz",
    "zwmsssggksasmz",
    "zwmgfFFfFfasmz",
    "zwmkfrfffFkgmz",
    "zwwwwwwwwwwwwz",
    "zzzzzzzzzzzzzz"];
  const paint = (c) => { const g = c.getContext("2d"); g.clearRect(0, 0, c.width, c.height);
    ROWS.forEach((row, y) => { for (let x = 0; x < row.length; x++) { const k = row[x]; if (k === "." || !PC[k]) continue; g.fillStyle = PC[k]; g.fillRect(x, y, 1, 1); } }); };
  (window.ppWorldPatches = window.ppWorldPatches || []).push((D) => {
    if (!D || !D.maps || !D.names || !D.ometa || D.__noorPhoto) return D;
    const M = D.maps[PHOTO.map]; if (!M || !Array.isArray(M.objs)) return D;
    D.__noorPhoto = true;
    const c = document.createElement("canvas"); c.width = PW; c.height = PH + PHOTO.lift; c.setAttribute("data-pp-px", "aus"); paint(c);
    const i = D.names.length; D.names.push("ash_ante_final_photo"); D.ometa.push([0, 0, PW, PH + PHOTO.lift, 0, 0, 0, 0, PW >> 1, null, null, c]);
    M.objs.push([i, PHOTO.px, PHOTO.foot]);
    return D;
  });
  (window.ppSpotProviders = window.ppSpotProviders || []).push(() => {
    const s = (typeof S !== "undefined") ? S : null; if (!s) return [];
    return [{ id: "ash_ante:final_photo", label: "The photograph behind the bar", map: PHOTO.map, tx: PHOTO.tx, ty: PHOTO.ty, lid: TAV,
      action: { id: "q_noor_photo_look", scene: "q_noor_photo_look" } }];
  });
}
})(defineWorld, defineScene);
</script>
