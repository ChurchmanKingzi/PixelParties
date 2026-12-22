<script>/* 71-q-victoria.js */
// ══════════════════════════════════════════════════════════════════════════════════════════════════════════════════
// QUEST „The Whole Truth“ (Victoria Capulet; QUESTS.md › Victoria, Bauregeln „Bau einer Quest“; Rahmen 70-quests.js).
// Victoria passt einmal auf Ophelia auf, mit der Eigenschaft, die sonst ihr Problem ist: Gefragt sagt sie immer die ganze Wahrheit.
// Rowan kann nicht an ihren Antworten arbeiten, nur an den Fragen. Kein Duell (Kanon).
//
// LAGE (vor dem Start, erzählt): Am Abend vor dem Starttag d0 (Löschnacht d0−1 → d0) läuft im Gemeinschaftsraum der Rare Hall um 21:08
//   auf einem Telefon der alte Clip vom letzten Frühling (Tag der offenen Tür: dreißig Sekunden von Victorias Kommentar zum Moonlight
//   Butterfly, damals von Bex' Stream als Witz geschnitten und nach neun Stunden wieder heruntergenommen), neu hochgeladen auf einem
//   fremden Konto; jemand macht ihre Stimme nach, dann vier. Um 22:40 leiht Ophelia sich in der Lobby Cas' Studioschlüssel („for her
//   parasol“), geht um 23:52 hinunter, löscht im Studio alle Folgen von „The Top Deck“ (61) und ist um 0:26 zurück. Bex war es nicht; sie
//   meldet den Einbruch am Morgen um 07:04 in the Mess; Ophelia gibt Cas den Schlüssel um 07:19 zurück. Vorladung zur Anhörung im Büro der Kanzlerin (Vicar, Laurent; Bex als Klägerin), Ausschluss angedroht.
//   Rückwirkend: Brant äfft Victoria abends in der Lobby nach (q_victoria_mimic, einmal, vor dem Start).
// ABLAUF (Termine aus d0, PLAN_DAYS; Sperrtage NO_DAY):
//   Start  q_victoria_start: Tag 10–84, Werktag Mo–Do, 14:15–16:45, Rowan auf dem Quad (campus_core); Victoria hat um 12:10 (Mittagspause)
//          die Vorladung auf Ophelias Schreibtisch gelesen und sagt sie Wort für Wort auf. „She has looked after me for eight years. It is my turn.“
//          Anhörung H (Di–Fr, d0+6…d0+13, Tag davor Werktag) 16:00; Antragsfrist M (letzter Werktag ≤ H−2, 17:00); eigene Fragen bis
//          H−1 17:00; Frager N1/N2/N3 (Nathan, Marit, Ravi; Werktage vor H−1, nachmittags auf dem Quad).
//   Vorbereitung (alles parallel, mehr als in die Zeit passt):
//     · Ms. Kirishima (Gesprächsoption, Faculty Wing): die Anhörungsordnung (Artikel vier); Formular. Dann Victoria: Antrag zusammen
//       schreiben (motion = hers) oder für sie (rowan, „You decided for me“-Merker klein). Ohne Antrag bis M: der Raum ist zu laut → C.
//     · Fragenliste des Ausschusses ab dem Werktag nach dem Antrag; Victoria sagt sie auf, Proben (gleiche Antworten wie am Tag) zeigen
//       die Liste (unlock list) und den Schlüssel (Cas, unlock key nach dem Gespräch mit ihm). Rowans eigene Fragen: Pixel-Oberfläche
//       STORY.hearing bei Ms. Kirishima, bis H−1 17:00.
//     · Der Hochlader (Knobeln ohne Pfeil): Victoria (Telefon: goldene Hülle, Kratzer, Bulldogge mit Goldkette, Ringe an drei Fingern,
//       lachte zuerst), Bex (ihr Schnitt vom letzten Frühling, neun Stunden online → wer letztes Jahr schon hier war), Pippa (Aufkleber
//       aus Gus' Automat, am Fenstertisch der Zweitjahre), Trixie (wer vor dem Witz lacht). Name bei Bex; falsch kostet eine halbe Stunde.
//       Ist Brant gefallen (BRANT_DOWN = brant_hollowed, Annahme O-325), lag sein Telefon bis zum Morgen nach der Löschnacht in seinem
//       Zimmer; jemand von seinem Flur hat es benutzt. Camille hat es seitdem und zeigt es nur mit Grund (c_infirmary).
//     · Bex' Handel (nach dem richtigen Namen): Klage abschwächen (nur, wenn Helical mehr als die Hälfte zurückholt) ODER ihre Frage
//       streichen; Preis: ein ungeschnittenes Interview mit Victoria. Rowan fragt Victoria (sie sagt ja) oder sagt für sie zu (Merker).
//       Interview am nächsten freien Abend vor H (IDAY: nicht Di/Fr wegen der Sendung, nicht Tag 39, nightOk) um 19:00 im Studio (I,
//       Ereignis 18:50–19:30); gibt es keinen, nach der Anhörung (I = 0, O-324); verpasst: Pippa sitzt daneben.
//     · Archiv (STORY.archive): Helical (Trial Dome 2, werktags 16–19) erklärt; dann Bex überreden aufzuhören („Stop streaming? Do you
//       know what you're asking?“). Am Morgen danach holt Helical den Rechner, zwei Tage später ist er zurück: gerettet RATE[k] (läuft auch
//       nach dem Questende weiter, damit der Turm nie dunkel bleibt).
//     · Ophelia: „Don't.“ (Abendereignis an jedem freien Abend von d0+1 bis H−1 auf dem Campus; der Vorabend der Anhörung zählt mit,
//       damit es immer mindestens zwei Abende gibt, O-327). Versprechen → side = ophelia (sie verzichtet auf Zeugen; Ende C, Rowan kann
//       es Victoria gestehen: broke). Weigerung → Victoria soll es ihr selbst sagen (q_victoria_tell, Ophelia hinter dem dritten
//       Pfeiler; bis H−1, nach einem „Don't.“ am Vorabend auch noch am Anhörungstag bis 15:15); sonst fragt Ophelia am Morgen der
//       Anhörung selbst und erfährt alles samt Rowans Hilfe (oph_asked, kühl; nach einem „Don't.“ am Vorabend fragt sie nicht mehr).
//     · Frager: Nathan, Marit, Ravi kommen an ihren Tagen an die Bank. Abfangen oder nicht; ist Rowan nicht da, erzählt Victoria alles,
//       samt Liste (leak → Frage V_LIST). Fragen werden abgebrochen, bevor sie ganz gestellt sind (gestellt beantwortet sie immer).
//       Victoria kann selbst darauf kommen, Fragern auszuweichen (hidden: nachmittags im Krankensaal, Ophelia vor der Tür; zählt als „ihres“).
//     · Liste: elf Einträge in sechs Jahren, acht aus Wellbourne, Brant dreimal (Tag der offenen Tür, Tag 3, Tag 6; O-319).
//   Anhörung H (Ereignis 15:30–16:00, Pippa holt Rowan, nur auf dem Campus; goto chancellor_office, Beginn 16:00): q_victoria_hearing,
//          dann goto quad und q_victoria_after auf der Bank.
//   ENDEN (ENDING): C (kein Antrag / side ophelia), sonst B (Liste ohne Zusammenhang), A (Zusammenhang und Bex hat abgeschwächt),
//          B2 (Zusammenhang, aber nicht abgeschwächt; Annahme O-317). Kein Ausschluss. Jedes Ende: Schleife „Victoria's Ribbon“
//          (Farbe des Anhörungstags), QUEST.finish (Skill „All the Pretty Things“). A/B/B2: Victoria bittet Ophelia mit zu Maison Topdeck.
// VERFALL (STORY.earlyWake): verpasste Anhörung → Pippa saß daneben, Ergebnis gleich, Nachgespräch (q_victoria_after_missed);
//   side ophelia → Ophelia geht allein (q_victoria_after_kept); Ophelia oder Victoria fallen → still QUEST.fail (q_victoria_void).
// GELESEN: met_*, Zuneigung, KNOWS (ophelia_x_kessler_list, victoria_*), brant_hollowed, cas_hollowed, STORY.weekday, STORY.archive,
//   STORY.hearing, STORY.talkHelp.place.
// NEUE FLAGS/VARS: q_victoria_ + d0, H, M, N1, N2, N3, I, rules, motion (hers|rowan), motion_d, side (ophelia|victoria), dont, told,
//   oph_asked, dont_d (Tag des „Don't.“), broke, c_phone, c_cut, c_sticker, c_laugh, c_infirmary, named, wrong, deal (soften|strike), deal_promised, deal_on,
//   interview (with|pippa), h_told, stop_asked, hidden, ask_nathan/ask_marit/ask_ravi (stopped|told|hid|none), k_cas, cas_talk, omit,
//   ending (A|B|B2|C), why (loud|kept), hearing (with|missed), after, ribbon, mimic_seen, void, cas_warned; ophelia_probation.
// NEUE FAKTEN: data/knowledge/k90-q-victoria.json. NEUER GEGENSTAND: „Victoria's Ribbon“ (sprites-items.js).
// NEU AUF DER KARTE: Bex' Archiv-Rechner im Studio (71-q-victoria-archive.js). OBERFLÄCHE: Fragenliste (71-q-victoria-hearing.js).
// ══════════════════════════════════════════════════════════════════════════════════════════════════════════════════
(function(world, scene){
const W = STORY.world, Q = STORY.quest, HR = STORY.hearing, AR = STORY.archive;
const ID = "victoria";
const F = (k) => (s) => !!(s.flags || {})[k], NF = (k) => (s) => !(s.flags || {})[k];
const AND = (...f) => (s) => f.every(g => g(s)), NOT = (f) => (s) => !f(s);
const V = (s, k) => (s.vars || {})[k];
const AL = (id) => (typeof DATA !== "undefined" && DATA.alias && DATA.alias[id]) || undefined;
const SAY = (id, text, o) => { const st = Object.assign({ say: id, text }, o || {});
  if (!("alias" in st)) Object.defineProperty(st, "alias", { enumerable: true, configurable: true, get: () => AL(id) }); return st; };
const ME = (t) => ({ say: "rowan", text: t });
const N = (t, o) => Object.assign({ text: t }, o || {});
const OPT = (t, steps, o) => Object.assign({ text: t, steps: (t.charAt(0) === "\"" ? [ME(t)] : []).concat(steps || []) }, o || {});
const SET = (k, v) => ({ run: (s) => { s.vars = s.vars || {}; s.vars["q_victoria_" + k] = typeof v === "function" ? v(s) : v; }, _h: ["set", "q_victoria_" + k] });
const FL = (k) => ({ flag: "q_victoria_" + k });
const VI = (t, o) => SAY("victoria", t, o);
const OP = (t, o) => SAY("ophelia", t, o);
const BX = (t, o) => SAY("bex", t, o);
const HA = (t, o) => SAY("hana", t, o);
const VC = (t, o) => SAY("vicar", t, o);
const LA = (t, o) => SAY("vivienne", t, o);
const HE = (t, o) => SAY("helical", t, o);
const CA = (t, o) => SAY("cas", t, o);
const PI = (t, o) => SAY("pippa", t, o);
const TR = (t, o) => SAY("trixie", t, o);
const CM = (t, o) => SAY("camille", t, o);
const NA = (t, o) => SAY("nathan", t, o);
const MA = (t, o) => SAY("marit", t, o);
const RA = (t, o) => SAY("ravi", t, o);
const RUN = (s) => Q.running(s, ID);
const MIN = (h, m) => h * 60 + (m || 0);
const NOT_HOST = (id) => (s) => { try { return !!(s.flags || {})["memories_back_" + id]
  || !(s.day >= 27 && typeof STORY.visitorHost === "function" && STORY.visitorHost(s) === id); } catch (e) { return true; } };
const UP = (id) => (s) => !(s.flags || {})[id + "_hollowed"] && NOT_HOST(id)(s);
const DAYS_ = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const RIBBON = ["green", "blue", "yellow", "lilac", "pink", "white", "gray"];
const DOW = (d) => ((d - 1) % 7 + 7) % 7;                       // 0 = Montag (Tag 1)
const DAYNAME = (d) => DAYS_[DOW(d)];
const WHEN = (s, d) => d === s.day ? "today" : d === s.day + 1 ? "tomorrow" : d - s.day >= 7 ? DAYNAME(d) + " week" : DAYNAME(d);
const NUMW = (n) => { const o = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen",
  "sixteen", "seventeen", "eighteen", "nineteen"], t = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
  n = Math.max(0, Math.round(n)); if (n >= 100) return "a hundred"; if (n < 20) return o[n]; return t[Math.floor(n / 10)] + (n % 10 ? "-" + o[n % 10] : ""); };
const CAP = (t) => t.charAt(0).toUpperCase() + t.slice(1);
const MAP = () => { try { return typeof CMAP !== "undefined" && CMAP && CMAP.A ? CMAP.A.id : null; } catch (e) { return null; } };
const BASEMAP = () => String(MAP() || "").replace(/__\d+$/, "");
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
const ON_QUAD = () => MAP() === "campus_core";
const IN_STUDIO = () => MAP() === "campus_east__1";
const D = (s, k) => V(s, "q_victoria_" + k) || 0;
const VS = (s, k) => V(s, "q_victoria_" + k);
const Fq = (k) => F("q_victoria_" + k), NFq = (k) => NF("q_victoria_" + k);
// G(c, steps): eine Gruppe von Schritten unter einer Bedingung (der Runner kennt keine Gruppen; jeder Schritt bekommt die Bedingung an
// sein eigenes when). Die Bedingung muss innerhalb der Gruppe stabil sein; die Schritte werden verändert, also immer frische Schritte geben.
const G = (c, steps) => steps.map(st => { if (!st) return st; const w = st.when;
  st.when = w == null ? c : (s) => !!c(s) && (typeof w === "function" ? !!w(s) : cmpCond(s, w)); return st; });

// ═══════════════ Tage ═══════════════
// Keine Termine an: 19/20 (Cup), 23 (Sturm), 26/27 (die Nacht an der Tür), 29 (Versammlung), 33 (Tryouts), 40 (Brants Fall),
// 47–49 (Zwischenprüfungen), 52, 54 (Night of Masks), 60/61 (Sturm, Tafel), 66 (wie 71-q-tobias.js). Start nicht an 18 (Inyas Party).
const NO_DAY = new Set([19, 20, 23, 26, 27, 29, 33, 40, 47, 48, 49, 52, 54, 60, 61, 66]);
const NO_START = new Set([18].concat(Array.from(NO_DAY)));
const okDay = (d) => !NO_DAY.has(d);
const MKT_DAYS = [6, 20, 34, 48, 62, 76, 90, 104, 111, 125, 139, 153, 167, 181, 195, 209];
const BUSYNIGHT = new Set([15, 17, 22, 25]);
const nightOk = (d) => okDay(d) && MKT_DAYS.indexOf(d) < 0 && !BUSYNIGHT.has(d);
const WD = (d) => DOW(d) <= 4 && okDay(d);
const nextWD = (from) => { for (let d = from; d < from + 14; d++) if (WD(d)) return d; return null; };
// Anhörung H: erster Di–Fr ab d0+6 (bis d0+13), frei, Tag davor ein Werktag (Rowans Fragen bis H−1 17:00 bei Ms. Kirishima).
// Antragsfrist M: letzter Werktag ≤ H−2. Frager N1–N3: Werktage ab d0+1 vor H−1 (fehlt einer, kommt er nicht). Startfenster geprüft
// für jeden Starttag 10–84 (Skript im Scratch, nicht im Repo): Lücken nur um die Sperrtage, längste sechs Tage.
const PLAN_DAYS = (d0) => {
  let H = null; for (let d = d0 + 6; d <= d0 + 13; d++) if (DOW(d) >= 1 && DOW(d) <= 4 && okDay(d) && WD(d - 1)) { H = d; break; }
  if (!H) return null;
  let M = null; for (let d = H - 2; d >= d0 + 1; d--) if (WD(d)) { M = d; break; }
  if (!M) return null;
  const lim = (d) => d && d < H - 1 ? d : null;
  const N1 = lim(nextWD(d0 + 1)), N2 = N1 && lim(nextWD(N1 + 1)), N3 = N2 && lim(nextWD(N2 + 1));
  if (!N1) return null;
  return { H, M, N1, N2: N2 || 0, N3: N3 || 0 };
};
const START_DAY_OK = (s) => s.day >= 10 && s.day <= 84 && DOW(s.day) <= 3 && !NO_START.has(s.day) && !BUSYNIGHT.has(s.day - 1) && !!PLAN_DAYS(s.day);
const PLAN = { run: (s) => { s.vars = s.vars || {}; const p = PLAN_DAYS(s.day) || PLAN_DAYS(s.day + 1) || { H: s.day + 7, M: s.day + 4, N1: s.day + 1, N2: 0, N3: 0 };
  const v = s.vars; v.q_victoria_d0 = s.day; v.q_victoria_H = p.H; v.q_victoria_M = p.M; v.q_victoria_N1 = p.N1; v.q_victoria_N2 = p.N2; v.q_victoria_N3 = p.N3; } };
// Interview-Abend: der nächste freie Abend vor der Anhörung (nicht an Sendeabenden Di/Fr, nicht Cas' Geburtstag 25 und Bex' Geburtstagssendung 39);
// gibt es keinen, kommt es nach der Anhörung (außerhalb der Quest; O-324)
const IDAY = (from, H) => { for (let d = from + 1; d < H; d++) if (nightOk(d) && DOW(d) !== 1 && DOW(d) !== 4 && d !== 39) return d; return null; };
const NIGHTDAY = (s) => DAYNAME(D(s, "d0") - 1);                  // die Nacht, in der das Archiv gelöscht wurde (Abend davor: der Clip)
const NIGHTRIB = (s) => RIBBON[DOW(D(s, "d0") - 1)];
const HDAY = (s) => WHEN(s, D(s, "H"));
const MDAY = (s) => WHEN(s, D(s, "M"));
const RDAY = (s) => WHEN(s, D(s, "H") - 1);
const ONDAY = (x) => x === "today" || x === "tomorrow" ? x : "on " + x;
const TERMDAY = (d) => { const o = ["", "first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth", "ninth", "tenth", "eleventh", "twelfth", "thirteenth",
  "fourteenth", "fifteenth", "sixteenth", "seventeenth", "eighteenth", "nineteenth", "twentieth"]; if (d <= 20) return o[d];
  const t = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"][Math.floor(d / 10)]; return d % 10 ? t + "-" + o[d % 10] : t.replace(/y$/, "ieth"); };
// Stand der Vorbereitung
const RULES = Fq("rules");
const MOTION = (s) => !!VS(s, "motion");
// Frist für den Antrag verstrichen (gleiche Schwelle wie MOTION_OPEN)
const MOTION_LATE = (s) => !(s.day < D(s, "M") || (s.day === D(s, "M") && s.minutes < MIN(16, 40)));
const MOTION_OPEN = (s) => RUN(s) && RULES(s) && !MOTION(s) && VS(s, "side") !== "ophelia" && (s.day < D(s, "M") || (s.day === D(s, "M") && s.minutes < MIN(16, 40)));
// Victoria bringt den Antrag selbst um 16:50 zu Ms. Kirishima (Faculty Wing, werktags bis 17:00): heute, wenn das noch geht, sonst am nächsten
// Werktag (nie nach der Frist M, weil MOTION_OPEN an M um 16:40 schließt)
const LODGE_D = (s) => WD(s.day) && s.minutes < MIN(16, 50) ? s.day : (nextWD(s.day + 1) || s.day + 1);
// Die Fragen des Ausschusses kommen am Werktag nach dem Antrag um 14:00 zu Victoria (Ms. Kirishima gibt sie ihr nach dem Unterricht)
const LIST_DAY = (s) => nextWD(D(s, "motion_d") + 1) || (D(s, "motion_d") + 1);
const LIST_OUT = (s) => MOTION(s) && (s.day > LIST_DAY(s) || (s.day === LIST_DAY(s) && s.minutes >= MIN(14)));
const LODGE_OPEN = (s) => RUN(s) && LIST_OUT(s) && VS(s, "side") !== "ophelia" && (s.day < D(s, "H") - 1 || (s.day === D(s, "H") - 1 && s.minutes < MIN(17)));
const HIDDEN = (s) => !!D(s, "hidden") && s.day <= D(s, "H");
const SIDE_OPH = (s) => VS(s, "side") === "ophelia" && !Fq("broke")(s);
const KNOWS_LIST = (s) => HR.unlocked(s, "list");
const AT_BENCH_NOW = (s) => ON_QUAD() && DOW(s.day) <= 4 && IN_WIN(s, MIN(14), MIN(17));   // sie sitzt gerade sichtbar auf ihrer Bank
const CAS_UP = UP("cas");
// Brant gefallen (Akt 2, Bibel-Flag brant_hollowed; Kanon-Tag 40): sein Telefon lag bis zum Morgen nach der Löschnacht in seinem Zimmer im
// dritten Stock, jemand von seinem Flur benutzte es (Annahme O-325); dann kam es mit seinen Sachen auf die Krankenstation.
const BRANT_DOWN = (s) => !!(s.flags || {}).brant_hollowed;

// ═══════════════ Anmelden ═══════════════
Q.def(ID, {
  title: "The Whole Truth",
  start: "q_victoria_start",
  window: (s) => s.day >= 10 && s.day <= 84 && UP(ID)(s) && UP("ophelia")(s),
  cheat: (s) => {
    if (s.day < 10) s.day = 10;
    while (!START_DAY_OK(s) && s.day < 84) s.day++;
    s.minutes = MIN(14, 30);
    s.flags = s.flags || {}; s.vars = s.vars || {};
    for (const id of ["victoria", "ophelia", "bex", "hana", "helical", "cas", "brant", "pippa", "trixie", "nathan", "marit", "ravi", "camille", "vivienne", "vicar"]) s.flags["met_" + id] = true;
  }
});

// ═══════════════ Vorher (rückwirkend): Brant äfft Victoria nach ═══════════════
const V_HERE = (s) => PLACE("victoria", s) === "rare_lobby";
scene("q_victoria_mimic", {
  steps: [
    { show: "brant" },
    N("Brant has the passage to the common room again, one shoulder on the frame. Two second-years are leaning in to hear something, and he is doing a voice for them: high, slow and very exact."),
    SAY("brant", `"'The lightning is the wrong blue. The clouds were painted by someone who had looked at clouds.'" He laughs before they do, a beat early, and then they do. "Relax. It's a joke. She doesn't even know it's a joke. That's the joke."`),
    N((s) => MET_("victoria")(s) ? "Across the lobby, by the window, Victoria is reading on her feet, the book held at exactly the height of her chin. She turns a page exactly when she meant to." : "Across the lobby, by the window, a girl in ribbons and lace is reading on her feet, the book held at exactly the height of her chin. She turns a page exactly when she meant to.", { when: V_HERE }),
    { think: "She heard. Or she didn't. I genuinely can't tell which, and I don't think he can either.", when: V_HERE },
    N((s) => MET_("victoria")(s) ? "It takes you a second to place the voice. Victoria's. She isn't in the lobby; that doesn't seem to be the point." : "Whoever he's doing isn't in the lobby. That doesn't seem to be the point.", { when: NOT(V_HERE) }),
    FL("mimic_seen"),
    { talk: true, time: 2 }
  ]
});

// ═══════════════ Start: die Vorladung ═══════════════
const LETTER = (s) => `*OFFICE OF THE CHANCELLOR. Miss O. Capulet, Year Two, Rare Hall. You are required to attend a disciplinary hearing in the Chancellor's Office, Administration Building, on ${DAYNAME(D(s, "H"))}, the ${TERMDAY(D(s, "H"))} day of term, at four o'clock in the afternoon.*`;
const LETTER2 = (s) => `*Matter: entry into the Broadcast Studio without leave on the night of ${NIGHTDAY(s)}, the ${TERMDAY(D(s, "d0") - 1)} day of term, and the deletion of recorded material belonging to Miss R. Calloway. Complainant: Miss R. Calloway. Present: the Chancellor; Ms. V. Laurent. The panel may exclude a student for the remainder of the term.*`;
scene("q_victoria_start", {
  background: "quad", endAt: "@stay",
  steps: [
    QUEST.begin(ID), PLAN, AR.wipe(), { run: (s) => { HR.start(NIGHTDAY(s)).run(s); if (!CAS_UP(s)) HR.noCas().run(s); } },
    { show: "victoria" },
    N((s) => `Victoria comes across the quad toward you at exactly her usual pace, parasol furled, a ${RIBBON[DOW(s.day)]} ribbon in her hair. She stops one step further away than most people would and looks at a point just beside your ear.`),
    VI(`"Rowan. I need to tell you something, and then I need to ask you something. The telling is longer."`),
    VI(`"At ten minutes past twelve, in the lunch hour, I went up to my sister's room to return her pencil. She was not there. On her desk there was a letter, face up. I read it, because it was face up. I will tell you what it said."`),
    N(LETTER), N(LETTER2),
    VI(`"The letterhead is navy, with the crest on the left. The signature is in black ink. The V goes below the line."`),
    { choice: [
      OPT("\"Ophelia wiped Bex's archive?\"", [VI(`"Every episode of The Top Deck. Sixty-one. Miss Calloway said so in the Mess at breakfast, at four minutes past seven, standing on a chair, in a voice I have not heard her use before."`)]),
      OPT("Wait for the rest.", [N("You wait. She seems to have expected that, and to approve of it.")])
    ] },
    VI(`"Yesterday evening, at eight minutes past nine, somebody played a clip on a telephone in the common room. It was me, last spring, at the open day, describing the Moonlight Butterfly for thirty seconds."`),
    VI(`"The stream cut it as a joke then, and took it down after nine hours, because my sister went to the studio. Yesterday it was back, on somebody else's account."`),
    VI(`"Somebody made my voice over it. Then four people made my voice. My sister was by the door. At twenty minutes to eleven she asked Mr. Abernathy for his studio key. She said I had left my parasol in the studio. I had not."`, { when: CAS_UP }),
    VI(`"Somebody made my voice over it. Then four people made my voice. My sister was by the door. When I came back from washing, my key to the commentary desk was on its hook by my door. In the morning it was on the hook the other way round."`, { when: NOT(CAS_UP) }),
    { run: (s) => { if (CAS_UP(s)) s.flags.q_victoria_k_cas = true; if (KNOWS(s, "ophelia_x_kessler_list")) HR.unlock("list").run(s); } },
    VI(`"She did it. She will say that she did it. She will not say why, because why is me."`),
    { choice: [
      OPT("\"Have you talked to her?\"", [
        VI(`"At a quarter past twelve she came up for her books. I said, 'I read your letter.' She said, 'Leave it. It's mine to carry.' Then she went to her class. She was eleven minutes early. She is never early. She is exactly on time."`),
        LEARN("ophelia_x_q_carry")
      ]),
      OPT("\"What do you want to do?\"", [
        N("She looks at you properly for a moment, which she almost never does, and then back at the place beside your ear."),
        VI(`"Nobody has asked me that this year." A pause. "I want to say what happened. In the room, to the Chancellor, in order."`),
        AFF(ID, 2, "Asked what I wanted")
      ], { hint: "Her" }),
      OPT("\"Does Ophelia know you saw it?\"", [
        VI(`"Yes. I told her. I do not keep things from her. She keeps things from me, which is different, and which I let her do."`)
      ])
    ] },
    VI(`"She has looked after me for eight years. It is my turn."`),
    LEARN("victoria_x_q_summons", "victoria_x_q_my_turn", "ophelia_x_q_deleted"),
    VI(`"I do not know how a hearing works. I do not know whether I am allowed in the room, or what I am allowed to say there. I should like you to help me find out. That is the asking part."`),
    { choice: [
      OPT("\"I'll find out how it works.\"", [VI(`"Thank you. I will be here, on the bench, from two until five, every afternoon until it is over. Pippa has written it on the card."`), AFF(ID, 1, "Said he would find out")]),
      OPT("\"Ophelia won't want you there.\"", [VI(`"No. She will not." Very evenly. "That is a different question from whether I go."`), VI(`"I will be here, on the bench, from two until five, every afternoon until it is over. Pippa has written it on the card."`)]),
      OPT("\"Are you sure? It'll be loud in there.\"", [
        VI(`"I am not sure. I have never been in a hearing. If it is loud I will leave, because I cannot stay in a loud room. That is not the same as not going."`),
        VI(`"I will be here, on the bench, from two until five, every afternoon until it is over. Pippa has written it on the card."`)
      ])
    ] },
    NOTE(ID, "Her sister Ophelia deleted Bex's whole stream archive after somebody played an old clip of Victoria in the Rare Hall common room. Ophelia has a hearing in the Chancellor's office; Victoria wants to give evidence."),
    { talk: true, time: 10 }
  ]
});

// ═══════════════ Ms. Kirishima: die Anhörungsordnung ═══════════════
scene("q_victoria_rules", {
  steps: [
    MET("hana", "Ms. Hana Kirishima"),
    ME("\"How does a disciplinary hearing work? In the Chancellor's office.\""),
    HA(`"Hearing Order, Article four." She does not need to look it up. "Nobody reads Article four. Sit, Mr. Vance. You are asking for Miss Victoria Capulet."`),
    { choice: [
      OPT("\"How did you know?\"", [HA((s) => `"I am the panel's clerk. I read out the questions. I have read the summons." A beat. "And she has asked me what time it is four times since ${s.day > D(s, "d0") ? "the summons went out" : "lunch"}, which she has never done. She knows what time it is."`)]),
      OPT("Nod.", [])
    ] },
    HA(`"Normally the panel asks, the complainant asks, everybody interrupts everybody, and the Chancellor stops it when she is bored. For Miss Victoria that room would be impossible. So."`),
    HA(`"Article four. A witness may ask, by written motion, that every question be put in writing in advance and answered one at a time, in order. Then one person speaks at a time. Nobody else. A companion may sit beside the witness. The companion does not speak."`),
    HA((s) => `"The companion may lodge two questions of his own, in writing, and say where in the list they go. By five o'clock the day before. That would be ${RDAY(s)}."`),
    HA((s) => `"The motion must come from the witness. Her name on it, her reasons in it. Not yours. It must be with me by five o'clock ${ONDAY(MDAY(s))}. After that the hearing runs the ordinary way."`),
    N("She takes a form from a drawer without looking, the way other people take a pencil: FORM 4-B, MOTION FOR WRITTEN QUESTIONS, with four ruled lines for reasons."),
    { choice: [
      OPT("\"Why do you know all this?\"", [HA(`"I judged for three years, when I could not play any more." Quietly. "Procedure is the only thing that never once lied to me."`), AFF("hana", 1, "Asked why procedure")]),
      OPT("\"Thank you, Ms. Kirishima.\"", [HA(`"Do not thank me. Get the motion in." A small pause. "And, Mr. Vance. The panel's questions come to the witness the day after the motion. Read them. One of them will be dangerous. They usually are."`)])
    ] },
    FL("rules"), FL("oph_cold"), LEARN("hana_x_q_article_four"),
    { talk: true, time: 5 }
  ]
});

// ═══════════════ Victoria: der Antrag ═══════════════
scene("q_victoria_motion", {
  steps: [
    { show: "victoria" },
    ME("\"There's a way for you to give evidence. Ms. Kirishima calls it Article four.\""),
    N("You tell her: questions in writing, one at a time, one voice, somebody beside her. She listens without moving and then asks for the form, and reads it twice, the second time with her finger under the line."),
    VI(`"One person speaking at a time." She says it as if she were reading it off a very good painting. "I did not know that a room could be made like that."`),
    VI(`"The reasons must be mine. Four lines."`),
    { choice: [
      OPT("\"Let's write it together. You say it, I'll help with the wording.\"", [
        N("She writes. You hand her words when she asks for one, and twice she gives one back: \"No. That is your word. Mine is this one.\" It takes nineteen minutes. Her capitals lean very slightly to the left."),
        N("*I cannot follow more than two people speaking. I will answer every question I am asked, completely. I should like the questions in writing so that I answer the right one. I should like Rowan Vance beside me.*"),
        SET("motion", "hers"), AFF(ID, 2, "Let me write it myself"), { time: 20 }
      ], { hint: "Hers" }),
      OPT("\"I'll write it for you. You just sign.\"", [
        N("You write it in your own hand, four tidy lines, and give it to her. She reads it twice."),
        VI(`"Every word is true, so I will sign it." She signs. The V goes below the line, like her sister's. "But it is in your hand. I should have liked it to be in mine."`),
        SET("motion", "rowan"), AFF(ID, -1, "Wrote it for me"), { time: 10 }
      ])
    ] },
    SET("motion_d", (s) => LODGE_D(s)), FL("oph_cold"),
    N("She folds the form once, exactly along the middle, and holds it flat on her knees like a tray with something on it."),
    VI((s) => LODGE_D(s) === s.day ? `"Ms. Kirishima is in the Faculty Wing until five. I will take it to her at ten minutes to five, myself, on my way. Pippa will write it on the card."`
      : `"Ms. Kirishima is in the Faculty Wing until five, on weekdays. I will take it to her ${WHEN(s, LODGE_D(s))} at ten minutes to five, myself. Pippa will write it on the card."`),
    LEARN("victoria_x_q_motion")
  ]
});

// ═══════════════ Victorias Antworten (dieselben in Probe und Anhörung) ═══════════════
// ctx: die Liste wurde schon mit Zusammenhang erzählt (R_LIST davor)
const CAS_KEY = (s) => !HR || HR.cas(s);
// Ophelias Liste (O-319): grünes Notizbuch, elf Einträge in sechs Jahren (seit Victoria zwölf war), acht aus Wellbourne, drei auf der Insel, alle
// drei Mr. Kessler (Kanon: Ophelia hat schon in Woche 2 „three entries on him“, 93-talk-g5.js). Victoria sah das Heft zuletzt am sechsten
// Tag; was seitdem darin steht, weiß sie nicht und sagt das auch. Zeilen mit „§“ vorn sind Erzählung (ASTEPS).
const LIST_ENTRIES = [`"Mr. Kessler is in it three times: the first for making my voice, at the open day last spring; the second on the third day of term, on the quad, for moving my parasol to see what I would do; the third on the sixth day of term, in the Mess, for making my voice again."`,
  `"I last saw the notebook on the sixth day of term. I do not know what she has written in it since."`];
const ANS = {
  V_NIGHT: (s) => [`"In the common room until a quarter to eleven. Then in the washroom on our landing until five minutes past eleven. Then in my room, two hundred and three, until the morning. Pippa was asleep at eleven minutes past eleven. She breathes differently when she is asleep."`,
    `"At eight minutes to twelve I heard my sister's step on the stairs, going down. At twenty-six minutes past twelve I heard it going up. I know her step. She puts her left foot down on the outside edge."`],
  L_KEY: (s) => CAS_KEY(s) ? [`"With Mr. Abernathy's key. He has a key to the studio because he is on the second desk. At twenty minutes to eleven, in the lobby, my sister asked him for it. She said I had left my parasol in the studio."`,
    `"I had not. My parasol was in the stand by my door, where it is every night. She gave him the key back in the Mess at breakfast, at nineteen minutes past seven."`]
    : [`"With my key, I think. I have a key to the commentary desk. It hangs on the hook by my door. When I came back from washing at five minutes past eleven, it was on the hook. In the morning it was on the hook again, but the other way round. I did not see who turned it."`],
  R_KEY: () => [`"I cannot see into Mr. Abernathy's head. I can tell you what was said. He asked her, 'Is it for anything I should know about?' She said, 'Parasol.' He said, 'Bring it back by breakfast.' Nothing else was said."`,
    `"Mr. Abernathy always asks a second question when he does not believe an answer. He did not ask one. He should not be in trouble for believing my sister. I believe her too, nearly always."`],
  L_CLIP: (s) => [`"Yes. At eight minutes past nine, on a telephone, on the low table by the window. Twice. The second time somebody made my voice over it. Then four people made my voice. I was in the green chair. My ribbon was ${NIGHTRIB(s)}."`,
    `"They were laughing at how I sounded. In the clip I am describing the Moonlight Butterfly. It is a very good painting."`],
  LIST_BARE: (s) => [`"Yes. Last spring, at the open day, the stream cut thirty seconds of my commentary as a joke. My sister went to the studio and asked Miss Calloway to take it down, and Miss Calloway did."`,
    `"My sister also keeps a list. It is a green notebook in the second drawer of her desk. There are eleven entries in it, with dates, since I was twelve. Eight are people in Wellbourne. Three are here."`].concat(LIST_ENTRIES, [
    `§She gives the eight from Wellbourne as well, one after another, with names, dates and places, in exactly the same voice. It takes a long time, and she does not hurry it.`]),
  LIST_CTX: () => [`"Once. Last spring she went to the studio and asked Miss Calloway to take a clip down. And the list, which I have told you about. She has never done anything to anybody in it."`],
  R_LIST: (s) => [`"So that she does not have to do anything. When somebody is unkind to me she writes down the name and the date, and then she has done something, and she can go to sleep. She told me so when I was twelve."`,
    `"There are eleven entries in six years. Eight are people in Wellbourne, three are Mr. Kessler. In six years she has done one thing about any of it: last spring she went to the studio and asked Miss Calloway to take a clip down, and Miss Calloway did. And then ${NIGHTDAY(s)}."`,
    LIST_ENTRIES[0]],
  R_KNEW: (s) => [`"Yes. Since I was twelve. It is a green notebook in the second drawer of her desk. Eleven entries, with dates. Eight are people in Wellbourne."`].concat(LIST_ENTRIES),
  R_WHY: (s) => [`"Because the clip was up again, and she believed Miss Calloway had put it there. When it played, she said by the door, 'Calloway swore it was gone.' Then she went out."`,
    `"Miss Calloway says that she did not put it there. If she did not, my sister was wrong about who. She was not wrong that it was up."`],
  R_MIND: () => [`"No. I have said so to my sister. She does not believe me, because she minds for me. That is not the same thing as me minding."`]
};
const ANSWER = (s, q, ctx) => {
  if (q === "B_BEFORE") return ctx ? ANS.LIST_CTX(s) : ANS.LIST_BARE(s);
  if (q === "V_LIST") return ctx ? [`"Yes. I have told you why she keeps it, and what is in it."`] : [`"Yes."`].concat(ANS.LIST_BARE(s).slice(1));
  return (ANS[q] || (() => [`"I do not know."`]))(s);
};
// Antwortzeilen als Schritte (Text zur Laufzeit; bis zu fünf Zeilen; „§“ = Erzählung)
const ASTEPS = (L) => [0, 1, 2, 3, 4].map(k => [
  VI((s) => String(L(s)[k] || ""), { when: (s) => !!L(s)[k] && String(L(s)[k]).charAt(0) !== "§" }),
  N((s) => String(L(s)[k] || "").slice(1), { when: (s) => !!L(s)[k] && String(L(s)[k]).charAt(0) === "§" })
]).reduce((x, y) => x.concat(y), []);

// ═══════════════ Victoria: Fragenliste, Probe, Telefon, Interview, Ausweichen ═══════════════
const LABEL_Q = (s, q) => HR.text(s, q);
scene("q_victoria_list", {
  steps: [
    { show: "victoria" },
    VI((s) => s.day === LIST_DAY(s) ? `"Ms. Kirishima gave me the panel's questions at two o'clock. I will tell you them in order."` : `"Ms. Kirishima gave me the panel's questions on ${DAYNAME(LIST_DAY(s))}, at two o'clock. I will tell you them in order."`),
    ...[0, 1, 2, 3, 4].map(i => VI((s) => { const P = HR.panel(s); const q = P[i]; if (!q) return "";
      const who = { vicar: "The Chancellor", vivienne: "Ms. Laurent", bex: "Miss Calloway" }[HR.who(q)]; return `"${CAP(["first", "second", "third", "fourth", "fifth"][i])}. ${who}: ${LABEL_Q(s, q).replace(/^"|"$/g, "")}"`; },
      { when: (s) => !!HR.panel(s)[i] })),
    VI(`"I will answer all of them completely. That is not a decision. It is only what will happen."`),
    FL("list_heard"), { talk: true, time: 3 }
  ]
});
// Probe: Rowan stellt die Fragen des Ausschusses der Reihe nach (Wortlaut in seinem Mund), Victoria antwortet wie am Tag; nach jeder Frage
// „Next one.“ oder aufhören (höchstens zwei Wahlmöglichkeiten). Wer die Listenfrage probt, hört die Liste (unlock list); wer die
// Schlüsselfrage probt, hört Mr. Abernathys Namen (Flag k_cas → Gesprächsoption bei Cas).
const REH_Q = { V_NIGHT: "\"Where were you that night, between eleven and one?\"", V_LIST: "\"Does your sister keep a list of names?\"",
  L_KEY: "\"How did your sister get into the studio?\"", L_CLIP: "\"Was the clip played in the common room?\"",
  B_BEFORE: "\"Has your sister done anything like this before?\"" };
const LISTQ = (q) => q === "B_BEFORE" || q === "V_LIST";
const REH_STEP = (i) => { const q = (s) => HR.panel(s)[i];
  return G((s) => !!q(s) && !VS(s, "rstop"), [
    ME((s) => REH_Q[q(s)] || HR.text(s, q(s))),
    ...ASTEPS((s) => ANSWER(s, q(s), false)),
    { run: (s) => { if (LISTQ(q(s))) HR.unlock("list").run(s); if (q(s) === "L_KEY" && CAS_UP(s) && HR.cas(s)) s.flags.q_victoria_k_cas = true; } },
    { when: (s) => LISTQ(q(s)), think: "Eleven entries, with dates, read out in front of the Chancellor. Out of nowhere it sounds like a hit list. It isn't. But nobody in that room will have heard why." },
    Object.assign(LEARN("ophelia_x_kessler_list", "ophelia_x_q_list_eleven"), { when: (s) => LISTQ(q(s)) }),
    { when: (s) => q(s) === "L_KEY" && CAS_UP(s) && HR.cas(s), think: "And Cas gets named, by name, as the boy who handed over a key in the middle of the night." },
    { choice: [
      OPT("\"Next one.\"", [], { when: (s) => !!HR.panel(s)[i + 1] }),
      OPT("\"That's enough for today.\"", [SET("rstop", 1)], { when: (s) => !!HR.panel(s)[i + 1] }),
      OPT("\"That was the last one.\"", [], { when: (s) => !HR.panel(s)[i + 1] })
    ] }
  ]); };
scene("q_victoria_rehearse", {
  steps: [
    { show: "victoria" },
    SET("rstop", 0),
    VI((s) => `"Ask me them in order. I will answer the way I will answer ${HDAY(s) === "tomorrow" ? "tomorrow" : "on " + HDAY(s)}. I do not know another way."`),
    ...[0, 1, 2, 3, 4].map(REH_STEP).reduce((x, y) => x.concat(y), []),
    VI((s) => VS(s, "rstop") ? `"Thank you. It is easier the second time. Not different. Easier."` : `"That is all of them. Thank you. It is easier the second time. Not different. Easier."`),
    Object.assign(AFF(ID, 1, "Practiced with me"), { when: NFq("rehearsed") }), FL("rehearsed"), { time: 10 }
  ]
});
scene("q_victoria_phone", {
  steps: [
    { show: "victoria" },
    ME("\"Who was holding the telephone? In the common room.\""),
    VI(`"I do not know who. I know the telephone."`),
    VI(`"A gold case. A scratch from the top left corner down toward the camera, about the length of my little finger. On the back, a sticker of a bulldog wearing a gold chain."`),
    // Ist Brant gefallen, hielt es jemand anders von seinem Flur (Kopf: O-325)
    VI(`"The hand that held it had no rings on it. It tapped the case all the same, as if there ought to be some. He laughed first, before the clip reached the part that was meant to be funny. Then the others laughed."`, { when: BRANT_DOWN }),
    VI(`"The hand that held it had rings on three fingers, and tapped them on the case. He laughed first, before the clip reached the part that was meant to be funny. Then the others laughed."`, { when: NOT(BRANT_DOWN) }),
    VI(`"I did not look at his face. I do not keep faces. I keep everything else."`),
    FL("c_phone"), LEARN("victoria_x_q_phone"),
    { talk: true, time: 2 }
  ]
});
scene("q_victoria_ask_interview", {
  steps: [
    { show: "victoria" },
    ME("\"Bex wants something in return for her help. An interview with you. On The Top Deck. No cuts.\""),
    ...G(Fq("deal_promised"), [
      VI(`"You told her yes. Before you asked me."`),
      N((s) => ON_QUAD() ? "She is quiet for a long time, long enough for the fountain to do whatever it does three times over." : "She is quiet for a long time, long enough to have counted something, and you suspect she did."),
      VI(`"I will do it, because a promise was made in my name, and a promise should stand. But I should have liked to be asked. That is the part I minded."`),
      AFF(ID, -2, "Promised for me")
    ]),
    ...G(NFq("deal_promised"), [
      VI(`"No cuts." She considers it the way she considers a card. "The last time I was on the stream I was cut into thirty seconds and laughed at. I have never been asked what I think. I have only been played."`),
      VI(`"Yes. I should like that. Will she ask me about the painting?"`),
      { choice: [OPT("\"I'll make sure she does.\"", [VI(`"Then I will wear a good ribbon."`)]), OPT("\"I don't know. Ask her.\"", [VI(`"I will. That is a better answer."`), AFF(ID, 1, "Did not promise for her")])] },
      AFF(ID, 1, "Asked me first")
    ]),
    FL("deal_on"), { run: (s) => { if (VS(s, "deal") === "strike") HR.strike().run(s);
      s.vars.q_victoria_I = IDAY(s.day, D(s, "H")) || 0; } },
    VI((s) => `"Miss Calloway says ${WHEN(s, D(s, "I"))} at seven, in the studio. I will be there at six minutes to seven. If you were there too, I should like that."`, { when: (s) => !!D(s, "I") }),
    VI(`"Miss Calloway says after the hearing, not before. She does not want it to look like a bargain, even though it is one. She will tell me the day."`, { when: (s) => !D(s, "I") }),
    LEARN("bex_x_q_interview_asked"),
    { talk: true, time: 3 }
  ]
});
scene("q_victoria_hide", {
  steps: [
    { show: "victoria" },
    ME((s) => `"What will you do if people ask you about it before ${HDAY(s) === "tomorrow" ? "tomorrow" : HDAY(s) === "today" ? "four o'clock" : HDAY(s)}? People are going to ask."`),
    VI(`"I will tell them. All of it. If somebody asks me a question, I answer the question. I cannot do anything else."`),
    N((s) => ON_QUAD() ? "She looks at the fountain for a long time. Forty seconds. You count, because she would." : "She looks at nothing in particular for a long time. Forty seconds. You count, because she would."),
    VI(`"But I do not have to be where people ask." Slowly, as if she were reading it off something a long way away. "I must answer what I am asked. I am not obliged to be asked."`),
    VI(`"Nurse Moreau has a room at the back with the blinds down. She lets me sit there when the Mess is too loud. I will sit there in the afternoons until it is over. Pippa will write it on the card."`),
    VI(`"Thank you. You did not tell me what to do. You asked me what I would do. Then I knew."`),
    N("She furls the parasol, stands, and goes, at exactly her usual pace, the long way round the fountain toward the infirmary.", { when: AT_BENCH_NOW }),
    { exit: "victoria", when: AT_BENCH_NOW },
    SET("hidden", (s) => s.day), AFF(ID, 2, "Let me think of it myself"), LEARN("victoria_x_q_hides"),
    { talk: true, time: 3 }
  ]
});
scene("q_victoria_omit", {
  steps: [
    { show: "victoria" },
    ME("\"When they ask about Ophelia, could you leave the list out? Just that part.\""),
    N("She does not answer at once. When she does, it is very quiet, and very exact."),
    VI(`"You are asking me to be less than true. I cannot be less."`),
    VI(`"Please do not ask me again. I will still like you. But I will remember that you asked."`),
    FL("omit"), AFF(ID, -2, "Asked me to leave things out"),
    { talk: true, time: 2 }
  ]
});
scene("q_victoria_confess", {
  steps: [
    { show: "victoria" },
    ME("\"I have to tell you something. Ophelia asked me to keep you out of the hearing. I said I would. She told the Chancellor she wants no witnesses.\""),
    VI(`"Thank you for telling me." No pause at all. "I will tell her that I am coming. She can take back what she told the Chancellor. She will be very angry. She will do it anyway, because I will be standing in front of her when I say it."`),
    VI(`"You decided for me, and then you undid it. The second part is the part I will remember longer."`),
    FL("broke"), SET("side", "victoria"), FL("told"), AFF("ophelia", -3, "Broke his word to me"),
    { talk: true, time: 3 }
  ]
});

// ═══════════════ Victoria sagt es Ophelia selbst (q_victoria_tell) ═══════════════
scene("q_victoria_tell", {
  background: "@view", endAt: "@stay",
  steps: [
    { show: "victoria" },
    ME("\"Ophelia should hear it from you. That you're going in.\""),
    VI((s) => `"Yes. She is behind the third pillar of the colonnade. She has been there since four minutes past two${s.day > D(s, "d0") ? ", every afternoon since the letter" : ""}. I will call her."`, { when: (s) => !HIDDEN(s) && s.minutes >= MIN(14, 4) }),
    VI(`"Yes. At four minutes past two she will be behind the third pillar of the colonnade. She is always exactly on time for it. We will wait for her."`, { when: (s) => !HIDDEN(s) && s.minutes < MIN(14, 4) }),
    N("You wait. Victoria does not look at the colonnade once. At four minutes past two she nods, very slightly, to nobody.", { when: (s) => !HIDDEN(s) && s.minutes < MIN(14, 4) }),
    { run: (s) => { if (!HIDDEN(s) && s.minutes < MIN(14, 4)) s.minutes = MIN(14, 4); } },
    VI((s) => `"Yes. She is on the bench outside the door, reading the same page. She has been there ${D(s, "hidden") === s.day ? "since I came in" : "every afternoon since I started sitting in here"}. I will call her."`, { when: HIDDEN }),
    N("She does not raise her voice. She says, at an ordinary volume, \"Ophelia,\" and after a moment her sister comes out from behind the third pillar as if she happened to be passing it, hands on her hips.", { when: NOT(HIDDEN) }),
    N("She does not raise her voice. She says, at an ordinary volume, \"Ophelia,\" and after a moment the door opens and her sister comes in as if she happened to be passing it, hands on her hips.", { when: HIDDEN }),
    { show: ["victoria", "ophelia"] },
    OP(`"I wasn't —" She stops. Victoria is looking at the place beside her ear, perfectly patiently. "Fine. What."`),
    VI((s) => `"${CAP(ONDAY(HDAY(s)))} I am going to give evidence. Ms. Kirishima has a rule. The questions will be written down and one person will speak at a time. Rowan found the rule. I wrote the motion."`, { when: (s) => VS(s, "motion") === "hers" }),
    VI((s) => `"${CAP(ONDAY(HDAY(s)))} I am going to give evidence. Ms. Kirishima has a rule. The questions will be written down and one person will speak at a time. Rowan found the rule and wrote the motion. I signed it."`, { when: (s) => VS(s, "motion") === "rowan" }),
    VI(`"I am going to give evidence at your hearing. Rowan is finding out how. I wanted you to hear it from me and not from the landing."`, { when: (s) => !MOTION(s) && !MOTION_LATE(s) }),
    // Frist für den Antrag vorbei (auch am Anhörungstag selbst, O-327): die Anhörung läuft auf die gewöhnliche Art (O-350)
    VI((s) => `"I am going to give evidence at your hearing, ${HDAY(s)} at four. The ordinary way. Nothing written down, everybody at once." A breath. "I wanted you to hear it from me and not from the landing."`, { when: (s) => !MOTION(s) && MOTION_LATE(s) }),
    OP(`"Don't."`),
    VI(`"I am going to."`),
    N("Ophelia looks at you, briefly and with great precision, the way you'd look at the person who left a gate open. Then back at her sister."),
    OP(`"They'll ask you things. You'll answer them. All of them."`),
    VI(`"Yes."`),
    OP(`"Meaning what. Meaning you know what you'll say and you're going anyway."`),
    VI(`"Meaning that I have watched you carry things for eight years, and I have let you, because you needed to. Now I need to."`),
    N("For a long moment nobody says anything. Then Ophelia sits down on the far end of the bench, as far from her sister as the bench allows, and looks at the fountain too.", { when: NOT(HIDDEN) }),
    N("For a long moment nobody says anything. Then Ophelia sits down on the other chair, as far from her sister as the little room allows, and looks at the drawn blinds too.", { when: HIDDEN }),
    OP(`"Four o'clock. Don't be late."`),
    VI(`"I am never late."`),
    OP(`"I know." Not to either of you, particularly.`),
    N("She stays exactly long enough for it to count, and then goes back to her pillar.", { when: NOT(HIDDEN) }),
    N("She stays exactly long enough for it to count, and then goes back out to her bench by the door.", { when: HIDDEN }),
    { exit: "ophelia" },
    SET("side", "victoria"), FL("told"), FL("dont"), AFF(ID, 2, "Let me tell her myself"), AFF("ophelia", -1, "Helped her anyway"),
    LEARN("ophelia_x_q_dont"),
    { talk: true, time: 10 }
  ]
});

// ═══════════════ Ophelia: „Don't.“ (Abendereignis) ═══════════════
scene("q_victoria_dont", {
  background: "@view",
  steps: [
    { show: "ophelia" },
    N("Ophelia falls into step beside you out of nowhere, hands in the pockets of the red jacket, sleeves shoved to the elbow. She doesn't say hello. She never does."),
    OP(`"Don't."`),
    { choice: [OPT("\"Don't what?\"", [OP(`"Don't help her. She told me she's going in. Or she will. She tells me everything; that's the problem."`)]), OPT("Wait.", [OP(`"She's going to try to give evidence. You're helping. Don't."`)])] },
    OP(`"They'll ask her what I've done before. She'll tell them. She'll tell them about things that are mine, in a room full of people writing it down. In her voice. Then it's in a file: Victoria Capulet, needs looking after."`),
    OP(`"Tell her it's handled. You're the one she listens to this week. I'll tell the Chancellor I want no witnesses, and it's done."`),
    { choice: [
      OPT("\"Why won't you just tell them why you did it?\"", [
        OP(`"Leave it. It's mine to carry."`),
        N("She says it exactly the way Victoria said she said it. Word for word. You suspect she has said it before, to herself, a great deal."),
        LEARN("ophelia_x_q_carry")
      ]),
      OPT("Say nothing yet.", [])
    ] },
    { choice: [
      OPT("\"All right. I'll keep her out of it.\"", [
        OP(`"Good." She nods once, as if a box had been ticked. "I'll see the Chancellor tomorrow. Thanks, Vance."`),
        N("She goes. Her shoulders come down a quarter of an inch."),
        SET("side", "ophelia"), AFF("ophelia", 2, "Kept her out of it"), { exit: "ophelia" }
      ], { hint: "Ophelia's way" }),
      OPT("\"It's her decision. Not mine. Not yours.\"", [
        OP(`"Meaning what."`),
        ME("\"Meaning she asked me to help her find out how. Not whether.\""),
        OP(`"She doesn't know what she's walking into."`),
        ME("\"Then tell her. She'll listen to you. She won't stop.\""),
        N("Ophelia looks at you for a long time with her sister's sky-blue eyes in a face that is nothing like her sister's. Then she turns and walks off without another word."),
        SET("side", "victoria"), AFF("ophelia", -1, "Wouldn't keep her out"), AFF(ID, 1, "Left it to me"), { exit: "ophelia" }
      ], { hint: "Victoria's way" })
    ] },
    FL("dont"), SET("dont_d", (s) => s.day), LEARN("ophelia_x_q_dont"),
    { talk: true, time: 5 }
  ]
});

// ═══════════════ Die Frager (Nathan, Marit, Ravi) ═══════════════
const LEAK_STEPS = (who) => [
  VI(`"Yes. She did. I will tell you all of it, because you asked."`),
  N("And she does. The clip, the voices, the key, the sixty-one episodes. Then, because the whole of it is the answer, the rest of it: the studio last spring, and the green notebook in the second drawer, eleven entries with dates, eight from Wellbourne and three of them Mr. Kessler."),
  SET("ask_" + who, "told"), { run: (s) => HR.leak().run(s) }
];
scene("q_victoria_ask_nathan", {
  background: "quad", endAt: "@stay",
  steps: [
    { show: ["victoria", "nathan"] },
    N("Nathan arrives at the bench at speed, the way weather arrives, a doughnut in one hand."),
    NA(`"VICTORIA. Is it true your sister —"`),
    N("The question is half out. Once it is all the way out, she will answer it: all of it."),
    { choice: [
      OPT("\"Nathan. Not now. Ask me later, not her.\"", [
        NA(`"Oh. OH." He looks from you to her and back, and something nearly visible goes on behind his face. "Right. Later. You. Got it." He takes a bite of the doughnut in a tactful sort of way and goes.`),
        SET("ask_nathan", "stopped"), AFF("nathan", -1, "Shooed me off"), AFF(ID, 1, "Stood in the way of a question")
      ], { hint: "Head him off" }),
      OPT("\"Nathan, Baylee's looking for you. Something about a goat.\"", [
        NA(`"A GOAT?" He is already gone, at speed, the way weather leaves.`),
        VI(`"There is no goat." Not a reproach. A correction, for the record. "You said something untrue so that I would not have to say something true."`),
        SET("ask_nathan", "stopped"), AFF(ID, -1, "Told a kind lie in front of me")
      ]),
      OPT("Let him ask.", [NA(`"— broke into the studio and wiped Bex's whole show? Because Ed says it was a ghost and I said ghosts can't use keys, and Ed said —"`)].concat(LEAK_STEPS("nathan"), [
        NA(`"Eleven? With DATES? That's —" For once he lowers his voice, which brings it down to merely loud. "That's a lot of dates."`),
        N("He leaves at a jog. By supper, you suspect, it will be a lot of dates in a lot of places.")
      ]))
    ] },
    { exit: "nathan" },
    { talk: true, time: 3 }
  ]
});
scene("q_victoria_ask_marit", {
  background: "quad", endAt: "@stay",
  steps: [
    { show: ["victoria", "marit"] },
    N((s) => (MET_("marit")(s) ? "Marit" : "A girl with orange bows in her hair") + " sweeps up to the bench as if it were a stage and she had been cued."),
    MA(`"Victoria! Darling girl. The WHOLE of Rare Hall is saying your sister is a cat burglar. Tell me —"`),
    { choice: [
      OPT("\"Marit, she doesn't want to talk about it.\"", [
        MA(`"Oh." The voice drops to the real one, quick and ordinary. "Sorry. Sorry, that was a lot of me." She mimes zipping her mouth and goes.`),
        SET("ask_marit", "stopped"), AFF(ID, 1, "Stood in the way of a question")
      ], { hint: "Head her off", when: MET_("marit") }),
      OPT("\"She doesn't want to talk about it.\"", [
        MA(`"Oh." The voice drops to something quick and ordinary. "Sorry. That was a lot of me." She mimes zipping her mouth and goes.`),
        SET("ask_marit", "stopped"), AFF(ID, 1, "Stood in the way of a question")
      ], { hint: "Head her off", when: NOT(MET_("marit")) }),
      OPT("Let her ask.", [MA(`"— everything. Did she really do it? I'm a vault."`)].concat(LEAK_STEPS("marit"), [
        MA(`"A LIST." She says it to the whole quad, and the whole quad, on balance, hears it. "Like a villain. Like a GOOD villain."`)
      ]))
    ] },
    { exit: "marit" },
    { talk: true, time: 3 }
  ]
});
scene("q_victoria_ask_ravi", {
  background: "quad", endAt: "@stay",
  steps: [
    { show: ["victoria", "ravi"] },
    N((s) => (MET_("ravi")(s) ? "Ravi" : "A tall boy with an undercut and a gold stud in one ear") + " sits down at the other end of the bench as if by accident and leans in, very conspiratorial, though there is nobody to conspire against."),
    RA(`"Between us. Purely between us. Is it true about —"`),
    { choice: [
      OPT("\"There's nothing to hear, Ravi.\"", [
        RA(`"There is always something to hear." He stands, unoffended. "But not today. Understood. I was never here."`),
        SET("ask_ravi", "stopped"), AFF(ID, 1, "Stood in the way of a question")
      ], { hint: "Head him off", when: MET_("ravi") }),
      OPT("\"There's nothing to hear.\"", [
        RA(`"There is always something to hear." He stands, unoffended. "But not today. Understood. I was never here."`),
        SET("ask_ravi", "stopped"), AFF(ID, 1, "Stood in the way of a question")
      ], { hint: "Head him off", when: NOT(MET_("ravi")) }),
      OPT("Let him ask.", [RA(`"— your sister? The studio? I hear things. I only want to hear the right things."`)].concat(LEAK_STEPS("ravi"), [
        RA(`"Eleven." He says it the way other people say a price. "Thank you. I never said a thing." He is gone before you can ask where it is going.`)
      ]))
    ] },
    { exit: "ravi" },
    { talk: true, time: 3 }
  ]
});

// ═══════════════ Hinweise: Pippa, Trixie, Cas, Camille ═══════════════
scene("q_victoria_pippa", {
  steps: [
    { show: "pippa" },
    ME("\"A sticker of a bulldog in a gold chain. Ever seen one?\""),
    PI(`"Gus's sticker machine, top row, the one nobody can win. A bulldog in a chain. Very bad composition: the chain's brighter than the dog." She frames it with her fingers.`),
    PI(`"I've seen exactly one. On a gold phone case, at the second-years' table by the window in the Mess. Third floor lot. I didn't take the picture. Some things don't want light on them."`),
    FL("c_sticker"), { talk: true, time: 2 }
  ]
});
scene("q_victoria_trixie", {
  steps: [
    { show: "trixie" },
    ME("\"Do you know anybody who laughs before the joke? Like they're telling everyone when to laugh?\""),
    TR(`"Oh! Brant does that." Immediately, and then she goes very quiet and very practical. "He laughs first so you have to. Like a bell for dinner. I don't laugh any more. He doesn't like that, but he's never said."`, { when: NOT(BRANT_DOWN) }),
    TR(`"Oh! Brant did that." Immediately, and then she goes very quiet and very practical. "He laughed first so you had to. Like a bell for dinner." A pause. "He's in the ward now. But the boys on his floor still do it. Like they're keeping his chair warm."`, { when: BRANT_DOWN }),
    FL("c_laugh"), { talk: true, time: 2 }
  ]
});
scene("q_victoria_cas", {
  steps: [
    { show: "cas" },
    ME("\"The night the studio was wiped. Ophelia borrowed your key.\""),
    CA(`"And Abernathy, tragically, handed it over." The broadcast voice, for one sentence, and then it switches off and he is just a boy with a scarf. "She said Victoria left her parasol in there. I asked if it was for anything I should know about. She said 'parasol'. I said bring it back by breakfast. She did."`),
    CA(`"I didn't know. I really didn't. Does that — is that going to come up?"`),
    { choice: [
      OPT("\"It might. Somebody will ask how she got in.\"", [CA(`"Right." Quietly. "Then I'd rather somebody also asked whether I knew. That's all. If anybody's asking anything."`)]),
      OPT("\"Not if I can help it.\"", [CA(`"Thanks." Barely a smile. "I'm a coward about Chancellors. I've only just found out."`)])
    ] },
    FL("cas_talk"), { run: (s) => HR.unlock("key").run(s) }, LEARN("cas_x_q_key"),
    { talk: true, time: 3 }
  ]
});
scene("q_victoria_camille", {
  steps: [
    { show: "camille" },
    ME("\"Brant Kessler's things. Is his phone here?\""),
    CM((s) => `"It came down from his room in Rare Hall ${D(s, "d0") === s.day ? "this morning" : "on " + DAYNAME(D(s, "d0")) + " morning"}, with the rest of his things, in a bag with his name on it. It is in a locked drawer until somebody from his family says otherwise." Gentle, and very exact. "Why?"`),
    { choice: [
      OPT("\"A clip was put up from it that's about to get a girl sent home. I need to see the case. Not the inside.\"", [
        N("Camille looks at you for a long moment, then unlocks the drawer and holds the bag up to the light without opening it."),
        N("A gold case. A scratch from the top left corner toward the camera, about the length of a little finger. On the back, a sticker of a bulldog in a gold chain."),
        CM(`"The case. Nothing more. When did you last eat, by the way? No. Truly."`),
        FL("c_infirmary"), AFF("camille", 1, "Gave a real reason")
      ], { hint: "A reason" }),
      OPT("\"I just want a look.\"", [CM(`"Then no." Not unkindly. "Things in that drawer belong to people who can't say yes. I say no for them."`)])
    ] },
    { talk: true, time: 3 }
  ]
});

// ═══════════════ Helical: gelöschte Daten ═══════════════
scene("q_victoria_helical", {
  steps: [
    MET("helical", "Professor Cornelius Helical"),
    ME("\"Professor, can recordings be got back once they're deleted?\""),
    HE(`"Forgive me — 'deleted' is a promise the machine makes and rarely keeps. It only forgets where it put things. The things stay, until something new is written over them."`),
    HE(`"You mean Miss Calloway's archive, I think. The whole campus means Miss Calloway's archive this week."`),
    HE((s) => `"If she has gone on recording to the same machine since, each evening has written over a little more. If she stops today, I could bring back perhaps ${NUMW(AR.guess(s))} parts in a hundred. Tomorrow, fewer. The arithmetic is not kind, and it is not interested in being kind."`),
    HE(`"Ask her to stop. Then I will fetch the machine in the morning, apologize to it, and give it back two days later. I make no promises on its behalf."`),
    FL("h_told"), LEARN("helical_x_q_recover"),
    { talk: true, time: 5 }
  ]
});

// ═══════════════ Bex: der Schnitt, der Name, der Handel, das Anhalten ═══════════════
scene("q_victoria_bex_cut", {
  steps: [
    { show: "bex" },
    MET("bex", "Bex Calloway"),
    ME("\"The clip of Victoria they played in the common room. Was that yours?\""),
    BX(`"Was it MINE." She takes the headset off, which you have never seen her do. "Storm. That's my cut. The pull from the open day last spring, with my jump at second nineteen and my fade at the end. I took it down after nine hours. Nine. I put it in DEAD AIR."`),
    BX(`"Somebody downloaded it in those nine hours and sat on it for a year like a dragon on a very small, very cruel egg."`),
    BX(`"New account. No name. Somebody who was on this island last spring, Storm. Not a first-year. That's all I've got, and it's making me want to throw a chair."`),
    FL("c_cut"), LEARN("bex_x_q_cut"),
    { talk: true, time: 3 }
  ]
});
const NAME_WRONG = (who) => [
  BX(`"Checked." Ninety seconds later, with her phone up like a microphone. "Not them. Don't throw names at me, babe. I catch them."`),
  { run: (s) => { s.vars.q_victoria_wrong = (s.vars.q_victoria_wrong || 0) + 1; } }, AFF("bex", -1, "Threw a wrong name"), { time: 30 }
];
scene("q_victoria_name", {
  steps: [
    { show: "bex" },
    ME("\"I think I know who put your clip back up.\""),
    BX(`"BREAKING:" Very quietly, for her. "Go on."`),
    { choice: [
      OPT("\"Brant Kessler. Gold case, a bulldog sticker in a chain, rings on three fingers. He laughed before it got to the funny part.\"", [
        BX(`"Brant's in the infirmary, Storm. Can't ask a guy who can't talk. Show me the case and I'll believe you."`, { when: (s) => BRANT_DOWN(s) && NFq("c_infirmary")(s) }),
        BX((s) => `"Gold case, bulldog." She scrolls, fast, and stops. "That account went live from the third floor of Rare at eight forty-one on ${NIGHTDAY(s)}. Third floor. Gold case." Her jaw sets. "Kessler. Of course it's Kessler."`, { when: NOT(BRANT_DOWN) }),
        BX((s) => `"The case in Moreau's drawer. Gold, bulldog." She scrolls, fast, and stops. "Account went live from the third floor of Rare at eight forty-one on ${NIGHTDAY(s)}. From that phone. Kessler's been in the ward since before any of this, and his phone was lying in his room till the morning after." Her jaw sets. "Somebody on his floor picked up a sick boy's phone and his oldest joke. Kessler's phone, Kessler's clip. That's enough for me."`, { when: (s) => BRANT_DOWN(s) && Fq("c_infirmary")(s) }),
        { when: (s) => !BRANT_DOWN(s) || Fq("c_infirmary")(s), run: (s) => { s.flags.q_victoria_named = true; } },
        Object.assign(LEARN("brant_x_q_upload"), { when: Fq("named") })
      ], { when: (s) => Fq("c_phone")(s) && (MET_("brant")(s) || Fq("c_laugh")(s)) }),
      OPT("\"Cas Abernathy.\"", NAME_WRONG("cas").concat([BX(`"Cas wasn't even here last spring, babe. First-year. My cut's older than his collar."`)]), { when: MET_("cas") }),
      OPT("\"Ravi Menon.\"", NAME_WRONG("ravi").concat([BX(`"Ravi sells rumors. He doesn't make them. Wrong department."`)]), { when: MET_("ravi") }),
      OPT("\"I'm not sure yet.\"", [BX(`"Then come back when you are. I'll be here. I'm always here. It's a problem."`)])
    ] },
    { when: NFq("named"), jump: "end" },
    BX(`"And she thought it was me. Ophelia. She went in there and wiped two years because she thought I'd put it back up." She laughs, once, without any fun in it. "I took it DOWN for her. I put it in DEAD AIR. I don't break kids and I don't do that to people, and she thought I did."`),
    BX(`"Okay. Okay. What do you want, Storm? Because you're not here for the scoop."`),
    { choice: [
      OPT("\"Go easy on Ophelia. Ask for less.\"", [
        BX(`"Less." She chews on it. "If your professor gets me back more than half, I go down to 'unauthorized entry' and that's all I ask for. Less than half, I can't. I won't stand in front of the Chancellor and pretend I didn't lose what I lost."`),
        SET("deal", "soften")
      ], { hint: "The complaint" }),
      OPT("\"Take your question off the list. 'Has she done this before.'\"", [
        BX(`"My question." She knows exactly which one. "Fine. It goes. It was a lazy question anyway; I asked it because it's what you ask."`),
        SET("deal", "strike")
      ], { hint: "The question" })
    ] },
    BX(`"Here's my price, and it's not money. Victoria. On the Top Deck. An interview, ten minutes, no cut. Not a clip. Her, all of it, the way she talks. I owe the stream that. I owe her that, maybe."`),
    { choice: [
      OPT("\"I'll ask her. It's her decision.\"", [BX(`"Good answer. Her word's good, then mine is."`), AFF("bex", 1, "Said he'd ask her")], { hint: "Ask her" }),
      OPT("\"She'll do it.\"", [BX(`"You're sure?" A long look. "Okay. Your word, then. Tell her it's on."`), FL("deal_promised")])
    ] },
    LEARN("bex_x_q_deal"),
    { label: "end" },
    { talk: true, time: 5 }
  ]
});
scene("q_victoria_stop", {
  steps: [
    { show: "bex" },
    ME("\"Stop streaming. Tonight. Helical can get your archive back, but only if nothing else gets written over it.\""),
    BX(`"Stop streaming?" She looks at you as if you'd suggested she stop breathing, recreationally. "Do you know what you're asking? Tuesdays and Fridays are the show. The other five it's me and the chat. Every night I'm dark, the chat finds another chat. That's how it works. That's ALL it works."`),
    { choice: [
      OPT("\"Every night you're on, there's less of the old show to get back. Helical said so.\"", [
        N("She says nothing for a long time, which, for Bex, is a kind of noise."),
        BX(`"Two years." Off-mic, slower, gentle in a way you were not braced for. "The first one's me in a borrowed headset, explaining the rules wrong. I'd like that one back."`),
        BX(`"Fine. Dark. Till your professor gives it back." She writes on a sheet of paper in marker and tapes it over the red lamp on the gray tower in the corner: DO NOT RECORD. NOT EVEN ME. —B.`, { when: IN_STUDIO }),
        BX(`"Fine. Dark. Till your professor gives it back." She writes on a sheet of paper in marker, block capitals, and holds it up for you to read: DO NOT RECORD. NOT EVEN ME. —B. "That goes over the red lamp. Now, before I can talk myself out of it."`, { when: NOT(IN_STUDIO) }),
        { run: (s) => AR.stop().run(s) }, LEARN("bex_x_q_dark"), AFF("bex", 1, "Asked me to stop for my own sake")
      ], { hint: "The arithmetic" }),
      OPT("\"For Ophelia.\"", [
        BX(`"For Ophelia." Flat. "Ophelia wiped me. I'm not going dark for Ophelia, Storm. Try again with something that's mine."`),
        FL("stop_asked")
      ])
    ] },
    { talk: true, time: 3 }
  ]
});

// ═══════════════ Das Interview (Abend I, Studio) ═══════════════
scene("q_victoria_interview", {
  background: "broadcast_studio", endAt: "@stay",
  steps: [
    SET("iv_early", (s) => s.minutes < MIN(18, 54) ? 1 : 0),
    { show: ["bex", "victoria"], when: (s) => !VS(s, "iv_early") },
    { show: "bex", when: (s) => !!VS(s, "iv_early") },
    N((s) => `The studio with the big lights off and one small one on. The desk is dark; ${["the gray tower stands in its corner with its red lamp off for once", "the gray tower stands in its corner with its red lamp off for once",
      "the gray tower is dark under its taped sheet of paper", "where the gray tower stood there is a clean square in the dust", "the gray tower is back in its corner"][AR.state(s)] || "the gray tower hums in its corner"}. Bex is recording on her phone, on a little stand, at the height of Victoria's chin.`),
    { show: "victoria", when: (s) => !!VS(s, "iv_early") },
    N((s) => `${VS(s, "iv_early") ? "Victoria arrives at six minutes to seven, exactly." : "Victoria arrived at six minutes to seven."} She is wearing a ${RIBBON[DOW(s.day)]} ribbon that you suspect was chosen in the window light.`),
    { run: (s) => { if (s.minutes < MIN(19)) s.minutes = MIN(19); } },
    BX(`"Okay. No intro. No music. No cut." She hits record and, for once in her life, says nothing at all for three seconds. "Victoria. Last spring, thirty seconds of you went out on my stream as a joke. What were you actually saying?"`),
    VI(`"I was describing the Moonlight Butterfly. The wings are painted wet into wet, so the blue runs into the silver at the edges, which is very difficult to do on purpose. The painter did it on purpose. You can tell, because the left wing and the right wing run in exactly the same places."`),
    N("She goes on. She describes the wings and the moon behind them and the three white dots the painter put in the dark to show that it was night and not just black, and why that matters. It takes four minutes. Bex doesn't interrupt once."),
    BX(`"Does it bother you? That they laughed?"`),
    VI(`"No. They laughed, and I was describing a very good painting. Both of those things happened. Only one of them was about the painting."`),
    N("Bex looks at her phone for a long moment as if it had said it."),
    BX(`"I'm not going to ask you about your sister," she says at last. "That's not mine. That goes in DEAD AIR." She stops the recording. "That's the cleanest tape I've ever got. It goes out exactly like that."`),
    VI(`"Thank you, Miss Calloway. Nobody has ever asked me what I was looking at."`),
    SET("interview", "with"), LEARN("bex_x_q_interview"), AFF(ID, 2, "Sat beside me for the interview"), AFF("bex", 1, "Brought her"),
    { exit: ["bex", "victoria"] },
    { time: 50 }
  ]
});

// ═══════════════ Ms. Kirishima: Rowans eigene Fragen (Oberfläche) ═══════════════
scene("q_victoria_lodge", {
  steps: [
    MET("hana", "Ms. Hana Kirishima"),
    HA((s) => `"Your two questions, Mr. Vance. Until five o'clock ${ONDAY(RDAY(s))}. The list on the left is the panel's; it keeps its order. Yours go wherever you put them."`),
    { fx: async (C, S) => HR.open(S) },
    HR.record(),
    HA((s) => { const n = HR.order(s).filter(q => HR.who(q) === "rowan").length;
      return HR.lodged(s) === s.day ? (n ? `"Received. ${n === 1 ? "One question" : "Two questions"}, where you put ${n === 1 ? "it" : "them"}. I will read ${n === 1 ? "it" : "them"} exactly there."` : `"None of your own. Then I read the panel's, and nothing else."`) : `"Then come back before five ${ONDAY(RDAY(s))}. After that the list is the list."`; }),
    { talk: true, time: 5 }
  ]
});

// ═══════════════ Die Anhörung ═══════════════
// Ergebnis (am Tag H festgeschrieben): C ohne Antrag oder mit Ophelias Verzicht; sonst B, wenn die Liste ohne Zusammenhang fiel; A, wenn
// Bex abgeschwächt hat (Handel „soften“, angenommen, mehr als die Hälfte zurück); sonst B2.
const TESTIFIED = (s) => MOTION(s) && VS(s, "side") !== "ophelia" || (MOTION(s) && Fq("broke")(s));
const SOFT = (s) => VS(s, "deal") === "soften" && Fq("deal_on")(s) && AR.pct(s) > 50;
const ENDING = (s) => { if (!TESTIFIED(s)) return "C"; const j = HR.judge(s); if (j.listBare) return "B"; return SOFT(s) ? "A" : "B2"; };
const SETTLE = { run: (s) => { const v = s.vars; if (v.q_victoria_ending) return; const e = ENDING(s); v.q_victoria_ending = e;
  v.q_victoria_why = e === "C" ? (SIDE_OPH(s) ? "kept" : "loud") : ""; if (e !== "A") s.flags.ophelia_probation = true;
  if (e !== "C" && HR.judge(s).keyBare) s.flags.q_victoria_cas_warned = true; } };
const HOURS = (s) => AR.pct(s) >= 80 ? "twenty" : "thirty";
const END_IS = (...e) => (s) => e.indexOf(VS(s, "ending")) >= 0;
// eine Frage der Liste (Position i) vorlesen lassen und beantworten
const ASKER = (q) => ({ vicar: VC, vivienne: LA, bex: BX })[HR.who(q)] || HA;
const QSTEPS = (i) => {
  const q = (s) => HR.order(s)[i];
  const ctx = (s) => { const o = HR.order(s), c = o.indexOf("R_LIST"); return c >= 0 && c < i; };
  return G((s) => !!q(s), [
    HA((s) => HR.who(q(s)) === "rowan" ? `"Question ${["one", "two", "three", "four", "five", "six", "seven"][i]}, lodged by Mr. Vance." She reads it in the same voice as the others. ${HR.text(s, q(s))}`
      : i === 0 ? `"Question one." She reads it, and then the person who wrote it says it again, because that is the rule.` : `"Question ${["one", "two", "three", "four", "five", "six", "seven"][i]}."`),
    { when: (s) => HR.who(q(s)) === "vicar", say: "vicar", text: (s) => HR.text(s, q(s)) },
    { when: (s) => HR.who(q(s)) === "vivienne", say: "vivienne", text: (s) => HR.text(s, q(s)) },
    { when: (s) => HR.who(q(s)) === "bex", say: "bex", text: (s) => HR.text(s, q(s)) },
    ...ASTEPS((s) => ANSWER(s, q(s), ctx(s))),
    { when: (s) => { const Q_ = HR.Q[q(s)]; return !!(Q_ && Q_.list && !ctx(s)); }, text: "Somebody on the panel writes something down. It takes a long time to write. You can hear every letter." },
    { when: (s) => q(s) === "R_LIST", text: "Nobody writes anything down for a moment. Then the Chancellor does, briefly." },
    { when: (s) => q(s) === "L_KEY" && HR.cas(s) && HR.order(s).indexOf("R_KEY") < 0, text: "Ms. Laurent writes a name on her pad and underlines it. You know whose." }
  ]);
};
scene("q_victoria_hearing", {
  background: "@view", endAt: "quad",
  steps: [
    { show: "pippa" },
    PI(`"There you are." Pippa, slightly out of breath, camera bumping on its strap. "She's been outside the Chancellor's door since quarter past. She asked for you. Well. She said 'Rowan', in the voice she uses for the time. Come on."`),
    { exit: "pippa" },
    { goto: "chancellor_office", travel: 0 },
    { run: (s) => { if (s.minutes < MIN(16)) s.minutes = MIN(16); } },
    MET("vivienne", "Ms. Vivienne Laurent"), MET("hana", "Ms. Hana Kirishima"), MET("bex", "Bex Calloway"),
    SETTLE,
    N("The Chancellor's office: a long table, a window onto the quad, a clock that is right. The Chancellor in the middle. Ms. Laurent on one side, legs crossed, pen moving before anything has been said. Ms. Kirishima at the end with a folder squared exactly to the edge of the table."),
    { show: ["bex", "ophelia"], for: 1 },
    N("Bex, at a small table to the side, headset round her neck instead of on her head. Ophelia, standing, hands on her hips, until the Chancellor looks at the chair and she sits in it."),
    { show: ["vicar", "victoria"] },
    // ── ohne Antrag: die Anhörung läuft wie gewöhnlich, der Raum ist zu laut (C) ──
    ...G(NOT(MOTION), [
      N("Victoria sits on the chair nearest the door, parasol across her knees. There are no written questions; there was no motion. The hearing runs the ordinary way."),
      VC(`"Miss Capulet. The younger Miss Capulet. You wish to speak for your sister."`),
      VI(`"Yes. I —"`),
      LA(`"Darling, before you do, I just need to know —"`),
      BX(`"Can I ask her one thing first? Just one —"`),
      VC(`"One at a time." But it is already four at a time: the Chancellor, Ms. Laurent, Bex and, from the chair, Ophelia, saying "Leave her out of it" to nobody in particular.`),
      N("Victoria stands up. She does it very carefully, as if the room were full of glass."),
      VI(`"I cannot follow three people. I am going to leave now, and I am sorry. I am not sorry for leaving. I am sorry that I could not stay."`),
      N("The door closes behind Victoria exactly as quietly as she opened it. Ophelia does not look round. Her hands, flat on her knees, have gone white at the knuckles."),
      { exit: "victoria" },
      N("The rest takes twenty minutes. Ophelia admits everything and explains nothing. The Chancellor waits for the why with a silence you can feel in your teeth, and does not get it."),
      VC(`"The position is that Miss Capulet entered the studio without leave and destroyed material that was not hers, and declines to say why. Probation, for the remainder of the term. No official play: no ladder, no tournaments."`),
    VC(`"Miss Capulet, the panel had the power to send you home. It has chosen not to. Do not make it regret that."`),
      { time: 50 }
    ]),
    // ── mit Antrag: die Fragen der Reihe nach ──
    ...G(MOTION, [
      N("Victoria sits on the chair the motion asked for, by the window, with an empty chair beside her. Ms. Kirishima looks at you and then at the empty chair, which is, as far as procedure goes, an invitation."),
      N("You sit beside her. She does not look at you. She looks at the place beside the Chancellor's ear, and her hands are folded on the parasol."),
      HA(`"Article four. The questions are in writing. Miss Victoria Capulet will answer them in order. One person speaks at a time. The companion, Mr. Vance, does not speak." A glance at the room, which includes everybody. "Nobody else speaks either."`)
    ]),
    ...[0, 1, 2, 3, 4, 5, 6].map(i => G(MOTION, QSTEPS(i))).reduce((a, b) => a.concat(b), []),
    ...G(MOTION, [
      HA(`"Those are the questions." She closes the folder. "The witness may add one thing, unasked, if she has one."`),
      VI(`"I have one. It is for my sister."`),
      { show: ["victoria", "ophelia"], for: 3 },
      N("She turns her head. Not toward the panel. Toward Ophelia, who is sitting very straight and looking at the table."),
      VI(`"I saw the clip. I did not mind. They laughed, and I was describing a very good painting. I do not need anyone to stand in front of me. I should like you beside me."`),
      N("Ophelia does not move. Then, very slowly, she looks up. It is the face of somebody hearing, at the same moment, the thing she has been afraid of for eight years and the exact opposite of it."),
      LEARN("victoria_x_q_sentence"),
      N("The panel goes out for eleven minutes. Victoria counts them under her breath. When they come back the Chancellor stays standing."),
      VC((s) => `"The position is this. Miss Ophelia Capulet entered the studio without leave and destroyed material that was not hers. She has admitted it. The panel has heard why."`),
      VC((s) => `"Miss Calloway has asked the panel to treat it as unauthorized entry, and nothing more. Professor Helical has recovered ${NUMW(AR.episodes(s))} of the ${NUMW(AR.TOTAL)} recordings. A formal warning, and ${HOURS(s)} hours in the studio under Ms. Laurent, putting back in order what can be put back."`, { when: END_IS("A") }),
      LA(`"I'll find her a chair, darling," says Ms. Laurent, to Ophelia, and then, apparently to the table: "And a label maker."`, { when: END_IS("A") }),
      VC(`"Miss Calloway's complaint stands as she made it. The panel notes everything the witness has said, which was a great deal, and all of it to the point. A formal warning. Probation for the remainder of the term. Miss Capulet may continue to play."`, { when: END_IS("B2") }),
      VC(`"The panel has also heard, without being able to set it anywhere, that Miss Capulet keeps a list of names, with dates. Probation for the remainder of the term. No official play: no ladder, no tournaments."`, { when: END_IS("B") }),
      VC(`"Mr. Abernathy will be spoken to about his key."`, { when: Fq("cas_warned") }),
      VC(`"The panel notes that Mr. Abernathy believed a plausible request, and notes nothing further."`, { when: (s) => !Fq("cas_warned")(s) && HR.cas(s) && HR.order(s).indexOf("R_KEY") >= 0 }),
      VC(`"The panel had the power to send Miss Capulet home. It has chosen not to. That is all."`),
      { time: 70 }
    ]),
    SET("hearing", "with"),
    { exit: ["vicar", "victoria"] },
    { goto: "quad", travel: 0 },
    { scene: "q_victoria_after" }
  ]
});

// ═══════════════ Danach: die Bank (A, B, B2, C) ═══════════════
const RIBBON_ITEM = "Victoria's Ribbon";
const RIBBON_GIVE = () => [{ run: (s) => { s.vars.q_victoria_rib = RIBBON[DOW(D(s, "H"))]; } }, { item: RIBBON_ITEM }, FL("ribbon")];
const TOPDECK = () => [
  VI((s) => `"Ophelia." Not loud. "On Saturday I need a new ${RIBBON[DOW(D(s, "H"))]} ribbon from Maison Topdeck. Will you come with me and help me choose it?"`),
  N("Ophelia opens her mouth, closes it. You have the impression nobody has asked her anything in a very long time, and that she has forgotten where the answer is kept."),
  OP(`"…Yes." And then, because it is Ophelia: "What time."`),
  VI(`"Eleven. You will be early. That is all right."`),
  LEARN("ophelia_x_q_asked")
];
scene("q_victoria_after", {
  background: "quad", endAt: "quad",
  steps: [
    // A: nebeneinander
    ...G(END_IS("A"), [
      { show: ["victoria", "ophelia"] },
      N("Afterwards Victoria goes to her bench, because that is where she goes after things. Ophelia comes out of the Administration Building a minute later and stands at the third pillar, out of habit."),
      N("Then she walks over and sits down on the bench. Not behind it. Not at the far end. Beside her sister, with perhaps one hand's width between them, which is the most either of them can manage, and enough."),
      N("They look at the fountain. They don't talk. It is the most companionable silence you have ever seen."),
      ...TOPDECK(),
      OP(`"Vance." She nods at you once, which from Ophelia is roughly a speech. "The bit with the questions. That was you."`),
      VI(`"Some of it was me," says Victoria, to the fountain.`),
      OP(`"I know." And something happens to the corner of her mouth that you have never seen it do.`),
      AFF("ophelia", 2, "Sat her beside me"), LEARN("ophelia_x_q_beside")
    ]),
    // B: wahr, aber teuer
    ...G(END_IS("B"), [
      { show: ["victoria", "ophelia"] },
      N("Afterwards Victoria goes to her bench. Ophelia follows, slowly, and stands beside it instead of behind the pillar, which is new."),
      VI(`"It was true. I am sorry it was true."`),
      OP(`"Don't be. I wrote it."`),
      N("She sits down on the other end of the bench. No games until the end of term. She doesn't mention it. She looks at the fountain the way her sister does, as if she were trying it out."),
      ...TOPDECK(),
      AFF("ophelia", 1, "Stayed with my sister")
    ]),
    // B2: Zusammenhang, aber die Klage stand
    ...G(END_IS("B2"), [
      { show: ["victoria", "ophelia"] },
      N("Afterwards Victoria goes to her bench. Ophelia follows, slowly, and stands beside it instead of behind the pillar, which is new."),
      VI(`"I said all of it, and it was all true, and it was not enough to make it nothing."`),
      OP(`"It was enough. I'm still here." She sits down on the other end of the bench. "Probation's just a word they write in a file."`),
      ...TOPDECK(),
      AFF("ophelia", 1, "Stayed with my sister")
    ]),
    // C: zu laut
    ...G(END_IS("C"), [
      { show: "victoria" },
      N("You find Victoria on her bench afterwards, with her parasol open although the sun has gone behind the Administration Building."),
      VI(`"I could not stay in the room. Three people spoke, and then four. I left at sixteen minutes past four. I did not say anything that was mine."`),
      VI(`"She is on probation. No games until the end of term. She did not look at me when she came out. She went to the third pillar and stood there, and then she went in."`)
    ]),
    ...G(NOT(END_IS("C")), [
      N((s) => `When Ophelia has gone, Victoria unties the ${RIBBON[DOW(D(s, "H"))]} ribbon from her hair, smooths it twice against her knee, and holds it out to you on the flat of her hand.`, { exit: "ophelia" }),
      VI(`"You sat beside me. That is what it is for."`),
      N("Then she touches the place in her hair where it was, as if checking that it was really gone, and seems, on the whole, satisfied."),
      AFF(ID, 3, "Sat beside me")
    ]),
    ...G(END_IS("C"), [
      N((s) => `She unties the ${RIBBON[DOW(D(s, "H"))]} ribbon from her hair and holds it out to you on the flat of her hand.`),
      VI(`"I should like you to keep it. Then I will remember that there was a day when I did not say it. I do not want to forget that. It is how I will do it next time."`),
      AFF(ID, 1, "Came anyway")
    ]),
    ...RIBBON_GIVE(),
    FL("after"), QUEST.finish(ID),
    { time: 20 }
  ]
});
// Ophelia ging allein (Rowan hat ihr versprochen, Victoria herauszuhalten): Victoria beim nächsten Ansprechen
scene("q_victoria_after_kept", {
  steps: [
    { show: "victoria" },
    VI(`"Ophelia told the Chancellor that she wanted no witnesses. She told me that you had agreed. She told me because I asked her, and she does not lie to me either. That is the one thing we have in common."`),
    VI(`"She is on probation. No games until the end of term. She carried it on her own, which is what she wanted."`),
    N("She looks at the place beside your ear for a long time."),
    VI(`"You decided for me. You were kind. You decided for me."`),
    N((s) => s.day === D(s, "H") ? `Then she unties the ${RIBBON[DOW(D(s, "H"))]} ribbon from her hair and holds it out to you anyway.` : `Then she takes a ${RIBBON[DOW(D(s, "H"))]} ribbon from her bag, folded exactly in four, and holds it out to you anyway. Today's is still in her hair.`),
    VI(`"This is from that day. I sat outside the door for one hour and twelve minutes. I should like you to keep it, so that one of us remembers the day exactly."`),
    ...RIBBON_GIVE(), FL("after"), FL("decided"), LEARN("victoria_x_q_decided"),
    { talk: true, time: 3 }
  ]
});
// Rowan war nicht da (Pippa saß daneben)
scene("q_victoria_after_missed", {
  steps: [
    { show: "victoria" },
    VI(`"You were not there. Pippa sat beside me instead. She was very good at not speaking. She says it was the hardest hour of her life."`, { when: (s) => VS(s, "ending") !== "C" }),
    VI(`"You were not there. I went in. It was loud. I could not stay."`, { when: END_IS("C") }),
    VI(`"Ophelia stays. A warning, and hours in the studio with Miss Calloway's recordings. Afterwards she sat on my bench. Beside me, not behind."`, { when: END_IS("A") }),
    VI(`"Ophelia stays, on probation. She may still play."`, { when: END_IS("B2") }),
    VI(`"Ophelia stays, on probation. No games until the end of term. The list came out with nothing round it. It was true. I am sorry it was true."`, { when: END_IS("B") }),
    VI(`"Ophelia is on probation. No games until the end of term."`, { when: END_IS("C") }),
    N((s) => s.day === D(s, "H") ? `She unties the ${RIBBON[DOW(D(s, "H"))]} ribbon from her hair and holds it out to you.` : `She takes a ${RIBBON[DOW(D(s, "H"))]} ribbon from her bag, folded exactly in four, and holds it out to you. Today's is still in her hair.`),
    VI(`"This is from that day. You were not beside me, but you made it so that somebody could be. I should like you to have it anyway."`, { when: (s) => VS(s, "ending") !== "C" }),
    VI(`"This is from that day. I should like you to keep it, so that I remember there was a day when I did not say it."`, { when: END_IS("C") }),
    ...RIBBON_GIVE(), FL("after"),
    { talk: true, time: 3 }
  ]
});
// Ophelia hat Victoria selbst gefragt (die Schwester sagte ihr alles, auch Rowans Hilfe): einmal kühl
scene("q_victoria_oph_cold", {
  steps: [
    { show: "ophelia" },
    OP(`"She told me. All of it. That you found the rule. That you're helping." Flat. "You could have told me yourself, Vance. I'd have said don't. You'd have done it anyway. At least I'd have heard it from you."`, { when: NFq("dont") }),
    OP(`"She told me. All of it. When I asked." Flat. "I said don't, Vance. You did it anyway. Fine. But one of you could have told me before I had to ask."`, { when: Fq("dont") }),
    FL("oph_cold_told"), { talk: true, time: 1 }
  ]
});
// Ophelia oder Victoria fallen mitten in der Quest: nichts mehr (still)
const REMIND = (s) => {
  const H = D(s, "H"), d = s.day;
  if (d > H) return null;
  if (SIDE_OPH(s)) return `"The hearing is ${HDAY(s)} at four o'clock, in the Chancellor's office. My sister says I am not needed. I have not decided whether to believe her."`;
  if (!RULES(s)) return `"The hearing is ${HDAY(s)} at four o'clock, in the Chancellor's office. I still do not know how a hearing works."`;
  if (!MOTION(s) && MOTION_OPEN(s)) return `"Ms. Kirishima needs the motion by five o'clock ${ONDAY(MDAY(s))}. The hearing is ${HDAY(s)} at four."`;
  if (!MOTION(s)) return `"The motion was not lodged. ${CAP(ONDAY(HDAY(s)))} at four the hearing will be the ordinary kind. I will go in anyway."`;
  if (LODGE_OPEN(s)) return `"Your questions must be with Ms. Kirishima by five o'clock ${ONDAY(RDAY(s))}. The hearing is ${HDAY(s)} at four. I will be at the door at a quarter past three."`;
  return `"${CAP(HDAY(s))}, four o'clock, the Chancellor's office. I will be at the door at a quarter past three."`;
};

// ═══════════════ Stimmungen (beim Ansprechen) ═══════════════
const AFTER_KEPT = (s) => VS(s, "ending") === "C" && VS(s, "why") === "kept" && NFq("after")(s);
const AFTER_MISSED = (s) => VS(s, "hearing") === "missed" && NFq("after")(s);
STORY.talkMood = STORY.talkMood || [];
STORY.talkMood.push(
  { id: ID, when: (s) => !!s && AFTER_KEPT(s) && UP(ID)(s), scene: "q_victoria_after_kept" },
  { id: ID, when: (s) => !!s && AFTER_MISSED(s) && UP(ID)(s), scene: "q_victoria_after_missed" },
  { id: "ophelia", when: (s) => !!s && Fq("oph_asked")(s) && Fq("oph_cold")(s) && NFq("oph_cold_told")(s) && UP("ophelia")(s), scene: "q_victoria_oph_cold" },
  // rückwirkend: Brant in der Lobby, abends, vor der Quest (einmal)
  { id: "brant", when: (s) => !!s && s.day >= 9 && !Q.started(s, ID) && MET_("brant")(s) && NFq("mimic_seen")(s) && PLACE("brant", s) === "rare_lobby" && UP("brant")(s) && UP(ID)(s), scene: "q_victoria_mimic" }
);

// ═══════════════ Gesprächsoptionen ═══════════════
STORY.talkExtra = STORY.talkExtra || [];
const OPTS = {};
const PRE_H = (s) => RUN(s) && s.day <= D(s, "H") && !VS(s, "ending");
// Victoria: eine Option „About the hearing…“ führt in ein Untermenü (q_victoria_menu), damit ihr Gesprächsmenü kurz bleibt
const VMENU = [
  { text: "\"There's a way for you to give evidence.\"", hint: "The motion", when: MOTION_OPEN, steps: [{ scene: "q_victoria_motion" }] },
  { text: "\"Who was holding the telephone?\"", when: (s) => PRE_H(s) && NFq("c_phone")(s), steps: [{ scene: "q_victoria_phone" }] },
  { text: "\"What are the panel's questions?\"", when: (s) => PRE_H(s) && LIST_OUT(s) && NFq("list_heard")(s), steps: [ME("\"What are the panel's questions?\""), { scene: "q_victoria_list" }] },
  { text: "\"Let's practice. I'll ask, you answer.\"", hint: "Rehearse", when: (s) => PRE_H(s) && LIST_OUT(s) && Fq("list_heard")(s), steps: [ME("\"Let's practice. I'll ask, you answer.\""), { scene: "q_victoria_rehearse" }] },
  { text: "\"Bex wants an interview with you.\"", when: (s) => PRE_H(s) && !!VS(s, "deal") && NFq("deal_on")(s), steps: [{ scene: "q_victoria_ask_interview" }] },
  { text: "\"Ophelia should hear it from you.\"", when: (s) => PRE_H(s) && VS(s, "side") !== "ophelia" && NFq("told")(s) && NFq("oph_asked")(s) && UP("ophelia")(s) && (HIDDEN(s) ? MAP() === "campus_sw__0" : ON_QUAD()), steps: [{ scene: "q_victoria_tell" }] },
  { text: "\"I have to tell you something about Ophelia.\"", when: (s) => PRE_H(s) && VS(s, "side") === "ophelia" && NFq("broke")(s), steps: [{ scene: "q_victoria_confess" }] },
  { text: "\"What will you do if people ask you about it?\"", when: (s) => PRE_H(s) && !D(s, "hidden"), steps: [{ scene: "q_victoria_hide" }] },
  { text: "\"Could you leave the list out?\"", when: (s) => PRE_H(s) && KNOWS_LIST(s) && NFq("omit")(s), steps: [{ scene: "q_victoria_omit" }] }
];
scene("q_victoria_menu", {
  steps: [
    { show: "victoria" },
    VI((s) => REMIND(s) || `"Yes."`),
    { choice: VMENU.concat([{ text: "\"That's all for now.\"", steps: [] }]) },
    { talk: true, time: 1 }
  ]
});
OPTS.victoria = [
  { text: "\"About the hearing…\"", when: (s) => PRE_H(s) && !!REMIND(s), steps: [ME("\"About the hearing…\""), { scene: "q_victoria_menu" }] }
];
OPTS.hana = [
  { text: "\"How does a disciplinary hearing work?\"", hint: "For Victoria", when: (s) => PRE_H(s) && !RULES(s), steps: [{ scene: "q_victoria_rules" }] },
  { text: "\"I'd like to lodge my own questions.\"", hint: "Article four", when: LODGE_OPEN, steps: [{ scene: "q_victoria_lodge" }] }
];
OPTS.helical = [{ text: "\"Can deleted recordings be got back?\"", when: (s) => PRE_H(s) && NFq("h_told")(s), steps: [{ scene: "q_victoria_helical" }] }];
OPTS.bex = [
  { text: "\"The clip of Victoria. Was that your cut?\"", when: (s) => PRE_H(s) && NFq("c_cut")(s), steps: [{ scene: "q_victoria_bex_cut" }] },
  { text: "\"I think I know who put your clip back up.\"", when: (s) => PRE_H(s) && Fq("c_cut")(s) && Fq("c_phone")(s) && NFq("named")(s), steps: [{ scene: "q_victoria_name" }] },
  { text: "\"Stop streaming.\"", hint: "The archive", when: (s) => PRE_H(s) && Fq("h_told")(s) && !AR.stopped(s), steps: [{ scene: "q_victoria_stop" }] }
];
OPTS.pippa = [{ text: "\"Ever seen a bulldog sticker with a gold chain?\"", when: (s) => PRE_H(s) && Fq("c_phone")(s) && NFq("c_sticker")(s), steps: [{ scene: "q_victoria_pippa" }] }];
OPTS.trixie = [{ text: "\"Who laughs before the joke?\"", when: (s) => PRE_H(s) && Fq("c_phone")(s) && NFq("c_laugh")(s), steps: [{ scene: "q_victoria_trixie" }] }];
OPTS.cas = [{ text: "\"Ophelia borrowed your key that night.\"", when: (s) => PRE_H(s) && Fq("k_cas")(s) && NFq("cas_talk")(s), steps: [{ scene: "q_victoria_cas" }] }];
OPTS.camille = [{ text: "\"Is Brant Kessler's phone here?\"", when: (s) => PRE_H(s) && BRANT_DOWN(s) && Fq("c_phone")(s) && (MET_("brant")(s) || Fq("c_laugh")(s)) && NFq("c_infirmary")(s), steps: [{ scene: "q_victoria_camille" }] }];
STORY.talkExtra.push((id) => OPTS[id] || null);

// ═══════════════ Ereignisse ═══════════════
const AT_BENCH = (s) => ON_QUAD() && !HIDDEN(s) && UP(ID)(s);
const ASK_DUE = (who, k) => (s) => RUN(s) && D(s, k) && s.day === D(s, k) && !VS(s, "ask_" + who) && AT_BENCH(s) && UP(who)(s) && s.day < D(s, "H");
// O-327 (Spielgestalter „wie empfohlen“): ein zweiter Abend. Bis H−2 lag bei manchen Starttagen (24, 45; ähnlich 31, 38) nur ein freier
// Abend im Fenster, oft der Interview-Abend; der Vorabend der Anhörung (H−1, laut PLAN_DAYS ein Werktag) zählt darum mit. Victoria kann es
// Ophelia dann noch am Anhörungstag sagen (Bank bis 15:15), und Ophelia fragt nicht mehr selbst (earlyWake).
const DONT_DUE = (s) => RUN(s) && s.day > D(s, "d0") && s.day <= D(s, "H") - 1 && nightOk(s.day) && !VS(s, "side") && NFq("dont")(s) && NFq("told")(s)
  && ON_CAMPUS(s) && !/__\d+$/.test(String(MAP() || "")) && UP("ophelia")(s);   // draußen: sie „fällt neben ihm in Schritt“
const HEARING_DUE = (s) => RUN(s) && s.day === D(s, "H") && !SIDE_OPH(s) && !VS(s, "ending") && ON_CAMPUS(s) && UP(ID)(s) && UP("ophelia")(s);
const INTERVIEW_DUE = (s) => RUN(s) && Fq("deal_on")(s) && s.day === D(s, "I") && !VS(s, "interview") && IN_STUDIO();
W.events.push(
  { id: "ev_q_victoria_start", scene: "q_victoria_start", from: "14:15", to: "16:45",
    when: (s) => START_DAY_OK(s) && Q.ready(s, ID) && ON_QUAD() && UP(ID)(s) && UP("ophelia")(s) },
  { id: "ev_q_victoria_nathan", scene: "q_victoria_ask_nathan", from: "15:00", to: "16:30", when: ASK_DUE("nathan", "N1") },
  { id: "ev_q_victoria_marit", scene: "q_victoria_ask_marit", from: "15:00", to: "16:30", when: ASK_DUE("marit", "N2") },
  { id: "ev_q_victoria_ravi", scene: "q_victoria_ask_ravi", from: "15:00", to: "16:30", when: ASK_DUE("ravi", "N3") },
  { id: "ev_q_victoria_dont", scene: "q_victoria_dont", from: "18:00", to: "21:30", once: false, when: DONT_DUE },
  { id: "ev_q_victoria_interview", scene: "q_victoria_interview", from: "18:50", to: "19:30", when: INTERVIEW_DUE },
  { id: "ev_q_victoria_hearing", scene: "q_victoria_hearing", from: "15:30", to: "16:00", when: HEARING_DUE }
);

// ═══════════════ Kalender ═══════════════
(window.ppDatesExtra = window.ppDatesExtra || []).push(
  { day: (s) => RUN(s) && !VS(s, "ending") ? D(s, "H") : null, at: "16:00", short: "Ophelia's hearing", title: (s) => SIDE_OPH(s) ? "Ophelia's hearing in the Chancellor's office (no witnesses)" : "Ophelia's hearing in the Chancellor's office, with Victoria", place: "chancellor_office", known: RUN },
  { day: (s) => RUN(s) && RULES(s) && !MOTION(s) && !SIDE_OPH(s) ? D(s, "M") : null, at: "17:00", short: "Motion (Victoria)", title: "Victoria's motion for written questions to Ms. Kirishima", place: "faculty_wing", known: RULES },
  { day: (s) => RUN(s) && MOTION(s) && !SIDE_OPH(s) && !VS(s, "ending") ? D(s, "H") - 1 : null, at: "17:00", short: "Your questions", title: "Your own questions for the hearing, to Ms. Kirishima", place: "faculty_wing", known: RULES },
  { day: (s) => RUN(s) && Fq("deal_on")(s) && !VS(s, "interview") ? (D(s, "I") || null) : null, at: "19:00", short: "Interview (Victoria)", title: "Victoria's interview with Bex, uncut", place: "broadcast_studio", known: Fq("deal_on") }
);

// ═══════════════ Morgens: Archiv, Frager, Ophelia fragt selbst, Verfall (STORY.earlyWake; liefert nie eine Weckzeit) ═══════════════
STORY.earlyWake = STORY.earlyWake || [];
STORY.earlyWake.unshift((s) => {
  try {
    // Archiv (auch nach Abschluss oder Verfall der Quest, damit der Rechner nie für immer fehlt oder dunkel bleibt): am Morgen nach dem
    // Anhalten holt Helical den Rechner (Bex hält nur an, nachdem Helical es erklärt hat), zwei Tage später ist er zurück
    { const va = (s.vars || {}).varchive || {};
      if (AR.stopped(s) && !AR.taken(s) && s.day > (va.stopD || s.day)) AR.take().run(s);
      if (AR.taken(s) && !AR.back(s) && s.day >= (va.took || s.day) + 2) AR.give().run(s); }
    if (!RUN(s)) return null;
    const v = s.vars = s.vars || {}, f = s.flags = s.flags || {};
    // Ophelia oder Victoria fallen: die Quest endet still
    if (!UP(ID)(s) || !UP("ophelia")(s)) { f.q_victoria_void = true; QUEST.fail(ID).run(s); return null; }
    // Frager: Tag vorbei ohne Abfangen → Victoria hat es erzählt (oder saß schon im Ruheraum, oder der Frager fehlt)
    for (const [who, k] of [["nathan", "N1"], ["marit", "N2"], ["ravi", "N3"]]) {
      const d = v["q_victoria_" + k]; if (!d || s.day <= d || v["q_victoria_ask_" + who]) continue;
      if (v.q_victoria_hidden && v.q_victoria_hidden <= d) v["q_victoria_ask_" + who] = "hid";
      else if (!UP(who)(s)) v["q_victoria_ask_" + who] = "none";
      else { v["q_victoria_ask_" + who] = "told"; HR.leak().run(s); }
    }
    // Interview verpasst: Pippa saß daneben
    if (f.q_victoria_deal_on && v.q_victoria_I && s.day > v.q_victoria_I && !v.q_victoria_interview) v.q_victoria_interview = "pippa";
    // Ophelia fragt am Morgen der Anhörung selbst, wenn Victoria es ihr noch nicht gesagt hat; Victoria erzählt alles, auch Rowans Hilfe.
    // O-327: bis dahin bleiben der Vorabend H−1 für ihr „Don't.“ und der Nachmittag H−1 für Victorias eigenes Wort. Hat sie erst am Vorabend
    // „Don't.“ gesagt (dont_d = H−1), fragt sie nicht: Victoria kann es ihr am Anhörungstag noch selbst sagen, sonst hört sie es dort.
    if (s.day === v.q_victoria_H && v.q_victoria_side !== "ophelia" && !f.q_victoria_told && !f.q_victoria_oph_asked && v.q_victoria_dont_d !== v.q_victoria_H - 1) {
      f.q_victoria_oph_asked = true; f.q_victoria_told = true;
      if (f.q_victoria_oph_cold) { v.aff_ophelia = (Number(v.aff_ophelia) || 0) - 2; }
    }
    // Anhörung vorbei
    if (s.day > v.q_victoria_H && !v.q_victoria_ending) {
      SETTLE.run(s);
      if (v.q_victoria_why !== "kept") v.q_victoria_hearing = "missed";
      QUEST.finish(ID).run(s);
    }
  } catch (e) {}
  return null;
});

// ═══════════════ Bühnenplätze (STORY.stageAt) ═══════════════
// Victoria nachmittags (werktags 14–17) auf ihrem Platz am Quad, solange die Quest läuft, oder im Ruheraum der Krankenstation, wenn sie
// Fragern ausweicht; am Interview-Abend mit Bex im Studio; Bex jeden Abend der Quest im Studio (sie streamt, bis sie aufhört);
// Ms. Kirishima werktags 14–17 im Faculty Wing (Antrag, Fragen).
{
  const ON = (f) => (s) => { try { return !!s && !!f(s); } catch (e) { return false; } };
  const WDAY = (s) => DOW(s.day) <= 4;
  const LIVE = (s) => RUN(s) && s.day <= D(s, "H");
  STORY.stageAt = STORY.stageAt || [];
  STORY.stageAt.push(
    // am Tag der Anhörung nur bis 15:15 (dann wartet sie vor der Tür der Kanzlerin); sonst stünde sie laut Tagesplan in der Stadt, und wer ihr
    // dorthin folgt, verpasst die Anhörung
    { id: ID, lid: "quad", spot: ["campus_core", 33, 35], tag: "q_victoria_bench", when: ON((s) => LIVE(s) && WDAY(s) && !HIDDEN(s) && IN_WIN(s, MIN(14), s.day === D(s, "H") ? MIN(15, 15) : MIN(17))) },
    { id: ID, lid: "infirmary_ward", spot: ["campus_sw__0", 15, 11], tag: "q_victoria_hide", when: ON((s) => LIVE(s) && WDAY(s) && HIDDEN(s) && IN_WIN(s, MIN(14), s.day === D(s, "H") ? MIN(15, 15) : MIN(17))) },
    // Ophelia auf der Bank vor der Krankenstation, solange Victoria sich drinnen versteckt (O-320)
    { id: "ophelia", lid: "infirmary", spot: ["campus_sw", 15, 18], tag: "q_victoria_oph_wait", when: ON((s) => LIVE(s) && WDAY(s) && HIDDEN(s) && IN_WIN(s, MIN(14, 4), s.day === D(s, "H") ? MIN(15, 15) : MIN(17)) && UP("ophelia")(s)) },
    { id: ID, lid: "broadcast_studio", spot: ["campus_east__1", 7, 8], tag: "q_victoria_interview", when: ON((s) => LIVE(s) && Fq("deal_on")(s) && s.day === D(s, "I") && IN_WIN(s, MIN(18, 50), MIN(21))) },
    { id: "bex", lid: "broadcast_studio", spot: ["campus_east__1", 10, 9], tag: "q_victoria_stream", when: ON((s) => LIVE(s) && IN_WIN(s, MIN(18, 30), MIN(21))) },
    { id: "hana", lid: "faculty_wing", spot: ["campus_core__4", 17, 7], tag: "q_victoria_hana", when: ON((s) => LIVE(s) && WDAY(s) && IN_WIN(s, MIN(14), MIN(17))) }
  );
}
})(defineWorld, defineScene);
</script>
