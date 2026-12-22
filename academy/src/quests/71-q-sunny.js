<script>/* 71-q-sunny.js */
// ═══════════════════════════════════════════════════════════════════════════════════════════════════
// FIGUREN-QUEST: SUNNY — „Forty Seconds“ (QUESTS.md › Sunny; Rahmen 70-quests.js; Tafel: 71-q-sunny-board.js, STORY.crossing)
// Bauweise wie 71-q-nathan.js / 71-q-mikoto.js: Szenen q_sunny_…, Flags/Vars q_sunny_…, nur die Schnittstellen STORY.quest / QUEST.* /
// STORY.crossing / STORY.weather / STORY.romance. KEIN Questlog, keine Toasts: Termine nur im Kalender (window.ppDatesExtra), sonst
// erinnert Sunny im Gespräch (STORY.talkExtra).
//
// VORAUSSETZUNG (Bibel sunny_e2): Rat angenommen (sunny_advice_taken, 42c-sunny-route.js) UND bei Baylees Schwimmstunde geholfen:
//   q_sunny_lesson_done (Szene q_sunny_lesson unten: Option „Can I help with Baylee's lesson?“ bei Sunny ab Tag 9, Stunde dienstags und
//   donnerstags um vier im Becken) oder auf der Sunny-Route sunny_cove erlebt (vars.sunny_step ≥ 2). Steht mit im window, damit Sunny die
//   Warteschlange der Quests nicht blockiert, solange e2 fehlt.
// ZEITFENSTER (OPEN O-150, Spielgestalter „wie empfohlen“): Spätsommer bis Herbst (Wassertemperatur). In Akt 1 Start nur Tag 9–13
//   (START_DAY): Bootsstunde am Sonntag 14, Training Mo–Fr 15–19, Rennen am Samstag 20, also vor der Nacht zu Tag 27; so sind die
//   echten Enden („Time?“, Schulter, „+ R.“) der Normalfall und nicht die Visitor-Fassung (Sunny ist ohne Route oft Wirt). Ein späterer
//   Start in Akt 1 führte das Rennen über Tag 27 (nie) auf Tag 34; darum Tag 14–27 kein Start. Ab Tag 28 bis 66 wieder Start (der Rahmen
//   sperrt Sunny als Wirt bis memories_back_sunny; dann echte Fassung). Das Rennen rutscht höchstens bis etwa Tag 80 (danach kein
//   Verschieben mehr wegen Wetter).
// FRÜH AUFSTEHEN: alles mit Sunny liegt vor ihrem Dienst am Becken (07:00, 91-ambient.js). STORY.earlyWake (45-days.js) weckt Rowan
//   an Quest-Morgen um 05:30 (330, früher geht nicht: pp_late_sleep), am Starttag um 05:45; vars.q_sunny_woke = Tag. Die Ereignisse
//   laufen nur an so geweckten Morgen. Nie an Tagen, an denen die Sunny-Route morgens fällig ist (sunny_dawn/sunny_reef, nur gelesen)
//   oder Baylee um halb fünf weckt (vars.baylee_dawn, 55d-week2-events.js), nie an Tag 12 (Nathans Morgenansage, 45-days.js DAYNOTE)
//   und Tag 27. VERPASST (Schlaf bei Freya u. ä.): Sonntag/Samstag rücken auf den nächsten freien Termin (Rennen nie Tag 27, also ab
//   Tag 20 auf Tag 34); beim zweiten verpassten Termin endet die Quest ohne Rowan (fix(): QUEST.fail, q_sunny_lapsed; Option „About the
//   crossing…“ bei Sunny), damit sie andere Quests nicht ewig sperrt (O-156).
//
// ABLAUF (Stufen über QUEST.stage, intern):
//   1  q_sunny_start (Morgen 05:45, Commons-Küche): Sunny nass beim Frühstück, Baylees Eier, „Pool.“ Rowan durchschaut es (oder Baylee:
//      „Sea.“). Sie ist die Bucht allein geschwommen, ohne Boot, gegen ihre eigene Regel: 24:20 gegen ihre umgerechnete alte Zeit 23:40.
//      „Forty seconds. That's all it is. Forty seconds.“ (der Junge bleibt Akt 2, sunny_e4). „You'll tell me the truth on the watch.
//      Everyone else rounds down.“ Termine: Bootsstunde am nächsten Sonntag (vars.q_sunny_L), Rennen am Samstag danach, L+6 (vars.q_sunny_R;
//      nie Tag 27, dann eine Woche später). Tag 20 (Cup-Finale) ist erlaubt: das Rennen ist um sieben vorbei, die Auslosung ist um neun.
//   1  q_sunny_abel (Sonntag 06:00, Hafen): Abel leiht das Beiboot der Fähre an seinem freien Tag („I'll not lend her to a man who can't
//      hold a line.“), Rowan rudert eine Linie, vier Regeln: Atemseite (rechts), nie vor ihr, die Strömung an der Landzunge (beim Ebbstrom
//      nach links hinaus, also innen zielen = rechts), Armzeichen. Verpasst Rowan den Sonntag, rücken Stunde und Rennen eine Woche weiter.
//   2  q_sunny_train (eine Woche: fünf Morgen Mo–Fr nach der Stunde bis vor dem Rennen, 05:30 am Bootshaus-Slip; O-150): je Morgen eine
//      Entscheidung. Verdeckt: vars.q_sunny_gain (Sekunden aus ehrlichem, genauem Training, höchstens 24 zählen) und vars.q_sunny_sh
//      (Schulter). „Weiter“ oder bloße Sorge beim Haken → sh +1; sagt Rowan, WAS er sieht, und holt sie raus → wütend, aber am nächsten
//      Morgen sauber (+2). Morgen 1 Stoppuhr und echte Zwischenzeit, 2 der Haken, 3 zu viel gewollt, 4 Baylee am Slip („Fast.“, beste
//      Einheit), 5 der Taper: der Haken kommt wieder (sie atmet nur noch links), danach „Can I do it?“ (immer am letzten Trainingstag
//      vor dem Rennen, LAST_SLOT, auch wenn bis dahin weniger Morgen waren; vorher höchstens vier). Noor rechnet auf Bitte die Strömung (Option bei Noor,
//      q_sunny_noor: Stillwasser 06:12, Flag q_sunny_tide) und will Zeitnehmerin sein.
//   2→3 q_sunny_race (Samstag R, 05:30): Gewitter am Vorabend (STORY.weather.plan) → Dünung, Sunny verschiebt um eine Woche (q_sunny_postponed).
//      Sonst: Noor mit der Startliste, Baylee, Saoirse auf dem Dach; Lighthouse Rock → Boje vor dem Slip. Drei Abschnitte steuern
//      (vars.q_sunny_st), bei zwei Dritteln „Time?“: Wahrheit (−10 s, q_sunny_truth) / „You're on it.“ (nur wenn sie mehr als zwei
//      Sekunden zurückliegt: Lüge, q_sunny_lied) / „Swim.“ Zeit = 1460 − gain + Schulter (sh 1: +4, 2: +10) − 8 (Noors Zeit) + Steuern − 10.
//      Enden: unter 23:40 → Noor schreibt an und zeichnet als Zeugin; darüber → Sunny schreibt selbst mit „+ INIT.“, „N seconds. Ask me
//      again in spring.“; beides mit Form (nasser Kuss auf die Wange an der Boje, auf ihrer Route ein echter; die Stoppuhr: „Keep it. You're
//      better at it than me.“) und QUEST.finish. Lüge → sie merkt es am Ziel, sagt nichts mehr dazu, −3, keine Form, sie nimmt die Uhr
//      zurück, schreibt allein an; die Quest ist trotzdem abgeschlossen (QUEST.finish, Skill; O-151 wie im Entwurf und wie Tobias'
//      Pryor-Weg). Schulter kaputt (sh ≥ 3) → sie muss im letzten Drittel aufhören, Rowan zieht sie ins Boot:
//      stilles Ende (q_sunny_ruin, für sunny_e4), Uhr bleibt bei ihm, QUEST.finish.
// VISITOR-FASSUNG (Sunny ist Wirt, ab Tag 27 bis memories_back_sunny; HOSTED unten, STORY.quest.hosted allein kennt die Rückkehr nicht): Training wie verabredet, gute, menschliche Zeiten, der Haken selten
//   (höchstens eine Zeile). Je Morgen höchstens EINE Kleinigkeit: wartet nach einer Bahn, bis Rowan die Zeit sagt / lacht nur am Satzende /
//   will das Boot näher als nötig. Rennen: dieselbe Rechnung ohne Schulter-Ende; bei zwei Dritteln fragt sie nicht, sieht ihn nur an; am
//   Slip erst ihn, dann die Tafel; Noor schreibt an und zeichnet; der Kuss eine Spur zu lang; die Uhr wie geplant; QUEST.finish.
//   Danach (memories_back_sunny, Rahmen) erinnert sie sich wie an einen Traum: Option „Do you remember the crossing?“ → q_sunny_feel
//   (am nächsten Morgen, „just to feel it“).
// QUERVERBINDUNG Akt 2 (e52_dawn, noch nicht gebaut): vars.q_sunny_train_day = Tag eines Trainingsmorgens (gesetzt beim Training). Fällt
//   der Fund auf den Duel Terraces auf diesen Morgen (kein Sunny-Lauf), ist Rowan schon dabei. Siehe OPEN.md.
//
// GELESEN: sunny_advice_taken, sunny_swim_done, vars.sunny_step, vars.sunny_r_day (42c), vars.baylee_dawn (55d), ff_walked (55), met_*,
//   <id>_hollowed, memories_back_sunny, Wissen sunny_x_shoulder, sunny_x_times_freddie.
// NEUE FLAGS: q_sunny_lesson_asked, q_sunny_lesson_done, q_sunny_line_good, q_sunny_side_good, q_sunny_tide, q_sunny_noor_asked,
//   q_sunny_clean, q_sunny_clean2, q_sunny_postponed, q_sunny_l_missed, q_sunny_r_missed, q_sunny_truth, q_sunny_lied, q_sunny_swim, q_sunny_ruin,
//   q_sunny_under, q_sunny_over, q_sunny_v_race, q_sunny_felt, q_sunny_feel_asked, q_sunny_lapsed, q_sunny_lapsed_told; Vars q_sunny_miss,
//   q_sunny_lapsed, q_sunny_d0, q_sunny_L, q_sunny_R, q_sunny_n,
//   q_sunny_gain, q_sunny_sh, q_sunny_st, q_sunny_at, q_sunny_t_day, q_sunny_t_prev, q_sunny_train_day, q_sunny_woke, q_sunny_feel_day,
//   q_sunny_time; (Modul) crossing.
// NEUE FAKTEN: data/knowledge/k74-q-sunny.json.
// ═══════════════════════════════════════════════════════════════════════════════════════════════════
(function(world, scene){
const W = STORY.world, Q = STORY.quest, CR = STORY.crossing;
const ID = "sunny";
const F = (k) => (s) => !!(s.flags || {})[k], NF = (k) => (s) => !(s.flags || {})[k];
const AND = (...f) => (s) => f.every(g => g(s)), OR = (...f) => (s) => f.some(g => g(s)), NOT = (f) => (s) => !f(s);
const V = (s, k) => (s.vars || {})[k];
const MT = (id) => (s) => !!(s.flags || {})["met_" + id];
const DOW = (s) => ((s.day - 1) % 7 + 7) % 7;                       // 0 = Montag (Tag 1 ist ein Montag)
const DOWOF = (d) => ((d - 1) % 7 + 7) % 7;
const WK = (d) => Math.floor((d - 1) / 7);
const WDAY = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const AL = (id) => (typeof DATA !== "undefined" && DATA.alias && DATA.alias[id]) || undefined;
const SAY = (id, text, o) => Object.assign({ say: id, alias: AL(id), text }, o || {});
const ME = (t) => ({ say: "rowan", text: t });
const N = (t, o) => Object.assign({ text: t }, o || {});
const OPT = (t, steps, o) => Object.assign({ text: t, steps: (t.charAt(0) === "\"" ? [ME(t)] : []).concat(steps || []) }, o || {});
const IF = (c, st) => Object.assign({}, st, { when: c });
const SET = (k, v) => ({ run: (s) => { s.vars = s.vars || {}; s.vars[k] = typeof v === "function" ? v(s) : v; }, _h: ["set", k] });
const cap = (t) => t ? t.charAt(0).toUpperCase() + t.slice(1) : t;
const SU = (t, o) => SAY("sunny", t, o), BA = (t, o) => SAY("baylee", t, o), NO = (t, o) => SAY("noor", t, o), AB = (t, o) => SAY("abel", t, o),
  SAO = (t, o) => SAY("saoirse", t, o);
const WHEN = (s, d) => d === s.day ? "today" : d === s.day + 1 ? "tomorrow" : WK(d) === WK(s.day) ? "on " + WDAY[DOWOF(d)]
  : WK(d) === WK(s.day) + 1 ? "next " + WDAY[DOWOF(d)] : WK(d) === WK(s.day) + 2 ? "the " + WDAY[DOWOF(d)] + " after next"
  : WDAY[DOWOF(d)] + ", " + WORDS(d - s.day) + " days from now";
const HERE = (id) => (s) => { try { const P = STORY.talkHelp && STORY.talkHelp.place; return !!P && P(id, s) === s.location; } catch (e) { return false; } };
// Wirt nur bis zur Rückkehr (Rahmen: memories_back_<id>); danach ist die Figur wieder sie selbst
const NOT_HOST = (id) => (s) => { try { return !!(s.flags || {})["memories_back_" + id]
  || !(s.day >= 27 && typeof STORY.visitorHost === "function" && STORY.visitorHost(s) === id); } catch (e) { return true; } };
// Gefallene (Akt 2, Bibel-Flags <id>_hollowed) treten nicht auf; Noor, Baylee und Saoirse sind nie Wirt (nur Sunny und fünf andere)
const UP = (id) => (s) => !(s.flags || {})[id + "_hollowed"] && NOT_HOST(id)(s);
// Zustand der Quest
const RUN = (s) => Q.running(s, ID);
const STG = (s) => Q.stage(s, ID);
const AT_STAGE = (...n) => (s) => RUN(s) && n.indexOf(STG(s)) >= 0;
const HOSTED = (s) => Q.hosted(s, ID) && !(s.flags || {}).memories_back_sunny;   // Q.hosted kennt die Rückkehr nicht
const L = (s) => V(s, "q_sunny_L") || 0, R = (s) => V(s, "q_sunny_R") || 0, TN = (s) => V(s, "q_sunny_n") || 0;
const SH = (s) => V(s, "q_sunny_sh") || 0, GAIN = (s) => V(s, "q_sunny_gain") || 0;
const WOKE = (s) => V(s, "q_sunny_woke") === s.day;
const ROUTE = (s) => { try { return !!(STORY.romance && STORY.romance.route && STORY.romance.route(s) === "sunny"); } catch (e) { return false; } };
// Morgen, an denen die Sunny-Route selbst fällig ist (42c-sunny-route.js DUE(0) sunny_dawn 05:45, DUE(3) sunny_reef 07:00; nur gelesen)
const ROUTE_MORN = (s) => ROUTE(s) && F("sunny_swim_done")(s) && [0, 3].indexOf(V(s, "sunny_step") || 0) >= 0
  && s.day > (V(s, "sunny_r_day") || 0) && s.day <= 25;
const LESSON_OK = (s) => F("q_sunny_lesson_done")(s) || (V(s, "sunny_step") || 0) >= 2;
const E2 = (s) => F("sunny_advice_taken")(s) && LESSON_OK(s);
// Tag 12: Nathans Morgenansage zum Ladder Board (45-days.js, DAYNOTE) fiele beim frühen Wecken weg
const FREE_MORN = (s) => !ROUTE_MORN(s) && V(s, "baylee_dawn") !== s.day && s.day !== 27 && s.day !== 12;
// Startfenster (O-150): in Akt 1 nur bis Tag 13, damit das Rennen am Samstag 20 liegt (vor der Nacht zu Tag 27); ab Tag 28 wieder
const START_DAY = (d) => (d >= 9 && d <= 13) || (d >= 28 && d <= 66);
const START_OK = (s) => START_DAY(s.day) && FREE_MORN(s) && !(s.day === 13 && F("ff_walked")(s));
// Termine: Sonntag der Bootsstunde, Samstag des Rennens eine Woche danach (nie Tag 27: der Morgen nach der Nacht von Tag 26). Tag 20
// (Cup-Finale) geht: das Rennen ist um sieben vorbei, die Auslosung des Cups ist um neun (55h-freshman-cup.js).
const NEXT_SUN = (d) => { let x = d + 1; while (DOWOF(x) !== 6) x++; return x; };
const SAT_FROM = (d) => { let x = d; while (DOWOF(x) !== 5 || x === 27) x++; return x; };
const RACE_FROM_L = (l) => SAT_FROM(l + 6);
const TRAIN_DOW = [0, 1, 2, 3, 4];                                    // Mo–Fr: eine Woche, fünf Morgen (O-150)
const NO_TRAIN = (d) => d === 12 || d === 27;                        // FREE_MORN: Nathans Ansage / der Morgen nach der Nacht von Tag 26
const SLOTDAY = (s, d) => d > L(s) && d < R(s) && TRAIN_DOW.indexOf(DOWOF(d)) >= 0 && !NO_TRAIN(d);
const FIRST_SLOT = (s) => { let d = s.day + 1; while (TRAIN_DOW.indexOf(DOWOF(d)) < 0 || NO_TRAIN(d)) d++; return d; };
// Der fünfte Morgen (Haken und „Can I do it?“, Taper) ist immer der letzte Trainingstag vor dem Rennen (meist der Freitag davor);
// vorher höchstens vier. Wer ihn mit weniger Morgen erreicht, bekommt dort trotzdem den Taper (t6 übernimmt).
const MAXN = 5;
const LAST_SLOT = (s) => { for (let d = R(s) - 1; d > L(s); d--) if (SLOTDAY(s, d)) return d; return null; };
const SLOT_OK = (s, d) => SLOTDAY(s, d) && (TN(s) < MAXN - 1 || d === LAST_SLOT(s));
const SLOT = (s) => AT_STAGE(2)(s) && TN(s) < MAXN && SLOT_OK(s, s.day) && FREE_MORN(s);
const NEXT_SLOT = (s) => { if (!AT_STAGE(2)(s) || TN(s) >= MAXN) return null; let d = s.day + (s.minutes >= 390 || V(s, "q_sunny_t_day") === s.day ? 1 : 0);
  for (; d < R(s); d++) if (SLOT_OK(s, d)) return d; return null; };
// Zeiten (Sekunden): ihre alte Zeit (umgerechnet), der Alleingang, Start (Minuten: mit Noors Stillwasser 06:12, sonst 06:05)
const OLD = 1420, SOLO = 1460;
const AT = (s) => V(s, "q_sunny_at") || (F("q_sunny_tide")(s) ? 372 : 365);
// Startzeit in Worten; mit gerechneter Strömung je Sturm-Verschiebung sechs Minuten später (q_sunny_race, Zweig storm)
const AT_PAST = (s) => AT(s) === 365 ? "Five past six" : cap(WORDS(AT(s) - 360)) + " minutes past six";
const HHMM = (m) => WORDS(Math.floor(m / 60)) + " " + (m % 60 < 10 ? "oh-" + WORDS(m % 60) : WORDS(m % 60));
const SHPEN = (s) => { const x = SH(s); return x <= 0 ? 0 : x === 1 ? 4 : 10; };
const BASE = (s) => SOLO - Math.min(24, GAIN(s)) + SHPEN(s) - (F("q_sunny_tide")(s) ? 8 : 0);
const PROJ = (s) => BASE(s) + (V(s, "q_sunny_st") || 0);
const DIFF = (s) => PROJ(s) - OLD;                                    // > 0: hinter der alten Zeit
const FINAL = (s) => PROJ(s) - (F("q_sunny_truth")(s) ? 10 : 0);
const SAY_SPLIT = (s) => { const d = DIFF(s); return d > 2 ? "\"" + cap(WORDS(d)) + " down. " + cap(WORDS(d)) + " seconds behind.\""
  : d < -2 ? "\"" + cap(WORDS(-d)) + " up. You're " + WORDS(-d) + " ahead.\"" : "\"Dead on it. Not a second either way.\""; };
const RUIN = (s) => !HOSTED(s) && SH(s) >= 3;
const WIT = (s) => UP("noor")(s) ? "noor" : UP("saoirse")(s) ? "saoirse" : "baylee";
const NOOR_KNOWN = MT("noor");
// Normalisieren beim Aufwachen: verpasste Bootsstunde → nächster Sonntag, Rennen mit; verpasstes Rennen → nächster freier Samstag.
// Die Quest darf nicht hängen bleiben (sie sperrt alle anderen): Beim zweiten verpassten Termin (Sonntag oder Samstag, zusammen gezählt,
// vars.q_sunny_miss) endet sie ohne Rowan (QUEST.fail, Flag q_sunny_lapsed, vars.q_sunny_lapsed = Stufe); Sunny erzählt es, wenn er fragt.
function fix(s) {
  if (!RUN(s)) return;
  const v = s.vars;
  let missed = false;
  if (STG(s) === 1 && s.day > L(s)) { missed = true; s.flags.q_sunny_l_missed = true; v.q_sunny_L = DOWOF(s.day) === 6 ? s.day : NEXT_SUN(s.day); v.q_sunny_R = RACE_FROM_L(v.q_sunny_L); }
  if (STG(s) === 2 && s.day > R(s)) { missed = true; v.q_sunny_R = SAT_FROM(s.day); s.flags.q_sunny_r_missed = true; }
  if (missed && (v.q_sunny_miss = (v.q_sunny_miss || 0) + 1) >= 2) {
    v.q_sunny_lapsed = STG(s); s.flags.q_sunny_lapsed = true; delete s.flags.q_sunny_r_missed; delete s.flags.q_sunny_l_missed;
    QUEST.fail(ID).run(s);
  }
}
// Gewitter am Vorabend → Dünung am Morgen (der Morgen selbst bleibt trocken: Kalendertermine halten das Wetter klar, weather.js)
// Der Plan eines Tages hängt an den Kalenderterminen, die der Spielstand gerade kennt (weather.js, dryWindows: z. B. der Friday Night Draft
// zeigt immer auf den nächsten Freitag). Darum einen Abend so lesen, wie Rowan ihn erlebt hat: mit dem Spielstand jenes Abends um zehn
// (Durchspielen 11.12.2026: am Renntag stand sonst ein Gewitter im Plan, das am Abend davor nie gefallen war). Weil der Draft ab Tag 26
// jeden Freitagabend trocken hält (17–22 Uhr; Gewitter würfelt der Plan nur 17–21 Uhr), zählt auch der Donnerstagabend: die Dünung
// braucht zwei Nächte, bis sie sich legt (OPEN O-155). STORM_EVE: 1 = gestern Abend, 2 = vorgestern Abend, 0 = keins.
const EVE_STORM = (s, D) => { const G = (typeof S !== "undefined" && S) ? S : s, d0 = G.day, m0 = G.minutes;
  try { G.day = D; G.minutes = 22 * 60; return STORY.weather.plan(D).slice(17, 24).indexOf("storm") >= 0; } finally { G.day = d0; G.minutes = m0; } };
const STORM_EVE = (s) => { try { if (s.day >= 80 || typeof STORY.weather !== "object") return 0;
  const day = s.day; if (EVE_STORM(s, day - 1) || STORY.weather.is(s, "storm")) return 1; return EVE_STORM(s, day - 2) ? 2 : 0; } catch (e) { return 0; } };
const STORMY = (s) => STORM_EVE(s) > 0;

// ═══════════════ Anmelden ═══════════════
Q.def(ID, {
  title: "Forty Seconds",
  start: "q_sunny_start",
  window: (s) => START_DAY(s.day) && E2(s),
  cheat: (s) => {
    if (!START_DAY(s.day) || s.day === 12 || s.day === 13) s.day = 10;
    s.minutes = 345;
    s.flags = s.flags || {}; s.vars = s.vars || {};
    for (const id of ["sunny", "baylee", "noor"]) s.flags["met_" + id] = true;
    s.flags.sunny_advice_taken = true; s.flags.q_sunny_lesson_done = true;
    s.vars.q_sunny_woke = s.day;
  }
});

// ═══════════════ Vorher: Baylees Schwimmstunde (Bibel sunny_e2, Freetime-Plan Woche 2) ═══════════════
scene("q_sunny_lesson", {
  background: "pool",
  steps: [
    { show: ["sunny", "baylee"] },
    N("Four o'clock at the pool, and the shallow end is roped off with a single orange float line. Inside it stands Baylee, up to his waist, holding the wall with both hands."),
    SU("\"Rowan! Stand in the shallow end and be boring. He trusts boring. You're a bit boring in water, I mean that nicely.\""),
    N("Today, she explains, is the board. Face in, kick, and her hand under the board the whole way across. Nobody touches him unless he asks."),
    { choice: [
      OPT("Stand at the far wall where he can see you, and say nothing.", [
        N("You stand at the far wall with your arms folded on the edge. Baylee looks at you, then at the water in between, the way he looks at weather."),
        AFF("baylee", 1, "Stood where I could see him")]),
      OPT("Walk backward in front of him, a step ahead the whole way.", [
        N("You walk backward ahead of him with your hands out of the water, a step ahead and never closer. He watches your hands all the way across."),
        AFF("baylee", 1, "Walked the width in front of me")]),
      OPT("\"Just let go of the wall. It's only a meter deep.\"", [
        N("Baylee holds on tighter. Sunny's grin is gone in one go."),
        SU("\"Nobody says 'just' in my water. Not about him.\" Short and calm. \"Far wall. Arms folded. Boring.\""),
        N("You go to the far wall and fold your arms."),
        AFF("sunny", -1, "Rushed my swimmer")])
    ] },
    N("Baylee lets go of the wall. The board goes out in front of him, his face goes in, and he kicks like a man walking a tractor through deep mud."),
    N("Halfway across, Sunny takes her hand out from under the board. She doesn't tell him. He gets to the far rope on his own and comes up blowing."),
    BA("\"Width.\" A pause. He looks back at the wall, a long way off. \"Did a width.\""),
    SU("\"A WIDTH! On your own! I let go at the halfway, and you never even —\" She stops, because her voice has gone. \"Nobody tell him I'm crying.\""),
    SU("\"You asked what I thought about a game, and you played it my way. Now you've stood in my water. That's two.\"", { when: F("sunny_advice_taken") }),
    LEARN("sunny_like_7"),
    FEEL("baylee", "rowan", 1, "Stood in the water at my lesson"),
    AFF("sunny", 2, "Helped with Baylee"),
    { flag: "q_sunny_lesson_done" },
    NOTE("sunny", "Teaches Baylee to swim at the pool, Tuesdays and Thursdays at four. You helped: he did his first width with the board on his own."),
    { time: 40 }
  ]
});

// ═══════════════ 1 · Nass beim Frühstück (Commons-Küche, 05:45) ═══════════════
scene("q_sunny_start", {
  background: "commons_room",
  steps: [
    QUEST.begin(ID), QUEST.stage(ID, 1),
    SET("q_sunny_d0", (s) => s.day), SET("q_sunny_L", (s) => NEXT_SUN(s.day)), SET("q_sunny_R", (s) => RACE_FROM_L(NEXT_SUN(s.day))),
    SET("q_sunny_n", 0), SET("q_sunny_gain", 0), SET("q_sunny_sh", 0), SET("q_sunny_st", 0),
    N("A quarter to six. You're awake, which is new. Through the wall comes the smell of eggs, and a laugh you'd know anywhere: loud, and right in the middle of a sentence."),
    { goto: "commons_kitchen", travel: 2 },
    { show: ["baylee", "sunny"], when: UP("baylee") },
    { show: "sunny", when: NOT(UP("baylee")) },
    N("In Mama Odalys's kitchen Baylee stands at the stove with a pan of eggs. At the end of the long bench sits Sunny, a plate in front of her and a towel round her neck like a scarf.", { when: UP("baylee") }),
    N("In Mama Odalys's kitchen there's a pan of eggs on the stove and nobody minding it. At the end of the long bench sits Sunny, with a plate and a towel round her neck like a scarf.", { when: NOT(UP("baylee")) }),
    N("Her ponytail is dripping on the bench. There's a crust of white salt on one shoulder of the red blazer, and sand on both ankles."),
    SU("\"Rowan! You're UP. Sit, sit. Baylee does eggs at six for anybody who's been in the water. He started it the day of his first lesson.\"", { when: UP("baylee") }),
    N("You look at the ponytail. She sees you look at it."),
    SU("\"Pool. Two k. Flat as a table.\""),
    { choice: [
      OPT("\"The pool doesn't have sand in it.\"", [
        SU("\"…Ha.\" The laugh comes a beat late. \"It might. You don't know. You've never looked.\""),
        AFF("sunny", 1, "Caught me out straight")], { hint: "Honest" }),
      OPT("\"There's salt on your shoulder.\"", [
        N("She looks at the shoulder. She brushes at it, which only spreads it."),
        SU("\"…Observant. I hate observant before breakfast.\""),
        AFF("sunny", 1, "Saw it and said it")]),
      OPT("Say nothing. Eat your eggs.", [
        N("You eat your eggs. Sunny eats hers, very fast, and talks about the weather."),
        BA("\"Sea.\" A pause. He puts the pan down. \"Smelled it.\"", { when: UP("baylee") }),
        N("Then she stops talking about the weather and looks at you, because you haven't said anything at all.", { when: NOT(UP("baylee")) })])
    ] },
    N("Sunny puts her fork down. For Sunny, that takes a decision."),
    SU("\"Fine. The bay. Lighthouse Rock to the boathouse slip, on my own, at first light. No boat. No float. Nobody.\""),
    SU("\"If I saw anyone else do that, I'd have them out by the ear and shout for a week. I'd have YOU out by the ear.\""),
    SU("\"There's a chalkboard in the boathouse. Everybody who's ever swum it, back to before goggles.\"", { when: NF("crossing_read") }),
    SU("\"I took my best from home, from before the shoulder, and did the sums for the distance. That's my old time. Twenty-three forty.\"", { when: (s) => KNOWS(s, "sunny_x_shoulder") }),
    SU("\"I took my best from home, from before I wrecked my shoulder, and did the sums for the distance. That's my old time. Twenty-three forty.\"", { when: (s) => !KNOWS(s, "sunny_x_shoulder") }),
    IF((s) => !KNOWS(s, "sunny_x_shoulder"), LEARN("sunny_x_shoulder")),
    SU("\"This morning I swam it in twenty-four twenty.\""),
    N("She says the number the way other people say a name."),
    SU("\"Forty seconds. That's all it is. Forty seconds.\""),
    { think: "She said it twice, and neither time to me." },
    SU("\"So I'm swimming it properly. A Saturday, a boat, and you in the boat with my watch. You'll tell me the truth on the watch. Everyone else rounds down.\""),
    { choice: [
      OPT("\"Deal. And no more swimming it alone.\"", [
        SU("\"…Deal. Never alone. It's my own rule; I say it forty times a day.\" She holds out a wet hand, and you shake on it."),
        AFF("sunny", 1, "Made me promise")]),
      OPT("\"I can't row.\"", [
        { flag: "q_sunny_cant_row" },
        SU("\"Then you'll learn by Sunday. Captain Stroud's got a tender and a day off, and he likes me.\""),
        AFF("sunny", 1, "Told me straight")], { hint: "Honest" }),
      OPT("\"Why me?\"", [
        SU("\"Because you'd say five twenty-one when it's five twenty-one. Noor would too, but she'd put it in writing, and I'd cry.\"")])
    ] },
    SU((s) => "\"Sunday, six o'clock, the harbor. Captain Stroud lends us the ferry's tender and shows you how not to run me over. And the crossing's " + WHEN(s, R(s)) + ".\""),
    N("She's up and out of the door before you can answer, towel flapping, at a run. The pool opens at seven, and she'll be on the chair at five to."),
    { exit: "sunny" },
    BA("\"Fast girl.\" A pause. He scrapes the pan. \"Too fast, some mornings.\"", { when: UP("baylee") }),
    LEARN("sunny_x_swam_crossing_alone", "sunny_x_forty_seconds"),
    NOTE("sunny", "Swam the bay crossing alone at dawn, no boat, against her own rule: forty seconds behind her old time. You're to be in the boat with her watch."),
    { time: 35 }
  ]
});

// ═══════════════ 1 · Abels Stunde (Sonntag 06:00, Hafen) ═══════════════
scene("q_sunny_abel", {
  background: "commons_room",
  steps: [
    N("Half past five on a Sunday, and the row asleep in every direction. You go down through town to the harbor with your hands in your pockets."),
    { goto: "harbor", travel: 25 },
    { show: ["abel", "sunny"] },
    N("Six o'clock. The Second Chance lies at her berth with her lines slack and her funnel cold. Beside her, on a painter, rides a small wooden tender."),
    N("On the quay, in a soft blue bowler and a white beard, stands Captain Stroud.", { when: MT("abel") }),
    N("On the quay, in a soft blue bowler and a white beard, stands the captain of the ferry that brought you over.", { when: NOT(MT("abel")) }),
    AB("\"One rower, one swimmer.\" He counts you both with a finger. \"Two. I can steer by two.\""),
    AB("\"Captain Abel Stroud. I brought you over, lad. You won't remember; everybody's green on the ferry.\"", { when: NOT(MT("abel")), alias: "The captain" }),
    IF(NOT(MT("abel")), MET("abel", "Captain Abel Stroud")),
    SU("\"Morning, Captain! He can't row. I told him you're the best there is.\"", { when: (s) => !HOSTED(s) && !!s.flags["q_sunny_cant_row"] }),
    SU("\"Morning, Captain! I haven't asked him if he can row. I thought you'd just look at him and know.\"", { when: (s) => !HOSTED(s) && !s.flags["q_sunny_cant_row"] }),
    N("Sunny waits until he has finished counting before she says good morning.", { when: HOSTED }),
    SU("\"Good morning, Captain. He can't row yet. I told him you would teach him.\"", { when: HOSTED }),
    AB((s) => (!HOSTED(s) && !s.flags["q_sunny_cant_row"] ? "\"He can't row.\"" : "\"Can't row.\"") + " He looks at you, then at the tender, fondly. \"I'll not lend her to a man who can't hold a line.\""),
    N("He sends you out alone to the green buoy and back, and stands on the quay with his hands behind his back."),
    { choice: [
      OPT("Fix your eyes on the stern and the quay behind it, and pull even.", [
        N("Long, even strokes, your eyes on the wake. The bow finds its own way. The buoy goes by on your shoulder, and the quay comes back to you straight."),
        AB("\"Look at that. He watches where he's been. It's the only way to go straight in a rowing boat.\""),
        { flag: "q_sunny_line_good" }, AFF("abel", 1, "Held a line")]),
      OPT("Pull as hard as you can, and get it over with.", [
        N("The tender leaps, slews, and goes round the buoy the long way, by about a third of the harbor."),
        AB("\"Hard's for getting there. Even's for getting there straight. Again.\""),
        N("The second time is better. Not good. Better.")]),
      OPT("\"Show me first?\"", [
        N("He steps down into the tender as if the harbor were a floor, takes the oars and rows one stroke. Just one."),
        AB("\"Long. Even. Eyes on the stern. The bow takes care of itself.\""),
        N("You row it his way. It works."),
        { flag: "q_sunny_line_good" }, AFF("abel", 1, "Asked before he tried")], { hint: "Ask" })
    ] },
    AB("\"Now. Four rules for the boat, and I'll say them once. One: you stay on her breathing side, so she sees you every time she turns her head for air.\""),
    SU("\"Right side. I breathe right when I'm racing.\""),
    AB("\"Two: never in front of her. A swimmer follows a boat like a gull follows a trawler, and you'll lead her straight into your own wash.\""),
    AB("\"Three: the headland. On the ebb the water off Mulligan Point runs out to sea, harder than it looks. Aim her inside the buoy, not at it, and let the tide carry her on.\""),
    AB("\"Better yet, start her when the ebb's done. Somebody up at that school will have a tide table and the patience for it. I've the one and not the other.\""),
    SU("\"Noor's got a tide table. Noor's got a table for everything.\"", { when: AND(NOT(HOSTED), MT("noor"), UP("noor")) }),
    AB("\"Four: your arm. Straight up, she's on line. Out to a side, she goes that way. Both arms crossed over your head, she stops and comes to the boat. She can't hear a word you shout. Nobody ever can.\""),
    N("Sunny goes in off the quay steps and swims a slow length of the harbor, and you row beside her for practice."),
    { choice: [
      OPT("Stay on her right, a boat's length off, level with her shoulders.", [
        N("Every time she turns her head to breathe, there you are. You see her see you."),
        AB("\"That'll do. That'll do nicely.\""),
        { flag: "q_sunny_side_good" }]),
      OPT("Row a little ahead of her, so she can follow you.", [
        N("She swims into your wash, swallows half of it, and comes up spluttering."),
        AB("\"In front. What did I say, lad? Rule two. Drop back.\""),
        N("You drop back. The next length she doesn't swallow anything.")])
    ] },
    AB("\"She's yours till the crossing. Bring her back with a lick of varnish, if you've any shame.\""),
    LEARN("abel_x_escort_rules"),
    NOTE("abel", "Lent you the ferry's tender for Sunny's crossing, on his day off, and taught you to escort a swimmer: breathing side, never in front, the ebb off the point, arm signals."),
    N("He doesn't wait to be thanked. He walks off along the quay toward the inn, counting something under his breath."),
    { exit: "abel" },
    { goto: "boathouse", travel: 20 },
    { show: "sunny" },
    N("You row the tender round to the boathouse slip with Sunny swimming the last of it beside you, on your right, where she can see you."),
    SU((s) => "\"First training " + WHEN(s, FIRST_SLOT(s)) + ". Half past five, from the slip, four lengths. Bring your eyes.\""),
    N("Then she's off up the shingle toward the campus at a run. The chair's hers at seven.", { when: NOT(HOSTED) }),
    N("Then she goes up the shingle toward the campus. The chair's hers at seven, and there's time.", { when: HOSTED }),
    { exit: "sunny" },
    SET("q_sunny_L", (s) => s.day), SET("q_sunny_R", (s) => RACE_FROM_L(s.day)), SET("q_sunny_t_prev", (s) => s.day),
    QUEST.stage(ID, 2),
    { time: 40 }
  ]
});

// ═══════════════ 2 · Noor rechnet die Strömung (Gesprächsoption bei Noor) ═══════════════
scene("q_sunny_noor", { steps: [
  { show: "noor" },
  N("Noor finishes the sentence she was reading and marks it with a pencil before she looks up."),
  NO("\"The tide at the headland. My roommate left the tide table on my side of the desk last night, folded open at this month. That was not an accident.\""),
  N("She does the sums in the margin of her own notebook: high water, low water, a column of times, and one correction in green."),
  NO("\"On the morning of the crossing the ebb turns at four minutes past six. The headland is always late; allow eight minutes. The water off the point will be at its weakest at twelve minutes past six.\""),
  NO("\"Start her then. Not at first light because it is beautiful. At twelve minutes past six because it is correct.\""),
  NO("\"And I shall be on the slip with a watch of my own. A time without a witness is a rumor.\""),
  { choice: [
    OPT("\"Sunny said you'd say that.\"", [
      NO("\"Then my roommate has started listening to me. I shall note it somewhere.\""),
      { flag: "q_sunny_tide" }, AFF("noor", 1, "Took the ruling")]),
    OPT("\"Thank you. I'll tell her six twelve.\"", [
      NO("\"Tell her I checked it twice. She will want to argue with it. She may not.\""),
      { flag: "q_sunny_tide" }, AFF("noor", 1, "Took the ruling")]),
    OPT("\"Couldn't she just go at first light?\"", [
      NO("\"She could. The current would take a quarter of a minute from her for the privilege.\" A pause. \"I have given you the time. What you do with it is yours.\""),
      AFF("noor", -1, "Argued with the arithmetic")])
  ] },
  { flag: "q_sunny_noor_asked" },
  LEARN("noor_x_crossing_witness"),
  { time: 10 }
] });

// ═══════════════ 2 · Trainingsmorgen (05:30, Bootshaus-Slip) ═══════════════
const ADD = (k, n) => ({ add: { [k]: n } });
const SHUP = ADD("q_sunny_sh", 1);
// Visitor-Fassung: Zwischenzeiten gut und menschlich (4:56 bis 5:06, je Tag verschieden)
const VSPLIT = (s) => 296 + ((s.day * 7) % 11);
const SPLITW = (sec) => CR.words(sec);                                // „five flat“, „four fifty-six“
const ODD = (s) => TN(s) % 3;                                         // 0 wartet auf die Zeit · 1 lacht am Satzende · 2 Boot näher
// Je Morgen eigene Rahmenzeilen (Durchspielen 11.12.2026: gleiche Morgen lasen sich wie einer); 4 = der letzte Morgen vor dem Rennen.
// Die Zeilen selbst sind unauffällig: die eine Kleinigkeit je Morgen kommt nur aus ODD.
const VI = (s) => s.day === LAST_SLOT(s) ? 4 : Math.min(TN(s), 3);
const VOPEN = [
  "Half past five at the boathouse slip. The tender is where you left her, and Sunny is already standing at the foot of the slip with her goggles on.",
  "Half past five, and the tide right in under the slip. Sunny is there already, her towel folded on the stones beside her.",
  "Half past five. The bay is flat and pale, and Sunny is in the water to her knees, looking out at the moorings.",
  "Half past five, and a breeze off the sea that puts a ruffle on the whole bay. Sunny is waiting by the tender with her goggles on.",
  "Half past five, the last morning before the crossing. Sunny is at the foot of the slip with her goggles on, and the bay behind her is gray glass."];
const VSWIM = [
  "She swims well and steadily. From a boat's length off her stroke looks easy, and today, for once, it might be.",
  "She swims steadily, length after length, and the stroke stays long and even all the way down the moorings.",
  "She swims well. The turns are clean, and from the boat there's nothing in the right arm that you can see.",
  "She swims well and steadily, and the ruffle on the water doesn't seem to bother her at all.",
  "Two easy lengths, long and loose, the way she said."];
const VTHANK = ["\"Thank you. That is the one I want.\"", "\"Good. Thank you.\"", "\"Thank you. That is a real number.\"", "\"Thank you. I like it when you say it.\"",
  "\"Thank you. That is enough for today.\""];
const VCLOSE = [
  "At ten to seven she climbs out, picks up her towel and goes up the shingle toward the pool.",
  "At ten to seven she climbs out and goes up the shingle toward the pool, two steps at a time.",
  "At ten to seven she wrings out her ponytail over the slip and goes up toward the pool with the towel over her shoulder.",
  "At ten to seven she climbs out and takes the shingle at a jog, the towel over one arm.",
  "At ten to seven she climbs out and goes up the shingle toward the pool. Neither of you says the word Saturday."];
scene("q_sunny_train", {
  background: "commons_room",
  steps: [
    SET("q_sunny_t_day", (s) => s.day), SET("q_sunny_train_day", (s) => s.day),
    // Verabredet ist halb sechs; geweckt wird um halb sechs (früher geht nicht, pp_late_sleep): der Weg ist mit drin, Ende 06:50
    { goto: "boathouse", travel: 0 },
    { when: HOSTED, jump: "v" },
    { when: (s) => s.day === LAST_SLOT(s), jump: "t6" },
    { when: (s) => TN(s) === 0, jump: "t1" },
    { when: (s) => TN(s) === 1, jump: "t2" },
    { when: (s) => TN(s) === 2, jump: "t3" },
    { when: (s) => TN(s) === 3, jump: "t4" },
    { jump: "t6" },

    // ── 1 · Die Stoppuhr, die echte Zwischenzeit ──
    { label: "t1" },
    N("Half past five at the boathouse slip. The bay is gray glass, and the tender sits at the foot of the slip where you left her, beaded with dew."),
    { show: "sunny" },
    N("Sunny is already in the water to her waist, goggles up on her forehead. She wades out when she sees you and hangs something round your neck by its cord."),
    N("A stopwatch: old steel, scratched silver at the edges, on a lanyard that has been knotted back together twice."),
    SU("\"Mine since I was twelve. It's been in more water than I have. Don't drop it in, and don't round.\""),
    SU("\"Four lengths. The slip buoy to the moorings and back is one. You sit on my right. I ask, you say.\""),
    N("You row. She swims. From a boat's length off her stroke looks easy, which is how you know it isn't."),
    N("At the end of the second length she grabs the gunwale and pushes her goggles up."),
    SU("\"Time?\""),
    N("The watch says five twenty-one. The length she wants is under five."),
    { choice: [
      OPT("\"Five twenty-one.\"", [
        SU("\"…Five twenty-one.\" She says it back the way you'd repeat a bad word. Then the grin. \"Good. That's a real number. I can do something with a real number.\""),
        ADD("q_sunny_gain", 3), AFF("sunny", 1, "Told me the real number")]),
      OPT("\"About five ten.\"", [
        SU("\"About.\" The grin goes thin. \"That's a Freddie number. I round Freddie down because it makes her stay under longer. Don't round me.\"", { when: (s) => KNOWS(s, "sunny_x_times_freddie") }),
        SU("\"About.\" The grin goes thin. \"That's a number you give a beginner so she doesn't cry. Don't round me.\"", { when: (s) => !KNOWS(s, "sunny_x_times_freddie") }),
        AFF("sunny", -1, "Rounded me down")]),
      OPT("\"Swim the other two. I'll tell you at the end.\"", [
        SU("\"At the end's no good to me, mate. I need it now, while I can still do something about it.\""),
        N("She doesn't wait for the number. She just swims."),
        ADD("q_sunny_gain", 1)])
    ] },
    N("The last two lengths are better. You tell her both, and she nods at each one as if she were signing for a parcel."),
    N("At ten to seven she climbs out, wrings her ponytail out over the slip, and goes up the shingle at a run, leaving the watch round your neck."),
    { exit: "sunny" },
    { jump: "end" },

    // ── 2 · Der Haken in der Schulter ──
    { label: "t2" },
    N("Half past five, and a breeze got up in the night, enough to put a ruffle on the whole bay. The tender knocks against the slip as if she were impatient."),
    { show: "sunny" },
    SU("\"Morning! Right side, boat's length, eyes open. Four lengths.\""),
    N("On the third length you see it. Each time her right arm comes over, the hand goes in a little short, close to her head, and the pull after it comes a fraction late."),
    N("At the turn she laughs, with a mouthful of bay."),
    SU("\"Bit of a hitch, that's the cold, it'll — keep the watch going!\""),
    { choice: [
      OPT("\"Your right hand's coming in short. Third length running. Out.\"", [
        N("She stares at you over the gunwale. For a second she looks as if she might pull you in."),
        SU("\"It's ONE length. It's the cold.\""),
        ME("\"It was short on the second, too. And the pull's late.\""),
        N("She hangs there, breathing. Then she climbs into the tender without another word and sits in the bow with her back to you, dripping."),
        SU("\"…I hate this. I hate you a bit. Row me in.\""),
        { flag: "q_sunny_clean" }, ADD("q_sunny_gain", 2), AFF("sunny", -1, "Took me out of the water")]),
      OPT("\"Keep going. You look fine.\"", [
        N("She's gone before you've finished, head down, laughing into the water. The hitch is still there on the fourth length. You can see it from the boat if you look, so you stop looking."),
        SHUP]),
      OPT("\"Sunny, I'm worried about your shoulder.\"", [
        SU("\"Worry's free, mate. The watch isn't. Time me.\""),
        N("She pushes off. The hitch goes with her."),
        SHUP])
    ] },
    N("At ten to seven she goes up the shingle without looking back, the towel over the bad shoulder."),
    { exit: "sunny" },
    { jump: "end" },

    // ── 3 · Ein Morgen, an dem sie zu viel will ──
    { label: "t3" },
    N("Half past five. The bay is flat again, and pink at the far end where the sun is thinking about it."),
    { show: "sunny" },
    SU("\"Clean.\" She says it before good morning, one arm held out straight over the water. \"Checked it in the shower. It's clean. You were right, and I'm still a bit cross.\"", { when: F("q_sunny_clean") }),
    IF(F("q_sunny_clean"), AFF("sunny", 2, "Said what he saw")),
    { unflag: "q_sunny_clean" },
    N("Today she wants race pace on every length, and six lengths instead of four. She tells you so before you've even shipped the oars."),
    N("You write the splits on the back of your hand with her grease pencil: five-oh-two, five-oh-six, five-thirteen. Each one slower than the one before."),
    N("On the last of them her right hand comes in short again.", { when: (s) => SH(s) >= 1 }),
    SU("\"Two more! Time, and two more!\""),
    { choice: [
      OPT("\"Five-oh-two, five-oh-six, five-thirteen. You're slower every length. That's today.\"", [
        SU("\"…That's a horrible list.\""),
        N("She reads it off the back of your hand, upside down, twice. Then she climbs in."),
        SU("\"Fine. Ugh. Fine. You can't argue with a list.\""),
        ADD("q_sunny_gain", 3), AFF("sunny", 1, "Showed me the numbers")]),
      OPT("\"Go on, then. Two more.\"", [
        N("She does two more. The fifth is five nineteen. On the sixth her right hand is coming in short on every stroke, and she swims the last of it with her face turned away from the boat."),
        SHUP]),
      OPT("\"You've done enough.\"", [
        SU("\"Enough's not a number, Rowan.\""),
        N("She does two more anyway. The last is the slowest of the morning, and her right hand comes in short on every stroke."),
        SHUP])
    ] },
    N("At seven minutes to seven she goes up the shingle at a jog, rubbing the grease pencil off your hand with her thumb as she passes, as if it were evidence."),
    { exit: "sunny" },
    { jump: "end" },

    // ── 4 · Baylee am Slip: „Fast.“ ──
    { label: "t4" },
    { when: NOT(UP("baylee")), jump: "t4b" },
    N("Half past five, and you aren't the only one on the slip. Baylee came down the boardwalk behind you without a word and stands at the top of the slip with a towel over his arm."),
    { show: ["sunny", "baylee"] },
    SU("\"Baylee! You came!\""),
    N("He doesn't sit. He stands there the whole time with the towel over his arm and watches the water the way he watches weather."),
    N("After the first length Sunny comes in to the foot of the slip to fix her goggles. Baylee looks at her for a long moment."),
    BA("\"Fast.\""),
    N("Sunny's mouth opens and nothing comes out of it, which you have never seen before. Then she pulls her goggles down and goes."),
    N("The next length is the best you've timed. Four fifty-eight. She comes to the gunwale and doesn't ask. She looks at the watch in your hand, then at you."),
    { choice: [
      OPT("\"Four fifty-eight.\"", [
        SU("\"Under five.\" Very quietly, for her. \"First time since the shoulder.\""),
        AFF("sunny", 1, "Said it plain")]),
      OPT("Hold the watch out so she can read it herself.", [
        N("She reads it. She reads it again. Then she swims another length without a word, and that one is five-oh-one."),
        AFF("sunny", 1, "Let me read it")])
    ] },
    N("Her right hand still comes in short now and then, on the turns.", { when: (s) => SH(s) >= 2 }),
    ADD("q_sunny_gain", 5),
    N("When she climbs out, Baylee puts the towel round her shoulders, the way you'd put a blanket on a horse, and goes back up the boardwalk without another word."),
    { exit: "baylee" },
    FEEL("sunny", "baylee", 1, "Came to the slip and said fast"),
    N("Sunny goes up the shingle at ten to seven with the towel still on, at a walk for the first twenty yards. Then she can't help it, and runs."),
    { exit: "sunny" },
    { jump: "end" },
    { label: "t4b" },
    N("Half past five, and the stillest morning yet. Not a ripple between the slip and the moorings."),
    { show: "sunny" },
    N("The second length is the best you've timed: four fifty-eight. She comes to the gunwale and doesn't ask. She looks at the watch, then at you."),
    { choice: [
      OPT("\"Four fifty-eight.\"", [SU("\"Under five.\" Very quietly, for her. \"First time since the shoulder.\""), AFF("sunny", 1, "Said it plain")]),
      OPT("Hold the watch out so she can read it herself.", [N("She reads it twice, and swims another length without a word."), AFF("sunny", 1, "Let me read it")])
    ] },
    ADD("q_sunny_gain", 3),
    N("She goes up the shingle at ten to seven at a walk, for once, as if she were carrying something she didn't want to spill."),
    { exit: "sunny" },
    { jump: "end" },

    // ── 5 · Der letzte Morgen: der Haken kommt wieder (sie atmet links), dann „Can I do it?“ (Taper) ──
    // (O-150: eine Woche, fünf Morgen; der frühere fünfte Morgen „sie atmet links“ ist hier eingegangen, damit die Schulter weiter drei
    // Gelegenheiten hat: Morgen 2, 3 und dieser)
    { label: "t6" },
    N("Half past five, the last morning before the crossing, and cold for the island: a wind off the sea, and chop the size of hands all over the bay."),
    { show: "sunny" },
    SU("\"Taper. Two easy lengths, that's all. Don't let me do three.\""),
    N("By the second length the hitch is back. Her right hand comes in short, and she has stopped breathing to the right. She turns her head left every time, away from the boat."),
    { choice: [
      OPT("\"You're breathing left to spare it, and the right hand's short again. Out.\"", [
        N("This time she doesn't argue. She treads water for a long moment, looking at the boathouse."),
        SU("\"You noticed the breathing.\" She takes the gunwale. \"Nobody notices the breathing.\""),
        N("She climbs in."),
        { run: (s) => { s.vars.q_sunny_sh = Math.max(0, SH(s) - 1); } },
        { flag: "q_sunny_clean2" }, ADD("q_sunny_gain", 2), AFF("sunny", 1, "Noticed the breathing")]),
      OPT("\"Finish the length. Nearly done.\"", [
        N("She finishes it. She swims the whole of it breathing to the left, away from you, so that you can't see her face."),
        SHUP]),
      OPT("\"Take it easy today.\"", [
        SU("\"It IS easy today. That's what a taper is.\""),
        N("She swims on into the chop, breathing left."),
        SHUP])
    ] },
    N("Afterward she sits on the slip with her feet in the water and the towel round her neck."),
    N("She rolls her right shoulder twice while she waits, without seeming to know she's doing it.", { when: (s) => SH(s) >= 2 }),
    SU("\"Straight answer. On what you've seen. Can I do it?\""),
    { choice: [
      OPT("\"Yes. If you swim it the way you swam that four fifty-eight.\"", [
        SU("\"That's a yes with a condition.\" She thinks about it. \"I like a yes with a condition. You can hold one.\""),
        ADD("q_sunny_gain", 2), AFF("sunny", 1, "Gave me a real answer")], { when: (s) => BASE(s) - 8 <= OLD && SH(s) < 2 && TN(s) >= 4 }),
      OPT("\"Yes. If you swim it like the good lengths, not the angry ones.\"", [
        SU("\"That's a yes with a condition.\" She thinks about it. \"I like a yes with a condition. You can hold one.\""),
        ADD("q_sunny_gain", 2), AFF("sunny", 1, "Gave me a real answer")], { when: (s) => BASE(s) - 8 <= OLD && SH(s) < 2 && TN(s) < 4 }),
      OPT("\"Not yet. You're closer than forty. You're not under.\"", [
        SU("\"Closer than forty.\" She holds it in her mouth like a boiled sweet. \"Okay. That's true. I can swim at true.\""),
        ADD("q_sunny_gain", 2), AFF("sunny", 1, "Gave me a real answer")], { when: (s) => !(BASE(s) - 8 <= OLD && SH(s) < 2) }),
      OPT("\"Easy. You'll walk it.\"", [
        SU("\"Nobody walks it.\" The grin goes thin. \"Don't do that. Not you.\""),
        AFF("sunny", -1, "Told me it was easy")]),
      OPT("\"I don't know. Nobody knows till Saturday.\"", [
        SU("\"Fair. That's a real answer too.\"")])
    ] },
    SU((s) => F("q_sunny_tide")(s) ? "\"Saturday. Twelve minutes past six off the rock, Noor says. She's done it in pen.\"" : "\"Saturday. First light off the rock. Don't be late, or I'll start without the boat, and then you'll have to shout at me.\""),
    N("She goes up the shingle slowly, for her, and at the top she turns round and walks the last of it backward, looking at the bay."),
    { exit: "sunny" },
    { jump: "end" },

    // ── Visitor-Fassung (ab Tag 27, Sunny ist Wirt): gute, menschliche Zeiten; höchstens eine Kleinigkeit ──
    { label: "v" },
    N((s) => VOPEN[VI(s)]),
    { show: "sunny" },
    N("She hangs her stopwatch round your neck by its cord: old steel, scratched silver at the edges, a lanyard knotted back together twice.", { when: (s) => TN(s) === 0 }),
    SU("\"It is yours till Saturday. Do not drop it in. Do not round.\"", { when: (s) => TN(s) === 0 }),
    SU((s) => "\"Morning. Right side, boat's length. " + (VI(s) === 4 ? "Two easy ones." : "Four lengths.") + "\"", { when: (s) => TN(s) > 0 && ODD(s) !== 1 }),
    SU((s) => "\"Morning. Right side, boat's length, " + (VI(s) === 4 ? "two easy ones" : "four lengths") + ". Don't let me cheat on the turns.\" Then she laughs.", { when: (s) => ODD(s) === 1 }),
    IF((s) => TN(s) === 3 && UP("baylee")(s), { show: "baylee" }),
    N("Baylee has come down behind you with a towel over his arm. He watches the first length from the top of the slip, and when she comes in to fix her goggles he says one word.", { when: (s) => TN(s) === 3 && UP("baylee")(s) }),
    BA("\"Fast.\"", { when: (s) => TN(s) === 3 && UP("baylee")(s) }),
    { exit: "baylee", when: (s) => TN(s) === 3 && UP("baylee")(s) },
    N((s) => VSWIM[VI(s)]),
    N("Her right hand comes in short once, on the last length, and then not again.", { when: (s) => SH(s) >= 2 && TN(s) === 1 }),
    N((s) => "After the second length she comes to the gunwale and pushes up her goggles. The watch says " + SPLITW(VSPLIT(s)) + ". She waits, looking at you, until you say it.", { when: (s) => ODD(s) === 0 }),
    N((s) => "After the second length she comes to the gunwale and pushes up her goggles. The watch says " + SPLITW(VSPLIT(s)) + ".", { when: (s) => ODD(s) === 1 }),
    SU("\"Time?\"", { when: (s) => ODD(s) === 1 }),
    SU("\"Closer. Bring the boat closer.\" Then, after the next length: \"Closer than that.\"", { when: (s) => ODD(s) === 2 }),
    N((s) => "You row in until the oar nearly touches her. The second length is " + SPLITW(VSPLIT(s)) + ".", { when: (s) => ODD(s) === 2 }),
    { choice: [
      OPT("Tell her the split, exactly.", [
        ME((s) => "\"" + cap(SPLITW(VSPLIT(s))) + ". Not rounded.\""),
        SU((s) => VTHANK[VI(s)]),
        ADD("q_sunny_gain", 3)]),
      OPT("Knock a few seconds off it.", [
        ME((s) => "\"" + cap(SPLITW(VSPLIT(s) - 7)) + ".\""),
        SU("\"The watch says something else.\" She isn't cross. She waits for the real one, and you give it to her.")]),
      OPT("Say nothing, and let her swim.", [
        N("She swims. The next length is a second quicker, and then a second slower, the way lengths are.")])
    ] },
    N((s) => VCLOSE[VI(s)]),
    { exit: "sunny" },

    { label: "end" },
    ADD("q_sunny_n", 1), SET("q_sunny_t_prev", (s) => s.day),
    NOTE("sunny", "Morning training from the boathouse slip at half past five, you in the tender with her stopwatch: the real split, every time."),
    { time: 80 }
  ]
});

// ═══════════════ 2→3 · Der Morgen der Überquerung (Samstag, 05:30) ═══════════════
const STEER = (n) => ADD("q_sunny_st", n);
const FORM_KISS = [
  N("Then she lets go of the buoy, hauls herself up the side of the tender and kisses you on the cheek, wet and salty and quick, and drops back into the water.", { when: (s) => !ROUTE(s) && !HOSTED(s) }),
  N("Then she lets go of the buoy, hauls herself up the side of the tender and kisses you properly, salt and all, and drops back into the water laughing.", { when: (s) => ROUTE(s) && !HOSTED(s) }),
  N("She holds on to the side of the tender and kisses you on the cheek, wet and salty. It goes on a beat longer than a kiss on the cheek usually does. Then she lets go.", { when: (s) => HOSTED(s) && !ROUTE(s) }),
  N("She holds on to the side of the tender and kisses you, salt and all, and stays there with her forehead against yours a beat longer than anybody hanging off a boat needs to. Then she lets go.", { when: (s) => HOSTED(s) && ROUTE(s) })
];
const FORM_WATCH = [
  N("You lift the stopwatch off your neck to give it back."),
  SU("\"Keep it. You're better at it than me.\""),
  N("She folds your fingers over it with her own wet hand, and doesn't take it back.")
];
scene("q_sunny_race", {
  background: "commons_room",
  steps: [
    { when: STORMY, jump: "storm" },
    { goto: "boathouse", travel: 15 },
    { show: "sunny" },
    N("Saturday, a quarter to six. The bay lies flat and gray under a sky going white at the edges, and the boathouse slip is crowded for the first time since you've known it."),
    N("It's the morning of the Cup final. Down here on the slip, nobody mentions it.", { when: (s) => s.day === 20 }),
    // Noor mit der Startliste
    { show: "noor", when: UP("noor") },
    N("Noor stands at the top of the slip in her black jacket, with a clipboard, a pencil, and a stopwatch of her own on a ribbon.", { when: AND(UP("noor"), NOOR_KNOWN) }),
    N("At the top of the slip stands a girl you don't know, very upright, with a clipboard, a pencil, and a stopwatch on a ribbon.", { when: AND(UP("noor"), NOT(NOOR_KNOWN)) }),
    NO("\"Noor Al-Sayed. Her roommate. Today, her timekeeper.\"", { when: AND(UP("noor"), NOT(NOOR_KNOWN)) }),
    IF(AND(UP("noor"), NOT(NOOR_KNOWN)), MET("noor", "Noor Al-Sayed")),
    NO((s) => "\"The start list.\" She holds it up. One name: S. ALDANE. \"" + AT_PAST(s) + ", by my watch and yours. We set them together. Now, please.\"", { when: UP("noor") }),
    N("You set the watches together, hers and Sunny's, to the second.", { when: UP("noor") }),
    // Baylee mit dem Handtuch
    { show: "baylee", when: UP("baylee") },
    N("Baylee has the towel over his arm already. He nods at you once, which is a great deal.", { when: UP("baylee") }),
    // Saoirse auf dem Dach
    { show: "saoirse", when: UP("saoirse") },
    N("On the ridge of the boathouse roof, barefoot, with a mug, sits Saoirse.", { when: AND(UP("saoirse"), MT("saoirse")) }),
    N("On the ridge of the boathouse roof, barefoot, with a mug, sits a red-haired girl you've seen about the harbor.", { when: AND(UP("saoirse"), NOT(MT("saoirse"))) }),
    SAO("\"Go on, so! I've the best seat in the house and I want a show, pet.\"", { when: UP("saoirse") }),
    // Hinausrudern
    N("You row Sunny out round the point. She sits in the bow with her goggles round her neck and says nothing at all."),
    // Noor, Baylee und Saoirse bleiben am Slip: die Bühne gehört an der Landzunge nur Sunny
    { clear: true },
    { bg: "lighthouse" },
    { time: 20 },
    N("Lighthouse Rock is a black knuckle off the end of Mulligan Point, with the light above it and the gulls on it, and the bay laid out beyond like a long gray table."),
    SU("\"Right side. Boat's length. Arm straight up when I'm on line.\" She slides into the water beside the rock. \"And Rowan. The truth.\"", { when: NOT(HOSTED) }),
    SU("\"Right side. Boat's length. Stay close.\" She slides into the water beside the rock and holds on to it, quite still.", { when: HOSTED }),
    { run: (s) => { s.minutes = Math.max(s.minutes, AT(s)); s.vars.q_sunny_st = 0; } },
    N((s) => "At " + HHMM(AT(s)) + " by the watch she lets go of the rock."),
    // ── Abschnitt 1: die Landzunge ──
    N("Off the point the water is nearly still: Noor's slack water, to the minute. The red buoy off the slip is a speck a long way ahead, just to the right of the boathouse roof, and she's swimming straight at it.", { when: F("q_sunny_tide") }),
    N("Off the point the ebb is still running hard. You can feel it pulling the tender left, out toward open water, and Sunny is going with it. The red buoy is well to her right.", { when: NF("q_sunny_tide") }),
    { choice: [
      OPT("Arm straight up.", [
        N("She sees it on her next breath and keeps on, straight as a rule.", { when: F("q_sunny_tide") }),
        IF(F("q_sunny_tide"), STEER(-6)),
        N("She sees it and swims on, straight on, and the tide carries her on with it, out and out, until you can see open water past her head.", { when: NF("q_sunny_tide") }),
        IF(NF("q_sunny_tide"), STEER(9))]),
      OPT("Arm out to the right.", [
        N("She turns a few degrees right on her next breath. The tide is quiet; she didn't need it, and it costs her a little.", { when: F("q_sunny_tide") }),
        IF(F("q_sunny_tide"), STEER(2)),
        N("She turns right, inside the buoy, and the ebb carries her down onto the line the way the captain said it would.", { when: NF("q_sunny_tide") }),
        IF(NF("q_sunny_tide"), STEER(-4))]),
      OPT("Arm out to the left.", [
        N("She turns left on her next breath, out toward the open sea, and you watch the boathouse roof slide away to the right of her."),
        STEER(12)])
    ] },
    // ── Abschnitt 2: Kabbelwasser, die Atemseite ──
    N("Mid-bay the wind gets up from the sea, and short chop slaps at the bow. Sunny is breathing to her right, toward you, and the tender has crept ahead of her shoulders."),
    { choice: [
      OPT("Drop back, level with her shoulders, a boat's length off.", [
        N("Every time she turns her head for air, there you are. She settles. Her stroke goes long again."),
        IF(F("q_sunny_side_good"), STEER(-6)), IF(NF("q_sunny_side_good"), STEER(-4))]),
      OPT("Pull ahead, so she can follow the boat.", [
        N("She follows the boat, straight into your wash, and comes up for air with a mouthful of it."),
        STEER(9)]),
      OPT("Row in close, so she can see you better.", [
        N("You come in close. She can see you better, and she can also see the oar, and she swims half a length wide of it."),
        STEER(2)])
    ] },
    // ── Bei zwei Dritteln: „Time?“ ──
    N("Two-thirds of the way across, she stops. She lifts her head, treads water and pushes her goggles up.", { when: NOT(HOSTED) }),
    SU("\"Time?\"", { when: NOT(HOSTED) }),
    N("Two-thirds of the way across, she stops. She lifts her head and treads water and looks at you in the boat. She doesn't ask.", { when: HOSTED }),
    { choice: [
      OPT("Tell her the number on the watch.", [
        { say: "rowan", text: SAY_SPLIT },
        { flag: "q_sunny_truth" },
        SU((s) => DIFF(s) > 2 ? "\"" + cap(WORDS(DIFF(s))) + ".\"" : "\"Right.\"", { when: NOT(HOSTED) }),
        N("She pulls her goggles down and goes, and you have never seen her swim like it. Nothing in her is saving anything.", { when: NOT(HOSTED) }),
        N("She nods, once, and goes. Her stroke doesn't change. It doesn't need to.", { when: HOSTED })]),
      OPT("\"You're on it.\"", [
        { flag: "q_sunny_lied" },
        N("She nods once and goes.")], { when: (s) => DIFF(s) > 2 }),
      OPT("\"Swim.\"", [
        { flag: "q_sunny_swim" },
        N("She laughs a mouthful of bay at you, and swims.")], { when: NOT(HOSTED) }),
      OPT("Point at the buoy and say nothing.", [
        { flag: "q_sunny_swim" },
        N("She looks where you're pointing, and goes.")], { when: HOSTED })
    ] },
    { when: RUIN, jump: "ruin" },
    // ── Abschnitt 3: das letzte Drittel, Gegenlicht ──
    N("The sun comes up over the point behind you and lays a sheet of glare across the bay. Ahead, a white mooring buoy sits well left of the red one, and Sunny has her head down, swimming hard at the white."),
    { choice: [
      OPT("Arm out to the right.", [
        N("She sees it on her next breath and swings right, onto the red buoy, without losing a stroke."),
        STEER(-6)]),
      OPT("Arm straight up.", [
        N("She swims on, straight at the white buoy. By the time she sees it's white, she's twenty yards wide."),
        STEER(9)]),
      OPT("Both arms crossed over your head.", [
        N("She stops dead and comes to the boat, wild-eyed. You point at the red buoy. She goes. It's the right buoy and the wrong way to say so."),
        STEER(6)])
    ] },
    { bg: "boathouse" },
    { time: 24 },
    { run: (s) => { s.vars.q_sunny_time = FINAL(s); } },
    N((s) => "She touches the red buoy off the boathouse slip. You stop the watch: " + CR.words(V(s, "q_sunny_time")) + "."),
    { when: HOSTED, jump: "vfin" },
    { when: F("q_sunny_lied"), jump: "lie" },
    { when: (s) => V(s, "q_sunny_time") <= OLD, jump: "under" },
    { jump: "over" },

    // ── Unter der alten Zeit: Noor schreibt an und zeichnet als Zeugin ──
    { label: "under" },
    N("She hangs on the buoy and looks at the watch in your hand, and for a long time she doesn't say anything at all."),
    ...FORM_KISS,
    { bg: "boathouse" },
    { show: "sunny" },
    { show: "noor", when: UP("noor") },
    N((s) => "Inside the boathouse " + (WIT(s) === "noor" ? "Noor" : WIT(s) === "saoirse" ? "Saoirse" : "Baylee") + " takes the chalk from the ledge under the Bay Crossing board and writes it at the bottom of the slate, under TAMSIN (17) and everyone after her: S. ALDANE, " + CR.fmt(V(s, "q_sunny_time")) + "."),
    N((s) => WIT(s) === "noor" ? "Then, in capitals that could be printed: WITNESS: N. AL-SAYED. She signs it as if it were a ruling." : "Then the word WITNESS, and a name, signed slowly."),
    CR.write((s) => V(s, "q_sunny_time"), WIT, false),
    ...FORM_WATCH,
    { flag: "q_sunny_under" }, IF(F("q_sunny_truth"), AFF("sunny", 2, "Told me the truth on the watch")), IF(NF("q_sunny_truth"), AFF("sunny", 2, "Was in the boat")),
    { jump: "done" },

    // ── Darüber: Sunny schreibt selbst an, mit „+ R.“ ──
    { label: "over" },
    N("She hangs on the buoy, looks at the watch in your hand, and laughs, properly, the whole laugh, with her forehead against the cold red side of it."),
    ...FORM_KISS,
    { bg: "boathouse" },
    { show: "sunny" },
    N((s) => "Inside the boathouse she takes the chalk from the ledge herself and writes it at the bottom of the slate: S. ALDANE, " + CR.fmt(V(s, "q_sunny_time")) + ". Then, after a moment: + " + INIT(s) + "."),
    SU((s) => { const n = V(s, "q_sunny_time") - OLD; return "\"For the man in the boat.\" She steps back from the board. \"" + cap(WORDS(n)) + (n === 1 ? " second" : " seconds") + ". Ask me again in spring.\""; }),
    CR.write((s) => V(s, "q_sunny_time"), "", true),
    ...FORM_WATCH,
    { flag: "q_sunny_over" }, IF(F("q_sunny_truth"), AFF("sunny", 2, "Told me the truth on the watch")), IF(NF("q_sunny_truth"), AFF("sunny", 1, "Was in the boat")),
    { jump: "done" },

    // ── Gelogen: sie merkt es am Ziel und sagt nichts mehr dazu ──
    { label: "lie" },
    N("She hangs on the buoy and holds out her hand for the watch. You give it to her. She presses the button that brings back the split, the one at two-thirds, and looks at it for a long time."),
    N("She doesn't say anything about it. Not then, and not on the way in."),
    { bg: "boathouse" },
    { show: "sunny" },
    N((s) => "Inside the boathouse she writes it on the board herself, small: S. ALDANE, " + CR.fmt(V(s, "q_sunny_time")) + ". Nothing after it."),
    CR.write((s) => V(s, "q_sunny_time"), "", false),
    SU("\"Thanks for the boat.\""),
    N("She hangs the stopwatch round her own neck and goes up the shingle at a walk."),
    { exit: "sunny" },
    AFF("sunny", -3, "Told me I was on it"),
    FEEL("sunny", "rowan", -1, "Lied to me on the watch"),
    NOTE("sunny", "Swam the bay crossing. At two-thirds she asked for the time, and you told her she was on it. She found the split on the watch at the buoy."),
    // O-151 (Spielgestalter „wie empfohlen“, wie der Entwurf in QUESTS.md und Tobias' Pryor-Weg): Skill ja, Form nein, −3
    QUEST.finish(ID),
    { time: 25 },
    { end: true },

    // ── Die Schulter gibt nach: Rowan zieht sie ins Boot ──
    { label: "ruin" },
    N("Fifty strokes on, her right arm comes over short. Then shorter. Then it doesn't come over at all, and she rolls onto her back with her left hand clamped on her right shoulder."),
    N("She doesn't shout. Sunny in trouble is short and calm and practical, and she lifts her left arm straight up out of the water: come to me."),
    { choice: [
      OPT("Bring the tender in alongside her and haul her in under the arms.", [
        N("You come in on her right, ship the oars and get both hands under her arms. She kicks, you pull, and she comes over the gunwale all at once, like a seal coming up onto a rock.")]),
      OPT("Get her hand onto the gunwale first, then pull her in.", [
        N("You put the gunwale under her good hand. She holds on. Then you get her under the arms and she comes over in one go, and lies in the bottom of the boat looking at the sky.")])
    ] },
    SU("\"Shoulder.\" Through her teeth. \"It's gone. Not broken. Gone. Row me in, Rowan.\""),
    N("You row her in. Nobody on the slip says anything. Noor writes something on her list and then, slowly, crosses it out.", { when: UP("noor") }),
    { bg: "boathouse" },
    { show: "sunny" },
    N("She sits on the slip in the towel with her right arm held against her, and looks out at the buoy she didn't reach."),
    SU("\"You were there.\" Not to you, quite. To the bay. \"You were right there.\""),
    N("You lift the stopwatch off your neck to give it back. She shakes her head."),
    SU("\"Keep it. I won't need it for a bit.\""),
    N("The nurse says later it's a sprain on top of the old thing: a sling for a fortnight, no pool, and no arguing. Sunny argues anyway, from the sling."),
    { flag: "q_sunny_ruin" }, AFF("sunny", 1, "Pulled me in"),
    LEARN("sunny_x_crossing_shoulder"),
    { jump: "done" },

    // ── Visitor-Fassung: Noor schreibt an; sie sieht zuerst ihn an, dann die Tafel ──
    { label: "vfin" },
    ...FORM_KISS,
    { bg: "boathouse" },
    { show: "sunny" },
    { show: "noor", when: UP("noor") },
    N((s) => "Inside the boathouse " + (WIT(s) === "noor" ? "Noor" : WIT(s) === "saoirse" ? "Saoirse" : "Baylee") + " takes the chalk from the ledge under the board and writes it at the bottom of the slate: S. ALDANE, " + CR.fmt(V(s, "q_sunny_time")) + ". Then WITNESS, and a signature."),
    CR.write((s) => V(s, "q_sunny_time"), WIT, false),
    N("Sunny looks at you first. Then, after a moment, at the board."),
    ...FORM_WATCH,
    { flag: "q_sunny_v_race" },
    IF((s) => V(s, "q_sunny_time") <= OLD, { flag: "q_sunny_under" }),
    IF((s) => V(s, "q_sunny_time") > OLD, { flag: "q_sunny_over" }),
    { jump: "done" },

    { label: "done" },
    IF(NF("q_sunny_ruin"), LEARN("sunny_x_crossing_swum")),
    IF(NF("q_sunny_ruin"), NOTE("sunny", "Swam the bay crossing, Lighthouse Rock to the boathouse slip, with you in the boat and her watch round your neck. She told you to keep the watch.")),
    IF(F("q_sunny_ruin"), NOTE("sunny", "Her shoulder went in the last third of the bay crossing, and you pulled her into the boat. A sling for a fortnight. She left you her watch.")),
    QUEST.finish(ID),
    { time: 25 },
    { end: true },

    // ── Gewitter am Vorabend: Dünung, eine Woche später ──
    { label: "storm" },
    { goto: "boathouse", travel: 15 },
    { show: "sunny" },
    N((s) => "Saturday, a quarter to six. " + (STORM_EVE(s) === 2 ? "Thursday's storm is two nights gone" : "Last night's storm has gone through") + ", but the bay hasn't heard: a long gray swell is coming in round Mulligan Point and breaking white on Lighthouse Rock."),
    SU("\"No.\" She says it to the sea before she says it to you. \"Not in that. I'd tell anyone else no, so it's no.\"", { when: NOT(HOSTED) }),
    // neuer Termin zuerst: eine Woche später, außer der Samstag danach ist Tag 27 (dann Tag 34, zwei Wochen)
    { run: (s) => { s.vars.q_sunny_R = SAT_FROM(s.day + 7); if (F("q_sunny_tide")(s)) s.vars.q_sunny_at = Math.min(AT(s) + 6, 400); } },
    SU((s) => { const n = R(s) - s.day; return "\"" + (n === 7 ? "Next Saturday. Seven days" : "Not next Saturday; the captain wants his tender back for that one. The Saturday after. " + cap(WORDS(n)) + " days")
      + ". I'm going to hate every one of them, and every hour in them, and I'm telling you now so you know it isn't about you.\""; }, { when: NOT(HOSTED) }),
    N("She looks at the swell for a long time, quite still.", { when: HOSTED }),
    SU("\"Next Saturday, then. There is time.\"", { when: HOSTED }),   // als Wirt erst ab Tag 27: immer eine Woche
    SU((s) => "\"Noor's redone the sums already. " + cap(HHMM(AT(s))) + ". She did them in bed. In pen.\"", { when: AND(F("q_sunny_tide"), UP("noor")) }),
    { flag: "q_sunny_postponed" },
    N("She goes up the shingle at a walk, which for Sunny is a kind of shouting.", { when: NOT(HOSTED) }),
    N("She goes up the shingle at a walk.", { when: HOSTED }),
    { exit: "sunny" },
    { time: 15 }
  ]
});

// ═══════════════ Danach: „just to feel it“ (die echte Sunny ist zurück, Sunny-Lauf) ═══════════════
scene("q_sunny_feel", {
  background: "commons_room",
  steps: [
    { flag: "q_sunny_felt" },
    { goto: "boathouse", travel: 0 },
    { show: "sunny" },
    N("Half past five at the boathouse slip. Sunny is sitting at the foot of it with her feet in the water, and when she hears you on the shingle she stands up too fast and laughs at herself for it."),
    SU("\"Right side. Boat's length. You know.\""),
    { bg: "lighthouse" },
    N("You row her out to Lighthouse Rock, and she lets go of it when she wants to, and swims. She doesn't look at the watch, and you don't call any splits."),
    { bg: "boathouse" },
    N("She touches the red buoy off the slip and hangs on it, and looks back the way she came for a long time."),
    SU("\"Time?\""),
    { choice: [
      OPT("Tell her the number on the watch.", [
        ME("\"Twenty-three fifty-one.\""),
        SU("\"Twenty-three fifty-one.\" She tries it out. \"That one's mine. I was cold the whole way. I'd forgotten I'm always cold.\"")]),
      OPT("\"Does it matter?\"", [
        SU("\"Yeah, it does.\" She laughs, in the middle of it. \"Tell me anyway. Then it won't.\""),
        ME("\"Twenty-three fifty-one.\""),
        SU("\"There. Now it's mine.\"")])
    ] },
    AFF("sunny", 2, "Rowed me across again"),
    NOTE("sunny", "Swam the crossing again, just to feel it, with you in the boat. Twenty-three fifty-one, and cold the whole way."),
    { time: 85 }
  ]
});

// ═══════════════ Ereignisse ═══════════════
STORY.earlyWake = STORY.earlyWake || [];
STORY.earlyWake.push((s) => {
  try {
    fix(s);
    let m = null;
    if (RUN(s)) {
      if (STG(s) === 1 && DOW(s) === 6 && s.day >= L(s) && s.day !== 27) m = 330;
      else if (STG(s) === 2 && s.day === R(s)) m = 330;
      else if (SLOT(s)) m = 330;
    } else if (V(s, "q_sunny_feel_day") === s.day && NF("q_sunny_felt")(s) && FREE_MORN(s)) m = 330;
    else if (START_OK(s) && Q.ready(s, ID)) m = 345;
    if (m != null) s.vars.q_sunny_woke = s.day;
    return m;
  } catch (e) { return null; }
});
W.events = W.events || [];
W.events.push(
  // Vorher: Baylees Stunde, dienstags und donnerstags um vier im Becken (Sunny am Becken, Baylee da), nachdem Rowan gefragt hat
  { id: "ev_q_sunny_lesson", scene: "q_sunny_lesson", once: false, at: "pool", from: "15:55", to: "16:20",
    when: (s) => F("q_sunny_lesson_asked")(s) && NF("q_sunny_lesson_done")(s) && (DOW(s) === 1 || DOW(s) === 3) && s.day >= 9 && s.day <= 66
      && (V(s, "sunny_step") || 0) < 2 && HERE("sunny")(s) && UP("baylee")(s) && NOT_HOST("sunny")(s) },
  // Einstieg: am früh geweckten Morgen
  { id: "ev_q_sunny_start", scene: "q_sunny_start", from: "05:45", to: "06:30", when: (s) => WOKE(s) && START_OK(s) && Q.ready(s, ID) },
  { id: "ev_q_sunny_abel", scene: "q_sunny_abel", once: false, from: "05:30", to: "06:30",
    when: (s) => WOKE(s) && AT_STAGE(1)(s) && DOW(s) === 6 && s.day >= L(s) },
  { id: "ev_q_sunny_train", scene: "q_sunny_train", once: false, from: "05:30", to: "06:30",
    when: (s) => WOKE(s) && SLOT(s) && V(s, "q_sunny_t_day") !== s.day },
  { id: "ev_q_sunny_race", scene: "q_sunny_race", once: false, from: "05:30", to: "06:30",
    when: (s) => WOKE(s) && AT_STAGE(2)(s) && s.day === R(s) },
  { id: "ev_q_sunny_feel", scene: "q_sunny_feel", from: "05:30", to: "06:30",
    when: (s) => WOKE(s) && V(s, "q_sunny_feel_day") === s.day && NF("q_sunny_felt")(s) }
);

// ═══════════════ Gesprächsoptionen (99-talk-route.js, STORY.talkExtra) ═══════════════
STORY.talkExtra = STORY.talkExtra || [];
const OPTS = {};
OPTS.sunny = [
  { text: "\"Can I help with Baylee's lesson?\"", when: (s) => s.day >= 9 && s.day <= 66 && BOND(s, ID) >= 1 && NF("q_sunny_lesson_asked")(s) && NF("q_sunny_lesson_done")(s)
      && (V(s, "sunny_step") || 0) < 2 && UP("baylee")(s) && NOT_HOST(ID)(s),
    steps: [ME("\"Can I help with Baylee's lesson?\""),
      SU("\"You can! Tuesdays and Thursdays at four, shallow end. Bring nothing, say nothing, cheer at the end. That's the whole method.\""),
      { flag: "q_sunny_lesson_asked" }, { talk: true, time: 2 }] },
  { text: "\"Sunday, six o'clock, the harbor?\"", when: AT_STAGE(1),
    steps: [ME("\"Sunday, six o'clock, the harbor?\""),
      SU((s) => "\"Six o'clock " + WHEN(s, L(s)) + ". The captain, the tender, you. Wear something you don't mind getting wet.\""),
      { talk: true, time: 2 }] },
  { text: "\"How's the shoulder?\"", when: AND(AT_STAGE(2), NF("q_sunny_postponed")),
    steps: [ME("\"How's the shoulder?\""),
      SU("\"Clean. Ask me again tomorrow; I like saying it.\"", { when: (s) => !HOSTED(s) && SH(s) === 0 }),
      SU("\"Fine. Mostly. Ask the watch; it doesn't lie.\"", { when: (s) => !HOSTED(s) && SH(s) === 1 }),
      SU("\"It's fine for everything except the thing it's for.\" The grin comes a beat late. \"Saturday it'll be fine for that too.\"", { when: (s) => !HOSTED(s) && SH(s) >= 2 }),
      SU("\"It is better. Most mornings it is better.\"", { when: HOSTED }),
      SU((s) => { const d = NEXT_SLOT(s); return d ? "\"Training " + WHEN(s, d) + ", half past five.\"" : "\"No more training. Just Saturday.\""; }),
      { talk: true, time: 2 }] },
  { text: "\"How are you holding up?\"", when: AND(AT_STAGE(2), F("q_sunny_postponed")),
    steps: [ME("\"How are you holding up?\""),
      SU((s) => "\"" + cap(WORDS(Math.max(0, R(s) - s.day))) + " days. I've counted the hours as well. You don't want that number.\"", { when: NOT(HOSTED) }),
      SU("\"Well. There is time. Saturday will come.\"", { when: HOSTED }),
      { talk: true, time: 2 }] },
  // Verpasste Bootsstunde (Durchspielen 11.12.2026: vorher sagte niemand etwas, der Termin rückte nur still im Kalender)
  { text: "\"Sorry about Sunday.\"", when: AND(AT_STAGE(1), F("q_sunny_l_missed")),
    steps: [ME("\"Sorry about Sunday.\""),
      SU((s) => "\"The captain stood on the quay till half past six, counting to one. Then he went for his breakfast.\" She doesn't make a joke of it, which is worse. \"" + cap(WHEN(s, L(s))) + ", he says. He says he'll say it the once.\"", { when: NOT(HOSTED) }),
      SU((s) => "\"The captain waited. Then he went for his breakfast.\" A pause, exactly long enough. \"" + cap(WHEN(s, L(s))) + ", then. There is time.\"", { when: HOSTED }),
      { unflag: "q_sunny_l_missed" }, { talk: true, time: 2 }] },
  { text: "\"Sorry about Saturday.\"", when: AND(AT_STAGE(2), F("q_sunny_r_missed")),
    steps: [ME("\"Sorry about Saturday.\""),
      SU((s) => "\"I sat on Lighthouse Rock till half past six. No boat, no swim. " + cap(WHEN(s, R(s))) + ". Be in the boat.\""),
      { unflag: "q_sunny_r_missed" }, { talk: true, time: 2 }] },
  // Verpasst Rowan den Morgen danach, kann er wieder fragen (q_sunny_feel_day liegt dann zurück)
  { text: "\"Do you remember the crossing?\"", when: (s) => F("memories_back_sunny")(s) && F("q_sunny_v_race")(s) && NF("q_sunny_felt")(s)
      && !(V(s, "q_sunny_feel_day") >= s.day),
    steps: [ME("\"Do you remember the crossing?\""),
      SU("\"…Like something I dreamed.\" She frowns at it. \"I remember the water. I don't remember being cold. I'm always cold. I remember you in the boat.\""),
      SU("\"Row me across again? Not for the board. Just to feel it.\""),
      SU("\"Tomorrow. Half past five, the slip.\"", { when: NF("q_sunny_feel_asked") }),
      SU("\"Tomorrow, then. Half past five. I sat on that slip for an hour last time, and I'm not doing it twice.\"", { when: F("q_sunny_feel_asked") }),
      { flag: "q_sunny_feel_asked" }, SET("q_sunny_feel_day", (s) => s.day + 1), { talk: true, time: 3 }] }
];
OPTS.sunny.push(
  { text: "\"About the crossing…\"", when: AND(F("q_sunny_lapsed"), NF("q_sunny_lapsed_told")),
    steps: [ME("\"About the crossing…\""),
      SU("\"Captain Stroud's given up on you, and I've given up on Sundays.\" She says it lightly. It isn't. \"Spring, then. With a boat. Not alone; I promised.\"",
        { when: (s) => !HOSTED(s) && V(s, "q_sunny_lapsed") === 1 }),
      SU("\"I swam it. The captain rowed me, before the ferry.\" She doesn't look at you while she says it. \"Twenty-four oh-three. I didn't put it on the board. It didn't feel like mine.\"",
        { when: (s) => !HOSTED(s) && V(s, "q_sunny_lapsed") === 2 }),
      N("She holds out her hand. You lift the stopwatch off your neck and give it back, and she hangs it round her own without a word.",
        { when: (s) => !HOSTED(s) && V(s, "q_sunny_lapsed") === 2 && TN(s) >= 1 }),
      SU("\"No boat, then. There is time. There is always spring.\"", { when: (s) => HOSTED(s) && V(s, "q_sunny_lapsed") === 1 }),
      SU("\"The captain rowed me. It went well.\" She waits, exactly long enough. \"You were not in the boat. We had agreed that you would be.\"",
        { when: (s) => HOSTED(s) && V(s, "q_sunny_lapsed") === 2 }),
      IF((s) => V(s, "q_sunny_lapsed") === 2, AFF("sunny", -2, "Wasn't in the boat")),
      IF((s) => V(s, "q_sunny_lapsed") === 1, AFF("sunny", -1, "Never turned up for the boat")),
      { flag: "q_sunny_lapsed_told" }, { talk: true, time: 2 }] });
OPTS.noor = [
  { text: "\"Could you work out the tide at the headland for Sunny's crossing?\"", when: (s) => AT_STAGE(1, 2)(s) && NF("q_sunny_noor_asked")(s) && s.day < R(s) && UP("noor")(s),
    steps: [ME("\"Could you work out the tide at the headland for Sunny's crossing?\""), { scene: "q_sunny_noor" }] }
];
STORY.talkExtra.push((id) => OPTS[id] || null);

// ═══════════════ Kalender (nur feste Termine, die Rowan kennt) ═══════════════
const DX = (window.ppDatesExtra = window.ppDatesExtra || []);
const NEXT_LESSON = (s) => { if (!F("q_sunny_lesson_asked")(s) || F("q_sunny_lesson_done")(s)) return null;
  let d = s.day + (s.minutes >= 16 * 60 + 20 ? 1 : 0); while (DOWOF(d) !== 1 && DOWOF(d) !== 3) d++; return d <= 66 ? d : null; };
DX.push(
  { day: NEXT_LESSON, at: "16:00", short: "Baylee's lesson", title: "Pool, shallow end: Baylee's swimming lesson with Sunny", place: "pool",
    known: (s) => !!NEXT_LESSON(s) },
  { day: (s) => AT_STAGE(1)(s) ? L(s) : null, at: "06:00", short: "Boat lesson", title: "Harbor: Captain Stroud shows you how to escort a swimmer", place: "harbor",
    known: AT_STAGE(1) },
  { day: (s) => NEXT_SLOT(s), at: "05:30", short: "Morning training", title: "Boathouse slip: Sunny's training, you in the tender with her watch", place: "boathouse",
    known: (s) => !!NEXT_SLOT(s) },
  { day: (s) => AT_STAGE(1, 2)(s) ? R(s) : null, at: (s) => String(AT(s) / 60 | 0).padStart(2, "0") + ":" + String(AT(s) % 60).padStart(2, "0"),
    short: "Bay Crossing", title: "Lighthouse Rock to the Boathouse slip: Sunny swims the crossing, you in the boat", place: "boathouse",
    known: AT_STAGE(1, 2) },
  { day: (s) => V(s, "q_sunny_feel_day") || null, at: "05:30", short: "The crossing again", title: "Boathouse slip: Sunny swims the crossing again, just to feel it", place: "boathouse",
    known: (s) => !!V(s, "q_sunny_feel_day") && NF("q_sunny_felt")(s) }
);
})(defineWorld, defineScene);
</script>
