<script>/* 71-q-tobias.js */
// ══════════════════════════════════════════════════════════════════════════════════════════════════════════════════
// QUEST „Keeley“ (Tobias Crowe; QUESTS.md › Tobias, Bauregeln „Bau einer Quest“; Rahmen 70-quests.js).
// Tobias will seiner Schwester Keeley Geld für eine Klassenfahrt schicken, sauberes. Unterwegs: Leo Ruiz' Deck ist weg, Enzo Bassi
// hat die Monster im Glaskasten, Nell Fairweather hat es ihm für drei Münzen gebracht. Vom Nehmen für sich zum Nehmen für andere.
//
// VORAUSSETZUNG tobias_e2 („The whole rule“, Bibel; nur hier gebaut): Szene q_tobias_e2, Tag 9–39 (vor Brants Fall, Tag 40), nachts
//   auf der Bungalowreihe, ab Zuneigung 30: Tobias kommt hinter Bungalow 5 hervor, eine Karte in der Hülle (Kanon tobias_6).
//   Schweigen (q_tobias_e2 = "quiet") oder einmal mithelfen ("helped") → Flag tobias_e2_done. Wer mit Personal droht ("grass"):
//   tobias_dislike_4, kein e2, die Quest beginnt nie. Danach: einmal den Boxsack halten im Gym (q_tobias_spar, Gesprächsoption).
// ABLAUF (Stufen über STORY.quest.stage; Termine aus dem Starttag d0, Sperrtage NO_DAY):
//   Start  q_tobias_start: Werktagnachmittag (14:00–16:45, Cati am Schalter) auf der Karte am Haupttor. Cati bringt Tobias einen
//          weitergeleiteten Brief. Keeley schreibt von allem und fragt um nichts; zwischen den Zeilen eine Klassenfahrt für 45 Bucks,
//          „not bothered anyway“. Erster Gedanke: Ashtons Manschettenknöpfe auf der Terrassenmauer (nie das Wort „Liste“). Drei Wege:
//          „It has to be clean.“ (clean) · Geld anbieten (money; abgelehnt, als Darlehen nimmt er zehn, zurück an der Post oder beim
//          nächsten Ansprechen, q_tobias_loan_back) · nichts sagen (silent: er geht; am nächsten Tag q_tobias_cufflinks, die Knöpfe liegen
//          wieder auf Ashtons Kissen; liegt die Fähre schon dann, rückt der Plan eine Woche, REPLAN_SILENT). In jedem Weg nennt er „Keeley“.
//          Ziel: 100 SC bis zur Montagspost (50 Bucks am Schalter, Catis Kurs 2:1; 40 hat er diesen Monat schon geschickt).
//          Termine (PLAN_DAYS, O-303): erste Schicht am ersten freien Wochenende höchstens 14 Tage nach dem Start; ist dort nur der Sonntag
//          frei (Samstage 20, 27), die Sonntagsfassung (q_tobias_sun): keine Fähre, Netze und danach Flicken auf dem Netzgrün (q_tobias_mend,
//          25 + 20 SC, Hallenböden dann 75). Stand Mi/Fr der Woche danach, Post am Montag (gesperrt: Dienstag) acht Tage nach den Netzen.
//   0→1    Schicht 1, Samstag A 07:00 am Academy-Fähranleger: Fähre entladen mit Abel, dann Kisten für Ox am Fischmarkt (50 SC).
//   1→2    Schicht 2, Sonntag B = A+1 08:00 am Hafen: Netze für die Kalloway-Schwestern (25 SC). Leo auf der Kaimauer mit der leeren
//          Box „LEO“, Luz beendet seine Sätze; Tobias hört zu und steht auf. Verpasst: Tobias erzählt es (q_tobias_leo_told).
//   2→3    Der Stand: Mittwoch SW (oder Freitag SF) 19:00–22:00, Enzos Stand am Hafen. Leos Monster im Glaskasten, das L. Rowan kann
//          Enzo ablenken (Tobias liest den Zettel am Klemmbrett: „N. – 3“, Hinweis note). Verpasst: q_tobias_stand_told.
//   3→4    Die Spur, Spurtag T (nächster freier Sa/So; nie ein Night-Market-Samstag oder eine Story-Nacht, nightOk, weil Nell-Abend und
//          Zollhof-Nacht am selben Tag liegen): Tobias geht mit (Begleiter, follow_tobias; Fundstellen und Bram erst dann). Fundstellen: die Kaimauer (Bonbon-
//          papier von De Wit's, 08–18), Bram in der Bäckerei (nur vormittags, bis 11:45: „Half past nine. The Fairweather girl.“),
//          die Außentreppe der Netzloft (Leos blaue Murmel, 08–19). Raten, wer: falsch kostet eine halbe Stunde, richtig = das
//          Mädchen über der Netzloft. Verpasst: Tobias findet sie allein, Dämmerung am Tag danach (N = T+1, sonst nächste freie Nacht).
//   4→5    Nell (Tag N, 19:00–21:30, Fishermen's Row): auf dem Dach der Netzloft mit der Dose. Wahl: zu Constable Pryor (pryor:
//          Tobias geht, Ende ohne Form, Zuneigung −6, QUEST.finish) · laufen lassen, Enzo nehmen (enzo) · Nell macht mit (nell).
//          Verpasst: ein zweiter Abend gleich danach (q_tobias_nell_late), sonst erledigt Tobias alles allein (Verfall).
//   5→6    Der Beweis, Nacht N 22:15–23:15 am Zollhof: Pixel-Oberfläche STORY.lockup (71-q-tobias-lockup.js). Nichts genommen, nur
//          abgeschrieben; Tobias streicht jedes „N.“. Verpasst: er geht allein (proof_alone); nichts Brauchbares: er geht die Nacht darauf
//          noch einmal allein (proof_again). In beiden Fällen gibt er Rowan die Abschrift beim nächsten Ansprechen (q_tobias_pages_told,
//          Flag q_tobias_pages); erst damit gibt es die Übergabe-Optionen. Danach Schlaf.
//   6→7    Übergabe ab N+1 (sieben Tage): Gesprächsoption bei Dex, Mika oder Dot. Enzo gibt Leos Deck und alles „Gefundene“ zurück
//          (STORY.glasscase.clear). Verpasst: Tobias gibt es Dex selbst (hand = "self").
//   7      Leo zurück (Tag ≥ H, wo Leo steht): das Deck lose, Leo zählt es in seine Box mit dem Filzstift-LEO, er will sofort spielen; ohne kleinen Gigantisaur kein King
//          Trex. Kennt Rowan Baylees Deck: Baylee holen, er gibt Leo wortlos einen (Deck leo_trex). Optional ein Spiel ohne Einsatz.
//   Post   Montag P (gesperrt: Dienstag; Ersatz der Tag danach) 14:00–16:45 am Campus Store: die Postanweisung, drei Zeilen („For the trip. Go on. — T.“),
//          danach „Rest's spoken for“; am Morgen darauf (frühestens nach dem Nell-Abend, nie auf dem Pryor-Weg) liegt in Nells Dose mehr
//          Geld (STORY.glasscase.fill). Verpasst: allein (Darlehen dann über q_tobias_owed).
//   Form   Sind Post und Leo erledigt (oder allein erledigt): q_tobias_form auf dem Campus. Der Schlüssel zu Enzos Kassette in
//          Rowans Tasche („Key to Enzo's Cash Box“), QUEST.finish (Skill „Light Fingers“).
// VERFALL (STORY.earlyWake, nie eine Weckzeit): jeder verpasste Termin hat einen Ersatz (s. o.); verpasst Rowan auch die Dämmerung
//   bei Nell auch am zweiten Abend, erledigt Tobias alles allein: still QUEST.fail mit q_tobias_lapsed (q_tobias_lapsed_talk gibt Darlehen
//   und Murmel zurück). Kein Termin liegt auf NO_DAY; Nell-Abend und Zollhof-Nacht nie auf einem Markt-Samstag oder in BUSYNIGHT.
// GELESEN: tobias_e2_done, met_*, Zuneigung (DATA.startAff + aff_*), KNOWS (tobias_6, baylee_deck, baylee_4, nell_*, enzo_x_buys_from_nell),
//   t8_enzo_returned (94-town-d.js: Enzo versprach, von Nell nur noch Muscheln zu kaufen; Nell und Rowan sagen es), STORY.glasscase,
//   STORY.lockup, STORY.talkHelp.place.
// NEUE FLAGS/VARS: tobias_e2_done, q_tobias_ + e2 (quiet|helped|grass), e2_seen, spar, d0, A, B, sun, P, SW, SF, T, N, H, way (clean|money|
//   silent), loan, sum, cuff, r1, r2, leo_seen, leo_told, stand, stand_told, note, c_wall, c_bram, c_stair, wrong, deduced,
//   found_alone, nell_late, route (pryor|enzo|nell), yard, proof_alone, proof_again, pages, hand (dex|mika|dot|self), leo_back, baylee,
//   leo_duel, post, share, loan_back, tin_seen, nell_tin, form, lapsed, lapsed_told, cold.
// NEUE FAKTEN: data/knowledge/k89-q-tobias.json. NEUER GEGENSTAND: „Key to Enzo's Cash Box“ (sprites-items.js). DECK: leo_trex.
// NEU AUF DER KARTE: Enzos Glaskasten mit Kassette, Nells Dose auf dem Dach der Netzloft (71-q-tobias-case.js).
// ══════════════════════════════════════════════════════════════════════════════════════════════════════════════════
(function(world, scene){
const W = STORY.world, Q = STORY.quest, GC = STORY.glasscase, LK = STORY.lockup;
const ID = "tobias";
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
const TO = (t, o) => Object.assign({ say: "tobias", text: t }, o || {});          // Tobias und Abel sind immer bekannt (Mundart-Prüfung erkennt so den Sprecher)
const CA = (t, o) => SAY("cati", t, o);
const AB = (t, o) => Object.assign({ say: "abel", text: t, alias: "The captain" }, o || {});
const OX = (t, o) => SAY("tomasz", t, o);
const AD = (t, o) => SAY("ada", t, o);
const LE = (t, o) => SAY("leo", t, o);
const LU = (t, o) => SAY("luz", t, o);
const EN = (t, o) => SAY("enzo", t, o);
const NE = (t, o) => SAY("nell", t, o);
const DO = (t, o) => SAY("dot", t, o);
const BR = (t, o) => SAY("bram", t, o);
const DX = (t, o) => SAY("dex", t, o);
const MK = (t, o) => SAY("mika", t, o);
const BA = (t, o) => SAY("baylee", t, o);
const RUN = (s) => Q.running(s, ID);
const STG = (s) => Q.stage(s, ID);
const AT_STAGE = (...n) => (s) => RUN(s) && n.indexOf(STG(s)) >= 0;
const MIN = (h, m) => h * 60 + (m || 0);
const NOT_HOST = (id) => (s) => { try { return !!(s.flags || {})["memories_back_" + id]
  || !(s.day >= 27 && typeof STORY.visitorHost === "function" && STORY.visitorHost(s) === id); } catch (e) { return true; } };
const UP = (id) => (s) => !(s.flags || {})[id + "_hollowed"] && NOT_HOST(id)(s);
const DAYS_ = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const DOW = (d) => ((d - 1) % 7 + 7) % 7;                       // 0 = Montag (Tag 1)
const DAYNAME = (d) => DAYS_[DOW(d)];
// „Wednesday“ bis sechs Tage voraus, „Wednesday week“ ab sieben (Gegenlesen 15.12.2026: Termine liegen nach Sperrtagen bis zu zwei Wochen weg)
// „Tuesday fortnight“ ab vierzehn Tagen (Startfenster bis 14 Tage, O-303)
const WHEN = (s, d) => d === s.day ? "today" : d === s.day + 1 ? "tomorrow" : d - s.day >= 14 ? DAYNAME(d) + " fortnight" : d - s.day >= 7 ? DAYNAME(d) + " week" : DAYNAME(d);
const CAP = (t) => t.charAt(0).toUpperCase() + t.slice(1);
const MAP = () => { try { return typeof CMAP !== "undefined" && CMAP && CMAP.A ? CMAP.A.id : null; } catch (e) { return null; } };
const BASEMAP = () => String(MAP() || "").replace(/__\d+$/, "");
const AFFN = (s, id) => { const A = (typeof DATA !== "undefined" && DATA && DATA.startAff) || {}; return (A[id] != null ? A[id] : A["default"] != null ? A["default"] : 8) + (Number((s && s.vars || {})["aff_" + id]) || 0); };
const PLACE = (id, s) => { try { return STORY.talkHelp.place(id, s); } catch (e) { return null; } };
const IN_WIN = (s, a, b) => s.minutes >= a && s.minutes < b;
const MET_ = (id) => (s) => !!(s.flags || {})["met_" + id];
const COMMONS = ["commons_beach", "commons_room", "commons_kitchen", "commons_laundry", "commons_shore", "bonfire_pit"];
const IN_COMMONS = (s) => COMMONS.indexOf(s.location) >= 0;
const CAMPUS_ = ["campus_west", "campus_core", "campus_east", "campus_sw", "commons", "gate", "spectral", "south_walk", "cliff_walk", "headland", "breakwater"];
const ON_CAMPUS = (s) => { const m = MAP(); if (!m) return IN_COMMONS(s);
  const C = (STORY.weekday && STORY.weekday.CAMPUS) || CAMPUS_; let id = m, n = 0;
  try { while (CMAP.D.maps[id] && CMAP.D.maps[id].inside && CMAP.D.maps[id].out && n++ < 4) id = CMAP.D.maps[id].out[0]; } catch (e) {}
  return C.indexOf(String(id).replace(/__\d+$/, "")) >= 0; };
const KEY = "Key to Enzo's Cash Box";
const HAS_MARBLE = (s) => ((s.items || {})["Leo's Blue Marble"] || 0) > 0;
const OWED = (s) => !!((s.vars || {}).q_tobias_loan) && !(s.flags || {}).q_tobias_loan_back;

// ═══════════════ Tage ═══════════════
// Keine Termine an: 19/20 (Cup), 23 (Sturm), 26/27 (die Nacht an der Tür), 29 (Versammlung), 33 (Tryouts), 40 (Brants Fall),
// 47–49 (Zwischenprüfungen), 52, 54 (Night of Masks), 60/61 (Sturm, Tafel), 66. Start nicht an 18 (Inyas Party) und diesen Tagen.
const NO_DAY = new Set([19, 20, 23, 26, 27, 29, 33, 40, 47, 48, 49, 52, 54, 60, 61, 66]);
const NO_START = new Set([18].concat(Array.from(NO_DAY)));
const okDay = (d) => !NO_DAY.has(d);
// Nächte, die Nell (Dämmerung) und der Zollhof (22:15–23:55) nicht bekommen dürfen (Gegenlesen 15.12.2026): Night-Market-Samstage (Enzo
// steht bis 23:30 am Stand, Nell auf dem Markt; 94-town-0.js MARKET) und Nächte mit fester Szene der Hauptgeschichte (Viktors Ruinen 15/17,
// Geisterwache Tag 22, Tür von Zimmer 9 Tag 25; vgl. BUSYNIGHT in 71-q-freddie.js).
const MKT_DAYS = [6, 20, 34, 48, 62, 76, 90, 104, 111, 125, 139, 153, 167, 181, 195, 209];
const BUSYNIGHT = new Set([15, 17, 22, 25]);
const nightOk = (d) => okDay(d) && MKT_DAYS.indexOf(d) < 0 && !BUSYNIGHT.has(d);
const nextDow = (from, dw) => { let d = from; while (d < from + 35 && (DOW(d) !== dw || !okDay(d))) d++; return d; };
// Spurtag: Samstag oder Sonntag, an dem auch der Abend (Nell) und die Nacht (Zollhof) frei sind
const nextWeekend = (from) => { let d = from; while (d < from + 21 && (DOW(d) < 5 || !nightOk(d))) d++; return d; };
// Startfenster (O-303, Auftrag 15.12.2026: keine Totzeit an Tag 13–29 und 40–49): Die erste Schicht liegt am ersten freien Wochenende
// höchstens 14 Tage nach `base`. Samstag A (Fähre und Ox) mit Sonntag B = A+1 (Netze), wenn beide frei sind; ist nur der Sonntag frei
// (Samstage 20 und 27), die Sonntagsfassung A = B = Sonntag: Netze, danach Flicken mit den Kalloways auf dem Netzgrün (die Fähre fährt nur
// mittwochs und samstags, Ox steht sonntags nicht am Fischmarkt).
const FIRST = (base) => { for (let d = base + 1; d <= base + 14; d++) {
    if (DOW(d) === 5 && okDay(d) && okDay(d + 1)) return { A: d, B: d + 1, sun: 0 };
    if (DOW(d) === 6 && okDay(d)) return { A: d, B: d, sun: 1 }; }
  return null; };
// Stand: Mittwoch und Freitag der Woche nach den Netzen; SW der erste freie, SF der zweite (oder derselbe); beide gesperrt: Woche darauf
const STAND = (B) => { for (let w = B + 3; w < B + 31; w += 7) { const ds = [w, w + 2].filter(okDay); if (ds.length) return { SW: ds[0], SF: ds[ds.length - 1] }; }
  return null; };
// Post: Montag acht Tage nach den Netzen, ist er gesperrt der Dienstag (Ersatz jeweils der Tag danach, wenn frei)
const POSTDAY = (B) => { for (let d = B + 8; d < B + 36; d++) if (DOW(d) <= 1 && okDay(d)) return d; return null; };
// Der ganze Plan ab Starttag d0 (pünktlicher Weg; Ersatztermine rechnen dieselben Helfer später nach). null: an d0 kein Start.
const PLAN_DAYS = (d0) => { const f = FIRST(d0); if (!f) return null; const st = STAND(f.B), P = POSTDAY(f.B); if (!st || !P) return null;
  const T = nextWeekend(st.SW + 1); return nightOk(T) ? Object.assign({ P, T }, f, st) : null; };
const D = (s, k) => V(s, "q_tobias_" + k) || 0;
const E2 = (s) => !!(s.flags || {}).tobias_e2_done;
const START_DAY_OK = (s) => s.day >= 10 && DOW(s.day) <= 4 && !NO_START.has(s.day) && !!PLAN_DAYS(s.day)
  && (DOW(s.day) !== 4 || !!PLAN_DAYS(s.day + 1));   // Freitag: auch der Schweige-Weg (REPLAN_SILENT) findet ein Wochenende
// Rowan sitzt auf der Karte am Haupttor (Campus Store, Fähranleger, Rare Hall davor)
const AT_GATE = () => BASEMAP() === "gate";
const AT_HARBOUR = () => MAP() === "harbour";
const AT_ROW = () => MAP() === "fishers_row";
const SUM = (s) => D(s, "sum");
const ONES = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen",
  "sixteen", "seventeen", "eighteen", "nineteen"], TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
const WORD = (n) => { n = Math.max(0, Math.round(n)); if (n >= 100) return n === 100 ? "a hundred" : "a hundred and " + WORD(n - 100);
  return n < 20 ? ONES[n] : TENS[Math.floor(n / 10)] + (n % 10 ? "-" + ONES[n % 10] : ""); };
const SUNV = (s) => !!D(s, "sun");   // Sonntagsfassung der ersten Schicht (keine Fähre)
const NETDAY = (s) => D(s, "B") || D(s, "A") + 1;
// Leos Deck verschwand am Samstag vor dem Netztag (um halb zehn auf der Kaimauer); wie weit das zurückliegt, je nach Tag der Rede
const LOSTAGO = (s) => { const d = s.day - (NETDAY(s) - 1), k = Math.floor((d - 1) / 7) + 1;
  return k <= 1 ? (d < 7 ? "Saturday" : "last Saturday") : k === 2 ? "Saturday before last" : (["three", "four", "five"][k - 3] || "a lot of") + " Saturdays back"; };
// Hallenböden unter der Woche: Tobias' Anteil über die Schichten hinaus (ohne Fähre und Ox fünfundsiebzig, jeden Abend)
const GOAL = 100, FLOORS = (s) => SUNV(s) ? 75 : 45;
// „Monday“/„Monday week“/„Tuesday fortnight“ vom heutigen Tag aus (P ist ein Montag oder, wenn der gesperrt ist, der Dienstag)
const POSTWORD = (s) => WHEN(s, D(s, "P"));
const ASHTON = (s) => !!(s.flags || {}).met_ashton;

// Pläne beim Start festlegen (base: erster Tag, an dem die erste Schicht frühestens sein darf, minus eins; FIRST/STAND/POSTDAY oben)
const PLAN_FROM = (s, base) => { const v = s.vars, f = FIRST(base);
  if (!f) return;   // kommt nicht vor: der Start prüft PLAN_DAYS, das Schweigen rückt höchstens einen Tag
  const st = STAND(f.B);
  v.q_tobias_A = f.A; v.q_tobias_B = f.B; v.q_tobias_sun = f.sun; v.q_tobias_P = POSTDAY(f.B);
  v.q_tobias_SW = st.SW; v.q_tobias_SF = st.SF; };
const PLAN = { run: (s) => { s.vars = s.vars || {}; const v = s.vars, d0 = s.day;
  v.q_tobias_d0 = d0; PLAN_FROM(s, d0); v.q_tobias_sum = v.q_tobias_sum || 0; } };
// Weg „nichts sagen“: Rowan hört erst am Tag danach (Manschettenknöpfe) von den Schichten. Läge die erste Schicht schon dann (Start am
// Freitag), rückt der Plan auf das nächste freie Wochenende danach (Sonntagsfassung oder eine Woche; Gegenlesen 15.12.2026).
const REPLAN_SILENT = { run: (s) => { s.vars = s.vars || {}; if (D(s, "A") <= s.day + 1) PLAN_FROM(s, s.day + 1); } };
const SETT = { run: (s) => { s.vars = s.vars || {}; if (!s.vars.q_tobias_T) s.vars.q_tobias_T = nextWeekend(Math.max(s.day + 1, D(s, "SW") + 1)); } };
const EARN = (n) => ({ run: (s) => { s.vars = s.vars || {}; s.vars.q_tobias_sum = (s.vars.q_tobias_sum || 0) + n; } });

// ═══════════════ Anmelden ═══════════════
Q.def(ID, {
  title: "Keeley",
  start: "q_tobias_start",
  window: (s) => E2(s) && UP(ID)(s),
  cheat: (s) => {
    if (s.day < 30) s.day = 30;
    while (!START_DAY_OK(s) && s.day < 90) s.day++;
    s.minutes = MIN(15);
    s.flags = s.flags || {}; s.vars = s.vars || {};
    for (const id of ["tobias", "cati", "abel", "ada", "tomasz", "baylee", "dex", "mika", "dot", "bram", "ashton"]) s.flags["met_" + id] = true;
    s.flags.tobias_e2_done = true; if (!s.vars.q_tobias_e2) s.vars.q_tobias_e2 = "quiet";
    s.location = "main_gate";
  }
});
// Begleiter am Spurtag (follow_tobias): Ein Klick auf den mitgehenden Tobias spielt q_tobias_with. DATA.followers.tobias steht schon
// aus dem Gang zum Quad an Tag 2 ("d2walk_tobias", 46-day2-breakfast.js); hier wird daraus ein Getter, der nur am Spurtag umschaltet.
// (Gewöhnliche Klicks auf Tobias treffen Figuren mit eigener id wie "talk_tobias@…"; nur der Begleiter heißt "tobias".)
// Am Tag 2 gewinnt weiter d2walk_tobias (geprüft 15.12.2026); sein Tagesplatz ruht, solange er mitgeht. Begleiter-Zeilen an Orten gibt es nicht.
const WITH_ON = (s) => !!(s && s.flags && s.flags.follow_tobias && !s.flags.d2_walk && s.flags.q_tobias_trail_on) && RUN(s);
if (typeof DATA !== "undefined" && DATA && DATA.followers) {
  let before = DATA.followers.tobias || "d2walk_tobias";
  // Setter: spätere Zuweisungen (andere Dateien) ändern den gewöhnlichen Eintrag, statt still zu verpuffen oder im strict mode zu werfen
  Object.defineProperty(DATA.followers, "tobias", { enumerable: true, configurable: true,
    get: () => { try { return (typeof S !== "undefined" && WITH_ON(S)) ? "q_tobias_with" : before; } catch (e) { return before; } },
    set: (v) => { if (v) before = v; } });
}

// ═══════════════ Vorher: „The whole rule“ (Bibel tobias_e2) ═══════════════
const E2_NIGHTS = new Set([15, 17, 18, 19, 20, 23, 26, 27, 33, 40]);
scene("q_tobias_e2", {
  background: "commons_beach", endAt: "@stay",
  steps: [
    { flag: "q_tobias_e2_seen" },
    N("Late. The row is dark except for the bulb over Mama's door, and somebody in Bungalow 5 is snoring in two keys at once."),
    N("A shape comes round the back of Bungalow 5, low and quick, and stops dead when it sees you on the step. Hood up. It takes its hands out of its pockets first, empty, so you can see them."),
    { show: "tobias" },
    TO(`"Vance." Level. "You never saw me come round that corner, yeah?"`),
    { when: (s) => KNOWS(s, "tobias_6"), think: "Cards that go missing off Brant turn up on pillows. I'd heard that. I hadn't wondered who." },
    { when: (s) => !KNOWS(s, "tobias_6"), think: "There's a card in his hand. In a sleeve. He's not hiding it. He's waiting to see if I look." },
    { choice: [
      OPT("\"Saw what?\"", [
        TO(`"Good answer." He sits on the step below yours, the card still in his hand, and looks at the dark where the sea is.`),
        TO(`"Pillows are a good place for things." He looks at the dark window, not at you. "People look at their pillow, yeah? Never at who put it there."`),
        N("He gets up, goes back round the corner of Bungalow 5, and comes back a minute later with nothing in his hands at all."),
        SET("q_tobias_e2", "quiet"), AFF(ID, 2, "Kept his mouth shut")
      ], { hint: "Keep his secret" }),
      OPT("\"Next time, take me.\"", [
        TO(`"Next time's now." From his jacket he takes a card in a clean sleeve and holds it out. "Bunk along the back wall. Pillow. Don't read the name, then it ain't your business."`),
        N("Bungalow 5's back window is open a hand's width. It's easier than it should be. Slow breathing in the dark, and somebody talking about horses in his sleep. By the door, a made-up bed with a coil of rope on it and nobody in it. You put the card on the pillow at the back, face down, and come out the way you went in."),
        TO(`"Never made the floor creak once." Something close to approval. "Somebody taught you something, Vance."`),
        TO(`"Pillows are a good place for things." He looks at the dark window, not at you. "People look at their pillow, yeah? Never at who put it there."`),
        SET("q_tobias_e2", "helped"), AFF(ID, 3, "Lent a hand, once")
      ], { hint: "Lend a hand" }),
      OPT("\"Whose card is that?\"", [
        TO(`"Ain't mine." Flat. "That's all the answer there is tonight."`),
        { choice: [
          OPT("\"Fair.\"", [
            TO(`"It is fair. That's the whole point of it." He puts the card back in his jacket. "Night, Vance. You never saw a thing."`),
            SET("q_tobias_e2", "quiet"), AFF(ID, 1, "Let it go")
          ]),
          OPT("\"Maybe I should mention it to Teobalt.\"", [
            TO(`"You could." Very quiet. "Staff write it down. Then everybody knows who grassed, and the kid gets nothing back."`),
            N("He goes round the corner of Bungalow 5 without another word, and the snoring doesn't even change key."),
            SET("q_tobias_e2", "grass"), LEARN("tobias_dislike_4"), AFF(ID, -3, "Threatened to grass"),
            { exit: "tobias" }, { talk: true, time: 3 }, { end: true }
          ], { hint: "Staff" })
        ] }
      ])
    ] },
    { flag: "tobias_e2_done" }, LEARN("tobias_6"),
    NOTE(ID, "Somebody puts the cards Brant takes back on their owners' pillows at night. Tobias never says yes to it."),
    TO(`"Gym. Eleven, most days." He's already going. "Bring your hands. Bag needs holding, yeah?"`, { when: (s) => V(s, "q_tobias_e2") !== "grass" }),
    { exit: "tobias" },
    { talk: true, time: 5 }
  ]
});
scene("q_tobias_spar", {
  steps: [
    TO(`"Hold it. Not like that, it ain't a baby." He moves your hands without asking. "Lean in. Let it come to you."`),
    N("He hits the bag the way other people breathe: left, left, right, and the right comes through the canvas into your shoulder and out of your back teeth. Ten minutes. Twenty. He never once hits it harder than he means to."),
    TO(`"Good. Again. Don't flinch, it's a bag." A crooked half-smile. "Bags ain't never hit back. That's their whole problem."`),
    { flag: "q_tobias_spar" }, LEARN("tobias_like_5"), AFF(ID, 1, "Held the bag"),
    { time: 30 }
  ]
});

// ═══════════════ Start: Keeleys Brief (Haupttor, Werktagnachmittag) ═══════════════
const LETTER = "*…and Year 11 are going to the castle at Harlow for three days in May, with a coach and a museum and a night in a hostel, but it's forty-five Bucks and the form has to be back by the end of the month, so I'm not going. I'm not bothered anyway. Castles are just old walls.*";
const PLAN_LINES = [
  TO((s) => `"${CAP(WHEN(s, D(s, "A")))}, ferry wants hands at seven. Abel pays thirty a head, cash, no mither. After, Ox wants crates shifting at the fish market. Sunday morning, the Kalloways' nets."`, { when: NOT(SUNV) }),
  // Sonntagsfassung (O-303): Samstag gesperrt, die Fähre fährt sonntags nicht
  TO((s) => `"Saturday's took, and the ferry ain't running Sundays." He's got it all on his fingers. "${CAP(WHEN(s, D(s, "A")))}, eight, the Kalloways' nets on the quay, yeah? After, them sisters want hands for the mending on the green."`, { when: SUNV }),
  TO((s) => `"Fifty quid's a hundred of your coins at Cati's window. Post goes ${POSTWORD(s)}." He counts it on his fingers, which he doesn't need to. "Forty I sent her already this month. Post won't take more than a hundred quid a month off nobody. Trip and a bit over, so fifty it is, yeah?"`),
  { choice: [
    OPT("\"Seven, Saturday. I'll be there.\"", [TO(`"Wear something you don't mind smelling of fish." A pause. "Cheers, Vance."`), AFF(ID, 1, "Said he'd come")], { when: NOT(SUNV) }),
    OPT("\"Eight, Sunday. I'll be there.\"", [TO(`"Wear something you don't mind smelling of fish." A pause. "Cheers, Vance."`), AFF(ID, 1, "Said he'd come")], { when: SUNV }),
    OPT("\"You'll have it in time for the post.\"", [TO(`"I'll have it Saturday, if Abel's in a good mood. Abel's always in a good mood. Ain't natural."`, { when: NOT(SUNV) }),
      TO(`"Them sisters pay on the nail. It's the mending that takes for ever, yeah?"`, { when: SUNV })]),
    OPT("Nod.", [N("He nods back. That seems to be a contract.")])
  ] },
  { flag: "q_tobias_plan_told" }
];
scene("q_tobias_start", {
  background: "main_gate", endAt: "@stay",
  steps: [
    QUEST.begin(ID), PLAN,
    { show: "tobias" },
    N("The Campus Store door bangs open behind you, and Cati comes out after somebody at a trot, waving an envelope over her head like a flag at a regatta."),
    { show: "cati" },
    CA(`"Mr. Crowe! It came Saturday and I put it in the wrong pigeonhole, and that is between me and God. Forwarded, two postmarks. Somebody loves you twice, no?"`),
    N("Tobias takes the envelope the way you'd take a plate that has been in the oven. He looks at the handwriting on the front for a long second, and then he says thank you, properly, and Cati goes back in pleased."),
    { exit: "cati" },
    N("He sits on the bench under the arcade and opens it with his thumb. Three pages, small writing, both sides. He reads them. Then he turns back to the first page and reads them again."),
    TO(`"Vance." He doesn't look up. "You can read, yeah? Read that bit. Not the rest of it. Just that bit."`),
    N("He holds out the second page with his thumb over everything except four lines."),
    N(LETTER),
    TO(`"Not bothered." He folds the pages along their old folds. "She's been not bothered since she was four. Not bothered about the bike, not bothered about the shoes. She's dead good at it."`),
    N("His eyes go up the avenue, toward the Duel Terraces, and stay there a moment too long. Something is being priced."),
    TO((s) => ASHTON(s) ? `"Ashton leaves his cufflinks on the terrace wall. Every afternoon, like they was nothing." A pause. "Sixty, the pair. In a minute."` : `"Posh boy up the Terraces leaves his cufflinks on the wall. Every afternoon, like they was nothing." A pause. "Sixty, the pair. In a minute."`),
    { choice: [
      OPT("\"It has to be clean.\"", [
        ME("\"If she ever asks where it came from, you want to be able to tell her.\""),
        N("He goes very still. You get the feeling you've walked into a room he keeps locked."),
        TO(`"Clean." He tries the word like a coin he's checking with his teeth. "Right. Then it's graft, ain't it."`),
        SET("q_tobias_way", "clean"), LEARN("tobias_x_q_clean"), AFF(ID, 2, "Said it has to be clean")
      ], { hint: "What he's afraid of" }),
      OPT("\"I've got some coins. Let me help.\"", [
        TO(`"No." Friendly. Final. "I never took charity off nobody, and I ain't starting with you."`),
        { choice: [
          OPT("\"A loan, then. Ten. You pay me back.\"", [
            N("He looks at the coins in your hand for a long time, as if they might be a trick. Then he takes them, counts them, and puts them in an inside pocket that zips."),
            TO((s) => `"Ten. Paid back ${POSTWORD(s)}, at the post, yeah?" That's all. No speech, no thanks. It's somehow better.`),
            { coins: -10 }, SET("q_tobias_loan", 10), EARN(10), AFF(ID, 1, "A loan without a speech")
          ], { when: COINS(10), hint: "No speech" }),
          OPT("\"Fair enough.\"", [TO(`"It is fair." He stands up. "There's graft about. There's always graft, if you ain't fussy."`)])
        ] },
        SET("q_tobias_way", "money"), LEARN("tobias_x_q_clean")
      ]),
      OPT("Say nothing.", [
        N("You don't say anything. He doesn't seem to expect you to. He puts the letter inside his jacket, gets up, and walks off up the avenue toward the Terraces with his hands in his pockets."),
        { exit: "tobias" },
        SET("q_tobias_way", "silent"), REPLAN_SILENT,
        { talk: true, time: 5 }, { end: true }
      ], { hint: "Stay out of it" })
    ] },
    TO(`"Keeley." He says it like putting something down on a table, carefully, where it won't get knocked. "Her name. In case you was wondering who's not bothered."`),
    LEARN("tobias_x_q_keeley", "tobias_8", "tobias_x_sister_sixteen"), AFF(ID, 2, "Told you her name"),
    NOTE(ID, "His sister is called Keeley. Sixteen, writes every other Sunday, never bothered about anything she can't have. She can't afford a school trip."),
    ...PLAN_LINES,
    { exit: "tobias" },
    { talk: true, time: 8 }
  ]
});
// Weg „nichts sagen“: am nächsten Tag (oder beim nächsten Treffen) die Manschettenknöpfe
scene("q_tobias_cufflinks", {
  steps: [
    { show: "tobias" },
    TO(`"Vance." He falls into step beside you without being asked. "Them cufflinks. They're back on his pillow."`),
    N("You don't ask how he knows. He tells you anyway, eyes front, the way people tell you the weather."),
    TO(`"Went up there at two. Had them in my hand at five past. Put them back at four." A pause. "I never. Couldn't. Her name's on everything I nick, ain't it."`),
    TO(`"Keeley." He says it like putting something down on a table, carefully. "That's her name. My sister. So it's graft, then. Proper graft."`),
    LEARN("tobias_x_q_keeley", "tobias_x_q_cufflinks", "tobias_8", "tobias_x_sister_sixteen"), AFF(ID, 2, "Heard about the cufflinks"),
    NOTE(ID, "His sister is called Keeley. He went up for Ashton's cufflinks for her school trip and put them back: her name is on everything he takes."),
    { flag: "q_tobias_cuff" },
    // Später (die Fähre ist schon vorbei, weil Rowan ihn tagelang nicht traf): nur, was als Nächstes ansteht
    { when: (s) => STG(s) > 0, jump: "cuff_later" },
    ...PLAN_LINES,
    { jump: "cuff_done" },
    { label: "cuff_later" },
    TO(`"Did the ferry on my own, and Ox's crates. Fifty. Ain't the point."`, { when: NOT(SUNV) }),
    TO(`"Did the nets on my own, and the mending after. Ain't the point."`, { when: SUNV }), { flag: "q_tobias_missed1_told" },
    TO((s) => REMIND(s), { when: (s) => STG(s) === 1 && !!REMIND(s) }),
    { label: "cuff_done" },
    { talk: true, time: 6 }
  ]
});

// ═══════════════ Schicht 1: Fähre und Fischmarkt (Samstag A) ═══════════════
scene("q_tobias_ferry", {
  background: "ferry_dock", endAt: "fish_market",
  steps: [
    SET("q_tobias_r1", "with"), QUEST.stage(ID, 1),
    { show: ["tobias", "abel"] },
    N("Saturday, early, and the ferry is already tied up and breathing diesel. Tobias is on the dock before you, sleeves rolled, looking at the stack on the foredeck the way a man looks at a bill."),
    AB(`"Morning, the both of you. Wind from the southwest, and two more hands than I had at six." He counts you, which takes no time. "Crates to the shed, sacks to Cati's cart, and anything that says FRAGILE goes past me first."`),
    { when: NOT(MET_("abel")), ...MET("abel", "Captain Abel Stroud") },
    N("It's honest work and there's a lot of it: flour, tins, a crate of lemons, a chair somebody ordered from the mainland and nobody has collected, a coil of new rope that weighs exactly as much as you do."),
    TO(`"That crate's tins. Peaches. Twelve dozen." He sets it down without a sound. "Forty quid on the mainland, twice that here. Somebody's making a living off syrup."`),
    N("He works like the stack has insulted him personally. Abel watches him over his pipe and says nothing, the way you don't say anything to weather."),
    AB(`"Thirty each, and the lad with the broken nose can come back any Saturday he likes." He pays in coins, out of a tobacco tin. "That's not a joke. I've six jokes, and that's not one of them."`),
    { coins: 30 }, EARN(30),
    TO(`"Thirty." He puts it in the inside pocket that zips. "Seventy to go, yeah?"`, { when: (s) => !D(s, "loan") }),
    TO(`"Forty with yours. Sixty to go, yeah?"`, { when: (s) => !!D(s, "loan") }),
    { time: 135 },
    N("Two hours later, your arms aching, you walk down the harbor road behind him, and at the fish market Ox is waiting in the doorway in his rubber apron with a face like he's already been told something untrue."),
    { goto: "fish_market", travel: 15 },
    { show: ["tobias", "tomasz"] },
    OX(`"Two of you! I asked for one. One is plenty. Two is a crowd and a crowd is a market and I am the only market here." He points at a wall of empty crates. "Those to the smokehouse cart. Stacked. Not thrown. Last boy threw."`),
    TO(`"Ain't never thrown nothing in my life." He rolls his sleeves up, two turns each. "Stacked, you said."`),
    N("Ninety crates, wet and slick with scales. Tobias stacks them in a pattern you only notice halfway through, so that the cart takes ten more than it was built for."),
    OX(`"Twenty each." He pays, then frowns at the cart. "That's too many crates for that cart. That cart takes eighty. Who told you that cart takes more than eighty?"`),
    TO(`"Nobody. It never said it couldn't."`),
    { coins: 20 }, EARN(20),
    TO((s) => `"${CAP(WORD(SUM(s)))}." He doesn't look at you while he says it. "${CAP(WORD(GOAL - SUM(s)))} to go, yeah? Sunday's the nets."`),
    LEARN("tobias_x_q_graft"), AFF(ID, 1, "Worked the ferry with him"),
    { time: 75 }
  ]
});

// ═══════════════ Schicht 2: Netze und Leo (Sonntag A+1) ═══════════════
const LEO_STORY = [
  N("On the quay wall, above the steps where the boats come in, two freckled nine-year-olds in matching striped shirts sit side by side, very still, which is not how nine-year-olds sit."),
  { show: ["leo", "luz"] },
  N("The boy has a bandage on his nose and an empty deck box in both hands. On its lid, in thick felt pen, somebody has written LEO. Further down the quay a man with a broom sweeps the same flagstone three times and keeps looking over at them."),
  { choice: [
    OPT("Go and sit by them.", [N("You sit on the wall, one stone along. Nobody tells you to go away. The girl moves the bandage tin over to make room.")]),
    OPT("\"Everything all right?\"", [N("The boy shakes his head without looking up. The girl looks at you hard, as if deciding whether you count.")])
  ] },
  LU(`"I'm Luz. He's Leo. It says on the box." She says it as if you're slow. "Ruiz. We're twins. I'm older."`, { when: (s) => !MET_("leo")(s) && !MET_("luz")(s) }),
  LU(`"Oh. It's you." Flat, for a nine-year-old. "Don't look at the box. Everybody looks at the box."`, { when: (s) => MET_("leo")(s) || MET_("luz")(s) }),
  MET("leo", "Leo Ruiz"), MET("luz", "Luz Ruiz"),
  LE(`"My deck's gone. The whole thing. The biggest monster in the whole—"`),
  LU(`"—the biggest monster in the whole game. Gigantisaur King Trex. He's got two. He can't even play it yet."`),
  LE(`"We were running Bram's bread to the boats. Half past nine. I put the box on the wall so I wouldn't drop it in the—"`),
  LU(`"—in the water. And when we came back it was just the box. Shut. Empty. Like a magic trick."`),
  LU(`"Yesterday was Night Market day. Everybody was busy carrying lanterns, and nobody saw anything."`, { when: (s) => MKT_DAYS.indexOf(s.day - 1) >= 0 }),
  LE(`"My marble was in it too. The blue one. It's lucky." A pause. "It wasn't very lucky."`),
  { show: "tobias" },
  N("Tobias has stopped coiling. He doesn't say anything. He listens the whole way through with a net over his arm, the way he listens to everything, as if it might be the only time it gets said."),
  N("Then he puts the net down on the stones, very neatly, and stands up."),
  LEARN("leo_x_q_lost_deck", "leo_x_q_blue_marble", "leo_deck"), { flag: "q_tobias_leo_seen" }, GC.stock(),
  NOTE("leo", "His deck went missing off the quay wall while he and Luz ran Bram's bread to the boats. He kept the empty box, with LEO on it in felt pen, and his blue marble is gone too.")
];
scene("q_tobias_nets", {
  background: "harbor", endAt: (s) => SUNV(s) ? "w_net_green" : "harbor",   // Sonntagsfassung: endet nach dem Flicken auf dem Netzgrün
  steps: [
    SET("q_tobias_r2", "with"), QUEST.stage(ID, 2),
    { show: ["tobias", "ada"] },
    N("Sunday morning, the harbor still gray and smelling of last night's tide. The Kalloway sisters' nets come off two boats in sodden heaps, and every heap has to go up the steps and along the quay to the green before the sisters sit down to mend."),
    AD(`"Two strong backs. Good. Our father had three, and that was in nineteen fifty-three." Her sister, from the boat, says fifty-two. "Fifty-THREE. The year of the big ice. Lift from the knees."`),
    // Fähre verpasst, Netze nicht: Tobias sagt es hier statt beim nächsten Ansprechen (q_tobias_missed1 gilt nur auf Stufe 1)
    { when: (s) => V(s, "q_tobias_r1") === "alone" && NF("q_tobias_missed1_told")(s), ...TO(`"Ferry and Ox, I done on my own yesterday. Fifty." He nods at the net. "Grab the other end, yeah?"`) },
    { when: (s) => V(s, "q_tobias_r1") === "alone", flag: "q_tobias_missed1_told" },
    N("A wet net is the heaviest thing in the world that isn't a piano. Tobias takes the end with the floats on it, because the floats catch on everything, and doesn't mention it."),
    ...LEO_STORY,
    TO(`"Box was shut when they got back, yeah? Whoever it was, they never wanted the box." Quiet, to you, not to them. "Wanted what was in it."`),
    { choice: [
      OPT("\"Who'd take a nine-year-old's deck?\"", [TO(`"Somebody who knows a bloke who'll buy it." He looks along the quay, toward where the market stalls stand on a Saturday. "There's only one on this island buys off a kid and never asks."`)]),
      OPT("\"We'll find it.\"", [
        LE(`"You will?"`),
        TO(`"Didn't say that." He looks at you, flat. Then at the boy. "Said nothing. Ain't promising nothing to a kid I can't keep."`),
        N("Leo looks at Tobias the way people look at the sea before they decide to swim in it.")
      ]),
      OPT("Say nothing.", [N("You say nothing. It turns out to be what Tobias was doing too.")])
    ] },
    AD(`"Twenty-five each, and you can tell Abel the Kalloways pay better." She counts it out of a purse with a clasp. "We don't. But tell him."`),
    { coins: 25 }, EARN(25),
    AFF(ID, 1, "Hauled nets with him"), AFF("leo", 2, "Sat with him on the wall"), AFF("luz", 1, "Listened"),
    // Sonntagsfassung (O-303): keine Fähre, dafür das Flicken auf dem Netzgrün (q_tobias_mend)
    { when: SUNV, ...AD(`"And if those four hands can tie a knot, the green wants them till noon. Same money again, near enough."`) },
    { when: SUNV, exit: ["leo", "luz", "ada"] },
    { when: SUNV, time: 100 },
    { when: SUNV, scene: "q_tobias_mend" },
    { when: SUNV, end: true },
    TO((s) => `"${CAP(WORD(SUM(s)))}. ${GOAL - SUM(s) > 0 ? CAP(WORD(GOAL - SUM(s))) + " to go. Gym floors in the week'll do the rest, yeah?" : "That's the lot, yeah?"}" He says it like it's the least interesting thing that happened this morning.`),
    TO((s) => `"Bloke with the sunglasses sets up on the quay of an evening. ${CAP(WHEN(s, D(s, "SW")))}, seven o'clock. We'll have a look in his glass, yeah?"`),
    { exit: ["leo", "luz", "ada"] },
    { time: 110 }
  ]
});
// Sonntagsfassung: nach den Netzen das Flicken mit Ada und Bess auf dem Netzgrün (beide stehen dort laut Tagesplan 09:00–16:00)
scene("q_tobias_mend", {
  background: "w_net_green", endAt: "w_net_green",
  steps: [
    { goto: "w_net_green", travel: 10 },
    { show: ["tobias", "ada", "bess"] },
    N("The net green at the top of Fishermen's Row is a patch of grass worn bald by forty years of nets. The sisters spread the wet heaps out over the grass and sit down on their upturned crates as if they had never got up."),
    SAY("bess", `"Sit. Hold this. No, the other end." She puts a wooden needle in your hand without looking. "Over, under, pull. If you pull it crooked I shall know before you do, dear."`),
    N("Mending is slower than carrying and harder on the eyes. Tobias's first knot is wrong. His fifth isn't. By the twentieth he is working faster than you, and he never once looks up."),
    TO(`"Same knot as you wrap your hands with, yeah?" Quiet, to you. "Never thought it'd be worth twenty."`),
    AD(`"Twenty each. Our father paid in herring, so you're lucky. That was nineteen forty-eight."`),
    SAY("bess", `"Forty-nine."`),
    { coins: 20 }, EARN(20),
    TO((s) => `"${CAP(WORD(SUM(s)))}." He flexes his fingers. "${CAP(WORD(GOAL - SUM(s)))} to go, yeah? Them gym floors every night this week, then."`),
    TO((s) => `"Bloke with the sunglasses sets up on the quay of an evening. ${CAP(WHEN(s, D(s, "SW")))}, seven o'clock. We'll have a look in his glass, yeah?"`),
    LEARN("tobias_x_q_graft"), AFF(ID, 1, "Mended nets with him"), AFF("bess", 1, "Held the other end"),
    { exit: "tobias" },
    { time: 135 }
  ]
});
// Schicht 2 verpasst: Tobias erzählt
scene("q_tobias_leo_told", {
  steps: [
    { show: "tobias" },
    TO(`"Vance. Did the nets on my own, Sunday. Ain't the point." He's quiet a second. "Kid on the quay wall. Nine. Empty deck box with LEO on it in felt pen."`),
    TO(`"Somebody had his deck off the wall while he was running bread for Bram. King Trex and all. And his lucky marble, blue." A level look. "There's only one bloke on this island buys off a kid and never asks."`),
    TO((s) => `"He sets up on the quay ${WHEN(s, D(s, "SW"))}. Seven. Have a look in his glass with me, yeah?"`),
    LEARN("leo_x_q_lost_deck", "leo_x_q_blue_marble"), { flag: "q_tobias_leo_told" }, GC.stock(),
    { talk: true, time: 3 }
  ]
});

// ═══════════════ Der Stand (Mittwoch SW oder Freitag SF) ═══════════════
scene("q_tobias_stand", {
  background: "harbor", endAt: "harbor",
  steps: [
    SET("q_tobias_stand", "with"), QUEST.stage(ID, 3), SETT,
    { show: ["tobias", "enzo"] },
    N("The lamps are lit along the quay. Under one of them stands a folding table with a glass case on it, and behind the table a man in a leather jacket and sunglasses, although the sun went down an hour ago."),
    { when: NOT(MET_("enzo")), ...N("[[enzo|The card dealer in sunglasses]] smiles at everybody who slows down, and his smile has gold in it on the left side.") },
    N("Tobias doesn't stop at the case. He walks past it like a man going somewhere else, slows for exactly as long as it takes to read a price, and walks on. Then he comes back and stands beside you."),
    TO(`"Back row. Middle." Barely moving his mouth. "Two seconds, Vance, yeah? That's all you need, and then you look at something else."`),
    N("Back row, middle, on their own: Gigantisaur King Trex, thirty. Cardinal Beast Qinglong, twenty-five. Great Vanguard Demon, twenty. On the corner of one sleeve, small, in felt pen: L."),
    EN(`"Ah, a man of taste! The monsters." He spreads his hands over the glass like a priest. "Fresh this week. They go quick, these. Night Market's only every second Saturday, so in between I sell to collectors on the mainland, by catalog. One goes on Thursday, maybe two."`),
    TO(`"Enzo Bassi." Under his breath, while Enzo turns to a customer. "Buys cheap, sells dear, never asks. Dodgy as they come."`, { when: NOT(MET_("enzo")) }),
    { when: NOT(MET_("enzo")), ...MET("enzo", "Enzo Bassi") },
    N("There's a clipboard on the table by his elbow, face down, with a pencil on a string."),
    { choice: [
      OPT("Keep him talking. \"What's the story with the counterfeit sleeves?\"", [
        EN(`"Ha!" Delighted. "Every sleeve is a counterfeit sleeve, my friend. It pretends to be a card. Look, I show you." He turns to the box behind him.`),
        N("He turns his back for twenty seconds. When he turns round, Tobias is exactly where he was, hands in pockets, and the clipboard is exactly where it was, face down."),
        { flag: "q_tobias_note" }, AFF("enzo", 1, "Let him do his joke")
      ], { hint: "Distract him" }),
      OPT("\"Where did you get the King Trex?\"", [
        N("Enzo lowers his sunglasses, very slowly, and looks at you over the top of them."),
        EN(`"Found, my friend. Everything on this table is found." He pushes the glasses back up. "Somebody lost it. Somebody found it. I am only the last link in a beautiful chain."`),
        TO(`"Come on, Vance." A hand on your elbow, light. "Bloke's busy."`),
        AFF("enzo", -1, "Asked where it came from"), LEARN("enzo_dislike_2")
      ], { hint: "Ask straight" }),
      OPT("\"I'll buy the King Trex.\" (30 Smug Coins)", [
        TO(`"Put your coins away." Low and level. "You pay him, he buys three more off whoever brought it next week. Only a mug pays twice for one card."`),
        N("You put your coins away. Enzo shrugs, as if this happens all the time, which it probably does.")
      ], { when: COINS(30) })
    ] },
    { exit: "enzo" },
    N("Fifty yards down the quay, past the lamps, Tobias stops and leans on the rail."),
    TO(`"Thirty for the Trex, yeah? Bloke buys at seventy-five per cent, they say. Seventy-five per cent of nothing, more like."`),
    TO(`"Clipboard. Under his elbow. Last line: 'N. – 3.'" He says it like he's reading it off the water. "Three. For the lot. Some kid, that is. A grown bloke wants more than three."`, { when: F("q_tobias_note") }),
    { when: F("q_tobias_note"), think: "He read it upside down, in twenty seconds, without moving his feet." },
    TO(`"Somebody brung it to the bloke. Somebody small, I'd put money on it." He pushes off the rail.`, { when: NF("q_tobias_note") }),
    TO((s) => `"${CAP(WHEN(s, D(s, "T")))}. All day. We walk where the kid walked. Meet me on the quay in the morning, yeah?"`),
    { flag: "q_tobias_stand_seen" }, LEARN("enzo_1", "enzo_x_q_monsters"), AFF(ID, 1, "Went to look with him"),
    { time: 30 }
  ]
});
scene("q_tobias_stand_told", {
  steps: [
    { show: "tobias" },
    TO(`"Had a look in the bloke's glass on my own." Hands in his pockets, eyes on the door. "Back row, middle. King Trex, Qinglong, the big Demon. Little L on one sleeve. Kid's writing."`),
    TO((s) => `"Bloke sells them by post in between markets. So it ain't got long. ${CAP(WHEN(s, D(s, "T")))}, we walk where the kid walked. Quay, in the morning, yeah?"`),
    LEARN("enzo_x_q_monsters"), { flag: "q_tobias_stand_told" },
    { talk: true, time: 2 }
  ]
});

// ═══════════════ Die Spur (Spurtag T) ═══════════════
const CLUES = (s) => ["c_wall", "c_bram", "c_stair"].filter(k => (s.flags || {})["q_tobias_" + k]).length;
const CAN_GUESS = (s) => F("q_tobias_c_bram")(s) || F("q_tobias_c_stair")(s);
const DEDUCE = [
  { label: "deduce" },
  { when: (s) => CAN_GUESS(s) && NF("q_tobias_deduced")(s), choice: [
    OPT("\"The twins sold it themselves. For sweets.\"", [
      TO(`"Nine years old, sat on a wall in tears for an hour?" He shakes his head once. "Nah. You never seen a kid act that good. I ain't, and I've been one."`),
      // ortsneutral (DEDUCE läuft an der Kaimauer, in der Bäckerei, an der Außentreppe und beim Begleiter)
      N("You go over the twins' morning anyway, minute by minute, until it falls apart in your hands. It takes half an hour, and you are wrong the whole way through."),
      { time: 30 }, { flag: "q_tobias_wrong" }, { flag: "q_tobias_w1" }
    ], { when: NF("q_tobias_w1"), goto: "deduce" }),
    OPT("\"Somebody off the boats.\"", [
      TO(`"Two boats was in at half nine, yeah?" He doesn't even have to think about it. "Both crews was stood round Bram's bread with their hands full, and it was them twins handing it out. Never had a hand free between them, Vance."`),
      N("You go through both crews in your head anyway, man by man and loaf by loaf. He's right, and it takes half an hour to prove it to yourself."),
      { time: 30 }, { flag: "q_tobias_wrong" }, { flag: "q_tobias_w2" }
    ], { when: NF("q_tobias_w2"), goto: "deduce" }),
    OPT("\"The girl who lives over the net loft.\"", [
      TO(`"Yeah." He doesn't sound pleased about it. "Yeah. That's who."`),
      TO(`"Kids go home at dusk. She'll be up top with her money. We wait for dusk." He looks away. "I ain't chasing a kid down a row of nets in daylight. Nobody's to get cornered."`),
      SET("q_tobias_N", (s) => s.day), { flag: "q_tobias_deduced" }, { unflag: "follow_tobias" }, QUEST.stage(ID, 4),
      AFF(ID, 2, "Worked it out"), LEARN("nell_x_q_three_coins")
    ], { hint: "From the clues" })
  ] }
];
scene("q_tobias_trail", {
  background: "harbor", endAt: "harbor",
  steps: [
    { show: "tobias" },
    N("Tobias is on the quay wall where the twins sat, as if he's been there since dawn. He probably has."),
    TO(`"Kid left it here. Half past nine. Whoever had it walked past here at half nine, yeah? With nothing in their hands, and then with something."`),
    TO(`"So. We walk where they walked. You look, I'll be at your elbow, yeah? And Vance." Level. "Nobody gets cornered. Not today, not ever."`),
    { flag: "follow_tobias" }, { flag: "q_tobias_trail_on" },
    { talk: true, time: 3 }
  ]
});
scene("q_tobias_wall", {
  steps: [
    N("The quay wall where the twins sat: big old stones, the mortar gone between them. In one gap, folded small and wedged in, is a sweet wrapper: white paper printed with little blue windmills."),
    { when: (s) => KNOWS(s, "leo_2") || KNOWS(s, "luz_2"), think: "Windmills. De Wit's. The twins buy their sweets there. Then again, so does everyone with a coin." },
    { when: (s) => !(KNOWS(s, "leo_2") || KNOWS(s, "luz_2")), think: "Blue windmills. That's the bakery on Well Court. De Wit's." },
    TO(`"Lemon drops. De Wit's." He turns it over. "Kid's wrapper. Every kid on this quay buys their sweets in one place, yeah? And a kid with three coins buys sweets first thing."`, { when: F("follow_tobias") }),
    TO(`"Baker'll know who's been buying, yeah? Bakers always know. Never forget a coin."`, { when: F("follow_tobias") }),
    { flag: "q_tobias_c_wall" },
    ...DEDUCE,
    { talk: true, time: 3 }
  ]
});
scene("q_tobias_stair", {
  steps: [
    N("Round the side of the net loft an outside stair goes up to the Fairweather House on top, steep, with a rope for a rail. On the bottom step, in the corner where the wood meets the wall, something blue glints."),
    N("A glass marble. Blue, with a white twist in it, the size of a fingertip."),
    TO(`"That's his. Kid said blue." He doesn't pick it up. "Fell out of somebody's pocket. Somebody who lives up them stairs, or visits."`, { when: F("follow_tobias") }),
    TO(`"Gran and a kid live up top. Fairweathers. Kid's about twelve." A pause. "Everybody on the quay knows that. Nobody grasses."`, { when: F("follow_tobias") }),
    N("You pick it up. It's cold, and heavier than it looks, and it goes in your pocket for now."),
    { flag: "q_tobias_c_stair" }, { item: "Leo's Blue Marble" },
    ...DEDUCE,
    { talk: true, time: 3 }
  ]
});
scene("q_tobias_bram", {
  steps: [
    ME((s) => `"Who's been buying lemon drops with coins? A kid, ${s.day - NETDAY(s) <= 8 ? "this last week" : "these last two weeks"}."`),
    BR((s) => `"${SUNDAYAGO(s)}. Ten past seven." He gives the time before anybody asked for it, the way he always does. "A whole bag. In coins, which she never has."`),
    BR(`"The Fairweather girl. From over the net loft." He wipes his hands. "Coins and a bag. I remember because she said thank you. Usually she says nothing and takes two."`),
    { when: F("follow_tobias"), ...TO(`"There it is." Quiet. Not pleased.`) },
    { flag: "q_tobias_c_bram" }, LEARN("nell_4"),
    ...DEDUCE,
    { talk: true, time: 2 }
  ]
});
// Bram: der Sonntag nach dem Diebstahl (Netztag B), von heute aus gesehen
const SUNDAYAGO = (s) => { const n = s.day - NETDAY(s); return n <= 7 ? "Last Sunday" : n <= 14 ? "Sunday before last" : "A Sunday, a while back"; };
// Begleiter Tobias (Klick auf ihn, solange er mitgeht)
scene("q_tobias_with", {
  steps: [
    { when: (s) => !RUN(s) || NF("follow_tobias")(s), ...TO(`"Vance." A nod. "Go on, then. I'll catch you up."`) },
    { when: (s) => !RUN(s) || NF("follow_tobias")(s), unflag: "follow_tobias" },
    { when: (s) => !RUN(s) || NF("follow_tobias")(s), end: true },
    { when: (s) => CLUES(s) === 0, ...TO(`"Where the kid walked, yeah? The quay wall's where it went. The baker's where the kids buy their sweets. And kids go home somewhere."`) },
    { when: (s) => CLUES(s) > 0 && !CAN_GUESS(s), ...TO(`"Wrapper's from De Wit's. Baker never forgets a coin." A pause. "And kids go home somewhere. You was looking, yeah?"`) },
    { when: CAN_GUESS, ...TO(`"So. Who was it, Vance?"`) },
    ...DEDUCE,
    { choice: [OPT("\"Keep looking.\"", [TO(`"Keep looking." He falls in behind you again.`)])], when: (s) => !CAN_GUESS(s) || !F("q_tobias_deduced")(s) },
    { talk: true, time: 1 }
  ]
});

// ═══════════════ Nell (Dämmerung, Tag N) ═══════════════
scene("q_tobias_nell", {
  // Pryor-Weg: Rowan ist mit Nell auf der Main Street (q_tobias_pryor); das äußere endAt gewinnt, darum hier unterscheiden
  background: "w_net_green", endAt: (s) => V(s, "q_tobias_route") === "pryor" ? "main_street" : "w_net_green",
  steps: [
    QUEST.stage(ID, 5),
    { show: "tobias" },
    N("Dusk on Fishermen's Row. The smokehouse breathes, the nets on the green have gone gray, and somebody's radio is playing an accordion through an open window."),
    { when: (s) => F("q_tobias_found_alone")(s) && NF("q_tobias_found_told")(s) && NF("q_tobias_nell_late")(s), ...TO(`"Vance. Walked it on my own. Kid lives up top, twelve. Brung the deck to the bloke." Quiet. "She comes home at dusk, yeah? We wait."`) },
    { when: F("q_tobias_nell_late"), ...TO(`"Waited here last night. She come up, and you never." No blame in it. "Second go, Vance. There ain't a third."`) },
    N("You wait with Tobias at the foot of the outside stair. You hear her before you see her: bare feet on the rungs, quick and sure. Then a thin shape in a fisherman's jacket three sizes too big goes up over the gutter and onto the net-loft roof like it's a staircase."),
    { show: "nell" },
    N("She sits against the chimney with a tin on her knees and counts coins into it, one by one, moving her lips. There is a ferry timetable glued to the lid."),
    TO(`"Evening." He doesn't raise his voice. He doesn't come any closer, either. "Ain't here to take nothing off you. Just want a word."`),
    NE(`"Not buying." Fast. A gap where a front tooth should be. "Whatever it is. And I'm not selling, and I'm not anybody, and you didn't see me."`),
    NE(`"Nell." She says it like it's a dare. "Fairweather. Now you know, and it's no use to you."`, { when: NOT(MET_("nell")) }),
    { when: NOT(MET_("nell")), ...MET("nell", "Nell Fairweather") },
    TO((s) => `"There was a deck on the quay wall ${LOSTAGO(s)}. In a box with LEO on it." Level. "You never meant nothing by it. You found it."`),
    NE(`"I DID find it." Hot, all at once. "It was on the wall. Nobody's. Things on walls are nobody's, everybody knows that. And the man gave me three, and—"`),
    N("She stops. She looks at the tin on her knees, and then at the dark where the harbor is, and then at nothing."),
    NE(`"…It was the little Ruiz boy's?" Smaller. "I didn't look. You don't look. If you look, it's somebody's."`),
    // Stadt-Geschichte 94-town-d.js: Rowan hat Enzo dazu gebracht, Nells Karten bei der Polizei abzugeben und nur noch Muscheln zu kaufen
    NE(`"And he SAID. He said only shells now, shells and sea glass. Then I had a whole deck, and he said a deck's different. A deck's like a shell you find."`, { when: F("t8_enzo_returned") }),
    { when: F("t8_enzo_returned"), think: "Shells are honest, he told me. He kept his word for exactly as long as it cost him nothing." },
    N("Tobias has gone very still. Not the stillness before he hits something. The other kind."),
    LEARN("nell_x_q_three_coins", "nell_x_q_roof", "nell_2"),
    { choice: [
      OPT("\"We should take this to the constable.\"", [
        TO(`"I never snitched on a kid in my life." Not angry. Just tired, and very far away. "You do what you want, Vance. I ain't stopping you."`),
        N("He walks off down the row with his hands in his pockets, and doesn't look back, and the accordion goes on playing."),
        { exit: "tobias" },
        SET("q_tobias_route", "pryor"),
        { scene: "q_tobias_pryor" }, { end: true }
      ], { hint: "The law" }),
      OPT("\"Let her be. It's the dealer we want.\"", [
        TO(`"Yeah." He looks up at her on the roof. "He pays you three and sells it for thirty. That ain't a job, kid. That's him robbing you as well."`),
        N("Nell opens her mouth to say something quick, and doesn't. She closes the tin."),
        NE(`"…Thirty?"`),
        TO(`"Thirty for the Trex. Twenty-five, the Qinglong. You get pennies and he gets a dinner, yeah? Every time."`),
        SET("q_tobias_route", "enzo"), AFF(ID, 3, "Let the kid go, went after the dealer"), AFF("nell", 1, "Didn't take her to Pryor")
      ], { hint: "His rule" }),
      OPT("\"Help us instead. You know where he keeps things.\"", [
        NE(`"…Maybe." She's interested despite herself. "He writes it all down. In a little black book. N, three. N, two. He thinks I can't read upside down." A sniff. "I can read upside down since I was six."`),
        NE(`"Green tin under his stand. He carries it to the shed in the old yard after, and counts at eleven. He sings when he counts. Badly."`),
        NE(`"I'll show you. But my name's not in any book. Not his, not yours, not the police's. Promise."`),
        TO(`"Promise." He doesn't hesitate. "Nobody's name, yeah? Not in no book."`),
        SET("q_tobias_route", "nell"), AFF(ID, 3, "Asked the kid in, not out"), AFF("nell", 3, "Asked for her help"), LEARN("enzo_x_q_ledger")
      ], { hint: "Bring her in" })
    ] },
    TO(`"Half ten. The old customs yard, by the wall at the back." To you, not to her. "Bloke counts at eleven. We wait till he's done."`),
    NE(`"I'll be there before you. I'm always before everybody."`, { when: (s) => V(s, "q_tobias_route") === "nell" }),
    { when: (s) => V(s, "q_tobias_route") === "enzo", ...N("When you look up again, the roof is empty except for the chimney. The tin is gone too.") },
    { exit: ["nell", "tobias"] },
    NOTE("nell", "Took Leo's deck off the quay wall without looking whose it was, and sold it to Enzo for three coins. Keeps her ferry tin on the net-loft roof at night."),
    { time: 20 }
  ]
});
scene("q_tobias_pryor", {
  background: "main_street", endAt: "main_street",
  steps: [
    { show: "nell" },
    N("Nell comes down off the roof only because you wait at the bottom of the stair for twenty minutes and don't go away. She walks beside you up into town with her hands in her jacket and her face shut like a door."),
    { goto: "main_street", travel: 15 },
    { show: ["nell", "dot"] },
    N("[[dot|The island's one police officer]] is doing her evening round on Main Street, wheeling her bicycle at a very slow pace. She looks at Nell, then at you, and gets out her notebook on its string."),
    DO(`"Constable Pryor. Dot. Only police on the island, so whatever this is, it's me."`, { when: NOT(MET_("dot")) }),
    { when: NOT(MET_("dot")), ...MET("dot", "Dorothea \"Dot\" Pryor") },
    DO(`"Form eleven. Recovery of property, juvenile, no charge." She writes. "I know, Nell. I've known for a year. One thing more than the usual, and here we are."`),
    DO(`"Three coins back to Mr. Bassi, and Mr. Bassi gives the Ruiz boy his deck back by tomorrow night, and we all have a very boring conversation about where things come from." A glance at you. "Thank you. It's the right thing. It's never the nice thing."`),
    NE(`"…I'm not crying. It's the smokehouse. It gets in your eyes."`),
    N("She counts three coins out of the tin into the constable's palm, slowly, one at a time, and doesn't look at you once."),
    { when: HAS_MARBLE, ...N("You give the constable the blue marble from the stair, too. She writes it down as a marble, blue, one, and puts it in an envelope with the boy's name on it.") },
    { when: HAS_MARBLE, item: "Leo's Blue Marble", n: -1 },
    LEARN("dot_x_knows_nell"), AFF("dot", 2, "Brought it to her"), AFF("nell", -3, "Took her to the constable"), AFF(ID, -6, "Took a kid to the law"),
    GC.clear(), LEARN("enzo_x_q_returned", "tobias_x_q_never_snitched"),
    NOTE(ID, "Walked off when Rowan took Nell to Constable Pryor. He has never snitched on a kid in his life."),
    { exit: ["nell", "dot"] },
    SET("q_tobias_cold", (s) => s.day), SET("q_tobias_post", (s) => V(s, "q_tobias_post") || "alone"), SET("q_tobias_leo_back", "pryor"),   // die Post kann schon gelaufen sein
    QUEST.finish(ID),
    { time: 40 }
  ]
});

// ═══════════════ Der Beweis (Nacht N, alter Zollhof) ═══════════════
const OPENED = (s) => !!(LK.last(s) || {}).opened || ((LK.last(s) || {}).pages || []).length > 0;
const COPIED = (s) => ((LK.last(s) || {}).pages || []).length > 0;

scene("q_tobias_yard", {
  background: "night_market", endAt: "commons_beach",
  steps: [
    SET("q_tobias_yard", "with"),
    { show: "tobias" },
    { when: (s) => V(s, "q_tobias_route") === "nell", show: "nell" },
    N("The old customs yard at night is a different place: the lantern strings are bare wire, the bonded sheds are black blocks against a blacker sky, and one of them has a line of yellow under its door."),
    N("Inside, somebody is counting out loud in Italian and singing between the numbers. Badly."),
    { when: (s) => V(s, "q_tobias_route") === "nell", ...N("Nell was right about that, too.") },
    TO(`"Tells everybody he never writes nothing down, that bloke." Barely a breath. "Blokes who say that write every coin down, yeah? In a little book. Every time."`),
    { when: (s) => KNOWS(s, "enzo_x_buys_from_nell"), think: "Fair coins, he told me once. More than seventy-five." },
    TO(`"Eleven." He's crouched against the wall beside you, hood up, completely comfortable. "Then he goes. Then the yard bloke walks his round at half eleven, by the gate and back. We're in and out before the chain goes on."`),
    N("At five past eleven the yellow line goes out. Enzo comes out with a jangle of keys, padlocks the shed, tries the padlock twice, and walks off toward the harbor whistling the same song he was singing."),
    TO(`"Ninety seconds." Tobias is at the padlock before you've stood up. It takes him forty.`),
    { run: (s) => { s.minutes = Math.max(s.minutes, MIN(23, 5)); } },
    { fx: async (C, S) => LK.open(S, { nell: (S.vars || {}).q_tobias_route === "nell" }) },
    LK.record(),
    { run: (s) => { const l = LK.last(s); if (l && l.min) s.minutes = Math.max(s.minutes, Math.min(l.min, MIN(23, 55))); } },
    N("Outside, the air is cold and smells of tar. Tobias snaps the padlock shut behind you, tries it twice exactly the way Enzo did, and wipes it with his sleeve."),
    { when: (s) => LK.proof(s) === 2, ...TO(`"Leo's page and the kid's pennies. That's enough to hang a man's reputation on." He folds the copies into his jacket. "Clean job, Vance."`) },
    { when: (s) => LK.proof(s) === 1, ...TO(`"Half of what we want." He folds the page small. "It'll do, if the right bloke reads it out loud. Thin ain't the same as nothing."`) },
    { when: (s) => LK.proof(s) === 0, ...TO(`"Nothing we can use." No blame in it. "I'll go back tomorrow night. On my own. Quicker, and nobody to mind."`) },
    { when: (s) => LK.proof(s) === 0, flag: "q_tobias_proof_again" },
    { when: (s) => LK.proof(s) > 0, flag: "q_tobias_pages" },
    { when: (s) => (LK.last(s) || {}).near, ...TO(`"And the lamp at half eleven." The crooked half-smile. "Never mind. He never looked. They never look."`) },
    { choice: [
      OPT("\"There was money in that box.\"", [
        TO(`"There was." He doesn't even pretend he didn't count it. "Hundred and sixty, in notes, and change. Bloke's doing well."`),
        TO(`"A thief leaves you yourself, Vance. Take one coin off a bloke and he's got something on you for ever. Take nothing, and all he's got is his own book."`),
        LEARN("tobias_x_q_leaves_yourself"), AFF(ID, 2, "Asked, and listened")
      ], { when: OPENED }),
      OPT("\"You didn't even look at the money.\"", [
        TO(`"Looked. Counted it out of habit." He shrugs. "Never touched it. A thief leaves you yourself, Vance. That's the only rule worth having."`),
        LEARN("tobias_x_q_leaves_yourself"), AFF(ID, 2, "Noticed")
      ], { when: OPENED }),
      OPT("Say nothing.", [N("You walk out of the yard beside him, and neither of you says anything until the harbor road.")])
    ] },
    N("Under the last lamp on the harbor road he takes the copied pages out, and a pencil, and goes down them line by line. Every N. gets one hard black stroke through it, until there's nothing left but a bar.", { when: COPIED }),
    TO(`"Nobody's name in no book." He folds them again. "That's for the kid, yeah? The rest's for the bloke."`, { when: COPIED }),
    { when: (s) => COPIED(s) && V(s, "q_tobias_route") === "nell", ...N("Nell, at the corner, watches him do it. Then she's gone up the row without a sound.") },
    { when: (s) => !COPIED(s) && V(s, "q_tobias_route") === "nell", ...N("Nell, at the corner, shrugs at you both as if she expected nothing else. Then she's gone up the row without a sound.") },
    { exit: ["nell", "tobias"] },
    SET("q_tobias_H0", (s) => s.day + (LK.proof(s) > 0 ? 1 : 2)), QUEST.stage(ID, 6), LEARN("enzo_x_q_ledger"),
    { when: COPIED, ...LEARN("enzo_x_q_pays_nell") },
    NOTE("enzo", "Keeps a buying ledger with initials in a green cash box under his stall and locks it in a shed on the old customs yard at night. Pays Nell pennies for what she brings."),
    N("It's close to midnight when you come down the row. Bungalow 6's back window is open a hand's width. Tobias goes in through it without a sound."),
    { goto: "commons_beach", travel: 0 },
    { run: (s) => { s.minutes = Math.min(MIN(23, 58), s.minutes + 25); } },
    { scene: "sleep" }
  ]
});

// ═══════════════ Übergabe (ab N+1): Dex, Mika oder Dot ═══════════════
const HAND_COMMON = (who) => [
  SET("q_tobias_hand", who), SET("q_tobias_H", (s) => s.day), SET("q_tobias_Hmin", (s) => s.minutes), QUEST.stage(ID, 7), GC.clear(),
  LEARN("enzo_x_q_returned"), AFF(ID, 1, "Took it where it counts"),
  { flag: "q_tobias_handed" }
];
// Dünn ist der Beweis nur, wenn Rowan selbst nur eine Hälfte abschrieb (Tobias allein bringt beides)
const PROOF_WEAK = (s) => LK.proof(s) === 1 && NF("q_tobias_proof_alone")(s) && NF("q_tobias_proof_again")(s);
scene("q_tobias_hand_dex", {
  steps: [
    ME("\"There's something you should read. About Enzo.\""),
    // Montags ist Dex in seiner Wohnung im Well Court, sonst im Laden (94-town-0.js)
    N((s) => `Dex reads the copied pages ${PLACE("dex", s) === "w_well_court" ? "under his lamp" : "at the counter"} with his glasses pushed up on his forehead and his nose almost on the paper. Every line with a black bar through it, he reads twice.`),
    DX(`"Initials and pennies." Gravel. "And a nine-year-old's deck for three coins." He puts the pages down very gently, the way you put down something that might go off. "I don't buy hot cards. Never have. Enzo knows that. It's why he sells to the mainland."`),
    { when: PROOF_WEAK, ...DX(`"It's thin. It doesn't have to be thick. It has to be read out loud in front of the right man."`) },
    DX(`"Leave it with me. I'll walk it down to him tonight myself. Between dealers, that's how it's done. Kid'll have his box full by tomorrow, and anything else in that book that somebody lost goes back to the lost-and-found."`),
    AFF("dex", 2, "Brought him the truth"),
    ...HAND_COMMON("dex"),
    { talk: true, time: 6 }
  ]
});
scene("q_tobias_hand_mika", {
  steps: [
    ME("\"Can I show you something? It's about Enzo.\""),
    N("Mika reads the pages with her chin on her hand and her eyes half shut, as if she's about to fall asleep on them. She doesn't fall asleep."),
    MK(`"Huh." A slow blink. "He always said I was the competition. Turns out I was the competition and he was a fence with a nice table." She taps one of the black bars. "Who's this?"`),
    ME("\"Nobody.\""),
    MK(`"Mm. Nobody's had a busy year." She slides the pages into her apron. "Enzo and I have an understanding about prices. Tonight we're having a new one, about this. He'll buy the drinks, and then he'll give things back. Tell the little Ruiz boy tomorrow."`),
    AFF("mika", 2, "Trusted her with it"),
    ...HAND_COMMON("mika"),
    { talk: true, time: 6 }
  ]
});
scene("q_tobias_hand_dot", {
  steps: [
    ME("\"Constable. This is about Enzo Bassi's stall.\""),
    // Mittags ist Dot zu Hause in der Küche (Well Court), sonst auf Runde mit Gladys, ihrem Fahrrad
    N((s) => `Constable Pryor reads it ${PLACE("dot", s) === "w_well_court" ? "at her kitchen table, next to her helmet," : "standing beside her bicycle,"} with her notebook already open on its string. When she gets to the black bars she stops and looks at you for a long moment.`),
    DO(`"Somebody's been tidying." Not a question. "Form nine, then. Recovery of property, dealer, no juvenile named." She writes NO JUVENILE NAMED in capitals and underlines it twice. "That'll do me."`),
    DO(`"Mr. Bassi and I will have a very boring conversation tonight. The Ruiz boy gets his deck by tomorrow. Everything else in that book that matches a lost-property slip goes back where it came from." A pause. "How you got this, I'm not asking. Gladys isn't asking either."`),
    AFF("dot", 2, "Brought it to her, without a name"),
    ...HAND_COMMON("dot"),
    { talk: true, time: 6 }
  ]
});

// ═══════════════ Leo bekommt sein Deck ═══════════════
scene("q_tobias_leo_back", {
  steps: [
    SET("q_tobias_leo_back", "with"), SET("q_tobias_leo_t", (s) => s.day * 1440 + s.minutes),
    N("Tobias catches you up before you've said a word, a deck in one fist with two rubber bands round it, and nods at the twins."),
    { show: ["tobias", "leo", "luz"] },
    N("Leo sees you first, and then he sees what's in Tobias's hand, and the dinosaur on the top card, and he stops being a person and becomes a noise."),
    LE(`"That's MY—"`),
    LU(`"—that's his DECK, that's his actual deck, Leo, count it, count it—"`),
    N("Out of Leo's jacket comes the empty box with LEO on it in felt pen. He counts the cards back into it out loud. Everything is there. King Trex and King Trex, the Qinglong, the big Demon, fifty-six others."),
    N("Tobias puts the blue marble in last, on top, without a word.", { when: (s) => !((s.items || {})["Leo's Blue Marble"] > 0) }),
    N("Tobias looks at you. You put the blue marble in last, on top, and he gives you a look that might be approval.", { when: (s) => (s.items || {})["Leo's Blue Marble"] > 0 }),
    { when: (s) => (s.items || {})["Leo's Blue Marble"] > 0, item: "Leo's Blue Marble", n: -1 },
    LE(`"Play me. Right now. Here." He's already shuffling, badly, with both hands. "I'm going to summon King Trex and—"`),
    LU(`"—and you can't, because you need a little Gigantisaur first and you haven't GOT one."`),
    LE(`"…I haven't got one."`),
    TO(`"Ain't got a small one to feed the big one?" It comes out almost gentle. "That's the whole problem with big ones, kid. Never come on their own."`),
    { choice: [
      OPT("\"Hang on. I know somebody.\" Go and fetch Baylee.", [
        N("Baylee is easier to find than you expect, and harder to explain things to. You say 'nine-year-old', 'Gigantisaur' and 'King Trex', and he gets up before you've finished."),
        { show: "baylee" },
        N("He crouches in front of Leo so they're the same height, which takes most of him. He looks at the deck for a while. Then he takes a card out of his own box and holds it out."),
        N("Gigantisaur Triceras. Leo takes it with both hands."),
        N("Baylee taps the frill on the art, once, with one big finger, and frowns at it as if the artist owes him an apology. Then he gets up and goes. He hasn't said a word. Leo stares after him as if a dinosaur had walked past."),
        { when: (s) => KNOWS(s, "baylee_4"), think: "He'll be thinking the real one's frill was a different shape. He won't say it to a nine-year-old with a new card." },
        { flag: "q_tobias_baylee" }, AFF("baylee", 1, "Fetched him for it"), AFF("leo", 2, "Brought Baylee"), { exit: "baylee" }, { time: 25 }
      ], { when: (s) => (KNOWS(s, "baylee_deck") || KNOWS(s, "baylee_4")) && UP("baylee")(s), hint: "Gigantisaurs" }),
      OPT("\"Next time.\"", [LE(`"Next time I'll have TWO small ones."`)])
    ] },
    { choice: [
      OPT("Play Leo. No stakes.", [
        { when: F("q_tobias_baylee"), duel: "q_tobias_leo", opponent: "leo", opponentName: "Leo Ruiz", deckId: "leo_trex", mustWin: false },
        { when: NF("q_tobias_baylee"), duel: "q_tobias_leo", opponent: "leo", opponentName: "Leo Ruiz", mustWin: false },
        { when: (s) => (s.duels || {}).q_tobias_leo === "won", ...LE(`"AGAIN. That one didn't count, I wasn't ready."`) },
        { when: (s) => (s.duels || {}).q_tobias_leo !== "won", ...LE(`"I WON. Luz. LUZ. I won against an ACADEMY—"`) },
        { when: (s) => (s.duels || {}).q_tobias_leo !== "won", ...LU(`"—against an Academy student, I SAW, I'm standing right here."`) },
        { flag: "q_tobias_leo_duel" }
      ], { hint: "Duel" }),
      OPT("\"Another day. Go and show your dad.\"", [N("They go off at a run, the box held between them like a trophy, the way you'd carry something that might still get away.")])
    ] },
    AFF("leo", 3, "Got his deck back"), AFF("luz", 2, "Got his deck back"),
    NOTE("leo", "Got his deck back, counted it into the box with LEO on it, and his blue marble too."),
    { when: F("q_tobias_baylee"), ...NOTE("leo", "Baylee gave him a Gigantisaur Triceras without a word, so his King Trex can come out.") },
    { when: F("q_tobias_baylee"), ...LEARN("baylee_x_q_gave_leo") },
    TO(`"Kid's sorted." He watches them go. "That's one."`),
    { exit: ["leo", "luz", "tobias"] },
    { talk: true, time: 10 }
  ]
});

// ═══════════════ Keeley: die Postanweisung (Montag P) ═══════════════
const LINES = {
  open: [
    { k: "trip", text: "\"For the trip.\"", good: true },
    { k: "dear", text: "\"Dear Keeley, I hope this finds you well.\"", good: false, no: `"She'll think somebody's died." He crosses it out. "Or I've been nicked."` },
    { k: "work", text: "\"Worked the docks all weekend for this.\"", good: false, no: `"Then she knows where it came from, and she knows I'm on a dock." He crosses it out. "She'll mither me about it till Christmas."` }
  ],
  mid: [
    { k: "goon", text: "\"Go on.\"", good: true },
    { k: "spend", text: "\"Don't spend it all at once.\"", good: false, no: `"Spend it all at once. That's what it's for." He crosses it out.` },
    { k: "care", text: "\"Be careful on the coach.\"", good: false, no: `"She's sixteen, she's been on coaches." He crosses it out. "She'd laugh at that. I ain't having her laugh at it."` }
  ]
};
scene("q_tobias_post", {
  background: "campus_store", endAt: "campus_store",
  steps: [
    SET("q_tobias_post", "with"), SET("q_tobias_post_t", (s) => s.day * 1440 + s.minutes),
    { show: ["tobias", "cati"] },
    N("Tobias is waiting outside the Campus Store with his hands in his pockets, the way people wait outside a dentist's. He sees you and takes them out."),
    TO(`"Vance. Need your hand. Writing, not graft." He holds the door. "I'm good at graft."`),
    N("At the back of the store, at Cati's window, he counts coins onto the brass scale tray in stacks of ten. Cati watches him do it and for once doesn't say anything."),
    // q_tobias_sum = Schichten (und das Darlehen); den Rest bis über hundert machen die Hallenböden unter der Woche (O-302)
    TO((s) => `"${CAP(WORD(SUM(s) + FLOORS(s)))}." He doesn't look at you. "Gym floors done the rest. Hundred for her, yeah? Rest's spoken for."`),
    CA(`"Fifty Bucks, then, to a Miss Keeley Crowe, Saltgate." She fills in the top of the form and turns it round. "And a message? Twenty words for free. Most people write 'Love' and their name, and then they stand there for ten minutes thinking."`),
    N("Tobias picks up the pen. He holds it over the box for the message the way you'd hold a match over something you aren't sure is wet."),
    TO(`"Never wrote her nothing on one of these." Quiet. "I put the money in, she gets the money. Ain't nothing to say about money."`),
    { choice: [
      OPT("\"Say what it's for. Nothing else.\"", [AFF(ID, 1, "Kept it simple")]),
      OPT("\"Let me try.\"", [AFF(ID, 1, "Offered")])
    ] },
    N("He slides the form across to you. First line."),
    { choice: LINES.open.map(l => OPT(l.text, l.good
      ? [TO(`"For the trip." He writes it down, slowly, in capitals that lean. "Yeah. That's what it's for. Dead simple."`), SET("q_tobias_l1", 1)]
      : [TO(l.no), SET("q_tobias_l1_miss", 1),
        TO(`"Say what it's for, and that's all, yeah?" He writes it himself. "For the trip."`)])) },
    N("Second line."),
    { choice: LINES.mid.map(l => OPT(l.text, l.good
      ? [N("He looks at it for a while. Then he writes it down."), TO(`"Go on." He reads it twice. "That's our Keeley. That's exactly how she'd say it to me, the cheeky cow."`), SET("q_tobias_l2", 1)]
      : [TO(l.no), SET("q_tobias_l2_miss", 1), TO(`"…Go on." He writes it before he can think better of it. "That's what our Keeley says to me."`)])) },
    N("Third line."),
    { choice: [
      OPT("\"— T.\"", [TO(`"T." He writes it. "She knows which T."`), SET("q_tobias_l3", 1)]),
      OPT("\"Your brother.\"", [TO(`"She knows I'm her brother, yeah?" Not unkind. "T. She knows which T."`)]),
      OPT("\"Love, Tobias.\"", [TO(`"Ain't never put that on paper in my life." A pause, and something moves in his face. "T. She knows what T means."`)])
    ] },
    // Sonntagsfassung ohne Fähre
    N((s) => `FOR THE TRIP. GO ON. — T. Three lines that don't say anything about ${SUNV(s) ? "nets" : "a ferry"}, or a dock, or a quay wall at half past nine. Cati reads them, because she reads everything, and stamps the form very gently.`),
    CA(`"Wednesday's ferry. She'll have it by Friday, no?" She looks at him. "Nice brother."`),
    TO(`"Ain't nice. It's owed."`),
    { when: OWED, ...N("Outside, on the step, he takes ten coins out of the inside pocket that zips and puts them in your hand without counting them in front of you, because he counted them twice already.") },
    { when: OWED, ...TO(`"Ten. Like I said. Cheers, Vance."`) },
    { when: OWED, coins: 10 },
    { when: OWED, flag: "q_tobias_loan_back" },
    // „the row“ (Nells Fishermen's Row) erst nach dem Nell-Abend; die Post kann vor der Spur liegen (Start Tag 36–39)
    TO((s) => `"Rest's spoken for." He's looking down the hill, toward the harbor${V(s, "q_tobias_route") ? " and the row" : ""}. "Somebody's always worse off, yeah? That's the rule, the whole of it."`),
    SET("q_tobias_share", (s) => s.day),
    LEARN("tobias_x_q_post"), AFF(ID, 3, "Helped him write to Keeley"), AFF("cati", 1, "Came with him"),
    NOTE(ID, "Sent Keeley fifty Bucks for her school trip with three lines on the money order: FOR THE TRIP. GO ON. — T."),
    { exit: ["tobias", "cati"] },
    { talk: true, time: 20 }
  ]
});

// ═══════════════ Das Andenken: der Schlüssel in Rowans Tasche ═══════════════
scene("q_tobias_form", {
  steps: [
    { flag: "q_tobias_form" },
    N("You put your hand in your jacket pocket for your coins. They're where they should be, all of them; you check."),
    N("Next to them is something that wasn't there this morning: a small brass key on a loop of tarred string, warm from your pocket. A cheap key, the kind that comes with a cheap green cash box, but new, and bright at the teeth. It has never been in a lock. He's cut a copy, just to show he could."),
    { think: "He never even brushed past me. Did he?" },
    { item: KEY },
    LEARN("tobias_x_q_key"),
    QUEST.finish(ID),
    { talk: true, time: 1 }
  ]
});

// ═══════════════ Rückblicke, Stimmungen ═══════════════
scene("q_tobias_missed1", {
  steps: [
    { show: "tobias" },
    TO((s) => `"Vance. Ferry and Ox, Saturday. Did it on my own. Fifty." He says it like the time of day. "You was busy, yeah? Nets is ${WHEN(s, NETDAY(s))}, eight, on the quay. If you're about."`),
    { flag: "q_tobias_missed1_told" },
    { talk: true, time: 1 }
  ]
});
scene("q_tobias_found_told", {
  steps: [
    { show: "tobias" },
    TO(`"Vance. Walked it on my own, the quay and the baker and back." He looks over his shoulder before he goes on. "Kid who brung it to the bloke lives over the net loft. Twelve. Fairweather."`),
    TO((s) => `"Dusk, ${WHEN(s, D(s, "N"))}, foot of the net-loft stair. She comes home at dusk, yeah? Nobody gets cornered. You coming?"`),
    LEARN("nell_x_q_three_coins"), { flag: "q_tobias_found_told" },
    { talk: true, time: 2 }
  ]
});
// Zollhof verpasst oder nichts Brauchbares abgeschrieben: Tobias war (noch einmal) allein drin und gibt Rowan die Abschrift
scene("q_tobias_pages_told", {
  steps: [
    { show: "tobias" },
    TO(`"Vance. Waited by the wall till gone eleven. You never came, so I went in on my own." He shrugs, one shoulder.`, { when: F("q_tobias_proof_alone") }),
    TO(`"Went back on my own, like I said. Lamp low, in and out before the bloke's round."`, { when: (s) => NF("q_tobias_proof_alone")(s) && F("q_tobias_proof_again")(s) }),
    N("He hands you two pages folded in four, copied out in leaning capitals: a sixty-card deck for three coins, and under it the monsters, one by one, each with the price Enzo sells it for. Every N. on them has a hard black bar through it."),
    TO(`"Never took nothing, and nobody's name's in it." He looks at you. "Copy wants reading by somebody the quay listens to. Dex, or the girl in his shop, or Pryor. Your pick, Vance."`),
    { flag: "q_tobias_pages" }, LEARN("enzo_x_q_ledger", "enzo_x_q_pays_nell"),
    { talk: true, time: 2 }
  ]
});
// Das Darlehen (Weg „Geld anbieten“) kommt immer zurück, auch wenn die Post ohne Rowan lief (OWED oben)
const LOANBACK = [
  { when: OWED, ...N("He takes ten coins out of the inside pocket that zips and puts them in your hand. He counted them before; he doesn't count them again.") },
  { when: OWED, coins: 10 },
  { when: OWED, flag: "q_tobias_loan_back" }
];
scene("q_tobias_lapsed_talk", {
  steps: [
    { show: "tobias" },
    TO(`"Vance." A nod. "Sorted it. The kid's got his deck back, and the bloke with the sunglasses had a boring conversation. Keeley's got her trip."`),
    TO(`"You was busy. Ain't nothing owed either way, yeah?"`, { when: NOT(OWED) }),
    TO(`"You was busy. Ain't nothing owed now, neither."`, { when: OWED }),
    ...LOANBACK,
    { when: HAS_MARBLE, ...TO(`"Kid's marble. Blue one." He holds out his hand. "I'll see he gets it, yeah?"`) },
    { when: HAS_MARBLE, item: "Leo's Blue Marble", n: -1 },
    { flag: "q_tobias_lapsed_told" },
    { talk: true, time: 1 }
  ]
});
scene("q_tobias_cold_talk", {
  steps: [
    { show: "tobias" },
    TO(`"Vance." A nod. Nothing else. He looks past you at something that isn't there.`),
    // Keeley: einmal, sobald sein Geld wirklich weg ist (POSTDAY); ohne Wärme
    { when: (s) => V(s, "q_tobias_post") === "alone" && D(s, "P") && s.day > D(s, "P") && NF("q_tobias_cold_said")(s), ...TO(`"Keeley's money's gone, since you never asked. Done it on my own." He's already looking somewhere else.`) },
    { when: (s) => V(s, "q_tobias_post") === "alone" && D(s, "P") && s.day > D(s, "P"), flag: "q_tobias_cold_said" },
    ...LOANBACK,
    { talk: true, time: 1 }
  ]
});
// Pryor-Weg: Leo hat sein Deck zurück, auf dem Dienstweg (einmal, beim Ansprechen)
scene("q_tobias_leo_pryor", {
  steps: [
    { show: ["leo", "luz"] },
    LE(`"I got it BACK." The box with LEO on it is under his arm, and he isn't letting go of it to show you. "The policewoman gave it back. In an ENVELOPE. With a FORM."`),
    LU(`"—and he had to SIGN for it, and he's nine, so Mom had to sign for him signing—"`),
    LE(`"Sixty cards and a marble. She'd counted. It says so on the form. 'Marble, blue, one.'"`, { when: F("q_tobias_c_stair") }),
    LE(`"Sixty cards. She'd counted. It says so on the form."`, { when: NF("q_tobias_c_stair") }),
    LU(`"She won't say who had it. She said it's 'dealt with'." Luz looks up the row, at the stairs over the net loft, and then at you. "Nell doesn't come and sit on the wall anymore."`),
    { think: "The deck's back. Everybody did exactly what the form said. I still look at my shoes." },
    { flag: "q_tobias_leo_pryor" },
    { talk: true, time: 2 }
  ]
});
scene("q_tobias_owed", {
  steps: [
    { show: "tobias" },
    TO(`"Vance. Post's gone off without you. Fifty, for the trip." He counts it into your palm, coin by coin. "Owe you ten, yeah?"`),
    ...LOANBACK,
    { talk: true, time: 1 }
  ]
});
scene("q_tobias_nell_tin", {
  steps: [
    { show: "nell" },
    NE(`"Somebody's been in my tin." Fast and furious and delighted, all at once. "Not OUT. IN. There's more in it than there was. Who puts things IN? That's not how it works!"`),
    N("She looks at you hard, as if you might be the answer. Then she pulls something out of her jacket that should not have fitted in it, a whole lemon drop bag, and offers you one."),
    NE(`"If you see him, tell him it's not allowed." She doesn't say who. She doesn't need to.`),
    { flag: "q_tobias_nell_tin" }, AFF("nell", 1, "Shared a sweet"),
    { talk: true, time: 2 }
  ]
});

STORY.talkMood = STORY.talkMood || [];
STORY.talkMood.push(
  { id: ID, when: (s) => !!s && RUN(s) && V(s, "q_tobias_way") === "silent" && NF("q_tobias_cuff")(s) && s.day > D(s, "d0"), scene: "q_tobias_cufflinks" },
  { id: ID, when: (s) => !!s && AT_STAGE(1)(s) && V(s, "q_tobias_r1") === "alone" && NF("q_tobias_missed1_told")(s), scene: "q_tobias_missed1" },
  { id: ID, when: (s) => !!s && AT_STAGE(2, 3)(s) && V(s, "q_tobias_r2") === "alone" && NF("q_tobias_leo_told")(s), scene: "q_tobias_leo_told" },
  { id: ID, when: (s) => !!s && AT_STAGE(3)(s) && V(s, "q_tobias_stand") === "alone" && NF("q_tobias_stand_told")(s), scene: "q_tobias_stand_told" },
  { id: ID, when: (s) => !!s && AT_STAGE(4)(s) && F("q_tobias_found_alone")(s) && NF("q_tobias_found_told")(s), scene: "q_tobias_found_told" },
  { id: ID, when: (s) => !!s && AT_STAGE(6)(s) && NF("q_tobias_pages")(s) && s.day >= D(s, "H0"), scene: "q_tobias_pages_told" },
  { id: ID, when: (s) => !!s && F("q_tobias_lapsed")(s) && NF("q_tobias_lapsed_told")(s), scene: "q_tobias_lapsed_talk" },
  { id: ID, when: (s) => !!s && !!V(s, "q_tobias_cold") && s.day <= V(s, "q_tobias_cold") + 7, scene: "q_tobias_cold_talk" },
  { id: ID, when: (s) => !!s && V(s, "q_tobias_post") === "alone" && OWED(s) && (!V(s, "q_tobias_cold") || s.day > V(s, "q_tobias_cold") + 7) && NF("q_tobias_lapsed")(s), scene: "q_tobias_owed" },
  { id: "nell", when: (s) => !!s && GC.filled(s) > 0 && NF("q_tobias_nell_tin")(s), scene: "q_tobias_nell_tin" },
  // Leo bekommt sein Deck, wo Rowan ihn trifft (Tobias holt Rowan ein); dazu das Ereignis an Hafen und Main Street
  { id: "leo", when: (s) => !!s && LEO_READY(s), scene: "q_tobias_leo_back" },
  { id: "leo", when: (s) => !!s && V(s, "q_tobias_leo_back") === "pryor" && s.day >= V(s, "q_tobias_cold") + 2 && NF("q_tobias_leo_pryor")(s), scene: "q_tobias_leo_pryor" }
);

// ═══════════════ Gesprächsoptionen ═══════════════
STORY.talkExtra = STORY.talkExtra || [];
const OPTS = {};
const REMIND = (s) => {
  const st = STG(s), d = s.day;
  if (st === 0 && V(s, "q_tobias_way") !== "silent" && SUNV(s)) return `"Nets, ${WHEN(s, NETDAY(s))}. Eight, on the quay, then the mending. Kalloways don't wait, yeah?"`;
  if (st === 0 && V(s, "q_tobias_way") !== "silent") return `"Ferry, ${WHEN(s, D(s, "A"))}, seven. Then Ox's crates. Sunday, the nets."`;
  if (st === 1) return `"Nets, ${WHEN(s, NETDAY(s))}. Eight, on the quay. Kalloways don't wait, yeah?"`;
  if (st === 2) return D(s, "SW") >= d ? `"Bloke with the sunglasses, ${WHEN(s, D(s, "SW"))}, seven, on the quay. We have a look in his glass."` : `"Bloke with the sunglasses, ${WHEN(s, D(s, "SF"))}, seven, on the quay. Last go before I look on my own."`;
  if (st === 3) return `"${CAP(WHEN(s, D(s, "T")))}, morning, the quay wall where the kid sat. We walk where it went, yeah?"`;
  if (st === 4) return `"Dusk, ${WHEN(s, D(s, "N"))}. Foot of the net-loft stair. Nobody gets cornered."`;
  if (st === 5) return `"Half ten. Old customs yard, the wall at the back."`;
  if (st === 6 && !F("q_tobias_pages")(s)) return `"Going back to the bloke's shed on my own tonight. Quicker, and nobody to mind."`;
  if (st === 6) return `"Copy wants reading by somebody the quay listens to. Dex, or the girl in his shop, or Pryor. Your pick, Vance."`;
  if (st === 7 && !V(s, "q_tobias_post")) return `"Post, ${WHEN(s, D(s, "P"))}, Cati's window. After your classes. I need your hand for the writing."`;
  if (st === 7) return `"Kid's deck wants handing back. He's about town of a weekend, him and his sister."`;
  return null;
};
OPTS.tobias = [
  { text: "\"About Keeley's money…\"", when: (s) => RUN(s) && !!REMIND(s) && NF("follow_tobias")(s),
    steps: [ME("\"About Keeley's money…\""), TO((s) => REMIND(s)), { talk: true, time: 1 }] },
  { text: "Hold the bag for him.", hint: "Gym", when: (s) => E2(s) && NF("q_tobias_spar")(s) && PLACE(ID, s) === "gym", steps: [{ scene: "q_tobias_spar" }] }
];
const HAND_OK = (s) => AT_STAGE(6)(s) && s.day >= D(s, "H0") && F("q_tobias_pages")(s);
OPTS.dex = [{ text: "Show him the copied pages.", when: HAND_OK, steps: [{ scene: "q_tobias_hand_dex" }] }];
OPTS.mika = [{ text: "Show her the copied pages.", when: HAND_OK, steps: [{ scene: "q_tobias_hand_mika" }] }];
OPTS.dot = [{ text: "Show her the copied pages.", when: HAND_OK, steps: [{ scene: "q_tobias_hand_dot" }] }];
OPTS.bram = [{ text: "\"Who's been buying lemon drops with coins?\"", when: (s) => AT_STAGE(3)(s) && s.day === D(s, "T") && F("q_tobias_trail_on")(s) && F("q_tobias_c_wall")(s) && NF("q_tobias_c_bram")(s),
  steps: [{ scene: "q_tobias_bram" }] }];
STORY.talkExtra.push((id) => OPTS[id] || null);

// ═══════════════ Ereignisse ═══════════════
// Netztag: Stufe 1 (nach der Fähre) oder, in der Sonntagsfassung, gleich aus Stufe 0
const NETS_ON = (s) => (AT_STAGE(1)(s) || (AT_STAGE(0)(s) && SUNV(s))) && s.day === NETDAY(s);
const TRAIL_DAY = (s) => AT_STAGE(3)(s) && s.day === D(s, "T");
const NELL_DAY = (s) => AT_STAGE(4)(s) && s.day === D(s, "N");
const YARD_NIGHT = (s) => AT_STAGE(5)(s) && s.day === D(s, "N");
const LEO_HERE = (s) => { const p = PLACE("leo", s); return (p === "main_street" && BASEMAP() === "town_north") || (p === "harbor" && AT_HARBOUR()); };
const LEO_READY = (s) => AT_STAGE(7)(s) && !V(s, "q_tobias_leo_back") && s.day > D(s, "H");
const LEO_DUE = (s) => LEO_READY(s) && LEO_HERE(s);
// Posttag P (Montag, sonst Dienstag) und als Ersatz der Tag danach, wenn er frei ist
const POST_DAY = (s) => s.day === D(s, "P") || (s.day === D(s, "P") + 1 && okDay(s.day));
const POST_DUE = (s) => RUN(s) && STG(s) >= 1 && STG(s) !== 5 && !V(s, "q_tobias_post") && POST_DAY(s) && AT_GATE();
// Die Form kommt frühestens anderthalb Stunden nach dem letzten der beiden Schritte (Zeitstempel Tag·1440 + Minute; „alone“ ohne Stempel)
const NOW = (s) => s.day * 1440 + s.minutes;
const FORM_DUE = (s) => AT_STAGE(7)(s) && !!V(s, "q_tobias_post") && !!V(s, "q_tobias_leo_back") && NF("q_tobias_form")(s) && ON_CAMPUS(s)
  && NOW(s) >= Math.max(V(s, "q_tobias_post_t") || 0, V(s, "q_tobias_leo_t") || 0) + 90;
W.events.push(
  { id: "ev_q_tobias_e2", scene: "q_tobias_e2", from: "22:00", to: "23:45",
    when: (s) => s.day >= 9 && s.day <= 39 && !E2_NIGHTS.has(s.day) && NF("tobias_e2_done")(s) && NF("q_tobias_e2_seen")(s) && !!(s.flags || {}).met_tobias
      && AFFN(s, ID) >= 30 && s.location === "commons_beach" && UP(ID)(s) && !Q.started(s, ID) },
  { id: "ev_q_tobias_start", scene: "q_tobias_start", from: "14:00", to: "16:45",
    when: (s) => START_DAY_OK(s) && E2(s) && Q.ready(s, ID) && AT_GATE() && UP(ID)(s) },
  { id: "ev_q_tobias_cufflinks", scene: "q_tobias_cufflinks", from: "07:00", to: "22:00",
    when: (s) => RUN(s) && V(s, "q_tobias_way") === "silent" && NF("q_tobias_cuff")(s) && s.day > D(s, "d0") && IN_COMMONS(s) && UP(ID)(s) },
  { id: "ev_q_tobias_ferry", scene: "q_tobias_ferry", from: "06:30", to: "07:45",
    when: (s) => AT_STAGE(0)(s) && !SUNV(s) && s.day === D(s, "A") && AT_GATE() && (V(s, "q_tobias_way") !== "silent" || F("q_tobias_cuff")(s)) },
  { id: "ev_q_tobias_nets", scene: "q_tobias_nets", from: "07:45", to: "09:30",
    when: (s) => NETS_ON(s) && AT_HARBOUR() && (STG(s) === 1 || V(s, "q_tobias_way") !== "silent" || F("q_tobias_cuff")(s)) },
  { id: "ev_q_tobias_stand", scene: "q_tobias_stand", from: "19:00", to: "21:30",
    when: (s) => AT_STAGE(2)(s) && (s.day === D(s, "SW") || s.day === D(s, "SF")) && AT_HARBOUR() && GC.out(s) === "harbor" },
  { id: "ev_q_tobias_trail", scene: "q_tobias_trail", from: "08:30", to: "15:00",
    when: (s) => TRAIL_DAY(s) && NF("q_tobias_trail_on")(s) && AT_HARBOUR() },
  { id: "ev_q_tobias_nell", scene: "q_tobias_nell", from: "19:00", to: "21:30", when: (s) => NELL_DAY(s) && AT_ROW() },
  { id: "ev_q_tobias_yard", scene: "q_tobias_yard", from: "22:15", to: "23:15", when: (s) => YARD_NIGHT(s) && AT_HARBOUR() },
  { id: "ev_q_tobias_leo", scene: "q_tobias_leo_back", from: "10:00", to: "18:30", when: LEO_DUE },
  { id: "ev_q_tobias_post", scene: "q_tobias_post", from: "14:00", to: "16:45", when: POST_DUE },
  { id: "ev_q_tobias_form", scene: "q_tobias_form", from: "08:00", to: "22:30", when: FORM_DUE }
);
// Am Werktag-Abend des Stands (und am Nell-Abend, wenn er auf einen Werktag fällt) holt Tobias Rowan selbst ab (Ausnahme der Werktagsregel, 46c-weekday.js)
if (STORY.weekday && STORY.weekday.townOpen) STORY.weekday.townOpen.push((s) => s.minutes >= MIN(18) && ((AT_STAGE(2)(s) && (s.day === D(s, "SW") || s.day === D(s, "SF")))
  || (AT_STAGE(4, 5)(s) && s.day === D(s, "N"))));

// ═══════════════ Kalender ═══════════════
const KNOWN = (s) => RUN(s) && (V(s, "q_tobias_way") !== "silent" || F("q_tobias_cuff")(s));
(window.ppDatesExtra = window.ppDatesExtra || []).push(
  { day: (s) => AT_STAGE(0)(s) && !SUNV(s) ? D(s, "A") : null, at: "07:00", short: "Ferry (Tobias)", title: "Unload the Saturday ferry with Tobias, then Ox's crates", place: "ferry_dock", known: KNOWN },
  { day: (s) => AT_STAGE(0, 1)(s) ? NETDAY(s) : null, at: "08:00", short: "Nets (Tobias)", title: (s) => SUNV(s) ? "The Kalloways' nets on the quay with Tobias, then the mending on the green" : "The Kalloways' nets on the quay, with Tobias", place: "harbor", known: KNOWN },
  { day: (s) => AT_STAGE(2)(s) ? (s.day <= D(s, "SW") ? D(s, "SW") : D(s, "SF")) : null, at: "19:00", short: "Enzo's stall", title: "A look in Enzo's glass case, with Tobias", place: "harbor",
    known: (s) => AT_STAGE(2)(s) && (F("q_tobias_leo_seen")(s) || F("q_tobias_leo_told")(s)) },
  { day: (s) => AT_STAGE(3)(s) && D(s, "T") ? D(s, "T") : null, at: "09:00", short: "The quay (Tobias)", title: "Walk where Leo's deck went, with Tobias", place: "harbor", known: AT_STAGE(3) },
  { day: (s) => AT_STAGE(4)(s) ? D(s, "N") : null, at: "19:00", short: "Net loft (Tobias)", title: "Dusk at the foot of the net-loft stair", place: "w_net_green", known: AT_STAGE(4) },
  { day: (s) => AT_STAGE(5)(s) ? D(s, "N") : null, at: "22:30", short: "Customs yard (Tobias)", title: "The old customs yard, by the wall at the back, with Tobias", place: "night_market", known: AT_STAGE(5) },
  { day: (s) => RUN(s) && !V(s, "q_tobias_post") && STG(s) >= 1 ? D(s, "P") : null, at: "14:00", short: "Post (Tobias)", title: "Keeley's money order at Cati's window", place: "campus_store", known: KNOWN }
);

// ═══════════════ Morgens: Verpasstes, Ersatztermine, Verfall (STORY.earlyWake; liefert nie eine Weckzeit) ═══════════════
STORY.earlyWake = STORY.earlyWake || [];
STORY.earlyWake.unshift((s) => {
  try {
    const v = s.vars = s.vars || {}, f = s.flags = s.flags || {};
    // Der Begleiter geht abends nach Hause
    if (f.follow_tobias && f.q_tobias_trail_on && !f.d2_walk && (!RUN(s) || s.day !== D(s, "T") || STG(s) !== 3)) f.follow_tobias = false;
    // Nells Dose: am Morgen nach der Post, aber erst, wenn Tobias weiß, wem es schlechter geht (Nell-Abend ohne Pryor; die Post kann vor
    // der Spur liegen, dann wartet „Rest's spoken for“ bis zum Morgen nach dem Dach)
    if (v.q_tobias_share && s.day > v.q_tobias_share && !GC.filled(s) && (v.q_tobias_route === "enzo" || v.q_tobias_route === "nell")) GC.fill().run(s);
    if (!RUN(s)) return null;
    const st = STG(s), sw = (n) => { s.quest.stage[ID] = n; };
    // Sonntagsfassung: Netze und Flicken an einem Tag (25 + 20), sonst Fähre und Ox (50), dann die Netze (25)
    if (st === 0 && SUNV(s) && s.day > NETDAY(s)) { v.q_tobias_r2 = "alone"; v.q_tobias_sum = (v.q_tobias_sum || 0) + 45; sw(2); }
    if (STG(s) === 0 && !SUNV(s) && s.day > D(s, "A")) { v.q_tobias_r1 = "alone"; v.q_tobias_sum = (v.q_tobias_sum || 0) + 50; sw(1); }
    if (STG(s) === 1 && s.day > NETDAY(s)) { v.q_tobias_r2 = "alone"; v.q_tobias_sum = (v.q_tobias_sum || 0) + 25; sw(2); }
    if (STG(s) === 2 && s.day > D(s, "SF")) { v.q_tobias_stand = "alone"; GC.stock().run(s); v.q_tobias_T = nextWeekend(s.day); sw(3); }
    if (STG(s) === 3 && D(s, "T") && s.day > D(s, "T")) {
      // Tobias hat sie allein gefunden: Dämmerung heute, wenn die Nacht frei ist, sonst am nächsten freien Wochenendtag
      f.q_tobias_found_alone = true; v.q_tobias_N = nightOk(s.day) ? s.day : nextWeekend(s.day); sw(4);
    }
    if (STG(s) === 4 && s.day > D(s, "N")) {
      // Abend bei Nell verpasst: ein zweiter Abend gleich danach (q_tobias_nell_late), danach erledigt Tobias alles allein
      if (!f.q_tobias_nell_late && nightOk(s.day) && s.day === D(s, "N") + 1) { v.q_tobias_N = s.day; f.q_tobias_nell_late = true; }
      else { f.q_tobias_lapsed = true; GC.clear().run(s); QUEST.fail(ID).run(s); return null; }
    }
    if (STG(s) === 5 && s.day > D(s, "N")) { v.q_tobias_yard = "alone"; f.q_tobias_proof_alone = true; v.q_tobias_H0 = s.day; sw(6); }
    if (STG(s) === 6 && s.day > (D(s, "H0") || s.day) + 6) { v.q_tobias_hand = "self"; v.q_tobias_H = s.day; v.q_tobias_Hmin = 0; GC.clear().run(s); sw(7); }
    if (STG(s) >= 1 && STG(s) <= 7 && !v.q_tobias_post && s.day > D(s, "P") + 1) v.q_tobias_post = "alone";
    if (STG(s) === 7 && !v.q_tobias_leo_back && s.day > D(s, "H") + 8) v.q_tobias_leo_back = "alone";
  } catch (e) {}
  return null;
});

// ═══════════════ Klickstellen der Spur ═══════════════
const WALL = { map: "harbour", tx: 12, ty: 26, lid: "harbor" }, STAIR = { map: "fishers_row", tx: 38, ty: 21, lid: "w_net_green" };
if (typeof window !== "undefined") {
  (window.ppSpotProviders = window.ppSpotProviders || []).push(() => {
    const s = (typeof S !== "undefined") ? S : null; if (!s || !TRAIL_DAY(s) || NF("q_tobias_trail_on")(s)) return [];   // erst, wenn Tobias mitgeht
    const out = [];
    if (NF("q_tobias_c_wall")(s) && IN_WIN(s, MIN(8), MIN(18))) out.push({ id: "q_tobias:wall", label: "The quay wall where the twins sat", map: WALL.map, tx: WALL.tx, ty: WALL.ty, lid: WALL.lid,
      action: { id: "q_tobias_wall", scene: "q_tobias_wall" } });
    if (NF("q_tobias_c_stair")(s) && IN_WIN(s, MIN(8), MIN(19))) out.push({ id: "q_tobias:stair", label: "The net loft's outside stair", map: STAIR.map, tx: STAIR.tx, ty: STAIR.ty, lid: STAIR.lid,
      action: { id: "q_tobias_stair", scene: "q_tobias_stair" } });
    return out;
  });
}

// ═══════════════ Bühnenplätze (STORY.stageAt) ═══════════════
// Tobias am Stand-Abend neben Enzos Stand, am Spurtag morgens auf der Kaimauer (bis er mitgeht), am Nell-Abend an der Außentreppe,
// in der Yard-Nacht an der Mauer des Zollhofs; Leo/Luz/Tobias, wenn das Deck zurückgeht; am Posttag vor dem Campus Store; Abel am
// Fähranleger am Samstagmorgen der ersten Schicht.
{
  const ON = (f) => (s) => { try { return !!s && !!f(s); } catch (e) { return false; } };
  STORY.stageAt = STORY.stageAt || [];
  STORY.stageAt.push(
    { id: ID, lid: "ferry_dock", spot: ["gate", 36, 32], tag: "q_tobias_ferry", when: ON((s) => AT_STAGE(0)(s) && !SUNV(s) && s.day === D(s, "A") && IN_WIN(s, MIN(6, 30), MIN(7, 45))) },
    { id: "abel", lid: "ferry_dock", spot: ["gate", 38, 32], tag: "q_tobias_ferry", when: ON((s) => AT_STAGE(0)(s) && !SUNV(s) && s.day === D(s, "A") && IN_WIN(s, MIN(6, 30), MIN(7, 45))) },
    { id: ID, lid: "harbor", spot: ["harbour", 14, 27], tag: "q_tobias_nets", when: ON((s) => NETS_ON(s) && IN_WIN(s, MIN(7, 45), MIN(9, 30))) },
    { id: ID, lid: "harbor", spot: ["harbour", 51, 23], tag: "q_tobias_stand", when: ON((s) => AT_STAGE(2)(s) && (s.day === D(s, "SW") || s.day === D(s, "SF")) && IN_WIN(s, MIN(18, 30), MIN(22))) },
    { id: ID, lid: "harbor", spot: ["harbour", 12, 27], tag: "q_tobias_trail", when: ON((s) => TRAIL_DAY(s) && NF("q_tobias_trail_on")(s) && IN_WIN(s, MIN(8), MIN(15))) },
    { id: ID, lid: "w_net_green", spot: ["fishers_row", 38, 22], tag: "q_tobias_nell", when: ON((s) => NELL_DAY(s) && IN_WIN(s, MIN(18, 30), MIN(21, 30))) },
    { id: ID, lid: "night_market", spot: ["harbour", 31, 16], tag: "q_tobias_yard", when: ON((s) => YARD_NIGHT(s) && IN_WIN(s, MIN(21, 30), MIN(23, 15))) },
    { id: ID, lid: "campus_store", spot: ["gate", 52, 18], tag: "q_tobias_post", when: ON((s) => POST_DUE(s) || (RUN(s) && !V(s, "q_tobias_post") && STG(s) >= 1 && POST_DAY(s) && IN_WIN(s, MIN(14), MIN(16, 45)))) },
    { id: ID, lid: "main_street", spot: ["town_north", 37, 34], tag: "q_tobias_leo", when: ON((s) => LEO_READY(s) && PLACE("leo", s) === "main_street") },
    { id: ID, lid: "harbor", spot: ["harbour", 9, 27], tag: "q_tobias_leo", when: ON((s) => LEO_READY(s) && PLACE("leo", s) === "harbor") }
  );
}

// ═══════════════ Während Tobias mitgeht: sein Tagesplatz ruht ═══════════════
const hideWhile = () => {
  for (const l of Object.values(W.locations || {})) for (const o of (l.objects || [])) {
    if (!o || o._tbq || o.sprite !== ID) continue;
    const w = o.when; o._tbq = true;
    o.when = (s) => !WITH_ON(s) && (w == null ? true : typeof w === "function" ? !!w(s) : cmpCond(s, w));
  }
};
if (typeof window !== "undefined" && window.addEventListener) window.addEventListener("load", () => { try { hideWhile(); } catch (e) { console.warn("[Tobias] follow", e); } });
})(defineWorld, defineScene);
</script>
